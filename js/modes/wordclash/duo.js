// ============================================================
// WORD CLASH — MODE DUO BERPASANGAN (DUO SURVIVAL: SALING GENDONG + PERISAI KOMPAK)
// Clean modular engine layered natively over Survival + Aquarium Cupang / Classic Arena!
// ============================================================

var WC_DUO_PALETTES = [
  { hex: '#fe2c55', soft: 'rgba(254, 44, 85, 0.45)',  label: 'Merah' },
  { hex: '#0ea5e9', soft: 'rgba(14, 165, 233, 0.45)', label: 'Biru' },
  { hex: '#f59e0b', soft: 'rgba(245, 158, 11, 0.45)', label: 'Emas' },
  { hex: '#10b981', soft: 'rgba(16, 185, 129, 0.45)', label: 'Hijau' },
  { hex: '#ec4899', soft: 'rgba(236, 72, 153, 0.45)', label: 'Pink' },
  { hex: '#f97316', soft: 'rgba(249, 115, 22, 0.45)', label: 'Oranye' },
  { hex: '#14b8a6', soft: 'rgba(20, 184, 166, 0.45)', label: 'Tosca' },
  { hex: '#eab308', soft: 'rgba(234, 179, 8, 0.45)',  label: 'Kuning' },
  { hex: '#3b82f6', soft: 'rgba(59, 130, 246, 0.45)', label: 'Kobalt' },
  { hex: '#84cc16', soft: 'rgba(132, 204, 22, 0.45)', label: 'Lime' },
  { hex: '#ef4444', soft: 'rgba(239, 68, 68, 0.45)',  label: 'Delima' },
  { hex: '#d97706', soft: 'rgba(217, 119, 6, 0.45)',  label: 'Madu' }
];

var wcDuoState = {
  pairs: [],
  playerToPairId: {},
  pendingRequests: {}, // requesterKey -> targetKey
  nextPairNum: 1
};

function wcIsDuoActive() {
  return !!(wcSettings && wcSettings.battleFormat === 'duo');
}

function wcDuoNormKey(id) {
  return String(id || '').replace(/^@+/, '').trim().toLowerCase();
}

function wcDuoResetState() {
  wcDuoState.pairs = [];
  wcDuoState.playerToPairId = {};
  wcDuoState.pendingRequests = {};
  wcDuoState.nextPairNum = 1;
}

function wcDuoGetPairById(pairId) {
  if (!pairId) return null;
  for (var i = 0; i < wcDuoState.pairs.length; i++) {
    if (wcDuoState.pairs[i].id === pairId) return wcDuoState.pairs[i];
  }
  return null;
}

function wcDuoGetPlayerPair(playerOrId) {
  var pid = (typeof playerOrId === 'object' && playerOrId) ? playerOrId.id : playerOrId;
  var key = wcDuoNormKey(pid);
  if (!key) return null;
  var pairId = wcDuoState.playerToPairId[key];
  return wcDuoGetPairById(pairId);
}

function wcDuoGetPartner(player) {
  if (!player) return null;
  var pair = wcDuoGetPlayerPair(player);
  if (!pair) return null;
  var myKey = wcDuoNormKey(player.id);
  for (var i = 0; i < pair.memberIds.length; i++) {
    var otherId = pair.memberIds[i];
    if (wcDuoNormKey(otherId) !== myKey) {
      for (var j = 0; j < wcPlayers.length; j++) {
        if (wcPlayers[j] && wcDuoNormKey(wcPlayers[j].id) === wcDuoNormKey(otherId)) {
          return wcPlayers[j];
        }
      }
    }
  }
  return null;
}

function wcDuoGetPairMembers(pair) {
  var out = [];
  if (!pair || !Array.isArray(pair.memberIds)) return out;
  for (var i = 0; i < pair.memberIds.length; i++) {
    var k = wcDuoNormKey(pair.memberIds[i]);
    for (var j = 0; j < wcPlayers.length; j++) {
      if (wcPlayers[j] && wcDuoNormKey(wcPlayers[j].id) === k) {
        out.push(wcPlayers[j]);
        break;
      }
    }
  }
  return out;
}

function wcDuoGetAlivePairs() {
  var out = [];
  for (var i = 0; i < wcDuoState.pairs.length; i++) {
    var pr = wcDuoState.pairs[i];
    var mems = wcDuoGetPairMembers(pr);
    var anyAlive = mems.some(function(m) { return m && m.alive; });
    pr.alive = anyAlive;
    if (anyAlive) out.push(pr);
  }
  return out;
}

function wcDuoCreatePair(pA, pB, isRequestedMatch) {
  if (!pA || !pB || pA === pB) return null;
  var kA = wcDuoNormKey(pA.id);
  var kB = wcDuoNormKey(pB.id);
  if (wcDuoState.playerToPairId[kA] || wcDuoState.playerToPairId[kB]) return null;

  var num = wcDuoState.nextPairNum++;
  var pal = WC_DUO_PALETTES[(num - 1) % WC_DUO_PALETTES.length];
  var pairId = 'duo_' + num;
  var totalAns = {};
  var carryCnt = {};
  totalAns[kA] = 0;
  totalAns[kB] = 0;
  carryCnt[kA] = 0;
  carryCnt[kB] = 0;

  var pair = {
    id: pairId,
    num: num,
    color: pal.hex,
    softColor: pal.soft,
    memberIds: [pA.id, pB.id],
    shield: 0,
    roundAnswered: [],
    totalAnswers: totalAns,
    carryCount: carryCnt,
    alive: true
  };
  wcDuoState.pairs.push(pair);
  wcDuoState.playerToPairId[kA] = pairId;
  wcDuoState.playerToPairId[kB] = pairId;
  delete wcDuoState.pendingRequests[kA];
  delete wcDuoState.pendingRequests[kB];

  pA.duoPairId = pairId; pA.duoNum = num; pA.duoColor = pal.hex; pA.duoAnsweredSelf = false; pA.duoCarriedThisRound = false;
  pB.duoPairId = pairId; pB.duoNum = num; pB.duoColor = pal.hex; pB.duoAnsweredSelf = false; pB.duoCarriedThisRound = false;

  // Nudge newly formed partners smoothly closer together
  var mx = (pA.x + pB.x) * 0.5;
  var my = (pA.y + pB.y) * 0.5;
  pA.vx += (mx - pA.x) * 0.025;
  pA.vy += (my - pA.y) * 0.025;
  pB.vx += (mx - pB.x) * 0.025;
  pB.vy += (my - pB.y) * 0.025;

  if (typeof wcSpawnBurst === 'function') {
    wcSpawnBurst(mx, my, pal.hex, 10, 3.0);
  }
  if (typeof wcIsAquariumTheme === 'function' && wcIsAquariumTheme() && typeof wcAqSpawnFloatTag === 'function') {
    wcAqSpawnFloatTag(mx, Math.max(WC_AQ_WATER_TOP + 22, my - 18), (isRequestedMatch ? 'DUO #' + num + ' JODOH!' : 'DUO #' + num + '!'), pal.hex, '#ffffff');
  }
  return pair;
}

