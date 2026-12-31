// "Nilu's Theme": an original piece in D major, 32 bars, A A' B A''.
// Every bar: [bass, broken chord, held chord, optional second half].
const A = [
  [38, [50, 57, 64, 66], [57, 62, 66]],
  [37, [49, 57, 64, 69], [57, 61, 64]],
  [35, [47, 54, 62, 69], [54, 59, 62]],
  [43, [50, 55, 59, 66], [55, 59, 62]],
  [40, [52, 59, 66, 67], [55, 59, 64]],
  [42, [54, 61, 64, 69], [57, 61, 64]],
  [43, [55, 62, 66, 69], [55, 59, 62]],
  [45, [52, 57, 62, 64], [57, 62, 64], { arp: [52, 57, 61, 64], pad: [57, 61, 64] }],
];
const B = [
  [43, [50, 59, 62, 66], [55, 59, 62]],
  [45, [52, 57, 61, 64], [57, 61, 64]],
  [42, [49, 57, 61, 64], [54, 57, 61]],
  [35, [47, 54, 62, 66], [54, 59, 62]],
  [40, [52, 55, 59, 62], [55, 59, 64]],
  [43, [50, 58, 62, 64], [55, 58, 62]], // the borrowed minor chord: the little catch in the throat
  [42, [50, 57, 62, 66], [57, 62, 66]],
  [45, [52, 55, 62, 64], [55, 62, 64], { arp: [52, 55, 61, 64], pad: [55, 61, 64] }],
];
// [beat, length, pitch]
const tuneA = [
  [[0.5, 0.5, 69], [1, 0.5, 74], [1.5, 0.5, 76], [2, 2, 78]],
  [[0, 1.5, 76], [1.5, 0.5, 73], [2, 2, 69]],
  [[0.5, 0.5, 71], [1, 0.5, 74], [1.5, 0.5, 78], [2, 1.5, 81], [3.5, 0.5, 78]],
  [[0, 1, 78], [1, 0.5, 76], [1.5, 0.5, 74], [2, 2, 71]],
  [[0.5, 0.5, 71], [1, 0.5, 76], [1.5, 0.5, 78], [2, 1.5, 79], [3.5, 0.5, 78]],
  [[0, 1, 76], [1, 1, 73], [2, 2, 69]],
  [[0, 1, 71], [1, 1, 74], [2, 1.5, 78], [3.5, 0.5, 76]],
  [[0, 2, 76], [2, 1, 74], [3, 1, 73]],
];
const tuneA2 = [
  [[0, 1.5, 74], [1.5, 0.5, 76], [2, 1, 78], [3, 1, 81]],
  [[0, 1.5, 81], [1.5, 0.5, 78], [2, 2, 76]],
  [[0, 0.5, 74], [0.5, 0.5, 76], [1, 1, 78], [2, 1.5, 83], [3.5, 0.5, 81]],
  [[0, 2, 78], [2, 1, 74], [3, 1, 71]],
  [[0, 1, 79], [1, 0.5, 78], [1.5, 0.5, 76], [2, 1, 74], [3, 1, 76]],
  [[0, 1.5, 78], [1.5, 0.5, 76], [2, 2, 73]],
  [[0, 1, 74], [1, 1, 78], [2, 1, 81], [3, 1, 78]],
  [[0, 3, 76]],
];
const tuneB = [
  [[0, 1.5, 83], [1.5, 0.5, 81], [2, 2, 78]],
  [[0, 1.5, 81], [1.5, 0.5, 79], [2, 2, 76]],
  [[0, 1, 81], [1, 0.5, 78], [1.5, 0.5, 76], [2, 2, 73]],
  [[0, 1, 74], [1, 1, 78], [2, 2, 83]],
  [[0, 1.5, 79], [1.5, 0.5, 78], [2, 1, 76], [3, 1, 79]],
  [[0, 1, 79], [1, 0.5, 76], [1.5, 0.5, 74], [2, 2, 70]],
  [[0, 1, 69], [1, 0.5, 74], [1.5, 0.5, 76], [2, 2, 78]],
  [[0, 1, 76], [1, 1, 74], [2, 1, 73], [3, 1, 76]],
];
const tuneA3 = [...tuneA.slice(0, 6), [[0, 1, 71], [1, 1, 74], [2, 1, 76], [3, 1, 78]], [[0, 1.5, 76], [1.5, 0.5, 73], [2, 2, 74]]];
const FORM = [[A, tuneA], [A, tuneA2], [B, tuneB], [A, tuneA3]];
export const BARS = 32;
const SWELL = [0.8, 0.84, 0.96, 0.86, 0.94, 0.88, 1, 0.8];
const ARPS = [[0, 1, 2, 3, 2, 1, 2], [0, 1, 3, 2, 1, 2, 3], [0, 2, 1, 3, 2, 3, 1]];

/** Notes of one bar. mood 0: quiet (flower), 1: museum, 2: finale. Times are in beats. */
export function bar(index, mood = 1) {
  const n = index % BARS, pass = Math.floor(index / BARS), section = n >> 3, k = n % 8;
  const [chords, tune] = FORM[section];
  const [bass, arp, held, half] = chords[k];
  const dyn = SWELL[k] * (section === 2 ? 1.08 : 1);
  const ev = [];
  let s = (index * 7919 + 13) % 2147483647;
  const wob = (a) => { s = (s * 16807) % 2147483647; return (s / 2147483647 - 0.5) * 2 * a; }; // human hands are never exact
  const add = (v, at, len, m, vel) => ev.push({ v, at: Math.max(0, at + (v === 'pad' ? 0 : wob(0.016))), len, m, vel: vel * (1 + wob(0.08)) });

  add('piano', 0, 4, bass, 0.34 * dyn);
  if (mood === 2) add('piano', 0, 4, bass + 12, 0.2 * dyn);
  const order = ARPS[(k + pass) % 3];
  const hand = mood > 0 && (section === 1 || section === 3 || pass % 2) ? 'pluck' : 'piano';
  order.forEach((i, j) => { const at = 0.5 + j * 0.5, notes = half && at >= 2 ? half.arp : arp; add(hand, at, 1.6, notes[i], (hand === 'pluck' ? 0.3 : 0.2) * dyn * (j % 2 ? 1 : 0.86)); });
  const pads = (list, at, len) => { list.forEach((m) => add('pad', at, len, m, (mood === 2 ? 0.15 : 0.105) * dyn)); if (mood === 2) add('pad', at, len, list[list.length - 1] + 12, 0.075 * dyn); };
  if (half) { pads(held, 0, 2); pads(half.pad, 2, 2); } else pads(held, 0, 4);

  const lead = mood === 1 && pass % 2 && section < 2 ? 'pluck' : 'piano';
  for (const [at, len, m] of tune[k]) {
    add(lead, at, len + 0.7, m, (lead === 'pluck' ? 0.56 : 0.47) * dyn * (len >= 1.5 ? 1.08 : 0.95));
    if (mood === 2) add('piano', at + 0.02, len + 0.5, m - 12, 0.2 * dyn);
    if (mood > 0 && len >= 1.5 && (section === 3 || section === 2 || mood === 2)) add('bell', at, 2, m + 12, 0.085 * dyn);
  }
  if (mood > 0 && k % 4 === 3) [0, 0.5, 1, 1.5].forEach((d, i) => add('bell', 2 + d, 2, arp[i % arp.length] + 24, 0.055 * dyn));
  return ev;
}
