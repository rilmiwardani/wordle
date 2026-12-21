// ============================================================================
// WORD CLASH — MODE TEAM WAR (3 PERISAI HP · MERAH VS BIRU + MLBB VICTORY)
// ============================================================================

var wcTw = {
  phase: 'idle',
  maxHp: 3,
  redHp: 3,
  blueHp: 3,
  round: 1,
  timeLeft: 25.0,
  maxTime: 25.0,
  timerStarted: false,
  lagRemain: 0,
  lagMax: 3.0,
  rollingDuration: 3.5,
  rollingElapsed: 0,
  rollingTickIdx: 0,
  rollingTickAccum: 0,
  rollingMaxTicks: 15,
  rollingTickStep: 0.105,
  rollingLockedBeat: false,
  rollingPendingRule: null,
  rollingPool: [],
  rollingIsReroll: false,
  redRoundScore: 0,
  blueRoundScore: 0,
  redPlayers: [],
  bluePlayers: [],
  playerTeamMap: {},
  usedWords: new Set(),
  nextAutoTeam: 'red',
  rule: null,
  frontier: 0.5,
  targetFrontier: 0.5,
  shakeAmt: 0,
  bolts: [],
  sparks: [],
  floatTexts: [],
  shockwaves: [],
  ripples: [],
  bubbles: [],
  shieldShatter: null,
  roundTransitionLock: false,
  pendingTimer: null,
  botTimer: null,
  botPoolWords: [],
  winFxActive: false,
  winFxTime: 0,
  winFxWave2Done: false,
  winConfetti: [],
  winMotes: [],
  winAccent: '#fe2c55',
  winCdTimer: null,
  winCdSec: 7,
  winCdTotal: 7,
  winStageTimers: [],
  winCountRaf: 0,
  lastLongestWord: '-'
};

var WC_TW_CONTRIB_LABELS = {
  free: 'BEBAS (COOLDOWN 2.5D)',
  max3: 'MAKS. 3 KATA / PEMAIN',
  one: '1 KATA / PEMAIN / RONDE'
};

function wcIsTeamWarActive() {
  return wcSettings && wcSettings.battleFormat === 'teamwar';
}

function wcGetTeamWarContribMode() {
  var m = wcSettings && wcSettings.teamWarContrib;
  return (m === 'max3' || m === 'one') ? m : 'free';
}

function wcGetTeamWarMaxShields() {
  var s = parseInt(wcSettings && wcSettings.teamWarShields, 10);
  return s === 5 ? 5 : 3;
}

function wcGetTeamWarDurationSec() {
  var d = parseInt(wcSettings && wcSettings.teamWarDuration, 10);
  if (isNaN(d)) return 25;
  return Math.max(10, Math.min(60, d));
}

function wcTwRenderShieldIcons() {
  var maxS = wcTw.maxHp || wcGetTeamWarMaxShields();
  var rows = [document.getElementById('wcTwRedHpRow'), document.getElementById('wcTwBlueHpRow')];
  var hps = [wcTw.redHp, wcTw.blueHp];
  for (var ri = 0; ri < 2; ri++) {
    var rowEl = rows[ri];
    if (!rowEl) continue;
    rowEl.classList.toggle('is-5-shields', maxS >= 5);
    var existing = rowEl.querySelectorAll ? rowEl.querySelectorAll('.wc-tw-hp-icon') : [];
    if (!existing || existing.length !== maxS) {
      var htmlIcons = '';
      for (var k = 0; k < maxS; k++) {
        htmlIcons += '<i class="fa-solid fa-shield-heart wc-tw-hp-icon' + (k >= hps[ri] ? ' lost' : '') + '"></i>';
      }
      rowEl.innerHTML = htmlIcons;
    } else {
      existing.forEach(function(ic, idx) { ic.classList.toggle('lost', idx >= hps[ri]); });
    }
  }
}

function wcTwClearTimers() {
  if (wcTw.pendingTimer) {
    clearTimeout(wcTw.pendingTimer);
    wcTw.pendingTimer = null;
  }
  if (wcTw.winCdTimer) {
    clearInterval(wcTw.winCdTimer);
    wcTw.winCdTimer = null;
  }
}

function wcTwClearBotTimer() {
  if (wcTw.botTimer) {
    clearTimeout(wcTw.botTimer);
    wcTw.botTimer = null;
  }
}

function wcTwClearWinStage() {
  if (wcTw.winStageTimers) {
    for (var i = 0; i < wcTw.winStageTimers.length; i++) clearTimeout(wcTw.winStageTimers[i]);
  }
  wcTw.winStageTimers = [];
  if (wcTw.winCountRaf) {
    cancelAnimationFrame(wcTw.winCountRaf);
    wcTw.winCountRaf = 0;
  }
}

function wcTwStopWinFx() {
  wcTwClearWinStage();
  wcTw.winFxActive = false;
  if (wcTw.winCdTimer) {
    clearInterval(wcTw.winCdTimer);
    wcTw.winCdTimer = null;
  }
  var fxc = document.getElementById('wcTwWinFxCanvas');
  if (fxc) {
    var fctx = fxc.getContext('2d');
    if (fctx) {
      fctx.setTransform(1, 0, 0, 1, 0, 0);
      fctx.clearRect(0, 0, fxc.width, fxc.height);
    }
  }
  var ov = document.getElementById('wcTwWinOverlay');
  if (ov) ov.classList.remove('show');
}

function wcTwStopAll() {
  wcTwClearTimers();
  wcTwClearBotTimer();
  wcTwStopWinFx();
  wcTw.phase = 'idle';
  wcTw.roundTransitionLock = false;
  wcTw.timerStarted = false;
  wcTw.lagRemain = 0;
  wcTw.rollingElapsed = 0;
  wcTw.rollingLockedBeat = false;
  wcTw.rollingPendingRule = null;
  wcTw.rollingPool = [];
  wcTw.shieldShatter = null;
  wcTw.bolts = [];
  wcTw.sparks = [];
  wcTw.floatTexts = [];
  wcTw.shockwaves = [];
  wcTw.ripples = [];
}

function wcTwAttachRealPhoto(pl, url) {
  if (!pl || !url || typeof Image === 'undefined') return;
  var u = String(url).trim();
  if (isUnsupportedAvatarUrl(u)) return;
  if (!/^https?:/i.test(u) && (!/^data:image/i.test(u) || /svg/i.test(u.slice(0, 24)))) return;
  pl.avatarUrl = u;
  var img = new Image();
  img.referrerPolicy = 'no-referrer';
  img.crossOrigin = 'anonymous';
  var triedProxy = false;
  img.onload = function() {
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      pl.photoImg = img;
      pl.photoLoaded = true;
    }
  };
  img.onerror = function() {
    if (!triedProxy && /^https?:/i.test(u) && typeof buildAvatarProxyUrl === 'function') {
      triedProxy = true;
      var proxied = buildAvatarProxyUrl(u);
      if (proxied) {
        img.src = proxied;
        return;
      }
    }
    pl.photoLoaded = false;
  };
  img.src = u;
}

function wcTwSpawnPointForTeam(team, idx) {
  var CX = 180, CY = 180, R = 160;
  var fx = CX - R + wcTw.frontier * (R * 2);
  var row = idx % 3;
  var col = Math.floor(idx / 3);
  var yOffsets = [-64, 0, 64];
  var yJitter = ((idx * 19) % 18) - 9;
  var y = CY + yOffsets[row] + yJitter;
  var xSpan = team === 'red' ? Math.max(46, fx - (CX - R) - 52) : Math.max(46, (CX + R) - fx - 52);
  var frac = 0.28 + ((col % 3) * 0.26) + ((row === 1) ? 0.10 : 0);
  var x = team === 'red'
    ? (CX - R + 32 + Math.min(0.84, frac) * xSpan)
    : (CX + R - 32 - Math.min(0.84, frac) * xSpan);
  var dx = x - CX, dy = y - CY;
  var d = Math.sqrt(dx * dx + dy * dy) || 1;
  if (d > R - 32) {
    x = CX + (dx / d) * (R - 32);
    y = CY + (dy / d) * (R - 32);
  }
  return { x: x, y: y };
}

function wcTwMakePlayer(userId, displayName, avatarUrl, team, isBot) {
  var roster = team === 'red' ? wcTw.redPlayers : wcTw.bluePlayers;
  var idx = roster.length;
  var cleanName = (typeof sanitizeDisplayNickname === 'function')
    ? sanitizeDisplayNickname(displayName, userId, { maxLen: 14, maxEmojis: 2 })
    : (String(displayName || 'Penonton').trim() || 'Penonton');
  var shortName = (typeof truncateGraphemes === 'function')
    ? truncateGraphemes(cleanName, 9, '…')
    : (cleanName.length > 9 ? (cleanName.slice(0, 8) + '…') : cleanName);
  var initChar = (typeof getSafeNameInitials === 'function')
    ? getSafeNameInitials(cleanName, userId, 1)
    : (cleanName.replace(/[^a-zA-Z0-9]/g, '').charAt(0).toUpperCase() || 'P');
  var pt = wcTwSpawnPointForTeam(team, idx);
  var pl = {
    id: userId,
    name: cleanName,
    shortName: shortName,
    init: initChar,
    avatarUrl: '',
    photoImg: null,
    photoLoaded: false,
    isBot: !!isBot,
    team: team,
    x: pt.x,
    y: pt.y,
    vx: (Math.random() - 0.5) * 14,
    vy: (Math.random() - 0.5) * 14,
    bobPhase: Math.random() * Math.PI * 2,
    pop: 0.7,
    pwr: 0,
    words: 0,
    bonus8: 0,
    roundWords: 0,
    lastWordTs: 0,
    lastRejectTs: 0,
    dupShakeTime: 0,
    chatBubble: null,
    longest: ''
  };
  if (avatarUrl) wcTwAttachRealPhoto(pl, avatarUrl);
  return pl;
}

function wcTwGetOrAssignPlayer(userId, displayName, avatarUrl, preferredTeam, isBot) {
  var existingTeam = wcTw.playerTeamMap[userId];
  if (existingTeam) {
    var list = existingTeam === 'red' ? wcTw.redPlayers : wcTw.bluePlayers;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === userId) {
        if (avatarUrl && !list[i].avatarUrl) {
          wcTwAttachRealPhoto(list[i], avatarUrl);
        }
        return list[i];
      }
    }
  }

  var maxPerTeam = Math.max(8, Math.min(25, Math.ceil((wcSettings.maxPlayers || 30) / 2)));
  var redCnt = wcTw.redPlayers.length;
  var blueCnt = wcTw.bluePlayers.length;
  var chosenTeam = null;

  if (preferredTeam === 'red' && redCnt <= blueCnt + 2 && redCnt < maxPerTeam) {
    chosenTeam = 'red';
  } else if (preferredTeam === 'blue' && blueCnt <= redCnt + 2 && blueCnt < maxPerTeam) {
    chosenTeam = 'blue';
  } else {
    if (redCnt < blueCnt) chosenTeam = 'red';
    else if (blueCnt < redCnt) chosenTeam = 'blue';
    else {
      chosenTeam = wcTw.nextAutoTeam;
      wcTw.nextAutoTeam = (wcTw.nextAutoTeam === 'red') ? 'blue' : 'red';
    }
  }

  var targetRoster = chosenTeam === 'red' ? wcTw.redPlayers : wcTw.bluePlayers;
  if (targetRoster.length >= maxPerTeam) {
    var otherTeam = chosenTeam === 'red' ? 'blue' : 'red';
    var otherRoster = otherTeam === 'red' ? wcTw.redPlayers : wcTw.bluePlayers;
    if (otherRoster.length >= maxPerTeam) return null;
    chosenTeam = otherTeam;
    targetRoster = otherRoster;
  }

  var pl = wcTwMakePlayer(userId, displayName, avatarUrl, chosenTeam, isBot);
  targetRoster.push(pl);
  wcTw.playerTeamMap[userId] = chosenTeam;
  return pl;
}

function wcTwGetPlayerPos(p) {
  if (!p) return { x: 180, y: 180 };
  if (typeof p.x !== 'number' || isNaN(p.x) || typeof p.y !== 'number' || isNaN(p.y)) {
    var pt = wcTwSpawnPointForTeam(p.team || 'red', 0);
    p.x = pt.x;
    p.y = pt.y;
  }
  return { x: p.x, y: p.y };
}

function wcTwGetRosterRadius(count) {
  if (count > 12) return 12.5;
  if (count > 8) return 14;
  if (count > 5) return 15.5;
  return 17;
}

