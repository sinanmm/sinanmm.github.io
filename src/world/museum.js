import { photos } from 'virtual:media';
import { nanuBubbles, questions, sweetNotes, flowerCompliments, text } from '../config.js';
import { drawCat, drawCatPair, envelope } from '../art/cat.js';
import { INK, P, canvas, fillHeart, heart, oval, rr } from '../art/draw.js';
import { HAND, balloon, sign } from '../art/scenery.js';
import { clamp, damp, deck, dist, easeInOut, pick, rand, reducedMotion, store } from '../core/util.js';
import { createInput } from '../core/input.js';
import { Nav } from '../core/nav.js';
import { Actor } from './actor.js';
import { acts } from './acts.js';
import { Fx } from './fx.js';
import { flames, lampGlow, live } from './live.js';
import { buildRooms } from './rooms.js';

const QUALITY = [{ dpr: 2, fx: 90 }, { dpr: 1.5, fx: 60 }, { dpr: 1.1, fx: 34 }];
const FOOT = 46; // how far the painted floor runs past the walkable edge
const HIDEOUTS = [
  { room: 'garden', x: 352, y: 526, clue: 'It smells like lavender out there.' },
  { room: 'lounge', x: 166, y: 158, clue: 'A cat keeps watch from high above it.' },
  { room: 'gallery', x: 336, y: 447, clue: 'Have a little rest between our memories.' },
  { room: 'games', x: 528, y: 336, clue: 'Follow the heart balloons where we play.' },
  { room: 'hall', x: 1026, y: 556, clue: 'It has been by the front door all along, beside the roses.' },
];

export class Museum {
  constructor({ ui, sound }) {
    this.ui = ui;
    this.sound = sound;
    this.canvas = ui.canvas;
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.rooms = buildRooms(photos);
    this.photos = photos;
    this.her = new Actor('her');
    this.him = new Actor('him');
    this.cam = { x: 0, y: 0, z: 1, ax: 0.5, ay: 0.56 };
    this.cineZoom = 1;
    this.inset = 0;
    this.kisses = 0;
    this.iris = 0; // 0 closed .. 1 fully open
    this.trail = [];
    this.pauses = new Set();
    this.baked = new Map();
    this.pictures = new Map();
    this.t = 0;
    this.found = new Set(store.get('found', []));
    this.answered = new Set(store.get('answered', []));
    this.nextBanter = 9;
    this.banter = deck(nanuBubbles.slice(1, 5));
    this.notes = deck(sweetNotes);
    this.compliments = deck(flowerCompliments);
    this.pokes = 0;
    const forced = Number(new URLSearchParams(location.search).get('quality') ?? NaN);
    this.autoQuality = Number.isNaN(forced);
    this.level = this.autoQuality ? ((navigator.deviceMemory || 8) <= 2 ? 1 : 0) : clamp(forced, 0, 2);
    this.fx = new Fx(QUALITY[this.level].fx);
    this.calm = reducedMotion();
    this.hideLetter();

    this.input = createInput(this.canvas, ui.stick, {
      onTap: (x, y) => this.tap(x, y),
      onAction: () => this.useContext(),
      blocked: () => this.busy || this.pauses.size > 0,
    });
    this.abort = new AbortController();
    const o = { signal: this.abort.signal };
    addEventListener('resize', () => this.resize(), o);
    document.addEventListener('visibilitychange', () => (document.hidden ? this.pause('hidden') : this.resume('hidden')), o);
    if (document.hidden) this.pauses.add('hidden');
    this.resize();
  }

  /* ---------- running ---------- */
  pause(why) { this.pauses.add(why); cancelAnimationFrame(this.raf); this.raf = 0; }
  resume(why) { this.pauses.delete(why); if (!this.pauses.size && !this.raf && this.running) { this.last = 0; this.raf = requestAnimationFrame(this.frame); } }
  start() { this.running = true; this.last = 0; if (!this.pauses.size) this.raf = requestAnimationFrame(this.frame); }
  destroy() {
    this.running = false; cancelAnimationFrame(this.raf); this.raf = 0;
    this.input.destroy(); this.abort.abort();
    for (const id of [...this.baked.keys()]) this.unbake(id);
    this.pictures.clear();
  }
  frame = (now) => {
    this.raf = requestAnimationFrame(this.frame);
    const raw = this.last ? (now - this.last) / 1000 : 0.016;
    this.last = now;
    const dt = Math.min(raw, 0.05);
    this.watchSpeed(raw);
    this.update(dt);
    this.draw();
  };
  watchSpeed(raw) {
    if (!this.autoQuality || raw > 0.3) return;
    this.sum = (this.sum || 0) + raw;
    if ((this.n = (this.n || 0) + 1) < 75) return;
    const avg = this.sum / this.n;
    this.sum = this.n = 0;
    this.slow = avg > 0.0235 ? (this.slow || 0) + 1 : 0;
    if (this.slow >= 2 && this.level < QUALITY.length - 1) { this.level++; this.slow = 0; this.fx.max = QUALITY[this.level].fx; this.resize(); }
  }
  resize() {
    const W = innerWidth, H = innerHeight;
    if (!W || !H) return;
    const dpr = Math.min(devicePixelRatio || 1, QUALITY[this.level].dpr);
    this.W = W; this.H = H;
    if (this.canvas.width !== Math.round(W * dpr) || this.canvas.height !== Math.round(H * dpr)) { this.canvas.width = Math.round(W * dpr); this.canvas.height = Math.round(H * dpr); }
    this.dpr = dpr;
    if (this.room) { this.fit(); this.bake(this.room); this.moveCamera(1, true); if (this.running) this.draw(); }
  }
  fit() {
    const { w, h, wall } = this.room;
    this.zoom = Math.max(this.W / w, this.H / (h + wall + FOOT), Math.min(this.W, this.H) / 420);
    if (this.W > this.H * 1.2 && this.H < 560) this.zoom = Math.max(this.W / w, this.H / 470);
  }

