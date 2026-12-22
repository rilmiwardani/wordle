// Switch Account — disconnect and go back to login
function switchAccount() {
  // Stop auto-reconnect
  if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }

  // Tell server to disconnect TikTok
  if (socket && socket.connected) {
    socket.emit('disconnect-tiktok');
  }

  // Clear saved session & avatar akun live lama
  try {
    localStorage.removeItem('wordle_username');
    localStorage.removeItem('wordle_lang');
    localStorage.removeItem('wordle_sessionid');
    localStorage.removeItem('tiktok_live_host_avatar');
  } catch (e) {}
  liveHostAvatar = null;
  syncHostAvatarUI();

  // Reset state
  lastUsername = "";
  lastLang = "";
  lastSessionId = "";
  currentWord = "";
  isConnectedToTikTok = false;
  isGameOver = false;
  guesses = [];
  round = 1;
  
  // Reset Leaderboard Sesi
  playerPoints = {};
  if (giftPeekTimer) {
    clearTimeout(giftPeekTimer);
    giftPeekTimer = null;
  }
  isGiftPeekActive = false;
  if (typeof window !== 'undefined') window.isGiftPeekActive = false;
  const peekBoard = document.getElementById('board');
  if (peekBoard) peekBoard.classList.remove('is-gift-peek');
  initWeeklyLeaderboard();

  // Switch UI back to login
  gameContainer.style.display = 'none';
  document.getElementById('hostMusicControl').style.display = 'none';
  hideDisconnectBanner();
  loginOverlay.style.display = 'flex';
  connectBtn.disabled = false;
  connectBtn.textContent = "Connect to Live";
  loginStatus.textContent = "";
  document.getElementById('usernameInput').value = "";
  document.getElementById('usernameInput').focus();
}

// Kembali ke Daftar Game (Menu Utama)
function backToGameList(e) {
  if (e) e.stopPropagation();

  // Hentikan auto-reconnect timer
  if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }

  // Keep TikTok connection alive — only clear game state
  // Connection is only terminated via explicit 'Disconnect' button

  // Hapus mode game saat ini dari sessionStorage
  try {
    sessionStorage.removeItem('wordle_gameMode');
  } catch (ex) {}

  // Reset status game (tapi BUKAN status koneksi)
  currentGameMode = "";
  currentWord = "";
  isGameOver = false;
  guesses = [];
  round = 1;
  playerPoints = {};
  if (giftPeekTimer) {
    clearTimeout(giftPeekTimer);
    giftPeekTimer = null;
  }
  isGiftPeekActive = false;
  if (typeof window !== 'undefined') window.isGiftPeekActive = false;
  const peekBoard = document.getElementById('board');
  if (peekBoard) peekBoard.classList.remove('is-gift-peek');

  const skContainer = document.getElementById('sambungKataContainer');
  if (skContainer) skContainer.style.display = 'none';

  // Sembunyikan container game & login overlay, tampilkan game selection
  gameContainer.style.display = 'none';
  loginOverlay.style.display = 'none';
  document.getElementById('hostMusicControl').style.display = 'none';
  hideDisconnectBanner();
  
  const gameSelectOverlay = document.getElementById('gameSelectOverlay');
  if (gameSelectOverlay) {
    gameSelectOverlay.style.display = 'flex';
  }

  // Update connection status banner on game select screen
  const connBanner = document.getElementById('gameSelectConnectedBanner');
  const connUser = document.getElementById('gameSelectConnectedUser');
  const subtitle = document.getElementById('gameSelectSubtitle');
  if (connBanner && connUser) {
    if (isConnectedToTikTok && lastUsername) {
      connUser.textContent = `@${lastUsername}`;
      connBanner.style.display = 'flex';
      if (subtitle) subtitle.textContent = 'Pilih game berikutnya — langsung mulai!';
    } else {
      connBanner.style.display = 'none';
      if (subtitle) subtitle.textContent = 'Pilih game untuk dimainkan';
    }
  }

  // Tutup dropdown pengaturan
  const dropdown = document.getElementById('settingsDropdown');
  if (dropdown) dropdown.classList.remove('open');
}
window.backToGameList = backToGameList;

// Settings — language picker
function toggleSettings(e) {
  e.stopPropagation();
  const dropdown = document.getElementById('settingsDropdown');
  dropdown.classList.toggle('open');

  // Highlight active language
  document.querySelectorAll('.lang-option').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lastLang);
  });

  // Sync display-rows label with current mode
  updateDisplayRowsUI();
}

