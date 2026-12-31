import '../styles/world.css';
import { captions, photoCaptions, text } from '../config.js';
import { el, reducedMotion, store, wait } from '../core/util.js';
import { createUi } from '../ui/ui.js';
import { askQuestion, letterSheet, mapSheet, noteSheet, secretDoorSheet, deskSheet, loveMenu } from '../ui/sheets.js';
import { Museum, photos } from './museum.js';

export const captionOf = (i) => photoCaptions[photos[i].file] || captions[i % captions.length];

const GAMES = {
  catch: () => import('../games/catch.js'),
  feed: () => import('../games/feed.js'),
  match: () => import('../games/match.js'),
  scratch: () => import('../games/scratch.js'),
  kisses: () => import('../games/kisses.js'),
};

export async function openWorld({ app, sound, veil, relive }) {
  const calm = reducedMotion();
  // Title card, on the veil that is already covering the screen.
  const card = el('div', { class: 'title-card' }, el('p', { class: 'eyebrow' }, 'For Nilu, with love from Nanu'), el('h1', {}, text.museum), el('p', { class: 'welcome' }, text.welcome));
  veil.append(card);
  requestAnimationFrame(() => card.classList.add('in'));
  await Promise.all([document.fonts.load('20px "Elsie Swash Caps"'), document.fonts.load('600 16px Mali'), document.fonts.load('500 16px Mali')]).catch(() => {});

  const ui = createUi(app);
  const m = new Museum({ ui, sound });
  if (import.meta.env.DEV || new URLSearchParams(location.search).has('peek')) window.museum = m;

  const world = {
    m, ui, sound, photos, captionOf,
    async playGame(id) {
      m.busy = true;
      const mod = await GAMES[id]();
      const { openGame } = await import('../ui/stage.js');
      m.pause('game');
      const won = await openGame(id, mod, world);
      m.resume('game'); m.busy = false;
      if (id === 'kisses' && won) m.perform('kiss');
      else if (won) m.perform('love');
    },
  };
  ui.onLove = () => { if (!m.travelling && !m.keepCine) loveMenu(world); };
  ui.onMap = () => { if (!m.travelling && !m.keepCine) mapSheet(world); };
  ui.onContext = () => m.useContext();

  m.onUse = async (s) => {
    if (s.kind === 'question') askQuestion(world, s.q, s.cat);
    else if (s.kind === 'game') world.playGame(s.game);
    else if (s.kind === 'photo') {
      const { openViewer } = await import('../ui/viewer.js');
      openViewer(world, s.index, s.frame);
    } else if (s.kind === 'letter') letterSheet(world);
    else if (s.kind === 'mail') { m.surprise('envelope'); noteSheet(world); }
    else if (s.kind === 'desk') deskSheet(world);
  };
  m.onDoor = (d) => {
    if (d.to !== 'secret' || store.get('secretOpen')) return true;
    secretDoorSheet(world);
    return false;
  };
  m.onFinale = async () => {
    const { playFinale } = await import('../ui/finale.js');
    playFinale(world, {
      async leave() {
        sound.setMood(0);
        await m.wipe(0, 0.9);
        m.destroy(); ui.root.remove();
        relive();
      },
    });
  };

  m.iris = 0;
  m.setRoom('hall');
  m.start();
  sound.setMood(1, true);
  await Promise.race([wait(calm ? 2600 : 4200), new Promise((r) => veil.addEventListener('pointerdown', r, { once: true }))]);
  veil.classList.add('gone');
  setTimeout(() => veil.remove(), 900);
  await wait(300);
  await m.wipe(1, 1.5);
  ui.showHud();
  ui.startHints();
  m.say('him', 'My favourite human detected!', 3);
}