  /* ---------- pictures ---------- */
  bake(room) {
    const scale = Math.min(2, Math.max(1, this.zoom * this.dpr));
    const old = this.baked.get(room.id);
    if (old && Math.abs(old.scale - scale) < 0.12) return old;
    if (old) this.unbake(room.id);
    const bg = canvas(room.w * scale, (room.wall + room.h + FOOT) * scale);
    const x = bg.getContext('2d', { alpha: false });
    x.scale(scale, scale); x.translate(0, room.wall); x.lineCap = x.lineJoin = 'round';
    room.paint(x, room);
    const sprite = (w, h, draw) => {
      const c = canvas((w + 16) * scale, (h + 26) * scale), k = c.getContext('2d');
      k.scale(scale, scale); k.translate(w / 2 + 8, h + 8); k.lineCap = k.lineJoin = 'round'; draw(k);
      return { c, ox: w / 2 + 8, oy: h + 8, w: w + 16, h: h + 26 };
    };
    const set = { scale, bg, sprite, props: room.props.map((p) => sprite(p.w, p.h, p.draw)), doors: room.doors.map((d) => sprite(190, 30, (k) => { k.translate(0, -15); this.paintDoorSign(k, d); })), frames: [] };
    room.frames.forEach((f, i) => { set.frames[i] = this.paintFrame(f, sprite, null); this.loadPicture(room, f, i, set); });
    set.ask = sprite(44, 44, (k) => { k.translate(0, -24); bubbleMark(k, '?'); });
    set.done = sprite(44, 44, (k) => { k.translate(0, -24); bubbleMark(k, null); });
    set.play = sprite(44, 44, (k) => { k.translate(0, -24); bubbleMark(k, 'play'); });
    this.baked.set(room.id, set);
    for (const id of [...this.baked.keys()]) if (this.baked.size > 2 && id !== room.id) this.unbake(id);
    return set;
  }
  unbake(id) {
    const s = this.baked.get(id);
    if (!s) return;
    this.baked.delete(id);
    for (const c of [s.bg, ...s.props.map((p) => p.c), ...s.doors.map((p) => p.c), ...s.frames.map((p) => p.c)]) c.width = c.height = 0; // iOS frees canvas memory only when shrunk
  }
  paintDoorSign(k, d) {
    const arrow = { n: [0, 0, 0], s: [0, 0, Math.PI], w: [-1, 0, -Math.PI / 2], e: [1, 0, Math.PI / 2] }[d.side];
    sign(k, 0, 0, d.label, { size: 13, font: `600 13px ${HAND}`.replace(/^600 13px /, '') });
    const w = k.measureText(d.label).width / 2 + 17;
    k.save(); k.translate(arrow[0] ? arrow[0] * (w + 9) : -w - 6, 0); k.rotate(arrow[2]);
    oval(k, 0, 0, 9, 9, P.rose, INK, 1.6); k.beginPath(); k.moveTo(-3.6, 2); k.lineTo(0, -3); k.lineTo(3.6, 2); k.strokeStyle = '#fff'; k.lineWidth = 2.2; k.stroke(); k.restore();
  }
  async loadPicture(room, f, i, set) {
    const photo = photos[f.photo];
    if (!photo) return;
    let img = this.pictures.get(photo.id);
    if (!img) {
      img = new Image(); img.decoding = 'async'; img.src = photo.sizes[0].url;
      this.pictures.set(photo.id, img);
    }
    try { await img.decode(); } catch { photo.missing = true; }
    if (this.baked.get(room.id) !== set) return;
    set.frames[i].c.width = 0;
    set.frames[i] = this.paintFrame(f, set.sprite, photo.missing ? null : img);
  }
  paintFrame(f, sprite, img) {
    const photo = photos[f.photo];
    const ratio = photo ? photo.width / photo.height : 0.78;
    let w = f.w, h = w / ratio;
    if (h > f.h) { h = f.h; w = h * ratio; }
    f.dw = w; f.dh = h;
    const m = f.w > 110 ? 11 : 8;
    return sprite(w + m * 2 + 6, h + m * 2 + 20, (k) => {
      k.translate(0, -h / 2 - m - 2);
      rr(k, -w / 2 - m + 2, -h / 2 - m + 5, w + m * 2, h + m * 2, 6, 'rgba(70,25,50,.3)');
      rr(k, -w / 2 - m, -h / 2 - m, w + m * 2, h + m * 2, 6, f.gold ? '#f0c987' : '#e9bd72', INK, 2.2);
      rr(k, -w / 2 - m + 3, -h / 2 - m + 3, w + m * 2 - 6, h + m * 2 - 6, 4, null, 'rgba(255,246,216,.85)', 1.8);
      rr(k, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 2, '#fffaf2', 'rgba(110,60,60,.5)', 1.4);
      if (img) {
        k.imageSmoothingQuality = 'high'; k.drawImage(img, -w / 2, -h / 2, w, h);
        const g = k.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(0.28, 'rgba(255,255,255,.05)'); g.addColorStop(0.3, 'rgba(255,255,255,0)'); k.fillStyle = g; k.fillRect(-w / 2, -h / 2, w, h);
      } else {
        k.fillStyle = '#fde6e6'; k.fillRect(-w / 2, -h / 2, w, h);
        if (!photo || photo.missing) {
          k.setLineDash([6, 6]); k.beginPath(); heart(k, 0, -10, w * 0.5); k.strokeStyle = P.rose; k.lineWidth = 2.4; k.stroke(); k.setLineDash([]);
          k.fillStyle = '#a8506f'; k.font = `600 ${Math.max(9, w * 0.085)}px ${HAND}`; k.textAlign = 'center'; k.fillText('Saved for our', 0, h * 0.3); k.fillText('next memory', 0, h * 0.3 + w * 0.11);
        }
      }
      for (const s of [-1, 1]) for (const v of [-1, 1]) { oval(k, s * (w / 2 + m - 1), v * (h / 2 + m - 1), 4.4, 4.4, '#f7dca3', INK, 1.5); }
      fillHeart(k, 0, -h / 2 - m, 17, INK); fillHeart(k, 0, -h / 2 - m, 13, P.rose);
    });
  }

