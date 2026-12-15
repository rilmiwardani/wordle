// ─── Music Settings Functions ───
window.openMusicSettings = function(e) {
  if (e) e.stopPropagation();
  const dropdown = document.getElementById('settingsDropdown');
  if (dropdown) dropdown.classList.remove('open');
  
  const reqToggle = document.getElementById('musicRequestsEnabled');
  if (reqToggle) reqToggle.checked = musicSettings.requestsEnabled !== false;

  const followToggle = document.getElementById('musicFollowerOnlyToggle');
  if (followToggle) followToggle.checked = !!musicSettings.followerOnly;

  document.getElementById('musicMaxGlobal').value = musicSettings.maxGlobal;
  document.getElementById('musicMaxUser').value = musicSettings.maxUser;
  document.getElementById('musicMaxDuration').value = musicSettings.maxDuration;
  const cdInput = document.getElementById('musicCooldownSeconds');
  if (cdInput) cdInput.value = musicSettings.cooldownSeconds !== undefined ? musicSettings.cooldownSeconds : 60;
  document.getElementById('musicBannedKeywords').value = musicSettings.bannedKeywords.join(', ');
  
  document.getElementById('musicVolumeSlider').value = musicSettings.volume;
  document.getElementById('musicVolumeLabel').textContent = `${musicSettings.volume}%`;

  const modalStyleSelect = document.getElementById('modalMusicPlayerStyleSelect');
  if (modalStyleSelect) modalStyleSelect.value = musicSettings.playerStyle || 'vinyl';
  applyMusicOverlayVisibility();

  const ambianceToggle = document.getElementById('musicRadioAmbianceToggle');
  const ambianceSlider = document.getElementById('musicRadioAmbianceSlider');
  const ambianceLabel = document.getElementById('musicRadioAmbianceLabel');
  const ambianceContainer = document.getElementById('musicRadioAmbianceSliderContainer');

  const isAmbianceOn = musicSettings.radioAmbiance === true;
  if (ambianceToggle) ambianceToggle.checked = isAmbianceOn;
  if (ambianceSlider) ambianceSlider.value = musicSettings.radioAmbianceVolume || 20;
  if (ambianceLabel) ambianceLabel.textContent = `${musicSettings.radioAmbianceVolume || 20}%`;
  if (ambianceContainer) ambianceContainer.style.display = isAmbianceOn ? 'block' : 'none';

  if (typeof updateLyricsOffsetUI === 'function') {
    updateLyricsOffsetUI();
  }

  const randomGenreSelect = document.getElementById('modalMusicRandomGenreSelect');
  if (randomGenreSelect) randomGenreSelect.value = musicSettings.randomGenre || 'milenial';

  document.getElementById('musicSettingsModal').style.display = 'flex';
};

window.updateMusicVolumeUI = function(val) {
  document.getElementById('musicVolumeLabel').textContent = `${val}%`;
  if (ytPlayer && ytPlayer.setVolume) {
    ytPlayer.setVolume(val);
  }
};

window.saveMusicSettings = function() {
  const reqToggle = document.getElementById('musicRequestsEnabled');
  musicSettings.requestsEnabled = reqToggle ? reqToggle.checked : true;

  const followToggle = document.getElementById('musicFollowerOnlyToggle');
  musicSettings.followerOnly = followToggle ? followToggle.checked : false;
  const followGroupToggle = document.getElementById('musicFollowerOnlyGroupToggle');
  if (followGroupToggle) followGroupToggle.checked = musicSettings.followerOnly;
  if (localSocket) {
    localSocket.emit('update-game-settings', { followerOnlyMusic: musicSettings.followerOnly });
  }

  musicSettings.maxGlobal = parseInt(document.getElementById('musicMaxGlobal').value) || 20;
  musicSettings.maxUser = parseInt(document.getElementById('musicMaxUser').value) || 2;
  musicSettings.maxDuration = parseInt(document.getElementById('musicMaxDuration').value) || 6;
  const cdInputVal = document.getElementById('musicCooldownSeconds');
  musicSettings.cooldownSeconds = cdInputVal ? (parseInt(cdInputVal.value) ?? 60) : 60;
  musicSettings.volume = parseInt(document.getElementById('musicVolumeSlider').value) || 50;

  const randomGenreSelect = document.getElementById('modalMusicRandomGenreSelect');
  if (randomGenreSelect) musicSettings.randomGenre = randomGenreSelect.value;
  const modalOverlayT = document.getElementById('modalMusicOverlayVisibleToggle');
  if (modalOverlayT) musicSettings.overlayVisible = !!modalOverlayT.checked;
  applyMusicOverlayVisibility();

  const ambianceToggle = document.getElementById('musicRadioAmbianceToggle');
  const ambianceSlider = document.getElementById('musicRadioAmbianceSlider');
  musicSettings.radioAmbiance = ambianceToggle ? ambianceToggle.checked : false;
  musicSettings.radioAmbianceVolume = ambianceSlider ? (parseInt(ambianceSlider.value) || 20) : 20;
  if (window.sounds) {
    window.sounds.setRadioAmbiance(musicSettings.radioAmbiance, musicSettings.radioAmbianceVolume);
    if (isMusicPlaying && musicSettings.radioAmbiance) {
      window.sounds.startRadioAmbiance();
    } else {
      window.sounds.stopRadioAmbiance();
    }
  }
  
  const keywords = document.getElementById('musicBannedKeywords').value;
  musicSettings.bannedKeywords = keywords.split(',').map(k => k.trim().toLowerCase()).filter(k => k);
  
  localStorage.setItem('music_settings', JSON.stringify(musicSettings));
  if (localSocket) {
    localSocket.emit('update-game-settings', { 
      followerOnlyMusic: musicSettings.followerOnly,
      musicCooldown: musicSettings.cooldownSeconds
    });
  }
  const modalStyleSelect = document.getElementById('modalMusicPlayerStyleSelect');
  if (modalStyleSelect && modalStyleSelect.value) {
    changeMusicPlayerStyle(modalStyleSelect.value);
  }

  document.getElementById('musicSettingsModal').style.display = 'none';
  
  if (ytPlayer && ytPlayer.setVolume) {
    ytPlayer.setVolume(musicSettings.volume);
  }
  
  // Re-start instruction rotation so the change in !play instruction is immediately reflected
  startInstructionRotation();
  
  showToast("✅ Pengaturan Musik disimpan!");
};

