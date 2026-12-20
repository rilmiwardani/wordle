// ============================================================
// WORD CLASH AKUARIUM — 16 SHOW-GRADE CONTEST BETTAS + 1c GACHA / VIP SYSTEM
// Offscreen body+scale sprite cache for 60fps performance with 25-40 fish!
// ============================================================

var WC_AQ_SHOW_MODE_KEY = 'wc_aq_show_mode';
var WC_AQ_VIP_COINS_KEY = 'wc_aq_vip_coins';
var WC_AQ_SHOW_MATCHES_KEY = 'wc_aq_show_matches_per_coin';
var WC_AQ_LIKE_THRESHOLD_KEY = 'wc_aq_like_gacha_threshold';
var WC_AQ_LIKE_MAX_MATCHES_KEY = 'wc_aq_like_gacha_max_matches';
var WC_AQ_HOST_BETTA_KEY = 'wc_aq_host_betta';

var wcAqShowMode = (function() {
  try {
    var v = localStorage.getItem(WC_AQ_SHOW_MODE_KEY);
    if (v === 'gacha_vip' || v === 'free' || v === 'vip_only') return v;
  } catch (e) {}
  return 'gacha_vip';
})();

var wcAqVipCoinThreshold = (function() {
  try {
    var n = parseInt(localStorage.getItem(WC_AQ_VIP_COINS_KEY), 10);
    if ([1, 5, 10, 20, 50].indexOf(n) !== -1) return n;
  } catch (e) {}
  return 5;
})();

// Fair default: 2 matches per coin (1c = 2M, 5c = 12M bonus + pick, 10c+ = Unlimited 1 Session). 0 = Unlimited 1 Session for all gifts.
var wcAqShowMatchesPerCoin = (function() {
  try {
    var raw = localStorage.getItem(WC_AQ_SHOW_MATCHES_KEY);
    if (raw !== null && raw !== '') {
      var n = parseInt(raw, 10);
      if ([0, 1, 2, 3, 5].indexOf(n) !== -1) return n;
    }
  } catch (e) {}
  return 2;
})();

// Per-user Tap-Tap / Like Gacha trigger: default 150 likes per trigger (0 = OFF), applies in multiples, capped at 3 matches so Gift 1c/5c stays superior.
var wcAqLikeGachaThreshold = (function() {
  try {
    var raw = localStorage.getItem(WC_AQ_LIKE_THRESHOLD_KEY);
    if (raw !== null && raw !== '') {
      var n = parseInt(raw, 10);
      if ([0, 50, 100, 150, 200, 300, 500].indexOf(n) !== -1) return n;
    }
  } catch (e) {}
  return 150;
})();

var wcAqLikeGachaMaxMatches = (function() {
  try {
    var raw = localStorage.getItem(WC_AQ_LIKE_MAX_MATCHES_KEY);
    if (raw !== null && raw !== '') {
      var n = parseInt(raw, 10);
      if ([1, 2, 3, 5].indexOf(n) !== -1) return n;
    }
  } catch (e) {}
  return 3;
})();

var wcAqHostBettaPref = (function() {
  try {
    var v = localStorage.getItem(WC_AQ_HOST_BETTA_KEY);
    if (v && typeof v === 'string') return v.trim();
  } catch (e) {}
  return '';
})();

var wcAqSessionGiftCoins = {};
var wcAqUserLikeProgress = {}; // key -> accumulated likes toward next Tap-Tap Gacha milestone
var wcAqUserLikeTotal = {}; // key -> total session likes counted for Tap-Tap Gacha
var wcAqUserShowBetta = {};
var wcAqUserLastShowBetta = {};
var wcAqShowMatchesLeft = {}; // key -> remaining matches (number or Infinity for Unlimited Session)
var wcAqShowColorTint = {}; // Option 1: optional custom color re-tint over active Contest or VIP 3D fish!
var wcAqShowLockedTagCd = {};
var _wcAqShowBodyCache = {};

var WC_AQ_SHOW_SPECS = {
  multicolor_koi: {
    id: 'multicolor_koi',
    label: 'Multicolor Koi Galaxy',
    shortLabel: 'MULTICOLOR KOI',
    finStyle: 'hmpk',
    variant: 'koi',
    dumbo: false,
    seed: 3.17,
    nameplatePad: 9,
    tagBg: '#b91c1c',
    tagFg: '#fef3c7',
    ringCol: '#f59e0b',
    bubbleBorder: '#38bdf8',
    pal: {
      bodyHi: '#fff7ed', bodyMid: '#fb923c', bodyDark: '#991b1b',
      finBase: '#991b1b', finMid: '#dc2626', finBlend: '#f59e0b', finTip: '#38bdf8',
      spot: '#38bdf8', spot2: '#0f172a', koiPattern: true, isTriTone: true,
      ray: 'rgba(254,243,199,0.62)', border: '#38bdf8'
    }
  },
  avatar_gordon: {
    id: 'avatar_gordon',
    label: 'Avatar Gordon Starlight',
    shortLabel: 'AVATAR GORDON',
    finStyle: 'hmpk',
    variant: 'dragon',
    dumbo: false,
    seed: 6.34,
    nameplatePad: 9,
    tagBg: '#0f172a',
    tagFg: '#38bdf8',
    ringCol: '#38bdf8',
    bubbleBorder: '#7dd3fc',
    pal: {
      bodyHi: '#334155', bodyMid: '#0f172a', bodyDark: '#020617',
      finBase: '#020617', finMid: '#0b1936', finBlend: '#0284c7', finTip: '#38bdf8',
      spot: '#38bdf8', spot2: '#fde047', finRim: true, isTriTone: true,
      ray: 'rgba(56,189,248,0.72)', border: '#7dd3fc'
    }
  },
  copper_alien: {
    id: 'copper_alien',
    label: 'Emerald Copper Alien',
    shortLabel: 'COPPER ALIEN',
    finStyle: 'alien',
    variant: 'dragon',
    dumbo: false,
    seed: 9.51,
    nameplatePad: 8,
    tagBg: '#065f46',
    tagFg: '#fde68a',
    ringCol: '#10b981',
    bubbleBorder: '#5eead4',
    pal: {
      bodyHi: '#6ee7b7', bodyMid: '#059669', bodyDark: '#064e3b',
      finBase: '#064e3b', finMid: '#10b981', finBlend: '#b45309', finTip: '#5eead4',
      spot: '#f59e0b', spot2: '#020617', isTriTone: true,
      ray: 'rgba(94,234,212,0.70)', border: '#5eead4'
    }
  },
  black_orchid: {
    id: 'black_orchid',
    label: 'Black Orchid Crowntail',
    shortLabel: 'BLACK ORCHID',
    finStyle: 'crowntail',
    variant: 'phoenix',
    dumbo: false,
    seed: 12.68,
    nameplatePad: 10,
    tagBg: '#1e1b4b',
    tagFg: '#93c5fd',
    ringCol: '#3b82f6',
    bubbleBorder: '#60a5fa',
    pal: {
      bodyHi: '#4338ca', bodyMid: '#1e1b4b', bodyDark: '#020617',
      finBase: '#05070e', finMid: '#0f172a', finBlend: '#1d4ed8', finTip: '#60a5fa',
      spot: '#3b82f6', spot2: '#020617', finRim: false, isTriTone: true,
      ray: 'rgba(96,165,250,0.86)', border: '#60a5fa'
    }
  },
  dumbo_salamander: {
    id: 'dumbo_salamander',
    label: 'Dumbo Lavender Butterfly',
    shortLabel: 'DUMBO SALAMANDER',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: true,
    seed: 15.85,
    nameplatePad: 11,
    tagBg: '#6d28d9',
    tagFg: '#ffffff',
    ringCol: '#a855f7',
    bubbleBorder: '#f5d0fe',
    pal: {
      bodyHi: '#fae8ff', bodyMid: '#a855f7', bodyDark: '#4c1d95',
      finBase: '#581c87', finMid: '#9333ea', finBlend: '#e9d5ff', finTip: '#ffffff',
      spot: '#f5d0fe', spot2: '#6d28d9', isTriTone: true,
      ray: 'rgba(255,255,255,0.68)', border: '#f5d0fe'
    }
  },
  nemo_candy: {
    id: 'nemo_candy',
    label: 'Nemo Candy Fancy',
    shortLabel: 'NEMO CANDY',
    finStyle: 'hmpk',
    variant: 'koi',
    dumbo: false,
    seed: 19.02,
    nameplatePad: 9,
    tagBg: '#ea580c',
    tagFg: '#fef9c3',
    ringCol: '#fb923c',
    bubbleBorder: '#fde047',
    pal: {
      bodyHi: '#fef08a', bodyMid: '#fb923c', bodyDark: '#991b1b',
      finBase: '#b91c1c', finMid: '#f97316', finBlend: '#facc15', finTip: '#fef08a',
      spot: '#38bdf8', spot2: '#dc2626', koiPattern: true, isTriTone: true,
      ray: 'rgba(254,249,195,0.66)', border: '#fde047'
    }
  },
  black_samurai: {
    id: 'black_samurai',
    label: 'Black Samurai Armor',
    shortLabel: 'SAMURAI ARMOR',
    finStyle: 'hmpk',
    variant: 'dragon',
    dumbo: false,
    seed: 22.19,
    nameplatePad: 9,
    tagBg: '#1e293b',
    tagFg: '#f8fafc',
    ringCol: '#cbd5e1',
    bubbleBorder: '#f8fafc',
    pal: {
      bodyHi: '#f8fafc', bodyMid: '#334155', bodyDark: '#020617',
      finBase: '#020617', finMid: '#0f172a', finBlend: '#475569', finTip: '#f8fafc',
      spot: '#f8fafc', spot2: '#0f172a', finRim: true, isTriTone: true,
      ray: 'rgba(248,250,252,0.72)', border: '#f8fafc'
    }
  },
  tancho_butterfly: {
    id: 'tancho_butterfly',
    label: 'Red-Gold Tancho HM',
    shortLabel: 'TANCHO EMAS',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: false,
    seed: 25.36,
    nameplatePad: 11,
    tagBg: '#9f1239',
    tagFg: '#fef08a',
    ringCol: '#f59e0b',
    bubbleBorder: '#fde047',
    pal: {
      bodyHi: '#ffffff', bodyMid: '#f1f5f9', bodyDark: '#94a3b8',
      finBase: '#9f1239', finMid: '#e11d48', finBlend: '#f59e0b', finTip: '#fef08a',
      spot: '#dc2626', spot2: '#f59e0b', isTriTone: true,
      ray: 'rgba(254,240,138,0.68)', border: '#fde047'
    }
  },
  blue_rim: {
    id: 'blue_rim',
    label: 'Blue Rim Cellophane HM',
    shortLabel: 'BLUE RIM',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: false,
    translucentFin: true,
    seed: 28.53,
    nameplatePad: 11,
    tagBg: '#1d4ed8',
    tagFg: '#ffffff',
    ringCol: '#60a5fa',
    bubbleBorder: '#bfdbfe',
    pal: {
      bodyHi: '#ffffff', bodyMid: '#f8fafc', bodyDark: '#cbd5e1',
      finBase: '#f8fafc', finMid: '#e0f2fe', finBlend: '#60a5fa', finTip: '#2563eb',
      spot: '#3b82f6', spot2: '#1d4ed8', finRim: true, isTriTone: true,
      ray: 'rgba(147,197,253,0.78)', border: '#93c5fd'
    }
  },
  sakura_blossom: {
    id: 'sakura_blossom',
    label: 'Sakura Glass Veil HM',
    shortLabel: 'SAKURA VEIL',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: false,
    translucentFin: true,
    seed: 31.70,
    nameplatePad: 11,
    tagBg: '#db2777',
    tagFg: '#fff1f2',
    ringCol: '#f472b6',
    bubbleBorder: '#fbcfe8',
    pal: {
      bodyHi: '#fff5f7', bodyMid: '#fbcfe8', bodyDark: '#db2777',
      finBase: '#fce7f3', finMid: '#f9a8d4', finBlend: '#f472b6', finTip: '#fff1f2',
      spot: '#f472b6', spot2: '#be185d', isTriTone: true,
      ray: 'rgba(255,241,242,0.82)', border: '#fbcfe8'
    }
  },
  rose_gold: {
    id: 'rose_gold',
    label: 'Rose Gold Champagne HM',
    shortLabel: 'ROSE GOLD',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: false,
    translucentFin: true,
    seed: 34.87,
    nameplatePad: 11,
    tagBg: '#be185d',
    tagFg: '#fef3c7',
    ringCol: '#fb7185',
    bubbleBorder: '#fecdd3',
    pal: {
      bodyHi: '#fff7ed', bodyMid: '#f4b6a6', bodyDark: '#9f4a4f',
      finBase: '#fde2d4', finMid: '#f5a998', finBlend: '#e89588', finTip: '#fef3c7',
      spot: '#fde68a', spot2: '#be6a6d', finRim: true, isTriTone: true,
      ray: 'rgba(254,243,199,0.84)', border: '#fed7aa'
    }
  },
  cotton_candy: {
    id: 'cotton_candy',
    label: 'Cotton Candy Pastel HM',
    shortLabel: 'COTTON CANDY',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: false,
    translucentFin: true,
    seed: 38.04,
    nameplatePad: 11,
    tagBg: '#ec4899',
    tagFg: '#f0f9ff',
    ringCol: '#f9a8d4',
    bubbleBorder: '#bae6fd',
    pal: {
      bodyHi: '#fff1f2', bodyMid: '#f9a8d4', bodyDark: '#60a5fa',
      finBase: '#fce7f3', finMid: '#f472b6', finBlend: '#93c5fd', finTip: '#e0f2fe',
      spot: '#7dd3fc', spot2: '#f472b6', isTriTone: true,
      ray: 'rgba(255,255,255,0.80)', border: '#bae6fd'
    }
  },
  pearl_opal: {
    id: 'pearl_opal',
    label: 'Pearl Opal Dumbo',
    shortLabel: 'PEARL OPAL',
    finStyle: 'halfmoon',
    variant: 'velvet',
    dumbo: true,
    translucentFin: true,
    seed: 41.21,
    nameplatePad: 11,
    tagBg: '#475569',
    tagFg: '#ffffff',
    ringCol: '#e0f2fe',
    bubbleBorder: '#f8fafc',
    pal: {
      bodyHi: '#ffffff', bodyMid: '#f1f5f9', bodyDark: '#94a3b8',
      finBase: '#f8fafc', finMid: '#e0f2fe', finBlend: '#f5d0fe', finTip: '#ffffff',
      spot: '#bae6fd', spot2: '#e9d5ff', isTriTone: true,
      ray: 'rgba(255,255,255,0.88)', border: '#e0f2fe'
    }
  },
  peach_coral: {
    id: 'peach_coral',
    label: 'Peach Coral Silk HM',
    shortLabel: 'PEACH CORAL',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: false,
    translucentFin: true,
    seed: 44.38,
    nameplatePad: 11,
    tagBg: '#ea580c',
    tagFg: '#fff7ed',
    ringCol: '#fdba74',
    bubbleBorder: '#fed7aa',
    pal: {
      bodyHi: '#fff7ed', bodyMid: '#fdba74', bodyDark: '#e15b48',
      finBase: '#ffedd5', finMid: '#fda481', finBlend: '#fb7185', finTip: '#fff7ed',
      spot: '#fb923c', spot2: '#f43f5e', isTriTone: true,
      ray: 'rgba(255,247,237,0.82)', border: '#fed7aa'
    }
  },
  mint_tiffany: {
    id: 'mint_tiffany',
    label: 'Mint Tiffany Glass HM',
    shortLabel: 'MINT TIFFANY',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: false,
    translucentFin: true,
    seed: 47.55,
    nameplatePad: 11,
    tagBg: '#0d9488',
    tagFg: '#f0fdfa',
    ringCol: '#5eead4',
    bubbleBorder: '#99f6e4',
    pal: {
      bodyHi: '#f0fdfa', bodyMid: '#5eead4', bodyDark: '#0f766e',
      finBase: '#ccfbf1', finMid: '#5eead4', finBlend: '#67e8f9', finTip: '#f0fdfa',
      spot: '#99f6e4', spot2: '#0d9488', finRim: true, isTriTone: true,
      ray: 'rgba(240,253,250,0.84)', border: '#99f6e4'
    }
  },
  lilac_velvet: {
    id: 'lilac_velvet',
    label: 'Lilac Butterfly Veil HM',
    shortLabel: 'LILAC VEIL',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: false,
    translucentFin: true,
    seed: 50.72,
    nameplatePad: 11,
    tagBg: '#7e22ce',
    tagFg: '#faf5ff',
    ringCol: '#d8b4fe',
    bubbleBorder: '#e9d5ff',
    pal: {
      bodyHi: '#faf5ff', bodyMid: '#d8b4fe', bodyDark: '#7e22ce',
      finBase: '#f3e8ff', finMid: '#c084fc', finBlend: '#e9d5ff', finTip: '#ffffff',
      spot: '#e9d5ff', spot2: '#9333ea', isTriTone: true,
      ray: 'rgba(255,255,255,0.82)', border: '#e9d5ff'
    }
  }
};

var WC_AQ_SHOW_SPEC_IDS = Object.keys(WC_AQ_SHOW_SPECS);

// 9 Host-Exclusive 3D Absurd Betta Designs (never rolled by viewer Gacha, strictly Host-only!)
var WC_AQ_HOST_SPECS = {
  host_safari: {
    id: 'host_safari',
    hostOnly: true,
    label: 'Safari Peci Gemoy',
    shortLabel: 'SAFARI PECI',
    tagBg: '#991b1b',
    tagFg: '#fef3c7',
    ringCol: '#f59e0b',
    bubbleBorder: '#fde047',
    nameplatePad: 3
  },
  host_mikro: {
    id: 'host_mikro',
    hostOnly: true,
    label: 'Cupang Mikro (0.34x)',
    shortLabel: 'MIKRO 0.34X',
    tagBg: '#b45309',
    tagFg: '#fef9c3',
    ringCol: '#facc15',
    bubbleBorder: '#fde047',
    nameplatePad: 5
  },
  host_raksasa: {
    id: 'host_raksasa',
    hostOnly: true,
    label: 'Cupang Raksasa Boss (1.68x)',
    shortLabel: 'RAKSASA BOSS',
    tagBg: '#7f1d1d',
    tagFg: '#fde68a',
    ringCol: '#f59e0b',
    bubbleBorder: '#fbbf24',
    nameplatePad: 15
  },
  host_xray: {
    id: 'host_xray',
    hostOnly: true,
    label: 'Hantu Kaca X-Ray',
    shortLabel: 'KACA X-RAY',
    tagBg: '#0f172a',
    tagFg: '#7dd3fc',
    ringCol: '#25f4ee',
    bubbleBorder: '#bae6fd',
    nameplatePad: 2
  },
  host_longboi: {
    id: 'host_longboi',
    hostOnly: true,
    label: 'Cupang Sosis / Long Boi',
    shortLabel: 'LONG BOI',
    tagBg: '#065f46',
    tagFg: '#a7f3d0',
    ringCol: '#10b981',
    bubbleBorder: '#5eead4',
    nameplatePad: 2
  },
  host_palagede: {
    id: 'host_palagede',
    hostOnly: true,
    label: 'Cupang Kepala Gede',
    shortLabel: 'PALA GEDE',
    tagBg: '#be123c',
    tagFg: '#ffe4e6',
    ringCol: '#fb7185',
    bubbleBorder: '#fda4af',
    nameplatePad: 3
  },
  host_glitch: {
    id: 'host_glitch',
    hostOnly: true,
    label: 'Glitch Error 404',
    shortLabel: 'GLITCH 404',
    tagBg: '#18181b',
    tagFg: '#25f4ee',
    ringCol: '#d946ef',
    bubbleBorder: '#e879f9',
    nameplatePad: 2
  },
  host_mafia: {
    id: 'host_mafia',
    hostOnly: true,
    label: 'Bos Mafia Tuxedo',
    shortLabel: 'BOS MAFIA',
    tagBg: '#090d16',
    tagFg: '#fde047',
    ringCol: '#f59e0b',
    bubbleBorder: '#fde047',
    nameplatePad: 3
  },
  host_kertas: {
    id: 'host_kertas',
    hostOnly: true,
    label: 'Sketsa Kertas Buku',
    shortLabel: 'SKETSA KERTAS',
    tagBg: '#1d4ed8',
    tagFg: '#fdfbf2',
    ringCol: '#60a5fa',
    bubbleBorder: '#93c5fd',
    nameplatePad: 2
  }
};

var WC_AQ_HOST_SPEC_IDS = Object.keys(WC_AQ_HOST_SPECS);

var WC_AQ_HOST_ALIASES = {
  safari: 'host_safari',
  peci: 'host_safari',
  gemoy: 'host_safari',
  pejabat: 'host_safari',
  pakbos: 'host_safari',
  safaripeci: 'host_safari',
  mikro: 'host_mikro',
  micro: 'host_mikro',
  burayak: 'host_mikro',
  upil: 'host_mikro',
  minimikro: 'host_mikro',
  raksasa: 'host_raksasa',
  giant: 'host_raksasa',
  jumbo: 'host_raksasa',
  kingkong: 'host_raksasa',
  bossikan: 'host_raksasa',
  transparan: 'host_xray',
  xray: 'host_xray',
  hantu: 'host_xray',
  hantukaca: 'host_xray',
  kaca: 'host_xray',
  bening: 'host_xray',
  panjang: 'host_longboi',
  sosis: 'host_longboi',
  belut: 'host_longboi',
  longboi: 'host_longboi',
  cacing: 'host_longboi',
  palagede: 'host_palagede',
  kepalagede: 'host_palagede',
  bogel: 'host_palagede',
  bighead: 'host_palagede',
  glitch: 'host_glitch',
  error: 'host_glitch',
  error404: 'host_glitch',
  '404': 'host_glitch',
  bug: 'host_glitch',
  bos: 'host_mafia',
  bosmafia: 'host_mafia',
  mafia: 'host_mafia',
  kacamata: 'host_mafia',
  tuxedo: 'host_mafia',
  kertas: 'host_kertas',
  sketsa: 'host_kertas',
  gambar: 'host_kertas',
  doodle: 'host_kertas',
  bukutulis: 'host_kertas'
};

