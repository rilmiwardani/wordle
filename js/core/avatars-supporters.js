const DEFAULT_HOST_AVATAR = 'data:image/svg+xml;utf8,' + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="hostGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fe2c55"/>
      <stop offset="50%" stop-color="#8b5cf6"/>
      <stop offset="100%" stop-color="#06b6d4"/>
    </linearGradient>
  </defs>
  <circle cx="50" cy="50" r="50" fill="url(#hostGrad)"/>
  <circle cx="50" cy="38" r="18" fill="#ffffff"/>
  <path d="M22 84c0-15.5 12.5-28 28-28s28 12.5 28 28z" fill="#ffffff"/>
  <path d="M30 38c0-11 9-20 20-20s20 9 20 20" fill="none" stroke="#1e1b4b" stroke-width="4.5" stroke-linecap="round"/>
  <rect x="25" y="32" width="8" height="14" rx="4" fill="#1e1b4b"/>
  <rect x="67" y="32" width="8" height="14" rx="4" fill="#1e1b4b"/>
  <path d="M32 44c2 7 8 9 15 9" fill="none" stroke="#1e1b4b" stroke-width="3" stroke-linecap="round"/>
  <circle cx="48" cy="53" r="3.5" fill="#fe2c55"/>
</svg>`.trim());

const DICT_TOP_ICON = 'data:image/svg+xml;utf8,' + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="dictTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#0369a1"/>
    </linearGradient>
  </defs>
  <circle cx="50" cy="50" r="50" fill="url(#dictTopGrad)"/>
  <rect x="24" y="24" width="52" height="52" rx="8" fill="#ffffff" opacity="0.15"/>
  <path d="M28 32h20a4 4 0 0 1 4 4v34a4 4 0 0 0-4-4H28z" fill="#ffffff"/>
  <path d="M72 32H52a4 4 0 0 0-4 4v34a4 4 0 0 1 4-4h20z" fill="#f1f5f9"/>
  <circle cx="70" cy="28" r="14" fill="#f59e0b" stroke="#0369a1" stroke-width="2"/>
  <text x="70" y="34" font-size="16" font-family="sans-serif" font-weight="900" fill="#ffffff" text-anchor="middle">A</text>
</svg>`.trim());

const DICT_BOTTOM_ICON = 'data:image/svg+xml;utf8,' + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="dictBottomGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6366f1"/>
      <stop offset="100%" stop-color="#4338ca"/>
    </linearGradient>
  </defs>
  <circle cx="50" cy="50" r="50" fill="url(#dictBottomGrad)"/>
  <rect x="24" y="24" width="52" height="52" rx="8" fill="#ffffff" opacity="0.15"/>
  <path d="M28 32h20a4 4 0 0 1 4 4v34a4 4 0 0 0-4-4H28z" fill="#ffffff"/>
  <path d="M72 32H52a4 4 0 0 0-4 4v34a4 4 0 0 1 4-4h20z" fill="#f1f5f9"/>
  <circle cx="70" cy="72" r="14" fill="#ec4899" stroke="#4338ca" stroke-width="2"/>
  <text x="70" y="78" font-size="16" font-family="sans-serif" font-weight="900" fill="#ffffff" text-anchor="middle">Z</text>