function wcTwStepPlayerPhysics(dt, now, noAnim) {
  var CX = 180, CY = 180, R = 160;
  var fx = CX - R + wcTw.frontier * (R * 2);

  function stepTeam(roster, team) {
    var n = roster.length;
    if (n === 0) return;
    var rad = wcTwGetRosterRadius(n);
    var minX = team === 'red' ? (CX - R + rad + 10) : Math.max(fx + rad + 13, CX - R + rad + 10);
    var maxX = team === 'red' ? Math.min(fx - rad - 13, CX + R - rad - 10) : (CX + R - rad - 10);
    if (maxX < minX) {
      var midX = (minX + maxX) * 0.5;
      minX = midX;
      maxX = midX;
    }
    var homeX = (minX + maxX) * 0.5;

    for (var i = 0; i < n; i++) {
      var p = roster[i];
      if (!noAnim && !wcPaused) {
        // Gentle buoyant ocean float + soft pull toward team center
        p.vx += ((homeX - p.x) * 0.35 + Math.cos(now * 0.0012 + p.bobPhase * 1.3) * 8) * dt;
        p.vy += ((CY - p.y) * 0.25 + Math.sin(now * 0.0016 + p.bobPhase) * 10) * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      if (p.pop > 0) p.pop = Math.max(0, p.pop - dt * 3.5);
      if (p.dupShakeTime > 0) p.dupShakeTime = Math.max(0, p.dupShakeTime - dt);
      if (p.chatBubble) {
        p.chatBubble.age += dt;
        if (p.chatBubble.age >= p.chatBubble.ttl) p.chatBubble = null;
      }
    }

    // 3-iteration elliptical collision separation (extra vertical gap for nickname pill)
    var minDx = rad * 2 + 10;
    var minDy = rad * 2 + 20;
    for (var iter = 0; iter < 3; iter++) {
      for (var a = 0; a < n; a++) {
        for (var b = a + 1; b < n; b++) {
          var pa = roster[a], pb = roster[b];
          var dx = pb.x - pa.x;
          var dy = pb.y - pa.y;
          var nx = dx / minDx;
          var ny = dy / minDy;
          var nd2 = nx * nx + ny * ny;
          if (nd2 < 1.0) {
            var nd = Math.sqrt(nd2) || 0.001;
            if (nd < 0.01) {
              nx = Math.cos(a * 2.1 + b);
              ny = Math.sin(a * 2.1 + b);
              nd = 1;
            }
            var push = (1.0 - nd) * 0.52;
            var px = (nx / nd) * push * minDx;
            var py = (ny / nd) * push * minDy;
            pa.x -= px;
            pa.y -= py;
            pb.x += px;
            pb.y += py;
          }
        }
      }
      // Enforce circular water basin + frontier side constraints every iteration
      for (var c = 0; c < n; c++) {
        var pc = roster[c];
        if (pc.x < minX) { pc.x = minX; pc.vx = Math.abs(pc.vx) * 0.4; }
        if (pc.x > maxX) { pc.x = maxX; pc.vx = -Math.abs(pc.vx) * 0.4; }
        var rx = pc.x - CX;
        var maxR = R - rad - 14;
        var maxDyCircle = Math.sqrt(Math.max(64, maxR * maxR - rx * rx));
        var topLim = CY - maxDyCircle + 4;
        var botLim = CY + maxDyCircle - 9; // extra bottom room for nickname tag
        if (pc.y < topLim) { pc.y = topLim; pc.vy = Math.abs(pc.vy) * 0.4; }
        if (pc.y > botLim) { pc.y = botLim; pc.vy = -Math.abs(pc.vy) * 0.4; }
      }
    }
  }

  stepTeam(wcTw.redPlayers, 'red');
  stepTeam(wcTw.bluePlayers, 'blue');
}

function wcTwSpawnWaterRipple(x, y, maxR, color) {
  if (wcTw.ripples.length >= 20) wcTw.ripples.shift();
  wcTw.ripples.push({ x: x, y: y, r: 8, maxR: maxR || 34, color: color || '#e0f2fe', alpha: 0.72 });
}

function wcTwEnsureBubbles() {
  if (wcTw.bubbles.length >= 14) return;
  wcTw.bubbles = [];
  for (var i = 0; i < 14; i++) {
    wcTw.bubbles.push({
      x: 40 + Math.random() * 280,
      y: 40 + Math.random() * 280,
      r: 1.8 + Math.random() * 3.2,
      vy: -(9 + Math.random() * 14),
      phase: Math.random() * Math.PI * 2,
      alpha: 0.14 + Math.random() * 0.22
    });
  }
}

function wcTwGetCritThreshold(rule) {
  var r = rule || wcTw.rule;
  var lm = (r && r.lenMeta) ? r.lenMeta : null;
  var exactL = lm ? (lm.exactL || 0) : 0;
  var maxL = lm ? (lm.maxL || 99) : 99;
  if (exactL > 0 || maxL < 10) return 0;
  var minL = Math.max(3, (lm && lm.minL) ? lm.minL : ((r && r.minLen) ? r.minLen : 3));
  var thresh = Math.max(10, minL + 2);
  if (maxL < 99 && thresh > maxL) return 0;
  return thresh;
}

function wcTwCalcWordPower(word, rule) {
  var len = word.length;
  var critMin = wcTwGetCritThreshold(rule || wcTw.rule);
  var isBonus8 = critMin > 0 && len >= critMin;
  var pwr = isBonus8
    ? (26 + Math.min(20, (len - critMin) * 3))
    : (10 + Math.min(10, Math.round(Math.max(0, len - 4) * 1.5)));
  return { pwr: pwr, isBonus8: isBonus8, critMin: critMin };
}

function wcTwCalcMlbbRating(player, teamTotalPwr, isWinner, isTopTeam) {
  var share = teamTotalPwr > 0 ? (player.pwr / teamTotalPwr) : 0.2;
  var base = isWinner ? 6.4 : 5.6;
  var score = base
    + Math.min(2.4, share * 5.2)
    + Math.min(0.9, (player.bonus8 || 0) * 0.25)
    + Math.min(0.5, ((player.longest || '').length >= 10 ? 0.45 : 0.15));
  var clamped = Math.max(5.5, Math.min(isTopTeam && isWinner ? 10.0 : 9.4, score));
  return clamped.toFixed(1);
}

function wcTwFitLongestWordPill(pillEl, word) {
  if (!pillEl) return;
  var w = String(word || '-').toUpperCase();
  wcTw.lastLongestWord = w;
  var txtEl = document.getElementById('wcTwMvpLongestTxt') || pillEl;
  var lenEl = document.getElementById('wcTwMvpLongestLen');
  if (lenEl) lenEl.textContent = (w === '-' ? '0' : w.length) + ' HURUF';

  txtEl.textContent = w;
  txtEl.style.transform = 'scaleX(1)';
  var fs = w.length >= 26 ? 10.2 : (w.length >= 20 ? 11.4 : (w.length >= 15 ? 12.2 : 13.0));
  var ls = w.length >= 24 ? 0.12 : (w.length >= 18 ? 0.25 : 0.45);
  pillEl.style.fontSize = fs + 'px';
  pillEl.style.letterSpacing = ls + 'px';

  var maxInnerW = Math.max(120, pillEl.clientWidth - 16);
  while (txtEl.scrollWidth > maxInnerW && fs > 7.8) {
    fs = Math.max(7.8, +(fs - 0.35).toFixed(2));
    pillEl.style.fontSize = fs + 'px';
  }
  if (txtEl.scrollWidth > maxInnerW && txtEl.scrollWidth > 0) {
    var ratio = maxInnerW / txtEl.scrollWidth;
    txtEl.style.transform = 'scaleX(' + ratio.toFixed(3) + ')';
  }
}

if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
  document.fonts.ready.then(function() {
    if (wcIsTeamWarActive() && wcTw.phase === 'victory') {
      wcTwFitLongestWordPill(document.getElementById('wcTwMvpLongest'), wcTw.lastLongestWord);
    }
  });
}

function wcTwUpdateHud() {
  var rScoreEl = document.getElementById('wcTwRedScore');
  var bScoreEl = document.getElementById('wcTwBlueScore');
  var rCntEl = document.getElementById('wcTwRedCount');
  var bCntEl = document.getElementById('wcTwBlueCount');
  var rNumEl = document.getElementById('wcTwRoundNum');
  var tTextEl = document.getElementById('wcTwTimerText');
  var fuseEl = document.getElementById('wcRollProgressFill');

  if (rScoreEl) rScoreEl.textContent = wcTw.redRoundScore;
  if (bScoreEl) bScoreEl.textContent = wcTw.blueRoundScore;
  if (rCntEl) rCntEl.textContent = wcTw.redPlayers.length;
  if (bCntEl) bCntEl.textContent = wcTw.bluePlayers.length;
  if (rNumEl) rNumEl.textContent = wcTw.round;
  var isRoll = wcTw.phase === 'rolling';
  var isLag = wcTw.phase === 'lag_grace';
  var isWaitFirst = wcTw.phase === 'playing' && !wcTw.timerStarted;
  if (tTextEl) {
    tTextEl.classList.remove('is-danger', 'is-rolling', 'is-waiting', 'is-lag');
    if (wcPaused) {
      tTextEl.textContent = 'JEDA';
    } else if (isRoll) {
      tTextEl.textContent = wcTw.rollingLockedBeat ? 'SIAP!' : 'ACAK';
      tTextEl.classList.add('is-rolling');
    } else if (isLag) {
      tTextEl.textContent = '+' + Math.max(1, Math.ceil(wcTw.lagRemain)) + 's';
      tTextEl.classList.add('is-lag');
    } else if (isWaitFirst) {
      tTextEl.textContent = 'SIAP';
      tTextEl.classList.add('is-waiting');
    } else {
      tTextEl.textContent = Math.ceil(wcTw.timeLeft) + 's';
      tTextEl.classList.toggle('is-danger', wcTw.timeLeft <= 5.0);
    }
  }
  if (fuseEl) {
    fuseEl.classList.toggle('is-rolling', isRoll);
    fuseEl.classList.toggle('is-lag', isLag);
    var pctT = 100;
    if (isRoll) {
      pctT = Math.max(0, Math.min(100, (wcTw.rollingElapsed / Math.max(0.1, wcTw.rollingDuration)) * 100));
    } else if (isLag) {
      pctT = Math.max(0, Math.min(100, (wcTw.lagRemain / Math.max(0.1, wcTw.lagMax)) * 100));
    } else {
      pctT = Math.max(0, Math.min(100, (wcTw.timeLeft / Math.max(1, wcTw.maxTime)) * 100));
    }
    fuseEl.style.width = pctT.toFixed(1) + '%';
  }

  var tot = wcTw.redRoundScore + wcTw.blueRoundScore;
  var redPct = tot === 0 ? 50 : Math.max(15, Math.min(85, Math.round((wcTw.redRoundScore / tot) * 100)));
  var bluePct = 100 - redPct;
  wcTw.targetFrontier = redPct / 100;

  var pRedBar = document.getElementById('wcTwPowerRedBar');
  var pRedLbl = document.getElementById('wcTwRedPctLabel');
  var pBlueLbl = document.getElementById('wcTwBluePctLabel');
  if (pRedBar) pRedBar.style.width = redPct + '%';
  if (pRedLbl) pRedLbl.textContent = 'MERAH ' + redPct + '%';
  if (pBlueLbl) pBlueLbl.textContent = bluePct + '% BIRU';

  wcTwRenderShieldIcons();

  var contribMode = wcGetTeamWarContribMode();
  var scopeEl = document.getElementById('wcRuleScopeTag');
  if (scopeEl) {
    if (wcPaused) {
      scopeEl.textContent = 'DIJEDA · PAUSED';
    } else if (isRoll) {
      var remR = Math.max(0.1, wcTw.rollingDuration - wcTw.rollingElapsed);
      scopeEl.textContent = wcTw.rollingLockedBeat ? ('MULAI ' + remR.toFixed(1) + 's') : ('ACAK ' + remR.toFixed(1) + 's');
    } else if (isLag) {
      scopeEl.textContent = 'JEDA LAG LIVE (+' + Math.max(0.1, wcTw.lagRemain).toFixed(1) + 's)';
    } else if (isWaitFirst) {
      var rWait = wcTw.redPlayers.some(function(p) { return p.roundWords > 0; });
      var bWait = wcTw.bluePlayers.some(function(p) { return p.roundWords > 0; });
      scopeEl.textContent = (rWait && !bWait) ? 'MENUNGGU TIM BIRU' : ((!rWait && bWait) ? 'MENUNGGU TIM MERAH' : 'MENUNGGU MERAH & BIRU');
    } else {
      scopeEl.textContent = WC_TW_CONTRIB_LABELS[contribMode] || 'BEBAS (COOLDOWN 2.5D)';
    }
  }

  var ctaEl = document.getElementById('wcTwCtaText');
  if (ctaEl) {
    if (isRoll) {
      ctaEl.innerHTML = wcTw.rollingLockedBeat
        ? '<i class="fa-solid fa-lock"></i> Aturan Ronde ' + wcTw.round + ' terkunci — bersiap ketik kata!'
        : '<i class="fa-solid fa-shuffle"></i> Mengacak aturan untuk Ronde ' + wcTw.round + '...';
    } else if (isLag) {
      ctaEl.innerHTML = '<i class="fa-solid fa-satellite-dish"></i> Jeda lag live (+3d) — jawaban telat masih dihitung!';
    } else if (isWaitFirst) {
      var rWaitC = wcTw.redPlayers.some(function(p) { return p.roundWords > 0; });
      var bWaitC = wcTw.bluePlayers.some(function(p) { return p.roundWords > 0; });
      var critMinWait = wcTwGetCritThreshold(wcTw.rule);
      var waitCrit = critMinWait > 0 ? (' · CRIT ' + critMinWait + '+ huruf') : '';
      var waitTxt = (rWaitC && !bWaitC)
        ? 'Tim Merah siap! Ketik 1 kata lagi untuk lawan di Tim Biru!'
        : ((!rWaitC && bWaitC)
          ? 'Tim Biru siap! Ketik 1 kata lagi untuk lawan di Tim Merah!'
          : 'Ketik kata di chat — timer mulai saat Merah & Biru masuk!');
      ctaEl.innerHTML = '<i class="fa-solid fa-comments"></i> ' + waitTxt + waitCrit;
    } else {
      var critMinNow = wcTwGetCritThreshold(wcTw.rule);
      var critSuffix = critMinNow > 0 ? (' · CRIT ' + critMinNow + '+ huruf') : '';
      var hintMap = {
        free: 'Ketik kata di chat (jeda 2.5d)' + critSuffix,
        max3: 'Ketik kata di chat (maks. 3/ronde)' + critSuffix,
        one: 'Ketik kata di chat (1 kata/pemain)' + critSuffix
      };
      ctaEl.innerHTML = '<i class="fa-solid fa-comments"></i> ' + (hintMap[contribMode] || hintMap.free);
    }
  }

  var pBtnLbl = document.getElementById('wcQuickPrimaryLabel');
  var pBtnIcon = document.getElementById('wcQuickPrimaryIcon');
  if (pBtnLbl && pBtnIcon) {
    if (wcTw.phase === 'victory') {
      pBtnLbl.textContent = 'Match Baru';
      pBtnIcon.className = 'fa-solid fa-play';
    } else if (isRoll) {
      pBtnLbl.textContent = 'Kunci Rule';
      pBtnIcon.className = 'fa-solid fa-lock';
    } else if (isLag) {
      pBtnLbl.textContent = 'Lewati Lag';
      pBtnIcon.className = 'fa-solid fa-forward-step';
    } else if (isWaitFirst) {
      pBtnLbl.textContent = 'Mulai Timer';
      pBtnIcon.className = 'fa-solid fa-play';
    } else {
      pBtnLbl.textContent = 'Akhiri Ronde';
      pBtnIcon.className = 'fa-solid fa-gavel';
    }
  }
}

