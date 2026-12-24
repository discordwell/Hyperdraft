import * as THREE from 'three';
import type { Build, Goes, Kit, Mood, Motion, Point } from './kit.ts';
import { Piece, blue, chalk, coat, cream, emerald, gloss, grape, ink, lilac, navy, paled, plum, pool, sides, slate, steel, teal, white } from './kit.ts';
import { ACT_ONE_FIGURES } from './act1.ts';
import { ACT_TWO_FIGURES } from './act2.ts';
import { LAB_FOUR_FIGURES } from './lab_four.ts';
import { ACT_THREE_FIGURES } from './act3.ts';
import { GREY_MAN_FIGURES } from './grey_man.ts';
import { O5_FIGURES } from './o5.ts';
import { DOORMAN_FIGURES } from './doorman.ts';
import { SCP_3125_FIGURES } from './scp_3125.ts';
import { ACT_ONE_ELITES } from './elites1.ts';
import { ACT_TWO_ELITES } from './elites2.ts';
import { ACT_THREE_ELITES } from './elites3.ts';
import { OLD_THINGS } from './old_things.ts';
import { SCP_939_FIGURE } from './scp_939.ts';
import { SCP_2006_FIGURE } from './scp_2006.ts';
import { SCP_1471_FIGURE } from './scp_1471.ts';
import { SCP_3199_FIGURE } from './scp_3199.ts';
import { SIDE_DOOR_FIGURE } from './side_door.ts';
import { MTF_FIGURES } from './mtf.ts';
import { makeGiant } from './scp_2317.ts';
import { FALLS, SITS, WON, type Won } from './acts.ts';
import { actGoes, buildHero, type Hero } from './hero.ts';
import type { Room } from './places.ts';
import type { Act, Told } from '../../../../packages/shell/src/stage/director.ts';
import type { Stance } from './foe-acts.ts';
import { BURSTS, FLEES, farBack, foeActOf, heldAt, middleOf, standing, stoodSo, unstanced } from './foe-acts.ts';
import { BODIES, SETTLES, bodyKind, flinchOf } from './foe-bodies.ts';
import { both } from './foe-pose.ts';
import { NOTHING, type Sight } from '../../../../packages/shell/src/cinema/sight.ts';
import { FIRST_NAMES } from './names.ts';
import { bodiesNow, hasBodies, onBodies, type Man, type Runs } from './body/man.ts';
import { makeStill } from './body/still.ts';
import { coatOf, type MothCoat } from './moth-coats.ts';

// The 3D cast. `makeCast` builds Codex's eight figures of beast-v0.5 (LN367) as they were, and every figure of the acts
// (beast cast-3d, 2026-12-20: act1.ts, act2.ts, act3.ts) from its own builder, each figure of its own: a key the cast has
// no figure for is built as a plain stand-in that is nobody's look, never another figure's (`castKind` says which).

const { sin, cos, min, PI } = Math;

/** Codex's eight of beast-v0.5 and the Beast, built in `makeCast` below. */
const FIRST: ReadonlySet<string> = new Set(['hero', 'hall_moth', 'office_chair', 'rat_swarm', 'drain_hands', 'office_guard', 'hall_monitor', 'thousand_eyes', 'boss_1']);

/**
 * A Hall Moth's coats (asked for, 2026-12-23): its wings take after the room it lives in, by colour and pattern alone; its
 * body, its outline and its name are the same in every one. The block's is yellow; the laundry's is linen with a hem, the
 * store's wrapping paper with a printed mark, and the boiler room's is soot, its edge still burning and its eyes embers.
 */
type Coat = { readonly edge: number; readonly wing: number; readonly vein: number; readonly white: number; readonly iris: number; readonly pupil: number; readonly fur: readonly [number, number]; readonly over?: (wing: Piece, side: number, left: number, up: number, wide: number, slope: number, upper: boolean) => void };
/** Small bars along the edge of a wing, `far` of the way out. */
const sewn = (wing: Piece, color: number, left: number, up: number, wide: number, high: number, slope: number, many: number, long: number): void => {
  for (let k = 0; k < many; k++) {
    const a = k * 2 * PI / many, x = wide * cos(a), y = high * sin(a);
    wing.box(color, left + x * cos(slope) - y * sin(slope), up + x * sin(slope) + y * cos(slope), 3.9, long, 1.3, 1, slope + Math.atan2(high * cos(a), -wide * sin(a)));
  }
};
const COATS: Readonly<Record<MothCoat, () => Coat>> = {
  block: () => ({ edge: navy, wing: 0xeee96b, vein: cream, white, iris: slate, pupil: coat(0x14202c, 0, 0), fur: [cream, white] }),
  linen: () => ({
    edge: coat(0x2d7f86, 0, .05), wing: coat(0xe9f3ee, 0, .12), vein: coat(0xbfd9d6, 0, .05), white, iris: coat(0x3fa3b5, 0, .1), pupil: coat(0x14202c, 0, 0), fur: [coat(0xe4efe8, 0, .08), white],
    over: (wing, _side, left, up, wide, slope) => {
      wing.ball(coat(0x59b3b8, 0, .08), left, up, 1.5, wide - 5.4, 13, 3, slope);
      wing.ball(coat(0xe9f3ee, 0, .12), left, up, 1.9, wide - 7.6, 11, 3, slope);
      sewn(wing, coat(0x2d7f86, 0, .05), left, up, wide - 3.6, 14.4, slope, 22, 2.6);
    },
  }),
  paper: () => ({
    edge: coat(0x4a2c16, 0, 0), wing: coat(0xc79458, 0, .06), vein: coat(0xe0b67c, 0, .06), white: coat(0xf0dcb4, 0, .1), iris: coat(0x5a3016, 0, 0), pupil: coat(0x24140a, 0, 0), fur: [coat(0xefd9ae, 0, .06), cream],
    over: (wing, side, left, up, wide, slope, upper) => {
      // The string it was tied with, and what is printed on every box of the store: this way up.
      const print = coat(0x5a3016, 0, 0), string = coat(0xf4ead0, 0, .1);
      if (upper) return void wing.cord(string, .8, [left - side * wide * .72 * cos(slope), up - Math.abs(wide * .72 * sin(slope)), 3.4], [left - side * 6, up - 2, 4.6], [left + side * 2, up + 15, 3]);
      for (const dx of [-4.4, 4.4]) { wing.box(print, left - side * 5 + dx, up - 1.4, 4, 2.2, 8.4, 1); for (const lean of sides) wing.box(print, left - side * 5 + dx + lean * 1.5, up + 2.2, 4, 1.9, 5, 1, lean * .75); }
    },
  }),
  soot: () => ({
    edge: coat(0xff7a2c, 0, .75), wing: coat(0x4e4a55, 0, .03), vein: coat(0x2b2831, 0, 0), white: coat(0xffb347, 0, .8), iris: coat(0xff5a1e, 0, .9), pupil: coat(0x1a0c08, 0, 0), fur: [coat(0xb9b0ab, 0, .05), coat(0xd8d0c8, 0, .08)],
    over: (wing, side, left, up, wide, slope) => {
      // Two holes burnt in it, and sparks still going along its edge.
      for (const [far, off, r] of [[-.12, 7.4, 3.4], [.14, -8.4, 2.7]] as const) {
        const x = left + side * wide * far * cos(slope) - off * sin(slope), y = up + side * wide * far * sin(slope) + off * cos(slope);
        wing.ball(coat(0xff7a2c, 0, .75), x, y, 3.4, r + 1, r * .8 + 1, 1); wing.ball(coat(0x1a0c08, 0, 0), x, y, 3.8, r, r * .8, 1);
      }
      sewn(wing, coat(0xffd27a, 0, 1), left, up, wide - 3, 15, slope, 9, 1.5);
    },
  }),
};

