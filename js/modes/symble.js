// ═════════════════════════════════════════════════════════════════════════════
// 💎 SYMBLE (3 SIMBOL SANDI ACAK • POSISI MENGIKUTI KATA TARGET • SOFT MATTE)
// ═════════════════════════════════════════════════════════════════════════════
const SYMBLE_MATTE_PALETTES = [
  {
    id: 0,
    name: 'Earth & Ocean',
    items: [
      { key: 's0', label: 'Biru Baja',  icon: 'fa-gem',  bg: '#2d6e9e', border: '#4d93c7', sepiaBg: '#275f8a', sepiaBorder: '#1c486b' },
      { key: 's1', label: 'Terakota',   icon: 'fa-star', bg: '#b3523b', border: '#d96a50', sepiaBg: '#9e4631', sepiaBorder: '#7a3322' },
      { key: 's2', label: 'Lembayung',  icon: 'fa-play', bg: '#6f4e8c', border: '#936eb3', sepiaBg: '#5f4178', sepiaBorder: '#472f5c' }
    ]
  },
  {
    id: 1,
    name: 'Nordic Matte',
    items: [
      { key: 's0', label: 'Toska Nordik', icon: 'fa-bolt',          bg: '#237a72', border: '#38a399', sepiaBg: '#1e6962', sepiaBorder: '#154f49' },
      { key: 's1', label: 'Amber Kayu',   icon: 'fa-shield-halved', bg: '#a66a2c', border: '#cc873f', sepiaBg: '#915b23', sepiaBorder: '#704418' },
      { key: 's2', label: 'Berry Kalem',  icon: 'fa-cube',          bg: '#8f446c', border: '#b55d8c', sepiaBg: '#7a385b', sepiaBorder: '#5e2945' }
    ]
  },
  {
    id: 2,
    name: 'Dusk & Bronze',
    items: [
      { key: 's0', label: 'Indigo Malam',  icon: 'fa-circle', bg: '#3e5496', border: '#5c75bf', sepiaBg: '#344780', sepiaBorder: '#263563' },
      { key: 's1', label: 'Emas Perunggu', icon: 'fa-moon',   bg: '#9c7a38', border: '#c29b4d', sepiaBg: '#87682d', sepiaBorder: '#694f1f' },
      { key: 's2', label: 'Merah Marun',   icon: 'fa-crown',  bg: '#99414d', border: '#bf5866', sepiaBg: '#853641', sepiaBorder: '#662730' }
    ]
  },
  {
    id: 3,
    name: 'Sky & Clay',
    items: [
      { key: 's0', label: 'Biru Langit', icon: 'fa-leaf',    bg: '#32739c', border: '#4f97c4', sepiaBg: '#2a6285', sepiaBorder: '#1e4966' },
      { key: 's1', label: 'Tanah Liat',  icon: 'fa-fire',    bg: '#ad5937', border: '#d4724c', sepiaBg: '#964b2d', sepiaBorder: '#73371f' },
      { key: 's2', label: 'Ungu Anggur', icon: 'fa-compass', bg: '#644b87', border: '#8568ad', sepiaBg: '#553f73', sepiaBorder: '#402e57' }
    ]
  },
  {
    id: 4,
    name: 'Mocha & Rose',
    items: [
      { key: 's0', label: 'Teal Laut',    icon: 'fa-diamond', bg: '#287580', border: '#3e9aa6', sepiaBg: '#21636c', sepiaBorder: '#174950' },
      { key: 's1', label: 'Rosewood',     icon: 'fa-feather', bg: '#a64d59', border: '#cc6674', sepiaBg: '#8f404b', sepiaBorder: '#6e2e37' },
      { key: 's2', label: 'Kopi Karamel', icon: 'fa-clover',  bg: '#8f6838', border: '#b5864c', sepiaBg: '#7a582d', sepiaBorder: '#5c411f' }
    ]
  }
];

let symblePaletteMode = localStorage.getItem('symble_palette_mode') || 'auto';
let symbleVisualMode = localStorage.getItem('symble_visual_mode') || 'both'; // 'both' | 'color_only' | 'symbol_only'
let symbleActivePaletteIdx = 0;
// Maps meaning ('correct' | 'present' | 'absent') -> symbol slot index (0 | 1 | 2)
let symbleMeaningToSlot = { correct: 0, present: 1, absent: 2 };
let symbleIsCipherRevealed = false;
let symbleIsAbsentHintRevealed = false;

