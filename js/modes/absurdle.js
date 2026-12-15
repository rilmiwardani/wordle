// ═════════════════════════════════════════════════════════════════════════════
// 🧠 ABSURDLE (ADVERSARIAL WORDLE) ENGINE - PURE NATIVE WORDLE BOARD
// ═════════════════════════════════════════════════════════════════════════════
const ABSURDLE_USED_STORAGE_KEY = 'absurdle_used_words_v1';
let absurdleCandidates = [];
let absurdleRound = 1;
let absurdleTurnCount = 0;
let absurdleUsedHistory = {};

(function loadAbsurdleUsedHistory() {
  try {
    const raw = localStorage.getItem(ABSURDLE_USED_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        absurdleUsedHistory = parsed;
      }
    }
  } catch (e) {}
})();

function getAbsurdleHistoryKey(wordLen) {
  const lang = (typeof lastLang !== 'undefined' && lastLang) ? String(lastLang) : 'id';
  const len = wordLen || WORD_LENGTH || 5;
  return `${lang}_${len}`;
}

function saveAbsurdleUsedHistory() {
  try {
    localStorage.setItem(ABSURDLE_USED_STORAGE_KEY, JSON.stringify(absurdleUsedHistory));
  } catch (e) {}
}

function recordAbsurdleUsedWord(word) {
  const clean = String(word || '').toUpperCase().trim().replace(/[^A-Z]/g, '');
  if (clean.length < 3 || clean.length > 8) return;
  const key = getAbsurdleHistoryKey(clean.length);
  if (!Array.isArray(absurdleUsedHistory[key])) absurdleUsedHistory[key] = [];
  const list = absurdleUsedHistory[key];
  const existingIdx = list.indexOf(clean);
  if (existingIdx !== -1) list.splice(existingIdx, 1);
  list.push(clean);
  saveAbsurdleUsedHistory();
}

function shuffleAbsurdleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function initAbsurdleCandidates() {
  let pool = [];
  if (allTargetWords && allTargetWords[WORD_LENGTH] && allTargetWords[WORD_LENGTH].length > 0) {
    pool = [...allTargetWords[WORD_LENGTH]];
  } else if (allValidWords && allValidWords[WORD_LENGTH] && allValidWords[WORD_LENGTH].length > 0) {
    pool = [...allValidWords[WORD_LENGTH]];
  } else {
    pool = ["LAMPU", "PINTU", "RUMAH", "KUCING", "KERETA", "BELAJAR", "BINTANG"].filter(w => w.length === WORD_LENGTH);
    if (pool.length === 0) pool = ["PINTU", "LAMPU", "RUMAH"];
  }
  const seen = new Set();
  const fullPool = [];
  for (let i = 0; i < pool.length; i++) {
    const w = String(pool[i] || '').toUpperCase().trim().replace(/[^A-Z]/g, '');
    if (w.length === WORD_LENGTH && !seen.has(w)) {
      seen.add(w);
      fullPool.push(w);
    }
  }

  const key = getAbsurdleHistoryKey(WORD_LENGTH);
  const usedList = Array.isArray(absurdleUsedHistory[key]) ? absurdleUsedHistory[key] : [];
  let usedSet = new Set(usedList);
  let freshPool = fullPool.filter(w => !usedSet.has(w));

  // Auto-reset history when remaining unused targets drop too low, keeping recent words on cooldown
  const minFreshFloor = Math.min(fullPool.length, Math.max(25, Math.floor(fullPool.length * 0.15)));
  if (freshPool.length < minFreshFloor && usedList.length > 0) {
    const keepRecentCount = Math.min(usedList.length, Math.min(15, Math.floor(fullPool.length * 0.1)));
    const recentOnly = keepRecentCount > 0 ? usedList.slice(-keepRecentCount) : [];
    absurdleUsedHistory[key] = recentOnly;
    saveAbsurdleUsedHistory();
    usedSet = new Set(recentOnly);
    freshPool = fullPool.filter(w => !usedSet.has(w));
    if (freshPool.length === 0) freshPool = fullPool.slice();
  }

  absurdleCandidates = shuffleAbsurdleArray(freshPool);
  absurdleTurnCount = 0;
  if (absurdleCandidates.length > 0) {
    currentWord = absurdleCandidates[0];
  }
}

function calcAbsurdlePatternScore(statuses) {
  let score = 0;
  for (let i = 0; i < statuses.length; i++) {
    if (statuses[i] === 'correct') score += 2;
    else if (statuses[i] === 'present') score += 1;
  }
  return score;
}

