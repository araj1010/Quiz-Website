/**
 * MAIT Quiz — quiz.js
 * Web Technologies Assignment I — CIE-356T
 *
 * Features:
 *  - 10 default questions about MAIT (admin can add/edit/delete)
 *  - Admin login to manage questions (ADMIN only)
 *  - Per-question countdown timer (30 seconds)
 *  - Progress bar
 *  - Instant feedback with explanation
 *  - Score tracking & results screen
 *  - CSS animations on transitions
 *  - ARIA-live regions for screen readers
 *  - Keyboard navigable
 */

'use strict';

/* =====================================================
   DEFAULT QUESTIONS — Admin can modify at runtime
   Questions are stored in memory (sessionStorage for
   persistence during the session).
   ===================================================== */
const DEFAULT_QUESTIONS = [
  {
    q: "In which year was Maharaja Agrasen Institute of Technology (MAIT) established?",
    opts: ["1997", "1999", "2001", "2003"],
    ans: 1,
    exp: "MAIT was established in 1999 under the Maharaja Agrasen Technical Education Society."
  },
  {
    q: "MAIT is affiliated to which university?",
    opts: ["Delhi University", "Guru Gobind Singh Indraprastha University (GGSIPU)", "Jawaharlal Nehru University", "Amity University"],
    ans: 1,
    exp: "MAIT is affiliated to Guru Gobind Singh Indraprastha University (GGSIPU), New Delhi."
  },
  {
    q: "Which of the following is NOT a department offered at MAIT?",
    opts: ["Computer Science & Technology", "Electronics & Communication Engineering", "Architecture", "Information Technology"],
    ans: 2,
    exp: "MAIT does not have an Architecture department. It focuses on engineering & technology programmes."
  },
  {
    q: "What is the full form of CST as used in MAIT's department name?",
    opts: ["Computer Systems Technology", "Computer Science & Technology", "Core Software Technology", "Computing & Systems Track"],
    ans: 1,
    exp: "CST stands for Computer Science & Technology at MAIT."
  },
  {
    q: "MAIT is located in which area of Delhi?",
    opts: ["Vasant Kunj", "Rohini", "Lajpat Nagar", "Dwarka"],
    ans: 1,
    exp: "MAIT is situated in Rohini, Sector-22, Delhi."
  },
  {
    q: "Which of the following courses is offered at the postgraduate level at MAIT?",
    opts: ["BCA", "MCA", "B.Tech CSE", "B.Sc Physics"],
    ans: 1,
    exp: "MAIT offers MCA (Master of Computer Applications) at the postgraduate level."
  },
  {
    q: "What is the subject code for the Web Technologies course in the 6th semester at MAIT (CST)?",
    opts: ["CIE-252T", "CIE-356T", "CSE-410T", "CST-300T"],
    ans: 1,
    exp: "The subject code for Web Technologies is CIE-356T in the curriculum."
  },
  {
    q: "What is the primary admission criteria for B.Tech at MAIT?",
    opts: ["CUET Score", "JEE Main Rank", "Direct Admission", "Board Percentage"],
    ans: 1,
    exp: "Admission to B.Tech at MAIT is mainly based on JEE Main ranks through IPU counselling."
  },
  {
    q: "MAIT's technical fest and cultural activities are organised by students under which umbrella body?",
    opts: ["Student Parliament", "Student Council", "Alumni Association", "Board of Studies"],
    ans: 1,
    exp: "The Student Council at MAIT organises technical fests, cultural events, and other student activities."
  },
  {
    q: "What is the usual duration of a B.Tech degree in MAIT?",
    opts: ["2 years", "3 years", "4 years", "5 years"],
    ans: 2,
    exp: "A B.Tech degree typically takes 4 years to complete."
  },
  {
    q: "What is the function of a placement cell in a college?",
    opts: ["Conduct exams", "Provide jobs and internships", "Teach subjects", "Maintain records"],
    ans: 1,
    exp: "Placement cells help students get internships and jobs."
  }
];

/* =====================================================
   ADMIN CREDENTIALS (hardcoded for assignment demo)
   In a real app, this would be server-side verified.
   ===================================================== */
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'mait@2027';

const QUESTION_TIME  = 30; // seconds per question
const LETTERS        = ['A', 'B', 'C', 'D'];

/* =====================================================
   STATE
   ===================================================== */
let questions       = JSON.parse(sessionStorage.getItem('maitQuizQuestions')) || DEFAULT_QUESTIONS.map(q => ({...q}));
let currentQ        = 0;
let score           = 0;
let timerInterval   = null;
let timeLeft        = QUESTION_TIME;
let answered        = false;
let userAnswers     = [];   // stores {selected, correct, timeout} per question
let editingIndex    = null; // null = new question, number = editing

