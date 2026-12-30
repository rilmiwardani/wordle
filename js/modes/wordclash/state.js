// ============================================================================
// WORD CLASH ENGINE (ARENA SURVIVAL BATTLE)
// ============================================================================

var wcSettings = {
  joinMode: 'auto',      // 'auto' (Auto-Join R1) | 'lobby' (Lobby JOIN)
  joinKeyword: 'JOIN',   // Configurable lobby join keyword(s), comma-separated (e.g. 'JOIN' or 'JOIN, GAS')
  lobbyDuration: 15,     // 10..45s auto lobby countdown
  baseDuration: 25,      // 15..40s
  timeStep: 3,           // 0, 2, 3, 5s deducted per round
  minDuration: 10,       // 5, 8, 10, 12, 15s floor duration per round
  maxPlayers: 30,        // 12, 20, 30, 40
  uniqueScope: 'round',  // 'round' | 'match'
  minWordLen: 5,         // 3, 4, 5, 6 (default 5+) — starting min word length floor for R1-R2 (R3-R4 >= max(5, minWordLen), R5-R6 = 7+, R7+ = 11+ if extremeMode)
  extremeMode: true,     // true: R7+ escalates to 11+ Extreme | false: R7+ stays at 7+ Hard without forced 11+ rules
  bigLenBadge: true,     // true: large length badge on right | false: compact length tag on top meta row + centered rule text
  rootWordOnly: false,   // true: every answer must be a KBBI root word (no affixes)
  showKoMarqueeInfo: true, // true: show Aquarium command/gift/like info ticker | false: clean KO-only marquee (safe for TikTok OCR)
  lagGraceEnabled: true, // true: +3s stream lag tolerance | false: straight to Clash
  streakStyle: 'space_evo', // 'space_evo' | 'alien' | 'astro' | 'rocket' | 'ufo' | 'saturn' | 'evo' | 'crab' | 'jelly' | 'squid' | 'octo' | 'wings' | 'off'
  arenaTheme: 'space',    // 'space' | 'aquarium' | 'constellation' | 'station' | 'off'
  miniW500Layout: 'A',    // 'A' (Bawah 2-Kolom) | 'B' (Atas 3-Kolom) | 'C' (Bawah Papan Murni) | 'off'
  miniSideGameMode: 'w500', // 'w500' | 'anagram' | 'blank' | 'mix'
  miniW500RevealSec: 60,  // 0 (Langsung), 30, 60, 90, 120 seconds before revealing shuffled clue colors
  battleFormat: 'survival', // 'survival' | 'teamwar' (Perisai HP Merah vs Biru)
  teamWarContrib: 'free',   // 'free' (Cooldown 2.5d) | 'max3' (Maks. 3 Kata) | 'one' (1 Kata/Ronde)
  teamWarDuration: 25,      // 20, 25, 30, 35, 40s per round
  teamWarShields: 3         // 3 | 5 shields per team
};

try {
  var _savedWcSet = localStorage.getItem('wordclash_settings_v1');
  if (_savedWcSet) {
    var _parsedWc = JSON.parse(_savedWcSet);
    if (_parsedWc && typeof _parsedWc === 'object') {
      wcSettings = Object.assign({}, wcSettings, _parsedWc);
    }
  }
} catch (e) {}

function wcGetBaseMinWordLen() {
  var v = (typeof wcSettings !== 'undefined' && wcSettings) ? parseInt(wcSettings.minWordLen, 10) : 5;
  if (isNaN(v)) return 5;
  return Math.max(3, Math.min(6, v));
}

function wcIsExtremeModeEnabled() {
  return !(typeof wcSettings !== 'undefined' && wcSettings && wcSettings.extremeMode === false);
}

function wcIsBigLenBadgeEnabled() {
  return !(typeof wcSettings !== 'undefined' && wcSettings && wcSettings.bigLenBadge === false);
}

function wcIsRootWordOnlyEnabled() {
  return !!(typeof wcSettings !== 'undefined' && wcSettings && wcSettings.rootWordOnly === true);
}

function wcIsKoMarqueeInfoEnabled() {
  return !(typeof wcSettings !== 'undefined' && wcSettings && wcSettings.showKoMarqueeInfo === false);
}

