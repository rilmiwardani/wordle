// ═════════════════════════════════════════════════════════════════════════════
// 🔀 XORDLE (2 KATA RAHASIA TANPA HURUF SAMA DALAM 1 PAPAN)
// ═════════════════════════════════════════════════════════════════════════════
let xordleTargets = ['', ''];
let xordleSolved = [false, false];
let xordleSolvers = [null, null];
let xordleRound = 1;
let xordleUsedWords = new Set();

function pickXordleDisjointPair(len) {
  let poolsToTry = [];
  if (allTargetWords && allTargetWords[len] && allTargetWords[len].length > 5) {
    poolsToTry.push([...allTargetWords[len]]);
  }
  if (allValidWords && allValidWords[len] && allValidWords[len].length > 5) {
    poolsToTry.push([...allValidWords[len]]);
  }
  if (poolsToTry.length === 0) {
    poolsToTry.push(['AIR', 'TOP', 'MEJA', 'KOPI', 'KASUR', 'BINTI', 'BINTANG', 'SEKOLAH', 'KOMPUTER'].filter(w => w.length === len));
  }

  for (const rawPool of poolsToTry) {
    let cleanPool = rawPool
      .map(w => String(w).toUpperCase().trim().replace(/[^A-Z]/g, ''))
      .filter(w => w.length === len);

    if (isNoRepeatMode) {
      const isoPool = cleanPool.filter(w => new Set(w).size === w.length);
      if (isoPool.length >= 2) cleanPool = isoPool;
    }

    // Filter kata yang belum pernah dipakai di sesi ini
    let unusedPool = cleanPool.filter(w => !xordleUsedWords.has(w));
    if (unusedPool.length < 10) {
      // Jika hampir habis seluruh kamus untuk panjang ini, reset riwayat panjang tersebut
      for (const w of Array.from(xordleUsedWords)) {
        if (w.length === len) xordleUsedWords.delete(w);
      }
      unusedPool = cleanPool;
    }

    // Acak urutan unusedPool (Fisher-Yates) agar tidak ada kata berulang
    const shuffled = [...unusedPool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }

    const maxAttempts = Math.min(shuffled.length, 250);
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const w1 = shuffled[attempt];
      const chars1 = new Set(w1.split(''));
      const disjointCandidates = shuffled.filter(w2 => w2 !== w1 && ![...w2].some(c => chars1.has(c)));
      if (disjointCandidates.length > 0) {
        const w2 = disjointCandidates[Math.floor(Math.random() * disjointCandidates.length)];
        xordleUsedWords.add(w1);
        xordleUsedWords.add(w2);
        if (allAvailableWords && Array.isArray(allAvailableWords[len])) {
          allAvailableWords[len] = allAvailableWords[len].filter(w => w !== w1 && w !== w2);
        }
        return [w1, w2];
      }
    }
  }

  const fallbacks = {
    3: ['AIR', 'TOP'],
    4: ['MEJA', 'KOPI'],
    5: ['KASUR', 'BINTI'],
    6: ['PISANG', 'TEMBOK'],
    7: ['BINTANG', 'KELOMPO'],
    8: ['KOMPUTER', 'SANDIWAL']
  };
  return fallbacks[len] || ['KASUR', 'BINTI'];
}

function evaluateXordleStatuses(guessWord, activeTargets, respectNoYellow = true) {
  const len = guessWord.length;
  const statuses = Array(len).fill('absent');
  if (!activeTargets || activeTargets.length === 0) {
    return { statuses, correctCount: 0, presentCount: 0 };
  }

  const targetArrays = activeTargets.map(w => w.split(''));
  const guessChars = guessWord.split('');
  const hideYellow = respectNoYellow && (typeof isNoYellowMode !== 'undefined' && !!isNoYellowMode);

  let correctCount = 0;
  let presentCount = 0;

  for (let i = 0; i < len; i++) {
    for (let t = 0; t < targetArrays.length; t++) {
      if (guessChars[i] !== null && targetArrays[t][i] === guessChars[i]) {
        statuses[i] = 'correct';
        targetArrays[t][i] = null;
        guessChars[i] = null;
        correctCount++;
        break;
      }
    }
  }

  for (let i = 0; i < len; i++) {
    if (guessChars[i] === null) continue;
    for (let t = 0; t < targetArrays.length; t++) {
      const foundIdx = targetArrays[t].indexOf(guessChars[i]);
      if (foundIdx !== -1) {
        if (!hideYellow) {
          statuses[i] = 'present';
        }
        targetArrays[t][foundIdx] = null;
        guessChars[i] = null;
        presentCount++;
        break;
      }
    }
  }

  return { statuses, correctCount, presentCount };
}

