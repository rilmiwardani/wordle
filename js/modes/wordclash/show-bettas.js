// ============================================================
// WORD CLASH AKUARIUM — 8 SHOW-GRADE CONTEST BETTAS + 1c GACHA / VIP SYSTEM
// Offscreen body+scale sprite cache for 60fps performance with 25-40 fish!
// ============================================================

var WC_AQ_SHOW_MODE_KEY = 'wc_aq_show_mode';
var WC_AQ_VIP_COINS_KEY = 'wc_aq_vip_coins';

var wcAqShowMode = (function() {
  try {
    var v = localStorage.getItem(WC_AQ_SHOW_MODE_KEY);
    if (v === 'gacha_vip' || v === 'free' || v === 'vip_only') return v;
  } catch (e) {}
  return 'gacha_vip';
})();

var wcAqVipCoinThreshold = (function() {
  try {
    var n = parseInt(localStorage.getItem(WC_AQ_VIP_COINS_KEY), 10);
    if ([1, 5, 10, 20, 50].indexOf(n) !== -1) return n;
  } catch (e) {}
  return 5;
})();

var wcAqSessionGiftCoins = {};
var wcAqUserShowBetta = {};
var wcAqShowLockedTagCd = {};
var _wcAqShowBodyCache = {};

var WC_AQ_SHOW_SPECS = {
  multicolor_koi: {
    id: 'multicolor_koi',
    label: 'Multicolor Koi Galaxy',
    shortLabel: 'MULTICOLOR KOI',
    finStyle: 'hmpk',
    dumbo: false,
    seed: 3.17,
    tagBg: '#b91c1c',
    tagFg: '#fef3c7',
    ringCol: '#f59e0b',
    bubbleBorder: '#38bdf8'
  },
  avatar_gordon: {
    id: 'avatar_gordon',
    label: 'Avatar Gordon Starlight',
    shortLabel: 'AVATAR GORDON',
    finStyle: 'hmpk',
    dumbo: false,
    seed: 6.34,
    tagBg: '#0f172a',
    tagFg: '#38bdf8',
    ringCol: '#38bdf8',
    bubbleBorder: '#7dd3fc'
  },
  copper_alien: {
    id: 'copper_alien',
    label: 'Emerald Copper Alien',
    shortLabel: 'COPPER ALIEN',
    finStyle: 'alien',
    dumbo: false,
    seed: 9.51,
    tagBg: '#065f46',
    tagFg: '#fde68a',
    ringCol: '#10b981',
    bubbleBorder: '#5eead4'
  },
  black_orchid: {
    id: 'black_orchid',
    label: 'Black Orchid Crowntail',
    shortLabel: 'BLACK ORCHID',
    finStyle: 'crowntail',
    dumbo: false,
    seed: 12.68,
    tagBg: '#1e1b4b',
    tagFg: '#93c5fd',
    ringCol: '#3b82f6',
    bubbleBorder: '#60a5fa'
  },
  dumbo_salamander: {
    id: 'dumbo_salamander',
    label: 'Dumbo Lavender Butterfly',
    shortLabel: 'DUMBO SALAMANDER',
    finStyle: 'halfmoon',
    dumbo: true,
    seed: 15.85,
    tagBg: '#6d28d9',
    tagFg: '#ffffff',
    ringCol: '#a855f7',
    bubbleBorder: '#f5d0fe'
  },
  nemo_candy: {
    id: 'nemo_candy',
    label: 'Nemo Candy Fancy',
    shortLabel: 'NEMO CANDY',
    finStyle: 'hmpk',
    dumbo: false,
    seed: 19.02,
    tagBg: '#ea580c',
    tagFg: '#fef9c3',
    ringCol: '#fb923c',
    bubbleBorder: '#fde047'
  },
  black_samurai: {
    id: 'black_samurai',
    label: 'Black Samurai Armor',
    shortLabel: 'SAMURAI ARMOR',
    finStyle: 'hmpk',
    dumbo: false,
    seed: 22.19,
    tagBg: '#1e293b',
    tagFg: '#f8fafc',
    ringCol: '#cbd5e1',
    bubbleBorder: '#f8fafc'
  },
  tancho_butterfly: {
    id: 'tancho_butterfly',
    label: 'Red-Gold Tancho HM',
    shortLabel: 'TANCHO EMAS',
    finStyle: 'halfmoon',
    dumbo: false,
    seed: 25.36,
    tagBg: '#9f1239',
    tagFg: '#fef08a',
    ringCol: '#f59e0b',
    bubbleBorder: '#fde047'
  }
};

var WC_AQ_SHOW_SPEC_IDS = Object.keys(WC_AQ_SHOW_SPECS);

var WC_AQ_SHOW_ALIASES = {
  multicolor: 'multicolor_koi',
  multikolor: 'multicolor_koi',
  multicolour: 'multicolor_koi',
  multicolorkoi: 'multicolor_koi',
  koimulti: 'multicolor_koi',
  fancykoi: 'multicolor_koi',
  hmpk: 'multicolor_koi',
  avatargordon: 'avatar_gordon',
  gordon: 'avatar_gordon',
  starlight: 'avatar_gordon',
  blackgalaxy: 'avatar_gordon',
  avatarvip: 'avatar_gordon',
  alien: 'copper_alien',
  copperalien: 'copper_alien',
  emeraldalien: 'copper_alien',
  mahachai: 'copper_alien',
  wildalien: 'copper_alien',
  blackorchid: 'black_orchid',
  orchid: 'black_orchid',
  anggrek: 'black_orchid',
  anggrekhitam: 'black_orchid',
  orchidserit: 'black_orchid',
  salamander: 'dumbo_salamander',
  dumbosalamander: 'dumbo_salamander',
  lavenderdumbo: 'dumbo_salamander',
  dumbolavender: 'dumbo_salamander',
  nemocandy: 'nemo_candy',
  nemofancy: 'nemo_candy',
  candyfancy: 'nemo_candy',
  candynemo: 'nemo_candy',
  samuraiarmor: 'black_samurai',
  dragonarmor: 'black_samurai',
  samurai3d: 'black_samurai',
  zirah: 'black_samurai',
  tancho: 'tancho_butterfly',
  koiemas: 'tancho_butterfly',
  tanchohm: 'tancho_butterfly',
  redgold: 'tancho_butterfly'
};

