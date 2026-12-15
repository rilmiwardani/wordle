// ═══════════════════════════════════════════════════════════════════
// MODE 18: SAMBUNG KATA (ROUND TABLE / MEJA BUNDAR) GAME ENGINE
// Sesuai Panduan AGENTS.md (Pilar 1 s.d. Pilar 5, Mobile-First 9:16)
// ═══════════════════════════════════════════════════════════════════
let sambungKataRound = 1;
let sambungKataPhase = 'lobby'; // 'lobby' | 'playing' | 'gameover'
let sambungKataSubMode = 'classic'; // 'classic' (Sambung Huruf Akhir) | 'morph' (Ganti Huruf)
try {
  const savedSubMode = localStorage.getItem('sambungkata_sub_mode');
  if (savedSubMode === 'classic' || savedSubMode === 'morph') sambungKataSubMode = savedSubMode;
} catch(e) {}

let sambungKataMorphDiff = 1; // Default 1 huruf (dapat disetting 1 atau 2 huruf)
try {
  const savedDiff = parseInt(localStorage.getItem('sambungkata_morph_diff'));
  if (savedDiff === 1 || savedDiff === 2) sambungKataMorphDiff = savedDiff;
} catch(e) {}

let sambungKataMaxSeats = 6; // Default 6 kursi (dapat disetting 3-12)
try {
  const savedSeats = parseInt(localStorage.getItem('sambungkata_max_seats'));
  if (savedSeats >= 3 && savedSeats <= 12) sambungKataMaxSeats = savedSeats;
} catch(e) {}

let sambungKataConnectorLen = 1; // Default 1 huruf (dapat disetting 1, 2, atau 3)
try {
  const savedConn = parseInt(localStorage.getItem('sambungkata_connector_len'));
  if (savedConn >= 1 && savedConn <= 3) sambungKataConnectorLen = savedConn;
} catch(e) {}

let sambungKataTurnDuration = 15; // Default 15 detik (dapat disetting 10, 15, 20, 30)
try {
  const savedDur = parseInt(localStorage.getItem('sambungkata_turn_duration'));
  if (savedDur >= 5 && savedDur <= 60) sambungKataTurnDuration = savedDur;
} catch(e) {}

let sambungKataWordLength = 0; // Default 0 = Bebas (3-8 huruf), atau 4, 5, 6, 7, 8
try {
  const savedLen = parseInt(localStorage.getItem('sambungkata_word_length'));
  if (!isNaN(savedLen) && [0, 4, 5, 6, 7, 8].includes(savedLen)) sambungKataWordLength = savedLen;
} catch(e) {}

let sambungKataMaxLives = 3; // Default 3 nyawa (dapat disetting 1, 2, 3, 5)
try {
  const savedLives = parseInt(localStorage.getItem('sambungkata_max_lives'));
  if (!isNaN(savedLives) && [1, 2, 3, 5].includes(savedLives)) sambungKataMaxLives = savedLives;
} catch(e) {}

let sambungKataMaxRounds = 3; // Default 3 putaran meja (3, 5, atau 0 = Survival tanpa batas)
try {
  const savedRounds = parseInt(localStorage.getItem('sambungkata_max_rounds'));
  if (!isNaN(savedRounds) && [0, 3, 5, 10].includes(savedRounds)) sambungKataMaxRounds = savedRounds;
} catch(e) {}

let sambungKataCurrentLap = 1; // Putaran meja saat ini (1, 2, 3...)
let sambungKataLapTurnsCount = 0; // Jumlah giliran pemain hidup yang selesai di putaran ini
let sambungKataLapCompletedPlayers = new Set(); // ID pemain yang sudah selesai giliran di putaran meja saat ini

let sambungKataSeats = Array(sambungKataMaxSeats).fill(null);
let sambungKataCurrentTurn = 0; // index kursi 0..(maxSeats - 1)
let sambungKataCurrentWord = '';
let sambungKataUsedWords = new Set();
let sambungKataWordChain = []; // [{ word, userName }]
let sambungKataTimer = 15;
let sambungKataTimerInterval = null;
let sambungKataLobbyInterval = null;
let sambungKataLobbyTime = 10;

// Daftar kata awal acak untuk pembuka ronde Sambung Kata (variasi 4, 5, 6, 7, 8 huruf, ID & EN)
const SAMBUNG_KATA_STARTERS = [
  // Bahasa Indonesia
  'BOLA', 'BUKU', 'MEJA', 'KURA', 'GULA', 'ROTI', 'SAPI', 'KERA', 'KOTA', 'PADI',
  'MAKAN', 'PINTU', 'LAMPU', 'RUMAH', 'TAMAN', 'HUJAN', 'ANGIN', 'KAPAL', 'MERDU',
  'KUCING', 'GARUDA', 'BURUNG', 'KERTAS', 'PISANG', 'KELAPA', 'LAUTAN', 'PANTAI', 'KERETA',
  'BINTANG', 'PESAWAT', 'PELANGI', 'SEKOLAH', 'KEMBANG',
  'MATAHARI', 'JEMBATAN', 'KERAJAAN', 'PAHLAWAN', 'SEMANGAT',
  // English / Universal (Cocok untuk Mode Mixed & English)
  'BOOK', 'GAME', 'MOON', 'STAR', 'BLUE', 'ROSE', 'WIND', 'FIRE', 'GOLD', 'TREE',
  'APPLE', 'WATER', 'LIGHT', 'DREAM', 'CLOUD', 'OCEAN', 'MUSIC', 'MAGIC', 'RIVER',
  'PLANET', 'FLOWER', 'SPRING', 'SILVER', 'FOREST', 'GARDEN', 'CASTLE', 'WINTER',
  'CRYSTAL', 'MORNING', 'SUNSHINE', 'RAINBOW', 'DIAMOND', 'MOUNTAIN'
];

// Pengaturan Sub-Mode Aturan Sambung Kata ('classic' = Sambung Huruf Akhir, 'morph' = Ganti Huruf)
function setSambungKataSubMode(mode, event, skipSync) {
  if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
  const m = (mode === 'morph') ? 'morph' : 'classic';
  const changed = sambungKataSubMode !== m;
  sambungKataSubMode = m;
  try { localStorage.setItem('sambungkata_sub_mode', m); } catch(e) {}

  // Update button states di settings modal
  document.querySelectorAll('.sk-submode-btn').forEach(btn => {
    const val = btn.getAttribute('data-submode');
    btn.classList.toggle('active', val === m);
  });
  const subModeLabel = document.getElementById('skSubModeLabel');
  if (subModeLabel) {
    subModeLabel.textContent = (m === 'morph') ? 'Ganti Huruf (Morph)' : 'Sambung Huruf Akhir';
  }

  // Update quick config pill
  const pillText = document.getElementById('skSubModeConfigText');
  if (pillText) {
    pillText.textContent = (m === 'morph') ? 'Ganti Huruf' : 'Sambung';
  }

  // Sync ke localSocket jika terhubung (hanya jika aksi lokal)
  if (!skipSync && typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('update-game-settings', { sambungKataSubMode: m });
  }

  renderSambungKataUI();
  if (event && changed && typeof showToast === 'function') {
    const desc = (m === 'morph') ? `Ganti Huruf (Wajib ${sambungKataMorphDiff} Huruf)` : 'Sambung Huruf Akhir (Klasik)';
    showToast(`🔄 Aturan disetel: ${desc}!`, 2000);
  }
}

// Shortcut klik cepat toggle sub-mode Sambung Kata
function cycleSambungKataSubMode(e) {
  if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
  const nextMode = (sambungKataSubMode === 'morph') ? 'classic' : 'morph';
  setSambungKataSubMode(nextMode, e || true);
}

// Pengaturan Jumlah Huruf Diubah pada Sub-Mode Morph (1 atau 2 Huruf)
function setSambungKataMorphDiff(diff, event, skipSync) {
  if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
  const d = (parseInt(diff) === 2) ? 2 : 1;
  const changed = sambungKataMorphDiff !== d;
  sambungKataMorphDiff = d;
  try { localStorage.setItem('sambungkata_morph_diff', d); } catch(e) {}

  // Update button states di settings modal
  document.querySelectorAll('.sk-morphdiff-btn').forEach(btn => {
    const val = parseInt(btn.getAttribute('data-diff'));
    btn.classList.toggle('active', val === d);
  });
  const lbl = document.getElementById('skMorphDiffLabel');
  if (lbl) lbl.textContent = `${d} Huruf`;

  // Update quick config pill jika sub-mode morph
  if (sambungKataSubMode === 'morph') {
    const pillText = document.getElementById('skConnectorConfigText');
    if (pillText) pillText.textContent = `${d} Huruf`;
  }

  // Sync ke localSocket jika terhubung (hanya jika aksi lokal)
  if (!skipSync && typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('update-game-settings', { sambungKataMorphDiff: d });
  }

  renderSambungKataUI();
  if (event && changed && typeof showToast === 'function') {
    showToast(`🔀 Aturan diubah: Wajib Ganti ${d} Huruf!`, 2000);
  }
}

// Shortcut klik cepat toggle jumlah huruf ubah di mode morph
function cycleSambungKataMorphDiff(e) {
  if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
  const nextDiff = (sambungKataMorphDiff === 2) ? 1 : 2;
  setSambungKataMorphDiff(nextDiff, e || true);
}

