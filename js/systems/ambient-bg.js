// ═══════════════════════════════════════════════════════════════════
//  AMBIENT BACKGROUND CANVAS ENGINE (v2 Relaxing + 5 Classic • 30 FPS)
// ═══════════════════════════════════════════════════════════════════
var AMBIENT_BG_V2_SCENES = ['misty_peaks', 'komorebi', 'moonlit_lake', 'hearth_rain'];
var AMBIENT_BG_MODES = [
  'off',
  'misty_peaks', 'komorebi', 'moonlit_lake', 'hearth_rain',
  'rain', 'letters', 'motes', 'waves', 'snow'
];
var ambientBgStyle = localStorage.getItem('wordle_ambientBgStyle') || 'off';
if (!AMBIENT_BG_MODES.includes(ambientBgStyle)) ambientBgStyle = 'off';
var isAmbientBgJuicyEnabled = localStorage.getItem('wordle_ambientBgJuicy') !== 'false';

var _ambientRafId = null;
var _ambientItems = [];
var _ambientRipples = [];
var _ambientMotes = [];
var _ambientGlassDrops = [];
var _ambientTick = 0;
var _ambientLastFrame = 0;
var _ambientFrameCounter = 0;
var _ambientCachedBoardRect = null;

// Ultra-smooth critically-damped atmospheric juicy state (never replaces board animations)
var _ambientJuicy = {
  warmSwell: 0,
  warmTarget: 0,
  breeze: 0,
  breezeTarget: 0,
  waterWave: 0,
  lastPulseAt: 0,
  lastTapAt: 0
};

function getAmbientPalette() {
  const th = (typeof currentVisualTheme !== 'undefined' && currentVisualTheme) ? currentVisualTheme : 'dark';
  const map = {
    dark:     { particle: '226,232,240', accent: '245,158,11' },
    espresso: { particle: '235,205,170', accent: '217,152,48' },
    forest:   { particle: '180,224,200', accent: '52,211,153' },
    nord:     { particle: '205,220,240', accent: '136,192,208' },
    sepia:    { particle: '45,32,20',    accent: '124,46,20' },
    sage:     { particle: '24,46,30',    accent: '36,104,59' }
  };
  return map[th] || map.dark;
}

function getAmbientSceneTheme() {
  const th = (typeof currentVisualTheme !== 'undefined' && currentVisualTheme) ? currentVisualTheme : 'dark';
  const map = {
    dark: {
      skyTop: '#0e131b', skyMid: '#182230', skyBot: '#121820',
      warm: [232, 178, 108], mist: [194, 210, 224],
      hills: ['#1b2534', '#16202c', '#111923', '#0c121a'],
      waterTop: '#131c28', waterBot: '#0b1017',
      hearth: [224, 134, 62], canopy: [10, 15, 20]
    },
    espresso: {
      skyTop: '#17100c', skyMid: '#2a1d15', skyBot: '#1c130d',
      warm: [236, 176, 96], mist: [226, 200, 174],
      hills: ['#2f2118', '#261a13', '#1e140f', '#150e0a'],
      waterTop: '#211610', waterBot: '#140d09',
      hearth: [232, 140, 58], canopy: [20, 13, 9]
    },
    forest: {
      skyTop: '#0d1915', skyMid: '#182e26', skyBot: '#10201a',
      warm: [198, 222, 168], mist: [182, 218, 198],
      hills: ['#1d352c', '#162b23', '#11221b', '#0b1813'],
      waterTop: '#13261f', waterBot: '#0a1612',
      hearth: [218, 156, 78], canopy: [9, 20, 15]
    },
    nord: {
      skyTop: '#171e2b', skyMid: '#253144', skyBot: '#1a2230',
      warm: [164, 204, 218], mist: [204, 218, 234],
      hills: ['#2a374c', '#222d40', '#1b2434', '#141b28'],
      waterTop: '#1c2636', waterBot: '#121824',
      hearth: [216, 154, 102], canopy: [18, 24, 34]
    },
    sepia: {
      skyTop: '#d7cab5', skyMid: '#e6dbc9', skyBot: '#cfc0a8',
      warm: [194, 136, 62], mist: [248, 242, 230],
      hills: ['#c5b49b', '#b5a288', '#a38f74', '#8f7b61'],
      waterTop: '#c9b9a0', waterBot: '#b2a086',
      hearth: [196, 122, 52], canopy: [92, 74, 54]
    },
    sage: {
      skyTop: '#c2d0c2', skyMid: '#d5e0d4', skyBot: '#b8c8b9',
      warm: [130, 168, 124], mist: [240, 246, 239],
      hills: ['#aebfae', '#9bb09c', '#889e89', '#758b77'],
      waterTop: '#b4c4b5', waterBot: '#9ab09c',
      hearth: [186, 134, 68], canopy: [54, 78, 58]
    }
  };
  return map[th] || map.dark;
}

function drawAmbientPillRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

window.pulseAmbientBg = function(kind) {
  if (!isAmbientBgJuicyEnabled || ambientBgStyle === 'off') return;
  if (isLowPowerMode || (typeof isGameAnimationsEnabled !== 'undefined' && !isGameAnimationsEnabled)) return;
  if (document.body && document.body.classList.contains('obs-transparent')) return;

  const now = performance.now();
  if (kind === 'tap') {
    if (now - _ambientJuicy.lastTapAt < 900) return;
    _ambientJuicy.lastTapAt = now;
    _ambientJuicy.warmTarget = Math.min(0.85, _ambientJuicy.warmTarget + 0.25);
    _ambientJuicy.breezeTarget = Math.min(0.85, _ambientJuicy.breezeTarget + 0.22);
    _ambientJuicy.waterWave = Math.min(0.85, _ambientJuicy.waterWave + 0.3);
    return;
  }

  // Flood protection: coalesce rapid guesses/chimes so high-traffic chat stays calm
  if (kind !== 'win' && (now - _ambientJuicy.lastPulseAt < 240)) return;
  _ambientJuicy.lastPulseAt = now;

  if (kind === 'guess') {
    _ambientJuicy.warmTarget = Math.min(1.0, _ambientJuicy.warmTarget + 0.35);
    _ambientJuicy.breezeTarget = Math.min(1.0, _ambientJuicy.breezeTarget + 0.35);
    _ambientJuicy.waterWave = Math.min(1.0, _ambientJuicy.waterWave + 0.45);
  } else if (kind === 'green') {
    _ambientJuicy.warmTarget = Math.min(1.25, _ambientJuicy.warmTarget + 0.7);
    _ambientJuicy.breezeTarget = Math.min(1.2, _ambientJuicy.breezeTarget + 0.65);
    _ambientJuicy.waterWave = Math.min(1.25, _ambientJuicy.waterWave + 0.8);
    if (ambientBgStyle === 'hearth_rain' && _ambientGlassDrops.length > 0) {
      for (let i = 0; i < Math.min(3, _ambientGlassDrops.length); i++) {
        _ambientGlassDrops[i].stick = 0;
        _ambientGlassDrops[i].vy = Math.max(_ambientGlassDrops[i].vy, 0.75);
      }
    }
  } else if (kind === 'win') {
    _ambientJuicy.warmTarget = 1.35;
    _ambientJuicy.breezeTarget = 1.25;
    _ambientJuicy.waterWave = 1.35;
    if (ambientBgStyle === 'hearth_rain') {
      for (let i = 0; i < _ambientGlassDrops.length; i += 2) {
        _ambientGlassDrops[i].stick = 0;
        _ambientGlassDrops[i].vy = 0.9;
      }
    }
  }
};

function getActiveBoardMaskRect() {
  const candidateIds = [
    'board', 'fillBlanksBoard', 'wordtangoContainer', 'wordgridContainer',
    'squarewordContainer', 'betweenleContainer', 'cascadleContainer',
    'wanderwordsContainer', 'wordclusterContainer', 'wordmatchContainer',
    'wordpyramidContainer', 'sambungkataContainer', 'antiwordleContainer', 'wordclashContainer'
  ];
  for (let i = 0; i < candidateIds.length; i++) {
    const el = document.getElementById(candidateIds[i]);
    if (!el || el.offsetParent === null) continue;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const rect = el.getBoundingClientRect();
    if (rect.width > 120 && rect.height > 120) {
      return rect;
    }
  }
  return null;
}

function resizeAmbientCanvas() {
  const canvas = document.getElementById('ambientBgCanvas');
  if (!canvas) return;
  const w = Math.max(320, window.innerWidth || 430);
  const h = Math.max(480, window.innerHeight || 765);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    initAmbientParticles(w, h);
  }
  _ambientCachedBoardRect = getActiveBoardMaskRect();
}

