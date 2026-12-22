function updateBestGuessUI() {
  const container = document.getElementById('bestGuessBoard');
  if (!container) return;
  
  if (!bestGuess) {
    container.innerHTML = '<div style="color: rgba(255,255,255,0.4); font-size: 13px; padding: 5px;">Belum ada tebakan valid</div>';
    return;
  }
  
  let html = `<div style="display: grid; grid-template-columns: 1fr repeat(${bestGuess.word.length}, 1fr) repeat(3, 1fr); gap: 8px; width: 100%; align-items: center; justify-items: center; padding-top: 5px;">`;
  
  // Spacer for avatar column
  html += `<div style="min-width: 0; min-height: 0; width: 100%;"></div>`;

  const isAllRed = bestGuess.a === bestGuess.word.length;
  const extraStyle = isAllRed 
    ? 'background-color: rgba(220, 38, 38, 0.25); border: 2px solid rgba(220, 38, 38, 0.4); color: rgba(255, 255, 255, 0.4);' 
    : '';

  for (let i = 0; i < bestGuess.word.length; i++) {
    html += `<div class="tile blind" style="aspect-ratio: 1/1; height: auto; width: 100%; border-radius: 6px; font-size: 1.1rem; min-width: 0; min-height: 0; display:flex; align-items:center; justify-content:center; ${extraStyle}">${bestGuess.word[i]}</div>`;
  }
  if (window.w500UseMastermind) {
    html += `<div class="mastermind-container" style="grid-column: span 3; width: 100%; height: auto; aspect-ratio: 3/1; margin: 0;">`;
    for (let m=0; m<bestGuess.c; m++) { html += `<div class="mm-block green"></div>`; }
    for (let m=0; m<bestGuess.p; m++) { html += `<div class="mm-block yellow"></div>`; }
    for (let m=0; m<bestGuess.a; m++) { html += `<div class="mm-block red"></div>`; }
    html += `</div></div>`;
  } else {
    html += `
      <div class="w500-count green" style="aspect-ratio: 1/1; height: auto; width: 100%; border-radius: 6px; font-size: 1rem; min-width: 0; min-height: 0;">${bestGuess.c}</div>
      <div class="w500-count yellow" style="aspect-ratio: 1/1; height: auto; width: 100%; border-radius: 6px; font-size: 1rem; min-width: 0; min-height: 0;">${bestGuess.p}</div>
      <div class="w500-count red" style="aspect-ratio: 1/1; height: auto; width: 100%; border-radius: 6px; font-size: 1rem; min-width: 0; min-height: 0;">${bestGuess.a}</div>
    </div>`;
  }
  container.innerHTML = html;
}

// ─── Word500 Sorted Board ───
function createWord500RowEl(guessData, isLatest, revealAllColors = false) {
  const row = document.createElement('div');
  row.className = 'board-row w500-row' + (isLatest ? ' w500-latest-row' : '');
  if (isLatest && isGameAnimationsEnabled) {
    row.classList.add('pop-in');
  }
  const avatar = document.createElement('img');
  avatar.className = 'guesser-avatar' + (isLatest && isGameAnimationsEnabled ? ' spring-in' : '');
  applyAvatarToImg(avatar, guessData.userData);
  avatar.classList.add('show');
  row.appendChild(avatar);
  applyGuesserStreakVisual(row, avatar, guessData.userData);
  const isAllRed = guessData.a === guessData.word.length;
  
  let statuses = null;
  if (revealAllColors) {
    statuses = getWordleFeedback(guessData.word, currentWord);
  }

  for (let j = 0; j < guessData.word.length; j++) {
    const tile = document.createElement('div');
    const letter = guessData.word[j];
    
    if (revealAllColors && statuses) {
      tile.className = `tile ${statuses[j]}`;
    } else {
      tile.className = 'tile blind';
      if (isAllRed || knownAbsentLetters.has(letter)) {
        tile.style.backgroundColor = 'rgba(220, 38, 38, 0.25)';
        tile.style.borderColor = 'rgba(220, 38, 38, 0.4)';
        tile.style.color = 'rgba(255, 255, 255, 0.4)';
      }
    }
    tile.textContent = letter;
    if (currentGameMode === 'colorfit') {
      tile.classList.add(`color-${letter.toLowerCase()}`);
    }
    row.appendChild(tile);
  }
  if (window.w500UseMastermind) {
    const mmContainer = document.createElement('div');
    mmContainer.className = 'mastermind-container';
    for (let m=0; m<guessData.c; m++) { const b=document.createElement('div'); b.className='mm-block green'; mmContainer.appendChild(b); }
    for (let m=0; m<guessData.p; m++) { const b=document.createElement('div'); b.className='mm-block yellow'; mmContainer.appendChild(b); }
    for (let m=0; m<guessData.a; m++) { const b=document.createElement('div'); b.className='mm-block red'; mmContainer.appendChild(b); }
    row.appendChild(mmContainer);
  } else {
    const greenClue = document.createElement('div');
    greenClue.className = 'w500-count green';
    greenClue.textContent = guessData.c;
    const yellowClue = document.createElement('div');
    yellowClue.className = 'w500-count yellow';
    yellowClue.textContent = guessData.p;
    const redClue = document.createElement('div');
    redClue.className = 'w500-count red';
    redClue.textContent = guessData.a;
    row.appendChild(greenClue);
    row.appendChild(yellowClue);
    row.appendChild(redClue);
  }
  return row;
}

function createEmptyW500Row(idx) {
  const row = document.createElement('div');
  row.className = 'board-row w500-row';
  row.id = `row-empty-${idx}`;
  const avatar = document.createElement('img');
  avatar.className = 'guesser-avatar';
  row.appendChild(avatar);
  for (let j = 0; j < WORD_LENGTH; j++) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.style.cursor = 'pointer';
    tile.onclick = function() {
      if (!currentWord) return;
      if (tile.textContent === '') {
        tile.textContent = currentWord[j];
        tile.classList.add('present');
        tile.style.transform = 'scale(1.1)';
        setTimeout(() => tile.style.transform = 'scale(1)', 200);
        if (window.playHostAudio) playHostAudio('click');
      }
    };
    row.appendChild(tile);
  }
  if (window.w500UseMastermind) {
    const mmContainer = document.createElement('div');
    mmContainer.className = 'mastermind-container';
    for (let m=0; m<WORD_LENGTH; m++) {
      const b=document.createElement('div'); b.className='mm-block empty'; mmContainer.appendChild(b);
    }
    row.appendChild(mmContainer);
  } else {
    const classes = ['green', 'yellow', 'red'];
    for (let k = 0; k < 3; k++) {
      const clue = document.createElement('div');
      clue.className = `w500-count ${classes[k]}`;
      row.appendChild(clue);
    }
  }
  return row;
}

