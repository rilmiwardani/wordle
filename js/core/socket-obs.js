// Connection Logic
function showDisconnectBanner(message, type = 'error') {
  const banner = document.getElementById('disconnectBanner');
  if (banner) {
    const msg = document.getElementById('disconnectMsg');
    if (msg) msg.textContent = message || 'Koneksi terputus';
    
    banner.classList.remove('banner-warning', 'banner-reconnecting');
    if (type === 'warning') {
      banner.classList.add('banner-warning');
    } else if (type === 'reconnecting') {
      banner.classList.add('banner-reconnecting');
    }
    banner.classList.add('show');
  }
}

function hideDisconnectBanner() {
  const banner = document.getElementById('disconnectBanner');
  if (banner) {
    banner.classList.remove('show', 'banner-warning', 'banner-reconnecting');
  }
}

function attemptReconnect() {
  if (reconnectTimer) clearTimeout(reconnectTimer);
  if (!lastUsername) return;

  // Jika backend IndoFinity
  if (socket instanceof IndoFinitySocket) {
    reconnectTimer = setTimeout(() => {
      console.log('[Reconnect] Attempting to reconnect IndoFinity...');
      showToast('🔄 Reconnecting IndoFinity...', 3000);
      connectToLive();
    }, 5000);
    return;
  }

  // Jika backend server.js lokal, server sudah otomatis auto-reconnect.
  // Fallback cadangan jika server perlu disenggol:
  reconnectTimer = setTimeout(() => {
    if (!isConnectedToTikTok && socket && socket.connected) {
      console.log('[Reconnect] Fallback ping to local server for @' + lastUsername);
      socket.emit('connect-tiktok', { uniqueId: lastUsername, sessionId: lastSessionId });
    }
  }, 8000);
}

window.toggleAdvancedSettings = function() {
  const container = document.getElementById('advancedSettingsContainer');
  const btn = document.getElementById('advancedToggleBtn');
  if (container.style.display === 'none') {
    container.style.display = 'block';
    if (btn) btn.innerHTML = '<span>⚙️ Pengaturan Lanjutan</span> <span class="adv-arrow">▲</span>';
  } else {
    container.style.display = 'none';
    if (btn) btn.innerHTML = '<span>⚙️ Pengaturan Lanjutan</span> <span class="adv-arrow">▼</span>';
  }
};

window.handleBackendChange = function(val) {
  const usernameGroup = document.getElementById('usernameInput').parentElement;
  const sessionGroup = document.getElementById('sessionInput').parentElement;
  const ipGroup = document.getElementById('indofinityIpGroup');
  const loginSubtitle = document.getElementById('loginTitle').nextElementSibling;
  if (val === 'indofinity') {
    usernameGroup.style.display = 'none';
    sessionGroup.style.display = 'none';
    if (ipGroup) ipGroup.style.display = 'flex';
    if (loginSubtitle) loginSubtitle.textContent = "Connect via IndoFinity to start";
  } else {
    usernameGroup.style.display = 'flex';
    sessionGroup.style.display = 'flex';
    if (ipGroup) ipGroup.style.display = 'none';
    if (loginSubtitle) loginSubtitle.textContent = "Enter TikTok username to start";
  }
};

function connectToLive() {
  const username = document.getElementById('usernameInput').value.trim();
  const lang = document.getElementById('languageSelect').value;
  const sessionInputElem = document.getElementById('sessionInput');
  const sessionId = sessionInputElem ? sessionInputElem.value.trim() : "";
  const backendSelect = document.getElementById('backendSelect');
  const backend = backendSelect ? backendSelect.value : 'socketio';

  if (backend !== 'indofinity' && !username) {
    loginStatus.textContent = "Enter a username first!";
    return;
  }

  // Destroy socket if it doesn't match current backend or if IndoFinity is disconnected
  if (socket) {
    const isIndoFinity = socket instanceof IndoFinitySocket;
    if ((backend === 'indofinity' && !isIndoFinity) || (backend === 'socketio' && isIndoFinity) || (isIndoFinity && (!socket.connected || (socket.ws && socket.ws.readyState >= 2)))) {
      try { if (socket.ws) socket.ws.close(); } catch(e) {}
      try { if (socket.disconnect) socket.disconnect(); } catch(e) {}
      socket = null;
    }
  }

  // Fallback username for IndoFinity so it doesn't break header/localStorage
  lastUsername = backend === 'indofinity' ? 'IndoFinity_Host' : username;
  lastLang = lang;
  lastSessionId = sessionId;
  updateLangBadgeUI(lang);

  // Read IndoFinity IP
  const ipInput = document.getElementById('indofinityIpInput');
  const indofinityIp = ipInput ? ipInput.value.trim() || 'localhost' : 'localhost';

  // Persist to localStorage for auto-reconnect on refresh
  try {
    localStorage.setItem('wordle_username', username);
    localStorage.setItem('wordle_lang', lang);
    localStorage.setItem('wordle_sessionid', sessionId);
    localStorage.setItem('wordle_backend', backend);
    localStorage.setItem('wordle_indofinity_ip', indofinityIp);
  } catch (e) {}
  connectBtn.disabled = true;
  connectBtn.textContent = "Connecting...";
  loginStatus.textContent = "Loading dictionary...";

  loadWordLists(lang).then(() => {
    loginStatus.textContent = "Connecting to server...";

    if (!socket) {
      if (backend === 'indofinity') {
        socket = new IndoFinitySocket(`ws://${indofinityIp}:62024`);
      } else {
        socket = io(SOCKET_URL);
        loginStatus.textContent = "Connecting to TikTok Live...";
      }
      setupSocketListeners();
    } else if (socket.connected) {
      if (backend === 'indofinity') {
        if (socket.listeners['statusUpdate']) {
          socket.listeners['statusUpdate'].forEach(cb => cb({ status: 'connected', uniqueId: 'IndoFinity' }));
        }
      } else {
        loginStatus.textContent = "Connecting to TikTok Live...";
        socket.emit('connect-tiktok', { uniqueId: username, sessionId });
      }
    } else {
      loginStatus.textContent = "Waiting for server connection...";
    }
  }).catch(err => {
    loginStatus.textContent = "Error loading words!";
    connectBtn.disabled = false;
    connectBtn.textContent = "Connect to Live";
  });
}

function startOfflineMode() {
  const lang = document.getElementById('languageSelect').value;
  lastLang = lang;
  updateLangBadgeUI(lang);
  lastUsername = ""; // Clear username to prevent TikTok auto-connect
  connectBtn.disabled = true;
  connectBtn.textContent = "Loading...";
  loginStatus.textContent = "Loading dictionary...";

  loadWordLists(lang).then(() => {
    loginOverlay.style.display = 'none';
    gameContainer.style.display = 'flex';
    document.getElementById('hostMusicControl').style.display = 'flex';
    roomHost.textContent = `@HostOffline`;
    
    isConnectedToTikTok = false;
    
    // Initialize socket to local server for music requests
    if (!socket) {
      socket = io(SOCKET_URL);
      setupSocketListeners();
    }
    
    if (!hasActiveGameRound()) {
      startNewRound();
    }
  }).catch(err => {
    loginStatus.textContent = "Error loading words!";
    connectBtn.disabled = false;
    connectBtn.textContent = "Connect to Live";
  });
}

// Auto-reconnect on page refresh using saved credentials or URL params
function autoReconnect() {
  try {
    const savedUser = localStorage.getItem('wordle_username');
    const savedLang = localStorage.getItem('wordle_lang');
    const savedSession = localStorage.getItem('wordle_sessionid');
    const savedBackend = localStorage.getItem('wordle_backend');
    const savedIp = localStorage.getItem('wordle_indofinity_ip');
    const savedMode = sessionStorage.getItem('wordle_gameMode');
    
    const activeMode = urlInitialMode || savedMode || currentGameMode;
    const activeBackend = urlBackend || savedBackend || (isObsMode ? 'indofinity' : null);
    const activeUser = urlUsername || savedUser;

    if ((activeUser || activeBackend === 'indofinity') && activeMode) {
      // Restore game mode
      currentGameMode = activeMode;

      // Hide game select, show login for auto-connect
      if (typeof gameSelectOverlay !== 'undefined' && gameSelectOverlay) gameSelectOverlay.style.display = 'none';
      if (typeof loginOverlay !== 'undefined' && loginOverlay) loginOverlay.style.display = 'flex';

      // Pre-fill login fields
      const userInput = document.getElementById('usernameInput');
      if (userInput) userInput.value = activeUser || '';
      const langSelect = document.getElementById('languageSelect');
      if (savedLang && langSelect) langSelect.value = savedLang;
      const ipInput = document.getElementById('indofinityIpInput');
      const activeIp = urlIndofinityIp || savedIp;
      if (activeIp && ipInput) ipInput.value = activeIp;
      const sessionInput = document.getElementById('sessionInput');
      if (savedSession && sessionInput) sessionInput.value = savedSession;
      const backendSelect = document.getElementById('backendSelect');
      if (activeBackend && backendSelect) {
        backendSelect.value = activeBackend;
        if (typeof handleBackendChange === 'function') handleBackendChange(activeBackend);
      }

      // Auto-connect
      connectToLive();
    }
  } catch (e) {}
}