// Pengaturan Jumlah Kursi (3 s/d 12 Kursi)
function setSambungKataSeats(numSeats, event, skipSync) {
  if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
  const n = parseInt(numSeats);
  if (isNaN(n) || n < 3 || n > 12) return;
  const changed = sambungKataMaxSeats !== n;
  sambungKataMaxSeats = n;
  try { localStorage.setItem('sambungkata_max_seats', n); } catch(e) {}

  // Sesuaikan panjang array kursi meja
  if (sambungKataSeats.length > n) {
    sambungKataSeats = sambungKataSeats.slice(0, n);
  } else while (sambungKataSeats.length < n) {
    sambungKataSeats.push(null);
  }

  // Update button states di settings modal
  document.querySelectorAll('.sk-seat-btn').forEach(btn => {
    const s = parseInt(btn.getAttribute('data-seats'));
    btn.classList.toggle('active', s === n);
  });
  const countLabel = document.getElementById('skSeatsCountLabel');
  if (countLabel) countLabel.textContent = n + ' Kursi';

  // Update quick config pill
  const pillText = document.getElementById('skSeatsConfigText');
  if (pillText) pillText.textContent = n + ' Kursi';

  // Sync ke localSocket jika terhubung (hanya jika aksi lokal)
  if (!skipSync && typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('update-game-settings', { sambungKataMaxSeats: n });
  }

  if (sambungKataCurrentTurn >= n) {
    sambungKataCurrentTurn = 0;
  }

  renderSambungKataUI();
  if (event && changed && typeof showToast === 'function') {
    showToast(`🪑 Meja Bundar disetel ke ${n} Kursi!`, 1800);
  }
}

// Shortcut klik cepat ganti kapasitas kursi (3, 4, 5, 6, 7, 8, 10, 12 kursi)
function cycleSambungKataSeats(e) {
  if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
  const presets = [3, 4, 5, 6, 7, 8, 10, 12];
  const idx = presets.indexOf(sambungKataMaxSeats);
  const nextSeats = (idx === -1 || idx === presets.length - 1) ? presets[0] : presets[idx + 1];
  setSambungKataSeats(nextSeats, e || true);
}

// Pengaturan Huruf Sambungan dari Belakang (1, 2, atau 3 Huruf)
function setSambungKataConnector(connLen, event, skipSync) {
  if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
  const c = parseInt(connLen);
  if (isNaN(c) || c < 1 || c > 3) return;
  const changed = sambungKataConnectorLen !== c;
  sambungKataConnectorLen = c;
  try { localStorage.setItem('sambungkata_connector_len', c); } catch(e) {}

  // Update button states di settings modal
  document.querySelectorAll('.sk-conn-btn').forEach(btn => {
    const val = parseInt(btn.getAttribute('data-conn'));
    btn.classList.toggle('active', val === c);
  });
  const connLabel = document.getElementById('skConnectorLabel');
  if (connLabel) connLabel.textContent = c + ' Huruf';

  // Update quick config pill
  const pillText = document.getElementById('skConnectorConfigText');
  if (pillText) pillText.textContent = `${c} Huruf`;

  // Sync ke localSocket jika terhubung (hanya jika aksi lokal)
  if (!skipSync && typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('update-game-settings', { sambungKataConnectorLen: c });
  }

  renderSambungKataUI();
  if (event && changed && typeof showToast === 'function') {
    const desc = (c === 1) ? '1 Huruf (Standar)' : (c === 2) ? '2 Huruf (Tantangan)' : '3 Huruf (Suku Kata)';
    showToast(`🔤 Sambungan disetel: ${desc}`, 2000);
  }
}

// Shortcut klik cepat ganti jumlah huruf sambungan / huruf yang diubah
function cycleSambungKataConnector(e) {
  if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
  if (sambungKataSubMode === 'morph') {
    cycleSambungKataMorphDiff(e);
    return;
  }
  const nextConn = (sambungKataConnectorLen >= 3) ? 1 : (sambungKataConnectorLen + 1);
  setSambungKataConnector(nextConn, e || true);
}

// Pengaturan Batas Waktu Giliran Menjawab (10s, 15s, 20s, 30s)
function setSambungKataTurnDuration(sec, event, skipSync) {
  if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
  const s = parseInt(sec);
  if (isNaN(s) || s < 5 || s > 60) return;
  const changed = sambungKataTurnDuration !== s;
  sambungKataTurnDuration = s;
  try { localStorage.setItem('sambungkata_turn_duration', s); } catch(e) {}

  // Update button states di settings modal
  document.querySelectorAll('.sk-time-btn').forEach(btn => {
    const val = parseInt(btn.getAttribute('data-time'));
    btn.classList.toggle('active', val === s);
  });
  const durLabel = document.getElementById('skTurnDurationLabel');
  if (durLabel) durLabel.textContent = s + ' Detik';

  // Update quick config pill
  const pillText = document.getElementById('skTimeConfigText');
  if (pillText) pillText.textContent = `${s}s`;

  // Sync ke localSocket jika terhubung (hanya jika aksi lokal)
  if (!skipSync && typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('update-game-settings', { sambungKataTurnDuration: s });
  }

  // Jika di fase lobby atau giliran berjalan tapi sisa timer melebihi batas baru
  if (sambungKataPhase === 'lobby' || sambungKataTimer > s) {
    sambungKataTimer = s;
    updateSambungKataTimerUI();
  }

  renderSambungKataUI();
  if (event && changed && typeof showToast === 'function') {
    showToast(`⏱️ Waktu giliran disetel: ${s} Detik!`, 1800);
  }
}

// Shortcut klik cepat ganti waktu giliran
function cycleSambungKataTurnDuration(e) {
  if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
  const presets = [10, 15, 20, 30];
  const idx = presets.indexOf(sambungKataTurnDuration);
  const nextVal = (idx === -1 || idx === presets.length - 1) ? presets[0] : presets[idx + 1];
  setSambungKataTurnDuration(nextVal, e || true);
}

// Pengaturan Panjang Huruf Kata Tebakan (0 = Bebas 3-8, atau 4, 5, 6, 7, 8)
function setSambungKataWordLength(len, event, skipSync) {
  if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
  const l = parseInt(len);
  if (isNaN(l) || ![0, 4, 5, 6, 7, 8].includes(l)) return;
  const changed = sambungKataWordLength !== l;
  sambungKataWordLength = l;
  try { localStorage.setItem('sambungkata_word_length', l); } catch(e) {}

  // Update button states di settings modal
  document.querySelectorAll('.sk-len-btn').forEach(btn => {
    const val = parseInt(btn.getAttribute('data-len'));
    btn.classList.toggle('active', val === l);
  });
  const lbl = document.getElementById('skWordLengthLabel');
  if (lbl) lbl.textContent = (l === 0) ? 'Bebas (3–8 Huruf)' : `Wajib ${l} Huruf`;

  // Update quick config pill di bar atas
  const pillText = document.getElementById('skLengthConfigText');
  if (pillText) {
    pillText.textContent = (l === 0) ? 'Bebas' : `${l} Huruf`;
  }

  // Sync ke localSocket jika terhubung (hanya jika aksi lokal)
  if (!skipSync && typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('update-game-settings', { sambungKataWordLength: l });
  }

  renderSambungKataUI();
  if (event && changed && typeof showToast === 'function') {
    const toastMsg = (l === 0) ? '🔤 Panjang kata disetel: Bebas (3–8 huruf)!' : `🔤 Panjang kata dikunci: Wajib ${l} Huruf!`;
    showToast(toastMsg, 1800);
  }
}

// Shortcut klik cepat ganti panjang kata di bar pill lobby
function cycleSambungKataWordLength(e) {
  if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
  const presets = [0, 4, 5, 6, 7, 8];
  const idx = presets.indexOf(sambungKataWordLength);
  const nextVal = (idx === -1 || idx === presets.length - 1) ? presets[0] : presets[idx + 1];
  setSambungKataWordLength(nextVal, e || true);
}

// Pengaturan Jumlah Nyawa (Hati) Pemain (1, 2, 3, 5)
function setSambungKataMaxLives(lives, event, skipSync) {
  if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
  const n = parseInt(lives);
  if (isNaN(n) || ![1, 2, 3, 5].includes(n)) return;
  const changed = sambungKataMaxLives !== n;
  sambungKataMaxLives = n;
  try { localStorage.setItem('sambungkata_max_lives', n); } catch(e) {}

  // Update button states di settings modal
  document.querySelectorAll('.sk-lives-btn').forEach(btn => {
    const l = parseInt(btn.getAttribute('data-lives'));
    btn.classList.toggle('active', l === n);
  });
  const livesLabel = document.getElementById('skLivesLabel');
  if (livesLabel) {
    livesLabel.textContent = (n === 1) ? '1 Nyawa (Sudden Death)' : (n === 5 ? '5 Nyawa (Battle)' : n + ' Nyawa');
  }

  // Update quick config pill di bar atas
  const pillText = document.getElementById('skLivesConfigText');
  if (pillText) {
    pillText.textContent = (n === 1) ? '1 Nyawa' : `${n} Nyawa`;
  }

  // Jika di fase lobby, sesuaikan nyawa pemain yang sudah duduk
  if (sambungKataPhase === 'lobby') {
    sambungKataSeats.forEach(s => {
      if (s !== null) {
        s.lives = n;
      }
    });
  }

  // Sync ke localSocket jika terhubung (hanya jika aksi lokal)
  if (!skipSync && typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('update-game-settings', { sambungKataMaxLives: n });
  }

  renderSambungKataUI();
  if (event && changed && typeof showToast === 'function') {
    const toastMsg = (n === 1) ? '❤️ Mode Sudden Death: 1 Kesempatan Nyawa!' : `❤️ Jumlah nyawa disetel: ${n} Nyawa per pemain!`;
    showToast(toastMsg, 1800);
  }
}

