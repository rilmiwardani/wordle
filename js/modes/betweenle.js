// ═════════════════════════════════════════════════════════════════════════════
// 12. BETWEENLE (TEBAK ABJAD KAMUS A-Z) - AUTHENTIC OFFICIAL RULES ENGINE
// ═════════════════════════════════════════════════════════════════════════════

let betweenleLetterLength = 5; // Default 5 huruf (bisa 4, 5, 6, 7, 8)
let betweenleLengthMode = 'auto'; // 'auto' (mengikuti allowed_lengths) atau 'fixed'
let betweenleRound = 1;
let betweenleSecretWord = '';
let betweenleSecretIndex = -1;
let betweenleTopBound = null; // { word, index, isInitial, user, avatar }
let betweenleBottomBound = null; // { word, index, isInitial, user, avatar }
let betweenleInitialWordsCount = 0;
let betweenleCurrentWordsCount = 0;
let betweenleSortedDicts = {}; // cache array terurut per panjang huruf
let betweenleDictMap = {}; // cache Map word -> index untuk O(1) instant lookup
let betweenleGuessedWords = new Set(); // melacak kata yang sudah dievaluasi dalam ronde aktif
let lastBetweenleAudioTime = 0; // debounce throttle untuk SFX audio
let allAvailableBetweenleWords = {}; // shuffle bag per letter length
let betweenleGuessHistory = [];
let betweenleUserCooldown = new Map();
let betweenleIsGameOver = false;
let betweenleGuessCount = 0; // Jumlah tebakan valid yang dievaluasi dalam ronde ini

// Queue untuk animasi tebakan masuk secara berurutan & halus
let betweenleGuessQueue = [];
let betweenleIsAnimating = false;

// Helper: pemutaran audio Betweenle dengan throttle perlindungan audio overlap
function playBetweenleSoundSafely(soundMethodName) {
  if (!window.sounds || typeof window.sounds[soundMethodName] !== 'function') return;
  const now = Date.now();
  if (now - lastBetweenleAudioTime < 120) return; // minimal 120ms antar suara
  lastBetweenleAudioTime = now;
  window.sounds[soundMethodName]();
}

// Membuka dan menutup Modal Cara Bermain Betweenle
function openBetweenleHowToPlay() {
  const modal = document.getElementById('betweenleHowToPlayModal');
  if (modal) modal.style.display = 'flex';
}
window.openBetweenleHowToPlay = openBetweenleHowToPlay;

function closeBetweenleHowToPlay() {
  const modal = document.getElementById('betweenleHowToPlayModal');
  if (modal) modal.style.display = 'none';
}
window.closeBetweenleHowToPlay = closeBetweenleHowToPlay;

// Mendapatkan kamus terurut secara leksikografis (abjad A-Z)
function getBetweenleSortedDict(length) {
  if (betweenleSortedDicts[length] && betweenleSortedDicts[length].length > 50) {
    return betweenleSortedDicts[length];
  }

  const wordSet = new Set();
  if (allValidWords && allValidWords[length] && Array.isArray(allValidWords[length])) {
    for (let i = 0; i < allValidWords[length].length; i++) {
      const w = allValidWords[length][i];
      if (w && w.length === length) wordSet.add(w.trim().toUpperCase());
    }
  }
  if (allTargetWords && allTargetWords[length] && Array.isArray(allTargetWords[length])) {
    for (let i = 0; i < allTargetWords[length].length; i++) {
      const w = allTargetWords[length][i];
      if (w && w.length === length) wordSet.add(w.trim().toUpperCase());
    }
  }
  if (allValidWordsSets && allValidWordsSets[length] && allValidWordsSets[length].size > 0) {
    allValidWordsSets[length].forEach(w => {
      if (w && w.length === length) wordSet.add(w.trim().toUpperCase());
    });
  }
  if (fullValidDictionary && fullValidDictionary.size > 0) {
    fullValidDictionary.forEach(w => {
      if (w && w.length === length) wordSet.add(w.trim().toUpperCase());
    });
  }

  // Filter hanya alfabet murni A-Z dengan panjang yang tepat
  let words = Array.from(wordSet)
    .map(w => w.trim().toUpperCase())
    .filter(w => w.length === length && /^[A-Z]+$/.test(w));

  // PENTING: Urutkan secara leksikografis standar (A ke Z) tanpa localeCompare yang membuat urutan teracak
  words.sort((a, b) => (a < b ? -1 : (a > b ? 1 : 0)));

  if (words.length > 50) {
    betweenleSortedDicts[length] = words;
    const map = new Map();
    for (let i = 0; i < words.length; i++) {
      map.set(words[i], i);
    }
    betweenleDictMap[length] = map;
  }
  console.log(`[Betweenle] Initialized sorted dictionary for length ${length}: ${words.length} words. First: ${words[0]}, Last: ${words[words.length - 1]}`);
  return words;
}

// Helper: pencarian indeks kata instan O(1)
function getBetweenleWordIndex(word, length) {
  if (betweenleDictMap[length]) {
    const idx = betweenleDictMap[length].get(word);
    return idx !== undefined ? idx : -1;
  }
  const dict = getBetweenleSortedDict(length);
  return dict ? dict.indexOf(word) : -1;
}

