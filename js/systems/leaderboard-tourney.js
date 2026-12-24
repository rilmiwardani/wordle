// ═════════════════════════════════════════════════════════════════════════════
// 🏆 TOURNAMENT & AUTO-ROTATION ENGINE STATE (DECLARED EARLY)
// ═════════════════════════════════════════════════════════════════════════════

const ALL_ROTATION_MODES = [
  'wordle', 'word500', 'wordfit', 'colorfit',
  'fillblanks', 'wordtango', 'wordgrid', 'squareword',
  'wordladder', 'betweenle', 'cascadle', 'wanderwords', 'wordcluster', 'wordmatch', 'wordpyramid', 'antiwordle', 'absurdle', 'xordle', 'warmle', 'shuntle', 'symble', 'fibble'
];

const FAST_PACED_MODES = [
  'wordle', 'word500', 'squareword', 'betweenle', 'wordladder', 'fillblanks', 'wordpyramid', 'antiwordle', 'absurdle', 'xordle', 'warmle', 'shuntle', 'symble', 'fibble'
];

const GAME_MODE_PRETTY_NAMES = {
  wordle: 'Wordle',
  word500: 'Word500',
  wordfit: 'Word Fit',
  colorfit: 'Color Fit',
  fillblanks: 'Word Fill',
  wordtango: 'Word Tango',
  wordgrid: 'Word Grid',
  squareword: 'Kotak Kata',
  wordladder: 'Word Ladder',
  betweenle: 'Betweenle',
  cascadle: 'Cascadle',
  wanderwords: 'Wander Words',
  wordcluster: 'Word Cluster',
  wordmatch: 'Word Match',
  wordpyramid: 'Word Pyramid',
  antiwordle: 'Antiwordle',
  absurdle: 'Absurdle',
  xordle: 'Xordle',
  warmle: 'Warmle',
  shuntle: 'Shuntle',
  symble: 'Symble',
  fibble: 'Fibble',
  wordclash: 'Word Clash'
};

let tourneySettings = {
  enabled: false,
  triggerType: 'score',     // 'score' or 'rounds'
  targetScore: 50,
  targetRounds: 5,
  podiumDuration: 8,
  allowedModes: [...ALL_ROTATION_MODES],
  singleGameMode: false,
  resetLeaderboardOnWin: true
};

try {
  const savedTourney = localStorage.getItem('wordle_tourney_settings');
  if (savedTourney) {
    const parsed = JSON.parse(savedTourney);
    tourneySettings = { ...tourneySettings, ...parsed };
    if (tourneySettings.resetLeaderboardOnWin === undefined) tourneySettings.resetLeaderboardOnWin = true;
    if (tourneySettings.singleGameMode === undefined) tourneySettings.singleGameMode = false;
  }
} catch(e) {}

// Pastikan mode lama (seperti wordloop / word600) dibersihkan dari cache browser
if (Array.isArray(tourneySettings.allowedModes)) {
  tourneySettings.allowedModes = tourneySettings.allowedModes.filter(m => ALL_ROTATION_MODES.includes(m));
  if (tourneySettings.allowedModes.length === 0) {
    tourneySettings.allowedModes = [...ALL_ROTATION_MODES];
  }
} else {
  tourneySettings.allowedModes = [...ALL_ROTATION_MODES];
}

let tourneySessionScores = {}; // { [username]: { nickname, avatar, pts } }
let tourneySessionRounds = 0;
let isTourneyPodiumActive = false;
let tourneyCountdownTimer = null;
let tourneyPendingNextMode = null;

function getPtsPrefix() {
  if (currentGameMode === 'word500') return 'pts_w500_';
  if (currentGameMode === 'wordfit') return 'pts_wfit_';
  if (currentGameMode === 'colorfit') return 'pts_colorfit_';
  if (currentGameMode === 'fillblanks') return 'pts_fill_';
  if (currentGameMode === 'wordtango') return 'pts_tango_';
  if (currentGameMode === 'wordgrid') return 'pts_wgrid_';
  if (currentGameMode === 'squareword') return 'pts_sqword_';
  if (currentGameMode === 'wordladder') return 'pts_wladder_';
  if (currentGameMode === 'betweenle') return 'pts_betweenle_';
  if (currentGameMode === 'cascadle') return 'pts_cascadle_';
  if (currentGameMode === 'wanderwords') return 'pts_wanderwords_';
  if (currentGameMode === 'wordcluster') return 'pts_wordcluster_';
  if (currentGameMode === 'wordmatch') return 'pts_wmatch_';
  if (currentGameMode === 'wordpyramid') return 'pts_wpyramid_';
  if (currentGameMode === 'sambungkata') return 'pts_sambungkata_';
  if (currentGameMode === 'antiwordle') return 'pts_antiwordle_';
  if (currentGameMode === 'absurdle') return 'pts_absurdle_';
  if (currentGameMode === 'xordle') return 'pts_xordle_';
  if (currentGameMode === 'warmle') return 'pts_warmle_';
  if (currentGameMode === 'shuntle') return 'pts_shuntle_';
  if (currentGameMode === 'symble') return 'pts_symble_';
  if (currentGameMode === 'fibble') return 'pts_fibble_';
  if (currentGameMode === 'wordclash') return 'pts_wordclash_';
  if (currentGameMode === 'pointrush') return 'pts_pointrush_';
  return 'pts_';
}

// Memuat data harian & all time (sepanjang waktu) ke memori saat halaman dimuat
function initWeeklyLeaderboard() {
  playerPoints = {};
  const prefix = getPtsPrefix();
  const dailyPrefix = prefix + 'daily_';
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(prefix)) {
      if (prefix === 'pts_' && isOtherGameModeKey(key)) continue;
      
      if (key.startsWith(prefix + 'like_') || 
          key.startsWith(prefix + 'share_') || 
          key.startsWith(prefix + 'gift_') || 
          key.startsWith(prefix + 'active_') || 
          key.startsWith(prefix + 'avatar_')) continue;
      
      if (key.startsWith(dailyPrefix)) {
        const username = key.substring(dailyPrefix.length);
        const pts = parseInt(localStorage.getItem(key)) || 0;
        if (!playerPoints[username]) {
          const rawSaved = localStorage.getItem('pts_avatar_' + username);
          const savedAvatar = (rawSaved && !isUnsupportedAvatarUrl(rawSaved)) ? rawSaved : makeViewerInitialsAvatar(username);
          playerPoints[username] = {
            avatar: savedAvatar,
            sessionPts: pts,
            weeklyPts: 0,
            allTimePts: 0
          };
        } else {
          playerPoints[username].sessionPts = pts;
        }
      } else {
        const username = key.substring(prefix.length);
        const pts = parseInt(localStorage.getItem(key)) || 0;
        if (!playerPoints[username]) {
          const rawSaved = localStorage.getItem('pts_avatar_' + username);
          const savedAvatar = (rawSaved && !isUnsupportedAvatarUrl(rawSaved)) ? rawSaved : makeViewerInitialsAvatar(username);
          playerPoints[username] = {
            avatar: savedAvatar,
            sessionPts: 0,
            weeklyPts: pts,
            allTimePts: pts
          };
        } else {
          playerPoints[username].weeklyPts = pts;
          playerPoints[username].allTimePts = pts;
        }
      }
    }
  }
  renderLeaderboard();
  initTrackers();
}
try { initWeeklyLeaderboard(); } catch (e) { console.error('[Leaderboard] init error:', e); }
window.initAllTimeLeaderboard = initWeeklyLeaderboard;

