// ═════════════════════════════════════════════════════════════════════════════
// 🎭 FIBBLE (4 KOTAK JUJUR & TEPAT 1 KOTAK BERBOHONG TIAP BARIS • FIBBLE.XYZ)
// ═════════════════════════════════════════════════════════════════════════════
let fibbleWordMap = {};     // { [word]: { word, trueStatuses, fibStatuses, liePos, trueStatus, liedStatus, flaggedPos, lockedPositions, isLieRevealed } }
let fibbleRowOrder = [];    // Ordered list of guessed words in the current round

function initFibbleRound() {
  fibbleWordMap = {};
  fibbleRowOrder = [];
  updateFibbleInfoBarUI();
}

function pickFibbleInitialGuess() {
  const pool = (VALID_WORDS && VALID_WORDS.length > 0) ? VALID_WORDS : (TARGET_WORDS || []);
  if (!pool || pool.length === 0 || !currentWord) return null;
  const candidates = pool.filter(w => {
    if (!w || w.length !== WORD_LENGTH || w === currentWord) return false;
    const fb = getWordleFeedback(w, currentWord);
    const matches = fb.filter(s => s === 'correct' || s === 'present').length;
    return matches < WORD_LENGTH;
  });
  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function evaluateFibbleGuess(guessWord, targetWord) {
  const len = WORD_LENGTH;
  if (!targetWord || !guessWord) {
    return { statuses: Array(len).fill('absent'), correctCount: 0, presentCount: 0 };
  }

  // Jika kata ini sudah dievaluasi di ronde ini, kembalikan hasil kebohongan yang konsisten
  if (fibbleWordMap[guessWord]) {
    const existing = fibbleWordMap[guessWord];
    const cCount = existing.fibStatuses.filter(s => s === 'correct').length;
    const pCount = existing.fibStatuses.filter(s => s === 'present').length;
    return { statuses: [...existing.fibStatuses], correctCount: cCount, presentCount: pCount };
  }

  const trueStatuses = getWordleFeedback(guessWord, targetWord);

  // Baris pemenang (guessWord === targetWord) tidak pernah berbohong (semua Hijau)
  if (guessWord === targetWord) {
    return {
      statuses: [...trueStatuses],
      correctCount: len,
      presentCount: 0
    };
  }

  // Pilih tepat 1 posisi ubin (0..len-1) untuk berbohong menjadi salah satu dari 2 warna lainnya
  const liePos = Math.floor(Math.random() * len);
  const statusCycle = ['correct', 'present', 'absent'];
  const trueStatus = trueStatuses[liePos];
  const trueIdx = statusCycle.indexOf(trueStatus);
  let offset = Math.random() < 0.5 ? 1 : 2;
  let liedStatus = statusCycle[(trueIdx + offset) % 3];

  const fibStatuses = [...trueStatuses];
  fibStatuses[liePos] = liedStatus;

  // Cegah seluruh baris tampil 100% abu-abu (5 absent semua): jika kebohongan membuat semua kotak abu-abu, gunakan warna bohong aktif (Kuning / Hijau)
  if (fibStatuses.every(s => s === 'absent')) {
    offset = (offset === 1) ? 2 : 1;
    liedStatus = statusCycle[(trueIdx + offset) % 3];
    if (liedStatus === 'absent') {
      liedStatus = (trueStatus === 'present') ? 'correct' : 'present';
    }
    fibStatuses[liePos] = liedStatus;
  }

  fibbleWordMap[guessWord] = {
    word: guessWord,
    trueStatuses,
    fibStatuses,
    liePos,
    trueStatus,
    liedStatus,
    flaggedPos: -1,
    lockedPositions: Array(len).fill(false),
    isLieRevealed: false
  };
  if (!fibbleRowOrder.includes(guessWord)) {
    fibbleRowOrder.push(guessWord);
  }

  const correctCount = fibStatuses.filter(s => s === 'correct').length;
  const presentCount = fibStatuses.filter(s => s === 'present').length;
  return { statuses: fibStatuses, correctCount, presentCount };
}

function countFibbleImpliedLies(candidateTarget, priorWord, priorDisplayedStatuses) {
  const hypotheticalTrue = getWordleFeedback(priorWord, candidateTarget);
  let lieCount = 0;
  let lieIdx = -1;
  for (let i = 0; i < priorDisplayedStatuses.length && i < hypotheticalTrue.length; i++) {
    if (priorDisplayedStatuses[i] !== hypotheticalTrue[i]) {
      lieCount++;
      lieIdx = i;
    }
  }

  // Penanganan khusus huruf kembar (misal "MALAM" punya 2 'M' atau 2 'A'):
  // Dalam Wordle standar, jika hanya ada 1 huruf 'M' yang kuning (present) dan 1 'M' yang abu-abu (absent),
  // getWordleFeedback selalu menaruh kuning di 'M' paling kiri dan abu-abu di 'M' paling kanan.
  // Namun di Fibble, jika baris sebelumnya menampilkan 'M' kiri = Abu-abu dan 'M' kanan = Kuning
  // (akibat kebohongan pada salah satu huruf), penonton secara alami membaca petunjuk itu sebagai
  // "ada 1 huruf M (kuning) dan bukan 2 huruf M (abu-abu)".
  // Jika evaluasi kaku kiri-ke-kanan menghasilkan > 1 bohong, cek apakah menukar posisi kuning/abu-abu
  // antar huruf kembar non-hijau yang sama membuat baris tersebut valid tepat 1 bohong!
  if (lieCount > 1 && priorWord && candidateTarget) {
    const adjustedTrue = [...hypotheticalTrue];
    const nonGreenByChar = {};
    for (let i = 0; i < priorWord.length; i++) {
      // Hanya huruf kembar yang bukan hijau (correct) di hypotheticalTrue
      if (adjustedTrue[i] !== 'correct') {
        const ch = priorWord[i];
        if (!nonGreenByChar[ch]) nonGreenByChar[ch] = [];
        nonGreenByChar[ch].push(i);
      }
    }

    for (const ch in nonGreenByChar) {
      const indices = nonGreenByChar[ch];
      if (indices.length < 2) continue;
      const presentCount = indices.filter(idx => adjustedTrue[idx] === 'present').length;
      if (presentCount > 0 && presentCount < indices.length) {
        // Prioritaskan menaruh 'present' (kuning) pada indeks huruf kembar yang memang tampil 'present' di papan
        const sortedIndices = [...indices].sort((a, b) => {
          const aIsPresent = priorDisplayedStatuses[a] === 'present' ? 0 : 1;
          const bIsPresent = priorDisplayedStatuses[b] === 'present' ? 0 : 1;
          return aIsPresent - bIsPresent || (a - b);
        });
        sortedIndices.forEach((posIdx, rank) => {
          adjustedTrue[posIdx] = (rank < presentCount) ? 'present' : 'absent';
        });
      }
    }

    let adjLieCount = 0;
    let adjLieIdx = -1;
    for (let i = 0; i < priorDisplayedStatuses.length && i < adjustedTrue.length; i++) {
      if (priorDisplayedStatuses[i] !== adjustedTrue[i]) {
        adjLieCount++;
        adjLieIdx = i;
      }
    }
    if (adjLieCount === 1) {
      return { lieCount: adjLieCount, lieIdx: adjLieIdx, impliedTrueStatuses: adjustedTrue };
    }
  }

  return { lieCount, lieIdx, impliedTrueStatuses: hypotheticalTrue };
}

function getVisibleFibbleBoardWords() {
  const visible = new Set();
  if (typeof board !== 'undefined' && board) {
    board.querySelectorAll('.tile.fibble-tile').forEach(t => {
      if (t.dataset && t.dataset.fibbleWord) visible.add(t.dataset.fibbleWord);
    });
  }
  return visible;
}

function validateFibbleHardModePair(guessWord, pastWord) {
  const rec = fibbleWordMap[pastWord];
  if (!rec || !rec.fibStatuses) return { valid: true };
  // Hanya validasi terhadap baris yang masih tampil/terlihat di papan #board agar penonton tidak terjebak oleh baris yang sudah tergeser hilang
  const visibleWords = getVisibleFibbleBoardWords();
  if (visibleWords.size > 0 && !visibleWords.has(pastWord)) return { valid: true };

  const { lieCount, lieIdx } = countFibbleImpliedLies(guessWord, pastWord, rec.fibStatuses);
  const isEn = (typeof lastLang !== 'undefined' && lastLang === 'en');

  // 1. Aturan utama Hard Mode Fibble.xyz: setiap baris sebelumnya WAJIB memiliki tepat 1 kebohongan terhadap tebakan baru
  if (lieCount !== 1) {
    return {
      valid: false,
      msg: isEn
        ? `Hard Mode: "${pastWord}" would have ${lieCount} lies (must be 1)!`
        : `Hard Mode: Kata "${pastWord}" jadi punya ${lieCount} bohong (wajib tepat 1)!`,
      conflictWord: pastWord
    };
  }

  // 2. Jika kebohongan pada baris pastWord sudah terbongkar, posisi kebohongannya wajib sama dengan posisi yang terbongkar
  if (rec.isLieRevealed && lieIdx !== rec.liePos) {
    return {
      valid: false,
      msg: isEn
        ? `On "${pastWord}", the lie was exposed at letter #${rec.liePos + 1} ("${pastWord[rec.liePos]}")!`
        : `Pada "${pastWord}", kotak bohong sudah terbongkar di huruf "${pastWord[rec.liePos]}" (kotak ke-${rec.liePos + 1})!`,
      conflictWord: pastWord
    };
  }

  // 3. Di Ultra Hard Mode, bendera detektif (Flag Bohong) & kunci jujur (Lock Jujur) yang dipasang juga wajib dipatuhi
  if (hardModeState === 'ultra') {
    if (rec.flaggedPos !== -1 && lieIdx !== rec.flaggedPos) {
      return {
        valid: false,
        msg: isEn
          ? `Ultra Hard: On "${pastWord}", you flagged "${pastWord[rec.flaggedPos]}" as the lie!`
          : `Ultra Hard: Pada "${pastWord}", kamu menandai "${pastWord[rec.flaggedPos]}" sebagai kotak bohong!`,
        conflictWord: pastWord
      };
    }
    if (rec.lockedPositions && rec.lockedPositions[lieIdx]) {
      return {
        valid: false,
        msg: isEn
          ? `Ultra Hard: On "${pastWord}", letter "${pastWord[lieIdx]}" is locked as true!`
          : `Ultra Hard: Pada "${pastWord}", huruf "${pastWord[lieIdx]}" sudah dikunci jujur!`,
        conflictWord: pastWord
      };
    }
  }

  return { valid: true };
}

function setupFibbleTileInteractions(rowEl, tileEl, guessWord, colIdx) {
  if (!tileEl || !guessWord || guessWord === currentWord) return;
  tileEl.classList.add('fibble-tile');
  tileEl.dataset.fibbleWord = guessWord;
  tileEl.dataset.fibbleCol = String(colIdx);

  tileEl.onclick = function(e) {
    if (e) e.stopPropagation();
    if (isGameOver) return;
    toggleFibbleTileFlag(guessWord, colIdx);
  };

  tileEl.oncontextmenu = function(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isGameOver) return;
    toggleFibbleTileLock(guessWord, colIdx);
    return false;
  };

  renderFibbleTileDecorations(tileEl, guessWord, colIdx);
}