var WC_AQ_SHOW_ALIASES = {
  multicolor: 'multicolor_koi',
  multikolor: 'multicolor_koi',
  multicolour: 'multicolor_koi',
  multicolorkoi: 'multicolor_koi',
  koimulti: 'multicolor_koi',
  fancykoi: 'multicolor_koi',
  hmpk: 'multicolor_koi',
  avatargordon: 'avatar_gordon',
  gordon: 'avatar_gordon',
  starlight: 'avatar_gordon',
  blackgalaxy: 'avatar_gordon',
  avatarvip: 'avatar_gordon',
  alien: 'copper_alien',
  copperalien: 'copper_alien',
  emeraldalien: 'copper_alien',
  mahachai: 'copper_alien',
  wildalien: 'copper_alien',
  blackorchid: 'black_orchid',
  orchid: 'black_orchid',
  anggrek: 'black_orchid',
  anggrekhitam: 'black_orchid',
  orchidserit: 'black_orchid',
  salamander: 'dumbo_salamander',
  dumbosalamander: 'dumbo_salamander',
  lavenderdumbo: 'dumbo_salamander',
  dumbolavender: 'dumbo_salamander',
  nemocandy: 'nemo_candy',
  nemofancy: 'nemo_candy',
  candyfancy: 'nemo_candy',
  candynemo: 'nemo_candy',
  samuraiarmor: 'black_samurai',
  dragonarmor: 'black_samurai',
  samurai3d: 'black_samurai',
  zirah: 'black_samurai',
  tancho: 'tancho_butterfly',
  koiemas: 'tancho_butterfly',
  tanchohm: 'tancho_butterfly',
  redgold: 'tancho_butterfly',
  bluerim: 'blue_rim',
  rim: 'blue_rim',
  birurim: 'blue_rim',
  sakura: 'sakura_blossom',
  blossom: 'sakura_blossom',
  sakuraveil: 'sakura_blossom',
  pinkglass: 'sakura_blossom',
  rosegold: 'rose_gold',
  champagne: 'rose_gold',
  mawaremas: 'rose_gold',
  cottoncandy: 'cotton_candy',
  permenkapas: 'cotton_candy',
  pastel: 'cotton_candy',
  opal: 'pearl_opal',
  pearl: 'pearl_opal',
  mutiara: 'pearl_opal',
  platinum: 'pearl_opal',
  snowwhite: 'pearl_opal',
  peach: 'peach_coral',
  coral: 'peach_coral',
  peachcoral: 'peach_coral',
  aprikot: 'peach_coral',
  tiffany: 'mint_tiffany',
  mint: 'mint_tiffany',
  minttiffany: 'mint_tiffany',
  tosca: 'mint_tiffany',
  lilac: 'lilac_velvet',
  lilacveil: 'lilac_velvet',
  ungupastel: 'lilac_velvet'
};

