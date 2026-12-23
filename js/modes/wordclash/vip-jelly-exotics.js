// ============================================================
// WORD CLASH AKUARIUM — VIP 3D REALISTIC JELLYFISH & EXOTIC FISH PACK
// 4 Distinct Real-World 3D Jellyfish + 4 Iconic 3D Exotic VIP Fish
// Pure 60 FPS Canvas 2D with refractive glass shading, anatomical realism, and lowDetail LOD.
// ============================================================

function _wcVipExAlpha(hex, alpha) {
  if (typeof _wcAqVipAlpha === 'function') return _wcAqVipAlpha(hex, alpha);
  var h = String(hex || '#ffffff').replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  var r = parseInt(h.slice(0, 2), 16) || 255;
  var g = parseInt(h.slice(2, 4), 16) || 255;
  var b = parseInt(h.slice(4, 6), 16) || 255;
  return 'rgba(' + r + ',' + g + ',' + b + ',' + Math.max(0, Math.min(1, alpha)).toFixed(3) + ')';
}

function _wcVipExDrawStarGlint(ctx, x, y, r, color, alpha) {
  if (alpha <= 0.03 || r <= 0.2) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
  ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
  ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
  ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
  ctx.closePath();
  ctx.fillStyle = color || '#ffffff';
  ctx.fill();
  ctx.restore();
}

function _wcVipExDrawPearlBubble(ctx, x, y, r, tint, alpha) {
  if (alpha <= 0.03 || r <= 0.4) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = _wcVipExAlpha(tint || '#e0f2fe', 0.28);
  ctx.fill();
  ctx.lineWidth = 0.85;
  ctx.strokeStyle = _wcVipExAlpha('#ffffff', 0.86);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - r * 0.30, y - r * 0.30, Math.max(0.5, r * 0.28), 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}

function _wcVipExDrawGlossyEye(ctx, x, y, r, irisOuter, irisInner) {
  // 3D socket shadow
  ctx.beginPath();
  ctx.arc(x, y, r * 1.18, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.fill();

  // Metallic iris gradient
  var ig = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.12, x, y, r);
  ig.addColorStop(0, irisInner || '#fef08a');
  ig.addColorStop(0.7, irisOuter || '#f59e0b');
  ig.addColorStop(1, '#1e293b');
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = ig;
  ctx.fill();

  // Deep glossy pupil
  ctx.beginPath();
  ctx.arc(x + r * 0.08, y, r * 0.54, 0, Math.PI * 2);
  ctx.fillStyle = '#05070c';
  ctx.fill();

  // Crisp twin cornea specular catchlights
  ctx.beginPath();
  ctx.arc(x - r * 0.28, y - r * 0.30, r * 0.26, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x + r * 0.24, y + r * 0.24, r * 0.11, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
  ctx.fill();
}

// ============================================================
// 1. UBUR-UBUR BULAN KRISTAL 3D (Aurelia aurita — Moon Jellyfish)
// Wide translucent saucer glass umbrella + 4 iconic horseshoe cloverleaf gonads + delicate velarium cilia fringe
// ============================================================
function _wcAqDrawVipMoonJellyfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal || {};
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.28));
  var s = baseR * 0.98 * scaleMul;
  var t = noAnim ? 0 : phase * 0.42;
  var isClash = (typeof wcPhase === 'string' && wcPhase === 'clash') || flare > 0.25;
  var physPulse = (pl && typeof pl.aqJellyPulse === 'number') ? pl.aqJellyPulse : null;
  var pulse = noAnim ? 0 : (physPulse !== null ? (physPulse * 2 - 1) : Math.sin(t * (isClash ? 3.5 : 2.3)));
  var jet = noAnim ? 0 : (physPulse !== null ? Math.pow(physPulse, 1.4) : Math.pow(0.5 + 0.5 * Math.sin(t * 2.3), 2));

  // Saucer-shaped flatter & wider dome than Sakura Jellyfish
  var bellRx = s * (0.86 - pulse * 0.08);
  var bellRy = s * (1.16 + pulse * 0.12);

  var cHi = tp.bodyHi || '#f0f9ff';
  var cMid = tp.bodyMid || '#7dd3fc';
  var cDark = tp.bodyDark || '#0369a1';
  var cGonad = tp.spot || '#e0f2fe';

  ctx.save();
  var driftTilt = noAnim ? 0 : Math.max(-0.32, Math.min(0.32, ((pl && typeof pl.vx === 'number') ? pl.vx * 0.30 : 0) * drawSign + Math.sin(t * 1.2) * 0.07));
  ctx.translate(0, -0.14 * s);
  ctx.rotate(-Math.PI * 0.5 + driftTilt);

  // 1. Fine hair-like marginal cilia fringe around entire saucer rim (iconic Moon Jelly silhouette!)
  var ciliaCnt = lowDetail ? 8 : 16;
  for (var ci = 0; ci < ciliaCnt; ci++) {
    var cf = (ci / Math.max(1, ciliaCnt - 1)) - 0.5;
    var cy0 = cf * bellRy * 1.88;
    var cLen = s * (0.58 + Math.cos(cf * 2.8) * 0.24);
    var cWave = noAnim ? 0 : Math.sin(t * 3.1 + ci * 0.7) * s * 0.14;
    ctx.beginPath();
    ctx.moveTo(0.06 * s, cy0);
    ctx.quadraticCurveTo(-0.48 * cLen, cy0 + cWave, -cLen, cy0 - cWave * 0.7 + cf * 0.16 * s);
    ctx.strokeStyle = _wcVipExAlpha(cHi, 0.42);
    ctx.lineWidth = Math.max(0.5, s * 0.024);
    ctx.stroke();
  }

  // 2. 4 Gossamer Pearl-White Oral Arms drifting centrally
  var armCnt = lowDetail ? 2 : 4;
  for (var ai = 0; ai < armCnt; ai++) {
    var af = (ai / Math.max(1, armCnt - 1)) - 0.5;
    var ay0 = af * bellRy * 0.56;
    var aLen = s * (1.32 + (ai === 1 || ai === 2 ? 0.22 : 0));
    var w1 = noAnim ? 0 : Math.sin(t * 2.3 + ai * 1.1) * s * 0.18;
    var w2 = noAnim ? 0 : Math.cos(t * 1.9 + ai * 1.4) * s * 0.25;
    ctx.beginPath();
    ctx.moveTo(0.18 * s, ay0 - s * 0.07);
    ctx.bezierCurveTo(-0.35 * aLen, ay0 + w1 - s * 0.05, -0.70 * aLen, ay0 - w2 - s * 0.03, -aLen, ay0 + w1 * 0.6);
    ctx.bezierCurveTo(-0.70 * aLen, ay0 - w2 + s * 0.04, -0.35 * aLen, ay0 + w1 + s * 0.07, 0.18 * s, ay0 + s * 0.07);
    ctx.closePath();
    var ag = ctx.createLinearGradient(0.18 * s, ay0, -aLen, ay0);
    ag.addColorStop(0, _wcVipExAlpha(cMid, 0.52));
    ag.addColorStop(0.55, _wcVipExAlpha(cHi, 0.44));
    ag.addColorStop(1, _wcVipExAlpha('#ffffff', 0.06));
    ctx.fillStyle = ag;
    ctx.fill();
  }

  // 3. Inner Subumbrella Glass Bowl Depth
  ctx.beginPath();
  ctx.ellipse(0.10 * s, 0, bellRx * 0.28, bellRy * 0.92, 0, 0, Math.PI * 2);
  var subG = ctx.createRadialGradient(0.16 * s, 0, 0.05 * s, 0.10 * s, 0, bellRy * 0.94);
  subG.addColorStop(0, _wcVipExAlpha(cDark, 0.44));
  subG.addColorStop(0.65, _wcVipExAlpha(cMid, 0.26));
  subG.addColorStop(1, _wcVipExAlpha(cHi, 0.08));
  ctx.fillStyle = subG;
  ctx.fill();

  // 4. Outer Crystal Saucer Umbrella Dome
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.02 * s, -bellRy);
  ctx.bezierCurveTo(bellRx * 0.72, -bellRy * 1.05, bellRx * 1.18, -bellRy * 0.62, bellRx * 1.18, 0);
  ctx.bezierCurveTo(bellRx * 1.18, bellRy * 0.62, bellRx * 0.72, bellRy * 1.05, 0.02 * s, bellRy);
  ctx.bezierCurveTo(-0.10 * s, bellRy * 0.62, 0.10 * s, bellRy * 0.28, 0.02 * s, 0);
  ctx.bezierCurveTo(0.10 * s, -bellRy * 0.28, -0.10 * s, -bellRy * 0.62, 0.02 * s, -bellRy);
  ctx.closePath();

  var domeG = ctx.createRadialGradient(bellRx * 0.58, -bellRy * 0.30, s * 0.06, bellRx * 0.42, 0, bellRy * 1.15);
  domeG.addColorStop(0, _wcVipExAlpha('#ffffff', 0.86));
  domeG.addColorStop(0.32, _wcVipExAlpha(cHi, 0.58));
  domeG.addColorStop(0.70, _wcVipExAlpha(cMid, 0.44));
  domeG.addColorStop(0.93, _wcVipExAlpha(cDark, 0.38));
  domeG.addColorStop(1, _wcVipExAlpha('#ffffff', 0.72));
  ctx.fillStyle = domeG;
  ctx.fill();

  // Clip inside glass umbrella to draw the 4 Iconic Aurelia Horseshoe Cloverleaf Gonads + branching canals!
  ctx.save();
  ctx.clip();

  // Fine branching radial canals
  if (!lowDetail) {
    ctx.strokeStyle = _wcVipExAlpha('#ffffff', 0.28);
    ctx.lineWidth = 0.65;
    for (var rc = -4; rc <= 4; rc++) {
      ctx.beginPath();
      ctx.moveTo(bellRx * 0.56, rc * bellRy * 0.05);
      ctx.quadraticCurveTo(bellRx * 0.36, rc * bellRy * 0.23, 0.02 * s, rc * bellRy * 0.22);
      ctx.stroke();
    }
  }

  // 4 Iconic Horseshoe-shaped Cloverleaf Rings (signature feature of real Moon Jellyfish!)
  var ringOffsets = [-0.42, -0.15, 0.15, 0.42];
  for (var gi = 0; gi < 4; gi++) {
    var gx = bellRx * (0.50 + (gi === 1 || gi === 2 ? 0.10 : 0.02));
    var gy = ringOffsets[gi] * bellRy;
    ctx.beginPath();
    ctx.arc(gx, gy, s * (0.13 + jet * 0.02), 0.35, Math.PI * 2 - 0.35);
    ctx.strokeStyle = _wcVipExAlpha(cGonad, 0.76 + jet * 0.2);
    ctx.lineWidth = Math.max(1.4, s * 0.085);
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(gx, gy, s * 0.11, 0.45, Math.PI * 2 - 0.45);
    ctx.strokeStyle = _wcVipExAlpha(cDark, 0.45);
    ctx.lineWidth = Math.max(0.7, s * 0.032);
    ctx.stroke();
  }

  // Crisp refractive top glass specular arc
  ctx.beginPath();
  ctx.ellipse(bellRx * 0.74, -bellRy * 0.34, bellRx * 0.24, bellRy * 0.40, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
  ctx.fill();
  ctx.restore();

  // Sharp glass rim outline
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = _wcVipExAlpha('#e0f2fe', 0.85);
  ctx.stroke();
  ctx.restore();

  // 5. VIP Signature: Crisp Moonbeam Diamond Star Glints & Rising Pearl Micro-Bubbles!
  if (!noAnim) {
    var mbCnt = lowDetail ? 2 : 5;
    for (var mbi = 0; mbi < mbCnt; mbi++) {
      var mbu = ((t * 0.42 + mbi * (1 / mbCnt)) % 1);
      var mbx = -0.15 * s - mbu * (1.75 * s);
      var mby = Math.sin(t * 2.2 + mbi * 2.3) * (0.55 * s + mbu * 0.25 * s);
      var mbA = Math.sin(mbu * Math.PI) * 0.88;
      if (mbi % 2 === 0) {
        _wcVipExDrawPearlBubble(ctx, mbx, mby, s * (0.065 + (1 - mbu) * 0.045), '#bae6fd', mbA);
      } else {
        _wcVipExDrawStarGlint(ctx, mbx, mby, s * (0.14 + jet * 0.08), '#ffffff', mbA);
      }
    }
    // Twinkling crystal diamond glints directly on the saucer glass dome
    var tw1 = Math.pow(Math.max(0, Math.sin(t * 3.4)), 3);
    var tw2 = Math.pow(Math.max(0, Math.sin(t * 3.4 + 2.1)), 3);
    _wcVipExDrawStarGlint(ctx, bellRx * 0.92, -bellRy * 0.34, s * (0.16 + tw1 * 0.14), '#ffffff', 0.45 + tw1 * 0.55);
    _wcVipExDrawStarGlint(ctx, bellRx * 0.44, bellRy * 0.54, s * (0.12 + tw2 * 0.12), '#e0f2fe', 0.35 + tw2 * 0.60);
  }

  ctx.restore();
}

