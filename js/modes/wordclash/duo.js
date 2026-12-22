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

var WC_DUO_BOT_PERSONAS = [
  // Tipe SUHU (cepat & percaya diri, suka kata lebih panjang)
  { key: 'mbah_kbbi',    name: 'Mbah KBBI',    persona: 'suhu',  roleLabel: 'Bot Suhu',  avatar: 'assets/bots/mbah_kbbi.png',    carryQuips: ['KELAS CUCUKU!', 'MANTAP PARTNER!'],  answerQuips: ['EZ!', 'GAMPANG!'] },
  { key: 'suhu_kamus',   name: 'Suhu Kamus',   persona: 'suhu',  roleLabel: 'Bot Suhu',  avatar: 'assets/bots/suhu_kamus.png',   carryQuips: ['CERDAS!', 'GENDONG BERKELAS!'],      answerQuips: ['OTAK ENCER!', 'EZ!'] },
  { key: 'neng_pintar',  name: 'Neng Pintar',  persona: 'suhu',  roleLabel: 'Bot Suhu',  avatar: 'assets/bots/neng_pintar.png',  carryQuips: ['KEREN BANGET!', 'KELAS PARTNER!'],   answerQuips: ['GAMPANG!', 'BERES!'] },
  { key: 'bos_kamus',    name: 'Bos Kamus',    persona: 'suhu',  roleLabel: 'Bot Suhu',  avatar: 'assets/bots/bos_kamus.png',    carryQuips: ['TERBAIK BOS!', 'SOLID PARTNER!'],    answerQuips: ['KELAS!', 'TERLALU MUDAH!'] },
  // Tipe PANIK (jawab agak mepet timer biar dramatis, celetukan heboh)
  { key: 'mas_panik',    name: 'Mas Panik',    persona: 'panik', roleLabel: 'Bot Panik', avatar: 'assets/bots/mas_panik.png',    carryQuips: ['MAKASIH GENDONG!', 'HUFT SELAMAT!'], answerQuips: ['NYARIS!', 'DEG-DEGAN!'] },
  { key: 'bocil_pro',    name: 'Bocil Pro',    persona: 'panik', roleLabel: 'Bot Panik', avatar: 'assets/bots/bocil_pro.png',    carryQuips: ['GG PARTNER!', 'SAVED BANGET!'],      answerQuips: ['CLUTCH!', 'NYARIS!'] },
  { key: 'kuli_ketik',   name: 'Kuli Ketik',   persona: 'panik', roleLabel: 'Bot Panik', avatar: 'assets/bots/kuli_ketik.png',   carryQuips: ['MAKASIH GENDONG!', 'KETIK LAGI!'],   answerQuips: ['HUFT AMAN!', 'MEPET!'] },
  { key: 'opa_kuis',     name: 'Opa Kuis',     persona: 'panik', roleLabel: 'Bot Panik', avatar: 'assets/bots/opa_kuis.png',     carryQuips: ['WADUH SELAMAT!', 'TOP PARTNER!'],    answerQuips: ['NYARIS AJA!', 'PANIK DIKIT!'] },
  // Tipe SORAK (supporter santuy & penuh semangat)
  { key: 'kang_gendong', name: 'Kang Gendong', persona: 'sorak', roleLabel: 'Bot Sorak', avatar: 'assets/bots/kang_gendong.png', carryQuips: ['GANTIAN GENDONG!', 'GAS PARTNER!'],  answerQuips: ['DUO GACOR!', 'GAS SHIELD!'] },
  { key: 'mas_santuy',   name: 'Mas Santuy',   persona: 'sorak', roleLabel: 'Bot Sorak', avatar: 'assets/bots/mas_santuy.png',   carryQuips: ['SANTUY AMAN!', 'CHILL PARTNER!'],    answerQuips: ['SANTUY!', 'AMAN BOS!'] },
  { key: 'bang_jago',    name: 'Bang Jago',    persona: 'sorak', roleLabel: 'Bot Sorak', avatar: 'assets/bots/bang_jago.png',    carryQuips: ['KELAS PARTNER!', 'GAS TERUS!'],      answerQuips: ['JAGOAN!', 'DUO GACOR!'] },
  { key: 'kang_sorak',   name: 'Kang Sorak',   persona: 'sorak', roleLabel: 'Bot Sorak', avatar: 'assets/bots/kang_sorak.png',   carryQuips: ['SEMANGAT!', 'GAS PARTNER!'],         answerQuips: ['MANTAP JIWA!', 'GAS SHIELD!'] }
];

var wcDuoState = {
  pairs: [],
  pairById: {}, // pairId -> pair (O(1) hot-path lookup)
  playerToPairId: {},
  pendingRequests: {}, // requesterKey -> targetKey
  lastMatchPairKeys: {}, // 'idA|idB' -> true from previous match (avoid repeat random pairings!)
  lastBotPersonaKeys: [], // recent bot persona keys across matches (avoid repeat bot names!)
  sessionAnswers: {}, // userKey -> total valid answers during live session (preserved across matches for balanced 2-pot matchmaking!)
  shieldShards: [], // Cross-theme crystal shatter shards when Shield Duo breaks
  shieldBanners: [], // Cross-theme crisp floating banners ('+SHIELD DUO!' / 'SHIELD PECAH! SELAMAT' / bot banter)
  nextPairNum: 1
};

function wcDuoPairSig(idA, idB) {
  var a = wcDuoNormKey(idA), b = wcDuoNormKey(idB);
  return a < b ? (a + '|' + b) : (b + '|' + a);
}

function wcIsDuoActive() {
  return !!(wcSettings && wcSettings.battleFormat === 'duo');
}

function wcDuoNormKey(id) {
  return String(id || '').replace(/^@+/, '').trim().toLowerCase();
}

function wcDuoResetState() {
  wcDuoState.pairs = [];
  wcDuoState.pairById = {};
  wcDuoState.playerToPairId = {};
  wcDuoState.pendingRequests = {};
  wcDuoState.shieldShards = [];
  wcDuoState.shieldBanners = [];
  wcDuoState.nextPairNum = 1;
}

function wcDuoGetPairById(pairId) {
  if (!pairId) return null;
  var hit = wcDuoState.pairById && wcDuoState.pairById[pairId];
  if (hit) return hit;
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
  if (!pair) return [];
  // O(1) zero-allocation hot path using direct cached player references
  if (pair._mems && pair._mems.length > 0) {
    return pair._mems;
  }
  var out = [];
  if (!Array.isArray(pair.memberIds)) return out;
  for (var i = 0; i < pair.memberIds.length; i++) {
    var k = wcDuoNormKey(pair.memberIds[i]);
    for (var j = 0; j < wcPlayers.length; j++) {
      if (wcPlayers[j] && wcDuoNormKey(wcPlayers[j].id) === k) {
        out.push(wcPlayers[j]);
        break;
      }
    }
  }
  pair._mems = out;
  return out;
}

