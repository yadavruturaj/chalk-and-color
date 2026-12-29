# Chalk & Color: requirements (v1)

Agreed with the owner on 2026-12-03, using `app-requirements-template.md`.

## 1. Problem
Parents want fresh daily practice at the right level for their child. Finding or making
worksheets by hand takes time, and free sites give one skill per sheet.

## 2. Users
- A parent setting up the worksheet, often in the evening, on a laptop with a printer.
- A child in Pre-K to Grade 3 doing the work on paper, or on screen (often an iPad).

## 3. User stories
- As a parent, I want to pick which math skills go on today's worksheet, so it matches what my child is learning.
- As a parent, I want printable pages with an answer key, so I can check the work quickly.
- As a parent, I want new numbers every day, so my child can't memorize answers.
- As a child, I want to solve problems on screen and see if I'm right, so I get instant feedback.
- As a parent, I want my usual choices saved, so tomorrow takes one click.

## 4. Rules
- **Pages:** 2 math pages per day, with the chosen skills mixed together, plus an answer key page.
- **Problems per page:** 10 large problems for Pre-K to Grade 1, 15 (3 columns) for Grade 2,
  18 (3 columns) for Grade 3 (changed 2026-12-29).
  With 2-digit × 2-digit picked: 6 in big print, 12 for Grade 2, 15 for Grade 3, to leave room for the working lines.
- **2-digit × 2-digit:** two working lines (one per digit of the bottom number), then the
  answer under a second line. Only the answer is checked; the working lines are scratch space.
- **Skills:** counting and missing numbers (Pre-K), addition and subtraction from 1-digit to
  3-digit with or without regrouping, multiplication 1×1, 2×1, 3×1 and 2×2.
- **Subtraction:** never a negative answer (the bigger number is always on top).
- **Regrouping:** at least one carry (addition) or borrow (subtraction) in the problem.
  "No regrouping" means none at all.
- **Pictures:** none for Grade 3, on paper or on the chalkboard (changed 2026-12-29: the child testing it did not
  color them). For the other grades, each page has 6 outline pictures (animals, vehicles, rockets, robots, castles and more) drawn
  as outlines, so the child can color them in after finishing. Pre-K to Grade 1 get simpler
  pictures; Grade 2 gets more detailed ones. No picture repeats in a day, and a new
  worksheet picks pictures that were not on the last one.
- **On-screen mode:** works on an iPad. Chalkboard look. The child taps an answer box and
  types with big on-screen number buttons. "Check my work" marks each answer right or
  wrong; wrong answers can be fixed and checked again.

## 4b. Reading (v2, agreed 2026-12-08)
- **Pages:** 2 math pages plus the reading pages, plus the answer key. Grade 2 gets 1 story a day and
  Grade 3 gets 2 different ones (changed 2026-12-29).
- **Grades:** Grades 2 and 3 only for now. Pre-K to Grade 1 stay math-only.
- **Stories:** written in our own words: Aesop's fables, true stories about famous people,
  and new stories. Every story teaches a lesson. Facts in true stories must be correct;
  well-loved stories that may not be proven are told as "people told stories like this".
- **Questions:** a mix of multiple choice, true or false, putting events in order,
  word meaning, and written answers. The answer key has the right answers, plus sample
  answers for written questions.
- **On screen:** choice, true/false and ordering questions are tapped and checked.
  Written answers are typed on the iPad too; the app can't mark them, so a parent reads them.
- **Adding stories:** Claude adds new stories straight into the app (the owner chose this over
  reviewing each one first).
- Samples: `reading-samples.md`.

## 5. Edge cases
- No skills picked: show a friendly message instead of a worksheet.
- Blank answers are marked "not answered", not wrong.
- Pages use Letter size with safe margins so printers don't cut them off.
- Saved settings are lost if the browser data is cleared. That's okay for v1.
- Works without internet once the page has loaded (no outside fonts or libraries).

## 6. Out of scope (v1)
- Reading for Pre-K to Grade 1 (reading for Grades 2 and 3 is planned for v2, see 4b).
- Accounts, logins and progress reports over time.
- Fractions, division, word problems and Grades 4+.

## 7. Quality
- Plain HTML, CSS and JavaScript. No build step.
- No data leaves the browser. No child names are stored.
- Large, clear fonts that print well in black and white.
- PDF made with the browser's Print → Save as PDF.
- Touch-friendly on iPad (big buttons, no zooming needed).

## 8. Success
- The parent prints a worksheet in under 1 minute on 5 days in a row.
- The child can finish a sheet on screen without help.
- Bonus: one other parent uses it.