function wcDuoFindUnpairedPlayers(excludeKey) {
  var out = [];
  for (var i = 0; i < wcPlayers.length; i++) {
    var p = wcPlayers[i];
    if (!p || !p.alive) continue;
    var k = wcDuoNormKey(p.id);
    if (k === excludeKey) continue;
    if (!wcDuoState.playerToPairId[k]) out.push(p);
  }
  return out;
}

// Called right after a player joins the lobby/arena in Duo mode
function wcDuoOnPlayerJoined(player, requestedPartnerRaw) {
  if (!wcIsDuoActive() || !player) return null;
  var myKey = wcDuoNormKey(player.id);
  if (wcDuoState.playerToPairId[myKey]) return wcDuoGetPlayerPair(player);

  var reqKey = wcDuoNormKey(requestedPartnerRaw);
  if (reqKey && reqKey !== myKey) {
    wcDuoState.pendingRequests[myKey] = reqKey;
    // Check if requested target is already in arena and unpaired
    var reqTarget = wcPlayers.find(function(p) {
      if (!p || !p.alive) return false;
      var pk = wcDuoNormKey(p.id);
      var pn = wcDuoNormKey(p.name);
      return (pk === reqKey || pn === reqKey) && !wcDuoState.playerToPairId[pk];
    });
    if (reqTarget) {
      return wcDuoCreatePair(player, reqTarget, true);
    }
    if (typeof wcIsAquariumTheme === 'function' && wcIsAquariumTheme() && typeof wcAqSpawnFloatTag === 'function') {
      wcAqSpawnFloatTag(player.x, player.y - (player.r || 15) - 10, 'TUNGGU @' + reqKey.slice(0, 9), '#0f172a', '#fde047');
    }
    return null;
  }

  // 1. Check if someone already requested this player!
  var myNameKey = wcDuoNormKey(player.name);
  for (var requesterKey in wcDuoState.pendingRequests) {
    if (!Object.prototype.hasOwnProperty.call(wcDuoState.pendingRequests, requesterKey)) continue;
    var wanted = wcDuoState.pendingRequests[requesterKey];
    if ((wanted === myKey || (myNameKey && wanted === myNameKey)) && !wcDuoState.playerToPairId[requesterKey]) {
      var reqPl = wcPlayers.find(function(p) { return p && p.alive && wcDuoNormKey(p.id) === requesterKey; });
      if (reqPl) return wcDuoCreatePair(reqPl, player, true);
    }
  }

  // 2. Auto-pair with the earliest unpaired player who is NOT waiting on a specific friend
  var waiting = wcDuoFindUnpairedPlayers(myKey);
  for (var wi = 0; wi < waiting.length; wi++) {
    var cand = waiting[wi];
    var ck = wcDuoNormKey(cand.id);
    if (!wcDuoState.pendingRequests[ck]) {
      return wcDuoCreatePair(cand, player, false);
    }
  }
  return null;
}

// Parse `!duo @username` or `<joinKeyword> @username` in Lobby/R1 Rolling
function wcDuoTryHandleLobbyCommand(trimmed, userId, displayName, avatarUrl) {
  if (!wcIsDuoActive()) return false;
  if (wcPhase !== 'lobby' && !(wcPhase === 'rolling' && wcRouletteRoundNum === 1)) return false;

  // Pattern A: `!duo @teman` or `!pair @teman`
  var mDuo = trimmed.match(/^!(?:duo|pair|partner|jodoh)\s+@?([a-zA-Z0-9._-]+)$/i);
  // Pattern B: `<joinKeyword> @teman` (e.g. `IKUT @budi`, `JOIN @siti`, `IKAN @ani`)
  var targetRaw = '';
  if (mDuo) {
    targetRaw = mDuo[1];
  } else {
    var parts = trimmed.split(/\s+/);
    if (parts.length === 2 && parts[1].charAt(0) === '@' && typeof wcMatchesJoinKeyword === 'function' && wcMatchesJoinKeyword(parts[0])) {
      targetRaw = parts[1].replace(/^@+/, '');
    }
  }
  if (!targetRaw) return false;

  var key = wcDuoNormKey(userId);
  var existing = wcPlayers.find(function(p) { return p && wcDuoNormKey(p.id) === key; });
  if (!existing) {
    if (wcPlayers.length >= wcSettings.maxPlayers) return true;
    existing = wcSpawnPlayerObj(userId, displayName, avatarUrl, false);
    wcPlayers.push(existing);
    wcRescaleAliveRadii();
    wcSpawnBurst(existing.x, existing.y, '#ec4899', 8, 2.8);
    if (window.sounds && typeof window.sounds.playKey === 'function') window.sounds.playKey();
  }

  // If not yet paired, try pairing with requested partner
  if (!wcDuoState.playerToPairId[key]) {
    wcDuoOnPlayerJoined(existing, targetRaw);
  }
  wcUpdateHud();
  if (wcPhase === 'lobby') {
    if (wcPlayers.length >= Math.max(4, wcSettings.maxPlayers)) {
      wcSetupRound(1);
    } else {
      wcMaybeStartAutoLobbyCountdown();
    }
  }
  return true;
}

// Finalize all pairings right when Round 1 starts (pairs leftover players & spawns 1 friendly Bot partner if odd count!)
function wcDuoFinalizePairsForMatch() {
  if (!wcIsDuoActive()) return;
  var unpaired = wcDuoFindUnpairedPlayers('');
  // Pair any remaining unpaired players sequentially
  while (unpaired.length >= 2) {
    var a = unpaired.shift();
    var b = unpaired.shift();
    wcDuoCreatePair(a, b, false);
  }
  // If 1 odd player remains, spawn a friendly Bot Partner so nobody plays alone!
  if (unpaired.length === 1) {
    var solo = unpaired[0];
    var usedIds = {};
    for (var i = 0; i < wcPlayers.length; i++) usedIds[wcDuoNormKey(wcPlayers[i].id)] = true;
    var botName = 'Bestie';
    if (typeof WC_BOT_ROSTER !== 'undefined' && Array.isArray(WC_BOT_ROSTER)) {
      for (var bi = 0; bi < WC_BOT_ROSTER.length; bi++) {
        var candId = 'bot_duo_' + WC_BOT_ROSTER[bi].toLowerCase();
        if (!usedIds[candId]) { botName = WC_BOT_ROSTER[bi]; break; }
      }
    }
    var botPartner = wcSpawnPlayerObj('bot_duo_' + botName.toLowerCase() + '_' + Date.now().toString(36).slice(-3), botName + ' (Bot)', '', true);
    wcPlayers.push(botPartner);
    wcRescaleAliveRadii();
    wcDuoCreatePair(solo, botPartner, false);
  }
}

