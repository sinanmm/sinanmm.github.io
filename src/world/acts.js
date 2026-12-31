// The romantic scenes. Each is a generator that advances one frame per `yield` and receives dt back,
// so scenes pause with the game, never leave stray timers, and can be cut short at any point.
import { actions, sweetNotes } from '../config.js';
import { dist, pick, smooth } from '../core/util.js';

export function* hold(sec, each) {
  let t = 0;
  while (t < sec) { const dt = yield; t += dt; each?.(dt, t); }
}
function every(gap, fn) { let t = gap; return (dt) => { t += dt; if (t >= gap) { t = 0; fn(); } }; }

function* walkTo(m, a, x, y, speed = 260, limit = 2.6) {
  let t = 0;
  while (t < limit) {
    const dt = yield; t += dt;
    const d = dist(a.x, a.y, x, y);
    if (d < 3) break;
    const s = Math.min(d, speed * dt);
    a.heading(x - a.x, y - a.y);
    a.x += ((x - a.x) / d) * s; a.y += ((y - a.y) / d) * s;
    a.moved = s;
  }
  a.x = x; a.y = y; a.moved = 0;
}
function* slide(a, x, y, sec) {
  const x0 = a.x, y0 = a.y;
  let t = 0;
  while (t < sec) { t += yield; const k = smooth(Math.min(1, t / sec)); a.x = x0 + (x - x0) * k; a.y = y0 + (y - y0) * k; }
}
// Nanu comes to stand beside Nilu. Returns which side he is on: -1 left, 1 right.
function* approach(m, gap) {
  const { her, him, nav } = m;
  let s = him.x < her.x ? -1 : 1;
  const ok = (k) => nav.free(her.x + k * gap, her.y + 1);
  if (!ok(s) && ok(-s)) s = -s;
  if (!ok(s)) { // tight corner: find somewhere with room for two
    const spot = nav.nearest(m.room.w / 2 + (her.x - m.room.w / 2) * 0.6, her.y);
    yield* walkTo(m, her, spot.x, spot.y);
    if (!ok(s) && ok(-s)) s = -s;
  }
  her.play('lookAt', s);
  him.stop();
  yield* walkTo(m, him, her.x + s * gap, her.y + 1, 300);
  return s;
}
const midX = (m) => (m.her.x + m.him.x) / 2;
const love = (m, spread = 34, size = 15) => m.fx.rise('hearts', midX(m), m.her.y - 88, spread, size);

