const PROGRESS_TARGET = 68;
const GOALS_STORAGE_KEY = 'placementPortalGoals';
const REMINDER_HOUR = 23;
const REMINDER_MINUTE = 0;

const DEFAULT_GOALS = [
  { id: 'default-aptitude', text: '2 Aptitude Tests', type: 'default' },
  { id: 'default-dsa', text: 'Solve 5 DSA Problems', type: 'default' },
  { id: 'default-dbms', text: 'Complete 1 Mock Test', type: 'default' }
];

const chartColors = {
  accent: '#4f46e5',
  accentLight: '#818cf8',
  success: '#16a34a',
  warning: '#d97706',
  danger: '#dc2626',
  muted: '#e2e8f0',
  text: '#64748b',
  palette: ['#4f46e5', '#06b6d4', '#16a34a', '#d97706', '#ec4899']
};

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: chartColors.text,
        font: { family: 'Inter', size: 12 },
        padding: 16
      }
    }
  },
  scales: {
    x: {
      grid: { color: '#f1f5f9' },
      ticks: { color: chartColors.text, font: { family: 'Inter', size: 11 } }
    },
    y: {
      grid: { color: '#f1f5f9' },
      ticks: { color: chartColors.text, font: { family: 'Inter', size: 11 } },
      beginAtZero: true
    }
  }
};

function getTodayKey() {
  const now = new Date();
  return now.getFullYear() + '-' +
    String(now.getMonth() + 1).padStart(2, '0') + '-' +
    String(now.getDate()).padStart(2, '0');
}

function loadGoalsState() {
  const stored = localStorage.getItem(GOALS_STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      localStorage.removeItem(GOALS_STORAGE_KEY);
    }
  }

  return {
    goals: DEFAULT_GOALS.map((g) => ({ ...g, completed: false })),
    lastResetDate: getTodayKey(),
    lastReminderDate: null,
    remindersEnabled: false
  };
}

function saveGoalsState(state) {
  localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(state));
}

function resetGoalsIfNewDay(state) {
  const today = getTodayKey();
  if (state.lastResetDate !== today) {
    state.goals.forEach((goal) => {
      goal.completed = false;
    });
    state.lastResetDate = today;
    state.lastReminderDate = null;
  }
  return state;
}

function generateGoalId() {
  return 'personal-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
}

function showToast(message, type) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = 'toast show' + (type ? ' ' + type : '');

  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 4500);
}

function getRemainingGoals(state) {
  return state.goals.filter((g) => !g.completed);
}