function initSymblePaletteControls() {
  const sel = document.getElementById('symblePaletteSelect');
  if (sel) sel.value = symblePaletteMode;
  const vSel = document.getElementById('symbleVisualModeSelect');
  if (vSel) vSel.value = symbleVisualMode;
}

function initSymbleRoundCipher() {
  symbleIsCipherRevealed = false;
  symbleIsAbsentHintRevealed = false;
  if (symblePaletteMode === 'auto') {
    symbleActivePaletteIdx = (round - 1) % SYMBLE_MATTE_PALETTES.length;
  } else {
    const parsed = parseInt(symblePaletteMode, 10);
    symbleActivePaletteIdx = (!isNaN(parsed) && parsed >= 0 && parsed < SYMBLE_MATTE_PALETTES.length) ? parsed : 0;
  }

  // Randomly shuffle which symbol slot (0, 1, 2) represents 'correct', 'present', 'absent'
  const slots = [0, 1, 2];
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = slots[i];
    slots[i] = slots[j];
    slots[j] = tmp;
  }
  symbleMeaningToSlot = {
    correct: slots[0],
    present: slots[1],
    absent: slots[2]
  };

  initSymblePaletteControls();
  updateSymbleInfoBarUI(false);
}

function shiftSymbleUltraCipher() {
  if (currentGameMode !== 'symble' || isGameOver || symbleIsCipherRevealed) return;
  const step = Math.random() < 0.5 ? 1 : 2;
  symbleMeaningToSlot = {
    correct: (symbleMeaningToSlot.correct + step) % 3,
    present: (symbleMeaningToSlot.present + step) % 3,
    absent:  (symbleMeaningToSlot.absent + step) % 3
  };
  if (symblePaletteMode === 'auto') {
    symbleActivePaletteIdx = (symbleActivePaletteIdx + 1) % SYMBLE_MATTE_PALETTES.length;
  }
  refreshSymbleBoardColors();
  if (typeof showToast === 'function') {
    showToast('ULTRA HARD: 4 Tebakan Berlalu — Sandi Simbol Diacak Ulang!', 2800);
  }
}

function onSymbleNonWinningGuess(guessCount, queueLen = 0) {
  if (currentGameMode !== 'symble' || isGameOver || symbleIsCipherRevealed) return;
  const flipCfg = (typeof getFlipSpeedConfig === 'function') ? getFlipSpeedConfig(queueLen) : { shouldFlip: false };
  const revealDelay = flipCfg.shouldFlip ? ((WORD_LENGTH * flipCfg.stepDelay) + flipCfg.revealOffset + 150) : 150;

  if (hardModeState === 'off' && guessCount === 5 && !symbleIsAbsentHintRevealed) {
    setTimeout(() => {
      if (currentGameMode !== 'symble' || isGameOver || symbleIsCipherRevealed) return;
      symbleIsAbsentHintRevealed = true;
      refreshSymbleBoardColors();
      const palette = SYMBLE_MATTE_PALETTES[symbleActivePaletteIdx] || SYMBLE_MATTE_PALETTES[0];
      const absentItem = palette.items[symbleMeaningToSlot.absent] || palette.items[0];
      if (typeof showToast === 'function') {
        showToast(`Bantuan Symble (5 Tebakan): "${absentItem.label}" artinya SALAH!`, 3200);
      }
    }, revealDelay);
  } else if (hardModeState === 'ultra' && guessCount > 0 && (guessCount % 4 === 0)) {
    setTimeout(() => {
      shiftSymbleUltraCipher();
    }, revealDelay);
  }
}

