/* ============================================
   ADMIN APP - SHARED UI
   ============================================ */

function getAdminUnreadNotifications() {
  try {
    const notifs = JSON.parse(localStorage.getItem(AdminDB.KEYS.NOTIFICATIONS) || '[]');
    return notifs.filter(n => n.userId === 'ADMIN' && !n.read);
  } catch (e) {
    return [];
  }
}

function renderAdminSidebar(activePage) {
  const user = AdminDB.getCurrentUser();
  const stats = AdminDB.getStats();
  const adminUnread = getAdminUnreadNotifications().length;

  const nav = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', href: 'admin-dashboard.html' },
    { id: 'events', label: 'Events', icon: '📅', href: 'admin-events.html' },
    { id: 'volunteers', label: 'Volunteers & Tasks', icon: '🤝', href: 'admin-volunteers.html' },
    { id: 'registrations', label: 'Users', icon: '👥', href: 'admin-registrations.html' },
    { id: 'donations', label: 'Donations', icon: '💰', href: 'admin-donations.html' },
    { id: 'notifications', label: 'Notifications', icon: '🔔', href: 'admin-notifications.html', badge: adminUnread },
    { id: 'reports', label: 'Reports', icon: '📈', href: 'admin-reports.html' },
    { id: 'settings', label: 'Settings', icon: '⚙️', href: 'admin-settings.html' }
  ];

  return `
    <aside class="admin-sidebar" id="sidebar">
      <div class="admin-sidebar-header">
        <div class="brand-icon" style="overflow: hidden; padding: 0;">
  <img src="../image/logo.jpg" alt="Logo" style="width: 100%; height: 100%; object-fit: cover;">
</div>
        <div class="brand-text">
          <h3>MONASTERY</h3>
          <span>ADMIN PANEL</span>
        </div>
      </div>
      <nav class="admin-sidebar-nav">
        ${nav.map(item => `
          <a href="${item.href}" class="nav-item ${activePage === item.id ? 'active' : ''}">
            <span class="nav-icon">${item.icon}</span>
            <span>${item.label}</span>
            ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
          </a>
        `).join('')}
      </nav>
      <div class="admin-sidebar-footer">
        <a href="#" class="nav-item" onclick="handleAdminLogout(event)">
          <span class="nav-icon">🚪</span>
          <span>Logout</span>
        </a>
      </div>
    </aside>
  `;
}

function renderAdminTopbar(title, subtitle = '') {
  const adminUnread = getAdminUnreadNotifications().length;
  return `
    <div class="topbar">
      <div class="greeting">
        <h1>${title}</h1>
        ${subtitle ? `<p>${subtitle}</p>` : ''}
      </div>
      <div class="topbar-actions">
        <a href="admin-notifications.html" class="icon-btn" style="position:relative;" title="Admin Notifications">🔔${adminUnread > 0 ? `<span style="position:absolute; top:-4px; right:-4px; background:#ef4444; color:#fff; font-size:10px; font-weight:700; min-width:18px; height:18px; border-radius:9px; display:flex; align-items:center; justify-content:center; padding:0 4px;">${adminUnread}</span>` : ''}</a>
        <a href="admin-settings.html" class="icon-btn" title="Settings">👤</a>
      </div>
    </div>
  `;
}

// Pop-up notification in Admin Panel when a user donates or registers
function showAdminNotificationPopup(title, message, targetHref = 'admin-notifications.html') {
  const existing = document.getElementById('adminNotifyPopup');
  if (existing) existing.remove();

  const popup = document.createElement('div');
  popup.id = 'adminNotifyPopup';
  popup.style.cssText = `
    position: fixed;
    top: 24px;
    right: 24px;
    z-index: 99999;
    background: linear-gradient(135deg, #7a1c1c, #991b1b);
    color: #ffffff;
    padding: 16px 20px;
    border-radius: 14px;
    box-shadow: 0 14px 34px rgba(0, 0, 0, 0.30);
    border-left: 5px solid #f2a900;
    max-width: 380px;
    font-family: 'Poppins', sans-serif;
    cursor: pointer;
    transition: opacity 0.3s ease, transform 0.3s ease;
  `;
  popup.innerHTML = `
    <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:12px;">
      <div style="display:flex; align-items:flex-start; gap:10px;" onclick="location.href='${targetHref}'">
        <span style="font-size:22px; line-height:1;">🔔</span>
        <div>
          <div style="font-weight:700; font-size:15px; margin-bottom:4px;">${title}</div>
          <div style="font-size:13px; line-height:1.45; opacity:0.95;">${message}</div>
          <div style="font-size:11px; margin-top:6px; color:#fde047; font-weight:600;">Click to view →</div>
        </div>
      </div>
      <button type="button" onclick="event.stopPropagation(); this.closest('#adminNotifyPopup').remove()" style="background:none; border:none; color:#fff; font-size:18px; line-height:1; cursor:pointer; opacity:0.8;">✕</button>
    </div>
  `;
  document.body.appendChild(popup);
  setTimeout(() => {
    if (popup.parentNode) {
      popup.style.opacity = '0';
      popup.style.transform = 'translateX(20px)';
      setTimeout(() => popup.remove(), 300);
    }
  }, 6000);
}

// Check if a new ADMIN notification arrived (across tabs or after reload) and pop it up once
function checkNewAdminPopupNotification() {
  try {
    const unread = getAdminUnreadNotifications().sort((a, b) => new Date(b.date) - new Date(a.date));
    if (!unread.length) return;
    const latest = unread[0];
    // Only pop up for donation or registration notifications
    const isDonOrReg = /donation|registered|registration/i.test(latest.title + ' ' + latest.message);
    if (!isDonOrReg) return;

    const lastShownId = sessionStorage.getItem('admin_last_popup_notif_id');
    if (lastShownId !== latest.id) {
      sessionStorage.setItem('admin_last_popup_notif_id', latest.id);
      const href = 'admin-notifications.html';
      showAdminNotificationPopup(latest.title, latest.message, href);
    }
  } catch (e) {}
}

document.addEventListener('DOMContentLoaded', () => {
  const tb = document.getElementById('topbarMount');
  if (tb && !tb.innerHTML.trim()) {
    tb.innerHTML = renderAdminTopbar('', '');
  }
  checkNewAdminPopupNotification();
});

// Listen for real-time storage updates from the participant tab while Admin is open!
window.addEventListener('storage', (e) => {
  if (e.key === 'monk_notifications' || e.key === 'admin_donations' || e.key === 'monk_registrations') {
    checkNewAdminPopupNotification();
  }
});

// ---------- Modal Helper ----------
function openModal(id, html) {
  let overlay = document.getElementById(id);
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = id;
    overlay.className = 'modal-overlay';
    document.body.appendChild(overlay);
  }
  overlay.innerHTML = html;
  overlay.classList.add('active');
}

function closeModal(id) {
  const overlay = document.getElementById(id);
  if (overlay) overlay.classList.remove('active');
}
