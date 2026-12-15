// ==================== WORD LADDER (WEAVER) GAMEPLAY ====================
function getWordLadderFeedback(guess, target) {
  const len = guess.length;
  const result = Array(len).fill('absent');

  // Hanya warna hijau (correct) untuk huruf yang posisinya sama persis dengan target.
  // Tidak ada warna kuning (present) agar penonton tidak mengira huruf bisa digeser posisi seperti Wordle.
  for (let i = 0; i < len; i++) {
    if (guess[i] === target[i]) {
      result[i] = 'correct';
    }
  }

  return result;
}

function getNextWordLadderPuzzle(isEn) {
  const sourcePuzzles = isEn 
    ? (window.WORDLADDER_PUZZLES_EN || []) 
    : (window.WORDLADDER_PUZZLES_ID || []);

  if (!sourcePuzzles || sourcePuzzles.length === 0) return null;

  if (isEn) {
    if (!wordLadderPoolEN || wordLadderPoolEN.length === 0) {
      wordLadderPoolEN = [...sourcePuzzles];
      shuffleArray(wordLadderPoolEN);
      console.log(`[WordLadder] Pool EN diisi ulang & diacak (${wordLadderPoolEN.length} puzzle)`);
    }
    return wordLadderPoolEN.pop();
  } else {
    if (!wordLadderPoolID || wordLadderPoolID.length === 0) {
      wordLadderPoolID = [...sourcePuzzles];
      shuffleArray(wordLadderPoolID);
      console.log(`[WordLadder] Pool ID diisi ulang & diacak (${wordLadderPoolID.length} puzzle)`);
    }
    return wordLadderPoolID.pop();
  }
}

function startWordLadderRound() {
  const isEn = (lastLang === 'en');
  const p = getNextWordLadderPuzzle(isEn);

  if (!p) {
    console.error('No Word Ladder puzzles found, using fallback');
    wordLadderStartWord = 'KOPI';
    wordLadderTargetWord = 'SUSU';
    wordLadderMinSteps = 4;
  } else {
    wordLadderIndex++;
    wordLadderStartWord = (p.start || 'KOPI').toUpperCase();
    wordLadderTargetWord = (p.target || 'SUSU').toUpperCase();
    wordLadderMinSteps = p.minSteps || 4;
    const remainingCount = isEn ? wordLadderPoolEN.length : wordLadderPoolID.length;
    console.log(`[WordLadder] Round ${wordLadderIndex}: ${wordLadderStartWord} ➔ ${wordLadderTargetWord} (${wordLadderMinSteps} langkah). Sisa puzzle: ${remainingCount}`);
  }

  const wordLen = wordLadderStartWord.length;
  WORD_LENGTH = wordLen;
  document.documentElement.style.setProperty('--word-length', wordLen);
  if (allValidWords && allValidWords[wordLen]) {
    VALID_WORDS = allValidWords[wordLen];
    TARGET_WORDS = allTargetWords[wordLen] || [];
    availableWords = allAvailableWords[wordLen] || [];
  }

  wordLadderHistory = [];
  wordLadderContributors = {};
  isGameOver = false;

  renderWordLadderBoard();
}

