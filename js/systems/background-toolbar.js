// ─── Collapsible Host Toolbar Toggle Logic ───
window.toggleHostToolbar = function(e) {
  if (e) e.stopPropagation();
  const toolbar = document.getElementById('hostMusicControl');
  if (!toolbar) return;
  const isCollapsed = toolbar.classList.toggle('is-collapsed');
  try {
    localStorage.setItem('host_toolbar_collapsed', isCollapsed ? '1' : '0');
  } catch(err) {}
  updateHostToolbarToggleIcon(isCollapsed);
};

function updateHostToolbarToggleIcon(isCollapsed) {
  const icon = document.getElementById('hostToolbarToggleIcon');
  const btn = document.getElementById('hostToolbarToggleBtn');
  if (icon) {
    if (isCollapsed) {
      icon.className = 'fa-solid fa-chevron-left';
      if (btn) btn.title = 'Tampilkan Toolbar Host';
    } else {
      icon.className = 'fa-solid fa-chevron-right';
      if (btn) btn.title = 'Sembunyikan Toolbar Host';
    }
  }
}

// Initialize toolbar state from localStorage
(function initHostToolbarState() {
  try {
    const saved = localStorage.getItem('host_toolbar_collapsed');
    if (saved === '1') {
      const toolbar = document.getElementById('hostMusicControl');
      if (toolbar) {
        toolbar.classList.add('is-collapsed');
        updateHostToolbarToggleIcon(true);
      }
    }
  } catch(err) {}
})();

// ─── Custom Confirm Modal ───
function showCustomConfirm(message, onConfirm) {
  const overlay = document.getElementById('confirmModal');
  const messageEl = document.getElementById('confirmModalMessage');
  const yesBtn = document.getElementById('confirmModalYes');
  const noBtn = document.getElementById('confirmModalNo');
  
  if (!overlay || !messageEl || !yesBtn || !noBtn) return;
  
  // Close settings dropdown so it doesn't cover the modal
  const dropdown = document.getElementById('settingsDropdown');
  if (dropdown) dropdown.classList.remove('open');
  
  messageEl.textContent = message;
  overlay.style.display = 'flex';
  
  // Clone nodes to clean up any previous click listeners
  const newYes = yesBtn.cloneNode(true);
  const newNo = noBtn.cloneNode(true);
  yesBtn.parentNode.replaceChild(newYes, yesBtn);
  noBtn.parentNode.replaceChild(newNo, noBtn);
  
  newYes.addEventListener('click', (e) => {
    e.stopPropagation();
    overlay.style.display = 'none';
    if (typeof onConfirm === 'function') onConfirm();
  });
  
  newNo.addEventListener('click', (e) => {
    e.stopPropagation();
    overlay.style.display = 'none';
  });
}

// ─── Reset Leaderboard (Direct helpers + Modal-confirmed UI triggers) ───
window.execResetDailyLeaderboard = function(fromRemote) {
  for (const username in playerPoints) {
    playerPoints[username].sessionPts = 0;
  }
  if (typeof tourneySessionScores !== 'undefined' && tourneySessionScores) {
    tourneySessionScores = {};
  }
  playerLikes = {};
  playerShares = {};
  playerGifts = {};
  playerActivePresence = {};

  const keysToRemove = [];
  const prefix = getPtsPrefix();
  const dailyPrefix = prefix + 'daily_';
  const likePrefix = 'pts_like_';
  const sharePrefix = 'pts_share_';
  const giftPrefix = 'pts_gift_';
  const activePrefix = 'pts_active_';
  const avatarPrefix = 'pts_avatar_';
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && (key.startsWith(dailyPrefix) || key.startsWith(likePrefix) || key.startsWith(sharePrefix) || key.startsWith(giftPrefix) || key.startsWith(activePrefix) || key.startsWith(avatarPrefix))) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(k => localStorage.removeItem(k));
  if (!fromRemote && typeof window.notifyServerLeaderboardReset === 'function') {
    window.notifyServerLeaderboardReset('daily');
  }

  if (typeof renderLeaderboard === 'function') renderLeaderboard();
  if (typeof renderFloatingLeaderboard === 'function') renderFloatingLeaderboard();
  if (typeof updateMarqueeUI === 'function') updateMarqueeUI(true);
  if (typeof showToast === 'function') showToast("Leaderboard Daily dan statistik keaktifan telah di-reset!");

  const dropdown = document.getElementById('settingsDropdown');
  if (dropdown) dropdown.classList.remove('show');
};

