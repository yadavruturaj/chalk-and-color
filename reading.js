// reading.js: the reading pages (a story with questions on each), on paper and on the chalkboard.
// The stories themselves live in stories.js. This file uses state, board, $ and
// pictureHTML from app.js, which are ready by the time these functions run.

// ---------- Which story, and when ----------

// Reading is shown when the parent has it switched on and the grade has stories.
function readingOn() {
  return state.includeReading && Boolean(GRADES[state.grade].stories);
}

// Picks a story for the grade that hasn't been used yet. When every story for
// the grade has been used, they all become available again (except today's others,
// so the same story never appears twice in one day).
function pickStory(gradeId, todaysIds = []) {
  const pool = STORIES.filter(s => s.grade === gradeId);
  let fresh = pool.filter(s => !state.storiesUsed.includes(s.id) && !todaysIds.includes(s.id));
  if (fresh.length === 0) {
    state.storiesUsed = state.storiesUsed.filter(id => todaysIds.includes(id) || !pool.some(s => s.id === id));
    fresh = pool.filter(s => !todaysIds.includes(s.id));
  }
  const story = shuffle(fresh)[0];
  state.storiesUsed.push(story.id);
  return story.id;
}

// One reading page. "answers" holds what the child picks or types, one entry per question.
function newReading(ws, storyId) {
  return { storyId, pics: pickPictures(ws.grade, 2, picturesIn(ws)), answers: [] };
}

// The reading pages saved on a worksheet. Worksheets saved before v0.8 had one, called "reading".
function readingsOf(ws) {
  if (!ws) return [];
  const list = ws.readings || (ws.reading ? [ws.reading] : []);
  return list.filter(reading => storyById(reading.storyId));
}

// Makes sure today's worksheet has as many reading pages as its grade should get.
function ensureReadings() {
  const ws = state.worksheet;
  if (!ws || !readingOn()) return;
  ws.readings = readingsOf(ws);
  delete ws.reading;
  while (ws.readings.length < GRADES[ws.grade].stories) {
    const todaysIds = ws.readings.map(reading => reading.storyId);
    ws.readings.push(newReading(ws, pickStory(ws.grade, todaysIds)));
  }
}

// The reading pages to show: none when the parent has reading switched off.
function shownReadings(ws) {
  return ws && readingOn() ? readingsOf(ws) : [];
}

// The story open on the chalkboard (board.page is 'reading-0' or 'reading-1'), or null on a math page.
function readingOnBoard() {
  if (!String(board.page).startsWith('reading-')) return null;
  return shownReadings(state.worksheet)[Number(board.page.split('-')[1])] || null;
}

// ---------- On paper ----------

const LETTERS = ['a', 'b', 'c', 'd'];

function paperQuestionHTML(q, i) {
  const num = `<span class="q-num">${i + 1}.</span>`;
  if (q.type === 'choice') {
    return `<li class="q q-choice"><p class="q-text">${num}${q.q}</p>
      <p class="opts">${q.options.map((o, k) => `<span class="opt"><span class="bubble">${LETTERS[k]}</span>${o}</span>`).join('')}</p></li>`;
  }
  if (q.type === 'truefalse') {
    return `<li class="q q-choice"><p class="q-text">${num}True or false? ${q.q}</p>
      <p class="opts"><span class="opt"><span class="bubble">T</span>True</span><span class="opt"><span class="bubble">F</span>False</span></p></li>`;
  }
  if (q.type === 'order') {
    const numbers = q.items.map((_, k) => k + 1).join(', ');
    return `<li class="q q-wide"><p class="q-text">${num}${q.q} Write ${numbers}.</p>
      <ul class="order-items">${q.items.map(it => `<li><span class="order-blank"></span>${it.text}</li>`).join('')}</ul></li>`;
  }
  return `<li class="q q-wide"><p class="q-text">${num}${q.q}</p><div class="answer-lines"><span></span><span></span></div></li>`;
}