// Helper: membersihkan antrean dari tebakan yang posisinya sudah berada di luar batas rentang baru
function pruneBetweenleQueue() {
  if (!betweenleTopBound || !betweenleBottomBound || betweenleGuessQueue.length === 0) return;
  const validQueue = [];
  for (let i = 0; i < betweenleGuessQueue.length; i++) {
    const item = betweenleGuessQueue[i];
    // Kata rahasia jackpot jangan pernah di-prune
    if (item.word === betweenleSecretWord) {
      validQueue.push(item);
      continue;
    }
    // Jika posisi tebakan sudah di luar rentang baru:
    if (item.guessIndex <= betweenleTopBound.index || item.guessIndex >= betweenleBottomBound.index) {
      // Masukkan langsung ke feed penonton tanpa menyita antrean visual papan utama
      addBetweenleFeedItem({
        word: item.word,
        user: item.userName,
        badgeType: 'badge-out',
        badgeText: 'LEWAT BATAS',
        pts: 0
      });
    } else {
      validQueue.push(item);
    }
  }
  betweenleGuessQueue = validQueue;
}

// Mengatur panjang huruf (3, 4, 5, 6, 7, 8, atau acak)
function setBetweenleLength(len) {
  if (betweenleIsAnimating) return;
  if (len === 'random' || len === 'auto') {
    betweenleLengthMode = 'auto';
    if (typeof resetWordLengthBags === 'function') resetWordLengthBags('betweenle');
  } else {
    betweenleLengthMode = 'fixed';
    const parsed = parseInt(len, 10);
    if (!isNaN(parsed) && parsed >= 3 && parsed <= 8) {
      betweenleLetterLength = parsed;
    }
  }

  // Mulai game baru dengan panjang huruf baru
  betweenleGuessQueue = [];
  betweenleIsAnimating = false;
  startBetweenleGame();
}
window.setBetweenleLength = setBetweenleLength;

// Memulai atau me-reset ronde permainan Betweenle sesuai aturan resmi
function startBetweenleGame() {
  // Ambil panjang kata yang diizinkan dari pengaturan game jika mode auto/acak (dukung 3–8 huruf)
  if (betweenleLengthMode !== 'fixed') {
    betweenleLetterLength = pickNextAllowedWordLength('betweenle', [3, 4, 5, 6, 7, 8], [5]);
  }
  WORD_LENGTH = betweenleLetterLength;
  document.documentElement.style.setProperty('--word-length', betweenleLetterLength);
  if (typeof updateBoardScaleUI === 'function') updateBoardScaleUI();

  const activeDict = getBetweenleSortedDict(betweenleLetterLength);
  if (!activeDict || activeDict.length < 10) {
    console.warn(`[Betweenle] Kamus kata belum siap atau sedang dimuat, memuat ulang wordlists...`);
    if (!wordsLoaded) {
      const currentLang = localStorage.getItem('wordle_lang') || 'id';
      loadWordLists(currentLang).then(() => {
        startBetweenleGame();
      }).catch(() => {
        showToast(`Gagal memuat kamus kata Betweenle!`, 3000);
      });
      return;
    }
    showToast(`Kamus kata ${betweenleLetterLength} huruf tidak mencukupi!`, 3000);
    return;
  }

  // Reset flag game over dan antrean
  isGameOver = false;
  betweenleIsGameOver = false;
  isProcessing = false;
  guessQueue = [];
  betweenleGuessQueue = [];
  betweenleIsAnimating = false;
  betweenleGuessCount = 0;
  betweenleUserCooldown.clear();
  if (typeof betweenleGuessedWords !== 'undefined' && betweenleGuessedWords.clear) {
    betweenleGuessedWords.clear();
  }
  if (typeof userGuessDedup !== 'undefined' && userGuessDedup.clear) {
    userGuessDedup.clear();
  }

  // Pilih kata target rahasia dari target words yang umum/dikenal dengan sistem Anti-Pengulangan (Shuffle Bag)
  let chosenWord = '';
  let targetIndex = -1;
  const targetCandidates = (allTargetWords && allTargetWords[betweenleLetterLength] && allTargetWords[betweenleLetterLength].length > 0)
    ? allTargetWords[betweenleLetterLength].filter(w => {
        const idx = activeDict.indexOf(w);
        return idx >= Math.floor(activeDict.length * 0.05) && idx <= Math.floor(activeDict.length * 0.95);
      })
    : [];

  if (targetCandidates.length > 0) {
    if (!allAvailableBetweenleWords[betweenleLetterLength] || allAvailableBetweenleWords[betweenleLetterLength].length === 0) {
      allAvailableBetweenleWords[betweenleLetterLength] = [...targetCandidates];
      shuffleArray(allAvailableBetweenleWords[betweenleLetterLength]);
    }
    chosenWord = allAvailableBetweenleWords[betweenleLetterLength].pop();
    targetIndex = activeDict.indexOf(chosenWord);
  } else {
    // Fallback if no target candidates
    if (!allAvailableBetweenleWords[betweenleLetterLength] || allAvailableBetweenleWords[betweenleLetterLength].length === 0) {
      const minIdx = Math.floor(activeDict.length * 0.1);
      const maxIdx = Math.floor(activeDict.length * 0.9);
      const fallbackCandidates = [];
      for(let i=minIdx; i<=maxIdx; i++) fallbackCandidates.push(activeDict[i]);
      allAvailableBetweenleWords[betweenleLetterLength] = fallbackCandidates;
      shuffleArray(allAvailableBetweenleWords[betweenleLetterLength]);
    }
    chosenWord = allAvailableBetweenleWords[betweenleLetterLength].pop();
    targetIndex = activeDict.indexOf(chosenWord);
  }

  betweenleSecretWord = chosenWord;
  betweenleSecretIndex = targetIndex;

  // Inisialisasi batas awal (A...A) dan batas akhir (Z...Z) sesuai aturan resmi Betweenle
  betweenleTopBound = {
    word: 'A'.repeat(betweenleLetterLength),
    index: -1,
    isInitial: true,
    user: 'Kamus Awal (A...A)',
    avatar: DICT_TOP_ICON
  };

  betweenleBottomBound = {
    word: 'Z'.repeat(betweenleLetterLength),
    index: activeDict.length,
    isInitial: true,
    user: 'Kamus Akhir (Z...Z)',
    avatar: DICT_BOTTOM_ICON
  };

  betweenleInitialWordsCount = activeDict.length;
  betweenleCurrentWordsCount = betweenleInitialWordsCount;

  // Sinkronkan ronde dengan badge ronde di header utama
  const roundNumEl = document.getElementById('roundNumber');
  if (roundNumEl) roundNumEl.textContent = betweenleRound;

  // Sinkronkan data-len pada board dan placeholder host
  const mainBoard = document.querySelector('.betweenle-main-board');
  if (mainBoard) mainBoard.setAttribute('data-len', betweenleLetterLength);
  const hostInput = document.getElementById('hostGuessInput');
  if (hostInput) hostInput.placeholder = `Tebak kata ${betweenleLetterLength} huruf...`;

  const feedListEl = document.getElementById('betweenleFeedList');
  if (feedListEl) {
    feedListEl.innerHTML = '<div class="betweenle-feed-empty">Belum ada tebakan...</div>';
  }
  betweenleGuessHistory = [];
  resetBetweenleMiddleRow(true);
  renderBetweenleUI();
  if (typeof updateBetweenleProximityHint === 'function') updateBetweenleProximityHint();
  console.log(`[Betweenle] Ronde ${betweenleRound} dimulai. Kata Rahasia: "${betweenleSecretWord}" (${betweenleLetterLength}H, idx: ${betweenleSecretIndex}/${activeDict.length}). Rentang awal: ${betweenleTopBound.word} - ${betweenleBottomBound.word} (${betweenleCurrentWordsCount} kata).`);
}