function renderWordLadderBoard() {
  const boardEl = document.getElementById('board');
  if (!boardEl) return;
  boardEl.innerHTML = '';
  boardEl.className = 'wordladder-board';

  const wordLen = wordLadderStartWord ? wordLadderStartWord.length : 4;
  document.documentElement.style.setProperty('--word-length', wordLen);

  // 1. TOP ROW: Target Word (Puncak Tangga / Gold / Checkered Flag)
  const targetRow = document.createElement('div');
  targetRow.className = 'board-row wordladder-row wordladder-target-row';

  const targetPin = document.createElement('div');
  targetPin.className = 'ladder-pin-avatar target-pin';
  targetPin.title = 'Target Kata (Puncak Tangga)';
  targetPin.innerHTML = '<i class="fa-solid fa-flag-checkered"></i>';
  targetRow.appendChild(targetPin);

  for (let i = 0; i < wordLen; i++) {
    const tile = document.createElement('div');
    tile.className = 'tile target-tile prefilled';
    tile.textContent = wordLadderTargetWord[i] || '';
    targetRow.appendChild(tile);
  }
  boardEl.appendChild(targetRow);

  // 2. CLIMB DIVIDER: Upward Vector Arrows Track (Bukan Emoji, Seperti Betweenle)
  const climbDivider = document.createElement('div');
  climbDivider.className = 'ladder-climb-divider';
  climbDivider.innerHTML = `
    <div class="ladder-divider-line"></div>
    <div class="ladder-climb-pill">
      <i class="fa-solid fa-angles-up"></i>
      <i class="fa-solid fa-arrow-up"></i>
      <i class="fa-solid fa-angles-up"></i>
    </div>
    <div class="ladder-divider-line"></div>
  `;
  boardEl.appendChild(climbDivider);

  // 3. ACTIVE NEXT ROW: Empty placeholder row (hanya jika game masih aktif)
  if (!isGameOver) {
    const emptyRow = document.createElement('div');
    emptyRow.className = 'board-row wordladder-row wordladder-empty-row';
    
    const inputPin = document.createElement('div');
    inputPin.className = 'ladder-pin-avatar input-pin';
    inputPin.title = 'Tebak kata berikutnya (Ubah tepat 1 huruf)';
    inputPin.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
    emptyRow.appendChild(inputPin);

    for (let i = 0; i < wordLen; i++) {
      const tile = document.createElement('div');
      tile.className = 'tile tile-empty';
      emptyRow.appendChild(tile);
    }
    boardEl.appendChild(emptyRow);
  }

  // 4. MIDDLE ROWS: Guessed Steps (DIBALIK: Tebakan terbaru paling atas!)
  for (let s = wordLadderHistory.length - 1; s >= 0; s--) {
    const item = wordLadderHistory[s];
    const row = document.createElement('div');
    row.className = 'board-row wordladder-row';
    
    // Tebakan terbaru diberi highlight khusus dan animasi pop-in
    if (s === wordLadderHistory.length - 1) {
      row.classList.add('wordladder-latest-row');
      if (isGameAnimationsEnabled) {
        row.classList.add('pop-in');
      }
    }

    const avatarWrap = document.createElement('div');
    avatarWrap.className = 'ladder-avatar-wrap';

    const avatar = document.createElement('img');
    avatar.className = 'guesser-avatar show';
    avatar.id = `ladder-avatar-${s + 1}`;
    applyAvatarToImg(avatar, item.userData);
    avatarWrap.appendChild(avatar);
    applyGuesserStreakVisual(avatarWrap, avatar, item.userData);

    const stepChip = document.createElement('span');
    stepChip.className = 'ladder-step-num';
    stepChip.innerHTML = `<i class="fa-solid fa-arrow-up"></i> #${s + 1}`;
    avatarWrap.appendChild(stepChip);

    row.appendChild(avatarWrap);

    const feedback = getWordLadderFeedback(item.word, wordLadderTargetWord);

    for (let i = 0; i < wordLen; i++) {
      const tile = document.createElement('div');
      tile.className = `tile ${feedback[i]}`;
      tile.textContent = item.word[i];
      row.appendChild(tile);
    }
    boardEl.appendChild(row);
  }

  // 5. BOTTOM ROW: Start Word (Dasar Tangga / Cyan)
  const startRow = document.createElement('div');
  startRow.className = 'board-row wordladder-row wordladder-start-row';
  
  const startPin = document.createElement('div');
  startPin.className = 'ladder-pin-avatar start-pin';
  startPin.title = 'Kata Awal (Dasar Tangga)';
  startPin.innerHTML = '<i class="fa-solid fa-play"></i>';
  startRow.appendChild(startPin);

  for (let i = 0; i < wordLen; i++) {
    const tile = document.createElement('div');
    tile.className = 'tile start-tile prefilled';
    tile.textContent = wordLadderStartWord[i] || '';
    startRow.appendChild(tile);
  }
  boardEl.appendChild(startRow);

  // Update info bar text & mission badge (Opsi 1)
  const stepCountEl = document.getElementById('ladderCurrentSteps');
  const minStepsEl = document.getElementById('ladderMinSteps');
  if (stepCountEl) stepCountEl.textContent = wordLadderHistory.length;
  if (minStepsEl) minStepsEl.textContent = wordLadderMinSteps;

  const missionStartEl = document.getElementById('ladderMissionStart');
  const missionTargetEl = document.getElementById('ladderMissionTarget');
  if (missionStartEl) missionStartEl.textContent = wordLadderStartWord;
  if (missionTargetEl) missionTargetEl.textContent = wordLadderTargetWord;

  // Auto-scroll ke puncak agar tebakan terbaru & kata target selalu terlihat di atas
  boardEl.scrollTop = 0;
  const container = document.querySelector('.board-container');
  if (container) {
    container.scrollTop = 0;
  }
}

