// Auto-detect hostname so it works on web browser, WiFi devices, and Tauri desktop
const isTauriHost = typeof window !== 'undefined' && (window.location.hostname === 'tauri.localhost' || !window.location.hostname || window.location.protocol === 'file:');
const socketHost = isTauriHost ? 'localhost' : (window.location.hostname || 'localhost');
const socketProto = (typeof window !== 'undefined' && window.location.protocol === 'https:') ? 'https:' : 'http:';
const SOCKET_URL = (typeof window !== 'undefined' && window.location.origin && !isTauriHost && window.location.protocol.startsWith('http'))
  ? window.location.origin
  : `${socketProto}//${socketHost}:3500`;
// Max visible rows on board — per mode, configurable via Settings
const DISPLAY_ROWS_DEFAULT = { wordle: 6, word500: 8, wordfit: 8 };
const DISPLAY_ROWS_MIN = 3;
const DISPLAY_ROWS_MAX = 12;
let displayRowsWordle  = parseInt(localStorage.getItem('displayRows_wordle'))  || DISPLAY_ROWS_DEFAULT.wordle;
let displayRowsWord500 = parseInt(localStorage.getItem('displayRows_word500')) || DISPLAY_ROWS_DEFAULT.word500;
let displayRowsWordfit = parseInt(localStorage.getItem('displayRows_wordfit')) || DISPLAY_ROWS_DEFAULT.wordfit;

function getDisplayRows() {
  if (currentGameMode === 'squareword') return 5;
  if (currentGameMode === 'fillblanks') return 6;
  if (currentGameMode === 'wordtango') return 4;
  if (currentGameMode === 'antiwordle') return 5;
  if (currentGameMode === 'fibble') return Math.max(5, displayRowsWordle || 5);
  if (currentGameMode === 'word500') return displayRowsWord500;
  if (currentGameMode === 'wordfit') return displayRowsWordfit;
  return displayRowsWordle;
}

function adjustWordleBoardRows(newRows) {
  document.documentElement.style.setProperty('--display-rows', newRows);
  const boardEl = document.getElementById('board');
  if (!boardEl) return;
  if (!guesses || guesses.length === 0) {
    if (typeof initBoard === 'function') initBoard();
    return;
  }
  // Sesuaikan jumlah baris tanpa menghapus tebakan yang sudah ada di papan
  while (boardEl.children.length < newRows) {
    boardEl.appendChild(createEmptyBoardRow(boardEl.children.length));
  }
  while (boardEl.children.length > newRows) {
    if (boardEl.lastChild) {
      boardEl.removeChild(boardEl.lastChild);
    } else {
      break;
    }
  }
}

function changeDisplayRows(delta, e) {
  if (e) e.stopPropagation();
  if (currentGameMode === 'word500') {
    displayRowsWord500 = Math.min(DISPLAY_ROWS_MAX, Math.max(DISPLAY_ROWS_MIN, displayRowsWord500 + delta));
    localStorage.setItem('displayRows_word500', displayRowsWord500);
  } else if (currentGameMode === 'wordfit') {
    displayRowsWordfit = Math.min(DISPLAY_ROWS_MAX, Math.max(DISPLAY_ROWS_MIN, displayRowsWordfit + delta));
    localStorage.setItem('displayRows_wordfit', displayRowsWordfit);
  } else {
    displayRowsWordle = Math.min(DISPLAY_ROWS_MAX, Math.max(DISPLAY_ROWS_MIN, displayRowsWordle + delta));
    localStorage.setItem('displayRows_wordle', displayRowsWordle);
  }
  updateDisplayRowsUI();
  // Re-render board immediately without wiping existing Wordle guesses
  if (currentGameMode === 'word500') {
    renderWord500Board();
  } else if (currentGameMode === 'wordfit') {
    renderWordFitBoard();
  } else {
    adjustWordleBoardRows(getDisplayRows());
  }
}

function updateDisplayRowsUI() {
  const label = document.getElementById('displayRowsLabel');
  if (label) label.textContent = getDisplayRows();
}

let boardScale = parseInt(localStorage.getItem('board_scale')) || 100;