function wcAqShowRand(seed) {
  var a = Math.floor(seed * 100000) >>> 0;
  return function() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wcAqLookupAnyShowSpec(specId) {
  if (!specId) return null;
  if (WC_AQ_SHOW_SPECS[specId]) return WC_AQ_SHOW_SPECS[specId];
  if (WC_AQ_HOST_SPECS[specId]) return WC_AQ_HOST_SPECS[specId];
  return null;
}

function wcAqHexAlphaStr(hex, alpha) {
  if (typeof wcAqHexToRgb === 'function') {
    var rgb = wcAqHexToRgb(hex || '#ffffff');
    return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + Number(alpha).toFixed(2) + ')';
  }
  return hex || '#ffffff';
}

function wcAqSetShowColorTint(userId, pal) {
  if (!userId || !pal) return;
  var key = String(userId).replace(/^@+/, '').trim().toLowerCase();
  if (!key) return;
  wcAqShowColorTint[key] = pal;
}

function wcAqClearShowColorTint(userId) {
  if (!userId) return;
  var key = String(userId).replace(/^@+/, '').trim().toLowerCase();
  if (key) delete wcAqShowColorTint[key];
}

function wcAqHasShowColorTint(userId) {
  if (!userId) return false;
  var key = String(userId).replace(/^@+/, '').trim().toLowerCase();
  return !!(key && wcAqShowColorTint[key]);
}

function wcAqMergeCustomTintSpec(spec, tintPal) {
  if (!spec || !tintPal || spec.hostOnly) return spec;
  var basePal = spec.pal || {};
  var mergedPal = {
    bodyHi: tintPal.bodyHi || basePal.bodyHi || '#f8fafc',
    bodyMid: tintPal.bodyMid || basePal.bodyMid || '#dc2626',
    bodyDark: tintPal.bodyDark || basePal.bodyDark || '#1e293b',
    finBase: tintPal.finBase || tintPal.bodyDark || basePal.finBase || '#0f172a',
    finMid: tintPal.finMid || tintPal.bodyMid || basePal.finMid || '#dc2626',
    finBlend: tintPal.finBlend || tintPal.finMid || tintPal.finTip || basePal.finBlend || '#f59e0b',
    finTip: tintPal.finTip || tintPal.finMid || basePal.finTip || '#fde047',
    spot: tintPal.finMid || tintPal.bodyHi || basePal.spot || '#f59e0b',
    spot2: tintPal.finTip || tintPal.bodyDark || basePal.spot2 || '#fde047',
    koiPattern: !!(basePal.koiPattern || tintPal.koiPattern),
    finRim: !!(basePal.finRim || tintPal.finRim),
    isTriTone: !!(tintPal.isTriTone || basePal.isTriTone),
    ray: wcAqHexAlphaStr(tintPal.finTip || tintPal.bodyHi || '#ffffff', 0.72),
    border: tintPal.finTip || tintPal.finMid || spec.bubbleBorder || '#fde047'
  };
  var tBg = mergedPal.finBase || spec.tagBg || '#0f172a';
  var tFg = '#ffffff';
  if (typeof wcAqHexToRgb === 'function') {
    var tRgb = wcAqHexToRgb(tBg);
    if ((tRgb.r * 0.299 + tRgb.g * 0.587 + tRgb.b * 0.114) > 165) tFg = '#0f172a';
  }
  return Object.assign({}, spec, {
    isCustomTinted: true,
    customTintPal: tintPal,
    pal: mergedPal,
    ringCol: mergedPal.finTip || mergedPal.finMid || spec.ringCol,
    bubbleBorder: mergedPal.finTip || mergedPal.finMid || spec.bubbleBorder,
    tagBg: tBg,
    tagFg: tFg
  });
}

function wcAqGetUserShowSpec(userId, userData) {
  if (!userId) return null;
  var key = String(userId).replace(/^@+/, '').trim().toLowerCase();
  var tintPal = wcAqShowColorTint[key] || null;
  var specId = wcAqUserShowBetta[key];
  var spec = wcAqLookupAnyShowSpec(specId);
  if (spec) {
    if (spec.hostOnly && !wcAqIsHostUser(key, userData)) return null;
    return (!spec.hostOnly && tintPal) ? wcAqMergeCustomTintSpec(spec, tintPal) : spec;
  }
  if (wcAqHostBettaPref && WC_AQ_HOST_SPECS[wcAqHostBettaPref] && wcAqIsHostUser(key, userData)) {
    return WC_AQ_HOST_SPECS[wcAqHostBettaPref];
  }
  // Permanent VIP Member Default Betta (auto-applied every round/session unless temporarily bypassed!)
  if (typeof wcAqGetVipBettaSpec === 'function' && (typeof wcAqIsVipTempBypassed !== 'function' || !wcAqIsVipTempBypassed(key))) {
    var vipSpec = wcAqGetVipBettaSpec(key);
    if (vipSpec) return tintPal ? wcAqMergeCustomTintSpec(vipSpec, tintPal) : vipSpec;
  }
  return null;
}

function wcAqSetHostBettaPref(specId) {
  var valid = (specId && WC_AQ_HOST_SPECS[specId]) ? specId : '';
  wcAqHostBettaPref = valid;
  try { localStorage.setItem(WC_AQ_HOST_BETTA_KEY, valid); } catch (e) {}
  return valid;
}

function wcAqClearHostBettaPref() {
  wcAqHostBettaPref = '';
  try { localStorage.setItem(WC_AQ_HOST_BETTA_KEY, ''); } catch (e) {}
}

function wcAqClearUserShowBetta(userId, userData) {
  if (!userId) return;
  var key = String(userId).toLowerCase();
  delete wcAqUserShowBetta[key];
  if (wcAqIsHostUser(key, userData)) {
    wcAqClearHostBettaPref();
    if (typeof syncWordClashSettingsUI === 'function') syncWordClashSettingsUI();
  }
}

function wcAqResolveShowSpecimenFromArgs(rawArgs) {
  var cleaned = String(rawArgs || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return null;

  // Quick numbered Contest Betta picker: `!ikan kontes 1`..`16`, `!ikan gacha 1`..`16`, `!ikan vip 1`..`16`
  var numMatch = cleaned.match(/^(?:kontes|gacha|show|vip)\s*(\d{1,2})$/);
  if (numMatch) {
    var numIdx = parseInt(numMatch[1], 10) - 1;
    if (numIdx >= 0 && numIdx < WC_AQ_SHOW_SPEC_IDS.length) {
      var numId = WC_AQ_SHOW_SPEC_IDS[numIdx];
      if (numId && WC_AQ_SHOW_SPECS[numId]) return WC_AQ_SHOW_SPECS[numId];
    }
  }

  var explicitShowPrefix = /^(?:kontes|gacha|show)\s+/.test(cleaned);
  var targetCleaned = explicitShowPrefix ? cleaned.replace(/^(?:kontes|gacha|show)\s+/, '').trim() : cleaned;
  var compact = targetCleaned.replace(/\s+/g, '');
  if (Object.prototype.hasOwnProperty.call(WC_AQ_HOST_ALIASES, compact)) {
    return WC_AQ_HOST_SPECS[WC_AQ_HOST_ALIASES[compact]];
  }
  if (Object.prototype.hasOwnProperty.call(WC_AQ_SHOW_ALIASES, compact)) {
    return WC_AQ_SHOW_SPECS[WC_AQ_SHOW_ALIASES[compact]];
  }
  // Only scan sub-tokens when the user explicitly prefixed with kontes/show/gacha (prevents 2–3 color combos like
  // "!ikan putih pink lilac" or "!ikan hitam emas mint" from being hijacked into Contest Bettas!)
  if (explicitShowPrefix) {
    var tokens = targetCleaned.split(' ');
    for (var i = 0; i < tokens.length; i++) {
      if (i + 1 < tokens.length) {
        var pair = tokens[i] + tokens[i + 1];
        if (Object.prototype.hasOwnProperty.call(WC_AQ_HOST_ALIASES, pair)) {
          return WC_AQ_HOST_SPECS[WC_AQ_HOST_ALIASES[pair]];
        }
        if (Object.prototype.hasOwnProperty.call(WC_AQ_SHOW_ALIASES, pair)) {
          return WC_AQ_SHOW_SPECS[WC_AQ_SHOW_ALIASES[pair]];
        }
      }
      if (Object.prototype.hasOwnProperty.call(WC_AQ_HOST_ALIASES, tokens[i])) {
        return WC_AQ_HOST_SPECS[WC_AQ_HOST_ALIASES[tokens[i]]];
      }
      if (Object.prototype.hasOwnProperty.call(WC_AQ_SHOW_ALIASES, tokens[i])) {
        return WC_AQ_SHOW_SPECS[WC_AQ_SHOW_ALIASES[tokens[i]]];
      }
    }
  }
  return null;
}

function wcAqIsHostUser(userId, userData) {
  var key = String(userId || '').replace(/^@+/, '').trim().toLowerCase();
  if (key === 'host' || key === 'host_offline' || key === 'indofinity_host') return true;
  if (userData && (userData.isHost === true || userData.isBroadcaster === true || userData.isRoomOwner === true || userData.isLocalHost === true)) {
    return true;
  }
  var uid = (userData && userData.uniqueId) ? String(userData.uniqueId).replace(/^@+/, '').trim().toLowerCase() : '';
  if (uid === 'host' || uid === 'host_offline' || uid === 'indofinity_host') return true;

  var connectedHost = '';
  if (typeof lastUsername === 'string' && lastUsername.trim()) {
    connectedHost = lastUsername.replace(/^@+/, '').trim().toLowerCase();
  } else {
    try {
      var savedHost = localStorage.getItem('tiktok_username');
      if (savedHost) connectedHost = String(savedHost).replace(/^@+/, '').trim().toLowerCase();
    } catch (e) {}
  }
  if (connectedHost && ((key && key === connectedHost) || (uid && uid === connectedHost))) {
    return true;
  }
  return false;
}

function wcAqGetUnlimitedSessionCoinThreshold() {
  return Math.max(10, Number(wcAqVipCoinThreshold) || 5);
}

function wcAqCalcGiftMatchGrant(giftCoins, totalSessionCoins) {
  if (wcAqShowMatchesPerCoin === 0 || wcAqShowMode === 'free') return Infinity;
  if (totalSessionCoins >= wcAqGetUnlimitedSessionCoinThreshold()) return Infinity;
  var rate = Math.max(1, Number(wcAqShowMatchesPerCoin) || 2);
  var gc = Math.max(1, Math.floor(Number(giftCoins) || 1));
  if (gc >= 5) {
    // Fair +20% mid-tier bonus for 5c-9c gifts (default 2M/c -> 5c = 12 Match!)
    return Math.round(gc * rate * 1.2);
  }
  return gc * rate;
}

function wcAqGetUserShowMatchesLeft(userId) {
  if (!userId) return 0;
  var key = String(userId).replace(/^@+/, '').trim().toLowerCase();
  if (!key) return 0;
  var v = wcAqShowMatchesLeft[key];
  if (v === Infinity) return Infinity;
  return (typeof v === 'number' && v > 0) ? v : 0;
}

function wcAqCanViewerPickShowBetta(userId, userData) {
  if (wcAqIsHostUser(userId, userData)) return true;
  if (wcAqShowMode === 'free') return true;
  var key = String(userId || '').replace(/^@+/, '').trim().toLowerCase();
  // Active Permanent VIP Members can always try any Contest Betta freely without match limits
  if (typeof wcAqHasActiveVipMember === 'function' && wcAqHasActiveVipMember(key)) return true;
  var coins = wcAqSessionGiftCoins[key] || 0;
  if (coins < wcAqVipCoinThreshold) return false;
  if (wcAqShowMatchesPerCoin === 0) return true;
  if (coins >= wcAqGetUnlimitedSessionCoinThreshold()) return true;
  return wcAqGetUserShowMatchesLeft(key) > 0;
}

// Called once when a Word Clash match finishes: decrements 1 match ONLY for real participants wearing a timed Contest Betta!
function wcAqOnMatchCompleted(participants) {
  if (wcAqShowMatchesPerCoin === 0 || wcAqShowMode === 'free') return { decremented: 0, expired: [] };
  if (!Array.isArray(participants) || participants.length === 0) return { decremented: 0, expired: [] };

  var seen = {};
  var decremented = 0;
  var expired = [];
  for (var i = 0; i < participants.length; i++) {
    var p = participants[i];
    if (!p || p.isBot || !p.id) continue;
    var key = String(p.id).replace(/^@+/, '').trim().toLowerCase();
    if (!key || seen[key]) continue;
    seen[key] = true;

    var activeId = wcAqUserShowBetta[key];
    if (!activeId) continue;
    var activeSpec = wcAqLookupAnyShowSpec(activeId);
    if (!activeSpec || activeSpec.hostOnly) continue;
    if (wcAqIsHostUser(key, p)) continue;
    if (typeof wcAqHasActiveVipMember === 'function' && wcAqHasActiveVipMember(key)) continue;

    var left = wcAqShowMatchesLeft[key];
    if (left === Infinity || typeof left !== 'number') continue;

    left = Math.max(0, left - 1);
    decremented++;
    if (left <= 0) {
      delete wcAqShowMatchesLeft[key];
      delete wcAqUserShowBetta[key];
      delete wcAqUserLastShowBetta[key];
      wcAqClearShowColorTint(key);
      expired.push(key);
    } else {
      wcAqShowMatchesLeft[key] = left;
    }
  }
  return { decremented: decremented, expired: expired };
}

function wcAqPickRandomShowSpec(excludeId) {
  var pool = WC_AQ_SHOW_SPEC_IDS.filter(function(id) { return id !== excludeId; });
  if (pool.length === 0) pool = WC_AQ_SHOW_SPEC_IDS;
  var pickedId = pool[Math.floor(Math.random() * pool.length)];
  return WC_AQ_SHOW_SPECS[pickedId];
}

function wcAqApplyShowEffects(spec, targetPlayer, tagText, fxX, fxY) {
  if (targetPlayer) {
    targetPlayer.popScale = 1.28;
    if (typeof wcAqSpawnSplash === 'function') wcAqSpawnSplash(fxX, fxY, spec.ringCol, 14, false);
    if (typeof wcAqState !== 'undefined' && wcAqState && Array.isArray(wcAqState.rings)) {
      wcAqState.rings.push({ x: fxX, y: fxY, r: 6, maxR: 38, alpha: 0.92, color: spec.ringCol, lw: 2.2 });
    }
    if (typeof wcAqSpawnFloatTag === 'function') {
      wcAqSpawnFloatTag(fxX, fxY - (targetPlayer.r || 15) - 12, tagText, spec.tagBg, spec.tagFg);
    }
  } else if (typeof wcAqSpawnFloatTag === 'function') {
    wcAqSpawnFloatTag(fxX, fxY, tagText, spec.tagBg, spec.tagFg);
  }
  if (window.sounds && typeof window.sounds.playWordClashAquariumSafe === 'function') {
    window.sounds.playWordClashAquariumSafe(3);
  } else if (window.sounds && typeof window.sounds.playGreenChime === 'function') {
    window.sounds.playGreenChime();
  }
}

// Intercepts `!ikan <custom|kontes|show_strain|host_absurd>` inside wcAqHandleCustomColorCommand
function wcAqTryHandleShowBettaCommand(rawArgs, userId, displayName, targetPlayer, userData) {
  var cleanedCmd = String(rawArgs || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  var key = String(userId || '').toLowerCase();
  var nowMs = Date.now();
  var fxX = targetPlayer ? targetPlayer.x : (WC_AQ_TANK.x + WC_AQ_TANK.w * 0.5);
  var fxY = targetPlayer ? targetPlayer.y : (WC_AQ_WATER_TOP + 42);
  var isHost = wcAqIsHostUser(key, userData);
  var safeDisp = (typeof sanitizeDisplayNickname === 'function')
    ? sanitizeDisplayNickname(displayName, key, { maxLen: 9, maxEmojis: 1 })
    : String(displayName || 'Pemain').slice(0, 9);

  // Instant cooldown-free return to Permanent VIP Default Betta in original colors (`!ikan vip`)
  if (/^vip$/.test(cleanedCmd)) {
    if (typeof wcAqGetVipBettaSpec === 'function') {
      var myVipSpec = wcAqGetVipBettaSpec(key);
      if (myVipSpec) {
        delete wcAqUserShowBetta[key];
        wcAqClearShowColorTint(key);
        if (typeof wcAqSetVipTempBypass === 'function') wcAqSetVipTempBypass(key, false);
        var vipRetTag = targetPlayer ? ('VIP: ' + myVipSpec.shortLabel + '!') : (safeDisp + ' · ' + myVipSpec.shortLabel);
        wcAqApplyShowEffects(myVipSpec, targetPlayer, vipRetTag, fxX, fxY);
        return true;
      }
    }
    var lastVipHint = wcAqShowLockedTagCd[key + '_vip'] || 0;
    if (nowMs - lastVipHint >= 5000 && typeof wcAqSpawnFloatTag === 'function') {
      wcAqShowLockedTagCd[key + '_vip'] = nowMs;
      wcAqSpawnFloatTag(fxX, targetPlayer ? (fxY - (targetPlayer.r || 15) - 12) : fxY, 'Khusus Member VIP terdaftar!', '#0f172a', '#fde047');
    }
    return true;
  }

  // Instant cooldown-free switch back to regular saved custom Betta (without erasing custom colors or session Gacha/VIP slot!)
  if (/^(custom|kustom|asli|balik|lepas|off)$/.test(cleanedCmd)) {
    var activeSpec = wcAqGetUserShowSpec(key, userData);
    var customPal = (typeof wcAqGetUserCustomPalette === 'function') ? wcAqGetUserCustomPalette(key) : null;
    if (activeSpec) {
      wcAqClearUserShowBetta(key, userData);
      wcAqClearShowColorTint(key);
      if (typeof wcAqHasActiveVipMember === 'function' && wcAqHasActiveVipMember(key) && typeof wcAqSetVipTempBypass === 'function') {
        wcAqSetVipTempBypass(key, true);
      }
      if (customPal) {
        var cBg = customPal.finBase || '#0f172a';
        var cFg = '#ffffff';
        if (typeof wcAqHexToRgb === 'function') {
          var cRgb = wcAqHexToRgb(cBg);
          if ((cRgb.r * 0.299 + cRgb.g * 0.587 + cRgb.b * 0.114) > 165) cFg = '#0f172a';
        }
        if (targetPlayer) {
          targetPlayer.popScale = 1.22;
          if (typeof wcAqSpawnSplash === 'function') wcAqSpawnSplash(fxX, fxY, customPal.finMid || '#38bdf8', 12, false);
          if (typeof wcAqSpawnFloatTag === 'function') {
            wcAqSpawnFloatTag(fxX, fxY - (targetPlayer.r || 15) - 10, 'KEMBALI KE CUSTOM!', cBg, cFg);
          }
        } else if (typeof wcAqSpawnFloatTag === 'function') {
          wcAqSpawnFloatTag(fxX, fxY, safeDisp + ' · CUSTOM', cBg, cFg);
        }
      } else {
        if (targetPlayer) {
          targetPlayer.popScale = 1.20;
          if (typeof wcAqSpawnSplash === 'function') wcAqSpawnSplash(fxX, fxY, '#bae6fd', 10, false);
          if (typeof wcAqSpawnFloatTag === 'function') {
            wcAqSpawnFloatTag(fxX, fxY - (targetPlayer.r || 15) - 10, 'KEMBALI KE DEFAULT!', '#0284c7', '#ffffff');
          }
        } else if (typeof wcAqSpawnFloatTag === 'function') {
          wcAqSpawnFloatTag(fxX, fxY, safeDisp + ' · DEFAULT', '#0284c7', '#ffffff');
        }
      }
      if (window.sounds && typeof window.sounds.playKey === 'function') window.sounds.playKey();
      return true;
    }
    var lastCustomHint = wcAqShowLockedTagCd[key + '_custom'] || 0;
    if (nowMs - lastCustomHint >= 5000 && typeof wcAqSpawnFloatTag === 'function') {
      wcAqShowLockedTagCd[key + '_custom'] = nowMs;
      wcAqSpawnFloatTag(
        fxX,
        targetPlayer ? (fxY - (targetPlayer.r || 15) - 12) : fxY,
        customPal ? 'Sudah pakai cupang custom!' : 'Belum ada cupang custom!',
        '#0f172a',
        '#bae6fd'
      );
    }
    return true;
  }

  // Instant cooldown-free re-equip (or restore original colors) of the viewer's last session Contest/Gacha Betta
  if (/^(kontes|gacha|show)$/.test(cleanedCmd)) {
    var lastId = wcAqUserLastShowBetta[key];
    var lastSpec = wcAqLookupAnyShowSpec(lastId);
    var isPermVip = (typeof wcAqHasActiveVipMember === 'function') && wcAqHasActiveVipMember(key);
    var hasActiveQuota = isHost || isPermVip || wcAqShowMode === 'free' || wcAqShowMatchesPerCoin === 0 || wcAqGetUserShowMatchesLeft(key) > 0;
    if (lastSpec && (!lastSpec.hostOnly || isHost) && hasActiveQuota) {
      wcAqUserShowBetta[key] = lastSpec.id;
      wcAqClearShowColorTint(key);
      if (lastSpec.hostOnly && isHost) {
        wcAqSetHostBettaPref(lastSpec.id);
        if (typeof syncWordClashSettingsUI === 'function') syncWordClashSettingsUI();
      }
      var reTag = targetPlayer ? (lastSpec.shortLabel + '!') : (safeDisp + ': ' + lastSpec.shortLabel);
      wcAqApplyShowEffects(lastSpec, targetPlayer, reTag, fxX, fxY);
      return true;
    }
    if (wcAqCanViewerPickShowBetta(key, userData)) {
      var freeRoll = wcAqPickRandomShowSpec(null);
      wcAqUserShowBetta[key] = freeRoll.id;
      wcAqUserLastShowBetta[key] = freeRoll.id;
      wcAqClearShowColorTint(key);
      if (isHost) {
        wcAqClearHostBettaPref();
        if (typeof syncWordClashSettingsUI === 'function') syncWordClashSettingsUI();
      }
      var frTag = targetPlayer ? (freeRoll.shortLabel + '!') : (safeDisp + ': ' + freeRoll.shortLabel);
      wcAqApplyShowEffects(freeRoll, targetPlayer, frTag, fxX, fxY);
      return true;
    }
    var lastKontesLock = wcAqShowLockedTagCd[key] || 0;
    if (nowMs - lastKontesLock >= 5000 && typeof wcAqSpawnFloatTag === 'function') {
      wcAqShowLockedTagCd[key] = nowMs;
      var kHint = (wcAqShowMode === 'vip_only')
        ? ('Gift ' + wcAqVipCoinThreshold + 'c untuk buka Cupang Kontes!')
        : 'Gift 1c untuk Gacha Cupang Kontes!';
      wcAqSpawnFloatTag(fxX, targetPlayer ? (fxY - (targetPlayer.r || 15) - 12) : fxY, kHint, '#0f172a', '#fde047');
    }
    return true;
  }

  var spec = wcAqResolveShowSpecimenFromArgs(rawArgs);
  if (!spec) return false;

  if (spec.hostOnly) {
    if (!isHost) {
      var lastHostLock = wcAqShowLockedTagCd[key] || 0;
      if (nowMs - lastHostLock >= 5000) {
        wcAqShowLockedTagCd[key] = nowMs;
        if (typeof wcAqSpawnFloatTag === 'function') {
          wcAqSpawnFloatTag(
            fxX,
            targetPlayer ? (fxY - (targetPlayer.r || 15) - 12) : fxY,
            'Khusus Host: ' + spec.shortLabel,
            '#0f172a',
            '#fde047'
          );
        }
      }
      return true;
    }
    wcAqUserShowBetta[key] = spec.id;
    wcAqUserLastShowBetta[key] = spec.id;
    wcAqSetHostBettaPref(spec.id);
    if (typeof syncWordClashSettingsUI === 'function') syncWordClashSettingsUI();
    var hostTag = targetPlayer ? ('HOST: ' + spec.shortLabel + '!') : ('HOST · ' + spec.shortLabel);
    wcAqApplyShowEffects(spec, targetPlayer, hostTag, fxX, fxY);
    return true;
  }

  var isPermVipPick = (typeof wcAqHasActiveVipMember === 'function') && wcAqHasActiveVipMember(key);
  var hasPickQuota = isHost || isPermVipPick || wcAqShowMode === 'free' || wcAqShowMatchesPerCoin === 0 || wcAqGetUserShowMatchesLeft(key) > 0;
  var alreadyUnlockedThisRoll = (wcAqUserLastShowBetta[key] === spec.id) && hasPickQuota;
  if (!alreadyUnlockedThisRoll && !wcAqCanViewerPickShowBetta(key, userData)) {
    var lastLock = wcAqShowLockedTagCd[key] || 0;
    if (nowMs - lastLock >= 5000) {
      wcAqShowLockedTagCd[key] = nowMs;
      var hintTxt = (wcAqShowMode === 'gacha_vip')
        ? ('1c Gacha / ' + wcAqVipCoinThreshold + 'c VIP pilih ' + spec.shortLabel)
        : ('Gift ' + wcAqVipCoinThreshold + 'c untuk buka ' + spec.shortLabel);
      if (typeof wcAqSpawnFloatTag === 'function') {
        wcAqSpawnFloatTag(fxX, targetPlayer ? (fxY - (targetPlayer.r || 15) - 12) : fxY, hintTxt, '#0f172a', '#fde047');
      }
    }
    return true;
  }

  wcAqUserShowBetta[key] = spec.id;
  wcAqUserLastShowBetta[key] = spec.id;
  wcAqClearShowColorTint(key);
  if (isHost) {
    wcAqClearHostBettaPref();
    if (typeof syncWordClashSettingsUI === 'function') syncWordClashSettingsUI();
  }
  var tagText = targetPlayer ? (spec.shortLabel + '!') : (safeDisp + ': ' + spec.shortLabel);
  wcAqApplyShowEffects(spec, targetPlayer, tagText, fxX, fxY);
  return true;
}

// Handles incoming TikTok Live Gift for Aquarium 1c Gacha & VIP Unlock!
function wcAqHandleGiftEvent(data, coins) {
  if (typeof currentGameMode === 'undefined' || currentGameMode !== 'wordclash') return false;
  if (typeof wcIsAquariumTheme !== 'function' || !wcIsAquariumTheme()) return false;
  var giftCoins = Math.max(0, Number(coins) || 0);
  if (giftCoins <= 0 || !data) return false;

  var key = String(data.uniqueId || data.userId || data.nickname || 'viewer').replace(/^@+/, '').trim().toLowerCase();
  var displayName = String(data.nickname || data.uniqueId || 'Penonton').replace(/^@+/, '').trim() || 'Penonton';
  var prevCoins = wcAqSessionGiftCoins[key] || 0;
  var totalCoins = prevCoins + giftCoins;
  wcAqSessionGiftCoins[key] = totalCoins;

  var wasVip = prevCoins >= wcAqVipCoinThreshold;
  var isVip = totalCoins >= wcAqVipCoinThreshold;

  var targetPlayer = (typeof wcPlayers !== 'undefined' && Array.isArray(wcPlayers))
    ? wcPlayers.find(function(p) { return p && p.alive && String(p.id || '').replace(/^@+/, '').trim().toLowerCase() === key; })
    : null;
  var fxX = targetPlayer ? targetPlayer.x : (WC_AQ_TANK.x + WC_AQ_TANK.w * 0.5);
  var fxY = targetPlayer ? targetPlayer.y : (WC_AQ_WATER_TOP + 46);
  var safeDisp = (typeof sanitizeDisplayNickname === 'function')
    ? sanitizeDisplayNickname(displayName, key, { maxLen: 10, maxEmojis: 1 })
    : displayName.slice(0, 10);

  // Permanent VIP Shield: NEVER overwrite an active Permanent VIP Member's 3D fish with a random Gift Gacha!
  if (typeof wcAqHasActiveVipMember === 'function' && wcAqHasActiveVipMember(key)) {
    var permVipSpec = (typeof wcAqGetVipBettaSpec === 'function') ? wcAqGetVipBettaSpec(key) : null;
    if (permVipSpec && targetPlayer) {
      wcAqApplyShowEffects(permVipSpec, targetPlayer, 'VIP SUPPORT +' + giftCoins + 'c!', fxX, fxY);
    }
    return true;
  }

  var prevMatches = wcAqGetUserShowMatchesLeft(key);
  var grantMatches = wcAqCalcGiftMatchGrant(giftCoins, totalCoins);
  var newMatches = (prevMatches === Infinity || grantMatches === Infinity)
    ? Infinity
    : (prevMatches + grantMatches);
  var durBadge = (newMatches === Infinity)
    ? '1 SESI'
    : (prevMatches > 0 ? ('+' + grantMatches + 'M -> ' + newMatches + 'M') : (newMatches + ' MATCH'));

  if (wcAqShowMode === 'vip_only') {
    if (!isVip) return false;
    wcAqShowMatchesLeft[key] = newMatches;
    if (!wcAqUserShowBetta[key]) {
      var vipSpec = wcAqPickRandomShowSpec(null);
      wcAqUserShowBetta[key] = vipSpec.id;
      wcAqUserLastShowBetta[key] = vipSpec.id;
      wcAqClearShowColorTint(key);
      var vipTag = targetPlayer
        ? (vipSpec.shortLabel + ' (' + durBadge + ')')
        : (safeDisp + ': ' + vipSpec.shortLabel + ' (' + durBadge + ')');
      wcAqApplyShowEffects(vipSpec, targetPlayer, vipTag, fxX, fxY);
      return true;
    }
    var curVipSpec = wcAqLookupAnyShowSpec(wcAqUserShowBetta[key]);
    if (curVipSpec) {
      wcAqApplyShowEffects(curVipSpec, targetPlayer, (targetPlayer ? '' : (safeDisp + ' ')) + curVipSpec.shortLabel + ' (' + durBadge + ')', fxX, fxY);
    }
    return true;
  }

  // 'gacha_vip' (default) or 'free': any gift >= 1 coin rolls a fresh random show-grade Betta in its original colors + stacks match duration!
  var rolled = wcAqPickRandomShowSpec(wcAqUserShowBetta[key] || wcAqUserLastShowBetta[key]);
  wcAqUserShowBetta[key] = rolled.id;
  wcAqUserLastShowBetta[key] = rolled.id;
  wcAqShowMatchesLeft[key] = newMatches;
  wcAqClearShowColorTint(key);
  var tagTxt;
  if (newMatches === Infinity && prevMatches !== Infinity && wcAqShowMatchesPerCoin > 0) {
    tagTxt = targetPlayer
      ? ('UNLIMITED! ' + rolled.shortLabel + ' (1 SESI)')
      : (safeDisp + ': ' + rolled.shortLabel + ' (1 SESI)');
  } else if (!wasVip && isVip && wcAqShowMode === 'gacha_vip') {
    tagTxt = targetPlayer
      ? ('PILIH BEBAS! ' + rolled.shortLabel + ' (' + durBadge + ')')
      : (safeDisp + ': ' + rolled.shortLabel + ' (' + durBadge + ')');
  } else {
    tagTxt = targetPlayer
      ? ('GACHA! ' + rolled.shortLabel + ' (' + durBadge + ')')
      : (safeDisp + ': ' + rolled.shortLabel + ' (' + durBadge + ')');
  }
  wcAqApplyShowEffects(rolled, targetPlayer, tagTxt, fxX, fxY);
  return true;
}

// Handles incoming TikTok Live Like/Tap-Tap per user for Aquarium Contest Betta Gacha (applies in multiples, capped at wcAqLikeGachaMaxMatches).
function wcAqHandleLikeEvent(data, addedLikes) {
  if (typeof currentGameMode === 'undefined' || currentGameMode !== 'wordclash') return false;
  if (typeof wcIsAquariumTheme !== 'function' || !wcIsAquariumTheme()) return false;
  var threshold = Math.max(0, Math.floor(Number(wcAqLikeGachaThreshold) || 0));
  if (threshold <= 0) return false;
  if (wcAqShowMode === 'free') return false;

  var inc = Math.max(0, Math.floor(Number(addedLikes) || 0));
  if (inc <= 0 || !data) return false;

  var rawId = data.uniqueId || data.userId || data.nickname || '';
  var key = String(rawId).replace(/^@+/, '').trim().toLowerCase();
  if (!key) return false;

  wcAqUserLikeTotal[key] = (wcAqUserLikeTotal[key] || 0) + inc;
  var acc = (wcAqUserLikeProgress[key] || 0) + inc;
  var triggers = Math.floor(acc / threshold);
  if (triggers <= 0) {
    wcAqUserLikeProgress[key] = acc;
    return false;
  }
  wcAqUserLikeProgress[key] = acc % threshold;

  var displayName = String(data.nickname || data.uniqueId || 'Penonton').replace(/^@+/, '').trim() || 'Penonton';
  var targetPlayer = (typeof wcPlayers !== 'undefined' && Array.isArray(wcPlayers))
    ? wcPlayers.find(function(p) { return p && p.alive && String(p.id || '').replace(/^@+/, '').trim().toLowerCase() === key; })
    : null;
  var fxX = targetPlayer ? targetPlayer.x : (WC_AQ_TANK.x + WC_AQ_TANK.w * 0.5);
  var fxY = targetPlayer ? targetPlayer.y : (WC_AQ_WATER_TOP + 46);
  var safeDisp = (typeof sanitizeDisplayNickname === 'function')
    ? sanitizeDisplayNickname(displayName, key, { maxLen: 10, maxEmojis: 1 })
    : displayName.slice(0, 10);

  // Permanent VIP Shield: never overwrite an active Permanent VIP Member's 3D fish
  if (typeof wcAqHasActiveVipMember === 'function' && wcAqHasActiveVipMember(key)) {
    var permVipSpec = (typeof wcAqGetVipBettaSpec === 'function') ? wcAqGetVipBettaSpec(key) : null;
    if (permVipSpec && targetPlayer) {
      wcAqApplyShowEffects(permVipSpec, targetPlayer, 'VIP TAP +' + (triggers * threshold) + '!', fxX, fxY);
    }
    return true;
  }

  // Host Shield: never overwrite custom Host fish
  if (wcAqIsHostUser(key, data)) return false;

  var cap = Math.max(1, Math.floor(Number(wcAqLikeGachaMaxMatches) || 3));
  var prevMatches = wcAqGetUserShowMatchesLeft(key);
  var isActiveGifter = ((wcAqSessionGiftCoins[key] || 0) > 0) && (prevMatches === Infinity || prevMatches >= cap);

  // Protect active Giftees with higher/unlimited duration: do not downgrade or overwrite their gifted fish
  if (isActiveGifter) {
    var curSpec = wcAqLookupAnyShowSpec(wcAqUserShowBetta[key]);
    if (curSpec && targetPlayer) {
      wcAqApplyShowEffects(curSpec, targetPlayer, 'TAP +' + (triggers * threshold) + ' LIKE!', fxX, fxY);
    }
    return true;
  }

  // Roll a fresh random Contest Betta from the 16 strains; stack +1 match per multiple up to cap
  var hadShow = !!wcAqUserShowBetta[key] && prevMatches > 0;
  var rolled = wcAqPickRandomShowSpec(wcAqUserShowBetta[key] || wcAqUserLastShowBetta[key]);
  wcAqUserShowBetta[key] = rolled.id;
  wcAqUserLastShowBetta[key] = rolled.id;
  wcAqClearShowColorTint(key);

  var newMatches = (prevMatches === Infinity)
    ? Infinity
    : Math.min(cap, Math.max(prevMatches, 0) + triggers);
  wcAqShowMatchesLeft[key] = newMatches;

  var durBadge = (newMatches === Infinity)
    ? '1 SESI'
    : (newMatches >= cap && prevMatches >= cap
      ? ('MAX ' + cap + 'M')
      : (prevMatches > 0 && newMatches > prevMatches
        ? ('+' + (newMatches - prevMatches) + 'M -> ' + newMatches + 'M')
        : (newMatches + ' MATCH')));
  var prefix = hadShow ? 'TAP REROLL! ' : 'TAP GACHA! ';
  var tagTxt = targetPlayer
    ? (prefix + rolled.shortLabel + ' (' + durBadge + ')')
    : (safeDisp + ': ' + rolled.shortLabel + ' (' + durBadge + ')');
  wcAqApplyShowEffects(rolled, targetPlayer, tagTxt, fxX, fxY);
  return true;
}

// ─── ANATOMICALLY REALISTIC BETTA BODY + OFFSCREEN SPRITE CACHE (60FPS ZERO-LAG!) ───

function _wcAqTraceShowBody(ctx, s, isAlien) {
  var depth = isAlien ? 0.86 : 1.0;
  ctx.beginPath();
  ctx.moveTo(1.24 * s, -0.14 * s);
  ctx.bezierCurveTo(0.92 * s, -0.34 * s * depth, 0.38 * s, -0.49 * s * depth, -0.18 * s, -0.43 * s * depth);
  ctx.bezierCurveTo(-0.58 * s, -0.38 * s * depth, -0.86 * s, -0.29 * s * depth, -1.06 * s, -0.25 * s * depth);
  ctx.quadraticCurveTo(-1.14 * s, 0, -1.06 * s, 0.25 * s * depth);
  ctx.bezierCurveTo(-0.84 * s, 0.29 * s * depth, -0.52 * s, 0.42 * s * depth, -0.02 * s, 0.46 * s * depth);
  ctx.bezierCurveTo(0.54 * s, 0.49 * s * depth, 0.98 * s, 0.34 * s * depth, 1.20 * s, -0.02 * s);
  ctx.quadraticCurveTo(1.25 * s, -0.07 * s, 1.24 * s, -0.14 * s);
  ctx.closePath();
}

function _wcAqPaintShowBodyInto(ctx, spec, s) {
  var id = spec.id;
  var isAlien = spec.finStyle === 'alien';
  var rand = wcAqShowRand(spec.seed || 3.17);

  ctx.save();
  _wcAqTraceShowBody(ctx, s, isAlien);

  var bg = ctx.createLinearGradient(0, -0.52 * s, 0, 0.52 * s);
  if (id === 'multicolor_koi') {
    bg.addColorStop(0, '#fff7ed'); bg.addColorStop(0.32, '#fdba74');
    bg.addColorStop(0.68, '#ea580c'); bg.addColorStop(1, '#991b1b');
  } else if (id === 'avatar_gordon') {
    bg.addColorStop(0, '#1e293b'); bg.addColorStop(0.45, '#0a101d'); bg.addColorStop(1, '#020617');
  } else if (id === 'copper_alien') {
    bg.addColorStop(0, '#6ee7b7'); bg.addColorStop(0.38, '#059669');
    bg.addColorStop(0.74, '#92400e'); bg.addColorStop(1, '#064e3b');
  } else if (id === 'black_orchid') {
    bg.addColorStop(0, '#312e81'); bg.addColorStop(0.35, '#0f172a'); bg.addColorStop(1, '#020617');
  } else if (id === 'dumbo_salamander') {
    bg.addColorStop(0, '#fae8ff'); bg.addColorStop(0.42, '#a855f7'); bg.addColorStop(1, '#4c1d95');
  } else if (id === 'nemo_candy') {
    bg.addColorStop(0, '#fef08a'); bg.addColorStop(0.36, '#fb923c');
    bg.addColorStop(0.74, '#dc2626'); bg.addColorStop(1, '#991b1b');
  } else if (id === 'black_samurai') {
    bg.addColorStop(0, '#334155'); bg.addColorStop(0.38, '#0f172a'); bg.addColorStop(1, '#020617');
  } else if (id === 'blue_rim') {
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.58, '#f8fafc'); bg.addColorStop(1, '#dbeafe');
  } else if (id === 'sakura_blossom') {
    bg.addColorStop(0, '#fff5f7'); bg.addColorStop(0.45, '#fbcfe8'); bg.addColorStop(1, '#db2777');
  } else if (id === 'rose_gold') {
    bg.addColorStop(0, '#fff7ed'); bg.addColorStop(0.42, '#f4b6a6'); bg.addColorStop(1, '#9f4a4f');
  } else if (id === 'cotton_candy') {
    bg.addColorStop(0, '#fff1f2'); bg.addColorStop(0.48, '#f9a8d4'); bg.addColorStop(1, '#60a5fa');
  } else if (id === 'pearl_opal') {
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.55, '#f1f5f9'); bg.addColorStop(1, '#cbd5e1');
  } else if (id === 'peach_coral') {
    bg.addColorStop(0, '#fff7ed'); bg.addColorStop(0.44, '#fdba74'); bg.addColorStop(1, '#e15b48');
  } else if (id === 'mint_tiffany') {
    bg.addColorStop(0, '#f0fdfa'); bg.addColorStop(0.46, '#5eead4'); bg.addColorStop(1, '#0f766e');
  } else if (id === 'lilac_velvet') {
    bg.addColorStop(0, '#faf5ff'); bg.addColorStop(0.46, '#d8b4fe'); bg.addColorStop(1, '#7e22ce');
  } else {
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.55, '#f1f5f9'); bg.addColorStop(1, '#cbd5e1');
  }
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.save();
  ctx.clip();

  if (id === 'multicolor_koi') {
    var zones = [
      { x: 0.72, y: -0.04, rx: 0.44, ry: 0.34, col: 'rgba(255,250,245,0.92)' },
      { x: 0.14, y: -0.14, rx: 0.48, ry: 0.34, col: 'rgba(255,248,242,0.90)' },
      { x: -0.34, y: 0.04, rx: 0.40, ry: 0.32, col: 'rgba(255,244,238,0.88)' },
      { x: 0.44, y: 0.18,  rx: 0.36, ry: 0.28, col: 'rgba(220,38,38,0.86)' },
      { x: -0.06, y: 0.22, rx: 0.44, ry: 0.26, col: 'rgba(234,88,12,0.88)' },
      { x: -0.78, y: 0.02, rx: 0.38, ry: 0.30, col: 'rgba(185,28,28,0.92)' },
      { x: -0.56, y: -0.22, rx: 0.24, ry: 0.18, col: 'rgba(15,23,42,0.84)' },
      { x: 0.64, y: 0.12,  rx: 0.15, ry: 0.13, col: 'rgba(15,23,42,0.82)' }
    ];
    for (var zi = 0; zi < zones.length; zi++) {
      var z = zones[zi];
      ctx.beginPath();
      ctx.ellipse(z.x * s, z.y * s, z.rx * s, z.ry * s, 0.2, 0, Math.PI * 2);
      ctx.fillStyle = z.col;
      ctx.fill();
    }
  } else if (id === 'nemo_candy') {
    var nZones = [
      { x: 0.44, y: -0.08, rx: 0.36, ry: 0.26, col: 'rgba(220,38,38,0.88)' },
      { x: -0.18, y: 0.12, rx: 0.38, ry: 0.28, col: 'rgba(250,204,21,0.88)' },
      { x: -0.68, y: -0.08, rx: 0.32, ry: 0.25, col: 'rgba(220,38,38,0.88)' },
      { x: 0.08, y: -0.22, rx: 0.26, ry: 0.18, col: 'rgba(56,189,248,0.68)' }
    ];
    for (var ni = 0; ni < nZones.length; ni++) {
      var nz = nZones[ni];
      ctx.beginPath();
      ctx.ellipse(nz.x * s, nz.y * s, nz.rx * s, nz.ry * s, 0.15, 0, Math.PI * 2);
      ctx.fillStyle = nz.col;
      ctx.fill();
    }
  } else if (id === 'tancho_butterfly') {
    ctx.beginPath();
    ctx.ellipse(0.68 * s, -0.16 * s, 0.34 * s, 0.23 * s, -0.16, 0, Math.PI * 2);
    ctx.fillStyle = '#dc2626'; ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-0.56 * s, 0, 0.50 * s, 0.28 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245,158,11,0.34)'; ctx.fill();
  } else if (id === 'blue_rim') {
    // Crisp cobalt-blue tail-base rim accent on snow-white satin body
    ctx.beginPath();
    ctx.ellipse(-0.82 * s, 0, 0.34 * s, 0.34 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(37,99,235,0.28)'; ctx.fill();
  } else if (id === 'cotton_candy') {
    // Soft pastel sky-blue & blush-pink watercolor clouds on body
    ctx.beginPath();
    ctx.ellipse(-0.44 * s, -0.06 * s, 0.56 * s, 0.32 * s, 0.12, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(125,211,252,0.52)'; ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0.38 * s, 0.08 * s, 0.44 * s, 0.28 * s, -0.14, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(249,168,212,0.58)'; ctx.fill();
  } else if (id === 'pearl_opal') {
    // Soft opalescent mint-lavender mother-of-pearl blush
    ctx.beginPath();
    ctx.ellipse(-0.22 * s, -0.10 * s, 0.58 * s, 0.26 * s, -0.08, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(186,230,253,0.42)'; ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0.24 * s, 0.12 * s, 0.44 * s, 0.22 * s, 0.10, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245,208,254,0.40)'; ctx.fill();
  } else if (id === 'sakura_blossom' || id === 'peach_coral') {
    // Soft rosy cheek & petal blush gradient along dorsal ridge
    ctx.beginPath();
    ctx.ellipse(0.32 * s, -0.10 * s, 0.46 * s, 0.24 * s, -0.10, 0, Math.PI * 2);
    ctx.fillStyle = id === 'sakura_blossom' ? 'rgba(255,255,255,0.48)' : 'rgba(255,247,237,0.46)';
    ctx.fill();
  }

  // Imbricated overlapping fish scales (baked once into offscreen sprite!)
  var stepX = 0.16 * s;
  var stepY = 0.13 * s;
  var sRad = 0.095 * s;
  for (var row = -4; row <= 4; row++) {
    for (var col = -7; col <= 3; col++) {
      var sx = col * stepX + (row % 2 !== 0 ? stepX * 0.5 : 0);
      var sy = row * stepY;
      var rv = rand();
      ctx.beginPath();
      ctx.arc(sx, sy, sRad, -Math.PI * 0.48, Math.PI * 0.48);

      if (id === 'multicolor_koi') {
        if (rv < 0.20) { ctx.fillStyle = 'rgba(56,189,248,0.82)'; ctx.fill(); }
        else if (rv < 0.38) { ctx.fillStyle = 'rgba(255,255,255,0.78)'; ctx.fill(); }
        else if (rv < 0.54) { ctx.fillStyle = 'rgba(249,115,22,0.72)'; ctx.fill(); }
        else if (rv < 0.66) { ctx.fillStyle = 'rgba(185,28,28,0.75)'; ctx.fill(); }
        else if (rv < 0.73) { ctx.fillStyle = 'rgba(15,23,42,0.72)'; ctx.fill(); }
        ctx.strokeStyle = 'rgba(124,45,18,0.24)'; ctx.lineWidth = Math.max(0.6, s * 0.015); ctx.stroke();
      } else if (id === 'avatar_gordon') {
        if (rv < 0.46) {
          ctx.fillStyle = rv < 0.28 ? 'rgba(56,189,248,0.86)' : (rv < 0.40 ? 'rgba(45,212,191,0.82)' : 'rgba(253,224,71,0.76)');
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(56,189,248,0.18)'; ctx.lineWidth = Math.max(0.55, s * 0.014); ctx.stroke();
      } else if (id === 'copper_alien') {
        ctx.fillStyle = ((row + col) % 3 === 0) ? 'rgba(245,158,11,0.34)' : 'rgba(52,211,153,0.44)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(2,6,23,0.68)'; ctx.lineWidth = Math.max(0.75, s * 0.020); ctx.stroke();
      } else if (id === 'black_samurai') {
        if (row <= 1 && col >= -5) {
          ctx.fillStyle = row <= -1 ? 'rgba(248,250,252,0.92)' : 'rgba(203,213,225,0.80)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(15,23,42,0.72)'; ctx.lineWidth = Math.max(0.75, s * 0.020); ctx.stroke();
        }
      } else if (id === 'rose_gold') {
        ctx.fillStyle = ((row + col) % 2 === 0) ? 'rgba(254,243,199,0.46)' : 'rgba(251,113,133,0.26)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(159,74,79,0.30)'; ctx.lineWidth = Math.max(0.55, s * 0.015); ctx.stroke();
      } else if (id === 'pearl_opal') {
        if (rv < 0.45) {
          ctx.fillStyle = rv < 0.24 ? 'rgba(224,242,254,0.52)' : 'rgba(250,232,255,0.48)';
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(148,163,184,0.26)'; ctx.lineWidth = Math.max(0.52, s * 0.014); ctx.stroke();
      } else if (id === 'mint_tiffany' || id === 'lilac_velvet' || id === 'sakura_blossom') {
        if (rv < 0.34) {
          ctx.fillStyle = 'rgba(255,255,255,0.34)';
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = Math.max(0.52, s * 0.014); ctx.stroke();
      } else {
        ctx.strokeStyle = (id === 'tancho_butterfly' || id === 'blue_rim')
          ? 'rgba(148,163,184,0.28)' : 'rgba(255,255,255,0.18)';
        ctx.lineWidth = Math.max(0.55, s * 0.015); ctx.stroke();
      }
    }
  }

  // Smooth wild Alien face mask gradient (zero circular bubble artifact!)
  if (id === 'copper_alien') {
    var maskGrad = ctx.createLinearGradient(0.36 * s, 0, 1.24 * s, 0);
    maskGrad.addColorStop(0, 'rgba(2,6,23,0)');
    maskGrad.addColorStop(0.55, 'rgba(2,6,23,0.34)');
    maskGrad.addColorStop(1, 'rgba(2,6,23,0.62)');
    ctx.fillStyle = maskGrad;
    ctx.fillRect(0.34 * s, -0.55 * s, 1.0 * s, 1.10 * s);
  }

  // Studio 3D dorsal sheen + belly depth
  var hi = ctx.createLinearGradient(0, -0.50 * s, 0, 0.06 * s);
  hi.addColorStop(0, 'rgba(255,255,255,0.44)');
  hi.addColorStop(0.55, 'rgba(255,255,255,0.08)');
  hi.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hi; ctx.fillRect(-1.3 * s, -0.6 * s, 2.7 * s, 0.7 * s);

  var sh = ctx.createLinearGradient(0, 0.14 * s, 0, 0.52 * s);
  sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(2,6,18,0.38)');
  ctx.fillStyle = sh; ctx.fillRect(-1.3 * s, 0.1 * s, 2.7 * s, 0.5 * s);
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = Math.max(0.85, s * 0.022);
  ctx.stroke();

  // Operculum curve
  ctx.beginPath();
  ctx.arc(0.58 * s, 0.06 * s, 0.30 * s, Math.PI * 0.65, Math.PI * 1.32);
  ctx.strokeStyle = 'rgba(15,23,42,0.52)';
  ctx.lineWidth = Math.max(1.1, s * 0.032);
  ctx.stroke();

  // Glossy expressive Betta eye
  var ex = 0.88 * s, ey = -0.08 * s, er = 0.148 * s;
  ctx.beginPath(); ctx.arc(ex, ey, er * 1.12, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15,23,42,0.45)'; ctx.fill();
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2);
  ctx.fillStyle = '#070b12'; ctx.fill();
  ctx.lineWidth = Math.max(1.0, s * 0.030);
  ctx.strokeStyle = id === 'copper_alien' ? '#34d399'
    : ((id === 'avatar_gordon' || id === 'black_orchid') ? '#38bdf8' : 'rgba(253,224,71,0.85)');
  ctx.stroke();
  ctx.beginPath(); ctx.arc(ex - er * 0.32, ey - er * 0.30, er * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.beginPath(); ctx.arc(ex + er * 0.28, ey + er * 0.26, er * 0.15, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.68)'; ctx.fill();
  ctx.restore();
}

function wcAqGetShowBodyCache(spec) {
  if (!spec || !spec.id) return null;
  if (_wcAqShowBodyCache[spec.id]) return _wcAqShowBodyCache[spec.id];
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
  var cv = document.createElement('canvas');
  var s = 44;
  var cw = 132, ch = 84;
  cv.width = cw;
  cv.height = ch;
  var bctx = cv.getContext('2d');
  if (!bctx) return null;
  bctx.save();
  bctx.translate(cw * 0.48, ch * 0.50);
  _wcAqPaintShowBodyInto(bctx, spec, s);
  bctx.restore();
  var entry = { canvas: cv, s: s, ox: cw * 0.48, oy: ch * 0.50, cw: cw, ch: ch };
  _wcAqShowBodyCache[spec.id] = entry;
  return entry;
}

// ─── 9 HOST-EXCLUSIVE 3D ABSURD BETTA RENDERERS (VOLUMETRIC 3D LIGHTING) ───

function _wcAq3DRoundRect(ctx, x, y, w, h, r) {
  var rad = Math.min(r || 0, Math.abs(w) * 0.5, Math.abs(h) * 0.5);
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, rad);
  } else {
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }
}

function _wcAq3DTraceBody(ctx, s, wag, plump) {
  var p = plump || 1.0;
  var tailY = wag * 0.11 * s;
  ctx.beginPath();
  ctx.moveTo(1.24 * s, -0.13 * s);
  ctx.bezierCurveTo(0.92 * s, -0.35 * s * p, 0.38 * s, -0.50 * s * p, -0.18 * s, -0.44 * s * p);
  ctx.bezierCurveTo(-0.58 * s, -0.38 * s * p + tailY * 0.48, -0.86 * s, -0.29 * s * p + tailY * 0.85, -1.06 * s, -0.25 * s + tailY);
  ctx.quadraticCurveTo(-1.14 * s, tailY, -1.06 * s, 0.25 * s + tailY);
  ctx.bezierCurveTo(-0.84 * s, 0.29 * s * p + tailY * 0.85, -0.50 * s, 0.43 * s * p, -0.02 * s, 0.47 * s * p);
  ctx.bezierCurveTo(0.55 * s, 0.50 * s * p, 0.98 * s, 0.35 * s * p, 1.20 * s, -0.01 * s);
  ctx.quadraticCurveTo(1.25 * s, -0.07 * s, 1.24 * s, -0.13 * s);
  ctx.closePath();
}

function _wcAq3DCaudalTail(ctx, s, wag, t, palette, opts, lowDetail, noAnim) {
  var o = opts || {};
  var ax = (o.ax !== undefined ? o.ax : -0.96) * s;
  var ay = (o.ay !== undefined ? o.ay : wag * 0.11) * s;
  var reach = s * (o.reach || 1.46);
  var halfSpan = o.halfSpan || 1.44;
  var rayCount = lowDetail ? Math.max(7, Math.floor((o.rays || 14) * 0.6)) : (o.rays || 14);
  var freq = o.freq || 1.15;

  var pts = [];
  for (var i = 0; i <= rayCount; i++) {
    var u = i / rayCount;
    var ang = Math.PI + (u - 0.5) * 2 * halfSpan;
    var edgeBoost = 0.90 + 0.15 * Math.sin(u * Math.PI);
    var wave = noAnim ? 0 : Math.sin(t * freq - u * 5.2) * s * (o.waveAmp || 0.09);
    var foldZ = noAnim ? Math.sin(u * 11.5) : Math.sin(t * freq * 1.15 - u * 11.5);
    var dist = reach * edgeBoost * (0.97 + foldZ * 0.03);
    pts.push({ ang: ang, u: u, foldZ: foldZ, x: ax + Math.cos(ang) * dist, y: ay + Math.sin(ang) * dist + wave });
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ax + 0.09 * s, ay - 0.25 * s);
  ctx.lineTo(pts[0].x, pts[0].y);
  for (var ei = 0; ei < pts.length - 1; ei++) {
    var p0 = pts[ei], p1 = pts[ei + 1];
    var ma = (p0.ang + p1.ang) * 0.5;
    ctx.quadraticCurveTo(
      (p0.x + p1.x) * 0.5 + Math.cos(ma) * s * 0.04,
      (p0.y + p1.y) * 0.5 + Math.sin(ma) * s * 0.04,
      p1.x, p1.y
    );
  }
  ctx.lineTo(ax + 0.09 * s, ay + 0.25 * s);
  ctx.closePath();

  if (typeof palette.fillFn === 'function') {
    palette.fillFn(ctx, ax, ay, reach, halfSpan);
  } else {
    var rg = ctx.createRadialGradient(ax, ay, s * 0.10, ax - reach * 0.18, ay, reach * 1.12);
    rg.addColorStop(0, palette.root);
    rg.addColorStop(0.45, palette.mid);
    rg.addColorStop(0.84, palette.outer);
    rg.addColorStop(1, palette.tip);
    ctx.fillStyle = rg;
    ctx.fill();
  }

  ctx.save();
  ctx.clip();
  for (var pi = 0; pi < pts.length - 1; pi++) {
    var fp0 = pts[pi], fp1 = pts[pi + 1];
    var shade = (fp0.foldZ + fp1.foldZ) * 0.5;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(fp0.x, fp0.y);
    ctx.lineTo(fp1.x, fp1.y);
    ctx.closePath();
    if (shade > 0) {
      ctx.fillStyle = 'rgba(255,255,255,' + (shade * (o.pleatHi || 0.22)).toFixed(3) + ')';
    } else {
      ctx.fillStyle = 'rgba(2,6,20,' + (-shade * (o.pleatLo || 0.28)).toFixed(3) + ')';
    }
    ctx.fill();
  }

  var ao = ctx.createRadialGradient(ax + 0.06 * s, ay, s * 0.05, ax, ay, reach * 0.42);
  ao.addColorStop(0, 'rgba(2,6,18,0.44)');
  ao.addColorStop(1, 'rgba(2,6,18,0)');
  ctx.fillStyle = ao;
  ctx.fillRect(ax - reach * 1.3, ay - reach * 1.3, reach * 2.6, reach * 2.6);

  ctx.strokeStyle = palette.ray || 'rgba(255,255,255,0.34)';
  ctx.lineWidth = Math.max(0.6, s * 0.025);
  ctx.beginPath();
  for (var ri = 1; ri < pts.length; ri++) {
    var rp = pts[ri];
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + rp.x) * 0.5, (ay + rp.y) * 0.5 + rp.foldZ * s * 0.04, rp.x, rp.y);
  }
  ctx.stroke();

  ctx.strokeStyle = palette.rim || 'rgba(255,255,255,0.36)';
  ctx.lineWidth = Math.max(0.8, s * 0.032);
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (var bi = 1; bi < pts.length; bi++) ctx.lineTo(pts[bi].x, pts[bi].y);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function _wcAq3DDorsalAndAnal(ctx, s, wag, t, dorsalPal, analPal, opts, lowDetail, noAnim) {
  var o = opts || {};
  var lift = o.lift || 1.12;
  var ay = wag * 0.11 * s;
  var wA = noAnim ? 0 : Math.sin(t * 1.15 - 1.2) * s * 0.08;
  var wB = noAnim ? 0 : Math.sin(t * 1.15 - 2.7) * s * 0.10;
  var pleatN = lowDetail ? 5 : 8;

  // Dorsal
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.08 * s, -0.36 * s);
  ctx.bezierCurveTo(0.00 * s, -0.84 * s * lift, -0.16 * s, -1.16 * s * lift + wA, -0.56 * s, -1.18 * s * lift + wA);
  ctx.bezierCurveTo(-1.04 * s, -1.20 * s * lift + wB, -1.42 * s, -0.84 * s * lift + wB, -1.34 * s, -0.24 * s + ay);
  ctx.lineTo(-0.94 * s, -0.20 * s + ay);
  ctx.closePath();

  var dg = ctx.createLinearGradient(-0.42 * s, -0.32 * s, -0.92 * s, -1.22 * s * lift);
  dg.addColorStop(0, dorsalPal.root);
  dg.addColorStop(0.50, dorsalPal.mid);
  dg.addColorStop(0.86, dorsalPal.outer);
  dg.addColorStop(1, dorsalPal.tip);
  ctx.fillStyle = dg;
  ctx.fill();

  ctx.save();
  ctx.clip();
  for (var di = 0; di <= pleatN; di++) {
    var du = di / pleatN;
    var dbx = (0.04 - du * 0.96) * s;
    var dtx = (-0.10 - du * 1.24) * s;
    var dty = (-1.18 * lift + Math.sin(du * Math.PI) * -0.08) * s + (du < 0.5 ? wA : wB);
    var dpl = noAnim ? Math.sin(du * 9.0) : Math.sin(t * 1.3 - du * 9.0);
    ctx.beginPath();
    ctx.moveTo(dbx, -0.32 * s);
    ctx.lineTo(dtx, dty);
    ctx.lineTo(dtx - 0.16 * s, dty + 0.06 * s);
    ctx.lineTo(dbx - 0.12 * s, -0.30 * s);
    ctx.closePath();
    ctx.fillStyle = dpl > 0
      ? ('rgba(255,255,255,' + (dpl * 0.20).toFixed(3) + ')')
      : ('rgba(2,6,18,' + (-dpl * 0.26).toFixed(3) + ')');
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(dbx, -0.34 * s);
    ctx.quadraticCurveTo((dbx + dtx) * 0.5, (dty - 0.34 * s) * 0.5, dtx, dty);
    ctx.strokeStyle = dorsalPal.ray || 'rgba(255,255,255,0.30)';
    ctx.lineWidth = Math.max(0.55, s * 0.022);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // Anal
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.24 * s, 0.38 * s);
  ctx.quadraticCurveTo(0.16 * s, 0.78 * s * lift, 0.02 * s, 0.96 * s * lift + wA);
  ctx.bezierCurveTo(-0.36 * s, 1.08 * s * lift + wA, -0.84 * s, 1.26 * s * lift + wB, -1.14 * s, 1.22 * s * lift + wB);
  ctx.bezierCurveTo(-1.36 * s, 1.15 * s * lift + wB, -1.46 * s, 0.70 * s * lift + wB, -1.34 * s, 0.26 * s + ay);
  ctx.lineTo(-0.94 * s, 0.20 * s + ay);
  ctx.closePath();

  var ag = ctx.createLinearGradient(-0.32 * s, 0.36 * s, -0.82 * s, 1.26 * s * lift);
  ag.addColorStop(0, analPal.root);
  ag.addColorStop(0.50, analPal.mid);
  ag.addColorStop(0.86, analPal.outer);
  ag.addColorStop(1, analPal.tip);
  ctx.fillStyle = ag;
  ctx.fill();

  ctx.save();
  ctx.clip();
  for (var ai = 0; ai <= pleatN; ai++) {
    var au = ai / pleatN;
    var abx = (0.20 - au * 1.12) * s;
    var atx = (0.04 - au * 1.38) * s;
    var aty = (0.98 + au * 0.26) * s * lift + (au < 0.5 ? wA : wB);
    var apl = noAnim ? Math.sin(au * 10.0) : Math.sin(t * 1.3 - au * 10.0 + 1.1);
    ctx.beginPath();
    ctx.moveTo(abx, 0.34 * s);
    ctx.lineTo(atx, aty);
    ctx.lineTo(atx - 0.14 * s, aty - 0.04 * s);
    ctx.lineTo(abx - 0.11 * s, 0.32 * s);
    ctx.closePath();
    ctx.fillStyle = apl > 0
      ? ('rgba(255,255,255,' + (apl * 0.18).toFixed(3) + ')')
      : ('rgba(2,6,18,' + (-apl * 0.28).toFixed(3) + ')');
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(abx, 0.36 * s);
    ctx.quadraticCurveTo((abx + atx) * 0.5, (aty + 0.36 * s) * 0.5, atx, aty);
    ctx.strokeStyle = analPal.ray || 'rgba(255,255,255,0.28)';
    ctx.lineWidth = Math.max(0.55, s * 0.022);
    ctx.stroke();
  }
  var aSh = ctx.createLinearGradient(0, 0.32 * s, 0, 0.68 * s);
  aSh.addColorStop(0, 'rgba(2,6,18,0.44)');
  aSh.addColorStop(1, 'rgba(2,6,18,0)');
  ctx.fillStyle = aSh;
  ctx.fillRect(-1.5 * s, 0.30 * s, 2.0 * s, 0.45 * s);
  ctx.restore();
  ctx.restore();

  // Ventral fins
  var vW = noAnim ? 0 : Math.sin(t * 1.4) * s * 0.08;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.56 * s, 0.34 * s);
  ctx.quadraticCurveTo(0.62 * s, 0.78 * s, 0.80 * s + vW, 1.04 * s);
  ctx.quadraticCurveTo(0.42 * s, 0.82 * s, 0.32 * s, 0.39 * s);
  ctx.closePath();
  var vg = ctx.createLinearGradient(0.45 * s, 0.35 * s, 0.72 * s, 1.05 * s);
  vg.addColorStop(0, analPal.root);
  vg.addColorStop(0.65, analPal.outer);
  vg.addColorStop(1, analPal.tip);
  ctx.fillStyle = vg;
  ctx.fill();
  ctx.restore();
}