function wcAqShowRand(seed) {
  var a = Math.floor(seed * 100000) >>> 0;
  return function() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wcAqGetUserShowSpec(userId) {
  if (!userId) return null;
  var key = String(userId).toLowerCase();
  var specId = wcAqUserShowBetta[key];
  return (specId && WC_AQ_SHOW_SPECS[specId]) ? WC_AQ_SHOW_SPECS[specId] : null;
}

function wcAqClearUserShowBetta(userId) {
  if (!userId) return;
  delete wcAqUserShowBetta[String(userId).toLowerCase()];
}

function wcAqResolveShowSpecimenFromArgs(rawArgs) {
  var cleaned = String(rawArgs || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return null;
  var compact = cleaned.replace(/\s+/g, '');
  if (Object.prototype.hasOwnProperty.call(WC_AQ_SHOW_ALIASES, compact)) {
    return WC_AQ_SHOW_SPECS[WC_AQ_SHOW_ALIASES[compact]];
  }
  // Check two-word phrases or single token match
  var tokens = cleaned.split(' ');
  for (var i = 0; i < tokens.length; i++) {
    if (i + 1 < tokens.length) {
      var pair = tokens[i] + tokens[i + 1];
      if (Object.prototype.hasOwnProperty.call(WC_AQ_SHOW_ALIASES, pair)) {
        return WC_AQ_SHOW_SPECS[WC_AQ_SHOW_ALIASES[pair]];
      }
    }
    if (Object.prototype.hasOwnProperty.call(WC_AQ_SHOW_ALIASES, tokens[i])) {
      return WC_AQ_SHOW_SPECS[WC_AQ_SHOW_ALIASES[tokens[i]]];
    }
  }
  return null;
}

function wcAqIsHostUser(userId, userData) {
  var key = String(userId || '').replace(/^@+/, '').trim().toLowerCase();
  if (key === 'host' || key === 'host_offline' || key === 'indofinity_host') return true;
  if (userData && (userData.isHost === true || userData.isBroadcaster === true || userData.isRoomOwner === true || userData.isLocalHost === true)) {
    return true;
  }
  var uid = (userData && userData.uniqueId) ? String(userData.uniqueId).replace(/^@+/, '').trim().toLowerCase() : '';
  if (uid === 'host' || uid === 'host_offline' || uid === 'indofinity_host') return true;

  var connectedHost = '';
  if (typeof lastUsername === 'string' && lastUsername.trim()) {
    connectedHost = lastUsername.replace(/^@+/, '').trim().toLowerCase();
  } else {
    try {
      var savedHost = localStorage.getItem('tiktok_username');
      if (savedHost) connectedHost = String(savedHost).replace(/^@+/, '').trim().toLowerCase();
    } catch (e) {}
  }
  if (connectedHost && ((key && key === connectedHost) || (uid && uid === connectedHost))) {
    return true;
  }
  return false;
}

function wcAqCanViewerPickShowBetta(userId, userData) {
  if (wcAqIsHostUser(userId, userData)) return true;
  if (wcAqShowMode === 'free') return true;
  var key = String(userId || '').toLowerCase();
  var coins = wcAqSessionGiftCoins[key] || 0;
  return coins >= wcAqVipCoinThreshold;
}

function wcAqPickRandomShowSpec(excludeId) {
  var pool = WC_AQ_SHOW_SPEC_IDS.filter(function(id) { return id !== excludeId; });
  if (pool.length === 0) pool = WC_AQ_SHOW_SPEC_IDS;
  var pickedId = pool[Math.floor(Math.random() * pool.length)];
  return WC_AQ_SHOW_SPECS[pickedId];
}

function wcAqApplyShowEffects(spec, targetPlayer, tagText, fxX, fxY) {
  if (targetPlayer) {
    targetPlayer.popScale = 1.28;
    if (typeof wcAqSpawnSplash === 'function') wcAqSpawnSplash(fxX, fxY, spec.ringCol, 14, false);
    if (typeof wcAqState !== 'undefined' && wcAqState && Array.isArray(wcAqState.rings)) {
      wcAqState.rings.push({ x: fxX, y: fxY, r: 6, maxR: 38, alpha: 0.92, color: spec.ringCol, lw: 2.2 });
    }
    if (typeof wcAqSpawnFloatTag === 'function') {
      wcAqSpawnFloatTag(fxX, fxY - (targetPlayer.r || 15) - 12, tagText, spec.tagBg, spec.tagFg);
    }
  } else if (typeof wcAqSpawnFloatTag === 'function') {
    wcAqSpawnFloatTag(fxX, fxY, tagText, spec.tagBg, spec.tagFg);
  }
  if (window.sounds && typeof window.sounds.playWordClashAquariumSafe === 'function') {
    window.sounds.playWordClashAquariumSafe(3);
  } else if (window.sounds && typeof window.sounds.playGreenChime === 'function') {
    window.sounds.playGreenChime();
  }
}

// Intercepts `!ikan <show_strain>` inside wcAqHandleCustomColorCommand
function wcAqTryHandleShowBettaCommand(rawArgs, userId, displayName, targetPlayer, userData) {
  var spec = wcAqResolveShowSpecimenFromArgs(rawArgs);
  if (!spec) return false;

  var key = String(userId || '').toLowerCase();
  var nowMs = Date.now();
  var fxX = targetPlayer ? targetPlayer.x : (WC_AQ_TANK.x + WC_AQ_TANK.w * 0.5);
  var fxY = targetPlayer ? targetPlayer.y : (WC_AQ_WATER_TOP + 42);

  if (!wcAqCanViewerPickShowBetta(key, userData)) {
    var lastLock = wcAqShowLockedTagCd[key] || 0;
    if (nowMs - lastLock >= 5000) {
      wcAqShowLockedTagCd[key] = nowMs;
      var hintTxt = (wcAqShowMode === 'gacha_vip')
        ? ('1c Gacha / ' + wcAqVipCoinThreshold + 'c VIP pilih ' + spec.shortLabel)
        : ('Gift ' + wcAqVipCoinThreshold + 'c untuk buka ' + spec.shortLabel);
      if (typeof wcAqSpawnFloatTag === 'function') {
        wcAqSpawnFloatTag(fxX, targetPlayer ? (fxY - (targetPlayer.r || 15) - 12) : fxY, hintTxt, '#0f172a', '#fde047');
      }
    }
    return true;
  }

  wcAqUserShowBetta[key] = spec.id;
  var safeDisp = (typeof sanitizeDisplayNickname === 'function')
    ? sanitizeDisplayNickname(displayName, key, { maxLen: 9, maxEmojis: 1 })
    : String(displayName || 'Pemain').slice(0, 9);
  var tagText = targetPlayer ? (spec.shortLabel + '!') : (safeDisp + ': ' + spec.shortLabel);
  wcAqApplyShowEffects(spec, targetPlayer, tagText, fxX, fxY);
  return true;
}

// Handles incoming TikTok Live Gift for Aquarium 1c Gacha & VIP Unlock!
function wcAqHandleGiftEvent(data, coins) {
  if (typeof currentGameMode === 'undefined' || currentGameMode !== 'wordclash') return false;
  if (typeof wcIsAquariumTheme !== 'function' || !wcIsAquariumTheme()) return false;
  var giftCoins = Math.max(0, Number(coins) || 0);
  if (giftCoins <= 0 || !data) return false;

  var key = String(data.uniqueId || data.userId || data.nickname || 'viewer').toLowerCase();
  var displayName = String(data.nickname || data.uniqueId || 'Penonton').replace(/^@+/, '').trim() || 'Penonton';
  var prevCoins = wcAqSessionGiftCoins[key] || 0;
  var totalCoins = prevCoins + giftCoins;
  wcAqSessionGiftCoins[key] = totalCoins;

  var wasVip = prevCoins >= wcAqVipCoinThreshold;
  var isVip = totalCoins >= wcAqVipCoinThreshold;

  var targetPlayer = (typeof wcPlayers !== 'undefined' && Array.isArray(wcPlayers))
    ? wcPlayers.find(function(p) { return p && p.alive && String(p.id || '').toLowerCase() === key; })
    : null;
  var fxX = targetPlayer ? targetPlayer.x : (WC_AQ_TANK.x + WC_AQ_TANK.w * 0.5);
  var fxY = targetPlayer ? targetPlayer.y : (WC_AQ_WATER_TOP + 46);
  var safeDisp = (typeof sanitizeDisplayNickname === 'function')
    ? sanitizeDisplayNickname(displayName, key, { maxLen: 10, maxEmojis: 1 })
    : displayName.slice(0, 10);

  if (wcAqShowMode === 'vip_only') {
    if (!isVip) return false;
    if (!wcAqUserShowBetta[key]) {
      var vipSpec = wcAqPickRandomShowSpec(null);
      wcAqUserShowBetta[key] = vipSpec.id;
      var vipTag = targetPlayer
        ? ('VIP! ' + vipSpec.shortLabel + ' (!ikan bebas)')
        : (safeDisp + ' VIP: ' + vipSpec.shortLabel);
      wcAqApplyShowEffects(vipSpec, targetPlayer, vipTag, fxX, fxY);
      return true;
    }
    return false;
  }

  // 'gacha_vip' (default) or 'free': any gift >= 1 coin rolls a fresh random show-grade Betta!
  var rolled = wcAqPickRandomShowSpec(wcAqUserShowBetta[key]);
  wcAqUserShowBetta[key] = rolled.id;
  var tagTxt;
  if (!wasVip && isVip && wcAqShowMode === 'gacha_vip') {
    tagTxt = targetPlayer
      ? ('VIP UNLOCK! ' + rolled.shortLabel)
      : (safeDisp + ' VIP: ' + rolled.shortLabel);
  } else {
    tagTxt = targetPlayer
      ? ('GACHA! ' + rolled.shortLabel + '!')
      : (safeDisp + ' GACHA: ' + rolled.shortLabel);
  }
  wcAqApplyShowEffects(rolled, targetPlayer, tagTxt, fxX, fxY);
  return true;
}

// ─── ANATOMICALLY REALISTIC BETTA BODY + OFFSCREEN SPRITE CACHE (60FPS ZERO-LAG!) ───

function _wcAqTraceShowBody(ctx, s, isAlien) {
  var depth = isAlien ? 0.86 : 1.0;
  ctx.beginPath();
  ctx.moveTo(1.24 * s, -0.14 * s);
  ctx.bezierCurveTo(0.92 * s, -0.34 * s * depth, 0.38 * s, -0.49 * s * depth, -0.18 * s, -0.43 * s * depth);
  ctx.bezierCurveTo(-0.58 * s, -0.38 * s * depth, -0.86 * s, -0.29 * s * depth, -1.06 * s, -0.25 * s * depth);
  ctx.quadraticCurveTo(-1.14 * s, 0, -1.06 * s, 0.25 * s * depth);
  ctx.bezierCurveTo(-0.84 * s, 0.29 * s * depth, -0.52 * s, 0.42 * s * depth, -0.02 * s, 0.46 * s * depth);
  ctx.bezierCurveTo(0.54 * s, 0.49 * s * depth, 0.98 * s, 0.34 * s * depth, 1.20 * s, -0.02 * s);
  ctx.quadraticCurveTo(1.25 * s, -0.07 * s, 1.24 * s, -0.14 * s);
  ctx.closePath();
}

function _wcAqPaintShowBodyInto(ctx, spec, s) {
  var id = spec.id;
  var isAlien = spec.finStyle === 'alien';
  var rand = wcAqShowRand(spec.seed || 3.17);

  ctx.save();
  _wcAqTraceShowBody(ctx, s, isAlien);

  var bg = ctx.createLinearGradient(0, -0.52 * s, 0, 0.52 * s);
  if (id === 'multicolor_koi') {
    bg.addColorStop(0, '#fff7ed'); bg.addColorStop(0.32, '#fdba74');
    bg.addColorStop(0.68, '#ea580c'); bg.addColorStop(1, '#991b1b');
  } else if (id === 'avatar_gordon') {
    bg.addColorStop(0, '#1e293b'); bg.addColorStop(0.45, '#0a101d'); bg.addColorStop(1, '#020617');
  } else if (id === 'copper_alien') {
    bg.addColorStop(0, '#6ee7b7'); bg.addColorStop(0.38, '#059669');
    bg.addColorStop(0.74, '#92400e'); bg.addColorStop(1, '#064e3b');
  } else if (id === 'black_orchid') {
    bg.addColorStop(0, '#312e81'); bg.addColorStop(0.35, '#0f172a'); bg.addColorStop(1, '#020617');
  } else if (id === 'dumbo_salamander') {
    bg.addColorStop(0, '#fae8ff'); bg.addColorStop(0.42, '#a855f7'); bg.addColorStop(1, '#4c1d95');
  } else if (id === 'nemo_candy') {
    bg.addColorStop(0, '#fef08a'); bg.addColorStop(0.36, '#fb923c');
    bg.addColorStop(0.74, '#dc2626'); bg.addColorStop(1, '#991b1b');
  } else if (id === 'black_samurai') {
    bg.addColorStop(0, '#334155'); bg.addColorStop(0.38, '#0f172a'); bg.addColorStop(1, '#020617');
  } else {
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.55, '#f1f5f9'); bg.addColorStop(1, '#cbd5e1');
  }
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.save();
  ctx.clip();

  if (id === 'multicolor_koi') {
    var zones = [
      { x: 0.72, y: -0.04, rx: 0.44, ry: 0.34, col: 'rgba(255,250,245,0.92)' },
      { x: 0.14, y: -0.14, rx: 0.48, ry: 0.34, col: 'rgba(255,248,242,0.90)' },
      { x: -0.34, y: 0.04, rx: 0.40, ry: 0.32, col: 'rgba(255,244,238,0.88)' },
      { x: 0.44, y: 0.18,  rx: 0.36, ry: 0.28, col: 'rgba(220,38,38,0.86)' },
      { x: -0.06, y: 0.22, rx: 0.44, ry: 0.26, col: 'rgba(234,88,12,0.88)' },
      { x: -0.78, y: 0.02, rx: 0.38, ry: 0.30, col: 'rgba(185,28,28,0.92)' },
      { x: -0.56, y: -0.22, rx: 0.24, ry: 0.18, col: 'rgba(15,23,42,0.84)' },
      { x: 0.64, y: 0.12,  rx: 0.15, ry: 0.13, col: 'rgba(15,23,42,0.82)' }
    ];
    for (var zi = 0; zi < zones.length; zi++) {
      var z = zones[zi];
      ctx.beginPath();
      ctx.ellipse(z.x * s, z.y * s, z.rx * s, z.ry * s, 0.2, 0, Math.PI * 2);
      ctx.fillStyle = z.col;
      ctx.fill();
    }
  } else if (id === 'nemo_candy') {
    var nZones = [
      { x: 0.44, y: -0.08, rx: 0.36, ry: 0.26, col: 'rgba(220,38,38,0.88)' },
      { x: -0.18, y: 0.12, rx: 0.38, ry: 0.28, col: 'rgba(250,204,21,0.88)' },
      { x: -0.68, y: -0.08, rx: 0.32, ry: 0.25, col: 'rgba(220,38,38,0.88)' },
      { x: 0.08, y: -0.22, rx: 0.26, ry: 0.18, col: 'rgba(56,189,248,0.68)' }
    ];
    for (var ni = 0; ni < nZones.length; ni++) {
      var nz = nZones[ni];
      ctx.beginPath();
      ctx.ellipse(nz.x * s, nz.y * s, nz.rx * s, nz.ry * s, 0.15, 0, Math.PI * 2);
      ctx.fillStyle = nz.col;
      ctx.fill();
    }
  } else if (id === 'tancho_butterfly') {
    ctx.beginPath();
    ctx.ellipse(0.68 * s, -0.16 * s, 0.34 * s, 0.23 * s, -0.16, 0, Math.PI * 2);
    ctx.fillStyle = '#dc2626'; ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-0.56 * s, 0, 0.50 * s, 0.28 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245,158,11,0.34)'; ctx.fill();
  }

  // Imbricated overlapping fish scales (baked once into offscreen sprite!)
  var stepX = 0.16 * s;
  var stepY = 0.13 * s;
  var sRad = 0.095 * s;
  for (var row = -4; row <= 4; row++) {
    for (var col = -7; col <= 3; col++) {
      var sx = col * stepX + (row % 2 !== 0 ? stepX * 0.5 : 0);
      var sy = row * stepY;
      var rv = rand();
      ctx.beginPath();
      ctx.arc(sx, sy, sRad, -Math.PI * 0.48, Math.PI * 0.48);

      if (id === 'multicolor_koi') {
        if (rv < 0.20) { ctx.fillStyle = 'rgba(56,189,248,0.82)'; ctx.fill(); }
        else if (rv < 0.38) { ctx.fillStyle = 'rgba(255,255,255,0.78)'; ctx.fill(); }
        else if (rv < 0.54) { ctx.fillStyle = 'rgba(249,115,22,0.72)'; ctx.fill(); }
        else if (rv < 0.66) { ctx.fillStyle = 'rgba(185,28,28,0.75)'; ctx.fill(); }
        else if (rv < 0.73) { ctx.fillStyle = 'rgba(15,23,42,0.72)'; ctx.fill(); }
        ctx.strokeStyle = 'rgba(124,45,18,0.24)'; ctx.lineWidth = Math.max(0.6, s * 0.015); ctx.stroke();
      } else if (id === 'avatar_gordon') {
        if (rv < 0.46) {
          ctx.fillStyle = rv < 0.28 ? 'rgba(56,189,248,0.86)' : (rv < 0.40 ? 'rgba(45,212,191,0.82)' : 'rgba(253,224,71,0.76)');
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(56,189,248,0.18)'; ctx.lineWidth = Math.max(0.55, s * 0.014); ctx.stroke();
      } else if (id === 'copper_alien') {
        ctx.fillStyle = ((row + col) % 3 === 0) ? 'rgba(245,158,11,0.34)' : 'rgba(52,211,153,0.44)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(2,6,23,0.68)'; ctx.lineWidth = Math.max(0.75, s * 0.020); ctx.stroke();
      } else if (id === 'black_samurai') {
        if (row <= 1 && col >= -5) {
          ctx.fillStyle = row <= -1 ? 'rgba(248,250,252,0.92)' : 'rgba(203,213,225,0.80)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(15,23,42,0.72)'; ctx.lineWidth = Math.max(0.75, s * 0.020); ctx.stroke();
        }
      } else {
        ctx.strokeStyle = id === 'tancho_butterfly' ? 'rgba(148,163,184,0.28)' : 'rgba(255,255,255,0.18)';
        ctx.lineWidth = Math.max(0.55, s * 0.015); ctx.stroke();
      }
    }
  }

  // Smooth wild Alien face mask gradient (zero circular bubble artifact!)
  if (id === 'copper_alien') {
    var maskGrad = ctx.createLinearGradient(0.36 * s, 0, 1.24 * s, 0);
    maskGrad.addColorStop(0, 'rgba(2,6,23,0)');
    maskGrad.addColorStop(0.55, 'rgba(2,6,23,0.34)');
    maskGrad.addColorStop(1, 'rgba(2,6,23,0.62)');
    ctx.fillStyle = maskGrad;
    ctx.fillRect(0.34 * s, -0.55 * s, 1.0 * s, 1.10 * s);
  }

  // Studio 3D dorsal sheen + belly depth
  var hi = ctx.createLinearGradient(0, -0.50 * s, 0, 0.06 * s);
  hi.addColorStop(0, 'rgba(255,255,255,0.44)');
  hi.addColorStop(0.55, 'rgba(255,255,255,0.08)');
  hi.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hi; ctx.fillRect(-1.3 * s, -0.6 * s, 2.7 * s, 0.7 * s);

  var sh = ctx.createLinearGradient(0, 0.14 * s, 0, 0.52 * s);
  sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(2,6,18,0.38)');
  ctx.fillStyle = sh; ctx.fillRect(-1.3 * s, 0.1 * s, 2.7 * s, 0.5 * s);
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = Math.max(0.85, s * 0.022);
  ctx.stroke();

  // Operculum curve
  ctx.beginPath();
  ctx.arc(0.58 * s, 0.06 * s, 0.30 * s, Math.PI * 0.65, Math.PI * 1.32);
  ctx.strokeStyle = 'rgba(15,23,42,0.52)';
  ctx.lineWidth = Math.max(1.1, s * 0.032);
  ctx.stroke();

  // Glossy expressive Betta eye
  var ex = 0.88 * s, ey = -0.08 * s, er = 0.148 * s;
  ctx.beginPath(); ctx.arc(ex, ey, er * 1.12, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15,23,42,0.45)'; ctx.fill();
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2);
  ctx.fillStyle = '#070b12'; ctx.fill();
  ctx.lineWidth = Math.max(1.0, s * 0.030);
  ctx.strokeStyle = id === 'copper_alien' ? '#34d399'
    : ((id === 'avatar_gordon' || id === 'black_orchid') ? '#38bdf8' : 'rgba(253,224,71,0.85)');
  ctx.stroke();
  ctx.beginPath(); ctx.arc(ex - er * 0.32, ey - er * 0.30, er * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.beginPath(); ctx.arc(ex + er * 0.28, ey + er * 0.26, er * 0.15, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.68)'; ctx.fill();
  ctx.restore();
}

function wcAqGetShowBodyCache(spec) {
  if (!spec || !spec.id) return null;
  if (_wcAqShowBodyCache[spec.id]) return _wcAqShowBodyCache[spec.id];
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
  var cv = document.createElement('canvas');
  var s = 44;
  var cw = 132, ch = 84;
  cv.width = cw;
  cv.height = ch;
  var bctx = cv.getContext('2d');
  if (!bctx) return null;
  bctx.save();
  bctx.translate(cw * 0.48, ch * 0.50);
  _wcAqPaintShowBodyInto(bctx, spec, s);
  bctx.restore();
  var entry = { canvas: cv, s: s, ox: cw * 0.48, oy: ch * 0.50, cw: cw, ch: ch };
  _wcAqShowBodyCache[spec.id] = entry;
  return entry;
}

function wcAqDrawShowGradeBetta(ctx, pl, spec, baseR, tWave, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim) {
  var id = spec.id;
  var finStyle = spec.finStyle || 'hmpk';
  var s = baseR * 0.94;
  var t = noAnim ? 0 : tWave * 0.72;
  var isFlare = flare > 0.25 ? 1 : 0;
  var wag = noAnim ? 0 : Math.sin(t) * (isFlare ? 0.45 : 0.85);
  var crowded = (typeof wcPlayers !== 'undefined' && wcPlayers.length > 16);
  var lowDetail = isLowPower || crowded;

  // 1. Seamless 180° Caudal Tail
  var ax = -0.94 * s;
  var ay = wag * 0.12 * s;
  var reach = s * (finStyle === 'halfmoon' ? 1.52 : (finStyle === 'alien' ? 1.16 : (finStyle === 'crowntail' ? 1.44 : 1.30))) * (0.95 + isFlare * 0.12);
  var halfSpan = (finStyle === 'halfmoon' ? 1.48 : (finStyle === 'alien' ? 1.06 : 1.40)) * (0.94 + isFlare * 0.08);
  var isCT = finStyle === 'crowntail';
  var rayCount = lowDetail ? (isCT ? 8 : 9) : (isCT ? 12 : 14);

  var edgePts = [];
  for (var i = 0; i <= rayCount; i++) {
    var u = i / rayCount;
    var ang = Math.PI + (u - 0.5) * 2 * halfSpan;
    var edgeBoost = finStyle === 'alien' ? (0.78 + 0.30 * Math.sin(u * Math.PI)) : (0.90 + 0.15 * Math.sin(u * Math.PI));
    var wy = noAnim ? 0 : Math.sin(t * 1.1 - u * 4.4) * s * (finStyle === 'halfmoon' ? 0.11 : 0.065);
    var dist = reach * edgeBoost;
    edgePts.push({ ang: ang, u: u, x: ax + Math.cos(ang) * dist, y: ay + Math.sin(ang) * dist + wy });
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ax + 0.08 * s, ay - 0.24 * s);
  ctx.lineTo(edgePts[0].x, edgePts[0].y);
  for (var ei = 0; ei < edgePts.length - 1; ei++) {
    var p0 = edgePts[ei], p1 = edgePts[ei + 1];
    if (isCT) {
      var mAng = (p0.ang + p1.ang) * 0.5;
      ctx.quadraticCurveTo(ax + Math.cos(mAng) * reach * 0.66, ay + Math.sin(mAng) * reach * 0.66, p1.x, p1.y);
    } else {
      ctx.quadraticCurveTo((p0.x + p1.x) * 0.5 + Math.cos((p0.ang + p1.ang) * 0.5) * s * 0.03, (p0.y + p1.y) * 0.5 + Math.sin((p0.ang + p1.ang) * 0.5) * s * 0.03, p1.x, p1.y);
    }
  }
  ctx.lineTo(ax + 0.08 * s, ay + 0.24 * s);
  ctx.closePath();

  var rg = ctx.createRadialGradient(ax, ay, s * 0.12, ax - reach * 0.14, ay, reach * 1.12);
  if (id === 'multicolor_koi') {
    rg.addColorStop(0, '#7f1d1d'); rg.addColorStop(0.35, '#b91c1c'); rg.addColorStop(0.74, '#dc2626'); rg.addColorStop(0.94, '#f59e0b'); rg.addColorStop(1, 'rgba(254,243,199,0.72)');
  } else if (id === 'avatar_gordon') {
    rg.addColorStop(0, '#050811'); rg.addColorStop(0.68, '#0a1222'); rg.addColorStop(0.88, '#0284c7'); rg.addColorStop(1, '#7dd3fc');
  } else if (id === 'copper_alien') {
    rg.addColorStop(0, '#064e3b'); rg.addColorStop(0.48, '#10b981'); rg.addColorStop(0.80, '#b45309'); rg.addColorStop(1, '#5eead4');
  } else if (id === 'black_orchid') {
    rg.addColorStop(0, '#05070e'); rg.addColorStop(0.68, '#0b1222'); rg.addColorStop(0.90, '#1d4ed8'); rg.addColorStop(1, '#60a5fa');
  } else if (id === 'dumbo_salamander') {
    rg.addColorStop(0, '#581c87'); rg.addColorStop(0.46, '#9333ea'); rg.addColorStop(0.64, '#e9d5ff'); rg.addColorStop(1, 'rgba(255,255,255,0.88)');
  } else if (id === 'nemo_candy') {
    rg.addColorStop(0, '#b91c1c'); rg.addColorStop(0.44, '#ea580c'); rg.addColorStop(0.80, '#f59e0b'); rg.addColorStop(1, 'rgba(254,240,138,0.72)');
  } else if (id === 'black_samurai') {
    rg.addColorStop(0, '#e2e8f0'); rg.addColorStop(0.22, '#0f172a'); rg.addColorStop(0.86, '#020617'); rg.addColorStop(1, 'rgba(148,163,184,0.65)');
  } else {
    rg.addColorStop(0, '#881337'); rg.addColorStop(0.44, '#e11d48'); rg.addColorStop(0.70, '#f59e0b'); rg.addColorStop(1, 'rgba(255,255,255,0.45)');
  }
  ctx.fillStyle = rg;
  ctx.fill();

  ctx.save();
  ctx.clip();
  if (id === 'multicolor_koi') {
    var kWedges = [
      { a0: -0.54, a1: -0.24, col: 'rgba(56,189,248,0.88)' },
      { a0: -0.24, a1: 0.24,  col: 'rgba(245,158,11,0.86)' },
      { a0: 0.34,  a1: 0.56,  col: 'rgba(56,189,248,0.82)' }
    ];
    for (var wi = 0; wi < kWedges.length; wi++) {
      ctx.beginPath(); ctx.moveTo(ax, ay);
      ctx.arc(ax, ay, reach * 1.22, Math.PI + kWedges[wi].a0 * halfSpan, Math.PI + kWedges[wi].a1 * halfSpan);
      ctx.closePath(); ctx.fillStyle = kWedges[wi].col; ctx.fill();
    }
  } else if (id === 'nemo_candy') {
    ctx.beginPath(); ctx.moveTo(ax, ay);
    ctx.arc(ax, ay, reach * 1.22, Math.PI - 0.35 * halfSpan, Math.PI - 0.05 * halfSpan);
    ctx.closePath(); ctx.fillStyle = 'rgba(56,189,248,0.78)'; ctx.fill();
  } else if (id === 'copper_alien' && !lowDetail) {
    ctx.strokeStyle = 'rgba(2,6,23,0.52)'; ctx.lineWidth = Math.max(0.75, s * 0.032);
    for (var ring = 1; ring <= 3; ring++) {
      ctx.beginPath(); ctx.arc(ax, ay, reach * (ring * 0.27), Math.PI - halfSpan, Math.PI + halfSpan); ctx.stroke();
    }
  } else if (id === 'avatar_gordon' && !lowDetail) {
    ctx.fillStyle = 'rgba(56,189,248,0.78)';
    for (var gi = 0; gi < 8; gi++) {
      var ga = Math.PI + ((gi / 7) - 0.5) * 1.65 * halfSpan;
      var gd = reach * (0.34 + (gi % 3) * 0.22);
      ctx.beginPath(); ctx.arc(ax + Math.cos(ga) * gd, ay + Math.sin(ga) * gd, Math.max(1.0, s * 0.055), 0, Math.PI * 2); ctx.fill();
    }
  }

  // Crisp radiating rays
  ctx.strokeStyle = isCT ? 'rgba(59,130,246,0.92)'
    : (id === 'avatar_gordon' ? 'rgba(56,189,248,0.56)'
    : (id === 'copper_alien' ? 'rgba(45,212,191,0.62)' : 'rgba(255,255,255,0.30)'));
  ctx.lineWidth = isCT ? Math.max(1.1, s * 0.048) : Math.max(0.65, s * 0.025);
  ctx.beginPath();
  for (var ri = 1; ri < edgePts.length; ri += (lowDetail ? 2 : 1)) {
    ctx.moveTo(ax, ay);
    ctx.lineTo(edgePts[ri].x, edgePts[ri].y);
  }
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // 2. Broad Dorsal Sail + 3. Sweeping Anal Curtain (overlapping tail cleanly!)
  var lift = (finStyle === 'halfmoon' ? 1.14 : (finStyle === 'alien' ? 0.86 : 1.0)) * (0.95 + isFlare * 0.12);
  var wA = noAnim ? 0 : Math.sin(t * 1.15 - 1.2) * s * 0.07;
  var wB = noAnim ? 0 : Math.sin(t * 1.15 - 2.6) * s * 0.09;

  // Dorsal
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.06 * s, -0.36 * s);
  ctx.bezierCurveTo(-0.02 * s, -0.82 * s * lift, -0.16 * s, -1.14 * s * lift + wA, -0.54 * s, -1.16 * s * lift + wA);
  ctx.bezierCurveTo(-1.02 * s, -1.18 * s * lift + wB, -1.40 * s, -0.82 * s * lift + wB, -1.32 * s, -0.24 * s + ay);
  ctx.lineTo(-0.94 * s, -0.20 * s + ay);
  ctx.closePath();
  var dg = ctx.createLinearGradient(-0.45 * s, -0.32 * s, -0.90 * s, -1.20 * s * lift);
  if (id === 'multicolor_koi') {
    dg.addColorStop(0, '#1e3a8a'); dg.addColorStop(0.50, '#38bdf8'); dg.addColorStop(0.82, '#dc2626'); dg.addColorStop(1, '#f59e0b');
  } else if (id === 'avatar_gordon') {
    dg.addColorStop(0, '#050811'); dg.addColorStop(0.75, '#0f172a'); dg.addColorStop(1, '#38bdf8');
  } else if (id === 'copper_alien') {
    dg.addColorStop(0, '#064e3b'); dg.addColorStop(0.58, '#10b981'); dg.addColorStop(1, '#b45309');
  } else if (id === 'black_orchid') {
    dg.addColorStop(0, '#05070e'); dg.addColorStop(0.72, '#0f172a'); dg.addColorStop(1, '#3b82f6');
  } else if (id === 'dumbo_salamander') {
    dg.addColorStop(0, '#581c87'); dg.addColorStop(0.52, '#a855f7'); dg.addColorStop(0.78, '#ffffff'); dg.addColorStop(1, '#ffffff');
  } else if (id === 'nemo_candy') {
    dg.addColorStop(0, '#dc2626'); dg.addColorStop(0.52, '#f97316'); dg.addColorStop(1, '#facc15');
  } else if (id === 'black_samurai') {
    dg.addColorStop(0, '#e2e8f0'); dg.addColorStop(0.28, '#0f172a'); dg.addColorStop(1, '#020617');
  } else {
    dg.addColorStop(0, '#881337'); dg.addColorStop(0.52, '#e11d48'); dg.addColorStop(0.82, '#f59e0b'); dg.addColorStop(1, 'rgba(255,255,255,0.72)');
  }
  ctx.fillStyle = dg;
  ctx.fill();
  ctx.restore();

  // Anal
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.24 * s, 0.38 * s);
  ctx.quadraticCurveTo(0.16 * s, 0.76 * s * lift, 0.02 * s, 0.94 * s * lift + wA);
  ctx.bezierCurveTo(-0.36 * s, 1.06 * s * lift + wA, -0.82 * s, 1.24 * s * lift + wB, -1.12 * s, 1.20 * s * lift + wB);
  ctx.bezierCurveTo(-1.34 * s, 1.14 * s * lift + wB, -1.44 * s, 0.70 * s * lift + wB, -1.32 * s, 0.26 * s + ay);
  ctx.lineTo(-0.94 * s, 0.20 * s + ay);
  ctx.closePath();
  var ag = ctx.createLinearGradient(-0.32 * s, 0.36 * s, -0.78 * s, 1.24 * s * lift);
  if (id === 'multicolor_koi') {
    ag.addColorStop(0, '#7f1d1d'); ag.addColorStop(0.48, '#dc2626'); ag.addColorStop(0.82, '#f59e0b'); ag.addColorStop(1, '#fde047');
  } else {
    ag = dg; // matching strain gradient
  }
  ctx.fillStyle = (id === 'multicolor_koi') ? ag : dg;
  ctx.fill();
  ctx.restore();

  // 4. Ventral (pelvic) fins under throat
  var vW = noAnim ? 0 : Math.sin(t * 1.3) * s * 0.07;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.54 * s, 0.34 * s);
  ctx.quadraticCurveTo(0.58 * s, 0.76 * s, 0.78 * s + vW, 1.02 * s);
  ctx.quadraticCurveTo(0.40 * s, 0.80 * s, 0.32 * s, 0.38 * s);
  ctx.closePath();
  ctx.fillStyle = (id === 'multicolor_koi' || id === 'nemo_candy') ? '#ef4444'
    : (id === 'dumbo_salamander' ? '#c084fc' : ((id === 'avatar_gordon' || id === 'black_orchid') ? '#0284c7' : spec.ringCol));
  ctx.fill();
  ctx.restore();

  // 5. Hardware-Accelerated Offscreen Cached Body + Scales + Eye (1 drawImage!)
  var cached = wcAqGetShowBodyCache(spec);
  if (cached && cached.canvas) {
    var ratio = s / cached.s;
    ctx.drawImage(
      cached.canvas,
      -cached.ox * ratio,
      -cached.oy * ratio,
      cached.cw * ratio,
      cached.ch * ratio
    );
  } else {
    _wcAqPaintShowBodyInto(ctx, spec, s);
  }

  // 6. Animated Pectoral Fin (Giant ruffled white Dumbo Ear vs natural translucent fan)
  var pecRot = noAnim ? 0 : Math.sin(t * 1.55) * (spec.dumbo ? 0.22 : 0.32);
  ctx.save();
  ctx.translate(0.46 * s, 0.18 * s);
  ctx.rotate(pecRot);
  ctx.beginPath();
  if (spec.dumbo) {
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-0.14 * s, -0.34 * s, -0.94 * s, -0.18 * s, -0.88 * s, 0.40 * s);
    ctx.bezierCurveTo(-0.60 * s, 0.76 * s, -0.14 * s, 0.56 * s, 0, 0.10 * s);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill();
    ctx.strokeStyle = 'rgba(243,232,255,0.95)'; ctx.lineWidth = Math.max(0.85, s * 0.032); ctx.stroke();
  } else {
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-0.18 * s, -0.10 * s, -0.52 * s, 0.04 * s, -0.48 * s, 0.34 * s);
    ctx.bezierCurveTo(-0.26 * s, 0.44 * s, -0.06 * s, 0.28 * s, 0, 0.08 * s);
    ctx.closePath();
    ctx.fillStyle = id === 'multicolor_koi' ? 'rgba(255,245,238,0.44)' : 'rgba(255,255,255,0.32)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.50)'; ctx.lineWidth = Math.max(0.65, s * 0.024); ctx.stroke();
  }
  ctx.restore();

  // 7. Floating Crystal Glass Bubble Avatar (automatically respects "Foto di Ikan Akuarium" toggle!)
  if (typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) {
    if (typeof wcAqDrawCrystalAvatarBubble === 'function') {
      var bubBob = noAnim ? 0 : Math.sin(t * 1.15 + 1.1) * 1.8;
      var fakePal = { border: spec.bubbleBorder, finTip: spec.ringCol, bodyMid: spec.tagBg };
      wcAqDrawCrystalAvatarBubble(ctx, pl, fakePal, 0.06 * s, -1.26 * s + bubBob, 0.56 * s, drawSign, totalPitch, isGhost, isSafeState, tier, isKingPlayer, isLowPower);
    }
  }
}

window.WC_AQ_SHOW_SPECS = WC_AQ_SHOW_SPECS;
window.wcAqIsHostUser = wcAqIsHostUser;
window.wcAqGetUserShowSpec = wcAqGetUserShowSpec;
window.wcAqClearUserShowBetta = wcAqClearUserShowBetta;
window.wcAqTryHandleShowBettaCommand = wcAqTryHandleShowBettaCommand;
window.wcAqHandleGiftEvent = wcAqHandleGiftEvent;
window.wcAqDrawShowGradeBetta = wcAqDrawShowGradeBetta;