// Shortcut klik cepat ganti jumlah nyawa di bar pill lobby
function cycleSambungKataMaxLives(e) {
  if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
  const presets = [1, 2, 3, 5];
  const idx = presets.indexOf(sambungKataMaxLives);
  const nextVal = (idx === -1 || idx === presets.length - 1) ? presets[0] : presets[idx + 1];
  setSambungKataMaxLives(nextVal, e || true);
}

// Pengaturan Batas Putaran Meja (3, 5 Putaran atau 0 = Survival Tanpa Batas)
function setSambungKataMaxRounds(rounds, event, skipSync) {
  if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
  const n = parseInt(rounds);
  if (isNaN(n) || ![0, 3, 5, 10].includes(n)) return;
  const changed = sambungKataMaxRounds !== n;
  sambungKataMaxRounds = n;
  try { localStorage.setItem('sambungkata_max_rounds', n); } catch(e) {}

  // Update button states di settings modal
  document.querySelectorAll('.sk-roundlimit-btn').forEach(btn => {
    const r = parseInt(btn.getAttribute('data-rounds'));
    btn.classList.toggle('active', r === n);
  });
  const roundLimitLabel = document.getElementById('skRoundLimitLabel');
  if (roundLimitLabel) {
    if (n === 0) roundLimitLabel.textContent = 'Survival (Tanpa Batas)';
    else if (n === 3) roundLimitLabel.textContent = '3 Putaran (Kilat)';
    else if (n === 5) roundLimitLabel.textContent = '5 Putaran (Normal)';
    else roundLimitLabel.textContent = `${n} Putaran`;
  }

  // Update quick config pill di bar atas
  const pillText = document.getElementById('skRoundsConfigText');
  if (pillText) {
    pillText.textContent = (n === 0) ? 'Survival' : `${n} Putaran`;
  }

  // Sync ke localSocket jika terhubung (hanya jika aksi lokal)
  if (!skipSync && typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('update-game-settings', { sambungKataMaxRounds: n });
  }

  renderSambungKataUI();
  if (event && changed && typeof showToast === 'function') {
    const toastMsg = (n === 0) ? '♾️ Sistem Putaran: Survival Tanpa Batas!' : `🏁 Sistem Putaran: ${n} Putaran Meja (Point Scoring)!`;
    showToast(toastMsg, 1800);
  }
}

// Shortcut klik cepat ganti sistem putaran di bar pill lobby
function cycleSambungKataMaxRounds(e) {
  if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
  const presets = [3, 5, 0];
  const idx = presets.indexOf(sambungKataMaxRounds);
  const nextVal = (idx === -1 || idx === presets.length - 1) ? presets[0] : presets[idx + 1];
  setSambungKataMaxRounds(nextVal, e || true);
}

// Inisialisasi Game Sambung Kata
function initSambungKataGame() {
  sambungKataPhase = 'lobby';
  sambungKataCurrentLap = 1;
  sambungKataLapTurnsCount = 0;
  if (sambungKataLapCompletedPlayers) sambungKataLapCompletedPlayers.clear();
  sambungKataCurrentWord = '';
  sambungKataUsedWords.clear();
  sambungKataWordChain = [];
  sambungKataTimer = sambungKataTurnDuration;
  if (sambungKataTimerInterval) {
    clearInterval(sambungKataTimerInterval);
    sambungKataTimerInterval = null;
  }
  if (sambungKataLobbyInterval) {
    clearInterval(sambungKataLobbyInterval);
    sambungKataLobbyInterval = null;
  }
  if (!wordsLoaded || !fullValidDictionary || fullValidDictionary.size === 0) {
    const curLang = lastLang || localStorage.getItem('wordle_lang') || 'id';
    if (typeof loadWordLists === 'function') {
      loadWordLists(curLang).catch(e => console.error('[Sambung Kata] Error loadWordLists:', e));
    }
  }
  updateSambungKataTimerUI();
  renderSambungKataUI();
}

// Mulai Ronde Baru Sambung Kata
function startSambungKataGame() {
  if (sambungKataPhase === 'playing') {
    return;
  }
  initSambungKataGame();
  showToast(`🎮 Mode Sambung Kata • Ronde ${sambungKataRound}`, 2500);
}

// Bergabung ke Kursi Meja Bundar (Chat: JOIN / IKUT / DUDUK)
function joinSambungKataSeat(userData) {
  if (!userData) return false;

  // Jika game sedang berlangsung (fase playing), tolak join tengah jalan
  if (sambungKataPhase !== 'lobby') {
    showToast(`⚠️ Permainan sedang berlangsung! Tunggu ronde berikutnya untuk JOIN.`, 2200);
    return false;
  }

  const userId = userData.uniqueId || userData.userId || 'player_' + Date.now();
  const userName = (userData.nickname || userData.uniqueId || 'Pemain').replace(/^@+/, '');
  const userAvatar = (userData.profilePictureUrl && userData.profilePictureUrl !== 'assets/bg_nature.png') 
    ? userData.profilePictureUrl 
    : DEFAULT_HOST_AVATAR;

  // Cek apakah pemain sudah duduk di kursi manapun
  const alreadySeated = sambungKataSeats.some(s => s && (s.userId === userId || (s.userName && userName && s.userName.toLowerCase() === userName.toLowerCase())));
  if (alreadySeated) return false;

  // Cari semua kursi yang masih kosong
  const emptyIndices = [];
  sambungKataSeats.forEach((seat, idx) => {
    if (seat === null) emptyIndices.push(idx);
  });

  if (emptyIndices.length === 0) {
    showToast(`⚠️ Meja penuh! ${sambungKataMaxSeats} kursi sudah terisi.`, 2000);
    return false;
  }

  // Pilih kursi kosong secara acak (Random Seat) agar adil bagi semua penonton
  const emptyIdx = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];

  // Dudukkan pemain
  sambungKataSeats[emptyIdx] = {
    userId,
    userName,
    userAvatar,
    lives: sambungKataMaxLives,
    isDead: false,
    score: 0
  };

  if (window.sounds) {
    if (typeof window.sounds.playCorrect === 'function') window.sounds.playCorrect();
    else if (typeof window.sounds.playLetter === 'function') window.sounds.playLetter();
  }

  showToast(`🪑 @${userName} duduk di Kursi ${emptyIdx + 1}!`, 2000);
  renderSambungKataUI();

  // Jika di fase lobby dan SELURUH kursi sudah terisi penuh (100%), jalankan countdown otomatis
  const seatedCount = sambungKataSeats.filter(s => s !== null).length;
  if (sambungKataPhase === 'lobby' && seatedCount >= sambungKataMaxSeats && !sambungKataLobbyInterval) {
    startSambungKataLobbyCountdown(5);
  }

  return true;
}

// Hitung Mundur Mulai di Lobby (Dipicu saat meja terisi penuh 100%)
function startSambungKataLobbyCountdown(duration = 5) {
  if (sambungKataLobbyInterval) clearInterval(sambungKataLobbyInterval);
  sambungKataLobbyTime = (typeof duration === 'number' && duration > 0) ? duration : 5;
  
  const badgeText = document.getElementById('skPhaseText');
  if (badgeText) badgeText.textContent = `MEJA PENUH! MULAI ${sambungKataLobbyTime}S`;

  sambungKataLobbyInterval = setInterval(() => {
    sambungKataLobbyTime--;
    const seatedCount = sambungKataSeats.filter(s => s !== null).length;
    // Jika ada pemain yang keluar / di-kick sehingga meja tidak penuh lagi
    if (seatedCount < sambungKataMaxSeats) {
      clearInterval(sambungKataLobbyInterval);
      sambungKataLobbyInterval = null;
      renderSambungKataUI();
      return;
    }

    if (badgeText) badgeText.textContent = `MEJA PENUH! MULAI ${sambungKataLobbyTime}S`;
    if (window.sounds && typeof window.sounds.playTick === 'function') {
      window.sounds.playTick();
    }

    if (sambungKataLobbyTime <= 0) {
      clearInterval(sambungKataLobbyInterval);
      sambungKataLobbyInterval = null;
      startSambungKataPlay();
    }
  }, 1000);
}

// Host Memaksa Mulai Game
function forceStartSambungKata() {
  if (sambungKataPhase === 'playing') return;
  let seatedCount = sambungKataSeats.filter(s => s !== null).length;
  if (seatedCount === 0) {
    // Dudukkan Host & Tamu 1 otomatis jika meja masih kosong (untuk pengujian/offline)
    joinSambungKataSeat({
      userId: 'host',
      uniqueId: 'Host',
      nickname: 'Host Live',
      profilePictureUrl: getHostAvatar()
    });
    joinSambungKataSeat({
      userId: 'guest_test',
      uniqueId: 'Tamu 1',
      nickname: 'Tamu 1',
      profilePictureUrl: DEFAULT_HOST_AVATAR
    });
    seatedCount = sambungKataSeats.filter(s => s !== null).length;
  } else if (seatedCount === 1) {
    showToast('⚠️ Butuh minimal 2 pemain untuk memulai! Tunggu penonton ketik JOIN atau klik kursi untuk tambah pemain.', 3000);
    return;
  }

  if (sambungKataLobbyInterval) {
    clearInterval(sambungKataLobbyInterval);
    sambungKataLobbyInterval = null;
  }
  startSambungKataPlay();
}