function evaluateXordleGuess(guessWord) {
  const activeTargets = [];
  if (!xordleSolved[0] && xordleTargets[0]) activeTargets.push(xordleTargets[0]);
  if (!xordleSolved[1] && xordleTargets[1]) activeTargets.push(xordleTargets[1]);
  return evaluateXordleStatuses(guessWord, activeTargets, true);
}

// Validasi Hard Mode & Ultra Hard khusus Xordle (2 kata rahasia tanpa huruf sama):
// - Fase 0/2 (2 kata aktif): tidak memaksa gabung hijau/kuning dari 2 kata berbeda agar anti soft-lock;
//   Hard Mode melarang huruf abu-abu murni & mengunci kolom yang sudah punya 2 huruf hijau berbeda;
//   Ultra Hard menambahkan larangan posisi kuning/abu-abu yang sama & batas maksimal huruf duplikat.
// - Fase 1/2 (sisa 1 kata): melarang seluruh huruf milik Kata 1 + aturan Hard/Ultra Hard penuh pada Kata 2.
function validateXordleHardMode(guessWord, pastGuesses) {
  if (typeof hardModeState === 'undefined' || hardModeState === 'off') return { valid: true };
  if (!Array.isArray(pastGuesses) || pastGuesses.length === 0) return { valid: true };

  const guess = String(guessWord || '').toUpperCase();
  const len = guess.length;
  if (!len) return { valid: true };

  const activeIndices = [];
  const solvedIndices = [];
  for (let idx = 0; idx < 2; idx++) {
    if (xordleSolved[idx] && xordleTargets[idx]) solvedIndices.push(idx);
    else if (!xordleSolved[idx] && xordleTargets[idx]) activeIndices.push(idx);
  }
  if (activeIndices.length === 0) return { valid: true };

  const isUltra = (hardModeState === 'ultra');
  const noYellow = (typeof isNoYellowMode !== 'undefined' && !!isNoYellowMode);
  const isEn = (typeof lastLang !== 'undefined' && lastLang === 'en');
  const validPast = pastGuesses
    .map(w => String(w || '').toUpperCase())
    .filter(w => w.length === len);
  if (validPast.length === 0) return { valid: true };

  // ── FASE 0/2: Kedua kata rahasia masih aktif ──
  if (activeIndices.length === 2) {
    const bothTargets = [xordleTargets[activeIndices[0]], xordleTargets[activeIndices[1]]];
    const greensAtPos = Array.from({ length: len }, () => new Map());

    for (const past of validPast) {
      const { statuses } = evaluateXordleStatuses(past, bothTargets, true);

      // Catat huruf hijau per kolom; jika 1 kolom sudah punya 2 huruf hijau berbeda, kedua target di kolom itu sudah pasti
      for (let i = 0; i < len; i++) {
        if (statuses[i] === 'correct' && !greensAtPos[i].has(past[i])) {
          greensAtPos[i].set(past[i], past);
        }
      }

      // Hitung huruf abu-abu murni & batas duplikat (hanya valid saat mode kuning aktif)
      const completelyGray = new Set();
      const maxAllowedByChar = {};
      if (!noYellow) {
        for (let i = 0; i < len; i++) {
          if (statuses[i] === 'absent') {
            let positiveCount = 0;
            for (let j = 0; j < len; j++) {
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
      }

      // Hard & Ultra Hard: huruf abu-abu murni pasti tidak ada di kedua kata
      if (!noYellow) {
        for (let i = 0; i < len; i++) {
          if (completelyGray.has(guess[i])) {
            return {
              valid: false,
              msg: isEn
                ? `Letter "${guess[i]}" (gray) is not in either word`
                : `Huruf "${guess[i]}" (abu-abu) tidak ada di kedua kata`,
              conflictWord: past
            };
          }
        }
      }

      // Ultra Hard: posisi kuning/abu-abu terlarang & batas jumlah huruf ganda
      if (isUltra) {
        for (let i = 0; i < len; i++) {
          if (!noYellow && statuses[i] === 'present' && guess[i] === past[i]) {
            return {
              valid: false,
              msg: isEn
                ? `Yellow "${past[i]}" at spot ${i + 1} must move to another position`
                : `Huruf "${past[i]}" kuning di posisi ke-${i + 1}, harus dipindah ke posisi lain!`,
              conflictWord: past
            };
          }
          if (statuses[i] === 'absent' && guess[i] === past[i]) {
            return {
              valid: false,
              msg: isEn
                ? `Gray "${past[i]}" at spot ${i + 1} cannot stay in that position`
                : `Huruf "${past[i]}" abu-abu di posisi ke-${i + 1}, tidak boleh di posisi itu lagi!`,
              conflictWord: past
            };
          }
        }

        if (!noYellow) {
          for (const ch in maxAllowedByChar) {
            const maxCnt = maxAllowedByChar[ch];
            let guessCnt = 0;
            for (let i = 0; i < len; i++) {
              if (guess[i] === ch) guessCnt++;
            }
            if (guessCnt > maxCnt) {
              return {
                valid: false,
                msg: isEn
                  ? `Letter "${ch}" max ${maxCnt}x (extra "${ch}" in "${past}" is gray)`
                  : `Huruf "${ch}" maksimal hanya ${maxCnt}x (huruf "${ch}" lainnya di "${past}" sudah abu-abu)!`,
                conflictWord: past
              };
            }
          }
        }
      }
    }

    // Hard & Ultra Hard: jika suatu kolom sudah punya 2 huruf hijau berbeda, kolom itu terkunci ke 2 huruf tersebut
    for (let i = 0; i < len; i++) {
      if (greensAtPos[i].size >= 2 && !greensAtPos[i].has(guess[i])) {
        const allowed = Array.from(greensAtPos[i].keys());
        const conflictWord = greensAtPos[i].get(allowed[allowed.length - 1]);
        return {
          valid: false,
          msg: isEn
            ? `Position ${i + 1} is locked to "${allowed[0]}" or "${allowed[1]}"`
            : `Huruf ke-${i + 1} sudah terkunci "${allowed[0]}" atau "${allowed[1]}"`,
          conflictWord
        };
      }
    }

    return { valid: true };
  }

  // ── FASE 1/2: 1 kata sudah terpecahkan, tinggal 1 kata rahasia ──
  const solvedWord = String(xordleTargets[solvedIndices[0]] || '').toUpperCase();
  const remainingTarget = String(xordleTargets[activeIndices[0]] || '').toUpperCase();
  const isDisjoint = ![...solvedWord].some(ch => remainingTarget.includes(ch));

  // Hard & Ultra Hard: huruf milik Kata 1 dilarang keras muncul di Kata 2 (sifat disjoint Xordle)
  if (isDisjoint && solvedWord) {
    const solvedChars = new Set(solvedWord.split(''));
    for (let i = 0; i < len; i++) {
      if (solvedChars.has(guess[i])) {
        return {
          valid: false,
          msg: isEn
            ? `Letter "${guess[i]}" is already in Word 1 ("${solvedWord}"), cannot be in Word 2`
            : `Huruf "${guess[i]}" sudah dipakai di Kata 1 ("${solvedWord}"), tidak boleh ada di Kata 2!`,
          conflictWord: solvedWord
        };
      }
    }
  }

  // Validasi Hard / Ultra Hard penuh terhadap petunjuk milik Kata 2
  for (const past of validPast) {
    if (past === solvedWord) continue;
    const { statuses } = evaluateXordleStatuses(past, [remainingTarget], true);

    const completelyGray = new Set();
    const maxAllowedByChar = {};
    if (!noYellow) {
      for (let i = 0; i < len; i++) {
        if (statuses[i] === 'absent') {
          let positiveCount = 0;
          for (let j = 0; j < len; j++) {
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
    }

    // Hard & Ultra Hard: larang huruf abu-abu murni
    if (!noYellow) {
      for (let i = 0; i < len; i++) {
        if (completelyGray.has(guess[i])) {
          return {
            valid: false,
            msg: isEn
              ? `Letter "${guess[i]}" (gray) cannot be used again`
              : `Huruf "${guess[i]}" (abu-abu) tidak boleh digunakan lagi`,
            conflictWord: past
          };
        }
      }
    }

    // Ultra Hard: posisi kuning/abu-abu terlarang & batas jumlah huruf ganda
    if (isUltra) {
      for (let i = 0; i < len; i++) {
        if (!noYellow && statuses[i] === 'present' && guess[i] === past[i]) {
          return {
            valid: false,
            msg: isEn
              ? `Yellow "${past[i]}" at spot ${i + 1} must move to another position`
              : `Huruf "${past[i]}" kuning di posisi ke-${i + 1}, harus dipindah ke posisi lain!`,
            conflictWord: past
          };
        }
        if (statuses[i] === 'absent' && guess[i] === past[i]) {
          return {
            valid: false,
            msg: isEn
              ? `Gray "${past[i]}" at spot ${i + 1} cannot stay in that position`
              : `Huruf "${past[i]}" abu-abu di posisi ke-${i + 1}, tidak boleh di posisi itu lagi!`,
            conflictWord: past
          };
        }
      }

      if (!noYellow) {
        for (const ch in maxAllowedByChar) {
          const maxCnt = maxAllowedByChar[ch];
          let guessCnt = 0;
          for (let i = 0; i < len; i++) {
            if (guess[i] === ch) guessCnt++;
          }
          if (guessCnt > maxCnt) {
            return {
              valid: false,
              msg: isEn
                ? `Letter "${ch}" max ${maxCnt}x (extra "${ch}" in "${past}" is gray)`
                : `Huruf "${ch}" maksimal hanya ${maxCnt}x (huruf "${ch}" lainnya di "${past}" sudah abu-abu)!`,
              conflictWord: past
            };
          }
        }
      }
    }

    // Hard & Ultra Hard: wajib kunci huruf hijau Kata 2 di posisi tepat
    const requiredPositiveCount = {};
    for (let i = 0; i < len; i++) {
      if (statuses[i] === 'correct' || statuses[i] === 'present') {
        requiredPositiveCount[past[i]] = (requiredPositiveCount[past[i]] || 0) + 1;
      }
    }

    const newG = guess.split('');
    for (let i = 0; i < len; i++) {
      if (statuses[i] === 'correct') {
        if (newG[i] !== past[i]) {
          return {
            valid: false,
            msg: isEn
              ? `Position ${i + 1} must be "${past[i]}"`
              : `Huruf ke-${i + 1} harus "${past[i]}"`,
            conflictWord: past
          };
        }
        newG[i] = null;
      }
    }

    // Hard & Ultra Hard: wajib pakai huruf kuning Kata 2 (saat mode kuning aktif)
    if (!noYellow) {
      for (let i = 0; i < len; i++) {
        if (statuses[i] === 'present') {
          const idx = newG.indexOf(past[i]);
          if (idx === -1) {
            const reqCnt = requiredPositiveCount[past[i]] || 1;
            const errMsg = isEn
              ? (reqCnt > 1 ? `Must include at least ${reqCnt} "${past[i]}" (from "${past}")` : `Must contain letter "${past[i]}"`)
              : (reqCnt > 1 ? `Harus mengandung minimal ${reqCnt} huruf "${past[i]}" (dari petunjuk "${past}")` : `Harus mengandung huruf "${past[i]}"`);
            return { valid: false, msg: errMsg, conflictWord: past };
          }
          newG[idx] = null;
        }
      }
    }
  }

  return { valid: true };
}

function updateXordleTargetBarUI() {
  // Pinned row mode active directly on #board
}

function startXordleGame() {
  if (currentGameMode !== 'xordle') return;

  // Snapshot target & solver masing-masing kata sebelum reset ronde agar avatar tidak tertukar!
  const prevTarget0 = xordleTargets[0] || '';
  const prevTarget1 = xordleTargets[1] || '';
  const prevSolver0 = xordleSolvers[0] || null;
  const prevSolver1 = xordleSolvers[1] || null;
  let prevTargetWord = '';
  let prevTargetSolver = null;
  if (prevTarget1 && prevSolver1) {
    prevTargetWord = prevTarget1;
    prevTargetSolver = prevSolver1;
  } else if (prevTarget0 && prevSolver0) {
    prevTargetWord = prevTarget0;
    prevTargetSolver = prevSolver0;
  } else if (prevTarget1 || prevTarget0) {
    prevTargetWord = prevTarget1 || prevTarget0;
    prevTargetSolver = prevTarget1 ? prevSolver1 : prevSolver0;
  }
  if (prevTargetWord) {
    lastRoundTargetWord = prevTargetWord;
  }

  WORD_LENGTH = pickNextAllowedWordLength('xordle', [3, 4, 5, 6, 7, 8], [5]);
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

  xordleTargets = pickXordleDisjointPair(WORD_LENGTH);
  xordleSolved = [false, false];
  xordleSolvers = [null, null];
  currentWord = xordleTargets[0];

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

  console.log(`[Xordle] Round ${round} started: ${xordleTargets[0]} & ${xordleTargets[1]} (${WORD_LENGTH} letters)`);
  showToast(`Xordle Round ${round} Dimulai! Temukan 2 kata tanpa huruf sama!`, 2400);
  if (window.playHostAudio) playHostAudio('start');

  // ─── Auto-Starter Logic untuk Xordle (Adaptif Sesuai Setting Host) ───
  if (isAutoStarterWinnerNickname || isAutoStarterPreviousTarget) {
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

    const isNotXordleTarget = (w) => w && w !== xordleTargets[0] && w !== xordleTargets[1];

    if (isAutoStarterWinnerNickname && lastRoundWinner) {
      const winnerWord = parseWinnerNicknameForStarter(lastRoundWinner);
      if (winnerWord && winnerWord.length === WORD_LENGTH && isNotXordleTarget(winnerWord)) {
        starterWord = winnerWord;
        starterUserData = { nickname: winnerDispName, uniqueId: winnerUid, profilePictureUrl: winnerAvatar, isStarter: true };
        starterToastMsg = `Starting Word: "${starterWord}" (${winnerDispName} • ${WORD_LENGTH} Huruf)`;
      }
    }

    const cleanPrevTarget = (prevTargetWord || lastRoundTargetWord || '').split('+')[0].trim();
    if (!starterWord && isAutoStarterPreviousTarget && cleanPrevTarget && cleanPrevTarget.length === WORD_LENGTH && isNotXordleTarget(cleanPrevTarget)) {
      starterWord = cleanPrevTarget;
      const solverSrc = prevTargetSolver || (prevTargetWord ? null : lastRoundWinner);
      const solverDispName = solverSrc
        ? (solverSrc.nickname || solverSrc.userName || solverSrc.uniqueId || 'Juara Sblm').replace(/^@+/, '')
        : 'TARGET SBLM';
      const solverAvatar = solverSrc ? getWinnerEffectiveAvatar(solverSrc) : DEFAULT_VIEWER_AVATAR;
      const solverUid = solverSrc ? (solverSrc.uniqueId || solverSrc.userId || 'winner') : 'system';
      starterUserData = {
        nickname: solverDispName,
        uniqueId: solverUid,
        profilePictureUrl: solverAvatar,
        isStarter: true
      };
      starterToastMsg = solverSrc
        ? `Starting Word: "${starterWord}" (Kata Juara @${solverDispName} • ${WORD_LENGTH} Huruf)`
        : `Starting Word: "${starterWord}" (Target Sebelumnya • ${WORD_LENGTH} Huruf)`;
    }

    if (!starterWord && isAutoStarterPreviousTarget) {
      const wordPool = (VALID_WORDS && VALID_WORDS.length > 0) ? VALID_WORDS : (TARGET_WORDS || []);
      if (wordPool.length > 0) {
        const matchingWords = wordPool.filter(w => w.length === WORD_LENGTH && isNotXordleTarget(w));
        if (matchingWords.length > 0) {
          starterWord = matchingWords[Math.floor(Math.random() * matchingWords.length)];
        }
      }
      if (starterWord) {
        starterUserData = {
          nickname: lastRoundWinner ? winnerDispName : 'SISTEM',
          uniqueId: lastRoundWinner ? winnerUid : 'system',
          profilePictureUrl: lastRoundWinner ? winnerAvatar : DEFAULT_VIEWER_AVATAR,
          isStarter: true
        };
      }
    }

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

window.startXordleGame = startXordleGame;
window.evaluateXordleStatuses = evaluateXordleStatuses;
window.evaluateXordleGuess = evaluateXordleGuess;
window.validateXordleHardMode = validateXordleHardMode;
window.updateXordleTargetBarUI = updateXordleTargetBarUI;
