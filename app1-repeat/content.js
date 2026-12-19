/* Pattern Quest · App 1 — content: colours, question generators (easy / medium / hard) and the Boss bank.
   Every question carries: prompt, visual, choices, answer, hints[], steps[] (worked solution), why(v) (misconception feedback), tag. */
(function () {
  const COLORS = {
    r: { name: 'red', hex: '#FF4F5E', note: 0 },
    y: { name: 'yellow', hex: '#FFC93C', note: 1 },
    b: { name: 'blue', hex: '#3DA5FF', note: 2 },
    g: { name: 'green', hex: '#2ED47A', note: 3 },
    p: { name: 'purple', hex: '#9B6BFF', note: 4 },
    w: { name: 'white', hex: '#FFFFFF', note: 5 }
  };
  const POOL = ['r', 'y', 'b', 'g', 'p'];
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const MOVES = { clap: { e: '👏', name: 'clap' }, stomp: { e: '🦶', name: 'stomp' }, up: { e: '🙌', name: 'hands up' }, spin: { e: '🌀', name: 'spin' } };
  const DIRS = ['up', 'right', 'down', 'left'];
  const FRIENDS = ['Ali', 'Bea', 'Cam', 'Dev', 'Eva', 'Fin'];

  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const lcm = (a, b) => a / gcd(a, b) * b;
  const ord = n => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  const cname = id => COLORS[id].name;
  const names = core => core.map(cname).join(', ');
  const at = (core, n) => core[(n - 1) % core.length];      // 1-based position in a repeating pattern
  const uniq = a => [...new Set(a)];
  const sum = a => a.reduce((s, x) => s + x, 0);

  function isPrimitive(core) {
    const k = core.length;
    for (let d = 1; d < k; d++) { if (k % d) continue; if (core.every((c, i) => c === core[i % d])) return false; }
    return true;
  }
  function randomCore(k, pool = POOL) {
    for (let t = 0; t < 200; t++) {
      const cols = shuffle(pool).slice(0, Math.min(k, rnd(2, Math.min(k, 4))));
      const core = Array.from({ length: k }, (_, i) => i < cols.length ? cols[i] : pick(cols));
      const c = shuffle(core);
      if (uniq(c).length >= 2 && isPrimitive(c)) return c;
    }
    return ['r', 'b', 'g', 'y'].slice(0, k);
  }
  /** core where colour `target` appears exactly `times` times */
  function coreWith(k, times) {
    for (let t = 0; t < 200; t++) {
      const c = randomCore(k);
      const counts = {}; c.forEach(x => counts[x] = (counts[x] || 0) + 1);
      const hit = Object.keys(counts).find(x => counts[x] === times);
      if (hit) return { core: c, target: hit };
    }
    return { core: ['r', 'b', 'g'].slice(0, k), target: 'r' };
  }
  const colorChoices = core => uniq(core).map(id => ({ value: id, label: cname(id), color: COLORS[id].hex }));
  function numChoices(ans, extra = []) {
    const set = new Set([ans]);
    extra.forEach(x => { if (Number.isFinite(x) && x >= 0 && set.size < 5) set.add(x); });
    let d = 1; while (set.size < 5) { if (ans + d >= 0) set.add(ans + d); if (set.size < 5 && ans - d >= 0) set.add(ans - d); d++; }
    return [...set].sort((a, b) => a - b).map(v => ({ value: v, label: String(v) }));
  }
  const dayChoices = (ans, extra) => uniq([ans, ...extra, (ans + 1) % 7, (ans + 6) % 7, (ans + 2) % 7, (ans + 3) % 7]).slice(0, 5).sort((a, b) => a - b).map(v => ({ value: v, label: DAYS[v] }));

  /** the core division reasoning, as stepwise worked solution */
  function nthSteps(n, k, labels, unit = 'bead') {
    const q = Math.floor(n / k), r = n % k;
    const out = [`The core has ${k} ${unit}s: ${labels.join(', ')}.`, `${n} ÷ ${k} = ${q} full cores, leftover ${r}.`];
    out.push(r ? `Leftover ${r} → the ${ord(r)} ${unit} of the core: ${labels[r - 1]}.` : `Leftover 0 → you land on the END of a core → the LAST ${unit}: ${labels[k - 1]}.`);
    return out;
  }
  function nthWhy(n, k, labelsByValue, valueAt) {
    const r = n % k;
    return v => {
      if (r && v === valueAt(r + 1 > k ? 1 : r + 1)) return `So close! Leftover ${r} means the ${ord(r)} one in the core. Count from 1.`;
      if (r && v === valueAt(k)) return `The LAST one in the core only happens when the leftover is 0. Here it is ${r}.`;
      if (!r && v === valueAt(1)) return `Leftover 0 means you just FINISHED a core, so it is the last one — not the first.`;
      return `Group into cores of ${k}. How many are left over?`;
    };
  }
  const rowVisual = (style, items, k, extra = {}) => Object.assign({ kind: 'row', style, items, coreLen: k, numbers: true }, extra);

  /* ======================= QUESTION GENERATORS ======================= */
  const T = [];
  const add = (level, tag, title, gen) => T.push({ id: tag + '-' + level + '-' + (T.length + 1), level, tag, title, gen });

  /* ---------------- EASY ---------------- */
  add('easy', 'next', 'What comes next?', () => {
    const k = rnd(2, 3), core = randomCore(k), shown = k * 2 + rnd(0, k - 1), n = shown + 1;
    const items = Array.from({ length: n }, (_, i) => core[i % k]), ans = at(core, n), spot = (n - 1) % k + 1;
    return {
      prompt: 'What comes next?', visual: rowVisual('bead', items, k, { hidden: [n - 1], target: n - 1 }),
      choices: colorChoices(core), answer: ans,
      hints: ['Find the block that repeats.', 'Say the colours out loud and keep going.'],
      steps: [`The core is ${names(core)}.`, `Bead ${n} is spot ${spot} of a new core.`, `Spot ${spot} is ${cname(ans)}.`],
      why: () => `Say it out loud: ${names(core)}, ${names(core)}… what comes next?`
    };
  });
  add('easy', 'missing', 'Missing bead', () => {
    const k = rnd(2, 4), core = randomCore(k), len = k * 3, h = rnd(k, len - 2);
    const items = Array.from({ length: len }, (_, i) => core[i % k]), ans = items[h];
    return {
      prompt: 'Which bead is hiding?', visual: rowVisual('bead', items, k, { hidden: [h], target: h }),
      choices: colorChoices(core), answer: ans,
      hints: ['Look at the bead before it and after it.', 'Find the same spot in another core.'],
      steps: [`The core is ${names(core)} (${k} beads).`, `Bead ${h + 1} is spot ${(h % k) + 1} in its core.`, `Spot ${(h % k) + 1} is ${cname(ans)}.`],
      why: () => `Find another core and look at the same spot.`
    };
  });
  add('easy', 'core', 'Find the core', () => {
    const k = rnd(2, 4), core = randomCore(k), items = Array.from({ length: k * 3 }, (_, i) => core[i % k]);
    const cands = [core, core.concat(core[0]), k >= 3 ? core.slice(0, k - 1) : core.concat(core)];
    const swapped = core.slice(); const i = swapped.findIndex((c, j) => j < k - 1 && c !== swapped[j + 1]);
    if (i >= 0) { [swapped[i], swapped[i + 1]] = [swapped[i + 1], swapped[i]]; cands.push(swapped); }
    const seen = new Set(); const opts = [];
    cands.forEach(c => { const s = c.join(''); if (!seen.has(s)) { seen.add(s); opts.push(c); } });
    return {
      prompt: 'Which block repeats? Tap the CORE.', visual: rowVisual('bead', items, k, {}),
      choices: shuffle(opts).map(c => ({ value: c.join(''), strip: c, label: names(c) })), answer: core.join(''),
      hints: ['Start at bead 1.', `Where does the pattern start again?`],
      steps: [`Start at bead 1: ${cname(core[0])}.`, `The pattern starts again at bead ${k + 1}.`, `So the core is ${k} beads: ${names(core)}.`],
      why: v => v.length > k ? 'Too long! That block has an extra bead from the next core.' : v.length < k ? 'Too short! Repeat it — does it match the string?' : 'Right length — now check the colours one by one.'
    };
  });
  add('easy', 'nth', 'Bead number…', () => {
    const k = rnd(2, 3), core = randomCore(k), n = rnd(k * 3 + 1, 16);
    const ans = at(core, n), labels = core.map(cname);
    return {
      prompt: `What colour is bead ${n}?`, visual: rowVisual('bead', Array.from({ length: 2 * k }, (_, i) => core[i % k]), k, { far: n }),
      choices: colorChoices(core), answer: ans,
      hints: ['Group the beads into cores.', `Count by ${k}s: ${[1, 2, 3, 4, 5].map(x => x * k).filter(x => x <= n + k).join(', ')}…`],
      steps: nthSteps(n, k, labels), why: nthWhy(n, k, null, p => at(core, p))
    };
  });
  add('easy', 'nth', 'Dance moves', () => {
    const keys = shuffle(Object.keys(MOVES)).slice(0, 3), n = rnd(8, 14), ans = keys[(n - 1) % 3];
    return {
      prompt: `Dance pattern! What is move ${n}?`, visual: rowVisual('emoji', [...keys, ...keys].map(m => MOVES[m].e), 3, { far: n }),
      choices: keys.map(m => ({ value: m, label: MOVES[m].name, emoji: MOVES[m].e })), answer: ans,
      hints: ['The dance has 3 moves, then it repeats.', 'Count by 3s: 3, 6, 9, 12…'],
      steps: nthSteps(n, 3, keys.map(m => MOVES[m].name), 'move'), why: nthWhy(n, 3, null, p => keys[(p - 1) % 3])
    };
  });
  add('easy', 'days', 'Days of the week', () => {
    const s = rnd(0, 6), addD = pick([7, 8, 9, 10, 14, 15, 6]), ans = (s + addD) % 7, q = Math.floor(addD / 7), r = addD % 7;
    return {
      prompt: `Today is ${DAYS[s]}. What day is it in ${addD} days?`, visual: { kind: 'days', start: s },
      choices: dayChoices(ans, [s, (s + addD + 1) % 7]), answer: ans,
      hints: ['A week is 7 days — that is the core!', `7 days from ${DAYS[s]} is ${DAYS[s]} again.`],
      steps: [`A week (7 days) is the core: after 7 days it is ${DAYS[s]} again.`, `${addD} = ${q} week${q === 1 ? '' : 's'} + ${r} day${r === 1 ? '' : 's'}.`, `${DAYS[s]} + ${r} → ${DAYS[ans]}.`],
      why: v => v === s && r ? 'Only full weeks bring you back to the same day.' : 'Jump whole weeks first, then count the extra days.'
    };
  });
  add('easy', 'count', 'Count the colour', () => {
    const k = rnd(2, 3), { core, target } = coreWith(k, 1), N = k * rnd(3, 6), ans = N / k;
    return {
      prompt: `How many ${cname(target)} beads in the first ${N}?`, visual: rowVisual('bead', Array.from({ length: N }, (_, i) => core[i % k]), k, { highlight: target }),
      choices: numChoices(ans, [ans - 1, ans + 1, N - ans, Math.round(N / 2)]), answer: ans,
      hints: [`Each core has 1 ${cname(target)}.`, 'So count the cores!'],
      steps: [`Each core (${names(core)}) has 1 ${cname(target)}.`, `${N} ÷ ${k} = ${ans} cores.`, `${ans} cores → ${ans} ${cname(target)} beads.`],
      why: () => `Count the cores — each one has exactly 1 ${cname(target)}.`
    };
  });

  /* ---------------- MEDIUM ---------------- */
  add('medium', 'nth', 'Far-away bead', () => {
    const k = rnd(3, 5), core = randomCore(k); let n; do { n = rnd(40, 120); } while (n % k === 0);
    return {
      prompt: `What colour is bead ${n}?`, visual: rowVisual('bead', Array.from({ length: 2 * k }, (_, i) => core[i % k]), k, { far: n }),
      choices: colorChoices(core), answer: at(core, n),
      hints: [`The core has ${k} beads. Jump by ${k}s.`, `${n} ÷ ${k} = ? Look at the leftover.`],
      steps: nthSteps(n, k, core.map(cname)), why: nthWhy(n, k, null, p => at(core, p))
    };
  });
  add('medium', 'rem0', 'Leftover zero', () => {
    const k = rnd(3, 5), core = randomCore(k), n = k * rnd(9, 25);
    return {
      prompt: `What colour is bead ${n}?`, visual: rowVisual('bead', Array.from({ length: 2 * k }, (_, i) => core[i % k]), k, { far: n }),
      choices: colorChoices(core), answer: core[k - 1],
      hints: [`${n} ÷ ${k} — is there any leftover?`, 'No leftover means you end exactly at the end of a core.'],
      steps: nthSteps(n, k, core.map(cname)), why: nthWhy(n, k, null, p => at(core, p))
    };
  });
  add('medium', 'letters', 'Letter loop', () => {
    const word = pick(['LEARNFUN', 'PATTERN', 'PUZZLE', 'RAINBOW', 'MATHS', 'ROBOT']), k = word.length, n = rnd(30, 95);
    const ans = word[(n - 1) % k], letters = uniq(word.split(''));
    const opts = uniq([ans, word[n % k], word[(n + k - 2) % k], word[k - 1], ...shuffle(letters)]).slice(0, 5);
    return {
      prompt: `${word}${word}${word}… What is letter ${n}?`, visual: rowVisual('letter', (k <= 6 ? word + word : word).split(''), k, { far: n }),
      choices: opts.sort().map(l => ({ value: l, label: l })), answer: ans,
      hints: [`The core is the word: ${k} letters.`, `${n} ÷ ${k} — what is left over?`],
      steps: nthSteps(n, k, word.split(''), 'letter'), why: nthWhy(n, k, null, p => word[(p - 1) % k])
    };
  });
  add('medium', 'days', 'Calendar jump', () => {
    const month = pick(['March', 'May', 'July', 'October']), s = rnd(0, 6), d = rnd(15, 31), off = d - 1, ans = (s + off) % 7;
    return {
      prompt: `${month} 1 is a ${DAYS[s]}. What day is ${month} ${d}?`, visual: { kind: 'days', start: s, month, date: d },
      choices: dayChoices(ans, [(s + d) % 7]), answer: ans,
      hints: [`From the 1st to the ${d}th is ${off} days.`, `How many full weeks is ${off} days?`],
      steps: [`From ${month} 1 to ${month} ${d} is ${off} days.`, `${off} = ${Math.floor(off / 7)} weeks + ${off % 7} days.`, `${DAYS[s]} + ${off % 7} days → ${DAYS[ans]}.`],
      why: v => v === (s + d) % 7 ? `Careful! From the 1st to the ${d}th is ${off} days, not ${d}.` : 'Drop the full weeks, then count the extra days.'
    };
  });
  add('medium', 'turns', 'Turning arrow', () => {
    const n = rnd(10, 45), ans = n % 4, q = Math.floor(n / 4);
    return {
      prompt: `The arrow turns ¼ clockwise each step. Where after ${n} steps?`, visual: { kind: 'arrow', start: 0, cw: true, n },
      choices: DIRS.map((d, i) => ({ value: i, label: d, arrow: i })), answer: ans,
      hints: ['4 quarter turns = 1 full turn = back to start.', `${n} ÷ 4 — what is left over?`],
      steps: ['4 quarter turns bring the arrow back to UP — the core is 4 steps.', `${n} = ${q} × 4 + ${n % 4}.`, `${n % 4} more quarter turn${n % 4 === 1 ? '' : 's'} from up → ${DIRS[ans]}.`],
      why: v => v === (4 - ans) % 4 && ans % 2 ? 'Check the direction: clockwise is up → right → down → left.' : 'Throw away full turns (groups of 4), then turn the leftover.'
    };
  });
  add('medium', 'count', 'Count with leftovers', () => {
    const k = rnd(4, 5), { core, target } = coreWith(k, 2); let N; do { N = rnd(21, 47); } while (N % k === 0);
    const q = Math.floor(N / k), r = N % k, part = core.slice(0, r).filter(c => c === target).length, ans = q * 2 + part;
    return {
      prompt: `How many ${cname(target)} beads in the first ${N}?`, visual: rowVisual('bead', Array.from({ length: 2 * k }, (_, i) => core[i % k]), k, { far: N, highlight: target }),
      choices: numChoices(ans, [q * 2, (q + 1) * 2, ans + 1, Math.round(N / k)]), answer: ans,
      hints: [`Each core has 2 ${cname(target)}.`, `${N} ÷ ${k} = ${q} cores and ${r} leftover beads. Check the leftovers!`],
      steps: [`Each core (${names(core)}) has 2 ${cname(target)}.`, `${N} ÷ ${k} = ${q} cores, leftover ${r}.`, `${q} cores → ${q * 2}. Leftover beads (${names(core.slice(0, r))}) add ${part}.`, `Total: ${ans}.`],
      why: v => v === q * 2 ? `Nearly! Don't forget the ${r} leftover beads at the end.` : v === (q + 1) * 2 ? 'The last core is not complete — only count its first beads.' : 'Count per core, then add the leftover part.'
    };
  });
  add('medium', 'circle', 'Pass the ball', () => {
    const m = rnd(5, 6), who = FRIENDS.slice(0, m), p = rnd(14, 40), ans = p % m;
    const opts = uniq([ans, (ans + 1) % m, (ans + m - 1) % m, 0, ...shuffle([...Array(m).keys()])]).slice(0, 5).sort((a, b) => a - b);
    return {
      prompt: `${who[0]} has the ball. It moves to the next friend each pass. Who has it after ${p} passes?`, visual: { kind: 'circle', names: who, start: 0, step: 1 },
      choices: opts.map(i => ({ value: i, label: who[i] })), answer: ans,
      hints: [`After ${m} passes the ball is back with ${who[0]}.`, `${p} ÷ ${m} — what is left over?`],
      steps: [`Every ${m} passes, the ball comes back to ${who[0]}.`, `${p} = ${Math.floor(p / m)} × ${m} + ${p % m}.`, `${p % m} more pass${p % m === 1 ? '' : 'es'} from ${who[0]} → ${who[ans]}.`],
      why: v => (v === (ans + 1) % m || v === (ans + m - 1) % m) ? `Count PASSES, not friends: pass 1 lands on ${who[1]}.` : 'Remove full laps of the circle first.'
    };
  });
  add('medium', 'digits', 'Digit loop', () => {
    const core = pick(['1234', '2468', '315', '9071', '52', '8642']), k = core.length, n = rnd(30, 80), ans = +core[(n - 1) % k];
    return {
      prompt: `${core}${core}${core}… What is digit number ${n}?`, visual: rowVisual('digit', (core + core).split(''), k, { far: n }),
      choices: uniq(core.split('').map(Number)).sort((a, b) => a - b).map(v => ({ value: v, label: String(v) })), answer: ans,
      hints: [`The core is ${core}: ${k} digits.`, `${n} ÷ ${k} — look at the leftover.`],
      steps: nthSteps(n, k, core.split(''), 'digit'), why: nthWhy(n, k, null, p => +core[(p - 1) % k])
    };
  });

  /* ---------------- HARD ---------------- */
  add('hard', 'lastdigit', 'Last-digit cycle', () => {
    const base = pick([2, 3, 7]), cyc = { 2: [2, 4, 8, 6], 3: [3, 9, 7, 1], 7: [7, 9, 3, 1] }[base], n = rnd(15, 60), ans = cyc[(n - 1) % 4];
    const word = { 2: 'twos', 3: 'threes', 7: 'sevens' }[base];
    return {
      prompt: `Multiply ${n} ${word}: ${base} × ${base} × … × ${base}. What is the LAST digit?`, visual: { kind: 'powers', base, rows: 6 },
      choices: (base === 2 ? [0, 2, 4, 6, 8] : [1, 3, 5, 7, 9]).map(v => ({ value: v, label: String(v) })), answer: ans,
      hints: ['Only the last digit matters. Look at the table.', `The last digits repeat every 4: ${cyc.join(', ')}.`],
      steps: [`Last digits go ${cyc.join(', ')}, ${cyc.join(', ')}… — a core of 4.`, `${n} ÷ 4 = ${Math.floor(n / 4)}, leftover ${n % 4}.`, n % 4 ? `Leftover ${n % 4} → the ${ord(n % 4)} in the cycle: ${ans}.` : `Leftover 0 → the last in the cycle: ${ans}.`],
      why: nthWhy(n, 4, null, p => cyc[(p - 1) % 4])
    };
  });
  add('hard', 'sum', 'Sum the loop', () => {
    const core = pick([[1, 2, 3], [2, 5, 1], [3, 1, 4, 2], [4, 0, 2], [5, 1], [1, 3, 2, 4]]), k = core.length; let n; do { n = rnd(20, 45); } while (n % k === 0);
    const S = sum(core), q = Math.floor(n / k), r = n % k, ans = q * S + sum(core.slice(0, r));
    return {
      prompt: `The numbers ${core.join(', ')} repeat. Add the first ${n} numbers. Total?`, visual: rowVisual('digit', [...core, ...core].map(String), k, { far: n }),
      choices: numChoices(ans, [q * S, (q + 1) * S, ans + core[r] || ans + 2, ans - 1]), answer: ans,
      hints: [`One core adds up to ${S}.`, `${n} ÷ ${k} = ${q} cores, leftover ${r}.`],
      steps: [`One core: ${core.join(' + ')} = ${S}.`, `${n} = ${q} cores + ${r} leftover numbers.`, `${q} × ${S} = ${q * S}. Leftover ${core.slice(0, r).join(' + ')} = ${sum(core.slice(0, r))}.`, `Total: ${ans}.`],
      why: v => v === q * S ? 'You forgot the leftover numbers at the end!' : v === (q + 1) * S ? 'The last core is not complete — add only its first numbers.' : 'Sum one core, multiply, then add the leftovers.'
    };
  });
  add('hard', 'lcm', 'Two patterns meet', () => {
    const [a, b] = pick([[2, 3], [3, 4], [4, 6], [2, 5], [3, 5], [4, 5], [6, 4]]), L = lcm(a, b);
    if (Math.random() < 0.5) {
      return {
        prompt: `Lamp A blinks every ${a} seconds. Lamp B every ${b} seconds. Both blink now. How many seconds until they blink together again?`, visual: { kind: 'lights', periods: [a, b], len: Math.min(L + 2, 26) },
        choices: numChoices(L, [a * b, a + b, L / 2 | 0, L * 2]), answer: L,
        hints: [`A blinks at ${a}, ${2 * a}, ${3 * a}…`, `B blinks at ${b}, ${2 * b}, ${3 * b}… Find the first match.`],
        steps: [`A: ${[1, 2, 3, 4, 5, 6].map(x => x * a).join(', ')}…`, `B: ${[1, 2, 3, 4, 5].map(x => x * b).join(', ')}…`, `First number in both lists: ${L}.`],
        why: v => v === a * b && a * b !== L ? `${a} × ${b} works, but is there an EARLIER time in both lists?` : 'List the blink times for each lamp and find the first match.'
      };
    }
    const A = ['r', ...Array(a - 1).fill('b')], B = ['r', ...Array(b - 1).fill('g')];
    return {
      prompt: `Both strings start with red. At which bead are BOTH red again?`, visual: { kind: 'tworows', rows: [A, B], show: Math.min(6, L) },
      choices: numChoices(L + 1, [a * b + 1, L, L + 2, a + b + 1]), answer: L + 1,
      hints: [`Top is red at 1, ${1 + a}, ${1 + 2 * a}…`, `Bottom is red at 1, ${1 + b}, ${1 + 2 * b}…`],
      steps: [`Top is red every ${a}: 1, ${1 + a}, ${1 + 2 * a}, ${1 + 3 * a}…`, `Bottom is red every ${b}: 1, ${1 + b}, ${1 + 2 * b}…`, `They meet after ${L} beads (first number in both ${a}- and ${b}-times tables) → bead ${L + 1}.`],
      why: v => v === L ? `Close! After ${L} beads you are at bead ${L + 1}.` : 'List the red positions in each string and find the first match after 1.'
    };
  });
  add('hard', 'reverse', 'Where is it?', () => {
    const k = rnd(3, 5), { core, target } = coreWith(k, 1), i = core.indexOf(target), m = rnd(6, 20), ans = (m - 1) * k + i + 1;
    return {
      prompt: `This pattern repeats. The ${ord(m)} ${cname(target)} bead is bead number…?`, visual: rowVisual('bead', Array.from({ length: 2 * k }, (_, j) => core[j % k]), k, { highlight: target }),
      choices: numChoices(ans, [m * k, (m - 1) * k + i, ans + k, ans - k]), answer: ans,
      hints: [`${cname(target)} is bead ${i + 1}, then ${i + 1 + k}, then ${i + 1 + 2 * k}…`, `Each new ${cname(target)} is ${k} beads later.`],
      steps: [`The 1st ${cname(target)} is bead ${i + 1}.`, `Each next ${cname(target)} is ${k} beads later.`, `The ${ord(m)} is ${m - 1} jumps later: ${i + 1} + ${m - 1} × ${k} = ${ans}.`],
      why: v => v === m * k ? `That is the end of core ${m}. Where inside the core is ${cname(target)}?` : v === ans + k ? `That is one jump too many — the 1st ${cname(target)} needs 0 jumps.` : `Start at the 1st ${cname(target)}, then jump by ${k}.`
    };
  });
  add('hard', 'days', 'Day of the year', () => {
    const s = rnd(0, 6), D = rnd(60, 365), ans = (s + D - 1) % 7;
    return {
      prompt: `Day 1 of the year is a ${DAYS[s]}. What day is day ${D}?`, visual: { kind: 'days', start: s },
      choices: dayChoices(ans, [(s + D) % 7]), answer: ans,
      hints: [`Day ${D} is ${D - 1} days after day 1.`, `${D - 1} ÷ 7 — what is left over?`],
      steps: [`Day ${D} is ${D - 1} days after day 1.`, `${D - 1} = ${Math.floor((D - 1) / 7)} weeks + ${(D - 1) % 7} days.`, `${DAYS[s]} + ${(D - 1) % 7} → ${DAYS[ans]}.`],
      why: v => v === (s + D) % 7 ? `Off by one! Day ${D} is only ${D - 1} days after day 1.` : 'Remove full weeks, then count the extra days.'
    };
  });
  add('hard', 'window', 'Window rule', () => {
    const four = Math.random() < 0.5, core = four ? ['r', 'b', 'g', 'y'] : ['r', 'b', 'g'], k = core.length, n = rnd(40, 100);
    const given = four ? 3 : 2;
    return {
      prompt: four ? `Any 4 beads in a row are all different colours. Beads 1–3 are red, blue, green. Bead ${n}?` : `Any 3 beads in a row are red, blue and green in some order. Bead 1 red, bead 2 blue. Bead ${n}?`,
      visual: rowVisual('bead', core.slice(0, given), k, { far: n, numbers: true }),
      choices: colorChoices(core), answer: at(core, n),
      hints: [`Beads 1–${k} are all different. So are beads 2–${k + 1}. What must bead ${k + 1} be?`, `Bead ${k + 1} must equal bead 1, so the pattern repeats every ${k}.`],
      steps: [`Beads 1–${k} use all ${k} colours, and so do beads 2–${k + 1}.`, `So bead ${k + 1} must be the same as bead 1: the core is ${names(core)}.`, ...nthSteps(n, k, core.map(cname)).slice(1)],
      why: nthWhy(n, k, null, p => at(core, p))
    };
  });
  add('hard', 'count', 'Letter count', () => {
    const [word, L] = pick([['BANANA', 'A'], ['PATTERN', 'T'], ['LEARNFUN', 'N'], ['PUZZLE', 'Z'], ['RAINBOW', 'R']]); const k = word.length; let N; do { N = rnd(40, 90); } while (N % k === 0);
    const per = word.split('').filter(c => c === L).length, q = Math.floor(N / k), r = N % k, part = word.slice(0, r).split('').filter(c => c === L).length, ans = q * per + part;
    return {
      prompt: `${word}${word}${word}… How many ${L}s in the first ${N} letters?`, visual: rowVisual('letter', (word + word).split(''), k, { far: N, highlight: L }),
      choices: numChoices(ans, [q * per, (q + 1) * per, ans + 1, ans - 1]), answer: ans,
      hints: [`${word} has ${per} ${L}${per > 1 ? 's' : ''}.`, `${N} ÷ ${k} = ${q} words + ${r} letters.`],
      steps: [`One ${word} has ${per} ${L}${per > 1 ? 's' : ''}.`, `${N} ÷ ${k} = ${q} whole words, leftover ${r} letters (${word.slice(0, r) || '—'}).`, `${q} × ${per} = ${q * per}, plus ${part} in the leftover → ${ans}.`],
      why: v => v === q * per ? 'Check the leftover letters too!' : 'Count per word, then add the leftover part.'
    };
  });
  add('hard', 'digits', 'Endless decimal', () => {
    const f = pick([{ f: '1 ÷ 7', d: '142857' }, { f: '2 ÷ 7', d: '285714' }, { f: '3 ÷ 7', d: '428571' }, { f: '1 ÷ 13', d: '076923' }]), k = 6, n = rnd(20, 70), ans = +f.d[(n - 1) % k];
    const opts = uniq([ans, +f.d[n % k], +f.d[(n + 4) % k], +f.d[5], ...f.d.split('').map(Number)]).slice(0, 5).sort((a, b) => a - b);
    return {
      prompt: `${f.f} = 0.${f.d}${f.d}… What is digit ${n} after the point?`, visual: { kind: 'text', big: `0.${f.d}${f.d}…` },
      choices: opts.map(v => ({ value: v, label: String(v) })), answer: ans,
      hints: [`The block ${f.d} repeats: 6 digits.`, `${n} ÷ 6 — what is left over?`],
      steps: nthSteps(n, k, f.d.split(''), 'digit'), why: nthWhy(n, k, null, p => +f.d[(p - 1) % k])
    };
  });
  add('hard', 'turns', 'Backwards turns', () => {
    const s = rnd(0, 3), n = rnd(50, 150), ans = ((s - n) % 4 + 4) % 4;
    return {
      prompt: `The arrow starts pointing ${DIRS[s]}. It turns ¼ ANTI-clockwise each step. Where after ${n} steps?`, visual: { kind: 'arrow', start: s, cw: false, n },
      choices: DIRS.map((d, i) => ({ value: i, label: d, arrow: i })), answer: ans,
      hints: ['Anti-clockwise: up → left → down → right.', `${n} ÷ 4 — what is left over?`],
      steps: ['4 quarter turns = full turn, back to the start.', `${n} = ${Math.floor(n / 4)} × 4 + ${n % 4}.`, `From ${DIRS[s]}, ${n % 4} anti-clockwise quarter turn${n % 4 === 1 ? '' : 's'} → ${DIRS[ans]}.`],
      why: v => v === (s + n) % 4 ? 'That is clockwise! Anti-clockwise goes up → left → down → right.' : 'Throw away full turns, then turn the leftover.'
    };
  });

  /* ======================= BOSS BANK (contest-style originals) ======================= */
  const BOSS = [
    () => ({
      tag: 'window', prompt: '121 flags in a row, each red or white. ANY 6 flags next to each other have exactly 2 red. Flag 1 is red. How many red flags?',
      visual: rowVisual('emoji', ['🚩', '❔', '❔', '❔', '❔', '❔'], 6, { far: 121 }),
      choices: numChoices(41, [40, 42, 60, 20]), answer: 41,
      hints: ['Flags 1–6 and flags 2–7 both have 2 red. So flag 7 = flag 1!', 'The flags repeat every 6.'],
      steps: ['Flags 1–6 have 2 red, and flags 2–7 also have 2 red — so flag 7 must match flag 1. The pattern repeats every 6.', '121 = 20 × 6 + 1. The 20 full blocks give 20 × 2 = 40 red.', 'Flag 121 matches flag 1, which is red → 40 + 1 = 41.'],
      why: v => v === 40 ? 'Nearly! There is 1 flag left after the 20 blocks — what colour is it?' : 'Show that the flags repeat every 6 first.'
    }),
    () => ({
      tag: 'days', prompt: 'It is 9 o\'clock in the morning. What time will it be 100 hours later?', visual: { kind: 'text', big: '🕘 9 AM + 100 h = ?' },
      choices: ['1 AM', '5 AM', '9 AM', '1 PM', '7 PM'].map(v => ({ value: v, label: v })), answer: '1 PM',
      hints: ['24 hours later it is 9 AM again — a day is the core.', '100 ÷ 24 — what is left over?'],
      steps: ['Every 24 hours the clock is back at 9 AM.', '100 = 4 × 24 + 4.', '9 AM + 4 hours = 1 PM.'],
      why: v => v === '9 AM' ? '100 is not a whole number of days — 4 hours are left over.' : 'Remove full days (24 h) first.'
    }),
    () => ({
      tag: 'circle', prompt: '5 friends sit in a circle. The ball skips one friend each pass: Ali → Cam → Eva → … Who has it after 23 passes?', visual: { kind: 'circle', names: FRIENDS.slice(0, 5), start: 0, step: 2 },
      choices: FRIENDS.slice(0, 5).map((n, i) => ({ value: i, label: n })), answer: 1,
      hints: ['Follow it: Ali, Cam, Eva, Bea, Dev, Ali… ', 'After 5 passes it is back with Ali.'],
      steps: ['Order of holders: Ali → Cam → Eva → Bea → Dev → Ali. A core of 5 passes.', '23 = 4 × 5 + 3.', 'Pass 1: Cam, pass 2: Eva, pass 3: Bea → Bea.'],
      why: v => v === 3 ? 'Careful — the ball skips one friend each time. Write the holder order first.' : 'List who holds the ball after each pass until it returns to Ali.'
    }),
    () => ({
      tag: 'letters', prompt: 'LEARNFUNLEARNFUN… is written again and again. What is letter 2026?', visual: rowVisual('letter', 'LEARNFUN'.split(''), 8, { far: 2026 }),
      choices: ['L', 'E', 'A', 'N', 'U'].map(v => ({ value: v, label: v })), answer: 'E',
      hints: ['LEARNFUN has 8 letters.', '2026 ÷ 8: 8 × 253 = 2024.'],
      steps: ['The core LEARNFUN has 8 letters.', '2026 = 253 × 8 + 2 (because 8 × 253 = 2024).', 'Leftover 2 → 2nd letter: E.'],
      why: nthWhy(2026, 8, null, p => 'LEARNFUN'[(p - 1) % 8])
    }),
    () => ({
      tag: 'preperiod', prompt: 'A frog hops on 5 stones in a circle (1→2→3→4→5→1). On an odd stone it hops 1 stone; on an even stone it hops 2. It starts on stone 5. Where is it after 2026 hops?', visual: { kind: 'circle', names: ['1', '2', '3', '4', '5'], start: 4, step: 0, stones: true },
      choices: [1, 2, 3, 4, 5].map(v => ({ value: v, label: 'stone ' + v })), answer: 1,
      hints: ['Write the first hops: 5 → 1 → 2 → 4 → …', 'After the first hop it loops: 1, 2, 4, 1, 2, 4…'],
      steps: ['Hop 1: 5 is odd → +1 → stone 1. Hop 2: 1 → 2. Hop 3: 2 is even → +2 → 4. Hop 4: 4 → +2 → 1.', 'So after hop 1 the frog loops 1, 2, 4, 1, 2, 4… — a core of 3 hops (hops 1, 2, 3, then 4, 5, 6…).', '2026 = 675 × 3 + 1. Leftover 1 → same as hop 1 → stone 1.'],
      why: v => v === 4 ? 'Check the start: hop 1 lands on stone 1, so hops 1, 4, 7, … all land on stone 1.' : 'Write out hops until you see the loop.'
    }),
    () => ({
      tag: 'lastdigit', prompt: 'What is the last digit of 3 × 3 × 3 × … × 3 (2026 threes)?', visual: { kind: 'powers', base: 3, rows: 6 },
      choices: [1, 3, 5, 7, 9].map(v => ({ value: v, label: String(v) })), answer: 9,
      hints: ['Last digits: 3, 9, 7, 1, 3, 9, 7, 1…', '2026 ÷ 4 — what is left over?'],
      steps: ['Last digits of 3, 9, 27, 81, 243… go 3, 9, 7, 1 and repeat — a core of 4.', '2026 = 506 × 4 + 2.', 'Leftover 2 → 2nd in the cycle: 9.'],
      why: nthWhy(2026, 4, null, p => [3, 9, 7, 1][(p - 1) % 4])
    }),
    () => ({
      tag: 'days', prompt: 'Today is Wednesday. What day will it be 1000 days from today?', visual: { kind: 'days', start: 2 },
      choices: dayChoices(1, [2, 3]), answer: 1,
      hints: ['7 days later it is Wednesday again.', '1000 ÷ 7: 7 × 142 = 994.'],
      steps: ['Every 7 days it is Wednesday again.', '1000 = 142 × 7 + 6.', 'Wednesday + 6 days → Tuesday.'],
      why: v => v === 2 ? '1000 is not a whole number of weeks. 6 days are left over.' : 'Remove full weeks, then count the extra 6 days.'
    }),
    () => ({
      tag: 'reverse', prompt: 'The pattern red, blue, blue, red, blue, blue… continues. The 50th red bead is bead number…?', visual: rowVisual('bead', ['r', 'b', 'b', 'r', 'b', 'b'], 3, { highlight: 'r' }),
      choices: numChoices(148, [150, 147, 149, 151]), answer: 148,
      hints: ['Red beads are at 1, 4, 7, 10, …', 'Each red is 3 after the one before.'],
      steps: ['Red beads sit at 1, 4, 7, 10, … (+3 each time).', 'The 50th red is 49 jumps after the 1st.', '1 + 49 × 3 = 148.'],
      why: v => v === 150 ? '150 is the END of core 50 (a blue). Red is the FIRST bead of each core.' : v === 151 ? 'One jump too many — the 1st red needs 0 jumps.' : 'Write the red positions: 1, 4, 7… and find the rule.'
    }),
    () => ({
      tag: 'digits', prompt: 'Digits go up and down: 1 2 3 4 5 4 3 2 1 2 3 4 5 4 3 2 1 … What is digit 100?', visual: rowVisual('digit', '1234543212345432'.split(''), 8, { far: 100 }),
      choices: [1, 2, 3, 4, 5].map(v => ({ value: v, label: String(v) })), answer: 4,
      hints: ['Where does it start again? The core is 1 2 3 4 5 4 3 2 (the next 1 starts a new core).', 'The core has 8 digits. 100 ÷ 8?'],
      steps: ['Core: 1 2 3 4 5 4 3 2 — 8 digits (the 1 after it begins the next core).', '100 = 12 × 8 + 4.', 'Leftover 4 → 4th digit of the core: 4.'],
      why: v => v === 1 ? 'Watch out: the core is 8 digits, not 9 — the "1" at the end begins the next core.' : 'Find the true core length first.'
    }),
    () => ({
      tag: 'lcm', prompt: 'A red light flashes every 3 s, blue every 4 s, green every 5 s. All flash now. After how many seconds do all three flash together again?', visual: { kind: 'lights', periods: [3, 4, 5], len: 25 },
      choices: [12, 20, 30, 60, 120].map(v => ({ value: v, label: v + ' s' })), answer: 60,
      hints: ['Red and blue together: every 12 s.', 'When is a multiple of 12 also a multiple of 5?'],
      steps: ['Red & blue meet every 12 s (12 is in the 3 and 4 tables).', 'Now find the first multiple of 12 in the 5 table: 12, 24, 36, 48, 60.', 'All three meet at 60 s.'],
      why: v => v === 12 ? 'At 12 s red and blue flash — but green? 12 is not in the 5 table.' : 'Check each light separately.'
    }),
    () => ({
      tag: 'count', prompt: 'Mia writes 1, 2, 3, … 100 and colours them red, blue, yellow, red, blue, yellow… How many numbers are red?', visual: rowVisual('digit', ['1', '2', '3', '4', '5', '6'], 3, { far: 100, tint: ['r', 'b', 'y'] }),
      choices: numChoices(34, [33, 35, 50, 32]), answer: 34,
      hints: ['Red numbers: 1, 4, 7, 10…', '100 ÷ 3 = 33 leftover 1. Is the leftover red?'],
      steps: ['Each core of 3 numbers has 1 red.', '100 = 33 × 3 + 1 → 33 full cores → 33 red.', 'The leftover number (100) is the 1st of a new core → red. Total 34.'],
      why: v => v === 33 ? 'Almost! The leftover number 100 is red too.' : 'Count cores, then check the leftover.'
    })
  ];

  window.PQContent = { COLORS, POOL, DAYS, MOVES, DIRS, TEMPLATES: T, BOSS, rnd, pick, shuffle, ord, isPrimitive, randomCore, names, at, nthSteps,
    TAGS: {
      next: 'Spot the core & continue', missing: 'Fill a gap using the core', core: 'Identify the core (repeating unit)', nth: 'Find the n-th item by grouping',
      rem0: 'Leftover 0 → last item of the core', days: 'Days / clock cycles', turns: 'Rotation cycles (¼ turns)', count: 'Count an item inside N terms',
      circle: 'Passing around a circle', digits: 'Repeating digits', letters: 'Repeating words / letters', lastdigit: 'Last-digit cycles of powers',
      sum: 'Sum of a repeating list', lcm: 'Two cycles meet (common multiple)', reverse: 'Position of the k-th item', window: 'Window rule forces a repeat',
      preperiod: 'A start-up then a loop'
    }
  };
})();