function getSymbleSlotAppearance(status, wordleStatusOverride = null) {
  const palette = SYMBLE_MATTE_PALETTES[symbleActivePaletteIdx] || SYMBLE_MATTE_PALETTES[0];
  const slotIdx = (symbleMeaningToSlot && typeof symbleMeaningToSlot[status] === 'number')
    ? symbleMeaningToSlot[status]
    : 0;
  const item = palette.items[slotIdx] || palette.items[0];
  const isSepia = document.body && document.body.classList.contains('theme-sepia');
  const accentColor = isSepia ? item.sepiaBg : item.border;

  const labelMap = { correct: 'TEPAT', present: 'ADA', absent: 'SALAH' };

  if (symbleIsCipherRevealed) {
    const colorStatus = wordleStatusOverride || status;
    if (colorStatus === 'correct') {
      return { bg: '#16a34a', border: '#22c55e', icon: item.icon, iconColor: '#ffffff', accentColor, label: labelMap[status] || 'TEPAT', isRevealed: true, slotIdx };
    }
    if (colorStatus === 'present') {
      return { bg: '#c6aa24', border: '#d4b82f', icon: item.icon, iconColor: '#ffffff', accentColor, label: labelMap[status] || 'ADA', isRevealed: true, slotIdx };
    }
    return {
      bg: isSepia ? '#857466' : '#3a4454',
      border: isSepia ? '#706053' : '#4f5b6e',
      icon: item.icon,
      iconColor: '#ffffff',
      accentColor,
      label: labelMap[status] || 'SALAH',
      isRevealed: true,
      slotIdx
    };
  }

  if (symbleIsAbsentHintRevealed && status === 'absent') {
    return {
      bg: isSepia ? '#857466' : '#3a4454',
      border: isSepia ? '#706053' : '#4f5b6e',
      icon: item.icon,
      iconColor: '#ffffff',
      accentColor,
      label: 'SALAH',
      isRevealed: true,
      slotIdx
    };
  }

  if (symbleVisualMode === 'symbol_only' || symbleVisualMode === 'shape_only' || symbleVisualMode === 'top_strip' || symbleVisualMode === 'corner_ribbon') {
    return {
      bg: isSepia ? '#cfc2ae' : '#1e2633',
      border: isSepia ? 'rgba(66, 52, 40, 0.38)' : 'rgba(255, 255, 255, 0.24)',
      icon: item.icon,
      iconColor: accentColor,
      accentColor,
      label: '?',
      isRevealed: false,
      slotIdx
    };
  }

  return {
    bg: isSepia ? item.sepiaBg : item.bg,
    border: isSepia ? item.sepiaBorder : item.border,
    icon: item.icon,
    iconColor: 'rgba(255, 255, 255, 0.92)',
    accentColor,
    label: '?',
    isRevealed: false,
    slotIdx
  };
}

function getSymbleContrastingShapeSVG(slotIdx, fillColor, strokeColor, isMini = false) {
  if (isMini) {
    if (slotIdx === 0) {
      // 0: Lingkaran Penuh (Circle ●)
      return `<svg class="symble-shape-mini-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="rgba(255,255,255,0.16)" stroke="${strokeColor}" stroke-width="2.4"/></svg>`;
    }
    if (slotIdx === 1) {
      // 1: Kotak Persegi Tajam 90° (Sharp Square ■)
      return `<svg class="symble-shape-mini-svg" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="0.5" fill="rgba(255,255,255,0.16)" stroke="${strokeColor}" stroke-width="2.4" stroke-linejoin="miter"/></svg>`;
    }
    // 2: Segi Enam Lancip Atas-Bawah (Hexagon ⬢)
    return `<svg class="symble-shape-mini-svg" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,1.5 22,6.5 22,17.5 12,22.5 2,17.5 2,6.5" fill="rgba(255,255,255,0.16)" stroke="${strokeColor}" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
  }

  if (slotIdx === 0) {
    // 0: Lingkaran Penuh (Circle ● — 100% melengkung tanpa sudut)
    return `<svg class="symble-tile-shape-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="${fillColor}" stroke="${strokeColor}" stroke-width="6.2"/></svg>`;
  }
  if (slotIdx === 1) {
    // 1: Kotak Persegi Siku Tajam 90° (Sharp Square ■ — 4 sisi datar & sudut siku tegas)
    return `<svg class="symble-tile-shape-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="8" y="8" width="84" height="84" rx="1" fill="${fillColor}" stroke="${strokeColor}" stroke-width="6.2" stroke-linejoin="miter"/></svg>`;
  }
  // 2: Segi Enam Lancip Atas-Bawah (Pointed Hexagon ⬢ — dinding samping tegak lurus lega untuk huruf, atap & alas lancip segitiga)
  return `<svg class="symble-tile-shape-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="50,3 93,24 93,76 50,97 7,76 7,24" fill="${fillColor}" stroke="${strokeColor}" stroke-width="6.2" stroke-linejoin="round"/></svg>`;
}