</svg>`.trim());

let liveHostAvatar = null;

function getHostAvatar() {
  try {
    const saved = localStorage.getItem('host_avatar_url');
    if (saved && saved.trim()) return saved.trim();
  } catch(e) {}
  if (liveHostAvatar && liveHostAvatar.trim()) return liveHostAvatar.trim();
  try {
    const liveSaved = localStorage.getItem('tiktok_live_host_avatar');
    if (liveSaved && liveSaved.trim()) return liveSaved.trim();
  } catch(e) {}
  return DEFAULT_HOST_AVATAR;
}

function setHostAvatar(url) {
  const clean = (url || '').trim();
  if (clean) {
    localStorage.setItem('host_avatar_url', clean);
  } else {
    localStorage.removeItem('host_avatar_url');
  }
  syncHostAvatarUI();
  if (typeof showToast === 'function') {
    showToast(clean ? 'Foto profil Host berhasil diperbarui!' : 'Avatar Host dikembalikan ke default.', 2000);
  }
}

function setLiveHostAvatar(url, notify = false) {
  if (!url || typeof url !== 'string' || !url.trim()) return;
  const clean = url.trim();
  const prev = liveHostAvatar || localStorage.getItem('tiktok_live_host_avatar');
  liveHostAvatar = clean;
  try { localStorage.setItem('tiktok_live_host_avatar', clean); } catch(e) {}
  syncHostAvatarUI();
  if (notify && prev !== clean && typeof showToast === 'function') {
    showToast('📸 Foto profil TikTok Live Host terdeteksi!', 2000);
  }
}

function useCurrentLiveHostAvatar() {
  const liveUrl = liveHostAvatar || localStorage.getItem('tiktok_live_host_avatar');
  if (liveUrl) {
    setHostAvatar(liveUrl);
    const input = document.getElementById('hostAvatarUrlInput');
    if (input) input.value = liveUrl;
    if (typeof showToast === 'function') {
      showToast('✅ Foto profil live TikTok berhasil dipasang sebagai Avatar Host!', 2500);
    }
  } else {
    if (typeof showToast === 'function') {
      showToast('⚠️ Belum ada foto profil live TikTok terdeteksi. Hubungkan ke Live terlebih dahulu!', 3000);
    }
  }
}

function syncHostAvatarUI() {
  const current = getHostAvatar();
  const isCustom = !!(localStorage.getItem('host_avatar_url') && localStorage.getItem('host_avatar_url').trim());
  const isLive = !isCustom && !!(liveHostAvatar || localStorage.getItem('tiktok_live_host_avatar'));
  
  const preview = document.getElementById('hostAvatarPreview');
  if (preview) {
    preview.src = current;
    preview.onerror = function() { this.onerror = null; this.src = DEFAULT_HOST_AVATAR; };
  }
  
  const input = document.getElementById('hostAvatarUrlInput');
  if (input && !input.matches(':focus')) {
    input.value = isCustom ? localStorage.getItem('host_avatar_url').trim() : (isLive ? (liveHostAvatar || localStorage.getItem('tiktok_live_host_avatar')) : '');
  }

  const loginInput = document.getElementById('loginHostAvatarInput');
  if (loginInput && !loginInput.matches(':focus')) {
    loginInput.value = isCustom ? localStorage.getItem('host_avatar_url').trim() : '';
  }

  const bottomHostAvatar = document.getElementById('bottomHostAvatarImg');
  if (bottomHostAvatar) {
    bottomHostAvatar.src = current;
    bottomHostAvatar.onerror = function() { this.onerror = null; this.src = DEFAULT_HOST_AVATAR; };
  }
}

function saveHostAvatarFromInput() {
  const input = document.getElementById('hostAvatarUrlInput');
  if (input) {
    setHostAvatar(input.value);
  }
}

function resetHostAvatarDefault() {
  setHostAvatar('');
}

function toggleHostAvatarQuickModal(e) {
  if (e) e.stopPropagation();
  const currentUrl = localStorage.getItem('host_avatar_url') || '';
  const newUrl = prompt('Masukkan URL foto profil / avatar external untuk Host:\n(Bisa link Discord, Imgur, TikTok CDN, atau link web apa saja. Kosongkan untuk kembali ke default)', currentUrl);
  if (newUrl !== null) {
    setHostAvatar(newUrl);
  }
}

window.getHostAvatar = getHostAvatar;
window.setHostAvatar = setHostAvatar;
window.setLiveHostAvatar = setLiveHostAvatar;
window.useCurrentLiveHostAvatar = useCurrentLiveHostAvatar;
window.syncHostAvatarUI = syncHostAvatarUI;
window.saveHostAvatarFromInput = saveHostAvatarFromInput;
window.resetHostAvatarDefault = resetHostAvatarDefault;
window.toggleHostAvatarQuickModal = toggleHostAvatarQuickModal;

const DEFAULT_VIEWER_AVATAR = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
  + '<circle cx="50" cy="50" r="50" fill="#273244"/>'
  + '<circle cx="50" cy="38" r="17" fill="#e2e8f0"/>'
  + '<path d="M22 84c0-15 12.5-26 28-26s28 11 28 26z" fill="#e2e8f0"/>'
  + '</svg>'
);

const VIEWER_AVATAR_PALETTE = [
  '#d97706', '#0f766e', '#2563eb', '#be123c',
  '#15803d', '#4338ca', '#b45309', '#0369a1'
];
const viewerFallbackSvgCache = {};
const avatarMirrorsCache = {};
const failedAvatarUrlSet = new Set();

function isUnsupportedAvatarUrl(url) {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  if (lower.includes('bg_nature.png') || lower.includes('default-avatar.png') || lower.includes('default_avatar.png')) {
    return true;
  }
  const base = lower.split('?')[0];
  if (base.endsWith('.heic') || base.endsWith('.heif') || base.includes('.heic~') || base.includes('.heif~')) {
    return true;
  }
  return false;
}

// ─── Grapheme-Aware Nickname Sanitizer (Opsi B: izinkan emoji umum + bendera utuh, filter link/nomor panjang/emoji sensitif/STOPWORDS) ───
const _NICK_GRAPHEME_SEGMENTER = (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function')
  ? new Intl.Segmenter('id', { granularity: 'grapheme' })
  : null;

const _SENSITIVE_EMOJI_BASES = new Set([
  '🔫', '🔪', '🗡', '⚔', '💣', '🧨', '🩸', '💉', '💊', '🚬',
  '🔞', '🖕', '🍆', '🍑', '🎰', '☠', '💀', '⚰', '🪦', '💩'
]);

const _NICK_URL_RE = /(?:https?:\/\/|www\.|[a-z0-9-]{2,}\.(?:com|net|org|id|co|xyz|site|vip|win|bet|gg|me|link|ly|ee|to|io|shop|store|online|live|tv|cc|top|pro|info|biz|club|fun)(?:\b|\/|$))/i;
const _NICK_PROMO_RE = /\b(?:wa\.?me|t\.?me|bit\.?ly|linktr\.?ee|chat\s*wa|hub\s*wa|dm\s*ig|link\s*bio|slot\s*\d{2,}|(?:gacor|maxwin|judol|togel)\d*)\b/i;
const _NICK_LONG_DIGITS_RE = /(?:\+?\d[\s.\-_()]*){7,}/;
const _NICK_EMOJI_CLUSTER_RE = /\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]{2}/u;

function splitGraphemes(str) {
  const s = String(str || '');
  if (!s) return [];
  if (_NICK_GRAPHEME_SEGMENTER) {
    const out = [];
    for (const seg of _NICK_GRAPHEME_SEGMENTER.segment(s)) {
      out.push(seg.segment);
    }
    return out;
  }
  // Fallback: keep Regional Indicator flag pairs intact
  const matched = s.match(/[\u{1F1E6}-\u{1F1FF}]{2}|./gu);
  return matched || Array.from(s);
}

function truncateGraphemes(str, maxGraphemes, ellipsis = '…') {
  const s = String(str || '');
  const limit = Math.max(1, parseInt(maxGraphemes, 10) || 10);
  const clusters = splitGraphemes(s);
  if (clusters.length <= limit) return s;
  const keep = ellipsis ? Math.max(1, limit - 1) : limit;
  return clusters.slice(0, keep).join('') + (ellipsis || '');
}

function getSafeNameInitials(name, fallbackId, maxChars = 2) {
  const cap = Math.max(1, parseInt(maxChars, 10) || 2);
  const pick = (raw) => String(raw || '').replace(/^@+/, '').replace(/[^a-zA-Z0-9]/g, '');
  const primary = pick(name);
  if (primary) return primary.slice(0, cap).toUpperCase();
  const secondary = pick(fallbackId);
  if (secondary) return secondary.slice(0, cap).toUpperCase();
  return 'P';
}

function _isUnsafeNicknameText(text) {
  if (!text) return false;
  if (_NICK_URL_RE.test(text) || _NICK_PROMO_RE.test(text) || _NICK_LONG_DIGITS_RE.test(text)) {
    return true;
  }
  if ((typeof isBadWordsFilterOn === 'undefined' || isBadWordsFilterOn)
      && typeof STOPWORDS !== 'undefined' && Array.isArray(STOPWORDS) && STOPWORDS.length > 0) {
    const tokens = text.toLowerCase().split(/[^a-z0-9]+/).filter(t => t.length >= 3);
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      const baseTok = tok.replace(/\d+$/, '');
      if (STOPWORDS.includes(tok) || (baseTok.length >= 3 && STOPWORDS.includes(baseTok))) return true;
    }
  }
  return false;
}

function _filterNicknameEmojis(text, maxEmojis) {
  const clusters = splitGraphemes(text);
  let emojiKept = 0;
  const out = [];
  for (let i = 0; i < clusters.length; i++) {
    const cl = clusters[i];
    const base = cl.replace(/\uFE0F/g, '');
    let isSensitive = false;
    for (const bad of _SENSITIVE_EMOJI_BASES) {
      if (base.indexOf(bad) !== -1) { isSensitive = true; break; }
    }
    if (isSensitive) continue;

    if (_NICK_EMOJI_CLUSTER_RE.test(cl)) {
      if (emojiKept < maxEmojis) {
        out.push(cl);
        emojiKept++;
      }
      continue;
    }
    out.push(cl);
  }
  return out.join('').replace(/\s+/g, ' ').trim();
}

function _makeSafePlayerTag(seedStr) {
  const s = String(seedStr || 'viewer');
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h) + s.charCodeAt(i);
    h |= 0;
  }
  return 'Pemain #' + ((Math.abs(h) % 90) + 10);
}

function sanitizeDisplayNickname(rawName, fallbackId, opts) {
  const cfg = opts || {};
  const maxLen = Math.max(4, parseInt(cfg.maxLen, 10) || 14);
  const maxEmojis = Number.isFinite(cfg.maxEmojis) ? cfg.maxEmojis : 2;
  const cleanCtrl = (v) => String(v || '')
    .replace(/[\u0000-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const candidate = cleanCtrl(rawName);
  const fallbackClean = cleanCtrl(String(fallbackId || '').replace(/^@+/, ''));

  let chosen = '';
  if (candidate && !_isUnsafeNicknameText(candidate)) {
    chosen = _filterNicknameEmojis(candidate, maxEmojis);
  }
  if (!chosen && fallbackClean && !_isUnsafeNicknameText(fallbackClean)) {
    chosen = _filterNicknameEmojis(fallbackClean, maxEmojis);
  }
  if (!chosen) {
    chosen = _makeSafePlayerTag(fallbackId || rawName);
  }
  return truncateGraphemes(chosen, maxLen, '');
}

window.splitGraphemes = splitGraphemes;
window.truncateGraphemes = truncateGraphemes;
window.getSafeNameInitials = getSafeNameInitials;
window.sanitizeDisplayNickname = sanitizeDisplayNickname;

// Preload local Twemoji Country Flags font early so first Canvas frame renders colored flags immediately on Windows
if (typeof document !== 'undefined' && document.fonts && typeof document.fonts.load === 'function') {
  try {
    document.fonts.load('800 12px "Twemoji Country Flags"', '🇮🇩').catch(function() {});
    document.fonts.load('800 12px Outfit', '🇮🇩').catch(function() {});
  } catch (e) {}
}

function makeViewerInitialsAvatar(name) {
  const clean = String(name || '').replace(/^@+/, '').replace(/[\uD800-\uDFFF]/g, '').trim();
  if (!clean || /^(sistem|system|fibble|target sblm|kata awal|belum ada|—|-|anon|unknown)$/i.test(clean)) {
    return DEFAULT_VIEWER_AVATAR;
  }
  const cacheKey = clean.toLowerCase();
  if (viewerFallbackSvgCache[cacheKey]) return viewerFallbackSvgCache[cacheKey];

  const words = clean.split(/\s+/).filter(Boolean);
  let initials = '';
  for (let i = 0; i < words.length && initials.length < 2; i++) {
    const letters = words[i].replace(/[^a-zA-Z0-9\u00C0-\u024F]/g, '');
    if (letters) initials += letters.charAt(0).toUpperCase();
  }
  if (!initials) {
    // Nickname hanya emoji/simbol tanpa huruf Latin: pakai siluet bersih (bebas lone-surrogate & bebas emoji Unicode)
    viewerFallbackSvgCache[cacheKey] = DEFAULT_VIEWER_AVATAR;
    return DEFAULT_VIEWER_AVATAR;
  }

  let hash = 0;
  for (let i = 0; i < cacheKey.length; i++) {
    hash = ((hash << 5) - hash) + cacheKey.charCodeAt(i);
    hash |= 0;
  }
  const bg = VIEWER_AVATAR_PALETTE[Math.abs(hash) % VIEWER_AVATAR_PALETTE.length];
  const safeText = initials.replace(/[<>&"'\uD800-\uDFFF]/g, '');
  if (!safeText) {
    viewerFallbackSvgCache[cacheKey] = DEFAULT_VIEWER_AVATAR;
    return DEFAULT_VIEWER_AVATAR;
  }
  const fontSize = safeText.length > 1 ? 36 : 42;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
    + '<circle cx="50" cy="50" r="50" fill="' + bg + '"/>'
    + '<text x="50" y="53" text-anchor="middle" dominant-baseline="central" '
    + 'font-family="Outfit,Segoe UI,Arial,sans-serif" font-weight="800" font-size="' + fontSize + '" fill="#ffffff">'
    + safeText + '</text></svg>';
  try {
    const uri = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    viewerFallbackSvgCache[cacheKey] = uri;
    return uri;
  } catch (e) {
    return DEFAULT_VIEWER_AVATAR;
  }
}

function collectAvatarCandidatesClient(data) {
  if (!data) return [];
  if (typeof data === 'string') {
    const u = data.trim();
    return /^https?:\/\//i.test(u) ? [u] : [];
  }
  const userObj = (data.user && typeof data.user === 'object') ? data.user : data;
  const sources = [
    data.profilePictureUrls,
    userObj.profilePictureUrls,
    userObj.profilePicture,
    data.profilePicture,
    userObj.profilePictureMedium,
    userObj.profilePictureLarge,
    userObj.avatarThumb,
    data.avatarThumb,
    userObj.avatarMedium,
    userObj.avatarLarge,
    userObj.avatar_thumb,
    userObj.avatar_medium,
    userObj.avatar_large,
    data.profilePictureUrl,
    userObj.profilePictureUrl,
    data.userAvatar,
    data.avatarUrl,
    userObj.avatarUrl,
    data.avatar,
    data.profilePic
  ];
  const seen = new Set();
  const list = [];
  const pushVal = (val) => {
    if (!val) return;
    if (typeof val === 'string') {
      const u = val.trim();
      if (/^https?:\/\//i.test(u) && !seen.has(u)) {
        seen.add(u);
        list.push(u);
      }
      return;
    }
    if (Array.isArray(val)) {
      for (let i = 0; i < val.length; i++) pushVal(val[i]);
      return;
    }
    if (typeof val === 'object') {
      if (Array.isArray(val.url)) pushVal(val.url);
      if (Array.isArray(val.urlList)) pushVal(val.urlList);
      if (Array.isArray(val.url_list)) pushVal(val.url_list);
    }
  };
  for (let i = 0; i < sources.length; i++) pushVal(sources[i]);
  return list;
}

function scoreAvatarUrlClient(url) {
  if (isUnsupportedAvatarUrl(url)) return -1000;
  const base = url.toLowerCase().split('?')[0];
  let score = 0;
  if (base.endsWith('.jpeg') || base.endsWith('.jpg')) score += 120;
  else if (base.endsWith('.webp')) score += 115;
  else if (base.endsWith('.png')) score += 110;
  else if (base.endsWith('.avif')) score += 80;
  else score += 60;
  if (base.includes('100:100') || base.includes('100x100')) score += 15;
  if (base.includes('cropcenter')) score += 10;
  if (base.includes('shrink')) score -= 5;
  if (failedAvatarUrlSet.has(url)) score -= 500;
  return score;
}

function extractAvatarInfoFromPayload(data) {
  const all = collectAvatarCandidatesClient(data);
  if (!all.length) return { url: null, mirrors: [] };
  const ordered = all
    .map((url, idx) => ({ url, idx, score: scoreAvatarUrlClient(url) }))
    .sort((a, b) => (b.score - a.score) || (a.idx - b.idx))
    .map(x => x.url);
  const decodable = ordered.filter(u => !isUnsupportedAvatarUrl(u));
  if (!decodable.length) return { url: null, mirrors: [] };
  return { url: decodable[0], mirrors: decodable.slice(1, 3) };
}

function extractBestAvatarFromPayload(data) {
  return extractAvatarInfoFromPayload(data).url;
}

function normalizeIncomingUserAvatar(data) {
  if (!data || typeof data !== 'object') return null;
  const info = extractAvatarInfoFromPayload(data);
  if (info.url) {
    data.profilePictureUrl = info.url;
    data.profilePictureUrls = [info.url].concat(info.mirrors);
  } else if (isUnsupportedAvatarUrl(data.profilePictureUrl)) {
    data.profilePictureUrl = null;
  }
  return data.profilePictureUrl || null;
}

function buildAvatarProxyUrl(url) {
  if (!url || !/^https?:\/\//i.test(url)) return '';
  if (url.includes('/api/avatar-proxy')) return url;
  const base = (typeof SOCKET_URL === 'string' && SOCKET_URL && /^https?:\/\//i.test(SOCKET_URL))
    ? SOCKET_URL.replace(/\/+$/, '')
    : '';
  return base + '/api/avatar-proxy?url=' + encodeURIComponent(url);
}

function resolveViewerAvatar(userDataOrUrl, fallbackName) {
  let name = fallbackName || '';
  if (userDataOrUrl && typeof userDataOrUrl === 'object') {
    name = name || userDataOrUrl.nickname || userDataOrUrl.userName || userDataOrUrl.uniqueId || userDataOrUrl.userId || '';
    if (userDataOrUrl.uniqueId === 'system' || userDataOrUrl.isStarter) {
      const direct = extractBestAvatarFromPayload(userDataOrUrl);
      if (direct) return direct;
      if (userDataOrUrl.profilePictureUrl && /^data:image\//i.test(userDataOrUrl.profilePictureUrl)) {
        return userDataOrUrl.profilePictureUrl;
      }
      return makeViewerInitialsAvatar(name);
    }
    const best = extractBestAvatarFromPayload(userDataOrUrl);
    if (best) return best;
    const rawDirect = userDataOrUrl.profilePictureUrl || userDataOrUrl.userAvatar || userDataOrUrl.avatar || userDataOrUrl.profilePic;
    if (rawDirect && /^data:image\//i.test(rawDirect)) return rawDirect;
    const nick = userDataOrUrl.nickname || userDataOrUrl.userName;
    const uid = userDataOrUrl.uniqueId || userDataOrUrl.userId;
    if (nick) {
      const c1 = getUserAvatar(nick);
      if (c1 && !isUnsupportedAvatarUrl(c1) && !/^data:image\/svg/i.test(c1)) return c1;
    }
    if (uid) {
      const c2 = getUserAvatar(uid);
      if (c2 && !isUnsupportedAvatarUrl(c2) && !/^data:image\/svg/i.test(c2)) return c2;
    }
    return makeViewerInitialsAvatar(name);
  }
  if (typeof userDataOrUrl === 'string') {
    const trimmed = userDataOrUrl.trim();
    if (trimmed && !isUnsupportedAvatarUrl(trimmed)) {
      return trimmed;
    }
  }
  if (name) {
    const cached = getUserAvatar(name);
    if (cached && !isUnsupportedAvatarUrl(cached)) return cached;
  }
  return makeViewerInitialsAvatar(name);
}

function handleViewerAvatarError(imgEl, fallbackName) {
  if (!imgEl) return;
  const label = fallbackName || (imgEl.dataset && imgEl.dataset.avatarName) || imgEl.alt || '';
  const currentSrc = imgEl.getAttribute('src') || imgEl.src || '';
  const origSrc = (imgEl.dataset && imgEl.dataset.origSrc) || currentSrc;

  // 1. Try alternate CDN mirror URLs if available
  if (imgEl.dataset && imgEl.dataset.avatarMirrors) {
    const mirrors = imgEl.dataset.avatarMirrors.split('|').filter(Boolean);
    if (mirrors.length > 0) {
      const nextMirror = mirrors.shift();
      imgEl.dataset.avatarMirrors = mirrors.join('|');
      imgEl.dataset.origSrc = nextMirror;
      imgEl.dataset.proxyTried = '';
      imgEl.referrerPolicy = 'no-referrer';
      imgEl.src = nextMirror;
      return;
    }
  }

  // 2. Retry once through local /api/avatar-proxy (solves TikTok CDN hotlink/Referer/CORS blocks)
  if (origSrc && /^https?:\/\//i.test(origSrc) && !origSrc.includes('/api/avatar-proxy') && (!imgEl.dataset || imgEl.dataset.proxyTried !== '1')) {
    if (imgEl.dataset) imgEl.dataset.proxyTried = '1';
    const proxied = buildAvatarProxyUrl(origSrc);
    if (proxied) {
      imgEl.src = proxied;
      return;
    }
  }

  // 3. Mark URL as failed in session and render crisp initials SVG (never bg_nature.png!)
  if (origSrc && /^https?:\/\//i.test(origSrc)) {
    failedAvatarUrlSet.add(origSrc);
  }
  imgEl.onerror = null;
  imgEl.src = makeViewerInitialsAvatar(label);
}
window.handleViewerAvatarError = handleViewerAvatarError;

function applyAvatarToImg(imgEl, userDataOrUrl, fallbackName) {
  if (!imgEl) return;
  const name = fallbackName
    || (userDataOrUrl && typeof userDataOrUrl === 'object' ? (userDataOrUrl.nickname || userDataOrUrl.userName || userDataOrUrl.uniqueId || '') : '')
    || imgEl.alt
    || '';
  const resolved = resolveViewerAvatar(userDataOrUrl, name);
  const mirrors = (userDataOrUrl && typeof userDataOrUrl === 'object')
    ? extractAvatarInfoFromPayload(userDataOrUrl).mirrors
    : (name && avatarMirrorsCache[name] ? avatarMirrorsCache[name] : []);

  imgEl.referrerPolicy = 'no-referrer';
  if (imgEl.dataset) {
    imgEl.dataset.avatarName = name;
    imgEl.dataset.origSrc = resolved;
    imgEl.dataset.proxyTried = '';
    imgEl.dataset.avatarMirrors = mirrors.length ? mirrors.join('|') : '';
  }
  imgEl.onerror = function() { handleViewerAvatarError(this, name); };
  imgEl.src = resolved;
}
window.applyAvatarToImg = applyAvatarToImg;
window.resolveViewerAvatar = resolveViewerAvatar;
window.makeViewerInitialsAvatar = makeViewerInitialsAvatar;

function setUserAvatar(username, url) {
  if (!username || !url || isUnsupportedAvatarUrl(url)) return;
  if (avatarMemoryCache[username] === url) return;
  avatarMemoryCache[username] = url;
  if (/^https?:\/\//i.test(url)) {
    failedAvatarUrlSet.delete(url);
  }
  queueStorageSave('pts_avatar_' + username, url);
}

let _lbAvatarRefreshTimer = null;
function refreshUserAvatarEverywhere(username, uniqueId, url, mirrors) {
  if (!url || isUnsupportedAvatarUrl(url)) return;
  if (username) {
    setUserAvatar(username, url);
    if (Array.isArray(mirrors) && mirrors.length) avatarMirrorsCache[username] = mirrors;
  }
  if (uniqueId && uniqueId !== username) {
    setUserAvatar(uniqueId, url);
    if (Array.isArray(mirrors) && mirrors.length) avatarMirrorsCache[uniqueId] = mirrors;
  }
  // Live-update Top Rank playerPoints without waiting for the viewer to win!
  let lbChanged = false;
  if (typeof playerPoints !== 'undefined' && playerPoints) {
    const keys = [username, uniqueId].filter(Boolean);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (playerPoints[k] && playerPoints[k].avatar !== url) {
        playerPoints[k].avatar = url;
        lbChanged = true;
      }
    }
  }
  if (lbChanged && typeof renderLeaderboard === 'function') {
    if (_lbAvatarRefreshTimer) clearTimeout(_lbAvatarRefreshTimer);
    _lbAvatarRefreshTimer = setTimeout(() => {
      _lbAvatarRefreshTimer = null;
      try { renderLeaderboard(); } catch (e) {}
    }, 120);
  }
}

function getUserAvatar(username) {
  if (username === 'Host' || username === 'host_offline' || username === 'host' || username === '@HostOffline') {
    return getHostAvatar();
  }
  if (typeof playerPoints !== 'undefined' && playerPoints[username] && playerPoints[username].avatar && !isUnsupportedAvatarUrl(playerPoints[username].avatar)) {
    return playerPoints[username].avatar;
  }
  if (avatarMemoryCache[username] && !isUnsupportedAvatarUrl(avatarMemoryCache[username])) {
    return avatarMemoryCache[username];
  }
  try {
    const saved = localStorage.getItem('pts_avatar_' + username);
    if (saved && !isUnsupportedAvatarUrl(saved)) {
      avatarMemoryCache[username] = saved;
      return saved;
    }
  } catch(e) {}
  return makeViewerInitialsAvatar(username);
}

function recordActivity(username, profilePictureUrl = null, uniqueId = null) {
  if (!username) return;
  const now = Date.now();
  
  if (profilePictureUrl && !isUnsupportedAvatarUrl(profilePictureUrl)) {
    refreshUserAvatarEverywhere(username, uniqueId, profilePictureUrl);
  }

  if (!playerActivePresence[username]) {
    const savedTime = parseInt(localStorage.getItem('pts_active_' + username) || '0');
    playerActivePresence[username] = {
      accumulatedTime: savedTime,
      lastEventTime: now,
      lastUpdateTime: now
    };
  } else {
    const presence = playerActivePresence[username];
    presence.lastEventTime = now;
    if (!presence.lastUpdateTime) {
      presence.lastUpdateTime = now;
    }
  }
}

// Background timer to periodically update active presence
setInterval(() => {
  const now = Date.now();
  let updated = false;
  for (const username in playerActivePresence) {
    const presence = playerActivePresence[username];
    if (presence.lastEventTime && presence.lastUpdateTime) {
      const timeSinceLastEvent = now - presence.lastEventTime;
      const timeSinceLastUpdate = now - presence.lastUpdateTime;
      
      if (timeSinceLastEvent <= 300000) { // 5 minutes active window
        const elapsedSec = Math.round(timeSinceLastUpdate / 1000);
        if (elapsedSec > 0) {
          presence.accumulatedTime += elapsedSec;
          presence.lastUpdateTime = now;
          queueStorageSave('pts_active_' + username, presence.accumulatedTime);
          updated = true;
        }
      } else {
        presence.lastUpdateTime = now;
      }
    }
  }
}, 10000);

let spotlightIndex = 0;
let spotlightTimer = null;
let currentSpotlightSlides = [];

function formatShortNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '').replace('.', ',') + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '').replace('.', ',') + 'K';
  return num;
}

let marqueeUpdateTimer = null;
let lastMarqueeHTML = "";

function buildSupporterMarqueeTrackHTML() {
  const topGifters = getTop3(playerGifts);
  const topLikers = getTop3(playerLikes);
  const topSharers = getTop3(playerShares);
  const topActiveViewers = getTopActiveViewers();

  const categoryGroups = [];

  function createCategoryCluster(catClass, iconClass, catTitle, userList, valFormatter) {
    if (!userList || userList.length === 0) return null;

    const usersHTML = userList.map((u, i) => {
      const rank = i + 1;
      const nameClean = escapeHTML(u.username || 'user');
      const shortName = nameClean.length > 9 ? nameClean.substring(0, 8) + '…' : nameClean;
      const rankBadgeHTML = rank === 1 ? '<i class="fa-solid fa-crown"></i>' : rank;
      const valText = valFormatter(u.count);

      return `
        <div class="marquee-user-item rank-${rank}" title="@${nameClean} • ${valText}">
          <div class="marquee-avatar-wrap">
            <img src="${getUserAvatar(u.username)}" class="marquee-avatar" referrerpolicy="no-referrer" onerror="handleViewerAvatarError(this)" alt="${nameClean}">
            <span class="marquee-rank-badge rank-${rank}">${rankBadgeHTML}</span>
          </div>
          <div class="marquee-user-text">
            <span class="marquee-user-name">${shortName}</span>
            <span class="marquee-user-val">${valText}</span>
          </div>
        </div>
      `;
    }).join('<span class="marquee-user-sep">•</span>');

    return `
      <div class="marquee-category-group ${catClass}">
        <div class="marquee-group-label">
          <i class="${iconClass} group-icon"></i>
          <span class="group-title">${catTitle}</span>
        </div>
        <div class="marquee-group-users">
          ${usersHTML}
        </div>
      </div>
    `;
  }

  const ocrSafe = (typeof isOcrSafeMode !== 'undefined' && isOcrSafeMode);

  // 1. Top Gifters
  const gifterGroup = createCategoryCluster('cat-gift', 'fa-solid fa-gift', ocrSafe ? 'DUKUNGAN' : 'TOP GIFTER', topGifters, count => ocrSafe ? `${formatShortNumber(count)} Poin` : `${formatShortNumber(count)} Koin`);
  if (gifterGroup) categoryGroups.push(gifterGroup);

  // 2. Top Likers
  const likerGroup = createCategoryCluster('cat-like', 'fa-solid fa-heart', ocrSafe ? 'APRESIASI' : 'TOP LIKER', topLikers, count => ocrSafe ? `${formatShortNumber(count)}` : `${formatShortNumber(count)} Likes`);
  if (likerGroup) categoryGroups.push(likerGroup);

  // 3. Top Sharers
  const shareGroup = createCategoryCluster('cat-share', 'fa-solid fa-share-nodes', ocrSafe ? 'KOMUNITAS' : 'TOP SHARE', topSharers, count => ocrSafe ? `${formatShortNumber(count)}x` : `${formatShortNumber(count)} Share`);
  if (shareGroup) categoryGroups.push(shareGroup);

  // 4. Top Active Viewers
  const activeGroup = createCategoryCluster('cat-active', 'fa-solid fa-clock', 'PALING AKTIF', topActiveViewers, count => formatActiveTime(count));
  if (activeGroup) categoryGroups.push(activeGroup);

  // Fallback if no supporters yet
  if (categoryGroups.length === 0) {
    const welcome1 = `
      <div class="marquee-category-group cat-gift">
        <div class="marquee-group-label">
          <i class="fa-solid fa-star group-icon"></i>
          <span class="group-title">${ocrSafe ? 'PERMAINAN KATA' : 'TOP SUPPORTER'}</span>
        </div>
        <span class="marquee-welcome-text">${ocrSafe ? 'Tebak kata rahasia bersama di kolom komentar' : 'Kirim Gift, Like, atau Share untuk tampil di sini'}</span>
      </div>
    `;
    const welcome2 = `
      <div class="marquee-category-group cat-share">
        <div class="marquee-group-label">
          <i class="fa-solid fa-comment-dots group-icon"></i>
          <span class="group-title">CARA MAIN</span>
        </div>
        <span class="marquee-welcome-text">Ketik tebakan kata di live chat untuk ikut bermain</span>
      </div>
    `;
    const sep = `<span class="marquee-cat-divider"><i class="fa-solid fa-star"></i></span>`;
    const base = welcome1 + sep + welcome2 + sep;
    return base + base + base;
  }

  const catDivider = `<span class="marquee-cat-divider"><i class="fa-solid fa-star"></i></span>`;
  const singleTrack = categoryGroups.join(catDivider) + catDivider;

  let result = singleTrack + singleTrack;
  if (categoryGroups.length < 3) {
    result += singleTrack + singleTrack;
  }
  return result;
}

function getSupporterCategoriesList(useDemoFallback = false) {
  let topGifters = getTop3(playerGifts);
  let topLikers = getTop3(playerLikes);
  let topSharers = getTop3(playerShares);
  let topActive = getTopActiveViewers();

  if (useDemoFallback) {
    if (topGifters.length < 2) {
      topGifters = [
        { username: 'Sultan_Budi', count: 1450 },
        { username: 'Red_Rose', count: 1200 },
        { username: 'Dinda_99', count: 350 }
      ];
    }
    if (topLikers.length < 2) {
      topLikers = [
        { username: 'Arumi_Live', count: 2700 },
        { username: 'Syazana90', count: 2400 },
        { username: 'Rizky_Pro', count: 890 }
      ];
    }
    if (topSharers.length < 2) {
      topSharers = [
        { username: 'Fajar_GG', count: 40 },
        { username: 'Nadia_K', count: 35 },
        { username: 'Bima_07', count: 14 }
      ];
    }
    if (topActive.length < 2) {
      topActive = [
        { username: 'Arumi_Live', count: 6120 },
        { username: 'Syazana90', count: 5700 },
        { username: 'Dinda_99', count: 3240 }
      ];
    }
  }

  const ocrSafe = (typeof isOcrSafeMode !== 'undefined' && isOcrSafeMode);
  return [
    {
      key: 'gift',
      themeClass: 'sup-theme-gift',
      iconClass: ocrSafe ? 'fa-solid fa-star' : 'fa-solid fa-gift',
      shortLabel: ocrSafe ? 'VIP' : 'GIFTER',
      accent: '#fbbf24',
      users: topGifters,
      fmt: c => ocrSafe ? `${formatShortNumber(c)} Pts` : `${formatShortNumber(c)} Koin`
    },
    {
      key: 'like',
      themeClass: 'sup-theme-like',
      iconClass: 'fa-solid fa-heart',
      shortLabel: ocrSafe ? 'APRESIASI' : 'TAP-TAP',
      accent: '#fb7185',
      users: topLikers,
      fmt: c => ocrSafe ? `${formatShortNumber(c)}` : `${formatShortNumber(c)} Likes`
    },
    {
      key: 'share',
      themeClass: 'sup-theme-share',
      iconClass: 'fa-solid fa-users',
      shortLabel: ocrSafe ? 'KOMUNITAS' : 'SHARE',
      accent: '#38bdf8',
      users: topSharers,
      fmt: c => ocrSafe ? `${formatShortNumber(c)}x` : `${formatShortNumber(c)} Share`
    },
    {
      key: 'active',
      themeClass: 'sup-theme-active',
      iconClass: 'fa-solid fa-clock',
      shortLabel: 'STAY',
      accent: '#c084fc',
      users: topActive,
      fmt: c => formatActiveTime(c)
    }
  ];
}

function spawnSupporterSparks(el, color) {
  if (!el || isLowPowerMode || !isGameAnimationsEnabled) return;
  const dirs = [[-18, -16], [18, -16], [-22, 4], [22, 4], [0, -22], [-12, 13], [12, 13]];
  dirs.forEach(([tx, ty]) => {
    const s = document.createElement('span');
    s.className = 'sup-spark-dot';
    s.style.background = color || '#facc15';
    s.style.boxShadow = `0 0 6px ${color || '#facc15'}`;
    s.style.setProperty('--tx', tx + 'px');
    s.style.setProperty('--ty', ty + 'px');
    el.appendChild(s);
    setTimeout(() => { if (s.parentNode) s.remove(); }, 580);
  });
}

window.cycleSupporterCategory = function(e) {
  if (e) e.stopPropagation();
  const cats = getSupporterCategoriesList(false);
  const nonEmpty = cats.map((c, idx) => ({ c, idx })).filter(x => x.c.users.length > 0);
  if (nonEmpty.length > 1) {
    const curPos = nonEmpty.findIndex(x => x.idx === supporterActiveCatIdx);
    const nextPos = (curPos + 1) % nonEmpty.length;
    supporterActiveCatIdx = nonEmpty[nextPos].idx;
  } else {
    supporterActiveCatIdx = (supporterActiveCatIdx + 1) % cats.length;
  }
  supporterEffectState = null;
  updateMarqueeUI(true);
};

function buildModernSupporterHTML() {
  const useDemo = Boolean(supporterEffectState && supporterEffectState.demoData);
  const cats = getSupporterCategoriesList(useDemo);

  // Pick active category (prefer non-empty unless all are empty)
  const nonEmptyIndices = cats.map((c, idx) => (c.users.length > 0 ? idx : -1)).filter(idx => idx !== -1);
  if (nonEmptyIndices.length > 0 && !nonEmptyIndices.includes(supporterActiveCatIdx)) {
    supporterActiveCatIdx = nonEmptyIndices[0];
  }
  const cat = cats[supporterActiveCatIdx] || cats[0];
  const eff = (supporterEffectState && (Date.now() - supporterEffectState.timestamp < 2400))
    ? supporterEffectState
    : null;

  // Style 3: 4 RAJA KATEGORI (4 Kings Simultaneous Grid)
  if (supporterBarStyle === 'kings') {
    const cardsHTML = cats.map((c, idx) => {
      const king = c.users[0];
      const isEffTarget = Boolean(eff && eff.catKey === c.key);
      const animClass = isEffTarget
        ? (eff.mode === 'overtake' ? 'sup-overtake-win' : 'sup-surge-hit')
        : `sup-stagger-${idx}`;
      const deltaHTML = isEffTarget
        ? `<span class="sup-delta-badge ${eff.mode === 'overtake' ? 'is-overtake' : ''}">${escapeHTML(eff.deltaLabel)}</span>`
        : '';
      const rippleHTML = isEffTarget ? '<span class="sup-ripple-ring"></span>' : '';

      if (!king) {
        return `
          <div class="sup-king-card is-empty ${c.themeClass} ${animClass}">
            <span class="sup-king-header"><i class="${c.iconClass}"></i><span>${c.shortLabel}</span></span>
            <div class="sup-king-empty-icon"><i class="fa-solid fa-crown"></i></div>
            <span class="sup-king-name">Belum Ada</span>
            <span class="sup-king-score">${(typeof isOcrSafeMode !== 'undefined' && isOcrSafeMode) ? 'Kosong' : 'Rebut #1!'}</span>
          </div>
        `;
      }

      const nameClean = escapeHTML(king.username || 'user');
      const shortName = nameClean.length > 10 ? nameClean.substring(0, 9) + '…' : nameClean;
      const valText = c.fmt(king.count);

      return `
        <div id="${isEffTarget ? 'supLiveEffectSlot' : ''}" class="sup-king-card sup-shimmer-card sup-rank-1 ${c.themeClass} ${animClass}" title="@${nameClean} • ${valText}">
          ${deltaHTML}
          <span class="sup-king-header"><i class="${c.iconClass}"></i><span>${c.shortLabel}</span></span>
          <div class="sup-avatar-box">
            ${rippleHTML}
            <img src="${getUserAvatar(king.username)}" class="sup-avatar-img" referrerpolicy="no-referrer" onerror="handleViewerAvatarError(this)" alt="${nameClean}">
            <span class="sup-crown-badge"><i class="fa-solid fa-crown"></i></span>
          </div>
          <span class="sup-king-name">${shortName}</span>
          <span class="sup-king-score">${valText}</span>
        </div>
      `;
    }).join('');

    return `<div class="sup-kings-grid">${cardsHTML}</div>`;
  }

  // If no supporters yet in any category (for Carousel, MVP, Pods)
  if (nonEmptyIndices.length === 0) {
    return `
      <div class="sup-carousel-card ${cat.themeClass}">
        <div class="sup-cat-pill sup-stagger-0" onclick="window.cycleSupporterCategory(event)">
          <i class="${cat.iconClass}"></i>
          <span>${cat.shortLabel}</span>
        </div>
        <div class="sup-empty-prompt sup-stagger-1">
          <i class="fa-solid fa-comment-dots" style="color: #facc15;"></i>
          <span>${(typeof isOcrSafeMode !== 'undefined' && isOcrSafeMode) ? 'Ketik tebakan kata di komentar untuk ikut bermain!' : 'Kirim Gift, Tap-Tap Like, atau Share untuk merebut Tahta #1!'}</span>
        </div>
        <div class="sup-progress-track"><div class="sup-progress-fill"></div></div>
      </div>
    `;
  }

  // Style 2: MVP #1 SPOTLIGHT + #2 & #3 STACK
  if (supporterBarStyle === 'mvp') {
    const u1 = cat.users[0];
    const u2 = cat.users[1];
    const u3 = cat.users[2];
    const isEffCat = Boolean(eff && eff.catKey === cat.key);
    const targetRank = isEffCat ? (eff.targetRank || 1) : 1;

    const anim1 = (isEffCat && eff.mode === 'overtake')
      ? 'sup-overtake-win'
      : ((isEffCat && targetRank === 1) ? 'sup-surge-hit' : 'sup-stagger-1');
    const anim2 = (isEffCat && eff.mode === 'overtake')
      ? 'sup-overtake-lose'
      : ((isEffCat && targetRank === 2) ? 'sup-surge-hit' : 'sup-stagger-2');

    const delta1 = (isEffCat && targetRank === 1)
      ? `<span class="sup-delta-badge ${eff.mode === 'overtake' ? 'is-overtake' : ''}">${escapeHTML(eff.deltaLabel)}</span>`
      : '';
    const ripple1 = (isEffCat && targetRank === 1) ? '<span class="sup-ripple-ring"></span>' : '';
    const u1Name = escapeHTML(u1.username || 'user');

    const runnersHTML = [u2, u3].map((u, idx) => {
      if (!u) return '';
      const r = idx + 2;
      const rName = escapeHTML(u.username || 'user');
      const rShort = rName.length > 9 ? rName.substring(0, 8) + '…' : rName;
      const rAnim = r === 2 ? anim2 : 'sup-stagger-3';
      return `
        <div class="sup-mvp-runner-row sup-rank-${r} ${rAnim}" title="@${rName} • ${cat.fmt(u.count)}">
          <div class="sup-avatar-box size-sm">
            <img src="${getUserAvatar(u.username)}" class="sup-avatar-img" referrerpolicy="no-referrer" onerror="handleViewerAvatarError(this)" alt="${rName}">
          </div>
          <span class="sup-mvp-runner-name">${r}. ${rShort}</span>
          <span class="sup-user-score">${cat.fmt(u.count)}</span>
        </div>
      `;
    }).join('');

    return `
      <div class="sup-mvp-card ${cat.themeClass}">
        <div id="${isEffCat ? 'supLiveEffectSlot' : ''}" class="sup-mvp-hero sup-shimmer-card sup-rank-1 ${anim1}" onclick="window.cycleSupporterCategory(event)" title="Klik untuk ganti kategori">
          ${delta1}
          <div class="sup-avatar-box size-lg">
            ${ripple1}
            <img src="${getUserAvatar(u1.username)}" class="sup-avatar-img" referrerpolicy="no-referrer" onerror="handleViewerAvatarError(this)" alt="${u1Name}">
            <span class="sup-crown-badge"><i class="fa-solid fa-crown"></i></span>
          </div>
          <div class="sup-user-meta">
            <span class="sup-mvp-tag"><i class="${cat.iconClass}"></i> #1 ${cat.shortLabel}</span>
            <span class="sup-mvp-name">${u1Name}</span>
            <span class="sup-user-score">${cat.fmt(u1.count)}</span>
          </div>
        </div>
        ${runnersHTML ? `<div class="sup-mvp-runners">${runnersHTML}</div>` : ''}
      </div>
    `;
  }

  // Style 4: FLOATING AVATAR PODS
  if (supporterBarStyle === 'pods') {
    const isEffCat = Boolean(eff && eff.catKey === cat.key);
    const podsHTML = cat.users.map((u, i) => {
      const rank = i + 1;
      const isTarget = isEffCat && ((eff.targetRank || 1) === rank);
      const animClass = (isEffCat && eff.mode === 'overtake')
        ? (rank === 1 ? 'sup-overtake-win' : (rank === 2 ? 'sup-overtake-lose' : 'sup-stagger-3'))
        : (isTarget ? 'sup-surge-hit' : `sup-stagger-${rank}`);
      const deltaHTML = isTarget
        ? `<span class="sup-delta-badge ${eff.mode === 'overtake' ? 'is-overtake' : ''}">${escapeHTML(eff.deltaLabel)}</span>`
        : '';
      const rippleHTML = isTarget ? '<span class="sup-ripple-ring"></span>' : '';
      const nameClean = escapeHTML(u.username || 'user');
      const shortName = nameClean.length > 9 ? nameClean.substring(0, 8) + '…' : nameClean;

      return `
        <div id="${isTarget ? 'supLiveEffectSlot' : ''}" class="sup-pod-item sup-rank-${rank} ${rank === 1 ? 'sup-shimmer-card' : ''} ${animClass}" title="@${nameClean} • ${cat.fmt(u.count)}">
          ${deltaHTML}
          <div class="sup-avatar-box">
            ${rippleHTML}
            <img src="${getUserAvatar(u.username)}" class="sup-avatar-img" referrerpolicy="no-referrer" onerror="handleViewerAvatarError(this)" alt="${nameClean}">
            ${rank === 1
              ? '<span class="sup-crown-badge"><i class="fa-solid fa-crown"></i></span>'
              : `<span class="sup-num-badge">${rank}</span>`}
          </div>
          <div class="sup-user-meta">
            <span class="sup-user-name">${shortName}</span>
            <span class="sup-user-score">${cat.fmt(u.count)}</span>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="sup-pods-row ${cat.themeClass}">
        <div class="sup-pod-cat sup-stagger-0" onclick="window.cycleSupporterCategory(event)" title="Klik untuk ganti kategori">
          <i class="${cat.iconClass}"></i>
          <span>${cat.shortLabel}</span>
        </div>
        ${podsHTML}
      </div>
    `;
  }

  // Default Style 1: SMART CAROUSEL (Rotasi 3 Terbaik + Progress Bar)
  const isEffCat = Boolean(eff && eff.catKey === cat.key);
  const usersHTML = cat.users.map((u, i) => {
    const rank = i + 1;
    const isTarget = isEffCat && ((eff.targetRank || 1) === rank);
    const animClass = (isEffCat && eff.mode === 'overtake')
      ? (rank === 1 ? 'sup-overtake-win' : (rank === 2 ? 'sup-overtake-lose' : 'sup-stagger-3'))
      : (isTarget ? 'sup-surge-hit' : `sup-stagger-${rank}`);
    const deltaHTML = isTarget
      ? `<span class="sup-delta-badge ${eff.mode === 'overtake' ? 'is-overtake' : ''}">${escapeHTML(eff.deltaLabel)}</span>`
      : '';
    const rippleHTML = isTarget ? '<span class="sup-ripple-ring"></span>' : '';
    const nameClean = escapeHTML(u.username || 'user');
    const shortName = nameClean.length > 9 ? nameClean.substring(0, 8) + '…' : nameClean;

    return `
      <div id="${isTarget ? 'supLiveEffectSlot' : ''}" class="sup-carousel-slot sup-rank-${rank} ${rank === 1 ? 'sup-shimmer-card' : ''} ${animClass}" title="@${nameClean} • ${cat.fmt(u.count)}">
        ${deltaHTML}
        <div class="sup-avatar-box">
          ${rippleHTML}
          <img src="${getUserAvatar(u.username)}" class="sup-avatar-img" referrerpolicy="no-referrer" onerror="handleViewerAvatarError(this)" alt="${nameClean}">
          ${rank === 1
            ? '<span class="sup-crown-badge"><i class="fa-solid fa-crown"></i></span>'
            : `<span class="sup-num-badge">${rank}</span>`}
        </div>
        <div class="sup-user-meta">
          <span class="sup-user-name">${shortName}</span>
          <span class="sup-user-score">${cat.fmt(u.count)}</span>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="sup-carousel-card ${cat.themeClass}">
      <div class="sup-cat-pill sup-stagger-0" onclick="window.cycleSupporterCategory(event)" title="Klik untuk ganti kategori">
        <i class="${cat.iconClass}"></i>
        <span>${cat.shortLabel}</span>
      </div>
      <div class="sup-carousel-users">
        ${usersHTML}
      </div>
      <div class="sup-progress-track">
        <div class="sup-progress-fill"></div>
      </div>
    </div>
  `;
}

function triggerSupporterLiveEffect(catKey, username, deltaLabel, isOvertake = false, useDemo = false) {
  if (!isMarqueeEnabled) return;
  if (supporterBarStyle === 'marquee') {
    updateMarqueeUI(true);
    return;
  }

  const cats = getSupporterCategoriesList(useDemo);
  const catIdx = cats.findIndex(c => c.key === catKey);
  if (catIdx === -1) return;

  const cat = cats[catIdx];
  let targetRank = 1;
  if (username) {
    const foundIdx = cat.users.findIndex(u => u.username === username);
    if (foundIdx === -1 && !useDemo) {
      updateMarqueeUI(false);
      return;
    }
    if (foundIdx !== -1) targetRank = foundIdx + 1;
  }

  // In Kings mode only rank #1 is displayed
  if (supporterBarStyle === 'kings' && targetRank > 1 && !isOvertake) {
    return;
  }

  let safeDeltaLabel = String(deltaLabel || '');
  if (typeof isOcrSafeMode !== 'undefined' && isOcrSafeMode) {
    if (isOvertake) {
      safeDeltaLabel = '#1 BARU!';
    } else {
      safeDeltaLabel = safeDeltaLabel
        .replace(/s*(Koin|Likes?|Share|Aktif)!?/gi, '')
        .trim() || '+1';
    }
  }

  supporterActiveCatIdx = catIdx;
  supporterEffectState = {
    catKey,
    targetRank: isOvertake ? 1 : targetRank,
    deltaLabel: safeDeltaLabel,
    mode: isOvertake ? 'overtake' : 'surge',
    demoData: useDemo,
    timestamp: Date.now()
  };

  updateMarqueeUI(true);

  setTimeout(() => {
    const slotEl = document.getElementById('supLiveEffectSlot');
    if (slotEl) {
      spawnSupporterSparks(slotEl, isOvertake ? '#facc15' : cat.accent);
    }
  }, 55);
}

window.previewSupporterSurge = function(e) {
  if (e) e.stopPropagation();
  if (!isMarqueeEnabled) {
    const toggle = document.getElementById('marqueeToggle');
    if (toggle) toggle.checked = true;
    window.toggleMarquee(true);
  }
  const cats = getSupporterCategoriesList(true);
  const cat = cats[supporterActiveCatIdx] || cats[0];
  const sampleLabels = {
    gift: '+250 Koin!',
    like: '+300 Likes!',
    share: '+5 Share!',
    active: '+15m Aktif!'
  };
  const realCats = getSupporterCategoriesList(false);
  const needDemo = realCats[supporterActiveCatIdx].users.length === 0;
  triggerSupporterLiveEffect(cat.key, null, sampleLabels[cat.key] || '+250 Koin!', false, needDemo);
};

window.previewSupporterOvertake = function(e) {
  if (e) e.stopPropagation();
  if (!isMarqueeEnabled) {
    const toggle = document.getElementById('marqueeToggle');
    if (toggle) toggle.checked = true;
    window.toggleMarquee(true);
  }
  const realCats = getSupporterCategoriesList(false);
  const curReal = realCats[supporterActiveCatIdx] || realCats[0];
  const needDemo = curReal.users.length < 2;
  triggerSupporterLiveEffect(curReal.key, null, 'KUDETA #1!', true, needDemo);
};

function updateMarqueeUI(forceImmediate = false) {
  const marqueeContainer = document.getElementById('marqueeContainer');
  const contentEl = document.getElementById('marqueeContent');
  if (!marqueeContainer || !contentEl) return;

  if (!isMarqueeEnabled) {
    marqueeContainer.style.display = 'none';
    if (marqueeUpdateTimer) {
      clearInterval(marqueeUpdateTimer);
      marqueeUpdateTimer = null;
    }
    return;
  }

  const isDemoEffectActive = Boolean(supporterEffectState && supporterEffectState.demoData && (Date.now() - supporterEffectState.timestamp < 2400));
  if (typeof isOcrSafeMode !== 'undefined' && isOcrSafeMode && !isDemoEffectActive) {
    const hasAnySupporter =
      getTop3(playerGifts).length > 0 ||
      getTop3(playerLikes).length > 0 ||
      getTop3(playerShares).length > 0 ||
      getTopActiveViewers().length > 0;
    if (!hasAnySupporter) {
      marqueeContainer.style.display = 'none';
      if (!marqueeUpdateTimer) {
        marqueeUpdateTimer = setInterval(() => {
          if (isMarqueeEnabled) updateMarqueeUI();
        }, 4500);
      }
      return;
    }
  }

  marqueeContainer.style.display = 'flex';
  const isModern = supporterBarStyle !== 'marquee';
  marqueeContainer.classList.toggle('supporter-modern', isModern);

  const newHTML = isModern ? buildModernSupporterHTML() : buildSupporterMarqueeTrackHTML();

  if (forceImmediate || newHTML !== lastMarqueeHTML) {
    lastMarqueeHTML = newHTML;
    contentEl.innerHTML = newHTML;
  }

  if (!marqueeUpdateTimer) {
    marqueeUpdateTimer = setInterval(() => {
      if (!isMarqueeEnabled) return;
      if (supporterBarStyle !== 'marquee' && supporterBarStyle !== 'kings') {
        // Don't rotate right in the middle of a live surge/overtake animation
        if (supporterEffectState && (Date.now() - supporterEffectState.timestamp < 2500)) {
          return;
        }
        supporterEffectState = null;
        const cats = getSupporterCategoriesList(false);
        const nonEmpty = cats.map((c, idx) => ({ c, idx })).filter(x => x.c.users.length > 0);
        if (nonEmpty.length > 1) {
          const curPos = nonEmpty.findIndex(x => x.idx === supporterActiveCatIdx);
          const nextPos = (curPos + 1) % nonEmpty.length;
          supporterActiveCatIdx = nonEmpty[nextPos].idx;
        } else {
          supporterActiveCatIdx = (supporterActiveCatIdx + 1) % cats.length;
        }
        updateMarqueeUI(true);
      } else {
        supporterEffectState = null;
        updateMarqueeUI();
      }
    }, 4500);
  }
}

window.updateLikeThreshold = function(val) {
  let num = parseInt(val);
  if (isNaN(num) || num < 10) num = 1000;
  likeRestartThreshold = num;
  localStorage.setItem('wordle_likeThreshold', num);
  updateLikeProgressBar();
};

function updateLikeProgressBar() {
  const container = document.getElementById('likeProgressContainer');
  const fill = document.getElementById('likeProgressBarFill');
  const text = document.getElementById('likeProgressText');
  
  const mContainer = document.getElementById('multiLikeProgressContainer');
  const mFill = document.getElementById('multiLikeProgressBarFill');
  const mText = document.getElementById('multiLikeProgressText');

  if (!isLikeRestartEnabled || (typeof isOcrSafeMode !== 'undefined' && isOcrSafeMode)) {
    if (container) container.style.display = 'none';
    if (mContainer) mContainer.style.display = 'none';
    return;
  }
  
  const percentage = Math.min(100, (currentLikes / likeRestartThreshold) * 100);
  const textVal = `${currentLikes} / ${likeRestartThreshold}`;

  if (container && fill && text) {
    container.style.display = 'block';
    fill.style.width = `${percentage}%`;
    text.textContent = textVal;
  }

  if (mContainer && mFill && mText) {
    mContainer.style.display = 'block';
    mFill.style.width = `${percentage}%`;
    mText.textContent = textVal;
  }
}

// ═══════════════════════════════════════
//         HEART FLURRY ANIMATION
// ═══════════════════════════════════════
let lastHeartFlurryTime = 0;
const HEART_EMOJIS = ['❤️', '💖', '💗', '💕', '💓', '💘', '💝', '🩷', '🤍', '💜'];
const MAX_HEARTS_ON_SCREEN = 12;

function spawnHeartFlurry(count) {
  if (!isHeartFlurryEnabled || isLowPowerMode || (typeof isOcrSafeMode !== 'undefined' && isOcrSafeMode)) return;
  const now = performance.now();
  if (now - lastHeartFlurryTime < 180) return; // Throttle flurry spawn
  lastHeartFlurryTime = now;

  const container = document.getElementById('heartFlurryContainer');
  if (!container) return;

  const spawnCount = Math.min(count, 3);
  for (let i = 0; i < spawnCount; i++) {
    // Performance cap: if already full, don't spawn new ones to save CPU
    if (container.children.length >= MAX_HEARTS_ON_SCREEN) {
      break;
    }

    const heart = document.createElement('span');
    heart.className = 'heart-particle';
    const heartColors = ['#fe2c55', '#fb7185', '#f43f5e', '#f59e0b'];
    heart.style.color = heartColors[Math.floor(Math.random() * heartColors.length)];
    heart.innerHTML = '<i class="fa-solid fa-heart"></i>';

    // Randomize position and physics
    const xPos = Math.random() * 54;
    const duration = 1.7 + Math.random() * 1.0;
    const delay = i * 0.06;
    const size = 13 + Math.random() * 8;

    heart.style.left = `${xPos}px`;
    heart.style.fontSize = `${size}px`;
    heart.style.setProperty('--duration', `${duration}s`);
    heart.style.setProperty('--delay', `${delay}s`);
    heart.style.setProperty('--drift1', `${(Math.random() - 0.5) * 24}px`);
    heart.style.setProperty('--drift2', `${(Math.random() - 0.5) * 30}px`);
    heart.style.setProperty('--drift3', `${(Math.random() - 0.5) * 24}px`);
    heart.style.setProperty('--drift4', `${(Math.random() - 0.5) * 16}px`);
    heart.style.setProperty('--rot1', `${(Math.random() - 0.5) * 25}deg`);
    heart.style.setProperty('--rot2', `${(Math.random() - 0.5) * 30}deg`);
    heart.style.setProperty('--rot3', `${(Math.random() - 0.5) * 25}deg`);
    heart.style.setProperty('--rot4', `${(Math.random() - 0.5) * 35}deg`);

    container.appendChild(heart);

    // Remove after animation completes
    setTimeout(() => {
      if (heart.parentNode) heart.parentNode.removeChild(heart);
    }, (duration + delay) * 1000 + 100);
  }
}

// Like counter widget state
let totalSessionLikes = 0;
let _likeCounterHideTimer = null;

function updateLikeCounter(data, addedLikes) {
  totalSessionLikes += addedLikes;
  
  const widget = document.getElementById('likeCounterWidget');
  const avatarEl = document.getElementById('likeCounterAvatar');
  const totalEl = document.getElementById('likeCounterTotal');
  const nameEl = document.getElementById('likeCounterName');
  if (!widget) return;

  // Show widget
  widget.style.display = 'flex';

  // Per-user like count (menampilkan total likes kontribusi penonton tersebut)
  const username = data.nickname || data.uniqueId || '';
  const userTotalLikes = (username && playerLikes[username]) ? playerLikes[username] : addedLikes;
  const formattedTotal = typeof formatShortNumber === 'function' ? formatShortNumber(userTotalLikes) : userTotalLikes;
  const batchText = (addedLikes > 1 && userTotalLikes > addedLikes) ? ` <span class="like-counter-batch">(+${addedLikes})</span>` : '';
  
  // Format tampilan dengan ikon Font Awesome (sesuai panduan AGENTS.md)
  totalEl.innerHTML = `<i class="fa-solid fa-heart" style="color: #fe2c55;"></i> ${formattedTotal}${batchText}`;

  // Update last liker info
  const nickname = data.nickname || data.uniqueId || 'Penonton';
  const avatar = data.profilePictureUrl || '';
  if (nickname) nameEl.textContent = nickname;
  if (avatar && avatarEl) {
    avatarEl.referrerPolicy = 'no-referrer'; avatarEl.onerror = function() { handleViewerAvatarError(this); };
    avatarEl.src = avatar;
    avatarEl.style.display = 'block';
  } else {
    if (avatarEl) avatarEl.style.display = 'none';
  }

  // Pop animation
  widget.classList.remove('pop');
  void widget.offsetWidth; // Force reflow
  widget.classList.add('pop');

  // Auto-hide after 5s of no likes
  if (_likeCounterHideTimer) clearTimeout(_likeCounterHideTimer);
  _likeCounterHideTimer = setTimeout(() => {
    widget.style.display = 'none';
  }, 5000);
}

let isWaitingForLikes = false;
let _winRevealPending = false;
let _winRevealToken = 0;
let _winPtsAnimRaf = null;
let _winPtsStartTimer = null;
let _winPtsMorphTimer = null;
let _winPtsMorphSwapTimer = null;
let _winTop10SwitchTimer = null;
let _winTop10Page2Timer = null;
let _winTop10RowDelayTimer = null;
let _winTop10RowRaf = null;
let _winAutoRestartTimer = null;
let _winPreviewClickTimer = null;
let _winPreviewClickHandler = null;
let _winTop10RoundCounter = 0;
let _isWinPreviewActive = false;

window.resetWinTop10RoundCounter = function() {
  _winTop10RoundCounter = 0;
};

function cancelWinOverlayAnimations() {
  if (_winPtsAnimRaf) { cancelAnimationFrame(_winPtsAnimRaf); _winPtsAnimRaf = null; }
  if (_winTop10RowRaf) { cancelAnimationFrame(_winTop10RowRaf); _winTop10RowRaf = null; }
  if (_winPtsStartTimer) { clearTimeout(_winPtsStartTimer); _winPtsStartTimer = null; }
  if (_winPtsMorphTimer) { clearTimeout(_winPtsMorphTimer); _winPtsMorphTimer = null; }
  if (_winPtsMorphSwapTimer) { clearTimeout(_winPtsMorphSwapTimer); _winPtsMorphSwapTimer = null; }
  if (_winTop10SwitchTimer) { clearTimeout(_winTop10SwitchTimer); _winTop10SwitchTimer = null; }
  if (_winTop10Page2Timer) { clearTimeout(_winTop10Page2Timer); _winTop10Page2Timer = null; }
  if (_winTop10RowDelayTimer) { clearTimeout(_winTop10RowDelayTimer); _winTop10RowDelayTimer = null; }
  if (_winAutoRestartTimer) { clearTimeout(_winAutoRestartTimer); _winAutoRestartTimer = null; }
  if (_winPreviewClickTimer) { clearTimeout(_winPreviewClickTimer); _winPreviewClickTimer = null; }
  if (_winPreviewClickHandler) {
    const ov = document.getElementById('winOverlay');
    if (ov) ov.removeEventListener('click', _winPreviewClickHandler);
    _winPreviewClickHandler = null;
  }
}

function restoreWinOverlayDefaultLabels() {
  const winTitle = document.getElementById('winTitleText');
  if (winTitle) winTitle.textContent = 'WE HAVE A WINNER!';
  const winSubtitle = document.getElementById('winSubtitleText');
  if (winSubtitle) winSubtitle.textContent = 'Guessed the word:';
  const winFooter = document.getElementById('winFooter');
  if (winFooter) winFooter.textContent = 'Next round starting soon...';
}

function resetWinOverlayPhases() {
  const winCard = document.querySelector('#winOverlay .win-card');
  if (winCard) winCard.classList.remove('is-showing-top10');

  const pWin = document.getElementById('winPhaseWinner');
  const pT10 = document.getElementById('winPhaseTop10');
  if (pWin) {
    pWin.classList.add('win-phase-active');
    pWin.classList.remove('win-phase-hidden');
  }
  if (pT10) {
    pT10.classList.add('win-phase-hidden');
    pT10.classList.remove('win-phase-active');
    pT10.setAttribute('aria-hidden', 'true');
  }

  const dots = document.getElementById('winPhaseDots');
  const dot1 = document.getElementById('winPhaseDot1');
  const dot2 = document.getElementById('winPhaseDot2');
  const dot3 = document.getElementById('winPhaseDot3');
  if (dots) dots.style.display = 'none';
  if (dot1) dot1.classList.add('active');
  if (dot2) dot2.classList.remove('active');
  if (dot3) { dot3.classList.remove('active'); dot3.style.display = 'none'; }
  const pageBadge = document.getElementById('winTop10PageBadge');
  if (pageBadge) pageBadge.style.display = 'none';

  const winPtsEl = document.getElementById('winPts');
  if (winPtsEl) {
    winPtsEl.classList.remove('win-pts-counting', 'win-pts-pop', 'win-pts-slot-out', 'win-pts-slot-in', 'win-pts-rank-mode', 'is-rank-king');
  }

  // Reset fase Multi-Winner Overlay (#multiWinOverlay)
  const multiCard = document.querySelector('#multiWinOverlay .win-card');
  if (multiCard) multiCard.classList.remove('is-showing-top10');

  const mpWin = document.getElementById('multiWinPhaseWinners');
  const mpT10 = document.getElementById('multiWinPhaseTop10');
  if (mpWin) {
    mpWin.classList.add('win-phase-active');
    mpWin.classList.remove('win-phase-hidden');
  }
  if (mpT10) {
    mpT10.classList.add('win-phase-hidden');
    mpT10.classList.remove('win-phase-active');
    mpT10.setAttribute('aria-hidden', 'true');
  }

  const mDots = document.getElementById('multiWinPhaseDots');
  const mDot1 = document.getElementById('multiWinPhaseDot1');
  const mDot2 = document.getElementById('multiWinPhaseDot2');
  const mDot3 = document.getElementById('multiWinPhaseDot3');
  if (mDots) mDots.style.display = 'none';
  if (mDot1) mDot1.classList.add('active');
  if (mDot2) mDot2.classList.remove('active');
  if (mDot3) { mDot3.classList.remove('active'); mDot3.style.display = 'none'; }
  const mPageBadge = document.getElementById('multiWinTop10PageBadge');
  if (mPageBadge) mPageBadge.style.display = 'none';
  const mPill = document.getElementById('multiWinTop10WinnerPill');
  if (mPill) mPill.style.display = 'none';
}

window.executeRestartTransition = function() {
  if (_isWinPreviewActive) {
    _isWinPreviewActive = false;
    isWaitingForLikes = false;
    _winRevealToken++;
    _winRevealPending = false;
    cancelWinOverlayAnimations();
    const winOverlay = document.getElementById('winOverlay');
    if (winOverlay) winOverlay.classList.remove('show');
    resetWinOverlayPhases();
    restoreWinOverlayDefaultLabels();
    return;
  }

  if (!isWaitingForLikes) return; // Prevent double trigger
  isWaitingForLikes = false;
  _winRevealToken++; // Batalkan reveal overlay yang masih tertunda
  _winRevealPending = false;
  cancelWinOverlayAnimations();
  
  const winOverlay = document.getElementById('winOverlay');
  if (winOverlay) winOverlay.classList.remove('show');
  resetWinOverlayPhases();
  
  const multiWinOverlay = document.getElementById('multiWinOverlay');
  if (multiWinOverlay) multiWinOverlay.classList.remove('show');
  if (typeof stopMultiWinAutoScroll === 'function') stopMultiWinAutoScroll();
  
  // Periksa apakah kondisi turnamen juara sesi / rotasi tercapai
  if (typeof checkTourneyConditionMet === 'function' && checkTourneyConditionMet()) {
    triggerTourneyPodiumFinale();
    return;
  }
  
  const board = document.getElementById('board');
  if (board) board.classList.add('board-transitioning');
  
  setTimeout(() => {
    const winAvatar = document.getElementById('winAvatar');
    if (winAvatar) {
      winAvatar.src = DEFAULT_VIEWER_AVATAR;
    }
    const winTitle = document.getElementById('winTitleText');
    if (winTitle) winTitle.textContent = 'WE HAVE A WINNER!';
    const winSubtitle = document.getElementById('winSubtitleText');
    if (winSubtitle) winSubtitle.textContent = 'Guessed the word:';
    const streakContainer = document.getElementById('winStreakContainer');
    if (streakContainer) streakContainer.style.display = 'none';

    if (currentGameMode === 'sambungkata') {
      initSambungKataGame();
    } else if (currentGameMode === 'wordcluster') {
      isGameOver = false;
      wordClusterRound++;
      startWordClusterGame();
    } else {
      round++;
      startNewRound();
    }
    requestAnimationFrame(() => {
      if (board) board.classList.remove('board-transitioning');
    });
  }, 600);
};

// ═════════════════════════════════════════════════════════════════════════════
// 🔥 TIKTOK WIN STREAK FLAME TRACKER (SINGLE-WINNER MODES)
// ═════════════════════════════════════════════════════════════════════════════
let activeChampionStreak = {
  userId: null,
  userName: '',
  count: 0
};

const STREAK_FLAME_SVG_PATH = "M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z";
let _streakGradUid = 0;

function getStreakTierInfo(streakCount) {
  if (streakCount >= 10) return { tierClass: 'tier-mythic', color: '#fb7185', top: '#ffffff', mid: '#fb7185', bot: '#9f1239' };
  if (streakCount >= 8)  return { tierClass: 'tier-gold',   color: '#facc15', top: '#ffffff', mid: '#fde047', bot: '#b45309' };
  if (streakCount >= 5)  return { tierClass: 'tier-violet', color: '#c084fc', top: '#ffffff', mid: '#f472b6', bot: '#7e22ce' };
  if (streakCount >= 3)  return { tierClass: 'tier-cyan',   color: '#38bdf8', top: '#ffffff', mid: '#38bdf8', bot: '#0284c7' };
  return { tierClass: 'tier-orange', color: '#ff9800', top: '#fff176', mid: '#ff9800', bot: '#ef4444' };
}

function createPureFlameSVG(tierInfo, size = 12) {
  const gid = 'sfg_' + (++_streakGradUid);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${tierInfo.top}"/><stop offset="45%" stop-color="${tierInfo.mid}"/><stop offset="100%" stop-color="${tierInfo.bot}"/></linearGradient></defs><path fill="url(#${gid})" d="${STREAK_FLAME_SVG_PATH}"/></svg>`;
}