window.resetDailyLeaderboard = function(e) {
  if (e) e.stopPropagation();
  showCustomConfirm("Reset HANYA poin Daily untuk mode ini? Tindakan ini tidak bisa dibatalkan.", window.execResetDailyLeaderboard);
};

window.execResetLeaderboard = function(fromRemote) {
  playerPoints = {};
  if (typeof tourneySessionScores !== 'undefined' && tourneySessionScores) {
    tourneySessionScores = {};
  }
  const keysToRemove = [];
  const prefix = getPtsPrefix();
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(prefix)) {
      if (key.includes('_like_') || key.includes('_share_') || key.includes('_gift_') || key.includes('_active_') || key.includes('_avatar_')) continue;
      if (prefix === 'pts_' && isOtherGameModeKey(key)) continue;
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(k => localStorage.removeItem(k));

  if (typeof renderLeaderboard === 'function') renderLeaderboard();
  if (typeof renderFloatingLeaderboard === 'function') renderFloatingLeaderboard();
  if (!fromRemote && typeof window.notifyServerLeaderboardReset === 'function') {
    window.notifyServerLeaderboardReset('all');
  }
  if (typeof showToast === 'function') showToast("Peringkat Game (Daily / All Time) telah di-reset!");

  const dropdown = document.getElementById('settingsDropdown');
  if (dropdown) dropdown.classList.remove('show');
};

window.resetLeaderboard = function(e) {
  if (e) e.stopPropagation();
  showCustomConfirm("Reset Poin Daily dan All Time (Tebakan Game)? Tindakan ini tidak bisa dibatalkan.", window.execResetLeaderboard);
};

window.execResetTopSupporters = function(fromRemote) {
  playerLikes = {};
  playerShares = {};
  playerGifts = {};
  playerActivePresence = {};

  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && (key.includes('_like_') || key.includes('_share_') || key.includes('_gift_') || key.includes('_active_') || key.includes('_avatar_'))) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(k => localStorage.removeItem(k));

  if (typeof updateMarqueeUI === 'function') updateMarqueeUI(true);
  if (!fromRemote && typeof window.notifyServerLeaderboardReset === 'function') {
    window.notifyServerLeaderboardReset('supporters');
  }
  if (typeof showToast === 'function') showToast("Statistik Top Supporters telah di-reset!");

  const dropdown = document.getElementById('settingsDropdown');
  if (dropdown) dropdown.classList.remove('show');
};

window.resetTopSupporters = function(e) {
  if (e) e.stopPropagation();
  showCustomConfirm("Reset Statistik Top Supporters (Likes, Shares, Gifts, Active)? Tindakan ini tidak bisa dibatalkan.", window.execResetTopSupporters);
};

// ─── Export & Import Leaderboard Data ───
window.exportLeaderboardData = function(e) {
  if (e) e.stopPropagation();
  
  // Pastikan data pending di-flush ke storage sebelum ekspor
  if (typeof flushStorageSaves === 'function') flushStorageSaves();
  
  const exportPayload = {
    appName: "TikTok Wordle Live Game",
    version: "1.0",
    exportedAt: new Date().toISOString(),
    gameMode: currentGameMode,
    rawEntries: {},
    summary: {
      totalKeys: 0,
      totalPlayersRecorded: 0
    }
  };

  // Kumpulkan seluruh data pts_* dari localStorage (poin game, daily, weekly, supporter, avatar)
  const playersSet = new Set();
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('pts_')) {
      const val = localStorage.getItem(key);
      exportPayload.rawEntries[key] = val;
      exportPayload.summary.totalKeys++;
      
      const cleanName = key.replace(/^pts_(w500_|w600_|wfit_|colorfit_|wloop_|fill_|tango_|wgrid_|sqword_|wladder_|betweenle_|cascadle_|wanderwords_|wordcluster_|daily_|like_|share_|gift_|active_|avatar_)?/, '');
      if (cleanName) playersSet.add(cleanName);
    }
  }
  exportPayload.summary.totalPlayersRecorded = playersSet.size;

  if (exportPayload.summary.totalKeys === 0) {
    showToast("⚠️ Belum ada data leaderboard untuk diekspor!", 2500);
    return;
  }

  const jsonStr = JSON.stringify(exportPayload, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const d = new Date();
  const dateStr = d.toISOString().slice(0, 10);
  const timeStr = d.toTimeString().slice(0, 5).replace(':', '-');
  const filename = `leaderboard_backup_${dateStr}_${timeStr}.json`;
  
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  showToast(`📤 Ekspor berhasil! (${exportPayload.summary.totalKeys} data tersimpan)`, 2500);
  
  const dropdown = document.getElementById('settingsDropdown');
  if (dropdown) dropdown.classList.remove('show');
};