function pickAbsurdleBucket(candidates, guessWord, turnIndex) {
  const buckets = new Map();
  for (let i = 0; i < candidates.length; i++) {
    const candidate = candidates[i];
    const s = getWordleFeedback(guessWord, candidate);
    const key = s.join(',');
    let b = buckets.get(key);
    if (!b) {
      b = {
        key,
        statuses: s,
        score: calcAbsurdlePatternScore(s),
        isAllCorrect: s.every(st => st === 'correct'),
        words: []
      };
      buckets.set(key, b);
    }
    b.words.push(candidate);
  }
  const allBuckets = Array.from(buckets.values());
  if (allBuckets.length === 0) return null;

  const nonWinning = allBuckets.filter(b => !b.isAllCorrect);
  if (nonWinning.length === 0) return allBuckets[0];

  nonWinning.sort((a, b) => {
    if (b.words.length !== a.words.length) return b.words.length - a.words.length;
    return a.score - b.score;
  });

  // Soft adversarial on early turns while candidate pool is still large (> 60):
  // pick randomly among top 2-3 substantial non-winning buckets to prevent funneling to identical rare words.
  if (turnIndex < 2 && candidates.length > 60 && nonWinning.length > 1) {
    const topCount = nonWinning[0].words.length;
    const minBranchSize = Math.max(12, Math.floor(topCount * 0.25));
    const softPool = nonWinning.slice(0, 3).filter(b => b.words.length >= minBranchSize);
    if (softPool.length > 1) {
      return softPool[Math.floor(Math.random() * softPool.length)];
    }
  }

  // Strict adversarial with uniform random tie-breaker when count and score tie
  const bestCount = nonWinning[0].words.length;
  const bestScore = nonWinning[0].score;
  const tiedBest = nonWinning.filter(b => b.words.length === bestCount && b.score === bestScore);
  return tiedBest[Math.floor(Math.random() * tiedBest.length)];
}