// Run auto-reconnect when page loads
window.addEventListener('DOMContentLoaded', () => {
  // Smart IP detection: use the hostname the page was loaded from
  const ipInput = document.getElementById('indofinityIpInput');
  if (ipInput) {
    const savedIp = localStorage.getItem('wordle_indofinity_ip');
    if (savedIp) {
      ipInput.value = savedIp;
    } else {
      // Auto-detect: if page is loaded via a LAN IP, use that same IP for IndoFinity
      const host = window.location.hostname;
      ipInput.value = (host && host !== '0.0.0.0') ? host : 'localhost';
    }
  }

  autoReconnect();
  const backendSelect = document.getElementById('backendSelect');
  if (backendSelect && typeof handleBackendChange === 'function') {
    handleBackendChange(backendSelect.value);
  }

  // Always establish local socket for music features
  localSocket = io(SOCKET_URL);
  
  localSocket.on('music-request-rejected', (data) => {
    if (data && data.reason === 'follower_only') {
      showMusicFollowerWarningNotif(data.requesterName);
    } else if (data && data.reason === 'cooldown') {
      showMusicCooldownWarningNotif(data.requesterName, data.remainingSeconds || 10);
    }
  });

  localSocket.on('music-request', (data) => {
    // If music requests are disabled, only allow the Host to request music
    if (musicSettings.requestsEnabled === false && data.requesterName !== "Host") {
      console.log("[Music] Request ignored: requests are disabled for audience.");
      return;
    }
    console.log("Music Requested:", data);
    
    // Check banned keywords
    const titleLower = data.title.toLowerCase();
    const queryLower = (data.originalQuery || "").toLowerCase();
    
    if (musicSettings.bannedKeywords.length > 0) {
      if (musicSettings.bannedKeywords.some(kw => titleLower.includes(kw) || queryLower.includes(kw))) {
        console.log("Music rejected: Contains banned keyword");
        if (data.requesterName === "Host") showToast("🚫 Lagu ditolak: Mengandung kata terlarang!");
        return;
      }
    }
    
    // Check duration
    let durMins = 0;
    if (data.duration) {
      const parts = data.duration.split(':').map(Number);
      if (parts.length === 2) durMins = parts[0] + (parts[1]/60);
      else if (parts.length === 3) durMins = (parts[0]*60) + parts[1] + (parts[2]/60);
    }
    if (musicSettings.maxDuration > 0 && durMins > musicSettings.maxDuration) {
      console.log("Music rejected: Exceeds max duration");
      if (data.requesterName === "Host") showToast(`🚫 Lagu ditolak: Durasi melebihi batas (${musicSettings.maxDuration} menit)!`);
      return;
    }
    
    // Check global limit
    if (musicSettings.maxGlobal > 0 && musicQueue.length >= musicSettings.maxGlobal) {
      console.log("Music rejected: Global queue full");
      if (data.requesterName === "Host") {
        showToast("🚫 Antrian penuh!");
      } else {
        showMusicGlobalFullWarningNotif(data.requesterName, musicSettings.maxGlobal);
      }
      return;
    }
    
    // Check user limit & cooldown
    if (data.requesterName !== "Host") {
      if (musicSettings.maxUser > 0) {
        const userReqs = musicQueue.filter(m => m.requesterName === data.requesterName).length;
        if (userReqs >= musicSettings.maxUser) {
          console.log(`Music rejected: User ${data.requesterName} hit queue limit`);
          showMusicUserLimitWarningNotif(data.requesterName, musicSettings.maxUser);
          return;
        }
      }

      const userKey = (data.requesterName || '').toLowerCase().trim();
      const cdSec = typeof musicSettings.cooldownSeconds === 'number' ? musicSettings.cooldownSeconds : 60;
      if (cdSec > 0 && userKey) {
        const lastReqTime = musicUserCooldowns[userKey] || 0;
        const elapsedSec = (Date.now() - lastReqTime) / 1000;
        if (lastReqTime > 0 && elapsedSec < cdSec) {
          const remSec = Math.ceil(cdSec - elapsedSec);
          console.log(`[Music] Rejected: User ${data.requesterName} is on cooldown (${remSec}s left)`);
          showMusicCooldownWarningNotif(data.requesterName, remSec);
          return;
        }
        musicUserCooldowns[userKey] = Date.now();
      }
    }
    
    data._justAdded = Date.now();
    musicQueue.push(data);
    updateMusicQueueUI();
    showMusicNotif(data.requesterName, data.title);
    
    if (!isMusicPlaying && musicQueue.length === 1) {
      playNextMusic();
    }
  });

  localSocket.on('music-skip', () => {
    console.log("Music skip requested via command");
    if (isMusicPlaying) {
      playNextMusic();
    }
  });

  localSocket.on('trigger-random-music', (data) => {
    if (data && data.genre) {
      if (typeof changeMusicRandomGenre === 'function') changeMusicRandomGenre(data.genre);
      else musicSettings.randomGenre = data.genre;
    }
    if (typeof window.playRandomMusic === 'function') {
      window.playRandomMusic();
    }
  });

  localSocket.on('music-toggle-pause', () => {
    if (ytPlayer && typeof ytPlayer.getPlayerState === 'function') {
      try {
        const state = ytPlayer.getPlayerState();
        if (state === 1) { // 1 = playing -> pause
          ytPlayer.pauseVideo();
          broadcastMusicState(true);
        } else { // 2 = paused -> play
          ytPlayer.playVideo();
          broadcastMusicState(false);
        }
      } catch(e) {}
    }
  });

  localSocket.on('music-stop', () => {
    musicQueue = [];
    isMusicPlaying = false;
    activeMusic = null;
    currentLyricsData = [];
    currentLyricsIndex = -1;
    if (typeof resetLyricsUI === 'function') resetLyricsUI();
    const mw = document.getElementById('musicWidget');
    if (mw) mw.classList.remove('show');
    const hostSkipBtn = document.getElementById('hostSkipBtn');
    if (hostSkipBtn) hostSkipBtn.style.display = 'none';
    if (window.sounds && typeof window.sounds.stopRadioAmbiance === 'function') window.sounds.stopRadioAmbiance();
    if (ytPlayer && ytPlayer.stopVideo) {
      try { ytPlayer.stopVideo(); } catch(e) {}
    }
    updateMusicQueueUI();
    broadcastMusicState();
  });

  localSocket.on('music-volume-set', (data) => {
    if (data && typeof data.volume === 'number') {
      musicSettings.volume = Math.max(0, Math.min(100, data.volume));
      try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}
      if (ytPlayer && ytPlayer.setVolume) {
        try { ytPlayer.setVolume(musicSettings.volume); } catch(e) {}
      }
      const slider = document.getElementById('musicVolumeSlider');
      const label = document.getElementById('musicVolumeLabel');
      if (slider) slider.value = musicSettings.volume;
      if (label) label.textContent = musicSettings.volume + '%';
      broadcastMusicState();
    }
  });

  localSocket.on('music-remove-queue-item', (data) => {
    let idx = parseInt(data?.index);
    if ((isNaN(idx) || idx < 0) && data?.videoId) {
      idx = musicQueue.findIndex(m => m.videoId === data.videoId);
    }
    if (!isNaN(idx) && idx >= 0 && idx < musicQueue.length) {
      musicQueue.splice(idx, 1);
      updateMusicQueueUI();
      broadcastMusicState();
      if (typeof showToast === 'function') showToast('Lagu dihapus dari antrian', 1500);
    }
  });

  localSocket.on('music-clear-queue', () => {
    musicQueue = [];
    updateMusicQueueUI();
    broadcastMusicState();
    if (typeof showToast === 'function') showToast('Antrian musik dikosongkan', 1500);
  });

  localSocket.on('get-music-state', () => {
    broadcastMusicState();
  });

  localSocket.on('host-guess-submit', (data) => {
    if (data && data.guess) {
      const guess = data.guess.trim().toUpperCase();
      console.log('[Host] Remote host guess received:', guess);
      if (typeof handleChatGuess === 'function') {
        handleChatGuess({
          comment: guess,
          uniqueId: 'host_offline',
          nickname: 'Host',
          profilePictureUrl: (typeof getHostAvatar === 'function') ? getHostAvatar() : DEFAULT_VIEWER_AVATAR
        });
        if (typeof showToast === 'function' && currentGameMode !== 'sambungkata') {
          showToast(`Host Tebak: ${guess}`, 1800);
        }
      }
    }
  });

  localSocket.on('trigger-give-hint', () => {
    console.log('[Host] Remote hint triggered');
    if (currentGameMode === 'wanderwords' && typeof window.wanderWordsGiveHint === 'function') {
      window.wanderWordsGiveHint();
      if (typeof showToast === 'function') showToast('💡 Hint Wander Words Terbuka!', 2000);
    } else if (currentGameMode === 'wordcluster' && typeof window.revealWordClusterHint === 'function') {
      window.revealWordClusterHint();
      if (typeof showToast === 'function') showToast('💡 Bantuan Kata Terkait Terbuka!', 2000);
    } else if (currentGameMode === 'wordmatch' && typeof window.revealWordMatchHint === 'function') {
      window.revealWordMatchHint();
      if (typeof showToast === 'function') showToast('Bantuan Word Match Terbuka!', 2000);
    } else if (currentGameMode === 'wordpyramid' && typeof window.revealWordPyramidHint === 'function') {
      window.revealWordPyramidHint();
    } else if (typeof revealHelpModal === 'function') {
      if (typeof showToast === 'function') showToast('💡 Petunjuk Permainan', 2000);
    }
  });

  // ─── OBS Overlay & Remote Control Handlers ───
  localSocket.on('obs-config-update', (config) => {
    updateObsShareLinkUI(config);
    if (config) {
      document.body.classList.toggle('show-host-controls', !!config.showHostControls);
      const hostMusic = document.getElementById('hostMusicControl');
      if (hostMusic && config.showHostControls) {
        hostMusic.style.display = 'flex';
      }
    }
  });

  localSocket.on('change-game-mode', (data) => {
    if (data && data.mode) {
      console.log('[OBS] Remote game mode change to:', data.mode);
      remoteChangeGameMode(data.mode);
    }
  });

  localSocket.on('trigger-new-round', () => {
    console.log('[OBS] Remote new round triggered');
    if (typeof startNewRound === 'function') {
      startNewRound();
      if (typeof showToast === 'function') showToast('🔄 Ronde Baru Dimulai!', 2000);
    }
  });

  localSocket.on('trigger-reset-ranking', (payload) => {
    const target = (payload && payload.target) ? String(payload.target) : '';
    console.log('[OBS] Remote ranking reset:', target);
    if (target === 'daily' && typeof window.execResetDailyLeaderboard === 'function') {
      window.execResetDailyLeaderboard(true);
    } else if (target === 'all' && typeof window.execResetLeaderboard === 'function') {
      window.execResetLeaderboard(true);
    } else if (target === 'supporters' && typeof window.execResetTopSupporters === 'function') {
      window.execResetTopSupporters(true);
    }
  });

  localSocket.on('wordclash-remote-action', (payload) => {
    if (!payload || typeof payload !== 'object') return;
    const act = String(payload.action || '');
    const val = payload.value;
    console.log('[OBS] Word Clash remote action:', act, val);
    try {
      switch (act) {
        case 'start':
          if (typeof window.triggerWordClashPrimaryAction === 'function') window.triggerWordClashPrimaryAction();
          break;
        case 'pause':
          if (typeof window.toggleWordClashPause === 'function') window.toggleWordClashPause();
          break;
        case 'reroll':
          if (typeof window.rerollWordClashRule === 'function') window.rerollWordClashRule();
          break;
        case 'extend5':
          if (typeof window.extendWordClashTime === 'function') window.extendWordClashTime(5);
          break;
        case 'reset':
          if (typeof window.resetWordClashArena === 'function') window.resetWordClashArena();
          break;
        case 'botDemo':
          if (typeof window.toggleWordClashBotDemo === 'function') window.toggleWordClashBotDemo();
          break;
        case 'resetHof':
          if (typeof window.resetWordClashHof === 'function') window.resetWordClashHof(null, true);
          break;
        case 'battleFormat':
          if (typeof window.setWordClashBattleFormat === 'function') window.setWordClashBattleFormat(val);
          break;
        case 'arenaTheme':
          if (typeof window.setWordClashArenaTheme === 'function') window.setWordClashArenaTheme(val);
          break;
        case 'rulePreset':
          if (typeof window.applyWordClashRulePreset === 'function') window.applyWordClashRulePreset(val);
          break;
        case 'minWordLen':
          if (typeof window.setWordClashMinWordLen === 'function') window.setWordClashMinWordLen(parseInt(val, 10) || 5);
          break;
        case 'extremeMode':
          if (typeof window.setWordClashExtremeMode === 'function') window.setWordClashExtremeMode(val === true || val === 'on' || val === 'true');
          break;
        case 'bigLenBadge':
          if (typeof window.setWordClashBigLenBadge === 'function') window.setWordClashBigLenBadge(val === true || val === 'on' || val === 'true');
          break;
        case 'rootWordOnly':
          if (typeof window.setWordClashRootWordOnly === 'function') window.setWordClashRootWordOnly(val === true || val === 'on' || val === 'true');
          break;
        case 'showKoMarqueeInfo':
          if (typeof window.setWordClashKoMarqueeInfo === 'function') window.setWordClashKoMarqueeInfo(val === true || val === 'on' || val === 'true');
          break;
        case 'showTopSupporters': {
          var _supOn = (val === true || val === 'on' || val === 'true');
          var _mt = document.getElementById('marqueeToggle');
          if (_mt) _mt.checked = _supOn;
          if (typeof window.toggleMarquee === 'function') {
            window.toggleMarquee(_supOn);
          } else {
            var _mc = document.getElementById('marqueeContainer');
            if (_mc) _mc.style.display = _supOn ? '' : 'none';
          }
          try { localStorage.setItem('marquee_enabled', _supOn ? 'true' : 'false'); } catch (e) {}
          break;
        }
        case 'bg3dMode':
          if (typeof window.setBg3dMode === 'function') window.setBg3dMode(String(val || 'off'));
          break;
        case 'bg3dFloat':
          if (typeof window.setBg3dFloat === 'function') window.setBg3dFloat(val === true || val === 'on' || val === 'true');
          else if (typeof window.toggleBg3dFloat === 'function') window.toggleBg3dFloat();
          break;
        case 'bg3dGlass':
          if (typeof window.setBg3dGlass === 'function') window.setBg3dGlass(val === true || val === 'on' || val === 'true');
          else if (typeof window.toggleBg3dGlass === 'function') window.toggleBg3dGlass();
          break;
        case 'bg3dDepth':
          if (typeof window.setBg3dDepth === 'function') window.setBg3dDepth(parseInt(val, 10));
          break;
        case 'uiScale':
          if (typeof window.setBg3dUiScale === 'function') window.setBg3dUiScale(parseInt(val, 10));
          break;
        case 'tileTheme':
          if (typeof window.setTileColorTheme === 'function') window.setTileColorTheme(String(val || 'default'));
          break;
        case 'bg3dVideoUrl':
          if (typeof window.setBg3dVideoUrlDirect === 'function') window.setBg3dVideoUrlDirect(String(val || ''));
          break;
        case 'miniW500Layout':
          if (typeof window.setWordClashMiniW500Layout === 'function') window.setWordClashMiniW500Layout(String(val || 'A'));
          break;
        case 'miniSideGameMode':
          if (typeof window.setWordClashMiniSideGameMode === 'function') window.setWordClashMiniSideGameMode(String(val || 'w500'));
          break;
        case 'miniW500RevealSec':
          if (typeof window.setWordClashMiniW500RevealSec === 'function') window.setWordClashMiniW500RevealSec(parseInt(val, 10));
          break;
        case 'setVipMember':
          if (typeof window.wcAqSetVipMember === 'function' && val && val.username) {
            window.wcAqSetVipMember(val.username, {
              mode: 'exclusive',
              presetId: String(val.presetId || ''),
              expiresAt: Math.max(0, parseInt(val.expiresAt, 10) || 0)
            }, false);
            if (typeof showToast === 'function') showToast('VIP diset untuk @' + val.username, 1800);
          }
          break;
        case 'removeVipMember':
          if (typeof window.wcAqDeleteVipMember === 'function' && val && val.username) {
            window.wcAqDeleteVipMember(val.username);
            if (typeof showToast === 'function') showToast('VIP dihapus: @' + val.username, 1600);
          }
          break;
        case 'timeStep':
          if (typeof window.setWordClashTimeStep === 'function') window.setWordClashTimeStep(parseInt(val, 10) || 0);
          break;
        case 'minDuration':
          if (typeof window.setWordClashMinTime === 'function') window.setWordClashMinTime(parseInt(val, 10) || 10);
          break;
        case 'uniqueScope':
          if (typeof window.setWordClashUniqueScope === 'function') window.setWordClashUniqueScope(val);
          break;
        case 'lagGrace':
          if (typeof window.setWordClashLagGrace === 'function') window.setWordClashLagGrace(val === true || val === 'on' || val === 'true');
          break;
        case 'toggleRuleGroup':
          if (val && typeof val === 'object' && val.key && typeof window.setWordClashRuleGroup === 'function') {
            window.setWordClashRuleGroup(String(val.key), val.enabled === true || val.enabled === 'on' || val.enabled === 'true');
          } else if (typeof window.toggleWordClashRuleGroup === 'function' && val) {
            window.toggleWordClashRuleGroup(String(val));
          }
          break;
        case 'joinMode':
          if (typeof window.setWordClashJoinMode === 'function') window.setWordClashJoinMode(val);
          break;
        case 'joinKeyword':
          if (typeof window.setWordClashJoinKeyword === 'function') window.setWordClashJoinKeyword(val);
          break;
        case 'lobbyDuration':
          if (typeof window.setWordClashLobbyDuration === 'function') window.setWordClashLobbyDuration(parseInt(val, 10) || 25);
          break;
        case 'baseTime':
          if (typeof window.setWordClashBaseTime === 'function') window.setWordClashBaseTime(parseInt(val, 10) || 18);
          break;
        case 'maxPlayers':
          if (typeof window.setWordClashMaxPlayers === 'function') window.setWordClashMaxPlayers(parseInt(val, 10) || 32);
          break;
        case 'aqAvatar':
          if (typeof window.setWordClashAqAvatar === 'function') window.setWordClashAqAvatar(val);
          break;
      }
    } catch (err) {
      console.error('[OBS] Word Clash remote action error:', err);
    }
  });

  localSocket.emit('get-obs-config');

  // Sync the overlay's real localStorage settings up to server.js so server and dashboard always match the overlay
  function syncOverlaySettingsToServer() {
    try {
      const overlayCfg = {
        allowedLengths: JSON.parse(localStorage.getItem('allowed_lengths') || '[5,6,7,8]'),
        language: localStorage.getItem('wordle_lang') || 'id',
        hardMode: localStorage.getItem('wordle_hardModeState') || 'off',
        noRepeat: localStorage.getItem('wordle_noRepeat') === 'true',
        noYellow: localStorage.getItem('wordle_noYellow') === 'true',
        dictValidation: localStorage.getItem('wordle_dictValidation') !== 'false',
        showHints: localStorage.getItem('wordle_showHintsDiscovered') !== 'false',
        virtualKeyboard: localStorage.getItem('wordle_virtualKeyboard') === 'true',
        displayRows: parseInt(localStorage.getItem('displayRows_wordle')) || 6,
        boardScale: parseInt(localStorage.getItem('board_scale')) || 100,
        theme: localStorage.getItem('wordle_theme') || 'dark',
        autoStarterWinner: localStorage.getItem('wordle_autoStarterWinner') !== 'false',
        autoStarterPreviousTarget: localStorage.getItem('wordle_autoStarter') === 'true',
        topRankDisplayMode: localStorage.getItem('wordle_topRankDisplayMode') || 'top3',
        topRankListLimit: parseInt(localStorage.getItem('wordle_topRankListLimit'), 10) === 20 ? 20 : 10,
        top20Layout: localStorage.getItem('wordle_top20Layout') === '2page' ? '2page' : '2col',
        top10EveryNRounds: parseInt(localStorage.getItem('wordle_top10EveryNRounds'), 10) || 1,
        followerOnlyGuess: localStorage.getItem('wordle_followerOnlyGuess') === 'true',
        followerOnlyMusic: (typeof musicSettings !== 'undefined' && musicSettings.followerOnly === true),
        musicCooldown: (typeof musicSettings !== 'undefined' && typeof musicSettings.cooldownSeconds === 'number' ? musicSettings.cooldownSeconds : 60),
        musicPlayerStyle: (typeof musicSettings !== 'undefined' ? (musicSettings.playerStyle || 'vinyl') : 'vinyl'),
        sambungKataSubMode: localStorage.getItem('sambungkata_sub_mode') || 'classic',
        sambungKataMorphDiff: parseInt(localStorage.getItem('sambungkata_morph_diff')) || 1,
        sambungKataMaxSeats: parseInt(localStorage.getItem('sambungkata_max_seats')) || 6,
        sambungKataConnectorLen: parseInt(localStorage.getItem('sambungkata_connector_len')) || 1,
        sambungKataTurnDuration: parseInt(localStorage.getItem('sambungkata_turn_duration')) || 15,
        sambungKataWordLength: parseInt(localStorage.getItem('sambungkata_word_length')) || 0
      };
      localSocket.emit('sync-game-settings-from-overlay', overlayCfg);
    } catch(e) {}
  }
  syncOverlaySettingsToServer();
  localSocket.on('connect', () => {
    syncOverlaySettingsToServer();
  });

  // Game Settings Remote Listener
  localSocket.on('game-settings-update', (settings) => {
    applyRemoteGameSettings(settings);
  });

  // Permanent VIP Betta Members Real-Time Sync (Main Window <-> OBS Browser Source)
  localSocket.on('vip-bettas-update', (members) => {
    if (members && typeof members === 'object' && typeof wcAqVipMembers !== 'undefined') {
      wcAqVipMembers = members;
      window.wcAqVipMembers = members;
      try { localStorage.setItem('wc_aq_vip_members_v1', JSON.stringify(members)); } catch (e) {}
      if (typeof wcAqUpdateVipCountBadge === 'function') wcAqUpdateVipCountBadge();
      if (typeof wcVipRenderMemberList === 'function') wcVipRenderMemberList();
    }
  });

  // Spotify Top Charts Listener & Fetch
  localSocket.on('spotify-charts-update', (charts) => {
    if (typeof window.updateClientSpotifyCharts === 'function') {
      window.updateClientSpotifyCharts(charts);
    }
  });
  localSocket.emit('get-spotify-charts');

  // Safe Top Rank / HOF / Supporter Bidirectional Sync (Electron <-> Server <-> OBS)
  localSocket.on('leaderboard-sync-update', (payload) => {
    if (payload && typeof window.applyServerLeaderboardSnapshot === 'function') {
      window.applyServerLeaderboardSnapshot(payload);
    }
  });
  localSocket.on('leaderboard-sync-request-push', () => {
    if (typeof window.syncLeaderboardWithServer === 'function') {
      window.syncLeaderboardWithServer('manual-request');
    }
  });
  if (typeof window.syncLeaderboardWithServer === 'function') {
    window.syncLeaderboardWithServer('socket-connect');
  }

  // If in OBS Browser mode, prepare clean overlay layout
  if (isObsMode) {
    initObsMode();
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// SAFE TOP RANK / HOF / SUPPORTER AUTO-SYNC (Electron <-> server.js <-> OBS)
// ═════════════════════════════════════════════════════════════════════════════
(function initSafeLeaderboardServerSync() {
  var _isApplyingServerSync = false;
  var _lbSyncDirty = false;
  var _lbSyncTimer = null;
  var _clientTag = (typeof navigator !== 'undefined' && /Electron/i.test(navigator.userAgent || ''))
    ? 'electron'
    : (typeof isObsMode !== 'undefined' && isObsMode ? 'obs' : 'browser');

  function isTrackedLeaderboardKey(k) {
    if (!k) return false;
    return k.indexOf('pts_') === 0
      || k === 'wordclash_hof_wins'
      || k === 'wordclash_winstreak_v1'
      || k === 'wordclash_mini_w500_hof_v1';
  }

  function collectLocalLeaderboardSnapshot() {
    var pts = {};
    var wcHof = [];
    var wcWinStreak = { id: '', name: '', count: 0, updatedAt: 0 };
    var wcMiniHof = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf('pts_') !== 0) continue;
        var val = localStorage.getItem(k);
        if (val !== null && val !== undefined) pts[k] = String(val);
      }
      var rawHof = localStorage.getItem('wordclash_hof_wins');
      if (rawHof) {
        var parsedHof = JSON.parse(rawHof);
        if (Array.isArray(parsedHof)) wcHof = parsedHof;
      }
      var rawWs = localStorage.getItem('wordclash_winstreak_v1');
      if (rawWs) {
        var parsedWs = JSON.parse(rawWs);
        if (parsedWs && typeof parsedWs === 'object') wcWinStreak = parsedWs;
      }
      var rawMini = localStorage.getItem('wordclash_mini_w500_hof_v1');
      if (rawMini) {
        var parsedMini = JSON.parse(rawMini);
        if (Array.isArray(parsedMini)) wcMiniHof = parsedMini;
      }
    } catch (e) {
      console.warn('[LeaderboardSync] Failed reading localStorage:', e);
    }
    return { pts: pts, wcHof: wcHof, wcWinStreak: wcWinStreak, wcMiniHof: wcMiniHof };
  }

  function hasAnySnapshotData(snap) {
    if (!snap) return false;
    var ptsCount = snap.pts ? Object.keys(snap.pts).length : 0;
    var hofCount = Array.isArray(snap.wcHof) ? snap.wcHof.length : 0;
    var wsCount = (snap.wcWinStreak && Number(snap.wcWinStreak.count) > 0) ? 1 : 0;
    var miniCount = Array.isArray(snap.wcMiniHof) ? snap.wcMiniHof.length : 0;
    return (ptsCount + hofCount + wsCount + miniCount) > 0;
  }

  function refreshAllLeaderboardUIs() {
    try {
      if (typeof wcHofWins !== 'undefined') {
        var hRaw = localStorage.getItem('wordclash_hof_wins');
        wcHofWins = hRaw ? (JSON.parse(hRaw) || []) : [];
      }
      if (typeof wcWinStreak !== 'undefined') {
        var wRaw = localStorage.getItem('wordclash_winstreak_v1');
        wcWinStreak = wRaw ? (JSON.parse(wRaw) || { id: '', name: '', count: 0 }) : { id: '', name: '', count: 0 };
      }
      if (typeof wcMiniW500Hof !== 'undefined') {
        var mRaw = localStorage.getItem('wordclash_mini_w500_hof_v1');
        wcMiniW500Hof = mRaw ? (JSON.parse(mRaw) || []) : [];
      }
      if (typeof initWeeklyLeaderboard === 'function') initWeeklyLeaderboard();
      if (typeof renderLeaderboard === 'function') renderLeaderboard();
      if (typeof renderFloatingLeaderboard === 'function') renderFloatingLeaderboard();
      if (typeof updateMarqueeUI === 'function') updateMarqueeUI(true);
      if (typeof renderWordClashHof === 'function') renderWordClashHof();
      if (typeof wcRenderMiniW500Card === 'function') wcRenderMiniW500Card();
    } catch (e) {
      console.warn('[LeaderboardSync] UI refresh warning:', e);
    }
  }

  function applyServerLeaderboardSnapshot(payload) {
    if (!payload || !payload.data || typeof payload.data !== 'object') return;
    var srv = payload.data;
    var forceReplace = !!payload.forceReplace;
    var resetTarget = payload.resetTarget ? String(payload.resetTarget) : '';

    _isApplyingServerSync = true;
    try {
      if (forceReplace) {
        var delKeys = [];
        for (var i = 0; i < localStorage.length; i++) {
          var dk = localStorage.key(i);
          if (dk && dk.indexOf('pts_') === 0) delKeys.push(dk);
        }
        delKeys.forEach(function(dk) { localStorage.removeItem(dk); });
        if (srv.pts && typeof srv.pts === 'object') {
          Object.keys(srv.pts).forEach(function(k) { localStorage.setItem(k, String(srv.pts[k])); });
        }
        localStorage.setItem('wordclash_hof_wins', JSON.stringify(Array.isArray(srv.wcHof) ? srv.wcHof : []));
        localStorage.setItem('wordclash_winstreak_v1', JSON.stringify(srv.wcWinStreak || { id: '', name: '', count: 0 }));
        localStorage.setItem('wordclash_mini_w500_hof_v1', JSON.stringify(Array.isArray(srv.wcMiniHof) ? srv.wcMiniHof : []));
        refreshAllLeaderboardUIs();
        if (payload.restoredFromBackup && typeof showToast === 'function') {
          showToast('Backup Top Rank berhasil dipulihkan!', 2200);
        }
        return;
      }

      if (resetTarget) {
        if (resetTarget === 'wcHof') {
          localStorage.setItem('wordclash_hof_wins', '[]');
          localStorage.setItem('wordclash_winstreak_v1', JSON.stringify({ id: '', name: '', count: 0 }));
          localStorage.setItem('wordclash_mini_w500_hof_v1', '[]');
        }
        refreshAllLeaderboardUIs();
        return;
      }

      // Safe non-destructive merge into localStorage
      var changed = false;
      if (srv.pts && typeof srv.pts === 'object') {
        var pKeys = Object.keys(srv.pts);
        for (var pi = 0; pi < pKeys.length; pi++) {
          var pk = pKeys[pi];
          var sv = String(srv.pts[pk]);
          var lv = localStorage.getItem(pk);
          if (lv === null) {
            localStorage.setItem(pk, sv);
            changed = true;
          } else if (pk.indexOf('avatar_') === -1 && /^-?\d+(?:\.\d+)?$/.test(lv) && /^-?\d+(?:\.\d+)?$/.test(sv)) {
            var best = Math.max(Number(lv), Number(sv));
            if (String(best) !== String(lv)) {
              localStorage.setItem(pk, String(best));
              changed = true;
            }
          } else if (sv && sv !== lv) {
            localStorage.setItem(pk, sv);
            changed = true;
          }
        }
      }

      if (Array.isArray(srv.wcHof) && srv.wcHof.length > 0) {
        var localHof = [];
        try { localHof = JSON.parse(localStorage.getItem('wordclash_hof_wins') || '[]') || []; } catch (_) {}
        var hMap = {};
        localHof.forEach(function(h) { if (h && h.id) hMap[String(h.id)] = h; });
        var hChanged = false;
        srv.wcHof.forEach(function(h) {
          if (!h || !h.id) return;
          var id = String(h.id);
          var prev = hMap[id];
          if (!prev || (Number(h.wins) || 0) > (Number(prev.wins) || 0) || (!prev.avatarUrl && h.avatarUrl)) {
            hMap[id] = {
              id: id,
              name: h.name || (prev && prev.name) || id,
              wins: Math.max(Number(prev && prev.wins) || 0, Number(h.wins) || 0),
              color: h.color || (prev && prev.color) || '#b45309',
              avatarUrl: h.avatarUrl || (prev && prev.avatarUrl) || ''
            };
            hChanged = true;
          }
        });
        if (hChanged) {
          var mergedHof = Object.keys(hMap).map(function(k) { return hMap[k]; })
            .sort(function(a, b) { return (b.wins || 0) - (a.wins || 0); }).slice(0, 50);
          localStorage.setItem('wordclash_hof_wins', JSON.stringify(mergedHof));
          changed = true;
        }
      }

      if (srv.wcWinStreak && typeof srv.wcWinStreak === 'object') {
        var srvWsCount = Number(srv.wcWinStreak.count) || 0;
        var srvWsTs = Number(srv.wcWinStreak.updatedAt) || 0;
        var srvWsId = String(srv.wcWinStreak.id || '');
        if (srvWsCount > 0 || srvWsTs > 0) {
          var localWs = { id: '', name: '', count: 0, updatedAt: 0 };
          try { localWs = JSON.parse(localStorage.getItem('wordclash_winstreak_v1') || '{}') || localWs; } catch (_) {}
          var localWsCount = Number(localWs.count) || 0;
          var localWsTs = Number(localWs.updatedAt) || 0;
          var localWsId = String(localWs.id || '');
          var shouldApplyWs =
            (srvWsTs > localWsTs)
            || (srvWsTs === localWsTs && srvWsCount > localWsCount);
          if (shouldApplyWs && (srvWsId !== localWsId || srvWsCount !== localWsCount || srvWsTs !== localWsTs)) {
            localStorage.setItem('wordclash_winstreak_v1', JSON.stringify({
              id: srvWsId,
              name: String(srv.wcWinStreak.name || ''),
              count: srvWsCount,
              updatedAt: srvWsTs
            }));
            changed = true;
          }
        }
      }

      if (Array.isArray(srv.wcMiniHof) && srv.wcMiniHof.length > 0) {
        var localMini = [];
        try { localMini = JSON.parse(localStorage.getItem('wordclash_mini_w500_hof_v1') || '[]') || []; } catch (_) {}
        if (localMini.length === 0 || srv.wcMiniHof.length > localMini.length) {
          localStorage.setItem('wordclash_mini_w500_hof_v1', JSON.stringify(srv.wcMiniHof.slice(0, 50)));
          changed = true;
        }
      }

      if (changed) refreshAllLeaderboardUIs();
    } catch (e) {
      console.warn('[LeaderboardSync] Failed applying server snapshot:', e);
    } finally {
      _isApplyingServerSync = false;
    }
  }

  function syncLeaderboardWithServer(reason) {
    if (typeof fetch !== 'function') return Promise.resolve();
    var localSnap = collectLocalLeaderboardSnapshot();
    var hasLocal = hasAnySnapshotData(localSnap);
    if (hasLocal) {
      _lbSyncDirty = false;
      return fetch('/api/leaderboard-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'merge', source: _clientTag + ':' + (reason || 'sync'), data: localSnap })
      })
        .then(function(r) { return r && r.ok ? r.json() : null; })
        .then(function(res) {
          if (res && res.ok && res.data) applyServerLeaderboardSnapshot({ data: res.data });
        })
        .catch(function() {});
    }
    return fetch('/api/leaderboard-sync')
      .then(function(r) { return r && r.ok ? r.json() : null; })
      .then(function(res) {
        if (res && res.ok && res.data) applyServerLeaderboardSnapshot({ data: res.data });
      })
      .catch(function() {});
  }

  function scheduleLeaderboardSyncPush() {
    if (_isApplyingServerSync) return;
    _lbSyncDirty = true;
    if (_lbSyncTimer) clearTimeout(_lbSyncTimer);
    _lbSyncTimer = setTimeout(function() {
      _lbSyncTimer = null;
      if (_lbSyncDirty) syncLeaderboardWithServer('auto');
    }, 2000);
  }

  function notifyServerLeaderboardReset(target) {
    if (typeof fetch !== 'function' || !target) return;
    _lbSyncDirty = false;
    if (_lbSyncTimer) { clearTimeout(_lbSyncTimer); _lbSyncTimer = null; }
    fetch('/api/leaderboard-sync/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target: String(target) })
    }).catch(function() {});
  }

  // Intercept localStorage writes for tracked leaderboard keys (O(1), zero polling)
  try {
    if (typeof Storage !== 'undefined' && Storage.prototype && !Storage.prototype._wcLbSyncPatched) {
      var _origSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function(key, value) {
        _origSetItem.apply(this, arguments);
        if (this === window.localStorage && !_isApplyingServerSync && isTrackedLeaderboardKey(String(key || ''))) {
          scheduleLeaderboardSyncPush();
        }
      };
      Storage.prototype._wcLbSyncPatched = true;
    }
  } catch (e) {}

  // Flush unsaved scores safely on page close / Electron quit
  window.addEventListener('pagehide', function() {
    if (!_lbSyncDirty || typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') return;
    try {
      var snap = collectLocalLeaderboardSnapshot();
      if (!hasAnySnapshotData(snap)) return;
      var blob = new Blob([JSON.stringify({ mode: 'merge', source: _clientTag + ':unload', data: snap })], { type: 'application/json' });
      navigator.sendBeacon('/api/leaderboard-sync', blob);
      _lbSyncDirty = false;
    } catch (e) {}
  });

  window.syncLeaderboardWithServer = syncLeaderboardWithServer;
  window.applyServerLeaderboardSnapshot = applyServerLeaderboardSnapshot;
  window.scheduleLeaderboardSyncPush = scheduleLeaderboardSyncPush;
  window.notifyServerLeaderboardReset = notifyServerLeaderboardReset;

  // Initial pull/merge shortly after DOM ready (works even before Socket.IO connects)
  setTimeout(function() { syncLeaderboardWithServer('boot'); }, 650);
})();