// ============================================================
// 2. UBUR-UBUR EMAS PASIFIK 3D (Chrysaora fuscescens — Pacific Sea Nettle)
// Tall striped amber-gold bell + 4 dramatic long spiraling lace ribbons + 10 copper trailing tentacles
// ============================================================
function _wcAqDrawVipGoldenNettle3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal || {};
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.28));
  var s = baseR * 0.96 * scaleMul;
  var t = noAnim ? 0 : phase * 0.44;
  var isClash = (typeof wcPhase === 'string' && wcPhase === 'clash') || flare > 0.25;
  var physPulse = (pl && typeof pl.aqJellyPulse === 'number') ? pl.aqJellyPulse : null;
  var pulse = noAnim ? 0 : (physPulse !== null ? (physPulse * 2 - 1) : Math.sin(t * (isClash ? 3.8 : 2.5)));

  // Taller regal dome bell
  var bellRx = s * (1.12 - pulse * 0.10);
  var bellRy = s * (0.90 + pulse * 0.11);

  var cHi = tp.bodyHi || '#fef3c7';
  var cMid = tp.bodyMid || '#f59e0b';
  var cDark = tp.bodyDark || '#9a3412';
  var cCopper = tp.spot || '#dc2626';

  ctx.save();
  var driftTilt = noAnim ? 0 : Math.max(-0.34, Math.min(0.34, ((pl && typeof pl.vx === 'number') ? pl.vx * 0.34 : 0) * drawSign + Math.sin(t * 1.3) * 0.08));
  ctx.translate(0, -0.22 * s);
  ctx.rotate(-Math.PI * 0.5 + driftTilt);

  // 1. 10 Long Copper-Red Trailing Marginal Tentacles
  var tentCnt = lowDetail ? 5 : 10;
  for (var ti = 0; ti < tentCnt; ti++) {
    var tf = (ti / Math.max(1, tentCnt - 1)) - 0.5;
    var ty0 = tf * bellRy * 1.62;
    var tLen = s * (2.15 + Math.cos(tf * 3.1) * 0.65);
    var w1 = noAnim ? 0 : Math.sin(t * 2.4 + ti * 0.8) * s * 0.28;
    var w2 = noAnim ? 0 : Math.cos(t * 2.0 + ti * 1.1) * s * 0.38;
    ctx.beginPath();
    ctx.moveTo(0.06 * s, ty0);
    ctx.bezierCurveTo(-0.35 * tLen, ty0 + w1, -0.72 * tLen, ty0 - w2, -tLen, ty0 + w1 * 0.7 + tf * 0.18 * s);
    var tg = ctx.createLinearGradient(0.06 * s, ty0, -tLen, ty0);
    tg.addColorStop(0, _wcVipExAlpha(cCopper, 0.72));
    tg.addColorStop(0.55, _wcVipExAlpha(cMid, 0.52));
    tg.addColorStop(1, _wcVipExAlpha(cHi, 0.05));
    ctx.strokeStyle = tg;
    ctx.lineWidth = Math.max(0.65, s * 0.036);
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // 2. 4 Dramatic Long Spiraling Golden-Cream Lace Oral Arms (signature Pacific Sea Nettle drapery!)
  var armCnt = lowDetail ? 2 : 4;
  for (var ai = 0; ai < armCnt; ai++) {
    var af = (ai / Math.max(1, armCnt - 1)) - 0.5;
    var ay0 = af * bellRy * 0.64;
    var aLen = s * (2.25 + (ai === 1 || ai === 2 ? 0.38 : 0));
    var segs = lowDetail ? 7 : 12;
    var topP = [], botP = [];
    for (var si = 0; si <= segs; si++) {
      var u = si / segs;
      var sx = 0.16 * s - u * aLen;
      var sway = noAnim ? 0 : Math.sin(t * 2.4 - u * 4.6 + ai * 1.4) * s * (0.08 + u * 0.30);
      var frill = Math.sin(u * 18.0 - (noAnim ? 0 : t * 4.5) + ai * 1.7) * s * 0.055 * (1 - u * 0.5);
      var hw = s * (0.16 * (1 - u * 0.74) + 0.03) + frill;
      var sy = ay0 * (1 + u * 0.14) + sway;
      topP.push({ x: sx, y: sy - hw });
      botP.push({ x: sx, y: sy + hw });
    }
    ctx.beginPath();
    ctx.moveTo(topP[0].x, topP[0].y);
    for (var k = 1; k < topP.length; k++) ctx.lineTo(topP[k].x, topP[k].y);
    for (var k2 = botP.length - 1; k2 >= 0; k2--) ctx.lineTo(botP[k2].x, botP[k2].y);
    ctx.closePath();
    var ag = ctx.createLinearGradient(0.16 * s, ay0, -aLen, ay0);
    ag.addColorStop(0, _wcVipExAlpha(cDark, 0.72));
    ag.addColorStop(0.28, _wcVipExAlpha(cMid, 0.74));
    ag.addColorStop(0.70, _wcVipExAlpha(cHi, 0.58));
    ag.addColorStop(1, _wcVipExAlpha('#ffffff', 0.10));
    ctx.fillStyle = ag;
    ctx.fill();
    ctx.strokeStyle = _wcVipExAlpha('#fef9c3', 0.65);
    ctx.lineWidth = 0.65;
    ctx.stroke();
  }

  // 3. Inner Deep Amber Subumbrella Cavity
  ctx.beginPath();
  ctx.ellipse(0.12 * s, 0, bellRx * 0.25, bellRy * 0.86, 0, 0, Math.PI * 2);
  ctx.fillStyle = _wcVipExAlpha(cDark, 0.56);
  ctx.fill();

  // 4. Tall Scalloped Amber-Gold Umbrella Bell with Radial Copper Stripes
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.02 * s, -bellRy);
  ctx.bezierCurveTo(bellRx * 0.68, -bellRy * 1.06, bellRx * 1.26, -bellRy * 0.64, bellRx * 1.26, 0);
  ctx.bezierCurveTo(bellRx * 1.26, bellRy * 0.64, bellRx * 0.68, bellRy * 1.06, 0.02 * s, bellRy);
  ctx.bezierCurveTo(-0.08 * s, bellRy * 0.66, 0.12 * s, bellRy * 0.34, 0.0 * s, 0);
  ctx.bezierCurveTo(0.12 * s, -bellRy * 0.34, -0.08 * s, -bellRy * 0.66, 0.02 * s, -bellRy);
  ctx.closePath();

  var bg = ctx.createRadialGradient(bellRx * 0.65, -bellRy * 0.26, s * 0.08, bellRx * 0.45, 0, bellRx * 1.22);
  bg.addColorStop(0, _wcVipExAlpha('#fffbeb', 0.90));
  bg.addColorStop(0.28, _wcVipExAlpha('#fde68a', 0.78));
  bg.addColorStop(0.65, _wcVipExAlpha(cMid, 0.72));
  bg.addColorStop(0.92, _wcVipExAlpha(cDark, 0.76));
  bg.addColorStop(1, _wcVipExAlpha('#fef08a', 0.85));
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Iconic radial amber-copper Chrysaora stripes from apex to rim
  for (var st = -3; st <= 3; st++) {
    ctx.beginPath();
    ctx.moveTo(bellRx * 1.20, st * bellRy * 0.05);
    ctx.quadraticCurveTo(bellRx * 0.62, st * bellRy * 0.27, 0.02 * s, st * bellRy * 0.31);
    ctx.strokeStyle = _wcVipExAlpha(cCopper, 0.44);
    ctx.lineWidth = Math.max(1.2, s * 0.075);
    ctx.stroke();
  }
  // Golden rim trim & top glossy sheen
  ctx.beginPath();
  ctx.ellipse(bellRx * 0.82, -bellRy * 0.32, bellRx * 0.26, bellRy * 0.34, -0.32, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = 1.3;
  ctx.strokeStyle = _wcVipExAlpha('#fde68a', 0.90);
  ctx.stroke();
  ctx.restore();

  // 5. VIP Signature: Shimmering Golden Stardust Trail & Crown Glint on Bell Apex!
  if (!noAnim) {
    var gCnt = lowDetail ? 3 : 7;
    for (var gi2 = 0; gi2 < gCnt; gi2++) {
      var gu = ((t * 0.46 + gi2 * (1 / gCnt)) % 1);
      var gx = -0.25 * s - gu * (2.25 * s);
      var gy = Math.sin(t * 2.5 + gi2 * 1.9) * (0.48 * s + gu * 0.34 * s);
      var ga = Math.sin(gu * Math.PI);
      var gSize = s * (0.10 + (gi2 % 2) * 0.08) * (0.6 + 0.4 * Math.sin(t * 5.0 + gi2));
      _wcVipExDrawStarGlint(ctx, gx, gy, gSize, (gi2 % 2 === 0) ? '#fef08a' : '#ffffff', ga * 0.92);
    }
    var gApex = 0.5 + 0.5 * Math.sin(t * 4.2);
    _wcVipExDrawStarGlint(ctx, bellRx * 1.18, -bellRy * 0.14, s * (0.16 + gApex * 0.12), '#fef9c3', 0.55 + gApex * 0.45);
  }

  ctx.restore();
}

