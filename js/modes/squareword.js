// ==========================================================================
// SQUAREWORD 5x5 ENGINE & GAMEPLAY CONTROLLER
// ==========================================================================

let lastSquarewordGuess = null;
let lastSquarewordUser = null;

function initSquarewordRound() {
  let puzzles = window.SQUAREWORD_PUZZLES_ID || [
    ["redup","utama","buras","udara","sekat"],
    ["jaket","alibi","musim","ilusi","katun"],
    ["malah","opera","pikat","aroma","sikap"],
    ["cekal","idola","lidah","asasi","pilar"]
  ];

  if (typeof lastLang !== 'undefined') {
    if (lastLang === 'en' && window.SQUAREWORD_PUZZLES_EN) {
      puzzles = window.SQUAREWORD_PUZZLES_EN;
    } else if (lastLang === 'mixed' && window.SQUAREWORD_PUZZLES_EN) {
      // Create an interleaved mixed list (ID, EN, ID, EN, ...)
      const mixed = [];
      const idList = window.SQUAREWORD_PUZZLES_ID || [];
      const enList = window.SQUAREWORD_PUZZLES_EN;
      const len = Math.max(idList.length, enList.length);
      for (let i = 0; i < len; i++) {
        if (idList[i]) mixed.push(idList[i]);
        if (enList[i]) mixed.push(enList[i]);
      }
      puzzles = mixed;
    }
  }

  if (squarewordPuzzleIndex >= puzzles.length) {
    squarewordPuzzleIndex = 0;
  }

  squarewordGrid = puzzles[squarewordPuzzleIndex];
  squarewordPuzzleIndex++;

  squarewordRevealed = [
    [false, false, false, false, false],
    [false, false, false, false, false],
    [false, false, false, false, false],
    [false, false, false, false, false],
    [false, false, false, false, false]
  ];

  squarewordGuesses = [];
  squarewordSolvedRows = [false, false, false, false, false];
  squarewordSolvedCols = [false, false, false, false, false];
  squarewordContributors = {};
  isSquarewordScanning = false;
  isGameOver = false;
  lastSquarewordGuess = null;
  lastSquarewordUser = null;
  currentWord = "SQUAREWORD";
  userGuessDedup = new Set();
  joinGuessUsersDedup = new Set();
  guessQueue = [];

  initSquarewordBoard();
}

function initSquarewordBoard() {
  const gridContainer = document.getElementById('squarewordGrid');
  if (!gridContainer) return;

  gridContainer.innerHTML = '';

  for (let r = 0; r < 5; r++) {
    const row = document.createElement('div');
    row.className = 'sq-row';
    row.id = 'sqRow_' + r;

    // Col 1: Left Row Solver Avatar Slot (Hidden until row is solved)
    const leftAvatar = document.createElement('div');
    leftAvatar.className = 'sq-avatar-container sq-row-avatar';
    leftAvatar.id = 'sqRowAvatar_' + r;
    leftAvatar.title = 'Pemenang Baris ' + (r + 1);
    leftAvatar.innerHTML = '<img class="sq-avatar-img" id="sqRowAvatarImg_' + r + '" referrerpolicy="no-referrer" src="' + DEFAULT_VIEWER_AVATAR + '" alt="Solver"><span class="sq-avatar-name" id="sqRowAvatarName_' + r + '"></span>';
    row.appendChild(leftAvatar);

    // Col 2..6: 5 Tiles for this row (Aligned with top input tiles!)
    for (let c = 0; c < 5; c++) {
      const tile = document.createElement('div');
      tile.className = 'tile sq-tile sq-puzzle-tile';
      tile.id = 'sqTile_' + r + '_' + c;
      tile.textContent = '';
      row.appendChild(tile);
    }

    // Col 7: Clue Box on the right
    const clueBox = document.createElement('div');
    clueBox.className = 'sq-clue-box';
    clueBox.id = 'sqClueBox_' + r;
    clueBox.innerHTML = '<div class="sq-clue-letters" id="sqClueLetters_' + r + '"></div>';
    row.appendChild(clueBox);

    gridContainer.appendChild(row);
  }

  // Reset top input preview (Hidden at round start)
  const inputAvatar = document.getElementById('sqInputAvatar');
  const inputName = document.getElementById('sqInputName');
  const inputAvatarContainer = document.getElementById('sqInputAvatarContainer');
  if (inputAvatar) inputAvatar.src = DEFAULT_VIEWER_AVATAR;
  if (inputName) inputName.textContent = '';
  if (inputAvatarContainer) {
    inputAvatarContainer.classList.remove('show', 'active');
  }

  for (let c = 0; c < 5; c++) {
    const tile = document.getElementById('sqInputTile' + c);
    if (tile) {
      tile.textContent = '';
      tile.className = 'tile sq-tile sq-input-tile';
    }
  }

  renderSquarewordGrid();
  renderSquarewordLastGuess();
}

