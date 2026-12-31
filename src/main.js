import './styles/fonts.css';
import './styles/shell.css';
import { text } from './config.js';
import { el, reducedMotion, store, wait } from './core/util.js';
import { flowerFinished, removeFlower } from './flower.js';

const app = document.getElementById('app');
let frame = document.getElementById('flower');
const loadWorld = () => import('./world/index.js');
let sound = null;

/* ---------- music button: present from the first second, silent until asked ---------- */
const NOTE = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M12 24V8.500l14-3v15.500"/><ellipse cx="8.500" cy="24" rx="4" ry="3.200"/><ellipse cx="22.500" cy="21" rx="4" ry="3.200"/><path class="slash" d="M5 5l22 23"/></svg>';
const musicBtn = el('button', { class: 'round music off', type: 'button', 'aria-label': 'Turn the music on', 'aria-pressed': 'false', html: NOTE, onclick: () => withSound((s) => s.toggle()) });
app.append(musicBtn);

// The sound engine is fetched early but stays idle. If a tap comes first, it starts as soon as it arrives.
const soundReady = wait(1200).then(() => import('./audio/sound.js')).then(({ Sound }) => {
  sound = new Sound();
  sound.listeners.add((on) => {
    musicBtn.classList.toggle('off', !on);
    musicBtn.setAttribute('aria-pressed', on);
    musicBtn.setAttribute('aria-label', on ? 'Turn the music off' : 'Turn the music on');
  });
  return sound;
});
function withSound(fn) { sound ? fn(sound) : soundReady.then(fn); }

/* ---------- after the flower ---------- */
const forwardKeys = (e) => { // "R" replays the flower, exactly as it always did, wherever the focus is
  if (frame?.contentWindow && (e.key === 'r' || e.key === 'R')) frame.contentWindow.dispatchEvent(new frame.contentWindow.KeyboardEvent('keydown', { key: e.key }));
};
addEventListener('keydown', forwardKeys);

let entering = false;
function reveal(state) {
  if (app.querySelector('.reveal')) return;
  const words = text.flowerLine.split(' ');
  const line = el('p', { class: 'reveal-line', 'aria-label': text.flowerLine }, words.map((w, i) => el('span', { 'aria-hidden': 'true', style: `--i:${i}` }, w + ' ')));
  const btn = el('button', { class: 'candy big enter', type: 'button', style: `--i:${words.length + 4}`, onclick: enter }, text.enter);
  app.append(el('section', { class: `reveal ${state === 'unsupported' ? 'still' : ''}` }, state === 'unsupported' && stillFlower(), line, btn));
  loadWorld(); // fetched while she reads
  setTimeout(() => btn.isConnected && btn.focus({ preventScroll: true }), 3200);
}

// For browsers without WebGL2, where the original cannot draw: a quiet hand-drawn stand-in.
function stillFlower() {
  const petals = ['I love you', 'Te amo', 'Je t’aime', 'Ti amo', 'Ich liebe dich', 'Eu te amo', 'Seni seviyorum', 'Mahal kita'];
  return el('div', { class: 'still-flower', 'aria-hidden': 'true' }, petals.map((p, i) => el('span', { style: `--a:${(i * 360) / petals.length}deg` }, p)), el('b', {}, '❤'));
}

async function enter() {
  if (entering) return;
  entering = true;
  withSound((s) => { if (store.get('sound', true)) s.enable(); }); // a real tap, so sound is allowed
  if (matchMedia('(pointer: coarse)').matches) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
  const section = app.querySelector('.reveal');
  section?.classList.add('leaving');
  const veil = el('div', { class: 'veil' });
  app.append(veil);
  drift(veil);
  const world = loadWorld();
  await wait(reducedMotion() ? 500 : 1500); // the veil has closed over the flower
  section?.remove(); app.querySelector('.skip')?.remove();
  removeFlower(frame); frame = null;
  removeEventListener('keydown', forwardKeys);
  document.querySelector('meta[name=theme-color]').content = '#f8d5da';
  document.documentElement.style.background = '#f8d5da';
  store.set('visited', true);
  const { openWorld } = await world;
  await soundReady;
  await openWorld({ app, sound, veil, relive });
}

function drift(veil) {
  if (reducedMotion()) return;
  for (let i = 0; i < 26; i++) veil.append(el('i', { style: `--x:${Math.random() * 100}%;--d:${(Math.random() * 0.8).toFixed(2)}s;--s:${(0.7 + Math.random() * 1.1).toFixed(2)};--r:${(Math.random() * 360) | 0}deg` }));
}

/* ---------- the whole story again, from the flower ---------- */
function relive() {
  sound?.setMood(0, true);
  document.querySelector('meta[name=theme-color]').content = '#050205';
  document.documentElement.style.background = '';
  frame = el('iframe', { id: 'flower', title: 'I love you, in every language', src: '/flower/index.html' });
  document.body.prepend(frame);
  addEventListener('keydown', forwardKeys);
  entering = false;
  watch();
}

function watch() {
  const f = frame;
  f.addEventListener('load', () => f.contentWindow?.focus(), { once: true });
  // She has seen it before: a quiet way through, never on the first visit.
  if (store.get('visited')) setTimeout(() => {
    if (frame === f && !entering && !app.querySelector('.reveal, .skip')) app.append(el('button', { class: 'skip', type: 'button', onclick: enter }, 'Enter our world'));
  }, 6000);
  flowerFinished(f).then((state) => { if (frame === f && !entering) { app.querySelector('.skip')?.remove(); reveal(state); } });
}
watch();