// Merender seluruh elemen antarmuka Betweenle
function renderBetweenleUI() {
  const mainBoard = document.querySelector('.betweenle-main-board');
  if (mainBoard) mainBoard.setAttribute('data-len', betweenleLetterLength);

  // 1. Batas Awal (Top Bound Row: Ubin Kata + Avatar Penebak di Kanan)
  const topRowEl = document.getElementById('betweenleTopRow');
  if (topRowEl && betweenleTopBound) {
    topRowEl.setAttribute('data-len', betweenleLetterLength);
    topRowEl.innerHTML = '';
    for (let i = 0; i < betweenleLetterLength; i++) {
      const tile = document.createElement('div');
      tile.className = 'betweenle-tile';
      tile.textContent = betweenleTopBound.word[i] || '';
      topRowEl.appendChild(tile);
    }
    const topAvatar = document.createElement('img');
    topAvatar.className = 'betweenle-avatar';
    topAvatar.id = 'betweenleTopAvatar';
    topAvatar.src = betweenleTopBound.avatar || DICT_TOP_ICON;
    topAvatar.onerror = function() { this.onerror = null; this.src = DICT_TOP_ICON; };
    topRowEl.appendChild(topAvatar);
  }

  // 2. Baris Tengah (Middle Input Row - dalam kondisi idle)
  if (!betweenleIsAnimating && !betweenleIsGameOver) {
    resetBetweenleMiddleRow();
  }

  // 3. Batas Akhir (Bottom Bound Row: Ubin Kata + Avatar Penebak di Kanan)
  const bottomRowEl = document.getElementById('betweenleBottomRow');
  if (bottomRowEl && betweenleBottomBound) {
    bottomRowEl.setAttribute('data-len', betweenleLetterLength);
    bottomRowEl.innerHTML = '';
    for (let i = 0; i < betweenleLetterLength; i++) {
      const tile = document.createElement('div');
      tile.className = 'betweenle-tile';
      tile.textContent = betweenleBottomBound.word[i] || '';
      bottomRowEl.appendChild(tile);
    }
    const bottomAvatar = document.createElement('img');
    bottomAvatar.className = 'betweenle-avatar';
    bottomAvatar.id = 'betweenleBottomAvatar';
    bottomAvatar.src = betweenleBottomBound.avatar || DICT_BOTTOM_ICON;
    bottomAvatar.onerror = function() { this.onerror = null; this.src = DICT_BOTTOM_ICON; };
    bottomRowEl.appendChild(bottomAvatar);
  }

  // 4. Vertical Range Track (Pin & Dot)
  updateBetweenleTrackUI();

  // 5. Alphabet Strip Tracker (A-Z)
  updateBetweenleAlphabetUI();
}