function applySymbleTileAppearance(tile, status) {
  if (!tile) return;
  tile.dataset.symbleStatus = status;
  tile.classList.remove('correct', 'present', 'absent', 'symble-shape-0', 'symble-shape-1', 'symble-shape-2', 'symble-shaped-tile');
  tile.classList.add('symble-tile');

  const app = getSymbleSlotAppearance(status);
  const isSepia = document.body && document.body.classList.contains('theme-sepia');
  const isShapedMode = (symbleVisualMode === 'shape_color' || symbleVisualMode === 'shape_only');
  const isNeutralMode = (symbleVisualMode === 'symbol_only' || symbleVisualMode === 'shape_only' || symbleVisualMode === 'top_strip' || symbleVisualMode === 'corner_ribbon');

  if (isNeutralMode && !app.isRevealed && isSepia) {
    tile.style.setProperty('color', '#3b2c20', 'important');
    tile.style.textShadow = 'none';
  } else {
    tile.style.setProperty('color', '#ffffff', 'important');
    tile.style.textShadow = '0 1px 2px rgba(0, 0, 0, 0.35)';
  }

  let iconEl = tile.querySelector('.symble-corner-icon');
  let stripEl = tile.querySelector('.symble-top-strip');
  let ribbonEl = tile.querySelector('.symble-corner-ribbon');
  let shapeSvgEl = tile.querySelector('.symble-tile-shape-svg');

  // Clean up unused indicator elements
  if (symbleVisualMode !== 'both' && symbleVisualMode !== 'symbol_only') {
    if (iconEl) iconEl.remove();
  }
  if (symbleVisualMode !== 'top_strip') {
    if (stripEl) stripEl.remove();
  }
  if (symbleVisualMode !== 'corner_ribbon') {
    if (ribbonEl) ribbonEl.remove();
  }
  if (!isShapedMode && shapeSvgEl) {
    shapeSvgEl.remove();
  }

  if (isShapedMode) {
    tile.classList.add('symble-shaped-tile', `symble-shape-${app.slotIdx}`);
    tile.style.backgroundColor = 'transparent';
    tile.style.borderColor = 'transparent';
    tile.style.paddingTop = '0px';
    tile.style.paddingRight = '0px';
    if (shapeSvgEl) shapeSvgEl.remove();
    const shapeStroke = (symbleVisualMode === 'shape_only' && !app.isRevealed)
      ? (isSepia ? 'rgba(66, 52, 40, 0.68)' : 'rgba(255, 255, 255, 0.68)')
      : app.border;
    tile.insertAdjacentHTML('beforeend', getSymbleContrastingShapeSVG(app.slotIdx, app.bg, shapeStroke, false));
  } else {
    tile.style.backgroundColor = app.bg;
    tile.style.borderColor = app.border;

    if (symbleVisualMode === 'top_strip') {
      tile.style.paddingTop = '4px';
      tile.style.paddingRight = '0px';
      if (!stripEl) {
        stripEl = document.createElement('span');
        stripEl.className = 'symble-top-strip';
        tile.appendChild(stripEl);
      }
      stripEl.style.backgroundColor = app.accentColor;
    } else if (symbleVisualMode === 'corner_ribbon') {
      tile.style.paddingTop = '0px';
      tile.style.paddingRight = '0px';
      if (!ribbonEl) {
        ribbonEl = document.createElement('span');
        ribbonEl.className = 'symble-corner-ribbon';
        tile.appendChild(ribbonEl);
      }
      ribbonEl.style.borderTopColor = app.accentColor;
    } else if (symbleVisualMode === 'color_only') {
      tile.style.paddingTop = '0px';
      tile.style.paddingRight = '0px';
    } else {
      tile.style.paddingTop = '3px';
      tile.style.paddingRight = '2px';
      if (!iconEl) {
        iconEl = document.createElement('i');
        tile.appendChild(iconEl);
      }
      iconEl.className = `fa-solid ${app.icon} symble-corner-icon`;
      iconEl.style.color = app.iconColor || 'rgba(255, 255, 255, 0.92)';
      iconEl.style.fontSize = (symbleVisualMode === 'symbol_only')
        ? 'calc(10px * var(--board-scale, 1))'
        : 'calc(8.5px * var(--board-scale, 1))';
    }
  }
}