function isPlayerStreakChampion(userOrName) {
  if (!activeChampionStreak || activeChampionStreak.count < 2 || !activeChampionStreak.userId) return false;
  const champId = String(activeChampionStreak.userId || '').trim().toLowerCase();
  const champName = String(activeChampionStreak.userName || '').trim().toLowerCase();
  if (!userOrName) return false;
  if (typeof userOrName === 'string') {
    const clean = userOrName.trim().toLowerCase();
    return clean !== '' && (clean === champName || clean === champId);
  }
  const uid = String(userOrName.uniqueId || userOrName.userId || userOrName.id || '').trim().toLowerCase();
  const uname = String(userOrName.nickname || userOrName.userName || '').trim().toLowerCase();
  return (uid !== '' && (uid === champId || uid === champName)) ||
         (uname !== '' && (uname === champName || uname === champId));
}

function getLeaderboardStreakHTML(username, prefix = 'lb') {
  if (!isPlayerStreakChampion(username)) return '';
  const count = activeChampionStreak.count;
  const tier = getStreakTierInfo(count);
  return `<span class="${prefix}-streak-flame ${tier.tierClass}" title="Win Streak ${count}x">${createPureFlameSVG(tier, 11)}<b>${count}</b></span>`;
}

function applyGuesserStreakVisual(containerEl, avatarEl, userData) {
  if (!containerEl && !avatarEl) return;
  const STREAK_AVATAR_CLASSES = ['streak-tier-orange', 'streak-tier-cyan', 'streak-tier-violet', 'streak-tier-gold', 'streak-tier-mythic'];
  if (avatarEl) {
    STREAK_AVATAR_CLASSES.forEach(c => avatarEl.classList.remove(c));
  }
  if (containerEl) {
    const oldBadge = containerEl.querySelector('.row-streak-badge');
    if (oldBadge) oldBadge.remove();
  }
  if (!isPlayerStreakChampion(userData)) return;
  const count = activeChampionStreak.count;
  const tier = getStreakTierInfo(count);
  if (avatarEl) {
    avatarEl.classList.add('streak-' + tier.tierClass);
  }
  if (containerEl) {
    const badge = document.createElement('span');
    badge.className = `row-streak-badge ${tier.tierClass}`;
    badge.innerHTML = `${createPureFlameSVG(tier, 13)}<b>${count}</b>`;
    containerEl.appendChild(badge);
  }
}

