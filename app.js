// app.js: draws the worksheets, saves choices, and runs the chalkboard mode.
// The problem-making code lives in problems.js.

// ---------- Saved data ----------

// Everything is saved in this browser only (localStorage), under one key.
const STORAGE_KEY = 'chalk-and-color-v1';

// The parent's choices and today's worksheet.
let state = loadState();

// Things that only matter while the chalkboard is open (not saved).
const board = {
  page: 0,          // which page the child is on
  selected: 0,      // which answer box is picked
  marks: [[], []],  // after "Check my work": 'right', 'wrong' or 'blank' for each problem
};

function loadState() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch (e) {
    saved = {}; // saved data was broken, so start fresh
  }
  const grade = GRADES[saved.grade] ? saved.grade : 'g3';
  const skills = Array.isArray(saved.skills)
    ? saved.skills.filter(id => SKILLS.some(s => s.id === id))
    : GRADES[grade].skills;
  const result = {
    grade,
    skills,
    includeKey: saved.includeKey !== false,
    worksheet: saved.worksheet || null,
  };
  // New numbers every day: an old worksheet from another day is replaced.
  if (!result.worksheet || result.worksheet.date !== todayString()) {
    result.worksheet = skills.length ? makeWorksheet(grade, skills) : null;
  }
  return result;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Makes new problems with the current choices.
function newWorksheet() {
  state.worksheet = state.skills.length ? makeWorksheet(state.grade, state.skills) : null;
  board.marks = [[], []];
  saveState();
  renderPaper();
}

// ---------- Small helpers ----------

const $ = selector => document.querySelector(selector);

// How each sign is shown. The real minus and times signs look nicer than - and x.
const OPS = { '+': '+', '-': '−', 'x': '×' };

// A picture from the <symbol> list in index.html.
function pictureHTML(name, className = '') {
  return `<svg class="pic ${className}" viewBox="0 0 100 100" aria-hidden="true"><use href="#pic-${name}"/></svg>`;
}

// Puts each digit in its own fixed-width box, lined up on the right,
// so ones sit under ones and tens under tens.
// If nextSpot is true, the empty box just left of the typed digits gets a
// blinking line, to show the child where the next digit will go.
function digitCells(text, width, nextSpot = false) {
  const nextIndex = nextSpot ? width - text.length - 1 : -1;
  return text.padStart(width, ' ').split('')
    .map((ch, i) => `<span class="cell${i === nextIndex ? ' next' : ''}">${ch === ' ' ? '' : ch}</span>`)
    .join('');
}

// ---------- One problem ----------

// answerSlot(width) returns what goes where the answer is written:
// empty space on paper, or a tappable box on the chalkboard.
function problemHTML(p, i, answerSlot) {
  let body = '';
  if (p.kind === 'vertical') {
    const top = String(p.top);
    const bottom = String(p.bottom);
    const width = Math.max(top.length, bottom.length + 1, String(p.answer).length);
    body = `
      <div class="stack">
        <div class="row">${digitCells(top, width)}</div>
        <div class="row"><span class="cell op">${OPS[p.op]}</span>${digitCells(bottom, width - 1)}</div>
        <div class="bar"></div>
        ${answerSlot(width)}
      </div>`;
  } else if (p.kind === 'count') {
    const icons = `<svg class="pic icon" viewBox="0 0 100 100" aria-hidden="true"><use href="#icon-${p.icon}"/></svg>`.repeat(p.n);
    body = `
      <div class="count">
        <p class="ask">How many?</p>
        <div class="count-row">
          <div class="icons">${icons}</div>
          ${answerSlot(2)}
        </div>
      </div>`;
  } else if (p.kind === 'missing') {
    body = `
      <div class="missing">
        ${p.seq.map(v => v === null ? answerSlot(2) : `<span class="num">${v}</span>`).join('<span class="comma">,</span>')}
      </div>`;
  }
  return `<li class="prob prob-${p.kind}"><span class="prob-num">${i + 1}</span>${body}</li>`;
}

// On paper: a blank space under the line, or an empty box to write in.
function paperSlot(kind) {
  return () => kind === 'vertical' ? '<div class="row write-space"></div>' : '<span class="write-box"></span>';
}

// ---------- Paper (preview and print) ----------

function sheetHTML(page, pageIndex, ws) {
  const grade = GRADES[ws.grade];
  return `
    <section class="sheet ${grade.big ? 'big' : ''}">
      <header class="sheet-head">
        ${pictureHTML(page.headPics[0], 'head-pic')}
        <div class="sheet-title">
          <h2>Math Fun!</h2>
          <p class="sub">${grade.name} &middot; Page ${pageIndex + 1} of ${ws.pages.length}</p>
          <p class="write-lines"><span>Name <i class="line"></i></span><span>Date <i class="line short"></i></span></p>
        </div>
        ${pictureHTML(page.headPics[1], 'head-pic')}
      </header>
      <ol class="problems" style="--cols:${grade.columns}">
        ${page.problems.map((p, i) => problemHTML(p, i, paperSlot(p.kind))).join('')}
      </ol>
      <footer class="sheet-foot">
        <p>All done? Now color the pictures!</p>
        <div class="foot-pics">${page.footPics.map(name => pictureHTML(name, 'foot-pic')).join('')}</div>
      </footer>
    </section>`;
}