function changeBoardScale(delta, e) {
  if (e) e.stopPropagation();
  boardScale = Math.min(140, Math.max(60, boardScale + delta));
  localStorage.setItem('board_scale', boardScale);
  updateBoardScaleUI();
}

function updateBoardScaleUI() {
  const label = document.getElementById('boardScaleLabel');
  if (label) label.textContent = boardScale + '%';

  let baseWidth = 420;
  if (currentGameMode === 'word500') {
    baseWidth = 540;
  } else if (currentGameMode === 'wordfit') {
    const baseWidths = { 3: 280, 4: 350, 5: 420, 6: 460, 7: 500, 8: 540 };
    baseWidth = (baseWidths[WORD_LENGTH] || 420) + 80; // slightly wider for the two indicators
  } else {
    const baseWidths = { 3: 280, 4: 350, 5: 420, 6: 460, 7: 500, 8: 540 };
    baseWidth = baseWidths[WORD_LENGTH] || 420;
  }
  const finalWidth = Math.round(baseWidth * (boardScale / 100));
  document.documentElement.style.setProperty('--board-max-width', finalWidth + 'px');
  document.documentElement.style.setProperty('--board-scale', (boardScale / 100));
}

const urlParams = new URLSearchParams(window.location.search);
const isObsMode = urlParams.get('obs') === '1' || urlParams.get('obs') === 'true' || urlParams.get('overlay') === '1';
const isObsTransparent = urlParams.get('transparent') === '1' || urlParams.get('transparent') === 'true';
const isObsCompact = urlParams.get('compact') === '1' || urlParams.get('compact') === 'true' || urlParams.get('boardOnly') === '1';
const urlInitialMode = urlParams.get('mode');
const urlBackend = urlParams.get('backend');
const urlIndofinityIp = urlParams.get('ip') || urlParams.get('indofinityIp');
const urlUsername = urlParams.get('user') || urlParams.get('username');
const urlLang = urlParams.get('lang');
const isObsHostControls = urlParams.get('hostControls') === '1' || urlParams.get('showHost') === '1' || urlParams.get('hostControls') === 'true';

if (isObsMode) {
  document.documentElement.classList.add('obs-mode');
  if (document.body) document.body.classList.add('obs-mode');
  else window.addEventListener('DOMContentLoaded', () => document.body.classList.add('obs-mode'));
}

if (isObsTransparent) {
  document.documentElement.classList.add('obs-transparent');
  if (document.body) document.body.classList.add('obs-transparent');
  else window.addEventListener('DOMContentLoaded', () => document.body.classList.add('obs-transparent'));
}

if (isObsCompact) {
  document.documentElement.classList.add('obs-compact');
  if (document.body) document.body.classList.add('obs-compact');
  else window.addEventListener('DOMContentLoaded', () => document.body.classList.add('obs-compact'));
}

if (isObsHostControls) {
  document.documentElement.classList.add('show-host-controls');
  if (document.body) document.body.classList.add('show-host-controls');
  else window.addEventListener('DOMContentLoaded', () => document.body.classList.add('show-host-controls'));
}

let WORD_LENGTH = 5;
document.documentElement.style.setProperty('--word-length', WORD_LENGTH);

// Game Mode State: 'wordle' or 'word500'

// ==================== SQUAREWORD 5x5 STATE ====================
let squarewordPuzzleIndex = 0;
let squarewordGrid = [];
let squarewordRevealed = [];
let squarewordGuesses = [];
let squarewordSolvedRows = [false, false, false, false, false];
let squarewordSolvedCols = [false, false, false, false, false];
let squarewordContributors = {};
let isSquarewordScanning = false;

// ==================== WORD LADDER (WEAVER) STATE ====================
let wordLadderIndex = 0;
let wordLadderStartWord = '';
let wordLadderTargetWord = '';
let wordLadderMinSteps = 4;
let wordLadderHistory = []; // array of { word, userData, changedIndex, stepNum, pts }
let wordLadderContributors = {}; // map by username -> { userData, points, steps, words }
let wordLadderPoolID = []; // Anti-duplicate pool for ID
let wordLadderPoolEN = []; // Anti-duplicate pool for EN