// ============================================================
// 3. UBUR-UBUR POLKADOT LAGUNA 3D (Mastigias papua — Papua/Kakaban Lagoon Jellyfish)
// Plump dome speckled with crisp 3D pearl-white polka dots + 8 bouncy clubbed oral appendages (no stingy strings!)
// ============================================================
function _wcAqDrawVipSpottedLagoonJelly3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal || {};
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.24));
  var s = baseR * 0.96 * scaleMul;
  var t = noAnim ? 0 : phase * 0.48;
  var isClash = (typeof wcPhase === 'string' && wcPhase === 'clash') || flare > 0.25;
  var physPulse = (pl && typeof pl.aqJellyPulse === 'number') ? pl.aqJellyPulse : null;
  var pulse = noAnim ? 0 : (physPulse !== null ? (physPulse * 2 - 1) : Math.sin(t * (isClash ? 3.8 : 2.7)));

  // Plump rounded hemisphere bell
  var bellRx = s * (1.06 - pulse * 0.11);
  var bellRy = s * (0.98 + pulse * 0.12);

  var cHi = tp.bodyHi || '#fde68a';
  var cMid = tp.bodyMid || '#d97706';
  var cDark = tp.bodyDark || '#78350f';
  var cLagoon = tp.spot2 || '#0ea5e9';

  ctx.save();
  var driftTilt = noAnim ? 0 : Math.max(-0.34, Math.min(0.34, ((pl && typeof pl.vx === 'number') ? pl.vx * 0.34 : 0) * drawSign + Math.sin(t * 1.5) * 0.09));
  ctx.translate(0, -0.14 * s);
  ctx.rotate(-Math.PI * 0.5 + driftTilt);

  // 1. 8 Bouncy Club-Tipped Oral Appendages (signature Mastigias papua silhouette!)
  var clubCnt = lowDetail ? 4 : 8;
  for (var ci = 0; ci < clubCnt; ci++) {
    var cf = (ci / Math.max(1, clubCnt - 1)) - 0.5;
    var cy0 = cf * bellRy * 1.18;
    var cLen = s * (1.02 + Math.cos(cf * 2.6) * 0.34);
    var wag = noAnim ? 0 : Math.sin(t * 2.9 + ci * 0.95) * s * 0.16;
    var tipX = 0.08 * s - cLen;
    var tipY = cy0 * 1.08 + wag;

    // Thick ruffled stalk
    ctx.beginPath();
    ctx.moveTo(0.14 * s, cy0);
    ctx.quadraticCurveTo(0.08 * s - cLen * 0.52, cy0 + wag * 0.55, tipX, tipY);
    ctx.strokeStyle = _wcVipExAlpha(cMid, 0.76);
    ctx.lineWidth = Math.max(2.0, s * 0.12);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Lagoon-turquoise crystalline club knob at tip!
    ctx.beginPath();
    ctx.ellipse(tipX - s * 0.06, tipY, s * 0.11, s * 0.075, wag * 0.03, 0, Math.PI * 2);
    ctx.fillStyle = _wcVipExAlpha(cLagoon, 0.88);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 0.75;
    ctx.stroke();
  }

  // 2. Plump Speckled Honey-Amber & Lagoon Rim Bell
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.02 * s, -bellRy);
  ctx.bezierCurveTo(bellRx * 0.66, -bellRy * 1.08, bellRx * 1.24, -bellRy * 0.72, bellRx * 1.24, 0);
  ctx.bezierCurveTo(bellRx * 1.24, bellRy * 0.72, bellRx * 0.66, bellRy * 1.08, 0.02 * s, bellRy);
  ctx.bezierCurveTo(-0.08 * s, bellRy * 0.60, 0.10 * s, bellRy * 0.25, 0.02 * s, 0);
  ctx.bezierCurveTo(0.10 * s, -bellRy * 0.25, -0.08 * s, -bellRy * 0.60, 0.02 * s, -bellRy);
  ctx.closePath();

  var bg = ctx.createRadialGradient(bellRx * 0.64, -bellRy * 0.26, s * 0.06, bellRx * 0.42, 0, bellRx * 1.20);
  bg.addColorStop(0, _wcVipExAlpha(cHi, 0.92));
  bg.addColorStop(0.45, _wcVipExAlpha(cMid, 0.84));
  bg.addColorStop(0.84, _wcVipExAlpha(cDark, 0.84));
  bg.addColorStop(1, _wcVipExAlpha(cLagoon, 0.88));
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Crisp 3D pearl-white polka dots distributed over bell dome
  var spots = [
    [0.92, -0.22, 0.10], [0.88, 0.26, 0.09], [0.64, -0.48, 0.095],
    [0.62, 0.02, 0.11],  [0.64, 0.50, 0.09], [0.34, -0.64, 0.08],
    [0.34, -0.22, 0.095],[0.36, 0.24, 0.095],[0.34, 0.66, 0.08],
    [0.14, -0.44, 0.07], [0.14, 0.44, 0.07]
  ];
  var spLim = lowDetail ? 7 : spots.length;
  for (var si = 0; si < spLim; si++) {
    var sx = bellRx * spots[si][0];
    var sy = bellRy * spots[si][1];
    var sr = s * spots[si][2];
    ctx.beginPath();
    ctx.ellipse(sx, sy, sr * 0.86, sr, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 251, 235, 0.88)';
    ctx.fill();
    ctx.strokeStyle = _wcVipExAlpha(cDark, 0.28);
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }

  // Glossy curved jelly highlight
  ctx.beginPath();
  ctx.ellipse(bellRx * 0.78, -bellRy * 0.34, bellRx * 0.25, bellRy * 0.36, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = 1.4;
  ctx.strokeStyle = _wcVipExAlpha('#bae6fd', 0.90);
  ctx.stroke();
  ctx.restore();

  // 3. VIP Cute Signature: Adorable Blinking Kawaii-Realistic Eyes + Rosy Cheeks + Bouncy Lagoon Bubbles!
  var blinkWave = noAnim ? 1 : Math.sin(t * 1.35);
  var isBlinking = (!noAnim && blinkWave > 0.94);
  for (var eSide = -1; eSide <= 1; eSide += 2) {
    var ex = bellRx * 0.42;
    var ey = eSide * bellRy * 0.30;
    // Soft rosy cheek blush beside eye
    ctx.beginPath();
    ctx.ellipse(ex - s * 0.12, ey + eSide * s * 0.10, s * 0.075, s * 0.115, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(251, 113, 133, 0.46)';
    ctx.fill();

    if (isBlinking) {
      // Happy curved blink arc (^ ^)
      ctx.beginPath();
      ctx.arc(ex, ey, s * 0.09, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.strokeStyle = '#29170a';
      ctx.lineWidth = Math.max(1.2, s * 0.055);
      ctx.lineCap = 'round';
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(ex, ey, s * 0.105, 0, Math.PI * 2);
      ctx.fillStyle = '#1c1008';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + s * 0.032, ey - s * 0.032, s * 0.038, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex - s * 0.025, ey + s * 0.028, s * 0.018, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.fill();
    }
  }
  // Tiny cute happy smile between eyes
  ctx.beginPath();
  ctx.arc(bellRx * 0.28, 0, s * 0.08, Math.PI * 0.65, Math.PI * 1.35);
  ctx.strokeStyle = '#3b1d0a';
  ctx.lineWidth = Math.max(1.0, s * 0.045);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Bouncy turquoise lagoon bubbles popping behind every pump!
  if (!noAnim) {
    var lbCnt = lowDetail ? 2 : 5;
    for (var lbi = 0; lbi < lbCnt; lbi++) {
      var lbu = ((t * 0.52 + lbi * (1 / lbCnt)) % 1);
      var lbx = -0.18 * s - lbu * (1.55 * s);
      var lby = Math.sin(t * 2.8 + lbi * 2.1) * (0.48 * s + lbu * 0.26 * s);
      _wcVipExDrawPearlBubble(ctx, lbx, lby, s * (0.06 + (lbi % 3) * 0.028), '#38bdf8', Math.sin(lbu * Math.PI) * 0.92);
    }
    var spGl = Math.pow(Math.max(0, Math.sin(t * 3.2)), 3);
    _wcVipExDrawStarGlint(ctx, bellRx * 0.96, -bellRy * 0.28, s * (0.15 + spGl * 0.12), '#ffffff', 0.45 + spGl * 0.55);
  }

  ctx.restore();
}

// ============================================================
// 4. UBUR-UBUR SISIR PELANGI 3D (Ctenophora — Rainbow Comb Jelly)
// Elongated glass-crystal lobed body + 4 traveling prismatic rainbow comb-cilia rows!
// ============================================================
function _wcAqDrawVipCrystalCombJelly3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.26));
  var s = baseR * 0.96 * scaleMul;
  var t = noAnim ? 0 : phase * 0.50;
  var physPulse = (pl && typeof pl.aqJellyPulse === 'number') ? pl.aqJellyPulse : null;
  var pulse = noAnim ? 0 : (physPulse !== null ? (physPulse * 2 - 1) : Math.sin(t * 2.4));

  var bodyLen = s * (1.36 + pulse * 0.08);
  var bodyWid = s * (0.86 - pulse * 0.06);

  ctx.save();
  var driftTilt = noAnim ? 0 : Math.max(-0.34, Math.min(0.34, ((pl && typeof pl.vx === 'number') ? pl.vx * 0.32 : 0) * drawSign + Math.sin(t * 1.4) * 0.08));
  ctx.translate(0, -0.06 * s);
  ctx.rotate(-Math.PI * 0.5 + driftTilt);

  // 1. Two delicate trailing feathery tentacles (Ctenophore twin tentacles!)
  for (var side = -1; side <= 1; side += 2) {
    var tLen = s * 1.75;
    var w1 = noAnim ? 0 : Math.sin(t * 2.6 + side) * s * 0.24;
    var w2 = noAnim ? 0 : Math.cos(t * 2.2 - side) * s * 0.30;
    ctx.beginPath();
    ctx.moveTo(-bodyLen * 0.42, side * bodyWid * 0.42);
    ctx.bezierCurveTo(-bodyLen * 0.42 - tLen * 0.38, side * bodyWid * 0.52 + w1, -bodyLen * 0.42 - tLen * 0.72, side * bodyWid * 0.42 - w2, -bodyLen * 0.42 - tLen, side * bodyWid * 0.46 + w1 * 0.7);
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.52)';
    ctx.lineWidth = Math.max(0.7, s * 0.038);
    ctx.stroke();
  }

  // 2. Sculpted Translucent Crystal Vase / Lobed Glass Body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bodyLen * 0.84, 0);
  ctx.bezierCurveTo(bodyLen * 0.84, -bodyWid * 0.86, bodyLen * 0.08, -bodyWid * 1.08, -bodyLen * 0.58, -bodyWid * 0.76);
  ctx.bezierCurveTo(-bodyLen * 0.84, -bodyWid * 0.48, -bodyLen * 0.72, -bodyWid * 0.14, -bodyLen * 0.48, 0);
  ctx.bezierCurveTo(-bodyLen * 0.72, bodyWid * 0.14, -bodyLen * 0.84, bodyWid * 0.48, -bodyLen * 0.58, bodyWid * 0.76);
  ctx.bezierCurveTo(bodyLen * 0.08, bodyWid * 1.08, bodyLen * 0.84, bodyWid * 0.86, bodyLen * 0.84, 0);
  ctx.closePath();

  var glassG = ctx.createRadialGradient(bodyLen * 0.22, -bodyWid * 0.25, s * 0.06, 0, 0, bodyLen * 0.96);
  glassG.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
  glassG.addColorStop(0.32, 'rgba(186, 230, 253, 0.44)');
  glassG.addColorStop(0.68, 'rgba(56, 189, 248, 0.26)');
  glassG.addColorStop(1, 'rgba(15, 23, 42, 0.46)');
  ctx.fillStyle = glassG;
  ctx.fill();

  // Inner glass core organ (stomodaeum)
  ctx.beginPath();
  ctx.ellipse(bodyLen * 0.08, 0, bodyLen * 0.42, bodyWid * 0.24, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(224, 242, 254, 0.34)';
  ctx.fill();

  // 3. 4 Traveling Prismatic Rainbow Comb-Cilia Rows (real Ctenophore diffraction wave!)
  var prismPalette = ['#fef08a', '#25f4ee', '#fb7185', '#4ade80', '#f59e0b', '#38bdf8'];
  var rowOffsets = [-0.66, -0.24, 0.24, 0.66];
  var dotsPerRow = lowDetail ? 6 : 10;
  for (var rIdx = 0; rIdx < rowOffsets.length; rIdx++) {
    var rf = rowOffsets[rIdx];
    for (var di = 0; di < dotsPerRow; di++) {
      var u = di / Math.max(1, dotsPerRow - 1);
      var cx = bodyLen * (0.68 - u * 1.18);
      var arch = Math.sin(u * Math.PI);
      var cy = rf * bodyWid * (0.38 + arch * 0.62);
      var colorIdx = Math.floor((di + (noAnim ? 0 : t * 4.2) + rIdx) % prismPalette.length);
      if (colorIdx < 0) colorIdx += prismPalette.length;
      ctx.beginPath();
      ctx.ellipse(cx, cy, s * 0.065, s * 0.042, 0, 0, Math.PI * 2);
      ctx.fillStyle = prismPalette[colorIdx];
      ctx.fill();
    }
  }

  // Crisp refractive top highlight
  ctx.beginPath();
  ctx.ellipse(bodyLen * 0.26, -bodyWid * 0.38, bodyLen * 0.36, bodyWid * 0.16, -0.18, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.40)';
  ctx.fill();

  ctx.lineWidth = 1.25;
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.88)';
  ctx.stroke();
  ctx.restore();

  // 4. VIP Signature: Traveling Prismatic Star Glints & Rainbow Sparkle Trail!
  if (!noAnim) {
    var pCols = ['#fef08a', '#25f4ee', '#fb7185', '#4ade80', '#f59e0b', '#ffffff'];
    var prCnt = lowDetail ? 3 : 6;
    for (var pri = 0; pri < prCnt; pri++) {
      var pu = ((t * 0.48 + pri * (1 / prCnt)) % 1);
      var px = -bodyLen * 0.35 - pu * (1.85 * s);
      var py = Math.sin(t * 2.6 + pri * 2.0) * (0.46 * s + pu * 0.32 * s);
      var pCol = pCols[(pri + Math.floor(t * 2.2)) % pCols.length];
      _wcVipExDrawStarGlint(ctx, px, py, s * (0.12 + (pri % 2) * 0.06), pCol, Math.sin(pu * Math.PI) * 0.95);
    }
    // Traveling crisp prism flash crest along the crystal body
    var crestU = ((t * 0.65) % 1);
    var crestX = bodyLen * (0.68 - crestU * 1.15);
    var crestY = -bodyWid * 0.46 * Math.sin(crestU * Math.PI);
    _wcVipExDrawStarGlint(ctx, crestX, crestY, s * 0.22, pCols[Math.floor(crestU * pCols.length) % pCols.length], Math.sin(crestU * Math.PI));
  }

  ctx.restore();
}