function _wcAq3DApplyBodyVolume(ctx, s, opts, lowDetail) {
  var o = opts || {};
  var plump = o.plump || 1.0;

  if (!o.noScales && !lowDetail) {
    var stepX = 0.18 * s;
    var stepY = 0.14 * s * plump;
    var sRad = 0.095 * s;
    for (var row = -3; row <= 3; row++) {
      for (var col = -5; col <= 3; col++) {
        var sx = col * stepX + (row % 2 !== 0 ? stepX * 0.5 : 0);
        var sy = row * stepY;
        ctx.beginPath();
        ctx.arc(sx - 0.012 * s, sy + 0.012 * s, sRad, -Math.PI * 0.46, Math.PI * 0.46);
        ctx.strokeStyle = o.scaleShadow || 'rgba(2,6,18,0.28)';
        ctx.lineWidth = Math.max(0.6, s * 0.018);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx, sy, sRad * 0.92, -Math.PI * 0.44, Math.PI * 0.18);
        ctx.strokeStyle = o.scaleShine || 'rgba(255,255,255,0.28)';
        ctx.lineWidth = Math.max(0.5, s * 0.015);
        ctx.stroke();
      }
    }
  }

  var topSheen = ctx.createLinearGradient(0, -0.52 * s * plump, 0, 0.10 * s * plump);
  topSheen.addColorStop(0, 'rgba(255,255,255,' + (o.topHighlight !== undefined ? o.topHighlight : 0.48) + ')');
  topSheen.addColorStop(0.32, 'rgba(255,255,255,0.20)');
  topSheen.addColorStop(0.75, 'rgba(255,255,255,0.03)');
  topSheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = topSheen;
  ctx.fillRect(-1.35 * s, -0.65 * s * plump, 2.8 * s, 0.85 * s * plump);

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0.18 * s, -0.23 * s * plump, 0.72 * s, 0.085 * s * plump, -0.08, 0, Math.PI * 2);
  var specG = ctx.createLinearGradient(0, -0.34 * s * plump, 0, -0.12 * s * plump);
  specG.addColorStop(0, 'rgba(255,255,255,' + (o.wetGloss !== undefined ? o.wetGloss : 0.44) + ')');
  specG.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = specG;
  ctx.fill();
  ctx.restore();

  var bellyAO = ctx.createLinearGradient(0, 0.08 * s * plump, 0, 0.54 * s * plump);
  bellyAO.addColorStop(0, 'rgba(2,6,18,0)');
  bellyAO.addColorStop(0.68, 'rgba(2,6,18,' + (o.bellyDark !== undefined ? o.bellyDark : 0.44) + ')');
  bellyAO.addColorStop(0.92, 'rgba(2,6,18,0.52)');
  bellyAO.addColorStop(1, o.bounceCol || 'rgba(125,211,252,0.22)');
  ctx.fillStyle = bellyAO;
  ctx.fillRect(-1.35 * s, 0.06 * s * plump, 2.8 * s, 0.60 * s * plump);
}

