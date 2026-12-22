// ============================================================
// WORD CLASH — TEMA ARENA 3: MEJA KARAMBOL 3D (HYBRID REALISTIC WOOD + 3D PUCKS)
// Supports Solo, Mode Duo (100% Round Split-Face 3D Puck + Shield Duo Striker Bounce),
// Dark Rosewood & Daylight Sepia Teak, and 60 FPS offscreen board caching.
// ============================================================

var WC_CR_RAIL = 20;
var WC_CR_POCKET_R = 16;
var WC_CR_CX = 180;
var WC_CR_CY = 180;
var WC_CR_POCKETS = [
  { x: 33, y: 33 },
  { x: 327, y: 33 },
  { x: 33, y: 327 },
  { x: 327, y: 327 }
];

var wcCrState = {
  woodDark: null,
  woodSepia: null,
  woodDarkReady: false,
  woodSepiaReady: false,
  boardCache: null,
  boardCacheKey: '',
  striker: null,
  ripples: [],
  sparks: [],
  floatTags: [],
  shake: 0,
  safeRadius: 76
};

function wcIsCarromTheme() {
  return (wcSettings && wcSettings.arenaTheme === 'carrom')
    && (typeof wcIsTeamWarActive !== 'function' || !wcIsTeamWarActive());
}

function wcCarromUsesDuoSplitPuck(player) {
  if (!wcIsCarromTheme() || typeof wcIsDuoActive !== 'function' || !wcIsDuoActive()) return false;
  if (!player || !player.alive) return false;
  if (typeof wcDuoGetPlayerPair !== 'function' || typeof wcDuoGetPairMembers !== 'function') return false;
  var pr = wcDuoGetPlayerPair(player);
  if (!pr) return false;
  var mems = wcDuoGetPairMembers(pr);
  var aliveCnt = 0;
  for (var i = 0; i < mems.length; i++) {
    if (mems[i] && mems[i].alive) aliveCnt++;
  }
  return aliveCnt >= 2;
}

function wcCarromGetDuoLeader(pair) {
  if (!pair || typeof wcDuoGetPairMembers !== 'function') return null;
  var mems = wcDuoGetPairMembers(pair);
  for (var i = 0; i < mems.length; i++) {
    if (mems[i] && mems[i].alive) return mems[i];
  }
  return null;
}

function wcCarromIsDuoFollower(player) {
  if (!wcCarromUsesDuoSplitPuck(player)) return false;
  var pr = wcDuoGetPlayerPair(player);
  if (!pr) return false;
  var lead = wcCarromGetDuoLeader(pr);
  return !!(lead && lead !== player);
}

function wcCarromEnsureAssets() {
  if (!wcCrState.woodDark && typeof Image !== 'undefined') {
    wcCrState.woodDark = new Image();
    wcCrState.woodDark.onload = function() {
      wcCrState.woodDarkReady = true;
      wcCrState.boardCacheKey = '';
    };
    wcCrState.woodDark.src = 'assets/carrom_board_dark.jpg';
  }
  if (!wcCrState.woodSepia && typeof Image !== 'undefined') {
    wcCrState.woodSepia = new Image();
    wcCrState.woodSepia.onload = function() {
      wcCrState.woodSepiaReady = true;
      wcCrState.boardCacheKey = '';
    };
    wcCrState.woodSepia.src = 'assets/carrom_board_sepia.jpg';
  }
}

function wcCarromNearestPocket(x, y) {
  var best = WC_CR_POCKETS[0];
  var bestD = Infinity;
  for (var i = 0; i < WC_CR_POCKETS.length; i++) {
    var pk = WC_CR_POCKETS[i];
    var d = Math.hypot(x - pk.x, y - pk.y);
    if (d < bestD) { bestD = d; best = pk; }
  }
  return best;
}

function wcCarromClampPlayersToBoard() {
  wcCarromEnsureAssets();
  if (!Array.isArray(wcPlayers)) return;
  var minB = WC_CR_RAIL + 18;
  var maxB = WC_CANVAS_W - WC_CR_RAIL - 18;
  for (var i = 0; i < wcPlayers.length; i++) {
    var p = wcPlayers[i];
    if (!p) continue;
    p.crSinking = false;
    p.crSinkScale = 1;
    p.crPocket = null;
    if (!isFinite(p.x) || p.x < minB || p.x > maxB) p.x = minB + Math.random() * (maxB - minB);
    if (!isFinite(p.y) || p.y < minB || p.y > maxB) p.y = minB + Math.random() * (maxB - minB);
  }
}

function wcCarromSpawnRipple(x, y, r, maxR, color) {
  wcCrState.ripples.push({ x: x, y: y, r: r || 10, maxR: maxR || 42, alpha: 0.92, color: color || '#22c55e' });
  if (wcCrState.ripples.length > 20) wcCrState.ripples.shift();
}

function wcCarromSpawnSparks(x, y, color, count) {
  var n = count || 8;
  for (var i = 0; i < n; i++) {
    var a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    var sp = 1.6 + Math.random() * 2.6;
    wcCrState.sparks.push({
      x: x, y: y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      alpha: 1,
      size: 1.8 + Math.random() * 1.4,
      color: color || '#fde68a'
    });
  }
  if (wcCrState.sparks.length > 48) wcCrState.sparks.splice(0, wcCrState.sparks.length - 48);
}

function wcCarromSpawnFloatTag(x, y, text, bg, fg) {
  wcCrState.floatTags.push({
    x: Math.max(46, Math.min(WC_CANVAS_W - 46, x)),
    y: Math.max(36, Math.min(WC_CANVAS_H - 36, y)),
    text: String(text || ''),
    bg: bg || '#16a34a',
    fg: fg || '#ffffff',
    alpha: 1,
    vy: -0.48
  });
  if (wcCrState.floatTags.length > 14) wcCrState.floatTags.shift();
}

function wcCarromResetRoundVisuals() {
  wcCrState.striker = null;
  wcCrState.ripples = [];
  wcCrState.sparks = [];
  wcCrState.floatTags = [];
  wcCrState.shake = 0;
  if (!Array.isArray(wcPlayers)) return;
  for (var i = 0; i < wcPlayers.length; i++) {
    var p = wcPlayers[i];
    if (!p) continue;
    p.crSinking = false;
    p.crSinkScale = 1;
    p.crPocket = null;
    p.crSafeTargetX = null;
    p.crSafeTargetY = null;
    p.crStruck = false;
  }
}

function wcCarromInitClash(losers) {
  wcCarromEnsureAssets();
  wcCrState.clashStartAlivePairs = (typeof wcIsDuoActive === 'function' && wcIsDuoActive() && typeof wcDuoGetAlivePairs === 'function')
    ? wcDuoGetAlivePairs().length
    : 0;
  wcCrState.striker = {
    x: WC_CR_CX,
    y: WC_CR_CY,
    r: 16.5,
    trail: [],
    cooldown: 0.22
  };
  wcCrState.shake = 3.2;
  wcCarromSpawnRipple(WC_CR_CX, WC_CR_CY, 12, wcCrState.safeRadius + 24, '#f59e0b');
  if (Array.isArray(losers)) {
    for (var i = 0; i < losers.length; i++) {
      losers[i].crSinking = false;
      losers[i].crSinkScale = 1;
      losers[i].crPocket = null;
      losers[i].crStruck = false;
    }
  }
}

