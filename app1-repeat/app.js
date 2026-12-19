/* Pattern Quest · App 1 — The Repeat Machine
   Flow: Splash → Warm-up (3 brain games) → Pick a world → Build a core → Predict → Jump far → Name the rule
         → Easy → Medium → Hard → Boss → Finish (+ endless Mastery Mix & Fix-it Review).  Teacher view is separate. */
(function () {
  const C = window.PQContent, A = window.PQAudio, G = window.gsap || null;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reveal = el => setTimeout(() => el && el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hex = id => C.COLORS[id].hex;
  const cn = id => C.COLORS[id].name;

  /* ================= persistence ================= */
  const KEY = 'pq-app1';
  const fresh = () => ({ xp: 0, done: {}, warmDone: false, core: null, log: [], tags: {}, streak: { count: 0, last: null, shields: 0 }, best: {}, timeMs: 0, mistakes: {} });
  let S = (() => { try { return Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return fresh(); } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  (function dailyStreak() {
    const day = d => d.toLocaleDateString('en-CA');
    const today = day(new Date()), y = new Date(); y.setDate(y.getDate() - 1); const y2 = new Date(); y2.setDate(y2.getDate() - 2);
    const st = S.streak;
    if (st.last === today) return;
    if (st.last === day(y)) st.count++;
    else if (st.last === day(y2) && st.shields > 0) { st.shields--; st.count++; }
    else st.count = 1;
    st.last = today; save();
  })();
  setInterval(() => { if (!document.hidden) { S.timeMs += 5000; save(); } }, 5000);

  /* ================= stages ================= */
  const STAGES = [
    { id: 'build', icon: '🧱', name: 'Build' }, { id: 'predict', icon: '🔮', name: 'Predict' }, { id: 'jump', icon: '🦘', name: 'Jump' },
    { id: 'rule', icon: '📜', name: 'Rule' }, { id: 'easy', icon: '🟢', name: 'Easy' }, { id: 'medium', icon: '🟡', name: 'Medium' },
    { id: 'hard', icon: '🔴', name: 'Hard' }, { id: 'boss', icon: '👑', name: 'Boss' }
  ];
  const nextStage = id => { const i = STAGES.findIndex(s => s.id === id); return i >= 0 && i < STAGES.length - 1 ? STAGES[i + 1].id : 'finish'; };
  const firstOpen = () => (STAGES.find(s => !S.done[s.id]) || { id: 'finish' }).id;

  /* ================= DOM refs ================= */
  const stage = $('#stage'), pathEl = $('#path'), bar = $('#tbBar'), tbStage = $('#tbStage');
  let token = 0; const alive = t => t === token;

  function setProgress(f) { bar.style.width = Math.max(0, Math.min(1, f)) * 100 + '%'; }
  function updateStats() { $('#tbXP').textContent = '⭐ ' + S.xp; $('#tbStreak').textContent = '🔥 ' + S.streak.count; }
  function addXP(n) { S.xp += n; save(); updateStats(); const el = $('#tbXP'); el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 400 }); }
  function markDone(id) { if (!S.done[id]) { S.done[id] = true; if (S.streak.shields < 2) S.streak.shields++; save(); } renderPath(); }

  function renderPath(current) {
    const show = STAGES.some(s => s.id === current);
    pathEl.hidden = !show;
    if (!show) return;
    pathEl.innerHTML = '';
    STAGES.forEach(s => {
      const b = h(`<button class="${S.done[s.id] ? 'done' : ''} ${s.id === current ? 'now' : ''}" aria-label="${s.name}${S.done[s.id] ? ' (done)' : ''}"><i>${S.done[s.id] ? '✓' : s.icon}</i><span>${s.name}</span></button>`);
      b.onclick = () => { A.click(); go(s.id); };
      pathEl.append(b);
    });
  }

  function card(html, cls = '') { const el = h(`<section class="panel halftone card ${cls}">${html}</section>`); stage.innerHTML = ''; stage.append(el); if (G) G.from(el, { y: 26, opacity: 0, scale: .97, duration: .45, ease: 'back.out(1.6)' }); window.scrollTo({ top: 0, behavior: 'smooth' }); return el; }

  /* ================= mascot "Loopy" ================= */
  const MOUTH = {
    happy: 'M84 112 Q100 130 116 112 Q100 120 84 112Z', talk: 'M88 108 Q100 132 112 108 Q100 102 88 108Z', closed: 'M88 114 Q100 121 112 114 Q100 117 88 114Z',
    celebrate: 'M80 106 Q100 140 120 106 Q100 100 80 106Z', encourage: 'M88 114 Q100 125 112 114 Q100 118 88 114Z', dance: 'M82 110 Q100 134 118 110 Q100 104 82 110Z'
  };
  let uid = 0;
  function loopySVG() {
    const u = 'lp' + (++uid), ink = '#1B1B2F', arm = (d) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2ED47A" stroke-width="6" stroke-linecap="round"/>`;
    const eye = x => `<g class="lp-eye"><ellipse cx="${x}" cy="88" rx="17" ry="20" fill="#fff" stroke="${ink}" stroke-width="5"/><circle class="lp-pupil" cx="${x + 2}" cy="91" r="8" fill="${ink}"/><circle cx="${x + 5}" cy="86" r="3" fill="#fff"/></g>`;
    return `<svg class="loopy" viewBox="0 0 200 210" role="img" aria-label="Loopy, your pattern buddy">
      <defs><clipPath id="${u}"><ellipse cx="100" cy="156" rx="42" ry="25"/></clipPath></defs>
      <ellipse cx="100" cy="203" rx="54" ry="7" fill="rgba(27,27,47,.18)"/>
      <g class="lp-all">
        <ellipse cx="74" cy="189" rx="20" ry="11" fill="#FF8A3D" stroke="${ink}" stroke-width="5"/><ellipse cx="126" cy="189" rx="20" ry="11" fill="#FF8A3D" stroke="${ink}" stroke-width="5"/>
        <g class="lp-arm lp-arm-l">${arm('M44 120 Q20 130 18 154')}</g><g class="lp-arm lp-arm-r">${arm('M156 120 Q180 130 182 154')}</g>
        <path d="M100 48 Q94 24 110 12" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
        <circle class="lp-bulb" cx="110" cy="12" r="10" fill="#FFD23F" stroke="${ink}" stroke-width="5"/>
        <path d="M100 46 C152 46 176 88 174 128 C172 168 142 190 100 190 C58 190 28 168 26 128 C24 88 48 46 100 46Z" fill="#2ED47A" stroke="${ink}" stroke-width="6"/>
        <path d="M58 72 Q76 58 98 56" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>
        <g clip-path="url(#${u})" class="lp-stripes"><rect x="50" y="125" width="100" height="60" fill="#C9F5DD"/></g>
        <ellipse cx="100" cy="156" rx="42" ry="25" fill="none" stroke="${ink}" stroke-width="4"/>
        ${eye(76)}${eye(124)}
        <ellipse cx="54" cy="112" rx="9" ry="6" fill="#FF7BAC" opacity=".85"/><ellipse cx="146" cy="112" rx="9" ry="6" fill="#FF7BAC" opacity=".85"/>
        <path class="lp-mouth" d="${MOUTH.happy}" fill="#7A1F3D" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      </g></svg>`;
  }
  function paintStripes(svg, core) {
    const g = svg && $('.lp-stripes', svg); if (!g || !core || !core.length) return;
    const list = core.concat(core, core), w = 84 / list.length;
    g.innerHTML = list.map((c, i) => `<rect x="${58 + i * w}" y="125" width="${w + .5}" height="60" fill="${hex(c)}"/>`).join('');
  }

  const coach = {
    el: $('#coach'), bubble: $('#bubble'), svg: null, moodName: 'happy', talkTimer: null, moodTimer: null,
    init() { this.el.insertAdjacentHTML('afterbegin', loopySVG()); this.svg = $('.loopy', this.el); this.svg.onclick = () => { this.mood('dance', 1600); A.whoosh(); }; if (S.core) paintStripes(this.svg, S.core); },
    mood(m, ms) {
      [this.svg, ...$$('.stage .loopy')].forEach(s => { if (!s) return; s.setAttribute('class', 'loopy mood-' + m); $('.lp-mouth', s).setAttribute('d', MOUTH[m] || MOUTH.happy); });
      this.moodName = m; clearTimeout(this.moodTimer);
      if (ms) this.moodTimer = setTimeout(() => this.mood('happy'), ms);
    },
    startTalk() { clearInterval(this.talkTimer); let o = false; this.talkTimer = setInterval(() => { o = !o; $$('.lp-mouth').forEach(m => m.setAttribute('d', o ? MOUTH.talk : MOUTH.closed)); }, 140); },
    stopTalk() { clearInterval(this.talkTimer); $$('.lp-mouth').forEach(m => m.setAttribute('d', MOUTH[this.moodName] || MOUTH.happy)); },
    say(text, mood = 'happy', speakIt = true) {
      this.bubble.textContent = text; this.mood(mood);
      if (G) G.fromTo(this.bubble, { scale: .7, opacity: 0 }, { scale: 1, opacity: 1, duration: .35, ease: 'back.out(2)' });
      clearTimeout(this.hideTimer); // keep the screen clear: the bubble fades away after a few seconds
      this.hideTimer = setTimeout(() => { this.bubble.textContent = ''; }, Math.max(4500, text.length * 75));
      if (speakIt) talk(text, { keepBubble: true });
    }
  };
  function talk(text, opts = {}) {
    if (!opts.keepBubble) { coach.bubble.textContent = ''; clearTimeout(coach.hideTimer); } // the card already shows this text
    coach.startTalk();
    A.speak(text, Object.assign({}, opts, { onend: () => { coach.stopTalk(); opts.onend && opts.onend(); } }));
    if (!A.state.voice) setTimeout(() => coach.stopTalk(), Math.min(2500, text.length * 45));
  }

  /* ================= FX ================= */
  const POPS = ['POP!', 'ZAP!', 'BOOM!', 'NICE!', 'WOW!', 'YES!', 'PLINK!'];
  function popFX(text) {
    const el = h(`<div class="pop-fx">${esc(text || C.pick(POPS))}</div>`); document.body.append(el);
    if (G) G.timeline({ onComplete: () => el.remove() }).fromTo(el, { scale: .2, rotate: -12, opacity: 0 }, { scale: 1, rotate: -4, opacity: 1, duration: .35, ease: 'back.out(2.4)' }).to(el, { scale: 1.15, opacity: 0, duration: .3, delay: .45 });
    else setTimeout(() => el.remove(), 900);
  }
  const cv = $('#confetti'), cx = cv.getContext('2d'); let parts = [], raf = 0;
  function confetti(n = 120) {
    cv.width = innerWidth; cv.height = innerHeight;
    const cols = ['#FF4F8B', '#FFD23F', '#3DA5FF', '#2ED47A', '#8A5CFF', '#FF8A3D'];
    for (let i = 0; i < n; i++) parts.push({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 7 + 4, c: C.pick(cols), a: Math.random() * 6, life: 120 });
    if (!raf) loop();
  }
  function loop() {
    cx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.vx *= .99; p.a += .2; p.life--; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); cx.restore(); });
    parts = parts.filter(p => p.life > 0 && p.y < cv.height + 40);
    raf = parts.length ? requestAnimationFrame(loop) : (cx.clearRect(0, 0, cv.width, cv.height), 0);
  }

  /* ================= prompt with word pills ================= */
  function promptEl(text, autoRead = true) {
    const wrap = h(`<div class="prompt-wrap"><p class="prompt" aria-label="${esc(text)}"></p><button class="say" aria-label="Read the question aloud" title="Read aloud">🔊</button></div>`);
    const p = $('.prompt', wrap);
    text.split(/\s+/).forEach((w, i) => {
      const s = document.createElement('span'); s.className = 'w'; s.textContent = w; s.setAttribute('aria-hidden', 'true');
      s.onclick = () => { A.tap(i); s.classList.add('lit'); setTimeout(() => s.classList.remove('lit'), 600); A.speak(w.replace(/[^\w'’+×÷=-]/g, '') || w, { rate: .85 }); };
      p.append(s, ' ');
    });
    $('.say', wrap).onclick = () => readPrompt(p, text);
    if (autoRead) setTimeout(() => readPrompt(p, text), 350);
    return wrap;
  }
  function readPrompt(p, text) {
    const ws = $$('.w', p);
    talk(text, { onboundary: (ci, clean) => { const idx = clean.slice(0, ci).trim().split(/\s+/).filter(Boolean).length; ws.forEach((w, j) => w.classList.toggle('lit', j === idx)); }, onend: () => ws.forEach(w => w.classList.remove('lit')) });
  }

  /* ================= visual renderers ================= */
  const beadHTML = (c, extra = '') => c == null ? `<div class="bead q ${extra}"></div>` : `<div class="bead ${extra}" style="--c:${hex(c)}" aria-label="${cn(c)}"></div>`;
  const TINT = { r: '#FFC2C8', b: '#C6E4FF', y: '#FFEDB0', g: '#C4F3D9', p: '#E0D2FF' };
  function itemHTML(style, it, hidden, tint) {
    if (style === 'bead') return hidden ? beadHTML(null) : beadHTML(it);
    const q = hidden ? ' q' : '';
    return `<div class="tok ${style === 'emoji' ? 'emoji' : ''}${q}" ${tint ? `style="background:${tint}"` : ''}>${hidden ? '?' : esc(it)}</div>`;
  }
  const ARROW = (dir, size = 120, col = '#3DA5FF') => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><g transform="rotate(${dir * 90} 50 50)"><path d="M50 8 L82 44 L62 44 L62 92 L38 92 L38 44 L18 44Z" fill="${col}" stroke="#1B1B2F" stroke-width="6" stroke-linejoin="round"/></g></svg>`;

  function renderVisual(v) {
    const box = h(`<div class="vis"></div>`);
    if (v.kind === 'row') {
      const row = h(`<div class="row"></div>`), k = v.coreLen || 1;
      v.items.forEach((it, i) => {
        const hid = (v.hidden || []).includes(i), chunk = Math.floor(i / k);
        const cls = ['cell', i === v.target ? 'target' : '', v.highlight && it === v.highlight ? 'hl' : '', 'chunk-' + chunk].join(' ');
        const tint = v.tint ? TINT[v.tint[i % v.tint.length]] : null;
        row.append(h(`<div class="${cls}" data-chunk="${chunk}">${i % k === 0 ? `<span class="cnum">core ${chunk + 1}</span>` : ''}${itemHTML(v.style, it, hid, tint)}<small>${v.numbers ? i + 1 : ''}</small></div>`));
      });
      if (v.far) {
        row.append(h(`<span class="gap" aria-hidden="true">• • •</span>`));
        row.append(h(`<div class="cell target">${itemHTML(v.style, null, true)}<small>#${v.far}</small></div>`));
      }
      box.append(row);
    } else if (v.kind === 'days') {
      const d = h(`<div class="days">${C.DAYS.map((x, i) => `<span class="${i === v.start ? 'on' : ''}">${x.slice(0, 3)}</span>`).join('')}</div>`);
      box.append(d, h(`<p class="vis-note">${v.month ? `${v.month} 1 = ${C.DAYS[v.start]} · a week is a 7-day core` : 'A week is a 7-day core 🔁'}</p>`));
    } else if (v.kind === 'arrow') {
      const cyc = v.cw ? [0, 1, 2, 3] : [0, 3, 2, 1].map(x => (x + v.start) % 4);
      const seq = v.cw ? cyc.map(x => (x + v.start) % 4) : cyc;
      box.append(h(`<div class="arrow-vis">${ARROW(v.start, 120)}<div><p class="vis-note" style="margin:0 0 6px">Each step: ¼ turn ${v.cw ? 'clockwise ↻' : 'anti-clockwise ↺'}</p>
        <div class="row">${seq.map((d, i) => `<div class="cell">${ARROW(d, 46, i ? '#FFD23F' : '#3DA5FF')}<small>step ${i}</small></div>`).join('')}<div class="cell">${ARROW(v.start, 46, '#2ED47A')}<small>step 4</small></div></div></div></div>`));
    } else if (v.kind === 'circle') {
      const n = v.names.length, R = 110, cxp = 160, cyp = 150;
      const pts = v.names.map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cxp + R * Math.cos(a), cyp + R * Math.sin(a)]; });
      const nodes = pts.map(([x, y], i) => `<g><circle cx="${x}" cy="${y}" r="${v.stones ? 26 : 30}" fill="${i === v.start ? '#FFD23F' : v.stones ? '#C9E3F7' : '#fff'}" stroke="#1B1B2F" stroke-width="4"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="${v.stones ? 22 : 17}">${esc(v.names[i])}</text></g>`).join('');
      box.append(h(`<div class="circle-vis"><svg viewBox="0 0 320 300" aria-hidden="true"><circle cx="${cxp}" cy="${cyp}" r="${R}" fill="none" stroke="#1B1B2F" stroke-width="3" stroke-dasharray="6 8"/><path d="M${cxp + 40} ${cyp - 20} A45 45 0 0 1 ${cxp + 20} ${cyp + 40}" fill="none" stroke="#FF4F8B" stroke-width="6" marker-end="url(#ah)"/><defs><marker id="ah" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#FF4F8B"/></marker></defs>${v.stones ? '' : `<text x="${cxp}" y="${cyp + 6}" text-anchor="middle" font-size="34">⚽</text>`}${nodes}</svg></div>`));
    } else if (v.kind === 'text') {
      box.append(h(`<div class="big-text">${esc(v.big)}</div>`));
    } else if (v.kind === 'powers') {
      let rows = '', val = 1;
      for (let i = 1; i <= v.rows; i++) { val *= v.base; rows += `<tr><td>${i} × ${v.base}s</td><td>${val}</td><td>${val % 10}</td></tr>`; }
      box.append(h(`<table class="powers"><tr><td><b>how many</b></td><td><b>product</b></td><td><b>last</b></td></tr>${rows}</table>`));
    } else if (v.kind === 'lights') {
      const cols = ['#FF4F5E', '#3DA5FF', '#2ED47A'];
      const lanes = v.periods.map((p, j) => `<div class="lane"><b>every ${p}s</b>${Array.from({ length: v.len }, (_, t) => `<i class="${t % p === 0 ? 'on' : ''}" style="--c:${cols[j]}"></i>`).join('')}</div>`).join('');
      const axis = `<div class="lane axis"><b>sec</b>${Array.from({ length: v.len }, (_, t) => `<i>${t % 5 === 0 ? t : ''}</i>`).join('')}</div>`;
      box.append(h(`<div class="lights">${lanes}${axis}</div>`));
    } else if (v.kind === 'tworows') {
      v.rows.forEach(core => { const row = h(`<div class="row" style="margin:6px 0"></div>`); for (let i = 0; i < v.show; i++) row.append(h(`<div class="cell">${beadHTML(core[i % core.length])}<small>${i + 1}</small></div>`)); row.append(h(`<span class="gap">• • •</span>`)); box.append(row); });
    }
    return box;
  }
  function groupVisual(box) {
    box.classList.add('grouped');
    $$('.cell[data-chunk]', box).forEach(c => c.classList.add(+c.dataset.chunk % 2 ? 'band-b' : 'band-a'));
  }

  function choiceInner(c) {
    if (c.color) return `<span class="sw" style="--c:${c.color}"></span>${esc(c.label)}`;
    if (c.strip) return `<span class="strip">${c.strip.map(x => beadHTML(x)).join('')}</span>`;
    if (c.emoji) return `<span style="font-size:1.8rem">${c.emoji}</span>${esc(c.label)}`;
    if (c.arrow != null) return `${ARROW(c.arrow, 40)}${esc(c.label)}`;
    return esc(c.label);
  }

  /* ================= logging (teacher view) ================= */
  function logAttempt(e) {
    S.log.push(Object.assign({ when: Date.now() }, e));
    if (S.log.length > 600) S.log.shift();
    const t = S.tags[e.tag] || (S.tags[e.tag] = { first: 0, total: 0, wrong: 0, hints: 0 });
    t.total++; if (e.firstTry) t.first++; t.wrong += e.tries - 1; t.hints += e.hints;
    (e.whys || []).forEach(w => { S.mistakes[w] = (S.mistakes[w] || 0) + 1; });
    save();
  }

  /* ================= generic question runner ================= */
  let streak = 0;
  const LETTERS = 'ABCDE';
  function askQuestion(q, ctx) {
    return new Promise(resolve => {
      const my = token, t0 = Date.now();
      const lv = q.level || ctx.level;
      const el = card(`
        <div class="card-head"><span class="lvl-chip lvl-${ctx.chip || lv}">${esc(ctx.label)}</span><div class="dots">${ctx.dots || ''}</div></div>
        <div class="qprompt"></div><div class="qvis"></div>
        <div class="choices" role="group" aria-label="Answer choices"></div>
        <div class="tools"><button class="btn small white" data-hint>💡 Hint</button><button class="btn small white" data-show>👀 Show me</button></div>
        <div class="feedback" aria-live="polite"></div><div class="steps"></div>
        <div class="actions"><button class="btn big pink" data-next hidden data-primary>Next ▶</button></div>`);
      $('.qprompt', el).append(promptEl(q.prompt));
      const vis = renderVisual(q.visual); $('.qvis', el).append(vis);
      const fb = $('.feedback', el), stepsEl = $('.steps', el), next = $('[data-next]', el);
      let tries = 0, hints = 0, solution = false, solved = false; const given = [], whys = [];
      const feedback = (cls, html) => { fb.className = 'feedback show ' + cls; fb.innerHTML = html; };

      q.choices.forEach((c, i) => {
        const b = h(`<button class="choice"><span class="letter">${LETTERS[i]}</span>${choiceInner(c)}</button>`);
        b.setAttribute('aria-label', `${LETTERS[i]}: ${c.label}`);
        b.onclick = () => {
          if (solved || b.classList.contains('nope')) return;
          tries++; given.push(c.label);
          if (c.value === q.answer) {
            solved = true; b.classList.add('right'); streak++;
            A.good(streak); popFX(); coach.mood('celebrate', 1800);
            const gain = (solution ? 2 : tries === 1 ? 10 : tries === 2 ? 6 : 3) * (lv === 'boss' ? 2 : 1);
            addXP(gain);
            feedback('good', `<b>${tries === 1 ? 'First try!' : 'You fixed it!'}</b> +${gain} ⭐<br>${esc(q.steps[q.steps.length - 1])}`);
            talk(tries === 1 ? 'Yes! ' + q.steps[q.steps.length - 1] : 'You got it! ' + q.steps[q.steps.length - 1]);
            $$('.choice', el).forEach(x => x !== b && (x.disabled = true));
            next.hidden = false; next.focus({ preventScroll: true }); reveal(next);
            if (lv === 'boss') confetti(60);
            logAttempt({ stage: ctx.stage, level: lv, tag: q.tag, prompt: q.prompt, answer: q.choices.find(x => x.value === q.answer).label, given, firstTry: tries === 1, tries, hints, solution, ms: Date.now() - t0, steps: q.steps, whys });
          } else {
            b.classList.add('nope'); streak = 0; A.oops(); coach.mood('encourage', 2500);
            const w = (q.why && q.why(c.value)) || 'Interesting! Let\'s investigate — try another one.';
            whys.push(w);
            feedback('try', `🤔 ${esc(w)}`); talk(w); reveal(fb);
            if (tries === 1 && q.visual.kind === 'row') groupVisual(vis);
            if (tries >= 2) $('[data-show]', el).classList.replace('white', 'pink');
          }
        };
        $('.choices', el).append(b);
      });
      $('[data-hint]', el).onclick = () => {
        A.click(); if (solved) return;
        const hTxt = q.hints[Math.min(hints, q.hints.length - 1)]; hints++;
        if (q.visual.kind === 'row') groupVisual(vis);
        feedback('hint', `💡 ${esc(hTxt)}`); coach.say(hTxt, 'encourage', true); reveal(fb);
      };
      $('[data-show]', el).onclick = async function () {
        A.click(); if (this.disabled) return; this.disabled = true; solution = true;
        coach.mood('talk'); stepsEl.innerHTML = '';
        for (let i = 0; i < q.steps.length; i++) {
          if (!alive(my)) return;
          const st = h(`<div class="step"><b class="n">${i + 1}</b><span>${esc(q.steps[i])}</span></div>`); stepsEl.append(st);
          if (G) G.from(st, { x: -30, opacity: 0, duration: .35, ease: 'back.out(2)' }); reveal(st);
          A.note(i + 2);
          if (i < q.steps.length - 1) {
            const go = h(`<button class="btn small blue" style="justify-self:start">Next step ▶</button>`); stepsEl.append(go);
            talk(q.steps[i]);
            await new Promise(r => go.onclick = () => { A.click(); go.remove(); r(); });
          } else talk(q.steps[i] + ' Now tap the answer!');
        }
      };
      next.onclick = () => { A.whoosh(); resolve({ firstTry: tries === 1, tries, hints, solution }); };
    });
  }

  /* ================= SPLASH ================= */
  function splash() {
    renderPath(); tbStage.textContent = 'Pattern Quest'; setProgress(0);
    const started = S.warmDone || Object.keys(S.done).length;
    const el = card(`
      <div class="splash">
        <div>
          <p class="kicker">PATTERN QUEST · APP 1</p>
          <h1 class="big-title">THE REPEAT MACHINE</h1>
          <p class="lead">Build a pattern. Hear it play. Then crack <b>bead number 100</b> without counting to 100!</p>
          <div class="actions" style="justify-content:flex-start">
            <button class="btn big pink" data-play data-primary>${started ? 'Continue ▶' : 'PLAY ▶'}</button>
            ${started ? '<button class="btn white" data-warm>Warm-up again</button>' : ''}
            <button class="btn white" data-map>World map 🗺️</button>
          </div>
          <p style="margin-top:14px;color:var(--muted)">🎧 Music is on. Use the top bar to change it.</p>
        </div>
        <div>${loopySVG()}</div>
      </div>`);
    const big = $('.loopy', el); if (S.core) paintStripes(big, S.core);
    $('[data-play]', el).onclick = async () => { await A.start(); A.win(); go(!S.warmDone ? 'warm' : firstOpen()); };
    const w = $('[data-warm]', el); if (w) w.onclick = async () => { await A.start(); go('warm'); };
    $('[data-map]', el).onclick = async () => { await A.start(); go('map'); };
    coach.say('Hi! I am Loopy. Ready to crack some patterns?', 'happy', false);
  }

  /* ================= WARM-UP ================= */
  const SHAPES = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond'];
  const SHAPE_COL = ['#FF4F5E', '#FFC93C', '#3DA5FF', '#2ED47A', '#9B6BFF', '#FF8A3D'];
  function shapeSVG(shape, color) {
    const s = `fill="${color}" stroke="#1B1B2F" stroke-width="5" stroke-linejoin="round"`;
    const d = {
      circle: `<circle cx="25" cy="25" r="19" ${s}/>`, square: `<rect x="7" y="7" width="36" height="36" rx="6" ${s}/>`, triangle: `<path d="M25 5 L45 43 L5 43Z" ${s}/>`,
      star: `<path d="M25 4 L31 18 L46 19 L34 29 L38 45 L25 37 L12 45 L16 29 L4 19 L19 18Z" ${s}/>`, heart: `<path d="M25 44 C8 32 4 22 9 14 C14 7 22 9 25 16 C28 9 36 7 41 14 C46 22 42 32 25 44Z" ${s}/>`,
      diamond: `<path d="M25 4 L45 25 L25 46 L5 25Z" ${s}/>`
    }[shape];
    return `<svg viewBox="0 0 50 50" aria-hidden="true">${d}</svg>`;
  }
  function tokenSet(n) { const sh = C.shuffle(SHAPES), co = C.shuffle(SHAPE_COL); return Array.from({ length: n }, (_, i) => ({ shape: sh[i], color: co[i], key: sh[i] + co[i] })); }
  const tokName = t => `${C.COLORS[Object.keys(C.COLORS).find(k => C.COLORS[k].hex === t.color)]?.name || 'orange'} ${t.shape}`;

  const W1 = [['A', 'B'], ['A', 'A', 'B'], ['A', 'B', 'C'], ['A', 'B', 'B'], ['A', 'A', 'B', 'B'], ['A', 'B', 'C', 'D']];
  const W2 = [[0, 1, 0, 1], [0, 1, 2, 0, 1, 2], [0, 0, 3, 0, 0, 3], [2, 1, 3, 1, 2, 1, 3, 1]];
  const W3 = [['A', 'B'], ['A', 'B', 'C'], ['A', 'A', 'B'], ['A', 'B', 'B', 'C'], ['A', 'B', 'C', 'D']];
  const WTOTAL = W1.length + W2.length + W3.length;

  async function warm() {
    renderPath(); tbStage.textContent = 'Warm-up';
    let done = 0; const tick = () => setProgress(++done / WTOTAL);
    setProgress(0);
    const my = token;
    // ---- Game 1: NEXT! ----
    for (let r = 0; r < W1.length; r++) {
      if (!alive(my)) return;
      await w1Round(r, my); tick();
    }
    if (!alive(my)) return;
    await interstitial('GAME 2: ECHO BEAT', 'Listen to the pattern. Then play it back!', '🥁', my);
    for (let r = 0; r < W2.length; r++) { if (!alive(my)) return; await w2Round(r, my); tick(); }
    if (!alive(my)) return;
    await interstitial('GAME 3: BUG HUNT', 'One shape breaks the pattern. Tap the bug!', '🐞', my);
    for (let r = 0; r < W3.length; r++) { if (!alive(my)) return; await w3Round(r, my); tick(); }
    if (!alive(my)) return;
    S.warmDone = true; addXP(20); save(); A.win(); confetti(); popFX('WARMED UP!');
    const el = card(`<div class="center"><p class="kicker">WARM-UP COMPLETE</p><h2 class="big-title">BRAIN: ON! 🔥</h2>
      <p class="prompt" style="text-align:center">You spotted the block that repeats — again and again. That block has a name: the <b>CORE</b>.</p>
      <div class="actions"><button class="btn big pink" data-primary>Pick a world ▶</button></div></div>`);
    coach.say('Great warm-up! Now pick a pattern world.', 'celebrate');
    $('[data-primary]', el).onclick = () => go('map');
  }
  function interstitial(title, sub, icon, my) {
    return new Promise(res => {
      const el = card(`<div class="center"><div style="font-size:4.5rem">${icon}</div><h2 class="big-title" style="font-size:clamp(2.2rem,7vw,4rem)">${title}</h2><p class="prompt" style="text-align:center">${sub}</p><div class="actions"><button class="btn big pink" data-primary>GO! ▶</button></div></div>`);
      coach.say(sub, 'talk'); A.whoosh();
      $('[data-primary]', el).onclick = () => { A.click(); res(); };
    });
  }
  function w1Round(r, my) {
    return new Promise(async res => {
      const L = W1[r], letters = C.shuffle([...new Set(L)]).sort(), toks = tokenSet(Math.max(letters.length, 3) + 1);
      const map = {}; letters.forEach((l, i) => map[l] = toks[i]);
      const shown = L.length * 2 + (r % 2 ? L.length - 1 : 1), seq = Array.from({ length: shown }, (_, i) => L[i % L.length]), ans = L[shown % L.length];
      const el = card(`<div class="card-head"><span class="lvl-chip lvl-easy">WARM-UP · NEXT! ${r + 1}/${W1.length}</span></div>
        <div class="qprompt"></div><div class="vis"><div class="tokrow"></div></div><div class="choices" style="max-width:520px;margin:0 auto"></div><div class="feedback"></div>`);
      $('.qprompt', el).append(promptEl('What comes next?', r === 0));
      const row = $('.tokrow', el);
      seq.forEach(() => row.append(h(`<div class="shape" style="visibility:hidden"></div>`)));
      const slot = h(`<div class="shape slot" aria-label="missing shape">?</div>`); row.append(slot);
      // pop the shapes in one by one: the pattern plays as a melody
      const cells = $$('.shape', row);
      for (let i = 0; i < seq.length; i++) {
        if (!alive(my)) return;
        const t = map[seq[i]]; cells[i].innerHTML = shapeSVG(t.shape, t.color); cells[i].style.visibility = 'visible';
        if (G) G.from(cells[i], { scale: 0, duration: .3, ease: 'back.out(2.5)' });
        A.note(letters.indexOf(seq[i]) * 2); await sleep(170);
      }
      const opts = C.shuffle([...letters.map(l => ({ l, t: map[l] })), ...(letters.length < 3 ? [{ l: 'X', t: toks[toks.length - 1] }] : [])]).slice(0, 4);
      if (!opts.find(o => o.l === ans)) opts[0] = { l: ans, t: map[ans] };
      opts.forEach(o => {
        const b = h(`<button class="choice" style="padding-left:12px" aria-label="${tokName(o.t)}">${shapeSVG(o.t.shape, o.t.color).replace('<svg', '<svg width="54" height="54"')}</button>`);
        b.onclick = () => {
          if (b.classList.contains('nope')) return;
          if (o.l === ans) {
            b.classList.add('right'); slot.classList.remove('slot'); slot.innerHTML = shapeSVG(o.t.shape, o.t.color);
            if (G) G.from(slot, { scale: 0, rotate: 90, duration: .4, ease: 'back.out(2)' });
            streak++; A.good(streak); popFX(); coach.mood('celebrate', 1200);
            logAttempt({ stage: 'warm', level: 'warm', tag: 'next', prompt: 'Warm-up NEXT! ' + L.join(''), answer: tokName(o.t), given: [tokName(o.t)], firstTry: !el.dataset.miss, tries: el.dataset.miss ? 2 : 1, hints: 0, solution: false, ms: 0, steps: ['Core ' + L.join('')], whys: [] });
            setTimeout(res, 900);
          } else {
            b.classList.add('nope'); el.dataset.miss = 1; streak = 0; A.oops();
            const f = $('.feedback', el); f.className = 'feedback show try'; f.textContent = '🤔 Say the pattern out loud — what block repeats?';
            coach.say('Say it out loud. What block repeats?', 'encourage');
          }
        };
        $('.choices', el).append(b);
      });
    });
  }
  function w2Round(r, my) {
    return new Promise(async res => {
      const seq = W2[r], cols = ['r', 'y', 'b', 'g'], shp = ['circle', 'star', 'triangle', 'heart'], notes = [0, 2, 4, 5];
      const el = card(`<div class="card-head"><span class="lvl-chip lvl-medium">ECHO BEAT ${r + 1}/${W2.length}</span><b data-st>Listen… 👂</b></div>
        <div class="pads">${cols.map((c, i) => `<button class="pad" data-i="${i}" style="background:${hex(c)}" aria-label="${cn(c)} pad">${shapeSVG(shp[i], '#fff')}</button>`).join('')}</div>
        <div class="echo-input" aria-live="polite"></div><div class="feedback"></div>
        <div class="actions"><button class="btn white small" data-replay>🔁 Hear it again</button></div>`);
      const pads = $$('.pad', el), st = $('[data-st]', el), inp = $('.echo-input', el);
      let input = [], locked = true;
      const flash = i => { pads[i].classList.add('lit'); A.note(notes[i], '8n'); setTimeout(() => pads[i].classList.remove('lit'), 260); };
      async function play() {
        locked = true; st.textContent = 'Listen… 👂'; coach.mood('talk');
        await sleep(500);
        for (const i of seq) { if (!alive(my)) return; flash(i); await sleep(430); }
        locked = false; st.textContent = 'Your turn! 👆'; coach.mood('happy'); input = []; inp.innerHTML = '';
      }
      if (r === 0) coach.say('Listen. Then copy the beat!', 'talk');
      await play();
      $('[data-replay]', el).onclick = () => { if (!locked) play(); };
      pads.forEach((p, i) => p.onclick = async () => {
        if (locked) return;
        flash(i); input.push(i); inp.append(h(`<i style="--c:${hex(cols[i])}"></i>`));
        const k = input.length - 1;
        if (input[k] !== seq[k]) {
          locked = true; A.oops(); streak = 0; el.dataset.miss = 1;
          const f = $('.feedback', el); f.className = 'feedback show try'; f.textContent = '🎧 Oops — listen again. Spot the block that repeats!';
          coach.mood('encourage', 1500); await sleep(900); play();
        } else if (input.length === seq.length) {
          locked = true; streak++; A.good(streak); popFX('ECHO!'); coach.mood('dance', 1600);
          let per = seq.length; for (let d = 1; d < seq.length; d++) if (seq.length % d === 0 && seq.every((x, j) => x === seq[j % d])) { per = d; break; }
          const f = $('.feedback', el); f.className = 'feedback show good';
          f.innerHTML = `It was just <span style="display:inline-flex;gap:4px;vertical-align:middle">${seq.slice(0, per).map(x => `<i style="display:inline-block;width:24px;height:24px;border-radius:50%;border:3px solid #1B1B2F;background:${hex(cols[x])}"></i>`).join('')}</span> again and again!`;
          logAttempt({ stage: 'warm', level: 'warm', tag: 'core', prompt: 'Echo beat ' + seq.join(''), answer: seq.join('-'), given: [input.join('-')], firstTry: !el.dataset.miss, tries: el.dataset.miss ? 2 : 1, hints: 0, solution: false, ms: 0, steps: ['Core of ' + per], whys: [] });
          await sleep(1700); res();
        }
      });
    });
  }
  function w3Round(r, my) {
    return new Promise(res => {
      const L = W3[r], letters = [...new Set(L)], toks = tokenSet(letters.length + 1), map = {}; letters.forEach((l, i) => map[l] = toks[i]);
      const len = 9 + (r % 2), seq = Array.from({ length: len }, (_, i) => map[L[i % L.length]]);
      const bug = C.rnd(L.length + 1, len - 1), right = seq[bug];
      const wrongs = [...letters.map(l => map[l]), toks[toks.length - 1]].filter(t => t.key !== right.key);
      seq[bug] = C.pick(wrongs);
      const el = card(`<div class="card-head"><span class="lvl-chip lvl-hard">BUG HUNT ${r + 1}/${W3.length}</span></div>
        <div class="qprompt"></div><div class="vis"><div class="tokrow"></div></div><div class="feedback"></div>`);
      $('.qprompt', el).append(promptEl('Tap the shape that breaks the pattern!', r === 0));
      let miss = false;
      seq.forEach((t, i) => {
        const b = h(`<button class="shape" aria-label="${tokName(t)}, position ${i + 1}">${shapeSVG(t.shape, t.color)}</button>`);
        b.onclick = async () => {
          if (i === bug) {
            b.classList.add('bug-hit'); A.good(++streak); popFX('SQUASH!'); coach.mood('celebrate', 1200);
            await sleep(450); b.innerHTML = shapeSVG(right.shape, right.color); b.classList.remove('bug-hit'); A.note(3);
            if (G) G.from(b, { rotateY: 180, duration: .45 });
            logAttempt({ stage: 'warm', level: 'warm', tag: 'missing', prompt: 'Bug hunt ' + L.join(''), answer: 'position ' + (bug + 1), given: ['position ' + (bug + 1)], firstTry: !miss, tries: miss ? 2 : 1, hints: 0, solution: false, ms: 0, steps: ['Core ' + L.join('')], whys: [] });
            setTimeout(res, 900);
          } else {
            miss = true; streak = 0; b.classList.remove('miss'); void b.offsetWidth; b.classList.add('miss'); A.oops();
            const f = $('.feedback', el); f.className = 'feedback show try'; f.textContent = '🤔 That one fits! Read the pattern from the start.';
            coach.mood('encourage', 1500);
          }
        };
        $('.tokrow', el).append(b);
        if (G) G.from(b, { y: -30, opacity: 0, delay: i * .05, duration: .3, ease: 'back.out(2)' });
      });
    });
  }

  /* ================= MAP (pick a topic) ================= */
  const WORLDS = [
    { n: 1, icon: '🔁', name: 'Repeat Machine', sub: 'Cores & cycles: bead 100, days, clocks', live: true },
    { n: 2, icon: '📈', name: 'Growing Patterns', sub: 'Stacks, sticks & steps that grow', href: '../app2-grow/' },
    { n: 3, icon: '🔢', name: 'Number Grids', sub: 'Tables, calendars & hidden rules', href: '../app3-grids/' },
    { n: 4, icon: '🔄', name: 'Turn, Flip & Fold', sub: 'Rotations, mirrors & symmetry' },
    { n: 5, icon: '🕵️', name: 'Pattern Detective', sub: 'Contest-style mixed boss' }
  ];
  function map() {
    renderPath(); tbStage.textContent = 'Pattern Worlds'; setProgress(Object.keys(S.done).length / STAGES.length);
    const el = card(`<div class="card-head"><p class="kicker">PICK A PATTERN WORLD</p></div>
      <h2 class="big-title" style="font-size:clamp(2.2rem,6vw,3.6rem)">PATTERN WORLDS</h2>
      <div class="worlds">${WORLDS.map(w => `<button class="world ${w.live ? 'live' : w.href ? 'open' : 'locked'}" data-w="${w.n}"><span class="wnum">${w.n}</span><span class="wicon">${w.icon}</span><h3>${w.name}</h3><p>${w.sub}</p></button>`).join('')}</div>
      <div class="actions"><button class="btn big pink" data-primary>${Object.keys(S.done).length ? 'Continue World 1 ▶' : 'Enter World 1 ▶'}</button></div>`);
    $$('.world', el).forEach(b => b.onclick = () => {
      const w = WORLDS[b.dataset.w - 1];
      if (w.live) { A.whoosh(); go(firstOpen()); }
      else if (w.href) { A.whoosh(); location.href = w.href; }
      else { A.oops(); b.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(0)' }], { duration: 400 }); coach.say(`${w.name} opens in App ${w.n}. Master World 1 first!`, 'encourage'); }
    });
    $('[data-primary]', el).onclick = () => { A.whoosh(); go(firstOpen() === 'finish' ? 'finish' : firstOpen()); };
    coach.say('Pick World 1: the Repeat Machine!', 'happy');
  }

  /* ================= LESSON 1: BUILD A CORE ================= */
  function build() {
    renderPath('build'); tbStage.textContent = 'Build a core'; setProgress(0);
    let core = [];
    const el = card(`<div class="card-head"><p class="kicker">STEP 1 · BUILD</p><span class="lvl-chip lvl-easy">Make ONE block</span></div>
      <div class="qprompt"></div>
      <div class="palette">${C.POOL.map(id => `<button data-c="${id}" aria-label="add ${cn(id)} bead">${beadHTML(id)}<span>${cn(id)}</span></button>`).join('')}</div>
      <div class="corebox" aria-label="your core"></div>
      <div class="actions"><button class="btn white small" data-clear>🧽 Clear</button><button class="btn big pink" data-repeat disabled data-primary>REPEAT IT! 🔁</button></div>
      <div class="machine" hidden><div class="string" aria-live="polite"></div></div>
      <div class="after" hidden></div>`);
    $('.qprompt', el).append(promptEl('Tap 2, 3 or 4 beads to make one block.'));
    const box = $('.corebox', el), rep = $('[data-repeat]', el);
    function drawCore() {
      box.innerHTML = '';
      for (let i = 0; i < 4; i++) {
        const s = h(`<button class="slot" aria-label="${core[i] ? 'remove ' + cn(core[i]) : 'empty slot'}">${core[i] ? beadHTML(core[i]) : i + 1}</button>`);
        if (core[i]) s.onclick = () => { core.splice(i, 1); A.click(); drawCore(); };
        box.append(s);
      }
      rep.disabled = core.length < 2;
    }
    drawCore();
    $$('.palette button', el).forEach(b => b.onclick = () => {
      const c = b.dataset.c; A.note(C.COLORS[c].note * 2);
      if (core.length >= 4) { coach.say('4 beads is the max. Tap a bead in the box to remove it.', 'encourage'); return; }
      core.push(c); drawCore(); const last = $$('.slot', box)[core.length - 1]; if (G) G.from(last, { scale: 0, duration: .3, ease: 'back.out(3)' });
    });
    $('[data-clear]', el).onclick = () => { core = []; A.click(); drawCore(); };
    rep.onclick = async () => {
      if (new Set(core).size < 2) { A.oops(); coach.say('Use at least 2 different colours — or it is just one colour forever!', 'encourage'); return; }
      if (!C.isPrimitive(core)) {
        let d = 1; while (core.length % d || !core.every((x, j) => x === core[j % d])) d++;
        const small = core.slice(0, d);
        coach.say(`Sneaky! Your block already repeats inside. The real core is just ${small.map(cn).join(', ')}.`, 'celebrate');
        core = small; drawCore(); await sleep(1800);
      }
      S.core = core.slice(); save(); paintStripes(coach.svg, core);
      rep.disabled = true; $('.machine', el).hidden = false; setProgress(.4); reveal($('.machine', el));
      const str = $('.string', el); str.innerHTML = ''; coach.mood('dance');
      const copies = Math.max(3, Math.floor(16 / core.length)), my = token;
      for (let c = 0; c < copies; c++) {
        for (let i = 0; i < core.length; i++) {
          if (!alive(my)) return;
          const b = h(beadHTML(core[i])); str.append(b);
          if (G) G.from(b, { y: -60, scale: .3, duration: .3, ease: 'back.out(2.5)' });
          A.note(C.COLORS[core[i]].note * 2 + (c % 2 ? 0 : 0)); await sleep(150);
        }
        if (c < copies - 1) str.append(h('<span class="sep" aria-hidden="true"></span>'));
      }
      coach.mood('happy'); setProgress(.7);
      const after = $('.after', el); after.hidden = false;
      after.innerHTML = `<p class="prompt" style="text-align:center;margin-top:12px">Your block is the <b style="background:var(--yellow);padding:0 8px;border-radius:8px">CORE</b>. The pattern = core, core, core…</p>
        <p class="prompt" style="font-size:1.4rem;text-align:center">Quick check: how many beads in your core?</p>
        <div class="choices" style="max-width:480px;margin:0 auto">${[2, 3, 4].map(n => `<button class="choice" data-n="${n}" style="padding-left:12px">${n} beads</button>`).join('')}</div>
        <div class="feedback"></div>
        <div class="actions"><button class="btn white small" data-play>🎵 Play my pattern</button><button class="btn white small" data-new>🧱 New core</button><button class="btn big pink" data-go hidden data-primary>Continue ▶</button></div>`;
      talk('Your block is the core. The pattern is core, core, core. How many beads are in your core?');
      $$('[data-n]', after).forEach(b => b.onclick = () => {
        if (+b.dataset.n === core.length) {
          b.classList.add('right'); A.good(++streak); popFX(); coach.mood('celebrate', 1500); setProgress(1);
          const f = $('.feedback', after); f.className = 'feedback show good'; f.textContent = `Yes! Core length = ${core.length}. Every ${core.length} beads, the pattern starts again.`;
          $('[data-go]', after).hidden = false; reveal($('[data-go]', after)); markDone('build'); addXP(10);
          logAttempt({ stage: 'build', level: 'lesson', tag: 'core', prompt: 'How many beads in your core?', answer: core.length + ' beads', given: [b.textContent], firstTry: !after.dataset.miss, tries: after.dataset.miss ? 2 : 1, hints: 0, solution: false, ms: 0, steps: ['Core: ' + C.names(core)], whys: [] });
        } else { b.classList.add('nope'); after.dataset.miss = 1; A.oops(); coach.say('Count the beads between two lines.', 'encourage'); }
      });
      $('[data-play]', after).onclick = async () => { const bs = $$('.string .bead', el); for (const [i, b] of bs.entries()) { b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 220 }); A.note(C.COLORS[core[i % core.length]].note * 2); await sleep(160); } };
      $('[data-new]', after).onclick = () => go('build');
      $('[data-go]', after).onclick = () => go('predict');
      if (G) G.from(after, { y: 20, opacity: 0, duration: .4 }); reveal($('.choices', after));
    };
    coach.say('Make ONE block of beads. Each colour sings a note!', 'talk', false);
  }

  /* ================= LESSON 2: PREDICT (hidden beads) ================= */
  async function predict() {
    renderPath('predict'); tbStage.textContent = 'Predict';
    const core = S.core || (S.core = C.randomCore(3)), k = core.length, my = token;
    const targets = [2 * k + 2, 3 * k + 1, 4 * k + (k > 2 ? 2 : 1)];
    for (let r = 0; r < targets.length; r++) {
      if (!alive(my)) return;
      setProgress(r / targets.length);
      await new Promise(res => {
        const t = targets[r], items = Array.from({ length: t }, (_, i) => core[i % k]), hidden = items.map((_, i) => i).filter(i => i >= 2 * k);
        const v = { kind: 'row', style: 'bead', items, coreLen: k, hidden, target: t - 1, numbers: true };
        const el = card(`<div class="card-head"><p class="kicker">STEP 2 · PREDICT ${r + 1}/3</p><span class="lvl-chip lvl-easy">Beads are hiding!</span></div>
          <div class="qprompt"></div><div class="qvis"></div>
          <div class="choices"></div>
          <div class="tools"><button class="btn small white" data-group>🧺 Group it</button><button class="btn small white" data-count>🔢 Count with me</button></div>
          <div class="feedback"></div><div class="actions"><button class="btn big pink" data-next hidden data-primary>Next ▶</button></div>`);
        $('.qprompt', el).append(promptEl(`What colour is bead ${t}?`));
        const vis = renderVisual(v); $('.qvis', el).append(vis);
        let tries = 0, hints = 0; const whys = [];
        $('[data-group]', el).onclick = () => { hints++; groupVisual(vis); A.whoosh(); coach.say(`Every ${k} beads is one core. Which core is bead ${t} in?`, 'talk'); };
        $('[data-count]', el).onclick = async () => {
          hints++; groupVisual(vis); const cells = $$('.cell', vis); const q = Math.floor((t - 1) / k);
          for (let c = 1; c <= q; c++) { if (!alive(my)) return; const cell = cells[c * k - 1]; cell.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 400 }); A.note(c + 1); A.speak(String(c * k), { rate: 1.1 }); await sleep(700); }
          const left = t - q * k; coach.say(`${q * k} beads make ${q} cores. Then ${left} more: spot ${left} of the core.`, 'talk');
        };
        const fb = $('.feedback', el);
        C.shuffle([...new Set(core)]).forEach((c, i) => {
          const b = h(`<button class="choice"><span class="letter">${LETTERS[i]}</span><span class="sw" style="--c:${hex(c)}"></span>${cn(c)}</button>`);
          b.onclick = async () => {
            if (b.classList.contains('nope') || el.dataset.solved) return;
            tries++;
            if (c === core[(t - 1) % k]) {
              el.dataset.solved = 1; b.classList.add('right'); A.good(++streak); popFX(); coach.mood('celebrate', 1600);
              // reveal hidden beads one by one — the melody continues
              const cells = $$('.cell', vis);
              for (const i of hidden) { if (!alive(my)) return; const bead = $('.bead', cells[i]); bead.className = 'bead'; bead.style.setProperty('--c', hex(items[i])); A.note(C.COLORS[items[i]].note * 2); if (G) G.from(bead, { rotateY: 90, duration: .2 }); await sleep(110); }
              const spot = (t - 1) % k + 1, coreNo = Math.floor((t - 1) / k) + 1;
              fb.className = 'feedback show good'; fb.textContent = `Bead ${t} is spot ${spot} of core ${coreNo} → ${cn(c)}!`;
              talk(fb.textContent); addXP(tries === 1 ? 10 : 5); $('[data-next]', el).hidden = false; reveal($('[data-next]', el));
              logAttempt({ stage: 'predict', level: 'lesson', tag: 'nth', prompt: `What colour is bead ${t}? (core ${C.names(core)})`, answer: cn(c), given: [], firstTry: tries === 1, tries, hints, solution: false, ms: 0, steps: [fb.textContent], whys });
            } else {
              b.classList.add('nope'); streak = 0; A.oops(); groupVisual(vis);
              const w = `Hmm! Group the beads in ${k}s. Bead ${t} is in core ${Math.floor((t - 1) / k) + 1} — which spot?`; whys.push('predict: wrong spot in core');
              fb.className = 'feedback show try'; fb.textContent = '🤔 ' + w; coach.say(w, 'encourage'); reveal(fb);
            }
          };
          $('.choices', el).append(b);
        });
        $('[data-next]', el).onclick = () => { A.whoosh(); res(); };
        if (r === 0) coach.say('Some beads are hiding behind question marks. Can you predict?', 'talk', false);
      });
    }
    if (!alive(my)) return;
    markDone('predict'); setProgress(1);
    go('jump');
  }

  /* ================= LESSON 3: JUMP FAR (division as jumping by cores) ================= */
  async function jump() {
    renderPath('jump'); tbStage.textContent = 'Jump far';
    const core = S.core || (S.core = C.randomCore(3)), k = core.length, my = token;
    const N1 = 100 % k ? 100 : 101, N2 = k * 7;
    setProgress(0);
    await jumpRound(N1, core, my, 1); if (!alive(my)) return;
    setProgress(.5);
    await jumpRound(N2, core, my, 2); if (!alive(my)) return;
    markDone('jump'); go('rule');
  }
  function hopperSVG() { return `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="33" r="24" fill="#2ED47A" stroke="#1B1B2F" stroke-width="4"/><circle cx="22" cy="28" r="7" fill="#fff" stroke="#1B1B2F" stroke-width="3"/><circle cx="38" cy="28" r="7" fill="#fff" stroke="#1B1B2F" stroke-width="3"/><circle cx="23" cy="29" r="3" fill="#1B1B2F"/><circle cx="39" cy="29" r="3" fill="#1B1B2F"/><path d="M22 41 Q30 48 38 41" fill="none" stroke="#1B1B2F" stroke-width="3" stroke-linecap="round"/></svg>`; }
  function jumpRound(N, core, my, part) {
    return new Promise(res => {
      const k = core.length; let pos = 0, cores = 0, jumps = 0;
      const el = card(`<div class="card-head"><p class="kicker">STEP 3 · JUMP FAR ${part}/2</p><span class="lvl-chip lvl-medium">Too far to count!</span></div>
        <div class="qprompt"></div>
        <div class="vis"><div class="row">${core.concat(core).map((c, i) => `<div class="cell">${beadHTML(c)}<small>${i + 1}</small></div>`).join('')}<span class="gap">• • •</span><div class="cell target">${beadHTML(null)}<small>#${N}</small></div></div>
          <div class="track"><div class="line"></div><div class="goal" style="left:100%">${N}</div><div class="hopper" style="left:0%">${hopperSVG()}</div></div></div>
        <div class="counters"><div class="counter">Cores jumped<b data-c>0</b></div><div class="counter">Beads passed<b data-p>0</b></div><div class="counter">Left to go<b data-l>${N}</b></div></div>
        <div class="actions" data-jumps><button class="btn blue" data-j="10">+10 cores (+${10 * k})</button><button class="btn green" data-j="1">+1 core (+${k})</button></div>
        <div class="leftovers" aria-live="polite"></div>
        <div class="feedback"></div><div class="choices" hidden></div>
        <div class="actions"><button class="btn big pink" data-next hidden data-primary>Continue ▶</button></div>`);
      $('.qprompt', el).append(promptEl(part === 1 ? `Bead ${N}? Jump by whole cores to get close!` : `Now bead ${N}. Jump by cores again!`));
      const track = $('.track', el), hop = $('.hopper', el), fb = $('.feedback', el);
      for (let c = 1; c * k <= N; c++) {
        const ten = c % 10 === 0; if (N / k > 40 && !ten && c % 2) continue;
        track.append(h(`<div class="tick ${ten ? 'ten' : ''}" style="left:${c * k / N * 100}%"></div>`));
        if (ten) track.append(h(`<div class="lab" style="left:${c * k / N * 100}%">${c * k}</div>`));
      }
      const upd = () => { $('[data-c]', el).textContent = cores; $('[data-p]', el).textContent = pos; $('[data-l]', el).textContent = N - pos; hop.style.left = pos / N * 100 + '%'; };
      const leftoverZone = $('.leftovers', el);
      const finishJumps = () => {
        $('[data-jumps]', el).hidden = true;
        const r = N - pos;
        if (r > 0) {
          coach.say(`Only ${r} left — less than a core! Step bead by bead.`, 'talk');
          leftoverZone.innerHTML = `<b style="font-size:1.2rem">Leftover:</b>`; reveal(leftoverZone);
          const step = h(`<button class="btn pink" data-primary>Step +1 bead 👣</button>`); leftoverZone.append(step);
          let s = 0;
          step.onclick = () => {
            s++; pos++; upd(); A.note(C.COLORS[core[s - 1]].note * 2);
            const b = h(`<div class="cell">${beadHTML(s === r ? null : core[s - 1])}<small>spot ${s}</small></div>`); leftoverZone.insertBefore(b, step);
            if (G) G.from(b, { scale: 0, duration: .3, ease: 'back.out(2)' });
            if (s === r) { step.remove(); ask(r); }
          };
        } else {
          coach.say(`No leftover! You landed exactly at the END of core ${cores}.`, 'celebrate');
          leftoverZone.innerHTML = `<b style="font-size:1.25rem">Leftover: 0 — you finished core ${cores} exactly!</b>`;
          ask(0);
        }
      };
      const ask = r => {
        const ans = r ? core[r - 1] : core[k - 1];
        fb.className = 'feedback show hint';
        fb.textContent = r ? `${N} = ${cores} cores × ${k} + ${r} leftover. So bead ${N} is spot ${r} of the core. Which colour?` : `${N} = ${cores} cores × ${k} + 0. Bead ${N} is the LAST bead of a core. Which colour?`;
        talk(fb.textContent);
        const ch = $('.choices', el); ch.hidden = false; reveal(ch); let tries = 0;
        C.shuffle([...new Set(core)]).forEach((c, i) => {
          const b = h(`<button class="choice"><span class="letter">${LETTERS[i]}</span><span class="sw" style="--c:${hex(c)}"></span>${cn(c)}</button>`);
          b.onclick = () => {
            if (b.classList.contains('nope') || el.dataset.solved) return; tries++;
            if (c === ans) {
              el.dataset.solved = 1; b.classList.add('right'); A.good(++streak); popFX(part === 1 ? 'BEAD ' + N + '!' : 'NAILED IT!'); confetti(70); coach.mood('celebrate', 1800);
              const last = $('.cell.target .bead', el); last.className = 'bead'; last.style.setProperty('--c', hex(ans));
              const lz = $$('.leftovers .bead.q', el)[0]; if (lz) { lz.className = 'bead'; lz.style.setProperty('--c', hex(ans)); }
              fb.className = 'feedback show good';
              fb.innerHTML = r ? `<b>${N} ÷ ${k} = ${cores} leftover ${r}</b> → spot ${r} → ${cn(ans)}. You did it in ${jumps} jumps instead of counting ${N} beads!` : `<b>${N} ÷ ${k} = ${cores} leftover 0</b> → end of a core → LAST bead → ${cn(ans)}.`;
              talk(fb.textContent); addXP(tries === 1 ? 15 : 8);
              $('[data-next]', el).hidden = false; reveal($('[data-next]', el));
              logAttempt({ stage: 'jump', level: 'lesson', tag: r ? 'nth' : 'rem0', prompt: `Jump machine: bead ${N}, core ${C.names(core)}`, answer: cn(ans), given: [], firstTry: tries === 1, tries, hints: 0, solution: false, ms: 0, steps: [fb.textContent], whys: [] });
            } else {
              b.classList.add('nope'); A.oops(); streak = 0;
              const w = r ? (c === core[k - 1] ? 'The LAST bead only comes when the leftover is 0.' : `Leftover ${r} → count ${r} into the core from the start.`) : 'Leftover 0 means you just finished a core — so it is the last bead!';
              fb.className = 'feedback show try'; fb.textContent = '🤔 ' + w; coach.say(w, 'encourage'); reveal(fb);
            }
          };
          ch.append(b);
        });
      };
      $$('[data-j]', el).forEach(b => b.onclick = () => {
        const n = +b.dataset.j, d = n * k;
        if (pos + d > N) { A.oops(); b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 300 }); coach.say(`Whoa! That jumps past ${N}. Try a smaller jump.`, 'encourage'); return; }
        pos += d; cores += n; jumps++; upd(); A.note(Math.min(jumps + 1, 10)); A.pop();
        if (G) G.fromTo(hop, { y: 0 }, { y: -44, duration: .27, yoyo: true, repeat: 1, ease: 'power2.out' });
        if (N - pos < k) setTimeout(finishJumps, 600);
        else if (N - pos < 10 * k) $('[data-j="10"]', el).disabled = true;
      });
      if (N < 10 * k) $('[data-j="10"]', el).disabled = true;
      $('[data-next]', el).onclick = () => { A.whoosh(); res(); };
      coach.say(part === 1 ? `Counting to ${N} takes forever. Jump by whole cores instead!` : 'One more! Watch what happens at the end.', 'talk', false);
    });
  }

  /* ================= LESSON 4: NAME THE RULE + step-wise checks ================= */
  async function rule() {
    renderPath('rule'); tbStage.textContent = 'Name the rule'; setProgress(0);
    const core = S.core || (S.core = C.randomCore(3)), k = core.length, my = token;
    const n0 = 100 % k ? 100 : 101, q0 = Math.floor(n0 / k), r0 = n0 % k;
    await new Promise(res => {
      const el = card(`<div class="card-head"><p class="kicker">STEP 4 · NAME THE RULE</p><span class="lvl-chip lvl-medium">The Leftover Rule</span></div>
        <h2 class="big-title" style="font-size:clamp(2rem,6vw,3.4rem);text-align:center">THE LEFTOVER RULE</h2>
        <div class="steps" data-rs></div>
        <div class="actions"><button class="btn big blue" data-step data-primary>Show step 1 ▶</button><button class="btn big pink" data-next hidden>Try it ▶</button></div>`);
      const RS = [
        `<span class="eqn"><span class="box">Position</span> ÷ <span class="box">core length</span></span> &nbsp; e.g. ${n0} ÷ ${k}`,
        `= full cores + <b>LEFTOVER</b> &nbsp; → ${q0} cores, leftover ${r0}`,
        `The leftover is the spot in the core → spot ${r0} = ${beadHTML(core[r0 - 1]).replace('class="bead', 'style="display:inline-block;vertical-align:middle;--bs:34px;--c:' + hex(core[r0 - 1]) + '" class="bead')} ${cn(core[r0 - 1])}`,
        `Leftover <b>0</b> → you finished a core → the <b>LAST</b> one!`
      ];
      const SAY = [`Position divided by core length.`, `That gives full cores, and a leftover.`, `The leftover tells you the spot in the core.`, `Leftover zero means the last one in the core.`];
      let i = 0; const box = $('[data-rs]', el), btn = $('[data-step]', el);
      btn.onclick = () => {
        const st = h(`<div class="step rule" style="text-align:left;background:${['#fff', '#FFF4CC', '#DFF9EA', '#FFE8F0'][i]}"><b class="n">${i + 1}</b><span>${RS[i]}</span></div>`);
        box.append(st); if (G) G.from(st, { x: -40, opacity: 0, duration: .4, ease: 'back.out(2)' }); reveal(btn);
        A.note(i * 2 + 1); talk(SAY[i]); i++; setProgress(i / 8);
        if (i >= RS.length) { btn.hidden = true; $('[data-next]', el).hidden = false; popFX('RULE!'); coach.mood('celebrate', 1500); }
        else btn.textContent = `Show step ${i + 1} ▶`;
      };
      $('[data-next]', el).onclick = () => { A.whoosh(); res(); };
      coach.say('You discovered it. Now let us give it a name!', 'talk', false);
    });
    // three 2-step checks: first the leftover, then the colour (step-wise decomposition)
    const ns = [C.rnd(31, 59), k * C.rnd(12, 20), C.rnd(61, 99)].map((n, j) => j !== 1 && n % k === 0 ? n + 1 : n);
    for (let j = 0; j < ns.length; j++) {
      if (!alive(my)) return;
      await twoStep(ns[j], core, j, my); setProgress((4 + j + 1) / 8);
    }
    if (!alive(my)) return;
    markDone('rule'); setProgress(1);
    const el = card(`<div class="center"><p class="kicker">LESSONS DONE</p><h2 class="big-title">RULE MASTER! 📜</h2>
      <p class="prompt" style="text-align:center">Now the practice rounds: <b>Easy → Medium → Hard → Boss</b>. Each one pushes a bit further.</p>
      <div class="actions"><button class="btn big pink" data-primary>Start Easy ▶</button></div></div>`);
    A.win(); confetti(); coach.say('Now practice makes it stick. Easy round first!', 'celebrate');
    $('[data-primary]', el).onclick = () => go('easy');
  }
  function twoStep(n, core, j, my) {
    return new Promise(res => {
      const k = core.length, r = n % k, ans = r ? core[r - 1] : core[k - 1];
      const el = card(`<div class="card-head"><p class="kicker">USE THE RULE ${j + 1}/3</p><span class="lvl-chip lvl-medium">Step by step</span></div>
        <div class="qprompt"></div>
        <div class="vis"><div class="row">${core.map((c, i) => `<div class="cell">${beadHTML(c)}<small>spot ${i + 1}</small></div>`).join('')}<span class="gap">core of ${k}</span></div></div>
        <div class="step" style="margin-bottom:10px"><b class="n">1</b><span>${n} ÷ ${k} → what is the LEFTOVER?</span></div>
        <div class="choices" data-s1></div>
        <div class="step" data-s2 hidden style="margin:14px 0 10px"><b class="n">2</b><span>Leftover ${r} → which colour?</span></div>
        <div class="choices" data-c2 hidden></div>
        <div class="feedback"></div><div class="actions"><button class="btn big pink" data-next hidden data-primary>Next ▶</button></div>`);
      $('.qprompt', el).append(promptEl(`Your core again. What colour is bead ${n}?`));
      const fb = $('.feedback', el); let tries = 0; const whys = [];
      for (let v = 0; v < k; v++) {
        const b = h(`<button class="choice" style="padding-left:12px">leftover ${v}</button>`);
        b.onclick = () => {
          if (b.classList.contains('nope') || el.dataset.s1) return; tries++;
          if (v === r) {
            el.dataset.s1 = 1; b.classList.add('right'); A.good(++streak);
            fb.className = 'feedback show good'; fb.textContent = `${n} = ${Math.floor(n / k)} × ${k} + ${r}. Leftover ${r}!`;
            talk(fb.textContent + (r ? '' : ' Zero means the last spot.'));
            $('[data-s2]', el).hidden = false; $('[data-c2]', el).hidden = false; reveal($('[data-c2]', el));
          } else {
            b.classList.add('nope'); A.oops(); streak = 0; whys.push('rule: leftover miscalculated');
            const w = `Find the biggest number in the ${k} times table up to ${n}. What is left?`;
            fb.className = 'feedback show try'; fb.textContent = '🤔 ' + w; coach.say(w, 'encourage'); reveal(fb);
          }
        };
        $('[data-s1]', el).append(b);
      }
      [...new Set(core)].forEach((c, i) => {
        const b = h(`<button class="choice"><span class="letter">${LETTERS[i]}</span><span class="sw" style="--c:${hex(c)}"></span>${cn(c)}</button>`);
        b.onclick = () => {
          if (b.classList.contains('nope') || el.dataset.done) return; tries++;
          if (c === ans) {
            el.dataset.done = 1; b.classList.add('right'); A.good(++streak); popFX(); coach.mood('celebrate', 1500); addXP(tries === 2 ? 12 : 6);
            fb.className = 'feedback show good'; fb.textContent = r ? `Spot ${r} → ${cn(ans)}. Rule used!` : `Leftover 0 → LAST spot → ${cn(ans)}. Tricky one — nailed it!`;
            talk(fb.textContent); $('[data-next]', el).hidden = false; reveal($('[data-next]', el));
            logAttempt({ stage: 'rule', level: 'lesson', tag: r ? 'nth' : 'rem0', prompt: `Two-step: bead ${n}, core ${C.names(core)}`, answer: `leftover ${r} → ${cn(ans)}`, given: [], firstTry: tries === 2, tries: tries - 1, hints: 0, solution: false, ms: 0, steps: [`${n} = ${Math.floor(n / k)} × ${k} + ${r}`, fb.textContent], whys });
          } else {
            b.classList.add('nope'); A.oops(); streak = 0;
            const w = r ? `Leftover ${r} → count ${r} spot${r > 1 ? 's' : ''} into the core.` : 'Leftover 0 → the LAST spot of the core.'; whys.push('rule: wrong spot from leftover');
            fb.className = 'feedback show try'; fb.textContent = '🤔 ' + w; coach.say(w, 'encourage'); reveal(fb);
          }
        };
        $('[data-c2]', el).append(b);
      });
      $('[data-next]', el).onclick = () => { A.whoosh(); res(); };
    });
  }

  /* ================= PRACTICE ROUNDS ================= */
  const LVL = { easy: 'EASY', medium: 'MEDIUM', hard: 'HARD', boss: 'BOSS', mix: 'MASTERY MIX', review: 'FIX-IT REVIEW' };
  function weakTags() { return Object.entries(S.tags).filter(([, t]) => t.total && (t.total - t.first) / t.total >= .34).sort((a, b) => (b[1].total - b[1].first) / b[1].total - (a[1].total - a[1].first) / a[1].total).map(([k]) => k); }
  function makeRound(level) {
    if (level === 'boss') return C.shuffle(C.BOSS).slice(0, 6).map(f => Object.assign({ level: 'boss' }, f()));
    let pool = level === 'mix' ? C.TEMPLATES : level === 'review' ? C.TEMPLATES.filter(t => weakTags().includes(t.tag)) : C.TEMPLATES.filter(t => t.level === level);
    if (!pool.length) pool = C.TEMPLATES;
    const n = level === 'mix' || level === 'review' ? 8 : 6, out = []; let bag = [];
    while (out.length < n) { if (!bag.length) bag = C.shuffle(pool); out.push(bag.pop()); }
    return out.map(t => Object.assign({ tag: t.tag, level: t.level, title: t.title }, t.gen()));
  }
  async function practice(level) {
    renderPath(level); tbStage.textContent = LVL[level] + ' round';
    const qs = makeRound(level), my = token, res = [];
    let jamDue = false;
    if (level === 'boss') { await bossIntro(my); if (!alive(my)) return; }
    for (let i = 0; i < qs.length; i++) {
      if (!alive(my)) return;
      setProgress(i / qs.length);
      const dots = qs.map((_, j) => `<b class="${j < i ? (res[j].firstTry ? 'ok' : 'meh') : j === i ? 'cur' : ''}"></b>`).join('');
      const r = await askQuestion(qs[i], { label: `${LVL[level]} · ${i + 1}/${qs.length}${qs[i].title ? ' · ' + qs[i].title : ''}`, chip: level, level, stage: level, dots });
      res.push(r);
      if (streak > 0 && streak % 5 === 0) jamDue = true;
      if (jamDue && alive(my)) { jamDue = false; await jam(); }
    }
    if (!alive(my)) return;
    setProgress(1);
    const first = res.filter(r => r.firstTry).length, starsN = first >= qs.length - 1 ? 3 : first >= qs.length / 2 ? 2 : 1;
    S.best[level] = Math.max(S.best[level] || 0, starsN);
    if (STAGES.some(s => s.id === level)) markDone(level);
    save();
    if (level === 'boss') return go('finish');
    const nxt = ['easy', 'medium', 'hard'].includes(level) ? nextStage(level) : null;
    A.win(); confetti(); popFX(starsN === 3 ? 'LEVEL UP!' : 'ROUND DONE!');
    const el = card(`<div class="center"><p class="kicker">${LVL[level]} ROUND COMPLETE</p>
      <div class="stars" aria-label="${starsN} stars">${'⭐'.repeat(starsN)}${'☆'.repeat(3 - starsN)}</div>
      <div class="stat-grid"><div class="stat"><b>${first}/${qs.length}</b>first try</div><div class="stat"><b>${res.reduce((s, r) => s + r.hints, 0)}</b>hints used</div><div class="stat"><b>${S.xp}</b>total ⭐</div></div>
      <p class="prompt" style="text-align:center">${starsN === 3 ? 'Super sharp! Ready for the next level.' : 'Every mistake taught your brain something. Replay for new numbers, or push on!'}</p>
      <div class="actions">${nxt ? `<button class="btn big pink" data-primary data-n>${nxt === 'finish' ? 'Finish ▶' : 'Next: ' + LVL[nxt] + ' ▶'}</button>` : ''}
        <button class="btn ${nxt ? 'white' : 'big pink'}" data-again ${nxt ? '' : 'data-primary'}>🔁 New ${LVL[level]} round</button>
        ${nxt ? '' : '<button class="btn white" data-fin>Back to trophies 🏆</button>'}</div></div>`);
    coach.say(starsN === 3 ? 'Three stars! Level up!' : 'Round done! Want new numbers or the next level?', 'celebrate');
    const n = $('[data-n]', el); if (n) n.onclick = () => go(nxt);
    $('[data-again]', el).onclick = () => go(level, true);
    const f = $('[data-fin]', el); if (f) f.onclick = () => go('finish');
  }
  function bossIntro(my) {
    return new Promise(res => {
      const el = card(`<div class="center"><div style="font-size:5rem">👑</div><p class="kicker">FINAL CHALLENGE</p><h2 class="big-title">BOSS BATTLE</h2>
        <p class="prompt" style="text-align:center">6 contest-style puzzles. Double stars! Use your Leftover Rule.</p>
        <div class="actions"><button class="btn big purple" data-primary>FIGHT! ⚔️</button></div></div>`);
      coach.say('Boss battle! Double stars for every win.', 'dance');
      $('[data-primary]', el).onclick = () => { A.win(); res(); };
    });
  }
  function jam() {
    return new Promise(res => {
      const m = $('#jamModal'); m.classList.add('open'); popFX('JAM BREAK!'); coach.mood('dance');
      const pads = $('.jam', m); pads.innerHTML = '';
      ['#FF4F5E', '#FFC93C', '#3DA5FF', '#2ED47A', '#9B6BFF', '#FF8A3D'].forEach((c, i) => {
        const b = h(`<button style="background:${c}" aria-label="jam pad ${i + 1}">♪</button>`);
        b.onpointerdown = () => { A.note(i + 2, '8n'); b.animate([{ transform: 'scale(1)' }, { transform: 'scale(.9)' }, { transform: 'scale(1)' }], { duration: 200 }); };
        pads.append(b);
      });
      $('[data-core]', m).onclick = async () => { const core = S.core || ['r', 'b']; for (let i = 0; i < core.length * 3; i++) { A.note(C.COLORS[core[i % core.length]].note * 2); await sleep(180); } };
      $('[data-close]', m).onclick = () => { m.classList.remove('open'); coach.mood('happy'); res(); };
      $('[data-close]', m).focus();
    });
  }

  /* ================= FINISH ================= */
  function finish() {
    renderPath(); tbStage.textContent = 'Trophies'; setProgress(1);
    const total = S.log.filter(l => l.level !== 'warm').length, first = S.log.filter(l => l.level !== 'warm' && l.firstTry).length;
    const weak = weakTags();
    const el = card(`<div class="center"><p class="kicker">WORLD 1 COMPLETE</p><h2 class="big-title">REPEAT MASTER! 🏆</h2>
      <div style="max-width:220px;margin:0 auto">${loopySVG()}</div>
      <div class="stat-grid"><div class="stat"><b>${S.xp}</b>stars earned</div><div class="stat"><b>${first}/${total}</b>first-try answers</div><div class="stat"><b>🔥 ${S.streak.count}</b>day streak</div>
        <div class="stat"><b>${['easy', 'medium', 'hard', 'boss'].map(l => S.best[l] || 0).reduce((a, b) => a + b, 0)}/12</b>level stars</div></div>
      <p class="prompt" style="text-align:center">You can find <b>any</b> bead, letter, day or turn — even number 2026 — with one division.</p>
      <div class="actions">
        <button class="btn big pink" data-primary data-mix>Mastery Mix ▶</button>
        ${weak.length ? '<button class="btn big" data-review>🛠️ Fix-it Review</button>' : ''}
        <a class="btn blue" href="../app2-grow/">Next World: Growing Patterns ▶</a>
      </div>
      <p style="margin-top:14px;color:var(--muted)">Mastery Mix gives endless new rounds from every level. Fix-it Review brings back the ones that were tricky.</p></div>`);
    const big = $('.stage .loopy'); paintStripes(big, S.core); big.setAttribute('class', 'loopy mood-dance');
    A.win(); confetti(200); popFX('CHAMPION!');
    coach.say('You beat the Boss! You are a Repeat Master!', 'celebrate');
    $('[data-mix]', el).onclick = () => go('mix');
    const rv = $('[data-review]', el); if (rv) rv.onclick = () => go('review');
  }

  /* ================= TEACHER VIEW ================= */
  const teacher = $('#teacher');
  function openTeacher(tab = 'overview') {
    teacher.classList.add('open'); A.stopSpeak();
    $$('.tabs button', teacher).forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    const body = $('.wrap', teacher);
    const L = S.log, real = L.filter(l => l.level !== 'warm');
    const fmt = ms => { const m = Math.round(ms / 60000); return m < 60 ? m + ' min' : (m / 60).toFixed(1) + ' h'; };
    if (tab === 'overview') {
      const first = real.filter(l => l.firstTry).length, hints = real.reduce((s, l) => s + (l.hints || 0), 0), sols = real.filter(l => l.solution).length;
      const rows = Object.entries(S.tags).map(([k, t]) => {
        const acc = t.total ? Math.round(t.first / t.total * 100) : 0;
        const status = t.total >= 3 && acc >= 80 ? '<span class="ok">✔ Mastered</span>' : acc < 60 ? '<span class="no">⚠ Needs revision</span>' : 'Practising';
        return `<tr><td>${esc(C.TAGS[k] || k)}</td><td>${t.total}</td><td>${acc}%</td><td>${t.wrong}</td><td>${t.hints}</td><td>${status}</td></tr>`;
      }).join('');
      const mist = Object.entries(S.mistakes).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([m, c]) => `<li><b>${c}×</b> ${esc(m)}</li>`).join('');
      body.innerHTML = `<h2>Progress overview</h2>
        <div class="cards"><div><b>${real.length}</b>questions attempted</div><div><b>${real.length ? Math.round(first / real.length * 100) : 0}%</b>correct first try</div><div><b>${hints}</b>hints used</div><div><b>${sols}</b>worked solutions opened</div><div><b>${fmt(S.timeMs)}</b>time in app</div><div><b>${S.xp}</b>stars (XP)</div></div>
        <h3>Stages</h3><p>${STAGES.map(s => `<span class="pill">${S.done[s.id] ? '✔' : '○'} ${s.name}${S.best[s.id] ? ' ' + '★'.repeat(S.best[s.id]) : ''}</span>`).join(' ')} <span class="pill">${S.warmDone ? '✔' : '○'} Warm-up</span></p>
        <p>Student's own core: <b>${S.core ? esc(C.names(S.core)) : '—'}</b></p>
        <h3>Concepts</h3><table><tr><th>Concept</th><th>Attempts</th><th>First-try</th><th>Wrong tries</th><th>Hints</th><th>Status</th></tr>${rows || '<tr><td colspan="6">No attempts yet.</td></tr>'}</table>
        <h3 style="margin-top:16px">Common mistakes & misconceptions</h3><ul>${mist || '<li>None recorded yet.</li>'}</ul>
        <h3>Recommendation</h3><p>${weakTags().length ? 'Revise: ' + weakTags().map(t => esc(C.TAGS[t] || t)).join(', ') + '. Use the Fix-it Review round, then a Mastery Mix.' : 'On track. Continue to the next level or play Mastery Mix for spaced practice.'}</p>`;
    } else if (tab === 'attempts') {
      body.innerHTML = `<h2>Every attempt (newest first)</h2><table><tr><th>When</th><th>Stage</th><th>Question</th><th>Correct answer</th><th>Student tries</th><th>Result</th><th>Hints / solution</th><th>Time</th><th>Working</th></tr>
        ${L.slice().reverse().map(l => `<tr><td>${new Date(l.when).toLocaleString()}</td><td>${esc(l.stage)}<br><span class="pill">${esc(l.level)}</span></td><td>${esc(l.prompt)}</td><td>${esc(l.answer)}</td><td>${esc((l.given || []).join(' → ') || '—')}</td>
        <td class="${l.firstTry ? 'ok' : 'no'}">${l.firstTry ? '✔ first try' : '✘ ' + l.tries + ' tries'}</td><td>${l.hints || 0}${l.solution ? ' / solution viewed' : ''}</td><td>${l.ms ? Math.round(l.ms / 1000) + ' s' : '—'}</td><td>${(l.steps || []).map(esc).join('<br>')}${(l.whys || []).length ? '<br><i>Feedback given: ' + l.whys.map(esc).join(' | ') + '</i>' : ''}</td></tr>`).join('') || '<tr><td colspan="9">No attempts yet.</td></tr>'}</table>`;
    } else {
      const ex = C.TEMPLATES.map(t => { const q = t.gen(); const ans = q.choices.find(c => c.value === q.answer).label; return `<div class="sol"><h4>${esc(t.title)} <span class="pill">${t.level}</span><span class="pill">${esc(C.TAGS[t.tag])}</span></h4><p><b>Example:</b> ${esc(q.prompt)}<br><b>Answer:</b> ${esc(ans)}</p><ol>${q.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p><b>Hints given to student:</b> ${q.hints.map(esc).join(' → ')}</p></div>`; }).join('');
      const boss = C.BOSS.map((f, i) => { const q = f(); const ans = q.choices.find(c => c.value === q.answer).label; return `<div class="sol"><h4>Boss ${i + 1} <span class="pill">${esc(C.TAGS[q.tag])}</span></h4><p>${esc(q.prompt)}<br><b>Choices:</b> ${q.choices.map(c => esc(c.label)).join(' · ')}<br><b>Answer:</b> ${esc(ans)}</p><ol>${q.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>`; }).join('');
      body.innerHTML = `<h2>Solutions & teaching notes</h2>
        <p><b>Big idea:</b> a repeating pattern is a <i>core</i> repeated. The n-th term is found by n ÷ (core length): the remainder is the position in the core; remainder 0 means the last item. Practice questions are generated fresh each round (new numbers), so each type below shows a sample with its full worked solution. Boss questions are fixed contest-style originals.</p>
        <p><b>Lesson sequence:</b> Warm-up (Next! · Echo Beat · Bug Hunt) → Build a core (concrete) → Predict hidden beads (pictorial grouping) → Jump machine (division as jumping whole cores; remainder as leftover steps) → Name the Leftover Rule (abstract) → two-step checks → Easy / Medium / Hard / Boss.</p>
        <button class="btn small" onclick="window.print()">🖨️ Print</button>
        <h3>Question types (${C.TEMPLATES.length})</h3>${ex}<h3>Boss bank (${C.BOSS.length})</h3>${boss}`;
    }
  }
  $$('.tabs button', teacher).forEach(b => b.onclick = () => openTeacher(b.dataset.tab));
  $('[data-tclose]', teacher).onclick = () => { teacher.classList.remove('open'); if (location.hash === '#teacher') history.replaceState(null, '', location.pathname); };
  $('[data-treset]', teacher).onclick = () => { if (confirm('Reset ALL student progress for App 1? This cannot be undone.')) { localStorage.removeItem(KEY); S = fresh(); save(); updateStats(); openTeacher('overview'); } };

  /* ================= router ================= */
  const SCREENS = { splash, warm, map, build, predict, jump, rule, finish, easy: () => practice('easy'), medium: () => practice('medium'), hard: () => practice('hard'), boss: () => practice('boss'), mix: () => practice('mix'), review: () => practice('review') };
  function go(id) {
    token++; A.stopSpeak(); coach.stopTalk(); closeMenu();
    (SCREENS[id] || splash)();
  }

  /* ================= top bar + menu ================= */
  const menu = $('#menu');
  function closeMenu() { menu.classList.remove('open'); $('#btnMenu').setAttribute('aria-expanded', 'false'); }
  $('#btnMenu').onclick = () => { const o = !menu.classList.contains('open'); menu.classList.toggle('open', o); $('#btnMenu').setAttribute('aria-expanded', String(o)); A.click(); };
  document.addEventListener('click', e => { if (menu.classList.contains('open') && !menu.contains(e.target) && e.target !== $('#btnMenu')) closeMenu(); });
  const sw = (id, get, set) => { const b = $(id); const paint = () => b.setAttribute('aria-checked', String(get())); paint(); b.onclick = () => { set(!get()); paint(); syncMusic(); }; };
  sw('#swSfx', () => A.state.sfx, v => A.setSfx(v));
  sw('#swVoice', () => A.state.voice, v => A.setVoice(v));
  sw('#swFocus', () => document.body.classList.contains('focus'), v => document.body.classList.toggle('focus', v));
  $('#vol').value = A.state.vol; $('#vol').oninput = e => A.setVol(+e.target.value);
  function syncMusic() { $('#btnMusic').setAttribute('aria-pressed', String(A.state.music)); $('#btnMusic .eq').classList.toggle('off', !A.state.music); }
  $('#btnMusic').onclick = async () => { await A.start(); A.setMusic(!A.state.music); syncMusic(); };
  $('#mMap').onclick = () => go('map');
  $('#mHome').onclick = () => go('splash');
  $('#mTeacher').onclick = () => { closeMenu(); openTeacher(); };
  syncMusic();
  // first interaction anywhere unlocks audio (browsers require a gesture)
  document.addEventListener('pointerdown', () => A.start(), { once: true });
  // keyboard: 1–5 / A–E answer, Enter = primary action
  document.addEventListener('keydown', e => {
    if (teacher.classList.contains('open') || e.target.matches('input,textarea')) return;
    const k = e.key.toUpperCase(), idx = '12345'.indexOf(k) >= 0 ? '12345'.indexOf(k) : 'ABCDE'.indexOf(k);
    if (idx >= 0 && k.length === 1) { const ch = $$('.stage .choices:not([hidden]) .choice:not(.nope):not([disabled])'); const all = $$('.stage .choices:not([hidden]) .choice'); if (all[idx] && ch.includes(all[idx])) all[idx].click(); }
    if (e.key === 'Enter' && e.target === document.body) { const p = $$('.stage [data-primary]').filter(b => !b.hidden && !b.disabled).pop(); if (p) p.click(); }
    if (e.key === 'Escape') { closeMenu(); if ($('#jamModal').classList.contains('open')) $('#jamModal [data-close]').click(); }
  });

  window.PQApp = { go, state: () => S }; // handy for teachers jumping to a screen from the console
  coach.init(); updateStats();
  if (location.hash === '#teacher') openTeacher();
  go('splash');
})();