function applyRemoteGameSettings(settings) {
  if (!settings) return;
  console.log('[Settings] Applying remote game settings:', settings);

  let needReloadWords = false;
  let needNewRound = false;

  // 1. Allowed Word Lengths
  if (Array.isArray(settings.allowedLengths) && settings.allowedLengths.length > 0) {
    try {
      localStorage.setItem('allowed_lengths', JSON.stringify(settings.allowedLengths));
      [3, 4, 5, 6, 7, 8].forEach(n => {
        const cb = document.getElementById(`len${n}Toggle`);
        if (cb) cb.checked = settings.allowedLengths.includes(n);
      });
      if (typeof resetWordLengthBags === 'function') resetWordLengthBags();
      if (typeof betweenleLengthMode !== 'undefined') betweenleLengthMode = 'auto';
      if (settings.restartRound) {
        lastRoundTargetWord = null;
        lastRoundWinner = null;
        currentWord = null;
        needNewRound = true;
      }
    } catch(e) {}
  }

  // 2. Language
  if (settings.language) {
    const normLang = (settings.language === 'mix') ? 'mixed' : settings.language;
    if (normLang !== lastLang) {
      lastLang = normLang;
      try { localStorage.setItem('wordle_lang', normLang); } catch(e) {}
      if (typeof updateLangBadgeUI === 'function') updateLangBadgeUI(normLang);
      needReloadWords = true;
    }
  }

  // 3. Hard Mode
  if (settings.hardMode !== undefined && settings.hardMode !== hardModeState) {
    hardModeState = settings.hardMode;
    try { localStorage.setItem('wordle_hardModeState', hardModeState); } catch(e) {}
    if (typeof updateHardModeUI === 'function') updateHardModeUI();
    if (settings.restartRound) needNewRound = true;
  }

  // 4. No Repeat (Isogram)
  if (settings.noRepeat !== undefined && settings.noRepeat !== isNoRepeatMode) {
    isNoRepeatMode = settings.noRepeat;
    try { localStorage.setItem('wordle_noRepeat', settings.noRepeat); } catch(e) {}
    if (typeof updateNoRepeatBadgeUI === 'function') updateNoRepeatBadgeUI();
    const nrToggle = document.getElementById('noRepeatToggle');
    if (nrToggle) nrToggle.checked = isNoRepeatMode;
    if (settings.restartRound) needNewRound = true;
  }

  // 4b. Global Dictionary Validation
  if (settings.dictValidation !== undefined && Boolean(settings.dictValidation) !== isGlobalDictValidationOn) {
    isGlobalDictValidationOn = Boolean(settings.dictValidation);
    try { localStorage.setItem('wordle_dictValidation', String(isGlobalDictValidationOn)); } catch (e) {}
    const dvToggle = document.getElementById('dictValidationToggle');
    if (dvToggle) dvToggle.checked = isGlobalDictValidationOn;
  }

  // 5. No Yellow
  if (settings.noYellow !== undefined && settings.noYellow !== isNoYellowMode) {
    isNoYellowMode = settings.noYellow;
    try { localStorage.setItem('wordle_noYellow', settings.noYellow); } catch(e) {}
    const nyToggle = document.getElementById('noYellowToggle');
    if (nyToggle) nyToggle.checked = isNoYellowMode;
    if (currentGameMode === 'wordfit' && typeof renderWordFitBoard === 'function') renderWordFitBoard();
    else if ((currentGameMode === 'word500') && typeof renderWord500Board === 'function') renderWord500Board();
  }

  // 6. Show Hints Discovered
  if (settings.showHints !== undefined && settings.showHints !== isShowHintsDiscovered) {
    isShowHintsDiscovered = settings.showHints;
    try { localStorage.setItem('wordle_showHintsDiscovered', settings.showHints); } catch(e) {}
    const shToggle = document.getElementById('showHintsDiscoveredToggle');
    if (shToggle) shToggle.checked = isShowHintsDiscovered;
    if (typeof applyGameModeUI === 'function') applyGameModeUI();
  }

  // 6.5. Auto Starter Winner Nickname
  if (settings.autoStarterWinner !== undefined && settings.autoStarterWinner !== isAutoStarterWinnerNickname) {
    isAutoStarterWinnerNickname = !!settings.autoStarterWinner;
    try { localStorage.setItem('wordle_autoStarterWinner', isAutoStarterWinnerNickname); } catch(e) {}
    const aswToggle = document.getElementById('autoStarterWinnerToggle');
    if (aswToggle) aswToggle.checked = isAutoStarterWinnerNickname;
  }

  // 6.6. Auto Starter Previous Target
  if (settings.autoStarterPreviousTarget !== undefined && settings.autoStarterPreviousTarget !== isAutoStarterPreviousTarget) {
    isAutoStarterPreviousTarget = !!settings.autoStarterPreviousTarget;
    try { localStorage.setItem('wordle_autoStarter', isAutoStarterPreviousTarget); } catch(e) {}
    const astToggle = document.getElementById('autoStarterToggle');
    if (astToggle) astToggle.checked = isAutoStarterPreviousTarget;
  }

  // 6.7. Win Streak Cooldown (Anti-Dominasi)
  if (settings.winStreakCooldown !== undefined && settings.winStreakCooldown !== isWinStreakCooldownEnabled) {
    isWinStreakCooldownEnabled = !!settings.winStreakCooldown;
    try { localStorage.setItem('wordle_winStreakCooldown', isWinStreakCooldownEnabled); } catch(e) {}
    const wscToggle = document.getElementById('winStreakCooldownToggle');
    if (wscToggle) wscToggle.checked = isWinStreakCooldownEnabled;
  }

  // 6.8. Floating Leaderboard (Top 5 Draggable Ticker)
  if (settings.floatingLeaderboard !== undefined && settings.floatingLeaderboard !== isFloatingLbVisible) {
    if (typeof toggleFloatingLeaderboard === 'function') {
      toggleFloatingLeaderboard(settings.floatingLeaderboard, null, true);
    }
  }

  // 6.8b. Top Rank Display Mode, Top 10/20 Limit, Layout & Interval
  if (settings.topRankDisplayMode !== undefined && typeof setTopRankDisplayMode === 'function' && settings.topRankDisplayMode !== topRankDisplayMode) {
    setTopRankDisplayMode(settings.topRankDisplayMode, true);
  }
  if (settings.topRankListLimit !== undefined && typeof setTopRankListLimit === 'function' && parseInt(settings.topRankListLimit, 10) !== topRankListLimit) {
    setTopRankListLimit(settings.topRankListLimit, true);
  }
  if (settings.top20Layout !== undefined && typeof setTop20Layout === 'function' && settings.top20Layout !== top20Layout) {
    setTop20Layout(settings.top20Layout, true);
  }
  if (settings.top10EveryNRounds !== undefined && typeof setTop10EveryNRounds === 'function' && parseInt(settings.top10EveryNRounds, 10) !== top10EveryNRounds) {
    setTop10EveryNRounds(settings.top10EveryNRounds, true);
  }

  // 6.8c. Virtual Indicator Keyboard (Wordle / Absurdle / Xordle / Shuntle)
  if (settings.virtualKeyboard !== undefined && typeof toggleVirtualKeyboard === 'function' && !!settings.virtualKeyboard !== isVirtualKeyboardEnabled) {
    toggleVirtualKeyboard(settings.virtualKeyboard, true);
  }

  // 6.9. Word500 & Word Fit Gift Peek Clue
  if (settings.w500GiftPeek !== undefined && settings.w500GiftPeek !== isW500GiftPeekEnabled) {
    if (typeof toggleW500GiftPeek === 'function') {
      toggleW500GiftPeek(settings.w500GiftPeek);
    }
  }

  // 7. Display Rows
  const currentModeRows = getDisplayRows();
  if (typeof settings.displayRows === 'number' && settings.displayRows >= 3 && settings.displayRows <= 12 && settings.displayRows !== currentModeRows) {
    displayRowsWordle = settings.displayRows;
    displayRowsWord500 = settings.displayRows;
    displayRowsWordfit = settings.displayRows;
    try {
      localStorage.setItem('displayRows_wordle', settings.displayRows);
      localStorage.setItem('displayRows_word500', settings.displayRows);
      localStorage.setItem('displayRows_wordfit', settings.displayRows);
    } catch(e) {}
    if (typeof updateDisplayRowsUI === 'function') updateDisplayRowsUI();
    if (currentGameMode === 'word500') {
      if (typeof renderWord500Board === 'function') renderWord500Board();
    } else if (currentGameMode === 'wordfit') {
      if (typeof renderWordFitBoard === 'function') renderWordFitBoard();
    } else {
      if (typeof adjustWordleBoardRows === 'function') {
        adjustWordleBoardRows(settings.displayRows);
      } else if (!guesses || guesses.length === 0) {
        if (typeof initBoard === 'function') initBoard();
      }
    }
  }

  // 8. Board Scale
  if (typeof settings.boardScale === 'number' && settings.boardScale >= 50 && settings.boardScale <= 150) {
    boardScale = settings.boardScale;
    try { localStorage.setItem('board_scale', boardScale); } catch(e) {}
    if (typeof updateBoardScaleUI === 'function') updateBoardScaleUI();
  }

  // 9. Visual Theme
  if (settings.theme && typeof window.setVisualTheme === 'function') {
    window.setVisualTheme(settings.theme);
  }

  // 9.5 Ambient Background v2 & Juicy Reactivity
  if (settings.ambientBgStyle && settings.ambientBgStyle !== ambientBgStyle && typeof window.changeAmbientBgStyle === 'function') {
    window.changeAmbientBgStyle(settings.ambientBgStyle, true);
  }
  if (settings.ambientBgJuicy !== undefined && !!settings.ambientBgJuicy !== isAmbientBgJuicyEnabled && typeof window.toggleAmbientBgJuicy === 'function') {
    window.toggleAmbientBgJuicy(!!settings.ambientBgJuicy, true);
  }

  // 9.6 Background Dinamis, Custom Background (Preset / URL / Solid Color) & Blur/Dim Effects
  if (typeof settings.customBgMode === 'string') {
    try {
      if (settings.customBgMode === 'clear') {
        if (typeof window.clearBackground === 'function') window.clearBackground();
      } else if ((settings.customBgMode === 'preset' || settings.customBgMode === 'url') && settings.customBgUrl) {
        if (typeof window.applyPresetBackground === 'function') {
          window.applyPresetBackground(settings.customBgUrl);
        }
      } else if (settings.customBgMode === 'color' && settings.customBgColor) {
        const hex = String(settings.customBgColor).trim();
        if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
          localStorage.removeItem('custom_bg_url');
          localStorage.setItem('custom_bg_color', hex);
          if (typeof window.syncRgbFromHex === 'function') window.syncRgbFromHex(hex);
          const dynT = document.getElementById('dynamicBgToggle');
          if (dynT) dynT.checked = false;
          if (typeof toggleDynamicBg === 'function') toggleDynamicBg(false);
          if (typeof applyStaticBg === 'function') applyStaticBg();
        }
      }
    } catch (e) {}
  }
  if (settings.dynamicBg !== undefined) {
    const dynVal = !!settings.dynamicBg;
    const dynT = document.getElementById('dynamicBgToggle');
    if (dynT) dynT.checked = dynVal;
    if (typeof toggleDynamicBg === 'function') {
      toggleDynamicBg(dynVal);
    } else if (!dynVal && typeof applyStaticBg === 'function') {
      applyStaticBg();
    }
  }
  if (typeof settings.bgBlur === 'number' || typeof settings.bgDim === 'number') {
    const curBlur = typeof settings.bgBlur === 'number' ? settings.bgBlur : (parseInt(localStorage.getItem('custom_bg_blur'), 10) || 12);
    const curDim = typeof settings.bgDim === 'number' ? settings.bgDim : (parseInt(localStorage.getItem('custom_bg_dim'), 10) || 60);
    try {
      localStorage.setItem('custom_bg_blur', String(curBlur));
      localStorage.setItem('custom_bg_dim', String(curDim));
    } catch (e) {}
    const bSl = document.getElementById('bgBlurSlider');
    const dSl = document.getElementById('bgDimSlider');
    if (bSl) bSl.value = curBlur;
    if (dSl) dSl.value = curDim;
    const bLb = document.getElementById('bgBlurValue');
    const dLb = document.getElementById('bgDimValue');
    if (bLb) bLb.textContent = curBlur + 'px';
    if (dLb) dLb.textContent = curDim + '%';
    if (typeof window.applyBgEffects === 'function') window.applyBgEffects(curBlur, curDim);
  }

  // 9.7 Remote Ranking Reset fallback via update-game-settings (works even before server.js restart!)
  if (settings._resetRankingReq && settings._resetRankingReq.target && settings._resetRankingReq.ts) {
    const reqTs = Number(settings._resetRankingReq.ts) || 0;
    const isFresh = (Date.now() - reqTs) < 15000;
    if (isFresh && window._lastHandledResetRankingTs !== reqTs) {
      window._lastHandledResetRankingTs = reqTs;
      const t = String(settings._resetRankingReq.target);
      if (t === 'daily' && typeof window.execResetDailyLeaderboard === 'function') window.execResetDailyLeaderboard();
      else if (t === 'all' && typeof window.execResetLeaderboard === 'function') window.execResetLeaderboard();
      else if (t === 'supporters' && typeof window.execResetTopSupporters === 'function') window.execResetTopSupporters();
    }
  }

  // 10. Follower Only Guess
  if (settings.followerOnlyGuess !== undefined && settings.followerOnlyGuess !== isFollowerOnlyGuess) {
    isFollowerOnlyGuess = !!settings.followerOnlyGuess;
    try { localStorage.setItem('wordle_followerOnlyGuess', isFollowerOnlyGuess); } catch(e) {}
    const fogToggle = document.getElementById('followerOnlyGuessToggle');
    if (fogToggle) fogToggle.checked = isFollowerOnlyGuess;
    if (typeof updateFollowerOnlyGuessBadgeUI === 'function') updateFollowerOnlyGuessBadgeUI();
  }

  // 11. Follower Only Music
  if (settings.followerOnlyMusic !== undefined && settings.followerOnlyMusic !== musicSettings.followerOnly) {
    musicSettings.followerOnly = !!settings.followerOnlyMusic;
    try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}
    const fomToggle = document.getElementById('musicFollowerOnlyToggle');
    if (fomToggle) fomToggle.checked = musicSettings.followerOnly;
    const fomGroupToggle = document.getElementById('musicFollowerOnlyGroupToggle');
    if (fomGroupToggle) fomGroupToggle.checked = musicSettings.followerOnly;
  }

  // 11.5 Music Cooldown
  if (settings.musicCooldown !== undefined && settings.musicCooldown !== musicSettings.cooldownSeconds) {
    musicSettings.cooldownSeconds = parseInt(settings.musicCooldown) || 0;
    try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}
    const cdInput = document.getElementById('musicCooldownSeconds');
    if (cdInput) cdInput.value = musicSettings.cooldownSeconds;
  }

  // 11.6 Music Player Style
  if (settings.musicPlayerStyle && settings.musicPlayerStyle !== musicSettings.playerStyle) {
    if (typeof window.changeMusicPlayerStyle === 'function') {
      window.changeMusicPlayerStyle(settings.musicPlayerStyle);
    }
  }

  // 11.7 Playlist Sub-Settings (Rows, Scale, Auto-Scroll)
  if (settings.musicPlaylistVisibleRows !== undefined && settings.musicPlaylistVisibleRows !== musicSettings.playlistVisibleRows) {
    if (typeof window.changeMusicPlaylistVisibleRows === 'function') {
      window.changeMusicPlaylistVisibleRows(settings.musicPlaylistVisibleRows);
    }
  }
  if (settings.musicPlaylistScale !== undefined && settings.musicPlaylistScale !== musicSettings.playlistScale) {
    if (typeof window.changeMusicPlaylistScale === 'function') {
      window.changeMusicPlaylistScale(settings.musicPlaylistScale);
    }
  }
  if (settings.musicPlaylistAutoScroll !== undefined && settings.musicPlaylistAutoScroll !== musicSettings.playlistAutoScroll) {
    if (typeof window.toggleMusicPlaylistAutoScroll === 'function') {
      window.toggleMusicPlaylistAutoScroll(settings.musicPlaylistAutoScroll);
    }
  }
  if (settings.musicPlaylistAccent && settings.musicPlaylistAccent !== musicSettings.playlistAccent) {
    if (typeof window.changeMusicPlaylistAccent === 'function') {
      window.changeMusicPlaylistAccent(settings.musicPlaylistAccent);
    }
  }

  // 11.8 Music Requests Enabled (Chat !play)
  if (settings.musicRequestsEnabled !== undefined && settings.musicRequestsEnabled !== musicSettings.requestsEnabled) {
    musicSettings.requestsEnabled = !!settings.musicRequestsEnabled;
    try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}
    const mre = document.getElementById('musicRequestsEnabled');
    if (mre) mre.checked = musicSettings.requestsEnabled;
  }

  // 11.9 Music Remote Volume
  if (typeof settings.musicVolume === 'number' && settings.musicVolume !== musicSettings.volume) {
    musicSettings.volume = Math.max(0, Math.min(100, settings.musicVolume));
    try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}
    if (ytPlayer && ytPlayer.setVolume) {
      try { ytPlayer.setVolume(musicSettings.volume); } catch(e) {}
    }
    const mvol = document.getElementById('musicVolumeSlider');
    const mlabel = document.getElementById('musicVolumeLabel');
    if (mvol) mvol.value = musicSettings.volume;
    if (mlabel) mlabel.textContent = musicSettings.volume + '%';
    broadcastMusicState();
  }

  // 11.10 Music Chat Request Limits & Filter
  if (typeof settings.musicMaxDuration === 'number') {
    musicSettings.maxDuration = settings.musicMaxDuration;
    try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}
    const md = document.getElementById('musicMaxDuration');
    if (md) md.value = musicSettings.maxDuration;
  }
  if (typeof settings.musicMaxGlobal === 'number') {
    musicSettings.maxGlobal = settings.musicMaxGlobal;
    try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}
    const mg = document.getElementById('musicMaxGlobal');
    if (mg) mg.value = musicSettings.maxGlobal;
  }
  if (typeof settings.musicMaxUser === 'number') {
    musicSettings.maxUser = settings.musicMaxUser;
    try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}
    const mu = document.getElementById('musicMaxUser');
    if (mu) mu.value = musicSettings.maxUser;
  }
  if (Array.isArray(settings.musicBannedKeywords)) {
    musicSettings.bannedKeywords = settings.musicBannedKeywords;
    try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}
    const mbk = document.getElementById('musicBannedKeywords');
    if (mbk) mbk.value = musicSettings.bannedKeywords.join(', ');
  }
  if (settings.musicRadioSFX !== undefined) {
    musicSettings.radioSFX = !!settings.musicRadioSFX;
    try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}
  }
  if (settings.musicRadioAmbiance !== undefined) {
    musicSettings.radioAmbiance = !!settings.musicRadioAmbiance;
    try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}
    const mra = document.getElementById('musicRadioAmbianceToggle');
    if (mra) mra.checked = musicSettings.radioAmbiance;
  }

  // 11.11 OBS Show Host Controls Toggle
  if (settings.showHostControlsOnObs !== undefined) {
    document.body.classList.toggle('show-host-controls', !!settings.showHostControlsOnObs);
    const hostMusic = document.getElementById('hostMusicControl');
    if (hostMusic && settings.showHostControlsOnObs) hostMusic.style.display = 'flex';
  }

  // 12. Wander Words Custom Words List
  if (Array.isArray(settings.wanderWordsCustomList)) {
    window.wanderWordsCustomWords = settings.wanderWordsCustomList;
    try { localStorage.setItem('wanderwords_custom_words', JSON.stringify(settings.wanderWordsCustomList)); } catch(e) {}
    wanderWordsShuffledPool = [];
    wanderWordsPuzzleIndex = 0;
    console.log('[WanderWords] Adopted custom words from remote settings:', settings.wanderWordsCustomList.length);
    if (currentGameMode === 'wanderwords' && settings.restartRound) {
      needNewRound = true;
    }
  }

  // 13. Word Cluster Custom Words List
  if (Array.isArray(settings.wordClusterCustomList)) {
    window.wordClusterCustomWords = settings.wordClusterCustomList;
    try { localStorage.setItem('wordcluster_custom_words', JSON.stringify(settings.wordClusterCustomList)); } catch(e) {}
    wordClusterShuffledPool = [];
    wordClusterPuzzleIndex = 0;
    try { sessionStorage.removeItem('wordcluster_shuffled_pool'); sessionStorage.removeItem('wordcluster_pool_idx'); } catch(e) {}
    console.log('[WordCluster] Adopted custom words from remote settings:', settings.wordClusterCustomList.length);
    if (currentGameMode === 'wordcluster' && settings.restartRound) {
      needNewRound = true;
    }
  }

  // 14. Sambung Kata (Meja Bundar) Settings
  if (typeof settings.sambungKataSubMode === 'string' && typeof setSambungKataSubMode === 'function') {
    if (settings.sambungKataSubMode !== sambungKataSubMode) {
      setSambungKataSubMode(settings.sambungKataSubMode, null, true);
    }
  }
  if (typeof settings.sambungKataMorphDiff === 'number' && typeof setSambungKataMorphDiff === 'function') {
    if (settings.sambungKataMorphDiff !== sambungKataMorphDiff) {
      setSambungKataMorphDiff(settings.sambungKataMorphDiff, null, true);
    }
  }
  if (typeof settings.sambungKataMaxSeats === 'number' && typeof setSambungKataSeats === 'function') {
    if (settings.sambungKataMaxSeats !== sambungKataMaxSeats) {
      setSambungKataSeats(settings.sambungKataMaxSeats, null, true);
    }
  }
  if (typeof settings.sambungKataConnectorLen === 'number' && typeof setSambungKataConnector === 'function') {
    if (settings.sambungKataConnectorLen !== sambungKataConnectorLen) {
      setSambungKataConnector(settings.sambungKataConnectorLen, null, true);
    }
  }
  if (typeof settings.sambungKataTurnDuration === 'number' && typeof setSambungKataTurnDuration === 'function') {
    if (settings.sambungKataTurnDuration !== sambungKataTurnDuration) {
      setSambungKataTurnDuration(settings.sambungKataTurnDuration, null, true);
    }
  }
  if (typeof settings.sambungKataWordLength === 'number' && typeof setSambungKataWordLength === 'function') {
    if (settings.sambungKataWordLength !== sambungKataWordLength) {
      setSambungKataWordLength(settings.sambungKataWordLength, null, true);
    }
  }
  if (typeof settings.sambungKataMaxLives === 'number' && typeof setSambungKataMaxLives === 'function') {
    if (settings.sambungKataMaxLives !== sambungKataMaxLives) {
      setSambungKataMaxLives(settings.sambungKataMaxLives, null, true);
    }
  }
  if (typeof settings.sambungKataMaxRounds === 'number' && typeof setSambungKataMaxRounds === 'function') {
    if (settings.sambungKataMaxRounds !== sambungKataMaxRounds) {
      setSambungKataMaxRounds(settings.sambungKataMaxRounds, null, true);
    }
  }

  // Apply reloads if requested
  if (settings.restartRound || needReloadWords || needNewRound) {
    if (needReloadWords && typeof loadWordLists === 'function') {
      loadWordLists(lastLang).then(() => {
        if (typeof startNewRound === 'function') startNewRound();
        if (typeof showToast === 'function') showToast('⚙️ Pengaturan & Bahasa diperbarui!', 2500);
      }).catch(e => console.error(e));
    } else if (typeof startNewRound === 'function') {
      startNewRound();
      if (typeof showToast === 'function') showToast('⚙️ Aturan baru diterapkan & Ronde di-reset!', 2500);
    }
  }
}

