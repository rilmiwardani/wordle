// YouTube Iframe API setup with Universal Auto-Recovery & Tauri Origin Compatibility
let ytPlayerReady = false;
let ytInitStarted = false;

function initYouTubePlayer() {
  if (ytInitStarted || ytPlayerReady) return;
  const container = document.getElementById('ytPlayerContainer');
  if (!container) return;
  if (!window.YT || !window.YT.Player) return;

  ytInitStarted = true;

  // Safe Origin for both Web Browser and Tauri Desktop (prevents YouTube Error 150)
  let safeOrigin = window.location.origin;
  if (!safeOrigin || safeOrigin.startsWith('tauri://') || safeOrigin.startsWith('file://') || safeOrigin.includes('tauri.localhost')) {
    safeOrigin = 'http://localhost:3500';
  }

  console.log('[Music] Initializing YouTube Player with origin:', safeOrigin);

  try {
    ytPlayer = new YT.Player('ytPlayerContainer', {
      height: '200',
      width: '200',
      videoId: '',
      playerVars: {
        'autoplay': 1,
        'controls': 0,
        'playsinline': 1,
        'enablejsapi': 1,
        'origin': safeOrigin,
        'widget_referrer': safeOrigin
      },
      events: {
        'onReady': onPlayerReady,
        'onStateChange': onPlayerStateChange,
        'onError': onPlayerError
      }
    });
  } catch(e) {
    console.error('[Music] Failed to initialize YT.Player:', e);
    ytInitStarted = false;
  }
}

window.onYouTubeIframeAPIReady = function() {
  initYouTubePlayer();
};

// Auto-check if YouTube API was already loaded from cache before app.js executed
if (window.YT && window.YT.Player) {
  initYouTubePlayer();
} else {
  const checkYTInterval = setInterval(() => {
    if (window.YT && window.YT.Player) {
      clearInterval(checkYTInterval);
      initYouTubePlayer();
    }
  }, 200);
  setTimeout(() => clearInterval(checkYTInterval), 10000);
}

function onPlayerReady(event) {
  console.log('[Music] YouTube Player is READY');
  ytPlayerReady = true;
  event.target.unMute();
  event.target.setVolume(musicSettings.volume);

  // If there is already music queued or pending, start playing immediately
  if (isMusicPlaying && activeMusic && event.target.loadVideoById) {
    event.target.loadVideoById(activeMusic.videoId);
  } else if (!isMusicPlaying && musicQueue.length > 0) {
    playNextMusic();
  }
}

let ytPlayAttempts = 0;
let musicProgressInterval = null;

function formatMusicTime(seconds) {
  if (!seconds || isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function updateMusicQueueUI() {
  const nextContainer = document.getElementById('musicNextSong');
  const nextName = document.getElementById('musicNextSongName');
  if (musicQueue.length > 0) {
    if (nextContainer && nextName) {
      nextName.textContent = musicQueue[0].title;
      nextContainer.style.display = 'block';
    }
  } else {
    if (nextContainer) nextContainer.style.display = 'none';
  }

  // Render Playlist Tracklist (Spotify Minimalist Style)
  const queueContainer = document.getElementById('musicQueueContainer');
  const activeSlot = document.getElementById('musicActiveSlot');
  const queueItems = document.getElementById('musicQueueItems');
  const queueCount = document.getElementById('musicQueueCount');

  if (queueContainer && queueItems) {
    const style = musicSettings.playerStyle || 'vinyl';
    if (style === 'playlist') {
      queueContainer.style.display = 'flex';
      
      // Apply CSS variables for scale & visible rows
      const widget = document.getElementById('musicWidget');
      if (widget) {
        widget.style.setProperty('--playlist-visible-rows', musicSettings.playlistVisibleRows || 4);
        widget.style.setProperty('--playlist-scale', musicSettings.playlistScale || 100);
      }

      const totalSongs = (activeMusic ? 1 : 0) + musicQueue.length;
      if (queueCount) queueCount.textContent = `${totalSongs} Lagu`;

      if (totalSongs === 0) {
        if (activeSlot) activeSlot.innerHTML = '';
        queueItems.innerHTML = `
          <div class="spotify-queue-empty">
            <i class="fa-solid fa-music"></i>
            <span>Antrian kosong • Ketik !play [lagu] di chat</span>
          </div>
        `;
        stopMusicQueueAutoScroll();
        return;
      }

      // Render Row 1: Active Playing Track (Sticky in #musicActiveSlot)
      if (activeMusic && activeSlot) {
        const activeCleanTitle = escapeHTML(cleanSongTitleForLyrics(activeMusic.title, activeMusic.originalQuery) || activeMusic.title);
        const activeAuthor = escapeHTML(activeMusic.author || 'Host');
        const activeReq = (activeMusic.requesterName && activeMusic.requesterName !== 'Host') ? ` • Req ${escapeHTML(activeMusic.requesterName)}` : ` • Req Host`;
        const activeDuration = activeMusic.duration || '0:00';

        let currentProgressStr = `0:00 / ${activeDuration}`;
        let currentProgressPct = 0;
        if (ytPlayer && ytPlayer.getCurrentTime && ytPlayer.getDuration) {
          try {
            const curr = ytPlayer.getCurrentTime();
            const total = ytPlayer.getDuration();
            if (total > 0) {
              currentProgressStr = `${formatMusicTime(curr)} / ${formatMusicTime(total)}`;
              currentProgressPct = Math.min(100, Math.max(0, (curr / total) * 100));
            }
          } catch(e) {}
        }

        const isActiveJustAdded = activeMusic && activeMusic._justAdded && (Date.now() - activeMusic._justAdded < 3200);

        activeSlot.innerHTML = `
          <div class="spotify-track-row active-playing ${isActiveJustAdded ? 'just-added' : ''}" title="${activeCleanTitle}">
            <div class="spotify-track-num">
              <div class="spotify-eq-bars" title="Sedang Diputar">
                <span></span><span></span><span></span><span></span>
              </div>
            </div>
            <img class="spotify-track-thumb" src="${activeMusic.thumbnail || 'assets/bg_nature.png'}" onerror="this.onerror=null;this.src='assets/bg_nature.png';" alt="Thumb">
            <div class="spotify-track-info">
              <div class="spotify-track-title">${activeCleanTitle}${isActiveJustAdded ? '<span class="spotify-track-new-tag">BARU</span>' : ''}</div>
              <div class="spotify-track-sub">${activeAuthor}${activeReq}</div>
            </div>
            <div class="spotify-track-meta">
              <span class="spotify-track-duration" id="spotifyActiveDuration">${currentProgressStr}</span>
            </div>
            <div class="spotify-row-progress">
              <div class="spotify-row-progress-fill" id="spotifyActiveProgressFill" style="width: ${currentProgressPct}%;"></div>
            </div>
          </div>
        `;
      } else if (activeSlot) {
        activeSlot.innerHTML = '';
      }

      // Render Rows 2..N: Queued Tracks in #musicQueueItems
      if (musicQueue.length === 0) {
        queueItems.innerHTML = `
          <div class="spotify-queue-empty-sub">
            Antrian kosong • Ketik !play [judul lagu] di chat
          </div>
        `;
        stopMusicQueueAutoScroll();
      } else {
        queueItems.innerHTML = musicQueue.map((item, idx) => {
          const trackNum = activeMusic ? (idx + 2) : (idx + 1);
          const cleanTitle = escapeHTML(cleanSongTitleForLyrics(item.title, item.originalQuery) || item.title);
          const author = escapeHTML(item.author || 'Host');
          const req = (item.requesterName && item.requesterName !== 'Host') ? ` • Req ${escapeHTML(item.requesterName)}` : ` • Req Host`;
          const dur = item.duration || '0:00';
          const isJustAdded = item._justAdded && (Date.now() - item._justAdded < 3200);

          return `
            <div class="spotify-track-row is-queued ${isJustAdded ? 'just-added' : ''}" title="${cleanTitle}">
              <div class="spotify-track-num">
                <span>${trackNum}</span>
              </div>
              <img class="spotify-track-thumb" src="${item.thumbnail || 'assets/bg_nature.png'}" onerror="this.onerror=null;this.src='assets/bg_nature.png';" alt="Thumb">
              <div class="spotify-track-info">
                <div class="spotify-track-title">${cleanTitle}${isJustAdded ? '<span class="spotify-track-new-tag">BARU</span>' : ''}</div>
                <div class="spotify-track-sub">${author}${req}</div>
              </div>
              <div class="spotify-track-meta">
                <span class="spotify-track-duration">${dur}</span>
              </div>
            </div>
          `;
        }).join('');

        const hasJustAdded = musicQueue.some(item => item._justAdded && (Date.now() - item._justAdded < 3200));
        if (hasJustAdded) {
          setTimeout(() => {
            if (queueItems) {
              queueItems.scrollTo({ top: queueItems.scrollHeight, behavior: 'smooth' });
            }
          }, 60);
        } else {
          // Trigger Auto-Scroll Engine if overflow
          triggerMusicQueueAutoScroll();
        }
      }
    } else {
      queueContainer.style.display = 'none';
      if (activeSlot) activeSlot.innerHTML = '';
      queueItems.innerHTML = '';
      stopMusicQueueAutoScroll();
    }
  }

  if (typeof broadcastMusicState === 'function') {
    broadcastMusicState();
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// 📜 PLAYLIST QUEUE AUTO-SCROLL ENGINE
// ═════════════════════════════════════════════════════════════════════════════
let musicQueueAutoScrollTimer = null;
let isMusicQueueHovered = false;
let isMusicQueueScrolling = false;

function stopMusicQueueAutoScroll() {
  if (musicQueueAutoScrollTimer) {
    clearTimeout(musicQueueAutoScrollTimer);
    musicQueueAutoScrollTimer = null;
  }
  isMusicQueueScrolling = false;
}

function triggerMusicQueueAutoScroll() {
  stopMusicQueueAutoScroll();
  initMusicQueueHoverListeners();

  if (!musicSettings.playlistAutoScroll || musicSettings.playerStyle !== 'playlist') return;
  
  const queueItems = document.getElementById('musicQueueItems');
  if (!queueItems) return;

  // Give DOM a frame to compute scroll dimensions
  musicQueueAutoScrollTimer = setTimeout(() => {
    runMusicQueueAutoScrollLoop();
  }, 1000);
}

function runMusicQueueAutoScrollLoop() {
  stopMusicQueueAutoScroll();
  if (!musicSettings.playlistAutoScroll || musicSettings.playerStyle !== 'playlist') return;
  
  const queueItems = document.getElementById('musicQueueItems');
  if (!queueItems) return;

  const maxScroll = queueItems.scrollHeight - queueItems.clientHeight;
  if (maxScroll <= 6) {
    // Everything fits within visible height, no scroll needed
    queueItems.scrollTop = 0;
    return;
  }

  if (isMusicQueueHovered) {
    // Pause while host mouse hover, retry in 2.5s
    musicQueueAutoScrollTimer = setTimeout(runMusicQueueAutoScrollLoop, 2500);
    return;
  }

  // Phase 1: Pause at top for 4.5 seconds
  musicQueueAutoScrollTimer = setTimeout(() => {
    if (isMusicQueueHovered || !musicSettings.playlistAutoScroll) {
      runMusicQueueAutoScrollLoop();
      return;
    }

    // Phase 2: Smooth scroll down to bottom
    const duration = Math.max(1800, Math.min(5000, maxScroll * 24));
    smoothScrollQueueElement(queueItems, maxScroll, duration, () => {
      // Phase 3: Pause at bottom for 4.5 seconds
      musicQueueAutoScrollTimer = setTimeout(() => {
        if (isMusicQueueHovered || !musicSettings.playlistAutoScroll) {
          runMusicQueueAutoScrollLoop();
          return;
        }

        // Phase 4: Smooth scroll back up to top
        smoothScrollQueueElement(queueItems, 0, Math.max(1200, Math.min(3200, maxScroll * 16)), () => {
          // Loop again
          runMusicQueueAutoScrollLoop();
        });
      }, 4500);
    });
  }, 4500);
}

function smoothScrollQueueElement(elem, targetY, duration, onDone) {
  if (!elem) { if (onDone) onDone(); return; }
  const startY = elem.scrollTop;
  const diff = targetY - startY;
  if (Math.abs(diff) < 2) { if (onDone) onDone(); return; }

  const startTime = performance.now();
  isMusicQueueScrolling = true;

  function anim(now) {
    if (!isMusicQueueScrolling || isMusicQueueHovered) {
      isMusicQueueScrolling = false;
      if (onDone) onDone();
      return;
    }
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    // Smooth easeInOutQuad
    const ease = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;
    elem.scrollTop = startY + (diff * ease);

    if (progress < 1) {
      requestAnimationFrame(anim);
    } else {
      elem.scrollTop = targetY;
      isMusicQueueScrolling = false;
      if (onDone) onDone();
    }
  }

  requestAnimationFrame(anim);
}

// Hover listeners on music widget to gracefully pause auto-scroll
function initMusicQueueHoverListeners() {
  const widget = document.getElementById('musicWidget');
  if (widget && !widget.dataset.hoverBound) {
    widget.dataset.hoverBound = 'true';
    widget.addEventListener('mouseenter', () => {
      isMusicQueueHovered = true;
      isMusicQueueScrolling = false;
    });
    widget.addEventListener('mouseleave', () => {
      isMusicQueueHovered = false;
      triggerMusicQueueAutoScroll();
    });
  }
}

// Host controls for playlist options
window.changeMusicPlaylistVisibleRows = function(rows) {
  const r = parseInt(rows) || 4;
  musicSettings.playlistVisibleRows = r;
  try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}
  
  const mSelect = document.getElementById('modalMusicPlaylistRowsSelect');
  if (mSelect) mSelect.value = r;
  const mainSelect = document.getElementById('mainMusicPlaylistRowsSelect');
  if (mainSelect) mainSelect.value = r;

  const widget = document.getElementById('musicWidget');
  if (widget) {
    widget.style.setProperty('--playlist-visible-rows', r);
  }
  triggerMusicQueueAutoScroll();
};

window.changeMusicPlaylistScale = function(scale) {
  const s = parseInt(scale) || 100;
  musicSettings.playlistScale = s;
  try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}

  const mSelect = document.getElementById('modalMusicPlaylistScaleSelect');
  if (mSelect) mSelect.value = s;
  const mainSelect = document.getElementById('mainMusicPlaylistScaleSelect');
  if (mainSelect) mainSelect.value = s;

  const widget = document.getElementById('musicWidget');
  if (widget) {
    widget.style.setProperty('--playlist-scale', s);
  }

  // Re-clamp position so if widget was positioned near the edge it stays perfectly clamped
  setTimeout(() => {
    applySavedMusicWidgetPos();
  }, 50);
};

window.toggleMusicPlaylistAutoScroll = function(enabled) {
  musicSettings.playlistAutoScroll = !!enabled;
  try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}

  const mToggle = document.getElementById('modalMusicPlaylistAutoScrollToggle');
  if (mToggle) mToggle.checked = !!enabled;
  const mainToggle = document.getElementById('mainMusicPlaylistAutoScrollToggle');
  if (mainToggle) mainToggle.checked = !!enabled;

  if (musicSettings.playlistAutoScroll) {
    triggerMusicQueueAutoScroll();
  } else {
    stopMusicQueueAutoScroll();
    const queueItems = document.getElementById('musicQueueItems');
    if (queueItems) queueItems.scrollTop = 0;
  }
};

window.changeMusicPlaylistAccent = function(color) {
  const accent = (color === 'green') ? 'green' : 'red';
  musicSettings.playlistAccent = accent;
  try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}

  const widget = document.getElementById('musicWidget');
  if (widget) {
    if (accent === 'green') {
      widget.classList.add('accent-green');
    } else {
      widget.classList.remove('accent-green');
    }
  }

  const mSelect = document.getElementById('modalMusicPlaylistAccentSelect');
  if (mSelect) mSelect.value = accent;
  const mainSelect = document.getElementById('mainMusicPlaylistAccentSelect');
  if (mainSelect) mainSelect.value = accent;
  const dashSelect = document.getElementById('dashMusicPlaylistAccentSelect');
  if (dashSelect) dashSelect.value = accent;
};

