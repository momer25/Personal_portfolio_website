# Power System Protection course site

GitHub Pages publishes the repository root at momer25.com. Folders whose names start with `_` are not published.

- `_source/chapters/NN.md`: chapter notes. The `slug:` line is the address of the page. `## Title [1.1 1.2]` starts a topic and lists the section numbers it covers. `$...$` is math, `! ` a key point, `? ` a question and `= ` its answer. `### ` starts a subheading, `@name` places a diagram, `| a | b |` is a table row (first row is the header), and `>> Example 1.1: title` or `>> Scenario: title` to `<<` is a boxed example.
- `_source/figures/NN.js`: diagrams by chapter, with shared drawing helpers in `lib.js`. `_source/quizzes.json`: chapter exam questions. `_source/oneline.svg`: the diagram on the protection course page. `_source/cards.js`: the course cards on the landing page; give a card a `url` once its course is published. `_source/exam.json`: exam facts.
- `_source/courses.js` and `_source/courses/ID/`: the other courses, with the same chapter, figure and quiz files. Their pages are built into `ID/index.html` and `ID/chapters/`, and their videos are in `ID/lectures/`.
- `course/`: styles, script and fonts.
- `lectures/chapter-NN.mp4`: lecture videos, with optional `.jpg` poster, `.vtt` captions and `.chapters.json` topic list. They appear on the chapter page once the file exists. `lectures/problems-NN.mp4` (same extras) is the solved-problems video; list its chapter in `solved` in `build.js`. Keep each file under 100 MB (GitHub limit) and the site under 1 GB.
- `exam/chapter-NN-exam.pdf`, `exam/chapter-NN-solutions.pdf`: chapter exams. `exam/final-exam.pdf`, `exam/final-exam-solutions.pdf`: the final exam.
- `dictionary/`: the Mini Gharo dictionary, formerly the home page.
- `_previous-site/`: copy of the files before the course replaced them (kept locally, not committed).

Rebuild after editing: `cd _source && npm install && npm run build`. The build overwrites `index.html`, `404.html`, and the pages in `protection/` and in each other course. Every page is `NAME/index.html`, so its address is `momer25.com/COURSE/NAME/`. Link to the folder, never to `index.html`. Earlier addresses (`chapters/NN.html`, `exam/index.html`, `dictionary.html`, `automation/chapters/NN.html`) are small pages that lead to the new ones.

## Drawing colours
The same as in the lecture videos, set on `svg` in `course/course.css`: relays orange (`--rel`, text `--relt`, classes `relay` and `relx`), secondary wiring and zones blue (`--z1`), faults, fault current and trip red (`--hot`), load and the second quantity green (`--z2`), a third quantity purple (`--z3`), primary equipment in ink.
