// Cards that slide up over the lower part of the world, so the couple stays visible above them.
import { actions, loveLetter, sweetNotes } from '../config.js';
import { drawCat, drawCatPair } from '../art/cat.js';
import { deck, el, pick, store } from '../core/util.js';
import { closeButton, openDialog } from './dialog.js';

function sheet({ m }, cls, label, children, opts = {}) {
  m.busy = true; m.setContext(null);
  const d = openDialog(`sheet ${cls}`, label, children, { ...opts, onClose: (v) => { m.inset = 0; m.busy = false; opts.onClose?.(v); } });
  d.el.prepend(closeButton(() => d.close()));
  const measure = () => { m.inset = innerHeight > innerWidth || innerHeight > 620 ? Math.min(d.el.offsetHeight, innerHeight * 0.62) : 0; };
  measure();
  d.measure = measure;
  return d;
}

export function loveMenu(world) {
  const { m, ui } = world;
  ui.skipHints();
  const buttons = Object.entries(actions).map(([id, a]) => el('button', { class: `candy soft act-${id}`, type: 'button', onclick: () => { d.close(); m.perform(id); } }, id === 'hold' && m.holding ? 'Let go (just for a bit)' : a.label));
  const d = sheet(world, 'love-menu', 'Romantic things to do together', [el('h2', {}, 'What shall we do, Nilu?'), el('div', { class: 'grid2' }, buttons)]);
}

const HEAD_MOOD = { kiss: 'kiss', hug: 'hug' };
export function askQuestion(world, q, cat) {
  const { m, sound } = world;
  sound.sfx('meow');
  const face = el('canvas', { class: 'host', width: 260, height: 220, 'aria-hidden': 'true' });
  const x = face.getContext('2d');
  let mood = cat.pair ? cat.baseMood : cat.baseMood, raf, t0 = performance.now();
  const paint = (now) => {
    const t = (now - t0) / 1000;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 260, 220); x.translate(118, 205); x.scale(2.55, 2.55);
    if (cat.pair) drawCatPair(x, cat.pair[0], cat.pair[1], HEAD_MOOD[mood] || 'hug', t); else drawCat(x, cat.coat, mood, t, { wave: cat.wave });
    raf = requestAnimationFrame(paint);
  };
  raf = requestAnimationFrame(paint);
  const say = el('h2', { class: 'ask' }, q.ask);
  const options = el('div', { class: `options n${q.options.length}` }, q.options.map((o) => el('button', { class: 'candy soft', type: 'button', onclick: () => answer(o) }, o)));
  const d = sheet(world, 'question', q.ask, [face, say, options], { onClose: () => { cancelAnimationFrame(raf); m.stopAct(); } });

  function answer(choice) {
    mood = cat.pair ? (q.react === 'kiss' ? 'kiss' : 'hug') : q.cat;
    m.answered.add(q.id); store.set('answered', [...m.answered]);
    say.replaceChildren(el('small', {}, `“${choice}”`), q.reply);
    say.classList.add('reply');
    options.className = 'options n2';
    options.replaceChildren(
      el('button', { class: 'candy', type: 'button', onclick: () => d.close() }, 'Hehe, okay! 🥰'),
      el('button', { class: 'candy soft', type: 'button', onclick: () => { d.close().then(() => askQuestion(world, q, cat)); } }, 'Ask me again'),
    );
    options.firstChild.focus({ preventScroll: true });
    d.measure();
    m.perform(q.react, q.react === 'hug' || q.react === 'kiss' ? { sec: 4.5 } : undefined);
  }
}