function getFibbleAlternativeStatuses(displayedStatus) {
  if (displayedStatus === 'correct') return ['present', 'absent'];
  if (displayedStatus === 'present') return ['correct', 'absent'];
  return ['present', 'correct'];
}

function toggleFibbleTileFlag(guessWord, colIdx) {
  const rec = fibbleWordMap[guessWord];
  if (!rec || rec.isLieRevealed) return;
  const displayedStatus = (rec.fibStatuses && rec.fibStatuses[colIdx]) || 'absent';
  const alts = getFibbleAlternativeStatuses(displayedStatus);

  if (rec.flaggedPos !== colIdx) {
    rec.flaggedPos = colIdx;
    rec.flaggedAssumedStatus = alts[0];
    if (rec.lockedPositions) rec.lockedPositions[colIdx] = false;
  } else {
    const curIdx = alts.indexOf(rec.flaggedAssumedStatus);
    if (curIdx >= 0 && curIdx < alts.length - 1) {
      rec.flaggedAssumedStatus = alts[curIdx + 1];
    } else {
      rec.flaggedPos = -1;
      rec.flaggedAssumedStatus = null;
    }
  }
  refreshFibbleRowDOM(guessWord);
  updateFibbleInfoBarUI();
}

function toggleFibbleTileLock(guessWord, colIdx) {
  const rec = fibbleWordMap[guessWord];
  if (!rec || rec.isLieRevealed) return;
  if (!rec.lockedPositions) rec.lockedPositions = Array(WORD_LENGTH).fill(false);
  rec.lockedPositions[colIdx] = !rec.lockedPositions[colIdx];
  if (rec.lockedPositions[colIdx] && rec.flaggedPos === colIdx) {
    rec.flaggedPos = -1;
    rec.flaggedAssumedStatus = null;
  }
  refreshFibbleRowDOM(guessWord);
  updateFibbleInfoBarUI();
}

