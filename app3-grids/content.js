/* Pattern Quest · App 3 — Number Grids (five "Dream Nights")
   Content: the five night lessons, question generators (easy / medium / hard) and the Boss bank.
   Every question carries: prompt, visual, answer, hints[], steps[] (worked solution), why(v) (misconception feedback), tag,
   plus `f` (the raw facts, used by the answer checker) and either choices[] or mode:'tap' (tap a square of the grid). */
(function () {
  const PAL = ['#FF4F8B', '#FFD23F', '#3DA5FF', '#2ED47A', '#8A5CFF', '#FF8A3D'];
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ord = n => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  const range = (a, b, st = 1) => { const r = []; for (let i = a; i <= b; i += st) r.push(i); return r; };
  const mult = (k, to) => range(k, to, k);
  const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const smallFactor = n => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return n; };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const lcm = (a, b) => a * b / gcd(a, b);
  const colOf = (n, w) => (n - 1) % w + 1, rowOf = (n, w) => Math.ceil(n / w);
  /** number at row r, column c (both from 1) of a snake grid: row 1 runs left→right, row 2 right→left, … */
  const snakeAt = (r, c, w) => (r - 1) * w + (r % 2 ? c : w - c + 1);
  const win3 = (m, w) => [m - w - 1, m - w, m - w + 1, m - 1, m, m + 1, m + w - 1, m + w, m + w + 1];
  const plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;

  function numChoices(ans, extra = [], min = 0, max = Infinity) {
    const set = new Set([ans]), ok = x => Number.isInteger(x) && x >= min && x <= max;
    extra.forEach(x => { if (ok(x) && set.size < 5) set.add(x); });
    for (let d = 1; set.size < 5 && d < 60; d++) { if (ok(ans + d)) set.add(ans + d); if (set.size < 5 && ok(ans - d)) set.add(ans - d); }
    return [...set].sort((a, b) => a - b).map(v => ({ value: v, label: String(v) }));
  }
  const textChoices = list => list.map(v => ({ value: v, label: String(v) }));
  const grid = (w, to, extra = {}) => Object.assign({ kind: 'grid', w, to }, extra);
  const piece = (cells, extra = {}) => Object.assign({ kind: 'piece', cells }, extra);

  /* ======================= THE FIVE DREAM NIGHTS (lesson data) ======================= */
  const NIGHTS = [
    {
      id: 'n1', icon: '🐾', name: 'Hop the Grid', lab: 'hop', color: '#FF8A3D', tag: 'hop', checks: ['hop', 'width', 'piece'],
      hook: { prompt: 'A grid has 10 numbers in each row. Start on 7. Hop down 6 rows, then right 2. Where do you land? Make a wild guess!', choices: [15, 67, 69, 72], answer: 69, visual: grid(10, 30, { here: 7, show: range(1, 10), more: true }) },
      step: { prompt: 'What does one hop DOWN always add?', choices: ['1', 'always 10', 'the row width', 'always 8'], answer: 'the row width', why: { '1': 'That is a hop to the right.', 'always 10': 'It was 10 in the first grid, but 8 in the second grid.', 'always 8': 'It was 8 in the second grid, but 10 in the first grid.' } },
      far: {
        prompt: 'Rows of 8. Start on 5 and hop down 4 rows. Where do you land?', answer: 37, choices: [9, 29, 37, 40, 45],
        base: grid(8, 40, { show: range(1, 8), here: 5, ask: 37 }), why: 'Each hop down adds a whole row: 8. Hop one row at a time.',
        clues: [{ say: 'Down 1: 5 + 8 = 13', show: [13], here: 13 }, { say: 'Down 2: 13 + 8 = 21', show: [21], here: 21 }, { say: 'Down 3: 21 + 8 = 29', show: [29], here: 29 }, { say: 'Down 4: 29 + 8 = ?  One more hop!' }],
        done: '5 + 4 × 8 = 37.'
      },
      rule: {
        title: 'THE HOP RULE',
        steps: ['Right adds <b>1</b>. Left takes away <b>1</b>.', 'Down adds one whole row. Up takes one whole row away.', '<span class="eqn">down = + <span class="box">row width</span></span>', 'So you can jump far without counting every square.'],
        say: ['Right adds one. Left takes away one.', 'Down adds one whole row. Up takes a whole row away.', 'Down means plus the row width.', 'So you can jump far without counting every square.']
      },
      use: { q1: 'Rows of 10. Going down 6 rows adds…', o1: ['6', '16', '60', '42'], a1: '60', w1: 'Each row down adds 10. You go down 6 rows.', q2: 'Start 7, add 60, then go right 2:', o2: [15, 67, 69, 72], a2: 69, w2: 'Add the down part to 7, then add 2 more for the two hops right.', explain: '7 + 60 + 2 = 69.' },
      real: 'Seat maps, spreadsheets, lockers and house numbers all use hops like this.'
    },
    {
      id: 'n2', icon: '🗓️', name: 'Rows of Seven', lab: 'width', color: '#3DA5FF', tag: 'column', checks: ['column', 'row', 'calendar', 'snake'],
      hook: { prompt: 'Numbers sit in rows of 7, like a calendar. Which column will 100 be in? Make a wild guess!', choices: [1, 2, 5, 7], answer: 2, visual: grid(7, 21, { heads: true, more: true }) },
      step: { prompt: 'Rows of 7. What do 3, 10, 17, 24, 31 share?', choices: ['they are all odd', 'leftover 3 after ÷ 7', 'they end in 3', 'they are in the 3 times table'], answer: 'leftover 3 after ÷ 7', why: { 'they are all odd': '10 and 24 are even.', 'they end in 3': 'Only 3 itself ends in 3.', 'they are in the 3 times table': '10 and 17 are not in the 3 times table.' } },
      far: {
        prompt: 'Rows of 7. Which column will 37 be in?', answer: 2, choices: [1, 2, 3, 5, 7],
        base: grid(7, 42, { heads: true, show: range(1, 14), ghostAsk: true }), why: 'Find where the last full row ends, then count on.',
        clues: [{ say: 'Each row ends on the 7 times table: 7, 14, 21, 28, 35.', show: [21, 28, 35], win: [7, 14, 21, 28, 35] }, { say: '36 starts the next row, so 36 is in column 1.', show: [36], win: [36] }, { say: '37 comes right after 36.', show: [37], win: [37] }],
        done: '37 ÷ 7 = 5 rows, leftover 2. So column 2.'
      },
      rule: {
        title: 'THE COLUMN RULE',
        steps: ['Divide the number by the <b>row width</b>.', 'The <b>leftover</b> tells you the column.', '<span class="eqn">37 ÷ 7 = 5 rows, leftover <span class="box">2</span> → column 2</span>', 'Leftover <b>0</b> means the <b>last</b> column.'],
        say: ['Divide the number by the row width.', 'The leftover tells you the column.', 'Thirty seven divided by seven is five rows, leftover two. So column two.', 'Leftover zero means the last column.']
      },
      use: { q1: '14 rows of 7 make 98. How many are left over from 100?', o1: ['0', '1', '2', '4'], a1: '2', w1: 'Take 98 away from 100.', q2: 'So 100 is in column…', o2: [1, 2, 5, 7], a2: 2, w2: 'The leftover is the column.', explain: '100 ÷ 7 = 14 rows, leftover 2. Column 2.' },
      real: 'Calendars work like this: the same weekday is always in the same column.'
    },
    {
      id: 'n3', icon: '🎨', name: 'Paint the Stripes', lab: 'paint', color: '#2ED47A', tag: 'stripes', checks: ['stripes', 'parity', 'table'],
      hook: { prompt: 'Paint every 4th number. In which grid do the painted squares stand in straight columns? Take a guess!', choices: ['rows of 6', 'rows of 7', 'rows of 8', 'rows of 10'], answer: 'rows of 8', visual: grid(5, 20, { paint: mult(4, 20) }) },
      step: { prompt: 'You paint every 5th number. Which grid gives straight columns?', choices: ['rows of 6', 'rows of 7', 'rows of 9', 'rows of 10'], answer: 'rows of 10', why: { 'rows of 6': '5 does not fit into 6 exactly, so the stripe slips sideways.', 'rows of 7': '5 does not fit into 7 exactly. The stripe slips.', 'rows of 9': '5 does not fit into 9 exactly. The stripe slips.' } },
      far: {
        prompt: 'Paint every 6th number. Which row width makes straight columns?', answer: 12, choices: [7, 8, 9, 10, 12], preview: true,
        base: grid(7, 48, { paint: mult(6, 48) }), why: 'Look: the painted squares lean. 6 must fit into the width with nothing left.',
        clues: [{ say: 'Rows of 8: 8 ÷ 6 leaves 2, so the paint slips.', w: 8 }, { say: 'Rows of 9: 9 ÷ 6 leaves 3. It still slips.', w: 9 }, { say: '6 fits exactly into 6, 12, 18… Which one can you pick?' }],
        done: '12 ÷ 6 = 2 with nothing left, so the columns stand straight.'
      },
      rule: {
        title: 'THE STRIPE RULE',
        steps: ['Paint every <b>k-th</b> number.', 'If k fits the row width <b>exactly</b>, you get straight columns.', 'If not, the paint <b>slips</b> and makes slanted stripes.', 'Every 2nd number: even width → stripes, odd width → <b>checkerboard</b>.'],
        say: ['Paint every k-th number.', 'If it fits the row width exactly, you get straight columns.', 'If not, the paint slips sideways and makes slanted stripes.', 'For every second number, an odd width makes a checkerboard.']
      },
      use: { q1: 'Painted squares make straight columns when…', o1: ['the width is odd', 'the number fits the width exactly', 'the width is big'], a1: 'the number fits the width exactly', w1: 'Remember what happened when you moved the slider.', q2: 'Which width does 4 fit exactly?', o2: ['rows of 6', 'rows of 7', 'rows of 8', 'rows of 10'], a2: 'rows of 8', w2: 'Count in 4s: 4, 8, 12… Which width is on the list?', explain: '8 ÷ 4 = 2 with nothing left, so rows of 8 give straight columns.' },
      real: 'Wallpaper, knitting patterns and pixel art are painted grids.'
    },
    {
      id: 'n4', icon: '🧱', name: 'Unbreakable Numbers', lab: 'sieve', color: '#FF4F8B', tag: 'prime', checks: ['prime'],
      hook: { prompt: 'Some numbers of blocks can never be split into equal rows. How many of those are there from 1 to 50? Take a guess!', choices: [10, 15, 20, 25], answer: 15, visual: grid(5, 13, { blocks: true }) },
      step: { prompt: 'Which numbers survived the zapping?', choices: ['all the odd numbers', 'numbers with no equal rows', 'numbers that end in 3', 'the small numbers'], answer: 'numbers with no equal rows', why: { 'all the odd numbers': '9 and 15 are odd, but they got zapped. 2 is even, and it survived!', 'numbers that end in 3': '33 ends in 3, but it got zapped: 3 rows of 11.', 'the small numbers': '4 is small, but it got zapped. 47 is big, and it survived.' } },
      far: {
        prompt: 'Here are 51 blocks. Is 51 unbreakable?', answer: 'No: 3 equal rows', choices: ['Yes, unbreakable', 'No: 2 equal rows', 'No: 3 equal rows', 'No: 5 equal rows'],
        base: grid(17, 51, { blocks: true, scatter: true }), why: 'Test it! Try 2 rows, then 3 rows, then 5 rows, and look for leftovers.',
        clues: [{ say: '2 rows: 25 and 25, with 1 left over.', w: 25, scatter: false, left: [51] }, { say: '5 rows of 10, with 1 left over.', w: 10, scatter: false, left: [51] }, { say: '3 rows of 17. Nothing left over!', w: 17, scatter: false, left: [] }],
        done: '51 = 3 × 17. It only looks unbreakable!'
      },
      rule: {
        title: 'THE UNBREAKABLE RULE',
        steps: ['A number that makes <b>equal rows</b> can be broken (6 = 2 × 3).', 'A number that only makes <b>one long row</b> is unbreakable.', 'Mathematicians call these <b>prime numbers</b>: 2, 3, 5, 7, 11, 13…', 'To test a number up to 100, only try <b>2, 3, 5 and 7</b>.'],
        say: ['If a number makes equal rows, it can be broken.', 'If it only makes one long row, it is unbreakable.', 'Mathematicians call these prime numbers.', 'To test a number up to one hundred, only try two, three, five and seven.']
      },
      use: { q1: 'Which zappers cleaned the whole grid up to 50?', o1: ['only 2', '2 and 3', '2, 3, 5 and 7', 'every number up to 50'], a1: '2, 3, 5 and 7', w1: '49 is 7 × 7, so you need 7 too. After that, everything broken is already gone.', q2: 'How many numbers were left standing?', o2: [14, 15, 16, 25], a2: 15, w2: 'Count them: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47.', explain: '2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47: that is 15 unbreakable numbers.' },
      real: 'Secret codes on the internet are built from giant unbreakable numbers.'
    },
    {
      id: 'n5', icon: '🪟', name: 'Magic Windows', lab: 'window', color: '#8A5CFF', tag: 'window', checks: ['window'],
      hook: { prompt: 'A 3 by 3 window sits on a calendar. The middle number is 17. What do all nine numbers add up to? Take a guess!', choices: [51, 136, 153, 170], answer: 153, visual: piece([[0, 0, ''], [0, 1, ''], [0, 2, ''], [1, 0, ''], [1, 1, '17', 'here'], [1, 2, ''], [2, 0, ''], [2, 1, ''], [2, 2, '']]) },
      step: { prompt: 'Total of all nine = middle number times…', choices: ['3', '6', '7', '9'], answer: '9', why: { '3': 'That gives only one row of the window.', '6': 'Check your table: 10 × 6 is not 90.', '7': 'The rows are 7 wide, but the window has nine numbers.' } },
      far: {
        prompt: 'Now a grid with rows of 10. The middle is 45. What is the total of all nine?', answer: 405, choices: [135, 315, 405, 415, 450],
        base: grid(10, 70, { from: 21, show: win3(45, 10), win: win3(45, 10), here: 45 }), why: 'Look for pairs across the middle. What does each pair make?',
        clues: [{ say: '34 + 56 = 90. That is two 45s!', pair: [34, 56] }, { say: '35 + 55 = 90. Two more 45s.', pair: [35, 55] }, { say: '36 + 54 = 90 and 44 + 46 = 90.', pair: [36, 54, 44, 46] }, { say: 'Four pairs of 90, and the middle 45. Add them up!', pair: [45] }],
        done: '45 × 9 = 405. The trick works for any row width!'
      },
      rule: {
        title: 'THE WINDOW RULE',
        steps: ['Pick two squares <b>opposite</b> each other.', 'One is bigger than the middle, one is smaller by the <b>same</b> amount.', 'So every pair makes <b>two middles</b>.', '<span class="eqn">total = 9 × <span class="box">middle</span></span>'],
        say: ['Pick two squares opposite each other.', 'One is bigger than the middle. One is smaller by the same amount.', 'So every pair makes two middles.', 'Total equals nine times the middle.']
      },
      use: { q1: 'The middle is 17. Which calculation gives the total?', o1: ['17 × 3', '17 × 7', '17 × 9', '17 + 9'], a1: '17 × 9', w1: 'There are nine squares, and together they balance to nine middles.', q2: 'So the total is…', o2: [51, 136, 153, 170], a2: 153, w2: '17 × 10 is 170. Take away one 17.', explain: '17 × 9 = 153.' },
      real: 'Show this as a magic trick: ask a friend for the middle date, and say the total first!'
    }
  ];

  /* ======================= QUESTION GENERATORS ======================= */
  const T = [];
  const add = (level, tag, title, gen) => T.push({ id: tag + '-' + level + '-' + (T.length + 1), level, tag, title, gen });

  /* ---------------- EASY ---------------- */
  add('easy', 'hop', 'One hop', () => {
    const w = rnd(5, 7), to = w * 5, dir = pick(['down', 'up', 'right', 'left']), s = (rnd(2, 4) - 1) * w + rnd(2, w - 1);
    const d = { down: w, up: -w, right: 1, left: -1 }[dir], ans = s + d;
    return {
      f: { w, s, d: dir }, mode: 'tap', prompt: `You are on ${s}. Hop ${dir} 1. Which number is there? Tap its square, then read it!`, visual: grid(w, to, { here: s, show: [...range(1, w), s] }), answer: ans,
      hints: [dir === 'down' || dir === 'up' ? `Move one row ${dir}, in the same column.` : `Move one square to the ${dir}.`, dir === 'down' || dir === 'up' ? `The rows are ${w} long.` : 'Left and right change the number by 1.'],
      steps: [dir === 'down' ? `Down adds one row of ${w}.` : dir === 'up' ? `Up takes away one row of ${w}.` : dir === 'right' ? 'Right adds 1.' : 'Left takes away 1.', `${s} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${ans}.`],
      why: v => v === s - d ? 'That is the opposite direction!' : `Start on the glowing ${s} and move just one square ${dir}.`
    };
  });
  add('easy', 'hop', 'Hop on a 10-grid', () => {
    const c = rnd(1, 6), s = 10 * rnd(0, 4) + c, a = rnd(2, 4), b = rnd(1, 10 - c > 3 ? 3 : 10 - c), ans = s + 10 * a + b;
    return {
      f: { w: 10, s, dr: a, dc: b }, prompt: `Rows of 10. Start on ${s}. Hop down ${a}, then right ${b}. Where do you land?`, visual: grid(10, 100, { here: s, show: [...range(1, 10), s] }),
      choices: numChoices(ans, [s + a + b, s + 10 * b + a, s + 10 * a, ans + 10]), answer: ans,
      hints: ['Down 1 adds 10. Right 1 adds 1.', `Down ${a} adds ${10 * a}.`],
      steps: [`Down ${a} adds ${a} × 10 = ${10 * a}.`, `Right ${b} adds ${b}.`, `${s} + ${10 * a} + ${b} = ${ans}.`],
      why: v => v === s + a + b ? 'A hop down adds 10, not 1.' : v === s + 10 * b + a ? `You swapped them: down ${a}, right ${b}.` : v === s + 10 * a ? `Almost! Now hop right ${b}.` : 'Do the down hops first, then the right hops.'
    };
  });
  add('easy', 'piece', 'Missing piece', () => {
    const m = 10 * rnd(1, 8) + rnd(2, 9), spots = [[0, 1, m - 10, 'above'], [2, 1, m + 10, 'below'], [1, 0, m - 1, 'left of'], [1, 2, m + 1, 'right of']], q = pick(spots), ans = q[2];
    return {
      f: { w: 10, m, dr: q[0] - 1, dc: q[1] - 1 }, prompt: `This piece fell out of a grid with rows of 10. What is the hidden number?`, visual: piece([[1, 1, String(m), 'here'], ...spots.map(x => [x[0], x[1], x === q ? '?' : '', x === q ? 'ask' : ''])]),
      choices: numChoices(ans, [m + 1, m - 1, m + 10, m - 10, m + 11], 1), answer: ans,
      hints: [`The ? is ${q[3]} ${m}.`, 'Up and down change by 10. Left and right change by 1.'],
      steps: [`The ? is ${q[3]} ${m}.`, `${q[0] === 0 ? 'Up takes away 10' : q[0] === 2 ? 'Down adds 10' : q[1] === 0 ? 'Left takes away 1' : 'Right adds 1'}: ${m} ${ans > m ? '+' : '−'} ${Math.abs(ans - m)} = ${ans}.`],
      why: () => `Is the ? above, below, left or right of ${m}? Up and down are 10s.`
    };
  });
  add('easy', 'width', 'How long is a row?', () => {
    const w = rnd(5, 12), a = rnd(2, w - 1), b = a + w;
    return {
      f: { a, b }, prompt: `In a grid, ${b} sits right under ${a}. How many numbers are in each row?`, visual: piece([[0, 0, String(a)], [1, 0, String(b)]]),
      choices: numChoices(w, [w - 1, w + 1, a, b], 2), answer: w,
      hints: [`Going down 1 adds one whole row.`, `How far is it from ${a} to ${b}?`],
      steps: ['One hop down adds the row width.', `${b} − ${a} = ${w}, so each row has ${w} numbers.`],
      why: v => v === a || v === b ? 'That is a number in the grid. Find the jump between them.' : `Work out ${b} − ${a}.`
    };
  });
  add('easy', 'column', 'Down the column', () => {
    const w = rnd(5, 9), c = rnd(1, w), ans = c + 3 * w;
    return {
      f: { w, r: 4, c }, prompt: `Rows of ${w}. What is the next number in the glowing column?`, visual: grid(w, 3 * w, { win: [c, c + w, c + 2 * w], more: true }),
      choices: numChoices(ans, [c + 2 * w + 1, ans + w, ans - 1]), answer: ans,
      hints: [`Look: ${c}, ${c + w}, ${c + 2 * w}… What is the jump?`, `Each jump is +${w}.`],
      steps: [`The column goes ${c}, ${c + w}, ${c + 2 * w}: each jump is +${w}.`, `${c + 2 * w} + ${w} = ${ans}.`],
      why: v => v === c + 2 * w + 1 ? 'That is the square to the right, not below.' : `Add one whole row: +${w}.`
    };
  });
  add('easy', 'calendar', 'Weeks later', () => {
    const d = rnd(1, 10), lead = rnd(0, 6), k = rnd(1, 2), wd = LONG[(d - 1 + lead) % 7], ans = d + 7 * k;
    return {
      f: { d, k }, prompt: `The ${ord(d)} is a ${wd}. What date is the ${wd} ${k === 1 ? 'one week' : 'two weeks'} later?`, visual: grid(7, 30, { lead, heads: DAYS, here: d, show: range(1, d) }),
      choices: numChoices(ans, [d + 5 * k, ans + 1, ans - 1, d + k], 1, 31), answer: ans,
      hints: ['One week later is one row down.', 'One week is 7 days.'],
      steps: ['A week is 7 days: one row down.', k === 1 ? `${d} + 7 = ${ans}.` : `${d} + 7 + 7 = ${ans}.`, `So it is the ${ord(ans)}.`],
      why: v => v === d + 5 * k ? 'A school week has 5 days, but a full week has 7.' : 'Go straight down the same weekday column.'
    };
  });
  add('easy', 'stripes', 'Forgotten paint', () => {
    const k = rnd(3, 5), w = pick([5, 6, 7]), to = w * 4, ms = mult(k, to), ans = pick(ms.slice(1, -1));
    return {
      f: { k, to, missing: ans }, mode: 'tap', prompt: `Every ${ord(k)} number is painted, but one was forgotten! Tap it.`, visual: grid(w, to, { paint: ms.filter(x => x !== ans) }), answer: ans,
      hints: [`Count in ${k}s: ${ms.slice(0, 3).join(', ')}…`, `It is between ${ans - k} and ${ans + k}.`],
      steps: [`The painted numbers are the ${k} times table: ${ms.join(', ')}.`, `${ans} is on the list but has no paint.`],
      why: v => ms.includes(v) ? 'That one is already painted.' : `${v} is not in the ${k} times table. Count in ${k}s.`
    };
  });
  add('easy', 'parity', 'Odd or even below?', () => {
    const w = rnd(5, 10), n = rnd(1, w), ans = (n + w) % 2 ? 'odd' : 'even';
    return {
      f: { w, n }, prompt: `Rows of ${w}. Is the number right below ${n} odd or even?`, visual: grid(w, 2 * w, { here: n, show: range(1, w), ask: n + w }),
      choices: textChoices(['odd', 'even', 'we cannot tell']), answer: ans,
      hints: [`Down adds ${w}.`, `${n} + ${w} = ?`],
      steps: [`Down adds one row: ${n} + ${w} = ${n + w}.`, `${n + w} is ${ans}.`, w % 2 ? 'An odd row width flips odd and even every row.' : 'An even row width keeps the whole column the same.'],
      why: v => v === 'we cannot tell' ? `We can! Down always adds ${w}.` : `Work it out: ${n} + ${w}.`
    };
  });
  add('easy', 'prime', 'Spot the unbreakable', () => {
    const p = pick([11, 13, 17, 19, 23]), comps = shuffle([9, 12, 14, 15, 16, 18, 20, 21, 22, 24]).slice(0, 4), list = [p, ...comps].sort((a, b) => a - b);
    return {
      f: { list }, prompt: 'Which number of blocks can NOT be split into equal rows?', visual: { kind: 'blockset', nums: list },
      choices: textChoices(list), answer: p,
      hints: ['Even numbers (bigger than 2) always make 2 equal rows.', 'Then test for 3 equal rows.'],
      steps: [...comps.sort((a, b) => a - b).map(c => `${c} = ${smallFactor(c)} × ${c / smallFactor(c)}.`), `${p} only makes one long row. It is unbreakable.`],
      why: v => `${v} breaks: ${smallFactor(v)} rows of ${v / smallFactor(v)}.`
    };
  });
  add('easy', 'prime', 'Find the equal rows', () => {
    const [n, a] = pick([[15, 5], [21, 7], [25, 5], [35, 7], [27, 9], [33, 3], [55, 5], [49, 7]]), bad = shuffle(range(2, 10).filter(x => n % x)).slice(0, 3), list = [a, ...bad].sort((x, y) => x - y);
    return {
      f: { n, list }, prompt: `${n} blocks. Which row length leaves nothing over?`, visual: grid(10, n, { blocks: true, scatter: true }),
      choices: list.map(v => ({ value: v, label: 'rows of ' + v })), answer: a,
      hints: [`Count in steps. Do you land exactly on ${n}?`, `Try the ${a} times table.`],
      steps: [`Count in ${a}s: ${mult(a, n).join(', ')}.`, `${n} = ${n / a} rows of ${a}, with nothing left over.`],
      why: v => `Rows of ${v}: ${Math.floor(n / v)} full ${Math.floor(n / v) === 1 ? 'row' : 'rows'}, and ${n % v} left over.`
    };
  });
  add('easy', 'spot', 'Bug in the grid', () => {
    const w = rnd(5, 7), to = w * 4, n = rnd(w + 2, to - 2), fake = pick([n + 10, n + 2, n - 2, n + 3]);
    return {
      f: { w, to, n }, mode: 'tap', prompt: 'One square shows the wrong number. Tap the bug!', visual: grid(w, to, { bug: { [n]: fake } }), answer: n,
      hints: ['Read along each row. Every step should be +1.', `Look closely at row ${rowOf(n, w)}.`],
      steps: [`Row ${rowOf(n, w)} should go ${range((rowOf(n, w) - 1) * w + 1, rowOf(n, w) * w).join(', ')}.`, `The square with ${fake} should be ${n}.`],
      why: () => 'That one is right: it is 1 more than the square before it.'
    };
  });
  add('easy', 'window', 'Three in a row', () => {
    const m = rnd(6, 40), ans = 3 * m;
    return {
      f: { nums: [m - 1, m, m + 1] }, prompt: `Three neighbours: ${m - 1}, ${m}, ${m + 1}. What do they add up to?`, visual: piece([[0, 0, String(m - 1)], [0, 1, String(m), 'here'], [0, 2, String(m + 1)]]),
      choices: numChoices(ans, [3 * m + 1, 3 * m - 1, 3 * (m + 1), 2 * m]), answer: ans,
      hints: ['Move 1 from the last number to the first.', `Then you have ${m} + ${m} + ${m}.`],
      steps: [`Move 1 from ${m + 1} to ${m - 1}.`, `Now it is ${m} + ${m} + ${m}.`, `3 × ${m} = ${ans}.`],
      why: v => v === 2 * m ? 'That is only the two outside numbers.' : 'The outside numbers balance to two middles.'
    };
  });

  /* ---------------- MEDIUM ---------------- */
  add('medium', 'column', 'Which column?', () => {
    const w = rnd(6, 9), n = rnd(3 * w + 1, 95), ans = colOf(n, w), q = Math.floor(n / w), left = n % w;
    return {
      f: { w, n }, prompt: `Rows of ${w}. Which column will ${n} be in?`, visual: grid(w, 2 * w, { heads: true, more: true }),
      choices: numChoices(ans, [q, left + 1, rowOf(n, w), 1, w], 1, w), answer: ans,
      hints: [`Rows end on ${w}, ${2 * w}, ${3 * w}… Get close to ${n}.`, `${n} ÷ ${w} = ${q}, leftover ${left}.`],
      steps: [`${q} rows of ${w} make ${q * w}.`, `${n} − ${q * w} = ${left} left over.`, left ? `Leftover ${left} → column ${ans}.` : `Leftover 0 → the last column, ${ans}.`],
      why: v => left === 0 && v === 1 ? 'Leftover 0 means the row is full, so it is the LAST column.' : v === q || v === rowOf(n, w) ? 'That tells you about the row. The leftover gives the column.' : 'Find the last full row, then count on.'
    };
  });
  add('medium', 'row', 'Which row?', () => {
    const w = rnd(6, 9), n = rnd(4 * w + 1, 95), ans = rowOf(n, w), q = Math.floor(n / w);
    return {
      f: { w, n }, prompt: `Rows of ${w}. Which row will ${n} be in?`, visual: grid(w, 2 * w, { more: true }),
      choices: numChoices(ans, [q, colOf(n, w), ans + 1, ans - 1], 1), answer: ans,
      hints: [`Row 1 ends on ${w}, row 2 ends on ${2 * w}…`, `Row ${ans - 1} ends on ${(ans - 1) * w}.`],
      steps: [`Row ${ans - 1} ends on ${(ans - 1) * w}. Row ${ans} ends on ${ans * w}.`, `${n} is after ${(ans - 1) * w}${n === ans * w ? ' and ends the row' : ` and before ${ans * w}`}.`, `So ${n} is in row ${ans}.`],
      why: v => v === q && n % w ? `${q} rows are full, and then ${n} starts in the next one.` : v === colOf(n, w) ? 'That is the column. We want the row.' : 'Find where each row ends.'
    };
  });
  add('medium', 'hop', 'Long trip', () => {
    const w = rnd(6, 9), c = rnd(2, w - 2), s = w + c, dn = rnd(3, 6), up = rnd(1, 2), b = rnd(1, Math.min(3, w - c)), ans = s + (dn - up) * w + b;
    return {
      f: { w, s, dr: dn - up, dc: b }, prompt: `Rows of ${w}. Start on ${s}. Down ${dn}, right ${b}, up ${up}. Where do you land?`, visual: grid(w, 3 * w, { here: s, more: true }),
      choices: numChoices(ans, [s + (dn + up) * w + b, s + (dn - up) * 10 + b, ans - b, ans - w], 1), answer: ans,
      hints: [`Down ${dn} and up ${up} is the same as down ${dn - up}.`, `Each row is ${w}.`],
      steps: [`Down ${dn} then up ${up} = down ${dn - up}.`, `${dn - up} × ${w} = ${(dn - up) * w}.`, `${s} + ${(dn - up) * w} + ${b} = ${ans}.`],
      why: v => v === s + (dn + up) * w + b ? 'Up takes rows away. It does not add them.' : v === s + (dn - up) * 10 + b ? `These rows are ${w} long, not 10.` : v === ans - b ? `Do not forget right ${b}.` : 'Put the down and up hops together first.'
    };
  });
  add('medium', 'piece', 'Zigzag piece', () => {
    const w = rnd(6, 9), s = w * rnd(1, 4) + rnd(2, w - 2), ans = s + 2 * w + 1;
    return {
      f: { w, s, dr: 2, dc: 1 }, prompt: `This piece comes from a grid with rows of ${w}. What is the hidden number?`, visual: piece([[0, 0, String(s), 'here'], [1, 0, ''], [1, 1, ''], [2, 1, '?', 'ask']]),
      choices: numChoices(ans, [s + 21, s + 2 * w, s + 2 * w - 1, s + w + 1, s + 3]), answer: ans,
      hints: [`Walk to the ?: down, right, down.`, `Down adds ${w}, right adds 1.`],
      steps: [`Down: ${s} + ${w} = ${s + w}.`, `Right: ${s + w} + 1 = ${s + w + 1}.`, `Down: ${s + w + 1} + ${w} = ${ans}.`],
      why: v => v === s + 21 ? `That would be right for rows of 10. Here rows have ${w}.` : v === s + 2 * w ? 'Remember the one step to the right.' : v === s + 2 * w - 1 ? 'The ? is to the right, so add 1.' : 'Walk square by square and fill in each number.'
    };
  });
  add('medium', 'width', 'Diagonal clue', () => {
    const w = rnd(6, 12), c = rnd(1, w - 1), a = w * rnd(0, 3) + c, b = a + w + 1;
    return {
      f: { a, b }, prompt: `${b} sits one down and one right from ${a}. How long is each row?`, visual: piece([[0, 0, String(a), 'here'], [0, 1, ''], [1, 0, ''], [1, 1, String(b), 'here']]),
      choices: numChoices(w, [w + 1, w + 2, w - 1], 2), answer: w,
      hints: [`From ${a} to ${b} is ${b - a}.`, 'That jump is one row plus 1 more.'],
      steps: [`${b} − ${a} = ${b - a}.`, 'Down 1 adds a row. Right 1 adds 1.', `So the row is ${b - a} − 1 = ${w} long.`],
      why: v => v === w + 1 ? 'That is the whole jump. Take off the 1 for the step right.' : v === w + 2 ? 'Take off the step right. Do not add it.' : `Start with ${b} − ${a}.`
    };
  });
  add('medium', 'calendar', 'What day is it?', () => {
    const d = rnd(1, 9), i = rnd(0, 6), e = d + rnd(10, 20), gap = e - d, ans = LONG[(i + gap) % 7], lead = ((i - (d - 1)) % 7 + 7) % 7;
    return {
      f: { d, i, e }, prompt: `The ${ord(d)} is a ${LONG[i]}. What day is the ${ord(e)}?`, visual: grid(7, 31, { lead, heads: DAYS, here: d, show: range(1, d) }),
      choices: textChoices(LONG.filter((x, j) => [0, 1, 2, 6, 3].map(k => (i + gap + k) % 7).includes(j))), answer: ans,
      hints: [`Jump in weeks: ${mult(7, 14).map(k => d + k).join(', ')}… are all ${LONG[i]}s.`, `From the ${ord(d)} to the ${ord(e)} is ${gap} days.`],
      steps: [`From ${d} to ${e} is ${gap} days.`, `${gap} = ${Math.floor(gap / 7)} ${Math.floor(gap / 7) === 1 ? 'week' : 'weeks'} and ${plural(gap % 7, 'day')}.`, gap % 7 ? `${plural(gap % 7, 'day')} after ${LONG[i]} is ${ans}.` : `Only whole weeks, so it is ${ans} again.`],
      why: () => `Whole weeks keep the weekday. Only the leftover days move it.`
    };
  });
  add('medium', 'calendar', 'Five of them', () => {
    const len = pick([30, 31]), i = rnd(0, 6), n = len - 28, set = range(0, n - 1).map(k => LONG[(i + k) % 7]), fiveQ = Math.random() < .5, j = fiveQ ? rnd(0, n - 1) : rnd(n, 6), day = LONG[(i + j) % 7], ans = fiveQ ? 5 : 4;
    return {
      f: { len, i, day: (i + j) % 7 }, prompt: `A month has ${len} days and starts on a ${LONG[i]}. How many ${day}s does it have?`, visual: grid(7, len, { lead: i, heads: DAYS, show: range(1, 7) }),
      choices: numChoices(ans, [3, 4, 5, 6], 3, 7).slice(0, 4), answer: ans,
      hints: ['4 full weeks use 28 days, so every weekday comes 4 times.', `${len - 28} extra days are left. Which weekdays are they?`],
      steps: ['28 days = 4 of every weekday.', `${len} − 28 = ${n} extra days: ${set.join(', ')}.`, `${day} is ${fiveQ ? '' : 'not '}an extra day, so there are ${ans}.`],
      why: () => `Every weekday comes 4 times. Then check the ${n} extra days at the end.`
    };
  });
  add('medium', 'stripes', 'Straight columns', () => {
    const k = rnd(3, 7), good = k * pick(k <= 4 ? [2, 3] : [2]), bad = shuffle(range(k + 1, k * 3).filter(x => x % k)).slice(0, 3), list = [good, ...bad].sort((a, b) => a - b), show = k === 4 ? 6 : k + 2;
    return {
      f: { k, list }, prompt: `Every ${ord(k)} number is painted. Which row width makes straight columns?`, visual: grid(show, show * 4, { paint: mult(k, show * 4) }),
      choices: list.map(v => ({ value: v, label: 'rows of ' + v })), answer: good,
      hints: [`${k} must fit into the width with nothing left.`, `Count in ${k}s: ${mult(k, k * 3).join(', ')}…`],
      steps: [`Straight columns need a width in the ${k} times table.`, `${k} times table: ${mult(k, k * 3).join(', ')}…`, `${good} is on the list. ${bad.join(', ')} are not.`],
      why: v => `${v} ÷ ${k} leaves ${v % k}, so the paint slips by ${v % k} each row.`
    };
  });
  add('medium', 'stripes', 'Count the paint', () => {
    const k = rnd(3, 9), N = rnd(40, 100), ans = Math.floor(N / k);
    return {
      f: { k, N }, prompt: `Numbers 1 to ${N}. Every ${ord(k)} number is painted. How many are painted?`, visual: grid(10, 30, { paint: mult(k, 30), more: true }),
      choices: numChoices(ans, [ans + 1, ans - 1, k, N - ans]), answer: ans,
      hints: [`Count how many ${k}s fit into ${N}.`, `${k} × ${ans} = ${k * ans}.`],
      steps: [`${N} ÷ ${k} = ${ans}${N % k ? `, leftover ${N % k}` : ''}.`, N % k ? 'The leftover numbers do not reach the next painted one.' : 'It fits exactly.', `So ${ans} numbers are painted.`],
      why: v => v === ans + 1 ? `${k} × ${ans + 1} = ${k * (ans + 1)}. That is past ${N}.` : v === ans - 1 ? `One more fits: ${k} × ${ans} = ${k * ans}.` : `Divide ${N} by ${k}.`
    };
  });
  add('medium', 'parity', 'Checkerboard', () => {
    const good = pick([5, 7, 9, 11]), list = [good, ...shuffle([4, 6, 8, 10, 12]).slice(0, 3)].sort((a, b) => a - b);
    return {
      f: { list }, prompt: 'All the even numbers are painted. Which row width makes a checkerboard?', visual: grid(6, 24, { paint: mult(2, 24) }),
      choices: list.map(v => ({ value: v, label: 'rows of ' + v })), answer: good,
      hints: ['In a checkerboard, the square below a painted one is NOT painted.', 'Down must turn even into odd.'],
      steps: ['Below an even number we need an odd number.', 'Even + odd = odd, so the row width must be odd.', `Only ${good} is odd.`],
      why: v => `${v} is even, so even numbers stay above even numbers. That makes stripes.`
    };
  });
  add('medium', 'window', '3 by 3 window', () => {
    const w = rnd(6, 10), m = w * rnd(1, 4) + rnd(2, w - 1), ans = 9 * m;
    return {
      f: { w, m }, prompt: `Rows of ${w}. A 3 by 3 window has ${m} in the middle. What do all nine numbers add up to?`, visual: piece(win3(m, w).map((v, i) => [Math.floor(i / 3), i % 3, i === 4 ? String(m) : '', i === 4 ? 'here' : ''])),
      choices: numChoices(ans, [3 * m, 8 * m, 10 * m, w * m, ans + 9]), answer: ans,
      hints: ['Opposite squares always make two middles.', `Nine squares → 9 × ${m}.`],
      steps: ['Each opposite pair adds to two middles.', 'Four pairs and the middle = nine middles.', `9 × ${m} = ${ans}.`],
      why: v => v === 3 * m ? 'That is only the middle row.' : v === 8 * m ? 'Count the middle square too.' : v === w * m ? `The row width does not matter. There are nine squares.` : `Work out ${m} × 10, then take away ${m}.`
    };
  });
  add('medium', 'window', '2 by 2 window', () => {
    const w = rnd(6, 10), a = w * rnd(0, 4) + rnd(1, w - 1), ans = 4 * a + 2 * w + 2;
    return {
      f: { w, a }, prompt: `Rows of ${w}. A 2 by 2 window has ${a} in its top left corner. What do the four numbers add up to?`, visual: piece([[0, 0, String(a), 'here'], [0, 1, ''], [1, 0, ''], [1, 1, '']]),
      choices: numChoices(ans, [4 * a, 4 * a + 22, 4 * a + 6, ans - 1, ans + 2]), answer: ans,
      hints: [`Fill in the other three: ${a} + 1, ${a} + ${w}, ${a} + ${w + 1}.`, 'The two diagonals have the same total.'],
      steps: [`The numbers are ${a}, ${a + 1}, ${a + w}, ${a + w + 1}.`, `Diagonals: ${a} + ${a + w + 1} = ${2 * a + w + 1} and ${a + 1} + ${a + w} = ${2 * a + w + 1}.`, `2 × ${2 * a + w + 1} = ${ans}.`],
      why: v => v === 4 * a ? 'The other three squares are bigger than the corner.' : v === 4 * a + 22 && w !== 10 ? `That is for rows of 10. Here rows have ${w}.` : 'Fill in all four squares first.'
    };
  });
  add('medium', 'window', 'Plus window', () => {
    const w = rnd(6, 10), m = w * rnd(1, 4) + rnd(2, w - 1), ans = 5 * m;
    return {
      f: { w, m }, prompt: `Rows of ${w}. This plus shape has ${m} in the middle. What do its five numbers add up to?`, visual: piece([[0, 1, ''], [1, 0, ''], [1, 1, String(m), 'here'], [1, 2, ''], [2, 1, '']]),
      choices: numChoices(ans, [4 * m, 9 * m, 3 * m, ans + w]), answer: ans,
      hints: ['Left and right make two middles.', 'Up and down make two middles too.'],
      steps: [`Left + right = ${m - 1} + ${m + 1} = ${2 * m}.`, `Up + down = ${m - w} + ${m + w} = ${2 * m}.`, `${2 * m} + ${2 * m} + ${m} = ${ans}.`],
      why: v => v === 4 * m ? 'Count the middle square too.' : v === 9 * m ? 'That is the full 3 by 3 window. The plus has five squares.' : 'Use opposite pairs around the middle.'
    };
  });
  add('medium', 'prime', 'Next unbreakable', () => {
    const s = pick([20, 24, 32, 38, 44, 48, 54, 62, 68, 74, 80, 84, 90]); let p = s; while (!isPrime(p)) p++;
    return {
      f: { s }, prompt: `What is the first unbreakable number after ${s}?`, visual: grid(5, s + 10, { from: s + 1 }),
      choices: numChoices(p, range(s + 1, s + 12).filter(x => x % 2 && x !== p), s + 1), answer: p,
      hints: ['Skip the even numbers.', 'Test each odd one with 3, 5 and 7.'],
      steps: [...range(s + 1, p - 1).map(x => `${x} = ${smallFactor(x)} × ${x / smallFactor(x)}. Broken.`), `${p} cannot be split by 2, 3, 5 or 7. Unbreakable!`],
      why: v => !isPrime(v) ? `${v} breaks: ${smallFactor(v)} × ${v / smallFactor(v)}.` : `${v} is unbreakable, but an earlier one comes first.`
    };
  });
  add('medium', 'prime', 'Zap count', () => {
    const k = pick([2, 3, 5, 7]), N = rnd(4, 9) * 10, ans = Math.floor(N / k) - 1;
    return {
      f: { k, N }, prompt: `On a grid from 1 to ${N}, you keep ${k} but zap every other number in the ${k} times table. How many do you zap?`, visual: grid(10, N, { keep: [k] }),
      choices: numChoices(ans, [ans + 1, ans + 2, k, ans - 1]), answer: ans,
      hints: [`How many numbers are in the ${k} times table up to ${N}?`, `Remember: ${k} itself stays.`],
      steps: [`${N} ÷ ${k} → ${Math.floor(N / k)} numbers in the ${k} times table.`, `Keep ${k} itself: ${Math.floor(N / k)} − 1 = ${ans}.`],
      why: v => v === ans + 1 ? `Very close! ${k} itself is not zapped.` : `Count the ${k} times table up to ${N}.`
    };
  });
  add('medium', 'table', 'Times-table hop', () => {
    const r = rnd(4, 9), c = rnd(3, 9), right = Math.random() < .5, ans = right ? r * (c + 1) : (r + 1) * c;
    return {
      f: { r, c, right }, prompt: `A times-table grid. The square in row ${r}, column ${c} is ${r * c}. What is the square ${right ? 'to its right' : 'below it'}?`,
      visual: piece([[0, 0, '×', 'hd'], [0, 1, String(c), 'hd'], [0, 2, String(c + 1), 'hd'], [1, 0, String(r), 'hd'], [2, 0, String(r + 1), 'hd'], [1, 1, String(r * c), 'here'], [1, 2, right ? '?' : '', right ? 'ask' : ''], [2, 1, right ? '' : '?', right ? '' : 'ask'], [2, 2, '']]),
      choices: numChoices(ans, [r * c + 1, r * c + 10, r * c + (right ? c : r), (r + 1) * (c + 1)]), answer: ans,
      hints: [right ? `Moving right adds one more ${r}.` : `Moving down adds one more ${c}.`, right ? `${r} × ${c + 1} = ?` : `${r + 1} × ${c} = ?`],
      steps: [right ? `Row ${r} counts in ${r}s.` : `Column ${c} counts in ${c}s.`, `${r * c} + ${right ? r : c} = ${ans}.`],
      why: v => v === r * c + 1 || v === r * c + 10 ? 'This is a times table, so the jumps are different from a number grid.' : `${right ? 'Row ' + r + ' counts in ' + r : 'Column ' + c + ' counts in ' + c}s.`
    };
  });
  add('medium', 'snake', 'Snake grid', () => {
    const w = rnd(5, 8), x = rnd(1, w - 1), ans = 2 * w + 1 - x;
    return {
      f: { w, r: 2, c: x }, prompt: `This grid snakes: row 1 goes right, row 2 goes back left. Which number is right below ${x}?`, visual: grid(w, 2 * w, { snake: true, here: x, show: [...range(1, w), w + 1], ask: ans }),
      choices: numChoices(ans, [x + w, 2 * w - x, ans + 1, 2 * w]), answer: ans,
      hints: [`${w + 1} sits right below ${w}. Keep walking left.`, `Each pair going down adds to the same total: ${w} + ${w + 1} = ${2 * w + 1}.`],
      steps: [`${w + 1} is below ${w}: together ${2 * w + 1}.`, 'One step left: the top goes down 1, the bottom goes up 1. The total stays the same.', `${2 * w + 1} − ${x} = ${ans}.`],
      why: v => v === x + w ? 'That works in a normal grid. This one turns around!' : `Walk back from ${w + 1}, one square at a time.`
    };
  });

  /* ---------------- HARD ---------------- */
  add('hard', 'window', 'Find the middle', () => {
    const w = rnd(6, 10), m = w * rnd(1, 5) + rnd(2, w - 1), S = 9 * m, big = Math.random() < .5, ans = big ? m + w + 1 : m - w - 1;
    return {
      f: { w, S, big }, prompt: `Rows of ${w}. A 3 by 3 window adds up to ${S}. What is its ${big ? 'biggest' : 'smallest'} number?`, visual: piece(range(0, 8).map(i => [Math.floor(i / 3), i % 3, i === (big ? 8 : 0) ? '?' : '', i === (big ? 8 : 0) ? 'ask' : ''])),
      choices: numChoices(ans, [m, big ? m + w : m - w, big ? m + 1 : m - 1, big ? m + 11 : m - 11], 1), answer: ans,
      hints: [`First find the middle: ${S} ÷ 9.`, big ? `The biggest is one down and one right of the middle.` : 'The smallest is one up and one left of the middle.'],
      steps: [`Middle = ${S} ÷ 9 = ${m}.`, big ? `Down 1 and right 1 adds ${w} + 1 = ${w + 1}.` : `Up 1 and left 1 takes away ${w} + 1 = ${w + 1}.`, `${m} ${big ? '+' : '−'} ${w + 1} = ${ans}.`],
      why: v => v === m ? `That is the middle. Now walk to the ${big ? 'bottom right' : 'top left'} corner.` : Math.abs(v - m) === w ? 'One more step sideways to the corner.' : 'Find the middle first, then hop to the corner.'
    };
  });
  add('hard', 'window', '2 by 2 backwards', () => {
    const w = rnd(6, 10), a = w * rnd(0, 5) + rnd(1, w - 1), S = 4 * a + 2 * w + 2;
    return {
      f: { w, S }, prompt: `Rows of ${w}. A 2 by 2 window adds up to ${S}. What is its smallest number?`, visual: piece([[0, 0, '?', 'ask'], [0, 1, ''], [1, 0, ''], [1, 1, '']]),
      choices: numChoices(a, [Math.floor(S / 4), a + 1, a + w, a - 1], 1), answer: a,
      hints: [`Call the smallest ★. The others are ★ + 1, ★ + ${w} and ★ + ${w + 1}.`, `The extras add up to ${2 * w + 2}.`],
      steps: [`Extras: 1 + ${w} + ${w + 1} = ${2 * w + 2}.`, `${S} − ${2 * w + 2} = ${4 * a}. That is four equal parts.`, `${4 * a} ÷ 4 = ${a}.`],
      why: v => v === Math.floor(S / 4) ? 'The four numbers are not equal. Take off the extras first.' : 'Take off the extras, then divide by 4.'
    };
  });
  add('hard', 'width', 'Width detective', () => {
    const w = rnd(11, 19), q = rnd(2, 4), a = rnd(2, w - 1), b = a + w * q;
    return {
      f: { a, b, q }, prompt: `${a} and ${b} are in the same column. ${b} is ${q} rows below ${a}. How long is each row?`, visual: piece([[0, 0, String(a), 'here'], ...range(1, q - 1).map(r => [r, 0, '']), [q, 0, String(b), 'here']]),
      choices: numChoices(w, [b - a, w + 1, w - 1, w + q], 2), answer: w,
      hints: [`How far is it from ${a} to ${b}?`, `Share that jump between ${q} rows.`],
      steps: [`${b} − ${a} = ${b - a}.`, `That is ${q} rows.`, `${b - a} ÷ ${q} = ${w}.`],
      why: v => v === b - a ? `That is ${q} rows together. Share it out.` : `Find the whole jump, then divide by ${q}.`
    };
  });
  add('hard', 'column', 'Far, far away', () => {
    const w = rnd(6, 9), n = rnd(200, 999), ans = colOf(n, w), q = Math.floor(n / w), left = n % w;
    return {
      f: { w, n }, prompt: `Rows of ${w}. Which column will ${n} be in?`, visual: grid(w, 2 * w, { heads: true, more: true }),
      choices: numChoices(ans, [left + 1, left - 1, 1, w], 1, w), answer: ans,
      hints: [`Find a big multiple of ${w} close to ${n}.`, `${w} × ${q} = ${w * q}.`],
      steps: [`${n} ÷ ${w} = ${q}, leftover ${left}.`, `Check: ${w} × ${q} = ${w * q}, and ${n} − ${w * q} = ${left}.`, left ? `Leftover ${left} → column ${ans}.` : `Leftover 0 → the last column, ${ans}.`],
      why: v => left === 0 && v === 1 ? 'Leftover 0 means the LAST column.' : `Divide carefully: ${w} × ${q} = ${w * q}. What is left?`
    };
  });
  add('hard', 'stripes', 'Double paint', () => {
    const [a, b] = pick([[4, 6], [6, 8], [6, 9], [4, 10], [3, 5], [3, 4], [8, 12], [10, 15]]), N = pick([60, 80, 100, 120, 150]), L = lcm(a, b), ans = Math.floor(N / L);
    return {
      f: { a, b, N }, prompt: `Numbers 1 to ${N}. Every ${ord(a)} is painted blue. Every ${ord(b)} is painted yellow. How many get BOTH colours?`, visual: grid(10, 30, { paint: mult(a, 30), paint2: mult(b, 30), more: true }),
      choices: numChoices(ans, [Math.floor(N / (a * b)), Math.floor(N / a), Math.floor(N / b), ans + 1]), answer: ans,
      hints: [`Which is the first number in both the ${a} and the ${b} times table?`, `It is ${L}. Then it happens again every ${L}.`],
      steps: [`${a} times table: ${mult(a, L).join(', ')}…`, `The first number also in the ${b} times table is ${L}.`, `${N} ÷ ${L} → ${ans} numbers get both colours.`],
      why: v => v === Math.floor(N / (a * b)) && a * b !== L ? `They meet earlier than ${a} × ${b} = ${a * b}. Look for a smaller number.` : `Find the first number with both colours, then count its times table.`
    };
  });
  add('hard', 'sumrow', 'Add a whole row', () => {
    const w = pick([5, 7, 9]), r = rnd(2, 6), m = (r - 1) * w + (w + 1) / 2, ans = w * m, a = (r - 1) * w + 1;
    return {
      f: { w, r }, prompt: `Rows of ${w}. What do all the numbers in row ${r} add up to?`, visual: grid(w, 2 * w, { more: true }),
      choices: numChoices(ans, [w * a, w * (a + w - 1), ans - w, ans + w * w, ans - w * w], 1), answer: ans,
      hints: [`Row ${r} goes from ${a} to ${a + w - 1}.`, 'Find the middle number. The others balance around it.'],
      steps: [`Row ${r}: ${a} to ${a + w - 1}.`, `The middle number is ${m}.`, `${w} numbers → ${w} × ${m} = ${ans}.`],
      why: v => v === ans + w * w || v === ans - w * w ? 'That is a different row. Check where the row starts.' : v === w * a ? 'The numbers grow along the row. Use the middle one.' : 'Find the first, last and middle numbers of the row.'
    };
  });
  add('hard', 'calendar', 'Weekday sum', () => {
    const f1 = rnd(1, 14), k = 3, i = rnd(0, 6), S = 3 * f1 + 21, ask = pick(['first', 'last']), ans = ask === 'first' ? f1 : f1 + 14;
    return {
      f: { S, ask }, prompt: `Three ${LONG[i]}s in a row have dates that add up to ${S}. What is the ${ask} date?`, visual: piece([[0, 0, DAYS[i], 'hd'], [1, 0, ask === 'first' ? '?' : '', ask === 'first' ? 'ask' : ''], [2, 0, ''], [3, 0, ask === 'last' ? '?' : '', ask === 'last' ? 'ask' : '']]),
      choices: numChoices(ans, [f1 + 7, ask === 'first' ? f1 + 14 : f1, ans + 1, ans - 1], 1, 31), answer: ans,
      hints: [`The middle date is ${S} ÷ ${k}.`, 'One week is 7 days.'],
      steps: [`The dates balance around the middle: ${S} ÷ 3 = ${f1 + 7}.`, `The ${ask} one is a week ${ask === 'first' ? 'before' : 'after'}.`, `${f1 + 7} ${ask === 'first' ? '−' : '+'} 7 = ${ans}.`],
      why: v => v === f1 + 7 ? `That is the middle date. Move one week ${ask === 'first' ? 'back' : 'on'}.` : 'Divide by 3 to find the middle date first.'
    };
  });
  add('hard', 'prime', 'Sneaky numbers', () => {
    const p = pick([53, 59, 61, 67, 71, 73, 79, 83, 89, 97]), list = [p, ...shuffle([51, 57, 63, 69, 77, 81, 87, 91, 93, 99]).slice(0, 4)].sort((a, b) => a - b);
    return {
      f: { list }, prompt: 'These all LOOK unbreakable. Only one really is. Which one?', visual: { kind: 'text', big: list.join('   ') },
      choices: textChoices(list), answer: p,
      hints: ['Try 3: add the digits. If that is in the 3 times table, the number breaks.', 'Then try 7.'],
      steps: [...list.filter(x => x !== p).map(x => `${x} = ${smallFactor(x)} × ${x / smallFactor(x)}.`), `${p} cannot be split by 2, 3, 5 or 7. Unbreakable!`],
      why: v => `Sneaky! ${v} = ${smallFactor(v)} × ${v / smallFactor(v)}.`
    };
  });
  add('hard', 'prime', 'Count the unbreakables', () => {
    const a = pick([10, 20, 30, 40, 50, 60, 70, 80]), b = a + 20, ps = range(a, b).filter(isPrime), ans = ps.length;
    return {
      f: { a, b }, prompt: `How many unbreakable (prime) numbers are there between ${a} and ${b}?`, visual: grid(5, b - 1, { from: a + 1 }),
      choices: numChoices(ans, [ans + 1, ans - 1, ans + 2]), answer: ans,
      hints: ['Zap all the even numbers and those ending in 5.', 'Then zap the 3 and 7 times tables.'],
      steps: ['Zap numbers that split by 2 or 5.', 'Zap what is left of the 3 and 7 times tables.', `Left: ${ps.join(', ')}. That is ${ans}.`],
      why: v => v > ans ? 'One of yours breaks. Check the 3 and 7 times tables again.' : 'You zapped too many. Test each odd number again.'
    };
  });
  add('hard', 'snake', 'Long snake', () => {
    const w = rnd(5, 10), r = 2 * rnd(2, 4), c = rnd(1, w - 1), ans = snakeAt(r, c, w);
    return {
      f: { w, r, c }, prompt: `A snake grid with rows of ${w}: odd rows go right, even rows go back left. Which number is in row ${r}, column ${c}?`, visual: grid(w, 3 * w, { snake: true, more: true }),
      choices: numChoices(ans, [(r - 1) * w + c, ans + 1, ans - 1, r * w], 1), answer: ans,
      hints: [`Row ${r - 1} ends with ${(r - 1) * w} on the right. Row ${r} starts there and goes left.`, `Row ${r} ends with ${r * w} in column 1.`],
      steps: [`Row ${r} goes left and ends with ${r} × ${w} = ${r * w} in column 1.`, `Column ${c} is ${plural(c - 1, 'step')} before the end.`, `${r * w} − ${c - 1} = ${ans}.`],
      why: v => v === (r - 1) * w + c ? `Row ${r} runs backwards! Count from the right side.` : `Which number is in column 1 of row ${r}?`
    };
  });
  add('hard', 'parity', 'Even hunters', () => {
    const w = pick([5, 7, 9]), c = rnd(1, w), R = pick([6, 8, 9, 10, 11, 12]), ans = range(0, R - 1).filter(i => (c + i * w) % 2 === 0).length;
    return {
      f: { w, c, R }, prompt: `Rows of ${w}, and ${R} rows. How many even numbers are in column ${c}?`, visual: grid(w, 2 * w, { win: [c, c + w], more: true }),
      choices: numChoices(ans, [R, ans + 1, ans - 1, Math.floor(R / 2)], 1), answer: ans,
      hints: [`Column ${c}: ${c}, ${c + w}, ${c + 2 * w}…`, 'Odd and even take turns.'],
      steps: [`Column ${c} goes ${range(0, 3).map(i => c + i * w).join(', ')}…`, `${w} is odd, so odd and even take turns. It starts ${c % 2 ? 'odd' : 'even'}.`, `In ${R} rows, ${ans} are even.`],
      why: v => v === R ? 'Not all of them. Look at the first few.' : 'Write down the first few, then see which one starts and which one ends.'
    };
  });
  add('hard', 'table', 'Times-table window', () => {
    const r = rnd(3, 8), c = rnd(3, 8), ans = 9 * r * c;
    return {
      f: { r, c }, prompt: `This 3 by 3 window is on a TIMES-TABLE grid. The middle is ${r} × ${c} = ${r * c}. What do all nine add up to?`,
      visual: piece([[0, 0, '×', 'hd'], ...[0, 1, 2].map(i => [0, i + 1, String(c - 1 + i), 'hd']), ...[0, 1, 2].map(i => [i + 1, 0, String(r - 1 + i), 'hd']), ...range(0, 8).map(i => [1 + Math.floor(i / 3), 1 + i % 3, i === 4 ? String(r * c) : '', i === 4 ? 'here' : ''])]),
      choices: numChoices(ans, [3 * r * c, 8 * r * c, 10 * r * c, ans + 9]), answer: ans,
      hints: ['Try the opposite pairs, just like before.', `Left and right of the middle: ${r * (c - 1)} + ${r * (c + 1)} = ${2 * r * c}.`],
      steps: [`Each row balances around column ${c}: the rows add to ${3 * (r - 1) * c}, ${3 * r * c} and ${3 * (r + 1) * c}.`, `Those three balance around ${3 * r * c}.`, `3 × ${3 * r * c} = ${ans} = 9 × ${r * c}.`],
      why: v => v === 3 * r * c ? 'That is only the middle row.' : v === 8 * r * c ? 'Include the middle square.' : 'Does the window rule still work here? Test one row.'
    };
  });
  add('hard', 'digit', 'Digit hunt', () => {
    const d = rnd(2, 9), times = Math.random() < .5, ans = times ? 20 : 19;
    return {
      f: { d, times }, prompt: times ? `You write every number from 1 to 100. How many times do you write the digit ${d}?` : `In a grid from 1 to 100, how many squares have a ${d} in them?`, visual: grid(10, 100, { tiny: true, paint: range(1, 100).filter(n => n % 10 === d && n < 40) }),
      choices: textChoices([10, 11, 18, 19, 20]), answer: ans,
      hints: [`The ones place makes a column: ${d}, ${10 + d}, ${20 + d}…`, `The tens place makes a row: ${d}0 to ${d}9.`],
      steps: [`Column of ones: 10 numbers end in ${d}.`, `Row of tens: 10 numbers start with ${d}.`, times ? `10 + 10 = 20 (${d}${d} uses the digit twice).` : `${d}${d} is in both, so 10 + 10 − 1 = 19.`],
      why: v => v === 10 ? `Do not forget the tens: ${d}0, ${d}1, ${d}2…` : v === 19 ? `${d}${d} has two ${d}s. Each one is written.` : v === 20 ? `${d}${d} is one square. Do not count it twice.` : 'Count the column and the row.'
    };
  });
  add('hard', 'hop', 'Staircase walk', () => {
    const w = rnd(8, 12), k = rnd(4, 6), s = rnd(1, w - k), ans = s + k * (w + 1);
    return {
      f: { w, s, dr: k, dc: k }, prompt: `Rows of ${w}. Start on ${s}. Go down 1, right 1, and do that ${k} times. Where do you land?`, visual: grid(w, 3 * w, { here: s, more: true, win: [s + w + 1, s + 2 * w + 2].filter(x => x <= 3 * w) }),
      choices: numChoices(ans, [s + k * w, s + k * (w - 1), ans + 1, s + k * 11], 1), answer: ans,
      hints: [`Down 1 and right 1 together add ${w} + 1.`, `Do that ${k} times.`],
      steps: [`One stair = down + right = ${w} + 1 = ${w + 1}.`, `${k} stairs = ${k} × ${w + 1} = ${k * (w + 1)}.`, `${s} + ${k * (w + 1)} = ${ans}.`],
      why: v => v === s + k * w ? 'Do not forget the steps to the right.' : v === s + k * 11 && w !== 10 ? `That is for rows of 10. Here rows have ${w}.` : 'Find what one stair adds, then multiply.'
    };
  });

  /* ======================= BOSS BANK (contest-style originals) ======================= */
  const nums = l => l.map(v => ({ value: v, label: String(v) }));
  const BOSS = [
    () => ({
      tag: 'column', prompt: 'Numbers are written in rows of 7. Which column is 2026 in?', visual: grid(7, 21, { heads: true, more: true }), choices: nums([1, 2, 3, 4, 6]), answer: 3,
      hints: ['2100 is 7 × 300. Go back from there.', '7 × 289 = 2023.'], steps: ['7 × 289 = 2023, so 2023 ends a row.', '2026 − 2023 = 3 left over.', 'Leftover 3 → column 3.'],
      why: v => v === 4 ? 'The leftover IS the column. No need to add 1.' : 'Find the last full row before 2026, then count on.'
    }),
    () => ({
      tag: 'calendar', prompt: 'In one month, three Tuesdays have even dates. What day of the week is the 21st?', visual: { kind: 'text', big: '🗓️ Tue = even, even, even' }, choices: textChoices(['Friday', 'Saturday', 'Sunday', 'Monday', 'Tuesday']), answer: 'Sunday',
      hints: ['Going down a column adds 7, so odd and even take turns.', 'Three even Tuesdays means the first Tuesday is even, and there are 5 of them.'], steps: ['Tuesdays take turns: even, odd, even, odd, even. So there are 5 Tuesdays.', 'Only 2, 9, 16, 23, 30 fits in a month.', 'The 23rd is a Tuesday, so the 21st is a Sunday.'],
      why: () => 'Find the date of the first Tuesday. It must be very early to fit five Tuesdays.'
    }),
    () => ({
      tag: 'window', prompt: 'On a calendar page, a 3 by 3 window adds up to 144. What is the biggest number in it?', visual: piece([[0, 0, ''], [0, 1, ''], [0, 2, ''], [1, 0, ''], [1, 1, ''], [1, 2, ''], [2, 0, ''], [2, 1, ''], [2, 2, '?', 'ask']]), choices: nums([16, 17, 23, 24, 27]), answer: 24,
      hints: ['144 ÷ 9 gives the middle.', 'From the middle: down 1 week, right 1 day.'], steps: ['Middle = 144 ÷ 9 = 16.', 'Down adds 7, right adds 1.', '16 + 8 = 24.'],
      why: v => v === 16 ? 'That is the middle. Go to the bottom right corner.' : v === 23 ? 'One more step to the right.' : v === 27 ? 'A calendar has rows of 7, not 10.' : 'Find the middle first.'
    }),
    () => ({
      tag: 'snake', prompt: 'A snake grid has rows of 10. Row 1 goes right, row 2 goes left, row 3 goes right, and so on. Which number is right below 37?', visual: grid(10, 30, { snake: true, more: true }), choices: nums([38, 43, 44, 47, 48]), answer: 44,
      hints: ['37 is in row 4, which goes left and ends on 40.', '41 sits right below 40.'], steps: ['Row 4 goes left and ends on 40. Below 40 is 41.', '37 is 3 steps before 40, so below it is 3 steps after 41.', '41 + 3 = 44. (Check: 37 + 44 = 40 + 41.)'],
      why: v => v === 47 ? 'That works in a normal grid. A snake turns around.' : 'Start at the corner: 40 and 41 touch.'
    }),
    () => ({
      tag: 'width', prompt: '5 and 47 are in the same column. Each row has more than 10 but fewer than 20 numbers. How long is each row?', visual: piece([[0, 0, '5', 'here'], [1, 0, '…'], [2, 0, '47', 'here']]), choices: nums([12, 14, 16, 18, 19]), answer: 14,
      hints: ['47 − 5 = 42.', 'The row width must fit into 42 exactly.'], steps: ['47 − 5 = 42, a whole number of rows.', 'Widths that fit 42 exactly: 1, 2, 3, 6, 7, 14, 21, 42.', 'Only 14 is between 10 and 20.'],
      why: v => `42 ÷ ${v} leaves ${42 % v}. The rows must fit exactly.`
    }),
    () => ({
      tag: 'stripes', prompt: 'Numbers 1 to 200. Every 6th is painted red, every 8th is painted blue. How many get both colours?', visual: { kind: 'text', big: '6, 12, 18, 24… & 8, 16, 24…' }, choices: nums([4, 8, 16, 25, 33]), answer: 8,
      hints: ['The first number with both colours is 24.', 'Then every 24th number.'], steps: ['First number in both tables: 24.', 'Both colours come back every 24.', '200 ÷ 24 = 8, leftover 8. So 8 numbers.'],
      why: v => v === 4 ? '6 × 8 = 48 works, but 24 comes first.' : 'Find the first number in both times tables.'
    }),
    () => ({
      tag: 'calendar', prompt: 'A month with 31 days has five Thursdays, five Fridays and five Saturdays. What day is the 1st?', visual: grid(7, 31, { blocks: true }), choices: textChoices(['Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']), answer: 'Thursday',
      hints: ['28 days give 4 of every weekday.', 'The 3 extra days are the 29th, 30th and 31st.'], steps: ['31 = 28 + 3, so only three weekdays come 5 times.', 'They are the days of the 29th, 30th and 31st, the same as the 1st, 2nd and 3rd.', 'So the 1st is a Thursday.'],
      why: v => v === 'Saturday' ? 'Saturday is the last of the three. Which comes first?' : 'The weekdays of the 1st, 2nd and 3rd come five times.'
    }),
    () => ({
      tag: 'window', prompt: 'Rows of 10. A 2 by 2 window adds up to 138. What is its smallest number?', visual: piece([[0, 0, '?', 'ask'], [0, 1, ''], [1, 0, ''], [1, 1, '']]), choices: nums([24, 28, 29, 30, 34]), answer: 29,
      hints: ['The others are 1, 10 and 11 bigger.', '138 − 22 = 116.'], steps: ['Extras: 1 + 10 + 11 = 22.', '138 − 22 = 116.', '116 ÷ 4 = 29. Check: 29 + 30 + 39 + 40 = 138.'],
      why: v => v === 34 ? '138 ÷ 4 is the average, not the smallest number.' : 'Take off the extras first, then divide by 4.'
    }),
    () => ({
      tag: 'window', prompt: 'On a grid with rows of 10, the five numbers in a plus shape add up to 235. What is the top number?', visual: piece([[0, 1, '?', 'ask'], [1, 0, ''], [1, 1, ''], [1, 2, ''], [2, 1, '']]), choices: nums([27, 37, 46, 47, 57]), answer: 37,
      hints: ['Opposite pairs balance, so 235 is five middles.', '235 ÷ 5 = 47.'], steps: ['Five numbers balance around the middle: 235 ÷ 5 = 47.', 'The top is one row up: 47 − 10.', '= 37.'],
      why: v => v === 47 ? 'That is the middle. Now go up one row.' : 'Find the middle first: total ÷ 5.'
    }),
    () => ({
      tag: 'prime', prompt: 'Add up all the unbreakable (prime) numbers that are smaller than 20. What do you get?', visual: grid(10, 19), choices: nums([58, 75, 77, 78, 100]), answer: 77,
      hints: ['They are 2, 3, 5, 7, 11, 13, 17, 19.', 'Pair them up: 3 + 17, 7 + 13…'], steps: ['Unbreakable: 2, 3, 5, 7, 11, 13, 17, 19.', '3 + 17 = 20, 7 + 13 = 20, 11 + 19 = 30.', '20 + 20 + 30 + 2 + 5 = 77.'],
      why: v => v === 78 ? '1 does not count as unbreakable.' : v === 75 ? 'Do not forget 2. It is even, but unbreakable!' : 'List them first: 2, 3, 5, 7…'
    }),
    () => ({
      tag: 'prime', prompt: 'Numbers are written in rows of 6. From row 2 on, in which columns can unbreakable numbers live?', visual: grid(6, 30), choices: textChoices(['only column 1', 'columns 1 and 5', 'columns 1, 3 and 5', 'columns 2 and 3', 'every column']), answer: 'columns 1 and 5',
      hints: ['Columns 2, 4 and 6 are all even numbers.', 'What about column 3: 9, 15, 21…?'], steps: ['Columns 2, 4 and 6 are even, so they break by 2.', 'Column 3 is 9, 15, 21, 27… so it breaks by 3.', 'Only columns 1 and 5 can have unbreakable numbers.'],
      why: v => v === 'columns 1, 3 and 5' ? 'Look at column 3: 9, 15, 21, 27. They all break by 3.' : v === 'only column 1' ? 'Look at 11, 17, 23 and 29.' : 'Check each column from row 2 down. Can you split all of it?'
    }),
    () => ({
      tag: 'hop', prompt: 'A horse jumps on a grid with rows of 10. Each jump goes down 2 and right 1. It starts on 4. Where is it after 4 jumps?', visual: grid(10, 50, { here: 4 }), choices: nums([44, 48, 84, 88, 92]), answer: 88,
      hints: ['Down 2 and right 1 adds 21.', '4 jumps add 4 × 21.'], steps: ['One jump = 20 + 1 = 21.', '4 jumps = 84.', '4 + 84 = 88.'],
      why: v => v === 84 ? 'It did not start on 0. It started on 4.' : v === 48 ? 'Each jump goes down 2 rows, not 1.' : 'Find what one jump adds.'
    }),
    () => ({
      tag: 'sumrow', prompt: 'Numbers are written in rows of 9. In which row do the numbers add up to 288?', visual: grid(9, 18, { more: true }), choices: nums([3, 4, 5, 8, 32]), answer: 4,
      hints: ['9 numbers balance around the middle one.', '288 ÷ 9 = 32.'], steps: ['The middle number of the row is 288 ÷ 9 = 32.', 'Rows end on 9, 18, 27, 36. So 32 is in row 4.', 'Check: 28 to 36, with 32 in the middle.'],
      why: v => v === 32 ? 'That is the middle number. Which row is it in?' : 'Find the middle number first: 288 ÷ 9.'
    }),
    () => ({
      tag: 'digit', prompt: 'You paint door numbers 1 to 100. How many times do you paint the digit 9?', visual: grid(10, 100, { tiny: true }), choices: nums([10, 11, 18, 19, 20]), answer: 20,
      hints: ['The ones column: 9, 19, 29… 99.', 'The tens row: 90, 91… 99.'], steps: ['Ones place: 10 nines.', 'Tens place: 90 to 99, 10 nines.', '99 has two nines, and both are painted: 10 + 10 = 20.'],
      why: v => v === 19 ? '99 has TWO nines to paint.' : v === 10 ? 'Do not forget 90, 91, 92…' : 'Count the ones place and the tens place apart.'
    }),
    () => ({
      tag: 'table', prompt: 'A times-table grid goes from 1 × 1 to 10 × 10. How many of the 100 answers are odd?', visual: piece([[0, 0, '×', 'hd'], [0, 1, '1', 'hd'], [0, 2, '2', 'hd'], [0, 3, '3', 'hd'], [1, 0, '1', 'hd'], [2, 0, '2', 'hd'], [3, 0, '3', 'hd'], [1, 1, '1'], [1, 2, '2'], [1, 3, '3'], [2, 1, '2'], [2, 2, '4'], [2, 3, '6'], [3, 1, '3'], [3, 2, '6'], [3, 3, '9']]), choices: nums([20, 25, 45, 50, 75]), answer: 25,
      hints: ['Odd × even is even. When is the answer odd?', 'Only odd × odd is odd.'], steps: ['An answer is odd only when both numbers are odd.', 'There are 5 odd rows and 5 odd columns.', '5 × 5 = 25.'],
      why: v => v === 50 ? 'Half the numbers are odd, but odd × even is even!' : v === 75 ? 'Those are the even answers.' : 'When is an answer odd? Try the small grid.'
    }),
    () => ({
      tag: 'piece', prompt: 'A piece of a grid has 18 in a corner, 19 to its right, and 26 right below the 18. What number is below the 26?', visual: piece([[0, 0, '18', 'here'], [0, 1, '19'], [1, 0, '26'], [2, 0, '?', 'ask']]), choices: nums([27, 33, 34, 35, 36]), answer: 34,
      hints: ['How long is each row?', '26 − 18 = 8.'], steps: ['Down 1 is 18 → 26, so rows have 8 numbers.', 'Down 1 more: 26 + 8.', '= 34.'],
      why: v => v === 36 ? 'These rows do not have 10 numbers. Check 18 → 26.' : v === 27 ? 'That is to the right of 26.' : 'Use 18 → 26 to find the row width.'
    })
  ];

  window.PQContent = {
    PAL, DAYS, LONG, NIGHTS, TEMPLATES: T, BOSS, rnd, pick, shuffle, ord, range, mult, isPrime, win3, colOf, rowOf, numChoices,
    TAGS: {
      hop: 'Moving on a grid (right +1, down + row)', width: 'Finding the row width', piece: 'Missing-piece puzzles', column: 'Which column? (remainders)', row: 'Which row?', calendar: 'Calendar patterns',
      snake: 'Snake grids', stripes: 'Painted multiples & stripes', parity: 'Odd and even patterns', table: 'Times-table grids', prime: 'Unbreakable (prime) numbers',
      window: 'Magic windows (balance around the middle)', sumrow: 'Adding a whole row', digit: 'Digit patterns 1–100', spot: 'Spot the mistake in a grid'
    }
  };
})();
