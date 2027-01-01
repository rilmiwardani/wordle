// ============================================================
// WORD CLASH AKUARIUM — PERMANENT VIP MEMBER CUSTOM 3D BETTA SYSTEM
// Exclusive 3D VIP fish skins + 3D Custom VIP Builder + @username persistence
// ============================================================

var WC_AQ_VIP_MEMBERS_KEY = 'wc_aq_vip_members_v1';
var wcAqVipMembers = {};
var wcAqVipTempBypass = {}; // session-only bypass when VIP temporarily changes color
var _wcVipPreviewRaf = null;
var _wcVipEditingKey = '';

// 7 Exclusive 3D VIP-Only Starter Fish Skins (never rolled in regular Gacha!)
var WC_AQ_VIP_SPECS = {
  vip_imperial_dragon: {
    id: 'vip_imperial_dragon',
    isVipExclusive: true,
    label: 'Naga Emas Imperial 3D',
    shortLabel: 'NAGA IMPERIAL',
    finStyle: 'halfmoon',
    variant: 'dragon',
    dumbo: false,
    scale: 1.24,
    accessory: 'horns',
    nameplatePad: 12,
    tagBg: '#7f1d1d',
    tagFg: '#fef08a',
    ringCol: '#f59e0b',
    bubbleBorder: '#fde047',
    pal: {
      bodyHi: '#fef08a', bodyMid: '#b91c1c', bodyDark: '#450a0a',
      finBase: '#450a0a', finMid: '#dc2626', finBlend: '#f59e0b', finTip: '#fef08a',
      spot: '#fde047', spot2: '#7f1d1d', finRim: true, isTriTone: true,
      ray: 'rgba(254,240,138,0.78)', border: '#fde047'
    }
  },
  vip_seraphim: {
    id: 'vip_seraphim',
    isVipExclusive: true,
    label: 'Malaikat Seraphim 3D',
    shortLabel: 'SERAPHIM 3D',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: true,
    scale: 1.22,
    accessory: 'wings_halo',
    nameplatePad: 12,
    tagBg: '#0369a1',
    tagFg: '#fef9c3',
    ringCol: '#38bdf8',
    bubbleBorder: '#fef08a',
    pal: {
      bodyHi: '#ffffff', bodyMid: '#f1f5f9', bodyDark: '#7dd3fc',
      finBase: '#38bdf8', finMid: '#e0f2fe', finBlend: '#fef9c3', finTip: '#ffffff',
      spot: '#fde047', spot2: '#bae6fd', finRim: false, isTriTone: true,
      ray: 'rgba(254,240,138,0.72)', border: '#fde047'
    }
  },
  vip_cyber_titan: {
    id: 'vip_cyber_titan',
    isVipExclusive: true,
    label: 'Titanium Cyber Armor 3D',
    shortLabel: 'CYBER TITAN',
    finStyle: 'hmpk',
    variant: 'dragon',
    dumbo: false,
    scale: 1.20,
    accessory: 'visor',
    nameplatePad: 11,
    tagBg: '#0f172a',
    tagFg: '#25f4ee',
    ringCol: '#25f4ee',
    bubbleBorder: '#25f4ee',
    pal: {
      bodyHi: '#cbd5e1', bodyMid: '#334155', bodyDark: '#0f172a',
      finBase: '#0f172a', finMid: '#1e293b', finBlend: '#0ea5e9', finTip: '#25f4ee',
      spot: '#25f4ee', spot2: '#f59e0b', finRim: true, isTriTone: true,
      ray: 'rgba(37,244,238,0.82)', border: '#25f4ee'
    }
  },
  vip_royal_phoenix: {
    id: 'vip_royal_phoenix',
    isVipExclusive: true,
    label: 'Phoenix Api Abadi 3D',
    shortLabel: 'ROYAL PHOENIX',
    finStyle: 'crowntail',
    variant: 'phoenix',
    dumbo: false,
    scale: 1.24,
    accessory: 'crown_embers',
    nameplatePad: 12,
    tagBg: '#9a3412',
    tagFg: '#fef08a',
    ringCol: '#fb923c',
    bubbleBorder: '#fde047',
    pal: {
      bodyHi: '#fef08a', bodyMid: '#ea580c', bodyDark: '#431407',
      finBase: '#450a0a', finMid: '#dc2626', finBlend: '#f97316', finTip: '#fef08a',
      spot: '#fde047', spot2: '#dc2626', finRim: false, isTriTone: true,
      ray: 'rgba(254,240,138,0.86)', border: '#fde047'
    }
  },
  vip_ferrari_dragon: {
    id: 'vip_ferrari_dragon',
    isVipExclusive: true,
    vipAttackStyle: 'dragon_fire',
    label: 'Naga Timur & Pintu Ferrari 3D (Jumbo)',
    shortLabel: 'NAGA FERRARI',
    finStyle: 'halfmoon',
    variant: 'dragon',
    dumbo: false,
    scale: 1.52,
    accessory: 'none',
    nameplatePad: 18,
    tagBg: '#991b1b',
    tagFg: '#fef08a',
    ringCol: '#f59e0b',
    bubbleBorder: '#facc15',
    pal: {
      bodyHi: '#ef4444', bodyMid: '#c81e1e', bodyDark: '#450a0a',
      finBase: '#7f1d1d', finMid: '#dc2626', finBlend: '#f59e0b', finTip: '#fef08a',
      spot: '#facc15', spot2: '#7f1d1d', finRim: true, isTriTone: true,
      ray: 'rgba(254,240,138,0.82)', border: '#facc15'
    }
  },
  vip_squid_3d: {
    id: 'vip_squid_3d',
    isVipExclusive: true,
    vipAttackStyle: 'squid_ink',
    label: 'Cumi-Cumi 3D Realistis',
    shortLabel: 'CUMI-CUMI 3D',
    finStyle: 'hmpk',
    variant: 'velvet',
    dumbo: false,
    scale: 1.18,
    accessory: 'none',
    nameplatePad: 11,
    tagBg: '#831843',
    tagFg: '#bae6fd',
    ringCol: '#25f4ee',
    bubbleBorder: '#25f4ee',
    pal: {
      bodyHi: '#fff1f2', bodyMid: '#f472b6', bodyDark: '#4c0519',
      finBase: '#9d174d', finMid: '#f472b6', finBlend: '#fbcfe8', finTip: '#25f4ee',
      spot: '#25f4ee', spot2: '#be185d', finRim: false, isTriTone: true,
      ray: 'rgba(255,241,242,0.75)', border: '#25f4ee'
    }
  },
  vip_puffer_3d: {
    id: 'vip_puffer_3d',
    isVipExclusive: true,
    vipAttackStyle: 'puffer_puff',
    label: 'Ikan Buntal 3D Realistis',
    shortLabel: 'BUNTAL PUFF',
    finStyle: 'hmpk',
    variant: 'velvet',
    dumbo: false,
    scale: 1.16,
    accessory: 'none',
    nameplatePad: 14,
    tagBg: '#785a28',
    tagFg: '#fef9c3',
    ringCol: '#f5d98c',
    bubbleBorder: '#fef08a',
    pal: {
      bodyHi: '#f5d98c', bodyMid: '#c99b49', bodyDark: '#3b2b12',
      finBase: '#785a28', finMid: '#c99b49', finBlend: '#f5d98c', finTip: '#fffdf5',
      spot: '#5c4019', spot2: '#fffdf5', finRim: false, isTriTone: false,
      ray: 'rgba(254,243,199,0.70)', border: '#fef08a'
    }
  },
  vip_sakura_jellyfish: {
    id: 'vip_sakura_jellyfish',
    isVipExclusive: true,
    label: 'Ubur-Ubur Sakura Kristal 3D',
    shortLabel: 'SAKURA JELLY',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: false,
    scale: 1.24,
    accessory: 'none',
    nameplatePad: 15,
    tagBg: '#be185d',
    tagFg: '#fff1f2',
    ringCol: '#f472b6',
    bubbleBorder: '#fbcfe8',
    pal: {
      bodyHi: '#fff5f7', bodyMid: '#f9a8d4', bodyDark: '#be185d',
      finBase: '#fce7f3', finMid: '#f472b6', finBlend: '#fbcfe8', finTip: '#ffffff',
      spot: '#fbcfe8', spot2: '#db2777', finRim: true, isTriTone: true,
      ray: 'rgba(255,241,242,0.82)', border: '#fbcfe8'
    }
  },
  vip_butterfly_goldfish: {
    id: 'vip_butterfly_goldfish',
    isVipExclusive: true,
    label: 'Mas Koki Butterfly Veil 3D',
    shortLabel: 'KOKI BUTTERFLY',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: false,
    scale: 1.26,
    accessory: 'none',
    nameplatePad: 14,
    tagBg: '#e11d48',
    tagFg: '#fff7ed',
    ringCol: '#fb7185',
    bubbleBorder: '#fed7aa',
    pal: {
      bodyHi: '#ffffff', bodyMid: '#fda4af', bodyDark: '#e11d48',
      finBase: '#fff1f2', finMid: '#fda4af', finBlend: '#fed7aa', finTip: '#ffffff',
      spot: '#fb7185', spot2: '#f97316', finRim: true, isTriTone: true,
      ray: 'rgba(255,247,237,0.84)', border: '#fecdd3'
    }
  },
  vip_crystal_seahorse: {
    id: 'vip_crystal_seahorse',
    isVipExclusive: true,
    label: 'Kuda Laut Kristal 3D',
    shortLabel: 'KUDA LAUT',
    finStyle: 'halfmoon',
    variant: 'velvet',
    dumbo: false,
    scale: 1.16,
    accessory: 'none',
    nameplatePad: 15,
    tagBg: '#9d174d',
    tagFg: '#fef3c7',
    ringCol: '#f4b6a6',
    bubbleBorder: '#fde68a',
    pal: {
      bodyHi: '#fff7ed', bodyMid: '#f4b6a6', bodyDark: '#9d174d',
      finBase: '#fde2d4', finMid: '#f9a8d4', finBlend: '#e9d5ff', finTip: '#ffffff',
      spot: '#fde68a', spot2: '#d8b4fe', finRim: true, isTriTone: true,
      ray: 'rgba(254,243,199,0.82)', border: '#fde68a'
    }
  },
  vip_veil_angelfish: {
    id: 'vip_veil_angelfish',
    isVipExclusive: true,
    label: 'Manfish Veil Platinum 3D',
    shortLabel: 'MANFISH VEIL',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: false,
    scale: 1.32,
    accessory: 'none',
    nameplatePad: 15,
    tagBg: '#0f766e',
    tagFg: '#f0fdfa',
    ringCol: '#5eead4',
    bubbleBorder: '#bae6fd',
    pal: {
      bodyHi: '#ffffff', bodyMid: '#e0f2fe', bodyDark: '#0f766e',
      finBase: '#f0fdfa', finMid: '#99f6e4', finBlend: '#bae6fd', finTip: '#ffffff',
      spot: '#5eead4', spot2: '#38bdf8', finRim: true, isTriTone: true,
      ray: 'rgba(240,253,250,0.86)', border: '#99f6e4'
    }
  },
  vip_sea_angel: {
    id: 'vip_sea_angel',
    isVipExclusive: true,
    label: 'Malaikat Laut Clione 3D',
    shortLabel: 'SEA ANGEL',
    finStyle: 'halfmoon',
    variant: 'velvet',
    dumbo: false,
    scale: 1.12,
    accessory: 'none',
    nameplatePad: 14,
    tagBg: '#0284c7',
    tagFg: '#f0f9ff',
    ringCol: '#7dd3fc',
    bubbleBorder: '#fbcfe8',
    pal: {
      bodyHi: '#f0f9ff', bodyMid: '#bae6fd', bodyDark: '#0284c7',
      finBase: '#e0f2fe', finMid: '#7dd3fc', finBlend: '#fbcfe8', finTip: '#ffffff',
      spot: '#fb7185', spot2: '#f43f5e', finRim: true, isTriTone: true,
      ray: 'rgba(255,255,255,0.88)', border: '#bae6fd'
    }
  },
  vip_butterfly_koi_3d: {
    id: 'vip_butterfly_koi_3d',
    isVipExclusive: true,
    label: 'Koi Kupu-Kupu Sutra 3D',
    shortLabel: 'KOI SUTRA',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: true,
    scale: 1.40,
    accessory: 'none',
    nameplatePad: 15,
    tagBg: '#be123c',
    tagFg: '#fef3c7',
    ringCol: '#fb7185',
    bubbleBorder: '#fde68a',
    pal: {
      bodyHi: '#ffffff', bodyMid: '#fb7185', bodyDark: '#9f1239',
      finBase: '#fff1f2', finMid: '#fda4af', finBlend: '#fde68a', finTip: '#ffffff',
      spot: '#f59e0b', spot2: '#e11d48', finRim: true, isTriTone: true,
      ray: 'rgba(254,243,199,0.86)', border: '#fde68a'
    }
  },
  vip_aurora_guppy_3d: {
    id: 'vip_aurora_guppy_3d',
    isVipExclusive: true,
    label: 'Guppy Aurora Ribbon 3D',
    shortLabel: 'GUPPY AURORA',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: false,
    scale: 1.16,
    accessory: 'none',
    nameplatePad: 15,
    tagBg: '#0e7490',
    tagFg: '#fdf2f8',
    ringCol: '#67e8f9',
    bubbleBorder: '#f5d0fe',
    pal: {
      bodyHi: '#f0fdfa', bodyMid: '#67e8f9', bodyDark: '#0e7490',
      finBase: '#cffafe', finMid: '#67e8f9', finBlend: '#f472b6', finTip: '#fae8ff',
      spot: '#f472b6', spot2: '#38bdf8', finRim: true, isTriTone: true,
      ray: 'rgba(255,255,255,0.88)', border: '#f5d0fe'
    }
  },
  vip_rose_lionfish_3d: {
    id: 'vip_rose_lionfish_3d',
    isVipExclusive: true,
    label: 'Lionfish Sutra Mawar 3D',
    shortLabel: 'LIONFISH ROSE',
    finStyle: 'crowntail',
    variant: 'phoenix',
    dumbo: false,
    scale: 1.36,
    accessory: 'none',
    nameplatePad: 17,
    tagBg: '#881337',
    tagFg: '#ffe4e6',
    ringCol: '#fda4af',
    bubbleBorder: '#fecdd3',
    pal: {
      bodyHi: '#fff1f2', bodyMid: '#e11d48', bodyDark: '#4c0519',
      finBase: '#ffe4e6', finMid: '#fb7185', finBlend: '#fde68a', finTip: '#ffffff',
      spot: '#881337', spot2: '#fde68a', finRim: true, isTriTone: true,
      ray: 'rgba(255,228,230,0.86)', border: '#fecdd3'
    }
  },
  vip_crystal_manta_3d: {
    id: 'vip_crystal_manta_3d',
    isVipExclusive: true,
    label: 'Pari Manta Kristal 3D (Jumbo)',
    shortLabel: 'MANTA JUMBO',
    finStyle: 'halfmoon',
    variant: 'butterfly',
    dumbo: false,
    scale: 1.50,
    accessory: 'none',
    nameplatePad: 22,
    tagBg: '#0369a1',
    tagFg: '#f0f9ff',
    ringCol: '#38bdf8',
    bubbleBorder: '#bae6fd',
    pal: {
      bodyHi: '#f0f9ff', bodyMid: '#38bdf8', bodyDark: '#0c4a6e',
      finBase: '#e0f2fe', finMid: '#38bdf8', finBlend: '#a5f3fc', finTip: '#ffffff',
      spot: '#ffffff', spot2: '#0284c7', finRim: true, isTriTone: true,
      ray: 'rgba(224,242,254,0.88)', border: '#bae6fd'
    }
  },
  vip_platinum_arowana_3d: {
    id: 'vip_platinum_arowana_3d',
    isVipExclusive: true,
    label: 'Arwana Platinum Sutra 3D (Jumbo)',
    shortLabel: 'ARWANA JUMBO',
    finStyle: 'halfmoon',
    variant: 'dragon',
    dumbo: false,
    scale: 1.48,
    accessory: 'none',
    nameplatePad: 21,
    tagBg: '#92400e',
    tagFg: '#fef9c3',
    ringCol: '#fde047',
    bubbleBorder: '#fef08a',
    pal: {
      bodyHi: '#ffffff', bodyMid: '#e2e8f0', bodyDark: '#64748b',
      finBase: '#fef3c7', finMid: '#fde047', finBlend: '#f59e0b', finTip: '#ffffff',
      spot: '#fde047', spot2: '#94a3b8', finRim: true, isTriTone: true,
      ray: 'rgba(254,249,195,0.88)', border: '#fef08a'
    }
  },
  vip_sakura_beluga_3d: {
    id: 'vip_sakura_beluga_3d',
    isVipExclusive: true,
    label: 'Paus Beluga Sakura 3D (Jumbo)',
    shortLabel: 'BELUGA JUMBO',
    finStyle: 'halfmoon',
    variant: 'velvet',
    dumbo: false,
    scale: 1.52,
    accessory: 'none',
    nameplatePad: 22,
    tagBg: '#be185d',
    tagFg: '#fff1f2',
    ringCol: '#fbcfe8',
    bubbleBorder: '#fce7f3',
    pal: {
      bodyHi: '#ffffff', bodyMid: '#fce7f3', bodyDark: '#db2777',
      finBase: '#fff1f2', finMid: '#fbcfe8', finBlend: '#e0f2fe', finTip: '#ffffff',
      spot: '#f9a8d4', spot2: '#7dd3fc', finRim: true, isTriTone: true,
      ray: 'rgba(255,255,255,0.88)', border: '#fbcfe8'
    }
  },
  vip_nemo_anemone_3d: {
    id: 'vip_nemo_anemone_3d',
    isVipExclusive: true,
    label: 'Ikan Nemo Anemon 3D',
    shortLabel: 'NEMO ANEMON',
    finStyle: 'hmpk',
    variant: 'velvet',
    dumbo: false,
    scale: 1.24,
    accessory: 'none',
    nameplatePad: 15,
    tagBg: '#ea580c',
    tagFg: '#ffffff',
    ringCol: '#fb923c',
    bubbleBorder: '#fed7aa',
    pal: {
      bodyHi: '#ffedd5', bodyMid: '#f97316', bodyDark: '#c2410c',
      finBase: '#ea580c', finMid: '#fb923c', finBlend: '#ffffff', finTip: '#0f172a',
      spot: '#ffffff', spot2: '#f472b6', finRim: true, isTriTone: true,
      ray: 'rgba(255,237,213,0.82)', border: '#fed7aa'
    }
  },
  vip_sakura_axolotl_3d: {
    id: 'vip_sakura_axolotl_3d',
    isVipExclusive: true,
    label: 'Axolotl Sakura 3D (Insang Berkedut + Menguap)',
    shortLabel: 'AXOLOTL SAKURA',
    finStyle: 'halfmoon',
    variant: 'velvet',
    dumbo: false,
    scale: 1.32,
    accessory: 'none',
    nameplatePad: 15,
    tagBg: '#db2777',
    tagFg: '#fff1f2',
    ringCol: '#f472b6',
    bubbleBorder: '#fbcfe8',
    pal: {
      bodyHi: '#ffffff', bodyMid: '#fce7f3', bodyDark: '#f472b6',
      finBase: '#fbcfe8', finMid: '#f472b6', finBlend: '#ec4899', finTip: '#ffffff',
      spot: '#ec4899', spot2: '#db2777', finRim: true, isTriTone: true,
      ray: 'rgba(255,241,242,0.84)', border: '#fbcfe8'
    }
  },
  vip_dumbo_octopus_3d: {
    id: 'vip_dumbo_octopus_3d',
    isVipExclusive: true,
    label: 'Gurita Dumbo Pastel 3D (Kepak Kuping + Rok Jeli)',
    shortLabel: 'GURITA DUMBO',
    finStyle: 'halfmoon',
    variant: 'velvet',
    dumbo: true,
    scale: 1.24,
    accessory: 'none',
    nameplatePad: 16,
    tagBg: '#9333ea',
    tagFg: '#faf5ff',
    ringCol: '#d8b4fe',
    bubbleBorder: '#f5d0fe',
    pal: {
      bodyHi: '#fff5f7', bodyMid: '#e9d5ff', bodyDark: '#a855f7',
      finBase: '#f3e8ff', finMid: '#f9a8d4', finBlend: '#d8b4fe', finTip: '#ffffff',
      spot: '#fb7185', spot2: '#c084fc', finRim: true, isTriTone: true,
      ray: 'rgba(255,255,255,0.86)', border: '#f5d0fe'
    }
  },
  vip_pearl_turtle_3d: {
    id: 'vip_pearl_turtle_3d',
    isVipExclusive: true,
    label: 'Bayi Penyu Mutiara 3D (Kepak Dayung + Berkedip)',
    shortLabel: 'BAYI PENYU',
    finStyle: 'halfmoon',
    variant: 'dragon',
    dumbo: false,
    scale: 1.34,
    accessory: 'none',
    nameplatePad: 16,
    tagBg: '#0f766e',
    tagFg: '#f0fdfa',
    ringCol: '#5eead4',
    bubbleBorder: '#99f6e4',
    pal: {
      bodyHi: '#f0fdfa', bodyMid: '#2dd4bf', bodyDark: '#0f766e',
      finBase: '#ccfbf1', finMid: '#5eead4', finBlend: '#fde68a', finTip: '#ffffff',
      spot: '#fde68a', spot2: '#115e59', finRim: true, isTriTone: true,
      ray: 'rgba(240,253,250,0.84)', border: '#99f6e4'
    }
  },
  vip_polka_boxfish_3d: {
    id: 'vip_polka_boxfish_3d',
    isVipExclusive: true,
    label: 'Ikan Kotak Polkadot 3D (Bentuk Dadu + Kissy Lips)',
    shortLabel: 'KOTAK POLKADOT',
    finStyle: 'hmpk',
    variant: 'velvet',
    dumbo: false,
    scale: 1.18,
    accessory: 'none',
    nameplatePad: 14,
    tagBg: '#ca8a04',
    tagFg: '#fef9c3',
    ringCol: '#facc15',
    bubbleBorder: '#fef08a',
    pal: {
      bodyHi: '#fef9c3', bodyMid: '#facc15', bodyDark: '#ca8a04',
      finBase: '#fef08a', finMid: '#fde047', finBlend: '#ffffff', finTip: '#ffffff',
      spot: '#713f12', spot2: '#ffffff', finRim: true, isTriTone: false,
      ray: 'rgba(255,255,255,0.82)', border: '#fef08a'
    }
  },
  vip_mochi_ranchu_3d: {
    id: 'vip_mochi_ranchu_3d',
    isVipExclusive: true,
    label: 'Ranchu Mochi Pipi Tembem 3D (Goyang Gemoy)',
    shortLabel: 'RANCHU MOCHI',
    finStyle: 'halfmoon',
    variant: 'velvet',
    dumbo: false,
    scale: 1.22,
    accessory: 'none',
    nameplatePad: 14,
    tagBg: '#e11d48',
    tagFg: '#fff1f2',
    ringCol: '#fda4af',
    bubbleBorder: '#fecdd3',
    pal: {
      bodyHi: '#ffffff', bodyMid: '#ffe4e6', bodyDark: '#fb7185',
      finBase: '#fff1f2', finMid: '#fda4af', finBlend: '#fecdd3', finTip: '#ffffff',
      spot: '#f43f5e', spot2: '#fda4af', finRim: true, isTriTone: true,
      ray: 'rgba(255,241,242,0.86)', border: '#fecdd3'
    }
  },
  vip_patrick_star_3d: {
    id: 'vip_patrick_star_3d',
    isVipExclusive: true,
    label: 'Patrick Star 3D (Bikini Bottom)',
    shortLabel: 'PATRICK 3D',
    finStyle: 'halfmoon',
    variant: 'velvet',
    dumbo: false,
    scale: 1.38,
    accessory: 'none',
    nameplatePad: 18,
    tagBg: '#db2777',
    tagFg: '#fef08a',
    ringCol: '#a3e635',
    bubbleBorder: '#f472b6',
    pal: {
      bodyHi: '#ffb3c1', bodyMid: '#f48c9e', bodyDark: '#be185d',
      finBase: '#84cc16', finMid: '#a3e635', finBlend: '#a855f7', finTip: '#fde047',
      spot: '#e11d48', spot2: '#9333ea', finRim: true, isTriTone: true,
      ray: 'rgba(255,228,230,0.84)', border: '#f472b6'
    }
  },
  vip_moon_jellyfish_3d: {
    id: 'vip_moon_jellyfish_3d',
    isVipExclusive: true,
    isJellyfish: true,
    label: 'Ubur-Ubur Bulan Kristal 3D (Aurelia)',
    shortLabel: 'UBUR BULAN 3D',
    finStyle: 'halfmoon',
    variant: 'velvet',
    dumbo: false,
    scale: 1.28,
    accessory: 'none',
    nameplatePad: 15,
    tagBg: '#0369a1',
    tagFg: '#f0f9ff',
    ringCol: '#7dd3fc',
    bubbleBorder: '#bae6fd',
    pal: {
      bodyHi: '#f0f9ff', bodyMid: '#7dd3fc', bodyDark: '#0369a1',
      finBase: '#0284c7', finMid: '#7dd3fc', finBlend: '#e0f2fe', finTip: '#ffffff',
      spot: '#e0f2fe', spot2: '#38bdf8', finRim: true, isTriTone: true,
      ray: 'rgba(224,242,254,0.82)', border: '#bae6fd'
    }
  },
  vip_golden_nettle_3d: {
    id: 'vip_golden_nettle_3d',
    isVipExclusive: true,
    isJellyfish: true,
    label: 'Ubur-Ubur Emas Pasifik 3D (Sea Nettle)',
    shortLabel: 'UBUR EMAS 3D',
    finStyle: 'halfmoon',
    variant: 'velvet',
    dumbo: false,
    scale: 1.28,
    accessory: 'none',
    nameplatePad: 16,
    tagBg: '#9a3412',
    tagFg: '#fef3c7',
    ringCol: '#f59e0b',
    bubbleBorder: '#fde68a',
    pal: {
      bodyHi: '#fef3c7', bodyMid: '#f59e0b', bodyDark: '#9a3412',
      finBase: '#9a3412', finMid: '#f59e0b', finBlend: '#fde68a', finTip: '#ffffff',
      spot: '#dc2626', spot2: '#fbbf24', finRim: true, isTriTone: true,
      ray: 'rgba(254,243,199,0.84)', border: '#fde68a'
    }
  },
  vip_spotted_lagoon_jelly_3d: {
    id: 'vip_spotted_lagoon_jelly_3d',
    isVipExclusive: true,
    isJellyfish: true,
    label: 'Ubur-Ubur Polkadot Laguna 3D (Kakaban)',
    shortLabel: 'UBUR LAGUNA 3D',
    finStyle: 'halfmoon',
    variant: 'velvet',
    dumbo: false,
    scale: 1.24,
    accessory: 'none',
    nameplatePad: 15,
    tagBg: '#78350f',
    tagFg: '#fef3c7',
    ringCol: '#0ea5e9',
    bubbleBorder: '#bae6fd',
    pal: {
      bodyHi: '#fde68a', bodyMid: '#d97706', bodyDark: '#78350f',
      finBase: '#78350f', finMid: '#d97706', finBlend: '#38bdf8', finTip: '#fffbeb',
      spot: '#fffbeb', spot2: '#0ea5e9', finRim: true, isTriTone: true,
      ray: 'rgba(254,243,199,0.80)', border: '#bae6fd'
    }
  },
  vip_crystal_comb_jelly_3d: {
    id: 'vip_crystal_comb_jelly_3d',
    isVipExclusive: true,
    isJellyfish: true,
    label: 'Ubur-Ubur Sisir Pelangi 3D (Comb Jelly)',
    shortLabel: 'UBUR PELANGI 3D',
    finStyle: 'halfmoon',
    variant: 'velvet',
    dumbo: false,
    scale: 1.26,
    accessory: 'none',
    nameplatePad: 15,
    tagBg: '#0f172a',
    tagFg: '#fef08a',
    ringCol: '#25f4ee',
    bubbleBorder: '#bae6fd',
    pal: {
      bodyHi: '#ffffff', bodyMid: '#bae6fd', bodyDark: '#0f172a',
      finBase: '#0284c7', finMid: '#38bdf8', finBlend: '#fef08a', finTip: '#ffffff',
      spot: '#25f4ee', spot2: '#fb7185', finRim: true, isTriTone: true,
      ray: 'rgba(224,242,254,0.86)', border: '#bae6fd'
    }
  },
  vip_blue_tang_3d: {
    id: 'vip_blue_tang_3d',
    isVipExclusive: true,
    label: 'Ikan Dory Blue Tang 3D',
    shortLabel: 'BLUE TANG 3D',
    finStyle: 'hmpk',
    variant: 'velvet',
    dumbo: false,
    scale: 1.22,
    accessory: 'none',
    nameplatePad: 13,
    tagBg: '#1e3a8a',
    tagFg: '#fef08a',
    ringCol: '#3b82f6',
    bubbleBorder: '#facc15',
    pal: {
      bodyHi: '#60a5fa', bodyMid: '#2563eb', bodyDark: '#0f172a',
      finBase: '#1d4ed8', finMid: '#2563eb', finBlend: '#facc15', finTip: '#fef08a',
      spot: '#0f172a', spot2: '#facc15', finRim: true, isTriTone: true,
      ray: 'rgba(191,219,254,0.82)', border: '#facc15'
    }
  },
  vip_moorish_idol_3d: {
    id: 'vip_moorish_idol_3d',
    isVipExclusive: true,
    label: 'Ikan Layaran Moorish Idol 3D',
    shortLabel: 'MOORISH IDOL',
    finStyle: 'halfmoon',
    variant: 'velvet',
    dumbo: false,
    scale: 1.26,
    accessory: 'none',
    nameplatePad: 15,
    tagBg: '#0f172a',
    tagFg: '#fef08a',
    ringCol: '#fde047',
    bubbleBorder: '#f8fafc',
    pal: {
      bodyHi: '#ffffff', bodyMid: '#fde047', bodyDark: '#0b0f19',
      finBase: '#0b0f19', finMid: '#f8fafc', finBlend: '#fde047', finTip: '#ffffff',
      spot: '#f97316', spot2: '#0b0f19', finRim: true, isTriTone: true,
      ray: 'rgba(255,255,255,0.86)', border: '#fde047'
    }
  },
  vip_mandarinfish_3d: {
    id: 'vip_mandarinfish_3d',
    isVipExclusive: true,
    label: 'Ikan Mandarin Psychedelic 3D',
    shortLabel: 'MANDARIN 3D',
    finStyle: 'hmpk',
    variant: 'velvet',
    dumbo: false,
    scale: 1.24,
    accessory: 'none',
    nameplatePad: 14,
    tagBg: '#0c4a6e',
    tagFg: '#fed7aa',
    ringCol: '#f97316',
    bubbleBorder: '#38bdf8',
    pal: {
      bodyHi: '#fb923c', bodyMid: '#ea580c', bodyDark: '#0b1120',
      finBase: '#0284c7', finMid: '#10b981', finBlend: '#f97316', finTip: '#38bdf8',
      spot: '#0ea5e9', spot2: '#10b981', finRim: true, isTriTone: true,
      ray: 'rgba(186,230,253,0.82)', border: '#38bdf8'
    }
  },
  vip_emperor_discus_3d: {
    id: 'vip_emperor_discus_3d',
    isVipExclusive: true,
    label: 'Ikan Discus Turquoise Royal 3D [BESAR]',
    shortLabel: 'ROYAL DISCUS',
    finStyle: 'halfmoon',
    variant: 'velvet',
    dumbo: false,
    scale: 1.32,
    accessory: 'none',
    nameplatePad: 16,
    tagBg: '#7f1d1d',
    tagFg: '#bae6fd',
    ringCol: '#38bdf8',
    bubbleBorder: '#7dd3fc',
    pal: {
      bodyHi: '#fb923c', bodyMid: '#dc2626', bodyDark: '#450a0a',
      finBase: '#991b1b', finMid: '#dc2626', finBlend: '#0ea5e9', finTip: '#38bdf8',
      spot: '#38bdf8', spot2: '#2dd4bf', finRim: true, isTriTone: true,
      ray: 'rgba(186,230,253,0.84)', border: '#7dd3fc'
    }
  },
  vip_anglerfish_3d: {
    id: 'vip_anglerfish_3d',
    isVipExclusive: true,
    label: 'Ikan Anglerfish Lentera 3D (Laut Dalam)',
    shortLabel: 'ANGLERFISH 3D',
    finStyle: 'hmpk',
    variant: 'velvet',
    dumbo: false,
    scale: 1.28,
    accessory: 'none',
    nameplatePad: 15,
    tagBg: '#0f172a',
    tagFg: '#fef08a',
    ringCol: '#f59e0b',
    bubbleBorder: '#fde047',
    pal: {
      bodyHi: '#526075', bodyMid: '#2b3648', bodyDark: '#090d16',
      finBase: '#1e293b', finMid: '#475569', finBlend: '#f59e0b', finTip: '#fef08a',
      spot: '#fef08a', spot2: '#2dd4bf', finRim: true, isTriTone: true,
      ray: 'rgba(254,240,138,0.84)', border: '#fde047'
    }
  }
};

var WC_AQ_VIP_SPEC_IDS = Object.keys(WC_AQ_VIP_SPECS);

function wcAqIsJellyfishSpecId(specId) {
  return specId === 'vip_sakura_jellyfish'
    || specId === 'vip_moon_jellyfish_3d'
    || specId === 'vip_golden_nettle_3d'
    || specId === 'vip_spotted_lagoon_jelly_3d'
    || specId === 'vip_crystal_comb_jelly_3d';
}

var WC_AQ_VIP_PRESET_ALIASES = {
  naga: 'vip_imperial_dragon',
  dragon: 'vip_imperial_dragon',
  imperial: 'vip_imperial_dragon',
  nagaemas: 'vip_imperial_dragon',
  malaikat: 'vip_seraphim',
  seraphim: 'vip_seraphim',
  angel: 'vip_seraphim',
  sayap: 'vip_seraphim',
  cyber: 'vip_cyber_titan',
  titan: 'vip_cyber_titan',
  mecha: 'vip_cyber_titan',
  robot: 'vip_cyber_titan',
  phoenix: 'vip_royal_phoenix',
  api: 'vip_royal_phoenix',
  feniks: 'vip_royal_phoenix',
  ferrari: 'vip_ferrari_dragon',
  nagaferrari: 'vip_ferrari_dragon',
  nagatimur: 'vip_ferrari_dragon',
  pintuferrari: 'vip_ferrari_dragon',
  cumi: 'vip_squid_3d',
  cumicumi: 'vip_squid_3d',
  squid: 'vip_squid_3d',
  buntal: 'vip_puffer_3d',
  ikanbuntal: 'vip_puffer_3d',
  puffer: 'vip_puffer_3d',
  ubur: 'vip_sakura_jellyfish',
  uburubur: 'vip_sakura_jellyfish',
  jellyfish: 'vip_sakura_jellyfish',
  jelly: 'vip_sakura_jellyfish',
  sakurajelly: 'vip_sakura_jellyfish',
  koki: 'vip_butterfly_goldfish',
  maskoki: 'vip_butterfly_goldfish',
  goldfish: 'vip_butterfly_goldfish',
  oranda: 'vip_butterfly_goldfish',
  butterflykoki: 'vip_butterfly_goldfish',
  kudalaut: 'vip_crystal_seahorse',
  seahorse: 'vip_crystal_seahorse',
  kuda: 'vip_crystal_seahorse',
  manfish: 'vip_veil_angelfish',
  manfis: 'vip_veil_angelfish',
  angelfish: 'vip_veil_angelfish',
  scalare: 'vip_veil_angelfish',
  clione: 'vip_sea_angel',
  seaangel: 'vip_sea_angel',
  perilaut: 'vip_sea_angel',
  malaikatlaut: 'vip_sea_angel',
  koikupu: 'vip_butterfly_koi_3d',
  butterflykoi: 'vip_butterfly_koi_3d',
  koisutra: 'vip_butterfly_koi_3d',
  hirenaga: 'vip_butterfly_koi_3d',
  guppy: 'vip_aurora_guppy_3d',
  aurora: 'vip_aurora_guppy_3d',
  guppyaurora: 'vip_aurora_guppy_3d',
  ribbon: 'vip_aurora_guppy_3d',
  lionfish: 'vip_rose_lionfish_3d',
  singalaut: 'vip_rose_lionfish_3d',
  lion: 'vip_rose_lionfish_3d',
  manta: 'vip_crystal_manta_3d',
  parimanta: 'vip_crystal_manta_3d',
  pari: 'vip_crystal_manta_3d',
  mantaray: 'vip_crystal_manta_3d',
  arwana: 'vip_platinum_arowana_3d',
  arowana: 'vip_platinum_arowana_3d',
  arwanaplatinum: 'vip_platinum_arowana_3d',
  beluga: 'vip_sakura_beluga_3d',
  paus: 'vip_sakura_beluga_3d',
  pausbeluga: 'vip_sakura_beluga_3d',
  whale: 'vip_sakura_beluga_3d',
  nemo: 'vip_nemo_anemone_3d',
  ikannemo: 'vip_nemo_anemone_3d',
  clownfish: 'vip_nemo_anemone_3d',
  badut: 'vip_nemo_anemone_3d',
  ikanbadut: 'vip_nemo_anemone_3d',
  anemon: 'vip_nemo_anemone_3d',
  axolotl: 'vip_sakura_axolotl_3d',
  aksolotl: 'vip_sakura_axolotl_3d',
  lotl: 'vip_sakura_axolotl_3d',
  salamander: 'vip_sakura_axolotl_3d',
  dumbo: 'vip_dumbo_octopus_3d',
  gurita: 'vip_dumbo_octopus_3d',
  guritadumbo: 'vip_dumbo_octopus_3d',
  octopus: 'vip_dumbo_octopus_3d',
  penyu: 'vip_pearl_turtle_3d',
  kura: 'vip_pearl_turtle_3d',
  kurakura: 'vip_pearl_turtle_3d',
  turtle: 'vip_pearl_turtle_3d',
  boxfish: 'vip_polka_boxfish_3d',
  ikankotak: 'vip_polka_boxfish_3d',
  kotak: 'vip_polka_boxfish_3d',
  polkadot: 'vip_polka_boxfish_3d',
  ranchu: 'vip_mochi_ranchu_3d',
  mochi: 'vip_mochi_ranchu_3d',
  tembem: 'vip_mochi_ranchu_3d',
  patrick: 'vip_patrick_star_3d',
  patrik: 'vip_patrick_star_3d',
  patrickstar: 'vip_patrick_star_3d',
  bintanglaut: 'vip_patrick_star_3d',
  bikinibottom: 'vip_patrick_star_3d',
  uburbulan: 'vip_moon_jellyfish_3d',
  moonjelly: 'vip_moon_jellyfish_3d',
  aurelia: 'vip_moon_jellyfish_3d',
  uburkristal: 'vip_moon_jellyfish_3d',
  uburemas: 'vip_golden_nettle_3d',
  seanettle: 'vip_golden_nettle_3d',
  uburpasifik: 'vip_golden_nettle_3d',
  goldjelly: 'vip_golden_nettle_3d',
  nettle: 'vip_golden_nettle_3d',
  uburlaguna: 'vip_spotted_lagoon_jelly_3d',
  uburpolkadot: 'vip_spotted_lagoon_jelly_3d',
  kakaban: 'vip_spotted_lagoon_jelly_3d',
  spottedjelly: 'vip_spotted_lagoon_jelly_3d',
  lagoonjelly: 'vip_spotted_lagoon_jelly_3d',
  uburpelangi: 'vip_crystal_comb_jelly_3d',
  combjelly: 'vip_crystal_comb_jelly_3d',
  ubursisir: 'vip_crystal_comb_jelly_3d',
  rainbowjelly: 'vip_crystal_comb_jelly_3d',
  dory: 'vip_blue_tang_3d',
  bluetang: 'vip_blue_tang_3d',
  tang: 'vip_blue_tang_3d',
  ikandory: 'vip_blue_tang_3d',
  moorish: 'vip_moorish_idol_3d',
  moorishidol: 'vip_moorish_idol_3d',
  layaran: 'vip_moorish_idol_3d',
  ikanlayar: 'vip_moorish_idol_3d',
  mandarin: 'vip_mandarinfish_3d',
  ikanmandarin: 'vip_mandarinfish_3d',
  mandarinfish: 'vip_mandarinfish_3d',
  discus: 'vip_emperor_discus_3d',
  ikandiscus: 'vip_emperor_discus_3d',
  diskus: 'vip_emperor_discus_3d',
  rajadiscus: 'vip_emperor_discus_3d',
  angler: 'vip_anglerfish_3d',
  anglerfish: 'vip_anglerfish_3d',
  lentera: 'vip_anglerfish_3d',
  ikanlentera: 'vip_anglerfish_3d',
  ikanlampu: 'vip_anglerfish_3d',
  seadevil: 'vip_anglerfish_3d',
  rockbottom: 'vip_anglerfish_3d'
};

var WC_AQ_VIP_ACCESSORY_LABELS = {
  none: 'Tanpa Aksesori',
  crown: 'Mahkota Emas 3D',
  halo: 'Halo Emas 3D',
  wings: 'Sayap Malaikat 3D',
  wings_halo: 'Sayap & Halo 3D',
  horns: 'Tanduk Naga Emas 3D',
  shades: 'Kacamata Hitam 3D',
  tophat: 'Topi Pesulap 3D',
  peci: 'Peci Beludru 3D',
  visor: 'Visor Cyber 3D',
  stars: 'Kilau Bintang Emas',
  crown_embers: 'Mahkota & Bara Api'
};

function wcAqNormalizeVipKey(raw) {
  return String(raw || '').replace(/^@+/, '').trim().toLowerCase();
}

function wcAqIsVipRecordActive(rec) {
  if (!rec || typeof rec !== 'object') return false;
  if (rec.expiresAt && Number(rec.expiresAt) > 0 && Date.now() > Number(rec.expiresAt)) {
    return false;
  }
  return true;
}

function wcAqLoadVipMembersLocal() {
  try {
    var raw = localStorage.getItem(WC_AQ_VIP_MEMBERS_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        wcAqVipMembers = parsed;
      }
    }
  } catch (e) {}
}

function wcAqSaveVipMembersLocal() {
  try {
    localStorage.setItem(WC_AQ_VIP_MEMBERS_KEY, JSON.stringify(wcAqVipMembers));
  } catch (e) {}
}

function wcAqSyncVipMembersToServer() {
  wcAqSaveVipMembersLocal();
  if (typeof fetch !== 'function') return;
  try {
    fetch('/api/vip-bettas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ members: wcAqVipMembers })
    }).catch(function() {});
  } catch (e) {}
}

function wcAqFetchVipMembersFromServer() {
  if (typeof fetch !== 'function') return;
  try {
    fetch('/api/vip-bettas')
      .then(function(r) { return r && r.ok ? r.json() : null; })
      .then(function(data) {
        if (!data || !data.members || typeof data.members !== 'object') return;
        var merged = {};
        var k;
        for (k in wcAqVipMembers) {
          if (Object.prototype.hasOwnProperty.call(wcAqVipMembers, k)) merged[k] = wcAqVipMembers[k];
        }
        for (k in data.members) {
          if (!Object.prototype.hasOwnProperty.call(data.members, k)) continue;
          var srvRec = data.members[k];
          var locRec = merged[k];
          if (!locRec || (Number(srvRec.updatedAt) || 0) >= (Number(locRec.updatedAt) || 0)) {
            merged[k] = srvRec;
          }
        }
        wcAqVipMembers = merged;
        wcAqSaveVipMembersLocal();
        wcAqUpdateVipCountBadge();
        if (typeof wcVipRenderMemberList === 'function') wcVipRenderMemberList();
      })
      .catch(function() {});
  } catch (e) {}
}

function wcAqResolveVipColorHex(raw, fallbackHex) {
  var s = String(raw || '').trim();
  if (!s) return fallbackHex || '';
  if (typeof wcAqParseHexColor === 'function') {
    var hx = wcAqParseHexColor(s);
    if (hx) return hx;
  } else if (/^#[0-9a-fA-F]{6}$/.test(s)) {
    return s.toLowerCase();
  }
  if (typeof wcAqResolveSingleColorToken === 'function') {
    var tok = wcAqResolveSingleColorToken(s);
    if (tok && tok.hex) return tok.hex;
  }
  return fallbackHex || '';
}

function wcAqBuildVipRenderSpec(rec) {
  if (!rec || !wcAqIsVipRecordActive(rec)) return null;

  if (rec.mode === 'exclusive' && rec.presetId && WC_AQ_VIP_SPECS[rec.presetId]) {
    var exBase = WC_AQ_VIP_SPECS[rec.presetId];
    return Object.assign({}, exBase, {
      isVipDefault: true,
      vipRecord: rec
    });
  }

  if (rec.mode === 'show' && rec.presetId && typeof WC_AQ_SHOW_SPECS !== 'undefined' && WC_AQ_SHOW_SPECS[rec.presetId]) {
    var shBase = WC_AQ_SHOW_SPECS[rec.presetId];
    return Object.assign({}, shBase, {
      isVipDefault: true,
      vipRecord: rec
    });
  }

  // Custom 3D VIP Builder craft!
  var cfg = (rec.custom && typeof rec.custom === 'object') ? rec.custom : {};
  var c1 = wcAqResolveVipColorHex(cfg.c1, '#dc2626') || '#dc2626';
  var c2 = wcAqResolveVipColorHex(cfg.c2, c1) || c1;
  var c3 = cfg.c3 ? wcAqResolveVipColorHex(cfg.c3, '') : '';
  var tail = cfg.tail || 'halfmoon';
  var dumbo = !!cfg.dumbo;
  var scale = Math.max(0.95, Math.min(1.42, Number(cfg.scale) || 1.18));
  var accessory = cfg.accessory || 'crown';

  var mixFn = (typeof wcAqMixHex === 'function') ? wcAqMixHex : function(a) { return a; };
  var variantMap = {
    halfmoon: 'velvet',
    crowntail: 'phoenix',
    butterfly: 'butterfly',
    dragon: 'dragon',
    koi: 'koi'
  };
  var finStyleMap = {
    halfmoon: 'halfmoon',
    crowntail: 'crowntail',
    butterfly: 'halfmoon',
    dragon: 'hmpk',
    koi: 'hmpk'
  };

  var bodyHi = mixFn(c1, '#ffffff', 0.48);
  var bodyDark = mixFn(c1, '#050814', 0.56);
  var finBase = mixFn(c1, '#090d16', 0.34);
  var finMid = c2;
  var finBlend = c3 ? c2 : mixFn(c2, '#ffffff', 0.22);
  var finTip = c3 || mixFn(c2, '#ffffff', 0.52);

  return {
    id: 'vip_custom_' + rec.username,
    isVipDefault: true,
    isVipCustom: true,
    vipRecord: rec,
    label: rec.note ? ('VIP · ' + rec.note) : 'VIP Custom 3D',
    shortLabel: 'VIP CUSTOM',
    finStyle: finStyleMap[tail] || 'halfmoon',
    variant: variantMap[tail] || 'velvet',
    dumbo: dumbo,
    scale: scale,
    accessory: accessory,
    nameplatePad: Math.round(8 + Math.max(0, (scale - 1.0) * 16)),
    tagBg: bodyDark,
    tagFg: '#fef08a',
    ringCol: finTip,
    bubbleBorder: finTip,
    pal: {
      bodyHi: bodyHi,
      bodyMid: c1,
      bodyDark: bodyDark,
      finBase: finBase,
      finMid: finMid,
      finBlend: finBlend,
      finTip: finTip,
      spot: finTip,
      spot2: bodyDark,
      koiPattern: tail === 'koi',
      finRim: tail === 'dragon',
      isTriTone: !!c3,
      ray: 'rgba(255,250,235,0.68)',
      border: finTip
    }
  };
}

function wcAqGetVipBettaSpec(userId) {
  var key = wcAqNormalizeVipKey(userId);
  if (!key) return null;
  var rec = wcAqVipMembers[key];
  if (!rec) return null;
  return wcAqBuildVipRenderSpec(rec);
}

function wcAqHasActiveVipMember(userId) {
  var key = wcAqNormalizeVipKey(userId);
  return !!(key && wcAqVipMembers[key] && wcAqIsVipRecordActive(wcAqVipMembers[key]));
}

function wcAqSetVipTempBypass(userId, bypass) {
  var key = wcAqNormalizeVipKey(userId);
  if (!key) return;
  if (bypass) wcAqVipTempBypass[key] = true;
  else delete wcAqVipTempBypass[key];
}

function wcAqIsVipTempBypassed(userId) {
  var key = wcAqNormalizeVipKey(userId);
  return !!(key && wcAqVipTempBypass[key]);
}

function wcAqGetVipAttackStyle(pl) {
  if (!pl || !pl.id) return '';
  if (typeof wcAqGetUserShowSpec === 'function') {
    var activeSpec = wcAqGetUserShowSpec(pl.id, pl);
    if (activeSpec && activeSpec.vipAttackStyle) return activeSpec.vipAttackStyle;
    return '';
  }
  if (wcAqIsVipTempBypassed(pl.id)) return '';
  var vipSpec = wcAqGetVipBettaSpec(pl.id);
  return (vipSpec && vipSpec.vipAttackStyle) ? vipSpec.vipAttackStyle : '';
}

function wcAqGetVipOwnedPresets(rec) {
  if (!rec || typeof rec !== 'object') return [];
  var out = [];
  if (Array.isArray(rec.ownedPresets)) {
    for (var i = 0; i < rec.ownedPresets.length; i++) {
      var pid = String(rec.ownedPresets[i] || '');
      if (pid && WC_AQ_VIP_SPECS[pid] && out.indexOf(pid) === -1) out.push(pid);
    }
  }
  if (rec.mode === 'exclusive' && rec.presetId && WC_AQ_VIP_SPECS[rec.presetId] && out.indexOf(rec.presetId) === -1) {
    out.push(rec.presetId);
  }
  return out;
}

function wcAqSetVipMember(username, cfg, silentFx) {
  var key = wcAqNormalizeVipKey(username);
  if (!key) return null;
  var prev = wcAqVipMembers[key] || {};
  var mode = (cfg.mode === 'exclusive' || cfg.mode === 'show' || cfg.mode === 'custom') ? cfg.mode : 'exclusive';
  var presetId = cfg.presetId || '';

  // Multi-VIP Collection: preserve all previously owned exclusive VIP presets and append the new one!
  var owned = cfg.replaceCollection ? [] : wcAqGetVipOwnedPresets(prev);
  if (Array.isArray(cfg.ownedPresets)) {
    for (var oi = 0; oi < cfg.ownedPresets.length; oi++) {
      var op = String(cfg.ownedPresets[oi] || '');
      if (op && WC_AQ_VIP_SPECS[op] && owned.indexOf(op) === -1) owned.push(op);
    }
  }
  if (mode === 'exclusive' && presetId && WC_AQ_VIP_SPECS[presetId] && owned.indexOf(presetId) === -1) {
    owned.push(presetId);
  }

  var rec = {
    username: key,
    mode: mode,
    presetId: presetId,
    ownedPresets: owned,
    custom: cfg.custom ? {
      c1: wcAqResolveVipColorHex(cfg.custom.c1, '#dc2626') || '#dc2626',
      c2: wcAqResolveVipColorHex(cfg.custom.c2, '#f59e0b') || '#f59e0b',
      c3: cfg.custom.c3 ? wcAqResolveVipColorHex(cfg.custom.c3, '') : '',
      tail: cfg.custom.tail || 'halfmoon',
      dumbo: !!cfg.custom.dumbo,
      scale: Math.max(0.95, Math.min(1.42, Number(cfg.custom.scale) || 1.18)),
      accessory: cfg.custom.accessory || 'crown'
    } : (prev.custom || null),
    expiresAt: (cfg.expiresAt !== undefined) ? Math.max(0, Number(cfg.expiresAt) || 0) : (prev.expiresAt || 0),
    note: (cfg.note !== undefined) ? String(cfg.note || '').trim().slice(0, 60) : (prev.note || ''),
    updatedAt: Date.now()
  };

  wcAqVipMembers[key] = rec;
  delete wcAqVipTempBypass[key];
  if (typeof wcAqClearShowColorTint === 'function') wcAqClearShowColorTint(key);
  if (typeof wcAqUserShowBetta !== 'undefined' && wcAqUserShowBetta) {
    delete wcAqUserShowBetta[key];
  }
  wcAqSyncVipMembersToServer();
  wcAqUpdateVipCountBadge();

  if (!silentFx) {
    var spec = wcAqBuildVipRenderSpec(rec);
    var targetPlayer = (typeof wcPlayers !== 'undefined' && Array.isArray(wcPlayers))
      ? wcPlayers.find(function(p) { return p && p.alive && wcAqNormalizeVipKey(p.id) === key; })
      : null;
    if (spec && typeof wcAqApplyShowEffects === 'function') {
      var fxX = targetPlayer ? targetPlayer.x : (typeof WC_AQ_TANK !== 'undefined' ? (WC_AQ_TANK.x + WC_AQ_TANK.w * 0.5) : 180);
      var fxY = targetPlayer ? targetPlayer.y : (typeof WC_AQ_WATER_TOP !== 'undefined' ? (WC_AQ_WATER_TOP + 42) : 100);
      var colSuffix = owned.length > 1 ? (' (' + owned.length + ' VIP)') : '';
      wcAqApplyShowEffects(spec, targetPlayer, 'VIP: ' + spec.shortLabel + colSuffix + '!', fxX, fxY);
    }
  }
  return rec;
}

function wcAqEquipVipOwnedPreset(username, presetId, silentFx) {
  var key = wcAqNormalizeVipKey(username);
  var rec = key ? wcAqVipMembers[key] : null;
  if (!rec || !wcAqIsVipRecordActive(rec)) return null;
  var owned = wcAqGetVipOwnedPresets(rec);
  if (!presetId || !WC_AQ_VIP_SPECS[presetId] || owned.indexOf(presetId) === -1) return null;
  rec.mode = 'exclusive';
  rec.presetId = presetId;
  rec.ownedPresets = owned;
  rec.updatedAt = Date.now();
  delete wcAqVipTempBypass[key];
  if (typeof wcAqClearShowColorTint === 'function') wcAqClearShowColorTint(key);
  if (typeof wcAqUserShowBetta !== 'undefined' && wcAqUserShowBetta) {
    delete wcAqUserShowBetta[key];
  }
  wcAqSyncVipMembersToServer();
  if (!silentFx) {
    var spec = wcAqBuildVipRenderSpec(rec);
    var targetPlayer = (typeof wcPlayers !== 'undefined' && Array.isArray(wcPlayers))
      ? wcPlayers.find(function(p) { return p && p.alive && wcAqNormalizeVipKey(p.id) === key; })
      : null;
    if (spec && typeof wcAqApplyShowEffects === 'function') {
      var fxX = targetPlayer ? targetPlayer.x : (typeof WC_AQ_TANK !== 'undefined' ? (WC_AQ_TANK.x + WC_AQ_TANK.w * 0.5) : 180);
      var fxY = targetPlayer ? targetPlayer.y : (typeof WC_AQ_WATER_TOP !== 'undefined' ? (WC_AQ_WATER_TOP + 42) : 100);
      var idxPos = owned.indexOf(presetId) + 1;
      var tag = owned.length > 1 ? ('VIP ' + idxPos + '/' + owned.length + ': ' + spec.shortLabel + '!') : ('VIP: ' + spec.shortLabel + '!');
      wcAqApplyShowEffects(spec, targetPlayer, tag, fxX, fxY);
    }
  }
  return rec;
}

function wcAqRemoveVipOwnedPreset(username, presetId) {
  var key = wcAqNormalizeVipKey(username);
  var rec = key ? wcAqVipMembers[key] : null;
  if (!rec) return false;
  var owned = wcAqGetVipOwnedPresets(rec).filter(function(id) { return id !== presetId; });
  rec.ownedPresets = owned;
  if (rec.mode === 'exclusive' && rec.presetId === presetId) {
    if (owned.length > 0) {
      rec.presetId = owned[0];
    } else if (rec.custom) {
      rec.mode = 'custom';
      rec.presetId = '';
    } else {
      return wcAqDeleteVipMember(key);
    }
  }
  rec.updatedAt = Date.now();
  wcAqSyncVipMembersToServer();
  wcAqUpdateVipCountBadge();
  return true;
}

// VIP Viewer Self-Switching via Chat: `!ikan beluga` / `!ikan nemo` / `!ikan vip` (cycles owned collection!)
function wcAqTryHandleVipSelfSwitchCommand(rawArgs, userId, displayName, targetPlayer, userData) {
  var cleaned = String(rawArgs || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return false;

  var key = wcAqNormalizeVipKey(userId);
  var rec = (key && wcAqVipMembers[key] && wcAqIsVipRecordActive(wcAqVipMembers[key])) ? wcAqVipMembers[key] : null;
  var fxX = targetPlayer ? targetPlayer.x : (typeof WC_AQ_TANK !== 'undefined' ? (WC_AQ_TANK.x + WC_AQ_TANK.w * 0.5) : 180);
  var fxY = targetPlayer ? targetPlayer.y : (typeof WC_AQ_WATER_TOP !== 'undefined' ? (WC_AQ_WATER_TOP + 42) : 100);

  // 1) `!ikan vip` -> Cycle through this VIP member's owned VIP collection!
  if (cleaned === 'vip' || cleaned === 'gantivip' || cleaned === 'koleksivip') {
    if (!rec) return false;
    var ownedList = wcAqGetVipOwnedPresets(rec);
    if (ownedList.length === 0) return false;
    var curIdx = (rec.mode === 'exclusive') ? ownedList.indexOf(rec.presetId) : -1;
    var nextId = ownedList[(curIdx + 1) % ownedList.length];
    wcAqEquipVipOwnedPreset(key, nextId, false);
    if (typeof wcVipRenderMemberList === 'function') wcVipRenderMemberList();
    return true;
  }

  // 2) `!ikan <vip_alias>` (e.g. `!ikan beluga`, `!ikan nemo`, `!ikan ubur`, `!ikan naga`)
  var compact = cleaned.replace(/\s+/g, '');
  if (!Object.prototype.hasOwnProperty.call(WC_AQ_VIP_PRESET_ALIASES, compact)) return false;
  var targetVipId = WC_AQ_VIP_PRESET_ALIASES[compact];
  if (!targetVipId || !WC_AQ_VIP_SPECS[targetVipId]) return false;

  // If this alias is owned by the VIP member -> switch immediately!
  if (rec) {
    var owned = wcAqGetVipOwnedPresets(rec);
    if (owned.indexOf(targetVipId) !== -1) {
      wcAqEquipVipOwnedPreset(key, targetVipId, false);
      if (typeof wcVipRenderMemberList === 'function') wcVipRenderMemberList();
      return true;
    }
    // VIP member tried to pick a VIP species not in their collection
    if (typeof wcAqSpawnFloatTag === 'function') {
      wcAqSpawnFloatTag(fxX, fxY - 12, 'BELUM DI KOLEKSI VIP!', '#7f1d1d', '#fde047');
    }
    return true;
  }

  // Non-VIP user tried a VIP-exclusive alias -> politely block (Host can still use `!setvip`)
  if (typeof wcAqSpawnFloatTag === 'function') {
    wcAqSpawnFloatTag(fxX, fxY - 12, 'KHUSUS MEMBER VIP!', '#0f172a', '#fde047');
  }
  return true;
}

function wcAqDeleteVipMember(username) {
  var key = wcAqNormalizeVipKey(username);
  if (!key || !wcAqVipMembers[key]) return false;
  delete wcAqVipMembers[key];
  delete wcAqVipTempBypass[key];
  wcAqSyncVipMembersToServer();
  wcAqUpdateVipCountBadge();
  return true;
}

function wcAqRenewVipMember(username, addDays) {
  var key = wcAqNormalizeVipKey(username);
  var rec = key ? wcAqVipMembers[key] : null;
  if (!rec) return null;
  var days = Math.max(1, parseInt(addDays, 10) || 30);
  var baseTs = (rec.expiresAt && rec.expiresAt > Date.now()) ? rec.expiresAt : Date.now();
  rec.expiresAt = baseTs + days * 86400000;
  rec.updatedAt = Date.now();
  wcAqSyncVipMembersToServer();
  wcAqUpdateVipCountBadge();
  return rec;
}

// Host quick chat commands: `!setvip @user naga [30d]` / `!addvip @user beluga` / `!setvip @user hitam merah emas` / `!delvip @user`
function wcAqHandleVipHostCommand(trimmed, userId, displayName, userData) {
  var mSet = String(trimmed || '').match(/^!(?:setvip|addvip)\s+(@?[a-zA-Z0-9._-]+)(?:\s+(.*))?$/i);
  var mDel = !mSet ? String(trimmed || '').match(/^!delvip\s+(@?[a-zA-Z0-9._-]+)$/i) : null;
  if (!mSet && !mDel) return false;

  var isHost = (typeof wcAqIsHostUser === 'function') && wcAqIsHostUser(userId, userData);
  if (!isHost) return true; // silently block non-host

  var fxX = (typeof WC_AQ_TANK !== 'undefined') ? (WC_AQ_TANK.x + WC_AQ_TANK.w * 0.5) : 180;
  var fxY = (typeof WC_AQ_WATER_TOP !== 'undefined') ? (WC_AQ_WATER_TOP + 42) : 100;

  if (mDel) {
    var delKey = wcAqNormalizeVipKey(mDel[1]);
    var ok = wcAqDeleteVipMember(delKey);
    if (typeof wcAqSpawnFloatTag === 'function') {
      wcAqSpawnFloatTag(fxX, fxY, ok ? ('HAPUS VIP @' + delKey) : ('@' + delKey + ' bukan VIP'), '#0f172a', '#fde047');
    }
    if (typeof wcVipRenderMemberList === 'function') wcVipRenderMemberList();
    return true;
  }

  var targetKey = wcAqNormalizeVipKey(mSet[1]);
  var rawSpec = String(mSet[2] || '').trim();
  var expiresAt = 0;
  var durMatch = rawSpec.match(/\b(\d{1,3})\s*(?:d|h|hari)\b/i);
  if (durMatch) {
    var dNum = Math.max(1, Math.min(365, parseInt(durMatch[1], 10) || 30));
    expiresAt = Date.now() + dNum * 86400000;
    rawSpec = rawSpec.replace(durMatch[0], '').trim();
  }

  var cleanCompact = rawSpec.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!cleanCompact || Object.prototype.hasOwnProperty.call(WC_AQ_VIP_PRESET_ALIASES, cleanCompact)) {
    var exId = cleanCompact ? WC_AQ_VIP_PRESET_ALIASES[cleanCompact] : 'vip_imperial_dragon';
    wcAqSetVipMember(targetKey, { mode: 'exclusive', presetId: exId, expiresAt: expiresAt });
  } else if (typeof wcAqResolveShowSpecimenFromArgs === 'function') {
    var shSpec = wcAqResolveShowSpecimenFromArgs(rawSpec);
    if (shSpec && !shSpec.hostOnly) {
      wcAqSetVipMember(targetKey, { mode: 'show', presetId: shSpec.id, expiresAt: expiresAt });
    } else if (typeof wcAqParseBettaSpec === 'function') {
      var parsed = wcAqParseBettaSpec(rawSpec);
      if (parsed && parsed.action === 'set' && parsed.pal) {
        var p = parsed.pal;
        wcAqSetVipMember(targetKey, {
          mode: 'custom',
          expiresAt: expiresAt,
          note: p.name || '',
          custom: {
            c1: p.bodyMid || '#dc2626',
            c2: p.finMid || p.bodyMid || '#f59e0b',
            c3: p.isTriTone ? (p.finTip || '') : '',
            tail: (p.tailType === 'crowntail') ? 'crowntail' : (p.koiPattern ? 'koi' : (p.armor ? 'dragon' : 'halfmoon')),
            dumbo: !!p.dumbo,
            scale: 1.20,
            accessory: 'crown'
          }
        });
      } else {
        wcAqSetVipMember(targetKey, { mode: 'exclusive', presetId: 'vip_imperial_dragon', expiresAt: expiresAt });
      }
    }
  }
  if (typeof wcVipRenderMemberList === 'function') wcVipRenderMemberList();
  return true;
}

// ─── 3D VIP ACCESSORIES & EXCLUSIVE / CUSTOM 3D RENDER ENGINE ───

function _wcAqDrawVipAccessory3D(ctx, accessory, spine, L, phase, noAnim, lowDetail, spec) {
  if (!accessory || accessory === 'none') return;
  var headSp = spine[1];
  var neckSp = spine[2];
  var midSp = spine[3];

  // 1. Animated Feathered 3D Angel Wings (behind/above shoulder!)
  if (accessory === 'wings' || accessory === 'wings_halo') {
    var flap = noAnim ? 0 : Math.sin(phase * 1.65) * 0.28;
    ctx.save();
    ctx.translate(neckSp.x - L * 0.04, neckSp.y - neckSp.halfW * 0.80);
    ctx.rotate(-0.28 + flap);
    // Back depth wing
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-L * 0.16, -L * 0.42, -L * 0.56, -L * 0.44, -L * 0.72, -L * 0.16);
    ctx.bezierCurveTo(-L * 0.52, -L * 0.04, -L * 0.24, 0, 0, L * 0.04);
    ctx.closePath();
    ctx.fillStyle = 'rgba(224,242,254,0.48)';
    ctx.fill();

    // Primary layered feathered white-gold 3D wing
    var wg = ctx.createLinearGradient(0, -L * 0.36, -L * 0.68, 0);
    wg.addColorStop(0, '#ffffff');
    wg.addColorStop(0.55, '#f8fafc');
    wg.addColorStop(1, '#fde68a');
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-L * 0.12, -L * 0.36, -L * 0.48, -L * 0.38, -L * 0.64, -L * 0.12);
    ctx.quadraticCurveTo(-L * 0.54, -L * 0.05, -L * 0.52, -L * 0.02);
    ctx.quadraticCurveTo(-L * 0.40, 0.01, -L * 0.38, 0.03);
    ctx.quadraticCurveTo(-L * 0.22, 0.04, 0, L * 0.05);
    ctx.closePath();
    ctx.fillStyle = wg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(250,204,21,0.72)';
    ctx.lineWidth = Math.max(0.85, L * 0.018);
    ctx.stroke();

    // Feather quill grooves
    ctx.strokeStyle = 'rgba(148,163,184,0.48)';
    ctx.lineWidth = 0.7;
    for (var fi = 1; fi <= 3; fi++) {
      ctx.beginPath();
      ctx.moveTo(-L * 0.06, -L * 0.02);
      ctx.quadraticCurveTo(-L * (0.18 + fi * 0.08), -L * (0.14 + fi * 0.04), -L * (0.28 + fi * 0.10), -L * (0.04 + (3 - fi) * 0.03));
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Floating 3D Golden Halo
  if (accessory === 'halo' || accessory === 'wings_halo') {
    var hBob = noAnim ? 0 : Math.sin(phase * 1.4) * L * 0.03;
    ctx.save();
    ctx.translate(headSp.x - L * 0.04, headSp.y - headSp.halfW * 1.68 + hBob);
    ctx.rotate(0.08);
    ctx.beginPath();
    ctx.ellipse(0, 0, L * 0.20, L * 0.065, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = Math.max(2.6, L * 0.065);
    ctx.stroke();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = Math.max(1.4, L * 0.036);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Curved 3D Golden Dragon Horns + Flowing Whiskers
  if (accessory === 'horns') {
    ctx.save();
    // Back horn
    ctx.beginPath();
    ctx.moveTo(neckSp.x + L * 0.05, neckSp.y - neckSp.halfW * 0.85);
    ctx.bezierCurveTo(neckSp.x - L * 0.04, neckSp.y - L * 0.34, neckSp.x - L * 0.24, neckSp.y - L * 0.36, neckSp.x - L * 0.30, neckSp.y - L * 0.44);
    ctx.lineTo(neckSp.x - L * 0.18, neckSp.y - L * 0.24);
    ctx.quadraticCurveTo(neckSp.x - L * 0.02, neckSp.y - L * 0.20, neckSp.x + L * 0.02, neckSp.y - neckSp.halfW * 0.72);
    ctx.closePath();
    ctx.fillStyle = '#b45309'; ctx.fill();

    // Primary sculpted 3D golden horn
    ctx.beginPath();
    ctx.moveTo(neckSp.x + L * 0.02, neckSp.y - neckSp.halfW * 0.82);
    ctx.bezierCurveTo(neckSp.x - L * 0.06, neckSp.y - L * 0.36, neckSp.x - L * 0.28, neckSp.y - L * 0.40, neckSp.x - L * 0.36, neckSp.y - L * 0.50);
    ctx.quadraticCurveTo(neckSp.x - L * 0.22, neckSp.y - L * 0.28, neckSp.x - L * 0.06, neckSp.y - neckSp.halfW * 0.72);
    ctx.closePath();
    var hGrad = ctx.createLinearGradient(neckSp.x, neckSp.y - L * 0.15, neckSp.x - L * 0.34, neckSp.y - L * 0.50);
    hGrad.addColorStop(0, '#92400e'); hGrad.addColorStop(0.55, '#facc15'); hGrad.addColorStop(1, '#fef9c3');
    ctx.fillStyle = hGrad; ctx.fill();
    ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 0.8; ctx.stroke();

    // Flowing Imperial Dragon whisker from snout!
    var wWave = noAnim ? 0 : Math.sin(phase * 1.9) * L * 0.05;
    ctx.beginPath();
    ctx.moveTo(spine[0].x - L * 0.02, spine[0].y + L * 0.04);
    ctx.bezierCurveTo(spine[0].x + L * 0.10, spine[0].y + L * 0.14, spine[0].x - L * 0.06, spine[0].y + L * 0.28 + wWave, spine[0].x - L * 0.24, spine[0].y + L * 0.22 - wWave);
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = Math.max(1.2, L * 0.026); ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
  }

  // 4. 3D Sculpted Royal Gold Crown (with optional Phoenix embers)
  if ((accessory === 'crown' || accessory === 'crown_embers') && typeof _wcAq3DCrown === 'function') {
    ctx.save();
    ctx.translate(neckSp.x + L * 0.05, neckSp.y - neckSp.halfW * 1.04 - 2.5);
    ctx.rotate(0.18);
    _wcAq3DCrown(ctx, 0, 0, Math.max(0.58, L * 0.0155));
    ctx.restore();
  }

  // 5. Cyber Visor Lens (for Cyber Titan 3D!)
  if (accessory === 'visor') {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(headSp.x - L * 0.12, headSp.y - headSp.halfW * 0.52);
    ctx.lineTo(headSp.x + L * 0.11, headSp.y - headSp.halfW * 0.36);
    ctx.lineTo(headSp.x + L * 0.07, headSp.y + headSp.halfW * 0.08);
    ctx.lineTo(headSp.x - L * 0.14, headSp.y - headSp.halfW * 0.02);
    ctx.closePath();
    var vG = ctx.createLinearGradient(headSp.x - L * 0.12, headSp.y - headSp.halfW * 0.5, headSp.x + L * 0.10, headSp.y + headSp.halfW * 0.1);
    vG.addColorStop(0, '#0284c7'); vG.addColorStop(0.5, '#25f4ee'); vG.addColorStop(1, '#ffffff');
    ctx.fillStyle = vG; ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.0, L * 0.022); ctx.stroke();
    ctx.restore();
  }

  // 6. 3D Beveled Sunglasses
  if (accessory === 'shades') {
    ctx.save();
    var sx = headSp.x - L * 0.09, sy = headSp.y - headSp.halfW * 0.52;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(sx, sy, L * 0.22, L * 0.095);
    ctx.fillRect(sx - L * 0.14, sy + L * 0.018, L * 0.15, L * 0.032);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 0.85;
    ctx.strokeRect(sx, sy, L * 0.22, L * 0.095);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(sx + L * 0.03, sy + L * 0.02, L * 0.035, L * 0.025);
    ctx.fillRect(sx + L * 0.13, sy + L * 0.02, L * 0.035, L * 0.025);
    ctx.restore();
  }

  // 7. 3D Mini Top Hat
  if (accessory === 'tophat') {
    ctx.save();
    ctx.translate(neckSp.x + L * 0.04, neckSp.y - neckSp.halfW * 0.98);
    ctx.rotate(0.22);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.ellipse(0, 0, L * 0.19, L * 0.045, 0, 0, Math.PI * 2); ctx.fill();
    if (typeof _wcAq3DRoundRect === 'function') {
      _wcAq3DRoundRect(ctx, -L * 0.12, -L * 0.23, L * 0.24, L * 0.23, L * 0.03);
      ctx.fill();
    } else {
      ctx.fillRect(-L * 0.12, -L * 0.23, L * 0.24, L * 0.23);
    }
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-L * 0.12, -L * 0.07, L * 0.24, L * 0.048);
    ctx.restore();
  }

  // 8. 3D Velvet Peci
  if (accessory === 'peci') {
    ctx.save();
    ctx.translate(neckSp.x + L * 0.05, neckSp.y - neckSp.halfW * 0.96);
    ctx.rotate(0.20);
    ctx.beginPath();
    ctx.moveTo(-L * 0.18, L * 0.03); ctx.lineTo(-L * 0.16, -L * 0.13);
    ctx.quadraticCurveTo(0, -L * 0.16, L * 0.16, -L * 0.12); ctx.lineTo(L * 0.19, L * 0.03);
    ctx.quadraticCurveTo(0, L * 0.06, -L * 0.18, L * 0.03); ctx.closePath();
    ctx.fillStyle = '#0f172a'; ctx.fill();
    ctx.strokeStyle = 'rgba(250,204,21,0.68)'; ctx.lineWidth = 0.85; ctx.stroke();
    ctx.restore();
  }

  // 9. Floating Golden Embers / Star Sparkles
  if (!lowDetail && !noAnim && (accessory === 'stars' || accessory === 'crown_embers' || accessory === 'horns')) {
    var col = (accessory === 'crown_embers') ? '#fb923c' : '#fde047';
    for (var ei = 0; ei < 4; ei++) {
      var u = ((phase * 0.18 + ei * 0.25) % 1);
      var ex = midSp.x - L * 0.25 - u * L * 0.95;
      var ey = midSp.y + Math.sin(phase * 0.9 + ei * 1.9) * L * 0.28 - u * L * 0.18;
      ctx.save();
      ctx.globalAlpha = (1 - u) * 0.78;
      ctx.fillStyle = (ei % 2 === 0) ? '#fef08a' : col;
      ctx.beginPath(); ctx.arc(ex, ey, Math.max(1.2, L * 0.025 * (1 - u * 0.4)), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}

// ─── 3D STUDIO EXCLUSIVE CREATURES: NAGA TIMUR & FERRARI, CUMI-CUMI 3D, IKAN BUNTAL 3D ───

// Shared VIP-Only Luxury Trademark: dainty pinpoint diamond needle-glint + drifting crystalline stardust!
// Never drawn on regular 1c Gacha bettas — makes every Permanent VIP fish unmistakable on mobile live streams.
function _wcAqDrawVipLuxuryGlint(ctx, gx, gy, gr, al, col, haloCol) {
  ctx.save();
  ctx.translate(gx, gy);
  ctx.globalAlpha = al;
  var halo = ctx.createRadialGradient(0, 0, 0, 0, 0, gr * 1.18);
  halo.addColorStop(0, col);
  halo.addColorStop(0.36, haloCol || 'rgba(254,240,138,0.45)');
  halo.addColorStop(1, 'rgba(254,240,138,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(0, 0, gr * 1.18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = col;
  ctx.lineWidth = Math.max(0.55, gr * 0.11);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-gr, 0); ctx.lineTo(gr, 0);
  ctx.moveTo(0, -gr); ctx.lineTo(0, gr);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, 0, Math.max(0.65, gr * 0.16), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function _wcAqVipAlpha(hex, a) {
  if (typeof wcAqHexAlphaStr === 'function') return wcAqHexAlphaStr(hex, a);
  if (typeof wcAqHexToRgb === 'function') {
    var r = wcAqHexToRgb(hex || '#ffffff');
    return 'rgba(' + r.r + ',' + r.g + ',' + r.b + ',' + Number(a).toFixed(2) + ')';
  }
  return hex || '#ffffff';
}

function _wcAqDrawVipSignatureShimmer(ctx, spec, cx, cy, rx, ry, t, noAnim, lowDetail, isGhost, flare) {
  if (isGhost) return;
  var id = (spec && spec.id) || '';
  var c1 = '#ffffff', c2 = '#fef08a', c3 = (spec && spec.ringCol) ? spec.ringCol : '#fde047';
  var haloCol = 'rgba(254,240,138,0.45)';
  if (spec && spec.isCustomTinted && spec.pal) {
    c2 = spec.pal.finTip || spec.pal.bodyHi || '#fef08a';
    c3 = spec.pal.finMid || spec.pal.bodyMid || '#fde047';
    haloCol = _wcAqVipAlpha(c2, 0.46);
  } else if (id === 'vip_seraphim') {
    c2 = '#e0f2fe'; c3 = '#fef08a'; haloCol = 'rgba(186,230,253,0.48)';
  } else if (id === 'vip_cyber_titan') {
    c2 = '#25f4ee'; c3 = '#7dd3fc'; haloCol = 'rgba(37,244,238,0.46)';
  } else if (id === 'vip_royal_phoenix') {
    c2 = '#fef08a'; c3 = '#fb923c'; haloCol = 'rgba(251,146,60,0.48)';
  } else if (id === 'vip_squid_3d') {
    c2 = '#25f4ee'; c3 = '#fbcfe8'; haloCol = 'rgba(37,244,238,0.46)';
  } else if (id === 'vip_puffer_3d') {
    c2 = '#fef08a'; c3 = '#7dd3fc'; haloCol = 'rgba(254,240,138,0.48)';
  }

  var clashBoost = (flare > 0.15) ? 1.25 : 1.0;
  var dustCnt = lowDetail ? 7 : Math.round(16 * clashBoost);
  var glintCnt = lowDetail ? 3 : Math.round(6 * clashBoost);
  var baseUnit = Math.max(8, Math.min(rx, ry));

  // 1. Fine drifting iridescent pearl-stardust motes (capped size so huge/puffed VIP fish stay dainty!)
  for (var di = 0; di < dustCnt; di++) {
    var ang = ((di * 2.399963) % (Math.PI * 2));
    var radFrac = 0.28 + ((di * 0.417) % 0.72);
    var tw = noAnim ? 0.76 : Math.pow(0.5 + 0.5 * Math.sin(t * (4.4 * clashBoost) + di * 1.73), 2);
    if (tw < 0.16) continue;
    var driftX = noAnim ? 0 : Math.sin(t * 1.9 + di * 1.3) * rx * 0.06;
    var driftY = noAnim ? 0 : Math.cos(t * 2.2 + di * 1.7) * ry * 0.07;
    var px = cx + Math.cos(ang) * rx * radFrac + driftX;
    var py = cy + Math.sin(ang) * ry * radFrac + driftY;
    var mr = Math.min(2.4, Math.max(0.75, baseUnit * (0.022 + (di % 3) * 0.010) * (0.7 + tw * 0.45)));
    ctx.save();
    ctx.globalAlpha = 0.28 + tw * 0.68;
    ctx.fillStyle = (di % 3 === 0) ? c1 : ((di % 3 === 1) ? c2 : c3);
    ctx.beginPath(); ctx.arc(px, py, mr, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 2. Crisp twinkling pinpoint 4-point luxury crystal needle-glints (capped jewel size!)
  for (var gi = 0; gi < glintCnt; gi++) {
    var gAng = ((gi * 2.399963 + 0.65) % (Math.PI * 2));
    var gRad = 0.52 + ((gi * 0.37) % 0.48);
    var gTw = noAnim ? 0.85 : Math.pow(0.5 + 0.5 * Math.sin(t * (5.0 * clashBoost) + gi * 2.17), 2);
    if (gTw < 0.22) continue;
    var gx = cx + Math.cos(gAng) * rx * gRad;
    var gy = cy + Math.sin(gAng) * ry * gRad + (noAnim ? 0 : Math.sin(t * 2.6 + gi) * ry * 0.05);
    var gr = Math.min(9.5, Math.max(2.2, baseUnit * (0.115 + gTw * 0.065)));
    _wcAqDrawVipLuxuryGlint(ctx, gx, gy, gr, 0.38 + gTw * 0.62, (gi % 2 === 0) ? c1 : c2, haloCol);
  }
}

function _wcAqVipDomeEye(ctx, ex, ey, er, irisOuter, irisInner, pupilScale) {
  var ps = pupilScale || 0.66;
  ctx.save();
  var sock = ctx.createRadialGradient(ex + er * 0.16, ey + er * 0.18, er * 0.65, ex, ey, er * 1.38);
  sock.addColorStop(0, 'rgba(2,6,18,0.62)');
  sock.addColorStop(1, 'rgba(2,6,18,0)');
  ctx.fillStyle = sock;
  ctx.beginPath(); ctx.arc(ex, ey, er * 1.38, 0, Math.PI * 2); ctx.fill();

  var irisG = ctx.createRadialGradient(ex - er * 0.28, ey - er * 0.28, er * 0.10, ex, ey, er);
  irisG.addColorStop(0, irisInner || '#ffffff');
  irisG.addColorStop(0.58, irisOuter || '#f59e0b');
  irisG.addColorStop(1, '#090d16');
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2);
  ctx.fillStyle = irisG; ctx.fill();

  var pupG = ctx.createRadialGradient(ex - er * 0.14, ey - er * 0.14, er * 0.05, ex, ey, er * ps);
  pupG.addColorStop(0, '#1e293b');
  pupG.addColorStop(0.45, '#030712');
  pupG.addColorStop(1, '#000000');
  ctx.beginPath(); ctx.arc(ex + er * 0.04, ey, er * ps, 0, Math.PI * 2);
  ctx.fillStyle = pupG; ctx.fill();

  ctx.beginPath();
  ctx.ellipse(ex - er * 0.30, ey - er * 0.32, er * 0.34, er * 0.21, -0.62, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();

  ctx.beginPath();
  ctx.arc(ex + er * 0.28, ey + er * 0.28, er * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(186,230,253,0.74)'; ctx.fill();
  ctx.restore();
}

function _wcAqDrawFerrariDoorWing3D(ctx, s, openFactor, isBack, lowDetail, tintPal) {
  // Genuine upward-lifting Ferrari Dihedral Butterfly Door (+angle lifts -X door UPWARD!)
  ctx.save();
  var liftAngle = isBack ? (0.36 + openFactor * 0.46) : (0.10 + openFactor * 0.48);
  var scaleX = isBack ? 0.92 : 1.0;
  var scaleY = isBack ? 0.82 : 1.0;

  // Dual-stage brushed-titanium & carbon hydraulic piston strut tucked neatly UNDER lifted front door
  if (!isBack && openFactor > 0.14) {
    var anchorX = -0.34 * s, anchorY = 0.08 * s;
    var cA = Math.cos(liftAngle), sA = Math.sin(liftAngle);
    var doorAttX = anchorX * cA - anchorY * sA;
    var doorAttY = anchorX * sA + anchorY * cA;
    var bodyBaseX = -0.10 * s, bodyBaseY = 0.22 * s;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = Math.max(2.0, s * 0.072);
    ctx.beginPath(); ctx.moveTo(bodyBaseX, bodyBaseY); ctx.lineTo(doorAttX, doorAttY); ctx.stroke();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = Math.max(0.95, s * 0.034);
    ctx.beginPath();
    ctx.moveTo((bodyBaseX + doorAttX) * 0.45, (bodyBaseY + doorAttY) * 0.45);
    ctx.lineTo(doorAttX, doorAttY);
    ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(bodyBaseX, bodyBaseY, Math.max(1.5, s * 0.055), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  ctx.rotate(liftAngle);
  ctx.scale(scaleX, scaleY);

  if (!isBack && !lowDetail) {
    ctx.save();
    ctx.translate(0.03 * s, 0.07 * s);
    ctx.beginPath();
    ctx.moveTo(0.06 * s, 0.02 * s);
    ctx.bezierCurveTo(-0.26 * s, -0.24 * s, -0.92 * s, -0.30 * s, -1.56 * s, -0.02 * s);
    ctx.bezierCurveTo(-1.32 * s, 0.28 * s, -0.56 * s, 0.36 * s, 0.02 * s, 0.24 * s);
    ctx.closePath();
    ctx.fillStyle = 'rgba(2, 6, 18, 0.34)';
    ctx.fill();
    ctx.restore();
  }

  // Ultra-sleek LaFerrari/SF90 aerodynamic tapered door body silhouette
  ctx.beginPath();
  ctx.moveTo(0.08 * s, 0.04 * s);
  ctx.bezierCurveTo(-0.20 * s, -0.22 * s, -0.84 * s, -0.32 * s, -1.44 * s, -0.10 * s);
  ctx.lineTo(-1.68 * s, 0.06 * s);
  ctx.bezierCurveTo(-1.42 * s, 0.30 * s, -0.68 * s, 0.38 * s, 0.02 * s, 0.26 * s);
  ctx.quadraticCurveTo(0.14 * s, 0.16 * s, 0.08 * s, 0.04 * s);
  ctx.closePath();

  var doorG = ctx.createLinearGradient(-0.3 * s, -0.30 * s, -0.9 * s, 0.38 * s);
  if (tintPal) {
    var mixD = (typeof wcAqMixHex === 'function') ? wcAqMixHex : function(a) { return a; };
    if (isBack) {
      doorG.addColorStop(0, mixD(tintPal.bodyMid, '#050814', 0.16));
      doorG.addColorStop(0.45, tintPal.bodyDark || '#1e293b');
      doorG.addColorStop(1, '#090d16');
    } else {
      doorG.addColorStop(0, mixD(tintPal.bodyHi || tintPal.bodyMid, '#ffffff', 0.28));
      doorG.addColorStop(0.22, tintPal.bodyMid || '#dc2626');
      doorG.addColorStop(0.62, mixD(tintPal.bodyMid, tintPal.bodyDark || '#0f172a', 0.45));
      doorG.addColorStop(1, mixD(tintPal.bodyDark || '#0f172a', '#020617', 0.50));
    }
  } else if (isBack) {
    doorG.addColorStop(0, '#dc2626');
    doorG.addColorStop(0.38, '#991b1b');
    doorG.addColorStop(0.82, '#5c0a0a');
    doorG.addColorStop(1, '#260404');
  } else {
    doorG.addColorStop(0, '#ff6666');
    doorG.addColorStop(0.18, '#ef2323');
    doorG.addColorStop(0.52, '#c81010');
    doorG.addColorStop(0.84, '#7a0a0a');
    doorG.addColorStop(1, '#2d0404');
  }
  ctx.fillStyle = doorG;
  ctx.fill();

  ctx.save();
  ctx.clip();

  // Frameless dark sapphire-tinted coupe side window
  ctx.beginPath();
  ctx.moveTo(-0.08 * s, 0.00 * s);
  ctx.bezierCurveTo(-0.34 * s, -0.18 * s, -0.86 * s, -0.25 * s, -1.32 * s, -0.07 * s);
  ctx.lineTo(-1.20 * s, 0.04 * s);
  ctx.quadraticCurveTo(-0.64 * s, 0.01 * s, -0.08 * s, 0.07 * s);
  ctx.closePath();
  var winG = ctx.createLinearGradient(-0.15 * s, -0.22 * s, -1.2 * s, 0.08 * s);
  winG.addColorStop(0, '#475569');
  winG.addColorStop(0.30, '#0b1120');
  winG.addColorStop(0.62, '#1e293b');
  winG.addColorStop(1, '#020617');
  ctx.fillStyle = winG;
  ctx.fill();

  if (!lowDetail) {
    ctx.beginPath();
    ctx.moveTo(-0.22 * s, -0.16 * s);
    ctx.quadraticCurveTo(-0.68 * s, -0.20 * s, -1.16 * s, -0.05 * s);
    ctx.lineTo(-1.10 * s, -0.01 * s);
    ctx.quadraticCurveTo(-0.66 * s, -0.14 * s, -0.24 * s, -0.09 * s);
    ctx.closePath();
    ctx.fillStyle = isBack ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.34)';
    ctx.fill();
  }

  // Concave carbon-fiber side air-blade duct + gold aero splitter
  ctx.beginPath();
  ctx.moveTo(-0.70 * s, 0.12 * s);
  ctx.bezierCurveTo(-1.04 * s, 0.07 * s, -1.36 * s, 0.05 * s, -1.62 * s, 0.09 * s);
  ctx.lineTo(-1.46 * s, 0.25 * s);
  ctx.bezierCurveTo(-1.18 * s, 0.26 * s, -0.92 * s, 0.22 * s, -0.70 * s, 0.17 * s);
  ctx.closePath();
  ctx.fillStyle = '#090d16';
  ctx.fill();
  ctx.strokeStyle = tintPal
    ? _wcAqVipAlpha(tintPal.finTip || '#fde047', isBack ? 0.50 : 0.88)
    : (isBack ? 'rgba(250,204,21,0.45)' : 'rgba(253,224,71,0.85)');
  ctx.lineWidth = Math.max(0.65, s * 0.018);
  ctx.beginPath();
  ctx.moveTo(-0.82 * s, 0.16 * s); ctx.lineTo(-1.54 * s, 0.16 * s);
  ctx.stroke();

  // Sharp studio clearcoat shoulder crease reflection
  ctx.beginPath();
  ctx.moveTo(0.02 * s, 0.09 * s);
  ctx.bezierCurveTo(-0.46 * s, 0.04 * s, -1.04 * s, 0.03 * s, -1.58 * s, 0.06 * s);
  ctx.strokeStyle = isBack ? 'rgba(255,220,220,0.24)' : 'rgba(255,255,255,0.78)';
  ctx.lineWidth = Math.max(0.85, s * 0.026);
  ctx.stroke();

  // Lower forged-carbon rocker skirt
  ctx.beginPath();
  ctx.moveTo(0.02 * s, 0.25 * s);
  ctx.quadraticCurveTo(-0.78 * s, 0.36 * s, -1.60 * s, 0.12 * s);
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = Math.max(1.5, s * 0.056);
  ctx.stroke();

  // Sleek recessed gold crest badge near front fender
  if (!isBack) {
    ctx.save();
    ctx.translate(-0.28 * s, 0.16 * s);
    ctx.beginPath();
    ctx.moveTo(-0.056 * s, -0.056 * s);
    ctx.lineTo(0.056 * s, -0.056 * s);
    ctx.lineTo(0.048 * s, 0.022 * s);
    ctx.lineTo(0, 0.072 * s);
    ctx.lineTo(-0.048 * s, 0.022 * s);
    ctx.closePath();
    ctx.fillStyle = '#facc15'; ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.85)'; ctx.lineWidth = Math.max(0.45, s * 0.014); ctx.stroke();
    ctx.fillStyle = '#090d16';
    ctx.beginPath(); ctx.ellipse(0, 0.004 * s, 0.016 * s, 0.026 * s, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  ctx.strokeStyle = isBack ? 'rgba(254,202,202,0.26)' : 'rgba(255,235,235,0.58)';
  ctx.lineWidth = Math.max(0.65, s * 0.018);
  ctx.stroke();

  if (!isBack && !lowDetail) {
    ctx.save();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(0.95, s * 0.026);
    ctx.beginPath(); ctx.moveTo(-0.08 * s, 0.00 * s); ctx.lineTo(-0.02 * s, -0.07 * s); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.12 * s, -0.07 * s);
    ctx.quadraticCurveTo(-0.01 * s, -0.12 * s, 0.06 * s, -0.07 * s);
    ctx.quadraticCurveTo(-0.02 * s, -0.03 * s, -0.12 * s, -0.07 * s);
    ctx.closePath();
    ctx.fillStyle = tintPal ? (tintPal.bodyMid || '#ef2323') : '#ef2323'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.5; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function _wcAqDrawVipFerrariDragon3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var scaleMul = Math.max(1.0, Math.min(1.62, Number(spec.scale) || 1.52));
  var s = baseR * 0.82 * scaleMul;
  var t = noAnim ? 0 : (phase * 0.36);
  var isTinted = !!(spec && spec.isCustomTinted && spec.pal);
  var tp = isTinted ? spec.pal : null;
  var nowTs = Date.now();
  var isBreathing = !!(pl && pl.aqBreathUntil && nowTs < pl.aqBreathUntil);
  var isPearlFired = !!(pl && pl.aqPearlFiredUntil && nowTs < pl.aqPearlFiredUntil);
  var openFactor = (flare > 0.15 || isBreathing)
    ? Math.min(1, 0.58 + Math.max(flare, isBreathing ? 1 : 0) * 0.42)
    : (noAnim ? 0.55 : Math.max(0.14, Math.min(0.92, (Math.sin(t * 0.95 + 0.4) + 0.30) * 0.95)));

  // +15% longer sinuous Eastern Dragon Spine (18 segments, L = s * 4.95)
  var N = 18;
  var L = s * 4.95;
  var widths = [
    0.030, 0.116, 0.170, 0.194, 0.194, 0.172, 0.142,
    0.112, 0.088, 0.070, 0.057, 0.046, 0.038, 0.031, 0.025, 0.020, 0.015, 0.011
  ];
  var spine = [];
  for (var i = 0; i < N; i++) {
    var u = i / (N - 1);
    var x = L * (0.37 - u);
    var amp = L * (0.008 + Math.pow(u, 1.55) * 0.095);
    var y = noAnim ? 0 : (Math.sin(t * 2.8 - u * 5.2) * amp);
    spine.push({ x: x, y: y, u: u, halfW: L * widths[i], tx: -1, ty: 0, nx: 0, ny: -1 });
  }
  for (var j = 0; j < N; j++) {
    var p = spine[Math.max(0, j - 1)], n = spine[Math.min(N - 1, j + 1)];
    var dx = n.x - p.x, dy = n.y - p.y, len = Math.hypot(dx, dy) || 1;
    spine[j].tx = dx / len; spine[j].ty = dy / len;
    spine[j].nx = -dy / len; spine[j].ny = dx / len; // guaranteed ny < 0 (UP!)
  }
  var head = spine[1], neck = spine[2], shoulder = spine[3], tip = spine[N - 1], prevTip = spine[N - 2];

  // Sculpted Tapered Organic 3D Ivory-Gold Antler Horn (filled volumetric polygon)
  function drawTaperedBranch(x0, y0, cx1, cy1, x1, y1, w0, w1, isBack) {
    var bdx = x1 - x0, bdy = y1 - y0, blen = Math.hypot(bdx, bdy) || 1;
    var px = -bdy / blen, py = bdx / blen;
    ctx.beginPath();
    ctx.moveTo(x0 + px * w0, y0 + py * w0);
    ctx.quadraticCurveTo(cx1 + px * (w0 + w1) * 0.45, cy1 + py * (w0 + w1) * 0.45, x1 + px * w1, y1 + py * w1);
    ctx.lineTo(x1 - px * w1, y1 - py * w1);
    ctx.quadraticCurveTo(cx1 - px * (w0 + w1) * 0.45, cy1 - py * (w0 + w1) * 0.45, x0 - px * w0, y0 - py * w0);
    ctx.closePath();
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    if (isBack) {
      g.addColorStop(0, '#78350f'); g.addColorStop(0.45, '#b45309'); g.addColorStop(1, '#fde047');
    } else {
      g.addColorStop(0, '#b45309'); g.addColorStop(0.32, '#f59e0b'); g.addColorStop(0.75, '#fef08a'); g.addColorStop(1, '#ffffff');
    }
    ctx.fillStyle = g; ctx.fill();
    if (!lowDetail) {
      ctx.beginPath();
      ctx.moveTo(x0 + px * w0 * 0.45, y0 + py * w0 * 0.45);
      ctx.quadraticCurveTo(cx1 + px * (w0 + w1) * 0.25, cy1 + py * (w0 + w1) * 0.25, x1, y1);
      ctx.strokeStyle = isBack ? 'rgba(254,240,138,0.32)' : 'rgba(255,255,255,0.72)';
      ctx.lineWidth = Math.max(0.6, w0 * 0.32); ctx.lineCap = 'round'; ctx.stroke();
    }
  }
  function drawAntlerHorn(hx0, hy0, hScale, isBack) {
    ctx.save();
    ctx.translate(hx0, hy0);
    ctx.scale(hScale, hScale);
    if (isBack) ctx.rotate(0.14);
    drawTaperedBranch(0, 0.04 * s, -0.22 * s, -0.52 * s, -0.70 * s, -1.06 * s, 0.088 * s, 0.012 * s, isBack);
    drawTaperedBranch(-0.18 * s, -0.40 * s, -0.10 * s, -0.62 * s, -0.02 * s, -0.82 * s, 0.052 * s, 0.008 * s, isBack);
    drawTaperedBranch(-0.42 * s, -0.74 * s, -0.34 * s, -0.94 * s, -0.26 * s, -1.14 * s, 0.040 * s, 0.007 * s, isBack);
    ctx.restore();
  }

  function drawLuxuryGlint(gx, gy, gr, al, col) {
    ctx.save();
    ctx.translate(gx, gy);
    ctx.globalAlpha = al;
    var halo = ctx.createRadialGradient(0, 0, 0, 0, 0, gr * 1.15);
    halo.addColorStop(0, col);
    halo.addColorStop(0.35, 'rgba(254,240,138,0.45)');
    halo.addColorStop(1, 'rgba(254,240,138,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 0, gr * 1.15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(0.55, gr * 0.11);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-gr, 0); ctx.lineTo(gr, 0);
    ctx.moveTo(0, -gr); ctx.lineTo(0, gr);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, Math.max(0.65, gr * 0.16), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function traceRuffledOrganzaFan(maxR, spanAng, phaseShift, ruffleAmp) {
    var steps = lowDetail ? 22 : 42;
    var pts = [];
    for (var k = 0; k <= steps; k++) {
      var f = k / steps;
      var ang = -spanAng * 0.5 + f * spanAng;
      var dome = 1 - Math.pow(Math.abs(ang) / (spanAng * 0.54), 2.2) * 0.24;
      var ruf = 1 + Math.sin(ang * 8 - t * 3.0 + phaseShift) * ruffleAmp
                  + Math.sin(ang * 14 + t * 2.2 - phaseShift) * (ruffleAmp * 0.32);
      var rad = maxR * dome * ruf;
      pts.push({
        x: Math.cos(ang) * rad,
        y: Math.sin(ang) * rad + (noAnim ? 0 : Math.sin(t * 2.8 - f * 3.8) * s * 0.08)
      });
    }
    ctx.beginPath();
    ctx.moveTo(-0.16 * s, 0);
    ctx.quadraticCurveTo(pts[0].x * 0.46, pts[0].y * 0.56, pts[0].x, pts[0].y);
    for (var k2 = 1; k2 < pts.length; k2++) {
      var p0 = pts[k2 - 1], p1 = pts[k2];
      ctx.quadraticCurveTo(p0.x, p0.y, (p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5);
    }
    var last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.quadraticCurveTo(last.x * 0.46, last.y * 0.56, -0.16 * s, 0);
    ctx.closePath();
  }

  // 1A. FAR (BACK) 3D Perspective Antler Horn
  drawAntlerHorn(neck.x + 0.20 * s, neck.y - neck.halfW * 0.80, 0.86, true);

  // 1B. FAR (BACK) Ferrari Dihedral Butterfly Door (mounted cleanly on mid-shoulder spine[3], lifting UPWARD!)
  ctx.save();
  ctx.translate(shoulder.x + 0.14 * s, shoulder.y - shoulder.halfW * 0.56);
  _wcAqDrawFerrariDoorWing3D(ctx, s * 1.00, openFactor, true, lowDetail, tp);
  ctx.restore();

  // 2. GRAND IMPERIAL 3-LAYER TRANSLUCENT SHIMMERING ORGANZA SILK TAIL + CELESTIAL STREAMER RIBBONS
  var tipAng = Math.atan2(tip.y - prevTip.y, tip.x - prevTip.x);
  var veilR = s * (3.15 + openFactor * 0.40);

  if (!lowDetail) {
    ctx.save();
    for (var side = -1; side <= 1; side += 2) {
      var sA = spine[10], sM1 = spine[13], sM2 = spine[15], sE = spine[17];
      var w1 = noAnim ? 0 : Math.sin(t * 3.0 + side * 1.2) * s * 0.14;
      var p0x = sA.x + side * sA.nx * sA.halfW * 0.55;
      var p0y = sA.y + side * sA.ny * sA.halfW * 0.55;
      var c1x = sM1.x + side * sM1.nx * (s * 0.68 + openFactor * 0.12 * s) + sM1.tx * s * 0.25;
      var c1y = sM1.y + side * sM1.ny * (s * 0.68 + openFactor * 0.12 * s) + w1;
      var c2x = sM2.x + side * sM2.nx * (s * 1.18 + openFactor * 0.16 * s) + sM2.tx * s * 0.55;
      var c2y = sM2.y + side * sM2.ny * (s * 1.18 + openFactor * 0.16 * s) - w1 * 0.6;
      var endX = tip.x + side * tip.nx * (s * 1.48 + openFactor * 0.20 * s) + tip.tx * s * 0.92;
      var endY = tip.y + side * tip.ny * (s * 1.48 + openFactor * 0.20 * s);

      ctx.beginPath();
      ctx.moveTo(p0x, p0y);
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, endX, endY);
      ctx.quadraticCurveTo(tip.x + side * tip.nx * s * 0.68 + tip.tx * s * 0.36, tip.y + side * tip.ny * s * 0.68, sE.x, sE.y);
      ctx.closePath();
      var cg = ctx.createLinearGradient(p0x, p0y, endX, endY);
      if (isTinted) {
        cg.addColorStop(0, _wcAqVipAlpha(tp.bodyMid, 0.36));
        cg.addColorStop(0.55, _wcAqVipAlpha(tp.finMid, 0.24));
        cg.addColorStop(1, _wcAqVipAlpha(tp.finTip, 0.04));
      } else {
        cg.addColorStop(0, 'rgba(220, 38, 38, 0.36)');
        cg.addColorStop(0.55, 'rgba(249, 115, 22, 0.24)');
        cg.addColorStop(1, 'rgba(253, 224, 71, 0.04)');
      }
      ctx.fillStyle = cg; ctx.fill();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(tip.x, tip.y);
  ctx.rotate(tipAng);
  var veilSpan = Math.PI * 1.10;

  // 2A. Back Cathedral Organza Gown (luminous Rosso Corsa -> Amber Gold -> Pearl Champagne 3D parallax layer)
  if (!lowDetail) {
    traceRuffledOrganzaFan(veilR * 1.12, veilSpan * 1.05, 1.15, 0.052);
    var backCanopyG = ctx.createRadialGradient(-0.12 * s, 0, 0.20 * s, 0.45 * veilR, 0, veilR * 1.18);
    if (isTinted) {
      backCanopyG.addColorStop(0, _wcAqVipAlpha(tp.bodyMid, 0.48));
      backCanopyG.addColorStop(0.45, _wcAqVipAlpha(tp.finMid, 0.36));
      backCanopyG.addColorStop(0.82, _wcAqVipAlpha(tp.finBlend || tp.finTip, 0.32));
      backCanopyG.addColorStop(1, _wcAqVipAlpha(tp.finTip || '#fef08a', 0.56));
    } else {
      backCanopyG.addColorStop(0, 'rgba(220, 38, 38, 0.52)');
      backCanopyG.addColorStop(0.40, 'rgba(239, 68, 68, 0.38)');
      backCanopyG.addColorStop(0.74, 'rgba(245, 158, 11, 0.36)');
      backCanopyG.addColorStop(1, 'rgba(254, 240, 138, 0.58)');
    }
    ctx.fillStyle = backCanopyG;
    ctx.fill();
    ctx.strokeStyle = isTinted ? _wcAqVipAlpha(tp.finTip || '#fef08a', 0.56) : 'rgba(254, 240, 138, 0.62)';
    ctx.lineWidth = Math.max(0.85, s * 0.025);
    ctx.stroke();
  }

  // 2B. Main Continuous Ruffled Translucent Organza Canopy + Deep 3D Silk Pleats + Golden Filigree Rays
  traceRuffledOrganzaFan(veilR, veilSpan, 0, 0.044);
  var canopyG = ctx.createRadialGradient(-0.10 * s, 0, 0.15 * s, 0.45 * veilR, 0, veilR * 1.06);
  if (isTinted) {
    canopyG.addColorStop(0, _wcAqVipAlpha(tp.bodyMid, 0.62));
    canopyG.addColorStop(0.36, _wcAqVipAlpha(tp.finMid, 0.46));
    canopyG.addColorStop(0.72, _wcAqVipAlpha(tp.finBlend || tp.finTip, 0.38));
    canopyG.addColorStop(1, _wcAqVipAlpha(tp.finTip || '#ffffff', 0.68));
  } else {
    canopyG.addColorStop(0, 'rgba(220, 38, 38, 0.64)');
    canopyG.addColorStop(0.32, 'rgba(249, 115, 22, 0.48)');
    canopyG.addColorStop(0.64, 'rgba(250, 204, 21, 0.42)');
    canopyG.addColorStop(0.88, 'rgba(254, 249, 195, 0.46)');
    canopyG.addColorStop(1, 'rgba(255, 253, 240, 0.72)');
  }
  ctx.fillStyle = canopyG;
  ctx.fill();

  ctx.save();
  ctx.clip();
  var foldCnt = lowDetail ? 9 : 19;
  for (var fi = 0; fi < foldCnt; fi++) {
    var a0 = -veilSpan * 0.48 + (fi / Math.max(1, foldCnt - 1)) * (veilSpan * 0.96);
    var sh = noAnim ? 0.68 : (0.5 + 0.5 * Math.sin(t * 3.8 - fi * 0.62));
    var fLen = veilR * 1.14;
    var cAng = a0 + (noAnim ? 0 : Math.sin(t * 2.8 - fi * 0.65) * 0.042);
    var fx = Math.cos(cAng) * fLen, fy = Math.sin(cAng) * fLen;
    var fpx = -Math.sin(cAng) * (veilR * 0.068), fpy = Math.cos(cAng) * (veilR * 0.068);

    ctx.beginPath();
    ctx.moveTo(-0.08 * s, 0);
    ctx.quadraticCurveTo(fx * 0.52 + fpx * 0.9, fy * 0.52 + fpy * 0.9, fx + fpx * 1.35, fy + fpy * 1.35);
    ctx.lineTo(fx - fpx * 1.35, fy - fpy * 1.35);
    ctx.quadraticCurveTo(fx * 0.52 - fpx * 0.9, fy * 0.52 - fpy * 0.9, -0.08 * s, 0);
    ctx.closePath();

    var foldG = ctx.createLinearGradient(0, 0, fx, fy);
    if (fi % 2 === 0) {
      foldG.addColorStop(0, 'rgba(255, 250, 220, 0.08)');
      foldG.addColorStop(0.55, 'rgba(254, 240, 138, ' + (0.16 + sh * 0.24).toFixed(2) + ')');
      foldG.addColorStop(1, 'rgba(255, 255, 255, ' + (0.24 + sh * 0.30).toFixed(2) + ')');
    } else {
      foldG.addColorStop(0, 'rgba(185, 28, 28, 0.22)');
      foldG.addColorStop(0.60, 'rgba(217, 119, 6, 0.14)');
      foldG.addColorStop(1, 'rgba(254, 243, 199, 0.08)');
    }
    ctx.fillStyle = foldG;
    ctx.fill();

    if (!lowDetail) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(fx * 0.48 + fpx * 0.26, fy * 0.48 + fpy * 0.26, fx * 0.96, fy * 0.96);
      ctx.strokeStyle = 'rgba(254, 249, 195, ' + (0.24 + sh * 0.28).toFixed(2) + ')';
      ctx.lineWidth = Math.max(0.55, s * 0.017);
      ctx.stroke();
    }
  }
  // Royal Gold Filigree Arcs across the mid-canopy (exclusive imperial embroidery motif)
  if (!lowDetail) {
    ctx.strokeStyle = isTinted ? _wcAqVipAlpha(tp.finTip || '#fef08a', 0.40) : 'rgba(254, 240, 138, 0.42)';
    ctx.lineWidth = Math.max(0.75, s * 0.022);
    ctx.beginPath();
    ctx.arc(0, 0, veilR * 0.64, -veilSpan * 0.44, veilSpan * 0.44);
    ctx.stroke();
    ctx.strokeStyle = isTinted ? _wcAqVipAlpha(tp.finTip || '#ffffff', 0.34) : 'rgba(255, 253, 240, 0.36)';
    ctx.lineWidth = Math.max(0.6, s * 0.015);
    ctx.beginPath();
    ctx.arc(0, 0, veilR * 0.80, -veilSpan * 0.46, veilSpan * 0.46);
    ctx.stroke();
  }
  ctx.restore();

  // Double-trimmed pearl-gold scalloped outer hem
  var hemG = ctx.createRadialGradient(0, 0, veilR * 0.48, 0, 0, veilR * 1.06);
  hemG.addColorStop(0, 'rgba(254, 240, 138, 0)');
  hemG.addColorStop(0.70, 'rgba(254, 240, 138, 0.42)');
  hemG.addColorStop(1, 'rgba(255, 253, 240, 0.94)');
  traceRuffledOrganzaFan(veilR, veilSpan, 0, 0.044);
  ctx.strokeStyle = hemG;
  ctx.lineWidth = Math.max(1.2, s * 0.040);
  ctx.stroke();

  // 2C. 3 Long Flowing S-Curved Celestial Imperial Silk Streamer Ribbons trailing gracefully backward!
  if (!lowDetail) {
    var streamers = [
      { ang: -0.34, len: veilR * 1.32, w: s * 0.16, curl: -0.26, phase: 0.4 },
      { ang:  0.00, len: veilR * 1.44, w: s * 0.19, curl:  0.14, phase: 1.7 },
      { ang:  0.34, len: veilR * 1.32, w: s * 0.16, curl:  0.26, phase: 3.0 }
    ];
    for (var sri = 0; sri < streamers.length; sri++) {
      var sr = streamers[sri];
      var sWave1 = noAnim ? 0 : Math.sin(t * 3.0 - sr.phase) * s * 0.22;
      var sWave2 = noAnim ? 0 : Math.cos(t * 2.7 - sr.phase * 1.2) * s * 0.30;
      var sdx = Math.cos(sr.ang), sdy = Math.sin(sr.ang);
      var spx = -sdy, spy = sdx;
      var sc1x = sdx * sr.len * 0.36 + spx * (sr.curl * sr.len * 0.22 + sWave1 * 0.6);
      var sc1y = sdy * sr.len * 0.36 + spy * (sr.curl * sr.len * 0.22 + sWave1 * 0.6);
      var sc2x = sdx * sr.len * 0.72 - spx * (sr.curl * sr.len * 0.16 - sWave2 * 0.7);
      var sc2y = sdy * sr.len * 0.72 - spy * (sr.curl * sr.len * 0.16 - sWave2 * 0.7);
      var stx = sdx * sr.len + spx * (sr.curl * sr.len * 0.10 + sWave2);
      var sty = sdy * sr.len + spy * (sr.curl * sr.len * 0.10 + sWave2);

      ctx.beginPath();
      ctx.moveTo(spx * sr.w * 0.48, spy * sr.w * 0.48);
      ctx.bezierCurveTo(sc1x + spx * sr.w * 0.62, sc1y + spy * sr.w * 0.62, sc2x + spx * sr.w * 0.30, sc2y + spy * sr.w * 0.30, stx, sty);
      ctx.bezierCurveTo(sc2x - spx * sr.w * 0.30, sc2y - spy * sr.w * 0.30, sc1x - spx * sr.w * 0.62, sc1y - spy * sr.w * 0.62, -spx * sr.w * 0.48, -spy * sr.w * 0.48);
      ctx.closePath();
      var srg = ctx.createLinearGradient(0, 0, stx, sty);
      if (isTinted) {
        srg.addColorStop(0, _wcAqVipAlpha(tp.finMid || tp.bodyMid, 0.56));
        srg.addColorStop(0.55, _wcAqVipAlpha(tp.finBlend || tp.finTip, 0.52));
        srg.addColorStop(1, _wcAqVipAlpha(tp.finTip || '#ffffff', 0.90));
      } else {
        srg.addColorStop(0, 'rgba(220, 38, 38, 0.48)');
        srg.addColorStop(0.45, 'rgba(245, 158, 11, 0.58)');
        srg.addColorStop(0.80, 'rgba(254, 240, 138, 0.78)');
        srg.addColorStop(1, 'rgba(255, 255, 255, 0.94)');
      }
      ctx.fillStyle = srg;
      ctx.fill();
    }
  }

  // 3. Eastern Dragon Liquid-Gold Flame-Tuft Core (grand imperial plume framing inside the luminous organza veil!)
  var plumeScale = s * (1.92 + openFactor * 0.24);
  var strandSpecs = lowDetail ? [
    { ang: -0.96, len: 0.96, w: 0.16, curl: -0.24, layer: 0 },
    { ang: -0.44, len: 1.22, w: 0.17, curl: -0.15, layer: 0 },
    { ang:  0.02, len: 1.30, w: 0.17, curl:  0.06, layer: 0 },
    { ang:  0.48, len: 1.18, w: 0.16, curl:  0.16, layer: 0 },
    { ang:  0.96, len: 0.94, w: 0.15, curl:  0.25, layer: 0 },
    { ang: -0.46, len: 1.12, w: 0.14, curl: -0.13, layer: 1 },
    { ang:  0.02, len: 1.24, w: 0.15, curl:  0.04, layer: 1 },
    { ang:  0.48, len: 1.10, w: 0.14, curl:  0.14, layer: 1 },
    { ang:  0.00, len: 1.04, w: 0.11, curl:  0.02, layer: 2 }
  ] : [
    { ang: -1.06, len: 0.96, w: 0.15, curl: -0.28, layer: 0 },
    { ang: -0.76, len: 1.14, w: 0.16, curl: -0.22, layer: 0 },
    { ang: -0.46, len: 1.26, w: 0.17, curl: -0.15, layer: 0 },
    { ang: -0.16, len: 1.32, w: 0.17, curl: -0.06, layer: 0 },
    { ang:  0.16, len: 1.30, w: 0.17, curl:  0.08, layer: 0 },
    { ang:  0.48, len: 1.22, w: 0.16, curl:  0.17, layer: 0 },
    { ang:  0.78, len: 1.10, w: 0.15, curl:  0.23, layer: 0 },
    { ang:  1.06, len: 0.94, w: 0.14, curl:  0.28, layer: 0 },
    { ang: -0.78, len: 1.02, w: 0.13, curl: -0.20, layer: 1 },
    { ang: -0.46, len: 1.18, w: 0.14, curl: -0.13, layer: 1 },
    { ang: -0.16, len: 1.26, w: 0.15, curl: -0.04, layer: 1 },
    { ang:  0.16, len: 1.26, w: 0.15, curl:  0.06, layer: 1 },
    { ang:  0.46, len: 1.16, w: 0.14, curl:  0.15, layer: 1 },
    { ang:  0.78, len: 1.00, w: 0.13, curl:  0.21, layer: 1 },
    { ang: -0.38, len: 0.98, w: 0.10, curl: -0.11, layer: 2 },
    { ang:  0.00, len: 1.10, w: 0.11, curl:  0.02, layer: 2 },
    { ang:  0.38, len: 0.98, w: 0.10, curl:  0.11, layer: 2 }
  ];

  for (var si = 0; si < strandSpecs.length; si++) {
    var st = strandSpecs[si];
    var sl = plumeScale * st.len;
    var bw = plumeScale * st.w;
    var sw = noAnim ? 0 : (Math.sin(t * 3.4 - si * 0.7) * plumeScale * 0.08);
    var dirX = Math.cos(st.ang), dirY = Math.sin(st.ang);
    var perpX = -dirY, perpY = dirX;
    var r0x = -0.06 * s, r0y = 0;
    var c1x = dirX * sl * 0.36 + perpX * (st.curl * sl * 0.42 + sw * 0.5);
    var c1y = dirY * sl * 0.36 + perpY * (st.curl * sl * 0.42 + sw * 0.5);
    var c2x = dirX * sl * 0.72 - perpX * (st.curl * sl * 0.28 - sw * 0.85);
    var c2y = dirY * sl * 0.72 - perpY * (st.curl * sl * 0.28 - sw * 0.85);
    var pTipX = dirX * sl + perpX * (st.curl * sl * 0.34 + sw);
    var pTipY = dirY * sl + perpY * (st.curl * sl * 0.34 + sw);

    ctx.beginPath();
    ctx.moveTo(r0x + perpX * bw * 0.42, r0y + perpY * bw * 0.42);
    ctx.bezierCurveTo(c1x + perpX * bw * 0.65, c1y + perpY * bw * 0.65, c2x + perpX * bw * 0.34, c2y + perpY * bw * 0.34, pTipX, pTipY);
    ctx.bezierCurveTo(c2x - perpX * bw * 0.30, c2y - perpY * bw * 0.30, c1x - perpX * bw * 0.58, c1y - perpY * bw * 0.58, r0x - perpX * bw * 0.42, r0y - perpY * bw * 0.42);
    ctx.closePath();

    var fg = ctx.createLinearGradient(r0x, r0y, pTipX, pTipY);
    if (isTinted) {
      if (st.layer === 0) {
        fg.addColorStop(0, tp.bodyDark || '#1e293b'); fg.addColorStop(0.35, tp.finMid || tp.bodyMid); fg.addColorStop(1, tp.finTip || '#fef08a');
      } else if (st.layer === 1) {
        fg.addColorStop(0, tp.finBase || tp.bodyMid); fg.addColorStop(0.45, tp.finBlend || tp.finMid); fg.addColorStop(1, '#ffffff');
      } else {
        fg.addColorStop(0, tp.finMid || '#f59e0b'); fg.addColorStop(0.55, tp.finTip || '#fef08a'); fg.addColorStop(1, '#ffffff');
      }
    } else if (st.layer === 0) {
      fg.addColorStop(0, '#991b1b'); fg.addColorStop(0.32, '#d97706'); fg.addColorStop(0.76, '#f59e0b'); fg.addColorStop(1, '#fde047');
    } else if (st.layer === 1) {
      fg.addColorStop(0, '#b45309'); fg.addColorStop(0.30, '#f59e0b'); fg.addColorStop(0.76, '#fde047'); fg.addColorStop(1, '#fef9c3');
    } else {
      fg.addColorStop(0, '#f59e0b'); fg.addColorStop(0.55, '#fef08a'); fg.addColorStop(1, '#ffffff');
    }
    ctx.fillStyle = fg; ctx.fill();
  }

  // 3B. Front Sheer Gossamer Organza Overlay + Fine Shimmering Stardust & Dainty Glints
  if (!isGhost) {
    if (!lowDetail) {
      traceRuffledOrganzaFan(veilR * 0.86, veilSpan * 0.88, 1.8, 0.036);
      var frontVeilG = ctx.createRadialGradient(0, 0, 0.1 * s, 0.4 * veilR, 0, veilR * 0.90);
      frontVeilG.addColorStop(0, 'rgba(255, 255, 255, 0)');
      frontVeilG.addColorStop(0.55, 'rgba(254, 240, 138, 0.10)');
      frontVeilG.addColorStop(1, 'rgba(255, 253, 245, 0.24)');
      ctx.fillStyle = frontVeilG; ctx.fill();
    }
    var dustCnt = lowDetail ? 9 : 22;
    for (var di = 0; di < dustCnt; di++) {
      var dAng = -veilSpan * 0.46 + ((di * 0.6180339) % 1) * (veilSpan * 0.92);
      var dRad = veilR * (0.28 + ((di * 0.413) % 0.70));
      var dTw = noAnim ? 0.75 : Math.pow(0.5 + 0.5 * Math.sin(t * 4.8 + di * 1.77), 2);
      if (dTw < 0.18) continue;
      var dxp = Math.cos(dAng) * dRad;
      var dyp = Math.sin(dAng) * dRad + (noAnim ? 0 : Math.sin(t * 2.8 - di) * s * 0.06);
      ctx.save();
      ctx.globalAlpha = 0.22 + dTw * 0.72;
      ctx.fillStyle = (di % 3 === 0) ? '#ffffff' : ((di % 3 === 1) ? '#fef08a' : '#fde68a');
      ctx.beginPath(); ctx.arc(dxp, dyp, Math.max(0.75, s * (0.022 + (di % 3) * 0.012) * (0.7 + dTw * 0.5)), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    var glintCnt = lowDetail ? 3 : 6;
    for (var gi = 0; gi < glintCnt; gi++) {
      var gAng = -veilSpan * 0.42 + ((gi * 0.381966 + 0.12) % 0.84) * veilSpan;
      var gRad = veilR * (0.64 + (gi % 3) * 0.13);
      var gTw = noAnim ? 0.85 : Math.pow(0.5 + 0.5 * Math.sin(t * 5.2 + gi * 2.31), 2);
      if (gTw < 0.22) continue;
      drawLuxuryGlint(Math.cos(gAng) * gRad, Math.sin(gAng) * gRad, Math.max(1.8, s * (0.095 + gTw * 0.065)), 0.35 + gTw * 0.65, gi % 2 === 0 ? '#ffffff' : '#fef08a');
    }
  }
  ctx.restore();

  // 4. LUSH 2-LAYER CRIMSON-GOLD DORSAL FLAME FIN RIDGE ON TOP OF BACK (ny < 0 = UP)
  ctx.save();
  var maxLayer = lowDetail ? 1 : 2;
  var ridgeStep = lowDetail ? 2 : 1;
  for (var dLayer = 0; dLayer < maxLayer; dLayer++) {
    for (var ri = 2; ri < N - 1; ri += ridgeStep) {
      var rsp = spine[ri];
      var rFrac = (ri - 2) / (N - 3);
      var lickH = s * (dLayer === 0 ? 0.58 : 0.42) * (1 - rFrac * 0.50) * (ri % 2 === 0 ? 1.12 : 0.88);
      var rSway = noAnim ? 0 : Math.sin(t * 3.1 - ri * 0.65 + dLayer) * s * 0.07;
      var bx = rsp.x + rsp.nx * rsp.halfW * 0.78;
      var by = rsp.y + rsp.ny * rsp.halfW * 0.78;
      var rtx = bx + rsp.nx * lickH + rsp.tx * lickH * (dLayer === 0 ? 1.18 : 1.02) + rSway * 0.3;
      var rty = by + rsp.ny * lickH + rsp.ty * lickH * (dLayer === 0 ? 1.18 : 1.02) + rSway;
      var wBase = Math.max(1.8, rsp.halfW * (dLayer === 0 ? 0.58 : 0.44));

      ctx.beginPath();
      ctx.moveTo(bx - rsp.tx * wBase * 0.72, by - rsp.ty * wBase * 0.72);
      ctx.bezierCurveTo(bx + rsp.nx * lickH * 0.66, by + rsp.ny * lickH * 0.66, rtx - rsp.tx * lickH * 0.30, rty - rsp.ty * lickH * 0.30, rtx, rty);
      ctx.bezierCurveTo((bx + rtx) * 0.5 + rsp.tx * wBase * 0.32, (by + rty) * 0.5 + rsp.ty * wBase * 0.32, bx + rsp.tx * wBase * 0.72, by + rsp.ty * wBase * 0.72, bx + rsp.tx * wBase * 0.72, by + rsp.ty * wBase * 0.72);
      ctx.closePath();
      var flG = ctx.createLinearGradient(bx, by, rtx, rty);
      if (isTinted) {
        if (dLayer === 0) {
          flG.addColorStop(0, tp.bodyDark || '#1e293b'); flG.addColorStop(0.55, tp.bodyMid || '#dc2626'); flG.addColorStop(1, _wcAqVipAlpha(tp.finMid || tp.bodyHi, 0.88));
        } else {
          flG.addColorStop(0, tp.finMid || tp.bodyMid); flG.addColorStop(0.55, tp.finBlend || tp.finTip); flG.addColorStop(1, _wcAqVipAlpha(tp.finTip || '#ffffff', 0.92));
        }
      } else if (dLayer === 0) {
        flG.addColorStop(0, '#6b0f0f'); flG.addColorStop(0.55, '#b91c1c'); flG.addColorStop(1, 'rgba(239,68,68,0.85)');
      } else {
        flG.addColorStop(0, '#dc2626'); flG.addColorStop(0.55, '#f97316'); flG.addColorStop(1, 'rgba(254,240,138,0.92)');
      }
      ctx.fillStyle = flG; ctx.fill();
    }
  }
  ctx.restore();

  // 5. VOLUMETRIC 3D RUBY-CRIMSON ARTICULATED DRAGON BODY + SHADED SCALES + RIBBED GOLD BELLY
  var topPts = [], botPts = [];
  for (var bi = 0; bi < N; bi++) {
    var bsp = spine[bi];
    topPts.push({ x: bsp.x + bsp.nx * bsp.halfW, y: bsp.y + bsp.ny * bsp.halfW });
    botPts.push({ x: bsp.x - bsp.nx * bsp.halfW * 1.04, y: bsp.y - bsp.ny * bsp.halfW * 1.04 });
  }
  function traceDragonBody() {
    ctx.beginPath();
    ctx.moveTo(spine[0].x + 0.16 * s, spine[0].y - 0.06 * s);
    ctx.quadraticCurveTo(spine[0].x + 0.04 * s, spine[0].y - 0.24 * s, topPts[1].x, topPts[1].y);
    for (var k = 2; k < N; k++) {
      ctx.quadraticCurveTo(topPts[k - 1].x, topPts[k - 1].y, (topPts[k - 1].x + topPts[k].x) * 0.5, (topPts[k - 1].y + topPts[k].y) * 0.5);
    }
    ctx.lineTo(tip.x, tip.y);
    for (var k2 = N - 2; k2 >= 1; k2--) {
      ctx.quadraticCurveTo(botPts[k2 + 1].x, botPts[k2 + 1].y, (botPts[k2 + 1].x + botPts[k2].x) * 0.5, (botPts[k2 + 1].y + botPts[k2].y) * 0.5);
    }
    ctx.quadraticCurveTo(spine[0].x + 0.06 * s, spine[0].y + 0.22 * s, spine[0].x + 0.16 * s, spine[0].y - 0.06 * s);
    ctx.closePath();
  }

  var bg = ctx.createLinearGradient(0, -0.78 * s, 0, 0.78 * s);
  if (isTinted) {
    bg.addColorStop(0, tp.bodyHi || '#f8fafc');
    bg.addColorStop(0.28, tp.bodyMid || '#dc2626');
    bg.addColorStop(0.72, tp.bodyDark || '#1e293b');
    bg.addColorStop(1, '#090d16');
  } else {
    bg.addColorStop(0, '#ff6b6b');
    bg.addColorStop(0.18, '#dc2626');
    bg.addColorStop(0.48, '#991b1b');
    bg.addColorStop(0.78, '#580c0c');
    bg.addColorStop(1, '#220404');
  }
  traceDragonBody(); ctx.fillStyle = bg; ctx.fill();

  ctx.save(); traceDragonBody(); ctx.clip();
  // Volumetric Shaded 3D Ruby-Gold Scales (backward PI*0.52..PI*1.48, zero harsh wireframes!)
  if (!lowDetail) {
    var sRows = [-0.64, -0.34, -0.04];
    for (var sci = 2; sci < N - 1; sci++) {
      var scSp = spine[sci];
      var glint = noAnim ? 0.65 : (0.42 + 0.58 * Math.sin(t * 2.2 - sci * 0.55));
      for (var srIdx = 0; srIdx < sRows.length; srIdx++) {
        var sx = scSp.x + (srIdx % 2) * 0.06 * s;
        var sy = scSp.y + sRows[srIdx] * scSp.halfW * 1.04;
        var sr = Math.max(1.5, scSp.halfW * 0.40);
        ctx.beginPath(); ctx.arc(sx, sy, sr, Math.PI * 0.52, Math.PI * 1.48);
        var scG = ctx.createRadialGradient(sx - sr * 0.25, sy - sr * 0.25, sr * 0.1, sx, sy, sr);
        if (isTinted) {
          scG.addColorStop(0, _wcAqVipAlpha(tp.bodyHi || '#ffffff', 0.20 + glint * 0.26));
          scG.addColorStop(0.65, _wcAqVipAlpha(tp.bodyMid || '#dc2626', 0.18));
          scG.addColorStop(1, _wcAqVipAlpha(tp.bodyDark || '#0f172a', 0.54));
        } else {
          scG.addColorStop(0, 'rgba(255, 195, 165, ' + (0.18 + glint * 0.24).toFixed(2) + ')');
          scG.addColorStop(0.65, 'rgba(185, 28, 28, 0.18)');
          scG.addColorStop(1, 'rgba(55, 6, 12, 0.52)');
        }
        ctx.fillStyle = scG; ctx.fill();
        if (srIdx === 0) {
          ctx.strokeStyle = isTinted
            ? _wcAqVipAlpha(tp.finTip || '#ffffff', 0.18 + glint * 0.24)
            : ('rgba(254, 240, 138, ' + (0.14 + glint * 0.22).toFixed(2) + ')');
          ctx.lineWidth = 0.6; ctx.stroke();
        }
      }
    }
  }

  // Sculpted Ivory-Gold Ribbed Belly Plates ON BOTTOM (-ny > 0 = DOWN)
  var bellyStep = lowDetail ? 2 : 1;
  for (var bli = 1; bli < N - 1; bli += bellyStep) {
    var blSp = spine[bli];
    var bpx = blSp.x - blSp.nx * blSp.halfW * 0.68;
    var bpy = blSp.y - blSp.ny * blSp.halfW * 0.68;
    ctx.beginPath();
    ctx.ellipse(bpx, bpy, Math.max(2.0, blSp.halfW * 0.66), Math.max(1.5, blSp.halfW * 0.35), Math.atan2(blSp.ty, blSp.tx), 0, Math.PI * 2);
    var scuteG = ctx.createLinearGradient(bpx, bpy - blSp.halfW * 0.32, bpx, bpy + blSp.halfW * 0.38);
    scuteG.addColorStop(0, '#fffdf0'); scuteG.addColorStop(0.45, '#fde047'); scuteG.addColorStop(0.85, '#ca8a04'); scuteG.addColorStop(1, '#713f12');
    ctx.fillStyle = scuteG; ctx.fill();
    ctx.strokeStyle = 'rgba(120,53,15,0.42)'; ctx.lineWidth = 0.65; ctx.stroke();
  }

  // Metallic Gold Piping Trim
  ctx.beginPath();
  for (var pi = 1; pi < N - 1; pi++) {
    var psp = spine[pi];
    var ppx = psp.x - psp.nx * psp.halfW * 0.32;
    var ppy = psp.y - psp.ny * psp.halfW * 0.32;
    if (pi === 1) ctx.moveTo(ppx, ppy); else ctx.lineTo(ppx, ppy);
  }
  ctx.strokeStyle = '#fde047'; ctx.lineWidth = Math.max(1.0, s * 0.036); ctx.stroke();

  // Soft Feathered 3D Wet-Gloss Highlight Band (zero hard white stripe!)
  var glossG = ctx.createLinearGradient(0, -0.78 * s, 0, -0.10 * s);
  glossG.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
  glossG.addColorStop(0.45, 'rgba(255, 240, 230, 0.16)');
  glossG.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glossG;
  ctx.fillRect(-L, -s, L * 2, s * 0.92);
  ctx.restore();

  traceDragonBody();
  ctx.strokeStyle = isSafeState ? '#4ade80' : (flare > 0.4 ? '#fe2c55' : 'rgba(254, 240, 138, 0.38)');
  ctx.lineWidth = Math.max(0.85, baseR * 0.055);
  ctx.stroke();

  // 6. SCULPTED 3D EASTERN DRAGON HEAD: Front Horn, Golden Mane, Snout Ridge, Jaw, Whisker & Pearl/Breath!
  drawAntlerHorn(neck.x + 0.00 * s, neck.y - neck.halfW * 0.68, 1.04, false);

  ctx.save();
  var maneCnt = lowDetail ? 3 : 5;
  for (var mi = 0; mi < maneCnt; mi++) {
    var my = neck.y + (-0.24 + mi * (0.52 / Math.max(1, maneCnt - 1))) * s;
    var mLen = (0.48 - Math.abs(mi - (maneCnt - 1) * 0.5) * 0.06) * s;
    ctx.beginPath();
    ctx.moveTo(neck.x + 0.18 * s, my - 0.04 * s);
    ctx.quadraticCurveTo(neck.x - mLen * 0.48, my - 0.11 * s, neck.x - mLen, my + 0.03 * s);
    ctx.quadraticCurveTo(neck.x - mLen * 0.36, my + 0.07 * s, neck.x + 0.16 * s, my + 0.04 * s);
    ctx.closePath();
    var maneG = ctx.createLinearGradient(neck.x + 0.16 * s, my, neck.x - mLen, my);
    maneG.addColorStop(0, '#b45309'); maneG.addColorStop(0.45, '#f59e0b'); maneG.addColorStop(1, '#fef08a');
    ctx.fillStyle = maneG; ctx.fill();
  }

  var snX = spine[0].x + 0.14 * s, snY = spine[0].y - 0.04 * s;
  var noseG = ctx.createRadialGradient(snX - 0.04 * s, snY - 0.10 * s, 0.01 * s, snX - 0.02 * s, snY - 0.08 * s, 0.09 * s);
  noseG.addColorStop(0, '#fef9c3'); noseG.addColorStop(0.55, '#f59e0b'); noseG.addColorStop(1, '#991b1b');
  ctx.fillStyle = noseG;
  ctx.beginPath(); ctx.ellipse(snX - 0.02 * s, snY - 0.08 * s, 0.075 * s, 0.048 * s, -0.25, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = '#3b0707'; ctx.lineWidth = Math.max(1.0, s * 0.032); ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(snX + 0.02 * s, snY + 0.07 * s);
  ctx.quadraticCurveTo(head.x + 0.16 * s, head.y + 0.16 * s, head.x - 0.08 * s, head.y + 0.10 * s);
  ctx.stroke();
  ctx.fillStyle = '#fffdf5';
  ctx.beginPath();
  ctx.moveTo(snX - 0.06 * s, snY + 0.09 * s);
  ctx.lineTo(snX - 0.03 * s, snY + 0.18 * s);
  ctx.lineTo(snX - 0.01 * s, snY + 0.09 * s);
  ctx.closePath(); ctx.fill();

  var ww = noAnim ? 0 : Math.sin(t * 3.4) * 0.12 * s;
  ctx.beginPath();
  ctx.moveTo(snX - 0.04 * s, snY + 0.09 * s);
  ctx.bezierCurveTo(snX + 0.24 * s, snY + 0.28 * s, snX - 0.06 * s, snY + 0.56 * s + ww, snX - 0.54 * s, snY + 0.44 * s - ww);
  var whG = ctx.createLinearGradient(snX, snY, snX - 0.54 * s, snY + 0.44 * s);
  whG.addColorStop(0, '#fef08a'); whG.addColorStop(1, 'rgba(245,158,11,0.55)');
  ctx.strokeStyle = whG; ctx.lineWidth = Math.max(1.1, s * 0.042); ctx.lineCap = 'round'; ctx.stroke();

  if (isBreathing && !isGhost) {
    var mX = snX + 0.08 * s;
    var mY = snY + 0.04 * s;
    var mG = ctx.createRadialGradient(mX, mY, 0.04 * s, mX, mY, 0.42 * s);
    mG.addColorStop(0, '#ffffff');
    mG.addColorStop(0.35, '#fef08a');
    mG.addColorStop(0.70, 'rgba(249,115,22,0.85)');
    mG.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = mG;
    ctx.beginPath(); ctx.arc(mX, mY, 0.42 * s, 0, Math.PI * 2); ctx.fill();
  } else if (!isPearlFired && !isGhost) {
    var pearlX = snX + 0.44 * s;
    var pearlY = snY + 0.05 * s + (noAnim ? 0 : Math.sin(t * 2.8) * 0.06 * s);
    var pearlR = 0.165 * s;
    var pAura = ctx.createRadialGradient(pearlX, pearlY, pearlR * 0.35, pearlX, pearlY, pearlR * 1.85);
    pAura.addColorStop(0, 'rgba(254,240,138,0.62)'); pAura.addColorStop(1, 'rgba(250,204,21,0)');
    ctx.fillStyle = pAura; ctx.beginPath(); ctx.arc(pearlX, pearlY, pearlR * 1.85, 0, Math.PI * 2); ctx.fill();
    var pOrb = ctx.createRadialGradient(pearlX - pearlR * 0.3, pearlY - pearlR * 0.3, pearlR * 0.1, pearlX, pearlY, pearlR);
    pOrb.addColorStop(0, '#ffffff'); pOrb.addColorStop(0.45, '#fef08a'); pOrb.addColorStop(0.85, '#f59e0b'); pOrb.addColorStop(1, '#b45309');
    ctx.fillStyle = pOrb; ctx.beginPath(); ctx.arc(pearlX, pearlY, pearlR, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  _wcAqVipDomeEye(ctx, head.x + 0.06 * s, head.y - head.halfW * 0.16, Math.max(2.2, 0.165 * s), '#facc15', '#ffffff', 0.64);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(head.x - 0.16 * s, head.y - head.halfW * 0.44);
  ctx.quadraticCurveTo(head.x + 0.06 * s, head.y - head.halfW * 0.56, head.x + 0.24 * s, head.y - head.halfW * 0.26);
  ctx.quadraticCurveTo(head.x + 0.06 * s, head.y - head.halfW * 0.36, head.x - 0.16 * s, head.y - head.halfW * 0.44);
  ctx.closePath();
  var browG = ctx.createLinearGradient(head.x - 0.16 * s, head.y - head.halfW * 0.52, head.x + 0.22 * s, head.y - head.halfW * 0.26);
  browG.addColorStop(0, '#facc15'); browG.addColorStop(0.55, '#dc2626'); browG.addColorStop(1, '#450a0a');
  ctx.fillStyle = browG; ctx.fill();
  ctx.restore();

  // 7. NEAR (FRONT) Ferrari Dihedral Butterfly Door Wing (mounted cleanly on mid-shoulder spine[3], lifting UPWARD!)
  ctx.save();
  ctx.translate(shoulder.x + 0.04 * s, shoulder.y - shoulder.halfW * 0.06);
  _wcAqDrawFerrariDoorWing3D(ctx, s * 1.12, openFactor, false, lowDetail, tp);
  ctx.restore();

  // 8. Crystal Avatar Bubble (respects "Foto di Ikan Akuarium" toggle)
  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#facc15', finTip: spec.ringCol || '#f59e0b', bodyMid: spec.tagBg || '#991b1b' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, head.x - 0.45 * s, -1.78 * s + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

function _wcAqDrawVipSquid3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var scaleMul = Math.max(0.95, Math.min(1.42, Number(spec.scale) || 1.18));
  var s = baseR * 0.84 * scaleMul;
  var t = noAnim ? 0 : (phase * 0.36);
  var isTinted = !!(spec && spec.isCustomTinted && spec.pal);
  var tp = isTinted ? spec.pal : null;
  var jetAction = (flare > 0.15)
    ? Math.min(1, 0.55 + flare * 0.45)
    : (noAnim ? 0.35 : Math.max(0, Math.min(1, (Math.sin(t * 1.1 + 1.5) + 0.25) * 1.05)));
  var pulse = noAnim ? 0 : Math.sin(t * (2.6 + jetAction * 1.8));
  var squeeze = 1 - Math.max(0, pulse) * (0.08 + jetAction * 0.08);
  var finWave = noAnim ? 0 : Math.sin(t * 3.8) * 0.16 * s;

  // Jet propulsion water bubble trail
  if (!lowDetail && !noAnim && !isGhost) {
    for (var ji = 0; ji < 3; ji++) {
      var ju = ((t * (0.85 + jetAction * 0.7) + ji * 0.33) % 1);
      var jx = -0.35 * s - ju * 1.85 * s;
      var jy = 0.22 * s + Math.sin(t * 4 + ji) * 0.16 * s;
      ctx.save();
      ctx.globalAlpha = (1 - ju) * (0.35 + jetAction * 0.42);
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 0.95;
      ctx.beginPath(); ctx.arc(jx, jy, Math.max(1.2, (1.6 + ji * 0.6) * (0.5 + ju * 0.7)), 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  // 1. Upper Translucent Rhomboid Mantle Fin
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.75 * s, -0.04 * s);
  ctx.bezierCurveTo(1.42 * s, -0.78 * s * squeeze + finWave, 0.82 * s, -0.92 * s * squeeze - finWave, 0.28 * s, -0.44 * s * squeeze);
  ctx.lineTo(1.55 * s, -0.06 * s);
  ctx.closePath();
  var topFinG = ctx.createLinearGradient(1.1 * s, -0.15 * s, 1.0 * s, -0.92 * s);
  if (isTinted) {
    topFinG.addColorStop(0, _wcAqVipAlpha(tp.finMid, 0.76));
    topFinG.addColorStop(0.55, _wcAqVipAlpha(tp.finBlend || tp.bodyHi, 0.58));
    topFinG.addColorStop(1, _wcAqVipAlpha(tp.finTip || '#bae6fd', 0.46));
  } else {
    topFinG.addColorStop(0, 'rgba(244,114,182,0.74)');
    topFinG.addColorStop(0.55, 'rgba(251,207,232,0.58)');
    topFinG.addColorStop(1, 'rgba(186,230,253,0.44)');
  }
  ctx.fillStyle = topFinG; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.52)'; ctx.lineWidth = 0.85; ctx.stroke();
  ctx.restore();

  // 2. Articulated 3D Arms + 2 Club-Tipped Tentacles (with suction cups)
  var tentConfigs = lowDetail ? [
    { yOff: -0.14, len: 2.60, thick: 0.095, phase: 0.5, isClub: true,  back: true },
    { yOff:  0.14, len: 2.55, thick: 0.095, phase: 2.1, isClub: true,  back: false },
    { yOff: -0.16, len: 2.10, thick: 0.125, phase: 0.8, isClub: false, back: false },
    { yOff:  0.00, len: 2.24, thick: 0.135, phase: 1.6, isClub: false, back: false },
    { yOff:  0.18, len: 2.08, thick: 0.120, phase: 2.7, isClub: false, back: false }
  ] : [
    { yOff: -0.22, len: 2.05, thick: 0.11,  phase: 0.0, isClub: false, back: true },
    { yOff:  0.22, len: 2.00, thick: 0.11,  phase: 1.2, isClub: false, back: true },
    { yOff: -0.12, len: 2.75, thick: 0.095, phase: 0.5, isClub: true,  back: true },
    { yOff:  0.12, len: 2.70, thick: 0.095, phase: 2.1, isClub: true,  back: false },
    { yOff: -0.18, len: 2.18, thick: 0.125, phase: 0.8, isClub: false, back: false },
    { yOff: -0.04, len: 2.30, thick: 0.135, phase: 1.6, isClub: false, back: false },
    { yOff:  0.08, len: 2.25, thick: 0.130, phase: 2.4, isClub: false, back: false },
    { yOff:  0.20, len: 2.10, thick: 0.120, phase: 3.1, isClub: false, back: false }
  ];

  function drawSquidTentacle(cfg) {
    var segs = lowDetail ? 8 : 11;
    var baseX = -0.52 * s, baseY = cfg.yOff * s;
    var pts = [];
    for (var i = 0; i <= segs; i++) {
      var u = i / segs;
      var spread = 1 - jetAction * 0.42;
      var tx = baseX - u * cfg.len * s;
      var ty = baseY * (1 + u * 0.65 * spread) + (noAnim ? 0 : Math.sin(t * (3.4 + jetAction * 2.0) - u * 4.5 + cfg.phase) * (0.06 + u * 0.24 * spread) * s);
      var r = cfg.thick * s * (1 - u * 0.78);
      if (cfg.isClub && u > 0.74 && u < 0.96) r *= 1.92;
      pts.push({ x: tx, y: ty, r: r });
    }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y - pts[0].r);
    for (var ti = 1; ti <= segs; ti++) ctx.lineTo(pts[ti].x, pts[ti].y - pts[ti].r);
    for (var bi = segs; bi >= 0; bi--) ctx.lineTo(pts[bi].x, pts[bi].y + pts[bi].r);
    ctx.closePath();

    var tg = ctx.createLinearGradient(baseX, baseY - 0.15 * s, baseX - cfg.len * s, baseY + 0.15 * s);
    if (isTinted) {
      if (cfg.back) {
        tg.addColorStop(0, tp.bodyDark || '#1e293b'); tg.addColorStop(0.55, tp.finBase || tp.bodyMid); tg.addColorStop(1, tp.finMid || tp.bodyMid);
      } else {
        tg.addColorStop(0, tp.bodyHi || '#ffffff'); tg.addColorStop(0.35, tp.finMid || tp.bodyMid); tg.addColorStop(0.78, tp.finBlend || tp.finMid); tg.addColorStop(1, tp.finTip || '#ffffff');
      }
    } else if (cfg.back) {
      tg.addColorStop(0, '#9d174d'); tg.addColorStop(0.55, '#be185d'); tg.addColorStop(1, '#e11d48');
    } else {
      tg.addColorStop(0, '#fce7f3'); tg.addColorStop(0.35, '#f472b6'); tg.addColorStop(0.75, '#db2777'); tg.addColorStop(1, '#fda4af');
    }
    ctx.fillStyle = tg; ctx.fill();
    ctx.strokeStyle = cfg.back ? 'rgba(80,7,36,0.45)' : 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 0.65; ctx.stroke();

    if (!cfg.back && !lowDetail) {
      ctx.fillStyle = 'rgba(255,250,245,0.84)';
      for (var si = 2; si < segs - 1; si += 2) {
        ctx.beginPath();
        ctx.arc(pts[si].x, pts[si].y + pts[si].r * 0.78, Math.max(0.85, pts[si].r * 0.42), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  for (var tb = 0; tb < tentConfigs.length; tb++) {
    if (tentConfigs[tb].back) drawSquidTentacle(tentConfigs[tb]);
  }

  // 3. Sculpted 3D Head & Collar
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(-0.32 * s, 0, 0.36 * s, 0.34 * s, 0, 0, Math.PI * 2);
  var headG = ctx.createRadialGradient(-0.28 * s, -0.14 * s, 0.04 * s, -0.32 * s, 0.02 * s, 0.42 * s);
  if (isTinted) {
    headG.addColorStop(0, tp.bodyHi || '#ffffff');
    headG.addColorStop(0.45, tp.bodyMid || '#f472b6');
    headG.addColorStop(0.85, tp.bodyDark || '#1e293b');
    headG.addColorStop(1, '#090d16');
  } else {
    headG.addColorStop(0, '#fff5f7');
    headG.addColorStop(0.45, '#f9a8d4');
    headG.addColorStop(0.85, '#be185d');
    headG.addColorStop(1, '#500724');
  }
  ctx.fillStyle = headG; ctx.fill();
  ctx.restore();

  for (var tf = 0; tf < tentConfigs.length; tf++) {
    if (!tentConfigs[tf].back) drawSquidTentacle(tentConfigs[tf]);
  }

  // 4. Translucent Opalescent Torpedo Mantle + Bioluminescent Chromatophores
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.88 * s, 0);
  ctx.bezierCurveTo(1.48 * s, -0.42 * s * squeeze, 0.56 * s, -0.58 * s * squeeze, -0.18 * s, -0.44 * s * squeeze);
  ctx.quadraticCurveTo(-0.08 * s, 0, -0.18 * s, 0.44 * s * squeeze);
  ctx.bezierCurveTo(0.56 * s, 0.58 * s * squeeze, 1.48 * s, 0.42 * s * squeeze, 1.88 * s, 0);
  ctx.closePath();

  var mantleG = ctx.createLinearGradient(0.6 * s, -0.56 * s, 0.6 * s, 0.56 * s);
  if (isTinted) {
    mantleG.addColorStop(0, '#ffffff');
    mantleG.addColorStop(0.22, tp.bodyHi || '#fbcfe8');
    mantleG.addColorStop(0.55, tp.bodyMid || '#f472b6');
    mantleG.addColorStop(0.86, tp.bodyDark || '#1e293b');
    mantleG.addColorStop(1, '#090d16');
  } else {
    mantleG.addColorStop(0, '#fff1f2');
    mantleG.addColorStop(0.24, '#fbcfe8');
    mantleG.addColorStop(0.55, '#f472b6');
    mantleG.addColorStop(0.84, '#be185d');
    mantleG.addColorStop(1, '#4c0519');
  }
  ctx.fillStyle = mantleG; ctx.fill();

  ctx.save(); ctx.clip();
  var chromCnt = lowDetail ? 11 : 20;
  for (var ci = 0; ci < chromCnt; ci++) {
    var cu = ((ci * 0.618033) % 1);
    var cxp = -0.05 * s + cu * 1.72 * s;
    var cyp = (Math.sin(ci * 4.7) * 0.36) * s * squeeze;
    var cGlow = noAnim ? 0.72 : (0.45 + 0.55 * Math.sin(t * 3.8 + ci * 0.9));
    var cRad = (0.028 + (ci % 3) * 0.016) * s * (0.85 + jetAction * 0.35);
    ctx.fillStyle = isTinted
      ? ((ci % 4 === 0) ? _wcAqVipAlpha(tp.finTip || '#ffffff', 0.45 + cGlow * 0.45) : _wcAqVipAlpha(tp.bodyDark || '#0f172a', 0.32 + cGlow * 0.36))
      : ((ci % 4 === 0 && jetAction > 0.25)
        ? ('rgba(37,244,238,' + (cGlow * (0.45 + jetAction * 0.5)).toFixed(2) + ')')
        : ('rgba(190,18,60,' + (0.32 + cGlow * 0.42).toFixed(2) + ')'));
    ctx.beginPath(); ctx.arc(cxp, cyp, cRad, 0, Math.PI * 2); ctx.fill();
  }

  ctx.beginPath();
  ctx.ellipse(0.68 * s, -0.24 * s * squeeze, 0.88 * s, 0.095 * s * squeeze, 0.08, 0, Math.PI * 2);
  var specG = ctx.createLinearGradient(0, -0.36 * s, 0, -0.10 * s);
  specG.addColorStop(0, 'rgba(255,255,255,0.78)');
  specG.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = specG; ctx.fill();

  ctx.beginPath();
  ctx.ellipse(0.66 * s, 0.36 * s * squeeze, 0.78 * s, 0.08 * s * squeeze, -0.08, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(125,211,252,' + (0.24 + jetAction * 0.28).toFixed(2) + ')';
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = isSafeState ? '#4ade80' : (flare > 0.4 ? '#25f4ee' : 'rgba(255,241,242,0.55)');
  ctx.lineWidth = Math.max(0.95, baseR * 0.062);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-0.16 * s, -0.42 * s * squeeze);
  ctx.quadraticCurveTo(-0.06 * s, 0, -0.16 * s, 0.42 * s * squeeze);
  ctx.strokeStyle = 'rgba(80,7,36,0.58)'; ctx.lineWidth = Math.max(1.5, s * 0.09); ctx.stroke();
  ctx.restore();

  // 5. Lower Undulating Rhomboid Mantle Fin
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.78 * s, 0.04 * s);
  ctx.bezierCurveTo(1.44 * s, 0.78 * s * squeeze - finWave, 0.84 * s, 0.90 * s * squeeze + finWave, 0.30 * s, 0.42 * s * squeeze);
  ctx.lineTo(1.56 * s, 0.06 * s);
  ctx.closePath();
  var botFinG = ctx.createLinearGradient(1.1 * s, 0.12 * s, 1.0 * s, 0.88 * s);
  if (isTinted) {
    botFinG.addColorStop(0, _wcAqVipAlpha(tp.finMid, 0.80));
    botFinG.addColorStop(0.55, _wcAqVipAlpha(tp.finBlend || tp.bodyHi, 0.64));
    botFinG.addColorStop(1, _wcAqVipAlpha(tp.finTip || '#bae6fd', 0.50));
  } else {
    botFinG.addColorStop(0, 'rgba(219,39,119,0.78)');
    botFinG.addColorStop(0.55, 'rgba(249,168,212,0.64)');
    botFinG.addColorStop(1, 'rgba(186,230,253,0.48)');
  }
  ctx.fillStyle = botFinG; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.58)'; ctx.lineWidth = 0.85; ctx.stroke();
  ctx.restore();

  // 6. Large 3D Glassy Cephalopod Dome Eye
  _wcAqVipDomeEye(ctx, -0.34 * s, -0.06 * s, Math.max(2.5, 0.195 * s), '#25f4ee', '#ffffff', 0.62);

  // 6B. Signature VIP Luxury Shimmer (Bioluminescent Aqua-Pearl & Rose Diamond Glints!)
  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.25 * s, 0, 2.35 * s, 0.96 * s, t, noAnim, lowDetail, isGhost, flare);

  // 7. Crystal Avatar Bubble (respects "Foto di Ikan Akuarium" toggle)
  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#25f4ee', finTip: spec.ringCol || '#25f4ee', bodyMid: spec.tagBg || '#831843' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.22 * s, -1.34 * s + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

function _wcAqDrawVipPuffer3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var scaleMul = Math.max(0.95, Math.min(1.42, Number(spec.scale) || 1.16));
  var s = baseR * 0.84 * scaleMul;
  var t = noAnim ? 0 : (phase * 0.36);
  var isTinted = !!(spec && spec.isCustomTinted && spec.pal);
  var tp = isTinted ? spec.pal : null;
  // Inflates to full 100% spiky Puff Sphere during Clash!
  var puff = (flare > 0.15)
    ? Math.min(1, 0.72 + flare * 0.28)
    : (noAnim ? 0.65 : Math.max(0, Math.min(1, (Math.sin(t * 0.92 + 2.2) + 0.22) * 1.08)));
  var rx = s * (1.02 + puff * 0.34);
  var ry = s * (0.76 + puff * 0.56);
  var tailWag = noAnim ? 0 : Math.sin(t * (9.5 + puff * 4.0));

  // 1. Rapidly Fluttering Translucent Tail & Top Dorsal Fin
  ctx.save();
  ctx.translate(-rx * 0.88, 0.04 * s);
  ctx.rotate(tailWag * 0.24);
  ctx.beginPath();
  ctx.moveTo(0.14 * s, -0.18 * s);
  ctx.lineTo(-0.34 * s, -0.10 * s);
  ctx.lineTo(-0.34 * s, 0.12 * s);
  ctx.lineTo(0.14 * s, 0.18 * s);
  ctx.closePath();
  ctx.fillStyle = isTinted ? (tp.bodyMid || '#92723c') : '#92723c'; ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-0.26 * s, -0.10 * s);
  ctx.bezierCurveTo(-0.62 * s, -0.48 * s, -0.88 * s, -0.34 * s, -0.86 * s, 0);
  ctx.bezierCurveTo(-0.88 * s, 0.34 * s, -0.62 * s, 0.48 * s, -0.26 * s, 0.10 * s);
  ctx.closePath();
  var tfg = ctx.createRadialGradient(-0.28 * s, 0, 0.05 * s, -0.58 * s, 0, 0.65 * s);
  if (isTinted) {
    tfg.addColorStop(0, _wcAqVipAlpha(tp.finMid || tp.bodyMid, 0.84));
    tfg.addColorStop(0.6, _wcAqVipAlpha(tp.finTip || '#fef3c7', 0.56));
    tfg.addColorStop(1, 'rgba(255,255,255,0.22)');
  } else {
    tfg.addColorStop(0, 'rgba(217,178,104,0.84)');
    tfg.addColorStop(0.6, 'rgba(254,243,199,0.52)');
    tfg.addColorStop(1, 'rgba(255,255,255,0.22)');
  }
  ctx.fillStyle = tfg; ctx.fill();
  ctx.strokeStyle = 'rgba(254,243,199,0.62)'; ctx.lineWidth = 0.85; ctx.stroke();
  if (!lowDetail) {
    for (var ti = -2; ti <= 2; ti++) {
      ctx.beginPath(); ctx.moveTo(-0.28 * s, 0); ctx.lineTo(-0.80 * s, ti * 0.13 * s);
      ctx.strokeStyle = 'rgba(146,114,60,0.45)'; ctx.lineWidth = 0.7; ctx.stroke();
    }
  }
  ctx.restore();

  ctx.save();
  ctx.translate(-rx * 0.42, -ry * 0.86);
  ctx.rotate(-0.25 + tailWag * 0.18);
  ctx.beginPath();
  ctx.moveTo(0.12 * s, 0.10 * s);
  ctx.bezierCurveTo(0.04 * s, -0.32 * s, -0.32 * s, -0.34 * s, -0.34 * s, 0.02 * s);
  ctx.closePath();
  ctx.fillStyle = 'rgba(254,243,199,0.62)'; ctx.fill();
  ctx.strokeStyle = 'rgba(146,114,60,0.55)'; ctx.lineWidth = 0.75; ctx.stroke();
  ctx.restore();

  // 2. Back Silhouette 3D Conical Spines
  var spineLen = s * (0.09 + puff * 0.28);
  var rimSpineCount = lowDetail ? 14 : 22;
  for (var ri = 0; ri < rimSpineCount; ri++) {
    var ang = (ri / rimSpineCount) * Math.PI * 2;
    if (Math.abs(Math.sin(ang)) < 0.24 && Math.cos(ang) > 0.72) continue;
    var bx = Math.cos(ang) * (rx * 0.94);
    var by = Math.sin(ang) * (ry * 0.94);
    var tx = Math.cos(ang) * (rx * 0.96 + spineLen);
    var ty = Math.sin(ang) * (ry * 0.96 + spineLen);
    var px = -Math.sin(ang) * s * (0.055 + puff * 0.02);
    var py = Math.cos(ang) * s * (0.055 + puff * 0.02);
    ctx.beginPath();
    ctx.moveTo(bx + px, by + py);
    ctx.lineTo(tx, ty);
    ctx.lineTo(bx - px, by - py);
    ctx.closePath();
    var spG = ctx.createLinearGradient(bx, by, tx, ty);
    spG.addColorStop(0, isTinted ? (by > 0 ? (tp.finTip || '#e2e8f0') : (tp.bodyMid || '#785a28')) : (by > 0 ? '#d6c39c' : '#785a28'));
    spG.addColorStop(1, '#fffdf5');
    ctx.fillStyle = spG; ctx.fill();
    if (!lowDetail) {
      ctx.strokeStyle = 'rgba(66,46,20,0.45)'; ctx.lineWidth = 0.65; ctx.stroke();
    }
  }

  // 3. Spherical 3D Volumetric Pufferfish Body
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  var bodyG = ctx.createRadialGradient(rx * 0.22, -ry * 0.42, rx * 0.08, 0, ry * 0.08, Math.max(rx, ry) * 1.15);
  if (isTinted) {
    bodyG.addColorStop(0, tp.bodyHi || '#f8fafc');
    bodyG.addColorStop(0.38, tp.bodyMid || '#c99b49');
    bodyG.addColorStop(0.78, tp.bodyDark || '#1e293b');
    bodyG.addColorStop(1, '#090d16');
  } else {
    bodyG.addColorStop(0, '#f5d98c');
    bodyG.addColorStop(0.38, '#c99b49');
    bodyG.addColorStop(0.76, '#7c5d2a');
    bodyG.addColorStop(1, '#3b2b12');
  }
  ctx.fillStyle = bodyG; ctx.fill();

  ctx.save(); ctx.clip();
  ctx.beginPath();
  ctx.ellipse(0.05 * s, ry * (0.68 - puff * 0.14), rx * 1.04, ry * (0.56 + puff * 0.16), 0, 0, Math.PI * 2);
  var bellyG = ctx.createLinearGradient(0, 0.05 * ry, 0, ry);
  bellyG.addColorStop(0, '#fffdf5');
  bellyG.addColorStop(0.65, '#f3e8d2');
  bellyG.addColorStop(1, '#b8a586');
  ctx.fillStyle = bellyG; ctx.fill();

  var spots = [
    [-0.45, -0.45, 0.24, 0.16], [-0.08, -0.58, 0.28, 0.17], [0.34, -0.48, 0.22, 0.14],
    [-0.64, -0.14, 0.16, 0.12], [-0.28, -0.22, 0.18, 0.12], [0.10, -0.26, 0.17, 0.11],
    [-0.48, 0.06, 0.12, 0.09], [-0.14, -0.02, 0.13, 0.09], [0.28, -0.16, 0.13, 0.09]
  ];
  var spotLimit = lowDetail ? 6 : spots.length;
  ctx.fillStyle = isTinted ? _wcAqVipAlpha(tp.finMid || tp.bodyDark, 0.56) : 'rgba(58, 41, 16, 0.62)';
  for (var si = 0; si < spotLimit; si++) {
    var spD = spots[si];
    ctx.beginPath();
    ctx.ellipse(spD[0] * rx, spD[1] * ry, spD[2] * rx * 0.72, spD[3] * ry * 0.72, -0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!lowDetail) {
    ctx.strokeStyle = 'rgba(138, 114, 82, 0.24)';
    ctx.lineWidth = 0.85;
    for (var bi = -2; bi <= 2; bi++) {
      ctx.beginPath();
      ctx.ellipse(0, ry * (0.48 + bi * 0.14), rx * 0.85, ry * 0.16, 0, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }

  ctx.beginPath();
  ctx.ellipse(rx * 0.18, -ry * 0.52, rx * 0.44, ry * 0.17, 0.12, 0, Math.PI * 2);
  var shineG = ctx.createLinearGradient(0, -ry * 0.72, 0, -ry * 0.30);
  shineG.addColorStop(0, 'rgba(255,255,255,0.62)');
  shineG.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shineG; ctx.fill();

  ctx.beginPath();
  ctx.ellipse(0, ry * 0.88, rx * 0.56, ry * 0.12, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(125,211,252,0.28)'; ctx.fill();
  ctx.restore();

  ctx.strokeStyle = isSafeState ? '#4ade80' : (flare > 0.4 ? '#fe2c55' : 'rgba(255,248,225,0.36)');
  ctx.lineWidth = Math.max(0.95, baseR * 0.062);
  ctx.stroke();
  ctx.restore();

  // 4. Front Foreshortened 3D Spines Popping Out Across the Sphere
  var frontSpines = lowDetail ? [
    [-0.54, -0.34], [-0.14, -0.44], [-0.60, 0.02], [-0.24, -0.06],
    [-0.44, 0.36],  [0.06, 0.36],   [-0.12, 0.62]
  ] : [
    [-0.58, -0.34], [-0.26, -0.44], [0.06, -0.42],
    [-0.66, 0.02],  [-0.36, -0.06], [-0.04, -0.08],
    [-0.52, 0.36],  [-0.20, 0.34],  [0.14, 0.36],
    [-0.30, 0.62],  [0.06, 0.64],   [0.36, 0.54]
  ];
  for (var fi = 0; fi < frontSpines.length; fi++) {
    var ffx = frontSpines[fi][0], ffy = frontSpines[fi][1];
    var fpx = ffx * rx, fpy = ffy * ry;
    var fLen = Math.hypot(ffx, ffy) || 1;
    var fTipX = fpx + (ffx / fLen) * spineLen * 0.72;
    var fTipY = fpy + (ffy / fLen) * spineLen * 0.72;
    ctx.beginPath(); ctx.arc(fpx, fpy, s * (0.045 + puff * 0.015), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(58,41,16,0.34)'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fpx - 0.036 * s, fpy - 0.02 * s);
    ctx.lineTo(fTipX, fTipY);
    ctx.lineTo(fpx + 0.036 * s, fpy + 0.03 * s);
    ctx.closePath();
    ctx.fillStyle = '#fff9e6'; ctx.fill();
    if (!lowDetail) {
      ctx.strokeStyle = 'rgba(92,68,32,0.48)'; ctx.lineWidth = 0.6; ctx.stroke();
    }
  }

  // 5. Cute Plump Pufferfish Pouty Lips + Big 3D Turquoise-Gold Eye
  var mouthX = rx * 0.94, mouthY = ry * 0.08;
  ctx.save();
  var lipG = ctx.createRadialGradient(mouthX - 0.04 * s, mouthY - 0.04 * s, 0.02 * s, mouthX, mouthY, 0.19 * s);
  lipG.addColorStop(0, '#fff1dc'); lipG.addColorStop(0.65, '#e2b887'); lipG.addColorStop(1, '#8c6239');
  ctx.fillStyle = lipG;
  ctx.beginPath(); ctx.ellipse(mouthX, mouthY - 0.05 * s, 0.14 * s, 0.085 * s, 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(mouthX - 0.02 * s, mouthY + 0.07 * s, 0.13 * s, 0.080 * s, -0.14, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(mouthX + 0.04 * s, mouthY + 0.01 * s, 0.055 * s, 0.042 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#3b1d12'; ctx.fill();
  ctx.restore();

  _wcAqVipDomeEye(ctx, rx * 0.54, -ry * 0.22, Math.max(2.6, s * (0.24 + puff * 0.03)), '#38bdf8', '#fef08a', 0.56);

  // 6. Fast-Fluttering Translucent Helicopter Pectoral Fin
  var pecFlutter = noAnim ? 0 : Math.sin(t * (12.0 + puff * 5.0)) * 0.36;
  ctx.save();
  ctx.translate(rx * 0.14, ry * 0.16);
  ctx.rotate(pecFlutter);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-0.16 * s, -0.26 * s, -0.62 * s, -0.14 * s, -0.56 * s, 0.22 * s);
  ctx.bezierCurveTo(-0.34 * s, 0.42 * s, -0.06 * s, 0.28 * s, 0, 0.08 * s);
  ctx.closePath();
  var pfG = ctx.createRadialGradient(0, 0.04 * s, 0.04 * s, -0.28 * s, 0.10 * s, 0.56 * s);
  pfG.addColorStop(0, isTinted ? _wcAqVipAlpha(tp.finTip || tp.finMid, 0.72) : 'rgba(255,250,230,0.72)');
  pfG.addColorStop(1, 'rgba(255,255,255,0.18)');
  ctx.fillStyle = pfG; ctx.fill();
  ctx.strokeStyle = 'rgba(255,250,230,0.76)'; ctx.lineWidth = 0.85; ctx.stroke();
  ctx.restore();

  // 6B. Signature VIP Luxury Shimmer (Golden-Turquoise Sea-Jewel Sparkles across spines & dome!)
  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.08 * s, 0, rx + spineLen + 0.25 * s, ry + spineLen + 0.18 * s, t, noAnim, lowDetail, isGhost, flare);

  // 7. Crystal Avatar Bubble (respects "Foto di Ikan Akuarium" toggle)
  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#fef08a', finTip: spec.ringCol || '#f5d98c', bodyMid: spec.tagBg || '#785a28' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.06 * s, -(ry + spineLen + baseR * 0.52) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// SHARED STUDIO-3D REALISM ENGINE FOR VIP AQUATIC CREATURES (#8-#19)
// Multi-pleated billowing organza silk fins + 3-point underwater studio lighting + imbricated metallic scales
// ------------------------------------------------------------
function _wcAqVipDrawPleatedVeilFan(ctx, ox, oy, angStart, angEnd, lenFn, strips, phase, cBase, cMid, cBlend, cTip, alpha, noAnim, lowDetail) {
  var n = Math.max(4, strips || 10);
  var span = angEnd - angStart;
  ctx.save();
  for (var i = 0; i < n; i++) {
    var u0 = i / n;
    var u1 = (i + 1) / n;
    var um = (u0 + u1) * 0.5;
    var a0 = angStart + span * u0;
    var a1 = angStart + span * u1;
    var am = angStart + span * um;
    var l0 = lenFn(u0);
    var l1 = lenFn(u1);
    var lm = lenFn(um) * 1.05;
    var w0 = noAnim ? 0 : Math.sin(phase * 1.65 + u0 * 5.2) * l0 * 0.085;
    var w1 = noAnim ? 0 : Math.sin(phase * 1.65 + u1 * 5.2) * l1 * 0.085;
    var wm = noAnim ? 0 : Math.sin(phase * 1.65 + um * 5.2 + 0.35) * lm * 0.105;

    var x0 = ox + Math.cos(a0) * l0 - Math.sin(a0) * w0;
    var y0 = oy + Math.sin(a0) * l0 + Math.cos(a0) * w0;
    var x1 = ox + Math.cos(a1) * l1 - Math.sin(a1) * w1;
    var y1 = oy + Math.sin(a1) * l1 + Math.cos(a1) * w1;
    var xm = ox + Math.cos(am) * lm - Math.sin(am) * wm;
    var ym = oy + Math.sin(am) * lm + Math.cos(am) * wm;

    var c0x = ox + Math.cos(a0) * (l0 * 0.52) - Math.sin(a0) * (w0 * 0.45);
    var c0y = oy + Math.sin(a0) * (l0 * 0.52) + Math.cos(a0) * (w0 * 0.45);
    var c1x = ox + Math.cos(a1) * (l1 * 0.52) - Math.sin(a1) * (w1 * 0.45);
    var c1y = oy + Math.sin(a1) * (l1 * 0.52) + Math.cos(a1) * (w1 * 0.45);

    var pleatLight = 0.72 + 0.28 * Math.sin(um * Math.PI * (n * 0.5) + (noAnim ? 0 : phase * 0.9));
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.quadraticCurveTo(c0x, c0y, x0, y0);
    ctx.quadraticCurveTo(xm, ym, x1, y1);
    ctx.quadraticCurveTo(c1x, c1y, ox, oy);
    ctx.closePath();

    var g = ctx.createLinearGradient(ox, oy, xm, ym);
    g.addColorStop(0, _wcAqVipAlpha(cBase, Math.min(0.95, alpha * 1.05)));
    g.addColorStop(0.36, _wcAqVipAlpha(cMid, alpha * (0.82 * pleatLight)));
    g.addColorStop(0.76, _wcAqVipAlpha(cBlend, alpha * (0.58 * pleatLight)));
    g.addColorStop(1, _wcAqVipAlpha(cTip, alpha * 0.26));
    ctx.fillStyle = g;
    ctx.fill();

    // Fine luminous fin ray bone + scalloped translucent organza rim
    if (!lowDetail) {
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo((c0x + c1x) * 0.5, (c0y + c1y) * 0.5, xm * 0.96 + ox * 0.04, ym * 0.96 + oy * 0.04);
      ctx.strokeStyle = _wcAqVipAlpha(cTip, alpha * (i % 2 === 0 ? 0.52 : 0.28));
      ctx.lineWidth = 0.62;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(xm, ym, x1, y1);
      ctx.strokeStyle = _wcAqVipAlpha(cTip, alpha * 0.78);
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function _wcAqVipStudio3DShading(ctx, xMin, xMax, yMin, yMax, glossY, glossRx, glossRy, bellyAlpha) {
  var w = xMax - xMin;
  var h = yMax - yMin;
  // Top caustic key-light rim
  var topG = ctx.createLinearGradient(0, yMin, 0, yMin + h * 0.48);
  topG.addColorStop(0, 'rgba(255,255,255,0.58)');
  topG.addColorStop(0.45, 'rgba(255,255,255,0.14)');
  topG.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = topG;
  ctx.fillRect(xMin, yMin, w, h * 0.50);

  // Sharp wet specular ridge
  ctx.beginPath();
  ctx.ellipse((xMin + xMax) * 0.5 + w * 0.08, glossY, glossRx, glossRy, -0.08, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.fill();

  // Deep curved underside ambient occlusion shadow + subtle cyan bottom bounce
  var botG = ctx.createLinearGradient(0, yMin + h * 0.54, 0, yMax);
  botG.addColorStop(0, 'rgba(0,0,0,0)');
  botG.addColorStop(0.78, 'rgba(6,14,28,' + (bellyAlpha || 0.42).toFixed(2) + ')');
  botG.addColorStop(1, 'rgba(125,211,252,0.16)');
  ctx.fillStyle = botG;
  ctx.fillRect(xMin, yMin + h * 0.50, w, h * 0.52);
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #8: UBUR-UBUR SAKURA KRISTAL 3D (Chrysaora / Aurelia)
// Photographic translucent glass dome bell + inner subumbrella depth + ruffled organic S-curve oral arms + floating sakura petals
// ------------------------------------------------------------
function _wcAqDrawVipSakuraJellyfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.24));
  var s = baseR * 0.96 * scaleMul;
  var t = noAnim ? 0 : phase * 0.45;
  var isClashJelly = (typeof wcPhase === 'string' && wcPhase === 'clash') || flare > 0.25;
  var physPulse = (pl && typeof pl.aqJellyPulse === 'number') ? pl.aqJellyPulse : null;
  var pulse = noAnim ? 0 : (physPulse !== null ? (physPulse * 2 - 1) : Math.sin(t * (isClashJelly ? 3.8 : 2.5)));
  var jetPulse = noAnim ? 0 : (physPulse !== null ? Math.pow(physPulse, 1.5) : Math.pow(0.5 + 0.5 * Math.sin(t * (isClashJelly ? 3.8 : 2.5)), 2));
  var bellRx = s * (1.02 - pulse * 0.09);
  var bellRy = s * (0.94 + pulse * 0.11);

  var cHi = tp.bodyHi || '#fff5f7';
  var cMid = tp.bodyMid || '#f9a8d4';
  var cDark = tp.bodyDark || '#be185d';
  var cTip = tp.finTip || '#ffffff';

  // Natural upright jellyfish orientation: crystal bell faces UPWARD (-90 deg) with graceful drift tilt!
  ctx.save();
  var driftTilt = noAnim ? 0 : Math.max(-0.34, Math.min(0.34, ((pl && typeof pl.vx === 'number') ? pl.vx * 0.34 : 0) * drawSign + Math.sin(t * 1.4) * 0.08));
  ctx.translate(0, -0.18 * s);
  ctx.rotate(-Math.PI * 0.5 + driftTilt);

  // 1. Floating Translucent Sakura Petals drifting gently behind
  if (!lowDetail && !noAnim) {
    var petCnt = isClashJelly ? 5 : 3;
    for (var fpi = 0; fpi < petCnt; fpi++) {
      var pu = ((t * 0.38 + fpi * (1 / petCnt)) % 1);
      var px = -0.40 * s - pu * (1.95 * s);
      var py = Math.sin(t * 2.0 + fpi * 2.1) * (0.58 * s + pu * 0.36 * s);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * 1.6 + fpi * 1.5);
      ctx.globalAlpha = Math.sin(pu * Math.PI) * 0.78;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.08);
      ctx.bezierCurveTo(s * 0.12, -s * 0.11, s * 0.16, s * 0.06, 0, s * 0.11);
      ctx.bezierCurveTo(-s * 0.16, s * 0.06, -s * 0.12, -s * 0.11, 0, -s * 0.08);
      ctx.fillStyle = _wcAqVipAlpha(cHi, 0.90); ctx.fill();
      ctx.strokeStyle = _wcAqVipAlpha(cMid, 0.65); ctx.lineWidth = 0.55; ctx.stroke();
      ctx.restore();
    }
  }

  // 2. Delicate Organic Curving Marginal Tentacles (8 fine S-wave silk threads)
  var tentCnt = lowDetail ? 4 : 8;
  for (var ti = 0; ti < tentCnt; ti++) {
    var tf = (ti / Math.max(1, tentCnt - 1)) - 0.5;
    var ty0 = tf * bellRy * 1.56;
    var tLen = s * (1.75 + Math.cos(tf * 3.0) * 0.55);
    var tw1 = noAnim ? 0 : Math.sin(t * 2.6 + ti * 0.9) * s * 0.24;
    var tw2 = noAnim ? 0 : Math.cos(t * 2.1 + ti * 1.2) * s * 0.34;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0.08 * s, ty0);
    ctx.bezierCurveTo(-0.36 * tLen, ty0 + tw1, -0.74 * tLen, ty0 - tw2, -tLen, ty0 + tw1 * 0.8 + tf * 0.22 * s);
    var tg = ctx.createLinearGradient(0.08 * s, ty0, -tLen, ty0);
    tg.addColorStop(0, _wcAqVipAlpha(cMid, 0.58));
    tg.addColorStop(0.55, _wcAqVipAlpha(cHi, 0.42));
    tg.addColorStop(1, _wcAqVipAlpha(cTip, 0.05));
    ctx.strokeStyle = tg;
    ctx.lineWidth = Math.max(0.65, s * 0.036);
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // 3. 4 Organic Ruffled Silk Oral-Arm Ribbons (true undulating ruffled Chrysaora frills!)
  var armCnt = lowDetail ? 2 : 4;
  for (var ai = 0; ai < armCnt; ai++) {
    var af = (ai / Math.max(1, armCnt - 1)) - 0.5;
    var ay0 = af * bellRy * 0.72;
    var aLen = s * (1.72 + (ai === 1 || ai === 2 ? 0.34 : 0));
    var segs = lowDetail ? 6 : 10;
    ctx.save();
    var topPts = [], botPts = [];
    for (var si = 0; si <= segs; si++) {
      var u = si / segs;
      var sx = 0.20 * s - u * aLen;
      var sway = noAnim ? 0 : Math.sin(t * 2.5 - u * 4.2 + ai * 1.35) * s * (0.06 + u * 0.24);
      var ruff = Math.sin(u * 14.0 - (noAnim ? 0 : t * 4.0) + ai) * s * 0.045 * (1 - u * 0.55);
      var hw = s * (0.14 * (1 - u * 0.78) + 0.025) + ruff;
      var sy = ay0 * (1 + u * 0.16) + sway;
      topPts.push({ x: sx, y: sy - hw });
      botPts.push({ x: sx, y: sy + hw });
    }
    ctx.beginPath();
    ctx.moveTo(topPts[0].x, topPts[0].y);
    for (var k = 1; k < topPts.length; k++) ctx.lineTo(topPts[k].x, topPts[k].y);
    for (var k2 = botPts.length - 1; k2 >= 0; k2--) ctx.lineTo(botPts[k2].x, botPts[k2].y);
    ctx.closePath();
    var ag = ctx.createLinearGradient(0.20 * s, ay0, 0.20 * s - aLen, ay0);
    ag.addColorStop(0, _wcAqVipAlpha(cDark, 0.52));
    ag.addColorStop(0.28, _wcAqVipAlpha(cMid, 0.62));
    ag.addColorStop(0.68, _wcAqVipAlpha(cHi, 0.44));
    ag.addColorStop(1, _wcAqVipAlpha(cTip, 0.08));
    ctx.fillStyle = ag; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(topPts[0].x, topPts[0].y);
    for (var k3 = 1; k3 < topPts.length; k3++) ctx.lineTo(topPts[k3].x, topPts[k3].y);
    ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.62); ctx.lineWidth = 0.75; ctx.stroke();
    ctx.restore();
  }

  // 4. Inner 3D Subumbrella Cavity + Glowing 4-Leaf Sakura Gonad Heart
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0.14 * s, 0, bellRx * 0.26, bellRy * 0.88, 0, 0, Math.PI * 2);
  var cavG = ctx.createRadialGradient(0.18 * s, 0, 0.06 * s, 0.14 * s, 0, bellRy * 0.90);
  cavG.addColorStop(0, _wcAqVipAlpha(cDark, 0.56));
  cavG.addColorStop(0.65, _wcAqVipAlpha(cMid, 0.34));
  cavG.addColorStop(1, _wcAqVipAlpha(cTip, 0.08));
  ctx.fillStyle = cavG; ctx.fill();
  ctx.restore();

  // 5. Outer 3D Crystal Glass Umbrella Dome (true refractive glass rim + radial canals!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.04 * s, -bellRy);
  ctx.bezierCurveTo(bellRx * 0.68, -bellRy * 1.06, bellRx * 1.24, -bellRy * 0.68, bellRx * 1.24, 0);
  ctx.bezierCurveTo(bellRx * 1.24, bellRy * 0.68, bellRx * 0.68, bellRy * 1.06, 0.04 * s, bellRy);
  ctx.bezierCurveTo(-0.08 * s, bellRy * 0.66, 0.14 * s, bellRy * 0.32, 0.02 * s, 0);
  ctx.bezierCurveTo(0.14 * s, -bellRy * 0.32, -0.08 * s, -bellRy * 0.66, 0.04 * s, -bellRy);
  ctx.closePath();

  var bellG = ctx.createRadialGradient(bellRx * 0.62, -bellRy * 0.28, s * 0.06, bellRx * 0.42, 0, bellRx * 1.18);
  bellG.addColorStop(0, _wcAqVipAlpha('#ffffff', 0.86));
  bellG.addColorStop(0.28, _wcAqVipAlpha(cHi, 0.64));
  bellG.addColorStop(0.66, _wcAqVipAlpha(cMid, 0.50));
  bellG.addColorStop(0.92, _wcAqVipAlpha(cDark, 0.42));
  bellG.addColorStop(1, _wcAqVipAlpha(cTip, 0.68));
  ctx.fillStyle = bellG; ctx.fill();

  ctx.save();
  ctx.clip();
  for (var pi = 0; pi < 4; pi++) {
    var pang = (pi - 1.5) * 0.44;
    ctx.beginPath();
    ctx.ellipse(bellRx * 0.44, Math.sin(pang) * bellRy * 0.36, bellRx * (0.28 + jetPulse * 0.08), bellRy * (0.12 + jetPulse * 0.04), pang * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = _wcAqVipAlpha(cDark, 0.32 + jetPulse * 0.34);
    ctx.fill();
  }
  if (!lowDetail) {
    ctx.strokeStyle = _wcAqVipAlpha('#ffffff', 0.34);
    ctx.lineWidth = 0.72;
    for (var ci = -3; ci <= 3; ci++) {
      ctx.beginPath();
      ctx.moveTo(bellRx * 1.12, ci * bellRy * 0.08);
      ctx.quadraticCurveTo(bellRx * 0.62, ci * bellRy * 0.30, 0.04 * s, ci * bellRy * 0.29);
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.ellipse(bellRx * 0.68, -bellRy * 0.46, bellRx * 0.38, bellRy * 0.14, 0.36, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.68)'; ctx.fill();
  ctx.restore();

  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.84);
  ctx.lineWidth = Math.max(1.0, s * 0.048);
  ctx.stroke();
  ctx.restore();

  // 6. Delicate Glossy Blinking Eyes + Rosy Sakura Blush + Soft Smile
  var sjBlink = noAnim ? false : (Math.sin(t * 1.25 + 0.7) > 0.94);
  for (var seSide = -1; seSide <= 1; seSide += 2) {
    var sex = bellRx * 0.44;
    var sey = seSide * bellRy * 0.28;
    // Soft translucent sakura cheek blush
    ctx.beginPath();
    ctx.ellipse(sex - s * 0.10, sey + seSide * s * 0.11, s * 0.068, s * 0.105, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(244, 114, 182, 0.42)';
    ctx.fill();

    if (sjBlink) {
      ctx.beginPath();
      ctx.arc(sex, sey, s * 0.082, -Math.PI * 0.40, Math.PI * 0.40);
      ctx.strokeStyle = '#500724';
      ctx.lineWidth = Math.max(1.15, s * 0.048);
      ctx.lineCap = 'round';
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(sex, sey, s * 0.095, 0, Math.PI * 2);
      ctx.fillStyle = '#3b0724';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sex + s * 0.028, sey - s * 0.028, s * 0.034, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sex - s * 0.022, sey + s * 0.025, s * 0.017, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.fill();
    }
  }
  ctx.beginPath();
  ctx.arc(bellRx * 0.30, 0, s * 0.072, Math.PI * 0.65, Math.PI * 1.35);
  ctx.strokeStyle = '#831843';
  ctx.lineWidth = Math.max(0.95, s * 0.040);
  ctx.lineCap = 'round';
  ctx.stroke();

  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.35 * s, 0, s * 1.65, bellRy + 0.18 * s, t, noAnim, lowDetail, isGhost, flare);
  ctx.restore(); // end upright jellyfish rotation

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#fbcfe8', finTip: spec.ringCol || '#f472b6', bodyMid: spec.tagBg || '#be185d' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0, -(bellRx * 1.32 + baseR * 0.52) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #9: MAS KOKI BUTTERFLY VEIL 3D (Oranda Butterfly-Tail Goldfish)
// Sculpted tapering Oranda body + textured 3D raspberry wen crown + pleated billowing double butterfly silk tail + pearl bubbles
// ------------------------------------------------------------
function _wcAqDrawVipButterflyGoldfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.26));
  var s = baseR * 0.96 * scaleMul;
  var t = noAnim ? 0 : phase * 0.50;
  var fanBloom = noAnim ? 1.0 : (0.92 + 0.20 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.45), 1.6) + (flare > 0.2 ? 0.12 : 0));
  var cHi = tp.bodyHi || '#ffffff';
  var cMid = tp.bodyMid || '#fda4af';
  var cDark = tp.bodyDark || '#e11d48';
  var cFin = tp.finMid || '#fda4af';
  var cBlend = tp.finBlend || '#fed7aa';
  var cTip = tp.finTip || '#ffffff';

  var tStrips = lowDetail ? 6 : 12;
  if (!lowDetail) {
    _wcAqVipDrawPleatedVeilFan(ctx, -0.78 * s, 0, Math.PI * 0.62, Math.PI * 1.38, function(u) {
      var lobe = Math.sin(u * Math.PI * 2);
      return s * (1.28 + Math.abs(lobe) * 0.54) * fanBloom;
    }, 8, t * 2.4 - 0.8, cFin, cBlend, cTip, '#ffffff', 0.44, noAnim, true);
  }
  _wcAqVipDrawPleatedVeilFan(ctx, -0.78 * s, 0, Math.PI * 0.58, Math.PI * 1.42, function(u) {
    var centerDip = Math.abs(u - 0.5) * 2;
    return s * (0.86 + Math.pow(Math.sin(centerDip * Math.PI * 0.82), 0.72) * 0.98) * fanBloom;
  }, tStrips, t * 2.5, cFin, cMid, cBlend, cTip, 0.78, noAnim, lowDetail);

  _wcAqVipDrawPleatedVeilFan(ctx, -0.14 * s, -0.48 * s, -Math.PI * 0.88, -Math.PI * 0.36, function(u) {
    return s * (0.62 + Math.sin(u * Math.PI) * 0.48);
  }, lowDetail ? 5 : 8, t * 2.2, cFin, cBlend, cTip, '#ffffff', 0.72, noAnim, lowDetail);
  _wcAqVipDrawPleatedVeilFan(ctx, -0.26 * s, 0.44 * s, Math.PI * 0.42, Math.PI * 0.88, function(u) {
    return s * (0.50 + Math.sin(u * Math.PI) * 0.36);
  }, lowDetail ? 4 : 6, t * 2.1 + 0.6, cFin, cBlend, cTip, '#ffffff', 0.68, noAnim, lowDetail);

  // Sculpted Organic 3D Oranda Goldfish Body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.06 * s, 0.08 * s);
  ctx.bezierCurveTo(1.00 * s, -0.28 * s, 0.68 * s, -0.58 * s, 0.14 * s, -0.58 * s);
  ctx.bezierCurveTo(-0.32 * s, -0.58 * s, -0.58 * s, -0.24 * s, -0.84 * s, -0.14 * s);
  ctx.lineTo(-0.84 * s, 0.14 * s);
  ctx.bezierCurveTo(-0.58 * s, 0.24 * s, -0.36 * s, 0.64 * s, 0.16 * s, 0.62 * s);
  ctx.bezierCurveTo(0.68 * s, 0.60 * s, 1.00 * s, 0.32 * s, 1.06 * s, 0.08 * s);
  ctx.closePath();

  var bg = ctx.createRadialGradient(0.32 * s, -0.26 * s, 0.08 * s, 0.10 * s, 0.04 * s, 1.05 * s);
  bg.addColorStop(0, cHi);
  bg.addColorStop(0.46, '#fff5f7');
  bg.addColorStop(0.78, cMid);
  bg.addColorStop(1, cDark);
  ctx.fillStyle = bg; ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(-0.34 * s, -0.62 * s);
  ctx.bezierCurveTo(0.14 * s, -0.64 * s, 0.56 * s, -0.44 * s, 0.42 * s, -0.06 * s);
  ctx.bezierCurveTo(0.18 * s, 0.08 * s, -0.22 * s, -0.06 * s, -0.34 * s, -0.62 * s);
  ctx.fillStyle = _wcAqVipAlpha(cMid, 0.66); ctx.fill();
  if (!lowDetail) {
    ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.16);
    ctx.lineWidth = 0.62;
    for (var gr = -3; gr <= 3; gr++) {
      for (var gc = -4; gc <= 3; gc++) {
        ctx.beginPath();
        ctx.arc(gc * 0.17 * s + (gr % 2 ? 0.08 * s : 0), gr * 0.14 * s, 0.095 * s, -Math.PI * 0.46, Math.PI * 0.46);
        ctx.stroke();
      }
    }
  }
  _wcAqVipStudio3DShading(ctx, -0.90 * s, 1.12 * s, -0.64 * s, 0.66 * s, -0.32 * s, 0.46 * s, 0.13 * s, 0.36);
  ctx.restore();

  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.58); ctx.lineWidth = 0.85; ctx.stroke();

  ctx.beginPath();
  ctx.arc(0.46 * s, 0.08 * s, 0.29 * s, Math.PI * 0.64, Math.PI * 1.32);
  ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.38); ctx.lineWidth = 1.05; ctx.stroke();

  // Sculpted 3D Multi-Lobed Raspberry Oranda Wen Crown
  var wenLobes = [
    [0.64, -0.38, 0.14], [0.78, -0.32, 0.13], [0.88, -0.20, 0.11],
    [0.52, -0.40, 0.11], [0.72, -0.22, 0.12]
  ];
  for (var wi = 0; wi < wenLobes.length; wi++) {
    var wl = wenLobes[wi];
    var wg = ctx.createRadialGradient((wl[0] + 0.03) * s, (wl[1] - 0.04) * s, 0.02 * s, wl[0] * s, wl[1] * s, wl[2] * s);
    wg.addColorStop(0, '#ffe4e6');
    wg.addColorStop(0.45, cDark);
    wg.addColorStop(1, '#881337');
    ctx.beginPath();
    ctx.arc(wl[0] * s, wl[1] * s, wl[2] * s, 0, Math.PI * 2);
    ctx.fillStyle = wg; ctx.fill();
  }
  ctx.restore();

  _wcAqVipDomeEye(ctx, 0.72 * s, -0.06 * s, Math.max(2.4, s * 0.165), '#fb7185', '#ffffff', 0.54);
  if (!lowDetail && !noAnim) {
    for (var kbi = 0; kbi < 3; kbi++) {
      var ku = ((t * 0.58 + kbi * 0.33) % 1);
      var kbx = 1.08 * s + ku * 0.42 * s + Math.sin(t * 3.8 + kbi * 2) * 0.07 * s;
      var kby = 0.06 * s - ku * 0.94 * s;
      var kbr = s * (0.055 + ku * 0.070);
      ctx.save();
      ctx.globalAlpha = Math.sin(ku * Math.PI) * 0.86;
      ctx.beginPath(); ctx.arc(kbx, kby, kbr, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
      ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.86); ctx.lineWidth = 0.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(kbx - kbr * 0.32, kby - kbr * 0.32, kbr * 0.30, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
    }
  }

  var pecAng = noAnim ? 0 : Math.sin(t * 6.0) * 0.28;
  ctx.save();
  ctx.translate(0.28 * s, 0.24 * s);
  ctx.rotate(pecAng);
  _wcAqVipDrawPleatedVeilFan(ctx, 0, 0, Math.PI * 0.58, Math.PI * 0.96, function(u) {
    return s * (0.52 + Math.sin(u * Math.PI) * 0.26);
  }, lowDetail ? 3 : 5, t * 3.0, cFin, cBlend, cTip, '#ffffff', 0.72, noAnim, lowDetail);
  ctx.restore();

  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.35 * s, 0, s * 1.85, s * 1.25, t, noAnim, lowDetail, isGhost, flare);

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#fed7aa', finTip: spec.ringCol || '#fb7185', bodyMid: spec.tagBg || '#e11d48' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.08 * s, -(s * 1.18 + baseR * 0.42) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #10: KUDA LAUT KRISTAL 3D (Hippocampus)
// Sculpted 3D equine seahorse head + flared trumpet snout + organic coronet + 3D cylindrical armor plates + coiling spiral tail
// ------------------------------------------------------------
function _wcAqDrawVipCrystalSeahorse3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.22));
  var s = baseR * 1.06 * scaleMul;
  var t = noAnim ? 0 : phase * 0.48;
  var bob = noAnim ? 0 : Math.sin(t * 2.4) * 0.06 * s;
  var coilShift = noAnim ? 0 : Math.sin(t * 2.1) * 0.14 * s;
  var cHi = tp.bodyHi || '#fff7ed';
  var cMid = tp.bodyMid || '#f4b6a6';
  var cDark = tp.bodyDark || '#9d174d';
  var cTip = tp.finTip || '#ffffff';

  ctx.save();
  ctx.translate(0, bob);

  _wcAqVipDrawPleatedVeilFan(ctx, -0.34 * s, -0.08 * s, Math.PI * 0.72, Math.PI * 1.28, function(u) {
    return s * (0.48 + Math.sin(u * Math.PI) * 0.24);
  }, lowDetail ? 4 : 7, t * 7.5, cMid, tp.finBlend || '#e9d5ff', cTip, '#ffffff', 0.76, noAnim, lowDetail);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-0.04 * s, -0.94 * s);
  ctx.quadraticCurveTo(-0.18 * s, -1.16 * s, 0.04 * s, -1.08 * s);
  ctx.quadraticCurveTo(0.14 * s, -1.24 * s, 0.24 * s, -1.04 * s);
  ctx.quadraticCurveTo(0.36 * s, -1.06 * s, 0.34 * s, -0.88 * s);
  ctx.bezierCurveTo(0.56 * s, -0.86 * s, 0.78 * s, -0.78 * s, 1.02 * s, -0.76 * s);
  ctx.quadraticCurveTo(1.08 * s, -0.68 * s, 1.02 * s, -0.58 * s);
  ctx.bezierCurveTo(0.76 * s, -0.60 * s, 0.56 * s, -0.58 * s, 0.36 * s, -0.48 * s);
  ctx.bezierCurveTo(0.28 * s, -0.34 * s, 0.66 * s, -0.16 * s, 0.60 * s, 0.22 * s);
  ctx.bezierCurveTo(0.54 * s, 0.48 * s, 0.24 * s, 0.62 * s, 0.08 * s, 0.78 * s);
  ctx.bezierCurveTo(-0.08 * s - coilShift * 0.3, 0.98 * s + coilShift * 0.4, 0.02 * s, 1.32 * s + coilShift * 0.4, 0.34 * s + coilShift * 0.3, 1.30 * s + coilShift * 0.3);
  ctx.bezierCurveTo(0.58 * s + coilShift * 0.4, 1.28 * s + coilShift * 0.2, 0.62 * s + coilShift * 0.3, 0.98 * s + coilShift * 0.15, 0.38 * s + coilShift * 0.2, 0.96 * s + coilShift * 0.15);
  ctx.bezierCurveTo(0.24 * s + coilShift * 0.1, 0.96 * s + coilShift * 0.15, 0.24 * s, 1.12 * s + coilShift * 0.2, 0.36 * s + coilShift * 0.1, 1.12 * s + coilShift * 0.2);
  ctx.bezierCurveTo(0.14 * s, 1.18 * s + coilShift * 0.25, -0.26 * s - coilShift * 0.3, 1.04 * s + coilShift * 0.2, -0.22 * s, 0.66 * s);
  ctx.bezierCurveTo(-0.46 * s, 0.28 * s, -0.44 * s, -0.22 * s, -0.22 * s, -0.56 * s);
  ctx.bezierCurveTo(-0.28 * s, -0.74 * s, -0.22 * s, -0.90 * s, -0.04 * s, -0.94 * s);
  ctx.closePath();

  var shG = ctx.createRadialGradient(0.28 * s, -0.18 * s, 0.10 * s, 0.06 * s, 0.12 * s, 1.42 * s);
  shG.addColorStop(0, cHi);
  shG.addColorStop(0.42, cMid);
  shG.addColorStop(0.84, cDark);
  shG.addColorStop(1, '#4c0519');
  ctx.fillStyle = shG; ctx.fill();

  ctx.save();
  ctx.clip();
  for (var ri = -3; ri <= 5; ri++) {
    var ry = ri * 0.19 * s;
    ctx.beginPath();
    ctx.moveTo(-0.50 * s, ry);
    ctx.quadraticCurveTo(0.12 * s, ry + 0.09 * s, 0.68 * s, ry - 0.05 * s);
    ctx.strokeStyle = 'rgba(255,255,255,0.56)';
    ctx.lineWidth = Math.max(1.1, s * 0.052);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.50 * s, ry + 0.045 * s);
    ctx.quadraticCurveTo(0.12 * s, ry + 0.135 * s, 0.68 * s, ry - 0.005 * s);
    ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.42);
    ctx.lineWidth = Math.max(0.85, s * 0.038);
    ctx.stroke();
  }
  var cylG = ctx.createLinearGradient(0.65 * s, 0, -0.48 * s, 0);
  cylG.addColorStop(0, 'rgba(255,255,255,0.52)');
  cylG.addColorStop(0.35, 'rgba(255,255,255,0.08)');
  cylG.addColorStop(0.72, 'rgba(0,0,0,0)');
  cylG.addColorStop(1, 'rgba(15,23,42,0.44)');
  ctx.fillStyle = cylG; ctx.fillRect(-0.55 * s, -1.3 * s, 1.7 * s, 2.7 * s);
  ctx.restore();

  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.68); ctx.lineWidth = 0.85; ctx.stroke();

  if (!lowDetail && !noAnim) {
    var crU = (t * 0.52) % 1;
    ctx.beginPath();
    ctx.ellipse(0.12 * s, -1.24 * s, s * (0.20 + crU * 0.34), s * (0.06 + crU * 0.10), 0, 0, Math.PI * 2);
    ctx.strokeStyle = _wcAqVipAlpha('#fde68a', (1 - crU) * 0.72);
    ctx.lineWidth = 0.95; ctx.stroke();
  }
  ctx.restore();

  var earF = noAnim ? 0 : Math.sin(t * 11.0) * 0.25;
  ctx.save();
  ctx.translate(0.06 * s, -0.60 * s);
  ctx.rotate(earF);
  ctx.beginPath();
  ctx.ellipse(-0.14 * s, 0, 0.16 * s, 0.10 * s, 0.2, 0, Math.PI * 2);
  ctx.fillStyle = _wcAqVipAlpha(cTip, 0.56); ctx.fill();
  ctx.restore();

  _wcAqVipDomeEye(ctx, 0.30 * s, -0.74 * s, Math.max(2.3, s * 0.145), '#fde68a', '#ffffff', 0.56);
  _wcAqDrawVipSignatureShimmer(ctx, spec, 0.05 * s, 0, s * 1.15, s * 1.42, t, noAnim, lowDetail, isGhost, flare);
  ctx.restore();

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#fde68a', finTip: spec.ringCol || '#f4b6a6', bodyMid: spec.tagBg || '#9d174d' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.08 * s, -(s * 1.48 + baseR * 0.34) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #11: MANFISH VEIL PLATINUM 3D (Pterophyllum scalare High-Fin Veil)
// Sculpted teardrop-diamond angelfish + soft faded curved bands + pleated towering bridal-veil dorsal/anal/caudal sails
// ------------------------------------------------------------
function _wcAqDrawVipVeilAngelfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.32));
  var s = baseR * 0.94 * scaleMul;
  var t = noAnim ? 0 : phase * 0.45;
  var sway = noAnim ? 0 : Math.sin(t * 2.4) * 0.22 * s;
  var cHi = tp.bodyHi || '#ffffff';
  var cMid = tp.bodyMid || '#e0f2fe';
  var cDark = tp.bodyDark || '#0f766e';
  var cFin = tp.finMid || '#99f6e4';
  var cBlend = tp.finBlend || '#bae6fd';
  var cTip = tp.finTip || '#ffffff';

  _wcAqVipDrawPleatedVeilFan(ctx, -0.58 * s, 0, Math.PI * 0.68, Math.PI * 1.32, function(u) {
    var edge = Math.abs(u - 0.5) * 2;
    return s * (1.02 + Math.pow(edge, 1.3) * 0.58);
  }, lowDetail ? 5 : 9, t * 2.3, cFin, cBlend, cTip, '#ffffff', 0.72, noAnim, lowDetail);

  _wcAqVipDrawPleatedVeilFan(ctx, -0.08 * s, -0.44 * s, -Math.PI * 0.92, -Math.PI * 0.46, function(u) {
    return s * (0.82 + Math.sin(u * Math.PI * 0.85) * 1.05);
  }, lowDetail ? 5 : 10, t * 2.1, cFin, cBlend, cTip, '#ffffff', 0.76, noAnim, lowDetail);

  _wcAqVipDrawPleatedVeilFan(ctx, -0.08 * s, 0.44 * s, Math.PI * 0.46, Math.PI * 0.92, function(u) {
    return s * (0.82 + Math.sin(u * Math.PI * 0.85) * 1.05);
  }, lowDetail ? 5 : 10, t * 2.1 + 0.7, cFin, cBlend, cTip, '#ffffff', 0.76, noAnim, lowDetail);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.32 * s, 0.40 * s);
  ctx.bezierCurveTo(0.10 * s, 1.05 * s, -0.34 * s, 1.48 * s - sway * 0.6, -0.84 * s, 1.62 * s - sway);
  ctx.moveTo(0.24 * s, 0.44 * s);
  ctx.bezierCurveTo(0.02 * s, 1.02 * s, -0.42 * s, 1.38 * s - sway * 0.5, -0.96 * s, 1.50 * s - sway * 0.9);
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.80);
  ctx.lineWidth = 1.15; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.96 * s, 0.04 * s);
  ctx.quadraticCurveTo(0.76 * s, -0.14 * s, 0.64 * s, -0.22 * s);
  ctx.bezierCurveTo(0.44 * s, -0.56 * s, 0.12 * s, -0.74 * s, -0.18 * s, -0.62 * s);
  ctx.bezierCurveTo(-0.44 * s, -0.50 * s, -0.56 * s, -0.26 * s, -0.62 * s, -0.14 * s);
  ctx.lineTo(-0.62 * s, 0.14 * s);
  ctx.bezierCurveTo(-0.56 * s, 0.28 * s, -0.42 * s, 0.54 * s, -0.14 * s, 0.66 * s);
  ctx.bezierCurveTo(0.18 * s, 0.74 * s, 0.66 * s, 0.44 * s, 0.96 * s, 0.04 * s);
  ctx.closePath();

  var abg = ctx.createRadialGradient(0.26 * s, -0.18 * s, 0.08 * s, 0.06 * s, 0.02 * s, 0.96 * s);
  abg.addColorStop(0, cHi);
  abg.addColorStop(0.52, cMid);
  abg.addColorStop(0.86, cFin);
  abg.addColorStop(1, cDark);
  ctx.fillStyle = abg; ctx.fill();

  ctx.save();
  ctx.clip();
  var barXs = [-0.26, 0.06, 0.42];
  for (var bi = 0; bi < barXs.length; bi++) {
    var bx = barXs[bi] * s;
    var barG = ctx.createLinearGradient(bx - 0.12 * s, 0, bx + 0.12 * s, 0);
    barG.addColorStop(0, _wcAqVipAlpha(cDark, 0));
    barG.addColorStop(0.5, _wcAqVipAlpha(cDark, 0.24));
    barG.addColorStop(1, _wcAqVipAlpha(cDark, 0));
    ctx.fillStyle = barG;
    ctx.beginPath();
    ctx.moveTo(bx - 0.10 * s, -0.78 * s);
    ctx.quadraticCurveTo(bx + 0.04 * s, 0, bx - 0.10 * s, 0.78 * s);
    ctx.lineTo(bx + 0.12 * s, 0.78 * s);
    ctx.quadraticCurveTo(bx + 0.24 * s, 0, bx + 0.12 * s, -0.78 * s);
    ctx.closePath();
    ctx.fill();
  }
  if (!noAnim) {
    var prismX = (-1.1 + ((t * 0.55) % 2.4)) * s;
    ctx.save();
    ctx.translate(prismX, 0);
    ctx.rotate(0.42);
    var pSheen = ctx.createLinearGradient(-0.20 * s, 0, 0.20 * s, 0);
    pSheen.addColorStop(0, 'rgba(255,255,255,0)');
    pSheen.addColorStop(0.5, 'rgba(255,255,255,0.60)');
    pSheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = pSheen; ctx.fillRect(-0.20 * s, -0.95 * s, 0.40 * s, 1.90 * s);
    ctx.restore();
  }
  _wcAqVipStudio3DShading(ctx, -0.68 * s, 1.02 * s, -0.76 * s, 0.76 * s, -0.34 * s, 0.42 * s, 0.14 * s, 0.34);
  ctx.restore();

  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.68); ctx.lineWidth = 0.85; ctx.stroke();
  ctx.beginPath();
  ctx.arc(0.40 * s, 0.04 * s, 0.28 * s, Math.PI * 0.62, Math.PI * 1.32);
  ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.38); ctx.lineWidth = 1.0; ctx.stroke();
  ctx.restore();

  _wcAqVipDomeEye(ctx, 0.56 * s, -0.06 * s, Math.max(2.3, s * 0.155), '#5eead4', '#ffffff', 0.55);
  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.32 * s, 0, s * 1.65, s * 1.48, t, noAnim, lowDetail, isGhost, flare);

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#bae6fd', finTip: spec.ringCol || '#5eead4', bodyMid: spec.tagBg || '#0f766e' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.12 * s, -(s * 1.44 + baseR * 0.36) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #12: MALAIKAT LAUT CLIONE 3D (Clione limacina — Arctic Sea Angel)
// Sculpted crystal-clear glass sculpture + double-layered gossamer fairy wings + lub-dub beating rose heart gem
// ------------------------------------------------------------
function _wcAqDrawVipSeaAngel3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.16));
  var s = baseR * 1.08 * scaleMul;
  var t = noAnim ? 0 : phase * 0.52;
  var flap = noAnim ? 0 : Math.sin(t * 3.6);
  var cHi = tp.bodyHi || '#f0f9ff';
  var cMid = tp.bodyMid || '#bae6fd';
  var cDark = tp.bodyDark || '#0284c7';
  var cHeart = tp.spot || '#fb7185';
  var cTip = tp.finTip || '#ffffff';

  ctx.save();
  ctx.translate(0.20 * s, -0.16 * s);
  ctx.rotate(-0.38 + flap * 0.48);
  _wcAqVipDrawPleatedVeilFan(ctx, 0, 0, -Math.PI * 0.92, -Math.PI * 0.28, function(u) {
    return s * (0.72 + Math.sin(u * Math.PI) * 0.46);
  }, lowDetail ? 4 : 7, t * 3.0, cHi, cMid, cTip, '#ffffff', 0.58, noAnim, lowDetail);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.98 * s, 0);
  ctx.bezierCurveTo(0.96 * s, -0.40 * s, 0.58 * s, -0.44 * s, 0.36 * s, -0.32 * s);
  ctx.bezierCurveTo(0.06 * s, -0.44 * s, -0.48 * s, -0.34 * s, -1.52 * s, flap * 0.09 * s);
  ctx.bezierCurveTo(-0.48 * s, 0.34 * s, 0.06 * s, 0.44 * s, 0.36 * s, 0.32 * s);
  ctx.bezierCurveTo(0.58 * s, 0.44 * s, 0.96 * s, 0.40 * s, 0.98 * s, 0);
  ctx.closePath();

  var bg = ctx.createRadialGradient(0.36 * s, -0.18 * s, 0.06 * s, 0.06 * s, 0, 1.48 * s);
  bg.addColorStop(0, _wcAqVipAlpha('#ffffff', 0.74));
  bg.addColorStop(0.32, _wcAqVipAlpha(cHi, 0.54));
  bg.addColorStop(0.72, _wcAqVipAlpha(cMid, 0.42));
  bg.addColorStop(1, _wcAqVipAlpha(cDark, 0.36));
  ctx.fillStyle = bg; ctx.fill();

  var hbCycle = noAnim ? 0 : ((t * 1.35) % 1);
  var hbBeat = (hbCycle < 0.16)
    ? Math.sin((hbCycle / 0.16) * Math.PI)
    : ((hbCycle >= 0.24 && hbCycle < 0.38) ? Math.sin(((hbCycle - 0.24) / 0.14) * Math.PI) * 0.72 : 0);
  ctx.save();
  ctx.clip();
  var hRad = s * (0.42 + hbBeat * 0.15);
  var hG = ctx.createRadialGradient(0.14 * s, 0.02 * s, 0.04 * s, 0.04 * s, 0.02 * s, hRad);
  hG.addColorStop(0, _wcAqVipAlpha('#fff1f2', 0.96));
  hG.addColorStop(0.38, _wcAqVipAlpha(cHeart, 0.84 + hbBeat * 0.16));
  hG.addColorStop(0.74, _wcAqVipAlpha('#fb923c', 0.44));
  hG.addColorStop(1, _wcAqVipAlpha(cHeart, 0));
  ctx.fillStyle = hG;
  ctx.beginPath(); ctx.ellipse(0.04 * s, 0.02 * s, hRad * 1.15, hRad * 0.68, -0.06, 0, Math.PI * 2); ctx.fill();
  if (!noAnim && hbBeat > 0.15) {
    ctx.beginPath(); ctx.arc(0.08 * s, 0.02 * s, s * (0.34 + hbCycle * 0.88), 0, Math.PI * 2);
    ctx.strokeStyle = _wcAqVipAlpha(cHeart, (1 - hbCycle) * 0.58); ctx.lineWidth = 1.05; ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(0.02 * s, -0.22 * s, 0.76 * s, 0.09 * s, -0.04, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.fill();
  ctx.restore();

  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.86); ctx.lineWidth = 1.0; ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0.84 * s, -0.24 * s);
  ctx.quadraticCurveTo(1.04 * s, -0.44 * s, 1.06 * s, -0.26 * s);
  ctx.quadraticCurveTo(0.94 * s, -0.18 * s, 0.86 * s, -0.14 * s);
  ctx.closePath();
  ctx.moveTo(0.84 * s, 0.24 * s);
  ctx.quadraticCurveTo(1.04 * s, 0.44 * s, 1.06 * s, 0.26 * s);
  ctx.quadraticCurveTo(0.94 * s, 0.18 * s, 0.86 * s, 0.14 * s);
  ctx.closePath();
  ctx.fillStyle = _wcAqVipAlpha(cHeart, 0.56); ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.78); ctx.lineWidth = 0.65; ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(0.24 * s, 0.16 * s);
  ctx.rotate(0.38 - flap * 0.48);
  _wcAqVipDrawPleatedVeilFan(ctx, 0, 0, Math.PI * 0.28, Math.PI * 0.92, function(u) {
    return s * (0.76 + Math.sin(u * Math.PI) * 0.48);
  }, lowDetail ? 4 : 7, t * 3.0 + 0.5, cHi, cMid, cTip, '#ffffff', 0.72, noAnim, lowDetail);
  ctx.restore();

  _wcAqVipDomeEye(ctx, 0.74 * s, -0.06 * s, Math.max(2.0, s * 0.11), '#fbcfe8', '#ffffff', 0.58);
  if (!lowDetail && !noAnim) {
    for (var sdi = 0; sdi < 4; sdi++) {
      var su = ((t * 0.55 + sdi * 0.25) % 1);
      var sdx = -0.35 * s - su * 1.55 * s;
      var sdy = (sdi % 2 === 0 ? -1 : 1) * (0.28 + su * 0.44) * s + Math.sin(t * 3 + sdi) * 0.08 * s;
      ctx.save();
      ctx.globalAlpha = Math.sin(su * Math.PI) * 0.84;
      ctx.beginPath(); ctx.arc(sdx, sdy, s * (0.045 + (1 - su) * 0.032), 0, Math.PI * 2);
      ctx.fillStyle = (sdi % 2 === 0) ? '#ffffff' : _wcAqVipAlpha(cHeart, 0.88);
      ctx.fill();
      ctx.restore();
    }
  }

  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.16 * s, 0, s * 1.56, s * 1.12, t, noAnim, lowDetail, isGhost, flare);

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#fbcfe8', finTip: spec.ringCol || '#7dd3fc', bodyMid: spec.tagBg || '#0284c7' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.12 * s, -(s * 1.12 + baseR * 0.42) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #13 (BESAR): KOI KUPU-KUPU SUTRA 3D (Longfin Butterfly Koi / Hire-Naga)
// Sinuous muscular koi body + painterly irregular Kohaku markings + imbricated 3D scales + 3-layer pleated organza butterfly veil tail
// ------------------------------------------------------------
function _wcAqDrawVipButterflyKoi3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.40));
  var s = baseR * 0.94 * scaleMul;
  var t = noAnim ? 0 : phase * 0.46;
  var cHi = tp.bodyHi || '#ffffff';
  var cMid = tp.bodyMid || '#fb7185';
  var cDark = tp.bodyDark || '#9f1239';
  var cFin = tp.finMid || '#fda4af';
  var cBlend = tp.finBlend || '#fde68a';
  var cTip = tp.finTip || '#ffffff';

  if (!lowDetail) {
    _wcAqVipDrawPleatedVeilFan(ctx, -0.92 * s, 0, Math.PI * 0.62, Math.PI * 1.38, function(u) {
      var fork = Math.abs(u - 0.5) * 2;
      return s * (1.12 + Math.pow(fork, 0.8) * 0.92);
    }, 8, t * 2.3 - 0.9, cFin, cBlend, cTip, '#ffffff', 0.45, noAnim, true);
  }
  _wcAqVipDrawPleatedVeilFan(ctx, -0.92 * s, 0, Math.PI * 0.58, Math.PI * 1.42, function(u) {
    var fork = Math.abs(u - 0.5) * 2;
    return s * (0.96 + Math.pow(Math.sin(fork * Math.PI * 0.78), 0.72) * 1.08);
  }, lowDetail ? 6 : 12, t * 2.4, cFin, cMid, cBlend, cTip, 0.78, noAnim, lowDetail);

  _wcAqVipDrawPleatedVeilFan(ctx, -0.14 * s, -0.38 * s, -Math.PI * 0.90, -Math.PI * 0.42, function(u) {
    return s * (0.68 + Math.sin(u * Math.PI) * 0.54);
  }, lowDetail ? 5 : 9, t * 2.2, cFin, cBlend, cTip, '#ffffff', 0.72, noAnim, lowDetail);
  _wcAqVipDrawPleatedVeilFan(ctx, -0.38 * s, 0.32 * s, Math.PI * 0.48, Math.PI * 0.90, function(u) {
    return s * (0.48 + Math.sin(u * Math.PI) * 0.34);
  }, lowDetail ? 4 : 6, t * 2.1 + 0.5, cFin, cBlend, cTip, '#ffffff', 0.68, noAnim, lowDetail);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.24 * s, 0.04 * s);
  ctx.bezierCurveTo(1.06 * s, -0.38 * s, 0.36 * s, -0.52 * s, -0.38 * s, -0.36 * s);
  ctx.bezierCurveTo(-0.68 * s, -0.28 * s, -0.82 * s, -0.16 * s, -0.96 * s, -0.10 * s);
  ctx.lineTo(-0.96 * s, 0.12 * s);
  ctx.bezierCurveTo(-0.82 * s, 0.18 * s, -0.66 * s, 0.30 * s, -0.36 * s, 0.38 * s);
  ctx.bezierCurveTo(0.36 * s, 0.52 * s, 1.06 * s, 0.40 * s, 1.24 * s, 0.04 * s);
  ctx.closePath();

  var bg = ctx.createLinearGradient(0, -0.50 * s, 0, 0.50 * s);
  bg.addColorStop(0, cHi);
  bg.addColorStop(0.54, '#fff7f7');
  bg.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = bg; ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(0.92 * s, -0.46 * s);
  ctx.bezierCurveTo(0.98 * s, -0.14 * s, 0.72 * s, 0.06 * s, 0.54 * s, -0.06 * s);
  ctx.bezierCurveTo(0.46 * s, -0.24 * s, 0.60 * s, -0.44 * s, 0.92 * s, -0.46 * s);
  ctx.fillStyle = _wcAqVipAlpha(cMid, 0.88); ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0.32 * s, -0.52 * s);
  ctx.bezierCurveTo(0.42 * s, -0.12 * s, 0.16 * s, 0.18 * s, -0.18 * s, 0.12 * s);
  ctx.bezierCurveTo(-0.36 * s, -0.04 * s, -0.24 * s, -0.46 * s, 0.32 * s, -0.52 * s);
  ctx.fillStyle = _wcAqVipAlpha(cMid, 0.90); ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-0.36 * s, -0.40 * s);
  ctx.bezierCurveTo(-0.32 * s, -0.04 * s, -0.56 * s, 0.24 * s, -0.82 * s, 0.14 * s);
  ctx.bezierCurveTo(-0.90 * s, -0.10 * s, -0.68 * s, -0.36 * s, -0.36 * s, -0.40 * s);
  ctx.fillStyle = _wcAqVipAlpha(cDark, 0.86); ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0.56 * s, 0.04 * s);
  ctx.bezierCurveTo(0.42 * s, 0.34 * s, 0.06 * s, 0.34 * s, 0.14 * s, 0.08 * s);
  ctx.closePath();
  ctx.fillStyle = _wcAqVipAlpha(tp.spot || '#f59e0b', 0.72); ctx.fill();

  if (!lowDetail) {
    for (var kr = -3; kr <= 3; kr++) {
      for (var kc = -5; kc <= 4; kc++) {
        ctx.beginPath();
        ctx.arc(kc * 0.17 * s + (kr % 2 ? 0.085 * s : 0), kr * 0.12 * s, 0.095 * s, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.strokeStyle = 'rgba(127,29,29,0.20)';
        ctx.lineWidth = 0.68; ctx.stroke();
      }
    }
  }
  _wcAqVipStudio3DShading(ctx, -1.0 * s, 1.3 * s, -0.54 * s, 0.54 * s, -0.26 * s, 0.68 * s, 0.12 * s, 0.38);
  ctx.restore();

  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.56); ctx.lineWidth = 0.85; ctx.stroke();

  ctx.beginPath();
  ctx.arc(0.58 * s, 0.04 * s, 0.28 * s, Math.PI * 0.66, Math.PI * 1.32);
  ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.44); ctx.lineWidth = 1.05; ctx.stroke();
  var barbW = noAnim ? 0 : Math.sin(t * 4.0) * 0.10 * s;
  ctx.beginPath();
  ctx.moveTo(1.18 * s, 0.10 * s);
  ctx.quadraticCurveTo(1.38 * s, 0.24 * s + barbW, 1.28 * s, 0.44 * s + barbW);
  ctx.moveTo(1.14 * s, 0.14 * s);
  ctx.quadraticCurveTo(1.28 * s, 0.28 * s - barbW, 1.14 * s, 0.46 * s - barbW);
  ctx.strokeStyle = _wcAqVipAlpha(cBlend, 0.92); ctx.lineWidth = 1.25; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();

  var pFlap = noAnim ? 0 : Math.sin(t * 3.5) * 0.22;
  ctx.save();
  ctx.translate(0.46 * s, 0.24 * s);
  ctx.rotate(pFlap);
  _wcAqVipDrawPleatedVeilFan(ctx, 0, 0, Math.PI * 0.56, Math.PI * 0.98, function(u) {
    return s * (0.72 + Math.sin(u * Math.PI) * 0.34);
  }, lowDetail ? 4 : 7, t * 2.8, cFin, cBlend, cTip, '#ffffff', 0.76, noAnim, lowDetail);
  ctx.restore();

  _wcAqVipDomeEye(ctx, 0.90 * s, -0.08 * s, Math.max(2.3, s * 0.145), '#fde68a', '#ffffff', 0.56);
  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.45 * s, 0, s * 2.10, s * 1.28, t, noAnim, lowDetail, isGhost, flare);

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#fde68a', finTip: spec.ringCol || '#fb7185', bodyMid: spec.tagBg || '#be123c' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.12 * s, -(s * 1.18 + baseR * 0.42) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #14: GUPPY AURORA RIBBON 3D (Iridescent Ruffled Delta-Veil Ribbon Guppy)
// Sculpted slender iridescent guppy body + massive billowing pleated aurora silk dress tail + flowing silk ribbons
// ------------------------------------------------------------
function _wcAqDrawVipAuroraGuppy3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var isTinted = !!(spec && spec._customTint && spec.pal);
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.18));
  var s = baseR * 0.98 * scaleMul;
  var t = noAnim ? 0 : phase * 0.54;
  var aurMix = noAnim ? 0.5 : (0.5 + 0.5 * Math.sin(t * 1.6));
  var cHi = tp.bodyHi || '#f0fdfa';
  var cMid = tp.bodyMid || '#67e8f9';
  var cDark = tp.bodyDark || '#0e7490';
  var cAur1 = isTinted ? (tp.finMid || '#67e8f9') : (aurMix > 0.5 ? '#67e8f9' : '#f472b6');
  var cAur2 = isTinted ? (tp.finBlend || '#f472b6') : (aurMix > 0.5 ? '#f472b6' : '#c084fc');
  var cTip = tp.finTip || '#fae8ff';

  if (!lowDetail) {
    _wcAqVipDrawPleatedVeilFan(ctx, -0.54 * s, 0, Math.PI * 0.58, Math.PI * 1.42, function(u) {
      return s * (1.76 + Math.sin(u * Math.PI) * 0.42 + Math.sin(u * Math.PI * 5) * 0.08);
    }, 9, t * 2.8 - 0.7, cAur1, cAur2, cTip, '#ffffff', 0.48, noAnim, true);
  }
  _wcAqVipDrawPleatedVeilFan(ctx, -0.54 * s, 0, Math.PI * 0.62, Math.PI * 1.38, function(u) {
    return s * (1.68 + Math.sin(u * Math.PI) * 0.36 + Math.sin(u * Math.PI * 7) * 0.07);
  }, lowDetail ? 7 : 13, t * 3.0, cHi, cAur1, cAur2, cTip, 0.78, noAnim, lowDetail);

  _wcAqVipDrawPleatedVeilFan(ctx, -0.06 * s, -0.26 * s, -Math.PI * 0.90, -Math.PI * 0.42, function(u) {
    return s * (0.76 + Math.sin(u * Math.PI) * 0.48);
  }, lowDetail ? 4 : 8, t * 2.6, cAur1, cAur2, cTip, '#ffffff', 0.76, noAnim, lowDetail);

  var rWave = noAnim ? 0 : Math.sin(t * 3.0 + 0.9) * 0.24 * s;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.14 * s, 0.26 * s);
  ctx.bezierCurveTo(-0.22 * s, 0.86 * s, -0.98 * s, 1.14 * s + rWave, -1.72 * s, 0.94 * s - rWave);
  ctx.moveTo(0.04 * s, 0.28 * s);
  ctx.bezierCurveTo(-0.28 * s, 0.74 * s, -0.92 * s, 0.96 * s - rWave, -1.52 * s, 0.78 * s + rWave);
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.82); ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.98 * s, 0.02 * s);
  ctx.bezierCurveTo(0.80 * s, -0.26 * s, 0.26 * s, -0.34 * s, -0.18 * s, -0.24 * s);
  ctx.quadraticCurveTo(-0.42 * s, -0.16 * s, -0.58 * s, -0.12 * s);
  ctx.lineTo(-0.58 * s, 0.14 * s);
  ctx.quadraticCurveTo(-0.42 * s, 0.18 * s, -0.14 * s, 0.28 * s);
  ctx.bezierCurveTo(0.28 * s, 0.38 * s, 0.80 * s, 0.28 * s, 0.98 * s, 0.02 * s);
  ctx.closePath();

  var bg = ctx.createLinearGradient(0.9 * s, -0.32 * s, -0.6 * s, 0.34 * s);
  bg.addColorStop(0, cHi);
  bg.addColorStop(0.45, cMid);
  bg.addColorStop(0.82, cAur2);
  bg.addColorStop(1, cDark);
  ctx.fillStyle = bg; ctx.fill();

  ctx.save();
  ctx.clip();
  _wcAqVipStudio3DShading(ctx, -0.64 * s, 1.02 * s, -0.38 * s, 0.40 * s, -0.16 * s, 0.52 * s, 0.09 * s, 0.36);
  ctx.restore();
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.72); ctx.lineWidth = 0.85; ctx.stroke();
  ctx.beginPath(); ctx.arc(0.46 * s, 0.04 * s, 0.20 * s, Math.PI * 0.65, Math.PI * 1.32);
  ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.40); ctx.lineWidth = 0.9; ctx.stroke();
  ctx.restore();

  _wcAqVipDomeEye(ctx, 0.72 * s, -0.05 * s, Math.max(2.1, s * 0.135), '#f472b6', '#ffffff', 0.56);
  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.72 * s, 0, s * 2.02, s * 1.36, t, noAnim, lowDetail, isGhost, flare);

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#f5d0fe', finTip: spec.ringCol || '#67e8f9', bodyMid: spec.tagBg || '#0e7490' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.06 * s, -(s * 1.24 + baseR * 0.38) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #15 (BESAR): LIONFISH SUTRA MAWAR 3D (Pterois volitans Couture Rose-Pearl)
// Sculpted lionfish head + curved organic rose-pearl zebra bands + lush rippled feathered silk plumes + peacock pectoral fan
// ------------------------------------------------------------
function _wcAqDrawVipRoseLionfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.36));
  var s = baseR * 0.94 * scaleMul;
  var t = noAnim ? 0 : phase * 0.46;
  var fanOpen = noAnim ? 1.0 : (0.90 + 0.22 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.35), 1.5) + (flare > 0.2 ? 0.12 : 0));
  var cHi = tp.bodyHi || '#fff1f2';
  var cMid = tp.bodyMid || '#e11d48';
  var cDark = tp.bodyDark || '#4c0519';
  var cFin = tp.finMid || '#fb7185';
  var cBlend = tp.finBlend || '#fde68a';
  var cTip = tp.finTip || '#ffffff';

  _wcAqVipDrawPleatedVeilFan(ctx, -0.78 * s, 0, Math.PI * 0.68, Math.PI * 1.32, function(u) {
    return s * (0.96 + Math.sin(u * Math.PI) * 0.22);
  }, lowDetail ? 5 : 8, t * 2.4, cFin, cHi, cTip, '#ffffff', 0.62, noAnim, lowDetail);

  var dCnt = lowDetail ? 5 : 8;
  for (var dri = 0; dri < dCnt; dri++) {
    var df = dri / Math.max(1, dCnt - 1);
    var bx = (0.44 - df * 1.08) * s;
    var by = (-0.42 + df * 0.20) * s;
    var pLen = (1.18 - df * 0.24) * s * fanOpen;
    var ang = (-1.42 - df * 0.64) + (noAnim ? 0 : Math.sin(t * 2.3 + dri * 0.65) * 0.09);
    var midX = bx + Math.cos(ang + 0.14) * pLen * 0.56;
    var midY = by + Math.sin(ang + 0.14) * pLen * 0.56;
    var tipX = bx + Math.cos(ang) * pLen;
    var tipY = by + Math.sin(ang) * pLen;
    var nx = -Math.sin(ang), ny = Math.cos(ang);
    ctx.save();
    ctx.globalAlpha *= 0.80;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(midX + nx * 0.16 * s, midY + ny * 0.16 * s, tipX, tipY);
    ctx.quadraticCurveTo(midX - nx * 0.06 * s, midY - ny * 0.06 * s, bx - 0.10 * s, by + 0.05 * s);
    ctx.closePath();
    var fg = ctx.createLinearGradient(bx, by, tipX, tipY);
    fg.addColorStop(0, _wcAqVipAlpha(cDark, 0.82));
    fg.addColorStop(0.28, _wcAqVipAlpha(cHi, 0.78));
    fg.addColorStop(0.56, _wcAqVipAlpha(cMid, 0.72));
    fg.addColorStop(0.80, _wcAqVipAlpha(cBlend, 0.56));
    fg.addColorStop(1, _wcAqVipAlpha(cTip, 0.30));
    ctx.fillStyle = fg; ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(midX, midY, tipX, tipY);
    ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.86); ctx.lineWidth = 0.85; ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.06 * s, 0.12 * s);
  ctx.bezierCurveTo(0.92 * s, -0.36 * s, 0.44 * s, -0.56 * s, -0.14 * s, -0.46 * s);
  ctx.bezierCurveTo(-0.52 * s, -0.38 * s, -0.72 * s, -0.22 * s, -0.84 * s, -0.14 * s);
  ctx.lineTo(-0.84 * s, 0.16 * s);
  ctx.bezierCurveTo(-0.66 * s, 0.34 * s, -0.24 * s, 0.54 * s, 0.34 * s, 0.48 * s);
  ctx.bezierCurveTo(0.76 * s, 0.44 * s, 1.00 * s, 0.28 * s, 1.06 * s, 0.12 * s);
  ctx.closePath();

  var bg = ctx.createRadialGradient(0.26 * s, -0.18 * s, 0.08 * s, 0.08 * s, 0.02 * s, 1.06 * s);
  bg.addColorStop(0, cHi);
  bg.addColorStop(0.56, '#ffe4e6');
  bg.addColorStop(1, '#fda4af');
  ctx.fillStyle = bg; ctx.fill();

  ctx.save();
  ctx.clip();
  var zXs = [-0.56, -0.26, 0.06, 0.38, 0.68];
  for (var zi = 0; zi < zXs.length; zi++) {
    var zx = zXs[zi] * s;
    var zw = (zi % 2 === 0 ? 0.14 : 0.09) * s;
    ctx.beginPath();
    ctx.moveTo(zx, -0.62 * s);
    ctx.quadraticCurveTo(zx - 0.10 * s, 0, zx + 0.04 * s, 0.62 * s);
    ctx.lineTo(zx + zw + 0.04 * s, 0.62 * s);
    ctx.quadraticCurveTo(zx + zw - 0.10 * s, 0, zx + zw, -0.62 * s);
    ctx.closePath();
    ctx.fillStyle = _wcAqVipAlpha(zi % 2 === 0 ? cMid : cDark, 0.84);
    ctx.fill();
  }
  _wcAqVipStudio3DShading(ctx, -0.90 * s, 1.12 * s, -0.58 * s, 0.56 * s, -0.26 * s, 0.54 * s, 0.12 * s, 0.42);
  ctx.restore();
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.64); ctx.lineWidth = 0.85; ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0.68 * s, -0.28 * s);
  ctx.quadraticCurveTo(0.82 * s, -0.58 * s, 0.66 * s, -0.66 * s);
  ctx.strokeStyle = _wcAqVipAlpha(cFin, 0.88); ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(0.28 * s, 0.18 * s);
  _wcAqVipDrawPleatedVeilFan(ctx, 0, 0, Math.PI * 0.24, Math.PI * 0.88, function(u) {
    return s * (0.92 + Math.sin(u * Math.PI) * 0.46) * fanOpen;
  }, lowDetail ? 5 : 9, t * 2.4, cDark, cMid, cBlend, cTip, 0.78, noAnim, lowDetail);
  ctx.restore();

  _wcAqVipDomeEye(ctx, 0.72 * s, -0.08 * s, Math.max(2.3, s * 0.155), '#fde68a', '#ffffff', 0.56);
  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.18 * s, 0, s * 1.75, s * 1.50, t, noAnim, lowDetail, isGhost, flare);

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#fecdd3', finTip: spec.ringCol || '#fda4af', bodyMid: spec.tagBg || '#881337' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.12 * s, -(s * 1.44 + baseR * 0.36) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #16 (JUMBO): PARI MANTA KRISTAL 3D (Mobula birostris — True 3/4 Soaring Perspective!)
// Far arched wing behind + sweeping foreground cambered wing with ivory underbelly + rolled cephalic horns + lateral eye + whip tail
// ------------------------------------------------------------
function _wcAqDrawVipCrystalManta3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.68, Number(spec.scale) || 1.50));
  var s = baseR * 1.32 * scaleMul;
  var t = noAnim ? 0 : phase * 0.44;
  var flapMain = noAnim ? 0 : Math.sin(t * 2.15);
  var flapMid = noAnim ? 0 : Math.sin(t * 2.15 - 0.55);
  var flapTip = noAnim ? 0 : Math.sin(t * 2.15 - 1.15);
  var bodyBobY = noAnim ? 0 : (-Math.sin(t * 2.15 - 0.35) * 0.14 * s);
  var bodyPitch = noAnim ? 0 : (Math.cos(t * 2.15 - 0.35) * 0.11);
  var cHi = tp.bodyHi || '#f0f9ff';
  var cMid = tp.bodyMid || '#38bdf8';
  var cDark = tp.bodyDark || '#0c4a6e';
  var cTip = tp.finTip || '#ffffff';

  ctx.save();
  ctx.translate(0, bodyBobY);
  ctx.rotate(bodyPitch);

  // Far wing: sweeps synchronously with the near wing (shoulder -> mid -> tip wave lag)
  var farTipY = (-1.12 + flapTip * 0.62) * s;
  var farTipX = (-0.48 + flapMid * 0.14) * s;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.84 * s, -0.14 * s);
  ctx.bezierCurveTo(0.46 * s, (-0.64 + flapMain * 0.28) * s, -0.04 * s, farTipY - 0.12 * s, farTipX, farTipY);
  ctx.bezierCurveTo(-0.46 * s, (-0.62 + flapMid * 0.34) * s, -0.62 * s, (-0.22 + flapMain * 0.10) * s, -0.84 * s, -0.04 * s);
  ctx.closePath();
  var fwg = ctx.createLinearGradient(0.4 * s, -0.1 * s, farTipX, farTipY);
  fwg.addColorStop(0, cDark);
  fwg.addColorStop(0.58, cMid);
  fwg.addColorStop(1, _wcAqVipAlpha(cTip, 0.56));
  ctx.fillStyle = fwg; ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.65); ctx.lineWidth = 0.85; ctx.stroke();
  ctx.restore();

  // Flowing S-curve trailing whip tail
  var tWhip1 = noAnim ? 0 : Math.sin(t * 2.15 - 0.9) * 0.18 * s;
  var tWhip2 = noAnim ? 0 : Math.sin(t * 2.15 - 1.8) * 0.34 * s;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-0.84 * s, 0.04 * s);
  ctx.bezierCurveTo(-1.42 * s, 0.08 * s + tWhip1, -1.98 * s, -0.04 * s - tWhip2 * 0.75, -2.56 * s, 0.06 * s + tWhip2);
  ctx.strokeStyle = cDark; ctx.lineWidth = Math.max(1.8, s * 0.072); ctx.lineCap = 'round'; ctx.stroke();
  ctx.strokeStyle = _wcAqVipAlpha(cHi, 0.72); ctx.lineWidth = 0.8; ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.12 * s, 0.04 * s);
  ctx.bezierCurveTo(0.84 * s, -0.34 * s, 0.08 * s, -0.44 * s, -0.92 * s, 0.02 * s);
  ctx.bezierCurveTo(-0.24 * s, 0.34 * s, 0.58 * s, 0.36 * s, 1.12 * s, 0.04 * s);
  ctx.closePath();
  var tbg = ctx.createLinearGradient(0, -0.40 * s, 0, 0.36 * s);
  tbg.addColorStop(0, cDark);
  tbg.addColorStop(0.46, cMid);
  tbg.addColorStop(0.68, cHi);
  tbg.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = tbg; ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(0.68 * s, -0.22 * s);
  ctx.quadraticCurveTo(0.32 * s, -0.06 * s, 0.08 * s, -0.24 * s);
  ctx.quadraticCurveTo(0.36 * s, -0.28 * s, 0.68 * s, -0.22 * s);
  ctx.fillStyle = 'rgba(255,255,255,0.52)'; ctx.fill();
  if (!lowDetail) {
    ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.34); ctx.lineWidth = 0.75;
    for (var gsi = 0; gsi < 4; gsi++) {
      ctx.beginPath();
      ctx.moveTo((0.52 - gsi * 0.11) * s, 0.14 * s);
      ctx.lineTo((0.46 - gsi * 0.11) * s, 0.24 * s);
      ctx.stroke();
    }
  }
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(0.94 * s, -0.06 * s);
  ctx.bezierCurveTo(1.22 * s, -0.18 * s, 1.40 * s, -0.04 * s, 1.32 * s, 0.10 * s);
  ctx.quadraticCurveTo(1.14 * s, 0.04 * s, 0.96 * s, 0.06 * s);
  ctx.closePath();
  ctx.fillStyle = cDark; ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.75); ctx.lineWidth = 0.75; ctx.stroke();
  ctx.restore();

  // Near wing: sweeps UP & DOWN in sync with far wing for true flying manta ray silhouette
  var nearTipY = (1.14 + flapTip * 0.66) * s;
  var nearTipX = (-0.36 - flapMid * 0.16) * s;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.76 * s, 0.10 * s);
  ctx.bezierCurveTo(0.42 * s, (0.54 + flapMain * 0.28) * s, 0.04 * s, nearTipY * 0.92, nearTipX, nearTipY);
  ctx.bezierCurveTo(-0.56 * s, nearTipY * 0.68 + flapMid * 0.16 * s, -0.66 * s, (0.28 + flapMain * 0.12) * s, -0.84 * s, 0.04 * s);
  ctx.quadraticCurveTo(-0.14 * s, 0.18 * s, 0.76 * s, 0.10 * s);
  ctx.closePath();
  var nwg = ctx.createLinearGradient(0.4 * s, 0.12 * s, nearTipX, nearTipY);
  nwg.addColorStop(0, cDark);
  nwg.addColorStop(0.42, cMid);
  nwg.addColorStop(0.84, cHi);
  nwg.addColorStop(1, _wcAqVipAlpha(cTip, 0.74));
  ctx.fillStyle = nwg; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0.74 * s, 0.12 * s);
  ctx.bezierCurveTo(0.40 * s, (0.52 + flapMain * 0.26) * s, 0.04 * s, nearTipY * 0.90, nearTipX, nearTipY);
  ctx.strokeStyle = _wcAqVipAlpha('#ffffff', 0.84); ctx.lineWidth = 1.35; ctx.stroke();
  ctx.restore();

  _wcAqVipDomeEye(ctx, 0.94 * s, 0.02 * s, Math.max(2.1, s * 0.105), '#7dd3fc', '#ffffff', 0.56);
  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.18 * s, 0, s * 1.98, s * 1.36, t, noAnim, lowDetail, isGhost, flare);
  ctx.restore(); // end body bob/pitch transform

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#bae6fd', finTip: spec.ringCol || '#38bdf8', bodyMid: spec.tagBg || '#0369a1' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.08 * s, -(s * 1.12 + baseR * 0.30) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #17 (JUMBO): ARWANA PLATINUM SUTRA 3D (Scleropages formosus)
// Sinuous S-curve platinum dragon body + large gleaming horseshoe scales + upturned jaw & barbels + pleated gold silk fins
// ------------------------------------------------------------
function _wcAqDrawVipPlatinumArowana3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.68, Number(spec.scale) || 1.48));
  var s = baseR * 1.28 * scaleMul;
  var t = noAnim ? 0 : phase * 0.44;
  var bend = noAnim ? 0 : Math.sin(t * 2.4) * 0.14 * s;
  var cHi = tp.bodyHi || '#ffffff';
  var cMid = tp.bodyMid || '#e2e8f0';
  var cDark = tp.bodyDark || '#64748b';
  var cGold = tp.finMid || '#fde047';
  var cBlend = tp.finBlend || '#f59e0b';
  var cTip = tp.finTip || '#ffffff';

  _wcAqVipDrawPleatedVeilFan(ctx, -1.20 * s, bend, Math.PI * 0.66, Math.PI * 1.34, function(u) {
    return s * (1.06 + Math.sin(u * Math.PI) * 0.28);
  }, lowDetail ? 6 : 10, t * 2.4, cBlend, cGold, '#fef9c3', cTip, 0.78, noAnim, lowDetail);

  _wcAqVipDrawPleatedVeilFan(ctx, -0.64 * s, -0.26 * s + bend * 0.4, -Math.PI * 0.90, -Math.PI * 0.56, function(u) {
    return s * (0.58 + Math.sin(u * Math.PI) * 0.34);
  }, lowDetail ? 4 : 7, t * 2.2, cBlend, cGold, cTip, '#ffffff', 0.74, noAnim, lowDetail);

  _wcAqVipDrawPleatedVeilFan(ctx, -0.52 * s, 0.28 * s + bend * 0.4, Math.PI * 0.56, Math.PI * 0.92, function(u) {
    return s * (0.64 + Math.sin(u * Math.PI) * 0.38);
  }, lowDetail ? 4 : 8, t * 2.2 + 0.5, cBlend, cGold, cTip, '#ffffff', 0.74, noAnim, lowDetail);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.56 * s, -0.14 * s);
  ctx.bezierCurveTo(1.06 * s, -0.34 * s, 0.14 * s, -0.38 * s - bend * 0.3, -1.24 * s, -0.16 * s + bend);
  ctx.lineTo(-1.24 * s, 0.16 * s + bend);
  ctx.bezierCurveTo(-0.24 * s, 0.40 * s + bend * 0.3, 0.88 * s, 0.46 * s, 1.34 * s, 0.18 * s);
  ctx.quadraticCurveTo(1.54 * s, 0.06 * s, 1.56 * s, -0.14 * s);
  ctx.closePath();

  var bg = ctx.createLinearGradient(0, -0.38 * s, 0, 0.44 * s);
  bg.addColorStop(0, '#f8fafc');
  bg.addColorStop(0.26, cHi);
  bg.addColorStop(0.58, cMid);
  bg.addColorStop(0.88, cDark);
  bg.addColorStop(1, '#f1f5f9');
  ctx.fillStyle = bg; ctx.fill();

  ctx.save();
  ctx.clip();
  var waveX = (-1.5 + ((t * 0.95) % 3.4)) * s;
  if (!lowDetail) {
    for (var ar = -2; ar <= 2; ar++) {
      for (var ac = -6; ac <= 4; ac++) {
        var sx = ac * 0.21 * s + (ar % 2 !== 0 ? 0.105 * s : 0);
        var sy = ar * 0.14 * s + (sx < 0 ? bend * (-sx / (1.3 * s)) : 0);
        var distW = Math.abs(sx - waveX);
        var glow = (!noAnim && distW < 0.48 * s) ? (1 - distW / (0.48 * s)) : 0;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.118 * s, -Math.PI * 0.46, Math.PI * 0.46);
        ctx.fillStyle = glow > 0.1 ? _wcAqVipAlpha(cGold, glow * 0.62) : 'rgba(255,255,255,0.20)';
        ctx.fill();
        ctx.strokeStyle = glow > 0.2 ? _wcAqVipAlpha('#ffffff', 0.92) : 'rgba(100,116,139,0.46)';
        ctx.lineWidth = 0.82; ctx.stroke();
      }
    }
  }
  _wcAqVipStudio3DShading(ctx, -1.3 * s, 1.6 * s, -0.42 * s, 0.48 * s, -0.22 * s, 0.92 * s, 0.10 * s, 0.36);
  ctx.restore();

  ctx.strokeStyle = _wcAqVipAlpha(cGold, 0.72); ctx.lineWidth = 0.9; ctx.stroke();

  ctx.beginPath();
  ctx.arc(0.84 * s, 0.04 * s, 0.28 * s, Math.PI * 0.62, Math.PI * 1.32);
  ctx.strokeStyle = _wcAqVipAlpha(cGold, 0.72); ctx.lineWidth = 1.15; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1.54 * s, -0.10 * s); ctx.lineTo(1.22 * s, 0.08 * s);
  ctx.strokeStyle = 'rgba(30,41,59,0.52)'; ctx.lineWidth = 1.05; ctx.stroke();

  var bw = noAnim ? 0 : Math.sin(t * 4.2) * 0.07 * s;
  ctx.beginPath();
  ctx.moveTo(1.54 * s, -0.06 * s);
  ctx.quadraticCurveTo(1.76 * s, -0.22 * s + bw, 1.88 * s, -0.08 * s + bw);
  ctx.moveTo(1.50 * s, 0.02 * s);
  ctx.quadraticCurveTo(1.72 * s, 0.14 * s - bw, 1.84 * s, 0.04 * s - bw);
  ctx.strokeStyle = cGold; ctx.lineWidth = 1.35; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();

  var pSw = noAnim ? 0 : Math.sin(t * 3.0) * 0.16;
  ctx.save();
  ctx.translate(0.76 * s, 0.26 * s);
  ctx.rotate(pSw);
  _wcAqVipDrawPleatedVeilFan(ctx, 0, 0, Math.PI * 0.62, Math.PI * 0.88, function(u) {
    return s * (0.72 + (1 - u) * 0.34);
  }, lowDetail ? 3 : 5, t * 2.5, cBlend, cGold, cTip, '#ffffff', 0.80, noAnim, lowDetail);
  ctx.restore();

  _wcAqVipDomeEye(ctx, 1.24 * s, -0.10 * s, Math.max(2.3, s * 0.145), '#fde047', '#ffffff', 0.56);
  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.18 * s, 0, s * 2.25, s * 0.96, t, noAnim, lowDetail, isGhost, flare);

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#fef08a', finTip: spec.ringCol || '#fde047', bodyMid: spec.tagBg || '#92400e' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.16 * s, -(s * 0.82 + baseR * 0.36) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #18 (JUMBO): PAUS BELUGA SAKURA 3D (Delphinapterus leucas)
// Authentic cetacean anatomy: high bulging melon forehead + short smiling rostrum + neck contour + sculpted whale flukes + 3D Bubble Ring
// ------------------------------------------------------------
function _wcAqDrawVipSakuraBeluga3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.68, Number(spec.scale) || 1.52));
  var s = baseR * 1.44 * scaleMul;
  var t = noAnim ? 0 : phase * 0.36;
  var flukeSw = noAnim ? 0 : Math.sin(t * 2.2) * 0.24 * s;
  var cHi = tp.bodyHi || '#ffffff';
  var cMid = tp.bodyMid || '#fce7f3';
  var cDark = tp.bodyDark || '#db2777';
  var cTip = tp.finTip || '#ffffff';

  ctx.save();
  ctx.translate(0.46 * s, 0.34 * s);
  ctx.rotate(0.18 + (noAnim ? 0 : Math.sin(t * 2.2 + 0.8) * 0.12));
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-0.18 * s, 0.26 * s, -0.44 * s, 0.36 * s, -0.46 * s, 0.22 * s);
  ctx.bezierCurveTo(-0.44 * s, 0.08 * s, -0.22 * s, -0.04 * s, 0, 0);
  ctx.fillStyle = _wcAqVipAlpha(cDark, 0.36); ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-1.12 * s, 0.02 * s + flukeSw * 0.4);
  ctx.bezierCurveTo(-1.46 * s, -0.18 * s + flukeSw * 0.7, -1.86 * s, -0.78 * s + flukeSw * 1.2, -2.14 * s, -0.66 * s + flukeSw * 1.3);
  ctx.bezierCurveTo(-1.98 * s, -0.34 * s + flukeSw * 0.9, -1.78 * s, -0.06 * s + flukeSw * 0.7, -1.72 * s, 0.04 * s + flukeSw * 0.7);
  ctx.bezierCurveTo(-1.78 * s, 0.14 * s + flukeSw * 0.7, -1.96 * s, 0.42 * s + flukeSw * 0.9, -2.12 * s, 0.72 * s + flukeSw * 1.3);
  ctx.bezierCurveTo(-1.84 * s, 0.82 * s + flukeSw * 1.2, -1.46 * s, 0.26 * s + flukeSw * 0.7, -1.12 * s, 0.12 * s + flukeSw * 0.4);
  ctx.closePath();
  var fg = ctx.createLinearGradient(-1.12 * s, -0.6 * s, -2.12 * s, 0.6 * s);
  fg.addColorStop(0, cHi);
  fg.addColorStop(0.55, cMid);
  fg.addColorStop(1, _wcAqVipAlpha(cDark, 0.42));
  ctx.fillStyle = fg; ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.80); ctx.lineWidth = 0.85; ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.38 * s, 0.16 * s);
  ctx.quadraticCurveTo(1.34 * s, 0.04 * s, 1.18 * s, -0.02 * s);
  ctx.bezierCurveTo(1.26 * s, -0.42 * s, 0.94 * s, -0.64 * s, 0.62 * s, -0.54 * s);
  ctx.quadraticCurveTo(0.46 * s, -0.50 * s, 0.34 * s, -0.54 * s);
  ctx.bezierCurveTo(-0.18 * s, -0.64 * s, -0.78 * s, -0.28 * s, -1.24 * s, 0.02 * s + flukeSw * 0.4);
  ctx.lineTo(-1.24 * s, 0.14 * s + flukeSw * 0.4);
  ctx.bezierCurveTo(-0.76 * s, 0.36 * s, -0.18 * s, 0.56 * s, 0.42 * s, 0.48 * s);
  ctx.bezierCurveTo(0.88 * s, 0.44 * s, 1.26 * s, 0.32 * s, 1.38 * s, 0.16 * s);
  ctx.closePath();

  var bg = ctx.createRadialGradient(0.48 * s, -0.32 * s, 0.12 * s, 0.12 * s, 0.04 * s, 1.56 * s);
  bg.addColorStop(0, cHi);
  bg.addColorStop(0.52, '#fff5f8');
  bg.addColorStop(0.82, cMid);
  bg.addColorStop(1, _wcAqVipAlpha(cDark, 0.48));
  ctx.fillStyle = bg; ctx.fill();

  ctx.save();
  ctx.clip();
  _wcAqVipStudio3DShading(ctx, -1.3 * s, 1.44 * s, -0.66 * s, 0.58 * s, -0.36 * s, 0.64 * s, 0.14 * s, 0.34);
  ctx.beginPath(); ctx.ellipse(0.92 * s, -0.36 * s, 0.24 * s, 0.12 * s, 0.35, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.74)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0.94 * s, 0.16 * s, 0.14 * s, 0.08 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = _wcAqVipAlpha(cDark, 0.24); ctx.fill();
  ctx.restore();

  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.80); ctx.lineWidth = 0.88; ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(1.36 * s, 0.16 * s);
  ctx.quadraticCurveTo(1.14 * s, 0.24 * s, 0.96 * s, 0.14 * s);
  ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.50); ctx.lineWidth = 1.1; ctx.lineCap = 'round'; ctx.stroke();

  var flp = noAnim ? 0 : Math.sin(t * 2.2) * 0.16;
  ctx.save();
  ctx.translate(0.32 * s, 0.26 * s);
  ctx.rotate(flp);
  ctx.beginPath();
  ctx.moveTo(0.06 * s, 0);
  ctx.bezierCurveTo(-0.08 * s, 0.34 * s, -0.44 * s, 0.44 * s, -0.52 * s, 0.26 * s);
  ctx.bezierCurveTo(-0.46 * s, 0.08 * s, -0.18 * s, -0.02 * s, 0.06 * s, 0);
  ctx.closePath();
  var flG = ctx.createLinearGradient(0, 0, -0.46 * s, 0.38 * s);
  flG.addColorStop(0, cHi); flG.addColorStop(1, cMid);
  ctx.fillStyle = flG; ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.28); ctx.lineWidth = 0.8; ctx.stroke();
  ctx.restore();
  ctx.restore();

  if (!lowDetail && !noAnim) {
    var ringU = (t * 0.44) % 1;
    var rbx = 1.24 * s + ringU * 0.46 * s;
    var rby = -0.26 * s - ringU * 0.96 * s;
    var rbRx = s * (0.12 + ringU * 0.26);
    var rbRy = rbRx * 0.36;
    ctx.save();
    ctx.globalAlpha = Math.sin(ringU * Math.PI) * 0.88;
    ctx.beginPath(); ctx.ellipse(rbx, rby, rbRx, rbRy, -0.14, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = Math.max(1.8, s * 0.075); ctx.stroke();
    ctx.strokeStyle = _wcAqVipAlpha(tp.spot2 || '#7dd3fc', 0.65); ctx.lineWidth = 0.85; ctx.stroke();
    ctx.restore();
  }

  _wcAqVipDomeEye(ctx, 0.98 * s, 0.02 * s, Math.max(2.0, s * 0.108), '#f9a8d4', '#ffffff', 0.58);
  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.18 * s, 0, s * 2.02, s * 1.06, t, noAnim, lowDetail, isGhost, flare);

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#fce7f3', finTip: spec.ringCol || '#fbcfe8', bodyMid: spec.tagBg || '#be185d' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.12 * s, -(s * 0.82 + baseR * 0.36) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #19: IKAN NEMO ANEMON 3D (Photographic Amphiprion ocellaris)
// Sculpted 3D clownfish body + soft natural charcoal-trimmed white bands + ribbed translucent fins + floating anemone petal aura (ZERO centipede legs!)
// ------------------------------------------------------------
function _wcAqDrawVipNemoAnemone3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.24));
  var s = baseR * 0.98 * scaleMul;
  var t = noAnim ? 0 : phase * 0.54;
  var waddle = noAnim ? 0 : Math.sin(t * 4.0) * 0.075;
  var cHi = tp.bodyHi || '#ffedd5';
  var cMid = tp.bodyMid || '#f97316';
  var cDark = tp.bodyDark || '#c2410c';
  var cBand = tp.spot || '#ffffff';
  var cAnem = tp.spot2 || '#f472b6';

  if (!lowDetail && !noAnim) {
    ctx.save();
    for (var ai = 0; ai < 4; ai++) {
      var au = ((t * 0.42 + ai * 0.25) % 1);
      var ax = -0.35 * s - au * 1.35 * s;
      var ay = (0.34 + (ai % 2) * 0.24) * s + Math.sin(t * 2.6 + ai * 1.5) * 0.16 * s;
      ctx.globalAlpha = Math.sin(au * Math.PI) * 0.62;
      var ag = ctx.createRadialGradient(ax, ay, 0.02 * s, ax, ay, 0.18 * s);
      ag.addColorStop(0, _wcAqVipAlpha(cAnem, 0.86));
      ag.addColorStop(0.55, _wcAqVipAlpha('#fff1f2', 0.52));
      ag.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(ax, ay, 0.18 * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.rotate(waddle);

  _wcAqVipDrawPleatedVeilFan(ctx, -0.82 * s, 0, Math.PI * 0.72, Math.PI * 1.28, function(u) {
    return s * (0.76 + Math.sin(u * Math.PI) * 0.22);
  }, lowDetail ? 5 : 8, t * 3.2, cMid, cMid, '#18181b', '#ffffff', 0.90, noAnim, lowDetail);

  _wcAqVipDrawPleatedVeilFan(ctx, 0.14 * s, -0.44 * s, -Math.PI * 0.80, -Math.PI * 0.34, function(u) {
    return s * (0.34 + Math.sin(u * Math.PI) * 0.22);
  }, lowDetail ? 4 : 6, t * 2.8, cMid, cMid, '#18181b', '#ffffff', 0.90, noAnim, lowDetail);
  _wcAqVipDrawPleatedVeilFan(ctx, -0.42 * s, -0.34 * s, -Math.PI * 0.86, -Math.PI * 0.44, function(u) {
    return s * (0.38 + Math.sin(u * Math.PI) * 0.24);
  }, lowDetail ? 4 : 6, t * 2.9 + 0.5, cMid, cMid, '#18181b', '#ffffff', 0.90, noAnim, lowDetail);
  _wcAqVipDrawPleatedVeilFan(ctx, -0.38 * s, 0.34 * s, Math.PI * 0.44, Math.PI * 0.86, function(u) {
    return s * (0.36 + Math.sin(u * Math.PI) * 0.22);
  }, lowDetail ? 4 : 6, t * 2.9 + 0.8, cMid, cMid, '#18181b', '#ffffff', 0.90, noAnim, lowDetail);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.10 * s, 0.06 * s);
  ctx.bezierCurveTo(0.98 * s, -0.36 * s, 0.56 * s, -0.58 * s, 0.04 * s, -0.54 * s);
  ctx.bezierCurveTo(-0.42 * s, -0.50 * s, -0.68 * s, -0.26 * s, -0.88 * s, -0.14 * s);
  ctx.lineTo(-0.88 * s, 0.16 * s);
  ctx.bezierCurveTo(-0.68 * s, 0.28 * s, -0.42 * s, 0.52 * s, 0.06 * s, 0.54 * s);
  ctx.bezierCurveTo(0.58 * s, 0.56 * s, 0.98 * s, 0.34 * s, 1.10 * s, 0.06 * s);
  ctx.closePath();

  var bg = ctx.createRadialGradient(0.32 * s, -0.24 * s, 0.08 * s, 0.08 * s, 0.02 * s, 1.14 * s);
  bg.addColorStop(0, cHi);
  bg.addColorStop(0.24, cMid);
  bg.addColorStop(0.78, cDark);
  bg.addColorStop(1, '#7c2d12');
  ctx.fillStyle = bg; ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(0.46 * s, -0.62 * s);
  ctx.quadraticCurveTo(0.32 * s, 0, 0.46 * s, 0.62 * s);
  ctx.lineTo(0.65 * s, 0.62 * s);
  ctx.quadraticCurveTo(0.51 * s, 0, 0.65 * s, -0.62 * s);
  ctx.closePath();
  ctx.fillStyle = cBand; ctx.fill();
  ctx.strokeStyle = 'rgba(15,23,42,0.72)'; ctx.lineWidth = Math.max(1.0, s * 0.048); ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-0.14 * s, -0.64 * s);
  ctx.quadraticCurveTo(0.16 * s, -0.02 * s, -0.12 * s, 0.64 * s);
  ctx.lineTo(-0.32 * s, 0.64 * s);
  ctx.quadraticCurveTo(-0.12 * s, 0, -0.32 * s, -0.64 * s);
  ctx.closePath();
  ctx.fillStyle = cBand; ctx.fill();
  ctx.strokeStyle = 'rgba(15,23,42,0.72)'; ctx.lineWidth = Math.max(1.0, s * 0.048); ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-0.76 * s, -0.34 * s);
  ctx.quadraticCurveTo(-0.70 * s, 0, -0.76 * s, 0.34 * s);
  ctx.lineTo(-0.62 * s, 0.34 * s);
  ctx.quadraticCurveTo(-0.56 * s, 0, -0.62 * s, -0.34 * s);
  ctx.closePath();
  ctx.fillStyle = cBand; ctx.fill();
  ctx.strokeStyle = 'rgba(15,23,42,0.68)'; ctx.lineWidth = Math.max(0.9, s * 0.042); ctx.stroke();

  _wcAqVipStudio3DShading(ctx, -0.94 * s, 1.14 * s, -0.58 * s, 0.58 * s, -0.26 * s, 0.56 * s, 0.12 * s, 0.40);
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,237,213,0.42)'; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(1.06 * s, 0.08 * s, 0.08 * s, 0.055 * s, 0.12, 0, Math.PI * 2);
  ctx.fillStyle = '#fdba74'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1.08 * s, 0.09 * s); ctx.quadraticCurveTo(0.96 * s, 0.15 * s, 0.88 * s, 0.10 * s);
  ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 0.95; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();

  var padAng = noAnim ? 0 : Math.sin(t * 7.2) * 0.36;
  ctx.save();
  ctx.translate(0.32 * s, 0.16 * s);
  ctx.rotate(padAng);
  _wcAqVipDrawPleatedVeilFan(ctx, 0, 0, Math.PI * 0.56, Math.PI * 1.12, function(u) {
    return s * (0.44 + Math.sin(u * Math.PI) * 0.18);
  }, lowDetail ? 4 : 6, t * 4.0, cMid, cMid, '#18181b', '#ffffff', 0.92, noAnim, lowDetail);
  ctx.restore();

  _wcAqVipDomeEye(ctx, 0.78 * s, -0.10 * s, Math.max(2.3, s * 0.155), '#fb923c', '#ffffff', 0.56);
  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.14 * s, 0, s * 1.56, s * 1.06, t, noAnim, lowDetail, isGhost, flare);
  ctx.restore();

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#fed7aa', finTip: spec.ringCol || '#fb923c', bodyMid: spec.tagBg || '#ea580c' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.10 * s, -(s * 1.08 + baseR * 0.40) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #20: AXOLOTL SAKURA 3D (Ambystoma mexicanum — Leucistic Pink Salamander)
// Smooth 3D pearlescent amphibian body + translucent tail fin crest + 6 feathery twitching external gills + 4 paddling tiny feet + sweet smile
// ------------------------------------------------------------
function _wcAqDrawVipSakuraAxolotl3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.32));
  var s = baseR * 0.94 * scaleMul;
  var t = noAnim ? 0 : phase * 0.50;
  var tailSw = noAnim ? 0 : Math.sin(t * 2.8) * 0.24 * s;
  // Signature periodic cute gill-feather twitch!
  var twitchCycle = noAnim ? 0 : ((t * 0.85) % 1);
  var gillTwitch = (twitchCycle < 0.18) ? Math.sin((twitchCycle / 0.18) * Math.PI * 2) * 0.24 : 0;
  var cHi = tp.bodyHi || '#ffffff';
  var cMid = tp.bodyMid || '#fce7f3';
  var cDark = tp.bodyDark || '#f472b6';
  var cGill = tp.spot || '#ec4899';
  var cTip = tp.finTip || '#ffffff';

  // 1. Far-side External Feathery Gills (3 branches behind head for 3D depth!)
  var farGills = [[-0.58, -0.58], [-0.36, -0.70], [-0.14, -0.64]];
  for (var fgi = 0; fgi < farGills.length; fgi++) {
    var fa = farGills[fgi][0] + gillTwitch * 0.8;
    var fl = 0.62 * s;
    var bx = 0.62 * s, by = -0.22 * s;
    var ex = bx + Math.cos(fa - Math.PI * 0.5) * fl;
    var ey = by + Math.sin(fa - Math.PI * 0.5) * fl;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo((bx + ex) * 0.5 - 0.08 * s, (by + ey) * 0.5, ex, ey);
    ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.72); ctx.lineWidth = Math.max(2.2, s * 0.10); ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = _wcAqVipAlpha(cGill, 0.85); ctx.lineWidth = Math.max(1.2, s * 0.055); ctx.stroke();
    ctx.restore();
  }

  // 2. Translucent Pearlescent Amphibian Tail Fin Crest (wraps top & bottom of tapering tail!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.08 * s, -0.32 * s);
  ctx.bezierCurveTo(-0.56 * s, -0.56 * s + tailSw * 0.4, -1.42 * s, -0.44 * s + tailSw, -2.04 * s, tailSw * 1.15);
  ctx.bezierCurveTo(-1.42 * s, 0.42 * s + tailSw, -0.56 * s, 0.44 * s + tailSw * 0.4, -0.18 * s, 0.24 * s);
  ctx.closePath();
  var tfg = ctx.createLinearGradient(0, -0.45 * s, -2.04 * s, 0.45 * s);
  tfg.addColorStop(0, _wcAqVipAlpha(cMid, 0.72));
  tfg.addColorStop(0.55, _wcAqVipAlpha(cDark, 0.46));
  tfg.addColorStop(1, _wcAqVipAlpha(cTip, 0.22));
  ctx.fillStyle = tfg; ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.78); ctx.lineWidth = 0.85; ctx.stroke();
  ctx.restore();

  // 3. Far-side Cute Tiny Paddling Legs
  var legSw = noAnim ? 0 : Math.sin(t * 3.4) * 0.22;
  ctx.save();
  ctx.fillStyle = _wcAqVipAlpha(cDark, 0.46);
  ctx.beginPath(); ctx.ellipse(0.32 * s, 0.34 * s, 0.18 * s, 0.09 * s, 0.65 - legSw, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-0.42 * s, 0.30 * s, 0.17 * s, 0.085 * s, 0.75 + legSw, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // 4. Sculpted Smooth 3D Leucistic Axolotl Body + Broad Rounded Salamander Head + Tapered Tail Core
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1.24 * s, 0.06 * s);
  ctx.bezierCurveTo(1.20 * s, -0.34 * s, 0.86 * s, -0.46 * s, 0.56 * s, -0.34 * s); // cute rounded head!
  ctx.bezierCurveTo(0.22 * s, -0.38 * s, -0.42 * s, -0.30 * s, -1.84 * s, tailSw * 1.1);
  ctx.bezierCurveTo(-0.56 * s, 0.24 * s, 0.16 * s, 0.38 * s, 0.58 * s, 0.34 * s);
  ctx.bezierCurveTo(0.92 * s, 0.38 * s, 1.22 * s, 0.28 * s, 1.24 * s, 0.06 * s);
  ctx.closePath();

  var bg = ctx.createRadialGradient(0.46 * s, -0.18 * s, 0.10 * s, 0.12 * s, 0.02 * s, 1.48 * s);
  bg.addColorStop(0, cHi);
  bg.addColorStop(0.55, cMid);
  bg.addColorStop(1, _wcAqVipAlpha(cDark, 0.72));
  ctx.fillStyle = bg; ctx.fill();

  ctx.save();
  ctx.clip();
  _wcAqVipStudio3DShading(ctx, -1.9 * s, 1.3 * s, -0.48 * s, 0.44 * s, -0.20 * s, 0.78 * s, 0.10 * s, 0.28);
  // Soft rosy blush cheek
  ctx.beginPath(); ctx.ellipse(0.90 * s, 0.14 * s, 0.14 * s, 0.08 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = _wcAqVipAlpha(cGill, 0.32); ctx.fill();
  ctx.restore();

  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.72); ctx.lineWidth = 0.85; ctx.stroke();

  // Sweet wide Axolotl smile (periodically opens into a tiny cute yawn!)
  var yawn = (!noAnim && twitchCycle > 0.62 && twitchCycle < 0.82) ? Math.sin(((twitchCycle - 0.62) / 0.20) * Math.PI) : 0;
  if (yawn > 0.15) {
    ctx.beginPath();
    ctx.ellipse(1.16 * s, 0.14 * s, 0.08 * s, (0.04 + yawn * 0.07) * s, 0.1, 0, Math.PI * 2);
    ctx.fillStyle = '#9d174d'; ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(1.22 * s, 0.12 * s);
    ctx.quadraticCurveTo(1.06 * s, 0.22 * s, 0.90 * s, 0.12 * s);
    ctx.strokeStyle = _wcAqVipAlpha(tp.spot2 || '#db2777', 0.72); ctx.lineWidth = 1.15; ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.restore();

  // 5. Foreground Cute Paddling Legs with Delicate Tiny Toes!
  var fLegs = [{ x: 0.36 * s, y: 0.24 * s, a: 0.48 + legSw }, { x: -0.36 * s, y: 0.22 * s, a: 0.56 - legSw }];
  for (var li = 0; li < fLegs.length; li++) {
    var lg = fLegs[li];
    ctx.save();
    ctx.translate(lg.x, lg.y);
    ctx.rotate(lg.a);
    ctx.beginPath();
    ctx.ellipse(0.08 * s, 0.10 * s, 0.20 * s, 0.095 * s, 0.3, 0, Math.PI * 2);
    ctx.fillStyle = cHi; ctx.fill();
    ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.48); ctx.lineWidth = 0.75; ctx.stroke();
    // 3 tiny cute toes
    for (var ti = -1; ti <= 1; ti++) {
      ctx.beginPath(); ctx.arc(0.24 * s, (0.14 + ti * 0.05) * s, 0.032 * s, 0, Math.PI * 2);
      ctx.fillStyle = cMid; ctx.fill();
    }
    ctx.restore();
  }

  // 6. Signature 3 Foreground Feathery Frilled Pink External Gills (with delicate fimbriae fronds!)
  var nearGills = [{ a: -2.05, l: 0.72 }, { a: -2.42, l: 0.76 }, { a: -2.78, l: 0.66 }];
  for (var ngi = 0; ngi < nearGills.length; ngi++) {
    var ng = nearGills[ngi];
    var ang = ng.a + gillTwitch * (ngi % 2 === 0 ? 1 : -0.7);
    var gbx = 0.56 * s, gby = (-0.14 + ngi * 0.14) * s;
    var gex = gbx + Math.cos(ang) * ng.l * s;
    var gey = gby + Math.sin(ang) * ng.l * s;
    var gmx = (gbx + gex) * 0.5, gmy = (gby + gey) * 0.5 - 0.06 * s;
    ctx.save();
    // Soft feathery gill halo fronds
    ctx.beginPath(); ctx.moveTo(gbx, gby); ctx.quadraticCurveTo(gmx, gmy, gex, gey);
    ctx.strokeStyle = _wcAqVipAlpha(cGill, 0.55); ctx.lineWidth = Math.max(4.0, s * 0.19); ctx.lineCap = 'round'; ctx.stroke();
    // Core gill stem
    ctx.strokeStyle = cGill; ctx.lineWidth = Math.max(1.8, s * 0.085); ctx.stroke();
    ctx.strokeStyle = _wcAqVipAlpha('#fff1f2', 0.72); ctx.lineWidth = 0.75; ctx.stroke();
    ctx.restore();
  }

  _wcAqVipDomeEye(ctx, 0.96 * s, -0.08 * s, Math.max(2.3, s * 0.145), '#f472b6', '#ffffff', 0.62);
  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.18 * s, 0, s * 1.95, s * 0.95, t, noAnim, lowDetail, isGhost, flare);

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#fbcfe8', finTip: spec.ringCol || '#f472b6', bodyMid: spec.tagBg || '#db2777' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.14 * s, -(s * 0.96 + baseR * 0.42) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #21: GURITA DUMBO PASTEL 3D (Grimpoteuthis — Deep-Sea Dumbo Octopus)
// Translucent gelatinous bell head + big flapping Dumbo ear-fins + pulsing webbed umbrella tentacle skirt + big sparkling eyes
// ------------------------------------------------------------
function _wcAqDrawVipDumboOctopus3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.24));
  var s = baseR * 0.98 * scaleMul;
  var t = noAnim ? 0 : phase * 0.48;
  var earFlap = noAnim ? 0 : Math.sin(t * 3.4);
  var skirtPulse = noAnim ? 0 : Math.sin(t * 3.4 - 0.8) * 0.14;
  var cHi = tp.bodyHi || '#fff5f7';
  var cMid = tp.bodyMid || '#e9d5ff';
  var cDark = tp.bodyDark || '#a855f7';
  var cEar = tp.finMid || '#f9a8d4';
  var cTip = tp.finTip || '#ffffff';

  // 1. Far-side Flapping Translucent Dumbo Ear Fin (behind dome head!)
  ctx.save();
  ctx.translate(0.14 * s, -0.62 * s);
  ctx.rotate(-0.48 + earFlap * 0.44);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-0.18 * s, -0.58 * s, -0.82 * s, -0.66 * s, -0.86 * s, -0.18 * s);
  ctx.bezierCurveTo(-0.76 * s, 0.14 * s, -0.22 * s, 0.16 * s, 0, 0);
  ctx.closePath();
  var eg = ctx.createRadialGradient(-0.32 * s, -0.22 * s, 0.06 * s, -0.40 * s, -0.22 * s, 0.80 * s);
  eg.addColorStop(0, _wcAqVipAlpha(cHi, 0.78));
  eg.addColorStop(0.6, _wcAqVipAlpha(cEar, 0.56));
  eg.addColorStop(1, _wcAqVipAlpha(cTip, 0.24));
  ctx.fillStyle = eg; ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.72); ctx.lineWidth = 0.8; ctx.stroke();
  ctx.restore();

  // 2. Sculpted Gelatinous 3D Dumbo Head + Pulsing Webbed Umbrella Skirt (6 cute rounded tentacle lobes!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-0.76 * s, 0.34 * s);
  ctx.bezierCurveTo(-0.82 * s, -0.46 * s, -0.44 * s, -0.98 * s, 0.08 * s, -0.96 * s); // high rounded jeli dome!
  ctx.bezierCurveTo(0.62 * s, -0.94 * s, 0.90 * s, -0.38 * s, 0.86 * s, 0.36 * s);
  // Pulsing scalloped webbed tentacle skirt (6 adorable curled Dumbo arms!)
  var lobes = 5;
  var skirtW = (0.86 + skirtPulse) * s;
  for (var li = lobes; li >= 0; li--) {
    var lx = -skirtW + (li / lobes) * (skirtW * 2);
    var lxNext = -skirtW + ((li - 1) / lobes) * (skirtW * 2);
    if (li > 0) {
      var mx = (lx + lxNext) * 0.5;
      var dropY = (0.76 + (li % 2 === 0 ? 0.12 : 0.04) - skirtPulse * 0.5) * s;
      ctx.quadraticCurveTo(mx, dropY, lxNext, 0.44 * s);
    }
  }
  ctx.closePath();

  var bg = ctx.createRadialGradient(0.24 * s, -0.42 * s, 0.10 * s, 0.06 * s, -0.08 * s, 1.18 * s);
  bg.addColorStop(0, _wcAqVipAlpha('#ffffff', 0.92));
  bg.addColorStop(0.36, _wcAqVipAlpha(cHi, 0.84));
  bg.addColorStop(0.72, _wcAqVipAlpha(cMid, 0.78));
  bg.addColorStop(1, _wcAqVipAlpha(cDark, 0.68));
  ctx.fillStyle = bg; ctx.fill();

  ctx.save();
  ctx.clip();
  // Glossy gelatinous jelly dome highlight + inner warm lavender subsurface shadow
  ctx.beginPath(); ctx.ellipse(0.24 * s, -0.56 * s, 0.42 * s, 0.18 * s, 0.24, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.68)'; ctx.fill();
  // Cute rosy blush cheeks
  ctx.beginPath(); ctx.ellipse(0.56 * s, 0.12 * s, 0.15 * s, 0.085 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = _wcAqVipAlpha(tp.spot || '#fb7185', 0.42); ctx.fill();
  ctx.restore();

  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.84); ctx.lineWidth = 0.95; ctx.stroke();

  // Tiny cute Dumbo smiling mouth
  ctx.beginPath();
  ctx.arc(0.42 * s, 0.14 * s, 0.08 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.62); ctx.lineWidth = 1.05; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();

  // 3. Foreground Large Flapping Translucent Dumbo Ear Fin!
  ctx.save();
  ctx.translate(-0.14 * s, -0.52 * s);
  ctx.rotate(0.22 - earFlap * 0.48);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-0.22 * s, -0.58 * s, -0.92 * s, -0.58 * s, -0.92 * s, -0.06 * s);
  ctx.bezierCurveTo(-0.78 * s, 0.28 * s, -0.22 * s, 0.22 * s, 0, 0.06 * s);
  ctx.closePath();
  ctx.fillStyle = eg; ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.86); ctx.lineWidth = 0.9; ctx.stroke();
  ctx.restore();

  // Big adorable sparkling Dumbo eyes!
  _wcAqVipDomeEye(ctx, 0.44 * s, -0.06 * s, Math.max(2.6, s * 0.185), '#c084fc', '#ffffff', 0.64);
  _wcAqDrawVipSignatureShimmer(ctx, spec, 0, -0.10 * s, s * 1.35, s * 1.25, t, noAnim, lowDetail, isGhost, flare);

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#f5d0fe', finTip: spec.ringCol || '#d8b4fe', bodyMid: spec.tagBg || '#9333ea' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.04 * s, -(s * 1.16 + baseR * 0.42) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #22: BAYI PENYU MUTIARA 3D (Baby Sea Turtle — 3/4 Underwater Flight!)
// Sculpted 3D hexagonal mosaic pearl-turquoise carapace + flapping twin long front flippers + curious blinking head
// ------------------------------------------------------------
function _wcAqDrawVipPearlTurtle3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.34));
  var s = baseR * 0.94 * scaleMul;
  var t = noAnim ? 0 : phase * 0.44;
  var flap = noAnim ? 0 : Math.sin(t * 2.5);
  var blinkCycle = noAnim ? 1 : ((t * 0.65) % 1);
  var isBlinking = (blinkCycle > 0.92);
  var cHi = tp.bodyHi || '#f0fdfa';
  var cMid = tp.bodyMid || '#2dd4bf';
  var cDark = tp.bodyDark || '#0f766e';
  var cGold = tp.spot || '#fde68a';
  var cTip = tp.finTip || '#ffffff';

  // 1. Far-side Front Flipper (flying upward behind shell for 3/4 depth!)
  ctx.save();
  ctx.translate(0.36 * s, -0.18 * s);
  ctx.rotate(-0.46 + flap * 0.46);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(0.22 * s, -0.54 * s, -0.34 * s, -0.96 * s, -0.64 * s, -0.78 * s);
  ctx.bezierCurveTo(-0.52 * s, -0.38 * s, -0.22 * s, -0.06 * s, 0, 0);
  ctx.closePath();
  ctx.fillStyle = _wcAqVipAlpha(cDark, 0.78); ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.56); ctx.lineWidth = 0.75; ctx.stroke();
  ctx.restore();

  // 2. Cute Trailing Rear Hind Flippers
  var hindSw = noAnim ? 0 : Math.sin(t * 2.5 - 1.0) * 0.16;
  ctx.save();
  ctx.translate(-0.78 * s, 0.16 * s);
  ctx.rotate(hindSw);
  ctx.beginPath();
  ctx.ellipse(-0.24 * s, 0.06 * s, 0.30 * s, 0.13 * s, 0.22, 0, Math.PI * 2);
  ctx.fillStyle = cMid; ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.55); ctx.lineWidth = 0.75; ctx.stroke();
  ctx.restore();

  // 3. Cute Curious Baby Turtle Head stretching slightly forward!
  var headPeek = noAnim ? 0 : Math.sin(t * 1.4) * 0.06 * s;
  ctx.save();
  ctx.translate(headPeek, 0);
  ctx.beginPath();
  ctx.moveTo(0.62 * s, -0.16 * s);
  ctx.bezierCurveTo(0.92 * s, -0.34 * s, 1.32 * s, -0.26 * s, 1.34 * s, 0.02 * s);
  ctx.bezierCurveTo(1.32 * s, 0.26 * s, 0.94 * s, 0.32 * s, 0.60 * s, 0.18 * s);
  ctx.closePath();
  var hg = ctx.createRadialGradient(1.02 * s, -0.10 * s, 0.06 * s, 0.96 * s, 0.02 * s, 0.46 * s);
  hg.addColorStop(0, cHi); hg.addColorStop(0.55, cMid); hg.addColorStop(1, cDark);
  ctx.fillStyle = hg; ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.65); ctx.lineWidth = 0.8; ctx.stroke();
  // Sweet baby turtle smile
  ctx.beginPath();
  ctx.moveTo(1.32 * s, 0.08 * s); ctx.quadraticCurveTo(1.16 * s, 0.16 * s, 1.04 * s, 0.10 * s);
  ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.72); ctx.lineWidth = 1.0; ctx.lineCap = 'round'; ctx.stroke();
  if (isBlinking) {
    ctx.beginPath();
    ctx.arc(1.06 * s, -0.06 * s, 0.11 * s, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.4; ctx.stroke();
  } else {
    _wcAqVipDomeEye(ctx, 1.06 * s, -0.06 * s, Math.max(2.5, s * 0.165), '#5eead4', '#ffffff', 0.62);
  }
  ctx.restore();

  // 4. Sculpted 3D Domed Pearl-Turquoise Mosaic Carapace Shell!
  ctx.save();
  // Warm cream plastron belly visible underneath shell rim
  ctx.beginPath();
  ctx.ellipse(-0.06 * s, 0.22 * s, 0.78 * s, 0.24 * s, 0.04, 0, Math.PI * 2);
  ctx.fillStyle = '#fef9c3'; ctx.fill();

  // Main domed 3D turtle carapace
  ctx.beginPath();
  ctx.moveTo(0.76 * s, 0.08 * s);
  ctx.bezierCurveTo(0.66 * s, -0.52 * s, 0.12 * s, -0.74 * s, -0.44 * s, -0.52 * s);
  ctx.bezierCurveTo(-0.78 * s, -0.38 * s, -0.96 * s, -0.10 * s, -0.92 * s, 0.12 * s);
  ctx.quadraticCurveTo(-0.08 * s, 0.34 * s, 0.76 * s, 0.08 * s);
  ctx.closePath();

  var sg = ctx.createRadialGradient(0.06 * s, -0.34 * s, 0.10 * s, -0.08 * s, -0.12 * s, 0.98 * s);
  sg.addColorStop(0, cHi);
  sg.addColorStop(0.40, cMid);
  sg.addColorStop(0.82, cDark);
  sg.addColorStop(1, '#115e59');
  ctx.fillStyle = sg; ctx.fill();

  // Sculpted Golden-Edged Hexagonal Carapace Scutes!
  ctx.save();
  ctx.clip();
  var scutes = [
    [0.24, -0.26, 0.24, 0.18], [-0.14, -0.34, 0.26, 0.19], [-0.52, -0.22, 0.22, 0.16],
    [0.42, -0.04, 0.22, 0.15], [0.02, -0.06, 0.25, 0.16], [-0.38, 0.02, 0.22, 0.15]
  ];
  for (var sci = 0; sci < scutes.length; sci++) {
    var sc = scutes[sci];
    ctx.beginPath();
    ctx.ellipse(sc[0] * s, sc[1] * s, sc[2] * s, sc[3] * s, -0.08, 0, Math.PI * 2);
    ctx.fillStyle = _wcAqVipAlpha(cDark, 0.22); ctx.fill();
    ctx.strokeStyle = _wcAqVipAlpha(cGold, 0.76); ctx.lineWidth = 1.05; ctx.stroke();
  }
  _wcAqVipStudio3DShading(ctx, -1.0 * s, 0.84 * s, -0.76 * s, 0.34 * s, -0.44 * s, 0.48 * s, 0.14 * s, 0.38);
  ctx.restore();

  ctx.strokeStyle = _wcAqVipAlpha(cGold, 0.86); ctx.lineWidth = 1.15; ctx.stroke();
  ctx.restore();

  // 5. Foreground Sweeping Long Paddle Flipper (graceful underwater flight stroke!)
  ctx.save();
  ctx.translate(0.32 * s, 0.18 * s);
  ctx.rotate(0.28 - flap * 0.46);
  ctx.beginPath();
  ctx.moveTo(0.08 * s, 0);
  ctx.bezierCurveTo(0.18 * s, 0.56 * s, -0.28 * s, 1.02 * s, -0.68 * s, 0.86 * s);
  ctx.bezierCurveTo(-0.56 * s, 0.42 * s, -0.22 * s, 0.08 * s, 0.08 * s, 0);
  ctx.closePath();
  var flg = ctx.createLinearGradient(0, 0, -0.62 * s, 0.86 * s);
  flg.addColorStop(0, cHi); flg.addColorStop(0.50, cMid); flg.addColorStop(1, cDark);
  ctx.fillStyle = flg; ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cGold, 0.78); ctx.lineWidth = 0.9; ctx.stroke();
  ctx.restore();

  _wcAqDrawVipSignatureShimmer(ctx, spec, 0.04 * s, -0.06 * s, s * 1.65, s * 1.15, t, noAnim, lowDetail, isGhost, flare);

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#99f6e4', finTip: spec.ringCol || '#5eead4', bodyMid: spec.tagBg || '#0f766e' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.12 * s, -(s * 1.04 + baseR * 0.42) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #23: IKAN KOTAK POLKADOT 3D (Yellow Cubed Boxfish — Ostracion cubicus)
// Authentic 3D beveled rounded-cube carapace + polka-dot cocoa spots + puckered kissy lips + ultra-fast mini propeller fins
// ------------------------------------------------------------
function _wcAqDrawVipPolkaBoxfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.18));
  var s = baseR * 0.98 * scaleMul;
  var t = noAnim ? 0 : phase * 0.56;
  var kissPulse = noAnim ? 0 : Math.pow(0.5 + 0.5 * Math.sin(t * 2.8), 3);
  var cHi = tp.bodyHi || '#fef9c3';
  var cMid = tp.bodyMid || '#facc15';
  var cDark = tp.bodyDark || '#ca8a04';
  var cDot = tp.spot || '#713f12';
  var cTip = tp.finTip || '#ffffff';

  // 1. Ultra-Fast Fluttering Tiny Translucent Tail, Dorsal & Anal Propeller Fins!
  var propW = noAnim ? 0 : Math.sin(t * 14.0) * 0.24;
  ctx.save();
  ctx.translate(-0.76 * s, 0.02 * s);
  ctx.rotate(propW);
  ctx.beginPath();
  ctx.moveTo(0, -0.08 * s);
  ctx.quadraticCurveTo(-0.36 * s, -0.32 * s, -0.46 * s, 0);
  ctx.quadraticCurveTo(-0.36 * s, 0.32 * s, 0, 0.08 * s);
  ctx.closePath();
  ctx.fillStyle = _wcAqVipAlpha(cHi, 0.68); ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.82); ctx.lineWidth = 0.8; ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha *= 0.72;
  ctx.beginPath(); ctx.ellipse(-0.46 * s, -0.66 * s, 0.16 * s, 0.22 * s, -0.4 + propW, 0, Math.PI * 2);
  ctx.ellipse(-0.44 * s, 0.66 * s, 0.15 * s, 0.20 * s, 0.4 - propW, 0, Math.PI * 2);
  ctx.fillStyle = _wcAqVipAlpha(cHi, 0.74); ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.80); ctx.lineWidth = 0.7; ctx.stroke();
  ctx.restore();

  // 2. Sculpted 3D Beveled Rounded-Cube Boxfish Carapace (distinct bright top facet + warm side + shaded belly!)
  ctx.save();
  if (typeof wcAqRoundRectPath === 'function') {
    wcAqRoundRectPath(ctx, -0.80 * s, -0.62 * s, 1.58 * s, 1.24 * s, 0.38 * s);
  } else {
    ctx.beginPath(); ctx.rect(-0.80 * s, -0.62 * s, 1.58 * s, 1.24 * s);
  }
  var bg = ctx.createLinearGradient(0, -0.62 * s, 0, 0.62 * s);
  bg.addColorStop(0, cHi);
  bg.addColorStop(0.28, cMid);
  bg.addColorStop(0.78, cMid);
  bg.addColorStop(1, cDark);
  ctx.fillStyle = bg; ctx.fill();

  ctx.save();
  ctx.clip();
  // Distinct 3D top cube bevel facet & bottom cube ridge!
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.fillRect(-0.84 * s, -0.64 * s, 1.68 * s, 0.28 * s);
  ctx.fillStyle = 'rgba(113,63,18,0.28)';
  ctx.fillRect(-0.84 * s, 0.38 * s, 1.68 * s, 0.28 * s);

  // Cute Polka-Dot Cocoa Spots with Soft Cream Halo Rings!
  var dots = [
    [-0.46, -0.30, 0.095], [-0.08, -0.34, 0.105], [0.28, -0.28, 0.090],
    [-0.56, 0.06, 0.090],  [-0.18, 0.04, 0.110],  [0.18, 0.14, 0.095],
    [-0.36, 0.36, 0.085],  [0.04, 0.38, 0.088],   [0.44, 0.30, 0.080]
  ];
  for (var di = 0; di < dots.length; di++) {
    var dt = dots[di];
    ctx.beginPath(); ctx.arc(dt[0] * s, dt[1] * s, dt[2] * s * 1.24, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
    ctx.beginPath(); ctx.arc(dt[0] * s, dt[1] * s, dt[2] * s, 0, Math.PI * 2);
    ctx.fillStyle = cDot; ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.72); ctx.lineWidth = 0.95; ctx.stroke();

  // 3. Adorable Puckered Kissy Lips (pulsing out + blowing tiny kiss bubble!)
  var lipX = (0.82 + kissPulse * 0.08) * s;
  ctx.beginPath(); ctx.ellipse(lipX, 0.08 * s, 0.13 * s, 0.085 * s, 0.12, 0, Math.PI * 2);
  ctx.ellipse(lipX, 0.20 * s, 0.12 * s, 0.080 * s, -0.12, 0, Math.PI * 2);
  ctx.fillStyle = '#fb923c'; ctx.fill();
  ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 0.75; ctx.stroke();
  ctx.restore();

  // Kissy bubble floating from lips
  if (!lowDetail && !noAnim) {
    var bu = (t * 0.65) % 1;
    var bx = 0.96 * s + bu * 0.42 * s;
    var by = 0.12 * s - bu * 0.78 * s;
    ctx.save();
    ctx.globalAlpha = Math.sin(bu * Math.PI) * 0.85;
    ctx.beginPath(); ctx.arc(bx, by, s * (0.05 + bu * 0.06), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.34)'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.restore();
  }

  // Ultra-fast fluttering tiny transparent helicopter side fin
  ctx.save();
  ctx.translate(0.18 * s, 0.16 * s);
  ctx.rotate(propW * 1.4);
  ctx.beginPath(); ctx.ellipse(-0.14 * s, 0.08 * s, 0.22 * s, 0.12 * s, -0.3, 0, Math.PI * 2);
  ctx.fillStyle = _wcAqVipAlpha('#ffffff', 0.66); ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.86); ctx.lineWidth = 0.7; ctx.stroke();
  ctx.restore();

  _wcAqVipDomeEye(ctx, 0.54 * s, -0.18 * s, Math.max(2.5, s * 0.18), '#facc15', '#ffffff', 0.60);
  _wcAqDrawVipSignatureShimmer(ctx, spec, 0, 0, s * 1.32, s * 0.96, t, noAnim, lowDetail, isGhost, flare);

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#fef08a', finTip: spec.ringCol || '#facc15', bodyMid: spec.tagBg || '#ca8a04' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.04 * s, -(s * 0.92 + baseR * 0.42) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #24: RANCHU MOCHI PIPI TEMBEM 3D (Japanese Sakura Ranchu)
// Smooth dorsal-less mochi-round back + chubby sculpted 3D blush wen cheeks + short pleated translucent tail + fast wiggle-waggle!
// ------------------------------------------------------------
function _wcAqDrawVipMochiRanchu3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var tp = spec.pal;
  var scaleMul = Math.max(0.95, Math.min(1.65, Number(spec.scale) || 1.22));
  var s = baseR * 0.98 * scaleMul;
  var t = noAnim ? 0 : phase * 0.64;
  // Signature energetic Ranchu wiggle-waggle sway!
  var wiggle = noAnim ? 0 : Math.sin(t * 5.2) * 0.11;
  var cHi = tp.bodyHi || '#ffffff';
  var cMid = tp.bodyMid || '#ffe4e6';
  var cDark = tp.bodyDark || '#fb7185';
  var cCheek = tp.spot || '#f43f5e';
  var cTip = tp.finTip || '#ffffff';

  ctx.save();
  ctx.rotate(wiggle);

  // 1. Short Cute Pleated Translucent Double Tail (angled downward slightly like authentic Show Ranchu!)
  _wcAqVipDrawPleatedVeilFan(ctx, -0.78 * s, 0.08 * s, Math.PI * 0.68, Math.PI * 1.32, function(u) {
    var fork = Math.abs(u - 0.5) * 2;
    return s * (0.64 + fork * 0.34);
  }, lowDetail ? 5 : 9, t * 4.4, cDark, cMid, cTip, '#ffffff', 0.80, noAnim, lowDetail);

  // 2. Plump Dorsal-Less Mochi-Smooth 3D Ranchu Body (ZERO dorsal fin — iconic curved mochi back!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0.96 * s, 0.08 * s);
  ctx.bezierCurveTo(0.86 * s, -0.52 * s, 0.24 * s, -0.74 * s, -0.34 * s, -0.54 * s); // smooth rounded mochi arch!
  ctx.bezierCurveTo(-0.62 * s, -0.42 * s, -0.76 * s, -0.14 * s, -0.82 * s, 0.04 * s);
  ctx.lineTo(-0.82 * s, 0.22 * s);
  ctx.bezierCurveTo(-0.56 * s, 0.62 * s, 0.14 * s, 0.72 * s, 0.64 * s, 0.54 * s);
  ctx.bezierCurveTo(0.88 * s, 0.44 * s, 0.98 * s, 0.26 * s, 0.96 * s, 0.08 * s);
  ctx.closePath();

  var bg = ctx.createRadialGradient(0.24 * s, -0.28 * s, 0.10 * s, 0.06 * s, 0.06 * s, 1.02 * s);
  bg.addColorStop(0, cHi);
  bg.addColorStop(0.56, cMid);
  bg.addColorStop(0.90, _wcAqVipAlpha(cDark, 0.62));
  bg.addColorStop(1, _wcAqVipAlpha(cCheek, 0.74));
  ctx.fillStyle = bg; ctx.fill();

  ctx.save();
  ctx.clip();
  // Soft Sakura-blush mochi saddle spot on upper back
  ctx.beginPath(); ctx.ellipse(-0.14 * s, -0.44 * s, 0.46 * s, 0.26 * s, -0.14, 0, Math.PI * 2);
  ctx.fillStyle = _wcAqVipAlpha(cDark, 0.56); ctx.fill();
  _wcAqVipStudio3DShading(ctx, -0.88 * s, 1.02 * s, -0.76 * s, 0.74 * s, -0.40 * s, 0.48 * s, 0.15 * s, 0.34);
  ctx.restore();

  ctx.strokeStyle = _wcAqVipAlpha(cTip, 0.74); ctx.lineWidth = 0.85; ctx.stroke();

  // 3. Chubby Sculpted 3D Blush Wen Cheeks (Pipi Tembem Mochi!)
  var cheekPuffs = [
    [0.74, -0.18, 0.17], [0.84, 0.04, 0.16], [0.68, 0.22, 0.18], [0.54, -0.22, 0.14]
  ];
  for (var ci = 0; ci < cheekPuffs.length; ci++) {
    var cp = cheekPuffs[ci];
    var cg = ctx.createRadialGradient((cp[0] + 0.03) * s, (cp[1] - 0.04) * s, 0.02 * s, cp[0] * s, cp[1] * s, cp[2] * s);
    cg.addColorStop(0, '#fff1f2');
    cg.addColorStop(0.55, cDark);
    cg.addColorStop(1, _wcAqVipAlpha(cCheek, 0.90));
    ctx.beginPath(); ctx.arc(cp[0] * s, cp[1] * s, cp[2] * s, 0, Math.PI * 2);
    ctx.fillStyle = cg; ctx.fill();
  }
  ctx.restore();

  // Cute tiny fluttering translucent pectoral fin
  var pecF = noAnim ? 0 : Math.sin(t * 7.8) * 0.34;
  ctx.save();
  ctx.translate(0.24 * s, 0.30 * s);
  ctx.rotate(pecF);
  ctx.beginPath(); ctx.ellipse(-0.18 * s, 0.14 * s, 0.26 * s, 0.14 * s, -0.42, 0, Math.PI * 2);
  ctx.fillStyle = _wcAqVipAlpha(cTip, 0.76); ctx.fill();
  ctx.strokeStyle = _wcAqVipAlpha(cDark, 0.55); ctx.lineWidth = 0.75; ctx.stroke();
  ctx.restore();

  _wcAqVipDomeEye(ctx, 0.64 * s, -0.04 * s, Math.max(2.4, s * 0.155), '#fb7185', '#ffffff', 0.60);
  _wcAqDrawVipSignatureShimmer(ctx, spec, -0.06 * s, 0, s * 1.48, s * 1.05, t, noAnim, lowDetail, isGhost, flare);
  ctx.restore();

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = { border: spec.bubbleBorder || '#fecdd3', finTip: spec.ringCol || '#fda4af', bodyMid: spec.tagBg || '#e11d48' };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.06 * s, -(s * 1.02 + baseR * 0.42) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

// ------------------------------------------------------------
// BESPOKE VIP 3D #25: PATRICK STAR 3D (Bikini Bottom 24-Frame 2-Bone Elastic Freestyle Swim Sheet + Dynamic 3D Blink)
// Baked 24-frame continuous elastic triangle-mesh freestyle swim + body roll/surge + squash-stretch + dynamic 3D eye blink & water ripples
// ------------------------------------------------------------
var _wcAqVipPatrickSheet = null;
var _wcAqVipPatrickSheetReady = false;
var _wcAqVipPatrickImg = null;
var _wcAqVipPatrickReady = false;
var WC_AQ_PATRICK_COLS = 6;
var WC_AQ_PATRICK_ROWS = 4;
var WC_AQ_PATRICK_FRAMES = 24;
var WC_AQ_PATRICK_PAD = 0.20;
var WC_AQ_PATRICK_INNER = 0.60;

function _wcAqEnsurePatrickSprite() {
  if (typeof Image === 'undefined') return null;
  var base = (typeof window !== 'undefined' && window.WC_AQ_ASSET_BASE) ? window.WC_AQ_ASSET_BASE : '';
  if (!_wcAqVipPatrickSheet) {
    var sheet = new Image();
    sheet.onload = function() {
      if (sheet.naturalWidth > 0 && sheet.naturalHeight > 0) _wcAqVipPatrickSheetReady = true;
    };
    sheet.src = base + 'assets/vip_patrick_3d_swim.png?v=2';
    _wcAqVipPatrickSheet = sheet;
  }
  if (!_wcAqVipPatrickImg) {
    var img = new Image();
    img.onload = function() {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) _wcAqVipPatrickReady = true;
    };
    img.src = base + 'assets/vip_patrick_3d.png';
    _wcAqVipPatrickImg = img;
  }
  return _wcAqVipPatrickSheetReady ? _wcAqVipPatrickSheet : _wcAqVipPatrickImg;
}

function _wcAqDrawVipPatrickStar3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail) {
  var scaleMul = Math.max(0.95, Math.min(1.62, Number(spec.scale) || 1.38));
  var s = baseR * 1.18 * scaleMul;
  var t = noAnim ? 0 : phase * 0.42;
  var flareBoost = 1 + (flare > 0.1 ? Math.min(1, flare) * 0.14 : 0);

  _wcAqEnsurePatrickSprite();

  // Inner body footprint matches base sprite; padded 20% cell scales by 1/0.60 so extended freestyle strokes never clip
  var bodyW = s * 3.10 * flareBoost;
  var bodyH = bodyW * 0.93;
  var cellDrawW = bodyW / WC_AQ_PATRICK_INNER;
  var cellDrawH = bodyH / WC_AQ_PATRICK_INNER;

  // Unified freestyle stroke phase driving baked frames, body roll/surge, squash-stretch, and water arcs together
  var swimRadMul = flare > 0.15 ? 1.18 : 0.86;
  var normPh = noAnim ? 0 : (((phase * swimRadMul) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2));
  var frameIdx = noAnim ? 0 : (Math.floor((normPh / (Math.PI * 2)) * WC_AQ_PATRICK_FRAMES) % WC_AQ_PATRICK_FRAMES);
  var bodyTilt = noAnim ? 0 : (Math.sin(normPh + 0.3) * 0.12);
  var bodyBobY = noAnim ? 0 : (Math.sin(normPh * 2.0 - 0.5) * bodyH * 0.045);
  var surgeX = noAnim ? 0 : (Math.cos(normPh * 2.0) * bodyW * 0.032);
  var sqX = noAnim ? 1.0 : (1.0 + Math.sin(normPh * 2.0) * 0.042);
  var sqY = noAnim ? 1.0 : (1.0 - Math.sin(normPh * 2.0) * 0.036);

  // Subtle translucent paddle water-curl ripples right behind kicking feet
  if (!lowDetail && !noAnim && !isGhost) {
    var rAlpha1 = Math.max(0, Math.sin(normPh * 2.0 + 0.5)) * 0.42;
    var rAlpha2 = Math.max(0, Math.sin(normPh * 2.0 + Math.PI + 0.5)) * 0.42;
    ctx.save();
    ctx.translate(surgeX, bodyBobY);
    ctx.lineCap = 'round';
    if (rAlpha1 > 0.06) {
      ctx.strokeStyle = 'rgba(224, 242, 254, ' + rAlpha1.toFixed(2) + ')';
      ctx.lineWidth = Math.max(1.0, s * 0.042);
      ctx.beginPath();
      ctx.arc(-bodyW * 0.46, bodyH * 0.18, bodyW * (0.09 + (1 - rAlpha1) * 0.08), Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
    }
    if (rAlpha2 > 0.06) {
      ctx.strokeStyle = 'rgba(224, 242, 254, ' + rAlpha2.toFixed(2) + ')';
      ctx.lineWidth = Math.max(1.0, s * 0.040);
      ctx.beginPath();
      ctx.arc(-bodyW * 0.36, bodyH * 0.38, bodyW * (0.08 + (1 - rAlpha2) * 0.07), Math.PI * 0.65, Math.PI * 1.22);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(surgeX, bodyBobY);
  ctx.rotate(bodyTilt);
  ctx.scale(sqX, sqY);
  if (_wcAqVipPatrickSheetReady && _wcAqVipPatrickSheet) {
    var sw = _wcAqVipPatrickSheet.naturalWidth / WC_AQ_PATRICK_COLS;
    var sh = _wcAqVipPatrickSheet.naturalHeight / WC_AQ_PATRICK_ROWS;
    var col = frameIdx % WC_AQ_PATRICK_COLS;
    var row = Math.floor(frameIdx / WC_AQ_PATRICK_COLS);
    cellDrawH = cellDrawW * (sh / sw);

    if (!lowDetail && !isGhost) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
      ctx.shadowBlur = Math.max(4, s * 0.22);
      ctx.shadowOffsetY = Math.max(2, s * 0.10);
      ctx.drawImage(_wcAqVipPatrickSheet, col * sw, row * sh, sw, sh, -cellDrawW * 0.50, -cellDrawH * 0.52, cellDrawW, cellDrawH);
      ctx.restore();
    } else {
      ctx.drawImage(_wcAqVipPatrickSheet, col * sw, row * sh, sw, sh, -cellDrawW * 0.50, -cellDrawH * 0.52, cellDrawW, cellDrawH);
    }

    // Dynamic natural 3D eye blink every ~3.6s (inherits exact bodyTilt, surgeX, bobY & squash-stretch transform)
    if (!noAnim && !isGhost) {
      var idSeed = (pl && pl.id) ? (String(pl.id).charCodeAt(0) * 0.37) : 0;
      var blinkCycle = ((Date.now() * 0.001 + idSeed) % 3.6);
      var blinkAmt = 0;
      if (blinkCycle < 0.08) blinkAmt = blinkCycle / 0.08;
      else if (blinkCycle < 0.12) blinkAmt = 1;
      else if (blinkCycle < 0.22) blinkAmt = 1 - ((blinkCycle - 0.12) / 0.10);

      if (blinkAmt > 0.04) {
        var patEyes = [
          { nx: 0.676, ny: 0.340, rx: 0.045, ry: 0.072 },
          { nx: 0.746, ny: 0.354, rx: 0.037, ry: 0.066 }
        ];
        for (var ei = 0; ei < 2; ei++) {
          var pe = patEyes[ei];
          var ex = -cellDrawW * 0.50 + (pe.nx * WC_AQ_PATRICK_INNER + WC_AQ_PATRICK_PAD) * cellDrawW;
          var ey = -cellDrawH * 0.52 + (pe.ny * WC_AQ_PATRICK_INNER + WC_AQ_PATRICK_PAD) * cellDrawH;
          var erx = pe.rx * WC_AQ_PATRICK_INNER * cellDrawW;
          var ery = pe.ry * WC_AQ_PATRICK_INNER * cellDrawH;
          var lidY = -ery * 1.08 + ery * 2.16 * blinkAmt;

          ctx.save();
          ctx.translate(ex, ey);
          ctx.beginPath();
          ctx.ellipse(0, 0, erx * 1.04, ery * 1.04, 0, 0, Math.PI * 2);
          ctx.clip();
          var lidG = ctx.createLinearGradient(0, -ery * 1.1, 0, lidY + ery * 0.2);
          lidG.addColorStop(0, '#fba295');
          lidG.addColorStop(0.68, '#ea7e74');
          lidG.addColorStop(1, '#c75d56');
          ctx.fillStyle = lidG;
          ctx.fillRect(-erx * 1.25, -ery * 1.25, erx * 2.5, (lidY + ery * 1.25));
          ctx.beginPath();
          ctx.moveTo(-erx * 0.92, lidY - ery * 0.08);
          ctx.quadraticCurveTo(0, lidY + ery * 0.25, erx * 0.92, lidY - ery * 0.08);
          ctx.strokeStyle = 'rgba(84, 26, 28, 0.86)';
          ctx.lineWidth = Math.max(1.15, erx * 0.20);
          ctx.lineCap = 'round';
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  } else if (_wcAqVipPatrickReady && _wcAqVipPatrickImg) {
    ctx.drawImage(_wcAqVipPatrickImg, -bodyW * 0.50, -bodyH * 0.52, bodyW, bodyH);
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.95, 0, Math.PI * 2);
    ctx.fillStyle = '#f48c9e';
    ctx.fill();
  }
  ctx.restore();

  // Playful underwater bubbles: kick-trail bubbles behind his feet + rising smile bubbles!
  if (!lowDetail && !noAnim && !isGhost) {
    for (var bi = 0; bi < 4; bi++) {
      var bu = (t * 0.58 + bi * 0.25) % 1;
      var isFootBubble = (bi < 2);
      var bx = isFootBubble
        ? (-s * (1.28 + bu * 0.85))
        : (s * (0.48 + (bi - 2) * 0.18) + Math.sin(t * 3.4 + bi * 2.1) * s * 0.09);
      var by = isFootBubble
        ? (s * (0.28 + (bi === 0 ? -0.18 : 0.26)) - bu * s * 0.45)
        : (-s * (0.10 + bu * 1.15));
      var br = Math.max(1.2, s * (0.055 + (bi % 2) * 0.025) * (0.65 + bu * 0.5));
      ctx.save();
      ctx.globalAlpha = Math.sin(bu * Math.PI) * 0.78;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)'; ctx.lineWidth = 0.85; ctx.stroke();
      ctx.restore();
    }
  }

  _wcAqDrawVipSignatureShimmer(ctx, spec, 0, -s * 0.05, bodyW * 0.58, bodyH * 0.56, t, noAnim, lowDetail, isGhost, flare);

  if ((typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
    var bubPal = {
      border: (spec.isCustomTinted && spec.pal && spec.pal.border) ? spec.pal.border : (spec.bubbleBorder || '#f472b6'),
      finTip: (spec.isCustomTinted && spec.pal && spec.pal.finTip) ? spec.pal.finTip : (spec.ringCol || '#a3e635'),
      bodyMid: (spec.isCustomTinted && spec.pal && spec.pal.bodyMid) ? spec.pal.bodyMid : (spec.tagBg || '#db2777')
    };
    wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, 0.22 * s, -(bodyH * 0.56 + baseR * 0.44) + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
  }
}

function wcAqDrawVipBetta(ctx, pl, spec, baseR, tWave, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim) {
  var id = spec.id;
  var crowded = (typeof wcPlayers !== 'undefined' && wcPlayers.length > 16);
  var lowDetail = isLowPower || crowded;
  var phase = noAnim ? 0 : tWave;

  // Dispatch bespoke 3D VIP creatures (11 bespoke sea & mythical creatures + 4 Grand Betta VIPs)
  if (id === 'vip_ferrari_dragon') {
    _wcAqDrawVipFerrariDragon3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_squid_3d') {
    _wcAqDrawVipSquid3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_puffer_3d') {
    _wcAqDrawVipPuffer3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_sakura_jellyfish') {
    _wcAqDrawVipSakuraJellyfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_butterfly_goldfish') {
    _wcAqDrawVipButterflyGoldfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_crystal_seahorse') {
    _wcAqDrawVipCrystalSeahorse3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_veil_angelfish') {
    _wcAqDrawVipVeilAngelfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_sea_angel') {
    _wcAqDrawVipSeaAngel3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_butterfly_koi_3d') {
    _wcAqDrawVipButterflyKoi3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_aurora_guppy_3d') {
    _wcAqDrawVipAuroraGuppy3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_rose_lionfish_3d') {
    _wcAqDrawVipRoseLionfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_crystal_manta_3d') {
    _wcAqDrawVipCrystalManta3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_platinum_arowana_3d') {
    _wcAqDrawVipPlatinumArowana3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_sakura_beluga_3d') {
    _wcAqDrawVipSakuraBeluga3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_nemo_anemone_3d') {
    _wcAqDrawVipNemoAnemone3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_sakura_axolotl_3d') {
    _wcAqDrawVipSakuraAxolotl3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_dumbo_octopus_3d') {
    _wcAqDrawVipDumboOctopus3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_pearl_turtle_3d') {
    _wcAqDrawVipPearlTurtle3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_polka_boxfish_3d') {
    _wcAqDrawVipPolkaBoxfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_mochi_ranchu_3d') {
    _wcAqDrawVipMochiRanchu3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_patrick_star_3d') {
    _wcAqDrawVipPatrickStar3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_moon_jellyfish_3d' && typeof _wcAqDrawVipMoonJellyfish3D === 'function') {
    _wcAqDrawVipMoonJellyfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_golden_nettle_3d' && typeof _wcAqDrawVipGoldenNettle3D === 'function') {
    _wcAqDrawVipGoldenNettle3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_spotted_lagoon_jelly_3d' && typeof _wcAqDrawVipSpottedLagoonJelly3D === 'function') {
    _wcAqDrawVipSpottedLagoonJelly3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_crystal_comb_jelly_3d' && typeof _wcAqDrawVipCrystalCombJelly3D === 'function') {
    _wcAqDrawVipCrystalCombJelly3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_blue_tang_3d' && typeof _wcAqDrawVipBlueTang3D === 'function') {
    _wcAqDrawVipBlueTang3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_moorish_idol_3d' && typeof _wcAqDrawVipMoorishIdol3D === 'function') {
    _wcAqDrawVipMoorishIdol3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_mandarinfish_3d' && typeof _wcAqDrawVipMandarinfish3D === 'function') {
    _wcAqDrawVipMandarinfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_emperor_discus_3d' && typeof _wcAqDrawVipEmperorDiscus3D === 'function') {
    _wcAqDrawVipEmperorDiscus3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }
  if (id === 'vip_anglerfish_3d' && typeof _wcAqDrawVipAnglerfish3D === 'function') {
    _wcAqDrawVipAnglerfish3D(ctx, pl, spec, baseR, phase, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim, lowDetail);
    return;
  }

  var variant = spec.variant || 'velvet';
  var pal = spec.pal || {
    bodyHi: '#fef08a', bodyMid: '#dc2626', bodyDark: '#450a0a',
    finBase: '#450a0a', finMid: '#dc2626', finBlend: '#f59e0b', finTip: '#fde047',
    ray: 'rgba(255,245,210,0.68)', border: '#fde047'
  };
  var scaleMul = Math.max(0.95, Math.min(1.42, Number(spec.scale) || 1.20));
  var flareScale = 1 + (flare > 0.1 ? Math.min(1, flare) * 0.16 : 0);

  var L = baseR * 2.28 * scaleMul;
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

  var tailLen = L * (spec.finStyle === 'halfmoon' ? 1.02 : (spec.finStyle === 'crowntail' ? 1.00 : 0.94));
  var tailSpan = spec.finStyle === 'halfmoon' ? Math.PI * 0.98 : (spec.finStyle === 'crowntail' ? Math.PI * 0.96 : Math.PI * 0.94);
  var strips = lowDetail ? 6 : 11;
  var hasNextGenFins = (typeof wcAqDrawNextGenSilkTail === 'function' && typeof wcAqDrawNextGenDorsalAnal === 'function');

  // 1. Back Silk Tail Layer
  if (hasNextGenFins && !lowDetail) {
    wcAqDrawNextGenSilkTail(ctx, tailAnchor, tailSpan, tailLen, strips, phase, pal, variant, 0, flareScale);
  }

  // 2. Wide 2-Layer Sweeping Dorsal & Anal Silk Sails
  if (hasNextGenFins) {
    wcAqDrawNextGenDorsalAnal(ctx, spine, L * 1.08, phase, pal, variant, true, flareScale, lowDetail);
    wcAqDrawNextGenDorsalAnal(ctx, spine, L * 1.08, phase, pal, variant, false, flareScale, lowDetail);
  }

  // 3. Long Graceful Ventral Ribbon
  var ventAnchor = spine[3];
  var vWave = noAnim ? 0 : Math.sin(phase * 1.25) * L * 0.055;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ventAnchor.x + L * 0.03, ventAnchor.y + ventAnchor.halfW * 0.86);
  ctx.quadraticCurveTo(ventAnchor.x - L * 0.02, ventAnchor.y + L * 0.44, ventAnchor.x - L * 0.16 + vWave, ventAnchor.y + L * 0.62);
  ctx.quadraticCurveTo(ventAnchor.x - L * 0.18, ventAnchor.y + L * 0.34, ventAnchor.x - L * 0.10, ventAnchor.y + ventAnchor.halfW * 0.84);
  ctx.closePath();
  var vg = ctx.createLinearGradient(ventAnchor.x, ventAnchor.y + ventAnchor.halfW, ventAnchor.x - L * 0.14, ventAnchor.y + L * 0.62);
  vg.addColorStop(0, pal.finBase); vg.addColorStop(0.55, pal.finMid); vg.addColorStop(1, pal.finTip);
  ctx.fillStyle = vg; ctx.fill();
  ctx.restore();

  // 4. Primary 3D Pleated Silk Tail + Highlight Crest
  if (hasNextGenFins) {
    wcAqDrawNextGenSilkTail(ctx, tailAnchor, tailSpan, tailLen, strips, phase, pal, variant, 1, flareScale);
    if (!lowDetail) {
      wcAqDrawNextGenSilkTail(ctx, tailAnchor, tailSpan * 0.90, tailLen * 0.93, strips, phase, pal, variant, 2, flareScale);
    }
  }

  // 5. Flaring Gill Beard during Clash
  if (flare > 0.15 && !isGhost) {
    var gillHead = spine[1];
    ctx.save();
    ctx.globalAlpha = Math.min(1, flare);
    ctx.beginPath();
    ctx.ellipse(gillHead.x + L * 0.02, gillHead.y + L * 0.08, baseR * (0.46 + flare * 0.18), baseR * (0.56 + flare * 0.18), 0.22, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a'; ctx.fill();
    ctx.strokeStyle = spec.ringCol || '#fde047'; ctx.lineWidth = Math.max(1.0, baseR * 0.07); ctx.stroke();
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
  function traceVipBody() {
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
  traceVipBody();
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  ctx.save();
  traceVipBody();
  ctx.clip();

  // Cyber Titan mechanical panel seams
  if (id === 'vip_cyber_titan') {
    ctx.strokeStyle = 'rgba(37,244,238,0.68)';
    ctx.lineWidth = Math.max(0.95, L * 0.022);
    for (var ci = 3; ci <= 8; ci += 2) {
      var csp = spine[ci];
      ctx.beginPath();
      ctx.moveTo(csp.x + L * 0.03, csp.y - csp.halfW);
      ctx.lineTo(csp.x - L * 0.05, csp.y);
      ctx.lineTo(csp.x + L * 0.02, csp.y + csp.halfW);
      ctx.stroke();
    }
  } else if (!lowDetail) {
    // 3D shimmering scales (extra bold golden armor scales for dragon/imperial)
    var isArmor = (variant === 'dragon' || id === 'vip_imperial_dragon');
    var scaleRows = isArmor ? [-0.46, -0.15, 0.15, 0.46] : [-0.34, 0.0, 0.34];
    for (var sci = 3; sci < spine.length - 1; sci++) {
      var scSp = spine[sci];
      var glint = noAnim ? 0.72 : (0.45 + 0.55 * Math.sin(phase * 0.9 - sci * 0.55));
      for (var srIdx = 0; srIdx < scaleRows.length; srIdx++) {
        var sx = scSp.x + ((srIdx % 2) * L * 0.032);
        var sy = scSp.y + scaleRows[srIdx] * scSp.halfW * 1.12;
        var sr = Math.max(1.8, scSp.halfW * (isArmor ? 0.36 : 0.28));
        // Rounded edge faces backward (-X, toward tail!)
        ctx.beginPath();
        ctx.arc(sx, sy, sr, Math.PI * 0.52, Math.PI * 1.48);
        if (isArmor) {
          ctx.fillStyle = (id === 'vip_imperial_dragon')
            ? ('rgba(253,224,71,' + (0.24 + glint * 0.34).toFixed(2) + ')')
            : ('rgba(255,255,255,' + (0.16 + glint * 0.24).toFixed(2) + ')');
          ctx.fill();
          ctx.strokeStyle = (id === 'vip_imperial_dragon') ? 'rgba(120,53,15,0.48)' : 'rgba(15,23,42,0.42)';
          ctx.lineWidth = 0.72; ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.18 + glint * 0.22).toFixed(2) + ')';
          ctx.lineWidth = 0.65; ctx.stroke();
        }
      }
    }
  }

  // Soft Feathered 3D Wet-Gloss Rim Highlight + Gill Operculum
  var vipGlossG = ctx.createLinearGradient(0, -L * 0.30, 0, -L * 0.04);
  vipGlossG.addColorStop(0, 'rgba(255,255,255,0.34)');
  vipGlossG.addColorStop(0.5, 'rgba(255,250,240,0.14)');
  vipGlossG.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = vipGlossG;
  ctx.fillRect(-L * 0.65, -L * 0.35, L * 1.30, L * 0.34);

  var gillSp = spine[2];
  ctx.strokeStyle = 'rgba(3,8,18,0.52)'; ctx.lineWidth = Math.max(1.1, L * 0.034);
  ctx.beginPath(); ctx.arc(gillSp.x + L * 0.03, gillSp.y + L * 0.02, gillSp.halfW * 0.84, Math.PI * 0.62, Math.PI * 1.32); ctx.stroke();
  ctx.restore();

  traceVipBody();
  ctx.strokeStyle = isSafeState ? '#4ade80' : (flare > 0.4 ? '#fe2c55' : (pal.finTip || 'rgba(255,255,255,0.42)'));
  ctx.lineWidth = Math.max(0.95, baseR * 0.065);
  ctx.stroke();

  // 7. Glossy 3D Dome Eye
  var headSp = spine[1];
  if (typeof _wcAq3DEye === 'function') {
    _wcAq3DEye(ctx, headSp.x + L * 0.014, headSp.y - headSp.halfW * 0.24, Math.max(2.3, L * 0.058), pal.finTip || '#f59e0b', '#ffffff');
  }

  // 8. Animated 3D Pectoral Fin (Dumbo Ear vs Translucent 3D Fan)
  var pecAnchor = spine[2];
  var pecRot = noAnim ? 0 : Math.sin(phase * 1.15) * (spec.dumbo ? 0.26 : 0.34);
  ctx.save();
  ctx.translate(pecAnchor.x - L * 0.02, pecAnchor.y + pecAnchor.halfW * 0.48);
  ctx.rotate(pecRot);
  ctx.beginPath();
  if (spec.dumbo) {
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-L * 0.06, -L * 0.14, -L * 0.48, -L * 0.08, -L * 0.46, L * 0.20);
    ctx.bezierCurveTo(-L * 0.30, L * 0.36, -L * 0.06, L * 0.26, 0, L * 0.05);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fill();
    ctx.strokeStyle = pal.finTip || '#fde047'; ctx.lineWidth = 0.85; ctx.stroke();
  } else {
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-L * 0.09, -L * 0.05, -L * 0.28, L * 0.03, -L * 0.25, L * 0.19);
    ctx.bezierCurveTo(-L * 0.13, L * 0.24, -L * 0.03, L * 0.15, 0, L * 0.04);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.44)'; ctx.fill();
    ctx.strokeStyle = pal.ray || 'rgba(255,255,255,0.52)'; ctx.lineWidth = 0.7; ctx.stroke();
  }
  ctx.restore();

  // 9. 3D VIP Accessory (Horns, Angel Wings, Halo, Crown, Cyber Visor, Shades, Top Hat, Peci, Embers)
  _wcAqDrawVipAccessory3D(ctx, spec.accessory, spine, L, phase, noAnim, lowDetail, spec);

  // 9B. Signature VIP Luxury Shimmer Trademark (crystalline needle-glints + stardust across tail & body!)
  _wcAqDrawVipSignatureShimmer(ctx, spec, -L * 0.42, 0, L * 1.18, L * 0.78, noAnim ? 0 : (phase * 0.36), noAnim, lowDetail, isGhost, flare);

  // 10. Floating Crystal Glass Bubble Avatar (respects "Foto di Ikan Akuarium" toggle!)
  if (typeof wcAqShowAvatar === 'undefined' || wcAqShowAvatar) {
    if (typeof wcAqDrawCrystalAvatarBubble === 'function') {
      var bubBob = noAnim ? 0 : Math.sin(phase * 0.9 + 1.1) * 1.8;
      var bubPal = { border: spec.bubbleBorder || '#fde047', finTip: spec.ringCol || '#f59e0b', bodyMid: spec.tagBg || '#0f172a' };
      var bubY = (spec.accessory === 'wings' || spec.accessory === 'wings_halo' || spec.accessory === 'halo') ? (-L * 0.68) : (-L * 0.58);
      wcAqDrawCrystalAvatarBubble(ctx, pl, bubPal, L * 0.08, bubY + bubBob, baseR * 0.54, drawSign, totalPitch, isGhost, isSafeState, Math.max(tier || 0, 2), isKingPlayer, isLowPower);
    }
  }
}

// ─── VIP BUILDER MODAL UI + LIVE 60FPS 3D PREVIEW CANVAS ───

function wcAqUpdateVipCountBadge() {
  var keys = Object.keys(wcAqVipMembers);
  var activeCount = 0;
  for (var i = 0; i < keys.length; i++) {
    if (wcAqIsVipRecordActive(wcAqVipMembers[keys[i]])) activeCount++;
  }
  var lbl = document.getElementById('wcAqVipCountLabel');
  if (lbl) lbl.textContent = activeCount + ' Aktif';
}

function wcVipBuildDraftRecordFromForm() {
  var userEl = document.getElementById('wcVipUserInput');
  var modeEl = document.getElementById('wcVipModeSelect');
  var exEl = document.getElementById('wcVipExclusiveSelect');
  var shEl = document.getElementById('wcVipShowSelect');
  var c1El = document.getElementById('wcVipColor1');
  var c2El = document.getElementById('wcVipColor2');
  var c3OnEl = document.getElementById('wcVipColor3Enabled');
  var c3El = document.getElementById('wcVipColor3');
  var tailEl = document.getElementById('wcVipTailSelect');
  var dumboEl = document.getElementById('wcVipDumboCheck');
  var scaleEl = document.getElementById('wcVipScaleSelect');
  var accEl = document.getElementById('wcVipAccessorySelect');
  var durEl = document.getElementById('wcVipDurationSelect');
  var noteEl = document.getElementById('wcVipNoteInput');

  var mode = modeEl ? modeEl.value : 'exclusive';
  var presetId = mode === 'exclusive' ? (exEl ? exEl.value : 'vip_imperial_dragon')
    : (mode === 'show' ? (shEl ? shEl.value : 'multicolor_koi') : '');
  var durDays = durEl ? parseInt(durEl.value, 10) : 0;
  var expiresAt = (durDays > 0) ? (Date.now() + durDays * 86400000) : 0;

  return {
    username: wcAqNormalizeVipKey(userEl ? userEl.value : 'vip_preview') || 'vip_preview',
    mode: mode,
    presetId: presetId,
    custom: {
      c1: c1El ? c1El.value : '#dc2626',
      c2: c2El ? c2El.value : '#f59e0b',
      c3: (c3OnEl && c3OnEl.checked && c3El) ? c3El.value : '',
      tail: tailEl ? tailEl.value : 'halfmoon',
      dumbo: !!(dumboEl && dumboEl.checked),
      scale: scaleEl ? (parseFloat(scaleEl.value) || 1.20) : 1.20,
      accessory: accEl ? accEl.value : 'crown'
    },
    expiresAt: expiresAt,
    note: noteEl ? noteEl.value.trim() : ''
  };
}

function wcVipSyncFormUI() {
  var modeEl = document.getElementById('wcVipModeSelect');
  var mode = modeEl ? modeEl.value : 'exclusive';
  var exRow = document.getElementById('wcVipExclusiveRow');
  var shRow = document.getElementById('wcVipShowRow');
  var cuRow = document.getElementById('wcVipCustomRows');
  if (exRow) exRow.style.display = (mode === 'exclusive') ? '' : 'none';
  if (shRow) shRow.style.display = (mode === 'show') ? '' : 'none';
  if (cuRow) cuRow.style.display = (mode === 'custom') ? '' : 'none';

  var c3On = document.getElementById('wcVipColor3Enabled');
  var c3El = document.getElementById('wcVipColor3');
  if (c3El) c3El.disabled = !(c3On && c3On.checked);
}

function wcVipStartPreviewLoop() {
  if (_wcVipPreviewRaf) cancelAnimationFrame(_wcVipPreviewRaf);
  var cv = document.getElementById('wcVipPreviewCanvas');
  if (!cv) return;
  function tick(ts) {
    var modal = document.getElementById('wcVipModal');
    if (!modal || modal.style.display === 'none') {
      _wcVipPreviewRaf = null;
      return;
    }
    var ctx = cv.getContext('2d');
    if (ctx) {
      var w = cv.width, h = cv.height;
      var isSepia = !!(document.body && document.body.classList.contains('theme-sepia'));
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      if (isSepia) {
        bg.addColorStop(0, '#eaf2f3'); bg.addColorStop(1, '#c3d6db');
      } else {
        bg.addColorStop(0, '#0a1f36'); bg.addColorStop(1, '#040b15');
      }
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var draft = wcVipBuildDraftRecordFromForm();
      var spec = wcAqBuildVipRenderSpec(draft);
      if (spec) {
        var t = (ts || 0) * 0.0045;
        var prevAv = (typeof wcAqShowAvatar !== 'undefined') ? wcAqShowAvatar : true;
        wcAqShowAvatar = false;
        ctx.save();
        var isJumboPreview = (spec.id === 'vip_sakura_beluga_3d' || spec.id === 'vip_crystal_manta_3d' || spec.id === 'vip_platinum_arowana_3d' || spec.id === 'vip_emperor_discus_3d');
        var isJellyPreview = wcAqIsJellyfishSpecId(spec.id);
        var prevR = (spec.id === 'vip_ferrari_dragon') ? 13.5 : (spec.id === 'vip_patrick_star_3d' ? 23 : (spec.id === 'vip_anglerfish_3d' ? 23 : (isJellyPreview ? 21 : (isJumboPreview ? 21 : ((spec.id === 'vip_puffer_3d') ? 23 : 26)))));
        var prevX = (spec.id === 'vip_ferrari_dragon') ? (w * 0.65) : (spec.id === 'vip_anglerfish_3d' ? (w * 0.45) : ((spec.id === 'vip_patrick_star_3d' || isJellyPreview) ? (w * 0.50) : (isJumboPreview ? (w * 0.54) : (w * 0.56))));
        var prevY = isJellyPreview ? (h * 0.44) : (h * 0.52);
        ctx.translate(prevX, prevY + Math.sin(t * 0.7) * 3.5);
        if (spec.isVipExclusive || spec.isVipCustom) {
          wcAqDrawVipBetta(ctx, { id: draft.username, name: draft.username }, spec, prevR, t, 1, 0, false, 0, false, 2, false, false, false);
        } else if (typeof wcAqDrawShowGradeBetta === 'function') {
          wcAqDrawShowGradeBetta(ctx, { id: draft.username, name: draft.username }, spec, prevR, t, 1, 0, false, 0, false, 2, false, false, false);
        }
        ctx.restore();
        wcAqShowAvatar = prevAv;
      }
    }
    _wcVipPreviewRaf = requestAnimationFrame(tick);
  }
  _wcVipPreviewRaf = requestAnimationFrame(tick);
}

function wcVipRenderMemberList() {
  var listEl = document.getElementById('wcVipMemberList');
  if (!listEl) return;
  var keys = Object.keys(wcAqVipMembers).sort(function(a, b) {
    return (Number(wcAqVipMembers[b].updatedAt) || 0) - (Number(wcAqVipMembers[a].updatedAt) || 0);
  });
  if (keys.length === 0) {
    listEl.innerHTML = '<div class="wc-vip-empty"><i class="fa-solid fa-crown"></i> Belum ada Member VIP terdaftar. Tambah @username di atas agar ikannya langsung jadi default permanen.</div>';
    return;
  }
  var html = '';
  var now = Date.now();
  for (var i = 0; i < keys.length; i++) {
    var rec = wcAqVipMembers[keys[i]];
    var active = wcAqIsVipRecordActive(rec);
    var spec = wcAqBuildVipRenderSpec(Object.assign({}, rec, { expiresAt: 0 }));
    var fishLabel = spec ? spec.label : 'VIP 3D';
    var durTxt = 'Permanen';
    var durCls = 'is-perm';
    if (rec.expiresAt && rec.expiresAt > 0) {
      if (!active) {
        durTxt = 'Expired';
        durCls = 'is-exp';
      } else {
        var remDays = Math.max(1, Math.ceil((rec.expiresAt - now) / 86400000));
        durTxt = 'Sisa ' + remDays + 'h';
        durCls = 'is-active';
      }
    }
    var safeU = String(rec.username).replace(/[&<>"']/g, '');
    var ownedList = wcAqGetVipOwnedPresets(rec);
    var chipsHtml = '';
    if (ownedList.length > 0) {
      chipsHtml = '<div class="wc-vip-owned-chips">';
      for (var ci = 0; ci < ownedList.length; ci++) {
        var pid = ownedList[ci];
        var pSpec = WC_AQ_VIP_SPECS[pid];
        if (!pSpec) continue;
        var isCur = (rec.mode === 'exclusive' && rec.presetId === pid);
        chipsHtml += '<span class="wc-vip-chip' + (isCur ? ' is-active' : '') + '">'
          + '<button type="button" class="wc-vip-chip-btn" title="Aktifkan ' + pSpec.label + '" onclick="wcVipEquipOwnedPreset(\'' + safeU + '\', \'' + pid + '\')">'
          + (isCur ? '<i class="fa-solid fa-check"></i> ' : '') + pSpec.shortLabel
          + '</button>'
          + (ownedList.length > 1
            ? '<button type="button" class="wc-vip-chip-x" title="Hapus dari koleksi" onclick="wcVipRemoveOwnedPreset(\'' + safeU + '\', \'' + pid + '\')"><i class="fa-solid fa-xmark"></i></button>'
            : '')
          + '</span>';
      }
      chipsHtml += '</div>';
    }
    html += '<div class="wc-vip-row' + (active ? '' : ' is-expired') + '">'
      + '<div class="wc-vip-row-info">'
      + '<div class="wc-vip-row-name">@' + safeU + ' <span class="wc-vip-badge ' + durCls + '">' + durTxt + '</span>'
      + (ownedList.length > 1 ? ' <span class="wc-vip-badge is-col">' + ownedList.length + ' VIP</span>' : '')
      + '</div>'
      + '<div class="wc-vip-row-sub">' + fishLabel + '</div>'
      + chipsHtml
      + '</div>'
      + '<div class="wc-vip-row-actions">'
      + '<button type="button" class="wc-vip-act-btn" title="Tambah / Edit VIP" onclick="wcVipEditMember(\'' + safeU + '\')"><i class="fa-solid fa-pen"></i></button>'
      + '<button type="button" class="wc-vip-act-btn is-renew" title="Perpanjang +30 Hari" onclick="wcVipRenewMember(\'' + safeU + '\', 30)"><i class="fa-solid fa-rotate-right"></i></button>'
      + '<button type="button" class="wc-vip-act-btn is-del" title="Hapus Semua VIP" onclick="wcVipRemoveMember(\'' + safeU + '\')"><i class="fa-solid fa-trash"></i></button>'
      + '</div></div>';
  }
  listEl.innerHTML = html;
}

function openWordClashVipModal(e) {
  if (e) e.stopPropagation();
  var modal = document.getElementById('wcVipModal');
  if (!modal) return;
  modal.style.display = 'flex';
  wcVipSyncFormUI();
  wcVipRenderMemberList();
  wcVipStartPreviewLoop();
}

function closeWordClashVipModal(e) {
  if (e) e.stopPropagation();
  var modal = document.getElementById('wcVipModal');
  if (modal) modal.style.display = 'none';
  if (_wcVipPreviewRaf) {
    cancelAnimationFrame(_wcVipPreviewRaf);
    _wcVipPreviewRaf = null;
  }
}

function wcVipSaveFromModal(e) {
  if (e) e.stopPropagation();
  var userEl = document.getElementById('wcVipUserInput');
  var key = wcAqNormalizeVipKey(userEl ? userEl.value : '');
  if (!key) {
    if (typeof showToast === 'function') showToast('Isi @username TikTok member VIP dulu!', 2000);
    return;
  }
  var draft = wcVipBuildDraftRecordFromForm();
  var savedRec = wcAqSetVipMember(key, draft, false);
  var ownedCnt = savedRec ? wcAqGetVipOwnedPresets(savedRec).length : 1;
  _wcVipEditingKey = '';
  if (userEl) userEl.value = '';
  wcVipRenderMemberList();
  if (typeof showToast === 'function') {
    showToast('VIP @' + key + ' tersimpan' + (ownedCnt > 1 ? (' (Koleksi: ' + ownedCnt + ' VIP)!') : ' permanen!'), 2200);
  }
}

function wcVipEquipOwnedPreset(username, presetId) {
  wcAqEquipVipOwnedPreset(username, presetId, false);
  wcVipRenderMemberList();
}

function wcVipRemoveOwnedPreset(username, presetId) {
  wcAqRemoveVipOwnedPreset(username, presetId);
  wcVipRenderMemberList();
}

function wcVipEditMember(username) {
  var key = wcAqNormalizeVipKey(username);
  var rec = wcAqVipMembers[key];
  if (!rec) return;
  _wcVipEditingKey = key;
  var userEl = document.getElementById('wcVipUserInput');
  var modeEl = document.getElementById('wcVipModeSelect');
  var exEl = document.getElementById('wcVipExclusiveSelect');
  var shEl = document.getElementById('wcVipShowSelect');
  var c1El = document.getElementById('wcVipColor1');
  var c2El = document.getElementById('wcVipColor2');
  var c3OnEl = document.getElementById('wcVipColor3Enabled');
  var c3El = document.getElementById('wcVipColor3');
  var tailEl = document.getElementById('wcVipTailSelect');
  var dumboEl = document.getElementById('wcVipDumboCheck');
  var scaleEl = document.getElementById('wcVipScaleSelect');
  var accEl = document.getElementById('wcVipAccessorySelect');
  var noteEl = document.getElementById('wcVipNoteInput');

  if (userEl) userEl.value = '@' + rec.username;
  if (modeEl) modeEl.value = rec.mode || 'exclusive';
  if (exEl && rec.mode === 'exclusive' && rec.presetId) exEl.value = rec.presetId;
  if (shEl && rec.mode === 'show' && rec.presetId) shEl.value = rec.presetId;
  if (rec.custom) {
    if (c1El && rec.custom.c1) c1El.value = rec.custom.c1;
    if (c2El && rec.custom.c2) c2El.value = rec.custom.c2;
    if (c3OnEl) c3OnEl.checked = !!rec.custom.c3;
    if (c3El && rec.custom.c3) c3El.value = rec.custom.c3;
    if (tailEl && rec.custom.tail) tailEl.value = rec.custom.tail;
    if (dumboEl) dumboEl.checked = !!rec.custom.dumbo;
    if (scaleEl && rec.custom.scale) scaleEl.value = String(rec.custom.scale);
    if (accEl && rec.custom.accessory) accEl.value = rec.custom.accessory;
  }
  if (noteEl) noteEl.value = rec.note || '';
  wcVipSyncFormUI();
}

function wcVipRemoveMember(username) {
  var key = wcAqNormalizeVipKey(username);
  if (wcAqDeleteVipMember(key)) {
    wcVipRenderMemberList();
    if (typeof showToast === 'function') showToast('VIP @' + key + ' dihapus', 1800);
  }
}

function wcVipRenewMember(username, days) {
  var key = wcAqNormalizeVipKey(username);
  if (wcAqRenewVipMember(key, days || 30)) {
    wcVipRenderMemberList();
    if (typeof showToast === 'function') showToast('VIP @' + key + ' diperpanjang +' + (days || 30) + ' hari', 1800);
  }
}

// Boot init: load localStorage immediately, then sync from server JSON!
wcAqLoadVipMembersLocal();
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', function() {
    wcAqUpdateVipCountBadge();
    wcAqFetchVipMembersFromServer();
  });
}

window.WC_AQ_VIP_SPECS = WC_AQ_VIP_SPECS;
window.wcAqVipMembers = wcAqVipMembers;
// ------------------------------------------------------------
// VIP 3D SHOWCASE ENGINE (Auto-Loop on Empty Lobby + Manual On-Demand Promo)
// Displays 6-7 VIP 3D species per page rotating every 12s across all 19 VIPs,
// with Smart Owner Nameplates (@username if claimed, or SHORTNAME · VIP if available!)
// ------------------------------------------------------------
var WC_AQ_VIP_SHOWCASE_KEY = 'wc_aq_vip_showcase_mode';
var wcAqVipShowcaseMode = (function() {
  try {
    var v = localStorage.getItem(WC_AQ_VIP_SHOWCASE_KEY);
    if (v === 'auto' || v === 'on' || v === 'off') return v;
  } catch (e) {}
  return 'auto';
})();

var _wcAqShowcaseState = {
  active: false,
  pageIdx: 0,
  pageAge: 0,
  pageDuration: 12.0,
  fishes: []
};

function wcAqGetVipOwnersForPreset(presetId) {
  var owners = [];
  if (!presetId || !wcAqVipMembers) return owners;
  var keys = Object.keys(wcAqVipMembers);
  for (var i = 0; i < keys.length; i++) {
    var rec = wcAqVipMembers[keys[i]];
    if (!rec || !wcAqIsVipRecordActive(rec)) continue;
    var owned = wcAqGetVipOwnedPresets(rec);
    if (owned.indexOf(presetId) !== -1) {
      owners.push(rec.username || keys[i]);
    }
  }
  return owners;
}

function _wcAqShowcaseSpawnPage(pageIdx) {
  var allIds = WC_AQ_VIP_SPEC_IDS || [];
  var total = allIds.length;
  if (total === 0) {
    _wcAqShowcaseState.fishes = [];
    return;
  }
  var pageSize = 6;
  var numPages = Math.max(1, Math.ceil(total / pageSize));
  var pIdx = ((pageIdx % numPages) + numPages) % numPages;
  _wcAqShowcaseState.pageIdx = pIdx;
  _wcAqShowcaseState.pageAge = 0;

  var start = pIdx * pageSize;
  var end = (pIdx === numPages - 1) ? total : Math.min(total, start + pageSize);
  var slice = allIds.slice(start, end);

  var tX = (typeof WC_AQ_TANK !== 'undefined') ? WC_AQ_TANK.x : 3;
  var tW = (typeof WC_AQ_TANK !== 'undefined') ? WC_AQ_TANK.w : 354;
  var wTop = (typeof WC_AQ_WATER_TOP !== 'undefined') ? WC_AQ_WATER_TOP : 24;
  var wBot = (typeof WC_AQ_SAND_Y !== 'undefined') ? WC_AQ_SAND_Y : 334;
  var waterH = Math.max(120, wBot - wTop);

  var list = [];
  var cols = 2;
  var rows = Math.max(1, Math.ceil(slice.length / cols));
  for (var i = 0; i < slice.length; i++) {
    var pid = slice[i];
    var sp = WC_AQ_VIP_SPECS[pid];
    if (!sp) continue;
    var r = Math.floor(i / cols);
    var c = i % cols;
    var laneX = tX + tW * (0.25 + c * 0.50) + (Math.random() - 0.5) * 16;
    var laneY = wTop + 42 + ((r + 0.5) / rows) * (waterH - 76) + (Math.random() - 0.5) * 6;
    var dir = (i % 2 === 0) ? 1 : -1;
    list.push({
      specId: pid,
      spec: sp,
      x: laneX,
      y: laneY,
      vx: dir * (0.38 + Math.random() * 0.24),
      vy: (Math.random() - 0.5) * 0.16,
      facing: dir,
      turnX: dir,
      pitch: 0,
      phase: Math.random() * Math.PI * 2,
      bobPhase: Math.random() * Math.PI * 2,
      targetY: laneY,
      aqJellyPulse: 0
    });
  }
  _wcAqShowcaseState.fishes = list;
}

function wcAqStepAndDrawVipShowcase(ctx, dt, now, alivePlayerCount, isLightTheme, isLowPower, noAnim) {
  var isLobby = (typeof wcPhase === 'string') ? (wcPhase === 'lobby') : true;
  var shouldShow = (wcAqVipShowcaseMode === 'on')
    || (wcAqVipShowcaseMode === 'auto' && isLobby && (!alivePlayerCount || alivePlayerCount === 0));

  if (!shouldShow) {
    if (_wcAqShowcaseState.active) {
      _wcAqShowcaseState.active = false;
      _wcAqShowcaseState.fishes = [];
    }
    return false;
  }

  var allIds = WC_AQ_VIP_SPEC_IDS || [];
  var numPages = Math.max(1, Math.ceil(allIds.length / 6));
  if (!_wcAqShowcaseState.active || _wcAqShowcaseState.fishes.length === 0) {
    _wcAqShowcaseState.active = true;
    _wcAqShowcaseSpawnPage(_wcAqShowcaseState.pageIdx || 0);
  }

  var safeDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
  _wcAqShowcaseState.pageAge += safeDt;
  if (_wcAqShowcaseState.pageAge >= _wcAqShowcaseState.pageDuration) {
    _wcAqShowcaseSpawnPage((_wcAqShowcaseState.pageIdx + 1) % numPages);
  }

  // Smooth 0.65s fade-in and fade-out at page boundaries
  var fadeIn = Math.min(1, _wcAqShowcaseState.pageAge / 0.65);
  var fadeOut = Math.min(1, Math.max(0, (_wcAqShowcaseState.pageDuration - _wcAqShowcaseState.pageAge) / 0.65));
  var pageAlpha = noAnim ? 1 : Math.min(fadeIn, fadeOut);

  var tX = (typeof WC_AQ_TANK !== 'undefined') ? WC_AQ_TANK.x : 3;
  var tW = (typeof WC_AQ_TANK !== 'undefined') ? WC_AQ_TANK.w : 354;
  var wTop = (typeof WC_AQ_WATER_TOP !== 'undefined') ? WC_AQ_WATER_TOP : 24;
  var wBot = (typeof WC_AQ_SAND_Y !== 'undefined') ? WC_AQ_SAND_Y : 334;
  var softL = tX + 56, softR = tX + tW - 56;
  var softT = wTop + 36, softB = wBot - 32;
  var dtScale = safeDt * 60;

  var fishes = _wcAqShowcaseState.fishes;
  var prevShowAv = (typeof wcAqShowAvatar !== 'undefined') ? wcAqShowAvatar : true;
  if (typeof wcAqShowAvatar !== 'undefined') wcAqShowAvatar = false;

  ctx.save();
  ctx.globalAlpha *= pageAlpha;

  for (var i = 0; i < fishes.length; i++) {
    var f = fishes[i];
    var sp = f.spec;
    if (!sp) continue;

    // Authentic species locomotion inside Showcase!
    if (wcAqIsJellyfishSpecId(f.specId)) {
      var jWave = Math.sin(now * 0.0028 + f.bobPhase);
      var jPulse = Math.max(0, jWave);
      f.aqJellyPulse = jPulse;
      var tVy = (f.y < softT + 18) ? 0.34 : ((f.y > softB - 18) ? -0.74 : (jPulse > 0.25 ? -0.68 * jPulse : 0.30));
      var tVx = f.facing * (0.14 + jPulse * 0.22);
      f.vx += (tVx - f.vx) * 0.06;
      f.vy += (tVy - f.vy) * 0.06;
    } else if (f.specId === 'vip_squid_3d') {
      var sqJet = Math.pow(Math.max(0, Math.sin(now * 0.0032 + f.bobPhase)), 3);
      var dyS = f.targetY - f.y;
      if (Math.abs(dyS) < 12) {
        f.targetY = softT + Math.random() * Math.max(20, softB - softT);
        dyS = f.targetY - f.y;
      }
      f.vx += (f.facing * (0.34 + sqJet * 0.95) - f.vx) * (sqJet > 0.25 ? 0.10 : 0.03);
      f.vy += (Math.max(-0.85, Math.min(0.85, dyS * 0.025)) * (0.45 + sqJet * 0.95) - f.vy) * 0.06;
    } else {
      var dy = f.targetY - f.y;
      if (Math.abs(dy) < 8 && Math.random() < 0.015) {
        f.targetY = softT + Math.random() * Math.max(20, softB - softT);
      }
      f.vx += (f.facing * 0.52 - f.vx) * 0.04;
      f.vy += (Math.max(-0.34, Math.min(0.34, dy * 0.014)) - f.vy) * 0.04;
    }

    f.x += f.vx * dtScale;
    f.y += f.vy * dtScale;
    if (f.x < softL) { f.x = softL; f.facing = 1; }
    else if (f.x > softR) { f.x = softR; f.facing = -1; }
    if (f.y < softT) { f.y = softT; f.vy = Math.abs(f.vy) * 0.5; }
    else if (f.y > softB) { f.y = softB; f.vy = -Math.abs(f.vy) * 0.5; }

    f.turnX += (f.facing - f.turnX) * Math.min(1, safeDt * 6.5);
    var maxP = (f.specId === 'vip_squid_3d') ? 0.85 : ((wcAqIsJellyfishSpecId(f.specId) || f.specId === 'vip_crystal_seahorse') ? 0.14 : 0.34);
    var rawP = Math.atan2(f.vy, Math.abs(f.vx) + 0.55) * 0.65;
    f.pitch += (Math.max(-maxP, Math.min(maxP, rawP)) - f.pitch) * Math.min(1, safeDt * 6.0);
    f.phase = (f.phase + safeDt * 5.2) % (Math.PI * 200);

    var drawScaleX = Math.abs(f.turnX) < 0.28 ? (f.turnX >= 0 ? 0.28 : -0.28) : f.turnX;
    var drawSign = drawScaleX >= 0 ? 1 : -1;
    var baseR = 14.5;

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.save();
    ctx.rotate(drawSign * f.pitch);
    ctx.scale(drawScaleX, 1);
    wcAqDrawVipBetta(ctx, f, sp, baseR, f.phase, drawSign, f.pitch, false, 0.25, true, 3, false, isLowPower, noAnim);
    ctx.restore();

    // Smart Satin Owner Nameplate Pill under each Showcase VIP fish (matches live match satin style!)
    var owners = wcAqGetVipOwnersForPreset(f.specId);
    var isClaimed = owners.length > 0;
    var pillTxt = isClaimed
      ? ('@' + String(owners[0]).slice(0, 10) + (owners.length > 1 ? (' +' + (owners.length - 1)) : ''))
      : (sp.shortLabel + ' · VIP');
    ctx.font = '800 9px Outfit, sans-serif';
    var tw = ctx.measureText(pillTxt).width;
    var crownPad = isClaimed ? 12 : 0;
    var pw = Math.max(52, tw + crownPad + 16);
    var ph = 13.5;
    var py = baseR * (sp.scale || 1.18) + (sp.nameplatePad ? sp.nameplatePad * 0.55 : 7);
    var px0 = -pw * 0.5;
    if (!isLowPower) {
      ctx.save();
      if (typeof wcAqRoundRectPath === 'function') wcAqRoundRectPath(ctx, px0, py + 1.2, pw, ph, ph * 0.5);
      else { ctx.beginPath(); ctx.rect(px0, py + 1.2, pw, ph); }
      ctx.fillStyle = isLightTheme ? 'rgba(66, 52, 40, 0.24)' : 'rgba(0, 0, 0, 0.36)';
      ctx.fill();
      ctx.restore();
    }
    if (typeof wcAqRoundRectPath === 'function') wcAqRoundRectPath(ctx, px0, py, pw, ph, ph * 0.5);
    else { ctx.beginPath(); ctx.rect(px0, py, pw, ph); }
    var spg = ctx.createLinearGradient(px0, py, px0, py + ph);
    if (isClaimed) {
      spg.addColorStop(0, isLightTheme ? '#16a34a' : '#22c55e');
      spg.addColorStop(1, isLightTheme ? '#14532d' : '#15803d');
    } else if (isLightTheme) {
      spg.addColorStop(0, '#5c4028'); spg.addColorStop(1, '#362314');
    } else {
      spg.addColorStop(0, 'rgba(30, 27, 46, 0.94)'); spg.addColorStop(1, 'rgba(13, 18, 32, 0.96)');
    }
    ctx.fillStyle = spg;
    ctx.fill();
    ctx.lineWidth = 1.15;
    ctx.strokeStyle = isClaimed ? '#fde047' : 'rgba(253, 224, 71, 0.65)';
    ctx.stroke();

    if (isClaimed) {
      var mcx = px0 + 7.5, mcy = py + ph * 0.54;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(mcx - 3.4, mcy + 2.1); ctx.lineTo(mcx - 3.8, mcy - 1.5);
      ctx.lineTo(mcx - 1.4, mcy + 0.2); ctx.lineTo(mcx, mcy - 2.4);
      ctx.lineTo(mcx + 1.4, mcy + 0.2); ctx.lineTo(mcx + 3.8, mcy - 1.5);
      ctx.lineTo(mcx + 3.4, mcy + 2.1); ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = isClaimed ? '#ffffff' : '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillTxt, isClaimed ? (px0 + crownPad + (pw - crownPad) * 0.5) : 0, py + ph * 0.54);
    ctx.restore();
  }

  // Subtle top-center Showcase Page Pill Banner inside the aquarium
  var bannerTxt = 'PAMERAN VIP 3D · ' + (_wcAqShowcaseState.pageIdx + 1) + '/' + numPages;
  ctx.font = '800 8.5px Outfit, sans-serif';
  var btw = ctx.measureText(bannerTxt).width;
  var bpw = btw + 18;
  var bph = 16;
  var bx = tX + (tW - bpw) * 0.5;
  var by = wTop + 6;
  if (typeof wcAqRoundRectPath === 'function') {
    wcAqRoundRectPath(ctx, bx, by, bpw, bph, 8);
  } else {
    ctx.beginPath(); ctx.rect(bx, by, bpw, bph);
  }
  ctx.fillStyle = isLightTheme ? 'rgba(239, 230, 214, 0.90)' : 'rgba(15, 23, 42, 0.82)';
  ctx.fill();
  ctx.lineWidth = 1.0;
  ctx.strokeStyle = isLightTheme ? 'rgba(180, 83, 9, 0.55)' : 'rgba(253, 224, 71, 0.52)';
  ctx.stroke();
  ctx.fillStyle = isLightTheme ? '#78350f' : '#fef08a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(bannerTxt, tX + tW * 0.5, by + bph * 0.53);

  ctx.restore();
  if (typeof wcAqShowAvatar !== 'undefined') wcAqShowAvatar = prevShowAv;
  return true;
}

window.wcAqGetVipBettaSpec = wcAqGetVipBettaSpec;
window.wcAqGetVipAttackStyle = wcAqGetVipAttackStyle;
window.wcAqHasActiveVipMember = wcAqHasActiveVipMember;
window.wcAqSetVipTempBypass = wcAqSetVipTempBypass;
window.wcAqIsVipTempBypassed = wcAqIsVipTempBypassed;
window.wcAqSetVipMember = wcAqSetVipMember;
window.wcAqGetVipOwnedPresets = wcAqGetVipOwnedPresets;
window.wcAqEquipVipOwnedPreset = wcAqEquipVipOwnedPreset;
window.wcAqRemoveVipOwnedPreset = wcAqRemoveVipOwnedPreset;
window.wcAqTryHandleVipSelfSwitchCommand = wcAqTryHandleVipSelfSwitchCommand;
window.wcVipEquipOwnedPreset = wcVipEquipOwnedPreset;
window.wcVipRemoveOwnedPreset = wcVipRemoveOwnedPreset;
window.wcAqDeleteVipMember = wcAqDeleteVipMember;
window.wcAqRenewVipMember = wcAqRenewVipMember;
window.wcAqHandleVipHostCommand = wcAqHandleVipHostCommand;
window.wcAqDrawVipBetta = wcAqDrawVipBetta;
window.wcAqGetVipOwnersForPreset = wcAqGetVipOwnersForPreset;
window.wcAqStepAndDrawVipShowcase = wcAqStepAndDrawVipShowcase;
window.wcAqUpdateVipCountBadge = wcAqUpdateVipCountBadge;
window.openWordClashVipModal = openWordClashVipModal;
window.closeWordClashVipModal = closeWordClashVipModal;
window.wcVipSyncFormUI = wcVipSyncFormUI;
window.wcVipSaveFromModal = wcVipSaveFromModal;
window.wcVipEditMember = wcVipEditMember;
window.wcVipRemoveMember = wcVipRemoveMember;
window.wcVipRenewMember = wcVipRenewMember;
