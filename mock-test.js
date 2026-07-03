function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

document.addEventListener('DOMContentLoaded', () => {
  if (typeof requireAuth === 'function') {
    requireAuth('student');
    initLogoutButton('logoutBtn');
  }

  const dateEl = document.getElementById('currentDate');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  document.querySelectorAll('.btn-start-test').forEach((btn) => {
    btn.addEventListener('click', () => {
      const testName = btn.closest('.mock-test-item').querySelector('.mock-test-name').textContent;
      showToast('Starting "' + testName + '" — full test flow coming soon!');
    });
  });
});
