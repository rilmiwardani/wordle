// ═════════════════════════════════════════════════════════════════════════════
// ↔️ SHUNTLE (KATA RAHASIA 4–7 HURUF BERGESER DI PAPAN 7 KOTAK + AUTO-SHUNT)
// ═════════════════════════════════════════════════════════════════════════════
let shuntleSecretWord = '';
let shuntleOffset = 0;
let shuntleDiscoveredCols = Array(7).fill(null);
let shuntleRowHistory = [];
let shuntlePaddedGuesses = [];
let shuntleRound = 1;
let shuntleUsedWords = new Set();

function pickShuntleTarget() {
  const targetLen = pickNextAllowedWordLength('shuntle', [4, 5, 6, 7], [5]);
  let pool = [];
  if (allTargetWords && allTargetWords[targetLen] && allTargetWords[targetLen].length > 0) {
    pool = [...allTargetWords[targetLen]];
  } else if (allValidWords && allValidWords[targetLen] && allValidWords[targetLen].length > 0) {
    pool = [...allValidWords[targetLen]];
  } else {
    pool = ['MEJA', 'RUMAH', 'PISANG', 'BELAJAR'].filter(w => w.length === targetLen);
  }

  let cleanPool = pool
    .map(w => String(w).toUpperCase().trim().replace(/[^A-Z]/g, ''))
    .filter(w => w.length === targetLen);

  if (isNoRepeatMode) {
    const iso = cleanPool.filter(w => new Set(w).size === w.length);
    if (iso.length > 0) cleanPool = iso;
  }

  let unusedPool = cleanPool.filter(w => !shuntleUsedWords.has(w));
  if (unusedPool.length === 0) {
    for (const w of Array.from(shuntleUsedWords)) {
      if (w.length === targetLen) shuntleUsedWords.delete(w);
    }
    unusedPool = cleanPool;
  }

  const secret = unusedPool.length > 0
    ? unusedPool[Math.floor(Math.random() * unusedPool.length)]
    : 'RUMAH';

  shuntleUsedWords.add(secret);
  if (allAvailableWords && Array.isArray(allAvailableWords[targetLen])) {
    allAvailableWords[targetLen] = allAvailableWords[targetLen].filter(w => w !== secret);
  }

  const maxOffset = Math.max(0, 7 - secret.length);
  const offset = maxOffset > 0 ? Math.floor(Math.random() * (maxOffset + 1)) : 0;

  return { secret, offset };
}

function updateShuntleNextRowHints() {
  if (currentGameMode !== 'shuntle' || !board) return;
  const rows = Array.from(board.querySelectorAll('.board-row'));
  rows.forEach(r => {
    r.querySelectorAll('.tile').forEach(t => {
      t.classList.remove('shuntle-space-correct', 'shuntle-space-elsewhere', 'shuntle-space-absent');
    });
  });

  if (isGameOver || shuntleRowHistory.length === 0) return;

  // Find first empty placeholder row below guessed rows
  const emptyRow = rows.find(r => {
    const av = r.querySelector('.guesser-avatar');
    return !av || !av.classList.contains('show');
  });
  if (!emptyRow) return;

  // Check if space ' ' is globally absent (a row had spaces and all of them were 'absent')
  let spaceGloballyAbsent = false;
  for (const histRow of shuntleRowHistory) {
    const spaceCells = histRow.filter(c => c.letter === ' ');
    if (spaceCells.length > 0 && spaceCells.every(c => c.status === 'absent')) {
      spaceGloballyAbsent = true;
      break;
    }
  }

  const tiles = emptyRow.querySelectorAll('.tile');
  for (let col = 0; col < 7; col++) {
    const tile = tiles[col];
    if (!tile) continue;
    let known = null;
    if (spaceGloballyAbsent) {
      known = 'absent';
    } else {
      for (const histRow of shuntleRowHistory) {
        const cell = histRow[col];
        if (!cell || cell.letter !== ' ') continue;
        if (cell.status === 'absent') {
          known = 'absent';
        } else if (cell.status === 'correct' && known !== 'absent') {
          known = 'correct';
        } else if (cell.status === 'present' && known === null) {
          known = 'present';
        }
      }
    }
    if (known === 'correct') tile.classList.add('shuntle-space-correct');
    else if (known === 'present') tile.classList.add('shuntle-space-elsewhere');
    else if (known === 'absent') tile.classList.add('shuntle-space-absent');
  }
}

