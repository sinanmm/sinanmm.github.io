// Pose recipes. Each returns targets that the characters ease toward.
// d is the direction of the partner: 1 = to the right, -1 = to the left.
const { sin, cos, abs, max } = Math;
const side = (d, near, far) => (d > 0 ? { rx: near[0], ry: near[1], lx: -far[0], ly: far[1] } : { lx: -near[0], ly: near[1], rx: far[0], ry: far[1] });

export const poses = {
  idle: (t, a) => ({ bob: sin(t * 2.2) * 0.5, turn: a.face * 0.42, squash: sin(t * 2.2) * 0.008, ly: -20 + sin(t * 2.2) * 0.6, ry: -20 + sin(t * 2.2) * 0.6 }),
  walk: (t, a) => {
    const s = sin(a.pose.phase), m = a.gait, run = a.running ? 1 : 0;
    const across = abs(a.face), swing = 7 * m * (1 + run * 0.6);
    return {
      turn: a.face * 0.85, step: m, lean: a.face * (0.03 + run * 0.07) * m, back: a.back, bob: 0,
      lx: -16 + s * swing * across, rx: 16 - s * swing * across,
      ly: -20 - max(0, a.back || !across ? s : 0) * 7 * m - run * 6, ry: -20 - max(0, a.back || !across ? -s : 0) * 7 * m - run * 6,
      eyes: run ? 'happy' : 'open', mouth: run ? 'open' : 'smile', blush: 0.35 + run * 0.2, tilt: sin(a.pose.phase * 0.5) * 0.02,
    };
  },
  lookAt: (t, a, d) => ({ turn: d * 0.6, bob: sin(t * 2.2) * 0.5, eyes: 'sparkle', blush: 0.6 }),
  hugHim: (t, a, d) => ({ turn: d * 0.6, tilt: d * 0.13, headX: d * 3, headY: -1, lean: d * 0.05 + sin(t * 1.7) * 0.02, eyes: 'closed', mouth: 'smile', blush: 0.85, ...side(d, [33, -30], [-12, -27]) }),
  hugHer: (t, a, d) => ({ turn: d * 0.5, tilt: d * 0.24, headX: d * 5, headY: 6, lean: d * 0.05 + sin(t * 1.7) * 0.02, eyes: 'happy', mouth: 'smile', blush: 1, ...side(d, [30, -27], [-10, -31]) }),
  openArms: (t, a, d) => ({ turn: d * 0.6, lx: -31, ly: -44, rx: 31, ry: -44, eyes: 'happy', mouth: 'open', blush: 0.6, bob: -abs(sin(t * 8)) * 2.5 }),
  leanKiss: (t, a, d) => ({ turn: d, lean: d * 0.16, headX: d * 5, tilt: d * 0.04, peck: d, eyes: 'closed', mouth: 'kiss', blush: 0.9, ...side(d, [16, -30], [15, -18]) }),
  kissReady: (t, a, d) => ({ turn: d * 0.9, lean: d * 0.05, eyes: 'happy', mouth: 'shy', blush: 0.8, bob: sin(t * 7) * 0.8, ...side(d, [12, -28], [12, -28]) }),
  kissed: (t, a, d) => ({ turn: -d * 0.25, tilt: d * 0.07, eyes: 'closed', mouth: 'shy', blush: 1, lx: -17, ly: -46, rx: 17, ry: -46, over: true, squash: sin(t * 5) * 0.012 }),
  melt: (t) => ({ eyes: 'happy', mouth: 'laugh', blush: 1, lx: -18, ly: -46, rx: 18, ry: -46, over: true, tilt: sin(t * 4) * 0.12, bob: -abs(sin(t * 6)) * 3 }),
  heartEyes: (t) => ({ eyes: 'heart', mouth: 'open', blush: 1, bob: -abs(sin(t * 6)) * 4, lx: -11, ly: -34, rx: 11, ry: -34, tilt: sin(t * 3) * 0.08 }),
  shy: (t, a, d) => ({ turn: -(d || 1) * 0.3, look: -(d || 1) * 1.5, eyes: 'open', mouth: 'shy', blush: 1, lx: -7, ly: -27, rx: 7, ry: -27, tilt: 0.09, lean: sin(t * 2.4) * 0.03 }),
  hideFace: (t) => ({ eyes: 'squeeze', mouth: 'wavy', blush: 1, lx: -15, ly: -52, rx: 15, ry: -52, over: true, bob: sin(t * 18) * 0.7 }),
  celebrate: (t, a) => { const j = abs(sin(t * 6 + (a.who === 'her' ? 0.7 : 0))); return { lift: j * 13, eyes: 'happy', mouth: 'laugh', blush: 0.7, lx: -31, ly: -62 - j * 5, rx: 31, ry: -62 - j * 5, squash: -j * 0.05 }; },
  laugh: (t) => ({ eyes: 'squeeze', mouth: 'laugh', blush: 0.8, bob: -abs(sin(t * 11)) * 2.4, tilt: sin(t * 5) * 0.08, lx: -8, ly: -24, rx: 9, ry: -25, lean: sin(t * 5) * 0.03 }),
  worried: (t) => ({ eyes: 'sad', mouth: 'wavy', brow: 1, blush: 0.4, turn: sin(t * 5) * 0.8, lx: -17, ly: -50 + sin(t * 16) * 2, rx: 17, ry: -50 - sin(t * 16) * 2, over: true, bob: sin(t * 16) * 0.8 }),
  plead: (t, a, d) => ({ turn: d * 0.5, eyes: 'sad', mouth: 'shy', brow: 1, blush: 0.9, lx: -4, ly: -33, rx: 4, ry: -33, tilt: 0.12, bob: sin(t * 3) }),
  angry: (t) => ({ eyes: 'open', mouth: 'pout', brow: -1, blush: 0.9, lx: -15, ly: -24, rx: 15, ry: -24, squash: sin(t * 14) * 0.012 }),
  hold: (t, a, d) => ({ turn: a.face * 0.5 + d * 0.15, bob: sin(t * 2.2) * 0.5, eyes: 'open', mouth: 'smile', blush: 0.75, ...side(d, [23, -23], [16, -20]) }),
  sitHim: (t, a, d) => ({ sit: 1, lift: 15, turn: d * 0.35, tilt: d * 0.1 + sin(t * 1.3) * 0.02, eyes: sin(t * 0.5) > 0.4 ? 'closed' : 'open', mouth: 'smile', blush: 0.75, ...side(d, [21, -22], [11, -20]) }),
  sitHer: (t, a, d) => ({ sit: 1, lift: 15, turn: d * 0.25, tilt: d * 0.27 + sin(t * 1.3) * 0.02, headX: d * 7, headY: 2, eyes: 'closed', mouth: 'smile', blush: 0.9, ...side(d, [19, -22], [10, -21]) }),
  blowIn: (t, a, d) => ({ turn: d * 0.8, eyes: 'closed', mouth: 'kiss', blush: 0.8, ...side(d, [11, -46], [15, -20]), over: true, tilt: d * -0.06 }),
  blowOut: (t, a, d) => ({ turn: d * 0.9, eyes: 'happy', mouth: 'open', blush: 0.9, ...side(d, [33, -47], [16, -20]), lean: d * 0.07 }),
  give: (t, a, d) => ({ turn: d * 0.8, eyes: 'happy', mouth: 'open', blush: 0.7, ...side(d, [27, -32], [13, -20]) }),
  // dancing
  sway: (t, a, d) => { const b = sin(t * 3.55); return { turn: d * 0.55, lean: b * 0.09, tilt: -b * 0.08, step: 0.35, eyes: 'happy', mouth: 'smile', blush: 0.8, bob: -abs(cos(t * 3.55)) * 3, ...side(d, [22, -32 + b * 5], [-6, -30 - b * 5]) }; },
  spin: (t, a, d) => { const r = t * 6.6; return { turn: sin(r) * d, back: cos(r) < -0.15, lx: -25, ly: -48, rx: 25, ry: -48, eyes: 'happy', mouth: 'laugh', blush: 0.9, lift: 3 + abs(sin(r * 0.5)) * 4 }; },
  clap: (t, a, d) => { const b = abs(sin(t * 7.1)); return { turn: d * 0.4, lx: -4 - b * 9, ly: -36, rx: 4 + b * 9, ry: -36, eyes: 'happy', mouth: 'open', blush: 0.7, bob: -b * 3, tilt: sin(t * 3.55) * 0.09 }; },
  groove: (t, a) => { const b = sin(t * 7.1 + (a.who === 'her' ? Math.PI : 0)); return { turn: b * 0.5, lx: -25, ly: b > 0 ? -58 : -24, rx: 25, ry: b > 0 ? -24 : -58, lean: b * 0.1, bob: -abs(b) * 4, eyes: 'happy', mouth: 'laugh', blush: 0.8, step: 0.5 }; },
  // silly
  chicken: (t) => { const b = sin(t * 13); return { lx: -26, ly: -34 + b * 9, rx: 26, ry: -34 + b * 9, headX: sin(t * 6.5) * 6, turn: sin(t * 6.5) * 0.7, eyes: 'squeeze', mouth: 'o', blush: 0.5, bob: b * 1.5, squash: b * 0.05, step: 0.6 }; },
  noodle: (t) => ({ lean: sin(t * 7) * 0.24, tilt: -sin(t * 7) * 0.32, lx: -24 + sin(t * 7) * 8, ly: -46 - sin(t * 7) * 16, rx: 24 + sin(t * 7) * 8, ry: -46 + sin(t * 7) * 16, eyes: 'dizzy', mouth: 'laugh', blush: 0.6, headX: sin(t * 7) * 6 }),
  tada: (t) => ({ lx: -32, ly: -58, rx: 32, ry: -58, eyes: 'sparkle', mouth: 'laugh', blush: 0.8, lean: 0.05, bob: sin(t * 4) }),
  crash: () => ({ eyes: 'dizzy', mouth: 'o', blush: 1, lean: 0.32, tilt: 0.25, lx: -24, ly: -34, rx: 24, ry: -34 }),
};