function _wcAq3DGillAndMouth(ctx, s, plump, opts) {
  var p = plump || 1.0;
  var o = opts || {};
  ctx.save();
  ctx.beginPath();
  ctx.arc(0.56 * s, 0.05 * s * p, 0.31 * s * p, Math.PI * 0.64, Math.PI * 1.32);
  ctx.strokeStyle = 'rgba(2,6,18,0.58)';
  ctx.lineWidth = Math.max(1.1, s * 0.042);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0.59 * s, 0.05 * s * p, 0.30 * s * p, Math.PI * 0.68, Math.PI * 1.28);
  ctx.strokeStyle = o.gillRim || 'rgba(255,255,255,0.34)';
  ctx.lineWidth = Math.max(0.7, s * 0.020);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(1.21 * s, -0.07 * s);
  ctx.quadraticCurveTo(1.10 * s, -0.02 * s, 1.03 * s, 0.02 * s);
  ctx.strokeStyle = 'rgba(2,6,18,0.52)';
  ctx.lineWidth = Math.max(0.8, s * 0.024);
  ctx.stroke();
  ctx.restore();
}

function _wcAq3DEye(ctx, ex, ey, er, irisOuter, irisInner) {
  ctx.save();
  var sock = ctx.createRadialGradient(ex + er * 0.15, ey + er * 0.2, er * 0.7, ex, ey, er * 1.35);
  sock.addColorStop(0, 'rgba(2,6,18,0.62)');
  sock.addColorStop(1, 'rgba(2,6,18,0)');
  ctx.fillStyle = sock;
  ctx.beginPath(); ctx.arc(ex, ey, er * 1.35, 0, Math.PI * 2); ctx.fill();

  var irisG = ctx.createRadialGradient(ex - er * 0.28, ey - er * 0.28, er * 0.12, ex, ey, er);
  irisG.addColorStop(0, irisInner || '#fef08a');
  irisG.addColorStop(0.68, irisOuter || '#d97706');
  irisG.addColorStop(1, '#090d16');
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2);
  ctx.fillStyle = irisG; ctx.fill();

  var pupG = ctx.createRadialGradient(ex - er * 0.18, ey - er * 0.18, er * 0.05, ex, ey, er * 0.72);
  pupG.addColorStop(0, '#1e293b');
  pupG.addColorStop(0.45, '#030712');
  pupG.addColorStop(1, '#000000');
  ctx.beginPath(); ctx.arc(ex + er * 0.04, ey, er * 0.72, 0, Math.PI * 2);
  ctx.fillStyle = pupG; ctx.fill();

  ctx.beginPath();
  ctx.ellipse(ex - er * 0.30, ey - er * 0.30, er * 0.34, er * 0.22, -0.65, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(ex + er * 0.28, ey + er * 0.28, er * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(186,230,253,0.70)';
  ctx.fill();
  ctx.restore();
}

function _wcAq3DPectoralFin(ctx, s, t, colorFill, colorRim, freq, amp, xOff, yOff, noAnim) {
  var rot = noAnim ? 0 : Math.sin(t * (freq || 1.65)) * (amp || 0.32);
  var px = (xOff !== undefined ? xOff : 0.46) * s;
  var py = (yOff !== undefined ? yOff : 0.18) * s;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(rot);

  ctx.beginPath();
  ctx.moveTo(0, 0.04 * s);
  ctx.bezierCurveTo(-0.18 * s, -0.05 * s, -0.54 * s, 0.10 * s, -0.48 * s, 0.40 * s);
  ctx.bezierCurveTo(-0.24 * s, 0.48 * s, -0.05 * s, 0.32 * s, 0, 0.12 * s);
  ctx.closePath();
  ctx.fillStyle = 'rgba(2,6,18,0.24)';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-0.18 * s, -0.10 * s, -0.55 * s, 0.04 * s, -0.50 * s, 0.36 * s);
  ctx.bezierCurveTo(-0.26 * s, 0.46 * s, -0.05 * s, 0.30 * s, 0, 0.08 * s);
  ctx.closePath();
  var pg = ctx.createRadialGradient(0, 0.05 * s, 0.03 * s, -0.25 * s, 0.20 * s, 0.56 * s);
  pg.addColorStop(0, colorFill || 'rgba(255,255,255,0.52)');
  pg.addColorStop(1, 'rgba(255,255,255,0.14)');
  ctx.fillStyle = pg; ctx.fill();
  ctx.strokeStyle = colorRim || 'rgba(255,255,255,0.55)';
  ctx.lineWidth = Math.max(0.65, s * 0.022);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.34)';
  ctx.lineWidth = Math.max(0.45, s * 0.014);
  for (var i = 0; i < 4; i++) {
    var u = i / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0.04 * s);
    ctx.lineTo((-0.44 + u * 0.18) * s, (0.14 + u * 0.24) * s);
    ctx.stroke();
  }
  ctx.restore();
}

function _wcAq3DCrown(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.ellipse(0, 6.2, 10.5, 2.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(2,6,18,0.44)';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-9.5, 5); ctx.lineTo(-7.5, -3.5); ctx.lineTo(0, -1.5); ctx.lineTo(7.5, -3.5); ctx.lineTo(9.5, 5);
  ctx.closePath();
  ctx.fillStyle = '#78350f'; ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-10.5, 5.2); ctx.lineTo(-12.5, -5.2); ctx.lineTo(-5.2, 0.2); ctx.lineTo(0, -9.2);
  ctx.lineTo(5.2, 0.2); ctx.lineTo(12.5, -5.2); ctx.lineTo(10.5, 5.2);
  ctx.closePath();
  var cg = ctx.createLinearGradient(-12, -9, 12, 6);
  cg.addColorStop(0, '#fef9c3'); cg.addColorStop(0.28, '#facc15'); cg.addColorStop(0.62, '#d97706'); cg.addColorStop(1, '#78350f');
  ctx.fillStyle = cg; ctx.fill();
  ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.0; ctx.stroke();

  ctx.fillStyle = '#b45309'; ctx.fillRect(-10.2, 2.2, 20.4, 3.0);
  ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fillRect(-9.5, 2.4, 8.0, 1.0);

  var rg = ctx.createRadialGradient(-0.8, 1.2, 0.3, 0, 2.2, 2.6);
  rg.addColorStop(0, '#fda4af'); rg.addColorStop(0.5, '#e11d48'); rg.addColorStop(1, '#881337');
  ctx.beginPath(); ctx.arc(0, 2.0, 2.4, 0, Math.PI * 2); ctx.fillStyle = rg; ctx.fill();

  var tips = [[-12.5, -5.4], [0, -9.4], [12.5, -5.4]];
  for (var ti = 0; ti < tips.length; ti++) {
    var px = tips[ti][0], py = tips[ti][1];
    var pg = ctx.createRadialGradient(px - 0.6, py - 0.6, 0.2, px, py, 2.0);
    pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.6, '#fde047'); pg.addColorStop(1, '#b45309');
    ctx.beginPath(); ctx.arc(px, py, 1.9, 0, Math.PI * 2); ctx.fillStyle = pg; ctx.fill();
  }
  ctx.restore();
}