// Memulai Sesi Bermain Sambung Kata
function startSambungKataPlay() {
  if (sambungKataLobbyInterval) {
    clearInterval(sambungKataLobbyInterval);
    sambungKataLobbyInterval = null;
  }

  // Pastikan ada pemain duduk
  const seatedIndices = [];
  sambungKataCurrentLap = 1;
  sambungKataLapTurnsCount = 0;
  if (sambungKataLapCompletedPlayers) sambungKataLapCompletedPlayers.clear();
  sambungKataSeats.forEach((s, idx) => {
    if (s !== null) {
      s.lives = sambungKataMaxLives;
      s.score = 0;
      s.isDead = false;
      seatedIndices.push(idx);
    }
  });

  if (seatedIndices.length === 0) {
    showToast('⚠️ Belum ada pemain yang duduk di meja!', 2000);
    return;
  }

  // Pastikan kamus kata sudah siap sebelum game dimulai
  if (!wordsLoaded || !fullValidDictionary || fullValidDictionary.size === 0) {
    console.warn('[Sambung Kata] Kamus kata belum siap, memuat ulang sebelum mulai...');
    const curLang = lastLang || localStorage.getItem('wordle_lang') || 'id';
    if (typeof loadWordLists === 'function') {
      loadWordLists(curLang).then(() => {
        startSambungKataPlay();
      }).catch(err => {
        console.error('[Sambung Kata] Gagal memuat kamus kata:', err);
        showToast('⚠️ Gagal memuat kamus kata!', 3000);
      });
      return;
    }
  }

  sambungKataPhase = 'playing';
  sambungKataUsedWords.clear();
  sambungKataWordChain = [];

  // Tentukan kata awal (menyesuaikan sambungKataWordLength jika disetel, default 4 atau 5 huruf untuk mode morph)
  let startWord = '';
  const defaultMorphLen = (sambungKataMorphDiff === 2) ? 5 : 4;
  const targetLen = (sambungKataWordLength > 0) ? sambungKataWordLength : (sambungKataSubMode === 'morph' ? defaultMorphLen : 5);
  if (allTargetWords && allTargetWords[targetLen] && allTargetWords[targetLen].length > 0) {
    startWord = allTargetWords[targetLen][Math.floor(Math.random() * allTargetWords[targetLen].length)];
  } else if (allValidWords && allValidWords[targetLen] && allValidWords[targetLen].length > 0) {
    startWord = allValidWords[targetLen][Math.floor(Math.random() * allValidWords[targetLen].length)];
  } else {
    const candidates = (sambungKataWordLength > 0) 
      ? SAMBUNG_KATA_STARTERS.filter(w => w.length === sambungKataWordLength)
      : (sambungKataSubMode === 'morph' ? SAMBUNG_KATA_STARTERS.filter(w => w.length === defaultMorphLen) : SAMBUNG_KATA_STARTERS);
    startWord = (candidates.length > 0) 
      ? candidates[Math.floor(Math.random() * candidates.length)] 
      : SAMBUNG_KATA_STARTERS[0];
  }
  sambungKataCurrentWord = startWord.toUpperCase().trim();
  sambungKataUsedWords.add(sambungKataCurrentWord);
  sambungKataWordChain.unshift({ word: sambungKataCurrentWord, userName: 'Sistem' });

  // Tentukan giliran pertama secara acak dari pemain yang duduk agar adil
  sambungKataCurrentTurn = seatedIndices[Math.floor(Math.random() * seatedIndices.length)];

  if (window.sounds && typeof window.sounds.playGreenChime === 'function') {
    window.sounds.playGreenChime();
  }

  showToast(`🎯 Game Dimulai! Kata awal: "${sambungKataCurrentWord}"`, 3000);
  startSambungKataTurnTimer();
  renderSambungKataUI();
}

// Mulai Timer Giliran (Sesuai sambungKataTurnDuration)
function startSambungKataTurnTimer() {
  if (sambungKataTimerInterval) {
    clearInterval(sambungKataTimerInterval);
    sambungKataTimerInterval = null;
  }

  sambungKataTimer = sambungKataTurnDuration;
  updateSambungKataTimerUI();

  sambungKataTimerInterval = setInterval(() => {
    sambungKataTimer--;
    updateSambungKataTimerUI();

    if (sambungKataTimer <= 3 && sambungKataTimer > 0) {
      if (window.sounds && typeof window.sounds.playTick === 'function') {
        window.sounds.playTick();
      }
    }

    if (sambungKataTimer <= 0) {
      clearInterval(sambungKataTimerInterval);
      sambungKataTimerInterval = null;
      handleSambungKataTimeout();
    }
  }, 1000);
}

function updateSambungKataTimerUI() {
  const currentValText = (sambungKataPhase === 'lobby') 
    ? (sambungKataTurnDuration + 's') 
    : (sambungKataTimer + 's');
  const isWarning = (sambungKataPhase === 'playing' && sambungKataTimer <= 4);

  // Timer mengambang tepat di atas avatar pemain yang sedang giliran
  const seatTimerVal = document.getElementById('skSeatTimerVal');
  const seatTimerBadge = document.getElementById('skActiveSeatTimer');
  if (seatTimerVal) seatTimerVal.textContent = currentValText;
  if (seatTimerBadge) {
    if (isWarning) seatTimerBadge.classList.add('warning');
    else seatTimerBadge.classList.remove('warning');
  }
}

// Penanganan Waktu Habis (Timeout)
function handleSambungKataTimeout() {
  const activePlayer = sambungKataSeats[sambungKataCurrentTurn];
  if (!activePlayer || activePlayer.isDead) {
    nextSambungKataTurn();
    return;
  }

  activePlayer.lives--;
  if (window.sounds && typeof window.sounds.playShake === 'function') {
    window.sounds.playShake();
  }

  if (activePlayer.lives <= 0) {
    activePlayer.isDead = true;
    showToast(`💀 Waktu habis! @${activePlayer.userName} tereliminasi!`, 3000);
  } else {
    showToast(`⏳ Waktu habis! @${activePlayer.userName} kehilangan 1 nyawa (${activePlayer.lives} tersisa)`, 2500);
  }

  renderSambungKataUI();

  // Periksa apakah ronde selesai (semua gugur atau hanya tersisa 1 pemain hidup)
  const alivePlayers = sambungKataSeats.filter(s => s && !s.isDead);
  if (alivePlayers.length === 0) {
    showToast('💀 Ronde berakhir! Semua pemain telah gugur.', 3000);
    if (sambungKataTimerInterval) {
      clearInterval(sambungKataTimerInterval);
      sambungKataTimerInterval = null;
    }
    setTimeout(initSambungKataGame, 2000);
    return;
  }
  if (alivePlayers.length === 1 && sambungKataSeats.filter(s => s !== null).length >= 2) {
    handleSambungKataWin(alivePlayers[0], 'knockout');
    return;
  }

  nextSambungKataTurn();
}

// Pindah Giliran ke Pemain Hidup Berikutnya
function nextSambungKataTurn() {
  if (sambungKataPhase !== 'playing') return;

  const alivePlayers = sambungKataSeats.filter(s => s && !s.isDead);
  if (alivePlayers.length === 0) {
    showToast('💀 Ronde berakhir! Semua pemain telah gugur.', 3000);
    if (sambungKataTimerInterval) {
      clearInterval(sambungKataTimerInterval);
      sambungKataTimerInterval = null;
    }
    setTimeout(initSambungKataGame, 2000);
    return;
  }
  if (alivePlayers.length === 1 && sambungKataSeats.filter(s => s !== null).length >= 2) {
    handleSambungKataWin(alivePlayers[0], 'knockout');
    return;
  }

  // Tandai pemain aktif sebelumnya telah selesai giliran di putaran meja saat ini
  const prevPlayer = sambungKataSeats[sambungKataCurrentTurn];
  if (prevPlayer && prevPlayer.userId && sambungKataLapCompletedPlayers) {
    sambungKataLapCompletedPlayers.add(prevPlayer.userId);
  }

  // Cek apakah seluruh pemain hidup di putaran meja ini telah menyelesaikan gilirannya
  const remainingInLap = alivePlayers.filter(p => p && p.userId && !sambungKataLapCompletedPlayers.has(p.userId));
  if (remainingInLap.length === 0) {
    if (sambungKataLapCompletedPlayers) sambungKataLapCompletedPlayers.clear();
    sambungKataCurrentLap++;

    // Jika melebihi batas putaran (mode round limit)
    if (sambungKataMaxRounds > 0 && sambungKataCurrentLap > sambungKataMaxRounds) {
      const candidates = [...alivePlayers];
      candidates.sort((a, b) => {
        if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
        return (b.lives || 0) - (a.lives || 0);
      });
      showToast(`🏁 ${sambungKataMaxRounds} Putaran selesai! Juara: @${candidates[0].userName}`, 2500);
      handleSambungKataWin(candidates[0], 'round_limit');
      return;
    } else if (sambungKataMaxRounds > 0) {
      const isFinal = (sambungKataCurrentLap === sambungKataMaxRounds);
      const lapToast = isFinal 
        ? `🔥 PUTARAN FINAL! Giliran penentuan juara meja!`
        : `🔄 Masuk Putaran ke-${sambungKataCurrentLap} dari ${sambungKataMaxRounds}!`;
      showToast(lapToast, 2000);
    }
  }

  const totalSeats = sambungKataMaxSeats;
  let nextIdx = (sambungKataCurrentTurn + 1) % totalSeats;
  let found = false;

  for (let i = 0; i < totalSeats; i++) {
    const candidate = sambungKataSeats[nextIdx];
    if (candidate && !candidate.isDead) {
      sambungKataCurrentTurn = nextIdx;
      found = true;
      break;
    }
    nextIdx = (nextIdx + 1) % totalSeats;
  }

  if (!found) {
    showToast('Ronde berakhir! Semua pemain telah gugur.', 3000);
    initSambungKataGame();
    return;
  }

  renderSambungKataUI();
  startSambungKataTurnTimer();
}