function updateSymbleInfoBarUI(revealed) {
  if (typeof revealed === 'boolean') {
    symbleIsCipherRevealed = revealed;
  }
  const qBtn = document.getElementById('symblePaletteQuickBtn');
  if (qBtn) qBtn.remove();

  const badgesContainer = document.getElementById('symbleLegendBadges');
  if (!badgesContainer) return;

  const palette = SYMBLE_MATTE_PALETTES[symbleActivePaletteIdx] || SYMBLE_MATTE_PALETTES[0];
  const isSepia = document.body && document.body.classList.contains('theme-sepia');
  const isShapedMode = (symbleVisualMode === 'shape_color' || symbleVisualMode === 'shape_only');
  const isNeutralMode = (symbleVisualMode === 'symbol_only' || symbleVisualMode === 'shape_only' || symbleVisualMode === 'top_strip' || symbleVisualMode === 'corner_ribbon');

  const slotToStatus = {};
  Object.keys(symbleMeaningToSlot).forEach(st => {
    slotToStatus[symbleMeaningToSlot[st]] = st;
  });

  const labelMap = { correct: 'TEPAT', present: 'ADA', absent: 'SALAH' };

  badgesContainer.innerHTML = [0, 1, 2].map(slotIdx => {
    const st = slotToStatus[slotIdx] || 'absent';
    const item = palette.items[slotIdx];
    const isThisSlotRevealed = symbleIsCipherRevealed || (symbleIsAbsentHintRevealed && st === 'absent');
    const accentColor = isSepia ? item.sepiaBg : item.border;

    let bg, border, textColor = '#ffffff';
    if (isNeutralMode) {
      bg = isSepia ? '#cfc2ae' : '#1e2633';
      border = (symbleVisualMode === 'corner_ribbon' || symbleVisualMode === 'top_strip')
        ? accentColor
        : (isSepia ? 'rgba(66, 52, 40, 0.42)' : 'rgba(255, 255, 255, 0.28)');
      textColor = isSepia ? '#3b2c20' : '#ffffff';
    } else {
      bg = isSepia ? item.sepiaBg : item.bg;
      border = isSepia ? item.sepiaBorder : item.border;
    }

    const text = isThisSlotRevealed ? (labelMap[st] || 'SALAH') : '?';
    const iconColor = (isNeutralMode && !isThisSlotRevealed)
      ? accentColor
      : '#ffffff';

    let iconHtml = '';
    let extraPillPadding = '';
    if (symbleVisualMode === 'top_strip') {
      iconHtml = `<span class="symble-pill-top-strip" style="background:${accentColor};"></span>`;
      extraPillPadding = 'padding-top: 6px; padding-left: 11px; padding-right: 11px;';
    } else if (symbleVisualMode === 'corner_ribbon') {
      iconHtml = `<span class="symble-pill-corner-ribbon" style="border-top-color:${accentColor};"></span>`;
      extraPillPadding = 'padding-left: 11px; padding-right: 13px;';
    } else if (isShapedMode) {
      const miniStroke = (isNeutralMode && isSepia) ? '#3b2c20' : 'rgba(255,255,255,0.95)';
      iconHtml = getSymbleContrastingShapeSVG(slotIdx, 'transparent', miniStroke, true);
    } else if (symbleVisualMode === 'color_only') {
      iconHtml = `<span style="width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,0.85);display:inline-block;"></span>`;
    } else {
      iconHtml = `<i class="fa-solid ${item.icon}" style="color:${iconColor};"></i>`;
    }

    return `<span class="symble-legend-pill" style="background:${bg}; border: 1.5px solid ${border}; color:${textColor}; ${extraPillPadding}">
      ${iconHtml}
      <span>${text}</span>
    </span>`;
  }).join('');
}

function refreshSymbleBoardColors() {
  if (currentGameMode !== 'symble') return;
  updateSymbleInfoBarUI();
  if (!board) return;
  const symTiles = board.querySelectorAll('.tile.symble-tile');
  symTiles.forEach(tile => {
    const st = tile.dataset.symbleStatus;
    if (st) applySymbleTileAppearance(tile, st);
  });
}

function revealSymbleRoundCipher() {
  if (currentGameMode !== 'symble') return;
  symbleIsCipherRevealed = true;
  refreshSymbleBoardColors();
}

function changeSymbleVisualMode(mode) {
  const validModes = ['both', 'color_only', 'symbol_only', 'shape_color', 'shape_only', 'top_strip', 'corner_ribbon'];
  symbleVisualMode = validModes.includes(mode) ? mode : 'both';
  try { localStorage.setItem('symble_visual_mode', symbleVisualMode); } catch (e) {}
  initSymblePaletteControls();
  refreshSymbleBoardColors();
  const labels = {
    both: 'Warna + Simbol Pojok',
    color_only: 'Hanya Warna Ubin (Huruf Bersih)',
    symbol_only: 'Hanya Simbol Pojok (Ubin Netral)',
    shape_color: 'Bentuk Ubin Simbol + Warna',
    shape_only: 'Hanya Bentuk Ubin Simbol (Netral)',
    top_strip: 'Pita Bar Atas Berwarna (Ubin Netral)',
    corner_ribbon: 'Lipatan Sudut Berwarna (Ubin Netral)'
  };
  if (typeof showToast === 'function') {
    showToast(`Tampilan Symble: ${labels[symbleVisualMode]}`, 1800);
  }
}