  /* ---------- rooms ---------- */
  setRoom(id, fromId) {
    const room = this.rooms[id];
    this.room = room;
    room.nav ||= new Nav(room);
    this.nav = room.nav;
    this.fit();
    this.bake(room);
    const { w, h } = room;
    const d = room.doors.find((k) => k.to === fromId);
    let at = room.start || { x: w / 2, y: h * 0.6 };
    if (d) at = { n: { x: d.at, y: 36 }, s: { x: d.at, y: h - 48 }, w: { x: 62, y: d.at }, e: { x: w - 62, y: d.at } }[d.side];
    at = this.nav.nearest(at.x, at.y);
    this.her.place(at.x, at.y);
    const off = d ? { n: [-46, -4], s: [-46, 6], w: [-8, 26], e: [8, 26] }[d.side] : [-58, 6];
    const b = this.nav.nearest(at.x + off[0], at.y + off[1]);
    this.him.place(b.x, b.y);
    this.trail = [{ x: b.x, y: b.y }, { x: at.x, y: at.y }];
    this.route = null; this.goal = null; this.merge = false;
    this.fx.list.length = 0;
    this.ui.bubbles.clear();
    for (const c of room.cats) { c.baseMood ??= c.mood; c.mood = c.baseMood; c.until = 0; }
    this.spots = this.listSpots(room);
    this.setContext(null);
    this.moveCamera(1, true);
    this.ui.root.classList.toggle('night', !!room.night);
  }
  async go(id) {
    if (this.travelling || !this.rooms[id]) return;
    this.travelling = true; this.busy = true;
    this.stopAct(true);
    this.sound.sfx('door');
    await this.wipe(0);
    const from = this.room.id;
    this.setRoom(id, this.room.doors.some((d) => d.to === id) ? from : null);
    this.busy = false;
    if (!this.room.finale) { this.ui.showRoomName(this.room.name); this.onEnter?.(id); }
    const open = this.wipe(1);
    this.travelling = false;
    if (this.room.finale) this.onFinale?.();
    await open;
  }
  // Closes or opens the heart-shaped view.
  wipe(to, sec = 0.42) {
    return new Promise((done) => { this.wiping = { from: this.iris, to, t: 0, sec: this.calm ? 0.2 : sec, done }; if (this.pauses.size) { this.iris = to; this.wiping = null; done(); } });
  }
  listSpots(room) {
    const s = [];
    room.doors.forEach((d) => {
      const { w, h } = room;
      const box = { n: [d.at - 62, -175, d.at + 62, 14], s: [d.at - 70, h - 74, d.at + 70, h + 60], w: [-10, d.at - 100, 92, d.at + 52], e: [w - 92, d.at - 100, w + 10, d.at + 52] }[d.side];
      const at = { n: [d.at, -14], s: [d.at, h + 10], w: [6, d.at], e: [w - 6, d.at] }[d.side];
      s.push({ kind: 'door', box, at, exact: true, door: d });
    });
    room.cats.forEach((c) => {
      const y = c.y - (c.z || 0), w = c.pair ? 46 : c.mood === 'sleep' ? 46 : 32;
      const q = c.q && questions.find((k) => k.id === c.q);
      s.push({ kind: q ? 'question' : c.game ? 'game' : 'cat', cat: c, q, game: c.game, box: [c.x - w, y - 74, c.x + w, y + 8], at: [c.x, c.y + (c.perch ? 160 : 34)], r: 96, label: q ? 'Answer the cat' : c.game ? 'Feed the kitten' : c.baseMood === 'sleep' ? 'Wake the cat' : 'Pet the cat' });
    });
    room.props.forEach((p, i) => {
      const box = [p.x - p.w / 2, p.y - p.h, p.x + p.w / 2, p.y + 8], at = [p.x, p.y + 28];
      if (p.game) s.push({ kind: 'game', game: p.game, box, at, r: 86, label: { catch: "Catch Nanu's heart", match: 'Play memory match', scratch: 'Scratch a card', kisses: 'Collect kisses' }[p.game] });
      if (p.seat) s.push({ kind: 'seat', prop: p, box, at, r: 78, label: 'Sit together' });
      if (p.flowers) s.push({ kind: 'flowers', prop: p, box, at, r: 84, label: 'Smell the flowers' });
      if (p.balloons) { p.key = `${room.id}${i}`; s.push({ kind: 'balloon', prop: p, box: [p.x - 46, p.y - 185, p.x + 46, p.y + 8], at: [p.x, p.y + 26], r: 70, label: 'Tap the balloon' }); }
      if (p.mail) s.push({ kind: 'mail', prop: p, box, at, r: 74, label: 'Open the postbox' });
      if (p.desk) s.push({ kind: 'desk', prop: p, box, at, r: 84, label: "Read Nanu's desk" });
    });
    room.frames.forEach((f) => {
      const photo = photos[f.photo];
      if (!photo) return;
      s.push({ kind: 'photo', frame: f, index: f.photo, box: [f.x - f.w / 2 - 8, f.y - f.h - 14, f.x + f.w / 2 + 8, f.y + 14], at: [f.x, (f.base ?? 0) + (f.base ? 32 : 48)], r: f.base ? 62 : 74, label: 'Look at this photo' });
    });
    if (this.letter?.room === room.id && !this.letter.found) s.unshift({ kind: 'letter', box: [this.letter.x - 26, this.letter.y - 40, this.letter.x + 26, this.letter.y + 14], at: [this.letter.x, this.letter.y + 26], r: 66, label: 'Something is hidden here...' });
    return s;
  }
  hideLetter() {
    const spots = HIDEOUTS.filter((h) => h.room !== this.letter?.room);
    this.letter = { ...pick(spots), found: false };
    if (this.room) this.spots = this.listSpots(this.room);
  }