function wcTwApplyRuleCard(rule) {
  var isMatchPoint = (wcTw.redHp === 1 || wcTw.blueHp === 1);
  var isExtreme = !!(rule && rule.isTier3) || isMatchPoint;
  wcSetRuleCardState('active');
  var cardEl = document.getElementById('wcRuleCard');
  if (cardEl) {
    cardEl.classList.toggle('wc-tier-extreme', isExtreme);
    cardEl.classList.remove('wc-lock-flash');
    void cardEl.offsetWidth;
    cardEl.classList.add('wc-lock-flash');
  }
  var tierEl = document.getElementById('wcTierTag');
  if (tierEl) {
    tierEl.innerHTML = isMatchPoint
      ? ('<i class="fa-solid fa-fire"></i> MATCH POINT · RONDE ' + wcTw.round)
      : ('<i class="fa-solid fa-shield-halved"></i> TEAM WAR · RONDE ' + wcTw.round);
  }
  if (rule) {
    wcApplyRuleLenDisplay(rule);
  }
}

function wcTwLockAndStartRound() {
  var chosen = wcTw.rollingPendingRule || wcTw.rule;
  if (!chosen) {
    chosen = {
      id: 'tw_fallback_min4',
      title: 'MINIMAL 4 HURUF',
      sub: 'Ketik kata KBBI minimal 4 huruf untuk dorong batas lawan!',
      minLen: 4,
      isTier3: false,
      check: function(w) { return w.length >= 4; }
    };
  }
  wcTw.rollingPendingRule = null;
  wcTw.rollingPool = [];
  wcTw.rollingLockedBeat = false;
  wcTw.rule = chosen;
  wcCurrentRule = chosen;
  wcTw.phase = 'playing';
  wcTw.roundTransitionLock = false;
  wcTw.maxTime = wcGetTeamWarDurationSec();
  wcTw.timeLeft = wcTw.maxTime;
  wcTw.lagRemain = 0;
  // Round 1 waits until BOTH Red and Blue have at least 1 valid word so neither team wins against an empty side
  var bothTeamsReady = wcTw.redPlayers.some(function(p) { return p.roundWords > 0; }) && wcTw.bluePlayers.some(function(p) { return p.roundWords > 0; });
  wcTw.timerStarted = (wcTw.round > 1) || bothTeamsReady || !!wcBotDemoActive;

  wcTw.botPoolWords = (typeof wcFindSampleWordsForRule === 'function')
    ? wcFindSampleWordsForRule(chosen.check, 45)
    : [];

  var titleEl = document.getElementById('wcRuleTitle');
  if (titleEl) titleEl.classList.remove('wc-roll-tick');
  wcTwApplyRuleCard(chosen);
  wcTwUpdateHud();
  if (window.sounds && typeof window.sounds.playGreenChime === 'function') {
    window.sounds.playGreenChime();
  }
  if (wcBotDemoActive) wcTwScheduleBots();
}

function wcTwStartLagGracePhase() {
  if (wcTw.phase !== 'playing' || wcTw.roundTransitionLock) return;
  wcTwClearBotTimer();
  var hasActivity = (wcTw.redPlayers.length > 0 || wcTw.bluePlayers.length > 0 || wcTw.bolts.length > 0);
  if (wcSettings.lagGraceEnabled === false || !hasActivity) {
    wcTwResolveRound();
    return;
  }
  wcTw.phase = 'lag_grace';
  wcTw.lagMax = 3.0;
  wcTw.lagRemain = 3.0;
  wcTwUpdateHud();
  if (window.sounds && typeof window.sounds.playKey === 'function') window.sounds.playKey();
}

function wcTwSetupRound(roundNum, isReroll) {
  wcTwClearTimers();
  wcTwClearBotTimer();
  wcTw.round = roundNum;
  wcTw.roundTransitionLock = false;
  wcTw.shieldShatter = null;
  wcTw.bolts = [];
  wcTw.lagRemain = 0;
  wcTw.timerStarted = false;
  if (!isReroll) {
    wcTw.redRoundScore = 0;
    wcTw.blueRoundScore = 0;
    wcTw.frontier = 0.5;
    wcTw.targetFrontier = 0.5;
    if (wcSettings.uniqueScope !== 'match' || roundNum === 1) {
      wcTw.usedWords.clear();
    }
    for (var i = 0; i < wcTw.redPlayers.length; i++) {
      wcTw.redPlayers[i].roundWords = 0;
      wcTw.redPlayers[i].dupShakeTime = 0;
      wcTw.redPlayers[i].chatBubble = null;
    }
    for (var j = 0; j < wcTw.bluePlayers.length; j++) {
      wcTw.bluePlayers[j].roundWords = 0;
      wcTw.bluePlayers[j].dupShakeTime = 0;
      wcTw.bluePlayers[j].chatBubble = null;
    }
  }

  wcTw.maxTime = wcGetTeamWarDurationSec();
  wcTw.timeLeft = wcTw.maxTime;

  var isMatchPoint = (wcTw.redHp === 1 || wcTw.blueHp === 1);
  var stageRound = (isMatchPoint || roundNum >= 4) ? 5 : (roundNum >= 2 ? 3 : 1);
  var picked = (typeof wcPickRuleForRound === 'function') ? wcPickRuleForRound(stageRound, { openLengthOnly: true }) : null;
  if (!picked) {
    picked = {
      id: 'tw_fallback_min4',
      title: 'MINIMAL 4 HURUF',
      sub: 'Ketik kata KBBI minimal 4 huruf untuk dorong batas lawan!',
      minLen: 4,
      isTier3: false,
      check: function(w) { return w.length >= 4; }
    };
  }
  var displayPool = (typeof wcBuildRuleCandidates === 'function')
    ? wcBuildRuleCandidates(stageRound, false, { openLengthOnly: true }).slice(0, 18)
    : [];

  wcTw.phase = 'rolling';
  wcTw.rule = null;
  wcCurrentRule = null;
  wcTw.rollingPendingRule = picked;
  wcTw.rollingPool = displayPool;
  wcTw.rollingElapsed = 0;
  wcTw.rollingTickIdx = 0;
  wcTw.rollingTickAccum = 0;
  wcTw.rollingLockedBeat = false;
  wcTw.rollingIsReroll = !!isReroll;
  wcTw.rollingMaxTicks = isReroll ? 10 : 15;
  wcTw.rollingTickStep = isReroll ? 0.095 : 0.105;
  wcTw.rollingDuration = isReroll ? 2.2 : (roundNum === 1 ? 3.5 : 6.0);

  wcSetRuleCardState('rolling');
  wcApplyRuleLenDisplay(null);
  var cardEl = document.getElementById('wcRuleCard');
  if (cardEl) cardEl.classList.remove('wc-tier-extreme');
  var tierEl = document.getElementById('wcTierTag');
  if (tierEl) {
    tierEl.innerHTML = '<i class="fa-solid fa-shuffle fa-spin"></i> MENGACAK ATURAN RONDE ' + roundNum;
  }
  wcTwStepRouletteVisual(true);
  wcTwUpdateHud();
}

function wcTwStepRouletteVisual(isInitial) {
  var titleEl = document.getElementById('wcRuleTitle');
  var subEl = document.getElementById('wcRuleSub');
  var pool = wcTw.rollingPool;
  var finalRule = wcTw.rollingPendingRule;
  if (pool && pool.length > 0 && titleEl && subEl) {
    var shown = pool[wcTw.rollingTickIdx % pool.length];
    if (shown && finalRule && shown.id === finalRule.id && pool.length > 1) {
      wcTw.rollingTickIdx++;
      shown = pool[wcTw.rollingTickIdx % pool.length];
    }
    wcTw.rollingTickIdx++;
    if (shown) {
      titleEl.innerHTML = shown.titleHtml ? shown.titleHtml : wcFormatRuleTitleHtml(shown.title);
      titleEl.classList.toggle('has-visual-slots', !!shown.titleHtml);
      if (shown.subHtml) subEl.innerHTML = shown.subHtml; else subEl.textContent = shown.sub;
      titleEl.classList.remove('wc-roll-tick');
      void titleEl.offsetWidth;
      titleEl.classList.add('wc-roll-tick');
    }
  }
  if (!isInitial) {
    if (window.sounds && typeof window.sounds.playWordClashRouletteTick === 'function') {
      window.sounds.playWordClashRouletteTick(wcTw.rollingTickIdx);
    } else if (window.sounds && typeof window.sounds.playKey === 'function') {
      window.sounds.playKey();
    }
  }
}

function wcTwOnDictionaryReady() {
  if (!wcIsTeamWarActive() || currentGameMode !== 'wordclash') return;
  var activeR = wcTw.rule || wcTw.rollingPendingRule;
  if ((wcTw.phase === 'playing' || wcTw.phase === 'rolling') && activeR && typeof wcFindSampleWordsForRule === 'function') {
    wcTw.botPoolWords = wcFindSampleWordsForRule(activeR.check, 45);
  }
}

function wcTwStartNewMatch() {
  wcTwStopAll();
  wcPaused = false;
  wcPausedAtTs = 0;
  wcTw.maxHp = wcGetTeamWarMaxShields();
  wcTw.redHp = wcTw.maxHp;
  wcTw.blueHp = wcTw.maxHp;
  wcTwRenderShieldIcons();
  wcTw.round = 1;
  wcTw.redRoundScore = 0;
  wcTw.blueRoundScore = 0;
  wcTw.redPlayers = [];
  wcTw.bluePlayers = [];
  wcTw.playerTeamMap = {};
  wcTw.usedWords.clear();
  wcTw.nextAutoTeam = 'red';
  wcTw.frontier = 0.5;
  wcTw.targetFrontier = 0.5;
  wcTw.shakeAmt = 0;
  wcCanvasRectFrame = 0;
  wcTwEnsureBubbles();

  document.querySelectorAll('#wcTwRedHpRow .wc-tw-hp-icon, #wcTwBlueHpRow .wc-tw-hp-icon').forEach(function(ic) {
    ic.classList.remove('breaking', 'lost');
  });

  if (wcBotDemoActive) {
    wcTwSeedDemoBots();
  }
  syncWordClashHostDockUI();
  wcTwSetupRound(1, false);
}

function wcTwSeedDemoBots() {
  var rosterNames = (typeof WC_BOT_ROSTER !== 'undefined' && Array.isArray(WC_BOT_ROSTER) && WC_BOT_ROSTER.length >= 12)
    ? WC_BOT_ROSTER
    : ['RakaPratama', 'NadiaLive', 'SintaLive', 'Dimas_ID', 'BudiGamer', 'PutriWord', 'Fajar_ID', 'RezaKuy', 'Tika99', 'KikiLive', 'AldiPro', 'Dijah_9'];
  for (var i = 0; i < 12 && i < rosterNames.length; i++) {
    var bName = rosterNames[i];
    var bId = 'bot_tw_' + bName.toLowerCase();
    var pref = (i % 2 === 0) ? 'red' : 'blue';
    wcTwGetOrAssignPlayer(bId, bName, '', pref, true);
  }
  wcTwUpdateHud();
}

function wcTwScheduleBots() {
  wcTwClearBotTimer();
  if (!wcBotDemoActive || !wcIsTeamWarActive() || currentGameMode !== 'wordclash') return;
  if (wcTw.phase !== 'playing' || wcTw.roundTransitionLock) return;

  var delay = 550 + Math.floor(Math.random() * 650);
  wcTw.botTimer = setTimeout(function() {
    if (!wcBotDemoActive || !wcIsTeamWarActive() || currentGameMode !== 'wordclash') return;
    if (wcPaused) {
      wcTwScheduleBots();
      return;
    }
    if (wcTw.phase !== 'playing' || wcTw.roundTransitionLock || !wcTw.rule) return;

    var allBots = wcTw.redPlayers.concat(wcTw.bluePlayers).filter(function(p) { return p.isBot; });
    if (allBots.length === 0) {
      wcTwSeedDemoBots();
      allBots = wcTw.redPlayers.concat(wcTw.bluePlayers).filter(function(p) { return p.isBot; });
    }
    var contribMode = wcGetTeamWarContribMode();
    var maxPerRound = contribMode === 'one' ? 1 : (contribMode === 'max3' ? 3 : 999);
    var cdMs = contribMode === 'free' ? 2500 : (contribMode === 'max3' ? 1500 : 0);
    var nowMs = Date.now();
    var eligible = allBots.filter(function(p) {
      return p.roundWords < maxPerRound && (nowMs - p.lastWordTs) >= cdMs;
    });

    if (eligible.length > 0) {
      var bot = eligible[Math.floor(Math.random() * eligible.length)];
      var word = '';
      for (var k = 0; k < wcTw.botPoolWords.length; k++) {
        var idx = Math.floor(Math.random() * wcTw.botPoolWords.length);
        var cand = wcTw.botPoolWords[idx];
        if (cand && !wcTw.usedWords.has(cand) && wcTw.rule.check(cand)) {
          word = cand;
          break;
        }
      }
      if (word) {
        wcTwFireWord(bot, word);
      }
    }
    wcTwScheduleBots();
  }, delay);
}

function wcTwSpawnSparks(x, y, color, count) {
  if (wcTw.sparks.length > 80) return;
  var n = Math.min(count, 84 - wcTw.sparks.length);
  for (var i = 0; i < n; i++) {
    var ang = Math.random() * Math.PI * 2;
    var spd = 2.0 + Math.random() * 4.6;
    wcTw.sparks.push({
      x: x,
      y: y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: 2.8 + Math.random() * 3.2,
      color: color,
      alpha: 1
    });
  }
}

function wcTwSpawnFloat(x, y, text, color, bg) {
  if (wcTw.floatTexts.length >= 16) wcTw.floatTexts.shift();
  wcTw.floatTexts.push({
    x: x,
    y: y,
    text: text,
    color: color,
    bg: bg,
    life: 0,
    alpha: 1,
    vy: -34
  });
}