// Host Skip Giliran
function skipSambungKataTurn() {
  if (sambungKataPhase !== 'playing') return;
  showToast('⏭️ Giliran dilewati host!', 1500);
  nextSambungKataTurn();
}

// Reset Meja Kembali ke Lobby
function resetSambungKataTable() {
  sambungKataSeats = Array(sambungKataMaxSeats).fill(null);
  initSambungKataGame();
  showToast('🔄 Meja Sambung Kata telah dikosongkan!', 2000);
}

// Host Mengklik Kursi (Isi / Keluarkan Pemain)
function hostSeatAction(seatIdx) {
  if (seatIdx < 0 || seatIdx >= sambungKataMaxSeats) return;
  const currentSeat = sambungKataSeats[seatIdx];

  if (currentSeat === null) {
    // Cek apakah Host sudah duduk di salah satu kursi
    const hasHost = sambungKataSeats.some(s => s && (s.userId === 'host' || s.userId === 'host_offline' || s.userName === 'Host'));
    const isHostSitting = !hasHost;
    const seatedName = isHostSitting ? 'Host' : ('Tamu ' + (seatIdx + 1));
    const seatedId = isHostSitting ? 'host_offline' : ('guest_' + Date.now());

    sambungKataSeats[seatIdx] = {
      userId: seatedId,
      userName: seatedName,
      userAvatar: getHostAvatar(),
      lives: sambungKataMaxLives,
      isDead: false,
      score: 0
    };
    showToast(`🪑 Kursi ${seatIdx + 1} diisi ${seatedName}!`, 1500);

    const seatedCount = sambungKataSeats.filter(s => s !== null).length;
    if (sambungKataPhase === 'lobby' && seatedCount >= sambungKataMaxSeats && !sambungKataLobbyInterval) {
      startSambungKataLobbyCountdown(5);
    }
  } else {
    // Kick pemain
    showToast(`🚪 @${currentSeat.userName} dikeluarkan dari Kursi ${seatIdx + 1}.`, 1500);
    sambungKataSeats[seatIdx] = null;
    if (sambungKataLobbyInterval) {
      clearInterval(sambungKataLobbyInterval);
      sambungKataLobbyInterval = null;
    }
    if (sambungKataCurrentTurn === seatIdx && sambungKataPhase === 'playing') {
      nextSambungKataTurn();
    }
  }
  renderSambungKataUI();
}

// Verifikasi Kamus Kata untuk Sambung Kata
function isSambungKataWordValid(word) {
  if (!word || typeof word !== 'string') return false;
  const cleanWord = word.trim().toUpperCase().replace(/[^A-Z]/g, '');
  const len = cleanWord.length;
  if (len < 2 || len > 15) return false;
  if (sambungKataWordLength > 0 && len !== sambungKataWordLength) return false;

  // Pastikan kamus kata sudah dimuat
  const isDictLoaded = (typeof fullValidDictionary !== 'undefined' && fullValidDictionary && fullValidDictionary.size > 0) ||
                       (typeof allValidWordsSets !== 'undefined' && allValidWordsSets && allValidWordsSets[5] && allValidWordsSets[5].size > 0);
  
  if (!isDictLoaded) {
    console.warn('[Sambung Kata] Kamus kata belum selesai dimuat! Memuat ulang kamus...');
    const curLang = lastLang || localStorage.getItem('wordle_lang') || 'id';
    if (typeof loadWordLists === 'function') {
      loadWordLists(curLang).catch(e => console.error('[Sambung Kata] Error loadWordLists:', e));
    }
    return false;
  }

  // 1. Cek di kamus lengkap KBBI (fullValidDictionary)
  if (typeof fullValidDictionary !== 'undefined' && fullValidDictionary && fullValidDictionary.has(cleanWord)) {
    return true;
  }

  // 2. Cek di Set kata per panjang huruf (allValidWordsSets: 3-8)
  if (typeof allValidWordsSets !== 'undefined' && allValidWordsSets && allValidWordsSets[len] && allValidWordsSets[len].has && allValidWordsSets[len].has(cleanWord)) {
    return true;
  }

  // 3. Cek di allValidWords Array per panjang huruf
  if (typeof allValidWords !== 'undefined' && allValidWords && allValidWords[len] && allValidWords[len].includes(cleanWord)) {
    return true;
  }

  // 4. Cek di allTargetWords Array per panjang huruf
  if (typeof allTargetWords !== 'undefined' && allTargetWords && allTargetWords[len] && allTargetWords[len].includes(cleanWord)) {
    return true;
  }

  // 5. Cek di daftar kata starter Sambung Kata
  if (typeof SAMBUNG_KATA_STARTERS !== 'undefined' && SAMBUNG_KATA_STARTERS.includes(cleanWord)) {
    return true;
  }

  // Tolak semua kata yang tidak ada di kamus resmi!
  return false;
}