/** Every figure of the acts, by kind: the key behind `enemy/` and `beast_` (`a2_clerk`, `third_chair`). */
const FIGURES: Readonly<Record<string, Build>> = {
  ...ACT_ONE_FIGURES, ...ACT_TWO_FIGURES, ...LAB_FOUR_FIGURES, ...ACT_THREE_FIGURES,
  // The figure pass (2026-12-21; BRIEF 5.69): the bosses, SCP-3125's things and the famous SCPs.
  ...GREY_MAN_FIGURES, ...O5_FIGURES, ...DOORMAN_FIGURES, ...SCP_3125_FIGURES,
  ...ACT_ONE_ELITES, ...ACT_TWO_ELITES, ...ACT_THREE_ELITES,
  ...OLD_THINGS,
  ...SCP_939_FIGURE,
  ...SCP_2006_FIGURE,
  ...SCP_1471_FIGURE,
  ...SCP_3199_FIGURE,
  ...SIDE_DOOR_FIGURE,
  // The Mobile Task Forces (2026-12-24).
  ...MTF_FIGURES,
};

/** SCP-2317, which has a builder of its own: it has no feet, and stands in its cage as the page says (chains-now.ts). */
const HUGE = 'a3_scp_2317';

/**
 * The kind of figure a key stands as, its key behind `enemy/` and `beast_` (through the first cast's names), or null
 * where the cast has no figure of its own for it and builds the stand-in.
 */