// Called at start of every round inside wcSetupRound
function wcDuoOnRoundSetup(roundNum) {
  if (!wcIsDuoActive()) return;
  if (roundNum === 1) {
    wcDuoFinalizePairsForMatch();
  }
  for (var i = 0; i < wcDuoState.pairs.length; i++) {
    wcDuoState.pairs[i].roundAnswered = [];
  }
  for (var j = 0; j < wcPlayers.length; j++) {
    if (!wcPlayers[j]) continue;
    wcPlayers[j].duoAnsweredSelf = false;
    wcPlayers[j].duoCarriedThisRound = false;
  }
}

// Perisai Kompak earning window (strict): ONLY Round 3–4 (Tier 2 Sedang, 5+ letters) while > 2 alive pairs remain.
// Round 1–2 (Tier 1 Mudah) is warm-up / Saling Gendong only; Round 5+ or <= 2 pairs is Sudden Death (no new shields).
function wcDuoCanEarnShield() {
  if (!wcIsDuoActive()) return false;
  return (wcRoundNumber >= 3 && wcRoundNumber <= 4) && (wcDuoGetAlivePairs().length > 2);
}

// Sudden Death in Duo Mode: <= 2 alive pairs OR Round >= 5 (no new shields granted, shields don't auto-save final 2 duos)
function wcDuoIsSuddenDeath() {
  if (!wcIsDuoActive()) return false;
  return (wcRoundNumber >= 5) || (wcDuoGetAlivePairs().length <= 2);
}

// Called from wcMarkPlayerSafe when a player answers a valid word in Duo Mode!
// Handles BOTH:
//   1) 1st answer in Duo -> saves BOTH partners ("GENDONG!")
//   2) 2nd answer in Duo (by already-carried partner) -> "DUO KOMPAK! +PERISAI"
function wcDuoHandlePlayerAnswer(player, word) {
  if (!wcIsDuoActive() || !player || !player.alive) return false;
  if (player.duoAnsweredSelf) return false;

  var pair = wcDuoGetPlayerPair(player);
  if (!pair) return false;
  var myKey = wcDuoNormKey(player.id);
  var partner = wcDuoGetPartner(player);
  var isSecondAnswer = (pair.roundAnswered.length >= 1);

  player.duoAnsweredSelf = true;
  player.safe = true;
  player.word = word;
  player.popScale = 1.42;
  player.safeFlashTime = 0.65;
  if (pair.roundAnswered.indexOf(myKey) === -1) pair.roundAnswered.push(myKey);
  pair.totalAnswers[myKey] = (pair.totalAnswers[myKey] || 0) + 1;
  wcUsedWords.add(word);
  if (!wcTimerStarted) wcTimerStarted = true;

  var isAq = (typeof wcIsAquariumTheme === 'function') && wcIsAquariumTheme();
  if (!isSecondAnswer) {
    // FIRST ANSWER: Saling Gendong! Pull partner safely into the Safe Zone too!
    pair.carryCount[myKey] = (pair.carryCount[myKey] || 0) + 1;
    if (partner && partner.alive && !partner.safe) {
      partner.safe = true;
      partner.duoCarriedThisRound = true;
      partner.popScale = 1.28;
      partner.safeFlashTime = 0.55;
      if (isAq) {
        partner.vy = -2.45;
        partner.vx += (player.x - partner.x) * 0.03;
        wcAqSpawnSplash(partner.x, partner.y, pair.color, 8, false);
        wcAqSpawnFloatTag(partner.x, partner.y - (partner.r || 15) - 6, 'DIGENDONG!', '#16a34a', '#ffffff');
      } else {
        partner.vx += (player.x - partner.x) * 0.03;
        partner.vy += (player.y - partner.y) * 0.03;
      }
      wcSpawnBurst(partner.x, partner.y, pair.color, 8, 2.8);
    }
    if (isAq) {
      player.vy = -2.6;
      wcAqSpawnSplash(player.x, player.y, '#4ade80', 10, false);
      wcAqSpawnFloatTag(player.x, player.y - (player.r || 15) - 6, partner && partner.alive ? 'GENDONG! +AMAN' : '+AMAN!', '#f59e0b', '#0f172a');
      wcAqState.rings.push({ x: player.x, y: WC_AQ_DIVIDER_Y, r: 4, maxR: 28, alpha: 0.85, color: pair.color, lw: 2.0 });
    }
    wcShockwaves.push({ x: player.x, y: player.y, r: player.r * 0.85, maxR: Math.max(88, player.r * 4.4), alpha: 0.92, color: pair.color });
    wcSpawnBurst(player.x, player.y, '#22c55e', 14, 3.8);
    wcSpawnFloatingPill(player, word, false);
  } else {
    // SECOND ANSWER (2/2): DUO KOMPAK! Grant +1 Perisai Kompak (max 1, strictly Round 3–4 while >2 Duos remain)
    var grantedShield = false;
    if (pair.shield < 1 && wcDuoCanEarnShield()) {
      pair.shield = 1;
      grantedShield = true;
    }
    var tagLbl = grantedShield ? 'KOMPAK! +PERISAI' : 'DUO KOMPAK!';
    if (isAq) {
      wcAqSpawnSplash(player.x, player.y, '#fde047', 12, false);
      wcAqSpawnFloatTag(player.x, player.y - (player.r || 15) - 8, tagLbl, '#0ea5e9', '#ffffff');
    }
    wcShockwaves.push({ x: player.x, y: player.y, r: player.r * 0.7, maxR: Math.max(96, player.r * 4.8), alpha: 0.95, color: '#fde047' });
    wcSpawnBurst(player.x, player.y, '#fde047', 16, 4.0);
    if (partner && partner.alive) {
      partner.popScale = 1.30;
      wcSpawnBurst(partner.x, partner.y, '#fde047', 10, 3.0);
    }
    wcSpawnFloatingPill(player, word, false);
  }

  // SFX
  var nowMs = Date.now();
  if (nowMs - wcLastSafeSoundTs > 140) {
    wcLastSafeSoundTs = nowMs;
    if (isSecondAnswer && window.sounds && typeof window.sounds.playGreenChime === 'function') {
      window.sounds.playGreenChime();
    } else if (isAq && window.sounds && typeof window.sounds.playWordClashAquariumSafe === 'function') {
      window.sounds.playWordClashAquariumSafe(pair.roundAnswered.length);
    } else if (window.sounds && typeof window.sounds.playWordClashSafe === 'function') {
      window.sounds.playWordClashSafe(pair.roundAnswered.length);
    } else if (window.sounds && typeof window.sounds.playGreenChime === 'function') {
      window.sounds.playGreenChime();
    }
  }

  wcUpdateHud();

  // Smart fast-forward:
  // - Outside Round 3–4 (when shields cannot be earned), fast-forward as soon as every alive player is safe.
  // - Inside Round 3–4 (shield window), wait only if any alive player is unsafe OR still able to earn a 2/2 shield.
  var aliveAll = wcPlayers.filter(function(p) { return p && p.alive; });
  var canEarnNow = wcDuoCanEarnShield();
  var anyonePending = aliveAll.some(function(p) {
    if (!p.safe) return true;
    if (!canEarnNow) return false;
    if (p.duoAnsweredSelf) return false;
    var pPair = wcDuoGetPlayerPair(p);
    return !!(pPair && pPair.shield < 1);
  });
  if (!anyonePending && aliveAll.length >= 2) {
    if (wcPhase === 'playing' && wcTimeLeft > 0.5) {
      wcTimeLeft = 0.5;
    } else if (wcPhase === 'lag_grace') {
      wcLagStartTs = Math.min(wcLagStartTs, performance.now() - Math.max(0, wcLagDurationMs - 260));
    }
  }
  return true;
}