window.handleLeaderboardFileImport = function(input) {
  if (!input || !input.files || input.files.length === 0) return;
  const file = input.files[0];
  const reader = new FileReader();
  
  reader.onload = function(e) {
    try {
      const content = JSON.parse(e.target.result);
      if (!content || typeof content !== 'object') {
        throw new Error('Format JSON tidak valid');
      }

      let entriesToImport = {};
      if (content.rawEntries && typeof content.rawEntries === 'object') {
        entriesToImport = content.rawEntries;
      } else {
        // Fallback untuk file JSON flat key-value
        for (const k in content) {
          if (k.startsWith('pts_')) {
            entriesToImport[k] = content[k];
          }
        }
      }

      const count = Object.keys(entriesToImport).length;
      if (count === 0) {
        showToast("⚠️ File JSON tidak berisi data leaderboard yang valid!", 3000);
        input.value = '';
        return;
      }

      showCustomConfirm(`Impor ${count} data leaderboard dari "${file.name}"? Data saat ini akan digabungkan/diperbarui.`, () => {
        for (const key in entriesToImport) {
          localStorage.setItem(key, entriesToImport[key]);
        }
        
        // Reset cache memori avatar dan refresh state
        if (typeof avatarMemoryCache === 'object') {
          for (const k in avatarMemoryCache) delete avatarMemoryCache[k];
        }
        initWeeklyLeaderboard();
        initTrackers();
        renderLeaderboard();
        updateMarqueeUI(true);
        
        showToast(`✅ Berhasil mengimpor ${count} data leaderboard!`, 3000);
        input.value = '';
        
        const dropdown = document.getElementById('settingsDropdown');
        if (dropdown) dropdown.classList.remove('show');
      });
    } catch (err) {
      console.error("Gagal impor leaderboard:", err);
      showToast("❌ Gagal membaca file JSON!", 3000);
      input.value = '';
    }
  };
  
  reader.readAsText(file);
};

window.changeBackground = function() {
  const fileInput = document.getElementById('bgFileInput');
  if (fileInput && fileInput.files && fileInput.files.length > 0) {
    const file = fileInput.files[0];
    console.log("Memulai proses upload file background:", file.name, "Ukuran:", file.size);
    const reader = new FileReader();
    reader.onload = function(e) {
      const img = new Image();
      img.onload = function() {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1280;
        const MAX_HEIGHT = 720;
        let width = img.width;
        let height = img.height;
        
        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        try {
          localStorage.setItem('custom_bg_url', dataUrl);
          localStorage.removeItem('custom_bg_color'); // Clear solid color if image is set
          const toggle = document.getElementById('dynamicBgToggle');
          toggleDynamicBg(false);
          applyStaticBg();
          showToast("Background berhasil diubah!");
          fileInput.value = '';
          console.log("Background file lokal berhasil disimpan dan diterapkan!");
        } catch(err) {
          console.error("Gagal menyimpan gambar ke localStorage:", err);
          showToast("Error: Memori penuh atau file terlalu besar!", 4000);
        }
      };
      img.onerror = function(err) {
        console.error("Gagal memuat elemen gambar:", err);
        showToast("Error: File gambar tidak valid!", 3000);
      };
      img.src = e.target.result;
    };
    reader.onerror = function(err) {
      console.error("FileReader error:", err);
      showToast("Error membaca file!", 3000);
    };
    reader.readAsDataURL(file);
    return;
  }

  const url = document.getElementById('bgUrlInput').value.trim();
  if (url) {
    console.log("Terapkan custom background URL:", url);
    try {
      localStorage.setItem('custom_bg_url', url);
      localStorage.removeItem('custom_bg_color'); // Clear solid color if image URL is set
      const toggle = document.getElementById('dynamicBgToggle');
      if (toggle) toggle.checked = false;
      toggleDynamicBg(false);
      
      applyStaticBg();
      showToast("Background berhasil diubah!");
    } catch(err) {
      console.error("Gagal menyimpan URL ke localStorage:", err);
      showToast("Error: Memori penyimpanan penuh!", 4000);
    }
  } else {
    localStorage.removeItem('custom_bg_url');
    applyStaticBg();
    showToast("Background custom dihapus!");
  }
};