function updateWinStreakFlame(winnerData) {
  const streakContainer = document.getElementById('winStreakContainer');
  const winAvatarEl = document.getElementById('winAvatar');
  if (!streakContainer) return;

  const AVATAR_STREAK_CLASSES = [
    'streak-tier-orange', 'streak-tier-cyan', 'streak-tier-violet',
    'streak-tier-gold', 'streak-tier-mythic', 'streak-tier-broken'
  ];
  if (winAvatarEl) {
    AVATAR_STREAK_CLASSES.forEach(c => winAvatarEl.classList.remove(c));
  }

  if (!winnerData) {
    streakContainer.style.display = 'none';
    return;
  }

  const rawId = winnerData.uniqueId || winnerData.userId || winnerData.id || winnerData.nickname || winnerData.userName || '';
  const currentWinnerId = String(rawId).trim();
  const currentWinnerName = String(winnerData.nickname || winnerData.userName || currentWinnerId).trim();

  // Abaikan entitas sistem otomatis (starter kata otomatis)
  if (!currentWinnerId || currentWinnerId.toLowerCase() === 'system' || currentWinnerName.toLowerCase() === 'sistem' || currentWinnerName.toLowerCase() === 'target sblm') {
    streakContainer.style.display = 'none';
    return;
  }

  let brokenStreak = null;
  if (activeChampionStreak.userId && activeChampionStreak.userId.toLowerCase() === currentWinnerId.toLowerCase()) {
    activeChampionStreak.count++;
    activeChampionStreak.userName = currentWinnerName || activeChampionStreak.userName;
  } else {
    if (activeChampionStreak.userId && activeChampionStreak.count >= 2) {
      brokenStreak = {
        userId: activeChampionStreak.userId,
        userName: activeChampionStreak.userName,
        count: activeChampionStreak.count
      };
    }
    activeChampionStreak.userId = currentWinnerId;
    activeChampionStreak.userName = currentWinnerName;
    activeChampionStreak.count = 1;
  }

  const streak = activeChampionStreak.count;

  if (brokenStreak) {
    const brokenTier = getStreakTierInfo(brokenStreak.count);
    if (winAvatarEl) winAvatarEl.classList.add('streak-tier-broken');
    streakContainer.className = 'win-streak-container is-broken';
    streakContainer.innerHTML = `
      <div class="streak-break-wrap">
        <div class="streak-split-box">
          <div class="streak-spark-ring"></div>
          <svg viewBox="0 0 24 24" class="streak-half-tl"><path fill="${brokenTier.color}" d="${STREAK_FLAME_SVG_PATH}"/></svg>
          <svg viewBox="0 0 24 24" class="streak-half-br"><path fill="${brokenTier.color}" d="${STREAK_FLAME_SVG_PATH}"/></svg>
          <span class="streak-slash-bar"></span>
        </div>
        <div class="streak-old-num-wrap">
          <span class="streak-old-num" style="color: ${brokenTier.color};">${brokenStreak.count}</span>
          <span class="streak-strike-bar"></span>
        </div>
        <span class="streak-broken-label">STREAK BROKEN!</span>
      </div>
    `;
    streakContainer.style.display = 'flex';
  } else if (streak >= 2) {
    const tier = getStreakTierInfo(streak);
    if (winAvatarEl) winAvatarEl.classList.add('streak-' + tier.tierClass);
    streakContainer.className = `win-streak-container ${tier.tierClass}`;
    streakContainer.innerHTML = `
      <span class="win-streak-flame"><i class="fa-solid fa-fire-flame-curved"></i></span>
      <span id="winStreakCount" class="win-streak-num">${streak}</span>
    `;
    streakContainer.style.display = 'flex';
  } else {
    streakContainer.style.display = 'none';
  }

  if (typeof renderLeaderboard === 'function') {
    renderLeaderboard();
  }
}

