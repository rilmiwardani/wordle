/* ============================================================================
 * OPTIONAL 3D ANIMATED BACKGROUND + FLOATING 3D PARALLAX CONTROLLER
 * Modes: 'off' (default) | 'reef' | 'valley' | 'komorebi' | 'video' | 'transparent'
 * ============================================================================ */
(function () {
  var STORAGE_KEY = 'bg_3d_config_v1';
  var state = {
    mode: 'off',       // 'off' | 'reef' | 'valley' | 'komorebi' | 'video' | 'transparent'
    floatOn: false,    // true = floating 3D parallax transform on foreground cards
    glassOn: false,    // true = translucent floating glass style on rule/arena/mini cards
    depth: 70,         // 0..100
    uiScale: 100,      // 85..130 (%) scaling for foreground .game-container only
    videoUrl: ''
  };

  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      var parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        if (['off', 'reef', 'valley', 'komorebi', 'video', 'transparent'].indexOf(parsed.mode) !== -1) {
          state.mode = parsed.mode;
        }
        state.floatOn = !!parsed.floatOn;
        state.glassOn = !!parsed.glassOn;
        if (typeof parsed.depth === 'number' && isFinite(parsed.depth)) {
          state.depth = Math.max(0, Math.min(100, Math.round(parsed.depth)));
        }
        if (typeof parsed.uiScale === 'number' && isFinite(parsed.uiScale)) {
          state.uiScale = Math.max(85, Math.min(130, Math.round(parsed.uiScale)));
        }
        if (typeof parsed.videoUrl === 'string') {
          state.videoUrl = parsed.videoUrl;
        }
      }
    }
  } catch (e) {}

  var canvas = null;
  var ctx = null;
  var videoEl = null;
  var scrimEl = null;
  var rafId = null;
  var startTs = 0;
  var pointerX = 0, pointerY = 0, pointerActive = false;
  var smoothX = 0, smoothY = 0;
  var activeObjectUrl = '';

  var motes = [];
  var critters = [];
  for (var i = 0; i < 42; i++) {
    motes.push({
      x: Math.random(),
      y: Math.random(),
      z: 0.25 + (i / 42) * 0.75,
      r: 1.0 + Math.random() * 2.2,
      sp: 0.015 + Math.random() * 0.04,
      ph: Math.random() * Math.PI * 2
    });
  }
  for (var j = 0; j < 7; j++) {
    critters.push({
      x: Math.random() * 1.4 - 0.2,
      y: 0.16 + (j % 5) * 0.13 + Math.random() * 0.04,
      z: 0.30 + (j % 3) * 0.22,
      dir: j % 2 === 0 ? 1 : -1,
      sp: 0.04 + Math.random() * 0.04,
      ph: Math.random() * Math.PI * 2
    });
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function ensureLayers() {
    if (!document.body) return false;
    if (!canvas) {
      canvas = document.getElementById('bg3dCanvasLayer');
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'bg3dCanvasLayer';
        document.body.insertBefore(canvas, document.body.firstChild);
      }
      ctx = canvas.getContext('2d');
      resizeCanvas();
    }
    if (!videoEl) {
      videoEl = document.getElementById('bg3dVideoLayer');
      if (!videoEl) {
        videoEl = document.createElement('video');
        videoEl.id = 'bg3dVideoLayer';
        videoEl.loop = true;
        videoEl.muted = true;
        videoEl.playsInline = true;
        videoEl.autoplay = true;
        document.body.insertBefore(videoEl, document.body.firstChild);
      }
    }
    if (!scrimEl) {
      scrimEl = document.getElementById('bg3dDimScrim');
      if (!scrimEl) {
        scrimEl = document.createElement('div');
        scrimEl.id = 'bg3dDimScrim';
        document.body.insertBefore(scrimEl, document.body.firstChild);
      }
    }
    return true;
  }

  function resizeCanvas() {
    if (!canvas) return;
    // Cap internal resolution for smooth 60 FPS on OBS/Electron/Termux
    var maxW = 720;
    var vw = Math.max(320, window.innerWidth + 32);
    var vh = Math.max(480, window.innerHeight + 32);
    var scale = Math.min(1, maxW / vw);
    canvas.width = Math.round(vw * scale);
    canvas.height = Math.round(vh * scale);
  }

  function drawReef(t, camX, camY) {
    var w = canvas.width, h = canvas.height;
    var sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0e4d5e');
    sky.addColorStop(0.45, '#093342');
    sky.addColorStop(0.82, '#06212c');
    sky.addColorStop(1, '#04161e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    for (var i = 0; i < 5; i++) {
      var bx = w * (0.14 + i * 0.21) + Math.sin(t * 0.45 + i * 1.4) * (w * 0.05) - camX * 22;
      var bw = w * (0.08 + (i % 2) * 0.04);
      var g = ctx.createLinearGradient(bx, 0, bx + bw * 0.8, h * 0.85);
      g.addColorStop(0, 'rgba(186, 230, 253, 0.16)');
      g.addColorStop(0.65, 'rgba(125, 211, 252, 0.05)');
      g.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx - bw * 0.4, 0);
      ctx.lineTo(bx + bw * 0.6, 0);
      ctx.lineTo(bx + bw * 1.8, h * 0.9);
      ctx.lineTo(bx - bw * 0.9, h * 0.9);
      ctx.closePath();
      ctx.fill();
    }

    var horY = h * 0.68 - camY * 16;
    var bedG = ctx.createLinearGradient(0, horY, 0, h);
    bedG.addColorStop(0, '#072834');
    bedG.addColorStop(0.45, '#0e3b46');
    bedG.addColorStop(1, '#1a4a50');
    ctx.fillStyle = bedG;
    ctx.beginPath();
    ctx.moveTo(0, horY);
    for (var x = 0; x <= w; x += 24) {
      ctx.lineTo(x, horY + Math.sin(x * 0.014 + t * 0.35 - camX * 0.2) * 8);
    }
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    for (var r = 0; r < 9; r++) {
      var d = (r + ((t * 0.32) % 1)) / 9;
      var persp = d * d;
      var y = horY + 8 + persp * (h - horY + 18);
      ctx.strokeStyle = 'rgba(186, 230, 253, ' + (Math.sin(d * Math.PI) * 0.20).toFixed(3) + ')';
      ctx.lineWidth = 1.2 + persp * 3.0;
      ctx.beginPath();
      for (var rx = -16; rx <= w + 16; rx += 22) {
        var wy = y + Math.sin(rx * (0.024 - persp * 0.01) + t * 1.2 + r * 1.7 - camX * (0.6 + persp * 1.4)) * (3 + persp * 6);
        if (rx === -16) ctx.moveTo(rx, wy); else ctx.lineTo(rx, wy);
      }
      ctx.stroke();
    }

    for (var ci = 0; ci < critters.length; ci++) {
      var c = critters[ci];
      c.x += c.dir * c.sp * 0.014 * c.z;
      if (c.x > 1.25) c.x = -0.22;
      if (c.x < -0.25) c.x = 1.22;
      var fx = c.x * w - camX * 26 * c.z;
      var fy = c.y * h + Math.sin(t * 1.5 + c.ph) * 9 - camY * 18 * c.z;
      var sz = 7 + c.z * 11;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(c.dir, 1);
      ctx.fillStyle = 'rgba(125, 211, 252, ' + (0.08 + c.z * 0.10).toFixed(2) + ')';
      ctx.beginPath();
      ctx.ellipse(0, 0, sz, sz * 0.44, 0, 0, Math.PI * 2);
      ctx.moveTo(-sz * 0.7, 0);
      ctx.lineTo(-sz * 1.45, -sz * 0.45);
      ctx.lineTo(-sz * 1.45, sz * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    for (var mi = 0; mi < motes.length; mi++) {
      var m = motes[mi];
      m.y -= m.sp * 0.007 * (0.5 + m.z);
      if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
      var mx = m.x * w + Math.sin(t * 1.1 + m.ph) * 8 * m.z - camX * 36 * m.z;
      var my = m.y * h - camY * 26 * m.z;
      ctx.beginPath();
      ctx.arc(mx, my, m.r * m.z * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(224, 242, 254, ' + (0.12 + m.z * 0.30).toFixed(2) + ')';
      ctx.fill();
    }
  }

  function drawValley(t, camX, camY) {
    var w = canvas.width, h = canvas.height;
    var sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#102826');
    sky.addColorStop(0.32, '#1c453e');
    sky.addColorStop(0.58, '#3e644f');
    sky.addColorStop(0.78, '#9c7042');
    sky.addColorStop(1, '#18281f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    var sunX = w * 0.72 - camX * 14;
    var sunY = h * 0.28 - camY * 10;
    var sunG = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, w * 0.36);
    sunG.addColorStop(0, 'rgba(254, 243, 199, 0.70)');
    sunG.addColorStop(0.35, 'rgba(251, 191, 36, 0.22)');
    sunG.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, w, h);

    var layers = [
      { y: 0.48, amp: h * 0.06, freq: 0.011, z: 0.25, col: '#244c44', mist: 'rgba(217, 179, 128, 0.16)' },
      { y: 0.58, amp: h * 0.055, freq: 0.014, z: 0.48, col: '#1a3b34', mist: 'rgba(180, 210, 190, 0.14)' },
      { y: 0.69, amp: h * 0.045, freq: 0.018, z: 0.74, col: '#132c26', mist: 'rgba(24, 56, 48, 0.18)' },
      { y: 0.81, amp: h * 0.036, freq: 0.022, z: 1.00, col: '#0c1d19', mist: null }
    ];
    for (var li = 0; li < layers.length; li++) {
      var L = layers[li];
      var ox = -camX * 40 * L.z + Math.sin(t * 0.14 + li) * 10 * L.z;
      var baseY = h * L.y - camY * 24 * L.z;
      ctx.fillStyle = L.col;
      ctx.beginPath();
      ctx.moveTo(-24, h + 24);
      for (var x = -24; x <= w + 24; x += 18) {
        var peak = Math.sin((x - ox) * L.freq + li * 2.3) * L.amp + Math.cos((x - ox) * L.freq * 1.9 + li) * (L.amp * 0.42);
        ctx.lineTo(x, baseY - peak);
      }
      ctx.lineTo(w + 24, h + 24);
      ctx.closePath();
      ctx.fill();
      if (L.mist) {
        var mg = ctx.createLinearGradient(0, baseY - 38, 0, baseY + 54);
        mg.addColorStop(0, 'rgba(255,255,255,0)');
        mg.addColorStop(0.5, L.mist);
        mg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = mg;
        ctx.fillRect(0, baseY - 38, w, 92);
      }
    }

    for (var mi = 0; mi < motes.length; mi++) {
      var m = motes[mi];
      m.x += m.sp * 0.003 * m.z;
      m.y -= m.sp * 0.002 * m.z;
      if (m.x > 1.05) m.x = -0.05;
      if (m.y < -0.05) m.y = 1.05;
      var mx = m.x * w - camX * 36 * m.z;
      var my = m.y * h + Math.sin(t * 1.2 + m.ph) * 7 - camY * 26 * m.z;
      ctx.beginPath();
      ctx.arc(mx, my, m.r * m.z * 1.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(253, 230, 138, ' + (0.18 + m.z * 0.40).toFixed(2) + ')';
      ctx.fill();
    }
  }

  function drawKomorebi(t, camX, camY) {
    var w = canvas.width, h = canvas.height;
    var bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#2b2019');
    bg.addColorStop(0.52, '#1f1712');
    bg.addColorStop(1, '#150f0c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    for (var i = 0; i < 4; i++) {
      var ox = w * (0.08 + i * 0.28) + Math.sin(t * 0.4 + i) * 16 - camX * 28;
      var lg = ctx.createLinearGradient(ox, -20, ox + w * 0.22, h);
      lg.addColorStop(0, 'rgba(251, 207, 140, 0.14)');
      lg.addColorStop(0.55, 'rgba(245, 180, 100, 0.08)');
      lg.addColorStop(1, 'rgba(245, 180, 100, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(ox, -20);
      ctx.lineTo(ox + w * 0.12, -20);
      ctx.lineTo(ox + w * 0.34, h + 20);
      ctx.lineTo(ox + w * 0.16, h + 20);
      ctx.closePath();
      ctx.fill();
    }

    for (var bi = 0; bi < 12; bi++) {
      var z = 0.25 + (bi / 12) * 0.75;
      var bx = ((bi * 0.19 + t * 0.014 * z) % 1.2 - 0.1) * w - camX * 36 * z;
      var by = ((bi * 0.29 + Math.sin(t * 0.4 + bi) * 0.05) % 1) * h - camY * 26 * z;
      var rad = (14 + z * 30) * (w / 420);
      var g = ctx.createRadialGradient(bx, by, 1, bx, by, rad);
      g.addColorStop(0, 'rgba(253, 224, 171, ' + (0.08 + z * 0.11).toFixed(2) + ')');
      g.addColorStop(1, 'rgba(253, 224, 171, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function applyFloatTransforms(sx, sy) {
    var k = state.floatOn ? (state.depth / 100) : 0;
    var targets = [
      { sel: '.wc-rule-card', z: 22, sh: 1.0 },
      { sel: '.wc-arena-box', z: 12, sh: 0.75 },
      { sel: '.wc-m500-card', z: 18, sh: 0.85 }
    ];
    for (var i = 0; i < targets.length; i++) {
      var el = document.querySelector(targets[i].sel);
      if (!el) continue;
      if (k <= 0.01) {
        el.style.transform = '';
        el.style.boxShadow = '';
      } else {
        var rx = (-sy * 3.8 * k).toFixed(2);
        var ry = (sx * 4.6 * k).toFixed(2);
        var tx = (sx * 3.5 * k * targets[i].sh).toFixed(1);
        var ty = (sy * 2.5 * k * targets[i].sh).toFixed(1);
        el.style.transform = 'perspective(900px) translate3d(' + tx + 'px,' + ty + 'px,' + (targets[i].z * k).toFixed(1) + 'px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
        var shX = (-sx * 9 * k).toFixed(1);
        var shY = (7 - sy * 6 * k).toFixed(1);
        el.style.boxShadow = shX + 'px ' + shY + 'px ' + Math.round(16 + 10 * k) + 'px rgba(0, 0, 0, ' + (0.24 + 0.14 * k).toFixed(2) + ')';
      }
    }
  }

  function tick(now) {
    var needLoop = (state.mode === 'reef' || state.mode === 'valley' || state.mode === 'komorebi' || state.floatOn);
    if (!needLoop) { rafId = null; return; }

    var t = (now - startTs) * 0.001;
    var autoX = Math.sin(t * 0.52) * 0.62;
    var autoY = Math.cos(t * 0.38) * 0.48;
    var targetX = pointerActive ? pointerX : autoX;
    var targetY = pointerActive ? pointerY : autoY;
    smoothX += (targetX - smoothX) * 0.06;
    smoothY += (targetY - smoothY) * 0.06;

    var camScale = state.floatOn ? (0.4 + (state.depth / 100) * 0.6) : 0.35;
    var camX = smoothX * camScale;
    var camY = smoothY * camScale;

    if (canvas && ctx) {
      if (state.mode === 'reef') drawReef(t, camX, camY);
      else if (state.mode === 'valley') drawValley(t, camX, camY);
      else if (state.mode === 'komorebi') drawKomorebi(t, camX, camY);
    }
    if (state.mode === 'video' && videoEl && state.floatOn) {
      videoEl.style.transform = 'translate3d(' + (-camX * 10).toFixed(1) + 'px,' + (-camY * 8).toFixed(1) + 'px,0) scale(1.03)';
    } else if (videoEl) {
      videoEl.style.transform = '';
    }

    if (state.floatOn) applyFloatTransforms(smoothX, smoothY);
    rafId = requestAnimationFrame(tick);
  }

  function syncLoop() {
    var needLoop = (state.mode === 'reef' || state.mode === 'valley' || state.mode === 'komorebi' || state.floatOn);
    if (needLoop && !rafId) {
      startTs = performance.now();
      rafId = requestAnimationFrame(tick);
    } else if (!needLoop && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
      applyFloatTransforms(0, 0);
    }
  }

  function syncUI() {
    var btns = document.querySelectorAll('[data-bg3d-mode]');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      b.classList.toggle('is-active', b.getAttribute('data-bg3d-mode') === state.mode);
    }
    var floatBtn = document.getElementById('bg3dFloatToggleBtn');
    if (floatBtn) {
      floatBtn.textContent = 'Melayang 3D: ' + (state.floatOn ? 'ON' : 'OFF');
      floatBtn.classList.toggle('is-active', state.floatOn);
    }
    var glassBtn = document.getElementById('bg3dGlassToggleBtn');
    if (glassBtn) {
      glassBtn.textContent = 'Kaca Transparan: ' + (state.glassOn ? 'ON' : 'OFF');
      glassBtn.classList.toggle('is-active', state.glassOn);
    }
    var depthSlider = document.getElementById('bg3dDepthSlider');
    var depthVal = document.getElementById('bg3dDepthVal');
    if (depthSlider) depthSlider.value = String(state.depth);
    if (depthVal) depthVal.textContent = state.depth + '%';
    var videoRow = document.getElementById('bg3dVideoRow');
    if (videoRow) videoRow.style.display = state.mode === 'video' ? 'block' : 'none';
  }

  function applyBodyClasses() {
    if (!document.body) return;
    document.body.classList.remove('bg3d-active-canvas', 'bg3d-active-video', 'bg3d-active-transparent');
    document.documentElement.classList.remove('bg3d-active-transparent');

    if (state.mode === 'reef' || state.mode === 'valley' || state.mode === 'komorebi') {
      document.body.classList.add('bg3d-active-canvas');
    } else if (state.mode === 'video') {
      document.body.classList.add('bg3d-active-video');
      if (videoEl && state.videoUrl) {
        if (videoEl.getAttribute('src') !== state.videoUrl) videoEl.src = state.videoUrl;
        var p = videoEl.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
    } else if (state.mode === 'transparent') {
      document.body.classList.add('bg3d-active-transparent');
      document.documentElement.classList.add('bg3d-active-transparent');
    }

    document.body.classList.toggle('bg3d-float-on', state.floatOn);
    document.body.classList.toggle('bg3d-glass-on', state.glassOn);
    if (!state.floatOn) applyFloatTransforms(0, 0);
    applyUiScale();
  }

  window.setBg3dMode = function (mode, e) {
    if (e) e.stopPropagation();
    if (['off', 'reef', 'valley', 'komorebi', 'video', 'transparent'].indexOf(mode) === -1) mode = 'off';
    state.mode = mode;
    saveState();
    ensureLayers();
    applyBodyClasses();
    syncUI();
    syncLoop();
    if (typeof showToast === 'function') {
      var names = { off: 'Latar 3D: OFF', reef: 'Terumbu 3D Aktif', valley: 'Lembah Pagi 3D Aktif', komorebi: 'Komorebi 3D Aktif', video: 'Video Latar Aktif', transparent: 'Mode Transparan OBS Aktif' };
      showToast(names[mode] || 'Latar 3D diperbarui', 1500);
    }
  };

  window.setBg3dFloat = function (enabled) {
    state.floatOn = !!enabled;
    saveState();
    applyBodyClasses();
    syncUI();
    syncLoop();
    if (typeof showToast === 'function') {
      showToast('Efek Melayang 3D: ' + (state.floatOn ? 'ON' : 'OFF'), 1400);
    }
  };

  window.toggleBg3dFloat = function (e) {
    if (e) e.stopPropagation();
    window.setBg3dFloat(!state.floatOn);
  };

  window.setBg3dGlass = function (enabled) {
    state.glassOn = !!enabled;
    saveState();
    applyBodyClasses();
    syncUI();
    if (typeof showToast === 'function') {
      showToast('Kaca Transparan: ' + (state.glassOn ? 'ON' : 'OFF'), 1400);
    }
  };

  window.toggleBg3dGlass = function (e) {
    if (e) e.stopPropagation();
    window.setBg3dGlass(!state.glassOn);
  };

  window.setBg3dVideoUrlDirect = function (url) {
    var clean = String(url || '').trim();
    if (!clean) return;
    state.videoUrl = clean;
    state.mode = 'video';
    saveState();
    ensureLayers();
    applyBodyClasses();
    syncUI();
    syncLoop();
    if (typeof showToast === 'function') showToast('Video latar diterapkan!', 1500);
  };

  function applyUiScale() {
    var gc = document.querySelector('.game-container');
    if (!gc) return;
    if (state.uiScale === 100) {
      gc.style.transform = '';
      gc.style.transformOrigin = '';
    } else {
      gc.style.transformOrigin = 'center top';
      gc.style.transform = 'scale(' + (state.uiScale / 100).toFixed(2) + ')';
    }
  }

  window.setBg3dUiScale = function (val) {
    var n = parseInt(val, 10);
    if (isNaN(n)) return;
    state.uiScale = Math.max(85, Math.min(130, n));
    saveState();
    applyUiScale();
  };

  window.setBg3dDepth = function (val) {
    var n = parseInt(val, 10);
    if (isNaN(n)) return;
    state.depth = Math.max(0, Math.min(100, n));
    saveState();
    syncUI();
  };

  window.applyBg3dVideoUrl = function (e) {
    if (e) e.stopPropagation();
    var inp = document.getElementById('bg3dVideoUrlInput');
    if (!inp) return;
    var url = inp.value.trim();
    if (!url) return;
    state.videoUrl = url;
    state.mode = 'video';
    saveState();
    ensureLayers();
    applyBodyClasses();
    syncUI();
    syncLoop();
    if (typeof showToast === 'function') showToast('Video latar diterapkan!', 1500);
  };

  window.onBg3dVideoFileSelected = function (inp) {
    if (!inp || !inp.files || !inp.files[0]) return;
    if (activeObjectUrl) {
      try { URL.revokeObjectURL(activeObjectUrl); } catch (e) {}
    }
    activeObjectUrl = URL.createObjectURL(inp.files[0]);
    state.mode = 'video';
    ensureLayers();
    if (videoEl) {
      videoEl.src = activeObjectUrl;
      var p = videoEl.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    }
    applyBodyClasses();
    syncUI();
    syncLoop();
    if (typeof showToast === 'function') showToast('Video MP4 lokal diputar!', 1500);
  };

  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('pointermove', function (e) {
    if (!state.floatOn) return;
    pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    pointerActive = true;
  }, { passive: true });
  document.addEventListener('mouseleave', function () { pointerActive = false; });

  function init() {
    ensureLayers();
    applyBodyClasses();
    syncUI();
    syncLoop();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
