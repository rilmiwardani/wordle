// ═════════════════════════════════════════════════════════════════════════════
// 14. WANDER WORDS GAME ENGINE (JEJAK KATA BERLIKU & CLUE PUZZLE)
// ═════════════════════════════════════════════════════════════════════════════

let wanderWordsRound = 1;
let wanderWordsCurrentPuzzle = null;
let wanderWordsPuzzleIndex = 0;
let wanderWordsIsGameOver = false;
let wanderWordsIsRevealing = false;
let wanderWordsHintActive = false;
let wanderWordsUserCooldown = new Map();
let wanderWordsTransitionTimer = null;
let wanderWordsCustomWords = null;
let wanderWordsShuffledPool = [];

// ── DYNAMIC GENERATOR REAL-TIME (< 3ms) ──
// Otomatis mencari jalur ular ortogonal (Atas, Bawah, Kiri, Kanan - NO DIAGONAL) untuk kata apa saja
function generateDynamicWanderWordsPuzzle(clue, answer) {
  if (!answer) return null;
  const cleanAnswer = answer.toUpperCase().replace(/[^A-Z]/g, '');
  const N = cleanAnswer.length;
  if (N < 3) return null;

  // Dimensi grid responsif untuk vertical livestream
  const candidateDims = [
    [3, 3], [3, 4], [4, 3], [4, 4], [4, 5], [5, 4], [5, 5]
  ].filter(([r, c]) => r * c >= N);

  // STRICT ORTHOGONAL DIRS (Up, Down, Left, Right)
  const dirs = [
    [-1, 0], [1, 0], [0, -1], [0, 1]
  ];

  for (const [R, C] of candidateDims) {
    for (let trial = 0; trial < 1500; trial++) {
      const startR = Math.floor(Math.random() * R);
      const startC = Math.floor(Math.random() * C);

      const visited = new Set([startR + ',' + startC]);
      const path = [[startR, startC]];

      let currR = startR;
      let currC = startC;
      let failed = false;

      for (let i = 1; i < N; i++) {
        const validNeighbors = [];
        for (const [dr, dc] of dirs) {
          const nr = currR + dr;
          const nc = currC + dc;
          if (nr >= 0 && nr < R && nc >= 0 && nc < C && !visited.has(nr + ',' + nc)) {
            validNeighbors.push([nr, nc]);
          }
        }

        if (validNeighbors.length === 0) {
          failed = true;
          break;
        }

        const next = validNeighbors[Math.floor(Math.random() * validNeighbors.length)];
        currR = next[0];
        currC = next[1];
        visited.add(currR + ',' + currC);
        path.push([currR, currC]);
      }

      if (!failed && path.length === N) {
        const grid = Array.from({ length: R }, () => Array(C).fill(''));
        for (let i = 0; i < N; i++) {
          const [r, c] = path[i];
          grid[r][c] = cleanAnswer[i];
        }
        return {
          clue: (clue || 'TEKA TEKI').trim().toUpperCase(),
          answer: answer.trim().toUpperCase(),
          cleanAnswer,
          rows: R,
          cols: C,
          grid,
          path
        };
      }
    }
  }
  return null;
}

// Mengambil bank kata aktif (kata kustom dari host atau bawaan)
function getWanderWordsActivePool() {
  if (Array.isArray(window.wanderWordsCustomWords) && window.wanderWordsCustomWords.length > 0) {
    return window.wanderWordsCustomWords;
  }
  try {
    const saved = localStorage.getItem('wanderwords_custom_words');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        window.wanderWordsCustomWords = parsed;
        return parsed;
      }
    }
  } catch(e) {}

  return window.WANDERWORDS_DEFAULT_WORDS || window.WANDERWORDS_PUZZLES || [];
}

