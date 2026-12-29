// problems.js: makes random math problems and whole worksheets.
//
// Every problem is a small object. There are three kinds:
//   { kind: 'vertical', top: 345, bottom: 278, op: '+', answer: 623 }   (stacked sums)
//   { kind: 'count', n: 7, icon: 'star', answer: 7 }                   (count the pictures)
//   { kind: 'missing', seq: [4, null, 6], answer: 5 }                  (fill in the number)

// ---------- Small helpers ----------

// A random whole number from min to max (both included).
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// A random number with exactly n digits, e.g. n = 3 gives 100 to 999.
function randomDigits(n) {
  return randomInt(10 ** (n - 1), 10 ** n - 1);
}

// Mix up a list into random order (the "Fisher-Yates shuffle").
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// True if a + b needs at least one carry (some column adds up to 10 or more).
function needsCarry(a, b) {
  while (a > 0 || b > 0) {
    if ((a % 10) + (b % 10) >= 10) return true;
    a = Math.floor(a / 10);
    b = Math.floor(b / 10);
  }
  return false;
}

// True if a - b needs at least one borrow (some top digit is smaller than the one below it).
function needsBorrow(a, b) {
  while (b > 0) {
    if (a % 10 < b % 10) return true;
    a = Math.floor(a / 10);
    b = Math.floor(b / 10);
  }
  return false;
}

// Builds a stacked problem and works out its answer.
function vertical(top, bottom, op) {
  const answer = op === '+' ? top + bottom : op === '-' ? top - bottom : top * bottom;
  return { kind: 'vertical', top, bottom, op, answer };
}

// ---------- Problem makers ----------

// Addition with two numbers of the same length.
// regroup = true means at least one carry; false means no carry at all.
function makeAddition(digits, regroup) {
  while (true) {
    const a = randomDigits(digits);
    const b = randomDigits(digits);
    if (needsCarry(a, b) === regroup) return vertical(a, b, '+');
  }
}

// Subtraction: the bigger number always goes on top, so the answer is never negative.
function makeSubtraction(digits, regroup) {
  while (true) {
    let a = randomDigits(digits);
    let b = randomDigits(digits);
    if (a === b) continue;
    if (a < b) [a, b] = [b, a];
    if (needsBorrow(a, b) === regroup) return vertical(a, b, '-');
  }
}

// Multiplication, e.g. (3, 1) gives a 3-digit number times a 1-digit number.
function makeMultiplication(topDigits, bottomDigits) {
  const top = topDigits === 1 ? randomInt(1, 9) : randomDigits(topDigits);
  const bottom = bottomDigits === 1 ? randomInt(topDigits === 1 ? 1 : 2, 9) : randomDigits(bottomDigits);
  return vertical(top, bottom, 'x');
}

// Count the pictures: 1 to 10 small pictures in a box.
function makeCount() {
  const n = randomInt(1, 10);
  const icon = shuffle(['star', 'heart', 'ball'])[0];
  return { kind: 'count', n, icon, answer: n };
}

// Missing number: three numbers in a row with one left blank, e.g. 4, __, 6.
function makeMissing() {
  const start = randomInt(1, 18);
  const blank = randomInt(0, 2);
  const seq = [start, start + 1, start + 2];
  const answer = seq[blank];
  seq[blank] = null;
  return { kind: 'missing', seq, answer };
}

// ---------- The list of skills the parent can pick ----------

const SKILLS = [
  { id: 'count', group: 'Counting', label: 'Count the pictures (1 to 10)', make: makeCount },
  { id: 'missing', group: 'Counting', label: 'Missing number (1 to 20)', make: makeMissing },

  { id: 'add1', group: 'Addition', label: '1-digit + 1-digit', make: () => vertical(randomInt(0, 9), randomInt(0, 9), '+') },
  { id: 'add2', group: 'Addition', label: '2-digit, no regrouping', make: () => makeAddition(2, false) },
  { id: 'add2r', group: 'Addition', label: '2-digit, with regrouping', make: () => makeAddition(2, true) },
  { id: 'add3', group: 'Addition', label: '3-digit, no regrouping', make: () => makeAddition(3, false) },
  { id: 'add3r', group: 'Addition', label: '3-digit, with regrouping', make: () => makeAddition(3, true) },

  { id: 'sub1', group: 'Subtraction', label: '1-digit - 1-digit', make: () => { const a = randomInt(1, 9); return vertical(a, randomInt(0, a), '-'); } },
  { id: 'sub2', group: 'Subtraction', label: '2-digit, no regrouping', make: () => makeSubtraction(2, false) },
  { id: 'sub2r', group: 'Subtraction', label: '2-digit, with regrouping', make: () => makeSubtraction(2, true) },
  { id: 'sub3', group: 'Subtraction', label: '3-digit, no regrouping', make: () => makeSubtraction(3, false) },
  { id: 'sub3r', group: 'Subtraction', label: '3-digit, with regrouping', make: () => makeSubtraction(3, true) },

  { id: 'mul1x1', group: 'Multiplication', label: '1-digit x 1-digit', make: () => makeMultiplication(1, 1) },
  { id: 'mul2x1', group: 'Multiplication', label: '2-digit x 1-digit', make: () => makeMultiplication(2, 1) },
  { id: 'mul3x1', group: 'Multiplication', label: '3-digit x 1-digit', make: () => makeMultiplication(3, 1) },
  { id: 'mul2x2', group: 'Multiplication', label: '2-digit x 2-digit', make: () => makeMultiplication(2, 2) },
];

