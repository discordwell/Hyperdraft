// One moment of a fight with everything in it drawn by one hand (the bench: ?fight&manner=pen|atlas). Only a picture: no rule of the game stands behind it.
import type { Ship } from './index.ts';
import type { ByHand } from './manner.ts';
import type { Cut, P2 } from './cuts.ts';

const art = {
  picket: new URL('../art/foe/picket.webp', import.meta.url).href, picketR: new URL('../art/foe/picket.relief.webp', import.meta.url).href,
  lighter: new URL('../art/foe/lighter.webp', import.meta.url).href, lighterR: new URL('../art/foe/lighter.relief.webp', import.meta.url).href,
  court: new URL('../art/foe/court2.webp', import.meta.url).href, courtR: new URL('../art/foe/court2.relief.webp', import.meta.url).href,
  open: new URL('../art/hand/plain-open.webp', import.meta.url).href, openR: new URL('../art/hand/plain-open.relief.webp', import.meta.url).href,
  shut: new URL('../art/hand/plain-shut.webp', import.meta.url).href, shutR: new URL('../art/hand/plain-shut.relief.webp', import.meta.url).href,
  fist: new URL('../art/hand/fist-open.webp', import.meta.url).href, fistR: new URL('../art/hand/fist-open.relief.webp', import.meta.url).href,
  // the three ships as PUPPET drew them with the same pen
  picketI: new URL('./pen/picket.webp', import.meta.url).href, lighterI: new URL('./pen/lighter.webp', import.meta.url).href, courtI: new URL('./pen/court2.webp', import.meta.url).href,
  box: new URL('../client/art/box/0.webp', import.meta.url).href,
  serif: new URL('../client/fonts/spectral-latin-600-normal.woff2', import.meta.url).href, slant: new URL('../client/fonts/spectral-latin-400-italic.woff2', import.meta.url).href,
};
/** Where a hand's wrist is in its picture, in shares of it, and half its width there. */
const WRIST = { open: [0.4766, 0.8164, 0.0833], shut: [0.4766, 0.8164, 0.0833], fist: [0.482, 0.77, 0.150] } as const;

