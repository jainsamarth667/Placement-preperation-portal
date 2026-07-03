const AUTH_KEY = 'placementPortalAuth';

function getSession() {
  const raw = sessionStorage.getItem(AUTH_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    sessionStorage.removeItem(AUTH_KEY);
    return null;
  }
}

function requireAuth(allowedRole) {
  const session = getSession();

  if (!session) {
    window.location.href = 'login.html';
    return null;
  }

  if (allowedRole && session.role !== allowedRole) {
    window.location.href = session.role === 'admin' ? 'admin.html' : 'index.html';
    return null;
  }

  return session;
}

function logout() {
  sessionStorage.removeItem(AUTH_KEY);
  window.location.href = 'login.html';
}

function initLogoutButton(buttonId) {
  const btn = document.getElementById(buttonId);
  if (btn) {
    btn.addEventListener('click', logout);
  }
}

function updateUserGreeting(greetingId, fallbackName) {
  const session = getSession();
  const greetingEl = document.getElementById(greetingId);
  if (greetingEl && session) {
    greetingEl.textContent = 'Hello ' + session.name + ' 👋';
  } else if (greetingEl && fallbackName) {
    greetingEl.textContent = 'Hello ' + fallbackName + ' 👋';
  }
}