export const acts = {
  *hug(m, { line = actions.hug.line, sec = 3.8 } = {}) {
    const s = yield* approach(m, 86);
    m.cine(1.5);
    m.him.play('openArms', -s); m.sound.sfx('pop');
    yield* hold(0.6);
    m.her.play('openArms', s);
    yield* slide(m.him, m.her.x + s * 33, m.her.y, 0.32);
    m.him.play('hugHim', -s); m.her.play('hugHer', s); m.merge = true;
    m.sound.sfx('hug');
    m.line(line);
    m.fx.burst('hearts', midX(m), m.her.y - 70, 8, { up: true, speed: 110 });
    yield* hold(sec, every(0.19, () => love(m)));
    m.merge = false;
    m.her.play('melt', s); m.him.play('heartEyes', -s);
    yield* slide(m.him, m.her.x + s * 58, m.her.y, 0.4);
    yield* hold(0.7);
  },

  *kiss(m, { line = actions.kiss.line, turn = m.kisses++ % 3 } = {}) {
    const s = yield* approach(m, 72);
    m.cine(1.62);
    const [giver, taker, dir] = turn === 2 ? [m.her, m.him, s] : [m.him, m.her, -s];
    giver.play('kissReady', dir); taker.play('lookAt', -dir);
    m.sound.sfx('heartbeat');
    yield* hold(0.75);
    taker.play('kissed', -dir);
    giver.play('leanKiss', dir);
    if (turn === 1) giver.act = 'leanKiss';
    yield* slide(m.him, m.her.x + s * (turn === 2 ? 53 : 56), m.her.y, 0.34);
    const cx = midX(m) - dir * -6, cy = m.her.y - 58;
    m.sound.sfx('kiss');
    m.fx.add('kiss', cx, cy - 30, { size: 34, vy: -26, life: 1.5, sway: 6 });
    m.fx.burst('hearts', cx, cy - 10, 12, { up: true, speed: 130 });
    m.line(line);
    yield* hold(1.5, every(0.16, () => love(m, 30)));
    giver.play('kissReady', dir); taker.play('melt', -dir);
    yield* slide(m.him, m.her.x + s * 64, m.her.y, 0.3);
    if (turn === 2) { m.him.play('heartEyes', -s); m.say('him', sweetNotes[1], 2.6); }
    yield* hold(1.6, every(0.24, () => love(m, 40, 13)));
  },

  *hold(m) {
    if (m.holding) { m.holding = false; m.him.stop(); m.her.stop(); return; }
    const s = yield* approach(m, 45);
    m.holding = true; m.holdSide = s;
    m.her.play('hold', s); m.him.play('hold', -s);
    m.sound.sfx('sparkle');
    m.fx.burst('hearts', midX(m), m.her.y - 26, 7, { up: true, speed: 80, size: 12 });
    m.line(actions.hold.line);
    yield* hold(0.5);
  },

  *dance(m) {
    const s = yield* approach(m, 52);
    m.cine(1.35);
    m.line(actions.dance.line);
    const y = m.her.y;
    const shine = every(0.13, () => { m.fx.rise(pick(['spark', 'hearts', 'note', 'hearts']), midX(m), y - 40, 90, 16); });
    const spots = every(0.55, () => m.fx.add(pick(['hearts', 'flower']), midX(m) + (Math.random() - 0.5) * 210, y + (Math.random() - 0.5) * 30, { size: 20, life: 1, alpha: 0.6 }));
    const party = (dt) => { shine(dt); spots(dt); };
    m.sound.sfx('sparkle');
    m.her.play('sway', s); m.him.play('sway', -s);
    yield* hold(3.5, party);
    m.her.play('spin', s); m.him.play('clap', -s); m.sound.sfx('sparkle');
    yield* hold(1.9, party);
    yield* slide(m.him, m.her.x + s * 74, y, 0.3);
    m.her.play('groove', s); m.him.play('groove', -s);
    yield* hold(3.5, party);
    m.her.play('clap', s); m.him.play('spin', -s); m.sound.sfx('sparkle');
    yield* hold(1.9, party);
    m.her.play('celebrate', s); m.him.play('celebrate', -s); m.sound.sfx('celebrate');
    m.fx.burst('confetti', midX(m), y - 100, 26, { speed: 190, g: 130, size: 13 });
    yield* hold(1.7, party);
  },

  *smile(m) {
    const s = yield* approach(m, 96);
    m.cine(1.4);
    m.line(actions.smile.line);
    m.her.play('lookAt', s);
    m.him.play('chicken', -s); m.sound.sfx('boing');
    yield* hold(1.5); m.her.play('laugh', s);
    yield* hold(0.9);
    m.him.play('noodle', -s); m.sound.sfx('boing');
    yield* hold(2.1, every(0.4, () => m.fx.rise('note', m.him.x, m.him.y - 90, 30, 18)));
    m.him.play('crash', -s); m.sound.sfx('bonk');
    for (let i = 0; i < 5; i++) m.fx.add('spark', m.him.x + Math.cos(i * 1.26) * 26, m.him.y - 112 + Math.sin(i * 1.26) * 8, { size: 20, life: 1.1, sway: 30 });
    yield* hold(1.1);
    m.him.play('tada', -s); m.sound.sfx('celebrate');
    m.fx.burst('confetti', m.him.x, m.him.y - 90, 18, { speed: 160, g: 130, size: 12 });
    yield* hold(1.1);
    m.him.play('give', -s); m.him.carry = 'flowers';
    m.her.play('heartEyes', s);
    m.say('him', 'For the best smile in the world!', 2.6);
    yield* hold(2.2, every(0.2, () => m.fx.rise('hearts', m.her.x, m.her.y - 90, 26, 14)));
    m.him.carry = null;
  },

  *sit(m, { seat } = {}) {
    const seats = m.room.props.filter((p) => p.seat);
    seat ||= seats.sort((a, b) => dist(a.x, a.y, m.her.x, m.her.y) - dist(b.x, b.y, m.her.x, m.her.y))[0];
    if (!seat) return;
    m.her.stop(); m.him.stop();
    for (const p of m.nav.path(m.her.x, m.her.y, seat.x + 28, seat.y + 18)) yield* walkTo(m, m.her, p.x, p.y, 240, 6);
    yield* walkTo(m, m.him, seat.x - 28, seat.y + 18, 420, 1.6);
    m.her.play('sitHer', -1); m.him.play('sitHim', 1); m.sound.sfx('hug');
    yield* hold(0.01);
    m.her.place(seat.x + 25, seat.y + 3); m.him.place(seat.x - 25, seat.y + 2);
    m.cine(1.5, 'long');
    m.line(actions.sit.line);
    m.sitting = true;
    const calm = every(0.42, () => { m.fx.rise('hearts', seat.x, seat.y - 96, 46, 14); if (Math.random() < 0.4) m.fx.add('petals', seat.x + (Math.random() - 0.5) * 260, seat.y - 190, { vy: 28, sway: 24, vr: 1, size: 14, life: 4 }); });
    let t = 0;
    while (m.sitting) { const dt = yield; t += dt; calm(dt); }
  },

  *fly(m) {
    const { her, him, nav } = m;
    let s = him.x < her.x ? -1 : 1;
    if (!nav.free(her.x + s * 160, her.y + 1) && nav.free(her.x - s * 160, her.y + 1)) s = -s;
    const gap = [170, 140, 110].find((g) => nav.free(her.x + s * g, her.y + 1)) || 96;
    her.play('lookAt', s); him.stop();
    yield* walkTo(m, him, her.x + s * gap, her.y + 1, 300);
    m.cine(1.35);
    him.play('blowIn', -s); m.line(actions.fly.line);
    yield* hold(0.75);
    him.play('blowOut', -s); m.sound.sfx('kiss');
    const x0 = him.x - s * 34, y0 = him.y - 52, x1 = her.x + s * 20, y1 = her.y - 56;
    const big = m.fx.add('kiss', x0, y0, { size: 36, life: 9, fade: 0.01, prop: true });
    let t = 0;
    const trail = every(0.05, () => m.fx.add('hearts', big.x + (Math.random() - 0.5) * 8, big.y + (Math.random() - 0.5) * 8, { size: 9 + Math.random() * 7, life: 0.9, vy: 10, sway: 14 }));
    while (t < 1.5) { const dt = yield; t += dt; const k = Math.min(1, t / 1.5); big.x = x0 + (x1 - x0) * smooth(k); big.y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 58 + Math.sin(k * 14) * 5; big.rot = Math.sin(t * 8) * 0.2; trail(dt); }
    big.t = big.life;
    her.play('kissed', s); him.play('celebrate', -s); m.sound.sfx('sparkle');
    m.fx.burst('hearts', x1, y1, 14, { up: true, speed: 130 });
    yield* hold(1.3, every(0.2, () => m.fx.rise('hearts', her.x, her.y - 90, 24, 14)));
    her.play('melt', s);
    yield* hold(1.1);
  },

  // Short reactions after a question.
  *celebrate(m) {
    const s = yield* approach(m, 78);
    m.him.play('celebrate', -s); m.her.play('laugh', s); m.sound.sfx('celebrate');
    m.fx.burst('confetti', m.him.x, m.him.y - 90, 20, { speed: 170, g: 130, size: 12 });
    yield* hold(3, every(0.25, () => m.fx.rise('hearts', m.him.x, m.him.y - 95, 30, 14)));
  },
  *love(m) {
    const s = yield* approach(m, 62);
    m.him.play('heartEyes', -s); m.her.play('melt', s); m.sound.sfx('heartbeat');
    yield* hold(3.4, every(0.14, () => love(m, 60, 15)));
  },
  *laugh(m) {
    const s = yield* approach(m, 78);
    m.him.play('laugh', -s); m.her.play('laugh', s); m.sound.sfx('boing');
    yield* hold(3);
    m.him.play('tada', -s); m.her.play('tada', s); m.sound.sfx('celebrate');
    m.fx.burst('confetti', midX(m), m.her.y - 100, 22, { speed: 180, g: 130, size: 12 });
    yield* hold(1.4);
  },
  *silly(m) {
    const s = yield* approach(m, 88);
    m.him.play('chicken', -s); m.her.play('laugh', s); m.sound.sfx('boing');
    yield* hold(2.2);
    m.him.play('noodle', -s); yield* hold(1.8);
    m.him.play('tada', -s); m.sound.sfx('celebrate'); yield* hold(1);
  },
  *worried(m) {
    const s = yield* approach(m, 90);
    m.her.play('angry', s); m.him.play('worried', -s); m.sound.sfx('bonk');
    const sweat = every(0.3, () => m.fx.add('drop', m.him.x + (Math.random() - 0.5) * 50, m.him.y - 108, { size: 13, vy: -34, g: 130, life: 0.8 }));
    yield* hold(1.1, sweat);
    yield* walkTo(m, m.him, m.her.x + s * 120, m.her.y + 1, 330);
    yield* walkTo(m, m.him, m.her.x + s * 72, m.her.y + 1, 330);
    m.him.play('plead', -s); m.him.carry = null;
    yield* hold(1.3, sweat);
    m.him.play('give', -s); m.him.carry = 'flowers'; m.sound.sfx('sparkle');
    yield* hold(0.7);
    m.her.play('melt', s);
    yield* hold(1.6, every(0.2, () => m.fx.rise('hearts', m.her.x, m.her.y - 92, 26, 14)));
    m.him.carry = null;
  },
  *shy(m) {
    const s = yield* approach(m, 72);
    m.her.play('shy', s); m.him.play('heartEyes', -s); m.sound.sfx('sparkle');
    yield* hold(3, every(0.18, () => m.fx.rise(pick(['spark', 'hearts']), m.her.x, m.her.y - 90, 36, 16)));
  },

  *poked(m, { times }) {
    const { him } = m;
    if (times < 3) { him.play('laugh'); m.sound.sfx('boing'); m.say('him', times === 1 ? 'Hehe! That tickles!' : 'Again? Okay, again.', 1.6); yield* hold(1.1); }
    else if (times < 5) { him.play('hideFace'); m.sound.sfx('heartbeat'); m.fx.burst('hearts', him.x, him.y - 80, 5, { up: true }); m.say('him', "Nilu, stop! I'm blushing!", 2.2); yield* hold(2); }
    else { him.play('crash'); m.sound.sfx('bonk'); m.say('him', sweetNotes[1], 3.4); m.fx.burst('hearts', him.x, him.y - 90, 12, { up: true, speed: 130 }); yield* hold(2.6); him.play('tada'); m.sound.sfx('sparkle'); yield* hold(1); }
  },
};