export function letterSheet(world) {
  const { m, sound } = world;
  sound.sfx('sparkle');
  m.fx.burst('hearts', m.letter.x, m.letter.y - 20, 16, { up: true, speed: 130 });
  const d = sheet(world, 'paper', 'A love letter from Nanu', [
    el('p', { class: 'hello' }, loveLetter[0]), el('p', {}, loveLetter[1]), el('p', { class: 'sign' }, loveLetter[2]),
    el('div', { class: 'options n2' },
      el('button', { class: 'candy', type: 'button', onclick: () => { d.close(); m.perform('hug'); } }, 'Hug the author 🫂'),
      el('button', { class: 'candy soft', type: 'button', onclick: () => { m.hideLetter(); d.close(); world.ui.toast('Nanu hid the letter somewhere new. Hehe.'); } }, 'Hide it again')),
  ]);
}
const secretNote = deck(sweetNotes);
export function noteSheet(world) {
  world.sound.sfx('chime');
  const note = el('p', { class: 'note' }, secretNote());
  const d = sheet(world, 'paper small', 'A secret note', [el('p', { class: 'eyebrow' }, 'Special delivery for Nilu'), note,
    el('div', { class: 'options n2' }, el('button', { class: 'candy', type: 'button', onclick: () => { d.close(); world.m.perform('fly'); } }, 'Reply with a kiss 💋'), el('button', { class: 'candy soft', type: 'button', onclick: () => { world.sound.sfx('flip'); note.textContent = secretNote(); note.classList.remove('pop'); void note.offsetWidth; note.classList.add('pop'); } }, 'Another one!'))]);
}
export function deskSheet(world) {
  const { m, sound } = world;
  sound.sfx('flip');
  const done = m.letter.found;
  const d = sheet(world, 'paper small', "Nanu's desk", [el('p', { class: 'eyebrow' }, "On Nanu's desk"),
    el('p', { class: 'note' }, done ? 'You already found my letter. I can hide it again if you like!' : `I hid a love letter for you somewhere in this museum. A little clue: ${m.letter.clue}`),
    el('div', { class: 'options n1' }, el('button', { class: 'candy', type: 'button', onclick: () => { if (done) { m.hideLetter(); d.close().then(() => deskSheet(world)); } else d.close(); } }, done ? 'Hide it again!' : 'I will find it!'))]);
}
export function secretDoorSheet(world) {
  const { m, sound } = world;
  m.input.reset(); sound.sfx('chime');
  const d = sheet(world, 'small', 'The secret door', [el('h2', {}, 'A secret door!'), el('p', {}, 'Nanu is guarding this room. He says the password is one kiss.'),
    el('div', { class: 'options n2' },
      el('button', { class: 'candy', type: 'button', onclick: async () => {
        d.close();
        await m.perform('kiss', { line: 'Password accepted! Welcome to our secret room.', turn: 0 });
        store.set('secretOpen', true); m.go('secret');
      } }, 'Pay with a kiss 😽'),
      el('button', { class: 'candy soft', type: 'button', onclick: () => d.close() }, 'Not yet'))]);
}

const PLAN = [['lounge', 1, 3], ['hall', 2, 3], ['garden', 3, 3], ['letters', 1, 2], ['gallery', 2, 2], ['games', 3, 2], ['secret', 2, 1]];
const SURPRISES = { cat: 'Wake a sleeping cat', blush: 'Make Nanu blush', photo: 'Find the heart behind a photo', flower: 'Listen to the flowers', envelope: 'Open the secret envelope', balloon: 'Pop a heart balloon', letter: 'Find the hidden love letter' };
export function mapSheet(world) {
  const { m } = world;
  const rooms = PLAN.map(([id, c, r]) => el('button', {
    class: `room r-${id}${id === m.room.id ? ' here' : ''}`, type: 'button', style: `grid-column:${c};grid-row:${r}`, 'aria-current': id === m.room.id ? 'location' : null,
    onclick: async () => { await d.close(); if (id === m.room.id) return; if (id === 'secret' && !store.get('secretOpen')) return secretDoorSheet(world); m.go(id); },
  }, id === 'secret' ? 'Our Secret Room' : m.rooms[id].name));
  const list = Object.entries(SURPRISES).map(([id, label]) => el('li', { class: m.found.has(id) ? 'got' : '' }, m.found.has(id) ? label : pick(['A tiny secret...', 'Still hiding...', 'Shh, not yet...'])));
  const d = sheet(world, 'map-sheet', 'Museum map', [el('h2', {}, 'Where to, Nilu?'), el('div', { class: 'plan' }, rooms), el('p', { class: 'eyebrow' }, `Little surprises found: ${m.found.size} of ${list.length}`), el('ul', { class: 'finds' }, list)]);
}