function initAmbientParticles(W, H) {
  _ambientItems = [];
  _ambientRipples = [];
  _ambientMotes = [];
  _ambientGlassDrops = [];

  if (ambientBgStyle === 'komorebi' || ambientBgStyle === 'hearth_rain') {
    const sc = Math.max(0.85, Math.min(1.8, Math.min(W / 360, H / 640)));
    for (let i = 0; i < 18; i++) {
      _ambientMotes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: (1.2 + Math.random() * 2.1) * sc,
        vy: (0.09 + Math.random() * 0.14) * sc,
        p: Math.random() * Math.PI * 2
      });
    }
    if (ambientBgStyle === 'hearth_rain') {
      const edgeBand = Math.max(42, W * 0.18);
      for (let i = 0; i < 16; i++) {
        const leftSide = i % 2 === 0;
        _ambientGlassDrops.push({
          x: leftSide ? (8 + Math.random() * edgeBand) : (W - 8 - edgeBand + Math.random() * edgeBand),
          y: Math.random() * H,
          r: (2.4 + Math.random() * 3.4) * sc,
          vy: 0,
          stick: 40 + Math.random() * 160
        });
      }
    }
  } else if (ambientBgStyle === 'rain') {
    for (let i = 0; i < 40; i++) {
      _ambientItems.push({
        x: Math.random() * W,
        y: Math.random() * H,
        len: 14 + Math.random() * 18,
        speed: 3.1 + Math.random() * 2.6,
        alpha: 0.11 + Math.random() * 0.15
      });
    }
  } else if (ambientBgStyle === 'letters') {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let i = 0; i < 20; i++) {
      _ambientItems.push({
        ch: chars[Math.floor(Math.random() * chars.length)],
        x: Math.random() * W,
        y: Math.random() * H,
        size: 18 + Math.random() * 26,
        vy: 0.28 + Math.random() * 0.34,
        vx: (Math.random() - 0.5) * 0.18,
        rot: (Math.random() - 0.5) * 0.5,
        vrot: (Math.random() - 0.5) * 0.005,
        alpha: 0.08 + Math.random() * 0.08
      });
    }
  } else if (ambientBgStyle === 'motes') {
    for (let i = 0; i < 34; i++) {
      _ambientItems.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1.5 + Math.random() * 2.7,
        vy: 0.18 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
        amp: 0.3 + Math.random() * 0.45,
        warm: Math.random() > 0.55
      });
    }
  } else if (ambientBgStyle === 'snow') {
    for (let i = 0; i < 38; i++) {
      _ambientItems.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1.0 + Math.random() * 2.2,
        vy: 0.42 + Math.random() * 0.72,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.14 + Math.random() * 0.24
      });
    }
  }
}

function drawAmbientMistyPeaks(ctx, W, H, th) {
  const sc = Math.max(0.85, Math.min(2.2, Math.min(W / 360, H / 640)));
  const breath = 0.5 + 0.5 * Math.sin(_ambientTick * 0.65);
  const warmSwell = _ambientJuicy.warmSwell;
  const breeze = _ambientJuicy.breeze;

  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, th.skyTop);
  sky.addColorStop(0.54, th.skyMid);
  sky.addColorStop(1, th.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const sunY = H * 0.48 - breath * 12 * sc - warmSwell * 16 * sc;
  const sunR = (210 + breath * 22 + warmSwell * 42) * sc;
  const sunGrad = ctx.createRadialGradient(W * 0.5, sunY, 8 * sc, W * 0.5, sunY, sunR);
  sunGrad.addColorStop(0, `rgba(${th.warm[0]},${th.warm[1]},${th.warm[2]},${0.22 + breath * 0.06 + warmSwell * 0.14})`);
  sunGrad.addColorStop(0.55, `rgba(${th.warm[0]},${th.warm[1]},${th.warm[2]},${0.07 + warmSwell * 0.06})`);
  sunGrad.addColorStop(1, `rgba(${th.warm[0]},${th.warm[1]},${th.warm[2]},0)`);
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, W, H);

  const ridgeSpecs = [
    { baseY: H * 0.52, amp: 36 * sc, freq: 0.0092 / sc, spd: 0.08, col: th.hills[0], mistA: 0.12 },
    { baseY: H * 0.63, amp: 30 * sc, freq: 0.0112 / sc, spd: 0.14, col: th.hills[1], mistA: 0.14 },
    { baseY: H * 0.74, amp: 24 * sc, freq: 0.0138 / sc, spd: 0.21, col: th.hills[2], mistA: 0.11 },
    { baseY: H * 0.85, amp: 20 * sc, freq: 0.0165 / sc, spd: 0.30, col: th.hills[3], mistA: 0.0 }
  ];

  const stepX = Math.max(8, Math.round(W / 44));
  for (let idx = 0; idx < ridgeSpecs.length; idx++) {
    const r = ridgeSpecs[idx];
    const drift = _ambientTick * r.spd + breeze * (0.25 + idx * 0.12);
    ctx.fillStyle = r.col;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + stepX; x += stepX) {
      const cx = Math.min(x, W);
      const y = r.baseY
        + Math.sin(cx * r.freq + drift + idx * 2.1) * r.amp
        + Math.cos(cx * r.freq * 0.55 - drift * 0.6 + idx) * (r.amp * 0.5);
      ctx.lineTo(cx, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    if (r.mistA > 0) {
      const mistH = 92 * sc;
      const mistY = r.baseY + 16 * sc + Math.sin(_ambientTick * 0.5 + idx) * 8 * sc;
      const mg = ctx.createLinearGradient(0, mistY - mistH * 0.45, 0, mistY + mistH * 0.55);
      mg.addColorStop(0, `rgba(${th.mist[0]},${th.mist[1]},${th.mist[2]},0)`);
      mg.addColorStop(0.5, `rgba(${th.mist[0]},${th.mist[1]},${th.mist[2]},${r.mistA + warmSwell * 0.04})`);
      mg.addColorStop(1, `rgba(${th.mist[0]},${th.mist[1]},${th.mist[2]},0)`);
      ctx.fillStyle = mg;
      ctx.fillRect(0, mistY - mistH * 0.45, W, mistH);
    }
  }
}

