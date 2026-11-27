/* ============================================================
   SHARED UI  -  dark mode (all pages) + secure logout
   Load in <head> of every admin / participant page:
   <script src="../shared/ui.js"></script>
   ============================================================ */
(function () {
  'use strict';
  var THEME_KEY = 'theme';
  var root = document.documentElement;

  /* ---------- Dark mode ---------- */
  function isDark() {
    try { return localStorage.getItem(THEME_KEY) === 'dark'; } catch (e) { return false; }
  }
  function applyTheme() {
    var dark = isDark();
    root.classList.toggle('dark-mode', dark);
    if (document.body) document.body.classList.toggle('dark-mode', dark);
    var btn = document.getElementById('darkModeToggle');
    if (btn) {
      btn.innerHTML = dark ? '<i class="bi bi-sun"></i>' : '<i class="bi bi-moon-stars"></i>';
      btn.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
      btn.setAttribute('aria-label', btn.title);
    }
  }
  window.toggleDarkMode = function () {
    try { localStorage.setItem(THEME_KEY, isDark() ? 'light' : 'dark'); } catch (e) {}
    applyTheme();
  };

  // load dark stylesheet next to this script
  var me = document.currentScript;
  var base = me && me.src ? me.src.replace(/ui\.js(\?.*)?$/, '') : '../shared/';
  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = base + 'dark.css';
  document.head.appendChild(link);

  applyTheme(); // before paint -> no white flash

  function mountToggle() {
    document.body.classList.toggle('dark-mode', isDark());
    if (!document.getElementById('darkModeToggle')) {
      var b = document.createElement('button');
      b.id = 'darkModeToggle';
      b.type = 'button';
      b.className = 'theme-fab';
      b.onclick = window.toggleDarkMode;
      document.body.appendChild(b);
    }
    applyTheme();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountToggle);
  else mountToggle();

  // change in one tab/page -> every other open page follows instantly
  window.addEventListener('storage', function (e) { if (e.key === THEME_KEY) applyTheme(); });

  /* ---------- Live sync (admin <-> user) ---------- */
  // When the other side (admin or participant) changes shared data in another tab/window,
  // refresh this page so the new event / donation / notification shows up on its own.
  var SYNC_KEYS = ['monk_events', 'monk_registrations', 'monk_notifications', 'monk_users',
    'admin_donations', 'admin_volunteers', 'admin_tasks', 'admin_volunteer_calls', 'admin_volunteer_apps'];
  var syncTimer = null;
  function trySync() {
    var a = document.activeElement;
    var typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
    var modalOpen = document.querySelector('.modal-overlay.active, .modal.active, .modal.show');
    if (typing || modalOpen) { syncTimer = setTimeout(trySync, 1500); return; }
    location.reload();
  }
  window.addEventListener('storage', function (e) {
    if (SYNC_KEYS.indexOf(e.key) === -1) return;
    if (/login|forgot|register|index/.test(location.pathname)) return;
    if (/\/admin\//.test(location.pathname) && typeof window.checkNewAdminPopupNotification === 'function') {
      window.checkNewAdminPopupNotification();
      clearTimeout(syncTimer);
      syncTimer = setTimeout(trySync, 3200);
      return;
    }
    clearTimeout(syncTimer);
    syncTimer = setTimeout(trySync, 400);
  });

  /* ---------- Secure logout ---------- */
  // session keys per portal
  var PORTALS = {
    admin: { keys: ['admin_user', 'admin_current_user', 'adminUser', 'currentAdmin'], login: '../login.html' },
    monk:  { keys: ['monk_current_user', 'monk_user', 'currentUser'], login: '../login.html' }
  };

  function doLogout(portal) {
    var cfg = PORTALS[portal];
    try {
      // clear the real session key(s) used by the data layer
      var db = portal === 'admin' ? window.AdminDB : window.MonkDB;
      if (db && db.KEYS) {
        localStorage.removeItem(portal === 'admin' ? db.KEYS.ADMIN_USER : db.KEYS.CURRENT_USER);
      }
      cfg.keys.forEach(function (k) { localStorage.removeItem(k); });
      sessionStorage.clear();
    } catch (e) {}
    // replace() = login/portal page is removed from history, Back can't return to it
    window.location.replace('../index.html');
  }

  function closeConfirm() {
    var o = document.getElementById('logoutConfirmOverlay');
    if (o) o.remove();
    document.removeEventListener('keydown', escClose);
  }
  function escClose(e) { if (e.key === 'Escape') closeConfirm(); }

  window.confirmLogout = function (portal, event) {
    if (event && event.preventDefault) event.preventDefault();
    closeConfirm();
    var o = document.createElement('div');
    o.id = 'logoutConfirmOverlay';
    o.className = 'logout-overlay';
    o.innerHTML =
      '<div class="logout-box" role="dialog" aria-modal="true" aria-labelledby="logoutTitle">' +
        '<div class="logout-icon"><i class="bi bi-box-arrow-right"></i></div>' +
        '<h3 id="logoutTitle">Log out?</h3>' +
        '<p>Are you sure you want to log out of your account?</p>' +
        '<div class="logout-actions">' +
          '<button type="button" class="lg-cancel">Cancel</button>' +
          '<button type="button" class="lg-ok">Yes, log out</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(o);
    o.querySelector('.lg-cancel').onclick = closeConfirm;
    o.querySelector('.lg-ok').onclick = function () { doLogout(portal); };
    o.addEventListener('click', function (e) { if (e.target === o) closeConfirm(); });
    document.addEventListener('keydown', escClose);
    o.querySelector('.lg-ok').focus();
  };

  /* ---------- Back-button / cached page guard ---------- */
  // When a page is restored from the browser's back/forward cache, re-check the session.
  window.addEventListener('pageshow', function (e) {
    var path = location.pathname;
    var protectedAdmin = /admin-(dashboard|events|volunteers|registrations|donations|notifications|reports|settings)/.test(path);
    var protectedMonk = /monk-(dashboard|events|event-detail|registrations|donate|volunteer|notifications|profile)/.test(path);
    try {
      if (protectedAdmin && window.AdminDB && !AdminDB.isLoggedIn()) { location.replace('../login.html'); }
      if (protectedMonk && window.MonkDB && !MonkDB.isLoggedIn()) { location.replace('../login.html'); }
    } catch (err) {}
  });
  // logout in another tab -> this tab is logged out too
  window.addEventListener('storage', function (e) {
    if (e.newValue !== null) return;
    try {
      if (window.AdminDB && AdminDB.KEYS && e.key === AdminDB.KEYS.ADMIN_USER && /\/admin\//.test(location.pathname) && !/login|forgot/.test(location.pathname)) location.replace('../login.html');
      if (window.MonkDB && MonkDB.KEYS && e.key === MonkDB.KEYS.CURRENT_USER && /\/monk\//.test(location.pathname) && !/login|forgot|register/.test(location.pathname)) location.replace('../login.html');
    } catch (err) {}
  });
})();