function wcTwFireWord(player, cleanWord) {
  if (!player || !cleanWord || (wcTw.phase !== 'playing' && wcTw.phase !== 'lag_grace') || wcTw.roundTransitionLock) return;
  var res = wcTwCalcWordPower(cleanWord);
  player.pop = 1;
  player.pwr += res.pwr;
  player.words += 1;
  player.roundWords += 1;
  if (wcTw.phase === 'playing' && !wcTw.timerStarted) {
    var redReady = wcTw.redPlayers.some(function(p) { return p.roundWords > 0; });
    var blueReady = wcTw.bluePlayers.some(function(p) { return p.roundWords > 0; });
    if (redReady && blueReady) {
      wcTw.timerStarted = true;
    }
    wcTwUpdateHud();
  }
  player.lastWordTs = Date.now();
  if (res.isBonus8) player.bonus8 += 1;
  if (cleanWord.length > player.longest.length) player.longest = cleanWord;
  wcTw.usedWords.add(cleanWord);

  var pos = wcTwGetPlayerPos(player);
  var CX = 180, CY = 180, R = 160;
  var fx = CX - R + wcTw.frontier * (R * 2);
  wcTwSpawnWaterRipple(pos.x, pos.y, res.isBonus8 ? 40 : 28, res.isBonus8 ? '#fde047' : (player.team === 'red' ? '#fda4af' : '#7dd3fc'));

  if (wcTw.bolts.length >= 28) {
    // Flood protection: apply score instantly without queuing excessive projectiles
    if (player.team === 'red') wcTw.redRoundScore += res.pwr;
    else wcTw.blueRoundScore += res.pwr;
    wcTwUpdateHud();
    return;
  }

  wcTw.bolts.push({
    x: pos.x,
    y: pos.y,
    tx: fx,
    ty: pos.y + (CY - pos.y) * 0.25,
    t: 0,
    team: player.team,
    pwr: res.pwr,
    word: cleanWord,
    isBonus8: res.isBonus8,
    name: player.name
  });
}

function wcTwProcessChat(trimmed, userId, displayName, avatarUrl) {
  if (!trimmed || wcPaused || (wcTw.phase !== 'playing' && wcTw.phase !== 'lag_grace') || wcTw.roundTransitionLock || !wcTw.rule) return;

  // Optional team pick keyword ("MERAH" or "BIRU") before joining if not a valid rule word
  var upperTrim = trimmed.toUpperCase().replace(/[^A-Z]/g, '');
  if (!wcTw.playerTeamMap[userId] && (upperTrim === 'MERAH' || upperTrim === 'BIRU')) {
    if (!wcTw.rule.check(upperTrim)) {
      var prefT = upperTrim === 'MERAH' ? 'red' : 'blue';
      var joinedPl = wcTwGetOrAssignPlayer(userId, displayName, avatarUrl, prefT, false);
      if (joinedPl) {
        var jPos = wcTwGetPlayerPos(joinedPl);
        wcTwSpawnSparks(jPos.x, jPos.y, joinedPl.team === 'red' ? '#fe2c55' : '#0ea5e9', 10);
        if (window.sounds && typeof window.sounds.playKey === 'function') window.sounds.playKey();
        wcTwUpdateHud();
      }
      return;
    }
  }

  // Extract candidate word identically to Word Clash Survival (supports TikTok spaced letters)
  var tokens = trimmed.split(/\s+/);
  var joinedAlpha = trimmed.toUpperCase().replace(/[^A-Z]/g, '');
  var cleanWord = '';
  if (tokens.length === 1) {
    cleanWord = joinedAlpha;
  } else {
    var allSingleLetters = tokens.length >= 3 && tokens.length <= 20 && tokens.every(function(tk) {
      return tk.replace(/[^a-zA-Z]/g, '').length === 1;
    });
    if (allSingleLetters) {
      cleanWord = joinedAlpha;
    } else if (tokens.length >= 2 && tokens.length <= 3 && joinedAlpha.length >= 3 && joinedAlpha.length <= 35 && wcIsValidDictionaryWord(joinedAlpha)) {
      cleanWord = joinedAlpha;
    } else if (tokens.length === 2) {
      cleanWord = tokens[0].toUpperCase().replace(/[^A-Z]/g, '');
    } else {
      return;
    }
  }
  if (!cleanWord || cleanWord.length < 3 || cleanWord.length > 35) return;

  // Respect global Bad Words Filter (STOPWORDS)
  if (typeof isBadWordsFilterOn !== 'undefined' && isBadWordsFilterOn && typeof STOPWORDS !== 'undefined' && Array.isArray(STOPWORDS)) {
    for (var bwi = 0; bwi < STOPWORDS.length; bwi++) {
      var badW = STOPWORDS[bwi];
      if (cleanWord === badW || (badW.length >= 5 && cleanWord.indexOf(badW) !== -1)) return;
    }
  }

  // Must pass dictionary (respecting Global Dict ON/OFF toggle) and active rule
  if (!wcIsValidDictionaryWord(cleanWord)) return;
  if (!wcTw.rule.check(cleanWord)) return;

  var player = wcTwGetOrAssignPlayer(userId, displayName, avatarUrl, null, false);
  if (!player) return;

  // Enforce configured Host contribution rule ('free' | 'max3' | 'one')
  var contribMode = wcGetTeamWarContribMode();
  var nowMs = Date.now();
  if (contribMode === 'one' && player.roundWords >= 1) {
    var p1 = wcTwGetPlayerPos(player);
    wcTwSpawnFloat(p1.x, p1.y - 16, '1 KATA/RONDE', '#fde68a', '#1e293b');
    return;
  }
  if (contribMode === 'max3') {
    if (player.roundWords >= 3) {
      var p3 = wcTwGetPlayerPos(player);
      wcTwSpawnFloat(p3.x, p3.y - 16, 'MAKS 3 KATA', '#fde68a', '#1e293b');
      return;
    }
    if ((nowMs - player.lastWordTs) < 1500) return;
  } else if (contribMode === 'free') {
    if ((nowMs - player.lastWordTs) < 2500) return;
  }

  // Unique word check (matches Survival: Amber Gold DUPLIKAT! speech bubble + 0.44s avatar shake)
  if (wcTw.usedWords.has(cleanWord)) {
    var dupNowMs = Date.now();
    if (player.lastRejectTs && (dupNowMs - player.lastRejectTs) < 260) return;
    player.lastRejectTs = dupNowMs;
    player.dupShakeTime = 0.44;
    var allTwPl = wcTw.redPlayers.concat(wcTw.bluePlayers);
    var activeTwBubbles = [];
    for (var abi = 0; abi < allTwPl.length; abi++) {
      if (allTwPl[abi] && allTwPl[abi] !== player && allTwPl[abi].chatBubble) activeTwBubbles.push(allTwPl[abi]);
    }
    if (activeTwBubbles.length >= 6) {
      activeTwBubbles.sort(function(a, b) { return (a.chatBubble.createdAt || 0) - (b.chatBubble.createdAt || 0); });
      for (var eri = 0; eri <= activeTwBubbles.length - 6; eri++) activeTwBubbles[eri].chatBubble = null;
    }
    var dupTxt = cleanWord.length > 14 ? (cleanWord.slice(0, 13) + '…') : cleanWord;
    player.chatBubble = {
      text: dupTxt,
      subTag: 'DUPLIKAT!',
      isReject: true,
      reason: 'dup',
      age: 0,
      ttl: 1.45,
      createdAt: (typeof performance !== 'undefined' && performance.now) ? performance.now() : dupNowMs
    };
    if (dupNowMs - wcLastInvalidSoundTs > 220) {
      wcLastInvalidSoundTs = dupNowMs;
      if (window.sounds && typeof window.sounds.playInvalid === 'function') window.sounds.playInvalid();
      else if (window.sounds && typeof window.sounds.playShake === 'function') window.sounds.playShake();
    }
    return;
  }

  wcTwFireWord(player, cleanWord);
}

function wcTwTriggerHeaderShieldBreak(loserTeam, remHp) {
  var box = document.getElementById(loserTeam === 'red' ? 'wcTwRedBox' : 'wcTwBlueBox');
  if (box) {
    box.classList.remove('hit-recoil');
    void box.offsetWidth;
    box.classList.add('hit-recoil');
  }
  var pop = document.getElementById(loserTeam === 'red' ? 'wcTwRedShieldPop' : 'wcTwBlueShieldPop');
  if (pop) {
    pop.textContent = remHp === 0 ? 'HANCUR TOTAL!' : '-1 PERISAI!';
    pop.classList.remove('show');
    void pop.offsetWidth;
    pop.classList.add('show');
  }
  var icons = document.querySelectorAll(loserTeam === 'red' ? '#wcTwRedHpRow .wc-tw-hp-icon' : '#wcTwBlueHpRow .wc-tw-hp-icon');
  var brokenIcon = icons[remHp];
  if (brokenIcon) {
    brokenIcon.classList.remove('breaking');
    void brokenIcon.offsetWidth;
    brokenIcon.classList.add('breaking');
  }
  wcTwUpdateHud();
}

function wcTwSpawnShieldShards(sh) {
  var CX = 180, CY = 180;
  var cols = [sh.color, sh.dark, '#ffffff', '#fbbf24'];
  for (var i = 0; i < 18; i++) {
    var ang = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.30;
    var spd = 2.2 + Math.random() * 4.3;
    var s = 10 + Math.random() * 12;
    sh.shards.push({
      x: CX + Math.cos(ang) * 15,
      y: CY + Math.sin(ang) * 15,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 2.7,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.22,
      tilt: Math.random() * Math.PI,
      vtilt: 0.10 + Math.random() * 0.12,
      pts: [[-s * 0.6, -s * 0.4], [s * 0.7, -s * 0.2], [s * 0.2, s * 0.65], [-s * 0.5, s * 0.35]],
      color: cols[i % cols.length],
      alpha: 1
    });
  }
}

function wcTwResolveRound() {
  if ((wcTw.phase !== 'playing' && wcTw.phase !== 'lag_grace') || wcTw.roundTransitionLock) return;
  wcTwClearBotTimer();

  // Flush any in-flight bolts immediately so no player's valid last-second word is lost!
  for (var bi = 0; bi < wcTw.bolts.length; bi++) {
    var b = wcTw.bolts[bi];
    if (b.team === 'red') wcTw.redRoundScore += b.pwr;
    else wcTw.blueRoundScore += b.pwr;
  }
  wcTw.bolts = [];
  wcTwUpdateHud();

  // Empty room (0 vs 0): calmly rotate to a fresh rule without breaking shields
  if (wcTw.redRoundScore === 0 && wcTw.blueRoundScore === 0) {
    wcTw.shockwaves.push({ x: 180, y: 180, r: 16, maxR: 175, color: '#fbbf24', alpha: 0.75 });
    wcTwSetupRound(wcTw.round, false);
    return;
  }

  // Exact non-zero tie: advance round without losing shields (tie-break safety cap at Round 7)
  if (wcTw.redRoundScore === wcTw.blueRoundScore) {
    if (wcTw.round < 7) {
      wcTw.shockwaves.push({ x: 180, y: 180, r: 16, maxR: 175, color: '#fbbf24', alpha: 0.88 });
      if (typeof showToast === 'function') showToast('Ronde ' + wcTw.round + ' SERI! Lanjut ronde berikutnya!', 1800);
      wcTwSetupRound(wcTw.round + 1, false);
      return;
    }
    var rTotTie = wcTw.redPlayers.reduce(function(s, p) { return s + p.pwr; }, 0);
    var bTotTie = wcTw.bluePlayers.reduce(function(s, p) { return s + p.pwr; }, 0);
    if (rTotTie >= bTotTie) wcTw.redRoundScore += 1;
    else wcTw.blueRoundScore += 1;
  }

  wcTw.roundTransitionLock = true;
  wcTw.phase = 'shatter';
  var winner = wcTw.redRoundScore > wcTw.blueRoundScore ? 'red' : 'blue';
  var loser = winner === 'red' ? 'blue' : 'red';
  var nextRemHp = Math.max(0, (loser === 'blue' ? wcTw.blueHp : wcTw.redHp) - 1);
  var isMatchOver = nextRemHp <= 0;

  var mainColor = loser === 'red' ? '#fe2c55' : '#0ea5e9';
  var darkColor = loser === 'red' ? '#9f1239' : '#0369a1';
  wcTw.shakeAmt = 6;
  wcTw.shieldShatter = {
    team: loser,
    remHp: nextRemHp,
    isFinal: isMatchOver,
    t: 0,
    stage1Sparked: false,
    stage2Sparked: false,
    exploded: false,
    color: mainColor,
    dark: darkColor,
    shards: []
  };

  var pauseMs = isMatchOver ? 2250 : 2650;
  wcTw.pendingTimer = setTimeout(function() {
    if (!wcIsTeamWarActive() || currentGameMode !== 'wordclash') return;
    wcTw.shieldShatter = null;
    if (isMatchOver) {
      wcTwShowVictory(winner);
    } else {
      wcTwSetupRound(wcTw.round + 1, false);
    }
  }, pauseMs);
}

function wcTwSpawnWinConfettiWave(accent) {
  var fxc = document.getElementById('wcTwWinFxCanvas');
  var fxW = fxc ? (fxc.width / 2) : 390;
  var palette = ['#ffd54f', '#f59e0b', accent, '#ffffff', '#4ade80'];
  for (var i = 0; i < 40; i++) {
    var leftSide = i % 2 === 0;
    var angle = leftSide
      ? (-Math.PI * 0.42 + (Math.random() - 0.5) * 0.55)
      : (-Math.PI * 0.58 + (Math.random() - 0.5) * 0.55);
    var spd = 4.0 + Math.random() * 5.2;
    wcTw.winConfetti.push({
      x: leftSide ? 24 : fxW - 24,
      y: 110 + Math.random() * 75,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 1.5,
      w: 5 + Math.random() * 5,
      h: 3 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.24,
      tilt: Math.random() * Math.PI,
      vtilt: 0.12 + Math.random() * 0.14,
      color: palette[i % palette.length],
      shape: i % 3,
      alpha: 1
    });
  }
}