function renderWord500Board(revealAllColors = false) {
  document.querySelectorAll('.is-invalid-tooltip').forEach(el => {
    if (el._fadeTimer) clearTimeout(el._fadeTimer);
    if (el._removeTimer) clearTimeout(el._removeTimer);
    el.remove();
  });
  board.innerHTML = '';
  word500PendingInvalidRow = null; // DOM-nya sudah dihapus oleh innerHTML=''
  board.classList.add('w500-board');

  const DISPLAY_ROWS = getDisplayRows();
  document.documentElement.style.setProperty('--display-rows', DISPLAY_ROWS);
  
  knownAbsentLetters.clear();
  for (const g of word500History) {
      if (g.a === g.word.length) {
          for (const char of g.word) knownAbsentLetters.add(char);
      }
  }

  if (word500History.length === 0) {
    for (let i = 0; i < DISPLAY_ROWS; i++) board.appendChild(createEmptyW500Row(i));
    return;
  }

  // Baris paling atas: tebakan terbaru
  const latest = word500History[word500History.length - 1];
  board.appendChild(createWord500RowEl(latest, true, revealAllColors));

  // Di bawahnya: semua tebakan, diurutkan dari skor tertinggi
  const previous = word500History
    .slice() // copy
    .sort((a, b) => b.c - a.c || b.p - a.p || a.a - b.a);

  const slots = DISPLAY_ROWS - 1;
  const toShow = previous.slice(0, slots);
  for (const g of toShow) board.appendChild(createWord500RowEl(g, false, revealAllColors));

  // Isi sisa dengan baris kosong
  for (let i = toShow.length; i < DISPLAY_ROWS - 1; i++) board.appendChild(createEmptyW500Row(i));
}

// ─── WordFit Board ───
function createWordFitRowEl(guessData, isLatest, revealAllColors = false) {
  const row = document.createElement('div');
  row.className = 'board-row wordfit-row' + (isLatest ? ' wordfit-latest-row' : '');
  if (isLatest && isGameAnimationsEnabled) {
    row.classList.add('pop-in');
  }
  const avatar = document.createElement('img');
  avatar.className = 'guesser-avatar' + (isLatest && isGameAnimationsEnabled ? ' spring-in' : '');
  applyAvatarToImg(avatar, guessData.userData);
  avatar.classList.add('show');
  row.appendChild(avatar);
  applyGuesserStreakVisual(row, avatar, guessData.userData);
  const isAllRed = guessData.a === guessData.word.length;
  
  let statuses = null;
  if (revealAllColors) {
    statuses = getWordleFeedback(guessData.word, currentWord);
  }

  for (let j = 0; j < guessData.word.length; j++) {
    const tile = document.createElement('div');
    const letter = guessData.word[j];
    
    if (revealAllColors && statuses) {
      tile.className = `tile ${statuses[j]}`;
    } else {
      tile.className = 'tile blind';
      if (isAllRed || knownAbsentLetters.has(letter)) {
        tile.style.backgroundColor = 'rgba(220, 38, 38, 0.25)';
        tile.style.borderColor = 'rgba(220, 38, 38, 0.4)';
        tile.style.color = 'rgba(255, 255, 255, 0.4)';
      }
    }
    tile.textContent = letter;
    if (currentGameMode === 'colorfit') {
      tile.classList.add(`color-${letter.toLowerCase()}`);
    }
    row.appendChild(tile);
  }
  
  // Exact matches indicator
  const greenClue = document.createElement('div');
  greenClue.className = 'wordfit-count ' + (guessData.c > 0 ? 'green' : 'zero');
  greenClue.textContent = guessData.c;
  
  // Partial matches indicator
  const yellowClue = document.createElement('div');
  yellowClue.className = 'wordfit-count ' + (guessData.p > 0 ? 'yellow' : 'zero');
  yellowClue.textContent = guessData.p;
  
  row.appendChild(greenClue);
  row.appendChild(yellowClue);

  return row;
}

function createEmptyWordFitRow(idx) {
  const row = document.createElement('div');
  row.className = 'board-row wordfit-row';
  row.id = `row-empty-wf-${idx}`;
  const avatar = document.createElement('img');
  avatar.className = 'guesser-avatar';
  row.appendChild(avatar);
  
  for (let j = 0; j < WORD_LENGTH; j++) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.style.cursor = 'pointer';
    tile.onclick = function() {
      if (!currentWord) return;
      if (tile.textContent === '') {
        tile.textContent = currentWord[j];
        tile.classList.add('present');
        tile.style.transform = 'scale(1.1)';
        setTimeout(() => tile.style.transform = 'scale(1)', 200);
        if (window.playHostAudio) playHostAudio('click');
      }
    };
    row.appendChild(tile);
  }
  
  const exactClue = document.createElement('div');
  exactClue.className = 'wordfit-count empty-clue';
  const partialClue = document.createElement('div');
  partialClue.className = 'wordfit-count empty-clue';
  
  row.appendChild(exactClue);
  row.appendChild(partialClue);
  
  return row;
}

function renderWordFitBoard(revealAllColors = false) {
  document.querySelectorAll('.is-invalid-tooltip').forEach(el => {
    if (el._fadeTimer) clearTimeout(el._fadeTimer);
    if (el._removeTimer) clearTimeout(el._removeTimer);
    el.remove();
  });
  board.innerHTML = '';
  word500PendingInvalidRow = null; // Reusing word500 logic for invalid row
  board.classList.add('w500-board'); // Use same general board styling

  const DISPLAY_ROWS = getDisplayRows();
  document.documentElement.style.setProperty('--display-rows', DISPLAY_ROWS);
  
  knownAbsentLetters.clear();
  for (const g of word500History) {
      if (g.a === g.word.length) {
          for (const char of g.word) knownAbsentLetters.add(char);
      }
  }

  if (word500History.length === 0) {
    for (let i = 0; i < DISPLAY_ROWS; i++) board.appendChild(createEmptyWordFitRow(i));
    return;
  }

  const latest = word500History[word500History.length - 1];
  board.appendChild(createWordFitRowEl(latest, true, revealAllColors));

  const previous = word500History
    .slice()
    .sort((a, b) => b.c - a.c || b.p - a.p || a.a - b.a);

  const slots = DISPLAY_ROWS - 1;
  const toShow = previous.slice(0, slots);
  for (const g of toShow) board.appendChild(createWordFitRowEl(g, false, revealAllColors));

  for (let i = toShow.length; i < DISPLAY_ROWS - 1; i++) board.appendChild(createEmptyWordFitRow(i));
}

// ─── Word500 & Word Fit Gift Peek Clue Handler ───
function triggerGiftPeekClue(senderName, giftName, durationMs) {
  if (!isW500GiftPeekEnabled) return;
  if (currentGameMode !== 'word500' && currentGameMode !== 'wordfit' && currentGameMode !== 'colorfit') return;
  if (isGameOver) return;

  if (!word500History || word500History.length === 0) {
    showToast('Buat tebakan dulu untuk membuka bantuan warna ubin!', 3000);
    return;
  }

  const duration = (typeof durationMs === 'number' && durationMs > 0) ? durationMs : giftPeekDurationMs;
  const durSeconds = Math.round(duration / 1000);

  // Jika gift datang beruntun, batalkan timer sebelumnya dan perpanjang waktu intip
  if (giftPeekTimer) {
    clearTimeout(giftPeekTimer);
    giftPeekTimer = null;
  }

  isGiftPeekActive = true;
  if (typeof window !== 'undefined') window.isGiftPeekActive = true;

  // Buka seluruh warna ubin di board Word500 / Word Fit
  if (currentGameMode === 'wordfit') {
    renderWordFitBoard(true);
  } else {
    renderWord500Board(true);
  }

  const boardEl = document.getElementById('board');
  if (boardEl) boardEl.classList.add('is-gift-peek');

  // Efek suara sintesis lembut
  if (window.sounds && typeof window.sounds.playGreenChime === 'function') {
    window.sounds.playGreenChime();
  }

  showToast(`Bantuan warna ubin terbuka ${durSeconds} detik!`, 3500);

  // Kembalikan ubin ke blind mode setelah durasi selesai
  giftPeekTimer = setTimeout(() => {
    isGiftPeekActive = false;
    if (typeof window !== 'undefined') window.isGiftPeekActive = false;
    giftPeekTimer = null;

    const bEl = document.getElementById('board');
    if (bEl) bEl.classList.remove('is-gift-peek');

    // Hanya kembalikan ke blind jika ronde masih berjalan
    if (!isGameOver) {
      if (currentGameMode === 'wordfit') {
        renderWordFitBoard(false);
      } else if (currentGameMode === 'word500' || currentGameMode === 'colorfit') {
        renderWord500Board(false);
      }
    }
  }, duration);
}
window.triggerGiftPeekClue = triggerGiftPeekClue;