function changeLang(lang, e) {
  e.stopPropagation();
  if (lang === lastLang) {
    document.getElementById('settingsDropdown').classList.remove('open');
    return;
  }

  lastLang = lang;
  try { localStorage.setItem('wordle_lang', lang); } catch (e) {}

  updateLangBadgeUI(lang);

  // Close dropdown
  document.getElementById('settingsDropdown').classList.remove('open');

  // Reload word lists with new language and start fresh round
  loadWordLists(lang).then(() => {
    showToast(`Language changed!`, 2000);
    startNewRound();
  });
}

function updateLangBadgeUI(lang) {
  if (typeof updateDictStatusUI === 'function') updateDictStatusUI();
  const badge = document.getElementById('currentLangBadge');
  if (!badge) return;
  const target = lang || lastLang || localStorage.getItem('wordle_lang') || 'id';
  if (target === 'en') {
    badge.textContent = 'EN';
  } else if (target === 'mixed' || target === 'mix') {
    badge.textContent = 'MIX';
  } else {
    badge.textContent = 'ID';
  }
}


// Close settings dropdown when clicking elsewhere
document.addEventListener('click', () => {
  const dropdown = document.getElementById('settingsDropdown');
  if (dropdown) dropdown.classList.remove('open');
});

let hardModeState = localStorage.getItem('wordle_hardModeState') || 'off';
let isNoYellowMode = localStorage.getItem('wordle_noYellow') === 'true';

if (localStorage.getItem('wordle_hardMode') === 'true') {
  hardModeState = 'hard';
  localStorage.removeItem('wordle_hardMode');
  localStorage.setItem('wordle_hardModeState', 'hard');
} else if (localStorage.getItem('wordle_hardMode') === 'false') {
  localStorage.removeItem('wordle_hardMode');
}

function toggleNoYellow(checked) {
  isNoYellowMode = checked;
  try { localStorage.setItem('wordle_noYellow', checked); } catch(e) {}
  if (currentGameMode === 'word500' || currentGameMode === 'wordfit') {
    if (currentGameMode === 'wordfit') renderWordFitBoard();
    else renderWord500Board();
  }
}

let isNoRepeatMode = localStorage.getItem('wordle_noRepeat') === 'true';

window.isNoRepeatActiveForMode = function() {
  if (!isNoRepeatMode) return false;
  return currentGameMode === 'wordle' || 
         currentGameMode === 'word500' || 
         
         currentGameMode === 'wordfit' || 
         currentGameMode === 'colorfit';
};

window.toggleNoRepeat = function(checked) {
  isNoRepeatMode = checked;
  try { localStorage.setItem('wordle_noRepeat', checked); } catch(e) {}
  
  // Clear available words pool to force generation using the new filter
  for (let key in allAvailableWords) {
    allAvailableWords[key] = [];
  }

  updateNoRepeatBadgeUI();
  
  // Restart round for puzzle modes so the new rule applies immediately
  if (currentGameMode === 'wordfit' || currentGameMode === 'word500') {
    startNewRound();
  }
};

window.toggleAutoStarterWinner = function(checked) {
  isAutoStarterWinnerNickname = checked;
  try { localStorage.setItem('wordle_autoStarterWinner', checked); } catch(e) {}
  showToast(checked ? 'Starting Word Nickname: AKTIF' : 'Starting Word Nickname: NONAKTIF', 2000);
  if (typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('update-game-settings', { autoStarterWinner: checked });
  }
};

window.toggleAutoStarter = function(checked) {
  isAutoStarterPreviousTarget = checked;
  try { localStorage.setItem('wordle_autoStarter', checked); } catch(e) {}
  showToast(checked ? 'Auto-Starter Kata Target: AKTIF' : 'Auto-Starter Kata Target: NONAKTIF', 2000);
  if (typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('update-game-settings', { autoStarterPreviousTarget: checked });
  }
};

window.toggleWinStreakCooldown = function(checked) {
  isWinStreakCooldownEnabled = checked;
  try { localStorage.setItem('wordle_winStreakCooldown', checked); } catch(e) {}
  showToast(checked ? 'Cooldown Win Streak: AKTIF' : 'Cooldown Win Streak: NONAKTIF', 2000);
  const wscToggle = document.getElementById('winStreakCooldownToggle');
  if (wscToggle) wscToggle.checked = checked;
  if (typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('update-game-settings', { winStreakCooldown: checked });
  }
};

window.toggleShowHintsDiscovered = function(checked) {
  isShowHintsDiscovered = checked;
  try { localStorage.setItem('wordle_showHintsDiscovered', checked); } catch(e) {}
  applyGameModeUI();
  showToast(checked ? 'Bar Hints Discovered: AKTIF' : 'Bar Hints Discovered: NONAKTIF', 2000);
};

