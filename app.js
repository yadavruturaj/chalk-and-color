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
  selected: 0,      // which problem is picked
  cell: 0,          // which digit box is picked (for problems with one box per digit)
  line: 'answer',   // which line is picked: 'answer', or 0 / 1 for the working lines of 2-digit x 2-digit
  marks: {},        // after "Check my work": 'right', 'wrong' or 'blank' for each problem, per page
  showSamples: false, // reading page: show the answers for grown-ups
};

// The check marks for one page (0, 1, 'reading-0' or 'reading-1'), made empty the first time.
function marksFor(page) {
  if (!board.marks[page]) board.marks[page] = [];
  return board.marks[page];
}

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
    includeReading: saved.includeReading !== false,
    storiesUsed: Array.isArray(saved.storiesUsed) ? saved.storiesUsed : [],
    worksheet: saved.worksheet || null,
  };
  // New numbers every day: an old worksheet from another day is replaced.
  // So is one made with an older page layout (a different number of problems per page).
  const ws = result.worksheet;
  const oldLayout = ws && ws.pages[0].problems.length !== problemsPerPage(ws.grade, ws.skills);
  if (!ws || ws.date !== todayString() || oldLayout) {
    result.worksheet = skills.length ? makeWorksheet(grade, skills, picturesIn(ws)) : null;
    // Only the math layout changed? Then keep today's stories and what was already answered.
    if (result.worksheet && ws && ws.date === todayString() && ws.grade === grade) {
      result.worksheet.readings = readingsOf(ws);
    }
  }
  return result;
}