// Mulai atau reset permainan Wander Words secara dinamis
function startWanderWordsGame() {
  if (currentGameMode !== 'wanderwords') return;

  if (wanderWordsTransitionTimer) {
    clearTimeout(wanderWordsTransitionTimer);
    wanderWordsTransitionTimer = null;
  }

  const pool = getWanderWordsActivePool();
  if (!pool || pool.length === 0) {
    console.error('[WanderWords] Word pool is empty!');
    showToast('Daftar kata Wander Words kosong!', 2500);
    return;
  }

  // Cek apakah ada antrean kocokan kata yang tersimpan di sesi browser
  try {
    if (wanderWordsShuffledPool.length === 0) {
      const savedPool = sessionStorage.getItem('wanderwords_shuffled_pool');
      const savedIdx = parseInt(sessionStorage.getItem('wanderwords_pool_idx') || '0');
      if (savedPool) {
        const parsed = JSON.parse(savedPool);
        if (Array.isArray(parsed) && parsed.length === pool.length && savedIdx < parsed.length) {
          wanderWordsShuffledPool = parsed;
          wanderWordsPuzzleIndex = savedIdx;
        }
      }
    }
  } catch(e) {}

  // Shuffle pool secara acak jika baru pertama kali atau seluruh kata sudah habis dimainkan
  if (wanderWordsShuffledPool.length === 0 || wanderWordsPuzzleIndex >= wanderWordsShuffledPool.length) {
    wanderWordsShuffledPool = [...pool];
    if (typeof shuffleArray === 'function') shuffleArray(wanderWordsShuffledPool);
    wanderWordsPuzzleIndex = 0;
    try {
      sessionStorage.setItem('wanderwords_shuffled_pool', JSON.stringify(wanderWordsShuffledPool));
      sessionStorage.setItem('wanderwords_pool_idx', '0');
    } catch(e) {}
  }

  const selectedItem = wanderWordsShuffledPool[wanderWordsPuzzleIndex];
  wanderWordsPuzzleIndex++;
  try {
    sessionStorage.setItem('wanderwords_pool_idx', wanderWordsPuzzleIndex.toString());
  } catch(e) {}

  // Susun grid dan snake path secara dinamis on-the-fly!
  let generated = generateDynamicWanderWordsPuzzle(selectedItem.clue, selectedItem.answer);
  if (!generated && selectedItem.grid && selectedItem.path) {
    generated = selectedItem; // Fallback jika sudah berformat pre-baked
  }

  if (!generated) {
    console.warn('[WanderWords] Pathfinding retry for next word:', selectedItem.answer);
    if (wanderWordsPuzzleIndex < wanderWordsShuffledPool.length) {
      return startWanderWordsGame();
    }
  }

  wanderWordsCurrentPuzzle = generated;
  wanderWordsIsGameOver = false;
  wanderWordsIsRevealing = false;
  wanderWordsHintActive = false;
  if (typeof clearWanderWordsHostPath === 'function') {
    clearWanderWordsHostPath(false);
  }

  renderWanderWordsUI();
}