function getWeeklyPts(username) {
  return parseInt(localStorage.getItem(getPtsPrefix() + username) || '0');
}
const getAllTimePts = getWeeklyPts;
window.getAllTimePts = getAllTimePts;

function saveWeeklyPts(username, pts) {
  localStorage.setItem(getPtsPrefix() + username, pts);
}
const saveAllTimePts = saveWeeklyPts;
window.saveAllTimePts = saveAllTimePts;

function getDailyPts(username) {
  return parseInt(localStorage.getItem(getPtsPrefix() + 'daily_' + username) || '0');
}
function saveDailyPts(username, pts) {
  localStorage.setItem(getPtsPrefix() + 'daily_' + username, pts);
}

function saveTourneySettings() {
  try {
    localStorage.setItem('wordle_tourney_settings', JSON.stringify(tourneySettings));
  } catch(e) {}
  updateTourneyUIElements();
}

function updateTourneyUIElements() {
  const toggle = document.getElementById('tourneyAutoRotateToggle');
  const optionsContainer = document.getElementById('tourneyOptionsContainer');
  const triggerSelect = document.getElementById('tourneyTriggerTypeSelect');
  const scoreInput = document.getElementById('tourneyTargetScoreInput') || document.getElementById('tourneyTargetScoreSelect');
  const roundsInput = document.getElementById('tourneyTargetRoundsInput') || document.getElementById('tourneyTargetRoundsSelect');
  const durationInput = document.getElementById('tourneyPodiumDurationInput') || document.getElementById('tourneyPodiumDurationSelect');
  const scoreGroup = document.getElementById('tourneyScoreGroup');
  const roundsGroup = document.getElementById('tourneyRoundsGroup');
  const badge = document.getElementById('tourneyBadge');
  const badgeText = document.getElementById('tourneyBadgeText');

  if (toggle) toggle.checked = !!tourneySettings.enabled;
  if (optionsContainer) optionsContainer.style.display = tourneySettings.enabled ? 'block' : 'none';
  if (triggerSelect) triggerSelect.value = tourneySettings.triggerType || 'score';
  if (scoreInput) scoreInput.value = String(tourneySettings.targetScore || 50);
  if (roundsInput) roundsInput.value = String(tourneySettings.targetRounds || 5);
  if (durationInput) durationInput.value = String(tourneySettings.podiumDuration || 8);

  if (scoreGroup) scoreGroup.style.display = (tourneySettings.triggerType === 'rounds') ? 'none' : 'block';
  if (roundsGroup) roundsGroup.style.display = (tourneySettings.triggerType === 'rounds') ? 'block' : 'none';

  if (badge) {
    if (tourneySettings.enabled) {
      badge.style.display = 'inline-flex';
      if (badgeText) {
        if (tourneySettings.triggerType === 'rounds') {
          badgeText.textContent = `Ronde ${tourneySessionRounds}/${tourneySettings.targetRounds}`;
        } else {
          let topPts = 0;
          for (const u in tourneySessionScores) {
            if (tourneySessionScores[u].pts > topPts) topPts = tourneySessionScores[u].pts;
          }
          badgeText.textContent = `Target: ${tourneySettings.targetScore} Poin (Top: ${topPts})`;
        }
      }
    } else {
      badge.style.display = 'none';
    }
  }

  const resetLbToggle = document.getElementById('tourneyResetLeaderboardToggle');
  if (resetLbToggle) resetLbToggle.checked = !!tourneySettings.resetLeaderboardOnWin;

  const btnSingle = document.getElementById('tourneyBtnPresetSingle');
  const btnFast = document.getElementById('tourneyBtnPresetFast');
  const btnAll = document.getElementById('tourneyBtnPresetAll');
  if (btnSingle && btnFast && btnAll) {
    const isSingle = !!tourneySettings.singleGameMode;
    const isAll = !isSingle && (tourneySettings.allowedModes || []).length === ALL_ROTATION_MODES.length;
    const isFast = !isSingle && !isAll && (tourneySettings.allowedModes || []).length === (typeof FAST_PACED_MODES !== 'undefined' ? FAST_PACED_MODES.length : 7);

    btnSingle.style.borderColor = isSingle ? '#ffd54f' : 'rgba(245, 158, 11, 0.4)';
    btnSingle.style.background = isSingle ? 'rgba(245, 158, 11, 0.35)' : 'rgba(245, 158, 11, 0.15)';

    btnFast.style.borderColor = isFast ? '#38bdf8' : 'rgba(56, 189, 248, 0.35)';
    btnFast.style.background = isFast ? 'rgba(56, 189, 248, 0.35)' : 'rgba(56, 189, 248, 0.15)';

    btnAll.style.borderColor = isAll ? '#e2e8f0' : 'rgba(255, 255, 255, 0.2)';
    btnAll.style.background = isAll ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.08)';
  }

  if (typeof renderTourneyModesChecklist === 'function') {
    renderTourneyModesChecklist();
  }
}

window.toggleTourneyAutoRotate = function(checked) {
  tourneySettings.enabled = !!checked;
  saveTourneySettings();
  if (typeof renderLeaderboard === 'function') {
    renderLeaderboard();
  }
  if (typeof showToast === 'function') {
    showToast(tourneySettings.enabled ? '🏆 Mode Turnamen & Rotasi Game Aktif!' : '⏹️ Mode Turnamen Dinonaktifkan (Manual)', 2500);
  }
};

window.changeTourneyTriggerType = function(val) {
  tourneySettings.triggerType = (val === 'rounds') ? 'rounds' : 'score';
  saveTourneySettings();
};

window.changeTourneyTargetScore = function(val) {
  let num = parseInt(val, 10);
  if (isNaN(num) || num < 5) num = 5;
  tourneySettings.targetScore = num;
  saveTourneySettings();
};

window.changeTourneyTargetRounds = function(val) {
  let num = parseInt(val, 10);
  if (isNaN(num) || num < 1) num = 1;
  tourneySettings.targetRounds = num;
  saveTourneySettings();
};

window.changeTourneyPodiumDuration = function(val) {
  let num = parseInt(val, 10);
  if (isNaN(num) || num < 3) num = 3;
  tourneySettings.podiumDuration = num;
  saveTourneySettings();
};

window.setTourneyScorePreset = function(score, e) {
  if (e) e.stopPropagation();
  const input = document.getElementById('tourneyTargetScoreInput');
  if (input) input.value = score;
  changeTourneyTargetScore(score);
};

window.setTourneyRoundsPreset = function(rounds, e) {
  if (e) e.stopPropagation();
  const input = document.getElementById('tourneyTargetRoundsInput');
  if (input) input.value = rounds;
  changeTourneyTargetRounds(rounds);
};

window.setTourneyDurationPreset = function(sec, e) {
  if (e) e.stopPropagation();
  const input = document.getElementById('tourneyPodiumDurationInput');
  if (input) input.value = sec;
  changeTourneyPodiumDuration(sec);
};