function getFibbleStatusHexColor(st) {
  const isSepia = document.body && document.body.classList.contains('theme-sepia');
  if (st === 'correct') return '#16a34a';
  if (st === 'present') return '#c6aa24';
  return isSepia ? '#857466' : '#3a4454';
}

function renderFibbleTileDecorations(tileEl, guessWord, colIdx) {
  if (!tileEl) return;
  const rec = fibbleWordMap[guessWord];
  tileEl.classList.remove('fibble-flagged', 'fibble-locked', 'fibble-lie-revealed', 'is-peeling');
  tileEl.style.background = '';
  tileEl.style.removeProperty('--fib-lied-bg');
  tileEl.style.removeProperty('--fib-true-bg');
  tileEl.style.removeProperty('--fib-flag-bg');
  tileEl.style.removeProperty('--fib-flag-border');
  const oldSurface = tileEl.querySelector('.fibble-peel-surface');
  if (oldSurface) oldSurface.remove();
  const oldFlagCorner = tileEl.querySelector('.fibble-flag-corner');
  if (oldFlagCorner) oldFlagCorner.remove();
  const oldFlag = tileEl.querySelector('.fibble-flag-badge');
  if (oldFlag) oldFlag.remove();
  const oldLock = tileEl.querySelector('.fibble-lock-badge');
  if (oldLock) oldLock.remove();
  const oldLieIcon = tileEl.querySelector('.fibble-lie-icon-badge');
  if (oldLieIcon) oldLieIcon.remove();

  if (!rec) return;

  if (rec.isLieRevealed && rec.liePos === colIdx) {
    tileEl.classList.add('fibble-lie-revealed');
    // Opsi 1: Diagonal Sticker Peel (100% Warna Bohong mengelupas diagonal ke 20% Pojok Kanan-Atas + 80% Warna Jujur)
    const liedHex = getFibbleStatusHexColor(rec.liedStatus);
    const trueHex = getFibbleStatusHexColor(rec.trueStatus);
    tileEl.style.setProperty('--fib-lied-bg', liedHex);
    tileEl.style.setProperty('--fib-true-bg', trueHex);

    const peelSurface = document.createElement('div');
    peelSurface.className = 'fibble-peel-surface';
    peelSurface.innerHTML = '<div class="fibble-true-layer"></div><div class="fibble-fake-layer"></div><div class="fibble-crease-line"></div>';
    tileEl.appendChild(peelSurface);

    const trueLabelMap = { correct: 'Hijau (Tepat)', present: 'Kuning (Ada)', absent: 'Abu-abu (Salah)' };
    const liedLabelMap = { correct: 'Hijau', present: 'Kuning', absent: 'Abu-abu' };
    tileEl.title = `BOHONG! Tampil ${liedLabelMap[rec.liedStatus]}, Aslinya ${trueLabelMap[rec.trueStatus]}`;

    const lieIcon = document.createElement('span');
    lieIcon.className = 'fibble-lie-icon-badge';
    lieIcon.innerHTML = '<i class="fa-solid fa-flag"></i>';
    tileEl.appendChild(lieIcon);

    if (!rec.hasPlayedPeelAnim) {
      rec.hasPlayedPeelAnim = true;
      void tileEl.offsetWidth;
      tileEl.classList.add('is-peeling');
      setTimeout(() => {
        if (typeof spawnTileMicroSparks === 'function') {
          spawnTileMicroSparks(tileEl, liedHex, 5);
        }
      }, 220);
    }
    return;
  }

  if (rec.flaggedPos === colIdx) {
    const displayedStatus = (rec.fibStatuses && rec.fibStatuses[colIdx]) || 'absent';
    const assumedStatus = rec.flaggedAssumedStatus || getFibbleAlternativeStatuses(displayedStatus)[0];
    const flagHex = getFibbleStatusHexColor(assumedStatus);
    const flagBorder = assumedStatus === 'absent' ? '#94a3b8' : flagHex;
    const statusLabelMap = { correct: 'Hijau (Tepat)', present: 'Kuning (Ada)', absent: 'Abu-abu (Salah)' };

    tileEl.classList.add('fibble-flagged');
    tileEl.style.setProperty('--fib-flag-bg', flagHex);
    tileEl.style.setProperty('--fib-flag-border', flagBorder);
    tileEl.title = `Dugaan Host: Aslinya ${statusLabelMap[assumedStatus] || assumedStatus} (Klik lagi untuk ganti warna / hapus)`;

    const cornerEl = document.createElement('div');
    cornerEl.className = 'fibble-flag-corner';
    cornerEl.innerHTML = '<div class="fibble-flag-corner-fill"></div><div class="fibble-flag-corner-crease"></div>';
    tileEl.appendChild(cornerEl);
  } else if (rec.lockedPositions && rec.lockedPositions[colIdx]) {
    tileEl.classList.add('fibble-locked');
    const lockEl = document.createElement('span');
    lockEl.className = 'fibble-lock-badge';
    lockEl.innerHTML = '<i class="fa-solid fa-shield-halved"></i>';
    tileEl.appendChild(lockEl);
  }
}