let currentGameMode = urlInitialMode || sessionStorage.getItem('wordle_gameMode') || '';
let isWgTakeoverMode = localStorage.getItem('wordle_wgTakeover') === 'true';
let wgHintDelay = parseInt(localStorage.getItem('wordle_wgHintDelay')) || 45; // in seconds
let wgDifficulty = localStorage.getItem('wordle_wgDifficulty') || 'easy'; // 'easy', 'medium', 'hard'
let wgHintInterval = null;

// ─── Floating Leaderboard State (Early hoisted declaration to prevent TDZ ReferenceError on startup) ───
var isFloatingLbVisible = (typeof localStorage !== 'undefined' && localStorage.getItem('wordle_floating_lb_visible') !== 'false');
var currentFloatingLbTab = (typeof localStorage !== 'undefined' && localStorage.getItem('wordle_floating_lb_tab')) || 'daily';
var isFloatingLbAutoRotate = (typeof localStorage !== 'undefined' && localStorage.getItem('wordle_floating_lb_autorotate') !== 'false');
var isFloatingLbCollapsed = (typeof localStorage !== 'undefined' && localStorage.getItem('wordle_floating_lb_collapsed') === 'true');
var isFloatingLbDragInitialized = false;
var floatingLbProgressInterval = null;
var floatingLbProgressVal = 0;
if (typeof window !== 'undefined') {
  window.isFloatingLbVisible = isFloatingLbVisible;
  window.currentFloatingLbTab = currentFloatingLbTab;
}

// ─── Word500 & Word Fit Gift Peek Clue State ───
var isW500GiftPeekEnabled = (typeof localStorage !== 'undefined' && localStorage.getItem('wordle_w500_gift_peek') !== 'false');
var isGiftPeekActive = false;
var giftPeekTimer = null;
var giftPeekDurationMs = 5000;
if (typeof window !== 'undefined') {
  window.isW500GiftPeekEnabled = isW500GiftPeekEnabled;
  window.isGiftPeekActive = isGiftPeekActive;
}

function getMaxGuesses() {
  return (currentGameMode === 'word500' || currentGameMode === 'wordfit') ? Infinity : 6;
}

class IndoFinitySocket {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.listeners = {};
    this.connected = false;
    this._isIndoFinity = true;

    this.ws.onopen = () => {
      this.connected = true;
      console.log('[IndoFinity] WebSocket connected to', url);
      
      // Fire 'connect' listeners but skip any connect-tiktok emit (handled via emit override)
      if (this.listeners['connect']) this.listeners['connect'].forEach(cb => cb());
      
      // Simulate the statusUpdate 'connected' that setupSocketListeners expects
      setTimeout(() => {
        if (this.listeners['statusUpdate']) {
          this.listeners['statusUpdate'].forEach(cb => cb({
            status: 'connected',
            uniqueId: 'IndoFinity'
          }));
        }
        if (this.listeners['tiktokConnected']) {
          this.listeners['tiktokConnected'].forEach(cb => cb({ uniqueId: 'IndoFinity' }));
        }
      }, 100);
    };

    this.ws.onmessage = (msg) => {
      try {
        const payload = JSON.parse(msg.data);
        const event = payload.event;
        const data = payload.data;
        if (data && typeof data === 'object' && typeof normalizeIncomingUserAvatar === 'function') {
          normalizeIncomingUserAvatar(data);
        }
        if (this.listeners[event]) {
          this.listeners[event].forEach(cb => cb(data));
        }
      } catch (e) {
        console.error('[IndoFinity] Error parsing message', e);
      }
    };

    this.ws.onclose = () => {
      this.connected = false;
      console.log('[IndoFinity] WebSocket closed');
      if (this.listeners['statusUpdate']) {
        this.listeners['statusUpdate'].forEach(cb => cb({ status: 'disconnected', error: 'IndoFinity WebSocket terputus' }));
      }
      if (this.listeners['tiktokDisconnected']) {
        this.listeners['tiktokDisconnected'].forEach(cb => cb('tiktok.disconnected'));
      }
    };
    
