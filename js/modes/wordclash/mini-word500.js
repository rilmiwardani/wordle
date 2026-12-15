// ============================================================================
// WORD CLASH SIDE-GAME: MINI WORD 500 (3 ROWS · 1-MIN BLIND SHUFFLE -> COLOR REVEAL)
// ============================================================================
var wcMiniW500UsedByLang = { id: [], en: [] };
try {
  var _savedMiniUsed = localStorage.getItem('wordclash_mini_w500_used_v1');
  if (_savedMiniUsed) {
    var _parsedMiniUsed = JSON.parse(_savedMiniUsed);
    if (_parsedMiniUsed && typeof _parsedMiniUsed === 'object') {
      if (Array.isArray(_parsedMiniUsed.id)) wcMiniW500UsedByLang.id = _parsedMiniUsed.id;
      if (Array.isArray(_parsedMiniUsed.en)) wcMiniW500UsedByLang.en = _parsedMiniUsed.en;
    }
  }
} catch (e) {}

var wcMiniW500Hof = [];
try {
  var _savedMiniHof = localStorage.getItem('wordclash_mini_w500_hof_v1');
  if (_savedMiniHof) {
    var _parsedMiniHof = JSON.parse(_savedMiniHof);
    if (Array.isArray(_parsedMiniHof)) {
      wcMiniW500Hof = _parsedMiniHof.filter(function(x) {
        return x && typeof x === 'object' && x.id && ((x.points > 0) || (x.wins > 0));
      }).map(function(x) {
        var pts = (typeof x.points === 'number' && !isNaN(x.points) && x.points > 0)
          ? Math.round(x.points)
          : Math.round((x.wins || 1) * 5);
        return {
          id: String(x.id),
          name: String(x.name || 'Penonton').slice(0, 18),
          avatarUrl: x.avatarUrl || '',
          color: x.color || '#b45309',
          wins: (x.wins > 0) ? x.wins : 1,
          points: pts,
          updatedAt: x.updatedAt || 0
        };
      });
    }
  }
} catch (e) {}

var wcMiniW500 = {
  lang: 'id',
  gameType: 'w500', // 'w500' | 'anagram' | 'blank'
  secret: '',
  scrambled: [],
  scrambledHint: [],
  blankBase: [],
  blankHint: [],
  blankRevealed: [],
  blankOrder: [],
  blankLastIdx: -1,
  hintRevealCount: 0,
  wordleLocked: [],
  wordleLastGuess: '',
  wordleLastFb: [],
  wordleLastUser: '',
  wordleLastHintIdx: -1,
  wordleLastGuessTs: 0,
  clues: [],         // [{ word, items: [{ val, cls }, { val, cls }, { val, cls }] }]
  triedWords: new Set(), // Clue words + already-tried wrong guesses in current puzzle
  blindRemainSec: 60,
  justRevealed: false,
  state: 'idle',     // 'idle' | 'wrong' | 'dup' | 'win_reveal' | 'win'
  lastWrongWord: '',
  lastWrongUser: '',
  lastWrongTs: 0,
  lastDupWord: '',
  lastDupUser: '',
  lastDupTs: 0,
  winInfo: null,     // { id, name, avatarUrl, color, word, wins, isTop }
  topPopTs: 0,
  tickInterval: null,
  stateTimer: null
};

function wcSaveMiniW500Used() {
  try {
    localStorage.setItem('wordclash_mini_w500_used_v1', JSON.stringify(wcMiniW500UsedByLang));
  } catch (e) {}
}

function wcSaveMiniW500Hof() {
  try {
    localStorage.setItem('wordclash_mini_w500_hof_v1', JSON.stringify(wcMiniW500Hof.slice(0, 50)));
  } catch (e) {}
}

function wcSortMiniW500Hof() {
  wcMiniW500Hof.sort(function(a, b) {
    var bp = (typeof b.points === 'number') ? b.points : ((b.wins || 0) * 5);
    var ap = (typeof a.points === 'number') ? a.points : ((a.wins || 0) * 5);
    if (bp !== ap) return bp - ap;
    return (a.updatedAt || 0) - (b.updatedAt || 0);
  });
}

function wcGetMiniW500TopPlayer() {
  if (!wcMiniW500Hof.length) return null;
  wcSortMiniW500Hof();
  return wcMiniW500Hof[0] || null;
}