// Called right at the start of wcStartBattlePhase():
// Breaks Perisai Kompak (shield) to save 0/2 failed Duos before Clash begins (unless Sudden Death with <=2 Duos)!
function wcDuoApplyShieldSavesBeforeBattle() {
  if (!wcIsDuoActive()) return 0;
  var alivePairs = wcDuoGetAlivePairs();
  if (alivePairs.length <= 2) return 0; // Final 2 Duos: Sudden Death, shields do not auto-save!
  var savedCount = 0;
  var isAq = (typeof wcIsAquariumTheme === 'function') && wcIsAquariumTheme();
  for (var i = 0; i < alivePairs.length; i++) {
    var pr = alivePairs[i];
    if (pr.roundAnswered.length === 0 && pr.shield > 0) {
      pr.shield = 0;
      savedCount++;
      var mems = wcDuoGetPairMembers(pr);
      for (var mi = 0; mi < mems.length; mi++) {
        var m = mems[mi];
        if (!m || !m.alive) continue;
        m.safe = true;
        m.popScale = 1.32;
        wcShockwaves.push({ x: m.x, y: m.y, r: m.r, maxR: Math.max(82, m.r * 4.2), alpha: 0.92, color: '#38bdf8' });
        wcSpawnBurst(m.x, m.y, '#38bdf8', 12, 3.4);
        if (isAq && typeof wcAqSpawnFloatTag === 'function') {
          wcAqSpawnFloatTag(m.x, m.y - (m.r || 15) - 8, 'PERISAI PECAH! SELAMAT', '#0ea5e9', '#ffffff');
        }
      }
    }
  }
  return savedCount;
}

// Gentle swimming/drifting cohesion so Duo partners stay visually near each other!
function wcDuoApplyPartnerCohesion(dt) {
  if (!wcIsDuoActive() || wcPhase === 'clash') return;
  var safeDt = Math.min(0.05, Math.max(0.004, dt || 0.016));
  for (var i = 0; i < wcDuoState.pairs.length; i++) {
    var pr = wcDuoState.pairs[i];
    var mems = wcDuoGetPairMembers(pr);
    if (mems.length < 2) continue;
    var a = mems[0], b = mems[1];
    if (!a || !b || !a.alive || !b.alive) continue;
    // Only attract when both are in the same safe/unsafe state
    if (Boolean(a.safe) !== Boolean(b.safe)) continue;
    var dx = b.x - a.x;
    var dy = b.y - a.y;
    var dist = Math.hypot(dx, dy);
    var idealMax = 74;
    if (dist > idealMax && dist < 340) {
      var pull = Math.min(1.6, (dist - idealMax) * 0.014) * safeDt * 18;
      var nx = dx / dist, ny = dy / dist;
      a.vx += nx * pull; a.vy += ny * pull;
      b.vx -= nx * pull; b.vy -= ny * pull;
    }
  }
}

// Draw crisp Duo Bond Tether + Shield Badge between alive partners (Aquarium Cupang ONLY; Space Orbit uses Aesthetic Twin Pod!)
function wcDuoDrawTethers(ctx, now, isLightTheme, isLowPower) {
  if (!wcIsDuoActive()) return;
  if (typeof wcIsAquariumTheme === 'function' && !wcIsAquariumTheme()) return;
  var alivePairs = wcDuoGetAlivePairs();
  if (alivePairs.length === 0) return;
  var noAnim = document.body && document.body.classList.contains('no-animations');

  ctx.save();
  for (var i = 0; i < alivePairs.length; i++) {
    var pr = alivePairs[i];
    var mems = wcDuoGetPairMembers(pr);
    if (mems.length < 2) continue;
    var a = mems[0], b = mems[1];
    if (!a || !b || !a.alive || !b.alive) continue;

    var isKompak = (pr.roundAnswered.length >= 2);
    var hasShield = (pr.shield > 0);
    var mx = (a.x + b.x) * 0.5;
    var my = (a.y + b.y) * 0.5;
    var dist = Math.hypot(b.x - a.x, b.y - a.y);
    var curveLift = Math.min(22, dist * 0.14) * (noAnim ? 1 : Math.sin(now * 0.0028 + pr.num * 1.4));
    var nx = dist > 1 ? -(b.y - a.y) / dist : 0;
    var ny = dist > 1 ? (b.x - a.x) / dist : -1;
    var cx = mx + nx * curveLift;
    var cy = my + ny * curveLift;

    // 1. Clean high-contrast curved bond tether (zero blurry neon slop!)
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(cx, cy, b.x, b.y);
    if (isKompak) {
      ctx.strokeStyle = isLightTheme ? 'rgba(180, 83, 9, 0.78)' : 'rgba(253, 224, 71, 0.82)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([]);
    } else {
      ctx.strokeStyle = pr.color;
      ctx.globalAlpha = isLightTheme ? 0.62 : 0.58;
      ctx.lineWidth = 1.75;
      ctx.setLineDash([5, 4]);
    }
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // 2. Midpoint Duo Tag Pill (`D1` or shield icon when Perisai Kompak is active!)
    var midX = (a.x + 2 * cx + b.x) * 0.25;
    var midY = (a.y + 2 * cy + b.y) * 0.25;
    var badgeTxt = hasShield ? ('D' + pr.num + ' · +1') : ('D' + pr.num);
    ctx.font = '800 8px Outfit, sans-serif';
    var tw = ctx.measureText(badgeTxt).width;
    var pw = Math.max(22, tw + (hasShield ? 16 : 10));
    var ph = 12.5;
    var rx0 = midX - pw * 0.5, ry0 = midY - ph * 0.5;

    if (typeof wcAqRoundRectPath === 'function') {
      wcAqRoundRectPath(ctx, rx0, ry0, pw, ph, ph * 0.5);
    } else {
      ctx.beginPath();
      ctx.rect(rx0, ry0, pw, ph);
    }
    ctx.fillStyle = hasShield
      ? (isLightTheme ? '#0369a1' : '#0284c7')
      : (isLightTheme ? 'rgba(66, 52, 40, 0.88)' : 'rgba(15, 23, 42, 0.86)');
    ctx.fill();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = hasShield ? '#fde047' : pr.color;
    ctx.stroke();

    // Mini vector shield icon if Perisai Kompak is active
    if (hasShield) {
      var sx = rx0 + 6.5, sy = midY;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 3.6);
      ctx.lineTo(sx + 3.0, sy - 2.2);
      ctx.lineTo(sx + 2.6, sy + 1.2);
      ctx.lineTo(sx, sy + 3.6);
      ctx.lineTo(sx - 2.6, sy + 1.2);
      ctx.lineTo(sx - 3.0, sy - 2.2);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeTxt, hasShield ? (rx0 + 10 + (pw - 10) * 0.5) : midX, midY + 0.4);
  }
  ctx.restore();
}

