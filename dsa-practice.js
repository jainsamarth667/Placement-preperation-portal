const DSA_QUESTIONS = [];

function renderQuestions() {
  const emptyState = document.getElementById('dsaEmptyState');
  const questionList = document.getElementById('dsaQuestionList');

  if (DSA_QUESTIONS.length === 0) {
    emptyState.hidden = false;
    questionList.hidden = true;
    questionList.innerHTML = '';
    return;
  }

  emptyState.hidden = true;
  questionList.hidden = false;
  questionList.innerHTML = DSA_QUESTIONS.map((q) =>
    '<li class="dsa-question-item">' +
      '<h3>' + q.title + '</h3>' +
      '<span class="dsa-difficulty">' + q.difficulty + '</span>' +
    '</li>'
  ).join('');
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

  renderQuestions();
});
