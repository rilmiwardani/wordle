// ============================================================
// WORD CLASH SURVIVAL — OPTIONAL BETTA AQUARIUM THEME (OPSI 1 SEKAT KACA)
// ============================================================
var WC_AQ_TANK = { x: 3, y: 4, w: 354, h: 352, r: 14 };
var WC_AQ_WATER_TOP = WC_AQ_TANK.y + 22;
var WC_AQ_SAND_Y = WC_AQ_TANK.y + WC_AQ_TANK.h - 20;
var WC_AQ_DIVIDER_Y = WC_AQ_WATER_TOP + (WC_AQ_SAND_Y - WC_AQ_WATER_TOP) * 0.42;
var WC_AQ_AIRSTONE_X = WC_AQ_TANK.x + 26;
var WC_AQ_AIRSTONE_Y = WC_AQ_SAND_Y + 3;

var wcAqAvatarStyle = (function() {
  try {
    var st = localStorage.getItem('wc_aq_avatar_style');
    if (st === 'bubble' || st === 'body' || st === 'off') return st;
    if (localStorage.getItem('wc_aq_show_avatar') === 'false') return 'off';
  } catch (e) {}
  return 'bubble';
})();
var wcAqShowAvatar = (wcAqAvatarStyle !== 'off');

var WC_AQ_BETTA_PALETTES = [
  { name: 'Koi Galaxy',     tailType: 'plakat',     dumbo: false, bodyDark: '#991b1b', bodyMid: '#ea580c', bodyHi: '#f8fafc', finBase: '#dc2626', finMid: '#f97316', finTip: '#fef2f2', spot: '#38bdf8', spot2: '#0f172a', ray: 'rgba(125,211,252,0.50)', ring: '#f97316', border: '#38bdf8', champRay: 'rgba(249, 115, 22, 0.18)' },
  { name: 'Blue Rim',       tailType: 'halfmoon',   dumbo: false, bodyDark: '#cbd5e1', bodyMid: '#f8fafc', bodyHi: '#ffffff', finBase: '#ffffff', finMid: '#e0f2fe', finTip: '#1d4ed8', finRim: true, spot: null, ray: 'rgba(29,78,216,0.36)', ring: '#2563eb', border: '#60a5fa', champRay: 'rgba(56, 189, 248, 0.18)' },
  { name: 'Mustard Gas',    tailType: 'crowntail',  dumbo: false, bodyDark: '#0f172a', bodyMid: '#1e3a8a', bodyHi: '#3b82f6', finBase: '#1d4ed8', finMid: '#eab308', finTip: '#fef08a', spot: null, ray: 'rgba(254,240,138,0.48)', ring: '#eab308', border: '#60a5fa', champRay: 'rgba(234, 179, 8, 0.18)' },
  { name: 'Nemo Copper',    tailType: 'plakat',     dumbo: false, bodyDark: '#451a03', bodyMid: '#b45309', bodyHi: '#fb923c', finBase: '#9a3412', finMid: '#ea580c', finTip: '#fbbf24', spot: '#d6d3d1', spot2: '#1c1917', ray: 'rgba(253,224,71,0.44)', ring: '#ea580c', border: '#fbbf24', champRay: 'rgba(234, 88, 12, 0.18)' },
  { name: 'Green Metallic', tailType: 'doubletail', dumbo: false, bodyDark: '#042f2e', bodyMid: '#0f766e', bodyHi: '#2dd4bf', finBase: '#065f46', finMid: '#10b981', finTip: '#a7f3d0', spot: '#5eead4', ray: 'rgba(167,243,208,0.44)', ring: '#10b981', border: '#5eead4', champRay: 'rgba(16, 185, 129, 0.18)' },
  { name: 'Black Samurai',  tailType: 'plakat',     dumbo: false, bodyDark: '#020617', bodyMid: '#1e293b', bodyHi: '#f1f5f9', finBase: '#020617', finMid: '#0f172a', finTip: '#334155', armor: true, spot: '#e2e8f0', ray: 'rgba(226,232,240,0.42)', ring: '#94a3b8', border: '#f8fafc', champRay: 'rgba(203, 213, 225, 0.18)' },
  { name: 'Super Gold',     tailType: 'halfmoon',   dumbo: true,  bodyDark: '#78350f', bodyMid: '#d97706', bodyHi: '#fef08a', finBase: '#b45309', finMid: '#f59e0b', finTip: '#fef9c3', spot: '#fef08a', ray: 'rgba(255,251,235,0.50)', ring: '#f59e0b', border: '#fde047', champRay: 'rgba(245, 158, 11, 0.18)' },
  { name: 'Super Red',      tailType: 'veiltail',   dumbo: false, bodyDark: '#7f1d1d', bodyMid: '#dc2626', bodyHi: '#f87171', finBase: '#991b1b', finMid: '#dc2626', finTip: '#f87171', spot: null, ray: 'rgba(254,202,202,0.42)', ring: '#dc2626', border: '#f87171', champRay: 'rgba(220, 38, 38, 0.18)' }
];

var WC_AQ_TIER_META = {
  0: {
    title: 'CUPANG', eyebrow: 'PETARUNG AKUARIUM', variant: 'standard',
    ray: 'rgba(56, 189, 248, 0.18)', ring: '#2563eb', border: '#60a5fa', scale: 1.00,
    pal: { tailType: 'halfmoon', dumbo: false, bodyDark: '#cbd5e1', bodyMid: '#f8fafc', bodyHi: '#ffffff', finBase: '#ffffff', finMid: '#e0f2fe', finTip: '#1d4ed8', finRim: true, spot: null, ray: 'rgba(29,78,216,0.36)' }
  },
  1: {
    title: 'VELVET HALFMOON 3D', eyebrow: 'PEMENANG TERAKHIR', variant: 'velvet',
    ray: 'rgba(244, 63, 94, 0.22)', ring: '#f43f5e', border: '#fde047', scale: 1.06,
    pal: { tailType: 'halfmoon', dumbo: false, bodyDark: '#4c0519', bodyMid: '#be123c', bodyHi: '#fb7185', finBase: '#881337', finMid: '#e11d48', finTip: '#fef08a', spot: '#f59e0b', ray: 'rgba(255, 228, 175, 0.62)' }
  },
  2: {
    title: 'KOI GALAXY 3D', eyebrow: 'BINTANG AKUARIUM', variant: 'koi',
    ray: 'rgba(56, 189, 248, 0.22)', ring: '#38bdf8', border: '#fb923c', scale: 1.12,
    pal: { tailType: 'halfmoon', dumbo: false, bodyDark: '#94a3b8', bodyMid: '#f8fafc', bodyHi: '#ffffff', finBase: '#f8fafc', finMid: '#ea580c', finTip: '#fef08a', spot: '#38bdf8', spot2: '#0f172a', ray: 'rgba(186, 230, 253, 0.62)' }
  },
  3: {
    title: 'IMPERIAL DRAGON 3D', eyebrow: 'SULTAN AKUARIUM', variant: 'dragon',
    ray: 'rgba(245, 158, 11, 0.24)', ring: '#f59e0b', border: '#fde047', scale: 1.18,
    pal: { tailType: 'halfmoon', dumbo: false, bodyDark: '#451a03', bodyMid: '#d97706', bodyHi: '#fef08a', finBase: '#78350f', finMid: '#dc2626', finTip: '#fef08a', armor: true, spot: '#fde047', ray: 'rgba(254, 240, 138, 0.65)' }
  },
  4: {
    title: 'PHOENIX SERIT 3D', eyebrow: 'APEX PETARUNG', variant: 'phoenix',
    ray: 'rgba(59, 130, 246, 0.25)', ring: '#38bdf8', border: '#fde047', scale: 1.25,
    pal: { tailType: 'crowntail', dumbo: false, bodyDark: '#0f172a', bodyMid: '#1d4ed8', bodyHi: '#7dd3fc', finBase: '#1e3a8a', finMid: '#06b6d4', finTip: '#fde047', spot: '#38bdf8', ray: 'rgba(186, 230, 253, 0.68)' }
  },
  5: {
    title: 'GLASS BUTTERFLY 3D', eyebrow: 'EMPEROR MYTHIC', variant: 'butterfly',
    ray: 'rgba(45, 212, 191, 0.28)', ring: '#2dd4bf', border: '#fde047', scale: 1.33,
    pal: { tailType: 'halfmoon', dumbo: true, bodyDark: '#042f2e', bodyMid: '#0f766e', bodyHi: '#5eead4', finBase: '#0f766e', finMid: '#14b8a6', finTip: '#fef08a', armor: true, spot: '#fef08a', ray: 'rgba(254, 240, 138, 0.70)' }
  }
};

var WC_AQ_CUSTOM_STORE_KEY = 'wordclash_aq_custom_betta_v1';
var WC_AQ_CUSTOM_MAX_USERS = 600;
var wcAqCustomStore = {};
var wcAqCustomPalCache = {};
var wcAqCustomCmdCooldown = {};
try {
  var _rawAqCustom = localStorage.getItem(WC_AQ_CUSTOM_STORE_KEY);
  if (_rawAqCustom) {
    var _parsedAqCustom = JSON.parse(_rawAqCustom);
    if (_parsedAqCustom && typeof _parsedAqCustom === 'object') wcAqCustomStore = _parsedAqCustom;
  }
} catch (e) {}

var WC_AQ_COLOR_MAP = {
  // Merah, Berry & Pink (Calibrated CSS/X11 + Fashion/ID HEX)
  merah: { hex: '#dc2626', label: 'Merah' }, red: { hex: '#dc2626', label: 'Merah' },
  crimson: { hex: '#dc143c', label: 'Crimson' }, carmine: { hex: '#960018', label: 'Carmine' },
  scarlet: { hex: '#ff2400', label: 'Scarlet' }, vermilion: { hex: '#e34234', label: 'Vermilion' }, vermillion: { hex: '#e34234', label: 'Vermilion' },
  ruby: { hex: '#e0115f', label: 'Ruby' }, garnet: { hex: '#733635', label: 'Garnet' },
  merahcabe: { hex: '#ef4444', label: 'Merah Cabe' }, merahmenyala: { hex: '#ef4444', label: 'Merah' },
  cherry: { hex: '#d2042d', label: 'Cherry' }, ceri: { hex: '#d2042d', label: 'Cherry' },
  strawberry: { hex: '#e11d48', label: 'Stroberi' }, stroberi: { hex: '#e11d48', label: 'Stroberi' },
  merahdelima: { hex: '#be123c', label: 'Merah Delima' }, delima: { hex: '#be123c', label: 'Merah Delima' },
  merahsemangka: { hex: '#fc6c85', label: 'Merah Semangka' }, semangka: { hex: '#fc6c85', label: 'Semangka' }, watermelon: { hex: '#fc6c85', label: 'Semangka' },
  marun: { hex: '#800000', label: 'Marun' }, maroon: { hex: '#800000', label: 'Marun' }, merahtua: { hex: '#800000', label: 'Marun' }, merahmarun: { hex: '#800000', label: 'Marun' }, darkred: { hex: '#8b0000', label: 'Merah Tua' }, deepred: { hex: '#8b0000', label: 'Merah Tua' },
  merahhati: { hex: '#7f1d1d', label: 'Merah Hati' }, merahati: { hex: '#7f1d1d', label: 'Merah Hati' }, ati: { hex: '#7f1d1d', label: 'Merah Hati' },
  merahdarah: { hex: '#8a0303', label: 'Merah Darah' }, darah: { hex: '#8a0303', label: 'Merah Darah' }, blood: { hex: '#8a0303', label: 'Merah Darah' },
  oxblood: { hex: '#4a0404', label: 'Oxblood' }, burgundy: { hex: '#800020', label: 'Burgundy' }, bordeaux: { hex: '#5c0120', label: 'Bordeaux' },
  wine: { hex: '#722f37', label: 'Wine' }, claret: { hex: '#7f1734', label: 'Claret' }, sangria: { hex: '#92000a', label: 'Sangria' },
  berry: { hex: '#990f4b', label: 'Berry' }, beri: { hex: '#990f4b', label: 'Berry' }, raspberry: { hex: '#e30b5c', label: 'Raspberry' }, rasberi: { hex: '#e30b5c', label: 'Raspberry' }, mulberry: { hex: '#c54b8c', label: 'Mulberry' }, cerise: { hex: '#de3163', label: 'Cerise' }, brick: { hex: '#cb4154', label: 'Brick Red' },
  pink: { hex: '#ec4899', label: 'Pink' }, merahmuda: { hex: '#ec4899', label: 'Pink' }, merahjambu: { hex: '#f472b6', label: 'Merah Jambu' }, jambu: { hex: '#f472b6', label: 'Merah Jambu' },
  rose: { hex: '#f43f5e', label: 'Rose' }, rosegold: { hex: '#b76e79', label: 'Rose Gold' }, oldrose: { hex: '#c08081', label: 'Old Rose' }, dustyrose: { hex: '#dcae96', label: 'Dusty Rose' }, antiquepink: { hex: '#d8919a', label: 'Antique Pink' },
  magenta: { hex: '#ff00ff', label: 'Magenta' }, fuchsia: { hex: '#ff00ff', label: 'Fuchsia' }, fusia: { hex: '#ff00ff', label: 'Fuchsia' },
  pinkmuda: { hex: '#ffb6c1', label: 'Pink Muda' }, lightpink: { hex: '#ffb6c1', label: 'Pink Muda' }, babypink: { hex: '#f4c2c2', label: 'Baby Pink' }, softpink: { hex: '#f9a8d4', label: 'Soft Pink' }, pastelpink: { hex: '#ffd1dc', label: 'Pastel Pink' },
  sakura: { hex: '#ffb7c5', label: 'Sakura' }, blush: { hex: '#de5d83', label: 'Blush' }, peony: { hex: '#f19cbb', label: 'Peony' }, flamingo: { hex: '#fc8eac', label: 'Flamingo' }, carnation: { hex: '#ffa6c9', label: 'Carnation' }, bubblegum: { hex: '#ffc1cc', label: 'Bubblegum' }, permenkaret: { hex: '#ffc1cc', label: 'Permen Karet' },
  dustypink: { hex: '#d8a4ab', label: 'Dusty Pink' }, pinkdusty: { hex: '#d8a4ab', label: 'Dusty Pink' }, dusty: { hex: '#d8a4ab', label: 'Dusty Pink' }, pinksalem: { hex: '#f49f8a', label: 'Pink Salem' },
  pinktua: { hex: '#db2777', label: 'Pink Tua' }, hotpink: { hex: '#ff69b4', label: 'Hot Pink' }, shockingpink: { hex: '#fc0fc0', label: 'Shocking Pink' },
  fanta: { hex: '#e11d74', label: 'Pink Fanta' }, pinkfanta: { hex: '#e11d74', label: 'Pink Fanta' }, merahfanta: { hex: '#e11d74', label: 'Merah Fanta' },
  pinkbarbie: { hex: '#e0218a', label: 'Pink Barbie' }, barbie: { hex: '#e0218a', label: 'Pink Barbie' }, pinkneon: { hex: '#ff1493', label: 'Pink Neon' },

  // Oranye, Coral, Peach, Kuning & Emas
  oranye: { hex: '#f97316', label: 'Oranye' }, orange: { hex: '#f97316', label: 'Oranye' }, oren: { hex: '#f97316', label: 'Oranye' }, jingga: { hex: '#ff7518', label: 'Jingga' },
  tangerine: { hex: '#f28500', label: 'Tangerine' }, wortel: { hex: '#ed9121', label: 'Wortel' }, oranyewortel: { hex: '#ed9121', label: 'Oranye Wortel' },
  orentua: { hex: '#cc5500', label: 'Oranye Tua' }, burntorange: { hex: '#cc5500', label: 'Burnt Orange' },
  terakota: { hex: '#e2725b', label: 'Terakota' }, terracotta: { hex: '#e2725b', label: 'Terakota' }, terracota: { hex: '#e2725b', label: 'Terakota' },
  bata: { hex: '#b24c38', label: 'Merah Bata' }, merahbata: { hex: '#b24c38', label: 'Merah Bata' }, oranyebata: { hex: '#c45824', label: 'Oranye Bata' }, orenbata: { hex: '#c45824', label: 'Oranye Bata' },
  peach: { hex: '#ffb38a', label: 'Peach' }, persik: { hex: '#ffb38a', label: 'Peach' },
  salem: { hex: '#fa8072', label: 'Salem' }, salmon: { hex: '#fa8072', label: 'Salmon' },
  coral: { hex: '#ff7f50', label: 'Coral' }, koral: { hex: '#ff7f50', label: 'Coral' },
  apricot: { hex: '#fbceb1', label: 'Aprikot' }, aprikot: { hex: '#fbceb1', label: 'Aprikot' },
  mango: { hex: '#ff8243', label: 'Mangga' }, mangga: { hex: '#ff8243', label: 'Mangga' }, papaya: { hex: '#ffefd5', label: 'Pepaya' }, pepaya: { hex: '#ffefd5', label: 'Pepaya' }, cantaloupe: { hex: '#ffa62f', label: 'Blewah' }, blewah: { hex: '#ffa62f', label: 'Blewah' },
  kuning: { hex: '#eab308', label: 'Kuning' }, yellow: { hex: '#eab308', label: 'Kuning' },
  lemon: { hex: '#fff44f', label: 'Lemon' }, kuninglemon: { hex: '#fff44f', label: 'Kuning Lemon' },
  kenari: { hex: '#ffef00', label: 'Kuning Kenari' }, kuningkenari: { hex: '#ffef00', label: 'Kuning Kenari' }, canary: { hex: '#ffef00', label: 'Canary' },
  kuninggolkar: { hex: '#facc15', label: 'Kuning Golkar' }, sunflower: { hex: '#ffda03', label: 'Sunflower' }, bungamatahari: { hex: '#ffda03', label: 'Bunga Matahari' }, daffodil: { hex: '#ffff31', label: 'Daffodil' },
  jagung: { hex: '#fbec5d', label: 'Kuning Jagung' }, kuningjagung: { hex: '#fbec5d', label: 'Kuning Jagung' }, cornsilk: { hex: '#fff8dc', label: 'Cornsilk' },
  kuningmuda: { hex: '#fef08a', label: 'Kuning Muda' }, lightyellow: { hex: '#ffffe0', label: 'Kuning Muda' }, kuningpastel: { hex: '#fdfd96', label: 'Kuning Pastel' },
  butter: { hex: '#f3e5ab', label: 'Butter' }, mentega: { hex: '#f3e5ab', label: 'Mentega' }, kuninglangsat: { hex: '#f3d9a4', label: 'Kuning Langsat' }, langsat: { hex: '#f3d9a4', label: 'Kuning Langsat' },
  kuninggading: { hex: '#f6ebd1', label: 'Kuning Gading' }, kuningstabilo: { hex: '#d9f99d', label: 'Kuning Stabilo' },
  kuningtua: { hex: '#ca8a04', label: 'Kuning Tua' }, kunyit: { hex: '#e1ad01', label: 'Kunyit' }, kuningkunyit: { hex: '#e1ad01', label: 'Kuning Kunyit' }, kuningmustard: { hex: '#e1ad01', label: 'Kuning Mustard' },
  marigold: { hex: '#eaa221', label: 'Marigold' }, saffron: { hex: '#f4c430', label: 'Saffron' }, safron: { hex: '#f4c430', label: 'Saffron' }, citrine: { hex: '#e4d00a', label: 'Citrine' },
  amber: { hex: '#ffbf00', label: 'Amber' }, madu: { hex: '#eb9605', label: 'Madu' }, honey: { hex: '#eb9605', label: 'Madu' },
  oker: { hex: '#cc7722', label: 'Oker' }, ochre: { hex: '#cc7722', label: 'Ochre' }, ginger: { hex: '#b06500', label: 'Jahe' }, jahe: { hex: '#b06500', label: 'Jahe' },
  emas: { hex: '#d4af37', label: 'Emas', isGold: true }, gold: { hex: '#d4af37', label: 'Emas', isGold: true }, golden: { hex: '#d4af37', label: 'Emas', isGold: true }, kuningemas: { hex: '#d4af37', label: 'Emas', isGold: true },
  brass: { hex: '#b5a642', label: 'Kuningan', isGold: true }, kuningan: { hex: '#b5a642', label: 'Kuningan', isGold: true }, champagnegold: { hex: '#e6cf9b', label: 'Champagne Gold', isGold: true },

  // Hijau, Sage, Olive, Celadon & Tosca
  hijau: { hex: '#16a34a', label: 'Hijau' }, ijo: { hex: '#16a34a', label: 'Hijau' }, green: { hex: '#16a34a', label: 'Hijau' },
  emerald: { hex: '#009b77', label: 'Emerald' }, zamrud: { hex: '#009b77', label: 'Zamrud' }, hijazamrud: { hex: '#009b77', label: 'Hijau Zamrud' }, hijauzamrud: { hex: '#009b77', label: 'Hijau Zamrud' }, hijaujade: { hex: '#00a86b', label: 'Hijau Jade' },
  daun: { hex: '#2d8a4e', label: 'Hijau Daun' }, hijaudaun: { hex: '#2d8a4e', label: 'Hijau Daun' }, ijodaun: { hex: '#2d8a4e', label: 'Hijau Daun' },
  pandan: { hex: '#15803d', label: 'Hijau Pandan' }, hijaupandan: { hex: '#15803d', label: 'Hijau Pandan' },
  hijaugojek: { hex: '#00aa13', label: 'Hijau Gojek' }, ijogojek: { hex: '#00aa13', label: 'Hijau Gojek' },
  kelly: { hex: '#4cbb17', label: 'Kelly Green' }, kellygreen: { hex: '#4cbb17', label: 'Kelly Green' }, shamrock: { hex: '#009e60', label: 'Shamrock' }, malachite: { hex: '#0bda51', label: 'Malachite' },
  hijautua: { hex: '#166534', label: 'Hijau Tua' }, ijotua: { hex: '#166534', label: 'Hijau Tua' }, darkgreen: { hex: '#006400', label: 'Hijau Tua' },
  forest: { hex: '#228b22', label: 'Forest' }, hutan: { hex: '#228b22', label: 'Hutan' }, hunter: { hex: '#355e3b', label: 'Hunter Green' }, huntergreen: { hex: '#355e3b', label: 'Hunter Green' },
  pinus: { hex: '#01796f', label: 'Pinus' }, pine: { hex: '#01796f', label: 'Pinus' }, viridian: { hex: '#40826d', label: 'Viridian' }, seagreen: { hex: '#2e8b57', label: 'Sea Green' },
  lumut: { hex: '#4a5d23', label: 'Lumut' }, hijaulumut: { hex: '#4a5d23', label: 'Lumut' }, ijolumu: { hex: '#4a5d23', label: 'Lumut' }, ijolumut: { hex: '#4a5d23', label: 'Lumut' }, moss: { hex: '#8a9a5b', label: 'Moss' },
  army: { hex: '#4b5320', label: 'Army' }, hijauarmy: { hex: '#4b5320', label: 'Army' }, ijoarmy: { hex: '#4b5320', label: 'Army' }, hijautni: { hex: '#4b5320', label: 'Hijau TNI' }, ijotni: { hex: '#4b5320', label: 'Hijau TNI' },
  botol: { hex: '#006a4e', label: 'Hijau Botol' }, hijaubotol: { hex: '#006a4e', label: 'Hijau Botol' }, ijobotol: { hex: '#006a4e', label: 'Hijau Botol' },
  sage: { hex: '#9caf88', label: 'Sage' }, hijausage: { hex: '#9caf88', label: 'Sage' }, dustygreen: { hex: '#8f9e8b', label: 'Dusty Green' }, artichoke: { hex: '#8f9779', label: 'Artichoke' },
  celadon: { hex: '#ace1af', label: 'Celadon' }, seafoam: { hex: '#9fe2bf', label: 'Seafoam' }, eucalyptus: { hex: '#44d7a8', label: 'Eucalyptus' }, fern: { hex: '#4f7942', label: 'Fern' }, pakis: { hex: '#4f7942', label: 'Pakis' },
  hijaupastel: { hex: '#98fb98', label: 'Hijau Pastel' }, lightgreen: { hex: '#90ee90', label: 'Hijau Muda' }, melon: { hex: '#98ff98', label: 'Melon' }, hijaumelon: { hex: '#98ff98', label: 'Hijau Melon' },
  matcha: { hex: '#74a12e', label: 'Matcha' }, macha: { hex: '#74a12e', label: 'Matcha' }, hijaumatcha: { hex: '#74a12e', label: 'Matcha' },
  tehhijau: { hex: '#8ba870', label: 'Teh Hijau' }, greentea: { hex: '#8ba870', label: 'Teh Hijau' },
  olive: { hex: '#808000', label: 'Olive' }, zaitun: { hex: '#808000', label: 'Zaitun' }, alpukat: { hex: '#568203', label: 'Alpukat' }, hijaualpukat: { hex: '#568203', label: 'Hijau Alpukat' }, ijoalpukat: { hex: '#568203', label: 'Hijau Alpukat' }, avocado: { hex: '#568203', label: 'Alpukat' },
  lime: { hex: '#84cc16', label: 'Lime' }, hijaumuda: { hex: '#84cc16', label: 'Hijau Muda' }, ijomuda: { hex: '#84cc16', label: 'Hijau Muda' }, chartreuse: { hex: '#dfff00', label: 'Chartreuse' },
  pupus: { hex: '#9acd32', label: 'Hijau Pupus' }, hijaupupus: { hex: '#9acd32', label: 'Hijau Pupus' }, ijopupus: { hex: '#9acd32', label: 'Hijau Pupus' }, pucuk: { hex: '#9acd32', label: 'Hijau Pucuk' }, hijaupucuk: { hex: '#9acd32', label: 'Hijau Pucuk' },
  stabilo: { hex: '#ccff00', label: 'Stabilo' }, hijaustabilo: { hex: '#ccff00', label: 'Hijau Stabilo' }, ijostabilo: { hex: '#ccff00', label: 'Hijau Stabilo' },
  neon: { hex: '#39ff14', label: 'Neon' }, hijauneon: { hex: '#39ff14', label: 'Hijau Neon' }, ijoneon: { hex: '#39ff14', label: 'Hijau Neon' }, neongreen: { hex: '#39ff14', label: 'Hijau Neon' },
  pistachio: { hex: '#93c572', label: 'Pistachio' },
  tosca: { hex: '#0d9488', label: 'Tosca' }, toska: { hex: '#0d9488', label: 'Tosca' }, hijautosca: { hex: '#0d9488', label: 'Tosca' }, hijautoska: { hex: '#0d9488', label: 'Tosca' },
  birutosca: { hex: '#0891b2', label: 'Biru Tosca' }, birutoska: { hex: '#0891b2', label: 'Biru Tosca' }, teal: { hex: '#008080', label: 'Teal' }, tealblue: { hex: '#367588', label: 'Teal Blue' }, peacock: { hex: '#005f69', label: 'Peacock' }, merak: { hex: '#005f69', label: 'Merak' },
  mint: { hex: '#3eb489', label: 'Mint' }, hijaumint: { hex: '#3eb489', label: 'Hijau Mint' }, ijomint: { hex: '#3eb489', label: 'Hijau Mint' },
  turquoise: { hex: '#40e0d0', label: 'Turquoise' }, turkis: { hex: '#40e0d0', label: 'Turkis' }, biruturkis: { hex: '#40e0d0', label: 'Biru Turkis' },
  tiffany: { hex: '#0abab5', label: 'Tiffany Blue' }, tiffanyblue: { hex: '#0abab5', label: 'Tiffany Blue' }, aquamarine: { hex: '#7fffd4', label: 'Aquamarine' },
  telorasin: { hex: '#7ec8c0', label: 'Telor Asin' }, telurasin: { hex: '#7ec8c0', label: 'Telur Asin' }, telurbebek: { hex: '#7ac5cd', label: 'Telur Bebek' }, birutelurbebek: { hex: '#7ac5cd', label: 'Biru Telur Bebek' }, hijautelurbebek: { hex: '#6bb6b0', label: 'Hijau Telur Bebek' },
  wardah: { hex: '#64a39d', label: 'Wardah' }, hijauwardah: { hex: '#5f9e8f', label: 'Hijau Wardah' }, biruwardah: { hex: '#64a3b5', label: 'Biru Wardah' },

  // Biru, Indigo & Ungu
  cyan: { hex: '#00bcd4', label: 'Cyan' }, sian: { hex: '#00bcd4', label: 'Cyan' }, aqua: { hex: '#00ffff', label: 'Aqua' },
  birumuda: { hex: '#87cefa', label: 'Biru Muda' }, lightblue: { hex: '#add8e6', label: 'Biru Muda' },
  birulangit: { hex: '#87ceeb', label: 'Biru Langit' }, langit: { hex: '#87ceeb', label: 'Biru Langit' }, sky: { hex: '#87ceeb', label: 'Biru Langit' }, skyblue: { hex: '#87ceeb', label: 'Sky Blue' },
  babyblue: { hex: '#89cff0', label: 'Baby Blue' }, birupastel: { hex: '#aec6cf', label: 'Biru Pastel' }, powderblue: { hex: '#b0e0e6', label: 'Powder Blue' },
  ice: { hex: '#a5f2f3', label: 'Ice Blue' }, birues: { hex: '#a5f2f3', label: 'Ice Blue' }, iceblue: { hex: '#a5f2f3', label: 'Ice Blue' },
  cerulean: { hex: '#007ba7', label: 'Cerulean' }, birulaut: { hex: '#006994', label: 'Biru Laut' }, laut: { hex: '#006994', label: 'Biru Laut' }, ocean: { hex: '#006994', label: 'Ocean' }, samudra: { hex: '#006994', label: 'Samudra' },
  azure: { hex: '#007fff', label: 'Azure' }, cornflower: { hex: '#6495ed', label: 'Cornflower' },
  denim: { hex: '#1560bd', label: 'Denim' }, birudenim: { hex: '#1560bd', label: 'Biru Denim' },
  steelblue: { hex: '#4682b4', label: 'Steel Blue' }, birubaja: { hex: '#4682b4', label: 'Biru Baja' }, dustyblue: { hex: '#7393b3', label: 'Dusty Blue' }, birudusty: { hex: '#7393b3', label: 'Dusty Blue' },
  elektrik: { hex: '#0ea5e9', label: 'Biru Elektrik' }, biruelektrik: { hex: '#0ea5e9', label: 'Biru Elektrik' }, electricblue: { hex: '#0ea5e9', label: 'Biru Elektrik' },
  biru: { hex: '#2563eb', label: 'Biru' }, blue: { hex: '#2563eb', label: 'Biru' },
  cobalt: { hex: '#0047ab', label: 'Cobalt' }, kobalt: { hex: '#0047ab', label: 'Cobalt' },
  royal: { hex: '#4169e1', label: 'Royal Blue' }, royalblue: { hex: '#4169e1', label: 'Royal Blue' },
  sapphire: { hex: '#0f52ba', label: 'Sapphire' }, safir: { hex: '#0f52ba', label: 'Sapphire' }, ultramarine: { hex: '#120a8f', label: 'Ultramarine' },
  benhur: { hex: '#0038a8', label: 'Biru Benhur' }, birubenhur: { hex: '#0038a8', label: 'Biru Benhur' },
  bca: { hex: '#00529b', label: 'Biru BCA' }, birubca: { hex: '#00529b', label: 'Biru BCA' },
  birupocari: { hex: '#0072ce', label: 'Biru Pocari' }, birupersib: { hex: '#1d4ed8', label: 'Biru Persib' },
  navy: { hex: '#000080', label: 'Navy' }, birunavy: { hex: '#000080', label: 'Navy' }, dongker: { hex: '#1b2a4a', label: 'Dongker' }, birudongker: { hex: '#1b2a4a', label: 'Dongker' },
  birutua: { hex: '#00008b', label: 'Biru Tua' }, darkblue: { hex: '#00008b', label: 'Biru Tua' }, deepblue: { hex: '#00008b', label: 'Biru Tua' },
  midnight: { hex: '#191970', label: 'Midnight Blue' }, prussian: { hex: '#003153', label: 'Prussian Blue' }, prussianblue: { hex: '#003153', label: 'Prussian Blue' },
  periwinkle: { hex: '#ccccff', label: 'Periwinkle' }, slateblue: { hex: '#6a5acd', label: 'Slate Blue' }, iris: { hex: '#5a4fcf', label: 'Iris' },
  indigo: { hex: '#4b0082', label: 'Indigo' }, nila: { hex: '#4b0082', label: 'Nila' },
  ungu: { hex: '#800080', label: 'Ungu' }, purple: { hex: '#800080', label: 'Ungu' }, violet: { hex: '#7f00ff', label: 'Violet' },
  lavender: { hex: '#b57edc', label: 'Lavender' }, ungulavender: { hex: '#b57edc', label: 'Lavender' }, lavenderpastel: { hex: '#e6e6fa', label: 'Lavender Pastel' },
  lilac: { hex: '#c8a2c8', label: 'Lilac' }, ungulilac: { hex: '#c8a2c8', label: 'Lilac' }, lila: { hex: '#c8a2c8', label: 'Lilac' },
  wisteria: { hex: '#c9a0dc', label: 'Wisteria' }, thistle: { hex: '#d8bfd8', label: 'Thistle' }, heliotrope: { hex: '#df73ff', label: 'Heliotrope' },
  ungumuda: { hex: '#c084fc', label: 'Ungu Muda' }, lightpurple: { hex: '#c084fc', label: 'Ungu Muda' }, ungupastel: { hex: '#d6b4fc', label: 'Ungu Pastel' },
  taro: { hex: '#b892c8', label: 'Taro' }, ungutaro: { hex: '#b892c8', label: 'Taro' }, talas: { hex: '#b892c8', label: 'Taro' },
  orchid: { hex: '#da70d6', label: 'Orchid' }, anggrek: { hex: '#da70d6', label: 'Anggrek' },
  mauve: { hex: '#b784a7', label: 'Mauve' }, mauvemuda: { hex: '#e0b0ff', label: 'Mauve Muda' }, mauvetua: { hex: '#7a546d', label: 'Mauve Tua' },
  dustypurple: { hex: '#967bb6', label: 'Dusty Purple' }, ungudusty: { hex: '#967bb6', label: 'Dusty Purple' },
  royalpurple: { hex: '#7851a9', label: 'Royal Purple' }, ultraviolet: { hex: '#645394', label: 'Ultraviolet' },
  ungutua: { hex: '#4b0082', label: 'Ungu Tua' }, darkpurple: { hex: '#301934', label: 'Ungu Tua' }, deeppurple: { hex: '#301934', label: 'Ungu Tua' },
  terong: { hex: '#614051', label: 'Ungu Terong' }, unguterong: { hex: '#614051', label: 'Ungu Terong' }, aubergine: { hex: '#614051', label: 'Aubergine' }, eggplant: { hex: '#614051', label: 'Eggplant' },
  ungujanda: { hex: '#7e22ce', label: 'Ungu Janda' }, janda: { hex: '#7e22ce', label: 'Ungu Janda' },
  manggis: { hex: '#4c1d57', label: 'Ungu Manggis' }, ungumanggis: { hex: '#4c1d57', label: 'Ungu Manggis' },
  plum: { hex: '#8e4585', label: 'Plum' }, byzantium: { hex: '#702963', label: 'Byzantium' }, anggur: { hex: '#6f2da8', label: 'Anggur' }, grape: { hex: '#6f2da8', label: 'Anggur' }, amethyst: { hex: '#9966cc', label: 'Amethyst' },

  // Cokelat, Taupe, Earth Tone & Metalik Hangat
  coklat: { hex: '#8b4513', label: 'Cokelat' }, cokelat: { hex: '#8b4513', label: 'Cokelat' }, brown: { hex: '#8b4513', label: 'Cokelat' },
  copper: { hex: '#b87333', label: 'Copper' }, tembaga: { hex: '#b87333', label: 'Tembaga' },
  perunggu: { hex: '#cd7f32', label: 'Perunggu' }, bronze: { hex: '#cd7f32', label: 'Bronze' },
  rust: { hex: '#b7410e', label: 'Rust' }, karat: { hex: '#b7410e', label: 'Karat' },
  sienna: { hex: '#a0522d', label: 'Sienna' }, burntsienna: { hex: '#e97451', label: 'Burnt Sienna' },
  umber: { hex: '#635147', label: 'Umber' }, sepia: { hex: '#704214', label: 'Sepia' },
  cinnamon: { hex: '#d2691e', label: 'Kayu Manis' }, kayumanis: { hex: '#d2691e', label: 'Kayu Manis' },
  chestnut: { hex: '#954535', label: 'Chestnut' }, kastanye: { hex: '#954535', label: 'Kastanye' }, auburn: { hex: '#a52a2a', label: 'Auburn' },
  sawomatang: { hex: '#8d5524', label: 'Sawo Matang' }, sawo: { hex: '#8d5524', label: 'Sawo Matang' },
  tanah: { hex: '#7b5539', label: 'Cokelat Tanah' }, terasi: { hex: '#8e545b', label: 'Terasi' },
  coksu: { hex: '#c4a484', label: 'Coksu' }, coklatsusu: { hex: '#c4a484', label: 'Coksu' }, cokelatsusu: { hex: '#c4a484', label: 'Coksu' },
  kopisusu: { hex: '#a6896b', label: 'Kopi Susu' }, tehtarik: { hex: '#c68b59', label: 'Teh Tarik' },
  milo: { hex: '#a97b53', label: 'Milo' }, coklatmilo: { hex: '#a97b53', label: 'Cokelat Milo' },
  latte: { hex: '#c5a582', label: 'Latte' }, cappuccino: { hex: '#b38b6d', label: 'Cappuccino' }, kapucino: { hex: '#b38b6d', label: 'Kapucino' },
  hazelnut: { hex: '#ae8964', label: 'Hazelnut' }, almond: { hex: '#efdecd', label: 'Almond' }, biscuit: { hex: '#e4c9a8', label: 'Biscuit' }, biskuit: { hex: '#e4c9a8', label: 'Biskuit' },
  karamel: { hex: '#c68e17', label: 'Karamel' }, caramel: { hex: '#c68e17', label: 'Karamel' },
  tan: { hex: '#d2b48c', label: 'Tan' }, camel: { hex: '#c19a6b', label: 'Camel' },
  coklatmuda: { hex: '#b58d67', label: 'Cokelat Muda' }, cokelatmuda: { hex: '#b58d67', label: 'Cokelat Muda' },
  moka: { hex: '#8b5a3c', label: 'Moka' }, mocha: { hex: '#8b5a3c', label: 'Moka' }, mocca: { hex: '#8b5a3c', label: 'Mocca' }, coklatmocca: { hex: '#8b5a3c', label: 'Cokelat Mocca' },
  pramuka: { hex: '#6f4e37', label: 'Cokelat Pramuka' }, coklatpramuka: { hex: '#6f4e37', label: 'Cokelat Pramuka' },
  choco: { hex: '#5c3a21', label: 'Choco' }, cocoa: { hex: '#5c3a21', label: 'Cocoa' }, kakao: { hex: '#5c3a21', label: 'Kakao' }, chocolate: { hex: '#7b3f00', label: 'Chocolate' },
  walnut: { hex: '#773f1a', label: 'Walnut' }, truffle: { hex: '#5b4636', label: 'Truffle' },
  espresso: { hex: '#4a2c18', label: 'Espresso' }, kopi: { hex: '#6f4e37', label: 'Kopi' }, coklatkopi: { hex: '#6f4e37', label: 'Cokelat Kopi' }, coffee: { hex: '#6f4e37', label: 'Kopi' },
  coklattua: { hex: '#4b2e19', label: 'Cokelat Tua' }, cokelattua: { hex: '#4b2e19', label: 'Cokelat Tua' }, darkbrown: { hex: '#4b2e19', label: 'Cokelat Tua' },
  mahoni: { hex: '#c04000', label: 'Mahoni' }, mahogany: { hex: '#c04000', label: 'Mahogany' }, coklatmahoni: { hex: '#7c2d12', label: 'Cokelat Mahoni' }, kayu: { hex: '#7c4a26', label: 'Kayu' },
  taupe: { hex: '#8b7d7b', label: 'Taupe' }, taupetua: { hex: '#483c32', label: 'Dark Taupe' }, darktaupe: { hex: '#483c32', label: 'Dark Taupe' }, taupemuda: { hex: '#b3a398', label: 'Light Taupe' }, lighttaupe: { hex: '#b3a398', label: 'Light Taupe' }, warmtaupe: { hex: '#968378', label: 'Warm Taupe' },
  greige: { hex: '#beb6aa', label: 'Greige' }, ecru: { hex: '#c2b280', label: 'Ecru' },
  beige: { hex: '#f5f5dc', label: 'Beige' }, khaki: { hex: '#c3b091', label: 'Khaki' },
  oat: { hex: '#dfd3c3', label: 'Oat' }, oatmeal: { hex: '#dfd3c3', label: 'Oatmeal' }, wheat: { hex: '#f5deb3', label: 'Wheat' }, gandum: { hex: '#f5deb3', label: 'Gandum' },
  pasir: { hex: '#c2b280', label: 'Pasir' }, sand: { hex: '#c2b280', label: 'Pasir' }, nude: { hex: '#e3bc9a', label: 'Nude' }, bisque: { hex: '#ffe4c4', label: 'Bisque' }, champagne: { hex: '#f7e7ce', label: 'Champagne' },

  // Netral: Putih, Krem, Silver, Abu & Hitam
  putih: { hex: '#f8fafc', label: 'Putih', isWhite: true }, white: { hex: '#f8fafc', label: 'Putih', isWhite: true }, salju: { hex: '#fffafa', label: 'Salju', isWhite: true }, snow: { hex: '#fffafa', label: 'Snow', isWhite: true },
  platinum: { hex: '#e5e4e2', label: 'Platinum', isWhite: true }, alabaster: { hex: '#edeae0', label: 'Alabaster', isWhite: true }, linen: { hex: '#faf0e6', label: 'Linen', isWhite: true }, bone: { hex: '#e3dac9', label: 'Bone', isWhite: true },
  putihtulang: { hex: '#f5f5f0', label: 'Putih Tulang', isWhite: true }, brokenwhite: { hex: '#f5f5f0', label: 'Broken White', isWhite: true }, bw: { hex: '#f5f5f0', label: 'Broken White', isWhite: true }, offwhite: { hex: '#faf9f6', label: 'Off White', isWhite: true },
  putihgading: { hex: '#fffff0', label: 'Putih Gading', isWhite: true }, putihsusu: { hex: '#fdfff5', label: 'Putih Susu', isWhite: true }, putihmutiara: { hex: '#eae0c8', label: 'Putih Mutiara', isWhite: true }, pearl: { hex: '#eae0c8', label: 'Pearl', isWhite: true }, mutiara: { hex: '#eae0c8', label: 'Mutiara', isWhite: true },
  krem: { hex: '#fffdd0', label: 'Krem' }, kremsusu: { hex: '#f8f4e6', label: 'Krem Susu' }, susu: { hex: '#f8f4e6', label: 'Susu' }, cream: { hex: '#fffdd0', label: 'Cream' },
  ivory: { hex: '#fffff0', label: 'Ivory' }, gading: { hex: '#fffff0', label: 'Gading' }, vanila: { hex: '#f3e5ab', label: 'Vanila' }, vanilla: { hex: '#f3e5ab', label: 'Vanilla' },
  perak: { hex: '#c0c0c0', label: 'Silver' }, silver: { hex: '#c0c0c0', label: 'Silver' },
  abumuda: { hex: '#d3d3d3', label: 'Abu Muda' }, lightgray: { hex: '#d3d3d3', label: 'Abu Muda' }, lightgrey: { hex: '#d3d3d3', label: 'Abu Muda' }, fog: { hex: '#d3d3d3', label: 'Fog' }, kabut: { hex: '#d3d3d3', label: 'Kabut' },
  abusma: { hex: '#94a3b8', label: 'Abu SMA' }, aburokok: { hex: '#9ca3af', label: 'Abu Rokok' }, heather: { hex: '#b7c3d0', label: 'Heather' },
  pebble: { hex: '#aba8a2', label: 'Pebble' }, stone: { hex: '#928e85', label: 'Stone' }, batu: { hex: '#928e85', label: 'Batu' },
  abu: { hex: '#808080', label: 'Abu' }, abuabu: { hex: '#808080', label: 'Abu' }, gray: { hex: '#808080', label: 'Gray' }, grey: { hex: '#808080', label: 'Grey' },
  ash: { hex: '#b2beb5', label: 'Ash' }, smoke: { hex: '#848884', label: 'Smoke' }, asap: { hex: '#848884', label: 'Asap' }, pewter: { hex: '#899499', label: 'Pewter' },
  abumonyet: { hex: '#73706a', label: 'Abu Monyet' }, monyet: { hex: '#73706a', label: 'Abu Monyet' }, abusemen: { hex: '#8b929a', label: 'Abu Semen' }, semen: { hex: '#8b929a', label: 'Abu Semen' },
  abutua: { hex: '#555555', label: 'Abu Tua' }, darkgray: { hex: '#555555', label: 'Abu Tua' }, darkgrey: { hex: '#555555', label: 'Abu Tua' },
  abuaspal: { hex: '#3f444c', label: 'Abu Aspal' }, aspal: { hex: '#3f444c', label: 'Abu Aspal' },
  charcoal: { hex: '#36454f', label: 'Charcoal' }, arang: { hex: '#36454f', label: 'Arang' }, graphite: { hex: '#383838', label: 'Graphite' }, grafit: { hex: '#383838', label: 'Grafit' },
  gunmetal: { hex: '#2c3539', label: 'Gunmetal' }, slate: { hex: '#708090', label: 'Slate' }, titanium: { hex: '#878681', label: 'Titanium' }, baja: { hex: '#465866', label: 'Baja' }, steel: { hex: '#465866', label: 'Steel' },
  hitam: { hex: '#111827', label: 'Hitam', isBlack: true }, item: { hex: '#111827', label: 'Hitam', isBlack: true }, black: { hex: '#111827', label: 'Hitam', isBlack: true }, gelap: { hex: '#111827', label: 'Hitam', isBlack: true }, dark: { hex: '#111827', label: 'Hitam', isBlack: true },
  onyx: { hex: '#0f0f0f', label: 'Onyx', isBlack: true }, obsidian: { hex: '#0b0e14', label: 'Obsidian', isBlack: true }, ebony: { hex: '#1b1b1b', label: 'Ebony', isBlack: true }, eboni: { hex: '#1b1b1b', label: 'Eboni', isBlack: true }, raven: { hex: '#0f0f12', label: 'Raven', isBlack: true },
  jetblack: { hex: '#0a0a0a', label: 'Jet Black', isBlack: true }, hitampekat: { hex: '#0a0a0a', label: 'Hitam Pekat', isBlack: true }, hitamdoff: { hex: '#18181b', label: 'Hitam Doff', isBlack: true }, hitamlegam: { hex: '#09090b', label: 'Hitam Legam', isBlack: true }
};

