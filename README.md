# All Devil Pattern Levels (Pattern Quest)

Interactive, musical maths apps about patterns for Grade 5–6 learners and Math Kangaroo practice, made by [LearnFun](https://learnfun.in).

Open `index.html` to pick a level.

| Level | Folder | What children learn |
|---|---|---|
| 1 · The Repeat Machine | [`app1-repeat/`](app1-repeat/) | Repeating patterns, cores, leftovers, days, turns and last digits |
| 2 · Growing Patterns | [`app2-grow/`](app2-grow/) | Five dream nights: matchsticks, staircase numbers, square numbers, Fibonacci, the number pyramid |
| 3 · Number Grids | [`app3-grids/`](app3-grids/) | Five dream nights: grid hops, columns and leftovers, painted stripes, prime numbers, magic windows, plus a Music Studio |

Two more levels are planned: *Turn, Flip & Fold* and *Pattern Detective*.

Each level has a warm-up, hands-on lessons, and Easy, Medium, Hard and Boss rounds with new numbers every time.
Level 2 follows number ideas children also meet in *The Number Devil* by Hans Magnus Enzensberger. The characters and wording here are LearnFun's own.

## For parents and teachers

- **Teacher view:** open the ☰ menu and choose *Teacher / parent view*, or add `#teacher` to a level's address. It shows attempts, hints, time, common mistakes and worked solutions.
- Progress is saved in the browser. There is no account, and progress stays on the device.
- The voice coach, music and sound effects can each be switched off.
- It works on desktop, tablet and phone, and with a keyboard.

## Run it

It is a static site with no build step:

```
python -m http.server 8000
```

Then visit http://localhost:8000.

Uses [Tone.js](https://tonejs.github.io/) and [GSAP](https://gsap.com/) from a CDN, plus the Web Speech API.

## Contact LearnFun

- Website: https://learnfun.in
- WhatsApp: [+91 80024 16363](https://wa.me/918002416363)
- Phone: +91 88396 94312