// ─── Social Audio Settings Functions ───
let socialAudioSettings = {
  enabled: true,
  duckingEnabled: true,
  volume: 80,
  followSound: "https://www.myinstants.com/media/sounds/anime-wow.mp3",
  defaultGiftSound: "https://www.myinstants.com/media/sounds/coin-sound-effect.mp3",
  customGifts: [
    { giftName: "mawar", soundUrl: "https://www.myinstants.com/media/sounds/uwu.mp3" },
    { giftName: "universe", soundUrl: "https://www.myinstants.com/media/sounds/tuturu.mp3" }
  ]
};
try {
  const savedSocialAudio = localStorage.getItem('social_audio_settings');
  if (savedSocialAudio) {
    socialAudioSettings = JSON.parse(savedSocialAudio);
  }
} catch(e) {}

window.openSocialAudioSettings = function(e) {
  if (e) e.stopPropagation();
  const dropdown = document.getElementById('settingsDropdown');
  if (dropdown) dropdown.classList.remove('open');
  
  document.getElementById('socialAudioEnabled').checked = socialAudioSettings.enabled !== false;
  const duckingEl = document.getElementById('socialAudioDuckingEnabled');
  if (duckingEl) duckingEl.checked = socialAudioSettings.duckingEnabled !== false;
  document.getElementById('socialAudioVolumeSlider').value = socialAudioSettings.volume;
  document.getElementById('socialAudioVolumeLabel').textContent = `${socialAudioSettings.volume}%`;
  document.getElementById('socialAudioFollowUrl').value = socialAudioSettings.followSound || '';
  document.getElementById('socialAudioDefaultGiftUrl').value = socialAudioSettings.defaultGiftSound || '';
  
  // Format custom gifts mapping text: "Rose = URL"
  const mappingLines = (socialAudioSettings.customGifts || []).map(item => {
    return `${item.giftName} = ${item.soundUrl}`;
  });
  document.getElementById('socialAudioCustomGifts').value = mappingLines.join('\n');
  
  document.getElementById('socialAudioSettingsModal').style.display = 'flex';
};

window.saveSocialAudioSettings = function() {
  socialAudioSettings.enabled = document.getElementById('socialAudioEnabled').checked;
  const duckingEl = document.getElementById('socialAudioDuckingEnabled');
  socialAudioSettings.duckingEnabled = duckingEl ? duckingEl.checked : true;
  socialAudioSettings.volume = parseInt(document.getElementById('socialAudioVolumeSlider').value) || 80;
  socialAudioSettings.followSound = document.getElementById('socialAudioFollowUrl').value.trim();
  socialAudioSettings.defaultGiftSound = document.getElementById('socialAudioDefaultGiftUrl').value.trim();
  
  const customGiftsText = document.getElementById('socialAudioCustomGifts').value;
  const lines = customGiftsText.split('\n');
  const customGifts = [];
  lines.forEach(line => {
    const parts = line.split('=');
    if (parts.length === 2) {
      const name = parts[0].trim().toLowerCase();
      const url = parts[1].trim();
      if (name && url) {
        customGifts.push({ giftName: name, soundUrl: url });
      }
    }
  });
  socialAudioSettings.customGifts = customGifts;
  
  localStorage.setItem('social_audio_settings', JSON.stringify(socialAudioSettings));
  document.getElementById('socialAudioSettingsModal').style.display = 'none';
  
  showToast("✅ Pengaturan Sound Alert disimpan!");
};

function playSocialAlertAudio(soundUrl) {
  if (!socialAudioSettings.enabled || !soundUrl) return;
  try {
    const audio = new Audio(soundUrl);
    audio.volume = (socialAudioSettings.volume / 100);
    
    // Duck music if enabled
    const shouldDuck = socialAudioSettings.duckingEnabled !== false;
    if (shouldDuck) {
      duckMusicVolume();
    }
    audio.play().catch(e => {
      console.log('[SocialAudio] Play blocked', e);
      if (shouldDuck) restoreMusicVolume();
    });
    
    audio.onended = () => {
      if (shouldDuck) restoreMusicVolume();
    };
    audio.onerror = () => {
      if (shouldDuck) restoreMusicVolume();
    };
  } catch (err) {
    console.warn('[SocialAudio] Play error', err);
    if (socialAudioSettings.duckingEnabled !== false) restoreMusicVolume();
  }
}

window.previewAlertSound = function(url) {
  if (!url) {
    showToast("⚠️ Masukkan URL sound alert terlebih dahulu!");
    return;
  }
  
  try {
    const vol = parseInt(document.getElementById('socialAudioVolumeSlider').value) || 80;
    const audio = new Audio(url);
    audio.volume = vol / 100;
    
    const shouldDuck = socialAudioSettings.duckingEnabled !== false;
    if (shouldDuck) duckMusicVolume();
    audio.play().catch(e => {
      showToast("🚫 Gagal memutar suara! Periksa kembali URL.");
      if (shouldDuck) restoreMusicVolume();
    });
    
    audio.onended = () => {
      if (shouldDuck) restoreMusicVolume();
    };
    audio.onerror = () => {
      showToast("🚫 Gagal memutar suara! Format URL salah atau diblokir.");
      if (shouldDuck) restoreMusicVolume();
    };
  } catch (err) {
    showToast("🚫 Gagal memutar file audio!");
    if (socialAudioSettings.duckingEnabled !== false) restoreMusicVolume();
  }
};