function buildWinRankBadgeHTML(rankInfo) {
  const rank = rankInfo.newRank || 1;
  const totalPts = rankInfo.newPts || 0;
  const climbed = (rankInfo.prevRank && rankInfo.prevRank > rank) ? (rankInfo.prevRank - rank) : 0;
  const isNewEntry = (!rankInfo.prevRank && rank <= 10 && rankInfo.prevPts === 0);
  const iconClass = (rank === 1) ? 'fa-solid fa-crown' : 'fa-solid fa-ranking-star';
  let deltaHtml = '';
  if (climbed > 0) {
    deltaHtml = `<span class="win-rank-up-chip"><i class="fa-solid fa-arrow-up"></i>${climbed}</span>`;
  } else if (isNewEntry) {
    deltaHtml = `<span class="win-rank-up-chip">BARU</span>`;
  }
  return `<i class="${iconClass}"></i><span class="win-rank-num">#${rank}</span><span class="win-rank-sep">&middot;</span><span>${totalPts} PTS</span>${deltaHtml}`;
}

function buildTopRankedListMarkup(rankedList, opts) {
  const cfg = opts || {};
  const limit = (cfg.limit === 20) ? 20 : 10;
  const layout = (limit === 20 && cfg.layout === '2page') ? '2page' : (limit === 20 ? '2col' : '1col');
  const page = (cfg.page === 2) ? 2 : 1;
  const suffix = cfg.scoreSuffix || '';
  const winnerSnap = cfg.winnerSnap || null;
  const winUser = (cfg.winnerUsername || (winnerSnap && winnerSnap.username) || '').toLowerCase();
  const capped = (rankedList || []).slice(0, limit);

  if (capped.length === 0) {
    return { html: '<div class="win-top10-empty">Belum ada skor di sesi ini</div>', isTwoCol: false, hasPage2: false, winnerPtsElId: '' };
  }

  let items = capped;
  let isTwoCol = false;
  let hasPage2 = false;

  if (layout === '2col' && capped.length > 10) {
    isTwoCol = true;
    // Interleave left column (1..10) & right column (11..20)
    const left = capped.slice(0, 10);
    const right = capped.slice(10, 20);
    const ordered = [];
    for (let i = 0; i < 10; i++) {
      if (left[i]) ordered.push(left[i]);
      if (right[i]) ordered.push(right[i]);
    }
    items = ordered;
  } else if (layout === '2page') {
    hasPage2 = capped.length > 10;
    items = (page === 2 && hasPage2) ? capped.slice(10, 20) : capped.slice(0, 10);
  }

  const climbed = (winnerSnap && winnerSnap.prevRank && winnerSnap.newRank && winnerSnap.prevRank > winnerSnap.newRank)
    ? (winnerSnap.prevRank - winnerSnap.newRank)
    : 0;
  const stagger = isTwoCol ? 16 : 42;
  const ptsElIdPrefix = cfg.ptsElId || 'winTop10WinnerPts';
  let winnerPtsElId = '';

  const html = items.map((item, idx) => {
    const isWin = !!winUser && String(item.username || '').toLowerCase() === winUser;
    const rankCls = item.rank <= 3 ? ` rank-${item.rank}` : '';
    const winCls = isWin ? ' is-round-winner' : '';
    const safeName = typeof escapeHTML === 'function' ? escapeHTML(item.username) : item.username;
    const avSrc = item.fallbackAvatarUri || (typeof resolveViewerAvatar === 'function'
      ? resolveViewerAvatar(item.avatar, item.username)
      : (item.avatar || DEFAULT_VIEWER_AVATAR));
    const deltaChip = (!isTwoCol && isWin && climbed > 0)
      ? `<span class="win-top10-delta"><i class="fa-solid fa-arrow-up"></i>${climbed}</span>`
      : '';
    const ptsAttr = isWin ? ` id="${ptsElIdPrefix}"` : '';
    if (isWin) winnerPtsElId = ptsElIdPrefix;
    const initialNum = (isWin && winnerSnap && typeof winnerSnap.prevPts === 'number' && winnerSnap.prevPts < item.pts && !suffix)
      ? winnerSnap.prevPts
      : item.pts;

    return `<div class="win-top10-row${rankCls}${winCls}" style="animation-delay:${idx * stagger}ms;">`
      + `<span class="win-top10-rank">${item.rank}</span>`
      + `<img class="win-top10-avatar" referrerpolicy="no-referrer" src="${avSrc}" alt="" onerror="if(typeof handleViewerAvatarError==='function'){handleViewerAvatarError(this,'${safeName.replace(/'/g, '')}');}">`
      + `<span class="win-top10-name">${safeName}</span>`
      + deltaChip
      + `<span class="win-top10-pts"${ptsAttr}>${initialNum}${suffix}</span>`
      + `</div>`;
  }).join('');

  return { html, isTwoCol, hasPage2, winnerPtsElId };
}
window.buildTopRankedListMarkup = buildTopRankedListMarkup;