  /* ---------- talking ---------- */
  say(who, words, sec = 3) { this.ui.bubbles.say(who === 'him' ? this.him : who === 'her' ? this.her : who, words, sec, who === 'him' ? 'him' : 'cat'); }
  line(words) { this.ui.subtitle(words); }
  surprise(id) {
    if (this.found.has(id)) return;
    this.found.add(id); store.set('found', [...this.found]);
  }

  /* ---------- acting ---------- */
  perform(name, opts) {
    if (this.travelling) return;
    this.stopAct();
    this.route = this.goal = null;
    if (name !== 'hold' && this.holding) { this.her.stop(); this.him.stop(); }
    this.actName = name;
    this.ui.bubbles.clear();
    this.act = (typeof name === 'function' ? name : acts[name])(this, opts);
    this.actTime = 0;
    this.setContext(null);
    return new Promise((r) => (this.actDone = r));
  }
  stopAct(all) {
    if (this.act) {
      this.act = null;
      this.her.stop(); this.him.stop();
      this.him.carry = null; this.merge = false;
      for (const p of this.fx.list) if (p.prop) p.t = p.life; // a flying kiss cut short should not hang in the air
      if (this.sitting) { this.sitting = false; const y = Math.max(this.her.y, this.him.y) + 19; const a = this.nav.nearest(this.her.x, y), b = this.nav.nearest(this.him.x - 8, y); this.her.place(a.x, a.y); this.him.place(b.x, b.y); }
      const p = this.nav.nearest(this.her.x, this.her.y); this.her.place(p.x, p.y);
      this.trail = [{ x: this.him.x, y: this.him.y }, { x: this.her.x, y: this.her.y }];
      if (!this.keepCine) this.cine(1);
      this.ui.subtitle('');
      this.actDone?.(this.actName); this.actDone = null;
    }
    if (all) this.holding = false;
    if (this.holding) { this.her.play('hold', this.holdSide); this.him.play('hold', -this.holdSide); }
  }
  cine(zoom, bars) { this.cineZoom = Math.max(zoom, this.cineMin || 1); this.ui.root.classList.toggle('cinema', zoom > 1 || bars === true); }

