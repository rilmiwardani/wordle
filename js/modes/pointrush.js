// ═════════════════════════════════════════════════════════════════════════════
// POINT RUSH MODE ENGINE
// 5–10 huruf pas · 1 kata terbaik per ronde (akumulasi total R1 + R2 + ...)
// Nilai huruf tetap + 1 huruf bonus x2 berganti tiap ronde · Klasemen live FLIP
// ═════════════════════════════════════════════════════════════════════════════

var PR_LETTER_POINTS = {
  A: 1, E: 1, I: 1, N: 1, R: 1, S: 1, T: 1, U: 1, O: 1,
  L: 2, D: 2, M: 2, G: 2, B: 2, P: 2, K: 3,
  C: 4, H: 4, F: 5, W: 6, Y: 6, J: 8, V: 8, Z: 10, Q: 10, X: 10
};

var PR_BONUS_POOL = ['K', 'R', 'S', 'T', 'N', 'M', 'P', 'B', 'D', 'G', 'L', 'H', 'C', 'W', 'Y', 'J', 'F'];

var prState = {
  round: 1,
  maxRounds: 3,
  durationSec: 45,
  timeLeft: 45,
  bonusLetter: 'K',
  active: false,
  paused: false,
  timerInterval: null,
  usedWordsMatch: new Set(),
  // Map<userId, { id, name, avatarUrl, color, total, roundBest: { [round]: { word, score } }, lastBadge }>
  players: {},
  lastEntry: null,
  lastOvertakeId: '',
  lastGuessTs: 0
};

function prScoreWord(rawWord, bonusLetter) {
  var w = String(rawWord || '').toUpperCase().replace(/[^A-Z]/g, '');
  var b = String(bonusLetter || prState.bonusLetter || '').toUpperCase();
  var total = 0;
  var bonusHits = 0;
  var letters = [];
  for (var i = 0; i < w.length; i++) {
    var ch = w[i];
    var base = PR_LETTER_POINTS[ch] || 1;
    var isBonus = (b && ch === b);
    var pt = isBonus ? base * 2 : base;
    if (isBonus) bonusHits++;
    total += pt;
    letters.push({ ch: ch, base: base, pt: pt, isBonus: isBonus });
  }
  return { word: w, total: total, bonusHits: bonusHits, letters: letters };
}

function prPickBonusLetter(prevLetter) {
  var pool = PR_BONUS_POOL.filter(function(ch) { return ch !== prevLetter; });
  return pool[Math.floor(Math.random() * pool.length)] || 'K';
}

function prEscapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function prPickColor(seed) {
  var colors = ['#16a34a', '#b45309', '#0f766e', '#be123c', '#1d4ed8', '#a16207'];
  var h = 0;
  var s = String(seed || 'x');
  for (var i = 0; i < s.length; i++) h = ((h << 5) - h) + s.charCodeAt(i);
  return colors[Math.abs(h) % colors.length];
}

function stopPointRushTimers() {
  if (prState.timerInterval) {
    clearInterval(prState.timerInterval);
    prState.timerInterval = null;
  }
  prState.active = false;
}

function prUpdateTimerUI() {
  var el = document.getElementById('prTimerLabel');
  if (!el) return;
  var sec = Math.max(0, Math.floor(prState.timeLeft));
  var mm = String(Math.floor(sec / 60)).padStart(2, '0');
  var ss = String(sec % 60).padStart(2, '0');
  el.textContent = mm + ':' + ss;
  el.classList.toggle('is-urgent', sec <= 10);
}

function prStartRoundTimer() {
  if (prState.timerInterval) clearInterval(prState.timerInterval);
  prState.timeLeft = prState.durationSec;
  prState.active = true;
  prUpdateTimerUI();
  prState.timerInterval = setInterval(function() {
    if (prState.paused || !prState.active) return;
    prState.timeLeft -= 1;
    prUpdateTimerUI();
    if (prState.timeLeft <= 0) {
      clearInterval(prState.timerInterval);
      prState.timerInterval = null;
      prAdvanceOrFinish();
    }
  }, 1000);
}