var WC_AQ_SPECIAL_STRAINS = {
  pelangi: { name: 'Pelangi', tailType: 'halfmoon', dumbo: false, bodyDark: '#1d4ed8', bodyMid: '#ec4899', bodyHi: '#fef08a', finBase: '#7c3aed', finMid: '#10b981', finTip: '#facc15', koiPattern: true, spot: '#38bdf8', spot2: '#f43f5e', ray: 'rgba(250,204,21,0.52)', ring: '#ec4899', border: '#fde047', champRay: 'rgba(236, 72, 153, 0.20)' },
  candy:   { name: 'Koi Candy', tailType: 'plakat', dumbo: false, bodyDark: '#be123c', bodyMid: '#f43f5e', bodyHi: '#fef08a', finBase: '#ec4899', finMid: '#38bdf8', finTip: '#fef08a', koiPattern: true, spot: '#38bdf8', spot2: '#facc15', ray: 'rgba(254,240,138,0.48)', ring: '#f43f5e', border: '#7dd3fc', champRay: 'rgba(244, 63, 94, 0.20)' },
  avatar:  { name: 'Avatar', tailType: 'plakat', dumbo: false, bodyDark: '#020617', bodyMid: '#0f172a', bodyHi: '#38bdf8', finBase: '#020617', finMid: '#1d4ed8', finTip: '#38bdf8', armor: true, finRim: true, spot: '#38bdf8', spot2: '#0f172a', ray: 'rgba(56,189,248,0.52)', ring: '#38bdf8', border: '#7dd3fc', champRay: 'rgba(56, 189, 248, 0.20)' },
  panda:   { name: 'Panda', tailType: 'plakat', dumbo: false, bodyDark: '#cbd5e1', bodyMid: '#f8fafc', bodyHi: '#ffffff', finBase: '#020617', finMid: '#111827', finTip: '#334155', spot: '#0f172a', ray: 'rgba(148,163,184,0.42)', ring: '#94a3b8', border: '#f8fafc', champRay: 'rgba(148, 163, 184, 0.18)' },
  hellboy: { name: 'Hellboy', tailType: 'plakat', dumbo: false, bodyDark: '#450a0a', bodyMid: '#b91c1c', bodyHi: '#fb923c', finBase: '#7f1d1d', finMid: '#dc2626', finTip: '#fbbf24', armor: true, spot: '#fb923c', ray: 'rgba(251,191,36,0.46)', ring: '#dc2626', border: '#fbbf24', champRay: 'rgba(220, 38, 38, 0.20)' }
};

var WC_AQ_SPECIAL_STRAIN_ALIASES = {
  pelangi: 'pelangi', rainbow: 'pelangi', warnawarni: 'pelangi', multicolor: 'pelangi', bianglala: 'pelangi',
  candy: 'candy', koicandy: 'candy', permen: 'candy',
  avatar: 'avatar', avatargordon: 'avatar',
  panda: 'panda',
  hellboy: 'hellboy'
};

var WC_AQ_STRAIN_ALIASES = {
  koi: 0, koigalaxy: 0, galaxy: 0, galaksi: 0,
  bluerim: 1, br: 1,
  mustard: 2, mustardgas: 2, mg: 2,
  nemo: 3, nemocopper: 3, badut: 3,
  greenmetallic: 4, jade: 4,
  samurai: 5, blacksamurai: 5,
  supergold: 6, '24k': 6, emas24k: 6,
  superred: 7, sr: 7
};

// Numbered quick presets 1..13 for viewers who don't remember Betta strain names (`!ikan 1`..`!ikan 13` or `!ikan ganti`)
var WC_AQ_NUMBERED_STRAINS = [
  'koi', 'bluerim', 'mustard', 'nemo', 'greenmetallic', 'samurai', 'supergold', 'superred',
  'pelangi', 'candy', 'avatar', 'panda', 'hellboy'
];
var WC_AQ_TAIL_CYCLE = ['plakat', 'halfmoon', 'crowntail', 'doubletail', 'veiltail'];

var WC_AQ_TAIL_ALIASES = {
  plakat: 'plakat', pk: 'plakat', hmpk: 'plakat', adu: 'plakat', petarung: 'plakat', pendek: 'plakat',
  halfmoon: 'halfmoon', hm: 'halfmoon', bulan: 'halfmoon', kipas: 'halfmoon', lebar: 'halfmoon',
  crowntail: 'crowntail', ct: 'crowntail', serit: 'crowntail', mahkota: 'crowntail', duri: 'crowntail',
  doubletail: 'doubletail', dt: 'doubletail', double: 'doubletail', ganda: 'doubletail', kembar: 'doubletail', belah: 'doubletail',
  veiltail: 'veiltail', vt: 'veiltail', veil: 'veiltail', slayer: 'veiltail', panjang: 'veiltail', tirai: 'veiltail'
};

var WC_AQ_TAIL_LABELS = {
  plakat: 'Plakat',
  halfmoon: 'Halfmoon',
  crowntail: 'Serit',
  doubletail: 'Doubletail',
  veiltail: 'Slayer'
};

var WC_AQ_DUMBO_ALIASES = {
  dumbo: true, dumboear: true, kuping: true, bigear: true, gajah: true
};

var WC_AQ_PATTERN_ALIASES = {
  polos: 'solid', solid: 'solid',
  rim: 'rim', tepi: 'rim', pinggir: 'rim',
  belang: 'koi', marble: 'koi', marmer: 'koi', totol: 'koi',
  dragon: 'dragon', sisik: 'dragon', armor: 'dragon', naga: 'dragon', metalik: 'dragon'
};

function wcAqClonePal(src) {
  var out = {};
  if (!src) return out;
  for (var k in src) {
    if (Object.prototype.hasOwnProperty.call(src, k)) out[k] = src[k];
  }
  return out;
}

function wcAqApplyShapeAndPattern(pal, tailType, dumboFlag, patternMod, baseName) {
  var out = wcAqClonePal(pal);
  if (tailType) out.tailType = tailType;
  if (!out.tailType) out.tailType = 'halfmoon';
  if (dumboFlag === true) out.dumbo = true;
  else if (dumboFlag === false) out.dumbo = false;
  else if (typeof out.dumbo !== 'boolean') out.dumbo = false;

  if (patternMod === 'solid') {
    out.finRim = false;
    out.armor = false;
    out.spot = null;
    out.spot2 = null;
    out.koiPattern = false;
    out.isSolidFlat = true;
    if (out.bodyDarkSolid) out.bodyDark = out.bodyDarkSolid;
    if (out.finBaseSolid) out.finBase = out.finBaseSolid;
    if (out.isTriTone && out.finBlend) out.finMid = out.finBlend;
    out.bodyMidTail = null;
    out.finBlend = null;
    out.finEdgeRgba = null;
  } else if (patternMod === 'koi') {
    out.koiPattern = true;
    out.spot = out.spot || out.finTip || '#f8fafc';
    out.spot2 = out.spot2 || '#0f172a';
  } else if (patternMod === 'dragon') {
    out.armor = true;
  } else if (patternMod === 'rim') {
    out.finRim = true;
  }

  var tags = [];
  if (tailType && WC_AQ_TAIL_LABELS[tailType]) tags.push(WC_AQ_TAIL_LABELS[tailType]);
  if (dumboFlag === true) tags.push('Dumbo');
  if (patternMod === 'dragon') tags.push('Dragon');
  else if (patternMod === 'koi') tags.push('Belang');
  else if (patternMod === 'solid') tags.push('Polos');

  var titleCore = baseName || out.name || 'Cupang';
  if (tags.length > 0) {
    out.name = titleCore + ' ' + tags.join(' ');
  } else {
    out.name = titleCore;
  }
  out.isCustom = true;
  return out;
}

function wcAqParseHexColor(raw) {
  var s = String(raw || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    return ('#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]).toLowerCase();
  }
  // Allow bare 6-digit HEX without '#' when it contains at least one digit (avoids colliding with plain words)
  if (/^[0-9a-fA-F]{6}$/.test(s) && /[0-9]/.test(s)) {
    return '#' + s.toLowerCase();
  }
  return null;
}

function wcAqHexToRgb(hex) {
  var h = wcAqParseHexColor(hex) || '#2563eb';
  return {
    r: parseInt(h.slice(1, 3), 16),
    g: parseInt(h.slice(3, 5), 16),
    b: parseInt(h.slice(5, 7), 16)
  };
}

function wcAqRgbToHex(r, g, b) {
  var c = function(v) {
    var n = Math.max(0, Math.min(255, Math.round(v)));
    return (n < 16 ? '0' : '') + n.toString(16);
  };
  return '#' + c(r) + c(g) + c(b);
}

function wcAqMixHex(hexA, hexB, t) {
  var a = wcAqHexToRgb(hexA);
  var b = wcAqHexToRgb(hexB);
  var k = Math.max(0, Math.min(1, Number(t) || 0));
  return wcAqRgbToHex(a.r + (b.r - a.r) * k, a.g + (b.g - a.g) * k, a.b + (b.b - a.b) * k);
}

function wcAqRgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  var max = Math.max(r, g, b), min = Math.min(r, g, b);
  var h = 0, s = 0, l = (max + min) * 0.5;
  if (max !== min) {
    var d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h: h, s: s, l: l };
}

function wcAqHslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(1, s));
  l = Math.max(0, Math.min(1, l));
  var c = (1 - Math.abs(2 * l - 1)) * s;
  var x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  var m = l - c * 0.5;
  var r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return wcAqRgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

// Smooth ombre mix: shortest-arc HSL for analogous/triadic chromatic pairs (|dh| <= 145°),
// and clean RGB mix for white/black/neutral or near-complementary pairs (avoids inventing neon green between blue & yellow).
function wcAqMixOmbreHex(hexA, hexB, t, forceRgb) {
  var k = Math.max(0, Math.min(1, Number(t) || 0));
  if (forceRgb) return wcAqMixHex(hexA, hexB, k);
  var aRgb = wcAqHexToRgb(hexA);
  var bRgb = wcAqHexToRgb(hexB);
  var a = wcAqRgbToHsl(aRgb.r, aRgb.g, aRgb.b);
  var b = wcAqRgbToHsl(bRgb.r, bRgb.g, bRgb.b);
  var aNeutral = (a.s < 0.30 || a.l < 0.16 || a.l > 0.82);
  var bNeutral = (b.s < 0.30 || b.l < 0.16 || b.l > 0.82);
  if (aNeutral || bNeutral) return wcAqMixHex(hexA, hexB, k);
  var dh = b.h - a.h;
  if (dh > 180) dh -= 360;
  else if (dh < -180) dh += 360;
  if (Math.abs(dh) > 145) return wcAqMixHex(hexA, hexB, k);
  var h = a.h + dh * k;
  var s = a.s + (b.s - a.s) * k;
  var l = a.l + (b.l - a.l) * k;
  return wcAqHslToHex(h, s, l);
}

