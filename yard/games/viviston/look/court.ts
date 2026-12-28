// The ships of the Court: pale stone in blocks, exactly level, lit from inside, with pieces of it that hang free. All of them are of one form (stone.ts), and each of them is one row here, by its id in the rules (tools: court; asked for so, 2026-12-24).
import { STAMPS, SEALS, STAYS } from './moves.ts';
import type { Cut, P, Ship } from './ships.ts';
import type { Piece, Rect, Stone } from './stone.ts';

/** One of them: how large its picture is, what moves in it, and what else is its own. Its middle is that of its picture, and it stands on the foot of its door. */
const court = (name: string, [w, h]: P, made: Omit<Stone, 't' | 'rest'>, long: number, { bow, kept = 1, x }: { /** What of it she keeps: its picture, and where that lies in the whole. */ readonly bow: Cut; readonly kept?: number; readonly x?: number }, more: Pick<Ship, 'way'> & Partial<Ship>): Ship => ({
  made: { t: 'stone', rest: name, ...made }, stiff: true, level: true, turn: 0, w, mid: [w / 2, h / 2], bow: [made.door === null ? w / 2 : made.door[0] + made.door[2] / 2, h - 3], fires: [], thick: h - 5, long: { far: long, held: long },
  left: { x: x ?? bow[1] + bow[3], hulls: [], kept, painted: { bow, stern: [name, 0, 0, w, h] } }, ...more,
});
/** Those that only do what they do at their own place. */
const STANDS = { way: { ...STAYS, still: true } } as const;

/** Rank and the four before it: the same stone, one hollow and one slab after the other, all of one size, so that one sees in which order they have to go. `x`: where its slabs hang and how wide each is, from the middle on: so they come down. */
const ROW_LONG = 4.7, ROW_WIDE = 1213, RIM = 394.4;
const ranked = (name: string, w: number, x: readonly P[]): Ship => court(name, [w, 505], {
  over: `${name}-over`, dark: `${name}-dark`, at: [0, 380], body: [0, 356, w, 149], door: [w / 2 - 8, 468, 16, 19], by: 'blow', lights: x.map(([a, wide]): Rect => [a - 3, 380, wide + 6, 19]),
  pieces: x.map(([a, wide], i): Piece => ({ cut: [a - 2, 0, wide + 4, 365.6], goes: [[0, 138]], puts: [i], into: [[a - 6, RIM], [a + wide + 1, RIM]] })),
}, (ROW_LONG * w) / ROW_WIDE, { bow: ['rank-slab', x[0]![0] - 1.6, 1.6, 129, 362], /* in the hand it is as long as it was in its row, and was a quarter shorter (asked for so, 2026-12-24) */ kept: 1.36, x: w / 2 }, { way: SEALS });

/** The ten hollows of the Auditor: from where to where its far edge goes, and its near one. The cubes over them hang the higher the later they fall, and of each a stud is still seen when it is down. */
const FAR_EDGE = 416.2, NEAR_EDGE = 443.5, STUD = 50, HOLLOWS = [[61.9, 131, 47.5, 119.5], [153.4, 221, 141.8, 213.1], [243.4, 312.5, 234.7, 306.7], [334.1, 402.5, 327.6, 399.6], [424.1, 492.5, 421.2, 492.5], [514.1, 583.2, 514.1, 586.1], [604.1, 673.2, 607, 679], [694.8, 763.2, 699.8, 771.8], [785.5, 853.9, 792.7, 864.7], [876.2, 944.6, 886.3, 958.3]] as const;
const CUBES: readonly Rect[] = [[47.5, 294.5, 85, 92.2], [139.7, 262.1, 82.8, 90], [233.3, 229.7, 79.9, 89.3], [326.2, 197.3, 77, 88.6], [419.8, 164.9, 74.2, 87.8], [511.9, 131.8, 74.2, 86.4], [602.6, 99.4, 77, 85.7], [693.4, 68.4, 78.5, 84.2], [784.1, 34.6, 80.6, 83.5], [874.8, 1.4, 82.8, 84.2]];