function prAdvanceOrFinish() {
  if (prState.round < prState.maxRounds) {
    prState.round += 1;
    prState.bonusLetter = prPickBonusLetter(prState.bonusLetter);
    prState.lastOvertakeId = '';
    prState.lastEntry = null;
    if (typeof showToast === 'function') {
      showToast('Point Rush Ronde ' + prState.round + ' dimulai! Bonus x2 huruf "' + prState.bonusLetter + '"', 2200);
    }
    if (window.sounds && typeof window.sounds.playGreenChime === 'function') {
      try { window.sounds.playGreenChime(); } catch (_) {}
    }
    renderPointRushUI();
    prStartRoundTimer();
    return;
  }
  prState.active = false;
  var ranked = prGetRankedPlayers();
  var winner = ranked.length > 0 ? ranked[0] : null;
  handlePointRushWin(winner);
}

function prGetRankedPlayers() {
  return Object.keys(prState.players)
    .map(function(id) { return prState.players[id]; })
    .sort(function(a, b) { return b.total - a.total; });
}

function prRecalcTotal(player) {
  var sum = 0;
  for (var rKey in player.roundBest) {
    if (Object.prototype.hasOwnProperty.call(player.roundBest, rKey)) {
      sum += Number(player.roundBest[rKey].score) || 0;
    }
  }
  player.total = sum;
  return sum;
}

function initPointRushGame(keepScores) {
  if (!keepScores) {
    prState.round = 1;
    prState.players = {};
    prState.usedWordsMatch = new Set();
  }
  prState.bonusLetter = prPickBonusLetter(prState.bonusLetter);
  prState.paused = false;
  prState.lastEntry = null;
  prState.lastOvertakeId = '';
  renderPointRushUI();
  prStartRoundTimer();
}

function processPointRushGuess(word, userData) {
  if (!prState.active || prState.paused) return false;
  var clean = String(word || '').trim().toUpperCase().replace(/[^A-Z]/g, '');
  if (clean.length < 5 || clean.length > 10) return false;

  if (typeof fullValidDictionary !== 'undefined' && fullValidDictionary && fullValidDictionary.size > 50) {
    if (!fullValidDictionary.has(clean)) return false;
  }

  var uid = String((userData && (userData.uniqueId || userData.userId || userData.id || userData.nickname)) || '').trim();
  var uname = String((userData && (userData.nickname || userData.userName || uid)) || 'Pemain').trim();
  var avatarUrl = (userData && (userData.profilePictureUrl || userData.avatarUrl || userData.avatar)) || '';
  if (!uid) return false;

  var scored = prScoreWord(clean, prState.bonusLetter);
  var before = prGetRankedPlayers();
  var oldRank = before.findIndex(function(p) { return p.id === uid; });

  var rec = prState.players[uid];
  if (!rec) {
    rec = {
      id: uid,
      name: uname,
      avatarUrl: avatarUrl,
      color: prPickColor(uid),
      total: 0,
      roundBest: {},
      lastBadge: 'BARU'
    };
    prState.players[uid] = rec;
  } else {
    rec.name = uname || rec.name;
    if (avatarUrl) rec.avatarUrl = avatarUrl;
  }

  var curBest = rec.roundBest[prState.round];
  if (curBest && scored.total <= curBest.score) {
    return false; // 1 kata terbaik per ronde: abaikan jika skor lebih rendah/sama
  }

  rec.roundBest[prState.round] = { word: clean, score: scored.total };
  prRecalcTotal(rec);

  var after = prGetRankedPlayers();
  var newRank = after.findIndex(function(p) { return p.id === uid; });
  var overtook = (oldRank === -1 && newRank < 5) || (oldRank !== -1 && newRank < oldRank);
  if (overtook) {
    rec.lastBadge = newRank === 0 ? 'NAIK #1' : ('NAIK #' + (newRank + 1));
    prState.lastOvertakeId = uid;
  } else {
    rec.lastBadge = '';
  }

  prState.lastEntry = { name: rec.name, scored: scored };

  // Flood protection: lewati animasi tile jika chat > 3 tebakan/detik
  var now = Date.now();
  var fastMode = (now - prState.lastGuessTs) < 330;
  prState.lastGuessTs = now;

  if (!fastMode && window.sounds) {
    if (overtook && typeof window.sounds.playGreenChime === 'function') {
      try { window.sounds.playGreenChime(); } catch (_) {}
    } else if (typeof window.sounds.playFlip === 'function') {
      try { window.sounds.playFlip(0); } catch (_) {}
    }
  }

  renderPointRushUI(fastMode, overtook ? uid : '');
  return true;
}