function renderSquarewordLastGuess() {
  const lastAvatar = document.getElementById('sqLastAvatar');
  const lastName = document.getElementById('sqLastName');
  const lastAvatarContainer = document.getElementById('sqLastAvatarContainer');

  if (!lastSquarewordGuess) {
    if (lastAvatar) lastAvatar.src = DEFAULT_VIEWER_AVATAR;
    if (lastName) lastName.textContent = '';
    if (lastAvatarContainer) lastAvatarContainer.classList.remove('show');
    for (let c = 0; c < 5; c++) {
      const tile = document.getElementById('sqLastTile' + c);
      if (tile) {
        tile.textContent = '';
        tile.className = 'tile sq-tile sq-last-tile';
      }
    }
    return;
  }

  if (lastAvatar) {
    applyAvatarToImg(lastAvatar, lastSquarewordUser);
  }
  if (lastName && lastSquarewordUser) {
    lastName.textContent = (lastSquarewordUser.nickname || lastSquarewordUser.uniqueId || 'GUESSER').slice(0, 8);
  }
  if (lastAvatarContainer) {
    lastAvatarContainer.classList.add('show');
  }

  for (let c = 0; c < 5; c++) {
    const tile = document.getElementById('sqLastTile' + c);
    if (tile) {
      tile.textContent = lastSquarewordGuess[c];
      tile.className = 'tile sq-tile sq-last-tile'; // Plain / uncolored
    }
  }
}

function renderSquarewordGrid() {
  if (!squarewordGrid || squarewordGrid.length < 5) return;

  for (let r = 0; r < 5; r++) {
    const targetRowUpper = squarewordGrid[r].toUpperCase();
    const rowElem = document.getElementById('sqRow_' + r);
    const isRowSolved = squarewordRevealed[r].every(v => v);

    if (rowElem) {
      if (isRowSolved) {
        rowElem.classList.add('row-complete');
      } else {
        rowElem.classList.remove('row-complete');
      }
    }

    for (let c = 0; c < 5; c++) {
      const tile = document.getElementById('sqTile_' + r + '_' + c);
      if (tile) {
        if (squarewordRevealed[r][c]) {
          tile.textContent = targetRowUpper[c];
          tile.className = 'tile sq-tile sq-puzzle-tile correct';
        } else {
          tile.textContent = '';
          tile.className = 'tile sq-tile sq-puzzle-tile';
        }
      }
    }

    renderSquarewordRowClues(r);
  }

  renderSquarewordLastGuess();
}

function renderSquarewordRowClues(r, animate = false) {
  const clueBox = document.getElementById('sqClueBox_' + r);
  const clueLettersBox = document.getElementById('sqClueLetters_' + r);
  if (!clueBox || !clueLettersBox || !squarewordGrid || !squarewordGrid[r]) return;

  const targetRowUpper = squarewordGrid[r].toUpperCase();

  // 1. Calculate unplaced target letters in row r
  const unplacedCounts = {};
  for (let c = 0; c < 5; c++) {
    if (!squarewordRevealed[r][c]) {
      const char = targetRowUpper[c];
      unplacedCounts[char] = (unplacedCounts[char] || 0) + 1;
    }
  }

  // 2. Count maximum occurrences of each letter guessed across all guesses
  const maxGuessedCounts = {};
  for (const guess of squarewordGuesses) {
    const guessUpper = guess.toUpperCase();
    const guessFreq = {};
    for (const char of guessUpper) {
      guessFreq[char] = (guessFreq[char] || 0) + 1;
    }
    for (const char in guessFreq) {
      maxGuessedCounts[char] = Math.max(maxGuessedCounts[char] || 0, guessFreq[char]);
    }
  }

  // 3. Clue letters are unplaced letters that have been guessed
  const clueLetters = [];
  for (const char in unplacedCounts) {
    const availableToClue = Math.min(unplacedCounts[char], maxGuessedCounts[char] || 0);
    for (let i = 0; i < availableToClue; i++) {
      clueLetters.push(char.toUpperCase());
    }
  }

  clueLetters.sort();

  if (clueLetters.length > 0) {
    clueBox.classList.add('has-clues');
    if (animate) {
      clueBox.classList.remove('sq-clue-pop');
      void clueBox.offsetWidth;
      clueBox.classList.add('sq-clue-pop');
    }
    clueLettersBox.innerHTML = clueLetters.map(char => '<span class="sq-clue-letter-char">' + char + '</span>').join('');
  } else {
    clueBox.classList.remove('has-clues', 'sq-clue-pop');
    clueLettersBox.innerHTML = '';
  }
}