function wcAqResolveSingleColorToken(tok) {
  var hex = wcAqParseHexColor(tok);
  if (hex) {
    var rgb = wcAqHexToRgb(hex);
    var lum = (rgb.r * 0.299 + rgb.g * 0.587 + rgb.b * 0.114);
    return {
      hex: hex,
      label: hex.toUpperCase(),
      isWhite: lum > 236,
      isBlack: lum < 26
    };
  }
  var key = String(tok || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  return WC_AQ_COLOR_MAP[key] || null;
}

function wcAqBuildPaletteFromColors(bodySpec, finSpec, isRim, tipSpec) {
  var b = bodySpec;
  var f = finSpec || bodySpec;
  var t = (tipSpec && tipSpec.hex !== f.hex) ? tipSpec : null;
  var isTriTone = !!t;
  var same = (!isTriTone && b.hex === f.hex && !isRim);
  var isTwoTone = (!isTriTone && !same && !isRim);

  var bodyDarkSolid = b.isWhite ? wcAqMixHex(b.hex, '#64748b', 0.28) : (b.isBlack ? wcAqMixHex(b.hex, '#000000', 0.65) : (b.isGold ? wcAqMixHex(b.hex, '#451a03', 0.50) : wcAqMixHex(b.hex, '#090d16', 0.44)));
  var bodyMid       = b.hex;
  var bodyHi        = b.isWhite ? '#ffffff' : (b.isBlack ? wcAqMixHex(b.hex, '#64748b', 0.42) : (b.isGold ? wcAqMixHex(b.hex, '#fef9c3', 0.62) : wcAqMixHex(b.hex, '#ffffff', 0.48)));

  var finDark  = f.isWhite ? wcAqMixHex(f.hex, '#94a3b8', 0.22) : (f.isBlack ? wcAqMixHex(f.hex, '#000000', 0.65) : (f.isGold ? wcAqMixHex(f.hex, '#78350f', 0.35) : wcAqMixHex(f.hex, '#090d16', 0.24)));
  var finCore  = f.hex;
  var finLight = f.isWhite ? '#ffffff' : (f.isBlack ? wcAqMixHex(f.hex, '#475569', 0.42) : (f.isGold ? wcAqMixHex(f.hex, '#fef9c3', 0.68) : wcAqMixHex(f.hex, '#ffffff', 0.50)));

  var tipCore  = t ? t.hex : finLight;
  var tipLight = t ? (t.isWhite ? '#ffffff' : (t.isBlack ? wcAqMixHex(t.hex, '#475569', 0.42) : (t.isGold ? wcAqMixHex(t.hex, '#fef9c3', 0.58) : wcAqMixHex(t.hex, '#ffffff', 0.30)))) : finLight;

  // For 2-color & 3-color combos, gently blend rear torso & fin base from body color into mid-fin color (natural Betta ombre)
  var hasNeutralEnd = !!(b.isWhite || b.isBlack || f.isWhite || f.isBlack);
  var hasNeutralFT  = !!(t && (f.isWhite || f.isBlack || t.isWhite || t.isBlack));
  var blendTorso    = isTwoTone || (isTriTone && !isRim);
  var bodyDark    = blendTorso ? wcAqMixOmbreHex(bodyDarkSolid, finCore, hasNeutralEnd ? 0.22 : 0.28, hasNeutralEnd) : bodyDarkSolid;
  var bodyMidTail = blendTorso ? wcAqMixOmbreHex(bodyMid, finCore, 0.20, hasNeutralEnd) : wcAqMixHex(bodyMid, bodyDarkSolid, 0.42);

  var finBase, finBlend, finMid, finTip, finEdgeRgba;
  if (isTriTone && isRim) {
    finBase     = bodyMid;
    finBlend    = wcAqMixOmbreHex(bodyMid, finCore, 0.48, hasNeutralEnd);
    finMid      = finCore;
    finTip      = tipCore;
    finEdgeRgba = null;
  } else if (isTriTone) {
    finBase     = wcAqMixOmbreHex(bodyMid, finCore, 0.22, hasNeutralEnd);
    finBlend    = finCore;
    finMid      = wcAqMixOmbreHex(finCore, tipCore, 0.42, hasNeutralFT);
    finTip      = tipCore;
    finEdgeRgba = wcAqRgba(tipLight, 0.88);
  } else if (isRim) {
    finBase     = bodyMid;
    finBlend    = wcAqMixHex(bodyMid, finCore, 0.14);
    finMid      = wcAqMixHex(bodyMid, finCore, 0.28);
    finTip      = f.hex;
    finEdgeRgba = null;
  } else if (isTwoTone) {
    finBase     = wcAqMixOmbreHex(bodyMid, finCore, 0.14, hasNeutralEnd);
    finBlend    = wcAqMixOmbreHex(bodyMid, finCore, 0.48, hasNeutralEnd);
    finMid      = finCore;
    finTip      = finLight;
    finEdgeRgba = wcAqRgba(finLight, 0.84);
  } else {
    finBase     = finDark;
    finBlend    = wcAqMixHex(finDark, finCore, 0.55);
    finMid      = finCore;
    finTip      = finLight;
    finEdgeRgba = wcAqRgba(finLight, 0.82);
  }

  var accentSrc = isTriTone ? t : f;
  var accentHex = accentSrc.isBlack
    ? (f.isBlack ? (b.isBlack ? '#94a3b8' : b.hex) : f.hex)
    : (accentSrc.isWhite ? (f.isWhite ? (b.isWhite ? '#38bdf8' : b.hex) : f.hex) : accentSrc.hex);
  var accRgb = wcAqHexToRgb(accentHex);
  var tipRgb = wcAqHexToRgb(finTip);
  var labelName = isTriTone
    ? (isRim ? (b.label + ' · ' + f.label + ' ' + t.label + ' Rim') : (b.label + ' · ' + f.label + ' · ' + t.label))
    : (isRim ? (b.label + ' ' + f.label + ' Rim') : (same ? b.label : (b.label + ' · ' + f.label)));

  return {
    name: labelName,
    bodyDark: bodyDark,
    bodyDarkSolid: bodyDarkSolid,
    bodyMid: bodyMid,
    bodyMidTail: bodyMidTail,
    bodyHi: bodyHi,
    finBase: finBase,
    finBaseSolid: finDark,
    finBlend: finBlend,
    finMid: finMid,
    finTip: finTip,
    finEdgeRgba: finEdgeRgba,
    finRim: !!isRim,
    isTwoTone: isTwoTone,
    isTriTone: isTriTone,
    armor: !!(b.isBlack && (f.isWhite || (t && t.isWhite))),
    spot: same ? null : (isRim ? null : wcAqMixHex(isTriTone ? tipCore : f.hex, '#ffffff', 0.25)),
    ray: 'rgba(' + tipRgb.r + ',' + tipRgb.g + ',' + tipRgb.b + ',0.44)',
    ring: accentHex,
    border: wcAqMixHex(accentHex, '#ffffff', 0.35),
    champRay: 'rgba(' + accRgb.r + ',' + accRgb.g + ',' + accRgb.b + ',0.20)',
    isCustom: true
  };
}

function wcAqBuildRandomPresetArgs(fallbackPal) {
  var curName = (fallbackPal && (fallbackPal.baseColorName || fallbackPal.name))
    ? String(fallbackPal.baseColorName || fallbackPal.name).toLowerCase()
    : '';
  var pool = WC_AQ_NUMBERED_STRAINS.filter(function(key) {
    if (!curName) return true;
    var pIdx = Object.prototype.hasOwnProperty.call(WC_AQ_STRAIN_ALIASES, key) ? WC_AQ_STRAIN_ALIASES[key] : -1;
    var pObj = pIdx >= 0 ? WC_AQ_BETTA_PALETTES[pIdx] : WC_AQ_SPECIAL_STRAINS[key];
    return !(pObj && pObj.name && curName.indexOf(String(pObj.name).toLowerCase()) === 0);
  });
  if (pool.length === 0) pool = WC_AQ_NUMBERED_STRAINS;
  var picked = pool[Math.floor(Math.random() * pool.length)];
  // 35% chance to also mix an exciting tail variety or dumbo ear for extra surprise!
  if (Math.random() < 0.35) {
    var rndTail = WC_AQ_TAIL_CYCLE[Math.floor(Math.random() * WC_AQ_TAIL_CYCLE.length)];
    return picked + ' ' + rndTail + (Math.random() < 0.28 ? ' dumbo' : '');
  }
  return picked;
}

function wcAqBuildNextTailArgs(fallbackPal) {
  var curTail = (fallbackPal && fallbackPal.tailType) ? String(fallbackPal.tailType).toLowerCase() : 'plakat';
  var idx = WC_AQ_TAIL_CYCLE.indexOf(curTail);
  var nextTail = WC_AQ_TAIL_CYCLE[(idx + 1) % WC_AQ_TAIL_CYCLE.length];
  return nextTail;
}

function wcAqParseBettaSpec(rawArgs, fallbackPal) {
  var cleaned = String(rawArgs || '').trim().replace(/[.,!?;:/\\+]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return null;
  var lower = cleaned.toLowerCase();
  if (/^(?:reset|default|hapus|clear|normal)$/.test(lower)) {
    return { action: 'reset' };
  }
  // Instant random strain roller for viewers who don't remember Betta names (`!ikan ganti`, `!ikan random`, `!ikan acak`)
  if (/^(?:ganti|ubah|tukar|acak|random|roll|pilih|jenis|bebas|apaaja|terserah)(?:\s+(?:ikan|cupang|jenis|warna|motif))?$/.test(lower)) {
    return wcAqParseBettaSpec(wcAqBuildRandomPresetArgs(fallbackPal), fallbackPal);
  }
  // Instant tail-shape cycler (`!ikan ekor`, `!ikan ganti ekor`, `!ikan sirip`, `!ikan buntut`)
  if (/^(?:(?:ganti|ubah|tukar|acak|random)\s+)?(?:ekor|sirip|buntut|bentuk)$/.test(lower)) {
    return wcAqParseBettaSpec(wcAqBuildNextTailArgs(fallbackPal), fallbackPal);
  }

  // Merge common two/three-word Indonesian/English color, strain & shape names
  var norm = lower
    .replace(/\b(?:hijau|ijo|biru)\s+tel[ou]r\s+asin\b/g, 'telorasin')
    .replace(/\btel[ou]r\s+asin\b/g, 'telorasin')
    .replace(/\bbiru\s+tel[ou]r\s+bebek\b/g, 'birutelurbebek')
    .replace(/\b(?:hijau|ijo)\s+tel[ou]r\s+bebek\b/g, 'hijautelurbebek')
    .replace(/\btel[ou]r\s+bebek\b/g, 'telurbebek')
    .replace(/\bdark\s+taupe\b/g, 'darktaupe')
    .replace(/\btaupe\s+tua\b/g, 'taupetua')
    .replace(/\blight\s+taupe\b/g, 'lighttaupe')
    .replace(/\btaupe\s+muda\b/g, 'taupemuda')
    .replace(/\bwarm\s+taupe\b/g, 'warmtaupe')
    .replace(/\bdark\s+mauve\b/g, 'mauvetua')
    .replace(/\bmauve\s+tua\b/g, 'mauvetua')
    .replace(/\blight\s+mauve\b/g, 'mauvemuda')
    .replace(/\bmauve\s+muda\b/g, 'mauvemuda')
    .replace(/\babu\s+kecokl?e?latan\b/g, 'taupe')
    .replace(/\bdusty\s+rose\b/g, 'dustyrose')
    .replace(/\bold\s+rose\b/g, 'oldrose')
    .replace(/\bantique\s+pink\b/g, 'antiquepink')
    .replace(/\bpermen\s+karet\b/g, 'permenkaret')
    .replace(/\bbunga\s+matahari\b/g, 'bungamatahari')
    .replace(/\bkuning\s+mustard\b/g, 'kuningmustard')
    .replace(/\brose\s+gold\b/g, 'rosegold')
    .replace(/\bchampagne\s+gold\b/g, 'champagnegold')
    .replace(/\bburnt\s+orange\b/g, 'burntorange')
    .replace(/\bburnt\s+sienna\b/g, 'burntsienna')
    .replace(/\bkayu\s+manis\b/g, 'kayumanis')
    .replace(/\bcokl?e?lat\s+tanah\b/g, 'tanah')
    .replace(/\btiffany\s+blue\b/g, 'tiffanyblue')
    .replace(/\bbiru\s+tiffany\b/g, 'tiffanyblue')
    .replace(/\bpowder\s+blue\b/g, 'powderblue')
    .replace(/\bsteel\s+blue\b/g, 'steelblue')
    .replace(/\bbiru\s+baja\b/g, 'steelblue')
    .replace(/\broyal\s+blue\b/g, 'royalblue')
    .replace(/\bbiru\s+royal\b/g, 'royalblue')
    .replace(/\bprussian\s+blue\b/g, 'prussianblue')
    .replace(/\bslate\s+blue\b/g, 'slateblue')
    .replace(/\bsky\s+blue\b/g, 'skyblue')
    .replace(/\bcornflower\s+blue\b/g, 'cornflower')
    .replace(/\bnavy\s+blue\b/g, 'navy')
    .replace(/\bmidnight\s+blue\b/g, 'midnight')
    .replace(/\bteal\s+blue\b/g, 'tealblue')
    .replace(/\bdusty\s+blue\b/g, 'dustyblue')
    .replace(/\bbiru\s+dusty\b/g, 'birudusty')
    .replace(/\bdusty\s+purple\b/g, 'dustypurple')
    .replace(/\bungu\s+dusty\b/g, 'ungudusty')
    .replace(/\broyal\s+purple\b/g, 'royalpurple')
    .replace(/\bultra\s+violet\b/g, 'ultraviolet')
    .replace(/\blavender\s+pastel\b/g, 'lavenderpastel')
    .replace(/\bdusty\s+green\b/g, 'dustygreen')
    .replace(/\bhijau\s+dusty\b/g, 'dustygreen')
    .replace(/\bhunter\s+green\b/g, 'huntergreen')
    .replace(/\bkelly\s+green\b/g, 'kellygreen')
    .replace(/\bsea\s+green\b/g, 'seagreen')
    .replace(/\b(?:hijau|ijo)\s+laut\b/g, 'seagreen')
    .replace(/\b(?:hijau|ijo)\s+jade\b/g, 'hijaujade')
    .replace(/\bsage\s+green\b/g, 'sage')
    .replace(/\bolive\s+green\b/g, 'olive')
    .replace(/\bforest\s+green\b/g, 'forest')
    .replace(/\bemerald\s+green\b/g, 'emerald')
    .replace(/\bmint\s+green\b/g, 'mint')
    .replace(/\bdark\s+red\b/g, 'darkred')
    .replace(/\bdeep\s+red\b/g, 'deepred')
    .replace(/\bdark\s+blue\b/g, 'darkblue')
    .replace(/\bdeep\s+blue\b/g, 'deepblue')
    .replace(/\bdark\s+purple\b/g, 'darkpurple')
    .replace(/\bdeep\s+purple\b/g, 'deeppurple')
    .replace(/\blight\s+blue\b/g, 'lightblue')
    .replace(/\blight\s+pink\b/g, 'lightpink')
    .replace(/\blight\s+purple\b/g, 'lightpurple')
    .replace(/\blight\s+green\b/g, 'lightgreen')
    .replace(/\blight\s+yellow\b/g, 'lightyellow')
    .replace(/\bputih\s+bersih\b/g, 'putih')
    .replace(/\bpure\s+white\b/g, 'putih')
    .replace(/\babu\s+gelap\b/g, 'abutua')
    .replace(/\babu\s+terang\b/g, 'abumuda')
    .replace(/\bbiru\s+muda\b/g, 'birumuda')
    .replace(/\bbiru\s+tua\b/g, 'birutua')
    .replace(/\bbiru\s+langit\b/g, 'birulangit')
    .replace(/\bbiru\s+laut\b/g, 'birulaut')
    .replace(/\bbiru\s+pastel\b/g, 'birupastel')
    .replace(/\bbiru\s+es\b/g, 'birues')
    .replace(/\bbiru\s+dongker\b/g, 'birudongker')
    .replace(/\bbiru\s+navy\b/g, 'birunavy')
    .replace(/\bbiru\s+tos[ck]a\b/g, 'birutosca')
    .replace(/\bbiru\s+benhur\b/g, 'birubenhur')
    .replace(/\bbiru\s+bca\b/g, 'birubca')
    .replace(/\bbiru\s+elektrik\b/g, 'biruelektrik')
    .replace(/\belectric\s+blue\b/g, 'electricblue')
    .replace(/\bbiru\s+denim\b/g, 'birudenim')
    .replace(/\bbiru\s+wardah\b/g, 'biruwardah')
    .replace(/\bbiru\s+turkis\b/g, 'biruturkis')
    .replace(/\bbiru\s+pocari\b/g, 'birupocari')
    .replace(/\bbiru\s+persib\b/g, 'birupersib')
    .replace(/\bbaby\s+blue\b/g, 'babyblue')
    .replace(/\bice\s+blue\b/g, 'iceblue')
    .replace(/\bmerah\s+muda\b/g, 'merahmuda')
    .replace(/\bmerah\s+jambu\b/g, 'merahjambu')
    .replace(/\bmerah\s+tua\b/g, 'merahtua')
    .replace(/\bmerah\s+marun\b/g, 'merahmarun')
    .replace(/\bmerah\s+h?ati\b/g, 'merahhati')
    .replace(/\bmerah\s+darah\b/g, 'merahdarah')
    .replace(/\bmerah\s+cabe\b/g, 'merahcabe')
    .replace(/\bmerah\s+menyala\b/g, 'merahmenyala')
    .replace(/\bmerah\s+bata\b/g, 'merahbata')
    .replace(/\bmerah\s+delima\b/g, 'merahdelima')
    .replace(/\bmerah\s+semangka\b/g, 'merahsemangka')
    .replace(/\bmerah\s+fanta\b/g, 'merahfanta')
    .replace(/\boranye\s+bata\b/g, 'oranyebata')
    .replace(/\boren\s+bata\b/g, 'orenbata')
    .replace(/\boren\s+tua\b/g, 'orentua')
    .replace(/\boranye\s+wortel\b/g, 'oranyewortel')
    .replace(/\brose\s+gold\b/g, 'rosegold')
    .replace(/\bpink\s+muda\b/g, 'pinkmuda')
    .replace(/\bpink\s+tua\b/g, 'pinktua')
    .replace(/\bpink\s+fanta\b/g, 'pinkfanta')
    .replace(/\bpink\s+dusty\b/g, 'pinkdusty')
    .replace(/\bdusty\s+pink\b/g, 'dustypink')
    .replace(/\bpink\s+salem\b/g, 'pinksalem')
    .replace(/\bpink\s+barbie\b/g, 'pinkbarbie')
    .replace(/\bpink\s+neon\b/g, 'pinkneon')
    .replace(/\bbaby\s+pink\b/g, 'babypink')
    .replace(/\bsoft\s+pink\b/g, 'softpink')
    .replace(/\bpastel\s+pink\b/g, 'pastelpink')
    .replace(/\bhot\s+pink\b/g, 'hotpink')
    .replace(/\bshocking\s+pink\b/g, 'shockingpink')
    .replace(/\bkuning\s+muda\b/g, 'kuningmuda')
    .replace(/\bkuning\s+tua\b/g, 'kuningtua')
    .replace(/\bkuning\s+pastel\b/g, 'kuningpastel')
    .replace(/\bkuning\s+emas\b/g, 'kuningemas')
    .replace(/\bkuning\s+kunyit\b/g, 'kuningkunyit')
    .replace(/\bkuning\s+kenari\b/g, 'kuningkenari')
    .replace(/\bkuning\s+golkar\b/g, 'kuninggolkar')
    .replace(/\bkuning\s+langsat\b/g, 'kuninglangsat')
    .replace(/\bkuning\s+gading\b/g, 'kuninggading')
    .replace(/\bkuning\s+jagung\b/g, 'kuningjagung')
    .replace(/\bkuning\s+lemon\b/g, 'kuninglemon')
    .replace(/\bkuning\s+stabilo\b/g, 'kuningstabilo')
    .replace(/\bhijau\s+muda\b/g, 'hijaumuda')
    .replace(/\bijo\s+muda\b/g, 'ijomuda')
    .replace(/\bhijau\s+tua\b/g, 'hijautua')
    .replace(/\bijo\s+tua\b/g, 'ijotua')
    .replace(/\bdark\s+green\b/g, 'darkgreen')
    .replace(/\bhijau\s+sage\b/g, 'hijausage')
    .replace(/\bhijau\s+pastel\b/g, 'hijaupastel')
    .replace(/\bhijau\s+lumut\b/g, 'hijaulumut')
    .replace(/\bijo\s+lumut\b/g, 'ijolumut')
    .replace(/\bhijau\s+army\b/g, 'hijauarmy')
    .replace(/\bijo\s+army\b/g, 'ijoarmy')
    .replace(/\bhijau\s+tni\b/g, 'hijautni')
    .replace(/\bijo\s+tni\b/g, 'ijotni')
    .replace(/\bhijau\s+botol\b/g, 'hijaubotol')
    .replace(/\bijo\s+botol\b/g, 'ijobotol')
    .replace(/\bhijau\s+neon\b/g, 'hijauneon')
    .replace(/\bijo\s+neon\b/g, 'ijoneon')
    .replace(/\bneon\s+green\b/g, 'neongreen')
    .replace(/\bhijau\s+stabilo\b/g, 'hijaustabilo')
    .replace(/\bijo\s+stabilo\b/g, 'ijostabilo')
    .replace(/\bhijau\s+pupus\b/g, 'hijaupupus')
    .replace(/\bijo\s+pupus\b/g, 'ijopupus')
    .replace(/\bhijau\s+pucuk\b/g, 'hijaupucuk')
    .replace(/\bhijau\s+daun\b/g, 'hijaudaun')
    .replace(/\bijo\s+daun\b/g, 'ijodaun')
    .replace(/\bhijau\s+alpukat\b/g, 'hijaualpukat')
    .replace(/\bijo\s+alpukat\b/g, 'ijoalpukat')
    .replace(/\bhijau\s+mint\b/g, 'hijaumint')
    .replace(/\bijo\s+mint\b/g, 'ijomint')
    .replace(/\bhijau\s+wardah\b/g, 'hijauwardah')
    .replace(/\bhijau\s+pandan\b/g, 'hijaupandan')
    .replace(/\bhijau\s+melon\b/g, 'hijaumelon')
    .replace(/\bhijau\s+matcha\b/g, 'hijaumatcha')
    .replace(/\bhijau\s+zamrud\b/g, 'hijauzamrud')
    .replace(/\bhijau\s+gojek\b/g, 'hijaugojek')
    .replace(/\bijo\s+gojek\b/g, 'ijogojek')
    .replace(/\bhijau\s+tos[ck]a\b/g, 'hijautosca')
    .replace(/\bteh\s+hijau\b/g, 'tehhijau')
    .replace(/\bgreen\s+tea\b/g, 'greentea')
    .replace(/\bungu\s+muda\b/g, 'ungumuda')
    .replace(/\bungu\s+tua\b/g, 'ungutua')
    .replace(/\bungu\s+pastel\b/g, 'ungupastel')
    .replace(/\bungu\s+terong\b/g, 'unguterong')
    .replace(/\bungu\s+janda\b/g, 'ungujanda')
    .replace(/\bungu\s+taro\b/g, 'ungutaro')
    .replace(/\bungu\s+lilac\b/g, 'ungulilac')
    .replace(/\bungu\s+lavender\b/g, 'ungulavender')
    .replace(/\bungu\s+manggis\b/g, 'ungumanggis')
    .replace(/\bcokl?e?lat\s+susu\b/g, 'coklatsusu')
    .replace(/\bcokl?e?lat\s+muda\b/g, 'coklatmuda')
    .replace(/\bcokl?e?lat\s+tua\b/g, 'coklattua')
    .replace(/\bcokl?e?lat\s+pramuka\b/g, 'coklatpramuka')
    .replace(/\bcokl?e?lat\s+milo\b/g, 'coklatmilo')
    .replace(/\bcokl?e?lat\s+mo[ck]{1,2}a\b/g, 'coklatmocca')
    .replace(/\bcokl?e?lat\s+kopi\b/g, 'coklatkopi')
    .replace(/\bcokl?e?lat\s+mahoni\b/g, 'coklatmahoni')
    .replace(/\bkopi\s+susu\b/g, 'kopisusu')
    .replace(/\bteh\s+tarik\b/g, 'tehtarik')
    .replace(/\bsawo\s+matang\b/g, 'sawomatang')
    .replace(/\bdark\s+brown\b/g, 'darkbrown')
    .replace(/\bputih\s+tulang\b/g, 'putihtulang')
    .replace(/\bputih\s+gading\b/g, 'putihgading')
    .replace(/\bputih\s+susu\b/g, 'putihsusu')
    .replace(/\bputih\s+mutiara\b/g, 'putihmutiara')
    .replace(/\bkrem\s+susu\b/g, 'kremsusu')
    .replace(/\bbroken\s+white\b/g, 'brokenwhite')
    .replace(/\boff\s+white\b/g, 'offwhite')
    .replace(/\babu\s+monyet\b/g, 'abumonyet')
    .replace(/\babu\s+rokok\b/g, 'aburokok')
    .replace(/\babu\s+semen\b/g, 'abusemen')
    .replace(/\babu\s+aspal\b/g, 'abuaspal')
    .replace(/\babu\s+sma\b/g, 'abusma')
    .replace(/\babu\s+abu\b/g, 'abuabu')
    .replace(/\babu\s+muda\b/g, 'abumuda')
    .replace(/\babu\s+tua\b/g, 'abutua')
    .replace(/\blight\s+gr[ae]y\b/g, 'lightgray')
    .replace(/\bdark\s+gr[ae]y\b/g, 'darkgray')
    .replace(/\bhitam\s+pekat\b/g, 'hitampekat')
    .replace(/\bhitam\s+doff?\b/g, 'hitamdoff')
    .replace(/\bhitam\s+legam\b/g, 'hitamlegam')
    .replace(/\bjet\s+black\b/g, 'jetblack')
    .replace(/\bwarna\s+warni\b/g, 'warnawarni')
    .replace(/\bblue\s+rim\b/g, 'bluerim')
    .replace(/\bkoi\s+galaxy\b/g, 'koigalaxy')
    .replace(/\bkoi\s+candy\b/g, 'koicandy')
    .replace(/\bavatar\s+gordon\b/g, 'avatargordon')
    .replace(/\bmustard\s+gas\b/g, 'mustardgas')
    .replace(/\bnemo\s+copper\b/g, 'nemocopper')
    .replace(/\bgreen\s+metallic\b/g, 'greenmetallic')
    .replace(/\bblack\s+samurai\b/g, 'blacksamurai')
    .replace(/\bsuper\s+gold\b/g, 'supergold')
    .replace(/\bsuper\s+red\b/g, 'superred')
    .replace(/\bdouble\s+tail\b/g, 'doubletail')
    .replace(/\bekor\s+ganda\b/g, 'doubletail')
    .replace(/\bekor\s+belah\b/g, 'doubletail')
    .replace(/\bhalf\s+moon\b/g, 'halfmoon')
    .replace(/\bcrown\s+tail\b/g, 'crowntail')
    .replace(/\bveil\s+tail\b/g, 'veiltail')
    .replace(/\bdumbo\s+ear\b/g, 'dumboear')
    .replace(/\bbig\s+ear\b/g, 'bigear')
    .replace(/\bkuping\s+gajah\b/g, 'dumboear');

  var tokens = norm.split(/\s+/).filter(Boolean);
  if (tokens.length === 0 || tokens.length > 8) return null;

  var tailType = null;
  var dumboFlag = null;
  var patternMod = null;
  var strainKey = null;
  var strainIdx = -1;
  var specialStrainId = null;
  var colorTokens = [];

  for (var i = 0; i < tokens.length; i++) {
    var rawTok = tokens[i];
    var cleanKey = rawTok.replace(/[^a-z0-9]/g, '');
    if (!cleanKey) continue;

    // Quick numbered preset 1..13 (e.g. `!ikan 1`, `!ikan 6 halfmoon`, `!ikan #2 dumbo`)
    if (strainIdx < 0 && !specialStrainId && /^[1-9]$|^1[0-3]$/.test(cleanKey)) {
      var numIdx = parseInt(cleanKey, 10) - 1;
      var mappedStrain = WC_AQ_NUMBERED_STRAINS[numIdx];
      if (mappedStrain) {
        if (Object.prototype.hasOwnProperty.call(WC_AQ_STRAIN_ALIASES, mappedStrain)) {
          strainIdx = WC_AQ_STRAIN_ALIASES[mappedStrain];
          strainKey = mappedStrain;
          continue;
        }
        if (Object.prototype.hasOwnProperty.call(WC_AQ_SPECIAL_STRAIN_ALIASES, mappedStrain)) {
          specialStrainId = WC_AQ_SPECIAL_STRAIN_ALIASES[mappedStrain];
          strainKey = mappedStrain;
          continue;
        }
      }
    }

    if (!tailType && Object.prototype.hasOwnProperty.call(WC_AQ_TAIL_ALIASES, cleanKey)) {
      tailType = WC_AQ_TAIL_ALIASES[cleanKey];
      continue;
    }
    if (dumboFlag === null && Object.prototype.hasOwnProperty.call(WC_AQ_DUMBO_ALIASES, cleanKey)) {
      dumboFlag = true;
      continue;
    }
    if (!patternMod && Object.prototype.hasOwnProperty.call(WC_AQ_PATTERN_ALIASES, cleanKey)) {
      patternMod = WC_AQ_PATTERN_ALIASES[cleanKey];
      continue;
    }
    if (strainIdx < 0 && !specialStrainId && Object.prototype.hasOwnProperty.call(WC_AQ_STRAIN_ALIASES, cleanKey)) {
      strainIdx = WC_AQ_STRAIN_ALIASES[cleanKey];
      strainKey = cleanKey;
      continue;
    }
    if (strainIdx < 0 && !specialStrainId && Object.prototype.hasOwnProperty.call(WC_AQ_SPECIAL_STRAIN_ALIASES, cleanKey)) {
      specialStrainId = WC_AQ_SPECIAL_STRAIN_ALIASES[cleanKey];
      strainKey = cleanKey;
      continue;
    }
    var resolvedColor = wcAqResolveSingleColorToken(rawTok);
    if (resolvedColor) {
      colorTokens.push({ raw: rawTok, spec: resolvedColor });
      continue;
    }
    // Unknown token -> ignore harmless filler words like "ekor" / "sirip" / "cupang", reject random chatter
    if (/^(?:ekor|sirip|ikan|cupang|warna|motif|corak|badan|buntut|tipe|model|bentuk)$/.test(cleanKey)) {
      continue;
    }
    return null;
  }

  if (colorTokens.length > 3) return null;
  var hasShapeOrPattern = !!(tailType || dumboFlag === true || patternMod);
  if (strainIdx < 0 && !specialStrainId && colorTokens.length === 0 && !hasShapeOrPattern) return null;

  var basePal = null;
  var baseName = '';
  var specParts = [];

  if (strainIdx >= 0) {
    basePal = wcAqClonePal(WC_AQ_BETTA_PALETTES[strainIdx]);
    baseName = basePal.name || strainKey;
    specParts.push(strainKey);
  } else if (specialStrainId && WC_AQ_SPECIAL_STRAINS[specialStrainId]) {
    basePal = wcAqClonePal(WC_AQ_SPECIAL_STRAINS[specialStrainId]);
    baseName = basePal.name || strainKey;
    specParts.push(strainKey);
  } else if (colorTokens.length > 0) {
    var isRim = (patternMod === 'rim');
    var c1 = colorTokens[0].spec;
    var c2 = colorTokens.length >= 2 ? colorTokens[1].spec : null;
    var c3 = colorTokens.length === 3 ? colorTokens[2].spec : null;
    var bodySpec = (isRim && !c2) ? WC_AQ_COLOR_MAP.putih : c1;
    var finSpec = (isRim && !c2) ? c1 : (c2 || c1);
    basePal = wcAqBuildPaletteFromColors(bodySpec, finSpec, isRim, c3);
    baseName = basePal.name;
    for (var ci = 0; ci < colorTokens.length; ci++) specParts.push(colorTokens[ci].raw);
    if (isRim) specParts.push('rim');
  } else {
    // Shape / pattern-only update (e.g. "!cupang serit" or "!cupang dumbo"): keep viewer's current color palette!
    basePal = fallbackPal ? wcAqClonePal(fallbackPal) : wcAqClonePal(WC_AQ_BETTA_PALETTES[1]);
    baseName = basePal.baseColorName || (basePal.name ? basePal.name.split(/\s+(?:Plakat|Halfmoon|Serit|Doubletail|Slayer|Dumbo|Dragon|Belang|Polos)\b/i)[0] : 'Cupang');
    if (fallbackPal && fallbackPal._colorSpec) specParts.push(fallbackPal._colorSpec);
  }

  // Preserve previous custom shape if viewer only changed color
  if (!tailType && colorTokens.length > 0 && fallbackPal && fallbackPal.isCustom && fallbackPal._customTail) {
    tailType = fallbackPal._customTail;
  }
  if (dumboFlag === null && colorTokens.length > 0 && fallbackPal && fallbackPal.isCustom && fallbackPal.dumbo) {
    dumboFlag = true;
  }

  var colorSpecOnly = specParts.join(' ');
  if (tailType) specParts.push(tailType);
  if (dumboFlag === true) specParts.push('dumbo');
  if (patternMod && patternMod !== 'rim') specParts.push(patternMod);
  else if (patternMod === 'rim' && colorTokens.length === 0) specParts.push('rim');

  var finalPal = wcAqApplyShapeAndPattern(basePal, tailType, dumboFlag, patternMod, baseName);
  finalPal.baseColorName = baseName;
  finalPal._colorSpec = colorSpecOnly;
  if (tailType) finalPal._customTail = tailType;

  return { action: 'set', spec: specParts.join(' ').trim(), pal: finalPal };
}

function wcAqPersistCustomStore() {
  try {
    var keys = Object.keys(wcAqCustomStore);
    if (keys.length > WC_AQ_CUSTOM_MAX_USERS) {
      keys.sort(function(a, b) {
        return ((wcAqCustomStore[a] && wcAqCustomStore[a].ts) || 0) - ((wcAqCustomStore[b] && wcAqCustomStore[b].ts) || 0);
      });
      var dropCount = keys.length - WC_AQ_CUSTOM_MAX_USERS;
      for (var i = 0; i < dropCount; i++) {
        delete wcAqCustomStore[keys[i]];
        delete wcAqCustomPalCache[keys[i]];
      }
    }
    localStorage.setItem(WC_AQ_CUSTOM_STORE_KEY, JSON.stringify(wcAqCustomStore));
  } catch (e) {}
}

function wcAqGetUserCustomPalette(userId) {
  if (!userId) return null;
  var key = String(userId).toLowerCase();
  if (Object.prototype.hasOwnProperty.call(wcAqCustomPalCache, key)) {
    return wcAqCustomPalCache[key];
  }
  var rec = wcAqCustomStore[key];
  if (!rec || !rec.spec) return null;
  var parsed = wcAqParseBettaSpec(rec.spec);
  if (parsed && parsed.action === 'set' && parsed.pal) {
    wcAqCustomPalCache[key] = parsed.pal;
    return parsed.pal;
  }
  return null;
}

var WC_AQ_CUSTOM_COOLDOWN_MS = 60000;
var wcAqCustomHelpCooldown = {};

function wcAqHandleCustomColorCommand(trimmed, userId, displayName, userData) {
  if (typeof wcAqHandleVipHostCommand === 'function' && wcAqHandleVipHostCommand(trimmed, userId, displayName, userData)) {
    return true;
  }
  var m = String(trimmed || '').match(/^!(?:cupang|warna|ikan|betta)(?:\s+(.*))?$/i);
  if (!m) return false;

  var key = String(userId || '').toLowerCase();
  var nowMs = Date.now();
  var args = (m[1] || '').trim();
  if (!args) {
    if (nowMs - (wcAqCustomHelpCooldown[key] || 0) >= 5000) {
      wcAqCustomHelpCooldown[key] = nowMs;
      wcAqSpawnFloatTag(WC_AQ_TANK.x + WC_AQ_TANK.w * 0.5, WC_AQ_WATER_TOP + 34, '!ikan ganti (acak) / !ikan 1-13 / !ikan ekor / !ikan merah biru', '#0f172a', '#fde047');
    }
    return true;
  }

  var isHostSender = (typeof wcAqIsHostUser === 'function') && wcAqIsHostUser(key, userData);
  var targetPlayer = wcPlayers.find(function(p) { return p.id === key && p.alive; });
  if (typeof wcAqTryHandleVipSelfSwitchCommand === 'function' && wcAqTryHandleVipSelfSwitchCommand(args, key, displayName, targetPlayer, userData)) {
    return true;
  }
  if (typeof wcAqTryHandleShowBettaCommand === 'function' && wcAqTryHandleShowBettaCommand(args, key, displayName, targetPlayer, userData)) {
    return true;
  }

  // Smart Cooldown-Free Reset (Option 1 aware!):
  // 1) If wearing a custom-tinted Contest/VIP 3D fish -> first `!ikan reset` restores its ORIGINAL Contest/VIP colors!
  // 2) Otherwise -> restores VIP Default (for VIP) or saved custom Betta (for Contest/Host) without wiping saved colors!
  var isVipMember = (typeof wcAqHasActiveVipMember === 'function') && wcAqHasActiveVipMember(key);
  var isVipBypassed = (typeof wcAqIsVipTempBypassed === 'function') && wcAqIsVipTempBypassed(key);
  var activeShowSpec = (typeof wcAqGetUserShowSpec === 'function') ? wcAqGetUserShowSpec(key, userData) : null;
  var hasShowTint = (typeof wcAqHasShowColorTint === 'function') && wcAqHasShowColorTint(key);
  if (/^(reset|default|hapus|clear|normal)$/i.test(args) && (activeShowSpec || (isVipMember && isVipBypassed))) {
    var rFxX = targetPlayer ? targetPlayer.x : (WC_AQ_TANK.x + WC_AQ_TANK.w * 0.5);
    var rFxY = targetPlayer ? targetPlayer.y : (WC_AQ_WATER_TOP + 42);
    var safeRDisp = (typeof sanitizeDisplayNickname === 'function')
      ? sanitizeDisplayNickname(displayName, key, { maxLen: 9, maxEmojis: 1 })
      : String(displayName || 'Pemain').slice(0, 9);

    if (activeShowSpec && !activeShowSpec.hostOnly && hasShowTint) {
      if (typeof wcAqClearShowColorTint === 'function') wcAqClearShowColorTint(key);
      var origSpec = (typeof wcAqGetUserShowSpec === 'function') ? wcAqGetUserShowSpec(key, userData) : activeShowSpec;
      if (origSpec && typeof wcAqApplyShowEffects === 'function') {
        var origLabel = origSpec.isVipDefault ? ('WARNA ASLI VIP!') : ('WARNA ASLI: ' + origSpec.shortLabel + '!');
        wcAqApplyShowEffects(origSpec, targetPlayer, targetPlayer ? origLabel : (safeRDisp + ' · ASLI'), rFxX, rFxY);
      }
      return true;
    }

    if (isVipMember) {
      if (typeof wcAqClearUserShowBetta === 'function') wcAqClearUserShowBetta(key, userData);
      if (typeof wcAqClearShowColorTint === 'function') wcAqClearShowColorTint(key);
      if (typeof wcAqSetVipTempBypass === 'function') wcAqSetVipTempBypass(key, false);
      var vipDef = (typeof wcAqGetVipBettaSpec === 'function') ? wcAqGetVipBettaSpec(key) : null;
      if (vipDef && typeof wcAqApplyShowEffects === 'function') {
        wcAqApplyShowEffects(vipDef, targetPlayer, targetPlayer ? 'KEMBALI KE VIP!' : (safeRDisp + ' · VIP'), rFxX, rFxY);
      }
      return true;
    }

    if (typeof wcAqClearUserShowBetta === 'function') wcAqClearUserShowBetta(key, userData);
    if (typeof wcAqClearShowColorTint === 'function') wcAqClearShowColorTint(key);
    var savedCustomPal = wcAqGetUserCustomPalette(key);
    if (savedCustomPal) {
      var rBg = savedCustomPal.finBase || '#0f172a';
      var rRgb = wcAqHexToRgb(rBg);
      var rFg = (rRgb.r * 0.299 + rRgb.g * 0.587 + rRgb.b * 0.114) > 165 ? '#0f172a' : '#ffffff';
      if (targetPlayer) {
        targetPlayer.popScale = 1.22;
        wcAqSpawnSplash(rFxX, rFxY, savedCustomPal.finMid || '#38bdf8', 12, false);
        wcAqSpawnFloatTag(rFxX, rFxY - (targetPlayer.r || 15) - 10, 'KEMBALI KE CUSTOM!', rBg, rFg);
      } else {
        wcAqSpawnFloatTag(rFxX, rFxY, safeRDisp + ' · CUSTOM', rBg, rFg);
      }
    } else {
      if (targetPlayer) {
        targetPlayer.popScale = 1.20;
        wcAqSpawnSplash(rFxX, rFxY, '#bae6fd', 10, false);
        wcAqSpawnFloatTag(rFxX, rFxY - (targetPlayer.r || 15) - 10, 'WARNA ACAK!', '#0284c7', '#ffffff');
      } else {
        wcAqSpawnFloatTag(rFxX, rFxY, safeRDisp + ' · ACAK', '#0284c7', '#ffffff');
      }
    }
    if (window.sounds && typeof window.sounds.playKey === 'function') window.sounds.playKey();
    return true;
  }

  var lastCmd = wcAqCustomCmdCooldown[key] || 0;
  if (!isHostSender && (nowMs - lastCmd < WC_AQ_CUSTOM_COOLDOWN_MS)) return true;

  var currentPal = wcAqGetUserCustomPalette(key) || (targetPlayer ? wcAqGetBettaPalette(targetPlayer, 0) : WC_AQ_BETTA_PALETTES[wcAqHashId(key) % WC_AQ_BETTA_PALETTES.length]);
  var parsed = wcAqParseBettaSpec(args, currentPal);
  if (!parsed) return true;

  wcAqCustomCmdCooldown[key] = nowMs;
  var fxX = targetPlayer ? targetPlayer.x : (WC_AQ_TANK.x + WC_AQ_TANK.w * 0.5);
  var fxY = targetPlayer ? targetPlayer.y : (WC_AQ_WATER_TOP + 42);

  if (parsed.action === 'reset') {
    delete wcAqCustomStore[key];
    delete wcAqCustomPalCache[key];
    if (typeof wcAqClearUserShowBetta === 'function') wcAqClearUserShowBetta(key, userData);
    wcAqPersistCustomStore();
    if (targetPlayer) {
      targetPlayer.popScale = 1.20;
      wcAqSpawnSplash(fxX, fxY, '#bae6fd', 10, false);
      wcAqSpawnFloatTag(fxX, fxY - (targetPlayer.r || 15) - 10, 'WARNA ACAK!', '#0284c7', '#ffffff');
    } else {
      var safeTagDisp = (typeof sanitizeDisplayNickname === 'function')
        ? sanitizeDisplayNickname(displayName, key, { maxLen: 10, maxEmojis: 1 })
        : displayName.slice(0, 10);
      wcAqSpawnFloatTag(fxX, fxY, safeTagDisp + ' · ACAK', '#0284c7', '#ffffff');
    }
    if (window.sounds && typeof window.sounds.playKey === 'function') window.sounds.playKey();
    return true;
  }

  wcAqCustomStore[key] = { spec: parsed.spec, ts: nowMs };
  wcAqCustomPalCache[key] = parsed.pal;
  var keepSpecial3DForm = !!(activeShowSpec && !activeShowSpec.hostOnly);
  if (keepSpecial3DForm && typeof wcAqSetShowColorTint === 'function') {
    // Option 1: recolor the active Contest Betta or VIP 3D Fish WITHOUT losing its 3D form, shimmer, or Clash attacks!
    wcAqSetShowColorTint(key, parsed.pal);
  } else {
    if (typeof wcAqClearShowColorTint === 'function') wcAqClearShowColorTint(key);
    if (typeof wcAqClearUserShowBetta === 'function') wcAqClearUserShowBetta(key, userData);
    if (isVipMember && typeof wcAqSetVipTempBypass === 'function') wcAqSetVipTempBypass(key, true);
  }
  wcAqPersistCustomStore();

  var pal = parsed.pal;
  var tagBg = pal.finBase || '#0f172a';
  var bgRgb = wcAqHexToRgb(tagBg);
  var bgLum = bgRgb.r * 0.299 + bgRgb.g * 0.587 + bgRgb.b * 0.114;
  var tagFg = bgLum > 165 ? '#0f172a' : '#ffffff';
  var colorTagTxt = keepSpecial3DForm
    ? (activeShowSpec.shortLabel + ' · ' + pal.name.toUpperCase() + '!')
    : (pal.name.toUpperCase() + '!');

  if (targetPlayer) {
    targetPlayer.popScale = 1.25;
    wcAqSpawnSplash(fxX, fxY, pal.finMid, 12, false);
    wcAqState.rings.push({ x: fxX, y: fxY, r: 6, maxR: 34, alpha: 0.9, color: pal.finTip, lw: 2.0 });
    wcAqSpawnFloatTag(fxX, fxY - (targetPlayer.r || 15) - 10, colorTagTxt, tagBg, tagFg);
  } else {
    var safeTagDisp2 = (typeof sanitizeDisplayNickname === 'function')
      ? sanitizeDisplayNickname(displayName, key, { maxLen: 9, maxEmojis: 1 })
      : displayName.slice(0, 9);
    wcAqSpawnFloatTag(fxX, fxY, safeTagDisp2 + ': ' + colorTagTxt, tagBg, tagFg);
  }
  if (window.sounds && typeof window.sounds.playWordClashAquariumSafe === 'function') {
    window.sounds.playWordClashAquariumSafe();
  } else if (window.sounds && typeof window.sounds.playKey === 'function') {
    window.sounds.playKey();
  }
  return true;
}

var WC_AQ_PEBBLES = [
  { fx: 0.14, dy: 9.5,  rx: 12.5, ry: 5.6, rot: -0.08, tone: 'basalt' },
  { fx: 0.19, dy: 12.5, rx: 7.5,  ry: 3.8, rot:  0.14, tone: 'warm'   },
  { fx: 0.30, dy: 13.0, rx: 9.2,  ry: 4.3, rot: -0.06, tone: 'slate'  },
  { fx: 0.34, dy: 14.5, rx: 5.5,  ry: 2.9, rot:  0.10, tone: 'quartz' },
  { fx: 0.51, dy: 10.0, rx: 15.5, ry: 6.4, rot:  0.04, tone: 'olive'  },
  { fx: 0.57, dy: 13.5, rx: 8.4,  ry: 4.1, rot: -0.12, tone: 'warm'   },
  { fx: 0.76, dy: 10.5, rx: 13.5, ry: 5.8, rot: -0.05, tone: 'basalt' },
  { fx: 0.82, dy: 13.8, rx: 7.0,  ry: 3.5, rot:  0.16, tone: 'quartz' },
  { fx: 0.91, dy: 11.5, rx: 10.8, ry: 4.9, rot: -0.09, tone: 'slate'  }
];

var WC_AQ_SAND_GRAINS = (function() {
  var arr = [];
  for (var i = 0; i < 72; i++) {
    arr.push({
      fx: ((i * 73 + 19) % 980) / 1000 + 0.01,
      dy: ((i * 41 + 7) % 19) + 1.5,
      r: (i % 5 === 0) ? 1.35 : ((i % 2 === 0) ? 0.95 : 0.7),
      bright: (i % 3 === 0),
      warm: (i % 4 === 0)
    });
  }
  return arr;
})();

function wcAqDrawRiverPebble(ctx, x, y, rx, ry, rot, tone, isLightTheme) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot || 0);

  // Soft contact shadow embedding the stone into the sandbed
  ctx.beginPath();
  ctx.ellipse(0.6, ry * 0.42, rx * 1.06, ry * 0.72, 0, 0, Math.PI * 2);
  ctx.fillStyle = isLightTheme ? 'rgba(66, 48, 30, 0.24)' : 'rgba(4, 9, 15, 0.48)';
  ctx.fill();

  // Slightly asymmetric organic river-stone silhouette
  ctx.beginPath();
  ctx.moveTo(-rx, ry * 0.10);
  ctx.bezierCurveTo(-rx * 0.96, -ry * 0.88, -rx * 0.22, -ry * 1.08, rx * 0.22, -ry * 0.96);
  ctx.bezierCurveTo(rx * 0.88, -ry * 0.82, rx * 1.04, -ry * 0.14, rx * 0.96, ry * 0.28);
  ctx.bezierCurveTo(rx * 0.84, ry * 0.86, -rx * 0.78, ry * 0.90, -rx, ry * 0.10);
  ctx.closePath();

  var pal;
  if (isLightTheme) {
    pal = tone === 'warm'   ? ['#b59876', '#8a6f52', '#5b4632']
        : tone === 'quartz' ? ['#ddd0bc', '#b7a58c', '#82715b']
        : tone === 'olive'  ? ['#9e9b82', '#73715b', '#4b4939']
        : tone === 'slate'  ? ['#9aa19e', '#6f7774', '#484f4d']
        :                     ['#8a8278', '#615950', '#3d3730'];
  } else {
    pal = tone === 'warm'   ? ['#7a6856', '#4d4136', '#28211b']
        : tone === 'quartz' ? ['#8d989f', '#5b666e', '#323a40']
        : tone === 'olive'  ? ['#5b6c63', '#394640', '#1f2825']
        : tone === 'slate'  ? ['#6d7f8c', '#43515c', '#242e36']
        :                     ['#55636e', '#333e47', '#1a2128'];
  }
  var g = ctx.createRadialGradient(-rx * 0.30, -ry * 0.42, rx * 0.12, 0, ry * 0.1, rx * 1.15);
  g.addColorStop(0, pal[0]);
  g.addColorStop(0.55, pal[1]);
  g.addColorStop(1, pal[2]);
  ctx.fillStyle = g;
  ctx.fill();

  // Subtle wet underwater sheen along upper ridge
  ctx.beginPath();
  ctx.ellipse(-rx * 0.24, -ry * 0.36, rx * 0.42, ry * 0.20, -0.18, 0, Math.PI * 2);
  ctx.fillStyle = isLightTheme ? 'rgba(255, 252, 245, 0.26)' : 'rgba(203, 232, 246, 0.14)';
  ctx.fill();

  ctx.restore();
}