// ═════════════════════════════════════════════════════════════════════════════
// 🎵 AESTHETIC SYNCED LYRICS (KARAOKE) ENGINE
// ═════════════════════════════════════════════════════════════════════════════

function cleanSongTitleForLyrics(title, originalQuery) {
  if (originalQuery && typeof originalQuery === 'string' && originalQuery.trim().length > 2) {
    const q = originalQuery.replace(/^!play\s+/i, '').trim();
    if (q.length > 2) return q;
  }
  if (!title) return '';
  let cleaned = title
    .replace(/\s*[\(\[\{](?:official|music|video|audio|lyric|lyrics|mv|hd|4k|hq|visualizer|remastered|full album|explicit)[^\)\]\}]*[\)\]\}]/gi, '')
    .replace(/\s*[\(\[\{][^\)\]\}]*(?:official|music|video|audio|lyric|lyrics|mv|hd|4k|hq|visualizer|remastered|full album|explicit)[\)\]\}]/gi, '')
    .replace(/\s*\|\s*.*$/i, '')
    .replace(/\s*-\s*(?:official\s*(?:video|audio|music)|mv|hd).*$/i, '')
    .replace(/["'“”]/g, '')
    .trim();
  return cleaned || title;
}

function parseDurationToSeconds(durStr) {
  if (!durStr) return 180;
  if (typeof durStr === 'number') return durStr;
  const parts = String(durStr).split(':').map(Number);
  if (parts.length === 2) return (parts[0] * 60) + parts[1];
  if (parts.length === 3) return (parts[0] * 3600) + (parts[1] * 60) + parts[2];
  return 180;
}

function parseLRC(lrcText) {
  if (!lrcText) return [];
  const lines = lrcText.split('\n');
  const result = [];
  const timeRegex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;
  const offsetRegex = /\[offset:\s*([+-]?\d+)\]/i;
  const spamRegex = /(www\.[a-z0-9\-]+\.[a-z]+|http[s]?:\/\/|download lagu|lirik by|sync by)/i;
  let fileOffsetSec = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const offsetMatch = trimmed.match(offsetRegex);
    if (offsetMatch) {
      fileOffsetSec = (parseInt(offsetMatch[1], 10) || 0) / 1000;
      continue;
    }
    if (spamRegex.test(trimmed)) continue;
    const matches = [...trimmed.matchAll(timeRegex)];
    if (matches.length > 0) {
      const text = trimmed.replace(timeRegex, '').trim();
      if (spamRegex.test(text)) continue;
      for (const m of matches) {
        const min = parseInt(m[1], 10);
        const sec = parseInt(m[2], 10);
        const msStr = m[3] || '0';
        const ms = parseFloat('0.' + msStr) || 0;
        const totalSec = Math.max(0, min * 60 + sec + ms + fileOffsetSec);
        result.push({ time: totalSec, text: text || '♪' });
      }
    }
  }
  result.sort((a, b) => a.time - b.time);
  return result;
}

function resetLyricsUI() {
  const track = document.getElementById('musicLyricsTrack');
  const statusElem = document.getElementById('musicLyricsStatus');
  const badgeText = document.getElementById('musicLyricsBadgeText');
  if (track) {
    track.style.transform = 'translateY(0px)';
    track.innerHTML = `
      <div class="music-lyrics-empty">
        <i class="fa-solid fa-music"></i>
        <span>Menunggu lagu diputar...</span>
      </div>
    `;
  }
  if (statusElem) statusElem.textContent = 'Mencari lirik...';
  if (badgeText) badgeText.textContent = 'KARAOKE';
}

function updateMusicLyricsVisibility() {
  const container = document.getElementById('musicLyricsContainer');
  const quickBtn = document.getElementById('musicLyricsQuickBtn');
  const isLyrics = (musicSettings.playerStyle === 'lyrics');
  if (container) {
    container.style.display = isLyrics ? 'flex' : 'none';
  }
  if (quickBtn) {
    quickBtn.title = isLyrics ? 'Tutup Lirik Karaoke' : 'Mode Lirik Karaoke';
    if (isLyrics) quickBtn.classList.add('active');
    else quickBtn.classList.remove('active');
  }
}

function applyMusicOverlayVisibility() {
  const isVis = musicSettings.overlayVisible !== false;
  const widget = document.getElementById('musicWidget');
  if (widget) {
    widget.classList.toggle('music-overlay-hidden', !isVis);
  }
  const mainT = document.getElementById('musicOverlayVisibleToggle');
  if (mainT) mainT.checked = isVis;
  const modalT = document.getElementById('modalMusicOverlayVisibleToggle');
  if (modalT) modalT.checked = isVis;
}