type Arm = { from: P2; elbow: P2; wrist: P2; thick: number; hand: 'open' | 'shut' | 'fist'; turn?: number; flip?: boolean; layer: number };
const limb = (a: Arm, seed: number): Cut[] => {
  const dir = Math.atan2(a.wrist[1] - a.elbow[1], a.wrist[0] - a.elbow[0]) + (a.turn ?? 0), [wx, wy, half] = WRIST[a.hand], wide = (a.thick * 0.355) / half;
  return [
    { is: 'arm', line: [a.from, a.elbow, a.wrist], thick: a.thick, layer: a.layer, seed },
    { is: 'picture', what: 'hand', url: art[a.hand], relief: art[`${a.hand}R`], at: a.wrist, pin: [wx, wy], wide, tall: wide, turn: dir + Math.PI / 2, ...(a.flip ? { flip: true } : {}), foot: 0.93, layer: a.layer + 0.5, seed: seed + 0.3 },
  ];
};
/** The moment, `t` seconds into it: the hand on the raider pulls it down towards her, the box comes up before the rib. */
export function cuts(t = 0, how: ByHand['how'] = 'pen'): Cut[] {
  const ease = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); }, pull = ease(t / 1.6), sway = (k: number, a: number) => a * Math.sin(t * 1.3 + k);
  const held: P2 = [905 - 26 * pull, 176 + 40 * pull], tilt = 0.02 - 0.16 * pull, box: P2 = [1122, 474 - 30 * pull];
  const ship = (n: 'picket' | 'lighter' | 'court') => how === 'pen' ? { url: art[`${n}I`], inked: true } : { url: art[n], relief: art[`${n}R`] };
  return [
    { is: 'picture', what: 'ship', ...ship('lighter'), at: [438 + sway(0, 3), 172 + sway(1, 3)], wide: 400, tall: 210, way: -0.42, behind: true, layer: 1, seed: 2 },
    { is: 'picture', what: 'pale', ...ship('court'), at: [1395 + sway(2, 3), 176 + sway(3, 3)], wide: 380, tall: 193, way: -0.46, behind: true, layer: 2, seed: 5 },
    { is: 'graft', ...ship('lighter'), at: [1352, 462], wide: 150, tall: 66, turn: 0.42, from: [0.55, 0.36, 0.38, 0.32], layer: 0, seed: 4 },
    { is: 'picture', what: 'ship', ...ship('picket'), at: held, wide: 400, tall: 205, turn: tilt, way: -0.44, layer: 3, seed: 3 },
    ...limb({ from: [596, 540], elbow: [500 + sway(1, 3), 610], wrist: [432 + sway(1, 6), 706 + sway(2, 3)], thick: 62, hand: 'open', layer: 6 }, 1),
    ...limb({ from: [716, 552], elbow: [676 + sway(2, 3), 632], wrist: [644 + sway(2, 6), 700 + sway(3, 3)], thick: 62, hand: 'open', flip: true, layer: 8 }, 2),
    ...limb({ from: [866, 556], elbow: [986 + 10 * pull, 462 + 16 * pull], wrist: [held[0] + 18, held[1] + 156], thick: 62, hand: 'shut', turn: 0.10, layer: 10 }, 3),
    { is: 'picture', what: 'box', url: art.box, at: box, wide: 156, tall: 116, turn: -0.03 * pull, layer: 12, seed: 6 },
    ...limb({ from: [948, 588], elbow: [1014, 716 - 10 * pull], wrist: [box[0] - 4, box[1] + 152], thick: 58, hand: 'shut', turn: 0.06, flip: true, layer: 14 }, 4),
    ...limb({ from: [1222, 570], elbow: [1262 + sway(4, 3), 640], wrist: [1268 + sway(4, 6), 722 + sway(5, 3)], thick: 74, hand: 'fist', layer: 16 }, 5),
  ];
}