function renderWinOverlayTop10(rankedList, winnerSnap, pageOverride, targetIds) {
  const ids = targetIds || {};
  const listEl = document.getElementById(ids.listId || 'winTop10List');
  const headingEl = document.getElementById(ids.headingId || 'winTop10Heading');
  const pillEl = document.getElementById(ids.pillId || 'winTop10WinnerPill');
  const pageBadgeEl = document.getElementById(ids.pageBadgeId || 'winTop10PageBadge');
  if (!listEl) return { ok: false, hasPage2: false };

  const limit = (typeof topRankListLimit === 'number' && topRankListLimit === 20) ? 20 : 10;
  const layout = (typeof top20Layout === 'string' && top20Layout === '2page') ? '2page' : '2col';
  const page = (pageOverride === 2) ? 2 : 1;

  const isTourneyRace = (typeof tourneySettings !== 'undefined' && tourneySettings && tourneySettings.enabled && tourneySettings.resetLeaderboardOnWin);
  if (headingEl) {
    headingEl.textContent = isTourneyRace ? `TOP ${limit} TURNAMEN` : `TOP ${limit} SESI INI`;
  }

  const built = buildTopRankedListMarkup(rankedList, {
    limit,
    layout,
    page,
    winnerSnap,
    ptsElId: ids.ptsElId || 'winTop10WinnerPts'
  });

  if (!rankedList || rankedList.length === 0) {
    listEl.classList.remove('is-two-col');
    listEl.innerHTML = built.html;
    if (pillEl) pillEl.style.display = 'none';
    if (pageBadgeEl) pageBadgeEl.style.display = 'none';
    return { ok: false, hasPage2: false };
  }

  const winUser = winnerSnap && winnerSnap.username ? winnerSnap.username : '';
  if (pillEl) {
    if (winUser && winnerSnap && winnerSnap.earnedPts > 0) {
      const cleanWinName = String(winUser).replace(/^@+/, '');
      pillEl.textContent = `@${cleanWinName} +${winnerSnap.earnedPts}`;
      pillEl.style.display = 'inline-flex';
    } else {
      pillEl.style.display = 'none';
    }
  }

  if (pageBadgeEl) {
    if (limit === 20 && layout === '2page' && built.hasPage2) {
      pageBadgeEl.textContent = page === 2 ? 'HAL 2/2 (11–20)' : 'HAL 1/2 (1–10)';
      pageBadgeEl.style.display = 'inline-flex';
    } else {
      pageBadgeEl.style.display = 'none';
    }
  }

  listEl.classList.toggle('is-two-col', built.isTwoCol);
  listEl.innerHTML = built.html;

  // Animate the winner's row points rolling smoothly from prevPts -> newPts after rows settle
  if (page === 1 && built.winnerPtsElId && winnerSnap && typeof winnerSnap.prevPts === 'number' && winnerSnap.newPts > winnerSnap.prevPts) {
    const ptsTargetEl = document.getElementById(built.winnerPtsElId);
    if (ptsTargetEl) {
      const fromPts = winnerSnap.prevPts;
      const toPts = winnerSnap.newPts;
      const dur = 1050;
      _winTop10RowDelayTimer = setTimeout(() => {
        const startTs = performance.now();
        const stepRow = (now) => {
          const t = Math.min(1, (now - startTs) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          ptsTargetEl.textContent = String(Math.round(fromPts + (toPts - fromPts) * eased));
          if (t < 1) {
            _winTop10RowRaf = requestAnimationFrame(stepRow);
          } else {
            _winTop10RowRaf = null;
          }
        };
        _winTop10RowRaf = requestAnimationFrame(stepRow);
      }, 360);
    }
  }
  return { ok: true, hasPage2: built.hasPage2 };
}

function runWinPointsCounterAndRankMorph(earnedPts, rankSnap, revealToken) {
  const winPtsEl = document.getElementById('winPts');
  if (!winPtsEl) return;

  const targetPts = Math.max(0, parseInt(earnedPts, 10) || 0);
  const noAnim = document.body && document.body.classList.contains('no-animations');

  winPtsEl.classList.remove('win-pts-slot-out', 'win-pts-slot-in', 'win-pts-rank-mode', 'is-rank-king', 'win-pts-pop');

  const triggerRankMorph = () => {
    if (revealToken !== _winRevealToken || !rankSnap || !rankSnap.newRank) return;
    if (noAnim) {
      winPtsEl.classList.add('win-pts-rank-mode');
      if (rankSnap.newRank === 1) winPtsEl.classList.add('is-rank-king');
      winPtsEl.innerHTML = buildWinRankBadgeHTML(rankSnap);
      return;
    }
    winPtsEl.classList.remove('win-pts-pop');
    winPtsEl.classList.add('win-pts-slot-out');
    _winPtsMorphSwapTimer = setTimeout(() => {
      if (revealToken !== _winRevealToken) return;
      winPtsEl.classList.remove('win-pts-slot-out');
      winPtsEl.classList.add('win-pts-rank-mode', 'win-pts-slot-in');
      if (rankSnap.newRank === 1) winPtsEl.classList.add('is-rank-king');
      winPtsEl.innerHTML = buildWinRankBadgeHTML(rankSnap);
    }, 280);
  };

  if (targetPts <= 0 || noAnim) {
    if (targetPts > 0) winPtsEl.textContent = `+${targetPts} Pts`;
    if (rankSnap && rankSnap.newRank) {
      _winPtsMorphTimer = setTimeout(triggerRankMorph, noAnim ? 900 : 1200);
    }
    return;
  }

  // Step 1: Tunggu overlay selesai masuk (~340ms) lalu hitung mulus +0 -> +targetPts Pts
  winPtsEl.classList.add('win-pts-counting');
  winPtsEl.textContent = '+0 Pts';
  const countDur = Math.min(1450, Math.max(1050, 900 + targetPts * 18));
  _winPtsStartTimer = setTimeout(() => {
    if (revealToken !== _winRevealToken) return;
    const startTs = performance.now();
    const tickCount = (now) => {
      if (revealToken !== _winRevealToken) return;
      const t = Math.min(1, (now - startTs) / countDur);
      const eased = 1 - Math.pow(1 - t, 3);
      const curVal = Math.round(targetPts * eased);
      winPtsEl.textContent = `+${curVal} Pts`;
      if (t < 1) {
        _winPtsAnimRaf = requestAnimationFrame(tickCount);
      } else {
        _winPtsAnimRaf = null;
        winPtsEl.classList.remove('win-pts-counting');
        winPtsEl.textContent = `+${targetPts} Pts`;
        winPtsEl.classList.add('win-pts-pop');
        // Step 2: Tahan ~950ms agar penonton sempat membaca +N Pts, lalu morph ke peringkat
        if (rankSnap && rankSnap.newRank) {
          _winPtsMorphTimer = setTimeout(triggerRankMorph, 950);
        }
      }
    };
    _winPtsAnimRaf = requestAnimationFrame(tickCount);
  }, 340);
}

function resolveWinnerRankSnapshot(earnedFallback) {
  const freshSnap = window._lastWinRankSnapshot;
  if (freshSnap && (Date.now() - freshSnap.ts) < 8000) {
    return freshSnap;
  }
  const winNameEl = document.getElementById('winName');
  const rawName = winNameEl ? winNameEl.textContent.replace(/^@+/, '').trim() : '';
  if (!rawName || typeof getRankedSessionPlayers !== 'function') return null;
  const list = getRankedSessionPlayers();
  const hit = list.find(p => p.username.toLowerCase() === rawName.toLowerCase());
  if (!hit) return null;
  return {
    username: hit.username,
    earnedPts: earnedFallback || 0,
    prevPts: Math.max(0, hit.pts - (earnedFallback || 0)),
    newPts: hit.pts,
    prevRank: hit.rank,
    newRank: hit.rank,
    ts: Date.now()
  };
}

function triggerWinTransition(winDuration, isMultiWinner = false) {
  if (typeof window.pulseAmbientBg === 'function') window.pulseAmbientBg('win');
  const overlayId = isMultiWinner ? 'multiWinOverlay' : 'winOverlay';
  const footerId = isMultiWinner ? 'multiWinFooter' : 'winFooter';
  const progressId = isMultiWinner ? 'multiLikeProgressContainer' : 'likeProgressContainer';

  const activeOverlay = document.getElementById(overlayId);
  const activeFooter = document.getElementById(footerId);
  const activeProgress = document.getElementById(progressId);

  // Update visual api win streak untuk seluruh mode single-winner (kecuali multi-winner)
  if (!isMultiWinner) {
    updateWinStreakFlame(lastRoundWinner);
  } else {
    const streakContainer = document.getElementById('winStreakContainer');
    if (streakContainer) streakContainer.style.display = 'none';
  }
  
  if (isMultiWinner) {
    const multiWinTitle = document.getElementById('multiWinTitle');
    if (multiWinTitle) {
      if (currentGameMode === 'squareword') {
        multiWinTitle.textContent = '🎉 KOTAK KATA 5×5 SELESAI!';
      } else if (currentGameMode === 'wordgrid') {
        multiWinTitle.textContent = 'LEADERBOARD WORD GRID';
      } else if (currentGameMode === 'wordcluster') {
        multiWinTitle.textContent = `TOPIK SELESAI: ${wordClusterCurrentTopic || 'WORD CLUSTER'}`;
      } else if (currentGameMode === 'xordle') {
        multiWinTitle.textContent = 'XORDLE 2/2 SELESAI!';
      } else {
        multiWinTitle.textContent = 'ROUND COMPLETED!';
      }
    }
  }

  // Guard: cegah trigger ganda (chat flood) yang mengulang animasi, suara & confetti -> kedip
  if (_isWinPreviewActive) {
    _isWinPreviewActive = false;
    cancelWinOverlayAnimations();
    if (activeOverlay) activeOverlay.classList.remove('show');
    resetWinOverlayPhases();
    restoreWinOverlayDefaultLabels();
  }
  if (_winRevealPending || (activeOverlay && activeOverlay.classList.contains('show'))) return;
  _winRevealPending = true;
  cancelWinOverlayAnimations();
  resetWinOverlayPhases();
  if (!isMultiWinner) {
    restoreWinOverlayDefaultLabels();
  }
  const revealToken = _winRevealToken;

  // Parse numeric earned points from #winPts (supports "+10 Pts", "+25 Pts", etc.)
  let parsedEarnedPts = 0;
  let winnerRankSnap = null;
  let shouldShowTop10 = false;
  let rankedListForTop10 = [];

  if (!isMultiWinner) {
    const winPtsEl = document.getElementById('winPts');
    if (winPtsEl) {
      const m = String(winPtsEl.textContent || '').match(/\d+/);
      if (m) parsedEarnedPts = parseInt(m[0], 10) || 0;
    }
    winnerRankSnap = resolveWinnerRankSnapshot(parsedEarnedPts);
    if (!parsedEarnedPts && winnerRankSnap && winnerRankSnap.earnedPts) {
      parsedEarnedPts = winnerRankSnap.earnedPts;
    }
  } else {
    winnerRankSnap = resolveWinnerRankSnapshot(0);
  }

  const modePref = (typeof topRankDisplayMode === 'string') ? topRankDisplayMode : 'top3';
  const overlayOn = (modePref === 'top10_overlay' || modePref === 'both');
  const parsedInt = parseInt(typeof top10EveryNRounds !== 'undefined' ? top10EveryNRounds : 1, 10);
  const intervalN = (Number.isFinite(parsedInt) && parsedInt >= 1) ? parsedInt : 1;
  if (overlayOn) {
    _winTop10RoundCounter++;
    if (_winTop10RoundCounter % intervalN === 0) {
      rankedListForTop10 = typeof getRankedSessionPlayers === 'function' ? getRankedSessionPlayers() : [];
      shouldShowTop10 = rankedListForTop10.length > 0;
    }
  }

  const useTop20TwoPage = shouldShowTop10
    && (typeof topRankListLimit === 'number' && topRankListLimit === 20)
    && (typeof top20Layout === 'string' && top20Layout === '2page')
    && rankedListForTop10.length > 10;

  const dots = document.getElementById(isMultiWinner ? 'multiWinPhaseDots' : 'winPhaseDots');
  const dot3 = document.getElementById(isMultiWinner ? 'multiWinPhaseDot3' : 'winPhaseDot3');
  if (dots) {
    dots.style.display = shouldShowTop10 ? 'flex' : 'none';
    if (dot3) dot3.style.display = useTop20TwoPage ? 'inline-block' : 'none';
  }

  const revealOverlay = () => {
    // Tampilkan di frame berikutnya agar perubahan teks/avatar sudah ter-layout dulu
    requestAnimationFrame(() => {
      if (revealToken !== _winRevealToken) return; // sudah di-skip host
      _winRevealPending = false;
      if (activeOverlay) activeOverlay.classList.add('show');
      if (isMultiWinner) {
        startMultiWinAutoScroll();

        // Transisi halus Fase 1 (Daftar Pemenang) -> Fase 2 (Overlay Top 10 / Top 20)
        if (shouldShowTop10) {
          const multiTargetIds = {
            listId: 'multiWinTop10List',
            headingId: 'multiWinTop10Heading',
            pillId: 'multiWinTop10WinnerPill',
            pageBadgeId: 'multiWinTop10PageBadge',
            ptsElId: 'multiWinTop10WinnerPts'
          };
          _winTop10SwitchTimer = setTimeout(() => {
            if (revealToken !== _winRevealToken) return;
            if (typeof stopMultiWinAutoScroll === 'function') stopMultiWinAutoScroll();
            const multiCard = document.querySelector('#multiWinOverlay .win-card');
            const pWin = document.getElementById('multiWinPhaseWinners');
            const pT10 = document.getElementById('multiWinPhaseTop10');
            const dot1 = document.getElementById('multiWinPhaseDot1');
            const dot2 = document.getElementById('multiWinPhaseDot2');
            const dot3El = document.getElementById('multiWinPhaseDot3');
            const res = renderWinOverlayTop10(rankedListForTop10, winnerRankSnap, 1, multiTargetIds);
            if (res && res.ok) {
              if (multiCard) multiCard.classList.add('is-showing-top10');
              if (pWin) { pWin.classList.remove('win-phase-active'); pWin.classList.add('win-phase-hidden'); }
              if (pT10) {
                pT10.classList.remove('win-phase-hidden');
                pT10.classList.add('win-phase-active');
                pT10.setAttribute('aria-hidden', 'false');
              }
              if (dot1) dot1.classList.remove('active');
              if (dot2) dot2.classList.add('active');
              if (dot3El) dot3El.classList.remove('active');

              // Jika Top 20 layout 1 Kolom x 2 Halaman, lanjut otomatis ke Hal 2 (Rank 11-20)
              if (useTop20TwoPage && res.hasPage2) {
                _winTop10Page2Timer = setTimeout(() => {
                  if (revealToken !== _winRevealToken) return;
                  renderWinOverlayTop10(rankedListForTop10, winnerRankSnap, 2, multiTargetIds);
                  if (dot2) dot2.classList.remove('active');
                  if (dot3El) dot3El.classList.add('active');
                }, 4000);
              }
            }
          }, 4200);
        }
      } else {
        // Jalankan animasi counter +0 -> +N Pts lalu morph ke peringkat di baris yang sama
        runWinPointsCounterAndRankMorph(parsedEarnedPts, winnerRankSnap, revealToken);

        // Jika opsi Overlay Top 10/20 aktif untuk ronde ini, crossfade ke Fase 2
        if (shouldShowTop10) {
          _winTop10SwitchTimer = setTimeout(() => {
            if (revealToken !== _winRevealToken) return;
            const winCard = document.querySelector('#winOverlay .win-card');
            const pWin = document.getElementById('winPhaseWinner');
            const pT10 = document.getElementById('winPhaseTop10');
            const dot1 = document.getElementById('winPhaseDot1');
            const dot2 = document.getElementById('winPhaseDot2');
            const dot3El = document.getElementById('winPhaseDot3');
            const res = renderWinOverlayTop10(rankedListForTop10, winnerRankSnap, 1);
            if (res && res.ok) {
              if (winCard) winCard.classList.add('is-showing-top10');
              if (pWin) { pWin.classList.remove('win-phase-active'); pWin.classList.add('win-phase-hidden'); }
              if (pT10) {
                pT10.classList.remove('win-phase-hidden');
                pT10.classList.add('win-phase-active');
                pT10.setAttribute('aria-hidden', 'false');
              }
              if (dot1) dot1.classList.remove('active');
              if (dot2) dot2.classList.add('active');
              if (dot3El) dot3El.classList.remove('active');

              // Jika Top 20 layout 1 Kolom x 2 Halaman, lanjut otomatis ke Hal 2 (Rank 11-20)
              if (useTop20TwoPage && res.hasPage2) {
                _winTop10Page2Timer = setTimeout(() => {
                  if (revealToken !== _winRevealToken) return;
                  renderWinOverlayTop10(rankedListForTop10, winnerRankSnap, 2);
                  if (dot2) dot2.classList.remove('active');
                  if (dot3El) dot3El.classList.add('active');
                }, 4000);
              }
            }
          }, 4700);
        }
      }
      if (window.sounds) window.sounds.playWin();
      if (window.playHostAudio) playHostAudio('win');
      
      // Burst confetti setelah kartu mulai muncul, bukan di frame yang sama
      if (typeof triggerConfetti === 'function') {
        setTimeout(triggerConfetti, 180);
      }
    });
  };

  // Tunggu avatar pemenang selesai di-download & di-decode (maks 350ms)
  // agar foto tidak "pop-in" / berkedip di tengah animasi kartu.
  const winAvatarEl = !isMultiWinner ? document.getElementById('winAvatar') : null;
  if (winAvatarEl && typeof winAvatarEl.decode === 'function' && !winAvatarEl.complete) {
    let revealed = false;
    const once = () => { if (!revealed) { revealed = true; revealOverlay(); } };
    winAvatarEl.decode().then(once, once);
    setTimeout(once, 350);
  } else {
    revealOverlay();
  }
  
  if (isLikeRestartEnabled) {
    isWaitingForLikes = true;
    currentLikes = 0;
    if (activeFooter) activeFooter.style.display = 'none';
    if (activeProgress) activeProgress.style.display = 'block';
    updateLikeProgressBar();
  } else {
    isWaitingForLikes = false;
    if (activeFooter) activeFooter.style.display = 'block';
    if (activeProgress) activeProgress.style.display = 'none';
    
    // Beri cukup waktu membaca Top 10 / Top 20 (termasuk Hal 2 jika 2 halaman)
    const minNeededMs = useTop20TwoPage ? 14200 : (shouldShowTop10 ? 10200 : 5200);
    const effectiveDuration = Math.max(winDuration || 5000, minNeededMs);
    _winAutoRestartTimer = setTimeout(() => {
      if (revealToken !== _winRevealToken) return;
      // Set to true temporarily so executeRestartTransition works
      isWaitingForLikes = true;
      executeRestartTransition();
    }, effectiveDuration);
  }
}
window.triggerWinTransition = triggerWinTransition;

// Live Host Preview of #winOverlay (+0 -> +N Pts -> Rank Morph -> Top 10 / Top 20)
window.previewWinTop10Overlay = function(e) {
  if (e) e.stopPropagation();
  const dropdown = document.getElementById('settingsDropdown');
  if (dropdown) dropdown.classList.remove('open');

  // Jika sedang di mode Word Clash, tampilkan preview Champion + Top 10/20 HOF Word Clash
  if (typeof currentGameMode === 'string' && currentGameMode === 'wordclash' && typeof window.previewWordClashTopOverlay === 'function') {
    window.previewWordClashTopOverlay();
    return;
  }

  const winOverlay = document.getElementById('winOverlay');
  if (!winOverlay) return;

  cancelWinOverlayAnimations();
  resetWinOverlayPhases();
  _winRevealToken++;
  const revealToken = _winRevealToken;
  _winRevealPending = false;
  _isWinPreviewActive = true;
  isWaitingForLikes = true;

  const limit = (typeof topRankListLimit === 'number' && topRankListLimit === 20) ? 20 : 10;
  const layout = (typeof top20Layout === 'string' && top20Layout === '2page') ? '2page' : '2col';

  const demoPool = [
    { username: 'arumi_id',     pts: 664, avatar: '' },
    { username: 'zai.imah',     pts: 248, avatar: '' },
    { username: 'executor',     pts: 182, avatar: '' },
    { username: 'bima_k',       pts: 175, avatar: '' },
    { username: 'nadia99',      pts: 160, avatar: '' },
    { username: 'fajar.s',      pts: 142, avatar: '' },
    { username: 'dinda_w',      pts: 128, avatar: '' },
    { username: 'rizky_pro',    pts: 115, avatar: '' },
    { username: 'salsa_m',      pts: 98,  avatar: '' },
    { username: 'galih_x',      pts: 84,  avatar: '' },
    { username: 'syazana_id',   pts: 78,  avatar: '' },
    { username: 'ethan_live',   pts: 72,  avatar: '' },
    { username: 'klara.putri',  pts: 65,  avatar: '' },
    { username: 'vino_ganteng', pts: 58,  avatar: '' },
    { username: 'mira.kecil',   pts: 54,  avatar: '' },
    { username: 'rehan_07',     pts: 49,  avatar: '' },
    { username: 'tania_cute',   pts: 44,  avatar: '' },
    { username: 'ilham_sby',    pts: 38,  avatar: '' },
    { username: 'putra_jkt',    pts: 32,  avatar: '' },
    { username: 'nabila_zz',    pts: 26,  avatar: '' }
  ];

  // Gunakan data sesi nyata jika ada; jika limit 20 & data nyata < 11, lengkapi dengan pemain demo khusus preview
  let rankedList = (typeof getRankedSessionPlayers === 'function') ? getRankedSessionPlayers() : [];
  if (rankedList.length === 0) {
    rankedList = demoPool.slice(0, limit).map((p, i) => ({ ...p, rank: i + 1 }));
  } else if (limit === 20 && rankedList.length < 15) {
    const existingNames = new Set(rankedList.map(p => p.username.toLowerCase()));
    const minPts = Math.max(10, rankedList[rankedList.length - 1].pts - 4);
    const padded = rankedList.slice();
    let pIdx = 0;
    while (padded.length < 20 && pIdx < demoPool.length) {
      const cand = demoPool[pIdx++];
      if (existingNames.has(cand.username.toLowerCase())) continue;
      padded.push({ username: cand.username, pts: Math.max(5, minPts - pIdx * 2), avatar: '', rank: padded.length + 1 });
    }
    rankedList = padded;
  }

  const pick = rankedList[Math.min(2, rankedList.length - 1)];
  const simGain = 15;
  const demoSnap = {
    username: pick.username,
    earnedPts: simGain,
    prevPts: Math.max(0, pick.pts - simGain),
    newPts: pick.pts,
    prevRank: Math.min(rankedList.length, pick.rank + 2),
    newRank: pick.rank,
    ts: Date.now()
  };

  const useTwoPagePreview = (limit === 20 && layout === '2page' && rankedList.length > 10);

  const winAvatar = document.getElementById('winAvatar');
  const winTitle = document.getElementById('winTitleText');
  const winName = document.getElementById('winName');
  const winPts = document.getElementById('winPts');
  const winSub = document.getElementById('winSubtitleText');
  const winWord = document.getElementById('winWord');
  const winStreak = document.getElementById('winStreakContainer');
  const likeBox = document.getElementById('likeProgressContainer');
  const footer = document.getElementById('winFooter');
  const dots = document.getElementById('winPhaseDots');
  const dot3 = document.getElementById('winPhaseDot3');

  if (winAvatar) {
    if (typeof applyAvatarToImg === 'function') {
      applyAvatarToImg(winAvatar, pick.avatar, pick.username);
    } else {
      winAvatar.src = DEFAULT_VIEWER_AVATAR;
    }
  }
  if (winTitle) winTitle.textContent = 'PREVIEW PEMENANG';
  if (winName) winName.textContent = '@' + demoSnap.username;
  if (winPts) winPts.textContent = `+${demoSnap.earnedPts} Pts`;
  if (winSub) winSub.textContent = 'Kata rahasia:';
  if (winWord) winWord.textContent = 'NAKAL';
  if (winStreak) winStreak.style.display = 'none';
  if (likeBox) likeBox.style.display = 'none';
  if (footer) {
    footer.style.display = 'block';
    footer.textContent = 'Mode Preview — klik di mana saja untuk tutup';
  }
  if (dots) dots.style.display = 'flex';
  if (dot3) dot3.style.display = useTwoPagePreview ? 'inline-block' : 'none';

  winOverlay.classList.add('show');
  runWinPointsCounterAndRankMorph(demoSnap.earnedPts, demoSnap, revealToken);

  _winTop10SwitchTimer = setTimeout(() => {
    if (revealToken !== _winRevealToken) return;
    const winCard = document.querySelector('#winOverlay .win-card');
    const pWin = document.getElementById('winPhaseWinner');
    const pT10 = document.getElementById('winPhaseTop10');
    const dot1 = document.getElementById('winPhaseDot1');
    const dot2 = document.getElementById('winPhaseDot2');
    const dot3El = document.getElementById('winPhaseDot3');
    const res = renderWinOverlayTop10(rankedList, demoSnap, 1);
    if (res && res.ok) {
      if (winCard) winCard.classList.add('is-showing-top10');
      if (pWin) { pWin.classList.remove('win-phase-active'); pWin.classList.add('win-phase-hidden'); }
      if (pT10) {
        pT10.classList.remove('win-phase-hidden');
        pT10.classList.add('win-phase-active');
        pT10.setAttribute('aria-hidden', 'false');
      }
      if (dot1) dot1.classList.remove('active');
      if (dot2) dot2.classList.add('active');
      if (dot3El) dot3El.classList.remove('active');

      if (useTwoPagePreview && res.hasPage2) {
        _winTop10Page2Timer = setTimeout(() => {
          if (revealToken !== _winRevealToken) return;
          renderWinOverlayTop10(rankedList, demoSnap, 2);
          if (dot2) dot2.classList.remove('active');
          if (dot3El) dot3El.classList.add('active');
        }, 4000);
      }
    }
  }, 4700);

  // Tutup preview saat klik overlay atau otomatis setelah selesai
  const closeOnClick = () => {
    if (_isWinPreviewActive) executeRestartTransition();
  };
  _winPreviewClickHandler = closeOnClick;
  _winPreviewClickTimer = setTimeout(() => {
    _winPreviewClickTimer = null;
    if (revealToken === _winRevealToken && _isWinPreviewActive) {
      winOverlay.addEventListener('click', closeOnClick);
    }
  }, 250);
  _winAutoRestartTimer = setTimeout(() => {
    if (revealToken === _winRevealToken && _isWinPreviewActive) executeRestartTransition();
  }, useTwoPagePreview ? 15000 : 11000);
};

// ═══════════════════════════════════════════════════════════════════
// MULTI-WINNER OVERLAY AUTO-SCROLL SYSTEM (BROADCAST QUALITY)
// ═══════════════════════════════════════════════════════════════════
let multiWinScrollRAF = null;
let multiWinScrollTimer = null;
let multiWinIsHovered = false;

function stopMultiWinAutoScroll() {
  if (multiWinScrollRAF) {
    cancelAnimationFrame(multiWinScrollRAF);
    multiWinScrollRAF = null;
  }
  if (multiWinScrollTimer) {
    clearTimeout(multiWinScrollTimer);
    multiWinScrollTimer = null;
  }
  const list = document.getElementById('multiWinList');
  if (list) {
    list.classList.remove('has-overflow');
  }
}

function startMultiWinAutoScroll() {
  stopMultiWinAutoScroll();
  const list = document.getElementById('multiWinList');
  if (!list) return;

  list.scrollTop = 0;

  // Pasang listener hover agar jika host mengarahkan mouse, scrolling berhenti sementara
  if (!list._hasAutoScrollListeners) {
    list._hasAutoScrollListeners = true;
    list.addEventListener('mouseenter', () => { multiWinIsHovered = true; });
    list.addEventListener('mouseleave', () => { multiWinIsHovered = false; });
  }

  // Jeda 1.5 detik agar penonton sempat membaca Juara 1 (MVP) dan animasi kartu selesai
  multiWinScrollTimer = setTimeout(() => {
    const scrollMax = list.scrollHeight - list.clientHeight;
    // Jika daftar pendek dan muat di dalam kartu (tidak meluap), tidak perlu auto-scroll
    if (scrollMax <= 10) {
      list.classList.remove('has-overflow');
      return;
    }

    list.classList.add('has-overflow');

    const SCROLL_SPEED = 28; // Pixel per detik (kecepatan stabil, nyaman dibaca di video stream HP)
    let lastTime = null;
    let direction = 1; // 1 = scroll ke bawah, -1 = scroll ke atas (ping-pong smooth)
    let isPaused = false;

    function step(timestamp) {
      const overlay = document.getElementById('multiWinOverlay');
      if (!overlay || !overlay.classList.contains('show')) {
        stopMultiWinAutoScroll();
        return;
      }

      if (!lastTime) lastTime = timestamp;
      const deltaTime = (timestamp - lastTime) / 1000;
      lastTime = timestamp;

      if (!isPaused && !multiWinIsHovered) {
        if (direction === 1) {
          list.scrollTop += SCROLL_SPEED * deltaTime;
          if (list.scrollTop >= scrollMax - 2) {
            list.scrollTop = scrollMax;
            isPaused = true;
            // Jeda 2.2 detik di posisi paling bawah agar nama penutup terbaca jelas
            multiWinScrollTimer = setTimeout(() => {
              direction = -1;
              isPaused = false;
              lastTime = null;
              multiWinScrollRAF = requestAnimationFrame(step);
            }, 2200);
            return;
          }
        } else {
          // Scroll kembali ke atas dengan kecepatan 1.5x lebih cepat agar dinamis
          list.scrollTop -= (SCROLL_SPEED * 1.5) * deltaTime;
          if (list.scrollTop <= 2) {
            list.scrollTop = 0;
            isPaused = true;
            // Jeda 2.0 detik di posisi paling atas sebelum siklus bergulir lagi
            multiWinScrollTimer = setTimeout(() => {
              direction = 1;
              isPaused = false;
              lastTime = null;
              multiWinScrollRAF = requestAnimationFrame(step);
            }, 2000);
            return;
          }
        }
      }

      multiWinScrollRAF = requestAnimationFrame(step);
    }

    multiWinScrollRAF = requestAnimationFrame(step);
  }, 1500);
}

window.startMultiWinAutoScroll = startMultiWinAutoScroll;
window.stopMultiWinAutoScroll = stopMultiWinAutoScroll;

let TARGET_WORDS = [];
let VALID_WORDS = [];
let availableWords = [];
let discoveredLetters = [];
let bestGuess = null;
let word500History = []; // { word, c, p, a, score, userData }
if (typeof window !== 'undefined') window.word500History = word500History;
let word500PendingInvalidRow = null; // baris invalid yang sedang tampil di board (Word500/600)
let fillBlanksTargets = [];
let wordTangoTargets = []; // { word, length, missingIndices, solved, solver, points }
let wordTangoPool = []; // { id, char, used }
function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

let ytPlayer = null;
let musicQueue = [];
let activeMusic = null;
let isMusicPlaying = false;
let musicSettings = { maxGlobal: 20, maxUser: 2, maxDuration: 6, cooldownSeconds: 60, bannedKeywords: [], volume: 50, requestsEnabled: true, followerOnly: false, playerStyle: 'vinyl', randomGenre: 'milenial', playlistVisibleRows: 4, playlistScale: 100, playlistAutoScroll: true, playlistAccent: 'red', overlayVisible: true };
try {
  const saved = localStorage.getItem('music_settings');
  if (saved) {
    musicSettings = JSON.parse(saved);
    if (musicSettings.volume === undefined) musicSettings.volume = 50;
    if (musicSettings.requestsEnabled === undefined) musicSettings.requestsEnabled = true;
    if (musicSettings.followerOnly === undefined) musicSettings.followerOnly = false;
    if (musicSettings.cooldownSeconds === undefined) musicSettings.cooldownSeconds = 60;
    if (!musicSettings.playerStyle) musicSettings.playerStyle = 'vinyl';
    if (!musicSettings.randomGenre) musicSettings.randomGenre = 'milenial';
    if (musicSettings.playlistVisibleRows === undefined) musicSettings.playlistVisibleRows = 4;
    if (musicSettings.playlistScale === undefined) musicSettings.playlistScale = 100;
    if (musicSettings.playlistAutoScroll === undefined) musicSettings.playlistAutoScroll = true;
    if (!musicSettings.playlistAccent) musicSettings.playlistAccent = 'red';
    if (musicSettings.overlayVisible === undefined) musicSettings.overlayVisible = true;
  }
} catch(e) {}
let musicSongOffsets = {};
try {
  const savedSongOffsets = localStorage.getItem('music_song_offsets');
  if (savedSongOffsets) {
    musicSongOffsets = JSON.parse(savedSongOffsets);
  }
} catch(e) {}
let currentLyricsData = []; // [{ time: number, text: string }]
let currentLyricsIndex = -1;
let isLyricsLoading = false;
let previousMusicPlayerStyle = 'vinyl';
let musicUserCooldowns = {};
let lastUsername = "";
let lastLang = localStorage.getItem('wordle_lang') || "id";
let lastSessionId = "";
let reconnectTimer = null;
let isConnectedToTikTok = false;
let hasPlayedCloseAudio = false;
let isPlayEveryGiftSound = localStorage.getItem('wordle_playEveryGiftSound') === 'true';

window.togglePlayEveryGiftSound = function(val) {
  isPlayEveryGiftSound = val;
  localStorage.setItem('wordle_playEveryGiftSound', val);
};

// Leaderboard State
let playerPoints = {};
let currentLbTab = 'session';

// Daftar prefix khusus untuk seluruh mode game agar penyimpanan skor terisolasi 100%
const ALL_SPECIAL_PTS_PREFIXES = [
  'pts_w500_',
  'pts_w600_',
  'pts_wfit_',
  'pts_colorfit_',
  'pts_wloop_',
  'pts_fill_',
  'pts_tango_',
  'pts_wgrid_',
  'pts_sqword_',
  'pts_wladder_',
  'pts_betweenle_',
  'pts_cascadle_',
  'pts_wanderwords_',
  'pts_wordcluster_',
  'pts_wmatch_',
  'pts_wpyramid_',
  'pts_sambungkata_',
  'pts_antiwordle_',
  'pts_absurdle_',
  'pts_xordle_',
  'pts_warmle_',
  'pts_shuntle_',
  'pts_symble_',
  'pts_fibble_',
  'pts_wordclash_'
];

function isOtherGameModeKey(key) {
  return ALL_SPECIAL_PTS_PREFIXES.some(specialPrefix => key.startsWith(specialPrefix));
}