    this.ws.onerror = (err) => {
      console.error('[IndoFinity] WebSocket error:', err);
      if (this.listeners['statusUpdate']) {
        this.listeners['statusUpdate'].forEach(cb => cb({ status: 'disconnected', error: `Gagal terhubung ke IndoFinity (${url})` }));
      }
      if (this.listeners['tiktokDisconnected']) {
        this.listeners['tiktokDisconnected'].forEach(cb => cb('tiktok.disconnected'));
      }
    };
  }

  on(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  }

  emit(event, data) {
    // IndoFinity doesn't need connect-tiktok or any server emits, silently ignore
  }
}

// State
let socket = null;
let localSocket = null; // Dedicated connection to local node server for music features

let currentWord = "";
let lastRoundTargetWord = "";
let lastRoundWinner = null;
let isAutoStarterWinnerNickname = localStorage.getItem('wordle_autoStarterWinner') !== 'false';
let isAutoStarterPreviousTarget = localStorage.getItem('wordle_autoStarter') === 'true';
let isWinStreakCooldownEnabled = localStorage.getItem('wordle_winStreakCooldown') !== 'false';
let isShowHintsDiscovered = localStorage.getItem('wordle_showHintsDiscovered') !== 'false';
let guesses = [];
let knownAbsentLetters = new Set();
// Word Grid state
let wgCluesRow = [];
let wgCluesCol = [];
let wgGrid = []; // 3x3 array of { word, username, profilePic }
let wgDictionaryCache = {}; // Cache of valid words per cell
let wgHints = {}; // Cache of hints
let wordUsageFreq = {};
try {
  const savedFreq = localStorage.getItem('wordle_wordUsageStats');
  if (savedFreq) wordUsageFreq = JSON.parse(savedFreq);
} catch(e) {}
let isGameOver = false;
let isProcessing = false;
let round = 1;
let currentBg = 'nature'; // 'nature' or 'city'
let isDynamicBg = localStorage.getItem('wordle_dynamicBg') !== 'false'; // default: true

let isBadWordsFilterOn = localStorage.getItem('wordle_badWordsFilter') !== 'false';
const STOPWORDS = [
  "ANJING", "BABI", "BANGSAT", "KONTOL", "MEMEK", "JEMBUT", "NGENTOT", "PELACUR", "LONTE", "ASU", "JANCUK", "GOBLOK", "TOLOL", "BAJINGAN", "TAIK", "BERAK", "PEJU", "NGACENG", "SANGE", "MEKI", "KNTL", "NGWE", "ANJGN",
  "SLOT", "JUDI", "GACOR", "ZEUS", "POKER", "TOGEL", "ROLET", "SCATTER", "MAXWIN", "RUNGKAD", "DEPO", "WD", "SLOTER", "PRAGMATIC"
];

window.toggleBadWords = function(checked) {
  isBadWordsFilterOn = checked;
  localStorage.setItem('wordle_badWordsFilter', isBadWordsFilterOn);
};

// Global Dictionary Validation ON/OFF (applies to secret-word guessing modes; mechanic-dependent modes like Betweenle, Word Clash, Sambung Kata, Antiwordle, Word Ladder, Word Pyramid, Word Grid always require dictionary)
let isGlobalDictValidationOn = localStorage.getItem('wordle_dictValidation') !== 'false';

