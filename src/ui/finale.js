import { finale } from '../config.js';
import { hold } from '../world/acts.js';
import { el, wait } from '../core/util.js';

const words = (line, gap) => line.split(/(?<= )/).map((w, i) => el('span', { class: 'w', style: `animation-delay:${(i * gap).toFixed(2)}s` }, w));

export async function playFinale(world, { leave }) {
  const { m, ui, sound } = world;
  const { her, him, fx } = m;
  let alive = true;
  m.busy = true; m.keepCine = true;
  ui.root.classList.add('finale');
  ui.bubbles.clear();
  const wide = () => innerWidth > innerHeight * 1.15;
  // On a wide screen the words take the left side, so zoom in until the couple can stand clear of them on the right.
  const frameShot = () => {
    const w = wide();
    m.anchorX = w ? 0.77 : 0.5; m.anchorY = w ? 0.74 : innerHeight < 700 ? 0.69 : 0.8;
    m.cineMin = w ? 1 + ((innerWidth * 0.77) / 440 / m.zoom - 1) / 0.8 : 1;
    m.cine(m.cineZoom, true);
  };
  frameShot(); addEventListener('resize', frameShot);
  m.cine(1.04, true);
  m.moveCamera(1, true);
  sound.setMood(2, true);
  // Waits in story time, so everything holds still if she looks away.
  const beat = async (sec) => { const end = m.t + sec; while (alive && m.t < end) await wait(60); };

  const title = el('h1', { class: 'f-title' }, finale.room.replace(' & ', '\u00a0&\u00a0'));
  const opening = el('p', { class: 'f-opening' });
  const face = el('div', { class: 'f-face', 'aria-hidden': 'true' }, '🥰');
  const message = el('div', { class: 'f-message' });
  const closing = el('div', { class: 'f-closing' });
  const buttons = el('div', { class: 'f-buttons' });
  const stay = el('button', { class: 'f-stay', type: 'button', onclick: wander }, 'Stay and look around');
  const box = el('section', { class: 'finale-text', 'aria-live': 'polite' }, el('div', { class: 'f-inner' }, title, opening, face, message, closing, buttons, stay));
  ui.root.append(box);

  m.holding = false;
  m.perform(procession);
  const rain = setInterval(() => { if (!m.pauses.size && !m.calm) fx.rise('hearts', 450, 250, 250, 17); }, 420);

  function* procession(mu) {
    her.place(472, 486); him.place(428, 487);
    her.play('hold', -1); him.play('hold', 1);
    let y = 486;
    while (y > 284) { const dt = yield; const s = 58 * dt; y -= s; for (const a of [her, him]) { a.heading(0, -1); a.y = y + (a === him ? 1 : 0); a.moved = s; } }
    her.back = him.back = false; her.wish = -0.3; him.wish = 0.3;
    mu.fx.burst('hearts', 450, 250, 14, { up: true, speed: 130 });
    for (;;) yield;
  }
  function* embrace(mu) {
    her.stop(); him.stop();
    him.place(417, 285); her.place(450, 285);
    him.x = 434 - 0; her.x = 467;
    him.play('hugHim', 1); her.play('hugHer', -1); mu.merge = true;
    sound.sfx('hug');
    for (;;) yield* hold(1, () => { if (Math.random() < 0.06) mu.fx.rise('hearts', 450, 196, 34, 16); });
  }

  title.classList.add('on');
  await beat(4.2);
  title.classList.add('small');
  opening.append(...words(finale.opening, 0.24)); opening.classList.add('on');
  box.classList.add('dim');
  await beat(8.4);
  opening.classList.add('off');
  await beat(1.4);
  if (!alive) return;
  opening.remove();
  m.cine(1.2, true);
  face.classList.add('on'); sound.sfx('heartbeat');
  await beat(1.3);
  finale.message.forEach((line, i) => message.append(el('p', { class: 'f-line' }, words(line, 0.62).map((w) => { w.style.animationDelay = `${parseFloat(w.style.animationDelay) + i * 4.1}s`; return w; }))));
  message.classList.add('on');
  await beat(4.2);
  sound.sfx('sparkle');
  await beat(4.4);
  if (!alive) return;
  m.perform(embrace);
  finale.closing.forEach((line, i) => closing.append(el('p', { class: 'f-close', style: `animation-delay:${i * 1.9}s` }, line)));
  await beat(3 * 1.9 + 1);
  if (!alive) return;
  sound.sfx('celebrate');
  fx.burst('petals', 450, 150, 30, { speed: 190, g: 30, life: 3.4, size: 18 });
  const again = (name) => async () => { m.stopAct(); buttons.inert = true; await m.perform(name, { line: '', sec: 4 }); if (!alive) return; buttons.inert = false; m.cine(1.2, true); m.perform(embrace); };
  buttons.append(
    el('button', { class: 'candy', type: 'button', onclick: again('hug') }, finale.buttons.hug),
    el('button', { class: 'candy', type: 'button', onclick: again('kiss') }, finale.buttons.kiss),
    el('button', { class: 'candy soft', type: 'button', onclick: () => { end(); m.busy = true; leave(); } }, finale.buttons.relive),
  );
  box.classList.add('ready');

  function end() {
    alive = false; clearInterval(rain); removeEventListener('resize', frameShot);
    m.stopAct(true); m.keepCine = false; m.cineMin = 1; m.anchorX = m.anchorY = undefined; m.cine(1); m.merge = false;
    box.classList.add('bye'); setTimeout(() => box.remove(), 700);
    ui.root.classList.remove('finale', 'cinema');
  }
  function wander() { end(); m.busy = false; sound.setMood(1); her.place(472, 362); him.place(420, 366); m.trail = [{ x: 420, y: 366 }, { x: 472, y: 362 }]; }
}