// Reset baris tengah ke kursor menunggu (dot '•') dengan slot avatar di kanan
function resetBetweenleMiddleRow(force = false) {
  if (betweenleIsGameOver && !force) return;
  const middleRowEl = document.getElementById('betweenleMiddleRow');
  const middleWrapper = document.getElementById('betweenleMiddleWrapper');

  if (middleWrapper) {
    middleWrapper.classList.remove('animating-slide-up', 'animating-slide-down', 'animating-shake', 'animating-win');
    middleWrapper.style.transform = '';
    middleWrapper.style.opacity = '';
  }

  if (middleRowEl) {
    middleRowEl.setAttribute('data-len', betweenleLetterLength);
    middleRowEl.innerHTML = '';
    for (let i = 0; i < betweenleLetterLength; i++) {
      const tile = document.createElement('div');
      tile.className = 'betweenle-tile';
      if (i === 0) {
        tile.classList.add('has-dot');
      }
      middleRowEl.appendChild(tile);
    }
    const middleAvatar = document.createElement('img');
    middleAvatar.className = 'betweenle-avatar idle-hidden';
    middleAvatar.id = 'betweenleMiddleAvatar';
    middleAvatar.src = getHostAvatar();
    middleAvatar.onerror = function() { this.onerror = null; this.src = DEFAULT_HOST_AVATAR; };
    middleRowEl.appendChild(middleAvatar);
  }
}

// Format nilai persentase pada balon pin Betweenle:
// >= 10: bilangan bulat integer (contoh: 71, 12)
// 1.0 s.d 9.9: 1 desimal (contoh: 6.6, 2.7)
// < 1.0: 2 desimal (contoh: 0.83)
function formatBetweenlePinPct(pct) {
  if (pct === null || pct === undefined || isNaN(pct)) return '?';
  if (pct >= 10) return Math.round(pct).toString();
  if (pct >= 1) return pct.toFixed(1);
  return pct.toFixed(2);
}

// Memperbarui posisi slider vertikal dan balon pin persentase kamus
function updateBetweenleTrackUI() {
  const pinTopVal = document.getElementById('betweenlePinTopVal');
  const pinBottomVal = document.getElementById('betweenlePinBottomVal');
  const trackDot = document.getElementById('betweenleTrackDot');

  if (!betweenleTopBound || !betweenleBottomBound) return;
  const activeDict = getBetweenleSortedDict(betweenleLetterLength);
  const totalDictWords = activeDict ? activeDict.length : 1000;

  // Jika ronde baru dimulai dan belum ada tebakan yang masuk: tampilkan tanda '?'
  if (betweenleGuessCount === 0) {
    if (pinTopVal) pinTopVal.textContent = '?';
    if (pinBottomVal) pinBottomVal.textContent = '?';
    if (trackDot) {
      trackDot.style.top = '50%';
      trackDot.classList.remove('is-win');
    }
    return;
  }

  // Jarak persentase (%) terhadap seluruh kamus kata (sesuai aturan resmi Betweenle)
  let distToTop = 0;
  if (betweenleTopBound.isInitial) {
    distToTop = betweenleSecretIndex;
  } else {
    distToTop = Math.max(0, betweenleSecretIndex - betweenleTopBound.index);
  }

  let distToBottom = 0;
  if (betweenleBottomBound.isInitial) {
    distToBottom = Math.max(0, totalDictWords - 1 - betweenleSecretIndex);
  } else {
    distToBottom = Math.max(0, betweenleBottomBound.index - betweenleSecretIndex);
  }

  const topPct = (distToTop / totalDictWords) * 100;
  const bottomPct = (distToBottom / totalDictWords) * 100;

  if (pinTopVal) pinTopVal.textContent = formatBetweenlePinPct(topPct);
  if (pinBottomVal) pinBottomVal.textContent = formatBetweenlePinPct(bottomPct);

  if (trackDot) {
    if (betweenleIsGameOver) {
      trackDot.classList.add('is-win');
    } else {
      trackDot.classList.remove('is-win');
      const sum = topPct + bottomPct;
      if (sum > 0) {
        // Rasio jarak: semakin kecil bottomPct (semakin dekat ke bawah), ratio makin mendekati 1
        const ratio = topPct / sum;
        // Rentang pergerakan dot pada rel vertikal (15% s.d 85% agar pas di antara balon pin)
        const clampedPct = Math.min(85, Math.max(15, 15 + ratio * 70));
        trackDot.style.top = `${clampedPct}%`;
      } else {
        trackDot.style.top = '50%';
      }
    }
  }
}