function isAllowedByGlobalDict(word, expectedLen) {
  const w = String(word || '').toUpperCase().trim().replace(/[^A-Z]/g, '');
  if (!w) return false;
  const len = expectedLen || w.length;
  if (expectedLen && w.length !== expectedLen) return false;

  if (!isGlobalDictValidationOn) {
    // Mode Bebas (Kamus OFF): izinkan kata bebas/gaul/probe huruf, tapi tahan spam huruf kembar penuh (mis. AAAA / ZZZZZ)
    if (w.length >= 3 && /^(.)\1+$/.test(w)) return false;
    return true;
  }

  if (typeof allValidWordsSets !== 'undefined' && allValidWordsSets && allValidWordsSets[len] && allValidWordsSets[len].size > 0 && allValidWordsSets[len].has(w)) {
    return true;
  }
  if (typeof WORD_LENGTH !== 'undefined' && len === WORD_LENGTH && typeof VALID_WORDS_SET !== 'undefined' && VALID_WORDS_SET && VALID_WORDS_SET.size > 0 && VALID_WORDS_SET.has(w)) {
    return true;
  }
  if (typeof allValidWords !== 'undefined' && allValidWords && Array.isArray(allValidWords[len]) && allValidWords[len].includes(w)) {
    return true;
  }
  if (typeof WORD_LENGTH !== 'undefined' && len === WORD_LENGTH && typeof VALID_WORDS !== 'undefined' && Array.isArray(VALID_WORDS) && VALID_WORDS.includes(w)) {
    return true;
  }
  if (typeof fullValidDictionary !== 'undefined' && fullValidDictionary && fullValidDictionary.size > 0 && fullValidDictionary.has(w)) {
    return true;
  }
  if ((typeof wordsLoaded === 'undefined' || !wordsLoaded) && (typeof fullValidDictionary === 'undefined' || !fullValidDictionary || fullValidDictionary.size === 0)) {
    return true;
  }
  return false;
}

window.isAllowedByGlobalDict = isAllowedByGlobalDict;
window.toggleDictValidation = function(checked) {
  isGlobalDictValidationOn = Boolean(checked);
  try { localStorage.setItem('wordle_dictValidation', String(isGlobalDictValidationOn)); } catch (e) {}
  const el = document.getElementById('dictValidationToggle');
  if (el) el.checked = isGlobalDictValidationOn;
  try {
    if (typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
      localSocket.emit('update-game-settings', { dictValidation: isGlobalDictValidationOn, restartRound: false });
    }
  } catch (e) {}
  if (typeof showToast === 'function') {
    showToast(isGlobalDictValidationOn ? 'Validasi Kamus Global: AKTIF (Wajib Kata Baku)' : 'Validasi Kamus Global: NONAKTIF (Boleh Kata Bebas/Gaul)', 2200);
  }
};

let isLikeRestartEnabled = localStorage.getItem('wordle_likeRestart') === 'true';
let likeRestartThreshold = parseInt(localStorage.getItem('wordle_likeThreshold')) || 1000;
let isAutoFullscreen = localStorage.getItem('wordle_autoFullscreen') !== 'false';
let currentLikes = 0;

window.toggleLikeRestart = function(checked) {
  isLikeRestartEnabled = checked;
  localStorage.setItem('wordle_likeRestart', checked);
  const container = document.getElementById('likeThresholdContainer');
  const progressContainer = document.getElementById('likeProgressContainer');
  if (container) container.style.display = checked ? 'block' : 'none';
  if (progressContainer) progressContainer.style.display = checked ? 'block' : 'none';
  updateLikeProgressBar();
};

let isLowPowerMode = localStorage.getItem('wordle_lowPowerMode') === 'true';
window.toggleLowPowerMode = function(checked) {
  isLowPowerMode = checked;
  localStorage.setItem('wordle_lowPowerMode', checked);
  if (checked) {
    document.body.classList.add('low-power-mode');
    showToast('⚡ Mode Hemat Daya Aktif (Anti-Panas)', 2000);
  } else {
    document.body.classList.remove('low-power-mode');
    showToast('Mode Grafis Penuh Aktif', 2000);
  }
  if (typeof syncAmbientBgEngine === 'function') syncAmbientBgEngine();
};