function wcTwInitWinFx(accent) {
  wcTw.winAccent = accent;
  wcTw.winFxActive = true;
  wcTw.winFxTime = 0;
  wcTw.winFxWave2Done = false;
  wcTw.winConfetti = [];
  wcTw.winMotes = [];
  var fxc = document.getElementById('wcTwWinFxCanvas');
  var fxW = fxc ? (fxc.width / 2) : 390;
  var fxH = fxc ? (fxc.height / 2) : 580;
  for (var i = 0; i < 18; i++) {
    wcTw.winMotes.push({
      x: Math.random() * fxW,
      y: 40 + Math.random() * (fxH - 80),
      vy: -(16 + Math.random() * 24),
      size: 2.5 + Math.random() * 3.5,
      phase: Math.random() * Math.PI * 2,
      color: i % 3 === 0 ? accent : '#ffd54f'
    });
  }
  wcTwSpawnWinConfettiWave(accent);
}

function wcTwRenderWinFx(dt) {
  if (!wcTw.winFxActive) return;
  var fxc = document.getElementById('wcTwWinFxCanvas');
  if (!fxc) return;
  var fctx = fxc.getContext('2d');
  if (!fctx) return;

  var fxW = fxc.width / 2;
  var fxH = fxc.height / 2;
  var noAnim = document.body.classList.contains('no-animations');
  wcTw.winFxTime += dt;
  if (!noAnim && !wcTw.winFxWave2Done && wcTw.winFxTime >= 2.4) {
    wcTw.winFxWave2Done = true;
    wcTwSpawnWinConfettiWave(wcTw.winAccent);
  }

  fctx.setTransform(2, 0, 0, 2, 0, 0);
  fctx.clearRect(0, 0, fxW, fxH);
  if (noAnim) return;

  var isSepia = document.body.classList.contains('theme-sepia');

  // Subtle rotating geometric rays behind top crest
  fctx.save();
  fctx.translate(fxW / 2, 68);
  fctx.rotate(wcTw.winFxTime * 0.22);
  for (var r = 0; r < 12; r++) {
    fctx.rotate((Math.PI * 2) / 12);
    fctx.beginPath();
    fctx.moveTo(0, 0);
    fctx.lineTo(-10, -155);
    fctx.lineTo(10, -155);
    fctx.closePath();
    fctx.fillStyle = isSepia ? 'rgba(180, 83, 9, 0.06)' : 'rgba(255, 213, 79, 0.055)';
    fctx.fill();
  }
  fctx.restore();

  // Rising golden diamond motes
  for (var mi = 0; mi < wcTw.winMotes.length; mi++) {
    var m = wcTw.winMotes[mi];
    m.y += m.vy * dt;
    m.x += Math.sin(wcTw.winFxTime * 2 + m.phase) * 10 * dt;
    if (m.y < 14) {
      m.y = fxH - 16;
      m.x = Math.random() * fxW;
    }
    var a = 0.25 + 0.30 * Math.sin(wcTw.winFxTime * 3 + m.phase);
    fctx.save();
    fctx.globalAlpha = Math.max(0.08, a);
    fctx.translate(m.x, m.y);
    fctx.rotate(Math.PI / 4);
    fctx.fillStyle = m.color;
    fctx.fillRect(-m.size / 2, -m.size / 2, m.size, m.size);
    fctx.restore();
  }

  // Crisp geometric confetti shards
  for (var ci = wcTw.winConfetti.length - 1; ci >= 0; ci--) {
    var c = wcTw.winConfetti[ci];
    c.x += c.vx;
    c.y += c.vy;
    c.vy += 0.14;
    c.vx *= 0.992;
    c.rot += c.vrot;
    c.tilt += c.vtilt;
    if (c.y > fxH - 20) c.alpha -= dt * 3.5;
    if (c.alpha <= 0) { wcTw.winConfetti.splice(ci, 1); continue; }
    fctx.save();
    fctx.globalAlpha = Math.max(0, c.alpha);
    fctx.translate(c.x, c.y);
    fctx.rotate(c.rot);
    fctx.scale(1, Math.cos(c.tilt));
    fctx.fillStyle = c.color;
    if (c.shape === 1) {
      fctx.rotate(Math.PI / 4);
      fctx.fillRect(-c.w / 2, -c.w / 2, c.w, c.w);
    } else if (c.shape === 2) {
      fctx.fillRect(-c.w * 0.7, -1.6, c.w * 1.4, 3.2);
    } else {
      fctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    }
    fctx.restore();
  }
}

function wcTwRenderTop3Html(rosterSorted, teamTotal, isWinningSide) {
  var active = rosterSorted.filter(function(p) { return p.pwr > 0 || p.words > 0; }).slice(0, 3);
  if (active.length === 0) {
    return '<div class="wc-tw-ml-p-empty">Belum ada skor</div>';
  }
  return active.map(function(pl, idx) {
    var isTop = idx === 0;
    var rating = wcTwCalcMlbbRating(pl, Math.max(1, teamTotal), isWinningSide, isTop);
    var rowCls = isTop ? (isWinningSide ? ' is-win-mvp' : ' is-loss-mvp') : '';
    var rankHtml = isTop
      ? (isWinningSide
          ? '<span class="wc-tw-ml-p-rank is-gold"><i class="fa-solid fa-crown"></i></span>'
          : '<span class="wc-tw-ml-p-rank is-silver"><i class="fa-solid fa-medal"></i></span>')
      : ('<span class="wc-tw-ml-p-rank">' + (idx + 1) + '</span>');
    var chipCls = 'chip-silver';
    var chipSub = '';
    if (isTop && isWinningSide) {
      chipCls = 'chip-mvp';
      chipSub = '<small>MVP</small>';
    } else if (isTop && !isWinningSide) {
      chipCls = 'chip-loss-mvp';
      chipSub = '<small>TERBAIK</small>';
    } else if (idx === 1 && isWinningSide) {
      chipCls = 'chip-gold';
    }
    return '<div class="wc-tw-ml-p-row' + rowCls + '">'
      + '<div class="wc-tw-ml-p-left">'
      + '<div class="wc-tw-ml-p-name-line">' + rankHtml + '<span class="wc-tw-ml-p-name">' + wcEscapeHtml(pl.name) + '</span></div>'
      + '<div class="wc-tw-ml-p-sub">' + pl.pwr + ' PWR · ' + pl.words + ' Kata</div>'
      + '</div>'
      + '<div class="wc-tw-ml-score-chip ' + chipCls + '"><strong>' + rating + '</strong>' + chipSub + '</div>'
      + '</div>';
  }).join('');
}

function wcTwIsStagedWinEnabled() {
  var animOn = (typeof isGameAnimationsEnabled === 'undefined') || isGameAnimationsEnabled;
  var lowPower = (typeof isLowPowerMode !== 'undefined') && isLowPowerMode;
  return animOn && !lowPower;
}

function wcTwAnimateStripCount(redEl, blueEl, redPwr, redWords, bluePwr, blueWords, dur) {
  var t0 = performance.now();
  function frame(now) {
    if (wcTw.phase !== 'victory') { wcTw.winCountRaf = 0; return; }
    var p = Math.min(1, (now - t0) / dur);
    var e = 1 - Math.pow(1 - p, 3);
    if (redEl) redEl.textContent = 'MERAH ' + Math.round(redPwr * e) + ' · ' + Math.round(redWords * e) + ' Kata';
    if (blueEl) blueEl.textContent = Math.round(blueWords * e) + ' Kata · ' + Math.round(bluePwr * e) + ' BIRU';
    wcTw.winCountRaf = p < 1 ? requestAnimationFrame(frame) : 0;
  }
  wcTw.winCountRaf = requestAnimationFrame(frame);
}

function wcTwShowVictory(winTeam) {
  wcTwClearTimers();
  wcTwClearBotTimer();
  wcTwClearWinStage();
  wcTw.phase = 'victory';
  wcTw.roundTransitionLock = true;

  var isRed = winTeam === 'red';
  var accent = isRed ? '#fe2c55' : '#0ea5e9';
  var winGrad = isRed ? 'linear-gradient(135deg,#fe2c55,#9f1239)' : 'linear-gradient(135deg,#38bdf8,#0369a1)';

  var redSorted = wcTw.redPlayers.slice().sort(function(a, b) { return b.pwr - a.pwr || b.words - a.words; });
  var blueSorted = wcTw.bluePlayers.slice().sort(function(a, b) { return b.pwr - a.pwr || b.words - a.words; });
  var winRoster = isRed ? redSorted : blueSorted;

  var redTotPwr = wcTw.redPlayers.reduce(function(s, p) { return s + p.pwr; }, 0);
  var blueTotPwr = wcTw.bluePlayers.reduce(function(s, p) { return s + p.pwr; }, 0);
  var redTotWords = wcTw.redPlayers.reduce(function(s, p) { return s + p.words; }, 0);
  var blueTotWords = wcTw.bluePlayers.reduce(function(s, p) { return s + p.words; }, 0);
  var winTotPwr = Math.max(1, isRed ? redTotPwr : blueTotPwr);

  var mvp = winRoster[0] || {
    name: isRed ? 'Tim Merah' : 'Tim Biru',
    init: isRed ? 'M' : 'B',
    avatarUrl: '',
    pwr: winTotPwr,
    words: isRed ? redTotWords : blueTotWords,
    bonus8: 0,
    longest: '-'
  };

  var boardEl = document.getElementById('wcTwMlBoard');
  if (boardEl) {
    boardEl.style.setProperty('--tw-win-accent', accent);
    boardEl.classList.toggle('is-team-red', isRed);
    boardEl.classList.toggle('is-team-blue', !isRed);
  }

  var winShields = isRed ? Math.max(1, wcTw.redHp) : Math.max(1, wcTw.blueHp);
  var titleEl = document.getElementById('wcTwWinTitle');
  if (titleEl) titleEl.textContent = isRed ? 'TIM MERAH MENANG' : 'TIM BIRU MENANG';

  var metaEl = document.getElementById('wcTwWinMeta');
  if (metaEl) {
    metaEl.style.background = accent;
    metaEl.innerHTML = '<i class="fa-solid fa-shield-heart"></i> PERISAI ' + winShields + ' - 0 · ' + wcTw.round + ' RONDE';
  }

  var mvpAv = document.getElementById('wcTwMvpAv');
  if (mvpAv) {
    mvpAv.style.background = winGrad;
    mvpAv.textContent = '';
    if (mvp.avatarUrl) {
      var avImg = document.createElement('img');
      avImg.src = mvp.avatarUrl;
      avImg.alt = '';
      avImg.onerror = function() { mvpAv.textContent = mvp.init; };
      mvpAv.appendChild(avImg);
    } else {
      mvpAv.textContent = mvp.init;
    }
  }

  var mvpNameEl = document.getElementById('wcTwMvpName');
  if (mvpNameEl) mvpNameEl.textContent = mvp.name;
  var mvpRatingEl = document.getElementById('wcTwMvpRating');
  if (mvpRatingEl) mvpRatingEl.textContent = wcTwCalcMlbbRating(mvp, winTotPwr, true, true);
  var mvpSharePct = Math.round((mvp.pwr / winTotPwr) * 100);
  var mvpShareEl = document.getElementById('wcTwMvpShare');
  if (mvpShareEl) mvpShareEl.textContent = mvpSharePct + '% Power Tim';
  var mvpBonusEl = document.getElementById('wcTwMvpBonus');
  if (mvpBonusEl) mvpBonusEl.textContent = mvp.bonus8 > 0 ? ('· ' + mvp.bonus8 + ' CRIT') : '';

  var mvpWord = mvp.longest || '-';
  var longestPillEl = document.getElementById('wcTwMvpLongest');
  wcTwFitLongestWordPill(longestPillEl, mvpWord);

  var stripRedEl = document.getElementById('wcTwStripRedText');
  var stripBlueEl = document.getElementById('wcTwStripBlueText');
  var stripBarEl = document.getElementById('wcTwStripRedBar');
  var staged = wcTwIsStagedWinEnabled();
  var barPct = Math.max(18, Math.min(82, Math.round((redTotPwr / Math.max(1, redTotPwr + blueTotPwr)) * 100)));
  if (staged) {
    if (stripRedEl) stripRedEl.textContent = 'MERAH 0 · 0 Kata';
    if (stripBlueEl) stripBlueEl.textContent = '0 Kata · 0 BIRU';
    if (stripBarEl) {
      stripBarEl.style.transition = 'none';
      stripBarEl.style.width = '50%';
    }
  } else {
    if (stripRedEl) stripRedEl.textContent = 'MERAH ' + redTotPwr + ' · ' + redTotWords + ' Kata';
    if (stripBlueEl) stripBlueEl.textContent = blueTotWords + ' Kata · ' + blueTotPwr + ' BIRU';
    if (stripBarEl) stripBarEl.style.width = barPct + '%';
  }

  var redTop3El = document.getElementById('wcTwRedTop3');
  var blueTop3El = document.getElementById('wcTwBlueTop3');
  if (redTop3El) redTop3El.innerHTML = wcTwRenderTop3Html(redSorted, redTotPwr, isRed);
  if (blueTop3El) blueTop3El.innerHTML = wcTwRenderTop3Html(blueSorted, blueTotPwr, !isRed);

  wcTw.winCdTotal = staged ? 8 : 7;
  wcTw.winCdSec = wcTw.winCdTotal;
  var cdNumEl = document.getElementById('wcTwCdNum');
  var lifeFillEl = document.getElementById('wcTwLifeFill');
  if (cdNumEl) cdNumEl.textContent = wcTw.winCdSec + 'd';
  if (lifeFillEl) lifeFillEl.style.width = '100%';

  wcTwInitWinFx(accent);
  var ov = document.getElementById('wcTwWinOverlay');

  if (boardEl) {
    boardEl.classList.remove('is-staged', 'is-staged-anim', 'is-instant', 'st-head', 'st-mvp', 'st-longest', 'st-strip', 'st-r1', 'st-r2', 'st-r3', 'st-footer');
    boardEl.classList.add(staged ? 'is-staged' : 'is-instant');
    void boardEl.offsetWidth;
    if (staged) boardEl.classList.add('is-staged-anim');
  }
  if (ov) ov.classList.add('show');
  wcTwUpdateHud();

  if (window.sounds && typeof window.sounds.playWin === 'function') {
    window.sounds.playWin();
  }

  if (staged && boardEl) {
    var stage = function(ms, fn) {
      wcTw.winStageTimers.push(setTimeout(function() {
        if (wcTw.phase !== 'victory') return;
        fn();
      }, ms));
    };
    var tick = function(i) {
      if (window.sounds && typeof window.sounds.playWaveTile === 'function') window.sounds.playWaveTile(i, 8);
    };
    stage(40,   function() { boardEl.classList.add('st-head'); });
    stage(350,  function() {
      boardEl.classList.add('st-mvp');
      if (window.sounds && typeof window.sounds.playGreenChime === 'function') window.sounds.playGreenChime();
    });
    stage(700,  function() { boardEl.classList.add('st-longest'); tick(3); });
    stage(1000, function() {
      boardEl.classList.add('st-strip');
      tick(4);
      if (stripBarEl) {
        stripBarEl.style.transition = 'width 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
        stripBarEl.style.width = barPct + '%';
      }
      wcTwAnimateStripCount(stripRedEl, stripBlueEl, redTotPwr, redTotWords, blueTotPwr, blueTotWords, 520);
    });
    stage(1250, function() { boardEl.classList.add('st-r1'); tick(5); });
    stage(1380, function() { boardEl.classList.add('st-r2'); tick(6); });
    stage(1510, function() { boardEl.classList.add('st-r3'); tick(7); });
    stage(1650, function() { boardEl.classList.add('st-footer'); });
  }

  requestAnimationFrame(function() {
    wcTwFitLongestWordPill(document.getElementById('wcTwMvpLongest'), mvpWord);
  });

  wcTw.winCdTimer = setInterval(function() {
    if (!wcIsTeamWarActive() || currentGameMode !== 'wordclash') {
      wcTwStopAll();
      return;
    }
    if (wcPaused) return;
    wcTw.winCdSec--;
    if (wcTw.winCdSec <= 0) {
      clearInterval(wcTw.winCdTimer);
      wcTw.winCdTimer = null;
      wcTwStartNewMatch();
      return;
    }
    if (cdNumEl) {
      cdNumEl.textContent = wcTw.winCdSec + 'd';
      cdNumEl.classList.remove('tick');
      void cdNumEl.offsetWidth;
      cdNumEl.classList.add('tick');
    }
    if (lifeFillEl) {
      lifeFillEl.style.width = ((wcTw.winCdSec / (wcTw.winCdTotal || 7)) * 100).toFixed(1) + '%';
    }
  }, 1000);
}