window.renderTourneyModesChecklist = function() {
  const container = document.getElementById('tourneyModesChecklistGrid');
  const countBadge = document.getElementById('tourneyActiveModesCount');
  if (!container) return;

  const allowed = (Array.isArray(tourneySettings.allowedModes) && tourneySettings.allowedModes.length > 0)
    ? tourneySettings.allowedModes
    : ALL_ROTATION_MODES;

  if (countBadge) {
    if (tourneySettings.singleGameMode) {
      countBadge.textContent = '1 Game (Tunggal)';
    } else {
      countBadge.textContent = `${allowed.length} / ${ALL_ROTATION_MODES.length} Aktif`;
    }
  }

  container.innerHTML = ALL_ROTATION_MODES.map(mode => {
    const isChecked = allowed.includes(mode);
    const prettyName = GAME_MODE_PRETTY_NAMES[mode] || mode.toUpperCase();
    const isFastPaced = (typeof FAST_PACED_MODES !== 'undefined' ? FAST_PACED_MODES : []).includes(mode);
    return `
      <label class="tourney-mode-item" style="display: flex; align-items: center; gap: 5px; padding: 4px 6px; background: ${isChecked ? 'rgba(56, 189, 248, 0.08)' : 'rgba(0,0,0,0.3)'}; border: 1px solid ${isChecked ? 'rgba(56, 189, 248, 0.35)' : 'rgba(255,255,255,0.08)'}; border-radius: 4px; font-size: 11px; cursor: pointer; user-select: none;">
        <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleTourneyAllowedMode('${mode}', this.checked)" style="accent-color: #38bdf8; cursor: pointer; margin: 0; width: 13px; height: 13px;">
        <span style="color: ${isChecked ? '#f8fafc' : '#94a3b8'}; font-weight: ${isChecked ? '600' : '400'}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; gap: 3px; font-size: 10.5px;">
          ${escapeHTML(prettyName)}
          ${isFastPaced ? '<i class="fa-solid fa-bolt" style="font-size: 8.5px; color: #38bdf8;" title="Rekomendasi Mode Cepat"></i>' : ''}
        </span>
      </label>
    `;
  }).join('');
};

window.toggleTourneyAllowedMode = function(mode, isChecked) {
  if (!Array.isArray(tourneySettings.allowedModes)) {
    tourneySettings.allowedModes = [...ALL_ROTATION_MODES];
  }
  if (isChecked) {
    if (!tourneySettings.allowedModes.includes(mode)) {
      tourneySettings.allowedModes.push(mode);
    }
  } else {
    if (tourneySettings.allowedModes.length <= 1) {
      if (typeof showToast === 'function') {
        showToast('⚠️ Minimal 1 game harus aktif dalam turnamen!', 2000);
      }
      renderTourneyModesChecklist();
      return;
    }
    tourneySettings.allowedModes = tourneySettings.allowedModes.filter(m => m !== mode);
  }
  tourneySettings.singleGameMode = (tourneySettings.allowedModes.length === 1);
  saveTourneySettings();
  renderTourneyModesChecklist();
};

window.setTourneyModePreset = function(preset, e) {
  if (e) e.stopPropagation();
  if (preset === 'single') {
    tourneySettings.singleGameMode = true;
    tourneySettings.allowedModes = [currentGameMode];
    if (typeof showToast === 'function') {
      const gName = GAME_MODE_PRETTY_NAMES[currentGameMode] || currentGameMode.toUpperCase();
      showToast(`🎯 Turnamen 1 Game Saja: "${gName}" (Tanpa Rotasi)`, 2500);
    }
  } else if (preset === 'fast') {
    tourneySettings.singleGameMode = false;
    tourneySettings.allowedModes = [...FAST_PACED_MODES];
    if (typeof showToast === 'function') {
      showToast('⚡ Mode Cepat Aktif: 7 Game Terbaik Dipilih', 2200);
    }
  } else {
    tourneySettings.singleGameMode = false;
    tourneySettings.allowedModes = [...ALL_ROTATION_MODES];
    if (typeof showToast === 'function') {
      showToast('🌟 Semua Game Aktif: 15 Game Masuk Rotasi', 2200);
    }
  }
  saveTourneySettings();
  renderTourneyModesChecklist();
};

window.toggleTourneyResetLeaderboard = function(checked) {
  tourneySettings.resetLeaderboardOnWin = !!checked;
  saveTourneySettings();
  if (typeof renderLeaderboard === 'function') {
    renderLeaderboard();
  }
  if (typeof showToast === 'function') {
    showToast(tourneySettings.resetLeaderboardOnWin 
      ? '🔄 Reset Top Rank Ronde Aktif (Rekap Aman)' 
      : '⏸️ Top Rank Akumulasi Harian Aktif', 2200);
  }
};

function recordTourneySessionScore(userData, points) {
  if (!tourneySettings.enabled || !userData || !userData.nickname) return;
  const username = userData.nickname;
  if (!tourneySessionScores[username]) {
    tourneySessionScores[username] = {
      nickname: username,
      avatar: userData.profilePictureUrl || DEFAULT_VIEWER_AVATAR,
      pts: 0
    };
  }
  tourneySessionScores[username].pts += points;
  if (userData.profilePictureUrl) tourneySessionScores[username].avatar = userData.profilePictureUrl;
  updateTourneyUIElements();
  if (tourneySettings.resetLeaderboardOnWin && typeof renderLeaderboard === 'function') {
    renderLeaderboard();
  }
}

function checkTourneyConditionMet() {
  if (!tourneySettings.enabled) return false;
  if (tourneySettings.triggerType === 'rounds') {
    tourneySessionRounds++;
    updateTourneyUIElements();
    return tourneySessionRounds >= tourneySettings.targetRounds;
  } else {
    let topPts = 0;
    for (const u in tourneySessionScores) {
      if (tourneySessionScores[u].pts > topPts) topPts = tourneySessionScores[u].pts;
    }
    return topPts >= tourneySettings.targetScore;
  }
}

function pickNextRandomGameMode() {
  if (tourneySettings.singleGameMode) {
    return currentGameMode || (tourneySettings.allowedModes && tourneySettings.allowedModes[0]) || 'wordle';
  }
  const allowed = (tourneySettings.allowedModes && tourneySettings.allowedModes.length > 0)
    ? tourneySettings.allowedModes.filter(m => ALL_ROTATION_MODES.includes(m))
    : ALL_ROTATION_MODES;
  if (allowed.length === 1) return allowed[0];
  const filtered = allowed.filter(m => m !== currentGameMode);
  if (filtered.length === 0) return allowed[0] || 'wordle';
  const randIdx = Math.floor(Math.random() * filtered.length);
  return filtered[randIdx];
}

