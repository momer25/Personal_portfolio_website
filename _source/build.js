// Builds the course site into the parent folder: npm install && npm run build
// Chapter text lives in chapters/NN.md, diagrams in figures/, chapter exam questions in quizzes.json, the final exam facts in exam.json.
import fs from 'node:fs';
import path from 'node:path';
import temml from 'temml';
import cards from './cards.js';
import courses from './courses.js';

const src = import.meta.dirname;
const out = path.dirname(src);
async function loadFigures(dir) {
  const all = {};
  for (const f of fs.readdirSync(path.join(src, dir)).filter((f) => /^\d+\.js$/.test(f))) {
    for (const [k, v] of Object.entries((await import(`./${dir}/${f}`)).default)) {
      if (all[k]) throw new Error(`Two figures are named ${k} in ${dir}`);
      all[k] = v;
    }
  }
  return all;
}
// The figures of the course being built. Each course has its own names.
let figures = await loadFigures('figures');
let used = new Set();
const reportUnused = () => { for (const f of Object.keys(figures)) if (!used.has(f)) console.log(`Unused figure ${f}`); };
const figure = (name) => {
  if (!figures[name]) throw new Error(`No figure ${name}`);
  used.add(name);
  return `<figure id="f-${name}"><div class="scroll">${figures[name][1]()}</div><figcaption>${inline(figures[name][0], true)}</figcaption></figure>`;
};
const read = (f) => fs.readFileSync(path.join(src, f), 'utf8');
const pad = (n) => String(n).padStart(2, '0');
const esc = (s) => s.replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// A sign at the start belongs to the number: braces keep it from being spaced like an operator.
const math = (tex, displayMode) => temml.renderToString(tex.replace(/^\s*([-+])/, '{$1}'), { displayMode, throwOnError: true });