  /* ---------- touching things ---------- */
  toWorld(x, y) { return { x: (x - this.ox) / this.cam.z, y: (y - this.oy) / this.cam.z }; }
  tap(sx, sy) {
    if (this.sitting) return this.stopAct();
    if (this.act && this.actTime < 1) return;
    const p = this.toWorld(sx, sy);
    if (Math.abs(p.x - this.him.x) < 34 && p.y < this.him.y + 6 && p.y > this.him.y - 108 && !this.act) {
      this.pokes = this.t - (this.lastPoke || -9) < 5 ? this.pokes + 1 : 1; this.lastPoke = this.t;
      if (this.pokes >= 3) this.surprise('blush');
      return void this.perform('poked', { times: this.pokes });
    }
    this.stopAct();
    let hit = null;
    for (const s of this.spots) if (p.x > s.box[0] && p.x < s.box[2] && p.y > s.box[1] && p.y < s.box[3] && (!hit || (s.box[3] >= hit.box[3] && s.kind !== 'door'))) hit = s;
    if (hit) {
      if (['cat', 'balloon', 'flowers'].includes(hit.kind) || this.near(hit)) return void this.use(hit, p);
      this.goal = hit; this.route = this.nav.path(this.her.x, this.her.y, hit.at[0], hit.at[1], hit.exact);
    } else {
      this.goal = null; this.route = this.nav.path(this.her.x, this.her.y, p.x, p.y);
      const end = this.route[this.route.length - 1];
      this.fx.add('hearts', end.x, end.y - 4, { size: 20, life: 0.7, fade: 0.7 });
    }
  }
  near(s) { return s.kind !== 'door' && dist(this.her.x, this.her.y, s.at[0], s.at[1]) < s.r; }
  useContext() { if (this.context) this.context.run ? this.context.run() : this.use(this.context); }
  setContext(s) {
    if (s === this.context) return;
    this.context = s;
    this.ui.setContext(s && s.label);
  }
  use(s, at) {
    this.route = this.goal = null;
    const face = (x) => { this.her.wish = clamp((x - this.her.x) / 40, -1, 1); };
    if (s.cat) face(s.cat.x); else if (s.prop) face(s.prop.x);
    if (s.kind === 'cat') {
      const c = s.cat;
      this.sound.sfx('meow');
      if (c.baseMood === 'sleep') {
        this.surprise('cat');
        if (c.mood === 'sleep') { c.mood = 'shy'; c.until = this.t + 7; this.say(c, pick(['Mrrp? Is it cuddle time?', 'Five more minutes... oh, hi Nilu!', 'I was dreaming about you two!']), 3); }
        else { c.until = this.t + 5; this.say(c, 'Purrrrr...', 1.8); }
      } else { c.mood = 'blush'; c.until = this.t + 3.5; this.say(c, c.say || pick(['Purrrr...', 'Meow means I love you.', 'More pets, please!']), 3); }
      this.fx.burst('hearts', c.x, c.y - (c.z || 0) - 60, 7, { up: true, speed: 90 });
    } else if (s.kind === 'flowers') {
      const x = at ? at.x : s.prop.x;
      this.surprise('flower'); this.sound.sfx('sparkle');
      this.fx.burst('flower', x, s.prop.y - 34, 8, { up: true, speed: 110, g: 60, size: 18 }); this.fx.burst('petals', x, s.prop.y - 34, 6, { up: true, speed: 90, g: 50 });
      this.say({ x: s.prop.x, y: s.prop.y + 36, pose: { lift: 0 } }, this.compliments(), 3.6);
    } else if (s.kind === 'balloon') {
      const p = s.prop; if (p.popped > this.t) return;
      p.popped = this.t + 4; this.surprise('balloon'); this.sound.sfx('pop');
      this.fx.burst('hearts', p.x, p.y - 140, 22, { speed: 150, g: 16, life: 2.2 });
    } else if (s.kind === 'seat') this.perform('sit', { seat: s.prop });
    else this.onUse?.(s);
    if (s.kind === 'letter') { this.letter.found = true; this.surprise('letter'); this.spots = this.listSpots(this.room); this.setContext(null); }
  }