function triggerTourneyPodiumFinale(isManualPreview = false) {
  if (isTourneyPodiumActive && !isManualPreview) return;
  isTourneyPodiumActive = true;

  const winOverlay = document.getElementById('winOverlay');
  if (winOverlay) winOverlay.classList.remove('show');
  const multiWinOverlay = document.getElementById('multiWinOverlay');
  if (multiWinOverlay) multiWinOverlay.classList.remove('show');
  if (typeof stopMultiWinAutoScroll === 'function') stopMultiWinAutoScroll();
  const settingsDropdown = document.getElementById('settingsDropdown');
  if (settingsDropdown) settingsDropdown.classList.remove('open');

  let sortedPlayers = Object.values(tourneySessionScores)
    .filter(p => p.pts > 0)
    .sort((a, b) => b.pts - a.pts);

  if (isManualPreview && sortedPlayers.length === 0) {
    sortedPlayers = [
      { nickname: 'Budi_Santoso', avatar: DEFAULT_VIEWER_AVATAR, pts: 55 },
      { nickname: 'Siti_Gamer', avatar: DEFAULT_VIEWER_AVATAR, pts: 38 },
      { nickname: 'Rian_Pro', avatar: DEFAULT_VIEWER_AVATAR, pts: 25 },
      { nickname: 'Dina_Lover', avatar: DEFAULT_VIEWER_AVATAR, pts: 18 },
      { nickname: 'Arief_99', avatar: DEFAULT_VIEWER_AVATAR, pts: 14 },
      { nickname: 'Wahyu_ID', avatar: DEFAULT_VIEWER_AVATAR, pts: 11 },
      { nickname: 'Lina_Chan', avatar: DEFAULT_VIEWER_AVATAR, pts: 9 },
      { nickname: 'Kurnia_88', avatar: DEFAULT_VIEWER_AVATAR, pts: 7 },
      { nickname: 'Fajar_G', avatar: DEFAULT_VIEWER_AVATAR, pts: 5 },
      { nickname: 'Dewi_S', avatar: DEFAULT_VIEWER_AVATAR, pts: 3 }
    ];
  }

  tourneyPendingNextMode = pickNextRandomGameMode();
  const nextGameName = GAME_MODE_PRETTY_NAMES[tourneyPendingNextMode] || tourneyPendingNextMode.toUpperCase();
  const currentGamePretty = GAME_MODE_PRETTY_NAMES[currentGameMode] || (currentGameMode ? currentGameMode.toUpperCase() : 'WORDLE');

  const titleElem = document.getElementById('tourneyTitle');
  const subtitleElem = document.getElementById('tourneySubtitle');
  const modeChip = document.getElementById('tourneyModeChip');
  const nextTitleElem = document.getElementById('tourneyNextTitle');

  if (titleElem) titleElem.textContent = `JUARA SESI ${currentGamePretty}`;
  if (subtitleElem) {
    if (tourneySettings.triggerType === 'rounds') {
      subtitleElem.textContent = `Target Selesai ${tourneySettings.targetRounds} Ronde!`;
    } else {
      subtitleElem.textContent = `Target ${tourneySettings.targetScore} Poin Tercapai!`;
    }
  }
  if (modeChip) modeChip.textContent = currentGamePretty;
  if (nextTitleElem) nextTitleElem.textContent = nextGameName;
  const nextLabelElem = document.getElementById('tourneyNextLabel');
  if (nextLabelElem) {
    if (tourneySettings.singleGameMode || tourneyPendingNextMode === currentGameMode) {
      nextLabelElem.textContent = 'Sesi Baru Game:';
    } else {
      nextLabelElem.textContent = 'Game Berikutnya:';
    }
  }

  const p1 = sortedPlayers[0] || { nickname: 'Belum Ada', avatar: DEFAULT_VIEWER_AVATAR, pts: 0 };
  const p2 = sortedPlayers[1] || { nickname: '—', avatar: DEFAULT_VIEWER_AVATAR, pts: 0 };
  const p3 = sortedPlayers[2] || { nickname: '—', avatar: DEFAULT_VIEWER_AVATAR, pts: 0 };

  function formatPodiumNameHtml(nickname, defaultText) {
    const cleanNick = nickname || defaultText || '—';
    const trophies = (typeof getPlayerTrophies === 'function') ? getPlayerTrophies(cleanNick) : 0;
    const trophyHtml = (trophies > 0)
      ? `<span class="tourney-trophy-tag" title="${trophies} Trofi"><i class="fa-solid fa-trophy"></i> ${trophies}</span>`
      : '';
    return `${escapeHTML(cleanNick)}${trophyHtml}`;
  }

  const avatar1 = document.getElementById('podiumAvatar1');
  const name1 = document.getElementById('podiumName1');
  const pts1 = document.getElementById('podiumPts1');
  if (avatar1) avatar1.src = p1.avatar || DEFAULT_VIEWER_AVATAR;
  if (name1) name1.innerHTML = formatPodiumNameHtml(p1.nickname, 'Champion');
  if (pts1) pts1.textContent = `${p1.pts} Poin`;

  const avatar2 = document.getElementById('podiumAvatar2');
  const name2 = document.getElementById('podiumName2');
  const pts2 = document.getElementById('podiumPts2');
  if (avatar2) avatar2.src = p2.avatar || DEFAULT_VIEWER_AVATAR;
  if (name2) name2.innerHTML = formatPodiumNameHtml(p2.nickname, '—');
  if (pts2) pts2.textContent = `${p2.pts} Poin`;

  const avatar3 = document.getElementById('podiumAvatar3');
  const name3 = document.getElementById('podiumName3');
  const pts3 = document.getElementById('podiumPts3');
  if (avatar3) avatar3.src = p3.avatar || DEFAULT_VIEWER_AVATAR;
  if (name3) name3.innerHTML = formatPodiumNameHtml(p3.nickname, '—');
  if (pts3) pts3.textContent = `${p3.pts} Poin`;

  const standingsList = document.getElementById('tourneyStandingsList');
  if (standingsList) {
    const runnersUp = sortedPlayers.slice(3, 10);
    if (runnersUp.length === 0) {
      standingsList.innerHTML = `<div class="tourney-standings-empty">Semua penonton lainnya siap menyusul di game berikutnya!</div>`;
    } else {
      standingsList.innerHTML = runnersUp.map((p, idx) => {
        const rankNum = idx + 4;
        const trophies = (typeof getPlayerTrophies === 'function') ? getPlayerTrophies(p.nickname) : 0;
        const trophyHtml = (trophies > 0)
          ? `<span class="tourney-trophy-tag" title="${trophies} Trofi"><i class="fa-solid fa-trophy"></i> ${trophies}</span>`
          : '';
        return `
          <div class="tourney-standings-row">
            <div class="tourney-row-left">
              <span class="tourney-rank-pill">#${rankNum}</span>
              <img class="tourney-row-avatar" src="${p.avatar || DEFAULT_VIEWER_AVATAR}" referrerpolicy="no-referrer" onerror="handleViewerAvatarError(this)" alt="${escapeHTML(p.nickname)}">
              <span class="tourney-row-name">${escapeHTML(p.nickname)}${trophyHtml}</span>
            </div>
            <span class="tourney-row-pts">${p.pts} Poin</span>
          </div>
        `;
      }).join('');
    }
  }

  const overlay = document.getElementById('tourneyPodiumOverlay');
  if (overlay) overlay.classList.add('show');

  if (window.sounds && typeof window.sounds.playWin === 'function') {
    try { window.sounds.playWin(); } catch(e) {}
  }
  if (typeof triggerConfetti === 'function') {
    try { triggerConfetti(); } catch(e) {}
  }

  // Catat Trofi Juara Turnamen untuk Juara 1
  if (!isManualPreview && sortedPlayers.length > 0 && sortedPlayers[0].nickname && typeof addPlayerTrophy === 'function') {
    addPlayerTrophy(sortedPlayers[0].nickname);
  }

  startTourneyCountdown(tourneySettings.podiumDuration || 8, isManualPreview);
}

