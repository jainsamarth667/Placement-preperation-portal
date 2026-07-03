const RESUME_STORAGE_KEY = 'placementPortalResumeChecklist';

const RESUME_ITEMS = [
  { id: 'contact', text: 'Contact info is correct (email, phone, LinkedIn)' },
  { id: 'summary', text: 'Professional summary added (2–3 lines)' },
  { id: 'education', text: 'Education section with CGPA and relevant coursework' },
  { id: 'projects', text: 'At least 2 projects with tech stack and outcomes' },
  { id: 'skills', text: 'Skills section grouped (Languages, Tools, Frameworks)' },
  { id: 'experience', text: 'Internships or work experience listed' },
  { id: 'achievements', text: 'Achievements, hackathons, or certifications included' },
  { id: 'links', text: 'GitHub and portfolio links are working' },
  { id: 'format', text: 'Resume fits on one page with clean formatting' },
  { id: 'proofread', text: 'Proofread for spelling and grammar errors' }
];

function loadResumeState() {
  const stored = localStorage.getItem(RESUME_STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      localStorage.removeItem(RESUME_STORAGE_KEY);
    }
  }

  return RESUME_ITEMS.map((item) => ({
    ...item,
    completed: false
  }));
}

function saveResumeState(state) {
  localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(state));
}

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

function updateProgress(state) {
  const completed = state.filter((item) => item.completed).length;
  const total = state.length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  document.getElementById('resumeProgressPercent').textContent = percent + '%';
  document.getElementById('resumeProgressDesc').textContent =
    completed + ' of ' + total + ' items completed';
  document.getElementById('resumeProgressFill').style.width = percent + '%';

  const badge = document.getElementById('resumeBadge');
  badge.textContent = completed + '/' + total;

  if (completed === total) {
    badge.style.background = '#dcfce7';
    badge.style.color = '#16a34a';
  } else {
    badge.style.background = '#fef3c7';
    badge.style.color = '#d97706';
  }
}

function renderChecklist(state) {
  const list = document.getElementById('resumeChecklist');
  list.innerHTML = '';

  state.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'resume-check-item' + (item.completed ? ' completed' : '');
    li.dataset.id = item.id;

    li.innerHTML =
      '<button class="goal-check" aria-label="Toggle checklist item">' +
        '<svg class="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">' +
          '<polyline points="20 6 9 17 4 12"></polyline>' +
        '</svg>' +
      '</button>' +
      '<span class="resume-check-text">' + item.text + '</span>';

    list.appendChild(li);
  });

  updateProgress(state);
}

function initChecklist(state) {
  const list = document.getElementById('resumeChecklist');
  let items = state;

  list.addEventListener('click', (e) => {
    const checkBtn = e.target.closest('.goal-check');
    if (!checkBtn) return;

    const id = checkBtn.closest('.resume-check-item').dataset.id;
    const item = items.find((i) => i.id === id);
    if (!item) return;

    item.completed = !item.completed;
    saveResumeState(items);
    renderChecklist(items);

    const completed = items.filter((i) => i.completed).length;
    if (completed === items.length) {
      showToast('🎉 Your resume checklist is complete! You\'re ready to apply.');
    }
  });

  return items;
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

  let state = loadResumeState();
  state = initChecklist(state);
  renderChecklist(state);
});