window.toggleMusicOverlayVisible = function(visible) {
  musicSettings.overlayVisible = !!visible;
  try { localStorage.setItem('music_settings', JSON.stringify(musicSettings)); } catch(e) {}
  applyMusicOverlayVisibility();
  if (typeof showToast === 'function') {
    showToast(musicSettings.overlayVisible ? 'Overlay Musik: Tampil' : 'Overlay Musik: Sembunyi (Audio Tetap Jalan)', 1600);
  }
};

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyMusicOverlayVisibility);
  } else {
    setTimeout(applyMusicOverlayVisibility, 0);
  }
}

window.toggleMusicLyricsView = function(event) {
  if (event) event.stopPropagation();
  if (musicSettings.playerStyle === 'lyrics') {
    window.changeMusicPlayerStyle(previousMusicPlayerStyle || 'vinyl');
  } else {
    previousMusicPlayerStyle = (musicSettings.playerStyle && musicSettings.playerStyle !== 'lyrics') ? musicSettings.playerStyle : 'vinyl';
    window.changeMusicPlayerStyle('lyrics');
  }
};

function getActiveSongKey(song) {
  const target = song || activeMusic;
  if (!target) return null;
  if (target.videoId) return target.videoId;
  if (target.title) return target.title.trim().toLowerCase();
  return null;
}

function getSongLyricsOffset(song) {
  const key = getActiveSongKey(song);
  if (key && typeof musicSongOffsets[key] === 'number') {
    return musicSongOffsets[key];
  }
  return 0;
}

function setSongLyricsOffset(song, offset) {
  const key = getActiveSongKey(song);
  const rounded = Math.round(offset * 10) / 10;
  if (key) {
    if (rounded === 0) {
      delete musicSongOffsets[key];
    } else {
      musicSongOffsets[key] = rounded;
    }
    try {
      localStorage.setItem('music_song_offsets', JSON.stringify(musicSongOffsets));
    } catch(e) {}
  }
  updateLyricsOffsetUI();
}

window.adjustLyricsOffset = function(delta) {
  const current = getSongLyricsOffset(activeMusic);
  const newOffset = current + delta;
  setSongLyricsOffset(activeMusic, newOffset);
  if (typeof showToast === 'function') {
    const sign = newOffset > 0 ? `+${newOffset.toFixed(1)}` : `${newOffset.toFixed(1)}`;
    const songName = activeMusic && activeMusic.title ? ` (${activeMusic.title.substring(0, 18)}...)` : '';
    showToast(`⏱️ Offset Lirik: ${sign}s${songName}`, 1200);
  }
};

window.setLyricsOffsetExact = function(val) {
  const num = parseFloat(val);
  if (isNaN(num)) return;
  setSongLyricsOffset(activeMusic, num);
  if (typeof showToast === 'function') {
    const sign = num > 0 ? `+${num.toFixed(1)}` : `${num.toFixed(1)}`;
    showToast(`⏱️ Offset Lirik diatur: ${sign}s`, 1200);
  }
};

window.resetLyricsOffset = function() {
  const key = getActiveSongKey(activeMusic);
  if (key && typeof musicSongOffsets[key] === 'number') {
    delete musicSongOffsets[key];
    try {
      localStorage.setItem('music_song_offsets', JSON.stringify(musicSongOffsets));
    } catch(e) {}
  }
  updateLyricsOffsetUI();
  if (typeof showToast === 'function') {
    showToast('⏱️ Offset Lirik lagu ini di-reset (0.0s)', 1200);
  }
};

window.syncFirstLyricNow = function() {
  if (!activeMusic || !ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') {
    if (typeof showToast === 'function') showToast('Tidak ada musik yang sedang diputar', 1500);
    return;
  }
  if (!currentLyricsData || currentLyricsData.length === 0) {
    if (typeof showToast === 'function') showToast('Lirik belum dimuat / instrumental', 1500);
    return;
  }

  isLyricsManualHoverScroll = false;
  const firstLine = currentLyricsData[0];
  const targetTime = firstLine.time;
  const currTime = ytPlayer.getCurrentTime();

  if (currTime <= 0) return;

  const newOffset = Math.round((targetTime - currTime) * 10) / 10;
  setSongLyricsOffset(activeMusic, newOffset);

  const firstElem = document.getElementById('lyricLine_0');
  if (firstElem) {
    firstElem.style.transition = 'all 0.15s ease';
    firstElem.style.backgroundColor = 'rgba(254, 44, 85, 0.45)';
    firstElem.style.transform = 'scale(1.1)';
    setTimeout(() => {
      firstElem.style.backgroundColor = '';
      firstElem.style.transform = '';
    }, 450);
  }

  if (window.sounds && typeof window.sounds.playChime === 'function') {
    try { window.sounds.playChime(); } catch(e) {}
  }

  const sign = newOffset > 0 ? `+${newOffset.toFixed(1)}` : `${newOffset.toFixed(1)}`;
  if (typeof showToast === 'function') {
    showToast(`🎯 Lirik ditarik ke Baris 1 di [${formatMusicTime(currTime)}] (Offset: ${sign}s)`, 2200);
  }

  updateLyricsSync(currTime);
};