// The answer key shows each problem with its answer in bold.
function keyLine(p) {
  if (p.kind === 'vertical') return `${p.top} ${OPS[p.op]} ${p.bottom} = <b>${p.answer}</b>`;
  if (p.kind === 'count') return `Count the ${p.icon}s: <b>${p.answer}</b>`;
  return p.seq.map(v => v === null ? `<b>${p.answer}</b>` : v).join(', ');
}

function answerKeyHTML(ws) {
  return `
    <section class="sheet key-sheet">
      <h2>Answer Key</h2>
      <div class="key-cols">
        ${ws.pages.map((page, pi) => `
          <div>
            <h3>Page ${pi + 1}</h3>
            <ol>${page.problems.map(p => `<li>${keyLine(p)}</li>`).join('')}</ol>
          </div>`).join('')}
      </div>
    </section>`;
}

function renderPaper() {
  const ws = state.worksheet;
  const hasWorksheet = Boolean(ws);
  $('#print-btn').disabled = !hasWorksheet;
  $('#solve-btn').disabled = !hasWorksheet;
  $('#new-btn').disabled = !hasWorksheet;
  if (!hasWorksheet) {
    $('#paper').innerHTML = '<p class="empty">Pick at least one skill on the left to make a worksheet.</p>';
    return;
  }
  let html = ws.pages.map((page, i) => sheetHTML(page, i, ws)).join('');
  if (state.includeKey) html += answerKeyHTML(ws);
  $('#paper').innerHTML = html;
}

// ---------- Controls (grade, skills, buttons) ----------

function buildControls() {
  $('#grade').innerHTML = Object.entries(GRADES)
    .map(([id, g]) => `<option value="${id}">${g.name}</option>`).join('');

  // Skills are shown in groups: Counting, Addition, Subtraction, Multiplication.
  const groups = [...new Set(SKILLS.map(s => s.group))];
  $('#skill-list').innerHTML = groups.map(group => `
    <div class="skill-group">
      <h3>${group}</h3>
      ${SKILLS.filter(s => s.group === group).map(s => `
        <label class="check-row"><input type="checkbox" value="${s.id}"> ${s.label}</label>`).join('')}
    </div>`).join('');

  showChoices();

  // Picking a grade ticks the usual skills for that grade.
  $('#grade').addEventListener('change', e => {
    state.grade = e.target.value;
    state.skills = [...GRADES[state.grade].skills];
    showChoices();
    newWorksheet();
  });

  $('#skill-list').addEventListener('change', () => {
    // Keep the skills in the same order as the list.
    state.skills = [...document.querySelectorAll('#skill-list input:checked')].map(box => box.value);
    newWorksheet();
  });

  $('#include-key').addEventListener('change', e => {
    state.includeKey = e.target.checked;
    saveState();
    renderPaper();
  });

  $('#new-btn').addEventListener('click', newWorksheet);
  $('#print-btn').addEventListener('click', () => window.print());
  $('#solve-btn').addEventListener('click', openBoard);
}

// Makes the grade menu and checkboxes match what is saved.
function showChoices() {
  $('#grade').value = state.grade;
  document.querySelectorAll('#skill-list input').forEach(box => {
    box.checked = state.skills.includes(box.value);
  });
  $('#include-key').checked = state.includeKey;
}

// ---------- Chalkboard (solve on screen) ----------

function openBoard() {
  board.page = 0;
  board.selected = 0;
  $('#setup-view').hidden = true;
  $('#board-view').hidden = false;
  window.scrollTo(0, 0);
  renderBoard();
}

function closeBoard() {
  $('#board-view').hidden = true;
  $('#setup-view').hidden = false;
}

// The tappable answer box. It shows what the child typed and any check mark.
function boardSlot(i, kind) {
  return width => {
    const typed = state.worksheet.answers[board.page][i];
    const mark = board.marks[board.page][i] || '';
    const picked = i === board.selected ? 'selected' : '';
    const label = `Answer for problem ${i + 1}`;
    if (kind === 'vertical') {
      return `<button class="answer-box row ${picked} ${mark}" data-i="${i}" aria-label="${label}">${digitCells(typed, width, Boolean(picked))}</button>`;
    }
    return `<button class="answer-box small ${picked} ${mark}" data-i="${i}" aria-label="${label}">${typed}</button>`;
  };
}