// Memperbarui deretan huruf abjad A-Z (menyalakan huruf yang masih valid)
function updateBetweenleAlphabetUI() {
  const row1 = document.getElementById('betweenleAlphaRow1');
  const row2 = document.getElementById('betweenleAlphaRow2');
  if (!row1 || !row2 || !betweenleTopBound || !betweenleBottomBound) return;

  const topChar = betweenleTopBound.word[0];
  const bottomChar = betweenleBottomBound.word[0];

  const lettersRow1 = 'ABCDEFGHIJKLM'.split('');
  const lettersRow2 = 'NOPQRSTUVWXYZ'.split('');

  function renderRow(letters, targetEl) {
    targetEl.innerHTML = '';
    letters.forEach(ch => {
      const chip = document.createElement('div');
      chip.className = 'betweenle-alpha-chip';
      chip.textContent = ch;

      if (ch === topChar || ch === bottomChar) {
        chip.classList.add('is-bound');
      } else if (ch > topChar && ch < bottomChar) {
        chip.classList.add('in-range');
      } else {
        chip.classList.add('out-of-range');
      }

      targetEl.appendChild(chip);
    });
  }

  renderRow(lettersRow1, row1);
  renderRow(lettersRow2, row2);
}

// Memperbarui teks petunjuk kedekatan
function updateBetweenleProximityHint() {
  const proxEl = document.getElementById('betweenleProximityText');
  if (!proxEl) return;

  if (betweenleIsGameOver) {
    proxEl.textContent = `KATA RAHASIA BERHASIL DITEMUKAN: ${betweenleSecretWord}!`;
    return;
  }

  if (betweenleGuessCount === 0) {
    proxEl.textContent = `TEBAK KATA ${betweenleLetterLength} HURUF DI ANTARA ${betweenleTopBound.word} - ${betweenleBottomBound.word}`;
    return;
  }

  const activeDict = getBetweenleSortedDict(betweenleLetterLength);
  const totalDictWords = activeDict ? activeDict.length : 1000;
  const distToTop = betweenleTopBound.isInitial ? betweenleSecretIndex : (betweenleSecretIndex - betweenleTopBound.index);
  const distToBottom = betweenleBottomBound.isInitial ? (totalDictWords - 1 - betweenleSecretIndex) : (betweenleBottomBound.index - betweenleSecretIndex);

  if (distToTop < distToBottom) {
    proxEl.textContent = `TITIK ORANYE: LEBIH DEKAT KE KATA ATAS (${distToTop} kata jaraknya)`;
  } else if (distToBottom < distToTop) {
    proxEl.textContent = `TITIK ORANYE: LEBIH DEKAT KE KATA BAWAH (${distToBottom} kata jaraknya)`;
  } else {
    proxEl.textContent = `TITIK ORANYE: TEPAT DI TENGAH-TENGAH (${betweenleCurrentWordsCount} kata tersisa)`;
  }
}

// Menambahkan entri ke feed tebakan penonton (opsional jika feed diaktifkan)
function addBetweenleFeedItem(item) {
  const feedList = document.getElementById('betweenleFeedList');
  if (!feedList) return;

  const emptyEl = feedList.querySelector('.betweenle-feed-empty');
  if (emptyEl) emptyEl.remove();

  const el = document.createElement('div');
  el.className = 'betweenle-feed-item';
  el.innerHTML = `
    <div class="betweenle-feed-left">
      <span class="betweenle-feed-word">${item.word}</span>
      <span class="betweenle-feed-user">${item.user}</span>
    </div>
    <div class="betweenle-feed-right">
      <span class="betweenle-feed-badge ${item.badgeType}">${item.badgeText}</span>
      ${item.pts > 0 ? `<span class="betweenle-feed-pts">+${item.pts} Pts</span>` : ''}
    </div>
  `;

  feedList.insertBefore(el, feedList.firstChild);

  while (feedList.children.length > 7) {
    feedList.removeChild(feedList.lastChild);
  }
}