window.testCustomGiftSound = function() {
  const giftNameInput = document.getElementById('socialAudioTestGiftName');
  if (!giftNameInput) return;
  
  const testName = giftNameInput.value.trim().toLowerCase();
  if (!testName) {
    showToast("⚠️ Ketik nama gift yang ingin ditest!");
    return;
  }
  
  const customGiftsText = document.getElementById('socialAudioCustomGifts').value;
  const lines = customGiftsText.split('\n');
  let matchedUrl = "";
  
  lines.forEach(line => {
    const parts = line.split('=');
    if (parts.length === 2) {
      const name = parts[0].trim().toLowerCase();
      const url = parts[1].trim();
      if (name === testName) {
        matchedUrl = url;
      }
    }
  });
  
  if (matchedUrl) {
    showToast(`🔊 Memutar suara kustom untuk gift "${testName}"...`);
    previewAlertSound(matchedUrl);
  } else {
    const defaultUrl = document.getElementById('socialAudioDefaultGiftUrl').value.trim();
    showToast(`🔊 Gift "${testName}" tidak terdaftar. Memutar suara umum...`);
    previewAlertSound(defaultUrl);
  }
};

window.openCustomSFXSettings = function(e) {
  if (e) e.stopPropagation();
  const dropdown = document.getElementById('settingsDropdown');
  if (dropdown) dropdown.classList.remove('open');
  
  document.getElementById('customSfxEnabled').checked = customSfxSettings.enabled !== false;
  document.getElementById('customSfxVolumeSlider').value = customSfxSettings.volume;
  document.getElementById('customSfxVolumeLabel').textContent = `${customSfxSettings.volume}%`;
  
  document.getElementById('customSfxStartUrl').value = customSfxSettings.start || '';
  document.getElementById('customSfxWinUrl').value = customSfxSettings.win || '';
  document.getElementById('customSfxCloseUrl').value = customSfxSettings.close || '';
  document.getElementById('customSfxCorrectUrl').value = customSfxSettings.correct || '';
  document.getElementById('customSfxInteractionUrl').value = customSfxSettings.interaction || '';
  document.getElementById('customSfxClickUrl').value = customSfxSettings.click || '';
  document.getElementById('customSfxInvalidUrl').value = customSfxSettings.invalid || '';
  
  document.getElementById('customSfxSettingsModal').style.display = 'flex';
};

window.saveCustomSFXSettings = function() {
  customSfxSettings.enabled = document.getElementById('customSfxEnabled').checked;
  customSfxSettings.volume = parseInt(document.getElementById('customSfxVolumeSlider').value) || 80;
  
  customSfxSettings.start = document.getElementById('customSfxStartUrl').value.trim();
  customSfxSettings.win = document.getElementById('customSfxWinUrl').value.trim();
  customSfxSettings.close = document.getElementById('customSfxCloseUrl').value.trim();
  customSfxSettings.correct = document.getElementById('customSfxCorrectUrl').value.trim();
  customSfxSettings.interaction = document.getElementById('customSfxInteractionUrl').value.trim();
  customSfxSettings.click = document.getElementById('customSfxClickUrl').value.trim();
  customSfxSettings.invalid = document.getElementById('customSfxInvalidUrl').value.trim();
  
  localStorage.setItem('custom_sfx_settings', JSON.stringify(customSfxSettings));
  document.getElementById('customSfxSettingsModal').style.display = 'none';
  
  showToast("✅ Pengaturan SFX Kustom disimpan!");
};

window.previewCustomSfxSound = function(type) {
  const inputEl = document.getElementById(`customSfx${type.charAt(0).toUpperCase() + type.slice(1)}Url`);
  if (!inputEl) return;
  const url = inputEl.value.trim();
  if (!url) {
    showToast(`⚠️ Masukkan URL audio untuk event ${type} terlebih dahulu!`);
    return;
  }
  
  try {
    const vol = parseInt(document.getElementById('customSfxVolumeSlider').value) || 80;
    const audio = new Audio(url);
    audio.volume = vol / 100;
    
    duckMusicVolume();
    audio.play().catch(e => {
      showToast("🚫 Gagal memutar suara! Periksa kembali URL.");
      restoreMusicVolume();
    });
    
    audio.onended = () => {
      restoreMusicVolume();
    };
    audio.onerror = () => {
      showToast("🚫 Gagal memutar suara! Format URL salah atau diblokir.");
      restoreMusicVolume();
    };
  } catch (err) {
    showToast("🚫 Gagal memutar file audio!");
    restoreMusicVolume();
  }
};

window.handleSfxFileUpload = function(inputEl, type) {
  const file = inputEl.files[0];
  if (!file) return;
  
  // Cek ukuran file (rekomendasi maks 500KB agar muat di localStorage)
  if (file.size > 500 * 1024) {
    showToast("⚠️ Ukuran file terlalu besar! Gunakan file di bawah 500KB agar tersimpan dengan aman.");
    inputEl.value = "";
    return;
  }
  
  const reader = new FileReader();
  reader.onload = function(e) {
    const dataUrl = e.target.result;
    const urlInput = document.getElementById(`customSfx${type.charAt(0).toUpperCase() + type.slice(1)}Url`);
    if (urlInput) {
      urlInput.value = dataUrl;
      showToast(`✅ File audio untuk ${type} berhasil dimuat! Klik Simpan untuk menyimpan.`);
    }
    inputEl.value = ""; // Reset input file agar bisa mendeteksi file yang sama jika di-upload ulang
  };
  reader.onerror = function() {
    showToast("🚫 Gagal membaca file audio!");
    inputEl.value = "";
  };
  reader.readAsDataURL(file);
};

