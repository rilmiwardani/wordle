// ═══════════════════════════════════════════════════════════════════
// WORD CLUSTER (KATA TERKAIT) GAME LOGIC
// ═══════════════════════════════════════════════════════════════════
let wordClusterCurrentTopic = null;
let wordClusterItems = []; // [{ index, word, points, isSolved, isJustSolved, solver, revealedLetters: [] }]
let wordClusterRound = 1;
let wordClusterCustomWords = null;
let wordClusterTransitionTimer = null;
let wordClusterShuffledPool = [];
let wordClusterPuzzleIndex = 0;

function getWordClusterActivePool() {
  if (Array.isArray(window.wordClusterCustomWords) && window.wordClusterCustomWords.length > 0) {
    return window.wordClusterCustomWords;
  }
  try {
    const saved = localStorage.getItem('wordcluster_custom_words');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        window.wordClusterCustomWords = parsed;
        return parsed;
      }
    }
  } catch(e) {}
  return window.WORDCLUSTER_DEFAULT_PUZZLES || window.WORDCLUSTER_PUZZLES || [];
}

function startWordClusterGame() {
  if (currentGameMode !== 'wordcluster') return;

  if (wordClusterTransitionTimer) {
    clearTimeout(wordClusterTransitionTimer);
    wordClusterTransitionTimer = null;
  }

  const pool = getWordClusterActivePool();
  if (!pool || pool.length === 0) return;

  // Cek apakah ada antrean kocokan topik yang tersimpan di sesi browser
  try {
    if (wordClusterShuffledPool.length === 0) {
      const savedPool = sessionStorage.getItem('wordcluster_shuffled_pool');
      const savedIdx = parseInt(sessionStorage.getItem('wordcluster_pool_idx') || '0');
      if (savedPool) {
        const parsed = JSON.parse(savedPool);
        if (Array.isArray(parsed) && parsed.length === pool.length && savedIdx < parsed.length) {
          wordClusterShuffledPool = parsed;
          wordClusterPuzzleIndex = savedIdx;
        }
      }
    }
  } catch(e) {}

  // Kocok (shuffle) pool secara acak jika baru pertama kali atau seluruh topik sudah habis dimainkan (no repeat)
  if (wordClusterShuffledPool.length === 0 || wordClusterPuzzleIndex >= wordClusterShuffledPool.length) {
    wordClusterShuffledPool = [...pool];
    for (let i = wordClusterShuffledPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [wordClusterShuffledPool[i], wordClusterShuffledPool[j]] = [wordClusterShuffledPool[j], wordClusterShuffledPool[i]];
    }
    wordClusterPuzzleIndex = 0;
    try {
      sessionStorage.setItem('wordcluster_shuffled_pool', JSON.stringify(wordClusterShuffledPool));
      sessionStorage.setItem('wordcluster_pool_idx', '0');
    } catch(e) {}
    console.log(`[WordCluster] Shuffled ${wordClusterShuffledPool.length} topics. Playing without repeats!`);
  }

  const rawPuzzle = wordClusterShuffledPool[wordClusterPuzzleIndex];
  wordClusterPuzzleIndex++;
  try {
    sessionStorage.setItem('wordcluster_pool_idx', wordClusterPuzzleIndex.toString());
  } catch(e) {}

  if (!rawPuzzle) return;

  wordClusterCurrentTopic = rawPuzzle.topic ? rawPuzzle.topic.toUpperCase().trim() : "KATA TERKAIT";

  // Sediakan 6 kata dengan poin bertingkat dari terbesar ke terkecil: 60, 50, 40, 30, 20, 10
  const stdPoints = [60, 50, 40, 30, 20, 10];
  const wordsList = Array.isArray(rawPuzzle.words) ? rawPuzzle.words.slice(0, 6) : [];

  wordClusterItems = wordsList.map((item, idx) => {
    let wordStr = typeof item === 'string' ? item : (item.word || '');
    wordStr = wordStr.toUpperCase().trim().replace(/[^A-Z]/g, '');
    const pts = (typeof item === 'object' && item.points) ? item.points : (stdPoints[idx] || 10);
    return {
      index: idx,
      word: wordStr,
      points: pts,
      isSolved: false,
      isJustSolved: false,
      solver: null,
      revealedLetters: [0] // Huruf pertama otomatis terbuka sebagai petunjuk awal
    };
  });

  renderWordClusterUI();
  console.log(`[WordCluster] Round ${wordClusterRound} started: ${wordClusterCurrentTopic} (${wordClusterItems.length} words)`);
}