function renderBoard() {
  const ws = state.worksheet;
  const page = ws.pages[board.page];
  const grade = GRADES[ws.grade];

  $('#page-tabs').innerHTML = ws.pages.map((_, i) =>
    `<button class="chalk-btn tab ${i === board.page ? 'active' : ''}" data-page="${i}">Page ${i + 1}</button>`).join('');
  $('#board-heading').textContent = `Page ${board.page + 1}`;
  $('#board-pic-left').setAttribute('href', `#pic-${page.headPics[0]}`);
  $('#board-pic-right').setAttribute('href', `#pic-${page.headPics[1]}`);

  const list = $('#board-problems');
  list.style.setProperty('--cols', grade.columns);
  list.classList.toggle('big', grade.big);
  list.innerHTML = page.problems.map((p, i) => {
    const html = problemHTML(p, i, boardSlot(i, p.kind));
    const mark = board.marks[board.page][i];
    return mark ? html.replace('class="prob ', `class="prob is-${mark} `) : html;
  }).join('');
}

// Handles one key: a digit, "back" (delete) or "next".
function pressKey(key) {
  const answers = state.worksheet.answers[board.page];
  const problems = state.worksheet.pages[board.page].problems;
  const i = board.selected;

  if (key === 'next') {
    board.selected = (i + 1) % problems.length;
  } else {
    // Stacked sums are solved like on paper: ones first, then tens, then hundreds.
    // So each new digit goes on the LEFT of the ones already typed.
    // Other boxes (count, missing number) fill left to right like normal writing.
    const rightToLeft = problems[i].kind === 'vertical';
    if (key === 'back') {
      // Delete removes the digit typed last.
      answers[i] = rightToLeft ? answers[i].slice(1) : answers[i].slice(0, -1);
    } else {
      // Allow one digit more than the answer needs, so a wrong extra digit is possible but not endless.
      const maxLength = String(problems[i].answer).length + 1;
      if (answers[i].length < maxLength) {
        answers[i] = rightToLeft ? key + answers[i] : answers[i] + key;
      }
    }
    board.marks[board.page][i] = '';
  }
  saveState();
  renderBoard();
  if (key === 'next') {
    const picked = document.querySelector('#board-problems .answer-box.selected');
    if (picked) picked.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

function checkPage() {
  const problems = state.worksheet.pages[board.page].problems;
  const answers = state.worksheet.answers[board.page];
  let right = 0;
  let blank = 0;
  board.marks[board.page] = problems.map((p, i) => {
    if (answers[i] === '') { blank++; return 'blank'; }
    if (Number(answers[i]) === p.answer) { right++; return 'right'; }
    return 'wrong';
  });

  const total = problems.length;
  const wrong = total - right - blank;
  let message;
  if (right === total) {
    message = `Amazing! All ${total} right! You're a superstar!`;
    celebrate();
  } else {
    message = `You got ${right} out of ${total} right.`;
    if (wrong) message += ' Fix the pink ones and check again.';
    if (blank) message += ` ${blank} still empty.`;
  }
  $('#board-message').textContent = message;
  renderBoard();
}

// A shower of chalk stars when every answer is right.
function celebrate() {
  for (let n = 0; n < 24; n++) {
    const star = document.createElement('div');
    star.className = 'falling-star';
    star.innerHTML = pictureHTML('star');
    star.style.left = `${Math.random() * 95}vw`;
    star.style.animationDelay = `${Math.random() * 0.8}s`;
    document.body.appendChild(star);
    setTimeout(() => star.remove(), 3500);
  }
}

function setUpBoard() {
  $('#back-btn').addEventListener('click', closeBoard);
  $('#check-btn').addEventListener('click', checkPage);

  $('#page-tabs').addEventListener('click', e => {
    const tab = e.target.closest('[data-page]');
    if (!tab) return;
    board.page = Number(tab.dataset.page);
    board.selected = 0;
    $('#board-message').textContent = '';
    renderBoard();
  });

  // Tapping an answer box picks it.
  $('#board-problems').addEventListener('click', e => {
    const box = e.target.closest('.answer-box');
    if (!box) return;
    board.selected = Number(box.dataset.i);
    renderBoard();
  });

  $('#keypad').addEventListener('click', e => {
    const button = e.target.closest('[data-key]');
    if (button) pressKey(button.dataset.key);
  });

  // A real keyboard works too: digits, Backspace, and Enter or Tab for "next".
  document.addEventListener('keydown', e => {
    if ($('#board-view').hidden) return;
    if (/^[0-9]$/.test(e.key)) pressKey(e.key);
    else if (e.key === 'Backspace') pressKey('back');
    else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); pressKey('next'); }
  });
}

// ---------- Start ----------

buildControls();
setUpBoard();
saveState();
renderPaper();