// Memproses Tebakan Kata Masuk dari Chat TikTok
function processSambungKataGuess(guessWord, userData) {
  if (currentGameMode !== 'sambungkata') return;
  if (!guessWord || !userData) return;

  const rawComment = (typeof guessWord === 'string' ? guessWord : '').trim();
  // Bersihkan mention (@username) di awal pesan jika penonton membalas chat
  const cleanedComment = rawComment.replace(/^@\S+\s*/, '');
  const raw = cleanedComment.trim().toUpperCase();
  const clean = raw.replace(/[^A-Z]/g, '');
  const words = raw.split(/\s+/);
  const firstWordClean = words[0] ? words[0].replace(/[^A-Z]/g, '') : '';

  // 1. Tangani Pemicu Masuk Meja (JOIN / IKUT / IKUTAN / DUDUK / !JOIN)
  const isJoinCmd = (
    clean === 'JOIN' || clean === 'IKUT' || clean === 'IKUTAN' || clean === 'DUDUK' || 
    raw === '!JOIN' || raw.startsWith('!JOIN') ||
    firstWordClean === 'JOIN' || firstWordClean === 'IKUT' || firstWordClean === 'DUDUK'
  );
  if (isJoinCmd) {
    joinSambungKataSeat(userData);
    return;
  }

  const userId = userData.userId || userData.uniqueId || '';
  const userName = (userData.nickname || userData.uniqueId || '').replace(/^@+/, '');
  const isHost = (userId === 'host' || userId === 'host_offline' || (typeof userId === 'string' && userId.toLowerCase().includes('host')));

  // Jika game belum mulai atau sudah selesai, beri tahu host atau abaikan tebakan kata
  if (sambungKataPhase !== 'playing') {
    if (isHost) {
      if (sambungKataPhase === 'lobby') {
        showToast('⚠️ Game belum dimulai! Klik "Mulai Game" di layar atau Dashboard.', 2500);
      } else if (sambungKataPhase === 'gameover') {
        showToast('⚠️ Ronde telah berakhir! Silakan reset atau mulai ronde baru.', 2500);
      }
    }
    return;
  }

  const activePlayer = sambungKataSeats[sambungKataCurrentTurn];
  if (!activePlayer || activePlayer.isDead) return;

  // 2. Filter Pemain: Hanya pemain yang SEDANG GILIRANNYA yang boleh menebak (Host selalu boleh menebak/membantu)
  const isCurrentGuesser = (userId === activePlayer.userId) || 
                          (userName.toLowerCase() === activePlayer.userName.toLowerCase()) || 
                          isHost;

  if (!isCurrentGuesser) {
    return;
  }

  if (clean.length < 2) return;

  if (sambungKataSubMode === 'morph') {
    // 3. Validasi Sub-Mode Morph: Panjang kata harus sama persis dengan kata saat ini di meja
    if (clean.length !== sambungKataCurrentWord.length) {
      showToast(`⚠️ Kata harus berpanjang ${sambungKataCurrentWord.length} huruf! ("${clean}" = ${clean.length} huruf)`, 2500);
      if (window.sounds) {
        if (typeof window.sounds.playInvalid === 'function') window.sounds.playInvalid();
        else if (typeof window.sounds.playShake === 'function') window.sounds.playShake();
      }
      return;
    }

    // 4. Hitung Perubahan Huruf (Hamming Distance)
    let diffCount = 0;
    for (let i = 0; i < clean.length; i++) {
      if (clean[i] !== sambungKataCurrentWord[i]) diffCount++;
    }

    const targetDiff = (sambungKataMorphDiff === 2) ? 2 : 1;

    if (diffCount === 0) {
      showToast(`⚠️ Kata "${clean}" sama persis! Silakan ubah ${targetDiff} huruf.`, 2200);
      if (window.sounds) {
        if (typeof window.sounds.playInvalid === 'function') window.sounds.playInvalid();
        else if (typeof window.sounds.playShake === 'function') window.sounds.playShake();
      }
      return;
    }

    if (diffCount !== targetDiff) {
      showToast(`⚠️ Wajib ubah tepat ${targetDiff} huruf! ("${clean}" memiliki ${diffCount} huruf berbeda)`, 2500);
      if (window.sounds) {
        if (typeof window.sounds.playInvalid === 'function') window.sounds.playInvalid();
        else if (typeof window.sounds.playShake === 'function') window.sounds.playShake();
      }
      return;
    }
  } else {
    // 3. Validasi Panjang Kata (Jika disetel selain Bebas)
    if (sambungKataWordLength > 0 && clean.length !== sambungKataWordLength) {
      showToast(`⚠️ Kata wajib ${sambungKataWordLength} huruf! ("${clean}" = ${clean.length} huruf)`, 2500);
      if (window.sounds) {
        if (typeof window.sounds.playInvalid === 'function') window.sounds.playInvalid();
        else if (typeof window.sounds.playShake === 'function') window.sounds.playShake();
      }
      return;
    }

    // 4. Validasi Huruf Awal: Harus berawalan target sambungan belakang (1, 2, atau 3 huruf)
    const connLen = Math.min(sambungKataConnectorLen, sambungKataCurrentWord.length);
    const targetConnector = sambungKataCurrentWord.slice(-connLen);

    if (!clean.startsWith(targetConnector)) {
      showToast(`⚠️ Awalan kata harus "${targetConnector}"! (${clean} diawali ${clean.slice(0, targetConnector.length)})`, 2500);
      if (window.sounds) {
        if (typeof window.sounds.playInvalid === 'function') window.sounds.playInvalid();
        else if (typeof window.sounds.playShake === 'function') window.sounds.playShake();
      }
      return;
    }
  }

  // 5. Validasi Anti-Duplikasi: Kata tidak boleh pernah digunakan di ronde ini
  if (sambungKataUsedWords.has(clean)) {
    showToast(`⚠️ Kata "${clean}" sudah pernah dipakai di meja ini!`, 2500);
    if (window.sounds) {
      if (typeof window.sounds.playInvalid === 'function') window.sounds.playInvalid();
      else if (typeof window.sounds.playShake === 'function') window.sounds.playShake();
    }
    return;
  }

  // 6. Validasi Kamus Kata Sah
  if (!isSambungKataWordValid(clean)) {
    showToast(`⚠️ Kata "${clean}" tidak ditemukan di kamus!`, 2000);
    if (window.sounds) {
      if (typeof window.sounds.playInvalid === 'function') window.sounds.playInvalid();
      else if (typeof window.sounds.playShake === 'function') window.sounds.playShake();
    }
    return;
  }

  // TEBAKAN SAH & BENAR!
  if (window.sounds) {
    if (typeof window.sounds.playGreenChime === 'function') window.sounds.playGreenChime();
    if (typeof window.sounds.playFlip === 'function') window.sounds.playFlip(0);
  }

  sambungKataUsedWords.add(clean);
  sambungKataCurrentWord = clean;

  const isHostAssist = isHost && (activePlayer.userId !== userId && !activePlayer.userId.startsWith('host') && activePlayer.userName.toLowerCase() !== 'host');
  const guesserName = isHostAssist ? `${activePlayer.userName} (Bantuan Host)` : activePlayer.userName;

  sambungKataWordChain.unshift({ word: clean, userName: guesserName });

  // Kalkulasi Skor Dinamis: Poin Dasar Huruf + Bonus Kecepatan Refleks
  const isLockedLen = (sambungKataWordLength > 0) || (sambungKataSubMode === 'morph');
  const basePts = isLockedLen ? (sambungKataWordLength || clean.length) : clean.length;

  const timeRatio = (sambungKataTurnDuration > 0) ? (sambungKataTimer / sambungKataTurnDuration) : 0;
  let speedBonus = 0;
  let speedLabel = '';

  if (isLockedLen) {
    if (timeRatio >= 0.7) {
      speedBonus = 5;
      speedLabel = '⚡ KILAT';
    } else if (timeRatio >= 0.35) {
      speedBonus = 3;
      speedLabel = '🏃 CEPAT';
    } else {
      speedBonus = 1;
      speedLabel = '🛡️ TEPAT';
    }
  } else {
    if (timeRatio >= 0.7) {
      speedBonus = 3;
      speedLabel = '⚡ KILAT';
    } else if (timeRatio >= 0.35) {
      speedBonus = 1;
      speedLabel = '🏃 CEPAT';
    } else {
      speedBonus = 0;
      speedLabel = '🛡️ TEPAT';
    }
  }

  const earnedPts = basePts + speedBonus;
  activePlayer.score = (activePlayer.score || 0) + earnedPts;

  if (typeof addPoints === 'function' && activePlayer) {
    addPoints({
      nickname: activePlayer.userName,
      uniqueId: activePlayer.userId,
      profilePictureUrl: activePlayer.userAvatar
    }, earnedPts);
  }
  if (typeof showFloatingPoints === 'function') {
    showFloatingPoints(earnedPts, `skSeat${sambungKataCurrentTurn}`);
  }

  const bonusTag = speedLabel ? ` (+${earnedPts} Pts • ${speedLabel})` : ` (+${earnedPts} Pts)`;

  let successMsg = '';
  if (sambungKataSubMode === 'morph') {
    successMsg = isHostAssist 
      ? `👏 Host membantu @${activePlayer.userName} ubah ${sambungKataMorphDiff} huruf: "${clean}"${bonusTag}`
      : `👏 @${activePlayer.userName} berhasil ubah ${sambungKataMorphDiff} huruf: "${clean}"${bonusTag}`;
  } else {
    successMsg = isHostAssist 
      ? `👏 Host membantu @${activePlayer.userName} sambung: "${clean}"${bonusTag}`
      : `👏 @${activePlayer.userName} berhasil sambung: "${clean}"${bonusTag}`;
  }
  showToast(successMsg, 2500);
  renderSambungKataUI();

  // Pindah ke giliran berikutnya
  nextSambungKataTurn();
}

// Menangani Kemenangan Sambung Kata (Last Man Standing atau Round Limit)
function handleSambungKataWin(winnerData, reason = 'knockout') {
  sambungKataPhase = 'gameover';
  if (sambungKataTimerInterval) {
    clearInterval(sambungKataTimerInterval);
    sambungKataTimerInterval = null;
  }

  const winnerName = (winnerData && winnerData.userName) || 'Juara Meja';
  const avatarUrl = (winnerData && winnerData.userAvatar) || DEFAULT_HOST_AVATAR;
  const winPts = 25;

  if (winnerData && typeof addPoints === 'function') {
    addPoints({
      nickname: winnerName,
      uniqueId: winnerData.userId,
      profilePictureUrl: avatarUrl
    }, winPts);
  }
  if (typeof showFloatingPoints === 'function') {
    showFloatingPoints(winPts, 'winOverlay');
  }

  // Catat Trofi Juara Meja Sambung Kata
  if (winnerName && winnerName !== 'Juara Meja' && !winnerName.startsWith('Tamu') && typeof addPlayerTrophy === 'function') {
    addPlayerTrophy(winnerName);
  }

  lastRoundWinner = winnerData;
  lastRoundTargetWord = sambungKataCurrentWord;

  const winTitleEl = document.getElementById('winTitleText');
  if (winTitleEl) {
    winTitleEl.textContent = (reason === 'round_limit')
      ? `JUARA ${sambungKataMaxRounds} PUTARAN`
      : `JUARA MEJA BUNDAR`;
  }

  const winAvatar = document.getElementById('winAvatar');
  if (winAvatar) {
    applyAvatarToImg(winAvatar, avatarUrl, document.getElementById('winName')?.textContent || '');
  }

  const winNameEl = document.getElementById('winName');
  if (winNameEl) winNameEl.textContent = winnerName;

  const finalScore = winnerData ? (winnerData.score || 0) : 0;
  const winPtsEl = document.getElementById('winPts');
  if (winPtsEl) {
    if (reason === 'round_limit' && finalScore > 0) {
      winPtsEl.textContent = `Total: ${finalScore} Pts (+${winPts} Menang)`;
    } else {
      winPtsEl.textContent = `+${winPts} Pts`;
    }
  }

  const winSubtitleEl = document.getElementById('winSubtitleText');
  if (winSubtitleEl) {
    winSubtitleEl.textContent = 'Kata Penutup:';
  }

  const lastWord = sambungKataCurrentWord || (sambungKataWordChain[0] && sambungKataWordChain[0].word) || 'SELESAI';
  const chainCount = sambungKataWordChain.length;
  const winWordEl = document.getElementById('winWord');
  if (winWordEl) {
    winWordEl.innerHTML = `
      <div class="sk-win-word-wrapper">
        <span class="sk-win-word-text">${lastWord}</span>
        <span class="sk-win-chain-badge"><i class="fa-solid fa-link"></i> ${chainCount} Kata</span>
      </div>
    `;
    winWordEl.style.display = 'block';
  }

  if (window.sounds) {
    if (typeof window.sounds.playWin === 'function') window.sounds.playWin();
  }
  if (typeof triggerConfetti === 'function') {
    triggerConfetti();
  }

  sambungKataRound++;

  setTimeout(() => {
    if (typeof triggerWinTransition === 'function') {
      triggerWinTransition(5000, false);
    }
  }, 2200);
}