window.applyPresetBackground = function(url, e) {
  if (e) e.stopPropagation();
  if (!url) { if (typeof clearBackground === 'function') clearBackground(); return; }
  try {
    localStorage.setItem('custom_bg_url', url);
    localStorage.removeItem('custom_bg_color');
    const urlInp = document.getElementById('bgUrlInput');
    if (urlInp) urlInp.value = url;
    const toggle = document.getElementById('dynamicBgToggle');
    if (toggle) toggle.checked = false;
    if (typeof toggleDynamicBg === 'function') toggleDynamicBg(false);
    if (typeof applyStaticBg === 'function') applyStaticBg();
    if (typeof showToast === 'function') showToast('Background diterapkan!', 1500);
  } catch (err) {}
};

window.updateBgEffects = function() {
  const blurSlider = document.getElementById('bgBlurSlider');
  const dimSlider = document.getElementById('bgDimSlider');
  if (!blurSlider || !dimSlider) return;

  const blurVal = blurSlider.value;
  const dimVal = dimSlider.value;
  
  const blurLabel = document.getElementById('bgBlurValue');
  if (blurLabel) blurLabel.textContent = `${blurVal}px`;
  const dimLabel = document.getElementById('bgDimValue');
  if (dimLabel) dimLabel.textContent = `${dimVal}%`;

  localStorage.setItem('custom_bg_blur', blurVal);
  localStorage.setItem('custom_bg_dim', dimVal);
  
  if (typeof window.applyBgEffects === 'function') {
    window.applyBgEffects(blurVal, dimVal);
  }
};

window.resetBgEffects = function(e) {
  if (e) e.stopPropagation();
  const blurSlider = document.getElementById('bgBlurSlider');
  const dimSlider = document.getElementById('bgDimSlider');
  if (blurSlider) blurSlider.value = 12;
  if (dimSlider) dimSlider.value = 60;
  window.updateBgEffects();
  showToast('↺ Efek Blur (12px) & Kegelapan (60%) di-reset ke default!', 2000);
};

window.applyBgEffects = function(blurVal, dimVal) {
  const overlay = document.querySelector('.glass-overlay');
  if (overlay) {
    overlay.style.backdropFilter = `blur(${blurVal}px)`;
    overlay.style.webkitBackdropFilter = `blur(${blurVal}px)`;
    const op = dimVal / 100;
    overlay.style.background = `rgba(0, 0, 0, ${op})`;
  }
};

// --- Hapus background custom (gambar/URL/warna solid) ---
window.clearBackground = function() {
  localStorage.removeItem('custom_bg_url');
  localStorage.removeItem('custom_bg_color');

  // Reset URL input
  const urlInput = document.getElementById('bgUrlInput');
  if (urlInput) urlInput.value = '';
  const fileInput = document.getElementById('bgFileInput');
  if (fileInput) fileInput.value = '';

  // Reset RGB picker ke default
  const rSlider = document.getElementById('rgbR');
  const gSlider = document.getElementById('rgbG');
  const bSlider = document.getElementById('rgbB');
  if (rSlider) rSlider.value = 32;
  if (gSlider) gSlider.value = 33;
  if (bSlider) bSlider.value = 36;
  updateRgbPreview(32, 33, 36);

  applyStaticBg();
  showToast('🗑️ Background dihapus — kembali ke warna default', 2000);
};

// --- RGB helper: update preview swatch + hex code ---
function updateRgbPreview(r, g, b) {
  const hex = '#' + [r, g, b].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
  const preview = document.getElementById('bgColorPreview');
  const hexInput = document.getElementById('bgHexInput');
  const rVal = document.getElementById('rgbRVal');
  const gVal = document.getElementById('rgbGVal');
  const bVal = document.getElementById('rgbBVal');
  if (preview) preview.style.background = hex;
  if (hexInput) hexInput.value = hex;
  if (rVal) rVal.textContent = r;
  if (gVal) gVal.textContent = g;
  if (bVal) bVal.textContent = b;
}
window.updateRgbPreview = updateRgbPreview;