var isOcrSafeMode = localStorage.getItem('wordle_ocrSafeMode') === 'true';
window.toggleOcrSafeMode = function(checked) {
  isOcrSafeMode = !!checked;
  try { localStorage.setItem('wordle_ocrSafeMode', isOcrSafeMode ? 'true' : 'false'); } catch(e) {}
  if (document.body) {
    document.body.classList.toggle('ocr-safe-mode', isOcrSafeMode);
  }
  if (isOcrSafeMode) {
    // Nonaktifkan like-gating ronde baru agar layar tidak pernah tertahan teks "TAP UNTUK MULAI RONDE BARU"
    if (typeof isLikeRestartEnabled !== 'undefined' && isLikeRestartEnabled) {
      isLikeRestartEnabled = false;
      try { localStorage.setItem('wordle_likeRestart', 'false'); } catch(e) {}
      const likeToggle = document.getElementById('likeRestartToggle');
      if (likeToggle) likeToggle.checked = false;
      if (typeof updateLikeProgressBar === 'function') updateLikeProgressBar();
      if (typeof isWaitingForLikes !== 'undefined' && isWaitingForLikes && typeof executeRestartTransition === 'function') {
        executeRestartTransition();
      }
    }
    const hc = document.getElementById('heartFlurryContainer');
    if (hc) hc.innerHTML = '';
  }
  if (typeof lastMarqueeHTML !== 'undefined') lastMarqueeHTML = '';
  if (typeof updateMarqueeUI === 'function') updateMarqueeUI(true);
  if (typeof startInstructionRotation === 'function') startInstructionRotation();
  if (typeof showToast === 'function') {
    showToast(isOcrSafeMode ? 'Mode Aman OCR Aktif (Teks Tap/Follow/Gift dibersihkan)' : 'Mode Aman OCR Nonaktif', 2200);
  }
};

let isHeartFlurryEnabled = localStorage.getItem('wordle_heartFlurryEnabled') !== 'false';
window.toggleHeartFlurry = function(checked) {
  isHeartFlurryEnabled = checked;
  localStorage.setItem('wordle_heartFlurryEnabled', checked);
};

let isGameAnimationsEnabled = localStorage.getItem('wordle_gameAnimationsEnabled') !== 'false';
window.toggleGameAnimations = function(checked) {
  isGameAnimationsEnabled = checked;
  localStorage.setItem('wordle_gameAnimationsEnabled', checked);
  if (checked) {
    document.body.classList.remove('no-animations');
  } else {
    document.body.classList.add('no-animations');
  }
  const flipRow = document.getElementById('flipSpeedControlRow');
  if (flipRow) flipRow.style.opacity = checked ? '1' : '0.5';
};

let currentFlipSpeed = localStorage.getItem('wordle_flipSpeed') || 'adaptive';
window.changeFlipSpeed = function(val) {
  currentFlipSpeed = val || 'adaptive';
  localStorage.setItem('wordle_flipSpeed', currentFlipSpeed);
};

function getFlipSpeedConfig(queueLen = 0) {
  const speed = currentFlipSpeed || 'adaptive';
  if (!isGameAnimationsEnabled || speed === 'instant') {
    return { shouldFlip: false, stepDelay: 0, revealOffset: 0 };
  }
  if (speed === 'dramatic') {
    if (queueLen > 5) return { shouldFlip: false, stepDelay: 0, revealOffset: 0 };
    return { shouldFlip: true, stepDelay: 100, revealOffset: 180 };
  }
  if (speed === 'balanced') {
    if (queueLen > 4) return { shouldFlip: false, stepDelay: 0, revealOffset: 0 };
    return { shouldFlip: true, stepDelay: 60, revealOffset: 140 };
  }
  if (speed === 'snappy') {
    if (queueLen > 4) return { shouldFlip: false, stepDelay: 0, revealOffset: 0 };
    return { shouldFlip: true, stepDelay: 30, revealOffset: 110 };
  }
  // Default: adaptive
  if (queueLen > 3) {
    return { shouldFlip: false, stepDelay: 0, revealOffset: 0 };
  }
  const isCrowded = queueLen > 1;
  return {
    shouldFlip: true,
    stepDelay: isCrowded ? 25 : 50,
    revealOffset: isCrowded ? 100 : 130
  };
}