// Render antarmuka Wander Words
function renderWanderWordsUI() {
  const container = document.getElementById('wanderWordsContainer');
  if (!container || currentGameMode !== 'wanderwords') return;

  const puzzle = wanderWordsCurrentPuzzle;
  if (!puzzle) return;

  // 1. Update Clue & Global Header Round Badge
  const clueEl = document.getElementById('wanderwordsClueText');
  if (clueEl) clueEl.textContent = puzzle.clue || 'CLUE';

  // Sync to global header round badge under game title
  const globalRoundEl = document.getElementById('roundNumber');
  if (globalRoundEl) globalRoundEl.textContent = wanderWordsRound;
  round = wanderWordsRound;

  // 2. Update Word Length Badge (Opsi 1: Ringkas & tidak makan tempat)
  const lengthTextEl = document.getElementById('wanderwordsLengthText');
  if (lengthTextEl) {
    const cleanLetters = puzzle.cleanAnswer || (puzzle.answer ? puzzle.answer.replace(/[^A-Za-z]/g, '') : '');
    const words = puzzle.answer.trim().split(/\s+/).filter(Boolean);
    const wordCountStr = words.length > 1 ? ` (${words.length} Kata)` : '';
    lengthTextEl.textContent = `${cleanLetters.length} Huruf${wordCountStr}`;
  }

  // 3. Render Board Grid
  const gridEl = document.getElementById('wanderwordsGrid');
  if (gridEl) {
    gridEl.innerHTML = '';
    gridEl.style.setProperty('--ww-cols', puzzle.cols || 4);

    const startPos = puzzle.path && puzzle.path[0] ? puzzle.path[0] : null;

    for (let r = 0; r < puzzle.rows; r++) {
      for (let c = 0; c < puzzle.cols; c++) {
        const letter = (puzzle.grid && puzzle.grid[r] && puzzle.grid[r][c]) ? puzzle.grid[r][c] : '';
        const tile = document.createElement('div');
        tile.className = 'wanderwords-tile';
        tile.setAttribute('data-r', r);
        tile.setAttribute('data-c', c);

        if (!letter) {
          tile.classList.add('empty');
        } else {
          tile.textContent = letter;

          // Jika hint aktif, tandai huruf awal
          if (wanderWordsHintActive && startPos && startPos[0] === r && startPos[1] === c && !wanderWordsIsGameOver) {
            tile.classList.add('hint-start');
          }

          // Jika game over, warnai ubin
          if (wanderWordsIsGameOver) {
            tile.classList.add('solved-path');
          }
        }
        gridEl.appendChild(tile);
      }
    }

    // Pasang interaksi sentuh / klik huruf-ke-huruf untuk Host / Admin
    setupWanderWordsTouchInteraction(gridEl);
  }
}

// ── INTERAKSI SENTUH / KLIK HURUF KE HURUF UNTUK HOST / ADMIN (WANDER WORDS) ──
let wanderWordsHostPath = [];
let isWanderWordsHostDragging = false;
let isWanderWordsDragMoved = false;
let wanderWordsPointerStartX = 0;
let wanderWordsPointerStartY = 0;
let lastWanderWordsActionTime = 0;
let wanderWordsTouchGlobalBound = false;

function isOrthogonalNeighbor(r1, c1, r2, c2) {
  return (Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1);
}

function updateHostPathBadgePreview() {
  const lengthTextEl = document.getElementById('wanderwordsLengthText');
  if (!lengthTextEl || !wanderWordsCurrentPuzzle) return;
  const targetClean = wanderWordsCurrentPuzzle.cleanAnswer || '';
  if (wanderWordsHostPath.length === 0) {
    const cleanLetters = targetClean;
    const words = wanderWordsCurrentPuzzle.answer.trim().split(/\s+/).filter(Boolean);
    const wordCountStr = words.length > 1 ? ` (${words.length} Kata)` : '';
    lengthTextEl.textContent = `${cleanLetters.length} Huruf${wordCountStr}`;
  } else {
    const currentWord = wanderWordsHostPath.map(p => p.letter).join('');
    lengthTextEl.innerHTML = `<span style="color:#fbbf24;font-weight:900;">🔤 ${currentWord}</span> <span style="font-size:10px;opacity:0.8;">(${wanderWordsHostPath.length}/${targetClean.length})</span>`;
  }
}

function clearWanderWordsHostPath(restoreBadge = true) {
  wanderWordsHostPath.forEach(p => {
    if (p.el) {
      p.el.classList.remove('host-path-tile', 'path-error');
      p.el.removeAttribute('data-step');
    }
  });
  wanderWordsHostPath = [];
  if (restoreBadge) {
    updateHostPathBadgePreview();
  }
}