/* =====================================================
   SCREEN MANAGEMENT
   ===================================================== */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const scr = document.getElementById(id);
  if (scr) { scr.classList.add('active'); scr.focus?.(); }
}

/* =====================================================
   LANDING
   ===================================================== */
document.getElementById('startBtn').addEventListener('click', () => {
  startQuiz();
});

document.getElementById('adminBtn').addEventListener('click', () => {
  document.getElementById('adminUser').value = '';
  document.getElementById('adminPass').value = '';
  document.getElementById('loginError').textContent = '';
  showScreen('adminLogin');
});

/* =====================================================
   ADMIN LOGIN
   ===================================================== */
document.getElementById('adminLoginBack').addEventListener('click', () => showScreen('landing'));

document.getElementById('loginSubmit').addEventListener('click', doAdminLogin);
document.getElementById('adminPass').addEventListener('keydown', e => {
  if (e.key === 'Enter') doAdminLogin();
});

function doAdminLogin() {
  const u = document.getElementById('adminUser').value.trim();
  const p = document.getElementById('adminPass').value;
  const err = document.getElementById('loginError');
  if (u === ADMIN_USERNAME && p === ADMIN_PASSWORD) {
    err.textContent = '';
    renderAdminPanel();
    showScreen('adminPanel');
  } else {
    err.textContent = 'Invalid credentials. Please try again.';
    document.getElementById('adminPass').value = '';
    document.getElementById('adminPass').focus();
  }
}

/* =====================================================
   ADMIN PANEL
   ===================================================== */
document.getElementById('adminLogout').addEventListener('click', () => {
  showScreen('landing');
});

document.getElementById('addQuestionBtn').addEventListener('click', () => {
  openQuestionModal(null);
});

function renderAdminPanel() {
  const list = document.getElementById('questionList');
  list.innerHTML = '';
  if (questions.length === 0) {
    list.innerHTML = '<p style="color:var(--text-dim);font-size:.9rem;">No questions yet. Add one below.</p>';
    return;
  }
  questions.forEach((q, i) => {
    const item = document.createElement('div');
    item.className = 'q-item';
    item.setAttribute('role', 'listitem');
    item.innerHTML = `
      <div class="q-item-text">
        <strong>Q${i + 1}.</strong> ${escHtml(q.q)}
        <br><em>✓ ${escHtml(q.opts[q.ans])}</em>
      </div>
      <div class="q-item-actions">
        <button class="icon-btn" data-i="${i}" data-action="edit" aria-label="Edit question ${i+1}">✏️</button>
        <button class="icon-btn del" data-i="${i}" data-action="delete" aria-label="Delete question ${i+1}">🗑️</button>
      </div>`;
    list.appendChild(item);
  });

  list.querySelectorAll('.icon-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.i);
      if (btn.dataset.action === 'edit') openQuestionModal(idx);
      else if (btn.dataset.action === 'delete') deleteQuestion(idx);
    });
  });
}

function deleteQuestion(idx) {
  if (!confirm(`Delete question ${idx + 1}?`)) return;
  questions.splice(idx, 1);
  saveQuestions();
  renderAdminPanel();
}

/* ---- Question Modal ---- */
document.getElementById('qModalCancel').addEventListener('click', closeQuestionModal);
document.getElementById('qModalSave').addEventListener('click',   saveQuestionModal);

function openQuestionModal(idx) {
  editingIndex = idx;
  const modal  = document.getElementById('qModal');
  const title  = document.getElementById('qModalTitle');
  const qText  = document.getElementById('adminQText');
  const inputs = document.querySelectorAll('.opt-input');
  const radios = document.querySelectorAll('input[name="correct"]');
  const expIn  = document.getElementById('qExplanation');
  const qErr   = document.getElementById('qError');

  qErr.textContent = '';

  if (idx !== null) {
    // Editing existing
    const q = questions[idx];
    title.textContent       = `Edit Question ${idx + 1}`;
    qText.value             = q.q;
    expIn.value             = q.exp || '';
    inputs.forEach((inp, i) => inp.value = q.opts[i] || '');
    radios.forEach((r, i)  => r.checked  = (i === q.ans));
  } else {
    // Adding new
    title.textContent = 'Add Question';
    qText.value = '';
    expIn.value = '';
    inputs.forEach(inp => inp.value = '');
    radios.forEach((r, i) => r.checked = (i === 0));
  }

  modal.hidden = false;
  qText.focus();
}