function startTourneyCountdown(totalSec, isManualPreview = false) {
  if (tourneyCountdownTimer) {
    clearInterval(tourneyCountdownTimer);
    tourneyCountdownTimer = null;
  }

  let remaining = totalSec;
  const secElem = document.getElementById('tourneyCountdownSec');
  const fillElem = document.getElementById('tourneyCountdownFill');

  if (secElem) secElem.textContent = remaining;
  if (fillElem) {
    fillElem.style.transition = 'none';
    fillElem.style.width = '100%';
    setTimeout(() => {
      if (fillElem) {
        fillElem.style.transition = `width ${totalSec}s linear`;
        fillElem.style.width = '0%';
      }
    }, 40);
  }

  tourneyCountdownTimer = setInterval(() => {
    remaining--;
    if (secElem) secElem.textContent = Math.max(0, remaining);

    if (remaining <= 0) {
      clearInterval(tourneyCountdownTimer);
      tourneyCountdownTimer = null;
      if (isManualPreview) {
        closeTourneyPodium();
        if (typeof showToast === 'function') showToast('✅ Pratinjau Podium Selesai', 2000);
      } else {
        finishTourneyTransition();
      }
    }
  }, 1000);
}

window.skipTourneyTransitionNow = function(e) {
  if (e) e.stopPropagation();
  if (tourneyCountdownTimer) {
    clearInterval(tourneyCountdownTimer);
    tourneyCountdownTimer = null;
  }
  finishTourneyTransition();
};

window.previewTourneyPodium = function(e) {
  if (e) e.stopPropagation();
  const settingsDropdown = document.getElementById('settingsDropdown');
  if (settingsDropdown) settingsDropdown.classList.remove('open');
  triggerTourneyPodiumFinale(true);
};

function closeTourneyPodium() {
  isTourneyPodiumActive = false;
  const overlay = document.getElementById('tourneyPodiumOverlay');
  if (overlay) overlay.classList.remove('show');
}

function resetLeaderboardDataQuietly() {
  try {
    // Reset skor balapan ronde turnamen di memori agar sesi turnamen baru mulai dari 0
    tourneySessionScores = {};
    tourneySessionRounds = 0;
    
    // CATATAN PENTING: JANGAN hapus keys localStorage (pts_daily_ dan pts_)
    // Data localStorage tetap aman diakumulasikan sepanjang siaran live untuk Poster Rekap Harian (single_recap.html).
    
    if (typeof renderLeaderboard === 'function') {
      renderLeaderboard();
    }
    console.log('[Tourney] Leaderboard visual reset for next round (daily & all-time recap data preserved)');
  } catch(e) {
    console.error('[Tourney] Error resetting leaderboard quietly:', e);
  }
}

function finishTourneyTransition() {
  closeTourneyPodium();
  const nextMode = tourneyPendingNextMode || pickNextRandomGameMode();
  const nextGameName = GAME_MODE_PRETTY_NAMES[nextMode] || nextMode.toUpperCase();

  tourneySessionScores = {};
  tourneySessionRounds = 0;
  updateTourneyUIElements();

  if (tourneySettings.resetLeaderboardOnWin) {
    resetLeaderboardDataQuietly();
  }

  if (typeof changeGameModeDirect === 'function') {
    changeGameModeDirect(nextMode);
  }

  if (typeof showToast === 'function') {
    const targetText = (tourneySettings.triggerType === 'rounds')
      ? `${tourneySettings.targetRounds} Ronde`
      : `${tourneySettings.targetScore} Poin`;
    const resetNote = tourneySettings.resetLeaderboardOnWin ? ' (Top Rank Direset)' : '';
    showToast(`🏆 Turnamen Baru: ${nextGameName}! Target: ${targetText}${resetNote}`, 3500);
  }

  try {
    if (typeof localSocket !== 'undefined' && localSocket && localSocket.emit) {
      localSocket.emit('dashboard-change-game', nextMode);
    }
  } catch(e) {}
}

function initTourneyEngine() {
  updateTourneyUIElements();
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTourneyEngine);
} else {
  try { initTourneyEngine(); } catch(e) {}
}

// ═════════════════════════════════════════════════════════════════════════════
// 🏆 TOP RANK DISPLAY MODE & OVERLAY TOP 10 / TOP 20 SETTINGS
// ═════════════════════════════════════════════════════════════════════════════
var topRankDisplayMode = (function() {
  try {
    const v = localStorage.getItem('wordle_topRankDisplayMode');
    if (v === 'top3' || v === 'top10_overlay' || v === 'both' || v === 'off') return v;
  } catch (e) {}
  return 'top3';
})();

var topRankListLimit = (function() {
  try {
    const n = parseInt(localStorage.getItem('wordle_topRankListLimit'), 10);
    if (n === 10 || n === 20) return n;
  } catch (e) {}
  return 10;
})();

var top20Layout = (function() {
  try {
    const v = localStorage.getItem('wordle_top20Layout');
    if (v === '2col' || v === '2page') return v;
  } catch (e) {}
  return '2col';
})();

var top10EveryNRounds = (function() {
  try {
    const n = parseInt(localStorage.getItem('wordle_top10EveryNRounds'), 10);
    if ([1, 2, 3, 5].includes(n)) return n;
  } catch (e) {}
  return 1;
})();

window._lastWinRankSnapshot = null;

function getRankedSessionPlayers() {
  const isTourneyRace = (typeof tourneySettings !== 'undefined' && tourneySettings && tourneySettings.enabled && tourneySettings.resetLeaderboardOnWin);
  let entries = [];
  if (isTourneyRace && typeof tourneySessionScores !== 'undefined') {
    entries = Object.entries(tourneySessionScores)
      .filter(([_, data]) => (data && (data.pts || 0) > 0))
      .map(([username, data]) => ({
        username,
        pts: data.pts || 0,
        avatar: data.avatar || (typeof getUserAvatar === 'function' ? getUserAvatar(username) : DEFAULT_VIEWER_AVATAR)
      }));
  } else if (typeof playerPoints !== 'undefined' && playerPoints) {
    const ptsField = (typeof currentLbTab === 'string' ? currentLbTab : 'session') + 'Pts';
    entries = Object.entries(playerPoints)
      .filter(([_, data]) => data && (data[ptsField] || 0) > 0)
      .map(([username, data]) => ({
        username,
        pts: data[ptsField] || 0,
        avatar: data.avatar || (typeof getUserAvatar === 'function' ? getUserAvatar(username) : DEFAULT_VIEWER_AVATAR)
      }));
  }
  entries.sort((a, b) => b.pts - a.pts);
  return entries.map((item, idx) => ({ ...item, rank: idx + 1 }));
}
window.getRankedSessionPlayers = getRankedSessionPlayers;