// All the coloring pictures on a worksheet, so the next one can pick different ones.
function picturesIn(worksheet) {
  if (!worksheet) return [];
  const pics = worksheet.pages.flatMap(page => [...page.headPics, ...page.footPics]);
  return [...pics, ...readingsOf(worksheet).flatMap(reading => reading.pics)];
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Makes new problems with the current choices.
// The stories stay the same if it's still the same day and grade, so pressing
// "New numbers" doesn't use up stories.
function newWorksheet() {
  const old = state.worksheet;
  const keepStories = old && old.date === todayString() && old.grade === state.grade
    ? readingsOf(old).map(reading => reading.storyId) : [];
  state.worksheet = state.skills.length
    ? makeWorksheet(state.grade, state.skills, picturesIn(old))
    : null;
  if (state.worksheet) {
    state.worksheet.readings = keepStories.map(storyId => newReading(state.worksheet, storyId));
  }
  ensureReadings();
  board.marks = {};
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
function digitCells(text, width) {
  return text.padStart(width, ' ').split('')
    .map(ch => `<span class="cell">${ch === ' ' ? '' : ch}</span>`)
    .join('');
}

// A "two-line" problem is 2-digit x 2-digit multiplication. It gets two working
// lines (one for each digit of the bottom number) that are added for the answer.
function isTwoLine(p) {
  return p.kind === 'vertical' && p.op === 'x' && p.bottom >= 10;
}

// How many columns a stacked problem needs (the sign takes one column).
// Two-line problems always get 4, since a working line can be 4 digits (like 58 x 50 = 2900).
function stackWidth(p) {
  if (isTwoLine(p)) return 4;
  return Math.max(String(p.top).length, String(p.bottom).length + 1, String(p.answer).length);
}

// The lines a child writes on, top to bottom: two working lines then the
// answer for two-line problems, otherwise just the answer.
function linesOf(p) {
  return isTwoLine(p) ? [0, 1, 'answer'] : ['answer'];
}

// What the child typed on one line. Working lines are kept apart from answers,
// keyed by page and problem number, e.g. work["0-11"] = ["58", "2900"].
function getLine(i, line) {
  const ws = state.worksheet;
  if (line === 'answer') return ws.answers[board.page][i];
  const work = ws.work && ws.work[`${board.page}-${i}`];
  return work ? work[line] : '';
}

function setLine(i, line, text) {
  const ws = state.worksheet;
  if (line === 'answer') { ws.answers[board.page][i] = text; return; }
  ws.work = ws.work || {};
  const key = `${board.page}-${i}`;
  ws.work[key] = ws.work[key] || ['', ''];
  ws.work[key][line] = text;
}

// A "quick fact" uses only single-digit numbers, like 7 x 5 or 6 + 8.
// Kids know these answers as a whole and write them left to right.
function isQuickFact(p) {
  return p.kind === 'vertical' && p.top < 10 && p.bottom < 10;
}

// Bigger stacked problems are worked column by column, so on screen
// they get one box per digit.
function usesDigitBoxes(p) {
  return p.kind === 'vertical' && !isQuickFact(p);
}

// The typed answer for a digit-box problem, as one character per column
// (' ' means that box is empty).
function digitsOf(p, typed) {
  const width = stackWidth(p);
  return typed.padStart(width, ' ').slice(-width).split('');
}

// ---------- One problem ----------

// answerSlot(width) returns what goes where the answer is written:
// empty space on paper, or a tappable box on the chalkboard.
function problemHTML(p, i, answerSlot) {
  let body = '';
  if (p.kind === 'vertical') {
    const top = String(p.top);
    const bottom = String(p.bottom);
    const width = stackWidth(p);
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
// Two-line problems get room for two working lines, a second line to add under, and the answer.
function paperSlot(p) {
  return () => {
    if (isTwoLine(p)) {
      return '<div class="row write-space work"></div><div class="row write-space work"></div>'
        + '<div class="bar"></div><div class="row write-space"></div>';
    }
    return p.kind === 'vertical' ? '<div class="row write-space"></div>' : '<span class="write-box"></span>';
  };
}

// ---------- Paper (preview and print) ----------

// All the pages for the day: the math pages, plus any reading pages.
function totalPages(ws) {
  return ws.pages.length + shownReadings(ws).length;
}

function sheetHTML(page, pageIndex, ws) {
  const grade = GRADES[ws.grade];
  return `
    <section class="sheet ${grade.big ? 'big' : ''} ${hasPictures(ws.grade) ? '' : 'no-pics'}">
      <header class="sheet-head">
        ${hasPictures(ws.grade) ? pictureHTML(page.headPics[0], 'head-pic') : ''}
        <div class="sheet-title">
          <h2>Math Fun!</h2>
          <p class="sub">${grade.name} &middot; Page ${pageIndex + 1} of ${totalPages(ws)}</p>
          <p class="write-lines"><span>Name <i class="line"></i></span><span>Date <i class="line short"></i></span></p>
        </div>
        ${hasPictures(ws.grade) ? pictureHTML(page.headPics[1], 'head-pic') : ''}
      </header>
      <ol class="problems" style="--cols:${grade.columns}">
        ${page.problems.map((p, i) => problemHTML(p, i, paperSlot(p))).join('')}
      </ol>
      ${hasPictures(ws.grade) ? `<footer class="sheet-foot">
        <p>All done? Now color the pictures!</p>
        <div class="foot-pics">${page.footPics.map(name => pictureHTML(name, 'foot-pic')).join('')}</div>
      </footer>` : ''}
    </section>`;
}

// The answer key shows each problem with its answer in bold.
function keyLine(p) {
  if (isTwoLine(p)) {
    // Also show the two working lines, so a parent can check them.
    const ones = p.top * (p.bottom % 10);
    const tens = p.top * Math.floor(p.bottom / 10) * 10;
    return `${p.top} ${OPS[p.op]} ${p.bottom} = <b>${p.answer}</b> <small>(${ones} + ${tens})</small>`;
  }
  if (p.kind === 'vertical') return `${p.top} ${OPS[p.op]} ${p.bottom} = <b>${p.answer}</b>`;
  if (p.kind === 'count') return `Count the ${p.icon}s: <b>${p.answer}</b>`;
  return p.seq.map(v => v === null ? `<b>${p.answer}</b>` : v).join(', ');
}

function answerKeyHTML(ws) {
  return `
    <section class="sheet key-sheet ${shownReadings(ws).length > 1 ? 'key-full' : ''}">
      <h2>Answer Key</h2>
      <div class="key-cols">
        ${ws.pages.map((page, pi) => `
          <div>
            <h3>Page ${pi + 1}</h3>
            <ol>${page.problems.map(p => `<li>${keyLine(p)}</li>`).join('')}</ol>
          </div>`).join('')}
      </div>
      <div class="key-readings">${shownReadings(ws).map(readingKeyHTML).join('')}</div>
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
  html += shownReadings(ws).map((reading, i) =>
    readingSheetHTML(ws, reading, ws.pages.length + 1 + i, totalPages(ws))).join('');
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

  // Switching reading on adds the stories to today's worksheet (the math stays as it is).
  $('#include-reading').addEventListener('change', e => {
    state.includeReading = e.target.checked;
    ensureReadings();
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
  // Reading is only for grades that have stories (Grades 2 and 3).
  const gradeHasReading = Boolean(GRADES[state.grade].stories);
  $('#include-reading').checked = state.includeReading;
  $('#include-reading').disabled = !gradeHasReading;
  $('#reading-row').classList.toggle('muted', !gradeHasReading);
}

// ---------- Chalkboard (solve on screen) ----------

// Picks a problem (and which line of it). For digit boxes, the ones box
// (far right) is picked first, unless the child tapped a particular box.
// Two-line problems start on the first working line.
function selectProblem(i, cell = null, line = null) {
  const p = state.worksheet.pages[board.page].problems[i];
  board.selected = i;
  board.line = line !== null ? line : linesOf(p)[0];
  board.cell = cell !== null ? cell : (usesDigitBoxes(p) ? stackWidth(p) - 1 : 0);
}

function openBoard() {
  board.page = 0;
  selectProblem(0);
  $('#setup-view').hidden = true;
  $('#board-view').hidden = false;
  window.scrollTo(0, 0);
  renderBoard();
}

function closeBoard() {
  $('#board-view').hidden = true;
  $('#setup-view').hidden = false;
}

const PLACE_NAMES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'];

// One row of digit boxes for one line of a problem.
function digitBoxRow(i, p, line, width) {
  const isPickedLine = i === board.selected && line === board.line;
  const lineName = line === 'answer' ? '' : ` working line ${line + 1},`;
  const boxes = digitsOf(p, getLine(i, line)).map((digit, c) => {
    const picked = isPickedLine && c === board.cell ? 'selected' : '';
    const label = `Problem ${i + 1},${lineName} ${PLACE_NAMES[width - 1 - c]} box`;
    return `<button class="digit-box ${picked}" data-i="${i}" data-line="${line}" data-c="${c}" aria-label="${label}">${digit.trim()}</button>`;
  }).join('');
  const kind = line === 'answer' ? 'final' : 'work';
  const plus = line === 1 ? '<span class="work-plus" aria-hidden="true">+</span>' : '';
  return `<div class="digit-boxes row ${kind}">${plus}${boxes}</div>`;
}

// Where the child writes the answer on the chalkboard:
// - 2-digit x 2-digit: two working lines, a line to add under, then the answer
// - bigger stacked problems: one tappable box per digit
// - quick facts: one box, typed left to right, lined up on the right
// - count and missing number: one small box
function boardSlot(i, p) {
  return width => {
    const typed = state.worksheet.answers[board.page][i];
    const isPicked = i === board.selected;
    if (isTwoLine(p)) {
      return digitBoxRow(i, p, 0, width) + digitBoxRow(i, p, 1, width)
        + '<div class="bar"></div>' + digitBoxRow(i, p, 'answer', width);
    }
    if (usesDigitBoxes(p)) return digitBoxRow(i, p, 'answer', width);
    const picked = isPicked ? 'selected' : '';
    const label = `Answer for problem ${i + 1}`;
    if (p.kind === 'vertical') {
      return `<button class="answer-box row ${picked}" data-i="${i}" aria-label="${label}">${digitCells(typed, width)}</button>`;
    }
    return `<button class="answer-box small ${picked}" data-i="${i}" aria-label="${label}">${typed}</button>`;
  };
}

function renderBoard() {
  const ws = state.worksheet;
  const grade = GRADES[ws.grade];
  const reading = readingOnBoard();   // the open story, or null on a math page
  const onReading = Boolean(reading);

  // Tabs: Page 1, Page 2, then Reading (or Story 1 and Story 2 when there are two).
  let tabs = ws.pages.map((_, i) =>
    `<button class="chalk-btn tab ${i === board.page ? 'active' : ''}" data-page="${i}">Page ${i + 1}</button>`).join('');
  const stories = shownReadings(ws);
  const storyName = i => stories.length > 1 ? `Story ${i + 1}` : 'Reading';
  tabs += stories.map((r, i) =>
    `<button class="chalk-btn tab ${r === reading ? 'active' : ''}" data-page="reading-${i}">${storyName(i)}</button>`).join('');
  $('#page-tabs').innerHTML = tabs;

  // The reading page has no number buttons: children tap answers or type with the keyboard.
  $('#board-problems').hidden = onReading;
  $('#board-reading').hidden = !onReading;
  $('#keypad').hidden = onReading;

  $('#board-heading').textContent = onReading ? storyName(stories.indexOf(reading)) : `Page ${board.page + 1}`;
  const showPics = hasPictures(ws.grade);
  document.querySelectorAll('.board-pic').forEach(pic => pic.classList.toggle('gone', !showPics));
  if (showPics) {
    const pics = onReading ? reading.pics : ws.pages[board.page].headPics;
    $('#board-pic-left').setAttribute('href', `#pic-${pics[0]}`);
    $('#board-pic-right').setAttribute('href', `#pic-${pics[1]}`);
  }

  if (onReading) {
    renderReadingBoard();
    return;
  }

  const page = ws.pages[board.page];
  const list = $('#board-problems');
  list.style.setProperty('--cols', grade.columns);
  list.classList.toggle('big', grade.big);
  list.innerHTML = page.problems.map((p, i) => {
    const html = problemHTML(p, i, boardSlot(i, p));
    const mark = marksFor(board.page)[i];
    return mark ? html.replace('class="prob ', `class="prob is-${mark} `) : html;
  }).join('');
}

// Handles one key: a digit, "back" (delete) or "next".
function pressKey(key) {
  const answers = state.worksheet.answers[board.page];
  const problems = state.worksheet.pages[board.page].problems;
  const i = board.selected;

  const p = problems[i];

  if (key === 'next') {
    // On a two-line problem, "Next" first steps down through its lines.
    const lines = linesOf(p);
    const lineIndex = lines.indexOf(board.line);
    if (lineIndex < lines.length - 1) selectProblem(i, null, lines[lineIndex + 1]);
    else selectProblem((i + 1) % problems.length);
  } else if (usesDigitBoxes(p)) {
    // Digit boxes work like paper: write in the picked box, then move one box
    // to the left (ones, then tens, then hundreds).
    const digits = digitsOf(p, getLine(i, board.line));
    if (key === 'back') {
      // Delete clears the picked box. If it's already empty, it steps back
      // to the box on the right (the one written just before) and clears that.
      if (digits[board.cell] === ' ' && board.cell < digits.length - 1) board.cell++;
      digits[board.cell] = ' ';
    } else {
      digits[board.cell] = key;
      if (board.cell > 0) board.cell--;
    }
    setLine(i, board.line, digits.join(''));
    // Only the answer line is checked, so changing a working line keeps the mark.
    if (board.line === 'answer') marksFor(board.page)[i] = '';
  } else {
    // Quick facts, counting and missing numbers: typed left to right like normal writing.
    if (key === 'back') {
      answers[i] = answers[i].slice(0, -1);
    } else {
      // Allow one digit more than the answer needs, so a wrong extra digit is possible but not endless.
      const maxLength = String(p.answer).length + 1;
      if (answers[i].length < maxLength) answers[i] += key;
    }
    marksFor(board.page)[i] = '';
  }
  saveState();
  renderBoard();
  if (key === 'next') {
    const picked = document.querySelector('#board-problems .selected');
    if (picked) picked.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

function checkPage() {
  if (readingOnBoard()) { checkReading(); return; }
  const problems = state.worksheet.pages[board.page].problems;
  const answers = state.worksheet.answers[board.page];
  let right = 0;
  let blank = 0;
  board.marks[board.page] = problems.map((p, i) => {
    // Empty boxes on the left don't matter, but a gap in the middle (like "3 5") is wrong.
    const typed = answers[i].trim();
    if (typed === '') { blank++; return 'blank'; }
    if (typed === String(p.answer)) { right++; return 'right'; }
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
    const page = tab.dataset.page;
    board.page = page.startsWith('reading') ? page : Number(page);
    board.showSamples = false; // don't carry shown answers over to the next page
    if (!readingOnBoard()) selectProblem(0);
    $('#board-message').textContent = '';
    renderBoard();
  });

  // Tapping an answer box (or one digit box) picks it.
  $('#board-problems').addEventListener('click', e => {
    const box = e.target.closest('.answer-box, .digit-box');
    if (!box) return;
    const line = box.dataset.line === undefined ? null
      : box.dataset.line === 'answer' ? 'answer' : Number(box.dataset.line);
    selectProblem(Number(box.dataset.i), box.dataset.c !== undefined ? Number(box.dataset.c) : null, line);
    renderBoard();
  });

  $('#keypad').addEventListener('click', e => {
    const button = e.target.closest('[data-key]');
    if (button) pressKey(button.dataset.key);
  });

  // A real keyboard works too: digits, Backspace, and Enter or Tab for "next".
  document.addEventListener('keydown', e => {
    if ($('#board-view').hidden) return;
    // On the reading page, keys are for typing written answers, not the number keypad.
    if (readingOnBoard()) return;
    if (/^[0-9]$/.test(e.key)) pressKey(e.key);
    else if (e.key === 'Backspace') pressKey('back');
    else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); pressKey('next'); }
  });
}

// ---------- Start ----------

buildControls();
setUpBoard();
setUpReadingBoard();
ensureReadings(); // add today's stories if reading is on and they aren't there yet
saveState();
renderPaper();