  /* ---------- every frame ---------- */
  update(dt) {
    this.t += dt;
    const { her, him, room, nav } = this;
    if (this.wiping) {
      const w = this.wiping; w.t += dt;
      const k = Math.min(1, w.t / w.sec);
      this.iris = w.from + (w.to - w.from) * easeInOut(k);
      if (k === 1) { this.wiping = null; w.done(); }
    }
    her.moved = him.moved = 0;
    const want = this.busy ? null : this.input.read();
    if (this.act) {
      this.actTime += dt;
      if (want && (this.sitting || this.actTime > 0.9) && !this.keepCine) this.stopAct();
      else if (this.act.next(this.actTime === dt ? undefined : dt).done) { const again = this.actName; this.stopAct(); this.offerAgain(again); }
    }
    if (!this.act && !this.travelling && this.iris > 0.2) this.walk(dt, want);
    her.update(dt, her.moved); him.update(dt, him.moved);
    this.lookAround(dt);
    for (const c of room.cats) if (c.until && c.until < this.t) { c.mood = c.baseMood; c.until = 0; }
    this.ambience(dt);
    this.fx.update(dt);
    this.moveCamera(dt);
    this.ui.bubbles.update(dt, (x, y) => [this.ox + x * this.cam.z, this.oy + y * this.cam.z], this.W, this.H);
  }
  walk(dt, want) {
    const { her, him, nav } = this;
    let dx = 0, dy = 0, speed = 0;
    if (want) {
      this.route = this.goal = null;
      const m = Math.hypot(want.x, want.y);
      this.push = want.run ? (this.push || 0) + dt : 0;
      speed = m * (this.push > 0.45 ? 275 : 195); dx = want.x / m; dy = want.y / m;
    } else if (this.route?.length) {
      const p = this.route[0], d = dist(her.x, her.y, p.x, p.y);
      if (d < 5) { this.route.shift(); if (!this.route.length) { const g = this.goal; this.route = this.goal = null; if (g && g.kind !== 'door') this.use(g); } }
      else { const far = d + (this.route.length > 1 ? 200 : 0); speed = Math.min(far > 260 ? 275 : 200, d / dt); dx = (p.x - her.x) / d; dy = (p.y - her.y) / d; }
    }
    if (speed) {
      her.moved = nav.step(her, dx * speed * dt, dy * speed * dt);
      her.heading(dx, dy);
      if (this.route && her.moved < speed * dt * 0.15) { this.stuck = (this.stuck || 0) + dt; if (this.stuck > 0.35) { this.route = null; const g = this.goal; this.goal = null; if (g && this.near(g)) this.use(g); } } else this.stuck = 0;
      this.stillFor = 0; this.ui.moved();
      const last = this.trail[this.trail.length - 1];
      if (dist(last.x, last.y, her.x, her.y) > 9) this.trail.push({ x: her.x, y: her.y });
      this.checkDoors();
    } else { this.stillFor = (this.stillFor || 0) + dt; if (her.wish && this.stillFor > 0.8) her.wish = damp(her.wish, him.x > her.x ? 0.6 : -0.6, 3, dt); }

    // Nanu
    const gap = dist(him.x, him.y, her.x, her.y);
    if (this.holding) {
      const free = (s) => nav.free(her.x + s * 45, her.y + 1);
      if (!free(this.holdSide) && free(-this.holdSide)) { this.holdSide *= -1; her.actDir = this.holdSide; him.actDir = -this.holdSide; }
      const tx = her.x + this.holdSide * 45, ty = her.y + 1, x0 = him.x, y0 = him.y;
      him.x = damp(him.x, tx, 16, dt); him.y = damp(him.y, ty, 16, dt);
      him.moved = Math.hypot(him.x - x0, him.y - y0);
      if (speed) him.heading(dx, dy);
      return;
    }
    let tx, ty, sp;
    if (this.stillFor > 1.1 && gap < 260) { // drifts to her side
      const s = him.x < her.x ? -1 : 1;
      const side = nav.free(her.x + s * 58, her.y + 2) ? s : nav.free(her.x - s * 58, her.y + 2) ? -s : 0;
      if (side) { tx = her.x + side * 58; ty = her.y + 2; sp = 120; }
    }
    if (tx === undefined) {
      while (this.trail.length > 1) { let len = 0; for (let i = 1; i < this.trail.length && len <= 62; i++) len += dist(this.trail[i].x, this.trail[i].y, this.trail[i - 1].x, this.trail[i - 1].y); if (len + 2 > 62 && dist(him.x, him.y, this.trail[0].x, this.trail[0].y) < 14) this.trail.shift(); else break; }
      if (gap > 60) { tx = this.trail[0].x; ty = this.trail[0].y; sp = clamp(gap * 2.6, 90, 330); }
    }
    if (tx !== undefined) {
      const d = dist(him.x, him.y, tx, ty);
      if (d > 4) { const s = Math.min(d, sp * dt); him.heading(tx - him.x, ty - him.y); him.x += ((tx - him.x) / d) * s; him.y += ((ty - him.y) / d) * s; him.moved = s; }
      else if (this.stillFor > 0.5) him.wish = damp(him.wish || 0, her.x > him.x ? 0.7 : -0.7, 5, dt);
    } else if (!speed) him.wish = damp(him.wish || 0, her.x > him.x ? 0.7 : -0.7, 5, dt);
    if (gap > 128 && speed > 230 && this.t > (this.nextWait || 0)) { this.nextWait = this.t + 24; this.nextBanter = this.t + 12; this.say('him', nanuBubbles[0], 2.4); }
  }
  checkDoors() {
    const { x, y } = this.her, { w, h } = this.room;
    for (const d of this.room.doors) {
      const inside = (d.side === 'n' && y < 0 && Math.abs(x - d.at) < 48) || (d.side === 's' && y > h - 12 && Math.abs(x - d.at) < 60) || (d.side === 'w' && x < 18 && Math.abs(y - d.at) < 56) || (d.side === 'e' && x > w - 18 && Math.abs(y - d.at) < 56);
      if (inside) { this.route = this.goal = null; if (this.onDoor?.(d) === false) { const p = { n: [d.at, 40], s: [d.at, h - 50], w: [64, d.at], e: [w - 64, d.at] }[d.side]; this.her.place(...p); this.trail.push({ x: p[0], y: p[1] }); this.input.reset(); } else this.go(d.to); return; }
    }
  }
  lookAround(dt) {
    if (this.act || this.travelling || this.busy) { if (this.sitting) this.setContext((this.upSpot ||= { label: 'Stand up', run: () => this.stopAct() })); return; }
    if (this.again && this.again.until < this.t) this.again = null;
    let best = null, bd = 1e9;
    if (!this.route) for (const s of this.spots) if (this.near(s)) { const d = dist(this.her.x, this.her.y, s.at[0], s.at[1]) - (s.kind === 'letter' ? 60 : 0); if (d < bd) { bd = d; best = s; } }
    this.setContext(this.again || best);
    if (this.t > this.nextBanter && this.iris === 1) {
      this.nextBanter = this.t + rand(15, 24);
      const idle = this.stillFor > 12;
      const words = idle ? nanuBubbles[5] : this.banter();
      if (!idle && Math.random() < 0.34) { this.ui.toast(this.notes()); this.sound.sfx('chime'); return; }
      this.say('him', words, 3.2);
      if (words === nanuBubbles[2] || idle) this.offer('Give Nanu a hug 🫂', () => this.perform('hug'), 7);
    }
  }
  offer(label, run, sec) { this.again = { label, run: () => { this.again = null; run(); }, until: this.t + sec }; }
  offerAgain(name) {
    if (this.busy || this.keepCine) return;
    const label = { hug: 'One more hug 🫂', kiss: 'One more kiss 😽', dance: 'Dance again 💕', smile: 'Again, again! 🥰', fly: 'Another flying kiss 💋' }[name];
    if (label) this.offer(label, () => this.perform(name), 6);
  }
  ambience(dt) {
    if (this.calm) return;
    this.airT = (this.airT || 0) - dt;
    if (this.airT > 0) return;
    const { cam, W, H, room, fx } = this;
    const x = cam.x + (Math.random() - 0.5) * (W / cam.z), top = cam.y - (H * cam.ay) / cam.z;
    if (room.ambient === 'garden') { this.airT = 0.5; fx.add('petals', x, top - 10, { vy: rand(26, 44), vx: rand(-14, 6), sway: 26, vr: rand(-1.4, 1.4), size: rand(9, 15), life: rand(7, 11), alpha: 0.95 }); if (Math.random() < 0.4) fx.add('firefly', x, rand(30, room.h), { sway: 20, vy: -8, size: rand(14, 22), life: 4 }); }
    else if (room.ambient === 'petals') { this.airT = 0.24; fx.add('petals', x, top - 10, { vy: rand(26, 46), sway: 30, vr: rand(-1.3, 1.3), size: rand(9, 17), life: rand(8, 12) }); if (Math.random() < 0.35) fx.add('heart2', x, rand(60, room.h), { vy: -22, sway: 18, size: rand(8, 15), life: 4, alpha: 0.75 }); }
    else { this.airT = 1.1; fx.add(Math.random() < 0.55 ? 'spark' : 'heart2', x, rand(-80, room.h * 0.8), { vy: -9, sway: 12, size: rand(7, 13), life: rand(3, 5), alpha: 0.6 }); }
  }
  moveCamera(dt, snap) {
    const { cam, W, H, room, her, him } = this;
    const two = this.act || this.keepCine;
    const portrait = H > W;
    const z = this.zoom * (1 + (this.cineZoom - 1) * (portrait ? 1 : 0.8));
    const ay = this.anchorY ?? (H - this.inset) * (this.inset ? 0.66 : 0.56) / H, ax = this.anchorX ?? 0.5;
    const r = snap ? 1e4 : this.keepCine ? 1.1 : this.act ? 3.4 : 6.5;
    cam.z = damp(cam.z, z, snap ? 1e4 : this.keepCine ? 0.9 : 3.2, dt); cam.ax = damp(cam.ax, ax, r, dt); cam.ay = damp(cam.ay, ay, snap ? 1e4 : 4, dt);
    let x = two ? (her.x + him.x) / 2 : her.x + her.face * 18, y = (two ? Math.max(her.y, him.y) : her.y) - 44;
    const L = (W * cam.ax) / cam.z, R = (W * (1 - cam.ax)) / cam.z, T = (H * cam.ay) / cam.z, B = (H * (1 - cam.ay) - this.inset) / cam.z;
    x = L + R > room.w ? (room.w + L - R) / 2 : clamp(x, L, room.w - R);
    y = clamp(y, T - room.wall, Math.max(T - room.wall, room.h + FOOT - B));
    cam.x = damp(cam.x, x, r, dt); cam.y = damp(cam.y, y, r, dt);
    // stay inside the painting even while easing
    if (L + R <= room.w) cam.x = clamp(cam.x, L, room.w - R);
    cam.y = Math.max(cam.y, T - room.wall);
    this.ox = W * cam.ax - cam.x * cam.z; this.oy = H * cam.ay - cam.y * cam.z;
  }