function updateObsShareLinkUI(config) {
  if (!config) return;

  // Real-time OBS Compact Mode toggle (Hanya Bagian Tengah) - Hanya aktif jika di OBS overlay
  if (typeof config.compactMode === 'boolean') {
    if (isObsMode && config.compactMode) {
      document.documentElement.classList.add('obs-compact');
      if (document.body) document.body.classList.add('obs-compact');
    } else if (!isObsCompact) {
      document.documentElement.classList.remove('obs-compact');
      if (document.body) document.body.classList.remove('obs-compact');
    }
  }

  // Real-time OBS Transparent Background toggle - Hanya aktif jika di OBS overlay
  if (typeof config.transparentBg === 'boolean') {
    if (isObsMode && config.transparentBg) {
      document.documentElement.classList.add('obs-transparent');
      if (document.body) document.body.classList.add('obs-transparent');
    } else if (!isObsTransparent) {
      document.documentElement.classList.remove('obs-transparent');
      if (document.body) document.body.classList.remove('obs-transparent');
    }
  }

  const banner = document.getElementById('obsShareLinkBanner');
  const textEl = document.getElementById('obsShareLinkText');
  if (!banner || !textEl) return;

  if (config.shareLinkVisible && config.shareLinkText && config.shareLinkText.trim()) {
    textEl.textContent = config.shareLinkText.trim();
    banner.style.display = 'flex';
    banner.classList.remove('position-top', 'position-bottom');
    banner.classList.add(config.shareLinkPosition === 'bottom' ? 'position-bottom' : 'position-top');
  } else {
    banner.style.display = 'none';
  }
}

