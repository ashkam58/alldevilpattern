/* Pattern Quest · App 3 — Number Grids: Five Dream Nights
   Flow: Splash → Warm-up (3 games) → Dream map → Night 1–5 (Guess → Lab → No counting → Name the rule → Use it → Checks)
         → Easy → Medium → Hard → Boss → Finish (+ Music Studio, endless Mastery Mix & Fix-it Review). Teacher view is separate. */
(function () {
  const C = window.PQContent, A = window.PQAudio, G = window.gsap || null;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reveal = el => setTimeout(() => el && el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const bump = el => el && el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 380 });

  /* ================= persistence ================= */
  const KEY = 'pq-app3';
  const fresh = () => ({ xp: 0, done: {}, warmDone: false, guesses: {}, log: [], tags: {}, streak: { count: 0, last: null, shields: 0 }, best: {}, timeMs: 0, mistakes: {} });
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
    ...C.NIGHTS.map((n, i) => ({ id: n.id, icon: n.icon, name: 'Night ' + (i + 1) })),
    { id: 'easy', icon: '🟢', name: 'Easy' }, { id: 'medium', icon: '🟡', name: 'Medium' }, { id: 'hard', icon: '🔴', name: 'Hard' }, { id: 'boss', icon: '👑', name: 'Boss' }
  ];
  const nextStage = id => { const i = STAGES.findIndex(s => s.id === id); return i >= 0 && i < STAGES.length - 1 ? STAGES[i + 1].id : 'finish'; };
  const firstOpen = () => (STAGES.find(s => !S.done[s.id]) || { id: 'finish' }).id;
  const nightsDone = () => C.NIGHTS.filter(n => S.done[n.id]).length;

  /* ================= DOM refs ================= */
  const stage = $('#stage'), pathEl = $('#path'), bar = $('#tbBar'), tbStage = $('#tbStage');
  let token = 0; const alive = t => t === token;

  function setProgress(f) { bar.style.width = Math.max(0, Math.min(1, f)) * 100 + '%'; }
  function updateStats() { $('#tbXP').textContent = '⭐ ' + S.xp; $('#tbStreak').textContent = '🔥 ' + S.streak.count; }
  function addXP(n) { S.xp += n; save(); updateStats(); bump($('#tbXP')); }
  function markDone(id) { if (!S.done[id]) { S.done[id] = true; if (S.streak.shields < 2) S.streak.shields++; save(); } renderPath(id); coach.grow(); }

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

  /* ================= mascot "Griddle" — a waffle who gets a berry in a pocket for every night completed ================= */
  const MOUTH = {
    happy: 'M84 150 Q100 166 116 150 Q100 157 84 150Z', talk: 'M88 146 Q100 170 112 146 Q100 140 88 146Z', closed: 'M88 152 Q100 159 112 152 Q100 155 88 152Z',
    celebrate: 'M80 144 Q100 178 120 144 Q100 138 80 144Z', encourage: 'M88 152 Q100 163 112 152 Q100 156 88 152Z', dance: 'M82 148 Q100 172 118 148 Q100 142 82 148Z'
  };
  function griddleSVG() {
    const ink = '#1B1B2F', grown = nightsDone(), BERRY = ['#FF4F8B', '#3DA5FF', '#2ED47A', '#8A5CFF', '#FF4F5E'];
    const arm = d => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F0A23C" stroke-width="6" stroke-linecap="round"/>`;
    const eye = x => `<g class="m-eye"><ellipse cx="${x}" cy="128" rx="13" ry="15" fill="#fff" stroke="${ink}" stroke-width="4.5"/><circle cx="${x + 2}" cy="131" r="6.5" fill="${ink}"/><circle cx="${x + 4.5}" cy="126" r="2.6" fill="#fff"/></g>`;
    const pockets = [0, 1, 2, 3, 4].map(i => `<rect x="${46 + i * 22.4}" y="78" width="18" height="20" rx="4" fill="#D9822B" stroke="${ink}" stroke-width="3"/>`).join('');
    const low = [0, 1, 2, 3, 4].map(i => `<rect x="${46 + i * 22.4}" y="174" width="18" height="12" rx="3" fill="#E39A3F" stroke="${ink}" stroke-width="2.5" opacity=".75"/>`).join('');
    const berries = BERRY.map((c, i) => `<g class="m-leaf ${i >= grown ? 'off' : ''}"><circle cx="${55 + i * 22.4}" cy="88" r="9.5" fill="${c}" stroke="${ink}" stroke-width="3.5"/><circle cx="${52 + i * 22.4}" cy="85" r="2.6" fill="#fff"/></g>`).join('');
    return `<svg class="mascot" viewBox="0 0 200 222" role="img" aria-label="Griddle the waffle, your grid buddy">
      <ellipse cx="100" cy="215" rx="58" ry="7" fill="rgba(27,27,47,.18)"/>
      <g class="m-all">
        <ellipse cx="78" cy="207" rx="18" ry="9" fill="#FF4F8B" stroke="${ink}" stroke-width="4.5"/><ellipse cx="122" cy="207" rx="18" ry="9" fill="#FF4F8B" stroke="${ink}" stroke-width="4.5"/>
        <g class="m-arm m-arm-l">${arm('M40 140 Q20 146 14 168')}</g><g class="m-arm m-arm-r">${arm('M160 140 Q180 146 186 168')}</g>
        <rect x="34" y="48" width="132" height="152" rx="26" fill="#F7B64A" stroke="${ink}" stroke-width="5.5"/>
        ${pockets}${low}
        <path d="M38 64 Q36 44 60 46 L140 46 Q164 44 162 64 Q156 76 148 66 Q142 58 136 66 Q130 78 122 66 Q112 56 100 64 Q88 72 80 62 Q70 56 64 66 Q52 78 38 64Z" fill="#B5591C" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M54 53 Q80 50 104 52" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5" fill="none"/>
        ${berries}
        <path d="M78 34 L118 28 L126 46 L86 53Z" fill="#FFE36B" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>
        <g class="m-flower ${grown < 5 ? 'off' : ''}"><path d="M80 36 Q74 18 94 18 Q100 4 112 16 Q128 18 120 34 Q102 44 80 36Z" fill="#fff" stroke="${ink}" stroke-width="4"/><circle cx="103" cy="11" r="8" fill="#FF4F5E" stroke="${ink}" stroke-width="3.5"/></g>
        ${eye(78)}${eye(122)}
        <ellipse cx="57" cy="150" rx="9" ry="6" fill="#FF7BAC" opacity=".9"/><ellipse cx="143" cy="150" rx="9" ry="6" fill="#FF7BAC" opacity=".9"/>
        <path class="m-mouth" d="${MOUTH.happy}" fill="#7A1F3D" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>
      </g></svg>`;
  }
  function paintGrowth(svg) {
    if (!svg) return; const n = nightsDone();
    $$('.m-leaf', svg).forEach((l, i) => l.classList.toggle('off', i >= n));
    const f = $('.m-flower', svg); if (f) f.classList.toggle('off', n < 5);
  }

  const coach = {
    el: $('#coach'), bubble: $('#bubble'), svg: null, moodName: 'happy', talkTimer: null, moodTimer: null,
    init() { this.el.insertAdjacentHTML('afterbegin', griddleSVG()); this.svg = $('.mascot', this.el); this.svg.onclick = () => { this.mood('dance', 1600); A.whoosh(); }; paintGrowth(this.svg); },
    grow() { [this.svg, ...$$('.stage .mascot')].forEach(paintGrowth); },
    mood(m, ms) {
      [this.svg, ...$$('.stage .mascot')].forEach(s => { if (!s) return; s.setAttribute('class', 'mascot mood-' + m); const mo = $('.m-mouth', s); if (mo) mo.setAttribute('d', MOUTH[m] || MOUTH.happy); });
      this.moodName = m; clearTimeout(this.moodTimer);
      if (ms) this.moodTimer = setTimeout(() => this.mood('happy'), ms);
    },
    startTalk() { clearInterval(this.talkTimer); let o = false; this.talkTimer = setInterval(() => { o = !o; $$('.m-mouth').forEach(m => m.setAttribute('d', o ? MOUTH.talk : MOUTH.closed)); }, 140); },
    stopTalk() { clearInterval(this.talkTimer); $$('.m-mouth').forEach(m => m.setAttribute('d', MOUTH[this.moodName] || MOUTH.happy)); },
    say(text, mood = 'happy', speakIt = true) {
      this.bubble.textContent = text; this.mood(mood);
      if (G) G.fromTo(this.bubble, { scale: .7, opacity: 0 }, { scale: 1, opacity: 1, duration: .35, ease: 'back.out(2)' });
      clearTimeout(this.hideTimer);
      this.hideTimer = setTimeout(() => { this.bubble.textContent = ''; }, Math.max(4500, text.length * 75));
      if (speakIt) talk(text, { keepBubble: true });
    }
  };
  function talk(text, opts = {}) {
    if (!opts.keepBubble) { coach.bubble.textContent = ''; clearTimeout(coach.hideTimer); }
    coach.startTalk();
    A.speak(text, Object.assign({}, opts, { onend: () => { coach.stopTalk(); opts.onend && opts.onend(); } }));
    if (!A.state.voice) setTimeout(() => coach.stopTalk(), Math.min(2500, text.length * 45));
  }

  /* ================= FX ================= */
  const POPS = ['POP!', 'ZAP!', 'BOOM!', 'NICE!', 'WOW!', 'YES!', 'WAFFLE!'];
  function popFX(text) {
    const el = h(`<div class="pop-fx">${esc(text || C.pick(POPS))}</div>`); document.body.append(el);
    if (G) G.timeline({ onComplete: () => el.remove() }).fromTo(el, { scale: .2, rotate: -12, opacity: 0 }, { scale: 1, rotate: -4, opacity: 1, duration: .35, ease: 'back.out(2.4)' }).to(el, { scale: 1.15, opacity: 0, duration: .3, delay: .45 });
    else setTimeout(() => el.remove(), 900);
  }
  const cv = $('#confetti'), cx = cv.getContext('2d'); let parts = [], raf = 0;
  function confetti(n = 120) {
    cv.width = innerWidth; cv.height = innerHeight;
    for (let i = 0; i < n; i++) parts.push({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 7 + 4, c: C.pick(C.PAL), a: Math.random() * 6, life: 120 });
    if (!raf) loop();
  }
  function loop() {
    cx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.vx *= .99; p.a += .2; p.life--; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); cx.restore(); });
    parts = parts.filter(p => p.life > 0 && p.y < cv.height + 40);
    raf = parts.length ? requestAnimationFrame(loop) : (cx.clearRect(0, 0, cv.width, cv.height), 0);
  }

  /* ================= prompt with tappable word pills ================= */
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

  /* ================= the grid engine ================= */
  const has = (a, n) => !!a && a.includes(n);
  /** one grid as HTML. Spec: w, to, from, lead (empty squares first), heads, show (others stay in mist), here, ask, win, paint, paint2, pair, left, gone, keep, bug, blocks, scatter, snake, tiny, more */
  function gridHTML(v, btn) {
    const from = v.from || 1, lead = v.lead || 0, H = v.heads ? 1 : 0; let out = '';
    if (H) for (let c = 0; c < v.w; c++) out += `<span class="gh" style="grid-area:1/${c + 1}">${v.heads === true ? c + 1 : esc(v.heads[c])}</span>`;
    for (let n = from; n <= v.to; n++) {
      const k = n - from + lead, r = Math.floor(k / v.w); let c = k % v.w; if (v.snake && r % 2) c = v.w - 1 - c;
      const p1 = has(v.paint, n), p2 = has(v.paint2, n), bug = v.bug && v.bug[n] != null, shown = !v.show || v.show.includes(n);
      const cls = ['gc', v.blocks ? 'bk' : '', p1 && p2 ? 'pb' : p1 ? 'p1' : p2 ? 'p2' : '', has(v.win, n) ? 'win' : '', v.here === n ? 'here' : '', v.ask === n ? 'ask' : '', has(v.pair, n) ? 'pair' : '', has(v.left, n) ? 'left' : '', has(v.gone, n) ? 'gone' : '', has(v.keep, n) ? 'keep' : '', !shown && !v.blocks && v.ask !== n ? 'mist' : ''].filter(Boolean).join(' ');
      const txt = v.blocks ? '' : v.ask === n ? '?' : bug ? v.bug[n] : shown ? n : '';
      const pos = v.scatter ? `transform:rotate(${(n * 47) % 31 - 15}deg);margin:${(n * 13) % 7}px ${(n * 29) % 9}px` : `grid-area:${r + 1 + H}/${c + 1}`;
      out += btn ? `<button class="${cls}" data-n="${n}" data-c="${c}" style="${pos}" aria-label="${txt === '' ? `hidden square, row ${r + 1}, column ${c + 1}` : txt}">${txt}</button>` : `<span class="${cls}" data-n="${n}" data-c="${c}" style="${pos}">${txt}</span>`;
    }
    return `<div class="ngrid ${v.scatter ? 'pile' : ''} ${v.tiny ? 'tiny' : ''} ${v.to > 99 ? 'd3' : ''}" style="--w:${v.w}">${out}</div>${v.more ? '<div class="gmore" aria-hidden="true">⋮</div>' : ''}`;
  }
  function gridEl(v, btn) { const b = h(`<div class="gridwrap"></div>`); b.innerHTML = gridHTML(v, btn); return b; }
  /** redraw a grid; squares glide from their old place to the new one */
  function regrid(box, v, btn, glide = true) {
    const old = {}; if (glide) $$('.gc', box).forEach(c => { old[c.dataset.n] = c.getBoundingClientRect(); });
    box.innerHTML = gridHTML(v, btn);
    if (glide && !matchMedia('(prefers-reduced-motion:reduce)').matches) $$('.gc', box).forEach(c => {
      const o = old[c.dataset.n]; if (!o) return; const r = c.getBoundingClientRect(), x = o.left - r.left, y = o.top - r.top;
      if (Math.abs(x) + Math.abs(y) > 1) c.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    });
  }
  const cell = (box, n) => $(`.gc[data-n="${n}"]`, box);
  const shake = b => { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); };
  /** the same column always plays the same note, so a straight column SOUNDS like one repeated note */
  const colNote = (n, w, dur = '16n') => A.note((n - 1) % w, dur);
  function pieceEl(v) {
    const w = Math.max(...v.cells.map(c => c[1])) + 1;
    return h(`<div class="gridwrap"><div class="ngrid piece d3" style="--w:${w}">${v.cells.map(([r, c, t, k]) => `<span class="gc ${k || ''} ${t === '' ? 'mist' : ''}" style="grid-area:${r + 1}/${c + 1}">${esc(t)}</span>`).join('')}</div></div>`);
  }
  function renderVisual(v, btn) {
    const box = h(`<div class="vis"></div>`);
    if (v.kind === 'grid') box.append(gridEl(v, btn));
    else if (v.kind === 'piece') box.append(pieceEl(v));
    else if (v.kind === 'blockset') { const row = h(`<div class="blockset"></div>`); v.nums.forEach((n, j) => row.append(h(`<div><div class="pilelet" style="--c:${C.PAL[j % 6]}">${'<i></i>'.repeat(n)}</div><b>${n}</b></div>`))); box.append(row); }
    else if (v.kind === 'text') box.append(h(`<div class="big-text">${esc(v.big)}</div>`));
    return box;
  }
  async function hearGrid(vis, v, my) {
    for (const c of $$('.gc', vis).slice(0, 28)) {
      if (!alive(my) || !c.isConnected) return;
      const n = +c.dataset.n; c.classList.add('ping'); setTimeout(() => c.classList.remove('ping'), 260);
      if (!(v.paint || v.win) || has(v.paint, n) || has(v.paint2, n) || has(v.win, n)) A.note(+c.dataset.c, '8n');
      await sleep(150);
    }
  }

  /* ================= logging (teacher view) ================= */
  function logAttempt(e) {
    S.log.push(Object.assign({ when: Date.now() }, e));
    if (S.log.length > 700) S.log.shift();
    const t = S.tags[e.tag] || (S.tags[e.tag] = { first: 0, total: 0, wrong: 0, hints: 0 });
    t.total++; if (e.firstTry) t.first++; t.wrong += e.tries - 1; t.hints += e.hints;
    (e.whys || []).forEach(w => { S.mistakes[w] = (S.mistakes[w] || 0) + 1; });
    save();
  }

  /* ================= generic question runner: pick an answer, tap a square, or type on the pad ================= */
  let streak = 0;
  const LETTERS = 'ABCDE';
  const labelOf = q => q.choices ? q.choices.find(x => x.value === q.answer).label : String(q.answer);
  function askQuestion(q, ctx) {
    return new Promise(resolve => {
      const my = token, t0 = Date.now(), lv = q.level || ctx.level, v = q.visual, mode = q.mode || 'choice';
      const el = card(`
        <div class="card-head"><span class="lvl-chip lvl-${ctx.chip || lv}">${esc(ctx.label)}</span><div class="dots">${ctx.dots || ''}</div></div>
        <div class="qprompt"></div><div class="qvis"></div>
        ${mode === 'choice' ? '<div class="choices" role="group" aria-label="Answer choices"></div>' : mode === 'pad' ? '<div class="numpad"></div>' : ''}
        <div class="tools"><button class="btn small white" data-hint>💡 Hint</button><button class="btn small white" data-hear>🎵 Hear the grid</button><button class="btn small white" data-show>👀 Show me</button></div>
        <div class="feedback" aria-live="polite"></div><div class="steps"></div>
        <div class="actions"><button class="btn big pink" data-next hidden data-primary>Next ▶</button></div>`);
      $('.qprompt', el).append(promptEl(q.prompt));
      const vis = renderVisual(v, mode === 'tap'); $('.qvis', el).append(vis);
      const fb = $('.feedback', el), stepsEl = $('.steps', el), next = $('[data-next]', el), hear = $('[data-hear]', el);
      if (v.kind !== 'grid' || v.blocks || v.tiny || mode === 'tap') hear.remove();
      else hear.onclick = async () => { if (hear.disabled) return; hear.disabled = true; await hearGrid(vis, v, my); hear.disabled = false; };
      let tries = 0, hints = 0, solution = false, solved = false; const given = [], whys = [];
      const feedback = (cls, html) => { fb.className = 'feedback show ' + cls; fb.innerHTML = html; };

      function right(b) {
        solved = true; if (b) b.classList.add('right'); streak++;
        A.good(streak); popFX(); coach.mood('celebrate', 1800);
        const gain = (solution ? 2 : tries === 1 ? 10 : tries === 2 ? 6 : 3) * (lv === 'boss' ? 2 : 1);
        addXP(gain);
        feedback('good', `<b>${tries === 1 ? 'First try!' : 'You fixed it!'}</b> +${gain} ⭐<br>${esc(q.steps[q.steps.length - 1])}`);
        talk((tries === 1 ? 'Yes! ' : 'You got it! ') + q.steps[q.steps.length - 1]);
        const qm = $('.vis .ask', el); if (qm && typeof q.answer === 'number') { qm.textContent = q.answer; qm.classList.replace('ask', 'solved'); }
        next.hidden = false; next.focus({ preventScroll: true }); reveal(next);
        if (lv === 'boss') confetti(60);
        logAttempt({ stage: ctx.stage, level: lv, tag: q.tag, prompt: q.prompt, answer: labelOf(q), given, firstTry: tries === 1, tries, hints, solution, ms: Date.now() - t0, steps: q.steps, whys });
      }
      function wrong(value) {
        streak = 0; A.oops(); coach.mood('encourage', 2500);
        const w = (q.why && q.why(value)) || 'Interesting! Let\'s investigate. Try another one.';
        whys.push(w); feedback('try', `🤔 ${esc(w)}`); talk(w); reveal(fb);
        if (tries >= 2) $('[data-show]', el).classList.replace('white', 'pink');
      }

      if (mode === 'choice') q.choices.forEach((c, i) => {
        const b = h(`<button class="choice"><span class="letter">${LETTERS[i]}</span>${esc(c.label)}</button>`);
        b.setAttribute('aria-label', `${LETTERS[i]}: ${c.label}`);
        b.onclick = () => {
          if (solved || b.classList.contains('nope')) return;
          tries++; given.push(c.label);
          if (c.value === q.answer) { right(b); $$('.choice', el).forEach(x => x !== b && (x.disabled = true)); }
          else { b.classList.add('nope'); wrong(c.value); }
        };
        $('.choices', el).append(b);
      });
      else if (mode === 'tap') $$('.gc', vis).forEach(b => b.onclick = () => {
        const n = +b.dataset.n; if (solved || b.classList.contains('nope') || n === v.here) return;
        tries++; given.push(String(n)); A.note(+b.dataset.c);
        if (n === q.answer) { b.textContent = n; b.classList.remove('mist'); right(b); }
        else { b.classList.add('nope'); wrong(n); }
      });
      else numpad($('.numpad', el), val => {
        if (solved) return true; tries++; given.push(String(val));
        if (val === q.answer) { right($('.np-out', el)); $$('.numpad button', el).forEach(b => b.disabled = true); return true; }
        wrong(val); return false;
      });

      $('[data-hint]', el).onclick = () => {
        A.click(); if (solved) return;
        const hTxt = q.hints[Math.min(hints, q.hints.length - 1)]; hints++;
        feedback('hint', `💡 ${esc(hTxt)}`); coach.say(hTxt, 'encourage', true); reveal(fb);
      };
      $('[data-show]', el).onclick = async function () {
        A.click(); if (this.disabled) return; this.disabled = true; if (!solved) solution = true;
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
          } else talk(q.steps[i] + (solved ? '' : mode === 'pad' ? ' Now type the answer!' : ' Now tap the answer!'));
        }
      };
      next.onclick = () => { A.whoosh(); resolve({ firstTry: tries === 1, tries, hints, solution }); };
    });
  }
  /** on-screen number pad; the physical digit keys work too */
  function numpad(box, submit) {
    let val = '';
    box.innerHTML = `<output class="np-out" aria-live="polite" aria-label="Your answer">_</output><div class="np-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].map(k => `<button data-k="${k}" class="${k === '✓' ? 'ok' : k === '⌫' ? 'del' : ''}" aria-label="${k === '✓' ? 'Check answer' : k === '⌫' ? 'Delete' : k}">${k}</button>`).join('')}</div>`;
    const out = $('.np-out', box), paint = () => { out.textContent = val || '_'; };
    const press = k => {
      if (k === '✓') { if (val && !submit(+val)) { shake(out); val = ''; setTimeout(() => { if (!val) paint(); }, 800); } return; }
      if (k === '⌫') { val = val.slice(0, -1); A.click(); } else if (val.length < 4) { val = String(+(val + k)); A.tap(+k); }
      paint();
    };
    $$('button', box).forEach(b => b.onclick = () => press(b.dataset.k));
    box.press = press;
  }

  /* inline single question (used inside lesson screens); resolves when answered right */
  function inlineChoice(container, { prompt, options, answer, why, onRight, stageId, tag, fb }) {
    return new Promise(res => {
      container.hidden = false; container.innerHTML = ''; delete container.dataset.solved;
      container.append(promptEl(prompt));
      const ch = h(`<div class="choices"></div>`); container.append(ch);
      let tries = 0; const whys = [], given = [], t0 = Date.now();
      options.forEach((o, i) => {
        const b = h(`<button class="choice"><span class="letter">${LETTERS[i]}</span>${esc(o)}</button>`);
        b.onclick = () => {
          if (b.classList.contains('nope') || container.dataset.solved) return; tries++; given.push(String(o));
          if (String(o) === String(answer)) {
            container.dataset.solved = 1; b.classList.add('right'); A.good(++streak); popFX(); coach.mood('celebrate', 1500);
            $$('.choice', ch).forEach(x => x !== b && (x.disabled = true));
            addXP(tries === 1 ? 8 : 4);
            logAttempt({ stage: stageId, level: 'lesson', tag, prompt, answer: String(answer), given, firstTry: tries === 1, tries, hints: 0, solution: false, ms: Date.now() - t0, steps: [], whys });
            onRight && onRight(tries); res(tries);
          } else {
            b.classList.add('nope'); A.oops(); streak = 0; coach.mood('encourage', 2000);
            const w = (why && why(o)) || 'Interesting! Look at the pattern again and try another.';
            whys.push(w);
            if (fb) { fb.className = 'feedback show try'; fb.textContent = '🤔 ' + w; reveal(fb); }
            talk(w);
          }
        };
        ch.append(b);
      });
      reveal(container);
    });
  }

  /* ================= SPLASH ================= */
  function splash() {
    renderPath(); tbStage.textContent = 'Pattern Quest'; setProgress(0);
    const started = S.warmDone || Object.keys(S.done).length;
    const el = card(`
      <div class="splash">
        <div>
          <p class="kicker">PATTERN QUEST · APP 3</p>
          <h1 class="big-title">NUMBER GRIDS</h1>
          <p class="lead">Five dream nights. Hop, slide, paint and zap your way around number grids. Then say where <b>2026</b> sits without counting!</p>
          <div class="night-strip" aria-hidden="true">${C.NIGHTS.map(n => `<span style="--c:${n.color}" class="${S.done[n.id] ? 'on' : ''}">${n.icon}</span>`).join('')}</div>
          <div class="actions" style="justify-content:flex-start">
            <button class="btn big pink" data-play data-primary>${started ? 'Continue ▶' : 'PLAY ▶'}</button>
            ${started ? '<button class="btn white" data-warm>Warm-up again</button>' : ''}
            <button class="btn white" data-map>Dream map 🌙</button>
          </div>
          <p style="margin-top:14px;color:var(--muted)">🎧 Use the top bar to turn the music on or off.</p>
        </div>
        <div>${griddleSVG()}</div>
      </div>`);
    $('[data-play]', el).onclick = async () => { await A.start(); A.win(); go(!S.warmDone ? 'warm' : firstOpen()); };
    const w = $('[data-warm]', el); if (w) w.onclick = async () => { await A.start(); go('warm'); };
    $('[data-map]', el).onclick = async () => { await A.start(); go('map'); };
    coach.say('Hi! I am Griddle. I get a berry for every night you finish!', 'happy', false);
  }

  /* ================= WARM-UP (3 quick games) ================= */
  const W1 = [
    { v: { kind: 'grid', w: 5, to: 15, ask: 8 }, a: 8, o: [3, 8, 9, 13] }, { v: { kind: 'grid', w: 10, to: 20, ask: 14 }, a: 14, o: [5, 14, 15, 24] },
    { v: { kind: 'grid', w: 4, to: 16, ask: 11 }, a: 11, o: [9, 11, 12, 13] }, { v: { kind: 'piece', cells: [[0, 0, '22'], [0, 1, '23'], [1, 0, '32'], [1, 1, '?', 'ask']] }, a: 33, o: [24, 33, 34, 42] },
    { v: { kind: 'piece', cells: [[0, 1, '?', 'ask'], [1, 0, '46'], [1, 1, '47'], [1, 2, '48'], [2, 1, '57']] }, a: 37, o: [37, 46, 49, 67] }
  ];
  const W2 = [{ s: [1, 2, 3], d: 1 }, { s: [2, 5, 8], d: 3 }, { s: [1, 5, 9], d: 4 }, { s: [3, 5, 7], d: 2 }];
  const W3 = [
    { p: 'One number is wrong. Tap the bug!', v: { w: 5, to: 15, bug: { 8: 9 } }, n: 8, good: '9 becomes 8. Now every step is +1.' },
    { p: 'One number is wrong. Tap the bug!', v: { w: 6, to: 18, bug: { 14: 41 } }, n: 14, good: '41 becomes 14. The digits were swapped!' },
    { p: 'Every 3rd number should be painted. Tap the wrong paint!', v: { w: 6, to: 18, paint: [3, 6, 9, 13, 15, 18] }, n: 13, fix: { paint: [3, 6, 9, 12, 15, 18] }, good: 'The paint belongs on 12, not 13.' },
    { p: 'Only even numbers should be painted. Tap the wrong paint!', v: { w: 5, to: 15, paint: [2, 4, 6, 7, 10, 12, 14] }, n: 7, fix: { paint: [2, 4, 6, 8, 10, 12, 14] }, good: '7 is odd. The paint belongs on 8.' }
  ];
  const WTOTAL = W1.length + W2.length + W3.length;
  const warmLog = (prompt, answer, given, miss, tag) => logAttempt({ stage: 'warm', level: 'warm', tag, prompt, answer: String(answer), given, firstTry: !miss, tries: miss ? 2 : 1, hints: 0, solution: false, ms: 0, steps: [], whys: [] });
  async function warm() {
    renderPath(); tbStage.textContent = 'Warm-up';
    let done = 0; const tick = () => setProgress(++done / WTOTAL), my = token;
    setProgress(0);
    await interstitial('GAME 1: FILL THE GAP!', 'One square lost its number. Which number is it?', '🔍');
    for (let r = 0; r < W1.length; r++) { if (!alive(my)) return; await w1Round(r); tick(); }
    if (!alive(my)) return;
    await interstitial('GAME 2: GRID ECHO', 'The grid plays a line. Play it back!', '🎹');
    if (!alive(my)) return;
    await w2Game(my, tick);
    if (!alive(my)) return;
    await interstitial('GAME 3: BUG HUNT', 'One square in each grid is wrong. Tap it!', '🐞');
    for (let r = 0; r < W3.length; r++) { if (!alive(my)) return; await w3Round(r); tick(); }
    if (!alive(my)) return;
    S.warmDone = true; addXP(20); save(); A.win(); confetti(); popFX('WARMED UP!');
    const el = card(`<div class="center"><p class="kicker">WARM-UP COMPLETE</p><h2 class="big-title">GRID EYES: ON! 👀</h2>
      <p class="prompt" style="text-align:center">You used rows and columns to find numbers. Now find out <b>why</b> that works.</p>
      <div class="actions"><button class="btn big pink" data-primary>Night 1 ▶</button><button class="btn white" data-map>Dream map 🌙</button></div></div>`);
    coach.say('Great warm-up! Your first night is ready.', 'celebrate');
    $('[data-primary]', el).onclick = () => go(firstOpen());
    $('[data-map]', el).onclick = () => go('map');
  }
  function interstitial(title, sub, icon) {
    return new Promise(res => {
      const el = card(`<div class="center"><div style="font-size:4.5rem">${icon}</div><h2 class="big-title" style="font-size:clamp(2.2rem,7vw,4rem)">${title}</h2><p class="prompt" style="text-align:center">${sub}</p><div class="actions"><button class="btn big pink" data-primary>GO! ▶</button></div></div>`);
      coach.say(sub, 'talk'); A.whoosh();
      $('[data-primary]', el).onclick = () => { A.click(); res(); };
    });
  }
  function w1Round(r) {
    return new Promise(res => {
      const { v, a, o } = W1[r];
      const el = card(`<div class="card-head"><span class="lvl-chip lvl-easy">FILL THE GAP ${r + 1}/${W1.length}</span></div><div class="qprompt"></div><div class="qvis"></div><div class="choices" style="max-width:620px;margin:0 auto"></div><div class="feedback"></div>`);
      $('.qprompt', el).append(promptEl('Which number is missing?', r === 0)); $('.qvis', el).append(renderVisual(v));
      let miss = false, over = false; const given = [];
      o.forEach(x => {
        const b = h(`<button class="choice" style="padding-left:12px">${x}</button>`);
        b.onclick = () => {
          if (over || b.classList.contains('nope')) return; given.push(String(x));
          if (x === a) {
            over = true; b.classList.add('right'); const s = $('.ask', el); s.textContent = a; s.classList.replace('ask', 'solved'); if (G) G.from(s, { scale: 0, rotate: 90, duration: .4, ease: 'back.out(2)' });
            A.good(++streak); popFX(); coach.mood('celebrate', 1200); warmLog('Warm-up: which number is missing?', a, given, miss, 'piece'); setTimeout(res, 1300);
          } else {
            b.classList.add('nope'); miss = true; streak = 0; A.oops(); const f = $('.feedback', el); f.className = 'feedback show try'; f.textContent = '🤔 Look at the number beside it, and the number above or below.'; coach.say('Look at its neighbours.', 'encourage');
          }
        };
        $('.choices', el).append(b);
      });
    });
  }
  function w2Game(my, tick) {
    return new Promise(res => {
      const el = card(`<div class="card-head"><span class="lvl-chip lvl-medium">GRID ECHO</span><b data-st>Listen… 👂</b></div>
        <div class="pads nine">${C.range(1, 9).map(n => `<button class="pad" data-n="${n}" style="background:${C.PAL[(n - 1) % 6]}" aria-label="pad ${n}">${n}</button>`).join('')}</div>
        <div class="feedback" aria-live="polite"></div><div class="actions"><button class="btn white small" data-replay>🔁 Play it again</button></div>`);
      const st = $('[data-st]', el), f = $('.feedback', el); let round = 0, input = [], locked = true, miss = false;
      const flash = n => { const p = $(`.pad[data-n="${n}"]`, el); p.classList.add('lit'); A.note(n - 1, '8n'); setTimeout(() => p.classList.remove('lit'), 280); };
      async function play() {
        locked = true; st.textContent = `Line ${round + 1} of ${W2.length}: watch and listen 👂`; coach.mood('talk'); await sleep(500);
        for (const n of W2[round].s) { if (!alive(my)) return; flash(n); await sleep(460); }
        locked = false; input = []; st.textContent = 'Your turn! 👆'; coach.mood('happy');
      }
      $('[data-replay]', el).onclick = () => { if (!locked) play(); };
      $$('.pad', el).forEach(p => p.onclick = async () => {
        if (locked) return; const n = +p.dataset.n, { s, d } = W2[round]; flash(n); input.push(n);
        if (n !== s[input.length - 1]) { locked = true; miss = true; streak = 0; A.oops(); st.textContent = 'Watch again 👀'; f.className = 'feedback show try'; f.textContent = '🎧 Not quite. Watch again: it makes a straight line!'; coach.mood('encourage', 1500); await sleep(900); if (alive(my)) play(); return; }
        if (input.length < s.length) return;
        locked = true; st.textContent = 'You got it! 🎉'; A.good(++streak); popFX('ECHO!'); coach.mood('dance', 1200); warmLog(`Grid echo: ${s.join(', ')}`, s.join('-'), [input.join('-')], miss, 'hop'); miss = false; tick();
        f.className = 'feedback show good'; f.textContent = `${s.join(', ')}: steps of ${d}!`; talk(f.textContent); await sleep(1900); if (!alive(my)) return;
        if (++round < W2.length) { f.className = 'feedback'; play(); } else res();
      });
      play();
    });
  }
  function w3Round(r) {
    return new Promise(res => {
      const { p, v, n, fix, good } = W3[r];
      const el = card(`<div class="card-head"><span class="lvl-chip lvl-hard">BUG HUNT ${r + 1}/${W3.length}</span></div><div class="qprompt"></div><div class="vis"></div><div class="feedback"></div>`);
      $('.qprompt', el).append(promptEl(p, r !== 1)); const box = gridEl(v, true); $('.vis', el).append(box);
      let miss = false, over = false; const given = [], f = $('.feedback', el);
      $$('.gc', box).forEach(b => b.onclick = async () => {
        if (over) return; const k = +b.dataset.n; given.push(String(k));
        if (k !== n) { miss = true; streak = 0; A.oops(); shake(b); f.className = 'feedback show try'; f.textContent = fix ? '🤔 That square is fine. Count along and check the paint.' : '🤔 That one fits. Check the squares before and after each number.'; coach.mood('encourage', 1500); return; }
        over = true; b.classList.add('right'); A.good(++streak); popFX('SQUASH!'); coach.mood('celebrate', 1200); await sleep(600);
        regrid(box, Object.assign({}, v, { bug: null }, fix || {}), false, false); f.className = 'feedback show good'; f.textContent = good; talk(good); warmLog(p, `square ${n}`, given, miss, 'spot'); setTimeout(res, 2000);
      });
    });
  }

  /* ================= DREAM MAP ================= */
  const APPS = [
    { n: 1, icon: '🔁', name: 'Repeat Machine', href: '../app1-repeat/', live: true },
    { n: 2, icon: '🌱', name: 'Growing Patterns', href: '../app2-grow/', live: true },
    { n: 3, icon: '🔢', name: 'Number Grids', live: true, here: true }, { n: 4, icon: '🔄', name: 'Turn, Flip & Fold' }, { n: 5, icon: '🕵️', name: 'Pattern Detective' }
  ];
  function map() {
    renderPath(); tbStage.textContent = 'Dream map'; setProgress(Object.keys(S.done).length / STAGES.length);
    const nextId = firstOpen();
    const el = card(`<div class="card-head"><p class="kicker">FIVE DREAM NIGHTS · TAP ANY NIGHT</p></div>
      <h2 class="big-title" style="font-size:clamp(2.2rem,6vw,3.6rem)">DREAM MAP 🌙</h2>
      <div class="dreammap">${STAGES.map((s, i) => {
        const N = C.NIGHTS.find(n => n.id === s.id);
        return `<button class="dnode ${S.done[s.id] ? 'done' : ''} ${s.id === nextId ? 'next' : ''}" data-id="${s.id}" style="--c:${N ? N.color : '#FFD23F'}">
          <span class="dicon">${S.done[s.id] ? '✓' : s.icon}</span><b>${s.name}</b><small>${N ? N.name : s.id === 'boss' ? 'Final challenge' : 'Practice round'}</small>${S.best[s.id] ? `<em>${'★'.repeat(S.best[s.id])}</em>` : ''}</button>`;
      }).join('')}</div>
      <div class="actions"><button class="btn big pink" data-primary>${nextId === 'finish' ? 'Trophies 🏆' : (Object.keys(S.done).length ? 'Continue ▶' : 'Start Night 1 ▶')}</button><button class="btn" data-studio>🎛️ Music Studio</button></div>
      <h3 style="margin:22px 0 8px">Pattern Quest apps</h3>
      <div class="applinks">${APPS.map(a => a.here ? `<span class="applink here">${a.icon} App ${a.n}: ${a.name} (you are here)</span>` : a.live ? `<a class="applink" href="${a.href}">${a.icon} App ${a.n}: ${a.name}</a>` : `<span class="applink soon">${a.icon} App ${a.n}: ${a.name} · soon</span>`).join('')}</div>`);
    $$('.dnode', el).forEach(b => b.onclick = () => { A.whoosh(); go(b.dataset.id); });
    $('[data-primary]', el).onclick = () => { A.whoosh(); go(nextId); };
    $('[data-studio]', el).onclick = () => { A.whoosh(); go('studio'); };
    coach.say('Pick any night. The glowing one is next!', 'happy');
  }

  /* ================= A NIGHT (one lesson) ================= */
  async function night(i) {
    const N = C.NIGHTS[i], my = token;
    renderPath(N.id); tbStage.textContent = `Night ${i + 1} · ${N.name}`;
    const P = setProgress;
    P(0); await hookScreen(N, i); if (!alive(my)) return;
    P(.1); await LABS[N.lab](N, i, my); if (!alive(my)) return;
    P(.4); await farScreen(N, i); if (!alive(my)) return;
    P(.5); await ruleScreen(N, i); if (!alive(my)) return;
    P(.6); await useScreen(N, i); if (!alive(my)) return;
    const qs = nightChecks(N), res = [];
    for (let j = 0; j < qs.length; j++) {
      if (!alive(my)) return;
      P(.7 + .3 * j / qs.length);
      const dots = qs.map((_, k) => `<b class="${k < j ? (res[k].firstTry ? 'ok' : 'meh') : k === j ? 'cur' : ''}"></b>`).join('');
      res.push(await askQuestion(qs[j], { label: `NIGHT ${i + 1} · CHECK ${j + 1}/${qs.length}`, chip: 'easy', level: 'lesson', stage: N.id, dots }));
    }
    if (!alive(my)) return;
    P(1); markDone(N.id); addXP(30);
    nightDone(N, i);
  }
  /** 5 checks, easiest first, ending on one hard question */
  function nightChecks(N) {
    const of = l => C.shuffle(C.TEMPLATES.filter(t => N.checks.includes(t.tag) && t.level === l));
    const list = [...of('easy').slice(0, 2), ...of('medium')].slice(0, 4).concat(of('hard').slice(0, 1));
    return list.map(t => Object.assign({ tag: t.tag }, t.gen(), { level: 'lesson' }));
  }

  /* --- 1. Hook: curiosity question + a free guess (no right/wrong yet) --- */
  const hookText = N => N.hook.prompt.replace(/ (Make a wild|Take a) guess!/, '');
  function hookScreen(N, i) {
    return new Promise(res => {
      const el = card(`<div class="card-head"><div class="night-hero slim" style="--c:${N.color}"><span>${N.icon}</span><h2 class="big-title">${esc(N.name.toUpperCase())}</h2></div><span class="lvl-chip lvl-mix">Just guess</span></div>
        <div class="qprompt"></div><div class="qvis"></div><div class="choices guess"></div><div class="feedback"></div>
        <div class="actions"><button class="btn big pink" data-next hidden data-primary>Let's find out ▶</button></div>`);
      $('.qprompt', el).append(promptEl(N.hook.prompt)); $('.qvis', el).append(renderVisual(N.hook.visual));
      N.hook.choices.forEach((c, k) => {
        const b = h(`<button class="choice"><span class="letter">${LETTERS[k]}</span>${c}</button>`);
        b.onclick = () => {
          $$('.guess .choice', el).forEach(x => x.classList.remove('picked')); b.classList.add('picked');
          S.guesses[N.id] = c; save(); A.pop(); coach.mood('celebrate', 1000);
          const f = $('.feedback', el); f.className = 'feedback show hint'; f.textContent = `Your guess: ${c}. Keep it in mind. Soon you will know for sure!`;
          talk(f.textContent); $('[data-next]', el).hidden = false; reveal($('[data-next]', el));
        };
        $('.guess', el).append(b);
      });
      $('[data-next]', el).onclick = () => { A.whoosh(); res(); };
    });
  }

  /* --- 2. The labs: one hands-on experiment per night --- */
  function labFrame(N, i, side = '') {
    const el = card(`<div class="card-head"><p class="kicker">NIGHT ${i + 1} · TRY IT</p><span class="lvl-chip lvl-easy" data-chip></span></div>
      <div class="qprompt"></div>
      <div class="lab"><div class="canvas"><div class="gridwrap" data-grid></div></div><div class="side">${side}</div></div>
      <div class="feedback" aria-live="polite"></div><div class="inline-q" hidden></div>
      <div class="actions"><button class="btn big pink" data-next hidden data-primary>Continue ▶</button></div>`);
    const fb = $('.feedback', el), next = $('[data-next]', el), iq = $('.inline-q', el), my = token;
    return {
      el, fb, iq, box: $('[data-grid]', el), side: $('.side', el),
      step(k, n) { $('[data-chip]', el).textContent = `Step ${k} of ${n}`; bump($('[data-chip]', el)); $('.qprompt', el).innerHTML = ''; },
      task(text, k, n) { this.step(k, n); $('.qprompt', el).append(promptEl(text)); },
      good(text) { fb.className = 'feedback show good'; fb.textContent = text; talk(text); },
      nudge(text) { fb.className = 'feedback show try'; fb.textContent = '🤔 ' + text; A.oops(); coach.mood('encourage', 1800); talk(text); },
      quiet() { fb.className = 'feedback'; },
      /** celebrate, give time to read, then report whether the learner is still on this screen */
      async win(text, ms = 2400) { A.good(++streak); popFX(); coach.mood('celebrate', 1300); this.good(text); addXP(5); await sleep(ms); if (!alive(my)) return false; this.quiet(); return true; },
      ask(q) { return inlineChoice(iq, Object.assign({ stageId: N.id, tag: N.tag, fb }, q)); },
      async stepQ(res, k, n) {
        this.step(k, n);
        await this.ask({ prompt: N.step.prompt, options: N.step.choices, answer: N.step.answer, why: o => N.step.why[o] });
        this.good(`Yes: ${N.step.answer}. You found it yourself!`); next.hidden = false; reveal(next); next.onclick = () => { A.whoosh(); res(); };
      }
    };
  }
  /* four big arrow buttons (the keyboard arrows work too) */
  const ARROWS = [['up', '⬆️', -1, 0], ['left', '⬅️', 0, -1], ['down', '⬇️', 1, 0], ['right', '➡️', 0, 1]];
  const arrowHTML = `<div class="arrowpad" role="group" aria-label="Move">${ARROWS.map(a => `<button data-dir="${a[0]}" aria-label="${a[0]}">${a[1]}</button>`).join('')}</div>`;
  function bindArrows(el, move) {
    $$('.arrowpad button', el).forEach(b => b.onclick = () => move(b.dataset.dir));
    const key = e => { if (!el.isConnected) return document.removeEventListener('keydown', key); const m = /^Arrow(Up|Down|Left|Right)$/.exec(e.key); if (m && e.target.tagName !== 'INPUT') { e.preventDefault(); move(m[1].toLowerCase()); } };
    document.addEventListener('keydown', key);
  }
  /** row-width slider with − and + buttons; `on(w)` runs on every change, `settle(w)` once the hand stops */
  function widthSlider(min, max, val, on, settle) {
    const b = h(`<div class="wslide"><div class="focal"><b>${val}</b><span>in each row</span></div><div class="wrow"><button aria-label="shorter rows">−</button><input type="range" min="${min}" max="${max}" value="${val}" step="1" aria-label="Row width"><button aria-label="longer rows">+</button></div></div>`);
    const inp = $('input', b), out = $('.focal b', b), [less, more] = $$('button', b); let cur = val, t;
    b.set = x => { clearTimeout(t); cur = x; inp.value = x; out.textContent = x; };
    const set = x => { x = Math.max(min, Math.min(max, x)); if (x === cur) return; b.set(x); bump(out); A.note(x - min); on(x); t = setTimeout(() => b.isConnected && settle && settle(x), 600); };
    inp.oninput = () => set(+inp.value); less.onclick = () => set(cur - 1); more.onclick = () => set(cur + 1);
    return b;
  }
  const LABS = {
    /* Night 1: hop around a misty grid and find out what each arrow does */
    async hop(N, i, my) {
      const L = labFrame(N, i, `<div class="focal"><b data-focal>23</b><span>you are here</span></div>${arrowHTML}<div class="effects">${ARROWS.map(a => `<span data-e="${a[0]}">${a[1]} <b>?</b></span>`).join('')}</div>`);
      let w = 10, to = 60, pos = 23, seen = [23], goal = null, done = null, hops = 0; const used = new Set(), focal = $('[data-focal]', L.el);
      const draw = () => regrid(L.box, { w, to, show: seen, here: pos }, false, false);
      const until = () => new Promise(r => { done = r; });
      bindArrows(L.el, dir => {
        if (!done) return; const a = ARROWS.find(x => x[0] === dir), r = Math.ceil(pos / w) + a[2], c = (pos - 1) % w + 1 + a[3];
        if (c < 1 || c > w || r < 1 || r > to / w) { A.oops(); coach.say('Bonk! That is the edge.', 'encourage', false); return; }
        const d = a[2] * w + a[3]; pos += d; hops++; seen.push(pos); draw(); focal.textContent = pos; bump(focal.parentElement); colNote(pos, w, '8n');
        used.add(dir); const e = $(`[data-e="${dir}"]`, L.el); $('b', e).textContent = (d > 0 ? '+' : '−') + Math.abs(d); e.classList.add('on');
        if (goal == null ? used.size === 4 : pos === goal) { const f = done; done = null; setTimeout(f, 500); }
      });
      draw();
      L.task('The numbers are hiding in mist. Tap all four arrows. What does each one do?', 1, 4); await until(); if (!alive(my)) return;
      if (!await L.win('Look! Each arrow always changes the number by the same amount.')) return;
      goal = 48; hops = 0; const need = Math.abs(5 - Math.ceil(pos / w)) + Math.abs(7 - (pos - 1) % w);
      L.task('Now hop to 48!', 2, 4); await until(); if (!alive(my)) return;
      if (!await L.win(hops === need ? `48! You took the shortest path: ${hops} hops.` : `48! You took ${hops} hops. The shortest path is ${need} hops.`)) return;
      L.step(3, 4);
      await L.ask({ prompt: 'The grid changes: now each row has 8 numbers. What will one hop DOWN add?', options: ['+1', '+7', '+8', '+10'], answer: '+8', tag: 'width', why: o => o === '+10' ? 'That was for rows of 10. Now each row has 8.' : 'Going down passes one whole row of 8.' });
      if (!alive(my)) return; await sleep(900); if (!alive(my)) return; L.iq.hidden = true;
      w = 8; to = 48; pos = 12; seen = [12]; goal = 36; focal.textContent = 12; draw(); $$('[data-e]', L.el).forEach(e => { e.classList.remove('on'); $('b', e).textContent = '?'; });
      L.task('Test it! Rows of 8 now. Hop from 12 to 36.', 3, 4); await until(); if (!alive(my)) return;
      if (!await L.win('36! Three hops down: 12, 20, 28, 36. Each one adds 8.')) return;
      return new Promise(res => L.stepQ(res, 4, 4));
    },
    /* Night 2: one slider re-wraps the numbers; columns appear and disappear */
    async width(N, i, my) {
      const L = labFrame(N, i); let w = 10, win = [1, 8], check = null;
      const draw = g => regrid(L.box, { w, to: 40, heads: true, win }, false, g);
      const sl = widthSlider(4, 10, 10, x => { w = x; draw(true); }, x => check && check(x)); L.side.append(sl, h('<p class="vis-note">Squares in the same column play the same note.</p>')); draw(false);
      const goal = (text, k, marks, ok, hint, good) => new Promise(r => {
        win = marks; draw(false); L.task(text, k, 4);
        check = async x => {
          if (!ok(x)) { coach.say(hint, 'encourage', false); return; } check = null;
          for (const n of marks) { if (!alive(my)) return; const c = cell(L.box, n); c.classList.add('ping'); colNote(n, w, '8n'); await sleep(260); }
          if (await L.win(good)) r();
        };
      });
      await goal('Move the slider until 8 sits right under 1.', 1, [1, 8], x => x === 7, 'Not yet. Watch where 8 goes.', 'Rows of 7! So 8 is the first number of row 2.');
      await goal('Now make 1, 6, 11 and 16 stand in one column.', 2, [1, 6, 11, 16], x => x === 5, 'Not yet. How big is the jump from 1 to 6?', 'Rows of 5, because the jumps are 5.');
      await goal('Make 24 the END of a row. There is more than one way!', 3, [24], x => 24 % x === 0, 'Not yet. 24 must fill the last square of its row.', '24 ends a row when the width fits into 24 exactly. 4, 6 and 8 all work.');
      w = 7; sl.set(7); $$('button,input', sl).forEach(b => b.disabled = true); regrid(L.box, { w, to: 40, heads: true, win: [3] }, true, true);
      L.task('Rows of 7, like a calendar. Tap every number in the same column as 3!', 4, 4);
      await new Promise(r => {
        const left = new Set([10, 17, 24, 31, 38]), list = h('<div class="leftlist"><span>3 = <b>0</b> rows + <b>3</b></span></div>'); L.side.append(list);
        $$('.gc', L.box).forEach(b => b.onclick = () => {
          const n = +b.dataset.n; if (n === 3 || b.classList.contains('win')) return;
          if (!left.has(n)) { shake(b); L.nudge('Look straight up from that one. Is 3 at the top?'); return; }
          left.delete(n); b.classList.add('win'); L.quiet(); colNote(n, 7, '8n'); const s = h(`<span>${n} = <b>${Math.floor(n / 7)}</b> ${n < 14 ? 'row' : 'rows'} + <b>3</b></span>`); list.append(s); if (G) G.from(s, { x: 24, opacity: 0, duration: .3 });
          if (!left.size) setTimeout(r, 500);
        });
      });
      if (!alive(my)) return; A.good(++streak); popFX('COLUMN!'); addXP(5);
      return new Promise(res => L.stepQ(res, 4, 4));
    },
    /* Night 3: paint every 3rd number, then bend the stripes with the width slider */
    async paint(N, i, my) {
      const L = labFrame(N, i); let w = 6, to = 36, painted = [], check = null;
      const draw = (g, btn) => regrid(L.box, { w, to, paint: painted }, btn, g); draw(false, true);
      L.task('Paint every 3rd number. Tap 3, then 6, then 9…', 1, 4);
      await new Promise(r => $$('.gc', L.box).forEach(b => b.onclick = () => {
        const n = +b.dataset.n, want = painted.length * 3 + 3; if (painted.includes(n) || painted.length >= 4) return;
        if (n !== want) { shake(b); L.nudge(painted.length ? `Count on from ${want - 3}: ${want - 2}, ${want - 1}, …` : 'Count: 1, 2, 3. Paint the third one.'); return; }
        painted.push(n); b.classList.add('p1'); L.quiet(); colNote(n, 6, '8n'); if (painted.length === 4) r();
      }));
      for (let n = 15; n <= to; n += 3) { if (!alive(my)) return; painted.push(n); cell(L.box, n).classList.add('p1'); colNote(n, 6); await sleep(130); }
      if (!await L.win('Two straight columns! 3 fits into 6 exactly.')) return;
      const sl = widthSlider(4, 10, 6, x => { w = x; draw(true); }, x => check && check(x)); L.side.append(sl, h('<p class="vis-note">Slide it and watch the paint move.</p>'));
      const goal = (text, s, k, start, ok, hint, good) => new Promise(r => {
        w = start; sl.set(start); to = 40; painted = C.mult(k, to); draw(false); L.task(text, s, 4);
        check = async x => { if (!ok(x)) { coach.say(hint, 'encourage', false); return; } check = null; await hearGrid(L.box, { paint: painted }, my); if (alive(my) && await L.win(good(x))) r(); };
      });
      await goal('Every 3rd number again. Change the width to make the stripes SLANT!', 2, 3, 6, x => x % 3 !== 0, 'Still straight. Try another width.', x => `Rows of ${x}: 3 does not fit exactly, so the paint slips sideways.`);
      await goal('Now every 4th number. Make straight columns!', 3, 4, 10, x => x % 4 === 0, 'Still slanted. When does 4 fit exactly?', x => `Rows of ${x}: 4 fits exactly. Straight!`);
      await goal('Even numbers are painted. Can you make a CHECKERBOARD?', 4, 2, 8, x => x % 2 === 1, 'Still stripes. Try the width next to it.', x => `Rows of ${x}: an odd width swaps odd and even in every row!`);
      return new Promise(res => L.stepQ(res, 4, 4));
    },
    /* Night 4: cut blocks into rows, then zap the grid (a prime sieve) */
    async sieve(N, i, my) {
      const L = labFrame(N, i, `<div data-cut><div class="focal"><b data-focal>6</b><span>blocks</span></div><div class="cutters">${[2, 3, 4, 5].map(c => `<button class="btn small white" data-c="${c}">rows of ${c}</button>`).join('')}</div><div class="cutters two"><button class="btn green" data-a="1">It breaks!</button><button class="btn pink" data-a="0">Unbreakable!</button></div></div>`);
      const focal = $('[data-focal]', L.el);
      for (const [j, n] of [6, 7, 9, 11].entries()) {
        let w = 0, slips = 0; const tested = new Set(), t0 = Date.now(); focal.textContent = n; regrid(L.box, { w: 5, to: n, blocks: true, scatter: true }, false, false);
        L.task(j ? `${n} blocks. Equal rows, or unbreakable?` : 'Cut the 6 blocks into rows. Can you make EQUAL rows with nothing left over?', 1 + j, 5);
        const real = !C.isPrime(n), miss = t => { slips++; L.nudge(t); };
        await new Promise(r => {
          $$('[data-c]', L.el).forEach(b => b.onclick = () => { w = +b.dataset.c; tested.add(w); const over = n % w; regrid(L.box, { w, to: n, blocks: true, left: over ? C.range(n - over + 1, n) : [] }); A.note(w); L.fb.className = 'feedback show hint'; L.fb.textContent = over ? `Rows of ${w}: ${over} left over.` : `Rows of ${w}: nothing left over!`; });
          $$('[data-a]', L.el).forEach(b => b.onclick = async () => {
            if ((b.dataset.a === '1') !== real) return miss(real ? `Look for equal rows. Did you try rows of ${[2, 3, 5].find(x => n % x === 0)}?` : 'Which row length leaves nothing over? Test them all.');
            if (real && (!w || n % w)) return L.nudge('Show me! Pick a row length that leaves nothing over.');
            if (!real && tested.size < 2) return L.nudge('Maybe! Test at least two row lengths first.');
            $$('[data-a],[data-c]', L.el).forEach(x => x.onclick = null);
            logAttempt({ stage: N.id, level: 'lesson', tag: 'prime', prompt: `Can ${n} blocks make equal rows?`, answer: real ? 'It breaks' : 'Unbreakable', given: [...Array(slips).fill(real ? 'Unbreakable' : 'It breaks'), real ? 'It breaks' : 'Unbreakable'], firstTry: !slips, tries: slips + 1, hints: 0, solution: false, ms: Date.now() - t0, steps: [], whys: [] });
            if (await L.win(real ? `${n} = ${n / w} rows of ${w}. It breaks!` : `${n} always leaves some over. Unbreakable!`)) r();
          });
        });
      }
      $('[data-cut]', L.el).remove();
      const w = innerWidth < 700 ? 6 : 10, gone = [1], keep = []; let busy = false;
      L.side.append(h('<div><div class="focal"><b data-focal>49</b><span>still standing</span></div><div class="leftlist" data-z></div></div>'));
      const f2 = $('[data-focal]', L.side); regrid(L.box, { w, to: 50, gone }, true, false);
      L.task('ZAP time! 1 is already out. Tap the smallest number still standing, and it zaps its times table!', 5, 5);
      await new Promise(r => $$('.gc', L.box).forEach(b => b.onclick = async () => {
        const n = +b.dataset.n; if (busy || keep.length > 3 || gone.includes(n) || keep.includes(n)) return;
        if (n !== [2, 3, 5, 7][keep.length]) { shake(b); L.nudge('Find the smallest number that is not zapped and not circled yet.'); return; }
        busy = true; keep.push(n); b.classList.add('keep'); A.good(keep.length); popFX('ZAP!'); L.quiet(); let z = 0;
        for (let m = 2 * n; m <= 50; m += n) { if (!alive(my)) return; if (gone.includes(m)) continue; gone.push(m); z++; cell(L.box, m).classList.add('gone'); colNote(m, w); f2.textContent = 50 - gone.length; await sleep(90); }
        $('[data-z]', L.side).append(h(`<span><b>${n}</b> zapped <b>${z}</b></span>`)); busy = false;
        if (keep.length < 4) L.good(`${n} stays, but the rest of its times table is gone. Which number is next?`); else r();
      }));
      for (const c of $$('.gc:not(.gone)', L.box)) { if (!alive(my)) return; c.classList.add('keep'); A.note(+c.dataset.n % 11); await sleep(90); }
      if (!await L.win('15 numbers are left, and nothing can zap them!')) return;
      return new Promise(res => L.stepQ(res, 5, 5));
    },
    /* Night 5: drag a 3×3 window over a calendar and watch its total */
    async window(N, i, my) {
      const L = labFrame(N, i, `<div class="focal"><b data-focal>90</b><span>total</span></div><table class="gtable"><thead><tr><th>Middle</th><th>Total</th></tr></thead><tbody></tbody></table>${arrowHTML}`);
      const focal = $('[data-focal]', L.el), tb = $('tbody', L.el), log = new Set(); let mid = 10, live = true, enough = null, drag = false;
      const row = n => Math.floor((n + 1) / 7), col = n => (n + 1) % 7; // this month starts on a Wednesday
      const spots = C.range(9, 23).filter(m => col(m) >= 1 && col(m) <= 5), total = () => C.win3(mid, 7).reduce((a, b) => a + b, 0);
      regrid(L.box, { w: 7, to: 31, lead: 2, heads: C.DAYS }, false, false); const g = $('.ngrid', L.box); g.classList.add('drag');
      const paint = () => { const s = C.win3(mid, 7); $$('.gc', g).forEach(c => { const n = +c.dataset.n; c.classList.toggle('win', s.includes(n)); c.classList.toggle('here', n === mid); }); focal.textContent = total(); };
      const put = m => { if (m === mid || !spots.includes(m)) return false; mid = m; paint(); bump(focal.parentElement); A.note(m % 11); return true; };
      const rec = () => {
        if (log.has(mid)) return; log.add(mid); const tr = h(`<tr><td>${mid}</td><td><b>${total()}</b></td></tr>`); tb.append(tr); if (tb.children.length > 4) tb.firstElementChild.remove(); if (G) G.from(tr, { x: 24, opacity: 0, duration: .3 });
        A.good(Math.min(log.size, 6)); if (log.size >= 4 && enough) { live = false; const f = enough; enough = null; setTimeout(f, 900); }
      };
      const at = e => { const c = document.elementFromPoint(e.clientX, e.clientY), t = c && c.closest('.gc'); if (!t || !g.contains(t)) return; const n = +t.dataset.n, d = x => Math.abs(row(x) - row(n)) + Math.abs(col(x) - col(n)); put(spots.reduce((b, m) => d(m) < d(b) ? m : b)); };
      g.addEventListener('pointerdown', e => { if (live) { drag = true; at(e); } });
      g.addEventListener('pointermove', e => { if (drag && live) at(e); });
      const up = () => { if (!g.isConnected) return document.removeEventListener('pointerup', up); if (drag) { drag = false; if (live) rec(); } }; document.addEventListener('pointerup', up);
      bindArrows(L.el, d => { if (!live) return; if (put(mid + { up: -7, down: 7, left: -1, right: 1 }[d])) rec(); else { A.oops(); coach.say('Keep all nine squares on numbers.', 'encourage', false); } });
      paint(); rec();
      L.task('Drag the 3 by 3 window to three new places. Compare the middle and the total!', 1, 3);
      await new Promise(r => { enough = r; }); if (!alive(my)) return;
      const p = [16, 18, 11, 9].find(m => !log.has(m)) || 16; L.step(2, 3);
      await L.ask({ prompt: `Predict! What is the total when the middle is ${p}?`, options: [3 * p, 7 * p, 9 * p, 10 * p], answer: 9 * p, why: () => 'Compare each middle with its total in the table. How many times bigger is the total?' });
      if (!alive(my)) return; put(p); rec(); if (!await L.win(`Middle ${p}, total ${9 * p}. You predicted it!`)) return;
      return new Promise(res => L.stepQ(res, 3, 3));
    }
  };
  const LABNOTE = {
    hop: 'Hop around a hidden grid with four arrows and work out what each one does (+1, −1, +10, −10). Then the rows change to 8, and “down” changes with them.',
    width: 'One slider changes the row width (4–10) and the numbers re-wrap. Goals: 8 under 1 (width 7); 1, 6, 11, 16 in a column (width 5); 24 at the end of a row (width 4, 6 or 8). Then tap the whole column of 3 in rows of 7.',
    paint: 'Paint every 3rd number, then bend the stripes with the width slider. Goals: slanted 3s (any width except 6 and 9), straight 4s (width 4 or 8), a checkerboard of even numbers (any odd width).',
    sieve: 'Cut 6, 7, 9 and 11 blocks into rows, then zap the 2, 3, 5 and 7 times tables on a grid of 1–50. 15 numbers survive.',
    window: 'Drag a 3 × 3 window over a calendar page. The table collects each middle and total, and then the child predicts a new total.'
  };

  /* --- 3. No counting: predict, and open visual clues one at a time if needed --- */
  function farScreen(N, i) {
    return new Promise(res => {
      const F = N.far, el = card(`<div class="card-head"><p class="kicker">NIGHT ${i + 1} · NO COUNTING</p><span class="lvl-chip lvl-medium">Predict</span></div>
        <div class="qprompt"></div><div class="qvis"></div><div class="steps" data-cl></div><div class="choices" style="margin-top:14px"></div>
        <div class="tools"><button class="btn small white" data-clue>🔦 Show a clue</button></div><div class="feedback"></div>
        <div class="actions"><button class="btn big pink" data-next hidden data-primary>Continue ▶</button></div>`);
      $('.qprompt', el).append(promptEl(F.prompt));
      let v = Object.assign({}, F.base), used = 0, tries = 0, solved = false; const given = [], whys = [], t0 = Date.now();
      const box = gridEl(v), vis = h('<div class="vis"></div>'); vis.append(box); $('.qvis', el).append(vis);
      const fb = $('.feedback', el), clue = $('[data-clue]', el), next = $('[data-next]', el);
      clue.onclick = () => {
        if (used >= F.clues.length) return; const c = F.clues[used++]; v = Object.assign({}, v, c, { show: c.show ? v.show.concat(c.show) : v.show }); regrid(box, v);
        const st = h(`<div class="step"><b class="n">${used}</b><span>${esc(c.say)}</span></div>`); $('[data-cl]', el).append(st); if (G) G.from(st, { x: -30, opacity: 0, duration: .35, ease: 'back.out(2)' });
        A.note(used * 2); talk(c.say); if (used >= F.clues.length) clue.disabled = true;
      };
      F.choices.forEach((c, k) => {
        const b = h(`<button class="choice"><span class="letter">${LETTERS[k]}</span>${c}</button>`);
        b.onclick = () => {
          if (solved || b.classList.contains('nope')) return; tries++; given.push(String(c));
          if (F.preview) { v = Object.assign({}, v, { w: c }); regrid(box, v); }
          if (c === F.answer) {
            solved = true; b.classList.add('right'); clue.disabled = true; A.good(++streak); popFX(); coach.mood('celebrate', 1800);
            const q = $('.ask', box); if (q) { q.textContent = F.answer; q.classList.replace('ask', 'solved'); }
            if (N.lab === 'sieve') regrid(box, { w: 17, to: 51, blocks: true });
            if (N.lab === 'width') regrid(box, Object.assign({}, v, { show: C.range(1, 42), win: [37] }));
            fb.className = 'feedback show good'; fb.textContent = F.done; talk(F.done); addXP(tries === 1 ? 15 : 8);
            logAttempt({ stage: N.id, level: 'lesson', tag: N.tag, prompt: F.prompt, answer: String(F.answer), given, firstTry: tries === 1, tries, hints: used, solution: false, ms: Date.now() - t0, steps: [F.done], whys });
            next.hidden = false; reveal(next);
          } else { b.classList.add('nope'); streak = 0; A.oops(); coach.mood('encourage', 2200); whys.push(F.why); fb.className = 'feedback show try'; fb.textContent = '🤔 ' + F.why; talk(F.why); clue.classList.replace('white', 'pink'); reveal(F.preview ? vis : fb); }
        };
        $('.choices', el).append(b);
      });
      next.onclick = () => { A.whoosh(); res(); };
    });
  }

  /* --- 4. Name the rule: step reveal + an animated visual proof --- */
  function ruleScreen(N, i) {
    return new Promise(res => {
      const el = card(`<div class="card-head"><p class="kicker">NIGHT ${i + 1} · NAME THE RULE</p><span class="lvl-chip lvl-medium">Why it works</span></div>
        <h2 class="big-title" style="font-size:clamp(2rem,6vw,3.4rem);text-align:center">${esc(N.rule.title)}</h2>
        <div class="proof"><div class="gridwrap" data-pg></div><p class="proof-cap"></p></div>
        <div class="tools"><button class="btn small white" data-replay>▶ Replay the picture</button></div>
        <div class="steps" data-rs></div>
        <div class="actions"><button class="btn big blue" data-step data-primary>Show step 1 ▶</button><button class="btn big pink" data-next hidden data-primary>Use it ▶</button></div>`);
      const box = $('[data-pg]', el), cap = $('.proof-cap', el); let run = 0;
      const play = () => { const me = ++run; PROOF[N.lab](box, t => { cap.innerHTML = t; }, () => me === run && el.isConnected); };
      play(); $('[data-replay]', el).onclick = () => { A.click(); play(); };
      let k = 0; const list = $('[data-rs]', el), btn = $('[data-step]', el), next = $('[data-next]', el);
      btn.onclick = () => {
        const st = h(`<div class="step rule" style="text-align:left;background:${['#fff', '#FFF4CC', '#DFF9EA', '#FFE8F0'][k]}"><b class="n">${k + 1}</b><span>${N.rule.steps[k]}</span></div>`);
        list.append(st); if (G) G.from(st, { x: -40, opacity: 0, duration: .4, ease: 'back.out(2)' }); reveal(btn);
        A.note(k * 2 + 1); talk(N.rule.say[k]); k++;
        if (k >= N.rule.steps.length) { btn.hidden = true; next.hidden = false; reveal(next); popFX('RULE!'); coach.mood('celebrate', 1500); }
        else btn.textContent = `Show step ${k + 1} ▶`;
      };
      next.onclick = () => { A.whoosh(); res(); };
      coach.say('You discovered it. Now let us give it a name!', 'talk', false);
    });
  }
  const PROOF = {
    async hop(box, cap, on) {
      const path = [[23, 'Start on <b>23</b>'], [33, '23 <b>+ 10</b> = 33'], [43, '33 <b>+ 10</b> = 43'], [44, '43 <b class="c1">+ 1</b> = 44'], [45, '44 <b class="c1">+ 1</b> = 45']], seen = [];
      for (const [n, t] of path) { if (!on()) return; seen.push(n); regrid(box, { w: 10, to: 50, show: C.range(1, 10).concat(seen), win: seen, here: n }, false, false); cap(t); colNote(n, 10, '8n'); await sleep(900); }
      if (on()) cap('2 down and 2 right: 23 <b>+ 20</b> <b class="c1">+ 2</b> = 45');
    },
    async width(box, cap, on) {
      regrid(box, { w: 7, to: 35, heads: true }, false, false);
      for (const n of [3, 10, 17, 24, 31]) { if (!on()) return; cell(box, n).classList.add('win', 'ping'); cap(`${n} = ${Math.floor(n / 7)} × 7 + <b>3</b>`); colNote(n, 7, '8n'); await sleep(850); }
      if (on()) cap('Column 3: always <b>3 left over</b>. Same column, same note!');
    },
    async paint(box, cap, on) {
      for (const [w, t] of [[6, 'Rows of 6: 3 fits. <b>Straight!</b>'], [7, 'Rows of 7: 1 too many. <b class="c1">Slanted!</b>'], [8, 'Rows of 8: 2 too many. <b class="c1">Slanted!</b>'], [9, 'Rows of 9: 3 fits again. <b>Straight!</b>']]) { if (!on()) return; regrid(box, { w, to: 36, paint: C.mult(3, 36) }); cap(t); A.note(w - 4, '8n'); await sleep(1600); }
    },
    async sieve(box, cap, on) {
      const gone = [1], w = innerWidth < 700 ? 6 : 10; regrid(box, { w, to: 50, gone }, false, false);
      for (const p of [2, 3, 5, 7]) {
        if (!on()) return; cell(box, p).classList.add('keep'); cap(`Keep <b>${p}</b>. Zap the rest of its times table.`);
        for (let m = 2 * p; m <= 50; m += p) if (!gone.includes(m)) { if (!on()) return; gone.push(m); cell(box, m).classList.add('gone'); colNote(m, w); await sleep(70); }
        await sleep(600);
      }
      if (!on()) return; $$('.gc:not(.gone)', box).forEach(c => c.classList.add('keep')); cap('The numbers left standing are <b>prime numbers</b>.');
    },
    async window(box, cap, on) {
      const base = { w: 7, to: 31, lead: 2, heads: C.DAYS, win: C.win3(16, 7), here: 16 };
      for (const [a, b] of [[8, 24], [9, 23], [10, 22], [15, 17]]) { if (!on()) return; regrid(box, Object.assign({}, base, { pair: [a, b] }), false, false); cap(`${a} + ${b} = 32 = <b>two 16s</b>`); A.note(a % 7, '8n'); A.note(b % 7, '8n'); await sleep(1300); }
      if (!on()) return; regrid(box, base, false, false); cap('4 pairs and the middle = <b>nine 16s</b> = 144');
    }
  };

  /* --- 5. Use it: back to the opening question in two steps --- */
  function useScreen(N, i) {
    return new Promise(async res => {
      const g = S.guesses[N.id], U = N.use;
      const el = card(`<div class="card-head"><p class="kicker">NIGHT ${i + 1} · USE THE RULE</p><span class="lvl-chip lvl-medium">Step by step</span></div>
        <div class="step" style="margin-bottom:10px"><b class="n">?</b><span>${esc(hookText(N))}${g != null ? ` <span class="tag">your guess: ${esc(g)}</span>` : ''}</span></div>
        <div class="iq1"></div><div class="iq2" hidden></div><div class="feedback"></div>
        <div class="actions"><button class="btn big pink" data-next hidden data-primary>Night ${i + 1} checks ▶</button></div>`);
      const fb = $('.feedback', el), next = $('[data-next]', el);
      await inlineChoice($('.iq1', el), { prompt: U.q1, options: U.o1, answer: U.a1, stageId: N.id, tag: N.tag, fb, why: () => U.w1 });
      fb.className = 'feedback';
      await inlineChoice($('.iq2', el), { prompt: U.q2, options: U.o2, answer: U.a2, stageId: N.id, tag: N.tag, fb, why: () => U.w2 });
      const right = g === N.hook.answer;
      fb.className = 'feedback show good';
      fb.innerHTML = `${esc(U.explain)}<br><b>${right ? `Your guess ${esc(g)} was RIGHT! 🎯` : g != null ? `You guessed ${esc(g)}. Now you know: ${esc(N.hook.answer)}!` : `Answer: ${esc(N.hook.answer)}.`}</b>`;
      talk(fb.textContent); if (right) { confetti(80); popFX('BULLSEYE!'); }
      next.hidden = false; reveal(next); next.onclick = () => { A.whoosh(); res(); };
    });
  }

  function nightDone(N, i) {
    const nxt = nextStage(N.id);
    A.win(); confetti(); popFX('NIGHT ' + (i + 1) + ' DONE!');
    const el = card(`<div class="center"><p class="kicker">NIGHT ${i + 1} COMPLETE · +30 ⭐</p><h2 class="big-title">${esc(N.name.toUpperCase())} ✓</h2>
      <div style="max-width:200px;margin:0 auto">${griddleSVG()}</div>
      <p class="prompt" style="text-align:center">Griddle got a new berry! 🫐<br><span style="font-size:.75em;color:var(--muted)">${esc(N.real)}</span></p>
      <div class="actions"><button class="btn big pink" data-primary>${nxt === 'easy' ? 'Next: Easy round ▶' : 'Next: Night ' + (i + 2) + ' ▶'}</button>${N.lab === 'paint' ? '<button class="btn" data-studio>🎛️ Music Studio</button>' : ''}<button class="btn white" data-map>Dream map 🌙</button></div></div>`);
    const m = $('.stage .mascot'); m.setAttribute('class', 'mascot mood-celebrate');
    const berry = $$('.m-leaf', m)[i]; if (berry && G) G.from(berry, { y: -90, duration: .9, ease: 'bounce.out', delay: .3 });
    coach.say(`Night ${i + 1} done! Yum, a new berry!`, 'celebrate');
    $('[data-primary]', el).onclick = () => go(nxt); $('[data-map]', el).onclick = () => go('map');
    const st = $('[data-studio]', el); if (st) st.onclick = () => go('studio');
  }

  /* ================= MUSIC STUDIO (creative mission): design a painted grid and play it as a loop ================= */
  function studio() {
    renderPath(); tbStage.textContent = 'Music Studio'; setProgress(0); const my = token;
    const el = card(`<div class="card-head"><p class="kicker">MUSIC STUDIO</p><span class="lvl-chip lvl-mix">Create</span></div><div class="qprompt"></div>
      <div class="lab"><div class="canvas"><div class="gridwrap" data-grid></div></div><div class="side"><p class="vis-note" style="margin-top:0">Paint every… (pick up to 3)</p><div class="paints">${C.range(2, 9).map(k => `<button data-k="${k}">${k}</button>`).join('')}</div><div data-sl></div><div class="leftlist" data-info></div></div></div>
      <div class="actions"><button class="btn big pink" data-play data-primary>▶ Play my grid</button><button class="btn white" data-next>Next stage ▶</button></div>`);
    $('.qprompt', el).append(promptEl('Pick your paints and your row width. Then play your grid as music!'));
    const box = $('[data-grid]', el), playB = $('[data-play]', el), COL = ['#FF4F8B', '#3DA5FF', '#2ED47A']; let w = 8, on = [3, 4], run = 0, playing = false;
    const hits = n => on.map((k, j) => n % k === 0 ? j : -1).filter(j => j >= 0);
    function draw(glide) {
      regrid(box, { w, to: w * 4 }, false, glide);
      $$('.gc', box).forEach(c => { const hs = hits(+c.dataset.n), s = 100 / hs.length; if (hs.length) c.style.background = `linear-gradient(135deg,${hs.map((j, q) => `${COL[j]} ${q * s}% ${(q + 1) * s}%`).join(',')})`; });
      $$('.paints button', el).forEach(b => { const j = on.indexOf(+b.dataset.k); b.setAttribute('aria-pressed', String(j >= 0)); b.style.background = j >= 0 ? COL[j] : '#fff'; });
      $('[data-info]', el).innerHTML = on.map((k, j) => `<span style="border-left:14px solid ${COL[j]}">every ${C.ord(k)}: <b>${w % k ? 'slanted' : 'straight'}</b></span>`).join('');
    }
    $$('.paints button', el).forEach(b => b.onclick = () => { const k = +b.dataset.k; if (on.includes(k)) on = on.filter(x => x !== k); else on = on.concat(k).slice(-3); A.tap(k); draw(false); });
    $('[data-sl]', el).append(widthSlider(4, 10, 8, x => { w = x; draw(true); }));
    playB.onclick = async () => {
      const me = ++run; playing = !playing; playB.textContent = playing ? '⏹ Stop' : '▶ Play my grid'; if (!playing) { coach.mood('happy'); return; }
      coach.mood('dance'); if (!S.studio) { S.studio = true; addXP(20); popFX('COMPOSER!'); }
      for (let n = 1; me === run && alive(my); n = n >= w * 4 ? 1 : n + 1) { const c = cell(box, n); if (c) { c.classList.add('ping'); setTimeout(() => c.classList.remove('ping'), 220); hits(n).forEach(j => A.note(j * 2 + (n - 1) % w % 5, '8n', .7)); } await sleep(190); }
    };
    $('[data-next]', el).onclick = () => go(firstOpen()); draw(false);
  }

  /* ================= PRACTICE ROUNDS ================= */
  const LVL = { easy: 'EASY', medium: 'MEDIUM', hard: 'HARD', boss: 'BOSS', mix: 'MASTERY MIX', review: 'FIX-IT REVIEW' };
  function weakTags() { return Object.entries(S.tags).filter(([, t]) => t.total && (t.total - t.first) / t.total >= .34).sort((a, b) => (b[1].total - b[1].first) / b[1].total - (a[1].total - a[1].first) / a[1].total).map(([k]) => k); }
  /** some number questions ask the child to type the answer instead of picking it */
  const typed = (q, chance) => { if (q.choices && q.choices.every(c => c.label === String(c.value) && Number.isInteger(c.value)) && Math.random() < chance) q.mode = 'pad'; return q; };
  function makeRound(level) {
    if (level === 'boss') return C.shuffle(C.BOSS).slice(0, 8).map(f => typed(Object.assign({ level: 'boss' }, f()), .4));
    let pool = level === 'mix' ? C.TEMPLATES : level === 'review' ? C.TEMPLATES.filter(t => weakTags().includes(t.tag)) : C.TEMPLATES.filter(t => t.level === level);
    if (!pool.length) pool = C.TEMPLATES;
    const n = 10, out = []; let bag = [];
    while (out.length < n) { if (!bag.length) bag = C.shuffle(pool); out.push(bag.pop()); }
    return out.map(t => typed(Object.assign({ tag: t.tag, level: t.level, title: t.title }, t.gen()), { easy: 0, medium: .25, hard: .5 }[t.level]));
  }
  async function practice(level) {
    renderPath(level); tbStage.textContent = LVL[level] + ' round';
    const qs = makeRound(level), my = token, res = [];
    let jamDue = false;
    if (level === 'boss') { await bossIntro(); if (!alive(my)) return; }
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
    $('[data-again]', el).onclick = () => go(level);
    const f = $('[data-fin]', el); if (f) f.onclick = () => go('finish');
  }
  function bossIntro() {
    return new Promise(res => {
      const el = card(`<div class="center"><div style="font-size:5rem">👑</div><p class="kicker">FINAL CHALLENGE</p><h2 class="big-title">BOSS BATTLE</h2>
        <p class="prompt" style="text-align:center">8 contest-style puzzles from all five nights. Double stars!</p>
        <div class="actions"><button class="btn big purple" data-primary>FIGHT! ⚔️</button></div></div>`);
      coach.say('Boss battle! Double stars for every win.', 'dance');
      $('[data-primary]', el).onclick = () => { A.win(); res(); };
    });
  }
  function jam() {
    return new Promise(res => {
      const m = $('#jamModal'); m.classList.add('open'); popFX('JAM BREAK!'); coach.mood('dance');
      const pads = $('.jam', m); pads.innerHTML = '';
      C.PAL.forEach((c, i) => {
        const b = h(`<button style="background:${c}" aria-label="jam pad ${i + 1}">♪</button>`);
        b.onpointerdown = () => { A.note(i + 2, '8n'); b.animate([{ transform: 'scale(1)' }, { transform: 'scale(.9)' }, { transform: 'scale(1)' }], { duration: 200 }); };
        pads.append(b);
      });
      $('[data-core]', m).onclick = async () => { for (let n = 1; n <= 24; n++) { if (n % 3 === 0 || n % 4 === 0) A.note((n - 1) % 8, '8n'); await sleep(140); } };
      $('[data-close]', m).onclick = () => { m.classList.remove('open'); coach.mood('happy'); res(); };
      $('[data-close]', m).focus();
    });
  }

  /* ================= FINISH ================= */
  function finish() {
    renderPath(); tbStage.textContent = 'Trophies'; setProgress(1);
    const real = S.log.filter(l => l.level !== 'warm'), first = real.filter(l => l.firstTry).length;
    const weak = weakTags();
    const el = card(`<div class="center"><p class="kicker">APP 3 COMPLETE</p><h2 class="big-title">GRID MASTER! 🏆</h2>
      <div style="max-width:220px;margin:0 auto">${griddleSVG()}</div>
      <div class="stat-grid"><div class="stat"><b>${S.xp}</b>stars earned</div><div class="stat"><b>${first}/${real.length}</b>first-try answers</div><div class="stat"><b>🔥 ${S.streak.count}</b>day streak</div>
        <div class="stat"><b>${['easy', 'medium', 'hard', 'boss'].map(l => S.best[l] || 0).reduce((a, b) => a + b, 0)}/12</b>level stars</div></div>
      <p class="prompt" style="text-align:center">Hops, columns, stripes, unbreakables and magic windows: you can find any number without counting.</p>
      <div class="actions">
        <button class="btn big pink" data-primary data-mix>Mastery Mix ▶</button>
        ${weak.length ? '<button class="btn big" data-review>🛠️ Fix-it Review</button>' : ''}
        <button class="btn" data-studio>🎛️ Music Studio</button>
        <a class="btn blue" href="../index.html#app4">All worlds ▶</a>
      </div>
      <p style="margin-top:14px;color:var(--muted)">Mastery Mix gives endless new rounds from every level. Fix-it Review brings back the ones that were tricky.</p></div>`);
    const big = $('.stage .mascot'); paintGrowth(big); big.setAttribute('class', 'mascot mood-dance');
    A.win(); confetti(200); popFX('CHAMPION!');
    coach.say('You beat the Boss! Look at my whipped cream!', 'celebrate');
    $('[data-mix]', el).onclick = () => go('mix');
    $('[data-studio]', el).onclick = () => go('studio');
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
      const guesses = C.NIGHTS.map((n, i) => `<tr><td>Night ${i + 1}: ${esc(n.name)}</td><td>${esc(hookText(n))}</td><td>${S.guesses[n.id] != null ? esc(S.guesses[n.id]) : '—'}</td><td>${n.hook.answer}</td><td>${S.guesses[n.id] == null ? '—' : S.guesses[n.id] === n.hook.answer ? '<span class="ok">✔ exact</span>' : 'estimate'}</td></tr>`).join('');
      body.innerHTML = `<h2>Progress overview</h2>
        <div class="cards"><div><b>${real.length}</b>questions attempted</div><div><b>${real.length ? Math.round(first / real.length * 100) : 0}%</b>correct first try</div><div><b>${hints}</b>hints used</div><div><b>${sols}</b>worked solutions opened</div><div><b>${fmt(S.timeMs)}</b>time in app</div><div><b>${S.xp}</b>stars (XP)</div></div>
        <h3>Stages</h3><p>${STAGES.map(s => `<span class="pill">${S.done[s.id] ? '✔' : '○'} ${s.name}${S.best[s.id] ? ' ' + '★'.repeat(S.best[s.id]) : ''}</span>`).join(' ')} <span class="pill">${S.warmDone ? '✔' : '○'} Warm-up</span></p>
        <h3>Concepts</h3><table><tr><th>Concept</th><th>Attempts</th><th>First-try</th><th>Wrong tries</th><th>Hints</th><th>Status</th></tr>${rows || '<tr><td colspan="6">No attempts yet.</td></tr>'}</table>
        <h3 style="margin-top:16px">Opening guesses (estimation before the lesson)</h3><table><tr><th>Night</th><th>Hook question</th><th>Student guess</th><th>Answer</th><th></th></tr>${guesses}</table>
        <h3 style="margin-top:16px">Common mistakes & misconceptions</h3><ul>${mist || '<li>None recorded yet.</li>'}</ul>
        <h3>Recommendation</h3><p>${weakTags().length ? 'Revise: ' + weakTags().map(t => esc(C.TAGS[t] || t)).join(', ') + '. Use the Fix-it Review round, then a Mastery Mix.' : 'On track. Continue to the next level or play Mastery Mix for spaced practice.'}</p>`;
    } else if (tab === 'attempts') {
      body.innerHTML = `<h2>Every attempt (newest first)</h2><table><tr><th>When</th><th>Stage</th><th>Question</th><th>Correct answer</th><th>Student tries</th><th>Result</th><th>Hints / solution</th><th>Time</th><th>Working</th></tr>
        ${L.slice().reverse().map(l => `<tr><td>${new Date(l.when).toLocaleString()}</td><td>${esc(l.stage)}<br><span class="pill">${esc(l.level)}</span></td><td>${esc(l.prompt)}</td><td>${esc(l.answer)}</td><td>${esc((l.given || []).join(' → ') || '—')}</td>
        <td class="${l.firstTry ? 'ok' : 'no'}">${l.firstTry ? '✔ first try' : '✘ ' + l.tries + ' tries'}</td><td>${l.hints || 0}${l.solution ? ' / solution viewed' : ''}</td><td>${l.ms ? Math.round(l.ms / 1000) + ' s' : '—'}</td><td>${(l.steps || []).map(esc).join('<br>')}${(l.whys || []).length ? '<br><i>Feedback given: ' + l.whys.map(esc).join(' | ') + '</i>' : ''}</td></tr>`).join('') || '<tr><td colspan="9">No attempts yet.</td></tr>'}</table>`;
    } else {
      const li = a => `<ol>${a.map(s => `<li>${s}</li>`).join('')}</ol>`, safe = a => li(a.map(esc));
      const lessons = C.NIGHTS.map((n, i) => `<div class="sol"><h4>Night ${i + 1}: ${esc(n.name)} <span class="pill">${esc(n.rule.title)}</span></h4>
        <p><b>Opening question:</b> ${esc(hookText(n))} <b>Answer:</b> ${esc(n.hook.answer)}</p>
        <p><b>Lab:</b> ${LABNOTE[n.lab]}<br><b>Then:</b> ${esc(n.step.prompt)} → <b>${esc(n.step.answer)}</b></p>
        <p><b>No counting:</b> ${esc(n.far.prompt)} → <b>${esc(n.far.answer)}</b>. ${esc(n.far.done)}</p>
        ${li(n.rule.steps)}<p><b>Use it:</b> ${esc(n.use.q1)} → ${esc(n.use.a1)}; ${esc(n.use.q2)} → ${esc(n.use.a2)}. ${esc(n.use.explain)}</p></div>`).join('');
      const ex = C.TEMPLATES.map(t => { const q = t.gen(); return `<div class="sol"><h4>${esc(t.title)} <span class="pill">${t.level}</span><span class="pill">${esc(C.TAGS[t.tag])}</span></h4><p><b>Example:</b> ${esc(q.prompt)}${q.choices ? `<br><b>Choices:</b> ${q.choices.map(c => esc(c.label)).join(' · ')}` : '<br><i>Answered by tapping a square of the grid.</i>'}<br><b>Answer:</b> ${esc(labelOf(q))}</p>${safe(q.steps)}<p><b>Hints given to student:</b> ${q.hints.map(esc).join(' → ')}</p></div>`; }).join('');
      const boss = C.BOSS.map((f, i) => { const q = f(); return `<div class="sol"><h4>Boss ${i + 1} <span class="pill">${esc(C.TAGS[q.tag])}</span></h4><p>${esc(q.prompt)}<br><b>Choices:</b> ${q.choices.map(c => esc(c.label)).join(' · ')}<br><b>Answer:</b> ${esc(labelOf(q))}</p>${safe(q.steps)}</div>`; }).join('');
      body.innerHTML = `<h2>Solutions & teaching notes</h2>
        <p><b>Big idea:</b> a grid turns counting into position. One hop right adds 1 and one hop down adds the row width. That one fact explains columns (remainders), calendars, painted multiples, primes and window totals.</p>
        <p><b>Lesson sequence per night:</b> Guess → Lab (hands-on) → No counting (predict, with visual clues if needed) → Name the rule with an animated proof → Use the rule on the opening question → 5 checks, easy to hard.</p>
        <p><b>Sound as maths:</b> squares in the same column play the same note. A straight column sounds like one repeated note, and a slanted stripe sounds like a moving tune.</p>
        <p><b>Reading link:</b> unbreakable (prime) numbers are also explored in Hans Magnus Enzensberger's <i>The Number Devil</i>. The characters and wording here are original to LearnFun.</p>
        <p><b>Ask your learner:</b> “How do you know without counting?” · “What changes if the rows are longer?” · “Can you find a width where it does not work?”</p>
        <button class="btn small" onclick="window.print()">🖨️ Print</button>
        <h3>The five nights</h3>${lessons}
        <h3>Question types (${C.TEMPLATES.length}), new numbers every round</h3>
        <p>Examples below use fresh numbers each time this page opens. Every question a student has answered is listed with its own solution under <b>Attempts</b>. In the medium, hard and boss rounds, some number questions are typed on a number pad instead of picked.</p>${ex}<h3>Boss bank (${C.BOSS.length})</h3>${boss}`;
    }
  }
  $$('.tabs button', teacher).forEach(b => b.onclick = () => openTeacher(b.dataset.tab));
  $('[data-tclose]', teacher).onclick = () => { teacher.classList.remove('open'); if (location.hash === '#teacher') history.replaceState(null, '', location.pathname); };
  $('[data-treset]', teacher).onclick = () => { if (confirm('Reset ALL student progress for App 3? This cannot be undone.')) { localStorage.removeItem(KEY); S = fresh(); save(); updateStats(); coach.grow(); openTeacher('overview'); } };

  /* ================= router ================= */
  const SCREENS = {
    splash, warm, map, finish, studio,
    n1: () => night(0), n2: () => night(1), n3: () => night(2), n4: () => night(3), n5: () => night(4),
    easy: () => practice('easy'), medium: () => practice('medium'), hard: () => practice('hard'), boss: () => practice('boss'), mix: () => practice('mix'), review: () => practice('review')
  };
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
  document.addEventListener('pointerdown', () => A.start(), { once: true });
  // keyboard: 1–5 / A–E answer, Enter = primary action
  document.addEventListener('keydown', e => {
    if (teacher.classList.contains('open') || e.target.matches('input,textarea')) return;
    const np = $('.stage .numpad');
    if (np && np.press && !$('.np-out.right', np)) { const key = /^\d$/.test(e.key) ? e.key : e.key === 'Backspace' ? '⌫' : e.key === 'Enter' && e.target === document.body ? '✓' : null; if (key) { e.preventDefault(); np.press(key); return; } }
    const k = e.key.toUpperCase(), idx = '12345'.indexOf(k) >= 0 ? '12345'.indexOf(k) : 'ABCDE'.indexOf(k);
    if (idx >= 0 && k.length === 1) { const groups = $$('.stage .choices:not([hidden])').filter(g => g.offsetParent); const g = groups.pop(); if (g) { const all = $$('.choice', g); const b = all[idx]; if (b && !b.disabled && !b.classList.contains('nope')) b.click(); } }
    if (e.key === 'Enter' && e.target === document.body) { const p = $$('.stage [data-primary]').filter(b => !b.hidden && !b.disabled).pop(); if (p) p.click(); }
    if (e.key === 'Escape') { closeMenu(); if ($('#jamModal').classList.contains('open')) $('#jamModal [data-close]').click(); }
  });

  window.PQApp = { go, state: () => S };
  coach.init(); updateStats();
  if (location.hash === '#teacher') openTeacher();
  go('splash');
})();