function refreshFibbleRowDOM(guessWord) {
  if (!board) return;
  const tiles = board.querySelectorAll(`.tile.fibble-tile[data-fibble-word="${guessWord}"]`);
  tiles.forEach(tile => {
    const colIdx = parseInt(tile.dataset.fibbleCol, 10);
    if (!isNaN(colIdx)) {
      renderFibbleTileDecorations(tile, guessWord, colIdx);
    }
  });
}

function updateFibbleInfoBarUI() {
  const statusEl = document.getElementById('fibbleStatusText');
  const btnEl = document.getElementById('fibbleRevealOneBtn');
  if (!statusEl) return;

  const totalRows = fibbleRowOrder.length;
  let flaggedCount = 0;
  let revealedCount = 0;
  let unrevealedCount = 0;

  fibbleRowOrder.forEach(w => {
    const r = fibbleWordMap[w];
    if (!r) return;
    if (r.flaggedPos !== -1) flaggedCount++;
    if (r.isLieRevealed) revealedCount++;
    else unrevealedCount++;
  });

  if (revealedCount > 0 && unrevealedCount === 0 && totalRows > 0) {
    statusEl.innerHTML = `<i class="fa-solid fa-flag"></i> Terbongkar (${revealedCount}/${totalRows})`;
  } else if (flaggedCount > 0) {
    statusEl.innerHTML = `<i class="fa-solid fa-flag"></i> ${flaggedCount}/${totalRows} Ditandai`;
  } else {
    statusEl.innerHTML = `<i class="fa-solid fa-flag"></i> Klik: Tandai`;
  }

  if (btnEl) {
    btnEl.style.display = (unrevealedCount > 0 && !isGameOver) ? 'inline-flex' : 'none';
  }
}

