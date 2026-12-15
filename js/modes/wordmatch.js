// ═══════════════════════════════════════════════════════════════════
// WORD MATCH (LEVENSHTEIN DISTANCE & PERCENTAGE SIMILARITY) GAME LOGIC
// Upgraded with 6-Layer Broadcast Anti-Static & Polish Engine
// ═══════════════════════════════════════════════════════════════════
let wordMatchCurrentWord = "";
let wordMatchRevealed = [];
let wordMatchGuesses = [];
let wordMatchLatestGuess = null;
let wordMatchRound = 1;
let wordMatchAutoRevealTimer = null;
let wordMatchAutoRevealEnabled = localStorage.getItem('wordmatch_auto_reveal_enabled') !== 'false';
let wordMatchAutoRevealSeconds = Math.max(15, Math.min(180, parseInt(localStorage.getItem('wordmatch_reveal_seconds') || '60', 10) || 60));
let wordMatchAutoRevealTick = wordMatchAutoRevealSeconds;
let wordMatchTimerMsLeft = wordMatchAutoRevealSeconds * 1000;
let wordMatchGameOver = false;
let wordMatchHintsGiven = 0;
let wordMatchTransitionTimer = null;
let wordMatchTotalIncoming = 0;
let wordMatchLastWinnerName = '';
let wordMatchLastRevealedIdx = -1;
let wordMatchCelebrateWin = false;
let wordMatchRecentGuessTimes = [];

// Visual loop state (strictly cleaned up when leaving Word Match)
let wordMatchRafId = null;
let wordMatchLastFrameTs = 0;
let wordMatchClockTimer = null;
let wordMatchCursorTimer = null;
let wordMatchIdleDemoTimer = null;
let wordMatchRecordBannerTimer = null;
let wordMatchFocusHiddenSlot = 0;
let wordMatchIdleDemoIdx = 0;
let wordMatchIdleExamples = [];
let wordMatchWaveEnergy = 0.28;
let wordMatchWaveBars = [0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25];
let wordMatchTickerOffset = 0;
let wordMatchTickerSingleW = 0;
let wordMatchTickerPendingHtml = null;
let wordMatchTickerNeedsMeasure = true;
let wordMatchTickerFontHooked = false;

function wmEscapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wmLevenshtein(a, b) {
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

function wmCalculateScore(guess, target) {
  if (guess === target) return 100;
  const dist = wmLevenshtein(guess, target);
  if (dist === 1) return 99;

  const maxLen = Math.max(guess.length, target.length);
  const similarity = Math.max(0, 1 - (dist / maxLen));
  let score = Math.floor(Math.pow(similarity, 1.2) * 100);

  if (score >= 99) score = 98;
  if (score <= 0) score = 1;
  return score;
}

function wmGetBarColor(score) {
  if (score >= 100) return '#16a34a';
  if (score >= 80)  return '#fe2c55';
  if (score >= 65)  return '#f59e0b';
  if (score >= 45)  return '#c6aa24';
  return '#0284c7';
}

function wmGetHiddenIndices() {
  const out = [];
  for (let i = 0; i < wordMatchRevealed.length; i++) {
    if (wordMatchRevealed[i] === '_') out.push(i);
  }
  return out;
}

function wmDrawWaveFrame(now) {
  const cv = document.getElementById('wmWaveCanvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  if (!ctx) return;

  const isSepia = document.body.classList.contains('theme-sepia');
  const noAnim = document.body.classList.contains('no-animations');
  ctx.clearRect(0, 0, cv.width, cv.height);
  wordMatchWaveEnergy = Math.max(0.28, wordMatchWaveEnergy * 0.965);

  const topScore = wordMatchGuesses.length > 0 ? wordMatchGuesses[0].score : 0;
  const baseColor = isSepia
    ? (topScore >= 80 ? '#be123c' : '#9a6b3e')
    : (topScore >= 100 ? '#22c55e' : (topScore >= 80 ? '#fe2c55' : '#25f4ee'));

  const w = cv.width;
  const h = cv.height;
  const count = wordMatchWaveBars.length;
  const gap = 3;
  const bw = (w - gap * (count - 1)) / count;

  for (let i = 0; i < count; i++) {
    let target = 0.35;
    if (!noAnim) {
      const n1 = 0.5 + 0.5 * Math.sin(now * (0.0043 + i * 0.0007) + i * 1.37);
      const n2 = 0.5 + 0.5 * Math.cos(now * (0.0069 - i * 0.0004) + i * 2.19);
      target = Math.min(1, (0.22 + (n1 * 0.55 + n2 * 0.45) * 0.78) * (0.55 + wordMatchWaveEnergy * 0.65));
    }
    wordMatchWaveBars[i] += (target - wordMatchWaveBars[i]) * 0.22;
    const bh = Math.max(4, wordMatchWaveBars[i] * (h - 4));
    const bx = i * (bw + gap);
    const by = (h - bh) * 0.5;
    ctx.fillStyle = baseColor;
    ctx.fillRect(bx, by, bw, bh);
  }
}

function wmUpdateLiveClock() {
  const el = document.getElementById('wmLiveClock');
  if (!el) return;
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  el.textContent = `${hh}:${mm}:${ss}`;
}

function wmShowRecordBanner(text, isWinBanner = false) {
  const b = document.getElementById('wmRecordBanner');
  const txt = document.getElementById('wmRecordBannerText');
  if (!b || !txt) return;
  txt.textContent = text;
  b.classList.toggle('is-win-banner', !!isWinBanner);
  b.classList.add('show');
  if (wordMatchRecordBannerTimer) clearTimeout(wordMatchRecordBannerTimer);
  wordMatchRecordBannerTimer = setTimeout(() => {
    b.classList.remove('show');
    wordMatchRecordBannerTimer = null;
  }, 2200);
}

function wmTrimTickerName(raw, maxLen = 16) {
  const s = String(raw || '').trim();
  if (!s) return 'Penonton';
  return s.length > maxLen ? s.slice(0, maxLen - 1) + '…' : s;
}

function wmMeasureTickerWidth(track) {
  if (!track) return false;
  const copies = track.querySelectorAll('.wm-ticker-copy');
  let dist = 0;
  if (copies.length >= 2) {
    dist = copies[1].offsetLeft - copies[0].offsetLeft;
    if (!(dist > 100)) dist = copies[0].offsetWidth;
  } else if (track.scrollWidth > 0) {
    dist = track.scrollWidth / 2;
  }
  if (dist > 100) {
    wordMatchTickerSingleW = dist;
    wordMatchTickerNeedsMeasure = false;
    if (wordMatchTickerOffset >= wordMatchTickerSingleW) {
      wordMatchTickerOffset = wordMatchTickerOffset % wordMatchTickerSingleW;
    }
    return true;
  }
  return false;
}

function wmRefreshTickerContent(forceImmediate = false) {
  const track = document.getElementById('wmTickerTrack');
  if (!track) return;
  const len = wordMatchCurrentWord ? wordMatchCurrentWord.length : 5;
  const top = wordMatchGuesses.length > 0 ? wordMatchGuesses[0] : null;
  const topNick = top ? wmTrimTickerName(top.nickname, 16) : '';
  const lastWinNick = wordMatchLastWinnerName ? wmTrimTickerName(wordMatchLastWinnerName, 16) : '';
  const items = [
    `RONDE ${wordMatchRound} · KATA ${len} HURUF`,
    `TEBAKAN MASUK: ${wordMatchTotalIncoming}`,
    top
      ? `REKOR TERDEKAT: ${top.score}% (${top.word} oleh ${topNick})`
      : 'REKOR TERDEKAT: BELUM ADA · JADI YANG PERTAMA!',
    lastWinNick
      ? `JUARA TERAKHIR: ${lastWinNick}`
      : 'MAKIN MIRIP HURUF & POSISINYA, MAKIN TINGGI % BARNYA',
    `KETIK KATA ${len} HURUF DI KOMENTAR LIVE`
  ];
  const seg = items.map(t => `<span>${wmEscapeHtml(t)}</span><span class="wm-ticker-sep">•</span>`).join('');
  const html = `<div class="wm-ticker-copy">${seg}</div><div class="wm-ticker-copy" aria-hidden="true">${seg}</div>`;

  const noAnim = document.body.classList.contains('no-animations');
  const isEmpty = !track.firstElementChild;

  if (forceImmediate || isEmpty || noAnim || wordMatchTickerOffset < 8) {
    track.innerHTML = html;
    wordMatchTickerPendingHtml = null;
    wordMatchTickerNeedsMeasure = true;
    if (forceImmediate || noAnim) {
      wordMatchTickerOffset = 0;
      track.style.transform = 'translate3d(0px, 0, 0)';
    }
    if (!wmMeasureTickerWidth(track)) {
      requestAnimationFrame(() => wmMeasureTickerWidth(track));
    }
  } else {
    // Queue update and swap seamlessly at the exact wrap seam so text never jumps mid-scroll
    wordMatchTickerPendingHtml = html;
  }

  if (!wordMatchTickerFontHooked && document.fonts && document.fonts.ready) {
    wordMatchTickerFontHooked = true;
    document.fonts.ready.then(() => {
      wordMatchTickerNeedsMeasure = true;
    }).catch(() => {});
  }
}

function wmStepTileFocusCursor() {
  if (currentGameMode !== 'wordmatch' || wordMatchGameOver) return;
  const hidden = wmGetHiddenIndices();
  if (hidden.length <= 1) return;
  wordMatchFocusHiddenSlot = (wordMatchFocusHiddenSlot + 1) % hidden.length;
  const activeIdx = hidden[wordMatchFocusHiddenSlot];
  const tiles = document.querySelectorAll('#wmTilesRow .wm-tile');
  tiles.forEach((t, i) => t.classList.toggle('is-focus-cursor', i === activeIdx));
}

function wmBuildIdleExamples() {
  const len = wordMatchCurrentWord ? wordMatchCurrentWord.length : 5;
  const fallbacksByLen = {
    3: ['AIR', 'API', 'IBU'],
    4: ['KATA', 'MEJA', 'BUKU'],
    5: ['RUMAH', 'LAMPU', 'PINTU'],
    6: ['PANTAI', 'PELURU', 'PERAHU'],
    7: ['BELAJAR', 'BINTANG', 'SEKOLAH'],
    8: ['KOMPUTER', 'MATAHARI', 'SEMANGAT']
  };
  const pool = (allTargetWords && allTargetWords[len] && allTargetWords[len].length >= 8)
    ? allTargetWords[len]
    : (fallbacksByLen[len] || fallbacksByLen[5]);

  const picked = [];
  const used = new Set([wordMatchCurrentWord]);
  for (let tries = 0; tries < 40 && picked.length < 3; tries++) {
    const cand = String(pool[Math.floor(Math.random() * pool.length)] || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (!cand || cand.length !== len || used.has(cand)) continue;
    const sc = wmCalculateScore(cand, wordMatchCurrentWord);
    if (sc >= 90) continue; // Never hint exact answer in demo example
    used.add(cand);
    picked.push({ word: cand, score: sc });
  }
  if (picked.length === 0) {
    picked.push({ word: (fallbacksByLen[len] || ['RUMAH'])[0], score: 42 });
  }
  picked.sort((a, b) => a.score - b.score);
  wordMatchIdleExamples = picked;
  wordMatchIdleDemoIdx = 0;
}

function wmRenderIdleDemoSlot() {
  if (currentGameMode !== 'wordmatch' || wordMatchLatestGuess || wordMatchGuesses.length > 0) return;
  const slot = document.getElementById('wmIdleDemoSlot');
  const tipEl = document.getElementById('wmIdleDemoTip');
  if (!slot || !tipEl) return;
  if (!wordMatchIdleExamples || wordMatchIdleExamples.length === 0) wmBuildIdleExamples();
  const ex = wordMatchIdleExamples[wordMatchIdleDemoIdx % wordMatchIdleExamples.length];
  wordMatchIdleDemoIdx++;
  if (!ex) return;

  tipEl.textContent = `Contoh penilaian: ${ex.word} → ${ex.score}%`;
  slot.innerHTML = '';
  slot.appendChild(createWordMatchGuessElement({
    word: ex.word,
    score: ex.score,
    nickname: 'Contoh',
    avatar: '',
    isDemo: true
  }, true, { isDemo: true }));
}

function wmVisualLoop(now) {
  const container = document.getElementById('wordMatchContainer');
  if (currentGameMode !== 'wordmatch' || !container || container.style.display === 'none') {
    wordMatchRafId = null;
    return;
  }
  const dt = wordMatchLastFrameTs ? Math.min(60, Math.max(0, now - wordMatchLastFrameTs)) : 16;
  wordMatchLastFrameTs = now;

  wmDrawWaveFrame(now);

  // Smooth 60fps ring timer sweep
  if (wordMatchAutoRevealEnabled && !wordMatchGameOver) {
    const hiddenCount = wmGetHiddenIndices().length;
    if (hiddenCount > 1) {
      wordMatchTimerMsLeft = Math.max(0, wordMatchTimerMsLeft - dt);
      const totalMs = Math.max(1000, (wordMatchAutoRevealSeconds || 60) * 1000);
      const pct = Math.max(0, Math.min(1, wordMatchTimerMsLeft / totalMs));
      const gaugeBarEl = document.getElementById('wmGaugeBar');
      if (gaugeBarEl) gaugeBarEl.style.strokeDashoffset = (44 * (1 - pct)).toFixed(2);
    }
  }

  // Smooth continuous broadcast ticker scroll (exact 2-copy seam + deferred swap)
  const tickerTrack = document.getElementById('wmTickerTrack');
  if (tickerTrack) {
    if (document.body.classList.contains('no-animations')) {
      if (wordMatchTickerPendingHtml) {
        tickerTrack.innerHTML = wordMatchTickerPendingHtml;
        wordMatchTickerPendingHtml = null;
        wordMatchTickerNeedsMeasure = true;
      }
      if (wordMatchTickerOffset !== 0) {
        wordMatchTickerOffset = 0;
        tickerTrack.style.transform = 'translate3d(0px, 0, 0)';
      }
    } else {
      if (wordMatchTickerNeedsMeasure || wordMatchTickerSingleW <= 100) {
        wmMeasureTickerWidth(tickerTrack);
      }
      if (wordMatchTickerSingleW > 100) {
        wordMatchTickerOffset += dt * 0.042;
        if (wordMatchTickerOffset >= wordMatchTickerSingleW) {
          wordMatchTickerOffset = wordMatchTickerOffset % wordMatchTickerSingleW;
          if (wordMatchTickerPendingHtml) {
            tickerTrack.innerHTML = wordMatchTickerPendingHtml;
            wordMatchTickerPendingHtml = null;
            wordMatchTickerNeedsMeasure = true;
            wmMeasureTickerWidth(tickerTrack);
          }
        }
        tickerTrack.style.transform = `translate3d(${(-wordMatchTickerOffset).toFixed(2)}px, 0, 0)`;
      }
    }
  }

  wordMatchRafId = requestAnimationFrame(wmVisualLoop);
}

function startWordMatchVisualLoops() {
  stopWordMatchVisualLoops();
  if (currentGameMode !== 'wordmatch') return;

  wmUpdateLiveClock();
  wordMatchTickerOffset = 0;
  wordMatchTickerPendingHtml = null;
  wordMatchTickerNeedsMeasure = true;
  wmRefreshTickerContent(true);
  wordMatchLastFrameTs = performance.now();
  wordMatchRafId = requestAnimationFrame(wmVisualLoop);
  wordMatchClockTimer = setInterval(wmUpdateLiveClock, 1000);
  wordMatchCursorTimer = setInterval(wmStepTileFocusCursor, 1800);
  wordMatchIdleDemoTimer = setInterval(wmRenderIdleDemoSlot, 3800);
}

function stopWordMatchVisualLoops() {
  if (wordMatchRafId) { cancelAnimationFrame(wordMatchRafId); wordMatchRafId = null; }
  if (wordMatchClockTimer) { clearInterval(wordMatchClockTimer); wordMatchClockTimer = null; }
  if (wordMatchCursorTimer) { clearInterval(wordMatchCursorTimer); wordMatchCursorTimer = null; }
  if (wordMatchIdleDemoTimer) { clearInterval(wordMatchIdleDemoTimer); wordMatchIdleDemoTimer = null; }
  if (wordMatchRecordBannerTimer) { clearTimeout(wordMatchRecordBannerTimer); wordMatchRecordBannerTimer = null; }
  wordMatchLastFrameTs = 0;
}

function startWordMatchGame(forceWord = null) {
  if (currentGameMode !== 'wordmatch') return;

  if (wordMatchTransitionTimer) {
    clearTimeout(wordMatchTransitionTimer);
    wordMatchTransitionTimer = null;
  }
  stopWordMatchAutoReveal();

  wordMatchGameOver = false;
  wordMatchHintsGiven = 0;
  wordMatchGuesses = [];
  wordMatchLatestGuess = null;
  wordMatchTotalIncoming = 0;
  wordMatchLastRevealedIdx = -1;
  wordMatchCelebrateWin = false;
  wordMatchFocusHiddenSlot = 0;
  wordMatchRecentGuessTimes = [];
  wordMatchWaveEnergy = 0.45;
  wordMatchTickerOffset = 0;
  wordMatchTickerPendingHtml = null;
  wordMatchTickerNeedsMeasure = true;

  const recBanner = document.getElementById('wmRecordBanner');
  if (recBanner) recBanner.classList.remove('show', 'is-win-banner');

  if (forceWord) {
    wordMatchCurrentWord = forceWord.toUpperCase().trim().replace(/[^A-Z]/g, '');
    WORD_LENGTH = wordMatchCurrentWord.length;
  } else {
    // Ambil panjang kata tiap ronde dari shuffle bag allowed_lengths host (3–8 huruf)
    const chosenLen = pickNextAllowedWordLength('wordmatch', [3, 4, 5, 6, 7, 8], [5]);
    WORD_LENGTH = chosenLen;

    if (typeof window._wordMatchUsedWords === 'undefined') {
      window._wordMatchUsedWords = new Set();
    }
    let rawPool = (allTargetWords && allTargetWords[chosenLen] && allTargetWords[chosenLen].length > 0)
      ? allTargetWords[chosenLen]
      : (allValidWords && allValidWords[chosenLen] && allValidWords[chosenLen].length > 0
          ? allValidWords[chosenLen]
          : ["LAMPU", "PINTU", "RUMAH", "KUCING", "KERETA", "BELAJAR", "BINTANG"]);

    let cleanPool = rawPool
      .map(w => String(w || '').toUpperCase().trim().replace(/[^A-Z]/g, ''))
      .filter(w => w.length === chosenLen);
    if (cleanPool.length === 0) cleanPool = ["PINTU", "LAMPU", "RUMAH"];

    let unusedPool = cleanPool.filter(w => !window._wordMatchUsedWords.has(w));
    if (unusedPool.length === 0) {
      for (const w of Array.from(window._wordMatchUsedWords)) {
        if (w.length === chosenLen) window._wordMatchUsedWords.delete(w);
      }
      unusedPool = cleanPool;
    }

    let candidate = unusedPool[Math.floor(Math.random() * unusedPool.length)];
    wordMatchCurrentWord = (candidate || "PINTU").toUpperCase().trim().replace(/[^A-Z]/g, '');
    window._wordMatchUsedWords.add(wordMatchCurrentWord);
    if (allAvailableWords && Array.isArray(allAvailableWords[chosenLen])) {
      allAvailableWords[chosenLen] = allAvailableWords[chosenLen].filter(w => w !== wordMatchCurrentWord);
    }
  }

  const len = wordMatchCurrentWord.length;
  // Clues: Buka 1 huruf (pertama) untuk kata <= 6 huruf, buka 2 huruf (pertama & terakhir) untuk kata >= 7 huruf
  let clueIndices = [0];
  if (len >= 7) clueIndices.push(len - 1);

  wordMatchRevealed = wordMatchCurrentWord.split('').map((char, idx) => clueIndices.includes(idx) ? char : '_');
  wmBuildIdleExamples();

  renderWordMatchUI();
  initWordMatchAutoReveal();
  startWordMatchVisualLoops();

  console.log(`[WordMatch] Round ${wordMatchRound} started: "${wordMatchCurrentWord}" (${len} letters)`);
}

function syncWordMatchSettingsUI() {
  const toggleEl = document.getElementById('wmAutoRevealToggle');
  if (toggleEl) toggleEl.checked = wordMatchAutoRevealEnabled;
  const sliderEl = document.getElementById('wmRevealDelayInput');
  if (sliderEl) sliderEl.value = wordMatchAutoRevealSeconds;
  const labelEl = document.getElementById('wmRevealDelayLabel');
  if (labelEl) labelEl.textContent = `${wordMatchAutoRevealSeconds} Detik`;
  const rowEl = document.getElementById('wmRevealDelayControlRow');
  if (rowEl) {
    rowEl.style.opacity = wordMatchAutoRevealEnabled ? '1' : '0.45';
    rowEl.style.pointerEvents = wordMatchAutoRevealEnabled ? 'auto' : 'none';
  }
}

function toggleWmAutoReveal(checked) {
  wordMatchAutoRevealEnabled = Boolean(checked);
  try { localStorage.setItem('wordmatch_auto_reveal_enabled', String(wordMatchAutoRevealEnabled)); } catch (e) {}
  syncWordMatchSettingsUI();
  if (currentGameMode === 'wordmatch') {
    if (wordMatchAutoRevealEnabled && !wordMatchGameOver) {
      initWordMatchAutoReveal();
    } else {
      stopWordMatchAutoReveal();
      updateWordMatchTimerUI();
    }
  }
  if (typeof showToast === 'function') {
    showToast(wordMatchAutoRevealEnabled ? `Timer Reveal Word Match: AKTIF (${wordMatchAutoRevealSeconds}s)` : 'Timer Reveal Word Match: NONAKTIF', 2000);
  }
}

function updateWmRevealDelay(val) {
  const sec = Math.max(15, Math.min(180, parseInt(val, 10) || 60));
  wordMatchAutoRevealSeconds = sec;
  try { localStorage.setItem('wordmatch_reveal_seconds', String(sec)); } catch (e) {}
  syncWordMatchSettingsUI();
  if (currentGameMode === 'wordmatch' && wordMatchAutoRevealEnabled && !wordMatchGameOver) {
    wordMatchAutoRevealTick = sec;
    wordMatchTimerMsLeft = sec * 1000;
    updateWordMatchTimerUI();
  }
}

window.toggleWmAutoReveal = toggleWmAutoReveal;
window.updateWmRevealDelay = updateWmRevealDelay;
window.syncWordMatchSettingsUI = syncWordMatchSettingsUI;
window.startWordMatchVisualLoops = startWordMatchVisualLoops;
window.stopWordMatchVisualLoops = stopWordMatchVisualLoops;
setTimeout(syncWordMatchSettingsUI, 0);

function initWordMatchAutoReveal() {
  stopWordMatchAutoReveal();
  syncWordMatchSettingsUI();
  wordMatchAutoRevealTick = wordMatchAutoRevealSeconds;
  wordMatchTimerMsLeft = wordMatchAutoRevealSeconds * 1000;
  updateWordMatchTimerUI();

  if (!wordMatchAutoRevealEnabled) return;

  wordMatchAutoRevealTimer = setInterval(() => {
    if (wordMatchGameOver || currentGameMode !== 'wordmatch' || !wordMatchAutoRevealEnabled) {
      stopWordMatchAutoReveal();
      return;
    }

    wordMatchAutoRevealTick--;
    if (wordMatchAutoRevealTick <= 0) {
      wordMatchAutoRevealTick = wordMatchAutoRevealSeconds;
      wordMatchTimerMsLeft = wordMatchAutoRevealSeconds * 1000;
      revealWordMatchLetter(false);
    } else {
      wordMatchTimerMsLeft = wordMatchAutoRevealTick * 1000;
    }
    updateWordMatchTimerUI();
  }, 1000);
}

function stopWordMatchAutoReveal() {
  if (wordMatchAutoRevealTimer) {
    clearInterval(wordMatchAutoRevealTimer);
    wordMatchAutoRevealTimer = null;
  }
}

function updateWordMatchTimerUI() {
  const pillEl = document.getElementById('wmTimerPill');
  const timerTextEl = document.getElementById('wmTimerText');
  const gaugeBarEl = document.getElementById('wmGaugeBar');
  if (!pillEl || !timerTextEl) return;

  // Only hide timer pill when disabled (keep top LIVE strip + equalizer + counter alive!)
  if (!wordMatchAutoRevealEnabled) {
    pillEl.style.display = 'none';
    return;
  } else {
    pillEl.style.display = '';
  }

  const ringCircumference = 44;
  const hiddenCount = wmGetHiddenIndices().length;

  if (hiddenCount <= 1 && !wordMatchGameOver) {
    pillEl.className = 'wm-timer-gauge state-locked';
    timerTextEl.innerHTML = '<i class="fa-solid fa-lock" style="font-size: 9.5px; margin-right: 3px;"></i>Kunci';
    if (gaugeBarEl) gaugeBarEl.style.strokeDashoffset = ringCircumference;
    return;
  }

  const tick = Math.max(0, wordMatchAutoRevealTick);
  const total = Math.max(1, wordMatchAutoRevealSeconds || 60);
  const pct = Math.max(0, Math.min(100, (tick / total) * 100));
  const offset = ringCircumference - (pct / 100) * ringCircumference;

  if (gaugeBarEl) {
    gaugeBarEl.style.strokeDashoffset = offset;
  }

  let state = 'state-normal';
  if (tick <= 5) state = 'state-urgent';
  else if (tick <= 10) state = 'state-warning';
  pillEl.className = `wm-timer-gauge ${state}`;
  timerTextEl.textContent = `${tick}s`;
}

function revealWordMatchLetter(isManual = false) {
  if (wordMatchGameOver || currentGameMode !== 'wordmatch') return;

  const hiddenIndices = wmGetHiddenIndices();
  if (hiddenIndices.length > (isManual ? 0 : 1)) {
    const randomIndex = hiddenIndices[Math.floor(Math.random() * hiddenIndices.length)];
    wordMatchRevealed[randomIndex] = wordMatchCurrentWord[randomIndex];
    wordMatchHintsGiven++;
    wordMatchLastRevealedIdx = randomIndex;
    wordMatchWaveEnergy = 0.9;
    wordMatchTimerMsLeft = wordMatchAutoRevealSeconds * 1000;

    renderWordMatchUI();
    updateWordMatchTimerUI();
    if (window.sounds && typeof window.sounds.playWordMatchHint === 'function') {
      window.sounds.playWordMatchHint();
    } else if (window.sounds && typeof window.sounds.playFlip === 'function') {
      window.sounds.playFlip(0);
    }

    if (isManual) {
      showToast(`Bantuan: Huruf ke-${randomIndex + 1} terbuka: "${wordMatchCurrentWord[randomIndex]}"!`, 2000);
    } else {
      showToast(`Bantuan Otomatis: Huruf ke-${randomIndex + 1} terbuka!`, 2000);
    }
  } else if (isManual && hiddenIndices.length === 1) {
    showToast("Hanya tersisa 1 huruf lagi, ayo tebak sekarang!", 2000);
  }
}

function revealWordMatchHint() {
  if (wordMatchGameOver || currentGameMode !== 'wordmatch') return;
  revealWordMatchLetter(true);
}

function skipWordMatchRound() {
  if (currentGameMode !== 'wordmatch') return;
  if (window.playHostAudio) playHostAudio('click');
  showToast(`Melewati kata "${wordMatchCurrentWord}"...`, 2000);
  startWordMatchGame();
}

function renderWordMatchUI() {
  const container = document.getElementById('wordMatchContainer');
  if (!container || currentGameMode !== 'wordmatch') return;

  const globalRoundEl = document.getElementById('roundNumber');
  if (globalRoundEl) globalRoundEl.textContent = wordMatchRound;
  round = wordMatchRound;

  // 1. Secret tiles with targeted 3D flip on newly revealed index + active focus cursor
  const tilesRow = document.getElementById('wmTilesRow');
  if (tilesRow) {
    const hidden = wmGetHiddenIndices();
    const activeCursorIdx = (!wordMatchGameOver && hidden.length > 0)
      ? hidden[wordMatchFocusHiddenSlot % hidden.length]
      : -1;
    tilesRow.innerHTML = wordMatchRevealed.map((char, idx) => {
      const isRevealed = char !== '_';
      let cls = `wm-tile ${isRevealed ? 'revealed' : 'empty'}`;
      if (!isRevealed && idx === activeCursorIdx) cls += ' is-focus-cursor';
      if (idx === wordMatchLastRevealedIdx) cls += ' just-revealed';
      if (wordMatchCelebrateWin) cls += ' win-celebrate';
      return `<div class="${cls}" style="--tile-idx:${idx};">${isRevealed ? char : '?'}</div>`;
    }).join('');
    wordMatchLastRevealedIdx = -1;
  }

  // 2. Card win state + Guesses feed + Ticker
  const wmCard = document.getElementById('wmBoardCard');
  if (wmCard) wmCard.classList.toggle('is-win-state', wordMatchGameOver);
  renderWordMatchGuesses();
  wmRefreshTickerContent();
}

function renderWordMatchGuesses() {
  const container = document.getElementById('wmGuessesContainer');
  if (!container) return;
  container.innerHTML = '';



  if (!wordMatchLatestGuess && wordMatchGuesses.length === 0) {
    const len = wordMatchCurrentWord ? wordMatchCurrentWord.length : 5;
    container.innerHTML = `
      <div class="wm-empty-placeholder">
        <div class="wm-idle-head-row">
          <div class="wm-radar-wrap">
            <span class="wm-radar-ring"></span>
            <span class="wm-radar-ring r2"></span>
            <span class="wm-radar-core"><i class="fa-solid fa-satellite-dish"></i></span>
          </div>
          <div class="wm-idle-text-col">
            <div class="wm-empty-title">Menunggu Tebakan Live</div>
            <div class="wm-empty-desc">Ketik kata ${len} huruf di komentar!</div>
          </div>
        </div>
        <div class="wm-idle-demo-box">
          <div class="wm-idle-demo-head">
            <span id="wmIdleDemoTip">Simulasi cara main:</span>
            <span class="wm-demo-chip">CONTOH</span>
          </div>
          <div id="wmIdleDemoSlot"></div>
        </div>
      </div>
    `;
    wmRenderIdleDemoSlot();
    return;
  }

  // Tebakan Terbaru (Latest Guess)
  if (wordMatchLatestGuess) {
    const latestTitle = document.createElement('div');
    latestTitle.className = 'wm-section-title';
    latestTitle.innerHTML = '<span class="wm-section-title-left"><i class="fa-solid fa-bolt"></i> Tebakan Terbaru</span>';
    container.appendChild(latestTitle);

    container.appendChild(createWordMatchGuessElement(wordMatchLatestGuess, wordMatchLatestGuess.isNew, {
      isLatest: true,
      isNewRecord: false,
      isFlood: !!wordMatchLatestGuess.isFlood
    }));
    wordMatchLatestGuess.isNew = false;

    if (wordMatchGuesses.length > 0) {
      const divider = document.createElement('div');
      divider.className = 'wm-guess-divider';
      container.appendChild(divider);

      const bestTitle = document.createElement('div');
      bestTitle.className = 'wm-section-title';
      bestTitle.innerHTML = '<span class="wm-section-title-left"><i class="fa-solid fa-ranking-star"></i> Tebakan Terbaik</span>';
      container.appendChild(bestTitle);
    }
  }

  // Tebakan Terbaik (Top 4 sorted guesses)
  const topGuesses = wordMatchGuesses.slice(0, 4);
  topGuesses.forEach((g, idx) => {
    container.appendChild(createWordMatchGuessElement(g, g.isNew, {
      isRank1: idx === 0,
      isNewRecord: idx === 0 && !!g.isNewRecord,
      isFlood: !!g.isFlood
    }));
    g.isNew = false;
  });
}

function wmAnimateScoreCount(el, targetScore) {
  const start = Math.max(0, targetScore - 22);
  const t0 = performance.now();
  const dur = 300;
  function step(now) {
    const p = Math.min(1, (now - t0) / dur);
    el.textContent = Math.round(start + (targetScore - start) * p) + '%';
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function createWordMatchGuessElement(guessObj, isNew = false, opts = {}) {
  const el = document.createElement('div');
  let cls = 'wm-guess-item';
  if (opts.isLatest) cls += ' is-latest';
  if (opts.isRank1) cls += ' is-rank1';
  if (guessObj.score >= 75) cls += ' is-hot-bar';
  if (isNew && !opts.isFlood) cls += (opts.isNewRecord ? ' new-record' : ' new-pop');
  el.className = cls;

  const fill = document.createElement('div');
  fill.className = 'wm-guess-fill';
  const hue = Math.min(130, guessObj.score * 1.3);
  fill.style.setProperty('--wm-hue', hue);
  fill.style.setProperty('--wm-bar-color', wmGetBarColor(guessObj.score));
  const animateBar = isNew && !opts.isFlood && !document.body.classList.contains('no-animations');
  fill.style.width = animateBar ? '0%' : `${guessObj.score}%`;

  const content = document.createElement('div');
  content.className = 'wm-guess-content';

  const wordWrap = document.createElement('div');
  wordWrap.className = 'wm-guess-word-wrap';
  const wordSpan = document.createElement('span');
  wordSpan.className = 'wm-guess-word';
  wordSpan.textContent = guessObj.word;
  wordWrap.appendChild(wordSpan);

  const userWrap = document.createElement('div');
  userWrap.className = 'wm-guess-user';

  if (opts.isDemo) {
    const avBadge = document.createElement('span');
    avBadge.className = 'wm-guess-avatar-badge';
    avBadge.innerHTML = '<i class="fa-solid fa-lightbulb" style="font-size:9px;"></i>';
    userWrap.appendChild(avBadge);
  } else {
    const avatarImg = document.createElement('img');
    avatarImg.className = 'wm-guess-avatar';
    avatarImg.referrerPolicy = 'no-referrer';
    applyAvatarToImg(avatarImg, guessObj.avatar, guessObj.nickname || guessObj.userName);
    userWrap.appendChild(avatarImg);
  }

  const nameSpan = document.createElement('span');
  nameSpan.className = 'wm-guess-name';
  nameSpan.textContent = guessObj.nickname;
  userWrap.appendChild(nameSpan);

  const scoreGroup = document.createElement('div');
  scoreGroup.className = 'wm-score-group';
  const scoreBadge = document.createElement('span');
  scoreBadge.className = 'wm-guess-score';
  scoreBadge.textContent = `${guessObj.score}%`;
  scoreGroup.appendChild(scoreBadge);

  content.appendChild(wordWrap);
  content.appendChild(userWrap);
  content.appendChild(scoreGroup);

  el.appendChild(fill);
  el.appendChild(content);

  if (animateBar) {
    setTimeout(() => {
      fill.style.width = `${guessObj.score}%`;
    }, 30);
    wmAnimateScoreCount(scoreBadge, guessObj.score);
  }

  return el;
}

function processWordMatchGuess(rawWord, userData) {
  if (wordMatchGameOver || currentGameMode !== 'wordmatch') return;
  if (!wordMatchCurrentWord) return;

  const guess = (rawWord || '').toUpperCase().trim().replace(/[^A-Z]/g, '');
  if (!guess) return;

  const len = wordMatchCurrentWord.length;
  // Filter panjang kata: tebakan harus memiliki panjang yang sama dengan kata target
  if (guess.length !== len) return;

  const userId = (userData && (userData.uniqueId || userData.nickname)) || 'unknown';
  const isHost = (userId === 'host' || userId === 'host_offline' || (typeof userId === 'string' && userId.toLowerCase().includes('host')));

  // Validasi kamus global (ON = wajib kamus aktif; OFF = boleh kata bebas/gaul kecuali spam huruf kembar penuh)
  if (guess !== wordMatchCurrentWord && !isAllowedByGlobalDict(guess, len)) {
    if (isHost && typeof showToast === 'function') {
      showToast(isGlobalDictValidationOn ? `"${guess}" bukan kata baku di kamus!` : `"${guess}" ditolak (spam huruf sama)!`, 1800);
    }
    return;
  }

  // Flood protection (>3 tebakan/detik lewati count-up animasi agar tetap 60fps)
  const nowTs = Date.now();
  wordMatchRecentGuessTimes = wordMatchRecentGuessTimes.filter(ts => (nowTs - ts) < 1000);
  wordMatchRecentGuessTimes.push(nowTs);
  const isFlood = wordMatchRecentGuessTimes.length > 3;

  const score = wmCalculateScore(guess, wordMatchCurrentWord);
  const nickname = (userData && (userData.nickname || userData.uniqueId)) || 'Sobat';
  const avatar = (userData && userData.profilePictureUrl) || DEFAULT_VIEWER_AVATAR;

  const currentTopScore = (wordMatchGuesses.length > 0) ? wordMatchGuesses[0].score : 0;
  const isNewTop = score > currentTopScore && currentTopScore > 0;
  wordMatchTotalIncoming++;
  wordMatchWaveEnergy = isNewTop || score >= 100 ? 1.0 : 0.72;

  // Sound feedback adaptif berdasarkan skor kemiripan tebakan
  if (score < 100) {
    if (window.sounds && typeof window.sounds.playWordMatchScore === 'function') {
      window.sounds.playWordMatchScore(score, isNewTop);
    } else if (window.sounds && typeof window.sounds.playFlip === 'function') {
      window.sounds.playFlip(0);
    }
  }

  wordMatchLatestGuess = {
    word: guess,
    score: score,
    nickname: nickname,
    avatar: avatar,
    userId: userId,
    isNew: true,
    isNewRecord: isNewTop,
    isFlood: isFlood
  };

  // Masukkan ke daftar tebakan terbaik (hanya simpan kata unik dengan skor tertinggi)
  const existingIdx = wordMatchGuesses.findIndex(g => g.word === guess);
  if (existingIdx === -1) {
    wordMatchGuesses.push({ ...wordMatchLatestGuess });
    wordMatchGuesses.sort((a, b) => b.score - a.score);
    if (wordMatchGuesses.length > 50) wordMatchGuesses = wordMatchGuesses.slice(0, 50);
  }

  if (isNewTop && score < 100) {
    const card = document.getElementById('wmBoardCard');
    if (card) {
      card.classList.remove('is-record-flash');
      void card.offsetWidth;
      card.classList.add('is-record-flash');
    }
    wmShowRecordBanner(`REKOR BARU! ${nickname.slice(0, 14)} · ${score}%`, false);
  }

  renderWordMatchGuesses();
  wmRefreshTickerContent();

  // Kemenangan (100% atau guess === wordMatchCurrentWord)
  if (guess === wordMatchCurrentWord || score === 100) {
    wordMatchGameOver = true;
    wordMatchCelebrateWin = true;
    stopWordMatchAutoReveal();

    // Buka seluruh huruf di papan dengan stagger wave animasi
    wordMatchRevealed = wordMatchCurrentWord.split('');
    renderWordMatchUI();

    handleWordMatchWin(userData);
  }
}

function handleWordMatchWin(userData) {
  const winnerName = userData ? (userData.nickname || userData.uniqueId || 'Someone') : 'Someone';
  const avatarUrl = (userData && userData.profilePictureUrl) ? userData.profilePictureUrl : DEFAULT_VIEWER_AVATAR;
  const userId = userData ? (userData.uniqueId || userData.nickname) : null;
  wordMatchLastWinnerName = winnerName;

  let winPts = 25;
  if (wordMatchHintsGiven === 1) {
    winPts = 15;
  } else if (wordMatchHintsGiven >= 2) {
    winPts = 10;
  }

  wmShowRecordBanner(`TERTEBAK 100%! ${winnerName.slice(0, 14)} (+${winPts} PTS)`, true);
  wmRefreshTickerContent();

  if (winPts > 0) {
    addPoints(userData, winPts);
    if (typeof recordWin === 'function' && userId) {
      recordWin(userId);
    }
    if (typeof showFloatingPoints === 'function') {
      showFloatingPoints(winPts, 'wmTilesRow');
    }
  }

  lastRoundWinner = userData;
  lastRoundTargetWord = wordMatchCurrentWord;

  const winOverlay = document.getElementById('winOverlay');
  const winAvatar = document.getElementById('winAvatar');
  if (winAvatar) {
    applyAvatarToImg(winAvatar, avatarUrl, document.getElementById('winName')?.textContent || '');
  }

  const winNameEl = document.getElementById('winName');
  if (winNameEl) winNameEl.textContent = winnerName;

  const winPtsEl = document.getElementById('winPts');
  if (winPtsEl) {
    winPtsEl.textContent = `+${winPts} Pts`;
  }

  const winWordEl = document.getElementById('winWord');
  if (winWordEl) {
    winWordEl.innerHTML = '';
    winWordEl.textContent = wordMatchCurrentWord;
    winWordEl.style.display = 'block';
    winWordEl.style.fontSize = '';
    winWordEl.style.letterSpacing = '';
    winWordEl.style.marginTop = '';
  }

  if (window.sounds) {
    if (typeof window.sounds.playGreenChime === 'function') window.sounds.playGreenChime();
    if (typeof window.sounds.playWin === 'function') window.sounds.playWin();
  }

  wordMatchRound++;

  setTimeout(() => {
    triggerWinTransition(4000, false);
  }, 2300);
}

window.revealWordMatchHint = revealWordMatchHint;
window.skipWordMatchRound = skipWordMatchRound;
window.startWordMatchGame = startWordMatchGame;
window.processWordMatchGuess = processWordMatchGuess;
window.handleWordMatchWin = handleWordMatchWin;