export function castKind(key: string): string | null {
  const id = unstanced(key)[0].replace(/^enemy\//, '').replace(/^beast_/, '');
  const kind = FIRST_NAMES[id] ?? id;
  return FIGURES[kind] !== undefined || FIRST.has(kind) || kind === HUGE ? kind : null;
}

/**
 * A figure as the shell draws it. The Beast plays his cards' acts too (hero.ts), and a thing its own rule's
 * (foe-acts.ts): `plays` says which, and `animate` returns how far a figure has gone from its place, across and up in its
 * heights.
 */
export type Figure = {
  readonly root: THREE.Group;
  readonly animate: (time: number, attack: number, hit: number, act?: Act | null, told?: Told | null, room?: Room) => void | readonly [across: number, up: number];
  readonly plays?: (name: string) => boolean | 'goes';
  /** Whether the Beast is afraid from here on (hero.ts `rest`): told by the fight's stage alone (theatre.tsx), so no picture of him is. */
  readonly fears?: (is: boolean) => void;
  /** What the Beast does for having won, for as long as the picture he won in stands behind a page (acts.ts `WON`), or null: told by the fight's stage alone. */
  readonly wins?: (so: Won | typeof SITS | null) => void;
  /** Whether he keeps his eyes on what stands still for it, to his right (2026-12-23; SCP-173): told by the fight's stage alone. */
  readonly watches?: (is: boolean) => void;
  /** Stands another way without being built again: the shell asks as its key changes (cinema/scene.tsx `Cast`). */
  readonly becomes?: (key: string) => boolean;
  /** Looks into the lens (the shell's cinema/sight.ts): only he does. */
  readonly sees?: (at: Sight) => void;
  /** How far it looks into the lens, 0 to 1 (the shell's cinema/scene.tsx `Cast`). */
  readonly lens?: (held: number) => void;
  /** Stands the Beast in a stance of a picture's own (hero.ts `poses`): only he does. */
  readonly poses?: Hero['poses'];
  /** Whether his bodies are here by now where his picture stands, or finer ones than he stands in, and what that waits for (the shell's cinema/scene.tsx `Cast`): only he does. */
  readonly stale?: () => boolean;
  readonly comes?: Promise<unknown>;
  /** What the run and whoever plays have the line in him go by (body/man.ts), once he is out of the paintings: only he does. */
  readonly runs?: (so: Partial<Runs>) => void;
  /** The middle of his head, where that is not the drawn one's, and him as a shape in one colour (body/man.ts). */
  readonly face?: THREE.Object3D;
  readonly shades?: Man['shades'];
};

/** The start of a head that finds the lens, over the ms since: thrown up in a frame or three, and down again to stay. */
const startOf = (ms: number): number => (ms < 70 ? ms / 70 : Math.max(0, 1 - (ms - 70) / 260) ** 2);
/** How far a start throws a head back, and the body under it, in radians. */
const STARTS = { head: .34, body: .07 } as const;

/** How long the Beast looks elsewhere once he takes his eyes off what stood still for them, in seconds. */
const LOOKS_AWAY = 1.3;

/** For a turn as it is worked out, and the way across a head. */
const TURN = new THREE.Quaternion(), ACROSS = new THREE.Vector3(1, 0, 0);

/** Since when one built behind a shut door has been behind it, in the stage's seconds: a page opened on it does not see it shut. */
const STOOD = -10;

/**
 * How the stage plays a thing's own act. One made where it stands leaves the step out and the lunge to the stage. Regression
 * (2026-12-23): every act went by itself, so a blow that began under one never crossed to him. SCP-106 sinks with his card
 * as the turn ends, and hit him from his place across the room; so did a thing another's rule had just made start back.
 */
function foePlays(name: string): boolean | "goes" {
  if (name === FLEES || name === BURSTS) return true;
  const act = foeActOf(name);
  return act === null ? false : act.aim === "none" ? true : "goes";
}

/** The act that a picture which stands has him at the end of. */
const stays = (so: Won | typeof SITS): string => (so === SITS ? FALLS : WON[so]);

/** Whether the last of him that was built was his picture: whoever comes after it begins as it stands. */
let stoodStill = false;

/** `close`: the Beast's raised hand held in by his head, for a stage with no room beside him; every other figure as it is. */
export function makeCast(key: string, close = false): Figure {
  const kind = castKind(key) ?? 'stand_in';
  if (kind === HUGE) return makeGiant(key, null);
  const root = new THREE.Group(), rig = new THREE.Group();
  root.name = key;
  root.add(rig);
  const pieces: Piece[] = [], motions: Motion[] = [];
  // The ways it stands, and those it is leaving: since when, in the stage's seconds, and how far into each it was then. Its
  // rule and its next move may each hold it, so one goes on as the other changes.
  type Way = { on: boolean; since: number | null; from: number };
  const ways = new Map<Stance, Way>(unstanced(key)[1].map(so => [so, { on: true, since: stoodSo(so) ? STOOD : null, from: 0 }]));
  /** How far into one of them it is, 0 to 1. Held still, all of it or none. */
  const into = ({ on, since, from }: Way, time: number): number => {
    const k = time === 0 || since === null ? 1 : min(1, (time - since) / .35);
    return from + (Number(on) - from) * k;
  };
  // How far it is into a blow: whichever way it stood, it strikes out of that, and goes back to it.
  let blow = 0;
  /** How afraid he is by now and is to be, 0 to 1. */
  let fear = 0, feared = 0;
  /** How far his eyes are on what he keeps still, 0 to 1, whether they are to be, and since when he has looked away from it. */
  let gaze = 0, gazes = false, left: number | null = null;
  /** How far he has turned his head away from it, 0 to 1: at once, and back after a moment. */
  const away = (): number => { const t = left === null ? LOOKS_AWAY : last - left; return Math.max(0, min(1, t / .16, (LOOKS_AWAY - t) / .5)); };
  const its = bodyKind(kind), mood: { -readonly [K in keyof Mood]: Mood[K] } = { eyes: 1, down: 0, flees: 0, across: 0, seeks: 0, pale: 0, comes: null };
  let last = 0;
  // Its own idle's clock: a thing behind a door goes quite still (foe-bodies.ts `waits`), so it stops there, and goes on from there.
  let idle = 0;
  let measured = false;
  // Where the rig stands in the root, set once it is built and measured.
  const middle = new THREE.Vector3();
  const { material, flinch: pallor, charge } = gloss();
  function joint(parent: THREE.Group, left = 0, up = 0, depth = 0) {
    const part = new Piece();
    parent.add(part);
    part.position.set(left, up, depth);
    pieces.push(part);
    return part;
  }
  const body = joint(rig);
  const facing = kind === 'hero' ? 1 : -1;
  let turn = .4;
  let hero: Hero | null = null, man: Man | null = null;
  let ended: Act | null = null, won: Won | typeof SITS | null = null;
  let goes: Goes | null = null;
  // An arm that keeps its place in the room however its body turns, and how far off what it holds is, in its own heights.
  let still: THREE.Group | null = null, reach = heldAt(key) ?? 0, reached = reach;
  // Shut while it sleeps (asked for 2026-12-22; `STANCES.sleeps`). The card that wakes it snaps them open on the frame it
  // lands, wide with fright until he is off it and the flash of the hit is gone, or nobody sees it.
  const lids: Kit['lids'] = (open, shut) => {
    let slept = false, woke: number | null = null;
    shut.name = 'shut';
    motions.push(() => {
      const time = last;
      const sleeps = ways.get('sleeps')?.on === true;
      // A stage held still (time 0) has no moment to be wide in.
      if (slept && !sleeps) woke = time === 0 ? null : time;
      slept = sleeps;
      open.visible = !sleeps;
      shut.visible = sleeps;
      const wide = woke === null || sleeps ? 0 : 1 - THREE.MathUtils.smoothstep(time - woke, 1.5, 2);
      open.scale.set(1 + .16 * wide, 1 + .42 * wide, 1);
    });
  };
  /** What he sees (2026-12-23, as asked: into the lens, never after the pointer). */
  let sight = NOTHING;
  // How far it looks into the lens (2026-12-23): one that sleeps, hides or plays an act of its own takes no notice.
  let lens = 0, found: number | null = null;
  // The faces that turn to it, and how each stood before it did: a motion sets only the turns it is about.
  const faces: { readonly head: Piece; readonly own: THREE.Quaternion; readonly to: THREE.Quaternion }[] = [];
  const line: Kit['line'] = (parent, color, [left, up, depth], wide, thick = wide * .13) => {
    parent.cord(color, thick, [left - wide / 2, up + wide * .1, depth], [left, up - wide * .16, depth + wide * .08], [left + wide / 2, up + wide * .1, depth]);
  };
  function eyes(parent: Piece, up: number, depth: number, spread: number, size: number, angry = false, lid = slate) {
    // The pupils lie on a joint of their own: they look to the side it faces, and into the lens from the middle of the whites.
    const pair = joint(parent, 0, up, depth), pupils = joint(pair), shut = joint(parent, 0, up, depth), brows = joint(parent);
    for (const side of sides) {
      const left = side * spread;
      pair.ball(ink, left, 0, 0, size * 1.16, size * 1.19, size * .84);
      pair.ball(white, left, 0, size * .29, size, size * 1.06, size * .83);
      pupils.ball(ink, left + facing * size * .29, 0, size * 1.04, size * .43, size * .58, size * .25);
      pupils.ball(white, left + facing * size * .15, size * .24, size * 1.29, size * .16);
      shut.ball(lid, left, 0, size * .3, size * 1.18, size * 1.2, size * 1.08);
      line(shut, ink, [left, -size * .22, size * 1.32], size * 1.7);
      if (!angry) continue;
      // Its frown goes up and over as it takes fright.
      const brow = joint(brows, left, up + size * .92, depth + size);
      brow.ball(ink, 0, 0, 0, size * 1.38, size * .34, 1, side * .36);
      motions.push(() => {
        const fright = min(1, Math.max(0, mood.eyes - 1) / .4);
        brow.position.y = up + size * (.92 + .7 * fright);
        brow.rotation.z = -side * .85 * fright;
      });
    }
    lids(pair, shut);
    motions.push((time, attack, hit) => {
      pupils.position.x = -facing * size * ((1 - gaze) * (.29 * (hero === null ? lens : Math.max(sight.lens, hero.lens())) + .7 * Math.max(sight.away, away())) - .26 * gaze);
      brows.visible = pair.visible;
      // Snapped open (`lids`), they neither blink nor squint; nor do his on what moves when he does.
      if (pair.scale.y <= 1) pair.scale.y = ((1 - .95 * (1 - gaze) * Math.max(0, sin(time * 1.64)) ** 130) * (1 - .9 * hit) + attack * .15) * mood.eyes;
      pair.scale.x = Math.max(pair.scale.x, 1 + .5 * Math.max(0, mood.eyes - 1));
    });
    return pair;
  }

  function hand(parent: Piece, at: Point, size: number, color: number, side: number, count = 4, dust = false) {
    const palm = joint(parent, ...at);
    palm.scale.setScalar(size);
    palm.ball(color, 0, 1, 0, 8, 9, 5);
    palm.ball(color === plum ? lilac : color, 0, 1, 2, 6.7, 7.4, 3.7);
    const thin = count === 5;
    for (let index = 0; index < count - 1; index++) {
      const spread = index - (count - 2) / 2;
      const left = spread * (thin ? 4.1 : 5.2), high = (thin ? 24 : 18) - 2 * spread ** 2;
      const tip = left * 1.44;
      palm.cord(color, thin ? 1.85 : 2.6, [left, 5, 0], [left * 1.34, high * .69, 0], [tip, high, 2]);
      palm.ball(dust ? chalk : color, tip, high, 2, thin ? 1.87 : 2.65);
      palm.ball(dust ? 0xff96db : color === plum ? lilac : steel, tip, high + .24, thin ? 3.7 : 4.4, thin ? 1.1 : 1.6, 1.5, .45);
    }
    palm.ball(color, side * 8, 5, 2, 3.3, 7.3, 3.3, -side * .76);
    palm.ball(dust ? chalk : color, side * 11, 8, 2, 3);
    return palm;
  }

  const wears: Kit['wears'] = so => {
    const way = ways.get(so);
    return !measured || way === undefined ? 0 : into(way, last);
  };
  const stands: Kit['stands'] = (so, time) => wears(so, time) * (1 - blow);
  const build = FIGURES[kind];
  if (build !== undefined) {
    const face: Kit['face'] = (head, aside = 0) => { faces.push({ head, own: head.quaternion.clone(), to: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), aside) }); };
    const kit: Kit = { body, joint, eyes, face, lids, line, hand, move: motion => { motions.push(motion); }, goes: way => { goes = way; }, stands, wears, mood, turn: value => { turn = value; }, facing };
    build(kit);
  } else if (kind === 'hero') {
    turn = .35;
    rig.removeFromParent();
    const mover = new THREE.Group();
    root.add(mover.add(rig));
    hero = buildHero({ body, joint, hand, eyes, sight: () => sight, root, mover, close, finish: piece => { piece.finish(material); }, fear: () => fear, gaze: () => gaze, away });
    motions.push(hero.rest);
  } else if (kind === 'hall_moth') {
    turn = .28;
    const worn = COATS[coatOf(key)](), [fur, breast] = worn.fur, dull = coat(0x14202c, 0, 0);
    body.ball(fur, 0, -7, -3, 16, 26, 17);
    body.ball(breast, 0, 12, 5, 19, 17, 17);
    for (let index = -4; index <= 4; index++) {
      body.tuft(index % 2 ? fur : breast, index * 4, -4 + index ** 2 * .33, 14 - index ** 2 * .46, 6, 15, PI + index * .23);
    }
    const eye = joint(body, 0, 13, 19), shut = joint(body, 0, 13, 19);
    lids(eye, shut);
    for (const side of sides) {
      const wing = joint(body, side * 10, 4, -5);
      for (const upper of [false, true]) {
        const left = side * (upper ? 25 : 22), up = upper ? 14 : -13;
        const slope = side * (upper ? .63 : -.65), radius = upper ? 34 : 25;
        wing.ball(worn.edge, left, up, 0, radius, 18, 3, slope);
        wing.ball(worn.wing, left, up, 1, radius - 2, 16, 3, slope);
        worn.over?.(wing, side, left, up, radius, slope, upper);
        for (let index = -2; index <= 2; index++) {
          const angle = slope * side + index * .21;
          wing.ball(worn.vein, left + side * 7 * cos(angle), up + 7 * sin(angle), 3.5, 15, .74, .6, angle * side);
        }
        const spot = left + side * 10, high = up + (upper ? 6 : -6);
        wing.ball(worn.white, spot, high, 4, upper ? 12 : 6, upper ? 12 : 6, 1);
        wing.ball(worn.iris, spot - 1, high, 5, upper ? 8.6 : 4.2, upper ? 8.6 : 4.2, 1);
        wing.ball(worn.pupil, spot - (upper ? 1.8 : 1), high, 6, upper ? 5 : 2.2, upper ? 5.4 : 2.4, 1);
      }
      const feeler = joint(body, side * 6, 25, 4);
      feeler.cord(navy, 1, [0, 0, 0], [side * 6, 16, 0], [side * 23, 25, 0]);
      for (let index = 0; index < 8; index++) {
        feeler.tuft(slate, side * (5 + index * 2.35), 15 + index * 1.35, 0, 1.5, 13 - index, -side * .25);
      }
      // Its own eyes are small and dull (2026-12-22): the ones on its wings are what looks at him.
      eye.ball(dull, side * 10.5, -1, -1, 5, 5.8, 4.6);
      shut.ball(white, side * 10.5, -1, -1, 5.6, 6.4, 5.4);
      line(shut, ink, [side * 10.5, -2, 4.6], 8, 1.1);
      for (let index = 0; index < 3; index++) {
        const reach = 25 - index * 6, end = -27 - index * 7;
        body.cord(navy, 1.6, [side * 7, -6, 5], [side * reach, end + 9, 8], [side * (reach - 3), end, 10]);
        body.ball(slate, side * (reach - 3), end, 10, 2.3);
      }
      motions.push((time, attack, hit) => {
        const up = stands('spreads', time);
        // Behind a door they are shut down its sides.
        const { down } = mood, beat = (1 - up) * (1 - down);
        wing.rotation.y = side * (.18 + .52 * sin(time * 9) * beat - .77 * attack + .95 * down);
        wing.rotation.z = side * (.14 * cos(time * 9) * beat + .56 * hit + .72 * up - .85 * down);
        feeler.rotation.z = side * (.15 * sin(time * 5) * (1 - down) - .4 * hit - .75 * down);
      });
    }
  } else if (kind === 'office_chair') {
    turn = .65;
    for (let index = 0; index < 5; index++) {
      const angle = index * PI * .4;
      const left = 30 * sin(angle), depth = 30 * cos(angle);
      body.cord(navy, 3, [0, -34, 0], [left * .65, -35, depth * .65], [left, -39, depth]);
      body.ball(ink, left, -43, depth, 5.5);
      body.ball(steel, left, -43, depth + 4, 3, 3, 1.8);
      body.ball(navy, left, -43, depth + 6, 1.5);
    }
    body.cord(steel, 4, [0, -35, 0], [0, -12, 0]);
    body.cord(navy, 6, [0, -36, 0], [0, -26, 0]);
    const seat = joint(body, 0, -15);
    seat.box(ink, 0, -3, 0, 46, 8, 44);
    seat.box(slate, 0, 1, 0, 49, 12, 48);
    seat.ball(0x5982a5, 0, 5, 1, 25, 6, 24);
    seat.box(navy, 0, 33, -19, 52, 60, 12);
    seat.box(slate, 0, 33, -14, 47, 56, 14);
    seat.box(0x5982a5, 0, 46, -9, 45, 25, 10);
    // No face (2026-12-22, the coordinator: "A THING is never the joke"): the cushion is pressed in as if somebody sat in
    // it, their back and the back of their head are worn into the rest, and it is always turned to him.
    const worn = coat(0x41668c, .02, .02), dent = coat(0x2f5273, .02, .01);
    seat.ball(worn, 0, 47, -5.2, 12.5, 10, 2.6);
    seat.ball(worn, 0, 24, -7.6, 18.5, 17, 2.6);
    seat.ball(dent, 0, 21, -6.6, 13, 12, 2.2);
    for (const side of sides) {
      seat.ball(worn, side * 9.5, 9.6, 6, 8.4, 2.2, 15);
      seat.ball(dent, side * 9.5, 10.4, 7, 5.6, 1.7, 11.5);
    }
    for (const side of sides) {
      seat.cord(steel, 2.6, [side * 18, -3, 2], [side * 28, 2, 3], [side * 28, 20, 3]);
      seat.box(ink, side * 28, 20, 2, 9, 6, 33);
      seat.box(steel, side * 28, 21, 18, 6, 2, 2);
      seat.ball(navy, side * 16, 22, -7, 5, 12, 4);
      for (let index = 0; index < 5; index++) seat.ball(steel, side * 21, 13 + index * 4, -7, .8);
    }
    motions.push((time, attack, hit) => {
      seat.rotation.y = .39 * attack;
      seat.rotation.x = attack * .74 - hit * .39;
      seat.position.y = -15 + .35 * sin(time * 1.1) - 8 * attack;
    });
  } else if (kind === 'rat_swarm') {
    turn = .22;
    // A heap with no order to it, big and small, over and under one another, every nose to him (2026-12-22).
    const small = coat(0x0c1119, 0, 0), dun = 0x4a5468, pale = 0x8b93a4;
    const lie = [[-40, -28, 14, 1, .05], [-6, -30, 20, .86, -.12], [31, -29, 13, 1.04, .1], [-21, -9, 3, 1.08, .3], [13, -11, 8, .8, -.24], [38, -8, -4, .92, .2], [-2, 9, -6, 1.02, .12], [22, 13, -13, .74, -.34], [-33, 6, -12, .7, .42]] as const;
    lie.forEach(([left, up, deep, size, lean], index) => {
      const rat = joint(body, left, up, deep);
      rat.scale.setScalar(size);
      const fur = [slate, dun, 0x758aa7][index % 3]!;
      rat.ball(fur, 3, 0, 0, 20, 13, 12, .13);
      rat.ball(pale, -3, -4, 5, 14, 9, 8);
      rat.tuft(fur, -12, 0, 8, 11, 34, 1.75);
      rat.ball(ink, -31, -4, 10, 2.4);
      rat.ball(fur, -6, 10, 12, 5, 6, 2.6);
      const eye = joint(rat, -17, 2, 15.6), shut = joint(rat, -17, 2, 15.6);
      eye.ball(small, 0, 0, 0, 2.5);
      line(shut, ink, [0, 0, 1.6], 6);
      lids(eye, shut);
      for (const side of sides) {
        rat.ball(lilac, side * 10, -12, 7, 5, 2.4, 3.4);
        rat.cord(pale, .38, [-23, -3, 15], [-32, -3 + side * 4, 18]);
      }
      rat.cord(0x8d7492, 1.7, [17, 0, -1], [30, 2, -2], [37, 13 - index * 3, -3], [47, 9 - index * 2, -3], [52, 4, -3]);
      motions.push((time, attack, hit) => {
        // Not one of them moves, and then they all do at once, a finger's breadth, and are still again.
        const stir = Math.max(0, sin(time * .95)) ** 10 * sin(time * 31 + index * 2.1);
        // Before a bite they are up on one another in a heap.
        const heap = stands('heaps', time);
        rat.position.y = up + stir * (1 - heap) + attack * (index % 3) * 5 + (up + 30) * .28 * heap;
        rat.position.x = left * (1 - .5 * heap) - attack * (index % 2 ? 16 : 6) + 1.4 * stir;
        rat.rotation.z = lean + .05 * stir - hit * .36 + attack * .2 - .42 * heap;
      });
    });
  } else if (kind === 'drain_hands') {
    turn = .19;
    body.ball(ink, 0, -37, 0, 31, 6, 29);
    body.ring(steel, 0, -36, 0, 30, 3.6, 1.29);
    body.ring(navy, 0, -39, 0, 31, 2.6, 1.29);
    body.ring(slate, 30, -25, -15, 24, 3, .83);
    for (let index = -3; index <= 3; index++) {
      const span = Math.sqrt(24 ** 2 - (index * 6) ** 2);
      body.cord(steel, 1.5, [30 + index * 6, -25 - span * .67, -15 - span * .74], [30 + index * 6, -25 + span * .67, -15 + span * .74]);
    }
    for (let index = 0; index < 4; index++) {
      const reach = (index - 1.5) * 19, height = [46, 70, 57, 39][index]!;
      const arm = joint(body, reach * .44, -36, index % 2 ? -5 : 7);
      const wet = index % 2 ? 0x608a98 : 0x83aeb6;
      arm.cord(wet, 4.4, [0, 0, 0], [reach * .54, height * .34, 2], [reach * .39, height * .68, 1], [reach, height, 4]);
      arm.ball(pool, reach * .43, height * .64, 5, .9, 3, 1);
      const palm = hand(arm, [reach, height, 4], .86, wet, index < 2 ? 1 : -1, 5);
      motions.push((time, attack, hit) => {
        // Behind a door they are up straight, side by side, their palms to him.
        const { down } = mood;
        // The last of them is the one that lies along the floor.
        const given = index === 3 ? 1 - .99 * stands('holds', time) : 1;
        arm.scale.x = arm.scale.z = given;
        arm.rotation.z = sin(time * 2.4 + index) * .12 * (1 - down) + (.71 + index * .16) * attack - hit * .32;
        arm.scale.y = given * (1 - hit * (index % 2 ? .51 : .24));
        palm.rotation.z = (.39 + cos(time * 2 + index) * .23) * (1 - down) + .51 * attack;
        palm.rotation.x = attack * 1.1 + hit * .72;
      });
    }
    // While it is loose one arm lies along the floor to the foot of the next one behind it, and has hold of it
    // (mechanics/cage/foes/hands.ts; 2026-12-23): longer or shorter as that one stands, and let go as the Hands go in.
    still = new THREE.Group();
    root.add(still);
    const wet = 0x83aeb6, lies = joint(still, 6, -31, 16), sleeve = joint(lies), fist = joint(lies);
    sleeve.cord(wet, 4.6, [0, 0, 0], [16, 8, 4], [46, -5, 8], [78, -7, 8], [100, -4, 8]);
    fist.ball(wet, -3, -4, 8, 8, 8.5, 6);
    for (let index = 0; index < 4; index++) {
      const up = 3.4 - index * 4.6, out = 13 - .9 * (index - 1.2) ** 2;
      fist.cord(wet, 2.7, [-1, up, 11], [out * .55, up + .6, 15.5], [out, up, 13.5]);
      fist.ball(wet, out, up, 13.5, 2.8);
      fist.ball(steel, out + .6, up + .2, 15.4, 2.1, 1.5, 1);
    }
    fist.cord(wet, 2.8, [-4, 2, 7], [0, 10, 4], [7, 12, 0]);
    motions.push((time) => {
      const held = stands('holds', time);
      lies.visible = held > .02;
      const long = Math.max(1, reached / rig.scale.x - 6) * held;
      sleeve.scale.x = long / 100;
      sleeve.scale.y = .4 + .6 * held;
      fist.position.set(long, .5 * sin(time * 2.1), 0);
      fist.rotation.z = .05 * sin(time * 2.1);
    });
  } else if (kind === 'office_guard') {
    const skin = 0xffc699;
    for (const side of sides) {
      body.ball(navy, side * 10, -28, 0, 8, 16, 9, side * .17);
      body.box(ink, side * 12, -43, 4, 17, 11, 24);
      body.box(steel, side * 12, -39, 6, 16, 7, 19);
    }
    body.box(slate, 0, -2, 0, 38, 36, 25);
    body.box(navy, 0, -15, 0, 40, 8, 26);
    body.box(steel, 0, -15, 14, 10, 7, 3);
    body.box(ink, 0, -15, 16, 6, 3, 1);
    body.box(cream, 10, 6, 13, 10, 6, 2);
    body.box(pool, 10, 6, 14, 8, 2, 1);
    const head = joint(body, 0, 23, 3);
    head.box(skin, 0, 0, 0, 28, 26, 25);
    // Running, he has his cap in his hand, and his hair on end.
    const cap = joint(body, 0, 23, 3);
    cap.ball(slate, 0, 12, 0, 19, 14, 17);
    cap.ring(navy, 0, 10, 0, 18, 2, PI / 2);
    cap.box(0x66afb9, 0, 14, 14, 32, 9, 5);
    cap.box(pool, -7, 15, 17, 13, 1.5, 1, .1);
    const hair = joint(head, 0, 10, 0);
    for (let lock = -3; lock <= 3; lock++) hair.cord(ink, 1.7, [lock * 3.6, -3, 0], [lock * 4.4, 5, 0], [lock * 5.6, 13 - Math.abs(lock) * 1.5, 0]);
    head.ball(skin, 0, -2, 13, 3.8, 3.3, 4);
    head.ball(ink, 0, -9, 12, 4, 1.4, 1);
    eyes(head, 3, 12, 6, 3.7, true, 0xf0ae7f);
    const net = joint(body, -9, -3, 23);
    net.cord(steel, 1.8, [24, -24, 0], [-33, 32, 0]);
    net.ring(navy, -44, 43, 0, 17, 2);
    for (let index = -3; index <= 3; index++) {
      const span = Math.sqrt(17 ** 2 - (index * 5) ** 2);
      net.cord(0x7fa79f, .53, [-44 - span, 43 + index * 5, 0], [-38, 43 + index * 5, -12 + index ** 2], [-44 + span, 43 + index * 5, 0]);
      net.cord(0x7fa79f, .53, [-44 + index * 5, 43 - span, 0], [-38 + index * 5, 43, -12 + index ** 2], [-44 + index * 5, 43 + span, 0]);
    }
    motions.push((time, attack, hit) => {
      const back = stands('cocks', time);
      // Behind a door his net hangs to the floor and his head over it.
      const { down } = mood;
      net.rotation.z = .04 * sin(time * 3) * (1 - back) + .87 * attack - .25 * hit - 1.65 * back + 1.25 * down;
      net.position.set(-9 + 14 * back + 6 * down, -3 + 12 * back - 9 * down, 23);
      head.rotation.z = -.07 * sin(time * 2) * (1 - back) - .35 * hit + .12 * back + .2 * down;
      head.rotation.x = .38 * down;
      head.position.y = 23 - 3 * down;
      const { flees } = mood;
      hair.visible = flees > .05;
      hair.scale.y = .3 + .7 * flees;
      net.rotation.z -= 1.5 * flees;
      cap.position.set(-32 * flees, head.position.y + (17 + 5 * sin(time * 34)) * flees, 3 + 14 * flees);
      cap.rotation.set(head.rotation.x, 0, head.rotation.z * (1 - flees) + (.7 + .3 * sin(time * 34)) * flees);
    });
    for (const side of sides) {
      head.ball(navy, side * 16, 6, 1, 4, 7, 6);
      head.ball(ink, side * 4, -5, 14, 5.3, 2.4, 2, -side * .31);
      body.ball(slate, side * 19, 5, 0, 8, 11, 10);
      body.box(steel, side * 18, 14, 1, 11, 4, 15);
      const grip = side * 12;
      const palm = joint(body, grip, -grip);
      palm.ball(skin, 0, 0, 0, 6.7);
      for (let finger = -1; finger <= 1; finger++) palm.ball(skin, finger * 3, 0, 5, 1.7, 4, 2, .37);
      const sleeve = joint(body, side * 19, 6, 1);
      sleeve.cord(slate, 5.8, [0, 0, 0], [0, -6, 12], [0, 0, 24]);
      sleeve.ball(navy, 0, -2, 22, 6.3, 6.3, 2.4);
      const forward = new THREE.Vector3(0, 0, 1), target = new THREE.Vector3(), brim = new THREE.Vector3();
      motions.push(() => {
        target.set(grip, -grip, 0).applyQuaternion(net.quaternion).add(net.position);
        if (side < 0) target.lerp(brim.copy(cap.position).setY(cap.position.y + 6), mood.flees);
        palm.position.copy(target);
        palm.quaternion.copy(net.quaternion);
        target.sub(sleeve.position);
        sleeve.scale.z = target.length() / 24;
        sleeve.quaternion.setFromUnitVectors(forward, target.normalize());
      });
    }
  } else if (kind === 'hall_monitor') {
    const coat = 0xbccbd4;
    body.shape(coat, new THREE.CylinderGeometry(12, 18, 68, 24), 0, -10, 0);
    body.ring(navy, 0, -43, 0, 18, 1.2, PI / 2);
    body.ball(coat, 0, 22, 0, 13, 7, 12);
    body.box(teal, 1, 4, 14, 8, 48, 3, .47);
    body.box(pool, 1, 4, 16, 5, 48, 1, .47);
    body.ring(navy, 7, -7, 17, 4, 1.2);
    body.ball(cream, 7, -7, 17, 3.6, 3.6, 1.3);
    const mask = joint(body, 0, 34, 2);
    mask.ball(white, 0, 0, 0, 11, 15, 10);
    mask.ball(slate, 0, 12, 0, 16, 7, 14, -.11);
    mask.ring(navy, 0, 9, 0, 12, 2, PI / 2);
    mask.ball(ink, 0, 8, 8, 14, 2, 12);
    mask.ball(steel, 0, 13, 14, 3.6, 4, 1);
    for (const side of sides) {
      mask.ball(ink, side * 4.4, 0, 9, 2.3, 4.6, 1.4);
      mask.ball(pool, side * 4.4 - .6, 1, 10.4, .9);
      body.ball(navy, side * 10, -45, 5, 8, 4, 14);
      const arm = joint(body, side * 11, 21, 1);
      arm.cord(coat, 4.3, [0, 0, 0], [side * 8, -16, 3], [side * 9, -39, 6]);
      arm.ring(navy, side * 9, -36, 6, 4.5, 1.3, PI / 2);
      const palm = hand(arm, [side * 9, -42, 6], .59, white, side, 5);
      motions.push((time, attack, hit) => {
        arm.rotation.z = side * ((side < 0 ? .62 : .07) + .09 * sin(time * 2) + .45 * attack + hit * .4);
        arm.rotation.x = -attack * .9;
        palm.rotation.z = PI + .09 * sin(time * 2.2) + attack * .68;
      });
    }
    motions.push((time, attack) => { mask.rotation.z = .19 * sin(time * 1.7) + .46 * attack; });
  } else if (kind === 'thousand_eyes') {
    const hide = 0xe7f2ee, iris = emerald;
    const mass = joint(body);
    mass.ball(hide, 0, 0, 0, 22, 49, 21);
    for (let index = 0; index < 11; index++) {
      const angle = index * PI * 2 / 11;
      mass.ball(hide, sin(angle) * 17, -29, cos(angle) * 16, 7, 20, 7, sin(angle) * .3);
    }
    for (let row = -3; row <= 3; row++) {
      const height = row * 11, radius = row < -1 ? 22 : 21 * Math.sqrt(1 - (height / 49) ** 2);
      const lids = joint(mass, 0, height, 0);
      for (let index = -2; index <= 2; index++) {
        const angle = (index + row % 2 * .45) * .56;
        const left = sin(angle) * radius, depth = cos(angle) * radius;
        const size = 4.5 + .63 * cos(index * 2 + row);
        mass.ball(iris, left, height, depth, size + .6, 4.6, 3.4);
        mass.cord(ink, .6, [left - size, height, depth + 2], [left, height - 1.7, depth + 3.4], [left + size, height, depth + 2]);
        for (const lash of [-1, 0, 1]) {
          mass.cord(ink, .42, [left + lash * 2, height - 1, depth + 3.5], [left + lash * 3, height - 3.5, depth + 3.4]);
        }
        lids.ball(white, left, 0, depth + 3.2, size, 3.7, 1.8);
        lids.ball(iris, left - .85, 0, depth + 5, 2.2, 2.6, .75);
        lids.ball(ink, left - 1.1, 0, depth + 5.7, 1.2, 1.8, .4);
        lids.ball(white, left - 1.6, .9, depth + 6, .5);
      }
      motions.push((time, attack, hit) => {
        const open = Math.min(1, attack * (1.4 + row * .13));
        lids.scale.y = .02 + open * (1 - .95 * hit);
        lids.visible = open > .06;
      });
    }
    for (const side of sides) {
      const arm = joint(mass, side * 18, 21, 0);
      arm.cord(hide, 3, [0, 0, 0], [side * 10, -16, 0], [side * 9, -36, 3], [side * 12, -48, 5]);
      const palm = hand(arm, [side * 12, -50, 5], .58, hide, side, 5);
      palm.rotation.z = PI;
      motions.push((time, attack, hit) => {
        arm.rotation.z = side * (.06 * sin(time * 3) + .76 * attack + .32 * hit);
        arm.rotation.x = -1.27 * attack;
      });
    }
    motions.push((time, attack, hit) => {
      mass.rotation.z = -.09 + .05 * sin(time * 1.4) + .2 * attack;
      mass.scale.set(1, 1 - .12 * hit, 1);
    });
  } else if (kind === 'boss_1') {
    const bone = 0xf2e5c7;
    turn = .55;
    const hump = joint(body, 0, -19, 0);
    hump.ball(bone, 0, 30, -7, 36, 40, 33);
    hump.ball(bone, 0, 12, 3, 30, 25, 25);
    const head = joint(hump, 0, 29, 29);
    head.ball(bone, 0, 0, 0, 16, 17, 15);
    eyes(head, 1, 14, 6, 3.6);
    head.ball(0x775f78, 0, -7, 14, 2.7, 3.6, 1);
    for (const side of sides) {
      head.ball(0xb5a692, side * 6, 6, 14, 5, 1, 1, -.34 * side);
      body.ball(bone, side * 17, -31, 0, 12, 19, 13, side * .22);
      body.ball(blue, side * 19, -45, 5, 15, 8, 19);
      for (const toe of [-1, 0, 1]) body.ball(blue, side * 19 + toe * 7, -47, 20 - toe ** 2 * 2, 4.6, 5, 7);
      const arm = joint(hump, side * 27, 34, 4);
      arm.ball(bone, side * 6, -7, 0, 17, 23, 18, side * .34);
      arm.cord(bone, 12, [side * 6, -7, 0], [side * 15, -17, 6], [side * 16, -31, 13]);
      const elbow = joint(arm, side * 16, -28, 12);
      elbow.ball(blue, 0, -10, 0, 12, 21, 13);
      const palm = hand(elbow, [0, -26, 0], 1.43, blue, -side);
      motions.push((time, attack, hit) => {
        elbow.scale.y = side < 0 ? .71 + .29 * attack : 1;
        arm.rotation.x = side > 0 ? -.42 - .96 * attack : -.16 - .91 * attack;
        arm.rotation.z = side * (.06 * sin(time * 2 + side) + .47 * hit);
        elbow.rotation.z = side > 0 ? -2.06 + 1.7 * attack : .12 + .67 * attack;
        elbow.rotation.x = -.22 - .57 * attack;
        palm.rotation.z = PI + side * (.24 + .17 * sin(time * 2.8));
        palm.rotation.x = attack * 1.12;
      });
    }
    motions.push((time, attack, hit) => {
      hump.rotation.x = .14 + .035 * sin(time * 2) - attack * .29;
      hump.rotation.z = .12 * attack - .22 * hit;
      hump.scale.y = 1 + .17 * attack - .15 * hit;
      head.position.y = 29 + 1.4 * cos(time * 2) + 9 * attack;
      head.rotation.z = -.11 + .06 * sin(time * 2);
    });
  } else {
    // The stand-in, for a key the cast has no figure for: a plain grey sack with two eyes, nobody's look.
    body.ball(0x9aa7b4, 0, 0, 0, 24, 30, 22);
    eyes(body, 10, 18, 7, 4);
    motions.push((time, attack, hit) => { body.scale.y = 1 + .03 * sin(time * 2) + .1 * attack - .1 * hit; });
  }
  for (const piece of pieces) piece.finish(material);
  // A hard shadow on the floor under one that leaves it: the stage's own is a soft one, lost on a dark floor.
  const under = goes === null ? null : new THREE.Mesh(new THREE.CircleGeometry(.5, 40).scale(1.05, .2, 1), new THREE.MeshBasicMaterial({ color: 0x03050d, transparent: true, opacity: 0, depthWrite: false }));
  if (under !== null) root.add(under.translateY(-.49).translateZ(-.5));
  const animate: Figure['animate'] = (time, attack, power, act = null, told = null, room) => {
    fear = time === 0 ? feared : fear + Math.max(-1, min(1, feared - fear)) * min(1, Math.max(0, time - last) / .35);
    gaze = time === 0 ? Number(gazes) : gaze + Math.max(-1, min(1, Number(gazes) - gaze)) * min(1, Math.max(0, time - last) / .12);
    const struck = told?.struck ?? null, walked = told?.walked ?? null;
    // What a thing's own rule has it do, its limbs its own blow's and its body wherever the act takes it.
    const own = hero === null && act !== null ? foeActOf(act.name) : null;
    if (time !== 0) for (const [so, way] of ways) {
      way.since ??= time;
      if (!way.on && into(way, time) === 0) ways.delete(so);
    }
    const stood = own !== null && act !== null ? own.at(act.at * own.ms, act.to, act.blows) : !measured ? null : standing([...ways].map(([so, way]) => ({ so, on: way.on, into: into(way, time), ms: time === 0 ? 1000 : (time - way.since! + .35 * way.from) * 1000 })), attack, its);
    // What a blow does to its body, over how it stood; in an act of its own only its limbs are thrown.
    const flinch = hero !== null || struck === null ? null : flinchOf(its, struck.ms, struck.hard);
    const thrown = flinch === null || struck === null || own !== null ? stood : both(stood ?? { attack }, flinch, struck.toward);
    const way = walked === null || walked.ms >= walked.of + SETTLES ? null : act?.name === FLEES ? BODIES[its].runs : act?.name === BURSTS ? BODIES[its].bursts : null;
    const pose = way === null || walked === null ? thrown : both(thrown ?? { attack }, way(walked.ms, walked.of), 1);
    const hit = struck === null || hero !== null ? power : flinch?.hit ?? 0;
    // One that plays an act of its own is not leaned into the shell's blow as well (hero.ts).
    const leant = own !== null ? min(1, pose?.attack ?? 0) : hero?.plays(act) === true ? 0 : pose?.attack ?? attack;
    blow = own !== null ? Math.max(0, leant) : attack;
    reached = time === 0 ? reach : reached + (reach - reached) * min(1, Math.max(0, time - last) * 8);
    idle += (time - last) * (its === 'person' || its === 'trained' ? 1 : 1 - (pose?.down ?? 0));
    if (time === 0) idle = 0;
    last = time;
    mood.eyes = pose?.eyes ?? 1;
    mood.down = pose?.down ?? 0;
    mood.flees = pose?.flees ?? 0;
    mood.across = own === null ? 0 : pose?.across ?? 0;
    mood.seeks = pose?.seeks ?? 0;
    mood.comes = pose?.comes ?? null;
    mood.pale = struck === null || struck.flash ? paled(power, hero !== null) : 0;
    charge.value = Math.max(0, leant);
    pallor.value = mood.pale;
    // The lens is straight ahead of everyone: the cast is drawn without a vanishing point.
    if (lens === 0 || time === 0) found = null; else found ??= time;
    const starts = found === null ? 0 : startOf((time - found) * 1000);
    body.rotation.set(.1 * leant - STARTS.body * starts, facing * (1 - lens) * (turn + .04 * sin(idle * 1.7)), facing * (.15 * hit - .08 * leant));
    for (const { head, own } of faces) head.quaternion.copy(own);
    for (const motion of motions) motion(idle, leant, hit);
    for (const { head, own, to } of faces) {
      own.copy(head.quaternion);
      if (lens > 0) head.quaternion.slerp(head.parent!.getWorldQuaternion(TURN).invert().multiply(to), lens).multiply(TURN.setFromAxisAngle(ACROSS, -STARTS.head * starts));
    }
    if (hero !== null) {
      // The act a won fight ends in goes on for as long as its picture stands.
      if (act !== null) ended = act;
      else if (won !== null && (won !== SITS || man !== null)) act = { ...(ended?.name === stays(won) ? ended : { name: stays(won), began: -1, to: null, blows: { landed: 0, of: 0, next: 0 } }), at: 1 };
      man?.pales(mood.pale);
      return hero.act(time, act, room, { leans: hero.plays(act) ? 0 : attack, hit });
    }
    for (const [so, way] of ways) root.position.z -= farBack(so) * into(way, time);
    if (pose !== null) {
      // The shell finds the root as it was built every frame, and brings it home from wherever this leaves it.
      const [across, up] = middleOf(pose);
      root.position.x += across;
      root.position.y += up;
      root.rotation.y += pose.spin ?? 0;
      root.rotation.z += pose.tip ?? 0;
      root.scale.x *= pose.wide ?? 1;
      root.scale.z *= pose.wide ?? 1;
      root.scale.y *= pose.tall ?? 1;
    }
    if (still !== null) still.quaternion.copy(root.quaternion).invert();
    if (goes === null) return;
    const [across, up] = goes(time);
    rig.position.set(middle.x + across, middle.y + up, middle.z);
    if (under !== null) {
      under.position.x = across;
      under.material.opacity = min(1, up * 6);
    }
    return [across, up];
  };
  animate(0, 0, 0);
  // Measured where it was built, wherever it goes by itself.
  rig.position.set(0, 0, 0);
  // `setFromObject` reads a skinned mesh through the world matrix of its last whole update, so give it one first.
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(body, true);
  rig.scale.setScalar(1 / (bounds.max.y - bounds.min.y));
  bounds.getCenter(middle).multiplyScalar(-rig.scale.y);
  rig.position.copy(middle);
  if (still !== null) {
    still.scale.copy(rig.scale);
    still.position.copy(middle);
  }
  measured = true;
  // Out of the paintings (body/two.ts): he goes where the drawn one's joints go, and that one is unseen. Until his bodies are here it is his picture that does, and between two movements of his the stage builds him anew (the shell's `Cast.stale`).
  let waits: Pick<Figure, 'stale' | 'comes'> = {};
  if (hero !== null && hasBodies()) {
    const here = bodiesNow();
    man = here === null ? makeStill() : here.makes(here.files, stoodStill);
    stoodStill = here === null;
    root.add(man.root);
    root.updateMatrixWorld(true);
    hero.dress(man, { unit: rig.scale.x, across: rig.position.x });
    waits = { stale: () => bodiesNow() !== here };
    if (here === null) waits = { ...waits, comes: new Promise(done => { const stop = onBodies(() => { stop(); done(null); }); }) };
  }
  const becomes = (next: string): boolean => {
    const [figure, stances] = unstanced(next);
    if (figure !== unstanced(key)[0] || coatOf(next) !== coatOf(key)) return false;
    // Let go, the arm comes back from where it was.
    reach = heldAt(next) ?? reach;
    for (const so of new Set([...ways.keys(), ...stances])) {
      const way = ways.get(so), on = stances.includes(so);
      if (way?.on === on) continue;
      ways.set(so, { on, since: null, from: way === undefined ? 0 : into(way, last) });
    }
    return true;
  };
  const fears = (is: boolean) => { feared = is ? 1 : 0; };
  if (hero !== null) return { root, animate, becomes, plays: actGoes, sees: (at) => { sight = at; }, fears, wins: (so) => { won = so; }, watches: (is) => { if (gazes !== is) left = is || last === 0 ? null : last; gazes = is; }, poses: hero.poses, ...(man === null ? {} : { runs: man.runs, face: man.face, shades: man.shades }), ...waits };
  const looks = (held: number): void => { lens = ways.get('sleeps')?.on === true || mood.down > 0 ? 0 : held; };
  return { root, animate, becomes, lens: looks, plays: foePlays, fears };
}