// Menerima tebakan dan memasukkannya ke antrean animasi
function processBetweenleGuess(guessWord, userData) {
  if (currentGameMode !== 'betweenle' || betweenleIsGameOver) return;
  if (!guessWord) return;

  const word = guessWord.trim().toUpperCase();
  const userId = userData.userId || userData.uniqueId || 'host';
  const userName = userData.nickname || userData.uniqueId || 'Pemain';
  const isHost = (userId === 'host' || userId === 'host_offline' || (typeof userId === 'string' && userId.toLowerCase().includes('host')));
  const userAvatar = (userData && userData.profilePictureUrl && userData.profilePictureUrl !== 'assets/bg_nature.png') ? userData.profilePictureUrl : (isHost ? getHostAvatar() : DEFAULT_HOST_AVATAR);
  const now = Date.now();

  // 1. Validasi panjang huruf harus sesuai panjang aktif
  if (word.length !== betweenleLetterLength) {
    if (isHost) {
      showToast(`Kata harus ${betweenleLetterLength} huruf!`, 2000);
    }
    return;
  }

  // 2. Cooldown 1 detik per user (kecuali host)
  if (!isHost) {
    if (betweenleUserCooldown.has(userId) && (now - betweenleUserCooldown.get(userId) < 1000)) {
      return;
    }
    betweenleUserCooldown.set(userId, now);
  }

  // 3. Deduplikasi kata: tolak jika kata sudah pernah dievaluasi di ronde ini
  if (betweenleGuessedWords.has(word)) {
    if (isHost) {
      showToast(`"${word}" sudah pernah ditebak!`, 2000);
    }
    return;
  }

  // 4. Validasi kamus baku (pencarian instan O(1))
  const guessIndex = getBetweenleWordIndex(word, betweenleLetterLength);
  if (guessIndex === -1) {
    if (isHost) {
      showToast(`"${word}" bukan kata baku di kamus!`, 2500);
      if (!betweenleIsAnimating && betweenleGuessQueue.length === 0) {
        triggerBetweenleShakeAnimation({
          word,
          userName,
          userAvatar,
          userId,
          isHost
        }, `"${word}" bukan kata baku di kamus!`);
      }
    }
    // Jika dari chat penonton: abaikan secara senyap tanpa merusak animasi papan
    return;
  }

  // Tandai kata sudah ditebak di ronde ini
  betweenleGuessedWords.add(word);

  // Masukkan tebakan ke antrean animasi
  betweenleGuessQueue.push({
    word,
    guessIndex,
    userId,
    userName,
    userAvatar,
    userData,
    isHost
  });

  triggerBetweenleNextAnimation();
}

// Menangani tebakan di luar rentang aktif secara adaptif
function handleBetweenleOutOfRange(item, toastMsg, nextDelay = 80) {
  const isHost = (item.userId === 'host' || item.userId === 'host_offline' || (typeof item.userId === 'string' && item.userId.toLowerCase().includes('host')));
  if (isHost && toastMsg) {
    showToast(toastMsg, 2500);
  }

  // Jika antrean sedang ada kata lain yang mengantre, jangan tahan papan dengan getaran panjang
  if (betweenleGuessQueue.length > 0) {
    playBetweenleSoundSafely('playBetweenleOutOfRange');
    addBetweenleFeedItem({
      word: item.word,
      user: item.userName,
      badgeType: 'badge-out',
      badgeText: 'LEWAT BATAS',
      pts: 0
    });
    betweenleIsAnimating = false;
    resetBetweenleMiddleRow();
    setTimeout(triggerBetweenleNextAnimation, nextDelay);
  } else {
    // Antrean santai: jalankan getar papan visual estetik
    triggerBetweenleShakeAnimation(item, toastMsg);
  }
}