function renderPointRushUI(fastMode, overtakeId) {
  var container = document.getElementById('pointrushContainer');
  if (!container) return;

  var roundEl = document.getElementById('prRoundLabel');
  if (roundEl) roundEl.textContent = 'RONDE ' + prState.round + '/' + prState.maxRounds + ' · POINT RUSH';

  var bonusEl = document.getElementById('prBonusLetter');
  if (bonusEl) bonusEl.textContent = prState.bonusLetter;

  prUpdateTimerUI();

  // Last submitted word breakdown
  var lastUserEl = document.getElementById('prLastUser');
  var lastTotalEl = document.getElementById('prLastTotal');
  var tileRowEl = document.getElementById('prTileRow');
  if (tileRowEl) {
    if (!prState.lastEntry) {
      if (lastUserEl) lastUserEl.textContent = 'Menunggu kata 5–10 huruf...';
      if (lastTotalEl) lastTotalEl.textContent = '';
      tileRowEl.innerHTML = '<span class="pr-empty-hint">Ketik kata KBBI 5–10 huruf di chat!</span>';
    } else {
      var entry = prState.lastEntry;
      if (lastUserEl) lastUserEl.textContent = entry.name + ' mengirim "' + entry.scored.word + '"';
      if (lastTotalEl) lastTotalEl.textContent = '+' + entry.scored.total + ' POIN';
      tileRowEl.innerHTML = entry.scored.letters.map(function(it, idx) {
        var tierCls = it.isBonus ? 'pt-bonus' : (it.pt >= 8 ? 'pt-high' : (it.pt >= 4 ? 'pt-mid' : 'pt-low'));
        var animCls = fastMode ? '' : ' is-pop';
        var delayStyle = fastMode ? '' : (' style="animation-delay:' + (idx * 30) + 'ms"');
        return '<div class="pr-tile ' + tierCls + animCls + '"' + delayStyle + '>'
          + '<span>' + it.ch + '</span>'
          + '<sub>' + it.pt + '</sub>'
          + '</div>';
      }).join('');
    }
  }

  // Live-time FLIP Leaderboard
  var lbEl = document.getElementById('prLeaderboardList');
  if (!lbEl) return;

  var prevRects = {};
  lbEl.querySelectorAll('[data-pr-id]').forEach(function(el) {
    prevRects[el.getAttribute('data-pr-id')] = el.getBoundingClientRect().top;
  });

  var ranked = prGetRankedPlayers().slice(0, 6);
  if (ranked.length === 0) {
    lbEl.innerHTML = '<div class="pr-lb-empty">Belum ada skor. Jadilah #1 dengan kata bernilai tinggi!</div>';
    return;
  }

  lbEl.innerHTML = ranked.map(function(p, idx) {
    var rank = idx + 1;
    var isOver = overtakeId && p.id === overtakeId;
    var roundSummary = Object.keys(p.roundBest)
      .sort(function(a, b) { return Number(a) - Number(b); })
      .map(function(rKey) {
        var rb = p.roundBest[rKey];
        return 'R' + rKey + ': ' + rb.score + ' (' + prEscapeHtml(rb.word) + ')';
      }).join(' · ');
    var safeName = prEscapeHtml(p.name);
    var initial = prEscapeHtml((p.name || '?')[0].toUpperCase());
    var avHtml = (p.avatarUrl && /^https?:\/\//i.test(p.avatarUrl))
      ? '<img class="pr-av" src="' + prEscapeHtml(p.avatarUrl) + '" alt="' + safeName + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'" /><div class="pr-av-fallback" style="display:none;background:' + p.color + '">' + initial + '</div>'
      : '<div class="pr-av-fallback" style="background:' + p.color + '">' + initial + '</div>';
    var badgeHtml = (isOver && p.lastBadge) ? '<span class="pr-badge-up">' + prEscapeHtml(p.lastBadge) + '</span>' : '';

    return '<div class="pr-row' + (rank === 1 ? ' is-rank1' : '') + (isOver ? ' is-overtake' : '') + '" data-pr-id="' + prEscapeHtml(p.id) + '">'
      + '<div class="pr-rank">' + rank + '</div>'
      + '<div class="pr-av-wrap">' + avHtml + '</div>'
      + '<div class="pr-meta">'
        + '<div class="pr-name-line"><span class="pr-name">' + safeName + '</span>' + badgeHtml + '</div>'
        + '<div class="pr-sub">' + roundSummary + '</div>'
      + '</div>'
      + '<div class="pr-score">' + p.total + '<span>PTS</span></div>'
      + '</div>';
  }).join('');

  if (!fastMode) {
    lbEl.querySelectorAll('[data-pr-id]').forEach(function(el) {
      var id = el.getAttribute('data-pr-id');
      var oldTop = prevRects[id];
      if (oldTop === undefined) return;
      var dy = oldTop - el.getBoundingClientRect().top;
      if (Math.abs(dy) > 1) {
        el.style.transition = 'none';
        el.style.transform = 'translateY(' + dy + 'px)';
        requestAnimationFrame(function() {
          requestAnimationFrame(function() {
            el.style.transition = '';
            el.style.transform = '';
          });
        });
      }
    });
  }
}

var prHofWins = [];
try {
  var _savedPrHof = localStorage.getItem('pointrush_hof_wins');
  if (_savedPrHof) {
    var _parsedPrHof = JSON.parse(_savedPrHof);
    if (Array.isArray(_parsedPrHof)) prHofWins = _parsedPrHof;
  }
} catch (e) {}

function prSaveHof() {
  try {
    localStorage.setItem('pointrush_hof_wins', JSON.stringify(prHofWins.slice(0, 50)));
  } catch (e) {}
}

function prRecordHofWin(winner) {
  if (!winner || !winner.id) return 0;
  var existing = prHofWins.find(function(h) { return String(h.id) === String(winner.id); });
  if (existing) {
    existing.wins = (Number(existing.wins) || 0) + 1;
    existing.name = winner.name || existing.name;
    if (winner.avatarUrl) existing.avatarUrl = winner.avatarUrl;
  } else {
    prHofWins.push({
      id: String(winner.id),
      name: winner.name || 'Pemain',
      wins: 1,
      color: winner.color || '#16a34a',
      avatarUrl: winner.avatarUrl || ''
    });
  }
  prHofWins.sort(function(a, b) { return (b.wins || 0) - (a.wins || 0); });
  prSaveHof();
  return existing ? existing.wins : 1;
}

function prGetWinnerTotalWins(id) {
  var found = prHofWins.find(function(h) { return String(h.id) === String(id); });
  return found ? (Number(found.wins) || 0) : 0;
}

function handlePointRushWin(winner) {
  var totalWins = 0;
  if (winner) {
    totalWins = prRecordHofWin(winner);
    if (typeof recordWin === 'function') {
      try { recordWin(winner.id); } catch (_) {}
    }
  }
  if (window.sounds && typeof window.sounds.playWin === 'function') {
    try { window.sounds.playWin(); } catch (_) {}
  }

  var winAv = document.getElementById('winAvatar');
  var winName = document.getElementById('winName');
  var winPts = document.getElementById('winPts');
  var winWord = document.getElementById('winWord');
  var overlay = document.getElementById('winOverlay');

  if (winner) {
    if (winName) winName.textContent = winner.name;
    if (winPts) winPts.textContent = totalWins + ' MENANG';
    var bestRoundWord = Object.keys(winner.roundBest)
      .map(function(k) { return winner.roundBest[k].word; })
      .join(' · ');
    if (winWord) winWord.textContent = bestRoundWord || 'POINT RUSH';
    if (winAv && winner.avatarUrl) winAv.src = winner.avatarUrl;
  } else {
    if (winName) winName.textContent = 'Belum Ada Skor';
    if (winPts) winPts.textContent = '0 MENANG';
    if (winWord) winWord.textContent = 'RONDE SELESAI';
  }
  if (overlay) overlay.classList.add('show');
  if (typeof showLikeProgress === 'function') showLikeProgress();
}

window.initPointRushGame = initPointRushGame;
window.processPointRushGuess = processPointRushGuess;
window.renderPointRushUI = renderPointRushUI;
window.handlePointRushWin = handlePointRushWin;
window.stopPointRushTimers = stopPointRushTimers;
window.prScoreWord = prScoreWord;
window.prState = prState;
window.prHofWins = prHofWins;
window.prRecordHofWin = prRecordHofWin;