// ---------- Grades ----------

// For each grade: its name, how many problems go on a page, how many columns,
// and which skills are ticked when the parent picks that grade.
// stories: how many reading pages a day (left out means none).
// pictures: false means no pictures, which leaves room for more problems.
const GRADES = {
  prek: { name: 'Pre-K', perPage: 10, columns: 2, big: true, skills: ['count', 'missing'] },
  k: { name: 'Kindergarten', perPage: 10, columns: 2, big: true, skills: ['count', 'missing', 'add1'] },
  g1: { name: 'Grade 1', perPage: 10, columns: 2, big: true, skills: ['add1', 'sub1', 'add2'] },
  g2: { stories: 1, name: 'Grade 2', perPage: 15, columns: 3, big: false, skills: ['add2r', 'sub2r', 'add3'] },
  g3: { stories: 2, pictures: false, name: 'Grade 3', perPage: 18, columns: 3, big: false, skills: ['add3r', 'sub3r', 'mul1x1', 'mul2x1'] },
};

const PAGES_PER_DAY = 2;

// Each page (except in Grade 3) gets 2 coloring pictures at the top and 4 at the bottom (see pictures.js).
const PICTURES_PER_PAGE = 6;

// ---------- Whole worksheet ----------

// One page: the chosen skills take turns, then the order is mixed up.
// The same problem never appears twice on a page.
function makePage(skillIds, count, pics) {
  const problems = [];
  const seen = new Set();
  let tries = 0;
  while (problems.length < count) {
    const skill = SKILLS.find(s => s.id === skillIds[problems.length % skillIds.length]);
    const p = skill.make();
    const key = JSON.stringify(p);
    tries++;
    // A few skills (like 1-digit + 1-digit) have few possible problems,
    // so after many tries we allow a repeat rather than loop forever.
    if (seen.has(key) && tries < 500) continue;
    seen.add(key);
    problems.push(p);
  }
  return {
    problems: shuffle(problems),
    headPics: pics.slice(0, 2),
    footPics: pics.slice(2, 6),
  };
}

// How many problems fit on a page for this grade and these skills.
// 2-digit x 2-digit needs room for two working lines, so the page drops a row of problems
// (two rows in the big-print grades, where the numbers are larger).
function problemsPerPage(gradeId, skillIds) {
  const grade = GRADES[gradeId];
  const rowsToDrop = skillIds.includes('mul2x2') ? (grade.big ? 2 : 1) : 0;
  return grade.perPage - rowsToDrop * grade.columns;
}

// The full worksheet for one day. "answers" holds what the child types on screen.
// avoidPics: pictures from the last worksheet, so the new one gets different ones.
function makeWorksheet(gradeId, skillIds, avoidPics = []) {
  const perPage = problemsPerPage(gradeId, skillIds);
  // Pictures for both pages are picked together, so no picture appears twice in a day.
  const pics = pickPictures(gradeId, PICTURES_PER_PAGE * PAGES_PER_DAY, avoidPics);
  const pages = [];
  for (let i = 0; i < PAGES_PER_DAY; i++) {
    pages.push(makePage(skillIds, perPage, pics.slice(i * PICTURES_PER_PAGE, (i + 1) * PICTURES_PER_PAGE)));
  }
  return {
    date: todayString(),
    grade: gradeId,
    skills: [...skillIds],
    pages,
    answers: pages.map(page => page.problems.map(() => '')),
  };
}

// Today's date as text like "2026-12-03", using the computer's own clock.
function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