function revealNextFibbleLie(e) {
  if (e) e.stopPropagation();
  if (currentGameMode !== 'fibble') return;

  // Cari baris terlama yang masih tampil di #board dan belum terbongkar kebohongannya
  const visibleWords = new Set();
  if (board) {
    board.querySelectorAll('.tile.fibble-tile').forEach(t => {
      if (t.dataset.fibbleWord) visibleWords.add(t.dataset.fibbleWord);
    });
  }

  let targetRec = null;
  for (let i = 0; i < fibbleRowOrder.length; i++) {
    const w = fibbleRowOrder[i];
    const r = fibbleWordMap[w];
    if (r && !r.isLieRevealed && (visibleWords.size === 0 || visibleWords.has(w))) {
      targetRec = r;
      break;
    }
  }

  if (!targetRec) {
    if (typeof showToast === 'function') {
      showToast('Semua baris di papan sudah terbongkar kebohongannya!', 2000);
    }
    return;
  }

  targetRec.isLieRevealed = true;
  refreshFibbleRowDOM(targetRec.word);
  updateFibbleInfoBarUI();

  const trueLabelMap = { correct: 'HIJAU (Tepat)', present: 'KUNING (Ada)', absent: 'ABU-ABU (Salah)' };
  const letter = targetRec.word[targetRec.liePos];
  if (typeof showToast === 'function') {
    showToast(`Terbongkar! Pada "${targetRec.word}", huruf "${letter}" (kotak ke-${targetRec.liePos + 1}) BOHONG — aslinya ${trueLabelMap[targetRec.trueStatus]}!`, 3400);
  }
}