// --- Fired when RGB sliders move ---
window.onRgbSliderChange = function() {
  const r = parseInt(document.getElementById('rgbR').value);
  const g = parseInt(document.getElementById('rgbG').value);
  const b = parseInt(document.getElementById('rgbB').value);
  updateRgbPreview(r, g, b);
};

// --- Sync sliders from hex code typed in input ---
window.syncRgbFromHex = function(rawHex) {
  let hex = rawHex.trim();
  if (!hex.startsWith('#')) hex = '#' + hex;
  // Only proceed if it's a valid 6-digit hex
  if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) {
    // Update just the preview if partial (at least 4 chars)
    const preview = document.getElementById('bgColorPreview');
    if (preview && /^#[0-9A-Fa-f]{3,6}$/.test(hex)) {
      preview.style.background = hex;
    }
    return;
  }
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const rSlider = document.getElementById('rgbR');
  const gSlider = document.getElementById('rgbG');
  const bSlider = document.getElementById('rgbB');
  if (rSlider) rSlider.value = r;
  if (gSlider) gSlider.value = g;
  if (bSlider) bSlider.value = b;
  const rVal = document.getElementById('rgbRVal');
  const gVal = document.getElementById('rgbGVal');
  const bVal = document.getElementById('rgbBVal');
  if (rVal) rVal.textContent = r;
  if (gVal) gVal.textContent = g;
  if (bVal) bVal.textContent = b;
  const preview = document.getElementById('bgColorPreview');
  if (preview) preview.style.background = hex;
};

// --- Terapkan warna solid sebagai background ---
window.applyRgbBackground = function() {
  const r = parseInt(document.getElementById('rgbR').value);
  const g = parseInt(document.getElementById('rgbG').value);
  const b = parseInt(document.getElementById('rgbB').value);
  const hex = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');

  // Clear image background, save solid color
  localStorage.removeItem('custom_bg_url');
  localStorage.setItem('custom_bg_color', hex);

  // Clear URL/file input so the image section is visually reset
  const urlInput = document.getElementById('bgUrlInput');
  if (urlInput) urlInput.value = '';
  const fileInput = document.getElementById('bgFileInput');
  if (fileInput) fileInput.value = '';

  // Switch to static mode and apply
  const toggle = document.getElementById('dynamicBgToggle');
  if (toggle) toggle.checked = false;
  toggleDynamicBg(false);
  applyStaticBg();

  showToast(`🎨 Background warna solid diterapkan: ${hex}`, 2000);
};

