import { drawCat, drawCatPair, envelope } from '../art/cat.js';
import { rose } from '../art/scenery.js';
import { P } from '../art/draw.js';
import { el, shuffle } from '../core/util.js';

const art = (draw) => () => { const c = el('canvas', { width: 160, height: 160, 'aria-hidden': 'true' }), x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round'; x.translate(80, 80); draw(x); return c; };
const FACES = [
  ['blushing cat', art((x) => { x.translate(-4, 64); x.scale(2, 2); drawCat(x, 'peach', 'blush', 1); })],
  ['hugging cats', art((x) => { x.translate(0, 52); x.scale(1.5, 1.5); drawCatPair(x, 'cream', 'grey', 'hug', 1); })],
  ['roses', art((x) => { for (const [a, b, s, c] of [[-24, 12, 25, P.pink], [26, 14, 25, P.lavender], [0, -18, 30, P.rose]]) rose(x, a, b, s, c); })],
  ['kiss', () => el('span', {}, '💋')],
  ['smile with hearts', () => el('span', {}, '🥰')],
  ['love letter', art((x) => envelope(x, 0, 0, 112))],
];

export default function ({ body, sound, progress, done }) {
  let open = [], matched = 0, locked = false, tries = 0;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  progress(0, FACES.length);
  const cards = shuffle([...FACES, ...FACES]).map(([name, face], i) => {
    const b = el('button', { class: 'card', type: 'button', 'aria-label': `Card ${i + 1}, face down` }, el('i', { class: 'back', 'aria-hidden': 'true' }), el('i', { class: 'front', 'aria-hidden': 'true' }, face()));
    b.addEventListener('click', () => {
      if (locked || open.includes(b) || b.classList.contains('won-pair')) return;
      sound.sfx('flip'); b.classList.add('up'); b.setAttribute('aria-label', name); b.name_ = name; open.push(b);
      if (open.length < 2) return;
      const [x, y] = open; tries++;
      if (x.name_ === y.name_) {
        open = []; matched++; progress(matched, FACES.length);
        later(() => { x.classList.add('won-pair'); y.classList.add('won-pair'); sound.sfx('sparkle'); }, 320);
        if (matched === FACES.length) later(done, 1300);
      } else { locked = true; later(() => { for (const c of [x, y]) { c.classList.remove('up'); c.setAttribute('aria-label', 'Card, face down'); } open = []; locked = false; }, 950); }
    });
    return b;
  });
  const grid = el('div', { class: 'cards peeking' }, cards);
  body.append(grid);
  later(() => cards.forEach((c, i) => later(() => c.classList.add('up'), i * 40)), 250); // a quick look first, so it is never frustrating
  locked = true;
  later(() => { cards.forEach((c) => c.classList.remove('up')); locked = false; }, 2300);
  return () => timers.forEach(clearTimeout);
}