function applyTopRankDisplayModeUI() {
  const hideBar = (topRankDisplayMode === 'top10_overlay' || topRankDisplayMode === 'off');
  const overlayEnabled = (topRankDisplayMode === 'top10_overlay' || topRankDisplayMode === 'both');

  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.toggle('hide-top-rank-bar', hideBar);
  }
  const modeSel = document.getElementById('topRankDisplayModeSelect');
  if (modeSel) modeSel.value = topRankDisplayMode;

  const limitRow = document.getElementById('topRankLimitRow');
  if (limitRow) limitRow.style.display = overlayEnabled ? 'flex' : 'none';
  const limitSel = document.getElementById('topRankListLimitSelect');
  if (limitSel) limitSel.value = String(topRankListLimit);

  const layoutRow = document.getElementById('top20LayoutRow');
  if (layoutRow) layoutRow.style.display = (overlayEnabled && topRankListLimit === 20) ? 'flex' : 'none';
  const layoutSel = document.getElementById('top20LayoutSelect');
  if (layoutSel) layoutSel.value = top20Layout;

  const intervalRow = document.getElementById('top10IntervalRow');
  if (intervalRow) intervalRow.style.display = overlayEnabled ? 'flex' : 'none';
  const intervalSel = document.getElementById('top10EveryNRoundsSelect');
  if (intervalSel) intervalSel.value = String(top10EveryNRounds);

  // Sync Word Clash Settings Tab (Mini & Gaya -> Klasemen HOF & Top 10/20)
  const wcModeNames = {
    top3: 'Bar HOF',
    top10_overlay: `Overlay Top ${topRankListLimit}`,
    both: `Bar + Top ${topRankListLimit}`,
    off: 'OFF'
  };
  const wcModeLbl = document.getElementById('wcTopRankModeLabel');
  if (wcModeLbl) wcModeLbl.textContent = wcModeNames[topRankDisplayMode] || 'Bar HOF';
  document.querySelectorAll('[data-wc-topmode]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-wc-topmode') === topRankDisplayMode);
  });

  const wcSubWrap = document.getElementById('wcTopRankSubControls');
  if (wcSubWrap) wcSubWrap.style.display = overlayEnabled ? 'block' : 'none';

  const wcLimLbl = document.getElementById('wcTopRankLimitLabel');
  if (wcLimLbl) wcLimLbl.textContent = `Top ${topRankListLimit}`;
  document.querySelectorAll('[data-wc-toplimit]').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-wc-toplimit'), 10) === topRankListLimit);
  });

  const wcLayWrap = document.getElementById('wcTop20LayoutWrap');
  if (wcLayWrap) wcLayWrap.style.display = (overlayEnabled && topRankListLimit === 20) ? 'block' : 'none';
  const wcLayLbl = document.getElementById('wcTop20LayoutLabel');
  if (wcLayLbl) wcLayLbl.textContent = (top20Layout === '2page') ? '1 Kolom × 2 Hal' : '2 Kolom × 10';
  document.querySelectorAll('[data-wc-toplayout]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-wc-toplayout') === top20Layout);
  });

  const wcIntLbl = document.getElementById('wcTopIntervalLabel');
  if (wcIntLbl) wcIntLbl.textContent = `${top10EveryNRounds} Match`;
  document.querySelectorAll('[data-wc-topint]').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-wc-topint'), 10) === top10EveryNRounds);
  });
}
window.applyTopRankDisplayModeUI = applyTopRankDisplayModeUI;

function setTopRankDisplayMode(mode, skipSync) {
  const valid = (mode === 'top3' || mode === 'top10_overlay' || mode === 'both' || mode === 'off') ? mode : 'top3';
  topRankDisplayMode = valid;
  try { localStorage.setItem('wordle_topRankDisplayMode', valid); } catch (e) {}
  if (typeof resetWinTop10RoundCounter === 'function') resetWinTop10RoundCounter();
  if (typeof resetWcTopOverlayCounter === 'function') resetWcTopOverlayCounter();
  applyTopRankDisplayModeUI();
  if (!skipSync && typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('sync-game-settings-from-overlay', { topRankDisplayMode: valid });
  }
  if (!skipSync && typeof showToast === 'function') {
    const labels = {
      top3: 'Top Rank: Bar Top 3 / HOF (Saat Main)',
      top10_overlay: `Top Rank: Overlay Top ${topRankListLimit} (Setelah Menang)`,
      both: `Top Rank: Bar + Overlay Top ${topRankListLimit}`,
      off: 'Top Rank & Overlay Klasemen: Nonaktif (OFF)'
    };
    showToast(labels[valid], 1800);
  }
}
window.setTopRankDisplayMode = setTopRankDisplayMode;

function setTopRankListLimit(val, skipSync) {
  const parsed = parseInt(val, 10);
  const safe = (parsed === 20) ? 20 : 10;
  topRankListLimit = safe;
  try { localStorage.setItem('wordle_topRankListLimit', String(safe)); } catch (e) {}
  applyTopRankDisplayModeUI();
  if (!skipSync && typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('sync-game-settings-from-overlay', { topRankListLimit: safe });
  }
  if (!skipSync && typeof showToast === 'function') {
    showToast(`Overlay Klasemen: Top ${safe}`, 1600);
  }
}
window.setTopRankListLimit = setTopRankListLimit;

function setTop20Layout(val, skipSync) {
  const safe = (val === '2page') ? '2page' : '2col';
  top20Layout = safe;
  try { localStorage.setItem('wordle_top20Layout', safe); } catch (e) {}
  applyTopRankDisplayModeUI();
  if (!skipSync && typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('sync-game-settings-from-overlay', { top20Layout: safe });
  }
  if (!skipSync && typeof showToast === 'function') {
    showToast(safe === '2col' ? 'Layout Top 20: 2 Kolom × 10 Baris' : 'Layout Top 20: 1 Kolom × 2 Halaman', 1600);
  }
}
window.setTop20Layout = setTop20Layout;

function setTop10EveryNRounds(val, skipSync) {
  const parsed = parseInt(val, 10);
  const safe = [1, 2, 3, 5].includes(parsed) ? parsed : 1;
  top10EveryNRounds = safe;
  try { localStorage.setItem('wordle_top10EveryNRounds', String(safe)); } catch (e) {}
  if (typeof resetWinTop10RoundCounter === 'function') resetWinTop10RoundCounter();
  if (typeof resetWcTopOverlayCounter === 'function') resetWcTopOverlayCounter();
  applyTopRankDisplayModeUI();
  if (!skipSync && typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('sync-game-settings-from-overlay', { top10EveryNRounds: safe });
  }
  if (!skipSync && typeof showToast === 'function') {
    showToast(`Overlay Klasemen tampil setiap ${safe} ronde`, 1600);
  }
}
window.setTop10EveryNRounds = setTop10EveryNRounds;

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyTopRankDisplayModeUI);
  } else {
    try { applyTopRankDisplayModeUI(); } catch (e) {}
  }
}