// Mengeksekusi animasi tebakan satu per satu secara adaptif, berurutan & halus
function triggerBetweenleNextAnimation() {
  if (betweenleIsAnimating || betweenleGuessQueue.length === 0 || betweenleIsGameOver) {
    return;
  }

  const item = betweenleGuessQueue.shift();
  betweenleIsAnimating = true;

  const middleWrapper = document.getElementById('betweenleMiddleWrapper');
  const middleRowEl = document.getElementById('betweenleMiddleRow');
  const guessMeta = document.getElementById('betweenleGuessMeta');
  const guessAvatar = document.getElementById('betweenleGuessAvatar');
  const guessUser = document.getElementById('betweenleGuessUser');
  const guessStatus = document.getElementById('betweenleGuessStatus');

  // Kecepatan adaptif berdasarkan jumlah antrean (Adaptive Pacing)
  const queueLen = betweenleGuessQueue.length;
  let previewDelay = 350;
  let slideDuration = 400;
  let nextDelay = 80;

  if (queueLen >= 4) {
    previewDelay = 60;
    slideDuration = 120;
    nextDelay = 15;
  } else if (queueLen >= 2) {
    previewDelay = 150;
    slideDuration = 220;
    nextDelay = 30;
  }

  if (middleWrapper) {
    middleWrapper.style.animationDuration = `${slideDuration}ms`;
  }

  // 1. Masukkan kata ke baris tengah dengan ubin oranye
  const effectiveAvatar = item.userAvatar || (item.isHost ? getHostAvatar() : DEFAULT_HOST_AVATAR);
  if (guessAvatar) {
    guessAvatar.src = effectiveAvatar;
    guessAvatar.onerror = function() { this.onerror = null; this.src = (item.isHost ? getHostAvatar() : DEFAULT_HOST_AVATAR); };
  }
  if (guessUser) guessUser.textContent = item.userName;
  if (guessStatus) guessStatus.textContent = '';
  if (guessMeta) guessMeta.style.opacity = '1';

  if (middleRowEl) {
    middleRowEl.innerHTML = '';
    for (let i = 0; i < item.word.length; i++) {
      const tile = document.createElement('div');
      tile.className = 'betweenle-tile filled-tile';
      tile.textContent = item.word[i];
      middleRowEl.appendChild(tile);
    }
    const middleAvatar = document.createElement('img');
    middleAvatar.className = 'betweenle-avatar spring-in';
    middleAvatar.id = 'betweenleMiddleAvatar';
    middleAvatar.src = effectiveAvatar;
    middleAvatar.onerror = function() { this.onerror = null; this.src = (item.isHost ? getHostAvatar() : DEFAULT_HOST_AVATAR); };
    middleRowEl.appendChild(middleAvatar);
  }

  // Jeda visual adaptif agar tebakan oranye terlihat sebelum bergerak
  setTimeout(() => {
    // KASUS A: KEMENANGAN / JACKPOT!
    if (item.word === betweenleSecretWord) {
      betweenleIsGameOver = true;
      betweenleIsAnimating = true;
      betweenleGuessCount++;
      const jackpotPts = 25;

      // Pastikan ubin tengah berisi kata rahasia yang tepat & terkunci hijau (tidak kosong)
      if (middleRowEl) {
        middleRowEl.innerHTML = '';
        for (let i = 0; i < item.word.length; i++) {
          const tile = document.createElement('div');
          tile.className = 'betweenle-tile filled-tile win-tile';
          tile.textContent = item.word[i];
          middleRowEl.appendChild(tile);
        }
        const middleAvatar = document.createElement('img');
        middleAvatar.className = 'betweenle-avatar spring-in';
        middleAvatar.id = 'betweenleMiddleAvatar';
        middleAvatar.src = effectiveAvatar;
        middleAvatar.onerror = function() { this.onerror = null; this.src = (item.isHost ? getHostAvatar() : DEFAULT_HOST_AVATAR); };
        middleRowEl.appendChild(middleAvatar);
      }

      if (middleWrapper) {
        middleWrapper.classList.remove('animating-slide-up', 'animating-slide-down', 'animating-shake');
        middleWrapper.classList.add('animating-win');
      }
      const trackDot = document.getElementById('betweenleTrackDot');
      if (trackDot) trackDot.classList.add('is-win');

      if (typeof addPoints === 'function' && item.userData) {
        addPoints(item.userData, jackpotPts);
        recordWin(item.userData.uniqueId || item.userData.nickname);
      }
      playBetweenleSoundSafely('playBetweenleWin');

      addBetweenleFeedItem({
        word: item.word,
        user: item.userName,
        badgeType: 'badge-win',
        badgeText: 'MENANG!',
        pts: jackpotPts
      });

      showToast(`${item.userName} MENEBAK TEPAT: ${item.word}! (+${jackpotPts} Poin)`, 4000);
      updateBetweenleTrackUI();
      updateBetweenleProximityHint();

      // Tampilkan Win Overlay estetis setelah ubin hijau beranimasi (1.2 detik)
      setTimeout(() => {
        const winAvatar = document.getElementById('winAvatar');
        if (winAvatar) {
          const effectiveAvatar = item.userAvatar || (item.isHost ? getHostAvatar() : DEFAULT_HOST_AVATAR);
          winAvatar.src = effectiveAvatar;
          winAvatar.onerror = function() { this.onerror = null; this.src = (item.isHost ? getHostAvatar() : DEFAULT_HOST_AVATAR); };
        }
        const winName = document.getElementById('winName');
        if (winName) winName.textContent = item.userName;
        lastRoundWinner = item.userData || { nickname: item.userName, profilePictureUrl: item.userAvatar };
        lastRoundTargetWord = betweenleSecretWord;
        const winPts = document.getElementById('winPts');
        if (winPts) winPts.textContent = `+${jackpotPts} Pts`;
        const winWord = document.getElementById('winWord');
        if (winWord) {
          winWord.style.display = '';
          winWord.textContent = betweenleSecretWord;
        }

        triggerWinTransition(4500, false);
      }, 2200);
      return;
    }

    if (betweenleIsGameOver) {
      betweenleIsAnimating = false;
      return;
    }

    // KASUS B: MEMPERSEMPIT BATAS AWAL (Meluncur ke ATAS)
    if (item.guessIndex < betweenleSecretIndex) {
      if (item.guessIndex > betweenleTopBound.index) {
        betweenleGuessCount++;

        if (middleWrapper) middleWrapper.classList.add('animating-slide-up');

        setTimeout(() => {
          betweenleTopBound = {
            word: item.word,
            index: item.guessIndex,
            isInitial: false,
            user: item.userName,
            avatar: item.userAvatar
          };
          betweenleCurrentWordsCount = betweenleBottomBound.index - betweenleTopBound.index - 1;

          // Bersihkan sisa antrean yang sudah di luar rentang baru
          pruneBetweenleQueue();

          if (betweenleCurrentWordsCount <= 10) {
            playBetweenleSoundSafely('playBetweenleCloseRange');
          } else {
            playBetweenleSoundSafely('playBetweenleNarrow');
          }

          addBetweenleFeedItem({
            word: item.word,
            user: item.userName,
            badgeType: 'badge-narrow-top',
            badgeText: 'BATAS AWAL',
            pts: 0
          });

          // Efek flash pop pada baris batas atas
          const topWrapper = document.querySelector('.top-bound-wrapper');
          if (topWrapper) {
            topWrapper.classList.add('bound-flashing');
            setTimeout(() => topWrapper.classList.remove('bound-flashing'), 400);
          }

          betweenleIsAnimating = false;
          if (middleWrapper) {
            middleWrapper.classList.remove('animating-slide-up');
            middleWrapper.style.animationDuration = '';
          }
          resetBetweenleMiddleRow();
          renderBetweenleUI();

          setTimeout(triggerBetweenleNextAnimation, nextDelay);
        }, slideDuration);
        return;
      } else {
        // Lewat Batas Awal (Di luar rentang)
        handleBetweenleOutOfRange(item, `"${item.word}" sebelum batas awal "${betweenleTopBound.word}"`, nextDelay);
        return;
      }
    }

    // KASUS C: MEMPERSEMPIT BATAS AKHIR (Meluncur ke BAWAH)
    if (item.guessIndex > betweenleSecretIndex) {
      if (item.guessIndex < betweenleBottomBound.index) {
        betweenleGuessCount++;

        if (middleWrapper) middleWrapper.classList.add('animating-slide-down');

        setTimeout(() => {
          betweenleBottomBound = {
            word: item.word,
            index: item.guessIndex,
            isInitial: false,
            user: item.userName,
            avatar: item.userAvatar
          };
          betweenleCurrentWordsCount = betweenleBottomBound.index - betweenleTopBound.index - 1;

          // Bersihkan sisa antrean yang sudah di luar rentang baru
          pruneBetweenleQueue();

          if (betweenleCurrentWordsCount <= 10) {
            playBetweenleSoundSafely('playBetweenleCloseRange');
          } else {
            playBetweenleSoundSafely('playBetweenleNarrow');
          }

          addBetweenleFeedItem({
            word: item.word,
            user: item.userName,
            badgeType: 'badge-narrow-bottom',
            badgeText: 'BATAS AKHIR',
            pts: 0
          });

          // Efek flash pop pada baris batas bawah
          const bottomWrapper = document.querySelector('.bottom-bound-wrapper');
          if (bottomWrapper) {
            bottomWrapper.classList.add('bound-flashing');
            setTimeout(() => bottomWrapper.classList.remove('bound-flashing'), 400);
          }

          betweenleIsAnimating = false;
          if (middleWrapper) {
            middleWrapper.classList.remove('animating-slide-down');
            middleWrapper.style.animationDuration = '';
          }
          resetBetweenleMiddleRow();
          renderBetweenleUI();

          setTimeout(triggerBetweenleNextAnimation, nextDelay);
        }, slideDuration);
        return;
      } else {
        // Lewat Batas Akhir (Di luar rentang)
        handleBetweenleOutOfRange(item, `"${item.word}" sesudah batas akhir "${betweenleBottomBound.word}"`, nextDelay);
        return;
      }
    }
  }, previewDelay);
}