function inline(s, html) {
  return s.split(/(\$[^$]+\$)/).map((part) => part.startsWith('$') && part.length > 2
    ? (part.length > 40 ? `<span class="im">${math(part.slice(1, -1), false)}</span>` : math(part.slice(1, -1), false))
    : (html ? part : esc(part)).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>').replace(/\[([^\]]+)\]\(([\w./-]+)\)/g, '<a href="$2">$1</a>')).join('');
}

function blocks(text) {
  const html = [];
  let list = [], para = [], rows = [], tag = 'ul', first = 1, answer = false, code = null;
  const flush = () => {
    if (para.length) html.push(`<p>${inline(para.join(' '))}</p>`);
    if (list.length) html.push(`<${tag}${tag === 'ol' && first > 1 ? ` start="${first}"` : ''}>${list.map((i) => `<li>${inline(i)}</li>`).join('')}</${tag}>`);
    if (rows.length) {
      const cells = (row, el) => `<tr>${row.map((c) => `<${el}>${inline(c)}</${el}>`).join('')}</tr>`;
      html.push(`<div class="table"><table><thead>${cells(rows[0], 'th')}</thead><tbody>${rows.slice(1).map((x) => cells(x, 'td')).join('')}</tbody></table></div>`);
    }
    para = []; list = []; rows = [];
  };
  for (const line of text.split('\n')) {
    // ``` starts and ends a program listing
    if (line.startsWith('```')) { if (code) { html.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`); code = null; } else { flush(); code = []; } continue; }
    if (code) { code.push(line); continue; }
    // An answer runs over consecutive "= " lines and ends with the next line of another kind.
    if (answer && line.trim() && !line.startsWith('= ')) { flush(); html[html.length - 1] += '</details>'; answer = false; }
    const item = line.match(/^(- |\d+\. )(.*)$/);
    if (item) { const kind = item[1] === '- ' ? 'ul' : 'ol'; if (para.length || rows.length || (list.length && kind !== tag)) flush(); tag = kind; if (!list.length) first = parseInt(item[1]) || 1; list.push(item[2]); continue; }
    if (line.startsWith('|')) { if (para.length || list.length) flush(); rows.push(line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())); continue; }
    if (list.length || rows.length) flush();
    if (!line.trim()) flush();
    else if (line.startsWith('$$')) { flush(); html.push(`<div class="eq">${math(line.replaceAll('$$', ''), true)}</div>`); }
    else if (line.startsWith('@')) { flush(); html.push(figure(line.slice(1).trim())); }
    else if (line.startsWith('### ')) { flush(); html.push(`<h3>${inline(line.slice(4))}</h3>`); }
    else if (line.startsWith('>> ')) { flush(); html.push(`<aside class="${line.startsWith('>> Example') ? 'example' : 'scenario'}"><h3>${inline(line.slice(3))}</h3>`); }
    else if (line.startsWith('<<')) { flush(); html.push('</aside>'); }
    else if (line.startsWith('! ')) { flush(); html.push(`<p class="key">${inline(line.slice(2))}</p>`); }
    else if (line.startsWith('? ')) { flush(); html.push(`<details><summary>${inline(line.slice(2))}</summary>`); }
    else if (line.startsWith('= ')) { flush(); answer = true; html.push(line.startsWith('= $$') ? `<div class="eq">${math(line.slice(2).replaceAll('$$', ''), true)}</div>` : `<p>${inline(line.slice(2))}</p>`); }
    else { if (line.startsWith('**') && para.length) flush(); para.push(line); }
  }
  flush();
  if (answer) html[html.length - 1] += '</details>';
  return html.join('\n');
}

function chapter(n, dir = '') {
  const raw = read(`${dir}chapters/${pad(n)}.md`);
  const [head, ...rest] = raw.split(/^## /m);
  const meta = Object.fromEntries(head.trim().split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
  const sections = rest.map((s) => {
    const [first, ...body] = s.split('\n');
    const m = first.match(/^(.*) \[(.*)\]$/);
    return { title: m[1], refs: m[2].split(' '), body: body.join('\n') };
  });
  return { n, ...meta, sections };
}

const page = ({ title, desc, root, at, body, cls = '', nav = [['protection/', 'Protection chapters'], ['protection/final-exam/', 'Final exam']] }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(desc).replace(/"/g, '&quot;')}">
<meta name="color-scheme" content="light dark">
${at === undefined ? '' : `<link rel="canonical" href="${site}${at}">\n`}<link rel="icon" href="${root}course/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${root}course/course.css">
<script src="${root}course/course.js" defer></script>
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="brand" href="${home(root)}">Power System Courses</a>
${cls === 'landing' ? '' : `<nav aria-label="Main"><a href="${home(root)}">All courses</a>${nav.map(([h, n]) => `<a href="${root}${h}">${n}</a>`).join('')}</nav>`}</header>
${body}
<footer class="foot"><p>For study only. Do not use it to set relays in service.</p>${cls === 'landing' ? '<p>Looking for the Mini Gharo dictionary? It is now at <a href="dictionary/">momer25.com/dictionary</a>.</p>' : ''}</footer>
</body>
</html>
`;

// Every page is a folder with an index.html, so its address is only the folder name. course.js adds index.html to these links when the site is opened from a local folder.
const site = 'https://momer25.com/';
const home = (root) => root || './';
const publish = (at, data) => write(`${at}index.html`, page({ ...data, at }));
// An earlier address of a page: sends the visitor on, with the section they asked for.
const moved = (from, to) => {
  const link = `${'../'.repeat(from.split('/').length - 1)}${to}`;
  write(from, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Page moved</title>
<link rel="canonical" href="${site}${to}">
<script>location.replace('${link}' + (location.protocol === 'file:' ? 'index.html' : '') + location.hash);</script>
<meta http-equiv="refresh" content="1; url=${link}">
</head>
<body><p>This page is now at <a href="${link}">${site.slice(8)}${to}</a>.</p></body>
</html>
`);
};
const write = (f, s) => { const p = path.join(out, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const refText = (refs) => {
  const range = refs.length > 2 ? `${refs[0]} to ${refs.at(-1)}` : refs.join(', ');
  return `${refs.length > 1 ? 'Sections' : 'Section'} ${range}`;
};

const chapters = Array.from({ length: 17 }, (_, i) => chapter(i + 1));
const quizzes = JSON.parse(read('quizzes.json'));
const quizForm = (list) => `<form>${list.map((q, i) => `<fieldset data-answer="${q.answer}"><legend><span class="qn">${i + 1}</span> ${inline(q.q)}</legend>${q.options.map((o, j) => `<label><input type="radio" name="q${i}" value="${j}"> <span>${inline(o)}</span></label>`).join('')}<p class="why" hidden><strong></strong> ${inline(q.why)} <span class="ref">Section ${esc(q.section)}</span></p></fieldset>`).join('')}
<p class="files"><button class="btn" type="submit">Check answers</button> <button class="btn quiet" type="reset" hidden>Try again</button></p><p class="score" role="status"></p></form>`;
const chapterExam = (n) => `<section id="exam" class="quiz"><h2>Chapter exam</h2>
<p>Part 1 is ten multiple-choice questions, which you can answer here. Part 2 is worked problems, which are in the PDF together with part 1. The full exam is 50 points in 75 minutes, open book.</p>
<p class="files"><a class="btn" href="../../exam/chapter-${pad(n)}-exam.pdf">Open the exam (PDF)</a> <a class="btn quiet" href="../../exam/chapter-${pad(n)}-solutions.pdf">Open the solutions (PDF)</a></p>
${quizForm(quizzes[pad(n)])}</section>`;
// Chapters with a solved-problems video, lectures/problems-NN.mp4.
const solved = [2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 16];
const url = (n) => `${chapters[n - 1].slug}/`;

for (const c of chapters) {
  const isProblems = c.n === 17;
  const body = c.sections.map((s, i) => {
    const at = s.body.search(/^\? /m);
    const text = at < 0 ? s.body : s.body.slice(0, at);
    const quiz = at < 0 ? '' : s.body.slice(at);
    const check = quiz ? (isProblems ? `<div class="problems">${blocks(quiz)}</div>` : `<div class="check"><h2>Check yourself</h2>${blocks(quiz)}</div>`) : '';
    return `<section id="s${i + 1}"><h2>${esc(s.title)}</h2>${isProblems ? '' : `<p class="ref">${refText(s.refs)}</p>`}
${blocks(text)}</section>${check}`;
  }).join('\n');
  const prev = chapters[c.n - 2], next = chapters[c.n];
  moved(`chapters/${pad(c.n)}.html`, `protection/${url(c.n)}`);
  publish(`protection/${url(c.n)}`, {
    title: `Chapter ${c.n}: ${c.title} | Power System Protection`, desc: c.lead, root: '../../', cls: 'chapter',
    body: `<main id="main" data-chapter="${c.n}">
<div class="intro"><p class="kicker">Chapter ${c.n}</p><h1>${esc(c.title)}</h1><p class="lead">${esc(c.lead)}</p></div>
${isProblems ? '' : `<div class="lecture" data-video="../../lectures/chapter-${pad(c.n)}"><p>The video lecture for this chapter is not available yet. The notes below cover the same topics.</p></div>${solved.includes(c.n) ? `<section class="solved"><h2>Solved problems</h2><p>Try each problem on paper first, then watch the solution.</p><div class="lecture" data-video="../../lectures/problems-${pad(c.n)}"><p>This video could not be loaded.</p></div></section>` : ''}`}
<div class="cols"><nav class="toc" aria-label="On this page"><p>On this page</p><ol>${c.sections.map((s, i) => `<li><a href="#s${i + 1}">${esc(s.title.replace(/:.*/, ''))}</a></li>`).join('')}${isProblems ? '' : '<li><a href="#exam">Chapter exam</a></li>'}</ol></nav>
<article>${body}${isProblems ? '' : chapterExam(c.n)}
<p class="done"><button type="button" aria-pressed="false">Mark chapter as finished</button></p>
</article></div>
<nav class="pager" aria-label="Chapters">${prev ? `<a rel="prev" href="../${prev.slug}/"><span>Previous</span>${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a rel="next" href="../${next.slug}/"><span>Next</span>${esc(next.title)}</a>` : '<a rel="next" href="../final-exam/"><span>Next</span>Final exam</a>'}</nav>
</main>`,
  });
}

const exam = JSON.parse(read('exam.json'));
const parts = [...new Set(chapters.map((c) => c.part))];
publish('', {
  title: 'Power System Courses', desc: 'Online courses in power system protection, practical protection applications, automation and telecommunications, and power system analysis.', root: '', cls: 'landing',
  body: `<main id="main">
<div class="hero"><h1>Power System Courses</h1><p class="lead">How a grid is calculated, how it is protected in theory and in real stations, and the automation that ties it together.</p></div>
<ul class="cards">${cards.map((k) => { const inner = `<span class="art" aria-hidden="true">${k.art}</span><span class="cardbody"><span class="cardname">${k.url ? `<a href="${k.url}">${esc(k.title)}</a>` : esc(k.title)}</span><span class="meta">${k.url ? '' : 'In preparation. '}${esc(k.meta)}</span><span class="cardtext">${esc(k.text)}</span></span>`; return `<li class="card${k.url ? '' : ' soon'}" id="${k.id}">${inner}</li>`; }).join('')}</ul>
</main>`,
});

publish('protection/', {
  title: 'Power System Protection: a complete course', desc: 'Seventeen chapters on protective relaying with video lectures, notes, worked examples, chapter exams and a final exam.', root: '../', cls: 'home',
  body: `<main id="main">
<div class="hero"><h1>Power System Protection</h1><p class="lead">From per-unit arithmetic to pilot schemes and blackouts: 17 chapters with worked examples, diagrams and field scenarios, a video lecture and an exam for each subject chapter, and a final exam.</p>
<p><a class="btn" id="resume" href="${url(1)}">Start with chapter 1</a></p></div>
<figure class="oneline"><div class="scroll">${read('oneline.svg')}</div><figcaption>Every relay on this system has a chapter. Select a device to open it.</figcaption></figure>
<div id="chapters">${parts.map((p) => `<section class="part"><h2>${p}</h2><ol>${chapters.filter((c) => c.part === p).map((c) => `<li data-chapter="${c.n}"><a href="${url(c.n)}"><span class="num">${c.n}</span><span class="name">${esc(c.title)}</span><span class="desc">${esc(c.lead)}</span></a></li>`).join('')}</ol></section>`).join('')}
<section class="part"><h2>Final exam</h2><ol><li><a href="final-exam/"><span class="num">E</span><span class="name">Practice final exam</span><span class="desc">${exam.facts.slice(0, 3).map(([k, v]) => (k === 'Time' ? v : `${v} ${k.toLowerCase()}`)).join(', ')}, with full solutions.</span></a></li></ol></section></div>
</main>`,
});

moved('exam/index.html', 'protection/final-exam/');
publish('protection/final-exam/', {
  title: 'Final exam | Power System Protection', desc: exam.summary, root: '../../', cls: 'exam',
  body: `<main id="main"><div class="intro"><h1>Final exam</h1><p class="lead">${esc(exam.summary)}</p></div>
<dl class="facts">${exam.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
<p class="files"><a class="btn" href="../../exam/final-exam.pdf">Open the exam (PDF)</a> <a class="btn quiet" href="../../exam/final-exam-solutions.pdf">Open the solutions (PDF)</a></p>
<p>Sit the exam in one session before you open the solutions. Then grade yourself by the method shown and not only by the final number, and return to the chapter behind any problem that cost you points.</p>
<p class="note">${esc(exam.note)}</p></main>`,
});

write('404.html', page({ title: 'Page not found | Power System Protection', desc: 'Page not found', root: '/', body: '<main id="main"><div class="intro"><h1>Page not found</h1><p class="lead">This address does not lead anywhere. <a href="/">Go to the home page.</a></p></div></main>' }));
reportUnused();
moved('dictionary.html', 'dictionary/');

// The other courses, listed in courses.js. _source/courses/ID/ holds chapters, figures and quizzes.json. Pages go to ID/ and ID/SLUG/, videos are in ID/lectures/.
async function buildCourse(course) {
  const unit = course.unit || 'chapter', Unit = unit[0].toUpperCase() + unit.slice(1);
  const count = (n) => ['Eight', 'Nine', 'Ten'][n - 8] || n;
  const dir = `courses/${course.id}/`;
  figures = await loadFigures(`${dir}figures`);
  used = new Set();
  const list = Array.from({ length: course.chapters }, (_, i) => chapter(i + 1, dir));
  const questions = JSON.parse(read(`${dir}quizzes.json`));
  const nav = [[`${course.id}/`, course.navName]];
  for (const c of list) {
    const body = c.sections.map((s, i) => {
      const at = s.body.search(/^\? /m);
      const text = at < 0 ? s.body : s.body.slice(0, at);
      return `<section id="s${i + 1}"><h2>${esc(s.title)}</h2><p class="ref">${refText(s.refs)}</p>
${blocks(text)}</section>${at < 0 ? '' : s.title === 'Practice problems' ? `<div class="problems">${blocks(s.body.slice(at))}</div>` : `<div class="check"><h2>Check yourself</h2>${blocks(s.body.slice(at))}</div>`}`;
    }).join('\n');
    const prev = list[c.n - 2], next = list[c.n];
    if (course.moved) moved(`${course.id}/chapters/${pad(c.n)}.html`, `${course.id}/${c.slug}/`);
    publish(`${course.id}/${c.slug}/`, {
      title: `${Unit} ${c.n}: ${c.title} | ${course.title}`, desc: c.lead, root: '../../', cls: 'chapter', nav,
      body: `<main id="main" data-course="${course.id}" data-unit="${unit}" data-chapter="${c.n}">
<div class="intro"><p class="kicker">${Unit} ${c.n}</p><h1>${esc(c.title)}</h1><p class="lead">${esc(c.lead)}</p></div>
${course.video === false ? '' : `<div class="lecture" data-video="../lectures/chapter-${pad(c.n)}"><p>This video could not be loaded. The notes below cover the same topics.</p></div>
`}${course.pdf ? `<p class="files"><a class="btn quiet" href="../${course.pdf[0].replace('NN', pad(c.n))}">${course.pdf[1]}</a></p>
` : ''}<div class="cols"><nav class="toc" aria-label="On this page"><p>On this page</p><ol>${c.sections.map((s, i) => `<li><a href="#s${i + 1}">${esc(s.title.replace(/:.*/, ''))}</a></li>`).join('')}<li><a href="#exam">${Unit} exam</a></li></ol></nav>
<article>${body}<section id="exam" class="quiz"><h2>${Unit} exam</h2>
<p>${count(questions[pad(c.n)].length)} multiple-choice questions, two points each. Select your answers, then check them to see the reasons.</p>
${quizForm(questions[pad(c.n)])}</section>
<p class="done"><button type="button" aria-pressed="false">Mark ${unit} as finished</button></p>
</article></div>
<nav class="pager" aria-label="${Unit}s">${prev ? `<a rel="prev" href="../${prev.slug}/"><span>Previous</span>${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a rel="next" href="../${next.slug}/"><span>Next</span>${esc(next.title)}</a>` : `<a rel="next" href="../"><span>End of the course</span>All ${unit}s</a>`}</nav>
</main>`,
    });
  }
  publish(`${course.id}/`, {
    title: `${course.title}: a complete course`, desc: course.desc, root: '../', cls: 'home', nav,
    body: `<main id="main" data-course="${course.id}" data-unit="${unit}">
<div class="hero"><h1>${esc(course.title)}</h1><p class="lead">${esc(course.lead)}</p>
<p><a class="btn" id="resume" href="${list[0].slug}/">Start with ${unit} 1</a></p></div>
<div id="chapters">${[...new Set(list.map((c) => c.part))].map((p) => `<section class="part"><h2>${esc(p)}</h2><ol>${list.filter((c) => c.part === p).map((c) => `<li data-chapter="${c.n}"><a href="${c.slug}/"><span class="num">${c.n}</span><span class="name">${esc(c.title)}</span><span class="desc">${esc(c.lead)}</span></a></li>`).join('')}</ol></section>`).join('')}</div>
</main>`,
  });
  reportUnused();
  console.log(`Built ${course.id}: ${list.length} ${unit}s.`);
}
for (const course of courses) await buildCourse(course);
console.log(`Built ${chapters.length} chapters, landing page, course page, exam and 404.`);