let _fibbleSuspectFadeTimer = null;
let _fibbleSuspectRemoveTimer = null;

function clearFibbleTemporarySuspects() {
  if (_fibbleSuspectFadeTimer) {
    clearTimeout(_fibbleSuspectFadeTimer);
    _fibbleSuspectFadeTimer = null;
  }
  if (_fibbleSuspectRemoveTimer) {
    clearTimeout(_fibbleSuspectRemoveTimer);
    _fibbleSuspectRemoveTimer = null;
  }
  if (!board) return;
  board.querySelectorAll('.fibble-row-lie-count, .fibble-suspect-badge, .fibble-suspect-peek').forEach(el => el.remove());
  board.querySelectorAll('.tile.fibble-suspect-temp, .tile.fibble-suspect-zero').forEach(t => {
    t.classList.remove('fibble-suspect-temp', 'is-multi-suspect', 'fibble-suspect-zero');
    t.style.removeProperty('--fib-assumed-bg');
    t.style.removeProperty('--fib-assumed-border');
  });
}

function showFibbleConflictRowBadgeOnly(referenceWord, conflictWord) {
  clearFibbleTemporarySuspects();
  if (!board || currentGameMode !== 'fibble' || !referenceWord || !conflictWord || isGameOver) return;
  const rec = fibbleWordMap[conflictWord];
  if (!rec || !rec.fibStatuses) return;

  const evalRes = countFibbleImpliedLies(referenceWord, conflictWord, rec.fibStatuses);
  const lieCount = evalRes.lieCount;

  const allRows = board.querySelectorAll('.board-row');
  allRows.forEach(boardRow => {
    const firstTile = boardRow.querySelector('.tile.fibble-tile');
    if (!firstTile || firstTile.dataset.fibbleWord !== conflictWord) return;
    const badge = document.createElement('span');
    badge.className = 'fibble-row-lie-count';
    badge.textContent = `${lieCount}!`;
    boardRow.appendChild(badge);
  });

  _fibbleSuspectFadeTimer = setTimeout(() => {
    if (!board) return;
    board.querySelectorAll('.fibble-row-lie-count').forEach(el => el.classList.add('is-fading'));
  }, 1400);

  _fibbleSuspectRemoveTimer = setTimeout(() => {
    clearFibbleTemporarySuspects();
  }, 1750);
}