function wcTwDrawVectorShield(ctx, cx, cy, scale, color, dark, crackStage) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  ctx.save();
  ctx.translate(0, 6);
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(28, -22);
  ctx.quadraticCurveTo(28, 12, 0, 36);
  ctx.quadraticCurveTo(-28, 12, -28, -22);
  ctx.closePath();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(28, -22);
  ctx.quadraticCurveTo(28, 12, 0, 36);
  ctx.quadraticCurveTo(-28, 12, -28, -22);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(20, -17);
  ctx.quadraticCurveTo(20, 8, 0, 27);
  ctx.quadraticCurveTo(-20, 8, -20, -17);
  ctx.closePath();
  ctx.fillStyle = dark;
  ctx.fill();

  if (crackStage >= 1) {
    ctx.beginPath();
    ctx.moveTo(2, -32);
    ctx.lineTo(-7, -10);
    ctx.lineTo(8, 2);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3.8;
    ctx.lineJoin = 'miter';
    ctx.stroke();
  }

  if (crackStage >= 2) {
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.lineTo(-6, 17);
    ctx.lineTo(1, 33);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-7, -10);
    ctx.lineTo(-24, -4);
    ctx.moveTo(8, 2);
    ctx.lineTo(24, -3);
    ctx.moveTo(-6, 17);
    ctx.lineTo(-18, 12);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
  ctx.restore();
}