function addPoints(userData, points) {
  if (!userData || !userData.nickname) return;
  if (userData.uniqueId === 'system' || userData.isStarter) return;
  const username = userData.nickname;

  // Snapshot rank & points BEFORE adding points (for #winOverlay counter -> rank morph)
  const beforeRanked = getRankedSessionPlayers();
  const beforeEntry = beforeRanked.find(p => p.username === username);
  const prevRank = beforeEntry ? beforeEntry.rank : null;
  const prevPts = beforeEntry ? beforeEntry.pts : 0;

  const freshAvatar = extractBestAvatarFromPayload(userData);
  if (freshAvatar && !isUnsupportedAvatarUrl(freshAvatar)) {
    setUserAvatar(username, freshAvatar);
    try { localStorage.setItem('pts_avatar_' + username, freshAvatar); } catch(e) {}
  }
  if (!playerPoints[username]) {
    playerPoints[username] = {
      avatar: freshAvatar || getUserAvatar(username),
      sessionPts: getDailyPts(username),
      weeklyPts: getWeeklyPts(username),
      allTimePts: getWeeklyPts(username)
    };
  }
  playerPoints[username].sessionPts += points;
  playerPoints[username].weeklyPts += points;
  playerPoints[username].allTimePts = playerPoints[username].weeklyPts;
  if (freshAvatar && !isUnsupportedAvatarUrl(freshAvatar)) {
    playerPoints[username].avatar = freshAvatar;
  } else if (isUnsupportedAvatarUrl(playerPoints[username].avatar)) {
    playerPoints[username].avatar = getUserAvatar(username);
  }
  saveDailyPts(username, playerPoints[username].sessionPts);
  saveWeeklyPts(username, playerPoints[username].weeklyPts);
  if (typeof recordTourneySessionScore === 'function') {
    recordTourneySessionScore(userData, points);
  }

  // Snapshot rank & points AFTER adding points
  const afterRanked = getRankedSessionPlayers();
  const afterEntry = afterRanked.find(p => p.username === username);
  window._lastWinRankSnapshot = {
    username,
    earnedPts: points,
    prevPts,
    newPts: afterEntry ? afterEntry.pts : (prevPts + points),
    prevRank,
    newRank: afterEntry ? afterEntry.rank : 1,
    ts: Date.now()
  };

  renderLeaderboard();
  if (typeof renderFloatingLeaderboard === 'function' && (typeof window !== 'undefined' ? window.isFloatingLbVisible : isFloatingLbVisible)) {
    renderFloatingLeaderboard();
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// 🏆 TOURNAMENT TROPHY TRACKING (BADGE KOLEKSI PIALA)
// ═════════════════════════════════════════════════════════════════════════════
function addPlayerTrophy(username) {
  if (!username) return 0;
  const clean = String(username).replace(/^@+/, '').trim();
  if (!clean || clean === 'Belum Ada' || clean === '—') return 0;
  const key = 'pts_trophy_' + clean;
  const cur = parseInt(localStorage.getItem(key)) || 0;
  const next = cur + 1;
  try {
    localStorage.setItem(key, next);
  } catch(e) {}
  return next;
}
window.addPlayerTrophy = addPlayerTrophy;

function getPlayerTrophies(username) {
  if (!username) return 0;
  const clean = String(username).replace(/^@+/, '').trim();
  return parseInt(localStorage.getItem('pts_trophy_' + clean)) || 0;
}
window.getPlayerTrophies = getPlayerTrophies;

function switchLbTab(tab) {
  const normalizedTab = (tab === 'alltime' || tab === 'weekly') ? 'weekly' : 'session';
  if (currentLbTab === normalizedTab) return;
  currentLbTab = normalizedTab;
  const tabSession = document.getElementById('tab-session');
  const tabWeekly = document.getElementById('tab-weekly') || document.getElementById('tab-alltime');
  if (tabSession) tabSession.classList.toggle('active', currentLbTab === 'session');
  if (tabWeekly) tabWeekly.classList.toggle('active', currentLbTab === 'weekly');
  
  renderLeaderboard();
}

var prevLbRankMap = prevLbRankMap || new Map();
var prevLbContextKey = prevLbContextKey || '';
var lbRankEffectTimers = lbRankEffectTimers || [];

function clearLbRankEffects(lbList) {
  if (!Array.isArray(lbRankEffectTimers)) lbRankEffectTimers = [];
  lbRankEffectTimers.forEach(t => clearTimeout(t));
  lbRankEffectTimers = [];
  if (!lbList) return;
  lbList.querySelectorAll('.lb-rank-delta-badge, .lb-crown-drop').forEach(el => el.remove());
  lbList.querySelectorAll('.lb-item').forEach(el => {
    el.classList.remove('lb-rank-up', 'lb-rank-down', 'lb-new-king');
  });
}

function applyLbRankTransitions(lbList, changes) {
  if (!lbList || !changes || changes.length === 0) return;
  if (typeof isGameAnimationsEnabled !== 'undefined' && !isGameAnimationsEnabled) return;
  const items = lbList.querySelectorAll('.lb-item');
  let hasAnyChange = false;

  changes.forEach(ch => {
    const item = items[ch.index];
    if (!item) return;

    if (ch.dir === 'up') {
      hasAnyChange = true;
      item.classList.remove('lb-rank-up', 'lb-rank-down', 'lb-new-king');
      void item.offsetWidth;
      item.classList.add('lb-rank-up');
      if (ch.isNewKing) item.classList.add('lb-new-king');

      const badge = document.createElement('span');
      badge.className = 'lb-rank-delta-badge' + (ch.isNewKing ? ' is-king' : '');
      badge.innerHTML = ch.delta > 0
        ? `<i class="fa-solid fa-caret-up"></i>${ch.delta}`
        : '<i class="fa-solid fa-caret-up"></i>TOP 3';
      item.appendChild(badge);

      if (ch.isNewKing) {
        const avWrap = item.querySelector('.lb-avatar-wrapper');
        if (avWrap) {
          const crown = document.createElement('i');
          crown.className = 'fa-solid fa-crown lb-crown-drop';
          avWrap.appendChild(crown);
        }
      }
    } else if (ch.dir === 'down') {
      hasAnyChange = true;
      item.classList.remove('lb-rank-up', 'lb-rank-down', 'lb-new-king');
      void item.offsetWidth;
      item.classList.add('lb-rank-down');
    }
  });

  if (hasAnyChange) {
    const fadeT = setTimeout(() => {
      if (!lbList) return;
      lbList.querySelectorAll('.lb-rank-delta-badge, .lb-crown-drop').forEach(el => el.classList.add('is-fading'));
      lbList.querySelectorAll('.lb-item').forEach(el => {
        el.classList.remove('lb-rank-up', 'lb-rank-down', 'lb-new-king');
      });
    }, 2400);
    const cleanT = setTimeout(() => {
      clearLbRankEffects(lbList);
    }, 2800);
    lbRankEffectTimers.push(fadeT, cleanT);
  }
}

function renderLeaderboard() {
  const lbList = document.getElementById('lbList');
  if (!lbList) return;
  
  const dailyBadge = document.getElementById('lbDailyBadge');
  const isTourneyRace = (typeof tourneySettings !== 'undefined' && tourneySettings && tourneySettings.enabled && tourneySettings.resetLeaderboardOnWin);
  const contextKey = `${currentGameMode}:${currentLbTab}:${isTourneyRace ? 't' : 'r'}`;
  
  if (dailyBadge) {
    dailyBadge.innerHTML = isTourneyRace 
      ? '<span class="lb-pulse-dot" style="background:#f59e0b;"></span> Ronde Turnamen'
      : '<span class="lb-pulse-dot"></span> Sesi Hari Ini';
  }

  let sortedPlayers = [];
  if (isTourneyRace) {
    // Mode turnamen dengan reset visual: tampilkan klasemen ronde turnamen saat ini (mulai dari 0 setiap ronde)
    sortedPlayers = Object.entries(tourneySessionScores)
      .filter(([_, data]) => (data.pts || 0) > 0)
      .sort((a, b) => b[1].pts - a[1].pts)
      .slice(0, 3)
      .map(([username, data]) => [username, {
        avatar: data.avatar || DEFAULT_VIEWER_AVATAR,
        sessionPts: data.pts,
        weeklyPts: data.pts,
        allTimePts: data.pts
      }]);
  } else {
    // Mode reguler: tampilkan akumulasi sesi harian
    sortedPlayers = Object.entries(playerPoints)
      .filter(([_, data]) => data[currentLbTab + 'Pts'] > 0)
      .sort((a, b) => b[1][currentLbTab + 'Pts'] - a[1][currentLbTab + 'Pts'])
      .slice(0, 3); // Top 3
  }
    
  if (sortedPlayers.length === 0) {
    prevLbRankMap = new Map();
    prevLbContextKey = contextKey;
    clearLbRankEffects(lbList);
    lbList.innerHTML = '<div style="text-align:center;font-size:10.5px;color:rgba(255,255,255,0.45);padding:4px;">Belum ada tebakan benar</div>';
    if (typeof renderFloatingLeaderboard === 'function' && (typeof window !== 'undefined' ? window.isFloatingLbVisible : isFloatingLbVisible)) {
      renderFloatingLeaderboard();
    }
    return;
  }

  if (!(prevLbRankMap instanceof Map)) prevLbRankMap = new Map();
  if (typeof prevLbContextKey !== 'string') prevLbContextKey = '';

  // Hitung perubahan peringkat dibanding render sebelumnya (hanya pada mode & tab yang sama)
  const rankChanges = [];
  if (prevLbContextKey === contextKey && prevLbRankMap.size > 0) {
    sortedPlayers.forEach(([username], index) => {
      const prevIdx = prevLbRankMap.get(username);
      if (prevIdx !== undefined && index < prevIdx) {
        rankChanges.push({ index, dir: 'up', delta: prevIdx - index, isNewKing: index === 0 });
      } else if (prevIdx === undefined && prevLbRankMap.size >= 1) {
        // Pemain baru masuk ke Top 3 saat sudah ada pemain lain di papan
        const isDisplacing = prevLbRankMap.size >= 3 || index < prevLbRankMap.size;
        if (isDisplacing) {
          rankChanges.push({ index, dir: 'up', delta: 0, isNewKing: index === 0 });
        }
      } else if (prevIdx !== undefined && index > prevIdx) {
        rankChanges.push({ index, dir: 'down', delta: 0, isNewKing: false });
      }
    });
  }

  // Simpan snapshot peringkat terbaru
  prevLbContextKey = contextKey;
  prevLbRankMap = new Map();
  sortedPlayers.forEach(([username], index) => {
    prevLbRankMap.set(username, index);
  });

  // Clear if previously showing the empty message
  if (lbList.querySelector('div:not(.lb-item)')) {
    lbList.innerHTML = '';
  }

  const existingItems = lbList.querySelectorAll('.lb-item');

  // If item count changed, rebuild cleanly
  if (existingItems.length !== sortedPlayers.length) {
    clearLbRankEffects(lbList);
    lbList.innerHTML = sortedPlayers.map(([username, data], index) => {
      const isChamp = isPlayerStreakChampion(username);
      const avatarTierCls = isChamp ? (' streak-' + getStreakTierInfo(activeChampionStreak.count).tierClass) : '';
      const lbAv = resolveViewerAvatar(data.avatar, username);
      return `
      <div class="lb-item">
        <div class="lb-avatar-wrapper">
          <img src="${lbAv}" referrerpolicy="no-referrer" data-orig-src="${escapeHTML(lbAv)}" data-avatar-name="${escapeHTML(username)}" class="lb-avatar${avatarTierCls}" onerror="handleViewerAvatarError(this, this.dataset.avatarName)">
          <div class="lb-rank rank-${index + 1}">${index + 1}</div>
        </div>
        <div class="lb-info">
          <span class="lb-name">${escapeHTML(username)}</span>
          <div class="lb-pts-row">
            <span class="lb-pts">${data[currentLbTab + 'Pts']} pts</span>
            <span class="lb-streak-slot">${getLeaderboardStreakHTML(username, 'lb')}</span>
          </div>
        </div>
      </div>
    `;
    }).join('');
    if (rankChanges.length > 0) {
      applyLbRankTransitions(lbList, rankChanges);
    }
    if (typeof renderFloatingLeaderboard === 'function' && (typeof window !== 'undefined' ? window.isFloatingLbVisible : isFloatingLbVisible)) {
      renderFloatingLeaderboard();
    }
    return;
  }

  // In-place DOM update without destroying pills (Zero Flicker!)
  if (rankChanges.length > 0) {
    clearLbRankEffects(lbList);
  }
  sortedPlayers.forEach(([username, data], index) => {
    const item = existingItems[index];
    if (!item) return;

    const avatarImg = item.querySelector('.lb-avatar');
    const newAvatar = resolveViewerAvatar(data.avatar, username);
    if (avatarImg) {
      const prevOrig = (avatarImg.dataset && avatarImg.dataset.origSrc) || avatarImg.getAttribute('src') || '';
      if (prevOrig !== newAvatar) {
        applyAvatarToImg(avatarImg, newAvatar, username);
      } else if (avatarImg.dataset) {
        avatarImg.dataset.avatarName = username;
      }
      ['streak-tier-orange', 'streak-tier-cyan', 'streak-tier-violet', 'streak-tier-gold', 'streak-tier-mythic'].forEach(c => avatarImg.classList.remove(c));
      if (isPlayerStreakChampion(username)) {
        avatarImg.classList.add('streak-' + getStreakTierInfo(activeChampionStreak.count).tierClass);
      }
    }

    const nameSpan = item.querySelector('.lb-name');
    if (nameSpan && nameSpan.textContent !== username) {
      nameSpan.textContent = username;
    }

    const ptsSpan = item.querySelector('.lb-pts');
    const newPtsText = `${data[currentLbTab + 'Pts']} pts`;
    if (ptsSpan && ptsSpan.textContent !== newPtsText) {
      ptsSpan.textContent = newPtsText;
      if (typeof isGameAnimationsEnabled === 'undefined' || isGameAnimationsEnabled) {
        ptsSpan.classList.remove('lb-pts-pop');
        void ptsSpan.offsetWidth;
        ptsSpan.classList.add('lb-pts-pop');
        setTimeout(() => { if (ptsSpan) ptsSpan.classList.remove('lb-pts-pop'); }, 460);
      }
    }

    let streakSlot = item.querySelector('.lb-streak-slot');
    if (!streakSlot && ptsSpan && ptsSpan.parentNode) {
      streakSlot = document.createElement('span');
      streakSlot.className = 'lb-streak-slot';
      ptsSpan.parentNode.appendChild(streakSlot);
    }
    if (streakSlot) {
      streakSlot.innerHTML = getLeaderboardStreakHTML(username, 'lb');
    }

    const rankDiv = item.querySelector('.lb-rank');
    if (rankDiv) {
      rankDiv.className = `lb-rank rank-${index + 1}`;
      rankDiv.textContent = index + 1;
    }
  });

  if (rankChanges.length > 0) {
    applyLbRankTransitions(lbList, rankChanges);
  }

  if (typeof renderFloatingLeaderboard === 'function' && (typeof window !== 'undefined' ? window.isFloatingLbVisible : isFloatingLbVisible)) {
    renderFloatingLeaderboard();
  }
}