function drawAmbientKomorebi(ctx, W, H, th) {
  const sc = Math.max(0.85, Math.min(2.2, Math.min(W / 360, H / 640)));
  const warmSwell = _ambientJuicy.warmSwell;
  const breeze = _ambientJuicy.breeze;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, th.skyMid);
  bg.addColorStop(0.55, th.skyTop);
  bg.addColorStop(1, th.skyBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 4; i++) {
    const sway = Math.sin(_ambientTick * 0.48 + i * 1.4) * 20 * sc + breeze * 16 * sc;
    const xTop = W * (0.08 + i * 0.24) + sway;
    const beamW = (54 + (i % 2) * 24 + warmSwell * 16) * sc;
    const slant = W * 0.42;
    const a = 0.065 + 0.028 * Math.sin(_ambientTick * 0.6 + i * 1.1) + warmSwell * 0.055;

    const grad = ctx.createLinearGradient(xTop, 0, xTop + slant * 0.72, H * 0.92);
    grad.addColorStop(0, `rgba(${th.warm[0]},${th.warm[1]},${th.warm[2]},${a * 1.3})`);
    grad.addColorStop(0.55, `rgba(${th.warm[0]},${th.warm[1]},${th.warm[2]},${a * 0.7})`);
    grad.addColorStop(1, `rgba(${th.warm[0]},${th.warm[1]},${th.warm[2]},0)`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(xTop - beamW * 0.4, -12);
    ctx.lineTo(xTop + beamW * 0.6, -12);
    ctx.lineTo(xTop + slant + beamW * 0.85, H);
    ctx.lineTo(xTop + slant - beamW * 0.65, H);
    ctx.closePath();
    ctx.fill();
  }

  for (let i = 0; i < _ambientMotes.length; i++) {
    const m = _ambientMotes[i];
    m.y -= m.vy * (1 + warmSwell * 0.5);
    m.x += Math.sin(_ambientTick * 0.55 + m.p) * 0.22 * sc + breeze * 0.24 * sc;
    if (m.y < -10) { m.y = H + 10; m.x = Math.random() * W; }
    if (m.x > W + 10) m.x = -10;
    const ma = 0.1 + 0.12 * (0.5 + 0.5 * Math.sin(_ambientTick * 1.1 + m.p)) + warmSwell * 0.08;
    ctx.fillStyle = `rgba(${th.warm[0]},${th.warm[1]},${th.warm[2]},${Math.min(0.42, ma)})`;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const canopySway = Math.sin(_ambientTick * 0.62) * 0.055 + breeze * 0.08;
  const branches = [
    { ox: -10 * sc, oy: -6 * sc, dir: 1, leaves: 5 },
    { ox: W + 10 * sc, oy: 18 * sc, dir: -1, leaves: 4 }
  ];
  for (let bIdx = 0; bIdx < branches.length; bIdx++) {
    const branch = branches[bIdx];
    ctx.save();
    ctx.translate(branch.ox, branch.oy);
    ctx.rotate(canopySway * (bIdx === 0 ? 1 : -0.8));
    ctx.fillStyle = `rgba(${th.canopy[0]},${th.canopy[1]},${th.canopy[2]},0.28)`;
    for (let j = 0; j < branch.leaves; j++) {
      const lx = branch.dir * (24 + j * 22) * sc;
      const ly = (20 + j * 16 + Math.sin(j * 1.3) * 7) * sc;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(branch.dir * (0.38 + j * 0.14 + Math.sin(_ambientTick * 0.8 + j) * 0.04));
      ctx.beginPath();
      ctx.ellipse(0, 0, (34 - j * 2.4) * sc, 10 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}

function drawAmbientMoonlitLake(ctx, W, H, th) {
  const sc = Math.max(0.85, Math.min(2.2, Math.min(W / 360, H / 640)));
  const horizonY = H * 0.56;
  const breath = 0.5 + 0.5 * Math.sin(_ambientTick * 0.6);
  const warmSwell = _ambientJuicy.warmSwell;
  const waterWave = _ambientJuicy.waterWave;

  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, th.skyTop);
  sky.addColorStop(1, th.skyMid);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizonY);

  const moonX = W * 0.72;
  const moonY = H * 0.14;
  const haloR = (84 + breath * 12 + warmSwell * 24) * sc;
  const halo = ctx.createRadialGradient(moonX, moonY, 8 * sc, moonX, moonY, haloR);
  halo.addColorStop(0, `rgba(${th.warm[0]},${th.warm[1]},${th.warm[2]},${0.28 + warmSwell * 0.12})`);
  halo.addColorStop(0.45, `rgba(${th.warm[0]},${th.warm[1]},${th.warm[2]},0.08)`);
  halo.addColorStop(1, `rgba(${th.warm[0]},${th.warm[1]},${th.warm[2]},0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, haloR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(${th.mist[0]},${th.mist[1]},${th.mist[2]},0.42)`;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 18 * sc, 0, Math.PI * 2);
  ctx.fill();

  const cloudW = 110 * sc;
  const cx = ((_ambientTick * 8 * sc) % (W + cloudW * 2)) - cloudW;
  const cg = ctx.createRadialGradient(cx, H * 0.24, 6 * sc, cx, H * 0.24, cloudW);
  cg.addColorStop(0, `rgba(${th.mist[0]},${th.mist[1]},${th.mist[2]},0.07)`);
  cg.addColorStop(1, `rgba(${th.mist[0]},${th.mist[1]},${th.mist[2]},0)`);
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.ellipse(cx, H * 0.24, cloudW, 24 * sc, 0, 0, Math.PI * 2);
  ctx.fill();

  const water = ctx.createLinearGradient(0, horizonY, 0, H);
  water.addColorStop(0, th.waterTop);
  water.addColorStop(1, th.waterBot);
  ctx.fillStyle = water;
  ctx.fillRect(0, horizonY, W, H - horizonY);

  const hzH = 48 * sc;
  const hz = ctx.createLinearGradient(0, horizonY - hzH * 0.45, 0, horizonY + hzH * 0.55);
  hz.addColorStop(0, `rgba(${th.mist[0]},${th.mist[1]},${th.mist[2]},0)`);
  hz.addColorStop(0.5, `rgba(${th.mist[0]},${th.mist[1]},${th.mist[2]},0.11)`);
  hz.addColorStop(1, `rgba(${th.mist[0]},${th.mist[1]},${th.mist[2]},0)`);
  ctx.fillStyle = hz;
  ctx.fillRect(0, horizonY - hzH * 0.45, W, hzH);

  const rows = 20;
  for (let i = 0; i < rows; i++) {
    const prog = i / rows;
    const y = horizonY + 12 * sc + prog * (H - horizonY - 22 * sc);
    const waveShift = (Math.sin(_ambientTick * 1.15 + i * 0.72) * (9 + prog * 15)
      + Math.sin(_ambientTick * 2.4 - prog * 6) * waterWave * 14) * sc;
    const bandW = ((28 + prog * 84) * (1 + warmSwell * 0.25) + Math.sin(_ambientTick * 0.9 + i) * 9) * sc;
    const bandH = (3.2 + prog * 2.8) * sc;
    const alpha = (0.14 - prog * 0.075 + warmSwell * 0.06) * (0.75 + 0.25 * Math.sin(_ambientTick * 1.2 + i * 0.9));

    ctx.fillStyle = `rgba(${th.warm[0]},${th.warm[1]},${th.warm[2]},${Math.max(0.02, alpha)})`;
    drawAmbientPillRect(ctx, moonX - bandW * 0.5 + waveShift, y, bandW, bandH, bandH * 0.5);
    ctx.fill();
  }
}

function drawAmbientHearthRain(ctx, W, H, th) {
  const sc = Math.max(0.85, Math.min(2.2, Math.min(W / 360, H / 640)));
  const breath = 0.5 + 0.5 * Math.sin(_ambientTick * 0.85) + 0.15 * Math.sin(_ambientTick * 1.9);
  const warmSwell = _ambientJuicy.warmSwell;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, th.skyTop);
  bg.addColorStop(0.62, th.skyMid);
  bg.addColorStop(1, th.skyBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const hearthR = (270 + breath * 28 + warmSwell * 50) * sc;
  const hg = ctx.createRadialGradient(W * 0.5, H * 0.96, 18 * sc, W * 0.5, H * 0.96, hearthR);
  hg.addColorStop(0, `rgba(${th.hearth[0]},${th.hearth[1]},${th.hearth[2]},${0.28 + breath * 0.06 + warmSwell * 0.14})`);
  hg.addColorStop(0.52, `rgba(${th.hearth[0]},${th.hearth[1]},${th.hearth[2]},${0.09 + warmSwell * 0.06})`);
  hg.addColorStop(1, `rgba(${th.hearth[0]},${th.hearth[1]},${th.hearth[2]},0)`);
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, W, H);

  const moteCap = Math.min(12, _ambientMotes.length);
  for (let i = 0; i < moteCap; i++) {
    const m = _ambientMotes[i];
    m.y -= m.vy * 1.15 * (1 + warmSwell * 0.7);
    m.x += Math.sin(_ambientTick * 0.6 + m.p) * 0.24 * sc;
    if (m.y < H * 0.35) { m.y = H + 8; m.x = W * 0.1 + Math.random() * W * 0.8; }
    const fade = Math.max(0, (m.y - H * 0.35) / (H * 0.65));
    ctx.fillStyle = `rgba(${th.hearth[0]},${th.hearth[1]},${th.hearth[2]},${fade * (0.28 + warmSwell * 0.15)})`;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < _ambientGlassDrops.length; i++) {
    const d = _ambientGlassDrops[i];
    if (d.stick > 0) {
      d.stick--;
      d.vy *= 0.88;
    } else {
      d.vy = Math.min(1.1 * sc, d.vy + 0.03 * sc);
      d.y += d.vy;
      if (Math.random() < 0.04) d.stick = 80 + Math.random() * 160;
    }
    if (d.y > H + 14) {
      d.y = -10;
      d.vy = 0;
      d.stick = 50 + Math.random() * 140;
    }
    const dg = ctx.createRadialGradient(d.x - d.r * 0.2, d.y - d.r * 0.25, 0.4, d.x, d.y, d.r * 1.45);
    dg.addColorStop(0, `rgba(${th.mist[0]},${th.mist[1]},${th.mist[2]},0.24)`);
    dg.addColorStop(0.65, `rgba(${th.mist[0]},${th.mist[1]},${th.mist[2]},0.08)`);
    dg.addColorStop(1, `rgba(${th.mist[0]},${th.mist[1]},${th.mist[2]},0)`);
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 1.45, 0, Math.PI * 2);
    ctx.fill();
  }
}