// ─── TTS Settings Functions ───
let ttsSettings = {
  enabled: false,
  followerOnly: false,
  readNickname: true,
  mode: 'all',
  voiceURI: '',
  volume: 100
};
try {
  const savedTTS = localStorage.getItem('tts_settings');
  if (savedTTS) {
    ttsSettings = JSON.parse(savedTTS);
    if (ttsSettings.volume === undefined) ttsSettings.volume = 100;
    if (ttsSettings.readNickname === undefined) ttsSettings.readNickname = true;
  }
} catch(e) {}

let availableVoices = [];
function loadTTSVoices() {
  availableVoices = window.speechSynthesis.getVoices();
  const select = document.getElementById('ttsVoiceSelect');
  if (select) {
    select.innerHTML = '<option value="">Default Browser Voice</option>';
    availableVoices.forEach(voice => {
      const option = document.createElement('option');
      option.value = voice.voiceURI;
      option.textContent = `${voice.name} (${voice.lang})`;
      if (voice.voiceURI === ttsSettings.voiceURI) option.selected = true;
      select.appendChild(option);
    });
  }
}
if (window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = loadTTSVoices;
  setTimeout(loadTTSVoices, 500);
}

window.openTTSSettings = function(e) {
  if (e) e.stopPropagation();
  const dropdown = document.getElementById('settingsDropdown');
  if (dropdown) dropdown.classList.remove('open');
  
  loadTTSVoices(); // Reload voices just in case
  
  document.getElementById('ttsEnabledToggle').checked = ttsSettings.enabled;
  document.getElementById('ttsFollowerOnlyToggle').checked = ttsSettings.followerOnly;
  
  if (document.getElementById('ttsReadNicknameToggle')) {
    document.getElementById('ttsReadNicknameToggle').checked = ttsSettings.readNickname;
  }
  
  document.getElementById('ttsModeSelect').value = ttsSettings.mode;
  document.getElementById('ttsVoiceSelect').value = ttsSettings.voiceURI;
  
  document.getElementById('ttsVolumeSlider').value = ttsSettings.volume;
  document.getElementById('ttsVolumeLabel').textContent = `${ttsSettings.volume}%`;
  
  document.getElementById('hostAudioEnabledToggle').checked = hostAudioSettings.enabled;
  document.getElementById('hostAudioVolumeSlider').value = hostAudioSettings.volume;
  document.getElementById('hostAudioVolumeLabel').textContent = `${hostAudioSettings.volume}%`;
  
  document.getElementById('ttsSettingsModal').style.display = 'flex';
};

window.updateTTSVolumeUI = function(val) {
  document.getElementById('ttsVolumeLabel').textContent = `${val}%`;
  // We can temporarily store the active volume for testTTS
  window._tempTTSVolume = parseInt(val) || 100;
};

// Original save function handled directly, hook handles host audio
const originalSaveTTS2 = window.saveTTSSettings;
window.saveTTSSettings = function() {
  ttsSettings.enabled = document.getElementById('ttsEnabledToggle').checked;
  ttsSettings.followerOnly = document.getElementById('ttsFollowerOnlyToggle').checked;
  if (document.getElementById('ttsReadNicknameToggle')) {
    ttsSettings.readNickname = document.getElementById('ttsReadNicknameToggle').checked;
  }
  ttsSettings.mode = document.getElementById('ttsModeSelect').value;
  ttsSettings.voiceURI = document.getElementById('ttsVoiceSelect').value;
  ttsSettings.volume = parseInt(document.getElementById('ttsVolumeSlider').value) || 100;
  
  localStorage.setItem('tts_settings', JSON.stringify(ttsSettings));
  document.getElementById('ttsSettingsModal').style.display = 'none';
  window._tempTTSVolume = null;
  
  // Also save host audio (from hook)
  hostAudioSettings.enabled = document.getElementById('hostAudioEnabledToggle').checked;
  hostAudioSettings.volume = parseInt(document.getElementById('hostAudioVolumeSlider').value) || 100;
  localStorage.setItem('host_audio_settings', JSON.stringify(hostAudioSettings));
  window._tempHostAudioVolume = null;
  
  showToast("✅ Pengaturan Suara disimpan!");
};

window.testTTS = function() {
  if (!window.speechSynthesis) return;
  const voiceURI = document.getElementById('ttsVoiceSelect').value;
  const utterance = new SpeechSynthesisUtterance("Halo, ini adalah tes pembaca suara dari TikTok Wordle!");
  
  const vol = (window._tempTTSVolume !== undefined && window._tempTTSVolume !== null) ? window._tempTTSVolume : ttsSettings.volume;
  utterance.volume = vol / 100;
  
  if (voiceURI && availableVoices.length > 0) {
    const selectedVoice = availableVoices.find(v => v.voiceURI === voiceURI);
    if (selectedVoice) utterance.voice = selectedVoice;
  }
  
  // Duck musik saat test TTS
  utterance.onstart = function() { duckMusicVolume(); };
  utterance.onend = function() { restoreMusicVolume(); };
  utterance.onerror = function() { restoreMusicVolume(); };
  
  window.speechSynthesis.cancel(); // Stop any currently playing speech
  window.speechSynthesis.speak(utterance);
};