// ============================================================
// 5. IKAN DORY BLUE TANG 3D (Paracanthurus hepatus — Regal Blue Tang)
// Metallic royal cobalt oval body + iconic curved black palette saddle + vibrant canary-yellow triangular tail
// ============================================================
function _wcAqDrawVipBlueTang3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.22));
  var s = baseR * 0.96 * scaleMul;
  var t = noAnim ? 0 : phase * 0.72;
  var tailWag = noAnim ? 0 : Math.sin(t * 2.2) * s * 0.22;
  var pecFlap = noAnim ? 0 : Math.sin(t * 3.4) * 0.35;

  ctx.save();

  // 1. Vibrant Canary-Yellow Triangular Wedge Tail with Crisp Black Top/Bottom Trim
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-0.78 * s, 0);
  ctx.lineTo(-1.58 * s, -0.62 * s + tailWag);
  ctx.quadraticCurveTo(-1.42 * s, tailWag * 0.5, -1.58 * s, 0.62 * s + tailWag);
  ctx.closePath();
  var tailG = ctx.createLinearGradient(-0.78 * s, 0, -1.58 * s, 0);
  tailG.addColorStop(0, '#facc15');
  tailG.addColorStop(0.65, '#fef08a');
  tailG.addColorStop(1, '#eab308');
  ctx.fillStyle = tailG;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#0f172a';
  ctx.stroke();
  ctx.restore();

  // 2. Dorsal & Anal Cobalt Fins
  ctx.beginPath();
  ctx.moveTo(0.45 * s, -0.58 * s);
  ctx.quadraticCurveTo(-0.22 * s, -1.04 * s, -0.82 * s, -0.34 * s);
  ctx.lineTo(-0.72 * s, -0.22 * s);
  ctx.closePath();
  ctx.fillStyle = '#1d4ed8';
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0.32 * s, 0.56 * s);
  ctx.quadraticCurveTo(-0.24 * s, 0.98 * s, -0.82 * s, 0.32 * s);
  ctx.lineTo(-0.72 * s, 0.20 * s);
  ctx.closePath();
  ctx.fillStyle = '#1e40af';
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // 3. Sculpted 3D Royal Cobalt-Blue Oval Body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.16 * s, 0.04 * s);
  ctx.bezierCurveTo(0.92 * s, -0.78 * s, -0.36 * s, -0.88 * s, -0.92 * s, -0.18 * s);
  ctx.lineTo(-0.92 * s, 0.18 * s);
  ctx.bezierCurveTo(-0.36 * s, 0.88 * s, 0.92 * s, 0.78 * s, 1.16 * s, 0.04 * s);
  ctx.closePath();

  var bodyG = ctx.createRadialGradient(0.35 * s, -0.32 * s, s * 0.08, 0.05 * s, 0, s * 1.22);
  bodyG.addColorStop(0, '#60a5fa');
  bodyG.addColorStop(0.35, '#2563eb');
  bodyG.addColorStop(0.75, '#1d4ed8');
  bodyG.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = bodyG;
  ctx.fill();

  // Clip inside body for the Iconic Curved Black Palette Surgeonfish Marking!
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(0.68 * s, -0.22 * s);
  ctx.bezierCurveTo(0.28 * s, -0.78 * s, -0.45 * s, -0.78 * s, -0.95 * s, -0.18 * s);
  ctx.lineTo(-0.95 * s, 0.20 * s);
  ctx.bezierCurveTo(-0.48 * s, 0.26 * s, 0.16 * s, 0.18 * s, 0.42 * s, -0.02 * s);
  ctx.bezierCurveTo(0.18 * s, -0.36 * s, -0.36 * s, -0.36 * s, -0.52 * s, -0.10 * s);
  ctx.bezierCurveTo(-0.22 * s, -0.52 * s, 0.34 * s, -0.54 * s, 0.68 * s, -0.22 * s);
  ctx.closePath();
  ctx.fillStyle = '#090d16';
  ctx.fill();

  // Bright cobalt inner "palette" window
  ctx.beginPath();
  ctx.ellipse(-0.08 * s, -0.12 * s, 0.36 * s, 0.18 * s, -0.08, 0, Math.PI * 2);
  ctx.fillStyle = '#2563eb';
  ctx.fill();

  // 3D top dorsal glossy highlight
  ctx.beginPath();
  ctx.ellipse(0.18 * s, -0.44 * s, 0.62 * s, 0.18 * s, -0.12, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(191, 219, 254, 0.30)';
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = 1.25;
  ctx.strokeStyle = '#93c5fd';
  ctx.stroke();
  ctx.restore();

  // 4. Flapping Translucent Canary-Yellow Pectoral Fin
  ctx.save();
  ctx.translate(0.18 * s, 0.18 * s);
  ctx.rotate(0.28 + pecFlap);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-0.34 * s, 0.38 * s, -0.54 * s, 0.12 * s);
  ctx.quadraticCurveTo(-0.30 * s, -0.10 * s, 0, 0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(250, 204, 21, 0.84)';
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.restore();

  // 5. Expressive Glossy 3D Eye, Cute Smile & VIP Bubble/Sparkle Accent
  _wcVipExDrawGlossyEye(ctx, 0.66 * s, -0.12 * s, s * 0.18, '#facc15', '#fef9c3');
  ctx.beginPath();
  ctx.moveTo(1.12 * s, 0.08 * s);
  ctx.quadraticCurveTo(0.96 * s, 0.15 * s, 0.86 * s, 0.10 * s);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  ctx.stroke();

  if (!noAnim && !lowDetail) {
    var dtGl = Math.pow(Math.max(0, Math.sin(t * 2.6)), 3);
    _wcVipExDrawStarGlint(ctx, -1.34 * s, -0.26 * s + tailWag * 0.6, s * (0.12 + dtGl * 0.10), '#fef08a', 0.40 + dtGl * 0.60);
    var dbU = ((t * 0.45) % 1);
    _wcVipExDrawPearlBubble(ctx, 1.18 * s + dbU * 0.35 * s, -0.10 * s - dbU * 0.85 * s, s * (0.055 + dbU * 0.03), '#bae6fd', Math.sin(dbU * Math.PI) * 0.85);
  }

  ctx.restore();
}

