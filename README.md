# Chalk & Color

Fresh math worksheets every day for children in **Pre-K to Grade 3**, plus a reading page
for Grades 2 and 3.
Print them, or solve them on screen on a chalkboard that works well on an iPad.

For Pre-K to Grade 2, each printed page has outline pictures (animals, cars, aeroplanes, rockets, robots, castles and more)
that the child can color in once the work is done.

**Try it:** https://yadavruturaj.github.io/chalk-and-color/

## How it works

1. **Pick a grade.** The usual skills for that grade are ticked for you.
2. **Change the skills** if you like: counting, missing numbers, addition and subtraction
   (1 to 3 digits, with or without regrouping) and multiplication (1×1, 2×1, 3×1, 2×2).
3. **Print or save as PDF.** You get 2 pages with the skills mixed together, plus an answer key.
4. **Or solve on screen.** The child taps an answer box, types with the big number buttons,
   and presses **Check my work**. Right answers turn green, wrong ones turn pink and can be fixed.
   Getting everything right sets off a shower of stars.
5. **Reading (Grades 2 and 3).** Grade 2 gets one story page a day and Grade 3 gets two. Each has a short story that teaches a lesson: an Aesop's fable,
   a true story about a famous person, or a new story, all told in our own words. Questions mix
   multiple choice, true or false, putting events in order, word meanings and written answers.
   On screen, the tap questions are checked; written answers are typed and a grown-up reads them.
   New stories come each day, with no repeats until every story for the grade has been used.
   Untick **Add reading** to skip it.

New numbers appear every day, or whenever you press **New numbers**.

## Rules

- Pre-K to Grade 1: 10 big problems per page. Grade 2: 15 problems per page (3 columns).
  Grade 3: 18 problems per page (3 columns) and no pictures.
  When 2-digit × 2-digit is picked, the page holds fewer (6 in big print, 12 for Grade 2, 15 for Grade 3) to leave room for working.
- "With regrouping" means at least one carry or borrow. "No regrouping" means none.
- Subtraction never gives a negative answer.

The full list is in [REQUIREMENTS.md](REQUIREMENTS.md).

## Privacy

Everything stays in your own browser (`localStorage`). Nothing is sent anywhere,
and no child names are stored. The page uses no outside fonts or libraries, so it works offline once loaded.

## Run it locally

No build step and no dependencies. Serve the folder with any static file server and open `index.html`
(the saved choices need `http://`, not `file://`).

## Project files

| File | What it does |
|---|---|
| `index.html` | Page structure |
| `pictures.js` | The coloring pictures (drawn as SVG) and how they are picked for each worksheet |
| `stories.js` | The 20 reading stories (10 for Grade 2, 10 for Grade 3) with their questions and answers |
| `stories-more.js` | 20 more Grade 3 stories, added to the same list |
| `reading.js` | The reading page: picking a story, the printed page, the chalkboard questions and checking |
| `problems.js` | Makes random problems and worksheets, following the rules above |
| `app.js` | Draws the pages, saves choices, runs the chalkboard and the number buttons |
| `styles.css` | Looks for the grown-up view, the printed pages and the chalkboard |
| `REQUIREMENTS.md` | What the app must do, agreed before building |
| `reading-samples.md` | The first sample stories, written while planning the reading page |

## Version history

| Version | Date | Changes |
|---|---|---|
| v0.1 | 2026-12-03 | First version: math worksheets, coloring pictures, answer key, chalkboard mode for iPad |
| v0.2 | 2026-12-03 | Stacked answers fill right to left (ones first, like on paper), with a blinking line showing where the next digit goes |
| v0.3 | 2026-12-03 | One box per digit for bigger problems (ones box first, tap any box to fix it); quick facts like 7 × 5 use one box typed left to right |
| v0.4 | 2026-12-04 | 2-digit × 2-digit gets two working lines plus the answer (only the answer is checked); pages with it hold one row fewer; answer key shows the working |
| v0.5 | 2026-12-04 | 17 new coloring pictures (animals, vehicles, robot, castle and more); Grades 2–3 get the more detailed ones; no picture repeats in a day, and each new worksheet brings in different ones |
| v0.6 | 2026-12-04 | Roomier pages: Grades 2–3 get 15 problems in 3 columns, shorter header, pictures no longer cut off at the bottom |
| v0.7 | 2026-12-08 | Reading page for Grades 2 and 3: 20 stories with lessons, questions on paper and on the chalkboard, answers in the answer key |
| v0.8 | 2026-12-29 | Grade 3, after a real test by a 3rd grader: no pictures, 18 math problems a page instead of 15, and 2 stories a day instead of 1 |
| v0.9 | 2026-12-29 | 20 more Grade 3 stories (30 in all), so two a day last 15 days without a repeat |
| v0.9.1 | 2026-12-29 | Right answers in the first 20 stories are now spread evenly across a, b and c (they were mostly "a", and never "c") |

## Ideas for later

- More stories, and reading for Grade 1
- Composition (writing) pages