function readTTS(nickname, comment, followRole, isFollower) {
  if (!ttsSettings.enabled || !window.speechSynthesis) return;
  
  const nickLower = (nickname || '').toLowerCase();
  const isCached = knownFollowers.has(nickLower);

  if (ttsSettings.followerOnly) {
    // Check if the user is a follower (followRole 1 or 2, or isFollower boolean, or cached)
    if (followRole !== 1 && followRole !== 2 && !isFollower && !isCached) return;
  }
  
  const msg = comment.trim();
  if (msg.startsWith('!')) return; // Ignore commands
  
  let textToSpeak = "";
  if (ttsSettings.mode === 'guess_only') {
    if (/^[a-zA-Z]+$/.test(msg)) {
       textToSpeak = ttsSettings.readNickname ? `${nickname} menebak ${msg}` : msg;
    }
  } else {
    textToSpeak = ttsSettings.readNickname ? `${nickname} berkata ${msg}` : msg;
  }
  
  if (textToSpeak) {
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.volume = ttsSettings.volume / 100;
    
    if (ttsSettings.voiceURI && availableVoices.length > 0) {
      const selectedVoice = availableVoices.find(v => v.voiceURI === ttsSettings.voiceURI);
      if (selectedVoice) utterance.voice = selectedVoice;
    }
    
    // Duck musik saat TTS bicara
    utterance.onstart = function() { duckMusicVolume(); };
    utterance.onend = function() { restoreMusicVolume(); };
    utterance.onerror = function() { restoreMusicVolume(); };
    
    window.speechSynthesis.speak(utterance);
  }
}

// ─── Host MP3 Audio Auto Functions ───
let hostAudioSettings = {
  enabled: false,
  volume: 100
};
try {
  const savedHostAudio = localStorage.getItem('host_audio_settings');
  if (savedHostAudio) hostAudioSettings = JSON.parse(savedHostAudio);
} catch(e) {}

const hostAudioFiles = {
  start: ['assets/audio/start.mp3'],
  win: ['assets/audio/win1.mp3', 'assets/audio/win2.mp3'],
  close: ['assets/audio/dikit-lagi.mp3'],
  interaction: ['assets/audio/interaction.mp3', 'assets/audio/interaction2.mp3']
};

const sfxAudioFiles = {
  win: ['assets/audio/sfx-win.mp3']
};

let customSfxSettings = {
  enabled: true,
  volume: 80,
  start: '',
  win: '',
  close: '',
  correct: '',
  interaction: '',
  click: '',
  invalid: ''
};
try {
  const savedCustomSfx = localStorage.getItem('custom_sfx_settings');
  if (savedCustomSfx) {
    customSfxSettings = Object.assign(customSfxSettings, JSON.parse(savedCustomSfx));
  }
} catch (e) {
  console.warn('Failed to load custom SFX settings', e);
}

let currentHostAudio = null;
let _musicDucked = false;
let _duckRestoreTimer = null;
const DUCK_VOLUME_RATIO = 0.55; // Musik turun halus ke 55% saat host audio/alert bermain (Soft Ducking)

// ─── Audio Ducking: turunkan volume YouTube secara halus saat host bicara / alert ───
function duckMusicVolume() {
  if (_musicDucked) return;
  _musicDucked = true;
  try {
    if (ytPlayer && ytPlayer.setVolume && isMusicPlaying) {
      const duckedVol = Math.max(1, Math.round(musicSettings.volume * DUCK_VOLUME_RATIO));
      ytPlayer.setVolume(duckedVol);
      console.log('[Audio] Music soft-ducked to', duckedVol + '%');
    }
  } catch(e) { console.warn('[Audio] Duck error', e); }

  // Failsafe auto-restore setelah 6 detik jika audio selesai tanpa event atau macet
  if (_duckRestoreTimer) clearTimeout(_duckRestoreTimer);
  _duckRestoreTimer = setTimeout(() => {
    restoreMusicVolume();
  }, 6000);
}

function restoreMusicVolume() {
  if (_duckRestoreTimer) {
    clearTimeout(_duckRestoreTimer);
    _duckRestoreTimer = null;
  }
  if (!_musicDucked) return;
  _musicDucked = false;
  try {
    if (ytPlayer && ytPlayer.setVolume) {
      ytPlayer.setVolume(musicSettings.volume);
      console.log('[Audio] Music restored to', musicSettings.volume + '%');
    }
  } catch(e) { console.warn('[Audio] Restore error', e); }
}

let lastSfxPlayTimes = {};