function startAbsurdleGame() {
  if (currentGameMode !== 'absurdle') return;

  // Simpan kata target ronde sebelumnya sebelum menentukan WORD_LENGTH baru
  if (currentWord && currentWord.length >= 3 && currentWord.length <= 8) {
    lastRoundTargetWord = currentWord;
    if ((guesses && guesses.length > 0) || isGameOver) {
      recordAbsurdleUsedWord(currentWord);
    }
  }

  WORD_LENGTH = pickNextAllowedWordLength('absurdle', [3, 4, 5, 6, 7, 8], [5]);
  document.documentElement.style.setProperty('--word-length', WORD_LENGTH);
  updateBoardScaleUI();

  if (wordsLoaded) {
    TARGET_WORDS = allTargetWords[WORD_LENGTH] || [];
    VALID_WORDS = allValidWords[WORD_LENGTH] || [];
    availableWords = allAvailableWords[WORD_LENGTH] || [];
  } else {
    TARGET_WORDS = [];
    VALID_WORDS = [];
    availableWords = [];
  }
  syncValidWordsSet();

  initAbsurdleCandidates();

  guesses = [];
  guessQueue = [];
  discoveredLetters = Array(WORD_LENGTH).fill(null);
  bestGuess = null;
  userGuessDedup = new Set();
  isGameOver = false;
  isProcessing = false;
  isWaitingForLikes = false;

  const roundNumberEl = document.getElementById('roundNumber');
  if (roundNumberEl) roundNumberEl.textContent = round;

  currentLikes = 0;
  const winAvatar = document.getElementById('winAvatar');
  if (winAvatar) winAvatar.src = DEFAULT_VIEWER_AVATAR;
  const likeProgress = document.getElementById('likeProgressContainer');
  if (likeProgress) likeProgress.style.display = 'none';
  updateLikeProgressBar();

  if (isDynamicBg) {
    currentBg = currentBg === 'nature' ? 'city' : 'nature';
    applyDynamicBg();
  }

  initBoard();
  startInstructionRotation();

  console.log(`[Absurdle] Round ${round} started with ${absurdleCandidates.length} candidate words (${WORD_LENGTH} letters)`);
  showToast(`Absurdle Round ${round} Dimulai! Taklukkan AI yang terus berubah!`, 2000);
  if (window.playHostAudio) playHostAudio('start');

  // ─── Auto-Starter Logic untuk Absurdle (Adaptif Sesuai Setting Host) ───
  const hostAutoStarterWinner = localStorage.getItem('wordle_autoStarterWinner') !== 'false';
  const hostAutoStarterTarget = localStorage.getItem('wordle_autoStarter') === 'true';

  if (hostAutoStarterWinner || hostAutoStarterTarget) {
    let starterWord = null;
    let starterUserData = null;
    let starterToastMsg = null;

    const getWinnerEffectiveAvatar = (winner) => {
      if (!winner) return DEFAULT_VIEWER_AVATAR;
      const direct = winner.profilePictureUrl || winner.userAvatar || winner.avatar;
      if (direct && direct !== 'assets/bg_nature.png') return direct;
      const name = (winner.nickname || winner.userName || winner.uniqueId || winner.userId || '').replace(/^@+/, '');
      if (name && typeof getUserAvatar === 'function') {
        const cached = getUserAvatar(name);
        if (cached && cached !== 'assets/bg_nature.png') return cached;
      }
      return direct || DEFAULT_VIEWER_AVATAR;
    };

    const winnerDispName = (lastRoundWinner && (lastRoundWinner.nickname || lastRoundWinner.userName || lastRoundWinner.uniqueId || 'Juara Sblm')).replace(/^@+/, '');
    const winnerAvatar = getWinnerEffectiveAvatar(lastRoundWinner);
    const winnerUid = (lastRoundWinner && (lastRoundWinner.uniqueId || lastRoundWinner.userId)) || 'winner';

    // 1. Coba Nickname Pemenang (jika toggle winner aktif & panjangnya cocok dengan WORD_LENGTH baru)
    if (hostAutoStarterWinner && lastRoundWinner) {
      const winnerWord = parseWinnerNicknameForStarter(lastRoundWinner);
      if (winnerWord && winnerWord.length === WORD_LENGTH) {
        starterWord = winnerWord;
        starterUserData = {
          nickname: winnerDispName,
          uniqueId: winnerUid,
          profilePictureUrl: winnerAvatar,
          isStarter: true
        };
        starterToastMsg = `Starting Word: "${starterWord}" (${winnerDispName} • ${WORD_LENGTH} Huruf)`;
      }
    }

    // 2. Coba Target Ronde Terakhir (jika belum ada starterWord dan panjang target sebelumnya cocok persis)
    if (!starterWord && lastRoundTargetWord && lastRoundTargetWord.length === WORD_LENGTH) {
      starterWord = lastRoundTargetWord;
      starterUserData = {
        nickname: lastRoundWinner ? winnerDispName : 'TARGET SBLM',
        uniqueId: lastRoundWinner ? winnerUid : 'system',
        profilePictureUrl: lastRoundWinner ? winnerAvatar : DEFAULT_VIEWER_AVATAR,
        isStarter: true
      };
      starterToastMsg = lastRoundWinner
        ? `Starting Word: "${starterWord}" (Kata Juara @${winnerDispName} • ${WORD_LENGTH} Huruf)`
        : `Starting Word: "${starterWord}" (Target Sebelumnya • ${WORD_LENGTH} Huruf)`;
    }

    // 3. Fallback Mix Length / Ronde 1: Ambil kata acak dari kamus yang sesuai panjang WORD_LENGTH baru
    if (!starterWord) {
      const wordPool = (VALID_WORDS && VALID_WORDS.length > 0) ? VALID_WORDS : (TARGET_WORDS || []);
      if (wordPool.length > 0) {
        const matchingWords = wordPool.filter(w => w.length === WORD_LENGTH);
        if (matchingWords.length > 0) {
          starterWord = matchingWords[Math.floor(Math.random() * matchingWords.length)];
        } else {
          starterWord = wordPool[Math.floor(Math.random() * wordPool.length)];
        }
      }
      if (starterWord) {
        starterUserData = {
          nickname: 'SISTEM',
          uniqueId: 'system',
          profilePictureUrl: DEFAULT_VIEWER_AVATAR,
          isStarter: true
        };
        starterToastMsg = `Starting Word: "${starterWord}" (Kata Pembuka • ${WORD_LENGTH} Huruf)`;
      }
    }

    // Masukkan ke antrean tebakan jika starterWord ditemukan
    if (starterWord) {
      guessQueue.push({
        guessWord: starterWord,
        userData: starterUserData || { nickname: 'SISTEM', uniqueId: 'system', isStarter: true }
      });
      setTimeout(processQueue, 350);
      if (starterToastMsg) {
        setTimeout(() => showToast(starterToastMsg, 3000), 400);
      }
    }
  }
}

// Window Global Exports
window.startAbsurdleGame = startAbsurdleGame;
window.initAbsurdleCandidates = initAbsurdleCandidates;
window.calcAbsurdlePatternScore = calcAbsurdlePatternScore;
window.pickAbsurdleBucket = pickAbsurdleBucket;
window.recordAbsurdleUsedWord = recordAbsurdleUsedWord;