/** Names and numbers in ink, each with a little of the paper left round it. */
function lettering(how: ByHand['how']): string {
  const paper = how === 'atlas' ? '#e9e3d2' : '#e2d7bd', ink = '#241f1d', blood = '#a02a27', grey = '#5d5553', P: string[] = [];
  const say = (x: number, y: number, t: string, size: number, o: { c?: string; at?: 'start' | 'middle' | 'end'; slant?: boolean; halo?: number; on?: string } = {}) => P.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${o.c ?? ink}" text-anchor="${o.at ?? 'middle'}" ${o.slant ? 'font-family="Slant" font-weight="400"' : ''} stroke="${o.on ?? paper}" stroke-width="${o.halo ?? Math.max(4, size * 0.2)}" paint-order="stroke" stroke-linejoin="round">${t}</text>`);
  const L: string[] = []; const line = (d: string, c = ink, w = 1.6, fill = 'none', more = '') => L.push(`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" stroke-linecap="round" ${more}/>`);
  const drop = (x: number, y: number, z: number) => line(`M${x} ${y - z} C${x + z * 0.25} ${y - z * 0.45} ${x + z * 0.72} ${y} ${x + z * 0.72} ${y + z * 0.38} A${z * 0.72} ${z * 0.72} 0 1 1 ${x - z * 0.72} ${y + z * 0.38} C${x - z * 0.72} ${y} ${x - z * 0.25} ${y - z * 0.45} ${x} ${y - z}Z`, ink, 1.5, blood);
  // what she has
  drop(32, 28, 11); say(50, 37, '61', 25, { at: 'start' }); say(84, 36, '/70', 16, { at: 'start', c: grey }); line('M118 20 H252 V36 H118Z', ink, 1.6, paper); line('M120 22 H234 V34 H120Z', 'none', 0, blood); for (let i = 0; i < 28; i++) line(`M${122 + i * 4} 34 L${125 + i * 4} 22`, '#6d1a1b', 0.8);
  ['#6f8f62', '#a75a52', '#6f8fae', '#c3a75a', '#d9d2c0', '#6f8fae', '#a75a52', '#6f8f62'].forEach((c, i) => { line(`M${284 + i * 29} 19 h24 v18 h-24Z`, ink, 1.5, c); for (let k = 1; k < 6; k++) line(`M${284 + i * 29 + k * 4} 20 v16`, ink, 0.6, 'none', 'opacity=".55"'); }); for (let i = 8; i < 16; i++) line(`M${284 + i * 29} 23 v14 h24 v-14`, grey, 1.1); say(762, 37, '8', 24);
  say(828, 36, 'Day', 19, { c: grey }); say(860, 37, '3', 25); for (let i = 0; i < 38; i++) line(`M${902 + (i % 10) * 10} ${17 + Math.floor(i / 10) * 7} h6`, ink, 3.6); say(1022, 37, '38', 25);
  say(1560, 37, 'Her', 21); say(1622, 37, '?', 21); line('M1668 23 h26 M1668 30 h26 M1668 37 h26', ink, 1.8);
  // the ships
  say(286, 112, '71', 46); say(286, 137, 'burns 1', 18, { c: blood }); say(470, 306, 'Looter', 22);
  say(758, 112, '36', 46); say(758, 137, 'held', 18, { slant: true }); say(742, 300, 'Raider', 22);
  say(1232, 112, '66', 46); say(1232, 137, 'burns 2', 18, { c: blood }); say(1428, 306, 'Precedent', 22);
  // what is about to happen: the Precedent strikes the rib, and the box is held before it
  line('M1228 262 L1142 396', blood, 2.4, 'none', 'stroke-dasharray="11 8"'); line('M1137 385 L1139 404 L1156 396', blood, 2.4); say(1206, 352, '9', 32, { c: blood });
  say(1100, 462, '7', 38);
  // the hands
  for (const [x, y, n] of [[404, 770, '3'], [632, 768, '3'], [922, 282, '3'], [1118, 578, '2'], [1270, 770, '4']] as const) say(x, y, n, 34, { halo: 7, on: '#f4ecda' });
  say(498, 716, 'Palm', 22, { at: 'start' }); say(712, 716, 'Palm', 22, { at: 'start' }); say(1348, 730, 'Fist', 22, { at: 'start' });
  // blood, and the turn
  drop(66, 806, 31); say(104, 826, '61', 62, { at: 'start' }); say(104, 766, '\u2192 52', 32, { at: 'start', c: blood }); say(186, 764, 'next turn', 20, { at: 'start', c: blood, slant: true });
  say(1556, 806, '5', 30); say(1556, 829, 'to come', 17, { c: grey, slant: true }); say(1650, 806, '0', 30); say(1650, 829, 'spent', 17, { c: grey, slant: true });
  line('M1511 857 L1697 854 L1699 905 L1509 907Z', ink, 2.2, paper); line('M1516 910 L1703 909 L1703 860', ink, 1.4); say(1604, 889, 'End the turn', 25, { halo: 0 }); say(62, 900, 'Undo', 21, { at: 'start', c: grey });
  return `<style>@font-face{font-family:Serif1;src:url(${art.serif});font-weight:600}@font-face{font-family:Slant;src:url(${art.slant});font-weight:400}</style><svg viewBox="0 0 1728 934" style="position:absolute;inset:0;width:100%;height:100%" font-family="Serif1" font-weight="600"><defs><filter id="hand" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter></defs><g filter="url(#hand)">${L.join('')}</g>${P.join('')}</svg>`;
}

export async function fight(ship: Ship, hand: ByHand): Promise<void> {
  const d = document.createElement('div'); d.innerHTML = lettering(hand.how); if (!location.search.includes('bare')) document.body.append(d);
  await Promise.all([document.fonts.load('600 20px Serif1'), document.fonts.load('400 20px Slant')]);
  ship.arms(false); ship.wound(3, 0.9);
  Object.assign(window, { moment: async (t: number) => { await hand.put?.(cuts(t, hand.how)); ship.draw(); } });
  await hand.put?.(cuts(0, hand.how)); ship.draw();
}