function toggleW500GiftPeek(val) {
  isW500GiftPeekEnabled = !!val;
  try { localStorage.setItem('wordle_w500_gift_peek', isW500GiftPeekEnabled); } catch(e) {}
  const toggle = document.getElementById('w500GiftPeekToggle');
  if (toggle) toggle.checked = isW500GiftPeekEnabled;

  if (!isW500GiftPeekEnabled && isGiftPeekActive) {
    if (giftPeekTimer) { clearTimeout(giftPeekTimer); giftPeekTimer = null; }
    isGiftPeekActive = false;
    if (typeof window !== 'undefined') window.isGiftPeekActive = false;
    const bEl = document.getElementById('board');
    if (bEl) bEl.classList.remove('is-gift-peek');
    if (!isGameOver) {
      if (currentGameMode === 'wordfit') renderWordFitBoard(false);
      else if (currentGameMode === 'word500' || currentGameMode === 'colorfit') renderWord500Board(false);
    }
  }

  if (typeof localSocket !== 'undefined' && localSocket && localSocket.emit) {
    localSocket.emit('update-game-settings', { w500GiftPeek: isW500GiftPeekEnabled });
  }
}
window.toggleW500GiftPeek = toggleW500GiftPeek;

// Render Word Tango Letter Pool in a 2-row pyramid, hiding used letters
function renderTangoPool() {
  const chipsDiv = document.getElementById('tangoPoolChips');
  if (!chipsDiv) return;
  chipsDiv.innerHTML = '';

  const available = wordTangoPool.filter(item => !item.used);
  if (available.length === 0) return;

  const N = available.length;
  let topCount = Math.floor(N / 2);
  if (topCount === 0 && N > 0) topCount = 1;
  
  const topRow = available.slice(0, topCount);
  const bottomRow = available.slice(topCount);

  const makeRowEl = (chips) => {
    const rowEl = document.createElement('div');
    rowEl.className = 'tango-pool-row';
    rowEl.style.display = 'flex';
    rowEl.style.justifyContent = 'center';
    rowEl.style.gap = '8px';
    rowEl.style.marginBottom = '8px';
    chips.forEach(item => {
      const chip = document.createElement('div');
      chip.className = 'tango-chip';
      chip.id = `tango-chip-${item.id}`;
      chip.textContent = item.char;
      rowEl.appendChild(chip);
    });
    return rowEl;
  };

  if (topRow.length > 0) chipsDiv.appendChild(makeRowEl(topRow));
  if (bottomRow.length > 0) {
    const bEl = makeRowEl(bottomRow);
    bEl.style.marginBottom = '0';
    chipsDiv.appendChild(bEl);
  }
}

// Initialize Board
function initBoard() {
  document.querySelectorAll('.is-invalid-tooltip').forEach(el => {
    if (el._fadeTimer) clearTimeout(el._fadeTimer);
    if (el._removeTimer) clearTimeout(el._removeTimer);
    el.remove();
  });
  board.innerHTML = '';
  board.className = '';
  if (typeof resetVirtualKeyboard === 'function') resetVirtualKeyboard();
  const colorLegend = document.getElementById('colorFitLegend');
  if (colorLegend) colorLegend.style.display = (currentGameMode === 'colorfit') ? 'flex' : 'none';
  if (currentGameMode === 'colorfit') board.parentElement.classList.add('colorfit-mode');
  else board.parentElement.classList.remove('colorfit-mode');

  if (currentGameMode === 'squareword') {
    initSquarewordBoard();
    return;
  }

  if (currentGameMode === 'wordladder') {
    renderWordLadderBoard();
    return;
  }

  if (currentGameMode === 'wordfit' || currentGameMode === 'colorfit') {
    renderWordFitBoard();
    return;
  } else if (currentGameMode === 'word500') {
    renderWord500Board();
    return;
  } else if (currentGameMode === 'wordtango') {
    board.classList.add('tango-board');
    for (let i = 0; i < 4; i++) {
      const target = wordTangoTargets[i];
      if (!target) continue;
      const row = document.createElement('div');
      row.className = 'tango-row';
      row.id = `tango-row-${i}`;

      // Left Solver Avatar (reserved slot, hidden via CSS until solved)
      const avatar = document.createElement('img');
      avatar.className = 'guesser-avatar tango-avatar';
      avatar.id = `avatar-tango-${i}`;
      row.appendChild(avatar);

      // Center Tiles
      const tilesDiv = document.createElement('div');
      tilesDiv.className = 'tango-tiles';
      for (let j = 0; j < target.length; j++) {
        const tile = document.createElement('div');
        tile.className = 'tile';
        tile.id = `tango-tile-${i}-${j}`;
        if (target.missingIndices.includes(j)) {
          tile.classList.add('tango-slot');
          tile.textContent = '';
        } else {
          tile.classList.add('tango-revealed');
          tile.textContent = target.word[j];
        }
        tilesDiv.appendChild(tile);
      }
      row.appendChild(tilesDiv);

      board.appendChild(row);
    }

    // Render Letter Pool Chips in 2-row pyramid
    renderTangoPool();
    return;
  }

  const rows = getDisplayRows();
  document.documentElement.style.setProperty('--display-rows', rows);
  for (let i = 0; i < rows; i++) {
    board.appendChild(createEmptyBoardRow(i));
  }
}

function createEmptyBoardRow(i) {
  const row = document.createElement('div');
  row.className = 'board-row';
  row.id = `row-empty-${i}`;
  
  // Avatar for the row
  const avatar = document.createElement('img');
  avatar.className = 'guesser-avatar';
  avatar.id = `avatar-empty-${i}`;
  row.appendChild(avatar);

  for (let j = 0; j < WORD_LENGTH; j++) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.id = `tile-empty-${i}-${j}`;
    
    tile.style.cursor = 'pointer';
    tile.onclick = function() {
      if (!currentWord || currentGameMode === 'wordgrid' || currentGameMode === 'wordtango') return;
      let targetWord = currentWord;
      if (currentGameMode === 'fillblanks' && fillBlanksTargets[i]) {
        targetWord = fillBlanksTargets[i].word;
      }
      if (targetWord && targetWord[j] && tile.textContent === '') {
        tile.textContent = targetWord[j];
        tile.classList.add('correct'); // Hint color (green)
        tile.style.transform = 'scale(1.1)';
        setTimeout(() => tile.style.transform = 'scale(1)', 200);
        if (window.playHostAudio) playHostAudio('click');
      }
    };

    if (currentGameMode === 'fillblanks' && fillBlanksTargets[i]) {
      const clue = fillBlanksTargets[i].clues[j];
      if (clue) {
        tile.textContent = clue.char;
        tile.classList.add(clue.status);
      }
    }
    row.appendChild(tile);
  }

  // Word500/600: add feedback placeholders
  if (currentGameMode === 'word500') {
    row.classList.add('w500-row');
    if (window.w500UseMastermind) {
      const mmContainer = document.createElement('div');
      mmContainer.className = 'mastermind-container';
      for (let m = 0; m < WORD_LENGTH; m++) {
        const b = document.createElement('div');
        b.className = 'mm-block empty';
        mmContainer.appendChild(b);
      }
      row.appendChild(mmContainer);
    } else {
      const classes = ['green', 'yellow', 'red'];
      for (let k = 0; k < 3; k++) {
        const clue = document.createElement('div');
        clue.className = `w500-count ${classes[k]}`;
        row.appendChild(clue);
      }
    }
  }

  return row;
}