function submitWanderWordsHostPath() {
  if (currentGameMode !== 'wanderwords' || wanderWordsIsGameOver || wanderWordsIsRevealing) {
    clearWanderWordsHostPath(false);
    return;
  }
  if (!wanderWordsCurrentPuzzle || wanderWordsHostPath.length < 2) {
    return;
  }

  const formedWord = wanderWordsHostPath.map(p => p.letter).join('');
  const targetClean = wanderWordsCurrentPuzzle.cleanAnswer || '';

  if (formedWord === targetClean) {
    // KEMENANGAN HOST!
    clearWanderWordsHostPath(false);
    processWanderWordsGuess(formedWord, {
      userId: 'host',
      uniqueId: 'Host',
      nickname: 'Host (Admin)'
    });
  } else {
    // TEBAKAN BELUM COCOK
    if (window.sounds && typeof window.sounds.playInvalid === 'function') {
      window.sounds.playInvalid();
    }
    showToast(`"${formedWord}" belum tepat! Coba lagi.`, 1800);
    const tilesToShake = [...wanderWordsHostPath];
    tilesToShake.forEach(p => {
      if (p.el) p.el.classList.add('path-error');
    });
    setTimeout(() => {
      clearWanderWordsHostPath(true);
    }, 450);
  }
}

function handleWanderWordsTileEnter(tileEl) {
  if (!tileEl || wanderWordsIsGameOver || wanderWordsIsRevealing) return;
  if (tileEl.classList.contains('empty')) return;

  const r = parseInt(tileEl.getAttribute('data-r'));
  const c = parseInt(tileEl.getAttribute('data-c'));
  const letter = tileEl.textContent ? tileEl.textContent.trim().toUpperCase() : '';
  if (!letter || isNaN(r) || isNaN(c)) return;

  // Jika jalur masih kosong: inisialisasi huruf pertama
  if (wanderWordsHostPath.length === 0) {
    wanderWordsHostPath.push({ r, c, letter, el: tileEl });
    tileEl.classList.add('host-path-tile');
    tileEl.setAttribute('data-step', '1');
    if (window.sounds && typeof window.sounds.playFlip === 'function') {
      window.sounds.playFlip(0);
    }
    updateHostPathBadgePreview();
    return;
  }

  const last = wanderWordsHostPath[wanderWordsHostPath.length - 1];
  if (last.r === r && last.c === c) {
    // Jika tap (bukan drag move) pada huruf yang sama dengan ujung aktif: Undo huruf ini
    if (!isWanderWordsDragMoved && wanderWordsHostPath.length > 0) {
      const popped = wanderWordsHostPath.pop();
      if (popped && popped.el) {
        popped.el.classList.remove('host-path-tile', 'path-error');
        popped.el.removeAttribute('data-step');
      }
      if (window.sounds && typeof window.sounds.playFlip === 'function') {
        window.sounds.playFlip(wanderWordsHostPath.length % 5);
      }
      updateHostPathBadgePreview();
    }
    return;
  }

  // Jika kembali ke huruf sebelumnya: Undo 1 langkah
  if (wanderWordsHostPath.length >= 2) {
    const secondLast = wanderWordsHostPath[wanderWordsHostPath.length - 2];
    if (secondLast.r === r && secondLast.c === c) {
      const popped = wanderWordsHostPath.pop();
      if (popped && popped.el) {
        popped.el.classList.remove('host-path-tile', 'path-error');
        popped.el.removeAttribute('data-step');
      }
      if (window.sounds && typeof window.sounds.playFlip === 'function') {
        window.sounds.playFlip(wanderWordsHostPath.length % 5);
      }
      updateHostPathBadgePreview();
      return;
    }
  }

  // Cek apakah ubin ini sudah pernah dilewati (tidak boleh menabrak jejak sendiri)
  const alreadyVisited = wanderWordsHostPath.some(p => p.r === r && p.c === c);
  if (alreadyVisited) return;

  // Cek apakah tetangga orthogonal (Atas, Bawah, Kiri, Kanan saja)
  if (isOrthogonalNeighbor(last.r, last.c, r, c)) {
    wanderWordsHostPath.push({ r, c, letter, el: tileEl });
    tileEl.classList.add('host-path-tile');
    tileEl.setAttribute('data-step', wanderWordsHostPath.length.toString());
    if (window.sounds && typeof window.sounds.playFlip === 'function') {
      window.sounds.playFlip((wanderWordsHostPath.length - 1) % 5);
    }
    updateHostPathBadgePreview();

    // Jika panjang huruf sudah mencapai target jawaban penuh, otomatis periksa!
    if (wanderWordsCurrentPuzzle && wanderWordsCurrentPuzzle.cleanAnswer) {
      if (wanderWordsHostPath.length === wanderWordsCurrentPuzzle.cleanAnswer.length) {
        submitWanderWordsHostPath();
      }
    }
  } else if (!isWanderWordsDragMoved) {
    // Jika tap (bukan drag) pada ubin yang bukan tetangga:
    // Mulai jalur baru dari ubin ini!
    clearWanderWordsHostPath(false);
    wanderWordsHostPath.push({ r, c, letter, el: tileEl });
    tileEl.classList.add('host-path-tile');
    tileEl.setAttribute('data-step', '1');
    if (window.sounds && typeof window.sounds.playFlip === 'function') {
      window.sounds.playFlip(0);
    }
    updateHostPathBadgePreview();
  }
}