async function processSquarewordGuess(guessWord, userData) {
  if (isGameOver || isSquarewordScanning) return;

  const guessUpper = (guessWord || '').trim().toUpperCase().replace(/[^A-Z]/g, '');
  if (guessUpper.length !== 5) return;

  const isHost = (userData && (userData.userId === 'host' || userData.userId === 'host_offline' || (typeof userData.userId === 'string' && userData.userId.toLowerCase().includes('host'))));

  // 1. Global Dictionary Validation (respects isGlobalDictValidationOn toggle)
  let isValidWord = isAllowedByGlobalDict(guessUpper, 5);

  if (!isValidWord) {
    if (isHost) {
      console.log('[Squareword] Rejected invalid KBBI word from host:', guessUpper);
      const inputRow = document.getElementById('squarewordInputRow');
      if (inputRow) {
        inputRow.classList.remove('shake');
        void inputRow.offsetWidth;
        inputRow.classList.add('shake');
      }
      if (typeof showToast === 'function') {
        const errMsg = (typeof lastLang !== 'undefined' && (lastLang === 'en' || lastLang === 'mixed')) 
          ? '❌ "' + guessUpper + '" not in dictionary!' 
          : '❌ "' + guessUpper + '" tidak ada dalam kamus KBBI!';
        showToast(errMsg, 1800);
      }
      if (window.sounds) window.sounds.playInvalid();
      if (window.playHostAudio) playHostAudio('invalid');
    }
    return;
  }

  isSquarewordScanning = true;
  try {
    const queueLen = (typeof guessQueue !== 'undefined') ? guessQueue.length : 0;
    let scanDelay = 120; // Default santai
    if (queueLen >= 5) {
      scanDelay = 25;   // Turbo saat banjir komentar
    } else if (queueLen >= 2) {
      scanDelay = 60;   // Gesit saat ada antrean
    }

    // 1. Update Top Input Row Preview with Guesser Avatar & Word
    const inputAvatar = document.getElementById('sqInputAvatar');
    const inputName = document.getElementById('sqInputName');
    const inputAvatarContainer = document.getElementById('sqInputAvatarContainer');
    
    if (inputAvatar) {
      applyAvatarToImg(inputAvatar, userData);
    }
    if (inputName) {
      inputName.textContent = (userData.nickname || userData.uniqueId || 'GUESSER').slice(0, 8);
    }
    if (inputAvatarContainer) {
      inputAvatarContainer.classList.add('show', 'active');
    }

    for (let c = 0; c < 5; c++) {
      const tile = document.getElementById('sqInputTile' + c);
      if (tile) {
        tile.textContent = guessUpper[c];
        tile.className = 'tile sq-tile sq-input-tile typed';
      }
    }

    // Record guess
    squarewordGuesses.push(guessUpper);

    const prevSolvedRows = [...squarewordSolvedRows];
    const prevSolvedCols = [...squarewordSolvedCols];

    let newRevealedInRound = 0;

    // 2. Downwards Scan Wave (Rows 0 to 4)
    for (let r = 0; r < 5; r++) {
      if (window.sounds && queueLen < 4) window.sounds.playScanRow(r);
      const rowElem = document.getElementById('sqRow_' + r);
      if (rowElem) {
        rowElem.classList.add('row-scanning');
      }

      const targetRowUpper = squarewordGrid[r].toUpperCase();
    let rowRevealedNew = false;
    const newlyRevealedCols = [];

    for (let c = 0; c < 5; c++) {
      if (guessUpper[c] === targetRowUpper[c]) {
        if (!squarewordRevealed[r][c]) {
          squarewordRevealed[r][c] = true;
          rowRevealedNew = true;
          newlyRevealedCols.push(c);
          newRevealedInRound++;

          // Award +5 pts per new green letter
          addPoints(userData, 5);
          if (!squarewordContributors[userData.uniqueId]) {
            squarewordContributors[userData.uniqueId] = { score: 0, letters: 0, words: 0, data: userData };
          }
          squarewordContributors[userData.uniqueId].score += 5;
          squarewordContributors[userData.uniqueId].letters += 1;
        }
      }
    }

    // Render revealed green tiles across the grid
    for (let c = 0; c < 5; c++) {
      const tile = document.getElementById('sqTile_' + r + '_' + c);
      if (tile && squarewordRevealed[r][c]) {
        tile.textContent = targetRowUpper[c];
        tile.className = 'tile sq-tile sq-puzzle-tile correct';
      }
    }

    newlyRevealedCols.forEach((c, index) => {
      if (window.sounds) window.sounds.playFlip(index);
      const tile = document.getElementById('sqTile_' + r + '_' + c);
      if (tile) {
        tile.classList.remove('sq-tile-flip');
        void tile.offsetWidth;
        tile.classList.add('sq-tile-flip');
      }
    });

    if (rowRevealedNew) {
      if (window.sounds) window.sounds.playGreenChime();
      showFloatingPoints(newlyRevealedCols.length * 5, 'sqRow_' + r);
      if (window.playHostAudio) playHostAudio('correct');
    }

    // Check if horizontal row r is fully solved (5 green)
    const isRowNowSolved = squarewordRevealed[r].every(v => v);
    if (isRowNowSolved && !prevSolvedRows[r]) {
      if (window.sounds) window.sounds.playRowSolved();
      squarewordSolvedRows[r] = true;
      if (rowElem) rowElem.classList.add('row-complete');

      // Reveal solver avatar on the left of this row
      const rowAvatarContainer = document.getElementById('sqRowAvatar_' + r);
      const rowAvatarImg = document.getElementById('sqRowAvatarImg_' + r);
      const rowAvatarName = document.getElementById('sqRowAvatarName_' + r);
      if (rowAvatarContainer && rowAvatarImg) {
        applyAvatarToImg(rowAvatarImg, userData);
        if (rowAvatarName) rowAvatarName.textContent = (userData ? (userData.nickname || userData.uniqueId || '') : '').slice(0, 8);
        rowAvatarContainer.classList.add('show');
      }

      // +15 bonus points for completing a horizontal row
      addPoints(userData, 15);
      if (!squarewordContributors[userData.uniqueId]) {
        squarewordContributors[userData.uniqueId] = { score: 0, letters: 0, words: 0, data: userData };
      }
      squarewordContributors[userData.uniqueId].score += 15;
      squarewordContributors[userData.uniqueId].words += 1;
      showFloatingPoints(15, 'sqRow_' + r);

      // Trigger wave animation on solved row
      for (let c = 0; c < 5; c++) {
        const tile = document.getElementById('sqTile_' + r + '_' + c);
        if (tile) {
          tile.classList.remove('sq-tile-wave');
          void tile.offsetWidth;
          tile.style.animationDelay = (c * 80) + 'ms';
          tile.classList.add('sq-tile-wave');
          setTimeout(() => {
            if (window.sounds && typeof window.sounds.playWaveTile === 'function') {
              window.sounds.playWaveTile(c, 5);
            }
          }, c * 80);
        }
      }
    }

    // Update yellow clue box for row r
    renderSquarewordRowClues(r, true);

    await new Promise(res => setTimeout(res, scanDelay));

    if (rowElem) {
      rowElem.classList.remove('row-scanning');
    }
  }

  // 3. Check Vertical Columns (0 to 4)
  for (let c = 0; c < 5; c++) {
    let isColNowSolved = true;
    for (let r = 0; r < 5; r++) {
      if (!squarewordRevealed[r][c]) {
        isColNowSolved = false;
        break;
      }
    }

    if (isColNowSolved && !prevSolvedCols[c]) {
      squarewordSolvedCols[c] = true;

      // +15 bonus points for completing a vertical column
      addPoints(userData, 15);
      if (!squarewordContributors[userData.uniqueId]) {
        squarewordContributors[userData.uniqueId] = { score: 0, letters: 0, words: 0, data: userData };
      }
      squarewordContributors[userData.uniqueId].score += 15;
      squarewordContributors[userData.uniqueId].words += 1;

      // Column wave animation
      for (let r = 0; r < 5; r++) {
        const tile = document.getElementById('sqTile_' + r + '_' + c);
        if (tile) {
          tile.classList.remove('sq-tile-wave');
          void tile.offsetWidth;
          tile.style.animationDelay = (r * 80) + 'ms';
          tile.classList.add('sq-tile-wave');
        }
      }
      const colWaveDelay = (queueLen >= 3) ? 80 : 250;
      await new Promise(res => setTimeout(res, colWaveDelay));
    }
  }

  // 4. Save and Render Last Guess Row (Avatar + 5 plain letter tiles, NO background color)
  lastSquarewordGuess = guessUpper;
  lastSquarewordUser = userData;
  renderSquarewordLastGuess();

  // Clear Top Input Row (Letters and Avatar disappear after moving to bottom)
  for (let c = 0; c < 5; c++) {
    const tile = document.getElementById('sqInputTile' + c);
    if (tile) {
      tile.textContent = '';
      tile.className = 'tile sq-tile sq-input-tile';
    }
  }
  if (inputAvatarContainer) {
    inputAvatarContainer.classList.remove('show', 'active');
  }

  // Ensure all revealed tiles across ALL rows stay permanently green
  renderSquarewordGrid();
  } finally {
    isSquarewordScanning = false;
  }

  // 5. Check Win Condition (All 25 tiles revealed)
  let allTilesSolved = true;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (!squarewordRevealed[r][c]) {
        allTilesSolved = false;
        break;
      }
    }
    if (!allTilesSolved) break;
  }

  if (allTilesSolved) {
    isGameOver = true;

    // +50 Final Solver Winner Bonus
    addPoints(userData, 50);
    if (!squarewordContributors[userData.uniqueId]) {
      squarewordContributors[userData.uniqueId] = { score: 0, letters: 0, words: 0, data: userData };
    }
    squarewordContributors[userData.uniqueId].score += 50;

    // Determine MVP
    let maxScore = 0;
    let mvpData = userData;
    Object.values(squarewordContributors).forEach(s => {
      if (s.score > maxScore) {
        maxScore = s.score;
        mvpData = s.data;
      }
    });

    if (window.sounds) window.sounds.playWin();
    if (window.playHostAudio) playHostAudio('win');

    // Display Multi-Winner / Contributors Overlay
    setTimeout(() => {
      const multiWinList = document.getElementById('multiWinList');
      const multiWinTitle = document.getElementById('multiWinTitle');
      if (multiWinTitle) multiWinTitle.textContent = '🎉 KOTAK KATA 5×5 SELESAI!';

      if (multiWinList) {
        multiWinList.innerHTML = '';
        const sortedContributors = Object.values(squarewordContributors).sort((a, b) => b.score - a.score);

        sortedContributors.slice(0, 6).forEach((item, rank) => {
          const isMvp = (mvpData && item.data.uniqueId === mvpData.uniqueId);
          const rowDiv = document.createElement('div');
          rowDiv.className = 'multi-win-item ' + (isMvp ? 'mvp' : '');
          rowDiv.innerHTML = `
            <img class="multi-win-avatar" src="${item.data.profilePictureUrl || DEFAULT_VIEWER_AVATAR}" alt="Avatar">
            <div class="multi-win-info">
              <div class="multi-win-name">${item.data.nickname || item.data.uniqueId || 'Anon'}${isMvp ? ' 👑 (MVP)' : ''}</div>
              <div class="multi-win-word">${item.letters} Huruf • ${item.words} Baris/Kolom</div>
            </div>
            <div class="multi-win-points">+${item.score} Pts</div>
          `;
          multiWinList.appendChild(rowDiv);
        });
      }

      triggerWinTransition(9000, true);
    }, 2400);
  }
}