let isFollowerOnlyGuess = localStorage.getItem('wordle_followerOnlyGuess') === 'true';

window.updateFollowerOnlyGuessBadgeUI = function() {
  const badge = document.getElementById('followerOnlyBadge');
  if (badge) {
    badge.style.display = isFollowerOnlyGuess ? 'inline-flex' : 'none';
  }
};

window.toggleFollowerOnlyGuess = function(checked) {
  isFollowerOnlyGuess = checked;
  try { localStorage.setItem('wordle_followerOnlyGuess', checked); } catch(e) {}
  const tog = document.getElementById('followerOnlyGuessToggle');
  if (tog) tog.checked = checked;
  if (typeof updateFollowerOnlyGuessBadgeUI === 'function') updateFollowerOnlyGuessBadgeUI();
  if (localSocket) {
    localSocket.emit('update-game-settings', { followerOnlyGuess: checked });
  }
  showToast(checked ? 'Tebakan Kata: Hanya Follower' : 'Tebakan Kata: Semua Penonton', 2000);
};

window.toggleFollowerOnlyMusic = function(checked) {
  musicSettings.followerOnly = checked;
  try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}
  const togModal = document.getElementById('musicFollowerOnlyToggle');
  if (togModal) togModal.checked = checked;
  const togGroup = document.getElementById('musicFollowerOnlyGroupToggle');
  if (togGroup) togGroup.checked = checked;
  if (localSocket) {
    localSocket.emit('update-game-settings', { followerOnlyMusic: checked });
  }
  showToast(checked ? 'Request Musik: Hanya Follower' : 'Request Musik: Semua Penonton', 2000);
};

function updateNoRepeatBadgeUI() {
  const badge = document.getElementById('noRepeatBadge');
  if (!badge) return;
  badge.style.display = window.isNoRepeatActiveForMode() ? 'inline-flex' : 'none';
}


function toggleHardMode(e) {
  if (e) e.stopPropagation();
  if (hardModeState === 'off') {
    hardModeState = 'hard';
  } else if (hardModeState === 'hard') {
    hardModeState = 'ultra';
  } else {
    hardModeState = 'off';
  }
  try { localStorage.setItem('wordle_hardModeState', hardModeState); } catch(e) {}
  updateHardModeUI();
  
  let msg = (currentGameMode === 'symble')
    ? 'Symble Normal: Bantuan 1 simbol terbuka setelah 5 tebakan'
    : (currentGameMode === 'fibble' ? 'Fibble Normal: Bantuan 1 bohong terbongkar setelah 5 tebakan' : 'Hard Mode Dinonaktifkan');
  const isSortedClueMode = (currentGameMode === 'word500' || currentGameMode === 'wordfit' || currentGameMode === 'colorfit');
  if (hardModeState === 'hard') {
    msg = (currentGameMode === 'symble')
      ? 'Symble Hard: Tanpa bantuan pembuka simbol (100% Murni)!'
      : (currentGameMode === 'fibble'
        ? 'Fibble Hard Mode: Tebakan baru wajib menyisakan tepat 1 bohong di tiap baris!'
        : (isSortedClueMode ? 'Hard Mode: Wajib cocok dgn skor petunjuk!' : 'Hard Mode Diaktifkan'));
  } else if (hardModeState === 'ultra') {
    msg = (currentGameMode === 'symble')
      ? 'Symble Ultra Hard: Sandi simbol diacak ulang tiap 4 tebakan!'
      : (currentGameMode === 'fibble'
        ? 'Fibble Ultra Hard: Wajib tepat 1 bohong tiap baris + patuhi bendera/kunci detektif!'
        : (isSortedClueMode ? 'Ultra Hard: Wajib cocok semua petunjuk!' : 'Ultra Hard Mode Diaktifkan'));
  }
  showToast(msg, 2500);

  // Restart round so the new mode is applied immediately
  startNewRound();
}

window.toggleWgDifficulty = function(e) {
  if (e) e.stopPropagation();
  if (wgDifficulty === 'easy') {
    wgDifficulty = 'medium';
  } else if (wgDifficulty === 'medium') {
    wgDifficulty = 'hard';
  } else if (wgDifficulty === 'hard') {
    wgDifficulty = 'mixed';
  } else {
    wgDifficulty = 'easy';
  }
  try { localStorage.setItem('wordle_wgDifficulty', wgDifficulty); } catch(e) {}
  updateWgDifficultyUI();
  
  let msg = 'Kesulitan Word Grid: MUDAH';
  if (wgDifficulty === 'medium') msg = 'Kesulitan Word Grid: SEDANG';
  if (wgDifficulty === 'hard') msg = 'Kesulitan Word Grid: SULIT';
  if (wgDifficulty === 'mixed') msg = 'Kesulitan Word Grid: CAMPURAN';
  showToast(msg, 2000);
  
  if (currentGameMode === 'wordgrid') {
    generateWordGridBoard();
  }
};