function setupWanderWordsTouchInteraction(gridEl) {
  if (!gridEl) return;
  clearWanderWordsHostPath(false);

  // Helper untuk mendapatkan ubin dari koordinat sentuh/kursor
  const getTileFromPoint = (clientX, clientY) => {
    const el = document.elementFromPoint(clientX, clientY);
    if (!el) return null;
    return el.closest('.wanderwords-tile:not(.empty)');
  };

  // Pointer Down (Mouse click down atau Touch start)
  gridEl.onpointerdown = (e) => {
    if (wanderWordsIsGameOver || wanderWordsIsRevealing) return;
    const tile = (e.target && e.target.closest) ? e.target.closest('.wanderwords-tile:not(.empty)') : getTileFromPoint(e.clientX, e.clientY);
    if (!tile) return;

    lastWanderWordsActionTime = Date.now();
    isWanderWordsHostDragging = true;
    isWanderWordsDragMoved = false;
    wanderWordsPointerStartX = e.clientX;
    wanderWordsPointerStartY = e.clientY;

    handleWanderWordsTileEnter(tile);
  };

  // Fallback click event untuk tiap tile
  const tiles = gridEl.querySelectorAll('.wanderwords-tile:not(.empty)');
  tiles.forEach(tile => {
    tile.onclick = (e) => {
      if (wanderWordsIsGameOver || wanderWordsIsRevealing) return;
      // Hindari double-fire jika pointerdown sudah memproses dalam 250ms
      if (Date.now() - lastWanderWordsActionTime < 250) return;
      handleWanderWordsTileEnter(tile);
    };
  });

  // Bind global pointermove & pointerup satu kali saja
  if (!wanderWordsTouchGlobalBound) {
    wanderWordsTouchGlobalBound = true;

    window.addEventListener('pointermove', (e) => {
      if (!isWanderWordsHostDragging || wanderWordsIsGameOver || wanderWordsIsRevealing) return;
      
      const dist = Math.hypot(e.clientX - wanderWordsPointerStartX, e.clientY - wanderWordsPointerStartY);
      if (dist > 8) {
        isWanderWordsDragMoved = true;
      }

      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (!el) return;
      const tile = el.closest('.wanderwords-tile:not(.empty)');
      if (tile) {
        handleWanderWordsTileEnter(tile);
      }
    }, { passive: false });

    window.addEventListener('pointerup', () => {
      if (!isWanderWordsHostDragging) return;
      isWanderWordsHostDragging = false;
      isWanderWordsDragMoved = false;

      // Jika selesai drag dan huruf yang tersambung sudah tepat sesuai panjang target kata
      if (wanderWordsCurrentPuzzle && wanderWordsCurrentPuzzle.cleanAnswer) {
        if (wanderWordsHostPath.length === wanderWordsCurrentPuzzle.cleanAnswer.length) {
          submitWanderWordsHostPath();
        }
      }
    });

    window.addEventListener('pointercancel', () => {
      isWanderWordsHostDragging = false;
      isWanderWordsDragMoved = false;
    });

    // Reset jalur jika host klik/tap di luar area grid
    document.addEventListener('pointerdown', (e) => {
      if (wanderWordsHostPath.length === 0) return;
      if (!e.target.closest('#wanderwordsGrid') && !e.target.closest('.wanderwords-footer')) {
        clearWanderWordsHostPath(true);
      }
    });
  }
}