window.playHostAudio = function(type) {
  const now = Date.now();
  // Throttle high-frequency minor events to prevent overlapping audio chaos
  if (['interaction', 'click', 'invalid'].includes(type)) {
    const lastPlay = lastSfxPlayTimes[type] || 0;
    if (now - lastPlay < 300) {
      return; // Skip if played less than 300ms ago
    }
    lastSfxPlayTimes[type] = now;
  }

  // 1. Play Custom SFX if configured & enabled (independent of host voice audio settings)
  let customSfxPlayed = false;
  if (customSfxSettings.enabled && customSfxSettings[type]) {
    const customUrl = customSfxSettings[type].trim();
    if (customUrl) {
      try {
        const customAudio = new Audio(customUrl);
        customAudio.volume = (customSfxSettings.volume / 100);
        customAudio.play().catch(e => console.log('Custom SFX play blocked', e));
      } catch (e) {
        console.warn('Custom SFX play error', e);
      }
      customSfxPlayed = true;
    }
  }

  // 2. Play default SFX if no custom SFX was played (only if host audio is enabled)
  if (hostAudioSettings.enabled && !customSfxPlayed) {
    if (typeof sfxAudioFiles !== 'undefined' && sfxAudioFiles[type]) {
      const sfxFiles = sfxAudioFiles[type];
      if (sfxFiles && sfxFiles.length > 0) {
        const sfxFile = sfxFiles[Math.floor(Math.random() * sfxFiles.length)];
        try {
          const sfxAudio = new Audio(sfxFile);
          sfxAudio.volume = (hostAudioSettings.volume / 100) * 0.25;
          sfxAudio.play().catch(e => console.log('SFX play blocked', e));
        } catch (e) {
          console.warn('SFX play error', e);
        }
      }
    }
  }

  // 3. Play host voice audio
  if (!hostAudioSettings.enabled) return;
  
  const files = hostAudioFiles[type];
  if (!files || files.length === 0) return;
  
  // If a major event (win or start), cancel current audio and play new one
  if (type === 'win' || type === 'start') {
    if (currentHostAudio) {
      currentHostAudio.pause();
      currentHostAudio.currentTime = 0;
    }
  } else {
    // If minor event (close, interaction), and HOST audio is already playing, skip
    if (currentHostAudio && !currentHostAudio.paused) {
      return;
    }
  }
  
  const file = files[Math.floor(Math.random() * files.length)];
  currentHostAudio = new Audio(file);
  currentHostAudio.volume = hostAudioSettings.volume / 100;
  
  // Duck musik YouTube selama host audio bermain
  duckMusicVolume();
  
  currentHostAudio.onended = function() {
    restoreMusicVolume();
  };
  currentHostAudio.onerror = function() {
    restoreMusicVolume();
  };
  
  currentHostAudio.play().catch(e => {
    console.log('Host audio play blocked', e);
    restoreMusicVolume(); // Restore jika play gagal
  });
};

window.testHostAudio = function() {
  const types = Object.keys(hostAudioFiles);
  const randomType = types[Math.floor(Math.random() * types.length)];
  
  const vol = (window._tempHostAudioVolume !== undefined && window._tempHostAudioVolume !== null) ? window._tempHostAudioVolume : hostAudioSettings.volume;

  // 1. Test Custom SFX if exists
  let customSfxPlayed = false;
  if (customSfxSettings.enabled && customSfxSettings[randomType]) {
    const customUrl = customSfxSettings[randomType].trim();
    if (customUrl) {
      setTimeout(() => {
        try {
          const customAudio = new Audio(customUrl);
          customAudio.volume = (customSfxSettings.volume / 100);
          customAudio.play().catch(e => console.log('Custom SFX test play blocked', e));
        } catch (e) {
          console.warn('Custom SFX test play error', e);
        }
      }, 300);
      customSfxPlayed = true;
    }
  }

  // 2. Play default SFX if no custom SFX was played
  if (!customSfxPlayed && typeof sfxAudioFiles !== 'undefined' && sfxAudioFiles[randomType]) {
    const sfxFiles = sfxAudioFiles[randomType];
    if (sfxFiles && sfxFiles.length > 0) {
      const sfxFile = sfxFiles[Math.floor(Math.random() * sfxFiles.length)];
      setTimeout(() => {
        const sfxAudio = new Audio(sfxFile);
        sfxAudio.volume = (vol / 100) * 0.25;
        sfxAudio.play().catch(e => console.log('SFX play blocked', e));
      }, 300);
    }
  }

  const files = hostAudioFiles[randomType];
  const file = files[Math.floor(Math.random() * files.length)];
  
  if (currentHostAudio) {
    currentHostAudio.pause();
    currentHostAudio.currentTime = 0;
  }
  
  currentHostAudio = new Audio(file);
  currentHostAudio.volume = vol / 100;
  
  duckMusicVolume();
  currentHostAudio.onended = function() { restoreMusicVolume(); };
  currentHostAudio.onerror = function() { restoreMusicVolume(); };
  
  currentHostAudio.play().catch(e => {
    console.log('Test host audio play blocked', e);
    restoreMusicVolume();
  });
};

window.updateHostAudioVolumeUI = function(val) {
  document.getElementById('hostAudioVolumeLabel').textContent = `${val}%`;
  window._tempHostAudioVolume = parseInt(val) || 100;
};

// ─── Audio Context Unlock ───
// Browser memblokir autoplay audio sampai user interaksi pertama kali (klik/tap/keypress).
// Ini penting untuk OBS Browser Source & tab baru agar audio bisa keluar ke live.
let _audioUnlocked = false;
function unlockAudioContext() {
  // YouTube force-play runs on EVERY tap (mobile needs repeated gestures for iframe)
  try {
    if (ytPlayer && ytPlayer.unMute && isMusicPlaying) {
      ytPlayer.unMute();
      ytPlayer.setVolume(musicSettings.volume);
      ytPlayAttempts = 0;
      try { ytPlayer.playVideo(); } catch(e2) {}
    }
  } catch(e) {}

  if (_audioUnlocked) return;
  _audioUnlocked = true;
  
  // Resume AudioContext jika ada (untuk Web Audio API)
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      ctx.resume().then(() => {
        console.log('[Audio] AudioContext unlocked');
        ctx.close();
      });
    }
  } catch(e) {}
  
  // Play silent audio untuk unlock HTML5 Audio
  try {
    const silentAudio = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');
    silentAudio.volume = 0.01;
    silentAudio.play().then(() => {
      silentAudio.pause();
      console.log('[Audio] HTML5 Audio unlocked');
    }).catch(() => {});
  } catch(e) {}
  
  // Force YouTube player unmute AND resume playback if stuck
  try {
    if (ytPlayer && ytPlayer.unMute) {
      ytPlayer.unMute();
      ytPlayer.setVolume(musicSettings.volume);
      ytPlayAttempts = 0; // Reset attempt counter so it can retry
      // If music is supposed to be playing but got blocked, force play
      if (isMusicPlaying) {
        try { ytPlayer.playVideo(); } catch(e2) {}
        console.log('[Audio] YouTube player unmuted + forced play');
      } else {
        console.log('[Audio] YouTube player unmuted');
      }
    }
  } catch(e) {}
  
  // Resume speechSynthesis
  try {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      console.log('[Audio] SpeechSynthesis ready');
    }
  } catch(e) {}
  
  console.log('[Audio] ✅ All audio channels unlocked');
}