window.previewFlipSpeed = function(e) {
  if (e) e.stopPropagation();
  const cfg = getFlipSpeedConfig(0);
  const firstRow = document.querySelector('#board .board-row') || document.querySelector('.board-row');
  if (firstRow) {
    const tiles = firstRow.querySelectorAll('.tile');
    tiles.forEach((tile, idx) => {
      tile.classList.remove('flip-3d');
      void tile.offsetWidth;
      if (cfg.shouldFlip && cfg.stepDelay > 0) {
        tile.classList.add('flip-3d');
        tile.style.animationDelay = `${idx * cfg.stepDelay}ms`;
        setTimeout(() => {
          if (window.sounds && typeof window.sounds.playFlip === 'function') window.sounds.playFlip(idx);
        }, idx * cfg.stepDelay);
      } else {
        if (window.sounds && typeof window.sounds.playFlip === 'function') window.sounds.playFlip(0);
      }
    });
  } else if (window.sounds) {
    const step = cfg.stepDelay || 40;
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        if (window.sounds && typeof window.sounds.playFlip === 'function') window.sounds.playFlip(i);
      }, i * step);
    }
  }
};

// ─── SISTEM COOLDOWN DINAMIS (Anti-Dominasi) ───────────────────────────────
// Makin banyak user menang berturut-turut, makin lama cooldown submit berikutnya.
// Ini memberi kesempatan penonton lain ikut berkontribusi.
// Map: userId → { wins: number, lastWinTime: ms, cooldownUntil: ms }
const playerWinStreaks = new Map();

/**
 * Catat kemenangan user dan set cooldown berikutnya.
 * @param {string} userId
 */
function recordWin(userId) {
  if (!userId || userId === 'host' || userId === 'host_offline') return;
  const now = Date.now();
  const entry = playerWinStreaks.get(userId) || { wins: 0, cooldownUntil: 0 };

  // Anggap "berturut-turut" jika menang dalam 3 menit terakhir
  const isStreak = entry.lastWinTime && (now - entry.lastWinTime < 3 * 60 * 1000);
  entry.wins = isStreak ? entry.wins + 1 : 1;
  entry.lastWinTime = now;

  // Cooldown berikutnya jika saklar cooldown aktif:
  // menang 1x → 0s, 2x → 4s, 3x → 8s, 4x+ → 15s
  const cooldownMs = (!isWinStreakCooldownEnabled || entry.wins <= 1) ? 0
    : entry.wins === 2 ? 4000
    : entry.wins === 3 ? 8000
    : 15000;
  entry.cooldownUntil = now + cooldownMs;

  playerWinStreaks.set(userId, entry);

  if (cooldownMs > 0) {
    const cdSec = Math.round(cooldownMs / 1000);
    // Tidak perlu toast — cooldown diam-diam agar tidak mematikan semangat
    console.log(`[Anti-dominasi] ${userId} menang ${entry.wins}x berturut → cooldown ${cdSec}s`);
  }
}

/**
 * Cek apakah user sedang dalam cooldown anti-dominasi.
 * Return sisa millisecond cooldown (0 = tidak cooldown).
 * @param {string} userId
 * @returns {number}
 */
function getWinCooldownRemaining(userId) {
  if (!isWinStreakCooldownEnabled) return 0;
  if (!userId || userId === 'host' || userId === 'host_offline') return 0;
  const entry = playerWinStreaks.get(userId);
  if (!entry || !entry.cooldownUntil) return 0;
  const remaining = entry.cooldownUntil - Date.now();
  return remaining > 0 ? remaining : 0;
}

/**
 * Reset semua streak kemenangan (dipanggil saat ganti sesi turnamen).
 */
function resetWinStreaks() {
  playerWinStreaks.clear();
  activeChampionStreak = { userId: null, userName: '', count: 0 };
  const streakContainer = document.getElementById('winStreakContainer');
  if (streakContainer) streakContainer.style.display = 'none';
}
// ──────────────────────────────────────────────────────────────────────────────

let isMarqueeEnabled = localStorage.getItem('wordle_marqueeEnabled') !== 'false';
let supporterBarStyle = localStorage.getItem('wordle_supporterBarStyle') || 'carousel';
let supporterActiveCatIdx = 0;
let supporterEffectState = null; // { catKey, targetRank, deltaLabel, mode: 'surge'|'overtake', demoData: bool }
let supporterLikeSurgeBuffer = {};
let lastSupporterLikeSurgeTime = 0;
let playerLikes = {};
let playerShares = {};
let playerGifts = {};
let playerActivePresence = {}; // { username: { accumulatedTime: seconds, lastActiveTime: ms } }
let pendingMarqueeHTML = "";