function wcParseJoinKeywords(raw) {
  var rawStr = String(raw == null ? '' : raw).trim();
  if (rawStr === '*' || rawStr.toUpperCase() === 'BEBAS' || rawStr.toUpperCase() === 'ANY') {
    return ['*'];
  }
  var parts = rawStr.split(/[,\/|;]+/);
  var out = [];
  var seen = {};
  for (var i = 0; i < parts.length; i++) {
    var kw = parts[i].trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (kw.length >= 1 && kw.length <= 20 && !seen[kw]) {
      seen[kw] = true;
      out.push(kw);
      if (out.length >= 6) break;
    }
  }
  return out.length > 0 ? out : ['JOIN'];
}

function wcGetJoinKeywords() {
  return wcParseJoinKeywords(wcSettings.joinKeyword);
}

function wcIsFreeJoinMode() {
  return wcGetJoinKeywords()[0] === '*';
}

function wcFormatJoinKeywordsPlain() {
  if (wcIsFreeJoinMode()) return '2 kata bebas';
  return wcGetJoinKeywords().join(' / ');
}

function wcFormatJoinKeywordsTitle() {
  if (wcIsFreeJoinMode()) return '2 KATA BEBAS';
  return wcGetJoinKeywords().map(function(k) { return '"' + k + '"'; }).join(' / ');
}

function wcMatchesJoinKeyword(trimmed) {
  if (!trimmed) return false;
  var kws = wcGetJoinKeywords();
  if (kws[0] === '*') {
    var tks = String(trimmed).trim().split(/\s+/);
    if (tks.length !== 2) return false;
    var w1 = tks[0].toUpperCase().replace(/[^A-Z]/g, '');
    var w2 = tks[1].toUpperCase().replace(/[^A-Z]/g, '');
    if (w1.length < 2 || w1.length > 24 || w2.length < 2 || w2.length > 24) return false;
    if (typeof isBadWordsFilterOn !== 'undefined' && isBadWordsFilterOn && typeof STOPWORDS !== 'undefined' && Array.isArray(STOPWORDS)) {
      for (var bi = 0; bi < STOPWORDS.length; bi++) {
        if (w1 === STOPWORDS[bi] || w2 === STOPWORDS[bi]) return false;
      }
    }
    // Avoid catching spaced-out Mini Side-Game answers (e.g. "SE PATU" for 6-letter Wordle)
    var joinedPair = w1 + w2;
    if (typeof wcMiniW500 !== 'undefined' && wcMiniW500 && wcMiniW500.secret && joinedPair.length === wcMiniW500.secret.length) {
      if (joinedPair === wcMiniW500.secret || (typeof wcIsValidMiniW500Word === 'function' && wcIsValidMiniW500Word(joinedPair))) {
        return false;
      }
    }
    return true;
  }
  var whole = String(trimmed).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (whole && kws.indexOf(whole) !== -1) return true;
  var tokens = String(trimmed).trim().split(/\s+/);
  if (tokens.length >= 2 && tokens.length <= 3) {
    var first = tokens[0].toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (first && kws.indexOf(first) !== -1) return true;
  }
  return false;
}

var wcHofWins = [];
try {
  var _savedWcHof = localStorage.getItem('wordclash_hof_wins');
  if (_savedWcHof) {
    var _parsedHof = JSON.parse(_savedWcHof);
    if (Array.isArray(_parsedHof)) wcHofWins = _parsedHof;
  }
} catch (e) {}

var wcWinStreak = { id: '', name: '', count: 0, updatedAt: 0 };
try {
  var _savedWcStreak = localStorage.getItem('wordclash_winstreak_v1');
  if (_savedWcStreak) {
    var _parsedSt = JSON.parse(_savedWcStreak);
    if (_parsedSt && typeof _parsedSt.id === 'string') {
      wcWinStreak = {
        id: _parsedSt.id,
        name: String(_parsedSt.name || ''),
        count: Math.max(0, parseInt(_parsedSt.count, 10) || 0),
        updatedAt: Math.max(0, parseInt(_parsedSt.updatedAt, 10) || 0)
      };
    }
  }
} catch (e) {}

var wcCrownSpriteCache = null;
var wcChampStreakCount = 0;
var wcChampAvCenterY = 192;
var wcChampAqPal = null;

var wcPlayers = [];
var wcKnockedOut = [];
var wcParticles = [];
var wcShockwaves = [];
var wcUsedWords = new Set();
var wcUsedRuleIds = new Set();
try {
  var _savedWcUsed = localStorage.getItem('wordclash_used_rules_v1');
  if (_savedWcUsed) {
    var _parsedUsed = JSON.parse(_savedWcUsed);
    if (Array.isArray(_parsedUsed)) {
      for (var _ui = 0; _ui < _parsedUsed.length; _ui++) {
        if (typeof _parsedUsed[_ui] === 'string' && _parsedUsed[_ui]) wcUsedRuleIds.add(_parsedUsed[_ui]);
      }
    }
  }
} catch (e) {}

