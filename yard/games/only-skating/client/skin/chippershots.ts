import { C, type Kit, type PartShot } from './partkit.ts';

/**
 * The Wood Chipper as it stands beside her in a fight (client/chipper.tsx), cut out by `render/parts.ts`: hungry, its
 * hopper open and full of teeth, and fed, its lid shut and its eyes nearly so. Both stand in one frame.
 */
const PAINT = C.orange, W = .98, Z = .62;

function body(k: Kit, says: string): void {
  k.box(PAINT, 2*W, 1.02, 2*Z, { at: [0, -.1, 0] }); k.box(C.dark, 2*W+.08, .14, 2*Z+.08, { at: [0, -.62, 0] });
  k.box(C.black, 1.66, .56, .03, { at: [.02, -.1, Z+.01] }); k.words(says, C.yellow, 1.6, .5, { at: [.02, -.1, Z+.04] }, C.black);
  for (const x of [-.6, .66]) k.wheel(C.black, .4, { at: [x, -.86, Z-.02] });
  // The chute it spits out of, up and over towards her; the pipe it smokes by; the bar it is towed by.
  k.rod(C.dark, [-W, .02, 0], [-1.5, .34, 0], .3, .24); k.rod(C.dark, [-1.5, .34, 0], [-1.84, .3, 0], .25, .27); k.rod(C.black, [-1.84, .3, 0], [-1.86, .3, 0], .22);
  k.rod(C.steel, [W-.22, .4, -.3], [W-.22, 1.1, -.3], .07); k.rod(C.steel, [W, -.56, 0], [W+.52, -.62, 0], .06); k.ring(C.steel, .1, .035, { at: [W+.6, -.62, 0], turn: [90, 0, 0] });
}

/** An eye on the hopper's front, its lid `shut` that far over it. */
function eye(k: Kit, x: number, y: number, look: readonly [number, number], shut: number): void {
  k.ball(C.white, .24, { at: [x, y, .6] }); k.ball(C.black, .115, { at: [x+look[0], y+look[1], .75] });
  if (shut > 0) k.box(0xc85c0c, .54, .5*shut, .5, { at: [x, y+.25-.25*shut, .62] });
}

const IDLE = {
  from: [-20, 13], build(k) {
    body(k, 'FEED ME');
    // The hopper's four walls, open at the top, and two rows of teeth round its mouth.
    for (const [at, turn, w] of [[[0, .8, .5], [22, 0, 0], 1.86], [[0, .8, -.5], [-22, 0, 0], 1.86], [[-.86, .8, 0], [0, 90, 22], 1.2], [[.86, .8, 0], [0, 90, -22], 1.2]] as const) k.box(PAINT, w, .84, .07, { at, turn });
    k.box(C.black, 1.7, .02, 1, { at: [0, .98, 0] });
    for (let i = 0; i < 7; i++) { const x = -.84+i*.28; k.cut(C.white, [[-.13, 0], [.13, 0], [0, -.3]], .05, { at: [x, 1.2, .66], turn: [22, 0, 0] }); k.cut(C.white, [[-.13, 0], [.13, 0], [0, .3]], .05, { at: [x, 1.14, -.64], turn: [-22, 0, 0] }); }
    eye(k, -.36, .64, [-.05, .07], 0); eye(k, .3, .64, [-.05, .07], 0);
  },
} as const satisfies Omit<PartShot, 'ground'>;

const FED = {
  from: IDLE.from, build(k) {
    body(k, 'BURP');
    for (const [at, turn, w] of [[[0, .8, .5], [22, 0, 0], 1.86], [[0, .8, -.5], [-22, 0, 0], 1.86], [[-.86, .8, 0], [0, 90, 22], 1.2], [[.86, .8, 0], [0, 90, -22], 1.2]] as const) k.box(PAINT, w, .84, .07, { at, turn });
    k.box(C.dark, 2.1, .1, 1.5, { at: [0, 1.2, 0] }); k.box(C.steel, .4, .08, .12, { at: [0, 1.28, .5] });
    eye(k, -.36, .64, [-.02, -.1], .62); eye(k, .3, .64, [-.02, -.1], .62);
    for (const [x, y, t, c] of [[-1.62, .02, 30, C.ply], [-1.8, -.3, 70, C.pink], [-1.5, -.62, 10, C.ply], [-1.84, -.86, 120, C.sky]] as const) k.box(c, .2, .06, .12, { at: [x, y, .2], turn: [0, 0, t] });
  },
} as const satisfies Omit<PartShot, 'ground'>;

/** By the picture's name in the art run; each framed by the first. */
export const CHIPPER_SHOTS: Readonly<Record<'thing.chipper' | 'thing.chipper_fed', Omit<PartShot, 'ground'>>> = { 'thing.chipper': IDLE, 'thing.chipper_fed': FED };