document.addEventListener('DOMContentLoaded', () => {
  const badWordsToggle = document.getElementById('badWordsToggle');
  if (badWordsToggle) badWordsToggle.checked = isBadWordsFilterOn;

  const wgTakeoverToggle = document.getElementById('wgTakeoverToggle');
  if (wgTakeoverToggle) wgTakeoverToggle.checked = isWgTakeoverMode;

  updateWgDifficultyUI();

  const wgHintDelayInput = document.getElementById('wgHintDelayInput');
  if (wgHintDelayInput) {
    wgHintDelayInput.value = wgHintDelay;
    const label = document.getElementById('wgHintDelayLabel');
    if (label) label.textContent = `${wgHintDelay} Detik`;
  }

  const noYellowToggle = document.getElementById('noYellowToggle');
  if (noYellowToggle) noYellowToggle.checked = isNoYellowMode;

  const dictValToggle = document.getElementById('dictValidationToggle');
  if (dictValToggle) dictValToggle.checked = isGlobalDictValidationOn;

  const fogToggle = document.getElementById('followerOnlyGuessToggle');
  if (fogToggle) fogToggle.checked = isFollowerOnlyGuess;

  const fomGroupToggle = document.getElementById('musicFollowerOnlyGroupToggle');
  if (fomGroupToggle) fomGroupToggle.checked = !!musicSettings.followerOnly;

  const autoStarterWinnerToggle = document.getElementById('autoStarterWinnerToggle');
  if (autoStarterWinnerToggle) autoStarterWinnerToggle.checked = isAutoStarterWinnerNickname;

  const autoStarterToggle = document.getElementById('autoStarterToggle');
  if (autoStarterToggle) autoStarterToggle.checked = isAutoStarterPreviousTarget;

  const winStreakCooldownToggle = document.getElementById('winStreakCooldownToggle');
  if (winStreakCooldownToggle) winStreakCooldownToggle.checked = isWinStreakCooldownEnabled;

  const floatingLbSettingToggle = document.getElementById('floatingLbSettingToggle');
  if (floatingLbSettingToggle) floatingLbSettingToggle.checked = isFloatingLbVisible;

  const w500GiftPeekToggle = document.getElementById('w500GiftPeekToggle');
  if (w500GiftPeekToggle) w500GiftPeekToggle.checked = isW500GiftPeekEnabled;
  const floatingLbToggleBtn = document.getElementById('floatingLbToggleBtn');
  if (floatingLbToggleBtn) floatingLbToggleBtn.classList.toggle('active', isFloatingLbVisible);

  const showHintsDiscoveredToggle = document.getElementById('showHintsDiscoveredToggle');
  if (showHintsDiscoveredToggle) showHintsDiscoveredToggle.checked = isShowHintsDiscovered;

  const marqueeToggle = document.getElementById('marqueeToggle');
  if (marqueeToggle) marqueeToggle.checked = isMarqueeEnabled;
  const supporterStyleSelect = document.getElementById('supporterStyleSelect');
  if (supporterStyleSelect) supporterStyleSelect.value = supporterBarStyle;
  const supporterStyleControlRow = document.getElementById('supporterStyleControlRow');
  if (supporterStyleControlRow) supporterStyleControlRow.style.opacity = isMarqueeEnabled ? '1' : '0.5';

  const lowPowerModeToggle = document.getElementById('lowPowerModeToggle');
  if (lowPowerModeToggle) lowPowerModeToggle.checked = isLowPowerMode;
  if (isLowPowerMode) {
    document.body.classList.add('low-power-mode');
  }

  const ambientBgSelect = document.getElementById('ambientBgSelect');
  if (ambientBgSelect) ambientBgSelect.value = ambientBgStyle;
  const ambientBgJuicyToggle = document.getElementById('ambientBgJuicyToggle');
  if (ambientBgJuicyToggle) ambientBgJuicyToggle.checked = isAmbientBgJuicyEnabled;
  if (typeof syncAmbientBgEngine === 'function') syncAmbientBgEngine();

  const ocrSafeModeToggle = document.getElementById('ocrSafeModeToggle');
  if (ocrSafeModeToggle) ocrSafeModeToggle.checked = !!isOcrSafeMode;
  if (isOcrSafeMode) {
    document.body.classList.add('ocr-safe-mode');
    if (typeof isLikeRestartEnabled !== 'undefined' && isLikeRestartEnabled) {
      isLikeRestartEnabled = false;
      const likeToggle = document.getElementById('likeRestartToggle');
      if (likeToggle) likeToggle.checked = false;
    }
  }

  const heartFlurryToggle = document.getElementById('heartFlurryToggle');
  if (heartFlurryToggle) heartFlurryToggle.checked = isHeartFlurryEnabled;

  const gameAnimationsToggle = document.getElementById('gameAnimationsToggle');
  if (gameAnimationsToggle) gameAnimationsToggle.checked = isGameAnimationsEnabled;
  if (!isGameAnimationsEnabled) {
    document.body.classList.add('no-animations');
  }

  const flipSpeedSelect = document.getElementById('flipSpeedSelect');
  if (flipSpeedSelect) flipSpeedSelect.value = currentFlipSpeed;
  const flipSpeedControlRow = document.getElementById('flipSpeedControlRow');
  if (flipSpeedControlRow) flipSpeedControlRow.style.opacity = isGameAnimationsEnabled ? '1' : '0.5';

  // Initialize length checkboxes
  try {
    const savedLengths = JSON.parse(localStorage.getItem('allowed_lengths') || '[5,6,7,8]');
    if (document.getElementById('len3Toggle')) document.getElementById('len3Toggle').checked = savedLengths.includes(3);
    if (document.getElementById('len4Toggle')) document.getElementById('len4Toggle').checked = savedLengths.includes(4);
    if (document.getElementById('len5Toggle')) document.getElementById('len5Toggle').checked = savedLengths.includes(5);
    if (document.getElementById('len6Toggle')) document.getElementById('len6Toggle').checked = savedLengths.includes(6);
    if (document.getElementById('len7Toggle')) document.getElementById('len7Toggle').checked = savedLengths.includes(7);
    if (document.getElementById('len8Toggle')) document.getElementById('len8Toggle').checked = savedLengths.includes(8);
  } catch(e) {}
  if (typeof updateBoardScaleUI === 'function') updateBoardScaleUI();

  // Initialize Background Blur & Dim sliders
  try {
    const savedBlur = localStorage.getItem('custom_bg_blur') || 12;
    const savedDim = localStorage.getItem('custom_bg_dim') || 60;
    const blurSlider = document.getElementById('bgBlurSlider');
    const dimSlider = document.getElementById('bgDimSlider');
    if (blurSlider) blurSlider.value = savedBlur;
    if (dimSlider) dimSlider.value = savedDim;
    const blurLabel = document.getElementById('bgBlurValue');
    if (blurLabel) blurLabel.textContent = `${savedBlur}px`;
    const dimLabel = document.getElementById('bgDimValue');
    if (dimLabel) dimLabel.textContent = `${savedDim}%`;
    if (typeof window.applyBgEffects === 'function') {
      window.applyBgEffects(savedBlur, savedDim);
    }
  } catch(e) {}

  // Synchronize active game card on load
  try {
    const gameCards = document.querySelectorAll('.game-card');
    gameCards.forEach(card => {
      if (card.getAttribute('data-value') === currentGameMode) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });
  } catch(e) {}

  updateMarqueeUI(true);

  if (typeof window.changeMusicPlayerStyle === 'function') {
    window.changeMusicPlayerStyle(musicSettings.playerStyle || 'vinyl');
  }

  if (typeof initDraggableMusicWidget === 'function') {
    initDraggableMusicWidget();
  }

  if (typeof initDraggableFloatingLeaderboard === 'function') {
    initDraggableFloatingLeaderboard();
  }
  if (isFloatingLbVisible) {
    const flbWidget = document.getElementById('floatingLeaderboardWidget');
    if (flbWidget) flbWidget.style.display = 'flex';
    if (typeof renderFloatingLeaderboard === 'function') renderFloatingLeaderboard();
    if (isFloatingLbAutoRotate && typeof startFloatingLbAutoRotate === 'function') {
      startFloatingLbAutoRotate();
    }
  }
});