function wcAqIsMiniGameActive() {
  if (typeof document === 'undefined' || !document.getElementById) return false;
  var cont = document.getElementById('wordClashContainer');
  return !!(cont && (cont.classList.contains('has-mini-w500') || cont.classList.contains('has-mini-w500-c')));
}

function wcAqComputeCrowdScale(aliveCount, bigFishCount, isMiniActive) {
  var alive = Math.max(0, Number(aliveCount) || 0);
  var big = Math.max(0, Number(bigFishCount) || 0);
  var load = alive + big * 1.15 + (isMiniActive ? 5.0 : 0);
  if (load <= 8) return 1.0;
  var t = Math.min(1, (load - 8) / 38);
  // Smooth ease-out curve from 1.00 down to 0.58 so fish stay sharp on 480p-720p mobile
  var eased = 1 - Math.pow(1 - t, 1.35);
  return Math.max(0.58, Math.min(1.0, 1.0 - eased * 0.42));
}

function wcAqComputeDividerRatio(safeCount, unsafeCount, isActiveRound) {
  if (!isActiveRound) return 0.42;
  var s = Math.max(0, Number(safeCount) || 0);
  var u = Math.max(0, Number(unsafeCount) || 0);
  var total = s + u;
  if (total <= 0) return 0.42;
  var safeFrac = s / total;
  return Math.max(0.30, Math.min(0.62, 0.28 + safeFrac * 0.36));
}

function wcAqGetFishDepth(pl, aliveCount, isKingPlayer) {
  var cnt = (typeof aliveCount === 'number') ? aliveCount : (Array.isArray(wcPlayers) ? wcPlayers.length : 0);
  if (cnt < 14 || !pl) return 1.0;
  var h = (wcAqHashId(pl.id || pl.name) % 1000) / 1000;
  var hasShow = !!(pl.id && typeof wcAqGetUserShowSpec === 'function' && wcAqGetUserShowSpec(pl.id, pl));
  // VIP/Show-Grade & King bias toward foreground so hero fish stay crisp up front
  if (isKingPlayer || hasShow) {
    return 0.95 + h * 0.05;
  }
  return 0.87 + h * 0.13;
}

function wcAqSyncTankBounds() {
  var cssW = wcCanvasCssW || WC_CANVAS_W;
  var cssH = wcCanvasCssH || WC_CANVAS_H;
  var aspect = (cssW >= 100 && cssH >= 100) ? (cssW / cssH) : 1;
  aspect = Math.max(0.95, Math.min(2.25, aspect));
  var logicalW = Math.round(WC_CANVAS_H * Math.max(1.0, aspect));
  var isMini = !!(wcAqState && wcAqState.miniCompact);
  var waterPad = isMini ? 15 : 19;
  var sandPad = isMini ? 14 : 18;
  var divRatio = (wcAqState && typeof wcAqState.dividerRatio === 'number') ? wcAqState.dividerRatio : 0.42;
  WC_AQ_TANK.x = 3;
  WC_AQ_TANK.y = 4;
  WC_AQ_TANK.w = logicalW - 6;
  WC_AQ_TANK.h = WC_CANVAS_H - 8;
  WC_AQ_TANK.r = 14;
  WC_AQ_WATER_TOP = WC_AQ_TANK.y + waterPad;
  WC_AQ_SAND_Y = WC_AQ_TANK.y + WC_AQ_TANK.h - sandPad;
  WC_AQ_DIVIDER_Y = WC_AQ_WATER_TOP + (WC_AQ_SAND_Y - WC_AQ_WATER_TOP) * divRatio;
  WC_AQ_AIRSTONE_X = WC_AQ_TANK.x + 26;
  WC_AQ_AIRSTONE_Y = WC_AQ_SAND_Y + 3;
  return logicalW;
}

function wcAqGetFishRadius(baseRad) {
  var cs = (wcAqState && typeof wcAqState.crowdScale === 'number') ? wcAqState.crowdScale : 1.0;
  return Math.max(7.8, Math.min(20.5, (baseRad || 16) * 0.88 * cs));
}

var wcAqState = {
  inited: false,
  bubbles: [],
  fxBubbles: [],
  splashes: [],
  rings: [],
  scuffles: [],
  shimmers: [],
  floatTags: [],
  surfaceWaves: [],
  koGhosts: [],
  projectiles: [],
  beams: [],
  inkClouds: [],
  banner: null,
  dividerLift: 0,
  dividerRatio: 0.42,
  crowdScale: 1.0,
  miniCompact: false,
  hitStop: 0,
  flashAlpha: 0,
  shake: 0,
  surfaceSlosh: 0,
  biteTagIdx: 0,
  aeratorAcc: 0
};

function wcIsAquariumTheme() {
  return (wcSettings.arenaTheme === 'aquarium') && (typeof wcIsTeamWarActive !== 'function' || !wcIsTeamWarActive());
}

function wcAqGetTier(streak) {
  var s = Number(streak) || 0;
  if (s >= 5) return 5;
  if (s >= 4) return 4;
  if (s >= 3) return 3;
  if (s >= 2) return 2;
  if (s >= 1) return 1;
  return 0;
}