window.handleLyricLineTap = function(idx, event) {
  if (event) event.stopPropagation();
  isLyricsManualHoverScroll = false;
  if (!activeMusic || !ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return;
  if (!currentLyricsData || !currentLyricsData[idx]) return;

  const line = currentLyricsData[idx];
  const targetTime = line.time;
  const currTime = ytPlayer.getCurrentTime();

  if (currTime <= 0) return;

  // Rumus: adjustedTime = currTime + offset
  // Supaya adjustedTime == targetTime saat diklik: offset = targetTime - currTime
  const newOffset = Math.round((targetTime - currTime) * 10) / 10;
  setSongLyricsOffset(activeMusic, newOffset);

  // Efek visual feedback pada baris lirik yang diklik
  const lineElem = document.getElementById(`lyricLine_${idx}`);
  if (lineElem) {
    lineElem.style.transition = 'all 0.15s ease';
    lineElem.style.backgroundColor = 'rgba(254, 44, 85, 0.35)';
    lineElem.style.transform = 'scale(1.08)';
    setTimeout(() => {
      lineElem.style.backgroundColor = '';
      lineElem.style.transform = '';
    }, 450);
  }

  if (window.sounds && typeof window.sounds.playChime === 'function') {
    try { window.sounds.playChime(); } catch(e) {}
  }

  const sign = newOffset > 0 ? `+${newOffset.toFixed(1)}` : `${newOffset.toFixed(1)}`;
  if (typeof showToast === 'function') {
    showToast(`🎯 Lirik disinkronkan ke [${formatMusicTime(currTime)}] (Offset: ${sign}s)`, 2000);
  }

  // Segera sinkronkan ulang baris aktif
  updateLyricsSync(currTime);
};

function updateLyricsOffsetUI() {
  const label = document.getElementById('musicLyricsOffsetLabel');
  const songNameLabel = document.getElementById('musicLyricsSongTarget');
  const inputElem = document.getElementById('musicLyricsOffsetInput');
  const off = getSongLyricsOffset(activeMusic);

  if (inputElem) {
    inputElem.value = off.toFixed(1);
  }

  if (songNameLabel) {
    if (activeMusic && activeMusic.title) {
      const key = getActiveSongKey(activeMusic);
      const isCustom = key && typeof musicSongOffsets[key] === 'number';
      songNameLabel.textContent = `Lagu: ${activeMusic.title.substring(0, 32)}${activeMusic.title.length > 32 ? '...' : ''} ${isCustom ? '(Khusus Lagu Ini)' : '(Default: 0.0s)'}`;
      songNameLabel.style.color = isCustom ? '#facc15' : '#94a3b8';
    } else {
      songNameLabel.textContent = 'Tidak ada lagu yang sedang diputar';
      songNameLabel.style.color = '#94a3b8';
    }
  }

  if (!label) return;
  if (off === 0) {
    label.textContent = '0.0s (Normal)';
    label.style.color = '#38bdf8';
  } else if (off > 0) {
    label.textContent = `+${off.toFixed(1)}s (Dipercepat)`;
    label.style.color = '#4ade80';
  } else {
    label.textContent = `${off.toFixed(1)}s (Diperlambat)`;
    label.style.color = '#f59e0b';
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// 🎲 RANDOM MUSIC GENERATOR (NOSTALGIA MILENIAL, HITS, AKUSTIK)
// ═════════════════════════════════════════════════════════════════════════════

const RANDOM_SONGS_MILENIAL = [
  // Sheila On 7
  "Sheila On 7 - Dan official audio",
  "Sheila On 7 - Sephia official audio",
  "Sheila On 7 - Kisah Klasik official audio",
  "Sheila On 7 - Melompat Lebih Tinggi official audio",
  "Sheila On 7 - Sahabat Sejati official audio",
  "Sheila On 7 - Anugerah Terindah official audio",
  "Sheila On 7 - Pria Kesepian official audio",
  "Sheila On 7 - Pejantan Tangguh official audio",
  "Sheila On 7 - Kita official audio",
  "Sheila On 7 - Radio official audio",
  "Sheila On 7 - Berhenti Berharap official audio",
  "Sheila On 7 - Tunggu Aku Di Jakarta official audio",
  "Sheila On 7 - Tunjuk Satu Bintang official audio",

  // Peterpan / Noah
  "Peterpan - Mungkin Nanti official audio",
  "Peterpan - Ada Apa Denganmu official audio",
  "Peterpan - Menghapus Jejakmu official audio",
  "Peterpan - Yang Terdalam official audio",
  "Peterpan - Mimpi Yang Sempurna official audio",
  "Peterpan - Aku Dan Bintang official audio",
  "Peterpan - Semua Tentang Kita official audio",
  "Peterpan - Sahabat official audio",
  "Peterpan - Di Belakangku official audio",
  "Peterpan - Kukatakan Dengan Indah official audio",
  "Peterpan - Tak Bisakah official audio",
  "Peterpan - Bintang Di Surga official audio",
  "Peterpan - Cobalah Mengerti official audio",
  "Peterpan - Topeng official audio",

  // Dewa 19 / Ari Lasso / Once
  "Dewa 19 - Kangen official audio",
  "Dewa 19 - Pupus official audio",
  "Dewa 19 - Separuh Nafas official audio",
  "Dewa 19 - Risalah Hati official audio",
  "Dewa 19 - Cemburu official audio",
  "Dewa 19 - Aku Milikmu official audio",
  "Dewa 19 - Roman Picisan official audio",
  "Dewa 19 - Kirana official audio",
  "Dewa 19 - Kamulah Satu Satunya official audio",
  "Dewa 19 - Dua Sejoli official audio",
  "Dewa 19 - Sedang Ingin Bercinta official audio",
  "Dewa 19 - Kasidah Cinta official audio",
  "Ari Lasso - Hampa official audio",
  "Ari Lasso - Perbedaan official audio",
  "Ari Lasso - Mengejar Matahari official audio",
  "Ari Lasso - Misteri Ilahi official audio",
  "Ari Lasso - Rahasia Perempuan official audio",
  "Once Mekel - Dealova official audio",

  // Padi
  "Padi - Kasih Tak Sampai official audio",
  "Padi - Begitu Indah official audio",
  "Padi - Menanti Sebuah Jawaban official audio",
  "Padi - Sobat official audio",
  "Padi - Semua Tak Sama official audio",
  "Padi - Mahadewi official audio",
  "Padi - Sesuatu Yang Indah official audio",
  "Padi - Tempat Terakhir official audio",

  // Ungu
  "Ungu - Demi Waktu official audio",
  "Ungu - Kekasih Gelapku official audio",
  "Ungu - Tercipta Untukku official audio",
  "Ungu - Cinta Dalam Hati official audio",
  "Ungu - Andai Ku Tahu official audio",
  "Ungu - Hampa Hatiku official audio",
  "Ungu - Melayang official audio",
  "Ungu - Seperti Yang Dulu official audio",
  "Ungu - Laguku official audio",

  // Samsons
  "Samsons - Kenangan Terindah official audio",
  "Samsons - Naluri Lelaki official audio",
  "Samsons - Akhir Rasa Ini official audio",
  "Samsons - Bukan Diriku official audio",
  "Samsons - Luluh official audio",

  // Ada Band
  "Ada Band - Surga Cinta official audio",
  "Ada Band - Manusia Bodoh official audio",
  "Ada Band - Karena Wanita official audio",
  "Ada Band - Masih (Sahabatku Kekasihku) official audio",
  "Ada Band - Haruskah Ku Mati official audio",
  "Ada Band - Setengah Hati official audio",
  "Ada Band - Nyawa Hidupku official audio",
  "Ada Band - Kau Auraku official audio",
  "Ada Band - Beib official audio",
  "Ada Band - Aksen Asmara official audio",
  "Ada Band - Baiknya official audio",

  // Kerispatih
  "Kerispatih - Mengenangmu official audio",
  "Kerispatih - Demi Cinta official audio",
  "Kerispatih - Kejujuran Hati official audio",
  "Kerispatih - Bila Rasaku Ini Rasamu official audio",
  "Kerispatih - Tertatih official audio",
  "Kerispatih - Lupakan Aku official audio",
  "Kerispatih - Tapi Bukan Aku official audio",
  "Kerispatih - Tak Lekang Oleh Waktu official audio",
  "Kerispatih - Kesalahan Yang Sama official audio",

  // Naff
  "Naff - Kenanglah Aku official audio",
  "Naff - Akhirnya Ku Menemukanmu official audio",
  "Naff - Kau Masih Kekasihku official audio",
  "Naff - Terendap Laraku official audio",
  "Naff - Dosa Apa official audio",
  "Naff - Tak Seindah Cinta Yang Semestinya official audio",

  // D'Masiv
  "D'Masiv - Cinta Ini Membunuhku official audio",
  "D'Masiv - Jangan Menyerah official audio",
  "D'Masiv - Merindukanmu official audio",
  "D'Masiv - Di Antara Kalian official audio",
  "D'Masiv - Diam Tanpa Kata official audio",
  "D'Masiv - Semakin official audio",
  "D'Masiv - Sudahi Perih Ini official audio",

  // Kangen Band
  "Kangen Band - Tentang Aku Kau Dan Dia official audio",
  "Kangen Band - Yolanda official audio",
  "Kangen Band - Doy official audio",
  "Kangen Band - Pujaan Hati official audio",
  "Kangen Band - Kembali Pulang official audio",
  "Kangen Band - Bintang 14 Hari official audio",
  "Kangen Band - Cinta Yang Sempurna official audio",

  // ST12
  "ST12 - Puspa official audio",
  "ST12 - Saat Terakhir official audio",
  "ST12 - Jangan Pernah Berubah official audio",
  "ST12 - Rasa Yang Tertinggal official audio",
  "ST12 - Cari Pacar Lagi official audio",
  "ST12 - Isabella official audio",
  "ST12 - Biarkan Jatuh Cinta official audio",

  // Wali & Armada
  "Wali - Baik Baik Sayang official audio",
  "Wali - Dik official audio",
  "Wali - Cari Jodoh official audio",
  "Wali - Emang Dasar official audio",
  "Armada - Buka Hatimu official audio",
  "Armada - Mau Dibawa Kemana official audio",
  "Armada - Asal Kau Bahagia official audio",
  "Armada - Pergi Pagi Pulang Pagi official audio",
  "Armada - Harusnya Aku official audio",

  // Repvblik & D'Bagindas
  "Repvblik - Hanya Ingin Kau Tahu official audio",
  "Repvblik - Selimut Tetangga official audio",
  "Repvblik - Sandiwara Cinta official audio",
  "Repvblik - Aku Takut official audio",
  "DBagindas - C.I.N.T.A official audio",
  "DBagindas - Empat Mata official audio",
  "DBagindas - Apa Yang Terjadi official audio",

  // Geisha & Utopia
  "Geisha - Jika Cinta Dia official audio",
  "Geisha - Lumpuhkan Ingatanku official audio",
  "Geisha - Takkan Pernah Ada official audio",
  "Geisha - Selalu Salah official audio",
  "Geisha - Pergi Saja official audio",
  "Utopia - Antara Ada Dan Tiada official audio",
  "Utopia - Hujan official audio",
  "Utopia - Mencintaimu Sampai Mati official audio",

  // Cokelat, Jamrud, Seurieus, Element
  "Cokelat - Karma official audio",
  "Cokelat - Luka Lama official audio",
  "Cokelat - Segitiga official audio",
  "Cokelat - Jauh official audio",
  "Jamrud - Pelangi Di Matamu official audio",
  "Jamrud - Surti Tejo official audio",
  "Jamrud - Selamat Ulang Tahun official audio",
  "Jamrud - Berakit Rakit official audio",
  "Seurieus - Rocker Juga Manusia official audio",
  "Element - Rahasia Hati official audio",
  "Element - Cinta Tak Bersyarat official audio",
  "Element - Pergilah Adinda official audio",

  // Seventeen & Drive
  "Seventeen - Selalu Mengalah official audio",
  "Seventeen - Jaga Selalu Hatimu official audio",
  "Seventeen - Kemarin official audio",
  "Seventeen - Untuk Mencintaimu official audio",
  "Drive - Bersama Bintang official audio",
  "Drive - Melepasmu official audio",
  "Drive - Akulah Dia official audio",

  // Letto, Wayang, Gigi, Slank
  "Letto - Ruang Rindu official audio",
  "Letto - Sandaran Hati official audio",
  "Letto - Permintaan Hati official audio",
  "Letto - Sebelum Cahaya official audio",
  "Wayang - Damai official audio",
  "Gigi - 11 Januari official audio",
  "Gigi - Terbang official audio",
  "Gigi - Nakal official audio",
  "Gigi - Jomblo official audio",
  "Gigi - Andai official audio",
  "Slank - Ku Tak Bisa official audio",
  "Slank - Terlalu Manis official audio",
  "Slank - I Miss U But I Hate U official audio",
  "Slank - Balikin official audio",
  "Slank - Seperti Para Koruptor official audio",

  // Nidji, Jikustik, Radja, Vierra, Kotak
  "Nidji - Hapus Aku official audio",
  "Nidji - Laskar Pelangi official audio",
  "Nidji - Biarlah official audio",
  "Nidji - Disco Lazy Time official audio",
  "Nidji - Sudah official audio",
  "Jikustik - Puisi official audio",
  "Jikustik - Setia official audio",
  "Jikustik - Saat Kau Tak Disini official audio",
  "Radja - Jujur official audio",
  "Radja - Cinderella official audio",
  "Radja - Yakin official audio",
  "Radja - Bulan official audio",
  "Radja - Tulus official audio",
  "Vierra - Dengarkan Curhatku official audio",
  "Vierra - Bersamamu official audio",
  "Vierra - Perih official audio",
  "Vierra - Rasa Ini official audio",
  "Vierra - Jadi Yang Kuinginkan official audio",
  "Kotak - Pelan Pelan Saja official audio",
  "Kotak - Beraksi official audio",
  "Kotak - Masih Cinta official audio",
  "Kotak - Terbang official audio",

  // Kahitna, Glenn Fredly, Maliq, Ten 2 Five, The Rain
  "Kahitna - Cantik official audio",
  "Kahitna - Soulmate official audio",
  "Kahitna - Mantan Terindah official audio",
  "Kahitna - Andai Dia Tahu official audio",
  "Kahitna - Cerita Cinta official audio",
  "Glenn Fredly - Januari official audio",
  "Glenn Fredly - Akhir Cerita Cinta official audio",
  "Glenn Fredly - Kasih Putih official audio",
  "Glenn Fredly - Sedih Tak Berujung official audio",
  "Glenn Fredly - Sekali Ini Saja official audio",
  "Maliq & D'Essentials - Untitled official audio",
  "Maliq & D'Essentials - Pilihanku official audio",
  "Maliq & D'Essentials - Dia official audio",
  "The Rain - Dengar Bisikku official audio",
  "The Rain - Terlatih Patah Hati official audio",
  "Ten 2 Five - I Will Fly official audio",
  "Astrid - Jadikan Aku Yang Kedua official audio",
  "Astrid - Tentang Rasa official audio",
  "Rossa - Tegar official audio",
  "Rossa - Hati Yang Kau Sakiti official audio",
  "Rossa - Pudar official audio",
  "Bunga Citra Lestari - Cinta Pertama (Sunny) official audio",
  "Bunga Citra Lestari - Pernah Muda official audio",
  "Bunga Citra Lestari - Karena Kucinta Kau official audio",
  "Audy - Menangis Semalam official audio",
  "Audy - Arti Hadirmu official audio",
  "Lobow - Salah official audio",
  "Matta - Ketahuan official audio"
];

const RANDOM_SONGS_HITS = [
  // Bernadya
  "Bernadya - Satu Bulan official audio",
  "Bernadya - Kata Mereka Ini Berlebihan official audio",
  "Bernadya - Kini Mereka Tahu official audio",
  "Bernadya - Apa Mungkin official audio",
  "Bernadya - Untungnya Hidup Harus Tetap Berjalan official audio",

  // Mahalini
  "Mahalini - Sial official audio",
  "Mahalini - Mati Matian official audio",
  "Mahalini - Sisa Rasa official audio",
  "Mahalini - Melawan Restu official audio",
  "Mahalini - Ini Laguku official audio",

  // Nadin Amizah
  "Nadin Amizah - Rayuan Perempuan Gila official audio",
  "Nadin Amizah - Bertaut official audio",
  "Nadin Amizah - Sorai official audio",
  "Nadin Amizah - Semua Aku Dirayakan official audio",

  // Sal Priadi
  "Sal Priadi - Dari Planet Lain official audio",
  "Sal Priadi - Gala Bunga Matahari official audio",
  "Sal Priadi - Mesra Mesraannya Kecil Kecilan Dulu official audio",
  "Sal Priadi - Amin Paling Serius official audio",

  // Tulus
  "Tulus - Hati Hati di Jalan official audio",
  "Tulus - Interaksi official audio",
  "Tulus - Diri official audio",
  "Tulus - Monokrom official audio",
  "Tulus - Ruang Sendiri official audio",
  "Tulus - Sewindu official audio",

  // Juicy Luicy
  "Juicy Luicy - Sialan official audio",
  "Juicy Luicy - Lantas official audio",
  "Juicy Luicy - Tanpa Tergesa official audio",
  "Juicy Luicy - Asing official audio",
  "Juicy Luicy - Tampar official audio",

  // Hindia & Feast
  "Hindia - Rumah Ke Rumah official audio",
  "Hindia - Evaluasi official audio",
  "Hindia - Secukupnya official audio",
  "Hindia - Cincin official audio",

  // Feby Putri, Raim Laode, Yura Yunita
  "Raim Laode - Komang official audio",
  "Feby Putri Fiersa Besari - Runtuh official audio",
  "Feby Putri - Usik official audio",
  "Yura Yunita - Dunia Tipu Tipu official audio",
  "Yura Yunita - Tutur Batin official audio",
  "Yura Yunita - Tenang official audio",
  "Ghea Indrawari - Jiwa Yang Bersedih official audio",
  "Idgitaf - Satu Satu official audio",
  "Idgitaf - Takut official audio",
  "Rizky Febian - Hingga Tua Bersama official audio",
  "Rizky Febian - Cuek official audio",
  "Rizky Febian - Kesempurnaan Cinta official audio",
  "Tiara Andini - Usai official audio",
  "Tiara Andini - Janji Setia official audio",
  "Lyodra - Pesan Terakhir official audio",
  "Lyodra - Sang Dewi official audio",
  "Fabio Asher - Bertahan Terluka official audio",
  "Fabio Asher - Rumah Singgah official audio",
  "Keisya Levronka - Tak Ingin Usai official audio",
  "Fiersa Besari - Waktu Yang Salah official audio",
  "Fiersa Besari - Celengan Rindu official audio",
  "Fiersa Besari - Garis Terdepan official audio",
  "Anggi Marito - Tak Segampang Itu official audio"
];

const RANDOM_SONGS_AKUSTIK = [
  "Raim Laode - Komang akustik",
  "Feby Putri - Runtuh acoustic",
  "Tulus - Monokrom acoustic",
  "Tulus - Hati Hati di Jalan acoustic",
  "Sheila On 7 - Anugerah Terindah acoustic",
  "Sheila On 7 - Dan acoustic",
  "Dewa 19 - Risalah Hati acoustic",
  "Dewa 19 - Kangen acoustic",
  "Payung Teduh - Akad acoustic",
  "Payung Teduh - Resah acoustic",
  "Payung Teduh - Untuk Perempuan Yang Sedang Dalam Pelukan acoustic",
  "Fourtwnty - Zona Nyaman acoustic",
  "Fourtwnty - Fana Merah Jambu acoustic",
  "Fourtwnty - Aku Tenang acoustic",
  "Danilla - Berdistraksi acoustic",
  "Danilla - Ada Di Sana acoustic",
  "Nadin Amizah - Sorai acoustic",
  "Nadin Amizah - Bertaut acoustic",
  "Iwan Fals - Kemesraan acoustic",
  "Iwan Fals - Yang Terlupakan acoustic",
  "Mocca - I Remember acoustic",
  "Mocca - Secret Admirer acoustic",
  "White Shoes & The Couples Company - Senja Menggila acoustic",
  "Float - Sementara acoustic",
  "Banda Neira - Sampai Jadi Debu acoustic",
  "Banda Neira - Yang Patah Tumbuh Yang Hilang Berganti acoustic",
  "Daun Jatuh - Resah Jadi Luka acoustic",
  "Soegi Bornean - Asmalibrasi acoustic",
  "Fiersa Besari - Celengan Rindu acoustic",
  "Peterpan - Semua Tentang Kita acoustic",
  "Peterpan - Yang Terdalam acoustic",
  "Kahitna - Soulmate acoustic"
];

let recentRandomSongs = [];

// ─── Real-time Spotify Top Daily Charts Pool (Cached & Synced from Server) ───
let spotifyChartsData = {
  updatedAt: null,
  idDaily: [],
  globalDaily: []
};

try {
  const cachedCharts = localStorage.getItem('spotify_charts_cache');
  if (cachedCharts) {
    const parsed = JSON.parse(cachedCharts);
    if (Array.isArray(parsed.idDaily) && Array.isArray(parsed.globalDaily)) {
      spotifyChartsData = parsed;
    }
  }
} catch(e) {}

// Fetch local JSON file if available
fetch('spotify_top_charts.json').then(r => r.json()).then(data => {
  if (data && Array.isArray(data.idDaily) && Array.isArray(data.globalDaily)) {
    spotifyChartsData = data;
    try { localStorage.setItem('spotify_charts_cache', JSON.stringify(data)); } catch(e) {}
  }
}).catch(() => {});

window.updateClientSpotifyCharts = function(data) {
  if (data && Array.isArray(data.idDaily) && Array.isArray(data.globalDaily)) {
    spotifyChartsData = data;
    try { localStorage.setItem('spotify_charts_cache', JSON.stringify(data)); } catch(e) {}
    console.log('[Spotify Charts] Adopted new charts:', data.idDaily.length, 'ID,', data.globalDaily.length, 'Global');
  }
};

window.changeMusicRandomGenre = function(val) {
  musicSettings.randomGenre = val || 'milenial';
  localStorage.setItem('music_settings', JSON.stringify(musicSettings));
  if (localSocket) {
    localSocket.emit('update-game-settings', { musicRandomGenre: musicSettings.randomGenre });
  }
  const modalSel = document.getElementById('modalMusicRandomGenreSelect');
  if (modalSel) modalSel.value = musicSettings.randomGenre;
  const dashSel = document.getElementById('dashMusicRandomGenreSelect');
  if (dashSel) dashSel.value = musicSettings.randomGenre;

  if (typeof showToast === 'function') {
    const names = {
      milenial: 'Nostalgia Milenial',
      spotify_mix: 'Mix Top Spotify (Indo + Global)',
      spotify_id: 'Top 50 Spotify Indonesia Daily',
      spotify_global: 'Top 50 Spotify Global Daily',
      hits: 'Hits Pop Terkini & Viral',
      akustik: 'Akustik Santai / Cafe',
      mix: 'Campuran Semua Kategori (Total Mix)'
    };
    showToast('Vibe Lagu Acak: ' + (names[musicSettings.randomGenre] || val), 1800);
  }
};

window.playRandomMusic = function(event) {
  if (event) event.stopPropagation();

  if (ytPlayer && ytPlayer.unMute) {
    try {
      if (!isMusicPlaying) {
        ytPlayer.unMute();
        ytPlayer.setVolume(musicSettings.volume);
        ytPlayAttempts = 0;
      }
    } catch(e) {}
  }

  const genre = musicSettings.randomGenre || 'milenial';
  let pool = [];

  const idDailyPool = (spotifyChartsData.idDaily && spotifyChartsData.idDaily.length > 0)
    ? spotifyChartsData.idDaily
    : RANDOM_SONGS_HITS;
  const globalDailyPool = (spotifyChartsData.globalDaily && spotifyChartsData.globalDaily.length > 0)
    ? spotifyChartsData.globalDaily
    : ["Billie Eilish - BIRDS OF A FEATHER", "Lady Gaga - Die With A Smile (w/ Bruno Mars)", "Katy Perry - The One That Got Away", "The Weeknd - One Of The Girls"];

  if (genre === 'milenial') {
    pool = RANDOM_SONGS_MILENIAL;
  } else if (genre === 'spotify_mix') {
    // Mix Top 50 Spotify Indo + Top 50 Spotify Global
    pool = [...idDailyPool, ...globalDailyPool];
  } else if (genre === 'spotify_id') {
    pool = idDailyPool;
  } else if (genre === 'spotify_global') {
    pool = globalDailyPool;
  } else if (genre === 'hits') {
    pool = RANDOM_SONGS_HITS;
  } else if (genre === 'akustik') {
    pool = RANDOM_SONGS_AKUSTIK;
  } else {
    // Total Mix: all categories including Spotify Top Charts
    pool = [...RANDOM_SONGS_MILENIAL, ...idDailyPool, ...globalDailyPool, ...RANDOM_SONGS_AKUSTIK];
  }

  let candidates = pool.filter(s => !recentRandomSongs.includes(s));
  if (candidates.length === 0) {
    recentRandomSongs = [];
    candidates = pool;
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  recentRandomSongs.push(chosen);
  // Keep anti-repeat history buffer large (up to 60 songs) so songs don't repeat during a long stream
  if (recentRandomSongs.length > Math.min(60, Math.floor(pool.length * 0.75))) {
    recentRandomSongs.shift();
  }

  if (localSocket) {
    localSocket.emit('host-music-request', chosen);
    if (typeof showToast === 'function') {
      const cleanName = chosen.replace(/\s*official\s*audio/i, '').replace(/\s*acoustic/i, '').trim();
      showToast('Memutar acak: ' + cleanName, 2000);
    }
  }
};

async function fetchSongLyrics(song) {
  if (!song) return;
  const track = document.getElementById('musicLyricsTrack');
  const statusElem = document.getElementById('musicLyricsStatus');
  const badgeText = document.getElementById('musicLyricsBadgeText');

  currentLyricsData = [];
  currentLyricsIndex = -1;
  isLyricsLoading = true;

  if (track) {
    track.style.transform = 'translateY(0px)';
    track.innerHTML = `
      <div class="music-lyrics-empty">
        <i class="fa-solid fa-spinner fa-spin" style="color: #fe2c55;"></i>
        <span>Mencari lirik lagu...</span>
      </div>
    `;
  }
  if (statusElem) statusElem.textContent = 'Mencari lirik...';
  if (badgeText) badgeText.textContent = 'KARAOKE';

  const queryCandidates = [];
  if (song.originalQuery && song.originalQuery.trim().length > 2) {
    queryCandidates.push(cleanSongTitleForLyrics(song.title, song.originalQuery));
  }
  const cleanTitle = cleanSongTitleForLyrics(song.title);
  if (cleanTitle && !queryCandidates.includes(cleanTitle)) {
    queryCandidates.push(cleanTitle);
  }
  if (song.author && song.title) {
    const authorTitle = `${song.author} ${cleanTitle}`;
    if (!queryCandidates.includes(authorTitle)) {
      queryCandidates.push(authorTitle);
    }
  }

  let lyricsFound = null;

  for (const q of queryCandidates) {
    try {
      let res = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`, {
        signal: AbortSignal.timeout(4000)
      }).catch(() => null);

      if (!res || !res.ok) {
        res = await fetch(`/api/lyrics?q=${encodeURIComponent(q)}`, {
          signal: AbortSignal.timeout(4000)
        }).catch(() => null);
      }

      if (res && res.ok) {
        const items = await res.json();
        if (Array.isArray(items) && items.length > 0) {
          const songDur = parseDurationToSeconds(song.duration);
          
          // Prioritaskan hasil synced lyrics yang durasinya paling mendekati lagu YouTube
          const syncedItems = items.filter(item => item.syncedLyrics && item.syncedLyrics.trim().length > 0);
          if (syncedItems.length > 0) {
            syncedItems.sort((a, b) => {
              const diffA = Math.abs((a.duration || songDur) - songDur);
              const diffB = Math.abs((b.duration || songDur) - songDur);
              return diffA - diffB;
            });
            lyricsFound = { type: 'synced', data: syncedItems[0] };
            break;
          }

          const plainItems = items.filter(item => item.plainLyrics && item.plainLyrics.trim().length > 0);
          if (plainItems.length > 0 && !lyricsFound) {
            plainItems.sort((a, b) => {
              const diffA = Math.abs((a.duration || songDur) - songDur);
              const diffB = Math.abs((b.duration || songDur) - songDur);
              return diffA - diffB;
            });
            lyricsFound = { type: 'plain', data: plainItems[0] };
          }
        }
      }
    } catch (e) {
      console.warn('[Lyrics] Search candidate error for', q, e.message);
    }
  }

  isLyricsLoading = false;

  // Make sure we are still playing the same song
  if (activeMusic !== song) return;

  if (!lyricsFound) {
    if (track) {
      track.innerHTML = `
        <div class="music-lyrics-empty">
          <i class="fa-solid fa-music"></i>
          <span>Lirik tidak ditemukan / Instrumental</span>
        </div>
      `;
    }
    if (statusElem) statusElem.textContent = 'Instrumental / Teks -';
    if (badgeText) badgeText.textContent = 'INSTRUMENTAL';
    return;
  }

  if (lyricsFound.type === 'synced') {
    const item = lyricsFound.data;
    currentLyricsData = parseLRC(item.syncedLyrics);
    if (badgeText) badgeText.textContent = 'KARAOKE SYNCED';
    if (statusElem) {
      const art = item.artistName ? item.artistName.trim() : '';
      statusElem.textContent = art ? `${art}` : 'Lirik Tersinkron';
    }
  } else if (lyricsFound.type === 'plain') {
    const item = lyricsFound.data;
    const lines = item.plainLyrics.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const dur = parseDurationToSeconds(song.duration);
    const step = dur / (lines.length + 2);
    currentLyricsData = lines.map((text, idx) => ({
      time: (idx + 1) * step,
      text: text
    }));
    if (badgeText) badgeText.textContent = 'LIRIK TEKS';
    if (statusElem) {
      const art = item.artistName ? item.artistName.trim() : '';
      statusElem.textContent = art ? `${art}` : 'Lirik Teks';
    }
  }

  if (track && currentLyricsData.length > 0) {
    track.innerHTML = currentLyricsData.map((line, idx) => `
      <div class="music-lyric-line" id="lyricLine_${idx}" data-idx="${idx}" data-time="${line.time.toFixed(2)}" onclick="handleLyricLineTap(${idx}, event)" title="Klik saat mendengar lirik ini untuk sinkronisasi otomatis">
        ${escapeHTML(line.text)}
      </div>
    `).join('');
    initLyricsWheelScroll();
  }
}

let isLyricsManualHoverScroll = false;
let lyricsManualScrollY = 0;
let lyricsManualScrollTimer = null;

function initLyricsWheelScroll() {
  const scrollContainer = document.getElementById('musicLyricsScroll');
  const track = document.getElementById('musicLyricsTrack');
  if (!scrollContainer || !track || scrollContainer._wheelAttached) return;
  scrollContainer._wheelAttached = true;

  scrollContainer.addEventListener('wheel', (e) => {
    if (!currentLyricsData || currentLyricsData.length === 0) return;
    e.preventDefault();

    if (!isLyricsManualHoverScroll) {
      const currentTransform = track.style.transform;
      const match = currentTransform.match(/translateY\((-?\d+)px\)/);
      lyricsManualScrollY = match ? parseInt(match[1], 10) : 0;
    }

    isLyricsManualHoverScroll = true;
    lyricsManualScrollY -= e.deltaY * 0.45;

    const maxScroll = (scrollContainer.clientHeight / 2);
    const minScroll = (scrollContainer.clientHeight / 2) - track.scrollHeight;
    lyricsManualScrollY = Math.max(minScroll, Math.min(maxScroll, lyricsManualScrollY));

    track.style.transform = `translateY(${Math.round(lyricsManualScrollY)}px)`;

    clearTimeout(lyricsManualScrollTimer);
    lyricsManualScrollTimer = setTimeout(() => {
      isLyricsManualHoverScroll = false;
    }, 4500);
  }, { passive: false });
}

function updateLyricsSync(currTime) {
  if (!currentLyricsData || currentLyricsData.length === 0) return;
  const track = document.getElementById('musicLyricsTrack');
  const scrollContainer = document.getElementById('musicLyricsScroll');
  if (!track || !scrollContainer) return;

  // Terapkan fine-tuning offset waktu khusus lagu ini atau default 0
  const offset = getSongLyricsOffset(activeMusic);
  const adjustedTime = Math.max(0, currTime + offset);

  let newIndex = -1;
  for (let i = currentLyricsData.length - 1; i >= 0; i--) {
    if (adjustedTime >= currentLyricsData[i].time) {
      newIndex = i;
      break;
    }
  }

  if (newIndex === currentLyricsIndex) return;
  currentLyricsIndex = newIndex;

  const lines = track.querySelectorAll('.music-lyric-line');
  lines.forEach((lineElem, idx) => {
    lineElem.classList.remove('active', 'passed');
    if (idx === currentLyricsIndex) {
      lineElem.classList.add('active');
    } else if (idx < currentLyricsIndex) {
      lineElem.classList.add('passed');
    }
  });

  if (!isLyricsManualHoverScroll) {
    if (currentLyricsIndex >= 0 && lines[currentLyricsIndex]) {
      const activeElem = lines[currentLyricsIndex];
      const containerHeight = scrollContainer.clientHeight || 68;
      const targetY = (containerHeight / 2) - (activeElem.offsetTop + (activeElem.offsetHeight / 2));
      track.style.transform = `translateY(${Math.round(targetY)}px)`;
    } else {
      track.style.transform = 'translateY(0px)';
    }
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// 🖐️ DRAGGABLE MUSIC WIDGET (OBS / HOST CUSTOM POSITIONING)
// ═════════════════════════════════════════════════════════════════════════════

let isMusicWidgetDragInitialized = false;

function initDraggableMusicWidget() {
  const widget = document.getElementById('musicWidget');
  if (!widget || isMusicWidgetDragInitialized) return;
  isMusicWidgetDragInitialized = true;

  let isPointerDown = false;
  let hasDragged = false;
  let startX = 0;
  let startY = 0;
  let elemLeft = 0;
  let elemTop = 0;

  // Restore saved position on startup
  applySavedMusicWidgetPos();

  widget.addEventListener('pointerdown', (e) => {
    // Ignore drag if clicking inside buttons, inputs, selects, links, or textareas
    if (e.target.closest('button, input, select, a, textarea, .music-lyrics-quick-btn')) return;

    // Only respond to primary button (left click / touch)
    if (e.button !== undefined && e.button !== 0) return;

    isPointerDown = true;
    hasDragged = false;
    startX = e.clientX;
    startY = e.clientY;

    const rect = widget.getBoundingClientRect();
    elemLeft = rect.left;
    elemTop = rect.top;

    try {
      widget.setPointerCapture(e.pointerId);
    } catch(err) {}
  });

  widget.addEventListener('pointermove', (e) => {
    if (!isPointerDown) return;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!hasDragged) {
      if (Math.hypot(dx, dy) < 6) return; // Prevent accidental drag on simple tap/click
      hasDragged = true;
      widget.classList.add('is-dragging');
    }

    const margin = 8;
    const rect = widget.getBoundingClientRect();
    const widgetW = Math.round(rect.width) || widget.offsetWidth || 260;
    const widgetH = Math.round(rect.height) || widget.offsetHeight || 110;
    const maxLeft = Math.max(margin, window.innerWidth - widgetW - margin);
    const maxTop = Math.max(margin, window.innerHeight - widgetH - margin);

    const clampedX = Math.max(margin, Math.min(elemLeft + dx, maxLeft));
    const clampedY = Math.max(margin, Math.min(elemTop + dy, maxTop));

    widget.style.left = `${Math.round(clampedX)}px`;
    widget.style.top = `${Math.round(clampedY)}px`;
    widget.style.right = 'auto';
    widget.style.bottom = 'auto';
  });

  const onPointerUp = (e) => {
    if (!isPointerDown) return;
    isPointerDown = false;

    try {
      widget.releasePointerCapture(e.pointerId);
    } catch(err) {}

    widget.classList.remove('is-dragging');

    if (hasDragged) {
      const pos = {
        left: widget.style.left,
        top: widget.style.top
      };
      localStorage.setItem('music_widget_custom_pos', JSON.stringify(pos));
    }
    hasDragged = false;
  };

  widget.addEventListener('pointerup', onPointerUp);
  widget.addEventListener('pointercancel', onPointerUp);

  // Keep clamped to viewport on window resize
  window.addEventListener('resize', () => {
    applySavedMusicWidgetPos();
  });
}

function applySavedMusicWidgetPos() {
  const widget = document.getElementById('musicWidget');
  if (!widget) return;
  try {
    const saved = localStorage.getItem('music_widget_custom_pos');
    if (saved) {
      const pos = JSON.parse(saved);
      if (pos && pos.left && pos.top) {
        const pLeft = parseFloat(pos.left);
        const pTop = parseFloat(pos.top);
        if (!isNaN(pLeft) && !isNaN(pTop)) {
          const margin = 8;
          const rect = widget.getBoundingClientRect();
          const widgetW = Math.round(rect.width) || widget.offsetWidth || 260;
          const widgetH = Math.round(rect.height) || widget.offsetHeight || 110;
          const maxLeft = Math.max(margin, window.innerWidth - widgetW - margin);
          const maxTop = Math.max(margin, window.innerHeight - widgetH - margin);
          const clampedX = Math.max(margin, Math.min(pLeft, maxLeft));
          const clampedY = Math.max(margin, Math.min(pTop, maxTop));

          widget.style.left = `${Math.round(clampedX)}px`;
          widget.style.top = `${Math.round(clampedY)}px`;
          widget.style.right = 'auto';
          widget.style.bottom = 'auto';
          return;
        }
      }
    }
  } catch(e) {}

  // Fallback to default stylesheet bottom/right position
  widget.style.left = '';
  widget.style.top = '';
  widget.style.right = '';
  widget.style.bottom = '';
}

window.resetMusicWidgetPos = function() {
  localStorage.removeItem('music_widget_custom_pos');
  const widget = document.getElementById('musicWidget');
  if (widget) {
    widget.style.left = '';
    widget.style.top = '';
    widget.style.right = '';
    widget.style.bottom = '';
  }
  if (typeof showToast === 'function') {
    showToast('Posisi pemutar musik direset ke kanan bawah!', 2000);
  }
};

function showMusicNotif(requesterName, title) {
  const container = document.getElementById('musicNotifContainer');
  const widget = document.getElementById('musicWidget');
  if (!container) return;

  if (widget) {
    widget.classList.add('has-docked-notif');
    try {
      const rect = widget.getBoundingClientRect();
      if (rect.top < 45) {
        container.style.top = 'auto';
        container.style.bottom = '-38px';
      } else {
        container.style.top = '-38px';
        container.style.bottom = 'auto';
      }
    } catch(e) {}
  }

  // Bunyikan SFX Radio FM Tuning & DJ Cue saat request masuk (hanya jika diaktifkan)
  if (musicSettings.radioSFX !== false && window.sounds && typeof window.sounds.playRadioRequest === 'function') {
    window.sounds.playRadioRequest();
  }
  
  // Prevent flooding: limit to 1 active notification by clearing the container first
  container.innerHTML = '';
  
  const notif = document.createElement('div');
  notif.className = 'music-notif';
  
  const cleanName = escapeHTML((requesterName || 'Viewer').replace(/[<>]/g, '').replace(/^@+/, '').trim());
  const cleanTitle = escapeHTML(cleanSongTitleForLyrics(title, title) || title);

  notif.innerHTML = `
    <span class="music-notif-icon"><i class="fa-solid fa-music"></i></span>
    <div class="music-notif-content">
      <span class="music-notif-user">@${cleanName}</span>
      <span class="music-notif-action">request:</span>
      <span class="music-notif-title" title="${cleanTitle}">${cleanTitle}</span>
      <span class="music-notif-badge">Masuk Antrian</span>
    </div>
  `;
  
  container.appendChild(notif);
  
  setTimeout(() => {
    if (notif.parentNode === container) {
      container.removeChild(notif);
    }
    if (container.children.length === 0 && widget) {
      widget.classList.remove('has-docked-notif');
    }
  }, 3100);
}

let lastMusicFollowerWarningTime = 0;
function showMusicFollowerWarningNotif(requesterName) {
  if (typeof isOcrSafeMode !== 'undefined' && isOcrSafeMode) return;
  const now = Date.now();
  if (now - lastMusicFollowerWarningTime < 4500) return; // Cooldown 4.5 detik cegah spam
  lastMusicFollowerWarningTime = now;

  const container = document.getElementById('musicNotifContainer');
  const widget = document.getElementById('musicWidget');
  if (!container) return;

  if (widget) {
    widget.classList.add('has-docked-notif');
    try {
      const rect = widget.getBoundingClientRect();
      if (rect.top < 45) {
        container.style.top = 'auto';
        container.style.bottom = '-38px';
      } else {
        container.style.top = '-38px';
        container.style.bottom = 'auto';
      }
    } catch(e) {}
  }

  if (window.sounds && typeof window.sounds.playPop === 'function') {
    try { window.sounds.playPop(); } catch(e) {}
  }

  container.innerHTML = '';
  const notif = document.createElement('div');
  notif.className = 'music-notif music-notif-warning';

  const cleanName = escapeHTML((requesterName || 'Viewer').replace(/[<>]/g, '').replace(/^@+/, '').trim());
  notif.innerHTML = `
    <span class="music-notif-icon" style="color: #f43f5e;"><i class="fa-solid fa-user-lock"></i></span>
    <div class="music-notif-content">
      <span class="music-notif-user">@${cleanName}</span>
      <span class="music-notif-action">Follow live dulu untuk request lagu!</span>
    </div>
  `;

  container.appendChild(notif);

  setTimeout(() => {
    if (notif.parentNode === container) {
      container.removeChild(notif);
    }
    if (container.children.length === 0 && widget) {
      widget.classList.remove('has-docked-notif');
    }
  }, 3200);
}

let lastMusicCooldownWarningTime = 0;
function showMusicCooldownWarningNotif(requesterName, remainingSec) {
  const now = Date.now();
  if (now - lastMusicCooldownWarningTime < 3000) return; // Cooldown notifikasi cegah spam
  lastMusicCooldownWarningTime = now;

  const container = document.getElementById('musicNotifContainer');
  const widget = document.getElementById('musicWidget');
  if (!container) return;

  if (widget) {
    widget.classList.add('has-docked-notif');
    try {
      const rect = widget.getBoundingClientRect();
      if (rect.top < 45) {
        container.style.top = 'auto';
        container.style.bottom = '-38px';
      } else {
        container.style.top = '-38px';
        container.style.bottom = 'auto';
      }
    } catch(e) {}
  }

  if (window.sounds && typeof window.sounds.playPop === 'function') {
    try { window.sounds.playPop(); } catch(e) {}
  }

  container.innerHTML = '';
  const notif = document.createElement('div');
  notif.className = 'music-notif music-notif-cooldown';

  const cleanName = escapeHTML((requesterName || 'Viewer').replace(/[<>]/g, '').replace(/^@+/, '').trim());
  notif.innerHTML = `
    <span class="music-notif-icon" style="color: #f59e0b;"><i class="fa-solid fa-hourglass-half"></i></span>
    <div class="music-notif-content">
      <span class="music-notif-user">@${cleanName}</span>
      <span class="music-notif-action">Tunggu ${remainingSec}d lagi untuk request!</span>
    </div>
  `;

  container.appendChild(notif);

  setTimeout(() => {
    if (notif.parentNode === container) {
      container.removeChild(notif);
    }
    if (container.children.length === 0 && widget) {
      widget.classList.remove('has-docked-notif');
    }
  }, 3200);
}

let lastMusicLimitWarningTime = 0;
function showMusicUserLimitWarningNotif(requesterName, maxUser) {
  const now = Date.now();
  if (now - lastMusicLimitWarningTime < 3000) return; // Anti-spam jeda notifikasi
  lastMusicLimitWarningTime = now;

  const container = document.getElementById('musicNotifContainer');
  const widget = document.getElementById('musicWidget');
  if (!container) return;

  if (widget) {
    widget.classList.add('has-docked-notif');
    try {
      const rect = widget.getBoundingClientRect();
      if (rect.top < 45) {
        container.style.top = 'auto';
        container.style.bottom = '-38px';
      } else {
        container.style.top = '-38px';
        container.style.bottom = 'auto';
      }
    } catch(e) {}
  }

  if (window.sounds && typeof window.sounds.playPop === 'function') {
    try { window.sounds.playPop(); } catch(e) {}
  }

  container.innerHTML = '';
  const notif = document.createElement('div');
  notif.className = 'music-notif music-notif-limit';

  const cleanName = escapeHTML((requesterName || 'Viewer').replace(/[<>]/g, '').replace(/^@+/, '').trim());
  notif.innerHTML = `
    <span class="music-notif-icon" style="color: #38bdf8;"><i class="fa-solid fa-list-check"></i></span>
    <div class="music-notif-content">
      <span class="music-notif-user">@${cleanName}</span>
      <span class="music-notif-action">Limit request penuh (maks ${maxUser || 2} lagu)!</span>
    </div>
  `;

  container.appendChild(notif);

  setTimeout(() => {
    if (notif.parentNode === container) {
      container.removeChild(notif);
    }
    if (container.children.length === 0 && widget) {
      widget.classList.remove('has-docked-notif');
    }
  }, 3200);
}

let lastMusicGlobalFullWarningTime = 0;
function showMusicGlobalFullWarningNotif(requesterName, maxGlobal) {
  const now = Date.now();
  if (now - lastMusicGlobalFullWarningTime < 3000) return; // Anti-spam jeda notifikasi
  lastMusicGlobalFullWarningTime = now;

  const container = document.getElementById('musicNotifContainer');
  const widget = document.getElementById('musicWidget');
  if (!container) return;

  if (widget) {
    widget.classList.add('has-docked-notif');
    try {
      const rect = widget.getBoundingClientRect();
      if (rect.top < 45) {
        container.style.top = 'auto';
        container.style.bottom = '-38px';
      } else {
        container.style.top = '-38px';
        container.style.bottom = 'auto';
      }
    } catch(e) {}
  }

  if (window.sounds && typeof window.sounds.playPop === 'function') {
    try { window.sounds.playPop(); } catch(e) {}
  }

  container.innerHTML = '';
  const notif = document.createElement('div');
  notif.className = 'music-notif music-notif-full';

  const cleanName = escapeHTML((requesterName || 'Penonton').replace(/[<>]/g, '').replace(/^@+/, '').trim());
  notif.innerHTML = `
    <span class="music-notif-icon" style="color: #f43f5e;"><i class="fa-solid fa-compact-disc"></i></span>
    <div class="music-notif-content">
      <span class="music-notif-user">@${cleanName}</span>
      <span class="music-notif-action">Antrian lagu penuh (maks ${maxGlobal || 20} lagu)!</span>
    </div>
  `;

  container.appendChild(notif);

  setTimeout(() => {
    if (notif.parentNode === container) {
      container.removeChild(notif);
    }
    if (container.children.length === 0 && widget) {
      widget.classList.remove('has-docked-notif');
    }
  }, 3200);
}

function onPlayerStateChange(event) {
  const vinyl = document.getElementById('musicVinyl');
  const eq = document.getElementById('musicEqualizer');
  const headerEq = document.getElementById('musicHeaderEqualizer');
  
  // If the video ends (state 0), play the next one
  if (event.data == YT.PlayerState.ENDED) {
    ytPlayAttempts = 0;
    if (vinyl) vinyl.classList.remove('playing');
    if (eq) eq.classList.remove('playing');
    if (headerEq) headerEq.classList.remove('playing');
    clearInterval(musicProgressInterval);
    
    playNextMusic();
  }
  
  if (event.data == YT.PlayerState.PLAYING) {
    ytPlayAttempts = 0;
    if (vinyl) vinyl.classList.add('playing');
    if (eq) eq.classList.add('playing');
    if (headerEq) headerEq.classList.add('playing');
    broadcastMusicState(false);
    
    let progressSyncTick = 0;
    clearInterval(musicProgressInterval);
    musicProgressInterval = setInterval(() => {
      if (ytPlayer && ytPlayer.getCurrentTime && ytPlayer.getDuration) {
        const curr = ytPlayer.getCurrentTime();
        const total = ytPlayer.getDuration();
        const timeStr = `${formatMusicTime(curr)} / ${formatMusicTime(total)}`;
        const progElem = document.getElementById('musicTimeProgress');
        if (progElem) progElem.textContent = timeStr;
        
        const fill = document.getElementById('musicProgressFill');
        if (fill && total > 0) {
          fill.style.width = `${(curr / total) * 100}%`;
        }

        // Real-time Spotify playlist row sync
        const spotifyDuration = document.getElementById('spotifyActiveDuration');
        if (spotifyDuration) spotifyDuration.textContent = timeStr;
        const spotifyFill = document.getElementById('spotifyActiveProgressFill');
        if (spotifyFill && total > 0) {
          spotifyFill.style.width = `${(curr / total) * 100}%`;
        }

        // Real-time Synced Karaoke Lyrics Update
        updateLyricsSync(curr);

        // Sync timeline to dashboard every 1 second (4 ticks of 250ms)
        progressSyncTick++;
        if (progressSyncTick % 4 === 0) {
          broadcastMusicState(false);
        }
      }
    }, 250);
  } else {
    if (vinyl) vinyl.classList.remove('playing');
    if (eq) eq.classList.remove('playing');
    clearInterval(musicProgressInterval);
    if (event.data == YT.PlayerState.PAUSED) {
      broadcastMusicState(true);
    }
  }

  // If video is cued/paused but not playing, force play only if music should be playing (max 3 attempts)
  if (event.data == YT.PlayerState.CUED || event.data == YT.PlayerState.PAUSED) {
    if (!isMusicPlaying || !activeMusic) return; // Prevent looping when queue is empty or stopped

    if (ytPlayAttempts < 3) {
      ytPlayAttempts++;
      setTimeout(() => {
        try { 
          if (isMusicPlaying && activeMusic) ytPlayer.playVideo(); 
        } catch(e) {}
      }, 500);
    } else {
      console.warn("[Music] Autoplay blocked by browser. User interaction required.");
      if (typeof showToast === 'function') {
        showToast("Tolong KLIK layar game 1x agar musik bisa berbunyi!", 5000);
      }
    }
  }
}

function onPlayerError(event) {
  console.warn('[Music] YouTube player error:', event.data);
  
  // Try fallback candidates if available (e.g. lyrics/covers instead of embed-restricted official videos)
  if (activeMusic && activeMusic.candidates && activeMusic.candidates.length > 1) {
    activeMusic.candidates.shift(); // Remove the failed one
    const nextCandidate = activeMusic.candidates[0];
    if (nextCandidate) {
      console.log(`[Music] Trying fallback candidate: ${nextCandidate.title} (${nextCandidate.videoId})`);
      document.getElementById('musicThumb').src = nextCandidate.thumbnail || 'assets/bg_nature.png';
      document.getElementById('musicTitle').textContent = nextCandidate.title;
      const progElem = document.getElementById('musicTimeProgress');
      if (progElem) progElem.textContent = `0:00 / ${nextCandidate.duration || '0:00'}`;
      const fill = document.getElementById('musicProgressFill');
      if (fill) fill.style.width = '0%';
      const spotifyDur = document.getElementById('spotifyActiveDuration');
      if (spotifyDur) spotifyDur.textContent = `0:00 / ${nextCandidate.duration || '0:00'}`;
      const spotifyProg = document.getElementById('spotifyActiveProgressFill');
      if (spotifyProg) spotifyProg.style.width = '0%';
      
      if (ytPlayer && ytPlayer.loadVideoById) {
        ytPlayer.loadVideoById(nextCandidate.videoId);
      }
      fetchSongLyrics(nextCandidate);
      return;
    }
  }
  
  // Skip to next song on error (e.g. restricted/unavailable video)
  setTimeout(() => playNextMusic(), 1000);
}

function broadcastMusicState(isPausedOverride) {
  if (!localSocket) return;
  try {
    let isPaused = false;
    let currTime = 0;
    let totalDur = 0;
    if (ytPlayer) {
      if (typeof ytPlayer.getPlayerState === 'function') {
        const st = ytPlayer.getPlayerState();
        isPaused = (isPausedOverride !== undefined) ? isPausedOverride : (st === 2);
      }
      if (typeof ytPlayer.getCurrentTime === 'function') currTime = Math.floor(ytPlayer.getCurrentTime() || 0);
      if (typeof ytPlayer.getDuration === 'function') totalDur = Math.floor(ytPlayer.getDuration() || 0);
    }
    const statePayload = {
      isPlaying: isMusicPlaying && !!activeMusic,
      isPaused: isPaused,
      activeMusic: activeMusic ? {
        videoId: activeMusic.videoId,
        title: activeMusic.title,
        author: activeMusic.author || "",
        thumbnail: activeMusic.thumbnail || "assets/bg_nature.png",
        duration: activeMusic.duration || "",
        requesterName: activeMusic.requesterName || "Host",
        requesterImg: activeMusic.requesterImg || ""
      } : null,
      queue: (musicQueue || []).map(m => ({
        videoId: m.videoId,
        title: m.title,
        author: m.author || "",
        thumbnail: m.thumbnail || "assets/bg_nature.png",
        duration: m.duration || "",
        requesterName: m.requesterName || "Viewer"
      })),
      volume: (typeof musicSettings !== 'undefined' && typeof musicSettings.volume === 'number') ? musicSettings.volume : 50,
      currentTime: currTime,
      totalDuration: totalDur,
      formattedTime: `${formatMusicTime(currTime)} / ${activeMusic?.duration || formatMusicTime(totalDur)}`
    };
    localSocket.emit("music-state-update", statePayload);
  } catch(e) {
    console.error('[Music] Error broadcasting music state:', e);
  }
}
window.broadcastMusicState = broadcastMusicState;

function playNextMusic() {
  if (!ytPlayerReady || !ytPlayer || !ytPlayer.loadVideoById) {
    // If API isn't ready yet, retry in 500ms
    setTimeout(playNextMusic, 500);
    return;
  }

  const hostSkipBtn = document.getElementById('hostSkipBtn');
  
  if (musicQueue.length === 0) {
    isMusicPlaying = false;
    activeMusic = null;
    currentLyricsData = [];
    currentLyricsIndex = -1;
    resetLyricsUI();
    updateLyricsOffsetUI();
    document.getElementById('musicWidget').classList.remove('show');
    if (hostSkipBtn) hostSkipBtn.style.display = 'none';
    if (window.sounds) window.sounds.stopRadioAmbiance();
    if (ytPlayer && ytPlayer.stopVideo) {
      try { ytPlayer.stopVideo(); } catch(e) {}
    }
    broadcastMusicState();
    return;
  }
  
  isMusicPlaying = true;
  if (hostSkipBtn) hostSkipBtn.style.display = 'flex';
  
  activeMusic = musicQueue.shift();
  updateMusicQueueUI();
  updateLyricsOffsetUI();
  fetchSongLyrics(activeMusic);
  
  document.getElementById('musicThumb').src = activeMusic.thumbnail || 'assets/bg_nature.png';
  document.getElementById('musicTitle').textContent = activeMusic.title;
  document.getElementById('musicRequester').textContent = activeMusic.requesterName || 'user';
  
  const progElem = document.getElementById('musicTimeProgress');
  if (progElem) progElem.textContent = `0:00 / ${activeMusic.duration || '0:00'}`;
  
  const fill = document.getElementById('musicProgressFill');
  if (fill) fill.style.width = '0%';

  const spotifyDur = document.getElementById('spotifyActiveDuration');
  if (spotifyDur) spotifyDur.textContent = `0:00 / ${activeMusic.duration || '0:00'}`;
  const spotifyProg = document.getElementById('spotifyActiveProgressFill');
  if (spotifyProg) spotifyProg.style.width = '0%';
  
  document.getElementById('musicWidget').classList.add('show');
  
  if (window.sounds && musicSettings.radioAmbiance) {
    window.sounds.startRadioAmbiance();
  }

  if (ytPlayer && ytPlayer.loadVideoById) {
    ytPlayer.unMute();
    ytPlayer.setVolume(musicSettings.volume);
    ytPlayer.loadVideoById(activeMusic.videoId);
  }
  broadcastMusicState();
}
