// Fetch words on load
let wordsLoaded = false;
let loadedDictLang = '';
let wordListLoadSeq = 0;
let wordListInFlightLang = '';
let wordListInFlightPromise = null;
let allTargetWords = { 3: [], 4: [], 5: [], 6: [], 7: [], 8: [] };
let allValidWords = { 3: [], 4: [], 5: [], 6: [], 7: [], 8: [] };
let allValidWordsSets = { 3: new Set(), 4: new Set(), 5: new Set(), 6: new Set(), 7: new Set(), 8: new Set() };
let allAvailableWords = { 3: [], 4: [], 5: [], 6: [], 7: [], 8: [] };
let fullValidDictionary = new Set();
let VALID_WORDS_SET = new Set();

function normalizeDictLang(lang) {
  const v = String(lang || 'id').trim().toLowerCase();
  if (v === 'en' || v === 'english') return 'en';
  if (v === 'mixed' || v === 'mix') return 'mixed';
  return 'id';
}

function formatDictLangTag(lang) {
  const n = normalizeDictLang(lang);
  return n === 'en' ? 'EN' : (n === 'mixed' ? 'MIX' : 'ID');
}

function updateDictStatusUI(modeOverride, pendingLang) {
  if (typeof document === 'undefined') return;
  const row = document.getElementById('dictStatusRow');
  const txt = document.getElementById('dictStatusText');
  const icon = document.getElementById('dictReloadIcon');
  const btn = document.getElementById('dictReloadBtn');
  if (!row || !txt) return;

  row.classList.remove('is-ok', 'is-loading', 'is-error');
  if (icon) icon.classList.remove('fa-spin');
  if (btn) btn.disabled = false;

  const expectedLang = normalizeDictLang(pendingLang || (typeof lastLang !== 'undefined' && lastLang ? lastLang : 'id'));
  if (modeOverride === 'loading') {
    row.classList.add('is-loading');
    txt.textContent = 'Memuat kamus ' + formatDictLangTag(expectedLang) + '...';
    if (icon) icon.classList.add('fa-spin');
    if (btn) btn.disabled = true;
    return;
  }

  const count = (typeof fullValidDictionary !== 'undefined' && fullValidDictionary) ? fullValidDictionary.size : 0;
  const formattedCount = count.toLocaleString('id-ID');
  if (!wordsLoaded || count <= 50 || !loadedDictLang) {
    row.classList.add('is-error');
    txt.textContent = 'Kamus belum siap (' + formattedCount + ' kata)';
    return;
  }

  if (loadedDictLang !== expectedLang) {
    row.classList.add('is-error');
    txt.textContent = 'Tidak sinkron (' + formatDictLangTag(expectedLang) + ' ≠ ' + formatDictLangTag(loadedDictLang) + ')';
    return;
  }

  row.classList.add('is-ok');
  txt.textContent = 'Kamus ' + formatDictLangTag(loadedDictLang) + ' · ' + formattedCount + ' kata';
}

function reloadActiveDictionary(e) {
  if (e) e.stopPropagation();
  const target = normalizeDictLang((typeof lastLang !== 'undefined' && lastLang) ? lastLang : (localStorage.getItem('wordle_lang') || 'id'));
  loadWordLists(target, true).then(() => {
    const count = (typeof fullValidDictionary !== 'undefined' && fullValidDictionary) ? fullValidDictionary.size : 0;
    if (typeof showToast === 'function') {
      if (count > 50) {
        showToast('Kamus ' + formatDictLangTag(target) + ' dimuat ulang (' + count.toLocaleString('id-ID') + ' kata)', 2000);
      } else {
        showToast('Gagal memuat kamus ' + formatDictLangTag(target) + '!', 2200);
      }
    }
  }).catch(() => {
    updateDictStatusUI();
  });
}

window.updateDictStatusUI = updateDictStatusUI;
window.reloadActiveDictionary = reloadActiveDictionary;

function syncValidWordsSet() {
  VALID_WORDS_SET = new Set(VALID_WORDS || []);
}