function initHintBoard() {
  const hintBoard = document.getElementById('hintBoard');
  hintBoard.innerHTML = '<div class="hint-spacer"></div>';
  for(let i=0; i<WORD_LENGTH; i++) {
    const tile = document.createElement('div');
    tile.className = 'hint-tile';
    tile.id = `hint-${i}`;
    hintBoard.appendChild(tile);
  }
}

// Rotating Instructions & !myrank system
let rankCooldowns = {};
let rankMessageQueue = [];
let isShowingRankMsg = false;
let instructionTimer = null;
let currentInstructionIndex = 0;

function getInstructionText() {
  const steps = [];
  
  // 1. Guessing / Tango / Fillblanks
  steps.push(() => {
    if (currentGameMode === 'wordtango') {
      if (lastLang === 'id') return `Ketik kata dari Letter Pool di komentar!`;
      if (lastLang === 'mixed') return `Ketik kata dari Letter Pool! / Type words from Letter Pool!`;
      return `Type complete words from the Letter Pool in chat!`;
    }
    if (currentGameMode === 'fillblanks') {
      if (lastLang === 'id') return `Tebak kata ${WORD_LENGTH} huruf untuk mengisi baris kosong!`;
      if (lastLang === 'mixed') return `Tebak kata untuk isi baris kosong! / Guess to fill the blanks!`;
      return `Guess a ${WORD_LENGTH}-letter word to fill the blanks!`;
    }
    if (currentGameMode === 'wordgrid') {
      if (lastLang === 'id') return `Ketik kata yang sesuai dengan kriteria baris & kolom!`;
      if (lastLang === 'mixed') return `Ketik kata sesuai kriteria! / Type words matching clues!`;
      return `Type a word that matches the row & column clues!`;
    }
    if (currentGameMode === 'wanderwords') {
      if (lastLang === 'en') return `Connect letters in path (no diagonals)!`;
      if (lastLang === 'mixed') return `Ikuti jalur huruf! / Connect path (no diagonal)!`;
      return `Tebak kata ikuti jalur huruf (tanpa diagonal)!`;
    }
    if (currentGameMode === 'cascadle') {
      if (lastLang === 'id') return `Tebak kata bertahap dari 3 sampai 7 huruf!`;
      if (lastLang === 'mixed') return `Tebak kata bertahap 3-7 huruf! / Guess 3 to 7 letter ladder!`;
      return `Guess words cascading from 3 to 7 letters!`;
    }
    if (currentGameMode === 'betweenle') {
      if (lastLang === 'id') return `Tebak kata alfabetis di antara batas atas & batas bawah!`;
      if (lastLang === 'mixed') return `Tebak kata di antara 2 batas! / Guess word between bounds!`;
      return `Guess the secret word alphabetically between the two bounds!`;
    }
    if (currentGameMode === 'wordmatch') {
      const len = wordMatchCurrentWord ? wordMatchCurrentWord.length : 5;
      if (lastLang === 'id') return `Tebak kata ${len} huruf! Semakin mirip, makin tinggi % barnya!`;
      if (lastLang === 'mixed') return `Tebak kata ${len} huruf! / Guess the ${len}-letter word!`;
      return `Guess the ${len}-letter word! Closer guess gives higher % bar!`;
    }
    if (currentGameMode === 'wordpyramid') {
      const prevStep = (wordPyramidSolvedSteps && wordPyramidSolvedSteps.length > 0) ? wordPyramidSolvedSteps[wordPyramidSolvedSteps.length - 1] : null;
      const prevWord = prevStep ? prevStep.word : (wordPyramidBaseWord || '2 huruf');
      if (lastLang === 'id') return `Susun kata ${wordPyramidCurrentLevel} huruf dari "${prevWord}" + 1 huruf baru!`;
      if (lastLang === 'mixed') return `Susun ${wordPyramidCurrentLevel} huruf dari "${prevWord}" + 1 huruf!`;
      return `Form a ${wordPyramidCurrentLevel}-letter word from "${prevWord}" + 1 new letter!`;
    }
    if (currentGameMode === 'sambungkata') {
      if (sambungKataPhase === 'lobby') {
        if (lastLang === 'mixed') return `Ketik JOIN untuk duduk di meja! / Type JOIN to sit at table!`;
        if (lastLang === 'en') return `Type JOIN in chat to take a seat at the round table!`;
        return `Ketik JOIN di komentar untuk duduk di Meja Bundar!`;
      } else {
        if (lastLang === 'mixed') return `Sambung kata sesuai giliranmu! / Chain words on your turn!`;
        if (lastLang === 'en') return `Chain words when it's your turn at the round table!`;
        return `Sambung kata sesuai giliran di Meja Bundar!`;
      }
    }
    if (currentGameMode === 'absurdle') {
      if (lastLang === 'id') return `Tebak kata ${WORD_LENGTH} huruf & pojokkan AI!`;
      if (lastLang === 'mixed') return `Taklukkan AI! / Corner the AI (${WORD_LENGTH} letters)!`;
      return `Guess ${WORD_LENGTH}-letter words to corner the AI!`;
    }
    if (currentGameMode === 'xordle') {
      if (lastLang === 'id') return `Tebak 2 kata ${WORD_LENGTH} huruf (tanpa huruf sama)!`;
      if (lastLang === 'mixed') return `Tebak 2 kata ${WORD_LENGTH} huruf! / Guess 2 ${WORD_LENGTH}-letter words!`;
      return `Guess 2 ${WORD_LENGTH}-letter words with no shared letters!`;
    }
    if (currentGameMode === 'warmle') {
      if (lastLang === 'id') return `Kuning = meleset 1–3 huruf di urutan A–Z (mis. D dekat A–G)`;
      if (lastLang === 'mixed') return `Kuning = meleset 1–3 huruf A–Z! / Yellow = 1–3 letters away!`;
      return `Yellow = 1–3 letters away in A–Z (e.g. D is near A–G)`;
    }
    if (currentGameMode === 'shuntle') {
      if (lastLang === 'id') return `Tebak kata 4–7 huruf di kolom komentar!`;
      if (lastLang === 'mixed') return `Tebak kata 4–7 huruf! / Guess a 4–7 letter word!`;
      return `Guess any 4–7 letter word in chat!`;
    }
    if (currentGameMode === 'symble') {
      if (lastLang === 'id') return `Pecahkan 3 simbol sandi & tebak kata ${WORD_LENGTH} huruf!`;
      if (lastLang === 'mixed') return `Pecahkan 3 simbol sandi (${WORD_LENGTH} huruf)! / Crack the 3 symbols!`;
      return `Crack the 3 mystery symbols & guess the ${WORD_LENGTH}-letter word!`;
    }
    if (currentGameMode === 'fibble') {
      if (lastLang === 'id') return `Tiap baris ada 4 warna jujur & 1 WARNA BOHONG!`;
      if (lastLang === 'mixed') return `4 Warna Jujur & 1 Warna Bohong! / 4 true & 1 lying color!`;
      return `Every row has 4 true tile colors & 1 LYING COLOR!`;
    }
    if (lastLang === 'id') return `Ketik kata ${WORD_LENGTH} huruf di komentar untuk menebak!`;
    if (lastLang === 'mixed') return `Ketik kata ${WORD_LENGTH} huruf di komentar! / Type a ${WORD_LENGTH}-letter word!`;
    return `Type a ${WORD_LENGTH}-letter word in chat to guess!`;
  });
  
  // 2. Rank Check
  steps.push(() => {
    if (lastLang === 'id') return `Ketik !myrank untuk cek rank & poin kamu!`;
    if (lastLang === 'mixed') return `Ketik !myrank untuk cek poin! / Type !myrank to check points!`;
    return `Type !myrank to check your rank and points!`;
  });
  
  // 3. Request Music (only if enabled)
  if (musicSettings.requestsEnabled !== false) {
    steps.push(() => {
      if (lastLang === 'id') return `Ketik !play&nbsp;<b>judul lagu</b>&nbsp;untuk request musik <i class="fa-solid fa-music" style="color:#38bdf8;margin-left:4px;"></i>`;
      if (lastLang === 'mixed') return `Ketik !play&nbsp;<b>judul</b>&nbsp;untuk musik! / Type !play&nbsp;<b>title</b>&nbsp;for music!`;
      return `Type !play&nbsp;<b>song title</b>&nbsp;in chat to request music <i class="fa-solid fa-music" style="color:#38bdf8;margin-left:4px;"></i>`;
    });
  }
  
  // 4. Social / Engagement (disembunyikan saat Mode Aman OCR aktif)
  const includeSocialStep = !(typeof isOcrSafeMode !== 'undefined' && isOcrSafeMode);
  if (includeSocialStep) {
    steps.push(() => {
      if (lastLang === 'id') return `Tap-tap layar &amp; follow live ini ya! <i class="fa-solid fa-heart" style="color:#fe2c55;margin-left:4px;"></i>`;
      if (lastLang === 'mixed') return `Tap layar &amp; follow! / Tap &amp; follow! <i class="fa-solid fa-heart" style="color:#fe2c55;margin-left:4px;"></i>`;
      return `Tap the screen &amp; follow this live! <i class="fa-solid fa-heart" style="color:#fe2c55;margin-left:4px;"></i>`;
    });
  }
  
  const stepIdx = currentInstructionIndex % steps.length;
  const isFollowStep = includeSocialStep && (stepIdx === steps.length - 1);
  return {
    text: steps[stepIdx](),
    isFollowStep: isFollowStep
  };
}