function updateWgDifficultyUI() {
  const btn = document.getElementById('wgDifficultyBtn');
  if (btn) {
    if (wgDifficulty === 'easy') {
      btn.textContent = 'Kesulitan Board: MUDAH';
      btn.style.color = '';
    } else if (wgDifficulty === 'medium') {
      btn.textContent = 'Kesulitan Board: SEDANG';
      btn.style.color = '#ff9f43';
    } else if (wgDifficulty === 'hard') {
      btn.textContent = 'Kesulitan Board: SULIT';
      btn.style.color = '#ee5253';
    } else if (wgDifficulty === 'mixed') {
      btn.textContent = 'Kesulitan Board: CAMPURAN';
      btn.style.color = '#a855f7'; // matching purple theme
    }
  }
}

function updateHardModeUI() {
  const btn = document.getElementById('hardModeBtn');
  if (btn) {
    if (hardModeState === 'off') {
      btn.textContent = 'Hard Mode: OFF';
      btn.style.color = '';
    } else if (hardModeState === 'hard') {
      btn.textContent = 'Hard Mode: ON';
      btn.style.color = '#fe2c55';
    } else if (hardModeState === 'ultra') {
      btn.textContent = 'Ultra Hard: ON';
      btn.style.color = '#8b0000';
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const savedLang = localStorage.getItem('wordle_lang') || 'id';
  lastLang = savedLang;
  const langSelect = document.getElementById('languageSelect');
  if (langSelect) langSelect.value = savedLang;
  updateLangBadgeUI(savedLang);
  const nrToggle = document.getElementById('noRepeatToggle');
  if (nrToggle) nrToggle.checked = isNoRepeatMode;
  updateNoRepeatBadgeUI();
  const fogToggle = document.getElementById('followerOnlyGuessToggle');
  if (fogToggle) fogToggle.checked = isFollowerOnlyGuess;
  if (typeof updateFollowerOnlyGuessBadgeUI === 'function') updateFollowerOnlyGuessBadgeUI();
  const fomGroupToggle = document.getElementById('musicFollowerOnlyGroupToggle');
  if (fomGroupToggle) fomGroupToggle.checked = !!musicSettings.followerOnly;
  updateHardModeUI();
  // Sync dynamic bg toggle state
  const toggle = document.getElementById('dynamicBgToggle');
  if (toggle) toggle.checked = isDynamicBg;
  // Apply static bg immediately if needed
  if (!isDynamicBg) applyStaticBg();
  
  // Load background customization
  const savedBgUrl = localStorage.getItem('custom_bg_url');
  if (savedBgUrl && !savedBgUrl.startsWith('data:')) {
    // Only show URL in input if it's not a base64 data URL (too large)
    const inputEl = document.getElementById('bgUrlInput');
    if (inputEl) inputEl.value = savedBgUrl;
  }
  if (!isDynamicBg) applyStaticBg();

  // Restore saved solid color into RGB picker
  const savedColor = localStorage.getItem('custom_bg_color');
  if (savedColor) {
    const hexInput = document.getElementById('bgHexInput');
    if (hexInput) hexInput.value = savedColor;
    syncRgbFromHex(savedColor);
  } else {
    // Default dark color
    if (typeof updateRgbPreview === 'function') updateRgbPreview(32, 33, 36);
  }

  const savedBlur = localStorage.getItem('custom_bg_blur') || 12;
  const savedDim = localStorage.getItem('custom_bg_dim') || 60;
  const blurSlider = document.getElementById('bgBlurSlider');
  const dimSlider = document.getElementById('bgDimSlider');
  if (blurSlider) blurSlider.value = savedBlur;
  if (dimSlider) dimSlider.value = savedDim;
  if (typeof applyBgEffects === 'function') applyBgEffects(savedBlur, savedDim);
  
  // Initialize like restart settings UI
  const playEveryGiftSoundToggle = document.getElementById('playEveryGiftSoundToggle');
  if (playEveryGiftSoundToggle) playEveryGiftSoundToggle.checked = isPlayEveryGiftSound;

  const likeToggle = document.getElementById('likeRestartToggle');
  if (likeToggle) likeToggle.checked = isLikeRestartEnabled;
  const likeThresholdInput = document.getElementById('likeThresholdInput');
  if (likeThresholdInput) likeThresholdInput.value = likeRestartThreshold;
  const likeContainer = document.getElementById('likeThresholdContainer');
  if (likeContainer) likeContainer.style.display = isLikeRestartEnabled ? 'block' : 'none';
  updateLikeProgressBar();
  
  // Load auto fullscreen pref
  const savedFs = localStorage.getItem('tiktok_auto_fullscreen');
  if (savedFs !== null) {
    isAutoFullscreen = savedFs === 'true';
  }
  const fsToggle = document.getElementById('autoFullscreenToggle');
  if (fsToggle) fsToggle.checked = isAutoFullscreen;

  // Initialize visual theme UI
  syncVisualThemeUI(currentVisualTheme);

  // Start instruction rotation immediately so instruction bar rotates in all modes
  if (typeof startInstructionRotation === 'function') {
    startInstructionRotation();
  }
});

// ═══════════════════════════════════════════════════════
//  VISUAL THEME SYSTEM (6 Eye-Comfort Themes)
// ═══════════════════════════════════════════════════════
var VISUAL_THEMES_ORDER = ['dark', 'espresso', 'forest', 'nord', 'sepia', 'sage'];
var VISUAL_THEME_META = {
  dark:     { label: 'Gelap Modern',  btnId: 'themeBtnDark',     icon: 'fa-solid fa-moon',     isDaylight: false },
  espresso: { label: 'Kopi Espresso', btnId: 'themeBtnEspresso', icon: 'fa-solid fa-mug-hot',  isDaylight: false },
  forest:   { label: 'Hutan Malam',   btnId: 'themeBtnForest',   icon: 'fa-solid fa-tree',     isDaylight: false },
  nord:     { label: 'Nordik Slate',  btnId: 'themeBtnNord',     icon: 'fa-solid fa-snowflake',isDaylight: false },
  sepia:    { label: 'Sepia Teduh',   btnId: 'themeBtnSepia',    icon: 'fa-solid fa-sun',      isDaylight: true  },
  sage:     { label: 'Teh Hijau',     btnId: 'themeBtnSage',     icon: 'fa-solid fa-leaf',     isDaylight: true  }
};

const urlThemeParam = new URLSearchParams(window.location.search).get('theme');
let currentVisualTheme = urlThemeParam || localStorage.getItem('wordle_theme') || 'dark';
if (!VISUAL_THEME_META[currentVisualTheme]) currentVisualTheme = 'dark';

function applyVisualThemeClasses(theme) {
  const safeTheme = VISUAL_THEME_META[theme] ? theme : 'dark';
  const useSepiaBase = (safeTheme === 'sepia' || safeTheme === 'sage');
  const allClasses = ['theme-sepia', 'theme-sage', 'theme-espresso', 'theme-forest', 'theme-nord'];

  [document.body, document.documentElement].forEach(el => {
    if (!el) return;
    allClasses.forEach(c => el.classList.remove(c));
    if (useSepiaBase) el.classList.add('theme-sepia');
    if (safeTheme === 'sage') el.classList.add('theme-sage');
    if (safeTheme === 'espresso' || safeTheme === 'forest' || safeTheme === 'nord') {
      el.classList.add('theme-' + safeTheme);
    }
  });
  if (document.body) {
    document.body.setAttribute('data-theme', safeTheme);
  }
}

function syncVisualThemeUI(theme) {
  const safeTheme = VISUAL_THEME_META[theme] ? theme : 'dark';
  applyVisualThemeClasses(safeTheme);
  if (typeof refreshSymbleBoardColors === 'function') refreshSymbleBoardColors();

  // Update all 6 Settings Buttons
  VISUAL_THEMES_ORDER.forEach(k => {
    const btn = document.getElementById(VISUAL_THEME_META[k].btnId);
    if (btn) btn.classList.toggle('active', k === safeTheme);
  });

  const meta = VISUAL_THEME_META[safeTheme];
  const nextIdx = (VISUAL_THEMES_ORDER.indexOf(safeTheme) + 1) % VISUAL_THEMES_ORDER.length;
  const nextMeta = VISUAL_THEME_META[VISUAL_THEMES_ORDER[nextIdx]];

  // Update Header Theme Icon & Title
  const headerIcon = document.getElementById('headerThemeIcon');
  if (headerIcon) {
    headerIcon.className = 'fa-solid fa-palette';
  }
  const headerBtn = document.getElementById('themeToggleBtn');
  if (headerBtn) {
    headerBtn.title = `Tema: ${meta.label} (Klik untuk ganti ke ${nextMeta.label})`;
  }

  // Update Front Menu Toggle Label & Icon
  const frontLabel = document.getElementById('frontThemeLabel');
  if (frontLabel) {
    frontLabel.textContent = `Tema: ${meta.label}`;
  }
  const frontIcon = document.getElementById('frontThemeIcon');
  if (frontIcon) {
    frontIcon.className = meta.icon;
  }
}

// Initial theme apply before DOMContentLoaded
try {
  const initialTheme = urlThemeParam || localStorage.getItem('wordle_theme') || 'dark';
  currentVisualTheme = VISUAL_THEME_META[initialTheme] ? initialTheme : 'dark';
  applyVisualThemeClasses(currentVisualTheme);
} catch(e) {}

window.setVisualTheme = function(theme, e) {
  if (e) e.stopPropagation();
  const safeTheme = VISUAL_THEME_META[theme] ? theme : 'dark';
  currentVisualTheme = safeTheme;
  try {
    localStorage.setItem('wordle_theme', safeTheme);
  } catch(err) {}

  syncVisualThemeUI(safeTheme);

  // Re-apply static bg if active to harmonize colors
  if (!isDynamicBg) {
    applyStaticBg();
  }

  const meta = VISUAL_THEME_META[safeTheme];
  showToast(`Tema ${meta.label} aktif`, 1600);
};

window.toggleVisualTheme = function(e) {
  if (e) e.stopPropagation();
  const curIdx = VISUAL_THEMES_ORDER.indexOf(currentVisualTheme);
  const nextTheme = VISUAL_THEMES_ORDER[(curIdx + 1) % VISUAL_THEMES_ORDER.length];
  window.setVisualTheme(nextTheme, e);
};

window.toggleAutoFullscreen = function(enabled) {
  isAutoFullscreen = enabled;
  localStorage.setItem('tiktok_auto_fullscreen', enabled);
  showToast(enabled ? '🔲 Auto Fullscreen Aktif' : '🔲 Auto Fullscreen Nonaktif', 1500);
};

// Dynamic / Static Background toggle
function applyStaticBg() {
  const customUrl = localStorage.getItem('custom_bg_url');
  const customColor = localStorage.getItem('custom_bg_color');
  bgLayer.className = 'bg-layer';
  if (customUrl) {
    bgLayer.style.backgroundImage = `url("${customUrl}")`;
    bgLayer.style.backgroundColor = '';
  } else if (customColor) {
    bgLayer.style.backgroundImage = 'none';
    bgLayer.style.backgroundColor = customColor;
  } else {
    // Let non-default visual theme CSS gradients shine without solid black override
    if (currentVisualTheme && currentVisualTheme !== 'dark') {
      bgLayer.style.backgroundImage = '';
      bgLayer.style.backgroundColor = '';
    } else {
      // Warna background tab header Google Chrome: #202124
      bgLayer.style.backgroundImage = 'none';
      bgLayer.style.backgroundColor = '#202124';
    }
  }
}

function applyDynamicBg() {
  bgLayer.style.backgroundColor = '';
  bgLayer.style.backgroundImage = ''; // Menghapus inline style 'none' dari applyStaticBg
  bgLayer.className = `bg-layer ${currentBg}`;
}

function toggleDynamicBg(enabled) {
  isDynamicBg = enabled;
  try { localStorage.setItem('wordle_dynamicBg', enabled); } catch(e) {}
  if (enabled) {
    applyDynamicBg();
    showToast('🖼️ Background Dinamis Aktif', 1500);
  } else {
    applyStaticBg();
    showToast('⬛ Background Statis Aktif', 1500);
  }
}

function getScore(guess, target) {
  const g = guess.split('');
  const t = target.split('');
  let c = 0, p = 0;
  for(let i=0; i<g.length; i++) {
    if(g[i]===t[i]) { c++; t[i]=null; g[i]=null; }
  }
  for(let i=0; i<g.length; i++) {
    if(g[i]!==null && t.includes(g[i])) {
      p++;
      t[t.indexOf(g[i])] = null;
    }
  }
  return {c, p};
}

function getWordleFeedback(guess, target) {
  const g = guess.split('');
  const t = target.split('');
  const statuses = Array(g.length).fill('absent');
  for(let i=0; i<g.length; i++) {
    if(g[i]===t[i]) { statuses[i] = 'correct'; t[i]=null; g[i]=null; }
  }
  if (!isNoYellowMode) {
    for(let i=0; i<g.length; i++) {
      if(g[i]!==null && t.includes(g[i])) {
        statuses[i] = 'present';
        t[t.indexOf(g[i])] = null;
      }
    }
  }
  return statuses;
}

function validateHardMode(guessWord) {
  if (hardModeState === 'off' || guesses.length === 0 || currentGameMode === 'symble') return { valid: true };

  if (currentGameMode === 'xordle' && typeof validateXordleHardMode === 'function') {
    const xordlePast = guesses.filter(g => typeof g === 'string' && g.length === guessWord.length);
    return validateXordleHardMode(guessWord, xordlePast);
  }

  let validPastGuesses;
  if (currentGameMode === 'colorfit') {
    validPastGuesses = guesses.filter(g => /^[RGBYPO]+$/.test(g));
  } else {
    validPastGuesses = guesses.filter(g => VALID_WORDS.includes(g));
  }

  for (const past of validPastGuesses) {
    if (currentGameMode === 'fibble' && typeof validateFibbleHardModePair === 'function') {
      const fibCheck = validateFibbleHardModePair(guessWord, past);
      if (!fibCheck.valid) return fibCheck;
      continue;
    }
    if (currentGameMode === 'warmle') {
      for (let i = 0; i < past.length; i++) {
        const pastCode = past.charCodeAt(i);
        const targetCode = currentWord.charCodeAt(i);
        const guessCode = guessWord.charCodeAt(i);
        const pastDist = Math.abs(pastCode - targetCode);
        const stepFromPast = Math.abs(guessCode - pastCode);

        if (pastDist === 0) {
          // Kotak hijau: huruf di posisi ke-i sudah tepat dan wajib dikunci
          if (guessWord[i] !== past[i]) {
            return {
              valid: false,
              msg: `Huruf ke-${i + 1} sudah hijau, wajib "${past[i]}"!`,
              conflictWord: past
            };
          }
        } else if (pastDist >= 1 && pastDist <= 3 && !isNoYellowMode) {
          // Kotak kuning Warmle: huruf asli di posisi ke-i pasti berjarak 1..3 langkah abjad dari past[i]
          if (stepFromPast < 1 || stepFromPast > 3) {
            const validNeighbors = [];
            for (let d = -3; d <= 3; d++) {
              if (d === 0) continue;
              const c = pastCode + d;
              if (c >= 65 && c <= 90) validNeighbors.push(String.fromCharCode(c));
            }
            return {
              valid: false,
              msg: `Kotak ke-${i + 1} ("${past[i]}" kuning) wajib dekat 1–3 huruf A–Z (${validNeighbors.join('/')})!`,
              conflictWord: past
            };
          }
        } else if (hardModeState === 'ultra' && pastDist > 3) {
          // Ultra Hard Mode Warmle: kotak abu-abu berarti huruf asli berjarak > 3 abjad dari past[i]
          if (stepFromPast <= 3) {
            return {
              valid: false,
              msg: `Kotak ke-${i + 1} ("${past[i]}" abu-abu) berjarak 4+ huruf A–Z, "${guessWord[i]}" terlalu dekat!`,
              conflictWord: past
            };
          }
        }
      }
      continue;
    }

    if (currentGameMode === 'word500' || currentGameMode === 'wordfit' || currentGameMode === 'colorfit') {
      const actual = getScore(past, currentWord);
      const simulated = getScore(past, guessWord);
      if (actual.c !== simulated.c || actual.p !== simulated.p) {
        // Pesan singkat, jelas, & manusiawi agar langsung dipahami penonton live stream
        let reason = "";
        const actC = actual.c, actP = actual.p;
        const simC = simulated.c, simP = simulated.p;
        const isEn = (typeof lastLang !== 'undefined' && lastLang === 'en');

        if (actC === 0 && actP === 0) {
          reason = isEn 
            ? `All letters in "${past}" are wrong (0🟩 0🟨)! Cannot use them` 
            : `Huruf di "${past}" salah semua (0🟩 0🟨)! Dilarang dipakai`;
        } else if (simC + simP < actC + actP) {
          reason = isEn 
            ? `Need more matching letters from "${past}" (Must have ${actC}🟩 ${actP}🟨)` 
            : `Kurang huruf cocok dgn "${past}"! Wajib ada ${actC}🟩 ${actP}🟨`;
        } else if (simC + simP > actC + actP) {
          reason = isEn 
            ? `Too many matching letters with "${past}" (Max ${actC}🟩 ${actP}🟨)` 
            : `Kebanyakan huruf sama dgn "${past}"! Maksimal ${actC}🟩 ${actP}🟨`;
        } else if (simC !== actC) {
          reason = isEn 
            ? `Green position mismatch with "${past}"! Must have ${actC}🟩` 
            : `Posisi hijau bentrok dgn petunjuk "${past}"! Wajib tepat ${actC}🟩`;
        } else {
          reason = isEn 
            ? `Score doesn't match clue "${past}"! Must be ${actC}🟩 ${actP}🟨` 
            : `Menabrak petunjuk "${past}"! Wajib cocok ${actC}🟩 ${actP}🟨`;
        }
        return { 
          valid: false, 
          msg: `❌ ${reason}`,
          conflictWord: past
        };
      }
    } else {
      const statuses = getWordleFeedback(past, currentWord);
      const newG = guessWord.split('');
      
      // Ultra hard mode check: no using completely gray letters, exact max count for duplicate letters with gray, & yellow/gray position bans
      if (hardModeState === 'ultra') {
        const completelyGray = new Set();
        const maxAllowedByChar = {}; // If a letter has >=1 green/yellow AND >=1 gray (e.g. MALAM), its exact max count is locked
        for(let i=0; i<past.length; i++) {
          if (statuses[i] === 'absent') {
            let positiveCount = 0;
            for(let j=0; j<past.length; j++) {
              if (past[j] === past[i] && (statuses[j] === 'correct' || statuses[j] === 'present')) {
                positiveCount++;
              }
            }
            if (positiveCount === 0) {
              completelyGray.add(past[i]);
            } else {
              maxAllowedByChar[past[i]] = positiveCount;
            }
          }
        }
        for(let i=0; i<guessWord.length; i++) {
          if (completelyGray.has(guessWord[i])) {
            return { valid: false, msg: `Huruf "${guessWord[i]}" (abu-abu) tidak boleh digunakan lagi`, conflictWord: past };
          }
        }

        // Yellow OR Gray letters (including duplicate letters like 2nd 'M' in MALAM) CANNOT be reused in the same spot
        for(let i=0; i<past.length; i++) {
          if (statuses[i] === 'present' && guessWord[i] === past[i]) {
            return { 
              valid: false, 
              msg: `Huruf "${past[i]}" kuning di posisi ke-${i+1}, harus dipindah ke posisi lain!`, 
              conflictWord: past 
            };
          }
          if (statuses[i] === 'absent' && guessWord[i] === past[i]) {
            return {
              valid: false,
              msg: `Huruf "${past[i]}" abu-abu di posisi ke-${i+1}, tidak boleh di posisi itu lagi!`,
              conflictWord: past
            };
          }
        }

        // Enforce max duplicate count if an extra copy of the letter turned gray (e.g. MALAM with 1 green/yellow M and 1 gray M -> max 1 M)
        for (const ch in maxAllowedByChar) {
          const maxCnt = maxAllowedByChar[ch];
          let guessCnt = 0;
          for (let i = 0; i < guessWord.length; i++) {
            if (guessWord[i] === ch) guessCnt++;
          }
          if (guessCnt > maxCnt) {
            return {
              valid: false,
              msg: `Huruf "${ch}" maksimal hanya ${maxCnt}x (huruf "${ch}" lainnya di "${past}" sudah abu-abu)!`,
              conflictWord: past
            };
          }
        }
      }
      
      // Count required positive instances per letter for accurate duplicate-letter error messages (e.g. MALAM)
      const requiredPositiveCount = {};
      for (let i = 0; i < past.length; i++) {
        if (statuses[i] === 'correct' || statuses[i] === 'present') {
          requiredPositiveCount[past[i]] = (requiredPositiveCount[past[i]] || 0) + 1;
        }
      }

      // Check Greens
      for(let i=0; i<past.length; i++) {
        if(statuses[i] === 'correct') {
          if(newG[i] !== past[i]) {
            return { valid: false, msg: `Huruf ke-${i+1} harus "${past[i]}"`, conflictWord: past };
          }
          newG[i] = null;
        }
      }
      
      // Check Yellows
      for(let i=0; i<past.length; i++) {
        if(statuses[i] === 'present') {
          if(!newG.includes(past[i])) {
            const reqCnt = requiredPositiveCount[past[i]] || 1;
            const errMsg = reqCnt > 1
              ? `Harus mengandung minimal ${reqCnt} huruf "${past[i]}" (dari petunjuk "${past}")`
              : `Harus mengandung huruf "${past[i]}"`;
            return { valid: false, msg: errMsg, conflictWord: past };
          }
          newG[newG.indexOf(past[i])] = null;
        }
      }
    }
  }
  return { valid: true };
}