var WC_RULE_COOLDOWN_ROUNDS = 50;
var wcRecentRuleIds = [];
try {
  var _savedWcRecent = localStorage.getItem('wordclash_recent_rules_v1');
  if (_savedWcRecent) {
    var _parsedRecent = JSON.parse(_savedWcRecent);
    if (Array.isArray(_parsedRecent)) {
      for (var _ri = 0; _ri < _parsedRecent.length; _ri++) {
        if (typeof _parsedRecent[_ri] === 'string' && _parsedRecent[_ri]) wcRecentRuleIds.push(_parsedRecent[_ri]);
      }
      if (wcRecentRuleIds.length > WC_RULE_COOLDOWN_ROUNDS) {
        wcRecentRuleIds = wcRecentRuleIds.slice(-WC_RULE_COOLDOWN_ROUNDS);
      }
    }
  }
} catch (e) {}

function wcSaveUsedRules() {
  try {
    localStorage.setItem('wordclash_used_rules_v1', JSON.stringify(Array.from(wcUsedRuleIds)));
    localStorage.setItem('wordclash_recent_rules_v1', JSON.stringify(wcRecentRuleIds.slice(-WC_RULE_COOLDOWN_ROUNDS)));
  } catch (e) {}
}

var WC_RULE_CATEGORIES = [
  { key: 'contains',       name: 'Mengandung' },
  { key: 'contains_combo', name: 'Kombinasi Huruf' },
  { key: 'starts',         name: 'Awalan' },
  { key: 'ends',           name: 'Akhiran' },
  { key: 'infix',          name: 'Sisipan Infiks' },
  { key: 'confix',         name: 'Konfiks' },
  { key: 'length',         name: 'Panjang Kata' },
  { key: 'length_combo',   name: 'Panjang + Syarat' },
  { key: 'forbidden',      name: 'Tanpa Huruf' },
  { key: 'vowels',         name: 'Vokal' },
  { key: 'consonants',     name: 'Konsonan' },
  { key: 'repeat',         name: 'Kembar & Unik' },
  { key: 'position',       name: 'Posisi Huruf' },
  { key: 'palindrome',     name: 'Palindrom/Simetri' },
  { key: 'keyboard',       name: 'Keyboard HP' },
  { key: 'alphabet',       name: 'Urutan Abjad' },
  { key: 'structure',      name: 'Struktur Vokal' },
  { key: 'visual',         name: 'Filter Huruf' },
  { key: 'anti_affix',     name: 'Kata Dasar' },
  { key: 'syllables',      name: 'Suku Kata' }
];

var WC_RULE_PRESETS = {
  all:      WC_RULE_CATEGORIES.map(function(c) { return c.key; }),
  casual:   ['contains', 'contains_combo', 'starts', 'ends', 'length', 'forbidden', 'vowels', 'consonants', 'repeat', 'position', 'syllables'],
  antidict: ['contains_combo', 'length', 'length_combo', 'forbidden', 'vowels', 'consonants', 'repeat', 'position', 'palindrome', 'keyboard', 'alphabet', 'structure', 'visual', 'anti_affix', 'syllables'],
  pola:     ['palindrome', 'keyboard', 'alphabet', 'structure', 'visual', 'position', 'repeat', 'length_combo', 'anti_affix', 'syllables']
};

var wcDisabledRuleGroups = new Set();
try {
  var _savedWcDis = localStorage.getItem('wordclash_disabled_groups_v1');
  if (_savedWcDis) {
    var _parsedDis = JSON.parse(_savedWcDis);
    if (Array.isArray(_parsedDis)) {
      for (var _di = 0; _di < _parsedDis.length; _di++) {
        if (typeof _parsedDis[_di] === 'string' && _parsedDis[_di]) wcDisabledRuleGroups.add(_parsedDis[_di]);
      }
    }
  }
} catch (e) {}

function wcSaveDisabledRuleGroups() {
  try {
    localStorage.setItem('wordclash_disabled_groups_v1', JSON.stringify(Array.from(wcDisabledRuleGroups)));
  } catch (e) {}
}