function startInstructionRotation() {
  if (instructionTimer) clearInterval(instructionTimer);
  
  const updateText = () => {
    const res = getInstructionText();
    const instEl = document.querySelector('.instruction');
    if (instEl) {
      instEl.classList.remove('fade-in');
      instEl.classList.add('fade-out');
      setTimeout(() => {
        instEl.innerHTML = res.text;
        instEl.style.color = 'var(--text-muted)';
        void instEl.offsetWidth; // Trigger reflow for smooth transition
        instEl.classList.remove('fade-out');
        instEl.classList.add('fade-in');
      }, 300);
    }
    
    currentInstructionIndex++;
  };
  
  // Initial display
  const initialRes = getInstructionText();
  const initialInstEl = document.querySelector('.instruction');
  if (initialInstEl) {
    initialInstEl.innerHTML = initialRes.text;
    initialInstEl.style.color = 'var(--text-muted)';
    initialInstEl.classList.add('fade-in');
  }
  currentInstructionIndex++;

  instructionTimer = setInterval(updateText, 5000); // Switch every 5s
}

// ── SISTEM NOTIFIKASI TOAST !myrank (TANPA WEEKLY & DI BAWAH DENGAN TOAST) ──
function showRankToast(data) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  // Anti-flooding: maksimal 3 toast di layar
  const activeToasts = container.querySelectorAll('.toast');
  if (activeToasts.length >= 3) {
    activeToasts[0].remove();
  }

  const toast = document.createElement('div');
  toast.className = 'toast toast-rank';

  let rankBadgeHtml = '';
  let borderHighlight = 'rgba(56, 189, 248, 0.45)';
  if (data.sessionRank === 1) {
    rankBadgeHtml = `<span class="toast-rank-badge rank-1"><i class="fa-solid fa-crown"></i> Rank #1</span>`;
    borderHighlight = 'rgba(245, 158, 11, 0.65)';
  } else if (data.sessionRank === 2) {
    rankBadgeHtml = `<span class="toast-rank-badge rank-2">Rank #2</span>`;
    borderHighlight = 'rgba(203, 213, 225, 0.6)';
  } else if (data.sessionRank === 3) {
    rankBadgeHtml = `<span class="toast-rank-badge rank-3">Rank #3</span>`;
    borderHighlight = 'rgba(217, 119, 6, 0.6)';
  } else if (data.sessionRank !== '-') {
    rankBadgeHtml = `<span class="toast-rank-badge rank-n">Rank #${data.sessionRank}</span>`;
    borderHighlight = 'rgba(56, 189, 248, 0.45)';
  } else {
    rankBadgeHtml = `<span class="toast-rank-badge rank-none">Belum Masuk Rank</span>`;
    borderHighlight = 'rgba(148, 163, 184, 0.35)';
  }

  toast.style.borderColor = borderHighlight;
  toast.innerHTML = `
    <div class="toast-rank-left">
      <img src="${data.avatar}" class="toast-rank-avatar" referrerpolicy="no-referrer" onerror="handleViewerAvatarError(this)">
      <div class="toast-rank-info">
        <span class="toast-rank-name">${escapeHTML(data.nick)}</span>
        <div class="toast-rank-details">
          ${rankBadgeHtml}
          <span class="toast-rank-pts">${data.sessionPts} Pts</span>
        </div>
      </div>
    </div>
  `;

  container.appendChild(toast);

  if (window.sounds && typeof window.sounds.playFlip === 'function') {
    window.sounds.playFlip(1);
  }

  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    toast.classList.add('hide');
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 360);
  }, 4500);
}

function handleMyRank(userData) {
  if (!userData) return;
  const userId = userData.uniqueId || userData.userId || 'unknown';
  const username = userData.nickname || userData.uniqueId || 'Pemain';
  const now = Date.now();
  if (rankCooldowns[userId] && now - rankCooldowns[userId] < 8000) {
    return; // 8s cooldown per user
  }
  rankCooldowns[userId] = now;

  // Hitung poin & rank sesi hari ini (Session Pts saja, tanpa weekly)
  const sessionObj = playerPoints[username];
  const sessionPts = sessionObj ? (sessionObj.sessionPts || 0) : 0;
  let sessionRank = "-";

  const sorted = Object.entries(playerPoints)
    .filter(([_, data]) => (data.sessionPts || 0) > 0)
    .sort((a, b) => b[1].sessionPts - a[1].sessionPts);

  const index = sorted.findIndex(p => p[0] === username);
  if (index !== -1 && sessionPts > 0) {
    sessionRank = index + 1;
  }

  let nick = username;
  if (nick.length > 14) {
    nick = nick.substring(0, 13) + '..';
  }

  const avatar = userData.profilePictureUrl || (sessionObj && sessionObj.avatar) || DEFAULT_VIEWER_AVATAR;

  showRankToast({
    nick: nick,
    sessionPts: sessionPts,
    sessionRank: sessionRank,
    avatar: avatar
  });
}

window.handleMyRank = handleMyRank;
window.showRankToast = showRankToast;