function renderGoals(state) {
  const goalList = document.getElementById('goalList');
  goalList.innerHTML = '';

  if (state.goals.length === 0) {
    goalList.innerHTML = '<li class="goal-empty">No goals yet. Add a personal goal below!</li>';
    updateGoalBadge(state);
    return;
  }

  state.goals.forEach((goal) => {
    const li = document.createElement('li');
    li.className = 'goal-item' + (goal.completed ? ' completed' : '');
    li.dataset.id = goal.id;

    li.innerHTML =
      '<button class="goal-check" aria-label="Toggle goal">' +
        '<svg class="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">' +
          '<polyline points="20 6 9 17 4 12"></polyline>' +
        '</svg>' +
      '</button>' +
      '<span class="goal-text">' + escapeHtml(goal.text) + '</span>' +
      (goal.type === 'personal' ? '<span class="goal-tag">Personal</span>' : '') +
      (goal.type === 'personal'
        ? '<button class="goal-delete" aria-label="Delete goal" title="Delete goal">&times;</button>'
        : '');

    goalList.appendChild(li);
  });

  updateGoalBadge(state);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function updateGoalBadge(state) {
  const badge = document.getElementById('goalBadge');
  const completed = state.goals.filter((g) => g.completed).length;
  const total = state.goals.length;
  badge.textContent = completed + '/' + total;

  if (total === 0 || completed === total) {
    badge.style.background = '#dcfce7';
    badge.style.color = '#16a34a';
  } else {
    badge.style.background = '#fef3c7';
    badge.style.color = '#d97706';
  }
}

function updateReminderUI(state) {
  const banner = document.getElementById('reminderBanner');
  const status = document.getElementById('reminderStatus');
  const btn = document.getElementById('enableReminderBtn');
  const remaining = getRemainingGoals(state).length;

  if (state.remindersEnabled && Notification.permission === 'granted') {
    banner.classList.add('enabled');
    btn.textContent = 'Reminders On';
    status.textContent = remaining > 0
      ? 'You have ' + remaining + ' goal(s) left. Reminder scheduled for 11:00 PM tonight.'
      : 'All goals done! No reminder needed tonight.';
  } else if (Notification.permission === 'denied') {
    banner.classList.remove('enabled');
    btn.textContent = 'Blocked';
    btn.disabled = true;
    status.textContent = 'Notifications are blocked. Enable them in your browser settings.';
  } else {
    banner.classList.remove('enabled');
    btn.textContent = 'Enable Reminders';
    btn.disabled = false;
    status.textContent = 'Get a notification at 11:00 PM if goals are still incomplete.';
  }
}

function sendGoalReminder(state) {
  const remaining = getRemainingGoals(state);
  if (remaining.length === 0) return;

  const count = remaining.length;
  const preview = remaining.slice(0, 3).map((g) => g.text).join(', ');
  const suffix = count > 3 ? ' and ' + (count - 3) + ' more...' : '';
  const body = 'You still have ' + count + ' goal(s) left: ' + preview + suffix;

  if (state.remindersEnabled && Notification.permission === 'granted') {
    new Notification('Placement Portal — Goals Reminder', {
      body: body,
      icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🎯</text></svg>',
      tag: 'goal-reminder-' + getTodayKey()
    });
  }

  showToast('⏰ Reminder: ' + count + ' goal(s) still incomplete!', 'warning');
}

function checkAndSendReminder(state) {
  const now = new Date();
  const today = getTodayKey();
  const hours = now.getHours();
  const minutes = now.getMinutes();

  if (state.lastReminderDate === today || !state.remindersEnabled) {
    return state;
  }

  const isExactReminderTime = hours === REMINDER_HOUR && minutes === REMINDER_MINUTE;
  const isAfterReminderTime = hours > REMINDER_HOUR ||
    (hours === REMINDER_HOUR && minutes > REMINDER_MINUTE);

  if (!isExactReminderTime && !isAfterReminderTime) {
    return state;
  }

  const remaining = getRemainingGoals(state);
  if (remaining.length > 0) {
    sendGoalReminder(state);
    state.lastReminderDate = today;
    saveGoalsState(state);
  }

  return state;
}

function scheduleReminderCheck(getState) {
  setInterval(() => {
    let state = getState();
    state = resetGoalsIfNewDay(state);
    state = checkAndSendReminder(state);
    saveGoalsState(state);
    renderGoals(state);
    updateReminderUI(state);
  }, 30000);

  checkAndSendReminder(getState());
}

function initGoalsManager() {
  let state = loadGoalsState();
  state = resetGoalsIfNewDay(state);
  saveGoalsState(state);
  renderGoals(state);
  updateReminderUI(state);

  const goalList = document.getElementById('goalList');
  const addGoalForm = document.getElementById('addGoalForm');
  const goalInput = document.getElementById('goalInput');
  const enableReminderBtn = document.getElementById('enableReminderBtn');

  goalList.addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('.goal-delete');
    if (deleteBtn) {
      const id = deleteBtn.closest('.goal-item').dataset.id;
      state.goals = state.goals.filter((g) => g.id !== id);
      saveGoalsState(state);
      renderGoals(state);
      updateReminderUI(state);
      showToast('Personal goal removed.');
      return;
    }

    const checkBtn = e.target.closest('.goal-check');
    if (!checkBtn) return;

    const id = checkBtn.closest('.goal-item').dataset.id;
    const goal = state.goals.find((g) => g.id === id);
    if (goal) {
      goal.completed = !goal.completed;
      saveGoalsState(state);
      renderGoals(state);
      updateReminderUI(state);
    }
  });

  addGoalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = goalInput.value.trim();
    if (!text) return;

    state.goals.push({
      id: generateGoalId(),
      text: text,
      completed: false,
      type: 'personal'
    });

    saveGoalsState(state);
    renderGoals(state);
    updateReminderUI(state);
    goalInput.value = '';
    goalInput.focus();
    showToast('Personal goal added!');
  });

  enableReminderBtn.addEventListener('click', async () => {
    if (!('Notification' in window)) {
      showToast('Your browser does not support notifications.', 'warning');
      return;
    }

    if (Notification.permission === 'granted') {
      state.remindersEnabled = true;
      saveGoalsState(state);
      updateReminderUI(state);
      showToast('Reminders are already enabled for 11:00 PM.');
      return;
    }

    if (Notification.permission === 'denied') {
      updateReminderUI(state);
      showToast('Notifications blocked. Enable them in browser settings.', 'warning');
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      state.remindersEnabled = true;
      saveGoalsState(state);
      updateReminderUI(state);
      showToast('Reminders enabled! You\'ll be notified at 11:00 PM if goals remain.');
    } else {
      showToast('Notification permission was not granted.', 'warning');
      updateReminderUI(state);
    }
  });

  scheduleReminderCheck(() => state);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      state = loadGoalsState();
      state = resetGoalsIfNewDay(state);
      saveGoalsState(state);
      renderGoals(state);
      updateReminderUI(state);
    }
  });

  return state;
}