// Intercept first user gesture to unlock all audio
['click', 'touchstart', 'keydown'].forEach(event => {
  document.addEventListener(event, unlockAudioContext, { once: false, capture: true });
});
// Also try to unlock after a short delay (for auto-started pages)
setTimeout(() => {
  if (!_audioUnlocked) {
    console.log('[Audio] ⚠️ Audio belum di-unlock — butuh interaksi user (klik/tap). Jika di OBS, aktifkan "Interact" dulu.');
  }
}, 3000);

// (Removed originalSaveTTS override as it was merged above)

// (Removed originalOpenTTS override as it was merged above)

// --- Header Status Bar Synchronizer ---
window.updateHeaderBadgesUI = function() {
  const noRep = document.getElementById('noRepeatBadge');
  const lang = document.getElementById('currentLangBadge');
  const roundBadge = document.getElementById('headerRoundBadge');
  const fogBadge = document.getElementById('followerOnlyBadge');

  if (roundBadge) roundBadge.style.display = 'inline-flex';
  if (lang) lang.style.display = 'inline-flex';
  if (noRep) {
    noRep.style.display = (window.isNoRepeatActiveForMode && window.isNoRepeatActiveForMode()) ? 'inline-flex' : 'none';
  }
  if (fogBadge) {
    fogBadge.style.display = (typeof isFollowerOnlyGuess !== 'undefined' && isFollowerOnlyGuess) ? 'inline-flex' : 'none';
  }
};
if (typeof window.updateHeaderBadgesUI === 'function') {
  window.updateHeaderBadgesUI();
}

// --- Game Selection logic for 2-Column Cards Grid ---
window.selectCustomGame = function(value, e) {
  if (e) e.stopPropagation();
  
  const cards = document.querySelectorAll('.game-card');
  cards.forEach(card => {
    if (card.getAttribute('data-value') === value) {
      card.classList.add('active');
    } else {
      card.classList.remove('active');
    }
  });

  changeGameModeDirect(value, e);
};

// Accordion toggle logic for Settings groups
window.toggleSettingsGroup = function(headerElement, e) {
  if (e) e.stopPropagation();
  const group = headerElement.parentElement;
  const dropdown = document.getElementById('settingsDropdown');
  
  // Collapse other groups (accordion effect)
  const allGroups = dropdown.querySelectorAll('.settings-group');
  allGroups.forEach(g => {
    if (g !== group) {
      g.classList.remove('open');
    }
  });
  
  // Toggle the clicked group
  group.classList.toggle('open');
};

// Web Audio Settings
function toggleWebAudio(enabled) {
  localStorage.setItem('squareword_webaudio', enabled);
  if (window.sounds) window.sounds.setEnabled(enabled);
}

function changeSoundTheme(theme) {
  if (window.sounds) {
    window.sounds.setTheme(theme);
    previewCurrentSoundTheme();
  }
}

function previewCurrentSoundTheme(e) {
  if (e) e.stopPropagation();
  if (window.sounds) {
    window.sounds.playFlip(0);
    setTimeout(() => window.sounds.playFlip(1), 100);
    setTimeout(() => window.sounds.playFlip(2), 200);
    setTimeout(() => window.sounds.playGreenChime(), 320);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('squareword_webaudio');
  const isEnabled = saved !== 'false';
  const toggle = document.getElementById('webAudioToggle');
  if (toggle) toggle.checked = isEnabled;
  if (window.sounds) window.sounds.setEnabled(isEnabled);

  const themeSelect = document.getElementById('soundThemeSelect');
  if (themeSelect && window.sounds) {
    themeSelect.value = window.sounds.getTheme();
  }

  if (window.changeMusicPlayerStyle) {
    window.changeMusicPlayerStyle(musicSettings.playerStyle || 'vinyl');
  }

  const mainRadioToggle = document.getElementById('mainRadioAmbianceToggle');
  if (mainRadioToggle) mainRadioToggle.checked = musicSettings.radioAmbiance === true;

  const mainSfxToggle = document.getElementById('mainRadioSFXToggle');
  if (mainSfxToggle) mainSfxToggle.checked = musicSettings.radioSFX !== false;
});

window.toggleRadioAmbianceUI = function(checked) {
  const container = document.getElementById('musicRadioAmbianceSliderContainer');
  if (container) container.style.display = checked ? 'block' : 'none';
  if (window.sounds) {
    const vol = parseInt(document.getElementById('musicRadioAmbianceSlider').value) || 20;
    window.sounds.setRadioAmbiance(checked, vol);
    if (checked) window.sounds.startRadioAmbiance();
    else window.sounds.stopRadioAmbiance();
  }
};

window.updateRadioAmbianceVolumeUI = function(val) {
  const label = document.getElementById('musicRadioAmbianceLabel');
  if (label) label.textContent = `${val}%`;
  if (window.sounds) {
    const isChecked = document.getElementById('musicRadioAmbianceToggle').checked;
    window.sounds.setRadioAmbiance(isChecked, val);
  }
};