window.testMyRank = function(name = 'Budi Santoso', pts = 45) {
  if (!playerPoints[name]) {
    playerPoints[name] = { avatar: DEFAULT_VIEWER_AVATAR, sessionPts: pts };
  } else {
    playerPoints[name].sessionPts = pts;
  }
  handleMyRank({ uniqueId: 'test_' + name.toLowerCase().replace(/\s+/g, '_'), nickname: name, profilePictureUrl: DEFAULT_VIEWER_AVATAR });
};

if (window.location && window.location.search && window.location.search.includes('testrank=1')) {
  setTimeout(() => {
    window.testMyRank('Budi Santoso', 45);
  }, 1200);
}

// Helper universal untuk mengecek apakah ronde/puzzle saat ini sudah aktif (mencegah puzzle berganti sendiri saat koneksi terhubung)
function hasActiveGameRound() {
  if (currentGameMode === 'antiwordle') return !!antiwordleSecretWord;
  if (currentGameMode === 'betweenle') return !!betweenleSecretWord;
  if (currentGameMode === 'cascadle') return !!(cascadleTargets && cascadleTargets[cascadleCurrentLevel]);
  if (currentGameMode === 'wanderwords') return !!wanderWordsCurrentPuzzle;
  if (currentGameMode === 'wordcluster') return !!(wordClusterItems && wordClusterItems.length > 0 && wordClusterCurrentTopic);
  if (currentGameMode === 'wordladder') return !!wordLadderTargetWord;
  if (currentGameMode === 'wordmatch') return !!wordMatchCurrentWord;
  if (currentGameMode === 'fillblanks') return !!(fillBlanksTargets && fillBlanksTargets.length > 0);
  if (currentGameMode === 'wordtango') return !!(wordTangoTargets && wordTangoTargets.length > 0);
  if (currentGameMode === 'wordgrid') return !!(wgGrid && wgGrid.length > 0);
  if (currentGameMode === 'squareword') return currentWord === 'SQUAREWORD' || (typeof squarewordSolution !== 'undefined' && !!squarewordSolution);
  if (currentGameMode === 'wordpyramid') return !!wordPyramidBaseWord;
  if (currentGameMode === 'sambungkata') {
    const skContainer = document.getElementById('sambungKataContainer');
    return !!(skContainer && skContainer.style.display === 'flex');
  }
  if (currentGameMode === 'wordclash') {
    const wcContainer = document.getElementById('wordclashContainer');
    if (!wcContainer || wcContainer.style.display !== 'flex') return false;
    if (typeof wcIsTeamWarActive === 'function' && wcIsTeamWarActive()) {
      return typeof wcTw !== 'undefined' && wcTw && wcTw.phase !== 'idle';
    }
    return typeof wcPhase !== 'undefined' && wcPhase !== 'idle';
  }
  return !!currentWord;
}

// Helper untuk mem-parsing nickname pemenang menjadi kata starting word yang valid
function parseWinnerNicknameForStarter(winnerObj) {
  if (!winnerObj) return null;
  const candidates = [winnerObj.nickname, winnerObj.uniqueId];
  for (const raw of candidates) {
    if (!raw || typeof raw !== 'string') continue;
    // Ambil hanya karakter huruf Latin alfabet (A-Z)
    const letters = raw.toUpperCase().replace(/[^A-Z]/g, '');
    // Minimum 3 huruf untuk batas kata yang valid di kamus (panjang 3 sampai 8)
    if (letters.length >= 3) {
      // Jika nickname lebih dari 8 huruf potong nickname sampai 8 huruf
      return letters.slice(0, 8);
    }
  }
  return null;
}

// Unified Shuffle-Bag Word-Length Picker (respects host allowed_lengths, clamps unsupported bounds, prevents back-to-back repeats)
const _wordLengthBags = {};

function getSavedAllowedLengths(fallbackLengths = [5, 6, 7, 8]) {
  try {
    const raw = localStorage.getItem('allowed_lengths');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const cleaned = Array.from(new Set(
          parsed.map(v => parseInt(v, 10)).filter(n => !isNaN(n) && n >= 3 && n <= 8)
        )).sort((a, b) => a - b);
        if (cleaned.length > 0) return cleaned;
      }
    }
  } catch (e) {}
  return Array.isArray(fallbackLengths) && fallbackLengths.length > 0 ? [...fallbackLengths] : [5];
}

function resetWordLengthBags(modeKey = null) {
  if (modeKey) {
    delete _wordLengthBags[modeKey];
  } else {
    Object.keys(_wordLengthBags).forEach(k => delete _wordLengthBags[k]);
  }
}

function pickNextAllowedWordLength(modeKey, supportedLengths = [3, 4, 5, 6, 7, 8], fallbackLengths = [5]) {
  const sup = Array.from(new Set(
    (Array.isArray(supportedLengths) && supportedLengths.length > 0 ? supportedLengths : [3, 4, 5, 6, 7, 8])
      .map(v => parseInt(v, 10))
      .filter(n => !isNaN(n))
  )).sort((a, b) => a - b);

  const saved = getSavedAllowedLengths(sup);
  let valid = saved.filter(l => sup.includes(l));

  if (valid.length === 0 && sup.length > 0) {
    // Clamp host's chosen lengths to the closest supported boundary so mode never gets stuck on stale length
    const minSup = sup[0];
    const maxSup = sup[sup.length - 1];
    valid = Array.from(new Set(saved.map(l => {
      const clamped = Math.max(minSup, Math.min(maxSup, l));
      let best = sup[0];
      let bestDist = Math.abs(clamped - best);
      for (let i = 1; i < sup.length; i++) {
        const d = Math.abs(clamped - sup[i]);
        if (d < bestDist) { best = sup[i]; bestDist = d; }
      }
      return best;
    }))).sort((a, b) => a - b);
  }

  if (valid.length === 0) {
    valid = Array.isArray(fallbackLengths) && fallbackLengths.length > 0 ? [...fallbackLengths] : [5];
  }
  if (valid.length === 1) {
    const k = String(modeKey || 'default');
    _wordLengthBags[k] = { key: String(valid[0]), bag: [], lastLen: valid[0] };
    return valid[0];
  }

  const k = String(modeKey || 'default');
  const poolKey = valid.join(',');
  let state = _wordLengthBags[k];
  if (!state || state.key !== poolKey) {
    state = { key: poolKey, bag: [], lastLen: state ? state.lastLen : null };
    _wordLengthBags[k] = state;
  }

  if (state.bag.length === 0) {
    state.bag = [...valid];
    for (let i = state.bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = state.bag[i];
      state.bag[i] = state.bag[j];
      state.bag[j] = tmp;
    }
    // Avoid immediately repeating the last round's length on bag refill
    if (state.bag.length > 1 && state.lastLen !== null && state.bag[state.bag.length - 1] === state.lastLen) {
      const swapIdx = Math.floor(Math.random() * (state.bag.length - 1));
      const tmp = state.bag[state.bag.length - 1];
      state.bag[state.bag.length - 1] = state.bag[swapIdx];
      state.bag[swapIdx] = tmp;
    }
  }

  const picked = state.bag.pop();
  state.lastLen = picked;
  return picked;
}

window.getSavedAllowedLengths = getSavedAllowedLengths;
window.resetWordLengthBags = resetWordLengthBags;
window.pickNextAllowedWordLength = pickNextAllowedWordLength;