function wcTwRenderFrame(canvas, ctx, now, dt) {
  wcTwRenderWinFx(dt);

  if (!wcPaused && wcTw.phase === 'rolling') {
    wcTw.rollingElapsed += dt;
    var remRoll = Math.max(0, wcTw.rollingDuration - wcTw.rollingElapsed);
    var fuseElR = document.getElementById('wcRollProgressFill');
    var scopeElR = document.getElementById('wcRuleScopeTag');
    if (fuseElR) {
      fuseElR.style.width = Math.min(100, (wcTw.rollingElapsed / Math.max(0.1, wcTw.rollingDuration)) * 100).toFixed(1) + '%';
    }
    if (!wcTw.rollingLockedBeat) {
      wcTw.rollingTickAccum += dt;
      if (wcTw.rollingTickIdx >= wcTw.rollingMaxTicks || remRoll <= 0.6) {
        wcTw.rollingLockedBeat = true;
        if (wcTw.rollingPendingRule) {
          wcApplyRuleLenDisplay(wcTw.rollingPendingRule);
          var tElLock = document.getElementById('wcRuleTitle');
          if (tElLock) {
            tElLock.classList.remove('wc-roll-tick');
            void tElLock.offsetWidth;
            tElLock.classList.add('wc-roll-tick');
          }
        }
        var tierLock = document.getElementById('wcTierTag');
        if (tierLock) tierLock.innerHTML = '<i class="fa-solid fa-lock"></i> RONDE ' + wcTw.round + ' TERKUNCI · SIAP!';
        var cardLock = document.getElementById('wcRuleCard');
        if (cardLock) {
          cardLock.classList.remove('wc-lock-flash');
          void cardLock.offsetWidth;
          cardLock.classList.add('wc-lock-flash');
        }
        if (window.sounds && typeof window.sounds.playWordClashRuleLock === 'function') {
          window.sounds.playWordClashRuleLock();
        } else if (window.sounds && typeof window.sounds.playFlip === 'function') {
          window.sounds.playFlip(0);
        }
        wcTwUpdateHud();
      } else if (wcTw.rollingTickAccum >= wcTw.rollingTickStep) {
        wcTw.rollingTickAccum -= wcTw.rollingTickStep;
        wcTwStepRouletteVisual(false);
      }
    }
    if (scopeElR) {
      scopeElR.textContent = wcTw.rollingLockedBeat ? ('MULAI ' + Math.max(0.1, remRoll).toFixed(1) + 's') : ('ACAK ' + Math.max(0.1, remRoll).toFixed(1) + 's');
    }
    if (wcTw.rollingElapsed >= wcTw.rollingDuration) {
      wcTwLockAndStartRound();
    }
  } else if (!wcPaused && wcTw.phase === 'playing' && !wcTw.roundTransitionLock) {
    if (wcTw.timerStarted) {
      wcTw.timeLeft = Math.max(0, wcTw.timeLeft - dt);
      var tTextEl = document.getElementById('wcTwTimerText');
      var fuseEl = document.getElementById('wcRollProgressFill');
      if (tTextEl) {
        tTextEl.classList.remove('is-rolling', 'is-waiting', 'is-lag');
        tTextEl.textContent = Math.ceil(wcTw.timeLeft) + 's';
        tTextEl.classList.toggle('is-danger', wcTw.timeLeft <= 5.0);
      }
      if (fuseEl) {
        fuseEl.style.width = Math.max(0, (wcTw.timeLeft / Math.max(1, wcTw.maxTime)) * 100).toFixed(1) + '%';
      }
      if (wcTw.timeLeft <= 0) {
        wcTwStartLagGracePhase();
      }
    }
  } else if (!wcPaused && wcTw.phase === 'lag_grace' && !wcTw.roundTransitionLock) {
    wcTw.lagRemain = Math.max(0, wcTw.lagRemain - dt);
    var tTextLag = document.getElementById('wcTwTimerText');
    var fuseLag = document.getElementById('wcRollProgressFill');
    var scopeLag = document.getElementById('wcRuleScopeTag');
    if (tTextLag) {
      tTextLag.textContent = '+' + Math.max(1, Math.ceil(wcTw.lagRemain)) + 's';
    }
    if (fuseLag) {
      fuseLag.style.width = Math.max(0, (wcTw.lagRemain / Math.max(0.1, wcTw.lagMax)) * 100).toFixed(1) + '%';
    }
    if (scopeLag) {
      scopeLag.textContent = 'JEDA LAG LIVE (+' + Math.max(0.1, wcTw.lagRemain).toFixed(1) + 's)';
    }
    if (wcTw.lagRemain <= 0) {
      wcTwResolveRound();
    }
  }

  var W = 360, H = 360, CX = 180, CY = 180, R = 160;
  var noAnim = document.body.classList.contains('no-animations');
  var isSepia = document.body.classList.contains('theme-sepia');
  var isLowPowerMode = document.body.classList.contains('low-power-mode');

  // Sync native HiDPI backing-store & clear 100% of canvas (eliminates Survival trails & off-center shift)
  if ((wcCanvasRectFrame % 30) === 0 || !wcCanvasCssW || !wcCanvasCssH) {
    var cRect = (typeof canvas.getBoundingClientRect === 'function') ? canvas.getBoundingClientRect() : null;
    if (cRect && cRect.width >= 100 && cRect.height >= 100) {
      wcCanvasCssW = cRect.width;
      wcCanvasCssH = cRect.height;
    }
  }
  wcCanvasRectFrame = (wcCanvasRectFrame + 1) % 30;
  var rawDpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 2;
  var dpr = isLowPowerMode ? Math.min(2, Math.max(1.5, rawDpr)) : Math.min(3, Math.max(2, rawDpr));
  var targetW = Math.round((wcCanvasCssW || 360) * dpr);
  var targetH = Math.round((wcCanvasCssH || 360) * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  var uScale = Math.min(targetW / W, targetH / H);
  var offX = (targetW - W * uScale) * 0.5;
  var offY = (targetH - H * uScale) * 0.5;

  if (typeof ctx.setTransform === 'function') {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, targetW, targetH);
    ctx.setTransform(uScale, 0, 0, uScale, offX, offY);
  } else {
    ctx.clearRect(0, 0, W, H);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = isLowPowerMode ? 'medium' : 'high';

  wcTw.frontier += (wcTw.targetFrontier - wcTw.frontier) * Math.min(1, dt * 8);
  if (wcTw.shakeAmt > 0.1) wcTw.shakeAmt *= 0.86;
  else wcTw.shakeAmt = 0;

  wcTwEnsureBubbles();
  wcTwStepPlayerPhysics(dt, now, noAnim);

  var sx = (!noAnim && wcTw.shakeAmt) ? (Math.random() - 0.5) * wcTw.shakeAmt : 0;
  var sy = (!noAnim && wcTw.shakeAmt) ? (Math.random() - 0.5) * wcTw.shakeAmt : 0;
  ctx.save();
  ctx.translate(sx, sy);

  var fx = CX - R + wcTw.frontier * (R * 2);

  // Soft basin drop shadow beneath circular water pool
  ctx.beginPath();
  ctx.arc(CX, CY + 5, R, 0, Math.PI * 2);
  ctx.fillStyle = isSepia ? 'rgba(58, 43, 28, 0.18)' : 'rgba(0, 0, 0, 0.42)';
  ctx.fill();

  // Circular Water Arena Clip
  ctx.save();
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, Math.PI * 2);
  ctx.clip();

  // 1. Deep Ocean / Lagoon Water Base Gradient
  var waterGrad = ctx.createRadialGradient(CX, CY - 30, 16, CX, CY, R);
  if (isSepia) {
    waterGrad.addColorStop(0, '#d8e7e7');
    waterGrad.addColorStop(0.55, '#bed5d6');
    waterGrad.addColorStop(1, '#9fbec1');
  } else {
    waterGrad.addColorStop(0, '#0f3a57');
    waterGrad.addColorStop(0.58, '#09243a');
    waterGrad.addColorStop(1, '#051422');
  }
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Red (Left) & Blue (Right) Sea Current Territory Tints
  var redGrad = ctx.createLinearGradient(CX - R, 0, fx, 0);
  redGrad.addColorStop(0, isSepia ? 'rgba(225, 29, 72, 0.22)' : 'rgba(254, 44, 85, 0.28)');
  redGrad.addColorStop(1, isSepia ? 'rgba(225, 29, 72, 0.10)' : 'rgba(254, 44, 85, 0.12)');
  ctx.fillStyle = redGrad;
  ctx.fillRect(0, 0, fx, H);

  var blueGrad = ctx.createLinearGradient(fx, 0, CX + R, 0);
  blueGrad.addColorStop(0, isSepia ? 'rgba(2, 132, 199, 0.10)' : 'rgba(14, 165, 233, 0.13)');
  blueGrad.addColorStop(1, isSepia ? 'rgba(2, 132, 199, 0.24)' : 'rgba(14, 165, 233, 0.30)');
  ctx.fillStyle = blueGrad;
  ctx.fillRect(fx, 0, W - fx, H);

  // 3. Flowing Horizontal Water Wave Ribbons (Smooth Ocean Motion, Zero Grid Slop)
  var waveT = noAnim ? 0 : now * 0.0018;
  for (var wi = 0; wi < 5; wi++) {
    var wyBase = CY - 115 + wi * 58;
    ctx.beginPath();
    for (var wx = CX - R; wx <= CX + R; wx += 14) {
      var wy = wyBase + Math.sin(wx * 0.036 + waveT + wi * 1.4) * 5.2 + Math.cos(wx * 0.018 - waveT * 0.7 + wi) * 2.5;
      if (wx === CX - R) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.strokeStyle = isSepia ? 'rgba(255, 255, 255, 0.26)' : 'rgba(186, 230, 253, 0.085)';
    ctx.lineWidth = wi % 2 === 0 ? 2.2 : 1.4;
    ctx.stroke();
  }

  // 4. Gentle Rising Translucent Air Bubbles inside Water Pool
  for (var bui = 0; bui < wcTw.bubbles.length; bui++) {
    var bu = wcTw.bubbles[bui];
    if (!noAnim && !wcPaused) {
      bu.y += bu.vy * dt;
      bu.x += Math.sin(waveT * 1.4 + bu.phase) * 7 * dt;
      if (bu.y < CY - R - 6) {
        bu.y = CY + R + 4;
        bu.x = CX - R + 24 + Math.random() * (R * 2 - 48);
      }
    }
    ctx.save();
    ctx.globalAlpha = bu.alpha;
    ctx.beginPath();
    ctx.arc(bu.x, bu.y, bu.r, 0, Math.PI * 2);
    ctx.strokeStyle = isSepia ? '#ffffff' : '#bae6fd';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bu.x - bu.r * 0.32, bu.y - bu.r * 0.32, Math.max(0.7, bu.r * 0.28), 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  }

  // 5. Expanding Concentric Water Ripples (Player Launches & Frontier Splashes)
  for (var ri = wcTw.ripples.length - 1; ri >= 0; ri--) {
    var rp = wcTw.ripples[ri];
    rp.r += dt * 78;
    rp.alpha -= dt * 1.35;
    if (rp.alpha <= 0 || rp.r >= rp.maxR) { wcTw.ripples.splice(ri, 1); continue; }
    ctx.save();
    ctx.globalAlpha = Math.max(0, rp.alpha);
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
    ctx.strokeStyle = rp.color;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  }

  // 6. Turbulent Sea-Foam Center Frontier Wave (Double Layer Crest)
  ctx.beginPath();
  for (var fy = CY - R; fy <= CY + R; fy += 8) {
    var fWave = noAnim ? 0 : Math.sin(fy * 0.085 + now * 0.0085) * 3.4;
    if (fy === CY - R) ctx.moveTo(fx + fWave, fy);
    else ctx.lineTo(fx + fWave, fy);
  }
  ctx.strokeStyle = isSepia ? 'rgba(255, 255, 255, 0.55)' : 'rgba(186, 230, 253, 0.22)';
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.strokeStyle = isSepia ? '#2f4952' : '#f0f9ff';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Center Clash Emblem Buoy on Frontier Wave
  ctx.beginPath();
  ctx.arc(fx, CY, 11, 0, Math.PI * 2);
  ctx.fillStyle = isSepia ? '#f3ebdd' : '#0b2133';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#fbbf24';
  ctx.stroke();

  // Subtle Upper-Inner Pool Specular Rim Arc
  ctx.beginPath();
  ctx.arc(CX, CY, R - 2.5, -Math.PI * 0.82, -Math.PI * 0.18);
  ctx.strokeStyle = isSepia ? 'rgba(255, 255, 255, 0.50)' : 'rgba(186, 230, 253, 0.20)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Crisp Matte Outer Water Basin Ring
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, Math.PI * 2);
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = isSepia ? 'rgba(54, 86, 96, 0.34)' : 'rgba(125, 211, 252, 0.24)';
  ctx.stroke();

  // Empty arena friendly hint inside circle when 0 players yet
  if (wcTw.redPlayers.length === 0 && wcTw.bluePlayers.length === 0 && !wcTw.shieldShatter) {
    ctx.save();
    ctx.fillStyle = isSepia ? 'rgba(47, 73, 82, 0.65)' : 'rgba(224, 242, 254, 0.62)';
    ctx.font = '800 11px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TIM MERAH', CX - 76, CY);
    ctx.fillText('TIM BIRU', CX + 76, CY);
    ctx.restore();
  }

  // Shockwaves
  for (var swi = wcTw.shockwaves.length - 1; swi >= 0; swi--) {
    var sw = wcTw.shockwaves[swi];
    sw.r += dt * 360;
    sw.alpha -= dt * 1.9;
    if (sw.alpha <= 0) { wcTw.shockwaves.splice(swi, 1); continue; }
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
    ctx.strokeStyle = sw.color;
    ctx.globalAlpha = Math.max(0, sw.alpha);
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Draw Team Avatars (Real TikTok Photo OR Crisp Two-Tone Bold Initial + Short Nickname Pill)
  function drawRoster(roster, team) {
    var ringColor = team === 'red' ? '#ff6b8b' : '#38bdf8';
    var topCol = team === 'red' ? '#fe2c55' : '#0ea5e9';
    var botCol = team === 'red' ? '#9f1239' : '#0369a1';
    var baseRad = wcTwGetRosterRadius(roster.length);

    var twBubbleQueue = [];
    for (var pi = 0; pi < roster.length; pi++) {
      var p = roster[pi];
      var pos = wcTwGetPlayerPos(p);
      var rad = baseRad * (1 + p.pop * 0.24);
      var shakeOffX = p.dupShakeTime > 0 ? Math.sin(p.dupShakeTime * 58) * 5.5 : 0;
      var drawX = pos.x + shakeOffX;
      var dupPal = p.dupShakeTime > 0 ? wcGetRejectPalette('dup', isSepia) : null;

      ctx.save();
      // Subtle floating water shadow under avatar
      ctx.beginPath();
      ctx.ellipse(drawX, pos.y + rad + 2, rad * 0.78, rad * 0.26, 0, 0, Math.PI * 2);
      ctx.fillStyle = isSepia ? 'rgba(30, 52, 58, 0.22)' : 'rgba(2, 10, 20, 0.42)';
      ctx.fill();

      // Avatar circle fill
      ctx.beginPath();
      ctx.arc(drawX, pos.y, rad, 0, Math.PI * 2);
      var avGrad = ctx.createLinearGradient(drawX, pos.y - rad, drawX, pos.y + rad);
      avGrad.addColorStop(0, topCol);
      avGrad.addColorStop(1, botCol);
      ctx.fillStyle = avGrad;
      ctx.fill();

      if (p.photoLoaded && p.photoImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(drawX, pos.y, rad - 1, 0, Math.PI * 2);
        ctx.clip();
        try {
          ctx.drawImage(p.photoImg, drawX - rad, pos.y - rad, rad * 2, rad * 2);
        } catch (e) {}
        ctx.restore();
      } else {
        // Subtle glossy top crescent sheen + crisp bold initial letter
        ctx.beginPath();
        ctx.ellipse(drawX, pos.y - rad * 0.36, rad * 0.56, rad * 0.26, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 ' + Math.round(rad * 0.92) + 'px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.init, drawX, pos.y + 1);
      }

      if (dupPal) {
        ctx.beginPath();
        ctx.arc(drawX, pos.y, rad, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + dupPal.flashRgb + ', ' + Math.min(0.42, p.dupShakeTime * 0.9).toFixed(2) + ')';
        ctx.fill();
      }

      // Crisp team ring (flashes Amber Gold on duplicate rejection)
      ctx.beginPath();
      ctx.arc(drawX, pos.y, rad, 0, Math.PI * 2);
      ctx.lineWidth = dupPal ? 3.0 : 2.4;
      ctx.strokeStyle = dupPal ? dupPal.ring : ringColor;
      ctx.stroke();

      // Compact Team-Harmonized Nickname Tag below Avatar
      var labelTxt = p.shortName || p.name.slice(0, 9);
      ctx.font = '800 8.5px Outfit, "Twemoji Country Flags", sans-serif';
      var lblW = ctx.measureText(labelTxt).width + 9;
      var lblY = pos.y + rad + 8.5;
      var pillBg = team === 'red'
        ? (isSepia ? 'rgba(248, 224, 229, 0.95)' : 'rgba(74, 14, 30, 0.90)')
        : (isSepia ? 'rgba(218, 238, 248, 0.95)' : 'rgba(8, 36, 58, 0.90)');
      var pillTxtCol = team === 'red'
        ? (isSepia ? '#9f1239' : '#fda4af')
        : (isSepia ? '#0369a1' : '#7dd3fc');
      ctx.fillStyle = pillBg;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(drawX - lblW * 0.5, lblY - 6, lblW, 12, 6);
      else ctx.rect(drawX - lblW * 0.5, lblY - 6, lblW, 12);
      ctx.fill();
      ctx.fillStyle = pillTxtCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelTxt, drawX, lblY + 0.5);
      ctx.restore();

      if (p.chatBubble) {
        twBubbleQueue.push({ pl: p, x: drawX, y: pos.y, rad: rad, createdAt: p.chatBubble.createdAt || 0 });
      }
    }
    return twBubbleQueue;
  }
  var twAllBubbles = drawRoster(wcTw.redPlayers, 'red').concat(drawRoster(wcTw.bluePlayers, 'blue'));
  if (twAllBubbles.length > 1) {
    twAllBubbles.sort(function(a, b) { return a.createdAt - b.createdAt; });
  }
  for (var tbi = 0; tbi < twAllBubbles.length; tbi++) {
    var tbo = twAllBubbles[tbi];
    if (typeof wcDrawPlayerSpeechBubble === 'function') {
      wcDrawPlayerSpeechBubble(ctx, tbo.pl, tbo.x, tbo.y, tbo.rad, false, isSepia);
    }
  }

  // Update & Draw Kinetic Word Bolts (Water Skimming Orbs + Foam Trail)
  for (var bi = wcTw.bolts.length - 1; bi >= 0; bi--) {
    var b = wcTw.bolts[bi];
    b.t += dt * 3.8;
    var tt = Math.min(1, b.t);
    var bx = b.x + (b.tx - b.x) * tt;
    var by = b.y + (b.ty - b.y) * tt;
    var prevT = Math.max(0, tt - 0.14);
    var px0 = b.x + (b.tx - b.x) * prevT;
    var py0 = b.y + (b.ty - b.y) * prevT;
    var col = b.isBonus8 ? '#fbbf24' : (b.team === 'red' ? '#fe2c55' : '#38bdf8');

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(px0, py0);
    ctx.lineTo(bx, by);
    ctx.strokeStyle = b.isBonus8 ? 'rgba(251, 191, 36, 0.65)' : 'rgba(224, 242, 254, 0.55)';
    ctx.lineWidth = b.isBonus8 ? 5 : 3.2;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(bx, by, b.isBonus8 ? 6.2 : 4.5, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.restore();

    if (b.t >= 1) {
      if (b.team === 'red') wcTw.redRoundScore += b.pwr;
      else wcTw.blueRoundScore += b.pwr;
      wcTw.shakeAmt = Math.max(wcTw.shakeAmt, b.isBonus8 ? 5.2 : 2.2);
      wcTwSpawnWaterRipple(b.tx, b.ty, b.isBonus8 ? 52 : 34, b.isBonus8 ? '#fde047' : '#e0f2fe');
      wcTwSpawnSparks(b.tx, b.ty, col, b.isBonus8 ? 16 : 9);
      wcTwSpawnFloat(
        b.tx,
        b.ty - 16,
        (b.isBonus8 ? 'CRIT +' : '+') + b.pwr + ' ' + b.word.slice(0, 10),
        b.isBonus8 ? '#1c130b' : '#ffffff',
        b.isBonus8 ? '#f59e0b' : (b.team === 'red' ? '#be123c' : '#0369a1')
      );
      if (window.sounds) {
        if (b.isBonus8 && typeof window.sounds.playGreenChime === 'function') window.sounds.playGreenChime();
        else if (typeof window.sounds.playWordClashSafe === 'function') window.sounds.playWordClashSafe();
      }
      wcTwUpdateHud();
      wcTw.bolts.splice(bi, 1);
    }
  }

  // Impact Sparks & Splash Droplets
  for (var si = wcTw.sparks.length - 1; si >= 0; si--) {
    var s = wcTw.sparks[si];
    s.x += s.vx;
    s.y += s.vy;
    s.vx *= 0.92;
    s.vy *= 0.92;
    s.alpha -= dt * 2.3;
    if (s.alpha <= 0) { wcTw.sparks.splice(si, 1); continue; }
    ctx.save();
    ctx.globalAlpha = Math.max(0, s.alpha);
    ctx.translate(s.x, s.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = s.color;
    ctx.fillRect(-s.size / 2, -s.size / 2, s.size, s.size);
    ctx.restore();
  }

  // High-Contrast Floating Matte Word Pills (Stay 100% crisp for 0.6s, then fade cleanly)
  for (var fi = wcTw.floatTexts.length - 1; fi >= 0; fi--) {
    var ft = wcTw.floatTexts[fi];
    ft.life = (ft.life || 0) + dt;
    ft.y += ft.vy * dt;
    ft.alpha = ft.life < 0.60 ? 1 : Math.max(0, 1 - (ft.life - 0.60) / 0.45);
    if (ft.alpha <= 0) { wcTw.floatTexts.splice(fi, 1); continue; }
    ctx.save();
    ctx.globalAlpha = ft.alpha;
    ctx.font = '900 10.5px Outfit, sans-serif';
    var tw = ctx.measureText(ft.text).width + 16;
    var px = Math.max(tw / 2 + 10, Math.min(W - tw / 2 - 10, ft.x));
    var py = Math.max(20, ft.y);

    // Subtle elevation shadow for crisp separation over water & avatars
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(px - tw / 2, py - 9, tw, 21, 999);
    else ctx.rect(px - tw / 2, py - 9, tw, 21);
    ctx.fill();

    ctx.fillStyle = ft.bg;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(px - tw / 2, py - 11, tw, 21, 999);
    else ctx.rect(px - tw / 2, py - 11, tw, 21);
    ctx.fill();

    ctx.fillStyle = ft.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ft.text, px, py);
    ctx.restore();
  }

  // Cinematic 2.6-Second Center Shield Shatter Choreography
  if (wcTw.shieldShatter) {
    var sh = wcTw.shieldShatter;
    sh.t += dt;
    var st = sh.t;

    var dimA = st < 0.20 ? (st / 0.20) * 0.44 : (st > 2.25 ? Math.max(0, (1 - (st - 2.25) / 0.35) * 0.44) : 0.44);
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = isSepia ? ('rgba(66, 52, 40, ' + (dimA * 0.6).toFixed(2) + ')') : ('rgba(6, 10, 18, ' + dimA.toFixed(2) + ')');
    ctx.fill();
    ctx.restore();

    if (st < 0.95) {
      var sc = 1.48;
      if (st < 0.22) sc = 0.35 + (st / 0.22) * 1.20;
      else if (st < 0.28) sc = 1.55 - ((st - 0.22) / 0.06) * 0.07;
      else if (st >= 0.60) sc = 1.48 + ((st - 0.60) / 0.35) * 0.14 + Math.sin(st * 90) * 0.04;

      var crackStage = st >= 0.60 ? 2 : (st >= 0.26 ? 1 : 0);
      if (crackStage === 1 && !sh.stage1Sparked) {
        sh.stage1Sparked = true;
        wcTw.shakeAmt = 5;
        wcTwSpawnSparks(CX, CY - 10, '#fbbf24', 10);
        if (window.sounds && typeof window.sounds.playWordClashBump === 'function') window.sounds.playWordClashBump();
      }
      if (crackStage === 2 && !sh.stage2Sparked) {
        sh.stage2Sparked = true;
        wcTw.shakeAmt = 8;
        wcTwSpawnSparks(CX, CY + 4, '#ffffff', 14);
        if (window.sounds && typeof window.sounds.playWordClashBump === 'function') window.sounds.playWordClashBump();
      }

      var vib = noAnim ? 0 : (crackStage === 2 ? 9 : (crackStage === 1 ? 4 : 0));
      wcTwDrawVectorShield(ctx, CX + (Math.random() - 0.5) * vib, CY + (Math.random() - 0.5) * vib, sc, sh.color, sh.dark, crackStage);
    } else {
      if (!sh.exploded) {
        sh.exploded = true;
        if (sh.team === 'blue') wcTw.blueHp = sh.remHp;
        else wcTw.redHp = sh.remHp;
        wcTwTriggerHeaderShieldBreak(sh.team, sh.remHp);

        wcTw.shakeAmt = 13;
        wcTwSpawnShieldShards(sh);
        wcTwSpawnSparks(CX, CY, '#fbbf24', 28);
        wcTw.shockwaves.push({ x: CX, y: CY, r: 24, maxR: R + 18, color: sh.color, alpha: 0.95 });
        wcTw.shockwaves.push({ x: CX, y: CY, r: 10, maxR: R + 8, color: '#fbbf24', alpha: 0.85 });
        if (window.sounds && typeof window.sounds.playWordClashKo === 'function') {
          window.sounds.playWordClashKo();
        }
      }

      for (var ki = 0; ki < sh.shards.length; ki++) {
        var sd = sh.shards[ki];
        sd.x += sd.vx;
        sd.y += sd.vy;
        sd.vy += 0.125;
        sd.vx *= 0.988;
        sd.rot += sd.vrot;
        sd.tilt += sd.vtilt;
        if (st > 1.75) sd.alpha = Math.max(0, sd.alpha - dt * 1.45);

        ctx.save();
        ctx.globalAlpha = sd.alpha;
        ctx.translate(sd.x, sd.y);
        ctx.rotate(sd.rot);
        ctx.scale(1, Math.cos(sd.tilt));
        ctx.beginPath();
        ctx.moveTo(sd.pts[0][0], sd.pts[0][1]);
        for (var ptIdx = 1; ptIdx < sd.pts.length; ptIdx++) ctx.lineTo(sd.pts[ptIdx][0], sd.pts[ptIdx][1]);
        ctx.closePath();
        ctx.fillStyle = sd.color;
        ctx.fill();
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = 'rgba(255,255,255,0.72)';
        ctx.stroke();
        ctx.restore();
      }

      if (st >= 1.04) {
        var banAlpha = st < 1.20 ? (st - 1.04) / 0.16 : (st > 2.28 ? Math.max(0, 1 - (st - 2.28) / 0.30) : 1);
        var banScale = st < 1.22 ? (0.86 + ((st - 1.04) / 0.18) * 0.14) : 1;
        var teamLabel = sh.team === 'red' ? 'MERAH' : 'BIRU';
        var mainTxt = 'PERISAI ' + teamLabel + ' HANCUR!';
        var subTxt = sh.remHp === 0
          ? 'SEMUA PERISAI LUDES — KNOCKOUT!'
          : (sh.remHp === 1 ? 'MATCH POINT! SISA 1 PERISAI!' : ('SISA ' + sh.remHp + ' PERISAI'));

        ctx.save();
        ctx.globalAlpha = Math.max(0, banAlpha);
        ctx.translate(CX, CY);
        ctx.scale(banScale, banScale);
        var bw = 270, bh = 58;
        var bbx = -bw / 2, bby = -bh / 2;
        ctx.fillStyle = isSepia ? '#f3ebdd' : '#141c2c';
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') ctx.roundRect(bbx, bby, bw, bh, 15);
        else ctx.rect(bbx, bby, bw, bh);
        ctx.fill();
        ctx.fillStyle = sh.color;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') ctx.roundRect(bbx, bby + bh - 4.5, bw, 4.5, [0, 0, 15, 15]);
        else ctx.rect(bbx, bby + bh - 4.5, bw, 4.5);
        ctx.fill();

        ctx.fillStyle = sh.color;
        ctx.font = '900 14.5px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(mainTxt, 0, bby + 21);

        ctx.fillStyle = sh.remHp <= 1 ? '#f59e0b' : (isSepia ? '#4a3829' : '#e2e8f0');
        ctx.font = '800 11px Outfit, sans-serif';
        ctx.fillText(subTxt, 0, bby + 40);
        ctx.restore();
      }
    }

    if (st >= 2.60) wcTw.shieldShatter = null;
  }

  ctx.restore();
}

function setWordClashBattleFormat(fmt, e) {
  if (e) e.stopPropagation();
  var target = (fmt === 'teamwar') ? 'teamwar' : ((fmt === 'duo') ? 'duo' : 'survival');
  if (wcSettings.battleFormat === target) {
    syncWordClashSettingsUI();
    return;
  }
  wcSettings.battleFormat = target;
  wcSaveSettings();
  wcClearTimers();
  wcClearBotTimers();
  wcTwStopAll();
  if (typeof wcDuoResetState === 'function') wcDuoResetState();
  wcCanvasRectFrame = 0;
  if (wcConfettiRafId) {
    cancelAnimationFrame(wcConfettiRafId);
    wcConfettiRafId = null;
  }
  var champOv = document.getElementById('wcChampOverlay');
  if (champOv) champOv.classList.remove('show');
  var koOv = document.getElementById('wcKoOverlay');
  if (koOv) koOv.classList.remove('show');

  syncWordClashSettingsUI();
  if (currentGameMode === 'wordclash') {
    if (target === 'teamwar') {
      wcStopMiniW500Timers();
      wcTwStartNewMatch();
    } else {
      var _fmtDictLang = (typeof normalizeDictLang === 'function')
        ? normalizeDictLang((typeof lastLang !== 'undefined' && lastLang) ? lastLang : (localStorage.getItem('wordle_lang') || 'id'))
        : 'id';
      if ((!wordsLoaded || loadedDictLang !== _fmtDictLang || !fullValidDictionary || fullValidDictionary.size < 100) && typeof loadWordLists === 'function') {
        loadWordLists(_fmtDictLang).catch(function(err) { console.error('[WordClash] Dictionary reload failed:', err); });
      }
      wcInitMiniW500Puzzle(false);
      resetWordClashArena();
    }
    if (!wcRafId) {
      wcLastFrameTs = performance.now();
      wcRafId = requestAnimationFrame(wcRenderLoop);
    }
  }
  if (typeof showToast === 'function') {
    var toastMsg = target === 'teamwar'
      ? 'Format Word Clash: Team War (3 Perisai)'
      : (target === 'duo'
        ? 'Format Word Clash: Duo Berpasangan (Saling Gendong + Shield Duo)'
        : 'Format Word Clash: Survival');
    showToast(toastMsg, 1900);
  }
}

function toggleWordClashBattleFormat(e) {
  if (e) e.stopPropagation();
  var nextFmt = wcIsTeamWarActive() ? 'survival' : ((typeof wcIsDuoActive === 'function' && wcIsDuoActive()) ? 'teamwar' : 'duo');
  setWordClashBattleFormat(nextFmt, e);
}

function setWordClashTeamWarContrib(mode, e) {
  if (e) e.stopPropagation();
  var valid = { free: 'Bebas (Cooldown 2.5d)', max3: 'Maks. 3 Kata/Ronde', one: '1 Kata/Ronde' };
  wcSettings.teamWarContrib = valid[mode] ? mode : 'free';
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (wcIsTeamWarActive()) wcTwUpdateHud();
  if (typeof showToast === 'function') {
    showToast('Batas Kata Team War: ' + valid[wcSettings.teamWarContrib], 1600);
  }
}

function setWordClashTeamWarDuration(sec, e) {
  if (e) e.stopPropagation();
  var val = Math.max(10, Math.min(60, parseInt(sec, 10) || 25));
  wcSettings.teamWarDuration = val;
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (wcIsTeamWarActive() && (wcTw.phase === 'playing' || wcTw.phase === 'rolling') && !wcTw.roundTransitionLock) {
    wcTw.maxTime = val;
    wcTw.timeLeft = wcTw.timerStarted ? Math.min(wcTw.timeLeft, val) : val;
    wcTwUpdateHud();
  }
  if (typeof showToast === 'function') {
    showToast('Durasi Ronde Team War: ' + val + ' Detik', 1500);
  }
}

function setWordClashTeamWarShields(cnt, e) {
  if (e) e.stopPropagation();
  var val = (parseInt(cnt, 10) === 5) ? 5 : 3;
  wcSettings.teamWarShields = val;
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (wcIsTeamWarActive() && currentGameMode === 'wordclash') {
    wcTwStartNewMatch();
  }
  if (typeof showToast === 'function') {
    showToast('Perisai HP Team War: ' + val + ' Perisai', 1600);
  }
}

function stopWordClashEngine() {
  wcClearTimers();
  wcClearBotTimers();
  wcStopMiniW500Timers();
  wcTwStopAll();
  wcBotDemoActive = false;
  wcUpdateBotButtonsUI();
  if (wcRafId) {
    cancelAnimationFrame(wcRafId);
    wcRafId = null;
  }
  if (wcConfettiRafId) {
    cancelAnimationFrame(wcConfettiRafId);
    wcConfettiRafId = null;
  }
  wcPaused = false;
  wcPausedAtTs = 0;
  wcPhase = 'idle';
}

function initWordClashGame(forceReset) {
  var targetDictLang = (typeof normalizeDictLang === 'function')
    ? normalizeDictLang((typeof lastLang !== 'undefined' && lastLang) ? lastLang : (localStorage.getItem('wordle_lang') || 'id'))
    : 'id';
  if ((!wordsLoaded || loadedDictLang !== targetDictLang || !fullValidDictionary || fullValidDictionary.size < 100) && typeof loadWordLists === 'function') {
    loadWordLists(targetDictLang).catch(function(e) { console.error('[WordClash] Dictionary reload failed:', e); });
  }
  syncWordClashSettingsUI();
  if (wcIsTeamWarActive()) {
    wcStopMiniW500Timers();
    if (forceReset || wcTw.phase === 'idle') {
      wcTwStartNewMatch();
    } else {
      wcTwUpdateHud();
    }
  } else {
    wcTwStopAll();
    wcInitMiniW500Puzzle(false);
    if (forceReset || wcPhase === 'idle') {
      resetWordClashArena();
    } else {
      renderWordClashHof();
      renderWordClashKoMarquee();
      wcUpdateHud();
    }
  }
  if (!wcRafId) {
    wcLastFrameTs = performance.now();
    wcRafId = requestAnimationFrame(wcRenderLoop);
  }
}

// Expose Word Clash handlers globally
window.initWordClashGame = initWordClashGame;
window.stopWordClashEngine = stopWordClashEngine;
window.processWordClashChat = processWordClashChat;
window.triggerWordClashPrimaryAction = triggerWordClashPrimaryAction;
window.toggleWordClashBotDemo = toggleWordClashBotDemo;
window.resetWordClashArena = resetWordClashArena;
window.resetWordClashHof = resetWordClashHof;
window.resetWordClashMiniW500Hof = resetWordClashMiniW500Hof;
window.setWordClashSettingsTab = setWordClashSettingsTab;
window.setWordClashJoinMode = setWordClashJoinMode;
window.setWordClashJoinKeyword = setWordClashJoinKeyword;
window.setWordClashLobbyDuration = setWordClashLobbyDuration;
window.setWordClashBaseTime = setWordClashBaseTime;
window.setWordClashTimeStep = setWordClashTimeStep;
window.setWordClashMinTime = setWordClashMinTime;
window.setWordClashMaxPlayers = setWordClashMaxPlayers;
window.setWordClashUniqueScope = setWordClashUniqueScope;
window.setWordClashLagGrace = setWordClashLagGrace;
window.setWordClashArenaTheme = setWordClashArenaTheme;
window.setWordClashStreakStyle = setWordClashStreakStyle;
window.setWordClashMiniW500Layout = setWordClashMiniW500Layout;
window.setWordClashMiniSideGameMode = setWordClashMiniSideGameMode;
window.setWordClashMiniW500RevealSec = setWordClashMiniW500RevealSec;
window.wcRefreshMiniW500ForLang = wcRefreshMiniW500ForLang;
window.wcMiniW500NextPuzzle = wcMiniW500NextPuzzle;
window.wcMiniW500RevealColorsNow = wcMiniW500RevealColorsNow;
window.wcMiniW500RevealAnswer = wcMiniW500RevealAnswer;
window.syncWordClashSettingsUI = syncWordClashSettingsUI;
window.wcStartLagGracePhase = wcStartLagGracePhase;
window.wcAdvanceFromMemorial = wcAdvanceFromMemorial;
window.toggleWordClashHostDock = toggleWordClashHostDock;
window.setWordClashHostDockCollapsed = setWordClashHostDockCollapsed;
window.toggleWordClashRuleGroup = toggleWordClashRuleGroup;
window.applyWordClashRulePreset = applyWordClashRulePreset;
window.renderWordClashRuleCategoryPanel = renderWordClashRuleCategoryPanel;
window.toggleWordClashPause = toggleWordClashPause;
window.rerollWordClashRule = rerollWordClashRule;
window.extendWordClashTime = extendWordClashTime;
window.setWordClashBattleFormat = setWordClashBattleFormat;
window.toggleWordClashBattleFormat = toggleWordClashBattleFormat;
window.setWordClashTeamWarContrib = setWordClashTeamWarContrib;
window.setWordClashTeamWarDuration = setWordClashTeamWarDuration;
window.setWordClashTeamWarShields = setWordClashTeamWarShields;
