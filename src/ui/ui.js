// Everything that floats above the painted world: buttons, speech bubbles, subtitles and first hints.
import { el, store } from '../core/util.js';

const HEART = '<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M32 56C-10 28 8-4 32 15 56-4 74 28 32 56Z"/><path class="shine" d="M15 24c0-7 5-11 10-11"/></svg>';
const MAP = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 9l7-3 8 3 7-3v17l-7 3-8-3-7 3z"/><path d="M12 6v17M20 9v17"/></svg>';

export function createUi(app) {
  const canvas = el('canvas', { class: 'world-canvas', role: 'img', 'aria-label': 'The museum. Walk with the arrow keys and press Enter to interact, or drag and tap.' });
  const stick = el('div', { class: 'stick', 'aria-hidden': 'true' }, el('i'));
  const context = el('button', { class: 'candy context', type: 'button', hidden: true, onclick: () => ui.onContext() });
  const loveBtn = el('button', { class: 'love', type: 'button', 'aria-label': 'Romantic things to do together', html: HEART, onclick: () => ui.onLove() });
  const map = el('button', { class: 'round map', type: 'button', 'aria-label': 'Museum map', html: MAP, onclick: () => ui.onMap() });
  const roomName = el('div', { class: 'room-name', 'aria-live': 'polite' });
  const subtitle = el('p', { class: 'subtitle', 'aria-live': 'polite' });
  const hint = el('div', { class: 'hint', 'aria-live': 'polite' });
  const toast = el('div', { class: 'toast', 'aria-live': 'polite' });
  const him = el('div', { class: 'bubble', 'aria-live': 'polite' });
  const cat = el('div', { class: 'bubble cat', 'aria-live': 'polite' });
  const root = el('div', { class: 'world' }, canvas, el('div', { class: 'grade' }), el('div', { class: 'bars' }), him, cat, stick, el('div', { class: 'hud' }, map, context, loveBtn), roomName, subtitle, hint, toast);
  app.prepend(root);

  const slots = { him: { node: him, left: 0 }, cat: { node: cat, left: 0 } };
  const bubbles = {
    say(who, words, sec, slot) {
      const s = slots[slot];
      s.who = who; s.left = sec; s.node.textContent = words; s.node.classList.add('on');
      s.w = s.node.offsetWidth; s.h = s.node.offsetHeight; // measured once per line, not per frame
    },
    clear() { for (const s of Object.values(slots)) { s.left = 0; s.node.classList.remove('on'); } },
    update(dt, toScreen, W, H) {
      for (const s of Object.values(slots)) {
        if (s.left <= 0) continue;
        if ((s.left -= dt) <= 0) { s.node.classList.remove('on'); continue; }
        const w = s.who, [x, y] = toScreen(w.x, w.y - (w.z || 0) - (w.pose ? 112 + w.pose.lift : 84));
        const px = Math.min(W - s.w / 2 - 10, Math.max(s.w / 2 + 10, x)), py = Math.min(H - 20, Math.max(s.h + 62, y));
        s.node.style.transform = `translate3d(${(px - s.w / 2).toFixed(1)}px,${(py - s.h).toFixed(1)}px,0)`;
        s.node.style.setProperty('--tip', `${Math.max(18, Math.min(s.w - 18, x - px + s.w / 2)).toFixed(0)}px`);
      }
    },
  };

  let hintStep = -1, moves = 0, hintTimer, subTimer, toastTimer, roomTimer;
  const touch = matchMedia('(pointer: coarse)').matches;
  const HINTS = [
    touch ? 'Drag anywhere to walk. Or tap the floor!' : 'Walk with WASD or the arrow keys. Or click the floor!',
    touch ? 'Tap cats, pictures and flowers to say hello.' : 'Click cats, pictures and flowers, or press Enter when you are close.',
    'Need a hug? Press the big heart!',
  ];
  function step(n) {
    hintStep = n; moves = 0;
    clearTimeout(hintTimer);
    if (n >= HINTS.length) { hint.classList.remove('on'); loveBtn.classList.remove('wink'); store.set('hinted', true); return; }
    hint.textContent = HINTS[n]; hint.dataset.step = n; hint.classList.add('on');
    stick.classList.toggle('demo', n === 0 && touch);
    loveBtn.classList.toggle('wink', n === 2);
    if (n > 0) hintTimer = setTimeout(() => step(n + 1), 7000);
  }

  const ui = {
    root, canvas, stick, bubbles, map, loveBtn,
    onLove() {}, onMap() {}, onContext() {},
    setContext(label) { if (label) context.textContent = label; context.hidden = !label; },
    subtitle(words) { clearTimeout(subTimer); subtitle.classList.remove('on'); if (words) { subtitle.textContent = words; void subtitle.offsetWidth; subtitle.classList.add('on'); subTimer = setTimeout(() => subtitle.classList.remove('on'), 5200); } },
    showRoomName(name) { clearTimeout(roomTimer); roomName.textContent = name; roomName.classList.remove('on'); void roomName.offsetWidth; roomName.classList.add('on'); roomTimer = setTimeout(() => roomName.classList.remove('on'), 2600); },
    toast(words) { clearTimeout(toastTimer); toast.replaceChildren(el('b', {}, '1 new message'), el('span', {}, words)); toast.classList.add('on'); toastTimer = setTimeout(() => toast.classList.remove('on'), 5200); },
    moved() { if (hintStep === 0 && ++moves > 45) { stick.classList.remove('demo'); step(1); } },
    showHud() { root.classList.add('ready'); },
    startHints() { if (!store.get('hinted')) step(0); },
    skipHints() { if (hintStep >= 0 && hintStep < HINTS.length) step(HINTS.length); },
  };
  return ui;
}