function wcCarromGetBoardCache(isLightTheme, safeR, isClash) {
  wcCarromEnsureAssets();
  var woodReady = isLightTheme ? wcCrState.woodSepiaReady : wcCrState.woodDarkReady;
  var key = (isLightTheme ? 'S' : 'D') + '_' + Math.round(safeR) + '_' + (woodReady ? 'W' : 'F') + '_' + (isClash ? 'C' : 'N');
  if (wcCrState.boardCache && wcCrState.boardCacheKey === key) {
    return wcCrState.boardCache;
  }
  if (typeof document === 'undefined' || !document.createElement) return null;
  var off = wcCrState.boardCache || document.createElement('canvas');
  var scale = 2; // crisp 720x720 offscreen cache for 360x360 logical board
  off.width = WC_CANVAS_W * scale;
  off.height = WC_CANVAS_H * scale;
  var g = off.getContext('2d');
  if (!g) return null;
  g.save();
  g.scale(scale, scale);

  var W = WC_CANVAS_W;
  var H = WC_CANVAS_H;
  var CX = WC_CR_CX;
  var CY = WC_CR_CY;
  var RAIL = WC_CR_RAIL;
  var woodImg = isLightTheme ? wcCrState.woodSepia : wcCrState.woodDark;

  if (woodReady && woodImg && woodImg.naturalWidth > 0) {
    g.drawImage(woodImg, 0, 0, W, H);
    // Subtle contrast wash so 3D pucks & nameplates stay razor-sharp at 480p–720p
    g.fillStyle = isLightTheme ? 'rgba(238, 222, 195, 0.06)' : 'rgba(8, 8, 12, 0.14)';
    g.fillRect(RAIL, RAIL, W - RAIL * 2, H - RAIL * 2);
  } else {
    g.fillStyle = isLightTheme ? '#5c4028' : '#2c1b12';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = isLightTheme ? '#8b6341' : '#573623';
    g.lineWidth = 2.5;
    g.strokeRect(RAIL - 1, RAIL - 1, W - RAIL * 2 + 2, H - RAIL * 2 + 2);
    var surfGrad = g.createRadialGradient(CX, CY, 24, CX, CY, W * 0.62);
    if (isLightTheme) {
      surfGrad.addColorStop(0, '#efe3ce');
      surfGrad.addColorStop(1, '#d8c3a2');
    } else {
      surfGrad.addColorStop(0, '#27221d');
      surfGrad.addColorStop(1, '#191512');
    }
    g.fillStyle = surfGrad;
    g.fillRect(RAIL, RAIL, W - RAIL * 2, H - RAIL * 2);
  }

  // Traditional Carrom diagonal pocket arrows & 4 sideline rails
  var lineCol = isLightTheme ? 'rgba(92, 64, 40, 0.30)' : 'rgba(245, 208, 150, 0.17)';
  var dotCol = isLightTheme ? 'rgba(185, 28, 28, 0.46)' : 'rgba(254, 44, 85, 0.38)';
  g.strokeStyle = lineCol;
  g.lineWidth = 1.3;

  for (var pi = 0; pi < WC_CR_POCKETS.length; pi++) {
    var pk = WC_CR_POCKETS[pi];
    var ang = Math.atan2(pk.y - CY, pk.x - CX);
    var x1 = CX + Math.cos(ang) * (safeR + 14);
    var y1 = CY + Math.sin(ang) * (safeR + 14);
    var x2 = pk.x - Math.cos(ang) * (WC_CR_POCKET_R + 12);
    var y2 = pk.y - Math.sin(ang) * (WC_CR_POCKET_R + 12);
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();

    // Pocket arrow head
    g.beginPath();
    g.moveTo(x2, y2);
    g.lineTo(x2 - Math.cos(ang - 0.45) * 7.5, y2 - Math.sin(ang - 0.45) * 7.5);
    g.moveTo(x2, y2);
    g.lineTo(x2 - Math.cos(ang + 0.45) * 7.5, y2 - Math.sin(ang + 0.45) * 7.5);
    g.stroke();
  }

  var bOff = RAIL + 34;
  var bSpan = 82;
  var lines = [
    [CX - bSpan, bOff, CX + bSpan, bOff],
    [CX - bSpan, H - bOff, CX + bSpan, H - bOff],
    [bOff, CY - bSpan, bOff, CY + bSpan],
    [W - bOff, CY - bSpan, W - bOff, CY + bSpan]
  ];
  for (var li = 0; li < lines.length; li++) {
    var ln = lines[li];
    g.beginPath();
    g.moveTo(ln[0], ln[1]);
    g.lineTo(ln[2], ln[3]);
    g.stroke();
    g.fillStyle = dotCol;
    g.beginPath(); g.arc(ln[0], ln[1], 3.8, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(ln[2], ln[3], 3.8, 0, Math.PI * 2); g.fill();
  }

  // Authentic Traditional Carrom Center Rose (8-point compass medallion printed in wood ink — zero generic green UI overlay!)
  var ringInk = isLightTheme ? 'rgba(74, 50, 34, 0.78)' : 'rgba(218, 173, 102, 0.72)';
  var ringSubInk = isLightTheme ? 'rgba(138, 42, 34, 0.52)' : 'rgba(196, 82, 66, 0.48)';
  var petalA = isLightTheme ? 'rgba(146, 36, 32, 0.20)' : 'rgba(198, 72, 58, 0.20)';
  var petalB = isLightTheme ? 'rgba(74, 50, 34, 0.16)' : 'rgba(218, 173, 102, 0.14)';

  // Subtle warm recessed wood-stain inside center sanctuary (blends natively with wood grain)
  g.beginPath();
  g.arc(CX, CY, safeR, 0, Math.PI * 2);
  g.fillStyle = isLightTheme ? 'rgba(115, 76, 44, 0.06)' : 'rgba(218, 173, 102, 0.05)';
  g.fill();

  // Traditional 8-point Carrom Compass Rose petals (subtle screen-printed ink)
  var roseR = Math.min(safeR - 12, 54);
  var innerR = roseR * 0.34;
  for (var rp = 0; rp < 8; rp++) {
    var a0 = (rp / 8) * Math.PI * 2 - Math.PI * 0.5;
    var aMidL = a0 - (Math.PI / 8);
    var aMidR = a0 + (Math.PI / 8);
    // Left half of petal
    g.beginPath();
    g.moveTo(CX, CY);
    g.lineTo(CX + Math.cos(aMidL) * innerR, CY + Math.sin(aMidL) * innerR);
    g.lineTo(CX + Math.cos(a0) * roseR, CY + Math.sin(a0) * roseR);
    g.closePath();
    g.fillStyle = (rp % 2 === 0) ? petalA : petalB;
    g.fill();
    // Right half of petal (alternating wood-ink shade for carved 3D compass look)
    g.beginPath();
    g.moveTo(CX, CY);
    g.lineTo(CX + Math.cos(a0) * roseR, CY + Math.sin(a0) * roseR);
    g.lineTo(CX + Math.cos(aMidR) * innerR, CY + Math.sin(aMidR) * innerR);
    g.closePath();
    g.fillStyle = (rp % 2 === 0) ? petalB : petalA;
    g.fill();
    g.lineWidth = 0.7;
    g.strokeStyle = isLightTheme ? 'rgba(74, 50, 34, 0.24)' : 'rgba(218, 173, 102, 0.22)';
    g.stroke();
  }

  // Classic Red Queen center bullseye circle
  g.beginPath();
  g.arc(CX, CY, 11.5, 0, Math.PI * 2);
  g.fillStyle = isLightTheme ? 'rgba(153, 27, 27, 0.28)' : 'rgba(185, 42, 42, 0.30)';
  g.fill();
  g.lineWidth = 1.2;
  g.strokeStyle = ringSubInk;
  g.stroke();

  // Crisp double concentric outer Safe Zone boundary ring (classic Carrom ink)
  g.beginPath();
  g.arc(CX, CY, safeR, 0, Math.PI * 2);
  g.lineWidth = 2.2;
  g.strokeStyle = ringInk;
  g.stroke();

  g.beginPath();
  g.arc(CX, CY, safeR - 4.2, 0, Math.PI * 2);
  g.lineWidth = 1.0;
  g.strokeStyle = ringSubInk;
  g.stroke();

  // Small decorative cardinal ticks at N/E/S/W on the Safe Zone ring
  for (var ct = 0; ct < 4; ct++) {
    var ca = ct * (Math.PI * 0.5);
    g.beginPath();
    g.arc(CX + Math.cos(ca) * (safeR - 2.1), CY + Math.sin(ca) * (safeR - 2.1), 1.8, 0, Math.PI * 2);
    g.fillStyle = ringInk;
    g.fill();
  }

  // Subtle engraved wood-ink label at top inside ring
  g.font = '900 7.5px Outfit, sans-serif';
  g.textAlign = 'center';
  g.fillStyle = isLightTheme ? 'rgba(74, 50, 34, 0.65)' : 'rgba(226, 189, 128, 0.58)';
  g.fillText('ZONA AMAN', CX, CY - safeR + 13);

  // 4 Recessed 3D Corner Pockets
  for (var pj = 0; pj < WC_CR_POCKETS.length; pj++) {
    var pkk = WC_CR_POCKETS[pj];
    // Outer wooden bevel lip
    g.beginPath();
    g.arc(pkk.x, pkk.y, WC_CR_POCKET_R + 2.2, 0, Math.PI * 2);
    g.fillStyle = isLightTheme ? '#3f2a1a' : '#0c0908';
    g.fill();

    // Deep recessed pocket interior
    var pkGrad = g.createRadialGradient(pkk.x - 3, pkk.y - 3, 2, pkk.x, pkk.y, WC_CR_POCKET_R);
    pkGrad.addColorStop(0, '#141110');
    pkGrad.addColorStop(0.65, '#070607');
    pkGrad.addColorStop(1, '#020203');
    g.beginPath();
    g.arc(pkk.x, pkk.y, WC_CR_POCKET_R, 0, Math.PI * 2);
    g.fillStyle = pkGrad;
    g.fill();

    // Crisp rim highlight
    g.lineWidth = isClash ? 1.8 : 1.2;
    g.strokeStyle = isClash ? '#fe2c55' : (isLightTheme ? '#8b6341' : 'rgba(255, 255, 255, 0.22)');
    g.stroke();
  }

  g.restore();
  wcCrState.boardCache = off;
  wcCrState.boardCacheKey = key;
  return off;
}

function wcCarromSyncDuoFollowers() {
  if (typeof wcIsDuoActive !== 'function' || !wcIsDuoActive() || typeof wcDuoGetAlivePairs !== 'function') return;
  var alivePairs = wcDuoGetAlivePairs();
  for (var i = 0; i < alivePairs.length; i++) {
    var mems = wcDuoGetPairMembers(alivePairs[i]);
    var pA = null, pB = null;
    for (var m = 0; m < mems.length; m++) {
      if (mems[m] && mems[m].alive) {
        if (!pA) pA = mems[m];
        else if (!pB) pB = mems[m];
      }
    }
    if (!pA || !pB) continue;
    pB.x = pA.x;
    pB.y = pA.y;
    pB.vx = pA.vx;
    pB.vy = pA.vy;
    pB.crSinking = pA.crSinking;
    pB.crSinkScale = pA.crSinkScale;
    pB.crPocket = pA.crPocket;
    var maxPop = Math.max(pA.popScale || 1, pB.popScale || 1);
    pA.popScale = maxPop;
    pB.popScale = maxPop;
    var maxShake = Math.max(pA.dupShakeTime || 0, pB.dupShakeTime || 0);
    pA.dupShakeTime = maxShake;
    pB.dupShakeTime = maxShake;
  }
}

function wcCarromUpdatePhysics(alive, dt, now) {
  wcCarromEnsureAssets();
  var dtScale = Math.min(2.2, Math.max(0.5, dt * 60));
  var isDuo = (typeof wcIsDuoActive === 'function') && wcIsDuoActive();

  // Dynamic safe zone radius so crowded games (30-48 players) stay spacious inside ZONA AMAN
  var safeVisualCnt = 0;
  for (var sc = 0; sc < alive.length; sc++) {
    if (alive[sc].safe && !wcCarromIsDuoFollower(alive[sc])) safeVisualCnt++;
  }
  var targetSafeR = safeVisualCnt > 14 ? 92 : (safeVisualCnt > 8 ? 84 : 76);
  wcCrState.safeRadius += (targetSafeR - wcCrState.safeRadius) * 0.08;
  var safeR = wcCrState.safeRadius;

  if (wcCrState.shake > 0.05) wcCrState.shake *= 0.88;
  else wcCrState.shake = 0;

  var activePucks = [];
  for (var i = 0; i < alive.length; i++) {
    var p = alive[i];
    if (!p || !p.alive) continue;
    if (p.popScale > 1) p.popScale = Math.max(1, p.popScale - dt * 2.8);
    if (p.dupShakeTime > 0) p.dupShakeTime = Math.max(0, p.dupShakeTime - dt);
    if (p.safeFlashTime > 0) p.safeFlashTime = Math.max(0, p.safeFlashTime - dt);
    if (p.chatBubble) {
      p.chatBubble.age += dt;
      if (p.chatBubble.age >= p.chatBubble.ttl) p.chatBubble = null;
    }
    if (isDuo && wcCarromIsDuoFollower(p)) continue;
    activePucks.push(p);
  }

  var safeIdx = 0;
  for (var pi = 0; pi < activePucks.length; pi++) {
    var pk = activePucks[pi];
    var pRad = wcCarromUsesDuoSplitPuck(pk) ? Math.max(15, Math.min(21, (pk.r || 15) * 1.18)) : Math.max(11, Math.min(18, pk.r || 15));

    if (wcPaused) {
      pk.vx *= 0.86;
      pk.vy *= 0.86;
      continue;
    }

    if (pk.crSinking && pk.crPocket) {
      pk.x += (pk.crPocket.x - pk.x) * 0.24 * dtScale;
      pk.y += (pk.crPocket.y - pk.y) * 0.24 * dtScale;
      pk.crSinkScale = Math.max(0.05, (pk.crSinkScale || 1) - 0.075 * dtScale);
      if (pk.crSinkScale <= 0.14) {
        pk.crSinking = false;
        wcCarromSpawnRipple(pk.crPocket.x, pk.crPocket.y, 6, 26, '#fe2c55');
        wcCarromSpawnFloatTag(pk.crPocket.x, pk.crPocket.y + (pk.crPocket.y < WC_CR_CY ? 18 : -14), 'KO!', '#be123c', '#ffffff');
        wcCrState.shake = Math.max(wcCrState.shake, 2.6);
        if (typeof wcShatterPlayer === 'function') {
          wcShatterPlayer(pk);
          if (isDuo && wcCarromUsesDuoSplitPuck(pk) && typeof wcDuoGetPartner === 'function') {
            var twin = wcDuoGetPartner(pk);
            if (twin && twin.alive && !twin.safe) wcShatterPlayer(twin);
          }
        }
      }
      continue;
    }

    var isActiveRound = (wcPhase === 'playing' || wcPhase === 'lag_grace' || wcPhase === 'clash');
    if (isActiveRound && pk.safe) {
      // Smoothly glide into Center Safe Circle (ZONA AMAN)
      var ringCap = Math.max(1, safeVisualCnt);
      var goldenAng = safeIdx * 2.39996 + 0.3;
      var ringFrac = ringCap <= 1 ? 0 : Math.sqrt((safeIdx + 0.5) / ringCap);
      var maxPackR = Math.max(8, safeR - pRad - 5);
      var tx = WC_CR_CX + Math.cos(goldenAng) * ringFrac * maxPackR;
      var ty = WC_CR_CY + Math.sin(goldenAng) * ringFrac * maxPackR;
      pk.x += (tx - pk.x) * 0.095 * dtScale;
      pk.y += (ty - pk.y) * 0.095 * dtScale;
      pk.vx *= 0.85;
      pk.vy *= 0.85;
      safeIdx++;
    } else {
      // Lobby / Rolling / Outer Danger Zone drift
      pk.x += pk.vx * dtScale;
      pk.y += pk.vy * dtScale;
      var spd = Math.hypot(pk.vx, pk.vy);
      if (pk.crStruck && spd > 1.2) {
        pk.vx *= 0.986;
        pk.vy *= 0.986;
      } else {
        pk.vx += (Math.random() - 0.5) * 0.038 * dtScale;
        pk.vy += (Math.random() - 0.5) * 0.038 * dtScale;
        var maxSpd = (wcPhase === 'playing' && wcTimerStarted && wcTimeLeft <= 5.0) ? 0.95 : 0.58;
        if (spd > maxSpd) {
          pk.vx = (pk.vx / spd) * maxSpd;
          pk.vy = (pk.vy / spd) * maxSpd;
        }
      }

      // Keep danger pucks outside Center Safe Circle during active round
      if (isActiveRound && !pk.safe) {
        var dxC = pk.x - WC_CR_CX;
        var dyC = pk.y - WC_CR_CY;
        var dC = Math.hypot(dxC, dyC) || 0.01;
        var minOut = safeR + pRad + 4;
        if (dC < minOut) {
          pk.x = WC_CR_CX + (dxC / dC) * minOut;
          pk.y = WC_CR_CY + (dyC / dC) * minOut;
          if (!pk.crStruck) {
            pk.vx += (dxC / dC) * 0.35;
            pk.vy += (dyC / dC) * 0.35;
          }
        }
      }

      // Bounce off 4 wooden Carrom rails
      var minB = WC_CR_RAIL + pRad + 2;
      var maxB = WC_CANVAS_W - WC_CR_RAIL - pRad - 2;
      if (pk.x < minB) { pk.x = minB; pk.vx = Math.abs(pk.vx) * 0.85; }
      if (pk.x > maxB) { pk.x = maxB; pk.vx = -Math.abs(pk.vx) * 0.85; }
      if (pk.y < minB) { pk.y = minB; pk.vy = Math.abs(pk.vy) * 0.85; }
      if (pk.y > maxB) { pk.y = maxB; pk.vy = -Math.abs(pk.vy) * 0.85; }

      // Pocket sink check during Battle Sodok!
      if (wcPhase === 'clash' && !pk.safe && pk.crStruck) {
        var nearPk = wcCarromNearestPocket(pk.x, pk.y);
        if (Math.hypot(pk.x - nearPk.x, pk.y - nearPk.y) < WC_CR_POCKET_R + 9) {
          pk.crSinking = true;
          pk.crSinkScale = 1;
          pk.crPocket = nearPk;
        }
      }
    }
  }

  // Soft puck-to-puck collision inside same zone
  for (var a = 0; a < activePucks.length; a++) {
    var pa = activePucks[a];
    if (!pa.alive || pa.crSinking) continue;
    var ra = wcCarromUsesDuoSplitPuck(pa) ? Math.max(15, Math.min(21, (pa.r || 15) * 1.18)) : Math.max(11, Math.min(18, pa.r || 15));
    for (var b = a + 1; b < activePucks.length; b++) {
      var pb = activePucks[b];
      if (!pb.alive || pb.crSinking || Boolean(pa.safe) !== Boolean(pb.safe)) continue;
      var rb = wcCarromUsesDuoSplitPuck(pb) ? Math.max(15, Math.min(21, (pb.r || 15) * 1.18)) : Math.max(11, Math.min(18, pb.r || 15));
      var dx = pb.x - pa.x;
      var dy = pb.y - pa.y;
      var dist = Math.hypot(dx, dy) || 0.01;
      var minD = ra + rb + 2.5;
      if (dist < minD) {
        var push = (minD - dist) * 0.36;
        var nx = dx / dist;
        var ny = dy / dist;
        pa.x -= nx * push; pa.y -= ny * push;
        pb.x += nx * push; pb.y += ny * push;
      }
    }
  }

  // 3D Golden Striker Battle Logic
  if (wcPhase === 'clash' && !wcPaused) {
    if (!wcCrState.striker) wcCarromInitClash([]);
    var st = wcCrState.striker;
    st.trail.push({ x: st.x, y: st.y });
    if (st.trail.length > 8) st.trail.shift();

    if (st.cooldown > 0) {
      st.cooldown = Math.max(0, st.cooldown - dt);
    } else {
      // Find next danger puck not yet struck or sinking
      var target = null;
      var bestDist = Infinity;
      for (var ti = 0; ti < activePucks.length; ti++) {
        var cand = activePucks[ti];
        if (!cand.alive || cand.safe || cand.crSinking || cand.crStruck) continue;
        var cd = Math.hypot(cand.x - st.x, cand.y - st.y);
        if (cd < bestDist) { bestDist = cd; target = cand; }
      }

      if (target) {
        var tdx = target.x - st.x;
        var tdy = target.y - st.y;
        var td = Math.hypot(tdx, tdy) || 1;
        var stSpd = 12.8 * dtScale;
        st.x += (tdx / td) * Math.min(stSpd, td);
        st.y += (tdy / td) * Math.min(stSpd, td);

        var tRad = wcCarromUsesDuoSplitPuck(target) ? Math.max(15, Math.min(21, (target.r || 15) * 1.18)) : Math.max(11, Math.min(18, target.r || 15));
        if (td < st.r + tRad + 3) {
          // Check if Duo has Shield Duo bumper!
          // Matches duo.js: Shield Duo saves in ANY round (including R5+) as long as > 2 Duos entered the battle!
          var duoPr = (isDuo && typeof wcDuoGetPlayerPair === 'function') ? wcDuoGetPlayerPair(target) : null;
          var canShieldBounce = (wcCrState.clashStartAlivePairs > 2);
          if (duoPr && duoPr.shield > 0 && canShieldBounce) {
            // SHIELD DUO CRYSTAL BOUNCE!
            duoPr.shield = 0;
            duoPr.savedByShieldThisRound = true;
            var dMems = wcDuoGetPairMembers(duoPr);
            for (var dm = 0; dm < dMems.length; dm++) {
              if (dMems[dm] && dMems[dm].alive) {
                dMems[dm].safe = true;
                dMems[dm].safeFlashTime = 0.7;
              }
            }
            // Rebound striker back toward center!
            st.x -= (tdx / td) * 30;
            st.y -= (tdy / td) * 30;
            st.cooldown = 0.14;
            wcCrState.shake = Math.max(wcCrState.shake, 3.6);
            wcCarromSpawnRipple(target.x, target.y, tRad, 52, '#e2e8f0');
            wcCarromSpawnSparks(target.x, target.y, '#cbd5e1', 12);
            wcCarromSpawnFloatTag(target.x, target.y - tRad - 12, 'SHIELD PECAH! SELAMAT!', '#1e293b', '#f8fafc');
            if (typeof wcDuoSpawnShieldBreakFx === 'function') {
              wcDuoSpawnShieldBreakFx(target.x, target.y, tRad, false);
            }
            if (window.sounds && typeof window.sounds.playWordClashShieldBreak === 'function') {
              window.sounds.playWordClashShieldBreak();
            }
            if (typeof wcUpdateHud === 'function') wcUpdateHud();
          } else {
            // Strike puck straight toward nearest corner pocket!
            var aimPk = wcCarromNearestPocket(target.x, target.y);
            var pdx = aimPk.x - target.x;
            var pdy = aimPk.y - target.y;
            var pd = Math.hypot(pdx, pdy) || 1;
            target.vx = (pdx / pd) * 11.8;
            target.vy = (pdy / pd) * 11.8;
            target.crStruck = true;
            st.cooldown = 0.08;
            wcCrState.shake = Math.max(wcCrState.shake, 2.2);
            wcCarromSpawnRipple(target.x, target.y, 8, 36, '#fde047');
            wcCarromSpawnSparks(target.x, target.y, '#fde68a', 6);
            if (window.sounds && typeof window.sounds.playWordClashBump === 'function') {
              window.sounds.playWordClashBump();
            }
          }
        }
      } else {
        // Return Striker smoothly to center while waiting for struck pucks to sink
        st.x += (WC_CR_CX - st.x) * 0.14 * dtScale;
        st.y += (WC_CR_CY - st.y) * 0.14 * dtScale;
      }
    }

    // Safety sweep near end of clash so no struck puck ever stalls short of a pocket
    if (typeof wcClashStartTs === 'number' && typeof wcClashDurationMs === 'number') {
      var clashElapsed = now - wcClashStartTs;
      if (clashElapsed >= wcClashDurationMs * 0.84) {
        for (var sw = 0; sw < activePucks.length; sw++) {
          var sp = activePucks[sw];
          if (sp.alive && !sp.safe && !sp.crSinking) {
            var swPr = (isDuo && typeof wcDuoGetPlayerPair === 'function') ? wcDuoGetPlayerPair(sp) : null;
            if (swPr && swPr.shield > 0 && wcCrState.clashStartAlivePairs > 2) {
              swPr.shield = 0;
              swPr.savedByShieldThisRound = true;
              var swMems = wcDuoGetPairMembers(swPr);
              for (var sm = 0; sm < swMems.length; sm++) {
                if (swMems[sm] && swMems[sm].alive) swMems[sm].safe = true;
              }
            } else {
              sp.crSinking = true;
              sp.crSinkScale = 1;
              sp.crPocket = wcCarromNearestPocket(sp.x, sp.y);
            }
          }
        }
      }
    }
  } else {
    wcCrState.striker = null;
  }

  // Keep Duo followers synced to their leader puck
  if (isDuo) wcCarromSyncDuoFollowers();

  // Step Carrom VFX
  for (var ri = wcCrState.ripples.length - 1; ri >= 0; ri--) {
    var rp = wcCrState.ripples[ri];
    rp.r += (rp.maxR - rp.r) * 0.16 * dtScale;
    rp.alpha -= 0.045 * dtScale;
    if (rp.alpha <= 0) wcCrState.ripples.splice(ri, 1);
  }
  for (var si = wcCrState.sparks.length - 1; si >= 0; si--) {
    var spk = wcCrState.sparks[si];
    spk.x += spk.vx * dtScale;
    spk.y += spk.vy * dtScale;
    spk.alpha -= 0.05 * dtScale;
    if (spk.alpha <= 0) wcCrState.sparks.splice(si, 1);
  }
  for (var fi = wcCrState.floatTags.length - 1; fi >= 0; fi--) {
    var ft = wcCrState.floatTags[fi];
    ft.y += ft.vy * dtScale;
    ft.alpha -= 0.018 * dtScale;
    if (ft.alpha <= 0) wcCrState.floatTags.splice(fi, 1);
  }
}

// ============================================================
// 3D REALISTIC TURNED-WOOD / ACRYLIC CARROM PUCK RENDERER
// ============================================================

function _wcCarromDraw3DPuckShell(ctx, r, depth, rimCol, sideDark, sideMid, sideLit, isFast) {
  // 1. Soft directional ground contact shadow
  ctx.beginPath();
  ctx.ellipse(1.2, depth + 2.0, r * 1.03, r * 0.96, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.fill();

  // 2. 3D Extruded Cylindrical Side Wall (gives tangible physical coin thickness!)
  ctx.beginPath();
  ctx.arc(0, depth, r, 0, Math.PI);
  ctx.lineTo(-r, 0);
  ctx.arc(0, 0, r, Math.PI, 0, true);
  ctx.closePath();
  if (isFast) {
    ctx.fillStyle = sideDark;
  } else {
    var sideGrad = ctx.createLinearGradient(-r, 0, r, 0);
    sideGrad.addColorStop(0, sideLit);
    sideGrad.addColorStop(0.45, sideMid);
    sideGrad.addColorStop(1, sideDark);
    ctx.fillStyle = sideGrad;
  }
  ctx.fill();

  // Subtle bottom rim crisp edge
  ctx.beginPath();
  ctx.arc(0, depth, r, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.lineWidth = 0.85;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.stroke();

  // 3. Top Beveled Carrom Coin Face
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  if (isFast) {
    ctx.fillStyle = sideMid;
  } else {
    var topGrad = ctx.createLinearGradient(-r * 0.75, -r * 0.75, r * 0.75, r * 0.75);
    topGrad.addColorStop(0, sideLit);
    topGrad.addColorStop(0.5, sideMid);
    topGrad.addColorStop(1, sideDark);
    ctx.fillStyle = topGrad;
  }
  ctx.fill();

  // Outer specular bevel highlight ring (top-left bright, bottom-right shaded)
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = rimCol;
  ctx.stroke();

  // Turned-wood concentric lathe groove ring
  ctx.beginPath();
  ctx.arc(0, 0, r - 1.9, 0, Math.PI * 2);
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.stroke();
}

function _wcCarromDrawDomeGloss(ctx, ir) {
  // Subtle 3D curved lacquered dome sheen (top-left crescent highlight, zero blurry neon)
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, ir, 0, Math.PI * 2);
  ctx.clip();

  ctx.beginPath();
  ctx.ellipse(-ir * 0.22, -ir * 0.42, ir * 0.78, ir * 0.46, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
  ctx.fill();

  // Subtle lower rim ambient bounce
  ctx.beginPath();
  ctx.arc(0, 0, ir - 0.6, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.stroke();
  ctx.restore();
}

function wcCarromDrawSoloPuck3D(ctx, p, isActiveRound, isLightTheme, isFast, topWinId) {
  var pop = p.popScale || 1;
  var r = Math.max(11, Math.min(18, p.r || 15)) * pop;
  var shakeX = p.dupShakeTime > 0 ? Math.sin(p.dupShakeTime * 58) * 4.2 : 0;
  var isSafe = isActiveRound && p.safe;
  var isDanger = isActiveRound && !p.safe;

  ctx.save();
  ctx.translate(p.x + shakeX, p.y);
  if (p.crSinking) ctx.scale(p.crSinkScale || 1, p.crSinkScale || 1);

  var rimCol = isSafe ? '#86efac' : (wcPhase === 'clash' && isDanger ? '#fda4af' : (p.color || '#f59e0b'));
  var sideLit = isSafe ? '#22c55e' : (wcPhase === 'clash' && isDanger ? '#e11d48' : '#574637');
  var sideMid = isSafe ? '#15803d' : (wcPhase === 'clash' && isDanger ? '#9f1239' : '#3a2d23');
  var sideDark = isSafe ? '#0d4f25' : (wcPhase === 'clash' && isDanger ? '#590b20' : '#1e1611');

  _wcCarromDraw3DPuckShell(ctx, r, 3.2, rimCol, sideDark, sideMid, sideLit, isFast);

  // Recessed portrait center
  var ir = Math.max(6, r - 3.1);
  var avObj = (typeof wcGetAvatarObj === 'function') ? wcGetAvatarObj(p.id, p.name, p.avatarUrl, p.color) : null;
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, ir, 0, Math.PI * 2);
  ctx.clip();
  if (avObj && avObj.img && avObj.img.complete && avObj.img.naturalWidth > 0) {
    ctx.drawImage(avObj.img, -ir, -ir, ir * 2, ir * 2);
  } else {
    ctx.fillStyle = p.color || '#25f4ee';
    ctx.fillRect(-ir, -ir, ir * 2, ir * 2);
    ctx.font = '900 ' + Math.round(ir * 0.95) + 'px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(p.name || '?')[0].toUpperCase(), 0, 0.5);
  }
  ctx.restore();

  if (!isFast) _wcCarromDrawDomeGloss(ctx, ir);

  // Inner carved metallic groove around portrait
  ctx.beginPath();
  ctx.arc(0, 0, ir, 0, Math.PI * 2);
  ctx.lineWidth = 1.0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.stroke();

  if (p.safeFlashTime > 0) {
    ctx.beginPath();
    ctx.arc(0, 0, r + 2.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, ' + Math.min(1, p.safeFlashTime * 1.4).toFixed(2) + ')';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Crown for top wins leader
  if (topWinId && String(p.id) === topWinId) {
    ctx.font = '900 9px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('★', 0, -r - 4);
  }

  // Crisp nameplate pill below puck (width cached on player object!)
  var dispName = p._crName || '';
  if (p._crNameSrc !== p.name) {
    p._crNameSrc = p.name;
    var raw = String(p.name || 'Player').trim();
    dispName = raw.length > 10 ? (raw.slice(0, 9) + '…') : raw;
    p._crName = dispName;
    ctx.font = '800 8px Outfit, sans-serif';
    p._crNameW = ctx.measureText(dispName).width + 8;
  }
  ctx.font = '800 8px Outfit, sans-serif';
  var nw = p._crNameW || 34;
  var ny = r + 4.8;
  ctx.fillStyle = isSafe
    ? 'rgba(20, 83, 45, 0.94)'
    : (isLightTheme ? 'rgba(38, 26, 17, 0.90)' : 'rgba(13, 18, 28, 0.90)');
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-nw * 0.5, ny, nw, 11.5, 4);
  else ctx.rect(-nw * 0.5, ny, nw, 11.5);
  ctx.fill();
  ctx.fillStyle = isSafe ? '#bbf7d0' : '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(dispName, 0, ny + 5.9);

  ctx.restore();
}

function wcCarromDrawDuoSplitPuck3D(ctx, leader, pair, isActiveRound, isLightTheme, isFast) {
  var mems = wcDuoGetPairMembers(pair);
  var pA = null, pB = null;
  for (var i = 0; i < mems.length; i++) {
    if (mems[i] && mems[i].alive) {
      if (!pA) pA = mems[i];
      else if (!pB) pB = mems[i];
    }
  }
  if (!pA || !pB) {
    wcCarromDrawSoloPuck3D(ctx, leader, isActiveRound, isLightTheme, isFast, '');
    return;
  }

  var pop = Math.max(pA.popScale || 1, pB.popScale || 1);
  var r = Math.max(15, Math.min(20.5, (pA.r || 15) * 1.18)) * pop;
  var shakeX = pA.dupShakeTime > 0 ? Math.sin(pA.dupShakeTime * 58) * 4.5 : 0;
  var isSafe = isActiveRound && (pA.safe || pB.safe);
  var isDanger = isActiveRound && !isSafe;
  var hasShield = (pair.shield > 0);

  ctx.save();
  ctx.translate(pA.x + shakeX, pA.y);
  if (pA.crSinking) ctx.scale(pA.crSinkScale || 1, pA.crSinkScale || 1);

  // 3D Brushed Steel / Silver Armored SHIELD DUO Bumper Ring (with 4 cardinal rivets — authentic physical metal on wood!)
  if (hasShield) {
    // 3D extruded steel bumper underside
    ctx.beginPath();
    ctx.arc(0, 2.8, r + 4.4, 0, Math.PI * 2);
    ctx.fillStyle = '#334155';
    ctx.fill();

    // Brushed silver top bevel ring
    ctx.beginPath();
    ctx.arc(0, 0, r + 4.4, 0, Math.PI * 2);
    if (isFast) {
      ctx.fillStyle = '#cbd5e1';
    } else {
      var steelGrad = ctx.createLinearGradient(-(r + 4.4), -(r + 4.4), r + 4.4, r + 4.4);
      steelGrad.addColorStop(0, '#f8fafc');
      steelGrad.addColorStop(0.45, '#cbd5e1');
      steelGrad.addColorStop(0.78, '#64748b');
      steelGrad.addColorStop(1, '#94a3b8');
      ctx.fillStyle = steelGrad;
    }
    ctx.fill();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = '#1e293b';
    ctx.stroke();

    // Inner recessed metallic rim groove
    ctx.beginPath();
    ctx.arc(0, 0, r + 1.8, 0, Math.PI * 2);
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.stroke();

    // 4 cardinal metallic steel rivets (N, E, S, W)
    var rivR = r + 3.0;
    for (var rv = 0; rv < 4; rv++) {
      var rva = rv * (Math.PI * 0.5);
      var rx = Math.cos(rva) * rivR;
      var ry = Math.sin(rva) * rivR;
      ctx.beginPath();
      ctx.arc(rx, ry, 1.35, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.lineWidth = 0.65;
      ctx.strokeStyle = '#334155';
      ctx.stroke();
    }
  }

  var rimCol = isSafe ? '#86efac' : (wcPhase === 'clash' && isDanger ? '#fda4af' : (pair.color || '#f59e0b'));
  var sideLit = isSafe ? '#22c55e' : (wcPhase === 'clash' && isDanger ? '#e11d48' : '#6b5542');
  var sideMid = isSafe ? '#15803d' : (wcPhase === 'clash' && isDanger ? '#9f1239' : '#423326');
  var sideDark = isSafe ? '#0d4f25' : (wcPhase === 'clash' && isDanger ? '#590b20' : '#211811');

  _wcCarromDraw3DPuckShell(ctx, r, 3.8, rimCol, sideDark, sideMid, sideLit, isFast);

  // 100% Round Split-Face (Belah 2) Dual Real Avatars!
  var ir = Math.max(9, r - 3.3);
  var avA = (typeof wcGetAvatarObj === 'function') ? wcGetAvatarObj(pA.id, pA.name, pA.avatarUrl, pair.color) : null;
  var avB = (typeof wcGetAvatarObj === 'function') ? wcGetAvatarObj(pB.id, pB.name, pB.avatarUrl, pair.color) : null;

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, ir, 0, Math.PI * 2);
  ctx.clip();

  // Left half: Partner A
  ctx.save();
  ctx.beginPath();
  ctx.rect(-ir, -ir, ir, ir * 2);
  ctx.clip();
  if (avA && avA.img && avA.img.complete && avA.img.naturalWidth > 0) {
    ctx.drawImage(avA.img, -ir * 1.42, -ir, ir * 2, ir * 2);
  } else {
    ctx.fillStyle = pA.color || pair.color || '#fe2c55';
    ctx.fillRect(-ir, -ir, ir, ir * 2);
  }
  ctx.restore();

  // Right half: Partner B
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, -ir, ir, ir * 2);
  ctx.clip();
  if (avB && avB.img && avB.img.complete && avB.img.naturalWidth > 0) {
    ctx.drawImage(avB.img, -ir * 0.58, -ir, ir * 2, ir * 2);
  } else {
    ctx.fillStyle = pB.color || '#0ea5e9';
    ctx.fillRect(0, -ir, ir, ir * 2);
  }
  ctx.restore();

  // Crisp 3D center vertical metallic divider
  ctx.beginPath();
  ctx.moveTo(0.8, -ir);
  ctx.lineTo(0.8, ir);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -ir);
  ctx.lineTo(0, ir);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.stroke();
  ctx.restore();

  if (!isFast) _wcCarromDrawDomeGloss(ctx, ir);

  ctx.beginPath();
  ctx.arc(0, 0, ir, 0, Math.PI * 2);
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.stroke();

  // Show crisp top badge ONLY when the Duo has an active SHIELD DUO (gunmetal & brushed silver!)
  if (hasShield) {
    if (!pair._crShieldW) {
      ctx.font = '900 7px Outfit, sans-serif';
      pair._crShieldW = ctx.measureText('SHIELD').width + 8;
    }
    ctx.font = '900 7px Outfit, sans-serif';
    var tw = pair._crShieldW || 34;
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-tw * 0.5, -r - 12.2, tw, 10.5, 4);
    else ctx.rect(-tw * 0.5, -r - 12.2, tw, 10.5);
    ctx.fill();
    ctx.lineWidth = 1.0;
    ctx.strokeStyle = '#e2e8f0';
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SHIELD', 0, -r - 6.8);
  }

  // Combined Duo nameplate below puck (width cached!)
  var combKey = String(pA.name || '') + '|' + String(pB.name || '');
  if (pair._crCombKey !== combKey) {
    pair._crCombKey = combKey;
    var sA = String(pA.name || '').trim().split(/\s+/)[0].slice(0, 7);
    var sB = String(pB.name || '').trim().split(/\s+/)[0].slice(0, 7);
    pair._crCombName = sA + ' & ' + sB;
    ctx.font = '800 7.8px Outfit, sans-serif';
    pair._crCombW = ctx.measureText(pair._crCombName).width + 9;
  }
  ctx.font = '800 7.8px Outfit, sans-serif';
  var nw = pair._crCombW || 48;
  var ny = r + (hasShield ? 6.8 : 5.2);
  ctx.fillStyle = isSafe
    ? 'rgba(20, 83, 45, 0.95)'
    : (isLightTheme ? 'rgba(38, 26, 17, 0.92)' : 'rgba(13, 18, 28, 0.92)');
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-nw * 0.5, ny, nw, 11.5, 4);
  else ctx.rect(-nw * 0.5, ny, nw, 11.5);
  ctx.fill();
  ctx.fillStyle = isSafe ? '#bbf7d0' : '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pair._crCombName, 0, ny + 5.9);

  ctx.restore();
}