setTimeout(() => {
  if (typeof initDraggableMusicWidget === 'function') {
    initDraggableMusicWidget();
  }
  if (typeof initDraggableFloatingLeaderboard === 'function') {
    initDraggableFloatingLeaderboard();
  }
  if (isFloatingLbVisible && typeof renderFloatingLeaderboard === 'function') {
    renderFloatingLeaderboard();
  }
}, 200);

window.updateAllowedLengths = function() {
  const is3 = document.getElementById('len3Toggle') ? document.getElementById('len3Toggle').checked : false;
  const is4 = document.getElementById('len4Toggle') ? document.getElementById('len4Toggle').checked : false;
  const is5 = document.getElementById('len5Toggle') ? document.getElementById('len5Toggle').checked : true;
  const is6 = document.getElementById('len6Toggle') ? document.getElementById('len6Toggle').checked : true;
  const is7 = document.getElementById('len7Toggle') ? document.getElementById('len7Toggle').checked : true;
  const is8 = document.getElementById('len8Toggle') ? document.getElementById('len8Toggle').checked : true;
  
  let lengths = [];
  if (is3) lengths.push(3);
  if (is4) lengths.push(4);
  if (is5) lengths.push(5);
  if (is6) lengths.push(6);
  if (is7) lengths.push(7);
  if (is8) lengths.push(8);
  
  // Prevent all unchecked (default to 5)
  if (lengths.length === 0) {
    lengths = [5];
    if (document.getElementById('len5Toggle')) document.getElementById('len5Toggle').checked = true;
  }
  
  localStorage.setItem('allowed_lengths', JSON.stringify(lengths));
  if (typeof resetWordLengthBags === 'function') resetWordLengthBags();
  if (typeof betweenleLengthMode !== 'undefined') betweenleLengthMode = 'auto';
  try {
    if (typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
      localSocket.emit('update-game-settings', { allowedLengths: lengths, restartRound: false });
    }
  } catch(e) {}
};