function readingSheetHTML(ws, reading, pageNumber, totalPages) {
  const story = storyById(reading.storyId);
  const grade = GRADES[ws.grade];
  return `
    <section class="sheet reading-sheet reading-${ws.grade}">
      <header class="sheet-head">
        ${hasPictures(ws.grade) ? pictureHTML(reading.pics[0], 'head-pic') : ''}
        <div class="sheet-title">
          <h2>Reading Time!</h2>
          <p class="sub">${grade.name} &middot; Page ${pageNumber} of ${totalPages}</p>
          <p class="write-lines"><span>Name <i class="line"></i></span><span>Date <i class="line short"></i></span></p>
        </div>
        ${hasPictures(ws.grade) ? pictureHTML(reading.pics[1], 'head-pic') : ''}
      </header>
      <article class="story">
        <h3>${story.title}</h3>
        <p class="story-kind">${story.kind}</p>
        ${story.text.map(p => `<p>${p}</p>`).join('')}
      </article>
      <ol class="questions">${story.questions.map(paperQuestionHTML).join('')}</ol>
    </section>`;
}

// The right answer to one question, as text for the answer key and the grown-up view.
function readingAnswerText(q) {
  if (q.type === 'choice') return `${LETTERS[q.answer]}) ${q.options[q.answer]}`;
  if (q.type === 'truefalse') return q.answer ? 'True' : 'False';
  if (q.type === 'order') return `${q.items.map(it => it.n).join(', ')} (top to bottom)`;
  return `<i>Sample answer:</i> ${q.sample}`;
}

function readingKeyHTML(reading) {
  const story = storyById(reading.storyId);
  return `
    <div class="key-reading">
      <h3>Reading: ${story.title}</h3>
      <p><b>Lesson:</b> ${story.lesson}</p>
      <ol>${story.questions.map(q => `<li>${readingAnswerText(q)}</li>`).join('')}</ol>
    </div>`;
}

// ---------- On the chalkboard ----------