function wcCarromDrawStriker3D(ctx, st, isFast) {
  if (!st) return;
  ctx.save();
  // Smooth warm motion trail
  for (var i = 0; i < st.trail.length; i++) {
    var tp = st.trail[i];
    var a = ((i + 1) / (st.trail.length + 1)) * 0.34;
    ctx.beginPath();
    ctx.arc(tp.x, tp.y, st.r * (0.55 + i * 0.045), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245, 158, 11, ' + a.toFixed(2) + ')';
    ctx.fill();
  }

  ctx.translate(st.x, st.y);
  _wcCarromDraw3DPuckShell(ctx, st.r, 4.4, '#fef08a', '#92400e', '#d97706', '#fbbf24', isFast);

  // Engraved ivory-gold striker center medallion
  var ir = st.r - 4.0;
  ctx.beginPath();
  ctx.arc(0, 0, ir, 0, Math.PI * 2);
  ctx.fillStyle = '#fef3c7';
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#92400e';
  ctx.stroke();

  ctx.font = '900 11px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#78350f';
  ctx.fillText('★', 0, 0.5);

  if (!isFast) _wcCarromDrawDomeGloss(ctx, ir);
  ctx.restore();
}

function wcCarromRenderArena(ctx, alive, dt, now, isLightTheme, isLowPowerMode, noAnimFloor, topWinId) {
  var isClash = (wcPhase === 'clash');
  var isActiveRound = (wcPhase === 'playing' || wcPhase === 'lag_grace' || wcPhase === 'clash');
  var isFast = isLowPowerMode || alive.length >= 24;

  ctx.save();
  if (!noAnimFloor && wcCrState.shake > 0.1) {
    ctx.translate((Math.random() - 0.5) * wcCrState.shake, (Math.random() - 0.5) * wcCrState.shake);
  }

  // 1. Draw cached 720x720 realistic wood Carrom board + pockets + markings (1 drawImage!)
  var cache = wcCarromGetBoardCache(isLightTheme, wcCrState.safeRadius, isClash);
  if (cache) {
    ctx.drawImage(cache, 0, 0, WC_CANVAS_W, WC_CANVAS_H);
  }

  // 2. Sort pucks cleanly by Y so 3D depth overlaps naturally
  var isDuo = (typeof wcIsDuoActive === 'function') && wcIsDuoActive();
  var drawList = [];
  for (var i = 0; i < alive.length; i++) {
    var p = alive[i];
    if (!p || !p.alive) continue;
    if (isDuo && wcCarromIsDuoFollower(p)) continue;
    drawList.push(p);
  }
  drawList.sort(function(a, b) { return (a.y || 0) - (b.y || 0); });

  for (var j = 0; j < drawList.length; j++) {
    var pl = drawList[j];
    if (isDuo && wcCarromUsesDuoSplitPuck(pl)) {
      var pr = wcDuoGetPlayerPair(pl);
      if (pr) {
        wcCarromDrawDuoSplitPuck3D(ctx, pl, pr, isActiveRound, isLightTheme, isFast);
        continue;
      }
    }
    wcCarromDrawSoloPuck3D(ctx, pl, isActiveRound, isLightTheme, isFast, topWinId);
  }

  // 3. Draw 3D Golden Striker during Battle Sodok
  if (isClash && wcCrState.striker) {
    wcCarromDrawStriker3D(ctx, wcCrState.striker, isFast);
  }

  // 4. Draw Carrom Ripples, Sparks, Duo Shield Shards & Float Tags
  for (var ri = 0; ri < wcCrState.ripples.length; ri++) {
    var rp = wcCrState.ripples[ri];
    ctx.save();
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
    ctx.strokeStyle = rp.color;
    ctx.globalAlpha = Math.max(0, rp.alpha);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  }
  for (var si = 0; si < wcCrState.sparks.length; si++) {
    var sp = wcCrState.sparks[si];
    ctx.save();
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
    ctx.fillStyle = sp.color;
    ctx.globalAlpha = Math.max(0, sp.alpha);
    ctx.fill();
    ctx.restore();
  }
  if (typeof wcDuoDrawShieldFx === 'function') {
    wcDuoDrawShieldFx(ctx, now, isLightTheme, dt);
  }
  for (var fi = 0; fi < wcCrState.floatTags.length; fi++) {
    var ft = wcCrState.floatTags[fi];
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.alpha);
    ctx.font = '900 8.5px Outfit, sans-serif';
    var tw = ctx.measureText(ft.text).width + 10;
    ctx.fillStyle = ft.bg;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(ft.x - tw * 0.5, ft.y - 7, tw, 14, 5);
    else ctx.rect(ft.x - tw * 0.5, ft.y - 7, tw, 14);
    ctx.fill();
    ctx.fillStyle = ft.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  // 5. Speech bubbles on top
  if (typeof wcDrawPlayerSpeechBubble === 'function') {
    for (var bi = 0; bi < drawList.length; bi++) {
      var bp = drawList[bi];
      if (!bp || !bp.alive || !bp.chatBubble) continue;
      var bRad = wcCarromUsesDuoSplitPuck(bp) ? Math.max(15, Math.min(20.5, (bp.r || 15) * 1.18)) : Math.max(11, Math.min(18, bp.r || 15));
      var bKing = !!(topWinId && String(bp.id || '') === topWinId);
      wcDrawPlayerSpeechBubble(ctx, bp, bp.x, bp.y, bRad, bKing, isLightTheme);
    }
  }

  ctx.restore();
}