function wcIsRuleGroupEnabled(groupKey) {
  return !wcDisabledRuleGroups.has(groupKey || 'alphabet');
}
var wcCurrentRule = null;
var wcRoundNumber = 1;
var wcPhase = 'idle'; // 'idle' | 'lobby' | 'rolling' | 'playing' | 'lag_grace' | 'clash' | 'ko_overlay' | 'champion'
var wcTimeLeft = 25;
var wcMaxTime = 25;
var wcTimerStarted = false;
var wcLastTickSec = -1;
var wcLastRuleId = '';
var wcLastRuleType = '';
var wcLastRuleGroup = '';
var wcRecentRuleGroups = [];
var wcRecentGroupsByTier = { 1: [], 2: [], 3: [] };
var wcLastRuleIdByTier = { 1: '', 2: '', 3: '' };
var wcLastRuleTypeByTier = { 1: '', 2: '', 3: '' };
var wcRafId = null;
var wcLastFrameTs = 0;
var wcConfettiRafId = null;
var wcConfettiPieces = [];
var wcTimers = [];
var wcNextMatchInterval = null;
var wcLobbyAutoInterval = null;
var wcLobbyAutoSec = 0;
var wcLobbyStartTs = 0;
var wcLobbyDurationMs = 15000;
var wcRouletteStartTs = 0;
var wcRouletteDurationMs = 5000;
var wcRoulettePendingRule = null;
var wcRouletteRoundNum = 1;
var wcRouletteStepTimer = null;
var wcRouletteLockedBeat = false;
var wcLagStartTs = 0;
var wcLagDurationMs = 3000;
var wcLagLastTickSec = -1;
var wcClashStartTs = 0;
var wcClashDurationMs = 3000;
var wcClashLosersSnapshot = [];
var wcClashLastBumpSoundTs = 0;
var wcClashLastSweepTs = 0;
var wcClashClearDoneTs = 0;
var wcMemorialStartTs = 0;
var wcMemorialDurationMs = 3000;
var wcMemorialPendingChamp = null;
var wcMemorialNextRound = 1;
var wcMemorialNextAction = 'next_round';
var wcPaused = false;
var wcPausedAtTs = 0;
var wcRouletteResumeFn = null;
var wcHostDockCollapsed = false;
try {
  wcHostDockCollapsed = localStorage.getItem('wordclash_host_dock_collapsed') === 'true';
} catch (e) {}
var wcBotDemoActive = false;
var wcBotTimers = [];
var wcLastInvalidSoundTs = 0;
var wcLastSafeSoundTs = 0;
var wcAvatarCache = {};

var WC_AVATAR_COLORS = [
  '#b45309', '#0369a1', '#6d28d9', '#be123c', '#0f766e', '#4338ca',
  '#c2410c', '#15803d', '#a21caf', '#1d4ed8', '#9a3412', '#047857'
];

var WC_BOT_ROSTER = [
  'Arumi', 'Fajar', 'Dinda', 'Rizky', 'Nadia', 'Bima',
  'Syazana', 'Ethan', 'Klara', 'Galih', 'Salsa', 'Vino'
];

var WC_CANVAS_W = 360;
var WC_CANVAS_H = 360;
var wcCanvasCssW = 360;
var wcCanvasCssH = 360;
var wcCanvasRectFrame = 0;
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('resize', function() { wcCanvasRectFrame = 0; });
}
var WC_CX = 180;
var WC_CY = 182;
var WC_ARENA_R = 162;
var WC_SPACE_STARS = (function() {
  var arr = [];
  for (var i = 0; i < 38; i++) {
    arr.push({
      x: ((i * 89 + 23) % 344) + 8,
      y: ((i * 137 + 41) % 344) + 8,
      r: (i % 7 === 0) ? 1.55 : ((i % 3 === 0) ? 1.05 : 0.7),
      warm: (i % 4 === 0),
      ph: i * 0.83,
      tw: 0.0018 + (i % 5) * 0.00065,
      dr: 0.07 + (i % 3) * 0.05
    });
  }
  return arr;
})();
var WC_CONSTELLATION_NODES = [
  { a: 0.25, rf: 0.42 }, { a: 0.85, rf: 0.56 }, { a: 1.42, rf: 0.34 },
  { a: 2.10, rf: 0.72 }, { a: 2.65, rf: 0.48 }, { a: 3.30, rf: 0.76 },
  { a: 3.95, rf: 0.40 }, { a: 4.55, rf: 0.68 }, { a: 5.20, rf: 0.52 },
  { a: 5.75, rf: 0.78 }
];
var WC_CONSTELLATION_EDGES = [[0,1],[1,2],[2,0],[2,4],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,0],[6,2]];
var wcSpaceMeteor = { x: 40, y: 50, vx: 3.4, vy: 1.7, life: 0, wait: 2.0 };