  draw() {
    const { ctx, cam, room, her, him, dpr, t, W, H } = this;
    const set = this.baked.get(room.id);
    if (!set) return;
    const k = cam.z * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (this.iris <= 0) { ctx.fillStyle = '#f8d5da'; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height); return; }
    ctx.fillStyle = room.night ? '#2d1d3d' : '#e9c4c6'; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(k, 0, 0, k, this.ox * dpr, this.oy * dpr);
    ctx.lineCap = ctx.lineJoin = 'round';
    // only the visible slice of the painted room
    const x0 = Math.max(0, -this.ox / cam.z), y0 = Math.max(-room.wall, -this.oy / cam.z);
    const x1 = Math.min(room.w, (W - this.ox) / cam.z), y1 = Math.min(room.h + FOOT, (H - this.oy) / cam.z);
    const s = set.scale;
    ctx.drawImage(set.bg, x0 * s, (y0 + room.wall) * s, (x1 - x0) * s, (y1 - y0) * s, x0, y0, x1 - x0, y1 - y0);
    const seen = (x, y, w, h) => x + w > x0 && x - w < x1 && y > y0 - 10 && y - h < y1;
    const stamp = (q, x, y) => ctx.drawImage(q.c, x - q.ox, y - q.oy, q.w, q.h);

    room.live.forEach((n) => live[n](ctx, t));
    const items = [];
    room.frames.forEach((f, i) => { if (seen(f.x, f.y, f.w, f.h + 40)) f.base ? items.push([f.base + 0.1, () => stamp(set.frames[i], f.x, f.y + 6)]) : stamp(set.frames[i], f.x, f.y + 6); });
    room.props.forEach((p, i) => { if (seen(p.x, p.y + 20, p.w, p.h + 60)) items.push([p.y, () => { stamp(set.props[i], p.x, p.y); if (p.balloons) this.drawBalloons(p, t); if (p.lamp && !(p.lamp[1] === -36)) lampGlow(ctx, p.x + p.lamp[0], p.y + p.lamp[1], t); else if (p.lamp) { flames(ctx, p, t); lampGlow(ctx, p.x, p.y - 40, t, 86); } }]); });
    room.cats.forEach((c) => { const y = c.y - (c.z || 0); if (seen(c.x, y + 20, 60, 100)) items.push([c.perch ? c.y + 170 : c.y, () => this.drawCat(c, y, t, set)]); });
    const L = this.letter;
    if (L.room === room.id && !L.found) items.push([L.y, () => { ctx.save(); ctx.translate(L.x, L.y - 9); ctx.rotate(-0.25 + Math.sin(t * 2) * (Math.sin(t * 0.8) > 0.7 ? 0.14 : 0)); envelope(ctx, 0, 0, 27); ctx.restore(); if (Math.random() < 0.012) this.fx.add('spark', L.x + rand(-10, 10), L.y - 20, { size: 18, life: 0.9, vy: -12 }); }]);
    if (this.merge) items.push([Math.max(her.y, him.y), () => { him.drawShadow(ctx); her.drawShadow(ctx); him.draw(ctx, 'body'); her.draw(ctx, 'body'); him.draw(ctx, 'arms'); her.draw(ctx, 'arms'); }]);
    else for (const a of [him, her]) items.push([a.y + (a === her ? 0.2 : 0), () => { a.drawShadow(ctx); a.draw(ctx); }]);
    items.sort((a, b) => a[0] - b[0]);
    for (const i of items) i[1]();