function wcCarromRenderFrame(canvas, ctx, arenaBoxEl, alive, dt, now) {
  wcCarromUpdatePhysics(alive, dt, now);

  var isLowPowerMode = document.body.classList.contains('low-power-mode');
  if ((wcCanvasRectFrame % 30) === 0) {
    var cRect = (typeof canvas.getBoundingClientRect === 'function') ? canvas.getBoundingClientRect() : null;
    if (cRect && cRect.width >= 100 && cRect.height >= 100) {
      wcCanvasCssW = cRect.width;
      wcCanvasCssH = cRect.height;
    }
  }
  wcCanvasRectFrame = (wcCanvasRectFrame + 1) % 30;
  var rawDpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 2;
  var dpr = isLowPowerMode ? Math.min(2, Math.max(1.5, rawDpr)) : Math.min(3, Math.max(2, rawDpr));
  var targetW = Math.round(wcCanvasCssW * dpr);
  var targetH = Math.round(wcCanvasCssH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  var uScale = Math.min(targetW / WC_CANVAS_W, targetH / WC_CANVAS_H);
  var offX = (targetW - WC_CANVAS_W * uScale) * 0.5;
  var offY = (targetH - WC_CANVAS_H * uScale) * 0.5;

  if (typeof ctx.setTransform === 'function') {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, targetW, targetH);
    ctx.setTransform(uScale, 0, 0, uScale, offX, offY);
  } else {
    ctx.clearRect(0, 0, WC_CANVAS_W, WC_CANVAS_H);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = isLowPowerMode ? 'medium' : 'high';

  if (arenaBoxEl) {
    arenaBoxEl.classList.remove('is-aquarium-arena', 'is-space-arena');
    arenaBoxEl.classList.add('is-carrom-arena');
  }

  var isLightTheme = document.body.classList.contains('theme-sepia');
  var noAnimFloor = document.body.classList.contains('no-animations');
  var topWinId = (typeof wcGetTopWinsLeaderId === 'function') ? wcGetTopWinsLeaderId() : '';
  wcCarromRenderArena(ctx, alive, dt, now, isLightTheme, isLowPowerMode, noAnimFloor, topWinId);
}
