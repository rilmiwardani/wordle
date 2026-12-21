/**
 * Web Audio API Sound Effects Engine untuk TikTok Wordle Game
 * Mendukung berbagai pilihan tema suara ubin (Scrabble Wood, Bubble Pop, Card Snap, Sci-Fi Crystal, Classic).
 */

class SoundEngine {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.soundTheme = 'wood';
        try {
            this.soundTheme = localStorage.getItem('wordle_sound_theme') || 'wood';
        } catch(e) {}
        this.radioAmbianceNode = null;
        this.radioAmbianceGain = null;
        this.ambianceBuffer = null;
        this.isRadioAmbiancePlaying = false;
        this.radioAmbianceEnabled = localStorage.getItem('wordle_radio_ambiance') === 'true';
        this.radioAmbianceVolume = parseInt(localStorage.getItem('wordle_radio_ambiance_vol')) || 20;

        // Word Clash HTML5 Audio Sample Pool (realistis tanpa Web Audio API runtime; bisa di-switch OFF)
        this.wcSampleSfxEnabled = true;
        try {
            const savedWcSfx = localStorage.getItem('wordclash_sample_sfx');
            if (savedWcSfx === 'false') this.wcSampleSfxEnabled = false;
        } catch (e) {}
        this.wcSamplePools = {};
        this.wcSamplePreloaded = false;
        this.WC_SAMPLE_MAP = {
            roulette_tick: { url: 'assets/audio/sfx/wordclash/wc_roulette_tick.wav', pool: 5, baseVol: 0.44 },
            rule_lock:     { url: 'assets/audio/sfx/wordclash/wc_rule_lock.wav',     pool: 2, baseVol: 0.64 },
            tick:          { url: 'assets/audio/sfx/wordclash/wc_tick.wav',          pool: 3, baseVol: 0.56 },
            tick_lag:      { url: 'assets/audio/sfx/wordclash/wc_tick_lag.wav',      pool: 3, baseVol: 0.48 },
            safe:          { url: 'assets/audio/sfx/wordclash/wc_safe.wav',          pool: 5, baseVol: 0.54 },
            battle_start:  { url: 'assets/audio/sfx/wordclash/wc_battle_start.wav',  pool: 2, baseVol: 0.72 },
            ko:            { url: 'assets/audio/sfx/wordclash/wc_ko.wav',            pool: 4, baseVol: 0.68 },
            bump:          { url: 'assets/audio/sfx/wordclash/wc_bump.wav',          pool: 4, baseVol: 0.30 },
            aq_safe:       { url: 'assets/audio/sfx/wordclash/wc_aq_safe.wav',       pool: 5, baseVol: 0.60 },
            aq_divider:    { url: 'assets/audio/sfx/wordclash/wc_aq_divider.wav',    pool: 2, baseVol: 0.70 },
            aq_ko:         { url: 'assets/audio/sfx/wordclash/wc_aq_ko.wav',         pool: 4, baseVol: 0.72 },
            aq_bite:       { url: 'assets/audio/sfx/wordclash/wc_aq_bite.wav',       pool: 5, baseVol: 0.58 }
        };
    }

    preloadWordClashSamples() {
        if (!this.wcSampleSfxEnabled || typeof Audio === 'undefined') return;
        if (this.wcSamplePreloaded) return;
        this.wcSamplePreloaded = true;
        for (const key in this.WC_SAMPLE_MAP) {
            if (!Object.prototype.hasOwnProperty.call(this.WC_SAMPLE_MAP, key)) continue;
            const cfg = this.WC_SAMPLE_MAP[key];
            const entry = { slots: [], cursor: 0, broken: false, cfg };
            for (let i = 0; i < cfg.pool; i++) {
                try {
                    const el = new Audio(cfg.url);
                    el.preload = 'auto';
                    el.addEventListener('error', () => { entry.broken = true; }, { once: true });
                    entry.slots.push(el);
                } catch (e) {
                    entry.broken = true;
                    break;
                }
            }
            this.wcSamplePools[key] = entry;
        }
    }

    releaseWordClashSamples() {
        for (const key in this.wcSamplePools) {
            const entry = this.wcSamplePools[key];
            if (entry && Array.isArray(entry.slots)) {
                for (let i = 0; i < entry.slots.length; i++) {
                    try {
                        entry.slots[i].pause();
                        entry.slots[i].src = '';
                    } catch (e) {}
                }
            }
        }
        this.wcSamplePools = {};
        this.wcSamplePreloaded = false;
    }

    setWordClashSampleSfx(enabled) {
        this.wcSampleSfxEnabled = !!enabled;
        try {
            localStorage.setItem('wordclash_sample_sfx', this.wcSampleSfxEnabled ? 'true' : 'false');
        } catch (e) {}
        if (this.wcSampleSfxEnabled) {
            this.preloadWordClashSamples();
        } else {
            this.releaseWordClashSamples();
        }
    }

    isWordClashSampleSfxEnabled() {
        return !!this.wcSampleSfxEnabled;
    }

    // Putar sample Word Clash lewat HTML5 Audio Pool; return false jika OFF / belum siap agar fallback ke synth tanpa delay
    playWcSample(key, opts) {
        if (!this.wcSampleSfxEnabled || typeof Audio === 'undefined') return false;
        if (!this.wcSamplePreloaded) this.preloadWordClashSamples();
        const entry = this.wcSamplePools[key];
        if (!entry || entry.broken || !entry.slots.length) return false;

        let slot = null;
        for (let i = 0; i < entry.slots.length; i++) {
            const idx = (entry.cursor + i) % entry.slots.length;
            const cand = entry.slots[idx];
            if (cand.paused || cand.ended) {
                slot = cand;
                entry.cursor = (idx + 1) % entry.slots.length;
                break;
            }
        }
        if (!slot) {
            slot = entry.slots[entry.cursor];
            entry.cursor = (entry.cursor + 1) % entry.slots.length;
        }
        // Jika buffer belum siap (misal klik pertama saat baru preload), biarkan WebAudio fallback instan tanpa jeda
        if (typeof slot.readyState === 'number' && slot.readyState < 2) {
            try { slot.load(); } catch (e) {}
            return false;
        }
        try {
            const o = opts || {};
            const vol = Math.max(0.02, Math.min(1, entry.cfg.baseVol * (typeof o.volScale === 'number' ? o.volScale : 1)));
            const rate = Math.max(0.72, Math.min(1.45, typeof o.rate === 'number' ? o.rate : 1));
            slot.volume = vol;
            slot.playbackRate = rate;
            if ('preservesPitch' in slot) slot.preservesPitch = false;
            else if ('webkitPreservesPitch' in slot) slot.webkitPreservesPitch = false;
            else if ('mozPreservesPitch' in slot) slot.mozPreservesPitch = false;
            slot.currentTime = 0;
            const pr = slot.play();
            if (pr && typeof pr.catch === 'function') pr.catch(() => {});
            return true;
        } catch (e) {
            return false;
        }
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.ctx = new AudioContext();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
        if (this.wcSampleSfxEnabled && !this.wcSamplePreloaded) {
            this.preloadWordClashSamples();
        }
    }

    setEnabled(val) {
        this.enabled = !!val;
    }

    setTheme(theme) {
        this.soundTheme = theme || 'wood';
        try {
            localStorage.setItem('wordle_sound_theme', this.soundTheme);
        } catch(e) {}
    }

    getTheme() {
        return this.soundTheme;
    }

    // Suara ubin flip dan mengevaluasi tebakan berdasarkan tema aktif
    playFlip(index = 0, offsetTime = 0) {
        if (index === 0 && typeof window !== 'undefined' && typeof window.pulseAmbientBg === 'function') {
            window.pulseAmbientBg('guess');
        }
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime + offsetTime;
        const theme = this.soundTheme;

        try {
            if (theme === 'wood') {
                // 🪵 ASMR Ubin Kayu (Scrabble / Tile Thud)
                // 1. Click Transient
                const oscClick = this.ctx.createOscillator();
                const gainClick = this.ctx.createGain();
                oscClick.type = 'triangle';
                oscClick.frequency.setValueAtTime(1400 + (index * 80), now);
                oscClick.frequency.exponentialRampToValueAtTime(300, now + 0.015);
                gainClick.gain.setValueAtTime(0.18, now);
                gainClick.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
                oscClick.connect(gainClick);
                gainClick.connect(this.ctx.destination);
                oscClick.start(now);
                oscClick.stop(now + 0.015);

                // 2. Woody Body Resonance
                const oscBody = this.ctx.createOscillator();
                const gainBody = this.ctx.createGain();
                oscBody.type = 'sine';
                oscBody.frequency.setValueAtTime(520 + (index * 45), now);
                oscBody.frequency.exponentialRampToValueAtTime(180, now + 0.045);
                gainBody.gain.setValueAtTime(0.22, now);
                gainBody.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
                oscBody.connect(gainBody);
                gainBody.connect(this.ctx.destination);
                oscBody.start(now);
                oscBody.stop(now + 0.045);

            } else if (theme === 'pop') {
                // 🫧 Soft Bubble Pop
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                const startFreq = 950 + (index * 90);
                osc.frequency.setValueAtTime(startFreq, now);
                osc.frequency.exponentialRampToValueAtTime(260, now + 0.055);
                gain.gain.setValueAtTime(0.20, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(now);
                osc.stop(now + 0.055);

            } else if (theme === 'card') {
                // 🃏 Card Snap (Kartu Remi)
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(1200 + (index * 70), now);
                osc.frequency.exponentialRampToValueAtTime(140, now + 0.035);
                gain.gain.setValueAtTime(0.25, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(now);
                osc.stop(now + 0.035);

            } else if (theme === 'scifi') {
                // 🔮 Kristal Sci-Fi (Harmonic Dual Chime)
                const freq1 = 880 + (index * 95);
                const freq2 = freq1 * 1.5; // 5th harmony
                
                [freq1, freq2].forEach((f, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(f, now);
                    osc.frequency.exponentialRampToValueAtTime(f * 0.9, now + 0.07);
                    gain.gain.setValueAtTime(idx === 0 ? 0.12 : 0.07, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.07);
                });

            } else {
                // 📻 Klasik Synth (Default IndoFinity)
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(420 + (index * 55), now);
                osc.frequency.exponentialRampToValueAtTime(220, now + 0.06);
                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(now);
                osc.stop(now + 0.06);
            }
        } catch (e) {}
    }

    // Suara ketikan keyboard (soft mechanical click)
    playKey() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const now = this.ctx.currentTime;

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(320 + Math.random() * 40, now);
            osc.frequency.exponentialRampToValueAtTime(120, now + 0.04);

            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.04);
        } catch (e) {
            console.warn("Audio error:", e);
        }
    }

    // Suara tombol hapus / backspace
    playDelete() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const now = this.ctx.currentTime;

            osc.type = 'sine';
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.exponentialRampToValueAtTime(80, now + 0.05);

            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.05);
        } catch (e) {
            console.warn("Audio error:", e);
        }
    }

    // Suara saat tebakan salah / kata tidak ada di kamus
    playInvalid() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.setValueAtTime(110, now + 0.08);

            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.22);
        } catch (e) {}
    }

    // Alias playShake untuk kompatibilitas efek getar/input salah
    playShake() {
        this.playInvalid();
    }

    // Suara ketika pemindaian gelombang (scan wave) melewati tiap baris
    playScanRow(index = 0) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            // Frekuensi naik perlahan seiring baris turun (C4, D4, E4, F4, G4)
            const freqs = [261.63, 293.66, 329.63, 349.23, 392.00];
            const freq = freqs[index % freqs.length] || 300;

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq * 1.5, now);
            osc.frequency.exponentialRampToValueAtTime(freq * 0.8, now + 0.12);

            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.12);
        } catch (e) {}
    }

    // Suara ketika huruf hijau ditemukan
    playGreenChime() {
        if (typeof window !== 'undefined' && typeof window.pulseAmbientBg === 'function') {
            window.pulseAmbientBg('green');
        }
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const notes = [587.33, 880, 1174.66]; // D5, A5, D6
            notes.forEach((freq, i) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                const noteTime = now + (i * 0.05);

                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, noteTime);

                gain.gain.setValueAtTime(0.08, noteTime);
                gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.25);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(noteTime);
                osc.stop(noteTime + 0.25);
            });
        } catch (e) {}
    }

    // Suara perayaan saat 1 baris kata tertebak lengkap (5 hijau)
    playRowSolved() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const chord = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
            chord.forEach((freq, idx) => {
                const noteStart = now + (idx * 0.07);
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, noteStart);

                gain.gain.setValueAtTime(0.12, noteStart);
                gain.gain.exponentialRampToValueAtTime(0.001, noteStart + 0.25);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(noteStart);
                osc.stop(noteStart + 0.25);
            });
        } catch (e) {}
    }

    // Suara ubin melompat pada animasi gelombang kemenangan (Win Wave Arpeggio)
    playWaveTile(index = 0, total = 5) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            // Pentatonic & Major uplifting arpeggios
            const scalePatterns = {
                3: [523.25, 659.25, 1046.50], // C5, E5, C6
                4: [523.25, 659.25, 783.99, 1046.50], // C5, E5, G5, C6
                5: [523.25, 659.25, 783.99, 880.00, 1046.50], // C5, E5, G5, A5, C6
                6: [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50], // C5, D5, E5, G5, A5, C6
                7: [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 1046.50], // C5, D5, E5, F5, G5, A5, C6
                8: [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77, 1046.50]
            };

            const notes = scalePatterns[total] || scalePatterns[5];
            const freq = notes[index % notes.length] || 523.25;

            // 1. Marimba / Bell Fundamental
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.01, now + 0.05);

            gain.gain.setValueAtTime(0.20, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.18);

            // 2. High Shimmer Harmonics
            const oscHarm = this.ctx.createOscillator();
            const gainHarm = this.ctx.createGain();
            oscHarm.type = 'sine';
            oscHarm.frequency.setValueAtTime(freq * 2, now);

            gainHarm.gain.setValueAtTime(0.08, now);
            gainHarm.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

            oscHarm.connect(gainHarm);
            gainHarm.connect(this.ctx.destination);
            oscHarm.start(now);
            oscHarm.stop(now + 0.12);
        } catch (e) {}
    }

    // Suara perayaan saat memenangkan game
    playWin() {
        if (typeof window !== 'undefined' && typeof window.pulseAmbientBg === 'function') {
            window.pulseAmbientBg('win');
        }
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const chord = [
                { f: 523.25, d: 0.15 }, // C5
                { f: 659.25, d: 0.15 }, // E5
                { f: 783.99, d: 0.15 }, // G5
                { f: 1046.50, d: 0.35 } // C6
            ];

            chord.forEach((item, idx) => {
                const noteStart = now + (idx * 0.12);
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(item.f, noteStart);

                gain.gain.setValueAtTime(0.18, noteStart);
                gain.gain.exponentialRampToValueAtTime(0.001, noteStart + item.d + 0.1);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(noteStart);
                osc.stop(noteStart + item.d + 0.1);
            });
        } catch (e) {}
    }

    // Suara Radio FM Tuning & DJ Needle Cue saat ada request musik (!play) masuk
    playRadioRequest() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;

            // 1. FM Frequency Whistle / Static Sweep (0.09s)
            const oscStatic = this.ctx.createOscillator();
            const gainStatic = this.ctx.createGain();
            oscStatic.type = 'sawtooth';
            oscStatic.frequency.setValueAtTime(1400, now);
            oscStatic.frequency.exponentialRampToValueAtTime(2800, now + 0.04);
            oscStatic.frequency.exponentialRampToValueAtTime(700, now + 0.09);

            gainStatic.gain.setValueAtTime(0.09, now);
            gainStatic.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

            oscStatic.connect(gainStatic);
            gainStatic.connect(this.ctx.destination);
            oscStatic.start(now);
            oscStatic.stop(now + 0.09);

            // 2. Vinyl Needle Scratch Cue (0.07s)
            const oscScratch = this.ctx.createOscillator();
            const gainScratch = this.ctx.createGain();
            oscScratch.type = 'triangle';
            oscScratch.frequency.setValueAtTime(450, now + 0.03);
            oscScratch.frequency.exponentialRampToValueAtTime(1200, now + 0.06);
            oscScratch.frequency.exponentialRampToValueAtTime(180, now + 0.10);

            gainScratch.gain.setValueAtTime(0.14, now + 0.03);
            gainScratch.gain.exponentialRampToValueAtTime(0.001, now + 0.10);

            oscScratch.connect(gainScratch);
            gainScratch.connect(this.ctx.destination);
            oscScratch.start(now + 0.03);
            oscScratch.stop(now + 0.10);

            // 3. Radio Station Broadcast Chime (Tu-ning! F5 -> C6 at 0.09s and 0.18s)
            const chimeNotes = [
                { f: 698.46, t: 0.09, d: 0.16 }, // F5
                { f: 1046.50, t: 0.18, d: 0.26 } // C6
            ];

            chimeNotes.forEach(note => {
                const noteTime = now + note.t;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(note.f, noteTime);

                gain.gain.setValueAtTime(0.18, noteTime);
                gain.gain.exponentialRampToValueAtTime(0.001, noteTime + note.d);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(noteTime);
                osc.stop(noteTime + note.d);
            });
        } catch (e) {}
    }

    // Radio & Vinyl Ambiance Layer Generator (Lo-fi Background for Music)
    setRadioAmbiance(enabled, vol = 20) {
        this.radioAmbianceEnabled = !!enabled;
        this.radioAmbianceVolume = parseInt(vol) || 20;
        try {
            localStorage.setItem('wordle_radio_ambiance', this.radioAmbianceEnabled ? 'true' : 'false');
            localStorage.setItem('wordle_radio_ambiance_vol', this.radioAmbianceVolume);
        } catch(e) {}

        if (!this.radioAmbianceEnabled) {
            this.stopRadioAmbiance();
        } else if (this.isRadioAmbiancePlaying && this.radioAmbianceGain) {
            const targetGain = (this.radioAmbianceVolume / 100) * 0.16;
            this.radioAmbianceGain.gain.setValueAtTime(this.radioAmbianceGain.gain.value, this.ctx.currentTime);
            this.radioAmbianceGain.gain.linearRampToValueAtTime(targetGain, this.ctx.currentTime + 0.1);
        }
    }

    startRadioAmbiance() {
        if (!this.enabled || !this.radioAmbianceEnabled) return;
        this.init();
        if (!this.ctx) return;
        if (this.isRadioAmbiancePlaying) return;

        try {
            if (!this.ambianceBuffer) {
                const bufferSize = this.ctx.sampleRate * 3; // 3-second seamless loop buffer
                const buffer = this.ctx.createBuffer(2, bufferSize, this.ctx.sampleRate);
                const left = buffer.getChannelData(0);
                const right = buffer.getChannelData(1);

                let lastOutL = 0;
                let lastOutR = 0;
                for (let i = 0; i < bufferSize; i++) {
                    // Pink noise base for warm radio air
                    const whiteL = Math.random() * 2 - 1;
                    const whiteR = Math.random() * 2 - 1;
                    lastOutL = (lastOutL * 0.94) + (whiteL * 0.06);
                    lastOutR = (lastOutR * 0.94) + (whiteR * 0.06);
                    left[i] = lastOutL * 0.35;
                    right[i] = lastOutR * 0.35;

                    // Subtle vinyl crackle pops (approx 10 pops/second)
                    if (Math.random() < 0.00035) {
                        const click = (Math.random() * 2 - 1) * 0.75;
                        left[i] += click;
                        right[i] += click * 0.8;
                    }
                }
                this.ambianceBuffer = buffer;
            }

            const noiseNode = this.ctx.createBufferSource();
            noiseNode.buffer = this.ambianceBuffer;
            noiseNode.loop = true;

            // Bandpass filter to simulate AM/FM radio bandwidth (400Hz - 3600Hz)
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 1800;
            filter.Q.value = 0.75;

            const gain = this.ctx.createGain();
            const now = this.ctx.currentTime;
            const targetGain = (this.radioAmbianceVolume / 100) * 0.16;
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(Math.max(0.001, targetGain), now + 0.8);

            noiseNode.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            noiseNode.start(now);
            this.radioAmbianceNode = noiseNode;
            this.radioAmbianceGain = gain;
            this.isRadioAmbiancePlaying = true;
        } catch(e) {
            console.warn('[Audio] Failed to start radio ambiance', e);
        }
    }

    stopRadioAmbiance() {
        if (!this.isRadioAmbiancePlaying || !this.radioAmbianceGain || !this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            this.radioAmbianceGain.gain.setValueAtTime(this.radioAmbianceGain.gain.value, now);
            this.radioAmbianceGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

            const node = this.radioAmbianceNode;
            setTimeout(() => {
                try { if (node) { node.stop(); node.disconnect(); } } catch(e) {}
            }, 600);

            this.radioAmbianceNode = null;
            this.radioAmbianceGain = null;
            this.isRadioAmbiancePlaying = false;
        } catch(e) {}
    }

    // ─── Betweenle (Tebak Kata Urutan Abjad Kamus) Audio Effects ───

    // Suara nada jernih saat batas rentang kata berhasil dipersempit
    playBetweenleNarrow() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            // Dual chime yang naik cepat (clean and crisp)
            [659.25, 880.00].forEach((freq, idx) => {
                const noteTime = now + (idx * 0.05);
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, noteTime);

                gain.gain.setValueAtTime(0.18, noteTime);
                gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.18);

                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(noteTime);
                osc.stop(noteTime + 0.18);
            });
        } catch(e) {}
    }

    // Suara tebakan berada di luar rentang aktif (lembut, tidak bising)
    playBetweenleOutOfRange() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(180, now);
            osc.frequency.exponentialRampToValueAtTime(90, now + 0.12);

            gain.gain.setValueAtTime(0.14, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.14);
        } catch(e) {}
    }

    // Suara peringatan rentang sangat sempit (sisa <= 10 kata)
    playBetweenleCloseRange() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(1200, now);
            osc.frequency.exponentialRampToValueAtTime(1600, now + 0.06);

            gain.gain.setValueAtTime(0.20, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.12);
        } catch(e) {}
    }

    // Suara selebrasi akord kemenangan saat kata rahasia tepat tertebak
    playBetweenleWin() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const arpeggio = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C5, E5, G5, C6, E6
            arpeggio.forEach((freq, idx) => {
                const noteTime = now + (idx * 0.07);
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, noteTime);

                gain.gain.setValueAtTime(0.22, noteTime);
                gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.35);

                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(noteTime);
                osc.stop(noteTime + 0.35);
            });
        } catch(e) {}
    }

    // ─── Cascadle Audio Effects ───

    // Suara harmonis naik saat level (3H/4H/5H/6H) berhasil dipecahkan
    playCascadleLevelUp() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            // Chord arpeggio ceria (E5, G#5, B5, E6)
            [659.25, 830.61, 987.77, 1318.51].forEach((freq, idx) => {
                const noteTime = now + (idx * 0.05);
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, noteTime);

                gain.gain.setValueAtTime(0.20, noteTime);
                gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.22);

                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(noteTime);
                osc.stop(noteTime + 0.22);
            });
        } catch(e) {}
    }

    // Suara flutter/whoosh lembut saat ubin lama berganti warna (cascading recolor)
    playCascadleRecolor() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            [440, 554.37, 659.25].forEach((freq, idx) => {
                const noteTime = now + (idx * 0.04);
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, noteTime);

                gain.gain.setValueAtTime(0.12, noteTime);
                gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.14);

                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(noteTime);
                osc.stop(noteTime + 0.14);
            });
        } catch(e) {}
    }

    // Suara umpan balik adaptif Word Match yang super renyah & adiktif
    playWordMatchScore(score = 0, isNewTop = false) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            
            // Helper sintesis: Memadukan attack transient 'snap' + harmonic body + crystal overtone
            const playCrispTone = (freq, startTime, duration = 0.14, baseGain = 0.18, isHighSparkle = false) => {
                // 1. Attack Click / Transient Pop (Memberikan sensasi 'renyah' & 'crunchy')
                const oscClick = this.ctx.createOscillator();
                const gainClick = this.ctx.createGain();
                oscClick.type = 'triangle';
                oscClick.frequency.setValueAtTime(freq * 2.2, startTime);
                oscClick.frequency.exponentialRampToValueAtTime(120, startTime + 0.012);
                gainClick.gain.setValueAtTime(baseGain * 0.9, startTime);
                gainClick.gain.exponentialRampToValueAtTime(0.001, startTime + 0.012);
                oscClick.connect(gainClick);
                gainClick.connect(this.ctx.destination);
                oscClick.start(startTime);
                oscClick.stop(startTime + 0.012);

                // 2. Tonal Body (Triangle wave yang hangat, punchy, dan padat)
                const oscBody = this.ctx.createOscillator();
                const gainBody = this.ctx.createGain();
                oscBody.type = 'triangle';
                oscBody.frequency.setValueAtTime(freq, startTime);
                gainBody.gain.setValueAtTime(baseGain, startTime);
                gainBody.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
                oscBody.connect(gainBody);
                gainBody.connect(this.ctx.destination);
                oscBody.start(startTime);
                oscBody.stop(startTime + duration);

                // 3. Crystal Overtone Shimmer (Sine di harmoni ke-2 atau ke-2.5 untuk kejernihan/kilau)
                const oscOvertone = this.ctx.createOscillator();
                const gainOvertone = this.ctx.createGain();
                oscOvertone.type = 'sine';
                const overtoneFreq = isHighSparkle ? freq * 2.5 : freq * 2;
                oscOvertone.frequency.setValueAtTime(overtoneFreq, startTime);
                gainOvertone.gain.setValueAtTime(baseGain * 0.45, startTime);
                gainOvertone.gain.exponentialRampToValueAtTime(0.001, startTime + (duration * 0.85));
                oscOvertone.connect(gainOvertone);
                gainOvertone.connect(this.ctx.destination);
                oscOvertone.start(startTime);
                oscOvertone.stop(startTime + (duration * 0.85));
            };

            if (score >= 95) {
                // 💎 TIER 5: ULTRA HOT / Selisih 1 Huruf (95% - 99%)
                // Kaskade pentatonic 5-nada super cepat + tension shimmer ring!
                const notes = [1174.66, 1479.98, 1760.00, 2349.32, 2959.96]; // D6, F#6, A6, D7, F#7
                notes.forEach((freq, idx) => {
                    const noteTime = now + (idx * 0.032);
                    playCrispTone(freq, noteTime, 0.28, 0.20, true);
                });
                // Ekor dengung kristal berkilau
                const sparkleOsc = this.ctx.createOscillator();
                const sparkleGain = this.ctx.createGain();
                sparkleOsc.type = 'sine';
                sparkleOsc.frequency.setValueAtTime(3520, now + 0.16);
                sparkleGain.gain.setValueAtTime(0.12, now + 0.16);
                sparkleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
                sparkleOsc.connect(sparkleGain);
                sparkleGain.connect(this.ctx.destination);
                sparkleOsc.start(now + 0.16);
                sparkleOsc.stop(now + 0.42);

            } else if (score >= 85) {
                // 🔥 TIER 4: SUPER HOT (85% - 94%)
                // 4-Note Rush Arpeggio Kristal (C6 -> E6 -> G6 -> C7)
                const notes = [1046.50, 1318.51, 1567.98, 2093.00];
                notes.forEach((freq, idx) => {
                    const noteTime = now + (idx * 0.038);
                    playCrispTone(freq, noteTime, 0.22, 0.19, true);
                });

            } else if (score >= 65) {
                // 🌟 TIER 3: HOT / DEKAT (65% - 84%)
                // 3-Note Major Triad Arpeggio Renyah (G5 -> B5 -> D6)
                const base = 783.99 + ((score - 65) * 6);
                const notes = [base, base * 1.25, base * 1.5];
                notes.forEach((freq, idx) => {
                    const noteTime = now + (idx * 0.045);
                    playCrispTone(freq, noteTime, 0.18, 0.17, false);
                });

            } else if (score >= 40) {
                // ☀️ TIER 2: WARM (40% - 64%)
                // 2-Step Bouncy Kalimba Pluck (Interval 4th/5th naik)
                const base = 523.25 + ((score - 40) * 5);
                const notes = [base, base * 1.334];
                notes.forEach((freq, idx) => {
                    const noteTime = now + (idx * 0.05);
                    playCrispTone(freq, noteTime, 0.14, 0.15, false);
                });

            } else {
                // 🫧 TIER 1: COLD / LOW (0% - 39%)
                // Crisp Wooden Bubble Pop (Snappy tactile pop, tidak lemas)
                const pitch = 330 + (score * 2.8);
                playCrispTone(pitch, now, 0.09, 0.13, false);
            }

            // ⭐ BONUS: Golden Chime Accent jika memecahkan rekor skor tertinggi baru di ronde ini!
            if (isNewTop && score >= 45) {
                const bonusTime = now + 0.18;
                const bonusOsc = this.ctx.createOscillator();
                const bonusGain = this.ctx.createGain();
                bonusOsc.type = 'triangle';
                bonusOsc.frequency.setValueAtTime(2637.02, bonusTime); // E7 golden sparkle
                bonusGain.gain.setValueAtTime(0.14, bonusTime);
                bonusGain.gain.exponentialRampToValueAtTime(0.001, bonusTime + 0.25);
                bonusOsc.connect(bonusGain);
                bonusGain.connect(this.ctx.destination);
                bonusOsc.start(bonusTime);
                bonusOsc.stop(bonusTime + 0.25);
            }
        } catch(e) {}
    }

    // Suara saat petunjuk huruf terbuka di Word Match (Magical Unlock Pop)
    playWordMatchHint() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            // Dua nada lonceng magis yang mekar lembut & renyah
            [880.00, 1318.51].forEach((freq, idx) => {
                const noteTime = now + (idx * 0.06);
                
                // Click transient
                const clickOsc = this.ctx.createOscillator();
                const clickGain = this.ctx.createGain();
                clickOsc.type = 'triangle';
                clickOsc.frequency.setValueAtTime(1600, noteTime);
                clickOsc.frequency.exponentialRampToValueAtTime(200, noteTime + 0.012);
                clickGain.gain.setValueAtTime(0.14, noteTime);
                clickGain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.012);
                clickOsc.connect(clickGain);
                clickGain.connect(this.ctx.destination);
                clickOsc.start(noteTime);
                clickOsc.stop(noteTime + 0.012);

                // Body tone
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, noteTime);
                gain.gain.setValueAtTime(0.16, noteTime);
                gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.22);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(noteTime);
                osc.stop(noteTime + 0.22);
            });
        } catch(e) {}
    }
    // Suara ledakan ranjau Antiwordle (Sub-bass rumble + punchy noise impact)
    playAntiwordleDetonate() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;

            // 1. Sub-bass boom oscillator (140Hz down to 30Hz)
            const osc = this.ctx.createOscillator();
            const oscGain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.exponentialRampToValueAtTime(30, now + 0.45);

            oscGain.gain.setValueAtTime(0.35, now);
            oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

            osc.connect(oscGain);
            oscGain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.55);

            // 2. Filtered noise burst for explosion texture
            const bufferSize = Math.floor(this.ctx.sampleRate * 0.35);
            const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.08));
            }

            const whiteNoise = this.ctx.createBufferSource();
            whiteNoise.buffer = noiseBuffer;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(850, now);
            filter.frequency.exponentialRampToValueAtTime(90, now + 0.35);

            const noiseGain = this.ctx.createGain();
            noiseGain.gain.setValueAtTime(0.30, now);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

            whiteNoise.connect(filter);
            filter.connect(noiseGain);
            noiseGain.connect(this.ctx.destination);
            whiteNoise.start(now);
        } catch(e) {}
    }

    // Suara saat tebakan aman / lolos dari ranjau (Antiwordle Safe Survival)
    playAntiwordleSurvive() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.exponentialRampToValueAtTime(680, now + 0.08);

            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.12);
        } catch(e) {}
    }

    // Suara Transisi Keren saat Berpindah Mode Game (Game Switch Whoosh & Arpeggio)
    playGameTransition() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;

            // 1. Soft cyber whoosh (white noise terfilter naik)
            const bufferSize = Math.floor(this.ctx.sampleRate * 0.22);
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.08));
            }
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(600, now);
            filter.frequency.exponentialRampToValueAtTime(2200, now + 0.18);
            filter.Q.value = 2.5;

            const noiseGain = this.ctx.createGain();
            noiseGain.gain.setValueAtTime(0.12, now);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

            noise.connect(filter);
            filter.connect(noiseGain);
            noiseGain.connect(this.ctx.destination);
            noise.start(now);

            // 2. Rising musical arpeggio (C5 -> E5 -> G5 -> C6)
            const notes = [523.25, 659.25, 783.99, 1046.50];
            notes.forEach((freq, idx) => {
                const noteStart = now + 0.07 + (idx * 0.065);
                const osc = this.ctx.createOscillator();
                const noteGain = this.ctx.createGain();

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, noteStart);

                noteGain.gain.setValueAtTime(0.16, noteStart);
                noteGain.gain.exponentialRampToValueAtTime(0.001, noteStart + 0.22);

                osc.connect(noteGain);
                noteGain.connect(this.ctx.destination);
                osc.start(noteStart);
                osc.stop(noteStart + 0.24);
            });
        } catch(e) {}
    }

    // === WORD CLASH DEDICATED SFX PACK ===

    // Tick roulette halus (seperti roda putar mekanis saat mengacak rule)
    playWordClashRouletteTick(step = 0) {
        if (!this.enabled) return;
        if (this.playWcSample('roulette_tick', { rate: 0.90 + ((step % 6) * 0.045) })) return;
        this.init();
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            const freq = 480 + ((step % 6) * 42);
            osc.frequency.setValueAtTime(freq, now);
            osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.032);
            gain.gain.setValueAtTime(0.075, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.04);
        } catch(e) {}
    }

    // Bunyi kunci rule ronde baru (2 nada tajam G5 -> C6)
    playWordClashRuleLock() {
        if (!this.enabled) return;
        if (this.playWcSample('rule_lock', { rate: 1.0 })) return;
        this.init();
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const notes = [783.99, 1046.50];
            notes.forEach((freq, idx) => {
                const t = now + idx * 0.065;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, t);
                gain.gain.setValueAtTime(idx === 0 ? 0.12 : 0.16, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.2);
            });
        } catch(e) {}
    }

    // Tick countdown naik pitch (5..1 makin tegang; isLag = nada hangat berbeda untuk jeda lag live)
    playWordClashTick(secLeft = 3, isLag = false) {
        if (!this.enabled) return;
        const sSample = Math.max(1, Math.min(5, Math.round(secLeft)));
        const tickRates = { 5: 0.84, 4: 0.92, 3: 1.00, 2: 1.12, 1: 1.28 };
        const lagRate = 0.94 + (3 - Math.min(3, sSample)) * 0.09;
        if (this.playWcSample(isLag ? 'tick_lag' : 'tick', {
            rate: isLag ? lagRate : (tickRates[sSample] || 1.0),
            volScale: (!isLag && sSample === 1) ? 1.18 : 1.0
        })) return;
        this.init();
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const s = Math.max(1, Math.min(5, Math.round(secLeft)));
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            if (isLag) {
                osc.type = 'sine';
                const f = 520 + (3 - Math.min(3, s)) * 65;
                osc.frequency.setValueAtTime(f, now);
                osc.frequency.exponentialRampToValueAtTime(f * 1.15, now + 0.055);
                gain.gain.setValueAtTime(0.10, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            } else {
                const pitches = { 5: 620, 4: 700, 3: 785, 2: 880, 1: 1046.5 };
                const f = pitches[s] || 785;
                osc.type = s <= 2 ? 'triangle' : 'sine';
                osc.frequency.setValueAtTime(f, now);
                osc.frequency.exponentialRampToValueAtTime(f * 0.86, now + 0.06);
                gain.gain.setValueAtTime(s === 1 ? 0.17 : 0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
            }
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.085);
        } catch(e) {}
    }

    // Chime pemain aman dengan sedikit kenaikan pitch saat beruntun
    playWordClashSafe(comboCount = 1) {
        if (!this.enabled) return;
        const cStep = Math.max(0, Math.min(8, (comboCount | 0) - 1));
        if (this.playWcSample('safe', { rate: Math.min(1.32, Math.pow(1.035, cStep)) })) return;
        this.init();
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const step = Math.max(0, Math.min(8, (comboCount | 0) - 1));
            const base = 659.25 * Math.pow(1.035, step); // E5 naik halus
            const notes = [base, base * 1.25];
            notes.forEach((freq, idx) => {
                const t = now + idx * 0.045;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, t);
                gain.gain.setValueAtTime(idx === 0 ? 0.11 : 0.14, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.18);
            });
        } catch(e) {}
    }

    // Mode Duo: Perisai Kompak aktif (crystalline ascending triad + metallic lock chime)
    playWordClashShieldGain() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const notes = [587.33, 880.0, 1174.66, 1760.0]; // D5 -> A5 -> D6 -> A6
            notes.forEach((freq, idx) => {
                const t = now + idx * 0.048;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = idx === 3 ? 'triangle' : 'sine';
                osc.frequency.setValueAtTime(freq, t);
                gain.gain.setValueAtTime(idx === 3 ? 0.09 : 0.12, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + (idx === 3 ? 0.28 : 0.17));
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.30);
            });
        } catch(e) {}
    }

    // Mode Duo: Perisai Kompak pecah menyelamatkan 0/2 Duo (crystal shatter burst + rescue chord)
    playWordClashShieldBreak() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            // 1. Crisp high-frequency glass/crystal crackle burst
            const bufLen = Math.floor(this.ctx.sampleRate * 0.22);
            const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
            const ch = buf.getChannelData(0);
            for (let i = 0; i < bufLen; i++) {
                const env = Math.exp(-i / (this.ctx.sampleRate * 0.055));
                ch[i] = (Math.random() * 2 - 1) * env;
            }
            const noise = this.ctx.createBufferSource();
            noise.buffer = buf;
            const hp = this.ctx.createBiquadFilter();
            hp.type = 'bandpass';
            hp.frequency.setValueAtTime(3400, now);
            hp.frequency.exponentialRampToValueAtTime(1400, now + 0.20);
            hp.Q.value = 1.4;
            const nGain = this.ctx.createGain();
            nGain.gain.setValueAtTime(0.18, now);
            nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            noise.connect(hp);
            hp.connect(nGain);
            nGain.connect(this.ctx.destination);
            noise.start(now);

            // 2. Scattered crystal shard pings
            [2489, 1975, 1480].forEach((freq, idx) => {
                const t = now + idx * 0.032;
                const osc = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, t);
                osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 0.13);
                g.gain.setValueAtTime(0.11, t);
                g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
                osc.connect(g);
                g.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.16);
            });

            // 3. Warm rescue chime right after shatter (C5 + G5)
            [523.25, 783.99].forEach((freq, idx) => {
                const t = now + 0.10 + idx * 0.045;
                const osc = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, t);
                g.gain.setValueAtTime(0.11, t);
                g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
                osc.connect(g);
                g.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.28);
            });
        } catch(e) {}
    }

    // Intro fase CLASH! (whoosh naik + sub-bass impact + sting tajam)
    playWordClashBattleStart() {
        if (!this.enabled) return;
        if (this.playWcSample('battle_start', { rate: 1.0 })) return;
        this.init();
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            // 1. Sub thump
            const sub = this.ctx.createOscillator();
            const subGain = this.ctx.createGain();
            sub.type = 'sine';
            sub.frequency.setValueAtTime(160, now);
            sub.frequency.exponentialRampToValueAtTime(52, now + 0.22);
            subGain.gain.setValueAtTime(0.22, now);
            subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
            sub.connect(subGain);
            subGain.connect(this.ctx.destination);
            sub.start(now);
            sub.stop(now + 0.25);

            // 2. Whoosh rush
            const bufLen = Math.floor(this.ctx.sampleRate * 0.18);
            const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
            const ch = buf.getChannelData(0);
            for (let i = 0; i < bufLen; i++) {
                ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.07));
            }
            const noise = this.ctx.createBufferSource();
            noise.buffer = buf;
            const bp = this.ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.setValueAtTime(420, now);
            bp.frequency.exponentialRampToValueAtTime(1850, now + 0.16);
            bp.Q.value = 1.8;
            const nGain = this.ctx.createGain();
            nGain.gain.setValueAtTime(0.14, now);
            nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
            noise.connect(bp);
            bp.connect(nGain);
            nGain.connect(this.ctx.destination);
            noise.start(now);

            // 3. Crisp battle sting (D5 + A5)
            [587.33, 880.0].forEach((freq) => {
                const osc = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + 0.03);
                g.gain.setValueAtTime(0.11, now + 0.03);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
                osc.connect(g);
                g.connect(this.ctx.destination);
                osc.start(now + 0.03);
                osc.stop(now + 0.28);
            });
        } catch(e) {}
    }

    // Impact KO / avatar pecah dengan throttle 90ms agar KO massal tidak clip/bising
    playWordClashKo() {
        if (!this.enabled) return;
        const ts = Date.now();
        if (this._lastWcKoTs && (ts - this._lastWcKoTs) < 90) return;
        this._lastWcKoTs = ts;
        if (this.playWcSample('ko', { rate: 0.94 + Math.random() * 0.12 })) return;
        this.init();
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            // 1. Tight bass pop
            const bass = this.ctx.createOscillator();
            const bGain = this.ctx.createGain();
            bass.type = 'sine';
            bass.frequency.setValueAtTime(145, now);
            bass.frequency.exponentialRampToValueAtTime(44, now + 0.13);
            bGain.gain.setValueAtTime(0.20, now);
            bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
            bass.connect(bGain);
            bGain.connect(this.ctx.destination);
            bass.start(now);
            bass.stop(now + 0.15);

            // 2. Crisp shatter snap
            const bufLen = Math.floor(this.ctx.sampleRate * 0.09);
            const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
            const ch = buf.getChannelData(0);
            for (let i = 0; i < bufLen; i++) {
                ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.025));
            }
            const noise = this.ctx.createBufferSource();
            noise.buffer = buf;
            const hp = this.ctx.createBiquadFilter();
            hp.type = 'highpass';
            hp.frequency.setValueAtTime(1350, now);
            const nGain = this.ctx.createGain();
            nGain.gain.setValueAtTime(0.13, now);
            nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
            noise.connect(hp);
            hp.connect(nGain);
            nGain.connect(this.ctx.destination);
            noise.start(now);
        } catch(e) {}
    }

    // Bunyi pantulan lembut antar avatar saat bersentuhan cukup keras (throttle 180ms agar tidak bising saat ramai)
    playWordClashBump(intensity = 0.5) {
        if (!this.enabled) return;
        const ts = Date.now();
        if (this._lastWcBumpTs && (ts - this._lastWcBumpTs) < 180) return;
        this._lastWcBumpTs = ts;
        const amtSample = Math.max(0.2, Math.min(1, Number(intensity) || 0.5));
        if (this.playWcSample('bump', { volScale: 0.55 + amtSample * 0.75, rate: 0.90 + Math.random() * 0.22 })) return;
        this.init();
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const amt = Math.max(0.2, Math.min(1, Number(intensity) || 0.5));
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            const baseF = 185 + Math.random() * 55;
            osc.frequency.setValueAtTime(baseF, now);
            osc.frequency.exponentialRampToValueAtTime(baseF * 0.58, now + 0.055);
            gain.gain.setValueAtTime(0.03 + amt * 0.035, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.065);
        } catch(e) {}
    }

    // Word Clash Akuarium Cupang: bunyi gelembung pop + chime lembut saat cupang jawab benar
    playWordClashAquariumSafe(safeCount = 1) {
        if (!this.enabled) return;
        const ts = Date.now();
        if (this._lastWcAqSafeTs && (ts - this._lastWcAqSafeTs) < 110) return;
        this._lastWcAqSafeTs = ts;
        const aqRate = Math.min(1.30, 0.96 + (Math.max(1, safeCount) - 1) * 0.04);
        if (this.playWcSample('aq_safe', { rate: aqRate })) return;
        this.init();
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const pitchBoost = Math.min(180, (Math.max(1, safeCount) - 1) * 20);
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(340 + pitchBoost * 0.4, now);
            osc.frequency.exponentialRampToValueAtTime(840 + pitchBoost, now + 0.085);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.14, now + 0.014);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.135);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.145);

            const osc2 = this.ctx.createOscillator();
            const g2 = this.ctx.createGain();
            osc2.type = 'triangle';
            osc2.frequency.setValueAtTime(988 + pitchBoost, now + 0.055);
            g2.gain.setValueAtTime(0.001, now + 0.055);
            g2.gain.linearRampToValueAtTime(0.075, now + 0.075);
            g2.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
            osc2.connect(g2);
            g2.connect(this.ctx.destination);
            osc2.start(now + 0.055);
            osc2.stop(now + 0.24);
        } catch(e) {}
    }

    // Word Clash Akuarium Cupang: deru air & tirai gelembung saat sekat kaca terangkat masuk fase Clash
    playWordClashAquariumDivider() {
        if (!this.enabled) return;
        if (this.playWcSample('aq_divider', { rate: 1.0 })) return;
        this.init();
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const bufLen = Math.floor(this.ctx.sampleRate * 0.30);
            const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
            const ch = buf.getChannelData(0);
            for (let i = 0; i < bufLen; i++) {
                ch[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
            }
            const src = this.ctx.createBufferSource();
            src.buffer = buf;
            const filt = this.ctx.createBiquadFilter();
            filt.type = 'bandpass';
            filt.frequency.setValueAtTime(380, now);
            filt.frequency.exponentialRampToValueAtTime(1650, now + 0.25);
            filt.Q.value = 2.2;
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
            src.connect(filt);
            filt.connect(gain);
            gain.connect(this.ctx.destination);
            src.start(now);

            // Subtle rising water-bell alert
            [440, 587].forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + idx * 0.06);
                g.gain.setValueAtTime(0.001, now + idx * 0.06);
                g.gain.linearRampToValueAtTime(0.08, now + idx * 0.06 + 0.015);
                g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.20);
                osc.connect(g);
                g.connect(this.ctx.destination);
                osc.start(now + idx * 0.06);
                osc.stop(now + idx * 0.06 + 0.22);
            });
        } catch(e) {}
    }

    // Word Clash Akuarium Cupang: benturan air + cipratan KO (throttle 90ms)
    playWordClashAquariumKo() {
        if (!this.enabled) return;
        const ts = Date.now();
        if (this._lastWcAqKoTs && (ts - this._lastWcAqKoTs) < 90) return;
        this._lastWcAqKoTs = ts;
        if (this.playWcSample('aq_ko', { rate: 0.93 + Math.random() * 0.14 })) return;
        this.init();
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const bass = this.ctx.createOscillator();
            const bGain = this.ctx.createGain();
            bass.type = 'sine';
            bass.frequency.setValueAtTime(195, now);
            bass.frequency.exponentialRampToValueAtTime(50, now + 0.14);
            bGain.gain.setValueAtTime(0.22, now);
            bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
            bass.connect(bGain);
            bGain.connect(this.ctx.destination);
            bass.start(now);
            bass.stop(now + 0.17);

            const bufLen = Math.floor(this.ctx.sampleRate * 0.19);
            const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
            const ch = buf.getChannelData(0);
            for (let i = 0; i < bufLen; i++) {
                ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 1.5);
            }
            const src = this.ctx.createBufferSource();
            src.buffer = buf;
            const filt = this.ctx.createBiquadFilter();
            filt.type = 'bandpass';
            filt.frequency.setValueAtTime(1350, now);
            filt.frequency.exponentialRampToValueAtTime(520, now + 0.18);
            filt.Q.value = 1.6;
            const nGain = this.ctx.createGain();
            nGain.gain.setValueAtTime(0.16, now);
            nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
            src.connect(filt);
            filt.connect(nGain);
            nGain.connect(this.ctx.destination);
            src.start(now);
        } catch(e) {}
    }

    // Word Clash Akuarium Cupang: bunyi patukan / gelut 1-hit yang renyah (throttle 85ms)
    playWordClashAquariumBite() {
        if (!this.enabled) return;
        const ts = Date.now();
        if (this._lastWcAqBiteTs && (ts - this._lastWcAqBiteTs) < 85) return;
        this._lastWcAqBiteTs = ts;
        if (this.playWcSample('aq_bite', { rate: 0.92 + Math.random() * 0.18 })) return;
        this.init();
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            // Snappy water chomp pitch bend
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(520 + Math.random() * 90, now);
            osc.frequency.exponentialRampToValueAtTime(160, now + 0.065);
            g.gain.setValueAtTime(0.001, now);
            g.gain.linearRampToValueAtTime(0.17, now + 0.008);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            osc.connect(g);
            g.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.085);

            // Tiny crisp bubble snap
            const osc2 = this.ctx.createOscillator();
            const g2 = this.ctx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(640, now + 0.03);
            osc2.frequency.exponentialRampToValueAtTime(1180, now + 0.075);
            g2.gain.setValueAtTime(0.001, now + 0.03);
            g2.gain.linearRampToValueAtTime(0.08, now + 0.04);
            g2.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
            osc2.connect(g2);
            g2.connect(this.ctx.destination);
            osc2.start(now + 0.03);
            osc2.stop(now + 0.09);
        } catch(e) {}
    }
}

window.sounds = new SoundEngine();