function closeQuestionModal() {
  document.getElementById('qModal').hidden = true;
  editingIndex = null;
}

function saveQuestionModal() {
  const qText  = document.getElementById('adminQText').value.trim();
  const inputs = [...document.querySelectorAll('.opt-input')].map(i => i.value.trim());
  const radios = [...document.querySelectorAll('input[name="correct"]')];
  const ans    = radios.findIndex(r => r.checked);
  const exp    = document.getElementById('qExplanation').value.trim();
  const qErr   = document.getElementById('qError');

  // Validation
  if (!qText)                        { qErr.textContent = 'Please enter the question text.'; return; }
  if (inputs.some(o => o === ''))    { qErr.textContent = 'Please fill in all four options.'; return; }
  if (ans === -1)                    { qErr.textContent = 'Please select the correct answer.'; return; }

  const newQ = { q: qText, opts: inputs, ans, exp };

  if (editingIndex !== null) {
    questions[editingIndex] = newQ;
  } else {
    questions.push(newQ);
  }

  saveQuestions();
  renderAdminPanel();
  closeQuestionModal();
}

function saveQuestions() {
  sessionStorage.setItem('maitQuizQuestions', JSON.stringify(questions));
}

/* =====================================================
   QUIZ LOGIC
   ===================================================== */
function startQuiz() {
  // Reset state
  currentQ    = 0;
  score       = 0;
  userAnswers = [];
  answered    = false;
  document.getElementById('liveScore').textContent = '0';
  showScreen('quizScreen');
  loadQuestion();
}

function loadQuestion() {
  const q    = questions[currentQ];
  const total = questions.length;

  // Reset
  answered = false;
  clearTimer();

  // Progress bar
  const pct = Math.round((currentQ / total) * 100);
  const fill = document.getElementById('progressFill');
  fill.style.width = pct + '%';
  fill.closest('[role="progressbar"]').setAttribute('aria-valuenow', pct);
  document.getElementById('progressLabel').textContent = `Question ${currentQ + 1} of ${total}`;

  // Question
  document.getElementById('qNumber').textContent = `Q${currentQ + 1}`;
  document.getElementById('qText').textContent   = q.q;

  // Animate question card
  const card = document.getElementById('questionCard');
  card.style.animation = 'none';
  void card.offsetWidth; // reflow
  card.style.animation = '';

  // Options
  const grid = document.getElementById('optionsGrid');
  grid.innerHTML = '';
  q.opts.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className   = 'option-btn';
    btn.role        = 'listitem';
    btn.setAttribute('aria-label', `Option ${LETTERS[i]}: ${opt}`);
    btn.innerHTML   = `<span class="option-letter">${LETTERS[i]}</span><span>${escHtml(opt)}</span>`;
    btn.addEventListener('click', () => selectOption(i));
    btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectOption(i); } });
    grid.appendChild(btn);
  });

  // Hide feedback
  hideFeedback();

  // Next button
  const nextBtn = document.getElementById('nextBtn');
  nextBtn.disabled = true;
  nextBtn.textContent = currentQ < total - 1 ? 'Next →' : 'See Results';

  // Timer
  startTimer();
}

/* ---- Timer ---- */
function startTimer() {
  timeLeft = QUESTION_TIME;
  updateTimerUI();
  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerUI();
    if (timeLeft <= 0) {
      clearTimer();
      onTimeout();
    }
  }, 1000);
}

function clearTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function updateTimerUI() {
  const num    = document.getElementById('timerNum');
  const circle = document.getElementById('timerCircle');
  const circ   = 2 * Math.PI * 26;
  const offset = circ * (1 - timeLeft / QUESTION_TIME);

  num.textContent = timeLeft;
  circle.style.strokeDasharray  = circ;
  circle.style.strokeDashoffset = offset;

  if (timeLeft <= 8) {
    circle.classList.add('urgent');
    num.style.color = 'var(--red)';
  } else {
    circle.classList.remove('urgent');
    num.style.color = '';
  }
}

function onTimeout() {
  if (answered) return;
  answered = true;
  disableOptions();
  markCorrect(questions[currentQ].ans);
  showFeedback('timeout', '⏰', "Time's up!", questions[currentQ].exp);
  userAnswers.push({ selected: -1, correct: questions[currentQ].ans, timeout: true });
  document.getElementById('nextBtn').disabled = false;
}