// ============================================================
// 6. IKAN LAYARAN MOORISH IDOL 3D (Zanclus cornutus)
// Tall velvet-black, pearl-white & lemon-yellow banded disc + dramatic long trailing white dorsal pennant banner!
// ============================================================
function _wcAqDrawVipMoorishIdol3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.26));
  var s = baseR * 0.94 * scaleMul;
  var t = noAnim ? 0 : phase * 0.62;
  var wag = noAnim ? 0 : Math.sin(t * 1.9) * s * 0.24;

  ctx.save();

  // 1. Iconic Long Flowing White Dorsal Pennant Streamer (trails far behind with silk wave!)
  ctx.save();
  var w1 = noAnim ? 0 : Math.sin(t * 2.2) * s * 0.26;
  var w2 = noAnim ? 0 : Math.cos(t * 1.8) * s * 0.34;
  ctx.beginPath();
  ctx.moveTo(0.32 * s, -0.82 * s);
  ctx.bezierCurveTo(-0.35 * s, -1.68 * s + w1, -1.25 * s, -1.52 * s - w2, -2.05 * s, -0.88 * s + w1);
  ctx.bezierCurveTo(-1.32 * s, -1.26 * s - w2 * 0.8, -0.52 * s, -1.24 * s + w1 * 0.7, -0.18 * s, -0.66 * s);
  ctx.closePath();
  var penG = ctx.createLinearGradient(0.28 * s, -0.82 * s, -2.05 * s, -0.88 * s);
  penG.addColorStop(0, '#ffffff');
  penG.addColorStop(0.65, '#f8fafc');
  penG.addColorStop(1, 'rgba(255, 255, 255, 0.22)');
  ctx.fillStyle = penG;
  ctx.fill();
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.75)';
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.restore();

  // 2. Crisp Black Crescent Caudal Tail
  ctx.beginPath();
  ctx.moveTo(-0.74 * s, 0);
  ctx.lineTo(-1.32 * s, -0.52 * s + wag);
  ctx.quadraticCurveTo(-1.12 * s, wag * 0.4, -1.32 * s, 0.52 * s + wag);
  ctx.closePath();
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // 3. Tall Sculpted Moorish Idol Disc Body + Pointed Snout
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.24 * s, 0.14 * s); // pointed snout tip
  ctx.quadraticCurveTo(0.84 * s, -0.06 * s, 0.56 * s, -0.64 * s);
  ctx.bezierCurveTo(0.26 * s, -1.04 * s, -0.44 * s, -0.96 * s, -0.80 * s, -0.18 * s);
  ctx.lineTo(-0.80 * s, 0.18 * s);
  ctx.bezierCurveTo(-0.42 * s, 1.02 * s, 0.34 * s, 1.06 * s, 0.70 * s, 0.46 * s);
  ctx.quadraticCurveTo(0.94 * s, 0.32 * s, 1.24 * s, 0.14 * s);
  ctx.closePath();

  // Pearl-white base
  var baseG = ctx.createLinearGradient(0, -s, 0, s);
  baseG.addColorStop(0, '#ffffff');
  baseG.addColorStop(0.55, '#f1f5f9');
  baseG.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = baseG;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Warm lemon-yellow posterior band
  ctx.fillStyle = '#fde047';
  ctx.fillRect(-0.56 * s, -1.10 * s, 0.52 * s, 2.20 * s);

  // Two bold velvet-black vertical bands
  ctx.fillStyle = '#0b0f19';
  ctx.beginPath();
  ctx.moveTo(0.70 * s, -1.10 * s);
  ctx.lineTo(0.22 * s, -1.10 * s);
  ctx.lineTo(0.14 * s, 1.10 * s);
  ctx.lineTo(0.66 * s, 1.10 * s);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-0.34 * s, -1.10 * s);
  ctx.lineTo(-0.88 * s, -1.10 * s);
  ctx.lineTo(-0.88 * s, 1.10 * s);
  ctx.lineTo(-0.42 * s, 1.10 * s);
  ctx.closePath();
  ctx.fill();

  // Iconic bright orange saddle on snout
  ctx.beginPath();
  ctx.ellipse(0.96 * s, 0.08 * s, 0.18 * s, 0.10 * s, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = '#f97316';
  ctx.fill();

  // Soft 3D cylindrical dome sheen
  ctx.beginPath();
  ctx.ellipse(0.06 * s, -0.42 * s, 0.55 * s, 0.24 * s, -0.15, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = 1.25;
  ctx.strokeStyle = '#e2e8f0';
  ctx.stroke();
  ctx.restore();

  // 4. Glossy Eye positioned cleanly in the front black band + Silk Pennant Pearl Glints
  _wcVipExDrawGlossyEye(ctx, 0.46 * s, -0.16 * s, s * 0.15, '#fde047', '#ffffff');
  if (!noAnim && !lowDetail) {
    var miGl = Math.pow(Math.max(0, Math.sin(t * 2.8 + 1.0)), 3);
    _wcVipExDrawStarGlint(ctx, -1.18 * s, -1.24 * s, s * (0.14 + miGl * 0.12), '#ffffff', 0.45 + miGl * 0.55);
    _wcVipExDrawStarGlint(ctx, -1.78 * s, -0.96 * s, s * (0.10 + (1 - miGl) * 0.08), '#fef08a', 0.35 + (1 - miGl) * 0.55);
  }

  ctx.restore();
}

// ============================================================
// 7. IKAN MANDARIN PSYCHEDELIC 3D (Synchiropus splendidus — Mandarinfish)
// Plump velvety body with crisp sapphire-blue, reef-orange & emerald labyrinth bands + tall flag-like dorsal crest!
// ============================================================
function _wcAqDrawVipMandarinfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.24));
  var s = baseR * 0.96 * scaleMul;
  var t = noAnim ? 0 : phase * 0.65;
  var tailWag = noAnim ? 0 : Math.sin(t * 2.1) * s * 0.20;
  var finFlutter = noAnim ? 0 : Math.sin(t * 3.8) * 0.28;

  ctx.save();

  // 1. Rounded Fan Tail in Cobalt Blue & Reef Orange
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-0.74 * s, 0);
  ctx.bezierCurveTo(-1.16 * s, -0.58 * s + tailWag, -1.62 * s, -0.44 * s + tailWag, -1.60 * s, tailWag * 0.7);
  ctx.bezierCurveTo(-1.62 * s, 0.44 * s + tailWag, -1.16 * s, 0.58 * s + tailWag, -0.74 * s, 0);
  ctx.closePath();
  var tg = ctx.createRadialGradient(-1.10 * s, tailWag * 0.4, s * 0.1, -1.16 * s, tailWag * 0.4, s * 0.62);
  tg.addColorStop(0, '#f97316');
  tg.addColorStop(0.55, '#0284c7');
  tg.addColorStop(1, '#1d4ed8');
  ctx.fillStyle = tg;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#38bdf8';
  ctx.stroke();
  ctx.restore();

  // 2. Iconic Tall Flag-Like Anterior Dorsal Spine Crest + Soft Rear Dorsal
  ctx.beginPath();
  ctx.moveTo(0.46 * s, -0.34 * s);
  ctx.quadraticCurveTo(0.26 * s, -1.24 * s, -0.22 * s, -0.82 * s + tailWag * 0.35);
  ctx.lineTo(0.06 * s, -0.40 * s);
  ctx.closePath();
  var dg = ctx.createLinearGradient(0.32 * s, -1.15 * s, 0.08 * s, -0.35 * s);
  dg.addColorStop(0, '#fb923c');
  dg.addColorStop(0.55, '#0ea5e9');
  dg.addColorStop(1, '#16a34a');
  ctx.fillStyle = dg;
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Rear dorsal & anal fins
  ctx.beginPath();
  ctx.moveTo(-0.02 * s, -0.42 * s);
  ctx.quadraticCurveTo(-0.46 * s, -0.84 * s, -0.86 * s, -0.26 * s);
  ctx.lineTo(-0.74 * s, -0.14 * s);
  ctx.closePath();
  ctx.fillStyle = '#ea580c';
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0.04 * s, 0.44 * s);
  ctx.quadraticCurveTo(-0.44 * s, 0.82 * s, -0.86 * s, 0.24 * s);
  ctx.lineTo(-0.74 * s, 0.14 * s);
  ctx.closePath();
  ctx.fillStyle = '#0284c7';
  ctx.fill();
  ctx.strokeStyle = '#fb923c';
  ctx.lineWidth = 1.0;
  ctx.stroke();

  // 3. Plump Smooth 3D Body with Mandarin Labyrinth Swirls
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.12 * s, 0.06 * s);
  ctx.bezierCurveTo(0.86 * s, -0.58 * s, -0.28 * s, -0.60 * s, -0.86 * s, -0.18 * s);
  ctx.lineTo(-0.86 * s, 0.18 * s);
  ctx.bezierCurveTo(-0.28 * s, 0.64 * s, 0.86 * s, 0.62 * s, 1.12 * s, 0.06 * s);
  ctx.closePath();

  var bg = ctx.createRadialGradient(0.32 * s, -0.22 * s, s * 0.08, 0, 0, s * 1.15);
  bg.addColorStop(0, '#fb923c');
  bg.addColorStop(0.50, '#ea580c');
  bg.addColorStop(1, '#9a3412');
  ctx.fillStyle = bg;
  ctx.fill();

  // Clip & paint bold cobalt-blue & emerald psychedelic bands with crisp dark borders
  ctx.save();
  ctx.clip();
  var bands = [
    [0.54, -0.56, 0.30, 0.62, '#0ea5e9'],
    [0.14, -0.58, -0.14, 0.60, '#10b981'],
    [-0.28, -0.54, -0.54, 0.56, '#2563eb']
  ];
  for (var bi = 0; bi < bands.length; bi++) {
    var bd = bands[bi];
    ctx.beginPath();
    ctx.moveTo(bd[0] * s, bd[1] * s);
    ctx.bezierCurveTo((bd[0] - 0.18) * s, -0.05 * s, (bd[2] + 0.18) * s, 0.12 * s, bd[2] * s, bd[3] * s);
    ctx.strokeStyle = '#0b1120';
    ctx.lineWidth = s * 0.24;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.strokeStyle = bd[4];
    ctx.lineWidth = s * 0.15;
    ctx.stroke();
  }
  // Glossy wet skin highlight
  ctx.beginPath();
  ctx.ellipse(0.24 * s, -0.32 * s, 0.56 * s, 0.14 * s, -0.08, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.30)';
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#38bdf8';
  ctx.stroke();
  ctx.restore();

  // 4. Fluttering Translucent Cyan-Orange Pectoral Fan Fin
  ctx.save();
  ctx.translate(0.24 * s, 0.22 * s);
  ctx.rotate(0.24 + finFlutter);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-0.28 * s, 0.38 * s, -0.50 * s, 0.14 * s);
  ctx.quadraticCurveTo(-0.26 * s, -0.12 * s, 0, 0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
  ctx.fill();
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();

  // 5. Large Ruby-Gold Expressive Eye + Iridescent Reef Sparkles
  _wcVipExDrawGlossyEye(ctx, 0.68 * s, -0.12 * s, s * 0.19, '#ef4444', '#fef08a');
  if (!noAnim && !lowDetail) {
    var mnGl = 0.5 + 0.5 * Math.sin(t * 3.0);
    _wcVipExDrawStarGlint(ctx, 0.24 * s, -0.92 * s, s * (0.12 + mnGl * 0.10), '#38bdf8', 0.45 + mnGl * 0.55);
    _wcVipExDrawStarGlint(ctx, -1.26 * s, 0.12 * s + tailWag * 0.5, s * (0.11 + (1 - mnGl) * 0.09), '#fef08a', 0.40 + (1 - mnGl) * 0.55);
  }

  ctx.restore();
}

