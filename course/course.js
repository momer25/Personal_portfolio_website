// Video slots, chapter exams and chapter progress (kept only in this browser).
(() => {
  // Addresses end with a folder name. Opened from a local folder, the browser needs the file itself.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach((a) => {
      const [path, hash] = a.getAttribute('href').split('#');
      if (path.endsWith('/') && !path.includes(':')) a.setAttribute('href', `${path}index.html${hash ? `#${hash}` : ''}`);
    });
  } else if (location.pathname.endsWith('/index.html')) {
    history.replaceState(null, '', location.pathname.slice(0, -10) + location.search + location.hash);
  }

  // Each course keeps its own list. The protection course has no data-course.
  const course = document.querySelector('main')?.dataset.course;
  const unit = document.querySelector('main')?.dataset.unit || 'chapter';
  const key = course ? `${course}-finished` : 'psp-finished';
  let done = [];
  try { done = JSON.parse(localStorage.getItem(key)) || []; } catch { /* storage may be off */ }
  const save = () => { try { localStorage.setItem(key, JSON.stringify(done)); } catch { /* storage may be off */ } };

  // A lecture appears as soon as lectures/chapter-NN.mp4 exists next to the site.
  document.querySelectorAll('.lecture').forEach((box) => {
    const base = box.dataset.video;
    const v = document.createElement('video');
    v.controls = true;
    v.preload = 'metadata';
    v.playsInline = true;
    // No download button and no "save video" menu. The files themselves stay public on this kind of hosting.
    v.setAttribute('controlslist', 'nodownload');
    v.addEventListener('contextmenu', (e) => e.preventDefault());
    v.addEventListener('loadedmetadata', () => {
      box.replaceChildren(v);
      box.classList.add('ready');
      const poster = new Image();
      poster.onload = () => { v.poster = poster.src; };
      poster.src = `${base}.jpg`;
      fetch(`${base}.vtt`, { method: 'HEAD' }).then((r) => {
        if (!r.ok) return;
        const track = Object.assign(document.createElement('track'), { kind: 'captions', srclang: 'en', label: 'English', src: `${base}.vtt` });
        v.append(track);
      }).catch(() => {});
      // Optional list of topics: lectures/chapter-NN.chapters.json with [{ t: seconds, title }].
      fetch(`${base}.chapters.json`).then((r) => (r.ok ? r.json() : [])).then((topics) => {
        const list = topics.filter((x) => x.title !== 'Title');
        if (!list.length) return;
        const d = document.createElement('details');
        d.className = 'topics';
        d.append(Object.assign(document.createElement('summary'), { textContent: base.includes('problems-') ? 'Problems in this video' : 'Topics in this lecture' }));
        const ol = document.createElement('ol');
        for (const x of list) {
          const b = Object.assign(document.createElement('button'), { type: 'button' });
          const s = Math.floor(x.t);
          b.append(Object.assign(document.createElement('span'), { textContent: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }), ` ${x.title}`);
          b.addEventListener('click', () => { v.currentTime = x.t; v.play(); v.scrollIntoView({ block: 'center' }); });
          const li = document.createElement('li');
          li.append(b);
          ol.append(li);
        }
        d.append(ol);
        box.after(d);
      }).catch(() => {});
    }, { once: true });
    v.src = `${base}.mp4`;
  });

  // Wide drawings can be opened in full size.
  const wide = [...document.querySelectorAll('figure svg')].filter((x) => x.viewBox.baseVal.width >= 1200);
  if (wide.length) {
    const dialog = document.createElement('dialog');
    dialog.className = 'zoom';
    dialog.innerHTML = '<form method="dialog"><button class="btn">Close</button></form><div class="sheet" tabindex="0"></div>';
    document.body.append(dialog);
    const sheet = dialog.querySelector('.sheet');
    dialog.addEventListener('close', () => sheet.replaceChildren());
    for (const drawing of wide) {
      const figure = drawing.closest('figure');
      figure.classList.add('wide');
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'enlarge', textContent: 'Enlarge drawing' });
      b.addEventListener('click', () => {
        sheet.replaceChildren(drawing.cloneNode(true));
        dialog.setAttribute('aria-label', figure.querySelector('figcaption').textContent);
        dialog.showModal();
      });
      figure.append(b);
    }
  }

  const main = document.querySelector('main[data-chapter]');
  const button = document.querySelector('.done button');
  if (main && button) {
    const n = Number(main.dataset.chapter);
    const show = () => {
      const on = done.includes(n);
      button.setAttribute('aria-pressed', on);
      button.textContent = on ? 'Finished. Select to undo' : `Mark ${unit} as finished`;
    };
    button.addEventListener('click', () => {
      done = done.includes(n) ? done.filter((x) => x !== n) : [...done, n];
      save();
      show();
    });
    show();
  }

  const form = document.querySelector('.quiz form');
  if (form) {
    const sets = [...form.querySelectorAll('fieldset')];
    const score = form.querySelector('.score');
    const again = form.querySelector('[type=reset]');
    const clear = () => sets.forEach((f) => {
      f.querySelector('.why').hidden = true;
      f.querySelectorAll('label').forEach((x) => { x.className = ''; });
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clear();
      let right = 0;
      for (const f of sets) {
        const labels = f.querySelectorAll('label');
        const picked = f.querySelector('input:checked');
        const ok = picked && picked.value === f.dataset.answer;
        if (ok) right += 1;
        else if (picked) labels[picked.value].className = 'wrong';
        labels[f.dataset.answer].className = 'right';
        f.querySelector('.why').hidden = false;
        f.querySelector('.why strong').textContent = ok ? 'Correct.' : picked ? 'Not correct.' : 'Not answered.';
      }
      score.textContent = `${right} of ${sets.length} correct, ${right * 2} of ${sets.length * 2} points.`;
      again.hidden = false;
    });
    form.addEventListener('reset', () => {
      clear();
      score.textContent = '';
      again.hidden = true;
      sets[0].scrollIntoView();
    });
  }

  const resume = document.getElementById('resume');
  if (resume && done.length) {
    const items = [...document.querySelectorAll('li[data-chapter]')];
    items.forEach((li) => li.classList.toggle('finished', done.includes(Number(li.dataset.chapter))));
    const next = items.find((li) => !done.includes(Number(li.dataset.chapter)));
    const exam = document.querySelector('#chapters a[href*="final-exam/"]');
    if (next) {
      resume.textContent = `Continue with ${unit} ${next.dataset.chapter}`;
      resume.href = next.querySelector('a').href;
    } else if (exam) {
      resume.textContent = 'Take the final exam';
      resume.href = exam.href;
    } else resume.textContent = `All ${unit}s finished. Read again from ${unit} 1`;
  }
})();
