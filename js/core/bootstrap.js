// Toast System (Smooth Fade In / Fade Out + Anti-Flooding Protection)
let lastToastMsg = '';
let lastToastTime = 0;

function showToast(message, duration = 2800) {
  if (!message) return;
  const cleanMessage = String(message).replace(/^[\p{Extended_Pictographic}\p{Emoji_Presentation}\u2600-\u27BF\uFE0F\u200D]+\s*/u, '');
  const now = Date.now();
  
  // 1. Anti-spam: Cegah pesan yang persis sama muncul bertubi-tubi dalam waktu 1.5 detik
  if (cleanMessage === lastToastMsg && (now - lastToastTime < 1500)) {
    return;
  }
  lastToastMsg = cleanMessage;
  lastToastTime = now;

  // 2. Anti-flooding: Batasi maksimal 2 toast sekaligus di layar
  if (typeof toastContainer !== 'undefined' && toastContainer) {
    const activeToasts = toastContainer.querySelectorAll('.toast');
    if (activeToasts.length >= 2) {
      activeToasts[0].remove();
    }
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = cleanMessage;
  if (typeof toastContainer !== 'undefined' && toastContainer) {
    toastContainer.appendChild(toast);
  } else {
    document.body.appendChild(toast);
  }
  
  // Smooth fade-in
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });
  
  // Smooth fade-out
  setTimeout(() => {
    toast.classList.remove('show');
    toast.classList.add('hide');
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 360);
  }, duration);
}

// Enter key support for login
document.getElementById('usernameInput').addEventListener('keypress', function (e) {
  if (e.key === 'Enter') connectToLive();
});

// Set initial background
bgLayer.className = `bg-layer ${currentBg}`;

// Session restore is handled by autoReconnect() via DOMContentLoaded

// Fullscreen / Immersive Mode Support
document.addEventListener('click', () => {
  if (!isAutoFullscreen) return;
  const docElm = document.documentElement;
  if (!document.fullscreenElement && !document.webkitFullscreenElement) {
    if (docElm.requestFullscreen) {
      docElm.requestFullscreen().catch(err => console.log(err));
    } else if (docElm.webkitRequestFullscreen) { /* Safari */
      docElm.webkitRequestFullscreen().catch(err => console.log(err));
    }
  }
});

// Host Guess Logic
const hostGuessBtn = document.getElementById('hostGuessBtn');
const hostGuessInput = document.getElementById('hostGuessInput');
const hostGuessInputContainer = document.getElementById('hostGuessInputContainer');