function loadWordLists(lang, forceReload) {
  const normLang = normalizeDictLang(lang);
  if (!forceReload) {
    if (wordsLoaded && loadedDictLang === normLang && fullValidDictionary && fullValidDictionary.size > 50) {
      updateDictStatusUI();
      return Promise.resolve();
    }
    if (wordListInFlightPromise && wordListInFlightLang === normLang) {
      return wordListInFlightPromise;
    }
  }
  const mySeq = ++wordListLoadSeq;
  const fetchSafeText = (url) => fetch(url).then(r => (r && r.ok ? r.text() : "")).catch(() => "");
  updateDictStatusUI('loading', normLang);

  const loadPromise = new Promise((resolve, reject) => {
    let fetches = [];
    const isMixed = (normLang === 'mixed');
    if (isMixed) {
      fetches = [
        Promise.all([fetchSafeText('wordlist/target_words_3.txt'), fetchSafeText('wordlist/target_words_id_3.txt')]).then(r => r[0] + '\n' + r[1]),
        Promise.all([fetchSafeText('wordlist/valid_words_3.txt'), fetchSafeText('wordlist/valid_words_id_3.txt')]).then(r => r[0] + '\n' + r[1]),
        Promise.all([fetchSafeText('wordlist/target_words_4.txt'), fetchSafeText('wordlist/target_words_id_4.txt')]).then(r => r[0] + '\n' + r[1]),
        Promise.all([fetchSafeText('wordlist/valid_words_4.txt'), fetchSafeText('wordlist/valid_words_id_4.txt')]).then(r => r[0] + '\n' + r[1]),
        Promise.all([fetchSafeText('wordlist/target_words.txt'), fetchSafeText('wordlist/target_words_id.txt')]).then(r => r[0] + '\n' + r[1]),
        Promise.all([fetchSafeText('wordlist/valid_words.txt'), fetchSafeText('wordlist/valid_words_id.txt')]).then(r => r[0] + '\n' + r[1]),
        Promise.all([fetchSafeText('wordlist/target_words_6.txt'), fetchSafeText('wordlist/target_words_id_6.txt')]).then(r => r[0] + '\n' + r[1]),
        Promise.all([fetchSafeText('wordlist/valid_words_6.txt'), fetchSafeText('wordlist/valid_words_id_6.txt')]).then(r => r[0] + '\n' + r[1]),
        Promise.all([fetchSafeText('wordlist/target_words_7.txt'), fetchSafeText('wordlist/target_words_id_7.txt')]).then(r => r[0] + '\n' + r[1]),
        Promise.all([fetchSafeText('wordlist/valid_words_7.txt'), fetchSafeText('wordlist/valid_words_id_7.txt')]).then(r => r[0] + '\n' + r[1]),
        Promise.all([fetchSafeText('wordlist/target_words_8.txt'), fetchSafeText('wordlist/target_words_id_8.txt')]).then(r => r[0] + '\n' + r[1]),
        Promise.all([fetchSafeText('wordlist/valid_words_8.txt'), fetchSafeText('wordlist/valid_words_id_8.txt')]).then(r => r[0] + '\n' + r[1])
      ];
    } else {
      const suffix = normLang === 'en' ? '' : '_id';
      fetches = [
        fetchSafeText(`wordlist/target_words${suffix}_3.txt`),
        fetchSafeText(`wordlist/valid_words${suffix}_3.txt`),
        fetchSafeText(`wordlist/target_words${suffix}_4.txt`),
        fetchSafeText(`wordlist/valid_words${suffix}_4.txt`),
        fetchSafeText(`wordlist/target_words${suffix}.txt`),
        fetchSafeText(`wordlist/valid_words${suffix}.txt`),
        fetchSafeText(`wordlist/target_words${suffix}_6.txt`),
        fetchSafeText(`wordlist/valid_words${suffix}_6.txt`),
        fetchSafeText(`wordlist/target_words${suffix}_7.txt`),
        fetchSafeText(`wordlist/valid_words${suffix}_7.txt`),
        fetchSafeText(`wordlist/target_words${suffix}_8.txt`),
        fetchSafeText(`wordlist/valid_words${suffix}_8.txt`)
      ];
    }
    
    // FETCH FULL DICTIONARY FOR UNLIMITED LENGTH IN WORD GRID, SAMBUNG KATA & WORD CLASH
    if (isMixed) {
      fetches.push(Promise.all([fetchSafeText('wordlist/dictionary.txt'), fetchSafeText('wordlist/kamus.txt')]).then(r => r[0] + '\n' + r[1]));
    } else if (normLang === 'en') {
      fetches.push(fetchSafeText('wordlist/dictionary.txt'));
    } else {
      fetches.push(fetchSafeText('wordlist/kamus.txt'));
    }

    Promise.all(fetches).then((results) => {
      // Discard out-of-order stale responses so slower EN dictionary (3.8MB) can NEVER overwrite newer ID dictionary (1.1MB)
      if (mySeq !== wordListLoadSeq) {
        console.log(`[Dict] Skipped stale loadWordLists("${normLang}") #${mySeq} (latest #${wordListLoadSeq})`);
        resolve();
        return;
      }

      const lengths = [3, 4, 5, 6, 7, 8];
      lengths.forEach((len, idx) => {
        const tStr = typeof results[idx * 2] === 'string' ? results[idx * 2] : "";
        const vStr = typeof results[idx * 2 + 1] === 'string' ? results[idx * 2 + 1] : "";
        allTargetWords[len] = tStr.split('\n').map(w => w.trim().toUpperCase()).filter(w => w.length === len && /^[A-Z]+$/.test(w));
        const validList = vStr.split('\n').map(w => w.trim().toUpperCase()).filter(w => w.length === len && /^[A-Z]+$/.test(w));
        allValidWords[len] = [...new Set([...validList, ...allTargetWords[len]])];
        allValidWordsSets[len] = new Set(allValidWords[len]);
        allAvailableWords[len] = [...allTargetWords[len]];
        shuffleArray(allAvailableWords[len]);
      });

      const fullDictText = results[results.length - 1] || "";
      fullValidDictionary.clear();
      fullDictText.split('\n').forEach(w => {
        const word = w.trim().replace(/"/g, '').toUpperCase();
        if (word.length >= 2 && word.length <= 35 && /^[A-Z]+$/.test(word)) {
          fullValidDictionary.add(word);
        }
      });
      lengths.forEach(len => {
        if (allValidWordsSets[len]) {
          allValidWordsSets[len].forEach(w => fullValidDictionary.add(w));
        }
      });

      loadedDictLang = fullValidDictionary.size > 50 ? normLang : '';
      wordsLoaded = fullValidDictionary.size > 50;
      betweenleSortedDicts = {};
      if (typeof betweenleDictMap !== 'undefined') betweenleDictMap = {};
      if (typeof allAvailableBetweenleWords !== 'undefined') allAvailableBetweenleWords = {};
      if (typeof allAvailableAntiwordleWords !== 'undefined') allAvailableAntiwordleWords = {};
      syncValidWordsSet();
      console.log(`Loaded target words (${normLang}) - Length 3: ${allTargetWords[3].length}, 4: ${allTargetWords[4].length}, 5: ${allTargetWords[5].length}, 6: ${allTargetWords[6].length}, 7: ${allTargetWords[7].length}, 8: ${allTargetWords[8].length}`);
      console.log(`Loaded FULL dictionary (${normLang}): ${fullValidDictionary.size} words`);

      if (typeof initWordPyramidExtendableSets === 'function') {
        try { initWordPyramidExtendableSets(); } catch(e) { console.error('Error initializing Piramida Kata extendable sets:', e); }
      }
      if (typeof wcRefreshMiniW500ForLang === 'function') {
        try { wcRefreshMiniW500ForLang(); } catch(e) {}
      }
      if (typeof wcTwOnDictionaryReady === 'function') {
        try { wcTwOnDictionaryReady(); } catch(e) {}
      }
      if (mySeq === wordListLoadSeq) {
        wordListInFlightLang = '';
        wordListInFlightPromise = null;
      }
      updateDictStatusUI();
      
      resolve();
    }).catch(err => {
      if (mySeq === wordListLoadSeq) {
        wordListInFlightLang = '';
        wordListInFlightPromise = null;
      }
      console.error("Failed to load wordlists:", err);
      updateDictStatusUI();
      reject(err);
    });
  });
  wordListInFlightLang = normLang;
  wordListInFlightPromise = loadPromise;
  return loadPromise;
}

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

function getRandomWord() {
  if (currentGameMode === 'colorfit') {
    const colors = ['R', 'G', 'B', 'Y', 'P', 'O'];
    let result = '';
    let availableColors = [...colors];
    for (let i = 0; i < WORD_LENGTH; i++) {
      if (isNoRepeatMode) {
        if (availableColors.length === 0) availableColors = [...colors];
        const idx = Math.floor(Math.random() * availableColors.length);
        result += availableColors[idx];
        availableColors.splice(idx, 1);
      } else {
        result += colors[Math.floor(Math.random() * colors.length)];
      }
    }
    return result;
  }

  if (TARGET_WORDS.length === 0) return WORD_LENGTH === 5 ? "HELLO" : "RANDOM"; // fallback

  let pool = TARGET_WORDS;
  const isNoRepeatActive = isNoRepeatMode && (currentGameMode === 'wordle' || currentGameMode === 'word500' || currentGameMode === 'wordfit');
  if (isNoRepeatActive) {
    pool = TARGET_WORDS.filter(w => new Set(w).size === w.length);
    if (pool.length === 0) pool = TARGET_WORDS; // fallback
  }

  if (availableWords.length === 0) {
    availableWords = [...pool];
    shuffleArray(availableWords);
    allAvailableWords[WORD_LENGTH] = availableWords;
  }
  
  let word = availableWords.pop();
  if (isNoRepeatActive && new Set(word).size !== word.length) {
    // If somehow a non-isogram got in, keep searching
    while (word && new Set(word).size !== word.length) {
      if (availableWords.length === 0) {
        availableWords = [...pool];
        shuffleArray(availableWords);
        allAvailableWords[WORD_LENGTH] = availableWords;
      }
      word = availableWords.pop();
    }
  }
  return word || "HELLO";
}

// DOM Elements
const gameSelectOverlay = document.getElementById('gameSelectOverlay');
const loginOverlay = document.getElementById('loginOverlay');
const gameContainer = document.getElementById('gameContainer');
const bgLayer = document.getElementById('bgLayer');
const connectBtn = document.getElementById('connectBtn');
const loginStatus = document.getElementById('loginStatus');
const roomHost = document.getElementById('roomHost');
const board = document.getElementById('board');
const toastContainer = document.getElementById('toastContainer');
const roundNumber = document.getElementById('roundNumber');

// ─── Game Selection ───
function selectGame(mode) {
  currentGameMode = mode;
  // NOTE: Do NOT persist gameMode to sessionStorage here.
  // It is saved after successful TikTok connection to prevent
  // autoReconnect from firing when the user hasn't logged in yet.

  initWeeklyLeaderboard();

  // Update login title and chip
  const loginTitle = document.getElementById('loginTitle');
  const loginGameChip = document.getElementById('loginGameChip');
  const gameNames = {
    wordle: 'WORDLE',
    word500: window.w500UseMastermind ? 'WORD PEGS' : 'WORD500',
    wordfit: 'WORD FIT',
    colorfit: 'COLOR FIT',
    fillblanks: 'WORD FILL',
    wordtango: 'WORD TANGO',
    wordgrid: 'WORD GRID',
    squareword: 'KOTAK KATA 5×5',
    wordladder: 'WORD LADDER',
    betweenle: 'BETWEENLE',
    cascadle: 'CASCADLE',
    wanderwords: 'WANDER WORDS',
    wordcluster: 'WORD CLUSTER',
    wordmatch: 'WORD MATCH',
    wordpyramid: 'WORD PYRAMID',
    sambungkata: 'SAMBUNG KATA',
    antiwordle: 'ANTIWORDLE',
    absurdle: 'ABSURDLE',
    xordle: 'XORDLE',
    warmle: 'WARMLE',
    shuntle: 'SHUNTLE',
    symble: 'SYMBLE',
    fibble: 'FIBBLE',
    wordclash: 'WORD CLASH'
  };
  const titleName = gameNames[mode] || mode.toUpperCase();

  if (loginTitle) {
    loginTitle.textContent = `TIKTOK ${titleName}`;
  }
  if (loginGameChip) {
    loginGameChip.textContent = `MODE AKTIF: ${titleName}`;
  }

  // If already connected to TikTok, skip login and go straight to game
  if (isConnectedToTikTok && socket && socket.connected) {
    try { sessionStorage.setItem('wordle_gameMode', mode); } catch(e) {}
    gameSelectOverlay.style.display = 'none';
    loginOverlay.style.display = 'none';
    gameContainer.style.display = 'flex';
    document.getElementById('hostMusicControl').style.display = 'flex';
    changeGameModeDirect(mode);
    return;
  }

  // Not yet connected — show login screen
  gameSelectOverlay.style.display = 'none';
  loginOverlay.style.display = 'flex';
}
window.selectGame = selectGame;

// ═══════════════════════════════════════════════════════════════════
// KINETIC GAME MODE LOADING TRANSITION (BROADCAST QUALITY)
// ═══════════════════════════════════════════════════════════════════
const GAME_MODES_META = {
  wordle: {
    title: 'WORDLE',
    tagline: 'Tebak 5-8 Huruf dengan Petunjuk Warna',
    icon: 'fa-table-cells',
    color: '#16a34a',
    badge: 'MODE KLASIK',
    tiles: ['W', 'O', 'R', 'D']
  },
  word500: {
    title: 'WORD500',
    tagline: 'Mastermind Kata 4-6 Huruf',
    icon: 'fa-calculator',
    color: '#25f4ee',
    badge: 'STRATEGI',
    tiles: ['F', 'I', 'V', 'E']
  },
  wordfit: {
    title: 'WORD FIT',
    tagline: 'Tebak & Eliminasi Huruf',
    icon: 'fa-border-all',
    color: '#f59e0b',
    badge: 'ELIMINASI',
    tiles: ['F', 'I', 'T', 'S']
  },
  colorfit: {
    title: 'COLOR FIT',
    tagline: 'Mastermind Warna & Huruf (RGBYPO)',
    icon: 'fa-palette',
    color: '#ec4899',
    badge: 'WARNA',
    tiles: ['C', 'O', 'L', 'R']
  },
  fillblanks: {
    title: 'WORD FILL',
    tagline: 'Kata Rumpang & Clue Huruf Terbuka',
    icon: 'fa-pen-to-square',
    color: '#06b6d4',
    badge: 'RUMPANG',
    tiles: ['F', 'I', 'L', 'L']
  },
  wordtango: {
    title: 'WORD TANGO',
    tagline: '4 Kata Bersamaan dari Pool Huruf',
    icon: 'fa-music',
    color: '#a855f7',
    badge: 'POOL HURUF',
    tiles: ['T', 'A', 'N', 'G']
  },
  wordgrid: {
    title: 'WORD GRID',
    tagline: 'Matriks Kotak Kata 3×3',
    icon: 'fa-table-columns',
    color: '#10b981',
    badge: 'MATRIKS',
    tiles: ['G', 'R', 'I', 'D']
  },
  squareword: {
    title: 'KOTAK KATA',
    tagline: 'Grid 5×5 Horizontal & Vertikal',
    icon: 'fa-border-top-left',
    color: '#f97316',
    badge: 'GRID 5×5',
    tiles: ['S', 'Q', 'U', 'A']
  },
  wordladder: {
    title: 'WORD LADDER',
    tagline: 'Tangga Kata: Ganti 1 Huruf per Langkah',
    icon: 'fa-stairs',
    color: '#38bdf8',
    badge: 'TANGGA KATA',
    tiles: ['S', 'T', 'E', 'P']
  },
  betweenle: {
    title: 'BETWEENLE',
    tagline: 'Tebak di Antara Kata (Urutan Abjad A-Z)',
    icon: 'fa-arrows-up-down',
    color: '#8b5cf6',
    badge: 'ABJAD A-Z',
    tiles: ['B', 'T', 'W', 'N']
  },
  cascadle: {
    title: 'CASCADLE',
    tagline: 'Rantai Kata 3–7 Huruf Berjenjang',
    icon: 'fa-water',
    color: '#0ea5e9',
    badge: 'BERJENJANG',
    tiles: ['C', 'A', 'S', 'C']
  },
  wanderwords: {
    title: 'WANDER WORDS',
    tagline: 'Jejak Kata Horizontal & Vertikal',
    icon: 'fa-route',
    color: '#14b8a6',
    badge: 'JEJAK KATA',
    tiles: ['P', 'A', 'T', 'H']
  },
  wordcluster: {
    title: 'WORD CLUSTER',
    tagline: 'Tebak 6 Kata Terkait Topik',
    icon: 'fa-diagram-project',
    color: '#fe2c55',
    badge: 'TOPIK KATA',
    tiles: ['C', 'L', 'U', 'S']
  },
  wordmatch: {
    title: 'WORD MATCH',
    tagline: 'Skor Kemiripan Kata 1% - 100%',
    icon: 'fa-bullseye',
    color: '#22c55e',
    badge: 'KEMIRIPAN',
    tiles: ['M', 'A', 'T', 'C']
  },
  wordpyramid: {
    title: 'WORD PYRAMID',
    tagline: 'Piramida Kata: Susun 2 hingga 8 Huruf',
    icon: 'fa-shapes',
    color: '#eab308',
    badge: 'PIRAMIDA',
    tiles: ['P', 'Y', 'R', 'M']
  },
  sambungkata: {
    title: 'SAMBUNG KATA',
    tagline: 'Meja Bundar Suku Kata Bergantian',
    icon: 'fa-users-rays',
    color: '#25f4ee',
    badge: 'MEJA BUNDAR',
    tiles: ['J', 'O', 'I', 'N']
  },
  antiwordle: {
    title: 'ANTIWORDLE',
    tagline: 'Ranjau Kata: Hindari Menebak Kata Bom!',
    icon: 'fa-land-mine-on',
    color: '#ef4444',
    badge: 'RANJAU KATA',
    tiles: ['B', 'O', 'M', 'B']
  },
  absurdle: {
    title: 'ABSURDLE',
    tagline: 'Lawan AI Licik: Wordle Tanpa Kata Tetap',
    icon: 'fa-ghost',
    color: '#a855f7',
    badge: 'AI LICIK',
    tiles: ['E', 'V', 'I', 'L']
  },
  xordle: {
    title: 'XORDLE',
    tagline: '2 Kata Rahasia Tanpa Huruf Sama dalam 1 Papan',
    icon: 'fa-code-branch',
    color: '#16a34a',
    badge: '2 KATA XOR',
    tiles: ['X', 'O', 'R', 'D']
  },
  warmle: {
    title: 'WARMLE',
    tagline: 'Panas-Dingin Abjad: Kuning Jika Dekat ±1-3 Huruf',
    icon: 'fa-temperature-half',
    color: '#f59e0b',
    badge: 'PANAS DINGIN',
    tiles: ['W', 'A', 'R', 'M']
  },
  shuntle: {
    title: 'SHUNTLE',
    tagline: 'Tebak Kata 4–7 Huruf Geser di Papan 7 Kotak',
    icon: 'fa-arrows-left-right-to-line',
    color: '#38bdf8',
    badge: '4–7 HURUF GESER',
    tiles: ['S', 'H', 'N', 'T']
  },
  symble: {
    title: 'SYMBLE',
    tagline: 'Pecahkan 3 Simbol Sandi Acak • Posisi Mengikuti Kata Target',
    icon: 'fa-gem',
    color: '#5b93b3',
    badge: 'SANDI SIMBOL',
    tiles: ['S', 'Y', 'M', 'B']
  },
  fibble: {
    title: 'FIBBLE',
    tagline: 'Tiap Baris: 4 Warna Kotak Jujur & 1 Warna Kotak Bohong!',
    icon: 'fa-user-secret',
    color: '#f43f5e',
    badge: '1 KOTAK BOHONG',
    tiles: ['F', 'I', 'B', 'S']
  },
  wordclash: {
    title: 'WORD CLASH',
    tagline: 'Arena Survival Battle • Jawab Kata Unik Sebelum Sumbu Habis!',
    icon: 'fa-meteor',
    color: '#fe2c55',
    badge: 'ARENA SURVIVAL',
    tiles: ['C', 'L', 'A', 'S']
  }
};

let isGameModeTransitioning = false;
let gameModeTransitionTimer = null;

function triggerGameModeTransition(targetMode, onSwitchReady, onFinish) {
  const overlay = document.getElementById('gameTransitionOverlay');
  if (!overlay) {
    if (typeof onSwitchReady === 'function') onSwitchReady();
    if (typeof onFinish === 'function') onFinish();
    return;
  }

  // Prevent double trigger during active animation
  if (isGameModeTransitioning) {
    if (typeof onSwitchReady === 'function') onSwitchReady();
    return;
  }

  isGameModeTransitioning = true;
  if (gameModeTransitionTimer) clearTimeout(gameModeTransitionTimer);

  const meta = GAME_MODES_META[targetMode] || {
    title: (targetMode || 'GAME').toUpperCase(),
    tagline: 'Memuat Mode Permainan Baru...',
    icon: 'fa-gamepad',
    color: '#25f4ee',
    badge: 'MODE BARU',
    tiles: ['G', 'A', 'M', 'E']
  };

  // Populate data
  const badgeEl = document.getElementById('gameTransBadgeText');
  const iconEl = document.getElementById('gameTransIcon');
  const frameEl = document.getElementById('gameTransIconFrame');
  const titleEl = document.getElementById('gameTransTitle');
  const descEl = document.getElementById('gameTransDesc');
  const progressEl = document.getElementById('gameTransProgressBar');

  if (badgeEl) badgeEl.textContent = meta.badge;
  if (iconEl) iconEl.className = `fa-solid ${meta.icon}`;
  if (frameEl) {
    frameEl.style.setProperty('--mode-color', meta.color);
    overlay.style.setProperty('--mode-color', meta.color);
  }
  if (titleEl) titleEl.textContent = meta.title;
  if (descEl) descEl.textContent = meta.tagline;
  if (progressEl) progressEl.style.width = '0%';

  // Reset tiles
  for (let i = 0; i < 4; i++) {
    const tileEl = document.getElementById(`gtTile${i}`);
    if (tileEl) {
      tileEl.textContent = meta.tiles[i] || '';
      tileEl.classList.remove('flipped');
    }
  }

  // Play audio transition
  if (window.sounds && typeof window.sounds.playGameTransition === 'function') {
    window.sounds.playGameTransition();
  } else if (window.sounds && typeof window.sounds.playFlip === 'function') {
    window.sounds.playFlip(0);
  }

  // Activate overlay
  overlay.classList.remove('revealing');
  overlay.style.display = 'flex';
  void overlay.offsetWidth; // Reflow
  overlay.classList.add('active');

  // Start progress bar
  setTimeout(() => {
    if (progressEl) progressEl.style.width = '100%';
  }, 40);

  // Sequential tile flip animation
  for (let i = 0; i < 4; i++) {
    setTimeout(() => {
      const tileEl = document.getElementById(`gtTile${i}`);
      if (tileEl) {
        tileEl.classList.add('flipped');
        if (window.sounds && typeof window.sounds.playFlip === 'function') {
          window.sounds.playFlip(i);
        }
      }
    }, 110 + (i * 70));
  }

  // At 380ms: Execute the actual DOM and game state switch behind the closed shutters
  setTimeout(() => {
    try {
      if (typeof onSwitchReady === 'function') onSwitchReady();
    } catch(err) {
      console.error('[GameTransition] Error during onSwitchReady:', err);
    }
  }, 380);

  // At 720ms: Kinetic shutters split open to reveal the new game board
  setTimeout(() => {
    overlay.classList.add('revealing');
  }, 720);

  // At 980ms: Hide overlay completely
  gameModeTransitionTimer = setTimeout(() => {
    overlay.classList.remove('active', 'revealing');
    overlay.style.display = 'none';
    isGameModeTransitioning = false;
    if (typeof onFinish === 'function') onFinish();
  }, 980);
}
window.triggerGameModeTransition = triggerGameModeTransition;

function switchGameMode(e) {
  if (e) e.stopPropagation();
  // Close settings
  const dropdown = document.getElementById('settingsDropdown');
  if (dropdown) dropdown.classList.remove('open');

  if (!isConnectedToTikTok && gameContainer.style.display === 'none') {
    currentGameMode = '';
    try { sessionStorage.removeItem('wordle_gameMode'); } catch(e) {}
    loginOverlay.style.display = 'none';
    gameContainer.style.display = 'none';
    gameSelectOverlay.style.display = 'flex';
    return;
  }

  // Seamless switch cycling
  let nextMode = 'wordle';
  if (currentGameMode === 'wordle') nextMode = 'word500';
  else if (currentGameMode === 'word500') nextMode = 'wordfit';
  else if (currentGameMode === 'wordfit') nextMode = 'colorfit';
  else if (currentGameMode === 'colorfit') nextMode = 'fillblanks';
  else if (currentGameMode === 'fillblanks') nextMode = 'wordtango';
  else if (currentGameMode === 'wordtango') nextMode = 'wordgrid';
  else if (currentGameMode === 'wordgrid') nextMode = 'squareword';
  else if (currentGameMode === 'squareword') nextMode = 'wordladder';
  else if (currentGameMode === 'wordladder') nextMode = 'betweenle';
  else if (currentGameMode === 'betweenle') nextMode = 'cascadle';
  else if (currentGameMode === 'cascadle') nextMode = 'wanderwords';
  else if (currentGameMode === 'wanderwords') nextMode = 'wordcluster';
  else if (currentGameMode === 'wordcluster') nextMode = 'wordmatch';
  else if (currentGameMode === 'wordmatch') nextMode = 'wordpyramid';
  else if (currentGameMode === 'wordpyramid') nextMode = 'sambungkata';
  else if (currentGameMode === 'sambungkata') nextMode = 'antiwordle';
  else if (currentGameMode === 'antiwordle') nextMode = 'absurdle';
  else if (currentGameMode === 'absurdle') nextMode = 'xordle';
  else if (currentGameMode === 'xordle') nextMode = 'warmle';
  else if (currentGameMode === 'warmle') nextMode = 'shuntle';
  else if (currentGameMode === 'shuntle') nextMode = 'symble';
  else if (currentGameMode === 'symble') nextMode = 'fibble';
  else if (currentGameMode === 'fibble') nextMode = 'wordclash';
  else nextMode = 'wordle';

  changeGameModeDirect(nextMode, e);
}

function changeGameModeDirect(mode, e) {
  if (e) e.stopPropagation();
  const dropdown = document.getElementById('settingsDropdown');
  if (dropdown) dropdown.classList.remove('open');
  if (typeof closeHeaderDropdownIfCollapsed === 'function') closeHeaderDropdownIfCollapsed();
  
  if (wgHintInterval) {
    clearInterval(wgHintInterval);
    wgHintInterval = null;
  }
  
  if (!mode) return;

  if (!isConnectedToTikTok && gameContainer.style.display === 'none') {
    currentGameMode = mode;
    try { sessionStorage.setItem('wordle_gameMode', mode); } catch(e) {}
    loginOverlay.style.display = 'none';
    gameContainer.style.display = 'none';
    gameSelectOverlay.style.display = 'flex';
    return;
  }

  // Smooth kinetic transition
  triggerGameModeTransition(mode, () => {
    currentGameMode = mode;
    try { sessionStorage.setItem('wordle_gameMode', currentGameMode); } catch(e) {}
    if (tourneySettings.singleGameMode) {
      tourneySettings.allowedModes = [mode];
      try { localStorage.setItem('wordle_tourney_settings', JSON.stringify(tourneySettings)); } catch(e) {}
    }

    const selectElement = document.getElementById('switchGameSelect');
    if (selectElement) selectElement.value = "";

    tourneySessionScores = {};
    tourneySessionRounds = 0;
    if (typeof updateTourneyUIElements === 'function') updateTourneyUIElements();

    applyGameModeUI();
    initWeeklyLeaderboard();
    startNewRound();
  });
}

function applyGameModeUI() {
  const headerTitle = document.getElementById('headerTitle');
  const hintContainer = document.getElementById('hintContainer');
  const bestGuessContainer = document.getElementById('bestGuessContainer');
  const switchBtn = document.getElementById('switchGameBtn');
  const wordTangoInfoContainer = document.getElementById('wordTangoInfoContainer');
  const tangoPoolContainer = document.getElementById('tangoPoolContainer');
  const tangoGuessFeed = document.getElementById('tangoGuessFeed');

  const wordGridInfoContainer = document.getElementById('wordGridInfoContainer');
  const wordGridContainer = document.getElementById('wordGridContainer');
  const boardObj = document.getElementById('board');
  const squarewordBoardContainer = document.getElementById('squarewordBoardContainer');
  if (squarewordBoardContainer) squarewordBoardContainer.style.display = 'none';
  const wordLadderInfoContainer = document.getElementById('wordLadderInfoContainer');
  if (wordLadderInfoContainer) wordLadderInfoContainer.style.display = 'none';
  const betweenleContainer = document.getElementById('betweenleContainer');
  if (betweenleContainer) betweenleContainer.style.display = 'none';
  const cascadleContainer = document.getElementById('cascadleContainer');
  if (cascadleContainer) cascadleContainer.style.display = 'none';
  const wanderWordsContainer = document.getElementById('wanderWordsContainer');
  if (wanderWordsContainer) wanderWordsContainer.style.display = 'none';
  const wordClusterContainer = document.getElementById('wordClusterContainer');
  if (wordClusterContainer) wordClusterContainer.style.display = 'none';
  const wordMatchContainer = document.getElementById('wordMatchContainer');
  if (wordMatchContainer) wordMatchContainer.style.display = 'none';
  if (currentGameMode !== 'wordmatch') {
    if (typeof stopWordMatchVisualLoops === 'function') stopWordMatchVisualLoops();
    if (typeof stopWordMatchAutoReveal === 'function') stopWordMatchAutoReveal();
  }
  const wordPyramidContainer = document.getElementById('wordPyramidContainer');
  if (wordPyramidContainer) wordPyramidContainer.style.display = 'none';
  const sambungKataContainer = document.getElementById('sambungKataContainer');
  if (sambungKataContainer) sambungKataContainer.style.display = 'none';
  const antiwordleContainer = document.getElementById('antiwordleContainer');
  if (antiwordleContainer) antiwordleContainer.style.display = 'none';
  const absurdleContainer = document.getElementById('absurdleContainer');
  if (absurdleContainer) absurdleContainer.style.display = 'none';
  const xordleTargetBar = document.getElementById('xordleTargetBar');
  if (xordleTargetBar) xordleTargetBar.style.display = 'none';
  const warmleInfoBar = document.getElementById('warmleInfoBar');
  if (warmleInfoBar) warmleInfoBar.style.display = 'none';
  const shuntleInfoBar = document.getElementById('shuntleInfoBar');
  if (shuntleInfoBar) shuntleInfoBar.style.display = 'none';
  const symbleInfoBar = document.getElementById('symbleInfoBar');
  if (symbleInfoBar) symbleInfoBar.style.display = 'none';
  const fibbleInfoBar = document.getElementById('fibbleInfoBar');
  if (fibbleInfoBar) fibbleInfoBar.style.display = 'none';
  const wordclashContainer = document.getElementById('wordclashContainer');
  if (wordclashContainer) wordclashContainer.style.display = 'none';
  const pointrushContainer = document.getElementById('pointrushContainer');
  if (pointrushContainer) pointrushContainer.style.display = 'none';
  document.body.classList.toggle('mode-wordclash', currentGameMode === 'wordclash');
  if (currentGameMode !== 'wordclash' && typeof stopWordClashEngine === 'function') {
    stopWordClashEngine();
  }
  if (currentGameMode !== 'pointrush' && typeof stopPointRushTimers === 'function') {
    stopPointRushTimers();
  }
  if (currentGameMode !== 'wordmatch') {
    if (typeof stopWordMatchAutoReveal === 'function') stopWordMatchAutoReveal();
  }

  const colorFitLegend = document.getElementById('colorFitLegend');
  if (colorFitLegend) colorFitLegend.style.display = (currentGameMode === 'colorfit') ? 'flex' : 'none';
  if (boardObj && boardObj.parentElement) {
    if (currentGameMode === 'colorfit') {
      boardObj.parentElement.classList.add('colorfit-mode');
    } else {
      boardObj.parentElement.classList.remove('colorfit-mode');
    }
  }
  if (wordTangoInfoContainer) wordTangoInfoContainer.style.display = 'none';
  if (tangoPoolContainer) {
    tangoPoolContainer.style.display = 'none';
    const chips = document.getElementById('tangoPoolChips');
    if (currentGameMode !== 'wordtango' && chips) chips.innerHTML = '';
  }
  if (tangoGuessFeed) {
    tangoGuessFeed.style.display = 'none';
    if (currentGameMode !== 'wordtango') tangoGuessFeed.innerHTML = '';
  }
  if (currentGameMode !== 'wordtango') {
    if (typeof tangoGuessedWords !== 'undefined' && tangoGuessedWords.clear) tangoGuessedWords.clear();
  }
  if (wordGridInfoContainer) wordGridInfoContainer.style.display = 'none';
  if (wordGridContainer) wordGridContainer.style.display = 'none';
  if (boardObj) {
    boardObj.style.display = '';
    if (currentGameMode !== 'wordladder') {
      boardObj.classList.remove('wordladder-board');
    }
    if (currentGameMode !== 'wordtango') {
      boardObj.classList.remove('tango-board');
    }
  }

  // Synchronize active game card in settings panel
  const gameCards = document.querySelectorAll('.game-card');
  gameCards.forEach(card => {
    if (card.getAttribute('data-value') === currentGameMode) {
      card.classList.add('active');
    } else {
      card.classList.remove('active');
    }
  });

  if (currentGameMode === 'word500' || currentGameMode === 'wordfit' || currentGameMode === 'colorfit') {
    if (headerTitle) {
      if (currentGameMode === 'word500') {
        headerTitle.textContent = window.w500UseMastermind ? 'WORD PEGS' : 'WORD500';
      } else if (currentGameMode === 'colorfit') {
        headerTitle.textContent = 'COLOR FIT';
      } else {
        headerTitle.textContent = 'WORD FIT';
      }
    }
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none'; // replaced by sorted board
    if (switchBtn) {
      if (currentGameMode === 'word500') switchBtn.textContent = 'Switch to Word Fit';
      else if (currentGameMode === 'wordfit') switchBtn.textContent = 'Switch to Color Fit';
      else switchBtn.textContent = 'Switch to Word Fill';
    }
  } else if (currentGameMode === 'fillblanks') {
    if (headerTitle) headerTitle.textContent = 'WORD FILL';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (switchBtn) switchBtn.textContent = 'Switch to Word Tango';
  } else if (currentGameMode === 'wordtango') {
    if (headerTitle) headerTitle.textContent = 'WORD TANGO';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    // wordTangoInfoContainer stays hidden — header already shows mode name
    if (tangoPoolContainer) tangoPoolContainer.style.display = 'flex';
    if (tangoGuessFeed) tangoGuessFeed.style.display = 'flex';
    if (switchBtn) switchBtn.textContent = 'Switch to Word Grid';
  } else if (currentGameMode === 'wordgrid') {
    if (headerTitle) headerTitle.textContent = 'WORD GRID';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (wordGridInfoContainer) wordGridInfoContainer.style.display = '';
    if (wordGridContainer) wordGridContainer.style.display = 'grid';
    if (boardObj) {
      boardObj.style.display = 'none';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    if (switchBtn) switchBtn.textContent = 'Switch to Kotak Kata';
  } else if (currentGameMode === 'squareword') {
    if (headerTitle) headerTitle.textContent = 'KOTAK KATA 5×5';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (boardObj) {
      boardObj.style.display = 'none';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    if (squarewordBoardContainer) squarewordBoardContainer.style.display = 'flex';
    if (switchBtn) switchBtn.textContent = 'Switch to Word Ladder';
  } else if (currentGameMode === 'wordladder') {
    if (headerTitle) headerTitle.textContent = 'WORD LADDER';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (wordLadderInfoContainer) wordLadderInfoContainer.style.display = '';
    if (boardObj) boardObj.style.display = '';
    if (switchBtn) switchBtn.textContent = 'Switch to Betweenle';
  } else if (currentGameMode === 'betweenle') {
    if (headerTitle) headerTitle.textContent = 'BETWEENLE';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (boardObj) {
      boardObj.style.display = 'none';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    if (betweenleContainer) betweenleContainer.style.display = 'flex';
    if (switchBtn) switchBtn.textContent = 'Switch to Cascadle';
    if (!betweenleTopBound) {
      startBetweenleGame();
    } else {
      renderBetweenleUI();
    }
  } else if (currentGameMode === 'cascadle') {
    if (headerTitle) headerTitle.textContent = 'CASCADLE';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (boardObj) {
      boardObj.style.display = 'none';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    if (cascadleContainer) cascadleContainer.style.display = 'flex';
    if (switchBtn) switchBtn.textContent = 'Switch to Wander Words';
    if (!cascadleTargets || !cascadleTargets[3]) {
      startCascadleGame();
    } else {
      renderCascadleUI();
    }
  } else if (currentGameMode === 'wanderwords') {
    if (headerTitle) headerTitle.textContent = 'WANDER WORDS';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (boardObj) {
      boardObj.style.display = 'none';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    const wanderWordsContainer = document.getElementById('wanderWordsContainer');
    if (wanderWordsContainer) wanderWordsContainer.style.display = 'flex';
    if (switchBtn) switchBtn.textContent = 'Switch to Word Cluster';
    if (!wanderWordsCurrentPuzzle) {
      startWanderWordsGame();
    } else {
      renderWanderWordsUI();
    }
  } else if (currentGameMode === 'wordcluster') {
    if (headerTitle) headerTitle.textContent = 'WORD CLUSTER';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (boardObj) {
      boardObj.style.display = 'none';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    const wordClusterContainer = document.getElementById('wordClusterContainer');
    if (wordClusterContainer) wordClusterContainer.style.display = 'flex';
    if (switchBtn) switchBtn.textContent = 'Switch to Word Match';
    if (!wordClusterCurrentTopic) {
      startWordClusterGame();
    } else {
      renderWordClusterUI();
    }
  } else if (currentGameMode === 'wordmatch') {
    if (headerTitle) headerTitle.textContent = 'WORD MATCH';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (boardObj) {
      boardObj.style.display = 'none';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    const wordMatchContainer = document.getElementById('wordMatchContainer');
    if (wordMatchContainer) wordMatchContainer.style.display = 'flex';
    if (switchBtn) switchBtn.textContent = 'Switch to Word Pyramid';
    if (!wordMatchCurrentWord) {
      startWordMatchGame();
    } else {
      renderWordMatchUI();
      if (typeof startWordMatchVisualLoops === 'function') startWordMatchVisualLoops();
    }
  } else if (currentGameMode === 'wordpyramid') {
    if (headerTitle) headerTitle.textContent = 'WORD PYRAMID';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (boardObj) {
      boardObj.style.display = 'none';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    const wordPyramidContainer = document.getElementById('wordPyramidContainer');
    if (wordPyramidContainer) wordPyramidContainer.style.display = 'flex';
    if (switchBtn) switchBtn.textContent = 'Switch to Sambung Kata';
    if (!wordPyramidBaseWord) {
      startWordPyramidGame();
    } else {
      renderWordPyramidUI();
    }
  } else if (currentGameMode === 'sambungkata') {
    if (headerTitle) headerTitle.textContent = 'SAMBUNG KATA';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (boardObj) {
      boardObj.style.display = 'none';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    const sambungKataContainer = document.getElementById('sambungKataContainer');
    if (sambungKataContainer) sambungKataContainer.style.display = 'flex';
    if (switchBtn) switchBtn.textContent = 'Switch to Antiwordle';
    if (!sambungKataCurrentWord && sambungKataPhase === 'lobby') {
      initSambungKataGame();
    } else {
      renderSambungKataUI();
    }
  } else if (currentGameMode === 'antiwordle') {
    if (headerTitle) headerTitle.textContent = 'ANTIWORDLE';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (boardObj) {
      boardObj.style.display = 'none';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    const antiwordleContainer = document.getElementById('antiwordleContainer');
    if (antiwordleContainer) antiwordleContainer.style.display = 'flex';
    if (switchBtn) switchBtn.textContent = 'Switch to Absurdle';
    if (!antiwordleSecretWord) {
      startAntiwordleGame();
    } else {
      renderAntiwordleUI();
    }
  } else if (currentGameMode === 'absurdle') {
    if (headerTitle) headerTitle.textContent = 'ABSURDLE';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (boardObj) {
      boardObj.style.display = '';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    if (switchBtn) switchBtn.textContent = 'Switch to Xordle';
  } else if (currentGameMode === 'xordle') {
    if (headerTitle) headerTitle.textContent = 'XORDLE';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (boardObj) {
      boardObj.style.display = '';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    if (switchBtn) switchBtn.textContent = 'Switch to Warmle';
  } else if (currentGameMode === 'warmle') {
    if (headerTitle) headerTitle.textContent = 'WARMLE';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (warmleInfoBar) warmleInfoBar.style.display = 'flex';
    if (boardObj) {
      boardObj.style.display = '';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    if (switchBtn) switchBtn.textContent = 'Switch to Shuntle';
  } else if (currentGameMode === 'shuntle') {
    if (headerTitle) headerTitle.textContent = 'SHUNTLE';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (shuntleInfoBar) shuntleInfoBar.style.display = 'flex';
    if (boardObj) {
      boardObj.style.display = '';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    if (switchBtn) switchBtn.textContent = 'Switch to Symble';
  } else if (currentGameMode === 'symble') {
    if (headerTitle) headerTitle.textContent = 'SYMBLE';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (symbleInfoBar) symbleInfoBar.style.display = 'flex';
    if (boardObj) {
      boardObj.style.display = '';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    if (typeof updateSymbleInfoBarUI === 'function') updateSymbleInfoBarUI(false);
    if (switchBtn) switchBtn.textContent = 'Switch to Fibble';
  } else if (currentGameMode === 'fibble') {
    if (headerTitle) headerTitle.textContent = 'FIBBLE';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (fibbleInfoBar) fibbleInfoBar.style.display = 'flex';
    if (boardObj) {
      boardObj.style.display = '';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    if (typeof updateFibbleInfoBarUI === 'function') updateFibbleInfoBarUI();
    if (switchBtn) switchBtn.textContent = 'Switch to Word Clash';
  } else if (currentGameMode === 'wordclash') {
    if (headerTitle) headerTitle.textContent = 'WORD CLASH';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (boardObj) {
      boardObj.style.display = 'none';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    if (wordclashContainer) wordclashContainer.style.display = 'flex';
    if (switchBtn) switchBtn.textContent = 'Switch to Wordle';
    if (typeof syncWordClashSettingsUI === 'function') syncWordClashSettingsUI();
  } else if (currentGameMode === 'pointrush') {
    if (headerTitle) headerTitle.textContent = 'POINT RUSH';
    if (hintContainer) hintContainer.style.display = 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    if (boardObj) {
      boardObj.style.display = 'none';
      boardObj.innerHTML = '';
      boardObj.className = '';
    }
    if (pointrushContainer) pointrushContainer.style.display = 'flex';
    if (switchBtn) switchBtn.textContent = 'Switch to Wordle';
    if (typeof initPointRushGame === 'function') initPointRushGame(false);
  } else {
    if (headerTitle) headerTitle.textContent = 'WORDLE';
    if (hintContainer) hintContainer.style.display = isShowHintsDiscovered ? '' : 'none';
    if (bestGuessContainer) bestGuessContainer.style.display = 'none';
    const nextName = window.w500UseMastermind ? 'Word Pegs' : 'Word500';
    if (switchBtn) switchBtn.textContent = `Switch to ${nextName}`;
  }
  updateBoardScaleUI();
  updateNoRepeatBadgeUI();
  if (typeof syncVirtualKeyboardVisibility === 'function') {
    syncVirtualKeyboardVisibility();
  }
  if (typeof startInstructionRotation === 'function') {
    startInstructionRotation();
  }
  if (typeof renderFloatingLeaderboard === 'function' && (typeof window !== 'undefined' ? window.isFloatingLbVisible : isFloatingLbVisible)) {
    renderFloatingLeaderboard();
  }
}
