// ============================================================================
// COLLAPSIBLE SLIDE-DOWN HEADER CONTROLLER (OPSI 1 — FULL DROPDOWN HEADER)
// ============================================================================

var isHeaderCollapsed = false;
var isHeaderDropdownOpen = false;
try {
  isHeaderCollapsed = localStorage.getItem('wordle_header_collapsed') === 'true';
} catch (e) {}

function applyHeaderCollapsedUI() {
  if (typeof document === 'undefined' || !document.body) return;
  document.body.classList.toggle('header-collapsed', isHeaderCollapsed);
  document.body.classList.toggle('header-dropdown-open', isHeaderCollapsed && isHeaderDropdownOpen);

  var btn = document.getElementById('headerCollapseBtn');
  var icon = document.getElementById('headerCollapseIcon');
  if (btn && icon) {
    if (isHeaderCollapsed) {
      icon.className = 'fa-solid fa-thumbtack';
      btn.title = 'Tampilkan Header Permanen (Pin)';
    } else {
      icon.className = 'fa-solid fa-chevron-up';
      btn.title = 'Sembunyikan Header (Mode Dropdown)';
    }
  }
  var toggleEl = document.getElementById('headerCollapsedToggle');
  if (toggleEl) toggleEl.checked = isHeaderCollapsed;
}

function setHeaderCollapsedMode(collapsed) {
  isHeaderCollapsed = !!collapsed;
  isHeaderDropdownOpen = false;
  try {
    localStorage.setItem('wordle_header_collapsed', isHeaderCollapsed ? 'true' : 'false');
  } catch (e) {}
  var settingsDd = document.getElementById('settingsDropdown');
  if (settingsDd && isHeaderCollapsed) settingsDd.classList.remove('open');
  applyHeaderCollapsedUI();
}

function toggleHeaderCollapsedMode(e) {
  if (e) e.stopPropagation();
  setHeaderCollapsedMode(!isHeaderCollapsed);
}

function toggleHeaderDropdown(e) {
  if (e) e.stopPropagation();
  if (!isHeaderCollapsed) return;
  isHeaderDropdownOpen = !isHeaderDropdownOpen;
  if (!isHeaderDropdownOpen) {
    var settingsDd = document.getElementById('settingsDropdown');
    if (settingsDd) settingsDd.classList.remove('open');
  }
  applyHeaderCollapsedUI();
}

function closeHeaderDropdownIfCollapsed() {
  if (isHeaderCollapsed && isHeaderDropdownOpen) {
    isHeaderDropdownOpen = false;
    applyHeaderCollapsedUI();
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', function(ev) {
    if (!isHeaderCollapsed || !isHeaderDropdownOpen) return;
    var headerEl = document.querySelector('#gameContainer header');
    if (headerEl && headerEl.contains(ev.target)) return;
    isHeaderDropdownOpen = false;
    applyHeaderCollapsedUI();
  });

  document.addEventListener('keydown', function(ev) {
    if (ev.key === 'Escape' && isHeaderCollapsed && isHeaderDropdownOpen) {
      var settingsDd = document.getElementById('settingsDropdown');
      if (settingsDd) settingsDd.classList.remove('open');
      isHeaderDropdownOpen = false;
      applyHeaderCollapsedUI();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyHeaderCollapsedUI);
  } else {
    applyHeaderCollapsedUI();
  }
}

window.applyHeaderCollapsedUI = applyHeaderCollapsedUI;
window.setHeaderCollapsedMode = setHeaderCollapsedMode;
window.toggleHeaderCollapsedMode = toggleHeaderCollapsedMode;
window.toggleHeaderDropdown = toggleHeaderDropdown;
window.closeHeaderDropdownIfCollapsed = closeHeaderDropdownIfCollapsed;