// Render Seluruh Antarmuka Meja Bundar (UI)
function renderSambungKataUI() {
  const container = document.getElementById('sambungKataContainer');
  if (!container) return;

  // 1. Status Phase & Badges
  const phaseBadge = document.getElementById('skPhaseBadge');
  const phaseText = document.getElementById('skPhaseText');
  const phaseIcon = document.getElementById('skPhaseIcon');
  const hintText = document.getElementById('skChatHintText');
  const startBtn = document.getElementById('skStartBtn');

  const connLen = Math.min(sambungKataConnectorLen, sambungKataCurrentWord ? sambungKataCurrentWord.length : 1);
  const targetConnector = sambungKataCurrentWord ? sambungKataCurrentWord.slice(-connLen) : '?';

  if (sambungKataPhase === 'lobby') {
    const seatedCount = sambungKataSeats.filter(s => s !== null).length;
    if (phaseBadge) phaseBadge.className = 'sambungkata-phase-badge';
    if (phaseText) {
      if (sambungKataLobbyInterval) {
        phaseText.textContent = `MEJA PENUH! MULAI ${sambungKataLobbyTime}S`;
      } else {
        phaseText.textContent = `LOBBY • ${seatedCount}/${sambungKataMaxSeats} KURSI`;
      }
    }
    if (phaseIcon) phaseIcon.className = 'fa-solid fa-users-rays';
    if (hintText) {
      if (seatedCount >= sambungKataMaxSeats) {
        hintText.innerHTML = (lastLang === 'mixed')
          ? 'Meja penuh! Bersiap memulai permainan... / Table full!'
          : (lastLang === 'en' ? 'Table full! Getting ready...' : 'Meja penuh! Bersiap memulai permainan...');
      } else {
        hintText.innerHTML = (lastLang === 'mixed')
          ? `Ketik <strong>JOIN</strong> untuk duduk! / Type <strong>JOIN</strong> to sit! (${seatedCount}/${sambungKataMaxSeats} Kursi)`
          : (lastLang === 'en' ? `Type <strong>JOIN</strong> in chat to sit! (${seatedCount}/${sambungKataMaxSeats} Seats)` : `Ketik <strong>JOIN</strong> di chat TikTok untuk duduk di meja! (${seatedCount}/${sambungKataMaxSeats} Kursi)`);
      }
    }
    if (startBtn) startBtn.style.display = 'flex';
  } else if (sambungKataPhase === 'playing') {
    if (phaseBadge) phaseBadge.className = 'sambungkata-phase-badge playing';
    const activePlayer = sambungKataSeats[sambungKataCurrentTurn];
    const activeName = activePlayer ? activePlayer.userName : 'Pemain';
    if (phaseText) {
      if (sambungKataMaxRounds > 0) {
        const isFinalLap = (sambungKataCurrentLap >= sambungKataMaxRounds);
        phaseText.textContent = isFinalLap 
          ? `PUTARAN FINAL • GILIRAN: ${activeName}`
          : `PUTARAN ${sambungKataCurrentLap}/${sambungKataMaxRounds} • GILIRAN: ${activeName}`;
      } else {
        phaseText.textContent = `SURVIVAL • GILIRAN: ${activeName}`;
      }
    }
    if (phaseIcon) phaseIcon.className = 'fa-solid fa-play';
    if (sambungKataSubMode === 'morph') {
      if (hintText) {
        if (lastLang === 'mixed') {
          hintText.innerHTML = `Ayo <strong>@${activeName}</strong>, ubah ${sambungKataMorphDiff} huruf dari [ <strong>${sambungKataCurrentWord}</strong> ]! / Change ${sambungKataMorphDiff} letter(s)!`;
        } else if (lastLang === 'en') {
          hintText.innerHTML = `Come on <strong>@${activeName}</strong>, change ${sambungKataMorphDiff} letter(s) from [ <strong>${sambungKataCurrentWord}</strong> ]!`;
        } else {
          hintText.innerHTML = `Ayo <strong>@${activeName}</strong>, ubah ${sambungKataMorphDiff} huruf dari kata [ <strong>${sambungKataCurrentWord}</strong> ]!`;
        }
      }
    } else {
      const lenLabel = (sambungKataWordLength > 0) ? ` (${sambungKataWordLength} huruf)` : '';
      if (hintText) {
        if (lastLang === 'mixed') {
          hintText.innerHTML = `Ayo <strong>@${activeName}</strong>, ketik kata${lenLabel} berawalan "${targetConnector}"! / Start with "${targetConnector}"!`;
        } else if (lastLang === 'en') {
          const enLenLabel = (sambungKataWordLength > 0) ? ` (${sambungKataWordLength} letters)` : '';
          hintText.innerHTML = `Come on <strong>@${activeName}</strong>, type a word${enLenLabel} starting with "${targetConnector}"!`;
        } else {
          hintText.innerHTML = `Ayo <strong>@${activeName}</strong>, ketik kata${lenLabel} berawalan "${targetConnector}"!`;
        }
      }
    }
    if (startBtn) startBtn.style.display = 'none';
  }

  // 2. Update Quick Config Pills Text & Active States (Auto-hide saat bermain agar layar bersih)
  const configBar = document.getElementById('skConfigBar');
  if (configBar) {
    configBar.style.display = (sambungKataPhase === 'lobby') ? 'flex' : 'none';
  }
  const subModePillText = document.getElementById('skSubModeConfigText');
  if (subModePillText) {
    subModePillText.textContent = (sambungKataSubMode === 'morph') ? 'Ganti Huruf' : 'Sambung';
  }
  const subModeLabel = document.getElementById('skSubModeLabel');
  if (subModeLabel) {
    subModeLabel.textContent = (sambungKataSubMode === 'morph') ? 'Ganti Huruf (Morph)' : 'Sambung Huruf Akhir';
  }
  document.querySelectorAll('.sk-submode-btn').forEach(btn => {
    const val = btn.getAttribute('data-submode');
    btn.classList.toggle('active', val === sambungKataSubMode);
  });

  // Update morph diff button states di settings modal
  document.querySelectorAll('.sk-morphdiff-btn').forEach(btn => {
    const val = parseInt(btn.getAttribute('data-diff'));
    btn.classList.toggle('active', val === sambungKataMorphDiff);
  });
  const morphDiffLabel = document.getElementById('skMorphDiffLabel');
  if (morphDiffLabel) morphDiffLabel.textContent = `${sambungKataMorphDiff} Huruf`;
  const morphDiffGroup = document.getElementById('skMorphDiffGroup');
  if (morphDiffGroup) {
    morphDiffGroup.style.display = (sambungKataSubMode === 'morph') ? 'block' : 'none';
  }

  const seatsPillText = document.getElementById('skSeatsConfigText');
  if (seatsPillText) seatsPillText.textContent = `${sambungKataMaxSeats} Kursi`;
  const connPill = document.getElementById('skConnectorConfigPill');
  const connPillIcon = document.getElementById('skConnectorConfigIcon');
  const connPillText = document.getElementById('skConnectorConfigText');
  if (connPill) {
    connPill.style.display = 'inline-flex';
    if (sambungKataSubMode === 'morph') {
      connPill.title = 'Klik untuk ganti jumlah huruf yang diubah (1 atau 2 huruf)';
      if (connPillIcon) connPillIcon.className = 'fa-solid fa-shuffle';
      if (connPillText) connPillText.textContent = `${sambungKataMorphDiff} Huruf`;
    } else {
      connPill.title = 'Klik untuk ganti jumlah huruf sambungan belakang (1, 2, atau 3 huruf)';
      if (connPillIcon) connPillIcon.className = 'fa-solid fa-text-width';
      if (connPillText) connPillText.textContent = `${sambungKataConnectorLen} Huruf`;
    }
  }
  const timePillText = document.getElementById('skTimeConfigText');
  if (timePillText) timePillText.textContent = `${sambungKataTurnDuration}s`;
  const lenPillText = document.getElementById('skLengthConfigText');
  if (lenPillText) {
    lenPillText.textContent = (sambungKataWordLength === 0) ? 'Bebas' : `${sambungKataWordLength} Huruf`;
  }
  const durLabel = document.getElementById('skTurnDurationLabel');
  if (durLabel) durLabel.textContent = `${sambungKataTurnDuration} Detik`;
  const lenModalLabel = document.getElementById('skWordLengthLabel');
  if (lenModalLabel) {
    lenModalLabel.textContent = (sambungKataWordLength === 0) ? 'Bebas (3–8 Huruf)' : `Wajib ${sambungKataWordLength} Huruf`;
  }
  document.querySelectorAll('.sk-len-btn').forEach(btn => {
    const val = parseInt(btn.getAttribute('data-len'));
    btn.classList.toggle('active', val === sambungKataWordLength);
  });

  const livesPillText = document.getElementById('skLivesConfigText');
  if (livesPillText) {
    livesPillText.textContent = (sambungKataMaxLives === 1) ? '1 Nyawa' : `${sambungKataMaxLives} Nyawa`;
  }
  const livesModalLabel = document.getElementById('skLivesLabel');
  if (livesModalLabel) {
    livesModalLabel.textContent = (sambungKataMaxLives === 1) ? '1 Nyawa (Sudden Death)' : (sambungKataMaxLives === 5 ? '5 Nyawa (Battle)' : `${sambungKataMaxLives} Nyawa`);
  }
  document.querySelectorAll('.sk-lives-btn').forEach(btn => {
    const val = parseInt(btn.getAttribute('data-lives'));
    btn.classList.toggle('active', val === sambungKataMaxLives);
  });

  const roundsPillText = document.getElementById('skRoundsConfigText');
  if (roundsPillText) {
    roundsPillText.textContent = (sambungKataMaxRounds === 0) ? 'Survival' : `${sambungKataMaxRounds} Putaran`;
  }
  const roundLimitModalLabel = document.getElementById('skRoundLimitLabel');
  if (roundLimitModalLabel) {
    if (sambungKataMaxRounds === 0) roundLimitModalLabel.textContent = 'Survival (Tanpa Batas)';
    else if (sambungKataMaxRounds === 3) roundLimitModalLabel.textContent = '3 Putaran (Kilat)';
    else if (sambungKataMaxRounds === 5) roundLimitModalLabel.textContent = '5 Putaran (Normal)';
    else roundLimitModalLabel.textContent = `${sambungKataMaxRounds} Putaran`;
  }
  document.querySelectorAll('.sk-roundlimit-btn').forEach(btn => {
    const val = parseInt(btn.getAttribute('data-rounds'));
    btn.classList.toggle('active', val === sambungKataMaxRounds);
  });

  // 3. Render Dinamis Kursi Melingkar (3 s.d. 12 Kursi)
  const seatsContainer = document.getElementById('skSeatsContainer');
  if (seatsContainer) {
    seatsContainer.innerHTML = '';
    const maxSeats = sambungKataMaxSeats;
    seatsContainer.className = 'sk-seats-container seats-' + maxSeats;
    let radius = 41; // % dari tengah
    let ringStyle = '';
    if (maxSeats >= 12) {
      radius = 43.5;
      ringStyle = 'width: 32px; height: 32px; border-width: 1.5px;';
    } else if (maxSeats >= 10) {
      radius = 42.5;
      ringStyle = 'width: 36px; height: 36px; border-width: 2px;';
    } else if (maxSeats >= 7) {
      radius = 42;
      ringStyle = 'width: 40px; height: 40px;';
    }

    for (let i = 0; i < maxSeats; i++) {
      const angle = -90 + (360 / maxSeats) * i;
      const rad = angle * (Math.PI / 180);
      const x = 50 + radius * Math.cos(rad);
      const y = 50 + radius * Math.sin(rad);

      const seatEl = document.createElement('div');
      seatEl.id = `skSeat${i}`;
      seatEl.onclick = () => hostSeatAction(i);
      seatEl.title = `Kursi ${i + 1}`;
      seatEl.style.left = `${x}%`;
      seatEl.style.top = `${y}%`;

      const player = sambungKataSeats[i];
      if (!player) {
        let emptyHearts = '';
        for (let h = 0; h < sambungKataMaxLives; h++) {
          emptyHearts += '<i class="fa-solid fa-heart"></i>';
        }
        seatEl.className = 'sk-seat empty';
        seatEl.innerHTML = `
          <div class="sk-avatar-ring" style="${ringStyle}">
            <div class="sk-empty-placeholder"><i class="fa-solid fa-chair"></i><span class="sk-join-tag">JOIN</span></div>
          </div>
          <div class="sk-seat-badge">
            <span class="sk-seat-name">Kursi ${i + 1}</span>
            <div class="sk-seat-hearts">
              ${emptyHearts}
            </div>
            <div class="sk-seat-score">0 pts</div>
          </div>
        `;
      } else {
        let classes = 'sk-seat';
        const isActiveTurn = (sambungKataPhase === 'playing' && sambungKataCurrentTurn === i && !player.isDead);
        if (player.isDead) classes += ' eliminated';
        else if (isActiveTurn) classes += ' active-turn';
        seatEl.className = classes;

        let heartHtml = '';
        for (let h = 0; h < sambungKataMaxLives; h++) {
          heartHtml += `<i class="fa-solid fa-heart ${h < player.lives ? 'active' : ''}"></i>`;
        }

        // Timer Mengambang Tepat di Atas Avatar Pemain yang Sedang Giliran
        let timerHtml = '';
        if (isActiveTurn) {
          const isWarning = (sambungKataTimer <= 4);
          timerHtml = `
            <div class="sk-seat-timer ${isWarning ? 'warning' : ''}" id="skActiveSeatTimer">
              <i class="fa-solid fa-stopwatch"></i>
              <span class="sk-seat-timer-val" id="skSeatTimerVal">${sambungKataTimer}s</span>
            </div>
          `;
        }

        seatEl.innerHTML = `
          ${timerHtml}
          <div class="sk-avatar-ring" style="${ringStyle}">
            <img class="sk-avatar-img" src="${player.userAvatar || DEFAULT_HOST_AVATAR}" alt="${player.userName}">
            <div class="sk-dead-overlay"><i class="fa-solid fa-skull"></i></div>
          </div>
          <div class="sk-seat-badge">
            <span class="sk-seat-name" title="${player.userName}">${player.userName}</span>
            <div class="sk-seat-hearts">${heartHtml}</div>
            <div class="sk-seat-score">${player.score || 0} pts</div>
          </div>
        `;
      }
      seatsContainer.appendChild(seatEl);
    }
  }

  // 4. Render Jarum Penunjuk Giliran (Pointer Needle)
  const pointerEl = document.getElementById('skTurnPointer');
  if (pointerEl) {
    if (sambungKataPhase === 'playing') {
      const targetDegree = (360 / sambungKataMaxSeats) * sambungKataCurrentTurn;
      pointerEl.style.transform = `rotate(${targetDegree}deg)`;
      pointerEl.style.display = 'block';
    } else {
      pointerEl.style.display = 'none';
    }
  }

  // 5. Render Kata Aktif & Huruf Target di Pusat Meja (Highlight Huruf Tergantung Sub-Mode)
  const centerWordEl = document.getElementById('skCenterWord');
  const targetBadgeEl = document.getElementById('skTargetLetterBadge');
  const targetHintEl = document.querySelector('.sk-target-hint');
  if (centerWordEl) {
    centerWordEl.innerHTML = '';
    if (sambungKataCurrentWord) {
      const len = sambungKataCurrentWord.length;
      centerWordEl.className = 'sk-center-word len-' + Math.min(len, 8);
      
      // Deteksi huruf yang baru diubah pada sub-mode morph (bisa 1 atau 2 huruf)
      const changedIndices = new Set();
      if (sambungKataSubMode === 'morph' && sambungKataWordChain.length >= 2) {
        const prevWord = sambungKataWordChain[1].word;
        if (prevWord && prevWord.length === len) {
          for (let i = 0; i < len; i++) {
            if (sambungKataCurrentWord[i] !== prevWord[i]) {
              changedIndices.add(i);
            }
          }
        }
      }

      const highlightStart = len - connLen;
      for (let c = 0; c < len; c++) {
        const tile = document.createElement('span');
        if (sambungKataSubMode === 'morph') {
          tile.className = `sk-tile ${changedIndices.has(c) ? 'changed-letter' : ''}`;
        } else {
          const isConnector = (c >= highlightStart);
          tile.className = `sk-tile ${isConnector ? 'last-letter' : ''}`;
        }
        tile.textContent = sambungKataCurrentWord[c];
        centerWordEl.appendChild(tile);
      }
    } else {
      centerWordEl.className = 'sk-center-word';
      centerWordEl.innerHTML = '<span class="sk-tile sk-tile-empty">?</span>';
    }
  }

  const targetInstructionEl = document.getElementById('skTargetInstruction');
  if (targetInstructionEl) {
    targetInstructionEl.style.display = (sambungKataPhase === 'playing') ? 'inline-flex' : 'none';
  }
  if (targetBadgeEl) {
    if (sambungKataSubMode === 'morph') {
      targetBadgeEl.textContent = `±${sambungKataMorphDiff} Huruf`;
    } else {
      targetBadgeEl.textContent = targetConnector;
    }
  }
  if (targetHintEl) {
    if (sambungKataSubMode === 'morph') {
      targetHintEl.textContent = 'Aturan:';
    } else {
      targetHintEl.textContent = (connLen > 1) ? `Sambung ${connLen} Huruf:` : 'Sambung Huruf:';
    }
  }

  // 6. Render Riwayat Rantai Kata
  const chainScrollEl = document.getElementById('skChainScroll');
  if (chainScrollEl) {
    if (sambungKataWordChain.length === 0) {
      chainScrollEl.innerHTML = '<span class="sk-chain-empty">Belum ada kata terhubung...</span>';
    } else {
      chainScrollEl.innerHTML = '';
      sambungKataWordChain.slice(0, 10).forEach(item => {
        const chip = document.createElement('span');
        chip.className = 'sk-chain-chip';
        chip.textContent = `${item.word} (${item.userName})`;
        chainScrollEl.appendChild(chip);
      });
    }
  }
}

