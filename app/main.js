// GiftGauge app — hash routing, the quiz flow, and the filters.
// Routes: #/ (home + board), #/quiz (three questions), #/results (the shortlist),
// #/deal/<id> (one deal, with the evidence). Everything runs from the site's own
// files; nothing is fetched from another origin.
import { DEALS } from './deals.js';
import { QUIZ_STEPS, rankGifts, quizSummary } from './quiz.js';
import { homeView, quizView, resultsView, dealView, notFoundView, filterDeals } from './render.js';
import { rankedBySavings } from './board.js';

const app = document.getElementById('app');
const filters = { q: '', cat: 'All', store: 'All', verdict: 'All', minPct: '0', sort: 'saved' };
const answers = { budget: null, who: null, interests: null };
let quizStep = 0;

function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
}

function renderQuizStep() {
  const step = QUIZ_STEPS[quizStep];
  const section = document.getElementById('quiz');
  if (!section || !step) return;
  const picked = answers[step.key];
  section.innerHTML = `
    <p class="kicker">Question ${quizStep + 1} of ${QUIZ_STEPS.length}</p>
    <h1>${step.question}</h1>
    <div class="quiz-progress">${QUIZ_STEPS.map((_, i) => `<span class="dot${i <= quizStep ? ' on' : ''}"></span>`).join('')}</div>
    <div class="quiz-options">
      ${step.options.map((o) => `<button class="quiz-option${picked === o.value ? ' picked' : ''}" data-value="${o.value}">
        <strong>${o.label}</strong><span>${o.hint}</span>
      </button>`).join('')}
    </div>
    <div class="quiz-nav">
      ${quizStep > 0 ? '<button class="btn btn-ghost" id="quiz-back">← Back</button>' : '<a class="btn btn-ghost" href="#/">Cancel</a>'}
      <button class="btn btn-primary" id="quiz-next" ${picked ? '' : 'disabled'}>${quizStep === QUIZ_STEPS.length - 1 ? 'See my shortlist →' : 'Next →'}</button>
    </div>`;
  section.querySelectorAll('.quiz-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      answers[step.key] = btn.dataset.value;
      renderQuizStep();
    });
  });
  const back = document.getElementById('quiz-back');
  if (back) back.addEventListener('click', () => { quizStep -= 1; renderQuizStep(); });
  document.getElementById('quiz-next').addEventListener('click', () => {
    if (!answers[step.key]) return;
    if (quizStep === QUIZ_STEPS.length - 1) {
      location.hash = '#/results';
    } else {
      quizStep += 1;
      renderQuizStep();
    }
  });
}

function wireFilters() {
  const q = document.getElementById('f-q');
  if (!q) return;
  const rerender = () => {
    const caret = q.selectionStart;
    filters.q = q.value;
    filters.cat = document.getElementById('f-cat').value;
    filters.store = document.getElementById('f-store').value;
    filters.verdict = document.getElementById('f-verdict').value;
    filters.minPct = document.getElementById('f-minpct').value;
    filters.sort = document.getElementById('f-sort').value;
    route(false);
    // Re-rendering replaces the search box: hand focus and the caret back so
    // typing a search term does not lose the cursor on every keystroke.
    const q2 = document.getElementById('f-q');
    if (q2) {
      q2.focus();
      try { q2.setSelectionRange(caret, caret); } catch { /* older browsers */ }
    }
  };
  q.addEventListener('input', rerender);
  ['f-cat', 'f-store', 'f-verdict', 'f-minpct', 'f-sort'].forEach((id) => {
    document.getElementById(id).addEventListener('change', rerender);
  });
}

function route(scroll = true) {
  const hash = location.hash || '#/';
  const parts = hash.replace(/^#\/?/, '').split('/');
  if (parts[0] === 'quiz') {
    app.innerHTML = quizView();
    renderQuizStep();
  } else if (parts[0] === 'results') {
    if (!answers.budget || !answers.who || !answers.interests) {
      location.hash = '#/quiz';
      return;
    }
    const picks = rankGifts(answers);
    app.innerHTML = resultsView(picks, answers, quizSummary(answers));
  } else if (parts[0] === 'deal' && parts[1]) {
    const deal = DEALS.find((d) => d.id === parts[1]);
    app.innerHTML = deal ? dealView(deal) : notFoundView();
  } else if (parts[0] === 'board') {
    app.innerHTML = homeView(filters);
    wireFilters();
  } else {
    app.innerHTML = homeView(filters);
    wireFilters();
  }
  if (scroll) {
    if (parts[0] === 'board') scrollToId('board');
    else window.scrollTo(0, 0);
  }
}

window.addEventListener('hashchange', () => route(true));
route(true);
