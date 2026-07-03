const AUTH_KEY = 'placementPortalAuth';

const USERS = {
  student: {
    email: 'student@portal.com',
    password: 'student123',
    name: 'Samarth',
    redirect: 'index.html'
  },
  admin: {
    email: 'admin@portal.com',
    password: 'admin123',
    name: 'Admin',
    redirect: 'admin.html'
  }
};

let currentRole = 'student';

function setActiveRole(role) {
  currentRole = role;

  document.querySelectorAll('.role-tab').forEach((tab) => {
    const isActive = tab.dataset.role === role;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', isActive);
  });

  const hint = document.getElementById('loginHint');
  const loginBtn = document.getElementById('loginBtn');
  const user = USERS[role];

  hint.innerHTML = 'Demo: <strong>' + user.email + '</strong> / <strong>' + user.password + '</strong>';
  loginBtn.textContent = role === 'admin' ? 'Sign in as Admin' : 'Sign in as Student';
  loginBtn.classList.toggle('admin-mode', role === 'admin');
  hideError();
}

function showError(message) {
  const errorEl = document.getElementById('loginError');
  errorEl.textContent = message;
  errorEl.classList.add('show');
}

function hideError() {
  document.getElementById('loginError').classList.remove('show');
}

function saveSession(role, user) {
  sessionStorage.setItem(AUTH_KEY, JSON.stringify({
    role: role,
    name: user.name,
    email: user.email,
    loggedInAt: Date.now()
  }));
}

function initRoleTabs() {
  document.querySelectorAll('.role-tab').forEach((tab) => {
    tab.addEventListener('click', () => setActiveRole(tab.dataset.role));
  });
}

function initPasswordToggle() {
  const toggle = document.getElementById('togglePassword');
  const passwordInput = document.getElementById('password');

  toggle.addEventListener('click', () => {
    const isHidden = passwordInput.type === 'password';
    passwordInput.type = isHidden ? 'text' : 'password';
    toggle.textContent = isHidden ? '🙈' : '👁';
    toggle.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
  });
}

function initLoginForm() {
  const form = document.getElementById('loginForm');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    hideError();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const user = USERS[currentRole];

    if (email === user.email && password === user.password) {
      saveSession(currentRole, user);
      window.location.href = user.redirect;
      return;
    }

    showError('Invalid email or password for ' + currentRole + ' login.');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const existing = sessionStorage.getItem(AUTH_KEY);
  if (existing) {
    try {
      const session = JSON.parse(existing);
      window.location.href = session.role === 'admin' ? 'admin.html' : 'index.html';
      return;
    } catch {
      sessionStorage.removeItem(AUTH_KEY);
    }
  }

  initRoleTabs();
  initPasswordToggle();
  initLoginForm();
  setActiveRole('student');
});