function wcDuoGetAlivePairs() {
  var out = [];
  var pairs = wcDuoState.pairs;
  for (var i = 0; i < pairs.length; i++) {
    var pr = pairs[i];
    var mems = wcDuoGetPairMembers(pr);
    var anyAlive = false;
    for (var m = 0; m < mems.length; m++) {
      if (mems[m] && mems[m].alive) { anyAlive = true; break; }
    }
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
    _mems: [pA, pB],
    shield: 0,
    savedByShieldThisRound: false,
    lastMatchWord: '',
    roundAnswered: [],
    totalAnswers: totalAns,
    carryCount: carryCnt,
    alive: true
  };
  wcDuoState.pairs.push(pair);
  wcDuoState.pairById[pairId] = pair;
  wcDuoState.playerToPairId[kA] = pairId;
  wcDuoState.playerToPairId[kB] = pairId;
  delete wcDuoState.pendingRequests[kA];
  delete wcDuoState.pendingRequests[kB];

  pA.duoPairId = pairId; pA.duoNum = num; pA.duoColor = pal.hex; pA.duoAnsweredSelf = false; pA.duoCarriedThisRound = false;
  pB.duoPairId = pairId; pB.duoNum = num; pB.duoColor = pal.hex; pB.duoAnsweredSelf = false; pB.duoCarriedThisRound = false;

  // Mid-round R1 late-join sync: if one partner already answered valid before being paired, sync carry state!
  if (typeof wcPhase !== 'undefined' && (wcPhase === 'playing' || wcPhase === 'lag_grace')) {
    if (pA.safe && !pB.safe) {
      if (pair.roundAnswered.indexOf(kA) === -1) pair.roundAnswered.push(kA);
      pA.duoAnsweredSelf = true;
      pA.duoPrePairAnswered = false;
      pair.totalAnswers[kA] = Math.max(1, pair.totalAnswers[kA] || 0);
      pair.carryCount[kA] = Math.max(1, pair.carryCount[kA] || 0);
      pB.safe = true;
      pB.duoCarriedThisRound = true;
    } else if (pB.safe && !pA.safe) {
      if (pair.roundAnswered.indexOf(kB) === -1) pair.roundAnswered.push(kB);
      pB.duoAnsweredSelf = true;
      pB.duoPrePairAnswered = false;
      pair.totalAnswers[kB] = Math.max(1, pair.totalAnswers[kB] || 0);
      pair.carryCount[kB] = Math.max(1, pair.carryCount[kB] || 0);
      pA.safe = true;
      pA.duoCarriedThisRound = true;
    } else if (pA.safe && pB.safe) {
      if (pair.roundAnswered.indexOf(kA) === -1) pair.roundAnswered.push(kA);
      if (pair.roundAnswered.indexOf(kB) === -1) pair.roundAnswered.push(kB);
      pA.duoAnsweredSelf = true; pB.duoAnsweredSelf = true;
      pA.duoPrePairAnswered = false; pB.duoPrePairAnswered = false;
      pair.totalAnswers[kA] = Math.max(1, pair.totalAnswers[kA] || 0);
      pair.totalAnswers[kB] = Math.max(1, pair.totalAnswers[kB] || 0);
    }
  }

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

// Replace an odd-count Bot Partner seat with a newly joined human viewer (Opsi 1: real humans replace bots!)
function wcDuoTryTakeOverBotSeat(newHuman) {
  if (!wcIsDuoActive() || !newHuman || newHuman.isBot) return null;
  var newKey = wcDuoNormKey(newHuman.id);
  if (!newKey || wcDuoState.playerToPairId[newKey]) return null;

  for (var i = 0; i < wcDuoState.pairs.length; i++) {
    var pr = wcDuoState.pairs[i];
    var mems = wcDuoGetPairMembers(pr);
    if (mems.length !== 2) continue;
    var botM = null, humanM = null;
    if (mems[0].isBot && mems[0].alive && !mems[1].isBot && mems[1].alive) {
      botM = mems[0]; humanM = mems[1];
    } else if (mems[1].isBot && mems[1].alive && !mems[0].isBot && mems[0].alive) {
      botM = mems[1]; humanM = mems[0];
    }
    if (!botM || !humanM) continue;

    var botKey = wcDuoNormKey(botM.id);
    // Replace bot ID & direct cached member reference in pair roster
    for (var mi = 0; mi < pr.memberIds.length; mi++) {
      if (wcDuoNormKey(pr.memberIds[mi]) === botKey) {
        pr.memberIds[mi] = newHuman.id;
        if (pr._mems && pr._mems[mi] === botM) pr._mems[mi] = newHuman;
        break;
      }
    }
    if (pr._mems) {
      for (var ci = 0; ci < pr._mems.length; ci++) {
        if (pr._mems[ci] === botM) pr._mems[ci] = newHuman;
      }
    }
    pr._aqCombKey = '';
    pr._podCombKey = '';
    pr._crCombKey = '';
    pr._crTagKey = '';
    delete wcDuoState.playerToPairId[botKey];
    wcDuoState.playerToPairId[newKey] = pr.id;
    delete wcDuoState.pendingRequests[newKey];
    pr.totalAnswers[newKey] = 0;
    pr.carryCount[newKey] = 0;
    var rIdx = pr.roundAnswered.indexOf(botKey);
    if (rIdx !== -1) pr.roundAnswered.splice(rIdx, 1);

    // Transfer pair visual identity & spawn smoothly at bot's position
    newHuman.duoPairId = pr.id;
    newHuman.duoNum = pr.num;
    newHuman.duoColor = pr.color;
    newHuman.duoAnsweredSelf = false;
    newHuman.duoCarriedThisRound = false;
    newHuman.duoBotScheduledRound = 0;
    if (typeof botM.x === 'number' && typeof botM.y === 'number') {
      newHuman.x = botM.x;
      newHuman.y = botM.y;
      newHuman.vx = botM.vx || 0;
      newHuman.vy = botM.vy || 0;
    }
    // If human partner already answered this round, carry the newly swapped human safely so their own answer counts as 2/2!
    if (humanM.safe) {
      newHuman.safe = true;
      newHuman.duoCarriedThisRound = true;
    }

    // Remove the replaced Bot Partner cleanly from wcPlayers
    var pIdx = wcPlayers.indexOf(botM);
    if (pIdx !== -1) wcPlayers.splice(pIdx, 1);

    if (typeof wcSpawnBurst === 'function') {
      wcSpawnBurst(newHuman.x, newHuman.y, pr.color, 12, 3.2);
    }
    if (typeof wcIsAquariumTheme === 'function' && wcIsAquariumTheme() && typeof wcAqSpawnFloatTag === 'function') {
      wcAqSpawnFloatTag(newHuman.x, Math.max(WC_AQ_WATER_TOP + 22, newHuman.y - 18), 'GANTI BOT! DUO #' + pr.num, pr.color, '#ffffff');
    }
    return pr;
  }
  return null;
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

  // 2. During Lobby, non-requested players stay free so ALL random pairs are shuffled fairly when Round 1 starts!
  //    (Explicit `!duo @teman` pairs above still lock immediately in Lobby!)
  if (typeof wcPhase !== 'undefined' && wcPhase === 'lobby') {
    return null;
  }

  // 3. During R1 Rolling/Playing: if a Bot Partner seat exists in the arena, let this real human take over the Bot's seat!
  if (!player.isBot) {
    var replaced = wcDuoTryTakeOverBotSeat(player);
    if (replaced) return replaced;
  }

  // 4. During R1 Rolling/Playing: auto-pair with the earliest unpaired player who is NOT waiting on a specific friend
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

function wcDuoPickRandomQuip(list, fallback) {
  if (!Array.isArray(list) || list.length === 0) return fallback || '';
  return list[Math.floor(Math.random() * list.length)] || fallback || '';
}

function wcDuoPickBotPersona() {
  var activeKeys = {};
  for (var i = 0; i < wcPlayers.length; i++) {
    var pl = wcPlayers[i];
    if (!pl) continue;
    if (pl.duoBotPersona && pl.duoBotPersona.key) activeKeys[pl.duoBotPersona.key] = true;
    var idLow = String(pl.id || '').toLowerCase();
    for (var pi = 0; pi < WC_DUO_BOT_PERSONAS.length; pi++) {
      if (idLow.indexOf('bot_duo_' + WC_DUO_BOT_PERSONAS[pi].key) === 0) {
        activeKeys[WC_DUO_BOT_PERSONAS[pi].key] = true;
      }
    }
  }
  var recent = Array.isArray(wcDuoState.lastBotPersonaKeys) ? wcDuoState.lastBotPersonaKeys : [];
  var freshPool = WC_DUO_BOT_PERSONAS.filter(function(p) {
    return !activeKeys[p.key] && recent.indexOf(p.key) === -1;
  });
  var pool = freshPool.length > 0
    ? freshPool
    : WC_DUO_BOT_PERSONAS.filter(function(p) { return !activeKeys[p.key]; });
  if (pool.length === 0) pool = WC_DUO_BOT_PERSONAS;

  var chosen = pool[Math.floor(Math.random() * pool.length)];
  if (!Array.isArray(wcDuoState.lastBotPersonaKeys)) wcDuoState.lastBotPersonaKeys = [];
  wcDuoState.lastBotPersonaKeys.push(chosen.key);
  if (wcDuoState.lastBotPersonaKeys.length > 4) wcDuoState.lastBotPersonaKeys.shift();
  return chosen;
}

function wcDuoSpawnBotPartnerFor(solo, inheritSafeFromSolo) {
  if (!solo) return null;
  var persona = wcDuoPickBotPersona();
  var uid = 'bot_duo_' + persona.key + '_' + Date.now().toString(36).slice(-3) + Math.floor(Math.random() * 36).toString(36);
  var botPartner = wcSpawnPlayerObj(uid, persona.name + ' (Bot)', persona.avatar, true);
  botPartner.duoBotPersona = persona;
  wcPlayers.push(botPartner);
  if (typeof wcRescaleAliveRadii === 'function') wcRescaleAliveRadii();
  var pr = wcDuoCreatePair(solo, botPartner, false);
  if (pr && inheritSafeFromSolo && solo.safe) {
    var sKey = wcDuoNormKey(solo.id);
    if (pr.roundAnswered.indexOf(sKey) === -1) pr.roundAnswered.push(sKey);
    solo.duoAnsweredSelf = true;
    solo.duoPrePairAnswered = false;
    pr.totalAnswers[sKey] = Math.max(1, pr.totalAnswers[sKey] || 0);
    pr.carryCount[sKey] = Math.max(1, pr.carryCount[sKey] || 0);
    botPartner.safe = true;
    botPartner.duoCarriedThisRound = true;
  }
  return pr;
}

function wcDuoShuffleArray(arr) {
  var out = arr.slice();
  for (var i = out.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
  }
  return out;
}

// Lightweight in-RAM skill score for Balanced 2-Pot Duo Matchmaking (<0.05ms):
// combines Hall of Fame wins (wcHofWins * 10) + live session valid answers (+1 each).
function wcDuoGetPlayerRankScore(player) {
  if (!player || player.isBot) return 0;
  var key = wcDuoNormKey(player.id);
  if (!key) return 0;
  var score = (wcDuoState.sessionAnswers && wcDuoState.sessionAnswers[key]) || 0;
  if (typeof wcHofWins !== 'undefined' && Array.isArray(wcHofWins)) {
    for (var i = 0; i < wcHofWins.length; i++) {
      var h = wcHofWins[i];
      if (h && wcDuoNormKey(h.id) === key) {
        score += (Number(h.wins) || 0) * 10;
        break;
      }
    }
  }
  return score;
}

// Builds either a Balanced 2-Pot pairing order (Top Pot + Bottom Pot) when rank/session data exists,
// or pure Fisher-Yates random order when rank data is still empty (Match #1), avoiding last-match repeats!
function wcDuoBuildMatchmakingOrder(unpaired, prevMap) {
  if (!Array.isArray(unpaired) || unpaired.length < 2) return unpaired ? unpaired.slice() : [];
  var scores = {};
  var hasRankSignal = false;
  for (var i = 0; i < unpaired.length; i++) {
    var s = wcDuoGetPlayerRankScore(unpaired[i]);
    scores[wcDuoNormKey(unpaired[i].id)] = s;
    if (s > 0) hasRankSignal = true;
  }

  function makeCandidateOrder() {
    if (!hasRankSignal || unpaired.length < 4) {
      return wcDuoShuffleArray(unpaired);
    }
    // Pre-shuffle so ties (e.g. multiple 0-score players) are evenly randomized before sorting
    var sorted = wcDuoShuffleArray(unpaired).sort(function(a, b) {
      return (scores[wcDuoNormKey(b.id)] || 0) - (scores[wcDuoNormKey(a.id)] || 0);
    });
    var halfPairs = Math.floor(sorted.length / 2);
    var topPot = wcDuoShuffleArray(sorted.slice(0, halfPairs));
    var botPot = wcDuoShuffleArray(sorted.slice(halfPairs));
    var interleaved = [];
    for (var k = 0; k < halfPairs; k++) {
      interleaved.push(topPot[k], botPot[k]);
    }
    if (botPot.length > halfPairs) {
      interleaved.push(botPot[halfPairs]);
    }
    return interleaved;
  }

  var bestOrder = makeCandidateOrder();
  var hasPrev = prevMap && Object.keys(prevMap).length > 0;
  if (unpaired.length >= 4 && hasPrev) {
    var bestRepeats = 9999;
    for (var attempt = 0; attempt < 6; attempt++) {
      var candOrder = (attempt === 0) ? bestOrder : makeCandidateOrder();
      var rep = 0;
      for (var ci = 0; ci + 1 < candOrder.length; ci += 2) {
        if (prevMap[wcDuoPairSig(candOrder[ci].id, candOrder[ci + 1].id)]) rep++;
      }
      if (rep < bestRepeats) {
        bestRepeats = rep;
        bestOrder = candOrder;
        if (rep === 0) break;
      }
    }
  }
  return bestOrder;
}

// Finalize all pairings right when Round 1 starts (Balanced 2-Pot Shuffle with automatic pure-random fallback!)
function wcDuoFinalizePairsForMatch(safeOnly) {
  if (!wcIsDuoActive()) return;
  var unpaired = wcDuoFindUnpairedPlayers('');
  if (safeOnly) {
    unpaired = unpaired.filter(function(p) { return p && p.safe; });
  }
  if (unpaired.length >= 2) {
    unpaired = wcDuoBuildMatchmakingOrder(unpaired, wcDuoState.lastMatchPairKeys || {});
  }

  // Pair shuffled players sequentially
  var nextPrevMap = {};
  while (unpaired.length >= 2) {
    var a = unpaired.shift();
    var b = unpaired.shift();
    wcDuoCreatePair(a, b, false);
    if (!a.isBot && !b.isBot) nextPrevMap[wcDuoPairSig(a.id, b.id)] = true;
  }
  // If 1 odd player remains, spawn a friendly Bot Partner so nobody plays alone!
  if (unpaired.length === 1) {
    wcDuoSpawnBotPartnerFor(unpaired[0], !!safeOnly);
  }
  // Remember formed random human pairs for next match's anti-repeat shuffle
  if (!safeOnly && Object.keys(nextPrevMap).length > 0) {
    wcDuoState.lastMatchPairKeys = nextPrevMap;
  }
}

// Called at start of every round inside wcSetupRound
function wcDuoOnRoundSetup(roundNum) {
  if (!wcIsDuoActive()) return;
  // Finalize on R1 AND as a safety net on any subsequent round if an unpaired alive player ever exists
  if (roundNum === 1 || wcDuoFindUnpairedPlayers('').length > 0) {
    wcDuoFinalizePairsForMatch(false);
  }
  for (var i = 0; i < wcDuoState.pairs.length; i++) {
    wcDuoState.pairs[i].roundAnswered = [];
    wcDuoState.pairs[i].savedByShieldThisRound = false;
  }
  for (var j = 0; j < wcPlayers.length; j++) {
    if (!wcPlayers[j]) continue;
    wcPlayers[j].duoAnsweredSelf = false;
    wcPlayers[j].duoCarriedThisRound = false;
    wcPlayers[j].duoBotScheduledRound = 0;
    wcPlayers[j].duoPrePairAnswered = false;
  }
}

// Fair Supportive Bot Companion (STRICTLY Round 3–4, ONLY AFTER human partner answers first!):
// Never carries an AFK human — simply helps a human who already answered valid earn a fair Perisai Kompak (2/2) in R3–4.
function wcDuoScheduleBotCompanionAnswer(botPartner, pair) {
  if (!wcIsDuoActive() || (typeof wcBotDemoActive !== 'undefined' && wcBotDemoActive)) return false;
  if (!botPartner || !botPartner.isBot || !botPartner.alive || botPartner.duoAnsweredSelf) return false;
  if (!pair || pair.shield >= 1 || !wcDuoCanEarnShield()) return false;
  if (botPartner.duoBotScheduledRound === wcRoundNumber) return false;
  botPartner.duoBotScheduledRound = wcRoundNumber;

  var remMs = (typeof wcTimeLeft === 'number' && wcTimeLeft > 0) ? (wcTimeLeft * 1000) : 8000;
  var maxDelay = Math.max(380, remMs - 850);
  var pType = (botPartner.duoBotPersona && botPartner.duoBotPersona.persona) || 'sorak';
  var delayMs;
  if (pType === 'suhu') {
    delayMs = Math.min(maxDelay, 1100 + Math.floor(Math.random() * 750));
  } else if (pType === 'panik') {
    var clutchFloor = Math.min(maxDelay, Math.max(2200, remMs - 2400));
    delayMs = Math.min(maxDelay, clutchFloor + Math.floor(Math.random() * Math.max(150, maxDelay - clutchFloor)));
  } else {
    delayMs = Math.min(maxDelay, 1600 + Math.floor(Math.random() * 950));
  }

  var tid = setTimeout(function() {
    if (!wcIsDuoActive() || (typeof wcBotDemoActive !== 'undefined' && wcBotDemoActive)) return;
    if (typeof wcPaused !== 'undefined' && wcPaused) return;
    if ((wcPhase !== 'playing' && wcPhase !== 'lag_grace') || !wcCurrentRule) return;
    if (!botPartner || !botPartner.alive || botPartner.duoAnsweredSelf) return;
    if (!pair || pair.shield >= 1 || !wcDuoCanEarnShield()) return;

    var samples = (typeof wcFindSampleWordsForRule === 'function')
      ? wcFindSampleWordsForRule(wcCurrentRule.check, 12)
      : [];
    var avail = samples.filter(function(w) { return w && !wcUsedWords.has(w); });
    if (avail.length === 0) return;
    if (pType === 'suhu') {
      // Suhu prefers longer, more impressive valid KBBI words
      avail.sort(function(a, b) { return b.length - a.length; });
    }
    var chosen = avail[0];
    if (!chosen) return;
    wcDuoHandlePlayerAnswer(botPartner, chosen);
  }, delayMs);

  if (typeof wcBotTimers !== 'undefined' && Array.isArray(wcBotTimers)) {
    wcBotTimers.push(tid);
  }
  return true;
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
  if (!pair) {
    player.duoPrePairAnswered = true;
    return false;
  }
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
  if (word) pair.lastMatchWord = String(word).toUpperCase();
  if (!player.isBot && wcDuoState.sessionAnswers) {
    wcDuoState.sessionAnswers[myKey] = (wcDuoState.sessionAnswers[myKey] || 0) + 1;
  }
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
      var botCarryQuip = (partner.isBot && partner.duoBotPersona)
        ? wcDuoPickRandomQuip(partner.duoBotPersona.carryQuips, 'DIGENDONG!')
        : 'DIGENDONG!';
      if (isAq) {
        partner.vy = -2.45;
        partner.vx += (player.x - partner.x) * 0.03;
        wcAqSpawnSplash(partner.x, partner.y, pair.color, 8, false);
        wcAqSpawnFloatTag(partner.x, partner.y - (partner.r || 15) - 6, botCarryQuip, partner.isBot ? '#0f172a' : '#16a34a', partner.isBot ? '#fde047' : '#ffffff');
      } else {
        partner.vx += (player.x - partner.x) * 0.03;
        partner.vy += (player.y - partner.y) * 0.03;
        if (partner.isBot && partner.duoBotPersona) {
          var carryAnchor = (typeof wcDuoUseClassicTwinPod === 'function' && wcDuoUseClassicTwinPod())
            ? (wcDuoGetPairMembers(pair)[0] || partner)
            : partner;
          wcDuoSpawnShieldBanner(carryAnchor.x, carryAnchor.y - (carryAnchor.r || 15) - 18, botCarryQuip, 'banter');
        }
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

    // Fair Supportive Bot Companion: strictly in Round 3–4, ONLY after human partner answered first!
    if (!player.isBot && partner && partner.isBot && partner.alive && !partner.duoAnsweredSelf && pair.shield < 1 && wcDuoCanEarnShield()) {
      wcDuoScheduleBotCompanionAnswer(partner, pair);
    }
  } else {
    // SECOND ANSWER (2/2): DUO KOMPAK! Grant +1 Shield Duo (max 1, strictly Round 3–4 while >2 Duos remain)
    var grantedShield = false;
    if (pair.shield < 1 && wcDuoCanEarnShield()) {
      pair.shield = 1;
      grantedShield = true;
    }
    var botAnsQuip = (player.isBot && player.duoBotPersona)
      ? wcDuoPickRandomQuip(player.duoBotPersona.answerQuips, '')
      : '';
    var tagLbl = grantedShield
      ? (botAnsQuip ? (botAnsQuip + ' +SHIELD') : 'KOMPAK! +SHIELD')
      : (botAnsQuip || 'DUO KOMPAK!');
    if (isAq) {
      wcAqSpawnSplash(player.x, player.y, grantedShield ? '#38bdf8' : '#fde047', 12, false);
      wcAqSpawnFloatTag(player.x, player.y - (player.r || 15) - 8, tagLbl, '#0ea5e9', '#ffffff');
    } else if (grantedShield) {
      var bannerAnchor = (typeof wcDuoUseClassicTwinPod === 'function' && wcDuoUseClassicTwinPod())
        ? (wcDuoGetPairMembers(pair)[0] || player)
        : player;
      var gainText = botAnsQuip ? (botAnsQuip + ' +SHIELD DUO!') : '+SHIELD DUO!';
      wcDuoSpawnShieldBanner(bannerAnchor.x, bannerAnchor.y - (bannerAnchor.r || 15) - 18, gainText, 'gain');
    }
    wcShockwaves.push({ x: player.x, y: player.y, r: player.r * 0.7, maxR: Math.max(96, player.r * 4.8), alpha: 0.95, color: grantedShield ? '#38bdf8' : '#fde047' });
    if (grantedShield) {
      wcShockwaves.push({ x: player.x, y: player.y, r: player.r * 0.45, maxR: Math.max(76, player.r * 3.6), alpha: 0.9, color: '#fde047', thin: true });
    }
    wcSpawnBurst(player.x, player.y, grantedShield ? '#38bdf8' : '#fde047', 16, 4.0);
    if (partner && partner.alive) {
      partner.popScale = 1.32;
      wcSpawnBurst(partner.x, partner.y, '#fde047', 10, 3.0);
    }
    wcSpawnFloatingPill(player, word, false);
  }

  // SFX
  var nowMs = Date.now();
  if (nowMs - wcLastSafeSoundTs > 140) {
    wcLastSafeSoundTs = nowMs;
    if (isSecondAnswer && typeof grantedShield !== 'undefined' && grantedShield && window.sounds && typeof window.sounds.playWordClashShieldGain === 'function') {
      window.sounds.playWordClashShieldGain();
    } else if (isSecondAnswer && window.sounds && typeof window.sounds.playGreenChime === 'function') {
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
    if (p.isBot && !(typeof wcBotDemoActive !== 'undefined' && wcBotDemoActive) && p.duoBotScheduledRound !== wcRoundNumber) {
      return false;
    }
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

function wcDuoSpawnShieldBanner(x, y, text, kind) {
  if (!Array.isArray(wcDuoState.shieldBanners)) wcDuoState.shieldBanners = [];
  wcDuoState.shieldBanners.push({
    x: x,
    y: y,
    text: String(text || 'SHIELD PECAH!'),
    kind: kind || 'break', // 'break' | 'gain' | 'banter'
    createdAt: (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(),
    ttlMs: kind === 'banter' ? 1350 : (kind === 'gain' ? 1500 : 1850)
  });
  if (wcDuoState.shieldBanners.length > 10) wcDuoState.shieldBanners.shift();
}

function wcDuoSpawnShieldBreakFx(x, y, rad, spawnBanner) {
  if (!Array.isArray(wcDuoState.shieldShards)) wcDuoState.shieldShards = [];
  var isCr = (typeof wcIsCarromTheme === 'function') && wcIsCarromTheme();
  var palette = isCr
    ? ['#f8fafc', '#e2e8f0', '#94a3b8', '#fbbf24', '#ffffff']
    : ['#e0f2fe', '#38bdf8', '#0284c7', '#fde047', '#ffffff'];
  var count = 14;
  var baseR = Math.max(14, rad || 16);
  for (var i = 0; i < count; i++) {
    var ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
    var spd = 2.0 + Math.random() * 3.4;
    var sz = 4.2 + Math.random() * 4.4;
    wcDuoState.shieldShards.push({
      x: x + Math.cos(ang) * (baseR * 0.72),
      y: y + Math.sin(ang) * (baseR * 0.62),
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - (0.9 + Math.random() * 1.1),
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() < 0.5 ? -1 : 1) * (0.14 + Math.random() * 0.22),
      sz: sz,
      aspect: 0.45 + Math.random() * 0.45,
      color: palette[i % palette.length],
      alpha: 1.0,
      life: 0,
      maxLife: 0.72 + Math.random() * 0.28
    });
  }
  if (wcDuoState.shieldShards.length > 96) {
    wcDuoState.shieldShards.splice(0, wcDuoState.shieldShards.length - 96);
  }
  if (typeof wcShockwaves !== 'undefined' && Array.isArray(wcShockwaves)) {
    wcShockwaves.push({ x: x, y: y, r: baseR * 0.75, maxR: Math.max(88, baseR * 4.4), alpha: 0.96, color: '#38bdf8' });
    wcShockwaves.push({ x: x, y: y, r: baseR * 0.5, maxR: Math.max(66, baseR * 3.1), alpha: 0.92, color: '#ffffff', thin: true });
  }
  if (spawnBanner) {
    wcDuoSpawnShieldBanner(x, y - baseR - 14, 'SHIELD PECAH! SELAMAT', 'break');
  }
}

// Cross-theme canvas renderer for Shield Shatter polygon shards & crisp floating shield banners (Space Orbit + Aquarium!)
function wcDuoDrawShieldFx(ctx, now, isLightTheme, dt) {
  if (!wcIsDuoActive() || !ctx) return;
  var stepDt = (typeof dt === 'number' && dt > 0 && dt < 0.12) ? dt : 0.016;
  var shards = wcDuoState.shieldShards || [];
  var banners = wcDuoState.shieldBanners || [];
  if (shards.length === 0 && banners.length === 0) return;

  var scale60 = stepDt * 60;
  ctx.save();
  // 1. Faceted crystal shield shatter shards (sharp polygons with crisp highlight edge — zero neon blur!)
  for (var i = shards.length - 1; i >= 0; i--) {
    var sh = shards[i];
    sh.life += stepDt;
    if (sh.life >= sh.maxLife) {
      shards.splice(i, 1);
      continue;
    }
    sh.x += sh.vx * scale60;
    sh.y += sh.vy * scale60;
    sh.vx *= Math.pow(0.955, scale60);
    sh.vy = sh.vy * Math.pow(0.96, scale60) + 0.13 * scale60;
    sh.rot += sh.vrot * scale60;
    var fadeT = Math.max(0, 1 - (sh.life / sh.maxLife));
    var a = Math.min(1, fadeT * 1.5);

    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(sh.x, sh.y);
    ctx.rotate(sh.rot);
    var s = sh.sz;
    var w = s * sh.aspect;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(w, -s * 0.12);
    ctx.lineTo(w * 0.38, s * 0.85);
    ctx.lineTo(-w * 0.85, s * 0.25);
    ctx.closePath();
    ctx.fillStyle = sh.color;
    ctx.fill();
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = isLightTheme ? 'rgba(15, 23, 42, 0.55)' : 'rgba(255, 255, 255, 0.82)';
    ctx.stroke();
    ctx.restore();
  }

  // 2. Crisp floating banners ('PERISAI PECAH! SELAMAT' / '+PERISAI KOMPAK!')
  var curNow = (typeof performance !== 'undefined' && performance.now) ? performance.now() : (now || Date.now());
  var maxW = (typeof WC_CANVAS_W === 'number' && WC_CANVAS_W > 100) ? WC_CANVAS_W : 360;
  for (var bi = banners.length - 1; bi >= 0; bi--) {
    var bn = banners[bi];
    var ageMs = Math.max(0, curNow - bn.createdAt);
    if (ageMs >= bn.ttlMs) {
      banners.splice(bi, 1);
      continue;
    }
    var prog = ageMs / bn.ttlMs;
    var popScale = 1;
    var alphaB = 1;
    if (ageMs < 180) {
      var u = ageMs / 180;
      popScale = 0.62 + 0.38 * (1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2));
      alphaB = Math.min(1, u * 1.9);
    } else if (prog > 0.72) {
      var f = (prog - 0.72) / 0.28;
      alphaB = Math.max(0, 1 - f * f);
    }
    var liftY = prog * 24;
    var bxCenter = bn.x;
    var byCenter = Math.max(24, bn.y - liftY);

    ctx.save();
    ctx.globalAlpha = alphaB;
    ctx.font = '900 9.5px Outfit, sans-serif';
    var tw = ctx.measureText(bn.text).width;
    var iconZone = 16;
    var pw = Math.min(maxW - 16, tw + iconZone + 14);
    var ph = 20;
    var px = Math.max(8, Math.min(maxW - pw - 8, bxCenter - pw * 0.5));
    var py = byCenter - ph * 0.5;
    var pivX = px + pw * 0.5;
    var pivY = py + ph * 0.5;
    ctx.translate(pivX, pivY);
    ctx.scale(popScale, popScale);
    ctx.translate(-pivX, -pivY);

    var isBreak = (bn.kind === 'break');
    var isBanter = (bn.kind === 'banter');
    _wcDuoRoundStadium(ctx, px, py + 1.8, pw, ph, ph * 0.5);
    ctx.fillStyle = isLightTheme ? 'rgba(42, 30, 20, 0.24)' : 'rgba(0, 0, 0, 0.45)';
    ctx.fill();

    _wcDuoRoundStadium(ctx, px, py, pw, ph, ph * 0.5);
    if (isBanter) {
      ctx.fillStyle = isLightTheme ? '#3b2c1d' : '#1e293b';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = isLightTheme ? '#d97706' : '#f59e0b';
      ctx.stroke();

      // Crisp chat-bubble icon dot for bot banter
      var cxI = px + 11.5;
      var cyI = py + ph * 0.5;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(cxI, cyI - 0.5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cxI - 2.6, cyI + 2.4);
      ctx.lineTo(cxI - 4.4, cyI + 5.0);
      ctx.lineTo(cxI + 0.4, cyI + 3.4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fef9c3';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(bn.text, px + iconZone + 4, cyI + 0.5);
      ctx.restore();
      continue;
    }

    ctx.fillStyle = isBreak
      ? (isLightTheme ? '#0c4a6e' : '#082f49')
      : (isLightTheme ? '#0369a1' : '#0284c7');
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = isBreak ? '#38bdf8' : '#fde047';
    ctx.stroke();

    // Crisp vector shield (with lightning crack if broken!)
    var sx = px + 11.5;
    var sy = py + ph * 0.5;
    ctx.fillStyle = isBreak ? '#7dd3fc' : '#fde047';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 5.2);
    ctx.lineTo(sx + 4.4, sy - 3.2);
    ctx.lineTo(sx + 3.8, sy + 1.6);
    ctx.lineTo(sx, sy + 5.2);
    ctx.lineTo(sx - 3.8, sy + 1.6);
    ctx.lineTo(sx - 4.4, sy - 3.2);
    ctx.closePath();
    ctx.fill();
    if (isBreak) {
      ctx.strokeStyle = '#082f49';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(sx + 0.6, sy - 4.2);
      ctx.lineTo(sx - 1.4, sy - 0.4);
      ctx.lineTo(sx + 1.2, sy + 0.8);
      ctx.lineTo(sx - 0.8, sy + 4.2);
      ctx.stroke();
    }

    ctx.fillStyle = isBreak ? '#e0f2fe' : '#fef9c3';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(bn.text, px + iconZone + 4, sy + 0.5);
    ctx.restore();
  }
  ctx.restore();
}

// Called right at the start of wcStartBattlePhase():
// 1) Finalizes any surviving unpaired R1 late-joiners (so ZERO solo players enter Battle/R2!)
// 2) Breaks Perisai Kompak (shield) to save 0/2 failed Duos before Clash begins (unless Final 2 Sudden Death!)
function wcDuoApplyShieldSavesBeforeBattle() {
  if (!wcIsDuoActive()) return 0;
  // Pair any safe unpaired R1 late-joiners (spawning 1 carried Bot Partner if odd) before battle & champion checks
  if (wcDuoFindUnpairedPlayers('').some(function(p) { return p && p.safe; })) {
    wcDuoFinalizePairsForMatch(true);
  }
  var alivePairs = wcDuoGetAlivePairs();
  if (alivePairs.length <= 2) return 0; // Final 2 Duos: Sudden Death, shields do not auto-save!
  // In Carrom 3D theme, let the Golden Striker physically bounce off Shield Duos during clash if at least 1 other player is safe!
  if (typeof wcIsCarromTheme === 'function' && wcIsCarromTheme()) {
    var anySafeForCarrom = wcPlayers.some(function(p) { return p && p.alive && p.safe; });
    if (anySafeForCarrom) return 0;
  }
  var savedCount = 0;
  var isAq = (typeof wcIsAquariumTheme === 'function') && wcIsAquariumTheme();
  var isTwinPod = !isAq && (typeof wcDuoUseClassicTwinPod === 'function') && wcDuoUseClassicTwinPod();
  for (var i = 0; i < alivePairs.length; i++) {
    var pr = alivePairs[i];
    if (pr.roundAnswered.length === 0 && pr.shield > 0) {
      pr.shield = 0;
      pr.savedByShieldThisRound = true;
      savedCount++;
      var mems = wcDuoGetPairMembers(pr);
      var aliveMems = mems.filter(function(m) { return m && m.alive; });
      for (var mi = 0; mi < aliveMems.length; mi++) {
        var m = aliveMems[mi];
        m.safe = true;
        m.popScale = 1.38;
        m.dupShakeTime = 0.42;
        m.bumpFlash = 0.30;
        if (isAq) {
          wcDuoSpawnShieldBreakFx(m.x, m.y, m.r || 16, mi === 0);
          if (typeof wcAqSpawnSplash === 'function') wcAqSpawnSplash(m.x, m.y, '#38bdf8', 10, false);
        } else if (!isTwinPod || mi === 0) {
          wcDuoSpawnShieldBreakFx(m.x, m.y, (m.r || 16) * (isTwinPod ? 1.35 : 1.0), true);
        }
        wcSpawnBurst(m.x, m.y, '#38bdf8', 10, 3.2);
      }
    }
  }
  if (savedCount > 0 && window.sounds && typeof window.sounds.playWordClashShieldBreak === 'function') {
    window.sounds.playWordClashShieldBreak();
  }
  return savedCount;
}

// True when a live paired fish in Aquarium Cupang uses the shared Crystal Twin Water Bubble instead of separate bubbles/strings
function wcDuoUsesAquariumTwinBubble(player) {
  if (!wcIsDuoActive() || !player || !player.alive || !player.duoPairId) return false;
  if (typeof wcIsAquariumTheme === 'function' && !wcIsAquariumTheme()) return false;
  var pr = wcDuoGetPairById(player.duoPairId);
  if (!pr) return false;
  var mems = wcDuoGetPairMembers(pr);
  return mems.length >= 2 && !!(mems[0] && mems[0].alive && mems[1] && mems[1].alive);
}

// Natural schooling-pair swimming cohesion so Duo partners cruise smoothly side-by-side (zero overlapping!)
function wcDuoApplyPartnerCohesion(dt) {
  if (!wcIsDuoActive() || wcPhase === 'clash') return;
  var safeDt = Math.min(0.05, Math.max(0.004, dt || 0.016));
  var isAq = (typeof wcIsAquariumTheme === 'function') && wcIsAquariumTheme();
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
    if (isAq) {
      // Aquarium Schooling Pair: side-by-side spacing (30..48px) + Boids heading alignment
      var idealMin = 30;
      var idealMax = 48;
      if (dist > idealMax && dist < 380) {
        var nx = dx / dist, ny = dy / dist;
        var pull = Math.min(2.6, (dist - idealMax) * 0.022) * safeDt * 22;
        a.vx += nx * pull; a.vy += ny * pull;
        b.vx -= nx * pull; b.vy -= ny * pull;
      } else if (dist > 0.5 && dist < idealMin) {
        var snx = dx / dist, sny = dy / dist;
        var push = (idealMin - dist) * 0.024 * safeDt * 18;
        a.vx -= snx * push; a.vy -= sny * push;
        b.vx += snx * push; b.vy += sny * push;
      }
      if (dist < 115) {
        var align = Math.min(0.14, safeDt * 4.2);
        var avgVx = ((a.vx || 0) + (b.vx || 0)) * 0.5;
        var avgVy = ((a.vy || 0) + (b.vy || 0)) * 0.5;
        a.vx = (a.vx || 0) + (avgVx - (a.vx || 0)) * align;
        b.vx = (b.vx || 0) + (avgVx - (b.vx || 0)) * align;
        a.vy = (a.vy || 0) + (avgVy - (a.vy || 0)) * align;
        b.vy = (b.vy || 0) + (avgVy - (b.vy || 0)) * align;
      }
    } else {
      var idealMaxC = 74;
      if (dist > idealMaxC && dist < 340) {
        var pullC = Math.min(1.6, (dist - idealMaxC) * 0.014) * safeDt * 18;
        var nxC = dx / dist, nyC = dy / dist;
        a.vx += nxC * pullC; a.vy += nyC * pullC;
        b.vx -= nxC * pullC; b.vy -= nyC * pullC;
      }
    }
  }
}

// Subtle underwater micro-bubble wake ONLY when an Aquarium Duo is momentarily separated (>115px); zero fishing-line strings!
function wcDuoDrawTethers(ctx, now, isLightTheme, isLowPower) {
  if (!wcIsDuoActive() || isLowPower) return;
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
    var dist = Math.hypot(b.x - a.x, b.y - a.y);
    // Clean water when swimming together; only show 4 tiny rising glass bubbles if momentarily separated
    if (dist < 115) continue;

    var fadeIn = Math.min(1, (dist - 115) / 55);
    var hasShield = (pr.shield > 0);
    var count = 4;
    for (var bi = 1; bi <= count; bi++) {
      var t = bi / (count + 1);
      var bx = a.x + (b.x - a.x) * t;
      var by = a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * 10 + (noAnim ? 0 : Math.sin(now * 0.004 + pr.num + bi * 1.3) * 2.2);
      var br = (bi === 2 || bi === 3) ? 2.5 : 1.75;
      ctx.globalAlpha = fadeIn * 0.58;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = hasShield
        ? (isLightTheme ? 'rgba(14, 165, 233, 0.25)' : 'rgba(186, 230, 253, 0.28)')
        : (isLightTheme ? 'rgba(255, 255, 255, 0.32)' : 'rgba(224, 242, 254, 0.24)');
      ctx.fill();
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = hasShield ? '#38bdf8' : pr.color;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx - br * 0.34, by - br * 0.34, br * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fill();
    }
  }
  ctx.restore();
}

// Crystal Twin Water Bubble floating gracefully above each Aquarium Duo pair (replaces cluttered double bubbles & fishing-line tethers!)
function wcDuoDrawAquariumTwinBubbles(ctx, now, isLightTheme, isLowPower) {
  if (!wcIsDuoActive() || !ctx) return;
  if (typeof wcIsAquariumTheme === 'function' && !wcIsAquariumTheme()) return;
  var alivePairs = wcDuoGetAlivePairs();
  if (alivePairs.length === 0) return;

  var noAnim = document.body && document.body.classList.contains('no-animations');
  var showPhoto = (typeof wcAqShowAvatar === 'undefined') ? true : !!wcAqShowAvatar;
  var csNow = (typeof wcAqState !== 'undefined' && wcAqState && typeof wcAqState.crowdScale === 'number')
    ? wcAqState.crowdScale : 1.0;
  var tank = (typeof WC_AQ_TANK !== 'undefined' && WC_AQ_TANK)
    ? WC_AQ_TANK
    : { x: 0, y: 0, w: (typeof WC_CANVAS_W === 'number' ? WC_CANVAS_W : 360), h: (typeof WC_CANVAS_H === 'number' ? WC_CANVAS_H : 520) };
  var waterTop = (typeof WC_AQ_WATER_TOP === 'number') ? WC_AQ_WATER_TOP : 38;
  var isActiveRound = (wcPhase === 'playing' || wcPhase === 'lag_grace' || wcPhase === 'clash');

  ctx.save();
  for (var i = 0; i < alivePairs.length; i++) {
    var pr = alivePairs[i];
    var mems = wcDuoGetPairMembers(pr);
    if (mems.length < 2) continue;
    var a = mems[0], b = mems[1];
    if (!a || !b || !a.alive || !b.alive) continue;

    var hasShield = (pr.shield > 0);
    var isKompak = (pr.roundAnswered.length >= 2);
    var isSafe = isActiveRound && (a.safe || b.safe);
    var baseFishR = Math.max(a.r || 14, b.r || 14);
    var fishVisR = (typeof wcAqGetFishRadius === 'function') ? wcAqGetFishRadius(baseFishR) : baseFishR;

    var avR = Math.max(9.5, Math.min(13.0, (11.8 * Math.max(0.80, csNow))));
    var avGap = 2.5;
    var padX = 4.5;
    var padY = 3.2;
    var capW = showPhoto ? (avR * 4 + avGap + padX * 2) : 44;
    var capH = showPhoto ? (avR * 2 + padY * 2) : 18;

    // Target anchor above the midpoint of both swimming partners, smoothed with underwater buoyancy
    var rawMx = (a.x + b.x) * 0.5;
    var rawTopY = Math.min(a.y, b.y) - fishVisR * 1.12 - (showPhoto ? (capH * 0.5 + 10) : 14);
    var avgVx = ((a.vx || 0) + (b.vx || 0)) * 0.5;
    var targX = rawMx - Math.max(-7, Math.min(7, avgVx * 1.5));
    var targY = rawTopY;
    var minX = tank.x + capW * 0.5 + 10;
    var maxX = tank.x + tank.w - capW * 0.5 - 10;
    var minY = waterTop + capH * 0.5 + 12;
    var maxY = tank.y + tank.h - capH * 0.5 - 24;
    targX = Math.max(minX, Math.min(maxX, targX));
    targY = Math.max(minY, Math.min(maxY, targY));

    if (typeof pr._aqBubX !== 'number' || isNaN(pr._aqBubX)) {
      pr._aqBubX = targX;
      pr._aqBubY = targY;
    } else {
      pr._aqBubX += (targX - pr._aqBubX) * 0.22;
      pr._aqBubY += (targY - pr._aqBubY) * 0.22;
    }
    var bobY = (!isLowPower && !noAnim && wcPhase !== 'clash')
      ? Math.sin(now * 0.0034 + pr.num * 1.7) * 1.8
      : 0;
    var bx = pr._aqBubX;
    var by = pr._aqBubY + bobY;

    // 1. Two tiny organic rising micro-bubbles linking fish heads softly to the shared glass bubble (zero strings!)
    if (!isLowPower) {
      var anchors = [a, b];
      for (var ai = 0; ai < 2; ai++) {
        var f = anchors[ai];
        var tx0 = bx + (ai === 0 ? -avR * 0.72 : avR * 0.72);
        var ty0 = by + capH * 0.5 + 1;
        var fx0 = f.x;
        var fy0 = f.y - fishVisR * 0.72;
        if (Math.hypot(tx0 - fx0, ty0 - fy0) < 92) {
          var m1x = fx0 + (tx0 - fx0) * 0.42;
          var m1y = fy0 + (ty0 - fy0) * 0.42;
          var m2x = fx0 + (tx0 - fx0) * 0.74;
          var m2y = fy0 + (ty0 - fy0) * 0.74;
          var pts = [[m1x, m1y, 1.55], [m2x, m2y, 2.35]];
          for (var pi = 0; pi < pts.length; pi++) {
            ctx.beginPath();
            ctx.arc(pts[pi][0], pts[pi][1], pts[pi][2], 0, Math.PI * 2);
            ctx.fillStyle = hasShield ? 'rgba(186, 230, 253, 0.36)' : 'rgba(255, 255, 255, 0.30)';
            ctx.fill();
            ctx.lineWidth = 0.85;
            ctx.strokeStyle = hasShield ? 'rgba(56, 189, 248, 0.85)' : (isLightTheme ? 'rgba(66, 52, 40, 0.45)' : 'rgba(255, 255, 255, 0.65)');
            ctx.stroke();
          }
        }
      }
    }

    var rx0 = bx - capW * 0.5;
    var ry0 = by - capH * 0.5;
    var rad = capH * 0.5;

    // 2. Soft natural drop shadow (no AI neon glow)
    if (!isLowPower) {
      _wcDuoRoundStadium(ctx, rx0, ry0 + 1.8, capW, capH, rad);
      ctx.fillStyle = isLightTheme ? 'rgba(42, 30, 20, 0.22)' : 'rgba(0, 0, 0, 0.36)';
      ctx.fill();
    }

    // 3. Translucent crystal glass twin bubble body (solid crisp glass fill when crowded/low-power to cut GC gradient churn)
    _wcDuoRoundStadium(ctx, rx0, ry0, capW, capH, rad);
    if (isLowPower || alivePairs.length >= 10) {
      ctx.fillStyle = hasShield
        ? (isLightTheme ? 'rgba(186, 230, 253, 0.84)' : 'rgba(12, 74, 110, 0.72)')
        : (isSafe
          ? (isLightTheme ? 'rgba(220, 252, 231, 0.84)' : 'rgba(15, 62, 36, 0.72)')
          : (isLightTheme ? 'rgba(244, 236, 224, 0.82)' : 'rgba(15, 23, 42, 0.68)'));
    } else {
      var glassG = ctx.createLinearGradient(rx0, ry0, rx0, ry0 + capH);
      if (hasShield) {
        glassG.addColorStop(0, isLightTheme ? 'rgba(186, 230, 253, 0.88)' : 'rgba(14, 165, 233, 0.44)');
        glassG.addColorStop(1, isLightTheme ? 'rgba(125, 211, 252, 0.72)' : 'rgba(8, 47, 73, 0.72)');
      } else if (isSafe) {
        glassG.addColorStop(0, isLightTheme ? 'rgba(220, 252, 231, 0.86)' : 'rgba(22, 163, 74, 0.38)');
        glassG.addColorStop(1, isLightTheme ? 'rgba(187, 247, 208, 0.72)' : 'rgba(15, 23, 42, 0.72)');
      } else {
        glassG.addColorStop(0, isLightTheme ? 'rgba(255, 250, 242, 0.84)' : 'rgba(224, 242, 254, 0.24)');
        glassG.addColorStop(1, isLightTheme ? 'rgba(226, 215, 197, 0.76)' : 'rgba(15, 23, 42, 0.68)');
      }
      ctx.fillStyle = glassG;
    }
    ctx.fill();

    // Crisp outer glass/pair rim (double sky-blue + gold when Shield Duo is active!)
    ctx.lineWidth = hasShield ? 2.1 : 1.7;
    ctx.strokeStyle = hasShield
      ? (isLightTheme ? '#0369a1' : '#38bdf8')
      : (isSafe ? '#22c55e' : pr.color);
    ctx.stroke();

    if (hasShield) {
      _wcDuoRoundStadium(ctx, rx0 - 1.9, ry0 - 1.9, capW + 3.8, capH + 3.8, rad + 1.9);
      ctx.lineWidth = 1.0;
      ctx.strokeStyle = isLightTheme ? 'rgba(180, 83, 9, 0.78)' : 'rgba(253, 224, 71, 0.85)';
      ctx.stroke();
    }

    // 4. Side-by-side circular avatars inside the crystal water bubble
    if (showPhoto) {
      var avCenters = [
        { pl: a, x: bx - avR - avGap * 0.5, y: by },
        { pl: b, x: bx + avR + avGap * 0.5, y: by }
      ];
      for (var vi = 0; vi < 2; vi++) {
        var mpl = avCenters[vi].pl;
        var ax = avCenters[vi].x;
        var ay = avCenters[vi].y;
        var avObj = (typeof wcGetAvatarObj === 'function')
          ? wcGetAvatarObj(mpl.id, mpl.name, mpl.avatarUrl, mpl.color || pr.color)
          : null;

        ctx.save();
        ctx.beginPath();
        ctx.arc(ax, ay, avR, 0, Math.PI * 2);
        ctx.clip();
        if (avObj && avObj.img && avObj.img.complete && avObj.img.naturalWidth > 0) {
          ctx.drawImage(avObj.img, ax - avR, ay - avR, avR * 2, avR * 2);
        } else {
          ctx.fillStyle = mpl.color || pr.color;
          ctx.fillRect(ax - avR, ay - avR, avR * 2, avR * 2);
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 ' + Math.max(8, Math.round(avR * 0.88)) + 'px Outfit, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(mpl.name || '?').slice(0, 2).toUpperCase(), ax, ay + 0.5);
        }
        // Subtle water-glass specular crescent on each portrait
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath();
        ctx.ellipse(ax - avR * 0.28, ay - avR * 0.42, avR * 0.46, avR * 0.24, -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.beginPath();
        ctx.arc(ax, ay, avR, 0, Math.PI * 2);
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = mpl.duoAnsweredSelf ? '#4ade80' : 'rgba(255, 255, 255, 0.82)';
        ctx.stroke();
      }
    }

    // 5. Top-center compact Duo Crest Pill (`D1` or `[shield] D1` when Shield Duo active) — cached text width!
    var badgeTxt = 'D' + pr.num;
    ctx.font = '900 7.6px Outfit, sans-serif';
    if (typeof pr._aqBadgeW !== 'number') pr._aqBadgeW = ctx.measureText(badgeTxt).width;
    var btw = pr._aqBadgeW;
    var bpw = Math.max(hasShield ? 28 : 20, btw + (hasShield ? 15 : 9));
    var bph = 11.5;
    var brx = bx - bpw * 0.5;
    var bry = showPhoto ? (ry0 - bph * 0.52) : (by - bph * 0.5);
    _wcDuoRoundStadium(ctx, brx, bry, bpw, bph, bph * 0.5);
    ctx.fillStyle = hasShield
      ? (isLightTheme ? '#0369a1' : '#0284c7')
      : (isKompak ? '#d97706' : pr.color);
    ctx.fill();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = hasShield ? '#fde047' : '#ffffff';
    ctx.stroke();

    if (hasShield) {
      var sx = brx + 6.8, sy = bry + bph * 0.5;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 3.4);
      ctx.lineTo(sx + 2.8, sy - 2.1);
      ctx.lineTo(sx + 2.4, sy + 1.1);
      ctx.lineTo(sx, sy + 3.4);
      ctx.lineTo(sx - 2.4, sy + 1.1);
      ctx.lineTo(sx - 2.8, sy - 2.1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeTxt, hasShield ? (brx + 11.5 + (bpw - 11.5) * 0.5) : bx, bry + bph * 0.54);

    // Safe green check pill on top-right corner of the crystal bubble
    if (isSafe) {
      var ckx = rx0 + capW - 2.5;
      var cky = ry0 + 2.5;
      ctx.beginPath();
      ctx.arc(ckx, cky, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = '#16a34a';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ckx - 2.0, cky + 0.1);
      ctx.lineTo(ckx - 0.4, cky + 1.7);
      ctx.lineTo(ckx + 2.3, cky - 1.6);
      ctx.stroke();
    }

    // 6. Single Compact Satin Twin Nameplate tucked cleanly below the crystal bubble (cached name & width!)
    var aqNameKey = (a.name || '') + '|' + (b.name || '');
    ctx.font = '800 8.2px Outfit, "Twemoji Country Flags", sans-serif';
    if (pr._aqCombKey !== aqNameKey) {
      var n1 = (typeof truncateGraphemes === 'function') ? truncateGraphemes(a.name, 7, '…') : String(a.name || '').slice(0, 7);
      var n2 = (typeof truncateGraphemes === 'function') ? truncateGraphemes(b.name, 7, '…') : String(b.name || '').slice(0, 7);
      pr._aqCombName = n1 + ' · ' + n2;
      pr._aqCombW = ctx.measureText(pr._aqCombName).width;
      pr._aqCombKey = aqNameKey;
    }
    var combName = pr._aqCombName;
    var ntw = pr._aqCombW;
    var npw = Math.min(116, Math.max(capW + 4, ntw + 12));
    var nph = 12.2;
    var npx = Math.max(tank.x + 4, Math.min(tank.x + tank.w - npw - 4, bx - npw * 0.5));
    var npy = ry0 + capH + 2.5;

    _wcDuoRoundStadium(ctx, npx, npy, npw, nph, nph * 0.5);
    ctx.fillStyle = isSafe
      ? (isLightTheme ? '#15803d' : '#16a34a')
      : (hasShield
        ? (isLightTheme ? '#0c4a6e' : 'rgba(8, 47, 73, 0.94)')
        : (isLightTheme ? 'rgba(66, 52, 40, 0.92)' : 'rgba(15, 23, 42, 0.90)'));
    ctx.fill();
    ctx.lineWidth = 1.05;
    ctx.strokeStyle = hasShield ? '#38bdf8' : (isSafe ? '#86efac' : pr.color);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(combName, npx + npw * 0.5, npy + nph * 0.54, npw - 8);
  }
  ctx.restore();
}

// Crisp protective crystal bubble domes drawn OVER each shielded fish in Aquarium Cupang (zero blurry neon!)
function wcDuoDrawAquariumShieldDomes(ctx, now, isLightTheme, isLowPower) {
  if (!wcIsDuoActive() || !ctx) return;
  if (typeof wcIsAquariumTheme === 'function' && !wcIsAquariumTheme()) return;
  var alivePairs = wcDuoGetAlivePairs();
  if (alivePairs.length === 0) return;
  var noAnim = document.body && document.body.classList.contains('no-animations');

  ctx.save();
  for (var i = 0; i < alivePairs.length; i++) {
    var pr = alivePairs[i];
    if (!pr || pr.shield <= 0) continue;
    var mems = wcDuoGetPairMembers(pr);
    for (var mi = 0; mi < mems.length; mi++) {
      var f = mems[mi];
      if (!f || !f.alive) continue;
      var fr = (typeof wcAqGetFishRadius === 'function') ? wcAqGetFishRadius(f.r || 15) : (f.r || 15);
      var rx = Math.max(18, fr * 1.44);
      var ry = Math.max(15, fr * 1.16);
      var bobY = (!isLowPower && !noAnim && wcPhase !== 'clash') ? Math.sin(now * 0.0032 + (f.bobPhase || 0)) * 1.4 : 0;
      var fx = f.x;
      var fy = f.y + bobY;

      ctx.save();
      ctx.translate(fx, fy);

      // 1. Translucent crystal dome tint
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = isLightTheme ? 'rgba(3, 105, 161, 0.12)' : 'rgba(56, 189, 248, 0.13)';
      ctx.fill();

      // 2. Crisp outer ice-blue rim
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = isLightTheme ? '#0369a1' : '#38bdf8';
      ctx.stroke();

      // 3. Subtle inner gold armor ring
      ctx.beginPath();
      ctx.ellipse(0, 0, rx - 2.2, ry - 2.0, 0, 0, Math.PI * 2);
      ctx.lineWidth = 0.85;
      ctx.strokeStyle = isLightTheme ? 'rgba(180, 83, 9, 0.55)' : 'rgba(253, 224, 71, 0.52)';
      ctx.stroke();

      // 4. Clean curved glass reflection highlight (top-left)
      ctx.beginPath();
      ctx.ellipse(0, 0, rx - 3.0, ry - 2.8, 0, Math.PI * 1.08, Math.PI * 1.46);
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.strokeStyle = isLightTheme ? 'rgba(255, 255, 255, 0.65)' : 'rgba(224, 242, 254, 0.72)';
      ctx.stroke();

      // 5. Slow gliding gold shimmer arc along rim
      if (!isLowPower && !noAnim) {
        var ang = (now * 0.0020) + pr.num * 1.1 + mi * 2.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx + 0.5, ry + 0.5, 0, ang, ang + 0.72);
        ctx.lineWidth = 2.0;
        ctx.strokeStyle = isLightTheme ? '#d97706' : '#fde047';
        ctx.stroke();
      }

      // 6. Top-crest mini vector shield emblem
      var cyTop = -ry - 0.5;
      ctx.beginPath();
      ctx.arc(0, cyTop, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = isLightTheme ? '#0369a1' : '#0284c7';
      ctx.fill();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = '#fde047';
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(0, cyTop - 3.0);
      ctx.lineTo(2.5, cyTop - 1.8);
      ctx.lineTo(2.1, cyTop + 1.0);
      ctx.lineTo(0, cyTop + 3.0);
      ctx.lineTo(-2.1, cyTop + 1.0);
      ctx.lineTo(-2.5, cyTop - 1.8);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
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
      var botRole1 = (p1.duoBotPersona && p1.duoBotPersona.roleLabel) || 'Bot';
      var botRole2 = (p2.duoBotPersona && p2.duoBotPersona.roleLabel) || 'Bot';
      badge1 = p1.isBot ? (botRole1 + ' · ' + c1 + ' Kata') : ('Kapten · ' + c1 + ' Kata');
      badge2 = p2.isBot ? (botRole2 + ' · ' + c2 + ' Kata') : ('Kapten · ' + c2 + ' Kata');
    } else if (Math.abs(c1 - c2) <= 1 && c1 >= 1 && c2 >= 1) {
      titleText = 'DUO SOULMATE · KOMPAK!';
      badge1 = 'Kompak · ' + c1 + ' Kata';
      badge2 = 'Kompak · ' + c2 + ' Kata';
    } else if (c1 > c2) {
      var isZero2 = (c2 === 0);
      titleText = isZero2 ? 'TULANG PUNGGUNG & SUPPORT DOA!' : 'TULANG PUNGGUNG & TIM HORE!';
      badge1 = 'Tulang Punggung · ' + c1 + ' Kata';
      badge2 = (isZero2 ? 'Support Doa · ' : 'Tim Hore · ') + c2 + ' Kata';
    } else if (c2 > c1) {
      var isZero1 = (c1 === 0);
      titleText = isZero1 ? 'TULANG PUNGGUNG & SUPPORT DOA!' : 'TULANG PUNGGUNG & TIM HORE!';
      badge1 = (isZero1 ? 'Support Doa · ' : 'Tim Hore · ') + c1 + ' Kata';
      badge2 = 'Tulang Punggung · ' + c2 + ' Kata';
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
  var roundWord = String(p1.word || p2.word || '').trim();
  var prevWord = String(pair.lastMatchWord || '').trim();
  var deciderBoxHtml = '';
  if (roundWord) {
    deciderBoxHtml = '<div class="wc-champ-word-box"><div class="wc-champ-word-label">Kata Penentu Duo</div>' + wcBuildChampWordHtml(roundWord) + '</div>';
  } else if (pair.savedByShieldThisRound) {
    var prevWordNote = prevWord
      ? '<div class="wc-champ-shield-prev">Kata terakhir sebelumnya: <b>' + wcEscapeHtml(prevWord) + '</b></div>'
      : '';
    deciderBoxHtml = '<div class="wc-champ-word-box is-shield-win">'
      + '<div class="wc-champ-word-label">Penentu Kemenangan</div>'
      + '<div class="wc-champ-shield-win"><i class="fa-solid fa-shield-halved"></i><span>MENANG VIA SHIELD DUO</span></div>'
      + prevWordNote
      + '</div>';
  } else if (prevWord) {
    deciderBoxHtml = '<div class="wc-champ-word-box"><div class="wc-champ-word-label">Kata Terakhir Duo</div>' + wcBuildChampWordHtml(prevWord) + '</div>';
  } else {
    deciderBoxHtml = '<div class="wc-champ-word-box is-shield-win">'
      + '<div class="wc-champ-word-label">Penentu Kemenangan</div>'
      + '<div class="wc-champ-shield-win is-survive"><i class="fa-solid fa-crown"></i><span>BERTAHAN TERAKHIR</span></div>'
      + '</div>';
  }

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

    var av1 = (p1.avatarUrl && /^(?:https?:\/\/|\/?assets\/|data:image\/)/i.test(p1.avatarUrl))
      ? p1.avatarUrl
      : wcMakeFallbackAvatarDataUri(p1.name, p1.color || pair.color);
    var av2 = (p2.avatarUrl && /^(?:https?:\/\/|\/?assets\/|data:image\/)/i.test(p2.avatarUrl))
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
      + deciderBoxHtml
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
  return wcIsDuoActive()
    && !(typeof wcIsAquariumTheme === 'function' && wcIsAquariumTheme())
    && !(typeof wcIsCarromTheme === 'function' && wcIsCarromTheme());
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

  // 2b. Crisp Outer Protective Armor Shield Shell when Perisai Kompak is active (instant readability at 480p-720p!)
  if (hasShield) {
    var shPad = 3.8;
    var sx0 = x0 - shPad, sy0 = y0 - shPad;
    var sw0 = capW + shPad * 2, sh0 = capH + shPad * 2;
    ctx.save();
    _wcDuoRoundStadium(ctx, sx0, sy0, sw0, sh0, sh0 * 0.5);
    ctx.fillStyle = isLightTheme ? 'rgba(2, 132, 199, 0.14)' : 'rgba(14, 165, 233, 0.16)';
    ctx.fill();
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = isLightTheme ? '#0369a1' : '#38bdf8';
    ctx.stroke();

    // Crisp inner gold bevel accent
    _wcDuoRoundStadium(ctx, sx0 + 1.6, sy0 + 1.6, sw0 - 3.2, sh0 - 3.2, (sh0 - 3.2) * 0.5);
    ctx.lineWidth = 0.95;
    ctx.strokeStyle = isLightTheme ? 'rgba(180, 83, 9, 0.62)' : 'rgba(253, 224, 71, 0.68)';
    ctx.stroke();

    // Crisp top-left glass specular arc
    ctx.beginPath();
    ctx.moveTo(sx0 + sh0 * 0.42, sy0 + 1.1);
    ctx.lineTo(sx0 + sw0 * 0.56, sy0 + 1.1);
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.strokeStyle = isLightTheme ? 'rgba(255, 255, 255, 0.72)' : 'rgba(224, 242, 254, 0.85)';
    ctx.stroke();

    // Subtle animated gold armor energy ticks along the outer capsule perimeter
    if (!isLowPower && !noAnim) {
      _wcDuoRoundStadium(ctx, sx0 - 0.6, sy0 - 0.6, sw0 + 1.2, sh0 + 1.2, (sh0 + 1.2) * 0.5);
      ctx.strokeStyle = isLightTheme ? '#d97706' : '#fde047';
      ctx.lineWidth = 1.75;
      ctx.setLineDash([12, Math.max(24, sw0 * 0.95)]);
      ctx.lineDashOffset = -(now * 0.032 + pr.num * 17);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // 3. Satin Stadium Capsule Chassis (use crisp solid fills when low-power or >=10 pairs to avoid per-frame gradient churn)
  var fastPodFill = isLowPower || (wcDuoState.pairs.length >= 10);
  _wcDuoRoundStadium(ctx, x0, y0, capW, capH, capH * 0.5);
  if (fastPodFill) {
    ctx.fillStyle = isLightTheme
      ? (isKompak ? '#f5e2b0' : (isSafePod ? '#ccf7dc' : '#eae0cd'))
      : (isKompak ? '#2c200b' : (isSafePod ? '#0c2317' : '#121b2d'));
  } else {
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
  }
  ctx.fill();

  // Outer high-contrast satin capsule border
  ctx.lineWidth = isKompak ? 2.2 : 1.75;
  if (fastPodFill) {
    ctx.strokeStyle = isKompak ? '#f59e0b' : (isSafePod ? '#22c55e' : ((isDangerPod && isUrgentWindow) ? '#fe2c55' : pr.color));
  } else {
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
    ctx.strokeStyle = rimGrad;
  }
  ctx.stroke();

  // Subtle top satin glass highlight arc inside chassis
  if (!fastPodFill) {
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

  // 5. Center Medallion Emblem between the twin portraits (Bold Shield Crest if Perisai Kompak active, else crisp Duo # badge)
  var medX = cx;
  var medY = cy + ar * 0.78;
  if (hasShield) {
    var sr = Math.max(7.6, ar * 0.48);
    ctx.beginPath();
    ctx.arc(medX, medY + 1.2, sr, 0, Math.PI * 2);
    ctx.fillStyle = isLightTheme ? 'rgba(42, 30, 20, 0.28)' : 'rgba(0, 0, 0, 0.45)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(medX, medY, sr, 0, Math.PI * 2);
    ctx.fillStyle = isLightTheme ? '#0369a1' : '#0284c7';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#fde047';
    ctx.stroke();
    // Crisp vector shield icon inside medallion with bright inner gleam
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(medX, medY - sr * 0.58);
    ctx.lineTo(medX + sr * 0.48, medY - sr * 0.34);
    ctx.lineTo(medX + sr * 0.42, medY + sr * 0.18);
    ctx.lineTo(medX, medY + sr * 0.58);
    ctx.lineTo(medX - sr * 0.42, medY + sr * 0.18);
    ctx.lineTo(medX - sr * 0.48, medY - sr * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.moveTo(medX, medY - sr * 0.48);
    ctx.lineTo(medX - sr * 0.34, medY - sr * 0.28);
    ctx.lineTo(medX - sr * 0.28, medY + sr * 0.08);
    ctx.lineTo(medX, medY + sr * 0.36);
    ctx.closePath();
    ctx.fill();
  } else {
    var tagNum = 'D' + pr.num;
    ctx.font = '900 7.5px Outfit, sans-serif';
    if (typeof pr._podTagW !== 'number') pr._podTagW = ctx.measureText(tagNum).width;
    var ntw = pr._podTagW;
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

  // 6. Combined Compact Satin Nameplate Pill below the Twin Pod (`Budi · Siti`) — cached text & width!
  var podNameKey = (pA.name || '') + '|' + (pB.name || '');
  ctx.font = '800 8.4px Outfit, sans-serif';
  if (pr._podCombKey !== podNameKey) {
    var nA = String(pA.name || 'A').replace(/^@+/, '').slice(0, 6);
    var nB = String(pB.name || 'B').replace(/^@+/, '').slice(0, 6);
    pr._podCombName = nA + ' · ' + nB;
    pr._podCombW = ctx.measureText(pr._podCombName).width;
    pr._podCombKey = podNameKey;
  }
  var pairNameTxt = pr._podCombName;
  var ptw = pr._podCombW;
  var ppw = Math.max(capW * 0.86, ptw + 12);
  var pph = 13;
  var ppx = cx - ppw * 0.5;
  var ppy = y0 + capH + 4.5;

  _wcDuoRoundStadium(ctx, ppx, ppy, ppw, pph, pph * 0.5);
  if (fastPodFill) {
    ctx.fillStyle = isSafePod
      ? (isLightTheme ? '#15803d' : '#166534')
      : (isLightTheme ? 'rgba(56, 43, 32, 0.92)' : 'rgba(15, 23, 42, 0.94)');
  } else {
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
  }
  ctx.fill();
  ctx.lineWidth = hasShield ? 1.35 : 1.05;
  ctx.strokeStyle = hasShield ? (isLightTheme ? '#0369a1' : '#38bdf8') : (isKompak ? '#fde047' : (isSafePod ? '#4ade80' : pr.color));
  ctx.stroke();

  ctx.fillStyle = hasShield ? '#e0f2fe' : (isKompak ? '#fef08a' : '#ffffff');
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
window.wcDuoGetPlayerRankScore = wcDuoGetPlayerRankScore;
window.wcDuoFinalizePairsForMatch = wcDuoFinalizePairsForMatch;
window.wcDuoOnRoundSetup = wcDuoOnRoundSetup;
window.wcDuoTryTakeOverBotSeat = wcDuoTryTakeOverBotSeat;
window.wcDuoScheduleBotCompanionAnswer = wcDuoScheduleBotCompanionAnswer;
window.wcDuoCanEarnShield = wcDuoCanEarnShield;
window.wcDuoIsSuddenDeath = wcDuoIsSuddenDeath;
window.wcDuoHandlePlayerAnswer = wcDuoHandlePlayerAnswer;
window.wcDuoApplyShieldSavesBeforeBattle = wcDuoApplyShieldSavesBeforeBattle;
window.wcDuoGetAlivePairs = wcDuoGetAlivePairs;
window.wcDuoApplyPartnerCohesion = wcDuoApplyPartnerCohesion;
window.wcDuoUsesAquariumTwinBubble = wcDuoUsesAquariumTwinBubble;
window.wcDuoDrawTethers = wcDuoDrawTethers;
window.wcDuoDrawAquariumShieldDomes = wcDuoDrawAquariumShieldDomes;
window.wcDuoDrawAquariumTwinBubbles = wcDuoDrawAquariumTwinBubbles;
window.wcDuoSpawnShieldBreakFx = wcDuoSpawnShieldBreakFx;
window.wcDuoSpawnShieldBanner = wcDuoSpawnShieldBanner;
window.wcDuoDrawShieldFx = wcDuoDrawShieldFx;
window.wcShowDuoChampionOverlay = wcShowDuoChampionOverlay;