/* ---- Selecting an Option ---- */
function selectOption(idx) {
  if (answered) return;
  answered = true;
  clearTimer();

  const correct = questions[currentQ].ans;
  const btns    = document.querySelectorAll('.option-btn');

  btns[idx].classList.add('selected');
  disableOptions();

  const isCorrect = idx === correct;

  if (isCorrect) {
    btns[idx].classList.add('correct');
    score++;
    document.getElementById('liveScore').textContent = score;
    showFeedback('correct', '✅', 'Correct!', questions[currentQ].exp);
  } else {
    btns[idx].classList.add('incorrect');
    markCorrect(correct);
    showFeedback('incorrect', '❌', `Wrong! Correct: ${questions[currentQ].opts[correct]}`, questions[currentQ].exp);
  }

  userAnswers.push({ selected: idx, correct, timeout: false });
  document.getElementById('nextBtn').disabled = false;
}

function disableOptions() {
  document.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
}

function markCorrect(idx) {
  const btns = document.querySelectorAll('.option-btn');
  if (btns[idx]) btns[idx].classList.add('correct');
}

/* ---- Feedback Bar ---- */
function showFeedback(type, icon, msg, exp) {
  const bar  = document.getElementById('feedbackBar');
  const ico  = document.getElementById('feedbackIcon');
  const txt  = document.getElementById('feedbackText');
  bar.hidden = false;
  bar.className = `feedback-bar ${type}-fb`;
  ico.textContent = icon;
  txt.textContent = msg + (exp ? ' — ' + exp : '');
  bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
}

function hideFeedback() {
  document.getElementById('feedbackBar').hidden = true;
}

/* ---- Next Button ---- */
document.getElementById('nextBtn').addEventListener('click', () => {
  currentQ++;
  if (currentQ < questions.length) {
    loadQuestion();
  } else {
    showResults();
  }
});

/* =====================================================
   RESULTS
   ===================================================== */
function showResults() {
  clearTimer();
  showScreen('resultsScreen');

  const total = questions.length;
  const pct   = Math.round((score / total) * 100);

  // Trophy
  const trophy = document.getElementById('resultsTrophy');
  trophy.textContent = pct >= 80 ? '🏆' : pct >= 50 ? '🎯' : '📚';

  // Score
  document.getElementById('scorePct').textContent = pct + '%';
  document.getElementById('scoreRaw').textContent  = `${score} / ${total}`;

  // Message
  let msg;
  if      (pct === 100) msg = "Perfect score! You're a MAIT genius! 🌟";
  else if (pct >= 80)   msg = "Excellent work! You know MAIT very well.";
  else if (pct >= 60)   msg = "Good effort! A bit more study and you'll ace it.";
  else if (pct >= 40)   msg = "Keep going! Revisit MAIT's history and courses.";
  else                  msg = "Don't give up! Every attempt teaches you something new.";
  document.getElementById('resultsMsg').textContent = msg;

  // Breakdown
  const breakdown = document.getElementById('resultsBreakdown');
  breakdown.innerHTML = '';
  userAnswers.forEach((ans, i) => {
    const q   = questions[i];
    const ok  = !ans.timeout && ans.selected === ans.correct;
    const item = document.createElement('div');
    item.className = 'bd-item';
    item.style.animationDelay = (i * 0.05) + 's';
    item.innerHTML = `
      <span class="bd-icon">${ok ? '✅' : ans.timeout ? '⏰' : '❌'}</span>
      <span class="bd-text">
        <b>Q${i + 1}: ${escHtml(q.q.slice(0, 60))}${q.q.length > 60 ? '…' : ''}</b><br>
        <small>${ok ? 'Correct' : ans.timeout ? 'Timed out — Correct: ' + escHtml(q.opts[q.ans]) : 'Wrong — Correct: ' + escHtml(q.opts[q.ans])}</small>
      </span>`;
    breakdown.appendChild(item);
  });

  // Full progress bar to 100%
  document.getElementById('progressFill').style.width = '100%';
}

/* ---- Results Actions ---- */
document.getElementById('retakeBtn').addEventListener('click', startQuiz);
document.getElementById('homeBtn').addEventListener('click', () => {
  clearTimer();
  showScreen('landing');
});

/* =====================================================
   UTILITIES
   ===================================================== */
function escHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

/* =====================================================
   KEYBOARD NAVIGATION — Quiz screen
   Allow 1-4 keys to select options
   ===================================================== */
document.addEventListener('keydown', e => {
  const quizActive = document.getElementById('quizScreen').classList.contains('active');
  if (!quizActive || answered) return;
  const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, 'a': 0, 'b': 1, 'c': 2, 'd': 3 };
  if (keyMap[e.key.toLowerCase()] !== undefined) {
    selectOption(keyMap[e.key.toLowerCase()]);
  }
});

/* =====================================================
   INIT — show landing screen
   ===================================================== */
showScreen('landing');