// Memproses tebakan masuk dari chat untuk mode Wander Words
function processWanderWordsGuess(guessWord, userData) {
  if (currentGameMode !== 'wanderwords' || wanderWordsIsGameOver || wanderWordsIsRevealing) return;
  if (!guessWord || !wanderWordsCurrentPuzzle) return;

  const rawClean = guessWord.trim().toUpperCase().replace(/[^A-Z]/g, '');
  const targetClean = wanderWordsCurrentPuzzle.cleanAnswer;

  const userId = userData.userId || userData.uniqueId || 'host';
  const userName = userData.nickname || userData.uniqueId || 'Pemain';
  const isHost = (userId === 'host' || userId === 'host_offline' || (typeof userId === 'string' && userId.toLowerCase().includes('host')));
  const now = Date.now();

  // Cooldown 1 detik per user
  if (!isHost) {
    if (wanderWordsUserCooldown.has(userId) && (now - wanderWordsUserCooldown.get(userId) < 1000)) {
      return;
    }
    wanderWordsUserCooldown.set(userId, now);
  }

  // Cek apakah tebakan cocok dengan jawaban utuh
  const isCorrect = (rawClean === targetClean);

  if (!isCorrect) {
    if (isHost) {
      showToast(`"${guessWord}" belum tepat!`, 1800);
      const board = document.getElementById('wanderwordsBoardArea');
      if (board) {
        board.classList.add('animating-shake');
        setTimeout(() => board.classList.remove('animating-shake'), 450);
      }
    }
    return;
  }

  // ── JAWABAN BENAR! ──
  handleWanderWordsWin(userData);
}