export const COURT: Readonly<Record<string, Ship>> = {
  // The Adjutant: one block over one hollow. It strikes nobody: its block comes down with every blow that the others owe to it.
  bosun: court('adjutant', [1068, 622], {
    over: 'adjutant-over', dark: 'adjutant-dark', at: [377.3, 360], body: [0, 336, 1068, 286], door: [526, 585, 16, 19], by: 'order', lights: [[382.2, 360, 301.9, 49]],
    pieces: [{ cut: [383.2, 0, 335.2, 318.6], goes: [[0, 250]], puts: [0], into: [[376.2, 405], [681.1, 405], [720.4, 366.6]] }],
  }, 3.7, { bow: ['adjutant-block', 383.8, 0.7, 334, 316], kept: 0.8, x: 534 }, { ...STANDS, thick: 600 }),
  // Rank: eight slabs over eight slots; the more its blow has grown, the more of them come down with it.
  knowYourStation: ranked('rank', ROW_WIDE, [[476.8, 115.2], [620.8, 115.2], [328.8, 120], [764, 119.2], [180, 125.6], [908.8, 124.8], [32, 128], [1053.6, 128]]),
  turretA: ranked('first', 193, [[38.4, 115.2]]),
  turretB: ranked('second', 338, [[38.4, 115.2], [184, 115.2]]),
  turretC: ranked('third', 482, [[184, 115.2], [36.8, 120], [326.4, 119.2]]),
  turretD: ranked('fourth', 627, [[184, 115.2], [328, 115.2], [36.8, 120], [471.2, 119.2]]),
  // The Auditor: ten cubes over ten lit hollows. One is down for each blow more than one that it has coming.
  thankYouForWaiting: court('auditor', [1007, 598], {
    over: 'auditor-over', dark: 'auditor-dark', at: [41.8, 410.4], body: [2.2, 402.5, 1002.2, 193.7], door: [493.2, 547.2, 20.9, 28.1], by: 'state', lights: HOLLOWS.map(([a, b, c, e]): Rect => [Math.min(a, c), FAR_EDGE, Math.max(b, e) - Math.min(a, c), NEAR_EDGE - FAR_EDGE]),
    pieces: CUBES.map((cut, i): Piece => { const [a, b, c, e] = HOLLOWS[i]!; return { cut, goes: [[(a + b + c + e) / 4 - cut[0] - cut[2] / 2, NEAR_EDGE + STUD - cut[1] - cut[3]]], puts: [i], /* seen from the middle: of its two sides only that is before the cube which runs outwards */ into: [...(a < c ? [[a, FAR_EDGE]] as const : []), [c, NEAR_EDGE], [e, NEAR_EDGE], ...(b > e ? [[b, FAR_EDGE]] as const : [])] }; }),
  }, 4.6, { bow: ['auditor-left', 0.7, 393.1, 353, 198] }, { way: STAMPS }),
  // Curfew: two lamps on two posts, and a cap over each: one comes down for each hand that it puts to sleep.
  lightsOutAtNine: court('curfew', [737, 554], {
    over: 'curfew-over', dark: 'curfew-dark', at: [70.1, 212], body: [1.9, 217, 733.5, 335.4], door: [357.1, 498.5, 22.3, 32.2], by: 'order', lights: [[75, 217, 113.5, 94.2], [547.5, 217.6, 113.5, 94.2]],
    pieces: [{ cut: [44.6, 1.9, 170.5, 182.9], goes: [[6.2, 160]], puts: [0] }, { cut: [521.4, 1.9, 170.5, 182.9], goes: [[-4.3, 160]], puts: [1] }],
  }, 3, { bow: ['curfew-left', 0.6, 215.8, 283, 329] }, STANDS),
  // The Barrier: a block with three hollows and nothing that moves. A hand that holds it lies in one of them, and three at once haul it off.
  blockship: court('barrier', [774, 476], { over: null, dark: null, at: [0, 0], body: [1.9, 1.9, 770, 472.4], door: [373.9, 413.5, 25.4, 37.2], by: 'blow', lights: [], pieces: [], holds: [[152, 234], [384, 234], [619, 234]] }, 3.4, { bow: ['barrier-left', 0.6, 0.6, 351, 464] }, STANDS),
  // The Eclipse: a window as round as the city, and a disc beside it that is just as large. Each turn it goes on over the window, caught or not; when that is shut, a light of the city is out.
  monitor: court('eclipse', [808, 490], {
    over: 'eclipse-over', dark: 'eclipse-dark', at: [73.8, 91.8], body: [1.9, 1.9, 437.1, 486.7], door: [207.1, 435.9, 22.3, 31.6], by: 'state', always: true, lights: [[78.7, 96.7, 272.2, 268.5]],
    pieces: [{ cut: [525.8, 83.7, 280.2, 288.3], goes: [[-451, 3.1]], puts: [0] }],
  }, 3.5, { bow: ['eclipse-left', 0.6, 220.1, 439, 270] }, { way: STAMPS }),
  // The Edict: an open hand, a bent one and a fist, each cut into a lit block of its own; the slab stands before the one that is forbidden this turn, caught or not.
  weDontDoThatHere: court('edict', [791, 642], {
    over: 'edict-over', dark: 'edict-dark', at: [62, 339.9], body: [1.3, 254.8, 788.7, 384.8], door: [385.4, 594.7, 20.5, 25.7], by: 'state', always: true, lights: [[67.3, 345.2, 152.5, 188.8], [317.5, 345.8, 163.7, 188.1], [581.5, 377.5, 137.9, 156.4]],
    pieces: [{ cut: [306.9, 2, 178.2, 219.1], goes: [[-252.5, 328], [3.3, 328], [254.4, 328]], puts: [0, 1, 2] }],
  }, 3.3, { bow: ['edict-left', 0.7, 254.1, 265, 380] }, { way: STAMPS }),
  // Clearance: a long bed with one groove of light, and a slab upright over its left end. In the turn in which it passes over her it has set out along the groove, and with that it goes to the other end and wipes it dark, caught or not.
  wipeYourFeet: court('clearance', [993, 706], {
    over: 'clearance-over', dark: 'clearance-dark', at: [46.1, 488.9], body: [2.2, 475.2, 988.6, 229], door: [484.6, 645.1, 23.8, 33.8], by: 'state', always: true, lights: [[51.8, 494.6, 891.4, 21.6]],
    pieces: [{ cut: [46, 0, 132, 471], goes: [[770, 0]], puts: [0], wipes: true }],
  }, 3, { bow: ['clearance-left', 0.7, 474.5, 374, 220] }, { way: STAMPS }),
  // The Champion: a narrow keep with a channel of light right across it, and beside it the bar that fits that. It lies before the channel as soon as one hand has been near it this turn, caught or not.
  duellist: court('champion', [761, 560], {
    over: 'champion-over', dark: 'champion-dark', at: [476.8, 138.9], body: [473.1, 1.9, 286.4, 556.8], door: [611.9, 505.3, 21.1, 33.5], by: 'state', always: true, lights: [[481.7, 143.8, 274.7, 105.4]],
    pieces: [{ cut: [0, 141, 414, 104], goes: [[409.7, 4]], puts: [0] }],
  }, 3.2, { bow: ['champion-left', 471.7, 0.6, 289, 342] }, { way: STAMPS }),
  // The Conclave: a cube in two halves, and light only between them. Shut, the upper one lies on the lower one, and nothing hurts it; caught, it still opens and shuts, for in her hands it can be hurt or not as before.
  oyster: court('conclave', [445, 586], {
    over: 'conclave-over', dark: 'conclave-dark', at: [79.4, 320.5], body: [2.5, 318.1, 440.2, 266], door: null, by: 'state', always: true, lights: [[84.3, 325.5, 275.9, 63.9]],
    pieces: [{ cut: [1, 0, 443, 243], goes: [[0, 190]], puts: [0], into: [[0, 407], [445, 407]] }],
  }, 1.8, { bow: ['conclave-left', 0.6, 316.8, 277, 268] }, { way: STAMPS }),
  // The Successor: a broad block with a hollow cut right through it, its floor all light, and nothing over it: empty, it waits. The wreck of the ship whose work it does lies in there, and the light under that is out.
  relief: court('successor', [703, 411], {
    over: null, dark: 'successor-dark', at: [199.6, 87.4], body: [1.9, 1.9, 699.4, 408], door: [340.4, 354, 22.3, 32.2], by: 'state', lights: [[204.6, 92.4, 294.5, 142]], pieces: [],
  }, 3.1, { bow: ['successor-left', 0.6, 0.6, 326, 410] }, { ...STANDS, hangs: { at: [351, 221], size: 0.58, along: 1, stands: true } }),
};