window.toggleRadioAmbiance = function(enabled) {
  musicSettings.radioAmbiance = !!enabled;
  localStorage.setItem('music_settings', JSON.stringify(musicSettings));
  const subToggle = document.getElementById('musicRadioAmbianceToggle');
  if (subToggle) subToggle.checked = !!enabled;
  const mainToggle = document.getElementById('mainRadioAmbianceToggle');
  if (mainToggle) mainToggle.checked = !!enabled;

  if (window.sounds) {
    window.sounds.setRadioAmbiance(enabled, musicSettings.radioAmbianceVolume || 20);
    if (enabled && isMusicPlaying) window.sounds.startRadioAmbiance();
    else window.sounds.stopRadioAmbiance();
  }
};

window.toggleRadioRequestSFX = function(enabled) {
  musicSettings.radioSFX = !!enabled;
  localStorage.setItem('music_settings', JSON.stringify(musicSettings));
  const mainToggle = document.getElementById('mainRadioSFXToggle');
  if (mainToggle) mainToggle.checked = !!enabled;
};

window.changeMusicPlayerStyle = function(style) {
  musicSettings.playerStyle = style || 'vinyl';
  localStorage.setItem('music_settings', JSON.stringify(musicSettings));
  
  const widget = document.getElementById('musicWidget');
  if (widget) {
    widget.classList.remove('music-style-vinyl', 'music-style-playlist', 'music-style-compact', 'music-style-lyrics');
    widget.classList.add('music-style-' + musicSettings.playerStyle);
  }

  const mainSelect = document.getElementById('mainMusicPlayerStyleSelect');
  if (mainSelect) mainSelect.value = musicSettings.playerStyle;

  const modalSelect = document.getElementById('modalMusicPlayerStyleSelect');
  if (modalSelect) modalSelect.value = musicSettings.playerStyle;

  // Toggle visibility of playlist sub-settings
  const subBox = document.getElementById('mainPlaylistSubSettingsBox');
  if (subBox) subBox.style.display = (musicSettings.playerStyle === 'playlist') ? 'flex' : 'none';
  const modalBox = document.getElementById('modalPlaylistSettingsCard');
  if (modalBox) modalBox.style.display = (musicSettings.playerStyle === 'playlist') ? 'block' : 'none';

  if (document.getElementById('modalMusicPlaylistRowsSelect')) {
    document.getElementById('modalMusicPlaylistRowsSelect').value = musicSettings.playlistVisibleRows || 4;
  }
  if (document.getElementById('mainMusicPlaylistRowsSelect')) {
    document.getElementById('mainMusicPlaylistRowsSelect').value = musicSettings.playlistVisibleRows || 4;
  }
  if (document.getElementById('modalMusicPlaylistScaleSelect')) {
    document.getElementById('modalMusicPlaylistScaleSelect').value = musicSettings.playlistScale || 100;
  }
  if (document.getElementById('mainMusicPlaylistScaleSelect')) {
    document.getElementById('mainMusicPlaylistScaleSelect').value = musicSettings.playlistScale || 100;
  }
  if (document.getElementById('modalMusicPlaylistAutoScrollToggle')) {
    document.getElementById('modalMusicPlaylistAutoScrollToggle').checked = musicSettings.playlistAutoScroll !== false;
  }
  if (document.getElementById('mainMusicPlaylistAutoScrollToggle')) {
    document.getElementById('mainMusicPlaylistAutoScrollToggle').checked = musicSettings.playlistAutoScroll !== false;
  }
  if (document.getElementById('modalMusicPlaylistAccentSelect')) {
    document.getElementById('modalMusicPlaylistAccentSelect').value = musicSettings.playlistAccent || 'red';
  }
  if (document.getElementById('mainMusicPlaylistAccentSelect')) {
    document.getElementById('mainMusicPlaylistAccentSelect').value = musicSettings.playlistAccent || 'red';
  }

  if (widget) {
    if (musicSettings.playlistAccent === 'green') {
      widget.classList.add('accent-green');
    } else {
      widget.classList.remove('accent-green');
    }
  }

  updateMusicQueueUI();
  updateMusicLyricsVisibility();

  // If switched to lyrics while music is playing and lyrics not fetched yet, fetch immediately
  if (musicSettings.playerStyle === 'lyrics' && activeMusic && currentLyricsData.length === 0 && !isLyricsLoading) {
    fetchSongLyrics(activeMusic);
  }
};

// Initial apply of saved music player style
setTimeout(() => {
  if (typeof window.changeMusicPlayerStyle === 'function') {
    window.changeMusicPlayerStyle(musicSettings.playerStyle || 'vinyl');
  }
}, 100);

// Universal Click/Tap Audio & YouTube Unlocker (Fixes Browser Autoplay Block)
function unlockMediaAutoplay() {
  if (window.sounds && window.sounds.ctx && window.sounds.ctx.state === 'suspended') {
    window.sounds.ctx.resume();
  }
  if (ytPlayer && ytPlayer.unMute) {
    try {
      ytPlayer.unMute();
      if (isMusicPlaying && activeMusic && ytPlayer.getPlayerState && ytPlayer.getPlayerState() !== 1) {
        ytPlayer.playVideo();
      }
    } catch(e) {}
  }
}
document.addEventListener('click', unlockMediaAutoplay, { passive: true });
document.addEventListener('touchstart', unlockMediaAutoplay, { passive: true });
document.addEventListener('keydown', unlockMediaAutoplay, { passive: true });

// Inisialisasi sinkronisasi Avatar Host saat halaman siap
if (typeof syncHostAvatarUI === 'function') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncHostAvatarUI);
  } else {
    syncHostAvatarUI();
  }
}