function updateFibbleImpliedLieBadges(referenceWord) {
  clearFibbleTemporarySuspects();
  if (!board || currentGameMode !== 'fibble' || !referenceWord || referenceWord.length !== WORD_LENGTH || isGameOver) return;

  const allRows = board.querySelectorAll('.board-row');
  allRows.forEach(boardRow => {
    const rowTiles = boardRow.querySelectorAll('.tile.fibble-tile');
    if (!rowTiles || rowTiles.length === 0) return;
    const rowWord = rowTiles[0].dataset.fibbleWord;
    if (!rowWord || rowWord === referenceWord) return;
    const rec = fibbleWordMap[rowWord];
    if (!rec || !rec.fibStatuses) return;

    const evalRes = countFibbleImpliedLies(referenceWord, rowWord, rec.fibStatuses);
    const impliedTrue = evalRes.impliedTrueStatuses || getWordleFeedback(rowWord, referenceWord);
    const suspectIndices = [];
    for (let i = 0; i < rec.fibStatuses.length && i < impliedTrue.length; i++) {
      if (rec.fibStatuses[i] !== impliedTrue[i]) {
        suspectIndices.push(i);
      }
    }
    const lieCount = suspectIndices.length;
    const isConflict = (lieCount !== 1);

    // 1. Opsi 1 (Intipan Sudut Warna Asumsi Tanpa Teks):
    if (!rec.isLieRevealed) {
      if (lieCount === 0) {
        rowTiles.forEach(t => t.classList.add('fibble-suspect-zero'));
      } else {
        suspectIndices.forEach(colIdx => {
          const tileEl = rowTiles[colIdx];
          if (!tileEl) return;
          const assumedStatus = impliedTrue[colIdx] || 'absent';
          const assumedHex = getFibbleStatusHexColor(assumedStatus);
          const borderCol = isConflict ? '#f43f5e' : (assumedStatus === 'absent' ? '#94a3b8' : assumedHex);

          tileEl.classList.add('fibble-suspect-temp');
          if (isConflict) tileEl.classList.add('is-multi-suspect');
          tileEl.style.setProperty('--fib-assumed-bg', assumedHex);
          tileEl.style.setProperty('--fib-assumed-border', borderCol);

          const peekEl = document.createElement('div');
          peekEl.className = 'fibble-suspect-peek';
          peekEl.innerHTML = '<div class="fibble-suspect-peek-fill"></div><div class="fibble-suspect-peek-crease"></div>';
          tileEl.appendChild(peekEl);

          const sBadge = document.createElement('span');
          sBadge.className = 'fibble-suspect-badge';
          sBadge.innerHTML = isConflict ? '<i class="fa-solid fa-bolt"></i>' : '<i class="fa-solid fa-flag"></i>';
          tileEl.appendChild(sBadge);
        });
      }
    }

    // 2. Indikator ringkas di kanan baris (1✓ = valid 1 bohong, 0! / 2! = konflik)
    const badge = document.createElement('span');
    badge.className = 'fibble-row-lie-count' + (lieCount === 1 ? ' is-one-lie' : '');
    badge.textContent = lieCount === 1 ? '1✓' : `${lieCount}!`;
    boardRow.appendChild(badge);
  });

  // Hilangkan sorotan sementara secara halus setelah 3.8 detik agar penonton sempat mengamati seluruh baris
  _fibbleSuspectFadeTimer = setTimeout(() => {
    if (!board) return;
    board.querySelectorAll('.fibble-suspect-badge, .fibble-suspect-peek, .fibble-row-lie-count').forEach(el => el.classList.add('is-fading'));
    board.querySelectorAll('.tile.fibble-suspect-temp, .tile.fibble-suspect-zero').forEach(t => {
      t.classList.remove('fibble-suspect-temp', 'is-multi-suspect', 'fibble-suspect-zero');
    });
  }, 3400);

  _fibbleSuspectRemoveTimer = setTimeout(() => {
    clearFibbleTemporarySuspects();
  }, 3800);
}

function spawnTileMicroSparks(tileEl, primaryColor = '#4ade80', count = 5) {
  if (!tileEl || !isGameAnimationsEnabled) return;
  if (document.body && (document.body.classList.contains('low-power-mode') || document.body.classList.contains('no-animations'))) return;
  const rect = tileEl.getBoundingClientRect();
  if (!rect || (rect.width === 0 && rect.height === 0)) return;
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 3;
  const colors = [primaryColor, '#fde047', '#ffffff'];

  for (let i = 0; i < count; i++) {
    const spark = document.createElement('span');
    spark.className = 'tile-micro-spark';
    const angle = (-Math.PI / 2) + ((i - (count - 1) / 2) * 0.48) + ((Math.random() - 0.5) * 0.2);
    const dist = 18 + Math.random() * 16;
    const tx = Math.round(Math.cos(angle) * dist);
    const ty = Math.round(Math.sin(angle) * dist);
    spark.style.left = cx + 'px';
    spark.style.top = cy + 'px';
    spark.style.background = colors[i % colors.length];
    spark.style.boxShadow = `0 0 6px ${colors[i % colors.length]}`;
    spark.style.setProperty('--tx', tx + 'px');
    spark.style.setProperty('--ty', ty + 'px');
    document.body.appendChild(spark);
    setTimeout(() => { if (spark.parentNode) spark.remove(); }, 540);
  }
}
window.spawnTileMicroSparks = spawnTileMicroSparks;

