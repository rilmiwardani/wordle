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
    label: 'Naga Timur & Pintu Ferrari 3D',
    shortLabel: 'NAGA FERRARI',
    finStyle: 'halfmoon',
    variant: 'dragon',
    dumbo: false,
    scale: 1.26,
    accessory: 'none',
    nameplatePad: 15,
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
  }
};

var WC_AQ_VIP_SPEC_IDS = Object.keys(WC_AQ_VIP_SPECS);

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
  puffer: 'vip_puffer_3d'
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

function wcAqSetVipMember(username, cfg, silentFx) {
  var key = wcAqNormalizeVipKey(username);
  if (!key) return null;
  var prev = wcAqVipMembers[key] || {};
  var rec = {
    username: key,
    mode: (cfg.mode === 'exclusive' || cfg.mode === 'show' || cfg.mode === 'custom') ? cfg.mode : 'exclusive',
    presetId: cfg.presetId || '',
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
      wcAqApplyShowEffects(spec, targetPlayer, 'VIP: ' + spec.shortLabel + '!', fxX, fxY);
    }
  }
  return rec;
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

// Host quick chat commands: `!setvip @user naga [30d]` / `!setvip @user hitam merah emas` / `!delvip @user`
function wcAqHandleVipHostCommand(trimmed, userId, displayName, userData) {
  var mSet = String(trimmed || '').match(/^!setvip\s+(@?[a-zA-Z0-9._-]+)(?:\s+(.*))?$/i);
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
  var scaleMul = Math.max(0.95, Math.min(1.42, Number(spec.scale) || 1.26));
  var s = baseR * 0.68 * scaleMul;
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

  // 2. WIDE LUSH CONTINUOUS TRANSLUCENT SHIMMERING ORGANZA SILK TAIL
  var tipAng = Math.atan2(tip.y - prevTip.y, tip.x - prevTip.x);
  var veilR = s * (2.32 + openFactor * 0.28);

  if (!lowDetail) {
    ctx.save();
    for (var side = -1; side <= 1; side += 2) {
      var sA = spine[8], sM1 = spine[12], sM2 = spine[15], sE = spine[17];
      var w1 = noAnim ? 0 : Math.sin(t * 3.0 + side * 1.2) * s * 0.14;
      var p0x = sA.x + side * sA.nx * sA.halfW * 0.65;
      var p0y = sA.y + side * sA.ny * sA.halfW * 0.65;
      var c1x = sM1.x + side * sM1.nx * (s * 0.72 + openFactor * 0.12 * s) + sM1.tx * s * 0.28;
      var c1y = sM1.y + side * sM1.ny * (s * 0.72 + openFactor * 0.12 * s) + w1;
      var c2x = sM2.x + side * sM2.nx * (s * 1.12 + openFactor * 0.16 * s) + sM2.tx * s * 0.52;
      var c2y = sM2.y + side * sM2.ny * (s * 1.12 + openFactor * 0.16 * s) - w1 * 0.6;
      var endX = tip.x + side * tip.nx * (s * 1.24 + openFactor * 0.18 * s) + tip.tx * s * 0.76;
      var endY = tip.y + side * tip.ny * (s * 1.24 + openFactor * 0.18 * s);

      ctx.beginPath();
      ctx.moveTo(p0x, p0y);
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, endX, endY);
      ctx.quadraticCurveTo(tip.x + side * tip.nx * s * 0.62 + tip.tx * s * 0.32, tip.y + side * tip.ny * s * 0.62, sE.x, sE.y);
      ctx.closePath();
      var cg = ctx.createLinearGradient(p0x, p0y, endX, endY);
      if (isTinted) {
        cg.addColorStop(0, _wcAqVipAlpha(tp.bodyMid, 0.30));
        cg.addColorStop(0.50, _wcAqVipAlpha(tp.finMid, 0.22));
        cg.addColorStop(1, _wcAqVipAlpha(tp.finTip, 0.06));
      } else {
        cg.addColorStop(0, 'rgba(220, 38, 38, 0.26)');
        cg.addColorStop(0.50, 'rgba(245, 158, 11, 0.20)');
        cg.addColorStop(1, 'rgba(254, 240, 138, 0.04)');
      }
      ctx.fillStyle = cg; ctx.fill();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(tip.x, tip.y);
  ctx.rotate(tipAng);
  var veilSpan = Math.PI * 0.96;

  // 2B. Continuous Ruffled Translucent Organza Canopy + Soft Silk Pleat Folds + Delicate Rays
  traceRuffledOrganzaFan(veilR, veilSpan, 0, 0.042);
  var canopyG = ctx.createRadialGradient(-0.10 * s, 0, 0.15 * s, 0.45 * veilR, 0, veilR * 1.06);
  if (isTinted) {
    canopyG.addColorStop(0, _wcAqVipAlpha(tp.bodyMid, 0.48));
    canopyG.addColorStop(0.36, _wcAqVipAlpha(tp.finMid, 0.34));
    canopyG.addColorStop(0.72, _wcAqVipAlpha(tp.finBlend || tp.finTip, 0.26));
    canopyG.addColorStop(1, _wcAqVipAlpha(tp.finTip || '#ffffff', 0.48));
  } else {
    canopyG.addColorStop(0, 'rgba(220, 38, 38, 0.48)');
    canopyG.addColorStop(0.34, 'rgba(249, 115, 22, 0.34)');
    canopyG.addColorStop(0.66, 'rgba(250, 204, 21, 0.26)');
    canopyG.addColorStop(0.88, 'rgba(254, 249, 195, 0.28)');
    canopyG.addColorStop(1, 'rgba(255, 253, 240, 0.50)');
  }
  ctx.fillStyle = canopyG;
  ctx.fill();

  ctx.save();
  ctx.clip();
  var foldCnt = lowDetail ? 7 : 15;
  for (var fi = 0; fi < foldCnt; fi++) {
    var a0 = -veilSpan * 0.48 + (fi / Math.max(1, foldCnt - 1)) * (veilSpan * 0.96);
    var sh = noAnim ? 0.65 : (0.5 + 0.5 * Math.sin(t * 3.8 - fi * 0.68));
    var fLen = veilR * 1.12;
    var cAng = a0 + (noAnim ? 0 : Math.sin(t * 2.8 - fi * 0.7) * 0.04);
    var fx = Math.cos(cAng) * fLen, fy = Math.sin(cAng) * fLen;
    var fpx = -Math.sin(cAng) * (veilR * 0.075), fpy = Math.cos(cAng) * (veilR * 0.075);

    ctx.beginPath();
    ctx.moveTo(-0.08 * s, 0);
    ctx.quadraticCurveTo(fx * 0.52 + fpx * 0.9, fy * 0.52 + fpy * 0.9, fx + fpx * 1.35, fy + fpy * 1.35);
    ctx.lineTo(fx - fpx * 1.35, fy - fpy * 1.35);
    ctx.quadraticCurveTo(fx * 0.52 - fpx * 0.9, fy * 0.52 - fpy * 0.9, -0.08 * s, 0);
    ctx.closePath();

    var foldG = ctx.createLinearGradient(0, 0, fx, fy);
    if (fi % 2 === 0) {
      foldG.addColorStop(0, 'rgba(255, 250, 220, 0.04)');
      foldG.addColorStop(0.55, 'rgba(254, 240, 138, ' + (0.08 + sh * 0.18).toFixed(2) + ')');
      foldG.addColorStop(1, 'rgba(255, 255, 255, ' + (0.16 + sh * 0.24).toFixed(2) + ')');
    } else {
      foldG.addColorStop(0, 'rgba(127, 29, 29, 0.14)');
      foldG.addColorStop(0.60, 'rgba(180, 83, 9, 0.10)');
      foldG.addColorStop(1, 'rgba(254, 243, 199, 0.06)');
    }
    ctx.fillStyle = foldG;
    ctx.fill();

    if (!lowDetail) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(fx * 0.48 + fpx * 0.28, fy * 0.48 + fpy * 0.28, fx * 0.96, fy * 0.96);
      ctx.strokeStyle = 'rgba(254, 249, 195, ' + (0.14 + sh * 0.24).toFixed(2) + ')';
      ctx.lineWidth = Math.max(0.45, s * 0.015);
      ctx.stroke();
    }
  }
  ctx.restore();

  var hemG = ctx.createRadialGradient(0, 0, veilR * 0.55, 0, 0, veilR * 1.06);
  hemG.addColorStop(0, 'rgba(254, 240, 138, 0)');
  hemG.addColorStop(0.75, 'rgba(254, 240, 138, 0.25)');
  hemG.addColorStop(1, 'rgba(255, 253, 240, 0.72)');
  traceRuffledOrganzaFan(veilR, veilSpan, 0, 0.042);
  ctx.strokeStyle = hemG;
  ctx.lineWidth = Math.max(0.85, s * 0.028);
  ctx.stroke();

  // 3. Eastern Dragon Liquid-Gold Flame-Tuft Core (framing inside the luminous organza veil!)
  var plumeScale = s * (1.38 + openFactor * 0.15);
  var strandSpecs = lowDetail ? [
    { ang: -0.76, len: 0.96, w: 0.15, curl: -0.22, layer: 0 },
    { ang: -0.34, len: 1.18, w: 0.16, curl: -0.14, layer: 0 },
    { ang:  0.04, len: 1.24, w: 0.16, curl:  0.06, layer: 0 },
    { ang:  0.42, len: 1.12, w: 0.15, curl:  0.16, layer: 0 },
    { ang:  0.78, len: 0.92, w: 0.14, curl:  0.24, layer: 0 },
    { ang: -0.40, len: 1.08, w: 0.13, curl: -0.12, layer: 1 },
    { ang:  0.02, len: 1.18, w: 0.14, curl:  0.04, layer: 1 },
    { ang:  0.42, len: 1.06, w: 0.13, curl:  0.14, layer: 1 },
    { ang:  0.00, len: 0.96, w: 0.10, curl:  0.02, layer: 2 }
  ] : [
    { ang: -0.84, len: 0.92, w: 0.14, curl: -0.26, layer: 0 },
    { ang: -0.60, len: 1.08, w: 0.15, curl: -0.20, layer: 0 },
    { ang: -0.36, len: 1.18, w: 0.16, curl: -0.14, layer: 0 },
    { ang: -0.12, len: 1.24, w: 0.16, curl: -0.06, layer: 0 },
    { ang:  0.14, len: 1.22, w: 0.16, curl:  0.08, layer: 0 },
    { ang:  0.40, len: 1.14, w: 0.15, curl:  0.16, layer: 0 },
    { ang:  0.66, len: 1.02, w: 0.14, curl:  0.22, layer: 0 },
    { ang:  0.86, len: 0.86, w: 0.13, curl:  0.26, layer: 0 },
    { ang: -0.64, len: 0.96, w: 0.12, curl: -0.18, layer: 1 },
    { ang: -0.38, len: 1.10, w: 0.13, curl: -0.12, layer: 1 },
    { ang: -0.14, len: 1.18, w: 0.14, curl: -0.04, layer: 1 },
    { ang:  0.12, len: 1.18, w: 0.14, curl:  0.06, layer: 1 },
    { ang:  0.38, len: 1.08, w: 0.13, curl:  0.14, layer: 1 },
    { ang:  0.64, len: 0.94, w: 0.12, curl:  0.20, layer: 1 },
    { ang: -0.32, len: 0.88, w: 0.09, curl: -0.10, layer: 2 },
    { ang:  0.00, len: 0.98, w: 0.10, curl:  0.02, layer: 2 },
    { ang:  0.32, len: 0.88, w: 0.09, curl:  0.10, layer: 2 }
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

function wcAqDrawVipBetta(ctx, pl, spec, baseR, tWave, drawSign, totalPitch, isGhost, flare, isSafeState, tier, isKingPlayer, isLowPower, noAnim) {
  var id = spec.id;
  var crowded = (typeof wcPlayers !== 'undefined' && wcPlayers.length > 16);
  var lowDetail = isLowPower || crowded;
  var phase = noAnim ? 0 : tWave;

  // Dispatch bespoke 3D VIP creatures (Naga Timur & Pintu Ferrari, Cumi-Cumi 3D, Ikan Buntal 3D)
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
        var prevR = (spec.id === 'vip_ferrari_dragon') ? 18.5 : ((spec.id === 'vip_puffer_3d') ? 23 : 26);
        var prevX = (spec.id === 'vip_ferrari_dragon') ? (w * 0.62) : (w * 0.56);
        var prevY = (spec.id === 'vip_ferrari_dragon') ? (h * 0.54) : (h * 0.52);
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
    html += '<div class="wc-vip-row' + (active ? '' : ' is-expired') + '">'
      + '<div class="wc-vip-row-info">'
      + '<div class="wc-vip-row-name">@' + safeU + ' <span class="wc-vip-badge ' + durCls + '">' + durTxt + '</span></div>'
      + '<div class="wc-vip-row-sub">' + fishLabel + '</div>'
      + '</div>'
      + '<div class="wc-vip-row-actions">'
      + '<button type="button" class="wc-vip-act-btn" title="Edit" onclick="wcVipEditMember(\'' + safeU + '\')"><i class="fa-solid fa-pen"></i></button>'
      + '<button type="button" class="wc-vip-act-btn is-renew" title="Perpanjang +30 Hari" onclick="wcVipRenewMember(\'' + safeU + '\', 30)"><i class="fa-solid fa-rotate-right"></i></button>'
      + '<button type="button" class="wc-vip-act-btn is-del" title="Hapus VIP" onclick="wcVipRemoveMember(\'' + safeU + '\')"><i class="fa-solid fa-trash"></i></button>'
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
  wcAqSetVipMember(key, draft, false);
  _wcVipEditingKey = '';
  if (userEl) userEl.value = '';
  wcVipRenderMemberList();
  if (typeof showToast === 'function') showToast('VIP @' + key + ' disimpan permanen!', 2200);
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
window.wcAqGetVipBettaSpec = wcAqGetVipBettaSpec;
window.wcAqGetVipAttackStyle = wcAqGetVipAttackStyle;
window.wcAqHasActiveVipMember = wcAqHasActiveVipMember;
window.wcAqSetVipTempBypass = wcAqSetVipTempBypass;
window.wcAqIsVipTempBypassed = wcAqIsVipTempBypassed;
window.wcAqSetVipMember = wcAqSetVipMember;
window.wcAqDeleteVipMember = wcAqDeleteVipMember;
window.wcAqRenewVipMember = wcAqRenewVipMember;
window.wcAqHandleVipHostCommand = wcAqHandleVipHostCommand;
window.wcAqDrawVipBetta = wcAqDrawVipBetta;
window.wcAqUpdateVipCountBadge = wcAqUpdateVipCountBadge;
window.openWordClashVipModal = openWordClashVipModal;
window.closeWordClashVipModal = closeWordClashVipModal;
window.wcVipSyncFormUI = wcVipSyncFormUI;
window.wcVipSaveFromModal = wcVipSaveFromModal;
window.wcVipEditMember = wcVipEditMember;
window.wcVipRemoveMember = wcVipRemoveMember;
window.wcVipRenewMember = wcVipRenewMember;
