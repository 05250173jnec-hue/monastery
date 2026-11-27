/* ============================================
   MONK APP - SHARED UI HELPERS
   ============================================ */

// ---------- Profile photo helper ----------
function photoStyle(user) {
  // Only accept real image data-URLs saved by the profile page
  if (user && typeof user.photo === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(user.photo)) {
    return `style="background-image:url('${user.photo}'); background-size:cover; background-position:center;"`;
  }
  return '';
}

// ---------- Sidebar Builder ----------
function renderMonkSidebar(activePage) {
  const user = MonkDB.getCurrentUser();
  const unread = MonkDB.getUnreadCount(user.id);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠', href: 'monk-dashboard.html' },
    { id: 'events', label: 'Events', icon: '📅', href: 'monk-events.html' },
    { id: 'volunteer', label: 'Volunteer', icon: '🤝', href: 'monk-volunteer.html' },
    { id: 'donate', label: 'Donate', icon: '💝', href: 'monk-donate.html' },
    { id: 'notifications', label: 'Notifications', icon: '🔔', href: 'monk-notifications.html', badge: unread },
    { id: 'profile', label: 'My Profile', icon: '👤', href: 'monk-profile.html' }
  ];

  const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  return `
    <aside class="monk-sidebar" id="sidebar">
      <div class="monk-sidebar-header">
        <div class="brand-icon" style="overflow: hidden; padding: 0;">
  <img src="../image/logo.jpg" alt="Logo" style="width: 100%; height: 100%; object-fit: cover;">
</div>
        <div class="brand-text">
          <h3>MONASTERY</h3>
          <span>PARTICIPANT PORTAL</span>
        </div>
      </div>
      <nav class="monk-sidebar-nav">
        ${navItems.map(item => `
          <a href="${item.href}" class="nav-item ${activePage === item.id ? 'active' : ''}">
            <span class="nav-icon">${item.icon}</span>
            <span>${item.label}</span>
            ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
          </a>
        `).join('')}
      </nav>
      <div class="monk-sidebar-footer">
        <div class="monk-user-card">
          <div class="avatar" ${photoStyle(user)}>${user.photo ? '' : initials}</div>
          <div class="info">
            <div class="name">${user.name}</div>
            <div class="role">${user.role === 'monk' ? 'Monk' : 'Participant'}</div>
          </div>
        </div>
        <a href="#" class="nav-item" onclick="handleLogout(event)">
          <span class="nav-icon">🚪</span>
          <span>Logout</span>
        </a>
      </div>
    </aside>
  `;
}

// ---------- Topbar Builder ----------
function renderTopbar(title, subtitle = '') {
  const user = MonkDB.getCurrentUser();
  const unread = MonkDB.getUnreadCount(user.id);

  return `
    <div class="topbar">
      <div class="greeting">
        <h1>${title}</h1>
        ${subtitle ? `<p>${subtitle}</p>` : ''}
      </div>
      <div class="topbar-actions">
        <a href="monk-notifications.html" class="icon-btn">
          🔔
          ${unread > 0 ? '<span class="dot"></span>' : ''}
        </a>
        <a href="monk-profile.html" class="icon-btn">👤</a>
      </div>
    </div>
  `;
}

// ---------- Event Card Builder ----------
function buildEventCard(event) {
  const { day, month } = MonkDB.getDayMonth(event.date);

  return `
    <div class="event-card fade-in">
      <div class="event-banner ${event.color}" ${event.image ? `style="background: url('${event.image}') center / cover no-repeat;"` : ''}>
        ${event.image ? '' : event.icon}
        <div class="event-date-badge">
          <div class="day">${day}</div>
          <div class="month">${month}</div>
        </div>
        <div class="event-status ${event.status}">${event.status}</div>
      </div>
      <div class="event-body">
        <div class="event-type">${event.type}</div>
        <div class="event-title">${event.name}</div>
        <div class="event-desc">${event.description}</div>
        <div class="event-meta">
          <div class="meta-item"><span>🕐</span> ${event.time}</div>
          <div class="meta-item"><span>📍</span> ${event.location}</div>
        </div>
        <div class="event-footer">
          <button class="btn btn-outline btn-sm" style="width:100%;" onclick="location.href='monk-event-detail.html?id=${event.id}'">Details</button>
        </div>
      </div>
    </div>
  `;
}

