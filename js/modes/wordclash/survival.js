function wcGetAvatarRadius(count) {
  if (count <= 4) return 27;
  if (count <= 8) return 23;
  if (count <= 14) return 19.5;
  if (count <= 22) return 16.5;
  return 14.5;
}

function wcSpawnPlayerObj(userId, name, avatarUrl, isBot) {
  var r = wcGetAvatarRadius(wcPlayers.length + 1);
  var idx = wcPlayers.length;
  var angle = idx * 2.39996 + (Math.random() * 0.4);
  var dist = Math.min(WC_ARENA_R - r - 14, 24 + Math.sqrt((idx + 0.6) / Math.max(6, wcPlayers.length + 4)) * (WC_ARENA_R - r - 30));
  var color = wcPickColorForId(userId);
  var avObj = wcGetAvatarObj(userId, name, avatarUrl, color);
  var wAng = Math.random() * Math.PI * 2;
  var spd = 0.34 + Math.random() * 0.32;
  var spawnX = WC_CX + Math.cos(angle) * dist;
  var spawnY = WC_CY + Math.sin(angle) * dist;
  if (wcIsAquariumTheme()) {
    wcAqSyncTankBounds();
    spawnX = WC_AQ_TANK.x + 28 + Math.random() * Math.max(40, WC_AQ_TANK.w - 56);
    spawnY = (wcPhase === 'playing' || wcPhase === 'lag_grace')
      ? (WC_AQ_DIVIDER_Y + 22 + Math.random() * Math.max(24, WC_AQ_SAND_Y - WC_AQ_DIVIDER_Y - 46))
      : (WC_AQ_WATER_TOP + 30 + Math.random() * Math.max(30, WC_AQ_SAND_Y - WC_AQ_WATER_TOP - 60));
  }

  var safeDisplayName = (typeof sanitizeDisplayNickname === 'function')
    ? sanitizeDisplayNickname(name, userId, { maxLen: 14, maxEmojis: 2 })
    : String(name || userId || 'Pemain').slice(0, 14);

  return {
    id: String(userId),
    name: safeDisplayName,
    avatarUrl: avatarUrl || '',
    color: color,
    av: avObj,
    x: spawnX,
    y: spawnY,
    vx: Math.cos(wAng) * spd,
    vy: Math.sin(wAng) * spd,
    aqFacing: Math.cos(wAng) >= 0 ? 1 : -1,
    aqTurnX: Math.cos(wAng) >= 0 ? 1 : -1,
    aqPitch: 0,
    aqTailPhase: Math.random() * Math.PI * 2,
    aqPecPhase: Math.random() * Math.PI * 2,
    aqBobPhase: Math.random() * Math.PI * 2,
    aqFinSpread: 1.0,
    aqBurstTimer: 0,
    aqSpeed: spd,
    aqTrail: [],
    aqMouthTimer: 1.2 + Math.random() * 2.8,
    aqShimmerTimer: 0.18,
    wanderAngle: wAng,
    wanderTurn: (Math.random() - 0.5) * 0.024,
    cruiseSpeed: spd,
    r: r,
    safe: false,
    word: '',
    alive: true,
    shattered: false,
    popScale: 1.25,
    dupShakeTime: 0,
    safeFlashTime: 0,
    knockbackBoostTime: 0,
    chatBubble: null,
    isBot: !!isBot
  };
}

function wcRescaleAliveRadii() {
  var alive = wcPlayers.filter(function(p) { return p.alive; });
  var targetR = wcGetAvatarRadius(alive.length);
  for (var i = 0; i < alive.length; i++) {
    alive[i].r = targetR;
  }
}