function revealAllFibbleLiesOnBoard() {
  if (currentGameMode !== 'fibble') return;
  clearFibbleTemporarySuspects();

  // Urutkan baris yang tampil di papan dari atas ke bawah agar terkupas satu per satu secara dramatis
  const visibleWordsInOrder = [];
  if (board) {
    const rows = board.querySelectorAll('.board-row');
    rows.forEach(rEl => {
      const ft = rEl.querySelector('.tile.fibble-tile');
      if (ft && ft.dataset.fibbleWord && !visibleWordsInOrder.includes(ft.dataset.fibbleWord)) {
        visibleWordsInOrder.push(ft.dataset.fibbleWord);
      }
    });
  }
  const targetList = visibleWordsInOrder.length > 0 ? visibleWordsInOrder : [...fibbleRowOrder];

  targetList.forEach((w, idx) => {
    const r = fibbleWordMap[w];
    if (!r) return;
    const stepDelay = isGameAnimationsEnabled ? (idx * 210) : 0;
    setTimeout(() => {
      r.isLieRevealed = true;
      refreshFibbleRowDOM(w);
      if (window.sounds && typeof window.sounds.playScanRow === 'function') {
        window.sounds.playScanRow(idx);
      }
      if (idx === targetList.length - 1) {
        updateFibbleInfoBarUI();
      }
    }, stepDelay);
  });
}

function onFibbleAfterGuess(rowEl, guessWord, guessCount, queueLen = 0) {
  if (currentGameMode !== 'fibble') return;
  const flipCfg = (typeof getFlipSpeedConfig === 'function') ? getFlipSpeedConfig(queueLen) : { shouldFlip: false };
  const revealDelay = flipCfg.shouldFlip ? ((WORD_LENGTH * flipCfg.stepDelay) + flipCfg.revealOffset + 150) : 150;

  setTimeout(() => {
    if (currentGameMode !== 'fibble') return;
    updateFibbleInfoBarUI();
    if (guessWord !== currentWord && guessCount >= 2 && queueLen <= 3) {
      updateFibbleImpliedLieBadges(guessWord);
    }

    if (guessWord === currentWord) return;

    // Kasus unik Fibble.xyz ("Not quite. Still lyin'"): 5 kotak hijau semua, tapi 1 di antaranya hijau bohong!
    const rec = fibbleWordMap[guessWord];
    if (rec && rec.fibStatuses.every(s => s === 'correct')) {
      if (typeof showToast === 'function') {
        showToast('4 Hijau Jujur + 1 Hijau Bohong! Masih ada 1 huruf yang menipu!', 3200);
      }
    }

    // Di mode Normal (off), setelah 5 tebakan otomatis bongkar 1 baris terlama sebagai bantuan live stream
    if (hardModeState === 'off' && guessCount === 5) {
      revealNextFibbleLie();
    }
  }, revealDelay);
}

window.initFibbleRound = initFibbleRound;
window.pickFibbleInitialGuess = pickFibbleInitialGuess;
window.evaluateFibbleGuess = evaluateFibbleGuess;
window.validateFibbleHardModePair = validateFibbleHardModePair;
window.setupFibbleTileInteractions = setupFibbleTileInteractions;
window.revealNextFibbleLie = revealNextFibbleLie;
window.revealAllFibbleLiesOnBoard = revealAllFibbleLiesOnBoard;
window.updateFibbleInfoBarUI = updateFibbleInfoBarUI;
window.onFibbleAfterGuess = onFibbleAfterGuess;