function renderWordClusterUI() {
  const container = document.getElementById('wordClusterContainer');
  if (!container || currentGameMode !== 'wordcluster') return;

  // 1. Update Judul Topik, Ronde, & Instruksi Chat Hint
  const topicTitleEl = document.getElementById('wcTopicTitle');
  if (topicTitleEl) topicTitleEl.textContent = wordClusterCurrentTopic || 'TEMA KATA';

  const chatHintTopicEl = document.getElementById('wcChatHintTopic');
  if (chatHintTopicEl) {
    chatHintTopicEl.textContent = wordClusterCurrentTopic || 'topik ini';
  } else {
    const chatHintEl = document.getElementById('wcChatHintText');
    if (chatHintEl) chatHintEl.innerHTML = `Tebak kata yang berhubungan dengan <strong id="wcChatHintTopic">${wordClusterCurrentTopic || 'topik ini'}</strong>!`;
  }

  const globalRoundEl = document.getElementById('roundNumber');
  if (globalRoundEl) globalRoundEl.textContent = wordClusterRound;
  round = wordClusterRound;

  // 2. Update Badge Progress Tertebak
  const solvedCount = wordClusterItems.filter(it => it.isSolved).length;
  const progressTextEl = document.getElementById('wcProgressText');
  if (progressTextEl) progressTextEl.textContent = `${solvedCount} / ${wordClusterItems.length} Tertebak`;

  // 3. Render 6 Baris Kata
  const listEl = document.getElementById('wcWordsList');
  if (!listEl) return;
  listEl.innerHTML = '';

  wordClusterItems.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'wc-row' + (item.isSolved ? ' solved' : '');
    row.id = `wc-row-${idx}`;
    row.dataset.len = item.word.length;

    // Kotak Ubin Huruf Kata
    const tilesArea = document.createElement('div');
    tilesArea.className = 'wc-tiles-area';

    const wordLen = item.word.length;
    for (let c = 0; c < wordLen; c++) {
      const char = item.word[c] || '';
      const tile = document.createElement('div');
      tile.className = 'wc-tile';

      if (item.isSolved) {
        tile.classList.add('solved');
        if (item.isJustSolved) {
          tile.classList.add('just-solved');
        }
        tile.textContent = char;
      } else if (item.revealedLetters.includes(c)) {
        tile.classList.add('revealed');
        tile.textContent = char;
      } else {
        tile.classList.add('empty');
        tile.textContent = '';
      }
      tilesArea.appendChild(tile);
    }
    row.appendChild(tilesArea);

    // Kolom Kanan: Poin (jika belum tertebak) atau Avatar Pemenang (jika sudah tertebak)
    const metaCol = document.createElement('div');
    metaCol.className = 'wc-meta-col';

    if (!item.isSolved) {
      const ptsBadge = document.createElement('div');
      ptsBadge.className = 'wc-points-badge';
      ptsBadge.innerHTML = `<span class="wc-pts-num">${item.points}</span><span class="wc-pts-unit">pt</span>`;
      metaCol.appendChild(ptsBadge);
    } else {
      const guesserWrap = document.createElement('div');
      guesserWrap.className = 'wc-guesser-wrap' + (item.isJustSolved ? ' just-solved' : '');

      const avatarBox = document.createElement('div');
      avatarBox.className = 'wc-guesser-avatar-box';

      const avatar = document.createElement('img');
      avatar.className = 'wc-guesser-avatar';
      applyAvatarToImg(avatar, item.solver?.profilePic, item.solver?.nickname || item.solver?.name);
      avatarBox.appendChild(avatar);

      const ptsBadge = document.createElement('span');
      ptsBadge.className = 'wc-avatar-pts-badge';
      ptsBadge.textContent = `+${item.points}`;
      avatarBox.appendChild(ptsBadge);

      guesserWrap.appendChild(avatarBox);

      const infoBox = document.createElement('div');
      infoBox.className = 'wc-guesser-info';

      const nameLabel = document.createElement('span');
      nameLabel.className = 'wc-guesser-name';
      const uName = item.solver?.username || 'Pemain';
      nameLabel.textContent = uName;
      nameLabel.title = uName;
      infoBox.appendChild(nameLabel);

      guesserWrap.appendChild(infoBox);
      metaCol.appendChild(guesserWrap);
    }

    // Reset flag animasi satu kali agar di tebakan kata berikutnya ubin ini tidak ikut mental lagi
    if (item.isJustSolved) {
      setTimeout(() => { item.isJustSolved = false; }, 600);
    }

    row.appendChild(metaCol);
    listEl.appendChild(row);
  });
}