// Compute funny Duo Award titles for the winning pair!
function wcDuoBuildAwardMeta(pair, members) {
  var p1 = members[0] || null;
  var p2 = members[1] || null;
  var k1 = p1 ? wcDuoNormKey(p1.id) : '';
  var k2 = p2 ? wcDuoNormKey(p2.id) : '';
  var c1 = (pair && pair.totalAnswers && pair.totalAnswers[k1]) || 0;
  var c2 = (pair && pair.totalAnswers && pair.totalAnswers[k2]) || 0;

  var eyebrow = 'JUARA DUO SURVIVAL';
  var badge1 = c1 + ' Kata';
  var badge2 = c2 + ' Kata';
  var titleText = 'DUO SOULMATE · KOMPAK!';

  if (p1 && p2) {
    if (p1.isBot || p2.isBot) {
      titleText = 'DUO PARTNER BOT JUARA!';
      badge1 = p1.isBot ? ('Bot · ' + c1 + ' Kata') : ('Kapten · ' + c1 + ' Kata');
      badge2 = p2.isBot ? ('Bot · ' + c2 + ' Kata') : ('Kapten · ' + c2 + ' Kata');
    } else if (Math.abs(c1 - c2) <= 1 && c1 >= 1 && c2 >= 1) {
      titleText = 'DUO SOULMATE · KOMPAK!';
      badge1 = 'Kompak · ' + c1 + ' Kata';
      badge2 = 'Kompak · ' + c2 + ' Kata';
    } else if (c1 > c2) {
      titleText = 'SANG PENGGENDONG & PENUMPANG VIP!';
      badge1 = 'Penggendong · ' + c1 + ' Kata';
      badge2 = 'Penumpang VIP · ' + c2 + ' Kata';
    } else if (c2 > c1) {
      titleText = 'SANG PENGGENDONG & PENUMPANG VIP!';
      badge1 = 'Penumpang VIP · ' + c1 + ' Kata';
      badge2 = 'Penggendong · ' + c2 + ' Kata';
    }
  }
  return { eyebrow: eyebrow, titleText: titleText, badge1: badge1, badge2: badge2, c1: c1, c2: c2 };
}