window.toggleMarquee = function(checked) {
  isMarqueeEnabled = checked;
  localStorage.setItem('wordle_marqueeEnabled', checked);
  const ctrlRow = document.getElementById('supporterStyleControlRow');
  if (ctrlRow) ctrlRow.style.opacity = checked ? '1' : '0.5';
  updateMarqueeUI(true);
};

window.changeSupporterBarStyle = function(val) {
  const allowed = ['carousel', 'mvp', 'kings', 'pods', 'marquee'];
  supporterBarStyle = allowed.includes(val) ? val : 'carousel';
  localStorage.setItem('wordle_supporterBarStyle', supporterBarStyle);
  const sel = document.getElementById('supporterStyleSelect');
  if (sel && sel.value !== supporterBarStyle) sel.value = supporterBarStyle;
  supporterEffectState = null;
  lastMarqueeHTML = "";
  updateMarqueeUI(true);
};

function initTrackers() {
  playerLikes = {};
  playerShares = {};
  playerGifts = {};
  playerActivePresence = {};
  const prefix = 'pts_'; // Selalu gunakan prefix global agar Top Liker tidak terreset saat ganti game mode
  const likePrefix = prefix + 'like_';
  const sharePrefix = prefix + 'share_';
  const giftPrefix = prefix + 'gift_';
  const activePrefix = prefix + 'active_';
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) {
      if (key.startsWith(likePrefix)) {
        const username = key.substring(likePrefix.length);
        const count = parseInt(localStorage.getItem(key)) || 0;
        playerLikes[username] = count;
      } else if (key.startsWith(sharePrefix)) {
        const username = key.substring(sharePrefix.length);
        const count = parseInt(localStorage.getItem(key)) || 0;
        playerShares[username] = count;
      } else if (key.startsWith(giftPrefix)) {
        const username = key.substring(giftPrefix.length);
        const count = parseInt(localStorage.getItem(key)) || 0;
        playerGifts[username] = count;
      } else if (key.startsWith(activePrefix)) {
        const username = key.substring(activePrefix.length);
        const count = parseInt(localStorage.getItem(key)) || 0;
        playerActivePresence[username] = {
          accumulatedTime: count,
          lastEventTime: null,
          lastUpdateTime: null
        };
      }
    }
  }
  updateMarqueeUI(true);
}

function getTop3(trackerObject) {
  return Object.entries(trackerObject)
    .filter(([_, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([username, count]) => ({ username, count }));
}

function getTopActiveViewers() {
  const data = [];
  for (const username in playerActivePresence) {
    const time = playerActivePresence[username].accumulatedTime;
    if (time > 0) {
      data.push({ username, count: time });
    }
  }
  return data
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
}

function formatActiveTime(seconds) {
  if (seconds < 60) return `${seconds}d`; // detik
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`; // menit
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) return `${hours}j`; // jam
  return `${hours}j ${remainingMinutes}m`;
}

// In-memory avatar cache to avoid repeated synchronous localStorage disk reads/writes
const avatarMemoryCache = {};

// Debounced batch storage saver to prevent main thread blocking during high-volume live streams
let pendingStorageSaves = {};
let storageSaveTimeout = null;

function queueStorageSave(key, value) {
  pendingStorageSaves[key] = value;
  if (!storageSaveTimeout) {
    storageSaveTimeout = setTimeout(flushStorageSaves, 3000);
  }
}

function flushStorageSaves() {
  storageSaveTimeout = null;
  const entries = Object.entries(pendingStorageSaves);
  pendingStorageSaves = {};
  for (let i = 0; i < entries.length; i++) {
    try {
      localStorage.setItem(entries[i][0], entries[i][1]);
    } catch(e) {}
  }
}
window.addEventListener('beforeunload', flushStorageSaves);