window.applyAllowedLengths = function(e) {
  if (e) e.stopPropagation();
  updateAllowedLengths();

  // Sync allowedLengths ke server agar server tidak kirim balik nilai lama yang akan menimpa localStorage
  try {
    const newLengths = JSON.parse(localStorage.getItem('allowed_lengths') || '[5]');
    if (typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
      localSocket.emit('update-game-settings', { allowedLengths: newLengths, restartRound: true });
    }
  } catch(e) {}

  if (typeof resetWordLengthBags === 'function') resetWordLengthBags();
  if (typeof betweenleLengthMode !== 'undefined') betweenleLengthMode = 'auto';
  lastRoundTargetWord = null;
  lastRoundWinner = null;
  currentWord = null;
  startNewRound();
  showToast("Panjang kata diterapkan & ronde baru dimulai!");
};

// Word500/WordFit manual hint marking
document.addEventListener('click', (e) => {
  if (currentGameMode !== 'word500' && currentGameMode !== 'wordfit') return;
  const tile = e.target.closest('.tile');
  if (!tile || !tile.textContent.trim()) return;
  
  // Only allow clicking tiles inside board or bestGuessBoard
  if (!tile.closest('#board') && !tile.closest('#bestGuessBoard')) return;
  
  if (tile.classList.contains('correct')) {
    tile.classList.remove('correct');
    tile.classList.add('present');
  } else if (tile.classList.contains('present')) {
    tile.classList.remove('present');
    tile.classList.add('absent');
  } else if (tile.classList.contains('absent')) {
    tile.classList.remove('absent');
    tile.classList.add('blind');
  } else {
    tile.classList.remove('blind', 'present', 'absent');
    tile.classList.add('correct');
  }
});

// Mastermind Style Initialization
window.w500UseMastermind = true;

window.updateMastermindNames = function() {
  const isMM = window.w500UseMastermind;
  const nameW500 = document.getElementById('cardNameW500');
  const descW500 = document.getElementById('cardDescW500');
  const iconW500 = document.getElementById('cardIconW500');

  if (nameW500) nameW500.textContent = isMM ? 'WORD PEGS' : 'WORD500';
  if (descW500) descW500.textContent = isMM ? 'Clue balok warna Mastermind (4-6 huruf): berapa huruf hijau & kuning tanpa posisi pasti. Unlimited!' : 'Hanya dapat angka (4-6 huruf): berapa huruf benar & hampir benar. Unlimited!';
  const w500PegsSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="3"></circle><circle cx="12" cy="12" r="3"></circle><circle cx="18" cy="12" r="3"></circle></svg>';
  const w500LockSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>';

  if (iconW500) iconW500.innerHTML = isMM ? w500PegsSvg : w500LockSvg;
};

document.addEventListener('DOMContentLoaded', () => {
  try {
    const savedStyle = localStorage.getItem('w500_mastermind');
    if (savedStyle !== null) {
      window.w500UseMastermind = savedStyle === 'true';
    }
    const toggle = document.getElementById('w500StyleToggle');
    if (toggle) toggle.checked = window.w500UseMastermind;
    if (window.updateMastermindNames) window.updateMastermindNames();

    const savedAutoJoin = localStorage.getItem('auto_guess_on_join');
    window.autoGuessOnJoin = savedAutoJoin === 'true';
    const joinToggle = document.getElementById('autoGuessJoinToggle');
    if (joinToggle) joinToggle.checked = window.autoGuessOnJoin;
  } catch(e) {}
});

window.toggleW500Style = function(checked) {
  window.w500UseMastermind = checked;
  localStorage.setItem('w500_mastermind', checked);
  if (window.updateMastermindNames) window.updateMastermindNames();
  if (typeof applyGameModeUI === 'function') applyGameModeUI();
  updateBestGuessUI();
  if (currentGameMode === 'word500' || currentGameMode === 'wordfit') {
    if (currentGameMode === 'wordfit') renderWordFitBoard();
    else renderWord500Board();
  }
};

window.toggleAutoGuessJoin = function(checked) {
  window.autoGuessOnJoin = checked;
  localStorage.setItem('auto_guess_on_join', checked);
};