function wcRecordMiniW500Win(userObj, ptsEarned) {
  var delta = (typeof ptsEarned === 'number' && ptsEarned > 0) ? Math.round(ptsEarned) : 5;
  var uid = String((userObj && (userObj.id || userObj.name)) || 'viewer').toLowerCase();
  var uname = String((userObj && userObj.name) || 'Penonton').slice(0, 18);
  var uav = (userObj && userObj.avatarUrl && /^https?:\/\//i.test(userObj.avatarUrl)) ? userObj.avatarUrl : '';
  var ucol = wcPickColorForId(uid);
  var nowTs = Date.now();
  var existing = wcMiniW500Hof.find(function(h) { return String(h.id) === uid; });
  if (existing) {
    existing.wins = (existing.wins || 0) + 1;
    existing.points = ((typeof existing.points === 'number') ? existing.points : ((existing.wins - 1) * 5)) + delta;
    existing.name = uname;
    if (uav) existing.avatarUrl = uav;
    existing.updatedAt = nowTs;
  } else {
    existing = {
      id: uid,
      name: uname,
      avatarUrl: uav,
      color: ucol,
      wins: 1,
      points: delta,
      updatedAt: nowTs
    };
    wcMiniW500Hof.push(existing);
  }
  wcSortMiniW500Hof();
  wcSaveMiniW500Hof();
  var isTop = !!(wcMiniW500Hof[0] && String(wcMiniW500Hof[0].id) === uid);
  if (isTop) wcMiniW500.topPopTs = nowTs;
  return { entry: existing, isTop: isTop, ptsEarned: delta };
}

function wcRenderMiniW500TopBadge(isEn) {
  var top = wcGetMiniW500TopPlayer();
  if (!top) {
    var emptyName = isEn ? 'Be #1!' : 'Jadilah #1!';
    return '<div class="wc-m500-top-card is-empty">'
      + '<div class="wc-m500-top-av-wrap"><span class="wc-m500-top-av-empty"><i class="fa-solid fa-crown"></i></span></div>'
      + '<div class="wc-m500-top-info">'
      +   '<span class="wc-m500-top-lbl">TOP PLAYER</span>'
      +   '<span class="wc-m500-top-name">' + emptyName + '</span>'
      + '</div>'
      + '</div>';
  }
  var fallbackUri = wcMakeFallbackAvatarDataUri(top.name, top.color || '#b45309');
  var avSrc = (top.avatarUrl && /^https?:\/\//i.test(top.avatarUrl)) ? top.avatarUrl : fallbackUri;
  var popCls = (wcMiniW500.topPopTs && (Date.now() - wcMiniW500.topPopTs) < 2600) ? ' is-pop' : '';
  var topPts = (typeof top.points === 'number') ? top.points : ((top.wins || 0) * 5);
  return '<div class="wc-m500-top-card' + popCls + '">'
    + '<div class="wc-m500-top-av-wrap">'
    +   '<i class="fa-solid fa-crown wc-m500-top-crown"></i>'
    +   '<img class="wc-m500-top-av" src="' + avSrc + '" onerror="this.src=\'' + fallbackUri + '\'" />'
    + '</div>'
    + '<div class="wc-m500-top-info">'
    +   '<span class="wc-m500-top-lbl">TOP PLAYER</span>'
    +   '<span class="wc-m500-top-name">' + wcEscapeHtml(top.name) + '</span>'
    + '</div>'
    + '<span class="wc-m500-top-score">' + topPts + ' pt</span>'
    + '</div>';
}

function wcRenderMiniW500TopMiniPill() {
  var top = wcGetMiniW500TopPlayer();
  if (!top) return '';
  var fallbackUri = wcMakeFallbackAvatarDataUri(top.name, top.color || '#b45309');
  var avSrc = (top.avatarUrl && /^https?:\/\//i.test(top.avatarUrl)) ? top.avatarUrl : fallbackUri;
  var popCls = (wcMiniW500.topPopTs && (Date.now() - wcMiniW500.topPopTs) < 2600) ? ' is-pop' : '';
  var topPts = (typeof top.points === 'number') ? top.points : ((top.wins || 0) * 5);
  return '<span class="wc-m500-top-mini' + popCls + '" title="Top Player">'
    + '<img src="' + avSrc + '" onerror="this.src=\'' + fallbackUri + '\'" />'
    + '<i class="fa-solid fa-crown"></i>'
    + '<span class="wc-m500-top-mini-name">' + wcEscapeHtml(top.name) + '</span>'
    + '<span class="wc-m500-top-mini-pts">' + topPts + ' pt</span>'
    + '</span>';
}

function wcGetMiniW500LangKey() {
  return (typeof lastLang !== 'undefined' && lastLang === 'en') ? 'en' : 'id';
}

function wcGetMiniW500Pool() {
  var pool = [];
  if (typeof allTargetWords !== 'undefined' && allTargetWords && Array.isArray(allTargetWords[5]) && allTargetWords[5].length >= 10) {
    pool = allTargetWords[5];
  } else if (typeof allValidWords !== 'undefined' && allValidWords && Array.isArray(allValidWords[5]) && allValidWords[5].length >= 10) {
    pool = allValidWords[5];
  } else if (typeof fullValidDictionary !== 'undefined' && fullValidDictionary && fullValidDictionary.size > 0) {
    fullValidDictionary.forEach(function(w) { if (w && w.length === 5 && pool.length < 1500) pool.push(w); });
  }
  return pool;
}

function wcGetMiniSidePool(lengths) {
  var pool = [];
  var seen = new Set();
  for (var li = 0; li < lengths.length; li++) {
    var len = lengths[li];
    var srcArr = null;
    if (typeof allTargetWords !== 'undefined' && allTargetWords && Array.isArray(allTargetWords[len]) && allTargetWords[len].length >= 10) {
      srcArr = allTargetWords[len];
    } else if (typeof allValidWords !== 'undefined' && allValidWords && Array.isArray(allValidWords[len]) && allValidWords[len].length >= 10) {
      srcArr = allValidWords[len];
    }
    if (srcArr) {
      for (var i = 0; i < srcArr.length; i++) {
        var w = srcArr[i];
        if (w && w.length === len && /^[A-Z]+$/.test(w) && !seen.has(w)) {
          seen.add(w);
          pool.push(w);
        }
      }
    }
  }
  if (pool.length < 10 && typeof fullValidDictionary !== 'undefined' && fullValidDictionary && fullValidDictionary.size > 0) {
    var lenSet = new Set(lengths);
    fullValidDictionary.forEach(function(w) {
      if (w && lenSet.has(w.length) && /^[A-Z]+$/.test(w) && !seen.has(w) && pool.length < 2000) {
        seen.add(w);
        pool.push(w);
      }
    });
  }
  return pool;
}

function wcScrambleWord(word, lockEnds) {
  var arr = word.split('');
  if (arr.length <= 2) return arr;
  var start = lockEnds ? 1 : 0;
  var end = lockEnds ? arr.length - 1 : arr.length;
  var sub = arr.slice(start, end);
  var origSub = sub.join('');
  for (var attempt = 0; attempt < 12; attempt++) {
    for (var i = sub.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = sub[i];
      sub[i] = sub[j];
      sub[j] = tmp;
    }
    if (sub.join('') !== origSub) break;
  }
  if (sub.join('') === origSub && sub.length >= 2) {
    var t0 = sub[0]; sub[0] = sub[sub.length - 1]; sub[sub.length - 1] = t0;
  }
  if (lockEnds) return [arr[0]].concat(sub, [arr[arr.length - 1]]);
  return sub;
}

function wcPickBlankRevealIndices(len) {
  var base = [0];
  var mids = [];
  for (var i = 1; i < len - 1; i++) mids.push(i);
  for (var k = mids.length - 1; k > 0; k--) {
    var r = Math.floor(Math.random() * (k + 1));
    var tmp = mids[k]; mids[k] = mids[r]; mids[r] = tmp;
  }
  // Reveal order: last letter first, then shuffled middle letters — 1 letter per hint step (max len - 1 open)
  var order = [];
  if (len > 1) order.push(len - 1);
  for (var m = 0; m < mids.length; m++) order.push(mids[m]);
  if (order.length >= len - 1) order = order.slice(0, Math.max(1, len - 2));
  return { base: base, hint: [0].concat(order.slice(0, 1)), order: order };
}

function wcRevealNextBlankLetter() {
  if (!wcMiniW500.secret || (wcMiniW500.gameType || 'w500') !== 'blank') return false;
  var maxOpen = Math.max(1, wcMiniW500.secret.length - 1);
  if (!Array.isArray(wcMiniW500.blankRevealed)) wcMiniW500.blankRevealed = [0];
  if (!Array.isArray(wcMiniW500.blankOrder) || wcMiniW500.blankOrder.length === 0) return false;
  if (wcMiniW500.blankRevealed.length >= maxOpen) return false;
  var nextIdx = wcMiniW500.blankOrder.shift();
  if (wcMiniW500.blankRevealed.indexOf(nextIdx) === -1) {
    wcMiniW500.blankRevealed.push(nextIdx);
  }
  wcMiniW500.blankLastIdx = nextIdx;
  wcMiniW500.hintRevealCount = (wcMiniW500.hintRevealCount || 0) + 1;
  return true;
}

function wcRevealNextWordleHintLetter() {
  if (!wcMiniW500.secret || (wcMiniW500.gameType || 'w500') !== 'wordle') return false;
  var sec = wcMiniW500.secret;
  var len = sec.length;
  if (!Array.isArray(wcMiniW500.wordleLocked) || wcMiniW500.wordleLocked.length !== len) {
    wcMiniW500.wordleLocked = [];
    for (var z = 0; z < len; z++) wcMiniW500.wordleLocked.push('');
  }
  var emptyIdxs = [];
  var lockedCnt = 0;
  for (var i = 0; i < len; i++) {
    if (wcMiniW500.wordleLocked[i]) lockedCnt++;
    else emptyIdxs.push(i);
  }
  if (lockedCnt >= Math.max(1, len - 1) || emptyIdxs.length === 0) return false;
  // Prefer index 0 first if still empty, otherwise random empty slot
  var pickIdx = (emptyIdxs.indexOf(0) !== -1)
    ? 0
    : emptyIdxs[Math.floor(Math.random() * emptyIdxs.length)];
  wcMiniW500.wordleLocked[pickIdx] = sec[pickIdx];
  wcMiniW500.wordleLastHintIdx = pickIdx;
  wcMiniW500.hintRevealCount = (wcMiniW500.hintRevealCount || 0) + 1;
  return true;
}

function wcCanRevealMoreWordleHint() {
  if (!wcMiniW500.secret || (wcMiniW500.gameType || 'w500') !== 'wordle') return false;
  var len = wcMiniW500.secret.length;
  var lockedCnt = 0;
  if (Array.isArray(wcMiniW500.wordleLocked)) {
    for (var i = 0; i < len; i++) if (wcMiniW500.wordleLocked[i]) lockedCnt++;
  }
  return lockedCnt < Math.max(1, len - 1);
}

function wcPickMiniSideGameType() {
  var cfg = wcSettings.miniSideGameMode || 'w500';
  if (cfg === 'w500' || cfg === 'anagram' || cfg === 'blank' || cfg === 'wordle') return cfg;
  var types = ['w500', 'anagram', 'blank', 'wordle'];
  var prev = wcMiniW500.gameType || '';
  var choices = types.filter(function(t) { return t !== prev; });
  return choices[Math.floor(Math.random() * choices.length)] || 'w500';
}

function wcIsMiniSideAnswerMatch(cand) {
  if (!cand || !wcMiniW500.secret || cand.length !== wcMiniW500.secret.length) return false;
  if (cand === wcMiniW500.secret) return true;
  var gType = wcMiniW500.gameType || 'w500';
  if (gType === 'w500') return false;
  if (!wcIsValidMiniW500Word(cand)) return false;
  if (gType === 'wordle') return false;
  if (gType === 'anagram') {
    var sSort = wcMiniW500.secret.split('').sort().join('');
    var cSort = cand.split('').sort().join('');
    if (sSort !== cSort) return false;
    if (wcMiniW500.blindRemainSec <= 0) {
      var lastIdx = wcMiniW500.secret.length - 1;
      return cand[0] === wcMiniW500.secret[0] && cand[lastIdx] === wcMiniW500.secret[lastIdx];
    }
    return true;
  }
  if (gType === 'blank') {
    // Only the exact secret target wins so the revealed target word always matches the winning answer
    return false;
  }
  return false;
}

function wcRenderMiniSideBoard(isRevealState, isBlind, isEn, isSlim) {
  var gType = wcMiniW500.gameType || 'w500';
  var sec = wcMiniW500.secret || '';
  var displayWord = (isRevealState && wcMiniW500.state === 'win_reveal' && wcMiniW500.winInfo && wcMiniW500.winInfo.word)
    ? wcMiniW500.winInfo.word
    : sec;
  var len = displayWord.length;
  var smCls = len >= 8 ? ' sm' : '';
  var popCls = (wcMiniW500.justRevealed && !isRevealState) ? ' reveal-pop' : '';
  var slimCls = isSlim ? ' is-slim' : '';

  if (gType === 'wordle') {
    var lenCls = len >= 8 ? ' len8' : (len === 7 ? ' len7' : '');
    var progArr = isRevealState
      ? displayWord.split('')
      : (Array.isArray(wcMiniW500.wordleLocked) && wcMiniW500.wordleLocked.length === len ? wcMiniW500.wordleLocked : []);
    var progHtml = '<div class="wc-mw-prog">';
    for (var pi = 0; pi < len; pi++) {
      var pch = progArr[pi] || '';
      var isHintPop = !isRevealState && wcMiniW500.justRevealed && pi === wcMiniW500.wordleLastHintIdx;
      progHtml += '<span class="wc-mw-prog-t' + lenCls + (pch ? ' locked' : '') + (isHintPop ? ' reveal-pop' : '') + '">' + (pch ? wcEscapeHtml(pch) : '&nbsp;') + '</span>';
    }
    progHtml += '</div>';

    var rowHtml = '<div class="wc-mw-row">';
    if (isRevealState) {
      for (var ri = 0; ri < len; ri++) {
        rowHtml += '<span class="wc-mw-tile' + lenCls + ' correct">' + wcEscapeHtml(displayWord[ri]) + '</span>';
      }
    } else if (wcMiniW500.wordleLastGuess && wcMiniW500.wordleLastGuess.length === len) {
      var fbArr = Array.isArray(wcMiniW500.wordleLastFb) ? wcMiniW500.wordleLastFb : wcMiniW500LetterColors(wcMiniW500.wordleLastGuess, sec);
      for (var gi = 0; gi < len; gi++) {
        var gCls = fbArr[gi] || 'absent';
        rowHtml += '<span class="wc-mw-tile' + lenCls + ' ' + gCls + '">' + wcEscapeHtml(wcMiniW500.wordleLastGuess[gi]) + '</span>';
      }
    } else {
      for (var ei = 0; ei < len; ei++) {
        rowHtml += '<span class="wc-mw-tile' + lenCls + ' empty">?</span>';
      }
    }
    rowHtml += '</div>';

    var metaLeft = isRevealState
      ? ('<i class="fa-solid fa-check"></i> ' + (isEn ? 'SOLVED' : 'TERJAWAB'))
      : ('<i class="fa-solid fa-lock"></i> ' + len + (isEn ? ' LETTERS' : ' HURUF'));
    var metaRight = (!isRevealState && wcMiniW500.wordleLastUser)
      ? ('<span class="wc-mw-user">' + wcEscapeHtml(wcMiniW500.wordleLastUser) + '</span>')
      : '';
    return '<div class="wc-mw-board' + slimCls + '">'
      + '<div class="wc-mw-meta"><span>' + metaLeft + '</span>' + metaRight + '</div>'
      + progHtml
      + rowHtml
      + '</div>';
  }

  if (gType === 'anagram') {
    var letters = isRevealState
      ? displayWord.split('')
      : (isBlind ? (wcMiniW500.scrambled || sec.split('')) : (wcMiniW500.scrambledHint || sec.split('')));
    var subTxt = isRevealState
      ? (isEn ? 'SOLVED' : 'TERJAWAB')
      : (isBlind
        ? (len + (isEn ? ' SCRAMBLED' : ' HURUF ACAK'))
        : (isEn ? 'ENDS LOCKED' : 'AWAL & AKHIR TERKUNCI'));
    var tilesHtml = letters.map(function(ch, idx) {
      var isEndLocked = !isBlind && (idx === 0 || idx === len - 1);
      var cls = isRevealState ? (' correct') : (isEndLocked ? (' correct' + popCls) : '');
      return '<span class="wc-sg-tile' + smCls + cls + '">' + wcEscapeHtml(ch) + '</span>';
    }).join('');
    return '<div class="wc-sg-board' + slimCls + '">'
      + '<div class="wc-sg-sub"><i class="fa-solid fa-shuffle"></i> ' + subTxt + '</div>'
      + '<div class="wc-sg-tiles">' + tilesHtml + '</div>'
      + '</div>';
  }

  // gType === 'blank'
  var visArr = isRevealState ? null : (Array.isArray(wcMiniW500.blankRevealed) && wcMiniW500.blankRevealed.length > 0 ? wcMiniW500.blankRevealed : [0]);
  var visSet = visArr ? new Set(visArr) : null;
  var openCnt = isRevealState ? len : (visArr ? visArr.length : 0);
  var subB = isRevealState
    ? (isEn ? 'SOLVED' : 'TERJAWAB')
    : (openCnt + ' / ' + len + (isEn ? ' OPEN' : ' HURUF TERBUKA'));
  var bTilesHtml = displayWord.split('').map(function(ch, idx) {
    if (isRevealState) {
      return '<span class="wc-sg-tile' + smCls + ' correct">' + wcEscapeHtml(ch) + '</span>';
    }
    if (visSet && visSet.has(idx)) {
      var isNewest = (idx === wcMiniW500.blankLastIdx);
      var hCls = ' correct' + (isNewest ? popCls : '');
      return '<span class="wc-sg-tile' + smCls + hCls + '">' + wcEscapeHtml(ch) + '</span>';
    }
    return '<span class="wc-sg-tile' + smCls + ' blank">?</span>';
  }).join('');
  return '<div class="wc-sg-board' + slimCls + '">'
    + '<div class="wc-sg-sub"><i class="fa-solid fa-spell-check"></i> ' + subB + '</div>'
    + '<div class="wc-sg-tiles">' + bTilesHtml + '</div>'
    + '</div>';
}

function wcScoreMiniW500(guess, secret) {
  var g = 0, y = 0;
  var sArr = secret.split('');
  var gArr = guess.split('');
  for (var i = 0; i < 5; i++) {
    if (gArr[i] === sArr[i]) { g++; sArr[i] = null; gArr[i] = null; }
  }
  for (var j = 0; j < 5; j++) {
    if (!gArr[j]) continue;
    var idx = sArr.indexOf(gArr[j]);
    if (idx !== -1) { y++; sArr[idx] = null; }
  }
  return { g: g, y: y, r: 5 - g - y };
}

function wcPickMiniW500Clues(secret, pool) {
  if (!pool || pool.length < 4) return [];
  var bestTriple = null;
  var bestScore = -1;
  var n = pool.length;

  for (var attempt = 0; attempt < 26; attempt++) {
    var picked = [];
    var guard = 0;
    while (picked.length < 3 && guard < 60) {
      guard++;
      var cand = pool[Math.floor(Math.random() * n)];
      if (!cand || cand.length !== 5 || cand === secret) continue;
      if (picked.indexOf(cand) !== -1) continue;
      picked.push(cand);
    }
    if (picked.length < 3) break;

    var infoRows = 0;
    var sumMatches = 0;
    var greenHits = 0;
    for (var pi = 0; pi < 3; pi++) {
      var sc = wcScoreMiniW500(picked[pi], secret);
      var m = sc.g + sc.y;
      if (m >= 2) infoRows++;
      sumMatches += m;
      if (sc.g >= 1) greenHits++;
    }
    // Prefer informative triples (not all zeros, not trivial 4-green giveaways)
    var quality = infoRows * 10 + Math.min(9, sumMatches) + (greenHits >= 1 && greenHits <= 2 ? 4 : 0);
    if (quality > bestScore) {
      bestScore = quality;
      bestTriple = picked;
      if (infoRows === 3 && sumMatches >= 6 && greenHits >= 1) break;
    }
  }
  if (!bestTriple) return [];

  // Pick ONE random column color order for the entire puzzle so every column keeps the same color across all 3 rows
  var colOrder = ['g', 'y', 'r'];
  for (var ci = colOrder.length - 1; ci > 0; ci--) {
    var cj = Math.floor(Math.random() * (ci + 1));
    var cTmp = colOrder[ci]; colOrder[ci] = colOrder[cj]; colOrder[cj] = cTmp;
  }

  return bestTriple.map(function(w) {
    var sc = wcScoreMiniW500(w, secret);
    var items = colOrder.map(function(cls) {
      return { val: sc[cls], cls: cls };
    });
    return { word: w, g: sc.g, y: sc.y, r: sc.r, items: items };
  });
}

function wcStopMiniW500Timers() {
  if (wcMiniW500.tickInterval) {
    clearInterval(wcMiniW500.tickInterval);
    wcMiniW500.tickInterval = null;
  }
  if (wcMiniW500.stateTimer) {
    clearTimeout(wcMiniW500.stateTimer);
    wcMiniW500.stateTimer = null;
  }
}

function wcStartMiniW500Ticker() {
  if (wcMiniW500.tickInterval) clearInterval(wcMiniW500.tickInterval);
  wcMiniW500.tickInterval = setInterval(function() {
    if (currentGameMode !== 'wordclash' || wcSettings.miniW500Layout === 'off') return;
    if (!wcMiniW500.secret || wcMiniW500.state === 'win' || wcMiniW500.state === 'win_reveal' || wcMiniW500.state === 'host_reveal') return;
    if (wcMiniW500.blindRemainSec > 0) {
      wcMiniW500.blindRemainSec--;
      if (wcMiniW500.blindRemainSec === 0) {
        var revStep = (typeof wcSettings.miniW500RevealSec === 'number' && !isNaN(wcSettings.miniW500RevealSec))
          ? Math.max(0, Math.min(600, Math.round(wcSettings.miniW500RevealSec)))
          : 60;
        var gT = wcMiniW500.gameType || 'w500';
        if (gT === 'blank') {
          wcRevealNextBlankLetter();
          var maxOpenNow = Math.max(1, (wcMiniW500.secret || '').length - 1);
          if (revStep > 0 && wcMiniW500.blankRevealed.length < maxOpenNow && wcMiniW500.blankOrder.length > 0) {
            wcMiniW500.blindRemainSec = revStep;
          }
        } else if (gT === 'wordle') {
          wcRevealNextWordleHintLetter();
          if (revStep > 0 && wcCanRevealMoreWordleHint()) {
            wcMiniW500.blindRemainSec = revStep;
          }
        } else {
          wcMiniW500.hintRevealCount = (wcMiniW500.hintRevealCount || 0) + 1;
        }
        wcMiniW500.justRevealed = true;
        wcRenderMiniW500Card();
        if (window.sounds && typeof window.sounds.playFlip === 'function') {
          window.sounds.playFlip(0);
        }
        setTimeout(function() { wcMiniW500.justRevealed = false; }, 450);
      } else {
        var tEl = document.getElementById('wcMiniW500TimerTxt');
        if (tEl) tEl.textContent = wcFmtMiniW500Time(wcMiniW500.blindRemainSec);
      }
    }
  }, 1000);
}

function wcFmtMiniW500Time(sec) {
  var s = Math.max(0, sec | 0);
  var m = Math.floor(s / 60);
  var r = s % 60;
  return m + ':' + (r < 10 ? '0' + r : r);
}

function wcSyncMiniW500Placement() {
  var card = document.getElementById('wcMiniW500Card');
  var cont = document.getElementById('wordclashContainer');
  if (!card || !cont) return;
  var mode = wcSettings.miniW500Layout || 'A';
  if (mode === 'off') {
    card.style.display = 'none';
    cont.classList.remove('has-mini-w500', 'has-mini-w500-c');
    wcCanvasRectFrame = 0;
    wcSyncMiniW500HostControls();
    return;
  }
  cont.classList.add('has-mini-w500');
  cont.classList.toggle('has-mini-w500-c', mode === 'C');
  card.classList.toggle('is-layout-b', mode === 'B');
  wcCanvasRectFrame = 0;

  var fuseRow = document.getElementById('wcFuseRow');
  var koBar = document.getElementById('wcKoMarqueeBar');
  if (mode === 'B' && fuseRow && fuseRow.parentNode === cont) {
    if (card.previousElementSibling !== fuseRow) {
      cont.insertBefore(card, fuseRow.nextSibling);
    }
  } else if (koBar && koBar.parentNode === cont) {
    if (card.previousElementSibling !== koBar) {
      cont.insertBefore(card, koBar.nextSibling);
    }
  }
  card.style.display = wcMiniW500.secret ? 'block' : 'none';
  wcSyncMiniW500HostControls();
}

function wcInitMiniW500Puzzle(forceNew) {
  if (typeof wcIsTeamWarActive === 'function' && wcIsTeamWarActive()) {
    wcStopMiniW500Timers();
    return;
  }
  var mode = wcSettings.miniW500Layout || 'A';
  if (mode === 'off') {
    wcStopMiniW500Timers();
    wcSyncMiniW500Placement();
    return;
  }
  var langKey = wcGetMiniW500LangKey();
  var cfgMode = wcSettings.miniSideGameMode || 'w500';
  var curTypeMatchesCfg = (cfgMode === 'mix') || (wcMiniW500.gameType === cfgMode);
  var curReady = wcMiniW500.secret && wcMiniW500.lang === langKey && curTypeMatchesCfg && (wcMiniW500.gameType !== 'w500' || wcMiniW500.clues.length === 3);
  if (!forceNew && curReady) {
    wcSyncMiniW500Placement();
    wcRenderMiniW500Card();
    if (!wcMiniW500.tickInterval) wcStartMiniW500Ticker();
    return;
  }

  var gType = wcPickMiniSideGameType();
  var pool = gType === 'w500'
    ? wcGetMiniW500Pool()
    : (gType === 'anagram'
      ? wcGetMiniSidePool([6, 7])
      : (gType === 'wordle' ? wcGetMiniSidePool([6, 7, 8]) : wcGetMiniSidePool([7, 8])));
  if (!pool || pool.length < 4) {
    gType = 'w500';
    pool = wcGetMiniW500Pool();
    if (!pool || pool.length < 4) {
      wcSyncMiniW500Placement();
      if (typeof loadWordLists === 'function') {
        var _dl = (typeof normalizeDictLang === 'function')
          ? normalizeDictLang((typeof lastLang !== 'undefined' && lastLang) ? lastLang : (localStorage.getItem('wordle_lang') || 'id'))
          : 'id';
        loadWordLists(_dl).catch(function() {});
      }
      return;
    }
  }

  var deckKey = gType === 'w500' ? langKey : (langKey + '_' + gType);
  var usedArr = wcMiniW500UsedByLang[deckKey] || [];
  var usedSet = new Set(usedArr);
  var prevSecret = wcMiniW500.secret || '';
  var available = pool.filter(function(w) { return w && !usedSet.has(w); });

  // Auto-recycle ONLY when 100% of this deck has been played
  if (available.length === 0) {
    wcMiniW500UsedByLang[deckKey] = prevSecret ? [prevSecret] : [];
    usedSet = new Set(wcMiniW500UsedByLang[deckKey]);
    available = pool.filter(function(w) { return w && !usedSet.has(w); });
    if (available.length === 0) available = pool.slice();
  }

  var chosen = available[Math.floor(Math.random() * available.length)];
  if (!wcMiniW500UsedByLang[deckKey]) wcMiniW500UsedByLang[deckKey] = [];
  wcMiniW500UsedByLang[deckKey].push(chosen);
  wcSaveMiniW500Used();

  if (wcMiniW500.stateTimer) {
    clearTimeout(wcMiniW500.stateTimer);
    wcMiniW500.stateTimer = null;
  }

  var revSec = (typeof wcSettings.miniW500RevealSec === 'number' && !isNaN(wcSettings.miniW500RevealSec))
    ? Math.max(0, Math.min(600, Math.round(wcSettings.miniW500RevealSec)))
    : 60;
  wcMiniW500.lang = langKey;
  wcMiniW500.gameType = gType;
  wcMiniW500.secret = chosen;
  wcMiniW500.hintRevealCount = 0;
  wcMiniW500.blankLastIdx = -1;
  wcMiniW500.wordleLastHintIdx = -1;
  wcMiniW500.wordleLastGuess = '';
  wcMiniW500.wordleLastFb = [];
  wcMiniW500.wordleLastUser = '';
  wcMiniW500.wordleLocked = [];
  if (gType === 'wordle') {
    wcMiniW500.clues = [];
    wcMiniW500.triedWords = new Set();
    wcMiniW500.scrambled = [];
    wcMiniW500.scrambledHint = [];
    wcMiniW500.blankBase = [];
    wcMiniW500.blankHint = [];
    wcMiniW500.blankRevealed = [];
    wcMiniW500.blankOrder = [];
    for (var wi = 0; wi < chosen.length; wi++) wcMiniW500.wordleLocked.push('');
    if (revSec === 0) {
      wcRevealNextWordleHintLetter();
    }
  } else if (gType === 'w500') {
    wcMiniW500.clues = wcPickMiniW500Clues(chosen, pool);
    wcMiniW500.triedWords = new Set(wcMiniW500.clues.map(function(c) { return c.word; }));
    wcMiniW500.scrambled = [];
    wcMiniW500.scrambledHint = [];
    wcMiniW500.blankBase = [];
    wcMiniW500.blankHint = [];
    wcMiniW500.blankRevealed = [];
    wcMiniW500.blankOrder = [];
  } else if (gType === 'anagram') {
    wcMiniW500.clues = [];
    wcMiniW500.triedWords = new Set();
    wcMiniW500.scrambled = wcScrambleWord(chosen, false);
    wcMiniW500.scrambledHint = wcScrambleWord(chosen, true);
    wcMiniW500.blankBase = [];
    wcMiniW500.blankHint = [];
    wcMiniW500.blankRevealed = [];
    wcMiniW500.blankOrder = [];
  } else {
    wcMiniW500.clues = [];
    wcMiniW500.triedWords = new Set();
    wcMiniW500.scrambled = [];
    wcMiniW500.scrambledHint = [];
    var blk = wcPickBlankRevealIndices(chosen.length);
    wcMiniW500.blankBase = blk.base;
    wcMiniW500.blankHint = blk.hint;
    wcMiniW500.blankRevealed = blk.base.slice();
    wcMiniW500.blankOrder = blk.order.slice();
    if (revSec === 0) {
      wcRevealNextBlankLetter();
    }
  }
  wcMiniW500.clueMatchedTried = [];
  wcMiniW500.blindRemainSec = revSec;
  wcMiniW500.justRevealed = false;
  wcMiniW500.state = 'idle';
  wcMiniW500.lastWrongWord = '';
  wcMiniW500.lastWrongUser = '';
  wcMiniW500.lastDupWord = '';
  wcMiniW500.lastDupUser = '';
  wcMiniW500.winInfo = null;

  wcSyncMiniW500Placement();
  wcRenderMiniW500Card();
  wcStartMiniW500Ticker();
}

function wcRefreshMiniW500ForLang() {
  if (typeof wcIsTeamWarActive === 'function' && wcIsTeamWarActive()) {
    wcStopMiniW500Timers();
    return;
  }
  var langKey = wcGetMiniW500LangKey();
  if (wcSettings.miniW500Layout === 'off') {
    wcSyncMiniW500Placement();
    return;
  }
  if (!wcMiniW500.secret || wcMiniW500.lang !== langKey || (wcMiniW500.gameType === 'w500' && wcMiniW500.clues.length < 3)) {
    wcInitMiniW500Puzzle(true);
  } else {
    wcSyncMiniW500Placement();
    wcRenderMiniW500Card();
    if (currentGameMode === 'wordclash' && !wcMiniW500.tickInterval) wcStartMiniW500Ticker();
  }
}

function wcMiniW500LetterColors(guess, secret) {
  var n = (secret && secret.length) ? secret.length : 5;
  var res = [];
  for (var z = 0; z < n; z++) res.push('absent');
  if (!guess || !secret || guess.length !== n) return res;
  var rem = {};
  for (var i = 0; i < n; i++) {
    if (guess[i] === secret[i]) {
      res[i] = 'correct';
    } else {
      rem[secret[i]] = (rem[secret[i]] || 0) + 1;
    }
  }
  for (var j = 0; j < n; j++) {
    if (res[j] === 'correct') continue;
    if (rem[guess[j]] > 0) {
      res[j] = 'present';
      rem[guess[j]]--;
    }
  }
  return res;
}

function wcRenderMiniW500ScoreChips(row) {
  var isRevealState = wcMiniW500.state === 'win_reveal' || wcMiniW500.state === 'host_reveal';
  var isBlind = wcMiniW500.blindRemainSec > 0 && !isRevealState;
  var popCls = (!isBlind && wcMiniW500.justRevealed && !isRevealState) ? ' reveal-pop' : '';
  return row.items.map(function(it) {
    if (isBlind) return '<span class="wc-m500-sc blind">' + it.val + '</span>';
    return '<span class="wc-m500-sc ' + it.cls + popCls + '">' + it.val + '</span>';
  }).join('');
}

function wcMiniW500MatchesClues(word) {
  if (!word || word.length !== 5 || !wcMiniW500.clues || wcMiniW500.clues.length === 0) return false;
  for (var i = 0; i < wcMiniW500.clues.length; i++) {
    var row = wcMiniW500.clues[i];
    var rg = row.g, ry = row.y, rr = row.r;
    if (typeof rg !== 'number' && Array.isArray(row.items)) {
      for (var k = 0; k < row.items.length; k++) {
        if (row.items[k].cls === 'g') rg = row.items[k].val;
        else if (row.items[k].cls === 'y') ry = row.items[k].val;
        else if (row.items[k].cls === 'r') rr = row.items[k].val;
      }
    }
    var sc = wcScoreMiniW500(row.word, word);
    if (sc.g !== rg || sc.y !== ry || sc.r !== rr) return false;
  }
  return true;
}

function wcRenderMiniW500TriedStrip(isEn) {
  if (wcMiniW500.state === 'win' || wcMiniW500.state === 'win_reveal' || wcMiniW500.state === 'host_reveal') return '';
  if (wcMiniW500.blindRemainSec > 0) return '';
  var list = wcMiniW500.clueMatchedTried;
  if (!Array.isArray(list) || list.length === 0) return '';
  var maxShow = 4;
  var shown = list.slice(-maxShow);
  var extra = list.length - shown.length;
  var lbl = isEn ? 'TRIED' : 'DICOBA';
  var chipsHtml = shown.map(function(w) {
    return '<span class="wc-m500-tried-chip">' + wcEscapeHtml(w) + '</span>';
  }).join('');
  var moreHtml = extra > 0 ? '<span class="wc-m500-tried-more">+' + extra + '</span>' : '';
  return '<div class="wc-m500-tried-strip">'
    + '<span class="wc-m500-tried-lbl"><i class="fa-solid fa-ban"></i> ' + lbl + '</span>'
    + '<div class="wc-m500-tried-list">' + chipsHtml + moreHtml + '</div>'
    + '</div>';
}

function wcRenderMiniW500Card() {
  var card = document.getElementById('wcMiniW500Card');
  if (!card) return;
  var mode = wcSettings.miniW500Layout || 'A';
  var gType = wcMiniW500.gameType || 'w500';
  if (mode === 'off' || !wcMiniW500.secret || (gType === 'w500' && wcMiniW500.clues.length < 3)) {
    card.style.display = 'none';
    return;
  }

  card.style.display = 'block';
  card.classList.remove('is-wrong', 'is-dup', 'is-win-reveal', 'is-host-reveal', 'is-win');
  if (wcMiniW500.state === 'wrong') {
    void card.offsetWidth;
    card.classList.add('is-wrong');
  } else if (wcMiniW500.state === 'dup') {
    card.classList.add('is-dup');
  } else if (wcMiniW500.state === 'win_reveal') {
    card.classList.add('is-win-reveal');
  } else if (wcMiniW500.state === 'host_reveal') {
    card.classList.add('is-host-reveal');
  } else if (wcMiniW500.state === 'win') {
    card.classList.add('is-win');
  }

  var isEn = wcMiniW500.lang === 'en';
  var brandTagTxt = gType === 'anagram'
    ? (isEn ? 'ANAGRAM' : 'SUSUN KATA')
    : (gType === 'blank'
      ? (isEn ? 'FILL WORD' : 'LENGKAPI KATA')
      : (gType === 'wordle' ? 'WORDLE' : 'WORD 500'));
  var secLenNow = (wcMiniW500.secret || '').length || 6;
  var ctaTxt = gType === 'anagram'
    ? (isEn ? 'Unscramble in chat' : 'Susun di komentar')
    : (gType === 'blank'
      ? (isEn ? 'Guess full word' : 'Tebak kata utuh')
      : (gType === 'wordle'
        ? (isEn ? ('Guess ' + secLenNow + ' letters') : ('Tebak ' + secLenNow + ' huruf'))
        : (isEn ? 'Guess in comments' : 'Jawab di komentar')));
  var dupShortTxt = isEn ? 'Tried' : 'Sudah';
  var dupLongTxt = isEn ? 'Already tried' : 'Sudah dicoba';
  var revealNoteTxt = gType === 'w500' ? (isEn ? 'Letter Reveal' : 'Warna Huruf') : (isEn ? 'Answer Reveal' : 'Jawaban');
  var isWinReveal = wcMiniW500.state === 'win_reveal' && !!wcMiniW500.winInfo;
  var isHostReveal = wcMiniW500.state === 'host_reveal';
  var showWordleLetters = isWinReveal || isHostReveal;
  var isFirstBlind = (wcMiniW500.hintRevealCount || 0) === 0 && wcMiniW500.blindRemainSec > 0;
  var hasNextBlankTimer = (gType === 'blank' || gType === 'wordle') && wcMiniW500.blindRemainSec > 0 && !isFirstBlind;
  var lockBadge = (!showWordleLetters && isFirstBlind)
    ? '<span class="wc-m500-lock-timer"><i class="fa-solid fa-lock"></i> <span id="wcMiniW500TimerTxt">' + wcFmtMiniW500Time(wcMiniW500.blindRemainSec) + '</span><span class="wc-m500-lock-pts">+10</span></span>'
    : (!showWordleLetters && hasNextBlankTimer)
      ? '<span class="wc-m500-lock-timer"><i class="fa-solid fa-hourglass-half"></i> <span id="wcMiniW500TimerTxt">' + wcFmtMiniW500Time(wcMiniW500.blindRemainSec) + '</span><span class="wc-m500-pts-pill">+5</span></span>'
      : (!showWordleLetters ? '<span class="wc-m500-pts-pill">+5</span>' : '');

  if (wcMiniW500.state === 'win' && wcMiniW500.winInfo) {
    var wi = wcMiniW500.winInfo;
    var fallbackWinAv = wcMakeFallbackAvatarDataUri(wi.name, wi.color || '#0284c7');
    var avSrc = (wi.avatarUrl && /^https?:\/\//i.test(wi.avatarUrl))
      ? wi.avatarUrl
      : fallbackWinAv;
    var slimCls = mode === 'B' ? ' is-slim' : '';
    var tiles = wi.word.split('').map(function(ch) {
      return '<span class="wc-m500-win-t">' + wcEscapeHtml(ch) + '</span>';
    }).join('');
    var deltaPts = (typeof wi.ptsEarned === 'number' && wi.ptsEarned > 0) ? wi.ptsEarned : 5;
    var totalPts = (typeof wi.points === 'number' && wi.points > 0) ? wi.points : deltaPts;
    var winDeltaHtml = '<span class="wc-m500-win-delta' + (wi.wasBlind ? ' is-blind' : '') + '">+' + deltaPts + '</span>';
    var winCntHtml = '<span class="wc-m500-win-cnt">' + (wi.isTop ? '<i class="fa-solid fa-crown"></i> ' : '') + totalPts + ' pt</span>';
    card.innerHTML = '<div class="wc-m500-win' + slimCls + '">'
      + '<img class="wc-m500-win-av" src="' + avSrc + '" onerror="this.src=\'' + fallbackWinAv + '\'" />'
      + '<div class="wc-m500-win-body">'
      +   '<div class="wc-m500-win-head"><div class="wc-m500-win-name">' + wcEscapeHtml(wi.name) + '</div>' + winDeltaHtml + winCntHtml + '</div>'
      +   '<div class="wc-m500-win-tiles">' + tiles + '</div>'
      + '</div>'
      + '</div>';
    wcSyncMiniW500HostControls();
    return;
  }

  // Shared top-right status badge for Layout B & C
  var topRight = (wcMiniW500.blindRemainSec > 0 && !showWordleLetters)
    ? lockBadge
    : (lockBadge + ' <span class="wc-m500-cta">' + ctaTxt + '</span>');
  if (isWinReveal) {
    topRight = '<span class="wc-m500-ok-tag"><i class="fa-solid fa-trophy"></i> ' + wcEscapeHtml(wcMiniW500.winInfo.word) + ' · ' + wcEscapeHtml(wcMiniW500.winInfo.name) + '</span>';
  } else if (isHostReveal) {
    topRight = '<span class="wc-m500-host-ans"><i class="fa-solid fa-lightbulb"></i> ' + (isEn ? 'Answer: ' : 'Jawaban: ') + wcEscapeHtml(wcMiniW500.secret) + '</span>';
  } else if (wcMiniW500.state === 'wrong' && wcMiniW500.lastWrongWord) {
    var wrongUserSuffix = wcMiniW500.lastWrongUser ? (' · ' + wcEscapeHtml(wcMiniW500.lastWrongUser)) : '';
    topRight = '<span class="wc-m500-wrong-tag"><i class="fa-solid fa-xmark"></i> ' + wcEscapeHtml(wcMiniW500.lastWrongWord) + wrongUserSuffix + '</span>';
  } else if (wcMiniW500.state === 'dup' && wcMiniW500.lastDupWord) {
    topRight = '<span class="wc-m500-dup-tag"><i class="fa-solid fa-rotate-left"></i> ' + wcEscapeHtml(wcMiniW500.lastDupWord) + ' · ' + dupLongTxt + '</span>';
  }

  var topMiniPill = wcRenderMiniW500TopMiniPill();
  var triedStripHtml = gType === 'w500' ? wcRenderMiniW500TriedStrip(isEn) : '';
  var isBlindNow = wcMiniW500.blindRemainSec > 0 && !showWordleLetters;
  if (mode === 'B') {
    var bodyB = gType === 'w500'
      ? ('<div class="wc-m500-hwrap">'
        + wcMiniW500.clues.map(function(row) {
            var fb = showWordleLetters ? wcMiniW500LetterColors(row.word, wcMiniW500.secret) : null;
            var wordHtml = fb
              ? row.word.split('').map(function(ch, cIdx) {
                  return '<span class="wc-m500-hch ' + fb[cIdx] + '">' + wcEscapeHtml(ch) + '</span>';
                }).join('')
              : wcEscapeHtml(row.word);
            return '<div class="wc-m500-hcol">'
              + '<div class="wc-m500-hword">' + wordHtml + '</div>'
              + '<div class="wc-m500-hscores">' + wcRenderMiniW500ScoreChips(row) + '</div>'
              + '</div>';
          }).join('')
        + '</div>')
      : wcRenderMiniSideBoard(showWordleLetters, isBlindNow, isEn, true);
    card.innerHTML = '<div class="wc-m500-slim-top">'
      + '<span class="wc-m500-brand-row" style="width:auto;"><span class="wc-m500-brand-tag" style="font-size:9.5px;">' + brandTagTxt + '</span>' + topMiniPill + '</span>'
      + topRight
      + '</div>'
      + bodyB
      + triedStripHtml;
    wcSyncMiniW500HostControls();
    return;
  }

  var rowsHtml = gType === 'w500'
    ? ('<div class="wc-m500-rows">' + wcMiniW500.clues.map(function(row) {
        var fb = showWordleLetters ? wcMiniW500LetterColors(row.word, wcMiniW500.secret) : null;
        return '<div class="wc-m500-row">'
          + '<div class="wc-m500-letters">' + row.word.split('').map(function(ch, cIdx) {
              var clrCls = fb ? (' ' + fb[cIdx]) : '';
              return '<span class="wc-m500-tile' + clrCls + '">' + wcEscapeHtml(ch) + '</span>';
            }).join('') + '</div>'
          + '<div class="wc-m500-scores">' + wcRenderMiniW500ScoreChips(row) + '</div>'
          + '</div>';
      }).join('') + '</div>')
    : wcRenderMiniSideBoard(showWordleLetters, isBlindNow, isEn, false);

  if (mode === 'C') {
    card.innerHTML = '<div class="wc-m500-pure">'
      + '<div class="wc-m500-pure-top"><span class="wc-m500-brand-row" style="width:auto;"><span class="wc-m500-brand-tag" style="font-size:9.5px;">' + brandTagTxt + '</span>' + topMiniPill + '</span>' + topRight + '</div>'
      + rowsHtml
      + triedStripHtml
      + '</div>';
    wcSyncMiniW500HostControls();
    return;
  }

  // Layout A: 2-Column Minimalist (Brand + Top Player + Status Left, Letter Board Right, +0px height)
  var topBadgeHtml = wcRenderMiniW500TopBadge(isEn);
  var brandRowHtml = '';
  var statusLineHtml = '';
  if (isWinReveal) {
    var revPts = (wcMiniW500.winInfo && wcMiniW500.winInfo.ptsEarned) ? wcMiniW500.winInfo.ptsEarned : 5;
    var revBlindCls = (wcMiniW500.winInfo && wcMiniW500.winInfo.wasBlind) ? ' is-blind' : '';
    brandRowHtml = '<div class="wc-m500-brand-row"><span class="wc-m500-sub-note"><i class="fa-solid fa-check"></i> ' + revealNoteTxt + '</span><span class="wc-m500-earned-tag' + revBlindCls + '">+' + revPts + '</span></div>';
    statusLineHtml = '<span class="wc-m500-ok-tag"><i class="fa-solid fa-trophy"></i> ' + wcEscapeHtml(wcMiniW500.winInfo.word) + ' · ' + wcEscapeHtml(wcMiniW500.winInfo.name) + '</span>';
  } else if (isHostReveal) {
    brandRowHtml = '<div class="wc-m500-brand-row"><span class="wc-m500-sub-note is-host"><i class="fa-solid fa-lightbulb"></i> ' + (isEn ? 'Answer' : 'Jawaban') + '</span></div>';
    statusLineHtml = '<span class="wc-m500-host-ans">' + wcEscapeHtml(wcMiniW500.secret) + '</span>';
  } else if (wcMiniW500.state === 'wrong' && wcMiniW500.lastWrongWord) {
    brandRowHtml = '<div class="wc-m500-brand-row"><span class="wc-m500-brand-tag">' + brandTagTxt + '</span>' + lockBadge + '</div>';
    statusLineHtml = '<span class="wc-m500-wrong-tag"><i class="fa-solid fa-xmark"></i> ' + wcEscapeHtml(wcMiniW500.lastWrongWord) + (wcMiniW500.lastWrongUser ? ' · ' + wcEscapeHtml(wcMiniW500.lastWrongUser) : '') + '</span>';
  } else if (wcMiniW500.state === 'dup' && wcMiniW500.lastDupWord) {
    brandRowHtml = '<div class="wc-m500-brand-row"><span class="wc-m500-brand-tag">' + brandTagTxt + '</span>' + lockBadge + '</div>';
    statusLineHtml = '<span class="wc-m500-dup-tag"><i class="fa-solid fa-rotate-left"></i> ' + wcEscapeHtml(wcMiniW500.lastDupWord) + ' · ' + dupShortTxt + (wcMiniW500.lastDupUser ? ' · ' + wcEscapeHtml(wcMiniW500.lastDupUser) : '') + '</span>';
  } else {
    brandRowHtml = '<div class="wc-m500-brand-row"><span class="wc-m500-brand-tag">' + brandTagTxt + '</span>' + lockBadge + '</div>';
    statusLineHtml = '<span class="wc-m500-cta">' + ctaTxt + '</span>';
  }
  var asideInner = brandRowHtml + topBadgeHtml + statusLineHtml;
  card.innerHTML = '<div class="wc-m500-split"><div class="wc-m500-aside">' + asideInner + '</div>' + rowsHtml + '</div>' + triedStripHtml;
  wcSyncMiniW500HostControls();
}

function wcExtractMiniW500Word(trimmed) {
  if (!trimmed) return '';
  var expectedLen = (wcMiniW500.secret && wcMiniW500.secret.length >= 4) ? wcMiniW500.secret.length : 5;
  var tokens = trimmed.split(/\s+/);
  var joined = trimmed.toUpperCase().replace(/[^A-Z]/g, '');
  var cand = '';
  if (tokens.length === 1) {
    cand = joined;
  } else if (tokens.length === expectedLen && tokens.every(function(tk) { return tk.replace(/[^a-zA-Z]/g, '').length === 1; })) {
    cand = joined;
  } else if (tokens.length >= 2 && tokens.length <= 3 && joined.length === expectedLen && (joined === wcMiniW500.secret || wcIsValidMiniW500Word(joined))) {
    cand = joined;
  } else {
    return '';
  }
  if (cand.length !== expectedLen) return '';
  if (typeof isBadWordsFilterOn !== 'undefined' && isBadWordsFilterOn && typeof STOPWORDS !== 'undefined' && Array.isArray(STOPWORDS)) {
    for (var bi = 0; bi < STOPWORDS.length; bi++) {
      if (cand === STOPWORDS[bi]) return '';
    }
  }
  return cand;
}

function wcIsValidMiniW500Word(word) {
  var expectedLen = (wcMiniW500.secret && wcMiniW500.secret.length >= 4) ? wcMiniW500.secret.length : 5;
  if (!word || word.length !== expectedLen) return false;
  if (typeof allValidWordsSets !== 'undefined' && allValidWordsSets && allValidWordsSets[expectedLen] && allValidWordsSets[expectedLen].has(word)) return true;
  if (typeof fullValidDictionary !== 'undefined' && fullValidDictionary && fullValidDictionary.has(word)) return true;
  return false;
}

function wcHandleMiniW500Win(word, userObj) {
  if (wcMiniW500.state === 'win' || wcMiniW500.state === 'win_reveal' || wcMiniW500.state === 'host_reveal') return;
  if (wcMiniW500.stateTimer) clearTimeout(wcMiniW500.stateTimer);
  var wasBlind = (wcMiniW500.hintRevealCount || 0) === 0 && wcMiniW500.blindRemainSec > 0;
  var ptsEarned = wasBlind ? 10 : 5;
  wcMiniW500.blindRemainSec = 0;
  wcMiniW500.justRevealed = false;
  var winRec = wcRecordMiniW500Win(userObj, ptsEarned);
  wcMiniW500.state = 'win_reveal';
  wcMiniW500.winInfo = {
    id: winRec.entry.id,
    name: winRec.entry.name,
    avatarUrl: winRec.entry.avatarUrl || '',
    color: winRec.entry.color || wcPickColorForId((userObj && (userObj.id || userObj.name)) || 'w500'),
    word: word,
    wins: winRec.entry.wins,
    points: winRec.entry.points,
    ptsEarned: ptsEarned,
    wasBlind: wasBlind,
    isTop: winRec.isTop
  };
  wcRenderMiniW500Card();
  if (window.sounds && typeof window.sounds.playRowSolved === 'function') {
    window.sounds.playRowSolved();
  } else if (window.sounds && typeof window.sounds.playGreenChime === 'function') {
    window.sounds.playGreenChime();
  }
  // Stage 1 (1.8s): Instant Wordle letter colors + true clue colors on board -> Stage 2 (2.2s): Winner banner
  wcMiniW500.stateTimer = setTimeout(function() {
    wcMiniW500.state = 'win';
    wcRenderMiniW500Card();
    wcMiniW500.stateTimer = setTimeout(function() {
      wcMiniW500.stateTimer = null;
      wcInitMiniW500Puzzle(true);
    }, 2200);
  }, 1800);
}

function wcHandleMiniW500Wrong(word, userObj) {
  if (wcMiniW500.state === 'win' || wcMiniW500.state === 'win_reveal' || wcMiniW500.state === 'host_reveal') return;
  var nowMs = Date.now();
  if (nowMs - wcMiniW500.lastWrongTs < 650) return;
  wcMiniW500.lastWrongTs = nowMs;
  wcMiniW500.state = 'wrong';
  wcMiniW500.lastWrongWord = word;
  wcMiniW500.lastWrongUser = String((userObj && userObj.name) || '').slice(0, 16);
  wcRenderMiniW500Card();
  if (wcMiniW500.stateTimer) clearTimeout(wcMiniW500.stateTimer);
  wcMiniW500.stateTimer = setTimeout(function() {
    wcMiniW500.stateTimer = null;
    if (wcMiniW500.state === 'wrong') {
      wcMiniW500.state = 'idle';
      wcMiniW500.lastWrongWord = '';
      wcMiniW500.lastWrongUser = '';
      wcRenderMiniW500Card();
    }
  }, 1300);
}

function wcHandleMiniWordleGuess(word, userObj) {
  if (wcMiniW500.state === 'win' || wcMiniW500.state === 'win_reveal' || wcMiniW500.state === 'host_reveal') return;
  var nowMs = Date.now();
  if (nowMs - (wcMiniW500.wordleLastGuessTs || 0) < 350) return;
  wcMiniW500.wordleLastGuessTs = nowMs;
  if (wcMiniW500.stateTimer) {
    clearTimeout(wcMiniW500.stateTimer);
    wcMiniW500.stateTimer = null;
  }
  var sec = wcMiniW500.secret || '';
  var fb = wcMiniW500LetterColors(word, sec);
  var gotNewGreen = false;
  if (!Array.isArray(wcMiniW500.wordleLocked) || wcMiniW500.wordleLocked.length !== sec.length) {
    wcMiniW500.wordleLocked = [];
    for (var z = 0; z < sec.length; z++) wcMiniW500.wordleLocked.push('');
  }
  for (var i = 0; i < sec.length; i++) {
    if (fb[i] === 'correct' && !wcMiniW500.wordleLocked[i]) {
      wcMiniW500.wordleLocked[i] = sec[i];
      gotNewGreen = true;
    }
  }
  wcMiniW500.state = 'idle';
  wcMiniW500.wordleLastGuess = word;
  wcMiniW500.wordleLastFb = fb;
  wcMiniW500.wordleLastUser = String((userObj && userObj.name) || '').slice(0, 14);
  wcRenderMiniW500Card();
  if (window.sounds) {
    if (gotNewGreen && typeof window.sounds.playGreenChime === 'function') window.sounds.playGreenChime();
    else if (typeof window.sounds.playFlip === 'function') window.sounds.playFlip(0);
  }
}

function wcHandleMiniW500Dup(word, userObj) {
  if (wcMiniW500.state === 'win' || wcMiniW500.state === 'win_reveal' || wcMiniW500.state === 'host_reveal') return;
  var nowMs = Date.now();
  if (nowMs - wcMiniW500.lastDupTs < 650) return;
  wcMiniW500.lastDupTs = nowMs;
  wcMiniW500.state = 'dup';
  wcMiniW500.lastDupWord = word;
  wcMiniW500.lastDupUser = String((userObj && userObj.name) || '').slice(0, 16);
  wcRenderMiniW500Card();
  if (wcMiniW500.stateTimer) clearTimeout(wcMiniW500.stateTimer);
  wcMiniW500.stateTimer = setTimeout(function() {
    wcMiniW500.stateTimer = null;
    if (wcMiniW500.state === 'dup') {
      wcMiniW500.state = 'idle';
      wcMiniW500.lastDupWord = '';
      wcMiniW500.lastDupUser = '';
      wcRenderMiniW500Card();
    }
  }, 1100);
}

function wcTryHandleMiniW500Comment(trimmed, userId, displayName, avatarUrl, allowWrongShake) {
  if (wcSettings.miniW500Layout === 'off') return false;
  if (!wcMiniW500.secret || wcMiniW500.state === 'win' || wcMiniW500.state === 'win_reveal' || wcMiniW500.state === 'host_reveal') return false;
  var cand = wcExtractMiniW500Word(trimmed);
  if (!cand) return false;
  var userObj = { id: userId, name: displayName, avatarUrl: avatarUrl };
  if (wcIsMiniSideAnswerMatch(cand)) {
    wcHandleMiniW500Win(cand, userObj);
    return true;
  }
  if (allowWrongShake) {
    if (wcMiniW500.triedWords && wcMiniW500.triedWords.has(cand)) {
      wcHandleMiniW500Dup(cand, userObj);
      return true;
    }
    if (wcIsValidMiniW500Word(cand)) {
      if (wcMiniW500.triedWords) wcMiniW500.triedWords.add(cand);
      var curGType = wcMiniW500.gameType || 'w500';
      if (curGType === 'wordle') {
        wcHandleMiniWordleGuess(cand, userObj);
        return true;
      }
      if (curGType === 'w500' && wcMiniW500MatchesClues(cand)) {
        if (!Array.isArray(wcMiniW500.clueMatchedTried)) wcMiniW500.clueMatchedTried = [];
        if (wcMiniW500.clueMatchedTried.indexOf(cand) === -1) {
          wcMiniW500.clueMatchedTried.push(cand);
          if (wcMiniW500.clueMatchedTried.length > 24) wcMiniW500.clueMatchedTried.shift();
        }
      }
      wcHandleMiniW500Wrong(cand, userObj);
      return true;
    }
  }
  return false;
}

function wcSyncMiniW500HostControls() {
  if (typeof document === 'undefined') return;
  var active = (wcSettings.miniW500Layout || 'A') !== 'off';
  var locked = !wcMiniW500.secret || wcMiniW500.state === 'win' || wcMiniW500.state === 'win_reveal' || wcMiniW500.state === 'host_reveal';
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('.wc-qbtn-m500').forEach(function(btn) {
      btn.style.display = active ? '' : 'none';
    });
  }
  var clrBtn = document.getElementById('wcQuickW500ColorsBtn');
  var canRevealMoreBlank = (wcMiniW500.gameType === 'blank') && Array.isArray(wcMiniW500.blankOrder) && wcMiniW500.blankOrder.length > 0 && Array.isArray(wcMiniW500.blankRevealed) && wcMiniW500.blankRevealed.length < Math.max(1, (wcMiniW500.secret || '').length - 1);
  var canRevealMoreWordle = (wcMiniW500.gameType === 'wordle') && wcCanRevealMoreWordleHint();
  if (clrBtn) {
    clrBtn.disabled = !active || locked || (wcMiniW500.gameType === 'blank'
      ? !canRevealMoreBlank
      : (wcMiniW500.gameType === 'wordle' ? !canRevealMoreWordle : wcMiniW500.blindRemainSec <= 0));
  }
  var revBtn = document.getElementById('wcQuickW500RevealBtn');
  if (revBtn) revBtn.disabled = !active || locked;
  var nxtBtn = document.getElementById('wcQuickW500NextBtn');
  if (nxtBtn) nxtBtn.disabled = !active;
}

function wcMiniW500RevealColorsNow(e) {
  if (e) e.stopPropagation();
  if ((wcSettings.miniW500Layout || 'A') === 'off' || !wcMiniW500.secret) return;
  if (wcMiniW500.state === 'win' || wcMiniW500.state === 'win_reveal' || wcMiniW500.state === 'host_reveal') return;
  if ((wcMiniW500.gameType || 'w500') === 'wordle') {
    if (!wcRevealNextWordleHintLetter()) return;
    var revStepW = (typeof wcSettings.miniW500RevealSec === 'number' && !isNaN(wcSettings.miniW500RevealSec))
      ? Math.max(0, Math.min(600, Math.round(wcSettings.miniW500RevealSec)))
      : 60;
    wcMiniW500.blindRemainSec = (revStepW > 0 && wcCanRevealMoreWordleHint()) ? revStepW : 0;
    wcMiniW500.justRevealed = true;
    wcRenderMiniW500Card();
    if (window.sounds && typeof window.sounds.playFlip === 'function') {
      window.sounds.playFlip(0);
    }
    setTimeout(function() { wcMiniW500.justRevealed = false; }, 450);
    if (typeof showToast === 'function') {
      showToast('1 huruf hint Wordle dibuka!', 1400);
    }
    return;
  }
  if ((wcMiniW500.gameType || 'w500') === 'blank') {
    if (!wcRevealNextBlankLetter()) return;
    var revStepB = (typeof wcSettings.miniW500RevealSec === 'number' && !isNaN(wcSettings.miniW500RevealSec))
      ? Math.max(0, Math.min(600, Math.round(wcSettings.miniW500RevealSec)))
      : 60;
    var maxOpenB = Math.max(1, wcMiniW500.secret.length - 1);
    wcMiniW500.blindRemainSec = (revStepB > 0 && wcMiniW500.blankRevealed.length < maxOpenB && wcMiniW500.blankOrder.length > 0) ? revStepB : 0;
    wcMiniW500.justRevealed = true;
    wcRenderMiniW500Card();
    if (window.sounds && typeof window.sounds.playFlip === 'function') {
      window.sounds.playFlip(0);
    }
    setTimeout(function() { wcMiniW500.justRevealed = false; }, 450);
    if (typeof showToast === 'function') {
      showToast('1 huruf hint dibuka!', 1400);
    }
    return;
  }
  if (wcMiniW500.blindRemainSec <= 0) return;
  wcMiniW500.blindRemainSec = 0;
  wcMiniW500.hintRevealCount = (wcMiniW500.hintRevealCount || 0) + 1;
  wcMiniW500.justRevealed = true;
  wcRenderMiniW500Card();
  if (window.sounds && typeof window.sounds.playFlip === 'function') {
    window.sounds.playFlip(0);
  }
  setTimeout(function() { wcMiniW500.justRevealed = false; }, 450);
  if (typeof showToast === 'function') {
    showToast((wcMiniW500.gameType === 'anagram') ? 'Hint ujung huruf dibuka!' : 'Warna clue Word 500 dibuka!', 1500);
  }
}

function wcMiniW500RevealAnswer(e) {
  if (e) e.stopPropagation();
  if ((wcSettings.miniW500Layout || 'A') === 'off' || !wcMiniW500.secret) return;
  if (wcMiniW500.state === 'win' || wcMiniW500.state === 'win_reveal' || wcMiniW500.state === 'host_reveal') return;
  if (wcMiniW500.stateTimer) clearTimeout(wcMiniW500.stateTimer);
  wcMiniW500.blindRemainSec = 0;
  wcMiniW500.justRevealed = false;
  wcMiniW500.state = 'host_reveal';
  wcRenderMiniW500Card();
  if (window.sounds && typeof window.sounds.playFlip === 'function') {
    window.sounds.playFlip(0);
  }
  if (typeof showToast === 'function') {
    showToast('Jawaban Word 500: ' + wcMiniW500.secret, 2200);
  }
  wcMiniW500.stateTimer = setTimeout(function() {
    wcMiniW500.stateTimer = null;
    wcInitMiniW500Puzzle(true);
  }, 2500);
}

function wcMiniW500NextPuzzle(e) {
  if (e) e.stopPropagation();
  if ((wcSettings.miniW500Layout || 'A') === 'off') return;
  wcInitMiniW500Puzzle(true);
  if (typeof showToast === 'function') {
    showToast('Soal Word 500 diganti', 1400);
  }
}

