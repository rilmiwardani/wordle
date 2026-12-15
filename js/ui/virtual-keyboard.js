// ============================================================================
// READ-ONLY VIRTUAL KEYBOARD LETTER INDICATOR (WORDLE / ABSURDLE / XORDLE / SHUNTLE)
// Ultra-compact QWERTY 3-row visual status tracker with zero per-guess DOM rebuilds
// ============================================================================

var VK_QWERTY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
];

var VK_SUPPORTED_MODES = new Set(['wordle', 'absurdle', 'xordle', 'shuntle']);
var VK_STATUS_PRIORITY = { absent: 1, present: 2, correct: 3 };

var isVirtualKeyboardEnabled = (function() {
  try {
    return localStorage.getItem('wordle_virtualKeyboard') === 'true';
  } catch (e) {
    return false;
  }
})();

var vkKeyStates = {};
var vkKeyDomMap = {};
var vkDomBuilt = false;

function ensureVirtualKeyboardDOM() {
  const container = document.getElementById('virtualKeyboardContainer');
  if (!container) return null;
  if (vkDomBuilt && Object.keys(vkKeyDomMap).length === 26) return container;

  container.innerHTML = '';
  vkKeyDomMap = {};

  for (let r = 0; r < VK_QWERTY_ROWS.length; r++) {
    const rowEl = document.createElement('div');
    rowEl.className = 'vk-row';
    const letters = VK_QWERTY_ROWS[r];
    for (let c = 0; c < letters.length; c++) {
      const ch = letters[c];
      const keyEl = document.createElement('span');
      keyEl.className = 'vk-key';
      keyEl.textContent = ch;
      keyEl.dataset.vkKey = ch;
      rowEl.appendChild(keyEl);
      vkKeyDomMap[ch] = keyEl;
    }
    container.appendChild(rowEl);
  }

  vkDomBuilt = true;
  // Re-apply any state recorded before DOM built
  Object.keys(vkKeyStates).forEach((ch) => {
    const el = vkKeyDomMap[ch];
    const st = vkKeyStates[ch];
    if (el && st) el.classList.add('vk-' + st);
  });
  return container;
}

function isVirtualKeyboardSupportedForMode(mode) {
  const m = mode || (typeof currentGameMode === 'string' ? currentGameMode : 'wordle');
  return VK_SUPPORTED_MODES.has(m);
}

function syncVirtualKeyboardVisibility() {
  const toggle = document.getElementById('virtualKeyboardToggle');
  if (toggle) toggle.checked = !!isVirtualKeyboardEnabled;

  const container = ensureVirtualKeyboardDOM();
  if (!container) return;

  const shouldShow = !!isVirtualKeyboardEnabled && isVirtualKeyboardSupportedForMode();
  container.style.display = shouldShow ? 'flex' : 'none';
}

function resetVirtualKeyboard() {
  vkKeyStates = {};
  ensureVirtualKeyboardDOM();
  const keys = Object.keys(vkKeyDomMap);
  for (let i = 0; i < keys.length; i++) {
    const el = vkKeyDomMap[keys[i]];
    if (el) el.classList.remove('vk-correct', 'vk-present', 'vk-absent');
  }
  syncVirtualKeyboardVisibility();
}

function updateVirtualKeyboardFromFeedback(charsOrWord, statuses) {
  if (!isVirtualKeyboardSupportedForMode()) return;
  if (!charsOrWord || !statuses || !statuses.length) return;

  ensureVirtualKeyboardDOM();
  const len = Math.min(charsOrWord.length, statuses.length);

  for (let i = 0; i < len; i++) {
    const rawCh = typeof charsOrWord === 'string' ? charsOrWord[i] : charsOrWord[i];
    if (!rawCh) continue;
    const ch = String(rawCh).toUpperCase();
    if (ch < 'A' || ch > 'Z' || ch.length !== 1) continue;

    const st = statuses[i];
    const nextRank = VK_STATUS_PRIORITY[st] || 0;
    if (nextRank === 0) continue;

    const prevSt = vkKeyStates[ch];
    const prevRank = VK_STATUS_PRIORITY[prevSt] || 0;
    if (nextRank > prevRank) {
      vkKeyStates[ch] = st;
      const el = vkKeyDomMap[ch];
      if (el) {
        if (prevSt) el.classList.remove('vk-' + prevSt);
        el.classList.add('vk-' + st);
      }
    }
  }
}

function toggleVirtualKeyboard(checked, skipSync) {
  isVirtualKeyboardEnabled = !!checked;
  try {
    localStorage.setItem('wordle_virtualKeyboard', isVirtualKeyboardEnabled ? 'true' : 'false');
  } catch (e) {}

  syncVirtualKeyboardVisibility();

  if (!skipSync && typeof localSocket !== 'undefined' && localSocket && localSocket.connected) {
    localSocket.emit('sync-game-settings-from-overlay', { virtualKeyboard: isVirtualKeyboardEnabled });
  }
  if (!skipSync && typeof showToast === 'function') {
    showToast(isVirtualKeyboardEnabled ? 'Keyboard Indikator Huruf: Aktif' : 'Keyboard Indikator Huruf: Nonaktif', 1600);
  }
}

window.ensureVirtualKeyboardDOM = ensureVirtualKeyboardDOM;
window.syncVirtualKeyboardVisibility = syncVirtualKeyboardVisibility;
window.resetVirtualKeyboard = resetVirtualKeyboard;
window.updateVirtualKeyboardFromFeedback = updateVirtualKeyboardFromFeedback;
window.toggleVirtualKeyboard = toggleVirtualKeyboard;

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncVirtualKeyboardVisibility);
  } else {
    try { syncVirtualKeyboardVisibility(); } catch (e) {}
  }
}