// ============================================================
// 8. IKAN DISCUS TURQUOISE ROYAL 3D [BESAR] (Symphysodon aequifasciatus)
// Regal circular disc silhouette + striated metallic turquoise waves over warm terracotta red + ruby-red eye!
// ============================================================
function _wcAqDrawVipEmperorDiscus3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var scaleMul = Math.max(1.0, Math.min(1.65, Number(spec.scale) || 1.32));
  var s = baseR * 0.95 * scaleMul;
  var t = noAnim ? 0 : phase * 0.56;
  var tailWag = noAnim ? 0 : Math.sin(t * 2.0) * s * 0.16;

  ctx.save();

  // 1. Translucent Fan Caudal Tail
  ctx.beginPath();
  ctx.moveTo(-0.84 * s, 0);
  ctx.lineTo(-1.38 * s, -0.44 * s + tailWag);
  ctx.quadraticCurveTo(-1.46 * s, tailWag * 0.5, -1.38 * s, 0.44 * s + tailWag);
  ctx.closePath();
  var tg = ctx.createLinearGradient(-0.84 * s, 0, -1.42 * s, 0);
  tg.addColorStop(0, 'rgba(56, 189, 248, 0.62)');
  tg.addColorStop(1, 'rgba(224, 242, 254, 0.18)');
  ctx.fillStyle = tg;
  ctx.fill();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // 2. Full Circular Discus Dorsal & Anal Halo Fins (signature Discus silhouette!)
  ctx.beginPath();
  ctx.arc(-0.04 * s, 0, 1.06 * s, -Math.PI * 0.74, Math.PI * 0.74, true);
  ctx.arc(-0.04 * s, 0, 1.06 * s, -Math.PI * 0.74, -Math.PI * 0.18, false);
  // Simpler crisp halo ring behind main disc
  ctx.beginPath();
  ctx.ellipse(-0.08 * s, 0, 0.98 * s, 1.08 * s, 0, 0, Math.PI * 2);
  var haloG = ctx.createRadialGradient(0.1 * s, -0.2 * s, s * 0.45, -0.08 * s, 0, s * 1.10);
  haloG.addColorStop(0, '#9a3412');
  haloG.addColorStop(0.78, '#dc2626');
  haloG.addColorStop(0.92, '#0ea5e9');
  haloG.addColorStop(1, '#38bdf8');
  ctx.fillStyle = haloG;
  ctx.fill();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = '#7dd3fc';
  ctx.stroke();

  // 3. Sculpted 3D Circular Discus Body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.06 * s, 0.04 * s);
  ctx.bezierCurveTo(0.86 * s, -0.84 * s, -0.58 * s, -0.96 * s, -0.90 * s, 0);
  ctx.bezierCurveTo(-0.58 * s, 0.96 * s, 0.86 * s, 0.84 * s, 1.06 * s, 0.04 * s);
  ctx.closePath();

  var bodyG = ctx.createRadialGradient(0.32 * s, -0.28 * s, s * 0.10, 0, 0, s * 1.08);
  bodyG.addColorStop(0, '#fb923c');
  bodyG.addColorStop(0.45, '#dc2626');
  bodyG.addColorStop(0.85, '#991b1b');
  bodyG.addColorStop(1, '#450a0a');
  ctx.fillStyle = bodyG;
  ctx.fill();

  // Clip inside Discus disc for Striated Metallic Turquoise Wave Patterns!
  ctx.save();
  ctx.clip();
  var waveCount = lowDetail ? 5 : 8;
  for (var wi = 0; wi < waveCount; wi++) {
    var wf = (wi / (waveCount - 1)) - 0.5;
    var wy = wf * 1.56 * s;
    ctx.beginPath();
    ctx.moveTo(-0.92 * s, wy);
    ctx.bezierCurveTo(-0.32 * s, wy - 0.14 * s, 0.28 * s, wy + 0.14 * s, 0.98 * s, wy * 0.72);
    ctx.strokeStyle = (wi % 2 === 0) ? 'rgba(56, 189, 248, 0.82)' : 'rgba(45, 212, 191, 0.78)';
    ctx.lineWidth = Math.max(1.5, s * 0.095);
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Soft 3D dome highlight
  ctx.beginPath();
  ctx.ellipse(0.18 * s, -0.44 * s, 0.52 * s, 0.20 * s, -0.14, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = 1.25;
  ctx.strokeStyle = '#7dd3fc';
  ctx.stroke();
  ctx.restore();

  // 4. Signature Glowing Ruby-Red Discus Eye + Royal Turquoise Diamond Shimmer
  _wcVipExDrawGlossyEye(ctx, 0.60 * s, -0.14 * s, s * 0.165, '#ef4444', '#fca5a5');
  if (!noAnim && !lowDetail) {
    var dsGl = Math.pow(Math.max(0, Math.sin(t * 2.5)), 2);
    _wcVipExDrawStarGlint(ctx, -0.12 * s, -0.86 * s, s * (0.14 + dsGl * 0.10), '#e0f2fe', 0.45 + dsGl * 0.55);
    _wcVipExDrawStarGlint(ctx, -0.44 * s, 0.58 * s, s * (0.11 + (1 - dsGl) * 0.09), '#7dd3fc', 0.40 + (1 - dsGl) * 0.55);
  }

  ctx.restore();
}

// ============================================================
// 9. IKAN ANGLERFISH LENTERA 3D (Melanocetus — Deep-Sea Lantern Anglerfish)
// Expressive living deep-sea predator: breathing articulated underbite jaw, translucent fangs,
// swaying springy fishing-rod illicium, pulsing bioluminescent esca bulb casting warm rim-light onto face!
// ============================================================
function _wcAqDrawVipAnglerfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.28));
  var s = baseR * 0.94 * scaleMul;
  var t = noAnim ? 0 : phase * 0.62;
  var isClash = (typeof wcPhase === 'string' && wcPhase === 'clash') || flare > 0.25;

  // Living organic motions: breathing jaw, tail sweep, rowing pectoral paddle, springy lantern sway, lantern pulse
  var breath = noAnim ? 0 : (0.5 + 0.5 * Math.sin(t * 1.8));
  var jawOpen = isClash ? (0.28 + Math.abs(Math.sin(t * 4.2)) * 0.24) : (0.06 + breath * 0.10);
  var tailWag = noAnim ? 0 : Math.sin(t * (isClash ? 3.2 : 2.0)) * s * 0.22;
  var pecRow = noAnim ? 0 : Math.sin(t * 2.6 + 0.5) * 0.34;
  var lurePulse = noAnim ? 0.6 : (0.55 + 0.45 * Math.sin(t * (isClash ? 4.4 : 2.3)));
  var lureSwayX = noAnim ? 0 : Math.sin(t * 1.9 - 0.8) * s * 0.14;
  var lureSwayY = noAnim ? 0 : Math.cos(t * 1.6 - 0.4) * s * 0.12;
  var isBlink = (!noAnim && !isClash && Math.sin(t * 0.95) > 0.96);

  // Lantern bulb (esca) world-local coordinates dangling gracefully in front of snout
  var bulbX = 1.48 * s + lureSwayX;
  var bulbY = -0.34 * s + lureSwayY;

  ctx.save();
  // Slight shift left so the forward-dangling lantern balances visually over center
  ctx.translate(-0.18 * s, 0.04 * s);

  // 1. Translucent Ribbed Caudal Fan Tail
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-0.76 * s, 0.02 * s);
  ctx.bezierCurveTo(-1.14 * s, -0.54 * s + tailWag, -1.56 * s, -0.46 * s + tailWag, -1.58 * s, tailWag * 0.7);
  ctx.bezierCurveTo(-1.56 * s, 0.48 * s + tailWag, -1.14 * s, 0.56 * s + tailWag, -0.76 * s, 0.08 * s);
  ctx.closePath();
  var tailG = ctx.createLinearGradient(-0.76 * s, 0, -1.58 * s, 0);
  tailG.addColorStop(0, 'rgba(30, 41, 59, 0.88)');
  tailG.addColorStop(0.55, 'rgba(71, 85, 105, 0.62)');
  tailG.addColorStop(1, 'rgba(148, 163, 184, 0.24)');
  ctx.fillStyle = tailG;
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.48)';
  ctx.lineWidth = 0.85;
  ctx.stroke();
  if (!lowDetail) {
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.28)';
    ctx.lineWidth = 0.7;
    for (var tr = -2; tr <= 2; tr++) {
      ctx.beginPath();
      ctx.moveTo(-0.80 * s, 0.04 * s);
      ctx.quadraticCurveTo(-1.18 * s, tr * 0.14 * s + tailWag * 0.5, -1.50 * s, tr * 0.18 * s + tailWag * 0.85);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 2. Ribbed Rear Dorsal & Anal Fins
  ctx.beginPath();
  ctx.moveTo(-0.22 * s, -0.54 * s);
  ctx.quadraticCurveTo(-0.62 * s, -0.96 * s + tailWag * 0.25, -0.92 * s, -0.26 * s);
  ctx.lineTo(-0.78 * s, -0.14 * s);
  ctx.closePath();
  ctx.fillStyle = 'rgba(30, 41, 59, 0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-0.18 * s, 0.54 * s);
  ctx.quadraticCurveTo(-0.56 * s, 0.90 * s + tailWag * 0.25, -0.88 * s, 0.26 * s);
  ctx.lineTo(-0.74 * s, 0.16 * s);
  ctx.closePath();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // 3. Sculpted Plump 3D Deep-Sea Anglerfish Body & Head (with dynamic warm lantern rim-light!)
  ctx.save();
  ctx.beginPath();
  // Upper snout -> rounded high forehead -> stout deep-sea back -> narrow tail peduncle
  ctx.moveTo(0.84 * s, 0.04 * s);
  ctx.bezierCurveTo(0.76 * s, -0.66 * s, 0.12 * s, -0.86 * s, -0.44 * s, -0.56 * s);
  ctx.quadraticCurveTo(-0.78 * s, -0.36 * s, -0.90 * s, -0.10 * s);
  ctx.lineTo(-0.90 * s, 0.14 * s);
  ctx.quadraticCurveTo(-0.68 * s, 0.56 * s, -0.14 * s, 0.68 * s);
  // Muscular underside leading to jaw hinge
  ctx.bezierCurveTo(0.32 * s, 0.74 * s, 0.64 * s, 0.54 * s, 0.78 * s, 0.28 * s);
  ctx.closePath();

  var bodyG = ctx.createRadialGradient(0.42 * s, -0.26 * s, s * 0.08, -0.06 * s, 0.04 * s, s * 1.18);
  bodyG.addColorStop(0, '#526075');
  bodyG.addColorStop(0.35, '#2b3648');
  bodyG.addColorStop(0.72, '#171e2c');
  bodyG.addColorStop(1, '#090d16');
  ctx.fillStyle = bodyG;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Subtle organic deep-sea skin mottling & lateral line sensory dots
  if (!lowDetail) {
    var skinDots = [
      [-0.36, -0.22, 0.075], [-0.14, -0.34, 0.085], [0.12, -0.42, 0.07],
      [-0.48, 0.14, 0.065],  [-0.22, 0.28, 0.08],   [0.06, 0.36, 0.075],
      [-0.08, -0.04, 0.06],  [0.24, -0.10, 0.055]
    ];
    for (var sd = 0; sd < skinDots.length; sd++) {
      ctx.beginPath();
      ctx.ellipse(skinDots[sd][0] * s, skinDots[sd][1] * s, skinDots[sd][2] * s * 1.2, skinDots[sd][2] * s * 0.85, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(100, 116, 139, 0.24)';
      ctx.fill();
    }
  }

  // DYNAMIC WARM RIM-LIGHT cast from the glowing esca lantern onto the Anglerfish's forehead & face!
  var rimG = ctx.createRadialGradient(0.95 * s, -0.28 * s, s * 0.05, 0.72 * s, -0.22 * s, s * 0.92);
  rimG.addColorStop(0, _wcVipExAlpha('#fef08a', 0.44 * lurePulse));
  rimG.addColorStop(0.45, _wcVipExAlpha('#f59e0b', 0.22 * lurePulse));
  rimG.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = rimG;
  ctx.fill();

  // Subtle wet dorsal specular crescent
  ctx.beginPath();
  ctx.ellipse(0.16 * s, -0.52 * s, 0.46 * s, 0.14 * s, -0.22, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.18)';
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = 1.2;
  ctx.strokeStyle = _wcVipExAlpha('#94a3b8', 0.55);
  ctx.stroke();
  ctx.restore();

  // 4. Articulated Breathing Underbite Mouth & Translucent Curved Fangs
  ctx.save();
  // Dark mouth interior cavity
  ctx.beginPath();
  ctx.moveTo(0.84 * s, 0.04 * s);
  ctx.quadraticCurveTo(0.46 * s, 0.12 * s, 0.34 * s, 0.28 * s);
  ctx.quadraticCurveTo(0.62 * s, (0.36 + jawOpen * 0.55) * s, 0.96 * s, (0.20 + jawOpen * 0.70) * s);
  ctx.closePath();
  ctx.fillStyle = '#1f0912';
  ctx.fill();

  // Articulated lower underbite jaw rotating cleanly around jaw hinge
  ctx.save();
  ctx.translate(0.32 * s, 0.30 * s);
  ctx.rotate(jawOpen * 0.52);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(0.32 * s, 0.26 * s, 0.68 * s, -0.02 * s);
  ctx.quadraticCurveTo(0.62 * s, -0.14 * s, 0.46 * s, -0.08 * s);
  ctx.quadraticCurveTo(0.22 * s, 0.02 * s, 0, -0.04 * s);
  ctx.closePath();
  var jawG = ctx.createLinearGradient(0, -0.10 * s, 0.66 * s, 0.20 * s);
  jawG.addColorStop(0, '#1e293b');
  jawG.addColorStop(0.65, '#334155');
  jawG.addColorStop(1, '#475569');
  ctx.fillStyle = jawG;
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
  ctx.lineWidth = 1.0;
  ctx.stroke();

  // Translucent sharp curved lower fangs pointing inward (catching warm lantern gold tint!)
  var lowerTeeth = [
    [0.62, -0.06, 0.18], [0.50, -0.02, 0.22], [0.36, 0.01, 0.17], [0.22, 0.02, 0.13]
  ];
  for (var lt = 0; lt < lowerTeeth.length; lt++) {
    var tx = lowerTeeth[lt][0] * s;
    var ty = lowerTeeth[lt][1] * s;
    var th = lowerTeeth[lt][2] * s;
    ctx.beginPath();
    ctx.moveTo(tx - 0.036 * s, ty);
    ctx.quadraticCurveTo(tx - 0.02 * s, ty - th * 0.72, tx - 0.06 * s, ty - th);
    ctx.quadraticCurveTo(tx + 0.01 * s, ty - th * 0.62, tx + 0.032 * s, ty);
    ctx.closePath();
    ctx.fillStyle = _wcVipExAlpha('#fef9c3', 0.88);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 0.55;
    ctx.stroke();
  }
  ctx.restore();

  // Upper jaw delicate fangs
  var upperTeeth = [[0.78, 0.06, 0.12], [0.64, 0.09, 0.15], [0.50, 0.12, 0.12]];
  for (var ut = 0; ut < upperTeeth.length; ut++) {
    var ux = upperTeeth[ut][0] * s;
    var uy = upperTeeth[ut][1] * s;
    var uh = upperTeeth[ut][2] * s;
    ctx.beginPath();
    ctx.moveTo(ux - 0.028 * s, uy);
    ctx.lineTo(ux - 0.04 * s, uy + uh);
    ctx.lineTo(ux + 0.024 * s, uy);
    ctx.closePath();
    ctx.fillStyle = 'rgba(254, 249, 195, 0.82)';
    ctx.fill();
  }
  ctx.restore();

  // 5. Rowing Translucent Pectoral Paddle Fin
  ctx.save();
  ctx.translate(-0.02 * s, 0.22 * s);
  ctx.rotate(0.20 + pecRow);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-0.22 * s, 0.34 * s, -0.52 * s, 0.28 * s, -0.50 * s, 0.04 * s);
  ctx.quadraticCurveTo(-0.26 * s, -0.10 * s, 0, 0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(71, 85, 105, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.62)';
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.restore();

  // 6. Expressive Deep-Sea Glossy Eye + Furrowed Brow Ridge (with natural blinking!)
  var eyeX = 0.50 * s;
  var eyeY = -0.22 * s;
  var eyeR = s * 0.165;
  if (isBlink) {
    ctx.beginPath();
    ctx.moveTo(eyeX - eyeR, eyeY);
    ctx.quadraticCurveTo(eyeX, eyeY + eyeR * 0.45, eyeX + eyeR, eyeY);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.stroke();
  } else {
    _wcVipExDrawGlossyEye(ctx, eyeX, eyeY, eyeR, isClash ? '#f59e0b' : '#2dd4bf', '#fef9c3');
  }
  // Expressive brow ridge (gives personality & life!)
  ctx.beginPath();
  ctx.moveTo(eyeX - eyeR * 1.1, eyeY - eyeR * 0.85);
  ctx.quadraticCurveTo(eyeX, eyeY - eyeR * (isClash ? 0.55 : 1.15), eyeX + eyeR * 1.15, eyeY - eyeR * (isClash ? 0.45 : 0.72));
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = Math.max(1.3, s * 0.065);
  ctx.lineCap = 'round';
  ctx.stroke();

  // 7. Curved Springy Fishing Rod Stalk (Illicium) arching from Forehead to Esca Bulb
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.40 * s, -0.56 * s);
  ctx.bezierCurveTo(0.74 * s, -1.14 * s + lureSwayY * 0.4, 1.38 * s + lureSwayX * 0.6, -1.04 * s + lureSwayY * 0.7, bulbX, bulbY - 0.12 * s);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = Math.max(2.0, s * 0.085);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Warm lantern-lit underside highlight along the fishing stalk
  ctx.beginPath();
  ctx.moveTo(0.46 * s, -0.58 * s);
  ctx.bezierCurveTo(0.78 * s, -1.08 * s + lureSwayY * 0.4, 1.34 * s + lureSwayX * 0.6, -0.98 * s + lureSwayY * 0.7, bulbX, bulbY - 0.12 * s);
  ctx.strokeStyle = _wcVipExAlpha('#fde68a', 0.45 * lurePulse);
  ctx.lineWidth = Math.max(0.85, s * 0.032);
  ctx.stroke();
  ctx.restore();

  // 8. Living Bioluminescent Lantern Bulb (Esca) + Crisp Light Rays + Tiny Attracted Plankton Motes!
  ctx.save();
  // Subtle clean localized warm-gold illumination halo (tight & natural, NOT blurry AI neon!)
  var haloR = s * (0.46 + lurePulse * 0.14);
  var hG = ctx.createRadialGradient(bulbX, bulbY, s * 0.04, bulbX, bulbY, haloR);
  hG.addColorStop(0, _wcVipExAlpha('#ffffff', 0.85 * lurePulse));
  hG.addColorStop(0.32, _wcVipExAlpha('#fef08a', 0.56 * lurePulse));
  hG.addColorStop(0.68, _wcVipExAlpha('#f59e0b', 0.18 * lurePulse));
  hG.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.beginPath();
  ctx.arc(bulbX, bulbY, haloR, 0, Math.PI * 2);
  ctx.fillStyle = hG;
  ctx.fill();

  // Tiny bioluminescent lure filaments dangling beneath bulb
  if (!lowDetail) {
    for (var lf = -1; lf <= 1; lf++) {
      ctx.beginPath();
      ctx.moveTo(bulbX + lf * s * 0.05, bulbY + s * 0.11);
      ctx.quadraticCurveTo(bulbX + lf * s * 0.10 + lureSwayX * 0.25, bulbY + s * 0.22, bulbX + lf * s * 0.07, bulbY + s * 0.29);
      ctx.strokeStyle = _wcVipExAlpha('#fef08a', 0.68);
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  }

  // Sculpted 3D Pear-Shaped Glass Esca Bulb
  ctx.beginPath();
  ctx.moveTo(bulbX, bulbY - 0.15 * s);
  ctx.bezierCurveTo(bulbX + 0.14 * s, bulbY - 0.08 * s, bulbX + 0.15 * s, bulbY + 0.12 * s, bulbX, bulbY + 0.15 * s);
  ctx.bezierCurveTo(bulbX - 0.15 * s, bulbY + 0.12 * s, bulbX - 0.14 * s, bulbY - 0.08 * s, bulbX, bulbY - 0.15 * s);
  ctx.closePath();
  var bulbG = ctx.createRadialGradient(bulbX - 0.03 * s, bulbY - 0.03 * s, s * 0.02, bulbX, bulbY, s * 0.18);
  bulbG.addColorStop(0, '#ffffff');
  bulbG.addColorStop(0.45, '#fef08a');
  bulbG.addColorStop(0.85, '#f59e0b');
  bulbG.addColorStop(1, '#d97706');
  ctx.fillStyle = bulbG;
  ctx.fill();
  ctx.lineWidth = 0.9;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  // Crisp 4-point diamond star glint pulsing at lantern core
  _wcVipExDrawStarGlint(ctx, bulbX, bulbY, s * (0.20 + lurePulse * 0.14), '#ffffff', 0.72 + lurePulse * 0.28);

  // Tiny attracted luminous plankton specks orbiting the lantern bulb!
  if (!noAnim && !lowDetail) {
    for (var pm = 0; pm < 3; pm++) {
      var pa = t * (2.4 + pm * 0.6) + pm * 2.1;
      var pr = s * (0.28 + (pm % 2) * 0.12);
      var pmx = bulbX + Math.cos(pa) * pr;
      var pmy = bulbY + Math.sin(pa * 1.3) * pr * 0.72;
      _wcVipExDrawStarGlint(ctx, pmx, pmy, s * 0.065, pm === 1 ? '#bae6fd' : '#fef08a', 0.55 + 0.45 * Math.sin(t * 4 + pm));
    }
  }
  ctx.restore();

  ctx.restore();
}