// Penanganan kemenangan Wander Words
function handleWanderWordsWin(userData) {
  if (wanderWordsIsGameOver || wanderWordsIsRevealing) return;
  wanderWordsIsGameOver = true;
  wanderWordsIsRevealing = true;

  const puzzle = wanderWordsCurrentPuzzle;
  const userName = userData.nickname || userData.uniqueId || 'Pemain';
  const ptsAwarded = 15;

  if (typeof addPoints === 'function' && userData) {
    addPoints(userData, ptsAwarded);
    recordWin(userData.uniqueId || userData.nickname);
  }
  lastRoundWinner = userData;
  lastRoundTargetWord = puzzle.answer;
  showFloatingPoints(ptsAwarded, 'wanderWordsContainer');

  showToast(`🎉 ${userName} MENEBAK BENAR: "${puzzle.answer}"! (+${ptsAwarded} Poin)`, 4000);

  // 1. Animasi reveal ubin berurutan mengikuti snake path (tempo 280ms agar terbaca jelas oleh penonton live)
  const STEP_INTERVAL = 280;
  const path = puzzle.path || [];
  const gridEl = document.getElementById('wanderwordsGrid');
  const lengthTextEl = document.getElementById('wanderwordsLengthText');
  if (lengthTextEl) {
    lengthTextEl.innerHTML = `<i class="fa-solid fa-check"></i> ${puzzle.answer}`;
  }

  path.forEach((pos, idx) => {
    setTimeout(() => {
      // Reveal ubin pada grid dengan nomor urut langkah
      if (gridEl) {
        const tile = gridEl.querySelector(`.wanderwords-tile[data-r="${pos[0]}"][data-c="${pos[1]}"]`);
        if (tile) {
          tile.classList.remove('hint-start');
          tile.setAttribute('data-step', idx + 1);
          tile.classList.add('solved-path');
        }
      }

      // Audio flip per langkah
      if (window.sounds && typeof window.sounds.playFlip === 'function') {
        window.sounds.playFlip(idx % 5);
      }
    }, idx * STEP_INTERVAL);
  });

  const totalPathDelay = path.length * STEP_INTERVAL + 300;

  // 2. Setelah seluruh jejak huruf tersambung: bunyikan win audio dan konfeti
  setTimeout(() => {
    if (window.sounds && typeof window.sounds.playWin === 'function') {
      window.sounds.playWin();
    }
    if (typeof triggerConfetti === 'function') {
      triggerConfetti();
    }

    // 3. Tampilkan Aesthetic Win Overlay setelah pemain puas melihat papan tersambung
    wanderWordsTransitionTimer = setTimeout(() => {
      const winAvatar = document.getElementById('winAvatar');
      if (winAvatar) {
        applyAvatarToImg(winAvatar, userData);
      }

      const winTitle = document.getElementById('winTitleText');
      if (winTitle) winTitle.textContent = 'WANDER WORDS SOLVED!';

      const winName = document.getElementById('winName');
      if (winName) winName.textContent = userName;

      const winPts = document.getElementById('winPts');
      if (winPts) winPts.textContent = `+${ptsAwarded} Pts`;

      const winSubtitle = document.getElementById('winSubtitleText');
      if (winSubtitle) winSubtitle.textContent = `CLUE: ${puzzle.clue || 'Wander Words'}`;

      const winWordEl = document.getElementById('winWord');
      if (winWordEl) {
        winWordEl.innerHTML = '';
        winWordEl.textContent = puzzle.answer;
        winWordEl.style.display = 'block';
        if (puzzle.answer.length > 10) {
          winWordEl.style.fontSize = 'clamp(20px, 5.5vw, 26px)';
          winWordEl.style.letterSpacing = '2px';
        } else {
          winWordEl.style.fontSize = '32px';
          winWordEl.style.letterSpacing = '3px';
        }
      }

      wanderWordsIsRevealing = false;
      // Trigger overlay (durasi 5 detik atau menunggu tap-to-like jika diaktifkan)
      if (typeof window.triggerWinTransition === 'function') {
        window.triggerWinTransition(5000, false);
      } else if (typeof triggerWinTransition === 'function') {
        triggerWinTransition(5000, false);
      }
    }, 2200);

  }, totalPathDelay);
}

// Bantuan Hint untuk Host: Sorot huruf pertama jalur
function wanderWordsGiveHint() {
  if (currentGameMode !== 'wanderwords' || wanderWordsIsGameOver || wanderWordsIsRevealing) return;
  wanderWordsHintActive = !wanderWordsHintActive;
  renderWanderWordsUI();
  if (wanderWordsHintActive) {
    showToast('💡 Huruf pertama telah disorot (START)!', 2500);
  } else {
    showToast('💡 Petunjuk disembunyikan.', 1500);
  }
}

// Lewati Puzzle (Skip) untuk Host
function skipWanderWordsPuzzle() {
  if (currentGameMode !== 'wanderwords' || wanderWordsIsRevealing) return;
  if (typeof clearWanderWordsHostPath === 'function') {
    clearWanderWordsHostPath(false);
  }
  showToast(`⏭️ Puzzle dilewati. Jawaban: ${wanderWordsCurrentPuzzle.answer}`, 3000);
  wanderWordsRound++;
  round = wanderWordsRound;
  const globalRoundEl = document.getElementById('roundNumber');
  if (globalRoundEl) globalRoundEl.textContent = wanderWordsRound;
  startWanderWordsGame();
}

window.wanderWordsGiveHint = wanderWordsGiveHint;
window.skipWanderWordsPuzzle = skipWanderWordsPuzzle;