function processWordLadderGuess(guessWord, userData) {
  if (isGameOver) return;
  const word = guessWord.toUpperCase().trim();
  const wordLen = wordLadderStartWord ? wordLadderStartWord.length : 4;

  if (word.length !== wordLen) return;

  const dict = (allValidWords && allValidWords[wordLen]) ? allValidWords[wordLen] : (VALID_WORDS || []);
  const validSet = (allValidWordsSets && allValidWordsSets[wordLen]) ? allValidWordsSets[wordLen] : VALID_WORDS_SET;
  const isValid = (validSet && validSet.size > 0 && validSet.has(word)) || (dict && dict.includes(word)) || (fullValidDictionary && (fullValidDictionary.has(word) || fullValidDictionary.has(word.toLowerCase())));
  const isHost = !userData || userData.uniqueId === 'HOST_LOCAL' || userData.uniqueId === 'host';
  if (!isValid) {
    if (window.sounds) window.sounds.playInvalid();
    if (window.playHostAudio) playHostAudio('invalid');
    if (isHost) {
      showToast(`"${word}" tidak ada di kamus!`, 1500);
    }
    return;
  }

  // 1. Cek apakah kata sudah pernah digunakan (Kata awal atau langkah sebelumnya di ronde ini)
  const isAlreadyUsed = (word === wordLadderStartWord) || wordLadderHistory.some(item => item.word === word);
  if (isAlreadyUsed) {
    if (window.sounds) window.sounds.playInvalid();
    if (window.playHostAudio) playHostAudio('invalid');
    if (isHost) {
      showToast(`"${word}" sudah digunakan di ronde ini!`, 1800);
    }
    return;
  }

  const currentActiveWord = (wordLadderHistory.length === 0)
    ? wordLadderStartWord
    : wordLadderHistory[wordLadderHistory.length - 1].word;

  let diffCount = 0;
  let changedIndex = -1;
  for (let i = 0; i < wordLen; i++) {
    if (word[i] !== currentActiveWord[i]) {
      diffCount++;
      changedIndex = i;
    }
  }

  if (diffCount !== 1) {
    if (window.sounds) window.sounds.playInvalid();
    if (window.playHostAudio) playHostAudio('invalid');
    showToast(`"${word}" harus beda tepat 1 huruf dari "${currentActiveWord}"!`, 1800);
    return;
  }

  const stepPts = 5;
  addPoints(userData, stepPts);

  const username = userData.uniqueId || userData.nickname || 'anon';
  if (!wordLadderContributors[username]) {
    wordLadderContributors[username] = {
      userData: userData,
      points: 0,
      steps: 0,
      words: []
    };
  }
  wordLadderContributors[username].points += stepPts;
  wordLadderContributors[username].steps += 1;
  wordLadderContributors[username].words.push(word);

  const stepNum = wordLadderHistory.length + 1;
  wordLadderHistory.push({
    word: word,
    userData: userData,
    changedIndex: changedIndex,
    stepNum: stepNum,
    pts: stepPts
  });

  renderWordLadderBoard();
  showFloatingPoints(stepPts, `ladder-avatar-${stepNum}`);

  if (window.playHostAudio) playHostAudio('click');

  if (word === wordLadderTargetWord) {
    isGameOver = true;
    const finishBonus = 25;
    addPoints(userData, finishBonus);
    wordLadderContributors[username].points += finishBonus;

    renderWordLadderBoard();

    if (window.playHostAudio) playHostAudio('win');
    triggerConfetti();

    setTimeout(() => {
      // Sort contributors by score descending (Top-to-Bottom)
      const sortedContributors = Object.values(wordLadderContributors).sort((a, b) => b.points - a.points || b.steps - a.steps);

      const multiWinTitle = document.getElementById('multiWinTitle');
      if (multiWinTitle) multiWinTitle.textContent = 'WORD LADDER COMPLETED! 🪜';

      const multiWinList = document.getElementById('multiWinList');
      if (multiWinList) {
        multiWinList.innerHTML = `
          <div style="text-align: center; margin-bottom: 12px; font-size: 13px; font-weight: 800; color: #38bdf8; text-transform: uppercase; letter-spacing: 0.5px;">
            ${wordLadderStartWord} ➔ ${wordLadderTargetWord} (${stepNum} Langkah)
          </div>
        `;

        sortedContributors.forEach((c, idx) => {
          const isMvp = (idx === 0);
          const item = document.createElement('div');
          item.className = `multi-win-item ${isMvp ? 'mvp' : ''}`;
          item.innerHTML = `
            <img class="multi-win-avatar" src="${c.userData.profilePictureUrl || DEFAULT_VIEWER_AVATAR}" referrerpolicy="no-referrer" onerror="handleViewerAvatarError(this)" alt="Avatar">
            <div class="multi-win-info">
              <div class="multi-win-name">${isMvp ? '👑 ' : ''}${c.userData.nickname || 'Unknown'} <span style="font-size: 11px; opacity: 0.8;">(#${idx + 1})</span></div>
              <div class="multi-win-word" style="font-size: 12px; color: #38bdf8;">${c.steps} Langkah: ${c.words.join(' ➔ ')}</div>
            </div>
            <div class="multi-win-pts" style="font-size: 14px; font-weight: 900; color: #ffd54f;">+${c.points} Pts</div>
          `;
          multiWinList.appendChild(item);
        });
      }

      const multiWinOverlay = document.getElementById('multiWinOverlay');
      if (multiWinOverlay) {
        multiWinOverlay.classList.add('show');
        if (typeof startMultiWinAutoScroll === 'function') startMultiWinAutoScroll();
      }

      const isLikeRestart = document.getElementById('likeRestartToggle') ? document.getElementById('likeRestartToggle').checked : false;
      const progressContainer = document.getElementById('multiLikeProgressContainer');
      const footer = document.getElementById('multiWinFooter');

      if (isLikeRestart) {
        if (progressContainer) progressContainer.style.display = 'block';
        if (footer) footer.style.display = 'none';
        isWaitingForLikes = true;
        updateLikeProgressBar();
      } else {
        if (progressContainer) progressContainer.style.display = 'none';
        if (footer) {
          footer.style.display = 'block';
          footer.textContent = 'Next round starting soon...';
        }
        setTimeout(() => {
          if (!isWaitingForLikes) {
            isWaitingForLikes = true;
            executeRestartTransition();
          }
        }, 8000);
      }
    }, 600);
  }
}

window.undoWordLadder = function() {
  if (currentGameMode !== 'wordladder' || isGameOver || wordLadderHistory.length === 0) {
    showToast('Tidak ada langkah yang bisa di-undo!', 1500);
    return;
  }
  
  // Ambil langkah terakhir
  const lastStep = wordLadderHistory.pop();
  
  // Kembalikan poin/steps di data kontributor
  const username = lastStep.userData.uniqueId || lastStep.userData.nickname || 'anon';
  if (wordLadderContributors[username]) {
    wordLadderContributors[username].points -= lastStep.pts;
    wordLadderContributors[username].steps -= 1;
    // Hapus kata terakhir dari array words
    const wordIndex = wordLadderContributors[username].words.lastIndexOf(lastStep.word);
    if (wordIndex !== -1) {
      wordLadderContributors[username].words.splice(wordIndex, 1);
    }
  }
  
  // (Opsional) Kurangi poin global pemain jika punya fungsi deductPoints, tapi kita biarkan saja poin globalnya.
  
  renderWordLadderBoard();
  showToast('Langkah terakhir dibatalkan oleh Host.', 1500);
  if (window.playHostAudio) playHostAudio('click');
}