// Start Game
function startNewRound() {
  applyGameModeUI();
  if (typeof updateLangBadgeUI === 'function') updateLangBadgeUI(lastLang);
  hasPlayedCloseAudio = false;

  if (currentGameMode === 'betweenle') {
    betweenleRound = round;
    startBetweenleGame();
    return;
  }
  if (currentGameMode === 'cascadle') {
    cascadleRound = round;
    startCascadleGame();
    return;
  }
  if (currentGameMode === 'wanderwords') {
    wanderWordsRound = round;
    startWanderWordsGame();
    return;
  }
  if (currentGameMode === 'wordcluster') {
    wordClusterRound = round;
    startWordClusterGame();
    return;
  }
  if (currentGameMode === 'wordmatch') {
    wordMatchRound = round;
    startWordMatchGame();
    return;
  }
  if (currentGameMode === 'wordpyramid') {
    wordPyramidRound = round;
    startWordPyramidGame();
    return;
  }
  if (currentGameMode === 'sambungkata') {
    sambungKataRound = round;
    startSambungKataGame();
    return;
  }
  if (currentGameMode === 'wordclash') {
    if (typeof initWordClashGame === 'function') initWordClashGame(true);
    return;
  }
  if (currentGameMode === 'antiwordle') {
    antiwordleRound = round;
    startAntiwordleGame();
    return;
  }
  if (currentGameMode === 'absurdle') {
    absurdleRound = round;
    startAbsurdleGame();
    return;
  }
  if (currentGameMode === 'xordle') {
    xordleRound = round;
    startXordleGame();
    return;
  }
  if (currentGameMode === 'shuntle') {
    shuntleRound = round;
    startShuntleGame();
    return;
  }
  if (currentGameMode === 'squareword') {
    WORD_LENGTH = 5;
    document.documentElement.style.setProperty('--word-length', 5);
    updateBoardScaleUI();
    if (wordsLoaded && allValidWords && allValidWords[5] && allValidWords[5].length > 0) {
      VALID_WORDS = allValidWords[5];
      TARGET_WORDS = allTargetWords[5];
      availableWords = allAvailableWords[5];
    }
    syncValidWordsSet();
    initSquarewordRound();
    return;
  }

  // Simpan kata target ronde sebelumnya sebelum menentukan WORD_LENGTH baru
  if (currentWord && currentWord.length >= 3 && currentWord.length <= 8) {
    lastRoundTargetWord = currentWord;
  }

  const isGuessMode = !currentGameMode || currentGameMode === 'wordle' || currentGameMode === 'warmle' || currentGameMode === 'symble' || currentGameMode === 'fibble' || currentGameMode === 'wordfit' || currentGameMode === 'colorfit';
  let parsedWinnerWord = null;
  if (isAutoStarterWinnerNickname && isGuessMode && lastRoundWinner) {
    parsedWinnerWord = parseWinnerNicknameForStarter(lastRoundWinner);
  }

  // Always pick WORD_LENGTH from host's allowed_lengths first (via anti-repeat shuffle bag).
  // Auto-Starter then adapts to WORD_LENGTH (matching nickname/prev target if same length, else clean starter word).
  if (currentGameMode === 'word500') {
    WORD_LENGTH = pickNextAllowedWordLength('word500', [4, 5, 6], [5]);
  } else if (currentGameMode === 'colorfit') {
    WORD_LENGTH = pickNextAllowedWordLength('colorfit', [3, 4, 5, 6], [5]);
  } else {
    WORD_LENGTH = pickNextAllowedWordLength(currentGameMode || 'wordle', [3, 4, 5, 6, 7, 8], [5]);
  }
  document.documentElement.style.setProperty('--word-length', WORD_LENGTH);
  updateBoardScaleUI();
  
  if (wordsLoaded) {
    TARGET_WORDS = allTargetWords[WORD_LENGTH];
    VALID_WORDS = allValidWords[WORD_LENGTH];
    availableWords = allAvailableWords[WORD_LENGTH];
  } else {
    TARGET_WORDS = [];
    VALID_WORDS = [];
    availableWords = [];
  }
  syncValidWordsSet();

  lastRoundTargetWord = lastRoundTargetWord || currentWord;
  currentWord = getRandomWord();

  // Pastikan target baru tidak sama persis dengan starting word agar tidak langsung menang seketika
  const checkConflictWord = parsedWinnerWord || lastRoundTargetWord;
  if (checkConflictWord && TARGET_WORDS && TARGET_WORDS.length > 1) {
    let attempts = 0;
    while (currentWord === checkConflictWord && attempts < 50) {
      currentWord = getRandomWord();
      attempts++;
    }
  }
  guesses = [];
  guessQueue = [];
  discoveredLetters = Array(WORD_LENGTH).fill(null);
  bestGuess = null;
  word500History = [];
  word500PendingInvalidRow = null;
  if (giftPeekTimer) {
    clearTimeout(giftPeekTimer);
    giftPeekTimer = null;
  }
  isGiftPeekActive = false;
  if (typeof window !== 'undefined') window.isGiftPeekActive = false;
  const peekBoard = document.getElementById('board');
  if (peekBoard) peekBoard.classList.remove('is-gift-peek');
  userGuessDedup = new Set(); // reset per ronde
  isGameOver = false;
  isProcessing = false;
  isWaitingForLikes = false;
  roundNumber.textContent = round;
  
  // Reset like progress for new round
  currentLikes = 0;
  
  // Hide progress bar and reset win avatar on new round
  const winAvatar = document.getElementById('winAvatar');
  if (winAvatar) winAvatar.src = DEFAULT_VIEWER_AVATAR;
  const likeProgress = document.getElementById('likeProgressContainer');
  if (likeProgress) likeProgress.style.display = 'none';
  
  updateLikeProgressBar();
  
  // Toggle background for visual delight (only if dynamic mode is on)
  if (isDynamicBg) {
    currentBg = currentBg === 'nature' ? 'city' : 'nature';
    applyDynamicBg();
  }
  
  if (currentGameMode === 'fillblanks') {
    fillBlanksTargets = [];
    if (TARGET_WORDS.length >= 6) {
      const shuffled = [...TARGET_WORDS];
      shuffleArray(shuffled);
      const isUltra = (hardModeState === 'ultra');
      
      for (let i = 0; i < 6; i++) {
        const word = shuffled[i];
        const numClues = WORD_LENGTH <= 5 ? 1 : (WORD_LENGTH <= 7 ? 2 : 3);
        const clues = Array(WORD_LENGTH).fill(null);
        const allIndices = Array.from({length: WORD_LENGTH}, (_, k) => k);
        shuffleArray(allIndices);
        
        if (isUltra) {
          // Place yellow clues: correct letters in wrong positions
          let placedClues = 0;
          for (let c = 0; c < WORD_LENGTH && placedClues < numClues; c++) {
            const letterIdx = allIndices[c];
            const letter = word[letterIdx];
            // Find an empty spot k such that word[k] !== letter
            let validSpots = [];
            for (let k = 0; k < WORD_LENGTH; k++) {
              if (clues[k] === null && word[k] !== letter) {
                validSpots.push(k);
              }
            }
            if (validSpots.length > 0) {
              const placeIdx = validSpots[Math.floor(Math.random() * validSpots.length)];
              clues[placeIdx] = { char: letter, status: 'present' };
              placedClues++;
            } else {
              // Fallback to any empty spot
              let emptySpots = [];
              for (let k = 0; k < WORD_LENGTH; k++) {
                if (clues[k] === null) emptySpots.push(k);
              }
              if (emptySpots.length > 0) {
                const placeIdx = emptySpots[Math.floor(Math.random() * emptySpots.length)];
                const status = (word[placeIdx] === letter) ? 'correct' : 'present';
                clues[placeIdx] = { char: letter, status: status };
                placedClues++;
              }
            }
          }
          fillBlanksTargets.push({ word, clues, solved: false, solver: null, isAnimating: false, isYellowRow: true });
        } else {
          // Place green clues (Hard Mode is OFF)
          const greenSources = [];
          for (let c = 0; c < numClues; c++) {
            greenSources.push(allIndices[c]);
          }
          // Place green clues
          for (const idx of greenSources) {
            clues[idx] = { char: word[idx], status: 'correct' };
          }
          fillBlanksTargets.push({ word, clues, solved: false, solver: null, isAnimating: false, isYellowRow: false });
        }
      }
    }
  }

  if (currentGameMode === 'wordtango') {
    wordTangoTargets = [];
    wordTangoPool = [];
    tangoGuessedWords.clear();
    const tangoGuessFeed = document.getElementById('tangoGuessFeed');
    if (tangoGuessFeed) tangoGuessFeed.innerHTML = '';
    const tangoPatterns = [
      [4, 4, 5, 6],
      [4, 5, 5, 6],
      [4, 4, 5, 5],
      [4, 5, 6, 6],
      [4, 4, 6, 6],
      [4, 5, 5, 5],
      [3, 4, 5, 6],
      [3, 5, 5, 6]
    ];
    const tangoLengths = tangoPatterns[Math.floor(Math.random() * tangoPatterns.length)];
    let poolIdCounter = 0;

    for (let i = 0; i < 4; i++) {
      const len = tangoLengths[i];
      const list = allTargetWords[len] || [];
      const chosenWord = list.length > 0
        ? list[Math.floor(Math.random() * list.length)]
        : (len === 3 ? "APA" : (len === 4 ? "KATA" : (len === 5 ? "RUMAH" : "MENARA")));

      const missingIndices = [];
      const numMissing = len === 3 ? 2 : (len === 4 ? 3 : (len === 5 ? 3 : 4));
      const allIdx = Array.from({ length: len }, (_, k) => k);
      shuffleArray(allIdx);
      for (let m = 0; m < numMissing; m++) {
        const idx = allIdx[m];
        missingIndices.push(idx);
        wordTangoPool.push({ id: poolIdCounter++, char: chosenWord[idx], used: false });
      }
      missingIndices.sort((a, b) => a - b);
      wordTangoTargets.push({
        word: chosenWord,
        length: len,
        missingIndices,
        solved: false,
        solver: null,
        points: len * 3
      });
    }
    shuffleArray(wordTangoPool);
  }

  if (currentGameMode === 'wordgrid') {
    generateWordGridBoard();
  }

  if (currentGameMode === 'wordladder') {
    startWordLadderRound();
  }

  // Apply mode-specific UI
  applyGameModeUI();
  initBoard();
  if (currentGameMode !== 'word500' && currentGameMode !== 'fillblanks' && currentGameMode !== 'wordtango') {
    initHintBoard();
  }
  updateBestGuessUI();

  console.log(`[Cheat] Target word is: ${currentWord}`);
  startInstructionRotation();
  const getW500Name = () => window.w500UseMastermind ? 'Word Pegs 5' : 'Word500';
  if (currentGameMode === 'symble' && typeof initSymbleRoundCipher === 'function') {
    initSymbleRoundCipher();
  }
  if (currentGameMode === 'fibble' && typeof initFibbleRound === 'function') {
    initFibbleRound();
  }
  const gameName = currentGameMode === 'fibble' ? 'Fibble' : (currentGameMode === 'symble' ? 'Symble' : (currentGameMode === 'warmle' ? 'Warmle' : (currentGameMode === 'wordladder' ? 'Word Ladder' : (currentGameMode === 'squareword' ? 'Kotak Kata' : (currentGameMode === 'wordtango' ? 'Word Tango' : (currentGameMode === 'fillblanks' ? 'Word Fill' : (currentGameMode === 'word500' ? getW500Name() : 'Wordle')))))));
  showToast(`${gameName} Round ${round} Started!`, 2000);
  
  if (window.playHostAudio) playHostAudio('start');

  // Auto-Starter logic
  const isGuessModeForStarter = !currentGameMode || currentGameMode === 'wordle' || currentGameMode === 'warmle' || currentGameMode === 'symble' || currentGameMode === 'fibble' || currentGameMode === 'word500' || currentGameMode === 'wordfit' || currentGameMode === 'colorfit';

  if (isGuessModeForStarter && (isAutoStarterWinnerNickname || isAutoStarterPreviousTarget)) {
    let starterWord = null;
    let starterUserData = null;
    let starterToastMsg = null;

    // Helper untuk mengambil avatar pemenang ronde sebelumnya dari berbagai sumber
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

    if (isAutoStarterWinnerNickname) {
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
      } else if (lastRoundTargetWord && lastRoundTargetWord.length === WORD_LENGTH && lastRoundTargetWord !== currentWord) {
        // Fallback: starting word menggunakan kata target sebelumnya jika nickname tidak ada/tidak valid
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
      } else {
        // Fallback jika belum ada ronde sebelumnya (Ronde 1)
        const wordPool = (VALID_WORDS && VALID_WORDS.length > 0) ? VALID_WORDS : (TARGET_WORDS || []);
        if (wordPool.length > 0) {
          const matchingWords = wordPool.filter(w => w.length === WORD_LENGTH && w !== currentWord);
          starterWord = matchingWords.length > 0 ? matchingWords[Math.floor(Math.random() * matchingWords.length)] : wordPool[0];
          starterUserData = { nickname: 'SISTEM', uniqueId: 'system', profilePictureUrl: DEFAULT_VIEWER_AVATAR, isStarter: true };
        }
      }
    } else if (isAutoStarterPreviousTarget) {
      // 1. Jika kata target sebelumnya ada dan panjangnya sama persis
      if (lastRoundTargetWord && lastRoundTargetWord.length === WORD_LENGTH && lastRoundTargetWord !== currentWord) {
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
      } else {
        // 2. Jika panjang huruf berbeda atau ronde 1, pilih kata acak yang valid
        const wordPool = (VALID_WORDS && VALID_WORDS.length > 0) ? VALID_WORDS : (TARGET_WORDS || []);
        if (wordPool.length > 0) {
          const matchingWords = wordPool.filter(w => w.length === WORD_LENGTH && w !== currentWord);
          if (matchingWords.length > 0) {
            starterWord = matchingWords[Math.floor(Math.random() * matchingWords.length)];
          } else {
            starterWord = wordPool[Math.floor(Math.random() * wordPool.length)];
          }
        }
        if (starterWord) {
          starterUserData = { nickname: 'SISTEM', uniqueId: 'system', profilePictureUrl: DEFAULT_VIEWER_AVATAR, isStarter: true };
        }
      }
    }

    if (starterWord) {
      guessQueue.push({ guessWord: starterWord, userData: starterUserData || { nickname: 'SISTEM', uniqueId: 'system', isStarter: true } });
      setTimeout(processQueue, 300);
      if (starterToastMsg) {
        setTimeout(() => showToast(starterToastMsg, 3500), 400);
      }
    }
  } else if (currentGameMode === 'fibble' && typeof pickFibbleInitialGuess === 'function') {
    // Sesuai fibble.xyz asli: setiap ronde Fibble selalu dimulai dengan 1 kata pembuka yang mengandung 1 kebohongan
    const fibStarter = pickFibbleInitialGuess();
    if (fibStarter) {
      guessQueue.push({
        guessWord: fibStarter,
        userData: { nickname: 'FIBBLE', uniqueId: 'system', profilePictureUrl: DEFAULT_VIEWER_AVATAR, isStarter: true }
      });
      setTimeout(processQueue, 300);
    }
  }
}