function processWordClusterGuess(guessWord, userData) {
  if (currentGameMode !== 'wordcluster' || isGameOver) return false;
  if (!guessWord || !wordClusterItems || wordClusterItems.length === 0) return false;

  const cleanGuess = guessWord.toUpperCase().trim().replace(/[^A-Z]/g, '');
  if (cleanGuess.length < 2) return false;

  // 1. Cari kecocokan kata tebakan langsung
  let matchedItem = wordClusterItems.find(item => item.word === cleanGuess);

  // 2. Jika tidak cocok langsung (misal penonton ketik kalimat/frasa seperti "tebak nelayan" atau "itu jangkar"),
  // cari per kata dari komentar asli yang belum tertebak
  if (!matchedItem && userData && userData.comment) {
    const tokens = userData.comment.toUpperCase().split(/\s+/).map(t => t.replace(/[^A-Z]/g, '')).filter(t => t.length >= 2);
    matchedItem = wordClusterItems.find(item => tokens.includes(item.word) && !item.isSolved);
  }

  if (!matchedItem) return false;

  const rawName = (userData && (userData.nickname || userData.uniqueId)) ? (userData.nickname || userData.uniqueId) : 'Pemain';

  // Jika kata sudah pernah tertebak
  if (matchedItem.isSolved) {
    return false;
  }

  // Tandai tertebak dan beri flag isJustSolved untuk animasi 1x
  matchedItem.isSolved = true;
  matchedItem.isJustSolved = true;
  matchedItem.solver = {
    username: rawName,
    profilePic: (userData && userData.profilePictureUrl) ? userData.profilePictureUrl : DEFAULT_VIEWER_AVATAR,
    userId: (userData && userData.uniqueId) ? userData.uniqueId : rawName
  };

  // Suara & Point
  if (window.sounds) {
    if (typeof window.sounds.playFlip === 'function') window.sounds.playFlip(0);
    if (typeof window.sounds.playGreenChime === 'function') {
      setTimeout(() => window.sounds.playGreenChime(), 150);
    }
  }
  if (window.playHostAudio) playHostAudio('correct');

  // Berikan poin ke leaderboard
  if (typeof addPoints === 'function' && userData) {
    addPoints(userData, matchedItem.points);
  }

  renderWordClusterUI();
  showToast(`@${rawName} menebak "${matchedItem.word}" (+${matchedItem.points} Poin)!`, 2400);

  // Cek apakah seluruh 6 kata sudah tertebak semua
  const allSolved = wordClusterItems.every(it => it.isSolved);
  if (allSolved) {
    setTimeout(() => {
      handleWordClusterWin();
    }, 2300); // Jeda 2.3 detik agar 6 ubin hijau terlihat penuh memuaskan sebelum popup muncul
  }

  return true;
}