if (hostGuessBtn && hostGuessInput && hostGuessInputContainer) {
  const submitHostGuess = () => {
    const guess = hostGuessInput.value.trim().toUpperCase();
    if (guess === '/TESTPEAK' || guess === 'TESTPEAK') {
      if (wordPyramidSolvedSteps.length <= 1) {
        wordPyramidSolvedSteps = [
          { level: 2, word: 'AN', userName: 'KATA AWAL', userAvatar: DEFAULT_VIEWER_AVATAR, addedChar: null, points: 0, isBase: true },
          { level: 3, word: 'INA', userName: 'Budi Santoso', userAvatar: DEFAULT_HOST_AVATAR, addedChar: 'I', points: 3, isBase: false },
          { level: 4, word: 'KINA', userName: 'Siti Rahma', userAvatar: DEFAULT_HOST_AVATAR, addedChar: 'K', points: 5, isBase: false },
          { level: 5, word: 'TIKNA', userName: 'Rian Pratama', userAvatar: DEFAULT_HOST_AVATAR, addedChar: 'T', points: 7, isBase: false },
          { level: 6, word: 'CANTIK', userName: 'Dedi Kurnia', userAvatar: DEFAULT_HOST_AVATAR, addedChar: 'C', points: 10, isBase: false },
          { level: 7, word: 'CANTRIK', userName: 'Agus Pemenang', userAvatar: DEFAULT_HOST_AVATAR, addedChar: 'R', points: 25, isBase: false }
        ];
        wordPyramidCurrentLevel = 7;
        wordPyramidIsGameOver = true;
      }
      if (typeof showWordPyramidPeakOverlay === 'function') {
        showWordPyramidPeakOverlay('CANTRIK', 7, { nickname: 'Agus Pemenang', userId: 'user_agus' }, 25);
      }
      hostGuessInput.value = '';
      return;
    }
    if (guess === '/TESTSHOWCASE' || guess === 'TESTSHOWCASE') {
      if (wordPyramidSolvedSteps.length <= 1) {
        wordPyramidSolvedSteps = [
          { level: 2, word: 'AN', userName: 'KATA AWAL', userAvatar: DEFAULT_VIEWER_AVATAR, addedChar: null, points: 0, isBase: true },
          { level: 3, word: 'INA', userName: 'Budi Santoso', userAvatar: DEFAULT_HOST_AVATAR, addedChar: 'I', points: 3, isBase: false },
          { level: 4, word: 'KINA', userName: 'Siti Rahma', userAvatar: DEFAULT_HOST_AVATAR, addedChar: 'K', points: 5, isBase: false },
          { level: 5, word: 'TIKNA', userName: 'Rian Pratama', userAvatar: DEFAULT_HOST_AVATAR, addedChar: 'T', points: 7, isBase: false },
          { level: 6, word: 'CANTIK', userName: 'Dedi Kurnia', userAvatar: DEFAULT_HOST_AVATAR, addedChar: 'C', points: 10, isBase: false },
          { level: 7, word: 'CANTRIK', userName: 'Agus Pemenang', userAvatar: DEFAULT_HOST_AVATAR, addedChar: 'R', points: 25, isBase: false }
        ];
        wordPyramidCurrentLevel = 7;
        wordPyramidIsGameOver = true;
      }
      if (typeof launchWordPyramidVictoryShowcase === 'function') {
        launchWordPyramidVictoryShowcase();
      }
      hostGuessInput.value = '';
      return;
    }
    if (guess) {
      handleChatGuess({
        comment: guess,
        uniqueId: 'host_offline',
        nickname: 'Host',
        profilePictureUrl: getHostAvatar()
      });
      hostGuessInput.value = '';
    }
  };

  hostGuessBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    hostGuessInputContainer.classList.toggle('open');
    if (hostGuessInputContainer.classList.contains('open')) {
      hostGuessInput.focus();
    } else {
      submitHostGuess();
    }
  });

  hostGuessInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      submitHostGuess();
      hostGuessInputContainer.classList.remove('open');
      hostGuessInput.blur();
    }
  });
  
  hostGuessInputContainer.addEventListener('click', (e) => e.stopPropagation());
  hostGuessInput.addEventListener('click', (e) => e.stopPropagation());
}

// Global keydown for PC host typing
document.addEventListener('keydown', (e) => {
  // Ignore if user is already typing in an input
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  
  // Only intercept letter keys (A-Z)
  if (e.key.length === 1 && e.key.match(/[a-zA-Z]/)) {
    if (hostGuessInputContainer && hostGuessInput) {
      if (!hostGuessInputContainer.classList.contains('open')) {
        hostGuessInputContainer.classList.add('open');
      }
      hostGuessInput.focus();
      hostGuessInput.value += e.key;
      e.preventDefault();
    }
  }
});

// Host Music Control Logic
const hostMusicBtn = document.getElementById('hostMusicBtn');
const hostSkipBtn = document.getElementById('hostSkipBtn');
const hostMusicInputContainer = document.getElementById('hostMusicInputContainer');
const hostMusicInput = document.getElementById('hostMusicInput');

if (hostMusicBtn) {
  hostMusicBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // prevent fullscreen trigger
    // Unlock audio context on music button tap (mobile user gesture)
    try {
      if (ytPlayer && ytPlayer.unMute) {
        ytPlayer.unMute();
        ytPlayer.setVolume(musicSettings.volume);
        ytPlayAttempts = 0;
      }
    } catch(eu) {}
    hostMusicInputContainer.classList.toggle('open');
    if (hostMusicInputContainer.classList.contains('open')) {
      hostMusicInput.focus();
    }
  });

  if (hostSkipBtn) {
    hostSkipBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isMusicPlaying) {
        playNextMusic();
      }
    });
  }

  hostMusicInputContainer.addEventListener('click', (e) => e.stopPropagation());

  hostMusicInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const query = hostMusicInput.value.trim();
      if (query && localSocket) {
        // Pre-warm YouTube player within user gesture context (mobile requires this)
        if (ytPlayer && ytPlayer.unMute) {
          try {
            if (!isMusicPlaying) {
              ytPlayer.unMute();
              ytPlayer.setVolume(musicSettings.volume);
              ytPlayAttempts = 0;
              console.log('[Music] YouTube player pre-warmed via user gesture');
            }
          } catch(ew) {}
        }
        localSocket.emit('host-music-request', query.replace('!play ', ''));
        hostMusicInput.value = '';
        hostMusicInputContainer.classList.remove('open');
      }
    }
  });
}
