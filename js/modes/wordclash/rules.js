function wcSaveSettings() {
  try { localStorage.setItem('wordclash_settings_v1', JSON.stringify(wcSettings)); } catch (e) {}
}

function wcSaveHof() {
  try {
    var clean = wcHofWins.slice()
      .sort(function(a, b) { return (Number(b && b.wins) || 0) - (Number(a && a.wins) || 0); })
      .slice(0, 500)
      .map(function(h) {
        return {
          id: h.id,
          name: h.name,
          wins: h.wins,
          color: h.color,
          avatarUrl: h.avatarUrl || ''
        };
      });
    wcHofWins = clean;
    localStorage.setItem('wordclash_hof_wins', JSON.stringify(clean));
  } catch (e) {}
}

function wcClearTimers() {
  for (var i = 0; i < wcTimers.length; i++) clearTimeout(wcTimers[i]);
  wcTimers = [];
  if (wcNextMatchInterval) {
    clearInterval(wcNextMatchInterval);
    wcNextMatchInterval = null;
  }
  if (wcLobbyAutoInterval) {
    clearInterval(wcLobbyAutoInterval);
    wcLobbyAutoInterval = null;
  }
  if (wcRouletteStepTimer) {
    clearTimeout(wcRouletteStepTimer);
    wcRouletteStepTimer = null;
  }
  wcLobbyAutoSec = 0;
}

function wcClearBotTimers() {
  for (var i = 0; i < wcBotTimers.length; i++) clearTimeout(wcBotTimers[i]);
  wcBotTimers = [];
}

function wcScheduleTimeout(fn, ms) {
  var id = setTimeout(function() {
    var idx = wcTimers.indexOf(id);
    if (idx !== -1) wcTimers.splice(idx, 1);
    fn();
  }, ms);
  wcTimers.push(id);
  return id;
}

function wcEscapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wcBuildRuleVisualSlotsHtml(d, isEn) {
  if (!d || !d.type) return '';
  var t = d.type;
  var p = Array.isArray(d.params) ? d.params : [];
  var ex = Number(d.exactL) || 0;
  var parts = [];
  var mods = [];

  function addEmpty(n) {
    for (var i = 0; i < n; i++) parts.push('<span class="wc-rslot empty" aria-hidden="true"></span>');
  }
  function addFilled(str) {
    var s = String(str || '').toUpperCase();
    for (var i = 0; i < s.length; i++) {
      parts.push('<span class="wc-rslot filled">' + wcEscapeHtml(s[i]) + '</span>');
    }
  }
  function addDots() {
    parts.push('<span class="wc-rslot-dots" aria-hidden="true">&middot;&middot;&middot;</span>');
  }
  function addMod(kind, ch) {
    var iconCls = kind === 'no' ? 'fa-solid fa-ban' : 'fa-solid fa-plus';
    var lbl = kind === 'no' ? (isEn ? 'NO' : 'TANPA') : (isEn ? 'MUST' : 'WAJIB');
    mods.push(
      '<span class="wc-rslot-mod is-' + kind + '">'
      + '<i class="' + iconCls + '"></i>'
      + '<span class="wc-rslot-mod-lbl">' + lbl + '</span>'
      + '<b class="wc-rslot-mod-ch">' + wcEscapeHtml(String(ch || '').toUpperCase()) + '</b>'
      + '</span>'
    );
  }

  var tileCount = 0;
  switch (t) {
    case 'EXACT_LENGTH_MIDDLE': {
      if (ex < 3 || !p[0]) return '';
      var mid = Math.floor(ex / 2);
      addEmpty(mid);
      addFilled(p[0]);
      addEmpty(Math.max(0, ex - mid - String(p[0]).length));
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_STARTS': {
      if (ex < 3 || !p[0]) return '';
      var sLen = String(p[0]).length;
      addFilled(p[0]);
      addEmpty(Math.max(0, ex - sLen));
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_ENDS': {
      if (ex < 3 || !p[0]) return '';
      var eLen = String(p[0]).length;
      addEmpty(Math.max(0, ex - eLen));
      addFilled(p[0]);
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_STARTS_AND_ENDS': {
      if (ex < 3 || !p[0] || !p[1]) return '';
      var seStartLen = String(p[0]).length;
      var seEndLen = String(p[1]).length;
      var seMid = Math.max(0, ex - seStartLen - seEndLen);
      addFilled(p[0]);
      addEmpty(seMid);
      addFilled(p[1]);
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_SECOND_LETTER': {
      if (ex < 3 || !p[0]) return '';
      addEmpty(1);
      addFilled(p[0]);
      addEmpty(Math.max(0, ex - 1 - String(p[0]).length));
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_3RD_LETTER': {
      if (ex < 4 || !p[0]) return '';
      addEmpty(2);
      addFilled(p[0]);
      addEmpty(Math.max(0, ex - 2 - String(p[0]).length));
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_2ND_LAST': {
      if (ex < 4 || !p[0]) return '';
      addEmpty(Math.max(0, ex - 2));
      addFilled(p[0]);
      addEmpty(1);
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_START_MID': {
      if (ex < 5 || !p[0] || !p[1]) return '';
      var smMid = Math.floor(ex / 2);
      addFilled(p[0]);
      addEmpty(Math.max(0, smMid - String(p[0]).length));
      addFilled(p[1]);
      addEmpty(Math.max(0, ex - smMid - String(p[1]).length));
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_MID_END': {
      if (ex < 5 || !p[0] || !p[1]) return '';
      var meMid = Math.floor(ex / 2);
      var meEndL = String(p[1]).length;
      addEmpty(meMid);
      addFilled(p[0]);
      addEmpty(Math.max(0, ex - meMid - String(p[0]).length - meEndL));
      addFilled(p[1]);
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_2ND_AND_END': {
      if (ex < 4 || !p[0] || !p[1]) return '';
      var aeEndL = String(p[1]).length;
      addEmpty(1);
      addFilled(p[0]);
      addEmpty(Math.max(0, ex - 2 - aeEndL));
      addFilled(p[1]);
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_START_2ND_LAST': {
      if (ex < 5 || !p[0] || !p[1]) return '';
      addFilled(p[0]);
      addEmpty(Math.max(0, ex - 2 - String(p[0]).length));
      addFilled(p[1]);
      addEmpty(1);
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_TRIPLE_POS': {
      if (ex < 5 || !p[0] || !p[1] || !p[2]) return '';
      var tpMid = Math.floor(ex / 2);
      var tpEndL = String(p[2]).length;
      addFilled(p[0]);
      addEmpty(Math.max(0, tpMid - String(p[0]).length));
      addFilled(p[1]);
      addEmpty(Math.max(0, ex - tpMid - String(p[1]).length - tpEndL));
      addFilled(p[2]);
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_STARTS_NO_LETTER': {
      if (ex < 4 || !p[0] || !p[1]) return '';
      addFilled(p[0]);
      addEmpty(Math.max(0, ex - String(p[0]).length));
      addMod('no', p[1]);
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_ENDS_NO_LETTER': {
      if (ex < 4 || !p[0] || !p[1]) return '';
      addEmpty(Math.max(0, ex - String(p[0]).length));
      addFilled(p[0]);
      addMod('no', p[1]);
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_SE_CONTAINS': {
      if (ex < 5 || !p[0] || !p[1] || !p[2]) return '';
      addFilled(p[0]);
      addEmpty(Math.max(0, ex - String(p[0]).length - String(p[1]).length));
      addFilled(p[1]);
      addMod('has', p[2]);
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_SE_NO_LETTER': {
      if (ex < 5 || !p[0] || !p[1] || !p[2]) return '';
      addFilled(p[0]);
      addEmpty(Math.max(0, ex - String(p[0]).length - String(p[1]).length));
      addFilled(p[1]);
      addMod('no', p[2]);
      tileCount = ex;
      break;
    }
    case 'EXACT_LENGTH_TTS_MASK': {
      if (ex < 4 || !p[0]) return '';
      var maskStr = String(p[0]).toUpperCase();
      for (var mi = 0; mi < maskStr.length; mi++) {
        var mch = maskStr[mi];
        if (mch === '_') addEmpty(1);
        else addFilled(mch);
      }
      tileCount = maskStr.length;
      break;
    }
    case 'EXACT_LENGTH_SE_DUAL_MOD': {
      if (ex < 5 || !p[0] || !p[1] || !p[2] || !p[3]) return '';
      addFilled(p[0]);
      addEmpty(Math.max(0, ex - String(p[0]).length - String(p[1]).length));
      addFilled(p[1]);
      addMod('has', p[2]);
      addMod('no', p[3]);
      tileCount = ex;
      break;
    }
    case 'SECOND_LETTER': {
      if (!p[0]) return '';
      addEmpty(1);
      addFilled(p[0]);
      addDots();
      tileCount = 4;
      break;
    }
    case 'THIRD_LETTER': {
      if (!p[0]) return '';
      addEmpty(2);
      addFilled(p[0]);
      addDots();
      tileCount = 5;
      break;
    }
    case 'SECOND_TO_LAST_LETTER': {
      if (!p[0]) return '';
      addDots();
      addFilled(p[0]);
      addEmpty(1);
      tileCount = 4;
      break;
    }
    case 'STARTS_AND_ENDS': {
      if (!p[0] || !p[1]) return '';
      addFilled(p[0]);
      addDots();
      addFilled(p[1]);
      tileCount = String(p[0]).length + String(p[1]).length + 2;
      break;
    }
    default:
      return '';
  }

  var cls = 'wc-rule-slots' + (tileCount >= 14 ? ' is-micro-compact' : (tileCount >= 11 ? ' is-ultra-compact' : (tileCount >= 8 ? ' is-compact' : '')));
  var slotsHtml = '<span class="' + cls + '">' + parts.join('') + '</span>';
  if (mods.length > 0) {
    return '<span class="wc-rule-slots-wrap">' + slotsHtml + '<span class="wc-rule-mods-row">' + mods.join('') + '</span></span>';
  }
  return slotsHtml;
}

function wcFormatRuleTitleHtml(rawTitle) {
  var safe = wcEscapeHtml(rawTitle);
  var hitCount = 0;
  function wrap(m) {
    hitCount++;
    return '<span class="wc-rule-hl">' + m + '</span>';
  }

  // Pass 1: Highlight quoted targets ("A", "PEN", "JOIN"), letter ranges (A–M, N–Z, V/C),
  // letter lists (R / S / T, A & E, C, J, Y, J OR Q OR Z), and numbers/quantifiers (5–7, 7+, 2×+, KE-2, 2ND, 3RD)
  var out = safe.replace(
    /&quot;[^&]+&quot;|[A-Z][\u2013\u2192][A-Z]|V\/C|(?:KE-)?\d+(?:\u2013\d+)?(?:\u00d7\+|\+|ND|RD|ST|TH)?|\b[A-Z]{1,2}(?=\s*(?:\/|&amp;|,)|\s+(?:ATAU|OR)\s+[A-Z]{1,2}\b)|(?<=(?:\/|&amp;|,|\bATAU|\bOR)\s+)[A-Z]{1,2}\b/g,
    function(m) { return wrap(m); }
  );

  // Pass 2: For pure structural rules without quotes/digits/letter-lists (e.g. JUMLAH HURUF GENAP, HURUF KEMBAR, VOKAL = KONSONAN)
  if (hitCount === 0) {
    out = safe.replace(
      /\b(GENAP|GANJIL|EVEN|ODD|VOKAL|KONSONAN|VOWELS?|CONSONANTS?|KEMBAR|DOUBLE|PALINDROM|PALINDROME|UNIK|UNIQUE|BERULANG|REPEAT|ABC|ABJAD|KEYBOARD|BERDEMPET|TOUCHING)\b/g,
      function(m) { return wrap(m); }
    );
  }
  return out;
}

function wcMakeFallbackAvatarDataUri(name, bg) {
  var ch = (String(name || '?').replace(/[^A-Za-z0-9]/g, '')[0] || '?').toUpperCase();
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 80 80">'
    + '<rect width="80" height="80" rx="40" fill="' + bg + '"/>'
    + '<circle cx="40" cy="30" r="14" fill="rgba(255,255,255,0.92)"/>'
    + '<path d="M16 74 C16 52, 64 52, 64 74 Z" fill="rgba(255,255,255,0.88)"/>'
    + '<text x="40" y="35" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="900" font-size="14" fill="' + bg + '">' + ch + '</text>'
    + '</svg>';
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function wcGetAvatarObj(userId, name, avatarUrl, color) {
  var fallbackSrc = wcMakeFallbackAvatarDataUri(name, color);
  var key = (avatarUrl && avatarUrl.length > 8) ? avatarUrl : ('fb_' + userId);
  if (wcAvatarCache[key]) return wcAvatarCache[key];

  var fallbackImg = new Image();
  fallbackImg.src = fallbackSrc;

  var entry = {
    img: fallbackImg,
    src: fallbackSrc,
    loaded: true
  };

  var isLocalAvatar = !!(avatarUrl && /^(?:\/?assets\/|data:image\/)/i.test(avatarUrl));
  if (avatarUrl && (isLocalAvatar || (/^https?:\/\//i.test(avatarUrl) && !isUnsupportedAvatarUrl(avatarUrl)))) {
    var realImg = new Image();
    if (!isLocalAvatar) {
      realImg.referrerPolicy = 'no-referrer';
      realImg.crossOrigin = 'anonymous';
    }
    var triedProxy = false;
    realImg.onload = function() {
      if (realImg.naturalWidth > 0 && realImg.naturalHeight > 0) {
        entry.img = realImg;
        entry.src = realImg.src;
        entry.loaded = true;
      }
    };
    realImg.onerror = function() {
      if (!isLocalAvatar && !triedProxy && typeof buildAvatarProxyUrl === 'function') {
        triedProxy = true;
        var proxied = buildAvatarProxyUrl(avatarUrl);
        if (proxied) {
          realImg.src = proxied;
          return;
        }
      }
      entry.src = fallbackSrc;
    };
    realImg.src = avatarUrl;
  }

  wcAvatarCache[key] = entry;
  return entry;
}

function wcPickColorForId(id) {
  var s = String(id || 'user');
  var h = 0;
  for (var i = 0; i < s.length; i++) h = ((h << 5) - h) + s.charCodeAt(i);
  return WC_AVATAR_COLORS[Math.abs(h) % WC_AVATAR_COLORS.length];
}

function wcIsValidDictionaryWord(word) {
  if (!word || word.length < 3 || word.length > 35) return false;
  if (typeof fullValidDictionary !== 'undefined' && fullValidDictionary && fullValidDictionary.size > 0) {
    if (fullValidDictionary.has(word)) return true;
  }
  if (typeof allValidWordsSets !== 'undefined' && allValidWordsSets && allValidWordsSets[word.length]) {
    if (allValidWordsSets[word.length].has(word)) return true;
  }
  // If dictionary hasn't finished loading yet, fall back gracefully to clean A-Z word length >= 4
  var dictReady = (typeof fullValidDictionary !== 'undefined' && fullValidDictionary && fullValidDictionary.size > 50);
  if (!dictReady && word.length >= 4) return true;
  return false;
}

function wcCountMatchingUnusedWords(checkFn, maxScan) {
  var count = 0;
  var limit = maxScan || 40;
  if (typeof fullValidDictionary !== 'undefined' && fullValidDictionary && fullValidDictionary.size > 0) {
    var iter = fullValidDictionary.values();
    var step = iter.next();
    while (!step.done) {
      var w = step.value;
      if (w && w.length >= 3 && !wcUsedWords.has(w) && checkFn(w)) {
        count++;
        if (count >= limit) return count;
      }
      step = iter.next();
    }
  }
  return count;
}

function wcFindSampleWordsForRule(checkFn, limitCount) {
  var out = [];
  var maxWant = limitCount || 18;
  var poolCap = Math.max(maxWant * 5, 96);
  if (typeof fullValidDictionary !== 'undefined' && fullValidDictionary && fullValidDictionary.size > 0) {
    var allArr = [];
    var iter = fullValidDictionary.values();
    var step = iter.next();
    while (!step.done) {
      var w = step.value;
      if (w && w.length >= 4 && w.length <= 9 && !wcUsedWords.has(w) && checkFn(w)) {
        allArr.push(w);
        if (allArr.length >= poolCap) break;
      }
      step = iter.next();
    }
    if (allArr.length < maxWant) {
      var iter2 = fullValidDictionary.values();
      var step2 = iter2.next();
      while (!step2.done) {
        var w2 = step2.value;
        if (w2 && (w2.length < 4 || w2.length > 9) && w2.length >= 3 && w2.length <= 22 && !wcUsedWords.has(w2) && checkFn(w2)) {
          allArr.push(w2);
          if (allArr.length >= poolCap) break;
        }
        step2 = iter2.next();
      }
    }
    for (var i = allArr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = allArr[i]; allArr[i] = allArr[j]; allArr[j] = tmp;
    }
    out = allArr.slice(0, maxWant);
  }
  return out;
}

var WC_SCRABBLE_PTS = {
  A:1, B:3, C:3, D:2, E:1, F:4, G:2, H:4, I:1, J:8, K:5, L:1, M:3,
  N:1, O:1, P:3, Q:10, R:1, S:1, T:1, U:1, V:4, W:4, X:8, Y:4, Z:10
};

function wcIsVowelChar(c) {
  return c === 'A' || c === 'E' || c === 'I' || c === 'O' || c === 'U';
}

var wcKbbiSyllableExceptions = Object.create(null);
var wcKbbiSyllablesLoaded = false;
function wcLoadKbbiSyllables() {
  if (wcKbbiSyllablesLoaded || typeof fetch !== 'function') return;
  wcKbbiSyllablesLoaded = true;
  fetch('wordlist/kbbi_syllables.json')
    .then(function(r) { return r && r.ok ? r.json() : null; })
    .then(function(data) {
      if (data && typeof data === 'object') {
        for (var k in data) {
          if (Object.prototype.hasOwnProperty.call(data, k)) {
            wcKbbiSyllableExceptions[k] = data[k];
          }
        }
      }
    })
    .catch(function() {});
}
wcLoadKbbiSyllables();

function wcCountSyllables(w) {
  if (!w) return 0;
  var exc = wcKbbiSyllableExceptions[w];
  if (typeof exc === 'number') return exc;
  var v = (w.match(/[AEIOU]/g) || []).length;
  if (v <= 1) return Math.max(1, v);
  if (/(?:AI|AU|OI|EI)$/.test(w) && w.length >= 4) v -= 1;
  return Math.max(1, v);
}

var wcKbbiAffixedSet = new Set();
var wcKbbiAffixedLoaded = false;
var wcKbbiAffixedReady = false;
function wcLoadKbbiAffixed() {
  if (wcKbbiAffixedLoaded || wcKbbiAffixedReady || typeof fetch !== 'function') return;
  wcKbbiAffixedLoaded = true;
  fetch('wordlist/kbbi_affixed.txt')
    .then(function(r) { return r && r.ok ? r.text() : ''; })
    .then(function(txt) {
      if (!txt) { wcKbbiAffixedLoaded = false; return; }
      var lines = txt.split(/\r?\n/);
      for (var i = 0; i < lines.length; i++) {
        var w = lines[i].trim().toUpperCase();
        if (w) wcKbbiAffixedSet.add(w);
      }
      wcKbbiAffixedReady = wcKbbiAffixedSet.size > 1000;
      if (!wcKbbiAffixedReady) wcKbbiAffixedLoaded = false;
    })
    .catch(function() { wcKbbiAffixedLoaded = false; });
}
wcLoadKbbiAffixed();

function wcIsKbbiRootWord(w) {
  if (!w) return false;
  if (!wcKbbiAffixedReady && !wcKbbiAffixedLoaded) wcLoadKbbiAffixed();
  if (wcKbbiAffixedReady) {
    if (wcKbbiAffixedSet.has(w)) return false;
    if (wcIsValidDictionaryWord(w)) return true;
  }
  return !/^(ME|PE|BE|TE|KE|SE|DI)/.test(w) && !/(AN|KAN|NYA|LAH|KAH|PUN|I)$/.test(w);
}

var WC_KBBI_PREFIX_STRIP_RULES = [
  ['MEMPER', ['']], ['DIPER', ['']], ['TERPER', ['']], ['SEPER', ['']],
  ['MENG', ['', 'K']], ['PENG', ['', 'K']],
  ['MENY', ['S', '']], ['PENY', ['S', '']],
  ['MEM', ['', 'P', 'B']], ['PEM', ['', 'P', 'B']],
  ['MEN', ['', 'T']], ['PEN', ['', 'T']],
  ['ME', ['']], ['PE', ['']],
  ['BER', ['']], ['BEL', ['']], ['BE', ['']],
  ['PER', ['']], ['PEL', ['']],
  ['TER', ['']], ['TE', ['']],
  ['KE', ['']], ['SE', ['']], ['DI', ['']]
];

function wcIsKnownKbbiRootStem(stem, minLen) {
  return stem.length >= (minLen || 3) && !wcKbbiAffixedSet.has(stem) && wcIsValidDictionaryWord(stem);
}

function wcStripKbbiPrefixCands(w) {
  var out = [];
  for (var i = 0; i < WC_KBBI_PREFIX_STRIP_RULES.length; i++) {
    var pre = WC_KBBI_PREFIX_STRIP_RULES[i][0];
    var restores = WC_KBBI_PREFIX_STRIP_RULES[i][1];
    if (w.length > pre.length + 2 && w.indexOf(pre) === 0) {
      var rest = w.slice(pre.length);
      for (var j = 0; j < restores.length; j++) out.push(restores[j] + rest);
    }
  }
  return out;
}

function wcStripKbbiSuffixCands(w) {
  var out = [];
  var sufs = ['KAN', 'NYA', 'AN'];
  for (var i = 0; i < sufs.length; i++) {
    var s = sufs[i];
    if (w.length > s.length + 2 && w.slice(-s.length) === s) {
      out.push(w.slice(0, -s.length));
    }
  }
  return out;
}

function wcClassifyKbbiAffix(w) {
  if (!w) return { pre: false, suf: false };
  if (!wcKbbiAffixedReady && !wcKbbiAffixedLoaded) wcLoadKbbiAffixed();
  var rawPre = /^(ME|PE|BE|TE|KE|SE|DI)/.test(w);
  var rawSuf = /(AN|KAN|NYA)$/.test(w);
  if (!wcKbbiAffixedReady) return { pre: rawPre, suf: rawSuf };
  // Kata dasar resmi KBBI (tidak ada di kbbi_affixed.txt) tidak memiliki awalan/akhiran imbuhan
  if (!wcKbbiAffixedSet.has(w)) return { pre: false, suf: false };
  if (rawPre && !rawSuf) return { pre: true, suf: false };
  if (!rawPre && rawSuf) return { pre: false, suf: true };
  if (!rawPre && !rawSuf) return { pre: false, suf: false };

  // Kata berimbuhan yang huruf depan & belakangnya cocok pola keduanya:
  // bedakan awalan saja (MEMAKAN=me+makan, MENEKAN=me+tekan, BERTANYA=ber+tanya),
  // akhiran saja (TEMPATAN=tempat+an), atau konfiks (KEBAIKAN=ke+baik+an, KEBESARAN=ke+besar+an).
  var preCands = wcStripKbbiPrefixCands(w);
  var sufCands = wcStripKbbiSuffixCands(w);
  var preRoots = [];
  var sufRoots = [];
  for (var i = 0; i < preCands.length; i++) {
    if (wcIsKnownKbbiRootStem(preCands[i], 3)) preRoots.push(preCands[i]);
  }
  for (var j = 0; j < sufCands.length; j++) {
    if (wcIsKnownKbbiRootStem(sufCands[j], 4)) sufRoots.push(sufCands[j]);
  }
  var confixRootLen = 0;
  for (var k = 0; k < sufCands.length; k++) {
    var inner = wcStripKbbiPrefixCands(sufCands[k]);
    for (var m = 0; m < inner.length; m++) {
      if (wcIsKnownKbbiRootStem(inner[m], 4) && inner[m].length > confixRootLen) {
        confixRootLen = inner[m].length;
      }
    }
  }
  var preHasLongRoot = preRoots.some(function(r) { return r.length >= 4; });
  var sufHasLongRoot = sufRoots.some(function(r) { return r.length >= 5; });

  if (preHasLongRoot && (!sufHasLongRoot || confixRootLen < 4)) {
    // Jika akar hasil kupas awalan itu sendiri merupakan akar+akhiran (mis. KEBESARAN -> BESARAN -> BESAR), itu konfiks
    var preRootIsDerived = preRoots.some(function(pr) {
      return wcStripKbbiSuffixCands(pr).some(function(sr) { return wcIsKnownKbbiRootStem(sr, 4); });
    });
    if (preRootIsDerived) return { pre: true, suf: true };
    return { pre: true, suf: false };
  }
  if (sufRoots.length > 0 && !preHasLongRoot) {
    if (confixRootLen >= 4) return { pre: true, suf: true };
    return { pre: false, suf: true };
  }
  return { pre: true, suf: true };
}

function wcHasKbbiPrefixAffix(w) {
  return wcClassifyKbbiAffix(w).pre;
}

function wcHasKbbiSuffixAffix(w) {
  return wcClassifyKbbiAffix(w).suf;
}

// Compact catalog of all 259 Short Fuse rules + 17 Indonesian KBBI natural replacements
// Entry format: [id, tier(1..3), type, token, params[], minLen, maxLen, exactLen, count, langFilter('all'|'en'|'id')]
function wcBuildShortFuseCatalog() {
  var list = [];
  function add(id, tier, type, token, params, minL, maxL, exactL, cnt, langF) {
    list.push({
      id: id, tier: tier, type: type, token: token,
      params: params || [], minL: minL || 3, maxL: maxL || 99,
      exactL: exactL || 0, cnt: cnt || 0, langF: langF || 'all'
    });
  }

  // ── 1. SUBSTRING (33 Short Fuse + 8 ID replacements) ──
  ['ER','AN','IN','ST','ON','AR','OR','AL','EN','EA','OU','AT'].forEach(function(p) {
    add('sf_t1_c_' + p, 1, 'CONTAINS', p, [p], 3, 99, 0, 0, 'all');
  });
  ['QU','CH','TH','SH','CK','NG','ND','TR','PR','GR','BR','CR','SP'].forEach(function(p) {
    add('sf_t2_c_' + p, 2, 'CONTAINS', p, [p], 3, 99, 0, 0, 'all');
  });
  add('sf_t3_c_phgh', 3, 'CONTAINS_ANY', 'PH / GH', ['PH','GH'], 3, 99, 0, 0, 'all');
  add('sf_t3_c_whwr', 3, 'CONTAINS_ANY', 'WH / WR', ['WH','WR'], 3, 99, 0, 0, 'all');
  ['STR','TCH','ACK','IGH','EAR','OUT'].forEach(function(p) {
    add('sf_t3_c_' + p, 3, 'CONTAINS', p, [p], 3, 99, 0, 0, 'all');
  });
  // Indonesian natural substring bonus (replacing sparse EN clusters in KBBI)
  ['NY','SY','KH','ANG','ING','UNG','KAN','MAN'].forEach(function(p, i) {
    add('sf_id_c_' + p, i < 3 ? 2 : 3, 'CONTAINS', p, [p], 4, 99, 0, 0, 'id');
  });

  // ── 2. AFFIX (48 Short Fuse + 9 ID replacements) ──
  ['B','S','T','M','P','A','C','D','F','G','H','L','R','W'].forEach(function(p) {
    add('sf_t1_sw_' + p, 1, 'STARTS_WITH', p + '···', [p], 3, 99, 0, 0, 'all');
  });
  add('sf_t1_sw_ST', 1, 'STARTS_WITH', 'ST···', ['ST'], 3, 99, 0, 0, 'all');
  ['ED','LY','ER','ING','ES','AL'].forEach(function(p) {
    add('sf_t1_ew_' + p, 1, 'ENDS_WITH', '···' + p, [p], 3, 99, 0, 0, 'all');
  });
  add('sf_t2_ew_ING7', 2, 'ENDS_WITH_MIN_LENGTH', 'ING · 7+', ['ING'], 7, 99, 0, 0, 'all');
  add('sf_t2_ew_LE', 2, 'ENDS_WITH', '···LE', ['LE'], 3, 99, 0, 0, 'all');
  add('sf_t2_se_SE', 2, 'STARTS_AND_ENDS', 'S···E', ['S','E'], 4, 99, 0, 0, 'all');
  ['CH','SH','TR','PR','BR','RE','SP'].forEach(function(p) {
    add('sf_t2_sw_' + p, 2, 'STARTS_WITH', p + '···', [p], 3, 99, 0, 0, 'all');
  });
  ['EN','OR','IC','NT','ST'].forEach(function(p) {
    add('sf_t2_ew_' + p, 2, 'ENDS_WITH', '···' + p, [p], 3, 99, 0, 0, 'all');
  });
  add('sf_t2_ew_ER7', 2, 'ENDS_WITH_MIN_LENGTH', 'ER · 7+', ['ER'], 7, 99, 0, 0, 'all');
  [['C','E'],['B','R'],['T','R'],['A','E']].forEach(function(pr) {
    add('sf_t2_se_' + pr[0] + pr[1], 2, 'STARTS_AND_ENDS', pr[0] + '···' + pr[1], pr, 4, 99, 0, 0, 'all');
  });
  ['TION','MENT','NESS','ABLE','OUS'].forEach(function(p) {
    add('sf_t3_ew_' + p, 3, 'ENDS_WITH', '···' + p, [p], 3, 99, 0, 0, 'all');
  });
  add('sf_t3_se_MN', 3, 'STARTS_AND_ENDS', 'M···N', ['M','N'], 4, 99, 0, 0, 'all');
  add('sf_t3_se_PT', 3, 'STARTS_AND_ENDS', 'P···T', ['P','T'], 4, 99, 0, 0, 'all');
  // Indonesian natural affix bonus (replacing EN-only -LY/-NESS/-ABLE/-TION/-MENT/-OUS in KBBI)
  ['BER','TER','MEN','PEN','PER'].forEach(function(p) {
    add('sf_id_sw_' + p, 2, 'STARTS_WITH', p + '···', [p], 5, 99, 0, 0, 'id');
  });
  ['AN','KAN','NYA','LAH'].forEach(function(p, i) {
    add('sf_id_ew_' + p, i === 0 ? 1 : 3, 'ENDS_WITH', '···' + p, [p], 4, 99, 0, 0, 'id');
  });

  // ── 3. LENGTH (Dynamic 3–6+ configurable floor; no range/either/max rules with overly broad word choices) ──
  add('sf_t1_ex5', 1, 'EXACT_LENGTH', '5', [], 5, 99, 5, 0, 'all');
  add('sf_t1_min5', 1, 'MIN_LENGTH', '5+', [], 5, 99, 0, 0, 'all');
  add('sf_t1_min6', 1, 'MIN_LENGTH', '6+', [], 6, 99, 0, 0, 'all');
  add('sf_t1_even', 1, 'EVEN_LENGTH', 'GENAP', [], 4, 99, 0, 0, 'all');
  add('sf_t1_odd', 1, 'ODD_LENGTH', 'GANJIL', [], 3, 99, 0, 0, 'all');
  ['C','S','M','P'].forEach(function(p) {
    add('sf_t2_6sw_' + p, 2, 'MIN_LENGTH_STARTS', '6+ / ' + p, [p], 6, 99, 0, 0, 'all');
  });
  add('sf_t2_ex5', 2, 'EXACT_LENGTH', '5', [], 5, 99, 5, 0, 'all');
  add('sf_t2_ex6', 2, 'EXACT_LENGTH', '6', [], 6, 99, 6, 0, 'all');
  add('sf_t2_min7', 2, 'MIN_LENGTH', '7+', [], 7, 99, 0, 0, 'all');
  add('sf_t3_ex7', 3, 'EXACT_LENGTH', '7', [], 7, 99, 7, 0, 'all');
  add('sf_t3_ex8', 3, 'EXACT_LENGTH', '8', [], 8, 99, 8, 0, 'all');
  add('sf_t3_ex9', 3, 'EXACT_LENGTH', '9', [], 9, 99, 9, 0, 'all');
  add('sf_t3_min8', 3, 'MIN_LENGTH', '8+', [], 8, 99, 0, 0, 'all');
  add('sf_t3_min9', 3, 'MIN_LENGTH', '9+', [], 9, 99, 0, 0, 'all');
  add('sf_t3_min10', 3, 'MIN_LENGTH', '10+', [], 10, 99, 0, 0, 'all');
  add('sf_t3_7sw_R', 3, 'MIN_LENGTH_STARTS', '7+ / R', ['R'], 7, 99, 0, 0, 'all');

  // ── 4. FORBIDDEN (18) ──
  ['E','A','S','O','I','R','T','N'].forEach(function(p) {
    add('sf_t2_no_' + p, 2, 'NO_LETTER', 'NO ' + p, [p], 5, 99, 0, 0, 'all');
  });
  add('sf_t2_no_IO', 2, 'NO_TWO_LETTERS', 'NO I / O', ['I','O'], 5, 99, 0, 0, 'all');
  ['E','A','S'].forEach(function(p) {
    add('sf_t3_7no_' + p, 3, 'MIN_LENGTH_NO_LETTER', '7+ · NO ' + p, [p], 7, 99, 0, 0, 'all');
  });
  add('sf_t3_no_EA', 3, 'NO_TWO_LETTERS', 'NO E / A', ['E','A'], 4, 99, 0, 0, 'all');
  add('sf_t3_no_ES', 3, 'NO_TWO_LETTERS', 'NO E / S', ['E','S'], 5, 99, 0, 0, 'all');
  add('sf_t3_no_AO', 3, 'NO_TWO_LETTERS', 'NO A / O', ['A','O'], 5, 99, 0, 0, 'all');
  add('sf_t3_no_RT', 3, 'NO_TWO_LETTERS', 'NO R / T', ['R','T'], 5, 99, 0, 0, 'all');
  add('sf_t3_no_EAI', 3, 'NO_THREE_LETTERS', 'NO E/A/I', ['E','A','I'], 4, 99, 0, 0, 'all');
  add('sf_t3_no_RST', 3, 'NO_THREE_LETTERS', 'NO R/S/T', ['R','S','T'], 5, 99, 0, 0, 'all');

  // ── 5. VOWELS (19) ──
  add('sf_t1_sv', 1, 'STARTS_VOWEL', 'AEIOU···', [], 4, 99, 0, 0, 'all');
  add('sf_t1_ev', 1, 'ENDS_VOWEL', '···AEIOU', [], 4, 99, 0, 0, 'all');
  add('sf_t1_vv', 1, 'CONSECUTIVE_VOWELS', 'VV', [], 3, 99, 0, 0, 'all');
  add('sf_t1_m2v', 1, 'MIN_VOWELS', '2+ V', [], 4, 99, 0, 2, 'all');
  add('sf_t1_e2v', 1, 'EXACT_VOWELS', '2 VOKAL', [], 5, 99, 0, 2, 'all');
  add('sf_t2_m3v', 2, 'MIN_VOWELS', '3+ V', [], 3, 99, 0, 3, 'all');
  add('sf_t2_e1v', 2, 'EXACT_VOWELS', '1 VOKAL', [], 4, 99, 0, 1, 'all');
  add('sf_t2_e3v', 2, 'EXACT_VOWELS', '3 VOKAL', [], 4, 99, 0, 3, 'all');
  add('sf_t2_d3v', 2, 'DISTINCT_VOWELS', '3 V BEDA', [], 5, 99, 0, 3, 'all');
  add('sf_t2_sev', 2, 'STARTS_AND_ENDS_VOWEL', 'V···V', [], 4, 99, 0, 0, 'all');
  add('sf_t2_dv', 2, 'DOUBLE_VOWEL', 'AA / EE', [], 4, 99, 0, 0, 'all');
  add('sf_t2_eqvc', 2, 'EQUAL_VOWELS_CONSONANTS', 'V = C', [], 4, 99, 0, 0, 'all');
  add('sf_t2_novv', 2, 'NO_CONSECUTIVE_VOWELS', 'NO VV', [], 6, 99, 0, 0, 'all');
  add('sf_t3_m4v', 3, 'MIN_VOWELS', '4+ V', [], 4, 99, 0, 4, 'all');
  add('sf_t3_e1v5', 3, 'EXACT_VOWELS', '1V · 5+', [], 5, 99, 0, 1, 'all');
  add('sf_t3_e4v', 3, 'EXACT_VOWELS', '4 VOKAL', [], 6, 99, 0, 4, 'all');
  add('sf_t3_d4v', 3, 'DISTINCT_VOWELS', '4 V BEDA', [], 6, 99, 0, 4, 'all');
  add('sf_t3_1vt', 3, 'SINGLE_VOWEL_TYPE', '1 JENIS V', [], 5, 99, 0, 0, 'all');
  add('sf_t3_vgtc', 3, 'MORE_VOWELS_THAN_CONSONANTS', 'V > C', [], 4, 99, 0, 0, 'all');

  // ── 6. CONSONANTS (13) ──
  add('sf_t1_s2c', 1, 'STARTS_TWO_CONSONANTS', 'CC···', [], 4, 99, 0, 0, 'all');
  add('sf_t1_sec', 1, 'STARTS_AND_ENDS_CONSONANT', 'C···C', [], 5, 99, 0, 0, 'all');
  add('sf_t1_e3c', 1, 'EXACT_CONSONANTS', '3 K', [], 4, 99, 0, 3, 'all');
  add('sf_t2_e2c', 2, 'ENDS_TWO_CONSONANTS', '···CC', [], 4, 99, 0, 0, 'all');
  add('sf_t2_m4c', 2, 'MIN_CONSONANTS', '4+ K', [], 4, 99, 0, 4, 'all');
  add('sf_t2_m5c', 2, 'MIN_CONSONANTS', '5+ K', [], 5, 99, 0, 5, 'all');
  add('sf_t2_ex4c', 2, 'EXACT_CONSONANTS', '4 K', [], 5, 99, 0, 4, 'all');
  add('sf_t2_nocc', 2, 'NO_CONSECUTIVE_CONSONANTS', 'NO CC', [], 5, 99, 0, 0, 'all');
  add('sf_t3_dc', 3, 'DOUBLE_CONSONANT', 'TT / LL', [], 3, 99, 0, 0, 'all');
  add('sf_t3_ccc', 3, 'CONSONANT_CLUSTER', 'CCC', [], 3, 99, 0, 3, 'all');
  add('sf_t3_m6c', 3, 'MIN_CONSONANTS', '6+ K', [], 6, 99, 0, 6, 'all');
  add('sf_t3_ex5c', 3, 'EXACT_CONSONANTS', '5 K', [], 6, 99, 0, 5, 'all');
  add('sf_t3_altvc', 3, 'ALTERNATING_VC', 'K-V-K-V', [], 5, 99, 0, 0, 'all');

  // ── 7. STRUCTURE & POSITIONS (28) ──
  ['A','O','E','I'].forEach(function(p) {
    add('sf_t1_2nd_' + p, 1, 'SECOND_LETTER', '_' + p + '···', [p], 4, 99, 0, 0, 'all');
  });
  add('sf_t1_rep2', 1, 'REPEATED_LETTER_MIN', '2× SAMA', [], 4, 99, 0, 2, 'all');
  add('sf_t2_uniq5', 2, 'UNIQUE_LETTERS', 'UNIK 5+', [], 5, 99, 0, 0, 'all');
  ['R','U','L','H'].forEach(function(p) {
    add('sf_t2_2nd_' + p, 2, 'SECOND_LETTER', '_' + p + '···', [p], 4, 99, 0, 0, 'all');
  });
  ['A','R','N'].forEach(function(p) {
    add('sf_t2_3rd_' + p, 2, 'THIRD_LETTER', '__' + p + '··', [p], 4, 99, 0, 0, 'all');
  });
  ['E','R'].forEach(function(p) {
    add('sf_t2_2last_' + p, 2, 'SECOND_TO_LAST_LETTER', '···' + p + '_', [p], 4, 99, 0, 0, 'all');
  });
  ['A','E','O'].forEach(function(p) {
    add('sf_t2_mid_' + p, 2, 'MIDDLE_LETTER', '··' + p + '··', [p], 5, 99, 0, 0, 'all');
  });
  ['E','A','S','O','T','L'].forEach(function(p) {
    add('sf_t2_two_' + p, 2, 'REPEATED_SPECIFIC_LETTER', '2+ ' + p, [p], 4, 99, 0, 2, 'all');
  });
  add('sf_t3_uniq6', 3, 'UNIQUE_LETTERS', 'UNIK 6+', [], 6, 99, 0, 0, 'all');
  add('sf_t3_uniq7', 3, 'UNIQUE_LETTERS', 'UNIK 7+', [], 7, 99, 0, 0, 'all');
  add('sf_t3_rep3', 3, 'REPEATED_LETTER_MIN', '3× SAMA', [], 5, 99, 0, 3, 'all');
  add('sf_t3_mid_R', 3, 'MIDDLE_LETTER', '··R··', ['R'], 5, 99, 0, 0, 'all');

  // ── 8. LETTER_COMBO & ORDER (22) ──
  [['R','T'],['S','N'],['D','N'],['G','R'],['H','T']].forEach(function(pr) {
    add('sf_t1_both_' + pr[0] + pr[1], 1, 'CONTAINS_BOTH', pr[0] + ' + ' + pr[1], pr, 3, 99, 0, 0, 'all');
  });
  [['C','L'],['P','R'],['F','R'],['W','R'],['B','L']].forEach(function(pr) {
    add('sf_t2_both_' + pr[0] + pr[1], 2, 'CONTAINS_BOTH', pr[0] + ' + ' + pr[1], pr, 3, 99, 0, 0, 'all');
  });
  [['S','T','R'],['C','A','R'],['P','L','E'],['M','A','N']].forEach(function(ar) {
    add('sf_t2_all_' + ar.join(''), 2, 'CONTAINS_ALL_THREE', ar.join(' + '), ar, 3, 99, 0, 0, 'all');
  });
  [['A','E'],['C','T'],['S','P']].forEach(function(pr) {
    add('sf_t2_bef_' + pr[0] + pr[1], 2, 'LETTER_BEFORE_LETTER', pr[0] + ' → ' + pr[1], pr, 4, 99, 0, 0, 'all');
  });
  add('sf_t3_both_MN', 3, 'CONTAINS_BOTH', 'M + N', ['M','N'], 3, 99, 0, 0, 'all');
  add('sf_t3_both_BR', 3, 'CONTAINS_BOTH', 'B + R', ['B','R'], 3, 99, 0, 0, 'all');
  add('sf_t3_all_BER', 3, 'CONTAINS_ALL_THREE', 'B + E + R', ['B','E','R'], 3, 99, 0, 0, 'all');
  add('sf_t3_all_GRN', 3, 'CONTAINS_ALL_THREE', 'G + R + N', ['G','R','N'], 3, 99, 0, 0, 'all');
  add('sf_t3_bef_BR', 3, 'LETTER_BEFORE_LETTER', 'B → R', ['B','R'], 5, 99, 0, 0, 'all');

  // ── 9. RARE_LETTERS (15) ──
  add('sf_t1_any_BP', 1, 'CONTAINS_ANY', 'B / P', ['B','P'], 3, 99, 0, 0, 'all');
  add('sf_t1_any_FG', 1, 'CONTAINS_ANY', 'F / G', ['F','G'], 3, 99, 0, 0, 'all');
  add('sf_t1_c_W5', 1, 'CONTAINS_MIN_LENGTH', 'W · 5+', ['W'], 5, 99, 0, 0, 'all');
  add('sf_t1_c_Y5', 1, 'CONTAINS_MIN_LENGTH', 'Y · 5+', ['Y'], 5, 99, 0, 0, 'all');
  add('sf_t2_any_VW', 2, 'CONTAINS_ANY', 'V / W', ['V','W'], 3, 99, 0, 0, 'all');
  add('sf_t2_any_JK', 2, 'CONTAINS_ANY', 'J / K', ['J','K'], 3, 99, 0, 0, 'all');
  add('sf_t2_c_K5', 2, 'CONTAINS_MIN_LENGTH', 'K · 5+', ['K'], 5, 99, 0, 0, 'all');
  add('sf_t2_c_V5', 2, 'CONTAINS_MIN_LENGTH', 'V · 5+', ['V'], 5, 99, 0, 0, 'all');
  add('sf_t2_any_XYZ', 2, 'CONTAINS_ANY', 'X / Y / Z', ['X','Y','Z'], 3, 99, 0, 0, 'all');
  add('sf_t2_any_KVX', 2, 'CONTAINS_ANY', 'K / V / X', ['K','V','X'], 3, 99, 0, 0, 'all');
  add('sf_t3_any_XZ', 3, 'CONTAINS_ANY', 'X / Z', ['X','Z'], 3, 99, 0, 0, 'all');
  add('sf_t3_any_JQ', 3, 'CONTAINS_ANY', 'J / Q', ['J','Q'], 3, 99, 0, 0, 'all');
  add('sf_t3_any_JQZ', 3, 'CONTAINS_ANY', 'J / Q / Z', ['J','Q','Z'], 3, 99, 0, 0, 'all');
  add('sf_t3_c_Z4', 3, 'CONTAINS_MIN_LENGTH', 'Z · 4+', ['Z'], 4, 99, 0, 0, 'all');
  add('sf_t3_c_X4', 3, 'CONTAINS_MIN_LENGTH', 'X · 4+', ['X'], 4, 99, 0, 0, 'all');

  // ── 10. SPECIAL TWISTS (11) ──
  add('sf_t2_abcpair', 2, 'ALPHABETICAL_PAIR', 'A→B', [], 4, 99, 0, 0, 'all');
  add('sf_t2_scr10', 2, 'SCRABBLE_SCORE_MIN', '10+ PTS', [], 3, 99, 0, 10, 'all');
  add('sf_t3_dbl', 3, 'DOUBLE_LETTERS', 'AA / EE', [], 3, 99, 0, 0, 'all');
  add('sf_t3_same4', 3, 'SAME_START_END', 'A···A', [], 4, 99, 0, 0, 'all');
  add('sf_t3_pal6', 3, 'PALINDROME_OR_MIN_LENGTH', 'PALINDROM', [], 3, 99, 0, 6, 'all');
  add('sf_t3_2dbl', 3, 'TWO_DOUBLE_LETTERS', 'AA + BB', [], 6, 99, 0, 0, 'en');
  add('sf_t3_am', 3, 'FIRST_HALF_ALPHABET', 'A–M', [], 4, 99, 0, 0, 'all');
  add('sf_t3_nz', 3, 'SECOND_HALF_ALPHABET', 'N–Z', [], 4, 99, 0, 0, 'all');
  add('sf_t3_qwerty', 3, 'TOP_KEYBOARD_ROW', 'QWERTYUIOP', [], 4, 99, 0, 0, 'all');
  add('sf_t3_scr14', 3, 'SCRABBLE_SCORE_MIN', '14+ PTS', [], 3, 99, 0, 14, 'all');
  add('sf_t3_same5', 3, 'SAME_START_END', 'A····A', [], 5, 99, 0, 0, 'all');

  // ── 11. COMPOUND 2-IN-1 (25) ──
  add('sf_t1_4_2v', 1, 'EXACT_LENGTH_VOWELS', '4H · 2V', [], 3, 99, 4, 2, 'all');
  ['S','C','B','P'].forEach(function(p) {
    add('sf_t2_5sw_' + p, 2, 'EXACT_LENGTH_STARTS', '5H · ' + p, [p], 3, 99, 5, 0, 'all');
  });
  ['E','Y'].forEach(function(p) {
    add('sf_t2_5ew_' + p, 2, 'EXACT_LENGTH_ENDS', '5H · ' + p, [p], 3, 99, 5, 0, 'all');
  });
  add('sf_t2_5_2v', 2, 'EXACT_LENGTH_VOWELS', '5H · 2V', [], 3, 99, 5, 2, 'all');
  add('sf_t2_6_2v', 2, 'EXACT_LENGTH_VOWELS', '6H · 2V', [], 3, 99, 6, 2, 'all');
  add('sf_t2_5_dbl', 2, 'EXACT_LENGTH_DOUBLE', '5H · AA', [], 3, 99, 5, 0, 'all');
  add('sf_t2_5_noE', 2, 'EXACT_LENGTH_NO_LETTER', '5H · NO E', ['E'], 3, 99, 5, 0, 'all');
  add('sf_t2_5_noA', 2, 'EXACT_LENGTH_NO_LETTER', '5H · NO A', ['A'], 3, 99, 5, 0, 'all');
  add('sf_t2_5_cR', 2, 'EXACT_LENGTH_CONTAINS', '5H · R', ['R'], 3, 99, 5, 0, 'all');
  add('sf_t2_swS_noE', 2, 'STARTS_WITH_NO_LETTER', 'S · NO E', ['S','E'], 5, 99, 0, 0, 'all');
  add('sf_t2_cR_3v', 2, 'CONTAINS_WITH_VOWELS', 'R · 3+V', ['R'], 3, 99, 0, 3, 'all');
  add('sf_t3_5_3v', 3, 'EXACT_LENGTH_MIN_VOWELS', '5H · 3+V', [], 3, 99, 5, 3, 'all');
  add('sf_t3_6_3v', 3, 'EXACT_LENGTH_VOWELS', '6H · 3V', [], 3, 99, 6, 3, 'all');
  add('sf_t3_7_3v', 3, 'EXACT_LENGTH_VOWELS', '7H · 3V', [], 3, 99, 7, 3, 'all');
  add('sf_t3_6sw_T', 3, 'EXACT_LENGTH_STARTS', '6H · T', ['T'], 3, 99, 6, 0, 'all');
  add('sf_t3_6sw_M', 3, 'EXACT_LENGTH_STARTS', '6H · M', ['M'], 3, 99, 6, 0, 'all');
  add('sf_t3_6ew_R', 3, 'EXACT_LENGTH_ENDS', '6H · R', ['R'], 3, 99, 6, 0, 'all');
  add('sf_t3_6_dbl', 3, 'EXACT_LENGTH_DOUBLE', '6H · AA', [], 3, 99, 6, 0, 'all');
  add('sf_t3_6_noE', 3, 'EXACT_LENGTH_NO_LETTER', '6H · NO E', ['E'], 3, 99, 6, 0, 'all');
  add('sf_t3_swC_noE', 3, 'STARTS_WITH_NO_LETTER', 'C · NO E', ['C','E'], 5, 99, 0, 0, 'all');
  add('sf_t3_cS_3v', 3, 'CONTAINS_WITH_VOWELS', 'S · 3+V', ['S'], 3, 99, 0, 3, 'all');

  // Curated Indonesian Suffix Pack (Abundant Tier 2 -> Rare 25+ word Sudden Death Tier 3)
  add('sf_id_suf_SI', 2, 'ENDS_WITH', '···SI', ['SI'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_ANG', 2, 'ENDS_WITH', '···ANG', ['ANG'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_ASI', 2, 'ENDS_WITH', '···ASI', ['ASI'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_IK', 2, 'ENDS_WITH', '···IK', ['IK'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_AK', 2, 'ENDS_WITH', '···AK', ['AK'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_AT', 2, 'ENDS_WITH', '···AT', ['AT'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_AH', 2, 'ENDS_WITH', '···AH', ['AH'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_IA', 2, 'ENDS_WITH', '···IA', ['IA'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_IN', 3, 'ENDS_WITH', '···IN', ['IN'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_NGAN', 3, 'ENDS_WITH', '···NGAN', ['NGAN'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_IT', 3, 'ENDS_WITH', '···IT', ['IT'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_UNG', 3, 'ENDS_WITH', '···UNG', ['UNG'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_AI', 3, 'ENDS_WITH', '···AI', ['AI'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_UK', 3, 'ENDS_WITH', '···UK', ['UK'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_UT', 3, 'ENDS_WITH', '···UT', ['UT'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_UR', 3, 'ENDS_WITH', '···UR', ['UR'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_ONG', 3, 'ENDS_WITH', '···ONG', ['ONG'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_UM', 3, 'ENDS_WITH', '···UM', ['UM'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_TIK', 3, 'ENDS_WITH', '···TIK', ['TIK'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_ISME', 3, 'ENDS_WITH', '···ISME', ['ISME'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_SIS', 3, 'ENDS_WITH', '···SIS', ['SIS'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_ENG', 3, 'ENDS_WITH', '···ENG', ['ENG'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_SASI', 3, 'ENDS_WITH', '···SASI', ['SASI'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_ITAS', 3, 'ENDS_WITH', '···ITAS', ['ITAS'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_ISASI', 3, 'ENDS_WITH', '···ISASI', ['ISASI'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_IF', 3, 'ENDS_WITH', '···IF', ['IF'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_UH', 3, 'ENDS_WITH', '···UH', ['UH'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_FOBIA', 3, 'ENDS_WITH', '···FOBIA', ['FOBIA'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_TIS', 3, 'ENDS_WITH', '···TIS', ['TIS'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_MAN', 3, 'ENDS_WITH', '···MAN', ['MAN'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_LOGI', 3, 'ENDS_WITH', '···LOGI', ['LOGI'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_TOR', 3, 'ENDS_WITH', '···TOR', ['TOR'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_TIF', 3, 'ENDS_WITH', '···TIF', ['TIF'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_IH', 3, 'ENDS_WITH', '···IH', ['IH'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_OSIS', 3, 'ENDS_WITH', '···OSIS', ['OSIS'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_NIK', 3, 'ENDS_WITH', '···NIK', ['NIK'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_NAL', 3, 'ENDS_WITH', '···NAL', ['NAL'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_METER', 3, 'ENDS_WITH', '···METER', ['METER'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_ATIF', 3, 'ENDS_WITH', '···ATIF', ['ATIF'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_WAN', 3, 'ENDS_WITH', '···WAN', ['WAN'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_GRAFI', 3, 'ENDS_WITH', '···GRAFI', ['GRAFI'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_KAH', 3, 'ENDS_WITH', '···KAH', ['KAH'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_GEN', 3, 'ENDS_WITH', '···GEN', ['GEN'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_TIKA', 3, 'ENDS_WITH', '···TIKA', ['TIKA'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_TOMI', 3, 'ENDS_WITH', '···TOMI', ['TOMI'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_LOG', 3, 'ENDS_WITH', '···LOG', ['LOG'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_GRAF', 3, 'ENDS_WITH', '···GRAF', ['GRAF'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_OID', 3, 'ENDS_WITH', '···OID', ['OID'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_GRAM', 3, 'ENDS_WITH', '···GRAM', ['GRAM'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_FILIA', 3, 'ENDS_WITH', '···FILIA', ['FILIA'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_ISTIK', 3, 'ENDS_WITH', '···ISTIK', ['ISTIK'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_RIUM', 3, 'ENDS_WITH', '···RIUM', ['RIUM'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_EKSI', 3, 'ENDS_WITH', '···EKSI', ['EKSI'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_IONAL', 3, 'ENDS_WITH', '···IONAL', ['IONAL'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_NYA', 3, 'ENDS_WITH', '···NYA', ['NYA'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_METRI', 3, 'ENDS_WITH', '···METRI', ['METRI'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_NESIS', 3, 'ENDS_WITH', '···NESIS', ['NESIS'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_SIF', 3, 'ENDS_WITH', '···SIF', ['SIF'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_LOGIS', 3, 'ENDS_WITH', '···LOGIS', ['LOGIS'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_PATI', 3, 'ENDS_WITH', '···PATI', ['PATI'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_SIDA', 3, 'ENDS_WITH', '···SIDA', ['SIDA'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_LISIS', 3, 'ENDS_WITH', '···LISIS', ['LISIS'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_MATIK', 3, 'ENDS_WITH', '···MATIK', ['MATIK'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_VITAS', 3, 'ENDS_WITH', '···VITAS', ['VITAS'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_ISTIS', 3, 'ENDS_WITH', '···ISTIS', ['ISTIS'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_SKOP', 3, 'ENDS_WITH', '···SKOP', ['SKOP'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_NIUM', 3, 'ENDS_WITH', '···NIUM', ['NIUM'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_DIUM', 3, 'ENDS_WITH', '···DIUM', ['DIUM'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_YAT', 3, 'ENDS_WITH', '···YAT', ['YAT'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_PUN', 3, 'ENDS_WITH', '···PUN', ['PUN'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_GAMI', 3, 'ENDS_WITH', '···GAMI', ['GAMI'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_MANIA', 3, 'ENDS_WITH', '···MANIA', ['MANIA'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_SFER', 3, 'ENDS_WITH', '···SFER', ['SFER'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_FON', 3, 'ENDS_WITH', '···FON', ['FON'], 4, 99, 0, 0, 'id');
  add('sf_id_suf_WATI', 3, 'ENDS_WITH', '···WATI', ['WATI'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_NOMI', 3, 'ENDS_WITH', '···NOMI', ['NOMI'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_DAYA', 3, 'ENDS_WITH', '···DAYA', ['DAYA'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_SIUM', 3, 'ENDS_WITH', '···SIUM', ['SIUM'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_KRASI', 3, 'ENDS_WITH', '···KRASI', ['KRASI'], 6, 99, 0, 0, 'id');
  add('sf_id_suf_KALA', 3, 'ENDS_WITH', '···KALA', ['KALA'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_HARA', 3, 'ENDS_WITH', '···HARA', ['HARA'], 5, 99, 0, 0, 'id');
  add('sf_id_suf_SARI', 3, 'ENDS_WITH', '···SARI', ['SARI'], 5, 99, 0, 0, 'id');

  // Curated Indonesian Affix Pack (Native/Nusantara/Serapan Prefixes + Confixes >= 25 KBBI words)
  add('sf_id_pre_ME', 1, 'STARTS_WITH', 'ME···', ['ME'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_PE', 1, 'STARTS_WITH', 'PE···', ['PE'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_KE', 2, 'STARTS_WITH', 'KE···', ['KE'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_TE', 2, 'STARTS_WITH', 'TE···', ['TE'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_MENG', 2, 'STARTS_WITH', 'MENG···', ['MENG'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_MEM', 2, 'STARTS_WITH', 'MEM···', ['MEM'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_KO', 2, 'STARTS_WITH', 'KO···', ['KO'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_PENG', 2, 'STARTS_WITH', 'PENG···', ['PENG'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_MENY', 3, 'STARTS_WITH', 'MENY···', ['MENY'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_PEM', 3, 'STARTS_WITH', 'PEM···', ['PEM'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_DI', 3, 'STARTS_WITH', 'DI···', ['DI'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_PENY', 3, 'STARTS_WITH', 'PENY···', ['PENY'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_PRA', 3, 'STARTS_WITH', 'PRA···', ['PRA'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_PASCA', 3, 'STARTS_WITH', 'PASCA···', ['PASCA'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_SWA', 3, 'STARTS_WITH', 'SWA···', ['SWA'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_ADI', 3, 'STARTS_WITH', 'ADI···', ['ADI'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_MAHA', 3, 'STARTS_WITH', 'MAHA···', ['MAHA'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_TUNA', 3, 'STARTS_WITH', 'TUNA···', ['TUNA'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_ANTAR', 3, 'STARTS_WITH', 'ANTAR···', ['ANTAR'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_NIR', 3, 'STARTS_WITH', 'NIR···', ['NIR'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_DWI', 3, 'STARTS_WITH', 'DWI···', ['DWI'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_TRI', 3, 'STARTS_WITH', 'TRI···', ['TRI'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_PANCA', 3, 'STARTS_WITH', 'PANCA···', ['PANCA'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_TATA', 3, 'STARTS_WITH', 'TATA···', ['TATA'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_BINA', 3, 'STARTS_WITH', 'BINA···', ['BINA'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_ANTI', 3, 'STARTS_WITH', 'ANTI···', ['ANTI'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_PRO', 3, 'STARTS_WITH', 'PRO···', ['PRO'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_NON', 3, 'STARTS_WITH', 'NON···', ['NON'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_BIO', 3, 'STARTS_WITH', 'BIO···', ['BIO'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_PARA', 3, 'STARTS_WITH', 'PARA···', ['PARA'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_POLI', 3, 'STARTS_WITH', 'POLI···', ['POLI'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_DIS', 3, 'STARTS_WITH', 'DIS···', ['DIS'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_HIPER', 3, 'STARTS_WITH', 'HIPER···', ['HIPER'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_MIKRO', 3, 'STARTS_WITH', 'MIKRO···', ['MIKRO'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_MULTI', 3, 'STARTS_WITH', 'MULTI···', ['MULTI'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_SUB', 3, 'STARTS_WITH', 'SUB···', ['SUB'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_PRE', 3, 'STARTS_WITH', 'PRE···', ['PRE'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_INTER', 3, 'STARTS_WITH', 'INTER···', ['INTER'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_HIDRO', 3, 'STARTS_WITH', 'HIDRO···', ['HIDRO'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_MONO', 3, 'STARTS_WITH', 'MONO···', ['MONO'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_ISO', 3, 'STARTS_WITH', 'ISO···', ['ISO'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_HIPO', 3, 'STARTS_WITH', 'HIPO···', ['HIPO'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_AUTO', 3, 'STARTS_WITH', 'AUTO···', ['AUTO'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_META', 3, 'STARTS_WITH', 'META···', ['META'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_TRANS', 3, 'STARTS_WITH', 'TRANS···', ['TRANS'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_GEO', 3, 'STARTS_WITH', 'GEO···', ['GEO'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_FOTO', 3, 'STARTS_WITH', 'FOTO···', ['FOTO'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_TELE', 3, 'STARTS_WITH', 'TELE···', ['TELE'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_ELEKTRO', 3, 'STARTS_WITH', 'ELEKTRO···', ['ELEKTRO'], 8, 99, 0, 0, 'id');
  add('sf_id_pre_EKO', 3, 'STARTS_WITH', 'EKO···', ['EKO'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_NEURO', 3, 'STARTS_WITH', 'NEURO···', ['NEURO'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_MAKRO', 3, 'STARTS_WITH', 'MAKRO···', ['MAKRO'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_NEO', 3, 'STARTS_WITH', 'NEO···', ['NEO'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_PSIKO', 3, 'STARTS_WITH', 'PSIKO···', ['PSIKO'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_MEGA', 3, 'STARTS_WITH', 'MEGA···', ['MEGA'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_HOMO', 3, 'STARTS_WITH', 'HOMO···', ['HOMO'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_SUPER', 3, 'STARTS_WITH', 'SUPER···', ['SUPER'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_AERO', 3, 'STARTS_WITH', 'AERO···', ['AERO'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_SEMI', 3, 'STARTS_WITH', 'SEMI···', ['SEMI'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_RADIO', 3, 'STARTS_WITH', 'RADIO···', ['RADIO'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_INTRA', 3, 'STARTS_WITH', 'INTRA···', ['INTRA'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_OTO', 3, 'STARTS_WITH', 'OTO···', ['OTO'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_UNI', 3, 'STARTS_WITH', 'UNI···', ['UNI'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_TERMO', 3, 'STARTS_WITH', 'TERMO···', ['TERMO'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_EKSTRA', 3, 'STARTS_WITH', 'EKSTRA···', ['EKSTRA'], 7, 99, 0, 0, 'id');
  add('sf_id_pre_ZOO', 3, 'STARTS_WITH', 'ZOO···', ['ZOO'], 4, 99, 0, 0, 'id');
  add('sf_id_pre_AGRO', 3, 'STARTS_WITH', 'AGRO···', ['AGRO'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_KONTRA', 3, 'STARTS_WITH', 'KONTRA···', ['KONTRA'], 7, 99, 0, 0, 'id');
  add('sf_id_pre_ULTRA', 3, 'STARTS_WITH', 'ULTRA···', ['ULTRA'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_AMFI', 3, 'STARTS_WITH', 'AMFI···', ['AMFI'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_PROTO', 3, 'STARTS_WITH', 'PROTO···', ['PROTO'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_KRIPTO', 3, 'STARTS_WITH', 'KRIPTO···', ['KRIPTO'], 7, 99, 0, 0, 'id');
  add('sf_id_pre_ASTRO', 3, 'STARTS_WITH', 'ASTRO···', ['ASTRO'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_MILI', 3, 'STARTS_WITH', 'MILI···', ['MILI'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_SOSIO', 3, 'STARTS_WITH', 'SOSIO···', ['SOSIO'], 6, 99, 0, 0, 'id');
  add('sf_id_pre_KARDIO', 3, 'STARTS_WITH', 'KARDIO···', ['KARDIO'], 7, 99, 0, 0, 'id');
  add('sf_id_pre_NANO', 3, 'STARTS_WITH', 'NANO···', ['NANO'], 5, 99, 0, 0, 'id');
  add('sf_id_pre_DERMA', 3, 'STARTS_WITH', 'DERMA···', ['DERMA'], 6, 99, 0, 0, 'id');
  add('sf_id_cnf_PE_AN', 2, 'STARTS_AND_ENDS', 'PE···AN', ['PE', 'AN'], 6, 99, 0, 0, 'id');
  add('sf_id_cnf_ME_KAN', 2, 'STARTS_AND_ENDS', 'ME···KAN', ['ME', 'KAN'], 7, 99, 0, 0, 'id');
  add('sf_id_cnf_KE_AN', 2, 'STARTS_AND_ENDS', 'KE···AN', ['KE', 'AN'], 6, 99, 0, 0, 'id');
  add('sf_id_cnf_MEN_KAN', 2, 'STARTS_AND_ENDS', 'MEN···KAN', ['MEN', 'KAN'], 8, 99, 0, 0, 'id');
  add('sf_id_cnf_ME_I', 2, 'STARTS_AND_ENDS', 'ME···I', ['ME', 'I'], 5, 99, 0, 0, 'id');
  add('sf_id_cnf_PEN_AN', 2, 'STARTS_AND_ENDS', 'PEN···AN', ['PEN', 'AN'], 7, 99, 0, 0, 'id');
  add('sf_id_cnf_MEN_I', 3, 'STARTS_AND_ENDS', 'MEN···I', ['MEN', 'I'], 6, 99, 0, 0, 'id');
  add('sf_id_cnf_MENG_KAN', 3, 'STARTS_AND_ENDS', 'MENG···KAN', ['MENG', 'KAN'], 9, 99, 0, 0, 'id');
  add('sf_id_cnf_PER_AN', 3, 'STARTS_AND_ENDS', 'PER···AN', ['PER', 'AN'], 7, 99, 0, 0, 'id');
  add('sf_id_cnf_PENG_AN', 3, 'STARTS_AND_ENDS', 'PENG···AN', ['PENG', 'AN'], 8, 99, 0, 0, 'id');
  add('sf_id_cnf_MEM_KAN', 3, 'STARTS_AND_ENDS', 'MEM···KAN', ['MEM', 'KAN'], 8, 99, 0, 0, 'id');
  add('sf_id_cnf_BER_AN', 3, 'STARTS_AND_ENDS', 'BER···AN', ['BER', 'AN'], 7, 99, 0, 0, 'id');
  add('sf_id_cnf_PEM_AN', 3, 'STARTS_AND_ENDS', 'PEM···AN', ['PEM', 'AN'], 7, 99, 0, 0, 'id');
  add('sf_id_cnf_MENG_I', 3, 'STARTS_AND_ENDS', 'MENG···I', ['MENG', 'I'], 7, 99, 0, 0, 'id');
  add('sf_id_cnf_TER_I', 3, 'STARTS_AND_ENDS', 'TER···I', ['TER', 'I'], 6, 99, 0, 0, 'id');
  add('sf_id_cnf_MENY_KAN', 3, 'STARTS_AND_ENDS', 'MENY···KAN', ['MENY', 'KAN'], 9, 99, 0, 0, 'id');
  add('sf_id_cnf_MEM_I', 3, 'STARTS_AND_ENDS', 'MEM···I', ['MEM', 'I'], 6, 99, 0, 0, 'id');
  add('sf_id_cnf_SE_AN', 3, 'STARTS_AND_ENDS', 'SE···AN', ['SE', 'AN'], 6, 99, 0, 0, 'id');
  add('sf_id_cnf_PENY_AN', 3, 'STARTS_AND_ENDS', 'PENY···AN', ['PENY', 'AN'], 8, 99, 0, 0, 'id');
  add('sf_id_cnf_MEMPER_KAN', 3, 'STARTS_AND_ENDS', 'MEMPER···KAN', ['MEMPER', 'KAN'], 11, 99, 0, 0, 'id');
  add('sf_id_cnf_TER_KAN', 3, 'STARTS_AND_ENDS', 'TER···KAN', ['TER', 'KAN'], 8, 99, 0, 0, 'id');
  add('sf_id_cnf_BER_KAN', 3, 'STARTS_AND_ENDS', 'BER···KAN', ['BER', 'KAN'], 8, 99, 0, 0, 'id');
  add('sf_id_cnf_DI_I', 3, 'STARTS_AND_ENDS', 'DI···I', ['DI', 'I'], 5, 99, 0, 0, 'id');
  add('sf_id_cnf_PER_KAN', 3, 'STARTS_AND_ENDS', 'PER···KAN', ['PER', 'KAN'], 8, 99, 0, 0, 'id');
  add('sf_id_cnf_SE_NYA', 3, 'STARTS_AND_ENDS', 'SE···NYA', ['SE', 'NYA'], 7, 99, 0, 0, 'id');

  // Curated Indonesian INFIKS Pack (Strictly inside word, not at start/end)
  add('sf_id_inf_ER', 2, 'INFIX', '-ER-', ['ER'], 4, 99, 0, 0, 'id');
  add('sf_id_inf_EM', 2, 'INFIX', '-EM-', ['EM'], 4, 99, 0, 0, 'id');
  add('sf_id_inf_IN', 2, 'INFIX', '-IN-', ['IN'], 4, 99, 0, 0, 'id');
  add('sf_id_inf_EL', 2, 'INFIX', '-EL-', ['EL'], 4, 99, 0, 0, 'id');
  add('sf_id_inf_AH', 2, 'INFIX', '-AH-', ['AH'], 4, 99, 0, 0, 'id');
  add('sf_id_inf_ENG', 2, 'INFIX', '-ENG-', ['ENG'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_ANG', 2, 'INFIX', '-ANG-', ['ANG'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_NGA', 2, 'INFIX', '-NGA-', ['NGA'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_NGK', 2, 'INFIX', '-NGK-', ['NGK'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_ERA', 2, 'INFIX', '-ERA-', ['ERA'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_ELA', 2, 'INFIX', '-ELA-', ['ELA'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_NTA', 3, 'INFIX', '-NTA-', ['NTA'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_MBA', 3, 'INFIX', '-MBA-', ['MBA'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_UNG', 3, 'INFIX', '-UNG-', ['UNG'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_NDA', 3, 'INFIX', '-NDA-', ['NDA'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_MPA', 3, 'INFIX', '-MPA-', ['MPA'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_NYA', 3, 'INFIX', '-NYA-', ['NYA'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_TRA', 3, 'INFIX', '-TRA-', ['TRA'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_GRA', 3, 'INFIX', '-GRA-', ['GRA'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_STR', 3, 'INFIX', '-STR-', ['STR'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_NTR', 3, 'INFIX', '-NTR-', ['NTR'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_KRO', 3, 'INFIX', '-KRO-', ['KRO'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_NCI', 3, 'INFIX', '-NCI-', ['NCI'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_NDR', 3, 'INFIX', '-NDR-', ['NDR'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_MPL', 3, 'INFIX', '-MPL-', ['MPL'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_KTR', 3, 'INFIX', '-KTR-', ['KTR'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_SYA', 3, 'INFIX', '-SYA-', ['SYA'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_SKR', 3, 'INFIX', '-SKR-', ['SKR'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_KHA', 3, 'INFIX', '-KHA-', ['KHA'], 5, 99, 0, 0, 'id');
  add('sf_id_inf_SPR', 3, 'INFIX', '-SPR-', ['SPR'], 5, 99, 0, 0, 'id');

  // Expanded 3-Letter Everyday INFIX Pack (Tier 1, Tier 2 & Tier 3 — non-affix clusters verified against KBBI 114k)
  ['ARA', 'ALA', 'AKA', 'ALI', 'ATA', 'ANA', 'AMA', 'ASA', 'ITA', 'ISA', 'ATI', 'AWA', 'INA', 'URA'].forEach(function(p) {
    add('sf_id_inf3_t1_' + p, 1, 'INFIX', '-' + p + '-', [p], 5, 99, 0, 0, 'id');
  });
  ['NGG', 'EMB', 'END', 'RAN', 'ENT', 'ING', 'ANT', 'LAN', 'EMP', 'AND', 'ARI', 'ONG',
   'STA', 'STI', 'STO', 'TRI', 'TRO', 'KTI', 'KTO', 'KSI', 'KSA', 'PRO', 'PRA', 'PLA'].forEach(function(p) {
    add('sf_id_inf3_t2_' + p, 2, 'INFIX', '-' + p + '-', [p], 5, 99, 0, 0, 'id');
  });
  ['KST', 'KSO', 'KTE', 'PSI', 'SMO', 'NKR'].forEach(function(p) {
    add('sf_id_inf3_t3_' + p, 3, 'INFIX', '-' + p + '-', [p], 7, 99, 0, 0, 'id');
  });

  // Expanded 4-Letter Everyday & Non-Affix INFIX Pack (Tier 2 & Tier 3 — verified against KBBI 114k)
  ['ENGA', 'NGKA', 'ENGG', 'ANGK', 'ANGA', 'NGGA', 'EMBA', 'ANGG', 'ERAN', 'ENDA', 'ANTA', 'ANDA'].forEach(function(p) {
    add('sf_id_inf4_t2_' + p, 2, 'INFIX', '-' + p + '-', [p], 6, 99, 0, 0, 'id');
  });
  ['ENTA', 'NGGU', 'ELAN', 'ENDE', 'NGKU', 'LANG', 'AMBA', 'EMBU', 'UNGA', 'RANG', 'INGA', 'ENCA'].forEach(function(p) {
    add('sf_id_inf4_t3_' + p, 3, 'INFIX', '-' + p + '-', [p], 6, 99, 0, 0, 'id');
  });
  ['GRAF', 'TERI', 'METR', 'TROP', 'LOGI', 'STER', 'KTRO', 'STRO', 'TORI', 'NTRI', 'NTRO', 'PLAS', 'STRI', 'STRU'].forEach(function(p) {
    add('sf_id_inf4_t3_' + p, 3, 'INFIX', '-' + p + '-', [p], 7, 99, 0, 0, 'id');
  });

  // Expanded Exact-Length + Condition Pack (Tier 1 / Tier 2 / Tier 3 — verified against KBBI 103k)
  // Tier 1 (R1–2 Mudah, stageFloor 3, exactL 4–5): 36 rules
  ['B', 'K', 'M', 'P', 'S', 'T'].forEach(function(p) {
    add('sf_id_ex_t1_4sw_' + p, 1, 'EXACT_LENGTH_STARTS', '4H · ' + p, [p], 4, 4, 4, 0, 'id');
  });
  ['A', 'I', 'K', 'N', 'R', 'S'].forEach(function(p) {
    add('sf_id_ex_t1_4ew_' + p, 1, 'EXACT_LENGTH_ENDS', '4H · ' + p, [p], 4, 4, 4, 0, 'id');
  });
  ['A', 'K', 'M', 'N', 'R', 'S'].forEach(function(p) {
    add('sf_id_ex_t1_4c_' + p, 1, 'EXACT_LENGTH_CONTAINS', '4H · ' + p, [p], 4, 4, 4, 0, 'id');
  });
  ['A', 'K', 'M', 'T'].forEach(function(p) {
    add('sf_id_ex_t1_5sw_' + p, 1, 'EXACT_LENGTH_STARTS', '5H · ' + p, [p], 5, 5, 5, 0, 'id');
  });
  ['A', 'I', 'K', 'N', 'R', 'S', 'T'].forEach(function(p) {
    add('sf_id_ex_t1_5ew_' + p, 1, 'EXACT_LENGTH_ENDS', '5H · ' + p, [p], 5, 5, 5, 0, 'id');
  });
  ['K', 'L', 'M', 'N', 'P', 'S', 'T'].forEach(function(p) {
    add('sf_id_ex_t1_5c_' + p, 1, 'EXACT_LENGTH_CONTAINS', '5H · ' + p, [p], 5, 5, 5, 0, 'id');
  });

  // Tier 2 (R3–4 Sedang, stageFloor 5, exactL 5–6): 50 rules
  [['M','N'], ['K','N'], ['R','N'], ['S','T'], ['B','R'], ['P','R'], ['L','N'], ['T','R']].forEach(function(pr) {
    add('sf_id_ex_t2_5both_' + pr[0] + pr[1], 2, 'EXACT_LENGTH_CONTAINS_BOTH', '5H · ' + pr[0] + '&' + pr[1], pr, 5, 5, 5, 0, 'id');
  });
  [['M','N'], ['K','N'], ['B','R'], ['P','N'], ['S','R'], ['D','N'], ['G','N'], ['M','R']].forEach(function(pr) {
    add('sf_id_ex_t2_6both_' + pr[0] + pr[1], 2, 'EXACT_LENGTH_CONTAINS_BOTH', '6H · ' + pr[0] + '&' + pr[1], pr, 6, 6, 6, 0, 'id');
  });
  [['B','N'], ['K','N'], ['S','A'], ['K','A']].forEach(function(pr) {
    add('sf_id_ex_t2_5se_' + pr[0] + pr[1], 2, 'EXACT_LENGTH_STARTS_AND_ENDS', '5H · ' + pr[0] + '..' + pr[1], pr, 5, 5, 5, 0, 'id');
  });
  [['B','N'], ['K','N'], ['M','N'], ['P','N'], ['S','N'], ['T','N']].forEach(function(pr) {
    add('sf_id_ex_t2_6se_' + pr[0] + pr[1], 2, 'EXACT_LENGTH_STARTS_AND_ENDS', '6H · ' + pr[0] + '..' + pr[1], pr, 6, 6, 6, 0, 'id');
  });
  ['BA', 'BE', 'KA', 'ME', 'PE', 'SE'].forEach(function(p) {
    add('sf_id_ex_t2_6sw2_' + p, 2, 'EXACT_LENGTH_STARTS', '6H · ' + p, [p], 6, 6, 6, 0, 'id');
  });
  ['AN', 'NG', 'AR', 'AT', 'AH', 'IN'].forEach(function(p) {
    add('sf_id_ex_t2_6ew2_' + p, 2, 'EXACT_LENGTH_ENDS', '6H · ' + p, [p], 6, 6, 6, 0, 'id');
  });
  ['I', 'U'].forEach(function(p) {
    add('sf_id_ex_t2_5_2nd_' + p, 2, 'EXACT_LENGTH_SECOND_LETTER', '5H · KE-2 ' + p, [p], 5, 5, 5, 0, 'id');
  });
  ['A', 'E'].forEach(function(p) {
    add('sf_id_ex_t2_6_2nd_' + p, 2, 'EXACT_LENGTH_SECOND_LETTER', '6H · KE-2 ' + p, [p], 6, 6, 6, 0, 'id');
  });
  add('sf_id_ex_t2_5swno_KA', 2, 'EXACT_LENGTH_STARTS_NO_LETTER', '5H · K NO A', ['K', 'A'], 5, 5, 5, 0, 'id');
  add('sf_id_ex_t2_5swno_SA', 2, 'EXACT_LENGTH_STARTS_NO_LETTER', '5H · S NO A', ['S', 'A'], 5, 5, 5, 0, 'id');
  add('sf_id_ex_t2_6swno_MA', 2, 'EXACT_LENGTH_STARTS_NO_LETTER', '6H · M NO A', ['M', 'A'], 6, 6, 6, 0, 'id');
  add('sf_id_ex_t2_6ewno_NA', 2, 'EXACT_LENGTH_ENDS_NO_LETTER', '6H · N NO A', ['N', 'A'], 6, 6, 6, 0, 'id');
  add('sf_id_ex_t2_6c_NG', 2, 'EXACT_LENGTH_CONTAINS', '6H · NG', ['NG'], 6, 6, 6, 0, 'id');
  add('sf_id_ex_t2_6c_AN', 2, 'EXACT_LENGTH_CONTAINS', '6H · AN', ['AN'], 6, 6, 6, 0, 'id');
  add('sf_id_ex_t2_5uniq', 2, 'EXACT_LENGTH_UNIQUE', '5H · UNIK', [], 5, 5, 5, 0, 'id');
  add('sf_id_ex_t2_6uniq', 2, 'EXACT_LENGTH_UNIQUE', '6H · UNIK', [], 6, 6, 6, 0, 'id');

  // Tier 3 (R5–6 Sulit stageFloor 7 & R7+ Ekstrem stageFloor 8, exactL 7–9): 59 rules
  [['M','N'], ['B','R'], ['K','M'], ['P','S'], ['G','R'], ['D','L'], ['H','N'], ['C','N']].forEach(function(pr) {
    add('sf_id_ex_t3_7both_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_CONTAINS_BOTH', '7H · ' + pr[0] + '&' + pr[1], pr, 7, 7, 7, 0, 'id');
  });
  [['M','N'], ['K','M'], ['B','T'], ['P','L'], ['G','S'], ['D','R'], ['C','N'], ['H','M']].forEach(function(pr) {
    add('sf_id_ex_t3_8both_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_CONTAINS_BOTH', '8H · ' + pr[0] + '&' + pr[1], pr, 8, 8, 8, 0, 'id');
  });
  [['M','N'], ['K','R'], ['B','M'], ['G','M']].forEach(function(pr) {
    add('sf_id_ex_t3_9both_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_CONTAINS_BOTH', '9H · ' + pr[0] + '&' + pr[1], pr, 9, 9, 9, 0, 'id');
  });
  [['B','N'], ['K','N'], ['M','N'], ['P','N'], ['S','N'], ['T','N']].forEach(function(pr) {
    add('sf_id_ex_t3_7se_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '7H · ' + pr[0] + '..' + pr[1], pr, 7, 7, 7, 0, 'id');
  });
  [['B','N'], ['K','N'], ['M','N'], ['P','N'], ['S','N'], ['T','N']].forEach(function(pr) {
    add('sf_id_ex_t3_8se_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '8H · ' + pr[0] + '..' + pr[1], pr, 8, 8, 8, 0, 'id');
  });
  [['M','N'], ['P','N'], ['K','N']].forEach(function(pr) {
    add('sf_id_ex_t3_9se_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '9H · ' + pr[0] + '..' + pr[1], pr, 9, 9, 9, 0, 'id');
  });
  ['BER', 'MEN', 'PER', 'TER'].forEach(function(p) {
    add('sf_id_ex_t3_7sw3_' + p, 3, 'EXACT_LENGTH_STARTS', '7H · ' + p, [p], 7, 7, 7, 0, 'id');
    add('sf_id_ex_t3_8sw3_' + p, 3, 'EXACT_LENGTH_STARTS', '8H · ' + p, [p], 8, 8, 8, 0, 'id');
  });
  ['KAN', 'ANG', 'ASI'].forEach(function(p) {
    add('sf_id_ex_t3_7ew3_' + p, 3, 'EXACT_LENGTH_ENDS', '7H · ' + p, [p], 7, 7, 7, 0, 'id');
  });
  ['KAN', 'ANG', 'NGAN'].forEach(function(p) {
    add('sf_id_ex_t3_8ew3_' + p, 3, 'EXACT_LENGTH_ENDS', '8H · ' + p, [p], 8, 8, 8, 0, 'id');
  });
  add('sf_id_ex_t3_7swno_BA', 3, 'EXACT_LENGTH_STARTS_NO_LETTER', '7H · B NO A', ['B', 'A'], 7, 7, 7, 0, 'id');
  add('sf_id_ex_t3_7swno_MA', 3, 'EXACT_LENGTH_STARTS_NO_LETTER', '7H · M NO A', ['M', 'A'], 7, 7, 7, 0, 'id');
  add('sf_id_ex_t3_7ewno_NA', 3, 'EXACT_LENGTH_ENDS_NO_LETTER', '7H · N NO A', ['N', 'A'], 7, 7, 7, 0, 'id');
  add('sf_id_ex_t3_8swno_MA', 3, 'EXACT_LENGTH_STARTS_NO_LETTER', '8H · M NO A', ['M', 'A'], 8, 8, 8, 0, 'id');
  add('sf_id_ex_t3_8swno_PA', 3, 'EXACT_LENGTH_STARTS_NO_LETTER', '8H · P NO A', ['P', 'A'], 8, 8, 8, 0, 'id');
  add('sf_id_ex_t3_8ewno_NA', 3, 'EXACT_LENGTH_ENDS_NO_LETTER', '8H · N NO A', ['N', 'A'], 8, 8, 8, 0, 'id');
  add('sf_id_ex_t3_7_2nd_I', 3, 'EXACT_LENGTH_SECOND_LETTER', '7H · KE-2 I', ['I'], 7, 7, 7, 0, 'id');
  add('sf_id_ex_t3_7_2nd_R', 3, 'EXACT_LENGTH_SECOND_LETTER', '7H · KE-2 R', ['R'], 7, 7, 7, 0, 'id');
  add('sf_id_ex_t3_8_2nd_U', 3, 'EXACT_LENGTH_SECOND_LETTER', '8H · KE-2 U', ['U'], 8, 8, 8, 0, 'id');
  add('sf_id_ex_t3_8_2nd_R', 3, 'EXACT_LENGTH_SECOND_LETTER', '8H · KE-2 R', ['R'], 8, 8, 8, 0, 'id');

  // Expanded Multi-Clue Visual-Slot Puzzle Rules (104 KBBI-verified rules across Tier 1 / Tier 2 / Tier 3 & Sudden Death)
  // Tier 1 (R1–2 Mudah, exactL 4–5): 18 visual-slot rules
  ['A', 'E', 'I', 'U', 'O'].forEach(function(p) {
    add('sf_id_ex_sl_t1_4_2nd_' + p, 1, 'EXACT_LENGTH_SECOND_LETTER', '4H · KE-2 ' + p, [p], 4, 4, 4, 0, 'id');
  });
  ['N', 'R', 'L', 'S', 'T'].forEach(function(p) {
    add('sf_id_ex_sl_t1_5_3rd_' + p, 1, 'EXACT_LENGTH_3RD_LETTER', '5H · KE-3 ' + p, [p], 5, 5, 5, 0, 'id');
  });
  ['A', 'I', 'U'].forEach(function(p) {
    add('sf_id_ex_sl_t1_5_2last_' + p, 1, 'EXACT_LENGTH_2ND_LAST', '5H · 2L ' + p, [p], 5, 5, 5, 0, 'id');
  });
  [['K','A'], ['B','A'], ['P','A'], ['S','A']].forEach(function(pr) {
    add('sf_id_ex_sl_t1_5s2l_' + pr[0] + pr[1], 1, 'EXACT_LENGTH_START_2ND_LAST', '5H · ' + pr[0] + '..' + pr[1] + '.', pr, 5, 5, 5, 0, 'id');
  });
  add('sf_id_ex_sl_t1_5_2e_AN', 1, 'EXACT_LENGTH_2ND_AND_END', '5H · .A..N', ['A', 'N'], 5, 5, 5, 0, 'id');

  // Tier 2 (R3–4 Sedang, exactL 5–6): 38 multi-clue visual-slot rules
  [['K','R'], ['K','N'], ['P','N'], ['S','N'], ['T','N'], ['M','N'], ['B','N'], ['P','R'], ['S','R']].forEach(function(pr) {
    add('sf_id_ex_sl_t2_5sm_' + pr[0] + pr[1], 2, 'EXACT_LENGTH_START_MID', '5H · ' + pr[0] + '.' + pr[1] + '..', pr, 5, 5, 5, 0, 'id');
  });
  [['N','A'], ['R','A'], ['L','A'], ['K','N'], ['R','N'], ['L','N']].forEach(function(pr) {
    add('sf_id_ex_sl_t2_5me_' + pr[0] + pr[1], 2, 'EXACT_LENGTH_MID_END', '5H · ..' + pr[0] + '.' + pr[1], pr, 5, 5, 5, 0, 'id');
  });
  [['A','R'], ['A','K'], ['E','N'], ['I','A'], ['U','A']].forEach(function(pr) {
    add('sf_id_ex_sl_t2_5_2e_' + pr[0] + pr[1], 2, 'EXACT_LENGTH_2ND_AND_END', '5H · .' + pr[0] + '..' + pr[1], pr, 5, 5, 5, 0, 'id');
  });
  [['A','N'], ['E','N'], ['A','G'], ['E','G'], ['I','N'], ['U','N']].forEach(function(pr) {
    add('sf_id_ex_sl_t2_6_2e_' + pr[0] + pr[1], 2, 'EXACT_LENGTH_2ND_AND_END', '6H · .' + pr[0] + '...' + pr[1], pr, 6, 6, 6, 0, 'id');
  });
  [['M','A'], ['P','A'], ['K','A'], ['B','A']].forEach(function(pr) {
    add('sf_id_ex_sl_t2_6s2l_' + pr[0] + pr[1], 2, 'EXACT_LENGTH_START_2ND_LAST', '6H · ' + pr[0] + '...' + pr[1] + '.', pr, 6, 6, 6, 0, 'id');
  });
  ['N', 'R', 'L'].forEach(function(p) {
    add('sf_id_ex_sl_t2_6_3rd_' + p, 2, 'EXACT_LENGTH_3RD_LETTER', '6H · KE-3 ' + p, [p], 6, 6, 6, 0, 'id');
  });
  ['A', 'I'].forEach(function(p) {
    add('sf_id_ex_sl_t2_6_2last_' + p, 2, 'EXACT_LENGTH_2ND_LAST', '6H · 2L ' + p, [p], 6, 6, 6, 0, 'id');
  });
  [['B','N','A'], ['K','N','A'], ['P','N','A']].forEach(function(tr) {
    add('sf_id_ex_sl_t2_6sec_' + tr[0] + tr[1] + tr[2], 2, 'EXACT_LENGTH_SE_CONTAINS', '6H · ' + tr[0] + '..' + tr[1] + ' +' + tr[2], tr, 6, 6, 6, 0, 'id');
  });

  // Tier 3 (R5–6 Sulit exactL 7 & R7+ Sudden Death exactL 8–9): 48 challenging multi-clue visual-slot rules
  [['M','A'], ['P','A'], ['B','A'], ['K','A'], ['T','A'], ['S','A']].forEach(function(pr) {
    add('sf_id_ex_sl_t3_7sm_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_START_MID', '7H · ' + pr[0] + '..' + pr[1] + '...', pr, 7, 7, 7, 0, 'id');
  });
  [['A','N'], ['N','N'], ['I','N'], ['U','N']].forEach(function(pr) {
    add('sf_id_ex_sl_t3_7me_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_MID_END', '7H · ...' + pr[0] + '..' + pr[1], pr, 7, 7, 7, 0, 'id');
  });
  [['P','A','N'], ['K','A','N'], ['B','A','N'], ['S','A','N'], ['T','A','N']].forEach(function(tr) {
    add('sf_id_ex_sl_t3_7tri_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_TRIPLE_POS', '7H · ' + tr[0] + '·' + tr[1] + '·' + tr[2], tr, 7, 7, 7, 0, 'id');
  });
  add('sf_id_ex_sl_t3_9tri_PAN', 3, 'EXACT_LENGTH_TRIPLE_POS', '9H · P·A·N', ['P', 'A', 'N'], 9, 9, 9, 0, 'id');
  [['E','N'], ['A','N'], ['E','I']].forEach(function(pr) {
    add('sf_id_ex_sl_t3_7_2e_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_2ND_AND_END', '7H · .' + pr[0] + '....' + pr[1], pr, 7, 7, 7, 0, 'id');
  });
  [['E','N'], ['A','N'], ['I','N'], ['U','N']].forEach(function(pr) {
    add('sf_id_ex_sl_t3_8_2e_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_2ND_AND_END', '8H · .' + pr[0] + '.....' + pr[1], pr, 8, 8, 8, 0, 'id');
  });
  [['M','A'], ['P','A']].forEach(function(pr) {
    add('sf_id_ex_sl_t3_7s2l_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_START_2ND_LAST', '7H · ' + pr[0] + '....' + pr[1] + '.', pr, 7, 7, 7, 0, 'id');
  });
  [['P','A'], ['M','A'], ['K','A']].forEach(function(pr) {
    add('sf_id_ex_sl_t3_8s2l_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_START_2ND_LAST', '8H · ' + pr[0] + '.....' + pr[1] + '.', pr, 8, 8, 8, 0, 'id');
  });
  add('sf_id_ex_sl_t3_7se2_KE_AN', 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '7H · KE..AN', ['KE', 'AN'], 7, 7, 7, 0, 'id');
  add('sf_id_ex_sl_t3_8se2_KE_AN', 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '8H · KE..AN', ['KE', 'AN'], 8, 8, 8, 0, 'id');
  add('sf_id_ex_sl_t3_8se2_PE_AN', 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '8H · PE..AN', ['PE', 'AN'], 8, 8, 8, 0, 'id');
  add('sf_id_ex_sl_t3_8se3_BER_AN', 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '8H · BER..AN', ['BER', 'AN'], 8, 8, 8, 0, 'id');
  add('sf_id_ex_sl_t3_9se3_PEN_AN', 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '9H · PEN..AN', ['PEN', 'AN'], 9, 9, 9, 0, 'id');
  add('sf_id_ex_sl_t3_9se3_PER_AN', 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '9H · PER..AN', ['PER', 'AN'], 9, 9, 9, 0, 'id');
  add('sf_id_ex_sl_t3_9se3_BER_AN', 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '9H · BER..AN', ['BER', 'AN'], 9, 9, 9, 0, 'id');
  [['P','N','R'], ['K','N','R'], ['B','N','R']].forEach(function(tr) {
    add('sf_id_ex_sl_t3_7sec_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_SE_CONTAINS', '7H · ' + tr[0] + '..' + tr[1] + ' +' + tr[2], tr, 7, 7, 7, 0, 'id');
    add('sf_id_ex_sl_t3_8sec_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_SE_CONTAINS', '8H · ' + tr[0] + '..' + tr[1] + ' +' + tr[2], tr, 8, 8, 8, 0, 'id');
  });
  [['P','N','E'], ['K','N','E'], ['B','N','E']].forEach(function(tr) {
    add('sf_id_ex_sl_t3_7seno_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_SE_NO_LETTER', '7H · ' + tr[0] + '..' + tr[1] + ' -' + tr[2], tr, 7, 7, 7, 0, 'id');
  });
  [['P','N','I'], ['K','N','I'], ['M','N','I'], ['B','N','I']].forEach(function(tr) {
    add('sf_id_ex_sl_t3_8seno_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_SE_NO_LETTER', '8H · ' + tr[0] + '..' + tr[1] + ' -' + tr[2], tr, 8, 8, 8, 0, 'id');
  });

  // ── Expanded Exact-Length Visual-Slot Pack v2 (Tier 1/2/3 + Mode Ekstrem 11–13 Huruf, KBBI & EN verified) ──
  // Tier 1 Extra (4H–5H): +16 visual-slot rules
  [['B','A'], ['K','A'], ['M','A'], ['P','A'], ['S','A'], ['T','A']].forEach(function(pr) {
    add('sf_id_ex_v2_t1_4se_' + pr[0] + pr[1], 1, 'EXACT_LENGTH_STARTS_AND_ENDS', '4H · ' + pr[0] + '..' + pr[1], pr, 4, 4, 4, 0, 'id');
  });
  [['M','N'], ['P','N'], ['T','N'], ['B','A'], ['M','A'], ['P','A']].forEach(function(pr) {
    add('sf_id_ex_v2_t1_5se_' + pr[0] + pr[1], 1, 'EXACT_LENGTH_STARTS_AND_ENDS', '5H · ' + pr[0] + '..' + pr[1], pr, 5, 5, 5, 0, 'id');
  });
  ['A', 'E', 'I', 'U'].forEach(function(p) {
    add('sf_id_ex_v2_t1_5mid_' + p, 1, 'EXACT_LENGTH_MIDDLE', '5H · TENGAH ' + p, [p], 5, 5, 5, 0, 'id');
  });

  // Tier 2 Extra (5H–6H, all >=67 KBBI words): +31 visual-slot rules
  ['BA', 'KA', 'KE', 'MA', 'PA', 'SA', 'SE', 'TA'].forEach(function(p) {
    add('sf_id_ex_v2_t2_5sw2_' + p, 2, 'EXACT_LENGTH_STARTS', '5H · ' + p, [p], 5, 5, 5, 0, 'id');
  });
  ['AN', 'NG', 'AR', 'AT', 'AH', 'AK', 'AS', 'IK'].forEach(function(p) {
    add('sf_id_ex_v2_t2_5ew2_' + p, 2, 'EXACT_LENGTH_ENDS', '5H · ' + p, [p], 5, 5, 5, 0, 'id');
  });
  [['K','A','E'], ['K','A','I'], ['S','A','E'], ['S','A','I']].forEach(function(tr) {
    add('sf_id_ex_v2_t2_5seno_' + tr[0] + tr[1] + tr[2], 2, 'EXACT_LENGTH_SE_NO_LETTER', '5H · ' + tr[0] + '..' + tr[1] + ' -' + tr[2], tr, 5, 5, 5, 0, 'id');
  });
  [['K','N','E'], ['B','N','E'], ['S','N','E'], ['S','N','I'], ['K','A','E'], ['B','A','E'], ['M','A','E'], ['P','A','E'], ['S','A','E']].forEach(function(tr) {
    add('sf_id_ex_v2_t2_6seno_' + tr[0] + tr[1] + tr[2], 2, 'EXACT_LENGTH_SE_NO_LETTER', '6H · ' + tr[0] + '..' + tr[1] + ' -' + tr[2], tr, 6, 6, 6, 0, 'id');
  });
  [['K','A','L'], ['B','A','R']].forEach(function(tr) {
    add('sf_id_ex_v2_t2_6sec_' + tr[0] + tr[1] + tr[2], 2, 'EXACT_LENGTH_SE_CONTAINS', '6H · ' + tr[0] + '..' + tr[1] + ' +' + tr[2], tr, 6, 6, 6, 0, 'id');
  });

  // Tier 3 Sulit Fill (9H & 10H): +55 visual-slot rules
  ['BER', 'MEN', 'PER', 'PEN'].forEach(function(p) {
    add('sf_id_ex_v2_t3_9sw3_' + p, 3, 'EXACT_LENGTH_STARTS', '9H · ' + p, [p], 9, 9, 9, 0, 'id');
  });
  ['KAN', 'ASI', 'NGAN', 'ISME'].forEach(function(p) {
    add('sf_id_ex_v2_t3_9ew3_' + p, 3, 'EXACT_LENGTH_ENDS', '9H · ' + p, [p], 9, 9, 9, 0, 'id');
  });
  [['PE','AN'], ['KE','AN'], ['ME','KAN'], ['ME','I']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_9se2_' + pr[0] + '_' + pr[1], 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '9H · ' + pr[0] + '..' + pr[1], pr, 9, 9, 9, 0, 'id');
  });
  [['M','A'], ['P','A'], ['B','A'], ['K','N']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_9sm_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_START_MID', '9H · ' + pr[0] + '...' + pr[1] + '....', pr, 9, 9, 9, 0, 'id');
  });
  [['A','N'], ['R','N'], ['K','N']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_9me_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_MID_END', '9H · ....' + pr[0] + '...' + pr[1], pr, 9, 9, 9, 0, 'id');
  });
  [['B','A','N'], ['P','R','N'], ['P','N','N']].forEach(function(tr) {
    add('sf_id_ex_v2_t3_9tri_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_TRIPLE_POS', '9H · ' + tr[0] + '·' + tr[1] + '·' + tr[2], tr, 9, 9, 9, 0, 'id');
  });
  [['P','N','R'], ['K','N','R'], ['B','N','R']].forEach(function(tr) {
    add('sf_id_ex_v2_t3_9sec_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_SE_CONTAINS', '9H · ' + tr[0] + '..' + tr[1] + ' +' + tr[2], tr, 9, 9, 9, 0, 'id');
  });
  [['P','N','E'], ['K','N','E'], ['P','N','I']].forEach(function(tr) {
    add('sf_id_ex_v2_t3_9seno_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_SE_NO_LETTER', '9H · ' + tr[0] + '..' + tr[1] + ' -' + tr[2], tr, 9, 9, 9, 0, 'id');
  });
  ['BER', 'MEN', 'PER', 'PEN', 'MENG', 'PENG'].forEach(function(p) {
    add('sf_id_ex_v2_t3_10sw_' + p, 3, 'EXACT_LENGTH_STARTS', '10H · ' + p, [p], 10, 10, 10, 0, 'id');
  });
  ['KAN', 'ASI', 'NGAN', 'ISME', 'ITAS'].forEach(function(p) {
    add('sf_id_ex_v2_t3_10ew_' + p, 3, 'EXACT_LENGTH_ENDS', '10H · ' + p, [p], 10, 10, 10, 0, 'id');
  });
  [['PE','AN'], ['KE','AN'], ['ME','KAN'], ['BER','AN'], ['PER','AN'], ['PEN','AN'], ['MEN','KAN'], ['P','N'], ['M','N'], ['K','N'], ['B','N']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_10se_' + pr[0] + '_' + pr[1], 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '10H · ' + pr[0] + '..' + pr[1], pr, 10, 10, 10, 0, 'id');
  });
  [['P','N','R'], ['M','N','R'], ['K','N','R'], ['B','N','R']].forEach(function(tr) {
    add('sf_id_ex_v2_t3_10sec_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_SE_CONTAINS', '10H · ' + tr[0] + '..' + tr[1] + ' +' + tr[2], tr, 10, 10, 10, 0, 'id');
  });
  [['P','N','I'], ['M','N','I'], ['K','N','I'], ['P','N','U']].forEach(function(tr) {
    add('sf_id_ex_v2_t3_10seno_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_SE_NO_LETTER', '10H · ' + tr[0] + '..' + tr[1] + ' -' + tr[2], tr, 10, 10, 10, 0, 'id');
  });

  // Mode Ekstrem (R7+, stageFloor 11+) Exact-Length Visual-Slot Bank — 11, 12, 13 & 14 Huruf Pas (ID KBBI-verified!)
  add('sf_id_ex_v2_t3_11pure', 3, 'EXACT_LENGTH', '11', [], 11, 11, 11, 0, 'id');
  add('sf_id_ex_v2_t3_12pure', 3, 'EXACT_LENGTH', '12', [], 12, 12, 12, 0, 'id');
  add('sf_id_ex_v2_t3_13pure', 3, 'EXACT_LENGTH', '13', [], 13, 13, 13, 0, 'id');
  add('sf_id_ex_v2_t3_14pure', 3, 'EXACT_LENGTH', '14', [], 14, 14, 14, 0, 'id');

  // 11 Huruf Pas (ID): 84 visual-slot rules
  ['BER', 'MEN', 'PER', 'PEN', 'MEM', 'TER', 'MENG', 'PENG'].forEach(function(p) {
    add('sf_id_ex_v2_t3_11sw_' + p, 3, 'EXACT_LENGTH_STARTS', '11H · ' + p, [p], 11, 11, 11, 0, 'id');
  });
  ['KAN', 'ASI', 'NGAN', 'ISME', 'ITAS', 'SASI', 'SI'].forEach(function(p) {
    add('sf_id_ex_v2_t3_11ew_' + p, 3, 'EXACT_LENGTH_ENDS', '11H · ' + p, [p], 11, 11, 11, 0, 'id');
  });
  [['PE','AN'], ['KE','AN'], ['ME','KAN'], ['BER','AN'], ['PER','AN'], ['PEN','AN'], ['MEN','KAN'], ['MEM','KAN'], ['MENG','AN'], ['PENG','AN'], ['ME','I'], ['P','N'], ['M','N'], ['K','N'], ['B','N']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_11se_' + pr[0] + '_' + pr[1], 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '11H · ' + pr[0] + '..' + pr[1], pr, 11, 11, 11, 0, 'id');
  });
  ['A', 'E', 'I', 'O', 'N', 'R', 'S', 'T', 'M', 'L'].forEach(function(p) {
    add('sf_id_ex_v2_t3_11mid_' + p, 3, 'EXACT_LENGTH_MIDDLE', '11H · TENGAH ' + p, [p], 11, 11, 11, 0, 'id');
  });
  [['M','A'], ['P','A'], ['K','A'], ['M','R'], ['P','R'], ['M','N'], ['P','N']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_11sm_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_START_MID', '11H · ' + pr[0] + '·' + pr[1], pr, 11, 11, 11, 0, 'id');
  });
  [['A','N'], ['N','N'], ['R','N'], ['S','N'], ['T','N']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_11me_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_MID_END', '11H · ' + pr[0] + '·' + pr[1], pr, 11, 11, 11, 0, 'id');
  });
  [['P','A','N'], ['M','A','N'], ['K','A','N'], ['P','R','N'], ['M','R','N'], ['P','N','N']].forEach(function(tr) {
    add('sf_id_ex_v2_t3_11tri_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_TRIPLE_POS', '11H · ' + tr[0] + '·' + tr[1] + '·' + tr[2], tr, 11, 11, 11, 0, 'id');
  });
  [['E','N'], ['E','I'], ['E','A'], ['A','A'], ['E','G']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_11_2e_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_2ND_AND_END', '11H · .' + pr[0] + '..' + pr[1], pr, 11, 11, 11, 0, 'id');
  });
  [['P','A'], ['M','A'], ['K','A'], ['B','A']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_11s2l_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_START_2ND_LAST', '11H · ' + pr[0] + '..' + pr[1] + '.', pr, 11, 11, 11, 0, 'id');
  });
  [['P','N','R'], ['M','N','R'], ['K','N','R'], ['B','N','R'], ['P','N','S'], ['M','N','T'], ['P','N','L']].forEach(function(tr) {
    add('sf_id_ex_v2_t3_11sec_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_SE_CONTAINS', '11H · ' + tr[0] + '..' + tr[1] + ' +' + tr[2], tr, 11, 11, 11, 0, 'id');
  });
  [['P','N','I'], ['M','N','I'], ['K','N','I'], ['P','N','U'], ['M','N','U'], ['P','N','O']].forEach(function(tr) {
    add('sf_id_ex_v2_t3_11seno_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_SE_NO_LETTER', '11H · ' + tr[0] + '..' + tr[1] + ' -' + tr[2], tr, 11, 11, 11, 0, 'id');
  });
  [['M','I'], ['P','I'], ['K','E']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_11swno_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_STARTS_NO_LETTER', '11H · ' + pr[0] + ' NO ' + pr[1], pr, 11, 11, 11, 0, 'id');
  });
  [['N','E'], ['A','E']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_11ewno_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_ENDS_NO_LETTER', '11H · ' + pr[0] + ' NO ' + pr[1], pr, 11, 11, 11, 0, 'id');
  });

  // 12 Huruf Pas (ID): 46 visual-slot rules
  ['BER', 'MEN', 'PER', 'PEN', 'MEM', 'MENG', 'PENG'].forEach(function(p) {
    add('sf_id_ex_v2_t3_12sw_' + p, 3, 'EXACT_LENGTH_STARTS', '12H · ' + p, [p], 12, 12, 12, 0, 'id');
  });
  ['KAN', 'ASI', 'NGAN', 'ISME', 'ITAS', 'SASI'].forEach(function(p) {
    add('sf_id_ex_v2_t3_12ew_' + p, 3, 'EXACT_LENGTH_ENDS', '12H · ' + p, [p], 12, 12, 12, 0, 'id');
  });
  [['PE','AN'], ['KE','AN'], ['ME','KAN'], ['BER','AN'], ['PER','AN'], ['PEN','AN'], ['MEN','KAN'], ['MENG','AN'], ['PENG','AN'], ['ME','I'], ['P','N'], ['M','N'], ['K','N'], ['B','N']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_12se_' + pr[0] + '_' + pr[1], 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '12H · ' + pr[0] + '..' + pr[1], pr, 12, 12, 12, 0, 'id');
  });
  ['A', 'I', 'O'].forEach(function(p) {
    add('sf_id_ex_v2_t3_12_2nd_' + p, 3, 'EXACT_LENGTH_SECOND_LETTER', '12H · KE-2 ' + p, [p], 12, 12, 12, 0, 'id');
  });
  ['N', 'R', 'T'].forEach(function(p) {
    add('sf_id_ex_v2_t3_12_3rd_' + p, 3, 'EXACT_LENGTH_3RD_LETTER', '12H · KE-3 ' + p, [p], 12, 12, 12, 0, 'id');
  });
  [['P','A'], ['M','A'], ['K','A'], ['B','A']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_12s2l_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_START_2ND_LAST', '12H · ' + pr[0] + '..' + pr[1] + '.', pr, 12, 12, 12, 0, 'id');
  });
  [['P','N','R'], ['M','N','R'], ['K','N','R'], ['P','N','S'], ['M','N','T']].forEach(function(tr) {
    add('sf_id_ex_v2_t3_12sec_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_SE_CONTAINS', '12H · ' + tr[0] + '..' + tr[1] + ' +' + tr[2], tr, 12, 12, 12, 0, 'id');
  });
  [['P','N','I'], ['M','N','I'], ['P','N','U'], ['M','N','U']].forEach(function(tr) {
    add('sf_id_ex_v2_t3_12seno_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_SE_NO_LETTER', '12H · ' + tr[0] + '..' + tr[1] + ' -' + tr[2], tr, 12, 12, 12, 0, 'id');
  });

  // 13 Huruf Pas (ID): 35 visual-slot rules
  ['BER', 'MEN', 'PEN', 'MEM', 'MENG', 'PENG'].forEach(function(p) {
    add('sf_id_ex_v2_t3_13sw_' + p, 3, 'EXACT_LENGTH_STARTS', '13H · ' + p, [p], 13, 13, 13, 0, 'id');
  });
  ['KAN', 'ASI', 'ISME', 'ITAS', 'SASI'].forEach(function(p) {
    add('sf_id_ex_v2_t3_13ew_' + p, 3, 'EXACT_LENGTH_ENDS', '13H · ' + p, [p], 13, 13, 13, 0, 'id');
  });
  [['PE','AN'], ['KE','AN'], ['ME','KAN'], ['PEN','AN'], ['MEN','KAN'], ['MENG','AN'], ['PENG','AN']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_13se_' + pr[0] + '_' + pr[1], 3, 'EXACT_LENGTH_STARTS_AND_ENDS', '13H · ' + pr[0] + '..' + pr[1], pr, 13, 13, 13, 0, 'id');
  });
  ['A', 'E', 'I', 'O', 'N', 'R', 'S', 'T'].forEach(function(p) {
    add('sf_id_ex_v2_t3_13mid_' + p, 3, 'EXACT_LENGTH_MIDDLE', '13H · TENGAH ' + p, [p], 13, 13, 13, 0, 'id');
  });
  [['A','N'], ['E','N'], ['N','N'], ['A','I']].forEach(function(pr) {
    add('sf_id_ex_v2_t3_13me_' + pr[0] + pr[1], 3, 'EXACT_LENGTH_MID_END', '13H · ' + pr[0] + '·' + pr[1], pr, 13, 13, 13, 0, 'id');
  });
  add('sf_id_ex_v2_t3_13tri_MAN', 3, 'EXACT_LENGTH_TRIPLE_POS', '13H · M·A·N', ['M', 'A', 'N'], 13, 13, 13, 0, 'id');
  [['P','N','R'], ['M','N','R'], ['K','N','R'], ['M','N','T']].forEach(function(tr) {
    add('sf_id_ex_v2_t3_13sec_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_SE_CONTAINS', '13H · ' + tr[0] + '..' + tr[1] + ' +' + tr[2], tr, 13, 13, 13, 0, 'id');
  });
  [['M','N','I'], ['P','N','U'], ['M','N','O']].forEach(function(tr) {
    add('sf_id_ex_v2_t3_13seno_' + tr[0] + tr[1] + tr[2], 3, 'EXACT_LENGTH_SE_NO_LETTER', '13H · ' + tr[0] + '..' + tr[1] + ' -' + tr[2], tr, 13, 13, 13, 0, 'id');
  });

  // Mode Ekstrem (R7+, 11+) English Exact-Length Visual-Slot Pack (11, 12, 13 letters — 45 EN-verified rules)
  [11, 12, 13].forEach(function(L) {
    ['CON', 'PRE', 'PRO', 'DIS', 'NON', 'OVER'].forEach(function(p) {
      add('sf_en_ex_t3_' + L + 'sw_' + p, 3, 'EXACT_LENGTH_STARTS', L + 'L · ' + p, [p], L, L, L, 0, 'en');
    });
    ['ING', 'TION', 'MENT', 'NESS', 'ABLE', 'ICAL'].forEach(function(p) {
      add('sf_en_ex_t3_' + L + 'ew_' + p, 3, 'EXACT_LENGTH_ENDS', L + 'L · ' + p, [p], L, L, L, 0, 'en');
    });
    [['UN','ED'], ['UN','LY'], ['P','S'], ['C','E'], ['S','Y']].forEach(function(pr) {
      add('sf_en_ex_t3_' + L + 'se_' + pr[0] + '_' + pr[1], 3, 'EXACT_LENGTH_STARTS_AND_ENDS', L + 'L · ' + pr[0] + '..' + pr[1], pr, L, L, L, 0, 'en');
    });
  });

  // ── Mode Ekstrem (R7+, 11+) Deep Exact-Length Expansion Pack (+421 ID 11–15H & +105 EN 11–14L, KBBI/EN verified) ──
  add('sf_id_ex_v3_t3_15pure', 3, 'EXACT_LENGTH', '15', [], 15, 15, 15, 0, 'id');
  var wcExShort = { sw: 'EXACT_LENGTH_STARTS', ew: 'EXACT_LENGTH_ENDS', se: 'EXACT_LENGTH_STARTS_AND_ENDS', mid: 'EXACT_LENGTH_MIDDLE', '2nd': 'EXACT_LENGTH_SECOND_LETTER', '3rd': 'EXACT_LENGTH_3RD_LETTER', '2l': 'EXACT_LENGTH_2ND_LAST', sm: 'EXACT_LENGTH_START_MID', me: 'EXACT_LENGTH_MID_END', '2e': 'EXACT_LENGTH_2ND_AND_END', s2l: 'EXACT_LENGTH_START_2ND_LAST', tri: 'EXACT_LENGTH_TRIPLE_POS', sec: 'EXACT_LENGTH_SE_CONTAINS', seno: 'EXACT_LENGTH_SE_NO_LETTER', swno: 'EXACT_LENGTH_STARTS_NO_LETTER', ewno: 'EXACT_LENGTH_ENDS_NO_LETTER' };
  function addExPack(lang, prefix, rows) {
    for (var i = 0; i < rows.length; i++) {
      var L = rows[i][0], tk = rows[i][1], items = rows[i][2], rType = wcExShort[tk];
      for (var j = 0; j < items.length; j++) {
        var pr = Array.isArray(items[j]) ? items[j] : [items[j]];
        var slug = pr.join('_');
        add(prefix + L + tk + '_' + slug, 3, rType, L + (lang === 'en' ? 'L · ' : 'H · ') + pr.join('·'), pr, L, L, L, 0, lang);
      }
    }
  }
  addExPack('id', 'sf_id_ex_v3_t3_', [
    [11, 'sw', ["ME","PE","KE","BE","TE","MENY","SE","PA"]],
    [11, 'ew', ["AN","NG","IS","IK","AL","ANG","SIS","ISASI"]],
    [11, 'se', [["M","I"],["MENG","KAN"],["BE","AN"],["MEN","I"],["MENY","KAN"],["MENG","I"],["T","N"],["M","G"],["P","I"],["TER","AN"],["P","A"],["K","I"]]],
    [11, '2nd', ["E","A","I","O","R"]],
    [11, '3rd', ["N","R","M","T","L"]],
    [11, '2l', ["A","I","S","N","U"]],
    [11, '2e', [["E","K"],["E","S"],["A","I"],["A","S"],["A","N"]]],
    [11, 's2l', [["T","A"],["M","I"],["P","I"],["M","S"],["M","N"],["S","A"]]],
    [11, 'sec', [["M","N","K"],["P","N","G"],["M","N","G"],["M","N","L"],["K","N","T"],["P","N","T"],["M","N","S"],["K","N","S"],["P","N","K"],["M","N","D"],["M","I","R"],["K","N","L"],["M","I","S"],["P","N","D"]]],
    [11, 'seno', [["M","N","O"],["M","N","S"],["M","N","R"],["P","N","S"],["K","N","O"],["P","N","R"],["K","N","U"],["M","I","U"],["M","I","O"],["B","N","U"],["B","N","I"]]],
    [11, 'swno', [["M","O"],["M","U"],["M","R"],["P","U"],["P","O"],["K","U"]]],
    [11, 'ewno', [["N","O"],["N","U"],["N","I"],["I","U"],["I","O"],["A","U"]]],
    [11, 'mid', ["G","K","B","D","P","U"]],
    [11, 'sm', [["M","E"],["M","L"],["M","T"],["M","S"],["P","E"],["P","L"],["P","I"],["P","S"],["P","T"],["P","O"]]],
    [11, 'me', [["M","N"],["L","N"],["N","I"],["K","N"],["I","N"],["E","N"],["R","I"],["E","I"],["A","A"],["O","N"]]],
    [11, 'tri', [["M","L","N"],["M","T","N"],["P","G","N"],["M","S","N"],["M","K","N"],["M","G","N"],["M","N","N"]]],
    [12, 'sw', ["ME","PE","KE","BE","TE","TER","MENY","PA"]],
    [12, 'ew', ["AN","SI","IS","IK","NG","ISASI","AL","SIS"]],
    [12, 'se', [["MENG","KAN"],["M","I"],["BE","AN"],["MEM","KAN"],["MEN","I"],["P","I"],["MENY","KAN"],["MENG","I"]]],
    [12, '2nd', ["E","N","R","U"]],
    [12, '3rd', ["M","L","S","K","A"]],
    [12, '2l', ["A","I","S","N","E"]],
    [12, '2e', [["E","N"],["E","I"],["E","G"],["E","S"],["E","A"],["A","I"]]],
    [12, 's2l', [["M","S"],["M","I"],["P","I"],["P","S"],["M","N"]]],
    [12, 'sec', [["M","N","K"],["M","N","G"],["P","N","G"],["K","N","T"],["M","N","L"],["B","N","R"],["M","N","S"],["K","N","S"],["P","N","L"],["P","N","K"],["P","N","T"],["K","N","L"],["M","N","D"],["M","I","S"]]],
    [12, 'seno', [["M","N","O"],["M","N","S"],["M","N","R"],["P","N","O"],["P","N","S"],["K","N","O"],["K","N","U"],["K","N","I"],["P","N","R"],["B","N","U"],["M","I","O"],["B","N","I"]]],
    [12, 'swno', [["M","O"],["M","U"],["M","R"],["P","U"],["M","I"],["P","O"]]],
    [12, 'ewno', [["N","O"],["N","U"],["N","I"],["I","U"],["I","O"],["S","U"]]],
    [13, 'sw', ["ME","PE","KE","BE","TE","MENY","TER"]],
    [13, 'ew', ["AN","SI","IS","ISASI","IK","SIS","NGAN","AL"]],
    [13, 'se', [["MENG","KAN"],["MEM","KAN"],["M","I"],["ME","I"],["MEN","I"],["MENY","KAN"],["P","I"]]],
    [13, '2nd', ["E","A","I","N","O"]],
    [13, '3rd', ["N","R","T","M","S"]],
    [13, '2l', ["A","I","S","N","E"]],
    [13, '2e', [["E","N"],["E","I"]]],
    [13, 's2l', [["M","A"],["P","A"],["K","A"],["M","S"],["B","A"]]],
    [13, 'sec', [["M","N","K"],["M","N","G"],["P","N","G"],["K","N","T"],["M","N","L"],["P","N","S"],["K","N","S"],["P","N","T"],["M","N","S"],["M","I","S"],["M","N","D"],["P","N","K"],["P","N","L"],["M","I","R"]]],
    [13, 'seno', [["M","N","S"],["M","N","U"],["M","N","R"],["K","N","O"],["P","N","O"],["K","N","U"],["P","N","S"],["K","N","I"],["P","N","I"],["P","N","R"],["M","I","U"],["M","I","O"]]],
    [13, 'swno', [["M","O"],["M","U"],["M","R"],["M","I"],["P","U"],["K","U"]]],
    [13, 'ewno', [["N","O"],["N","U"],["N","I"],["I","U"],["S","U"],["I","O"]]],
    [13, 'mid', ["G","L","U","P","K","M","B","D"]],
    [13, 'sm', [["M","A"],["K","A"],["M","L"]]],
    [13, 'me', [["I","N"],["S","N"],["T","N"]]],
    [13, 'tri', [["M","G","N"]]],
    [14, 'sw', ["ME","MEN","KE","PE","MEM","MENG","PEN","BE","BER","PENG"]],
    [14, 'ew', ["AN","KAN","SI","ASI","IS","SASI","ISASI","ISME","ITAS","SIS"]],
    [14, 'se', [["ME","KAN"],["MEN","KAN"],["KE","AN"],["MEM","KAN"],["PE","AN"],["MENG","AN"],["MENG","KAN"],["M","I"],["PEN","AN"],["ME","I"],["PENG","AN"]]],
    [14, '2nd', ["E","I","A","O","R"]],
    [14, '3rd', ["N","R","M","T","S"]],
    [14, '2l', ["A","I","S"]],
    [14, '2e', [["E","N"],["E","I"]]],
    [14, 's2l', [["M","A"],["K","A"],["P","A"],["M","S"]]],
    [14, 'sec', [["M","N","K"],["M","N","R"],["M","N","G"],["K","N","T"],["M","N","T"],["M","N","S"],["K","N","R"],["M","N","L"],["P","N","R"],["P","N","S"],["P","N","G"],["M","I","S"],["K","N","S"],["M","I","R"]]],
    [14, 'seno', [["M","N","O"],["M","N","U"],["M","N","S"],["M","N","I"],["M","N","R"],["K","N","O"],["P","N","O"],["K","N","U"],["P","N","U"],["K","N","I"],["M","I","U"],["P","N","S"]]],
    [14, 'swno', [["M","U"],["M","O"],["M","R"],["P","U"],["K","U"],["M","I"]]],
    [14, 'ewno', [["N","O"],["N","U"],["N","I"],["I","U"],["S","U"],["I","O"]]],
    [15, 'sw', ["ME","MEN","PE","KE","MENG","MEM","PEN","PENG"]],
    [15, 'ew', ["AN","KAN","SI","ASI","ISME","SASI","ITAS"]],
    [15, 'se', [["M","N"],["ME","KAN"],["MEN","KAN"],["P","N"],["K","N"],["PE","AN"],["KE","AN"],["MENG","AN"],["PENG","AN"]]],
  ]);
  addExPack('en', 'sf_en_ex_v3_t3_', [
    [11, 'sw', ["SUB","INT","PER","INTER","UNDER","ANTI"]],
    [11, 'ew', ["ATE","ITY","IVE","IZE","ALLY","LESS"]],
    [11, 'se', [["C","S"],["S","S"],["P","E"],["S","E"],["P","Y"],["M","S"]]],
    [11, 'sec', [["P","S","R"],["P","E","R"],["C","S","R"],["C","E","R"]]],
    [11, 'seno', [["S","S","A"],["C","E","I"],["P","E","A"]]],
    [11, 'mid', ["O","E","R","I"]],
    [12, 'sw', ["INT","SUB","INTER","ANTI","TRA","PER"]],
    [12, 'ew', ["ATE","ITY","ALLY","IVE","IZE","IOUS"]],
    [12, 'se', [["S","S"],["C","S"],["P","E"],["S","E"],["P","Y"],["M","S"]]],
    [12, 'sec', [["P","S","R"],["P","E","R"],["C","S","R"],["S","S","T"]]],
    [12, 'seno', [["S","S","A"],["P","E","A"],["C","S","E"]]],
    [13, 'sw', ["INT","SUB","INTER","SUPER","ANTI","TRA"]],
    [13, 'ew', ["ITY","ALLY","ATE","IVE","IZE","SHIP"]],
    [13, 'se', [["C","S"],["S","S"],["P","E"],["P","Y"],["I","Y"],["S","E"]]],
    [13, 'sec', [["P","S","R"],["C","S","R"],["P","E","R"],["S","S","T"]]],
    [13, 'seno', [["S","S","A"],["C","S","E"]]],
    [13, 'mid', ["I","O","E","A"]],
    [14, 'sw', ["NON","PRE","OVER","INT","SUPER","PRO"]],
    [14, 'ew', ["NESS","TION","ING","ALLY","ITY","ICAL"]],
    [14, 'se', [["UN","LY"],["P","S"],["S","S"],["C","S"],["P","Y"],["S","Y"]]],
    [14, 'sec', [["P","S","R"],["C","S","R"],["S","S","T"],["S","Y","I"]]],
    [14, 'seno', [["S","S","A"]]],
  ]);

  // ── TTS Multi-Kunci (Pure Green Crossword Masks) & Kombo Lencana Ganda (+HAS / ✕NO) Pack (KBBI & EN verified) ──
  function addTtsPack(lang, prefix, groups) {
    for (var gi = 0; gi < groups.length; gi++) {
      var tier = groups[gi][0], masks = groups[gi][1];
      for (var mi = 0; mi < masks.length; mi++) {
        var mk = masks[mi], L = mk.length;
        add(prefix + 't' + tier + '_' + L + '_' + mk, tier, 'EXACT_LENGTH_TTS_MASK', L + (lang === 'en' ? 'L · ' : 'H · ') + mk, [mk], L, L, L, 0, lang);
      }
    }
  }
  function addDualModPack(lang, prefix, groups) {
    for (var gi = 0; gi < groups.length; gi++) {
      var tier = groups[gi][0], L = groups[gi][1], rows = groups[gi][2];
      for (var ri = 0; ri < rows.length; ri++) {
        var pr = rows[ri];
        add(prefix + 't' + tier + '_' + L + '_' + pr.join(''), tier, 'EXACT_LENGTH_SE_DUAL_MOD', L + (lang === 'en' ? 'L · ' : 'H · ') + pr[0] + '..' + pr[1] + ' +' + pr[2] + ' -' + pr[3], pr, L, L, L, 0, lang);
      }
    }
  }
  addTtsPack('id', 'sf_id_ex_tts_', [
    [1, ["_A_A","_A_I","_A_U","_E_A","_O_A","_U_A","_O_O","_U_I","_I_A","_A_E","_A_O","_U_U","_O_I","_I_I","_E_I","_E_E","_E_O","_E_U"]],
    [1, ["_A_AK","_A_AR","_A_AN","_A_AH","_A_AT","_E_AK","_A_AS","_O_OK","_A_UK","_E_AH","_E_EK","_A_AL","_E_AT","_U_UK","_A_UT","_A_IK","_U_UT","_E_AN","_E_ET","_E_UK","_E_AR","_A_IR","_E_OK","_U_AK"]],
    [2, ["_AN_A","_AN_I"]],
    [2, ["_A_A_A","_E_A_A","_A_A_G","_E_A_I","_A_A_I","_E_A_G","_A_U_A","_A_U_G","_O_O_G","_U_U_G","_E_U_U","_E_E_A","_E_E_G","_A_I_I","_A_U_U","_E_U_I"]],
    [3, ["K__A_AN","K__I__N","P__U__N","S__U__N","P__I__N","K__I_AN"]],
    [3, ["ME___A_I","K__A__AN","ME_A___I","P___A__N","KE_A__AN","K___N__N","K___A__N","B___N__N","ME___U_I","P___N__N","K___I__N"]],
    [3, ["KE___A_AN","PE___A_AN","KE_A___AN","KE_E___AN","PE_A___AN","MEN___A_I","ME_G____I","M___A___I","PE_E___AN","K___L___N","MEN_A___I","K___R___N","K___R__AN","K___L__AN","M___E___I","M___U___I","K___K___N","M___N___G","M___N__NG","K___N___G","K___N__NG","K___K__AN","ME__N__NG","P___U___N","S___N___G","ME_G___NG"]],
    [3, ["P___A___AN","PE__A___AN","PE_G____AN","M____A___N","P___E___AN","ME___A__AN","ME___A_KAN","PEN___A_AN","ME_A____AN","KE_E____AN","P___U___AN","K___N___AN","KE__N___AN","KE_A____AN","P____R___N","P____T___N","P____L___N","M____U___N","BER___A_AN","M____I___N","BER_A___AN","K___M___AN","ME_G____NG","K___R___AN","M___A__KAN","M____N___G","B___E___AN","B____N___G"]],
    [3, ["ME____A__AN","ME_G____KAN","MEN___A__AN","MEN___A_KAN","M___A___KAN","M___E___KAN","PE__A____AN","P____N___AN","PE__E____AN","PE___N___AN","PE____A__AN","KE__N____AN","M___N___KAN","KE__R____AN","KE____A__AN","M____R___AN","K____A___AN","P____M____N","P____M___AN","ME__E_____I","M____N____I","P____R___AN","BE__E____AN","BER_E____AN","BER_A____AN","ME___N____I","P____G___AN","K____G____N","K____G___AN","KE___G___AN","MEN__N____I","BER___A__AN","M____R____I"]],
    [3, ["MEN____A__AN","KE__R_____AN","M_____A____N","ME__E_____AN","ME__E____KAN","P____N____AN","ME__A_____AN","PE___N____AN","M____N____AN","M____N___KAN","PE__E_____AN","BE__E_____AN","PE_A_____AN","K_____A____N","KE____A___AN","PEN__N____AN","P_____G____N","M____R____AN","M____R___KAN","K_____E____N","P_____A____N","KE____E___AN","M_____G____N","KE__N_____AN","M_____R____N","M_____I____N","P____M____AN","P____R____AN"]],
    [3, ["ME__E_____KAN","M____N____KAN","ME___N_____AN","ME___N____KAN","ME_____A___AN","M____R____KAN","M_____G____AN","KE___A_____AN","M_____A____AN"]],
    [3, ["ME___R______AN","ME___R_____KAN","MEM__R_____KAN","M______E_____N","ME_____E____AN","M______A_____N"]],
  ]);
  // Additional KBBI-verified pure slot-fill patterns across varied lengths (5..12 letters, ZERO extra TANPA/WAJIB badges)
  addTtsPack('id', 'sf_id_ex_tts2_', [
    [1, ["K_R__","S_R__","B_L__","P_R__","A_A__","_A_I_","_U_U_","_E_E_","_I_A_","_O_O_","__R_K","__N_A","__L_K","__A_A","__T_K","K__A_","S__A_","B__A_","L__A_","T__A_","_A__K","_E__K","_O__K","_U__K","_I__K"]],
    [2, ["B_N___","M_N___","K_R___","P_N___","L_N___","_A__N_","_E__N_","_I__A_","_U__A_","_O__N_","__N__K","__R__A","__L__A","__A__N","__M__A","K__A__","B__A__","S__A__","M__A__","P__A__","_A_I__","_E_U__","_I_A__","_O_O__","_U_A__","___A_G","___U_G","___I_A","___O_G","___E_A"]],
    [3, ["M__A___","P__A___","S__A___","B__A___","K__A___","_E___E_","_U___A_","_I___A_","_A___I_","_O___A_","__N___G","__R___N","__L___N","__M___G","__T___N","B_R___A","M_N___A","P_N___A","A_A___A","T_R___A","P___A_A","M___A_A","B___A_A","A___A_A","S___A_A","_A_A_A_","_E_E_A_","_U_A_A_","_I_A_A_","_O_O_A_"]],
    [3, ["M__G____","P__G____","K__A____","B__A____","S__A____","_E____E_","_A____N_","_U____A_","_I____A_","_O____A_","__N__R__","__R__R__","__L__A__","__M__A__","__T__A__","M___A__K","B___A__N","T___A__N","S___A__N","M_N____K","B_R____K","T_R____K","P_N____K","K_L____N","_E__N_A_","_A__A_A_","_I__O_I_","_U__A_A_","_O__N_A_"]],
    [3, ["M___A____","P___A____","B___A____","T___A____","K___N____","_E_____I_","_A_____A_","_I_____I_","_O_____I_","_U_____A_","__N___A__","__R___A__","__M___A__","__L___A__","__A___A__","P___A___N","K___S___N","B___A___G","M___A___G","K__A____N","P__A____N","M__G____I","_E___N_A_","_A___A_A_","_I___O_I_","_U___A_A_","_O___O_I_"]],
    [3, ["P___A_____","B___E_____","M___E_____","K___N_____","_E______I_","_I______I_","_A______A_","_O______I_","P____B___N","K____A___N","M____N___I","T____N___G","P__G_____N","M__A_____N","K__E_____N","B__K_____N","__N__A___N","__R__N___G","__M__A___N","__L__A___N","_E__A___A_","_I__O___I_","_A__O___I_","_O__O___I_"]],
    [3, ["M____R_____","P____N_____","K____A_____","B____N_____","P____N____N","M____R____N","K____A____N","B____N____N","M__G______N","P__G______N","K__E______N","B__K______N","P______A__N","M______R__N","K______A__N","B______A__N","_E___R___A_","_R___O___I_","_I___O___I_","_A___O___I_"]],
    [3, ["M____N______","P____N______","B____N______","K____A______","M_____T____N","B_____A____N","K_____U____N","P_____N____N","K___R______N","M___E______N","P___E______N","B___E______N","M_______G__N","P_______A__N","K_______A__N","B_______A__N","_E____A___A_","_A____O___I_"]],
  ]);
  // Adjacent bigram/trigram locked-chunk visual slot patterns (5..12 letters, KBBI-verified, zero extra badges)
  addTtsPack('id', 'sf_id_ex_tts3_', [
    [1, ["KA___","BA___","SA___","KE___","PA___","_AR__","_AL__","_AN__","_ER__","_AM__","__LA_","__RA_","__KA_","__BA_","__DA_","___AK","___AN","___AH","___AR","___AT"]],
    [2, ["KA____","SE____","BA____","MA____","KE____","__NG__","__NT__","__ND__","__MB__","__MP__","____AN","____AK","____AH","____AT","____AR","_ANG__","_ENG__","_ANT__","_AND__","_ERA__"]],
    [3, ["SE_____","BE_____","KE_____","TE_____","KA_____","__RA___","__LA___","__LE___","__MB___","__MA___","____ANG","____KAN","____RAN","____TAN","____ING","BER____","MEN____","TER____","PEN____","MER____"]],
    [3, ["TER_____","PEN_____","MEM_____","MER_____","PER_____","___AN___","___EN___","___IN___","___GA___","___GE___","_____ANG","_____GAN","_____UNG","_____ASI","_____ONG","__NGA___","__NGE___","__NGK___","__NGG___","__LAN___"]],
    [3, ["PEN______","TER______","PER______","MEM______","PEM______","___ANG___","___GGA___","___OFO___","___ENG___","___GKA___","______ANG","______KAN","______ASI","______UNG","______ING","_ENY_____","_ERS_____","_EMB_____","_ERA_____","_ERK_____"]],
    [3, ["BER_______","PEN_______","PER_______","MEM_______","___ANG____","___GGA____","___GGE____","___PER____","_______ASI","_______ANG","_______GAN","_______RAN","__NGG_____","__NGA_____","__NGE_____","__NYE_____"]],
    [3, ["PEN________","BER________","MEM________","TER________","____NGK____","____ANG____","____ERA____","____ALI____","________ASI","________GAN","________AAN","________TAN"]],
    [3, ["MEN_________","BER_________","PEN_________","MEM_________","____ANG_____","____ERA_____","____NGG_____","____ENG_____","_________KAN","_________ASI","_________GAN","_________TAS"]],
  ]);
  // Mirrored / double-letter visual slot patterns (5..10 letters, KBBI-verified, zero extra badges)
  addTtsPack('id', 'sf_id_ex_mir_', [
    [1, ["K___K","A___A","K_K__","B_B__","T_T__","S_S__","_A_A_","_I_I_","__K_K","__T_T","__N_N","__I_I"]],
    [2, ["A____A","K____K","G____G","S____S","_A__A_","_E__E_","_O__O_","_U__U_","A__A__","B__B__","T__T__","K__K__","__N__N","__A__A","__K__K","__R__R"]],
    [3, ["A_____A","K_____K","G_____G","S_____S","_A___A_","_I___I_","_O___O_","_U___U_","A__A___","B__B___","N__N___","T__T___","___A__A","___I__I","___N__N","___G__G","A______A","T______T","G______G","M______M","_A____A_","_I____I_","_O____O_","_U____U_","M___M___","A___A___","K___K___","R___R___","___A___A","___G___G","___I___I","___K___K","A_______A","S_______S","I_______I","G_______G","_E_____E_","_O_____O_","_N_____N_","M___M____","K___K____","A___A____","P___P____","A________A","S________S","I________I","M________M","_E______E_","_O______O_","M____M____","P____P____","A____A____","S____S____"]],
  ]);
  // Exact-length + exact-syllable combos (27 KBBI-verified rules across 5..12 letters, 2..6 syllables)
  [
    [1,5,2],[1,5,3],
    [2,6,2],[2,6,3],[2,6,4],
    [3,7,2],[3,7,3],[3,7,4],
    [3,8,2],[3,8,3],[3,8,4],[3,8,5],
    [3,9,2],[3,9,3],[3,9,4],[3,9,5],
    [3,10,3],[3,10,4],[3,10,5],[3,10,6],
    [3,11,3],[3,11,4],[3,11,5],[3,11,6],
    [3,12,4],[3,12,5],[3,12,6]
  ].forEach(function(r) {
    add('sf_id_ex_syl_' + r[1] + '_' + r[2], r[0], 'EXACT_LENGTH_SYLLABLES', r[1] + 'H · ' + r[2] + ' SUKU', [], r[1], r[1], r[1], r[2], 'id');
  });
  // Dual-Mod (+WAJIB & TANPA sekaligus) dibatasi hanya untuk 6–10 huruf agar Mode Ekstrem 11+ maksimal 1 syarat tambahan.
  addDualModPack('id', 'sf_id_ex_dual_', [
    [2, 6, [["K","A","L","R"],["K","A","L","T"],["K","A","L","S"],["K","I","R","T"],["S","A","R","K"],["B","A","R","K"],["P","A","R","K"],["B","A","R","S"],["P","A","R","O"],["B","A","R","T"],["S","A","R","O"],["S","A","R","T"],["B","N","I","K"],["K","I","R","U"],["K","I","R","S"],["K","G","U","S"]]],
    [3, 7, [["B","A","R","O"],["B","A","R","I"],["B","A","R","U"],["P","A","R","U"],["B","I","R","O"],["K","N","I","O"],["P","A","R","S"],["P","A","R","K"],["B","I","R","K"],["K","N","R","S"],["S","N","I","U"],["B","I","R","T"],["K","N","I","S"],["B","N","R","S"],["S","N","I","O"],["P","N","I","U"],["B","N","R","K"],["S","N","I","K"],["T","A","R","U"],["P","N","I","O"],["B","N","R","O"],["P","N","I","S"]]],
    [3, 8, [["B","K","R","S"],["B","K","R","O"],["B","K","R","I"],["K","N","U","O"],["K","N","I","O"],["K","N","I","S"],["M","I","U","O"],["B","N","R","O"],["M","I","R","O"],["B","N","R","S"],["B","N","R","K"],["M","I","R","T"],["P","N","R","K"],["P","N","R","T"],["P","N","R","U"],["B","I","R","T"],["B","I","R","K"],["M","K","U","O"],["B","A","R","U"],["M","K","G","S"],["B","A","R","S"],["B","I","R","U"]]],
    [3, 9, [["P","N","R","O"],["P","N","R","S"],["P","N","R","K"],["K","N","U","O"],["K","N","I","O"],["K","N","R","O"],["B","G","R","S"],["M","I","G","K"],["B","G","R","K"],["M","I","G","T"],["B","G","R","O"],["M","I","G","O"],["M","N","K","S"],["B","N","R","K"],["M","N","K","O"],["B","N","R","S"],["M","N","K","T"],["B","N","R","T"]]],
    [3, 10, [["M","N","K","O"],["M","N","K","T"],["M","N","K","S"],["P","N","R","O"],["P","N","R","S"],["P","N","R","K"],["B","N","R","O"],["K","N","I","O"],["K","N","I","U"],["B","N","R","S"],["B","N","R","U"],["M","I","G","O"],["M","I","G","T"],["M","I","G","K"],["K","N","R","O"],["B","G","R","S"],["B","G","R","K"],["B","I","R","U"]]],
  ]);
  addTtsPack('en', 'sf_en_ex_tts_', [
    [3, ["UN____E_NESS","PRE_____A_ION","UN_____E_NESS"]],
  ]);

  // ── Expanded Multi-Letter CONTAINS Pack (+253 KBBI-verified ID 2/3/4-letter combos across T1/T2/T3/Ekstrem 11+) ──
  function addMultiContainsPack(tier, rType, minLen, rows) {
    for (var i = 0; i < rows.length; i++) {
      var ls = rows[i];
      var tok = ls.join(', ');
      add('sf_id_mc_t' + tier + '_' + ls.length + '_' + ls.join(''), tier, rType, tok, ls, minLen, 99, 0, 0, 'id');
    }
  }
  addMultiContainsPack(1, 'CONTAINS_BOTH', 3, [
    ["D","M"],["H","R"],["C","N"],["J","N"],["H","M"],["D","S"],["B","P"],["H","K"],["D","G"],["D","P"],["D","L"],["D","T"],
    ["M","Y"],["B","D"],["C","K"],["B","H"],["H","P"],["H","L"],["C","R"],["J","R"],["G","H"],["K","Y"],["R","Y"],["J","M"],
    ["J","K"],["C","M"],["N","W"],["C","P"],["P","Y"],["G","J"],["C","G"],["J","T"],["F","N"],["C","T"],["T","Y"],["F","S"]
  ]);
  addMultiContainsPack(1, 'CONTAINS_ALL_THREE', 3, [
    ["E","M","N"],["E","N","R"],["E","G","N"],["A","G","N"],["A","N","R"],["E","K","R"],["E","R","T"],["A","N","S"],["E","K","M"],
    ["A","K","M"],["A","K","T"],["A","G","M"],["K","M","U"],["M","R","U"],["B","R","U"],["K","T","U"],["S","T","U"],["B","T","U"]
  ]);
  addMultiContainsPack(2, 'CONTAINS_ALL_THREE', 5, [
    ["C","G","M"],["L","M","Y"],["P","U","Y"],["B","C","R"],["E","H","Y"],["F","N","S"],["R","T","Y"],["B","D","S"],["F","K","R"],["H","N","Y"],
    ["D","P","T"],["F","N","T"],["G","J","K"],["C","G","K"],["G","J","R"],["F","M","N"],["G","J","M"],["H","L","P"],["E","F","L"],["D","N","Y"],
    ["B","C","N"],["F","K","T"],["H","K","P"],["F","M","R"],["D","E","Y"],["C","K","P"],["B","H","S"],["E","M","W"],["K","T","Y"],["B","D","G"],
    ["H","P","S"],["F","K","S"],["C","G","R"],["C","K","T"],["D","G","S"],["B","M","Y"],["K","P","Y"],["B","H","L"],["E","J","S"],["H","S","T"],
    ["C","P","U"],["J","P","R"],["J","T","U"],["M","S","Y"],["T","U","Y"],["A","B","W"],["A","P","W"],["C","K","L"],["G","H","T"],["F","S","T"],
    ["C","G","U"],["A","F","G"],["G","J","U"],["H","L","S"],["B","D","T"],["C","M","P"]
  ]);
  addMultiContainsPack(2, 'CONTAINS_ALL_FOUR', 5, [
    ["G","K","M","N"],["K","M","N","R"],["K","N","R","T"],["G","M","N","R"],["G","K","N","R"],["G","N","P","R"],["G","L","M","N"],["K","N","R","S"],["G","N","R","T"],
    ["K","M","N","T"],["B","K","N","R"],["K","N","P","R"],["K","R","S","T"],["B","K","R","T"],["K","M","R","T"],["G","K","L","M"],["M","P","S","T"],["G","L","M","P"],
    ["G","M","P","S"],["L","M","P","S"],["G","M","S","T"],["L","P","S","T"],["G","P","S","T"],["G","L","P","S"],["B","L","S","T"],["B","P","S","T"]
  ]);
  addMultiContainsPack(3, 'CONTAINS_ALL_THREE', 7, [
    ["K","M","N"],["K","N","R"],["G","M","N"],["G","K","N"],["M","N","R"],["K","N","T"],["N","R","T"],["N","P","R"],["G","K","M"],["K","N","S"],["K","M","R"],
    ["G","N","P"],["N","R","S"],["K","N","P"],["M","N","P"],["K","R","T"],["M","N","S"],["K","M","T"],["G","K","R"],["K","M","S"],["G","M","R"],["K","P","R"],
    ["M","P","R"],["B","K","R"],["M","R","T"],["M","R","S"],["G","M","S"],["G","P","S"],["P","S","T"],["G","L","P"],["G","P","T"],["G","S","T"],["G","L","S"],
    ["L","S","T"],["L","P","S"],["B","S","T"],["G","L","T"],["B","G","P"],["L","P","T"],["B","L","T"],["B","P","T"],["B","L","S"],["B","L","Y"],["H","L","Y"]
  ]);
  addMultiContainsPack(3, 'CONTAINS_ALL_FOUR', 7, [
    ["F","N","S","T"],["K","M","S","Y"],["F","M","N","T"],["F","M","R","S"],["H","K","N","Y"],["B","G","K","P"],["K","M","P","Y"],["F","K","M","S"],["G","H","K","T"],
    ["F","G","N","S"],["D","K","N","Y"],["D","M","S","T"],["G","H","M","P"],["B","H","N","S"],["D","M","P","S"],["F","G","K","N"],["F","K","M","R"],["B","K","M","Y"],
    ["D","G","K","S"],["D","G","M","S"],["H","N","S","T"],["D","G","K","P"],["D","K","P","T"],["F","G","M","N"],["F","K","S","T"],["D","G","L","M"],["D","G","M","P"],
    ["H","K","L","R"],["B","D","K","M"],["B","G","S","T"],["H","L","N","S"],["B","G","L","P"],["B","H","K","T"],["G","H","K","L"],["M","R","T","Y"],["C","K","P","R"],
    ["H","K","M","Y"],["M","R","S","Y"],["J","K","N","S"],["D","H","K","M"],["F","K","M","T"],["G","H","M","T"],["K","R","S","Y"],["D","G","R","S"],["N","S","T","Y"],
    ["B","G","H","M"],["D","L","N","T"],["F","M","R","T"],["G","H","L","M"],["F","N","P","S"],["G","H","P","T"],["G","H","R","T"],["D","L","R","S"],["D","P","S","T"],
    ["F","L","N","S"],["D","G","H","N"],["D","G","P","S"],["H","L","P","R"],["H","L","N","T"],["B","G","P","T"],["D","G","R","T"],["B","H","L","N"],["P","R","T","Y"],
    ["L","N","R","Y"],["H","L","R","T"],["H","N","R","Y"],["B","N","P","Y"],["J","L","N","R"],["D","H","N","P"],["D","L","R","T"],["D","N","P","Y"],["D","L","P","R"],["D","H","P","R"]
  ]);

  // Anti-Dictionary Elite Tier 3 Rules (Indonesia — genuinely tough even with a KBBI dictionary in hand!)
  add('sf_id_t3_pal3', 3, 'PURE_PALINDROME', 'PALINDROM', [], 3, 99, 0, 0, 'all');
  add('sf_id_t3_pal4', 3, 'PURE_PALINDROME', 'PALINDROM 4+', [], 4, 99, 0, 0, 'all');
  add('sf_id_t3_uniq8', 3, 'UNIQUE_LETTERS', 'UNIK 8+', [], 8, 99, 0, 0, 'all');
  add('sf_id_t3_uniq9', 3, 'UNIQUE_LETTERS', 'UNIK 9+', [], 9, 99, 0, 0, 'all');
  add('sf_id_t3_uniq10', 3, 'UNIQUE_LETTERS', 'UNIK 10+', [], 10, 99, 0, 0, 'all');
  add('sf_id_t3_rep4', 3, 'REPEATED_LETTER_MIN', '4×+', [], 4, 99, 0, 4, 'all');
  add('sf_id_t3_rep5', 3, 'REPEATED_LETTER_MIN', '5×+', [], 5, 99, 0, 5, 'all');
  add('sf_id_t3_midkb', 3, 'MID_KEYBOARD_ROW', 'ASDFGHJKL', [], 4, 99, 0, 0, 'all');
  add('sf_id_t3_am6', 3, 'FIRST_HALF_ALPHABET', 'A–M (6+)', [], 6, 99, 0, 0, 'all');
  add('sf_id_t3_am7', 3, 'FIRST_HALF_ALPHABET', 'A–M (7+)', [], 7, 99, 0, 0, 'all');
  add('sf_id_t3_nz5', 3, 'SECOND_HALF_ALPHABET', 'N–Z (5+)', [], 5, 99, 0, 0, 'all');
  add('sf_id_t3_noAEI', 3, 'NO_THREE_LETTERS', 'NO A/E/I', ['A', 'E', 'I'], 5, 99, 0, 0, 'all');
  add('sf_id_t3_noAEO', 3, 'NO_THREE_LETTERS', 'NO A/E/O', ['A', 'E', 'O'], 6, 99, 0, 0, 'all');
  add('sf_id_t3_noAUE', 3, 'NO_THREE_LETTERS', 'NO A/U/E', ['A', 'U', 'E'], 5, 99, 0, 0, 'all');
  add('sf_id_t3_1vt7', 3, 'SINGLE_VOWEL_TYPE', '1 VOKAL (7+)', [], 7, 99, 0, 0, 'all');
  add('sf_id_t3_1vt8', 3, 'SINGLE_VOWEL_TYPE', '1 VOKAL (8+)', [], 8, 99, 0, 0, 'all');
  add('sf_id_t3_all5v', 3, 'ALL_FIVE_VOWELS', 'A I U E O', [], 5, 99, 0, 0, 'all');
  add('sf_id_t3_same7', 3, 'SAME_START_END', 'AWAL=AKHIR 7+', [], 7, 99, 0, 0, 'all');
  add('sf_id_t3_same8', 3, 'SAME_START_END', 'AWAL=AKHIR 8+', [], 8, 99, 0, 0, 'all');
  add('sf_id_t3_asc4', 3, 'ALPHA_ASCENDING', 'A→Z (4+)', [], 4, 99, 0, 0, 'all');
  add('sf_id_t3_7noA', 3, 'EXACT_LENGTH_NO_LETTER', '7H · NO A', ['A'], 7, 7, 7, 0, 'all');
  add('sf_id_t3_8noA', 3, 'EXACT_LENGTH_NO_LETTER', '8H · NO A', ['A'], 8, 8, 8, 0, 'all');
  add('sf_id_t3_8noE', 3, 'EXACT_LENGTH_NO_LETTER', '8H · NO E', ['E'], 8, 8, 8, 0, 'all');
  add('sf_id_t3_8noAE', 3, 'EXACT_LENGTH_NO_TWO', '8H · NO A/E', ['A', 'E'], 8, 8, 8, 0, 'all');
  add('sf_id_t3_7noAI', 3, 'EXACT_LENGTH_NO_TWO', '7H · NO A/I', ['A', 'I'], 7, 7, 7, 0, 'all');
  add('sf_id_t3_7dbl', 3, 'EXACT_LENGTH_DOUBLE', '7H · KEMBAR', [], 7, 7, 7, 0, 'all');
  add('sf_id_t3_8dbl', 3, 'EXACT_LENGTH_DOUBLE', '8H · KEMBAR', [], 8, 8, 8, 0, 'all');
  add('sf_id_t3_7_2v', 3, 'EXACT_LENGTH_VOWELS', '7H · 2V', [], 7, 7, 7, 2, 'all');
  add('sf_id_t3_8_2v', 3, 'EXACT_LENGTH_VOWELS', '8H · 2V', [], 8, 8, 8, 2, 'all');
  add('sf_id_t3_7uniq', 3, 'EXACT_LENGTH_UNIQUE', '7H · UNIK', [], 7, 7, 7, 0, 'all');
  add('sf_id_t3_8uniq', 3, 'EXACT_LENGTH_UNIQUE', '8H · UNIK', [], 8, 8, 8, 0, 'all');
  add('sf_id_t3_9uniq', 3, 'EXACT_LENGTH_UNIQUE', '9H · UNIK', [], 9, 9, 9, 0, 'all');
  add('sf_id_t3_7same', 3, 'EXACT_LENGTH_SAME_SE', '7H · A=Z', [], 7, 7, 7, 0, 'all');
  add('sf_id_t3_8same', 3, 'EXACT_LENGTH_SAME_SE', '8H · A=Z', [], 8, 8, 8, 0, 'all');
  add('sf_id_t3_7midK', 3, 'EXACT_LENGTH_MIDDLE', '7H · TENGAH K', ['K'], 7, 7, 7, 0, 'all');
  add('sf_id_t3_7midN', 3, 'EXACT_LENGTH_MIDDLE', '7H · TENGAH N', ['N'], 7, 7, 7, 0, 'all');
  add('sf_id_t3_7midR', 3, 'EXACT_LENGTH_MIDDLE', '7H · TENGAH R', ['R'], 7, 7, 7, 0, 'all');
  add('sf_id_t3_7midS', 3, 'EXACT_LENGTH_MIDDLE', '7H · TENGAH S', ['S'], 7, 7, 7, 0, 'all');
  add('sf_id_t3_7midT', 3, 'EXACT_LENGTH_MIDDLE', '7H · TENGAH T', ['T'], 7, 7, 7, 0, 'all');
  add('sf_id_t3_3E', 3, 'REPEATED_SPECIFIC_LETTER', '3+ E', ['E'], 7, 99, 0, 3, 'all');
  add('sf_id_t3_3I', 3, 'REPEATED_SPECIFIC_LETTER', '3+ I', ['I'], 7, 99, 0, 3, 'all');
  add('sf_id_t3_3N', 3, 'REPEATED_SPECIFIC_LETTER', '3+ N', ['N'], 7, 99, 0, 3, 'all');
  add('sf_id_t3_3K', 3, 'REPEATED_SPECIFIC_LETTER', '3+ K', ['K'], 7, 99, 0, 3, 'all');
  add('sf_id_t3_3R', 3, 'REPEATED_SPECIFIC_LETTER', '3+ R', ['R'], 7, 99, 0, 3, 'all');
  add('sf_id_t3_3S', 3, 'REPEATED_SPECIFIC_LETTER', '3+ S', ['S'], 7, 99, 0, 3, 'all');
  add('sf_id_t3_3T', 3, 'REPEATED_SPECIFIC_LETTER', '3+ T', ['T'], 7, 99, 0, 3, 'all');
  add('sf_id_t3_4cons', 3, 'CONSONANT_CLUSTER_4', '4 KONSONAN', [], 5, 99, 0, 0, 'all');
  add('sf_id_t3_3vow', 3, 'VOWEL_CLUSTER_3', '3 VOKAL', [], 4, 99, 0, 0, 'all');
  // Expanded Anti-Dictionary Tier 3 Pack (+76 verified >=40 KBBI word rules)
  add('sf_id_t3_lhand6', 3, 'LEFT_HAND_KB', 'KIRI KB (6+)', [], 6, 99, 0, 0, 'all');
  add('sf_id_t3_rhand5', 3, 'RIGHT_HAND_KB', 'KANAN KB (5+)', [], 5, 99, 0, 0, 'all');
  add('sf_id_t3_topkb6', 3, 'TOP_KEYBOARD_ROW', 'QWERTY 6+', [], 6, 99, 0, 0, 'all');
  add('sf_id_t3_midkb5', 3, 'MID_KEYBOARD_ROW', 'ASDF 5+', [], 5, 99, 0, 0, 'all');
  add('sf_id_t3_desc4', 3, 'ALPHA_DESCENDING', 'Z→A (4+)', [], 4, 99, 0, 0, 'all');
  add('sf_id_t3_onlyVA', 3, 'ONLY_ONE_SPECIFIC_VOWEL', 'VOKAL A', ["A"], 7, 99, 0, 0, 'all');
  add('sf_id_t3_onlyVI', 3, 'ONLY_ONE_SPECIFIC_VOWEL', 'VOKAL I', ["I"], 6, 99, 0, 0, 'all');
  add('sf_id_t3_onlyVE', 3, 'ONLY_ONE_SPECIFIC_VOWEL', 'VOKAL E', ["E"], 6, 99, 0, 0, 'all');
  add('sf_id_t3_onlyVO', 3, 'ONLY_ONE_SPECIFIC_VOWEL', 'VOKAL O', ["O"], 6, 99, 0, 0, 'all');
  add('sf_id_t3_onlyVU', 3, 'ONLY_ONE_SPECIFIC_VOWEL', 'VOKAL U', ["U"], 6, 99, 0, 0, 'all');
  add('sf_id_t3_min11', 3, 'MIN_LENGTH', '11+', [], 11, 99, 0, 0, 'id');
  add('sf_id_t3_ex16', 3, 'MIN_LENGTH', '12+', [], 12, 99, 0, 0, 'id');
  add('sf_id_t3_ex17', 3, 'MIN_LENGTH', '13+', [], 13, 99, 0, 0, 'id');
  add('sf_id_t3_ex18', 3, 'MIN_LENGTH', '14+', [], 14, 99, 0, 0, 'id');
  add('sf_id_t3_6eqvc', 3, 'EXACT_LENGTH_EQ_VC', '6H · V=K', [], 6, 6, 6, 0, 'all');
  add('sf_id_t3_8eqvc', 3, 'EXACT_LENGTH_EQ_VC', '8H · V=K', [], 8, 8, 8, 0, 'all');
  add('sf_id_t3_10eqvc', 3, 'EXACT_LENGTH_EQ_VC', '10H · V=K', [], 10, 10, 10, 0, 'all');
  add('sf_id_t3_9_2v', 3, 'EXACT_LENGTH_VOWELS', '9H · 2V', [], 9, 9, 9, 2, 'all');
  add('sf_id_t3_9_3v', 3, 'EXACT_LENGTH_VOWELS', '9H · 3V', [], 9, 9, 9, 3, 'all');
  add('sf_id_t3_10_3v', 3, 'EXACT_LENGTH_VOWELS', '10H · 3V', [], 10, 10, 10, 3, 'all');
  add('sf_id_t3_7noAE', 3, 'EXACT_LENGTH_NO_TWO', '7H · NO A/E', ["A","E"], 7, 7, 7, 0, 'all');
  add('sf_id_t3_7noAO', 3, 'EXACT_LENGTH_NO_TWO', '7H · NO A/O', ["A","O"], 7, 7, 7, 0, 'all');
  add('sf_id_t3_7noEI', 3, 'EXACT_LENGTH_NO_TWO', '7H · NO E/I', ["E","I"], 7, 7, 7, 0, 'all');
  add('sf_id_t3_7noNR', 3, 'EXACT_LENGTH_NO_TWO', '7H · NO N/R', ["N","R"], 7, 7, 7, 0, 'all');
  add('sf_id_t3_7noST', 3, 'EXACT_LENGTH_NO_TWO', '7H · NO S/T', ["S","T"], 7, 7, 7, 0, 'all');
  add('sf_id_t3_8noAI', 3, 'EXACT_LENGTH_NO_TWO', '8H · NO A/I', ["A","I"], 8, 8, 8, 0, 'all');
  add('sf_id_t3_8noEI', 3, 'EXACT_LENGTH_NO_TWO', '8H · NO E/I', ["E","I"], 8, 8, 8, 0, 'all');
  add('sf_id_t3_8noNS', 3, 'EXACT_LENGTH_NO_TWO', '8H · NO N/S', ["N","S"], 8, 8, 8, 0, 'all');
  add('sf_id_t3_8noRT', 3, 'EXACT_LENGTH_NO_TWO', '8H · NO R/T', ["R","T"], 8, 8, 8, 0, 'all');
  add('sf_id_t3_9noAE', 3, 'EXACT_LENGTH_NO_TWO', '9H · NO A/E', ["A","E"], 9, 9, 9, 0, 'all');
  add('sf_id_t3_9noAI', 3, 'EXACT_LENGTH_NO_TWO', '9H · NO A/I', ["A","I"], 9, 9, 9, 0, 'all');
  add('sf_id_t3_10uniq', 3, 'EXACT_LENGTH_UNIQUE', '10H · UNIK', [], 10, 10, 10, 0, 'all');
  add('sf_id_t3_9dbl', 3, 'EXACT_LENGTH_DOUBLE', '9H · KEMBAR', [], 9, 9, 9, 0, 'all');
  add('sf_id_t3_10dbl', 3, 'EXACT_LENGTH_DOUBLE', '10H · KEMBAR', [], 10, 10, 10, 0, 'all');
  add('sf_id_t3_6same', 3, 'EXACT_LENGTH_SAME_SE', '6H · A=Z', [], 6, 6, 6, 0, 'all');
  add('sf_id_t3_9same', 3, 'EXACT_LENGTH_SAME_SE', '9H · A=Z', [], 9, 9, 9, 0, 'all');
  add('sf_id_t3_10same', 3, 'EXACT_LENGTH_SAME_SE', '10H · A=Z', [], 10, 10, 10, 0, 'all');
  add('sf_id_t3_5midK', 3, 'EXACT_LENGTH_MIDDLE', '5H · TENGAH K', ["K"], 5, 5, 5, 0, 'all');
  add('sf_id_t3_5midM', 3, 'EXACT_LENGTH_MIDDLE', '5H · TENGAH M', ["M"], 5, 5, 5, 0, 'all');
  add('sf_id_t3_5midN', 3, 'EXACT_LENGTH_MIDDLE', '5H · TENGAH N', ["N"], 5, 5, 5, 0, 'all');
  add('sf_id_t3_5midR', 3, 'EXACT_LENGTH_MIDDLE', '5H · TENGAH R', ["R"], 5, 5, 5, 0, 'all');
  add('sf_id_t3_5midS', 3, 'EXACT_LENGTH_MIDDLE', '5H · TENGAH S', ["S"], 5, 5, 5, 0, 'all');
  add('sf_id_t3_5midT', 3, 'EXACT_LENGTH_MIDDLE', '5H · TENGAH T', ["T"], 5, 5, 5, 0, 'all');
  add('sf_id_t3_5midL', 3, 'EXACT_LENGTH_MIDDLE', '5H · TENGAH L', ["L"], 5, 5, 5, 0, 'all');
  add('sf_id_t3_7midB', 3, 'EXACT_LENGTH_MIDDLE', '7H · TENGAH B', ["B"], 7, 7, 7, 0, 'all');
  add('sf_id_t3_7midD', 3, 'EXACT_LENGTH_MIDDLE', '7H · TENGAH D', ["D"], 7, 7, 7, 0, 'all');
  add('sf_id_t3_7midG', 3, 'EXACT_LENGTH_MIDDLE', '7H · TENGAH G', ["G"], 7, 7, 7, 0, 'all');
  add('sf_id_t3_7midL', 3, 'EXACT_LENGTH_MIDDLE', '7H · TENGAH L', ["L"], 7, 7, 7, 0, 'all');
  add('sf_id_t3_7midM', 3, 'EXACT_LENGTH_MIDDLE', '7H · TENGAH M', ["M"], 7, 7, 7, 0, 'all');
  add('sf_id_t3_7midP', 3, 'EXACT_LENGTH_MIDDLE', '7H · TENGAH P', ["P"], 7, 7, 7, 0, 'all');
  add('sf_id_t3_9midA', 3, 'EXACT_LENGTH_MIDDLE', '9H · TENGAH A', ["A"], 9, 9, 9, 0, 'all');
  add('sf_id_t3_9midE', 3, 'EXACT_LENGTH_MIDDLE', '9H · TENGAH E', ["E"], 9, 9, 9, 0, 'all');
  add('sf_id_t3_9midI', 3, 'EXACT_LENGTH_MIDDLE', '9H · TENGAH I', ["I"], 9, 9, 9, 0, 'all');
  add('sf_id_t3_9midN', 3, 'EXACT_LENGTH_MIDDLE', '9H · TENGAH N', ["N"], 9, 9, 9, 0, 'all');
  add('sf_id_t3_9midR', 3, 'EXACT_LENGTH_MIDDLE', '9H · TENGAH R', ["R"], 9, 9, 9, 0, 'all');
  add('sf_id_t3_9midS', 3, 'EXACT_LENGTH_MIDDLE', '9H · TENGAH S', ["S"], 9, 9, 9, 0, 'all');
  add('sf_id_t3_9midT', 3, 'EXACT_LENGTH_MIDDLE', '9H · TENGAH T', ["T"], 9, 9, 9, 0, 'all');
  add('sf_id_t3_pos13', 3, 'POS_PAIR_SAME', 'KE-1 = KE-3', ["1","3"], 6, 99, 0, 0, 'all');
  add('sf_id_t3_pos14', 3, 'POS_PAIR_SAME', 'KE-1 = KE-4', ["1","4"], 6, 99, 0, 0, 'all');
  add('sf_id_t3_pos25', 3, 'POS_PAIR_SAME', 'KE-2 = KE-5', ["2","5"], 7, 99, 0, 0, 'all');
  add('sf_id_t3_pos2end', 3, 'POS_SECOND_EQ_END', 'KE-2 = AKHIR', [], 6, 99, 0, 0, 'all');
  add('sf_id_t3_altvc8', 3, 'ALTERNATING_VC', 'K-V (8+)', [], 8, 99, 0, 0, 'all');
  add('sf_id_t3_altvc9', 3, 'ALTERNATING_VC', 'K-V (9+)', [], 9, 99, 0, 0, 'all');
  add('sf_id_t3_4repTypes', 3, 'REPEATED_TYPES_MIN', '4 HURUF 2×+', [], 8, 99, 0, 4, 'all');
  add('sf_id_t3_3L', 3, 'REPEATED_SPECIFIC_LETTER', '3+ L', ["L"], 7, 99, 0, 3, 'all');
  add('sf_id_t3_3M', 3, 'REPEATED_SPECIFIC_LETTER', '3+ M', ["M"], 7, 99, 0, 3, 'all');
  add('sf_id_t3_3P', 3, 'REPEATED_SPECIFIC_LETTER', '3+ P', ["P"], 7, 99, 0, 3, 'all');
  add('sf_id_t3_3G', 3, 'REPEATED_SPECIFIC_LETTER', '3+ G', ["G"], 7, 99, 0, 3, 'all');
  add('sf_id_t3_3O', 3, 'REPEATED_SPECIFIC_LETTER', '3+ O', ["O"], 7, 99, 0, 3, 'all');
  add('sf_id_t3_3U', 3, 'REPEATED_SPECIFIC_LETTER', '3+ U', ["U"], 7, 99, 0, 3, 'all');
  add('sf_id_t3_4A', 3, 'REPEATED_SPECIFIC_LETTER', '4+ A', ["A"], 8, 99, 0, 4, 'all');
  add('sf_id_t3_4E', 3, 'REPEATED_SPECIFIC_LETTER', '4+ E', ["E"], 8, 99, 0, 4, 'all');
  add('sf_id_t3_4I', 3, 'REPEATED_SPECIFIC_LETTER', '4+ I', ["I"], 8, 99, 0, 4, 'all');
  add('sf_id_t3_4N', 3, 'REPEATED_SPECIFIC_LETTER', '4+ N', ["N"], 8, 99, 0, 4, 'all');
  add('sf_id_t3_no4AEIN', 3, 'NO_FOUR_LETTERS', 'NO A/E/I/N', ["A","E","I","N"], 5, 99, 0, 0, 'all');
  add('sf_id_t3_no4AIOR', 3, 'NO_FOUR_LETTERS', 'NO A/I/O/R', ["A","I","O","R"], 6, 99, 0, 0, 'all');
  add('sf_id_t3_no4AENT', 3, 'NO_FOUR_LETTERS', 'NO A/E/N/T', ["A","E","N","T"], 6, 99, 0, 0, 'all');
  // Rare Letter-Combination Tier 3 Pack (+57 verified 67..375 KBBI word rules)
  add('sf_id_t3_pairZK', 3, 'CONTAINS_BOTH', 'Z & K', ["Z","K"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairZM', 3, 'CONTAINS_BOTH', 'Z & M', ["Z","M"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairZT', 3, 'CONTAINS_BOTH', 'Z & T', ["Z","T"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairZB', 3, 'CONTAINS_BOTH', 'Z & B', ["Z","B"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairZL', 3, 'CONTAINS_BOTH', 'Z & L', ["Z","L"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairZP', 3, 'CONTAINS_BOTH', 'Z & P', ["Z","P"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairZD', 3, 'CONTAINS_BOTH', 'Z & D', ["Z","D"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairZG', 3, 'CONTAINS_BOTH', 'Z & G', ["Z","G"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairZH', 3, 'CONTAINS_BOTH', 'Z & H', ["Z","H"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairVB', 3, 'CONTAINS_BOTH', 'V & B', ["V","B"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairVG', 3, 'CONTAINS_BOTH', 'V & G', ["V","G"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairVD', 3, 'CONTAINS_BOTH', 'V & D', ["V","D"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairVH', 3, 'CONTAINS_BOTH', 'V & H', ["V","H"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairFW', 3, 'CONTAINS_BOTH', 'F & W', ["F","W"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairFY', 3, 'CONTAINS_BOTH', 'F & Y', ["F","Y"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairJW', 3, 'CONTAINS_BOTH', 'J & W', ["J","W"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairJY', 3, 'CONTAINS_BOTH', 'J & Y', ["J","Y"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairCW', 3, 'CONTAINS_BOTH', 'C & W', ["C","W"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairCY', 3, 'CONTAINS_BOTH', 'C & Y', ["C","Y"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_pairWY', 3, 'CONTAINS_BOTH', 'W & Y', ["W","Y"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triZAR', 3, 'CONTAINS_ALL_THREE', 'Z,A,R', ["Z","A","R"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triZIN', 3, 'CONTAINS_ALL_THREE', 'Z,I,N', ["Z","I","N"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triZAT', 3, 'CONTAINS_ALL_THREE', 'Z,A,T', ["Z","A","T"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triZAN', 3, 'CONTAINS_ALL_THREE', 'Z,A,N', ["Z","A","N"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triJMP', 3, 'CONTAINS_ALL_THREE', 'J,M,P', ["J","M","P"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triJDL', 3, 'CONTAINS_ALL_THREE', 'J,D,L', ["J","D","L"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triCPT', 3, 'CONTAINS_ALL_THREE', 'C,P,T', ["C","P","T"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triCDR', 3, 'CONTAINS_ALL_THREE', 'C,D,R', ["C","D","R"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triWKT', 3, 'CONTAINS_ALL_THREE', 'W,K,T', ["W","K","T"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triWBR', 3, 'CONTAINS_ALL_THREE', 'W,B,R', ["W","B","R"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triWSP', 3, 'CONTAINS_ALL_THREE', 'W,S,P', ["W","S","P"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triYBR', 3, 'CONTAINS_ALL_THREE', 'Y,B,R', ["Y","B","R"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triHDP', 3, 'CONTAINS_ALL_THREE', 'H,D,P', ["H","D","P"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triHCR', 3, 'CONTAINS_ALL_THREE', 'H,C,R', ["H","C","R"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_triBJK', 3, 'CONTAINS_ALL_THREE', 'B,J,K', ["B","J","K"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_qCMPR', 3, 'CONTAINS_ALL_FOUR', 'C,M,P,R', ["C","M","P","R"], 5, 99, 0, 0, 'all');
  add('sf_id_t3_qCNTK', 3, 'CONTAINS_ALL_FOUR', 'C,N,T,K', ["C","N","T","K"], 5, 99, 0, 0, 'all');
  add('sf_id_t3_qDLMP', 3, 'CONTAINS_ALL_FOUR', 'D,L,M,P', ["D","L","M","P"], 5, 99, 0, 0, 'all');
  add('sf_id_t3_qJLNG', 3, 'CONTAINS_ALL_FOUR', 'J,L,N,G', ["J","L","N","G"], 5, 99, 0, 0, 'all');
  add('sf_id_t3_qJMPN', 3, 'CONTAINS_ALL_FOUR', 'J,M,P,N', ["J","M","P","N"], 5, 99, 0, 0, 'all');
  add('sf_id_t3_qWNTR', 3, 'CONTAINS_ALL_FOUR', 'W,N,T,R', ["W","N","T","R"], 5, 99, 0, 0, 'all');
  add('sf_id_t3_qBCRT', 3, 'CONTAINS_ALL_FOUR', 'B,C,R,T', ["B","C","R","T"], 5, 99, 0, 0, 'all');
  add('sf_id_t3_qBHSR', 3, 'CONTAINS_ALL_FOUR', 'B,H,S,R', ["B","H","S","R"], 5, 99, 0, 0, 'all');
  add('sf_id_t3_qBJRN', 3, 'CONTAINS_ALL_FOUR', 'B,J,R,N', ["B","J","R","N"], 5, 99, 0, 0, 'all');
  add('sf_id_t3_qGHRS', 3, 'CONTAINS_ALL_FOUR', 'G,H,R,S', ["G","H","R","S"], 5, 99, 0, 0, 'all');
  add('sf_id_t3_qHPST', 3, 'CONTAINS_ALL_FOUR', 'H,P,S,T', ["H","P","S","T"], 5, 99, 0, 0, 'all');
  add('sf_id_t3_qWRNG', 3, 'CONTAINS_ALL_FOUR', 'W,R,N,G', ["W","R","N","G"], 5, 99, 0, 0, 'all');
  add('sf_id_t3_cZnoA', 3, 'CONTAINS_NO_LETTERS', 'Z · NO A', ["Z","A"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_cZnoAI', 3, 'CONTAINS_NO_LETTERS', 'Z · NO A/I', ["Z","A","I"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_cZnoAE', 3, 'CONTAINS_NO_LETTERS', 'Z · NO A/E', ["Z","A","E"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_cVnoAI', 3, 'CONTAINS_NO_LETTERS', 'V · NO A/I', ["V","A","I"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_cVnoAE', 3, 'CONTAINS_NO_LETTERS', 'V · NO A/E', ["V","A","E"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_cFnoAEI', 3, 'CONTAINS_NO_LETTERS', 'F · NO A/E/I', ["F","A","E","I"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_cJnoAEI', 3, 'CONTAINS_NO_LETTERS', 'J · NO A/E/I', ["J","A","E","I"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_cWnoAEI', 3, 'CONTAINS_NO_LETTERS', 'W · NO A/E/I', ["W","A","E","I"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_cCnoAEI', 3, 'CONTAINS_NO_LETTERS', 'C · NO A/E/I', ["C","A","E","I"], 4, 99, 0, 0, 'all');
  add('sf_id_t3_cYnoAEI', 3, 'CONTAINS_NO_LETTERS', 'Y · NO A/E/I', ["Y","A","E","I"], 4, 99, 0, 0, 'all');
  // Palindrome, Anadrom & Mirror-Symmetry Tier 3 Pack (+17 verified KBBI rules)
  add('sf_id_t3_pal5', 3, 'PURE_PALINDROME', 'PALINDROM 5+', [], 5, 99, 0, 0, 'all');
  add('sf_id_t3_subpal4', 3, 'SUB_PALINDROME', 'ADA PAL 4+', [], 6, 99, 0, 4, 'all');
  add('sf_id_t3_subpal5', 3, 'SUB_PALINDROME', 'ADA PAL 5+', [], 6, 99, 0, 5, 'all');
  add('sf_id_t3_anadrom4', 3, 'SEMORDNILAP', 'DIBALIK 4+', [], 4, 99, 0, 0, 'all');
  add('sf_id_t3_anadrom5', 3, 'SEMORDNILAP', 'DIBALIK 5+', [], 5, 99, 0, 0, 'all');
  add('sf_id_t3_anadrom6', 3, 'SEMORDNILAP', 'DIBALIK 6+', [], 6, 99, 0, 0, 'all');
  add('sf_id_t3_mir2_6', 3, 'MIRROR_EDGES', 'AB···BA (6+)', [], 6, 99, 0, 2, 'all');
  add('sf_id_t3_mir2_8', 3, 'MIRROR_EDGES', 'AB···BA (8+)', [], 8, 99, 0, 2, 'all');
  add('sf_id_t3_mir3_6', 3, 'MIRROR_EDGES', 'ABC···CBA', [], 6, 99, 0, 3, 'all');
  add('sf_id_t3_rep2_6', 3, 'REPEAT_EDGES', 'AB···AB (6+)', [], 6, 99, 0, 2, 'all');
  add('sf_id_t3_rep2_8', 3, 'REPEAT_EDGES', 'AB···AB (8+)', [], 8, 99, 0, 2, 'all');
  add('sf_id_t3_rep3_6', 3, 'REPEAT_EDGES', 'ABC···ABC', [], 6, 99, 0, 3, 'all');
  add('sf_id_t3_halves6', 3, 'HALVES_REPEAT', 'ULANG 2× (6+)', [], 6, 99, 0, 0, 'all');
  add('sf_id_t3_vpal4', 3, 'VOWEL_PALINDROME', 'VOKAL PAL 4+', [], 5, 99, 0, 4, 'all');
  add('sf_id_t3_vpal5', 3, 'VOWEL_PALINDROME', 'VOKAL PAL 5+', [], 6, 99, 0, 5, 'all');
  add('sf_id_t3_cpal4', 3, 'CONS_PALINDROME', 'KONS PAL 4+', [], 5, 99, 0, 4, 'all');
  add('sf_id_t3_cpal5', 3, 'CONS_PALINDROME', 'KONS PAL 5+', [], 6, 99, 0, 5, 'all');
  // New Mechanics (Keyboard Geometry, V-C Structure, Alphabet Relations) & Thin-Category Pack (+76 rules)
  add('sf_id_t1_2repTypes', 1, 'REPEATED_TYPES_MIN', '2 HURUF 2×+', [], 4, 99, 0, 2, 'all');
  add('sf_id_t1_3repTypes', 1, 'REPEATED_TYPES_MIN', '3 HURUF 2×+', [], 6, 99, 0, 3, 'all');
  add('sf_id_t1_vowRep', 1, 'REPEATED_VOWEL_ANY', 'VOKAL 2×+', [], 3, 99, 0, 0, 'all');
  add('sf_id_t1_consRep', 1, 'REPEATED_CONS_ANY', 'KONS 2×+', [], 3, 99, 0, 0, 'all');
  add('sf_id_t1_uniq4', 1, 'UNIQUE_LETTERS', 'UNIK (4+)', [], 4, 99, 0, 0, 'all');
  add('sf_id_t1_startCons', 1, 'STARTS_CONSONANT', 'AWAL KONS', [], 3, 99, 0, 0, 'all');
  add('sf_id_t1_min3c', 1, 'MIN_CONSONANTS', '3+ KONS', [], 4, 99, 0, 3, 'all');
  add('sf_id_t1_min7c', 1, 'MIN_CONSONANTS', '7+ KONS', [], 8, 99, 0, 7, 'all');
  add('sf_id_t1_consGtVow', 1, 'MORE_CONS_THAN_VOWELS', 'K > V', [], 3, 99, 0, 0, 'all');
  add('sf_id_t1_adj2c', 1, 'CONSONANT_CLUSTER_2', '2 KONS BERDEMPET', [], 3, 99, 0, 0, 'all');
  add('sf_id_t1_2distV', 1, 'DISTINCT_VOWELS', '2 VOKAL BEDA', [], 3, 99, 0, 2, 'all');
  add('sf_id_t1_min5v', 1, 'MIN_VOWELS', '5+ VOKAL', [], 6, 99, 0, 5, 'all');
  add('sf_id_t1_evenV', 1, 'EVEN_VOWELS', 'VOKAL GENAP', [], 3, 99, 0, 0, 'all');
  add('sf_id_t1_oddV', 1, 'ODD_VOWELS', 'VOKAL GANJIL', [], 3, 99, 0, 0, 'all');
  add('sf_id_t1_anyMN', 1, 'CONTAINS_ANY', 'M / N', ["M","N"], 3, 99, 0, 0, 'all');
  add('sf_id_t1_anyRS', 1, 'CONTAINS_ANY', 'R / S', ["R","S"], 3, 99, 0, 0, 'all');
  add('sf_id_t1_anyLT', 1, 'CONTAINS_ANY', 'L / T', ["L","T"], 3, 99, 0, 0, 'all');
  add('sf_id_t1_anyDG', 1, 'CONTAINS_ANY', 'D / G', ["D","G"], 3, 99, 0, 0, 'all');
  add('sf_id_t1_anyCH', 1, 'CONTAINS_ANY', 'C / H', ["C","H"], 3, 99, 0, 0, 'all');
  add('sf_id_t1_startLtEnd', 1, 'START_LT_END', 'AWAL < AKHIR', [], 3, 99, 0, 0, 'all');
  add('sf_id_t1_startGtEnd', 1, 'START_GT_END', 'AWAL > AKHIR', [], 3, 99, 0, 0, 'all');
  add('sf_id_t1_vowEven5', 2, 'VOWELS_EVEN_POS', 'VOKAL GENAP (5+)', [], 5, 99, 0, 2, 'all');
  add('sf_id_t1_vowOdd5', 2, 'VOWELS_ODD_POS', 'VOKAL GANJIL (5+)', [], 5, 99, 0, 2, 'all');
  add('sf_id_t2_noTopKb', 2, 'NO_TOP_KB_ROW', 'NO QWERTY (4+)', [], 4, 99, 0, 0, 'all');
  add('sf_id_t2_noMidKb', 2, 'NO_MID_KB_ROW', 'NO ASDF (4+)', [], 4, 99, 0, 0, 'all');
  add('sf_id_t2_noBotKb5', 2, 'NO_BOT_KB_ROW', 'NO ZXCV (5+)', [], 5, 99, 0, 0, 'all');
  add('sf_id_t2_altHand5', 2, 'ALT_HAND_KB', 'KIRI-KANAN (5+)', [], 5, 99, 0, 0, 'all');
  add('sf_id_t2_lhand4', 2, 'LEFT_HAND_KB', 'KIRI KB (4+)', [], 4, 99, 0, 0, 'all');
  add('sf_id_t2_rhand4', 2, 'RIGHT_HAND_KB', 'KANAN KB (4+)', [], 4, 99, 0, 0, 'all');
  add('sf_id_t2_adjEnds5', 2, 'START_ADJACENT_END', 'TEPI ABJAD (5+)', [], 5, 99, 0, 0, 'all');
  add('sf_id_t2_revPair5', 2, 'REVERSE_ALPHA_PAIR', 'ABJAD MUNDUR', [], 5, 99, 0, 0, 'all');
  add('sf_id_t2_2consecPair', 2, 'CONSEC_ALPHA_PAIRS_MIN', '2+ PASANG ABC', [], 4, 99, 0, 2, 'all');
  add('sf_id_t2_onlyKZ5', 2, 'ONLY_K_TO_Z', 'K–Z (5+)', [], 5, 99, 0, 0, 'all');
  add('sf_id_t2_vowAsc3', 2, 'VOWELS_ALPHA_ASC', 'VOKAL A→U (3+)', [], 5, 99, 0, 3, 'all');
  add('sf_id_t2_ex2c', 2, 'EXACT_CONSONANTS_MINL', '2 KONS (5+)', [], 5, 99, 0, 2, 'all');
  add('sf_id_t2_ex6c', 2, 'EXACT_CONSONANTS', '6 KONS', [], 7, 99, 0, 6, 'all');
  add('sf_id_t2_ex7c', 2, 'EXACT_CONSONANTS', '7 KONS', [], 8, 99, 0, 7, 'all');
  add('sf_id_t2_2cClust', 2, 'CONS_CLUSTERS_MIN', '2+ GUGUS KONS', [], 5, 99, 0, 2, 'all');
  add('sf_id_t2_uniqC5', 2, 'UNIQUE_CONSONANTS', 'KONS UNIK (5+)', [], 6, 99, 0, 5, 'all');
  add('sf_id_t2_start3c', 2, 'STARTS_THREE_CONSONANTS', 'AWAL 3 KONS', [], 4, 99, 0, 0, 'all');
  add('sf_id_t2_uniqV3', 2, 'UNIQUE_VOWELS', 'VOKAL UNIK (3+)', [], 5, 99, 0, 3, 'all');
  add('sf_id_t2_vowDesc3', 2, 'VOWELS_ALPHA_DESC', 'VOKAL U→A (3+)', [], 5, 99, 0, 3, 'all');
  add('sf_id_t2_firstMid5', 2, 'FIRST_EQ_MIDDLE', 'AWAL = TENGAH (5+)', [], 5, 99, 0, 0, 'all');
  add('sf_id_t2_lastMid5', 2, 'LAST_EQ_MIDDLE', 'TENGAH = AKHIR (5+)', [], 5, 99, 0, 0, 'all');
  add('sf_id_t2_2ndEq2ndLast5', 2, 'POS_2ND_EQ_2ND_LAST', 'KE-2 = KE-2 AKHIR', [], 5, 99, 0, 0, 'all');
  add('sf_id_t2_3rdEq3rdLast6', 2, 'POS_3RD_EQ_3RD_LAST', 'KE-3 = KE-3 AKHIR', [], 6, 99, 0, 0, 'all');
  add('sf_id_t3_ex8c', 3, 'EXACT_CONSONANTS', '8 KONS', [], 9, 99, 0, 8, 'all');
  add('sf_id_t3_ex9c', 3, 'EXACT_CONSONANTS', '9 KONS', [], 10, 99, 0, 9, 'all');
  add('sf_id_t3_ex10c', 3, 'EXACT_CONSONANTS', '10 KONS', [], 11, 99, 0, 10, 'all');
  add('sf_id_t3_min11c', 3, 'MIN_CONSONANTS', '11+ KONS', [], 12, 99, 0, 11, 'all');
  add('sf_id_t3_3cClust', 3, 'CONS_CLUSTERS_MIN', '3+ GUGUS KONS', [], 7, 99, 0, 3, 'all');
  add('sf_id_t3_uniqC6', 3, 'UNIQUE_CONSONANTS', 'KONS UNIK (6+)', [], 7, 99, 0, 6, 'all');
  add('sf_id_t3_uniqC7', 3, 'UNIQUE_CONSONANTS', 'KONS UNIK (7+)', [], 8, 99, 0, 7, 'all');
  add('sf_id_t3_consAsc4', 3, 'CONS_ALPHA_ASC', 'KONS A→Z (4+)', [], 5, 99, 0, 4, 'all');
  add('sf_id_t3_consDesc4', 3, 'CONS_ALPHA_DESC', 'KONS Z→A (4+)', [], 5, 99, 0, 4, 'all');
  add('sf_id_t3_noTopKb6', 3, 'NO_TOP_KB_ROW', 'NO QWERTY (6+)', [], 6, 99, 0, 0, 'all');
  add('sf_id_t3_noMidKb6', 3, 'NO_MID_KB_ROW', 'NO ASDF (6+)', [], 6, 99, 0, 0, 'all');
  add('sf_id_t3_noBotKb10', 3, 'NO_BOT_KB_ROW', 'NO ZXCV (10+)', [], 10, 99, 0, 0, 'all');
  add('sf_id_t3_altHand7', 3, 'ALT_HAND_KB', 'KIRI-KANAN (7+)', [], 7, 99, 0, 0, 'all');
  add('sf_id_t3_altHand8', 3, 'ALT_HAND_KB', 'KIRI-KANAN (8+)', [], 8, 99, 0, 0, 'all');
  add('sf_id_t3_lhand7', 3, 'LEFT_HAND_KB', 'KIRI KB (7+)', [], 7, 99, 0, 0, 'all');
  add('sf_id_t3_rhand6', 3, 'RIGHT_HAND_KB', 'KANAN KB (6+)', [], 6, 99, 0, 0, 'all');
  add('sf_id_t3_3consecAlpha', 3, 'CONSEC_ALPHA_3', '3 ABJAD URUT', [], 4, 99, 0, 0, 'all');
  add('sf_id_t3_onlyAJ5', 3, 'ONLY_A_TO_J', 'A–J (5+)', [], 5, 99, 0, 0, 'all');
  add('sf_id_t3_onlyKZ7', 3, 'ONLY_K_TO_Z', 'K–Z (7+)', [], 7, 99, 0, 0, 'all');
  add('sf_id_t3_adjEnds7', 3, 'START_ADJACENT_END', 'TEPI ABJAD (7+)', [], 7, 99, 0, 0, 'all');
  add('sf_id_t3_vowEven7', 3, 'VOWELS_EVEN_POS', 'VOKAL GENAP (7+)', [], 7, 99, 0, 3, 'all');
  add('sf_id_t3_vowOdd7', 3, 'VOWELS_ODD_POS', 'VOKAL GANJIL (7+)', [], 7, 99, 0, 3, 'all');
  add('sf_id_t3_uniqV4', 3, 'UNIQUE_VOWELS', 'VOKAL UNIK (4+)', [], 6, 99, 0, 4, 'all');
  add('sf_id_t3_vowAsc4', 3, 'VOWELS_ALPHA_ASC', 'VOKAL A→U (4+)', [], 6, 99, 0, 4, 'all');
  add('sf_id_t3_vowDesc4', 3, 'VOWELS_ALPHA_DESC', 'VOKAL U→A (4+)', [], 6, 99, 0, 4, 'all');
  add('sf_id_t3_firstMid7', 3, 'FIRST_EQ_MIDDLE', 'AWAL = TENGAH (7+)', [], 7, 99, 0, 0, 'all');
  add('sf_id_t3_lastMid7', 3, 'LAST_EQ_MIDDLE', 'TENGAH = AKHIR (7+)', [], 7, 99, 0, 0, 'all');
  add('sf_id_t3_2ndEq2ndLast8', 3, 'POS_2ND_EQ_2ND_LAST', 'KE-2 = KE-2 (8+)', [], 8, 99, 0, 0, 'all');
  add('sf_id_t3_no5AEIRS', 3, 'NO_FIVE_LETTERS', 'NO A/E/I/R/S', ["A","E","I","R","S"], 5, 99, 0, 0, 'all');
  add('sf_id_t3_no5AENRT', 3, 'NO_FIVE_LETTERS', 'NO A/E/N/R/T', ["A","E","N","R","T"], 5, 99, 0, 0, 'all');

  // ── 17. CURATED KBBI PATTERNS + VISUAL LETTER SHAPES (18 rules: 5 T1, 7 T2, 6 T3) ──
  add('sf_id_t1_end2v4', 1, 'ENDS_TWO_VOWELS', 'AKHIR 2V (4+)', [], 4, 99, 0, 0, 'all');
  add('sf_id_t1_abab4', 2, 'CONTAINS_XYXY_DIFF', 'AB·AB (4+)', [], 4, 99, 0, 0, 'all');
  add('sf_id_t1_behead5', 2, 'BEHEADABLE', 'BUANG 1 (5+)', [], 5, 99, 0, 0, 'all');
  add('sf_id_t1_v2_ai', 1, 'ONLY_TWO_SPECIFIC_VOWELS', 'VOKAL A&I', ['A', 'I'], 5, 99, 0, 0, 'all');
  add('sf_id_t1_v2_au', 1, 'ONLY_TWO_SPECIFIC_VOWELS', 'VOKAL A&U', ['A', 'U'], 5, 99, 0, 0, 'all');

  add('sf_id_t2_vis_straight5', 2, 'VISUAL_STRAIGHT_ONLY', 'HANYA A E F H I K L M N T V W X Y Z', [], 5, 99, 0, 0, 'all');
  add('sf_id_t2_vis_nohole5', 2, 'VISUAL_NO_HOLE', 'JANGAN A B D O P Q R', [], 5, 99, 0, 0, 'all');
  add('sf_id_t2_kvvk4', 2, 'VOWEL_SANDWICH', 'K·V·V·K', [], 4, 99, 0, 0, 'all');
  add('sf_id_t2_midalpha5', 2, 'MID_ALPHABET_ONLY', 'G–T (5+)', [], 5, 99, 0, 0, 'all');
  add('sf_id_t2_max3u5', 2, 'MAX_DISTINCT_LETTERS', 'MAKS 3 UNIK', [], 5, 99, 0, 3, 'all');
  add('sf_id_t2_1constype4', 2, 'ONLY_ONE_CONS_TYPE', '1 KONSONAN', [], 4, 99, 0, 0, 'all');
  add('sf_id_t2_vratio60', 2, 'VOWEL_RATIO_MIN', '60%+ VOKAL', [], 5, 99, 0, 60, 'all');

  add('sf_id_t3_vis_mirror4', 3, 'VISUAL_SYMMETRIC_VERT', 'HANYA A H I M O T U V W X Y', [], 4, 99, 0, 0, 'all');
  add('sf_id_t3_vis_curved4', 3, 'VISUAL_CURVED_ONLY', 'HANYA B C D G J O P Q R S U', [], 4, 99, 0, 0, 'all');
  add('sf_id_t3_vkkv4', 3, 'CONS_SANDWICH', 'V·K·K·V', [], 4, 99, 0, 0, 'all');
  add('sf_id_t3_2ng', 3, 'TWO_NG', '2× NG', [], 4, 99, 0, 0, 'all');
  add('sf_id_t3_nosingle4', 3, 'NO_SINGLETON_LETTERS', 'MIN 2× SEMUA', [], 4, 99, 0, 0, 'all');
  add('sf_id_t3_2rare', 3, 'TWO_DISTINCT_RARE', '2 LANGKA BEDA', [], 4, 99, 0, 0, 'all');
  // Expanded Contains & Letter-Combo Pack (KBBI-calibrated across T1/T2/T3)
  add('sf_id_cx_SI', 1, 'CONTAINS', 'SI', ["SI"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_LA', 1, 'CONTAINS', 'LA', ["LA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_MEN', 1, 'CONTAINS', 'MEN', ["MEN"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_MA', 1, 'CONTAINS', 'MA', ["MA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_GA', 1, 'CONTAINS', 'GA', ["GA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_TI', 1, 'CONTAINS', 'TI', ["TI"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_ENG', 1, 'CONTAINS', 'ENG', ["ENG"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_BA', 1, 'CONTAINS', 'BA', ["BA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_PA', 1, 'CONTAINS', 'PA', ["PA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_NA', 1, 'CONTAINS', 'NA', ["NA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_DA', 1, 'CONTAINS', 'DA', ["DA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_PEN', 1, 'CONTAINS', 'PEN', ["PEN"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_NI', 1, 'CONTAINS', 'NI', ["NI"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_DI', 1, 'CONTAINS', 'DI', ["DI"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_NGA', 1, 'CONTAINS', 'NGA', ["NGA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_MI', 1, 'CONTAINS', 'MI', ["MI"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_HA', 1, 'CONTAINS', 'HA', ["HA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_KU', 1, 'CONTAINS', 'KU', ["KU"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_TU', 1, 'CONTAINS', 'TU', ["TU"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_BU', 1, 'CONTAINS', 'BU', ["BU"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_TAN', 2, 'CONTAINS', 'TAN', ["TAN"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_LAN', 2, 'CONTAINS', 'LAN', ["LAN"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_KI', 2, 'CONTAINS', 'KI', ["KI"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_MEM', 2, 'CONTAINS', 'MEM', ["MEM"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_PU', 2, 'CONTAINS', 'PU', ["PU"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_DU', 2, 'CONTAINS', 'DU', ["DU"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_ONG', 2, 'CONTAINS', 'ONG', ["ONG"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_SAN', 2, 'CONTAINS', 'SAN', ["SAN"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_NTA', 2, 'CONTAINS', 'NTA', ["NTA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_MBA', 2, 'CONTAINS', 'MBA', ["MBA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_NDA', 2, 'CONTAINS', 'NDA', ["NDA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_NGE', 2, 'CONTAINS', 'NGE', ["NGE"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_BAN', 2, 'CONTAINS', 'BAN', ["BAN"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_NTI', 2, 'CONTAINS', 'NTI', ["NTI"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_PEM', 2, 'CONTAINS', 'PEM', ["PEM"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_NU', 2, 'CONTAINS', 'NU', ["NU"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_HAN', 2, 'CONTAINS', 'HAN', ["HAN"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_NGI', 2, 'CONTAINS', 'NGI', ["NGI"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_KAR', 2, 'CONTAINS', 'KAR', ["KAR"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_NAN', 2, 'CONTAINS', 'NAN', ["NAN"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_JU', 2, 'CONTAINS', 'JU', ["JU"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_TRA', 2, 'CONTAINS', 'TRA', ["TRA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_KON', 2, 'CONTAINS', 'KON', ["KON"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_MPA', 2, 'CONTAINS', 'MPA', ["MPA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_MEL', 2, 'CONTAINS', 'MEL', ["MEL"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_KAL', 2, 'CONTAINS', 'KAL', ["KAL"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_TRI', 2, 'CONTAINS', 'TRI', ["TRI"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_KEL', 2, 'CONTAINS', 'KEL', ["KEL"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_DAN', 2, 'CONTAINS', 'DAN', ["DAN"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_LOG', 2, 'CONTAINS', 'LOG', ["LOG"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_NGU', 2, 'CONTAINS', 'NGU', ["NGU"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_MBU', 2, 'CONTAINS', 'MBU', ["MBU"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_PAR', 2, 'CONTAINS', 'PAR', ["PAR"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_TRO', 2, 'CONTAINS', 'TRO', ["TRO"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_CU', 2, 'CONTAINS', 'CU', ["CU"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_HU', 2, 'CONTAINS', 'HU', ["HU"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_PEL', 2, 'CONTAINS', 'PEL', ["PEL"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_RKA', 2, 'CONTAINS', 'RKA', ["RKA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_GRA', 2, 'CONTAINS', 'GRA', ["GRA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_LANG', 2, 'CONTAINS', 'LANG', ["LANG"], 5, 99, 0, 0, 'id');
  add('sf_id_cx_MBI', 3, 'CONTAINS', 'MBI', ["MBI"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_RSA', 3, 'CONTAINS', 'RSA', ["RSA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_NTO', 3, 'CONTAINS', 'NTO', ["NTO"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_BIO', 3, 'CONTAINS', 'BIO', ["BIO"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_KRI', 3, 'CONTAINS', 'KRI', ["KRI"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_MPI', 3, 'CONTAINS', 'MPI', ["MPI"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_SKA', 3, 'CONTAINS', 'SKA', ["SKA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_DAL', 3, 'CONTAINS', 'DAL', ["DAL"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_HAR', 3, 'CONTAINS', 'HAR', ["HAR"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_LKA', 3, 'CONTAINS', 'LKA', ["LKA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_GANG', 3, 'CONTAINS', 'GANG', ["GANG"], 5, 99, 0, 0, 'id');
  add('sf_id_cx_FIK', 3, 'CONTAINS', 'FIK', ["FIK"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_BUNG', 3, 'CONTAINS', 'BUNG', ["BUNG"], 5, 99, 0, 0, 'id');
  add('sf_id_cx_MPO', 3, 'CONTAINS', 'MPO', ["MPO"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_WAR', 3, 'CONTAINS', 'WAR', ["WAR"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_DRO', 3, 'CONTAINS', 'DRO', ["DRO"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_MANG', 3, 'CONTAINS', 'MANG', ["MANG"], 5, 99, 0, 0, 'id');
  add('sf_id_cx_SANG', 3, 'CONTAINS', 'SANG', ["SANG"], 5, 99, 0, 0, 'id');
  add('sf_id_cx_ISO', 3, 'CONTAINS', 'ISO', ["ISO"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_RPA', 3, 'CONTAINS', 'RPA', ["RPA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_JANG', 3, 'CONTAINS', 'JANG', ["JANG"], 5, 99, 0, 0, 'id');
  add('sf_id_cx_NAR', 3, 'CONTAINS', 'NAR', ["NAR"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_TUNG', 3, 'CONTAINS', 'TUNG', ["TUNG"], 5, 99, 0, 0, 'id');
  add('sf_id_cx_FOR', 3, 'CONTAINS', 'FOR', ["FOR"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_POS', 3, 'CONTAINS', 'POS', ["POS"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_NANG', 3, 'CONTAINS', 'NANG', ["NANG"], 5, 99, 0, 0, 'id');
  add('sf_id_cx_KRA', 3, 'CONTAINS', 'KRA', ["KRA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_VER', 3, 'CONTAINS', 'VER', ["VER"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_YANG', 3, 'CONTAINS', 'YANG', ["YANG"], 5, 99, 0, 0, 'id');
  add('sf_id_cx_BRA', 3, 'CONTAINS', 'BRA', ["BRA"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_HAL', 3, 'CONTAINS', 'HAL', ["HAL"], 4, 99, 0, 0, 'id');
  add('sf_id_cx_RUNG', 3, 'CONTAINS', 'RUNG', ["RUNG"], 5, 99, 0, 0, 'id');
  add('sf_id_cx_KANG', 3, 'CONTAINS', 'KANG', ["KANG"], 5, 99, 0, 0, 'id');
  add('sf_id_cx_LUNG', 3, 'CONTAINS', 'LUNG', ["LUNG"], 5, 99, 0, 0, 'id');
  add('sf_id_cx_WAL', 3, 'CONTAINS', 'WAL', ["WAL"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_AN', 1, 'CONTAINS_BOTH', 'A & N', ["A","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_EN', 1, 'CONTAINS_BOTH', 'E & N', ["E","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_AR', 1, 'CONTAINS_BOTH', 'A & R', ["A","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_ER', 1, 'CONTAINS_BOTH', 'E & R', ["E","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_AK', 1, 'CONTAINS_BOTH', 'A & K', ["A","K"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_AT', 1, 'CONTAINS_BOTH', 'A & T', ["A","T"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_AM', 1, 'CONTAINS_BOTH', 'A & M', ["A","M"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_IN', 1, 'CONTAINS_BOTH', 'I & N', ["I","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_AS', 1, 'CONTAINS_BOTH', 'A & S', ["A","S"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_IR', 1, 'CONTAINS_BOTH', 'I & R', ["I","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_IS', 1, 'CONTAINS_BOTH', 'I & S', ["I","S"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_ES', 1, 'CONTAINS_BOTH', 'E & S', ["E","S"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_IT', 1, 'CONTAINS_BOTH', 'I & T', ["I","T"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_TN', 1, 'CONTAINS_BOTH', 'T & N', ["T","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_KR', 1, 'CONTAINS_BOTH', 'K & R', ["K","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_UN', 1, 'CONTAINS_BOTH', 'U & N', ["U","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_ON', 1, 'CONTAINS_BOTH', 'O & N', ["O","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_LN', 1, 'CONTAINS_BOTH', 'L & N', ["L","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_OR', 1, 'CONTAINS_BOTH', 'O & R', ["O","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_KS', 1, 'CONTAINS_BOTH', 'K & S', ["K","S"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_UR', 1, 'CONTAINS_BOTH', 'U & R', ["U","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_UK', 1, 'CONTAINS_BOTH', 'U & K', ["U","K"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_BN', 1, 'CONTAINS_BOTH', 'B & N', ["B","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_US', 1, 'CONTAINS_BOTH', 'U & S', ["U","S"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_PS', 1, 'CONTAINS_BOTH', 'P & S', ["P","S"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_KAN', 2, 'CONTAINS_ALL_THREE', 'K, A, N', ["K","A","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_KEN', 2, 'CONTAINS_ALL_THREE', 'K, E, N', ["K","E","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_TAN', 2, 'CONTAINS_ALL_THREE', 'T, A, N', ["T","A","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_TRA', 2, 'CONTAINS_ALL_THREE', 'T, R, A', ["T","R","A"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_TEN', 2, 'CONTAINS_ALL_THREE', 'T, E, N', ["T","E","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_KRA', 2, 'CONTAINS_ALL_THREE', 'K, R, A', ["K","R","A"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_PAN', 2, 'CONTAINS_ALL_THREE', 'P, A, N', ["P","A","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_LAN', 2, 'CONTAINS_ALL_THREE', 'L, A, N', ["L","A","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_SAR', 2, 'CONTAINS_ALL_THREE', 'S, A, R', ["S","A","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_PEN', 2, 'CONTAINS_ALL_THREE', 'P, E, N', ["P","E","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_SEN', 2, 'CONTAINS_ALL_THREE', 'S, E, N', ["S","E","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_MAR', 2, 'CONTAINS_ALL_THREE', 'M, A, R', ["M","A","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_TIR', 2, 'CONTAINS_ALL_THREE', 'T, I, R', ["T","I","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_SIR', 2, 'CONTAINS_ALL_THREE', 'S, I, R', ["S","I","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_STA', 2, 'CONTAINS_ALL_THREE', 'S, T, A', ["S","T","A"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_PRA', 2, 'CONTAINS_ALL_THREE', 'P, R, A', ["P","R","A"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_KIR', 2, 'CONTAINS_ALL_THREE', 'K, I, R', ["K","I","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_BAR', 2, 'CONTAINS_ALL_THREE', 'B, A, R', ["B","A","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_GAR', 2, 'CONTAINS_ALL_THREE', 'G, A, R', ["G","A","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_GRA', 2, 'CONTAINS_ALL_THREE', 'G, R, A', ["G","R","A"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_BEN', 2, 'CONTAINS_ALL_THREE', 'B, E, N', ["B","E","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_TOR', 2, 'CONTAINS_ALL_THREE', 'T, O, R', ["T","O","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_PIR', 2, 'CONTAINS_ALL_THREE', 'P, I, R', ["P","I","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_KOR', 2, 'CONTAINS_ALL_THREE', 'K, O, R', ["K","O","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_SOR', 2, 'CONTAINS_ALL_THREE', 'S, O, R', ["S","O","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_MNT', 2, 'CONTAINS_ALL_THREE', 'M, N, T', ["M","N","T"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_KRS', 2, 'CONTAINS_ALL_THREE', 'K, R, S', ["K","R","S"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_BG', 2, 'CONTAINS_BOTH', 'B & G', ["B","G"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_HN', 2, 'CONTAINS_BOTH', 'H & N', ["H","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_DAR', 2, 'CONTAINS_ALL_THREE', 'D, A, R', ["D","A","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_TUR', 2, 'CONTAINS_ALL_THREE', 'T, U, R', ["T","U","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_PRT', 2, 'CONTAINS_ALL_THREE', 'P, R, T', ["P","R","T"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_BLA', 2, 'CONTAINS_ALL_THREE', 'B, L, A', ["B","L","A"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_NPT', 2, 'CONTAINS_ALL_THREE', 'N, P, T', ["N","P","T"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_KUR', 2, 'CONTAINS_ALL_THREE', 'K, U, R', ["K","U","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cb4_DKRS', 3, 'CONTAINS_ALL_FOUR', 'D, K, R, S', ["D","K","R","S"], 5, 99, 0, 0, 'id');
  add('sf_id_cbno_V_OU', 3, 'CONTAINS_NO_LETTERS', 'V · NO O/U', ["V","O","U"], 4, 99, 0, 0, 'id');
  add('sf_id_cb4_BMNT', 3, 'CONTAINS_ALL_FOUR', 'B, M, N, T', ["B","M","N","T"], 5, 99, 0, 0, 'id');
  add('sf_id_cb2_JS', 3, 'CONTAINS_BOTH', 'J & S', ["J","S"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_WM', 3, 'CONTAINS_BOTH', 'W & M', ["W","M"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_CNT', 3, 'CONTAINS_ALL_THREE', 'C, N, T', ["C","N","T"], 4, 99, 0, 0, 'id');
  add('sf_id_cb3_JLN', 3, 'CONTAINS_ALL_THREE', 'J, L, N', ["J","L","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cbno_Y_AI', 3, 'CONTAINS_NO_LETTERS', 'Y · NO A/I', ["Y","A","I"], 4, 99, 0, 0, 'id');
  add('sf_id_cbno_F_AE', 3, 'CONTAINS_NO_LETTERS', 'F · NO A/E', ["F","A","E"], 4, 99, 0, 0, 'id');
  add('sf_id_cbno_H_AIU', 3, 'CONTAINS_NO_LETTERS', 'H · NO A/I/U', ["H","A","I","U"], 4, 99, 0, 0, 'id');
  add('sf_id_cb4_FKRT', 3, 'CONTAINS_ALL_FOUR', 'F, K, R, T', ["F","K","R","T"], 5, 99, 0, 0, 'id');
  add('sf_id_cbno_D_AEI', 3, 'CONTAINS_NO_LETTERS', 'D · NO A/E/I', ["D","A","E","I"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_CS', 3, 'CONTAINS_BOTH', 'C & S', ["C","S"], 4, 99, 0, 0, 'id');
  add('sf_id_cb2_WP', 3, 'CONTAINS_BOTH', 'W & P', ["W","P"], 4, 99, 0, 0, 'id');
  add('sf_id_cbno_C_AE', 3, 'CONTAINS_NO_LETTERS', 'C · NO A/E', ["C","A","E"], 4, 99, 0, 0, 'id');
  add('sf_id_cb4_BGLR', 3, 'CONTAINS_ALL_FOUR', 'B, G, L, R', ["B","G","L","R"], 5, 99, 0, 0, 'id');
  add('sf_id_cb2_HW', 3, 'CONTAINS_BOTH', 'H & W', ["H","W"], 4, 99, 0, 0, 'id');
  add('sf_id_cbno_J_AE', 3, 'CONTAINS_NO_LETTERS', 'J · NO A/E', ["J","A","E"], 4, 99, 0, 0, 'id');
  add('sf_id_cbno_H_AEI', 3, 'CONTAINS_NO_LETTERS', 'H · NO A/E/I', ["H","A","E","I"], 4, 99, 0, 0, 'id');
  add('sf_id_cb4_FLRS', 3, 'CONTAINS_ALL_FOUR', 'F, L, R, S', ["F","L","R","S"], 5, 99, 0, 0, 'id');
  add('sf_id_cb4_HMNT', 3, 'CONTAINS_ALL_FOUR', 'H, M, N, T', ["H","M","N","T"], 5, 99, 0, 0, 'id');
  add('sf_id_cb3_JKT', 3, 'CONTAINS_ALL_THREE', 'J, K, T', ["J","K","T"], 4, 99, 0, 0, 'id');
  add('sf_id_cb4_HKRS', 3, 'CONTAINS_ALL_FOUR', 'H, K, R, S', ["H","K","R","S"], 5, 99, 0, 0, 'id');
  add('sf_id_cbno_F_AI', 3, 'CONTAINS_NO_LETTERS', 'F · NO A/I', ["F","A","I"], 4, 99, 0, 0, 'id');
  add('sf_id_cb4_BLMP', 3, 'CONTAINS_ALL_FOUR', 'B, L, M, P', ["B","L","M","P"], 5, 99, 0, 0, 'id');
  add('sf_id_cbno_W_AI', 3, 'CONTAINS_NO_LETTERS', 'W · NO A/I', ["W","A","I"], 4, 99, 0, 0, 'id');
  add('sf_id_cbno_Y_AE', 3, 'CONTAINS_NO_LETTERS', 'Y · NO A/E', ["Y","A","E"], 4, 99, 0, 0, 'id');
  add('sf_id_cbno_Z_EO', 3, 'CONTAINS_NO_LETTERS', 'Z · NO E/O', ["Z","E","O"], 4, 99, 0, 0, 'id');
  add('sf_id_cbno_W_AE', 3, 'CONTAINS_NO_LETTERS', 'W · NO A/E', ["W","A","E"], 4, 99, 0, 0, 'id');
  add('sf_id_cb4_BDGR', 3, 'CONTAINS_ALL_FOUR', 'B, D, G, R', ["B","D","G","R"], 5, 99, 0, 0, 'id');
  add('sf_id_cb3_WRG', 3, 'CONTAINS_ALL_THREE', 'W, R, G', ["W","R","G"], 4, 99, 0, 0, 'id');
  add('sf_id_cb4_BHLR', 3, 'CONTAINS_ALL_FOUR', 'B, H, L, R', ["B","H","L","R"], 5, 99, 0, 0, 'id');
  add('sf_id_cb4_CKRT', 3, 'CONTAINS_ALL_FOUR', 'C, K, R, T', ["C","K","R","T"], 5, 99, 0, 0, 'id');
  add('sf_id_cb4_JMNT', 3, 'CONTAINS_ALL_FOUR', 'J, M, N, T', ["J","M","N","T"], 5, 99, 0, 0, 'id');
  add('sf_id_cb4_DHNS', 3, 'CONTAINS_ALL_FOUR', 'D, H, N, S', ["D","H","N","S"], 5, 99, 0, 0, 'id');

  // Expanded Starts, Ends, Confix & Infix Pack (KBBI-calibrated T1/T2/T3)
  add('sf_id_st2_KA', 1, 'STARTS_WITH', 'KA···', ["KA"], 4, 99, 0, 0, 'id');
  add('sf_id_en8_IN', 3, 'ENDS_WITH_MIN_LENGTH', 'IN · 9+', ["IN"], 9, 99, 0, 0, 'id');
  add('sf_id_en8_AT', 3, 'ENDS_WITH_MIN_LENGTH', 'AT · 9+', ["AT"], 9, 99, 0, 0, 'id');
  add('sf_id_en8_AH', 3, 'ENDS_WITH_MIN_LENGTH', 'AH · 9+', ["AH"], 9, 99, 0, 0, 'id');
  add('sf_id_en8_OR', 3, 'ENDS_WITH_MIN_LENGTH', 'OR · 9+', ["OR"], 9, 99, 0, 0, 'id');
  add('sf_id_en8_US', 3, 'ENDS_WITH_MIN_LENGTH', 'US · 9+', ["US"], 9, 99, 0, 0, 'id');
  add('sf_id_en8_AR', 3, 'ENDS_WITH_MIN_LENGTH', 'AR · 9+', ["AR"], 9, 99, 0, 0, 'id');
  add('sf_id_en8_AK', 3, 'ENDS_WITH_MIN_LENGTH', 'AK · 9+', ["AK"], 9, 99, 0, 0, 'id');
  add('sf_id_en8_IT', 3, 'ENDS_WITH_MIN_LENGTH', 'IT · 9+', ["IT"], 9, 99, 0, 0, 'id');
  add('sf_id_en8_UR', 3, 'ENDS_WITH_MIN_LENGTH', 'UR · 9+', ["UR"], 9, 99, 0, 0, 'id');
  add('sf_id_en8_IR', 3, 'ENDS_WITH_MIN_LENGTH', 'IR · 9+', ["IR"], 9, 99, 0, 0, 'id');
  add('sf_id_en8_UK', 3, 'ENDS_WITH_MIN_LENGTH', 'UK · 9+', ["UK"], 9, 99, 0, 0, 'id');
  add('sf_id_en8_UT', 3, 'ENDS_WITH_MIN_LENGTH', 'UT · 9+', ["UT"], 9, 99, 0, 0, 'id');
  add('sf_id_en2_FILI', 3, 'ENDS_WITH', '···FILI', ["FILI"], 5, 99, 0, 0, 'id');
  add('sf_id_cf1_PN', 1, 'STARTS_AND_ENDS', 'P···N', ["P","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_KN', 1, 'STARTS_AND_ENDS', 'K···N', ["K","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_MI', 1, 'STARTS_AND_ENDS', 'M···I', ["M","I"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_BN', 2, 'STARTS_AND_ENDS', 'B···N', ["B","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_PA', 2, 'STARTS_AND_ENDS', 'P···A', ["P","A"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_BA', 2, 'STARTS_AND_ENDS', 'B···A', ["B","A"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_SN', 2, 'STARTS_AND_ENDS', 'S···N', ["S","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_MK', 2, 'STARTS_AND_ENDS', 'M···K', ["M","K"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_PI', 2, 'STARTS_AND_ENDS', 'P···I', ["P","I"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_MA', 2, 'STARTS_AND_ENDS', 'M···A', ["M","A"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_SA', 2, 'STARTS_AND_ENDS', 'S···A', ["S","A"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_BI', 2, 'STARTS_AND_ENDS', 'B···I', ["B","I"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_MG', 2, 'STARTS_AND_ENDS', 'M···G', ["M","G"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_BG', 2, 'STARTS_AND_ENDS', 'B···G', ["B","G"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_TN', 2, 'STARTS_AND_ENDS', 'T···N', ["T","N"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_KA', 2, 'STARTS_AND_ENDS', 'K···A', ["K","A"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_KI', 2, 'STARTS_AND_ENDS', 'K···I', ["K","I"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_MT', 2, 'STARTS_AND_ENDS', 'M···T', ["M","T"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_BK', 2, 'STARTS_AND_ENDS', 'B···K', ["B","K"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_TI', 2, 'STARTS_AND_ENDS', 'T···I', ["T","I"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_SI', 2, 'STARTS_AND_ENDS', 'S···I', ["S","I"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_PS', 2, 'STARTS_AND_ENDS', 'P···S', ["P","S"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_MS', 2, 'STARTS_AND_ENDS', 'M···S', ["M","S"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_AI', 2, 'STARTS_AND_ENDS', 'A···I', ["A","I"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_MR', 2, 'STARTS_AND_ENDS', 'M···R', ["M","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_PK', 2, 'STARTS_AND_ENDS', 'P···K', ["P","K"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_BT', 2, 'STARTS_AND_ENDS', 'B···T', ["B","T"], 4, 99, 0, 0, 'id');
  add('sf_id_cf1_AN', 2, 'STARTS_AND_ENDS', 'A···N', ["A","N"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_NG', 2, 'INFIX', '·NG·', ["NG"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_NT', 2, 'INFIX', '·NT·', ["NT"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_ND', 2, 'INFIX', '·ND·', ["ND"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_MB', 2, 'INFIX', '·MB·', ["MB"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_MP', 2, 'INFIX', '·MP·', ["MP"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_ST', 2, 'INFIX', '·ST·', ["ST"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_TR', 2, 'INFIX', '·TR·', ["TR"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_NY', 2, 'INFIX', '·NY·', ["NY"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_NGG', 2, 'INFIX', '·NGG·', ["NGG"], 5, 99, 0, 0, 'id');
  add('sf_id_inf2_RK', 2, 'INFIX', '·RK·', ["RK"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_RS', 2, 'INFIX', '·RS·', ["RS"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_KS', 2, 'INFIX', '·KS·', ["KS"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_NS', 2, 'INFIX', '·NS·', ["NS"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_NC', 2, 'INFIX', '·NC·', ["NC"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_RT', 2, 'INFIX', '·RT·', ["RT"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_RH', 3, 'INFIX', '·RH·', ["RH"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_BL', 3, 'INFIX', '·BL·', ["BL"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_PS', 3, 'INFIX', '·PS·', ["PS"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_GL', 3, 'INFIX', '·GL·', ["GL"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_KH', 3, 'INFIX', '·KH·', ["KH"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_NF', 3, 'INFIX', '·NF·', ["NF"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_SY', 3, 'INFIX', '·SY·', ["SY"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_LM', 3, 'INFIX', '·LM·', ["LM"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_RW', 3, 'INFIX', '·RW·', ["RW"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_SL', 3, 'INFIX', '·SL·', ["SL"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_FL', 3, 'INFIX', '·FL·', ["FL"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_LS', 3, 'INFIX', '·LS·', ["LS"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_MPR', 3, 'INFIX', '·MPR·', ["MPR"], 5, 99, 0, 0, 'id');
  add('sf_id_inf2_FR', 3, 'INFIX', '·FR·', ["FR"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_LB', 3, 'INFIX', '·LB·', ["LB"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_LP', 3, 'INFIX', '·LP·', ["LP"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_MBR', 3, 'INFIX', '·MBR·', ["MBR"], 5, 99, 0, 0, 'id');
  add('sf_id_inf2_NGL', 3, 'INFIX', '·NGL·', ["NGL"], 5, 99, 0, 0, 'id');
  add('sf_id_inf2_LG', 3, 'INFIX', '·LG·', ["LG"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_LD', 3, 'INFIX', '·LD·', ["LD"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_SW', 3, 'INFIX', '·SW·', ["SW"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_NB', 3, 'INFIX', '·NB·', ["NB"], 4, 99, 0, 0, 'id');
  add('sf_id_inf2_LR', 3, 'INFIX', '·LR·', ["LR"], 4, 99, 0, 0, 'id');
  // Tier 3 Starts & Ends Length-Combined Pack (minL 8+/9+ & exactL 7/8)
  add('sf_id_stmin_PRO_8', 3, 'MIN_LENGTH_STARTS', 'PRO · 8+', ["PRO"], 8, 99, 0, 0, 'id');
  add('sf_id_stmin_KON_9', 3, 'MIN_LENGTH_STARTS', 'KON · 9+', ["KON"], 9, 99, 0, 0, 'id');
  add('sf_id_stmin_PRA_8', 3, 'MIN_LENGTH_STARTS', 'PRA · 8+', ["PRA"], 8, 99, 0, 0, 'id');
  add('sf_id_stmin_PEL_9', 3, 'MIN_LENGTH_STARTS', 'PEL · 9+', ["PEL"], 9, 99, 0, 0, 'id');
  add('sf_id_stmin_PAN_9', 3, 'MIN_LENGTH_STARTS', 'PAN · 9+', ["PAN"], 9, 99, 0, 0, 'id');
  add('sf_id_stmin_TRA_8', 3, 'MIN_LENGTH_STARTS', 'TRA · 8+', ["TRA"], 8, 99, 0, 0, 'id');
  add('sf_id_stmin_KOM_9', 3, 'MIN_LENGTH_STARTS', 'KOM · 9+', ["KOM"], 9, 99, 0, 0, 'id');
  add('sf_id_stmin_KRI_8', 3, 'MIN_LENGTH_STARTS', 'KRI · 8+', ["KRI"], 8, 99, 0, 0, 'id');
  add('sf_id_stmin_SEL_9', 3, 'MIN_LENGTH_STARTS', 'SEL · 9+', ["SEL"], 9, 99, 0, 0, 'id');
  add('sf_id_stmin_PLA_7', 3, 'MIN_LENGTH_STARTS', 'PLA · 7+', ["PLA"], 7, 99, 0, 0, 'id');
  add('sf_id_stex_MA_8', 3, 'EXACT_LENGTH_STARTS', '8H · MA', ["MA"], 3, 99, 8, 0, 'id');
  add('sf_id_stex_PA_8', 3, 'EXACT_LENGTH_STARTS', '8H · PA', ["PA"], 3, 99, 8, 0, 'id');
  add('sf_id_stex_BA_8', 3, 'EXACT_LENGTH_STARTS', '8H · BA', ["BA"], 3, 99, 8, 0, 'id');
  add('sf_id_stex_SA_8', 3, 'EXACT_LENGTH_STARTS', '8H · SA', ["SA"], 3, 99, 8, 0, 'id');
  add('sf_id_stex_TA_8', 3, 'EXACT_LENGTH_STARTS', '8H · TA', ["TA"], 3, 99, 8, 0, 'id');
  add('sf_id_stex_SEL_8', 3, 'EXACT_LENGTH_STARTS', '8H · SEL', ["SEL"], 3, 99, 8, 0, 'id');
  add('sf_id_stno8_R_A', 3, 'STARTS_WITH_NO_LETTER', 'R · NO A', ["R","A"], 8, 99, 0, 0, 'id');
  add('sf_id_stno8_C_A', 3, 'STARTS_WITH_NO_LETTER', 'C · NO A', ["C","A"], 8, 99, 0, 0, 'id');
  add('sf_id_stno8_G_A', 3, 'STARTS_WITH_NO_LETTER', 'G · NO A', ["G","A"], 8, 99, 0, 0, 'id');
  add('sf_id_stno8_D_A', 3, 'STARTS_WITH_NO_LETTER', 'D · NO A', ["D","A"], 8, 99, 0, 0, 'id');
  add('sf_id_stno8_F_A', 3, 'STARTS_WITH_NO_LETTER', 'F · NO A', ["F","A"], 8, 99, 0, 0, 'id');
  add('sf_id_stno8_L_A', 3, 'STARTS_WITH_NO_LETTER', 'L · NO A', ["L","A"], 8, 99, 0, 0, 'id');
  add('sf_id_stno8_O_A', 3, 'STARTS_WITH_NO_LETTER', 'O · NO A', ["O","A"], 8, 99, 0, 0, 'id');
  add('sf_id_stno8_I_A', 3, 'STARTS_WITH_NO_LETTER', 'I · NO A', ["I","A"], 8, 99, 0, 0, 'id');
  add('sf_id_stno8_J_E', 3, 'STARTS_WITH_NO_LETTER', 'J · NO E', ["J","E"], 8, 99, 0, 0, 'id');
  add('sf_id_stno8_H_I', 3, 'STARTS_WITH_NO_LETTER', 'H · NO I', ["H","I"], 8, 99, 0, 0, 'id');
  add('sf_id_stno8_C_N', 3, 'STARTS_WITH_NO_LETTER', 'C · NO N', ["C","N"], 8, 99, 0, 0, 'id');
  add('sf_id_stno8_W_E', 3, 'STARTS_WITH_NO_LETTER', 'W · NO E', ["W","E"], 8, 99, 0, 0, 'id');
  add('sf_id_stno8_E_I', 3, 'STARTS_WITH_NO_LETTER', 'E · NO I', ["E","I"], 8, 99, 0, 0, 'id');
  add('sf_id_stno8_V_N', 3, 'STARTS_WITH_NO_LETTER', 'V · NO N', ["V","N"], 8, 99, 0, 0, 'id');
  add('sf_id_st3_KOL', 3, 'STARTS_WITH', 'KOL···', ["KOL"], 8, 99, 0, 0, 'id');
  add('sf_id_st3_SIN', 3, 'STARTS_WITH', 'SIN···', ["SIN"], 8, 99, 0, 0, 'id');
  add('sf_id_st3_HID', 3, 'STARTS_WITH', 'HID···', ["HID"], 8, 99, 0, 0, 'id');
  add('sf_id_st3_TAK', 3, 'STARTS_WITH', 'TAK···', ["TAK"], 8, 99, 0, 0, 'id');
  add('sf_id_st3_SEN', 3, 'STARTS_WITH', 'SEN···', ["SEN"], 8, 99, 0, 0, 'id');
  add('sf_id_st3_GER', 3, 'STARTS_WITH', 'GER···', ["GER"], 8, 99, 0, 0, 'id');
  add('sf_id_st3_ELE', 3, 'STARTS_WITH', 'ELE···', ["ELE"], 8, 99, 0, 0, 'id');
  add('sf_id_st3_SAN', 3, 'STARTS_WITH', 'SAN···', ["SAN"], 8, 99, 0, 0, 'id');
  add('sf_id_enmin_TOR_9', 3, 'ENDS_WITH_MIN_LENGTH', 'TOR · 9+', ["TOR"], 9, 99, 0, 0, 'id');
  add('sf_id_enmin_TIS_9', 3, 'ENDS_WITH_MIN_LENGTH', 'TIS · 9+', ["TIS"], 9, 99, 0, 0, 'id');
  add('sf_id_enmin_PAN_9', 3, 'ENDS_WITH_MIN_LENGTH', 'PAN · 9+', ["PAN"], 9, 99, 0, 0, 'id');
  add('sf_id_enmin_RIK_8', 3, 'ENDS_WITH_MIN_LENGTH', 'RIK · 8+', ["RIK"], 8, 99, 0, 0, 'id');
  add('sf_id_enmin_RIS_8', 3, 'ENDS_WITH_MIN_LENGTH', 'RIS · 8+', ["RIS"], 8, 99, 0, 0, 'id');
  add('sf_id_enmin_LIS_8', 3, 'ENDS_WITH_MIN_LENGTH', 'LIS · 8+', ["LIS"], 8, 99, 0, 0, 'id');
  add('sf_id_enmin_NIS_8', 3, 'ENDS_WITH_MIN_LENGTH', 'NIS · 8+', ["NIS"], 8, 99, 0, 0, 'id');
  add('sf_id_enmin_LIK_8', 3, 'ENDS_WITH_MIN_LENGTH', 'LIK · 8+', ["LIK"], 8, 99, 0, 0, 'id');
  add('sf_id_enmin_GIS_8', 3, 'ENDS_WITH_MIN_LENGTH', 'GIS · 8+', ["GIS"], 8, 99, 0, 0, 'id');
  add('sf_id_enmin_MIK_8', 3, 'ENDS_WITH_MIN_LENGTH', 'MIK · 8+', ["MIK"], 8, 99, 0, 0, 'id');
  add('sf_id_enmin_UL_9', 3, 'ENDS_WITH_MIN_LENGTH', 'UL · 9+', ["UL"], 9, 99, 0, 0, 'id');
  add('sf_id_enmin_LAS_8', 3, 'ENDS_WITH_MIN_LENGTH', 'LAS · 8+', ["LAS"], 8, 99, 0, 0, 'id');
  add('sf_id_enex_UNG_8', 3, 'EXACT_LENGTH_ENDS', '8H · UNG', ["UNG"], 3, 99, 8, 0, 'id');
  add('sf_id_enex_ING_8', 3, 'EXACT_LENGTH_ENDS', '8H · ING', ["ING"], 3, 99, 8, 0, 'id');
  add('sf_id_enex_TIK_8', 3, 'EXACT_LENGTH_ENDS', '8H · TIK', ["TIK"], 3, 99, 8, 0, 'id');
  add('sf_id_enex_SIS_8', 3, 'EXACT_LENGTH_ENDS', '8H · SIS', ["SIS"], 3, 99, 8, 0, 'id');
  add('sf_id_enex_OT_8', 3, 'EXACT_LENGTH_ENDS', '8H · OT', ["OT"], 3, 99, 8, 0, 'id');
  // Tier 3 Confix Min-8 Pack (AWAL X · AKHIR Y (8+), 0 short words)
  add('sf_id_cf8_DI', 3, 'STARTS_AND_ENDS', 'D···I · 8+', ["D","I"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_BR', 3, 'STARTS_AND_ENDS', 'B···R · 8+', ["B","R"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_MH', 3, 'STARTS_AND_ENDS', 'M···H · 8+', ["M","H"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_TK', 3, 'STARTS_AND_ENDS', 'T···K · 8+', ["T","K"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_SG', 3, 'STARTS_AND_ENDS', 'S···G · 8+', ["S","G"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_PR', 3, 'STARTS_AND_ENDS', 'P···R · 8+', ["P","R"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_TA', 3, 'STARTS_AND_ENDS', 'T···A · 8+', ["T","A"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_BS', 3, 'STARTS_AND_ENDS', 'B···S · 8+', ["B","S"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_PT', 3, 'STARTS_AND_ENDS', 'P···T · 8+', ["P","T"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_KS', 3, 'STARTS_AND_ENDS', 'K···S · 8+', ["K","S"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_PL', 3, 'STARTS_AND_ENDS', 'P···L · 8+', ["P","L"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_AN', 3, 'STARTS_AND_ENDS', 'A···N · 8+', ["A","N"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_TS', 3, 'STARTS_AND_ENDS', 'T···S · 8+', ["T","S"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_HA', 3, 'STARTS_AND_ENDS', 'H···A · 8+', ["H","A"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_BH', 3, 'STARTS_AND_ENDS', 'B···H · 8+', ["B","H"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_TR', 3, 'STARTS_AND_ENDS', 'T···R · 8+', ["T","R"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_RI', 3, 'STARTS_AND_ENDS', 'R···I · 8+', ["R","I"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_BL', 3, 'STARTS_AND_ENDS', 'B···L · 8+', ["B","L"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_GN', 3, 'STARTS_AND_ENDS', 'G···N · 8+', ["G","N"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_KR', 3, 'STARTS_AND_ENDS', 'K···R · 8+', ["K","R"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_HI', 3, 'STARTS_AND_ENDS', 'H···I · 8+', ["H","I"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_DA', 3, 'STARTS_AND_ENDS', 'D···A · 8+', ["D","A"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_PM', 3, 'STARTS_AND_ENDS', 'P···M · 8+', ["P","M"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_SK', 3, 'STARTS_AND_ENDS', 'S···K · 8+', ["S","K"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_HS', 3, 'STARTS_AND_ENDS', 'H···S · 8+', ["H","S"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_AK', 3, 'STARTS_AND_ENDS', 'A···K · 8+', ["A","K"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_SR', 3, 'STARTS_AND_ENDS', 'S···R · 8+', ["S","R"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_DN', 3, 'STARTS_AND_ENDS', 'D···N · 8+', ["D","N"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_PH', 3, 'STARTS_AND_ENDS', 'P···H · 8+', ["P","H"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_TL', 3, 'STARTS_AND_ENDS', 'T···L · 8+', ["T","L"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_NI', 3, 'STARTS_AND_ENDS', 'N···I · 8+', ["N","I"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_ST', 3, 'STARTS_AND_ENDS', 'S···T · 8+', ["S","T"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_AE', 3, 'STARTS_AND_ENDS', 'A···E · 8+', ["A","E"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_TH', 3, 'STARTS_AND_ENDS', 'T···H · 8+', ["T","H"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8_NA', 3, 'STARTS_AND_ENDS', 'N···A · 8+', ["N","A"], 8, 99, 0, 0, 'id');
  // Tight G-Cluster Infixes (non-MENG shortcut: GN, GKR, GKL, GGR only)
  add('sf_id_infng_GN', 3, 'INFIX', '·GN·', ["GN"], 7, 99, 0, 0, 'id');
  add('sf_id_infng_GKR', 3, 'INFIX', '·GKR·', ["GKR"], 7, 99, 0, 0, 'id');
  add('sf_id_infng_GKL', 3, 'INFIX', '·GKL·', ["GKL"], 7, 99, 0, 0, 'id');
  add('sf_id_infng_GGR', 3, 'INFIX', '·GGR·', ["GGR"], 7, 99, 0, 0, 'id');
  add('sf_id_inf3_KT', 2, 'INFIX', '·KT·', ["KT"], 5, 99, 0, 0, 'id');
  add('sf_id_inf3_NJ', 2, 'INFIX', '·NJ·', ["NJ"], 5, 99, 0, 0, 'id');
  add('sf_id_inf3_SM', 2, 'INFIX', '·SM·', ["SM"], 5, 99, 0, 0, 'id');
  add('sf_id_inf3_RM', 2, 'INFIX', '·RM·', ["RM"], 5, 99, 0, 0, 'id');
  add('sf_id_inf3_KR', 2, 'INFIX', '·KR·', ["KR"], 5, 99, 0, 0, 'id');
  add('sf_id_inf3_RP', 2, 'INFIX', '·RP·', ["RP"], 5, 99, 0, 0, 'id');
  add('sf_id_inf3_RB', 2, 'INFIX', '·RB·', ["RB"], 5, 99, 0, 0, 'id');
  add('sf_id_inf3_RG', 2, 'INFIX', '·RG·', ["RG"], 5, 99, 0, 0, 'id');
  add('sf_id_inf3_HK', 3, 'INFIX', '·HK·', ["HK"], 7, 99, 0, 0, 'id');
  add('sf_id_inf3_RF', 3, 'INFIX', '·RF·', ["RF"], 7, 99, 0, 0, 'id');
  add('sf_id_inf3_MF', 3, 'INFIX', '·MF·', ["MF"], 7, 99, 0, 0, 'id');
  add('sf_id_inf3_SF', 3, 'INFIX', '·SF·', ["SF"], 7, 99, 0, 0, 'id');
  add('sf_id_inf3_BS', 3, 'INFIX', '·BS·', ["BS"], 7, 99, 0, 0, 'id');
  add('sf_id_inf3_KN', 3, 'INFIX', '·KN·', ["KN"], 7, 99, 0, 0, 'id');
  add('sf_id_inf3_MN', 3, 'INFIX', '·MN·', ["MN"], 7, 99, 0, 0, 'id');
  add('sf_id_inf3_TN', 3, 'INFIX', '·TN·', ["TN"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_ME', 1, 'CONTAINS', 'ME', ["ME"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_PE', 1, 'CONTAINS', 'PE', ["PE"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_TE', 1, 'CONTAINS', 'TE', ["TE"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_BE', 1, 'CONTAINS', 'BE', ["BE"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_KE', 1, 'CONTAINS', 'KE', ["KE"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_IK', 1, 'CONTAINS', 'IK', ["IK"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_SE', 1, 'CONTAINS', 'SE', ["SE"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_RO', 1, 'CONTAINS', 'RO', ["RO"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_NT', 1, 'CONTAINS', 'NT', ["NT"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_IA', 1, 'CONTAINS', 'IA', ["IA"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_IT', 1, 'CONTAINS', 'IT', ["IT"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_EK', 1, 'CONTAINS', 'EK', ["EK"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_LE', 1, 'CONTAINS', 'LE', ["LE"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_KO', 1, 'CONTAINS', 'KO', ["KO"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_RE', 1, 'CONTAINS', 'RE', ["RE"], 3, 99, 0, 0, 'id');
  add('sf_id_cx2_ALI', 2, 'CONTAINS', 'ALI', ["ALI"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_ELA', 2, 'CONTAINS', 'ELA', ["ELA"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_IKA', 2, 'CONTAINS', 'IKA', ["IKA"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_ENY', 2, 'CONTAINS', 'ENY', ["ENY"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_AKA', 2, 'CONTAINS', 'AKA', ["AKA"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_EMB', 2, 'CONTAINS', 'EMB', ["EMB"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_ANT', 2, 'CONTAINS', 'ANT', ["ANT"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_ERS', 2, 'CONTAINS', 'ERS', ["ERS"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_END', 2, 'CONTAINS', 'END', ["END"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_ELE', 2, 'CONTAINS', 'ELE', ["ELE"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_ERI', 2, 'CONTAINS', 'ERI', ["ERI"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_ATA', 2, 'CONTAINS', 'ATA', ["ATA"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_ITA', 2, 'CONTAINS', 'ITA', ["ITA"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_ANA', 2, 'CONTAINS', 'ANA', ["ANA"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_ENT', 2, 'CONTAINS', 'ENT', ["ENT"], 5, 99, 0, 0, 'id');
  add('sf_id_cx2_KTI', 3, 'CONTAINS', 'KTI', ["KTI"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_DER', 3, 'CONTAINS', 'DER', ["DER"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_IKO', 3, 'CONTAINS', 'IKO', ["IKO"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_GAM', 3, 'CONTAINS', 'GAM', ["GAM"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_NGS', 3, 'CONTAINS', 'NGS', ["NGS"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_ANDA', 3, 'CONTAINS', 'ANDA', ["ANDA"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_LAR', 3, 'CONTAINS', 'LAR', ["LAR"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_RUN', 3, 'CONTAINS', 'RUN', ["RUN"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_LIM', 3, 'CONTAINS', 'LIM', ["LIM"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_NIK', 3, 'CONTAINS', 'NIK', ["NIK"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_SEK', 3, 'CONTAINS', 'SEK', ["SEK"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_TEL', 3, 'CONTAINS', 'TEL', ["TEL"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_ENDE', 3, 'CONTAINS', 'ENDE', ["ENDE"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_KASI', 3, 'CONTAINS', 'KASI', ["KASI"], 7, 99, 0, 0, 'id');
  add('sf_id_cx2_GRAF', 3, 'CONTAINS', 'GRAF', ["GRAF"], 7, 99, 0, 0, 'id');
  add('sf_id_cf2_TK', 1, 'STARTS_AND_ENDS', 'T···K', ["T","K"], 4, 99, 0, 0, 'id');
  add('sf_id_cf2_TA', 1, 'STARTS_AND_ENDS', 'T···A', ["T","A"], 4, 99, 0, 0, 'id');
  add('sf_id_cf2_PG', 1, 'STARTS_AND_ENDS', 'P···G', ["P","G"], 4, 99, 0, 0, 'id');
  add('sf_id_cf2_KG', 1, 'STARTS_AND_ENDS', 'K···G', ["K","G"], 4, 99, 0, 0, 'id');
  add('sf_id_cf2_KS', 1, 'STARTS_AND_ENDS', 'K···S', ["K","S"], 4, 99, 0, 0, 'id');
  add('sf_id_cf2_TG', 1, 'STARTS_AND_ENDS', 'T···G', ["T","G"], 4, 99, 0, 0, 'id');
  add('sf_id_cf2_ML', 1, 'STARTS_AND_ENDS', 'M···L', ["M","L"], 4, 99, 0, 0, 'id');
  add('sf_id_cf2_SG', 1, 'STARTS_AND_ENDS', 'S···G', ["S","G"], 4, 99, 0, 0, 'id');
  add('sf_id_cf2_AS', 1, 'STARTS_AND_ENDS', 'A···S', ["A","S"], 4, 99, 0, 0, 'id');
  add('sf_id_cf2_ST', 1, 'STARTS_AND_ENDS', 'S···T', ["S","T"], 4, 99, 0, 0, 'id');
  add('sf_id_cf2_SK', 1, 'STARTS_AND_ENDS', 'S···K', ["S","K"], 4, 99, 0, 0, 'id');
  add('sf_id_cf2_PR', 1, 'STARTS_AND_ENDS', 'P···R', ["P","R"], 4, 99, 0, 0, 'id');
  add('sf_id_cf2_MH', 2, 'STARTS_AND_ENDS', 'M···H', ["M","H"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_BS', 2, 'STARTS_AND_ENDS', 'B···S', ["B","S"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_SR', 2, 'STARTS_AND_ENDS', 'S···R', ["S","R"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_KT', 2, 'STARTS_AND_ENDS', 'K···T', ["K","T"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_DI', 2, 'STARTS_AND_ENDS', 'D···I', ["D","I"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_KR', 2, 'STARTS_AND_ENDS', 'K···R', ["K","R"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_TS', 2, 'STARTS_AND_ENDS', 'T···S', ["T","S"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_PL', 2, 'STARTS_AND_ENDS', 'P···L', ["P","L"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_BL', 2, 'STARTS_AND_ENDS', 'B···L', ["B","L"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_BH', 2, 'STARTS_AND_ENDS', 'B···H', ["B","H"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_ME_AN', 2, 'STARTS_AND_ENDS', 'ME···AN', ["ME","AN"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_BE_AN', 2, 'STARTS_AND_ENDS', 'BE···AN', ["BE","AN"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_ME_NG', 2, 'STARTS_AND_ENDS', 'ME···NG', ["ME","NG"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_BE_NG', 2, 'STARTS_AND_ENDS', 'BE···NG', ["BE","NG"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_PE_NG', 2, 'STARTS_AND_ENDS', 'PE···NG', ["PE","NG"], 5, 99, 0, 0, 'id');
  add('sf_id_cf2_TE_AN', 2, 'STARTS_AND_ENDS', 'TE···AN', ["TE","AN"], 5, 99, 0, 0, 'id');
  add('sf_id_cf8b_MK', 3, 'STARTS_AND_ENDS', 'M···K · 8+', ["M","K"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_BG', 3, 'STARTS_AND_ENDS', 'B···G · 8+', ["B","G"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_PI', 3, 'STARTS_AND_ENDS', 'P···I · 8+', ["P","I"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_BI', 3, 'STARTS_AND_ENDS', 'B···I · 8+', ["B","I"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_PA', 3, 'STARTS_AND_ENDS', 'P···A · 8+', ["P","A"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_MT', 3, 'STARTS_AND_ENDS', 'M···T · 8+', ["M","T"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_TN', 3, 'STARTS_AND_ENDS', 'T···N · 8+', ["T","N"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_SN', 3, 'STARTS_AND_ENDS', 'S···N · 8+', ["S","N"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_BA', 3, 'STARTS_AND_ENDS', 'B···A · 8+', ["B","A"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_TI', 3, 'STARTS_AND_ENDS', 'T···I · 8+', ["T","I"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_EI', 3, 'STARTS_AND_ENDS', 'E···I · 8+', ["E","I"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_FI', 3, 'STARTS_AND_ENDS', 'F···I · 8+', ["F","I"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_ME_SI', 3, 'STARTS_AND_ENDS', 'ME···SI · 8+', ["ME","SI"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_BE_SI', 3, 'STARTS_AND_ENDS', 'BE···SI · 8+', ["BE","SI"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_DE_SI', 3, 'STARTS_AND_ENDS', 'DE···SI · 8+', ["DE","SI"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_RE_SI', 3, 'STARTS_AND_ENDS', 'RE···SI · 8+', ["RE","SI"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_KO_SI', 3, 'STARTS_AND_ENDS', 'KO···SI · 8+', ["KO","SI"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_PE_KAN', 3, 'STARTS_AND_ENDS', 'PE···KAN · 8+', ["PE","KAN"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_TE_KAN', 3, 'STARTS_AND_ENDS', 'TE···KAN · 8+', ["TE","KAN"], 8, 99, 0, 0, 'id');
  add('sf_id_cf8b_KE_KAN', 3, 'STARTS_AND_ENDS', 'KE···KAN · 8+', ["KE","KAN"], 8, 99, 0, 0, 'id');
  // A-Z Single-Letter Completion Pack (ID: 26/26 CONTAINS & STARTS, 24/26 ENDS, 23/26 2x, 15/26 3x)
  add('sf_id_az_c_H', 1, 'CONTAINS', 'H', ["H"], 3, 99, 0, 0, 'id');
  add('sf_id_az_c_Q', 2, 'CONTAINS', 'Q', ["Q"], 5, 99, 0, 0, 'id');
  add('sf_id_az_c_X', 3, 'CONTAINS', 'X', ["X"], 7, 99, 0, 0, 'id');
  add('sf_id_az_sw_Q', 2, 'STARTS_WITH', 'Q···', ["Q"], 5, 99, 0, 0, 'id');
  add('sf_id_az_sw_X', 3, 'STARTS_WITH', 'X···', ["X"], 7, 99, 0, 0, 'id');
  add('sf_id_az_ew_U', 1, 'ENDS_WITH', '···U', ["U"], 3, 99, 0, 0, 'id');
  add('sf_id_az_ew_O', 1, 'ENDS_WITH', '···O', ["O"], 3, 99, 0, 0, 'id');
  add('sf_id_az_ew_C', 1, 'ENDS_WITH', '···C', ["C"], 3, 99, 0, 0, 'id');
  add('sf_id_az_ew_B', 2, 'ENDS_WITH', '···B', ["B"], 5, 99, 0, 0, 'id');
  add('sf_id_az_ew_Y', 2, 'ENDS_WITH', '···Y', ["Y"], 5, 99, 0, 0, 'id');
  add('sf_id_az_ew_V', 2, 'ENDS_WITH', '···V', ["V"], 5, 99, 0, 0, 'id');
  add('sf_id_az_ew_Z', 2, 'ENDS_WITH', '···Z', ["Z"], 5, 99, 0, 0, 'id');
  add('sf_id_az_ew_W', 2, 'ENDS_WITH', '···W', ["W"], 5, 99, 0, 0, 'id');
  add('sf_id_az_ew_J', 2, 'ENDS_WITH', '···J', ["J"], 5, 99, 0, 0, 'id');
  add('sf_id_az_2K', 2, 'REPEATED_SPECIFIC_LETTER', '2+ K', ["K"], 5, 99, 0, 2, 'id');
  add('sf_id_az_2G', 2, 'REPEATED_SPECIFIC_LETTER', '2+ G', ["G"], 5, 99, 0, 2, 'id');
  add('sf_id_az_2P', 2, 'REPEATED_SPECIFIC_LETTER', '2+ P', ["P"], 5, 99, 0, 2, 'id');
  add('sf_id_az_2B', 2, 'REPEATED_SPECIFIC_LETTER', '2+ B', ["B"], 5, 99, 0, 2, 'id');
  add('sf_id_az_2D', 2, 'REPEATED_SPECIFIC_LETTER', '2+ D', ["D"], 5, 99, 0, 2, 'id');
  add('sf_id_az_2H', 2, 'REPEATED_SPECIFIC_LETTER', '2+ H', ["H"], 5, 99, 0, 2, 'id');
  add('sf_id_az_2F', 2, 'REPEATED_SPECIFIC_LETTER', '2+ F', ["F"], 5, 99, 0, 2, 'id');
  add('sf_id_az_2J', 2, 'REPEATED_SPECIFIC_LETTER', '2+ J', ["J"], 5, 99, 0, 2, 'id');
  add('sf_id_az_2W', 3, 'REPEATED_SPECIFIC_LETTER', '2+ W', ["W"], 7, 99, 0, 2, 'id');
  add('sf_id_az_2Y', 3, 'REPEATED_SPECIFIC_LETTER', '2+ Y', ["Y"], 7, 99, 0, 2, 'id');
  add('sf_id_az_2V', 3, 'REPEATED_SPECIFIC_LETTER', '2+ V', ["V"], 7, 99, 0, 2, 'id');
  add('sf_id_az_3A', 2, 'REPEATED_SPECIFIC_LETTER', '3+ A', ["A"], 5, 99, 0, 3, 'id');
  add('sf_id_az_3B', 3, 'REPEATED_SPECIFIC_LETTER', '3+ B', ["B"], 7, 99, 0, 3, 'id');
  // A-Z Single-Letter Completion Pack (EN: 26/26 CONTAINS, STARTS & 2x, 24/26 ENDS, 20/26 3x)
  add('sf_en_az_c_B', 1, 'CONTAINS', 'B', ["B"], 3, 99, 0, 0, 'en');
  add('sf_en_az_c_C', 1, 'CONTAINS', 'C', ["C"], 3, 99, 0, 0, 'en');
  add('sf_en_az_c_H', 1, 'CONTAINS', 'H', ["H"], 3, 99, 0, 0, 'en');
  add('sf_en_az_c_M', 1, 'CONTAINS', 'M', ["M"], 3, 99, 0, 0, 'en');
  add('sf_en_az_c_R', 1, 'CONTAINS', 'R', ["R"], 3, 99, 0, 0, 'en');
  add('sf_en_az_c_S', 1, 'CONTAINS', 'S', ["S"], 3, 99, 0, 0, 'en');
  add('sf_en_az_sw_X', 3, 'STARTS_WITH', 'X···', ["X"], 7, 99, 0, 0, 'en');
  add('sf_en_az_ew_A', 1, 'ENDS_WITH', '···A', ["A"], 3, 99, 0, 0, 'en');
  add('sf_en_az_ew_C', 1, 'ENDS_WITH', '···C', ["C"], 3, 99, 0, 0, 'en');
  add('sf_en_az_ew_I', 2, 'ENDS_WITH', '···I', ["I"], 5, 99, 0, 0, 'en');
  add('sf_en_az_ew_O', 2, 'ENDS_WITH', '···O', ["O"], 5, 99, 0, 0, 'en');
  add('sf_en_az_ew_F', 2, 'ENDS_WITH', '···F', ["F"], 5, 99, 0, 0, 'en');
  add('sf_en_az_ew_U', 2, 'ENDS_WITH', '···U', ["U"], 5, 99, 0, 0, 'en');
  add('sf_en_az_ew_B', 2, 'ENDS_WITH', '···B', ["B"], 5, 99, 0, 0, 'en');
  add('sf_en_az_ew_V', 2, 'ENDS_WITH', '···V', ["V"], 5, 99, 0, 0, 'en');
  add('sf_en_az_2B', 2, 'REPEATED_SPECIFIC_LETTER', '2+ B', ["B"], 5, 99, 0, 2, 'en');
  add('sf_en_az_2D', 2, 'REPEATED_SPECIFIC_LETTER', '2+ D', ["D"], 5, 99, 0, 2, 'en');
  add('sf_en_az_2F', 2, 'REPEATED_SPECIFIC_LETTER', '2+ F', ["F"], 5, 99, 0, 2, 'en');
  add('sf_en_az_2G', 2, 'REPEATED_SPECIFIC_LETTER', '2+ G', ["G"], 5, 99, 0, 2, 'en');
  add('sf_en_az_2H', 2, 'REPEATED_SPECIFIC_LETTER', '2+ H', ["H"], 5, 99, 0, 2, 'en');
  add('sf_en_az_2K', 2, 'REPEATED_SPECIFIC_LETTER', '2+ K', ["K"], 5, 99, 0, 2, 'en');
  add('sf_en_az_2P', 2, 'REPEATED_SPECIFIC_LETTER', '2+ P', ["P"], 5, 99, 0, 2, 'en');
  add('sf_en_az_2V', 2, 'REPEATED_SPECIFIC_LETTER', '2+ V', ["V"], 5, 99, 0, 2, 'en');
  add('sf_en_az_2W', 2, 'REPEATED_SPECIFIC_LETTER', '2+ W', ["W"], 5, 99, 0, 2, 'en');
  add('sf_en_az_2Y', 2, 'REPEATED_SPECIFIC_LETTER', '2+ Y', ["Y"], 5, 99, 0, 2, 'en');
  add('sf_en_az_2Z', 2, 'REPEATED_SPECIFIC_LETTER', '2+ Z', ["Z"], 5, 99, 0, 2, 'en');
  add('sf_en_az_2Q', 3, 'REPEATED_SPECIFIC_LETTER', '2+ Q', ["Q"], 7, 99, 0, 2, 'en');
  add('sf_en_az_2J', 3, 'REPEATED_SPECIFIC_LETTER', '2+ J', ["J"], 7, 99, 0, 2, 'en');
  add('sf_en_az_2X', 3, 'REPEATED_SPECIFIC_LETTER', '2+ X', ["X"], 7, 99, 0, 2, 'en');
  add('sf_en_az_3A', 2, 'REPEATED_SPECIFIC_LETTER', '3+ A', ["A"], 5, 99, 0, 3, 'en');
  add('sf_en_az_3C', 2, 'REPEATED_SPECIFIC_LETTER', '3+ C', ["C"], 5, 99, 0, 3, 'en');
  add('sf_en_az_3D', 2, 'REPEATED_SPECIFIC_LETTER', '3+ D', ["D"], 5, 99, 0, 3, 'en');
  add('sf_en_az_3H', 3, 'REPEATED_SPECIFIC_LETTER', '3+ H', ["H"], 7, 99, 0, 3, 'en');
  add('sf_en_az_3B', 3, 'REPEATED_SPECIFIC_LETTER', '3+ B', ["B"], 7, 99, 0, 3, 'en');
  add('sf_en_az_3Y', 3, 'REPEATED_SPECIFIC_LETTER', '3+ Y', ["Y"], 7, 99, 0, 3, 'en');
  add('sf_en_az_3F', 3, 'REPEATED_SPECIFIC_LETTER', '3+ F', ["F"], 7, 99, 0, 3, 'en');

  // ── Category Fill + New Categories Pack (+82 KBBI-calibrated rules) ──
  // Structure (Struktur Vokal: +3 Tier 1, +10 Tier 3)
  add('sf_id_st1_vdiff',   1, 'STARTS_ENDS_DIFF_VOWEL', 'V1≠V2', [], 3, 99, 0, 0, 'id');
  add('sf_id_st1_vclust',  1, 'VOWEL_CLUSTER_2', 'VV', [], 3, 99, 0, 0, 'id');
  add('sf_id_st1_vgt',     1, 'MORE_VOWELS_THAN_CONS', 'V > K', [], 3, 99, 0, 0, 'id');
  add('sf_id_st3_onlyAU',  3, 'ONLY_EXACT_VOWELS', 'V: A/U', ['A','U'], 8, 99, 0, 0, 'id');
  add('sf_id_st3_onlyAO',  3, 'ONLY_EXACT_VOWELS', 'V: A/O', ['A','O'], 8, 99, 0, 0, 'id');
  add('sf_id_st3_onlyIU',  3, 'ONLY_EXACT_VOWELS', 'V: I/U', ['I','U'], 8, 99, 0, 0, 'id');
  add('sf_id_st3_onlyEI',  3, 'ONLY_EXACT_VOWELS', 'V: E/I', ['E','I'], 8, 99, 0, 0, 'id');
  add('sf_id_st3_onlyEU',  3, 'ONLY_EXACT_VOWELS', 'V: E/U', ['E','U'], 8, 99, 0, 0, 'id');
  add('sf_id_st3_onlyEO',  3, 'ONLY_EXACT_VOWELS', 'V: E/O', ['E','O'], 8, 99, 0, 0, 'id');
  add('sf_id_st3_onlyIO',  3, 'ONLY_EXACT_VOWELS', 'V: I/O', ['I','O'], 8, 99, 0, 0, 'id');
  add('sf_id_st3_onlyOU',  3, 'ONLY_EXACT_VOWELS', 'V: O/U', ['O','U'], 8, 99, 0, 0, 'id');
  add('sf_id_st3_onlyAOU', 3, 'ONLY_EXACT_VOWELS', 'V: A/O/U', ['A','O','U'], 8, 99, 0, 0, 'id');
  add('sf_id_st3_onlyEIU', 3, 'ONLY_EXACT_VOWELS', 'V: E/I/U', ['E','I','U'], 8, 99, 0, 0, 'id');

  // Visual (Visual Huruf: +3 Tier 1, +3 Tier 2, +7 Tier 3)
  add('sf_id_vis1_nodesc',  1, 'VISUAL_NO_DESCENDER', 'JANGAN G J P Q Y', [], 3, 99, 0, 0, 'id');
  add('sf_id_vis1_hole2',   1, 'VISUAL_HOLES_MIN', 'ADA 2+ DARI A B D O P Q R', [], 3, 99, 0, 2, 'id');
  add('sf_id_vis1_hole3',   1, 'VISUAL_HOLES_MIN', 'ADA 3+ DARI A B D O P Q R', [], 3, 99, 0, 3, 'id');
  add('sf_id_vis2_noasc',   2, 'VISUAL_NO_ASCENDER', 'JANGAN B D F H K L T', [], 5, 99, 0, 0, 'id');
  add('sf_id_vis2_desc2',   2, 'VISUAL_DESCENDERS_MIN', 'ADA 2+ DARI G J P Q Y', [], 5, 99, 0, 2, 'id');
  add('sf_id_vis2_hole6',   2, 'VISUAL_HOLES_MIN', 'ADA 6+ DARI A B D O P Q R', [], 7, 99, 0, 6, 'id');
  add('sf_id_vis3_nohole8', 3, 'VISUAL_NO_HOLE', 'JANGAN A B D O P Q R (8+)', [], 8, 99, 0, 0, 'id');
  add('sf_id_vis3_str8',    3, 'VISUAL_STRAIGHT_ONLY', 'HANYA A E F H I K L M N T V W X Y Z (8+)', [], 8, 99, 0, 0, 'id');
  add('sf_id_vis3_hole7',   3, 'VISUAL_HOLES_MIN', 'ADA 7+ DARI A B D O P Q R', [], 8, 99, 0, 7, 'id');
  add('sf_id_vis3_noasc10', 3, 'VISUAL_NO_ASCENDER', 'JANGAN B D F H K L T (10+)', [], 10, 99, 0, 0, 'id');
  add('sf_id_vis3_noasc11', 3, 'VISUAL_NO_ASCENDER', 'JANGAN B D F H K L T (11+)', [], 11, 99, 0, 0, 'id');
  add('sf_id_vis3_nodesc14',3, 'VISUAL_NO_DESCENDER', 'JANGAN G J P Q Y (14+)', [], 14, 99, 0, 0, 'id');
  add('sf_id_vis3_desc4',   3, 'VISUAL_DESCENDERS_MIN', 'ADA 4+ DARI G J P Q Y', [], 8, 99, 0, 4, 'id');

  // Position (Posisi Huruf & X Sebelum Y: +5 Tier 1, +14 Tier 3)
  add('sf_id_pos1_2A',    1, 'SECOND_LETTER', '2: A', ['A'], 3, 99, 0, 0, 'id');
  add('sf_id_pos1_2E',    1, 'SECOND_LETTER', '2: E', ['E'], 3, 99, 0, 0, 'id');
  add('sf_id_pos1_2I',    1, 'SECOND_LETTER', '2: I', ['I'], 3, 99, 0, 0, 'id');
  add('sf_id_pos1_2lA',   1, 'SECOND_TO_LAST_LETTER', '-2: A', ['A'], 3, 99, 0, 0, 'id');
  add('sf_id_pos1_2lN',   1, 'SECOND_TO_LAST_LETTER', '-2: N', ['N'], 3, 99, 0, 0, 'id');
  add('sf_id_pos3_befGB', 3, 'LETTER_BEFORE_LETTER', 'G → B', ['G','B'], 8, 99, 0, 0, 'id');
  add('sf_id_pos3_befHK', 3, 'LETTER_BEFORE_LETTER', 'H → K', ['H','K'], 8, 99, 0, 0, 'id');
  add('sf_id_pos3_befBJ', 3, 'LETTER_BEFORE_LETTER', 'B → J', ['B','J'], 8, 99, 0, 0, 'id');
  add('sf_id_pos3_befDG', 3, 'LETTER_BEFORE_LETTER', 'D → G', ['D','G'], 8, 99, 0, 0, 'id');
  add('sf_id_pos3_befFT', 3, 'LETTER_BEFORE_LETTER', 'F → T', ['F','T'], 8, 99, 0, 0, 'id');
  add('sf_id_pos3_befCK', 3, 'LETTER_BEFORE_LETTER', 'C → K', ['C','K'], 8, 99, 0, 0, 'id');
  add('sf_id_pos3_befWR', 3, 'LETTER_BEFORE_LETTER', 'W → R', ['W','R'], 8, 99, 0, 0, 'id');
  add('sf_id_pos3_befJN', 3, 'LETTER_BEFORE_LETTER', 'J → N', ['J','N'], 8, 99, 0, 0, 'id');
  add('sf_id_pos3_befVT', 3, 'LETTER_BEFORE_LETTER', 'V → T', ['V','T'], 8, 99, 0, 0, 'id');
  add('sf_id_pos3_befZA', 3, 'LETTER_BEFORE_LETTER', 'Z → A', ['Z','A'], 8, 99, 0, 0, 'id');
  add('sf_id_pos3_2K',    3, 'SECOND_LETTER', '2: K (8+)', ['K'], 8, 99, 0, 0, 'id');
  add('sf_id_pos3_2S',    3, 'SECOND_LETTER', '2: S (8+)', ['S'], 8, 99, 0, 0, 'id');
  add('sf_id_pos3_2T',    3, 'SECOND_LETTER', '2: T (8+)', ['T'], 8, 99, 0, 0, 'id');
  add('sf_id_pos3_2lK',   3, 'SECOND_TO_LAST_LETTER', '-2: K (8+)', ['K'], 8, 99, 0, 0, 'id');

  // Alphabet & Keyboard (Tier 3 8+: +4 Alphabet, +7 Keyboard)
  add('sf_id_ab3_FZ',      3, 'ONLY_LETTER_RANGE', 'F–Z (8+)', ['F','Z'], 8, 99, 0, 0, 'id');
  add('sf_id_ab3_BP',      3, 'ONLY_LETTER_RANGE', 'B–P (8+)', ['B','P'], 8, 99, 0, 0, 'id');
  add('sf_id_ab3_AD_TZ',   3, 'EDGE_ALPHA_SPLIT', 'A–D ··· T–Z', ['A','D','T','Z'], 8, 99, 0, 0, 'id');
  add('sf_id_ab3_SZ_AD',   3, 'EDGE_ALPHA_SPLIT', 'S–Z ··· A–D', ['S','Z','A','D'], 8, 99, 0, 0, 'id');
  add('sf_id_kb3_noBot11', 3, 'NO_BOT_KB_ROW', 'NO BAWAH 11+', [], 11, 99, 0, 0, 'id');
  add('sf_id_kb3_noBot12', 3, 'NO_BOT_KB_ROW', 'NO BAWAH 12+', [], 12, 99, 0, 0, 'id');
  add('sf_id_kb3_noBotAE8',3, 'NO_BOT_KB_NO_TWO', 'NO BWH+A/E', ['A','E'], 8, 99, 0, 0, 'id');

  // Kata Dasar Resmi KBBI & Anti-Imbuhan (72 unique rules across T1/T2/T3 — ZERO redundant multi-length duplicates!)
  add('sf_id_aa1_pure',   1, 'PURE_ROOT_NO_AFFIX', 'KATA DASAR', [], 3, 99, 0, 0, 'id');
  add('sf_id_aa2_noPre',  2, 'NO_PREFIX_AFF', 'NO AWALAN', [], 5, 99, 0, 0, 'id');
  add('sf_id_aa2_noSuf',  2, 'NO_SUFFIX_AFF', 'NO AKHIRAN', [], 5, 99, 0, 0, 'id');
  add('sf_id_aa2_noBoth', 2, 'NO_AFFIX_BOTH', 'NO IMBUHAN', [], 5, 99, 0, 0, 'id');
  // Kata Dasar Awalan (unique letter per rule, no multi-length clones)
  ['A','B','G','K','L','M','P','R','S','T'].forEach(function(ch) {
    add('sf_id_aa_t1_sw_' + ch, 1, 'PURE_ROOT_STARTS', 'DASAR ' + ch + '···', [ch], 3, 99, 0, 0, 'id');
  });
  ['C','D','E','F','H','I','J','N','O','W'].forEach(function(ch) {
    add('sf_id_aa_t2_sw_' + ch, 2, 'PURE_ROOT_STARTS', 'DASAR ' + ch + '···', [ch], 5, 99, 0, 0, 'id');
  });
  ['U','V','Y','Z'].forEach(function(ch) {
    add('sf_id_aa_t3_sw_' + ch, 3, 'PURE_ROOT_STARTS', 'DASAR ' + ch + '···', [ch], 7, 99, 0, 0, 'id');
  });
  // Kata Dasar Akhiran (unique letter per rule)
  ['A','I','K','L','N','R','S','T'].forEach(function(ch) {
    add('sf_id_aa_t1_ew_' + ch, 1, 'PURE_ROOT_ENDS', 'DASAR ···' + ch, [ch], 3, 99, 0, 0, 'id');
  });
  ['E','G','H','M','O','P','U'].forEach(function(ch) {
    add('sf_id_aa_t2_ew_' + ch, 2, 'PURE_ROOT_ENDS', 'DASAR ···' + ch, [ch], 5, 99, 0, 0, 'id');
  });
  ['B','D','F'].forEach(function(ch) {
    add('sf_id_aa_t3_ew_' + ch, 3, 'PURE_ROOT_ENDS', 'DASAR ···' + ch, [ch], 7, 99, 0, 0, 'id');
  });
  // Kata Dasar Tanpa Huruf (unique letter per rule)
  ['A','E','I','O','U'].forEach(function(ch) {
    add('sf_id_aa_t2_no_' + ch, 2, 'PURE_ROOT_NO_LETTER', 'DASAR NO ' + ch, [ch], 5, 99, 0, 0, 'id');
  });
  ['N','R','S','T'].forEach(function(ch) {
    add('sf_id_aa_t3_no_' + ch, 3, 'PURE_ROOT_NO_LETTER', 'DASAR NO ' + ch, [ch], 7, 99, 0, 0, 'id');
  });
  // Kata Dasar + Huruf (unique letter per rule)
  ['D','G','K','L','M','P','R','S'].forEach(function(ch) {
    add('sf_id_aa_t2_c_' + ch, 2, 'PURE_ROOT_CONTAINS', 'DASAR+' + ch, [ch], 5, 99, 0, 0, 'id');
  });
  ['B','C','F','H','J','V','W','Y','Z'].forEach(function(ch) {
    add('sf_id_aa_t3_c_' + ch, 3, 'PURE_ROOT_CONTAINS', 'DASAR+' + ch, [ch], 7, 99, 0, 0, 'id');
  });

  // Suku Kata (NEW category: +3 Tier 1, +4 Tier 2, +8 Tier 3)
  add('sf_id_syl1_ex2',   1, 'EXACT_SYLLABLES', '2 SUKU', [], 3, 99, 0, 2, 'id');
  add('sf_id_syl1_ex3',   1, 'EXACT_SYLLABLES', '3 SUKU', [], 3, 99, 0, 3, 'id');
  add('sf_id_syl1_min3',  1, 'MIN_SYLLABLES', '3+ SUKU', [], 3, 99, 0, 3, 'id');
  add('sf_id_syl2_ex4',   2, 'EXACT_SYLLABLES', '4 SUKU', [], 5, 99, 0, 4, 'id');
  add('sf_id_syl2_ex5',   2, 'EXACT_SYLLABLES', '5 SUKU', [], 5, 99, 0, 5, 'id');
  add('sf_id_syl2_ex6',   2, 'EXACT_SYLLABLES', '6 SUKU', [], 6, 99, 0, 6, 'id');
  add('sf_id_syl2_4noA',  2, 'EXACT_SYLLABLES_NO_LETTER', '4 SUKU NO A', ['A'], 6, 99, 0, 4, 'id');
  add('sf_id_syl3_ex7',   3, 'EXACT_SYLLABLES', '7 SUKU', [], 8, 99, 0, 7, 'id');
  add('sf_id_syl3_min7',  3, 'MIN_SYLLABLES', '7+ SUKU', [], 8, 99, 0, 7, 'id');
  add('sf_id_syl3_2syl8', 3, 'EXACT_SYLLABLES', '2 SUKU (8+)', [], 8, 99, 0, 2, 'id');
  add('sf_id_syl3_5noA',  3, 'EXACT_SYLLABLES_NO_LETTER', '5 SUKU NO A', ['A'], 8, 99, 0, 5, 'id');
  add('sf_id_syl3_5noI',  3, 'EXACT_SYLLABLES_NO_LETTER', '5 SUKU NO I', ['I'], 8, 99, 0, 5, 'id');
  add('sf_id_syl3_6noA',  3, 'EXACT_SYLLABLES_NO_LETTER', '6 SUKU NO A', ['A'], 8, 99, 0, 6, 'id');
  add('sf_id_syl3_6noE',  3, 'EXACT_SYLLABLES_NO_LETTER', '6 SUKU NO E', ['E'], 8, 99, 0, 6, 'id');
  add('sf_id_syl3_6noI',  3, 'EXACT_SYLLABLES_NO_LETTER', '6 SUKU NO I', ['I'], 8, 99, 0, 6, 'id');
  add('sf_id_syl3_ex8',   3, 'EXACT_SYLLABLES', '8 SUKU', [], 8, 99, 0, 8, 'id');
  add('sf_id_syl3_6noN',  3, 'EXACT_SYLLABLES_NO_LETTER', '6 SUKU NO N', ['N'], 8, 99, 0, 6, 'id');

  return list;
}

var WC_SF_CATALOG = wcBuildShortFuseCatalog();

function wcEvalSfRule(w, d) {
  var baseFloor = (typeof wcGetBaseMinWordLen === 'function') ? wcGetBaseMinWordLen() : 5;
  var reqMin = Math.max(3, d.minL || baseFloor);
  if (!w || w.length < 3) return false;
  if (d.exactL && w.length !== d.exactL) return false;
  if (w.length < reqMin || w.length > d.maxL) return false;
  var p = d.params;
  var c = d.cnt;
  switch (d.type) {
    case 'CONTAINS':
    case 'CONTAINS_MIN_LENGTH':
    case 'EXACT_LENGTH_CONTAINS': return w.indexOf(p[0]) !== -1;
    case 'CONTAINS_ANY': return p.some(function(x) { return w.indexOf(x) !== -1; });
    case 'CONTAINS_BOTH':
    case 'EXACT_LENGTH_CONTAINS_BOTH': return w.indexOf(p[0]) !== -1 && w.indexOf(p[1]) !== -1;
    case 'CONTAINS_ALL_THREE': return p.every(function(x) { return w.indexOf(x) !== -1; });
    case 'STARTS_WITH':
    case 'MIN_LENGTH_STARTS':
    case 'EXACT_LENGTH_STARTS': return w.indexOf(p[0]) === 0;
    case 'ENDS_WITH':
    case 'ENDS_WITH_MIN_LENGTH':
    case 'EXACT_LENGTH_ENDS': return w.slice(-p[0].length) === p[0];
    case 'STARTS_AND_ENDS':
    case 'EXACT_LENGTH_STARTS_AND_ENDS': return w.indexOf(p[0]) === 0 && w.slice(-p[1].length) === p[1];
    case 'EXACT_LENGTH_STARTS_NO_LETTER': return w.indexOf(p[0]) === 0 && w.indexOf(p[1]) === -1;
    case 'EXACT_LENGTH_ENDS_NO_LETTER': return w.slice(-p[0].length) === p[0] && w.indexOf(p[1]) === -1;
    case 'EXACT_LENGTH_SECOND_LETTER': return w.length >= 2 && w[1] === p[0];
    case 'EXACT_LENGTH_3RD_LETTER': return w.length >= 3 && w[2] === p[0];
    case 'EXACT_LENGTH_2ND_LAST': return w.length >= 2 && w[w.length - 2] === p[0];
    case 'EXACT_LENGTH_START_MID': return w.indexOf(p[0]) === 0 && w[Math.floor(w.length / 2)] === p[1];
    case 'EXACT_LENGTH_MID_END': return w[Math.floor(w.length / 2)] === p[0] && w.slice(-p[1].length) === p[1];
    case 'EXACT_LENGTH_2ND_AND_END': return w.length >= 3 && w[1] === p[0] && w.slice(-p[1].length) === p[1];
    case 'EXACT_LENGTH_START_2ND_LAST': return w.indexOf(p[0]) === 0 && w.length >= 3 && w[w.length - 2] === p[1];
    case 'EXACT_LENGTH_TRIPLE_POS': return w.indexOf(p[0]) === 0 && w[Math.floor(w.length / 2)] === p[1] && w.slice(-p[2].length) === p[2];
    case 'EXACT_LENGTH_SE_CONTAINS': return w.indexOf(p[0]) === 0 && w.slice(-p[1].length) === p[1] && w.indexOf(p[2]) !== -1;
    case 'EXACT_LENGTH_SE_NO_LETTER': return w.indexOf(p[0]) === 0 && w.slice(-p[1].length) === p[1] && w.indexOf(p[2]) === -1;
    case 'EXACT_LENGTH_TTS_MASK': {
      var tMask = p[0];
      if (!tMask || w.length !== tMask.length) return false;
      for (var ti = 0; ti < tMask.length; ti++) {
        if (tMask[ti] !== '_' && w[ti] !== tMask[ti]) return false;
      }
      return true;
    }
    case 'EXACT_LENGTH_SE_DUAL_MOD': return w.indexOf(p[0]) === 0 && w.slice(-p[1].length) === p[1] && w.indexOf(p[2]) !== -1 && w.indexOf(p[3]) === -1;
    case 'INFIX': return w.length >= (p[0].length + 2) && w.slice(1, -1).indexOf(p[0]) !== -1;
    case 'EXACT_LENGTH':
    case 'MAX_LENGTH':
    case 'MIN_LENGTH':
    case 'LENGTH_RANGE': return true;
    case 'EVEN_LENGTH': return (w.length % 2) === 0;
    case 'ODD_LENGTH': return (w.length % 2) === 1;
    case 'NO_LETTER':
    case 'MIN_LENGTH_NO_LETTER':
    case 'EXACT_LENGTH_NO_LETTER': return w.indexOf(p[0]) === -1;
    case 'NO_TWO_LETTERS':
    case 'NO_THREE_LETTERS': return p.every(function(x) { return w.indexOf(x) === -1; });
    case 'STARTS_VOWEL': return wcIsVowelChar(w[0]);
    case 'ENDS_VOWEL': return wcIsVowelChar(w[w.length - 1]);
    case 'CONSECUTIVE_VOWELS': return /[AEIOU]{2}/.test(w);
    case 'MIN_VOWELS':
    case 'EXACT_LENGTH_MIN_VOWELS': return (w.match(/[AEIOU]/g) || []).length >= c;
    case 'EXACT_VOWELS':
    case 'EXACT_LENGTH_VOWELS': return (w.match(/[AEIOU]/g) || []).length === c;
    case 'DISTINCT_VOWELS': return new Set(w.match(/[AEIOU]/g) || []).size >= c;
    case 'STARTS_AND_ENDS_VOWEL': return wcIsVowelChar(w[0]) && wcIsVowelChar(w[w.length - 1]);
    case 'DOUBLE_VOWEL': return /([AEIOU])\1/.test(w);
    case 'EQUAL_VOWELS_CONSONANTS': {
      var vc = (w.match(/[AEIOU]/g) || []).length;
      return vc === (w.length - vc);
    }
    case 'NO_CONSECUTIVE_VOWELS': return !/[AEIOU]{2}/.test(w);
    case 'SINGLE_VOWEL_TYPE': return new Set(w.match(/[AEIOU]/g) || []).size === 1;
    case 'MORE_VOWELS_THAN_CONSONANTS': {
      var vc2 = (w.match(/[AEIOU]/g) || []).length;
      return vc2 > (w.length - vc2);
    }
    case 'STARTS_TWO_CONSONANTS': return !wcIsVowelChar(w[0]) && !wcIsVowelChar(w[1]);
    case 'STARTS_AND_ENDS_CONSONANT': return !wcIsVowelChar(w[0]) && !wcIsVowelChar(w[w.length - 1]);
    case 'EXACT_CONSONANTS': return (w.match(/[^AEIOU]/g) || []).length === c;
    case 'ENDS_TWO_CONSONANTS': return !wcIsVowelChar(w[w.length - 1]) && !wcIsVowelChar(w[w.length - 2]);
    case 'MIN_CONSONANTS': return (w.match(/[^AEIOU]/g) || []).length >= c;
    case 'NO_CONSECUTIVE_CONSONANTS': return !/[^AEIOU]{2}/.test(w);
    case 'DOUBLE_CONSONANT': return /([^AEIOU])\1/.test(w);
    case 'CONSONANT_CLUSTER': return /[^AEIOU]{3}/.test(w);
    case 'ALTERNATING_VC': {
      for (var i = 1; i < w.length; i++) {
        if (wcIsVowelChar(w[i]) === wcIsVowelChar(w[i - 1])) return false;
      }
      return true;
    }
    case 'SECOND_LETTER': return w[1] === p[0];
    case 'THIRD_LETTER': return w[2] === p[0];
    case 'SECOND_TO_LAST_LETTER': return w[w.length - 2] === p[0];
    case 'MIDDLE_LETTER': return (w.length % 2 === 1) && w[Math.floor(w.length / 2)] === p[0];
    case 'REPEATED_LETTER_MIN': {
      var counts = {};
      for (var ri = 0; ri < w.length; ri++) {
        var ch = w[ri];
        counts[ch] = (counts[ch] || 0) + 1;
        if (counts[ch] >= c) return true;
      }
      return false;
    }
    case 'UNIQUE_LETTERS': return new Set(w.split('')).size === w.length;
    case 'REPEATED_SPECIFIC_LETTER': return (w.split(p[0]).length - 1) >= c;
    case 'LETTER_BEFORE_LETTER': {
      var idxA = w.indexOf(p[0]);
      var idxB = w.lastIndexOf(p[1]);
      return idxA !== -1 && idxB !== -1 && idxA < idxB;
    }
    case 'ALPHABETICAL_PAIR': {
      for (var ai = 1; ai < w.length; ai++) {
        if (w.charCodeAt(ai) === w.charCodeAt(ai - 1) + 1) return true;
      }
      return false;
    }
    case 'SCRABBLE_SCORE_MIN': {
      var sc = 0;
      for (var si = 0; si < w.length; si++) sc += (WC_SCRABBLE_PTS[w[si]] || 0);
      return sc >= c;
    }
    case 'DOUBLE_LETTERS':
    case 'EXACT_LENGTH_DOUBLE': return /(.)\1/.test(w);
    case 'SAME_START_END': return w[0] === w[w.length - 1];
    case 'PALINDROME_OR_MIN_LENGTH': return w.length >= c || w === w.split('').reverse().join('');
    case 'TWO_DOUBLE_LETTERS': return (w.match(/(.)\1/g) || []).length >= 2;
    case 'FIRST_HALF_ALPHABET': return /^[A-M]+$/.test(w);
    case 'SECOND_HALF_ALPHABET': return /^[N-Z]+$/.test(w);
    case 'TOP_KEYBOARD_ROW': return /^[QWERTYUIOP]+$/.test(w);
    case 'MID_KEYBOARD_ROW': return /^[ASDFGHJKL]+$/.test(w);
    case 'PURE_PALINDROME': return w === w.split('').reverse().join('');
    case 'SUB_PALINDROME': {
      for (var spLen = c; spLen <= c + 1; spLen++) {
        if (w.length < spLen) continue;
        for (var si = 0; si <= w.length - spLen; si++) {
          var spOk = true;
          for (var sa = 0, sb = spLen - 1; sa < sb; sa++, sb--) {
            if (w[si + sa] !== w[si + sb]) { spOk = false; break; }
          }
          if (spOk) return true;
        }
      }
      return false;
    }
    case 'SEMORDNILAP': {
      var revW = w.split('').reverse().join('');
      if (revW === w) return false;
      if (typeof fullValidDictionary !== 'undefined' && fullValidDictionary && fullValidDictionary.size > 0 && fullValidDictionary.has(revW)) return true;
      if (typeof allValidWordsSets !== 'undefined' && allValidWordsSets && allValidWordsSets[revW.length] && allValidWordsSets[revW.length].has(revW)) return true;
      return false;
    }
    case 'MIRROR_EDGES': {
      if (w.length < c * 2) return false;
      for (var mi = 0; mi < c; mi++) if (w[mi] !== w[w.length - 1 - mi]) return false;
      return true;
    }
    case 'REPEAT_EDGES': return w.length >= c * 2 && w.slice(0, c) === w.slice(w.length - c);
    case 'HALVES_REPEAT': return w.length >= 4 && w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2);
    case 'VOWEL_PALINDROME': {
      var vp = (w.match(/[AEIOU]/g) || []).join('');
      if (vp.length < c || new Set(vp).size < 2) return false;
      return vp === vp.split('').reverse().join('');
    }
    case 'CONS_PALINDROME': {
      var cp = (w.match(/[^AEIOU]/g) || []).join('');
      if (cp.length < c || new Set(cp).size < 2) return false;
      return cp === cp.split('').reverse().join('');
    }
    case 'REPEATED_VOWEL_ANY': {
      var vm = {};
      for (var vi = 0; vi < w.length; vi++) if ('AEIOU'.indexOf(w[vi]) !== -1) { vm[w[vi]] = (vm[w[vi]] || 0) + 1; if (vm[w[vi]] >= 2) return true; }
      return false;
    }
    case 'REPEATED_CONS_ANY': {
      var cm = {};
      for (var ci2 = 0; ci2 < w.length; ci2++) if ('AEIOU'.indexOf(w[ci2]) === -1) { cm[w[ci2]] = (cm[w[ci2]] || 0) + 1; if (cm[w[ci2]] >= 2) return true; }
      return false;
    }
    case 'STARTS_CONSONANT': return 'AEIOU'.indexOf(w[0]) === -1;
    case 'MORE_CONS_THAN_VOWELS': {
      var vcM = (w.match(/[AEIOU]/g) || []).length;
      return (w.length - vcM) > vcM;
    }
    case 'CONSONANT_CLUSTER_2': return /[^AEIOU]{2}/.test(w);
    case 'EVEN_VOWELS': {
      var vcE = (w.match(/[AEIOU]/g) || []).length;
      return vcE > 0 && vcE % 2 === 0;
    }
    case 'ODD_VOWELS': return ((w.match(/[AEIOU]/g) || []).length % 2) === 1;
    case 'START_LT_END': return w[0] < w[w.length - 1];
    case 'START_GT_END': return w[0] > w[w.length - 1];
    case 'VOWELS_EVEN_POS': {
      var veCnt = 0;
      for (var ve = 0; ve < w.length; ve++) {
        if ('AEIOU'.indexOf(w[ve]) !== -1) { veCnt++; if ((ve + 1) % 2 !== 0) return false; }
      }
      return veCnt >= c;
    }
    case 'VOWELS_ODD_POS': {
      var voCnt = 0;
      for (var vo = 0; vo < w.length; vo++) {
        if ('AEIOU'.indexOf(w[vo]) !== -1) { voCnt++; if ((vo + 1) % 2 !== 1) return false; }
      }
      return voCnt >= c;
    }
    case 'NO_TOP_KB_ROW': return !/[QWERTYUIOP]/.test(w);
    case 'NO_MID_KB_ROW': return !/[ASDFGHJKL]/.test(w);
    case 'NO_BOT_KB_ROW': return !/[ZXCVBNM]/.test(w);
    case 'ALT_HAND_KB': {
      var leftSet = 'QWERTASDFGZXCVB';
      for (var ah = 1; ah < w.length; ah++) {
        if ((leftSet.indexOf(w[ah]) !== -1) === (leftSet.indexOf(w[ah - 1]) !== -1)) return false;
      }
      return true;
    }
    case 'START_ADJACENT_END': return Math.abs(w.charCodeAt(0) - w.charCodeAt(w.length - 1)) === 1;
    case 'REVERSE_ALPHA_PAIR': {
      for (var rp = 1; rp < w.length; rp++) if (w.charCodeAt(rp) === w.charCodeAt(rp - 1) - 1) return true;
      return false;
    }
    case 'CONSEC_ALPHA_PAIRS_MIN': {
      var cp2 = 0;
      for (var ca2 = 1; ca2 < w.length; ca2++) if (w.charCodeAt(ca2) === w.charCodeAt(ca2 - 1) + 1) cp2++;
      return cp2 >= c;
    }
    case 'CONSEC_ALPHA_3': {
      for (var ca3 = 0; ca3 <= w.length - 3; ca3++) {
        if (w.charCodeAt(ca3 + 1) === w.charCodeAt(ca3) + 1 && w.charCodeAt(ca3 + 2) === w.charCodeAt(ca3) + 2) return true;
      }
      return false;
    }
    case 'ONLY_A_TO_J': return /^[A-J]+$/.test(w);
    case 'ONLY_K_TO_Z': return /^[K-Z]+$/.test(w);
    case 'VOWELS_ALPHA_ASC': {
      var va = w.match(/[AEIOU]/g) || [];
      if (va.length < c || new Set(va).size < 2) return false;
      for (var vai = 1; vai < va.length; vai++) if (va[vai] < va[vai - 1]) return false;
      return true;
    }
    case 'VOWELS_ALPHA_DESC': {
      var vd = w.match(/[AEIOU]/g) || [];
      if (vd.length < c || new Set(vd).size < 2) return false;
      for (var vdi = 1; vdi < vd.length; vdi++) if (vd[vdi] > vd[vdi - 1]) return false;
      return true;
    }
    case 'EXACT_CONSONANTS_MINL': return (w.match(/[^AEIOU]/g) || []).length === c;
    case 'CONS_CLUSTERS_MIN': return (w.match(/[^AEIOU]{2,}/g) || []).length >= c;
    case 'UNIQUE_CONSONANTS': {
      var uc = w.match(/[^AEIOU]/g) || [];
      return uc.length >= c && new Set(uc).size === uc.length;
    }
    case 'UNIQUE_VOWELS': {
      var uv = w.match(/[AEIOU]/g) || [];
      return uv.length >= c && new Set(uv).size === uv.length;
    }
    case 'STARTS_THREE_CONSONANTS': return /^[^AEIOU]{3}/.test(w);
    case 'CONS_ALPHA_ASC': {
      var caa = w.match(/[^AEIOU]/g) || [];
      if (caa.length < c) return false;
      for (var cai = 1; cai < caa.length; cai++) if (caa[cai] < caa[cai - 1]) return false;
      return true;
    }
    case 'CONS_ALPHA_DESC': {
      var cad = w.match(/[^AEIOU]/g) || [];
      if (cad.length < c) return false;
      for (var cadi = 1; cadi < cad.length; cadi++) if (cad[cadi] > cad[cadi - 1]) return false;
      return true;
    }
    case 'FIRST_EQ_MIDDLE': return w.length % 2 === 1 && w[0] === w[(w.length - 1) / 2];
    case 'LAST_EQ_MIDDLE': return w.length % 2 === 1 && w[w.length - 1] === w[(w.length - 1) / 2];
    case 'POS_2ND_EQ_2ND_LAST': return w.length >= 4 && w[1] === w[w.length - 2];
    case 'POS_3RD_EQ_3RD_LAST': return w.length >= 6 && w[2] === w[w.length - 3];
    case 'NO_FIVE_LETTERS': return p.every(function(x) { return w.indexOf(x) === -1; });
    case 'ALL_FIVE_VOWELS': return w.indexOf('A') !== -1 && w.indexOf('E') !== -1 && w.indexOf('I') !== -1 && w.indexOf('O') !== -1 && w.indexOf('U') !== -1;
    case 'ALPHA_ASCENDING': {
      for (var ai = 1; ai < w.length; ai++) if (w[ai] < w[ai - 1]) return false;
      return true;
    }
    case 'EXACT_LENGTH_UNIQUE': return new Set(w.split('')).size === w.length;
    case 'EXACT_LENGTH_SAME_SE': return w[0] === w[w.length - 1];
    case 'EXACT_LENGTH_MIDDLE': return w[Math.floor(w.length / 2)] === p[0];
    case 'EXACT_LENGTH_NO_TWO': return w.indexOf(p[0]) === -1 && w.indexOf(p[1]) === -1;
    case 'CONSONANT_CLUSTER_4': return /[^AEIOU]{4}/.test(w);
    case 'VOWEL_CLUSTER_3': return /[AEIOU]{3}/.test(w);
    case 'LEFT_HAND_KB': return /^[QWERTASDFGZXCVB]+$/.test(w);
    case 'RIGHT_HAND_KB': return /^[YUIOPHJKLNM]+$/.test(w);
    case 'ALPHA_DESCENDING': {
      for (var di = 1; di < w.length; di++) if (w[di] > w[di - 1]) return false;
      return true;
    }
    case 'ONLY_ONE_SPECIFIC_VOWEL': {
      var vs = w.match(/[AEIOU]/g) || [];
      return vs.length > 0 && vs.every(function(x) { return x === p[0]; });
    }
    case 'EXACT_LENGTH_EQ_VC': {
      var vc = (w.match(/[AEIOU]/g) || []).length;
      return vc === (w.length - vc);
    }
    case 'POS_PAIR_SAME': {
      var idxA = parseInt(p[0], 10) - 1;
      var idxB = parseInt(p[1], 10) - 1;
      return idxA >= 0 && idxB < w.length && w[idxA] === w[idxB];
    }
    case 'POS_SECOND_EQ_END': return w.length >= 3 && w[1] === w[w.length - 1];
    case 'REPEATED_TYPES_MIN': {
      var mp = {};
      for (var ri = 0; ri < w.length; ri++) mp[w[ri]] = (mp[w[ri]] || 0) + 1;
      var repTypes = 0;
      for (var rk in mp) if (mp[rk] >= 2) repTypes++;
      return repTypes >= c;
    }
    case 'NO_FOUR_LETTERS': return p.every(function(x) { return w.indexOf(x) === -1; });
    case 'CONTAINS_ALL_FOUR': return p.every(function(x) { return w.indexOf(x) !== -1; });
    case 'CONTAINS_NO_LETTERS': return w.indexOf(p[0]) !== -1 && p.slice(1).every(function(x) { return w.indexOf(x) === -1; });
    case 'STARTS_WITH_NO_LETTER': return w[0] === p[0] && w.indexOf(p[1]) === -1;
    case 'CONTAINS_WITH_VOWELS': return w.indexOf(p[0]) !== -1 && (w.match(/[AEIOU]/g) || []).length >= c;
    case 'ENDS_TWO_VOWELS': return w.length >= 2 && /[AEIOU]{2}$/.test(w);
    case 'CONTAINS_XYXY_DIFF': {
      for (var xyi = 0; xyi <= w.length - 4; xyi++) {
        if (w[xyi] !== w[xyi + 1] && w[xyi] === w[xyi + 2] && w[xyi + 1] === w[xyi + 3]) return true;
      }
      return false;
    }
    case 'BEHEADABLE': {
      var bTail = w.slice(1);
      if (bTail.length < 3) return false;
      if (typeof fullValidDictionary !== 'undefined' && fullValidDictionary && fullValidDictionary.size > 0 && fullValidDictionary.has(bTail)) return true;
      if (typeof allValidWordsSets !== 'undefined' && allValidWordsSets && allValidWordsSets[bTail.length] && allValidWordsSets[bTail.length].has(bTail)) return true;
      return false;
    }
    case 'ONLY_TWO_SPECIFIC_VOWELS': {
      var hasV1 = false, hasV2 = false;
      for (var ov = 0; ov < w.length; ov++) {
        var chV = w[ov];
        if (chV === p[0]) hasV1 = true;
        else if (chV === p[1]) hasV2 = true;
        else if ('AEIOU'.indexOf(chV) !== -1) return false;
      }
      return hasV1 && hasV2;
    }
    case 'VISUAL_STRAIGHT_ONLY': return /^[AEFHIKLMNTVWXYZ]+$/.test(w);
    case 'VISUAL_NO_HOLE': return !/[ABDOPQR]/.test(w);
    case 'VISUAL_SYMMETRIC_VERT': return /^[AHIMOTUVWXY]+$/.test(w);
    case 'VISUAL_CURVED_ONLY': return /^[BCDGJOPQRSU]+$/.test(w);
    case 'VOWEL_SANDWICH': return w.length >= 4 && !/[AEIOU]/.test(w[0]) && !/[AEIOU]/.test(w[w.length - 1]) && /^[AEIOU]+$/.test(w.slice(1, -1));
    case 'CONS_SANDWICH': return w.length >= 4 && /[AEIOU]/.test(w[0]) && /[AEIOU]/.test(w[w.length - 1]) && /^[^AEIOU]+$/.test(w.slice(1, -1));
    case 'MID_ALPHABET_ONLY': return /^[G-T]+$/.test(w);
    case 'MAX_DISTINCT_LETTERS': {
      var uSet = {};
      var uCnt = 0;
      for (var ui = 0; ui < w.length; ui++) {
        if (!uSet[w[ui]]) { uSet[w[ui]] = true; uCnt++; }
      }
      return uCnt <= c;
    }
    case 'ONLY_ONE_CONS_TYPE': {
      var cType = '';
      for (var oci = 0; oci < w.length; oci++) {
        var chC = w[oci];
        if ('AEIOU'.indexOf(chC) === -1) {
          if (!cType) cType = chC;
          else if (cType !== chC) return false;
        }
      }
      return cType !== '';
    }
    case 'VOWEL_RATIO_MIN': {
      var vrCnt = (w.match(/[AEIOU]/g) || []).length;
      return (vrCnt * 100) >= (w.length * c);
    }
    case 'TWO_NG': return (w.match(/NG/g) || []).length >= 2;
    case 'NO_SINGLETON_LETTERS': {
      var nsMap = {};
      for (var nsi = 0; nsi < w.length; nsi++) nsMap[w[nsi]] = (nsMap[w[nsi]] || 0) + 1;
      for (var nsk in nsMap) if (nsMap[nsk] < 2) return false;
      return true;
    }
    case 'TWO_DISTINCT_RARE': {
      var rareSeen = {};
      var rareCnt = 0;
      for (var rdi = 0; rdi < w.length; rdi++) {
        var rch = w[rdi];
        if ('FJQVWXYZ'.indexOf(rch) !== -1 && !rareSeen[rch]) {
          rareSeen[rch] = true;
          rareCnt++;
          if (rareCnt >= 2) return true;
        }
      }
      return false;
    }
    case 'STARTS_ENDS_DIFF_VOWEL':
      return /^[AEIOU]/.test(w) && /[AEIOU]$/.test(w) && w[0] !== w[w.length - 1];
    case 'VOWEL_CLUSTER_2':
      return /[AEIOU]{2}/.test(w);
    case 'MORE_VOWELS_THAN_CONS':
      return (w.match(/[AEIOU]/g) || []).length > (w.length / 2);
    case 'ONLY_EXACT_VOWELS': {
      var oev = w.match(/[AEIOU]/g) || [];
      if (oev.length === 0) return false;
      var oevSet = {};
      for (var oi = 0; oi < oev.length; oi++) {
        if (p.indexOf(oev[oi]) === -1) return false;
        oevSet[oev[oi]] = true;
      }
      for (var op = 0; op < p.length; op++) {
        if (!oevSet[p[op]]) return false;
      }
      return true;
    }
    case 'VISUAL_NO_ASCENDER':
      return !/[BDFHKLT]/.test(w);
    case 'VISUAL_NO_DESCENDER':
      return !/[GJPQY]/.test(w);
    case 'VISUAL_HOLES_MIN':
      return (w.match(/[ABDOPQR]/g) || []).length >= c;
    case 'VISUAL_DESCENDERS_MIN':
      return (w.match(/[GJPQY]/g) || []).length >= c;
    case 'ONLY_LETTER_RANGE': {
      var rLo = p[0].charCodeAt(0), rHi = p[1].charCodeAt(0);
      for (var ri = 0; ri < w.length; ri++) {
        var rc = w.charCodeAt(ri);
        if (rc < rLo || rc > rHi) return false;
      }
      return true;
    }
    case 'EDGE_ALPHA_SPLIT': {
      var s0 = w.charCodeAt(0), e0 = w.charCodeAt(w.length - 1);
      return s0 >= p[0].charCodeAt(0) && s0 <= p[1].charCodeAt(0) &&
             e0 >= p[2].charCodeAt(0) && e0 <= p[3].charCodeAt(0);
    }
    case 'NO_BOT_KB_NO_TWO':
      return !/[ZXCVBNM]/.test(w) && w.indexOf(p[0]) === -1 && w.indexOf(p[1]) === -1;
    case 'NO_PREFIX_AFF':
      return !wcHasKbbiPrefixAffix(w);
    case 'NO_SUFFIX_AFF':
      return !wcHasKbbiSuffixAffix(w);
    case 'NO_AFFIX_BOTH':
      return !wcHasKbbiPrefixAffix(w) && !wcHasKbbiSuffixAffix(w);
    case 'PURE_ROOT_NO_AFFIX':
      return wcIsKbbiRootWord(w);
    case 'PURE_ROOT_CONTAINS':
      return wcIsKbbiRootWord(w) && w.indexOf(p[0]) !== -1;
    case 'PURE_ROOT_STARTS':
      return wcIsKbbiRootWord(w) && w.indexOf(p[0]) === 0;
    case 'PURE_ROOT_ENDS':
      return wcIsKbbiRootWord(w) && w.slice(-p[0].length) === p[0];
    case 'PURE_ROOT_NO_LETTER':
      return wcIsKbbiRootWord(w) && w.indexOf(p[0]) === -1;
    case 'EXACT_SYLLABLES':
      return wcCountSyllables(w) === c;
    case 'EXACT_LENGTH_SYLLABLES':
      return wcCountSyllables(w) === c;
    case 'MIN_SYLLABLES':
      return wcCountSyllables(w) >= c;
    case 'EXACT_SYLLABLES_NO_LETTER':
      return wcCountSyllables(w) === c && w.indexOf(p[0]) === -1;
    default: return false;
  }
}

function wcInlineLettersHtml(mode, badge, groups, tight) {
  var cls = 'wc-inline-letters' + (mode === 'forbid' ? ' forbid' : (mode === 'pick' ? ' pick' : '')) + (tight ? ' tight' : '');
  var text = groups.join('<span class="wc-inline-sep">·</span>');
  return '<span class="wc-inline-tag ' + mode + '">' + badge + '</span><span class="' + cls + '">' + text + '</span>';
}

function wcFormatSfRule(d, tierLabel, isEn) {
  var p = d.params;
  var title = '';
  var sub = '';
  var subHtml = '';
  var tok = d.token || '';
  if (isEn) {
    tok = tok.replace('GENAP', 'EVEN').replace('GANJIL', 'ODD').replace('VOKAL', 'VOWELS')
      .replace('V BEDA', 'DIFF V').replace('JENIS V', 'V TYPE').replace('K-V-K-V', 'C-V-C-V')
      .replace('SAMA', 'SAME').replace('UNIK', 'UNIQUE').replace('PALINDROM', 'PALINDROME')
      .replace(/(\d+)H/g, '$1L').replace(/(\d+)\+? K/g, '$1C');
  }

  switch (d.type) {
    case 'CONTAINS':
      title = isEn ? ('CONTAINS "' + p[0] + '"') : ('MENGANDUNG "' + p[0] + '"');
      sub = isEn ? ('Any valid word containing ' + p[0]) : ('Kata kamus yang memuat "' + p[0] + '" di mana saja');
      break;
    case 'CONTAINS_MIN_LENGTH':
      title = isEn ? ('CONTAINS "' + p[0] + '" (' + d.minL + '+)') : ('ADA "' + p[0] + '" (' + d.minL + '+ HURUF)');
      sub = isEn ? (d.minL + '+ letters containing ' + p[0]) : ('Min. ' + d.minL + ' huruf dan wajib ada huruf ' + p[0]);
      break;
    case 'CONTAINS_ANY':
      title = isEn ? ('CONTAINS ' + p.join(' OR ')) : ('ADA ' + p.join(' ATAU '));
      sub = isEn ? ('Must include at least one: ' + p.join(' / ')) : ('Wajib memuat salah satu: ' + p.join(' / '));
      break;
    case 'CONTAINS_BOTH':
      title = isEn ? ('CONTAINS "' + p[0] + '" & "' + p[1] + '"') : ('ADA "' + p[0] + '" & "' + p[1] + '"');
      sub = isEn ? ('Must include both ' + p[0] + ' and ' + p[1]) : ('Wajib memuat huruf ' + p[0] + ' dan ' + p[1] + ' sekaligus');
      break;
    case 'CONTAINS_ALL_THREE':
      title = isEn ? ('CONTAINS ' + p.join(', ')) : ('ADA ' + p.join(', '));
      sub = isEn ? ('Must include all three: ' + p.join(', ')) : ('Wajib memuat ketiga huruf: ' + p.join(', '));
      break;
    case 'CONTAINS_ALL_FOUR':
      title = isEn ? ('CONTAINS ' + p.join(', ')) : ('ADA ' + p.join(', '));
      sub = isEn ? ('Must include all four: ' + p.join(', ')) : ('Wajib memuat keempat huruf: ' + p.join(', '));
      break;
    case 'CONTAINS_NO_LETTERS': {
      var forb = p.slice(1);
      var forbTitle = forb.length === 1 ? ('"' + forb[0] + '"') : forb.join(', ');
      title = isEn ? ('HAS "' + p[0] + '" · NO ' + forbTitle) : ('ADA "' + p[0] + '" · TANPA ' + forbTitle);
      sub = isEn ? ('Must include "' + p[0] + '" without ' + forb.join(', ')) : ('Ada "' + p[0] + '" & tanpa ' + forb.join(', '));
      break;
    }
    case 'STARTS_WITH':
      title = isEn ? ('STARTS WITH "' + p[0] + '"') : ('AWALAN "' + p[0] + '"');
      sub = isEn ? ('Word must begin with ' + p[0]) : ('Kata valid yang diawali "' + p[0] + '"');
      break;
    case 'ENDS_WITH':
      title = isEn ? ('ENDS WITH "' + p[0] + '"') : ('AKHIRAN "' + p[0] + '"');
      sub = isEn ? ('Word must end in ' + p[0]) : ('Kata valid yang diakhiri "' + p[0] + '"');
      break;
    case 'ENDS_WITH_MIN_LENGTH':
      title = isEn ? ('ENDS "' + p[0] + '" (' + d.minL + '+)') : ('AKHIRAN "' + p[0] + '" (' + d.minL + '+)');
      sub = isEn ? ('Minimum ' + d.minL + ' letters ending in ' + p[0]) : ('Min. ' + d.minL + ' huruf dan berakhiran "' + p[0] + '"');
      break;
    case 'STARTS_AND_ENDS':
      var cfLenTag = d.minL >= 7 ? (' (' + d.minL + '+)') : '';
      title = isEn ? ('STARTS "' + p[0] + '" · ENDS "' + p[1] + '"' + cfLenTag) : ('AWAL "' + p[0] + '" · AKHIR "' + p[1] + '"' + cfLenTag);
      sub = isEn ? (d.minL + '+ letters starting ' + p[0] + ' & ending ' + p[1]) : ('Min. ' + d.minL + ' huruf, awalan ' + p[0] + ' & akhiran ' + p[1]);
      break;
    case 'INFIX':
      title = isEn ? ('MIDDLE HAS "' + p[0] + '"') : ('TENGAH ADA "' + p[0] + '"');
      sub = isEn ? ('Contains "' + p[0] + '" inside (not start/end)') : ('Memuat "' + p[0] + '" di tengah (bukan awal/akhir)');
      break;
    case 'EXACT_LENGTH':
      title = isEn ? (d.exactL + ' LETTERS EXACTLY') : ('TEPAT ' + d.exactL + ' HURUF');
      sub = isEn ? ('Must be exactly ' + d.exactL + ' letters') : ('Panjang kata harus pas ' + d.exactL + ' huruf');
      break;
    case 'MAX_LENGTH':
      title = isEn ? ('MAX ' + d.maxL + ' LETTERS') : ('MAKSIMAL ' + d.maxL + ' HURUF');
      sub = isEn ? ('Short word: 3–' + d.maxL + ' letters only') : ('Kata singkat: 3 sampai ' + d.maxL + ' huruf saja');
      break;
    case 'MIN_LENGTH':
      title = isEn ? (d.minL + '+ LETTERS LONG') : ('MINIMAL ' + d.minL + ' HURUF');
      sub = isEn ? ('At least ' + d.minL + ' letters long') : ('Panjang kata minimal ' + d.minL + ' huruf');
      break;
    case 'LENGTH_RANGE':
      title = isEn ? (d.minL + ' OR ' + d.maxL + ' LETTERS') : (d.minL + ' ATAU ' + d.maxL + ' HURUF');
      sub = isEn ? ('Must be ' + d.minL + '–' + d.maxL + ' letters long') : ('Panjang kata hanya ' + d.minL + ' atau ' + d.maxL + ' huruf');
      break;
    case 'EVEN_LENGTH': {
      var evMin = Math.max(4, d.minL || 4);
      if (evMin % 2 === 1) evMin += 1;
      title = isEn ? 'EVEN LETTER COUNT' : 'JUMLAH HURUF GENAP';
      sub = isEn
        ? (evMin + ', ' + (evMin + 2) + ', ' + (evMin + 4) + ', or ' + (evMin + 6) + '+ letters long')
        : ('Panjang kata ' + evMin + ', ' + (evMin + 2) + ', ' + (evMin + 4) + ', atau ' + (evMin + 6) + '+ huruf');
      break;
    }
    case 'ODD_LENGTH': {
      var odMin = Math.max(3, d.minL || 3);
      if (odMin % 2 === 0) odMin += 1;
      title = isEn ? 'ODD LETTER COUNT' : 'JUMLAH HURUF GANJIL';
      sub = isEn
        ? (odMin + ', ' + (odMin + 2) + ', ' + (odMin + 4) + ', or ' + (odMin + 6) + '+ letters long')
        : ('Panjang kata ' + odMin + ', ' + (odMin + 2) + ', ' + (odMin + 4) + ', atau ' + (odMin + 6) + '+ huruf');
      break;
    }
    case 'MIN_LENGTH_STARTS':
      title = isEn ? (d.minL + '+ · STARTS "' + p[0] + '"') : (d.minL + '+ HURUF · AWAL "' + p[0] + '"');
      sub = isEn ? ('At least ' + d.minL + ' letters starting with ' + p[0]) : ('Min. ' + d.minL + ' huruf yang diawali "' + p[0] + '"');
      break;
    case 'NO_LETTER':
      title = isEn ? ('NO LETTER "' + p[0] + '"') : ('TANPA HURUF "' + p[0] + '"');
      sub = isEn ? (d.minL + '+ letters with zero ' + p[0]) : ('Min. ' + d.minL + ' huruf tanpa satu pun huruf ' + p[0]);
      break;
    case 'MIN_LENGTH_NO_LETTER':
      title = isEn ? (d.minL + '+ · NO "' + p[0] + '"') : (d.minL + '+ HURUF · TANPA "' + p[0] + '"');
      sub = isEn ? ('Long word (' + d.minL + '+) without ' + p[0]) : ('Kata panjang min. ' + d.minL + ' huruf tanpa huruf ' + p[0]);
      break;
    case 'NO_TWO_LETTERS':
    case 'NO_THREE_LETTERS':
      title = isEn ? ('NO ' + p.join(', ') + ' (' + d.minL + '+)') : ('TANPA ' + p.join(', ') + ' (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters avoiding ' + p.join(', ')) : ('Min. ' + d.minL + ' huruf tanpa huruf ' + p.join(', '));
      break;
    case 'STARTS_VOWEL':
      title = isEn ? 'STARTS WITH VOWEL' : 'AWALAN HURUF VOKAL';
      sub = isEn ? (d.minL + '+ letters starting with A/E/I/O/U') : ('Min. ' + d.minL + ' huruf diawali A / I / U / E / O');
      break;
    case 'ENDS_VOWEL':
      title = isEn ? 'ENDS WITH VOWEL' : 'AKHIRAN HURUF VOKAL';
      sub = isEn ? (d.minL + '+ letters ending with A/E/I/O/U') : ('Min. ' + d.minL + ' huruf diakhiri A / I / U / E / O');
      break;
    case 'CONSECUTIVE_VOWELS':
      title = isEn ? '2 VOWELS TOGETHER' : '2 VOKAL BERDAMPINGAN';
      sub = isEn ? 'Two vowels side by side anywhere in the word' : 'Ada 2 huruf vokal yang bersebelahan di dalam kata';
      break;
    case 'MIN_VOWELS':
      title = isEn ? (d.cnt + '+ VOWELS') : ('MINIMAL ' + d.cnt + ' VOKAL');
      sub = isEn ? ('At least ' + d.cnt + ' vowels (A/E/I/O/U)') : ('Wajib punya minimal ' + d.cnt + ' huruf vokal');
      break;
    case 'EXACT_VOWELS':
      title = isEn ? ('EXACTLY ' + d.cnt + ' VOWEL' + (d.cnt > 1 ? 'S' : '')) : ('TEPAT ' + d.cnt + ' VOKAL (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters with exactly ' + d.cnt + ' vowel(s)') : ('Min. ' + d.minL + ' huruf dengan tepat ' + d.cnt + ' huruf vokal');
      break;
    case 'DISTINCT_VOWELS':
      title = isEn ? (d.cnt + ' DIFFERENT VOWELS') : (d.cnt + ' VOKAL BERBEDA');
      sub = isEn ? ('Use at least ' + d.cnt + ' unique vowels') : ('Min. ' + d.minL + ' huruf dengan ' + d.cnt + ' jenis vokal berbeda');
      break;
    case 'STARTS_AND_ENDS_VOWEL':
      title = isEn ? 'STARTS & ENDS VOWEL' : 'AWAL & AKHIR VOKAL';
      sub = isEn ? (d.minL + '+ letters starting & ending in vowel') : ('Min. ' + d.minL + ' huruf, awalan & akhiran vokal');
      break;
    case 'DOUBLE_VOWEL':
      title = isEn ? 'DOUBLE VOWEL' : 'VOKAL KEMBAR';
      sub = isEn ? 'Two identical vowels side by side (AA/EE/OO)' : '2 vokal sama dempet (AA/EE/OO)';
      break;
    case 'EQUAL_VOWELS_CONSONANTS':
      title = isEn ? 'VOWELS = CONSONANTS' : 'VOKAL = KONSONAN';
      sub = isEn ? (d.minL + '+ letters with equal vowels & consonants') : ('Min. ' + d.minL + ' huruf, jumlah vokal sama persis dengan konsonan');
      break;
    case 'NO_CONSECUTIVE_VOWELS':
      title = isEn ? ('NO VOWELS TOUCHING (' + d.minL + '+)') : ('VOKAL TIDAK BERDEMPET (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters with no adjacent vowels') : ('Min. ' + d.minL + ' huruf tanpa 2 vokal bersebelahan');
      break;
    case 'SINGLE_VOWEL_TYPE':
      title = isEn ? ('ONLY 1 VOWEL TYPE (' + d.minL + '+)') : ('HANYA 1 JENIS VOKAL (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters using just one vowel letter') : ('Min. ' + d.minL + ' huruf, seluruh huruf vokalnya wajib satu jenis sama');
      break;
    case 'MORE_VOWELS_THAN_CONSONANTS':
      title = isEn ? 'MORE VOWELS THAN CONS.' : 'VOKAL > KONSONAN';
      sub = isEn ? (d.minL + '+ letters with more vowels than consonants') : 'Vokal lebih banyak (mis. BUAYA, SUARA)';
      break;
    case 'STARTS_TWO_CONSONANTS':
      title = isEn ? 'STARTS 2 CONSONANTS' : 'AWAL 2 KONSONAN';
      sub = isEn ? 'First two letters must be consonants' : 'Dua huruf pertama kata wajib huruf konsonan';
      break;
    case 'STARTS_AND_ENDS_CONSONANT':
      title = isEn ? 'STARTS & ENDS CONSONANT' : 'AWAL & AKHIR KONSONAN';
      sub = isEn ? (d.minL + '+ letters starting & ending consonant') : ('Min. ' + d.minL + ' huruf, awalan & akhiran konsonan');
      break;
    case 'EXACT_CONSONANTS':
      title = isEn ? ('EXACTLY ' + d.cnt + ' CONSONANTS') : ('TEPAT ' + d.cnt + ' KONSONAN');
      sub = isEn ? (d.minL + '+ letters with ' + d.cnt + ' consonants') : ('Min. ' + d.minL + ' huruf dengan tepat ' + d.cnt + ' konsonan');
      break;
    case 'ENDS_TWO_CONSONANTS':
      title = isEn ? 'ENDS 2 CONSONANTS' : 'AKHIR 2 KONSONAN';
      sub = isEn ? 'Last two letters must be consonants' : 'Dua huruf terakhir kata wajib huruf konsonan';
      break;
    case 'MIN_CONSONANTS':
      title = isEn ? (d.cnt + '+ CONSONANTS') : ('MINIMAL ' + d.cnt + ' KONSONAN');
      sub = isEn ? ('Must contain at least ' + d.cnt + ' consonants') : ('Wajib memuat minimal ' + d.cnt + ' huruf konsonan');
      break;
    case 'NO_CONSECUTIVE_CONSONANTS':
      title = isEn ? 'NO CONSONANTS TOUCHING' : 'KONSONAN TAK DEMPET';
      sub = isEn ? (d.minL + '+ letters without adjacent consonants') : 'Tanpa 2 konsonan bersebelahan';
      break;
    case 'DOUBLE_CONSONANT':
      title = isEn ? 'DOUBLE CONSONANT' : 'KONSONAN KEMBAR';
      sub = isEn ? 'Two identical consonants side by side (TT/LL)' : '2 konsonan sama dempet (GG/LL/SS)';
      break;
    case 'CONSONANT_CLUSTER':
      title = isEn ? '3 CONSONANTS IN A ROW' : '3 KONSONAN DEMPET';
      sub = isEn ? 'Three consecutive consonants anywhere' : '3 konsonan berderet tanpa vokal';
      break;
    case 'ALTERNATING_VC':
      title = isEn ? ('ALTERNATING V/C (' + d.minL + '+)') : ('SELANG-SELING K/V (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters alternating vowel & consonant') : ('Min. ' + d.minL + ' huruf bergantian konsonan & vokal');
      break;
    case 'SECOND_LETTER':
      title = isEn ? ('2ND LETTER IS "' + p[0] + '"') : ('HURUF KE-2 "' + p[0] + '"');
      sub = isEn ? (d.minL + '+ letters with ' + p[0] + ' as 2nd letter') : ('Min. ' + d.minL + ' huruf dengan huruf kedua adalah ' + p[0]);
      break;
    case 'THIRD_LETTER':
      title = isEn ? ('3RD LETTER IS "' + p[0] + '"') : ('HURUF KE-3 "' + p[0] + '"');
      sub = isEn ? (d.minL + '+ letters with ' + p[0] + ' as 3rd letter') : ('Min. ' + d.minL + ' huruf dengan huruf ketiga adalah ' + p[0]);
      break;
    case 'SECOND_TO_LAST_LETTER':
      title = isEn ? ('2ND-TO-LAST IS "' + p[0] + '"') : ('KE-2 DARI AKHIR "' + p[0] + '"');
      sub = isEn ? (d.minL + '+ letters with ' + p[0] + ' right before the end') : ('Tepat sebelum huruf akhir = ' + p[0]);
      break;
    case 'MIDDLE_LETTER':
      title = isEn ? ('MIDDLE LETTER IS "' + p[0] + '"') : ('HURUF TENGAH "' + p[0] + '"');
      sub = isEn ? ('Odd word (' + d.minL + '+) with ' + p[0] + ' dead center') : ('Kata ganjil (' + d.minL + '+) dengan huruf tengah persis ' + p[0]);
      break;
    case 'REPEATED_LETTER_MIN':
      title = isEn ? ('LETTER USED ' + d.cnt + '+ TIMES') : ('1 HURUF MIN. ' + d.cnt + ' KALI');
      sub = isEn ? ('Same letter appears ' + d.cnt + '+ times') : ('Ada satu huruf yang muncul ' + d.cnt + ' kali atau lebih');
      break;
    case 'UNIQUE_LETTERS':
      title = isEn ? ('ALL UNIQUE (' + d.minL + '+)') : ('SEMUA HURUF UNIK (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters with zero duplicates') : ('Min. ' + d.minL + ' huruf tanpa ada huruf berulang');
      break;
    case 'REPEATED_SPECIFIC_LETTER':
      title = isEn ? ('AT LEAST ' + d.cnt + ' "' + p[0] + '"s') : ('MINIMAL ' + d.cnt + ' HURUF "' + p[0] + '"');
      sub = isEn ? ('Letter ' + p[0] + ' appears ' + d.cnt + '+ times') : ('Huruf ' + p[0] + ' muncul ' + d.cnt + ' kali atau lebih');
      break;
    case 'LETTER_BEFORE_LETTER':
      title = isEn ? ('"' + p[0] + '" BEFORE "' + p[1] + '"') : ('"' + p[0] + '" SEBELUM "' + p[1] + '"');
      sub = isEn ? (d.minL + '+ letters with ' + p[0] + ' earlier than ' + p[1]) : ('Min. ' + d.minL + ' huruf, ' + p[0] + ' muncul sebelum ' + p[1]);
      break;
    case 'ALPHABETICAL_PAIR':
      title = isEn ? 'ABC NEIGHBOR PAIR' : '2 HURUF URUT ABJAD';
      sub = isEn ? '2 adjacent alphabet letters (ST, DE, HI, NO)' : '2 huruf dempet urut abjad (AB, DE, NO, ST)';
      break;
    case 'SCRABBLE_SCORE_MIN':
      title = isEn ? (d.cnt + '+ SCRABBLE POINTS') : ('SKOR SCRABBLE ' + d.cnt + '+');
      sub = isEn ? ('High-value word scoring ' + d.cnt + '+ pts') : ('Kata bernilai tinggi (minimal ' + d.cnt + ' poin huruf)');
      break;
    case 'DOUBLE_LETTERS':
      title = isEn ? 'DOUBLE LETTERS' : 'HURUF KEMBAR';
      sub = isEn ? 'Two identical letters side by side' : '2 huruf sama dempet (AA/LL/SS)';
      break;
    case 'SAME_START_END':
      title = isEn ? ('SAME START & END (' + d.minL + '+)') : ('AWAL & AKHIR SAMA (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters starting & ending same letter') : ('Min. ' + d.minL + ' huruf, huruf pertama & terakhir harus sama');
      break;
    case 'PALINDROME_OR_MIN_LENGTH':
      title = isEn ? ('PALINDROME OR ' + d.cnt + '+') : ('PALINDROM ATAU ' + d.cnt + '+ HURUF');
      sub = isEn ? ('Reads same backwards, or ' + d.cnt + '+ letters') : ('Sama dibaca dari belakang atau minimal ' + d.cnt + ' huruf');
      break;
    case 'TWO_DOUBLE_LETTERS':
      title = isEn ? 'TWO DOUBLE LETTERS' : '2 PASANG HURUF KEMBAR';
      sub = isEn ? 'Contains at least two double-letter pairs' : 'Memuat minimal 2 pasang huruf kembar berdempetan (AA/EE/GG)';
      break;
    case 'FIRST_HALF_ALPHABET':
      title = isEn ? ('ONLY LETTERS A–M (' + d.minL + '+)') : ('HANYA HURUF A–M (' + d.minL + '+)');
      sub = isEn ? ('ALLOW: A B C D E F G H I J K L M (' + d.minL + '+)') : ('BOLEH: A B C D E F G H I J K L M (' + d.minL + '+)');
      subHtml = wcInlineLettersHtml('allow', isEn ? 'ALLOW' : 'BOLEH', ['ABCDEFGHIJKLM'], false);
      break;
    case 'SECOND_HALF_ALPHABET':
      title = isEn ? ('ONLY LETTERS N–Z (' + d.minL + '+)') : ('HANYA HURUF N–Z (' + d.minL + '+)');
      sub = isEn ? ('ALLOW: N O P Q R S T U V W X Y Z (' + d.minL + '+)') : ('BOLEH: N O P Q R S T U V W X Y Z (' + d.minL + '+)');
      subHtml = wcInlineLettersHtml('allow', isEn ? 'ALLOW' : 'BOLEH', ['NOPQRSTUVWXYZ'], false);
      break;
    case 'TOP_KEYBOARD_ROW':
      title = isEn ? ('TOP KEYBOARD ROW (' + d.minL + '+)') : (d.minL > 4 ? ('BARIS ATAS KEYBOARD (' + d.minL + '+)') : 'BARIS ATAS KEYBOARD SAJA');
      sub = isEn ? ('TOP ROW: Q W E R T Y U I O P (' + d.minL + '+)') : ('BARIS ATAS: Q W E R T Y U I O P (' + d.minL + '+)');
      subHtml = wcInlineLettersHtml('allow', isEn ? 'TOP' : 'ATAS', ['QWERTYUIOP'], false);
      break;
    case 'MID_KEYBOARD_ROW':
      title = isEn ? ('MIDDLE KEYBOARD ROW (' + d.minL + '+)') : ('BARIS TENGAH KEYBOARD (' + d.minL + '+)');
      sub = isEn ? ('MID ROW: A S D F G H J K L (' + d.minL + '+)') : ('BARIS TENGAH: A S D F G H J K L (' + d.minL + '+)');
      subHtml = wcInlineLettersHtml('allow', isEn ? 'MID' : 'TENGAH', ['ASDFGHJKL'], false);
      break;
    case 'LEFT_HAND_KB':
      title = isEn ? ('LEFT-HAND KEYBOARD (' + d.minL + '+)') : ('TANGAN KIRI KEYBOARD (' + d.minL + '+)');
      sub = isEn ? ('LEFT: QWERT · ASDFG · ZXCVB (' + d.minL + '+)') : ('KIRI: QWERT · ASDFG · ZXCVB (' + d.minL + '+)');
      subHtml = wcInlineLettersHtml('allow', isEn ? 'LEFT' : 'KIRI', ['QWERT', 'ASDFG', 'ZXCVB'], false);
      break;
    case 'RIGHT_HAND_KB':
      title = isEn ? ('RIGHT-HAND KEYBOARD (' + d.minL + '+)') : ('TANGAN KANAN KEYBOARD (' + d.minL + '+)');
      sub = isEn ? ('RIGHT: YUIOP · HJKL · NM (' + d.minL + '+)') : ('KANAN: YUIOP · HJKL · NM (' + d.minL + '+)');
      subHtml = wcInlineLettersHtml('allow', isEn ? 'RIGHT' : 'KANAN', ['YUIOP', 'HJKL', 'NM'], false);
      break;
    case 'ALPHA_DESCENDING':
      title = isEn ? ('REVERSE ALPHA ORDER (' + d.minL + '+)') : ('ABJAD MUNDUR Z→A (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters strictly in Z→A order') : 'Urutan huruf mundur Z→A (mis. PONI, YOGA)';
      break;
    case 'ONLY_ONE_SPECIFIC_VOWEL':
      title = isEn ? ('ONLY VOWEL "' + p[0] + '" (' + d.minL + '+)') : ('HANYA VOKAL "' + p[0] + '" (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters using only "' + p[0] + '" as vowel') : ('Min. ' + d.minL + ' huruf, semua vokalnya wajib huruf "' + p[0] + '" saja');
      break;
    case 'EXACT_LENGTH_EQ_VC':
      title = isEn ? (d.exactL + ' LETTERS · VOWELS = CONS.') : (d.exactL + ' HURUF · VOKAL = KONSONAN');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters with equal vowels & consonants') : ('Pas ' + d.exactL + ' huruf dengan jumlah vokal sama persis dengan konsonan');
      break;
    case 'POS_PAIR_SAME':
      title = isEn ? ('LETTER #' + p[0] + ' = #' + p[1] + ' (' + d.minL + '+)') : ('HURUF KE-' + p[0] + ' & KE-' + p[1] + ' SAMA (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters with position ' + p[0] + ' & ' + p[1] + ' identical') : ('Min. ' + d.minL + ' huruf dengan huruf ke-' + p[0] + ' dan ke-' + p[1] + ' harus sama');
      break;
    case 'POS_SECOND_EQ_END':
      title = isEn ? ('2ND = LAST LETTER (' + d.minL + '+)') : ('KE-2 = HURUF AKHIR (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters with 2nd & final letter identical') : 'Huruf ke-2 dan huruf akhir harus sama';
      break;
    case 'REPEATED_TYPES_MIN':
      title = isEn ? (d.cnt + ' LETTERS USED 2×+') : (d.cnt + ' HURUF MUNCUL 2×+');
      sub = isEn ? ('At least ' + d.cnt + ' distinct letters appear twice or more') : ('Ada ' + d.cnt + ' huruf berbeda muncul 2×+');
      break;
    case 'NO_FOUR_LETTERS':
      title = isEn ? ('NO ' + p.join(', ') + ' (' + d.minL + '+)') : ('TANPA ' + p.join(', ') + ' (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters without ' + p.join(', ')) : ('Min. ' + d.minL + ' huruf tanpa satu pun huruf ' + p.join(', '));
      break;
    case 'PURE_PALINDROME': {
      var palPat = d.minL >= 5 ? 'ABCBA' : 'ABBA / ABCBA';
      title = isEn ? ('PALINDROME (' + d.minL + '+)') : ('PALINDROM (' + d.minL + '+)');
      sub = isEn ? ('Reads identical backwards (' + palPat + ')') : 'Dibaca sama depan-belakang (mis. KATAK)';
      break;
    }
    case 'SUB_PALINDROME': {
      var subPalPat = d.cnt >= 5 ? '···ABCBA···' : '···ABBA···';
      title = isEn ? ('CONTAINS ' + d.cnt + '+ PALINDROME') : ('ADA PALINDROM ' + d.cnt + '+');
      sub = isEn ? (d.minL + '+ letters with a ' + d.cnt + '+ letter palindrome inside (' + subPalPat + ')') : ('Ada bagian palindrom ' + d.cnt + '+ (' + subPalPat + ')');
      break;
    }
    case 'SEMORDNILAP':
      title = isEn ? ('REVERSE = OTHER WORD (' + d.minL + '+)') : ('DIBALIK JADI KATA LAIN (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters forming a different word reversed (ABCD → DCBA)') : ('Min. ' + d.minL + ' huruf: dibalik jadi kata lain (ABCD → DCBA)');
      break;
    case 'MIRROR_EDGES': {
      var mirPat = d.cnt === 2 ? 'AB···BA' : 'ABC···CBA';
      title = isEn ? (d.cnt + ' MIRRORED EDGE LETTERS (' + d.minL + '+)') : (d.cnt + ' HURUF AWAL = BALIKAN AKHIR (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters where first ' + d.cnt + ' mirror the last ' + d.cnt + ' (' + mirPat + ')') : ('Min. ' + d.minL + ' huruf, ' + d.cnt + ' huruf awal = kebalikan ' + d.cnt + ' huruf akhir (' + mirPat + ')');
      break;
    }
    case 'REPEAT_EDGES': {
      var repPat = d.cnt === 2 ? 'AB···AB' : 'ABC···ABC';
      title = isEn ? (d.cnt + ' MATCHING EDGE LETTERS (' + d.minL + '+)') : (d.cnt + ' AWAL = ' + d.cnt + ' AKHIR (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters starting and ending with same ' + d.cnt + ' letters (' + repPat + ')') : (d.cnt + ' huruf awal & akhir sama (' + repPat + ')');
      break;
    }
    case 'HALVES_REPEAT':
      title = isEn ? ('FIRST HALF = SECOND (' + d.minL + '+)') : ('SEPARUH AWAL = AKHIR (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ even letters: first half equals second half (ABC·ABC)') : 'Separuh awal = akhir (ABC·ABC)';
      break;
    case 'VOWEL_PALINDROME': {
      var vPalPat = d.cnt >= 5 ? 'A·I·U·I·A' : 'A·I·I·A';
      title = isEn ? ('VOWEL PALINDROME (' + d.cnt + '+)') : ('VOKAL PALINDROM (' + d.cnt + '+ VOKAL)');
      sub = isEn ? (d.cnt + '+ vowels (2+ types) symmetrical left-to-right (' + vPalPat + ')') : ('Min. ' + d.cnt + ' vokal (2+ jenis), urutan vokal simetris (' + vPalPat + ')');
      break;
    }
    case 'CONS_PALINDROME': {
      var cPalPat = d.cnt >= 5 ? 'K·T·M·T·K' : 'K·T·T·K';
      title = isEn ? ('CONSONANT PALINDROME (' + d.cnt + '+)') : ('KONSONAN PALINDROM (' + d.cnt + '+)');
      sub = isEn ? (d.cnt + '+ consonants (2+ types) symmetrical left-to-right (' + cPalPat + ')') : ('Min. ' + d.cnt + ' konsonan (2+ jenis), urutan konsonan simetris (' + cPalPat + ')');
      break;
    }
    case 'REPEATED_VOWEL_ANY':
      title = isEn ? 'SAME VOWEL USED 2×+' : 'VOKAL SAMA 2×+';
      sub = isEn ? 'At least one vowel appears two or more times' : 'Ada 1 vokal muncul 2 kali atau lebih';
      break;
    case 'REPEATED_CONS_ANY':
      title = isEn ? 'SAME CONSONANT USED 2×+' : 'KONSONAN SAMA 2×+';
      sub = isEn ? 'At least one consonant appears two or more times' : 'Ada 1 konsonan muncul 2 kali atau lebih';
      break;
    case 'STARTS_CONSONANT':
      title = isEn ? 'STARTS WITH CONSONANT' : 'AWALAN KONSONAN';
      sub = isEn ? 'First letter must be a consonant (not A/E/I/O/U)' : 'Huruf pertama bukan A / I / U / E / O';
      break;
    case 'MORE_CONS_THAN_VOWELS':
      title = isEn ? 'CONSONANTS > VOWELS' : 'KONSONAN > VOKAL';
      sub = isEn ? 'Must have strictly more consonants than vowels' : 'Jumlah konsonan lebih banyak dari vokal';
      break;
    case 'CONSONANT_CLUSTER_2':
      title = isEn ? '2 ADJACENT CONSONANTS' : '2 KONSONAN DEMPET';
      sub = isEn ? 'Contains at least two consonants side by side' : 'Ada 2 konsonan bersebelahan tanpa vokal';
      break;
    case 'EVEN_VOWELS':
      title = isEn ? 'EVEN VOWEL COUNT' : 'JUMLAH VOKAL GENAP';
      sub = isEn ? 'Total number of vowels must be even (2, 4, 6...)' : 'Total huruf vokal genap (2, 4, 6...)';
      break;
    case 'ODD_VOWELS':
      title = isEn ? 'ODD VOWEL COUNT' : 'JUMLAH VOKAL GANJIL';
      sub = isEn ? 'Total number of vowels must be odd (1, 3, 5...)' : 'Total huruf vokal ganjil (1, 3, 5...)';
      break;
    case 'START_LT_END':
      title = isEn ? 'FIRST < LAST LETTER (A→Z)' : 'ABJAD AWAL < AKHIR';
      sub = isEn ? 'First letter is closer to A than the last letter' : 'Huruf awal lebih dekat A dari huruf akhir';
      break;
    case 'START_GT_END':
      title = isEn ? 'FIRST > LAST LETTER (Z→A)' : 'ABJAD AWAL > AKHIR';
      sub = isEn ? 'First letter is closer to Z than the last letter' : 'Huruf awal lebih dekat Z dari huruf akhir';
      break;
    case 'VOWELS_EVEN_POS':
      title = isEn ? ('VOWELS ON EVEN POS (' + d.minL + '+)') : ('VOKAL DI POSISI GENAP (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters with all vowels only at positions 2, 4, 6...') : ('Min. ' + d.minL + ' huruf, semua vokal (min. ' + d.cnt + ') hanya di urutan ke-2, 4, 6...');
      break;
    case 'VOWELS_ODD_POS':
      title = isEn ? ('VOWELS ON ODD POS (' + d.minL + '+)') : ('VOKAL DI POSISI GANJIL (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters with all vowels only at positions 1, 3, 5...') : ('Min. ' + d.minL + ' huruf, semua vokal (min. ' + d.cnt + ') hanya di urutan ke-1, 3, 5...');
      break;
    case 'NO_TOP_KB_ROW':
      title = isEn ? ('NO TOP KB ROW (' + d.minL + '+)') : ('TANPA BARIS ATAS KB (' + d.minL + '+)');
      sub = isEn ? ('FORBID: Q W E R T Y U I O P (' + d.minL + '+)') : ('DILARANG: Q W E R T Y U I O P (' + d.minL + '+)');
      subHtml = wcInlineLettersHtml('forbid', isEn ? 'FORBID' : 'DILARANG', ['QWERTYUIOP'], false);
      break;
    case 'NO_MID_KB_ROW':
      title = isEn ? ('NO MIDDLE KB ROW (' + d.minL + '+)') : ('TANPA BARIS TENGAH KB (' + d.minL + '+)');
      sub = isEn ? ('FORBID: A S D F G H J K L (' + d.minL + '+)') : ('DILARANG: A S D F G H J K L (' + d.minL + '+)');
      subHtml = wcInlineLettersHtml('forbid', isEn ? 'FORBID' : 'DILARANG', ['ASDFGHJKL'], false);
      break;
    case 'NO_BOT_KB_ROW':
      title = isEn ? ('NO BOTTOM KB ROW (' + d.minL + '+)') : ('TANPA BARIS BAWAH KB (' + d.minL + '+)');
      sub = isEn ? ('FORBID: Z X C V B N M (' + d.minL + '+)') : ('DILARANG: Z X C V B N M (' + d.minL + '+)');
      subHtml = wcInlineLettersHtml('forbid', isEn ? 'FORBID' : 'DILARANG', ['ZXCVBNM'], false);
      break;
    case 'ALT_HAND_KB':
      title = isEn ? ('ALTERNATING HANDS KB (' + d.minL + '+)') : ('KETIK KIRI-KANAN BERGANTIAN (' + d.minL + '+)');
      sub = isEn ? ('ALT L (QWERT·ASDFG·ZXCVB) / R (YUIOP·HJKL·NM), ' + d.minL + '+') : ('GANTIAN KIRI (QWERT·ASDFG·ZXCVB) / KANAN (YUIOP·HJKL·NM), ' + d.minL + '+');
      subHtml = '<span class="wc-inline-tag left">' + (isEn ? 'L' : 'KIRI') + '</span><span class="wc-inline-letters tight">QWERT·ASDFG·ZXCVB</span> <span class="wc-inline-sep"><i class="fa-solid fa-arrows-left-right"></i></span> <span class="wc-inline-tag right">' + (isEn ? 'R' : 'KANAN') + '</span><span class="wc-inline-letters tight">YUIOP·HJKL·NM</span>';
      break;
    case 'START_ADJACENT_END':
      title = isEn ? ('ADJACENT START & END (' + d.minL + '+)') : ('AWAL & AKHIR BERSEBELAHAN (A–Z) (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters: first & last letters are A–Z neighbors') : ('Min. ' + d.minL + ' huruf: huruf pertama & terakhir bersebelahan di abjad (mis. A···B, S···R)');
      break;
    case 'REVERSE_ALPHA_PAIR':
      title = isEn ? ('REVERSE ALPHA PAIR (' + d.minL + '+)') : ('PASANGAN ABJAD MUNDUR (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters with two adjacent letters in Z→A order') : ('Min. ' + d.minL + ' huruf memuat 2 huruf bersebelahan yang mundur 1 tingkat di abjad');
      break;
    case 'CONSEC_ALPHA_PAIRS_MIN':
      title = isEn ? (d.cnt + '+ CONSECUTIVE ALPHA PAIRS') : (d.cnt + '+ PASANG ABJAD BERURUTAN');
      sub = isEn ? ('Contains at least ' + d.cnt + ' forward A→Z neighbor pairs') : ('Memuat minimal ' + d.cnt + ' pasangan huruf yang berurutan maju di abjad A–Z');
      break;
    case 'CONSEC_ALPHA_3':
      title = isEn ? '3 CONSECUTIVE ALPHA LETTERS' : '3 HURUF ABJAD BERURUTAN';
      sub = isEn ? 'Contains 3 straight sequential letters in A→Z order' : 'Memuat 3 huruf berturut-turut yang langsung berurutan di abjad A–Z';
      break;
    case 'ONLY_A_TO_J':
      title = isEn ? ('ONLY LETTERS A–J (' + d.minL + '+)') : ('HANYA HURUF A–J (' + d.minL + '+)');
      sub = isEn ? ('ALLOW: A B C D E F G H I J (' + d.minL + '+)') : ('BOLEH: A B C D E F G H I J (' + d.minL + '+)');
      subHtml = wcInlineLettersHtml('allow', isEn ? 'ALLOW' : 'BOLEH', ['ABCDEFGHIJ'], false);
      break;
    case 'ONLY_K_TO_Z':
      title = isEn ? ('ONLY LETTERS K–Z (' + d.minL + '+)') : ('HANYA HURUF K–Z (' + d.minL + '+)');
      sub = isEn ? ('ALLOW: K L M N O P Q R S T U V W X Y Z (' + d.minL + '+)') : ('BOLEH: K L M N O P Q R S T U V W X Y Z (' + d.minL + '+)');
      subHtml = wcInlineLettersHtml('allow', isEn ? 'ALLOW' : 'BOLEH', ['KLMNOPQRSTUVWXYZ'], true);
      break;
    case 'VOWELS_ALPHA_ASC':
      title = isEn ? ('VOWELS A→U ORDER (' + d.cnt + '+)') : ('URUTAN VOKAL MENAIK A→U (' + d.cnt + '+)');
      sub = isEn ? (d.cnt + '+ vowels (2+ types) appearing in A→E→I→O→U order') : ('Min. ' + d.cnt + ' vokal (min. 2 jenis) dengan urutan vokal maju dari A ke U');
      break;
    case 'VOWELS_ALPHA_DESC':
      title = isEn ? ('VOWELS U→A ORDER (' + d.cnt + '+)') : ('URUTAN VOKAL MENURUN U→A (' + d.cnt + '+)');
      sub = isEn ? (d.cnt + '+ vowels (2+ types) appearing in U→O→I→E→A order') : ('Min. ' + d.cnt + ' vokal (min. 2 jenis) dengan urutan vokal mundur dari U ke A');
      break;
    case 'EXACT_CONSONANTS_MINL':
      title = isEn ? ('EXACTLY ' + d.cnt + ' CONSONANTS (' + d.minL + '+)') : ('TEPAT ' + d.cnt + ' KONSONAN (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters with exactly ' + d.cnt + ' consonants') : ('Min. ' + d.minL + ' huruf dengan jumlah konsonan pas ' + d.cnt + ' huruf');
      break;
    case 'CONS_CLUSTERS_MIN':
      title = isEn ? (d.cnt + '+ CONSONANT GROUPS') : (d.cnt + '+ KELOMPOK KONSONAN');
      sub = isEn ? ('At least ' + d.cnt + ' separate clusters of 2+ consonants') : ('Min. ' + d.cnt + ' kelompok konsonan dempet terpisah vokal');
      break;
    case 'UNIQUE_CONSONANTS':
      title = isEn ? ('ALL CONSONANTS UNIQUE (' + d.cnt + '+)') : ('KONSONAN UNIK (' + d.cnt + '+)');
      sub = isEn ? (d.cnt + '+ consonants with no repeated consonant letter') : ('Min. ' + d.cnt + ' konsonan & semua konsonan berbeda');
      break;
    case 'UNIQUE_VOWELS':
      title = isEn ? ('ALL VOWELS UNIQUE (' + d.cnt + '+)') : ('VOKAL UNIK (' + d.cnt + '+ VOKAL)');
      sub = isEn ? (d.cnt + '+ vowels with no repeated vowel letter') : ('Min. ' + d.cnt + ' vokal & semua vokal berbeda');
      break;
    case 'STARTS_THREE_CONSONANTS':
      title = isEn ? 'STARTS WITH 3 CONSONANTS' : 'AWAL 3 KONSONAN';
      sub = isEn ? 'First three letters must all be consonants' : '3 huruf awal konsonan (mis. STRUKTUR)';
      break;
    case 'CONS_ALPHA_ASC':
      title = isEn ? ('CONSONANTS A→Z ORDER (' + d.cnt + '+)') : ('URUTAN KONSONAN MENAIK (' + d.cnt + '+)');
      sub = isEn ? (d.cnt + '+ consonants strictly in A→Z order') : ('Min. ' + d.cnt + ' konsonan dengan urutan konsonan maju dari A ke Z');
      break;
    case 'CONS_ALPHA_DESC':
      title = isEn ? ('CONSONANTS Z→A ORDER (' + d.cnt + '+)') : ('URUTAN KONSONAN MENURUN (' + d.cnt + '+)');
      sub = isEn ? (d.cnt + '+ consonants strictly in Z→A order') : ('Min. ' + d.cnt + ' konsonan dengan urutan konsonan mundur dari Z ke A');
      break;
    case 'FIRST_EQ_MIDDLE':
      title = isEn ? ('FIRST = MIDDLE (' + d.minL + '+ ODD)') : ('AWAL = TENGAH (' + d.minL + '+ GANJIL)');
      sub = isEn ? (d.minL + '+ odd letters: first letter equals middle letter') : ('Min. ' + d.minL + ' huruf ganjil: huruf pertama = huruf tengah');
      break;
    case 'LAST_EQ_MIDDLE':
      title = isEn ? ('MIDDLE = LAST (' + d.minL + '+ ODD)') : ('TENGAH = AKHIR (' + d.minL + '+ GANJIL)');
      sub = isEn ? (d.minL + '+ odd letters: middle letter equals last letter') : ('Min. ' + d.minL + ' huruf ganjil: huruf tengah = huruf terakhir');
      break;
    case 'POS_2ND_EQ_2ND_LAST':
      title = isEn ? ('2ND = 2ND-LAST (' + d.minL + '+)') : ('KE-2 = KE-2 AKHIR (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters: 2nd letter equals 2nd-to-last') : 'Huruf ke-2 = huruf ke-2 dari akhir';
      break;
    case 'POS_3RD_EQ_3RD_LAST':
      title = isEn ? ('3RD = 3RD-LAST (' + d.minL + '+)') : ('HURUF KE-3 = KE-3 AKHIR (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters: 3rd letter equals 3rd-to-last') : ('Min. ' + d.minL + ' huruf: huruf ke-3 = ke-3 dari akhir');
      break;
    case 'NO_FIVE_LETTERS':
      title = isEn ? ('NO ' + p.join(', ') + ' (' + d.minL + '+)') : ('TANPA ' + p.join(', ') + ' (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters without ' + p.join(', ')) : ('Tanpa huruf ' + p.join(', '));
      break;
    case 'ALL_FIVE_VOWELS':
      title = isEn ? 'ALL 5 VOWELS (A E I O U)' : 'SEMUA 5 VOKAL (AIUEO)';
      sub = isEn ? 'Must contain A, E, I, O, and U' : 'Wajib ada semua vokal A, I, U, E, dan O';
      break;
    case 'ALPHA_ASCENDING':
      title = isEn ? ('ALPHABETICAL ORDER (' + d.minL + '+)') : ('ABJAD MAJU A→Z (' + d.minL + '+)');
      sub = isEn ? ('Letters strictly in A→Z order') : 'Urutan huruf maju A→Z (mis. ABDI)';
      break;
    case 'EXACT_LENGTH_UNIQUE':
      title = isEn ? (d.exactL + ' LETTERS · ALL UNIQUE') : (d.exactL + ' HURUF · SEMUA HURUF UNIK');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters with zero repeats') : ('Pas ' + d.exactL + ' huruf dan tidak boleh ada huruf kembar');
      break;
    case 'EXACT_LENGTH_SAME_SE':
      title = isEn ? (d.exactL + ' LETTERS · SAME START/END') : (d.exactL + ' HURUF · AWAL = AKHIR');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters starting & ending same letter') : ('Pas ' + d.exactL + ' huruf dengan huruf pertama & terakhir sama');
      break;
    case 'EXACT_LENGTH_MIDDLE':
      title = isEn ? (d.exactL + ' LETTERS · MID "' + p[0] + '"') : (d.exactL + ' HURUF · TENGAH "' + p[0] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters with "' + p[0] + '" dead center') : ('Pas ' + d.exactL + ' huruf dengan huruf tengah persis "' + p[0] + '"');
      break;
    case 'EXACT_LENGTH_NO_TWO':
      title = isEn ? (d.exactL + ' LETTERS · NO ' + p[0] + ', ' + p[1]) : (d.exactL + ' HURUF · TANPA ' + p[0] + ', ' + p[1]);
      sub = isEn ? ('Exactly ' + d.exactL + ' letters without ' + p[0] + ' or ' + p[1]) : ('Pas ' + d.exactL + ' huruf tanpa huruf ' + p[0] + ' maupun ' + p[1]);
      break;
    case 'CONSONANT_CLUSTER_4':
      title = isEn ? '4 CONSONANTS IN A ROW' : '4 KONSONAN DEMPET';
      sub = isEn ? '4 consecutive consonants anywhere in the word' : '4 konsonan berderet tanpa vokal';
      break;
    case 'VOWEL_CLUSTER_3':
      title = isEn ? '3 VOWELS IN A ROW' : '3 VOKAL DEMPET';
      sub = isEn ? '3 consecutive vowels side by side' : '3 vokal berdempetan (mis. BUAI, KIAI)';
      break;
    case 'EXACT_LENGTH_VOWELS':
      title = isEn ? (d.exactL + ' LETTERS · ' + d.cnt + ' VOWELS') : (d.exactL + ' HURUF · ' + d.cnt + ' VOKAL');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters & ' + d.cnt + ' vowels') : ('Pas ' + d.exactL + ' huruf dengan tepat ' + d.cnt + ' huruf vokal');
      break;
    case 'EXACT_LENGTH_MIN_VOWELS':
      title = isEn ? (d.exactL + ' LETTERS · ' + d.cnt + '+ VOWELS') : (d.exactL + ' HURUF · ' + d.cnt + '+ VOKAL');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters & ' + d.cnt + '+ vowels') : ('Pas ' + d.exactL + ' huruf dengan minimal ' + d.cnt + ' vokal');
      break;
    case 'EXACT_LENGTH_STARTS':
      title = isEn ? (d.exactL + ' LETTERS · STARTS "' + p[0] + '"') : (d.exactL + ' HURUF · AWAL "' + p[0] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters starting with ' + p[0]) : ('Pas ' + d.exactL + ' huruf yang diawali "' + p[0] + '"');
      break;
    case 'EXACT_LENGTH_ENDS':
      title = isEn ? (d.exactL + ' LETTERS · ENDS "' + p[0] + '"') : (d.exactL + ' HURUF · AKHIR "' + p[0] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters ending with ' + p[0]) : ('Pas ' + d.exactL + ' huruf yang diakhiri "' + p[0] + '"');
      break;
    case 'EXACT_LENGTH_DOUBLE':
      title = isEn ? (d.exactL + ' LETTERS · DOUBLE') : (d.exactL + ' HURUF · HURUF KEMBAR');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters with double letter') : ('Pas ' + d.exactL + ' huruf dengan 2 huruf sama berurutan');
      break;
    case 'EXACT_LENGTH_NO_LETTER':
      title = isEn ? (d.exactL + ' LETTERS · NO "' + p[0] + '"') : (d.exactL + ' HURUF · TANPA "' + p[0] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters without ' + p[0]) : ('Pas ' + d.exactL + ' huruf tanpa satu pun huruf ' + p[0]);
      break;
    case 'EXACT_LENGTH_CONTAINS':
      title = isEn ? (d.exactL + ' LETTERS · HAS "' + p[0] + '"') : (d.exactL + ' HURUF · ADA "' + p[0] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters containing ' + p[0]) : ('Pas ' + d.exactL + ' huruf dan memuat huruf ' + p[0]);
      break;
    case 'EXACT_LENGTH_CONTAINS_BOTH':
      title = isEn ? (d.exactL + ' LETTERS · HAS "' + p[0] + '" & "' + p[1] + '"') : (d.exactL + ' HURUF · ADA "' + p[0] + '" & "' + p[1] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters containing both ' + p[0] + ' and ' + p[1]) : ('Pas ' + d.exactL + ' huruf dan memuat huruf ' + p[0] + ' serta ' + p[1]);
      break;
    case 'EXACT_LENGTH_STARTS_AND_ENDS':
      title = isEn ? (d.exactL + ' LETTERS · "' + p[0] + '"…"' + p[1] + '"') : (d.exactL + ' HURUF · AWAL "' + p[0] + '" AKHIR "' + p[1] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters starting "' + p[0] + '" & ending "' + p[1] + '"') : ('Pas ' + d.exactL + ' huruf, diawali "' + p[0] + '" dan diakhiri "' + p[1] + '"');
      break;
    case 'EXACT_LENGTH_STARTS_NO_LETTER':
      title = isEn ? (d.exactL + ' LETTERS · STARTS "' + p[0] + '" NO "' + p[1] + '"') : (d.exactL + ' HURUF · AWAL "' + p[0] + '" TANPA "' + p[1] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters starting "' + p[0] + '" without "' + p[1] + '"') : ('Pas ' + d.exactL + ' huruf, diawali "' + p[0] + '" tanpa huruf ' + p[1]);
      break;
    case 'EXACT_LENGTH_ENDS_NO_LETTER':
      title = isEn ? (d.exactL + ' LETTERS · ENDS "' + p[0] + '" NO "' + p[1] + '"') : (d.exactL + ' HURUF · AKHIR "' + p[0] + '" TANPA "' + p[1] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters ending "' + p[0] + '" without "' + p[1] + '"') : ('Pas ' + d.exactL + ' huruf, diakhiri "' + p[0] + '" tanpa huruf ' + p[1]);
      break;
    case 'EXACT_LENGTH_SECOND_LETTER':
      title = isEn ? (d.exactL + ' LETTERS · 2ND "' + p[0] + '"') : (d.exactL + ' HURUF · HURUF KE-2 "' + p[0] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters with "' + p[0] + '" as 2nd letter') : ('Pas ' + d.exactL + ' huruf dengan huruf ke-2 "' + p[0] + '"');
      break;
    case 'EXACT_LENGTH_3RD_LETTER':
      title = isEn ? (d.exactL + ' LETTERS · 3RD "' + p[0] + '"') : (d.exactL + ' HURUF · HURUF KE-3 "' + p[0] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters with "' + p[0] + '" as 3rd letter') : ('Pas ' + d.exactL + ' huruf dengan huruf ke-3 "' + p[0] + '"');
      break;
    case 'EXACT_LENGTH_2ND_LAST':
      title = isEn ? (d.exactL + ' LETTERS · 2ND LAST "' + p[0] + '"') : (d.exactL + ' HURUF · KE-2 AKHIR "' + p[0] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters with "' + p[0] + '" as 2nd-to-last') : ('Pas ' + d.exactL + ' huruf dengan huruf ke-2 dari akhir "' + p[0] + '"');
      break;
    case 'EXACT_LENGTH_START_MID':
      title = isEn ? (d.exactL + ' LETTERS · "' + p[0] + '" & MID "' + p[1] + '"') : (d.exactL + ' HURUF · AWAL "' + p[0] + '" TENGAH "' + p[1] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters starting "' + p[0] + '" with "' + p[1] + '" dead center') : ('Pas ' + d.exactL + ' huruf, awalan "' + p[0] + '" & huruf tengah "' + p[1] + '"');
      break;
    case 'EXACT_LENGTH_MID_END':
      title = isEn ? (d.exactL + ' LETTERS · MID "' + p[0] + '" END "' + p[1] + '"') : (d.exactL + ' HURUF · TENGAH "' + p[0] + '" AKHIR "' + p[1] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters with "' + p[0] + '" center & ending "' + p[1] + '"') : ('Pas ' + d.exactL + ' huruf, huruf tengah "' + p[0] + '" & akhiran "' + p[1] + '"');
      break;
    case 'EXACT_LENGTH_2ND_AND_END':
      title = isEn ? (d.exactL + ' LETTERS · 2ND "' + p[0] + '" END "' + p[1] + '"') : (d.exactL + ' HURUF · KE-2 "' + p[0] + '" AKHIR "' + p[1] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters, 2nd "' + p[0] + '" & ending "' + p[1] + '"') : ('Pas ' + d.exactL + ' huruf, huruf ke-2 "' + p[0] + '" & akhiran "' + p[1] + '"');
      break;
    case 'EXACT_LENGTH_START_2ND_LAST':
      title = isEn ? (d.exactL + ' LETTERS · "' + p[0] + '" & 2ND LAST "' + p[1] + '"') : (d.exactL + ' HURUF · AWAL "' + p[0] + '" & KE-2 AKHIR "' + p[1] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters starting "' + p[0] + '" & 2nd-to-last "' + p[1] + '"') : ('Pas ' + d.exactL + ' huruf, awalan "' + p[0] + '" & huruf ke-2 dari akhir "' + p[1] + '"');
      break;
    case 'EXACT_LENGTH_TRIPLE_POS':
      title = isEn ? (d.exactL + ' LETTERS · "' + p[0] + '"·"' + p[1] + '"·"' + p[2] + '"') : (d.exactL + ' HURUF · "' + p[0] + '" · "' + p[1] + '" · "' + p[2] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters: start "' + p[0] + '", center "' + p[1] + '", end "' + p[2] + '"') : ('Pas ' + d.exactL + ' huruf: awal "' + p[0] + '", tengah "' + p[1] + '", akhir "' + p[2] + '"');
      break;
    case 'EXACT_LENGTH_SE_CONTAINS':
      title = isEn ? (d.exactL + ' LETTERS · "' + p[0] + '"…"' + p[1] + '" + "' + p[2] + '"') : (d.exactL + ' HURUF · AWAL "' + p[0] + '" AKHIR "' + p[1] + '" + "' + p[2] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters, "' + p[0] + '" to "' + p[1] + '" and contains "' + p[2] + '"') : ('Pas ' + d.exactL + ' huruf, awal "' + p[0] + '", akhir "' + p[1] + '", wajib ada "' + p[2] + '"');
      break;
    case 'EXACT_LENGTH_SE_NO_LETTER':
      title = isEn ? (d.exactL + ' LETTERS · "' + p[0] + '"…"' + p[1] + '" NO "' + p[2] + '"') : (d.exactL + ' HURUF · AWAL "' + p[0] + '" AKHIR "' + p[1] + '" TANPA "' + p[2] + '"');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters, "' + p[0] + '" to "' + p[1] + '" without "' + p[2] + '"') : ('Pas ' + d.exactL + ' huruf, awal "' + p[0] + '", akhir "' + p[1] + '", tanpa huruf "' + p[2] + '"');
      break;
    case 'EXACT_LENGTH_TTS_MASK': {
      var spacedMask = String(p[0] || '').split('').join(' ');
      title = isEn ? (d.exactL + ' LETTERS · ' + spacedMask) : (d.exactL + ' HURUF · ' + spacedMask);
      sub = isEn ? 'Fill the empty boxes in matching positions' : 'Isi kotak kosong sesuai posisi huruf';
      break;
    }
    case 'EXACT_LENGTH_SE_DUAL_MOD':
      title = isEn ? (d.exactL + ' LETTERS · "' + p[0] + '"…"' + p[1] + '" +' + p[2] + ' -' + p[3]) : (d.exactL + ' HURUF · "' + p[0] + '"…"' + p[1] + '" +' + p[2] + ' -' + p[3]);
      sub = isEn ? ('Exactly ' + d.exactL + ' letters, "' + p[0] + '" to "' + p[1] + '", has "' + p[2] + '", no "' + p[3] + '"') : ('Pas ' + d.exactL + ' huruf, awal "' + p[0] + '", akhir "' + p[1] + '", wajib "' + p[2] + '", tanpa "' + p[3] + '"');
      break;
    case 'STARTS_WITH_NO_LETTER':
      title = isEn ? ('STARTS "' + p[0] + '" · NO "' + p[1] + '"') : ('AWAL "' + p[0] + '" · TANPA "' + p[1] + '"');
      sub = isEn ? (d.minL + '+ letters starting ' + p[0] + ' & zero ' + p[1]) : ('Min. ' + d.minL + ' huruf, awalan ' + p[0] + ' tanpa huruf ' + p[1]);
      break;
    case 'CONTAINS_WITH_VOWELS':
      title = isEn ? ('HAS "' + p[0] + '" · ' + d.cnt + '+ VOWELS') : ('ADA "' + p[0] + '" · ' + d.cnt + '+ VOKAL');
      sub = isEn ? ('Must contain ' + p[0] + ' & at least ' + d.cnt + ' vowels') : ('Wajib memuat ' + p[0] + ' dan minimal ' + d.cnt + ' vokal');
      break;
    case 'ENDS_TWO_VOWELS':
      title = isEn ? ('ENDS WITH 2 VOWELS (' + d.minL + '+)') : ('AKHIRAN 2 VOKAL (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters ending with two vowels in a row') : '2 huruf terakhir vokal (A/I/U/E/O)';
      break;
    case 'CONTAINS_XYXY_DIFF':
      title = isEn ? ('REPEATED PAIR AB·AB (' + d.minL + '+)') : ('POLA KEMBAR AB·AB (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters: 2 different letters repeated back-to-back') : ('Min. ' + d.minL + ' huruf: 2 huruf berbeda berulang dempet (AB·AB)');
      break;
    case 'BEHEADABLE':
      title = isEn ? ('DROP 1ST = VALID WORD (' + d.minL + '+)') : ('BUANG HURUF AWAL (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters: removing 1st letter still makes a word') : 'Hapus 1 huruf awal = kata (mis. S+API)';
      break;
    case 'ONLY_TWO_SPECIFIC_VOWELS': {
      var otherV = ['A', 'I', 'U', 'E', 'O'].filter(function(v) { return v !== p[0] && v !== p[1]; });
      title = isEn ? ('ONLY VOWELS ' + p[0] + ' & ' + p[1] + ' (' + d.minL + '+)') : ('CUMA VOKAL ' + p[0] + ' & ' + p[1] + ' (' + d.minL + '+)');
      sub = isEn ? ('MUST: ' + p[0] + ' ' + p[1] + ' · NO: ' + otherV.join(' ') + ' (' + d.minL + '+)') : ('WAJIB: ' + p[0] + ' ' + p[1] + ' · TANPA: ' + otherV.join(' ') + ' (' + d.minL + '+)');
      subHtml = '<span class="wc-inline-tag allow">' + (isEn ? 'MUST' : 'WAJIB') + '</span><span class="wc-inline-letters">' + p[0] + ' ' + p[1] + '</span> <span class="wc-inline-sep">·</span> <span class="wc-inline-tag forbid">' + (isEn ? 'NO' : 'TANPA') + '</span><span class="wc-inline-letters forbid">' + otherV.join(' ') + '</span>';
      break;
    }
    case 'VISUAL_STRAIGHT_ONLY':
      title = isEn ? ('ONLY THESE LETTERS (' + d.minL + '+)') : ('HANYA HURUF INI (' + d.minL + '+)');
      sub = isEn ? ('Min. ' + d.minL + ' letters, every letter must be from: A E F H I K L M N T V W X Y Z') : ('Min. ' + d.minL + ' huruf, semua hurufnya harus dari: A E F H I K L M N T V W X Y Z');
      subHtml = wcInlineLettersHtml('allow', isEn ? 'ALLOW' : 'BOLEH', ['AEFHIKLMNTVWXYZ'], false);
      break;
    case 'VISUAL_NO_HOLE':
      title = isEn ? ('DON\'T USE THESE LETTERS (' + d.minL + '+)') : ('DILARANG HURUF INI (' + d.minL + '+)');
      sub = isEn ? ('Min. ' + d.minL + ' letters, none of: A B D O P Q R') : ('Min. ' + d.minL + ' huruf, tanpa satu pun: A B D O P Q R');
      subHtml = wcInlineLettersHtml('forbid', isEn ? 'FORBID' : 'DILARANG', ['ABDOPQR'], false);
      break;
    case 'VISUAL_SYMMETRIC_VERT':
      title = isEn ? ('ONLY THESE LETTERS (' + d.minL + '+)') : ('HANYA HURUF INI (' + d.minL + '+)');
      sub = isEn ? ('Min. ' + d.minL + ' letters, every letter must be from: A H I M O T U V W X Y') : ('Min. ' + d.minL + ' huruf, semua hurufnya harus dari: A H I M O T U V W X Y');
      subHtml = wcInlineLettersHtml('allow', isEn ? 'ALLOW' : 'BOLEH', ['AHIMOTUVWXY'], false);
      break;
    case 'VISUAL_CURVED_ONLY':
      title = isEn ? ('ONLY THESE LETTERS (' + d.minL + '+)') : ('HANYA BOLEH HURUF INI (' + d.minL + '+)');
      sub = isEn ? ('Min. ' + d.minL + ' letters, every letter must be from: B C D G J O P Q R S U') : ('Min. ' + d.minL + ' huruf, semua hurufnya harus dari: B C D G J O P Q R S U');
      subHtml = wcInlineLettersHtml('allow', isEn ? 'ALLOW' : 'BOLEH', ['BCDGJOPQRSU'], false);
      break;
    case 'VOWEL_SANDWICH':
      title = isEn ? 'ALL-VOWEL MIDDLE (C·V·V·C)' : 'TENGAH VOKAL (K·V·K)';
      sub = isEn ? (d.minL + '+ letters: consonant edges with only vowels in between') : 'Tepi konsonan, isi vokal (mis. LAUT)';
      break;
    case 'CONS_SANDWICH':
      title = isEn ? 'CONSONANT MIDDLE (V·C·C·V)' : 'ISI KONSONAN (V·K·V)';
      sub = isEn ? (d.minL + '+ letters: vowel edges with only consonants in between') : 'Tepi vokal, isi konsonan (mis. AKSI)';
      break;
    case 'MID_ALPHABET_ONLY':
      title = isEn ? ('ONLY LETTERS G–T (' + d.minL + '+)') : ('HANYA HURUF G–T (' + d.minL + '+)');
      sub = isEn ? ('ALLOW: G H I J K L M N O P Q R S T (' + d.minL + '+)') : ('BOLEH: G H I J K L M N O P Q R S T (' + d.minL + '+)');
      subHtml = wcInlineLettersHtml('allow', isEn ? 'ALLOW' : 'BOLEH', ['GHIJKLMNOPQRST'], false);
      break;
    case 'MAX_DISTINCT_LETTERS':
      title = isEn ? ('MAX ' + d.cnt + ' UNIQUE LETTERS (' + d.minL + '+)') : ('MAKS. ' + d.cnt + ' JENIS HURUF (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters using at most ' + d.cnt + ' different letters total') : ('Pakai maksimal ' + d.cnt + ' huruf berbeda saja');
      break;
    case 'ONLY_ONE_CONS_TYPE':
      title = isEn ? ('ONLY 1 CONSONANT TYPE (' + d.minL + '+)') : ('CUMA 1 JENIS KONSONAN (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters where all consonants are the exact same letter') : 'Semua konsonan 1 huruf sama (mis. KAKAK)';
      break;
    case 'VOWEL_RATIO_MIN':
      title = isEn ? (d.cnt + '%+ VOWELS (' + d.minL + '+)') : ('VOKAL DOMINAN ' + d.cnt + '%+ (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters with ' + d.cnt + '%+ vowels (3/5, 4/6, 5/8)') : ('Min. ' + d.minL + ' huruf, ' + d.cnt + '%+ vokal (3/5, 4/6, 5/8)');
      break;
    case 'TWO_NG':
      title = isEn ? 'TWO "NG" PAIRS' : '2× BUNYI "NG"';
      sub = isEn ? 'Word containing the pair "NG" at least twice' : 'Ada "NG" min. 2 kali (mis. KANGKUNG)';
      break;
    case 'NO_SINGLETON_LETTERS':
      title = isEn ? ('EVERY LETTER 2×+ (' + d.minL + '+)') : ('SEMUA HURUF MIN. 2 KALI (' + d.minL + '+)');
      sub = isEn ? (d.minL + '+ letters: every letter appears at least twice') : ('Min. ' + d.minL + ' huruf: setiap huruf dipakai minimal 2 kali');
      break;
    case 'TWO_DISTINCT_RARE':
      title = isEn ? '2 DIFFERENT RARE LETTERS' : '2 HURUF LANGKA BERBEDA';
      sub = isEn ? 'PICK 2 DIFFERENT: F J Q V W X Y Z' : 'PILIH 2 BEDA: F J Q V W X Y Z';
      subHtml = wcInlineLettersHtml('pick', isEn ? 'PICK 2' : 'PILIH 2 BEDA', ['FJQVWXYZ'], false);
      break;
    case 'STARTS_ENDS_DIFF_VOWEL':
      title = isEn ? 'STARTS & ENDS DIFF. VOWELS' : 'VOKAL AWAL ≠ AKHIR';
      sub = isEn ? 'Starts and ends with two different vowels (A/E/I/O/U)' : 'Awal & akhir vokal berbeda (API, ILMU)';
      break;
    case 'VOWEL_CLUSTER_2':
      title = isEn ? '2 ADJACENT VOWELS' : '2 VOKAL DEMPET';
      sub = isEn ? 'Contains at least two vowels side by side (AI/AU/EA/UA)' : 'Ada 2 vokal dempet (mis. BUAH, LAUT)';
      break;
    case 'MORE_VOWELS_THAN_CONS':
      title = isEn ? 'MORE VOWELS THAN CONS.' : 'VOKAL LEBIH BANYAK';
      sub = isEn ? 'Vowel count is strictly greater than consonant count' : 'Jumlah huruf vokal lebih banyak dari konsonan (mis. BUAYA, SUARA)';
      break;
    case 'ONLY_EXACT_VOWELS':
      title = isEn ? ('ONLY VOWELS ' + p.join(' & ')) : ('HANYA VOKAL ' + p.join(' & '));
      sub = isEn ? ('Must use ONLY vowels ' + p.join(' & ') + ' (all must appear)') : ('Pakai vokal ' + p.join(' & ') + ' saja, tanpa vokal lain');
      break;
    case 'VISUAL_NO_ASCENDER':
      title = isEn ? ('DON\'T USE THESE LETTERS (' + d.minL + '+)') : ('DILARANG HURUF INI (' + d.minL + '+)');
      sub = isEn ? ('Min. ' + d.minL + ' letters, none of: B D F H K L T') : ('Min. ' + d.minL + ' huruf, tanpa satu pun: B D F H K L T');
      subHtml = wcInlineLettersHtml('forbid', isEn ? 'FORBID' : 'DILARANG', ['BDFHKLT'], false);
      break;
    case 'VISUAL_NO_DESCENDER':
      title = isEn ? ('DON\'T USE THESE LETTERS (' + d.minL + '+)') : ('DILARANG HURUF INI (' + d.minL + '+)');
      sub = isEn ? ('Min. ' + d.minL + ' letters, none of: G J P Q Y') : ('Min. ' + d.minL + ' huruf, tanpa satu pun: G J P Q Y');
      subHtml = wcInlineLettersHtml('forbid', isEn ? 'FORBID' : 'DILARANG', ['GJPQY'], false);
      break;
    case 'VISUAL_HOLES_MIN':
      title = isEn ? ('MUST HAVE ' + d.cnt + '+ OF THESE LETTERS') : ('WAJIB ' + d.cnt + '+ HURUF INI');
      sub = isEn ? ('At least ' + d.cnt + ' letters from A B D O P Q R') : ('Minimal ' + d.cnt + ' huruf dari: A B D O P Q R');
      subHtml = wcInlineLettersHtml('pick', isEn ? ('MIN ' + d.cnt + '+') : ('MIN ' + d.cnt + '+'), ['ABDOPQR'], false);
      break;
    case 'VISUAL_DESCENDERS_MIN':
      title = isEn ? ('MUST HAVE ' + d.cnt + '+ OF THESE LETTERS') : ('WAJIB ' + d.cnt + '+ HURUF INI');
      sub = isEn ? ('At least ' + d.cnt + ' letters from G J P Q Y') : ('Minimal ' + d.cnt + ' huruf dari: G J P Q Y');
      subHtml = wcInlineLettersHtml('pick', isEn ? ('MIN ' + d.cnt + '+') : ('MIN ' + d.cnt + '+'), ['GJPQY'], false);
      break;
    case 'ONLY_LETTER_RANGE':
      title = isEn ? ('ONLY LETTERS ' + p[0] + '–' + p[1] + ' (' + d.minL + '+)') : ('HANYA HURUF ' + p[0] + '–' + p[1] + ' (' + d.minL + '+)');
      sub = isEn ? ('Every letter must be between ' + p[0] + ' and ' + p[1]) : ('Semua huruf wajib di rentang abjad ' + p[0] + ' sampai ' + p[1]);
      break;
    case 'EDGE_ALPHA_SPLIT':
      title = isEn ? ('START ' + p[0] + '–' + p[1] + ' · END ' + p[2] + '–' + p[3]) : ('AWAL ' + p[0] + '–' + p[1] + ' · AKHIR ' + p[2] + '–' + p[3]);
      sub = isEn ? ('Starts ' + p[0] + '–' + p[1] + ' and ends ' + p[2] + '–' + p[3]) : ('Huruf pertama ' + p[0] + '–' + p[1] + ' dan huruf terakhir ' + p[2] + '–' + p[3]);
      break;
    case 'NO_BOT_KB_NO_TWO':
      title = isEn ? ('NO BOTTOM KB · NO ' + p[0] + ', ' + p[1]) : ('TANPA BAWAH KB + ' + p[0] + ', ' + p[1]);
      sub = isEn ? ('FORBID: Z X C V B N M + ' + p[0] + ' ' + p[1]) : ('DILARANG: Z X C V B N M + ' + p[0] + ' ' + p[1]);
      subHtml = wcInlineLettersHtml('forbid', isEn ? 'FORBID' : 'DILARANG', ['ZXCVBNM', p[0] + p[1]], false);
      break;
    case 'NO_PREFIX_AFF':
      title = isEn ? 'NO PREFIX AFFIX' : 'TANPA AWALAN IMBUHAN';
      sub = isEn ? ('No ME-, PE-, BE-, TE-, KE-, SE-, DI- affix (root words OK)') : ('Bukan imbuhan ME-, PE-, BE-, TE-, KE-, SE-, DI- (kata dasar aman)');
      break;
    case 'NO_SUFFIX_AFF':
      title = isEn ? 'NO SUFFIX AFFIX' : 'TANPA -AN, -KAN, -NYA';
      sub = isEn ? ('No -AN, -KAN, -NYA suffix affix (root words OK)') : ('Bukan imbuhan -AN, -KAN, -NYA (kata dasar aman)');
      break;
    case 'NO_AFFIX_BOTH':
      title = isEn ? 'NO PREFIX OR SUFFIX AFFIX' : 'TANPA AWALAN & AKHIRAN';
      sub = isEn ? ('No ME-, PE-, BE-, TE-, KE-, SE-, DI- or -AN, -KAN, -NYA affixes (root words OK)') : ('Bukan imbuhan ME-, PE-, BE-, TE-, KE-, SE-, DI- & -AN, -KAN, -NYA (kata dasar aman)');
      break;
    case 'PURE_ROOT_NO_AFFIX':
      title = isEn ? 'ROOT WORD ONLY' : 'KATA DASAR MURNI';
      sub = isEn ? ('Official root word without affixes') : ('Kata dasar KBBI tanpa imbuhan');
      break;
    case 'PURE_ROOT_CONTAINS':
      title = isEn ? ('ROOT WORD + "' + p[0] + '"') : ('KATA DASAR + "' + p[0] + '"');
      sub = isEn ? ('Official root word containing "' + p[0] + '"') : ('Kata dasar KBBI tanpa imbuhan yang ada huruf "' + p[0] + '"');
      break;
    case 'PURE_ROOT_STARTS':
      title = isEn ? ('ROOT STARTS "' + p[0] + '"') : ('KATA DASAR AWALAN "' + p[0] + '"');
      sub = isEn ? ('Official root word starting with "' + p[0] + '"') : ('Kata dasar KBBI tanpa imbuhan berawalan "' + p[0] + '"');
      break;
    case 'PURE_ROOT_ENDS':
      title = isEn ? ('ROOT ENDS "' + p[0] + '"') : ('KATA DASAR AKHIRAN "' + p[0] + '"');
      sub = isEn ? ('Official root word ending with "' + p[0] + '"') : ('Kata dasar KBBI tanpa imbuhan berakhiran "' + p[0] + '"');
      break;
    case 'PURE_ROOT_NO_LETTER':
      title = isEn ? ('ROOT NO "' + p[0] + '"') : ('KATA DASAR TANPA "' + p[0] + '"');
      sub = isEn ? ('Official root word without "' + p[0] + '"') : ('Kata dasar KBBI tanpa imbuhan & tanpa huruf "' + p[0] + '"');
      break;
    case 'EXACT_SYLLABLES':
      title = isEn ? ('EXACTLY ' + d.cnt + ' SYLLABLES') : ('TEPAT ' + d.cnt + ' SUKU KATA');
      sub = isEn ? ('Word with exactly ' + d.cnt + ' syllables') : ('Tepat ' + d.cnt + ' suku kata (pemenggalan KBBI)');
      break;
    case 'EXACT_LENGTH_SYLLABLES':
      title = isEn ? (d.exactL + ' LETTERS · ' + d.cnt + ' SYLLABLES') : (d.exactL + ' HURUF · ' + d.cnt + ' SUKU KATA');
      sub = isEn ? ('Exactly ' + d.exactL + ' letters & ' + d.cnt + ' syllables') : ('Pas ' + d.exactL + ' huruf dengan tepat ' + d.cnt + ' suku kata (KBBI)');
      break;
    case 'MIN_SYLLABLES':
      title = isEn ? ('MIN. ' + d.cnt + ' SYLLABLES') : ('MINIMAL ' + d.cnt + ' SUKU KATA');
      sub = isEn ? ('Word with at least ' + d.cnt + ' syllables') : ('Min. ' + d.cnt + ' suku kata (pemenggalan KBBI)');
      break;
    case 'EXACT_SYLLABLES_NO_LETTER':
      title = isEn ? (d.cnt + ' SYLLABLES · NO "' + p[0] + '"') : (d.cnt + ' SUKU KATA · TANPA ' + p[0]);
      sub = isEn ? ('Exactly ' + d.cnt + ' syllables without any "' + p[0] + '"') : ('Tepat ' + d.cnt + ' suku kata & tanpa huruf "' + p[0] + '"');
      break;
    default:
      title = 'KATA VALID';
      sub = 'Ketik kata kamus valid';
  }

  return {
    id: d.id,
    tier: tierLabel,
    title: title,
    titleHtml: wcBuildRuleVisualSlotsHtml(d, isEn),
    sub: sub,
    subHtml: subHtml,
    token: tok,
    ruleType: d.type,
    ruleGroup: wcGetRuleGroup(d.type),
    lenMeta: {
      minL: d.minL || 3,
      maxL: d.maxL || 99,
      exactL: d.exactL || 0
    },
    check: function(w) { return wcEvalSfRule(w, d); }
  };
}

function wcGetRuleGroup(t) {
  var u = String(t || '').toUpperCase();
  if (!u) return 'general';
  if (u === 'NO_PREFIX_AFF' || u === 'NO_SUFFIX_AFF' || u === 'NO_AFFIX_BOTH' || u === 'PURE_ROOT_NO_AFFIX' || u === 'PURE_ROOT_CONTAINS' || u === 'PURE_ROOT_STARTS' || u === 'PURE_ROOT_ENDS' || u === 'PURE_ROOT_NO_LETTER') return 'anti_affix';
  if (u === 'EXACT_LENGTH_SYLLABLES') return 'length_combo';
  if (u === 'EXACT_SYLLABLES' || u === 'MIN_SYLLABLES' || u === 'EXACT_SYLLABLES_NO_LETTER') return 'syllables';
  if (u.indexOf('VISUAL_') === 0) return 'visual';
  if (u === 'PURE_PALINDROME' || u === 'SUB_PALINDROME' || u === 'SEMORDNILAP' || u === 'MIRROR_EDGES' || u === 'REPEAT_EDGES' || u === 'HALVES_REPEAT' || u === 'VOWEL_PALINDROME' || u === 'CONS_PALINDROME' || u === 'PALINDROME_OR_MIN_LENGTH') return 'palindrome';
  if (u === 'LEFT_HAND_KB' || u === 'RIGHT_HAND_KB' || u === 'TOP_KEYBOARD_ROW' || u === 'MID_KEYBOARD_ROW' || u === 'NO_TOP_KB_ROW' || u === 'NO_MID_KB_ROW' || u === 'NO_BOT_KB_ROW' || u === 'NO_BOT_KB_NO_TWO' || u === 'ALT_HAND_KB') return 'keyboard';
  if (u === 'ALPHA_ASCENDING' || u === 'ALPHA_DESCENDING' || u === 'ALPHABETICAL_ORDER' || u === 'ALPHABETICAL_PAIR' || u === 'SCRABBLE_SCORE_MIN' || u === 'CONSECUTIVE_LETTERS' || u === 'FIRST_HALF_ALPHABET' || u === 'SECOND_HALF_ALPHABET' || u === 'START_LT_END' || u === 'START_GT_END' || u === 'START_ADJACENT_END' || u === 'REVERSE_ALPHA_PAIR' || u === 'CONSEC_ALPHA_PAIRS_MIN' || u === 'CONSEC_ALPHA_3' || u === 'ONLY_A_TO_J' || u === 'ONLY_K_TO_Z' || u === 'MID_ALPHABET_ONLY' || u === 'ONLY_LETTER_RANGE' || u === 'EDGE_ALPHA_SPLIT') return 'alphabet';
  if (u === 'VOWELS_EVEN_POS' || u === 'VOWELS_ODD_POS' || u === 'UNIQUE_VOWELS' || u === 'VOWELS_ALPHA_ASC' || u === 'VOWELS_ALPHA_DESC' || u === 'BEHEADABLE' || u === 'VOWEL_SANDWICH' || u === 'CONS_SANDWICH' || u === 'STARTS_ENDS_DIFF_VOWEL' || u === 'VOWEL_CLUSTER_2' || u === 'MORE_VOWELS_THAN_CONS' || u === 'ONLY_EXACT_VOWELS') return 'structure';
  if (u === 'SECOND_LETTER' || u === 'THIRD_LETTER' || u === 'SECOND_TO_LAST_LETTER' || u === 'MIDDLE_LETTER' || u === 'LETTER_BEFORE_LETTER' || u === 'POS_PAIR_SAME' || u === 'POS_SECOND_EQ_END' || u === 'FIRST_EQ_MIDDLE' || u === 'LAST_EQ_MIDDLE' || u === 'POS_2ND_EQ_2ND_LAST' || u === 'POS_3RD_EQ_3RD_LAST') return 'position';
  if (u === 'REPEATED_VOWEL_ANY' || u === 'REPEATED_CONS_ANY' || u === 'CONTAINS_XYXY_DIFF' || u === 'MAX_DISTINCT_LETTERS' || u === 'NO_SINGLETON_LETTERS') return 'repeat';
  if (u === 'ENDS_TWO_VOWELS' || u === 'ONLY_TWO_SPECIFIC_VOWELS' || u === 'VOWEL_RATIO_MIN') return 'vowels';
  if (u === 'TWO_NG' || u === 'TWO_DISTINCT_RARE') return 'contains_combo';
  if (u === 'STARTS_CONSONANT' || u === 'MORE_CONS_THAN_VOWELS' || u === 'CONSONANT_CLUSTER_2' || u === 'EXACT_CONSONANTS_MINL' || u === 'CONS_CLUSTERS_MIN' || u === 'UNIQUE_CONSONANTS' || u === 'STARTS_THREE_CONSONANTS' || u === 'CONS_ALPHA_ASC' || u === 'CONS_ALPHA_DESC' || u === 'ONLY_ONE_CONS_TYPE') return 'consonants';
  if (u === 'INFIX') return 'infix';
  if (u === 'STARTS_AND_ENDS') return 'confix';
  if (u.indexOf('EXACT_LENGTH_') === 0) return 'length_combo';
  if (u === 'LENGTH' || u === 'LENGTH_RANGE' || u === 'LENGTH_MAX' || u === 'LENGTH_MIN' || u === 'LENGTH_EITHER' || u === 'MIN_LENGTH' || u === 'MAX_LENGTH' || u === 'EXACT_LENGTH' || u === 'EVEN_LENGTH' || u === 'ODD_LENGTH' || u === 'MIN_LENGTH_STARTS' || u === 'MIN_LENGTH_NO_LETTER') return 'length';
  if (u === 'STARTS_WITH' || u === 'STARTS_WITH_ANY' || u === 'STARTS_VOWEL' || u === 'STARTS_WITH_NO_LETTER' || u === 'STARTS_TWO_CONSONANTS' || u === 'STARTS_ENDS_VOWEL' || u === 'STARTS_ENDS_CONSONANT') return 'starts';
  if (u === 'ENDS_WITH' || u === 'ENDS_WITH_ANY' || u === 'ENDS_WITH_MIN_LENGTH' || u === 'ENDS_CONSONANT' || u === 'ENDS_VOWEL' || u === 'ENDS_TWO_CONSONANTS' || u === 'ENDS_WITH_NO_LETTER') return 'ends';
  if (u === 'CONTAINS' || u === 'CONTAINS_LETTER' || u === 'CONTAINS_SUBSTRING') return 'contains';
  if (u === 'CONTAINS_BOTH' || u === 'CONTAINS_MULTIPLE' || u === 'CONTAINS_ALL_THREE' || u === 'CONTAINS_ALL_FOUR' || u === 'CONTAINS_NO_LETTERS' || u === 'CONTAINS_ANY' || u === 'CONTAINS_MIN_LENGTH' || u === 'CONTAINS_WITH_VOWELS') return 'contains_combo';
  if (u.indexOf('NO_') === 0 || u.indexOf('NOT_CONTAINS') === 0) return 'forbidden';
  if (u === 'DOUBLE_LETTER' || u === 'DOUBLE_LETTERS' || u === 'TWO_DOUBLE_LETTERS' || u === 'DOUBLE_VOWEL' || u === 'DOUBLE_CONSONANT' || u === 'MULTIPLE_LETTER' || u === 'REPEATED_LETTER_MIN' || u === 'REPEATED_SPECIFIC_LETTER' || u === 'REPEATED_TYPES_MIN' || u === 'UNIQUE_LETTERS' || u === 'NO_REPEAT_LETTER' || u === 'SAME_START_END') return 'repeat';
  if (u.indexOf('VOWEL') !== -1 || u === 'ALTERNATING_VC') return 'vowels';
  if (u.indexOf('CONSONANT') !== -1) return 'consonants';
  return 'pattern';
}

function wcFormatWordGridRule(clue, tierLabel, isEn) {
  var id = 'wg_' + clue.type + '_' + (Array.isArray(clue.val) ? clue.val.join('') : (Array.isArray(clue.vals) ? clue.vals.join('_') : (clue.min !== undefined ? (clue.min + '_' + clue.max) : String(clue.val))));
  var title = '';
  var sub = '';
  var tok = '';

  switch (clue.type) {
    case 'length':
      title = isEn ? ('EXACTLY ' + clue.val + ' LETTERS') : ('TEPAT ' + clue.val + ' HURUF');
      sub = isEn ? ('Valid word with exactly ' + clue.val + ' letters') : ('Ketik kata kamus dengan panjang pas ' + clue.val + ' huruf');
      tok = clue.val + (isEn ? 'L' : 'H');
      break;
    case 'length_range':
      title = isEn ? (clue.min + '–' + clue.max + ' LETTERS') : ('PANJANG ' + clue.min + '–' + clue.max + ' HURUF');
      sub = isEn ? ('Valid word between ' + clue.min + ' and ' + clue.max + ' letters') : ('Ketik kata valid antara ' + clue.min + ' sampai ' + clue.max + ' huruf');
      tok = clue.min + '–' + clue.max;
      break;
    case 'length_max':
      title = isEn ? ('MAX ' + clue.val + ' LETTERS') : ('MAKSIMAL ' + clue.val + ' HURUF');
      sub = isEn ? ('Valid word up to ' + clue.val + ' letters (min 3)') : ('Kata valid maksimal ' + clue.val + ' huruf (minimal 3 huruf)');
      tok = '≤ ' + clue.val;
      break;
    case 'length_min':
      title = isEn ? ('MIN ' + clue.val + ' LETTERS') : ('MINIMAL ' + clue.val + ' HURUF');
      sub = isEn ? ('Valid word with at least ' + clue.val + ' letters') : ('Kata valid minimal ' + clue.val + ' huruf atau lebih');
      tok = clue.val + '+';
      break;
    case 'length_either':
      title = isEn ? (clue.vals.join(' OR ') + ' LETTERS') : (clue.vals.join(' ATAU ') + ' HURUF');
      sub = isEn ? ('Word length must be ' + clue.vals.join(' or ') + ' letters') : ('Panjang kata harus ' + clue.vals.join(' atau ') + ' huruf');
      tok = clue.vals.join('/');
      break;
    case 'contains':
      title = isEn ? ('CONTAINS "' + clue.val + '"') : ('MENGANDUNG "' + clue.val + '"');
      sub = isEn ? ('Valid word containing "' + clue.val + '"') : ('Kata kamus yang memuat "' + clue.val + '" di dalamnya');
      tok = String(clue.val);
      break;
    case 'contains_multiple':
      title = isEn ? ('CONTAINS ' + clue.val.join(' & ')) : ('ADA HURUF ' + clue.val.join(' & '));
      sub = isEn ? ('Must include all letters: ' + clue.val.join(', ')) : ('Wajib memuat semua huruf: ' + clue.val.join(', '));
      tok = clue.val.join(' + ');
      break;
    case 'not_contains':
      title = isEn ? ('NO LETTER "' + clue.val + '"') : ('TANPA HURUF "' + clue.val + '"');
      sub = isEn ? ('Valid word without any "' + clue.val + '"') : ('Kata valid tanpa satu pun huruf ' + clue.val);
      tok = 'NO ' + clue.val;
      break;
    case 'not_contains_multiple':
      title = isEn ? ('NO ' + clue.val.join(', ')) : ('TANPA ' + clue.val.join(', '));
      sub = isEn ? ('Forbidden letters: ' + clue.val.join(', ')) : ('Hindari seluruh huruf: ' + clue.val.join(', '));
      tok = 'NO ' + clue.val.join('/');
      break;
    case 'starts_with':
      title = isEn ? ('STARTS WITH "' + clue.val + '"') : ('AWALAN "' + clue.val + '"');
      sub = isEn ? ('Valid word starting with "' + clue.val + '"') : ('Kata kamus yang diawali "' + clue.val + '"');
      tok = clue.val + '···';
      break;
    case 'ends_with':
      title = isEn ? ('ENDS WITH "' + clue.val + '"') : ('AKHIRAN "' + clue.val + '"');
      sub = isEn ? ('Valid word ending with "' + clue.val + '"') : ('Kata kamus yang diakhiri "' + clue.val + '"');
      tok = '···' + clue.val;
      break;
    case 'starts_vowel':
      title = isEn ? 'STARTS WITH VOWEL' : 'AWALAN HURUF VOKAL';
      sub = isEn ? 'Must start with A / E / I / O / U' : 'Huruf pertama wajib A / I / U / E / O';
      tok = 'AEIOU···';
      break;
    case 'ends_consonant':
      title = isEn ? 'ENDS WITH CONSONANT' : 'AKHIRAN KONSONAN';
      sub = isEn ? 'Must end with a consonant letter' : 'Huruf terakhir bukan A / I / U / E / O';
      tok = '···K';
      break;
    case 'min_vowels':
      title = isEn ? ('MIN ' + clue.val + ' VOWELS') : ('MINIMAL ' + clue.val + ' VOKAL');
      sub = isEn ? ('Contains at least ' + clue.val + ' vowels (A/E/I/O/U)') : ('Memuat minimal ' + clue.val + ' huruf vokal (A/I/U/E/O)');
      tok = clue.val + '+ V';
      break;
    case 'double_letter':
      title = isEn ? 'DOUBLE LETTER' : 'HURUF KEMBAR';
      sub = isEn ? '2 identical adjacent letters side by side' : '2 huruf sama dempet (AA/LL/SS)';
      tok = 'AA / EE';
      break;
    case 'multiple_letter':
      title = isEn ? ('2+ LETTER "' + clue.val + '"') : ('MIN. 2 HURUF "' + clue.val + '"');
      sub = isEn ? ('Letter "' + clue.val + '" appears at least twice') : ('Huruf "' + clue.val + '" muncul minimal 2 kali');
      tok = '2+ ' + clue.val;
      break;
    case 'no_repeat_letter':
      title = isEn ? 'NO REPEAT LETTERS' : 'TANPA HURUF BERULANG';
      sub = isEn ? 'Every letter in the word must be unique' : 'Semua huruf dalam kata harus berbeda';
      tok = 'UNIK';
      break;
    default:
      title = 'KATA KAMUS VALID';
      sub = 'Ketik kata valid minimal 4 huruf';
      tok = 'VALID';
  }

  var baseFloor = (typeof wcGetBaseMinWordLen === 'function') ? wcGetBaseMinWordLen() : 5;
  var wgMinL = baseFloor, wgMaxL = 99, wgExactL = 0;
  if (clue.type === 'length') { wgMinL = clue.val; wgMaxL = clue.val; wgExactL = clue.val; }
  else if (clue.type === 'length_min') { wgMinL = Math.max(baseFloor, clue.val); }
  else if (clue.type === 'length_max') { wgMaxL = clue.val; }
  else if (clue.type === 'length_range') { wgMinL = Math.max(baseFloor, clue.min); wgMaxL = clue.max; }
  return {
    id: id,
    tier: tierLabel,
    title: title,
    sub: sub,
    token: tok,
    ruleType: clue.type,
    ruleGroup: wcGetRuleGroup(clue.type),
    lenMeta: { minL: wgMinL, maxL: wgMaxL, exactL: wgExactL },
    wgClue: clue,
    check: function(w) {
      if (!w || w.length < wgMinL) return false;
      if (typeof checkWgClue === 'function') return checkWgClue(w, clue);
      return true;
    }
  };
}

// Empirically calibrated Indonesian 3-Tier map verified against 113,813-word KBBI dictionary
// Ensures strict difficulty escalation: Tier 1 (Mudah, >=8k words) -> Tier 2 (Sedang) -> Tier 3 (Sulit/Ekstrem, strict <=2,000 KBBI words at 8+ floor, zero English leftovers)
var WC_ID_CALIBRATED_TIER = {
  'wg_ends_with_R':2, 'sf_t1_e2v':2, 'wg_ends_with_T':2, 'wg_contains_D':1, 'sf_t1_2nd_I':2, 'wg_contains_Y':1, 'wg_ends_with_G':2, 'sf_t1_sw_A':2,
  'wg_contains_SA':1, 'sf_t1_m2v':1, 'sf_t1_c_AR':1, 'sf_t1_ex3':1, 'wg_contains_S':1, 'wg_contains_N':1, 'wg_ends_with_A':1, 'sf_t1_sw_L':2,
  'sf_t1_max5':1, 'wg_contains_O':1, 'wg_length_min_4':1, 'sf_t1_sw_T':2, 'sf_t1_sw_W':2, 'wg_contains_E':1, 'sf_t1_both_GR':2, 'wg_starts_with_V':2,
  'wg_starts_with_J':2, 'wg_ends_with_L':2, 'sf_t1_even':1, 'sf_t1_c_EN':1, 'wg_length_6':1, 'wg_ends_consonant_true':1, 'sf_id_ew_AN':1, 'sf_t1_c_AL':1,
  'wg_contains_I':1, 'wg_contains_U':1, 'wg_contains_T':1, 'wg_contains_G':1, 'sf_t1_sv':1, 'wg_contains_AK':1, 'wg_contains_RA':1, 'sf_t1_both_SN':2,
  'wg_ends_with_K':1, 'sf_t1_sw_M':1, 'wg_contains_A':1, 'wg_starts_with_K':1, 'sf_t1_2nd_O':2, 'sf_t1_r45':1, 'sf_t1_c_W5':2, 'wg_ends_with_S':2,
  'sf_t1_4_2v':1, 'wg_length_max_6':1, 'wg_starts_with_I':2, 'wg_starts_with_U':2, 'wg_starts_with_O':2, 'wg_contains_F':1, 'sf_t1_both_DN':2, 'sf_t1_ex4':1,
  'wg_starts_with_N':2, 'sf_t1_c_AT':1, 'sf_t1_vv':1, 'wg_contains_K':1, 'wg_contains_multiple_AE':2, 'wg_contains_OB':1, 'wg_contains_R':1, 'wg_contains_TA':1,
  'wg_ends_with_N':1, 'wg_contains_L':1, 'sf_t1_ew_AL':2, 'sf_t1_sw_S':1, 'wg_contains_P':1, 'sf_t1_min6':1, 'sf_t1_c_ON':1, 'sf_t1_ex5':1,
  'wg_length_max_7':1, 'sf_t1_r56':1, 'wg_contains_multiple_AI':2, 'wg_contains_M':1, 'sf_t1_sw_P':1, 'sf_t1_sw_G':2, 'wg_starts_with_Z':2, 'sf_t1_sw_H':2,
  'sf_t1_odd':1, 'sf_t1_2nd_A':2, 'sf_t1_c_AN':1, 'sf_t1_sw_C':2, 'wg_ends_with_P':2, 'sf_t1_sw_D':2, 'wg_contains_KA':1, 'wg_ends_with_H':2,
  'sf_t1_c_IN':1, 'sf_t1_c_OR':1, 'wg_ends_with_D':2, 'sf_t1_ev':1, 'sf_t1_max4':1, 'sf_t1_both_RT':2, 'wg_ends_with_I':1, 'sf_t1_e3c':2,
  'sf_t1_s2c':2, 'sf_t1_sw_R':2, 'sf_t1_c_Y5':2, 'wg_contains_IM':1, 'sf_t1_sec':1, 'sf_t1_both_HT':2, 'sf_t1_rep2':1, 'sf_t1_sw_F':2,
  'wg_starts_with_E':2, 'sf_t1_min5':1, 'wg_length_7':2, 'sf_t1_2nd_E':2, 'sf_t1_sw_B':1, 'wg_contains_multiple_FE':2, 'wg_ends_with_NG':2, 'sf_t2_6sw_C':2,
  'sf_t2_all_MAN':2, 'wg_contains_AM':1, 'wg_contains_multiple_EG':2, 'wg_contains_AP':1, 'sf_t2_novv':2, 'wg_contains_UM':1, 'sf_t2_6sw_M':2, 'wg_multiple_letter_E':2,
  'wg_multiple_letter_C':3, 'sf_t2_6sw_S':2, 'sf_t2_no_T':1, 'wg_contains_IG':1, 'sf_t2_c_K5':2, 'wg_length_11':2, 'sf_t2_uniq5':2, 'sf_t2_2last_E':2,
  'wg_starts_with_WA':2, 'sf_t2_dv':2, 'wg_ends_with_US':2, 'wg_contains_NYA':1, 'sf_id_sw_BER':2, 'sf_t2_5_noA':2, 'sf_t2_se_SE':2, 'wg_contains_multiple_BI':2,
  'wg_starts_with_CA':2, 'wg_not_contains_U':1, 'wg_contains_multiple_OU':2, 'sf_t2_c_V5':2, 'wg_starts_with_UN':2, 'wg_contains_BER':1, 'wg_contains_IL':1, 'wg_contains_multiple_EU':2,
  'sf_t2_m4c':1, 'sf_id_c_NY':1, 'sf_t2_both_FR':2, 'wg_starts_with_GL':2, 'wg_starts_with_FO':2, 'sf_t2_m5c':1, 'wg_ends_with_ON':2, 'wg_no_repeat_letter_true':2,
  'wg_not_contains_multiple_AN':2, 'sf_t2_c_NG':1, 'wg_length_8':2, 'wg_contains_AD':1, 'wg_contains_multiple_HS':2, 'wg_contains_EP':1, 'sf_id_sw_PEN':2, 'sf_t2_5_2v':2,
  'wg_multiple_letter_R':2, 'wg_contains_multiple_WA':2, 'sf_t2_all_CAR':2, 'wg_starts_with_BA':2, 'wg_contains_OL':1, 'wg_multiple_letter_S':2, 'sf_t2_ew_EN':2, 'sf_t2_sw_PR':2,
  'wg_length_range_5_7':1, 'sf_t2_2nd_R':2, 'sf_t2_both_PR':2, 'sf_id_sw_TER':2, 'sf_t2_m3v':1, 'sf_id_c_KH':1, 'sf_t2_ew_OR':2, 'wg_contains_multiple_MO':2,
  'sf_t2_5_noE':2, 'sf_t2_6sw_P':2, 'wg_contains_multiple_OD':2, 'sf_t2_d3v':2, 'sf_t2_mid_E':2, 'sf_t2_sw_TR':2, 'wg_multiple_letter_L':2, 'wg_multiple_letter_M':2,
  'wg_length_9':2, 'wg_contains_RI':1, 'sf_t2_no_N':1, 'wg_contains_UR':1, 'wg_contains_multiple_EL':2, 'wg_contains_OS':1, 'sf_t2_all_STR':2, 'wg_contains_multiple_KT':2,
  'wg_contains_multiple_UY':2, 'wg_contains_ID':1, 'sf_t2_all_PLE':2, 'wg_starts_with_DO':2, 'wg_ends_with_AR':2, 'wg_contains_UP':1, 'sf_t2_nocc':1, 'wg_contains_TER':1,
  'wg_contains_multiple_CK':2, 'sf_t2_3rd_R':2, 'sf_t2_ex4c':2, 'wg_contains_ANG':1, 'sf_t2_5_dbl':2, 'wg_contains_IS':1, 'wg_contains_SM':1, 'wg_multiple_letter_N':2,
  'sf_t2_no_I':1, 'wg_not_contains_multiple_AE':2, 'sf_t2_3rd_A':2, 'wg_not_contains_multiple_EI':2, 'wg_starts_with_HE':2, 'wg_not_contains_multiple_AP':2, 'sf_t2_sw_RE':2, 'wg_ends_with_OS':2,
  'wg_contains_multiple_AO':2, 'wg_contains_EL':1, 'sf_t2_5sw_C':2, 'wg_contains_multiple_HY':2, 'wg_contains_OT':1, 'sf_t2_both_BL':2, 'sf_id_sw_MEN':2, 'sf_t2_no_IO':2,
  'wg_contains_OM':1, 'sf_t2_2last_R':2, 'sf_id_sw_PER':2, 'sf_t2_5sw_S':2, 'wg_contains_BO':1, 'sf_t2_2nd_L':2, 'sf_t2_5ew_E':2, 'sf_t2_cR_3v':2,
  'wg_starts_with_MO':2, 'sf_t2_2nd_U':2, 'wg_contains_multiple_NP':2, 'sf_t2_both_WR':2, 'wg_contains_multiple_UG':2, 'wg_multiple_letter_T':2, 'wg_contains_AB':1, 'wg_contains_SU':1,
  'wg_contains_multiple_EI':2, 'sf_t2_se_BR':2, 'sf_t2_bef_CT':2, 'sf_t2_no_R':1, 'wg_starts_with_BO':2, 'wg_multiple_letter_I':2, 'wg_not_contains_multiple_AS':2, 'wg_ends_with_M':2,
  'wg_not_contains_multiple_AU':2, 'wg_ends_with_IS':2, 'sf_t2_6_2v':2, 'sf_t2_mid_A':2, 'wg_contains_multiple_SZ':3, 'wg_ends_with_AS':2, 'sf_t2_swS_noE':2, 'sf_t2_no_A':1,
  'wg_contains_ET':1, 'sf_t2_bef_AE':2, 'wg_length_range_4_6':1, 'sf_t2_3rd_N':2, 'wg_starts_with_MI':2, 'sf_t2_no_E':1, 'wg_starts_with_IN':2, 'sf_t2_sw_BR':2,
  'wg_contains_PL':1, 'sf_t2_r67':2, 'wg_starts_with_SE':2, 'sf_t2_c_SP':1, 'wg_starts_with_DE':2, 'sf_t2_2nd_H':2, 'wg_starts_with_SA':2, 'wg_length_10':2,
  'wg_contains_multiple_PH':2, 'sf_t2_no_O':1, 'sf_t2_se_AE':2, 'wg_contains_multiple_DT':2, 'wg_starts_with_PA':2, 'sf_t2_abcpair':2, 'wg_contains_BL':1, 'sf_t2_5sw_P':2,
  'wg_contains_multiple_LI':2, 'sf_t2_e3v':2, 'sf_t2_ew_LE':2, 'wg_contains_B':1, 'sf_t2_bef_SP':2, 'wg_starts_with_CO':2, 'sf_id_c_SY':1, 'wg_starts_with_BE':2,
  'sf_t2_sev':2, 'sf_t2_c_GR':1, 'wg_starts_with_MA':2, 'sf_t2_min7':2, 'wg_contains_US':1, 'wg_ends_with_ID':2, 'wg_contains_UL':1, 'sf_t2_5_cR':2,
  'sf_t2_c_PR':1, 'sf_t2_mid_O':2, 'wg_contains_multiple_HR':2, 'sf_t2_5sw_B':2, 'wg_contains_multiple_AU':2, 'wg_contains_multiple_OR':2, 'sf_t2_c_TR':1, 'wg_contains_UT':1,
  'sf_t2_eqvc':2, 'wg_contains_EM':1, 'sf_t2_e1v':1, 'wg_starts_with_RA':2, 'wg_contains_multiple_OP':2, 'wg_contains_multiple_BP':2, 'sf_t2_e2c':2, 'sf_t2_se_TR':2,
  'wg_contains_LI':1, 'sf_t2_both_CL':2, 'wg_contains_OG':1, 'wg_contains_multiple_LR':2, 'wg_multiple_letter_A':2, 'sf_t2_c_ND':1, 'wg_contains_multiple_FL':2, 'wg_contains_multiple_LM':2,
  'wg_contains_multiple_ST':2, 'sf_t2_c_BR':1, 'wg_contains_multiple_LT':2, 'wg_contains_AS':1, 'wg_contains_EG':1, 'sf_t2_no_S':1, 'wg_contains_multiple_KN':2, 'wg_multiple_letter_O':2,
  'sf_t2_sw_SP':2, 'wg_contains_PER':1, 'wg_contains_UN':1, 'wg_contains_KAN':1, 'wg_starts_with_Y':2, 'wg_not_contains_multiple_ERT':2, 'wg_starts_with_SY':2, 'wg_not_contains_multiple_ATSN':2,
  'sf_t3_rep3':1, 'sf_t3_min8':2, 'wg_contains_ALA':1, 'wg_contains_V':1, 'sf_t3_1vt':2, 'wg_not_contains_multiple_AIO':2, 'wg_not_contains_multiple_AIM':2, 'wg_not_contains_multiple_AMD':2,
  'sf_t3_5_3v':2, 'wg_not_contains_multiple_ANSR':2, 'sf_t3_mid_R':2, 'sf_t3_m4v':1, 'wg_not_contains_multiple_MERG':2, 'wg_not_contains_multiple_IRU':2, 'sf_t3_6_dbl':2, 'wg_not_contains_multiple_RNT':2,
  'sf_t3_c_Z4':2, 'sf_t3_dbl':2, 'wg_contains_ERA':1, 'wg_not_contains_multiple_ARS':2, 'wg_not_contains_multiple_AST':2, 'sf_t3_7no_A':2, 'sf_t3_r78':2, 'wg_multiple_letter_U':2,
  'sf_t3_both_MN':2, 'wg_contains_multiple_NG':2, 'wg_not_contains_multiple_ENA':2, 'sf_t3_d4v':2, 'sf_t3_bef_BR':2, 'sf_t3_no_AO':2, 'wg_not_contains_multiple_ACU':2, 'wg_not_contains_multiple_ALR':2,
  'wg_not_contains_multiple_REM':2, 'wg_not_contains_multiple_USDLCM':2, 'sf_t3_7_3v':2, 'wg_not_contains_multiple_EIN':2, 'sf_t3_min9':2, 'wg_not_contains_multiple_SGIN':2, 'wg_not_contains_multiple_EGI':2, 'sf_t3_all_BER':2,
  'wg_length_range_7_9':2, 'sf_t3_same5':2, 'sf_id_c_MAN':1, 'wg_not_contains_multiple_AND':2, 'sf_t3_both_BR':2, 'wg_not_contains_multiple_AMS':2, 'wg_not_contains_multiple_RAN':2, 'sf_t3_e1v5':2,
  'sf_t3_ccc':2, 'sf_t3_6sw_T':2, 'wg_contains_BEL':1, 'sf_t3_no_RT':2, 'wg_contains_J':1, 'wg_not_contains_multiple_ACR':2, 'sf_t3_swC_noE':2, 'sf_t3_ex5c':2,
  'sf_t3_7no_S':2, 'wg_not_contains_multiple_ALN':2, 'wg_not_contains_multiple_EOS':2, 'sf_t3_am':2, 'wg_not_contains_multiple_AES':2, 'wg_not_contains_multiple_ICNG':2, 'wg_not_contains_P':1, 'sf_t3_7sw_R':2,
  'wg_not_contains_M':1, 'wg_not_contains_multiple_ELN':2, 'wg_not_contains_multiple_AET':2, 'wg_not_contains_multiple_AEP':2, 'sf_t3_se_MN':2, 'wg_not_contains_multiple_SDRT':2, 'sf_t3_altvc':2, 'wg_not_contains_multiple_AEI':2,
  'wg_not_contains_multiple_ACE':2, 'wg_not_contains_multiple_AEO':2, 'wg_not_contains_multiple_EIL':2, 'wg_not_contains_multiple_INT':2, 'wg_length_12':2, 'wg_not_contains_multiple_EMN':2, 'sf_t3_dc':2, 'wg_not_contains_multiple_ADS':2,
  'sf_t3_min10':2, 'sf_t3_no_ES':2, 'wg_not_contains_multiple_UOA':2, 'sf_t3_vgtc':2, 'wg_contains_PAN':1, 'wg_not_contains_multiple_GIA':2, 'wg_not_contains_multiple_SAOD':2, 'sf_t3_qwerty':2,
  'wg_contains_C':1, 'wg_not_contains_multiple_DEN':2, 'wg_not_contains_L':1, 'wg_contains_Z':1, 'sf_t3_6sw_M':2, 'wg_not_contains_multiple_MANGO':2, 'wg_not_contains_multiple_GIR':2, 'wg_not_contains_multiple_EIS':2,
  'sf_id_ew_KAN':2, 'wg_not_contains_multiple_OEDM':2, 'wg_not_contains_multiple_EMO':2, 'sf_t3_uniq6':2, 'wg_not_contains_multiple_TMRE':2, 'wg_contains_W':1, 'sf_t3_6_noE':2, 'wg_contains_EKS':1,
  'wg_not_contains_multiple_AIL':2, 'sf_t3_c_STR':1, 'wg_not_contains_multiple_EOT':2, 'wg_not_contains_multiple_ALP':2, 'wg_not_contains_multiple_GOA':2, 'wg_not_contains_multiple_INO':2, 'wg_not_contains_multiple_EIT':2, 'sf_t3_uniq7':2,
  'wg_not_contains_K':1, 'wg_contains_PRO':1, 'wg_not_contains_multiple_APS':2, 'sf_t3_cS_3v':2, 'sf_t3_7no_E':2, 'sf_t3_all_GRN':2, 'wg_not_contains_multiple_AMO':2, 'sf_t3_6ew_R':2,
  'sf_t3_m6c':1, 'wg_not_contains_multiple_NBS':2, 'sf_t3_se_PT':2, 'sf_t3_e4v':2, 'wg_ends_with_F':2, 'wg_not_contains_multiple_AGR':2, 'sf_t3_nz':1, 'sf_t3_same4':1,
  'sf_id_ew_LAH':2, 'sf_id_c_UNG':1, 'sf_id_suf_SI':2, 'sf_id_suf_ANG':2, 'sf_id_suf_ASI':2, 'sf_id_suf_IK':2, 'sf_id_suf_AK':2, 'sf_id_suf_AT':2,
  'sf_id_suf_AH':2, 'sf_id_suf_IA':2, 'sf_id_suf_IN':2, 'sf_id_suf_NGAN':2, 'sf_id_suf_IT':2, 'sf_id_suf_UNG':2, 'sf_id_suf_AI':2, 'sf_id_suf_UK':2,
  'sf_id_suf_UT':2, 'sf_id_suf_UR':2, 'sf_id_suf_ONG':2, 'sf_id_suf_UM':2, 'sf_id_suf_TIK':2, 'sf_id_suf_ISME':2, 'sf_id_suf_SIS':2, 'sf_id_suf_ENG':2,
  'sf_id_suf_SASI':2, 'sf_id_suf_ITAS':2, 'sf_id_suf_ISASI':2, 'sf_id_suf_IF':2, 'sf_id_suf_UH':2, 'sf_id_suf_FOBIA':2, 'sf_id_suf_TIS':2, 'sf_id_suf_MAN':2,
  'sf_id_suf_LOGI':2, 'sf_id_suf_TOR':2, 'sf_id_suf_TIF':2, 'sf_id_suf_IH':2, 'sf_id_suf_OSIS':2, 'sf_id_suf_NIK':2, 'sf_id_suf_NAL':2, 'sf_id_suf_METER':2,
  'sf_id_suf_ATIF':2, 'sf_id_suf_WAN':2, 'sf_id_suf_GRAFI':2, 'sf_id_suf_KAH':2, 'sf_id_suf_GEN':2, 'sf_id_suf_TIKA':2, 'sf_id_suf_TOMI':2, 'sf_id_suf_LOG':2,
  'sf_id_suf_GRAF':2, 'sf_id_suf_OID':2, 'sf_id_suf_GRAM':2, 'sf_id_suf_FILIA':2, 'sf_id_suf_ISTIK':2, 'sf_id_suf_RIUM':2, 'sf_id_suf_EKSI':2, 'sf_id_suf_IONAL':2,
  'sf_id_suf_NYA':2, 'sf_id_suf_METRI':2, 'sf_id_suf_NESIS':2, 'sf_id_suf_SIF':2, 'sf_id_suf_LOGIS':2, 'sf_id_suf_PATI':2, 'sf_id_suf_SIDA':2, 'sf_id_suf_LISIS':2,
  'sf_id_suf_MATIK':2, 'sf_id_suf_VITAS':2, 'sf_id_suf_ISTIS':2, 'sf_id_suf_SKOP':2, 'sf_id_suf_NIUM':2, 'sf_id_suf_DIUM':2, 'sf_id_suf_YAT':2, 'sf_id_suf_PUN':2,
  'sf_id_suf_GAMI':2, 'sf_id_suf_MANIA':2, 'sf_id_suf_SFER':2, 'sf_id_suf_FON':2, 'sf_id_suf_WATI':2, 'sf_id_suf_NOMI':2, 'sf_id_suf_DAYA':2, 'sf_id_suf_SIUM':2,
  'sf_id_suf_KRASI':2, 'sf_id_suf_KALA':2, 'sf_id_suf_HARA':2, 'sf_id_suf_SARI':2, 'sf_id_pre_ME':1, 'sf_id_pre_PE':1, 'sf_id_pre_KE':2, 'sf_id_pre_TE':2,
  'sf_id_pre_MENG':2, 'sf_id_pre_MEM':2, 'sf_id_pre_KO':2, 'sf_id_pre_PENG':2, 'sf_id_pre_MENY':2, 'sf_id_pre_PEM':2, 'sf_id_pre_DI':2, 'sf_id_pre_PENY':2,
  'sf_id_pre_PRA':2, 'sf_id_pre_PASCA':2, 'sf_id_pre_SWA':2, 'sf_id_pre_ADI':2, 'sf_id_pre_MAHA':2, 'sf_id_pre_TUNA':2, 'sf_id_pre_ANTAR':2, 'sf_id_pre_NIR':2,
  'sf_id_pre_DWI':2, 'sf_id_pre_TRI':2, 'sf_id_pre_PANCA':2, 'sf_id_pre_TATA':2, 'sf_id_pre_BINA':2, 'sf_id_pre_ANTI':2, 'sf_id_pre_PRO':2, 'sf_id_pre_NON':2,
  'sf_id_pre_BIO':2, 'sf_id_pre_PARA':2, 'sf_id_pre_POLI':2, 'sf_id_pre_DIS':2, 'sf_id_pre_HIPER':2, 'sf_id_pre_MIKRO':2, 'sf_id_pre_MULTI':2, 'sf_id_pre_SUB':2,
  'sf_id_pre_PRE':2, 'sf_id_pre_INTER':2, 'sf_id_pre_HIDRO':2, 'sf_id_pre_MONO':2, 'sf_id_pre_ISO':2, 'sf_id_pre_HIPO':2, 'sf_id_pre_AUTO':2, 'sf_id_pre_META':2,
  'sf_id_pre_TRANS':2, 'sf_id_pre_GEO':2, 'sf_id_pre_FOTO':2, 'sf_id_pre_TELE':2, 'sf_id_pre_ELEKTRO':2, 'sf_id_pre_EKO':2, 'sf_id_pre_NEURO':2, 'sf_id_pre_MAKRO':2,
  'sf_id_pre_NEO':2, 'sf_id_pre_PSIKO':2, 'sf_id_pre_MEGA':2, 'sf_id_pre_HOMO':2, 'sf_id_pre_SUPER':2, 'sf_id_pre_AERO':2, 'sf_id_pre_SEMI':2, 'sf_id_pre_RADIO':2,
  'sf_id_pre_INTRA':2, 'sf_id_pre_OTO':2, 'sf_id_pre_UNI':2, 'sf_id_pre_TERMO':2, 'sf_id_pre_EKSTRA':2, 'sf_id_pre_ZOO':2, 'sf_id_pre_AGRO':2, 'sf_id_pre_KONTRA':2,
  'sf_id_pre_ULTRA':2, 'sf_id_pre_AMFI':2, 'sf_id_pre_PROTO':2, 'sf_id_pre_KRIPTO':2, 'sf_id_pre_ASTRO':2, 'sf_id_pre_MILI':2, 'sf_id_pre_SOSIO':2, 'sf_id_pre_KARDIO':2,
  'sf_id_pre_NANO':2, 'sf_id_pre_DERMA':2, 'sf_id_cnf_PE_AN':2, 'sf_id_cnf_ME_KAN':2, 'sf_id_cnf_KE_AN':2, 'sf_id_cnf_MEN_KAN':2, 'sf_id_cnf_ME_I':2, 'sf_id_cnf_PEN_AN':2,
  'sf_id_cnf_MEN_I':2, 'sf_id_cnf_MENG_KAN':2, 'sf_id_cnf_PER_AN':2, 'sf_id_cnf_PENG_AN':2, 'sf_id_cnf_MEM_KAN':2, 'sf_id_cnf_BER_AN':2, 'sf_id_cnf_PEM_AN':2, 'sf_id_cnf_MENG_I':2,
  'sf_id_cnf_TER_I':2, 'sf_id_cnf_MENY_KAN':2, 'sf_id_cnf_MEM_I':2, 'sf_id_cnf_SE_AN':2, 'sf_id_cnf_PENY_AN':2, 'sf_id_cnf_MEMPER_KAN':2, 'sf_id_cnf_TER_KAN':2, 'sf_id_cnf_BER_KAN':2,
  'sf_id_cnf_DI_I':2, 'sf_id_cnf_PER_KAN':2, 'sf_id_cnf_SE_NYA':2, 'sf_id_inf_ER':2, 'sf_id_inf_EM':2, 'sf_id_inf_IN':2, 'sf_id_inf_EL':2, 'sf_id_inf_AH':2,
  'sf_id_inf_ENG':2, 'sf_id_inf_ANG':2, 'sf_id_inf_NGA':2, 'sf_id_inf_NGK':2, 'sf_id_inf_ERA':2, 'sf_id_inf_ELA':2, 'sf_id_inf_NTA':2, 'sf_id_inf_MBA':2,
  'sf_id_inf_UNG':2, 'sf_id_inf_NDA':2, 'sf_id_inf_MPA':2, 'sf_id_inf_NYA':2, 'sf_id_inf_TRA':2, 'sf_id_inf_GRA':2, 'sf_id_inf_STR':2, 'sf_id_inf_NTR':2,
  'sf_id_inf_KRO':2, 'sf_id_inf_NCI':2, 'sf_id_inf_NDR':2, 'sf_id_inf_MPL':2, 'sf_id_inf_KTR':2, 'sf_id_inf_SYA':2, 'sf_id_inf_SKR':2, 'sf_id_inf_KHA':2,
  'sf_id_inf_SPR':2, 'sf_id_t3_pal3':1, 'sf_id_t3_pal4':1, 'sf_id_t3_uniq8':2, 'sf_id_t3_uniq9':3, 'sf_id_t3_uniq10':3, 'sf_id_t3_rep4':2, 'sf_id_t3_rep5':3,
  'sf_id_t3_midkb':1, 'sf_id_t3_am6':2, 'sf_id_t3_am7':3, 'sf_id_t3_nz5':2, 'sf_id_t3_noAEI':3, 'sf_id_t3_noAEO':3, 'sf_id_t3_noAUE':3, 'sf_id_t3_1vt7':2,
  'sf_id_t3_1vt8':2, 'sf_id_t3_all5v':3, 'sf_id_t3_same7':2, 'sf_id_t3_same8':2, 'sf_id_t3_asc4':2, 'sf_id_t3_7noA':2, 'sf_id_t3_8noA':2, 'sf_id_t3_8noE':2,
  'sf_id_t3_8noAE':3, 'sf_id_t3_7noAI':2, 'sf_id_t3_7dbl':3, 'sf_id_t3_8dbl':3, 'sf_id_t3_7_2v':2, 'sf_id_t3_8_2v':3, 'sf_id_t3_7uniq':2, 'sf_id_t3_8uniq':2,
  'sf_id_t3_9uniq':3, 'sf_id_t3_7same':3, 'sf_id_t3_8same':3, 'sf_id_t3_7midK':3, 'sf_id_t3_7midN':3, 'sf_id_t3_7midR':3, 'sf_id_t3_7midS':3, 'sf_id_t3_7midT':3,
  'sf_id_t3_3E':2, 'sf_id_t3_3I':2, 'sf_id_t3_3N':2, 'sf_id_t3_3K':3, 'sf_id_t3_3R':3, 'sf_id_t3_3S':3, 'sf_id_t3_3T':3, 'sf_id_t3_4cons':3,
  'sf_id_t3_3vow':3, 'sf_id_t3_lhand6':2, 'sf_id_t3_rhand5':2, 'sf_id_t3_topkb6':3, 'sf_id_t3_midkb5':2, 'sf_id_t3_desc4':2, 'sf_id_t3_onlyVA':3, 'sf_id_t3_onlyVI':3,
  'sf_id_t3_onlyVE':3, 'sf_id_t3_onlyVO':3, 'sf_id_t3_onlyVU':3, 'sf_id_t3_ex16':2, 'sf_id_t3_ex17':2, 'sf_id_t3_ex18':2, 'sf_id_t3_6eqvc':2, 'sf_id_t3_8eqvc':2,
  'sf_id_t3_10eqvc':2, 'sf_id_t3_9_2v':3, 'sf_id_t3_9_3v':2, 'sf_id_t3_10_3v':3, 'sf_id_t3_7noAE':3, 'sf_id_t3_7noAO':2, 'sf_id_t3_7noEI':2, 'sf_id_t3_7noNR':2,
  'sf_id_t3_7noST':2, 'sf_id_t3_8noAI':2, 'sf_id_t3_8noEI':2, 'sf_id_t3_8noNS':2, 'sf_id_t3_8noRT':2, 'sf_id_t3_9noAE':3, 'sf_id_t3_9noAI':3, 'sf_id_t3_10uniq':3,
  'sf_id_t3_9dbl':3, 'sf_id_t3_10dbl':3, 'sf_id_t3_6same':2, 'sf_id_t3_9same':3, 'sf_id_t3_10same':3, 'sf_id_t3_5midK':2, 'sf_id_t3_5midM':2, 'sf_id_t3_5midN':2,
  'sf_id_t3_5midR':2, 'sf_id_t3_5midS':2, 'sf_id_t3_5midT':2, 'sf_id_t3_5midL':2, 'sf_id_t3_7midB':3, 'sf_id_t3_7midD':3, 'sf_id_t3_7midG':3, 'sf_id_t3_7midL':3,
  'sf_id_t3_7midM':3, 'sf_id_t3_7midP':3, 'sf_id_t3_9midA':3, 'sf_id_t3_9midE':3, 'sf_id_t3_9midI':3, 'sf_id_t3_9midN':3, 'sf_id_t3_9midR':3, 'sf_id_t3_9midS':3,
  'sf_id_t3_9midT':3, 'sf_id_t3_pos13':2, 'sf_id_t3_pos14':2, 'sf_id_t3_pos25':2, 'sf_id_t3_pos2end':2, 'sf_id_t3_altvc8':2, 'sf_id_t3_altvc9':2, 'sf_id_t3_4repTypes':2,
  'sf_id_t3_3L':3, 'sf_id_t3_3M':3, 'sf_id_t3_3P':3, 'sf_id_t3_3G':3, 'sf_id_t3_3O':3, 'sf_id_t3_3U':3, 'sf_id_t3_4A':3, 'sf_id_t3_4E':3,
  'sf_id_t3_4I':3, 'sf_id_t3_4N':3, 'sf_id_t3_no4AEIN':3, 'sf_id_t3_no4AIOR':3, 'sf_id_t3_no4AENT':3, 'sf_id_t3_pairZK':3, 'sf_id_t3_pairZM':3, 'sf_id_t3_pairZT':3,
  'sf_id_t3_pairZB':3, 'sf_id_t3_pairZL':3, 'sf_id_t3_pairZP':3, 'sf_id_t3_pairZD':3, 'sf_id_t3_pairZG':3, 'sf_id_t3_pairZH':3, 'sf_id_t3_pairVB':3, 'sf_id_t3_pairVG':3,
  'sf_id_t3_pairVD':3, 'sf_id_t3_pairVH':3, 'sf_id_t3_pairFW':3, 'sf_id_t3_pairFY':3, 'sf_id_t3_pairJW':3, 'sf_id_t3_pairJY':3, 'sf_id_t3_pairCW':3, 'sf_id_t3_pairCY':3,
  'sf_id_t3_pairWY':3, 'sf_id_t3_triZAR':3, 'sf_id_t3_triZIN':3, 'sf_id_t3_triZAT':3, 'sf_id_t3_triZAN':3, 'sf_id_t3_triJMP':3, 'sf_id_t3_triJDL':3, 'sf_id_t3_triCPT':3,
  'sf_id_t3_triCDR':3, 'sf_id_t3_triWKT':3, 'sf_id_t3_triWBR':3, 'sf_id_t3_triWSP':3, 'sf_id_t3_triYBR':3, 'sf_id_t3_triHDP':3, 'sf_id_t3_triHCR':3, 'sf_id_t3_triBJK':3,
  'sf_id_t3_qCMPR':3, 'sf_id_t3_qCNTK':3, 'sf_id_t3_qDLMP':3, 'sf_id_t3_qJLNG':3, 'sf_id_t3_qJMPN':3, 'sf_id_t3_qWNTR':3, 'sf_id_t3_qBCRT':3, 'sf_id_t3_qBHSR':3,
  'sf_id_t3_qBJRN':3, 'sf_id_t3_qGHRS':3, 'sf_id_t3_qHPST':3, 'sf_id_t3_qWRNG':3, 'sf_id_t3_cZnoA':3, 'sf_id_t3_cZnoAI':2, 'sf_id_t3_cZnoAE':3, 'sf_id_t3_cVnoAI':3,
  'sf_id_t3_cVnoAE':3, 'sf_id_t3_cFnoAEI':2, 'sf_id_t3_cJnoAEI':3, 'sf_id_t3_cWnoAEI':2, 'sf_id_t3_cCnoAEI':3, 'sf_id_t3_cYnoAEI':3, 'sf_id_t3_pal5':2, 'sf_id_t3_subpal4':2,
  'sf_id_t3_subpal5':2, 'sf_id_t3_anadrom4':1, 'sf_id_t3_anadrom5':2, 'sf_id_t3_anadrom6':2, 'sf_id_t3_mir2_6':3, 'sf_id_t3_mir2_8':3, 'sf_id_t3_mir3_6':3, 'sf_id_t3_rep2_6':3,
  'sf_id_t3_rep2_8':3, 'sf_id_t3_rep3_6':3, 'sf_id_t3_halves6':3, 'sf_id_t3_vpal4':3, 'sf_id_t3_vpal5':3, 'sf_id_t3_cpal4':3, 'sf_id_t3_cpal5':3, 'sf_id_t1_2repTypes':1,
  'sf_id_t1_3repTypes':1, 'sf_id_t1_vowRep':1, 'sf_id_t1_consRep':1, 'sf_id_t1_uniq4':1, 'sf_id_t1_startCons':1, 'sf_id_t1_min3c':1, 'sf_id_t1_min7c':1, 'sf_id_t1_consGtVow':1,
  'sf_id_t1_adj2c':1, 'sf_id_t1_2distV':1, 'sf_id_t1_min5v':1, 'sf_id_t1_evenV':1, 'sf_id_t1_oddV':1, 'sf_id_t1_startLtEnd':1, 'sf_id_t1_startGtEnd':1, 'sf_id_t1_vowEven5':2,
  'sf_id_t1_vowOdd5':2, 'sf_id_t2_noTopKb':2, 'sf_id_t2_noMidKb':2, 'sf_id_t2_noBotKb5':2, 'sf_id_t2_altHand5':2, 'sf_id_t2_lhand4':2, 'sf_id_t2_rhand4':1, 'sf_id_t2_adjEnds5':2,
  'sf_id_t2_revPair5':2, 'sf_id_t2_2consecPair':2, 'sf_id_t2_onlyKZ5':2, 'sf_id_t2_vowAsc3':2, 'sf_id_t2_ex2c':2, 'sf_id_t2_ex6c':2, 'sf_id_t2_ex7c':2, 'sf_id_t2_2cClust':2,
  'sf_id_t2_uniqC5':2, 'sf_id_t2_start3c':2, 'sf_id_t2_uniqV3':2, 'sf_id_t2_vowDesc3':2, 'sf_id_t2_firstMid5':2, 'sf_id_t2_lastMid5':2, 'sf_id_t2_2ndEq2ndLast5':2, 'sf_id_t2_3rdEq3rdLast6':2,
  'sf_id_t3_ex8c':2, 'sf_id_t3_ex9c':3, 'sf_id_t3_ex10c':3, 'sf_id_t3_min11c':3, 'sf_id_t3_3cClust':2, 'sf_id_t3_uniqC6':2, 'sf_id_t3_uniqC7':3, 'sf_id_t3_consAsc4':3,
  'sf_id_t3_consDesc4':3, 'sf_id_t3_noTopKb6':3, 'sf_id_t3_noMidKb6':3, 'sf_id_t3_noBotKb10':2, 'sf_id_t3_altHand7':3, 'sf_id_t3_altHand8':3, 'sf_id_t3_lhand7':3, 'sf_id_t3_rhand6':3,
  'sf_id_t3_3consecAlpha':3, 'sf_id_t3_onlyAJ5':2, 'sf_id_t3_onlyKZ7':3, 'sf_id_t3_adjEnds7':2, 'sf_id_t3_vowEven7':2, 'sf_id_t3_vowOdd7':2, 'sf_id_t3_uniqV4':2, 'sf_id_t3_vowAsc4':2,
  'sf_id_t3_vowDesc4':2, 'sf_id_t3_firstMid7':3, 'sf_id_t3_lastMid7':3, 'sf_id_t3_2ndEq2ndLast8':2, 'sf_id_t3_no5AEIRS':3, 'sf_id_t3_no5AENRT':3, 'sf_id_t1_end2v4':1, 'sf_id_t1_abab4':2,
  'sf_id_t1_behead5':2, 'sf_id_t1_v2_ai':1, 'sf_id_t1_v2_au':1, 'sf_id_t2_vis_straight5':2, 'sf_id_t2_vis_nohole5':2, 'sf_id_t2_kvvk4':1, 'sf_id_t2_midalpha5':2, 'sf_id_t2_max3u5':2,
  'sf_id_t2_1constype4':2, 'sf_id_t2_vratio60':2, 'sf_id_t3_vis_mirror4':3, 'sf_id_t3_vis_curved4':2, 'sf_id_t3_vkkv4':2, 'sf_id_t3_2ng':2, 'sf_id_t3_nosingle4':3, 'sf_id_t3_2rare':3,
  'sf_id_t3_min11':2, 'sf_id_cx_SI':1, 'sf_id_cx_LA':1, 'sf_id_cx_MEN':1, 'sf_id_cx_MA':1, 'sf_id_cx_GA':1, 'sf_id_cx_TI':1, 'sf_id_cx_ENG':1,
  'sf_id_cx_BA':1, 'sf_id_cx_PA':1, 'sf_id_cx_NA':1, 'sf_id_cx_DA':1, 'sf_id_cx_PEN':1, 'sf_id_cx_NI':1, 'sf_id_cx_DI':1, 'sf_id_cx_NGA':1,
  'sf_id_cx_MI':1, 'sf_id_cx_HA':1, 'sf_id_cx_KU':1, 'sf_id_cx_TU':1, 'sf_id_cx_BU':1, 'sf_id_cx_TAN':2, 'sf_id_cx_LAN':2, 'sf_id_cx_KI':2,
  'sf_id_cx_MEM':2, 'sf_id_cx_PU':2, 'sf_id_cx_DU':2, 'sf_id_cx_ONG':2, 'sf_id_cx_SAN':2, 'sf_id_cx_NTA':2, 'sf_id_cx_MBA':2, 'sf_id_cx_NDA':2,
  'sf_id_cx_NGE':2, 'sf_id_cx_BAN':2, 'sf_id_cx_NTI':2, 'sf_id_cx_PEM':2, 'sf_id_cx_NU':2, 'sf_id_cx_HAN':2, 'sf_id_cx_NGI':2, 'sf_id_cx_KAR':2,
  'sf_id_cx_NAN':2, 'sf_id_cx_JU':2, 'sf_id_cx_TRA':2, 'sf_id_cx_KON':2, 'sf_id_cx_MPA':2, 'sf_id_cx_MEL':2, 'sf_id_cx_KAL':2, 'sf_id_cx_TRI':2,
  'sf_id_cx_KEL':2, 'sf_id_cx_DAN':2, 'sf_id_cx_LOG':2, 'sf_id_cx_NGU':2, 'sf_id_cx_MBU':2, 'sf_id_cx_PAR':2, 'sf_id_cx_TRO':2, 'sf_id_cx_CU':2,
  'sf_id_cx_HU':2, 'sf_id_cx_PEL':2, 'sf_id_cx_RKA':2, 'sf_id_cx_GRA':2, 'sf_id_cx_LANG':2, 'sf_id_cx_MBI':3, 'sf_id_cx_RSA':3, 'sf_id_cx_NTO':3,
  'sf_id_cx_BIO':3, 'sf_id_cx_KRI':3, 'sf_id_cx_MPI':3, 'sf_id_cx_SKA':3, 'sf_id_cx_DAL':3, 'sf_id_cx_HAR':3, 'sf_id_cx_LKA':3, 'sf_id_cx_GANG':3,
  'sf_id_cx_FIK':3, 'sf_id_cx_BUNG':3, 'sf_id_cx_MPO':3, 'sf_id_cx_WAR':3, 'sf_id_cx_DRO':3, 'sf_id_cx_MANG':3, 'sf_id_cx_SANG':3, 'sf_id_cx_ISO':3,
  'sf_id_cx_RPA':3, 'sf_id_cx_JANG':3, 'sf_id_cx_NAR':3, 'sf_id_cx_TUNG':3, 'sf_id_cx_FOR':3, 'sf_id_cx_POS':3, 'sf_id_cx_NANG':3, 'sf_id_cx_KRA':3,
  'sf_id_cx_VER':3, 'sf_id_cx_YANG':3, 'sf_id_cx_BRA':3, 'sf_id_cx_HAL':3, 'sf_id_cx_RUNG':3, 'sf_id_cx_KANG':3, 'sf_id_cx_LUNG':3, 'sf_id_cx_WAL':3,
  'sf_id_cb2_AN':1, 'sf_id_cb2_EN':1, 'sf_id_cb2_AR':1, 'sf_id_cb2_ER':1, 'sf_id_cb2_AK':1, 'sf_id_cb2_AT':1, 'sf_id_cb2_AM':1, 'sf_id_cb2_IN':1,
  'sf_id_cb2_AS':1, 'sf_id_cb2_IR':1, 'sf_id_cb2_IS':1, 'sf_id_cb2_ES':1, 'sf_id_cb2_IT':1, 'sf_id_cb2_TN':1, 'sf_id_cb2_KR':1, 'sf_id_cb2_UN':1,
  'sf_id_cb2_ON':1, 'sf_id_cb2_LN':1, 'sf_id_cb2_OR':1, 'sf_id_cb2_KS':1, 'sf_id_cb2_UR':1, 'sf_id_cb2_UK':1, 'sf_id_cb2_BN':1, 'sf_id_cb2_US':1,
  'sf_id_cb2_PS':1, 'sf_id_cb3_KAN':2, 'sf_id_cb3_KEN':2, 'sf_id_cb3_TAN':2, 'sf_id_cb3_TRA':2, 'sf_id_cb3_TEN':2, 'sf_id_cb3_KRA':2, 'sf_id_cb3_PAN':2,
  'sf_id_cb3_LAN':2, 'sf_id_cb3_SAR':2, 'sf_id_cb3_PEN':2, 'sf_id_cb3_SEN':2, 'sf_id_cb3_MAR':2, 'sf_id_cb3_TIR':2, 'sf_id_cb3_SIR':2, 'sf_id_cb3_STA':2,
  'sf_id_cb3_PRA':2, 'sf_id_cb3_KIR':2, 'sf_id_cb3_BAR':2, 'sf_id_cb3_GAR':2, 'sf_id_cb3_GRA':2, 'sf_id_cb3_BEN':2, 'sf_id_cb3_TOR':2, 'sf_id_cb3_PIR':2,
  'sf_id_cb3_KOR':2, 'sf_id_cb3_SOR':2, 'sf_id_cb3_MNT':2, 'sf_id_cb3_KRS':2, 'sf_id_cb2_BG':2, 'sf_id_cb2_HN':2, 'sf_id_cb3_DAR':2, 'sf_id_cb3_TUR':2,
  'sf_id_cb3_PRT':2, 'sf_id_cb3_BLA':2, 'sf_id_cb3_NPT':2, 'sf_id_cb3_KUR':2, 'sf_id_cb4_DKRS':3, 'sf_id_cbno_V_OU':3, 'sf_id_cb4_BMNT':3, 'sf_id_cb2_JS':3,
  'sf_id_cb2_WM':3, 'sf_id_cb3_CNT':3, 'sf_id_cb3_JLN':3, 'sf_id_cbno_Y_AI':3, 'sf_id_cbno_F_AE':3, 'sf_id_cbno_H_AIU':3, 'sf_id_cb4_FKRT':3, 'sf_id_cbno_D_AEI':3,
  'sf_id_cb2_CS':3, 'sf_id_cb2_WP':3, 'sf_id_cbno_C_AE':3, 'sf_id_cb4_BGLR':3, 'sf_id_cb2_HW':3, 'sf_id_cbno_J_AE':3, 'sf_id_cbno_H_AEI':3, 'sf_id_cb4_FLRS':3,
  'sf_id_cb4_HMNT':3, 'sf_id_cb3_JKT':3, 'sf_id_cb4_HKRS':3, 'sf_id_cbno_F_AI':3, 'sf_id_cb4_BLMP':3, 'sf_id_cbno_W_AI':3, 'sf_id_cbno_Y_AE':3, 'sf_id_cbno_Z_EO':3,
  'sf_id_cbno_W_AE':3, 'sf_id_cb4_BDGR':3, 'sf_id_cb3_WRG':3, 'sf_id_cb4_BHLR':3, 'sf_id_cb4_CKRT':3, 'sf_id_cb4_JMNT':3, 'sf_id_cb4_DHNS':3, 'sf_id_st2_KA':1,
  'sf_id_en8_IN':3, 'sf_id_en8_AT':3, 'sf_id_en8_AH':3, 'sf_id_en8_OR':3, 'sf_id_en8_US':3, 'sf_id_en8_AR':3, 'sf_id_en8_AK':3, 'sf_id_en8_IT':3,
  'sf_id_en8_UR':3, 'sf_id_en8_IR':3, 'sf_id_en8_UK':3, 'sf_id_en8_UT':3, 'sf_id_en2_FILI':3, 'sf_id_cf1_PN':1, 'sf_id_cf1_KN':1, 'sf_id_cf1_MI':1,
  'sf_id_cf1_BN':2, 'sf_id_cf1_PA':2, 'sf_id_cf1_BA':2, 'sf_id_cf1_SN':2, 'sf_id_cf1_MK':2, 'sf_id_cf1_PI':2, 'sf_id_cf1_MA':2, 'sf_id_cf1_SA':2,
  'sf_id_cf1_BI':2, 'sf_id_cf1_MG':2, 'sf_id_cf1_BG':2, 'sf_id_cf1_TN':2, 'sf_id_cf1_KA':2, 'sf_id_cf1_KI':2, 'sf_id_cf1_MT':2, 'sf_id_cf1_BK':2,
  'sf_id_cf1_TI':2, 'sf_id_cf1_SI':2, 'sf_id_cf1_PS':2, 'sf_id_cf1_MS':2, 'sf_id_cf1_AI':2, 'sf_id_cf1_MR':2, 'sf_id_cf1_PK':2, 'sf_id_cf1_BT':2,
  'sf_id_cf1_AN':2, 'sf_id_inf2_NG':2, 'sf_id_inf2_NT':2, 'sf_id_inf2_ND':2, 'sf_id_inf2_MB':2, 'sf_id_inf2_MP':2, 'sf_id_inf2_ST':2, 'sf_id_inf2_TR':2,
  'sf_id_inf2_NY':2, 'sf_id_inf2_NGG':2, 'sf_id_inf2_RK':2, 'sf_id_inf2_RS':2, 'sf_id_inf2_KS':2, 'sf_id_inf2_NS':2, 'sf_id_inf2_NC':2, 'sf_id_inf2_RT':2,
  'sf_id_inf2_RH':3, 'sf_id_inf2_BL':3, 'sf_id_inf2_PS':3, 'sf_id_inf2_GL':3, 'sf_id_inf2_KH':3, 'sf_id_inf2_NF':3, 'sf_id_inf2_SY':3,
  'sf_id_inf2_LM':3, 'sf_id_inf2_RW':3, 'sf_id_inf2_SL':3, 'sf_id_inf2_FL':3, 'sf_id_inf2_LS':3, 'sf_id_inf2_MPR':3, 'sf_id_inf2_FR':3, 'sf_id_inf2_LB':3,
  'sf_id_inf2_LP':3, 'sf_id_inf2_MBR':3, 'sf_id_inf2_NGL':3, 'sf_id_inf2_LG':3, 'sf_id_inf2_LD':3, 'sf_id_inf2_SW':3, 'sf_id_inf2_NB':3, 'sf_id_inf2_LR':3,
  'sf_id_stmin_PRO_8':3, 'sf_id_stmin_KON_9':3, 'sf_id_stmin_PRA_8':3, 'sf_id_stmin_PEL_9':3, 'sf_id_stmin_PAN_9':3, 'sf_id_stmin_TRA_8':3, 'sf_id_stmin_KOM_9':3, 'sf_id_stmin_KRI_8':3,
  'sf_id_stmin_SEL_9':3, 'sf_id_stmin_PLA_7':3, 'sf_id_stex_MA_8':3, 'sf_id_stex_PA_8':3, 'sf_id_stex_BA_8':3, 'sf_id_stex_SA_8':3, 'sf_id_stex_TA_8':3, 'sf_id_stex_SEL_8':3,
  'sf_id_stno8_R_A':3, 'sf_id_stno8_C_A':3, 'sf_id_enmin_TOR_9':3, 'sf_id_enmin_TIS_9':3, 'sf_id_enmin_PAN_9':3, 'sf_id_enmin_RIK_8':3, 'sf_id_enmin_RIS_8':3, 'sf_id_enmin_LIS_8':3,
  'sf_id_enmin_NIS_8':3, 'sf_id_enmin_LIK_8':3, 'sf_id_enmin_GIS_8':3, 'sf_id_enmin_MIK_8':3, 'sf_id_enmin_UL_9':3, 'sf_id_enmin_LAS_8':3, 'sf_id_enex_UNG_8':3, 'sf_id_enex_ING_8':3,
  'sf_id_enex_TIK_8':3, 'sf_id_enex_SIS_8':3, 'sf_id_enex_OT_8':3, 'sf_id_cf8_DI':3, 'sf_id_cf8_BR':3, 'sf_id_cf8_MH':3, 'sf_id_cf8_TK':3, 'sf_id_cf8_SG':3,
  'sf_id_cf8_PR':3, 'sf_id_cf8_TA':3, 'sf_id_cf8_BS':3, 'sf_id_cf8_PT':3, 'sf_id_cf8_KS':3, 'sf_id_cf8_PL':3, 'sf_id_cf8_AN':3, 'sf_id_cf8_TS':3,
  'sf_id_cf8_HA':3, 'sf_id_cf8_BH':3, 'sf_id_cf8_TR':3, 'sf_id_cf8_RI':3, 'sf_id_cf8_BL':3, 'sf_id_cf8_GN':3, 'sf_id_cf8_KR':3, 'sf_id_cf8_HI':3,
  'sf_id_cf8_DA':3, 'sf_id_cf8_PM':3, 'sf_id_cf8_SK':3, 'sf_id_cf8_HS':3, 'sf_id_cf8_AK':3, 'sf_id_cf8_SR':3, 'sf_id_cf8_DN':3, 'sf_id_cf8_PH':3,
  'sf_id_cf8_TL':3, 'sf_id_cf8_NI':3, 'sf_id_cf8_ST':3, 'sf_id_cf8_AE':3, 'sf_id_cf8_TH':3, 'sf_id_cf8_NA':3, 'sf_id_infng_GN':3, 'sf_id_infng_GKR':3,
  'sf_id_infng_GKL':3, 'sf_id_infng_GGR':3, 'sf_id_inf3_KT':2, 'sf_id_inf3_NJ':2, 'sf_id_inf3_SM':2, 'sf_id_inf3_RM':2, 'sf_id_inf3_KR':2, 'sf_id_inf3_RP':2,
  'sf_id_inf3_RB':2, 'sf_id_inf3_RG':2, 'sf_id_inf3_HK':3, 'sf_id_inf3_RF':3, 'sf_id_inf3_MF':3, 'sf_id_inf3_SF':3, 'sf_id_inf3_BS':3, 'sf_id_inf3_KN':3,
  'sf_id_inf3_MN':3, 'sf_id_inf3_TN':3, 'sf_id_cx2_ME':1, 'sf_id_cx2_PE':1, 'sf_id_cx2_TE':1, 'sf_id_cx2_BE':1, 'sf_id_cx2_KE':1, 'sf_id_cx2_IK':1,
  'sf_id_cx2_SE':1, 'sf_id_cx2_RO':1, 'sf_id_cx2_NT':1, 'sf_id_cx2_IA':1, 'sf_id_cx2_IT':1, 'sf_id_cx2_EK':1, 'sf_id_cx2_LE':1, 'sf_id_cx2_KO':1,
  'sf_id_cx2_RE':1, 'sf_id_cx2_ALI':2, 'sf_id_cx2_ELA':2, 'sf_id_cx2_IKA':2, 'sf_id_cx2_ENY':2, 'sf_id_cx2_AKA':2, 'sf_id_cx2_EMB':2, 'sf_id_cx2_ANT':2,
  'sf_id_cx2_ERS':2, 'sf_id_cx2_END':2, 'sf_id_cx2_ELE':2, 'sf_id_cx2_ERI':2, 'sf_id_cx2_ATA':2, 'sf_id_cx2_ITA':2, 'sf_id_cx2_ANA':2, 'sf_id_cx2_ENT':2,
  'sf_id_cx2_KTI':3, 'sf_id_cx2_DER':3, 'sf_id_cx2_IKO':3, 'sf_id_cx2_GAM':3, 'sf_id_cx2_NGS':3, 'sf_id_cx2_ANDA':3, 'sf_id_cx2_LAR':3, 'sf_id_cx2_RUN':3,
  'sf_id_cx2_LIM':3, 'sf_id_cx2_NIK':3, 'sf_id_cx2_SEK':3, 'sf_id_cx2_TEL':3, 'sf_id_cx2_ENDE':3, 'sf_id_cx2_KASI':3, 'sf_id_cx2_GRAF':3, 'sf_id_cf2_TK':1,
  'sf_id_cf2_TA':1, 'sf_id_cf2_PG':1, 'sf_id_cf2_KG':1, 'sf_id_cf2_KS':1, 'sf_id_cf2_TG':1, 'sf_id_cf2_ML':1, 'sf_id_cf2_SG':1, 'sf_id_cf2_AS':1,
  'sf_id_cf2_ST':1, 'sf_id_cf2_SK':1, 'sf_id_cf2_PR':1, 'sf_id_cf2_MH':2, 'sf_id_cf2_BS':2, 'sf_id_cf2_SR':2, 'sf_id_cf2_KT':2, 'sf_id_cf2_DI':2,
  'sf_id_cf2_KR':2, 'sf_id_cf2_TS':2, 'sf_id_cf2_PL':2, 'sf_id_cf2_BL':2, 'sf_id_cf2_BH':2, 'sf_id_cf2_ME_AN':2, 'sf_id_cf2_BE_AN':2, 'sf_id_cf2_ME_NG':2,
  'sf_id_cf2_BE_NG':2, 'sf_id_cf2_PE_NG':2, 'sf_id_cf2_TE_AN':2, 'sf_id_cf8b_MK':2, 'sf_id_cf8b_BG':2, 'sf_id_cf8b_PI':2, 'sf_id_cf8b_BI':2, 'sf_id_cf8b_PA':2,
  'sf_id_cf8b_MT':2, 'sf_id_cf8b_TN':2, 'sf_id_cf8b_SN':2, 'sf_id_cf8b_BA':2, 'sf_id_cf8b_TI':2, 'sf_id_cf8b_EI':3, 'sf_id_cf8b_FI':3, 'sf_id_cf8b_ME_SI':3,
  'sf_id_cf8b_BE_SI':3, 'sf_id_cf8b_DE_SI':3, 'sf_id_cf8b_RE_SI':3, 'sf_id_cf8b_KO_SI':3, 'sf_id_cf8b_PE_KAN':3, 'sf_id_cf8b_TE_KAN':3, 'sf_id_cf8b_KE_KAN':3, 'sf_id_az_c_H':1,
  'sf_id_az_c_Q':2, 'sf_id_az_c_X':3, 'sf_id_az_sw_Q':2, 'sf_id_az_sw_X':3, 'sf_id_az_ew_U':1, 'sf_id_az_ew_O':1, 'sf_id_az_ew_C':1, 'sf_id_az_ew_B':2,
  'sf_id_az_ew_Y':2, 'sf_id_az_ew_V':2, 'sf_id_az_ew_Z':2, 'sf_id_az_ew_W':2, 'sf_id_az_ew_J':2, 'sf_id_az_2K':2, 'sf_id_az_2G':2, 'sf_id_az_2P':2,
  'sf_id_az_2B':2, 'sf_id_az_2D':2, 'sf_id_az_2H':2, 'sf_id_az_2F':2, 'sf_id_az_2J':2, 'sf_id_az_2W':3, 'sf_id_az_2Y':3, 'sf_id_az_2V':3,
  'sf_id_az_3A':2, 'sf_id_az_3B':3,
  'sf_id_stno8_G_A':3, 'sf_id_stno8_D_A':3, 'sf_id_stno8_F_A':3, 'sf_id_stno8_L_A':3, 'sf_id_stno8_O_A':3, 'sf_id_stno8_I_A':3, 'sf_id_stno8_J_E':3, 'sf_id_stno8_H_I':3, 'sf_id_stno8_C_N':3, 'sf_id_stno8_W_E':3, 'sf_id_stno8_E_I':3, 'sf_id_stno8_V_N':3, 'sf_id_st3_KOL':3, 'sf_id_st3_SIN':3, 'sf_id_st3_HID':3, 'sf_id_st3_TAK':3, 'sf_id_st3_SEN':3, 'sf_id_st3_GER':3, 'sf_id_st3_ELE':3, 'sf_id_st3_SAN':3,
  'sf_id_st1_vdiff':1, 'sf_id_st1_vclust':1, 'sf_id_st1_vgt':1, 'sf_id_st3_onlyAU':3, 'sf_id_st3_onlyAO':3, 'sf_id_st3_onlyIU':3, 'sf_id_st3_onlyEI':3, 'sf_id_st3_onlyEU':3, 'sf_id_st3_onlyEO':3, 'sf_id_st3_onlyIO':3, 'sf_id_st3_onlyOU':3, 'sf_id_st3_onlyAOU':3, 'sf_id_st3_onlyEIU':3, 'sf_id_vis1_nodesc':1, 'sf_id_vis1_hole2':1, 'sf_id_vis1_hole3':1, 'sf_id_vis2_noasc':2, 'sf_id_vis2_desc2':2, 'sf_id_vis2_hole6':2, 'sf_id_vis3_nohole8':3, 'sf_id_vis3_str8':3, 'sf_id_vis3_hole7':3, 'sf_id_vis3_noasc10':3, 'sf_id_vis3_noasc11':3, 'sf_id_vis3_nodesc14':3, 'sf_id_vis3_desc4':3, 'sf_id_pos1_2A':1, 'sf_id_pos1_2E':1, 'sf_id_pos1_2I':1, 'sf_id_pos1_2lA':1, 'sf_id_pos1_2lN':1, 'sf_id_pos3_befGB':3, 'sf_id_pos3_befHK':3, 'sf_id_pos3_befBJ':3, 'sf_id_pos3_befDG':3, 'sf_id_pos3_befFT':3, 'sf_id_pos3_befCK':3, 'sf_id_pos3_befWR':3, 'sf_id_pos3_befJN':3, 'sf_id_pos3_befVT':3, 'sf_id_pos3_befZA':3, 'sf_id_pos3_2K':3, 'sf_id_pos3_2S':3, 'sf_id_pos3_2T':3, 'sf_id_pos3_2lK':3, 'sf_id_ab3_FZ':3, 'sf_id_ab3_BP':3, 'sf_id_ab3_AD_TZ':3, 'sf_id_ab3_SZ_AD':3, 'sf_id_kb3_noBot11':3, 'sf_id_kb3_noBot12':3, 'sf_id_kb3_noBotAE8':3, 'sf_id_aa2_noPre':2, 'sf_id_aa2_noSuf':2, 'sf_id_syl1_ex2':1, 'sf_id_syl1_ex3':1, 'sf_id_syl1_min3':1, 'sf_id_syl2_ex4':2, 'sf_id_syl2_ex5':2, 'sf_id_syl2_ex6':2, 'sf_id_syl2_4noA':2, 'sf_id_syl3_ex7':3, 'sf_id_syl3_min7':3, 'sf_id_syl3_2syl8':3, 'sf_id_syl3_5noA':3, 'sf_id_syl3_5noI':2, 'sf_id_syl3_6noA':3, 'sf_id_syl3_6noE':3, 'sf_id_syl3_6noI':3, 'sf_id_syl3_ex8':3, 'sf_id_syl3_6noN':3
};
(function() {
  for (var i = 0; i < WC_SF_CATALOG.length; i++) {
    var d = WC_SF_CATALOG[i];
    if (!d || !d.id || WC_ID_CALIBRATED_TIER[d.id] !== undefined) continue;
    if (d.id.indexOf('sf_id_inf3_t') === 0 || d.id.indexOf('sf_id_inf4_t') === 0 || d.id.indexOf('sf_id_ex_') === 0 || d.id.indexOf('sf_id_mc_') === 0 || d.id.indexOf('sf_id_aa') === 0) {
      WC_ID_CALIBRATED_TIER[d.id] = d.tier;
    }
  }
})();
var WC_EN_CALIBRATED_TIER = {"sf_t1_c_ER":1,"sf_t1_c_AN":1,"sf_t1_c_IN":1,"sf_t1_c_ST":1,"sf_t1_c_ON":1,"sf_t1_c_AR":1,"sf_t1_c_OR":1,"sf_t1_c_AL":1,"sf_t1_c_EN":1,"sf_t1_c_EA":1,"sf_t1_c_OU":1,"sf_t1_c_AT":1,"sf_t2_c_QU":1,"sf_t2_c_CH":1,"sf_t2_c_TH":1,"sf_t2_c_SH":1,"sf_t2_c_CK":1,"sf_t2_c_NG":1,"sf_t2_c_ND":1,"sf_t2_c_TR":1,"sf_t2_c_PR":1,"sf_t2_c_GR":1,"sf_t2_c_BR":1,"sf_t2_c_CR":1,"sf_t2_c_SP":1,"sf_t3_c_STR":1,"sf_t3_c_TCH":1,"sf_t3_c_ACK":1,"sf_t3_c_IGH":1,"sf_t3_c_EAR":1,"sf_t3_c_OUT":1,"sf_t1_sw_B":1,"sf_t1_sw_S":1,"sf_t1_sw_T":1,"sf_t1_sw_M":1,"sf_t1_sw_P":1,"sf_t1_sw_A":1,"sf_t1_sw_C":1,"sf_t1_sw_D":1,"sf_t1_sw_F":2,"sf_t1_sw_G":2,"sf_t1_sw_H":2,"sf_t1_sw_L":2,"sf_t1_sw_R":2,"sf_t1_sw_W":2,"sf_t1_sw_ST":2,"sf_t1_ew_ED":1,"sf_t1_ew_LY":1,"sf_t1_ew_ER":1,"sf_t1_ew_ING":1,"sf_t1_ew_ES":1,"sf_t1_ew_AL":1,"sf_t2_ew_ING7":2,"sf_t2_ew_LE":2,"sf_t2_se_SE":2,"sf_t2_sw_CH":2,"sf_t2_sw_SH":2,"sf_t2_sw_TR":2,"sf_t2_sw_PR":2,"sf_t2_sw_BR":2,"sf_t2_sw_RE":2,"sf_t2_sw_SP":2,"sf_t2_ew_EN":2,"sf_t2_ew_OR":2,"sf_t2_ew_IC":2,"sf_t2_ew_NT":2,"sf_t2_ew_ST":2,"sf_t2_ew_ER7":2,"sf_t2_se_CE":2,"sf_t2_se_BR":2,"sf_t2_se_TR":2,"sf_t2_se_AE":2,"sf_t3_ew_TION":2,"sf_t3_ew_MENT":2,"sf_t3_ew_NESS":2,"sf_t3_ew_ABLE":2,"sf_t3_ew_OUS":2,"sf_t3_se_MN":2,"sf_t3_se_PT":2,"sf_t1_ex3":1,"sf_t1_ex4":1,"sf_t1_ex5":2,"sf_t1_max4":1,"sf_t1_max5":1,"sf_t1_r45":1,"sf_t1_r56":1,"sf_t1_min5":1,"sf_t1_min6":1,"sf_t1_even":1,"sf_t1_odd":1,"sf_t2_6sw_C":2,"sf_t2_6sw_S":2,"sf_t2_6sw_M":2,"sf_t2_6sw_P":2,"sf_t2_ex6":2,"sf_t2_min7":2,"sf_t2_r67":1,"sf_t3_ex7":2,"sf_t3_ex8":2,"sf_t3_ex9":2,"sf_t3_min8":2,"sf_t3_min9":2,"sf_t3_min10":2,"sf_t3_r78":1,"sf_t3_7sw_R":2,"sf_t2_no_E":2,"sf_t2_no_A":2,"sf_t2_no_S":2,"sf_t2_no_O":2,"sf_t2_no_I":2,"sf_t2_no_R":2,"sf_t2_no_T":2,"sf_t2_no_N":2,"sf_t2_no_IO":2,"sf_t3_7no_E":2,"sf_t3_7no_A":2,"sf_t3_7no_S":2,"sf_t3_no_EA":2,"sf_t3_no_ES":2,"sf_t3_no_AO":2,"sf_t3_no_RT":2,"sf_t3_no_EAI":2,"sf_t3_no_RST":3,"sf_t1_sv":1,"sf_t1_ev":1,"sf_t1_vv":2,"sf_t1_m2v":1,"sf_t1_e2v":2,"sf_t2_m3v":1,"sf_t2_e1v":3,"sf_t2_e3v":2,"sf_t2_d3v":2,"sf_t2_sev":2,"sf_t2_dv":2,"sf_t2_eqvc":2,"sf_t2_novv":2,"sf_t3_m4v":1,"sf_t3_e4v":2,"sf_t3_d4v":2,"sf_t3_1vt":2,"sf_t3_vgtc":2,"sf_t1_s2c":2,"sf_t1_sec":2,"sf_t1_e3c":2,"sf_t2_e2c":2,"sf_t2_m4c":1,"sf_t2_m5c":1,"sf_t2_ex4c":2,"sf_t2_nocc":2,"sf_t3_dc":2,"sf_t3_ccc":2,"sf_t3_m6c":1,"sf_t3_ex5c":2,"sf_t3_altvc":2,"sf_t1_2nd_A":2,"sf_t1_2nd_O":2,"sf_t1_2nd_E":2,"sf_t1_2nd_I":2,"sf_t1_rep2":1,"sf_t2_uniq5":2,"sf_t2_2nd_R":2,"sf_t2_2nd_U":2,"sf_t2_2nd_L":2,"sf_t2_2nd_H":2,"sf_t2_3rd_A":2,"sf_t2_3rd_R":2,"sf_t2_3rd_N":2,"sf_t2_2last_E":2,"sf_t2_2last_R":2,"sf_t2_mid_A":3,"sf_t2_mid_E":3,"sf_t2_mid_O":3,"sf_t2_two_E":2,"sf_t2_two_A":2,"sf_t2_two_S":2,"sf_t2_two_O":2,"sf_t2_two_T":2,"sf_t2_two_L":2,"sf_t3_uniq6":2,"sf_t3_uniq7":2,"sf_t3_rep3":1,"sf_t3_mid_R":3,"sf_t1_both_RT":2,"sf_t1_both_SN":2,"sf_t1_both_DN":2,"sf_t1_both_GR":2,"sf_t1_both_HT":2,"sf_t2_both_CL":2,"sf_t2_both_PR":2,"sf_t2_both_FR":2,"sf_t2_both_WR":2,"sf_t2_both_BL":2,"sf_t2_all_STR":2,"sf_t2_all_CAR":2,"sf_t2_all_PLE":2,"sf_t2_all_MAN":2,"sf_t2_bef_AE":2,"sf_t2_bef_CT":2,"sf_t2_bef_SP":2,"sf_t3_both_MN":2,"sf_t3_both_BR":2,"sf_t3_all_BER":2,"sf_t3_all_GRN":2,"sf_t3_bef_BR":2,"sf_t1_c_W5":2,"sf_t1_c_Y5":2,"sf_t2_c_K5":2,"sf_t2_c_V5":2,"sf_t3_c_Z4":2,"sf_t3_c_X4":2,"sf_t2_abcpair":2,"sf_t2_scr10":2,"sf_t3_dbl":2,"sf_t3_same4":1,"sf_t3_2dbl":3,"sf_t3_am":2,"sf_t3_nz":2,"sf_t3_qwerty":2,"sf_t3_scr14":2,"sf_t3_same5":2,"sf_t1_4_2v":1,"sf_t2_5sw_S":2,"sf_t2_5sw_C":2,"sf_t2_5sw_B":2,"sf_t2_5sw_P":2,"sf_t2_5ew_E":2,"sf_t2_5ew_Y":2,"sf_t2_5_2v":2,"sf_t2_6_2v":2,"sf_t2_5_dbl":2,"sf_t2_5_noE":2,"sf_t2_5_noA":2,"sf_t2_5_cR":2,"sf_t2_swS_noE":2,"sf_t2_cR_3v":2,"sf_t3_5_3v":2,"sf_t3_6_3v":2,"sf_t3_7_3v":2,"sf_t3_6sw_T":2,"sf_t3_6sw_M":2,"sf_t3_6ew_R":2,"sf_t3_6_dbl":2,"sf_t3_6_noE":2,"sf_t3_swC_noE":2,"sf_t3_cS_3v":2,"sf_id_t3_pal3":1,"sf_id_t3_pal4":1,"sf_id_t3_uniq8":3,"sf_id_t3_uniq9":3,"sf_id_t3_uniq10":3,"sf_id_t3_rep4":3,"sf_id_t3_rep5":3,"sf_id_t3_midkb":1,"sf_id_t3_am6":2,"sf_id_t3_am7":3,"sf_id_t3_nz5":3,"sf_id_t3_noAEI":3,"sf_id_t3_noAEO":3,"sf_id_t3_noAUE":3,"sf_id_t3_1vt7":3,"sf_id_t3_1vt8":3,"sf_id_t3_all5v":3,"sf_id_t3_same7":3,"sf_id_t3_same8":3,"sf_id_t3_asc4":2,"sf_id_t3_7noA":3,"sf_id_t3_8noA":3,"sf_id_t3_8noE":3,"sf_id_t3_8noAE":3,"sf_id_t3_7noAI":3,"sf_id_t3_7dbl":3,"sf_id_t3_8dbl":3,"sf_id_t3_7_2v":3,"sf_id_t3_8_2v":3,"sf_id_t3_7uniq":3,"sf_id_t3_8uniq":3,"sf_id_t3_9uniq":3,"sf_id_t3_7same":3,"sf_id_t3_8same":3,"sf_id_t3_7midK":3,"sf_id_t3_7midN":3,"sf_id_t3_7midR":3,"sf_id_t3_7midS":3,"sf_id_t3_7midT":3,"sf_id_t3_3E":3,"sf_id_t3_3I":3,"sf_id_t3_3N":3,"sf_id_t3_3K":3,"sf_id_t3_3R":3,"sf_id_t3_3S":3,"sf_id_t3_3T":3,"sf_id_t3_4cons":3,"sf_id_t3_3vow":3,"sf_id_t3_lhand6":2,"sf_id_t3_rhand5":2,"sf_id_t3_topkb6":3,"sf_id_t3_midkb5":2,"sf_id_t3_desc4":2,"sf_id_t3_onlyVA":3,"sf_id_t3_onlyVI":3,"sf_id_t3_onlyVE":3,"sf_id_t3_onlyVO":3,"sf_id_t3_onlyVU":3,"sf_id_t3_ex16":3,"sf_id_t3_ex17":3,"sf_id_t3_ex18":3,"sf_id_t3_8eqvc":3,"sf_id_t3_10eqvc":3,"sf_id_t3_9_2v":3,"sf_id_t3_9_3v":3,"sf_id_t3_10_3v":3,"sf_id_t3_7noAE":3,"sf_id_t3_7noAO":3,"sf_id_t3_7noEI":3,"sf_id_t3_7noNR":3,"sf_id_t3_7noST":3,"sf_id_t3_8noAI":3,"sf_id_t3_8noEI":3,"sf_id_t3_8noNS":3,"sf_id_t3_8noRT":3,"sf_id_t3_9noAE":3,"sf_id_t3_9noAI":3,"sf_id_t3_10uniq":3,"sf_id_t3_9dbl":3,"sf_id_t3_10dbl":3,"sf_id_t3_6same":2,"sf_id_t3_9same":3,"sf_id_t3_10same":3,"sf_id_t3_5midK":2,"sf_id_t3_5midM":2,"sf_id_t3_5midN":2,"sf_id_t3_5midR":2,"sf_id_t3_5midS":2,"sf_id_t3_5midT":2,"sf_id_t3_5midL":2,"sf_id_t3_7midB":3,"sf_id_t3_7midD":3,"sf_id_t3_7midG":3,"sf_id_t3_7midL":3,"sf_id_t3_7midM":3,"sf_id_t3_7midP":3,"sf_id_t3_9midA":3,"sf_id_t3_9midE":3,"sf_id_t3_9midI":3,"sf_id_t3_9midN":3,"sf_id_t3_9midR":3,"sf_id_t3_9midS":3,"sf_id_t3_9midT":3,"sf_id_t3_pos13":3,"sf_id_t3_pos14":3,"sf_id_t3_pos25":3,"sf_id_t3_pos2end":3,"sf_id_t3_altvc8":3,"sf_id_t3_altvc9":3,"sf_id_t3_4repTypes":3,"sf_id_t3_3L":3,"sf_id_t3_3M":3,"sf_id_t3_3P":3,"sf_id_t3_3G":3,"sf_id_t3_3O":3,"sf_id_t3_3U":3,"sf_id_t3_4A":3,"sf_id_t3_4E":3,"sf_id_t3_4I":3,"sf_id_t3_4N":3,"sf_id_t3_no4AEIN":3,"sf_id_t3_no4AIOR":3,"sf_id_t3_no4AENT":3,"sf_id_t3_pairZK":3,"sf_id_t3_pairZM":3,"sf_id_t3_pairZT":3,"sf_id_t3_pairZB":3,"sf_id_t3_pairZL":3,"sf_id_t3_pairZP":3,"sf_id_t3_pairZD":3,"sf_id_t3_pairZG":3,"sf_id_t3_pairZH":3,"sf_id_t3_pairVB":3,"sf_id_t3_pairVG":3,"sf_id_t3_pairVD":3,"sf_id_t3_pairVH":3,"sf_id_t3_pairFW":3,"sf_id_t3_pairFY":3,"sf_id_t3_pairJW":3,"sf_id_t3_pairJY":3,"sf_id_t3_pairCW":3,"sf_id_t3_pairCY":3,"sf_id_t3_pairWY":3,"sf_id_t3_triZAR":3,"sf_id_t3_triZIN":3,"sf_id_t3_triZAT":3,"sf_id_t3_triZAN":3,"sf_id_t3_triJMP":3,"sf_id_t3_triJDL":3,"sf_id_t3_triCPT":3,"sf_id_t3_triCDR":3,"sf_id_t3_triWKT":3,"sf_id_t3_triWBR":3,"sf_id_t3_triWSP":3,"sf_id_t3_triYBR":3,"sf_id_t3_triHDP":3,"sf_id_t3_triHCR":3,"sf_id_t3_triBJK":3,"sf_id_t3_qCMPR":3,"sf_id_t3_qCNTK":3,"sf_id_t3_qDLMP":3,"sf_id_t3_qJLNG":3,"sf_id_t3_qWNTR":3,"sf_id_t3_qBCRT":3,"sf_id_t3_qBHSR":3,"sf_id_t3_qBJRN":3,"sf_id_t3_qGHRS":3,"sf_id_t3_qHPST":3,"sf_id_t3_qWRNG":3,"sf_id_t3_cZnoA":3,"sf_id_t3_cZnoAI":3,"sf_id_t3_cZnoAE":3,"sf_id_t3_cVnoAI":3,"sf_id_t3_cVnoAE":3,"sf_id_t3_cFnoAEI":3,"sf_id_t3_cJnoAEI":3,"sf_id_t3_cWnoAEI":3,"sf_id_t3_cCnoAEI":3,"sf_id_t3_cYnoAEI":3,"sf_id_t3_pal5":2,"sf_id_t3_subpal4":3,"sf_id_t3_subpal5":3,"sf_id_t3_anadrom4":1,"sf_id_t3_anadrom5":2,"sf_id_t3_anadrom6":3,"sf_id_t3_mir2_6":3,"sf_id_t3_mir2_8":3,"sf_id_t3_mir3_6":3,"sf_id_t3_rep2_6":3,"sf_id_t3_rep2_8":3,"sf_id_t3_rep3_6":3,"sf_id_t3_halves6":3,"sf_id_t3_vpal4":3,"sf_id_t3_vpal5":3,"sf_id_t3_cpal4":3,"sf_id_t3_cpal5":3,"sf_id_t1_2repTypes":1,"sf_id_t1_3repTypes":1,"sf_id_t1_vowRep":1,"sf_id_t1_consRep":1,"sf_id_t1_uniq4":1,"sf_id_t1_startCons":1,"sf_id_t1_min3c":1,"sf_id_t1_min7c":1,"sf_id_t1_consGtVow":1,"sf_id_t1_adj2c":1,"sf_id_t1_2distV":1,"sf_id_t1_min5v":1,"sf_id_t1_evenV":1,"sf_id_t1_oddV":1,"sf_id_t1_startLtEnd":1,"sf_id_t1_startGtEnd":1,"sf_id_t1_vowEven5":2,"sf_id_t1_vowOdd5":2,"sf_id_t2_noTopKb":2,"sf_id_t2_noMidKb":2,"sf_id_t2_noBotKb5":2,"sf_id_t2_altHand5":2,"sf_id_t2_lhand4":2,"sf_id_t2_rhand4":1,"sf_id_t2_adjEnds5":2,"sf_id_t2_revPair5":2,"sf_id_t2_2consecPair":2,"sf_id_t2_onlyKZ5":2,"sf_id_t2_vowAsc3":2,"sf_id_t2_ex2c":2,"sf_id_t2_ex6c":2,"sf_id_t2_ex7c":2,"sf_id_t2_2cClust":2,"sf_id_t2_uniqC5":2,"sf_id_t2_start3c":2,"sf_id_t2_uniqV3":2,"sf_id_t2_vowDesc3":2,"sf_id_t2_firstMid5":2,"sf_id_t2_lastMid5":2,"sf_id_t2_2ndEq2ndLast5":2,"sf_id_t2_3rdEq3rdLast6":2,"sf_id_t3_ex8c":3,"sf_id_t3_ex9c":3,"sf_id_t3_ex10c":3,"sf_id_t3_min11c":3,"sf_id_t3_3cClust":3,"sf_id_t3_uniqC6":3,"sf_id_t3_uniqC7":3,"sf_id_t3_consAsc4":3,"sf_id_t3_consDesc4":3,"sf_id_t3_noTopKb6":3,"sf_id_t3_noMidKb6":3,"sf_id_t3_noBotKb10":3,"sf_id_t3_altHand7":3,"sf_id_t3_altHand8":3,"sf_id_t3_lhand7":3,"sf_id_t3_rhand6":3,"sf_id_t3_3consecAlpha":3,"sf_id_t3_onlyAJ5":3,"sf_id_t3_onlyKZ7":3,"sf_id_t3_adjEnds7":3,"sf_id_t3_vowEven7":3,"sf_id_t3_vowOdd7":3,"sf_id_t3_uniqV4":3,"sf_id_t3_vowAsc4":3,"sf_id_t3_vowDesc4":3,"sf_id_t3_firstMid7":3,"sf_id_t3_lastMid7":3,"sf_id_t3_2ndEq2ndLast8":3,"sf_id_t3_no5AEIRS":3,"sf_id_t3_no5AENRT":3,"wg_length_max_7":1,"wg_length_min_4":1,"wg_contains_A":1,"wg_contains_E":1,"wg_contains_I":1,"wg_contains_O":1,"wg_contains_U":1,"wg_contains_OB":1,"wg_contains_IM":1,"wg_contains_multiple_AI":2,"wg_contains_multiple_AE":2,"wg_ends_with_E":1,"wg_ends_with_S":1,"wg_ends_with_D":1,"wg_ends_with_Y":1,"wg_ends_with_T":1,"wg_ends_with_N":1,"wg_ends_consonant_true":1,"wg_length_max_6":1,"wg_contains_D":1,"wg_contains_F":1,"wg_contains_G":1,"wg_contains_K":1,"wg_contains_L":1,"wg_contains_N":1,"wg_contains_P":1,"wg_contains_T":1,"wg_contains_X":1,"wg_contains_Y":1,"wg_ends_with_G":1,"wg_ends_with_H":2,"wg_ends_with_K":2,"wg_ends_with_L":2,"wg_ends_with_P":2,"wg_ends_with_R":1,"wg_starts_with_E":2,"wg_starts_with_I":2,"wg_starts_with_J":2,"wg_starts_with_K":2,"wg_starts_with_N":2,"wg_starts_with_O":2,"wg_starts_with_U":1,"wg_starts_with_V":2,"wg_starts_with_Z":2,"wg_length_10":3,"wg_length_11":3,"wg_length_range_4_6":1,"wg_length_range_5_7":1,"wg_not_contains_U":1,"wg_not_contains_multiple_IO":2,"wg_not_contains_multiple_GSU":2,"wg_contains_GHT":1,"wg_contains_STA":1,"wg_contains_REA":1,"wg_contains_TER":1,"wg_contains_AIN":1,"wg_contains_ING":1,"wg_contains_TION":1,"wg_contains_ATE":1,"wg_contains_PRO":1,"wg_contains_PRE":1,"wg_contains_CON":1,"wg_contains_multiple_KN":2,"wg_contains_multiple_AU":2,"wg_multiple_letter_I":2,"wg_no_repeat_letter_true":2,"wg_contains_multiple_AO":2,"wg_contains_AB":1,"wg_contains_AD":1,"wg_contains_AM":1,"wg_contains_AP":1,"wg_contains_AS":1,"wg_contains_multiple_BI":2,"wg_contains_multiple_BP":2,"wg_contains_BL":1,"wg_contains_BO":1,"wg_contains_multiple_CK":2,"wg_contains_multiple_DT":2,"wg_contains_multiple_EG":2,"wg_contains_multiple_EI":2,"wg_contains_multiple_EL":2,"wg_contains_multiple_EU":2,"wg_contains_ED":1,"wg_contains_EE":1,"wg_contains_EG":1,"wg_contains_EL":1,"wg_contains_EM":1,"wg_contains_EP":1,"wg_contains_ES":1,"wg_contains_ET":1,"wg_contains_EX":1,"wg_contains_multiple_FE":2,"wg_contains_multiple_FL":2,"wg_contains_multiple_HR":2,"wg_contains_multiple_HS":2,"wg_contains_multiple_HY":2,"wg_contains_ID":1,"wg_contains_IG":1,"wg_contains_IL":1,"wg_contains_IS":1,"wg_contains_multiple_KT":2,"wg_contains_multiple_LI":2,"wg_contains_multiple_LM":2,"wg_contains_multiple_LR":2,"wg_contains_multiple_LT":2,"wg_contains_LI":1,"wg_contains_multiple_MO":2,"wg_contains_multiple_NP":2,"wg_contains_multiple_OD":2,"wg_contains_multiple_OP":2,"wg_contains_multiple_OU":2,"wg_contains_multiple_OR":2,"wg_contains_OG":1,"wg_contains_OL":1,"wg_contains_OM":1,"wg_contains_OO":1,"wg_contains_OS":1,"wg_contains_OT":1,"wg_contains_multiple_PH":2,"wg_contains_PH":1,"wg_contains_PL":1,"wg_contains_RI":1,"wg_contains_multiple_ST":2,"wg_contains_multiple_SZ":2,"wg_contains_SL":1,"wg_contains_SM":1,"wg_contains_SU":1,"wg_contains_multiple_UG":2,"wg_contains_multiple_UY":2,"wg_contains_UL":1,"wg_contains_UM":1,"wg_contains_UN":1,"wg_contains_UP":1,"wg_contains_UR":1,"wg_contains_US":1,"wg_contains_UT":1,"wg_contains_multiple_WA":2,"wg_not_contains_multiple_AN":2,"wg_not_contains_multiple_AP":2,"wg_not_contains_multiple_AS":2,"wg_not_contains_multiple_AU":2,"wg_not_contains_multiple_EG":2,"wg_not_contains_multiple_EI":2,"wg_not_contains_multiple_EN":2,"wg_not_contains_multiple_EP":2,"wg_not_contains_multiple_ER":2,"wg_not_contains_multiple_ES":2,"wg_not_contains_multiple_ET":2,"wg_not_contains_multiple_IP":2,"wg_not_contains_multiple_IR":2,"wg_not_contains_multiple_IT":2,"wg_not_contains_multiple_PU":2,"wg_not_contains_multiple_TU":2,"wg_not_contains_multiple_UL":2,"wg_ends_with_AR":2,"wg_ends_with_AS":2,"wg_ends_with_ID":2,"wg_ends_with_IS":2,"wg_ends_with_ON":2,"wg_ends_with_OS":2,"wg_ends_with_US":2,"wg_multiple_letter_C":2,"wg_multiple_letter_M":2,"wg_multiple_letter_N":2,"wg_multiple_letter_R":2,"wg_starts_with_BA":2,"wg_starts_with_BE":2,"wg_starts_with_BO":2,"wg_starts_with_CA":2,"wg_starts_with_CL":2,"wg_starts_with_CO":2,"wg_starts_with_CR":2,"wg_starts_with_DE":2,"wg_starts_with_DO":2,"wg_starts_with_DR":2,"wg_starts_with_FO":2,"wg_starts_with_GL":2,"wg_starts_with_HE":2,"wg_starts_with_IN":2,"wg_starts_with_MA":2,"wg_starts_with_MI":2,"wg_starts_with_MO":2,"wg_starts_with_PA":2,"wg_starts_with_RA":2,"wg_starts_with_SA":2,"wg_starts_with_SC":2,"wg_starts_with_SE":2,"wg_starts_with_SL":2,"wg_starts_with_UN":2,"wg_starts_with_WA":2,"wg_length_12":3,"wg_length_13":3,"wg_length_14":3,"wg_length_15":3,"wg_length_range_7_9":1,"wg_not_contains_multiple_UOA":2,"wg_not_contains_multiple_STR":2,"wg_not_contains_multiple_LNE":2,"wg_not_contains_multiple_CHP":2,"wg_not_contains_multiple_MDG":2,"wg_not_contains_multiple_EOT":2,"wg_contains_J":1,"wg_contains_Q":1,"wg_contains_Z":1,"wg_contains_V":1,"wg_contains_W":1,"wg_contains_BB":1,"wg_contains_ZZ":1,"wg_contains_multiple_NG":2,"wg_starts_with_Q":2,"wg_starts_with_Y":2,"wg_ends_with_M":2,"wg_ends_with_Z":2,"wg_ends_with_X":2,"wg_ends_with_W":2,"wg_multiple_letter_U":2,"wg_contains_CL":1,"wg_not_contains_multiple_ACE":2,"wg_not_contains_multiple_ACR":2,"wg_not_contains_multiple_ACU":2,"wg_not_contains_multiple_ADS":2,"wg_not_contains_multiple_AEO":2,"wg_not_contains_multiple_AEP":2,"wg_not_contains_multiple_AES":2,"wg_not_contains_multiple_AET":2,"wg_not_contains_multiple_AGR":2,"wg_not_contains_multiple_AIL":2,"wg_not_contains_multiple_AIM":2,"wg_not_contains_multiple_AIO":2,"wg_not_contains_multiple_ALN":2,"wg_not_contains_multiple_ALP":2,"wg_not_contains_multiple_ALR":2,"wg_not_contains_multiple_AMD":2,"wg_not_contains_multiple_AMO":2,"wg_not_contains_multiple_AMS":2,"wg_not_contains_multiple_AND":2,"wg_not_contains_multiple_ANSR":2,"wg_not_contains_multiple_APS":2,"wg_not_contains_multiple_ARS":2,"wg_not_contains_multiple_AST":2,"wg_not_contains_multiple_ATSN":2,"wg_not_contains_multiple_CES":2,"wg_not_contains_multiple_CGI":2,"wg_not_contains_multiple_COP":2,"wg_not_contains_multiple_CTU":2,"wg_not_contains_multiple_DEN":2,"wg_not_contains_multiple_DGI":2,"wg_not_contains_multiple_DIM":2,"wg_not_contains_multiple_DIS":2,"wg_not_contains_multiple_DOS":2,"wg_not_contains_multiple_EGI":2,"wg_not_contains_multiple_EIL":2,"wg_not_contains_multiple_EIN":2,"wg_not_contains_multiple_EIS":2,"wg_not_contains_multiple_EIT":2,"wg_not_contains_multiple_EMN":2,"wg_not_contains_multiple_EMO":2,"wg_not_contains_multiple_ENA":2,"wg_not_contains_multiple_EOP":2,"wg_not_contains_multiple_EOS":2,"wg_not_contains_multiple_ERT":2,"wg_not_contains_multiple_GIA":2,"wg_not_contains_multiple_GIR":2,"wg_not_contains_multiple_GNU":2,"wg_not_contains_multiple_GOA":2,"wg_not_contains_multiple_GPU":2,"wg_not_contains_multiple_ICNG":2,"wg_not_contains_multiple_INO":2,"wg_not_contains_multiple_INT":2,"wg_not_contains_multiple_IRU":2,"wg_not_contains_multiple_LOR":2,"wg_not_contains_multiple_LPU":2,"wg_not_contains_multiple_MANGO":2,"wg_not_contains_multiple_MERG":2,"wg_not_contains_multiple_MOP":2,"wg_not_contains_multiple_MOS":2,"wg_not_contains_multiple_NBS":2,"wg_not_contains_multiple_OEDM":2,"wg_not_contains_multiple_OPR":2,"wg_not_contains_multiple_RAN":2,"wg_not_contains_multiple_RDE":2,"wg_not_contains_multiple_REM":2,"wg_not_contains_multiple_SAOD":2,"wg_not_contains_multiple_SDRT":2,"wg_not_contains_multiple_SGIN":2,"wg_not_contains_multiple_TMRE":2,"wg_not_contains_multiple_TSLO":2,"wg_not_contains_multiple_USD":2,"wg_not_contains_multiple_USDLCM":2,"sf_id_t1_end2v4":1,"sf_id_t1_abab4":2,"sf_id_t1_behead5":2,"sf_id_t1_v2_ai":1,"sf_id_t1_v2_au":1,"sf_id_t2_vis_straight5":2,"sf_id_t2_vis_nohole5":2,"sf_id_t2_kvvk4":2,"sf_id_t2_midalpha5":2,"sf_id_t2_max3u5":2,"sf_id_t2_1constype4":2,"sf_id_t2_vratio60":2,"sf_id_t3_2rare":2,"sf_id_t3_vis_mirror4":3,"sf_id_t3_vis_curved4":3,"sf_id_t3_vkkv4":2,"sf_id_t3_2ng":3,"sf_id_t3_nosingle4":3,"sf_en_az_c_B":1,"sf_en_az_c_C":1,"sf_en_az_c_H":1,"sf_en_az_c_M":1,"sf_en_az_c_R":1,"sf_en_az_c_S":1,"sf_en_az_sw_X":3,"sf_en_az_ew_A":1,"sf_en_az_ew_C":1,"sf_en_az_ew_I":2,"sf_en_az_ew_O":2,"sf_en_az_ew_F":2,"sf_en_az_ew_U":2,"sf_en_az_ew_B":2,"sf_en_az_ew_V":2,"sf_en_az_2B":2,"sf_en_az_2D":2,"sf_en_az_2F":2,"sf_en_az_2G":2,"sf_en_az_2H":2,"sf_en_az_2K":2,"sf_en_az_2P":2,"sf_en_az_2V":2,"sf_en_az_2W":2,"sf_en_az_2Y":2,"sf_en_az_2Z":2,"sf_en_az_2Q":3,"sf_en_az_2J":3,"sf_en_az_2X":3,"sf_en_az_3A":2,"sf_en_az_3C":2,"sf_en_az_3D":2,"sf_en_az_3H":3,"sf_en_az_3B":3,"sf_en_az_3Y":3,"sf_en_az_3F":3};

// Sudden Death (Round 7+, floor 11+) exclusions verified against KBBI (114k) & EN (369k):
// skips rules with <30 valid 11+ words and shorter siblings that already have dedicated 11+ counterparts.
(function() {
  for (var i = 0; i < WC_SF_CATALOG.length; i++) {
    var d = WC_SF_CATALOG[i];
    if (!d || !d.id || WC_EN_CALIBRATED_TIER[d.id] !== undefined) continue;
    if (d.id.indexOf('sf_en_ex_') === 0) {
      WC_EN_CALIBRATED_TIER[d.id] = d.tier;
    }
  }
})();
var WC_SD_EXCLUDE_ID = {
  sf_id_t3_am7: 1, sf_id_t3_noAEI: 1, sf_id_t3_noAEO: 1, sf_id_t3_topkb6: 1,
  sf_id_t3_onlyVI: 1, sf_id_t3_onlyVO: 1, sf_id_t3_onlyVU: 1, sf_id_t3_no4AEIN: 1,
  sf_id_t3_pairZD: 1, sf_id_t3_pairZH: 1, sf_id_t3_pairFW: 1, sf_id_t3_pairFY: 1,
  sf_id_t3_pairJY: 1, sf_id_t3_pairCY: 1, sf_id_t3_triJDL: 1, sf_id_t3_qBCRT: 1,
  sf_id_t3_cZnoAE: 1, sf_id_t3_cVnoAI: 1, sf_id_t3_cVnoAE: 1, sf_id_t3_cJnoAEI: 1,
  sf_id_t3_cCnoAEI: 1, sf_id_t3_cYnoAEI: 1, sf_id_t3_rep3_6: 1, sf_id_t3_halves6: 1,
  sf_id_t3_noTopKb6: 1, sf_id_t3_lhand7: 1, sf_id_t3_rhand6: 1, sf_id_t3_onlyKZ7: 1,
  sf_id_t3_no5AEIRS: 1, sf_id_t3_no5AENRT: 1, sf_id_t3_vis_mirror4: 1, sf_id_cx_WAL: 1,
  sf_id_cbno_H_AIU: 1, sf_id_cbno_D_AEI: 1, sf_id_cbno_C_AE: 1, sf_id_cbno_J_AE: 1,
  sf_id_cbno_H_AEI: 1, sf_id_cbno_F_AI: 1, sf_id_cbno_W_AI: 1, sf_id_cbno_Y_AE: 1,
  sf_id_cbno_Z_EO: 1, sf_id_cbno_W_AE: 1, sf_id_en8_UK: 1, sf_id_en8_UT: 1,
  sf_id_en2_FILI: 1, sf_id_inf2_LB: 1, sf_id_inf2_LP: 1, sf_id_inf2_NGL: 1,
  sf_id_inf2_LG: 1, sf_id_inf2_LD: 1, sf_id_inf2_SW: 1, sf_id_inf2_NB: 1,
  sf_id_inf2_LR: 1, sf_id_stmin_SEL_9: 1, sf_id_stmin_PLA_7: 1, sf_id_stno8_C_A: 1,
  sf_id_stno8_L_A: 1, sf_id_stno8_J_E: 1, sf_id_stno8_C_N: 1, sf_id_stno8_W_E: 1,
  sf_id_st3_GER: 1, sf_id_st3_SAN: 1, sf_id_enmin_UL_9: 1, sf_id_enmin_LAS_8: 1,
  sf_id_cf8_SG: 1, sf_id_cf8_BH: 1, sf_id_cf8_GN: 1, sf_id_cf8_PH: 1,
  sf_id_cf8_ST: 1, sf_id_cf8_TH: 1, sf_id_infng_GKL: 1,
  sf_id_infng_GGR: 1, sf_id_az_c_X: 1, sf_id_az_sw_X: 1, sf_id_az_2Y: 1,
  sf_id_az_2V: 1, sf_id_az_3B: 1, sf_id_st3_onlyIU: 1, sf_id_st3_onlyOU: 1,
  sf_id_syl3_2syl8: 1,
  sf_id_t3_1vt7: 1, sf_id_t3_same7: 1, sf_id_t3_mir2_6: 1, sf_id_t3_rep2_6: 1, sf_id_t3_altHand7: 1,
  sf_id_aa_t3_sw_Z: 1, sf_id_aa_t3_sw_Y: 1, sf_id_aa_t3_ew_B: 1
};
var WC_SD_EXCLUDE_EN = {
  sf_t2_e1v: 1, sf_id_t3_nz5: 1, sf_id_t3_3K: 1, sf_id_t3_topkb6: 1,
  sf_id_t3_onlyVU: 1, sf_id_t3_pairJW: 1, sf_id_t3_triBJK: 1, sf_id_t3_cJnoAEI: 1,
  sf_id_t3_cWnoAEI: 1, sf_id_t3_anadrom6: 1, sf_id_t3_mir3_6: 1, sf_id_t3_halves6: 1,
  sf_id_t3_noTopKb6: 1, sf_id_t3_rhand6: 1, sf_id_t3_onlyAJ5: 1, sf_id_t3_vis_mirror4: 1,
  sf_id_t3_vis_curved4: 1, sf_en_az_2J: 1, sf_en_az_2X: 1,
  sf_id_t3_1vt7: 1, sf_id_t3_same7: 1, sf_id_t3_mir2_6: 1, sf_id_t3_rep2_6: 1, sf_id_t3_altHand7: 1
};

// Indonesian live-stream clarity exclusions: removes overly technical/PC-centric rules
// and exact duplicates from the Indonesian pool (English pool stays intact).
var WC_ID_EXCLUDED_RULE_TYPES = {
  VOWEL_PALINDROME: 1,
  CONS_PALINDROME: 1,
  MIRROR_EDGES: 1,
  SEMORDNILAP: 1,
  VOWELS_ALPHA_ASC: 1,
  VOWELS_ALPHA_DESC: 1,
  CONS_ALPHA_ASC: 1,
  CONS_ALPHA_DESC: 1,
  REVERSE_ALPHA_PAIR: 1,
  CONSEC_ALPHA_3: 1,
  CONSEC_ALPHA_PAIRS_MIN: 1,
  START_ADJACENT_END: 1,
  ALT_HAND_KB: 1,
  VOWELS_EVEN_POS: 1,
  VOWELS_ODD_POS: 1,
  POS_3RD_EQ_3RD_LAST: 1,
  VOWEL_RATIO_MIN: 1,
  CONS_CLUSTERS_MIN: 1,
  NO_SINGLETON_LETTERS: 1,
  // Duplicates in Indonesian pool (kept VOWEL_CLUSTER_2 and MORE_VOWELS_THAN_CONSONANTS)
  CONSECUTIVE_VOWELS: 1,
  MORE_VOWELS_THAN_CONS: 1,
  // Pure slot-fill mode: hide cluttered TANPA/WAJIB modifier pills under visual slot strips
  EXACT_LENGTH_SE_CONTAINS: 1,
  EXACT_LENGTH_SE_NO_LETTER: 1,
  EXACT_LENGTH_SE_DUAL_MOD: 1,
  EXACT_LENGTH_STARTS_NO_LETTER: 1,
  EXACT_LENGTH_ENDS_NO_LETTER: 1,
  EXACT_LENGTH_CONTAINS: 1,
  EXACT_LENGTH_CONTAINS_BOTH: 1,
  EXACT_LENGTH_NO_LETTER: 1
};

var WC_EXCLUDED_BROAD_LEN_TYPES = {
  LENGTH_RANGE: 1,
  LENGTH_EITHER: 1,
  MAX_LENGTH: 1,
  LENGTH_MAX: 1,
  length_range: 1,
  length_either: 1,
  length_max: 1
};

function wcEffectiveMinForStage(ruleType, baseMin, stageFloor) {
  var baseFloor = (typeof wcGetBaseMinWordLen === 'function') ? wcGetBaseMinWordLen() : 5;
  var req = Math.max(3, baseMin || baseFloor, stageFloor || baseFloor);
  if (ruleType === 'HALVES_REPEAT' || ruleType === 'EQUAL_VOWELS_CONSONANTS' || ruleType === 'EVEN_LENGTH') {
    if (req % 2 === 1) req += 1;
  } else if (ruleType === 'MIDDLE_LETTER' || ruleType === 'FIRST_EQ_MIDDLE' || ruleType === 'LAST_EQ_MIDDLE' || ruleType === 'ODD_LENGTH') {
    if (req % 2 === 0) req += 1;
  }
  return req;
}

function wcBuildRuleCandidates(roundNum, ignoreCategoryFilter, openLengthOnly) {
  var isEn = (typeof lastLang !== 'undefined' && lastLang === 'en');
  // 4-Stage Word-Length Escalation Ladder (ID & EN, configurable 3–6+ starting floor):
  // R1-2: Tier 1 (Mudah/Easy, 3–6+) -> R3-4: Tier 2 (Sedang/Medium, max(5, floor)+) -> R5-6: Tier 3 (Sulit/Hard, 7+) -> R7+: Sudden Death (Ekstrem/Extreme, 11+)
  var extremeOn = (typeof wcIsExtremeModeEnabled === 'function') ? wcIsExtremeModeEnabled() : true;
  var rootOnlyOn = (typeof wcIsRootWordOnlyEnabled === 'function') ? wcIsRootWordOnlyEnabled() : false;
  var isSuddenDeath = (roundNum >= 7 && extremeOn);
  var tierIdx = roundNum <= 2 ? 1 : (roundNum <= 4 ? 2 : 3);
  var baseFloor = (typeof wcGetBaseMinWordLen === 'function') ? wcGetBaseMinWordLen() : 5;
  var stageFloor = tierIdx === 1 ? baseFloor : (tierIdx === 2 ? Math.max(5, baseFloor) : (isSuddenDeath ? 11 : 7));
  var tierLabel = tierIdx === 1
    ? (isEn ? ('ROUND ' + roundNum + ' · EASY') : ('RONDE ' + roundNum + ' · MUDAH'))
    : (tierIdx === 2
      ? (isEn ? ('ROUND ' + roundNum + ' · MEDIUM') : ('RONDE ' + roundNum + ' · SEDANG'))
      : (isSuddenDeath
        ? (isEn ? ('ROUND ' + roundNum + ' · EXTREME') : ('RONDE ' + roundNum + ' · EKSTREM'))
        : (isEn ? ('ROUND ' + roundNum + ' · HARD') : ('RONDE ' + roundNum + ' · SULIT'))));

  var tierMap = isEn ? WC_EN_CALIBRATED_TIER : WC_ID_CALIBRATED_TIER;
  var sdExclude = isEn ? WC_SD_EXCLUDE_EN : WC_SD_EXCLUDE_ID;
  var merged = [];
  var seenTitles = new Set();

  for (var si = 0; si < WC_SF_CATALOG.length; si++) {
    var sfDef = WC_SF_CATALOG[si];
    if (isEn ? sfDef.langF === 'id' : sfDef.langF === 'en') continue;
    if (WC_EXCLUDED_BROAD_LEN_TYPES[sfDef.type]) continue;
    if (!isEn && WC_ID_EXCLUDED_RULE_TYPES[sfDef.type]) continue;
    if (tierMap[sfDef.id] !== tierIdx) continue;
    if (isSuddenDeath && sdExclude[sfDef.id]) continue;
    if (!extremeOn && ((sfDef.exactL && sfDef.exactL >= 11) || (sfDef.minL && sfDef.minL >= 11))) continue;
    if ((sfDef.exactL && sfDef.exactL < stageFloor) || (sfDef.maxL && sfDef.maxL < stageFloor)) continue;
    if (openLengthOnly && ((sfDef.exactL && sfDef.exactL > 0) || (sfDef.maxL && sfDef.maxL < 99))) continue;

    var effSfDef = sfDef;
    if (!sfDef.exactL) {
      var reqMin = wcEffectiveMinForStage(sfDef.type, sfDef.minL, stageFloor);
      if (reqMin > (sfDef.minL || 3)) {
        effSfDef = Object.assign({}, sfDef, { minL: reqMin });
      }
    }
    var formattedSf = wcFormatSfRule(effSfDef, tierLabel, isEn);
    if (rootOnlyOn && (formattedSf.ruleGroup === 'infix' || formattedSf.ruleGroup === 'confix' || formattedSf.ruleGroup === 'anti_affix')) continue;
    if (rootOnlyOn && typeof wcIsKbbiRootWord === 'function') {
      (function(rObj) {
        var origChk = rObj.check;
        rObj.check = function(w) { return wcIsKbbiRootWord(w) && origChk(w); };
      })(formattedSf);
    }
    formattedSf.stageFloor = stageFloor;
    formattedSf.isExtreme = isSuddenDeath;
    var normKey = formattedSf.title.toUpperCase();
    if (!seenTitles.has(normKey)) {
      seenTitles.add(normKey);
      merged.push(formattedSf);
    }
  }

  var allWg = isEn
    ? []
        .concat(typeof WG_CLUE_EASY_EN !== 'undefined' ? WG_CLUE_EASY_EN : [])
        .concat(typeof WG_CLUE_MEDIUM_EN !== 'undefined' ? WG_CLUE_MEDIUM_EN : [])
        .concat(typeof WG_CLUE_HARD_EN !== 'undefined' ? WG_CLUE_HARD_EN : [])
    : []
        .concat(typeof WG_CLUE_EASY !== 'undefined' ? WG_CLUE_EASY : [])
        .concat(typeof WG_CLUE_MEDIUM !== 'undefined' ? WG_CLUE_MEDIUM : [])
        .concat(typeof WG_CLUE_HARD !== 'undefined' ? WG_CLUE_HARD : []);

  for (var wi = 0; wi < allWg.length; wi++) {
    if (allWg[wi] && WC_EXCLUDED_BROAD_LEN_TYPES[allWg[wi].type]) continue;
    var formattedWg = wcFormatWordGridRule(allWg[wi], tierLabel, isEn);
    if (rootOnlyOn && (formattedWg.ruleGroup === 'infix' || formattedWg.ruleGroup === 'confix' || formattedWg.ruleGroup === 'anti_affix')) continue;
    if (tierMap[formattedWg.id] !== tierIdx) continue;
    if (isSuddenDeath && sdExclude[formattedWg.id]) continue;
    var lm = formattedWg.lenMeta || { minL: 5, maxL: 99, exactL: 0 };
    if (!extremeOn && ((lm.exactL && lm.exactL >= 11) || (lm.minL && lm.minL >= 11))) continue;
    if ((lm.exactL && lm.exactL < stageFloor) || (lm.maxL && lm.maxL < stageFloor)) continue;
    if (openLengthOnly && ((lm.exactL && lm.exactL > 0) || (lm.maxL && lm.maxL < 99))) continue;
    if (!lm.exactL && (lm.minL || 3) < stageFloor) {
      lm.minL = stageFloor;
      formattedWg.lenMeta = lm;
      (function(ruleObj, floorLen) {
        var origCheck = ruleObj.check;
        ruleObj.check = function(w) { return !!w && w.length >= floorLen && origCheck(w); };
      })(formattedWg, stageFloor);
    }
    formattedWg.stageFloor = stageFloor;
    formattedWg.isExtreme = isSuddenDeath;
    var wgKey = formattedWg.title.toUpperCase();
    if (!seenTitles.has(wgKey)) {
      seenTitles.add(wgKey);
      merged.push(formattedWg);
    }
  }

  // Apply user ON/OFF rule category filter (with automatic cross-tier fallback if this tier has 0 enabled rules)
  if (!ignoreCategoryFilter && wcDisabledRuleGroups.size > 0) {
    var filteredMerged = merged.filter(function(r) { return wcIsRuleGroupEnabled(r.ruleGroup); });
    if (filteredMerged.length > 0) {
      merged = filteredMerged;
    } else {
      var fallbackSeen = new Set();
      var fallbackList = [];
      var fallbackRounds = [1, 3, 5];
      for (var fi = 0; fi < fallbackRounds.length; fi++) {
        var rawTier = wcBuildRuleCandidates(fallbackRounds[fi], true, openLengthOnly);
        for (var fj = 0; fj < rawTier.length; fj++) {
          var fr = rawTier[fj];
          if (!wcIsRuleGroupEnabled(fr.ruleGroup)) continue;
          if (fallbackSeen.has(fr.id)) continue;
          fallbackSeen.add(fr.id);
          fr.tier = tierLabel;
          fallbackList.push(fr);
        }
      }
      if (fallbackList.length > 0) merged = fallbackList;
    }
  }

  // Fisher-Yates shuffle so every round & roulette spin gets rich fresh variety
  for (var i = merged.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = merged[i]; merged[i] = merged[j]; merged[j] = tmp;
  }
  return merged;
}

function wcPickRuleForRound(roundNum, opts) {
  var openOnly = !!(opts && opts.openLengthOnly);
  var candidates = wcBuildRuleCandidates(roundNum, false, openOnly);
  if (openOnly && candidates.length === 0) {
    candidates = wcBuildRuleCandidates(roundNum, true, true);
  }
  var dictReady = (typeof fullValidDictionary !== 'undefined' && fullValidDictionary && fullValidDictionary.size > 50);
  var tierKey = roundNum <= 2 ? 1 : (roundNum <= 4 ? 2 : 3);
  if (!wcRecentGroupsByTier[tierKey]) wcRecentGroupsByTier[tierKey] = [];
  var tierRecent = wcRecentGroupsByTier[tierKey];
  var lastTierId = wcLastRuleIdByTier[tierKey] || '';
  var lastTierType = wcLastRuleTypeByTier[tierKey] || '';

  var recentIdSet = new Set();
  if (typeof wcRecentRuleIds !== 'undefined' && Array.isArray(wcRecentRuleIds)) {
    var rStart = Math.max(0, wcRecentRuleIds.length - WC_RULE_COOLDOWN_ROUNDS);
    for (var rci = rStart; rci < wcRecentRuleIds.length; rci++) recentIdSet.add(wcRecentRuleIds[rci]);
  }

  function commitRule(chosen) {
    wcUsedRuleIds.add(chosen.id);
    if (typeof wcRecentRuleIds !== 'undefined' && Array.isArray(wcRecentRuleIds) && chosen.id) {
      wcRecentRuleIds.push(chosen.id);
      if (wcRecentRuleIds.length > WC_RULE_COOLDOWN_ROUNDS) wcRecentRuleIds.shift();
    }
    wcLastRuleId = chosen.id || '';
    wcLastRuleType = chosen.ruleType || '';
    wcLastRuleGroup = chosen.ruleGroup || '';
    wcLastRuleIdByTier[tierKey] = chosen.id || '';
    wcLastRuleTypeByTier[tierKey] = chosen.ruleType || '';
    if (wcLastRuleGroup) {
      wcRecentRuleGroups.push(wcLastRuleGroup);
      if (wcRecentRuleGroups.length > 2) wcRecentRuleGroups.shift();
      tierRecent.push(wcLastRuleGroup);
      if (tierRecent.length > 4) tierRecent.shift();
    }
    wcSaveUsedRules();
    return chosen;
  }

  // Group ALL tier candidates by category so every category stays alive across multi-hour streams.
  // Each category recycles its own deck independently instead of waiting for giant categories to empty.
  var allByGroup = {};
  var allGroups = [];
  for (var i = 0; i < candidates.length; i++) {
    var cand = candidates[i];
    var gk = cand.ruleGroup || 'pattern';
    if (!allByGroup[gk]) {
      allByGroup[gk] = [];
      allGroups.push(gk);
    }
    allByGroup[gk].push(cand);
  }

  function passesDict(ruleObj, minWords) {
    return !dictReady || wcCountMatchingUnusedWords(ruleObj.check, minWords + 5) >= minWords;
  }

  function pickFromGroup(gk, avoidLastType, enforceRecentGuard) {
    var arr = allByGroup[gk];
    if (!arr || arr.length === 0) return null;

    // 1. Prefer an unused rule inside this category (never repeating within last 50 rounds)
    for (var u = 0; u < arr.length; u++) {
      var ru = arr[u];
      if (wcUsedRuleIds.has(ru.id)) continue;
      if (enforceRecentGuard && recentIdSet.has(ru.id)) continue;
      if ((ru.id === wcLastRuleId || ru.id === lastTierId) && arr.length > 1) continue;
      if (avoidLastType && ((wcLastRuleType && ru.ruleType === wcLastRuleType) || (lastTierType && ru.ruleType === lastTierType))) continue;
      if (passesDict(ru, 25)) return ru;
    }

    // 2. Category deck exhausted: recycle ONLY this category's IDs if at least one rule passed the 50-round cooldown
    var hadAnyUnused = false;
    var hasOutsideRecent = !enforceRecentGuard;
    for (var c = 0; c < arr.length; c++) {
      if (!wcUsedRuleIds.has(arr[c].id)) hadAnyUnused = true;
      if (enforceRecentGuard && !recentIdSet.has(arr[c].id)) hasOutsideRecent = true;
    }
    if (!hadAnyUnused && hasOutsideRecent) {
      for (var d = 0; d < arr.length; d++) {
        wcUsedRuleIds.delete(arr[d].id);
      }
      for (var r = 0; r < arr.length; r++) {
        var rr = arr[r];
        if (enforceRecentGuard && recentIdSet.has(rr.id)) continue;
        if ((rr.id === wcLastRuleId || rr.id === lastTierId) && arr.length > 1) continue;
        if (avoidLastType && ((wcLastRuleType && rr.ruleType === wcLastRuleType) || (lastTierType && rr.ruleType === lastTierType))) continue;
        if (passesDict(rr, 25)) return rr;
      }
    }
    return null;
  }

  // Sqrt-Weighted Category Sampling without replacement:
  // keeps large categories naturally rich while small categories stay alive without over-repeating.
  function tryWeightedPass(tierCool, globalCool, avoidLastType, enforceRecentGuard) {
    var excluded = {};
    if (tierCool > 0 && tierRecent.length > 0) {
      var ts = Math.max(0, tierRecent.length - tierCool);
      for (var ti = ts; ti < tierRecent.length; ti++) excluded[tierRecent[ti]] = true;
    }
    if (globalCool > 0 && wcRecentRuleGroups.length > 0) {
      var gs = Math.max(0, wcRecentRuleGroups.length - globalCool);
      for (var gi = gs; gi < wcRecentRuleGroups.length; gi++) excluded[wcRecentRuleGroups[gi]] = true;
    }
    // Mode Ekstrem (R7+): exact-length visual-slot rules ('length_combo') form >50% of the catalog,
    // so allow them whenever they weren't just played in the immediately previous round (still avoiding back-to-back repeats & same sub-mechanic).
    if (roundNum >= 7 && excluded['length_combo'] && allByGroup['length_combo'] && allByGroup['length_combo'].length >= 100 && wcLastRuleGroup !== 'length_combo') {
      delete excluded['length_combo'];
    }

    var pool = [];
    for (var pi = 0; pi < allGroups.length; pi++) {
      var g = allGroups[pi];
      if (!excluded[g]) {
        pool.push({ key: g, w: Math.sqrt(allByGroup[g].length) });
      }
    }

    while (pool.length > 0) {
      var totalW = 0;
      for (var wi = 0; wi < pool.length; wi++) totalW += pool[wi].w;
      var roll = Math.random() * totalW;
      var chosenIdx = pool.length - 1;
      for (var si = 0; si < pool.length; si++) {
        roll -= pool[si].w;
        if (roll <= 0) { chosenIdx = si; break; }
      }
      var pickedGroup = pool.splice(chosenIdx, 1)[0].key;
      var hit = pickFromGroup(pickedGroup, avoidLastType, enforceRecentGuard);
      if (hit) return hit;
    }
    return null;
  }

  // Pass 1..4: strict 50-round no-repeat guard + category cooldown; Pass 5..6: relax 50-round guard only if host filtered pool < 50 rules
  var picked =
    tryWeightedPass(4, 2, true, true) ||
    tryWeightedPass(2, 1, true, true) ||
    tryWeightedPass(1, 0, false, true) ||
    tryWeightedPass(0, 0, false, true) ||
    tryWeightedPass(1, 0, false, false) ||
    tryWeightedPass(0, 0, false, false);
  if (picked) return commitRule(picked);

  // Emergency fallback if dictionary is tiny/empty
  for (var j = 0; j < candidates.length; j++) {
    var r2 = candidates[j];
    if (r2.id === wcLastRuleId && candidates.length > 1) continue;
    if (passesDict(r2, 10)) return commitRule(r2);
  }
  return commitRule(candidates[0]);
}