function handleWordClusterWin() {
  if (isGameOver) return;
  isGameOver = true;

  if (window.sounds && typeof window.sounds.playWin === 'function') {
    window.sounds.playWin();
  }
  if (window.playHostAudio) playHostAudio('win');

  // Tampilkan multiWinOverlay
  const overlay = document.getElementById('multiWinOverlay');
  const list = document.getElementById('multiWinList');
  const title = document.getElementById('multiWinTitle');

  if (overlay && list) {
    if (title) title.textContent = `TOPIK SELESAI: ${wordClusterCurrentTopic}`;
    list.innerHTML = '';

    // Agregasikan poin pemenang per user
    const playerTotals = {};
    wordClusterItems.forEach(item => {
      if (item.solver) {
        const u = item.solver.username;
        if (!playerTotals[u]) {
          playerTotals[u] = {
            username: u,
            profilePic: item.solver.profilePic,
            points: 0,
            words: []
          };
        }
        playerTotals[u].points += item.points;
        playerTotals[u].words.push(item.word);
      }
    });

    const sortedPlayers = Object.values(playerTotals).sort((a, b) => b.points - a.points);
    sortedPlayers.forEach((player, index) => {
      const item = document.createElement('div');
      item.className = 'multi-win-item' + (index === 0 ? ' mvp' : '');

      let avHTML = `<div class="multi-win-letter">${player.username.charAt(0).toUpperCase()}</div>`;
      if (player.profilePic) {
        avHTML = `<img src="${player.profilePic}" alt="Avatar" class="multi-win-avatar" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"><div class="multi-win-letter" style="display:none;">${player.username.charAt(0).toUpperCase()}</div>`;
      }

      const crownHTML = index === 0 ? '<span class="multi-win-crown-icon" title="Juara 1 MVP"><i class="fa-solid fa-crown"></i></span>' : `<span class="multi-win-rank-badge">#${index + 1}</span>`;
      const mvpBadge = index === 0 ? '<span class="multi-win-mvp-badge"><i class="fa-solid fa-star"></i> MVP</span>' : '';
      const wordsCountText = `${player.words.length} Kata`;
      const wordsPreviewText = player.words.join(' • ');

      item.innerHTML = `
        <div class="multi-win-avatar-wrap">
          ${avHTML}
          ${crownHTML}
        </div>
        <div class="multi-win-info">
          <div class="multi-win-name-row">
            <span class="multi-win-name">${player.username}</span>
            ${mvpBadge}
          </div>
          <div class="multi-win-meta-row">
            <span class="multi-win-count-chip">${wordsCountText}</span>
            <span class="multi-win-words-txt" title="${player.words.join(', ')}">${wordsPreviewText}</span>
          </div>
        </div>
        <div class="multi-win-points">+${player.points} Pts</div>
      `;
      list.appendChild(item);
    });

    // Panggil transisi kemenangan multi-pemenang standar (terhubung ke Confetti & Like Progress Bar)
    if (typeof triggerWinTransition === 'function') {
      triggerWinTransition(10000, true);
    } else {
      overlay.classList.add('show');
      wordClusterTransitionTimer = setTimeout(() => {
        executeWordClusterRestart();
      }, 10000);
    }
  }
}

function executeWordClusterRestart() {
  if (wordClusterTransitionTimer) {
    clearTimeout(wordClusterTransitionTimer);
    wordClusterTransitionTimer = null;
  }
  const multiWin = document.getElementById('multiWinOverlay');
  if (multiWin) multiWin.classList.remove('show');
  if (typeof stopMultiWinAutoScroll === 'function') stopMultiWinAutoScroll();
  const likeProg = document.getElementById('multiLikeProgressContainer');
  if (likeProg) likeProg.style.display = 'none';

  isGameOver = false;
  wordClusterRound++;
  startWordClusterGame();
}

function revealWordClusterHint() {
  if (currentGameMode !== 'wordcluster' || isGameOver) return;
  // Cari baris belum tertebak pertama yang masih memiliki huruf tertutup
  const unsolvedItem = wordClusterItems.find(it => !it.isSolved && it.revealedLetters.length < it.word.length);
  if (!unsolvedItem) {
    showToast("Semua kata sudah terbuka atau tertebak!", 1800);
    return;
  }

  // Buka 1 huruf berikutnya
  const nextIdx = unsolvedItem.revealedLetters.length;
  if (nextIdx < unsolvedItem.word.length) {
    unsolvedItem.revealedLetters.push(nextIdx);
    renderWordClusterUI();
    if (window.sounds && typeof window.sounds.playFlip === 'function') window.sounds.playFlip(0);
    showToast(`Bantuan: Huruf ke-${nextIdx + 1} baris #${unsolvedItem.index + 1} terbuka (${unsolvedItem.word[nextIdx]})!`, 2000);
  }
}

function skipWordClusterRound() {
  if (currentGameMode !== 'wordcluster') return;
  if (window.playHostAudio) playHostAudio('click');
  showToast(`Melewati topik "${wordClusterCurrentTopic}"...`, 2000);
  executeWordClusterRestart();
}

window.revealWordClusterHint = revealWordClusterHint;
window.skipWordClusterRound = skipWordClusterRound;
window.startWordClusterGame = startWordClusterGame;
window.processWordClusterGuess = processWordClusterGuess;