function remoteChangeGameMode(mode) {
  if (!mode) return;
  
  if (typeof wgHintInterval !== 'undefined' && wgHintInterval) {
    clearInterval(wgHintInterval);
    wgHintInterval = null;
  }

  triggerGameModeTransition(mode, () => {
    currentGameMode = mode;
    try { sessionStorage.setItem('wordle_gameMode', mode); } catch(e) {}
    
    if (typeof initWeeklyLeaderboard === 'function') initWeeklyLeaderboard();
    
    const gSelect = document.getElementById('gameSelectOverlay');
    const lOverlay = document.getElementById('loginOverlay');
    const gContainer = document.getElementById('gameContainer');
    
    if (gSelect) gSelect.style.display = 'none';
    if (lOverlay) lOverlay.style.display = 'none';
    if (gContainer) gContainer.style.display = 'flex';
    
    const hostMusic = document.getElementById('hostMusicControl');
    if (hostMusic) hostMusic.style.display = 'flex';

    const selectElement = document.getElementById('switchGameSelect');
    if (selectElement) selectElement.value = "";

    if (typeof applyGameModeUI === 'function') applyGameModeUI();
    if (typeof startNewRound === 'function') startNewRound();
  });
}

function initObsMode() {
  console.log('[OBS] Initializing OBS Clean Overlay Mode...');
  document.documentElement.classList.add('obs-mode');
  if (document.body) document.body.classList.add('obs-mode');
  if (!currentGameMode) currentGameMode = urlInitialMode || 'wordle';
  
  const gSelect = document.getElementById('gameSelectOverlay');
  const lOverlay = document.getElementById('loginOverlay');
  const gContainer = document.getElementById('gameContainer');
  
  if (gSelect) gSelect.style.display = 'none';
  if (lOverlay) lOverlay.style.display = 'none';
  if (gContainer) gContainer.style.display = 'flex';
  
  if (typeof applyGameModeUI === 'function') applyGameModeUI();
  if (typeof initBoard === 'function') initBoard();

  // Determine target backend, IP, and credentials for OBS auto-connect
  const targetBackend = urlBackend || localStorage.getItem('wordle_backend') || 'indofinity';
  const targetIp = urlIndofinityIp || localStorage.getItem('wordle_indofinity_ip') || (window.location.hostname && window.location.hostname !== '0.0.0.0' ? window.location.hostname : 'localhost');
  const targetUser = urlUsername || localStorage.getItem('wordle_username') || '';
  const rawLang = urlLang || localStorage.getItem('wordle_lang') || 'id';
  const targetLang = (rawLang === 'mix') ? 'mixed' : rawLang;
  lastLang = targetLang;
  if (typeof updateLangBadgeUI === 'function') updateLangBadgeUI(targetLang);

  const backendSelect = document.getElementById('backendSelect');
  if (backendSelect && targetBackend) {
    backendSelect.value = targetBackend;
    if (typeof handleBackendChange === 'function') handleBackendChange(targetBackend);
  }
  const ipInput = document.getElementById('indofinityIpInput');
  if (ipInput && targetIp) ipInput.value = targetIp;
  const userInput = document.getElementById('usernameInput');
  if (userInput && targetUser) userInput.value = targetUser;
  const langSelect = document.getElementById('languageSelect');
  if (langSelect && targetLang) langSelect.value = targetLang;

  // Always load dictionary & start active round immediately so the board rows are always rendered
  if (!hasActiveGameRound()) {
    if (typeof loadWordLists === 'function') {
      loadWordLists(targetLang).then(() => {
        if (typeof startNewRound === 'function') startNewRound();
      }).catch(e => {
        console.error('[OBS] Word load error:', e);
        if (typeof startNewRound === 'function') startNewRound();
      });
    } else if (typeof startNewRound === 'function') {
      startNewRound();
    }
  }

  // Auto connect if not yet connected
  if (!socket) {
    console.log(`[OBS] Auto-connecting overlay to backend: ${targetBackend} (IP: ${targetIp})...`);
    connectToLive();
  }
}