function changeSymblePaletteMode(val) {
  symblePaletteMode = String(val || 'auto');
  try { localStorage.setItem('symble_palette_mode', symblePaletteMode); } catch (e) {}

  if (symblePaletteMode === 'auto') {
    symbleActivePaletteIdx = (symbleActivePaletteIdx + 1) % SYMBLE_MATTE_PALETTES.length;
  } else {
    const parsed = parseInt(symblePaletteMode, 10);
    if (!isNaN(parsed) && parsed >= 0 && parsed < SYMBLE_MATTE_PALETTES.length) {
      symbleActivePaletteIdx = parsed;
    }
  }
  initSymblePaletteControls();
  refreshSymbleBoardColors();
  const palette = SYMBLE_MATTE_PALETTES[symbleActivePaletteIdx] || SYMBLE_MATTE_PALETTES[0];
  if (typeof showToast === 'function') {
    showToast(`Palet Symble: ${palette.name}`, 1800);
  }
}

function cycleSymblePalette(e) {
  if (e) e.stopPropagation();
  symbleActivePaletteIdx = (symbleActivePaletteIdx + 1) % SYMBLE_MATTE_PALETTES.length;
  symblePaletteMode = String(symbleActivePaletteIdx);
  try { localStorage.setItem('symble_palette_mode', symblePaletteMode); } catch (err) {}
  initSymblePaletteControls();
  refreshSymbleBoardColors();
  const palette = SYMBLE_MATTE_PALETTES[symbleActivePaletteIdx] || SYMBLE_MATTE_PALETTES[0];
  if (typeof showToast === 'function') {
    showToast(`Palet Symble: ${palette.name}`, 1600);
  }
}

function evaluateSymbleGuess(guessWord, targetWord) {
  const len = WORD_LENGTH;
  const statuses = Array(len).fill('absent');
  if (!targetWord || !guessWord) {
    return { statuses, correctCount: 0, presentCount: 0 };
  }

  const remainingGuess = guessWord.split('');
  const remainingTarget = targetWord.split('');
  let correctCount = 0;
  let presentCount = 0;

  // Pass 1 (TEPAT): Huruf kata rahasia di posisi ke-i sama dengan huruf tebakan di posisi ke-i
  for (let i = 0; i < len; i++) {
    if (remainingTarget[i] === remainingGuess[i]) {
      statuses[i] = 'correct';
      remainingTarget[i] = null;
      remainingGuess[i] = null;
      correctCount++;
    }
  }

  // Pass 2 (ADA vs SALAH — Logika Kasih Paham / Symble Asli):
  // Setiap kotak ke-i mengevaluasi huruf KATA RAHASIA (targetWord[i]) terhadap tebakan pemain (guessWord):
  // - 'present' (ADA): Ada huruf di tebakan pemain yang seharusnya berada di posisi ke-i ini
  // - 'absent' (SALAH): Huruf rahasia di posisi ke-i ini tidak muncul sama sekali dalam tebakan pemain
  for (let i = 0; i < len; i++) {
    if (remainingTarget[i] !== null) {
      const foundInGuess = remainingGuess.indexOf(remainingTarget[i]);
      if (foundInGuess !== -1) {
        statuses[i] = 'present';
        remainingGuess[foundInGuess] = null;
        remainingTarget[i] = null;
        presentCount++;
      } else {
        statuses[i] = 'absent';
      }
    }
  }

  return { statuses, correctCount, presentCount };
}

window.initSymbleRoundCipher = initSymbleRoundCipher;
window.updateSymbleInfoBarUI = updateSymbleInfoBarUI;
window.refreshSymbleBoardColors = refreshSymbleBoardColors;
window.revealSymbleRoundCipher = revealSymbleRoundCipher;
window.changeSymbleVisualMode = changeSymbleVisualMode;
window.changeSymblePaletteMode = changeSymblePaletteMode;
window.cycleSymblePalette = cycleSymblePalette;
window.evaluateSymbleGuess = evaluateSymbleGuess;
window.applySymbleTileAppearance = applySymbleTileAppearance;
window.onSymbleNonWinningGuess = onSymbleNonWinningGuess;
window.shiftSymbleUltraCipher = shiftSymbleUltraCipher;