// ---------- Register Modal ----------
function openRegisterModal(eventId) {
  const event = MonkDB.getEventById(eventId);
  if (!event) return;

  let overlay = document.getElementById('registerModalOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'registerModalOverlay';
    overlay.className = 'modal-overlay';
    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3>Register for Event</h3>
        <button class="modal-close" onclick="closeRegisterModal()">✕</button>
      </div>
      <div class="modal-body">
        <div style="display:flex; align-items:center; gap:14px; margin-bottom:20px; padding:14px; background:#faf9ff; border-radius:12px;">
          <div style="font-size:32px;">${event.icon}</div>
          <div>
            <div style="font-weight:700; font-size:15px;">${event.name}</div>
            <div style="font-size:12px; color:#8b8ba7;">${event.date} · ${event.location}</div>
          </div>
        </div>
        <div class="form-group">
          <label>Additional Notes (Optional)</label>
          <textarea id="regNotes" rows="3" style="width:100%; padding:12px; border:1.5px solid #e9e5f5; border-radius:8px; font-size:14px; resize:vertical;" placeholder="Any special requirements or notes..."></textarea>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-outline" onclick="closeRegisterModal()">Cancel</button>
        <button class="btn btn-primary" onclick="confirmRegister('${eventId}')">Confirm Registration</button>
      </div>
    </div>
  `;
  overlay.classList.add('active');
}

function closeRegisterModal() {
  const overlay = document.getElementById('registerModalOverlay');
  if (overlay) overlay.classList.remove('active');
}

function confirmRegister(eventId) {
  const user = MonkDB.getCurrentUser();
  const notes = document.getElementById('regNotes')?.value || '';
  const event = MonkDB.getEventById(eventId);
  const result = MonkDB.registerForEvent(user.id, eventId, notes);

  if (result.success) {
    closeRegisterModal();
    showUserNotificationPopup(
      'Registration Submitted',
      `You have successfully registered for "${event ? event.name : 'the event'}".`
    );
    setTimeout(() => location.reload(), 1800);
  } else {
    showToast(result.message, 'error');
  }
}

// ---------- Pop-up Notification (ONLY for User Donate & Register) ----------
function showUserNotificationPopup(title, message) {
  const existing = document.getElementById('userNotifyPopup');
  if (existing) existing.remove();

  const popup = document.createElement('div');
  popup.id = 'userNotifyPopup';
  popup.style.cssText = `
    position: fixed;
    top: 24px;
    right: 24px;
    z-index: 99999;
    background: linear-gradient(135deg, #14532d, #166534);
    color: #ffffff;
    padding: 16px 20px;
    border-radius: 14px;
    box-shadow: 0 14px 34px rgba(0, 0, 0, 0.28);
    border-left: 5px solid #f2a900;
    max-width: 370px;
    font-family: 'Poppins', sans-serif;
    transition: opacity 0.3s ease, transform 0.3s ease;
  `;
  popup.innerHTML = `
    <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:12px;">
      <div style="display:flex; align-items:flex-start; gap:10px;">
        <span style="font-size:22px; line-height:1;">🔔</span>
        <div>
          <div style="font-weight:700; font-size:15px; margin-bottom:4px;">${title}</div>
          <div style="font-size:13px; line-height:1.45; opacity:0.95;">${message}</div>
        </div>
      </div>
      <button type="button" onclick="this.closest('#userNotifyPopup').remove()" style="background:none; border:none; color:#fff; font-size:18px; line-height:1; cursor:pointer; opacity:0.8;">✕</button>
    </div>
  `;
  document.body.appendChild(popup);
  setTimeout(() => {
    if (popup.parentNode) {
      popup.style.opacity = '0';
      popup.style.transform = 'translateX(20px)';
      setTimeout(() => popup.remove(), 300);
    }
  }, 4000);
}

// ---------- Cancel Registration ----------
function confirmCancelRegistration(regId, eventName) {
  if (confirm(`Are you sure you want to cancel your registration for "${eventName}"?`)) {
    const result = MonkDB.cancelRegistration(regId);
    if (result.success) {
      showToast('Registration cancelled', 'warning');
      setTimeout(() => location.reload(), 1000);
    }
  }
}

// ---------- Mobile Menu ----------
function toggleSidebar() {
  document.getElementById('sidebar')?.classList.toggle('open');
}