// Window Global Exports
function addPlayerPoints(userId, userName, points, avatarUrl) {
  if (typeof addPoints === 'function') {
    addPoints({
      uniqueId: userId,
      nickname: (userName || '').replace(/^@+/, ''),
      profilePictureUrl: avatarUrl || DEFAULT_HOST_AVATAR
    }, points || 0);
  }
}
window.addPlayerPoints = addPlayerPoints;
window.initSambungKataGame = initSambungKataGame;
window.startSambungKataGame = startSambungKataGame;
window.joinSambungKataSeat = joinSambungKataSeat;
window.forceStartSambungKata = forceStartSambungKata;
window.skipSambungKataTurn = skipSambungKataTurn;
window.resetSambungKataTable = resetSambungKataTable;
window.hostSeatAction = hostSeatAction;
window.processSambungKataGuess = processSambungKataGuess;
window.handleSambungKataWin = handleSambungKataWin;
window.renderSambungKataUI = renderSambungKataUI;
window.setSambungKataSubMode = setSambungKataSubMode;
window.cycleSambungKataSubMode = cycleSambungKataSubMode;
window.setSambungKataMorphDiff = setSambungKataMorphDiff;
window.cycleSambungKataMorphDiff = cycleSambungKataMorphDiff;
window.setSambungKataSeats = setSambungKataSeats;
window.cycleSambungKataSeats = cycleSambungKataSeats;
window.setSambungKataConnector = setSambungKataConnector;
window.cycleSambungKataConnector = cycleSambungKataConnector;
window.setSambungKataTurnDuration = setSambungKataTurnDuration;
window.cycleSambungKataTurnDuration = cycleSambungKataTurnDuration;
window.setSambungKataWordLength = setSambungKataWordLength;
window.cycleSambungKataWordLength = cycleSambungKataWordLength;
window.setSambungKataMaxLives = setSambungKataMaxLives;
window.cycleSambungKataMaxLives = cycleSambungKataMaxLives;
window.setSambungKataMaxRounds = setSambungKataMaxRounds;
window.cycleSambungKataMaxRounds = cycleSambungKataMaxRounds;