// Render Dual-Avatar Champion inside the EXISTING #wcChampOverlay (strict AGENTS.md compliance!)
function wcShowDuoChampionOverlay(pair) {
  if (!pair) return false;
  var members = wcDuoGetPairMembers(pair);
  if (members.length === 0) return false;
  if (members.length === 1) {
    wcShowChampionOverlay(members[0]);
    return true;
  }

  wcClearTimers();
  wcClearBotTimers();
  wcPhase = 'champion';
  if (typeof wcAqOnMatchCompleted === 'function') wcAqOnMatchCompleted(wcPlayers);

  var p1 = members[0];
  var p2 = members[1];
  var wins1 = p1.isBot ? 1 : wcRecordHofWin(p1);
  var wins2 = p2.isBot ? 1 : wcRecordHofWin(p2);
  var award = wcDuoBuildAwardMeta(pair, members);
  var lastWord = p1.word || p2.word || 'SOULMATE';

  var koOv = document.getElementById('wcKoOverlay');
  if (koOv) koOv.classList.remove('show');
  if (window.sounds && typeof window.sounds.playWin === 'function') {
    window.sounds.playWin();
  }

  var ov = document.getElementById('wcChampOverlay');
  var card = document.getElementById('wcChampCard');
  var secLeft = 6;
  var nextLabel = !wcBotDemoActive ? 'Masuk ke Lobby dalam' : 'Match baru dimulai dalam';

  if (ov && card) {
    card.classList.remove('is-showing-top');
    var isAqOv = (typeof wcIsAquariumTheme === 'function') && wcIsAquariumTheme();
    ov.classList.toggle('is-aquarium-champ', isAqOv);
    if (ov.style && typeof ov.style.setProperty === 'function') {
      ov.style.setProperty('--wc-ray-color', pair.softColor || 'rgba(245, 158, 11, 0.18)');
      ov.style.setProperty('--wc-ring-color', pair.color || '#f59e0b');
      ov.style.setProperty('--wc-av-border', pair.color || '#f59e0b');
    }

    var av1 = (p1.avatarUrl && /^https?:\/\//i.test(p1.avatarUrl))
      ? p1.avatarUrl
      : wcMakeFallbackAvatarDataUri(p1.name, p1.color || pair.color);
    var av2 = (p2.avatarUrl && /^https?:\/\//i.test(p2.avatarUrl))
      ? p2.avatarUrl
      : wcMakeFallbackAvatarDataUri(p2.name, p2.color || pair.color);

    card.innerHTML = '<div class="win-phase-stage">'
      + '<div id="wcChampPhaseWinner" class="win-phase-panel win-phase-active">'
      + '<div class="wc-champ-eyebrow"><i class="fa-solid fa-user-group"></i> ' + award.eyebrow + ' · DUO #' + pair.num + '</div>'
      + '<div class="wc-duo-champ-stage" id="wcChampAvStage">'
      + '<div class="wc-duo-champ-member">'
      + '<div class="wc-duo-champ-av-wrap" style="border-color:' + pair.color + ';">'
      + '<img class="wc-duo-champ-av-img" src="' + av1 + '" onerror="this.src=\'' + wcMakeFallbackAvatarDataUri(p1.name, p1.color) + '\'" />'
      + '<i class="fa-solid fa-crown wc-duo-champ-crown"></i>'
      + '</div>'
      + '<div class="wc-duo-champ-pname">' + wcEscapeHtml(p1.name) + '</div>'
      + '<div class="wc-duo-champ-role">' + wcEscapeHtml(award.badge1) + '</div>'
      + '</div>'
      + '<div class="wc-duo-champ-link" style="color:' + pair.color + ';"><i class="fa-solid fa-link"></i></div>'
      + '<div class="wc-duo-champ-member">'
      + '<div class="wc-duo-champ-av-wrap" style="border-color:' + pair.color + ';">'
      + '<img class="wc-duo-champ-av-img" src="' + av2 + '" onerror="this.src=\'' + wcMakeFallbackAvatarDataUri(p2.name, p2.color) + '\'" />'
      + '<i class="fa-solid fa-crown wc-duo-champ-crown"></i>'
      + '</div>'
      + '<div class="wc-duo-champ-pname">' + wcEscapeHtml(p2.name) + '</div>'
      + '<div class="wc-duo-champ-role">' + wcEscapeHtml(award.badge2) + '</div>'
      + '</div>'
      + '</div>'
      + '<div class="wc-champ-sub-rank" style="margin-top:6px;">' + wcEscapeHtml(award.titleText) + '</div>'
      + '<div class="wc-champ-pills-row">'
      + '<div class="wc-champ-win-pill"><i class="fa-solid fa-trophy"></i> ' + wcEscapeHtml(p1.name) + ': ' + wins1 + 'W</div>'
      + '<div class="wc-champ-win-pill"><i class="fa-solid fa-trophy"></i> ' + wcEscapeHtml(p2.name) + ': ' + wins2 + 'W</div>'
      + '</div>'
      + '<div class="wc-champ-word-box"><div class="wc-champ-word-label">Kata Penentu Duo</div>' + wcBuildChampWordHtml(lastWord) + '</div>'
      + '</div>'
      + '</div>'
      + '<div class="wc-champ-countdown" id="wcChampAutoCountdown"><i class="fa-solid fa-hourglass-half" style="color:#f59e0b;"></i><span>' + nextLabel + '</span><span class="wc-cd-num" id="wcChampCdNum">' + secLeft + 'd</span></div>'
      + '<div class="wc-champ-life"><div class="wc-champ-life-fill" id="wcChampLifeFill" style="animation-duration:' + secLeft + 's;"></div></div>';

    ov.classList.remove('show');
    void ov.offsetWidth;
    ov.classList.add('show');
    if (typeof wcLaunchConfettiBurst === 'function') wcLaunchConfettiBurst(2);
  }

  wcNextMatchInterval = setInterval(function() {
    if (wcPaused || wcPhase !== 'champion') return;
    secLeft--;
    var cdEl = document.getElementById('wcChampCdNum');
    if (cdEl) cdEl.textContent = Math.max(0, secLeft) + 'd';
    if (secLeft <= 0) {
      clearInterval(wcNextMatchInterval);
      wcNextMatchInterval = null;
      resetWordClashArena();
    }
  }, 1000);
  wcUpdateHud();
  return true;
}

// ============================================================
// AESTHETIC TWIN AVATAR POD (Space Orbit / Classic Arena Duo Mode)
// Combines paired partners into 1 sleek side-by-side satin stadium capsule to save 2x space & eliminate tangled lines!
// ============================================================

function wcDuoUseClassicTwinPod() {
  return wcIsDuoActive() && !(typeof wcIsAquariumTheme === 'function' && wcIsAquariumTheme());
}

function wcDuoGetPodLeader(pair) {
  var mems = wcDuoGetPairMembers(pair);
  for (var i = 0; i < mems.length; i++) {
    if (mems[i] && mems[i].alive) return mems[i];
  }
  return null;
}

function wcDuoIsClassicPodFollower(player) {
  if (!player || !player.alive || !wcDuoUseClassicTwinPod()) return false;
  var pr = wcDuoGetPlayerPair(player);
  if (!pr) return false;
  var leader = wcDuoGetPodLeader(pr);
  return !!(leader && leader !== player);
}

function wcDuoSyncClassicPodFollowers() {
  if (!wcDuoUseClassicTwinPod()) return;
  var alivePairs = wcDuoGetAlivePairs();
  for (var i = 0; i < alivePairs.length; i++) {
    var mems = wcDuoGetPairMembers(alivePairs[i]).filter(function(m) { return m && m.alive; });
    if (mems.length < 2) continue;
    var lead = mems[0], fol = mems[1];
    fol.x = lead.x;
    fol.y = lead.y;
    fol.vx = lead.vx;
    fol.vy = lead.vy;
    fol.bobPhase = lead.bobPhase;
    // Sync highest popScale & shake across both partners so feedback animates the whole pod cleanly
    var maxPop = Math.max(lead.popScale || 1, fol.popScale || 1);
    lead.popScale = maxPop;
    fol.popScale = maxPop;
    var maxShake = Math.max(lead.dupShakeTime || 0, fol.dupShakeTime || 0);
    lead.dupShakeTime = maxShake;
    fol.dupShakeTime = maxShake;
  }
}

function _wcDuoRoundStadium(ctx, x, y, w, h, r) {
  var rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wcDuoDrawClassicTwinPod(ctx, leader, now, isActiveRound, isUrgentWindow, isPanicWindow, isLightTheme, isLowPower, noAnim, topWinId) {
  if (!leader || !leader.alive || !wcDuoUseClassicTwinPod()) return false;
  var pr = wcDuoGetPlayerPair(leader);
  if (!pr) return false;
  var mems = wcDuoGetPairMembers(pr).filter(function(m) { return m && m.alive; });
  if (mems.length < 2) return false;

  var pA = mems[0];
  var pB = mems[1];
  var podPop = Math.max(pA.popScale || 1, pB.popScale || 1);
  var baseRad = Math.max(10.5, Math.min(18.0, (pA.r || 15) * 0.96)) * podPop;
  var ar = baseRad * 0.86;
  var sep = ar * 1.78;
  var capW = sep + ar * 2 + 5.5;
  var capH = ar * 2 + 5.5;

  var isSafePod = isActiveRound && (pA.safe || pB.safe);
  var isDangerPod = isActiveRound && !isSafePod;
  var isKompak = isActiveRound && (pr.roundAnswered.length >= 2);
  var hasShield = (pr.shield > 0);
  var shakeX = (pA.dupShakeTime > 0) ? Math.sin(pA.dupShakeTime * 58) * 5.2 : 0;
  var panicX = (isDangerPod && isPanicWindow && !isLowPower) ? Math.sin(now * 0.048 + pr.num * 2.1) * 1.15 : 0;
  var panicY = (isDangerPod && isPanicWindow && !isLowPower) ? Math.cos(now * 0.043 + pr.num * 1.7) * 0.95 : 0;
  var bobY = (!isLowPower && !noAnim && wcPhase !== 'clash') ? Math.sin(now * 0.0032 + (pA.bobPhase || 0)) * 1.35 : 0;
  var cx = pA.x + shakeX + panicX;
  var cy = pA.y + panicY + bobY;
  var x0 = cx - capW * 0.5;
  var y0 = cy - capH * 0.5;

  ctx.save();

  // 1. Soft natural contact shadow (clean elevation, zero blurry neon!)
  ctx.save();
  _wcDuoRoundStadium(ctx, x0, y0 + 2.6, capW, capH, capH * 0.5);
  ctx.fillStyle = isLightTheme ? 'rgba(42, 30, 20, 0.22)' : 'rgba(0, 0, 0, 0.42)';
  ctx.fill();
  ctx.restore();

  // 2. Clash target crimson corner brackets OR Clash hunter crisp gold-emerald wing ticks
  if (wcPhase === 'clash' && isDangerPod) {
    var chPulse = 0.68 + 0.32 * Math.sin(now * 0.016);
    ctx.strokeStyle = isLightTheme
      ? ('rgba(190, 18, 60, ' + chPulse.toFixed(2) + ')')
      : ('rgba(254, 44, 85, ' + chPulse.toFixed(2) + ')');
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    var padC = 4.2, tickL = 6.5;
    ctx.beginPath();
    ctx.moveTo(x0 - padC, cy - tickL * 0.7); ctx.lineTo(x0 - padC, cy + tickL * 0.7);
    ctx.moveTo(x0 + capW + padC, cy - tickL * 0.7); ctx.lineTo(x0 + capW + padC, cy + tickL * 0.7);
    ctx.moveTo(cx - tickL * 0.8, y0 - padC); ctx.lineTo(cx + tickL * 0.8, y0 - padC);
    ctx.moveTo(cx - tickL * 0.8, y0 + capH + padC); ctx.lineTo(cx + tickL * 0.8, y0 + capH + padC);
    ctx.stroke();
  } else if (wcPhase === 'clash' && isSafePod) {
    ctx.save();
    _wcDuoRoundStadium(ctx, x0 - 2.4, y0 - 2.4, capW + 4.8, capH + 4.8, (capH + 4.8) * 0.5);
    ctx.strokeStyle = isKompak ? '#fde047' : '#22c55e';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = noAnim ? 0 : -(now * 0.045);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 3. Satin Stadium Capsule Chassis
  _wcDuoRoundStadium(ctx, x0, y0, capW, capH, capH * 0.5);
  var chG = ctx.createLinearGradient(x0, y0, x0, y0 + capH);
  if (isLightTheme) {
    if (isKompak) {
      chG.addColorStop(0, '#fef3c7'); chG.addColorStop(1, '#e6cf9b');
    } else if (isSafePod) {
      chG.addColorStop(0, '#dcfce7'); chG.addColorStop(1, '#bbf7d0');
    } else {
      chG.addColorStop(0, '#f3ead9'); chG.addColorStop(1, '#dfd1ba');
    }
  } else {
    if (isKompak) {
      chG.addColorStop(0, '#3b2b10'); chG.addColorStop(1, '#1a1306');
    } else if (isSafePod) {
      chG.addColorStop(0, '#0f2b1d'); chG.addColorStop(1, '#081a11');
    } else {
      chG.addColorStop(0, '#182338'); chG.addColorStop(1, '#0b1220');
    }
  }
  ctx.fillStyle = chG;
  ctx.fill();

  // Outer high-contrast satin capsule border
  var rimGrad = ctx.createLinearGradient(x0, y0, x0 + capW, y0 + capH);
  if (isKompak) {
    rimGrad.addColorStop(0, '#fef08a');
    rimGrad.addColorStop(0.5, '#f59e0b');
    rimGrad.addColorStop(1, '#fde047');
  } else if (isSafePod) {
    rimGrad.addColorStop(0, '#4ade80');
    rimGrad.addColorStop(1, '#16a34a');
  } else if (isDangerPod && isUrgentWindow) {
    rimGrad.addColorStop(0, '#fe2c55');
    rimGrad.addColorStop(1, '#f97316');
  } else {
    rimGrad.addColorStop(0, pr.color);
    rimGrad.addColorStop(1, isLightTheme ? '#6b4c32' : '#e2e8f0');
  }
  ctx.lineWidth = isKompak ? 2.2 : 1.75;
  ctx.strokeStyle = rimGrad;
  ctx.stroke();

  // Subtle top satin glass highlight arc inside chassis
  if (!isLowPower) {
    ctx.save();
    _wcDuoRoundStadium(ctx, x0 + 1.5, y0 + 1.2, capW - 3, capH * 0.48, capH * 0.24);
    var topGl = ctx.createLinearGradient(0, y0, 0, y0 + capH * 0.5);
    topGl.addColorStop(0, isLightTheme ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.16)');
    topGl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = topGl;
    ctx.fill();
    ctx.restore();
  }

  // 4. Twin Circular Avatars (Left = pA, Right = pB) with individual answered-status rings!
  var axL = cx - sep * 0.5;
  var axR = cx + sep * 0.5;
  var pairDraw = [
    { pl: pA, ax: axL, side: -1 },
    { pl: pB, ax: axR, side: 1 }
  ];

  for (var di = 0; di < 2; di++) {
    var item = pairDraw[di];
    var mpl = item.pl;
    var ax = item.ax;
    var ay = cy;
    var answeredSelf = isActiveRound && !!mpl.duoAnsweredSelf;
    var avObj = (typeof wcGetAvatarObj === 'function')
      ? wcGetAvatarObj(mpl.id, mpl.name, mpl.avatarUrl, mpl.color || pr.color)
      : null;

    ctx.save();
    ctx.beginPath();
    ctx.arc(ax, ay, ar, 0, Math.PI * 2);
    ctx.clip();
    if (avObj && avObj.img && avObj.img.complete && avObj.img.naturalWidth > 0) {
      ctx.drawImage(avObj.img, ax - ar, ay - ar, ar * 2, ar * 2);
    } else {
      ctx.fillStyle = mpl.color || pr.color;
      ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 ' + Math.max(8, Math.round(ar * 0.85)) + 'px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(mpl.name || '?')[0].toUpperCase(), ax, ay + 0.5);
    }
    ctx.restore();

    // Individual avatar ring (Emerald if THIS partner answered, Gold if 2/2 Kompak, else clean subtle rim)
    ctx.beginPath();
    ctx.arc(ax, ay, ar, 0, Math.PI * 2);
    ctx.lineWidth = answeredSelf ? 2.1 : 1.4;
    ctx.strokeStyle = isKompak
      ? '#fde047'
      : (answeredSelf ? '#22c55e' : (isSafePod ? 'rgba(74, 222, 128, 0.55)' : (isLightTheme ? 'rgba(66, 52, 40, 0.35)' : 'rgba(255, 255, 255, 0.34)')));
    ctx.stroke();

    // Crisp mini green check dot on top-outer edge for each partner who answered personally!
    if (answeredSelf) {
      var ckx = ax + item.side * ar * 0.72;
      var cky = ay - ar * 0.72;
      var ckr = Math.max(3.6, ar * 0.27);
      ctx.beginPath();
      ctx.arc(ckx, cky, ckr, 0, Math.PI * 2);
      ctx.fillStyle = '#16a34a';
      ctx.fill();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ckx - ckr * 0.42, cky + ckr * 0.02);
      ctx.lineTo(ckx - ckr * 0.10, cky + ckr * 0.36);
      ctx.lineTo(ckx + ckr * 0.44, cky - ckr * 0.30);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    // Mini vector crown if this partner is HOF #1 King!
    if (topWinId && String(mpl.id) === String(topWinId)) {
      var kx = ax, ky = ay - ar - 3.6;
      ctx.fillStyle = '#ffd54f';
      ctx.strokeStyle = isLightTheme ? '#78350f' : '#451a03';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(kx - 4.2, ky + 2.2); ctx.lineTo(kx - 4.8, ky - 2.0);
      ctx.lineTo(kx - 1.8, ky + 0.2); ctx.lineTo(kx, ky - 3.2);
      ctx.lineTo(kx + 1.8, ky + 0.2); ctx.lineTo(kx + 4.8, ky - 2.0);
      ctx.lineTo(kx + 4.2, ky + 2.2); ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // 5. Center Medallion Emblem between the twin portraits (Shield if Perisai Kompak active, else crisp Duo # badge)
  var medX = cx;
  var medY = cy + ar * 0.74;
  if (hasShield) {
    var sr = Math.max(6.2, ar * 0.42);
    ctx.beginPath();
    ctx.arc(medX, medY, sr, 0, Math.PI * 2);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = '#fde047';
    ctx.stroke();
    // Crisp vector shield icon inside medallion
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(medX, medY - sr * 0.56);
    ctx.lineTo(medX + sr * 0.46, medY - sr * 0.34);
    ctx.lineTo(medX + sr * 0.40, medY + sr * 0.18);
    ctx.lineTo(medX, medY + sr * 0.56);
    ctx.lineTo(medX - sr * 0.40, medY + sr * 0.18);
    ctx.lineTo(medX - sr * 0.46, medY - sr * 0.34);
    ctx.closePath();
    ctx.fill();
  } else {
    var tagNum = 'D' + pr.num;
    ctx.font = '900 7.5px Outfit, sans-serif';
    var ntw = ctx.measureText(tagNum).width;
    var npw = Math.max(17, ntw + 7);
    var nph = 11;
    _wcDuoRoundStadium(ctx, medX - npw * 0.5, medY - nph * 0.5, npw, nph, nph * 0.5);
    ctx.fillStyle = pr.color;
    ctx.fill();
    ctx.lineWidth = 1.05;
    ctx.strokeStyle = isLightTheme ? '#fff7ed' : '#0f172a';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagNum, medX, medY + 0.4);
  }

  // 6. Combined Compact Satin Nameplate Pill below the Twin Pod (`Budi · Siti`)
  var nA = String(pA.name || 'A').replace(/^@+/, '').slice(0, 6);
  var nB = String(pB.name || 'B').replace(/^@+/, '').slice(0, 6);
  var pairNameTxt = nA + ' · ' + nB;
  ctx.font = '800 8.4px Outfit, sans-serif';
  var ptw = ctx.measureText(pairNameTxt).width;
  var ppw = Math.max(capW * 0.86, ptw + 12);
  var pph = 13;
  var ppx = cx - ppw * 0.5;
  var ppy = y0 + capH + 4.5;

  _wcDuoRoundStadium(ctx, ppx, ppy, ppw, pph, pph * 0.5);
  var npG = ctx.createLinearGradient(ppx, ppy, ppx, ppy + pph);
  if (isSafePod) {
    npG.addColorStop(0, isLightTheme ? '#16a34a' : '#15803d');
    npG.addColorStop(1, isLightTheme ? '#14532d' : '#052e16');
  } else if (isLightTheme) {
    npG.addColorStop(0, 'rgba(66, 52, 40, 0.90)');
    npG.addColorStop(1, 'rgba(44, 33, 23, 0.94)');
  } else {
    npG.addColorStop(0, 'rgba(22, 30, 48, 0.92)');
    npG.addColorStop(1, 'rgba(11, 16, 28, 0.96)');
  }
  ctx.fillStyle = npG;
  ctx.fill();
  ctx.lineWidth = 1.05;
  ctx.strokeStyle = isKompak ? '#fde047' : (isSafePod ? '#4ade80' : pr.color);
  ctx.stroke();

  ctx.fillStyle = isKompak ? '#fef08a' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pairNameTxt, cx, ppy + pph * 0.54);

  ctx.restore();
  return true;
}

window.wcIsDuoActive = wcIsDuoActive;
window.wcDuoUseClassicTwinPod = wcDuoUseClassicTwinPod;
window.wcDuoIsClassicPodFollower = wcDuoIsClassicPodFollower;
window.wcDuoSyncClassicPodFollowers = wcDuoSyncClassicPodFollowers;
window.wcDuoDrawClassicTwinPod = wcDuoDrawClassicTwinPod;
window.wcDuoResetState = wcDuoResetState;
window.wcDuoOnPlayerJoined = wcDuoOnPlayerJoined;
window.wcDuoTryHandleLobbyCommand = wcDuoTryHandleLobbyCommand;
window.wcDuoFinalizePairsForMatch = wcDuoFinalizePairsForMatch;
window.wcDuoOnRoundSetup = wcDuoOnRoundSetup;
window.wcDuoCanEarnShield = wcDuoCanEarnShield;
window.wcDuoIsSuddenDeath = wcDuoIsSuddenDeath;
window.wcDuoHandlePlayerAnswer = wcDuoHandlePlayerAnswer;
window.wcDuoApplyShieldSavesBeforeBattle = wcDuoApplyShieldSavesBeforeBattle;
window.wcDuoGetAlivePairs = wcDuoGetAlivePairs;
window.wcDuoApplyPartnerCohesion = wcDuoApplyPartnerCohesion;
window.wcDuoDrawTethers = wcDuoDrawTethers;
window.wcShowDuoChampionOverlay = wcShowDuoChampionOverlay;