function renderWordClashHof(highlightId) {
  var list = document.getElementById('wcHofList');
  if (!list) return;
  if (!wcHofWins || wcHofWins.length === 0) {
    list.innerHTML = '<span class="wc-hof-empty">Menunggu juara pertama...</span>';
    return;
  }
  var sorted = wcHofWins.slice().sort(function(a, b) { return b.wins - a.wins; }).slice(0, 3);
  list.innerHTML = sorted.map(function(entry, idx) {
    var rank = idx + 1;
    var popCls = (highlightId && String(entry.id) === String(highlightId)) ? ' hof-pop' : '';
    var avSrc = (entry.avatarUrl && /^https?:\/\//i.test(entry.avatarUrl))
      ? entry.avatarUrl
      : wcMakeFallbackAvatarDataUri(entry.name, entry.color || '#b45309');
    var safeName = wcEscapeHtml(entry.name);
    return '<div class="wc-hof-item rank-' + rank + popCls + '" title="' + safeName + ' • ' + entry.wins + ' Win">'
      + '<div class="wc-hof-av-wrap">'
      + '<img class="wc-hof-av" src="' + avSrc + '" onerror="this.src=\'' + wcMakeFallbackAvatarDataUri(entry.name, entry.color || '#b45309') + '\'" />'
      + '<span class="wc-hof-rank-dot">' + rank + '</span>'
      + '</div>'
      + '<div class="wc-hof-meta">'
      + '<span class="wc-hof-name">' + safeName + '</span>'
      + '<span class="wc-hof-wins"><i class="fa-solid fa-trophy" style="font-size:8px;"></i> ' + entry.wins + '</span>'
      + '</div>'
      + '</div>';
  }).join('');
}

function wcRecordHofWin(champ) {
  var existing = wcHofWins.find(function(h) { return String(h.id) === String(champ.id); });
  if (existing) {
    existing.wins += 1;
    existing.name = champ.name;
    if (champ.avatarUrl) existing.avatarUrl = champ.avatarUrl;
  } else {
    wcHofWins.push({
      id: String(champ.id),
      name: champ.name,
      wins: 1,
      color: champ.color,
      avatarUrl: champ.avatarUrl || ''
    });
  }
  wcSaveHof();
  renderWordClashHof(champ.id);
  return existing ? existing.wins : 1;
}

function wcSaveWinStreak() {
  try {
    localStorage.setItem('wordclash_winstreak_v1', JSON.stringify(wcWinStreak));
  } catch (e) {}
}

function wcGetTopWinsLeaderId() {
  if (!wcHofWins || wcHofWins.length === 0) return '';
  var bestId = '';
  var bestWins = 0;
  for (var i = 0; i < wcHofWins.length; i++) {
    var w = wcHofWins[i].wins || 0;
    if (w > bestWins) {
      bestWins = w;
      bestId = String(wcHofWins[i].id || '');
    }
  }
  return bestWins >= 1 ? bestId : '';
}

function wcRecordMatchWinStreak(champ) {
  var cid = String(champ.id || '');
  var cname = String(champ.name || 'Juara');
  var broken = null;
  var nowTs = Date.now();
  if (wcWinStreak.id && wcWinStreak.id === cid) {
    wcWinStreak.count = (wcWinStreak.count || 0) + 1;
    wcWinStreak.name = cname;
    wcWinStreak.updatedAt = nowTs;
  } else {
    if (wcWinStreak.id && wcWinStreak.count >= 2) {
      broken = { id: wcWinStreak.id, name: wcWinStreak.name, count: wcWinStreak.count };
    }
    wcWinStreak = { id: cid, name: cname, count: 1, updatedAt: nowTs };
  }
  wcSaveWinStreak();
  return { streak: wcWinStreak.count, broken: broken };
}

function wcGetStreakPalette(streak) {
  if (streak >= 5) {
    return {
      outer: '#0d9488', inner: '#5eead4', spark: '#fef9c3',
      pillBg: '#0f766e', pillBorder: '#5eead4', speed: 0.0145,
      rayColor: 'rgba(45, 212, 191, 0.18)', ringColor: '#2dd4bf', avBorder: '#2dd4bf',
      confetti: ['#2dd4bf', '#fde047', '#38bdf8', '#ffffff']
    };
  }
  if (streak >= 3) {
    return {
      outer: '#db2777', inner: '#f472b6', spark: '#fbcfe8',
      pillBg: '#be185d', pillBorder: '#fbcfe8', speed: 0.0115,
      rayColor: 'rgba(244, 114, 182, 0.18)', ringColor: '#f472b6', avBorder: '#f472b6',
      confetti: ['#f472b6', '#fde047', '#38bdf8', '#ffffff']
    };
  }
  return {
    outer: '#0284c7', inner: '#38bdf8', spark: '#bae6fd',
    pillBg: '#0284c7', pillBorder: '#bae6fd', speed: 0.0085,
    rayColor: 'rgba(56, 189, 248, 0.18)', ringColor: '#38bdf8', avBorder: '#38bdf8',
    confetti: ['#38bdf8', '#fde047', '#fb7185', '#ffffff']
  };
}

// Pre-bake HiDPI Royal Gold Crown ONCE onto offscreen canvas (0 gradient/path cost per frame!)
function wcEnsureCrownSprite() {
  if (wcCrownSpriteCache) return wcCrownSpriteCache;
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
  var c = document.createElement('canvas');
  if (!c || typeof c.getContext !== 'function') return null;
  c.width = 112;
  c.height = 84;
  var g = c.getContext('2d');
  if (!g) return null;
  g.save();
  g.translate(56, 48);
  g.scale(1.85, 1.85);

  // Subtle underside contact shadow
  g.fillStyle = 'rgba(0,0,0,0.32)';
  g.beginPath();
  g.ellipse(0, 12.5, 17, 3.6, 0, 0, Math.PI * 2);
  g.fill();

  // Back crown points for depth
  g.fillStyle = '#b45309';
  g.strokeStyle = '#451a03';
  g.lineWidth = 1.8;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(-14, 8); g.lineTo(-10, -8); g.lineTo(-3, 2);
  g.lineTo(3, 2); g.lineTo(10, -8); g.lineTo(14, 8);
  g.closePath();
  g.fill();
  g.stroke();

  // Front 3-point royal gold crown
  var grad = g.createLinearGradient(0, -16, 0, 11);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.45, '#facc15');
  grad.addColorStop(1, '#d97706');
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(-16, 10); g.lineTo(-19, -7); g.lineTo(-8, 1);
  g.lineTo(0, -15); g.lineTo(8, 1); g.lineTo(19, -7); g.lineTo(16, 10);
  g.closePath();
  g.fill();
  g.stroke();

  // Rim band
  g.fillStyle = '#b45309';
  g.beginPath();
  if (typeof g.roundRect === 'function') g.roundRect(-16, 6.2, 32, 4.6, 2);
  else g.rect(-16, 6.2, 32, 4.6);
  g.fill();
  g.stroke();

  // Specular center ridge
  g.fillStyle = 'rgba(255,255,255,0.58)';
  g.beginPath();
  g.moveTo(0, -12.5); g.lineTo(-3.2, -1); g.lineTo(0, 1.5);
  g.closePath();
  g.fill();

  // Crown tip pearls
  var tips = [[-19, -7.5], [0, -15.5], [19, -7.5]];
  for (var t = 0; t < tips.length; t++) {
    g.beginPath();
    g.arc(tips[t][0], tips[t][1], 2.4, 0, Math.PI * 2);
    g.fillStyle = '#fef9c3';
    g.fill();
    g.stroke();
  }
  // Jewels (TikTok Red center, Cyan sides)
  g.fillStyle = '#fe2c55';
  g.beginPath(); g.arc(0, 8.5, 2.0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#25f4ee';
  g.beginPath(); g.arc(-8.5, 8.5, 1.5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(8.5, 8.5, 1.5, 0, Math.PI * 2); g.fill();

  g.restore();
  wcCrownSpriteCache = c;
  return c;
}

// Helper: Tapered organic ribbon polygon (used by Jellyfish, Octopus & Crab costumes; zero blur!)
function wcDrawTaperedRibbon(ctx, pts, wStart, wEnd, fillCol, outlineCol, outlineW, suctionCol) {
  var n = pts.length;
  if (n < 2) return;
  var leftSide = [];
  var rightSide = [];
  for (var i = 0; i < n; i++) {
    var t = i / (n - 1);
    var halfW = (wStart * (1 - t) + wEnd * t) * 0.5;
    var pPrev = pts[i > 0 ? i - 1 : 0];
    var pNext = pts[i < n - 1 ? i + 1 : n - 1];
    var dx = pNext.x - pPrev.x;
    var dy = pNext.y - pPrev.y;
    var len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len;
    var ny = dx / len;
    leftSide.push({ x: pts[i].x + nx * halfW, y: pts[i].y + ny * halfW });
    rightSide.push({ x: pts[i].x - nx * halfW, y: pts[i].y - ny * halfW });
  }
  ctx.beginPath();
  ctx.moveTo(leftSide[0].x, leftSide[0].y);
  for (var li = 1; li < n; li++) ctx.lineTo(leftSide[li].x, leftSide[li].y);
  var tip = pts[n - 1];
  ctx.quadraticCurveTo(tip.x, tip.y, rightSide[n - 1].x, rightSide[n - 1].y);
  for (var ri = n - 2; ri >= 0; ri--) ctx.lineTo(rightSide[ri].x, rightSide[ri].y);
  ctx.closePath();
  ctx.fillStyle = fillCol;
  ctx.fill();
  if (outlineCol && outlineW > 0) {
    ctx.lineWidth = outlineW;
    ctx.strokeStyle = outlineCol;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  if (suctionCol && n >= 5) {
    ctx.fillStyle = suctionCol;
    for (var si = 2; si < n - 1; si += 2) {
      var rDot = Math.max(1.0, (wStart * (1 - si / n)) * 0.24);
      ctx.beginPath();
      ctx.arc(rightSide[si].x * 0.75 + pts[si].x * 0.25, rightSide[si].y * 0.75 + pts[si].y * 0.25, rDot, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function wcDrawStreakJellyfish(ctx, x, y, rad, streak, now, seed, isLowPower, hasCrown) {
  var s = Math.min(1.85, rad / 26);
  var t = now * 0.004 + seed;
  var pal = streak >= 5
    ? { top: 'rgba(13, 148, 136, 0.74)', mid: 'rgba(45, 212, 191, 0.44)', rim: '#5eead4', dark: '#0f5156', tent: '#2dd4bf', tentAlt: '#fde047', bub: '#fef9c3' }
    : (streak >= 3
      ? { top: 'rgba(219, 39, 119, 0.70)', mid: 'rgba(244, 114, 182, 0.40)', rim: '#fbcfe8', dark: '#831843', tent: '#f472b6', tentAlt: '#fbcfe8', bub: '#fff1f2' }
      : { top: 'rgba(2, 132, 199, 0.70)', mid: 'rgba(56, 189, 248, 0.40)', rim: '#bae6fd', dark: '#0c4a6e', tent: '#38bdf8', tentAlt: '#bae6fd', bub: '#e0f2fe' });

  ctx.save();
  var tCount = isLowPower ? 4 : (streak >= 5 ? 6 : 5);
  var segs = isLowPower ? 5 : 7;
  for (var i = 0; i < tCount; i++) {
    var frac = (i / (tCount - 1)) - 0.5;
    var rootX = x + frac * rad * 1.48;
    var rootY = y + rad * 0.48;
    var len = rad * (1.0 + (1 - Math.abs(frac) * 1.3) * 0.32 + (streak >= 5 ? 0.14 : 0));
    var pts = [];
    for (var k = 0; k <= segs; k++) {
      var u = k / segs;
      var sway = Math.sin(t * 1.35 - u * 3.2 + i * 1.15) * (5.6 * s) * u;
      pts.push({ x: rootX + sway + frac * 4 * s * u, y: rootY + len * u });
    }
    wcDrawTaperedRibbon(ctx, pts, 5.0 * s, 1.0 * s, (i % 2 === 1) ? pal.tentAlt : pal.tent, pal.dark, 1.05 * s, null);
  }

  var pulse = isLowPower ? 0 : Math.sin(t);
  var domeRx = rad + (10.0 + pulse * 1.3) * s;
  var domeRy = rad + (hasCrown ? 6.2 : 11.0 - pulse * 1.1) * s;
  var domeY = y - (hasCrown ? 1.5 : 4.2) * s - pulse * 0.8 * s;
  var skirtY = domeY + 6.2 * s;

  ctx.beginPath();
  ctx.ellipse(x, domeY, domeRx, domeRy, 0, Math.PI, Math.PI * 2, false);
  ctx.lineTo(x + domeRx, skirtY);
  var lobes = 5;
  var stepW = (domeRx * 2) / lobes;
  for (var l = lobes; l >= 1; l--) {
    var xEnd = (x - domeRx) + (l - 1) * stepW;
    var xMid = xEnd + stepW * 0.5;
    var frillDip = (5.2 + (isLowPower ? 0 : Math.sin(t * 1.4 + l * 1.2) * 1.3)) * s;
    ctx.quadraticCurveTo(xMid, skirtY + frillDip, xEnd, skirtY);
  }
  ctx.closePath();

  var grad = ctx.createLinearGradient(x, domeY - domeRy, x, skirtY + 6 * s);
  grad.addColorStop(0, pal.top);
  grad.addColorStop(0.65, pal.mid);
  grad.addColorStop(1, 'rgba(255,255,255,0.14)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 1.85 * s;
  ctx.strokeStyle = pal.rim;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 1.15 * s;
  var ribs = [-0.45, 0.45];
  for (var rb = 0; rb < ribs.length; rb++) {
    var rf = ribs[rb];
    ctx.beginPath();
    ctx.moveTo(x + domeRx * rf * 0.3, domeY - domeRy * 0.84);
    ctx.quadraticCurveTo(x + domeRx * rf * 1.15, domeY - domeRy * 0.15, x + domeRx * rf * 0.92, skirtY - 1 * s);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.ellipse(x - domeRx * 0.48, domeY - domeRy * 0.48, 5.5 * s, 2.4 * s, -0.55, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fill();

  if (!isLowPower) {
    var bCount = streak >= 5 ? 4 : 3;
    for (var b = 0; b < bCount; b++) {
      var prog = (now * 0.0005 + b * (1 / bCount) + seed * 0.23) % 1;
      var bSide = (b % 2 === 0 ? -1 : 1);
      var bx = x + bSide * (domeRx + 3 * s) + Math.sin(prog * 7 + b) * 3.2 * s;
      var by = y + rad * 0.5 - prog * (rad * 2.45);
      var br = (2.7 - prog * 1.0) * s;
      ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.85;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fill();
      ctx.lineWidth = 1.1 * s;
      ctx.strokeStyle = pal.bub;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function wcDrawStreakOctopus(ctx, x, y, rad, streak, now, seed, isLowPower, hasCrown) {
  var s = Math.min(1.85, rad / 26);
  var t = now * 0.0044 + seed;
  var pal = streak >= 5
    ? { main: '#0d9488', light: '#5eead4', dark: '#042f2e', suck: '#fef08a', cheek: '#fb7185' }
    : (streak >= 3
      ? { main: '#db2777', light: '#f9a8d4', dark: '#500724', suck: '#fde68a', cheek: '#fda4af' }
      : { main: '#0284c7', light: '#7dd3fc', dark: '#082f49', suck: '#e0f2fe', cheek: '#f9a8d4' });

  ctx.save();
  var specs = [
    { side: -1, yOff: -6, spreadY: -10, reach: 22, phase: 0.0 },
    { side: -1, yOff: 3,  spreadY: 1,   reach: 25, phase: 1.1 },
    { side: -1, yOff: 12, spreadY: 13,  reach: 20, phase: 2.2 },
    { side: 1,  yOff: -6, spreadY: -10, reach: 22, phase: 0.5 },
    { side: 1,  yOff: 3,  spreadY: 1,   reach: 25, phase: 1.6 },
    { side: 1,  yOff: 12, spreadY: 13,  reach: 20, phase: 2.7 }
  ];
  var segs = isLowPower ? 5 : 7;
  var reachBoost = streak >= 5 ? 1.1 : 1.0;
  for (var si = 0; si < specs.length; si++) {
    var sp = specs[si];
    var rootX = x + sp.side * (rad - 3 * s);
    var rootY = y + sp.yOff * s;
    var reach = sp.reach * s * reachBoost;
    var pts = [];
    for (var k = 0; k <= segs; k++) {
      var u = k / segs;
      var wave = isLowPower ? 0 : Math.sin(t * 1.4 - u * 2.8 + sp.phase) * 4.2 * s * u;
      var curlY = -Math.pow(u, 2.4) * 7.2 * s;
      var curlX = -sp.side * Math.pow(Math.max(0, u - 0.65), 2) * 13 * s;
      pts.push({
        x: rootX + sp.side * reach * u + curlX,
        y: rootY + sp.spreadY * s * u + wave + curlY
      });
    }
    wcDrawTaperedRibbon(ctx, pts, 7.8 * s, 1.7 * s, pal.main, pal.dark, 1.45 * s, pal.suck);
  }

  var bob = isLowPower ? 0 : Math.sin(t * 1.2) * 1.4 * s;
  var headX = x;
  var headY = y - rad - 8.2 * s + bob;
  var hr = 11.8 * s;

  var hGrad = ctx.createRadialGradient(headX - hr * 0.3, headY - hr * 0.35, hr * 0.1, headX, headY, hr * 1.2);
  hGrad.addColorStop(0, pal.light);
  hGrad.addColorStop(0.55, pal.main);
  hGrad.addColorStop(1, pal.dark);

  ctx.beginPath();
  ctx.ellipse(headX, headY, hr * 1.15, hr * 0.94, 0, 0, Math.PI * 2);
  ctx.fillStyle = hGrad;
  ctx.fill();
  ctx.lineWidth = 1.55 * s;
  ctx.strokeStyle = pal.dark;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(headX - hr * 0.38, headY - hr * 0.38, hr * 0.32, hr * 0.16, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.fill();

  var blink = !isLowPower && (((now + seed * 900) % 3400) < 140);
  var eyeY = headY + 1.2 * s;
  var eyeSep = hr * 0.42;
  var eyeSides = [-1, 1];
  for (var ei = 0; ei < eyeSides.length; ei++) {
    var es = eyeSides[ei];
    var ex = headX + es * eyeSep;
    ctx.beginPath();
    ctx.ellipse(ex + es * 1.5 * s, eyeY + 3.1 * s, 2.2 * s, 1.25 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.cheek;
    ctx.globalAlpha = 0.75;
    ctx.fill();
    ctx.globalAlpha = 1;

    if (blink) {
      ctx.beginPath();
      ctx.arc(ex, eyeY + 0.5 * s, 2.1 * s, Math.PI * 1.1, Math.PI * 1.9);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.45 * s;
      ctx.lineCap = 'round';
      ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(ex, eyeY, 2.6 * s, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a'; ctx.fill();
      ctx.beginPath(); ctx.arc(ex - 0.75 * s, eyeY - 0.85 * s, 0.95 * s, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
    }
  }
  ctx.restore();
}

function wcDrawStreakSquid(ctx, x, y, rad, streak, now, seed, isLowPower) {
  var s = Math.min(1.85, rad / 26);
  var t = now * 0.0046 + seed;
  var pal = streak >= 5
    ? { main: '#0ea5e9', light: '#bae6fd', dark: '#0c4a6e', fin: '#38bdf8', spot: '#fef08a', cheek: '#fb7185' }
    : (streak >= 3
      ? { main: '#f97316', light: '#fed7aa', dark: '#7c2d12', fin: '#fb923c', spot: '#fef3c7', cheek: '#fb7185' }
      : { main: '#fb7185', light: '#fecdd3', dark: '#881337', fin: '#fda4af', spot: '#fff1f2', cheek: '#f43f5e' });

  ctx.save();

  // 1. 4 shorter trailing arms underneath the avatar
  var armOffsets = [-0.52, -0.18, 0.18, 0.52];
  var armSegs = isLowPower ? 4 : 6;
  for (var ai = 0; ai < armOffsets.length; ai++) {
    var frac = armOffsets[ai];
    var aPts = [];
    var armLen = (15.5 + (Math.abs(frac) < 0.3 ? 3.5 : 0)) * s;
    for (var ak = 0; ak <= armSegs; ak++) {
      var au = ak / armSegs;
      var sway = isLowPower ? 0 : Math.sin(t * 1.6 - au * 3.0 + ai * 1.3) * 3.0 * s * au;
      aPts.push({
        x: x + frac * rad * 1.1 + frac * 5 * s * au + sway,
        y: y + rad * 0.72 + armLen * au
      });
    }
    wcDrawTaperedRibbon(ctx, aPts, 5.2 * s, 1.3 * s, pal.main, pal.dark, 1.25 * s, null);
  }

  // 2. 2 long Squid Whip Tentacles with leaf/paddle clubs at the tips
  var whipSides = [-1, 1];
  var whipSegs = isLowPower ? 5 : 7;
  for (var wi = 0; wi < whipSides.length; wi++) {
    var ws = whipSides[wi];
    var wPts = [];
    var wLen = (27 + (streak >= 5 ? 3 : 0)) * s;
    for (var wk = 0; wk <= whipSegs; wk++) {
      var wu = wk / whipSegs;
      var waveX = isLowPower ? 0 : Math.sin(t * 1.45 - wu * 3.4 + wi * 1.7) * 5.2 * s * wu;
      var outX = ws * (rad * 0.68 + Math.sin(wu * Math.PI * 0.85) * 14 * s);
      wPts.push({
        x: x + outX + waveX,
        y: y + rad * 0.52 + wLen * wu
      });
    }
    wcDrawTaperedRibbon(ctx, wPts, 4.4 * s, 1.5 * s, pal.fin, pal.dark, 1.3 * s, null);

    var tip = wPts[wPts.length - 1];
    var prev = wPts[wPts.length - 2];
    var ang = Math.atan2(tip.y - prev.y, tip.x - prev.x);
    ctx.save();
    ctx.translate(tip.x, tip.y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(-2 * s, 0);
    ctx.quadraticCurveTo(2.5 * s, -4.2 * s, 7.6 * s, 0);
    ctx.quadraticCurveTo(2.5 * s, 4.2 * s, -2 * s, 0);
    ctx.closePath();
    ctx.fillStyle = pal.light;
    ctx.fill();
    ctx.lineWidth = 1.3 * s;
    ctx.strokeStyle = pal.dark;
    ctx.stroke();
    ctx.restore();
  }

  // 3. Pointed Arrow-Fin Squid Mantle/Hood centered straight above avatar
  var bob = isLowPower ? 0 : Math.sin(t * 1.3) * 1.5 * s;
  var baseY = y - rad + 2.5 * s + bob;
  var tipY = y - rad - 23.5 * s + bob;
  var hoodW = 14.5 * s;
  var finFlap = isLowPower ? 0 : Math.sin(t * 1.8) * 1.8 * s;

  ctx.beginPath();
  ctx.moveTo(x, tipY + 1.5 * s);
  ctx.quadraticCurveTo(x - hoodW * 1.32, tipY + 9.5 * s - finFlap, x - hoodW * 1.52, tipY + 14.5 * s + finFlap);
  ctx.quadraticCurveTo(x - hoodW * 0.85, tipY + 15.8 * s, x - hoodW * 0.58, baseY - 4 * s);
  ctx.lineTo(x + hoodW * 0.58, baseY - 4 * s);
  ctx.quadraticCurveTo(x + hoodW * 0.85, tipY + 15.8 * s, x + hoodW * 1.52, tipY + 14.5 * s + finFlap);
  ctx.quadraticCurveTo(x + hoodW * 1.32, tipY + 9.5 * s - finFlap, x, tipY + 1.5 * s);
  ctx.closePath();
  ctx.fillStyle = pal.fin;
  ctx.fill();
  ctx.lineWidth = 1.45 * s;
  ctx.strokeStyle = pal.dark;
  ctx.lineJoin = 'round';
  ctx.stroke();

  var hGrad = ctx.createRadialGradient(x - 4 * s, tipY + 8 * s, 1.5 * s, x, baseY - 9 * s, 21 * s);
  hGrad.addColorStop(0, pal.light);
  hGrad.addColorStop(0.55, pal.main);
  hGrad.addColorStop(1, pal.dark);

  ctx.beginPath();
  ctx.moveTo(x, tipY);
  ctx.bezierCurveTo(x + hoodW * 0.95, tipY + 5.5 * s, x + hoodW * 1.06, baseY - 5 * s, x + hoodW * 0.84, baseY);
  ctx.quadraticCurveTo(x, baseY + 3.2 * s, x - hoodW * 0.84, baseY);
  ctx.bezierCurveTo(x - hoodW * 1.06, baseY - 5 * s, x - hoodW * 0.95, tipY + 5.5 * s, x, tipY);
  ctx.closePath();
  ctx.fillStyle = hGrad;
  ctx.fill();
  ctx.lineWidth = 1.55 * s;
  ctx.strokeStyle = pal.dark;
  ctx.stroke();

  ctx.fillStyle = pal.spot;
  ctx.globalAlpha = 0.72;
  ctx.beginPath(); ctx.ellipse(x - 4.2 * s, tipY + 7.2 * s, 2.2 * s, 1.3 * s, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 4.5 * s, tipY + 8.6 * s, 1.35 * s, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;

  var blink = !isLowPower && (((now + seed * 900) % 3200) < 130);
  var eyeY = baseY - 6.8 * s;
  var eyeSep = 5.2 * s;
  var eyeSides = [-1, 1];
  for (var ei = 0; ei < eyeSides.length; ei++) {
    var es = eyeSides[ei];
    var ex = x + es * eyeSep;
    ctx.beginPath();
    ctx.ellipse(ex + es * 1.5 * s, eyeY + 3.0 * s, 2.1 * s, 1.2 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.cheek;
    ctx.globalAlpha = 0.78;
    ctx.fill();
    ctx.globalAlpha = 1;

    if (blink) {
      ctx.beginPath();
      ctx.arc(ex, eyeY + 0.5 * s, 2.1 * s, Math.PI * 1.1, Math.PI * 1.9);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.45 * s;
      ctx.lineCap = 'round';
      ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(ex, eyeY, 2.65 * s, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a'; ctx.fill();
      ctx.beginPath(); ctx.arc(ex - 0.75 * s, eyeY - 0.85 * s, 0.98 * s, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
    }
  }
  ctx.restore();
}

function wcDrawStreakWings(ctx, x, y, rad, streak, now, seed, isLowPower) {
  var s = Math.min(1.85, rad / 26);
  var speed = streak >= 5 ? 0.0095 : (streak >= 3 ? 0.0078 : 0.0062);
  var rot = isLowPower ? 0 : Math.sin(now * speed + seed) * 0.27;
  var sides = [-1, 1];

  for (var si = 0; si < sides.length; si++) {
    var side = sides[si];
    ctx.save();
    ctx.translate(x + side * (rad + 1.5 * s), y - 2 * s);
    ctx.scale(side, 1);
    ctx.rotate(rot - 0.12);

    if (streak >= 5) {
      var wGrad = ctx.createLinearGradient(0, -16 * s, 28 * s, 14 * s);
      wGrad.addColorStop(0, '#fde047');
      wGrad.addColorStop(0.55, '#f59e0b');
      wGrad.addColorStop(1, '#b45309');
      ctx.beginPath();
      ctx.moveTo(0, -1 * s);
      ctx.quadraticCurveTo(10 * s, -20 * s, 28 * s, -15 * s);
      ctx.quadraticCurveTo(20 * s, -6 * s, 25 * s, 0);
      ctx.quadraticCurveTo(17 * s, 2 * s, 20 * s, 11 * s);
      ctx.quadraticCurveTo(10 * s, 7 * s, 0, 8 * s);
      ctx.closePath();
      ctx.fillStyle = wGrad;
      ctx.fill();
      ctx.lineWidth = 1.75 * s;
      ctx.strokeStyle = '#451a03';
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 1.45 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(2 * s, 0); ctx.quadraticCurveTo(13 * s, -12 * s, 25 * s, -13 * s);
      ctx.moveTo(3 * s, 2 * s); ctx.lineTo(21 * s, -1 * s);
      ctx.moveTo(3 * s, 4 * s); ctx.lineTo(17 * s, 8 * s);
      ctx.stroke();
    } else if (streak >= 3) {
      var uGrad = ctx.createRadialGradient(10 * s, -8 * s, 2 * s, 14 * s, -6 * s, 18 * s);
      uGrad.addColorStop(0, '#e0f2fe');
      uGrad.addColorStop(0.55, '#38bdf8');
      uGrad.addColorStop(1, '#0369a1');
      ctx.beginPath();
      ctx.moveTo(0, 2 * s);
      ctx.bezierCurveTo(14 * s, 1 * s, 19 * s, 12 * s, 11 * s, 15 * s);
      ctx.bezierCurveTo(5 * s, 16 * s, 1 * s, 11 * s, 0, 6 * s);
      ctx.closePath();
      ctx.fillStyle = '#7dd3fc'; ctx.fill();
      ctx.lineWidth = 1.55 * s; ctx.strokeStyle = '#0c4a6e'; ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, 1 * s);
      ctx.bezierCurveTo(6 * s, -18 * s, 27 * s, -18 * s, 25 * s, -4 * s);
      ctx.bezierCurveTo(24 * s, 4 * s, 10 * s, 6 * s, 0, 4 * s);
      ctx.closePath();
      ctx.fillStyle = uGrad; ctx.fill();
      ctx.lineWidth = 1.65 * s; ctx.strokeStyle = '#0c4a6e'; ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(16.5 * s, -8 * s, 2.7 * s, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(20.5 * s, -3 * s, 1.55 * s, 0, Math.PI * 2); ctx.fill();
    } else {
      var feathers = [
        { y0: -2, cp1x: 13, cp1y: -17, tipX: 24, tipY: -10, cp2x: 17, cp2y: -1, fill: '#ffffff' },
        { y0: 1,  cp1x: 12, cp1y: -5,  tipX: 21, tipY: 0,   cp2x: 14, cp2y: 5,  fill: '#e0f2fe' },
        { y0: 4,  cp1x: 10, cp1y: 3,   tipX: 16, tipY: 8,   cp2x: 9,  cp2y: 10, fill: '#bae6fd' }
      ];
      for (var fi = feathers.length - 1; fi >= 0; fi--) {
        var f = feathers[fi];
        ctx.beginPath();
        ctx.moveTo(0, f.y0 * s);
        ctx.quadraticCurveTo(f.cp1x * s, f.cp1y * s, f.tipX * s, f.tipY * s);
        ctx.quadraticCurveTo(f.cp2x * s, f.cp2y * s, 0, (f.y0 + 5) * s);
        ctx.closePath();
        ctx.fillStyle = f.fill; ctx.fill();
        ctx.lineWidth = 1.5 * s; ctx.strokeStyle = '#0369a1'; ctx.lineJoin = 'round'; ctx.stroke();
      }
    }
    ctx.restore();
  }
}

function wcDrawStreakCrab(ctx, x, y, rad, now, seed, isLowPower) {
  var s = Math.min(1.85, rad / 26);
  var t = now * 0.0055 + seed;
  var snip = isLowPower ? 0.14 : (0.5 - 0.5 * Math.cos(t * 1.8)) * 0.36;
  var sides = [-1, 1];

  for (var si = 0; si < sides.length; si++) {
    var side = sides[si];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(side, 1);

    for (var l = 0; l < 3; l++) {
      var ly = (4 + l * 6) * s;
      var wig = isLowPower ? 0 : Math.sin(t * 1.6 + l * 1.4) * 2.1 * s;
      wcDrawTaperedRibbon(ctx, [
        { x: rad - 3 * s, y: ly },
        { x: rad + 8 * s, y: ly + 1 * s + wig * 0.5 },
        { x: rad + 12.5 * s, y: ly + 7 * s + wig }
      ], 4.2 * s, 1.4 * s, '#fb7185', '#881337', 1.15 * s, null);
    }

    var eyeBaseX = (rad - 1 * s) * 0.68;
    var eyeBaseY = -(rad - 1 * s) * 0.68;
    var eyeTopX = eyeBaseX + 4.3 * s;
    var eyeTopY = eyeBaseY - 7.2 * s + (isLowPower ? 0 : Math.sin(t) * 1.0 * s);
    ctx.beginPath();
    ctx.moveTo(eyeBaseX, eyeBaseY);
    ctx.lineTo(eyeTopX, eyeTopY);
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 3.0 * s;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath(); ctx.arc(eyeTopX, eyeTopY, 3.8 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.lineWidth = 1.35 * s; ctx.strokeStyle = '#881337'; ctx.stroke();
    ctx.beginPath(); ctx.arc(eyeTopX + 0.8 * s, eyeTopY - 0.3 * s, 1.8 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a'; ctx.fill();
    ctx.beginPath(); ctx.arc(eyeTopX + 0.1 * s, eyeTopY - 1.0 * s, 0.72 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();

    wcDrawTaperedRibbon(ctx, [
      { x: rad - 2 * s, y: -2 * s },
      { x: rad + 8.5 * s, y: -4 * s },
      { x: rad + 14.5 * s, y: -12 * s }
    ], 5.2 * s, 4.0 * s, '#f43f5e', '#881337', 1.25 * s, null);

    ctx.translate(rad + 15.5 * s, -13.5 * s);
    ctx.rotate(-0.42);

    ctx.save();
    ctx.rotate(-snip);
    var cGrad = ctx.createRadialGradient(-2 * s, -4 * s, 1 * s, 0, 0, 11 * s);
    cGrad.addColorStop(0, '#fda4af');
    cGrad.addColorStop(0.55, '#f43f5e');
    cGrad.addColorStop(1, '#be123c');
    ctx.beginPath();
    ctx.moveTo(-2 * s, 0);
    ctx.bezierCurveTo(-4 * s, -12 * s, 12 * s, -14 * s, 13 * s, -2 * s);
    ctx.quadraticCurveTo(6 * s, -4 * s, 0, 0);
    ctx.closePath();
    ctx.fillStyle = cGrad; ctx.fill();
    ctx.lineWidth = 1.45 * s; ctx.strokeStyle = '#881337'; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(3 * s, -6 * s, 3.0 * s, 1.3 * s, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.rotate(snip);
    ctx.beginPath();
    ctx.moveTo(-1 * s, 0);
    ctx.bezierCurveTo(-1 * s, 8 * s, 10 * s, 9 * s, 11 * s, 1 * s);
    ctx.quadraticCurveTo(5 * s, 2 * s, -1 * s, 0);
    ctx.closePath();
    ctx.fillStyle = '#fb7185'; ctx.fill();
    ctx.lineWidth = 1.35 * s; ctx.strokeStyle = '#881337'; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();

    ctx.restore();
  }
}

function wcResolveSpaceCostumeType(style, streak) {
  if (style === 'alien' || style === 'astro' || style === 'rocket' || style === 'ufo' || style === 'saturn') {
    return style;
  }
  if (style === 'space_evo') {
    if (streak >= 6) return 'saturn';
    if (streak >= 5) return 'ufo';
    if (streak >= 4) return 'rocket';
    if (streak >= 3) return 'astro';
    return 'alien';
  }
  return '';
}

function wcDrawStreakSpaceBack(ctx, type, x, y, r, now, seed, isLowPower) {
  ctx.save();
  var phase = (seed || 0) * 1.7;
  var t = isLowPower ? 0 : now;

  if (type === 'alien') {
    var sway = isLowPower ? 0 : Math.sin(t * 0.0055 + phase) * 0.14;
    // 2 alien pointed ears
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = Math.max(1.3, r * 0.06);
    var dirsA = [-1, 1];
    for (var ei = 0; ei < 2; ei++) {
      var dir = dirsA[ei];
      ctx.beginPath();
      ctx.moveTo(x + dir * r * 0.78, y - r * 0.28);
      ctx.quadraticCurveTo(x + dir * r * 1.48, y - r * 0.48, x + dir * r * 1.32, y + r * 0.14);
      ctx.quadraticCurveTo(x + dir * r * 1.05, y + r * 0.26, x + dir * r * 0.76, y + r * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // 2 bouncy antennas with gold tips
    for (var ai = 0; ai < 2; ai++) {
      var aDir = dirsA[ai];
      var bx = x + aDir * r * 0.38;
      var by = y - r * 0.85;
      var tx = x + aDir * r * (0.72 + (isLowPower ? 0 : Math.sin(t * 0.0055 + phase + aDir) * 0.12));
      var ty = y - r * (1.58 + (isLowPower ? 0 : Math.cos(t * 0.0055 + phase) * 0.06));
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = Math.max(2.0, r * 0.10);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(x + aDir * r * (0.55 + sway * aDir), y - r * 1.28, tx, ty);
      ctx.stroke();

      var pulse = isLowPower ? 1 : (0.85 + 0.15 * Math.sin(t * 0.009 + phase + aDir));
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = Math.max(1.1, r * 0.05);
      ctx.beginPath();
      ctx.arc(tx, ty, r * 0.20 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (type === 'astro') {
    // Comm antenna on top-right
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = Math.max(1.8, r * 0.085);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + r * 0.62, y - r * 0.85);
    ctx.lineTo(x + r * 0.82, y - r * 1.48);
    ctx.stroke();
    ctx.fillStyle = '#fe2c55';
    ctx.beginPath();
    ctx.arc(x + r * 0.82, y - r * 1.48, r * 0.14, 0, Math.PI * 2);
    ctx.fill();

    // 2 side ear-pods
    var dirsH = [-1, 1];
    for (var hi = 0; hi < 2; hi++) {
      var hDir = dirsH[hi];
      var ex = x + (hDir === -1 ? -r * 1.38 : r * 1.04);
      var ey = y - r * 0.36;
      var ew = r * 0.34;
      var eh = r * 0.72;
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = Math.max(1.3, r * 0.06);
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(ex, ey, ew, eh, r * 0.14);
      } else {
        ctx.rect(ex, ey, ew, eh);
      }
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fe2c55';
      ctx.fillRect(x + (hDir === -1 ? -r * 1.30 : r * 1.12), y - r * 0.16, r * 0.18, r * 0.32);
    }

    // Outer white helmet shell
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = Math.max(1.8, r * 0.07);
    ctx.beginPath();
    ctx.arc(x, y, r * 1.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'rocket') {
    // 1. Multi-layer thruster flame emerging from nozzle
    var flk = isLowPower ? 1.0 : (0.90 + 0.16 * Math.sin(t * 0.034 + phase));
    var flk2 = isLowPower ? 1.0 : (0.88 + 0.18 * Math.cos(t * 0.045 + phase));
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.44, y + r * 1.24);
    ctx.bezierCurveTo(x - r * 0.50, y + r * 1.62, x - r * 0.18, y + r * (1.88 * flk), x, y + r * (2.02 * flk));
    ctx.bezierCurveTo(x + r * 0.18, y + r * (1.88 * flk), x + r * 0.50, y + r * 1.62, x + r * 0.44, y + r * 1.24);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.24, y + r * 1.24);
    ctx.bezierCurveTo(x - r * 0.26, y + r * 1.48, x - r * 0.08, y + r * (1.64 * flk2), x, y + r * (1.72 * flk2));
    ctx.bezierCurveTo(x + r * 0.08, y + r * (1.64 * flk2), x + r * 0.26, y + r * 1.48, x + r * 0.24, y + r * 1.24);
    ctx.closePath();
    ctx.fill();

    // 2. Metallic thruster nozzle bell
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = Math.max(1.2, r * 0.048);
    ctx.beginPath();
    ctx.moveTo(x - r * 0.54, y + r * 1.06);
    ctx.lineTo(x - r * 0.64, y + r * 1.28);
    ctx.lineTo(x + r * 0.64, y + r * 1.28);
    ctx.lineTo(x + r * 0.54, y + r * 1.06);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3. Swept curved red side fins
    var dirsR = [-1, 1];
    for (var fi = 0; fi < 2; fi++) {
      var fDir = dirsR[fi];
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = Math.max(1.3, r * 0.05);
      ctx.beginPath();
      ctx.moveTo(x + fDir * r * 1.08, y + r * 0.08);
      ctx.bezierCurveTo(x + fDir * r * 1.66, y + r * 0.36, x + fDir * r * 1.64, y + r * 0.94, x + fDir * r * 1.46, y + r * 1.26);
      ctx.quadraticCurveTo(x + fDir * r * 1.18, y + r * 1.02, x + fDir * r * 0.78, y + r * 1.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(254, 202, 202, 0.7)';
      ctx.lineWidth = Math.max(1.0, r * 0.036);
      ctx.beginPath();
      ctx.moveTo(x + fDir * r * 1.12, y + r * 0.16);
      ctx.quadraticCurveTo(x + fDir * r * 1.50, y + r * 0.44, x + fDir * r * 1.46, y + r * 1.08);
      ctx.stroke();
    }

    // 4. Continuous smooth bullet-shaped fuselage (ogive profile)
    var drawBody = function() {
      ctx.beginPath();
      ctx.moveTo(x, y - r * 1.88);
      ctx.bezierCurveTo(x + r * 0.76, y - r * 1.52, x + r * 1.26, y - r * 0.72, x + r * 1.20, y + r * 0.18);
      ctx.bezierCurveTo(x + r * 1.16, y + r * 0.72, x + r * 0.96, y + r * 1.02, x + r * 0.78, y + r * 1.14);
      ctx.lineTo(x - r * 0.78, y + r * 1.14);
      ctx.bezierCurveTo(x - r * 0.96, y + r * 1.02, x - r * 1.16, y + r * 0.72, x - r * 1.20, y + r * 0.18);
      ctx.bezierCurveTo(x - r * 1.26, y - r * 0.72, x - r * 0.76, y - r * 1.52, x, y - r * 1.88);
      ctx.closePath();
    };

    ctx.save();
    drawBody();
    var bodyGrad = ctx.createLinearGradient(x - r * 1.2, y, x + r * 1.2, y);
    bodyGrad.addColorStop(0, '#cbd5e1');
    bodyGrad.addColorStop(0.32, '#ffffff');
    bodyGrad.addColorStop(0.74, '#e2e8f0');
    bodyGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    ctx.clip();
    // Painted red nose cone
    ctx.fillStyle = '#fe2c55';
    ctx.beginPath();
    ctx.moveTo(x - r * 1.4, y - r * 1.95);
    ctx.lineTo(x + r * 1.4, y - r * 1.95);
    ctx.lineTo(x + r * 1.4, y - r * 1.06);
    ctx.quadraticCurveTo(x, y - r * 0.92, x - r * 1.4, y - r * 1.06);
    ctx.closePath();
    ctx.fill();
    // Nose cone gloss
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.22, y - r * 1.38, r * 0.14, r * 0.34, 0.25, 0, Math.PI * 2);
    ctx.fill();
    // Red base trim stripe
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(x - r * 1.3, y + r * 0.98, r * 2.6, r * 0.22);
    ctx.restore();

    drawBody();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = Math.max(1.5, r * 0.055);
    ctx.stroke();
  } else if (type === 'ufo') {
    var sy = y + r * 0.56;
    // 1. Soft tractor beam cone + descending rings below saucer
    var bA = isLowPower ? 0.18 : (0.18 + 0.06 * Math.sin(t * 0.006 + phase));
    var beamGrad = ctx.createLinearGradient(x, sy + r * 0.26, x, y + r * 1.90);
    beamGrad.addColorStop(0, 'rgba(253, 224, 71, ' + (bA * 1.3).toFixed(2) + ')');
    beamGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.52, sy + r * 0.24);
    ctx.lineTo(x - r * 1.18, y + r * 1.90);
    ctx.lineTo(x + r * 1.18, y + r * 1.90);
    ctx.lineTo(x + r * 0.52, sy + r * 0.24);
    ctx.closePath();
    ctx.fill();

    if (!isLowPower) {
      for (var rk = 0; rk < 2; rk++) {
        var rp = ((t * 0.00075 + phase * 0.2 + rk * 0.5) % 1);
        var ry = sy + r * 0.42 + rp * r * 0.85;
        var rx = r * (0.50 + rp * 0.48);
        ctx.strokeStyle = 'rgba(254, 240, 138, ' + ((1 - rp) * 0.45).toFixed(2) + ')';
        ctx.lineWidth = Math.max(1.0, r * 0.038);
        ctx.beginPath();
        ctx.ellipse(x, ry, rx, rx * 0.22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 2. Saucer lower belly dome
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = Math.max(1.3, r * 0.05);
    ctx.beginPath();
    ctx.ellipse(x, sy + r * 0.16, r * 1.16, r * 0.36, 0, 0, Math.PI);
    ctx.fill();
    ctx.stroke();

    // 3. Wide metallic saucer disc
    var discGrad = ctx.createLinearGradient(x - r * 1.72, sy, x + r * 1.72, sy);
    discGrad.addColorStop(0, '#64748b');
    discGrad.addColorStop(0.28, '#e2e8f0');
    discGrad.addColorStop(0.52, '#f8fafc');
    discGrad.addColorStop(0.80, '#94a3b8');
    discGrad.addColorStop(1, '#475569');
    ctx.fillStyle = discGrad;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = Math.max(1.5, r * 0.055);
    ctx.beginPath();
    ctx.ellipse(x, sy, r * 1.72, r * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Recessed collar socket
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(x, sy - r * 0.06, r * 1.16, r * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();

    // 4. Mini antenna nub on dome apex
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = Math.max(1.5, r * 0.065);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y - r * 1.15);
    ctx.lineTo(x, y - r * 1.38);
    ctx.stroke();
    ctx.fillStyle = '#fe2c55';
    ctx.beginPath();
    ctx.arc(x, y - r * 1.40, r * 0.11, 0, Math.PI * 2);
    ctx.fill();

    // 5. Seamless glass cockpit dome backdrop seated into saucer socket
    ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y + r * 0.04, r * 1.18, Math.PI * 0.86, Math.PI * 0.14);
    ctx.quadraticCurveTo(x, sy + r * 0.16, x - Math.cos(Math.PI * 0.14) * r * 1.18, y + r * 0.04 + Math.sin(Math.PI * 0.14) * r * 1.18);
    ctx.closePath();
    ctx.fill();
  } else if (type === 'saturn') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.34);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = Math.max(3.6, r * 0.24);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.72, r * 0.52, 0, Math.PI, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = Math.max(1.5, r * 0.09);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.72, r * 0.52, 0, Math.PI, Math.PI * 2);
    ctx.stroke();

    var mA = isLowPower ? -0.9 : (t * 0.0028 + phase);
    if (Math.sin(mA) < 0) {
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(Math.cos(mA) * r * 1.72, Math.sin(mA) * r * 0.52, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function wcDrawStreakSpaceFront(ctx, type, x, y, r, now, seed, isLowPower) {
  if (type !== 'astro' && type !== 'rocket' && type !== 'ufo' && type !== 'saturn') return;
  ctx.save();
  var phase = (seed || 0) * 1.7;
  var t = isLowPower ? 0 : now;

  if (type === 'astro') {
    // Glass visor specular arc on upper-left of avatar
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = Math.max(1.8, r * 0.10);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.80, -Math.PI * 0.82, -Math.PI * 0.45);
    ctx.stroke();
  } else if (type === 'rocket') {
    // Metallic porthole bezel ring + 4 rivets + glass gleam
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = Math.max(2.4, r * 0.12);
    ctx.beginPath();
    ctx.arc(x, y, r * 1.03, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = Math.max(1.1, r * 0.045);
    ctx.beginPath();
    ctx.arc(x, y, r * 1.03, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    for (var rv = 0; rv < 4; rv++) {
      var ra = Math.PI * 0.25 + rv * Math.PI * 0.5;
      ctx.beginPath();
      ctx.arc(x + Math.cos(ra) * r * 1.03, y + Math.sin(ra) * r * 1.03, Math.max(1.0, r * 0.04), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = Math.max(1.4, r * 0.075);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.78, -Math.PI * 0.80, -Math.PI * 0.50);
    ctx.stroke();
  } else if (type === 'ufo') {
    var sy = y + r * 0.56;
    // Glass cockpit dome front contour & glossy highlight
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = Math.max(1.5, r * 0.055);
    ctx.beginPath();
    ctx.arc(x, y + r * 0.04, r * 1.18, Math.PI * 0.86, Math.PI * 0.14);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.70)';
    ctx.lineWidth = Math.max(1.8, r * 0.085);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y + r * 0.04, r * 0.94, -Math.PI * 0.82, -Math.PI * 0.52);
    ctx.stroke();

    // Front metallic crescent lip ONLY (keeps avatar face unobstructed)
    var frontGrad = ctx.createLinearGradient(x - r * 1.72, sy, x + r * 1.72, sy);
    frontGrad.addColorStop(0, '#475569');
    frontGrad.addColorStop(0.26, '#cbd5e1');
    frontGrad.addColorStop(0.50, '#f8fafc');
    frontGrad.addColorStop(0.76, '#94a3b8');
    frontGrad.addColorStop(1, '#334155');
    ctx.fillStyle = frontGrad;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = Math.max(1.3, r * 0.05);
    ctx.beginPath();
    ctx.ellipse(x, sy, r * 1.72, r * 0.46, 0, 0, Math.PI);
    ctx.quadraticCurveTo(x, sy + r * 0.24, x + r * 1.72, sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 5 chasing UFO rim lights along curved lower rim
    var activeIdx = isLowPower ? 2 : (Math.floor((t + phase * 120) / 180) % 5);
    var angles = [0.16, 0.33, 0.50, 0.67, 0.84];
    for (var li = 0; li < 5; li++) {
      var ang = Math.PI * angles[li];
      var lx = x + Math.cos(ang) * r * 1.40;
      var ly = sy + Math.sin(ang) * r * 0.29;
      var isLit = (li === activeIdx) || (li === (activeIdx + 2) % 5);
      ctx.fillStyle = isLit ? '#fde047' : (li % 2 === 0 ? '#fe2c55' : '#25f4ee');
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = Math.max(0.9, r * 0.032);
      ctx.beginPath();
      ctx.arc(lx, ly, r * (isLit ? 0.13 : 0.105), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (type === 'saturn') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.34);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = Math.max(3.8, r * 0.25);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.72, r * 0.52, 0, 0, Math.PI);
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = Math.max(1.5, r * 0.09);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.72, r * 0.52, 0, 0, Math.PI);
    ctx.stroke();

    var mAF = isLowPower ? 0.7 : (t * 0.0028 + phase);
    if (Math.sin(mAF) >= 0) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = Math.max(1.1, r * 0.04);
      ctx.beginPath();
      ctx.arc(Math.cos(mAF) * r * 1.72, Math.sin(mAF) * r * 0.52, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function wcDrawStreakFrontLayer(ctx, x, y, rad, streak, now, seed, isLowPower, isLightTheme) {
  if (!streak || streak < 2) return;
  var style = (wcSettings && wcSettings.streakStyle) ? wcSettings.streakStyle : 'space_evo';
  if (style === 'off') return;
  var spaceType = wcResolveSpaceCostumeType(style, streak);
  if (spaceType) {
    wcDrawStreakSpaceFront(ctx, spaceType, x, y, rad, now, seed, isLowPower);
  }
}

// Selectable zero-shadowBlur cel-shaded streak costume dispatcher (space_evo | alien | astro | rocket | ufo | saturn | evo | crab | jelly | squid | octo | wings | off)
function wcDrawStreakFlameHalo(ctx, x, y, rad, streak, now, seed, isLowPower, isLightTheme, isOverlay, hasCrown) {
  if (!streak || streak < 2) return;
  var style = (wcSettings && wcSettings.streakStyle) ? wcSettings.streakStyle : 'space_evo';
  if (style === 'off') return;
  var spaceType = wcResolveSpaceCostumeType(style, streak);
  if (spaceType) {
    wcDrawStreakSpaceBack(ctx, spaceType, x, y, rad, now, seed, isLowPower);
    return;
  }
  var crownActive = (typeof hasCrown === 'boolean') ? hasCrown : !!isOverlay;

  if (style === 'crab') {
    wcDrawStreakCrab(ctx, x, y, rad, now, seed, isLowPower);
  } else if (style === 'jelly') {
    wcDrawStreakJellyfish(ctx, x, y, rad, streak, now, seed, isLowPower, crownActive);
  } else if (style === 'squid') {
    wcDrawStreakSquid(ctx, x, y, rad, streak, now, seed, isLowPower);
  } else if (style === 'octo') {
    wcDrawStreakOctopus(ctx, x, y, rad, streak, now, seed, isLowPower, crownActive);
  } else if (style === 'wings') {
    wcDrawStreakWings(ctx, x, y, rad, streak, now, seed, isLowPower);
  } else {
    // 'evo': 2x Chibi Crab -> 3x Crystal Jellyfish -> 4x Chibi Squid -> 5x+ Chibi Octopus
    if (streak >= 5) wcDrawStreakOctopus(ctx, x, y, rad, streak, now, seed, isLowPower, crownActive);
    else if (streak >= 4) wcDrawStreakSquid(ctx, x, y, rad, streak, now, seed, isLowPower);
    else if (streak >= 3) wcDrawStreakJellyfish(ctx, x, y, rad, streak, now, seed, isLowPower, crownActive);
    else wcDrawStreakCrab(ctx, x, y, rad, now, seed, isLowPower);
  }
}

function wcGetCrownStackConfig(streak, rad) {
  if (!streak || streak < 2) return { liftY: 0, scaleMult: 1 };
  var st = (wcSettings && wcSettings.streakStyle) ? wcSettings.streakStyle : 'space_evo';
  var sp = wcResolveSpaceCostumeType(st, streak);
  if (sp === 'rocket') return { liftY: -rad * 0.88, scaleMult: 0.72 };
  if (sp === 'ufo') return { liftY: -rad * 0.44, scaleMult: 0.76 };
  if (sp === 'alien') return { liftY: -rad * 0.36, scaleMult: 0.78 };
  if (sp === 'astro') return { liftY: -rad * 0.22, scaleMult: 0.86 };
  if (sp === 'saturn') return { liftY: -rad * 0.08, scaleMult: 0.92 };
  var s = Math.min(1.85, rad / 26);
  if (st === 'squid' || (st === 'evo' && streak === 4)) {
    return { liftY: -22.0 * s, scaleMult: 0.72 };
  }
  if (st === 'octo' || (st === 'evo' && streak >= 5)) {
    return { liftY: -17.5 * s, scaleMult: 0.78 };
  }
  return { liftY: 0, scaleMult: 1 };
}

function wcDrawCrownHat(ctx, x, y, rad, now, seed, isLowPower, topLiftY, scaleMult) {
  var sprite = wcEnsureCrownSprite();
  if (!sprite) return;
  var bob = isLowPower ? 0 : Math.sin(now * 0.0042 + seed) * 1.35;
  var tilt = -0.11 + (isLowPower ? 0 : Math.sin(now * 0.0026 + seed) * 0.045);
  var liftY = (typeof topLiftY === 'number' && !isNaN(topLiftY)) ? topLiftY : 0;
  var sc = (typeof scaleMult === 'number' && scaleMult > 0) ? scaleMult : 1;
  var cw = rad * 1.36 * sc;
  var ch = cw * (84 / 112);
  ctx.save();
  ctx.translate(x - rad * 0.05 * sc, y - rad * 0.98 + liftY + bob);
  ctx.rotate(tilt);
  ctx.drawImage(sprite, -cw * 0.5, -ch * 0.68, cw, ch);
  ctx.restore();
}

function wcDrawStreakBadge(ctx, x, y, rad, streak) {
  if (!streak || streak < 2) return;
  var pal = wcGetStreakPalette(streak);
  var bx = x - rad * 0.74;
  var by = y - rad * 0.66;
  var label = streak + '×';
  ctx.save();
  ctx.font = '900 8.5px Outfit, sans-serif';
  var tw = ctx.measureText(label).width;
  var pw = Math.max(17, tw + 7);
  var ph = 12;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') ctx.roundRect(bx - pw * 0.5, by - ph * 0.5, pw, ph, 6);
  else ctx.rect(bx - pw * 0.5, by - ph * 0.5, pw, ph);
  ctx.fillStyle = pal.pillBg;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = pal.pillBorder;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx, by + 0.4);
  ctx.restore();
}

// Controlled Clash Hunter Weapon & Non-Red Color System
// Red (#fe2c55) stays 100% exclusive to Targets; hunters get deterministic non-red blade + palette,
// while King HOF & Win Streak players automatically upgrade to exclusive prestige blades.
var WC_CLASH_HUNTER_PALETTES = [
  // 0: Amber Gold
  { darkFill: '#f59e0b', darkEdge: '#fef08a', darkTrail: '245, 158, 11', lightFill: '#d97706', lightEdge: '#fef3c7', lightTrail: '180, 83, 9' },
  // 1: Emerald Green
  { darkFill: '#16a34a', darkEdge: '#bbf7d0', darkTrail: '34, 197, 94',  lightFill: '#15803d', lightEdge: '#dcfce7', lightTrail: '21, 128, 61' },
  // 2: Ice Sky / Cyan
  { darkFill: '#0ea5e9', darkEdge: '#e0f2fe', darkTrail: '14, 165, 233', lightFill: '#0284c7', lightEdge: '#e0f2fe', lightTrail: '3, 105, 161' },
  // 3: Steel Silver
  { darkFill: '#cbd5e1', darkEdge: '#ffffff', darkTrail: '203, 213, 225', lightFill: '#64748b', lightEdge: '#f1f5f9', lightTrail: '71, 85, 105' }
];
var WC_CLASH_HUNTER_SHAPES = ['sawblade', 'spikes', 'shuriken', 'gear'];

function wcHashPlayerKey(keyStr) {
  var s = String(keyStr || 'p');
  var h = 2166136261;
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function wcGetClashBladeSpec(pl, isKingPlayer, plStreak, isLightTheme) {
  if (plStreak >= 5) {
    return {
      shape: 'crescent',
      tier: 'streak5',
      fill: isLightTheme ? '#b45309' : '#fde047',
      edge: '#ffffff',
      trailRgb: isLightTheme ? '180, 83, 9' : '250, 204, 21',
      spinRate: 0.0135,
      doubleRing: true
    };
  }
  if (plStreak >= 2) {
    return {
      shape: 'crescent',
      tier: 'streak',
      fill: isLightTheme ? '#0891b2' : '#25f4ee',
      edge: isLightTheme ? '#ecfeff' : '#ffffff',
      trailRgb: isLightTheme ? '8, 145, 178' : '37, 244, 238',
      spinRate: 0.012,
      doubleRing: false
    };
  }
  if (isKingPlayer) {
    return {
      shape: 'royal_star',
      tier: 'king',
      fill: isLightTheme ? '#b45309' : '#facc15',
      edge: '#ffffff',
      trailRgb: isLightTheme ? '180, 83, 9' : '250, 204, 21',
      spinRate: 0.0112,
      doubleRing: false
    };
  }
  var h = wcHashPlayerKey((pl && (pl.id || pl.name)) || 'hunter');
  var shape = WC_CLASH_HUNTER_SHAPES[h & 3];
  var pal = WC_CLASH_HUNTER_PALETTES[(h >>> 2) & 3];
  return {
    shape: shape,
    tier: 'regular',
    fill: isLightTheme ? pal.lightFill : pal.darkFill,
    edge: isLightTheme ? pal.lightEdge : pal.darkEdge,
    trailRgb: isLightTheme ? pal.lightTrail : pal.darkTrail,
    spinRate: 0.0095,
    doubleRing: false
  };
}

function wcDrawClashHunterBlades(ctx, drawX, drawY, rad, spec, now, seed, noAnim) {
  if (!spec) return;
  var baseR = rad + 0.8;
  var spLen = Math.max(5.5, rad * 0.44);
  ctx.save();
  ctx.translate(drawX, drawY);
  ctx.rotate(noAnim ? 0 : (now * spec.spinRate + seed * 0.4));
  ctx.fillStyle = spec.fill;
  ctx.strokeStyle = spec.edge;
  ctx.lineWidth = 1.2;
  ctx.lineJoin = 'round';

  if (spec.shape === 'sawblade') {
    // 10-tooth asymmetric circular saw leaning into rotation direction
    var nSaw = 10;
    for (var si = 0; si < nSaw; si++) {
      var a0 = (si / nSaw) * Math.PI * 2;
      var aTip = a0 + 0.34;
      var aBack = a0 + 0.42;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a0) * baseR, Math.sin(a0) * baseR);
      ctx.lineTo(Math.cos(aTip) * (rad + spLen * 1.05), Math.sin(aTip) * (rad + spLen * 1.05));
      ctx.lineTo(Math.cos(aBack) * baseR, Math.sin(aBack) * baseR);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (spec.shape === 'shuriken') {
    // 6-blade swept ninja shuriken
    var nSh = 6;
    for (var ki = 0; ki < nSh; ki++) {
      var ka = (ki / nSh) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ka - 0.22) * baseR, Math.sin(ka - 0.22) * baseR);
      ctx.quadraticCurveTo(
        Math.cos(ka + 0.08) * (rad + spLen * 0.72),
        Math.sin(ka + 0.08) * (rad + spLen * 0.72),
        Math.cos(ka + 0.34) * (rad + spLen * 1.18),
        Math.sin(ka + 0.34) * (rad + spLen * 1.18)
      );
      ctx.lineTo(Math.cos(ka + 0.20) * baseR, Math.sin(ka + 0.20) * baseR);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (spec.shape === 'gear') {
    // 8-tooth chunky flat-top battle cog (ultra-legible at 480p)
    var nG = 8;
    var outerR = rad + spLen * 0.92;
    for (var gi = 0; gi < nG; gi++) {
      var ga = (gi / nG) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ga - 0.22) * baseR, Math.sin(ga - 0.22) * baseR);
      ctx.lineTo(Math.cos(ga - 0.14) * outerR, Math.sin(ga - 0.14) * outerR);
      ctx.lineTo(Math.cos(ga + 0.14) * outerR, Math.sin(ga + 0.14) * outerR);
      ctx.lineTo(Math.cos(ga + 0.22) * baseR, Math.sin(ga + 0.22) * baseR);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (spec.shape === 'royal_star') {
    // Prestige King HOF: 8 alternating long & short royal star blades
    for (var ri = 0; ri < 8; ri++) {
      var ra = (ri / 8) * Math.PI * 2;
      var isMajor = (ri % 2 === 0);
      var rTip = rad + spLen * (isMajor ? 1.24 : 0.78);
      var halfW = isMajor ? 0.23 : 0.16;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ra - halfW) * baseR, Math.sin(ra - halfW) * baseR);
      ctx.lineTo(Math.cos(ra) * rTip, Math.sin(ra) * rTip);
      ctx.lineTo(Math.cos(ra + halfW) * baseR, Math.sin(ra + halfW) * baseR);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (spec.shape === 'crescent') {
    // Prestige Win Streak: 6 sweeping curved scythe blades (+ counter ring on 5+ streak)
    var nCr = 6;
    for (var ci = 0; ci < nCr; ci++) {
      var ca = (ci / nCr) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ca - 0.25) * baseR, Math.sin(ca - 0.25) * baseR);
      ctx.quadraticCurveTo(
        Math.cos(ca + 0.05) * (rad + spLen * 1.15),
        Math.sin(ca + 0.05) * (rad + spLen * 1.15),
        Math.cos(ca + 0.44) * (rad + spLen * 1.12),
        Math.sin(ca + 0.44) * (rad + spLen * 1.12)
      );
      ctx.quadraticCurveTo(
        Math.cos(ca + 0.18) * (rad + spLen * 0.52),
        Math.sin(ca + 0.18) * (rad + spLen * 0.52),
        Math.cos(ca + 0.16) * baseR,
        Math.sin(ca + 0.16) * baseR
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (spec.doubleRing) {
      ctx.beginPath();
      ctx.arc(0, 0, rad + spLen * 0.52, 0, Math.PI * 2);
      ctx.strokeStyle = spec.edge;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  } else {
    // 'spikes': 8 crisp tapered spikes
    for (var sk = 0; sk < 8; sk++) {
      var sa = (sk / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(sa - 0.20) * baseR, Math.sin(sa - 0.20) * baseR);
      ctx.lineTo(Math.cos(sa) * (rad + spLen), Math.sin(sa) * (rad + spLen));
      ctx.lineTo(Math.cos(sa + 0.20) * baseR, Math.sin(sa + 0.20) * baseR);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function wcBuildAquariumCommandTickerHtml() {
  var showMode = (typeof wcAqShowMode === 'string') ? wcAqShowMode : 'gacha_vip';
  var vipCoins = (typeof wcAqVipCoinThreshold === 'number' && wcAqVipCoinThreshold > 0) ? wcAqVipCoinThreshold : 5;
  var giftTip = '';
  if (showMode === 'free') {
    giftTip = '<i class="fa-solid fa-crown"></i> 16 Cupang Kontes Gratis: <span class="wc-cmd-pill">!ikan sakura</span> <span class="wc-cmd-pill">!ikan opal</span> <span class="wc-cmd-pill">!ikan rosegold</span>';
  } else if (showMode === 'vip_only') {
    giftTip = '<i class="fa-solid fa-gift"></i> Gift ' + vipCoins + 'c = Pilih 16 Cupang Kontes: <span class="wc-cmd-pill">!ikan sakura</span> <span class="wc-cmd-pill">!ikan opal</span>';
  } else {
    giftTip = '<i class="fa-solid fa-gift"></i> Gift 1c = Gacha 16 Cupang Kontes &bull; Gift ' + vipCoins + 'c = Pilih <span class="wc-cmd-pill">!ikan sakura</span> <span class="wc-cmd-pill">!ikan opal</span>';
  }

  var cdMs = (typeof WC_AQ_CUSTOM_COOLDOWN_MS === 'number' && WC_AQ_CUSTOM_COOLDOWN_MS > 0) ? WC_AQ_CUSTOM_COOLDOWN_MS : 60000;
  var cdLabel = (cdMs >= 60000 && cdMs % 60000 === 0) ? ((cdMs / 60000) + ' Menit') : (Math.round(cdMs / 1000) + ' Detik');
  var likeThr = (typeof wcAqLikeGachaThreshold === 'number') ? wcAqLikeGachaThreshold : 150;
  var likeMax = (typeof wcAqLikeGachaMaxMatches === 'number' && wcAqLikeGachaMaxMatches > 0) ? wcAqLikeGachaMaxMatches : 3;
  var tips = [
    '<i class="fa-solid fa-palette"></i> Ganti Warna Ikan: <span class="wc-cmd-pill">!ikan pink putih</span> / <span class="wc-cmd-pill">!ikan ganti</span> (Cooldown ' + cdLabel + ')',
    '<i class="fa-solid fa-wand-magic-sparkles"></i> Ubah Bentuk Ekor: <span class="wc-cmd-pill">!ikan ekor</span>',
    giftTip
  ];
  if (showMode !== 'free' && likeThr > 0) {
    tips.push('<i class="fa-solid fa-heart"></i> Tap-Tap <span class="wc-cmd-pill">' + likeThr + ' Like</span> = Gacha 16 Cupang Kontes (Kelipatan, maks ' + likeMax + ' Match)');
  }
  if (typeof wcIsDuoActive === 'function' && wcIsDuoActive()) {
    tips.unshift('<i class="fa-solid fa-user-group"></i> Mode DUO: 1 Jawab = Gendong &bull; 2 Jawab (R3–4) = +Shield Duo');
  }
  tips.push('<i class="fa-solid fa-gem"></i> Member VIP 3D: <span class="wc-cmd-pill">!ikan vip</span> / <span class="wc-cmd-pill">!ikan beluga</span> / <span class="wc-cmd-pill">!ikan nemo</span>');
  tips.push('<i class="fa-solid fa-rotate-left"></i> Balik Warna Asli: <span class="wc-cmd-pill">!ikan reset</span>');
  return tips.map(function(t) {
    var crisp = t.replace(/<span class="wc-cmd-pill">!/g, '<span class="wc-cmd-pill"><span class="wc-cmd-bang">!</span>');
    return '<span class="wc-ko-marquee-item is-info-item">' + crisp + '</span>';
  }).join('<span class="wc-ko-sep">&bull;</span>') + '<span class="wc-ko-sep">&bull;</span>';
}

function renderWordClashKoMarquee() {
  var bar = document.getElementById('wcKoMarqueeBar');
  var badge = document.getElementById('wcKoMarqueeBadge');
  var vp = document.getElementById('wcKoMarqueeViewport');
  if (!badge || !vp) return;

  var isAq = (typeof wcIsAquariumTheme === 'function') && wcIsAquariumTheme();
  var showInfoTicker = (typeof wcIsKoMarqueeInfoEnabled === 'function') ? wcIsKoMarqueeInfoEnabled() : true;
  if (isAq && showInfoTicker) {
    if (bar) bar.classList.add('is-info-ticker');
    badge.innerHTML = '<i class="fa-solid fa-fish-fins"></i> INFO';
    var unitInfo = wcBuildAquariumCommandTickerHtml();
    if (vp.dataset && vp.dataset.infoSig === unitInfo) return; // keep smooth scroll uninterrupted!
    if (vp.dataset) vp.dataset.infoSig = unitInfo;
    vp.innerHTML = '<div class="wc-ko-marquee-track" style="animation-duration:36s;">' + unitInfo + unitInfo + '</div>';
    return;
  }

  if (bar) bar.classList.remove('is-info-ticker');
  if (vp.dataset) vp.dataset.infoSig = '';
  badge.innerHTML = '<i class="fa-solid fa-skull"></i> KO ' + wcKnockedOut.length;
  if (wcKnockedOut.length === 0) {
    vp.innerHTML = '<span class="wc-ko-marquee-empty">Belum ada pemain gugur &bull; Bertahan di arena!</span>';
    return;
  }
  var itemsHtml = wcKnockedOut.map(function(k) {
    var avSrc = (k.avatarUrl && /^(?:https?:\/\/|\/?assets\/|data:image\/)/i.test(k.avatarUrl))
      ? k.avatarUrl
      : wcMakeFallbackAvatarDataUri(k.name, k.color || '#64748b');
    return '<span class="wc-ko-marquee-item">'
      + '<img src="' + avSrc + '" onerror="this.src=\'' + wcMakeFallbackAvatarDataUri(k.name, k.color || '#64748b') + '\'" />'
      + '<span class="wc-ko-strike">' + wcEscapeHtml(k.name) + '</span>'
      + '<span class="wc-ko-rtag">R' + k.round + '</span>'
      + '</span>';
  }).join('<span class="wc-ko-sep">&bull;</span>');

  var unit = itemsHtml + '<span class="wc-ko-sep">&bull;</span>';
  var repeatUnit = wcKnockedOut.length < 4 ? (unit + unit) : unit;
  var dur = Math.max(12, Math.min(36, wcKnockedOut.length * 2.5));
  vp.innerHTML = '<div class="wc-ko-marquee-track" style="animation-duration:' + dur + 's;">' + repeatUnit + repeatUnit + '</div>';
}

var WC_CNT_PAREN_TYPES = {
  VOWELS_ALPHA_ASC: 1, VOWELS_ALPHA_DESC: 1,
  UNIQUE_VOWELS: 1, UNIQUE_CONSONANTS: 1,
  CONS_ALPHA_ASC: 1, CONS_ALPHA_DESC: 1,
  VOWEL_PALINDROME: 1, CONS_PALINDROME: 1
};

function wcGetRuleLengthSpec(rule, isEn) {
  if (!rule) return null;
  var lm = rule.lenMeta || { minL: 3, maxL: 99, exactL: 0 };
  var minL = lm.minL || 3;
  var maxL = lm.maxL || 99;
  var exactL = lm.exactL || 0;
  var rt = String(rule.ruleType || '');

  if (exactL > 0) {
    return {
      kind: 'exact',
      num: String(exactL),
      lbl: isEn ? 'EXACT' : 'HURUF PAS',
      minL: exactL, maxL: exactL, exactL: exactL,
      isPureLength: (rt === 'EXACT_LENGTH' || rt === 'length')
    };
  }
  if (rt === 'FIRST_EQ_MIDDLE' || rt === 'LAST_EQ_MIDDLE' || rt === 'MIDDLE_LETTER') {
    return {
      kind: 'parity',
      num: minL + '+',
      lbl: isEn ? 'ODD' : 'GANJIL',
      minL: minL, maxL: maxL, exactL: 0,
      isPureLength: false
    };
  }
  if (rt === 'HALVES_REPEAT' || rt === 'EQUAL_VOWELS_CONSONANTS') {
    return {
      kind: 'parity',
      num: minL + '+',
      lbl: isEn ? 'EVEN' : 'GENAP',
      minL: minL, maxL: maxL, exactL: 0,
      isPureLength: false
    };
  }
  var baseFloor = (typeof wcGetBaseMinWordLen === 'function') ? wcGetBaseMinWordLen() : 5;
  if (rt === 'ODD_LENGTH') {
    var oddMin = Math.max(baseFloor % 2 === 1 ? baseFloor : baseFloor + 1, minL);
    return {
      kind: 'parity',
      num: oddMin >= 7 ? (oddMin + '+') : (oddMin + ',' + (oddMin + 2) + ',' + (oddMin + 4)),
      lbl: isEn ? 'ODD' : 'GANJIL',
      minL: oddMin, maxL: 99, exactL: 0,
      isPureLength: true
    };
  }
  if (rt === 'EVEN_LENGTH') {
    var evenMin = Math.max(baseFloor % 2 === 0 ? baseFloor : baseFloor + 1, minL);
    return {
      kind: 'parity',
      num: evenMin >= 8 ? (evenMin + '+') : (evenMin + ',' + (evenMin + 2) + ',' + (evenMin + 4)),
      lbl: isEn ? 'EVEN' : 'GENAP',
      minL: evenMin, maxL: 99, exactL: 0,
      isPureLength: true
    };
  }
  if (maxL < 99) {
    var isMaxOnly = (rt === 'MAX_LENGTH' || rt === 'length_max');
    var rangeMin = Math.max(baseFloor, minL);
    return {
      kind: 'range',
      num: (isMaxOnly ? (rangeMin + '–' + maxL) : (minL + '–' + maxL)),
      lbl: isEn ? (isMaxOnly ? 'MAX' : 'LETTERS') : (isMaxOnly ? 'MAKS' : 'HURUF'),
      minL: rangeMin, maxL: maxL, exactL: 0,
      isPureLength: true
    };
  }
  if (minL >= 3) {
    return {
      kind: 'min',
      num: minL + '+',
      lbl: isEn ? 'MIN' : 'MIN HURUF',
      minL: minL, maxL: 99, exactL: 0,
      isPureLength: (rt === 'MIN_LENGTH' || rt === 'length_min')
    };
  }
  return {
    kind: 'min',
    num: baseFloor + '+',
    lbl: isEn ? 'MIN' : 'MIN HURUF',
    minL: baseFloor, maxL: 99, exactL: 0,
    isPureLength: false
  };
}

function wcDedupeRuleTextForLenBadge(rule, spec) {
  var origTitle = String((rule && rule.title) || '');
  var origSub = String((rule && rule.sub) || '');
  var outTitle = origTitle;
  var outSub = origSub;
  if (!rule || !spec || spec.isPureLength) {
    return { title: outTitle, sub: outSub };
  }

  var rt = String(rule.ruleType || '');
  // 1. Strip redundant leading length prefix ("5 HURUF · TANPA E" -> "TANPA E", "7+ · NO S" -> "NO S")
  var tClean = origTitle.replace(/^\d+\+?\s*(?:HURUF|LETTERS)?\s*·\s*/i, '').trim();

  // 2. Strip redundant trailing length parentheses ONLY when it refers to word length (not vowel/consonant count!)
  if (!WC_CNT_PAREN_TYPES[rt]) {
    var parenRe = /\s*\((\d+)\+\s*(?:HURUF|LETTERS|GANJIL|ODD|GENAP|EVEN)?\)\s*$/i;
    var pm = tClean.match(parenRe);
    if (pm && parseInt(pm[1], 10) === spec.minL) {
      tClean = tClean.replace(parenRe, '').trim();
    }
  }
  if (tClean.length >= 4) outTitle = tClean;

  // 3. Strip redundant leading length preamble in plain-text subtitle (keep subHtml untouched)
  if (!rule.subHtml && (spec.exactL > 0 || spec.minL > 3)) {
    var sClean = origSub;
    var idPre = /^(?:Min\.\s*\d+\s*huruf(?:\s*(?:ganjil|genap))?|Pas\s*\d+\s*huruf|Kata panjang min\.\s*\d+\s*huruf|Kata ganjil\s*\(\d+\+\)|Minimum\s*\d+\s*letters)\s*(?:[,:;·]\s*|\s+(?:dengan|yang|dan)\s+|\s+(?=(?:tanpa|awalan|akhiran|memuat|diakhiri|diawali|hanya|wajib|semua|tidak|huruf|bergantian|ending|starting|without|containing)))/i;
    var enPre = /^(?:Exactly\s*\d+\s*letters|\d+\+\s*(?:(?:odd|even)(?:-length)?\s+)?(?:letters|word)|Long word\s*\(\d+\+\))\s*(?:[,:;·]\s*|\s+(?:with|where|that|and)\s+|\s+(?=(?:starting|ending|without|containing|alternating|using|forming|avoiding|whose|no\b|zero\b)))/i;
    sClean = sClean.replace(idPre, '').replace(enPre, '').trim();
    if (sClean.length >= 10 && sClean !== origSub) {
      outSub = sClean.charAt(0).toUpperCase() + sClean.slice(1);
    }
  }
  return { title: outTitle, sub: outSub };
}

function wcApplyRuleLenDisplay(rule) {
  var card = document.getElementById('wcRuleCard');
  var blk = document.getElementById('wcRuleLenBlock');
  var rootEl = document.getElementById('wcRuleRootTag');
  var inlineEl = document.getElementById('wcRuleLenInline');
  var numEl = document.getElementById('wcRuleLenNum');
  var lblEl = document.getElementById('wcRuleLenLbl');
  var titleEl = document.getElementById('wcRuleTitle');
  var subEl = document.getElementById('wcRuleSub');
  if (!rule) {
    if (card) card.classList.remove('has-len-badge');
    if (blk) blk.style.display = 'none';
    if (rootEl) rootEl.style.display = 'none';
    if (inlineEl) inlineEl.style.display = 'none';
    if (titleEl) titleEl.classList.remove('has-visual-slots');
    return null;
  }
  var isEn = (typeof lastLang !== 'undefined' && lastLang === 'en');
  var spec = wcGetRuleLengthSpec(rule, isEn);
  var deduped = wcDedupeRuleTextForLenBadge(rule, spec);
  var bigOn = (typeof wcIsBigLenBadgeEnabled === 'function') ? wcIsBigLenBadgeEnabled() : true;
  var rootOn = (typeof wcIsRootWordOnlyEnabled === 'function') ? wcIsRootWordOnlyEnabled() : false;
  var showBigBlk = !!(bigOn && spec && !spec.isPureLength);
  var showInline = !!(!bigOn && spec && !spec.isPureLength);
  if (card) card.classList.toggle('has-len-badge', showBigBlk);
  if (rootEl) rootEl.style.display = rootOn ? '' : 'none';
  if (blk) {
    if (showBigBlk) {
      blk.style.display = '';
      blk.classList.remove('is-exact', 'is-min', 'is-range', 'is-parity', 'is-free');
      blk.classList.add('is-' + spec.kind);
    } else {
      blk.style.display = 'none';
    }
  }
  if (showBigBlk && numEl) {
    numEl.textContent = spec.num;
    numEl.classList.toggle('is-compact', spec.num.length >= 3);
  }
  if (showBigBlk && lblEl) lblEl.textContent = spec.lbl;
  if (inlineEl) {
    if (showInline) {
      inlineEl.textContent = spec.num + ' ' + spec.lbl;
      inlineEl.classList.remove('is-exact', 'is-min', 'is-range', 'is-parity', 'is-free');
      inlineEl.classList.add('is-' + spec.kind);
      inlineEl.style.display = '';
    } else {
      inlineEl.style.display = 'none';
    }
  }
  if (titleEl) {
    titleEl.innerHTML = rule.titleHtml ? rule.titleHtml : wcFormatRuleTitleHtml(deduped.title);
    titleEl.classList.toggle('has-visual-slots', !!rule.titleHtml);
  }
  if (subEl) {
    if (rule.subHtml) subEl.innerHTML = rule.subHtml;
    else subEl.textContent = deduped.sub;
  }
  return { spec: spec, title: deduped.title, sub: deduped.sub };
}

function wcSetRuleCardState(state) {
  var card = document.getElementById('wcRuleCard');
  if (!card) return;
  card.classList.remove('wc-state-lobby', 'wc-state-rolling', 'wc-state-active', 'wc-state-lag', 'wc-state-clash', 'wc-lock-flash', 'wc-tier-extreme');
  if (state === 'lobby') card.classList.add('wc-state-lobby');
  else if (state === 'rolling') card.classList.add('wc-state-rolling');
  else if (state === 'active') card.classList.add('wc-state-active');
  else if (state === 'lag') card.classList.add('wc-state-lag');
  else if (state === 'clash') card.classList.add('wc-state-clash');
  if (state === 'lobby' || state === 'clash') {
    wcApplyRuleLenDisplay(null);
  }
}

function wcUpdateHud() {
  var alive = wcPlayers.filter(function(p) { return p.alive; });
  var safeCnt = alive.filter(function(p) { return p.safe; }).length;
  var dangerCnt = alive.length - safeCnt;
  var safeEl = document.getElementById('wcSafeCountPill');
  var dangerEl = document.getElementById('wcDangerCountPill');
  var langEl = document.getElementById('wcLangPill');
  var hintEl = document.getElementById('wcLobbyHint');
  var hintTxt = document.getElementById('wcLobbyHintText');
  var priLabel = document.getElementById('wcQuickPrimaryLabel');

  var isDuoHud = (typeof wcIsDuoActive === 'function') && wcIsDuoActive();
  var duoAlivePairs = (isDuoHud && typeof wcDuoGetAlivePairs === 'function') ? wcDuoGetAlivePairs() : [];
  var duoSafePairsCnt = isDuoHud ? duoAlivePairs.filter(function(pr) {
    var ms = wcDuoGetPairMembers(pr);
    return ms.some(function(m) { return m && m.alive && m.safe; });
  }).length : 0;
  var duoDangerPairsCnt = isDuoHud ? Math.max(0, duoAlivePairs.length - duoSafePairsCnt) : 0;
  var duoCanEarnShieldNow = isDuoHud && wcPhase === 'playing' && !wcPaused
    && (typeof wcDuoCanEarnShield === 'function') && wcDuoCanEarnShield();
  var duoShieldPendingCnt = 0;
  if (duoCanEarnShieldNow) {
    var isDemoBotHud = (typeof wcBotDemoActive !== 'undefined' && wcBotDemoActive);
    for (var spIdx = 0; spIdx < duoAlivePairs.length; spIdx++) {
      var spPair = duoAlivePairs[spIdx];
      if (!spPair || spPair.shield >= 1) continue;
      var spMems = wcDuoGetPairMembers(spPair);
      var hasPendingPartner = spMems.some(function(m) {
        if (!m || !m.alive || m.duoAnsweredSelf) return false;
        if (m.isBot && !isDemoBotHud && m.duoBotScheduledRound !== wcRoundNumber) return false;
        return true;
      });
      if (hasPendingPartner) duoShieldPendingCnt++;
    }
  }
  var showDuoShieldChase = duoCanEarnShieldNow && duoDangerPairsCnt === 0 && duoShieldPendingCnt > 0;

  if (safeEl) {
    if (isDuoHud) {
      safeEl.innerHTML = (wcPhase === 'lobby' || wcPhase === 'rolling')
        ? ('<i class="fa-solid fa-user-group"></i> ' + duoAlivePairs.length + ' Duo (' + alive.length + '/' + wcSettings.maxPlayers + ')')
        : ('<i class="fa-solid fa-user-group"></i> ' + duoSafePairsCnt + ' Duo Aman');
    } else {
      safeEl.innerHTML = (wcPhase === 'lobby' || wcPhase === 'rolling')
        ? ('<i class="fa-solid fa-users"></i> ' + alive.length + '/' + wcSettings.maxPlayers + ' Siap')
        : ('<i class="fa-solid fa-check"></i> ' + safeCnt + ' Aman');
    }
  }
  if (dangerEl) {
    dangerEl.classList.toggle('is-shield-chase', showDuoShieldChase);
    if (wcPaused) {
      dangerEl.innerHTML = '<i class="fa-solid fa-pause"></i> DIJEDA';
    } else if (wcPhase === 'lobby') {
      dangerEl.innerHTML = wcSettings.joinMode === 'auto'
        ? '<i class="fa-solid fa-clock"></i> AUTO'
        : '<i class="fa-solid fa-hand"></i> MANUAL';
    } else if (wcPhase === 'rolling') {
      dangerEl.innerHTML = wcRouletteLockedBeat
        ? '<i class="fa-solid fa-lock"></i> SIAP!'
        : '<i class="fa-solid fa-shuffle"></i> ACAK RULE';
    } else if (wcPhase === 'lag_grace') {
      dangerEl.innerHTML = '<i class="fa-solid fa-satellite-dish"></i> LAG · ' + (isDuoHud ? (duoDangerPairsCnt + ' Duo') : (dangerCnt + ' Bahaya'));
    } else if (wcPhase === 'clash') {
      dangerEl.innerHTML = '<i class="fa-solid fa-burst"></i> ' + dangerCnt + ' Target';
    } else if (wcPhase === 'ko_overlay') {
      dangerEl.innerHTML = '<i class="fa-solid fa-skull"></i> MEMORIAL';
    } else if (showDuoShieldChase) {
      dangerEl.innerHTML = '<i class="fa-solid fa-shield-halved"></i> KEJAR SHIELD · ' + duoShieldPendingCnt + ' Duo';
    } else {
      dangerEl.innerHTML = isDuoHud
        ? ('<i class="fa-solid fa-skull"></i> ' + duoDangerPairsCnt + ' Duo Bahaya')
        : ('<i class="fa-solid fa-skull"></i> ' + dangerCnt + ' Bahaya');
    }
  }
  if (langEl) {
    var l = (typeof lastLang !== 'undefined' && lastLang) ? lastLang : 'id';
    var lTxt = l === 'en' ? 'EN' : ((l === 'mixed' || l === 'mix') ? 'MIX' : 'ID');
    langEl.innerHTML = '<i class="fa-solid fa-globe"></i> ' + lTxt;
  }
  if (hintEl && hintTxt) {
    hintEl.classList.toggle('is-shield-hint', showDuoShieldChase);
    if (wcPhase === 'rolling') {
      hintEl.style.display = 'block';
      hintTxt.innerHTML = wcRouletteLockedBeat
        ? ('<i class="fa-solid fa-lock"></i> Aturan Ronde ' + wcRouletteRoundNum + ' terkunci — bersiap mengetik!')
        : ('<i class="fa-solid fa-shuffle"></i> Sedang memilih aturan acak untuk Ronde ' + wcRouletteRoundNum + '...');
    } else if (wcPhase === 'lag_grace') {
      hintEl.style.display = 'block';
      hintTxt.innerHTML = '<i class="fa-solid fa-satellite-dish"></i> Jeda lag live (+3s) — jawaban telat masih diterima!';
    } else if (showDuoShieldChase) {
      hintEl.style.display = 'block';
      hintTxt.innerHTML = '<i class="fa-solid fa-shield-halved"></i> Semua aman! Partner ke-2 ketik kata buat dapat SHIELD DUO!';
    } else {
      hintEl.style.display = 'none';
    }
  }
  var priIcon = document.getElementById('wcQuickPrimaryIcon');
  if (priLabel) {
    if (wcPhase === 'lobby') {
      priLabel.textContent = 'Mulai Match';
      if (priIcon) priIcon.className = 'fa-solid fa-play';
    } else if (wcPhase === 'rolling') {
      priLabel.textContent = 'Kunci Rule';
      if (priIcon) priIcon.className = 'fa-solid fa-lock';
    } else if (wcPhase === 'lag_grace') {
      priLabel.textContent = 'Lewati Lag';
      if (priIcon) priIcon.className = 'fa-solid fa-forward-step';
    } else if (wcPhase === 'clash') {
      priLabel.textContent = 'Lewati Battle';
      if (priIcon) priIcon.className = 'fa-solid fa-forward-step';
    } else if (wcPhase === 'ko_overlay') {
      priLabel.textContent = 'Lanjut';
      if (priIcon) priIcon.className = 'fa-solid fa-forward-step';
    } else if (wcPhase === 'champion') {
      priLabel.textContent = 'Lobby Baru';
      if (priIcon) priIcon.className = 'fa-solid fa-door-open';
    } else {
      priLabel.textContent = 'Picu Battle';
      if (priIcon) priIcon.className = 'fa-solid fa-burst';
    }
  }
  syncWordClashHostDockUI();
}

function wcSpawnBurst(x, y, color, count, speed) {
  var spBase = speed || 4.0;
  var isLowP = document.body.classList.contains('low-power-mode');
  var actualCount = isLowP ? Math.ceil(count * 0.5) : count;
  var maxParts = isLowP ? 80 : 160;
  for (var i = 0; i < actualCount; i++) {
    var ang = Math.random() * Math.PI * 2;
    var sp = 1.2 + Math.random() * spBase;
    wcParticles.push({
      x: x, y: y,
      vx: Math.cos(ang) * sp,
      vy: Math.sin(ang) * sp,
      size: 2.5 + Math.random() * 4.2,
      color: (i % 3 === 0) ? '#fde047' : color,
      alpha: 1,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.24
    });
  }
  if (wcParticles.length > maxParts) {
    wcParticles.splice(0, wcParticles.length - maxParts);
  }
  if (wcShockwaves.length > 14) {
    wcShockwaves.splice(0, wcShockwaves.length - 14);
  }
}

function wcSpawnFloatingPill(player, word, rejectReason) {
  if (!player) return;
  var reason = (rejectReason === true) ? 'dup' : (rejectReason || '');
  var isReject = !!reason;
  var cleanWord = String(word || '').toUpperCase().trim();
  if (cleanWord.length > 16) cleanWord = cleanWord.slice(0, 15) + '…';

  // Cap simultaneous active speech bubbles during heavy chat flood (expire oldest cleanly)
  var activeBubbles = [];
  for (var bi = 0; bi < wcPlayers.length; bi++) {
    var bp = wcPlayers[bi];
    if (bp && bp !== player && bp.alive && bp.chatBubble) {
      activeBubbles.push(bp);
    }
  }
  if (activeBubbles.length >= 6) {
    activeBubbles.sort(function(a, b) { return (a.chatBubble.createdAt || 0) - (b.chatBubble.createdAt || 0); });
    for (var ri = 0; ri <= activeBubbles.length - 6; ri++) {
      activeBubbles[ri].chatBubble = null;
    }
  }

  var shortTag = '';
  if (isReject) {
    shortTag = (reason === 'root') ? 'BUKAN KATA DASAR!' : ((reason === 'rule') ? 'SALAH RULE!' : (reason === 'dict' ? 'INVALID!' : 'DUPLIKAT!'));
  }

  player.chatBubble = {
    text: cleanWord,
    subTag: shortTag,
    isReject: isReject,
    reason: reason,
    age: 0,
    ttl: isReject ? 1.45 : 2.15,
    createdAt: (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()
  };
}

function wcMarkPlayerSafe(player, word) {
  if (!player || !player.alive || (wcPhase !== 'playing' && wcPhase !== 'lag_grace')) return;
  if (typeof wcIsDuoActive === 'function' && wcIsDuoActive() && typeof wcDuoHandlePlayerAnswer === 'function') {
    if (wcDuoHandlePlayerAnswer(player, word)) return;
  }
  if (player.safe) return;
  player.safe = true;
  player.word = word;
  player.popScale = 1.42;
  player.safeFlashTime = 0.65;
  var ang = player.wanderAngle || (Math.random() * Math.PI * 2);
  if (wcIsAquariumTheme()) {
    player.vx += (Math.random() - 0.5) * 0.9;
    player.vy = -2.6;
    wcAqSpawnSplash(player.x, player.y, '#4ade80', 10, false);
    wcAqSpawnFloatTag(player.x, player.y - player.r - 6, '+AMAN!', '#16a34a', '#ffffff');
    wcAqState.rings.push({ x: player.x, y: WC_AQ_DIVIDER_Y, r: 4, maxR: 28, alpha: 0.85, color: '#4ade80', lw: 1.8 });
  } else {
    player.vx += Math.cos(ang) * 1.1;
    player.vy += Math.sin(ang) * 1.1;
  }
  wcUsedWords.add(word);

  if (!wcTimerStarted) wcTimerStarted = true;

  // Crisp dual shockwave rings (emerald + gold) radiating from answering player
  wcShockwaves.push({ x: player.x, y: player.y, r: player.r * 0.85, maxR: Math.max(88, player.r * 4.4), alpha: 0.92, color: '#22c55e' });
  wcShockwaves.push({ x: player.x, y: player.y, r: player.r * 0.55, maxR: Math.max(66, player.r * 3.1), alpha: 0.8, color: '#fde047' });

  // Radial knockback impulse: smoothly push surrounding avatars outward!
  var pushRadius = Math.max(108, player.r * 5.2);
  for (var ki = 0; ki < wcPlayers.length; ki++) {
    var other = wcPlayers[ki];
    if (!other || !other.alive || other === player) continue;
    if (wcIsAquariumTheme() && other.safe) continue;
    var kdx = other.x - player.x;
    var kdy = other.y - player.y;
    var kdist = Math.hypot(kdx, kdy);
    if (kdist < pushRadius) {
      var safeDist = kdist > 0.1 ? kdist : 0.1;
      var knx = kdist > 0.1 ? (kdx / safeDist) : Math.cos(ki * 1.7);
      var kny = kdist > 0.1 ? (kdy / safeDist) : Math.sin(ki * 1.7);
      var falloff = 1 - (kdist / pushRadius);
      var impulse = 1.45 + falloff * 4.2;
      other.vx += knx * impulse;
      other.vy += kny * impulse;
      other.wanderAngle = Math.atan2(other.vy, other.vx);
      other.knockbackBoostTime = Math.max(other.knockbackBoostTime || 0, 0.48);
      other.popScale = Math.max(other.popScale || 1, 1.12);
      if (falloff > 0.35) {
        wcSpawnBurst((player.x + other.x) * 0.5, (player.y + other.y) * 0.5, '#fde047', 4, 2.4);
      }
    }
  }

  wcSpawnBurst(player.x, player.y, '#22c55e', 14, 3.8);
  wcSpawnFloatingPill(player, word, false);

  var nowMs = Date.now();
  if (nowMs - wcLastSafeSoundTs > 140) {
    wcLastSafeSoundTs = nowMs;
    var safeCntSfx = 0;
    for (var sfxI = 0; sfxI < wcPlayers.length; sfxI++) {
      if (wcPlayers[sfxI].alive && wcPlayers[sfxI].safe) safeCntSfx++;
    }
    if (wcIsAquariumTheme() && window.sounds && typeof window.sounds.playWordClashAquariumSafe === 'function') {
      window.sounds.playWordClashAquariumSafe(safeCntSfx);
    } else if (window.sounds && typeof window.sounds.playWordClashSafe === 'function') {
      window.sounds.playWordClashSafe(safeCntSfx);
    } else if (window.sounds && typeof window.sounds.playGreenChime === 'function') {
      window.sounds.playGreenChime();
    } else if (window.sounds && typeof window.sounds.playFlip === 'function') {
      window.sounds.playFlip(0);
    }
  }

  wcUpdateHud();

  // Short Fuse All-Safe Fast-Forward: clip fuse to 0.5s (skips lag_grace) when every alive player is safe
  var alive = wcPlayers.filter(function(p) { return p.alive; });
  var stillDanger = alive.some(function(p) { return !p.safe; });
  if (!stillDanger && alive.length >= 2 && (wcRoundNumber > 1 || wcSettings.joinMode === 'lobby')) {
    if (wcPhase === 'playing' && wcTimeLeft > 0.5) {
      wcTimeLeft = 0.5;
    } else if (wcPhase === 'lag_grace') {
      wcLagStartTs = Math.min(wcLagStartTs, performance.now() - Math.max(0, wcLagDurationMs - 260));
    }
  }
}

// Distinct semantic rejection palettes (Dark & Sepia):
// 'dup' (DUPLIKAT!) = Amber Gold | 'dict' (INVALID! tidak di kamus) = Crimson Red | 'rule' (SALAH RULE!) = Sky Blue
function wcGetRejectPalette(reason, isLightTheme) {
  if (reason === 'dup') {
    return isLightTheme
      ? { flashRgb: '217, 119, 6', ring: '#d97706', pillBg: '#b45309', pillStroke: '#fde047', bubbleFill: '#fef3c7', bubbleStroke: '#b45309', subText: '#92400e', mainText: '#1c140d' }
      : { flashRgb: '245, 158, 11', ring: '#fde047', pillBg: 'rgba(180, 83, 9, 0.96)', pillStroke: '#fde047', bubbleFill: 'rgba(113, 63, 18, 0.96)', bubbleStroke: '#facc15', subText: '#fef08a', mainText: '#ffffff' };
  }
  if (reason === 'rule') {
    return isLightTheme
      ? { flashRgb: '2, 132, 199', ring: '#0284c7', pillBg: '#0369a1', pillStroke: '#7dd3fc', bubbleFill: '#e0f2fe', bubbleStroke: '#0369a1', subText: '#0369a1', mainText: '#1c140d' }
      : { flashRgb: '56, 189, 248', ring: '#7dd3fc', pillBg: 'rgba(3, 105, 161, 0.96)', pillStroke: '#7dd3fc', bubbleFill: 'rgba(12, 74, 110, 0.96)', bubbleStroke: '#38bdf8', subText: '#bae6fd', mainText: '#ffffff' };
  }
  // Default 'dict' (tidak ada di kamus / INVALID!)
  return isLightTheme
    ? { flashRgb: '225, 29, 72', ring: '#be123c', pillBg: '#be123c', pillStroke: '#fda4af', bubbleFill: '#fff1f2', bubbleStroke: '#be123c', subText: '#be123c', mainText: '#1c140d' }
    : { flashRgb: '254, 44, 85', ring: '#fda4af', pillBg: 'rgba(225, 29, 72, 0.96)', pillStroke: '#fda4af', bubbleFill: 'rgba(116, 16, 44, 0.96)', bubbleStroke: '#fe2c55', subText: '#fecdd3', mainText: '#ffffff' };
}

function wcTriggerInvalidReject(player, word, reason) {
  if (!player) return;
  var r = reason || 'rule';
  var nowMs = Date.now();
  var cdMs = (r === 'dup') ? 260 : 850;
  if (player.lastRejectTs && (nowMs - player.lastRejectTs) < cdMs) return;
  player.lastRejectTs = nowMs;
  player.lastRejectReason = r;
  player.dupShakeTime = 0.44;
  wcSpawnFloatingPill(player, word, r);
  if (nowMs - wcLastInvalidSoundTs > 220) {
    wcLastInvalidSoundTs = nowMs;
    if (window.sounds && typeof window.sounds.playInvalid === 'function') {
      window.sounds.playInvalid();
    }
  }
}

function wcTriggerDuplicateReject(player, word) {
  wcTriggerInvalidReject(player, word, 'dup');
}

function wcLockAndStartRound(roundNum, chosenRule) {
  wcClearTimers();
  wcClearBotTimers();
  wcRoundNumber = roundNum;
  if (wcSettings.uniqueScope === 'round') {
    wcUsedWords.clear();
  }
  wcCurrentRule = chosenRule || wcPickRuleForRound(roundNum);
  wcRoulettePendingRule = null;

  var minDur = Math.max(5, Math.min(wcSettings.baseDuration, parseInt(wcSettings.minDuration, 10) || 10));
  var dur = Math.max(minDur, wcSettings.baseDuration - (roundNum - 1) * wcSettings.timeStep);
  var exModBonusTypes = {
    EXACT_LENGTH_SE_CONTAINS: true,
    EXACT_LENGTH_SE_NO_LETTER: true,
    EXACT_LENGTH_STARTS_NO_LETTER: true,
    EXACT_LENGTH_ENDS_NO_LETTER: true,
    EXACT_LENGTH_SE_DUAL_MOD: true
  };
  var curRuleExactL = (wcCurrentRule && wcCurrentRule.lenMeta && wcCurrentRule.lenMeta.exactL) || 0;
  if (wcCurrentRule && curRuleExactL >= 11 && exModBonusTypes[wcCurrentRule.ruleType]) {
    dur += 4;
  }
  wcMaxTime = dur;
  wcTimeLeft = dur;
  wcLastTickSec = -1;
  wcPhase = 'playing';
  wcTimerStarted = (wcPlayers.filter(function(p) { return p.alive; }).length > 0);

  wcRescaleAliveRadii();
  if (typeof wcCarromResetRoundVisuals === 'function') wcCarromResetRoundVisuals();
  if (typeof wcAqSyncTankBounds === 'function') wcAqSyncTankBounds();
  var alivePlay = wcPlayers.filter(function(p) { return p && p.alive; });
  var playOrder = alivePlay.map(function(_, idx) { return idx; });
  for (var ps = playOrder.length - 1; ps > 0; ps--) {
    var pj = Math.floor(Math.random() * (ps + 1));
    var pt = playOrder[ps]; playOrder[ps] = playOrder[pj]; playOrder[pj] = pt;
  }
  var playCols = Math.max(1, alivePlay.length);
  var playMinX = WC_AQ_TANK.x + 34;
  var playSpanX = Math.max(40, WC_AQ_TANK.w - 68);
  for (var i = 0; i < alivePlay.length; i++) {
    var pPlay = alivePlay[i];
    var frPlay = (typeof wcAqGetFishRadius === 'function') ? wcAqGetFishRadius(pPlay.r || 15) : (pPlay.r || 15);
    var lowLimPlay = WC_AQ_DIVIDER_Y + frPlay + 10;
    var lowMaxPlay = Math.max(lowLimPlay + 20, WC_AQ_SAND_Y - frPlay - 15);
    var lowSpanPlay = Math.max(18, lowMaxPlay - (lowLimPlay + 8));
    var slotFracX = (playOrder[i] + 0.5) / playCols;
    var jitterX = (Math.random() - 0.5) * (playSpanX / Math.max(3, playCols)) * 0.55;
    var targetXPlay = Math.max(playMinX, Math.min(playMinX + playSpanX, playMinX + slotFracX * playSpanX + jitterX));
    var targetYPlay = lowLimPlay + 8 + ((i % 3) / 3 + Math.random() * 0.30) * lowSpanPlay;
    targetYPlay = Math.max(lowLimPlay + 6, Math.min(lowMaxPlay, targetYPlay));

    pPlay.safe = false;
    pPlay.aqInSafeZone = false;
    pPlay.aqInLowerZone = (pPlay.y >= lowLimPlay);
    if (!pPlay.aqDiveTargetY || pPlay.aqDiveTargetY < lowLimPlay + 6 || pPlay.aqDiveTargetY > lowMaxPlay) {
      pPlay.aqDiveTargetY = targetYPlay;
    }
    pPlay.aqTargetY = pPlay.aqDiveTargetY;
    if (typeof pPlay.aqSpreadTargetX !== 'number') {
      pPlay.aqSpreadTargetX = targetXPlay;
    }
    pPlay.aqSpreadTimer = Math.max(pPlay.aqSpreadTimer || 0, 1.8);
    pPlay.aqCruiseDir = (pPlay.aqSpreadTargetX >= pPlay.x) ? 1 : -1;
    pPlay.aqBehavior = (Math.random() < 0.55) ? 'patrol' : 'slow_cruise';
    pPlay.aqBehaviorTimer = 1.6 + Math.random() * 2.0;
    pPlay.aqDiveDelay = 0;
    pPlay.aqDiveDriftX = (pPlay.aqSpreadTargetX >= pPlay.x ? 1 : -1) * (0.22 + Math.random() * 0.30);
    pPlay.word = '';
    pPlay.popScale = 1;
    pPlay.dupShakeTime = 0;
    pPlay.safeFlashTime = 0;
    pPlay.chatBubble = null;
  }

  wcSetRuleCardState('active');
  var cardEl = document.getElementById('wcRuleCard');
  if (cardEl) {
    void cardEl.offsetWidth;
    cardEl.classList.add('wc-lock-flash');
  }

  var tierEl = document.getElementById('wcTierTag');
  var scopeEl = document.getElementById('wcRuleScopeTag');
  var titleEl = document.getElementById('wcRuleTitle');
  var subEl = document.getElementById('wcRuleSub');
  var koOv = document.getElementById('wcKoOverlay');
  var timerEl = document.getElementById('wcTimerNum');
  var fuseEl = document.getElementById('wcFuseFill');
  var arenaBox = document.getElementById('wcArenaBox');
  var rollFill = document.getElementById('wcRollProgressFill');

  var isExtremeRound = !!(wcCurrentRule && wcCurrentRule.isExtreme);
  if (cardEl) cardEl.classList.toggle('wc-tier-extreme', isExtremeRound);
  if (tierEl) {
    var tierIcon = isExtremeRound ? 'fa-fire-flame-curved' : 'fa-bolt';
    tierEl.textContent = wcCurrentRule.tier;
  }
  if (scopeEl) scopeEl.textContent = wcSettings.uniqueScope === 'match' ? '1× PER MATCH' : 'TANPA DOBEL';
  if (titleEl) titleEl.classList.remove('wc-roll-tick');
  wcApplyRuleLenDisplay(wcCurrentRule);
  if (koOv) koOv.classList.remove('show');
  if (arenaBox) arenaBox.classList.remove('is-warning', 'is-lag', 'is-battle');
  if (rollFill) rollFill.style.width = '0%';
  if (timerEl) {
    timerEl.classList.remove('danger', 'lag');
    timerEl.innerHTML = '<i class="fa-solid fa-stopwatch"></i> ' + wcTimeLeft.toFixed(1) + 's';
  }
  if (fuseEl) {
    fuseEl.classList.remove('danger', 'lag');
    fuseEl.style.width = '100%';
  }

  if (window.sounds && typeof window.sounds.playGreenChime === 'function') {
    window.sounds.playGreenChime();
  }

  wcUpdateHud();
  if (wcBotDemoActive) {
    wcScheduleBotRoundActions();
  }
}

function wcSetupRound(roundNum) {
  wcClearTimers();
  wcClearBotTimers();
  wcRoundNumber = roundNum;
  wcRouletteRoundNum = roundNum;
  if (wcSettings.uniqueScope === 'round') {
    wcUsedWords.clear();
  }

  var finalRule = wcPickRuleForRound(roundNum);
  wcRoulettePendingRule = finalRule;
  wcCurrentRule = null;
  wcPhase = 'rolling';
  wcRouletteLockedBeat = false;
  wcRouletteStartTs = performance.now();
  // Exact Short Fuse WAVE_INTRO durations: 2.5s on R1 (or 6.0s in Duo Mode for partner reveal & hype!), 6.0s on R2+
  var isDuoPrepR1 = (roundNum === 1 && typeof wcIsDuoActive === 'function' && wcIsDuoActive());
  var duoIntroHoldMs = isDuoPrepR1 ? 3500 : 0;
  window.wcRouletteDuoHoldMs = duoIntroHoldMs;
  wcRouletteDurationMs = (roundNum === 1) ? (isDuoPrepR1 ? 6000 : 2500) : 6000;

  // Reset alive player states visually for upcoming round
  if (typeof wcDuoOnRoundSetup === 'function') wcDuoOnRoundSetup(roundNum);
  wcAqResetTransientFx(true);
  wcRescaleAliveRadii();
  if (typeof wcCarromResetRoundVisuals === 'function') wcCarromResetRoundVisuals();
  if (typeof wcAqSyncTankBounds === 'function') wcAqSyncTankBounds();
  var aliveRoll = wcPlayers.filter(function(p) { return p && p.alive; });
  var rollOrder = aliveRoll.map(function(_, idx) { return idx; });
  for (var rs = rollOrder.length - 1; rs > 0; rs--) {
    var rj = Math.floor(Math.random() * (rs + 1));
    var rt = rollOrder[rs]; rollOrder[rs] = rollOrder[rj]; rollOrder[rj] = rt;
  }
  var rollCols = Math.max(1, aliveRoll.length);
  var rollMinX = WC_AQ_TANK.x + 34;
  var rollSpanX = Math.max(40, WC_AQ_TANK.w - 68);
  for (var i = 0; i < aliveRoll.length; i++) {
    var pRoll = aliveRoll[i];
    var frRoll = (typeof wcAqGetFishRadius === 'function') ? wcAqGetFishRadius(pRoll.r || 15) : (pRoll.r || 15);
    var lowLimRoll = WC_AQ_DIVIDER_Y + frRoll + 10;
    var lowMaxRoll = Math.max(lowLimRoll + 20, WC_AQ_SAND_Y - frRoll - 15);
    var lowSpanRoll = Math.max(18, lowMaxRoll - (lowLimRoll + 8));
    var rSlotFracX = (rollOrder[i] + 0.5) / rollCols;
    var rJitterX = (Math.random() - 0.5) * (rollSpanX / Math.max(3, rollCols)) * 0.55;
    var targetXRoll = Math.max(rollMinX, Math.min(rollMinX + rollSpanX, rollMinX + rSlotFracX * rollSpanX + rJitterX));
    var targetYRoll = lowLimRoll + 8 + ((i % 3) / 3 + Math.random() * 0.30) * lowSpanRoll;
    targetYRoll = Math.max(lowLimRoll + 6, Math.min(lowMaxRoll, targetYRoll));

    pRoll.safe = false;
    pRoll.aqInSafeZone = false;
    pRoll.aqInLowerZone = (pRoll.y >= lowLimRoll);
    pRoll.aqDiveTargetY = targetYRoll;
    pRoll.aqTargetY = targetYRoll;
    pRoll.aqSpreadTargetX = targetXRoll;
    pRoll.aqSpreadTimer = (roundNum === 1) ? 2.4 : 3.6;
    pRoll.aqCruiseDir = (targetXRoll >= pRoll.x) ? 1 : -1;
    pRoll.aqBehavior = (Math.random() < 0.55) ? 'patrol' : 'slow_cruise';
    pRoll.aqBehaviorTimer = 1.8 + Math.random() * 2.2;
    pRoll.aqDiveDelay = (pRoll.y < lowLimRoll) ? (Math.random() * 0.45) : 0;
    pRoll.aqDiveDriftX = (targetXRoll >= pRoll.x ? 1 : -1) * (0.24 + Math.random() * 0.32);
    pRoll.word = '';
    pRoll.popScale = 1;
    pRoll.dupShakeTime = 0;
    pRoll.safeFlashTime = 0;
    pRoll.chatBubble = null;
  }

  // Build rich cycling showcase pool from the active 3-tier Word Grid pool
  var displayPool = wcBuildRuleCandidates(roundNum).slice(0, 18);
  var koOv = document.getElementById('wcKoOverlay');
  var arenaBox = document.getElementById('wcArenaBox');
  var tierEl = document.getElementById('wcTierTag');
  var scopeEl = document.getElementById('wcRuleScopeTag');
  var titleEl = document.getElementById('wcRuleTitle');
  var subEl = document.getElementById('wcRuleSub');
  var timerEl = document.getElementById('wcTimerNum');
  var fuseEl = document.getElementById('wcFuseFill');
  var rollFill = document.getElementById('wcRollProgressFill');

  wcSetRuleCardState('rolling');
  wcApplyRuleLenDisplay(null);
  if (koOv) koOv.classList.remove('show');
  if (arenaBox) arenaBox.classList.remove('is-warning', 'is-lag', 'is-battle');
  var initSecTxt = (wcRouletteDurationMs / 1000).toFixed(1) + 's';
  if (isDuoPrepR1) {
    var duoCntInit = (typeof wcDuoGetAlivePairs === 'function') ? wcDuoGetAlivePairs().length : 0;
    if (tierEl) tierEl.textContent = 'PASANGAN DUO TERBENTUK';
    if (scopeEl) scopeEl.textContent = 'SIAP-SIAP ' + initSecTxt;
    if (titleEl) {
      titleEl.classList.remove('has-visual-slots');
      titleEl.innerHTML = '<span class="wc-rule-hl">SEMANGATI PARTNERMU!</span>';
    }
    if (subEl) {
      subEl.textContent = duoCntInit + ' Pasangan acak siap bertarung · 1 Jawab = Gendong, 2 Jawab (R3–4) = +Shield Duo!';
    }
    if (timerEl) {
      timerEl.classList.remove('danger', 'lag');
      timerEl.innerHTML = '<i class="fa-solid fa-user-group"></i> ' + initSecTxt;
    }
  } else {
    if (tierEl) tierEl.textContent = 'MEMILIH ATURAN RONDE ' + roundNum;
    if (scopeEl) scopeEl.textContent = 'ACAK ' + initSecTxt;
    if (timerEl) {
      timerEl.classList.remove('danger', 'lag');
      timerEl.innerHTML = '<i class="fa-solid fa-shuffle"></i> ' + initSecTxt;
    }
  }
  if (rollFill) rollFill.style.width = '0%';
  if (fuseEl) {
    fuseEl.classList.remove('danger', 'lag');
    fuseEl.style.width = '100%';
  }

  wcUpdateHud();

  // Exact Short Fuse WAVE_INTRO rhythm: 17 ticks x 105ms (~1.785s) spin, then lock rule for remaining read window (~0.7s R1 / ~4.2s R2+)
  // In Duo R1, hold the first 3.5s for Partner Reveal & Hype before spinning the rule roulette in the final 2.5s!
  var spinTicks = 0;
  var spinIdx = 0;
  var duoRouletteStarted = !isDuoPrepR1;
  function stepRoulette() {
    if (wcPhase !== 'rolling' || currentGameMode !== 'wordclash' || wcPaused) return;
    var elapsed = performance.now() - wcRouletteStartTs;
    var remain = wcRouletteDurationMs - elapsed;
    if (remain <= 0) {
      wcLockAndStartRound(roundNum, finalRule);
      return;
    }

    if (isDuoPrepR1 && elapsed < duoIntroHoldMs) {
      if (scopeEl) scopeEl.textContent = 'SIAP ' + Math.max(0.1, remain / 1000).toFixed(1) + 's';
      wcRouletteStepTimer = setTimeout(stepRoulette, 120);
      return;
    }
    if (!duoRouletteStarted) {
      duoRouletteStarted = true;
      if (tierEl) tierEl.textContent = 'MEMILIH ATURAN RONDE ' + roundNum;
      if (scopeEl) scopeEl.textContent = 'ACAK ' + Math.max(0.1, remain / 1000).toFixed(1) + 's';
    }

    spinTicks++;
    if (spinTicks >= 9 || remain <= 240) {
      wcRouletteLockedBeat = true;
      if (finalRule) {
        wcApplyRuleLenDisplay(finalRule);
        if (titleEl) {
          titleEl.classList.remove('wc-roll-tick');
          void titleEl.offsetWidth;
          titleEl.classList.add('wc-roll-tick');
        }
      }
      if (tierEl) tierEl.textContent = 'RONDE ' + roundNum + ' TERKUNCI';
      if (scopeEl) scopeEl.textContent = 'MULAI ' + Math.max(0.1, remain / 1000).toFixed(1) + 's';
      var cardLck = document.getElementById('wcRuleCard');
      if (cardLck) {
        cardLck.classList.remove('wc-lock-flash');
        void cardLck.offsetWidth;
        cardLck.classList.add('wc-lock-flash');
      }
      if (window.sounds && typeof window.sounds.playWordClashRuleLock === 'function') {
        window.sounds.playWordClashRuleLock();
      } else if (window.sounds && typeof window.sounds.playFlip === 'function') {
        window.sounds.playFlip(0);
      }
      wcUpdateHud();
      wcRouletteStepTimer = setTimeout(function() {
        if (wcPhase === 'rolling' && currentGameMode === 'wordclash') {
          wcLockAndStartRound(roundNum, finalRule);
        }
      }, Math.max(80, remain));
      return;
    }

    var shown = displayPool[spinIdx % displayPool.length];
    if (shown && finalRule && shown.id === finalRule.id && displayPool.length > 1) {
      spinIdx++;
      shown = displayPool[spinIdx % displayPool.length];
    }
    spinIdx++;

    if (shown && titleEl && subEl) {
      titleEl.innerHTML = shown.titleHtml ? shown.titleHtml : wcFormatRuleTitleHtml(shown.title);
      titleEl.classList.toggle('has-visual-slots', !!shown.titleHtml);
      if (shown.subHtml) subEl.innerHTML = shown.subHtml; else subEl.textContent = shown.sub;
      titleEl.classList.remove('wc-roll-tick');
      void titleEl.offsetWidth;
      titleEl.classList.add('wc-roll-tick');
    }

    if (window.sounds && typeof window.sounds.playWordClashRouletteTick === 'function') {
      window.sounds.playWordClashRouletteTick(spinIdx);
    } else if (window.sounds && typeof window.sounds.playKey === 'function') {
      window.sounds.playKey();
    }

    var slowFactor = Math.min(1, spinTicks / 9);
    var nextDelay = Math.round(150 + slowFactor * 120);
    wcRouletteStepTimer = setTimeout(stepRoulette, nextDelay);
  }
  wcRouletteResumeFn = stepRoulette;
  stepRoulette();
}

var WC_MIN_PLAYERS_TO_START = 3;

function wcRefreshLobbySubText() {
  if (wcPhase !== 'lobby') return;
  var subEl = document.getElementById('wcRuleSub');
  if (!subEl) return;
  var lobbySec = Math.max(5, parseInt(wcSettings.lobbyDuration, 10) || 15);
  var kwPlain = wcFormatJoinKeywordsPlain();
  var joinedCnt = wcPlayers.filter(function(p) { return p.alive; }).length;
  var isDuoL = (typeof wcIsDuoActive === 'function') && wcIsDuoActive();
  var minReqL = isDuoL ? 4 : WC_MIN_PLAYERS_TO_START;
  if (isDuoL) {
    subEl.textContent = joinedCnt < minReqL
      ? ('Ketik ' + kwPlain + ' · Minimal ' + minReqL + ' pemain / 2 Duo (' + joinedCnt + '/' + minReqL + ')')
      : ('Ketik ' + kwPlain + ' · ' + joinedCnt + ' pemain siap · Pasangan diacak saat mulai!');
  } else if (wcSettings.joinMode === 'lobby') {
    subEl.textContent = joinedCnt < WC_MIN_PLAYERS_TO_START
      ? ('Ketik ' + kwPlain + ' di chat · Minimal ' + WC_MIN_PLAYERS_TO_START + ' pemain (' + joinedCnt + '/' + WC_MIN_PLAYERS_TO_START + ')')
      : ('Ketik ' + kwPlain + ' di chat · ' + joinedCnt + ' pemain siap, tunggu host Mulai Match');
  } else {
    subEl.textContent = joinedCnt < WC_MIN_PLAYERS_TO_START
      ? ('Ketik ' + kwPlain + ' di chat · Butuh minimal ' + WC_MIN_PLAYERS_TO_START + ' pemain (' + joinedCnt + '/' + WC_MIN_PLAYERS_TO_START + ')')
      : ('Ketik ' + kwPlain + ' di chat · ' + joinedCnt + ' pemain siap · Mulai otomatis saat timer selesai');
  }
}

function wcMaybeStartAutoLobbyCountdown() {
  // Refresh Lobby status subtitle whenever players join so viewers see live 1/3 -> 3/3 progress
  wcRefreshLobbySubText();
}

function wcStartLobbyPhase() {
  wcClearTimers();
  wcClearBotTimers();
  wcPhase = 'lobby';
  wcRoundNumber = 1;
  wcTimerStarted = false;
  wcTimeLeft = wcSettings.baseDuration;
  wcMaxTime = wcSettings.baseDuration;

  var lobbySec = Math.max(5, parseInt(wcSettings.lobbyDuration, 10) || 15);
  wcLobbyDurationMs = lobbySec * 1000;
  wcLobbyStartTs = (wcSettings.joinMode === 'auto' && !wcBotDemoActive) ? performance.now() : 0;
  wcLobbyAutoSec = (wcSettings.joinMode === 'auto' && !wcBotDemoActive) ? lobbySec : 0;

  wcSetRuleCardState('lobby');
  var tierEl = document.getElementById('wcTierTag');
  var scopeEl = document.getElementById('wcRuleScopeTag');
  var titleEl = document.getElementById('wcRuleTitle');
  var subEl = document.getElementById('wcRuleSub');
  var koOv = document.getElementById('wcKoOverlay');
  var timerEl = document.getElementById('wcTimerNum');
  var fuseEl = document.getElementById('wcFuseFill');
  var arenaBox = document.getElementById('wcArenaBox');
  var rollFill = document.getElementById('wcRollProgressFill');

  var isDuoStart = (typeof wcIsDuoActive === 'function') && wcIsDuoActive();
  if (tierEl) tierEl.innerHTML = isDuoStart
    ? '<i class="fa-solid fa-user-group"></i> LOBBY DUO BERPASANGAN'
    : '<i class="fa-solid fa-door-open"></i> LOBBY TERBUKA';
  if (scopeEl) {
    var initJoined = wcPlayers.filter(function(p) { return p.alive; }).length;
    scopeEl.textContent = (wcSettings.joinMode === 'auto')
      ? (initJoined < WC_MIN_PLAYERS_TO_START ? ('MIN ' + initJoined + '/' + WC_MIN_PLAYERS_TO_START + ' · ' + lobbySec + 's') : ('MULAI ' + lobbySec + 's'))
      : ('MAKS ' + wcSettings.maxPlayers + ' PEMAIN');
  }
  if (titleEl) {
    titleEl.innerHTML = wcFormatRuleTitleHtml('KETIK ' + wcFormatJoinKeywordsTitle() + ' UNTUK IKUT');
    titleEl.classList.remove('has-visual-slots');
  }
  if (subEl) {
    wcRefreshLobbySubText();
  }
  if (koOv) koOv.classList.remove('show');
  if (arenaBox) arenaBox.classList.remove('is-warning', 'is-lag', 'is-battle');
  if (rollFill) rollFill.style.width = '0%';
  if (timerEl) {
    timerEl.classList.remove('danger', 'lag');
    timerEl.innerHTML = (wcSettings.joinMode === 'auto')
      ? ('<i class="fa-solid fa-hourglass-half"></i> ' + lobbySec.toFixed(1) + 's')
      : '<i class="fa-solid fa-hourglass-start"></i> SIAP';
  }
  if (fuseEl) {
    fuseEl.classList.remove('danger', 'lag');
    fuseEl.style.width = '100%';
  }

  wcUpdateHud();
}

function wcShatterPlayer(loser) {
  if (!loser || !loser.alive) return;
  loser.shattered = true;
  loser.alive = false;
  loser.chatBubble = null;
  if (!wcKnockedOut.some(function(k) { return k.id === loser.id; })) {
    wcKnockedOut.push({
      id: loser.id,
      name: loser.name,
      color: loser.color,
      avatarUrl: loser.avatarUrl,
      round: wcRoundNumber
    });
    renderWordClashKoMarquee();
  }
  if (wcIsAquariumTheme()) {
    var aqTopStreak = (wcWinStreak.id && String(wcWinStreak.id) === String(loser.id)) ? (wcWinStreak.count || 0) : 0;
    var isBigFinisher = !!loser._aqFinisherBig;
    var koLabel = loser._aqFinisherTag || 'KO!';
    loser._aqFinisherBig = false;
    loser._aqFinisherTag = '';
    wcAqState.hitStop = Math.max(wcAqState.hitStop || 0, isBigFinisher ? 0.080 : 0.058);
    wcAqState.shake = Math.max(wcAqState.shake || 0, isBigFinisher ? 7.8 : 6.0);
    wcAqState.flashAlpha = Math.max(wcAqState.flashAlpha || 0, isBigFinisher ? 0.28 : 0.20);
    wcAqState.surfaceSlosh = Math.min(11, (wcAqState.surfaceSlosh || 0) + (isBigFinisher ? 8.5 : 5.2));
    wcAqSpawnSplash(loser.x, loser.y, isBigFinisher ? '#fbbf24' : '#fe2c55', isBigFinisher ? 22 : 16, true);
    wcAqSpawnScuffle(loser.x, loser.y, isBigFinisher ? '#fbbf24' : '#fe2c55', isBigFinisher);
    wcAqSpawnFloatTag(loser.x, loser.y - (loser.r || 14) - 8, koLabel, isBigFinisher ? '#d97706' : '#fe2c55', '#ffffff');
    wcAqSpawnKoGhost(loser, aqTopStreak);
    if (window.sounds && typeof window.sounds.playWordClashAquariumKo === 'function') {
      window.sounds.playWordClashAquariumKo();
    } else if (window.sounds && typeof window.sounds.playWordClashKo === 'function') {
      window.sounds.playWordClashKo();
    }
  } else {
    wcSpawnBurst(loser.x, loser.y, '#fe2c55', 18, 6.2);
    wcSpawnBurst(loser.x, loser.y, loser.color, 12, 4.8);
    wcShockwaves.push({ x: loser.x, y: loser.y, r: loser.r * 0.6, maxR: loser.r * 3.2, alpha: 0.92, color: '#fe2c55' });

    if (window.sounds && typeof window.sounds.playWordClashKo === 'function') {
      window.sounds.playWordClashKo();
    } else if (window.sounds && typeof window.sounds.playDelete === 'function') {
      window.sounds.playDelete();
    }
    // In Space Orbit / Classic Duo Twin Pod mode, shattering the Pod Leader shatters its partner in sync!
    if (typeof wcDuoUseClassicTwinPod === 'function' && wcDuoUseClassicTwinPod() && typeof wcDuoGetPartner === 'function') {
      var twinPartner = wcDuoGetPartner(loser);
      if (twinPartner && twinPartner.alive && !twinPartner.safe) {
        wcShatterPlayer(twinPartner);
      }
    }
  }
  var cont = document.getElementById('wordclashContainer');
  if (cont && !document.body.classList.contains('low-power-mode')) {
    cont.classList.remove('wc-shake');
    void cont.offsetWidth;
    cont.classList.add('wc-shake');
  }
  wcUpdateHud();
}

function wcStartLagGracePhase() {
  if (wcPhase !== 'playing') return;
  wcClearBotTimers();

  var alive = wcPlayers.filter(function(p) { return p.alive; });
  var allSafe = alive.length > 0 && alive.every(function(p) { return p.safe; });
  if (alive.length === 0 || allSafe || wcSettings.lagGraceEnabled === false) {
    wcStartBattlePhase();
    return;
  }

  wcPhase = 'lag_grace';
  wcLagStartTs = performance.now();
  wcLagDurationMs = 3000;
  wcLagLastTickSec = -1;

  wcSetRuleCardState('lag');
  var cardEl = document.getElementById('wcRuleCard');
  if (cardEl) {
    void cardEl.offsetWidth;
    cardEl.classList.add('wc-lock-flash');
  }
  var arenaBox = document.getElementById('wcArenaBox');
  if (arenaBox) {
    arenaBox.classList.remove('is-warning', 'is-battle');
    arenaBox.classList.add('is-lag');
  }

  var tierEl = document.getElementById('wcTierTag');
  var scopeEl = document.getElementById('wcRuleScopeTag');
  var subEl = document.getElementById('wcRuleSub');
  var timerEl = document.getElementById('wcTimerNum');
  var fuseEl = document.getElementById('wcFuseFill');

  if (tierEl) tierEl.textContent = 'WAKTU HABIS · JEDA LAG LIVE';
  if (scopeEl) scopeEl.textContent = 'LAG +3.0s';
  if (subEl) subEl.textContent = 'Jawaban telat dari chat live masih diterima (+3 detik)!';
  if (timerEl) {
    timerEl.classList.remove('danger');
    timerEl.classList.add('lag');
    timerEl.innerHTML = '<i class="fa-solid fa-hourglass-end"></i> +3.0s';
  }
  if (fuseEl) {
    fuseEl.classList.remove('danger');
    fuseEl.classList.add('lag');
    fuseEl.style.width = '100%';
  }

  if (window.sounds && typeof window.sounds.playFlip === 'function') {
    window.sounds.playFlip(0);
  }
  wcUpdateHud();
}

function wcFinishBattlePhase() {
  if (wcPhase !== 'clash') return;
  var arenaBox = document.getElementById('wcArenaBox');
  if (arenaBox) arenaBox.classList.remove('is-battle', 'is-warning', 'is-lag');

  // If battle was skipped early in Carrom 3D before Striker reached a Shielded Duo, still honor their Shield (>2 Duos)!
  if (typeof wcIsCarromTheme === 'function' && wcIsCarromTheme()
      && typeof wcIsDuoActive === 'function' && wcIsDuoActive()
      && typeof wcCrState !== 'undefined' && wcCrState && wcCrState.clashStartAlivePairs > 2
      && typeof wcDuoGetAlivePairs === 'function') {
    var crFinPairs = wcDuoGetAlivePairs();
    for (var cp = 0; cp < crFinPairs.length; cp++) {
      var cPr = crFinPairs[cp];
      if (!cPr || cPr.shield <= 0) continue;
      var cMems = wcDuoGetPairMembers(cPr);
      var anyUnsafeM = cMems.some(function(m) { return m && m.alive && !m.safe; });
      if (anyUnsafeM) {
        cPr.shield = 0;
        cPr.savedByShieldThisRound = true;
        for (var cm = 0; cm < cMems.length; cm++) {
          if (cMems[cm] && cMems[cm].alive) cMems[cm].safe = true;
        }
      }
    }
  }

  // Ensure every failed player is shattered before leaving Clash phase
  for (var i = 0; i < wcPlayers.length; i++) {
    if (wcPlayers[i].alive && !wcPlayers[i].safe) {
      wcShatterPlayer(wcPlayers[i]);
    }
  }

  var remaining = wcPlayers.filter(function(p) { return p.alive; });
  var isDuoFin = (typeof wcIsDuoActive === 'function') && wcIsDuoActive();
  var aliveDuoPairsFin = (isDuoFin && typeof wcDuoGetAlivePairs === 'function') ? wcDuoGetAlivePairs() : [];
  var winningDuoObj = (isDuoFin && aliveDuoPairsFin.length === 1) ? { __isDuoPair: true, pair: aliveDuoPairsFin[0] } : null;

  // Only show players who were ACTUALLY eliminated (!p.alive) in In Memoriam — exclude Duos saved by Shield bounce!
  var actualLosers = Array.isArray(wcClashLosersSnapshot)
    ? wcClashLosersSnapshot.filter(function(p) { return p && !p.alive; })
    : [];

  // Short Fuse Flow: ALWAYS show 3s Memorial (ko_overlay) first when KOs occurred — even before crowning Champion!
  if (actualLosers.length > 0) {
    var pendingChamp = winningDuoObj || ((remaining.length === 1) ? remaining[0] : null);
    wcShowKoOverlay(actualLosers, remaining.length, false, false, pendingChamp);
  } else if (winningDuoObj && typeof wcShowDuoChampionOverlay === 'function') {
    wcShowDuoChampionOverlay(winningDuoObj.pair);
  } else if (remaining.length === 1) {
    wcShowChampionOverlay(remaining[0]);
  } else if (remaining.length === 0) {
    if (typeof wcAqOnMatchCompleted === 'function') wcAqOnMatchCompleted(wcPlayers);
    resetWordClashArena();
  } else {
    wcShowKoOverlay([], remaining.length, false, false, null);
  }
}

function wcStartBattlePhase() {
  if (wcPhase !== 'playing' && wcPhase !== 'lag_grace') return;
  wcClearBotTimers();

  var arenaBox = document.getElementById('wcArenaBox');
  if (arenaBox) arenaBox.classList.remove('is-warning', 'is-lag');

  // Duo Mode: Perisai Kompak breaks to save 0/2 failed Duos before Clash begins (unless Final 2 Sudden Death!)
  if (typeof wcDuoApplyShieldSavesBeforeBattle === 'function') {
    wcDuoApplyShieldSavesBeforeBattle();
  }

  var alive = wcPlayers.filter(function(p) { return p.alive; });
  var safeOnes = alive.filter(function(p) { return p.safe; });
  var losers = alive.filter(function(p) { return !p.safe; });

  if (alive.length === 0) {
    wcStartLobbyPhase();
    return;
  }

  if (safeOnes.length === 0) {
    wcShowKoOverlay([], alive.length, true, false);
    return;
  }

  if (losers.length === 0) {
    wcShowKoOverlay([], alive.length, false, false);
    return;
  }

  // Enter Physical CLASH / BATTLE Session (100% collision-driven KO; Aquarium uses 3-stage 2-hit Betta Clash!)
  wcPhase = 'clash';
  wcClashStartTs = performance.now();
  var isAqClash = wcIsAquariumTheme();
  var isCrClash = (typeof wcIsCarromTheme === 'function') && wcIsCarromTheme();
  var targetRatio = losers.length / Math.max(1, safeOnes.length);
  wcClashDurationMs = isAqClash
    ? Math.min(6800, Math.max(4800, Math.round(4400 + targetRatio * 650)))
    : (isCrClash
      ? Math.min(5800, Math.max(3800, Math.round(3200 + losers.length * 260)))
      : Math.min(5500, Math.max(4000, Math.round(3600 + targetRatio * 550))));
  wcClashLosersSnapshot = losers.slice();
  wcClashLastSweepTs = 0;
  wcClashClearDoneTs = 0;
  if (isCrClash && typeof wcCarromInitClash === 'function') {
    wcCarromInitClash(losers);
  }

  // Failed targets drift/panic slowly so hunters visibly intercept & smash them cleanly
  for (var li = 0; li < losers.length; li++) {
    var l = losers[li];
    l.clashHitsLeft = isAqClash ? ((losers.length > 8 && li >= 6) ? 1 : 2) : 1;
    l.aqDazed = false;
    l.clashHitCooldown = 0;
    var randAng = Math.random() * Math.PI * 2;
    l.vx = Math.cos(randAng) * (isAqClash ? 1.5 : 2.1);
    l.vy = Math.sin(randAng) * (isAqClash ? 1.5 : 2.1);
  }

  // Safe hunters launch directly toward nearest failed players (spreading targets across hunters)
  for (var si = 0; si < safeOnes.length; si++) {
    var s = safeOnes[si];
    s.clashHitCooldown = 0;
    var nearest = losers[si % losers.length];
    var bestD = Infinity;
    for (var j = 0; j < losers.length; j++) {
      var d = Math.hypot(losers[j].x - s.x, losers[j].y - s.y);
      if (d < bestD) { bestD = d; nearest = losers[j]; }
    }
    if (nearest) {
      var dx = nearest.x - s.x;
      var dy = nearest.y - s.y;
      var len = Math.max(1, Math.hypot(dx, dy));
      if (isAqClash) {
        s.aqFacing = dx >= 0 ? 1 : -1;
        nearest.aqFacing = dx >= 0 ? -1 : 1;
        s.vx = (dx / len) * 1.4;
        s.vy = (dy / len) * 1.4;
      } else {
        s.vx = (dx / len) * 7.2;
        s.vy = (dy / len) * 7.2;
      }
    }
  }

  // Switch Rule Card & Timer UI into Crimson Clash Battle Session
  wcSetRuleCardState('clash');
  var cardEl = document.getElementById('wcRuleCard');
  if (cardEl) {
    void cardEl.offsetWidth;
    cardEl.classList.add('wc-lock-flash');
  }
  if (arenaBox) arenaBox.classList.add('is-battle');

  var tierEl = document.getElementById('wcTierTag');
  var scopeEl = document.getElementById('wcRuleScopeTag');
  var titleEl = document.getElementById('wcRuleTitle');
  var subEl = document.getElementById('wcRuleSub');
  var timerEl = document.getElementById('wcTimerNum');
  var fuseEl = document.getElementById('wcFuseFill');

  if (tierEl) tierEl.innerHTML = isAqClash
    ? ('<i class="fa-solid fa-fish-fins"></i> ADU CUPANG · RONDE ' + wcRoundNumber)
    : (isCrClash
      ? ('<i class="fa-solid fa-bullseye"></i> ADU KARAMBOL · RONDE ' + wcRoundNumber)
      : ('<i class="fa-solid fa-burst"></i> SESI BATTLE · RONDE ' + wcRoundNumber));
  var clashSecStr = (wcClashDurationMs / 1000).toFixed(1) + 's';
  if (scopeEl) scopeEl.textContent = (isAqClash ? 'ADU ' : (isCrClash ? 'SODOK ' : 'CLASH ')) + clashSecStr;
  if (titleEl) titleEl.textContent = isAqClash
    ? 'SEKAT DIBUKA! ADU CUPANG!'
    : (isCrClash ? 'STRIKER MELUNCUR! SODOK LUBANG!' : 'WAKTU HABIS! CLASH ARENA!');
  if (subEl) subEl.textContent = isAqClash
    ? (safeOnes.length + ' Cupang Aman menyerbu ' + losers.length + ' cupang belum jawab!')
    : (isCrClash
      ? ('Striker Emas menyodok ' + losers.length + ' keping bahaya ke lubang pojok!')
      : (safeOnes.length + ' Pemain Aman memburu ' + losers.length + ' pemain gagal!'));
  if (timerEl) {
    timerEl.classList.remove('lag');
    timerEl.classList.add('danger');
    timerEl.innerHTML = '<i class="fa-solid fa-fire-flame-curved"></i> ' + clashSecStr;
  }
  if (fuseEl) {
    fuseEl.classList.remove('lag');
    fuseEl.classList.add('danger');
    fuseEl.style.width = '100%';
  }

  if (wcIsAquariumTheme()) {
    wcAqSpawnDividerCurtain();
    wcAqState.banner = { text: 'ADU CUPANG!', age: 0, ttl: 0.95 };
    wcAqState.shake = Math.max(wcAqState.shake || 0, 4.0);
    if (window.sounds && typeof window.sounds.playWordClashAquariumDivider === 'function') {
      window.sounds.playWordClashAquariumDivider();
    } else if (window.sounds && typeof window.sounds.playWordClashBattleStart === 'function') {
      window.sounds.playWordClashBattleStart();
    }
  } else if (window.sounds && typeof window.sounds.playWordClashBattleStart === 'function') {
    window.sounds.playWordClashBattleStart();
  } else if (window.sounds && typeof window.sounds.playFlip === 'function') {
    window.sounds.playFlip(2);
  }

  wcUpdateHud();
}

function wcFormatMemorialFoot(secCeil) {
  var s = Math.max(1, secCeil);
  if (wcMemorialNextAction === 'champion') {
    return '<i class="fa-solid fa-crown" style="color:#fbbf24;margin-right:4px;"></i> Menobatkan juara dalam <strong style="color:#fbbf24;">' + s + 'd</strong>...';
  }
  if (wcMemorialNextAction === 'reset') {
    return '<i class="fa-solid fa-rotate" style="margin-right:4px;"></i> Membuka lobby baru dalam <strong>' + s + 'd</strong>...';
  }
  return '<i class="fa-solid fa-hourglass-half" style="margin-right:4px;"></i> Ronde ' + wcMemorialNextRound + ' dimulai dalam <strong>' + s + 'd</strong>...';
}

function wcAdvanceFromMemorial() {
  if (wcPhase !== 'ko_overlay') return;
  wcClearTimers();
  var ov = document.getElementById('wcKoOverlay');
  if (ov) ov.classList.remove('show');
  var action = wcMemorialNextAction;
  var champ = wcMemorialPendingChamp;
  var nextRnd = wcMemorialNextRound;
  wcMemorialPendingChamp = null;
  wcMemorialNextAction = 'next_round';

  if (action === 'champion' && champ) {
    if (champ.__isDuoPair && champ.pair && typeof wcShowDuoChampionOverlay === 'function') {
      wcShowDuoChampionOverlay(champ.pair);
    } else {
      wcShowChampionOverlay(champ);
    }
  } else if (action === 'reset') {
    if (typeof wcAqOnMatchCompleted === 'function') wcAqOnMatchCompleted(wcPlayers);
    resetWordClashArena();
  } else {
    wcSetupRound(nextRnd);
  }
}

function wcShowKoOverlay(losers, remainCount, isRevival, isNeedMorePlayers, pendingChamp) {
  wcClearTimers();
  wcPhase = 'ko_overlay';
  var koList = Array.isArray(losers) ? losers : [];
  wcMemorialStartTs = performance.now();
  wcMemorialPendingChamp = pendingChamp || null;
  wcMemorialNextRound = isNeedMorePlayers ? 1 : (wcRoundNumber + 1);
  wcMemorialNextAction = pendingChamp
    ? 'champion'
    : ((remainCount === 0 && !isNeedMorePlayers && !isRevival) ? 'reset' : 'next_round');
  wcMemorialDurationMs = koList.length > 0 ? 3000 : (isRevival ? 2400 : 1800);

  if (isRevival) {
    wcShockwaves.push({ x: WC_CX, y: WC_CY, r: 26, maxR: WC_ARENA_R, alpha: 0.9, color: '#fbbf24' });
  }

  var ov = document.getElementById('wcKoOverlay');
  if (ov) {
    var initSec = Math.ceil(wcMemorialDurationMs / 1000);
    if (isNeedMorePlayers) {
      ov.innerHTML = '<div class="wc-ko-title win"><i class="fa-solid fa-users"></i> BUTUH LAWAN!</div>'
        + '<div class="wc-ko-sub">Minimal ' + WC_MIN_PLAYERS_TO_START + ' pemain di arena untuk duel survival</div>'
        + '<div class="wc-ko-foot" id="wcMemorialFoot">' + wcFormatMemorialFoot(initSec) + '</div>';
    } else if (isRevival) {
      ov.innerHTML = '<div class="wc-ko-title win"><i class="fa-solid fa-rotate"></i> SEMUA GAGAL · REVIVAL!</div>'
        + '<div class="wc-ko-sub">Tidak ada yang gugur — semua pemain dapat nyawa ulang!</div>'
        + '<div class="wc-ko-foot" id="wcMemorialFoot">' + wcFormatMemorialFoot(initSec) + '</div>';
    } else if (koList.length === 0) {
      ov.innerHTML = '<div class="wc-ko-title win"><i class="fa-solid fa-shield-halved"></i> SEMUA SELAMAT!</div>'
        + '<div class="wc-ko-sub">' + remainCount + ' pemain lolos — sumbu makin pendek!</div>'
        + '<div class="wc-ko-foot" id="wcMemorialFoot">' + wcFormatMemorialFoot(initSec) + '</div>';
    } else {
      var cnt = koList.length;
      var arenaElKo = document.getElementById('wcArenaBox') || ov;
      var boxH = 290;
      if (arenaElKo && typeof arenaElKo.getBoundingClientRect === 'function') {
        var koRect = arenaElKo.getBoundingClientRect();
        if (koRect && koRect.height >= 120) boxH = Math.round(koRect.height);
      }
      var isShortBox = boxH < 275;
      var isVeryShortBox = boxH < 230;
      ov.classList.toggle('is-short', isShortBox);
      ov.classList.toggle('is-very-short', isVeryShortBox);

      // Available vertical budget strictly inside #wcKoOverlay (subtract title + sub + footer + padding)
      var chromeH = isVeryShortBox ? 72 : (isShortBox ? 80 : 94);
      var availH = Math.max(82, boxH - chromeH);

      var cols = 2;
      var rowH = 62;
      if (cnt === 1) {
        cols = 1; rowH = isShortBox ? 84 : 104;
      } else if (cnt <= 4) {
        if (!isShortBox || availH >= 132) { cols = 2; rowH = isShortBox ? 54 : 68; }
        else { cols = 4; rowH = 44; }
      } else if (cnt <= 6) {
        if (availH >= 114) { cols = 3; rowH = isShortBox ? 50 : 58; }
        else { cols = 4; rowH = 44; }
      } else if (cnt <= 9) {
        if (availH >= 176) { cols = 3; rowH = 56; }
        else if (availH >= 102) { cols = 5; rowH = isVeryShortBox ? 40 : 44; }
        else { cols = 5; rowH = 40; }
      } else {
        cols = 5;
        rowH = isVeryShortBox ? 40 : 44;
      }

      var maxRows = Math.max(1, Math.floor((availH + 4) / Math.max(36, rowH + 4)));
      var maxSlots = cols * maxRows;
      var showList = koList;
      var hiddenCount = 0;
      if (cnt > maxSlots) {
        var keep = Math.max(1, maxSlots - 1);
        showList = koList.slice(0, keep);
        hiddenCount = cnt - keep;
      }

      var colsCls = 'cols-' + cols;
      var itemsHtml = showList.map(function(l) {
        var avSrc = l.av ? l.av.src : wcMakeFallbackAvatarDataUri(l.name, l.color);
        return '<div class="wc-ko-card">'
          + '<div class="wc-ko-card-av-wrap">'
          + '<img src="' + avSrc + '" />'
          + '<span class="wc-ko-card-skull"><i class="fa-solid fa-skull"></i></span>'
          + '</div>'
          + '<span class="wc-ko-card-name">' + wcEscapeHtml(l.name) + '</span>'
          + '</div>';
      }).join('');
      if (hiddenCount > 0) {
        itemsHtml += '<div class="wc-ko-card is-more">'
          + '<span class="wc-ko-card-more-num">+' + hiddenCount + '</span>'
          + '<span class="wc-ko-card-more-lbl">Lainnya</span>'
          + '</div>';
      }

      ov.innerHTML = '<div class="wc-ko-title"><i class="fa-solid fa-skull"></i> IN MEMORIAM · R' + wcRoundNumber + '</div>'
        + '<div class="wc-ko-sub"><strong style="color:#4ade80;">' + remainCount + ' Bertahan</strong> · <strong style="color:#fda4af;">' + cnt + ' Gugur</strong></div>'
        + '<div class="wc-ko-grid ' + colsCls + '">' + itemsHtml + '</div>'
        + '<div class="wc-ko-foot" id="wcMemorialFoot">' + wcFormatMemorialFoot(initSec) + '</div>';
    }
    ov.classList.add('show');
  }

  wcUpdateHud();
  wcScheduleTimeout(function() {
    wcAdvanceFromMemorial();
  }, wcMemorialDurationMs);
}

function wcLaunchConfettiBurst(streakCount) {
  var cCanvas = document.getElementById('wcConfettiCanvas');
  if (!cCanvas) return;
  var ovEl = document.getElementById('wcChampOverlay') || document.getElementById('wordclashContainer');
  var isLowP = document.body.classList.contains('low-power-mode');
  var dpr = isLowP ? 1.5 : Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 2);
  var cssW = 360;
  var cssH = 520;
  if (ovEl && typeof ovEl.getBoundingClientRect === 'function') {
    var r = ovEl.getBoundingClientRect();
    if (r.width >= 120 && r.height >= 120) {
      cssW = Math.round(r.width);
      cssH = Math.round(r.height);
    }
  }
  cCanvas.width = Math.round(cssW * dpr);
  cCanvas.height = Math.round(cssH * dpr);
  var cCtx = cCanvas.getContext('2d');
  if (!cCtx) return;

  wcChampStreakCount = streakCount || 0;
  var colors = wcChampStreakCount >= 2
    ? wcGetStreakPalette(wcChampStreakCount).confetti
    : ['#facc15', '#fe2c55', '#22c55e', '#38bdf8', '#f59e0b', '#ffffff'];
  var wave1Count = isLowP ? 28 : 58;
  var wave2Count = isLowP ? 18 : 38;
  var moteCount = isLowP ? 10 : 22;

  wcConfettiPieces = [];
  function pushConfettiWave(cnt, fromCorners) {
    for (var i = 0; i < cnt; i++) {
      var fromLeft = (i % 2 === 0);
      var ox = fromCorners ? (fromLeft ? 22 : cssW - 22) : (cssW * 0.5 + (Math.random() - 0.5) * 90);
      var oy = fromCorners ? (cssH * 0.78) : (cssH * 0.34);
      var ang = fromCorners
        ? (fromLeft ? (-Math.PI * 0.34 + (Math.random() - 0.5) * 0.45) : (-Math.PI * 0.66 + (Math.random() - 0.5) * 0.45))
        : (-Math.PI * 0.5 + (Math.random() - 0.5) * 1.9);
      var spd = fromCorners ? (6.2 + Math.random() * 5.2) : (3.6 + Math.random() * 6.4);
      wcConfettiPieces.push({
        x: ox,
        y: oy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (fromCorners ? 1.4 : 2.0),
        w: 6 + Math.random() * 5,
        h: 3.5 + Math.random() * 4,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.24,
        spin: Math.random() * Math.PI * 2,
        vspin: 0.13 + Math.random() * 0.15,
        shape: i % 3,
        life: 1
      });
    }
  }

  // Wave 1 immediate burst + Wave 2 corner fountain at 1.8s so all 5s stay lively
  pushConfettiWave(wave1Count, false);
  var wave2Timer = setTimeout(function() {
    if (wcPhase === 'champion' && currentGameMode === 'wordclash') {
      pushConfettiWave(wave2Count, true);
    }
  }, 1800);
  wcTimers.push(wave2Timer);

  // Continuous rising ambient diamond motes (guarantees 60fps anti-static motion across all 5s)
  var motes = [];
  for (var mi = 0; mi < moteCount; mi++) {
    motes.push({
      x: Math.random() * cssW,
      y: Math.random() * (cssH * 0.88),
      vy: -(0.45 + Math.random() * 0.85),
      vx: (Math.random() - 0.5) * 0.32,
      size: 2 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2
    });
  }

  if (wcConfettiRafId) cancelAnimationFrame(wcConfettiRafId);
  function tickConfetti(nowTs) {
    var ts = nowTs || performance.now();
    if (typeof cCtx.setTransform === 'function') cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cCtx.clearRect(0, 0, cssW, cssH);

    var isSepiaTheme = document.body.classList.contains('theme-sepia');

    // 1. Rising ambient diamond motes (or aquarium rising oxygen bubbles!)
    var isAqChamp = wcIsAquariumTheme();
    for (var m = 0; m < motes.length; m++) {
      var mt = motes[m];
      mt.y += mt.vy;
      mt.x += mt.vx + Math.sin(mt.phase) * 0.22;
      mt.phase += 0.04;
      if (mt.y < -10) { mt.y = cssH * 0.88; mt.x = Math.random() * cssW; }
      var ma = 0.26 + 0.24 * Math.sin(mt.phase * 1.5);
      cCtx.save();
      if (isAqChamp) {
        var bRad = mt.size * 0.82;
        cCtx.globalAlpha = isSepiaTheme ? (ma * 1.15) : (ma * 0.85);
        cCtx.beginPath();
        cCtx.arc(mt.x, mt.y, bRad, 0, Math.PI * 2);
        cCtx.strokeStyle = isSepiaTheme ? '#ffffff' : '#bae6fd';
        cCtx.lineWidth = 1.1;
        cCtx.stroke();
        cCtx.beginPath();
        cCtx.arc(mt.x - bRad * 0.3, mt.y - bRad * 0.3, Math.max(0.55, bRad * 0.28), 0, Math.PI * 2);
        cCtx.fillStyle = '#ffffff';
        cCtx.fill();
      } else {
        cCtx.translate(mt.x, mt.y);
        cCtx.rotate(Math.PI * 0.25);
        cCtx.fillStyle = isSepiaTheme ? ('rgba(180, 83, 9, ' + ma.toFixed(2) + ')') : ('rgba(251, 191, 36, ' + ma.toFixed(2) + ')');
        cCtx.fillRect(-mt.size * 0.5, -mt.size * 0.5, mt.size, mt.size);
      }
      cCtx.restore();
    }

    // 2. Win-streak halo (or Aquarium Betta Champion Symmetrical Fins for 1x-5x+!)
    if (isAqChamp) {
      wcAqDrawChampBackdropFins(cCtx, cssW * 0.5, wcChampAvCenterY, 48, wcChampStreakCount, ts, isSepiaTheme, isLowP, wcChampAqPal);
    } else if (wcChampStreakCount >= 2) {
      wcDrawStreakFlameHalo(cCtx, cssW * 0.5, wcChampAvCenterY, 52, wcChampStreakCount, ts, 1.5, isLowP, isSepiaTheme, true, true);
    }

    // 3. 3D tumbling multi-shape confetti pieces
    for (var i = 0; i < wcConfettiPieces.length; i++) {
      var p = wcConfettiPieces[i];
      if (p.y > cssH + 20 || p.life <= 0.02) continue;
      p.vy += 0.16;
      p.vx *= 0.992;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      p.spin += p.vspin;
      if (p.y > cssH * 0.78) p.life *= 0.95;

      cCtx.save();
      cCtx.globalAlpha = Math.max(0, p.life);
      cCtx.translate(p.x, p.y);
      cCtx.rotate(p.rot);
      cCtx.scale(1, Math.cos(p.spin));
      cCtx.fillStyle = p.color;
      if (p.shape === 0) {
        cCtx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
      } else if (p.shape === 1) {
        cCtx.beginPath();
        cCtx.moveTo(0, -p.w * 0.5);
        cCtx.lineTo(p.w * 0.5, p.w * 0.5);
        cCtx.lineTo(-p.w * 0.5, p.w * 0.5);
        cCtx.closePath();
        cCtx.fill();
      } else {
        cCtx.beginPath();
        cCtx.arc(0, 0, p.h * 0.65, 0, Math.PI * 2);
        cCtx.fill();
      }
      cCtx.restore();
    }
    if (wcPhase === 'champion' && currentGameMode === 'wordclash') {
      wcConfettiRafId = requestAnimationFrame(tickConfetti);
    } else {
      wcConfettiRafId = null;
    }
  }
  wcConfettiRafId = requestAnimationFrame(tickConfetti);
}

function wcBuildChampWordHtml(rawWord) {
  var cleanWord = String(rawWord || 'SURVIVOR').toUpperCase().trim() || 'SURVIVOR';
  if (cleanWord.length <= 11) {
    var isCompact = cleanWord.length >= 9;
    var tileCls = isCompact ? 'wc-mini-tile compact' : 'wc-mini-tile';
    var tiles = '';
    for (var wi = 0; wi < cleanWord.length; wi++) {
      tiles += '<span class="' + tileCls + '" style="--ti:' + wi + ';">' + wcEscapeHtml(cleanWord[wi]) + '</span>';
    }
    return '<div class="wc-word-tiles">' + tiles + '</div>';
  }
  var fs = cleanWord.length >= 22 ? 12.5 : (cleanWord.length >= 18 ? 14 : (cleanWord.length >= 15 ? 15.5 : 17));
  return '<div class="wc-word-tiles"><div class="wc-word-long-pill" style="font-size:' + fs + 'px;">' + wcEscapeHtml(cleanWord) + '</div></div>';
}

var _wcTopOverlayMatchCounter = 0;
window.resetWcTopOverlayCounter = function() {
  _wcTopOverlayMatchCounter = 0;
};

function wcGetRankedHofList() {
  if (!Array.isArray(wcHofWins) || wcHofWins.length === 0) return [];
  var sorted = wcHofWins.slice().sort(function(a, b) { return (b.wins || 0) - (a.wins || 0); });
  return sorted.map(function(h, idx) {
    var hasHttpAv = h.avatarUrl && /^https?:\/\//i.test(h.avatarUrl);
    return {
      rank: idx + 1,
      id: String(h.id || ''),
      username: h.name || 'Juara',
      pts: h.wins || 0,
      avatar: hasHttpAv ? h.avatarUrl : '',
      fallbackAvatarUri: hasHttpAv ? '' : wcMakeFallbackAvatarDataUri(h.name || 'J', h.color || '#d97706')
    };
  });
}

function wcRenderChampTopHofList(hofList, champSnap, pageNum) {
  var listEl = document.getElementById('wcChampTopList');
  var headEl = document.getElementById('wcChampTopHeading');
  var pageEl = document.getElementById('wcChampTopPageBadge');
  var pillEl = document.getElementById('wcChampTopWinnerPill');
  if (!listEl || typeof buildTopRankedListMarkup !== 'function') return { ok: false, hasPage2: false };

  var limit = (typeof topRankListLimit === 'number' && topRankListLimit === 20) ? 20 : 10;
  var layout = (typeof top20Layout === 'string' && top20Layout === '2page') ? '2page' : '2col';
  var page = (pageNum === 2) ? 2 : 1;

  if (headEl) headEl.textContent = 'TOP ' + limit + ' HOF WORD CLASH';
  if (pillEl) {
    if (champSnap && champSnap.username) {
      pillEl.textContent = '@' + String(champSnap.username).replace(/^@+/, '') + ' +1W';
      pillEl.style.display = 'inline-flex';
    } else {
      pillEl.style.display = 'none';
    }
  }

  var built = buildTopRankedListMarkup(hofList, {
    limit: limit,
    layout: layout,
    page: page,
    winnerUsername: champSnap ? champSnap.username : '',
    winnerSnap: champSnap,
    scoreSuffix: 'W',
    ptsElId: 'wcChampTopWinnerPts'
  });

  if (pageEl) {
    if (limit === 20 && layout === '2page' && built.hasPage2) {
      pageEl.textContent = page === 2 ? 'HAL 2/2 (11–20)' : 'HAL 1/2 (1–10)';
      pageEl.style.display = 'inline-flex';
    } else {
      pageEl.style.display = 'none';
    }
  }

  listEl.classList.toggle('is-two-col', built.isTwoCol);
  listEl.innerHTML = built.html;
  return { ok: hofList.length > 0, hasPage2: built.hasPage2 };
}

function wcShowChampionOverlay(champ) {
  wcClearTimers();
  wcClearBotTimers();
  wcPhase = 'champion';
  if (typeof wcAqOnMatchCompleted === 'function') wcAqOnMatchCompleted(wcPlayers);

  var beforeHof = wcGetRankedHofList();
  var prevHofHit = beforeHof.find(function(h) { return h.id === String(champ.id || '') || h.username.toLowerCase() === String(champ.name || '').toLowerCase(); });
  var prevHofRank = prevHofHit ? prevHofHit.rank : null;

  var totalWins = wcRecordHofWin(champ);
  var afterHof = wcGetRankedHofList();
  var afterHofHit = afterHof.find(function(h) { return h.id === String(champ.id || '') || h.username.toLowerCase() === String(champ.name || '').toLowerCase(); });
  var newHofRank = afterHofHit ? afterHofHit.rank : 1;
  var champSnap = {
    username: champ.name || 'Juara',
    earnedPts: 1,
    prevPts: Math.max(0, totalWins - 1),
    newPts: totalWins,
    prevRank: prevHofRank,
    newRank: newHofRank
  };

  var streakInfo = wcRecordMatchWinStreak(champ);
  var champStreak = streakInfo.streak || 1;
  var brokenInfo = streakInfo.broken;
  var lastWord = champ.word || 'SURVIVOR';
  var koOv = document.getElementById('wcKoOverlay');
  if (koOv) koOv.classList.remove('show');

  if (window.sounds && typeof window.sounds.playWin === 'function') {
    window.sounds.playWin();
  }

  // Cek apakah Overlay Top 10 / Top 20 HOF aktif untuk match ini
  var modePref = (typeof topRankDisplayMode === 'string') ? topRankDisplayMode : 'top3';
  var overlayOn = (modePref === 'top10_overlay' || modePref === 'both');
  var parsedInt = parseInt(typeof top10EveryNRounds !== 'undefined' ? top10EveryNRounds : 1, 10);
  var intervalN = (Number.isFinite(parsedInt) && parsedInt >= 1) ? parsedInt : 1;
  var shouldShowTopHof = false;
  if (overlayOn) {
    _wcTopOverlayMatchCounter++;
    if (_wcTopOverlayMatchCounter % intervalN === 0 && afterHof.length > 0) {
      shouldShowTopHof = true;
    }
  }
  var useWcTwoPage = shouldShowTopHof
    && (typeof topRankListLimit === 'number' && topRankListLimit === 20)
    && (typeof top20Layout === 'string' && top20Layout === '2page')
    && afterHof.length > 10;

  var ov = document.getElementById('wcChampOverlay');
  var card = document.getElementById('wcChampCard');
  var secLeft = useWcTwoPage ? 14 : (shouldShowTopHof ? 10 : 5);
  var nextLabel = !wcBotDemoActive ? 'Masuk ke Lobby dalam' : 'Match baru dimulai dalam';

  if (ov && card) {
    card.classList.remove('is-showing-top');
    var isAqOv = wcIsAquariumTheme();
    var aqTier = isAqOv ? wcAqGetTier(champStreak) : 1;
    var aqTierMeta = isAqOv ? WC_AQ_TIER_META[aqTier] : null;
    var champAqPal = isAqOv ? wcAqGetBettaPalette(champ, champStreak) : null;
    wcChampAqPal = champAqPal;
    ov.classList.toggle('is-aquarium-champ', isAqOv);

    var avSrc = (champ.avatarUrl && /^(?:https?:\/\/|\/?assets\/|data:image\/)/i.test(champ.avatarUrl))
      ? champ.avatarUrl
      : wcMakeFallbackAvatarDataUri(champ.name, champ.color);

    if (ov.style && typeof ov.style.setProperty === 'function') {
      if (isAqOv && aqTierMeta) {
        var useStrainAccent = !!(champAqPal && (aqTier === 0 || champAqPal.isCustom));
        ov.style.setProperty('--wc-ray-color', useStrainAccent ? (champAqPal.champRay || aqTierMeta.ray) : aqTierMeta.ray);
        ov.style.setProperty('--wc-ring-color', useStrainAccent ? (champAqPal.ring || aqTierMeta.ring) : aqTierMeta.ring);
        ov.style.setProperty('--wc-av-border', useStrainAccent ? (champAqPal.border || aqTierMeta.border) : aqTierMeta.border);
      } else if (champStreak >= 2) {
        var sPal = wcGetStreakPalette(champStreak);
        ov.style.setProperty('--wc-ray-color', sPal.rayColor);
        ov.style.setProperty('--wc-ring-color', sPal.ringColor);
        ov.style.setProperty('--wc-av-border', sPal.avBorder);
      } else {
        ov.style.setProperty('--wc-ray-color', 'rgba(245, 158, 11, 0.16)');
        ov.style.setProperty('--wc-ring-color', '#f59e0b');
        ov.style.setProperty('--wc-av-border', '#f59e0b');
      }
    }

    var streakCls = champStreak >= 5 ? 's5' : (champStreak >= 3 ? 's3' : 's2');
    var streakPillHtml = champStreak >= 2
      ? '<div class="wc-champ-streak-pill ' + streakCls + '"><i class="fa-solid fa-fire"></i> ' + champStreak + '× STREAK</div>'
      : '';
    var rankPillHtml = '<div class="wc-champ-rank-pill"><i class="fa-solid fa-ranking-star"></i> #' + newHofRank + ' HOF</div>';
    var breakerHtml = brokenInfo
      ? '<div class="wc-champ-breaker-pill"><i class="fa-solid fa-bolt"></i> Mematahkan ' + brokenInfo.count + '× Streak <strong>' + wcEscapeHtml(brokenInfo.name) + '</strong>!</div>'
      : '';
    var eyebrowText = (isAqOv && aqTierMeta) ? aqTierMeta.eyebrow : 'LAST SURVIVOR';
    var aqRankTitle = '';
    if (aqTierMeta) {
      if (champAqPal && champAqPal.isCustom && (champAqPal.baseColorName || champAqPal.name)) {
        var customColorTag = (aqTier >= 1 ? (champAqPal.baseColorName || champAqPal.name) : champAqPal.name).toUpperCase();
        aqRankTitle = aqTierMeta.title + ' · ' + customColorTag;
      } else if (aqTier === 1 && champAqPal && champAqPal.name) {
        aqRankTitle = aqTierMeta.title + ' · ' + champAqPal.name.toUpperCase();
      } else {
        aqRankTitle = aqTierMeta.title;
      }
    }
    var subRankHtml = (isAqOv && aqRankTitle)
      ? '<div class="wc-champ-sub-rank">' + wcEscapeHtml(aqRankTitle) + '</div>'
      : '';
    var dotsHtml = shouldShowTopHof
      ? '<div class="win-phase-dots" id="wcChampPhaseDots"><span class="win-phase-dot active" id="wcChampDot1"></span><span class="win-phase-dot" id="wcChampDot2"></span>'
        + (useWcTwoPage ? '<span class="win-phase-dot" id="wcChampDot3"></span>' : '') + '</div>'
      : '';

    card.innerHTML = dotsHtml
      + '<div class="win-phase-stage">'
      + '<div id="wcChampPhaseWinner" class="win-phase-panel win-phase-active">'
      + '<div class="wc-champ-eyebrow"><i class="fa-solid fa-crown"></i> ' + eyebrowText + '</div>'
      + '<div class="wc-champ-av-stage" id="wcChampAvStage">'
      + '<div class="wc-champ-rays"></div>'
      + '<span class="wc-champ-ring-ripple"></span>'
      + '<span class="wc-champ-ring-ripple r2"></span>'
      + '<img class="wc-champ-av-img" src="' + avSrc + '" onerror="this.src=\'' + wcMakeFallbackAvatarDataUri(champ.name, champ.color) + '\'" />'
      + '<i class="fa-solid fa-crown wc-champ-crown"></i>'
      + '</div>'
      + '<div class="wc-champ-name">' + wcEscapeHtml(champ.name) + '</div>'
      + subRankHtml
      + '<div class="wc-champ-pills-row">'
      + rankPillHtml
      + '<div class="wc-champ-win-pill"><i class="fa-solid fa-trophy"></i> ' + totalWins + ' Win</div>'
      + streakPillHtml
      + '</div>'
      + breakerHtml
      + '<div class="wc-champ-word-box"><div class="wc-champ-word-label">Kata Penentu Terakhir</div>' + wcBuildChampWordHtml(lastWord) + '</div>'
      + '</div>'
      + '<div id="wcChampPhaseTop" class="win-phase-panel win-phase-hidden wc-champ-top-wrap" aria-hidden="true">'
      + '<div class="win-top10-header">'
      + '<div class="win-top10-title"><span class="win-top10-icon"><i class="fa-solid fa-crown"></i></span><span id="wcChampTopHeading">TOP 10 HOF WORD CLASH</span></div>'
      + '<div class="win-top10-header-right"><span class="win-top10-page-badge" id="wcChampTopPageBadge" style="display:none;"></span><span class="win-top10-winner-pill" id="wcChampTopWinnerPill" style="display:none;"></span></div>'
      + '</div>'
      + '<div id="wcChampTopList" class="win-top10-list"></div>'
      + '</div>'
      + '</div>'
      + '<div class="wc-champ-countdown" id="wcChampAutoCountdown"><i class="fa-solid fa-hourglass-half" style="color:#f59e0b;"></i><span>' + nextLabel + '</span><span class="wc-cd-num" id="wcChampCdNum">' + secLeft + 'd</span></div>'
      + '<div class="wc-champ-life"><div class="wc-champ-life-fill" id="wcChampLifeFill" style="animation-duration:' + secLeft + 's;"></div></div>';

    ov.classList.remove('show');
    void ov.offsetWidth;
    ov.classList.add('show');

    // Measure champion avatar vertical center ONCE (zero per-frame layout reflow!)
    var avStageEl = document.getElementById('wcChampAvStage');
    if (avStageEl && typeof avStageEl.getBoundingClientRect === 'function' && typeof ov.getBoundingClientRect === 'function') {
      var ovR = ov.getBoundingClientRect();
      var avR = avStageEl.getBoundingClientRect();
      if (avR.height > 10 && ovR.height > 10) {
        wcChampAvCenterY = (avR.top - ovR.top) + avR.height * 0.5;
      }
    }
    wcLaunchConfettiBurst(champStreak);

    if (shouldShowTopHof) {
      wcScheduleTimeout(function() {
        if (wcPhase !== 'champion' || currentGameMode !== 'wordclash') return;
        var pWin = document.getElementById('wcChampPhaseWinner');
        var pTop = document.getElementById('wcChampPhaseTop');
        var d1 = document.getElementById('wcChampDot1');
        var d2 = document.getElementById('wcChampDot2');
        var d3 = document.getElementById('wcChampDot3');
        var r1 = wcRenderChampTopHofList(afterHof, champSnap, 1);
        if (r1 && r1.ok) {
          card.classList.add('is-showing-top');
          if (pWin) { pWin.classList.remove('win-phase-active'); pWin.classList.add('win-phase-hidden'); }
          if (pTop) { pTop.classList.remove('win-phase-hidden'); pTop.classList.add('win-phase-active'); pTop.setAttribute('aria-hidden', 'false'); }
          if (d1) d1.classList.remove('active');
          if (d2) d2.classList.add('active');
          if (d3) d3.classList.remove('active');
          if (useWcTwoPage && r1.hasPage2) {
            wcScheduleTimeout(function() {
              if (wcPhase !== 'champion' || currentGameMode !== 'wordclash') return;
              wcRenderChampTopHofList(afterHof, champSnap, 2);
              if (d2) d2.classList.remove('active');
              if (d3) d3.classList.add('active');
            }, 4200);
          }
        }
      }, 4200);
    }
  }
  wcUpdateHud();

  wcNextMatchInterval = setInterval(function() {
    if (wcPaused) return;
    secLeft -= 1;
    var numEl = document.getElementById('wcChampCdNum');
    if (secLeft <= 0) {
      clearInterval(wcNextMatchInterval);
      wcNextMatchInterval = null;
      if (wcPhase === 'champion' && currentGameMode === 'wordclash') {
        resetWordClashArena();
      }
    } else if (numEl) {
      numEl.textContent = secLeft + 'd';
      numEl.classList.remove('tick');
      void numEl.offsetWidth;
      numEl.classList.add('tick');
    }
  }, 1000);
}

// Host Preview for Word Clash Champion -> Top 10/20 HOF Overlay (non-destructive)
window.previewWordClashTopOverlay = function() {
  var ov = document.getElementById('wcChampOverlay');
  var card = document.getElementById('wcChampCard');
  if (!ov || !card) return;

  var limit = (typeof topRankListLimit === 'number' && topRankListLimit === 20) ? 20 : 10;
  var layout = (typeof top20Layout === 'string' && top20Layout === '2page') ? '2page' : '2col';
  var demoHofNames = [
    ['arumi_id', 9], ['zai.imah', 7], ['executor', 5], ['bima_k', 5], ['nadia99', 4],
    ['fajar.s', 4], ['dinda_w', 3], ['rizky_pro', 3], ['salsa_m', 3], ['galih_x', 2],
    ['syazana_id', 2], ['ethan_live', 2], ['klara.putri', 2], ['vino_ganteng', 1], ['mira.kecil', 1],
    ['rehan_07', 1], ['tania_cute', 1], ['ilham_sby', 1], ['putra_jkt', 1], ['nabila_zz', 1]
  ];
  var hofList = wcGetRankedHofList();
  if (hofList.length === 0) {
    hofList = demoHofNames.slice(0, limit).map(function(row, idx) {
      return {
        rank: idx + 1, id: 'demo_' + idx, username: row[0], pts: row[1], avatar: '',
        fallbackAvatarUri: wcMakeFallbackAvatarDataUri(row[0], WC_AVATAR_COLORS[idx % WC_AVATAR_COLORS.length])
      };
    });
  } else if (limit === 20 && hofList.length < 15) {
    var used = new Set(hofList.map(function(h) { return h.username.toLowerCase(); }));
    var padded = hofList.slice();
    for (var di = 0; di < demoHofNames.length && padded.length < 20; di++) {
      if (used.has(demoHofNames[di][0])) continue;
      padded.push({
        rank: padded.length + 1, id: 'demo_' + di, username: demoHofNames[di][0], pts: 1, avatar: '',
        fallbackAvatarUri: wcMakeFallbackAvatarDataUri(demoHofNames[di][0], WC_AVATAR_COLORS[di % WC_AVATAR_COLORS.length])
      });
    }
    hofList = padded;
  }

  var pick = hofList[Math.min(2, hofList.length - 1)];
  var snap = { username: pick.username, earnedPts: 1, prevPts: Math.max(0, pick.pts - 1), newPts: pick.pts, prevRank: Math.min(hofList.length, pick.rank + 2), newRank: pick.rank };
  var useTwoPage = (limit === 20 && layout === '2page' && hofList.length > 10);
  var totalSec = useTwoPage ? 14 : 10;

  var previewTimers = [];
  var closePreview = function() {
    for (var ti = 0; ti < previewTimers.length; ti++) clearTimeout(previewTimers[ti]);
    previewTimers = [];
    ov.removeEventListener('click', closePreview);
    ov.classList.remove('show');
    card.classList.remove('is-showing-top');
  };

  card.classList.remove('is-showing-top');
  card.innerHTML = '<div class="win-phase-dots"><span class="win-phase-dot active" id="wcChampDot1"></span><span class="win-phase-dot" id="wcChampDot2"></span>'
    + (useTwoPage ? '<span class="win-phase-dot" id="wcChampDot3"></span>' : '') + '</div>'
    + '<div class="win-phase-stage">'
    + '<div id="wcChampPhaseWinner" class="win-phase-panel win-phase-active">'
    + '<div class="wc-champ-eyebrow"><i class="fa-solid fa-crown"></i> PREVIEW JUARA WORD CLASH</div>'
    + '<div class="wc-champ-av-stage"><img class="wc-champ-av-img" src="' + (pick.avatar || pick.fallbackAvatarUri) + '" /><i class="fa-solid fa-crown wc-champ-crown"></i></div>'
    + '<div class="wc-champ-name">' + wcEscapeHtml(pick.username) + '</div>'
    + '<div class="wc-champ-pills-row"><div class="wc-champ-rank-pill"><i class="fa-solid fa-ranking-star"></i> #' + snap.newRank + ' HOF</div><div class="wc-champ-win-pill"><i class="fa-solid fa-trophy"></i> ' + snap.newPts + ' Win</div></div>'
    + '<div class="wc-champ-word-box"><div class="wc-champ-word-label">Kata Penentu Terakhir</div>' + wcBuildChampWordHtml('MERPATI') + '</div>'
    + '</div>'
    + '<div id="wcChampPhaseTop" class="win-phase-panel win-phase-hidden wc-champ-top-wrap" aria-hidden="true">'
    + '<div class="win-top10-header"><div class="win-top10-title"><span class="win-top10-icon"><i class="fa-solid fa-crown"></i></span><span id="wcChampTopHeading">TOP ' + limit + ' HOF WORD CLASH</span></div>'
    + '<div class="win-top10-header-right"><span class="win-top10-page-badge" id="wcChampTopPageBadge" style="display:none;"></span><span class="win-top10-winner-pill" id="wcChampTopWinnerPill" style="display:none;"></span></div></div>'
    + '<div id="wcChampTopList" class="win-top10-list"></div>'
    + '</div></div>'
    + '<div class="wc-champ-countdown"><i class="fa-solid fa-hand-pointer" style="color:#f59e0b;"></i><span>Mode Preview — klik untuk tutup</span></div>'
    + '<div class="wc-champ-life"><div class="wc-champ-life-fill" style="animation-duration:' + totalSec + 's;"></div></div>';

  ov.classList.remove('show');
  void ov.offsetWidth;
  ov.classList.add('show');

  previewTimers.push(setTimeout(function() {
    ov.addEventListener('click', closePreview);
  }, 250));
  previewTimers.push(setTimeout(function() {
    var pWin = document.getElementById('wcChampPhaseWinner');
    var pTop = document.getElementById('wcChampPhaseTop');
    var d1 = document.getElementById('wcChampDot1');
    var d2 = document.getElementById('wcChampDot2');
    var d3 = document.getElementById('wcChampDot3');
    var r1 = wcRenderChampTopHofList(hofList, snap, 1);
    if (r1 && r1.ok) {
      card.classList.add('is-showing-top');
      if (pWin) { pWin.classList.remove('win-phase-active'); pWin.classList.add('win-phase-hidden'); }
      if (pTop) { pTop.classList.remove('win-phase-hidden'); pTop.classList.add('win-phase-active'); pTop.setAttribute('aria-hidden', 'false'); }
      if (d1) d1.classList.remove('active');
      if (d2) d2.classList.add('active');
      if (useTwoPage && r1.hasPage2) {
        previewTimers.push(setTimeout(function() {
          wcRenderChampTopHofList(hofList, snap, 2);
          if (d2) d2.classList.remove('active');
          if (d3) d3.classList.add('active');
        }, 4200));
      }
    }
  }, 3800));
  previewTimers.push(setTimeout(closePreview, totalSec * 1000));
};