function startShuntleGame() {
  if (currentGameMode !== 'shuntle') return;

  if (shuntleSecretWord) {
    lastRoundTargetWord = shuntleSecretWord;
  }

  WORD_LENGTH = 7;
  document.documentElement.style.setProperty('--word-length', 7);
  updateBoardScaleUI();

  if (wordsLoaded) {
    TARGET_WORDS = allTargetWords[7] || [];
    VALID_WORDS = allValidWords[7] || [];
    availableWords = allAvailableWords[7] || [];
  }
  syncValidWordsSet();

  const picked = pickShuntleTarget();
  shuntleSecretWord = picked.secret;
  shuntleOffset = picked.offset;
  shuntleDiscoveredCols = Array(7).fill(null);
  shuntleRowHistory = [];
  shuntlePaddedGuesses = [];
  currentWord = shuntleSecretWord;

  guesses = [];
  guessQueue = [];
  discoveredLetters = Array(7).fill(null);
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

  console.log(`[Shuntle] Round ${round} started: "${shuntleSecretWord}" (${shuntleSecretWord.length} letters, offset ${shuntleOffset})`);
  showToast(`Shuntle Round ${round} Dimulai! Tebak kata 4–7 huruf di papan 7 kotak!`, 2400);
  if (window.playHostAudio) playHostAudio('start');

  // ─── Auto-Starter Logic untuk Shuntle (Mendukung Kata 4–7 Huruf dari Ronde Sebelumnya) ───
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

    if (isAutoStarterWinnerNickname && lastRoundWinner) {
      const winnerWord = parseWinnerNicknameForStarter(lastRoundWinner);
      if (winnerWord && winnerWord.length >= 4 && winnerWord.length <= 7 && winnerWord !== shuntleSecretWord) {
        starterWord = winnerWord;
        starterUserData = { nickname: winnerDispName, uniqueId: winnerUid, profilePictureUrl: winnerAvatar, isStarter: true };
        starterToastMsg = `Starting Word: "${starterWord}" (${winnerDispName} • ${starterWord.length} Huruf)`;
      }
    }

    const cleanPrevTarget = (lastRoundTargetWord || '').split('+')[0].trim().replace(/[^A-Z]/g, '');
    if (!starterWord && cleanPrevTarget && cleanPrevTarget.length >= 4 && cleanPrevTarget.length <= 7 && cleanPrevTarget !== shuntleSecretWord) {
      starterWord = cleanPrevTarget;
      starterUserData = {
        nickname: lastRoundWinner ? winnerDispName : 'TARGET SBLM',
        uniqueId: lastRoundWinner ? winnerUid : 'system',
        profilePictureUrl: lastRoundWinner ? winnerAvatar : DEFAULT_VIEWER_AVATAR,
        isStarter: true
      };
      starterToastMsg = lastRoundWinner
        ? `Starting Word: "${starterWord}" (Kata Juara @${winnerDispName} • ${starterWord.length} Huruf)`
        : `Starting Word: "${starterWord}" (Target Sebelumnya • ${starterWord.length} Huruf)`;
    }

    if (!starterWord) {
      const fallbackLen = shuntleSecretWord.length || 5;
      const pool = (allTargetWords && allTargetWords[fallbackLen] && allTargetWords[fallbackLen].length > 0)
        ? allTargetWords[fallbackLen]
        : ((allValidWords && allValidWords[fallbackLen]) || []);
      const candidates = pool.filter(w => w && w !== shuntleSecretWord);
      if (candidates.length > 0) {
        starterWord = candidates[Math.floor(Math.random() * candidates.length)];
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

function computeShuntleGuessOffset(cleanWord, manualOffset) {
  const maxOffset = Math.max(0, 7 - cleanWord.length);
  if (typeof manualOffset === 'number' && manualOffset >= 0) {
    return Math.min(maxOffset, manualOffset);
  }
  if (cleanWord === shuntleSecretWord) {
    return shuntleOffset;
  }
  if (maxOffset === 0) return 0;

  let bestOffset = 0;
  let bestScore = -Infinity;

  for (let off = 0; off <= maxOffset; off++) {
    const candSlots = Array(7).fill(' ');
    for (let i = 0; i < cleanWord.length; i++) {
      candSlots[off + i] = cleanWord[i];
    }
    const padded = candSlots.join('');
    let score = 0;

    // Avoid repeating the exact same padded position if another shunt offset hasn't been tried yet
    if (shuntlePaddedGuesses.includes(padded)) {
      score -= 500;
    }

    for (let col = 0; col < 7; col++) {
      const ch = candSlots[col];
      for (const histRow of shuntleRowHistory) {
        const cell = histRow[col];
        if (!cell) continue;
        if (ch === ' ') {
          if (cell.letter === ' ') {
            if (cell.status === 'correct') score += 55;
            else if (cell.status === 'present' || cell.status === 'absent') score -= 45;
          } else if (cell.status === 'correct') {
            score -= 60; // Known green letter here, don't put space
          }
        } else {
          if (cell.letter === ' ' && cell.status === 'correct') {
            score -= 65; // Known green space here, don't put letter
          } else if (cell.letter === ' ' && cell.status === 'present') {
            score += 22; // Space at this column was yellow, so a letter belongs here
          } else if (cell.letter === ch) {
            if (cell.status === 'correct') score += 65;
            else if (cell.status === 'present' || cell.status === 'absent') score -= 35;
          } else if (cell.letter !== ' ' && cell.status === 'correct') {
            score -= 20;
          }
        }
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestOffset = off;
    }
  }

  return bestOffset;
}

function processShuntleGuess(rawWord, userData, queueLen = 0) {
  if (isGameOver) return;
  const rawStr = String(rawWord || '').trim();
  const leadingMatch = rawStr.match(/^[._\-]+/);
  const inlineOffset = leadingMatch ? leadingMatch[0].length : null;
  const cleanWord = rawStr.toUpperCase().replace(/[^A-Z]/g, '');
  if (cleanWord.length < 4 || cleanWord.length > 7) return;

  if (!shuntleSecretWord || shuntleSecretWord.length < 4) {
    const picked = pickShuntleTarget();
    shuntleSecretWord = picked.secret;
    shuntleOffset = picked.offset;
    currentWord = shuntleSecretWord;
  }

  const wLen = cleanWord.length;
  let isValidWord = (cleanWord === shuntleSecretWord) || isAllowedByGlobalDict(cleanWord, wLen);

  const isStarterGuess = !!(userData && (userData.isStarter || userData.uniqueId === 'system'));
  if (isStarterGuess || (!wordsLoaded && (!allValidWords || !allValidWords[wLen] || allValidWords[wLen].length === 0))) {
    isValidWord = true;
  }

  const manualOffset = (userData && typeof userData._shuntleOffset === 'number')
    ? userData._shuntleOffset
    : inlineOffset;
  const guessOffset = computeShuntleGuessOffset(cleanWord, manualOffset);

  const guessSlots = Array(7).fill(' ');
  for (let i = 0; i < cleanWord.length; i++) {
    guessSlots[guessOffset + i] = cleanWord[i];
  }
  const paddedGuess = guessSlots.join('');

  let invalidReason = '';
  if (isValidWord && shuntlePaddedGuesses.includes(paddedGuess)) {
    isValidWord = false;
    invalidReason = (lastLang === 'en') ? 'Already guessed at this position' : 'Kata sudah ditebak di posisi ini';
  } else if (!isValidWord) {
    invalidReason = (lastLang === 'en') ? 'Not in dictionary' : 'Kata tidak ada di kamus';
  }

  const invalidRows = document.querySelectorAll('.is-invalid-row');
  invalidRows.forEach(el => {
    el.remove();
    if (board.children.length < getDisplayRows()) {
      board.appendChild(createEmptyBoardRow(board.children.length));
    }
  });
  const invalidTooltips = document.querySelectorAll('.is-invalid-tooltip');
  invalidTooltips.forEach(el => el.remove());

  const targetSlots = Array(7).fill(' ');
  for (let i = 0; i < shuntleSecretWord.length; i++) {
    targetSlots[shuntleOffset + i] = shuntleSecretWord[i];
  }

  // Exact Shuntle (shuntle.com) 7-slot evaluation: spaces (' ') are evaluated just like letters!
  const statuses = Array(7).fill('absent');
  let correctCount = 0;
  let presentCount = 0;

  if (isValidWord) {
    const remainingTarget = targetSlots.slice();
    const remainingGuess = guessSlots.slice();

    // Pass 1: Correct position (letters AND spaces!)
    for (let i = 0; i < 7; i++) {
      if (remainingGuess[i] === remainingTarget[i]) {
        statuses[i] = 'correct';
        remainingTarget[i] = null;
        remainingGuess[i] = null;
        if (guessSlots[i] !== ' ') correctCount++;

        if (!shuntleDiscoveredCols[i]) {
          shuntleDiscoveredCols[i] = guessSlots[i];
          if (guessSlots[i] !== ' ' && paddedGuess !== targetSlots.join('') && !isStarterGuess) {
            addPoints(userData, 2);
          }
        }
      }
    }

    // Pass 2: Elsewhere / Present (letters AND spaces!)
    for (let i = 0; i < 7; i++) {
      if (remainingGuess[i] === null) continue;
      const foundIdx = remainingTarget.indexOf(remainingGuess[i]);
      if (foundIdx !== -1) {
        const isSpace = remainingGuess[i] === ' ';
        statuses[i] = (isNoYellowMode && !isSpace) ? 'absent' : 'present';
        remainingTarget[foundIdx] = null;
        remainingGuess[i] = null;
        if (!isSpace) presentCount++;
      } else {
        statuses[i] = 'absent';
      }
    }
    if (typeof updateVirtualKeyboardFromFeedback === 'function') {
      updateVirtualKeyboardFromFeedback(guessSlots, statuses);
    }
  }

  const currentRow = guesses.length + 1;
  const row = document.createElement('div');
  row.className = 'board-row' + (isGameAnimationsEnabled ? ' pop-in' : '') + (!isValidWord ? ' shake is-invalid-row' : '');
  row.id = `row-${currentRow}`;

  const avatar = document.createElement('img');
  avatar.className = 'guesser-avatar show' + (isGameAnimationsEnabled ? ' spring-in' : '');
  avatar.id = `avatar-${currentRow}`;
  applyAvatarToImg(avatar, userData);
  row.appendChild(avatar);
  applyGuesserStreakVisual(row, avatar, userData);

  const flipCfg = getFlipSpeedConfig(queueLen);
  for (let i = 0; i < 7; i++) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.id = `tile-${currentRow}-${i}`;
    const ch = guessSlots[i];

    if (!isValidWord) {
      if (ch === ' ') {
        tile.textContent = '';
        tile.classList.add('shuntle-blank-tile');
      } else {
        tile.textContent = ch;
        tile.classList.add('invalid');
      }
    } else {
      tile.textContent = (ch === ' ') ? '' : ch;
      if (flipCfg.shouldFlip) {
        const stepDelay = flipCfg.stepDelay;
        const revealOffset = flipCfg.revealOffset;
        tile.classList.add('flip-3d');
        tile.style.animationDelay = `${i * stepDelay}ms`;
        setTimeout(() => {
          if (window.sounds && typeof window.sounds.playFlip === 'function') {
            window.sounds.playFlip(i);
          }
        }, i * stepDelay);
        setTimeout(() => {
          tile.classList.add(statuses[i]);
          if (statuses[i] === 'correct' && ch !== ' ' && queueLen <= 2 && window.sounds && typeof window.sounds.playGreenChime === 'function') {
            window.sounds.playGreenChime();
          }
        }, (i * stepDelay) + revealOffset);
      } else {
        tile.classList.add(statuses[i]);
      }
    }
    row.appendChild(tile);
  }

  const isWinningGuess = isValidWord && (paddedGuess === targetSlots.join(''));

  board.insertBefore(row, board.firstChild);
  const displayRows = getDisplayRows();
  if (board.children.length > displayRows) {
    // Keep 1 empty hint row at the bottom while game is still in progress
    const lastChild = board.lastElementChild;
    const lastIsEmpty = lastChild && (!lastChild.querySelector('.guesser-avatar') || !lastChild.querySelector('.guesser-avatar').classList.contains('show'));
    if (!isWinningGuess && lastIsEmpty && board.children.length >= 2) {
      board.removeChild(board.children[board.children.length - 2]);
    } else {
      board.removeChild(board.lastElementChild);
    }
  }

  if (!isValidWord) {
    if (window.sounds) window.sounds.playInvalid();
    if (window.playHostAudio) playHostAudio('invalid');
    if (invalidReason) showToast(invalidReason, 2000);
    updateShuntleNextRowHints();
    return;
  }

  guesses.push(cleanWord);
  shuntlePaddedGuesses.push(paddedGuess);
  shuntleRowHistory.push(guessSlots.map((ch, idx) => ({ letter: ch, status: statuses[idx] })));
  updateShuntleNextRowHints();

  if (isWinningGuess) {
    isGameOver = true;
    guessQueue = [];
    updateShuntleNextRowHints();
    const winPts = 15;
    addPoints(userData, winPts);
    recordWin(userData && (userData.uniqueId || userData.nickname));
    showFloatingPoints(winPts, `avatar-${currentRow}`);

    lastRoundWinner = userData;
    lastRoundTargetWord = shuntleSecretWord;
    const winnerName = userData ? (userData.nickname || userData.uniqueId || 'Someone') : 'Someone';
    const avatarUrl = (userData && userData.profilePictureUrl) ? userData.profilePictureUrl : DEFAULT_VIEWER_AVATAR;

    const winAvatar = document.getElementById('winAvatar');
    if (winAvatar) {
      applyAvatarToImg(winAvatar, avatarUrl, document.getElementById('winName')?.textContent || '');
    }
    const winNameEl = document.getElementById('winName');
    if (winNameEl) winNameEl.textContent = winnerName;
    const winPtsEl = document.getElementById('winPts');
    if (winPtsEl) winPtsEl.textContent = `+${winPts} Pts`;
    const winWordEl = document.getElementById('winWord');
    if (winWordEl) {
      winWordEl.innerHTML = '';
      winWordEl.textContent = shuntleSecretWord;
      winWordEl.style.display = 'block';
    }

    if (isGameAnimationsEnabled) {
      const winningTiles = Array.from(row.querySelectorAll('.tile'));
      setTimeout(() => {
        winningTiles.forEach((t, idx) => {
          setTimeout(() => {
            t.classList.add('win-wave');
            if (window.sounds && typeof window.sounds.playWaveTile === 'function') {
              window.sounds.playWaveTile(idx, winningTiles.length);
            }
          }, idx * 100);
        });
      }, 1100);
      setTimeout(() => {
        triggerWinTransition(4000);
      }, 3000);
    } else {
      triggerWinTransition(4000);
    }
  } else if (window.playHostAudio) {
    playHostAudio((correctCount + presentCount >= 3) ? 'close' : 'interaction');
  }
}

window.startShuntleGame = startShuntleGame;
window.processShuntleGuess = processShuntleGuess;
window.updateShuntleNextRowHints = updateShuntleNextRowHints;