function applyBoardSafeMask(ctx, rect) {
  if (!rect) return;
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const rx = rect.width * 0.54 + 14;
  const ry = rect.height * 0.54 + 14;
  const maxR = Math.max(rx, ry);
  if (maxR <= 10) return;

  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.translate(cx, cy);
  ctx.scale(rx / maxR, ry / maxR);
  const grad = ctx.createRadialGradient(0, 0, maxR * 0.55, 0, 0, maxR);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.94)');
  grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.78)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, maxR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function renderAmbientFrame(now) {
  const canvas = document.getElementById('ambientBgCanvas');
  const disabled = !canvas || ambientBgStyle === 'off' || isLowPowerMode || (typeof isGameAnimationsEnabled !== 'undefined' && !isGameAnimationsEnabled) || (document.body && document.body.classList.contains('obs-transparent'));
  if (disabled) {
    _ambientRafId = null;
    if (canvas) {
      canvas.style.display = 'none';
      const c2d = canvas.getContext('2d');
      if (c2d) c2d.clearRect(0, 0, canvas.width, canvas.height);
    }
    return;
  }

  _ambientRafId = requestAnimationFrame(renderAmbientFrame);
  if (document.hidden || (now - _ambientLastFrame < 33)) return; // 30 FPS cap
  _ambientLastFrame = now;
  _ambientTick += 0.025;
  _ambientFrameCounter++;

  // Critically-damped smooth juicy interpolation
  _ambientJuicy.warmSwell += (_ambientJuicy.warmTarget - _ambientJuicy.warmSwell) * 0.08;
  _ambientJuicy.warmTarget *= 0.945;
  _ambientJuicy.breeze += (_ambientJuicy.breezeTarget - _ambientJuicy.breeze) * 0.07;
  _ambientJuicy.breezeTarget *= 0.95;
  _ambientJuicy.waterWave *= 0.955;

  const W = canvas.width;
  const H = canvas.height;
  if (W <= 0 || H <= 0) {
    resizeAmbientCanvas();
    return;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 4 Relaxing v2 Atmospheric Scenes (Full-frame scenic render, zero neon glare)
  if (ambientBgStyle === 'misty_peaks') {
    drawAmbientMistyPeaks(ctx, W, H, getAmbientSceneTheme());
    return;
  } else if (ambientBgStyle === 'komorebi') {
    drawAmbientKomorebi(ctx, W, H, getAmbientSceneTheme());
    return;
  } else if (ambientBgStyle === 'moonlit_lake') {
    drawAmbientMoonlitLake(ctx, W, H, getAmbientSceneTheme());
    return;
  } else if (ambientBgStyle === 'hearth_rain') {
    drawAmbientHearthRain(ctx, W, H, getAmbientSceneTheme());
    return;
  }

  // 5 Classic Transparent Overlay Presets (also enhanced subtly by juicy breeze/warmth)
  const pal = getAmbientPalette();
  const jWarm = _ambientJuicy.warmSwell;
  const jBreeze = _ambientJuicy.breeze;
  ctx.clearRect(0, 0, W, H);

  if (ambientBgStyle === 'rain') {
    ctx.lineWidth = 1.25;
    ctx.lineCap = 'round';
    for (let i = 0; i < _ambientItems.length; i++) {
      const d = _ambientItems[i];
      ctx.strokeStyle = `rgba(${pal.particle}, ${Math.min(0.42, d.alpha + jWarm * 0.05)})`;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - (3.5 + jBreeze * 1.6), d.y + d.len);
      ctx.stroke();
      d.y += d.speed * (1 + jWarm * 0.16);
      d.x -= 0.75 + jBreeze * 0.5;
      if (d.y > H) {
        if (Math.random() < 0.25 && _ambientRipples.length < 10) {
          _ambientRipples.push({ x: d.x, y: H - 20 - Math.random() * 90, r: 2, maxR: 16 + Math.random() * 14, a: 0.26 });
        }
        d.y = -d.len;
        d.x = Math.random() * (W + 40);
      }
    }
    for (let i = _ambientRipples.length - 1; i >= 0; i--) {
      const rp = _ambientRipples[i];
      ctx.strokeStyle = `rgba(${pal.particle}, ${rp.a})`;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      rp.r += 0.55;
      rp.a *= 0.93;
      if (rp.r >= rp.maxR || rp.a < 0.02) _ambientRipples.splice(i, 1);
    }
  } else if (ambientBgStyle === 'letters') {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < _ambientItems.length; i++) {
      const it = _ambientItems[i];
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot);
      ctx.font = `900 ${it.size}px Outfit, sans-serif`;
      ctx.fillStyle = `rgba(${pal.particle}, ${Math.min(0.26, it.alpha + jWarm * 0.04)})`;
      ctx.fillText(it.ch, 0, 0);
      ctx.restore();
      it.y -= it.vy * (1 + jWarm * 0.35);
      it.x += it.vx + jBreeze * 0.2;
      it.rot += it.vrot;
      if (it.y < -36) { it.y = H + 36; it.x = Math.random() * W; }
    }
    if (_ambientFrameCounter % 25 === 0 || !_ambientCachedBoardRect) {
      _ambientCachedBoardRect = getActiveBoardMaskRect();
    }
    applyBoardSafeMask(ctx, _ambientCachedBoardRect);
  } else if (ambientBgStyle === 'motes') {
    for (let i = 0; i < _ambientItems.length; i++) {
      const m = _ambientItems[i];
      const pulse = 0.13 + 0.18 * (0.5 + 0.5 * Math.sin(_ambientTick * 1.4 + m.phase)) + jWarm * 0.12;
      const col = m.warm ? pal.accent : pal.particle;
      ctx.fillStyle = `rgba(${col}, ${Math.min(0.62, pulse)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * (1 + jWarm * 0.18), 0, Math.PI * 2);
      ctx.fill();
      m.y -= m.vy * (1 + jWarm * 0.45);
      m.x += Math.sin(_ambientTick + m.phase) * (m.amp + jBreeze * 0.3);
      if (m.y < -12) { m.y = H + 12; m.x = Math.random() * W; }
    }
  } else if (ambientBgStyle === 'waves') {
    const waveCount = 6;
    const stepY = H / (waveCount + 1);
    for (let w = 0; w < waveCount; w++) {
      const baseY = stepY * (w + 1);
      ctx.beginPath();
      ctx.strokeStyle = `rgba(${w % 2 === 0 ? pal.particle : pal.accent}, ${Math.min(0.32, 0.11 + (w % 3) * 0.035 + jWarm * 0.06)})`;
      ctx.lineWidth = 1.6;
      const waveAmp = 18 + _ambientJuicy.waterWave * 10;
      for (let x = 0; x <= W; x += 10) {
        const y = baseY + Math.sin(x * 0.014 + _ambientTick * (0.7 + w * 0.12) + w) * waveAmp + Math.cos(x * 0.008 - _ambientTick * 0.5) * 9;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    if (_ambientFrameCounter % 25 === 0 || !_ambientCachedBoardRect) {
      _ambientCachedBoardRect = getActiveBoardMaskRect();
    }
    applyBoardSafeMask(ctx, _ambientCachedBoardRect);
  } else if (ambientBgStyle === 'snow') {
    for (let i = 0; i < _ambientItems.length; i++) {
      const s = _ambientItems[i];
      ctx.fillStyle = `rgba(${pal.particle}, ${Math.min(0.5, s.alpha + jWarm * 0.08)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      s.y += s.vy * (1 + jWarm * 0.22);
      s.x += Math.sin(_ambientTick * 0.9 + s.phase) * 0.35 + jBreeze * 0.35;
      if (s.y > H + 10) { s.y = -10; s.x = Math.random() * W; }
    }
    const streakCycle = (_ambientTick * 0.42) % 4.8;
    if (streakCycle < 0.72) {
      const p = streakCycle / 0.72;
      const sx = W * 0.88 - p * (W * 0.52);
      const sy = H * 0.08 + p * (H * 0.22);
      ctx.strokeStyle = `rgba(${pal.accent}, ${(1 - p) * (0.36 + jWarm * 0.18)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 28, sy - 16);
      ctx.stroke();
    }
  }
}

function syncAmbientBgEngine() {
  const canvas = document.getElementById('ambientBgCanvas');
  if (!canvas) return;
  const shouldRun = ambientBgStyle !== 'off' && !isLowPowerMode && (typeof isGameAnimationsEnabled === 'undefined' || isGameAnimationsEnabled) && !(document.body && document.body.classList.contains('obs-transparent'));

  if (!shouldRun) {
    if (_ambientRafId) {
      cancelAnimationFrame(_ambientRafId);
      _ambientRafId = null;
    }
    canvas.style.display = 'none';
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }

  canvas.style.display = 'block';
  resizeAmbientCanvas();
  initAmbientParticles(canvas.width, canvas.height);
  if (!_ambientRafId) {
    _ambientLastFrame = 0;
    _ambientRafId = requestAnimationFrame(renderAmbientFrame);
  }
}

window.changeAmbientBgStyle = function(val, silent) {
  ambientBgStyle = AMBIENT_BG_MODES.includes(val) ? val : 'off';
  try { localStorage.setItem('wordle_ambientBgStyle', ambientBgStyle); } catch(e) {}
  const sel = document.getElementById('ambientBgSelect');
  if (sel && sel.value !== ambientBgStyle) sel.value = ambientBgStyle;
  syncAmbientBgEngine();
  if (!silent) {
    const labels = {
      off: 'Latar Ambient: Mati',
      misty_peaks: 'Latar Relaksasi: Kabut Pegunungan Fajar',
      komorebi: 'Latar Relaksasi: Sinar Pagi Komorebi',
      moonlit_lake: 'Latar Relaksasi: Danau Tenang & Bulan',
      hearth_rain: 'Latar Relaksasi: Kabin Hangat & Embun Kaca',
      rain: 'Latar Klasik: Hujan Rintik Halus',
      letters: 'Latar Klasik: Huruf Melayang (Di Belakang Papan)',
      motes: 'Latar Klasik: Debu Hangat',
      waves: 'Latar Klasik: Ombak Kontur (Di Belakang Papan)',
      snow: 'Latar Klasik: Bintang & Salju Pelan'
    };
    if (typeof showToast === 'function') {
      showToast(labels[ambientBgStyle] || 'Latar Ambient diperbarui', 1800);
    }
  }
};

window.toggleAmbientBgJuicy = function(enabled, silent) {
  isAmbientBgJuicyEnabled = !!enabled;
  try { localStorage.setItem('wordle_ambientBgJuicy', isAmbientBgJuicyEnabled ? 'true' : 'false'); } catch(e) {}
  const chk = document.getElementById('ambientBgJuicyToggle');
  if (chk && chk.checked !== isAmbientBgJuicyEnabled) chk.checked = isAmbientBgJuicyEnabled;
  if (!isAmbientBgJuicyEnabled) {
    _ambientJuicy.warmTarget = 0;
    _ambientJuicy.breezeTarget = 0;
    _ambientJuicy.waterWave = 0;
  } else if (ambientBgStyle !== 'off') {
    window.pulseAmbientBg('green');
  }
  if (!silent && typeof showToast === 'function') {
    showToast(isAmbientBgJuicyEnabled ? 'Reaksi Latar Juicy: Aktif' : 'Reaksi Latar Juicy: Nonaktif', 1600);
  }
};

window.addEventListener('resize', () => {
  if (ambientBgStyle !== 'off') resizeAmbientCanvas();
});