    room.doors.forEach((d, i) => { const b = Math.sin(t * 2 + i) * 2.5; const [x, y] = { n: [d.at, -62], s: [d.at, room.h - 58], w: [104, d.at - 72], e: [room.w - 104, d.at - 72] }[d.side]; stamp(set.doors[i], x, y + b); });
    this.fx.draw(ctx);
    if (this.iris < 1) this.drawIris();
  }
  drawBalloons(p, t) {
    const { ctx } = this, up = p.popped > this.t ? clamp(1 - (p.popped - this.t) / 4, 0, 1) : 1;
    [[-20, -130, 38, P.pink], [19, -140, 38, P.lavender], [0, -166, 44, P.rose]].forEach(([x, y, s, c], i) => { const k = i === 2 ? clamp(up * 1.6 - 0.6) : 1; if (k > 0.02) balloon(ctx, p.x + x + Math.sin(t * 1.3 + i) * 2.5, p.y + y + Math.cos(t * 1.1 + i) * 2, s * k, c); });
  }
  drawCat(c, y, t, set) {
    const { ctx } = this;
    ctx.save(); ctx.translate(c.x, y);
    if (!c.perch) oval(ctx, 0, -1, c.pair ? 40 : 22, 7, 'rgba(92,42,72,.16)');
    if (c.pair) drawCatPair(ctx, c.pair[0], c.pair[1], c.mood === 'blush' ? 'hug' : c.mood, t + c.x);
    else drawCat(ctx, c.coat, c.mood, t + c.x, { wave: c.wave, seed: c.x % 4 });
    ctx.restore();
    if (c.mood === 'sleep' && Math.random() < 0.009) this.fx.add('zzz', c.x - 4, y - 50, { size: 17, vy: -16, vx: 9, sway: 8, life: 2.4 });
    if (c.mood === 'kiss' && Math.random() < 0.018) this.fx.rise('hearts', c.x, y - 62, 8, 12);
    const q = c.q ? (this.answered.has(c.q) ? set.done : set.ask) : c.game ? set.play : null;
    if (q && !this.room.finale) { const b = Math.abs(Math.sin(t * 2.4 + c.x)) * 5; ctx.drawImage(q.c, c.x - q.ox + 2, y - 76 - b - q.oy + 8, q.w, q.h); }
  }
  drawIris() {
    const { ctx, dpr, W, H } = this;
    const cx = this.ox + this.her.x * this.cam.z, cy = this.oy + (this.her.y - 50) * this.cam.z;
    const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.beginPath(); ctx.rect(0, 0, W, H); heart(ctx, cx, cy, this.iris * far * 4.6);
    ctx.fillStyle = '#f8d5da'; ctx.fill('evenodd');
    ctx.beginPath(); heart(ctx, cx, cy, this.iris * far * 4.6); ctx.strokeStyle = '#fff6f1'; ctx.lineWidth = 10; ctx.stroke();
  }
}

function bubbleMark(k, what) {
  k.beginPath(); k.ellipse(0, 0, 19, 16.5, 0, 0.72 * Math.PI, 2.6 * Math.PI); k.lineTo(-2, 23); k.closePath();
  k.fillStyle = what ? '#fffaf3' : '#fbd9db'; k.fill(); k.strokeStyle = INK; k.lineWidth = 2.2; k.stroke();
  if (what === '?') { k.font = `600 23px ${HAND}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = P.deep; k.fillText('?', 0, 1.5); }
  else if (what === 'play') { fillHeart(k, -5, 0, 14, P.rose); fillHeart(k, 7, -1, 10, P.pink); } else fillHeart(k, 0, 0.5, 19, P.rose);
}
export { photos, text };