// Cache of known followers in current session
const knownFollowers = new Set();

function setupSocketListeners() {
  // --- Socket.IO connection lifecycle (Bug 3 fix) ---
  socket.on('connect', () => {
    console.log('[Socket.IO] Connected to local server');
    hideDisconnectBanner();
    // Only send connect-tiktok if we're NOT already connected (prevent duplicates)
    if (lastUsername && !isConnectedToTikTok) {
      if (loginStatus) loginStatus.textContent = "Connecting to TikTok Live...";
      socket.emit('connect-tiktok', { uniqueId: lastUsername, sessionId: lastSessionId });
    }
  });

  socket.on('envSessionId', (sessionId) => {
    const sessionInputElem = document.getElementById('sessionInput');
    if (sessionInputElem && !sessionInputElem.value.trim()) {
      sessionInputElem.value = sessionId;
    }
  });

  socket.on('disconnect', () => {
    console.log('[Socket.IO] Disconnected from server');
    isConnectedToTikTok = false;
    if (gameContainer.style.display !== 'none') {
      showDisconnectBanner('Server connection lost. Reconnecting...');
    }
  });

  socket.on('reconnect', () => {
    console.log('[Socket.IO] Reconnected to server');
    showToast('✅ Server reconnected!', 2000);
    if (lastUsername) {
      socket.emit('connect-tiktok', { uniqueId: lastUsername, sessionId: lastSessionId });
    }
  });

  // --- TikTok status updates (Bug 1, 6, 7 fix) ---
  socket.on('statusUpdate', (data) => {
    if (data.status === 'connected') {
      isConnectedToTikTok = true;
      hideDisconnectBanner();
      if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }

      const badge = document.querySelector('.live-badge');
      if (badge) {
        badge.textContent = 'LIVE';
        badge.classList.remove('is-warning', 'is-stalled', 'is-reconnecting');
      }

      // Persist gameMode to sessionStorage NOW (after successful connection),
      // so autoReconnect works correctly on page refresh while in-game.
      try { if (currentGameMode) sessionStorage.setItem('wordle_gameMode', currentGameMode); } catch(e) {}

      loginOverlay.style.display = 'none';
      gameContainer.style.display = 'flex';
      document.getElementById('hostMusicControl').style.display = 'flex';
      roomHost.textContent = `@${data.uniqueId}`;

      // Cek apakah sudah ada ronde aktif agar puzzle tidak ter-reset/berganti sendiri saat status update
      if (!hasActiveGameRound()) {
        startNewRound();
      }
    } else if (data.status === 'connecting') {
      loginStatus.textContent = "Connecting to TikTok Live...";
      if (gameContainer.style.display !== 'none') {
        showDisconnectBanner('Menyambungkan ke TikTok Live...', 'reconnecting');
      }
      const badge = document.querySelector('.live-badge');
      if (badge) {
        badge.textContent = 'CONNECT';
        badge.classList.add('is-reconnecting');
      }
    } else if (data.status === 'disconnected') {
      isConnectedToTikTok = false;
      const errorMsg = data.error || 'Koneksi terputus';

      if (gameContainer.style.display === 'none') {
        loginStatus.textContent = "Error: " + errorMsg;
        connectBtn.disabled = false;
        connectBtn.textContent = "Coba Lagi";
      } else {
        showDisconnectBanner(errorMsg);
        if (socket instanceof IndoFinitySocket) {
          attemptReconnect();
        }
      }
      const badge = document.querySelector('.live-badge');
      if (badge) {
        badge.textContent = 'OFFLINE';
        badge.classList.remove('is-warning', 'is-stalled', 'is-reconnecting');
      }
    }
  });

  // --- Watchdog & Auto-Reconnect listeners ---
  socket.on('tiktokReconnecting', (data) => {
    console.log('[TikTok] Auto-reconnecting...', data);
    isConnectedToTikTok = false;
    const msg = `🔄 Menyambung ulang TikTok (ke-${data.attempt}/${data.maxAttempts})...`;
    if (gameContainer.style.display !== 'none') {
      showDisconnectBanner(msg, 'reconnecting');
    }
    const badge = document.querySelector('.live-badge');
    if (badge) {
      badge.textContent = 'RETRY';
      badge.classList.remove('is-stalled');
      badge.classList.add('is-reconnecting');
    }
  });

  socket.on('tiktokStalled', (data) => {
    console.warn('[TikTok] Aliran data freeze:', data);
    const msg = `⚠️ Aliran chat hening (${data.seconds}d). Memeriksa koneksi...`;
    if (gameContainer.style.display !== 'none') {
      showDisconnectBanner(msg, 'warning');
    }
    const badge = document.querySelector('.live-badge');
    if (badge) {
      badge.textContent = 'STALLED';
      badge.classList.remove('is-reconnecting');
      badge.classList.add('is-stalled');
    }
  });

  socket.on('tiktokPulse', (data) => {
    const badge = document.querySelector('.live-badge');
    if (!badge) return;
    if (data.status === 'connected') {
      if (data.secondsSinceLastEvent > 25) {
        badge.classList.add('is-warning');
        badge.title = `Data TikTok terakhir: ${data.secondsSinceLastEvent}d lalu`;
      } else {
        badge.classList.remove('is-warning', 'is-stalled', 'is-reconnecting');
        badge.textContent = 'LIVE';
        badge.title = 'Koneksi TikTok aktif';
      }
    }
  });

  // --- Bug 5 fix: handle tiktokConnected for late-joining clients ---
  socket.on('tiktokConnected', (data) => {
    console.log('[TikTok] Connected event received', data);
    isConnectedToTikTok = true;
    hideDisconnectBanner();
    showToast('✅ Terhubung ke TikTok Live!', 2500);

    const badge = document.querySelector('.live-badge');
    if (badge) {
      badge.textContent = 'LIVE';
      badge.classList.remove('is-warning', 'is-stalled', 'is-reconnecting');
      badge.title = 'Koneksi TikTok aktif';
    }

    // Persist gameMode to sessionStorage after successful connection
    try { if (currentGameMode) sessionStorage.setItem('wordle_gameMode', currentGameMode); } catch(e) {}

    // Deteksi dan pasang foto profil host live TikTok jika tersedia
    if (data && data.roomInfo && data.roomInfo.hostAvatar) {
      setLiveHostAvatar(data.roomInfo.hostAvatar, true);
    }

    if (gameContainer.style.display === 'none') {
      loginOverlay.style.display = 'none';
      gameContainer.style.display = 'flex';
      document.getElementById('hostMusicControl').style.display = 'flex';
    }

    // Cek apakah sudah ada ronde aktif agar puzzle tidak ter-reset saat event tiktokConnected masuk
    if (!hasActiveGameRound()) {
      startNewRound();
    }
  });

  // Sinkronisasi otomatis foto profil Host dari server
  socket.on('hostAvatarUpdated', (data) => {
    if (data && data.hostAvatar) {
      console.log('[TikTok] Host avatar updated from server:', data.hostAvatar);
      setLiveHostAvatar(data.hostAvatar, true);
    }
  });

  // --- Bug 4 fix: handle tiktokDisconnected ---
  socket.on('tiktokDisconnected', (reason) => {
    console.log('[TikTok] Disconnected:', reason);
    isConnectedToTikTok = false;

    let message = 'TikTok connection lost';
    if (reason === 'tiktok.live_ended') message = 'Live stream ended';
    else if (reason === 'tiktok.disconnected') message = 'Koneksi TikTok terputus';
    else if (reason === 'manual_disconnect') message = 'Disconnected manually';

    const badge = document.querySelector('.live-badge');
    if (badge) {
      badge.textContent = (reason === 'tiktok.live_ended') ? 'ENDED' : 'OFFLINE';
      badge.classList.remove('is-warning', 'is-stalled', 'is-reconnecting');
    }

    if (gameContainer.style.display !== 'none') {
      showDisconnectBanner(message);
      // Auto-reconnect unless manually disconnected
      if (reason !== 'manual_disconnect' && socket instanceof IndoFinitySocket) {
        attemptReconnect();
      }
    }
  });

  // --- Game events ---
  socket.on('chat', (data) => {
    if (data && typeof data === 'object') normalizeIncomingUserAvatar(data);
    const username = data.nickname || data.uniqueId;
    if (username) recordActivity(username, data.profilePictureUrl, data.uniqueId);

    // Deteksi & sinkronisasi otomatis avatar akun Host/Streamer dari chat
    if (data.profilePictureUrl && (data.isHost || (data.uniqueId && lastUsername && data.uniqueId.toLowerCase() === lastUsername.toLowerCase()))) {
      setLiveHostAvatar(data.profilePictureUrl);
    }

    // Cache follower if detected
    if (data.isFollower || data.isFollowerOfAnchor || data.followRole === 1 || data.followRole === 2) {
      if (data.uniqueId) knownFollowers.add(data.uniqueId.toLowerCase());
      if (data.nickname) knownFollowers.add(data.nickname.toLowerCase());
      if (data.userId) knownFollowers.add(data.userId.toString());
    }

    // Check for music request when using IndoFinity (local server handles it otherwise)
    if (socket instanceof IndoFinitySocket && data.comment && data.comment.toLowerCase().startsWith('!play ')) {
      if (musicSettings.requestsEnabled !== false) {
        const isHost = (data.uniqueId === 'host' || data.uniqueId === 'host_offline' || (typeof data.uniqueId === 'string' && data.uniqueId.toLowerCase().includes('host')));
        const isFollower = Boolean(
          data.isFollower || 
          data.isFollowerOfAnchor ||
          data.userIdentity?.isFollowerOfAnchor ||
          data.followRole === 1 || 
          data.followRole === 2 || 
          data.isModerator || 
          data.isSubscriber ||
          isHost ||
          knownFollowers.has((data.uniqueId || '').toLowerCase()) ||
          knownFollowers.has((data.nickname || '').toLowerCase())
        );
        if (musicSettings.followerOnly && !isFollower) {
          console.log('[Music] Blocked !play request from non-follower (IndoFinity):', data.uniqueId);
          showMusicFollowerWarningNotif(data.nickname || data.uniqueId);
          return;
        }

        // Check Cooldown
        const userKey = (data.uniqueId || data.nickname || '').toLowerCase().trim();
        const cdSec = typeof musicSettings.cooldownSeconds === 'number' ? musicSettings.cooldownSeconds : 60;
        if (!isHost && cdSec > 0 && userKey) {
          const lastTime = musicUserCooldowns[userKey] || 0;
          const elapsedSec = (Date.now() - lastTime) / 1000;
          if (lastTime > 0 && elapsedSec < cdSec) {
            const remSec = Math.ceil(cdSec - elapsedSec);
            console.log(`[Music] Blocked !play from ${data.uniqueId}: on cooldown (${remSec}s left)`);
            showMusicCooldownWarningNotif(data.nickname || data.uniqueId, remSec);
            return;
          }
        }

        // Check User Limit
        if (!isHost && musicSettings.maxUser > 0) {
          const reqName = data.nickname || data.uniqueId;
          const userReqs = musicQueue.filter(m => m.requesterName === reqName).length;
          if (userReqs >= musicSettings.maxUser) {
            console.log(`[Music] Blocked !play from ${reqName}: queue limit reached`);
            showMusicUserLimitWarningNotif(reqName, musicSettings.maxUser);
            return;
          }
        }

        // Check Global Limit
        if (!isHost && musicSettings.maxGlobal > 0 && musicQueue.length >= musicSettings.maxGlobal) {
          console.log(`[Music] Blocked !play: Global queue full`);
          showMusicGlobalFullWarningNotif(data.nickname || data.uniqueId, musicSettings.maxGlobal);
          return;
        }

        const query = data.comment.substring(6).trim();
        if (query && localSocket) {
          localSocket.emit('chat-music-request', {
            query: query,
            requesterName: data.nickname || data.uniqueId,
            requesterImg: data.profilePictureUrl,
            isFollower: isFollower
          });
        }
      }
      return;
    }

    readTTS(data.nickname, data.comment, data.followRole, data.isFollower);
    handleChatGuess(data);
  });

  socket.on('member', (data) => {
    if (data && typeof data === 'object') normalizeIncomingUserAvatar(data);
    const username = data.nickname || data.uniqueId;
    if (username) recordActivity(username, data.profilePictureUrl, data.uniqueId);
    if (typeof handleAutoGuessOnJoin === 'function') handleAutoGuessOnJoin(data);
  });

  let socialAlertTimeout = null;
  let socialAlertExitTimer = null;
  function showSocialAlert(userData, actionType) {
    if (typeof isOcrSafeMode !== 'undefined' && isOcrSafeMode) return;
    const container = document.getElementById('socialAlertContainer');
    const avatar = document.getElementById('socialAlertAvatar');
    const nameEl = document.getElementById('socialAlertName');
    const actionEl = document.getElementById('socialAlertAction');
    const tagEl = document.getElementById('socialAlertActionTag');
    const badgeIconEl = document.getElementById('socialAlertBadgeIcon');
    const giftWrap = document.getElementById('socialAlertGiftWrap');
    const giftImg = document.getElementById('socialAlertGiftImg');
    const giftCount = document.getElementById('socialAlertGiftCount');
    const lifeFill = document.getElementById('socialAlertLifeFill');

    if (!container || !userData) return;

    applyAvatarToImg(avatar, userData);
    const rawNick = userData.nickname || userData.uniqueId || 'Penonton';
    const cleanNick = rawNick.replace(/^@+/, '').trim() || 'Penonton';
    if (nameEl) nameEl.textContent = cleanNick;

    // Option 1 Soft Floating Pill: hide explicit OCR tag pill (GIFT/FOLLOW/SHARE) for clean calm look
    if (tagEl) tagEl.style.display = 'none';
    if (giftWrap) giftWrap.style.display = 'none';
    if (giftImg) giftImg.style.display = 'none';
    if (giftCount) giftCount.style.display = 'none';

    container.classList.remove('alert-type-follow', 'alert-type-share', 'alert-type-gift', 'show', 'is-exit');
    container.classList.add(`alert-type-${actionType}`);

    if (actionType === 'share') {
      if (badgeIconEl) {
        badgeIconEl.className = 'social-alert-badge-icon badge-share';
        badgeIconEl.innerHTML = '<i class="fa-solid fa-heart"></i>';
      }
      if (actionEl) actionEl.textContent = 'Terima kasih sudah berbagi!';
    } else if (actionType === 'follow') {
      if (badgeIconEl) {
        badgeIconEl.className = 'social-alert-badge-icon badge-follow';
        badgeIconEl.innerHTML = '<i class="fa-solid fa-user-plus"></i>';
      }
      if (actionEl) actionEl.textContent = 'Selamat bergabung di arena!';
      playSocialAlertAudio(socialAudioSettings.followSound);
    } else if (actionType === 'gift') {
      const rep = Number(userData.repeatCount) || 1;
      if (badgeIconEl) {
        badgeIconEl.className = 'social-alert-badge-icon badge-gift';
        badgeIconEl.innerHTML = rep >= 3 ? '<i class="fa-solid fa-star"></i>' : '<i class="fa-solid fa-heart"></i>';
      }
      if (actionEl) actionEl.textContent = rep >= 3 ? 'Dukungan luar biasa!' : 'Terima kasih dukungannya!';

      if (giftCount && rep > 1) {
        giftCount.textContent = `×${rep}`;
        giftCount.style.display = 'inline-flex';
        if (giftWrap) giftWrap.style.display = 'flex';
      }

      const rawGiftName = userData.giftName ? userData.giftName.trim().toLowerCase() : '';
      const customMatch = (socialAudioSettings.customGifts || []).find(item => item.giftName === rawGiftName);
      const giftSoundUrl = customMatch ? customMatch.soundUrl : socialAudioSettings.defaultGiftSound;
      playSocialAlertAudio(giftSoundUrl);
    }

    // Restart lifetime drain bar & smooth slide-in cleanly on consecutive alerts
    if (lifeFill) {
      lifeFill.style.animation = 'none';
      void lifeFill.offsetWidth;
      lifeFill.style.animation = '';
    }
    void container.offsetWidth;
    container.classList.add('show');

    if (socialAlertTimeout) clearTimeout(socialAlertTimeout);
    if (socialAlertExitTimer) clearTimeout(socialAlertExitTimer);
    socialAlertTimeout = setTimeout(() => {
      container.classList.remove('show');
      container.classList.add('is-exit');
      socialAlertExitTimer = setTimeout(() => {
        container.classList.remove('is-exit');
      }, 320);
    }, 3800);
  }

  // Animasi Floating Gift & Sparkle Particles di Layar
  // Gerak dipisah 3 lapis agar natural: item = naik (1 kurva kontinu),
  // sway = ayunan sinus kiri-kanan, content = pop-in. Tidak ada keyframe
  // berlapis yang membuat gerak "berhenti-jalan" di tiap titik.
  const FLOATING_GIFT_MAX = 8;
  let isFloatingGiftEnabled = localStorage.getItem('wordle_floatingGiftEnabled') !== 'false';
  let floatingGiftStyle = localStorage.getItem('wordle_floatingGiftStyle') || 'float';
  let floatingGiftLayout = localStorage.getItem('wordle_floatingGiftLayout') || 'avatar'; // 'avatar' | 'gift' | 'duo'

  function syncFloatingGiftControlsUI() {
    const tog = document.getElementById('floatingGiftToggle');
    if (tog) tog.checked = isFloatingGiftEnabled;
    const sel = document.getElementById('giftAnimStyleSelect');
    if (sel) sel.value = floatingGiftStyle;
    const lSel = document.getElementById('giftFocusLayoutSelect');
    if (lSel) lSel.value = floatingGiftLayout;
    const row = document.getElementById('giftAnimStyleControlRow');
    if (row) row.style.opacity = isFloatingGiftEnabled ? '1' : '0.5';
  }

  window.changeFloatingGiftLayout = function(layoutVal) {
    const valid = ['avatar', 'gift', 'duo'];
    floatingGiftLayout = valid.includes(layoutVal) ? layoutVal : 'avatar';
    try { localStorage.setItem('wordle_floatingGiftLayout', floatingGiftLayout); } catch (e) {}
    syncFloatingGiftControlsUI();
    const layoutNames = {
      avatar: 'Foto Profil Besar (Avatar Spotlight)',
      gift: 'Gambar Gift Besar',
      duo: 'Duo Seimbang (Avatar & Gift Sejajar)'
    };
    showToast('Tata Letak Gift: ' + (layoutNames[floatingGiftLayout] || floatingGiftLayout), 1800);
  };
  setTimeout(syncFloatingGiftControlsUI, 50);
  document.addEventListener('DOMContentLoaded', syncFloatingGiftControlsUI);

  window.toggleFloatingGift = function(checked) {
    isFloatingGiftEnabled = !!checked;
    try { localStorage.setItem('wordle_floatingGiftEnabled', isFloatingGiftEnabled); } catch(e) {}
    syncFloatingGiftControlsUI();
    if (!isFloatingGiftEnabled) {
      const container = document.getElementById('floatingGiftContainer');
      if (container) container.innerHTML = '';
    }
    showToast(isFloatingGiftEnabled ? 'Animasi Gambar Gift: AKTIF' : 'Animasi Gambar Gift: NONAKTIF', 1800);
  };

  window.changeFloatingGiftStyle = function(styleVal) {
    floatingGiftStyle = styleVal || 'float';
    try { localStorage.setItem('wordle_floatingGiftStyle', floatingGiftStyle); } catch(e) {}
    syncFloatingGiftControlsUI();
    const styleNames = {
      float: 'Melayang Naik',
      fountain: 'Air Mancur / Parabola',
      pop: 'Pop-Up Spotlight',
      meteor: 'Meluncur Diagonal',
      stamp: 'Cap / Stempel Keras',
      rain: 'Hujan dari Atas',
      random: 'Acak Semua Gaya'
    };
    showToast('Gaya Animasi Gift: ' + (styleNames[floatingGiftStyle] || floatingGiftStyle), 1800);
  };

  window.previewFloatingGiftStyle = function(e) {
    if (e) e.stopPropagation();
    const hostAv = (typeof getHostAvatar === 'function') ? getHostAvatar() : DEFAULT_VIEWER_AVATAR;
    spawnFloatingGift({
      nickname: 'Host',
      uniqueId: 'host',
      profilePictureUrl: hostAv,
      giftName: 'Gift Test',
      repeatCount: 5
    }, true);
  };

  const _decodedGiftImgs = new Set();
  function preloadGiftImage(url) {
    if (!url || _decodedGiftImgs.has(url)) return Promise.resolve();
    return new Promise((resolve) => {
      const img = new Image();
      let done = false;
      const finish = () => { if (!done) { done = true; _decodedGiftImgs.add(url); resolve(); } };
      img.onload = finish;
      img.onerror = finish;
      img.src = url;
      if (img.decode) img.decode().then(finish, finish);
      setTimeout(finish, 300);
    });
  }

  function spawnFloatingGift(userData, forcePreview = false) {
    if (!isFloatingGiftEnabled && !forcePreview) return;
    const container = document.getElementById('floatingGiftContainer');
    if (!container || !userData) return;

    const repeatCount = userData.repeatCount || 1;
    let spawnCount = repeatCount >= 10 ? 3 : (repeatCount >= 3 ? 2 : 1);
    if (isLowPowerMode) spawnCount = 1;
    const avatarSrc = resolveViewerAvatar(userData);
    const rawName = userData.nickname || userData.uniqueId || 'Seseorang';
    const cleanNick = rawName.replace(/^@+/, '').trim() || 'Seseorang';
    const allStyles = ['float', 'stamp', 'fountain', 'pop', 'meteor', 'rain'];

    preloadGiftImage(userData.giftPictureUrl).then(() => {
      for (let i = 0; i < spawnCount; i++) {
        setTimeout(() => {
          while (container.children.length >= FLOATING_GIFT_MAX) {
            container.firstElementChild.remove();
          }

          const resolvedStyle = (floatingGiftStyle === 'random')
            ? allStyles[Math.floor(Math.random() * allStyles.length)]
            : (allStyles.includes(floatingGiftStyle) ? floatingGiftStyle : 'float');

          const item = document.createElement('div');
          item.className = 'floating-gift-item style-' + resolvedStyle;

          if (resolvedStyle === 'fountain') {
            const centerLeft = Math.floor(42 + Math.random() * 16);
            const dir = (i % 2 === 0 ? 1 : -1) * (Math.random() < 0.3 ? -1 : 1);
            const arcX = dir * Math.floor(75 + Math.random() * 115);
            const arcRot = dir * Math.floor(10 + Math.random() * 12);
            item.style.left = `${centerLeft}%`;
            item.style.setProperty('--arc-x', `${arcX}px`);
            item.style.setProperty('--arc-rot', `${arcRot}deg`);
            item.style.setProperty('--rise-dur', `${(3.2 + Math.random() * 0.5).toFixed(2)}s`);
          } else if (resolvedStyle === 'pop') {
            const popLeft = Math.floor(22 + Math.random() * 56);
            const popTop = Math.floor(26 + Math.random() * 34);
            item.style.left = `${popLeft}%`;
            item.style.setProperty('--pop-top', `${popTop}%`);
            item.style.setProperty('--rise-dur', `${(3.0 + Math.random() * 0.4).toFixed(2)}s`);
          } else if (resolvedStyle === 'meteor') {
            const goRight = Math.random() >= 0.5;
            const startLeft = goRight ? Math.floor(12 + Math.random() * 24) : Math.floor(64 + Math.random() * 24);
            const dx = (goRight ? 1 : -1) * Math.floor(170 + Math.random() * 110);
            const rot = (goRight ? 1 : -1) * Math.floor(8 + Math.random() * 8);
            item.style.left = `${startLeft}%`;
            item.style.setProperty('--meteor-dx', `${dx}px`);
            item.style.setProperty('--meteor-rot', `${rot}deg`);
            item.style.setProperty('--rise-dur', `${(3.3 + Math.random() * 0.6).toFixed(2)}s`);
          } else if (resolvedStyle === 'stamp') {
            const stampLeft = Math.floor(22 + Math.random() * 56);
            const stampTop = Math.floor(24 + Math.random() * 38);
            const stampDir = (Math.random() >= 0.5 ? 1 : -1);
            const stampRot = stampDir * Math.floor(5 + Math.random() * 9);
            item.style.left = `${stampLeft}%`;
            item.style.setProperty('--stamp-top', `${stampTop}%`);
            item.style.setProperty('--stamp-rot', `${stampRot}deg`);
            item.style.setProperty('--rise-dur', `${(2.7 + Math.random() * 0.4).toFixed(2)}s`);

            const ring = document.createElement('div');
            ring.className = 'floating-stamp-ring';
            item.appendChild(ring);
          } else if (resolvedStyle === 'rain') {
            const rainLeft = Math.floor(12 + Math.random() * 76);
            item.style.left = `${rainLeft}%`;
            item.style.setProperty('--rise-dur', `${(4.1 + Math.random() * 0.7).toFixed(2)}s`);
          } else {
            const randomLeft = Math.floor(12 + Math.random() * 76);
            item.style.left = `${randomLeft}%`;
            item.style.setProperty('--rise-dur', `${(4.2 + Math.random() * 0.8).toFixed(2)}s`);
          }

          const sway = document.createElement('div');
          sway.className = 'floating-gift-sway';
          const swayDur = 1.6 + Math.random() * 0.6;
          sway.style.setProperty('--sway-x', `${(8 + Math.random() * 10).toFixed(1)}px`);
          sway.style.setProperty('--sway-rot', `${(2 + Math.random() * 3).toFixed(1)}deg`);
          sway.style.setProperty('--sway-dur', `${swayDur.toFixed(2)}s`);
          sway.style.animationDelay = `-${(Math.random() * swayDur).toFixed(2)}s`;

          const content = document.createElement('div');
          content.className = 'floating-gift-content layout-' + floatingGiftLayout;

          const createGiftNode = (fallbackFontSize = '38px') => {
            if (userData.giftPictureUrl) {
              const giftImg = document.createElement('img');
              giftImg.className = 'floating-gift-img';
              giftImg.src = userData.giftPictureUrl;
              giftImg.alt = userData.giftName || 'Gift';
              giftImg.onerror = function() { this.style.display = 'none'; };
              return giftImg;
            }
            const giftIcon = document.createElement('div');
            giftIcon.className = 'floating-gift-img';
            giftIcon.style.display = 'flex';
            giftIcon.style.alignItems = 'center';
            giftIcon.style.justifyContent = 'center';
            giftIcon.style.fontSize = fallbackFontSize;
            giftIcon.style.color = '#ffd700';
            giftIcon.innerHTML = '<i class="fa-solid fa-gift"></i>';
            return giftIcon;
          };

          const senderPill = document.createElement('div');
          senderPill.className = 'floating-gift-sender-pill';

          const senderName = document.createElement('span');
          senderName.className = 'floating-gift-name';
          senderName.textContent = cleanNick;

          if (floatingGiftLayout === 'avatar') {
            // Opsi 1: Foto Profil Besar (68px) + Badge Gift di sudut kanan bawah (36px)
            const heroWrap = document.createElement('div');
            heroWrap.className = 'floating-avatar-hero-wrap';

            const heroAvatar = document.createElement('img');
            heroAvatar.className = 'floating-avatar-hero';
            applyAvatarToImg(heroAvatar, userData, cleanNick);
            heroWrap.appendChild(heroAvatar);

            const cornerBadge = document.createElement('div');
            cornerBadge.className = 'floating-gift-corner-badge';
            cornerBadge.appendChild(createGiftNode('20px'));
            heroWrap.appendChild(cornerBadge);

            if (repeatCount > 1) {
              const combo = document.createElement('span');
              combo.className = 'floating-gift-combo';
              combo.textContent = `x${repeatCount}`;
              heroWrap.appendChild(combo);
            }

            content.appendChild(heroWrap);
            senderPill.appendChild(senderName);
            content.appendChild(senderPill);
          } else if (floatingGiftLayout === 'duo') {
            // Opsi 3: Duo Seimbang (Avatar 56px & Gift 54px berdampingan)
            const duoRow = document.createElement('div');
            duoRow.className = 'floating-duo-row';

            const duoAvatar = document.createElement('img');
            duoAvatar.className = 'floating-avatar-duo';
            applyAvatarToImg(duoAvatar, userData, cleanNick);
            duoRow.appendChild(duoAvatar);
            duoRow.appendChild(createGiftNode('32px'));

            if (repeatCount > 1) {
              const combo = document.createElement('span');
              combo.className = 'floating-gift-combo';
              combo.textContent = `x${repeatCount}`;
              duoRow.appendChild(combo);
            }

            content.appendChild(duoRow);
            senderPill.appendChild(senderName);
            content.appendChild(senderPill);
          } else {
            // Opsi 2: Gambar Gift Besar (72px) + Avatar Kecil (24px) di pita nama
            content.appendChild(createGiftNode('38px'));
            if (repeatCount > 1) {
              const combo = document.createElement('span');
              combo.className = 'floating-gift-combo';
              combo.textContent = `x${repeatCount}`;
              content.appendChild(combo);
            }
            const senderAvatar = document.createElement('img');
            senderAvatar.className = 'floating-gift-avatar';
            applyAvatarToImg(senderAvatar, userData, cleanNick);
            senderPill.appendChild(senderAvatar);
            senderPill.appendChild(senderName);
            content.appendChild(senderPill);
          }

          sway.appendChild(content);
          item.appendChild(sway);

          const sparkleColors = ['#ffd54f', '#fe2c55', '#25f4ee', '#ffffff', '#f59e0b'];
          const sparkleCount = isLowPowerMode ? 0 : 6;
          for (let s = 0; s < sparkleCount; s++) {
            const sparkle = document.createElement('div');
            sparkle.className = 'floating-sparkle';
            const size = Math.floor(Math.random() * 5 + 5);
            sparkle.style.width = `${size}px`;
            sparkle.style.height = `${size}px`;
            sparkle.style.backgroundColor = sparkleColors[Math.floor(Math.random() * sparkleColors.length)];

            const angle = (Math.PI * 2 / sparkleCount) * s + (Math.random() * 0.4);
            const dist = Math.random() * 40 + 40;
            const tx = Math.cos(angle) * dist;
            const ty = Math.sin(angle) * dist - 20;

            sparkle.style.setProperty('--tx', `${tx.toFixed(1)}px`);
            sparkle.style.setProperty('--ty', `${ty.toFixed(1)}px`);
            sparkle.style.setProperty('--duration', `${(0.9 + Math.random() * 0.5).toFixed(2)}s`);
            sparkle.addEventListener('animationend', () => sparkle.remove(), { once: true });
            item.appendChild(sparkle);
          }

          const cleanup = () => { if (item.parentNode) item.remove(); };
          const mainAnims = ['floatingGiftRise', 'floatingGiftStamp', 'floatingGiftFountain', 'floatingGiftPopSpotlight', 'floatingGiftMeteor', 'floatingGiftRain'];
          item.addEventListener('animationend', (e) => {
            if (e.target === item && mainAnims.includes(e.animationName)) cleanup();
          });
          setTimeout(cleanup, 5600);

          container.appendChild(item);
        }, i * 320);
      }
    });
  }
  window.spawnFloatingGift = spawnFloatingGift;

  socket.on('share', (data) => {
    if (data && typeof data === 'object') normalizeIncomingUserAvatar(data);
    showSocialAlert(data, 'share');
    const username = data.nickname || data.uniqueId;
    if (username) {
      recordActivity(username, data.profilePictureUrl, data.uniqueId);
      const prevTopShare = getTop3(playerShares)[0];
      playerShares[username] = (playerShares[username] || 0) + 1;
      queueStorageSave('pts_share_' + username, playerShares[username]);
      const newTopShare = getTop3(playerShares);
      const isOvertakeShare = Boolean(prevTopShare && prevTopShare.username !== username && newTopShare[0] && newTopShare[0].username === username);
      if (newTopShare.some(u => u.username === username)) {
        triggerSupporterLiveEffect('share', username, isOvertakeShare ? 'KUDETA #1!' : '+1 Share!', isOvertakeShare, false);
      }
    }
  });

  socket.on('follow', (data) => {
    if (data && typeof data === 'object') normalizeIncomingUserAvatar(data);
    if (data.uniqueId) knownFollowers.add(data.uniqueId.toLowerCase());
    if (data.nickname) knownFollowers.add(data.nickname.toLowerCase());
    if (data.userId) knownFollowers.add(data.userId.toString());
    showSocialAlert(data, 'follow');
    const username = data.nickname || data.uniqueId;
    if (username) recordActivity(username, data.profilePictureUrl, data.uniqueId);
  });

  const lastGiftAlerts = {};
  socket.on('gift', (data) => {
    if (data && typeof data === 'object') normalizeIncomingUserAvatar(data);
    const comboKey = data.groupId ? data.groupId : (data.uniqueId + '_' + data.giftId);
    let shouldAlert = false;

    if (data.giftType === 1) {
      if (isPlayEveryGiftSound) {
        // If play every sound is enabled, alert if we haven't alerted this count yet
        if (lastGiftAlerts[comboKey] !== data.repeatCount) {
          shouldAlert = true;
          lastGiftAlerts[comboKey] = data.repeatCount;
        }
      } else {
        // If disabled, only alert on the final end event
        if (data.repeatEnd) {
          shouldAlert = true;
        }
      }
    } else {
      // Non-repeatable gifts always alert
      shouldAlert = true;
    }

    if (shouldAlert) {
      showSocialAlert(data, 'gift');
      spawnFloatingGift(data);
      if (typeof window.pulseAmbientBg === 'function') window.pulseAmbientBg('green');
      if (typeof triggerGiftPeekClue === 'function') {
        const gName = data.giftName || (data.giftDetails && data.giftDetails.giftName) || '';
        triggerGiftPeekClue(data.nickname || data.uniqueId, gName);
      }
    }

    const username = data.nickname || data.uniqueId;
    if (username) {
      recordActivity(username, data.profilePictureUrl);
      
      // Points should ONLY be added on the final event to avoid double/inflated counting!
      if (data.giftType === 1 && !data.repeatEnd) return;

      const coins = data.totalDiamonds || ((data.diamondCount || 0) * (data.repeatCount || 1));
      if (coins > 0) {
        if (typeof window.wcAqHandleGiftEvent === 'function') {
          window.wcAqHandleGiftEvent(data, coins);
        }
        const prevTopGift = getTop3(playerGifts)[0];
        playerGifts[username] = (playerGifts[username] || 0) + coins;
        queueStorageSave('pts_gift_' + username, playerGifts[username]);
        const newTopGift = getTop3(playerGifts);
        const isOvertakeGift = Boolean(prevTopGift && prevTopGift.username !== username && newTopGift[0] && newTopGift[0].username === username);
        if (newTopGift.some(u => u.username === username)) {
          triggerSupporterLiveEffect('gift', username, isOvertakeGift ? 'TERATAS #1!' : `+${formatShortNumber(coins)} Dukungan!`, isOvertakeGift, false);
        }
      }
      
      // Cleanup tracking to prevent memory leak
      if (data.giftType === 1 && data.repeatEnd) {
        setTimeout(() => { delete lastGiftAlerts[comboKey]; }, 5000);
      }
    }
  });

  socket.on('like', (data) => {
    if (data && typeof data === 'object') normalizeIncomingUserAvatar(data);
    const addedLikes = (typeof data.likeCount === 'number') ? data.likeCount : 1;
    if (addedLikes > 0 && typeof window.wcAqHandleLikeEvent === 'function') {
      window.wcAqHandleLikeEvent(data, addedLikes);
    }
    const username = data.nickname || data.uniqueId;
    if (username) {
      recordActivity(username, data.profilePictureUrl, data.uniqueId);
      const prevTopLike = getTop3(playerLikes)[0];
      playerLikes[username] = (playerLikes[username] || 0) + addedLikes;
      queueStorageSave('pts_like_' + username, playerLikes[username]);
      supporterLikeSurgeBuffer[username] = (supporterLikeSurgeBuffer[username] || 0) + addedLikes;
      const newTopLike = getTop3(playerLikes);
      const isOvertakeLike = Boolean(prevTopLike && prevTopLike.username !== username && newTopLike[0] && newTopLike[0].username === username);
      const nowMs = Date.now();
      if (isOvertakeLike || (nowMs - lastSupporterLikeSurgeTime > 2600 && newTopLike.some(u => u.username === username))) {
        const buffered = supporterLikeSurgeBuffer[username] || addedLikes;
        supporterLikeSurgeBuffer[username] = 0;
        lastSupporterLikeSurgeTime = nowMs;
        triggerSupporterLiveEffect('like', username, isOvertakeLike ? 'KUDETA #1!' : `+${formatShortNumber(buffered)} Likes!`, isOvertakeLike, false);
      }
    }
    
    // Spawn throttled heart animation + counter for visual feedback
    spawnHeartFlurry(Math.min(addedLikes, 3));
    updateLikeCounter(data, addedLikes);
    if (typeof window.pulseAmbientBg === 'function') window.pulseAmbientBg('tap');
    
    // Like-restart logic only when waiting
    if (isLikeRestartEnabled && isWaitingForLikes) {
      currentLikes += addedLikes;
      updateLikeProgressBar();
      
      if (currentLikes >= likeRestartThreshold) {
        if (window.playHostAudio) playHostAudio('interaction');
        executeRestartTransition();
      }
    }
  });

}