// ---- the fallen (the T7 unit "look", round 10, 2026-12-15) --------------------------------------------------------------
//
// LN203 to LN208: people of the Site lying on a room's floor, `fallen/<role>` (client/shape.tsx `ART.fallen`). Built here
// in code as a stand-in until the 3D redo paints them (LN193; art/tables.ts lists them): one plain person on their back,
// head to the right, one arm flung out, in their role's clothes (a D-class's faded jumpsuit, a scientist's white coat, a
// soldier's slate-blue uniform and helmet), out cold with crosses for eyes and nothing of a wound. Still: no idle, no
// flinch. The eight figures above this section are Codex's cast at beast-v0.5 (LN367); the acts' are in act1.ts to act3.ts.

/** A lying figure's length in the units a standing rig is tall: the 2D stand-in's length over its height (client/art.tsx `fallen`). */
const FALLEN_LENGTH = 2.3;

const FALLEN_LOOK: Record<string, { coat: number; legs: number; hair: number | null; helmet: number | null }> = {
  dclass: { coat: 0x8fae94, legs: 0x8fae94, hair: grape, helmet: null },
  scientist: { coat: white, legs: slate, hair: 0x6f7f86, helmet: null },
  soldier: { coat: slate, legs: navy, hair: null, helmet: steel },
};