function setCurrentDate() {
  const dateEl = document.getElementById('currentDate');
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  dateEl.textContent = now.toLocaleDateString('en-IN', options);
}

function animateProgressBar() {
  const fill = document.getElementById('progressFill');
  setTimeout(() => {
    fill.style.width = PROGRESS_TARGET + '%';
  }, 200);
}

function initProgressChart() {
  const ctx = document.getElementById('progressChart');
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Completed', 'Remaining'],
      datasets: [{
        data: [PROGRESS_TARGET, 100 - PROGRESS_TARGET],
        backgroundColor: [chartColors.accent, chartColors.muted],
        borderWidth: 0,
        cutout: '75%'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => ctx.label + ': ' + ctx.raw + '%'
          }
        }
      }
    }
  });
}

function initActivityChart() {
  const ctx = document.getElementById('activityChart');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [
        {
          label: 'DSA Problems',
          data: [3, 5, 4, 7, 5, 8, 5],
          borderColor: chartColors.accent,
          backgroundColor: 'rgba(79, 70, 229, 0.08)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: chartColors.accent,
          pointRadius: 4
        },
        {
          label: 'Aptitude Tests',
          data: [1, 2, 1, 2, 2, 1, 2],
          borderColor: '#06b6d4',
          backgroundColor: 'rgba(6, 182, 212, 0.08)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#06b6d4',
          pointRadius: 4
        }
      ]
    },
    options: {
      ...chartDefaults,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            color: chartColors.text,
            font: { family: 'Inter', size: 11 },
            boxWidth: 12,
            padding: 12
          }
        }
      }
    }
  });
}

function initSkillsChart() {
  const ctx = document.getElementById('skillsChart');
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Aptitude', 'DSA', 'DBMS', 'OS', 'CN'],
      datasets: [{
        label: 'Progress %',
        data: [72, 68, 55, 48, 42],
        backgroundColor: chartColors.palette,
        borderRadius: 6,
        borderSkipped: false
      }]
    },
    options: {
      ...chartDefaults,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => ctx.raw + '% complete'
          }
        }
      },
      scales: {
        ...chartDefaults.scales,
        y: {
          ...chartDefaults.scales.y,
          max: 100,
          ticks: {
            ...chartDefaults.scales.y.ticks,
            callback: (v) => v + '%'
          }
        }
      }
    }
  });
}

function initLeaderboardChart() {
  const ctx = document.getElementById('leaderboardChart');
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Rahul', 'Priya', 'You'],
      datasets: [{
        label: 'Points',
        data: [2450, 2310, 2180],
        backgroundColor: ['#ca8a04', '#64748b', chartColors.accent],
        borderRadius: 6,
        borderSkipped: false
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => ctx.raw.toLocaleString() + ' pts'
          }
        }
      },
      scales: {
        x: {
          grid: { color: '#f1f5f9' },
          ticks: {
            color: chartColors.text,
            font: { family: 'Inter', size: 11 },
            callback: (v) => v.toLocaleString()
          }
        },
        y: {
          grid: { display: false },
          ticks: {
            color: chartColors.text,
            font: { family: 'Inter', size: 12, weight: '500' }
          }
        }
      }
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (typeof requireAuth === 'function') {
    requireAuth('student');
    updateUserGreeting('studentGreeting', 'Samarth');
    initLogoutButton('logoutBtn');
  }

  setCurrentDate();
  animateProgressBar();
  initGoalsManager();
  initProgressChart();
  initActivityChart();
  initSkillsChart();
  initLeaderboardChart();
});