function wcAqHashId(idStr) {
  var s = String(idStr || 'p');
  var h = 0;
  for (var i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function wcAqGetBettaPalette(pl, streak) {
  var customPal = wcAqGetUserCustomPalette(pl && pl.id);
  if (customPal) return customPal;
  var tier = wcAqGetTier(streak);
  if (tier >= 1 && WC_AQ_TIER_META[tier]) return WC_AQ_TIER_META[tier].pal;
  var idx = wcAqHashId(pl && (pl.id || pl.name)) % WC_AQ_BETTA_PALETTES.length;
  return WC_AQ_BETTA_PALETTES[idx];
}

function wcAqEnsureInited() {
  if (wcAqState.inited) return;
  wcAqState.inited = true;
  wcAqState.bubbles = [];
  for (var i = 0; i < 14; i++) {
    wcAqState.bubbles.push({
      x: WC_AQ_AIRSTONE_X + (Math.random() - 0.5) * 14,
      y: WC_AQ_WATER_TOP + Math.random() * (WC_AQ_SAND_Y - WC_AQ_WATER_TOP),
      r: 1.3 + Math.random() * 2.4,
      vy: -(22 + Math.random() * 22),
      vx: (Math.random() - 0.35) * 7,
      ph: Math.random() * Math.PI * 2,
      alpha: 0.28 + Math.random() * 0.40
    });
  }
}

function wcAqResetTransientFx(clearGhosts) {
  wcAqState.fxBubbles = [];
  wcAqState.splashes = [];
  wcAqState.rings = [];
  wcAqState.scuffles = [];
  wcAqState.shimmers = [];
  wcAqState.floatTags = [];
  wcAqState.surfaceWaves = [];
  wcAqState.projectiles = [];
  wcAqState.beams = [];
  wcAqState.inkClouds = [];
  wcAqState.banner = null;
  wcAqState.dividerLift = 0;
  wcAqState.hitStop = 0;
  wcAqState.flashAlpha = 0;
  wcAqState.shake = 0;
  wcAqState.surfaceSlosh = 0;
  if (clearGhosts) wcAqState.koGhosts = [];
}

function wcAqSpawnVipProjectile(hunter, victim, kind, onImpact) {
  if (!hunter || !victim) return;
  if (wcAqState.projectiles.length >= 16) wcAqState.projectiles.shift();
  var fr = wcAqGetFishRadius(hunter.r || 15);
  var facing = (victim.x >= hunter.x) ? 1 : -1;
  var x0 = hunter.x + facing * (kind === 'fireball' ? fr * 1.48 : fr * 0.90);
  var y0 = hunter.y + (kind === 'fireball' ? -1 : 2);
  wcAqState.projectiles.push({
    kind: kind || 'fireball',
    hunter: hunter,
    target: victim,
    x0: x0,
    y0: y0,
    x: x0,
    y: y0,
    tx: victim.x,
    ty: victim.y,
    age: 0,
    ttl: kind === 'fireball' ? 0.19 : 0.17,
    trail: [{ x: x0, y: y0 }],
    onImpact: (typeof onImpact === 'function') ? onImpact : null
  });
}

function wcAqSpawnVipFlameBreath(hunter, victim) {
  if (!hunter || !victim) return;
  if (wcAqState.beams.length >= 8) wcAqState.beams.shift();
  var fr = wcAqGetFishRadius(hunter.r || 15);
  var facing = (victim.x >= hunter.x) ? 1 : -1;
  var x0 = hunter.x + facing * fr * 1.38;
  var y0 = hunter.y;
  wcAqState.beams.push({
    kind: 'dragon_breath',
    hunter: hunter,
    facing: facing,
    x0: x0,
    y0: y0,
    tx: victim.x,
    ty: victim.y,
    age: 0,
    ttl: 0.42
  });
}

function wcAqSpawnVipInkCloud(x, y, isBig) {
  if (wcAqState.inkClouds.length >= 12) wcAqState.inkClouds.shift();
  var puffs = [];
  var cnt = isBig ? 8 : 5;
  for (var i = 0; i < cnt; i++) {
    var a = (i / cnt) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
    var d = (isBig ? 14 : 9) * (0.45 + Math.random() * 0.75);
    puffs.push({
      ox: Math.cos(a) * d,
      oy: Math.sin(a) * d,
      r: (isBig ? 12 : 8.5) * (0.72 + Math.random() * 0.48)
    });
  }
  wcAqState.inkClouds.push({
    x: x,
    y: y,
    isBig: !!isBig,
    puffs: puffs,
    age: 0,
    ttl: isBig ? 0.72 : 0.52,
    rot: Math.random() * Math.PI * 2
  });
}

function wcAqSpawnScuffle(x, y, color, isBig) {
  if (wcAqState.scuffles.length > 10) wcAqState.scuffles.shift();
  wcAqState.scuffles.push({
    x: x,
    y: y,
    r: isBig ? 34 : 23,
    color: color || '#fbbf24',
    isBig: !!isBig,
    age: 0,
    ttl: isBig ? 0.52 : 0.40,
    rot: Math.random() * Math.PI * 2
  });
}

function wcAqRoundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wcAqDrawDiamondSparkle(ctx, x, y, size, alpha, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.18, -size * 0.18, size, 0);
  ctx.quadraticCurveTo(size * 0.18, size * 0.18, 0, size);
  ctx.quadraticCurveTo(-size * 0.18, size * 0.18, -size, 0);
  ctx.quadraticCurveTo(-size * 0.18, -size * 0.18, 0, -size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function wcAqDrawDizzyStars(ctx, cx, cy, r, now) {
  ctx.save();
  ctx.translate(cx, cy);
  for (var i = 0; i < 3; i++) {
    var ang = now * 0.0065 + (i * Math.PI * 2) / 3;
    var sx = Math.cos(ang) * (r * 0.85);
    var sy = Math.sin(ang) * (r * 0.30);
    wcAqDrawDiamondSparkle(ctx, sx, sy, 4.0, 0.95, i % 2 === 0 ? '#fbbf24' : '#ffffff');
  }
  ctx.restore();
}

function wcAqSpawnSplash(x, y, color, count, big) {
  var isLowP = document.body.classList.contains('low-power-mode');
  wcAqState.rings.push({ x: x, y: y, r: 7, maxR: big ? 54 : 36, alpha: 0.90, color: color, lw: big ? 2.6 : 1.8 });
  if (big) {
    wcAqState.rings.push({ x: x, y: y, r: 4, maxR: 34, alpha: 0.95, color: '#ffffff', lw: 1.8 });
  }
  var n = isLowP ? Math.ceil(count * 0.4) : count;
  for (var i = 0; i < n; i++) {
    var ang = (Math.PI * 2 * i) / Math.max(1, n) + (Math.random() - 0.5) * 0.45;
    var spd = (big ? 48 : 30) + Math.random() * (big ? 82 : 52);
    wcAqState.splashes.push({
      x: x, y: y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      r: (big ? 2.2 : 1.6) + Math.random() * 2.2,
      life: 0.48 + Math.random() * 0.28,
      maxLife: 0.74,
      color: (i % 3 === 0) ? '#ffffff' : color
    });
  }
  var bCount = isLowP ? 2 : (big ? 6 : 3);
  for (var bi = 0; bi < bCount; bi++) {
    wcAqState.fxBubbles.push({
      x: x + (Math.random() - 0.5) * 18,
      y: y + (Math.random() - 0.5) * 14,
      vx: (Math.random() - 0.5) * 20,
      vy: -(32 + Math.random() * 34),
      r: 1.5 + Math.random() * 2.6,
      life: 1.1 + Math.random() * 0.65,
      maxLife: 1.75,
      tint: color
    });
  }
}

function wcAqSpawnFloatTag(x, y, text, bg, fg) {
  if (wcAqState.floatTags.length > 16) wcAqState.floatTags.shift();
  wcAqState.floatTags.push({ x: x, y: y, vy: -32, text: text, bg: bg, fg: fg, age: 0, ttl: 1.15 });
}

function wcAqSpawnDividerCurtain() {
  var isLowP = document.body.classList.contains('low-power-mode');
  var cnt = isLowP ? 10 : 26;
  for (var i = 0; i < cnt; i++) {
    wcAqState.fxBubbles.push({
      x: WC_AQ_TANK.x + 14 + (i / cnt) * (WC_AQ_TANK.w - 28) + (Math.random() - 0.5) * 8,
      y: WC_AQ_DIVIDER_Y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 18,
      vy: -(36 + Math.random() * 44),
      r: 1.5 + Math.random() * 2.9,
      life: 0.8 + Math.random() * 0.65,
      maxLife: 1.45,
      tint: '#bae6fd'
    });
  }
}

function wcAqSpawnKoGhost(loser, streak) {
  if (!loser) return;
  if (wcAqState.koGhosts.length > 12) wcAqState.koGhosts.shift();
  wcAqState.koGhosts.push({
    id: loser.id,
    x: loser.x,
    y: loser.y,
    r: Math.max(10, Math.min(16, (loser.r || 14) * 0.72)),
    facing: loser.aqFacing || 1,
    av: loser.av,
    pal: wcAqGetBettaPalette(loser, streak),
    tier: wcAqGetTier(streak),
    age: 0,
    ttl: 2.4,
    phase: Math.random() * Math.PI * 2
  });
}

function wcAqClampPlayersToCircle() {
  for (var i = 0; i < wcPlayers.length; i++) {
    var p = wcPlayers[i];
    if (!p || !p.alive) continue;
    var dx = p.x - WC_CX;
    var dy = p.y - WC_CY;
    var d = Math.hypot(dx, dy);
    var maxD = Math.max(20, WC_ARENA_R - (p.r || 16) - 8);
    if (d > maxD && d > 0.01) {
      p.x = WC_CX + (dx / d) * maxD;
      p.y = WC_CY + (dy / d) * maxD;
    }
  }
}

function wcAqClampPlayersToTank() {
  wcAqEnsureInited();
  wcAqSyncTankBounds();
  var useDiv = (wcPhase === 'playing' || wcPhase === 'lag_grace');
  for (var i = 0; i < wcPlayers.length; i++) {
    var p = wcPlayers[i];
    if (!p || !p.alive) continue;
    var fr = wcAqGetFishRadius(p.r || 15);
    var padX = fr + 13;
    var minY = WC_AQ_WATER_TOP + fr + 7;
    var maxY = WC_AQ_SAND_Y - fr - 11;
    if (useDiv) {
      if (p.safe && p.aqInSafeZone) maxY = WC_AQ_DIVIDER_Y - fr - 9;
      else if (!p.safe && p.aqInLowerZone) minY = WC_AQ_DIVIDER_Y + fr + 9;
    }
    p.x = Math.max(WC_AQ_TANK.x + padX, Math.min(WC_AQ_TANK.x + WC_AQ_TANK.w - padX, p.x));
    p.y = Math.max(minY, Math.min(maxY, p.y));
  }
}

function wcAqStepFx(dt, now, isLowPower, noAnim, isWarn, isClash) {
  wcAqEnsureInited();
  if (wcAqState.flashAlpha > 0) wcAqState.flashAlpha = Math.max(0, wcAqState.flashAlpha - dt * 4.5);
  if (wcAqState.banner) {
    wcAqState.banner.age += dt;
    if (wcAqState.banner.age >= wcAqState.banner.ttl) wcAqState.banner = null;
  }
  if (wcAqState.shake > 0.1) wcAqState.shake *= 0.87;
  else wcAqState.shake = 0;
  if (wcAqState.surfaceSlosh > 0.08) wcAqState.surfaceSlosh *= 0.92;
  else wcAqState.surfaceSlosh = 0;
  for (var sci = wcAqState.scuffles.length - 1; sci >= 0; sci--) {
    var sc = wcAqState.scuffles[sci];
    sc.age += dt;
    sc.rot += dt * (sc.isBig ? 13 : 10);
    if (sc.age >= sc.ttl) wcAqState.scuffles.splice(sci, 1);
  }

  // Update VIP Clash Projectiles (Dragon Fireball & Squid Ink Blast)
  for (var pri = wcAqState.projectiles.length - 1; pri >= 0; pri--) {
    var pr = wcAqState.projectiles[pri];
    if (!isClash) {
      wcAqState.projectiles.splice(pri, 1);
      continue;
    }
    pr.age += dt;
    if (pr.target && pr.target.alive) {
      pr.tx = pr.target.x;
      pr.ty = pr.target.y;
    }
    var pu = Math.min(1, pr.age / Math.max(0.05, pr.ttl));
    var ease = pu < 0.5 ? (2 * pu * pu) : (1 - Math.pow(-2 * pu + 2, 2) * 0.5);
    var arcLift = Math.sin(pu * Math.PI) * (pr.kind === 'fireball' ? 11 : 6);
    pr.x = pr.x0 + (pr.tx - pr.x0) * ease;
    pr.y = pr.y0 + (pr.ty - pr.y0) * ease - arcLift;
    pr.trail.push({ x: pr.x, y: pr.y });
    if (pr.trail.length > 7) pr.trail.shift();
    if (pu >= 1) {
      wcAqState.projectiles.splice(pri, 1);
      if (pr.onImpact && pr.target && pr.target.alive) {
        try { pr.onImpact(pr.target, pr.hunter, pr.x, pr.y); } catch (e) {}
      }
    }
  }

  // Update VIP Dragon Fire Breath Beams
  for (var bmi = wcAqState.beams.length - 1; bmi >= 0; bmi--) {
    var bm = wcAqState.beams[bmi];
    bm.age += dt;
    if (bm.hunter && bm.hunter.alive) {
      var bfr = wcAqGetFishRadius(bm.hunter.r || 15);
      bm.x0 = bm.hunter.x + bm.facing * bfr * 1.38;
      bm.y0 = bm.hunter.y;
    }
    if (bm.age >= bm.ttl) wcAqState.beams.splice(bmi, 1);
  }

  // Update VIP Squid Ink Clouds
  for (var iki = wcAqState.inkClouds.length - 1; iki >= 0; iki--) {
    var ik = wcAqState.inkClouds[iki];
    ik.age += dt;
    ik.rot += dt * 1.8;
    if (ik.age >= ik.ttl) wcAqState.inkClouds.splice(iki, 1);
  }

  var isDivActivePhase = (typeof wcPhase === 'string') && (wcPhase === 'playing' || wcPhase === 'lag_grace');
  var targetLift = (isClash || !isDivActivePhase) ? 1 : 0;
  wcAqState.dividerLift += (targetLift - wcAqState.dividerLift) * (noAnim ? 1 : Math.min(1, dt * 5.2));

  // Smooth Crowd-Aware Auto-Zoom & Elastic Safe/Unsafe Divider
  wcAqState.miniCompact = wcAqIsMiniGameActive();
  var aqAliveCnt = 0, aqSafeCnt = 0, aqUnsafeCnt = 0, aqBigCnt = 0;
  if (Array.isArray(wcPlayers)) {
    for (var aci = 0; aci < wcPlayers.length; aci++) {
      var acp = wcPlayers[aci];
      if (!acp || !acp.alive) continue;
      aqAliveCnt++;
      if (acp.safe) aqSafeCnt++;
      else aqUnsafeCnt++;
      if (acp.id && typeof wcAqGetUserShowSpec === 'function' && wcAqGetUserShowSpec(acp.id, acp)) {
        aqBigCnt++;
      }
    }
  }
  var targetCrowdScale = wcAqComputeCrowdScale(aqAliveCnt, aqBigCnt, wcAqState.miniCompact);
  var targetDivRatio = wcAqComputeDividerRatio(aqSafeCnt, aqUnsafeCnt, isDivActivePhase);
  wcAqState.crowdScale += (targetCrowdScale - wcAqState.crowdScale) * (noAnim ? 1 : Math.min(1, dt * 3.2));
  wcAqState.dividerRatio += (targetDivRatio - wcAqState.dividerRatio) * (noAnim ? 1 : Math.min(1, dt * 2.4));

  if (!noAnim) {
    var aeroRate = isLowPower ? 2.0 : (isClash ? 11 : (isWarn ? 8.5 : 4.2));
    wcAqState.aeratorAcc += dt * aeroRate;
    while (wcAqState.aeratorAcc >= 1) {
      wcAqState.aeratorAcc -= 1;
      if (wcAqState.fxBubbles.length < (isLowPower ? 24 : 72)) {
        wcAqState.fxBubbles.push({
          x: WC_AQ_AIRSTONE_X + (Math.random() - 0.5) * 14,
          y: WC_AQ_AIRSTONE_Y - 2,
          vx: (Math.random() - 0.35) * 10,
          vy: -(34 + Math.random() * (isWarn || isClash ? 36 : 22)),
          r: 1.2 + Math.random() * 2.3,
          life: 4.2,
          maxLife: 4.2,
          tint: '#bae6fd'
        });
      }
    }
    var speedBoost = isWarn ? 1.6 : (isClash ? 1.95 : 1.0);
    for (var bi = 0; bi < wcAqState.bubbles.length; bi++) {
      var b = wcAqState.bubbles[bi];
      b.y += b.vy * speedBoost * dt;
      b.x += (b.vx + Math.sin(now * 0.0025 + b.ph) * 8) * dt;
      if (b.y < WC_AQ_WATER_TOP + 3) {
        b.y = WC_AQ_SAND_Y - 2;
        b.x = WC_AQ_AIRSTONE_X + (Math.random() - 0.5) * 16;
      }
    }
  }

  for (var fi = wcAqState.fxBubbles.length - 1; fi >= 0; fi--) {
    var fb = wcAqState.fxBubbles[fi];
    fb.x += (fb.vx + Math.sin(now * 0.004 + fi) * 7) * dt;
    fb.y += fb.vy * dt;
    fb.vx *= 0.96;
    fb.life -= dt;
    if (fb.life <= 0 || fb.y < WC_AQ_WATER_TOP + 2) {
      if (fb.y < WC_AQ_WATER_TOP + 2 && fb.r > 2.1 && !isLowPower && !noAnim && wcAqState.surfaceWaves.length < 14) {
        wcAqState.surfaceWaves.push({ x: fb.x, age: 0, ttl: 0.45 });
      }
      wcAqState.fxBubbles.splice(fi, 1);
    }
  }
  for (var swi = wcAqState.surfaceWaves.length - 1; swi >= 0; swi--) {
    wcAqState.surfaceWaves[swi].age += dt;
    if (wcAqState.surfaceWaves[swi].age >= wcAqState.surfaceWaves[swi].ttl) wcAqState.surfaceWaves.splice(swi, 1);
  }
  for (var spi = wcAqState.splashes.length - 1; spi >= 0; spi--) {
    var sp = wcAqState.splashes[spi];
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vx *= 0.92;
    sp.vy *= 0.92;
    sp.life -= dt;
    if (sp.life <= 0) wcAqState.splashes.splice(spi, 1);
  }
  for (var rgi = wcAqState.rings.length - 1; rgi >= 0; rgi--) {
    var rg = wcAqState.rings[rgi];
    rg.r += 82 * dt;
    rg.alpha -= 1.65 * dt;
    if (rg.alpha <= 0 || rg.r >= rg.maxR) wcAqState.rings.splice(rgi, 1);
  }
  for (var smi = wcAqState.shimmers.length - 1; smi >= 0; smi--) {
    var sm = wcAqState.shimmers[smi];
    sm.x += sm.vx * dt;
    sm.y += sm.vy * dt;
    sm.life -= dt;
    if (sm.life <= 0) wcAqState.shimmers.splice(smi, 1);
  }
  for (var fti = wcAqState.floatTags.length - 1; fti >= 0; fti--) {
    var ft = wcAqState.floatTags[fti];
    ft.y += ft.vy * dt;
    ft.vy *= 0.94;
    ft.age += dt;
    if (ft.age >= ft.ttl) wcAqState.floatTags.splice(fti, 1);
  }
  for (var gi = wcAqState.koGhosts.length - 1; gi >= 0; gi--) {
    var gh = wcAqState.koGhosts[gi];
    gh.age += dt;
    gh.y -= 20 * dt;
    gh.x += Math.sin(now * 0.006 + gh.phase) * 12 * dt;
    gh.y = Math.max(WC_AQ_WATER_TOP + 12, gh.y);
    if (gh.age >= gh.ttl) wcAqState.koGhosts.splice(gi, 1);
  }
}

function wcAqDrawPlant(ctx, baseX, baseY, height, sway, isSepia, tintOffset) {
  ctx.save();
  for (var i = 0; i < 3; i++) {
    var spread = (i - 1) * 10;
    var lh = height * (i === 1 ? 1.0 : 0.78);
    var tipX = baseX + spread + sway * (i === 1 ? 1.0 : 0.75);
    var tipY = baseY - lh;
    ctx.beginPath();
    ctx.moveTo(baseX + spread * 0.25, baseY);
    ctx.quadraticCurveTo(baseX + spread * 0.8 + sway * 0.4, baseY - lh * 0.55, tipX, tipY);
    ctx.quadraticCurveTo(baseX + spread * 0.35 + sway * 0.25 + 6, baseY - lh * 0.45, baseX + spread * 0.25 + 4, baseY);
    ctx.closePath();
    ctx.fillStyle = isSepia
      ? (i % 2 === 0 ? 'rgba(63, 108, 76, 0.52)' : 'rgba(84, 130, 92, 0.48)')
      : (tintOffset ? 'rgba(20, 118, 92, 0.52)' : 'rgba(22, 132, 86, 0.48)');
    ctx.fill();
  }
  ctx.restore();
}

function wcAqResolveTailType(pal, tier) {
  if (pal && pal.tailType) return pal.tailType;
  if (tier === 2) return 'crowntail';
  if (tier === 3 || tier === 4) return 'plakat';
  return 'halfmoon';
}

function wcAqApplyFinGradientStops(g, pal, isEmperorInner) {
  if (isEmperorInner) {
    if (pal && pal.isCustom) {
      g.addColorStop(0, pal.finMid);
      g.addColorStop(0.58, pal.finTip);
      g.addColorStop(1, '#ffffff');
    } else {
      g.addColorStop(0, '#fde047');
      g.addColorStop(0.58, '#fef9c3');
      g.addColorStop(1, '#ffffff');
    }
    return g;
  }
  if (pal.finRim) {
    var rimPre = pal.finBlend || pal.finMid;
    g.addColorStop(0, pal.finBase);
    g.addColorStop(0.56, rimPre);
    g.addColorStop(0.78, pal.finMid);
    g.addColorStop(0.90, pal.finTip);
    g.addColorStop(1, pal.finTip);
    return g;
  }
  if (pal.isSolidFlat) {
    if (pal.isTriTone) {
      g.addColorStop(0, pal.finBase);
      g.addColorStop(0.50, pal.finBlend || pal.finMid);
      g.addColorStop(1, pal.finTip);
      return g;
    }
    g.addColorStop(0, pal.finBase);
    g.addColorStop(0.55, pal.finMid);
    g.addColorStop(1, pal.finTip);
    return g;
  }
  var blendCol = pal.finBlend || wcAqMixHex(pal.finBase || '#1d4ed8', pal.finMid || '#38bdf8', 0.52);
  var edgeCol = pal.finEdgeRgba || (pal.finTip ? wcAqRgba(pal.finTip, 0.88) : '#ffffff');
  if (pal.isTriTone) {
    g.addColorStop(0, pal.finBase);
    g.addColorStop(0.30, blendCol);
    g.addColorStop(0.58, pal.finMid);
    g.addColorStop(0.82, pal.finTip);
    g.addColorStop(1, edgeCol);
    return g;
  }
  g.addColorStop(0, pal.finBase);
  g.addColorStop(0.26, blendCol);
  g.addColorStop(0.62, pal.finMid);
  g.addColorStop(0.86, pal.finTip);
  g.addColorStop(1, edgeCol);
  return g;
}

function wcAqBuildFinGrad(ctx, x0, y0, x1, y1, pal, isEmperorInner) {
  var g = ctx.createLinearGradient(x0, y0, x1, y1);
  return wcAqApplyFinGradientStops(g, pal, isEmperorInner);
}

function wcAqDrawTailLayer(ctx, r, tier, wag, phaseLag, pal, flareScale, layer) {
  var tailType = wcAqResolveTailType(pal, tier);
  var isEmperor = (tier >= 5);
  var baseX = -r * 0.72;
  var tierMult = tier >= 5 ? 1.15 : (tier === 4 ? 1.10 : (tier === 3 ? 1.06 : (tier === 2 ? 1.05 : 1.0)));
  var layerMult = layer === 0 ? 1.10 : (layer === 1 ? 0.94 : 0.76);
  var wagY = wag * r;

  var gradLen = r * (tailType === 'veiltail' ? 2.1 : (tailType === 'plakat' ? 1.05 : 1.65)) * tierMult * flareScale * layerMult;
  var grad = ctx.createRadialGradient(baseX, 0, r * 0.18, baseX - gradLen * 0.45, wagY * 0.2, gradLen * 1.12);
  wcAqApplyFinGradientStops(grad, pal, layer === 2 && isEmperor);

  var outlineCol = tier >= 4 ? '#fde047' : (pal.finRim ? pal.finTip : 'rgba(255, 255, 255, 0.38)');
  var outlineW = tier >= 4 ? Math.max(1.1, r * 0.07) : (pal.finRim ? Math.max(1.05, r * 0.078) : Math.max(0.75, r * 0.052));
  var rayPts = [];

  ctx.save();
  ctx.globalAlpha = layer === 0 ? 0.80 : (layer === 1 ? 0.96 : 0.92);
  ctx.beginPath();

  if (tailType === 'plakat') {
    // 1. PLAKAT: Short, muscular, tight rounded D-fighter tail
    var pLen = r * 0.86 * tierMult * flareScale * layerMult;
    var pSpread = r * 0.88 * flareScale * layerMult;
    ctx.moveTo(baseX, -r * 0.30);
    ctx.quadraticCurveTo(baseX - pLen * 0.32, -pSpread * 0.92 + wagY * 0.12, baseX - pLen * 0.68, -pSpread * 0.76 + wagY * 0.18);
    var pSegs = 6;
    for (var pi = 0; pi <= pSegs; pi++) {
      var pt = pi / pSegs;
      var pang = -Math.PI * 0.38 + pt * Math.PI * 0.76;
      var prip = Math.sin(phaseLag + pi * 0.8) * r * 0.04;
      var ppx = baseX - Math.cos(pang) * (pLen + prip);
      var ppy = Math.sin(pang) * pSpread + wagY * (0.20 + Math.cos(pang) * 0.10);
      ctx.lineTo(ppx, ppy);
      if (pi > 0 && pi < pSegs) rayPts.push({ x: ppx, y: ppy });
    }
    ctx.quadraticCurveTo(baseX - pLen * 0.32, pSpread * 0.92 + wagY * 0.12, baseX, r * 0.30);
    ctx.closePath();
  } else if (tailType === 'halfmoon') {
    // 2. HALFMOON: Regal full 180-degree crisp straight-leading-edge show fan
    var hLen = r * 1.48 * tierMult * flareScale * layerMult;
    var hSpread = r * 1.48 * tierMult * flareScale * layerMult;
    var topCornerX = baseX - r * 0.10;
    var topCornerY = -hSpread + wagY * 0.12;
    var botCornerX = baseX - r * 0.10;
    var botCornerY = hSpread + wagY * 0.12;
    ctx.moveTo(baseX, -r * 0.32);
    // Crisp straight 180-degree top edge
    ctx.lineTo(topCornerX, topCornerY);
    var hSegs = 12;
    var hPts = [];
    for (var hi = 0; hi <= hSegs; hi++) {
      var ht = hi / hSegs;
      var hang = -Math.PI * 0.48 + ht * Math.PI * 0.96;
      var hrip = Math.sin(phaseLag + hi * 0.75) * r * 0.08;
      var hpx = topCornerX - Math.cos(hang) * (hLen + hrip);
      var hpy = Math.sin(hang) * hSpread + wagY * (0.24 + Math.cos(hang) * 0.14);
      hPts.push({ x: hpx, y: hpy });
      if (hi % 2 === 1) rayPts.push({ x: hpx, y: hpy });
    }
    for (var hj = 0; hj < hPts.length - 1; hj++) {
      var hmx = (hPts[hj].x + hPts[hj + 1].x) * 0.5;
      var hmy = (hPts[hj].y + hPts[hj + 1].y) * 0.5;
      ctx.quadraticCurveTo(hPts[hj].x, hPts[hj].y, hmx, hmy);
    }
    ctx.lineTo(botCornerX, botCornerY);
    // Crisp straight 180-degree bottom edge
    ctx.lineTo(baseX, r * 0.32);
    ctx.closePath();
  } else if (tailType === 'crowntail') {
    // 3. CROWNTAIL (SERIT): Deeply reduced webbing + dramatic protruding needle spikes
    var cLen = r * 1.46 * tierMult * flareScale * layerMult;
    var cSpread = r * 1.34 * tierMult * flareScale * layerMult;
    var spikes = isEmperor ? 8 : 7;
    var cPts = [];
    for (var ci = 0; ci <= spikes * 2; ci++) {
      var ct = ci / (spikes * 2);
      var cang = -Math.PI * 0.48 + ct * Math.PI * 0.96;
      var isPeak = (ci % 2 === 1);
      var crip = Math.sin(phaseLag + ci * 0.95) * r * 0.09;
      // Dramatic 0.48 valley vs 1.24 peak for unmistakable spiky serit silhouette
      var cmul = isPeak ? 1.24 : 0.48;
      var cpx = baseX - Math.cos(cang) * (cLen * cmul + crip);
      var cpy = Math.sin(cang) * cSpread * (isPeak ? 1.12 : 0.72) + wagY * (0.26 + Math.cos(cang) * 0.14);
      cPts.push({ x: cpx, y: cpy, isPeak: isPeak, ang: cang });
      if (isPeak) {
        rayPts.push({
          x: cpx,
          y: cpy,
          tipX: baseX - Math.cos(cang) * (cLen * 1.44 + crip),
          tipY: Math.sin(cang) * cSpread * 1.26 + wagY * (0.30 + Math.cos(cang) * 0.16),
          isNeedle: true
        });
      }
    }
    ctx.moveTo(baseX, -r * 0.28);
    ctx.lineTo(cPts[0].x, cPts[0].y);
    for (var cj = 0; cj < cPts.length - 1; cj++) {
      ctx.lineTo(cPts[cj + 1].x, cPts[cj + 1].y);
    }
    ctx.lineTo(baseX, r * 0.28);
    ctx.closePath();
  } else if (tailType === 'doubletail') {
    // 4. DOUBLETAIL: Two unmistakable separate butterfly-wing lobes with deep central V-cleft
    var dLen = r * 1.38 * tierMult * flareScale * layerMult;
    var dSpread = r * 1.44 * tierMult * flareScale * layerMult;
    var cleftX = baseX - dLen * 0.24;
    var cleftY = wagY * 0.14;
    ctx.moveTo(baseX, -r * 0.30);
    // Upper lobe (-0.50*PI to -0.10*PI)
    var upSegs = 5;
    for (var ui = 0; ui <= upSegs; ui++) {
      var ut = ui / upSegs;
      var uang = -Math.PI * 0.50 + ut * Math.PI * 0.40;
      var urip = Math.sin(phaseLag + ui * 0.85) * r * 0.08;
      var upx = baseX - Math.cos(uang) * (dLen * (0.94 + Math.sin(ut * Math.PI) * 0.16) + urip);
      var upy = Math.sin(uang) * dSpread - r * 0.06 + wagY * (0.24 + Math.cos(uang) * 0.10);
      if (ui === 0) ctx.quadraticCurveTo(baseX - dLen * 0.28, -dSpread * 0.96, upx, upy);
      else ctx.lineTo(upx, upy);
      if (ui === 1 || ui === 3) rayPts.push({ x: upx, y: upy });
    }
    // Deep center V-cleft splitting the two tails cleanly
    ctx.quadraticCurveTo(baseX - dLen * 0.55, -r * 0.18 + wagY * 0.16, cleftX, cleftY);
    // Lower lobe (+0.10*PI to +0.50*PI)
    var loSegs = 5;
    for (var li = 0; li <= loSegs; li++) {
      var lt = li / loSegs;
      var lang = Math.PI * 0.10 + lt * Math.PI * 0.40;
      var lrip = Math.sin(phaseLag + (li + 5) * 0.85) * r * 0.08;
      var lpx = baseX - Math.cos(lang) * (dLen * (0.94 + Math.sin(lt * Math.PI) * 0.16) + lrip);
      var lpy = Math.sin(lang) * dSpread + r * 0.06 + wagY * (0.24 + Math.cos(lang) * 0.10);
      if (li === 0) ctx.quadraticCurveTo(baseX - dLen * 0.55, r * 0.18 + wagY * 0.16, lpx, lpy);
      else ctx.lineTo(lpx, lpy);
      if (li === 1 || li === 3) rayPts.push({ x: lpx, y: lpy });
    }
    ctx.quadraticCurveTo(baseX - dLen * 0.28, dSpread * 0.96, baseX, r * 0.30);
    ctx.closePath();
  } else {
    // 5. VEILTAIL (SLAYER): Extra-long graceful downward-flowing silk curtain
    var vLen = r * 1.94 * tierMult * flareScale * layerMult;
    var vDrop = r * 0.56 * flareScale * layerMult;
    var vTopY = -r * 0.62 * flareScale * layerMult;
    var vBotY = r * 1.18 * flareScale * layerMult;
    var vTipX = baseX - vLen;
    var vWave1 = Math.sin(phaseLag) * r * 0.16;
    var vWave2 = Math.sin(phaseLag + 1.4) * r * 0.18;
    ctx.moveTo(baseX, -r * 0.24);
    ctx.bezierCurveTo(
      baseX - vLen * 0.35, vTopY + wagY * 0.12,
      baseX - vLen * 0.78, -r * 0.22 + vDrop * 0.55 + vWave1 + wagY * 0.28,
      vTipX, vDrop * 0.45 + vWave1 + wagY * 0.36
    );
    ctx.quadraticCurveTo(
      vTipX - r * 0.14, vDrop * 0.92 + vWave2 + wagY * 0.40,
      vTipX + vLen * 0.16, vBotY + vWave2 + wagY * 0.34
    );
    ctx.bezierCurveTo(
      baseX - vLen * 0.55, vBotY + r * 0.16 + wagY * 0.22,
      baseX - vLen * 0.24, r * 0.72 + wagY * 0.12,
      baseX, r * 0.26
    );
    ctx.closePath();
    rayPts.push({ x: vTipX + vLen * 0.04, y: vDrop * 0.35 + vWave1 + wagY * 0.32 });
    rayPts.push({ x: vTipX + vLen * 0.08, y: vDrop * 0.78 + vWave2 + wagY * 0.34 });
    rayPts.push({ x: vTipX + vLen * 0.22, y: vBotY * 0.88 + vWave2 + wagY * 0.28 });
  }

  ctx.fillStyle = grad;
  ctx.fill();

  if (layer === 1) {
    // Lightweight 3D pleated fold depth & subtle moving silk sheen (stays 60fps even with 30 fish!)
    if (rayPts.length > 0) {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(3, 8, 18, 0.16)';
      ctx.lineWidth = Math.max(1.2, r * 0.12);
      ctx.lineCap = 'round';
      for (var fi = 0; fi < rayPts.length; fi += 2) {
        var fp = rayPts[fi];
        ctx.beginPath();
        ctx.moveTo(baseX, 0);
        ctx.lineTo(fp.x, fp.y);
        ctx.stroke();
      }
      var sheenShift = Math.sin(phaseLag) * gradLen * 0.16;
      var shG = ctx.createLinearGradient(baseX - gradLen * 0.25 + sheenShift, -gradLen * 0.7, baseX - gradLen * 0.72 + sheenShift, gradLen * 0.7);
      shG.addColorStop(0, 'rgba(255, 255, 255, 0)');
      shG.addColorStop(0.5, 'rgba(255, 255, 255, 0.18)');
      shG.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = shG;
      ctx.fillRect(baseX - gradLen * 1.45, -gradLen * 1.35, gradLen * 1.65, gradLen * 2.70);
      ctx.restore();
    }

    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = outlineW;
    ctx.stroke();

    ctx.strokeStyle = pal.ray;
    ctx.lineWidth = Math.max(0.65, r * 0.048);
    ctx.lineCap = 'round';
    for (var k = 0; k < rayPts.length; k++) {
      var rp = rayPts[k];
      var ry0 = ((k / Math.max(1, rayPts.length - 1)) - 0.5) * r * 0.34;
      ctx.beginPath();
      ctx.moveTo(baseX - r * 0.06, ry0);
      if (rp.isNeedle) {
        // Crowntail sharp exposed needle ray extending past membrane
        ctx.quadraticCurveTo(
          (baseX + rp.x) * 0.52,
          rp.y * 0.52 + wagY * 0.10,
          rp.tipX,
          rp.tipY
        );
        ctx.strokeStyle = pal.finTip || '#ffffff';
        ctx.lineWidth = Math.max(0.95, r * 0.065);
        ctx.stroke();
        ctx.strokeStyle = pal.ray;
        ctx.lineWidth = Math.max(0.65, r * 0.048);
      } else {
        // Subtle dichotomous Betta ray fork near the outer third
        var midRx = (baseX + rp.x) * 0.54;
        var midRy = rp.y * 0.55 + wagY * 0.12;
        var endRx = rp.x * 0.94 + baseX * 0.06;
        var endRy = rp.y * 0.94;
        ctx.quadraticCurveTo(midRx, midRy, endRx, endRy);
        ctx.moveTo(midRx * 0.48 + endRx * 0.52, midRy * 0.48 + endRy * 0.52);
        ctx.lineTo(endRx, endRy + r * 0.085);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function wcAqDrawPortraitCircle(ctx, pl, pal, px, py, photoR, drawSign, totalPitch, isGhost, rimCol) {
  if (!wcAqShowAvatar) return;
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(drawSign, 1);
  if (!isGhost) ctx.rotate(-drawSign * totalPitch);
  ctx.beginPath(); ctx.arc(0, 0, photoR, 0, Math.PI * 2); ctx.clip();
  var avImg = (pl && pl.av && pl.av.img && pl.av.img.complete && pl.av.img.naturalWidth > 0) ? pl.av.img : null;
  if (avImg) {
    ctx.drawImage(avImg, -photoR, -photoR, photoR * 2, photoR * 2);
  } else {
    ctx.fillStyle = (pl && pl.color) || (pal && pal.bodyMid) || '#1e293b';
    ctx.fillRect(-photoR, -photoR, photoR * 2, photoR * 2);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 ' + Math.max(7, Math.round(photoR * 0.9)) + 'px Outfit, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var safeInit1 = (typeof getSafeNameInitials === 'function')
      ? getSafeNameInitials(pl && pl.name, pl && pl.id, 2)
      : String((pl && pl.name) || 'P').slice(0, 2).toUpperCase();
    ctx.fillText(safeInit1, 0, 1);
  }
  var dome = ctx.createLinearGradient(0, -photoR, 0, 0);
  dome.addColorStop(0, 'rgba(255,255,255,0.28)'); dome.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = dome; ctx.fillRect(-photoR, -photoR, photoR * 2, photoR);
  ctx.restore();

  ctx.beginPath(); ctx.arc(px, py, photoR, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(1.3, photoR * 0.12);
  ctx.strokeStyle = rimCol;
  ctx.stroke();
}

function wcAqDrawSpeciesCrown(ctx, x, y, cs, isGold, gemCol) {
  ctx.save();
  ctx.translate(x, y);
  var cg = ctx.createLinearGradient(0, -cs * 1.35, 0, 0);
  if (isGold) {
    cg.addColorStop(0, '#fef9c3');
    cg.addColorStop(0.45, '#fbbf24');
    cg.addColorStop(1, '#b45309');
  } else {
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.5, '#cbd5e1');
    cg.addColorStop(1, '#64748b');
  }
  ctx.fillStyle = cg;
  ctx.strokeStyle = isGold ? '#78350f' : '#334155';
  ctx.lineWidth = Math.max(0.85, cs * 0.12);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-cs, 0); ctx.lineTo(-cs * 1.12, -cs * 1.06); ctx.lineTo(-cs * 0.38, -cs * 0.54);
  ctx.lineTo(0, -cs * 1.34); ctx.lineTo(cs * 0.38, -cs * 0.54); ctx.lineTo(cs * 1.12, -cs * 1.06);
  ctx.lineTo(cs, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Specular rim gleam at crown base
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
  ctx.lineWidth = Math.max(0.55, cs * 0.07);
  ctx.beginPath();
  ctx.moveTo(-cs * 0.78, -cs * 0.16);
  ctx.lineTo(cs * 0.78, -cs * 0.16);
  ctx.stroke();
  if (gemCol) {
    ctx.beginPath(); ctx.arc(0, -cs * 0.44, cs * 0.24, 0, Math.PI * 2);
    ctx.fillStyle = gemCol; ctx.fill();
    ctx.beginPath(); ctx.arc(-cs * 0.07, -cs * 0.51, cs * 0.08, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'; ctx.fill();
  }
  ctx.restore();
}

// Reusable 3D cylindrical wet dorsal specular + subtle ventral bounce highlight (clipped inside fish body)
function wcAqDrawBody3DGloss(ctx, x0, y0, x1, y1, rx, ry, rot) {
  ctx.save();
  var specG = ctx.createLinearGradient(x0, y0 - ry * 1.2, x0, y0 + ry * 1.3);
  specG.addColorStop(0, 'rgba(255, 255, 255, 0.48)');
  specG.addColorStop(0.55, 'rgba(255, 255, 255, 0.14)');
  specG.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = specG;
  ctx.beginPath();
  ctx.ellipse(x0, y0, rx, ry, rot || 0, 0, Math.PI * 2);
  ctx.fill();
  var bounceG = ctx.createLinearGradient(x1, y1 - ry * 0.8, x1, y1 + ry * 0.9);
  bounceG.addColorStop(0, 'rgba(186, 230, 253, 0)');
  bounceG.addColorStop(1, 'rgba(186, 230, 253, 0.24)');
  ctx.fillStyle = bounceG;
  ctx.beginPath();
  ctx.ellipse(x1, y1, rx * 0.82, ry * 0.72, -(rot || 0) * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function wcAqDrawSpeciesEye(ctx, ex, ey, eyeR, isGhost, isBlinking, flare, panic, fierce) {
  if (isGhost) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.3, eyeR * 0.44); ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - eyeR * 0.7, ey - eyeR * 0.7); ctx.lineTo(ex + eyeR * 0.7, ey + eyeR * 0.7);
    ctx.moveTo(ex + eyeR * 0.7, ey - eyeR * 0.7); ctx.lineTo(ex - eyeR * 0.7, ey + eyeR * 0.7);
    ctx.stroke();
  } else if (isBlinking) {
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.3, eyeR * 0.44); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(ex, ey + eyeR * 0.2, eyeR * 0.75, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(ex, ey, eyeR * (panic > 0.4 ? 1.15 : 1.0), 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.75)'; ctx.lineWidth = Math.max(0.75, eyeR * 0.22); ctx.stroke();
    var pupR = eyeR * (panic > 0.4 ? 0.42 : 0.62);
    ctx.beginPath(); ctx.arc(ex + eyeR * 0.14, ey + (flare > 0.4 ? 0.5 : 0), pupR, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a'; ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + eyeR * 0.28, ey - eyeR * 0.22, eyeR * 0.22, 0, Math.PI * 2);
    ctx.fill();
    if (fierce || flare > 0.3) {
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.2, eyeR * 0.44); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex - eyeR * 1.0, ey - eyeR * 1.02); ctx.lineTo(ex + eyeR * 0.98, ey - eyeR * 0.44); ctx.stroke();
    }
  }
}

function wcAqRgba(hex, alpha) {
  var rgb = wcAqHexToRgb(hex);
  return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + alpha + ')';
}

// ============================================================
// NEXT-GEN 3D BETTA EVOLUTION ENGINE (TIERS 1..5)
// Articulated S-curve spine + pleated silk cloth fins + crystal bubble avatar
// ============================================================
function wcAqBuildNextGenSpine(L, phase) {
  var N = 11;
  var widths = [0.025, 0.145, 0.235, 0.285, 0.295, 0.260, 0.215, 0.165, 0.125, 0.095, 0.080];
  var pts = [];
  for (var i = 0; i < N; i++) {
    var u = i / (N - 1);
    var x = L * (0.50 - u);
    var amp = L * (0.014 + Math.pow(u, 1.80) * 0.115);
    var y = Math.sin(phase - u * 3.05) * amp;
    pts.push({ x: x, y: y, u: u, halfW: L * widths[i] });
  }
  for (var j = 0; j < N; j++) {
    var prev = pts[Math.max(0, j - 1)];
    var next = pts[Math.min(N - 1, j + 1)];
    var dx = next.x - prev.x;
    var dy = next.y - prev.y;
    var len = Math.hypot(dx, dy) || 1;
    pts[j].nx = dy / len;
    pts[j].ny = -dx / len;
  }
  return pts;
}

function wcAqDrawNextGenSilkTail(ctx, anchor, spanAng, maxLen, strips, phase, pal, variant, depthPass, flareScale) {
  var isBack = (depthPass === 0);
  var isHighlight = (depthPass === 2);
  var isRim = !!(pal && pal.finRim);
  var finRoot = (pal && pal.finBase) || '#881337';
  var finMid = (pal && pal.isTriTone)
    ? ((pal.finBlend || pal.finMid) || '#e11d48')
    : ((pal && pal.finMid) || '#e11d48');
  var finOuter = (pal && pal.isTriTone)
    ? (pal.finMid || wcAqMixHex(finMid, (pal && pal.finTip) || '#fef08a', 0.5))
    : ((pal && pal.finBlend) || wcAqMixHex(finMid, (pal && pal.finTip) || '#fef08a', 0.45));
  var finEdge = (pal && pal.finTip) || '#fef08a';
  var rayCol = (pal && pal.ray) || 'rgba(255, 240, 200, 0.58)';
  var sheenCol = wcAqRgba(finEdge, 0.42);
  var effLen = maxLen * (flareScale || 1);

  for (var i = 0; i < strips; i++) {
    var f0 = i / strips;
    var f1 = (i + 1) / strips;
    var fm = (f0 + f1) * 0.5;
    var ang0 = Math.PI + (f0 - 0.5) * spanAng;
    var ang1 = Math.PI + (f1 - 0.5) * spanAng;
    var angM = Math.PI + (fm - 0.5) * spanAng;

    var wave0 = Math.sin(phase - f0 * 6.4 + depthPass * 1.15);
    var wave1 = Math.sin(phase - f1 * 6.4 + depthPass * 1.15);
    var waveM = Math.sin(phase - fm * 6.4 + depthPass * 1.15);

    var centerBoost = 1 - Math.pow((fm - 0.5) * 1.62, 2) * (variant === 'butterfly' ? 0.14 : 0.22);
    var ruffle = (variant === 'velvet' ? 0.10 : (variant === 'butterfly' ? 0.12 : (variant === 'phoenix' ? 0.05 : 0.07))) * Math.sin(fm * Math.PI * 8 + phase * 0.8);
    var lenMul = (isBack ? 1.10 : (isHighlight ? 0.84 : 1.0)) * centerBoost * (1 + ruffle);
    var L0 = effLen * lenMul * (1 + wave0 * 0.05);
    var L1 = effLen * lenMul * (1 + wave1 * 0.05);

    var p0x = anchor.x, p0y = anchor.y;
    var m0x = p0x + Math.cos(ang0) * L0 * 0.54;
    var m0y = p0y + Math.sin(ang0) * L0 * 0.54 + wave0 * effLen * 0.095;
    var e0x = p0x + Math.cos(ang0) * L0;
    var e0y = p0y + Math.sin(ang0) * L0 + wave0 * effLen * 0.155;

    var m1x = p0x + Math.cos(ang1) * L1 * 0.54;
    var m1y = p0y + Math.sin(ang1) * L1 * 0.54 + wave1 * effLen * 0.095;
    var e1x = p0x + Math.cos(ang1) * L1;
    var e1y = p0y + Math.sin(ang1) * L1 + wave1 * effLen * 0.155;

    var foldShade = 0.5 + 0.5 * waveM;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p0x, p0y);
    ctx.quadraticCurveTo(m0x, m0y, e0x, e0y);
    var ctrlMul = (variant === 'phoenix') ? -0.14 : 0.05;
    var ctrlEx = (e0x + e1x) * 0.5 + Math.cos(angM) * effLen * ctrlMul;
    var ctrlEy = (e0y + e1y) * 0.5 + Math.sin(angM) * effLen * ctrlMul;
    ctx.quadraticCurveTo(ctrlEx, ctrlEy, e1x, e1y);
    ctx.quadraticCurveTo(m1x, m1y, p0x, p0y);
    ctx.closePath();

    if (isHighlight) {
      ctx.globalAlpha = foldShade * 0.34;
      ctx.fillStyle = sheenCol;
      ctx.fill();
    } else {
      var g = ctx.createLinearGradient(p0x, p0y, (e0x + e1x) * 0.5, (e0y + e1y) * 0.5);
      if (isRim) {
        g.addColorStop(0, wcAqRgba(finRoot, isBack ? 0.72 : 0.94));
        g.addColorStop(0.65, wcAqRgba(finMid, isBack ? 0.65 : 0.92));
        g.addColorStop(0.86, wcAqRgba(finEdge, 0.96));
        g.addColorStop(1, wcAqRgba(finEdge, 0.96));
      } else if (variant === 'butterfly') {
        g.addColorStop(0, wcAqRgba(finRoot, isBack ? 0.72 : 0.94));
        g.addColorStop(0.45, wcAqRgba(finMid, isBack ? 0.64 : 0.90));
        g.addColorStop(0.56, wcAqRgba(finEdge, isBack ? 0.42 : 0.76));
        g.addColorStop(0.86, isBack ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.48)');
        g.addColorStop(1, wcAqRgba(finEdge, isBack ? 0.12 : 0.26));
      } else if (variant === 'koi') {
        var washCol = (i % 3 === 0) ? (pal.spot || '#38bdf8') : ((i % 3 === 1) ? finMid : finOuter);
        g.addColorStop(0, isBack ? 'rgba(248,250,252,0.44)' : 'rgba(248,250,252,0.74)');
        g.addColorStop(0.45, wcAqRgba(washCol, isBack ? 0.48 : 0.80));
        g.addColorStop(0.82, wcAqRgba(finEdge, isBack ? 0.36 : 0.66));
        g.addColorStop(1, 'rgba(255,255,255,0.22)');
      } else if (variant === 'dragon') {
        g.addColorStop(0, wcAqRgba((pal && pal.bodyDark) || finRoot, isBack ? 0.84 : 0.98));
        g.addColorStop(0.40, wcAqRgba(finRoot, isBack ? 0.80 : 0.96));
        g.addColorStop(0.76, wcAqRgba(finMid, isBack ? 0.74 : 0.95));
        g.addColorStop(0.92, wcAqRgba(finEdge, 0.98));
        g.addColorStop(1, 'rgba(255,255,255,0.78)');
      } else {
        g.addColorStop(0, wcAqRgba(finRoot, isBack ? 0.70 : 0.95));
        g.addColorStop(0.32, wcAqRgba(finMid, isBack ? 0.66 : 0.92));
        g.addColorStop(0.72, wcAqRgba(finOuter, isBack ? 0.56 : 0.84));
        g.addColorStop(0.92, wcAqRgba(finEdge, isBack ? 0.36 : 0.64));
        g.addColorStop(1, wcAqRgba(finEdge, isBack ? 0.14 : 0.30));
      }
      ctx.fillStyle = g;
      ctx.fill();

      if (!isBack) {
        if (foldShade < 0.45) {
          ctx.fillStyle = 'rgba(3, 8, 18, ' + ((0.45 - foldShade) * 0.48).toFixed(2) + ')';
          ctx.fill();
        }
        // Dichotomous branching fin rays
        var mx = (m0x + m1x) * 0.5, my = (m0y + m1y) * 0.5;
        var ex = (e0x + e1x) * 0.5, ey = (e0y + e1y) * 0.5;
        ctx.strokeStyle = rayCol;
        ctx.lineWidth = (variant === 'phoenix' || variant === 'dragon') ? 1.05 : 0.75;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p0x, p0y);
        ctx.quadraticCurveTo((p0x + mx) * 0.52, (p0y + my) * 0.52, mx, my);
        ctx.lineTo(ex * 0.72 + e0x * 0.28, ey * 0.72 + e0y * 0.28);
        ctx.moveTo(mx, my);
        ctx.lineTo(ex * 0.72 + e1x * 0.28, ey * 0.72 + e1y * 0.28);
        ctx.stroke();

        // Phoenix crowntail protruding spine needles beyond membrane
        if (variant === 'phoenix') {
          var dx0 = e0x - p0x, dy0 = e0y - p0y;
          var d0 = Math.hypot(dx0, dy0) || 1;
          var spLen = effLen * 0.18;
          ctx.strokeStyle = finEdge;
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.moveTo(e0x - (dx0 / d0) * 2.5, e0y - (dy0 / d0) * 2.5);
          ctx.lineTo(e0x + (dx0 / d0) * spLen, e0y + (dy0 / d0) * spLen);
          ctx.stroke();
        }

        // Luminous rim edge on silk hem
        ctx.strokeStyle = (isRim || variant === 'dragon') ? finEdge : wcAqRgba(finEdge, 0.55);
        ctx.lineWidth = (isRim || variant === 'dragon') ? 1.25 : 0.8;
        ctx.beginPath();
        ctx.moveTo(e0x, e0y);
        ctx.quadraticCurveTo(ctrlEx, ctrlEy, e1x, e1y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

function wcAqDrawNextGenDorsalAnal(ctx, spine, L, phase, pal, variant, isTop, flareScale, isLowPower) {
  var iStart = isTop ? 3 : 4;
  var iEnd = spine.length - 2;
  var dir = isTop ? -1 : 1;
  var finH = L * (variant === 'butterfly' ? 0.56 : (variant === 'phoenix' ? 0.54 : (isTop ? 0.48 : 0.50))) * (flareScale || 1);
  var segs = isLowPower ? 6 : 9;
  var basePts = [];
  var tipPts = [];
  var finRoot = (pal && pal.finBase) || '#881337';
  var finMid = (pal && pal.finMid) || '#e11d48';
  var finEdge = (pal && pal.finTip) || '#fef08a';
  var rayCol = (pal && pal.ray) || 'rgba(255, 240, 200, 0.58)';

  for (var k = 0; k <= segs; k++) {
    var frac = k / segs;
    var spF = iStart + frac * (iEnd - iStart);
    var idx = Math.min(spine.length - 2, Math.floor(spF));
    var rem = spF - idx;
    var a = spine[idx], b = spine[idx + 1];
    var bx = a.x + (b.x - a.x) * rem;
    var by = a.y + (b.y - a.y) * rem;
    var hw = a.halfW + (b.halfW - a.halfW) * rem;
    var anchorX = bx;
    var anchorY = by + dir * hw * 0.80;
    basePts.push({ x: anchorX, y: anchorY });

    var heightCurve = Math.sin(Math.pow(frac, 0.72) * Math.PI * 0.92);
    var spikeBoost = (variant === 'phoenix' && k % 2 === 1) ? 0.18 : 0;
    var sweepBack = L * (0.14 + frac * 0.34);
    var ripple = Math.sin(phase - frac * 5.0 + (isTop ? 0 : 1.3)) * L * 0.055;
    tipPts.push({
      x: anchorX - sweepBack + ripple * 0.35,
      y: anchorY + dir * (finH * (0.28 + heightCurve * 0.82 + spikeBoost)) + ripple
    });
  }

  var passList = isLowPower ? [1] : [0, 1];
  for (var pi = 0; pi < passList.length; pi++) {
    var pass = passList[pi];
    var shiftX = pass === 0 ? -L * 0.04 : 0;
    var shiftY = pass === 0 ? dir * L * 0.04 : 0;
    var midIdx = Math.floor(segs * 0.5);
    var g = ctx.createLinearGradient(basePts[midIdx].x, basePts[midIdx].y, tipPts[midIdx].x, tipPts[midIdx].y);
    if (variant === 'butterfly') {
      g.addColorStop(0, wcAqRgba(finRoot, pass === 0 ? 0.55 : 0.92));
      g.addColorStop(0.50, wcAqRgba(finMid, pass === 0 ? 0.45 : 0.86));
      g.addColorStop(0.62, wcAqRgba(finEdge, pass === 0 ? 0.30 : 0.68));
      g.addColorStop(1, pass === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.34)');
    } else if (variant === 'koi') {
      g.addColorStop(0, pass === 0 ? 'rgba(248,250,252,0.36)' : 'rgba(248,250,252,0.72)');
      g.addColorStop(0.55, wcAqRgba(isTop ? finMid : (pal.spot || '#38bdf8'), pass === 0 ? 0.40 : 0.78));
      g.addColorStop(1, wcAqRgba(finEdge, 0.32));
    } else {
      g.addColorStop(0, wcAqRgba(finRoot, pass === 0 ? 0.62 : 0.94));
      g.addColorStop(0.48, wcAqRgba(finMid, pass === 0 ? 0.54 : 0.88));
      g.addColorStop(0.86, wcAqRgba(finEdge, pass === 0 ? 0.34 : 0.66));
      g.addColorStop(1, wcAqRgba(finEdge, pass === 0 ? 0.16 : 0.40));
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(basePts[0].x, basePts[0].y);
    for (var bIdx = 1; bIdx < basePts.length; bIdx++) ctx.lineTo(basePts[bIdx].x, basePts[bIdx].y);
    for (var tIdx = tipPts.length - 1; tIdx >= 0; tIdx--) {
      ctx.lineTo(tipPts[tIdx].x + shiftX, tipPts[tIdx].y + shiftY);
    }
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();

    if (pass === 1) {
      ctx.strokeStyle = rayCol;
      ctx.lineWidth = 0.75;
      for (var rk = 1; rk < segs; rk++) {
        var bp = basePts[rk], tp = tipPts[rk];
        ctx.beginPath();
        ctx.moveTo(bp.x, bp.y);
        ctx.quadraticCurveTo((bp.x + tp.x) * 0.5 + L * 0.03, (bp.y + tp.y) * 0.5, tp.x, tp.y);
        ctx.stroke();
      }
      ctx.strokeStyle = (variant === 'dragon' || pal.finRim) ? finEdge : wcAqRgba(finEdge, 0.58);
      ctx.lineWidth = (variant === 'dragon' || pal.finRim) ? 1.25 : 0.85;
      ctx.beginPath();
      ctx.moveTo(tipPts[0].x, tipPts[0].y);
      for (var ek = 1; ek < tipPts.length; ek++) ctx.lineTo(tipPts[ek].x, tipPts[ek].y);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function wcAqDrawCrystalAvatarBubble(ctx, pl, pal, ax, ay, ar, drawSign, totalPitch, isGhost, isSafeState, tier, isKingPlayer, isLowPower) {
  if (!isGhost && pl && typeof wcDuoUsesAquariumTwinBubble === 'function' && wcDuoUsesAquariumTwinBubble(pl)) return;
  // Natural underwater float-lag + gentle buoyancy sway (bubble trails softly behind fish velocity!)
  var curLagX = 0;
  var swayX = 0;
  var swayY = 0;
  if (!isGhost && pl) {
    var spdX = Math.abs(typeof pl.vx === 'number' ? pl.vx : 0);
    var targLag = -Math.min(ar * 0.45, spdX * 1.65);
    if (typeof pl._aqBubLagX !== 'number') pl._aqBubLagX = targLag;
    pl._aqBubLagX += (targLag - pl._aqBubLagX) * 0.12;
    curLagX = pl._aqBubLagX;
    if (!isLowPower) {
      var bPh = (typeof pl.aqBobPhase === 'number') ? pl.aqBobPhase : 0;
      swayX = Math.sin(bPh * 0.72) * 1.45;
      swayY = Math.cos(bPh * 0.95) * 1.05;
    }
  }
  var bx = ax + curLagX + swayX;
  var by = ay + swayY;

  // Two delicate water bubblelets curving organically along the float tether from fish shoulder to bubble
  ctx.save();
  ctx.fillStyle = 'rgba(224, 242, 254, 0.58)';
  ctx.beginPath(); ctx.arc(ax + (bx - ax) * 0.62 - ar * 0.10, by + ar + 2.6, Math.max(1.4, ar * 0.15), 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ax + (bx - ax) * 0.28 + ar * 0.06, ay + ar + 5.8, Math.max(1.0, ar * 0.10), 0, Math.PI * 2); ctx.fill();

  // Soft outer luminous halo for Sultan/Apex/Mythic tiers (3x+)
  if (tier >= 3 && !isLowPower) {
    var hCol = (pal && pal.finTip) || '#fde047';
    var halo = ctx.createRadialGradient(bx, by, ar * 0.65, bx, by, ar * 1.48);
    halo.addColorStop(0, wcAqRgba(hCol, 0.36));
    halo.addColorStop(1, wcAqRgba(hCol, 0));
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(bx, by, ar * 1.48, 0, Math.PI * 2); ctx.fill();
  }

  // Upright, un-mirrored viewer profile photo inside crystalline glass sphere
  ctx.save();
  ctx.translate(bx, by);
  ctx.scale(drawSign, 1);
  if (!isGhost) ctx.rotate(-drawSign * totalPitch);

  ctx.beginPath();
  ctx.arc(0, 0, ar, 0, Math.PI * 2);
  ctx.clip();

  var avImg = (pl && pl.av && pl.av.img && pl.av.img.complete && pl.av.img.naturalWidth > 0) ? pl.av.img : null;
  if (avImg) {
    ctx.drawImage(avImg, -ar, -ar, ar * 2, ar * 2);
  } else {
    ctx.fillStyle = (pl && pl.color) || (pal && pal.bodyMid) || '#1e293b';
    ctx.fillRect(-ar, -ar, ar * 2, ar * 2);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 ' + Math.max(7, Math.round(ar * 0.88)) + 'px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var safeInit2 = (typeof getSafeNameInitials === 'function')
      ? getSafeNameInitials(pl && pl.name, pl && pl.id, 2)
      : String((pl && pl.name) || 'P').slice(0, 2).toUpperCase();
    ctx.fillText(safeInit2, 0, 1);
  }

  // Glass bubble curved specular dome & aquatic inner caustic rim
  var dome = ctx.createRadialGradient(-ar * 0.34, -ar * 0.40, ar * 0.08, 0, 0, ar);
  dome.addColorStop(0, 'rgba(255, 255, 255, 0.56)');
  dome.addColorStop(0.38, 'rgba(255, 255, 255, 0.14)');
  dome.addColorStop(0.80, 'rgba(186, 230, 253, 0.06)');
  dome.addColorStop(1, 'rgba(186, 230, 253, 0.34)');
  ctx.fillStyle = dome;
  ctx.fillRect(-ar, -ar, ar * 2, ar * 2);

  // Crisp crescent glass highlight dot on upper-left of sphere
  ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
  ctx.beginPath();
  ctx.ellipse(-ar * 0.42, -ar * 0.44, ar * 0.22, ar * 0.11, -0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crystalline bubble border
  var rimCol = isSafeState
    ? '#4ade80'
    : ((tier >= 3 || isKingPlayer) ? '#fde047' : ((pal && pal.border) || 'rgba(224, 242, 254, 0.90)'));
  ctx.beginPath();
  ctx.arc(bx, by, ar, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(1.4, ar * 0.13);
  ctx.strokeStyle = rimCol;
  ctx.stroke();

  // 3D metallic crown perched upright atop the glass bubble (tier 2+ or King!)
  if (!isGhost && (tier >= 2 || isKingPlayer)) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(drawSign, 1);
    if (!isGhost) ctx.rotate(-drawSign * totalPitch);
    var isGoldCrown = (tier >= 3 || isKingPlayer);
    var gemCol = tier >= 5 ? '#2dd4bf' : (tier === 4 ? '#38bdf8' : (tier === 3 ? '#fe2c55' : (pal && pal.finMid)));
    wcAqDrawSpeciesCrown(ctx, 0, -ar - 1.2, Math.max(4.4, ar * 0.46), isGoldCrown, gemCol);
    ctx.restore();
  }
  ctx.restore();
}

function wcAqDrawNextGenBettaTier(ctx, pl, pal, tier, r, wag, tWave, drawSign, totalPitch, isGhost, isBlinking, flare, panic, isSafeState, isKingPlayer, isLowPower, flareScale, noAnim) {
  var tierCfg = WC_AQ_TIER_META[tier] || WC_AQ_TIER_META[1];
  var variant = tierCfg.variant || 'velvet';
  var L = r * 2.55;
  var phase = noAnim ? 0 : tWave;
  var spine = wcAqBuildNextGenSpine(L, phase);
  var tailAnchor = spine[spine.length - 1];
  var c = !!(pal && pal.isCustom);

  var bodyTop = (pal && pal.bodyHi) || '#fb7185';
  var bodyMid = (pal && pal.bodyMid) || '#be123c';
  var bodyBot = (pal && pal.bodyDark) || '#4c0519';
  var finEdge = (pal && pal.finTip) || '#fef08a';
  var finMid = (pal && pal.finMid) || '#e11d48';
  var eyeCol = finEdge || '#fbbf24';

  // 1. Back silk tail layer (Z = -1)
  var tailLen = L * (variant === 'butterfly' ? 0.90 : (variant === 'phoenix' ? 0.88 : (variant === 'dragon' ? 0.74 : 0.84)));
  var tailSpan = variant === 'dragon' ? Math.PI * 0.78 : (variant === 'butterfly' ? Math.PI * 0.88 : Math.PI * 0.94);
  var strips = isLowPower ? 6 : (variant === 'velvet' ? 11 : (variant === 'butterfly' ? 10 : 9));
  if (!isLowPower) {
    wcAqDrawNextGenSilkTail(ctx, tailAnchor, tailSpan, tailLen, strips, phase, pal, variant, 0, flareScale);
  }

  // 2. Sweeping Dorsal & Anal Silk Sails
  wcAqDrawNextGenDorsalAnal(ctx, spine, L, phase, pal, variant, true, flareScale, isLowPower);
  wcAqDrawNextGenDorsalAnal(ctx, spine, L, phase, pal, variant, false, flareScale, isLowPower);

  // 3. Primary pleated silk tail + iridescent highlight crest pass
  wcAqDrawNextGenSilkTail(ctx, tailAnchor, tailSpan, tailLen, strips, phase, pal, variant, 1, flareScale);
  if (!isLowPower) {
    wcAqDrawNextGenSilkTail(ctx, tailAnchor, tailSpan * 0.88, tailLen * 0.92, strips, phase, pal, variant, 2, flareScale);
  }

  // 4. Flaring Gill Beard ("Ngedok") during Clash!
  if (flare > 0.15 && !isGhost) {
    var gillHead = spine[1];
    ctx.save();
    ctx.globalAlpha = Math.min(1, flare);
    ctx.beginPath();
    ctx.ellipse(gillHead.x + L * 0.02, gillHead.y + L * 0.08, r * (0.42 + flare * 0.18), r * (0.52 + flare * 0.18), 0.22, 0, Math.PI * 2);
    var gg = ctx.createRadialGradient(gillHead.x, gillHead.y + L * 0.06, 1, gillHead.x, gillHead.y + L * 0.08, r * 0.72);
    gg.addColorStop(0, '#090d16'); gg.addColorStop(0.7, '#1e293b'); gg.addColorStop(1, tier >= 5 ? '#2dd4bf' : '#fe2c55');
    ctx.fillStyle = gg; ctx.fill();
    ctx.strokeStyle = tier >= 5 ? '#fde047' : '#fe2c55';
    ctx.lineWidth = Math.max(1.0, r * 0.07); ctx.stroke();
    ctx.restore();
  }

  // 5. Articulated 3D S-Curve Body Shell
  var topPts = [];
  var botPts = [];
  for (var si = 0; si < spine.length; si++) {
    var sp = spine[si];
    topPts.push({ x: sp.x + sp.nx * sp.halfW * 0.94, y: sp.y + sp.ny * sp.halfW * 0.94 });
    botPts.push({ x: sp.x - sp.nx * sp.halfW, y: sp.y - sp.ny * sp.halfW });
  }
  function traceBody() {
    ctx.beginPath();
    ctx.moveTo(spine[0].x + L * 0.02, spine[0].y);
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
  var bodyGrad = ctx.createLinearGradient(midSp.x, midSp.y - L * 0.30, midSp.x, midSp.y + L * 0.30);
  if (variant === 'koi' && !c) {
    bodyGrad.addColorStop(0, '#ffffff');
    bodyGrad.addColorStop(0.50, '#f8fafc');
    bodyGrad.addColorStop(1, '#94a3b8');
  } else {
    bodyGrad.addColorStop(0, bodyTop);
    bodyGrad.addColorStop(0.40, bodyMid);
    bodyGrad.addColorStop(0.84, bodyBot);
    bodyGrad.addColorStop(1, '#040812');
  }
  traceBody();
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Clipped 3D markings, raised diamond dragon scales, dorsal specular gloss & gill operculum
  ctx.save();
  traceBody();
  ctx.clip();

  if (variant === 'koi') {
    var kCol1 = c ? finMid : '#e11d48';
    var kCol2 = c ? (pal.spot || '#fb923c') : '#fb923c';
    var kCol3 = c ? (pal.spot2 || '#0f172a') : '#0f172a';
    ctx.fillStyle = wcAqRgba(kCol1, 0.86);
    ctx.beginPath(); ctx.ellipse(spine[2].x, spine[2].y - L * 0.05, L * 0.14, L * 0.11, -0.22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = wcAqRgba(kCol2, 0.86);
    ctx.beginPath(); ctx.ellipse(spine[5].x, spine[5].y - L * 0.04, L * 0.17, L * 0.13, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = wcAqRgba(kCol3, 0.72);
    ctx.beginPath(); ctx.ellipse(spine[7].x, spine[7].y + L * 0.06, L * 0.12, L * 0.09, -0.2, 0, Math.PI * 2); ctx.fill();
    // Sparkling cyan galaxy flecks
    ctx.fillStyle = (pal && pal.spot) || '#38bdf8';
    for (var gk = 3; gk <= 8; gk += 2) {
      ctx.beginPath();
      ctx.arc(spine[gk].x, spine[gk].y + ((gk % 4 === 1) ? -L * 0.05 : L * 0.05), L * 0.028, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (!isLowPower) {
    var scaleRows = (variant === 'dragon') ? [-0.48, -0.16, 0.16, 0.48] : [-0.32, 0.0, 0.32];
    for (var sci = 3; sci < spine.length - 1; sci++) {
      var scSp = spine[sci];
      var glint = 0.45 + 0.55 * Math.sin(phase * 0.9 - sci * 0.55);
      for (var srIdx = 0; srIdx < scaleRows.length; srIdx++) {
        var sx = scSp.x + ((srIdx % 2) * L * 0.032);
        var sy = scSp.y + scaleRows[srIdx] * scSp.halfW * 1.12;
        var sr = Math.max(1.8, scSp.halfW * (variant === 'dragon' ? 0.36 : 0.28));
        if (variant === 'dragon') {
          ctx.fillStyle = wcAqRgba(finEdge, 0.16 + glint * 0.28);
          ctx.beginPath(); ctx.arc(sx, sy, sr, -Math.PI * 0.48, Math.PI * 0.48); ctx.fill();
          ctx.strokeStyle = wcAqRgba(finEdge, 0.56 + glint * 0.34);
          ctx.lineWidth = 0.95; ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(255, 255, 255, ' + (0.14 + glint * 0.14).toFixed(2) + ')';
          ctx.lineWidth = 0.7;
          ctx.beginPath(); ctx.arc(sx, sy, sr, -Math.PI * 0.44, Math.PI * 0.44); ctx.stroke();
        }
      }
    }

    // Wet dorsal 3D specular gloss along upper spine
    ctx.beginPath();
    for (var hi = 1; hi < spine.length - 1; hi++) {
      var hx = spine[hi].x, hy = spine[hi].y - spine[hi].halfW * 0.54;
      if (hi === 1) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.44)';
    ctx.lineWidth = Math.max(1.8, L * 0.072);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Subtle ventral water-bounce light
    ctx.beginPath();
    for (var vi = 2; vi < spine.length - 2; vi++) {
      var vx = spine[vi].x, vy = spine[vi].y + spine[vi].halfW * 0.70;
      if (vi === 2) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
    }
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.26)';
    ctx.lineWidth = Math.max(1.4, L * 0.056);
    ctx.stroke();

    // Curved 3D gill operculum contour
    var gillSp = spine[2];
    ctx.strokeStyle = 'rgba(3, 8, 18, 0.42)';
    ctx.lineWidth = Math.max(1.0, L * 0.032);
    ctx.beginPath();
    ctx.arc(gillSp.x + L * 0.03, gillSp.y + L * 0.02, gillSp.halfW * 0.84, Math.PI * 0.62, Math.PI * 1.32);
    ctx.stroke();
  }
  ctx.restore();

  traceBody();
  ctx.strokeStyle = isSafeState ? '#4ade80' : (flare > 0.4 ? '#fe2c55' : (variant === 'dragon' ? finEdge : 'rgba(255,255,255,0.42)'));
  ctx.lineWidth = Math.max(1.0, r * 0.07);
  ctx.stroke();

  // 6. Glossy 3D Eye on articulated head
  var headSp = spine[1];
  var ex = headSp.x + L * 0.012, ey = headSp.y - headSp.halfW * 0.24, er = Math.max(2.2, L * 0.054);
  if (isGhost || isBlinking) {
    wcAqDrawSpeciesEye(ctx, ex, ey, er, isGhost, isBlinking, flare, panic, tier >= 3);
  } else {
    var eg = ctx.createRadialGradient(ex - 0.8, ey - 0.8, 0.4, ex, ey, er);
    eg.addColorStop(0, '#fef9c3'); eg.addColorStop(0.55, eyeCol); eg.addColorStop(1, '#020617');
    ctx.beginPath(); ctx.arc(ex, ey, er * (panic > 0.4 ? 1.15 : 1.0), 0, Math.PI * 2);
    ctx.fillStyle = eg; ctx.fill();
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.82)'; ctx.lineWidth = Math.max(0.75, er * 0.24); ctx.stroke();
    ctx.beginPath(); ctx.arc(ex + er * 0.14, ey, er * (panic > 0.4 ? 0.42 : 0.56), 0, Math.PI * 2);
    ctx.fillStyle = '#020617'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + er * 0.28, ey - er * 0.26, er * 0.26, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    if (flare > 0.3 || tier >= 4) {
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.0, er * 0.38); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex - er * 0.95, ey - er * 0.96); ctx.lineTo(ex + er * 0.92, ey - er * 0.42); ctx.stroke();
    }
  }

  // 7. Translucent fluttering pectoral wing + pelvic silk ribbon
  var pecSp = spine[3];
  ctx.save();
  ctx.translate(pecSp.x, pecSp.y + pecSp.halfW * 0.34);
  ctx.rotate(0.28 + (noAnim ? 0 : Math.sin(phase * 1.35) * 0.30));
  var pRad = L * (variant === 'butterfly' ? 0.28 : 0.22);
  var pg = ctx.createRadialGradient(0, 0, 1.5, -pRad * 0.42, pRad * 0.18, pRad);
  pg.addColorStop(0, 'rgba(255, 255, 255, 0.84)');
  pg.addColorStop(0.55, wcAqRgba(finEdge, 0.44));
  pg.addColorStop(1, 'rgba(255, 255, 255, 0.08)');
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-pRad * 0.42, -pRad * 0.52, -pRad * 1.08, -pRad * 0.16, -pRad, pRad * 0.42);
  ctx.bezierCurveTo(-pRad * 0.82, pRad * 0.84, -pRad * 0.25, pRad * 0.76, 0, pRad * 0.22);
  ctx.closePath();
  ctx.fillStyle = pg; ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)'; ctx.lineWidth = 0.75; ctx.stroke();
  ctx.restore();

  // Flowing ventral pelvic ribbon
  var venSp = spine[2];
  var vWave = noAnim ? 0 : Math.sin(phase - 0.8) * L * 0.07;
  var vg = ctx.createLinearGradient(venSp.x, venSp.y + venSp.halfW, venSp.x - L * 0.16, venSp.y + L * 0.40);
  vg.addColorStop(0, finMid); vg.addColorStop(0.75, finEdge); vg.addColorStop(1, wcAqRgba(finEdge, 0.35));
  ctx.fillStyle = vg;
  ctx.beginPath();
  ctx.moveTo(venSp.x + L * 0.02, venSp.y + venSp.halfW * 0.82);
  ctx.quadraticCurveTo(venSp.x - L * 0.02 + vWave * 0.5, venSp.y + L * 0.26, venSp.x - L * 0.14 + vWave, venSp.y + L * 0.40);
  ctx.quadraticCurveTo(venSp.x - L * 0.08, venSp.y + L * 0.22, venSp.x - L * 0.05, venSp.y + venSp.halfW * 0.82);
  ctx.closePath(); ctx.fill();

  // 8. Orbiting luminous pearls for Mythic Glass Butterfly (5x+)
  if (variant === 'butterfly' && !isLowPower && !isGhost) {
    for (var mi = 0; mi < 4; mi++) {
      var mang = (noAnim ? 0 : phase * 0.45) + mi * Math.PI * 0.5;
      var mx = tailAnchor.x - L * 0.12 + Math.cos(mang) * L * 0.68;
      var my = tailAnchor.y + Math.sin(mang) * L * 0.34;
      ctx.beginPath();
      ctx.arc(mx, my, Math.max(1.5, r * 0.11), 0, Math.PI * 2);
      ctx.fillStyle = (mi % 2 === 0) ? '#fef9c3' : '#a5f3fc';
      ctx.fill();
    }
  }

  // 9. Floating Crystal Glass Bubble Avatar right above the Betta's mid-back (100% unobstructed 3D body!)
  if (wcAqShowAvatar) {
    var bubBob = noAnim ? 0 : Math.sin(phase * 0.65 + 1.1) * 1.8;
    var bubX = 0;
    var bubY = -r * 1.12 + bubBob;
    var bubR = r * 0.66;
    wcAqDrawCrystalAvatarBubble(ctx, pl, pal, bubX, bubY, bubR, drawSign, totalPitch, isGhost, isSafeState, tier, isKingPlayer, isLowPower);
  }
}

function wcAqDrawBettaFish(ctx, pl, drawX, drawY, baseRad, isKingPlayer, plStreak, isSafeState, isDangerState, isUrgentWindow, isPanicWindow, isAnticipation, now, isLightTheme, isLowPower, noAnim, isGhost) {
  var tier = wcAqGetTier(plStreak);
  var tierCfg = WC_AQ_TIER_META[tier] || WC_AQ_TIER_META[0];
  var pal = isGhost ? (pl.pal || tierCfg.pal) : wcAqGetBettaPalette(pl, plStreak);
  var csNow = (wcAqState && typeof wcAqState.crowdScale === 'number') ? wcAqState.crowdScale : 1.0;
  var aliveTotal = Array.isArray(wcPlayers) ? wcPlayers.length : 0;
  var zDepth = isGhost ? 1.0 : wcAqGetFishDepth(pl, aliveTotal, isKingPlayer);
  var r = isGhost ? baseRad : (wcAqGetFishRadius(baseRad) * tierCfg.scale * zDepth);
  var dir = (isGhost ? pl.facing : (pl.aqFacing || 1)) >= 0 ? 1 : -1;
  var turnX = isGhost ? dir : (typeof pl.aqTurnX === 'number' ? pl.aqTurnX : dir);
  var drawScaleX = (Math.abs(turnX) < 0.28) ? (turnX >= 0 ? 0.28 : -0.28) : turnX;
  var drawSign = drawScaleX >= 0 ? 1 : -1;
  var pitch = isGhost ? 0 : (pl.aqPitch || 0);
  var swimSpd = isGhost ? 0 : (typeof pl.aqSpeed === 'number' ? pl.aqSpeed : Math.hypot(pl.vx || 0, pl.vy || 0));
  var isClash = (wcPhase === 'clash');
  var isDazed = !isGhost && isClash && isDangerState && !!pl.aqDazed;
  var flare = isGhost ? 0 : (isClash ? (isSafeState ? 1.0 : (isDazed ? 0.25 : 0.78)) : 0);
  var panic = (!isGhost && isDangerState && (isUrgentWindow || isDazed)) ? 1.0 : 0;
  var dynSpread = isGhost ? 1 : (typeof pl.aqFinSpread === 'number' ? pl.aqFinSpread : 1);
  var flareScale = (flare > 0.15) ? (1 + flare * 0.36) : dynSpread;

  // Slipstream wake ribbon behind fast-moving fish
  if (!isGhost && !isLowPower && !noAnim && Array.isArray(pl.aqTrail) && pl.aqTrail.length > 2) {
    ctx.save();
    ctx.beginPath();
    for (var ti = 0; ti < pl.aqTrail.length; ti++) {
      var tp = pl.aqTrail[ti];
      if (ti === 0) ctx.moveTo(tp.x, tp.y);
      else ctx.lineTo(tp.x, tp.y);
    }
    ctx.strokeStyle = isClash
      ? (tier >= 5 ? 'rgba(253, 224, 71, 0.45)' : 'rgba(254, 44, 85, 0.36)')
      : 'rgba(134, 239, 172, 0.36)';
    ctx.lineWidth = Math.max(2.4, r * 0.40);
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  var seed = wcAqHashId(pl.id || pl.name) * 0.17;
  var jx = 0, jy = 0;
  if (!isGhost && isAnticipation && isSafeState && !noAnim) {
    jx = (Math.random() - 0.5) * 2.4;
    jy = (Math.random() - 0.5) * 2.0;
  }
  // Gentle living buoyancy hover when gliding slowly or resting
  var hoverFactor = (!isGhost && !noAnim) ? Math.max(0, 1 - swimSpd * 0.65) : 0;
  var bobPhase = (typeof pl.aqBobPhase === 'number') ? pl.aqBobPhase : (now * 0.0024 + seed);
  var bobY = hoverFactor > 0.02 ? (Math.sin(bobPhase) * 2.1 * hoverFactor) : 0;
  ctx.translate(drawX + jx, drawY + jy + bobY);

  // Squash & stretch pop on safe leap or clash impact
  if (!isGhost && !noAnim && pl.popScale && Math.abs(pl.popScale - 1) > 0.015) {
    var dPop = Math.min(0.28, pl.popScale - 1);
    ctx.scale(1 + dPop * 0.72, 1 - dPop * 0.38);
  }

  // Continuous accumulated tail phase (zero phase-jump when speed/panic/flare shifts!)
  var tWave = noAnim
    ? 0
    : (isGhost
      ? (now * 0.002 + seed)
      : (typeof pl.aqTailPhase === 'number' ? pl.aqTailPhase : (now * 0.0085 + seed)));
  var wagAmp = isGhost ? 0.55 : (0.62 + Math.min(0.68, swimSpd * 0.22) + (flare > 0.3 ? 0.18 : 0) + (1 - Math.abs(turnX)) * 0.45);
  var wag = Math.sin(tWave) * wagAmp;
  var wagLag = Math.sin(tWave - 0.95) * wagAmp;
  var bodySway = (!isGhost && !noAnim) ? (-Math.sin(tWave - 0.35) * (0.042 + Math.min(0.052, swimSpd * 0.018))) : 0;
  var totalPitch = pitch + bodySway;

  if (isGhost) {
    ctx.globalAlpha = Math.max(0.22, 1 - (pl.age / Math.max(0.1, pl.ttl)));
    ctx.rotate(Math.sin(now * 0.008 + pl.phase) * 0.22 + Math.PI * 0.88);
  } else if (zDepth < 0.995) {
    // Subtle underwater depth attenuation for background swim lanes (stays sharp on 480p-720p)
    var depthT = Math.max(0, Math.min(1, (zDepth - 0.87) / 0.13));
    ctx.globalAlpha = 0.88 + 0.12 * depthT;
  }

  // Soft underwater contact shadow (stays grounded under buoyancy hover)
  ctx.save();
  ctx.fillStyle = isLightTheme ? 'rgba(56, 44, 32, 0.14)' : 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, r + 4.5 - bobY * 0.6, r * (1.12 - hoverFactor * 0.06), r * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 5x+ Emperor Golden Whirlpool Ring during Clash!
  if (!isGhost && tier >= 5 && isClash && !isLowPower) {
    ctx.save();
    ctx.rotate(noAnim ? 0 : (now * 0.005));
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.58)';
    ctx.lineWidth = 2.0;
    ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.arc(0, 0, r * 1.82, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(254, 44, 85, 0.44)';
    ctx.beginPath(); ctx.arc(0, 0, r * 2.1, 0.5, Math.PI * 1.65); ctx.stroke();
    ctx.restore();
  }

  // Orientation transform: rotate first then smooth 3D horizontal turn scale (zero shear!)
  ctx.save();
  if (!isGhost) ctx.rotate(drawSign * totalPitch);
  ctx.scale(drawScaleX, 1);

  // Dual Hydrodynamic Streak Slipstream Ribbons (3x+: subtle luminous flow behind tail!)
  if (!isGhost && tier >= 3 && !isLowPower) {
    ctx.save();
    var ribCol = tier >= 5 ? 'rgba(253, 224, 71, 0.56)' : (tier === 4 ? 'rgba(125, 211, 252, 0.50)' : 'rgba(251, 191, 36, 0.44)');
    var ribCol2 = tier >= 5 ? 'rgba(94, 234, 212, 0.40)' : (tier === 4 ? 'rgba(253, 224, 71, 0.34)' : 'rgba(254, 240, 138, 0.28)');
    ctx.lineCap = 'round';
    ctx.strokeStyle = ribCol;
    ctx.lineWidth = tier >= 5 ? 2.1 : 1.7;
    ctx.beginPath();
    ctx.moveTo(-r * 1.70, -r * 0.32 + wag * 2.4);
    ctx.quadraticCurveTo(-r * 2.35, -r * 0.62 - wag * 3.2, -r * 2.90, -r * 0.14 + wag * 3.6);
    ctx.stroke();
    ctx.strokeStyle = ribCol2;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-r * 1.65, r * 0.30 - wag * 2.0);
    ctx.quadraticCurveTo(-r * 2.25, r * 0.56 + wag * 2.8, -r * 2.75, r * 0.16 - wag * 3.0);
    ctx.stroke();
    ctx.restore();
  }

  // 2x Channa sleek curved hydro-glint behind dorsal/tail (replaces rough dashed ring)
  if (!isGhost && tier === 2 && !isLowPower) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = isLightTheme ? 'rgba(2, 132, 199, 0.36)' : 'rgba(125, 211, 252, 0.42)';
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(-r * 1.55, -r * 0.24 + wag * 2.0);
    ctx.quadraticCurveTo(-r * 2.10, -r * 0.46 - wag * 2.4, -r * 2.48, -r * 0.08 + wag * 2.8);
    ctx.stroke();
    ctx.restore();
  }

  // Show-Grade Contest Betta (1c Gacha / VIP !ikan) -> Next-Gen 3D Streak Evolution (1x-5x+) -> Regular Betta (0x)
  var blinkCycleEvo = ((now + Math.round(seed * 5000)) % 3800);
  var isBlinkingEvo = !isGhost && !noAnim && flare < 0.2 && panic < 0.2 && blinkCycleEvo < 130;
  var showSpec = (!isGhost && pl && pl.id && typeof wcAqGetUserShowSpec === 'function')
    ? wcAqGetUserShowSpec(pl.id, pl)
    : null;
  if (showSpec && typeof wcAqDrawShowGradeBetta === 'function') {
    var showBoost = 1.02 + 0.10 * Math.max(0, Math.min(1, (csNow - 0.58) / 0.42));
    wcAqDrawShowGradeBetta(
      ctx, pl, showSpec, r * showBoost, tWave, drawSign, totalPitch,
      isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim
    );
  } else if (tier >= 1) {
    wcAqDrawNextGenBettaTier(
      ctx, pl, pal, tier, r, wag, tWave, drawSign, totalPitch,
      isGhost, isBlinkingEvo, flare, panic, isSafeState, isKingPlayer, isLowPower, flareScale, noAnim
    );
  } else {
  // Multi-layer Tail (1 layer in low-power, 2 layers normal)
  if (!isLowPower) {
    wcAqDrawTailLayer(ctx, r, tier, wagLag, tWave - 1.1, pal, flareScale, 0);
  }
  wcAqDrawTailLayer(ctx, r, tier, wag, tWave, pal, flareScale, 1);

  // Dorsal, Anal & Ventral Fins — distinctly sculpted per Betta tail variety!
  var tailType = wcAqResolveTailType(pal, tier);
  var isDumbo = !!(pal && pal.dumbo);
  var finStretch = tier >= 4 ? 1.14 : (tier >= 3 ? 1.07 : 1.0);
  var finStroke = tier >= 4 ? '#fde047' : (pal.finRim ? pal.finTip : 'rgba(255,255,255,0.32)');
  var finStrokeW = tier >= 4 ? 1.1 : (pal.finRim ? Math.max(0.95, r * 0.068) : Math.max(0.65, r * 0.046));

  var dGrad = wcAqBuildFinGrad(ctx, -r * 0.25, -r * 0.72, -r * 0.72, -r * 1.98 * finStretch, pal, false);
  var aGrad = wcAqBuildFinGrad(ctx, -r * 0.20, r * 0.70, -r * 0.65, r * 1.92 * finStretch, pal, false);

  if (tailType === 'plakat') {
    // PLAKAT: Short, athletic, tight fighter dorsal & crisp trapezoidal anal fin
    ctx.beginPath();
    ctx.moveTo(r * 0.26, -r * 0.86);
    ctx.quadraticCurveTo(-r * 0.04, -r * (1.22 * flareScale * finStretch), -r * 0.78, -r * (1.14 * flareScale * finStretch) + wag * r * 0.10);
    ctx.lineTo(-r * 0.88, -r * 0.72);
    ctx.quadraticCurveTo(-r * 0.74, -r * 0.60, -r * 0.52, -r * 0.56);
    ctx.closePath();
    ctx.fillStyle = dGrad; ctx.fill(); ctx.strokeStyle = finStroke; ctx.lineWidth = finStrokeW; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(r * 0.36, r * 0.82);
    ctx.lineTo(r * 0.12, r * (1.26 * flareScale * finStretch));
    ctx.lineTo(-r * 0.92, r * (1.12 * flareScale * finStretch) - wag * r * 0.10);
    ctx.lineTo(-r * 0.66, r * 0.56);
    ctx.closePath();
    ctx.fillStyle = aGrad; ctx.fill(); ctx.strokeStyle = finStroke; ctx.lineWidth = finStrokeW; ctx.stroke();
  } else if (tailType === 'crowntail') {
    // CROWNTAIL (SERIT): Matching spiky comb-tooth dorsal & anal fins!
    ctx.beginPath();
    ctx.moveTo(r * 0.34, -r * 0.86);
    var dSpikes = [
      { px: r * 0.14, py: -r * 1.56, vx: -r * 0.06, vy: -r * 1.10 },
      { px: -r * 0.24, py: -r * 1.84, vx: -r * 0.44, vy: -r * 1.18 },
      { px: -r * 0.68, py: -r * 1.76, vx: -r * 0.82, vy: -r * 1.12 },
      { px: -r * 1.10, py: -r * 1.46, vx: -r * 0.84, vy: -r * 0.80 }
    ];
    for (var dsi = 0; dsi < dSpikes.length; dsi++) {
      var ds = dSpikes[dsi];
      ctx.lineTo(ds.px, ds.py * flareScale * finStretch + wag * r * (0.06 + dsi * 0.04));
      ctx.lineTo(ds.vx, ds.vy * flareScale * finStretch + wagLag * r * 0.06);
    }
    ctx.lineTo(-r * 0.56, -r * 0.56);
    ctx.closePath();
    ctx.fillStyle = dGrad; ctx.fill(); ctx.strokeStyle = finStroke; ctx.lineWidth = finStrokeW; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(r * 0.38, r * 0.80);
    var aSpikes = [
      { px: r * 0.14, py: r * 1.54, vx: -r * 0.06, vy: r * 1.08 },
      { px: -r * 0.26, py: r * 1.82, vx: -r * 0.46, vy: r * 1.16 },
      { px: -r * 0.72, py: r * 1.72, vx: -r * 0.84, vy: r * 1.06 },
      { px: -r * 1.12, py: r * 1.38, vx: -r * 0.82, vy: r * 0.76 }
    ];
    for (var asi = 0; asi < aSpikes.length; asi++) {
      var as = aSpikes[asi];
      ctx.lineTo(as.px, as.py * flareScale * finStretch - wag * r * (0.06 + asi * 0.04));
      ctx.lineTo(as.vx, as.vy * flareScale * finStretch - wagLag * r * 0.06);
    }
    ctx.lineTo(-r * 0.56, r * 0.52);
    ctx.closePath();
    ctx.fillStyle = aGrad; ctx.fill(); ctx.strokeStyle = finStroke; ctx.lineWidth = finStrokeW; ctx.stroke();
  } else if (tailType === 'doubletail') {
    // DOUBLETAIL: Extra-wide forward-starting symmetrical dorsal + broad anal fin
    ctx.beginPath();
    ctx.moveTo(r * 0.62, -r * 0.78);
    ctx.bezierCurveTo(r * 0.44, -r * (1.58 * flareScale * finStretch), -r * 0.44, -r * (1.88 * flareScale * finStretch) + wagLag * r * 0.16, -r * 1.08, -r * (1.42 * flareScale * finStretch) + wag * r * 0.20);
    ctx.quadraticCurveTo(-r * 0.90, -r * 0.86, -r * 0.56, -r * 0.56);
    ctx.closePath();
    ctx.fillStyle = dGrad; ctx.fill(); ctx.strokeStyle = finStroke; ctx.lineWidth = finStrokeW; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(r * 0.48, r * 0.78);
    ctx.bezierCurveTo(r * 0.24, r * (1.48 * flareScale * finStretch), -r * 0.48, r * (1.78 * flareScale * finStretch) - wagLag * r * 0.15, -r * 1.08, r * (1.36 * flareScale * finStretch) - wag * r * 0.18);
    ctx.quadraticCurveTo(-r * 0.86, r * 0.82, -r * 0.56, r * 0.52);
    ctx.closePath();
    ctx.fillStyle = aGrad; ctx.fill(); ctx.strokeStyle = finStroke; ctx.lineWidth = finStrokeW; ctx.stroke();
  } else if (tailType === 'veiltail') {
    // VEILTAIL (SLAYER): Swept-back slender ribbon dorsal & long drooping pointed anal veil
    ctx.beginPath();
    ctx.moveTo(r * 0.24, -r * 0.88);
    ctx.bezierCurveTo(-r * 0.08, -r * (1.34 * flareScale * finStretch), -r * 0.82, -r * (1.52 * flareScale * finStretch) + wagLag * r * 0.16, -r * 1.48, -r * (0.98 * flareScale * finStretch) + wag * r * 0.24);
    ctx.quadraticCurveTo(-r * 1.04, -r * 0.76, -r * 0.56, -r * 0.56);
    ctx.closePath();
    ctx.fillStyle = dGrad; ctx.fill(); ctx.strokeStyle = finStroke; ctx.lineWidth = finStrokeW; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(r * 0.36, r * 0.80);
    ctx.bezierCurveTo(r * 0.08, r * (1.58 * flareScale * finStretch), -r * 0.56, r * (2.02 * flareScale * finStretch) - wagLag * r * 0.18, -r * 1.42, r * (1.68 * flareScale * finStretch) - wag * r * 0.24);
    ctx.quadraticCurveTo(-r * 0.96, r * 0.92, -r * 0.56, r * 0.52);
    ctx.closePath();
    ctx.fillStyle = aGrad; ctx.fill(); ctx.strokeStyle = finStroke; ctx.lineWidth = finStrokeW; ctx.stroke();
  } else {
    // HALFMOON: Broad sweeping show curtains wrapping near the 180-degree tail
    ctx.beginPath();
    ctx.moveTo(r * 0.42, -r * 0.84);
    ctx.bezierCurveTo(r * 0.26, -r * (1.62 * flareScale * finStretch), -r * 0.48, -r * (1.92 * flareScale * finStretch) + wagLag * r * 0.16, -r * 1.06, -r * (1.46 * flareScale * finStretch) + wag * r * 0.20);
    ctx.quadraticCurveTo(-r * 0.88, -r * 0.86, -r * 0.56, -r * 0.56);
    ctx.closePath();
    ctx.fillStyle = dGrad; ctx.fill(); ctx.strokeStyle = finStroke; ctx.lineWidth = finStrokeW; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(r * 0.40, r * 0.80);
    ctx.bezierCurveTo(r * 0.16, r * (1.54 * flareScale * finStretch), -r * 0.50, r * (1.84 * flareScale * finStretch) - wagLag * r * 0.15, -r * 1.06, r * (1.40 * flareScale * finStretch) - wag * r * 0.18);
    ctx.quadraticCurveTo(-r * 0.84, r * 0.82, -r * 0.56, r * 0.52);
    ctx.closePath();
    ctx.fillStyle = aGrad; ctx.fill(); ctx.strokeStyle = finStroke; ctx.lineWidth = finStrokeW; ctx.stroke();
  }

  // Signature Betta Ventral Tie Fin (scales with variety!)
  var ventLen = tailType === 'plakat' ? 1.24 : (tailType === 'veiltail' ? 1.92 : 1.66);
  var ventGrad = ctx.createLinearGradient(r * 0.65, r * 0.72, r * 0.48, r * (ventLen * flareScale));
  ventGrad.addColorStop(0, pal.finBase || pal.bodyMid);
  ventGrad.addColorStop(0.52, pal.finMid || pal.finTip);
  ventGrad.addColorStop(1, pal.finTip);
  ctx.beginPath();
  ctx.moveTo(r * 0.72, r * 0.72);
  ctx.quadraticCurveTo(r * 0.84 + wag * r * 0.12, r * (ventLen * 0.78 * flareScale), r * (tailType === 'veiltail' ? 0.34 : 0.48) + wagLag * r * 0.16, r * (ventLen * flareScale));
  ctx.quadraticCurveTo(r * 0.64, r * (ventLen * 0.70), r * 0.54, r * 0.78);
  ctx.closePath();
  ctx.fillStyle = ventGrad; ctx.fill();

  // Far-side peeking Dumbo Ear behind throat (for 3D elephant-ear fullness!)
  if (isDumbo) {
    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.translate(r * 0.52, r * 0.78);
    ctx.rotate(0.45 - Math.sin(tWave * 1.25) * 0.18);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(r * 0.46, r * 0.12, r * 0.56, r * 0.58, r * 0.12, r * 0.64);
    ctx.bezierCurveTo(-r * 0.18, r * 0.58, -r * 0.24, r * 0.24, 0, 0);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.restore();
  }

  // Flaring Gill Beard ("Ngedok")
  if (flare > 0.15 && !isGhost) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, flare);
    ctx.beginPath();
    ctx.ellipse(r * 0.92, r * 0.18, r * (0.48 + flare * 0.22), r * (0.64 + flare * 0.24), 0.18, 0, Math.PI * 2);
    var gg = ctx.createRadialGradient(r * 0.92, r * 0.1, 1, r * 0.92, r * 0.18, r * 0.85);
    gg.addColorStop(0, '#090d16'); gg.addColorStop(0.7, '#1e293b'); gg.addColorStop(1, tier >= 5 ? '#fbbf24' : '#fe2c55');
    ctx.fillStyle = gg; ctx.fill();
    ctx.strokeStyle = tier >= 5 ? '#fde047' : '#fe2c55'; ctx.lineWidth = Math.max(1.2, r * 0.08); ctx.stroke();
    ctx.restore();
  }

  // Sculpted Sleek Teardrop 3D Body Shell (harmonized with Next-Gen 3D Bettas, compact for 30+ fish!)
  var noseX = r * 1.62;
  var bodyGrad = ctx.createLinearGradient(noseX * 0.6, -r, -r * 0.95, r);
  bodyGrad.addColorStop(0, pal.bodyHi);
  bodyGrad.addColorStop(0.36, pal.bodyMid);
  bodyGrad.addColorStop(0.74, pal.bodyMidTail || wcAqMixHex(pal.bodyMid, pal.bodyDark, 0.45));
  bodyGrad.addColorStop(1, pal.bodyDark);
  ctx.beginPath();
  ctx.moveTo(noseX, -r * 0.03);
  ctx.bezierCurveTo(r * 1.48, -r * 0.72, r * 0.62, -r * 1.05, -r * 0.14, -r * 0.98);
  ctx.bezierCurveTo(-r * 0.72, -r * 0.86, -r * 1.04, -r * 0.42, -r * 1.08, 0);
  ctx.bezierCurveTo(-r * 1.04, r * 0.42, -r * 0.72, r * 0.86, -r * 0.14, r * 0.98);
  ctx.bezierCurveTo(r * 0.66, r * 1.04, r * 1.44, r * 0.70, noseX, r * 0.12);
  ctx.quadraticCurveTo(noseX + r * 0.05, r * 0.04, noseX, -r * 0.03);
  ctx.closePath();
  ctx.fillStyle = bodyGrad; ctx.fill();
  // 3D Volumetric Wet Gloss, Ventral Water-Bounce & Dual-Tone Gill Operculum Contour
  if (!isLowPower) {
    ctx.save();
    ctx.clip();
    wcAqDrawBody3DGloss(ctx, r * 0.24, -r * 0.64, r * 0.16, r * 0.66, r * 0.92, r * 0.22, -0.09);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.lineWidth = Math.max(0.95, r * 0.06);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(r * 0.72, r * 0.05, r * 0.42, Math.PI * 0.66, Math.PI * 1.32);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = Math.max(0.55, r * 0.034);
    ctx.beginPath();
    ctx.arc(r * 0.76, r * 0.05, r * 0.42, Math.PI * 0.70, Math.PI * 1.28);
    ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = isSafeState ? '#4ade80' : (flare > 0.4 ? '#fe2c55' : (tier >= 4 ? '#fde047' : 'rgba(255,255,255,0.34)'));
  ctx.lineWidth = Math.max(0.95, r * 0.068); ctx.stroke();

  // Strain-specific Scales, Armor & Marbling Markings
  if ((tier >= 3 || pal.armor) && !isLowPower) {
    ctx.save();
    if (pal.armor) {
      // Metallic Platinum Dragon / Black Samurai dorsal armor sheen
      ctx.fillStyle = tier === 3 ? 'rgba(255, 255, 255, 0.42)' : 'rgba(241, 245, 249, 0.58)';
      ctx.beginPath();
      ctx.ellipse(r * 0.18, -r * 0.72, r * 0.68, r * 0.22, -0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = tier >= 5
      ? 'rgba(255, 251, 235, 0.82)'
      : (tier === 3 ? 'rgba(71, 85, 105, 0.45)' : 'rgba(248, 250, 252, 0.68)');
    ctx.lineWidth = 1.05;
    for (var dsi = 0; dsi < 3; dsi++) {
      ctx.beginPath();
      ctx.arc(-r * (0.72 + dsi * 0.13), (dsi - 1) * r * 0.21, r * 0.13, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (pal.spot2) {
    ctx.save();
    ctx.fillStyle = pal.spot2;
    ctx.globalAlpha = 0.62;
    ctx.beginPath();
    ctx.ellipse(-r * 0.78, -r * 0.34, r * 0.15, r * 0.10, -0.35, 0, Math.PI * 2);
    ctx.ellipse(-r * 0.90, r * 0.24, r * 0.11, r * 0.08, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (pal.spot && (tier < 3 || pal.koiPattern)) {
    ctx.save();
    ctx.fillStyle = pal.spot;
    ctx.globalAlpha = pal.koiPattern ? 0.86 : (pal.spot2 ? 0.78 : 0.48);
    ctx.beginPath();
    ctx.ellipse(-r * 0.84, -r * 0.12, r * 0.13, r * 0.09, -0.3, 0, Math.PI * 2);
    ctx.ellipse(-r * 0.68, r * 0.22, r * 0.11, r * 0.08, 0.2, 0, Math.PI * 2);
    if (pal.koiPattern) {
      ctx.ellipse(r * 0.42, -r * 0.62, r * 0.18, r * 0.11, -0.22, 0, Math.PI * 2);
      ctx.ellipse(r * 0.52, r * 0.52, r * 0.16, r * 0.10, 0.28, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  }

  // Expressive Glossy 3D Iris Eye
  var ex = r * 1.10, ey = -r * 0.16, eyeR = r * 0.24;
  var blinkCycle = ((now + Math.round(seed * 5000)) % 3800);
  var isBlinking = !isGhost && !noAnim && flare < 0.2 && panic < 0.2 && blinkCycle < 130;

  if (isGhost) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.4, r * 0.11); ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - eyeR * 0.7, ey - eyeR * 0.7); ctx.lineTo(ex + eyeR * 0.7, ey + eyeR * 0.7);
    ctx.moveTo(ex + eyeR * 0.7, ey - eyeR * 0.7); ctx.lineTo(ex - eyeR * 0.7, ey + eyeR * 0.7);
    ctx.stroke();
  } else if (isBlinking) {
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.4, r * 0.11); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(ex, ey + eyeR * 0.2, eyeR * 0.75, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else {
    var drawEyeR = eyeR * (panic > 0.4 ? 1.14 : 1.0);
    var irisG = ctx.createRadialGradient(ex - drawEyeR * 0.2, ey - drawEyeR * 0.2, drawEyeR * 0.1, ex, ey, drawEyeR);
    irisG.addColorStop(0, '#ffffff');
    irisG.addColorStop(0.58, wcAqMixHex('#ffffff', pal.finTip || pal.finMid || '#38bdf8', 0.42));
    irisG.addColorStop(1, wcAqMixHex(pal.finMid || '#1e293b', '#0f172a', 0.45));
    ctx.beginPath(); ctx.arc(ex, ey, drawEyeR, 0, Math.PI * 2);
    ctx.fillStyle = irisG; ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.82)'; ctx.lineWidth = Math.max(0.8, r * 0.055); ctx.stroke();

    var pupR = drawEyeR * (panic > 0.4 ? 0.42 : 0.60);
    ctx.beginPath(); ctx.arc(ex + eyeR * 0.12, ey + (flare > 0.4 ? 0.45 : 0), pupR, 0, Math.PI * 2);
    ctx.fillStyle = '#020617'; ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + eyeR * 0.28, ey - eyeR * 0.24, eyeR * 0.25, 0, Math.PI * 2);
    ctx.arc(ex - eyeR * 0.08, ey + eyeR * 0.22, eyeR * 0.11, 0, Math.PI * 2);
    ctx.fill();

    if (flare > 0.3) {
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.5, r * 0.12); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex - eyeR * 1.05, ey - eyeR * 1.05); ctx.lineTo(ex + eyeR * 1.05, ey - eyeR * 0.42); ctx.stroke();
    }
  }
  ctx.beginPath(); ctx.ellipse(ex - r * 0.08, ey + r * 0.36, r * 0.18, r * 0.10, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(254, 44, 85, 0.42)'; ctx.fill();

  if (panic > 0.4 && !isGhost) {
    ctx.beginPath(); ctx.arc(noseX - r * 0.10, r * 0.12, r * 0.11, 0, Math.PI * 2);
    ctx.fillStyle = '#7f1d1d'; ctx.fill();
    ctx.strokeStyle = '#fda4af'; ctx.lineWidth = Math.max(0.7, r * 0.05); ctx.stroke();
    if (!isLowPower) {
      ctx.beginPath();
      ctx.moveTo(ex - r * 0.32, ey - r * 0.55);
      ctx.quadraticCurveTo(ex - r * 0.44, ey - r * 0.28, ex - r * 0.32, ey - r * 0.22);
      ctx.quadraticCurveTo(ex - r * 0.20, ey - r * 0.28, ex - r * 0.32, ey - r * 0.55);
      ctx.fillStyle = '#7dd3fc'; ctx.fill();
    }
  } else if (!isGhost) {
    ctx.strokeStyle = '#fff1f2'; ctx.lineWidth = Math.max(1.0, r * 0.075); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(noseX - r * 0.12, r * 0.06, r * 0.13, 0.1 * Math.PI, 0.72 * Math.PI); ctx.stroke();
  }

  // Viewer Profile Photo — either Floating Crystal Water Bubble above head ('bubble') OR Inlaid Body Lens ('body')
  var photoX = -r * 0.10;
  var duoTwinBub = !isGhost && pl && typeof wcDuoUsesAquariumTwinBubble === 'function' && wcDuoUsesAquariumTwinBubble(pl);
  if (wcAqShowAvatar && wcAqAvatarStyle === 'bubble' && typeof wcAqDrawCrystalAvatarBubble === 'function') {
    var regBubBob = noAnim ? 0 : Math.sin(tWave * 0.65 + 1.1) * 1.6;
    wcAqDrawCrystalAvatarBubble(ctx, pl, pal, -r * 0.04, -r * 1.42 + regBubBob, r * 0.68, drawSign, totalPitch, isGhost, isSafeState, tier, isKingPlayer, isLowPower);
  } else if (wcAqShowAvatar && !duoTwinBub) {
    var photoR = r * 0.80;
    // Subtle recessed bezel shadow so lens sits organically inside 3D body
    ctx.beginPath();
    ctx.arc(photoX, r * 0.04, photoR * 1.06, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(3, 8, 18, 0.34)';
    ctx.fill();

    ctx.save();
    ctx.translate(photoX, 0);
    ctx.scale(drawSign, 1);
    if (!isGhost) ctx.rotate(-drawSign * totalPitch);
    ctx.beginPath(); ctx.arc(0, 0, photoR, 0, Math.PI * 2); ctx.clip();
    var avImg = (pl.av && pl.av.img && pl.av.img.complete && pl.av.img.naturalWidth > 0) ? pl.av.img : null;
    if (avImg) {
      ctx.drawImage(avImg, -photoR, -photoR, photoR * 2, photoR * 2);
    } else {
      ctx.fillStyle = pl.color || pal.bodyMid;
      ctx.fillRect(-photoR, -photoR, photoR * 2, photoR * 2);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 ' + Math.round(photoR * 0.9) + 'px Outfit, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var safeInit3 = (typeof getSafeNameInitials === 'function')
        ? getSafeNameInitials(pl.name, pl.id, 2)
        : String(pl.name || 'P').slice(0, 2).toUpperCase();
      ctx.fillText(safeInit3, 0, 1);
    }
    // Curved radial glass bubble dome & aquatic inner caustic rim
    var dome = ctx.createRadialGradient(-photoR * 0.34, -photoR * 0.40, photoR * 0.08, 0, 0, photoR);
    dome.addColorStop(0, 'rgba(255, 255, 255, 0.50)');
    dome.addColorStop(0.38, 'rgba(255, 255, 255, 0.12)');
    dome.addColorStop(0.80, 'rgba(186, 230, 253, 0.05)');
    dome.addColorStop(1, 'rgba(186, 230, 253, 0.30)');
    ctx.fillStyle = dome;
    ctx.fillRect(-photoR, -photoR, photoR * 2, photoR * 2);

    // Crisp upper-left crescent glass specular gleam
    ctx.fillStyle = 'rgba(255, 255, 255, 0.80)';
    ctx.beginPath();
    ctx.ellipse(-photoR * 0.42, -photoR * 0.44, photoR * 0.22, photoR * 0.10, -0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.beginPath(); ctx.arc(photoX, 0, photoR, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(1.25, r * 0.09);
    ctx.strokeStyle = isSafeState ? '#4ade80' : ((isKingPlayer || tier >= 3) ? '#ffd54f' : 'rgba(224, 242, 254, 0.86)');
    ctx.stroke();
  }

  // Pectoral Fin below bezel — Giant ruffled pearlescent fan for DUMBO EAR, compact translucent fin for standard!
  var pecPhase = (typeof pl.aqPecPhase === 'number') ? pl.aqPecPhase : (tWave * 1.4);
  var pecFlutter = noAnim ? 0 : Math.sin(pecPhase) * (0.28 + hoverFactor * 0.42);
  var pecTuck = Math.min(0.45, swimSpd * 0.14);
  ctx.save();
  ctx.translate(photoX + r * 0.34, r * 0.62);
  ctx.rotate(pecFlutter + pecTuck);
  if (isDumbo) {
    // Iconic Giant Betta Dumbo Ear (Big Ear) ruffled translucent wing!
    var earGrad = ctx.createRadialGradient(0, 0, r * 0.08, -r * 0.28, r * 0.18, r * 0.92);
    earGrad.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
    earGrad.addColorStop(0.55, 'rgba(241, 245, 249, 0.82)');
    earGrad.addColorStop(1, pal.finMid || 'rgba(226, 232, 240, 0.68)');
    ctx.beginPath();
    ctx.moveTo(r * 0.08, -r * 0.06);
    ctx.bezierCurveTo(-r * 0.24, -r * 0.48, -r * 0.92, -r * 0.36, -r * 0.88, r * 0.14);
    ctx.bezierCurveTo(-r * 0.84, r * 0.62, -r * 0.26, r * 0.74, r * 0.12, r * 0.26);
    ctx.closePath();
    ctx.fillStyle = earGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = Math.max(0.9, r * 0.06);
    ctx.stroke();
    // Delicate dumbo ear wing rays
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = Math.max(0.55, r * 0.036);
    for (var er = -2; er <= 2; er++) {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.05);
      ctx.lineTo(-r * 0.72, r * (0.08 + er * 0.18));
      ctx.stroke();
    }
  } else {
    var sPecG = ctx.createRadialGradient(0, 0, r * 0.04, -r * 0.18, 0, r * 0.42);
    sPecG.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
    sPecG.addColorStop(0.58, wcAqRgba(pal.finTip || '#e2e8f0', 0.40));
    sPecG.addColorStop(1, 'rgba(255, 255, 255, 0.08)');
    ctx.beginPath();
    ctx.ellipse(-r * 0.18, 0, r * 0.35, r * (0.17 + hoverFactor * 0.03), -0.35, 0, Math.PI * 2);
    ctx.fillStyle = sPecG;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = Math.max(0.55, r * 0.036);
    ctx.stroke();
  }
  ctx.restore();

  // Crown for Top-Wins King (0x Betta)
  if (!isGhost && isKingPlayer) {
    ctx.save();
    ctx.translate(r * 0.80, -r * 0.88);
    ctx.rotate(0.18);
    wcAqDrawSpeciesCrown(ctx, 0, 0, r * 0.44, true, null);
    ctx.restore();
  }
  } // end 0x Betta branch

  ctx.restore(); // end facing + pitch

  // KO Ghost spinning dizzy stars upright above fish
  if (isGhost) {
    ctx.restore();
    ctx.save();
    ctx.translate(drawX, drawY);
    wcAqDrawDizzyStars(ctx, 0, -r * 1.15, r, now);
    ctx.restore();
    return;
  }

  // Subtle dashed safe bubble ring (or dazed dizzy mini-stars if hit 1x in 2-hit Betta Clash!)
  if (isDazed) {
    wcAqDrawDizzyStars(ctx, 0, tier >= 1 ? (-r * 1.98) : (-r * 1.18), r * 0.72, now);
  } else if (isSafeState) {
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, r * 1.24, 0, Math.PI * 2);
    ctx.strokeStyle = isLightTheme ? 'rgba(21, 128, 61, 0.42)' : 'rgba(74, 222, 128, 0.44)';
    ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]); ctx.stroke();
    ctx.restore();
  }

  // Skip individual corner badge & nameplate when Aquarium Duo renders a shared Crystal Twin Water Bubble above the pair
  if (!isGhost && pl && typeof wcDuoUsesAquariumTwinBubble === 'function' && wcDuoUsesAquariumTwinBubble(pl)) {
    ctx.restore();
    return;
  }

  // Corner Status Badge (Green Check / Dazed 1-HP / Urgent !) & Streak Pill
  var badgeScale = Math.max(0.76, Math.min(1.0, csNow + 0.12));
  var bx = tier >= 1 ? (r * 0.92) : (r * 0.85);
  var by = tier >= 1 ? (-r * 0.88) : (-r * 0.80);
  if (isSafeState) {
    ctx.beginPath(); ctx.arc(bx, by, 6.2 * badgeScale, 0, Math.PI * 2);
    ctx.fillStyle = '#16a34a'; ctx.fill();
    ctx.lineWidth = 1.4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.7 * badgeScale; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(bx - 2.4 * badgeScale, by + 0.1); ctx.lineTo(bx - 0.5 * badgeScale, by + 2.1 * badgeScale); ctx.lineTo(bx + 2.8 * badgeScale, by - 1.9 * badgeScale); ctx.stroke();
  } else if (isDazed) {
    ctx.beginPath(); ctx.arc(bx, by, 6.4 * badgeScale, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b'; ctx.fill();
    ctx.lineWidth = 1.3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.fillStyle = '#1c140d'; ctx.font = '900 ' + (8 * badgeScale).toFixed(1) + 'px Outfit, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('1', bx, by + 0.4);
  } else if (isDangerState && isUrgentWindow) {
    ctx.beginPath(); ctx.arc(bx, by, 5.8 * badgeScale, 0, Math.PI * 2);
    ctx.fillStyle = (wcPhase === 'lag_grace') ? '#ea580c' : '#e11d48'; ctx.fill();
    ctx.lineWidth = 1.3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 ' + (8.5 * badgeScale).toFixed(1) + 'px Outfit, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', bx, by + 0.4);
  }

  // Crisp Satin Nameplate Pill underneath fish — sharper 480p-720p readability + VIP gold crown badge!
  var aliveCount = aliveTotal;
  var isCompactPill = (csNow < 0.86 || aliveCount >= 18);
  var isVipMemberPl = !!(pl && pl.id && typeof wcAqHasActiveVipMember === 'function' && wcAqHasActiveVipMember(pl.id));
  var maxChars = aliveCount > 24 ? 7 : (aliveCount > 14 ? 8 : 10);
  var dispName = (typeof truncateGraphemes === 'function')
    ? truncateGraphemes(pl.name, maxChars, '…')
    : (pl.name.length > maxChars ? (pl.name.slice(0, maxChars - 1) + '…') : pl.name);
  var nameFontPx = isCompactPill ? (csNow < 0.72 ? 8.2 : 8.6) : 9.4;
  var streakFontPx = isCompactPill ? 7.8 : 8.4;
  ctx.font = '800 ' + nameFontPx + 'px Outfit, "Twemoji Country Flags", sans-serif';
  var tw = ctx.measureText(dispName).width;
  var hasStreakCap = (plStreak >= 1);
  var showVipCrown = isVipMemberPl && !hasStreakCap;
  var sbTxt = hasStreakCap ? (plStreak + '×') : '';
  ctx.font = '900 ' + streakFontPx + 'px Outfit, sans-serif';
  var capW = hasStreakCap ? Math.max(isCompactPill ? 21 : 24, ctx.measureText(sbTxt).width + (isCompactPill ? 11 : 13)) : 0;
  var crownPad = showVipCrown ? (isCompactPill ? 11 : 12.5) : 0;
  var nameW = Math.max(isCompactPill ? 28 : 34, tw + crownPad + (isCompactPill ? 9 : 11));
  var pw = Math.min(Math.max(isCompactPill ? 38 : 44, r * 2.65 + (hasStreakCap ? capW * 0.74 : (isCompactPill ? 10 : 12))), nameW + capW);
  var ph = hasStreakCap ? (isCompactPill ? 12.5 : 14.0) : (isCompactPill ? 11.8 : 13.2);
  var padScale = Math.max(0.65, csNow);
  var py = r + (isCompactPill ? 4.4 : 5.6) + ((showSpec && showSpec.nameplatePad) ? (showSpec.nameplatePad * padScale) : 0);
  var px0 = -pw * 0.5;

  // Main satin pill body with natural subtle drop shadow (no AI neon glow)
  ctx.save();
  if (!isLowPower) {
    ctx.save();
    wcAqRoundRectPath(ctx, px0, py + 1.2, pw, ph, ph * 0.5);
    ctx.fillStyle = isLightTheme ? 'rgba(66, 52, 40, 0.24)' : 'rgba(0, 0, 0, 0.36)';
    ctx.fill();
    ctx.restore();
  }
  wcAqRoundRectPath(ctx, px0, py, pw, ph, ph * 0.5);
  var pillGrad = ctx.createLinearGradient(px0, py, px0, py + ph);
  if (isSafeState) {
    if (isKingPlayer) {
      pillGrad.addColorStop(0, '#d97706'); pillGrad.addColorStop(1, '#92400e');
    } else if (isLightTheme) {
      pillGrad.addColorStop(0, '#16a34a'); pillGrad.addColorStop(1, '#14532d');
    } else {
      pillGrad.addColorStop(0, '#22c55e'); pillGrad.addColorStop(1, '#15803d');
    }
  } else if (isVipMemberPl) {
    if (isLightTheme) {
      pillGrad.addColorStop(0, '#5c4028'); pillGrad.addColorStop(1, '#362314');
    } else {
      pillGrad.addColorStop(0, 'rgba(30, 27, 46, 0.96)'); pillGrad.addColorStop(1, 'rgba(15, 18, 32, 0.96)');
    }
  } else if (isLightTheme) {
    pillGrad.addColorStop(0, 'rgba(82, 65, 50, 0.94)'); pillGrad.addColorStop(1, 'rgba(54, 42, 32, 0.95)');
  } else {
    pillGrad.addColorStop(0, 'rgba(26, 36, 56, 0.94)'); pillGrad.addColorStop(1, 'rgba(11, 17, 30, 0.96)');
  }
  ctx.fillStyle = pillGrad;
  ctx.fill();

  // Subtle top satin rim sheen inside pill
  if (!isLowPower) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(px0 + 2, py, pw - 4, ph * 0.42);
    ctx.restore();
  }

  // Integrated Streak Badge Cap on left side of pill
  if (hasStreakCap) {
    ctx.save();
    ctx.clip();
    var capG = ctx.createLinearGradient(px0, py, px0, py + ph);
    if (tier >= 5) {
      capG.addColorStop(0, '#14b8a6'); capG.addColorStop(1, '#0f766e');
    } else if (tier === 4) {
      capG.addColorStop(0, '#3b82f6'); capG.addColorStop(1, '#1d4ed8');
    } else if (tier === 3) {
      capG.addColorStop(0, '#f59e0b'); capG.addColorStop(1, '#b45309');
    } else if (tier === 2) {
      capG.addColorStop(0, '#0ea5e9'); capG.addColorStop(1, '#0369a1');
    } else {
      capG.addColorStop(0, '#ef4444'); capG.addColorStop(1, '#b91c1c');
    }
    ctx.fillStyle = capG;
    ctx.fillRect(px0, py, capW, ph);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.fillRect(px0 + capW - 0.8, py + 1.5, 0.8, ph - 3);
    ctx.restore();

    var fx = px0 + 5.8;
    var fy = py + ph * 0.54;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(fx, fy - 3.6);
    ctx.quadraticCurveTo(fx + 2.6, fy - 1.2, fx + 2.1, fy + 1.4);
    ctx.quadraticCurveTo(fx + 1.3, fy + 3.2, fx, fy + 3.0);
    ctx.quadraticCurveTo(fx - 1.7, fy + 3.0, fx - 2.1, fy + 1.2);
    ctx.quadraticCurveTo(fx - 2.4, fy - 0.8, fx, fy - 3.6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 ' + streakFontPx + 'px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sbTxt, px0 + 9.4 + (capW - 9.4) * 0.5, py + ph * 0.54);
  }

  // Crisp pill border (gold-trimmed for VIP members, tier-tinted when on streak!)
  wcAqRoundRectPath(ctx, px0, py, pw, ph, ph * 0.5);
  ctx.lineWidth = (isVipMemberPl || hasStreakCap) ? 1.2 : 1.0;
  var streakStroke = tier >= 5 ? '#5eead4' : (tier === 4 ? '#93c5fd' : (tier === 3 ? '#fde047' : (tier === 2 ? '#7dd3fc' : '#fca5a5')));
  ctx.strokeStyle = isSafeState
    ? ((isKingPlayer || isVipMemberPl) ? '#fde047' : '#86efac')
    : (isDangerState ? '#fe2c55' : (isVipMemberPl ? '#fde047' : (hasStreakCap ? streakStroke : 'rgba(255,255,255,0.28)')));
  ctx.stroke();

  // Mini vector gold crown icon on left for VIP members
  if (showVipCrown) {
    var cx = px0 + 7.2;
    var cy = py + ph * 0.54;
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(cx - 3.6, cy + 2.2);
    ctx.lineTo(cx - 4.0, cy - 1.6);
    ctx.lineTo(cx - 1.5, cy + 0.2);
    ctx.lineTo(cx, cy - 2.6);
    ctx.lineTo(cx + 1.5, cy + 0.2);
    ctx.lineTo(cx + 4.0, cy - 1.6);
    ctx.lineTo(cx + 3.6, cy + 2.2);
    ctx.closePath();
    ctx.fill();
  }

  // Player name with subtle crisp drop shadow for 480p-720p mobile clarity
  ctx.font = '800 ' + nameFontPx + 'px Outfit, "Twemoji Country Flags", sans-serif';
  ctx.fillStyle = isVipMemberPl && !isSafeState ? '#fef9c3' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  var leftUsed = capW + crownPad;
  var textCenterX = leftUsed > 0 ? (px0 + leftUsed + (pw - leftUsed) * 0.5) : 0;
  var textMaxW = Math.max(16, pw - leftUsed - 6);
  if (!isLowPower) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 1.8;
    ctx.shadowOffsetY = 0.8;
  }
  ctx.fillText(dispName, textCenterX, py + ph * 0.54, textMaxW);
  ctx.restore();

  ctx.restore();
}

function wcAqDrawBackground(ctx, now, isLightTheme, isLowPower, noAnim, isWarn, isLag, isClash, isAnticipation, aliveList) {
  var pulse = 0.5 + 0.5 * Math.sin(now * 0.012);
  var T = WC_AQ_TANK;

  // Air gap above waterline
  ctx.fillStyle = isLightTheme ? '#d8ccba' : '#09131f';
  ctx.fillRect(T.x, T.y, T.w, WC_AQ_WATER_TOP - T.y + 8);

  // Back water surface layer (depth parallax)
  ctx.beginPath();
  ctx.moveTo(T.x, WC_AQ_WATER_TOP - 2);
  for (var bx = T.x; bx <= T.x + T.w; bx += 14) {
    var bwy = WC_AQ_WATER_TOP - 1 + (noAnim ? 0 : Math.sin(bx * 0.038 - now * 0.0021) * 2.1);
    ctx.lineTo(bx, bwy);
  }
  ctx.lineTo(T.x + T.w, WC_AQ_WATER_TOP + 12);
  ctx.lineTo(T.x, WC_AQ_WATER_TOP + 12);
  ctx.closePath();
  ctx.fillStyle = isLightTheme ? 'rgba(176, 206, 204, 0.55)' : 'rgba(14, 72, 106, 0.55)';
  ctx.fill();

  // Main water body gradient (surface sloshes visibly on Clash bites & Finisher KOs!)
  var sloshAmp = noAnim ? 0 : (wcAqState.surfaceSlosh || 0);
  var waterGrad = ctx.createLinearGradient(0, WC_AQ_WATER_TOP, 0, T.y + T.h);
  if (isLightTheme) {
    waterGrad.addColorStop(0, '#d7e8e6');
    waterGrad.addColorStop(0.55, '#bdd7d6');
    waterGrad.addColorStop(1, '#9ebdbf');
  } else {
    waterGrad.addColorStop(0, '#0f3f5c');
    waterGrad.addColorStop(0.55, '#0a2940');
    waterGrad.addColorStop(1, '#061929');
  }
  ctx.fillStyle = waterGrad;
  ctx.beginPath();
  ctx.moveTo(T.x, WC_AQ_WATER_TOP);
  for (var wx = T.x; wx <= T.x + T.w; wx += 10) {
    var sloshW = sloshAmp > 0.1 ? (Math.sin(wx * 0.028 + now * 0.015) * sloshAmp) : 0;
    var wy = WC_AQ_WATER_TOP + (noAnim ? 0 : (Math.sin(wx * 0.045 + now * 0.0028) * 2.5 + Math.cos(wx * 0.02 - now * 0.0018) * 1.3 + sloshW));
    ctx.lineTo(wx, wy);
  }
  ctx.lineTo(T.x + T.w, T.y + T.h);
  ctx.lineTo(T.x, T.y + T.h);
  ctx.closePath();
  ctx.fill();

  // Crisp waterline meniscus + surface pop ripples
  ctx.beginPath();
  for (var wx2 = T.x; wx2 <= T.x + T.w; wx2 += 10) {
    var sloshW2 = sloshAmp > 0.1 ? (Math.sin(wx2 * 0.028 + now * 0.015) * sloshAmp) : 0;
    var wy2 = WC_AQ_WATER_TOP + (noAnim ? 0 : (Math.sin(wx2 * 0.045 + now * 0.0028) * 2.5 + Math.cos(wx2 * 0.02 - now * 0.0018) * 1.3 + sloshW2));
    if (wx2 === T.x) ctx.moveTo(wx2, wy2);
    else ctx.lineTo(wx2, wy2);
  }
  ctx.strokeStyle = isLightTheme ? 'rgba(255, 255, 255, 0.78)' : 'rgba(186, 230, 253, 0.42)';
  ctx.lineWidth = 2.0;
  ctx.stroke();

  for (var swi = 0; swi < wcAqState.surfaceWaves.length; swi++) {
    var sw = wcAqState.surfaceWaves[swi];
    var swp = sw.age / sw.ttl;
    ctx.save();
    ctx.globalAlpha = (1 - swp) * 0.65;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(sw.x, WC_AQ_WATER_TOP + 1, 4 + swp * 16, 1.8, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  var aqCx = T.x + T.w * 0.5;

  // Natural 2-layer river sandbed (distant ridge + foreground textured sand, zero sliding spotlights)
  ctx.beginPath();
  ctx.moveTo(T.x, WC_AQ_SAND_Y - 1);
  ctx.quadraticCurveTo(T.x + T.w * 0.25, WC_AQ_SAND_Y - 9, T.x + T.w * 0.52, WC_AQ_SAND_Y - 3);
  ctx.quadraticCurveTo(T.x + T.w * 0.80, WC_AQ_SAND_Y + 2, T.x + T.w, WC_AQ_SAND_Y - 6);
  ctx.lineTo(T.x + T.w, T.y + T.h);
  ctx.lineTo(T.x, T.y + T.h);
  ctx.closePath();
  ctx.fillStyle = isLightTheme ? '#b79f80' : '#1b262e';
  ctx.fill();

  // Aquatic plants rooted naturally between back and front sand layers
  var sway = noAnim ? 0 : Math.sin(now * 0.0018) * 5;
  wcAqDrawPlant(ctx, T.x + 48, WC_AQ_SAND_Y + 4, 42, sway, isLightTheme, 0);
  wcAqDrawPlant(ctx, T.x + T.w - 28, WC_AQ_SAND_Y + 3, 52, -sway * 0.9, isLightTheme, 1);

  // Foreground natural river sand slope
  var sandGrad = ctx.createLinearGradient(0, WC_AQ_SAND_Y - 5, 0, T.y + T.h);
  if (isLightTheme) {
    sandGrad.addColorStop(0, '#d3c0a1');
    sandGrad.addColorStop(0.55, '#bca482');
    sandGrad.addColorStop(1, '#9c8363');
  } else {
    sandGrad.addColorStop(0, '#2d3a40');
    sandGrad.addColorStop(0.50, '#1e282e');
    sandGrad.addColorStop(1, '#12191e');
  }
  ctx.fillStyle = sandGrad;
  ctx.beginPath();
  ctx.moveTo(T.x, WC_AQ_SAND_Y + 3);
  ctx.quadraticCurveTo(T.x + T.w * 0.30, WC_AQ_SAND_Y - 5, T.x + T.w * 0.56, WC_AQ_SAND_Y + 2);
  ctx.quadraticCurveTo(T.x + T.w * 0.80, WC_AQ_SAND_Y + 6, T.x + T.w, WC_AQ_SAND_Y - 1);
  ctx.lineTo(T.x + T.w, T.y + T.h);
  ctx.lineTo(T.x, T.y + T.h);
  ctx.closePath();
  ctx.fill();

  // Soft top sand crest highlight
  ctx.beginPath();
  ctx.moveTo(T.x, WC_AQ_SAND_Y + 3);
  ctx.quadraticCurveTo(T.x + T.w * 0.30, WC_AQ_SAND_Y - 5, T.x + T.w * 0.56, WC_AQ_SAND_Y + 2);
  ctx.quadraticCurveTo(T.x + T.w * 0.80, WC_AQ_SAND_Y + 6, T.x + T.w, WC_AQ_SAND_Y - 1);
  ctx.strokeStyle = isLightTheme ? 'rgba(255, 248, 232, 0.45)' : 'rgba(166, 186, 194, 0.18)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Fine deterministic river-sand grain specks (organic mineral texture)
  var grainStep = isLowPower ? 2 : 1;
  for (var sgi = 0; sgi < WC_AQ_SAND_GRAINS.length; sgi += grainStep) {
    var sg = WC_AQ_SAND_GRAINS[sgi];
    var gx = T.x + T.w * sg.fx;
    var gy = WC_AQ_SAND_Y + sg.dy;
    if (gy > T.y + T.h - 2) continue;
    ctx.beginPath();
    ctx.arc(gx, gy, sg.r, 0, Math.PI * 2);
    if (isLightTheme) {
      ctx.fillStyle = sg.bright ? 'rgba(247, 238, 222, 0.52)' : (sg.warm ? 'rgba(128, 98, 66, 0.34)' : 'rgba(84, 66, 46, 0.28)');
    } else {
      ctx.fillStyle = sg.bright ? 'rgba(148, 168, 174, 0.22)' : (sg.warm ? 'rgba(138, 118, 94, 0.22)' : 'rgba(9, 14, 18, 0.42)');
    }
    ctx.fill();
  }

  // Natural embedded 3D river pebbles
  for (var pbi = 0; pbi < WC_AQ_PEBBLES.length; pbi++) {
    var pb = WC_AQ_PEBBLES[pbi];
    wcAqDrawRiverPebble(ctx, T.x + T.w * pb.fx, WC_AQ_SAND_Y + pb.dy, pb.rx, pb.ry, pb.rot, pb.tone, isLightTheme);
  }

  // Corner Airstone
  ctx.save();
  wcAqRoundRectPath(ctx, WC_AQ_AIRSTONE_X - 10, WC_AQ_AIRSTONE_Y - 3, 20, 8, 4);
  ctx.fillStyle = isLightTheme ? '#6b7280' : '#475569'; ctx.fill();
  ctx.strokeStyle = isLightTheme ? '#4b5563' : '#94a3b8'; ctx.lineWidth = 1; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(WC_AQ_AIRSTONE_X - 9, WC_AQ_AIRSTONE_Y);
  ctx.quadraticCurveTo(T.x + 6, WC_AQ_AIRSTONE_Y - 6, T.x + 5, WC_AQ_WATER_TOP - 8);
  ctx.strokeStyle = isLightTheme ? 'rgba(255,255,255,0.45)' : 'rgba(186,230,253,0.22)';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();

  // Opsi 1: Upper Safe Zone Tint + Lifting Glass Divider Bar (smoothly glides in at round start & out on Clash)
  var isActiveRound = (wcPhase === 'playing' || wcPhase === 'lag_grace' || wcPhase === 'clash');
  if (isActiveRound) {
    var divAlpha = Math.max(0, 1 - wcAqState.dividerLift * 1.25);
    if (divAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = divAlpha;
      ctx.fillStyle = isLightTheme ? 'rgba(22, 163, 74, 0.08)' : 'rgba(22, 163, 74, 0.11)';
      ctx.fillRect(T.x, WC_AQ_WATER_TOP, T.w, WC_AQ_DIVIDER_Y - WC_AQ_WATER_TOP);
      ctx.restore();
    }
    if (divAlpha > 0.03) {
      var liftPx = wcAqState.dividerLift * 28;
      ctx.save();
      ctx.globalAlpha = divAlpha;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(T.x + 8, WC_AQ_DIVIDER_Y - liftPx);
      ctx.lineTo(T.x + T.w - 8, WC_AQ_DIVIDER_Y - liftPx);
      ctx.strokeStyle = (isWarn || isLag)
        ? ('rgba(245, 158, 11, ' + (0.55 + 0.4 * pulse).toFixed(2) + ')')
        : (isLightTheme ? 'rgba(66, 52, 40, 0.42)' : 'rgba(186, 230, 253, 0.42)');
      ctx.lineWidth = 2; ctx.stroke();
      ctx.setLineDash([]);

      var lbl = isLag ? 'JEDA LAG · SEKAT HAMPIR BUKA!' : (isWarn ? 'SEKAT SEGERA DIBUKA!' : 'SEKAT AMAN · JAWAB UNTUK NAIK');
      ctx.font = '800 8.5px Outfit, sans-serif';
      var lw = ctx.measureText(lbl).width + 14;
      wcAqRoundRectPath(ctx, aqCx - lw * 0.5, WC_AQ_DIVIDER_Y - liftPx - 8, lw, 16, 8);
      ctx.fillStyle = (isWarn || isLag) ? '#f59e0b' : (isLightTheme ? 'rgba(240, 232, 219, 0.92)' : 'rgba(7, 22, 36, 0.88)');
      ctx.fill();
      ctx.fillStyle = (isWarn || isLag) ? '#1c140d' : (isLightTheme ? '#423428' : '#cbd5e1');
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(lbl, aqCx, WC_AQ_DIVIDER_Y - liftPx + 0.5);
      ctx.restore();
    }
  }

  // Clash Anticipation Lock-On Telegraph Lines
  if (isAnticipation && aliveList && aliveList.length > 0) {
    ctx.save();
    ctx.setLineDash([4, 5]);
    if (!noAnim) ctx.lineDashOffset = -(now * 0.04);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = isLightTheme ? 'rgba(190, 18, 60, 0.46)' : 'rgba(254, 44, 85, 0.50)';
    for (var hi = 0; hi < aliveList.length; hi++) {
      var h = aliveList[hi];
      if (!h.safe) continue;
      var bestT = null, bestD = Infinity;
      for (var ti = 0; ti < aliveList.length; ti++) {
        var c = aliveList[ti];
        if (c.safe) continue;
        var dd = Math.hypot(c.x - h.x, c.y - h.y);
        if (dd < bestD) { bestD = dd; bestT = c; }
      }
      if (bestT) {
        ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(bestT.x, bestT.y); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Bubbles (ambient + fx)
  for (var abi = 0; abi < wcAqState.bubbles.length; abi++) {
    var ab = wcAqState.bubbles[abi];
    ctx.save();
    ctx.globalAlpha = ab.alpha;
    ctx.beginPath(); ctx.arc(ab.x, ab.y, ab.r, 0, Math.PI * 2);
    ctx.strokeStyle = isLightTheme ? '#ffffff' : '#bae6fd'; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(ab.x - ab.r * 0.3, ab.y - ab.r * 0.3, Math.max(0.55, ab.r * 0.28), 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.restore();
  }
  for (var fbi = 0; fbi < wcAqState.fxBubbles.length; fbi++) {
    var fb = wcAqState.fxBubbles[fbi];
    ctx.save();
    ctx.globalAlpha = Math.min(0.85, (fb.life / Math.max(0.1, fb.maxLife)) * 0.9);
    ctx.beginPath(); ctx.arc(fb.x, fb.y, fb.r, 0, Math.PI * 2);
    ctx.strokeStyle = isLightTheme ? '#ffffff' : (fb.tint || '#e0f2fe'); ctx.lineWidth = 1.1; ctx.stroke();
    ctx.beginPath(); ctx.arc(fb.x - fb.r * 0.28, fb.y - fb.r * 0.28, Math.max(0.55, fb.r * 0.28), 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.restore();
  }

  // Water Impact Rings & King Betta Gold Shimmer Motes
  for (var rgi = 0; rgi < wcAqState.rings.length; rgi++) {
    var rg = wcAqState.rings[rgi];
    ctx.save();
    ctx.globalAlpha = Math.max(0, rg.alpha);
    ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
    ctx.strokeStyle = rg.color; ctx.lineWidth = rg.lw || 2; ctx.stroke();
    ctx.restore();
  }
  for (var smi = 0; smi < wcAqState.shimmers.length; smi++) {
    var sm = wcAqState.shimmers[smi];
    wcAqDrawDiamondSparkle(ctx, sm.x, sm.y, sm.size, Math.max(0, sm.life / sm.maxLife) * 0.9, '#fde047');
  }

  // Grounded 3D drop shadows cast onto the sandbed beneath every swimming fish
  if (!isLowPower && aliveList && aliveList.length > 0) {
    var waterSpan = Math.max(80, WC_AQ_SAND_Y - WC_AQ_WATER_TOP);
    ctx.save();
    for (var shi = 0; shi < aliveList.length; shi++) {
      var fp = aliveList[shi];
      if (!fp || !fp.alive || typeof fp.x !== 'number' || typeof fp.y !== 'number') continue;
      var hAbove = Math.max(0, Math.min(waterSpan, WC_AQ_SAND_Y - fp.y));
      var hNorm = hAbove / waterSpan; // 0 = near sand (sharp/dark), 1 = near surface (wide/soft)
      var shRx = 14 + hNorm * 16;
      var shRy = 3.2 + hNorm * 3.0;
      var shAl = (isLightTheme ? 0.22 : 0.34) * (1 - hNorm * 0.68);
      if (shAl < 0.04) continue;
      ctx.beginPath();
      ctx.ellipse(fp.x, WC_AQ_SAND_Y + 4, shRx, shRy, 0, 0, Math.PI * 2);
      ctx.fillStyle = isLightTheme
        ? ('rgba(44, 33, 23, ' + shAl.toFixed(3) + ')')
        : ('rgba(2, 8, 18, ' + shAl.toFixed(3) + ')');
      ctx.fill();
    }
    ctx.restore();
  }

  // Empty Lobby Watermark (skip center text when VIP 3D Showcase is active so fish never overlap text)
  if (!aliveList || aliveList.length === 0) {
    var vipShowcaseActive = (typeof _wcAqShowcaseState !== 'undefined' && _wcAqShowcaseState && _wcAqShowcaseState.active)
      || (typeof wcAqVipShowcaseMode === 'string' && wcAqVipShowcaseMode === 'on')
      || (typeof wcAqVipShowcaseMode === 'string' && wcAqVipShowcaseMode === 'auto');
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (!vipShowcaseActive) {
      var breathe = noAnim ? 1 : (0.76 + 0.24 * (0.5 + 0.5 * Math.sin(now * 0.0024)));
      ctx.fillStyle = isLightTheme
        ? ('rgba(44, 33, 23, ' + (0.62 * breathe).toFixed(3) + ')')
        : ('rgba(241, 245, 249, ' + (0.72 * breathe).toFixed(3) + ')');
      ctx.font = '900 14px Outfit, sans-serif';
      ctx.fillText('AKUARIUM SIAP', aqCx, WC_CANVAS_H * 0.47);
      ctx.fillStyle = isLightTheme ? 'rgba(66, 52, 40, 0.54)' : 'rgba(186, 230, 253, 0.62)';
      ctx.font = '700 10.5px Outfit, sans-serif';
      ctx.fillText('Ketik ' + wcFormatJoinKeywordsPlain() + ' di chat untuk masuk jadi cupang!', aqCx, WC_CANVAS_H * 0.53);
      ctx.fillStyle = isLightTheme ? 'rgba(66, 52, 40, 0.44)' : 'rgba(186, 230, 253, 0.48)';
      ctx.font = '700 9px Outfit, sans-serif';
      ctx.fillText('Ganti ikan: !ikan ganti • !ikan 1-13 • !ikan ekor • !ikan hitam merah', aqCx, WC_CANVAS_H * 0.59);
    }
    var _dN = new Date();
    var _clkA = (_dN.getHours() < 10 ? '0' : '') + _dN.getHours() + ':' + (_dN.getMinutes() < 10 ? '0' : '') + _dN.getMinutes() + ':' + (_dN.getSeconds() < 10 ? '0' : '') + _dN.getSeconds();
    ctx.fillStyle = isLightTheme ? 'rgba(146,64,14,0.62)' : 'rgba(253,224,71,0.65)';
    ctx.font = '800 9px Outfit, sans-serif';
    ctx.fillText('LIVE · ' + _clkA, aqCx, WC_AQ_SAND_Y - 16);
    ctx.restore();
  }
}

function wcAqDrawForeground(ctx, now, isLightTheme, isLowPower, noAnim, isWarn, isLag, isClash) {
  var T = WC_AQ_TANK;
  var pulse = 0.5 + 0.5 * Math.sin(now * 0.012);

  // Floating KO ghost fish rising with dizzy stars
  for (var gi = 0; gi < wcAqState.koGhosts.length; gi++) {
    var gh = wcAqState.koGhosts[gi];
    wcAqDrawBettaFish(ctx, gh, gh.x, gh.y, gh.r, false, gh.tier || 0, false, false, false, false, false, now, isLightTheme, isLowPower, noAnim, true);
  }

  // Spinning Underwater Bubble Scuffle Vortices (during 2-hit bites & Finisher KOs!)
  for (var sci = 0; sci < wcAqState.scuffles.length; sci++) {
    var sc = wcAqState.scuffles[sci];
    var scp = sc.age / Math.max(0.05, sc.ttl);
    var scAl = scp < 0.25 ? (scp / 0.25) : Math.max(0, 1 - (scp - 0.25) / 0.75);
    var scR = sc.r * (0.72 + scp * 0.55);
    ctx.save();
    ctx.globalAlpha = scAl;
    ctx.translate(sc.x, sc.y);
    ctx.rotate(sc.rot);

    // 3 swirling sea-foam vortex arcs
    for (var va = 0; va < 3; va++) {
      var a0 = va * (Math.PI * 2 / 3);
      ctx.beginPath();
      ctx.arc(0, 0, scR * (0.72 + va * 0.14), a0, a0 + 1.35);
      ctx.strokeStyle = va === 0 ? '#ffffff' : sc.color;
      ctx.lineWidth = sc.isBig ? 3.2 : 2.2;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    // Orbiting white foam bubbles around scuffle cloud
    var bCnt = isLowPower ? 3 : 6;
    for (var vb = 0; vb < bCnt; vb++) {
      var ba = (vb * Math.PI * 2) / bCnt;
      var bxV = Math.cos(ba) * scR * 0.88;
      var byV = Math.sin(ba) * scR * 0.88;
      ctx.beginPath();
      ctx.arc(bxV, byV, sc.isBig ? 3.4 : 2.5, 0, Math.PI * 2);
      ctx.fillStyle = (vb % 2 === 0) ? 'rgba(255,255,255,0.88)' : sc.color;
      ctx.fill();
    }
    ctx.restore();
  }

  // Splash droplets
  for (var spi = 0; spi < wcAqState.splashes.length; spi++) {
    var sp = wcAqState.splashes[spi];
    ctx.save();
    ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
    ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
    ctx.fillStyle = sp.color; ctx.fill();
    ctx.restore();
  }

  // VIP Squid Swirling Ink Clouds
  for (var iki = 0; iki < wcAqState.inkClouds.length; iki++) {
    var ik = wcAqState.inkClouds[iki];
    var ikp = ik.age / Math.max(0.05, ik.ttl);
    var ikAl = ikp < 0.2 ? (ikp / 0.2) : Math.max(0, 1 - (ikp - 0.2) / 0.8);
    var ikScale = 0.72 + ikp * 0.68;
    ctx.save();
    ctx.globalAlpha = ikAl * 0.82;
    ctx.translate(ik.x, ik.y);
    ctx.rotate(ik.rot);
    for (var ipi = 0; ipi < ik.puffs.length; ipi++) {
      var pf = ik.puffs[ipi];
      var px = pf.ox * ikScale, py = pf.oy * ikScale, prd = pf.r * (0.85 + ikp * 0.45);
      var ig = ctx.createRadialGradient(px, py, prd * 0.15, px, py, prd);
      ig.addColorStop(0, 'rgba(9, 13, 28, 0.92)');
      ig.addColorStop(0.65, 'rgba(30, 27, 75, 0.68)');
      ig.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = ig;
      ctx.beginPath(); ctx.arc(px, py, prd, 0, Math.PI * 2); ctx.fill();
    }
    if (!isLowPower) {
      ctx.fillStyle = 'rgba(37, 244, 238, 0.72)';
      for (var ici = 0; ici < 3; ici++) {
        var ca = ici * 2.1 + ikp * 3.0;
        ctx.beginPath();
        ctx.arc(Math.cos(ca) * (10 + ikp * 18), Math.sin(ca) * (10 + ikp * 18), 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // VIP Eastern Dragon Layered 3D Fire Breath Cone!
  for (var bmi = 0; bmi < wcAqState.beams.length; bmi++) {
    var bm = wcAqState.beams[bmi];
    var bmp = bm.age / Math.max(0.05, bm.ttl);
    var bmAl = bmp < 0.15 ? (bmp / 0.15) : Math.max(0, 1 - (bmp - 0.15) / 0.85);
    var bdx = bm.tx - bm.x0, bdy = bm.ty - bm.y0;
    var bLen = Math.max(36, Math.hypot(bdx, bdy) + 18);
    var bAng = Math.atan2(bdy, bdx);
    var reach = bLen * Math.min(1, bmp * 5.2);
    var coneW = (18 + bmp * 14);

    ctx.save();
    ctx.globalAlpha = bmAl;
    ctx.translate(bm.x0, bm.y0);
    ctx.rotate(bAng);

    // Layer 1: Outer crimson-orange flame envelope
    var outerG = ctx.createLinearGradient(0, 0, reach, 0);
    outerG.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    outerG.addColorStop(0.28, 'rgba(249, 115, 22, 0.88)');
    outerG.addColorStop(0.72, 'rgba(220, 38, 38, 0.72)');
    outerG.addColorStop(1, 'rgba(127, 29, 29, 0)');
    ctx.beginPath();
    ctx.moveTo(0, -3.5);
    ctx.quadraticCurveTo(reach * 0.55, -coneW * 0.85, reach, -coneW);
    ctx.quadraticCurveTo(reach * 1.08, 0, reach, coneW);
    ctx.quadraticCurveTo(reach * 0.55, coneW * 0.85, 0, 3.5);
    ctx.closePath();
    ctx.fillStyle = outerG;
    ctx.fill();

    // Layer 2: Blazing golden inner fire jet
    var midW = coneW * 0.58;
    var midG = ctx.createLinearGradient(0, 0, reach * 0.88, 0);
    midG.addColorStop(0, '#ffffff');
    midG.addColorStop(0.35, '#fef08a');
    midG.addColorStop(0.75, '#f59e0b');
    midG.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.beginPath();
    ctx.moveTo(0, -2.2);
    ctx.quadraticCurveTo(reach * 0.45, -midW * 0.75, reach * 0.88, -midW * 0.65);
    ctx.quadraticCurveTo(reach * 0.94, 0, reach * 0.88, midW * 0.65);
    ctx.quadraticCurveTo(reach * 0.45, midW * 0.75, 0, 2.2);
    ctx.closePath();
    ctx.fillStyle = midG;
    ctx.fill();

    // Layer 3: White-hot dragon throat core
    ctx.beginPath();
    ctx.ellipse(reach * 0.22, 0, reach * 0.24, Math.max(2.5, coneW * 0.18), 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fill();

    // Layer 4: Flying roaring fire sparks
    if (!isLowPower) {
      for (var fsi = 0; fsi < 7; fsi++) {
        var su = ((bmp * 2.4 + fsi * 0.19) % 1);
        var sx = su * reach * 1.02;
        var sy = Math.sin(fsi * 3.7 + bmp * 14) * coneW * (0.25 + su * 0.65);
        ctx.fillStyle = (fsi % 2 === 0) ? '#fef08a' : '#fb923c';
        ctx.beginPath(); ctx.arc(sx, sy, 2.4 * (1 - su * 0.45), 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // VIP Projectiles (Dragon Golden Fireball & Squid Ink Blast)
  for (var pri = 0; pri < wcAqState.projectiles.length; pri++) {
    var pr = wcAqState.projectiles[pri];
    ctx.save();
    if (pr.kind === 'fireball') {
      // Tapered fiery comet tail
      for (var ti = 0; ti < pr.trail.length; ti++) {
        var tp = pr.trail[ti];
        var frac = (ti + 1) / pr.trail.length;
        ctx.fillStyle = ti < pr.trail.length - 2
          ? ('rgba(234, 88, 12, ' + (frac * 0.62).toFixed(2) + ')')
          : ('rgba(254, 240, 138, ' + (frac * 0.85).toFixed(2) + ')');
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, 3.0 + frac * 5.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Blazing golden Dragon Pearl Fireball core
      var fbAura = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 14);
      fbAura.addColorStop(0, '#ffffff');
      fbAura.addColorStop(0.32, '#fef08a');
      fbAura.addColorStop(0.65, '#f97316');
      fbAura.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = fbAura;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, 14, 0, Math.PI * 2); ctx.fill();

      ctx.beginPath(); ctx.arc(pr.x, pr.y, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = '#fef9c3'; ctx.fill();
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.4; ctx.stroke();
    } else {
      // Squid Ink Blast projectile
      for (var iti = 0; iti < pr.trail.length; iti++) {
        var itp = pr.trail[iti];
        var ifrac = (iti + 1) / pr.trail.length;
        ctx.fillStyle = 'rgba(15, 23, 42, ' + (ifrac * 0.72).toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(itp.x, itp.y, 2.2 + ifrac * 4.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath(); ctx.arc(pr.x, pr.y, 6.0, 0, Math.PI * 2);
      ctx.fillStyle = '#090d16'; ctx.fill();
      ctx.strokeStyle = '#25f4ee'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(pr.x - 1.8, pr.y - 1.8, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
    }
    ctx.restore();
  }

  // Floating +AMAN! / KO! spring tags
  for (var fti = 0; fti < wcAqState.floatTags.length; fti++) {
    var ft = wcAqState.floatTags[fti];
    var fp = ft.age / ft.ttl;
    var fsc = fp < 0.2 ? (0.5 + (fp / 0.2) * 0.65) : (fp < 0.35 ? 1.15 - ((fp - 0.2) / 0.15) * 0.15 : 1.0);
    var fal = fp > 0.65 ? Math.max(0, (1 - fp) / 0.35) : 1;
    ctx.save();
    ctx.globalAlpha = fal;
    ctx.translate(ft.x, ft.y);
    ctx.scale(fsc, fsc);
    ctx.font = '900 9.5px Outfit, sans-serif';
    var ftw = ctx.measureText(ft.text).width + 12;
    wcAqRoundRectPath(ctx, -ftw * 0.5, -8, ftw, 16, 8);
    ctx.fillStyle = ft.bg; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = ft.fg;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ft.text, 0, 0.4);
    ctx.restore();
  }

  // Brief Clash start banner ('ADU CUPANG!')
  if (wcAqState.banner) {
    var bp = wcAqState.banner.age / wcAqState.banner.ttl;
    var bSc = bp < 0.22 ? (0.6 + (bp / 0.22) * 0.5) : (bp < 0.36 ? 1.1 - ((bp - 0.22) / 0.14) * 0.1 : 1);
    var bAl = bp > 0.7 ? Math.max(0, (1 - bp) / 0.3) : 1;
    ctx.save();
    ctx.globalAlpha = bAl;
    ctx.translate(T.x + T.w * 0.5, WC_AQ_DIVIDER_Y);
    ctx.scale(bSc, bSc);
    wcAqRoundRectPath(ctx, -64, -15, 128, 30, 15);
    ctx.fillStyle = '#fe2c55'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 13px Outfit, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(wcAqState.banner.text, 0, 1);
    ctx.restore();
  }

  // Subtle white impact flash
  if (wcAqState.flashAlpha > 0) {
    ctx.fillStyle = 'rgba(255, 255, 255, ' + wcAqState.flashAlpha.toFixed(3) + ')';
    ctx.fillRect(T.x, T.y, T.w, T.h);
  }

  // 3D Glass Tank Inner Depth Vignette, Thick Rim Bevel & Diagonal Specular Sheen
  ctx.save();
  wcAqRoundRectPath(ctx, T.x, T.y, T.w, T.h, T.r);
  ctx.clip();

  // Subtle side-edge inner glass thickness shadows (gives real recessed tank wall feel)
  var leftWallG = ctx.createLinearGradient(T.x, 0, T.x + 18, 0);
  leftWallG.addColorStop(0, isLightTheme ? 'rgba(44, 33, 23, 0.16)' : 'rgba(2, 8, 18, 0.42)');
  leftWallG.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = leftWallG;
  ctx.fillRect(T.x, T.y, 18, T.h);

  var rightWallG = ctx.createLinearGradient(T.x + T.w, 0, T.x + T.w - 18, 0);
  rightWallG.addColorStop(0, isLightTheme ? 'rgba(44, 33, 23, 0.16)' : 'rgba(2, 8, 18, 0.42)');
  rightWallG.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rightWallG;
  ctx.fillRect(T.x + T.w - 18, T.y, 18, T.h);

  // Broad + crisp double diagonal glass specular reflection
  var sweepX = noAnim ? 0 : Math.sin(now * 0.00055) * 18;
  ctx.beginPath();
  ctx.moveTo(T.x + 22 + sweepX, T.y);
  ctx.lineTo(T.x + 58 + sweepX, T.y);
  ctx.lineTo(T.x + 6 + sweepX, T.y + 118);
  ctx.lineTo(T.x - 24 + sweepX, T.y + 84);
  ctx.closePath();
  ctx.fillStyle = isLightTheme ? 'rgba(255, 255, 255, 0.22)' : 'rgba(224, 242, 254, 0.075)';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(T.x + 66 + sweepX, T.y);
  ctx.lineTo(T.x + 76 + sweepX, T.y);
  ctx.lineTo(T.x + 24 + sweepX, T.y + 118);
  ctx.lineTo(T.x + 14 + sweepX, T.y + 118);
  ctx.closePath();
  ctx.fillStyle = isLightTheme ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.045)';
  ctx.fill();

  // Bottom glass refraction edge highlight above frame
  var botRimG = ctx.createLinearGradient(0, T.y + T.h - 14, 0, T.y + T.h);
  botRimG.addColorStop(0, 'rgba(0, 0, 0, 0)');
  botRimG.addColorStop(1, isLightTheme ? 'rgba(255, 255, 255, 0.18)' : 'rgba(186, 230, 253, 0.14)');
  ctx.fillStyle = botRimG;
  ctx.fillRect(T.x, T.y + T.h - 14, T.w, 14);
  ctx.restore();
}

function wcAqDrawTankBorder(ctx, now, isLightTheme, isWarn, isLag, isClash) {
  var T = WC_AQ_TANK;
  var pulse = 0.5 + 0.5 * Math.sin(now * 0.012);
  wcAqRoundRectPath(ctx, T.x, T.y, T.w, T.h, T.r);
  ctx.lineWidth = (isClash || isWarn || isLag) ? 3.4 : 2.4;
  ctx.strokeStyle = isClash
    ? '#fe2c55'
    : (isLag
      ? ('rgba(249, 115, 22, ' + (0.55 + 0.45 * pulse).toFixed(2) + ')')
      : (isWarn
        ? ('rgba(245, 158, 11, ' + (0.55 + 0.45 * pulse).toFixed(2) + ')')
        : (isLightTheme ? '#5c4b39' : 'rgba(186, 230, 253, 0.34)')));
  ctx.stroke();
}

function wcAqDrawChampBackdropFins(ctx, cx, cy, avR, streak, now, isSepia, isLowPower, customPal) {
  var tier = wcAqGetTier(streak);
  var cfg = WC_AQ_TIER_META[tier];
  var pal = customPal || cfg.pal;
  var tWave = now * 0.0045;
  var wag = Math.sin(tWave);
  var wagLag = Math.sin(tWave - 0.85);
  var tailType = wcAqResolveTailType(pal, tier);
  var isCrownTail = (tailType === 'crowntail');
  var isDoubleTail = (tailType === 'doubletail');
  var isPlakat = (tailType === 'plakat');
  var isVeilTail = (tailType === 'veiltail');
  var isEmperor = (tier >= 5);

  var baseSpanX = avR * (tier >= 5 ? 2.45 : (tier === 4 ? 2.25 : (tier === 3 ? 2.08 : (tier === 2 ? 1.98 : 1.78))));
  var spanX = baseSpanX * (isPlakat ? 0.72 : (isVeilTail ? 1.18 : 1.0));
  var spanY = avR * (tier >= 5 ? 1.65 : (tier >= 3 ? 1.48 : 1.32)) * (isPlakat ? 0.82 : (isDoubleTail ? 1.12 : 1.0));
  var sides = [-1, 1];
  var layers = isLowPower ? [1] : (isEmperor ? [0, 1, 2] : [0, 1]);

  for (var si = 0; si < sides.length; si++) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sides[si], 1);

    for (var li = 0; li < layers.length; li++) {
      var layer = layers[li];
      var lMul = layer === 0 ? 1.08 : (layer === 1 ? 0.92 : 0.74);
      var lobes = isCrownTail ? 7 : 5;
      var grad = ctx.createRadialGradient(avR * 0.4, 0, avR * 0.2, spanX * 0.55, 0, spanX * 1.15);
      wcAqApplyFinGradientStops(grad, pal, layer === 2 && isEmperor);

      ctx.save();
      ctx.globalAlpha = layer === 0 ? 0.72 : (layer === 1 ? 0.90 : 0.88);
      ctx.beginPath();
      ctx.moveTo(avR * 0.45, -avR * 0.45);
      var pts = [];
      for (var i = 0; i <= lobes * 2; i++) {
        var frac = i / (lobes * 2);
        var ang = -Math.PI * 0.46 + frac * Math.PI * 0.92;
        var isPeak = (i % 2 === 1);
        var ripple = Math.sin((layer === 0 ? tWave - 0.9 : tWave) + i * 0.85) * 6;
        var isCenterCleft = isDoubleTail && (i === lobes);
        var pMul = isCenterCleft ? 0.34 : (isCrownTail ? (isPeak ? 1.22 : 0.54) : (isPeak ? 1.04 : 0.93));
        var dropY = isVeilTail ? (frac * avR * 0.38) : 0;
        pts.push({
          x: avR * 0.45 + Math.cos(ang) * (spanX * lMul * pMul + ripple),
          y: Math.sin(ang) * (spanY * lMul * (isPeak ? 1.04 : 0.94)) + dropY + (layer === 0 ? wagLag : wag) * 7
        });
      }
      ctx.quadraticCurveTo(avR * 0.85, -spanY * lMul * 0.95, pts[0].x, pts[0].y);
      for (var j = 0; j < pts.length - 1; j++) {
        if (isCrownTail || (isDoubleTail && (j === lobes - 1 || j === lobes))) ctx.lineTo(pts[j + 1].x, pts[j + 1].y);
        else ctx.quadraticCurveTo(pts[j].x, pts[j].y, (pts[j].x + pts[j + 1].x) * 0.5, (pts[j].y + pts[j + 1].y) * 0.5);
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.quadraticCurveTo(avR * 0.85, spanY * lMul * 0.95, avR * 0.45, avR * 0.45);
      ctx.closePath();
      ctx.fillStyle = grad; ctx.fill();

      if (layer === 1) {
        ctx.strokeStyle = tier >= 4 ? '#fde047' : (pal.finRim ? pal.finTip : 'rgba(255,255,255,0.34)');
        ctx.lineWidth = tier >= 4 ? 1.8 : (pal.finRim ? 1.6 : 1.1); ctx.stroke();
        ctx.strokeStyle = pal.ray; ctx.lineWidth = 1.0;
        for (var k = 1; k < pts.length - 1; k += 2) {
          ctx.beginPath();
          ctx.moveTo(avR * 0.58, ((k / pts.length) - 0.5) * avR * 0.5);
          ctx.quadraticCurveTo(pts[k].x * 0.62, pts[k].y * 0.55 + wag * 4, pts[k].x * 0.95, pts[k].y * 0.95);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  if (tier >= 3 && !isLowPower) {
    ctx.save();
    ctx.translate(cx, cy);
    for (var rs = -1; rs <= 1; rs += 2) {
      ctx.beginPath();
      ctx.moveTo(rs * 18, avR * 0.85);
      ctx.quadraticCurveTo(rs * 42 + wag * 5, avR * 1.48, rs * 22 + wagLag * 6, avR * 1.92);
      ctx.strokeStyle = tier >= 4 ? 'rgba(253, 224, 71, 0.55)' : 'rgba(248, 250, 252, 0.56)';
      ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.restore();

    var spCnt = tier >= 5 ? 8 : (tier === 4 ? 5 : 3);
    for (var spI = 0; spI < spCnt; spI++) {
      var sang = now * 0.001 + (spI * Math.PI * 2) / spCnt;
      var sdist = avR * (1.42 + (spI % 2) * 0.35);
      var al = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(now * 0.006 + spI * 2));
      wcAqDrawDiamondSparkle(ctx, cx + Math.cos(sang) * sdist, cy + Math.sin(sang) * sdist * 0.78, tier >= 5 ? 5.0 : 3.8, al, tier >= 4 ? '#fde047' : '#f8fafc');
    }
  }
}

function wcDrawSpaceArenaFloor(ctx, now, dt, isLightTheme, isLowPowerMode, noAnim, isWarnRing, isLagRing, hasSafeMix) {
  var theme = wcSettings.arenaTheme || 'space';
  if (theme === 'off') return false;
  var isClashNow = (wcPhase === 'clash');
  var speedMult = noAnim ? 0 : (isClashNow ? 2.8 : (isWarnRing || isLagRing ? 1.5 : 0.9));

  // 1. Crisp astronomical starfield
  var starStep = isLowPowerMode ? 2 : 1;
  for (var si = 0; si < WC_SPACE_STARS.length; si += starStep) {
    var st = WC_SPACE_STARS[si];
    var sx = (st.x + now * 0.006 * st.dr * speedMult) % WC_CANVAS_W;
    var sy = (st.y + now * 0.003 * st.dr * speedMult) % WC_CANVAS_H;
    var tw = noAnim ? 0.75 : (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * st.tw + st.ph)));
    if (isLightTheme) {
      ctx.fillStyle = st.warm
        ? ('rgba(120, 53, 15, ' + (0.36 * tw).toFixed(2) + ')')
        : ('rgba(44, 33, 23, ' + (0.30 * tw).toFixed(2) + ')');
    } else {
      ctx.fillStyle = st.warm
        ? ('rgba(253, 224, 71, ' + (0.64 * tw).toFixed(2) + ')')
        : ('rgba(226, 232, 240, ' + (0.72 * tw).toFixed(2) + ')');
    }
    ctx.beginPath();
    ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Shooting star for Opsi 1 ('space')
  if (theme === 'space' && !noAnim && !isLowPowerMode) {
    if (wcSpaceMeteor.life > 0) {
      wcSpaceMeteor.x += wcSpaceMeteor.vx;
      wcSpaceMeteor.y += wcSpaceMeteor.vy;
      wcSpaceMeteor.life -= dt * 1.45;
      if (wcSpaceMeteor.life > 0) {
        ctx.save();
        ctx.strokeStyle = isLightTheme
          ? ('rgba(146, 64, 14, ' + (wcSpaceMeteor.life * 0.52).toFixed(2) + ')')
          : ('rgba(254, 240, 138, ' + (wcSpaceMeteor.life * 0.62).toFixed(2) + ')');
        ctx.lineWidth = 1.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(wcSpaceMeteor.x, wcSpaceMeteor.y);
        ctx.lineTo(wcSpaceMeteor.x - wcSpaceMeteor.vx * 5.2, wcSpaceMeteor.y - wcSpaceMeteor.vy * 5.2);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      wcSpaceMeteor.wait -= dt;
      if (wcSpaceMeteor.wait <= 0) {
        wcSpaceMeteor.x = 24 + Math.random() * 140;
        wcSpaceMeteor.y = 20 + Math.random() * 100;
        wcSpaceMeteor.vx = 3.1 + Math.random() * 1.8;
        wcSpaceMeteor.vy = 1.4 + Math.random() * 1.1;
        wcSpaceMeteor.life = 1;
        wcSpaceMeteor.wait = 2.8 + Math.random() * 3.0;
      }
    }
  }

  // 3. Clash battle center pulse rings
  if (isClashNow && !noAnim) {
    for (var cp = 0; cp < 2; cp++) {
      var prg = ((now * 0.00075) + cp * 0.5) % 1;
      var prR = WC_ARENA_R * (0.12 + prg * 0.86);
      var prA = Math.sin(prg * Math.PI) * (isLightTheme ? 0.24 : 0.24);
      ctx.strokeStyle = 'rgba(254, 44, 85, ' + prA.toFixed(3) + ')';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(WC_CX, WC_CY, prR, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // 4. Subtle outer safe band tint when safe+unsafe are separated
  if (hasSafeMix && !isClashNow) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(WC_CX, WC_CY, WC_ARENA_R, 0, Math.PI * 2);
    ctx.arc(WC_CX, WC_CY, WC_ARENA_R * 0.64, 0, Math.PI * 2, true);
    ctx.fillStyle = isLightTheme ? 'rgba(22, 163, 74, 0.10)' : 'rgba(34, 197, 94, 0.055)';
    ctx.fill();
    ctx.restore();
  }

  // 5. Mode-specific orbital accents
  var rot = noAnim ? 0 : (now * (isClashNow ? 0.0014 : (isWarnRing || isLagRing ? 0.00055 : 0.00028)));
  if (theme === 'constellation') {
    var pts = [];
    for (var ni = 0; ni < WC_CONSTELLATION_NODES.length; ni++) {
      var nd = WC_CONSTELLATION_NODES[ni];
      pts.push({ x: WC_CX + Math.cos(nd.a + rot * 0.6) * (WC_ARENA_R * nd.rf), y: WC_CY + Math.sin(nd.a + rot * 0.6) * (WC_ARENA_R * nd.rf) });
    }
    ctx.strokeStyle = isClashNow
      ? 'rgba(254, 44, 85, 0.24)'
      : (isLightTheme ? 'rgba(66, 52, 40, 0.20)' : 'rgba(226, 232, 240, 0.13)');
    ctx.lineWidth = 1.0;
    for (var ei = 0; ei < WC_CONSTELLATION_EDGES.length; ei++) {
      var ed = WC_CONSTELLATION_EDGES[ei];
      ctx.beginPath();
      ctx.moveTo(pts[ed[0]].x, pts[ed[0]].y);
      ctx.lineTo(pts[ed[1]].x, pts[ed[1]].y);
      ctx.stroke();
    }
    for (var pi = 0; pi < pts.length; pi++) {
      ctx.fillStyle = isClashNow ? '#fda4af' : (isLightTheme ? '#78350f' : '#fde047');
      ctx.beginPath();
      ctx.arc(pts[pi].x, pts[pi].y, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 'station') {
    ctx.save();
    ctx.translate(WC_CX, WC_CY);
    ctx.rotate(rot);
    ctx.strokeStyle = isClashNow
      ? 'rgba(245, 158, 11, 0.44)'
      : (isLightTheme ? 'rgba(44, 33, 23, 0.26)' : 'rgba(226, 232, 240, 0.16)');
    for (var tk = 0; tk < 24; tk++) {
      var ta = (tk / 24) * Math.PI * 2;
      var maj = (tk % 6 === 0);
      ctx.lineWidth = maj ? 1.8 : 0.9;
      var tIn = WC_ARENA_R - (maj ? 8 : 4);
      ctx.beginPath();
      ctx.moveTo(Math.cos(ta) * tIn, Math.sin(ta) * tIn);
      ctx.lineTo(Math.cos(ta) * (WC_ARENA_R - 1), Math.sin(ta) * (WC_ARENA_R - 1));
      ctx.stroke();
    }
    ctx.restore();
  } else {
    // 'space': 2 orbiting tiny moons/satellites along outer & inner rings
    var m1x = WC_CX + Math.cos(rot * 1.2) * WC_ARENA_R;
    var m1y = WC_CY + Math.sin(rot * 1.2) * WC_ARENA_R;
    var m2x = WC_CX + Math.cos(-rot * 1.8) * (WC_ARENA_R * 0.62);
    var m2y = WC_CY + Math.sin(-rot * 1.8) * (WC_ARENA_R * 0.62);
    ctx.fillStyle = isClashNow ? '#fde047' : (isLightTheme ? '#92400e' : '#fcd34d');
    ctx.beginPath();
    ctx.arc(m1x, m1y, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isLightTheme ? '#423428' : '#e2e8f0';
    ctx.beginPath();
    ctx.arc(m2x, m2y, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  return true;
}

var WC_LOBBY_MOTES = [
  { a: 0.00, rf: 0.30, sp:  0.00018, sz: 1.5, ph: 0.0 },
  { a: 0.63, rf: 0.43, sp: -0.00024, sz: 2.1, ph: 1.3 },
  { a: 1.26, rf: 0.56, sp:  0.00028, sz: 2.5, ph: 2.6 },
  { a: 1.88, rf: 0.69, sp: -0.00018, sz: 1.5, ph: 3.9 },
  { a: 2.51, rf: 0.80, sp:  0.00024, sz: 2.1, ph: 5.2 },
  { a: 3.14, rf: 0.32, sp: -0.00028, sz: 2.5, ph: 6.5 },
  { a: 3.77, rf: 0.45, sp:  0.00018, sz: 1.5, ph: 7.8 },
  { a: 4.40, rf: 0.58, sp: -0.00024, sz: 2.1, ph: 9.1 },
  { a: 5.03, rf: 0.71, sp:  0.00028, sz: 2.5, ph: 10.4 },
  { a: 5.65, rf: 0.82, sp: -0.00018, sz: 1.5, ph: 11.7 }
];