export function makeFallen(key: string): Figure {
  const look = FALLEN_LOOK[key.replace(/^fallen\//, '')] ?? FALLEN_LOOK['dclass']!;
  const root = new THREE.Group(), rig = new THREE.Group();
  root.name = key;
  root.add(rig);
  const { material } = gloss();
  const body = new Piece();
  rig.add(body);
  const skin = 0xffc699;
  // Lying along x on the floor (y up), the body's front up: head at the right, feet at the left, its width in depth.
  body.box(look.coat, 0, 9, 0, 44, 16, 34);
  if (look.coat === white) body.box(white, -28, 7, 0, 18, 12, 36);
  for (const side of sides) {
    body.box(look.legs, -44, 7, side * 8, 42, 12, 13);
    body.box(ink, -68, 11, side * 8, 7, 16, 14);
  }
  // One arm flung out over the head, the other along the side.
  body.box(look.coat, 18, 8, 20, 30, 10, 10, .5);
  body.ball(skin, 32, 2, 26, 5);
  body.box(look.coat, -12, 6, -21, 34, 10, 10);
  body.ball(skin, -31, 6, -22, 5);
  body.ball(skin, 32, 12, 0, 12, 12, 12);
  if (look.hair !== null) body.ball(look.hair, 40, 14, 0, 7, 10, 12);
  if (look.helmet !== null) body.ball(look.helmet, 52, 8, 6, 12, 8, 12);
  // Out cold: a cross for each eye, on the face turned up.
  for (const side of sides) for (const tilt of [.8, -.8]) body.box(ink, 30, 24, side * 5, 7, 1.6, 1.6, tilt);
  body.finish(material);
  // Seen a little from above, so the face and the front read on the floor.
  body.rotation.x = .42;
  const bounds = new THREE.Box3().setFromObject(body, true);
  rig.scale.setScalar(FALLEN_LENGTH / (bounds.max.x - bounds.min.x));
  const center = bounds.getCenter(new THREE.Vector3());
  rig.position.set(-center.x * rig.scale.x, -.5 - bounds.min.y * rig.scale.y, -center.z * rig.scale.z);
  const animate: Motion = () => {};
  return { root, animate };
}

/** The stage builds fallen people separately and sends the rest through the cast. */
export function figureOf(key: string): string | null {
  return key.startsWith('fallen/') ? 'fallen' : castKind(key);
}