function _wcAqDrawHostAbsurdBetta(ctx, pl, spec, baseR, tWave, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim) {
  var id = spec.id;
  var t = noAnim ? 0 : tWave * 0.48;
  var isLight = !!(typeof document !== 'undefined' && document.body && document.body.classList && document.body.classList.contains('theme-sepia'));
  var lowDetail = !!isLowPower;
  var s = baseR * 0.96;
  var wag = noAnim ? 0 : Math.sin(t * 2.4);
  var bubOffsetY = -1.36 * s;
  var bubRad = 0.54 * s;

  if (id === 'host_safari') {
    var swS = baseR * 1.04;
    var gemoySway = noAnim ? 0 : Math.sin(t * 2.2) * 0.05;
    var gemoyBounce = noAnim ? 0 : Math.abs(Math.sin(t * 4.4)) * -2.2;
    ctx.save();
    ctx.translate(0, gemoyBounce);
    ctx.rotate(gemoySway);

    if (!lowDetail && !noAnim) {
      for (var si = 0; si < 3; si++) {
        var su = ((t * 0.55 + si * 0.33) % 1);
        var smx = -0.9 * swS - su * 1.6 * swS;
        var smy = Math.sin(t * 2.4 + si * 2.1) * 0.45 * swS - su * 0.25 * swS;
        ctx.save();
        ctx.translate(smx, smy);
        ctx.rotate(t * 1.8 + si);
        ctx.fillStyle = 'rgba(253,224,71,' + ((1 - su) * 0.72).toFixed(2) + ')';
        ctx.beginPath();
        for (var sk = 0; sk < 5; sk++) {
          var sa = (sk * 4 * Math.PI) / 5 - Math.PI / 2;
          var sr = 2.4 * (1 - su * 0.4);
          if (sk === 0) ctx.moveTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
          else ctx.lineTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
        }
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }

    _wcAq3DCaudalTail(ctx, swS, wag, t * 2.2, {
      ray: 'rgba(253,224,71,0.48)',
      rim: 'rgba(253,224,71,0.65)',
      fillFn: function(c, ax, ay, reach) {
        var g = c.createLinearGradient(ax - reach * 0.4, ay - reach * 0.9, ax - reach * 0.4, ay + reach * 0.9);
        g.addColorStop(0, '#991b1b'); g.addColorStop(0.26, '#dc2626'); g.addColorStop(0.49, '#ef4444');
        g.addColorStop(0.51, '#f8fafc'); g.addColorStop(0.78, '#e2e8f0'); g.addColorStop(1, '#cbd5e1');
        c.fillStyle = g; c.fill();
      }
    }, { reach: 1.52, halfSpan: 1.46, rays: 16, pleatHi: 0.26, pleatLo: 0.28 }, lowDetail, noAnim);

    _wcAq3DDorsalAndAnal(
      ctx, swS, wag, t * 2.2,
      { root: '#7f1d1d', mid: '#dc2626', outer: '#ef4444', tip: '#fde047', ray: 'rgba(254,240,138,0.42)' },
      { root: '#cbd5e1', mid: '#f8fafc', outer: '#e2e8f0', tip: '#fde047', ray: 'rgba(148,163,184,0.42)' },
      { lift: 1.10 }, lowDetail, noAnim
    );

    var plump = 1.12;
    _wcAq3DTraceBody(ctx, swS, wag, plump);
    var faceG = ctx.createLinearGradient(0, -0.56 * swS, 0, 0.56 * swS);
    faceG.addColorStop(0, '#fde6c4'); faceG.addColorStop(0.42, '#f1c295'); faceG.addColorStop(0.82, '#c88d62'); faceG.addColorStop(1, '#8c5838');
    ctx.fillStyle = faceG; ctx.fill();

    ctx.save(); ctx.clip();
    var tzG = ctx.createLinearGradient(-1.12 * swS, 0, -0.52 * swS, 0);
    tzG.addColorStop(0, '#b91c1c'); tzG.addColorStop(0.65, '#dc2626'); tzG.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = tzG; ctx.fillRect(-1.2 * swS, -0.6 * swS, 0.72 * swS, 1.2 * swS);

    // Khaki 4-pocket safari shirt wrapped around 3D torso
    var safariG = ctx.createLinearGradient(0, -0.56 * swS, 0, 0.56 * swS);
    safariG.addColorStop(0, '#f5ecd9'); safariG.addColorStop(0.32, '#e6d6b5'); safariG.addColorStop(0.72, '#c9b389'); safariG.addColorStop(1, '#8c7650');
    ctx.beginPath();
    ctx.moveTo(0.46 * swS, -0.60 * swS);
    ctx.quadraticCurveTo(0.60 * swS, 0.02 * swS, 0.44 * swS, 0.60 * swS);
    ctx.lineTo(-0.74 * swS, 0.60 * swS);
    ctx.quadraticCurveTo(-0.64 * swS, 0, -0.74 * swS, -0.60 * swS);
    ctx.closePath();
    ctx.fillStyle = safariG; ctx.fill();

    // Shoulder epaulette + button
    ctx.fillStyle = '#d4be92';
    ctx.strokeStyle = 'rgba(92,70,40,0.52)';
    ctx.lineWidth = Math.max(0.7, swS * 0.022);
    _wcAq3DRoundRect(ctx, -0.08 * swS, -0.49 * swS, 0.36 * swS, 0.12 * swS, 0.04 * swS);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0.20 * swS, -0.43 * swS, 0.032 * swS, 0, Math.PI * 2);
    ctx.fillStyle = '#b45309'; ctx.fill();

    // Folded safari V-collar
    ctx.beginPath();
    ctx.moveTo(0.48 * swS, -0.44 * swS); ctx.lineTo(0.66 * swS, -0.10 * swS); ctx.lineTo(0.50 * swS, 0.04 * swS); ctx.lineTo(0.36 * swS, -0.34 * swS);
    ctx.closePath(); ctx.fillStyle = '#fbf5e6'; ctx.fill(); ctx.strokeStyle = 'rgba(104,80,46,0.55)'; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0.48 * swS, 0.44 * swS); ctx.lineTo(0.64 * swS, 0.14 * swS); ctx.lineTo(0.48 * swS, 0.04 * swS); ctx.lineTo(0.34 * swS, 0.36 * swS);
    ctx.closePath(); ctx.fillStyle = '#eadbc0'; ctx.fill(); ctx.stroke();

    // Front button placket + 3 tiny 3D buttons
    var btnYs = [-0.14, 0.08, 0.28];
    for (var bi = 0; bi < btnYs.length; bi++) {
      ctx.beginPath(); ctx.arc(0.51 * swS, btnYs[bi] * swS, 0.034 * swS, 0, Math.PI * 2);
      ctx.fillStyle = '#785a32'; ctx.fill();
      ctx.beginPath(); ctx.arc(0.50 * swS, (btnYs[bi] - 0.01) * swS, 0.012 * swS, 0, Math.PI * 2);
      ctx.fillStyle = '#fef3c7'; ctx.fill();
    }

    // Chest safari pocket + flap + Merah-Putih emblem pin
    var pkX = -0.12 * swS, pkY = -0.06 * swS, pkW = 0.34 * swS, pkH = 0.30 * swS;
    ctx.fillStyle = 'rgba(66,48,26,0.22)';
    _wcAq3DRoundRect(ctx, pkX - 0.02 * swS, pkY + 0.02 * swS, pkW, pkH, 0.04 * swS); ctx.fill();
    ctx.fillStyle = '#e5d4b0'; ctx.strokeStyle = 'rgba(92,70,40,0.58)'; ctx.lineWidth = Math.max(0.75, swS * 0.022);
    _wcAq3DRoundRect(ctx, pkX, pkY, pkW, pkH, 0.04 * swS); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pkX, pkY); ctx.lineTo(pkX + pkW, pkY); ctx.lineTo(pkX + pkW, pkY + pkH * 0.28);
    ctx.lineTo(pkX + pkW * 0.5, pkY + pkH * 0.46); ctx.lineTo(pkX, pkY + pkH * 0.28);
    ctx.closePath(); ctx.fillStyle = '#efe2c6'; ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#dc2626'; ctx.fillRect(pkX + 0.05 * swS, pkY - 0.13 * swS, 0.18 * swS, 0.055 * swS);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(pkX + 0.05 * swS, pkY - 0.075 * swS, 0.18 * swS, 0.055 * swS);
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = Math.max(0.7, swS * 0.02);
    ctx.strokeRect(pkX + 0.05 * swS, pkY - 0.13 * swS, 0.18 * swS, 0.11 * swS);

    var blushG = ctx.createRadialGradient(0.82 * swS, 0.15 * swS, 0.02 * swS, 0.82 * swS, 0.15 * swS, 0.18 * swS);
    blushG.addColorStop(0, 'rgba(244,63,94,0.34)'); blushG.addColorStop(1, 'rgba(244,63,94,0)');
    ctx.fillStyle = blushG; ctx.beginPath(); ctx.arc(0.82 * swS, 0.15 * swS, 0.18 * swS, 0, Math.PI * 2); ctx.fill();

    _wcAq3DApplyBodyVolume(ctx, swS, { plump: plump, noScales: true, topHighlight: 0.36, wetGloss: 0.22, bellyDark: 0.38 }, lowDetail);
    ctx.restore();

    ctx.strokeStyle = 'rgba(255,250,240,0.28)'; ctx.lineWidth = Math.max(0.85, swS * 0.024); ctx.stroke();

    // Smile + 3D Eye + Eyebrow
    ctx.beginPath();
    ctx.moveTo(1.20 * swS, 0.02 * swS); ctx.quadraticCurveTo(1.06 * swS, 0.12 * swS, 0.92 * swS, 0.08 * swS);
    ctx.strokeStyle = 'rgba(92,45,22,0.72)'; ctx.lineWidth = Math.max(1.0, swS * 0.032); ctx.lineCap = 'round'; ctx.stroke();

    _wcAq3DEye(ctx, 0.90 * swS, -0.09 * swS, 0.145 * swS, '#92400e', '#fef3c7');
    ctx.beginPath();
    ctx.moveTo(0.74 * swS, -0.24 * swS); ctx.quadraticCurveTo(0.90 * swS, -0.30 * swS, 1.05 * swS, -0.22 * swS);
    ctx.strokeStyle = '#1e1b18'; ctx.lineWidth = Math.max(1.6, swS * 0.055); ctx.lineCap = 'round'; ctx.stroke();

    // Gold-rimmed tinted 3D aviator sunglasses
    ctx.save();
    var agx = 0.92 * swS, agy = -0.08 * swS;
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = Math.max(1.1, swS * 0.036);
    ctx.beginPath(); ctx.moveTo(0.56 * swS, -0.11 * swS); ctx.lineTo(0.75 * swS, -0.12 * swS); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(agx - 0.17 * swS, agy - 0.12 * swS);
    ctx.lineTo(agx + 0.17 * swS, agy - 0.11 * swS);
    ctx.bezierCurveTo(agx + 0.21 * swS, agy + 0.08 * swS, agx + 0.08 * swS, agy + 0.18 * swS, agx - 0.04 * swS, agy + 0.15 * swS);
    ctx.bezierCurveTo(agx - 0.16 * swS, agy + 0.12 * swS, agx - 0.20 * swS, agy - 0.02 * swS, agx - 0.17 * swS, agy - 0.12 * swS);
    ctx.closePath();
    var lensG = ctx.createLinearGradient(agx - 0.16 * swS, agy - 0.12 * swS, agx + 0.16 * swS, agy + 0.16 * swS);
    lensG.addColorStop(0, 'rgba(30,41,59,0.58)'); lensG.addColorStop(0.5, 'rgba(120,53,15,0.42)'); lensG.addColorStop(1, 'rgba(15,23,42,0.62)');
    ctx.fillStyle = lensG; ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = Math.max(1.0, swS * 0.034); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(agx - 0.09 * swS, agy - 0.09 * swS); ctx.lineTo(agx + 0.01 * swS, agy - 0.09 * swS);
    ctx.lineTo(agx - 0.08 * swS, agy + 0.09 * swS); ctx.lineTo(agx - 0.14 * swS, agy + 0.05 * swS);
    ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fill();
    ctx.restore();

    // 3D Velvet Black Peci (Kopiah)
    ctx.save();
    ctx.translate(0.64 * swS, -0.44 * swS);
    ctx.rotate(0.22);
    ctx.beginPath(); ctx.ellipse(0, 0.08 * swS, 0.44 * swS, 0.09 * swS, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(2,6,18,0.45)'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-0.42 * swS, 0.06 * swS); ctx.lineTo(-0.38 * swS, -0.30 * swS);
    ctx.quadraticCurveTo(0, -0.37 * swS, 0.38 * swS, -0.29 * swS); ctx.lineTo(0.43 * swS, 0.06 * swS);
    ctx.quadraticCurveTo(0, 0.14 * swS, -0.42 * swS, 0.06 * swS); ctx.closePath();
    var peciG = ctx.createLinearGradient(-0.42 * swS, -0.34 * swS, 0.42 * swS, 0.12 * swS);
    peciG.addColorStop(0, '#334155'); peciG.addColorStop(0.28, '#1e293b'); peciG.addColorStop(0.65, '#090d16'); peciG.addColorStop(1, '#020617');
    ctx.fillStyle = peciG; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-0.34 * swS, -0.26 * swS); ctx.quadraticCurveTo(0, -0.20 * swS, 0.34 * swS, -0.25 * swS);
    ctx.strokeStyle = 'rgba(148,163,184,0.34)'; ctx.lineWidth = Math.max(0.8, swS * 0.024); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.40 * swS, 0.03 * swS); ctx.quadraticCurveTo(0, 0.11 * swS, 0.41 * swS, 0.03 * swS);
    ctx.strokeStyle = 'rgba(250,204,21,0.58)'; ctx.lineWidth = Math.max(0.8, swS * 0.024); ctx.stroke();
    ctx.restore();

    _wcAq3DPectoralFin(ctx, swS, t * 2.8, 'rgba(245,236,217,0.72)', 'rgba(253,224,71,0.65)', 2.4, 0.48, 0.34, 0.22, noAnim);
    ctx.restore();
    bubOffsetY = -1.48 * swS;
  } else if (id === 'host_mikro') {
    var ms = baseR * 0.36;
    var mWag = noAnim ? 0 : Math.sin(t * 7.8);
    var pulse = noAnim ? 0.5 : (0.5 + 0.5 * Math.sin(t * 4.0));
    ctx.save();
    ctx.setLineDash([3.5, 3.5]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR * (0.94 + pulse * 0.10), 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(253,224,71,' + (0.55 + pulse * 0.35).toFixed(2) + ')';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    var miniFin = { root: '#991b1b', mid: '#ef4444', outer: '#f97316', tip: '#fef08a', ray: 'rgba(255,255,255,0.45)', rim: 'rgba(254,240,138,0.65)' };
    _wcAq3DCaudalTail(ctx, ms, mWag, t * 4.8, miniFin, { reach: 1.50, halfSpan: 1.44, rays: 8 }, lowDetail, noAnim);
    _wcAq3DDorsalAndAnal(ctx, ms, mWag, t * 4.8, miniFin, miniFin, { lift: 1.08 }, true, noAnim);
    _wcAq3DTraceBody(ctx, ms, mWag);
    var mbg = ctx.createLinearGradient(0, -0.5 * ms, 0, 0.5 * ms);
    mbg.addColorStop(0, '#fef08a'); mbg.addColorStop(0.35, '#fb923c'); mbg.addColorStop(0.75, '#dc2626'); mbg.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = mbg; ctx.fill();
    ctx.save(); ctx.clip();
    _wcAq3DApplyBodyVolume(ctx, ms, { noScales: true }, true);
    ctx.restore();
    _wcAq3DEye(ctx, 0.85 * ms, -0.09 * ms, 0.22 * ms, '#fde047', '#ffffff');
    _wcAq3DPectoralFin(ctx, ms, t * 5.0, 'rgba(254,240,138,0.62)', '#ffffff', 3.0, 0.45, 0.42, 0.18, noAnim);
    _wcAq3DCrown(ctx, 0.1 * ms, -0.55 * ms - 6.5, 0.62);

    // Upright un-mirrored pointer text above radar reticle
    ctx.save();
    ctx.scale(drawSign, 1);
    ctx.fillStyle = isLight ? '#92400e' : '#fde047';
    ctx.font = '900 7.5px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOST DI SINI', 0, -baseR * 1.15);
    ctx.restore();
    bubOffsetY = -1.78 * baseR;
    bubRad = 0.46 * baseR;
  } else if (id === 'host_raksasa') {
    var rs = baseR * 1.54;
    var rWag = noAnim ? 0 : Math.sin(t * 1.45);
    if (!lowDetail && !noAnim) {
      var wakeP = (t * 0.8) % 1;
      ctx.save();
      ctx.strokeStyle = isLight
        ? ('rgba(180,83,9,' + ((1 - wakeP) * 0.34).toFixed(2) + ')')
        : ('rgba(253,224,71,' + ((1 - wakeP) * 0.32).toFixed(2) + ')');
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-1.7 * rs - wakeP * 0.65 * rs, rWag * 0.14 * rs, (0.60 + wakeP * 0.78) * rs, Math.PI * 0.65, Math.PI * 1.35);
      ctx.stroke();
      ctx.restore();
    }

    var bossFin = { root: '#450a0a', mid: '#b91c1c', outer: '#f59e0b', tip: 'rgba(254,243,199,0.88)', ray: 'rgba(253,224,71,0.46)', rim: 'rgba(254,240,138,0.62)' };
    _wcAq3DCaudalTail(ctx, rs, rWag, t * 1.35, bossFin, { reach: 1.48, halfSpan: 1.46, rays: 16, pleatHi: 0.28, pleatLo: 0.32 }, lowDetail, noAnim);
    _wcAq3DDorsalAndAnal(ctx, rs, rWag, t * 1.35, bossFin, bossFin, { lift: 1.12 }, lowDetail, noAnim);

    _wcAq3DTraceBody(ctx, rs, rWag, 1.06);
    var rbg = ctx.createLinearGradient(0, -0.56 * rs, 0, 0.56 * rs);
    rbg.addColorStop(0, '#fde047'); rbg.addColorStop(0.22, '#ea580c'); rbg.addColorStop(0.55, '#991b1b'); rbg.addColorStop(0.86, '#1e1b2e'); rbg.addColorStop(1, '#090d16');
    ctx.fillStyle = rbg; ctx.fill();
    ctx.save(); ctx.clip();
    _wcAq3DApplyBodyVolume(ctx, rs, { plump: 1.06, scaleShine: 'rgba(254,240,138,0.44)', scaleShadow: 'rgba(2,6,18,0.42)', wetGloss: 0.50 }, lowDetail);
    ctx.restore();
    ctx.strokeStyle = 'rgba(253,224,71,0.42)'; ctx.lineWidth = Math.max(1.1, rs * 0.028); ctx.stroke();

    _wcAq3DGillAndMouth(ctx, rs, 1.06, { gillRim: 'rgba(253,224,71,0.52)' });
    _wcAq3DEye(ctx, 0.87 * rs, -0.09 * rs, 0.145 * rs, '#f59e0b', '#fef9c3');
    ctx.beginPath(); ctx.moveTo(0.72 * rs, -0.22 * rs); ctx.lineTo(1.03 * rs, -0.17 * rs);
    ctx.strokeStyle = '#090d16'; ctx.lineWidth = Math.max(1.8, rs * 0.055); ctx.lineCap = 'round'; ctx.stroke();
    _wcAq3DPectoralFin(ctx, rs, t * 1.6, 'rgba(254,240,138,0.52)', 'rgba(253,224,71,0.72)', 1.65, 0.30, 0.46, 0.18, noAnim);
    _wcAq3DCrown(ctx, 0.56 * rs, -0.54 * rs - 5.5, 0.92);
    bubOffsetY = -1.42 * rs;
    bubRad = 0.44 * rs;
  } else if (id === 'host_xray') {
    var xs = baseR * 1.02;
    var glassFin = {
      root: 'rgba(224,242,254,0.16)', mid: 'rgba(186,230,253,0.12)',
      outer: 'rgba(125,211,252,0.16)', tip: 'rgba(255,255,255,0.34)',
      ray: isLight ? 'rgba(15,118,110,0.42)' : 'rgba(224,242,254,0.46)',
      rim: isLight ? 'rgba(15,118,110,0.55)' : 'rgba(255,255,255,0.58)'
    };
    _wcAq3DCaudalTail(ctx, xs, wag, t * 2.1, glassFin, { reach: 1.48, halfSpan: 1.44, rays: 13, pleatHi: 0.18, pleatLo: 0.09 }, lowDetail, noAnim);
    _wcAq3DDorsalAndAnal(ctx, xs, wag, t * 2.1, glassFin, glassFin, { lift: 1.10 }, lowDetail, noAnim);

    _wcAq3DTraceBody(ctx, xs, wag);
    var glassBg = ctx.createLinearGradient(0, -0.52 * xs, 0, 0.52 * xs);
    glassBg.addColorStop(0, isLight ? 'rgba(255,255,255,0.36)' : 'rgba(224,242,254,0.22)');
    glassBg.addColorStop(0.5, 'rgba(186,230,253,0.05)');
    glassBg.addColorStop(1, isLight ? 'rgba(15,118,110,0.16)' : 'rgba(56,189,248,0.20)');
    ctx.fillStyle = glassBg; ctx.fill();

    // 3D X-Ray skeleton inside glass cavity
    var boneCol = isLight ? '#423428' : '#f1f5f9';
    var boneSh = isLight ? 'rgba(66,52,40,0.42)' : 'rgba(148,163,184,0.52)';
    var xTailY = wag * 0.11 * xs;
    ctx.save();
    ctx.strokeStyle = boneCol; ctx.lineWidth = Math.max(1.2, xs * 0.044); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0.76 * xs, -0.04 * xs, 0.26 * xs, -Math.PI * 0.85, Math.PI * 0.35); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.66 * xs, 0.16 * xs); ctx.quadraticCurveTo(0.95 * xs, 0.18 * xs, 1.14 * xs, 0.02 * xs); ctx.stroke();

    ctx.beginPath(); ctx.moveTo(0.54 * xs, -0.02 * xs); ctx.quadraticCurveTo(-0.24 * xs, -0.04 * xs + xTailY * 0.35, -1.04 * xs, xTailY);
    ctx.strokeStyle = boneSh; ctx.lineWidth = Math.max(2.1, xs * 0.075); ctx.stroke();
    ctx.strokeStyle = boneCol; ctx.lineWidth = Math.max(1.1, xs * 0.040); ctx.stroke();

    for (var ri = 0; ri < 7; ri++) {
      var ru = ri / 6;
      var rx = (0.44 - ru * 1.16) * xs;
      var ry = (-0.02 + ru * xTailY / xs) * xs;
      var ribH = (0.35 - ru * 0.19) * xs;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.quadraticCurveTo(rx - 0.11 * xs, ry - ribH * 0.55, rx - 0.16 * xs, ry - ribH);
      ctx.strokeStyle = boneSh; ctx.lineWidth = Math.max(0.85, xs * 0.030); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.quadraticCurveTo(rx + 0.08 * xs, ry + ribH * 0.55, rx - 0.10 * xs, ry + ribH);
      ctx.strokeStyle = boneCol; ctx.lineWidth = Math.max(1.0, xs * 0.036); ctx.stroke();
    }
    ctx.restore();

    // Beating 3D glossy red heart
    var beat = noAnim ? 1 : (1 + Math.pow(Math.max(0, Math.sin(t * 5.4)), 4) * 0.28);
    ctx.save();
    ctx.translate(0.32 * xs, 0.11 * xs);
    ctx.scale(beat, beat);
    var hg = ctx.createRadialGradient(-0.04 * xs, -0.04 * xs, 0.01 * xs, 0, 0.04 * xs, 0.16 * xs);
    hg.addColorStop(0, '#fda4af'); hg.addColorStop(0.45, '#fe2c55'); hg.addColorStop(1, '#881337');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(0, 0.10 * xs);
    ctx.bezierCurveTo(-0.15 * xs, -0.02 * xs, -0.11 * xs, -0.14 * xs, 0, -0.05 * xs);
    ctx.bezierCurveTo(0.11 * xs, -0.14 * xs, 0.15 * xs, -0.02 * xs, 0, 0.10 * xs);
    ctx.fill();
    ctx.restore();

    // Front glass Fresnel specular highlight
    ctx.save();
    _wcAq3DTraceBody(ctx, xs, wag); ctx.clip();
    ctx.beginPath(); ctx.ellipse(0.16 * xs, -0.25 * xs, 0.78 * xs, 0.08 * xs, -0.06, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.62)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(-0.12 * xs, 0.34 * xs, 0.55 * xs, 0.05 * xs, 0.04, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(125,211,252,0.36)'; ctx.fill();
    ctx.restore();

    _wcAq3DTraceBody(ctx, xs, wag);
    ctx.strokeStyle = isLight ? 'rgba(15,118,110,0.68)' : 'rgba(224,242,254,0.78)';
    ctx.lineWidth = Math.max(1.2, xs * 0.042); ctx.stroke();

    _wcAq3DEye(ctx, 0.88 * xs, -0.08 * xs, 0.17 * xs, '#25f4ee', '#ffffff');
    _wcAq3DPectoralFin(ctx, xs, t * 2.1, 'rgba(224,242,254,0.32)', 'rgba(255,255,255,0.62)', 1.65, 0.30, 0.46, 0.18, noAnim);
    bubOffsetY = -1.38 * xs;
  } else if (id === 'host_longboi') {
    var ls = baseR * 0.82;
    var segs = lowDetail ? 14 : 22;
    var len = 4.6 * ls;
    var startX = 1.95 * ls;
    var spine = [];
    for (var li = 0; li <= segs; li++) {
      var lu = li / segs;
      var lx = startX - lu * len;
      var ly = noAnim ? 0 : Math.sin(t * 3.8 - lu * 5.8) * (0.14 + lu * 0.42) * ls;
      var lr = ls * (0.30 + 0.16 * Math.sin(Math.min(1, lu * 1.15) * Math.PI) * (1 - lu * 0.25));
      spine.push({ x: lx, y: ly, r: lr, u: lu });
    }

    var tailEnd = spine[spine.length - 1];
    ctx.save();
    ctx.translate(tailEnd.x + 0.92 * ls, tailEnd.y);
    _wcAq3DCaudalTail(ctx, ls * 0.94, noAnim ? 0 : Math.sin(t * 3.8 - 5.8), t * 2.8, {
      root: '#065f46', mid: '#10b981', outer: '#25f4ee', tip: 'rgba(204,251,241,0.82)',
      ray: 'rgba(255,255,255,0.38)', rim: 'rgba(153,246,228,0.65)'
    }, { reach: 1.36, halfSpan: 1.32, rays: 10 }, lowDetail, noAnim);
    ctx.restore();

    // Continuous dorsal & anal ribbon fins
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(spine[2].x, spine[2].y - spine[2].r * 0.85);
    for (var ldi = 2; ldi <= segs; ldi++) ctx.lineTo(spine[ldi].x, spine[ldi].y - spine[ldi].r - (0.35 + 0.18 * Math.sin(spine[ldi].u * Math.PI)) * ls);
    for (var ldi2 = segs; ldi2 >= 2; ldi2--) ctx.lineTo(spine[ldi2].x, spine[ldi2].y - spine[ldi2].r * 0.72);
    ctx.closePath();
    var ldf = ctx.createLinearGradient(0, -1.05 * ls, 0, 0);
    ldf.addColorStop(0, '#5eead4'); ldf.addColorStop(0.55, '#0d9488'); ldf.addColorStop(1, '#064e3b');
    ctx.fillStyle = ldf; ctx.fill();

    ctx.beginPath();
    ctx.moveTo(spine[3].x, spine[3].y + spine[3].r * 0.85);
    for (var lai = 3; lai <= segs; lai++) ctx.lineTo(spine[lai].x, spine[lai].y + spine[lai].r + (0.35 + 0.20 * Math.sin(spine[lai].u * Math.PI)) * ls);
    for (var lai2 = segs; lai2 >= 3; lai2--) ctx.lineTo(spine[lai2].x, spine[lai2].y + spine[lai2].r * 0.72);
    ctx.closePath();
    var laf = ctx.createLinearGradient(0, 0, 0, 1.05 * ls);
    laf.addColorStop(0, '#064e3b'); laf.addColorStop(0.55, '#0d9488'); laf.addColorStop(1, '#2dd4bf');
    ctx.fillStyle = laf; ctx.fill();
    ctx.restore();

    // 3D cylindrical tube body
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(spine[0].x + 0.34 * ls, spine[0].y - 0.06 * ls);
    for (var lbi = 0; lbi <= segs; lbi++) ctx.lineTo(spine[lbi].x, spine[lbi].y - spine[lbi].r);
    for (var lbi2 = segs; lbi2 >= 0; lbi2--) ctx.lineTo(spine[lbi2].x, spine[lbi2].y + spine[lbi2].r);
    ctx.quadraticCurveTo(spine[0].x + 0.34 * ls, spine[0].y + 0.22 * ls, spine[0].x + 0.34 * ls, spine[0].y - 0.06 * ls);
    ctx.closePath();
    var lbG = ctx.createLinearGradient(0, -0.75 * ls, 0, 0.75 * ls);
    lbG.addColorStop(0, '#a7f3d0'); lbG.addColorStop(0.35, '#10b981'); lbG.addColorStop(0.75, '#047857'); lbG.addColorStop(1, '#022c22');
    ctx.fillStyle = lbG; ctx.fill();

    ctx.save(); ctx.clip();
    for (var lsi = 2; lsi < segs; lsi++) {
      var lp = spine[lsi];
      var segG = ctx.createLinearGradient(lp.x, lp.y - lp.r, lp.x, lp.y + lp.r);
      segG.addColorStop(0, 'rgba(255,255,255,0.44)'); segG.addColorStop(0.32, 'rgba(255,255,255,0.06)');
      segG.addColorStop(0.68, 'rgba(2,6,18,0.12)'); segG.addColorStop(1, 'rgba(2,6,18,0.46)');
      ctx.fillStyle = segG; ctx.fillRect(lp.x - 0.22 * ls, lp.y - lp.r - 2, 0.44 * ls, lp.r * 2 + 4);
      if (!lowDetail && lsi % 2 === 0) {
        ctx.beginPath(); ctx.arc(lp.x, lp.y, lp.r * 0.85, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.strokeStyle = 'rgba(254,240,138,0.34)'; ctx.lineWidth = Math.max(0.7, ls * 0.024); ctx.stroke();
      }
    }
    ctx.beginPath();
    for (var lhi = 1; lhi < segs; lhi++) {
      if (lhi === 1) ctx.moveTo(spine[lhi].x, spine[lhi].y - spine[lhi].r * 0.54);
      else ctx.lineTo(spine[lhi].x, spine[lhi].y - spine[lhi].r * 0.54);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.46)'; ctx.lineWidth = Math.max(1.8, ls * 0.11); ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(167,243,208,0.42)'; ctx.lineWidth = Math.max(0.8, ls * 0.025); ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(spine[0].x - 0.80 * ls, spine[0].y);
    _wcAq3DGillAndMouth(ctx, ls * 0.92, 0.92, { gillRim: 'rgba(167,243,208,0.52)' });
    _wcAq3DEye(ctx, 0.84 * ls, -0.06 * ls, 0.15 * ls, '#fde047', '#ffffff');
    _wcAq3DPectoralFin(ctx, ls * 0.92, t * 2.5, 'rgba(167,243,208,0.55)', '#ffffff', 1.8, 0.34, 0.46, 0.18, noAnim);
    ctx.restore();
    bubOffsetY = -1.25 * ls;
  } else if (id === 'host_palagede') {
    var ps = baseR * 1.02;
    var fastWag = noAnim ? 0 : Math.sin(t * 14.5);

    ctx.save();
    ctx.translate(-0.74 * ps, 0.05 * ps);
    ctx.rotate(fastWag * 0.42);
    _wcAq3DCaudalTail(ctx, ps * 0.56, fastWag, t * 7.5, {
      root: '#be123c', mid: '#f43f5e', outer: '#fb7185', tip: '#ffe4e6',
      ray: 'rgba(255,255,255,0.45)', rim: 'rgba(255,228,230,0.70)'
    }, { ax: 0, ay: 0, reach: 1.26, halfSpan: 1.32, rays: 8 }, lowDetail, noAnim);
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(-0.24 * ps, -0.30 * ps);
    ctx.quadraticCurveTo(-0.66 * ps, -0.22 * ps, -0.88 * ps, -0.06 * ps + fastWag * 0.07 * ps);
    ctx.lineTo(-0.88 * ps, 0.16 * ps + fastWag * 0.07 * ps);
    ctx.quadraticCurveTo(-0.64 * ps, 0.32 * ps, -0.24 * ps, 0.36 * ps);
    ctx.closePath();
    var ptb = ctx.createLinearGradient(0, -0.35 * ps, 0, 0.38 * ps);
    ptb.addColorStop(0, '#fda4af'); ptb.addColorStop(0.55, '#e11d48'); ptb.addColorStop(1, '#881337');
    ctx.fillStyle = ptb; ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-0.34 * ps, -0.26 * ps); ctx.quadraticCurveTo(-0.56 * ps, -0.78 * ps, -0.82 * ps, -0.14 * ps);
    ctx.closePath(); ctx.fillStyle = '#fb7185'; ctx.fill();

    // Giant 3D sculpted glossy head
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0.32 * ps, 0.02 * ps, 0.90 * ps, 0.80 * ps, -0.04, 0, Math.PI * 2);
    var phg = ctx.createRadialGradient(0.52 * ps, -0.36 * ps, 0.08 * ps, 0.24 * ps, 0.08 * ps, 1.05 * ps);
    phg.addColorStop(0, '#fff1f2'); phg.addColorStop(0.24, '#fda4af'); phg.addColorStop(0.58, '#e11d48'); phg.addColorStop(0.86, '#9f1239'); phg.addColorStop(1, '#4c0519');
    ctx.fillStyle = phg; ctx.fill();

    ctx.save(); ctx.clip();
    ctx.beginPath(); ctx.ellipse(0.38 * ps, -0.44 * ps, 0.46 * ps, 0.18 * ps, -0.14, 0, Math.PI * 2);
    var fh = ctx.createLinearGradient(0, -0.62 * ps, 0, -0.24 * ps);
    fh.addColorStop(0, 'rgba(255,255,255,0.68)'); fh.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = fh; ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,228,230,0.40)'; ctx.lineWidth = Math.max(0.95, ps * 0.028); ctx.stroke();

    ctx.beginPath(); ctx.arc(-0.08 * ps, 0.08 * ps, 0.46 * ps, -0.45, 0.55);
    ctx.strokeStyle = 'rgba(76,5,25,0.52)'; ctx.lineWidth = Math.max(1.3, ps * 0.042); ctx.stroke();

    var lipG = ctx.createRadialGradient(1.12 * ps, 0.06 * ps, 0.02 * ps, 1.15 * ps, 0.10 * ps, 0.14 * ps);
    lipG.addColorStop(0, '#ffe4e6'); lipG.addColorStop(0.7, '#f43f5e'); lipG.addColorStop(1, '#881337');
    ctx.beginPath(); ctx.ellipse(1.15 * ps, 0.10 * ps, 0.10 * ps, 0.13 * ps, 0.12, 0, Math.PI * 2);
    ctx.fillStyle = lipG; ctx.fill();
    ctx.beginPath(); ctx.ellipse(1.16 * ps, 0.10 * ps, 0.045 * ps, 0.07 * ps, 0.12, 0, Math.PI * 2);
    ctx.fillStyle = '#3b0714'; ctx.fill();

    _wcAq3DEye(ctx, 0.66 * ps, -0.10 * ps, 0.34 * ps, '#fde047', '#ffffff');
    ctx.restore();
    _wcAq3DPectoralFin(ctx, ps * 0.68, t * 7.5, 'rgba(255,228,230,0.62)', '#ffffff', 3.5, 0.55, -0.22, 0.34, noAnim);
    bubOffsetY = -1.36 * ps;
  } else if (id === 'host_glitch') {
    var gs = baseR * 1.02;
    var gPulse = (!noAnim && Math.sin(t * 9.0) > 0.72) ? 1 : 0;
    var gjx = gPulse ? Math.sin(t * 67) * 3.5 : 0;
    var gjy = gPulse ? Math.cos(t * 53) * 1.6 : 0;
    ctx.save();
    ctx.translate(gjx, gjy);

    var rgbOff = [[-3.2, -1.2, 'rgba(254,44,85,0.44)'], [3.2, 1.2, 'rgba(37,244,238,0.44)']];
    for (var gi = 0; gi < rgbOff.length; gi++) {
      ctx.save();
      ctx.translate(rgbOff[gi][0] * (1 + gPulse * 0.8), rgbOff[gi][1]);
      _wcAq3DTraceBody(ctx, gs, wag);
      ctx.fillStyle = rgbOff[gi][2]; ctx.fill();
      ctx.restore();
    }

    var glitchFin = { root: '#09090b', mid: '#c026d3', outer: '#18181b', tip: '#e879f9', ray: 'rgba(37,244,238,0.52)', rim: 'rgba(254,44,85,0.65)' };
    _wcAq3DCaudalTail(ctx, gs, wag, t * 2.5, glitchFin, { reach: 1.46, halfSpan: 1.42, rays: 12 }, lowDetail, noAnim);
    _wcAq3DDorsalAndAnal(ctx, gs, wag, t * 2.5, glitchFin, glitchFin, { lift: 1.08 }, lowDetail, noAnim);

    _wcAq3DTraceBody(ctx, gs, wag);
    ctx.fillStyle = '#0f0f15'; ctx.fill();
    ctx.save(); ctx.clip();
    var cell = Math.max(4.5, Math.round(gs * 0.28));
    for (var cgx = -Math.ceil(1.4 * gs); cgx < 1.4 * gs; cgx += cell) {
      for (var cgy = -Math.ceil(0.65 * gs); cgy < 0.65 * gs; cgy += cell) {
        var even = (Math.floor((cgx + 200) / cell) + Math.floor((cgy + 200) / cell)) % 2 === 0;
        ctx.fillStyle = even ? '#d946ef' : '#09090b';
        ctx.fillRect(cgx, cgy, cell, cell);
      }
    }
    if (gPulse) {
      ctx.fillStyle = '#25f4ee'; ctx.fillRect(-1.2 * gs, -0.14 * gs, 2.5 * gs, 0.12 * gs);
      ctx.fillStyle = '#fe2c55'; ctx.fillRect(-1.1 * gs, 0.14 * gs, 2.3 * gs, 0.10 * gs);
    }
    _wcAq3DApplyBodyVolume(ctx, gs, { noScales: true, topHighlight: 0.44, wetGloss: 0.42, bellyDark: 0.52 }, lowDetail);
    ctx.restore();
    ctx.strokeStyle = 'rgba(232,121,249,0.55)'; ctx.lineWidth = Math.max(0.9, gs * 0.028); ctx.stroke();

    _wcAq3DGillAndMouth(ctx, gs, 1.0, { gillRim: 'rgba(37,244,238,0.55)' });
    _wcAq3DEye(ctx, 0.87 * gs, -0.08 * gs, 0.16 * gs, '#e879f9', '#25f4ee');
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.4, gs * 0.06);
    ctx.beginPath();
    ctx.moveTo(0.80 * gs, -0.15 * gs); ctx.lineTo(0.94 * gs, -0.01 * gs);
    ctx.moveTo(0.94 * gs, -0.15 * gs); ctx.lineTo(0.80 * gs, -0.01 * gs);
    ctx.stroke();
    _wcAq3DPectoralFin(ctx, gs, t * 2.4, 'rgba(217,70,239,0.44)', 'rgba(37,244,238,0.72)', 1.7, 0.30, 0.46, 0.18, noAnim);

    // Upright un-mirrored ERR_404 pill
    ctx.save();
    ctx.scale(drawSign, 1);
    ctx.fillStyle = 'rgba(9,13,22,0.92)';
    ctx.strokeStyle = '#fe2c55'; ctx.lineWidth = 1.0;
    _wcAq3DRoundRect(ctx, -0.72 * gs, -1.42 * gs, 1.44 * gs, 0.42 * gs, 4);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#25f4ee';
    ctx.font = '900 7.5px Outfit, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('ERR_404', 0, -1.21 * gs);
    ctx.restore();
    ctx.restore();
    bubOffsetY = -1.78 * gs;
  } else if (id === 'host_mafia') {
    var fs = baseR * 1.04;
    if (!lowDetail && !noAnim) {
      for (var ci = 0; ci < 3; ci++) {
        var cu = ((t * 0.55 + ci * 0.33) % 1);
        var coinX = -1.30 * fs - cu * 1.50 * fs;
        var coinY = (ci - 1) * 0.38 * fs + Math.sin(t * 3 + ci) * 3;
        var spin = Math.max(0.22, Math.abs(Math.cos(t * 4.5 + ci)));
        ctx.save();
        ctx.translate(coinX, coinY);
        ctx.globalAlpha = 1 - cu * 0.82;
        var coinG = ctx.createLinearGradient(-4, -4, 4, 4);
        coinG.addColorStop(0, '#fef9c3'); coinG.addColorStop(0.5, '#f59e0b'); coinG.addColorStop(1, '#92400e');
        ctx.fillStyle = coinG;
        ctx.beginPath(); ctx.ellipse(0, 0, 3.8 * spin, 3.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 0.8; ctx.stroke();
        ctx.restore();
      }
    }

    var mafiaFin = { root: '#020617', mid: '#0f172a', outer: '#b45309', tip: '#fde047', ray: 'rgba(250,204,21,0.48)', rim: 'rgba(254,240,138,0.68)' };
    _wcAq3DCaudalTail(ctx, fs, wag, t * 1.9, mafiaFin, { reach: 1.48, halfSpan: 1.44, rays: 14 }, lowDetail, noAnim);
    _wcAq3DDorsalAndAnal(ctx, fs, wag, t * 1.9, mafiaFin, mafiaFin, { lift: 1.10 }, lowDetail, noAnim);

    _wcAq3DTraceBody(ctx, fs, wag);
    var mfg = ctx.createLinearGradient(0, -0.52 * fs, 0, 0.52 * fs);
    mfg.addColorStop(0, '#475569'); mfg.addColorStop(0.32, '#0f172a'); mfg.addColorStop(0.74, '#020617'); mfg.addColorStop(1, '#000000');
    ctx.fillStyle = mfg; ctx.fill();

    ctx.save(); ctx.clip();
    ctx.beginPath();
    ctx.moveTo(0.46 * fs, 0.02 * fs); ctx.lineTo(0.84 * fs, 0.48 * fs); ctx.lineTo(0.24 * fs, 0.52 * fs); ctx.closePath();
    var shG = ctx.createLinearGradient(0.4 * fs, 0, 0.6 * fs, 0.5 * fs);
    shG.addColorStop(0, '#ffffff'); shG.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = shG; ctx.fill();
    _wcAq3DApplyBodyVolume(ctx, fs, { scaleShine: 'rgba(250,204,21,0.38)', scaleShadow: 'rgba(0,0,0,0.65)', wetGloss: 0.52 }, lowDetail);
    ctx.restore();
    ctx.strokeStyle = 'rgba(250,204,21,0.48)'; ctx.lineWidth = Math.max(0.9, fs * 0.026); ctx.stroke();
    _wcAq3DGillAndMouth(ctx, fs, 1.0, { gillRim: 'rgba(250,204,21,0.42)' });

    // 3D Crimson Bowtie
    ctx.save();
    ctx.translate(0.56 * fs, 0.30 * fs);
    var bowG = ctx.createLinearGradient(-0.20 * fs, -0.10 * fs, 0.20 * fs, 0.12 * fs);
    bowG.addColorStop(0, '#fb7185'); bowG.addColorStop(0.45, '#e11d48'); bowG.addColorStop(1, '#881337');
    ctx.fillStyle = bowG;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-0.20 * fs, -0.12 * fs); ctx.lineTo(-0.20 * fs, 0.12 * fs); ctx.closePath();
    ctx.moveTo(0, 0); ctx.lineTo(0.20 * fs, -0.12 * fs); ctx.lineTo(0.20 * fs, 0.12 * fs); ctx.closePath();
    ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 0.065 * fs, 0, Math.PI * 2); ctx.fillStyle = '#be123c'; ctx.fill();
    ctx.restore();

    // 3D Deal-With-It Shades
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fillRect(0.68 * fs, -0.12 * fs, 0.44 * fs, 0.21 * fs);
    var sg = ctx.createLinearGradient(0.68 * fs, -0.18 * fs, 1.12 * fs, 0.04 * fs);
    sg.addColorStop(0, '#334155'); sg.addColorStop(0.4, '#090d16'); sg.addColorStop(1, '#020617');
    ctx.fillStyle = sg;
    ctx.fillRect(0.68 * fs, -0.17 * fs, 0.44 * fs, 0.18 * fs);
    ctx.fillRect(0.40 * fs, -0.14 * fs, 0.30 * fs, 0.06 * fs);
    ctx.strokeStyle = 'rgba(250,204,21,0.65)'; ctx.lineWidth = Math.max(0.8, fs * 0.022);
    ctx.strokeRect(0.68 * fs, -0.17 * fs, 0.44 * fs, 0.18 * fs);
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.fillRect(0.74 * fs, -0.13 * fs, 0.07 * fs, 0.05 * fs);
    ctx.fillRect(0.81 * fs, -0.08 * fs, 0.07 * fs, 0.05 * fs);
    ctx.fillRect(0.95 * fs, -0.13 * fs, 0.06 * fs, 0.05 * fs);
    ctx.restore();

    // 3D Mini Top Hat
    ctx.save();
    ctx.translate(0.56 * fs, -0.44 * fs);
    ctx.rotate(0.24 + (noAnim ? 0 : Math.sin(t * 2.1) * 0.05));
    var brimG = ctx.createLinearGradient(-0.42 * fs, 0, 0.42 * fs, 0);
    brimG.addColorStop(0, '#334155'); brimG.addColorStop(0.5, '#0f172a'); brimG.addColorStop(1, '#020617');
    ctx.fillStyle = brimG; ctx.beginPath(); ctx.ellipse(0, 0, 0.42 * fs, 0.09 * fs, 0, 0, Math.PI * 2); ctx.fill();
    var hatG = ctx.createLinearGradient(-0.28 * fs, 0, 0.28 * fs, 0);
    hatG.addColorStop(0, '#475569'); hatG.addColorStop(0.32, '#1e293b'); hatG.addColorStop(0.75, '#090d16'); hatG.addColorStop(1, '#020617');
    ctx.fillStyle = hatG; _wcAq3DRoundRect(ctx, -0.27 * fs, -0.52 * fs, 0.54 * fs, 0.52 * fs, 0.06 * fs); ctx.fill();
    var ribG = ctx.createLinearGradient(-0.27 * fs, 0, 0.27 * fs, 0);
    ribG.addColorStop(0, '#fef08a'); ribG.addColorStop(0.45, '#f59e0b'); ribG.addColorStop(1, '#92400e');
    ctx.fillStyle = ribG; ctx.fillRect(-0.27 * fs, -0.15 * fs, 0.54 * fs, 0.11 * fs);
    ctx.restore();

    _wcAq3DPectoralFin(ctx, fs, t * 2.0, 'rgba(250,204,21,0.42)', 'rgba(254,240,138,0.68)', 1.65, 0.30, 0.46, 0.18, noAnim);
    bubOffsetY = -1.52 * fs;
  } else {
    // host_kertas: 3D-curled folded notebook paper cutout
    var ks = baseR * 1.02;
    var pFlip = noAnim ? 1 : (0.76 + 0.24 * Math.cos(t * 1.5));
    var paperFill = '#fdfbf2';
    var inkBlue = '#1d4ed8';
    var inkRed = '#dc2626';

    ctx.save();
    ctx.scale(pFlip, 1);
    ctx.save();
    ctx.translate(2.2, 1.8);
    _wcAq3DTraceBody(ctx, ks, wag);
    ctx.fillStyle = '#c8bca6'; ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(-0.92 * ks, -0.22 * ks);
    ctx.quadraticCurveTo(-2.06 * ks, -1.20 * ks, -2.28 * ks, wag * 0.16 * ks);
    ctx.quadraticCurveTo(-2.06 * ks, 1.20 * ks, -0.92 * ks, 0.22 * ks);
    ctx.closePath();
    ctx.fillStyle = paperFill; ctx.fill(); ctx.strokeStyle = inkBlue; ctx.lineWidth = 1.6; ctx.stroke();
    for (var ki = -3; ki <= 3; ki++) {
      ctx.beginPath(); ctx.moveTo(-0.98 * ks, 0); ctx.lineTo(-2.12 * ks, ki * 0.26 * ks);
      ctx.strokeStyle = 'rgba(29,78,216,0.52)'; ctx.lineWidth = 1.0; ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(0.06 * ks, -0.36 * ks); ctx.quadraticCurveTo(-0.56 * ks, -1.18 * ks, -1.28 * ks, -0.22 * ks);
    ctx.closePath(); ctx.fillStyle = paperFill; ctx.fill(); ctx.strokeStyle = inkBlue; ctx.lineWidth = 1.5; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0.20 * ks, 0.36 * ks); ctx.quadraticCurveTo(-0.62 * ks, 1.20 * ks, -1.28 * ks, 0.22 * ks);
    ctx.closePath(); ctx.fillStyle = paperFill; ctx.fill(); ctx.strokeStyle = inkBlue; ctx.lineWidth = 1.5; ctx.stroke();

    _wcAq3DTraceBody(ctx, ks, wag);
    ctx.fillStyle = paperFill; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(59,130,246,0.34)'; ctx.lineWidth = 0.85;
    for (var ky = -0.5 * ks; ky <= 0.5 * ks; ky += 0.17 * ks) {
      ctx.beginPath(); ctx.moveTo(-1.3 * ks, ky); ctx.lineTo(1.3 * ks, ky); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(220,38,38,0.48)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(0.44 * ks, -0.6 * ks); ctx.lineTo(0.44 * ks, 0.6 * ks); ctx.stroke();

    var curlG = ctx.createLinearGradient(-1.2 * ks, -0.5 * ks, 1.2 * ks, 0.5 * ks);
    curlG.addColorStop(0, 'rgba(120,98,70,' + (0.28 - pFlip * 0.14).toFixed(2) + ')');
    curlG.addColorStop(0.48, 'rgba(255,255,255,0.22)');
    curlG.addColorStop(1, 'rgba(80,62,42,' + (0.32 - pFlip * 0.16).toFixed(2) + ')');
    ctx.fillStyle = curlG; ctx.fillRect(-1.4 * ks, -0.65 * ks, 2.8 * ks, 1.3 * ks);
    ctx.restore();

    ctx.strokeStyle = inkBlue; ctx.lineWidth = 1.7; ctx.stroke();

    ctx.beginPath(); ctx.arc(0.84 * ks, -0.09 * ks, 0.13 * ks, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = inkBlue; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(0.87 * ks, -0.09 * ks, 0.055 * ks, 0, Math.PI * 2);
    ctx.fillStyle = inkBlue; ctx.fill();
    ctx.beginPath(); ctx.moveTo(1.14 * ks, 0.05 * ks); ctx.quadraticCurveTo(0.98 * ks, 0.18 * ks, 0.84 * ks, 0.10 * ks);
    ctx.strokeStyle = inkRed; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
    bubOffsetY = -1.36 * ks;
  }

  // Floating Crystal Glass Bubble Avatar (automatically respects "Foto di Ikan Akuarium" toggle!)
  if (typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) {
    if (typeof wcAqDrawCrystalAvatarBubble === 'function') {
      var bubBob = noAnim ? 0 : Math.sin(t * 2.2 + 1.1) * 1.8;
      var fakePal = { border: spec.bubbleBorder, finTip: spec.ringCol, bodyMid: spec.tagBg };
      wcAqDrawCrystalAvatarBubble(ctx, pl, fakePal, 0.06 * s, bubOffsetY + bubBob, bubRad, drawSign, totalPitch, isGhost, isSafeState, tier, isKingPlayer, isLowPower);
    }
  }
}

function wcAqDrawShowGradeBetta(ctx, pl, spec, baseR, tWave, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim) {
  if (spec && spec.hostOnly) {
    _wcAqDrawHostAbsurdBetta(ctx, pl, spec, baseR, tWave, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim);
    return;
  }
  if (spec && (spec.isVipExclusive || spec.isVipCustom) && typeof wcAqDrawVipBetta === 'function') {
    wcAqDrawVipBetta(ctx, pl, spec, baseR, tWave, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim);
    return;
  }

  // Grand Next-Gen 3D Contest Betta Engine:
  // Bigger regal proportions + 3-layer wide billowing silk cloth tail + 2-layer sweeping dorsal/anal
  // + articulated S-curve 3D body + raised metallic scales + glossy dome eye + gill flare!
  var id = spec.id;
  var variant = spec.variant || 'velvet';
  var pal = spec.pal || {
    bodyHi: '#fff7ed', bodyMid: '#dc2626', bodyDark: '#450a0a',
    finBase: '#7f1d1d', finMid: '#dc2626', finBlend: '#f59e0b', finTip: '#fde047',
    ray: 'rgba(255,240,200,0.62)', border: spec.bubbleBorder || '#fde047'
  };
  var crowded = (typeof wcPlayers !== 'undefined' && wcPlayers.length > 16);
  var lowDetail = isLowPower || crowded;
  var phase = noAnim ? 0 : tWave;
  var flareScale = 1 + (flare > 0.1 ? Math.min(1, flare) * 0.16 : 0);

  // Larger majestic show-grade body length (~+12% grander than regular winstreak fish!)
  var L = baseR * 2.50;
  var spine = (typeof wcAqBuildNextGenSpine === 'function')
    ? wcAqBuildNextGenSpine(L, phase)
    : (function() {
        var pts = [];
        var widths = [0.025, 0.145, 0.235, 0.285, 0.295, 0.260, 0.215, 0.165, 0.125, 0.095, 0.080];
        for (var k = 0; k < 11; k++) {
          var u = k / 10;
          pts.push({ x: L * (0.50 - u), y: Math.sin(phase - u * 3.05) * L * (0.014 + Math.pow(u, 1.8) * 0.115), u: u, halfW: L * widths[k], nx: 0, ny: -1 });
        }
        return pts;
      })();
  var tailAnchor = spine[spine.length - 1];

  // Wide grand sweeping tail geometry (~170-178 deg lush silk fan!)
  var tailLen = L * (spec.finStyle === 'halfmoon' ? 1.02 : (spec.finStyle === 'crowntail' ? 0.98 : (spec.finStyle === 'alien' ? 0.90 : 0.96)));
  var tailSpan = spec.finStyle === 'halfmoon' ? Math.PI * 0.98 : (spec.finStyle === 'crowntail' ? Math.PI * 0.96 : (spec.finStyle === 'alien' ? Math.PI * 0.88 : Math.PI * 0.95));
  var strips = lowDetail ? 6 : (spec.finStyle === 'halfmoon' ? 12 : 11);

  var hasNextGenFins = (typeof wcAqDrawNextGenSilkTail === 'function' && typeof wcAqDrawNextGenDorsalAnal === 'function');
  var isTranslucent = !!(spec && spec.translucentFin);

  // 1. Back Silk Tail Veil (Z = -1)
  if (hasNextGenFins && !lowDetail) {
    ctx.save();
    if (isTranslucent) ctx.globalAlpha *= 0.56;
    wcAqDrawNextGenSilkTail(ctx, tailAnchor, tailSpan, tailLen, strips, phase, pal, variant, 0, flareScale);
    ctx.restore();
  }

  // 2. Wide 2-Layer Sweeping Dorsal & Anal Silk Sails
  if (hasNextGenFins) {
    ctx.save();
    if (isTranslucent) ctx.globalAlpha *= 0.68;
    wcAqDrawNextGenDorsalAnal(ctx, spine, L * 1.08, phase, pal, variant, true, flareScale, lowDetail);
    wcAqDrawNextGenDorsalAnal(ctx, spine, L * 1.08, phase, pal, variant, false, flareScale, lowDetail);
    ctx.restore();
  }

  // 3. Long Graceful Flowing Ventral (Pelvic) Ribbon Fins under throat
  var ventAnchor = spine[3];
  var vWave = noAnim ? 0 : Math.sin(phase * 1.25) * L * 0.055;
  ctx.save();
  if (isTranslucent) ctx.globalAlpha *= 0.72;
  ctx.beginPath();
  ctx.moveTo(ventAnchor.x + L * 0.03, ventAnchor.y + ventAnchor.halfW * 0.86);
  ctx.quadraticCurveTo(ventAnchor.x - L * 0.02, ventAnchor.y + L * 0.44, ventAnchor.x - L * 0.16 + vWave, ventAnchor.y + L * 0.62);
  ctx.quadraticCurveTo(ventAnchor.x - L * 0.18, ventAnchor.y + L * 0.34, ventAnchor.x - L * 0.10, ventAnchor.y + ventAnchor.halfW * 0.84);
  ctx.closePath();
  var vg = ctx.createLinearGradient(ventAnchor.x, ventAnchor.y + ventAnchor.halfW, ventAnchor.x - L * 0.14, ventAnchor.y + L * 0.62);
  vg.addColorStop(0, pal.finBase);
  vg.addColorStop(0.55, pal.finMid);
  vg.addColorStop(1, pal.finTip);
  ctx.fillStyle = vg;
  ctx.fill();
  ctx.strokeStyle = pal.ray || 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 0.75;
  ctx.stroke();
  ctx.restore();

  // 4. Primary 3D Pleated Silk Tail + Iridescent Highlight Crest Pass (Sheer Cellophane Veil when translucentFin)
  if (hasNextGenFins) {
    ctx.save();
    if (isTranslucent) ctx.globalAlpha *= 0.70;
    wcAqDrawNextGenSilkTail(ctx, tailAnchor, tailSpan, tailLen, strips, phase, pal, variant, 1, flareScale);
    if (!lowDetail) {
      if (isTranslucent) ctx.globalAlpha *= 0.78;
      wcAqDrawNextGenSilkTail(ctx, tailAnchor, tailSpan * 0.90, tailLen * 0.93, strips, phase, pal, variant, 2, flareScale);
    }
    ctx.restore();
  }

  // Strain-signature shimmering accents layered over the wide 3D silk tail (harmonized if custom tinted!)
  var isTinted = !!spec.isCustomTinted;
  if (!lowDetail) {
    ctx.save();
    if (id === 'avatar_gordon') {
      for (var gi = 0; gi < 11; gi++) {
        var gf = (gi + 0.5) / 11;
        var ga = Math.PI + (gf - 0.5) * tailSpan * 0.86;
        var gd = tailLen * (0.34 + ((gi * 37) % 10) * 0.056) * flareScale;
        var gTwinkle = noAnim ? 0.85 : (0.45 + 0.55 * Math.sin(phase * 1.4 + gi * 1.9));
        ctx.fillStyle = isTinted
          ? wcAqHexAlphaStr((gi % 4 === 0) ? (pal.bodyHi || '#ffffff') : (pal.finTip || '#fde047'), gTwinkle)
          : ((gi % 4 === 0)
            ? ('rgba(253,224,71,' + gTwinkle.toFixed(2) + ')')
            : ('rgba(56,189,248,' + gTwinkle.toFixed(2) + ')'));
        ctx.beginPath();
        ctx.arc(tailAnchor.x + Math.cos(ga) * gd, tailAnchor.y + Math.sin(ga) * gd, Math.max(1.1, L * 0.025), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (id === 'copper_alien') {
      ctx.strokeStyle = 'rgba(2,6,23,0.46)';
      ctx.lineWidth = Math.max(0.8, L * 0.015);
      for (var wr = 1; wr <= 3; wr++) {
        ctx.beginPath();
        ctx.arc(tailAnchor.x, tailAnchor.y, tailLen * (wr * 0.26) * flareScale, Math.PI - tailSpan * 0.45, Math.PI + tailSpan * 0.45);
        ctx.stroke();
      }
    } else if (id === 'multicolor_koi' || id === 'nemo_candy') {
      for (var ki = 0; ki < 6; ki++) {
        var kf = (ki + 0.6) / 6.5;
        var ka = Math.PI + (kf - 0.5) * tailSpan * 0.78;
        var kd = tailLen * (0.38 + (ki % 3) * 0.18) * flareScale;
        ctx.fillStyle = isTinted
          ? wcAqHexAlphaStr((ki % 2 === 0) ? (pal.finTip || '#fde047') : (pal.bodyHi || '#ffffff'), 0.58)
          : ((ki % 2 === 0) ? 'rgba(56,189,248,0.62)' : (id === 'multicolor_koi' ? 'rgba(250,204,21,0.58)' : 'rgba(255,255,255,0.52)'));
        ctx.beginPath();
        ctx.ellipse(tailAnchor.x + Math.cos(ka) * kd, tailAnchor.y + Math.sin(ka) * kd, L * 0.085, L * 0.045, ka, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 5. Flaring Gill Beard ("Ngedok") during Clash!
  if (flare > 0.15 && !isGhost) {
    var gillHead = spine[1];
    ctx.save();
    ctx.globalAlpha = Math.min(1, flare);
    ctx.beginPath();
    ctx.ellipse(gillHead.x + L * 0.02, gillHead.y + L * 0.08, baseR * (0.46 + flare * 0.18), baseR * (0.56 + flare * 0.18), 0.22, 0, Math.PI * 2);
    var gg = ctx.createRadialGradient(gillHead.x, gillHead.y + L * 0.06, 1, gillHead.x, gillHead.y + L * 0.08, baseR * 0.78);
    gg.addColorStop(0, '#090d16'); gg.addColorStop(0.7, '#1e293b'); gg.addColorStop(1, spec.ringCol || '#fe2c55');
    ctx.fillStyle = gg; ctx.fill();
    ctx.strokeStyle = spec.ringCol || '#fde047';
    ctx.lineWidth = Math.max(1.0, baseR * 0.07); ctx.stroke();
    ctx.restore();
  }

  // 6. Articulated 3D S-Curve Body Shell
  var topPts = [];
  var botPts = [];
  for (var si = 0; si < spine.length; si++) {
    var sp = spine[si];
    topPts.push({ x: sp.x + sp.nx * sp.halfW * 0.96, y: sp.y + sp.ny * sp.halfW * 0.96 });
    botPts.push({ x: sp.x - sp.nx * sp.halfW * 1.02, y: sp.y - sp.ny * sp.halfW * 1.02 });
  }
  function traceShowSBody() {
    ctx.beginPath();
    ctx.moveTo(spine[0].x + L * 0.025, spine[0].y);
    for (var ti = 1; ti < topPts.length; ti++) {
      var tpPrev = topPts[ti - 1], tpCur = topPts[ti];
      ctx.quadraticCurveTo(tpPrev.x, tpPrev.y, (tpPrev.x + tpCur.x) * 0.5, (tpPrev.y + tpCur.y) * 0.5);
    }
    ctx.lineTo(topPts[topPts.length - 1].x, topPts[topPts.length - 1].y);
    ctx.lineTo(botPts[botPts.length - 1].x, botPts[botPts.length - 1].y);
    for (var bi = botPts.length - 2; bi >= 0; bi--) {
      var bpPrev = botPts[bi + 1], bpCur = botPts[bi];
      ctx.quadraticCurveTo(bpPrev.x, bpPrev.y, (bpPrev.x + bpCur.x) * 0.5, (bpPrev.y + bpCur.y) * 0.5);
    }
    ctx.closePath();
  }

  var midSp = spine[4];
  var bodyGrad = ctx.createLinearGradient(midSp.x, midSp.y - L * 0.32, midSp.x, midSp.y + L * 0.32);
  bodyGrad.addColorStop(0, pal.bodyHi);
  bodyGrad.addColorStop(0.38, pal.bodyMid);
  bodyGrad.addColorStop(0.84, pal.bodyDark);
  bodyGrad.addColorStop(1, '#040812');
  traceShowSBody();
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Clipped Strain Markings + 3D Shimmering Raised Scales + Wet Specular Gloss + Gill Operculum
  ctx.save();
  traceShowSBody();
  ctx.clip();

  if (id === 'multicolor_koi') {
    ctx.fillStyle = isTinted ? wcAqHexAlphaStr(pal.bodyHi, 0.82) : 'rgba(255,250,245,0.90)';
    ctx.beginPath(); ctx.ellipse(spine[2].x, spine[2].y - L * 0.02, L * 0.19, L * 0.14, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isTinted ? wcAqHexAlphaStr(pal.finMid, 0.85) : 'rgba(220,38,38,0.88)';
    ctx.beginPath(); ctx.ellipse(spine[5].x, spine[5].y - L * 0.04, L * 0.18, L * 0.14, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isTinted ? wcAqHexAlphaStr(pal.finTip, 0.82) : 'rgba(245,158,11,0.86)';
    ctx.beginPath(); ctx.ellipse(spine[7].x, spine[7].y + L * 0.03, L * 0.16, L * 0.12, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isTinted ? wcAqHexAlphaStr(pal.bodyDark, 0.72) : 'rgba(15,23,42,0.80)';
    ctx.beginPath(); ctx.ellipse(spine[8].x, spine[8].y - L * 0.06, L * 0.10, L * 0.08, -0.2, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'nemo_candy') {
    ctx.fillStyle = isTinted ? wcAqHexAlphaStr(pal.finMid, 0.84) : 'rgba(220,38,38,0.88)';
    ctx.beginPath(); ctx.ellipse(spine[3].x, spine[3].y - L * 0.03, L * 0.16, L * 0.13, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isTinted ? wcAqHexAlphaStr(pal.finTip, 0.84) : 'rgba(250,204,21,0.88)';
    ctx.beginPath(); ctx.ellipse(spine[6].x, spine[6].y + L * 0.04, L * 0.18, L * 0.13, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isTinted ? wcAqHexAlphaStr(pal.bodyHi, 0.72) : 'rgba(56,189,248,0.72)';
    ctx.beginPath(); ctx.ellipse(spine[5].x, spine[5].y - L * 0.08, L * 0.12, L * 0.08, 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'tancho_butterfly') {
    ctx.fillStyle = isTinted ? (pal.finMid || '#dc2626') : '#dc2626';
    ctx.beginPath(); ctx.ellipse(spine[2].x + L * 0.03, spine[2].y - L * 0.06, L * 0.14, L * 0.10, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isTinted ? wcAqHexAlphaStr(pal.finTip, 0.36) : 'rgba(245,158,11,0.36)';
    ctx.beginPath(); ctx.ellipse(spine[8].x, spine[8].y, L * 0.22, L * 0.14, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'copper_alien') {
    var maskG = ctx.createLinearGradient(spine[3].x, 0, spine[0].x + L * 0.05, 0);
    maskG.addColorStop(0, 'rgba(2,6,23,0)');
    maskG.addColorStop(0.55, 'rgba(2,6,23,0.34)');
    maskG.addColorStop(1, 'rgba(2,6,23,0.64)');
    ctx.fillStyle = maskG;
    ctx.fillRect(spine[3].x, -L * 0.4, L * 0.6, L * 0.8);
  }

  // Live 3D Shimmering Overlapping Scales following the animated S-curve (backward-curved PI*0.52..1.48!)
  if (!lowDetail) {
    var isHeavyArmor = (id === 'black_samurai' || id === 'copper_alien' || id === 'avatar_gordon');
    var scaleRows = isHeavyArmor ? [-0.48, -0.16, 0.16, 0.48] : [-0.34, 0.0, 0.34];
    for (var sci = 3; sci < spine.length - 1; sci++) {
      var scSp = spine[sci];
      var glint = noAnim ? 0.72 : (0.45 + 0.55 * Math.sin(phase * 0.9 - sci * 0.55));
      for (var srIdx = 0; srIdx < scaleRows.length; srIdx++) {
        var sx = scSp.x + ((srIdx % 2) * L * 0.032);
        var sy = scSp.y + scaleRows[srIdx] * scSp.halfW * 1.12;
        var sr = Math.max(1.8, scSp.halfW * (isHeavyArmor ? 0.36 : 0.28));
        ctx.beginPath();
        ctx.arc(sx, sy, sr, Math.PI * 0.52, Math.PI * 1.48);
        if (id === 'black_samurai') {
          if (srIdx <= 2) {
            ctx.fillStyle = isTinted
              ? wcAqHexAlphaStr(pal.finTip || pal.bodyHi, 0.42 + glint * 0.42)
              : ('rgba(248,250,252,' + (0.42 + glint * 0.46).toFixed(2) + ')');
            ctx.fill();
            ctx.strokeStyle = 'rgba(15,23,42,0.62)'; ctx.lineWidth = 0.85; ctx.stroke();
          }
        } else if (id === 'avatar_gordon') {
          if ((sci + srIdx) % 2 === 0) {
            ctx.fillStyle = isTinted
              ? wcAqHexAlphaStr(((sci + srIdx) % 4 === 0) ? (pal.finTip || '#ffffff') : (pal.finMid || '#38bdf8'), 0.40 + glint * 0.42)
              : (((sci + srIdx) % 4 === 0)
                ? ('rgba(56,189,248,' + (0.45 + glint * 0.45).toFixed(2) + ')')
                : ('rgba(45,212,191,' + (0.35 + glint * 0.40).toFixed(2) + ')'));
            ctx.fill();
          }
          ctx.strokeStyle = isTinted ? wcAqHexAlphaStr(pal.finTip, 0.32) : 'rgba(56,189,248,0.34)'; ctx.lineWidth = 0.72; ctx.stroke();
        } else if (id === 'copper_alien') {
          ctx.fillStyle = isTinted
            ? wcAqHexAlphaStr(((sci + srIdx) % 3 === 0) ? (pal.finTip || '#f59e0b') : (pal.finMid || '#34d399'), 0.30 + glint * 0.34)
            : (((sci + srIdx) % 3 === 0)
              ? ('rgba(245,158,11,' + (0.28 + glint * 0.30).toFixed(2) + ')')
              : ('rgba(52,211,153,' + (0.32 + glint * 0.35).toFixed(2) + ')'));
          ctx.fill();
          ctx.strokeStyle = 'rgba(2,6,23,0.58)'; ctx.lineWidth = 0.85; ctx.stroke();
        } else if (id === 'multicolor_koi') {
          if ((sci + srIdx) % 3 === 0) {
            ctx.fillStyle = isTinted
              ? wcAqHexAlphaStr(pal.finTip || pal.bodyHi, 0.44 + glint * 0.36)
              : ('rgba(56,189,248,' + (0.48 + glint * 0.36).toFixed(2) + ')');
            ctx.fill();
          }
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.18 + glint * 0.16).toFixed(2) + ')';
          ctx.lineWidth = 0.7; ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.16 + glint * 0.18).toFixed(2) + ')';
          ctx.lineWidth = 0.72; ctx.stroke();
        }
      }
    }
  }

  // Wet 3D dorsal specular gloss strip along upper spine
  ctx.beginPath();
  for (var hi = 1; hi < spine.length - 1; hi++) {
    var hx = spine[hi].x, hy = spine[hi].y - spine[hi].halfW * 0.54;
    if (hi === 1) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.48)';
  ctx.lineWidth = Math.max(1.8, L * 0.072);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Ventral aquatic bounce light
  ctx.beginPath();
  for (var vi = 2; vi < spine.length - 2; vi++) {
    var vx = spine[vi].x, vy = spine[vi].y + spine[vi].halfW * 0.70;
    if (vi === 2) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
  }
  ctx.strokeStyle = 'rgba(186,230,253,0.28)';
  ctx.lineWidth = Math.max(1.4, L * 0.056);
  ctx.stroke();

  // Curved 3D gill operculum contour + metallic rim
  var gillSp = spine[2];
  ctx.strokeStyle = 'rgba(3,8,18,0.52)';
  ctx.lineWidth = Math.max(1.1, L * 0.034);
  ctx.beginPath();
  ctx.arc(gillSp.x + L * 0.03, gillSp.y + L * 0.02, gillSp.halfW * 0.84, Math.PI * 0.62, Math.PI * 1.32);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.30)';
  ctx.lineWidth = Math.max(0.65, L * 0.016);
  ctx.beginPath();
  ctx.arc(gillSp.x + L * 0.045, gillSp.y + L * 0.02, gillSp.halfW * 0.82, Math.PI * 0.66, Math.PI * 1.28);
  ctx.stroke();
  ctx.restore();

  // Crisp studio body outline
  traceShowSBody();
  ctx.strokeStyle = isSafeState ? '#4ade80' : (flare > 0.4 ? '#fe2c55' : (pal.finRim ? pal.finTip : 'rgba(255,255,255,0.38)'));
  ctx.lineWidth = Math.max(0.95, baseR * 0.065);
  ctx.stroke();

  // 7. Glossy 3D Dome Eyeball on articulated head
  var headSp = spine[1];
  var ex = headSp.x + L * 0.014;
  var ey = headSp.y - headSp.halfW * 0.24;
  var er = Math.max(2.3, L * 0.058);
  var eyeOuter = (id === 'copper_alien') ? '#10b981'
    : ((id === 'avatar_gordon' || id === 'black_orchid') ? '#38bdf8' : (pal.finTip || '#f59e0b'));
  _wcAq3DEye(ctx, ex, ey, er, eyeOuter, '#ffffff');

  // 8. Animated 3D Pectoral Fin (Giant 2-Layer Ruffled Silk Dumbo Ear vs Translucent 3D Silk Fan)
  var pecAnchor = spine[2];
  var pecRot = noAnim ? 0 : Math.sin(phase * 1.15) * (spec.dumbo ? 0.26 : 0.34);
  ctx.save();
  ctx.translate(pecAnchor.x - L * 0.02, pecAnchor.y + pecAnchor.halfW * 0.48);
  ctx.rotate(pecRot);
  if (spec.dumbo) {
    // Back depth veil of Giant Dumbo Ear
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-L * 0.08, -L * 0.18, -L * 0.56, -L * 0.14, -L * 0.52, L * 0.22);
    ctx.bezierCurveTo(-L * 0.36, L * 0.42, -L * 0.08, L * 0.32, 0, L * 0.06);
    ctx.closePath();
    ctx.fillStyle = 'rgba(233,213,255,0.48)';
    ctx.fill();
    // Primary ruffled pearlescent white Dumbo Ear wing + fine rays
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-L * 0.06, -L * 0.14, -L * 0.48, -L * 0.08, -L * 0.46, L * 0.20);
    ctx.bezierCurveTo(-L * 0.30, L * 0.36, -L * 0.06, L * 0.26, 0, L * 0.05);
    ctx.closePath();
    var dgEar = ctx.createRadialGradient(0, 0, L * 0.03, -L * 0.22, L * 0.10, L * 0.50);
    dgEar.addColorStop(0, 'rgba(255,255,255,0.96)');
    dgEar.addColorStop(0.62, 'rgba(243,232,255,0.88)');
    dgEar.addColorStop(1, 'rgba(192,132,252,0.58)');
    ctx.fillStyle = dgEar; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = Math.max(0.85, L * 0.018); ctx.stroke();
    ctx.strokeStyle = 'rgba(147,51,234,0.34)'; ctx.lineWidth = 0.65;
    for (var erIdx = 0; erIdx < 5; erIdx++) {
      var eu = erIdx / 4;
      ctx.beginPath(); ctx.moveTo(0, L * 0.02); ctx.lineTo(-L * (0.42 - eu * 0.12), L * (-0.04 + eu * 0.28)); ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-L * 0.09, -L * 0.05, -L * 0.28, L * 0.03, -L * 0.25, L * 0.19);
    ctx.bezierCurveTo(-L * 0.13, L * 0.24, -L * 0.03, L * 0.15, 0, L * 0.04);
    ctx.closePath();
    var pgFan = ctx.createRadialGradient(0, L * 0.02, L * 0.02, -L * 0.13, L * 0.10, L * 0.28);
    pgFan.addColorStop(0, 'rgba(255,255,255,0.62)');
    pgFan.addColorStop(1, 'rgba(255,255,255,0.16)');
    ctx.fillStyle = pgFan; ctx.fill();
    ctx.strokeStyle = pal.ray || 'rgba(255,255,255,0.52)'; ctx.lineWidth = 0.7; ctx.stroke();
  }
  ctx.restore();

  // 9. Floating Crystal Glass Bubble Avatar (automatically respects "Foto di Ikan Akuarium" toggle!)
  if (typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) {
    if (typeof wcAqDrawCrystalAvatarBubble === 'function') {
      var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
      var bubPal = { border: spec.bubbleBorder, finTip: spec.ringCol, bodyMid: spec.tagBg };
      wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, L * 0.08, -L * 0.56 + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 1), isKingPlayer, isLowPower);
    }
  }
}

window.WC_AQ_SHOW_SPECS = WC_AQ_SHOW_SPECS;
window.WC_AQ_HOST_SPECS = WC_AQ_HOST_SPECS;
window.wcAqIsHostUser = wcAqIsHostUser;
window.wcAqGetUserShowSpec = wcAqGetUserShowSpec;
window.wcAqSetShowColorTint = wcAqSetShowColorTint;
window.wcAqClearShowColorTint = wcAqClearShowColorTint;
window.wcAqHasShowColorTint = wcAqHasShowColorTint;
window.wcAqOnMatchCompleted = wcAqOnMatchCompleted;
window.wcAqGetUserShowMatchesLeft = wcAqGetUserShowMatchesLeft;
window.wcAqCalcGiftMatchGrant = wcAqCalcGiftMatchGrant;
window.wcAqGetUnlimitedSessionCoinThreshold = wcAqGetUnlimitedSessionCoinThreshold;
window.wcAqSetHostBettaPref = wcAqSetHostBettaPref;
window.wcAqClearHostBettaPref = wcAqClearHostBettaPref;
window.wcAqClearUserShowBetta = wcAqClearUserShowBetta;
window.wcAqTryHandleShowBettaCommand = wcAqTryHandleShowBettaCommand;
window.wcAqHandleGiftEvent = wcAqHandleGiftEvent;
window.wcAqHandleLikeEvent = wcAqHandleLikeEvent;
window.wcAqDrawShowGradeBetta = wcAqDrawShowGradeBetta;