// Animasi getar untuk tebakan di luar rentang atau tidak valid saat antrean tenang
function triggerBetweenleShakeAnimation(item, toastMsg) {
  if (betweenleIsGameOver) return;
  betweenleIsAnimating = true;

  const middleWrapper = document.getElementById('betweenleMiddleWrapper');
  const middleRowEl = document.getElementById('betweenleMiddleRow');

  if (middleRowEl && item && item.word) {
    middleRowEl.innerHTML = '';
    for (let i = 0; i < item.word.length; i++) {
      const tile = document.createElement('div');
      tile.className = 'betweenle-tile';
      tile.textContent = item.word[i];
      middleRowEl.appendChild(tile);
    }
    const middleAvatar = document.createElement('img');
    middleAvatar.className = 'betweenle-avatar';
    middleAvatar.id = 'betweenleMiddleAvatar';
    const effectiveAvatar = item.userAvatar || (item.isHost ? getHostAvatar() : DEFAULT_HOST_AVATAR);
    middleAvatar.src = effectiveAvatar;
    middleAvatar.onerror = function() { this.onerror = null; this.src = (item.isHost ? getHostAvatar() : DEFAULT_HOST_AVATAR); };
    middleRowEl.appendChild(middleAvatar);
  }

  if (middleWrapper) {
    middleWrapper.classList.add('animating-shake');
    middleWrapper.style.animationDuration = '';
  }

  playBetweenleSoundSafely('playBetweenleOutOfRange');

  addBetweenleFeedItem({
    word: item.word,
    user: item.userName,
    badgeType: 'badge-out',
    badgeText: 'LEWAT BATAS',
    pts: 0
  });

  const isHost = (item.userId === 'host' || item.userId === 'host_offline' || (typeof item.userId === 'string' && item.userId.toLowerCase().includes('host')));
  if (isHost && toastMsg) {
    showToast(toastMsg, 2500);
  }

  const shakeDuration = (betweenleGuessQueue.length > 0) ? 250 : 500;

  setTimeout(() => {
    resetBetweenleMiddleRow();
    betweenleIsAnimating = false;
    setTimeout(triggerBetweenleNextAnimation, (betweenleGuessQueue.length > 0) ? 30 : 100);
  }, shakeDuration);
}