// Makes typed text safe to put inside the page (so "<" can't break anything).
function escapeText(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function boardQuestionHTML(q, i, answer, mark) {
  const markClass = mark ? `is-${mark}` : '';
  let body = '';
  let text = q.q;
  if (q.type === 'choice') {
    body = `<div class="choices">${q.options.map((o, k) =>
      `<button class="choice-btn ${answer === k ? 'chosen' : ''}" data-q="${i}" data-opt="${k}">${o}</button>`).join('')}</div>`;
  } else if (q.type === 'truefalse') {
    text = `True or false? ${q.q}`;
    body = `<div class="choices">
      <button class="choice-btn ${answer === true ? 'chosen' : ''}" data-q="${i}" data-opt="true">True</button>
      <button class="choice-btn ${answer === false ? 'chosen' : ''}" data-q="${i}" data-opt="false">False</button></div>`;
  } else if (q.type === 'order') {
    const picked = answer || [];
    body = `<p class="hint">Tap them in the order they happened. Tap a number again to undo it.</p>
      <div class="order-list">${q.items.map((it, k) =>
        `<button class="order-btn" data-q="${i}" data-item="${k}"><span class="order-num">${picked[k] || ''}</span>${it.text}</button>`).join('')}</div>`;
  } else {
    body = `<textarea class="written" data-q="${i}" rows="3" placeholder="Type your answer here">${escapeText(answer || '')}</textarea>`;
    if (mark === 'written') body += '<p class="note">Great! A grown-up will read this one.</p>';
  }
  if (board.showSamples) body += `<p class="sample">Answer: ${readingAnswerText(q)}</p>`;
  return `<li class="board-q ${markClass}"><p class="q-text"><span class="q-num">${i + 1}</span>${text}</p>${body}</li>`;
}

function renderReadingBoard() {
  const reading = readingOnBoard();
  const story = storyById(reading.storyId);
  const marks = marksFor(board.page);
  $('#board-reading').innerHTML = `
    <article class="board-story">
      <h3>${story.title}</h3>
      <p class="story-kind">${story.kind}</p>
      ${story.text.map(p => `<p>${p}</p>`).join('')}
    </article>
    <ol class="board-questions">
      ${story.questions.map((q, i) => boardQuestionHTML(q, i, reading.answers[i], marks[i])).join('')}
    </ol>
    <p class="samples-row">
      <button class="chalk-btn" id="toggle-samples">${board.showSamples ? 'Hide' : 'Show'} answers (for grown-ups)</button>
    </p>`;
}

// "Check my work" on the reading page. Written answers can't be marked by the app.
function checkReading() {
  const reading = readingOnBoard();
  const story = storyById(reading.storyId);
  const answers = reading.answers;
  let right = 0;
  let wrong = 0;
  let blank = 0;
  let autoTotal = 0;
  board.marks[board.page] = story.questions.map((q, i) => {
    const a = answers[i];
    if (q.type === 'written') return a && a.trim() ? 'written' : 'blank';
    autoTotal++;
    let result;
    if (q.type === 'order') {
      if (!a || a.some(n => !n)) result = 'blank';
      else result = q.items.every((it, k) => a[k] === it.n) ? 'right' : 'wrong';
    } else if (a === undefined || a === null) {
      result = 'blank';
    } else {
      result = a === q.answer ? 'right' : 'wrong';
    }
    if (result === 'right') right++;
    else if (result === 'wrong') wrong++;
    else blank++;
    return result;
  });

  let message;
  if (right === autoTotal) {
    message = `Amazing! All ${autoTotal} tap questions right!`;
    celebrate();
  } else {
    message = `You got ${right} out of ${autoTotal} tap questions right.`;
    if (wrong) message += ' Fix the pink ones and check again.';
    if (blank) message += ` ${blank} still to answer.`;
  }
  const writtenLeft = board.marks[board.page].filter((m, i) => m === 'blank' && story.questions[i].type === 'written').length;
  if (writtenLeft) message += ` Don't forget the written ${writtenLeft === 1 ? 'question' : 'questions'}!`;
  $('#board-message').textContent = message;
  renderBoard();
}

function setUpReadingBoard() {
  const area = $('#board-reading');

  area.addEventListener('click', e => {
    const reading = readingOnBoard();
    const marks = marksFor(board.page);

    if (e.target.closest('#toggle-samples')) {
      board.showSamples = !board.showSamples;
      renderBoard();
      return;
    }

    const choice = e.target.closest('.choice-btn');
    if (choice) {
      const i = Number(choice.dataset.q);
      const opt = choice.dataset.opt;
      reading.answers[i] = opt === 'true' ? true : opt === 'false' ? false : Number(opt);
      marks[i] = '';
    }

    // Ordering: each tap gives the next number. Tapping a numbered item takes its
    // number away, along with any higher numbers, so the child can redo from there.
    const orderBtn = e.target.closest('.order-btn');
    if (orderBtn) {
      const i = Number(orderBtn.dataset.q);
      const k = Number(orderBtn.dataset.item);
      const story = storyById(reading.storyId);
      const picked = reading.answers[i] || story.questions[i].items.map(() => null);
      if (picked[k]) {
        const removed = picked[k];
        for (let j = 0; j < picked.length; j++) if (picked[j] >= removed) picked[j] = null;
      } else {
        picked[k] = Math.max(0, ...picked.filter(Boolean)) + 1;
      }
      reading.answers[i] = picked;
      marks[i] = '';
    }

    if (choice || orderBtn) {
      saveState();
      renderBoard();
    }
  });

  // Typing in a written answer saves as you go (no redraw, so the keyboard stays open).
  area.addEventListener('input', e => {
    const box = e.target.closest('textarea.written');
    if (!box) return;
    const i = Number(box.dataset.q);
    readingOnBoard().answers[i] = box.value;
    marksFor(board.page)[i] = '';
    saveState();
  });
}
