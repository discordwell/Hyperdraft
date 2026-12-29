import * as THREE from 'three';
import type { Build, Goes, Kit, Mood, Motion, Point } from './kit.ts';
import { Piece, blue, chalk, cream, emerald, gloss, grape, ink, lilac, navy, paled, plum, pool, sides, slate, steel, teal, white } from './kit.ts';
import { WRONG_COPY } from './wrong_copy.ts';
import { GREY_MAN_FIGURES } from './grey_man.ts';
import { SCP_3125_FIGURES } from './scp_3125.ts';
import { SIDE_DOOR_FIGURE } from './side_door.ts';
import { PIZZA_BOX_FIGURE } from './pizza_box.ts';
import { doctor } from './doctor.ts';
import { STAFF_FIGURES } from './staff.ts';
import { UNITS_ONE } from './units1.ts';
import { UNITS_TWO } from './units2.ts';
import { UNITS_THREE } from './units3.ts';
import { NUMBERS_ONE } from './numbers1.ts';
import { NUMBERS_TWO } from './numbers2.ts';
import { NUMBERS_THREE } from './numbers3.ts';
import { FODDER } from './fodder/index.ts';
import { BIG } from './big/index.ts';
import { SCPS } from './scps/index.ts';
import { whoOf } from './prisoners.ts';
import { makeGiant } from './scp_2317.ts';
import { SITS, SITS_THERE, WON, type Won } from './acts.ts';
import { actGoes, buildHero, type Hero } from './hero.ts';
import { afraid } from './fear.ts';
import { speaker } from './saying.ts';
import type { Room } from './places.ts';
import type { Act, Told } from '../../../../packages/shell/src/stage/director.ts';
import type { Stance } from './foe-acts.ts';
import { BURSTS, FLEES, RING, TEETH, farBack, foeActOf, middleOf, standing, stoodSo, unstanced } from './foe-acts.ts';
import { BODIES, FLINCH, SETTLES, bodyKind, flinchOf } from './foe-bodies.ts';
import { both } from './foe-pose.ts';
import { NOTHING, type Sight } from '../../../../packages/shell/src/cinema/sight.ts';
import { FIRST_NAMES } from './names.ts';
import { DESK_ROOM, ruthBehind, ruthFilmed, type RuthPose } from './room-acts.ts';
import { bodyNow, hasBody, onBody, type Heeds, type Man } from './body/man.ts';
import { makeStill } from './body/still.ts';
import { toner } from './body/toner.ts';
import { aping, type Aping } from './aped.ts';
import { FOES, foeNow, foeOf, hasFoe, unseen, waitsFor as waitsForFoe, type Fits, type Worn } from './body/foes.ts';
import { fallenStill, foeStill, stillName } from './body/foe-still.ts';
import { SEEN_AS, fighting, filmFigure, winding, jumping, shotsIn, type Joiner, type Pose, type Seen } from './body/film-figure.ts';
import { joinersOf, photograph, shotsOf } from './body/film-files.ts';
import type { Man as Trained } from './man.ts';

// The 3D cast. `makeCast` builds Codex's eight figures of beast-v0.5 (LN367) as they were, and every figure of the acts
// (beast cast-3d, 2026-12-20: act1.ts, act2.ts, act3.ts) from its own builder, each figure of its own: a key the cast has
// no figure for is built as a plain stand-in that is nobody's look, never another figure's (`castKind` says which).

const { sin, cos, min, PI } = Math;

/** Codex's eight of beast-v0.5 and the Beast, built in `makeCast` below. */
const FIRST: ReadonlySet<string> = new Set(['hero', 'hall_moth', 'hall_monitor', 'thousand_eyes', 'boss_1']);

/** Every figure of the acts, by kind: the key behind `enemy/` and `beast_` (`a2_clerk`, `third_chair`). */
const FIGURES: Readonly<Record<string, Build>> = {
  ...WRONG_COPY,
  // The figure pass (2026-12-21; BRIEF 5.69): the Grey Man and SCP-3125's things.
  ...GREY_MAN_FIGURES, ...SCP_3125_FIGURES,
  ...SIDE_DOOR_FIGURE,
  ...PIZZA_BOX_FIGURE,
  // The Mobile Task Forces (2026-12-24).
  ...STAFF_FIGURES, a2_scp_049: doctor, ...UNITS_ONE, ...UNITS_TWO, ...UNITS_THREE, ...NUMBERS_ONE, ...NUMBERS_TWO, ...NUMBERS_THREE,
  ...FODDER, ...SCPS, ...BIG,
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
  /** Whom the player's card is over, what he starts at and when, and when he winks (body/aims.ts): told by the fight's stage alone. */
  readonly heeds?: (what: Heeds) => void;
  /** Whether he keeps his eyes on what stands still for it, to his right (2026-12-23; SCP-173): told by the fight's stage alone. */
  readonly watches?: (is: boolean) => void;
  /** Stands another way without being built again: the shell asks as its key changes (cinema/scene.tsx `Cast`). */
  readonly becomes?: (key: string) => boolean;
  /** Looks into the lens (the shell's cinema/sight.ts): only he does. */
  readonly sees?: (at: Sight) => void;
  /** How far before its middle its blow ends, in its own heights, for one whose blow reaches far out of its place (the shell's cinema/scene.tsx `Cast`). */
  readonly reach?: () => number;
  /** How far it looks into the lens, 0 to 1 (the shell's cinema/scene.tsx `Cast`). */
  readonly lens?: (held: number) => void;
  /** Stands the Beast in a stance of a picture's own (hero.ts `poses`): only he does. */
  readonly poses?: Hero['poses'];
  /** Whether his body is here by now where his picture stands, or a finer one than he stands in, and what that waits for (the shell's cinema/scene.tsx `Cast`): only he does. */
  readonly stale?: () => boolean;
  readonly comes?: Promise<unknown>;
  /** `false`: no streak of light goes behind him as he comes over for a blow (the shell's cinema/scene.tsx `Cast.trails`): a man who runs over is seen to. */
  readonly trails?: false;
  /** He breathes by himself, and so does whoever stands in a body of the Foundation's, the feet on the floor (body/one.ts; the shell's cinema/scene.tsx `Cast`). Regression (filmed, 2026-12-24): the stage's own breath had all of him slide up and down on it, his sneakers too, by fifteen points. */
  readonly planted?: true;
  /** The middle of his face, where that is not the drawn one's, and him as a shape in one colour (body/man.ts). */
  readonly face?: THREE.Object3D;
  readonly shades?: Man['shades'];
  readonly makes?: Man['makes'];
  /** The light of the room at his edge, and where his soles are (body/man.ts): asked and told by the fight's stage alone. */
  readonly lit?: Man['lit'];
  readonly shoes?: Man['shoes'];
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
const stays = (so: Won | typeof SITS): string => (so === SITS ? SITS_THERE : WON[so]);

/** Whether the last of him that was built was his picture: whoever comes after it begins as it stands. */
let stoodStill = false;
/** Whether his body is here where `here` stood, or a finer one, and what that waits for. */
const waitsFor = (here: ReturnType<typeof bodyNow>): Pick<Figure, 'stale' | 'comes'> => ({
  stale: () => bodyNow() !== here,
  ...(here === null ? { comes: new Promise(done => { const stop = onBody(() => { stop(); done(null); }); }) } : {}),
});

/**
 * `close`: the Beast's raised hand held in by his head, for a stage with no room beside him; every other figure as it is.
 * `once`: he is stood for pictures that are drawn once. `prints`: he is SCP-914's Wrong Copy of himself, and what he holds is (aped.ts).
 * `small`: for a small picture of one of the others: one whose body is not here is taken as his own picture has him, and no body is fetched for that.
 */
export function makeCast(key: string, close = false, once = false, prints = false, small = false): Figure {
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
  const its = bodyKind(kind), mood: { -readonly [K in keyof Mood]: Mood[K] } = { eyes: 1, down: 0, flees: 0, across: 0, steps: 0, goes: 0, ran: 0, seeks: 0, pale: 0, comes: null, lays: null, hatches: null, throws: null, grasps: null, own: 0, aim: null };
  let last = 0;
  // Where the stage had it last, in its own heights: it is moved before it is animated (cinema/scene.tsx `place`).
  let place: number | null = null;
  // Where on the stage it set out from in fright.
  let ranFrom: number | null = null;
  // Its own idle's clock: a thing behind a door goes quite still (foe-bodies.ts `waits`), so it stops there, and goes on from there.
  let idle = 0;
  let measured = false;
  // Where the rig stands in the root, set once it is built and measured.
  const middle = new THREE.Vector3();
  const { material, flinch: pallor, charge, gone } = gloss();
  if (prints) toner(material, false);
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
  let hero: Hero | null = null, man: Man | null = null, ape: Aping | null = null;
  /** What the photographs of one who has some stand in. */
  const carried = new THREE.Group();
  /** The trained man one of the others is built on, and what stands in his place out of a painting. */
  let trained: Trained | null = null, wearing: Worn | null = null;
  /** What it is seen as in photographs beside its three; nothing for one who has none. */
  let filmed: Seen = {}, jumps: ReturnType<typeof jumping> | null = null, winds: ReturnType<typeof winding> | null = null, apart = 0, seenAt: readonly [x: number, y: number] | null = null;
  let ended: Act | null = null, won: Won | typeof SITS | null = null;
  let goes: Goes | null = null;
  // How far to its side of the middle its blow ends, in the rig's units, where it has said so.
  let strikes: number | null = null;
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
  let heeds: Heeds | null = null;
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
    const kit: Kit = { who: whoOf(key), body, joint, eyes, face, gone: share => { gone.value = share; root.userData['gone'] = share; }, lids, line, hand, move: motion => { motions.push(motion); }, goes: way => { goes = way; }, reaches: across => { strikes = across; }, stands, wears, mood, man: him => { trained = him; }, turn: value => { turn = value; }, facing };
    build(kit);
  } else if (kind === 'hero') {
    turn = .35;
    rig.removeFromParent();
    const mover = new THREE.Group();
    root.add(mover.add(rig));
    hero = buildHero({ body, joint, hand, eyes, sight: () => sight, heeds: () => heeds, root, mover, close, finish: piece => { piece.finish(material); }, fear: () => fear, gaze: () => gaze, away });
    motions.push(hero.rest);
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
    const stood = own !== null && act !== null ? own.at(act.at * own.ms, act.to, act.blows) : !measured || ape !== null ? null : standing([...ways].map(([so, way]) => ({ so, on: way.on, into: into(way, time), ms: time === 0 ? 1000 : (time - way.since! + .35 * way.from) * 1000 })), attack, its);
    // What a blow does to its body, over how it stood; in an act of its own only its limbs are thrown.
    const flinch = hero !== null || struck === null ? null : flinchOf(its, struck.ms, struck.hard);
    const thrown = flinch === null || struck === null || own !== null ? stood : both(stood ?? { attack }, flinch, struck.toward);
    const way = walked === null || walked.ms >= walked.of + SETTLES ? null : act?.name === FLEES ? BODIES[its].runs : act?.name === BURSTS ? BODIES[its].bursts : null;
    const moved = way === null || walked === null ? thrown : both(thrown ?? { attack }, way(walked.ms, walked.of), 1);
    // Nothing takes O5 or the Doorman off the floor, and nothing tips her (big/o5.ts, doorman.ts).
    const stiff = moved !== null && (its === 'upright' || its === 'polite') ? { ...moved, up: min(0, moved.up ?? 0), ...(its === 'upright' ? { tip: 0 } : {}) } : moved;
    const pose = ape?.does(act) === true ? { across: moved?.across ?? 0 } : stiff;
    const hit = struck === null || hero !== null ? power : flinch?.hit ?? 0;
    // One that plays an act of its own is not leaned into the shell's blow as well (hero.ts).
    const leant = own !== null ? min(1, pose?.attack ?? 0) : hero?.plays(act) === true ? 0 : pose?.attack ?? attack;
    blow = own !== null ? Math.max(0, leant) : attack;
    const on = root.parent?.parent ?? null, here = on === null ? 0 : on.position.x / (on.scale.x || 1), took = time - last;
    mood.goes = act !== null || walked !== null || (struck !== null && struck.ms < FLINCH) || place === null || time === 0 || took <= 0 || took > .1 ? 0 : (here - place) / took;
    place = here;
    ranFrom = way === null || on === null || act?.name !== FLEES ? null : ranFrom ?? on.position.x;
    mood.ran = ranFrom === null ? 0 : (on!.position.x - ranFrom) / (on!.scale.x || 1);
    idle += (time - last) * (its === 'trained' || its === 'upright' || its === 'polite' || its === 'tar' || its === 'limbed' || its === 'iron' || its === 'small' ? 1 : 1 - (pose?.down ?? 0));
    if (time === 0) idle = 0;
    last = time;
    mood.eyes = pose?.eyes ?? 1;
    mood.down = pose?.down ?? 0;
    mood.flees = pose?.flees ?? 0;
    mood.across = own === null ? 0 : pose?.across ?? 0;
    mood.steps = own === null ? 0 : pose?.steps ?? 0;
    mood.seeks = pose?.seeks ?? 0;
    mood.comes = pose?.comes ?? null;
    mood.lays = pose?.lays ?? null;
    mood.hatches = pose?.hatches ?? null;
    mood.throws = pose?.throws ?? null;
    mood.own = pose?.own ?? 0;
    mood.aim = own === null ? null : act?.to ?? null;
    mood.grasps = pose?.grasps ?? null;
    mood.pale = struck === null || struck.flash ? paled(power, hero !== null) : 0;
    charge.value = Math.max(0, leant);
    pallor.value = mood.pale;
    // The lens is straight ahead of everyone: the cast is drawn without a vanishing point.
    if (lens === 0 || time === 0) found = null; else found ??= time;
    const starts = found === null ? 0 : startOf((time - found) * 1000);
    body.rotation.set(.1 * leant - STARTS.body * starts, facing * (1 - lens) * (turn + .04 * sin(idle * 1.7)), facing * (.15 * hit - .08 * leant));
    for (const { head, own } of faces) head.quaternion.copy(own);
    if (ape !== null) ape.stands(idle, leant, hit, act, ways.get('sleeps')?.on === true);
    else for (const motion of motions) motion(idle, leant, hit);
    for (const { head, own, to } of faces) {
      own.copy(head.quaternion);
      if (lens > 0) head.quaternion.slerp(head.parent!.getWorldQuaternion(TURN).invert().multiply(to), lens).multiply(TURN.setFromAxisAngle(ACROSS, -STARTS.head * starts));
    }
    // What its rule shows on its photographs, by how far it is into being so.
    const sum = (of: Seen['gone']): number => Object.entries(of ?? {}).reduce((n, [so, much]) => { const way = ways.get(so as Stance); return n + (way === undefined ? 0 : much * into(way, time)); }, 0);
    wearing?.shows?.(sum(filmed.gone), 1 + sum(filmed.grown));
    if (filmed.lever !== undefined) wearing?.drops?.(sum(Object.fromEntries(TEETH.map((n) => [`tooth_${n}`, 1]))));
    if (filmed.doors !== undefined) wearing?.opens?.(RING.map((n) => sum({ [`key_${n}`]: 1 })));
    // In a move of its own that hits him it is in its blow, whether or not it leans into it (the scream of SCP-7598).
    wearing?.stands(time, own !== null && act !== null && (act.blows?.of ?? 0) > 0 && act.at < 0.85 ? 1 : leant);
    wearing?.pales(mood.pale);
    if (hero !== null) {
      // The act a won fight ends in goes on for as long as its picture stands.
      if (act !== null) ended = act;
      else if (won !== null && (won !== SITS || man !== null)) act = { ...(ended?.name === stays(won) ? ended : { name: stays(won), began: -1, to: null, blows: { landed: 0, of: 0, next: 0 } }), at: 1 };
      man?.pales(mood.pale);
      return hero.act(time, act, room, { hit });
    }
    for (const [so, way] of ways) root.position.z -= farBack(so) * into(way, time);
    if (pose !== null) {
      // The shell finds the root as it was built every frame, and brings it home from wherever this leaves it.
      const [across, up] = middleOf(pose);
      root.position.x += across;
      root.position.y += up;
      // A photograph has no back: whoever turns round is turned round in it.
      if (wearing?.shows === undefined) root.rotation.y += pose.spin ?? 0;
      root.rotation.z += pose.tip ?? 0;
      // Out of a painting he is a man of flesh and bone, whom nothing flattens or blows up.
      if (wearing === null) {
        root.scale.x *= pose.wide ?? 1;
        root.scale.z *= pose.wide ?? 1;
        root.scale.y *= pose.tall ?? 1;
      }
    }
    if ((jumps !== null || winds !== null) && on !== null) {
      const seen = (jumps ?? winds)!.goes([here, on.position.y / (on.scale.y || 1)], took, leant);
      apart = seen[0];
      seenAt = [on.position.x + (root.position.x + seen[0]) * on.scale.x, on.position.y + (root.position.y + seen[1]) * on.scale.y];
      return seen;
    }
    if (goes === null) return;
    const [across, up] = goes(time);
    rig.position.set(middle.x + across, middle.y + up, middle.z);
    carried.position.set(across, up, 0);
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
  // And one more to the small fry, whose bones are all over them, so that whoever measures one as it was built finds them where they are (2026-12-24).
  if (its === 'small' || its === 'iron' || its === 'limbed' || its === 'ears' || its === 'hulk' || its === 'plucked') root.updateMatrixWorld(true);
  measured = true;
  // Out of a file (body/one.ts): he goes where the drawn one's joints go, and that one is unseen. Until his body is here it is his picture that does, and between two movements of his the stage builds him anew (the shell's `Cast.stale`).
  let waits: Pick<Figure, 'stale' | 'comes'> = {};
  if (hero !== null && hasBody()) {
    const here = bodyNow();
    // Not he who is stood for pictures that are taken once (stills.ts). Regression (2026-12-29, one visit in nine on a slow machine): his still had stood on the stage, so on the first
    // card whose picture was taken he was going on from that, and stood there at rest on SURPRISE! for as long as the page was open; and on the stage he jumped, for he had been told already.
    const plays = !prints && !once;
    man = here === null ? makeStill() : here.makes(here.file, stoodStill && plays, once, prints);
    if (plays) stoodStill = here === null;
    root.add(man.root);
    root.updateMatrixWorld(true);
    hero.dress(man, { unit: rig.scale.x, across: rig.position.x });
    waits = waitsFor(here);
  }
  // Its measures are the drawn one's, whichever stands there.
  if (kind === 'a2_copy' && hasBody()) {
    const here = bodyNow();
    waits = waitsFor(here);
    if (here !== null) {
      ape = aping(makeCast('hero', true, once, true), root);
      body.traverse(node => { if (node instanceof THREE.Mesh) node.visible = false; });
      animate(0, 0, 0);
    }
  }
  // Whoever comes for him out of a painting (body/foes.ts): his body goes where the trained man's bones go, who is unseen from here on. Sized by that one, so the page's places for his health and his next move hold for both.
  const foe = foeOf(kind), shots = hero !== null ? null : shotsOf(foe ?? kind, whoOf(key), small);
  if (shots !== null) {
    // A thing that is no man is taken off the stage whole, measured as it is by now, and its photographs go where it goes (`carried`).
    const him = foe === null ? null : (trained as Trained | null);
    if (him === null) rig.removeFromParent();
    else {
      unseen(him.stage);
      him.rests?.();
    }
    root.add(carried);
    // Both who speak stand at the left of everybody; Ruth, who is in no fight, speaks in her second and is afraid with him in her third.
    const ruth = foe === 'ruth';
    filmed = SEEN_AS[foe ?? Object.entries(FIRST_NAMES).find(([, figure]) => figure === kind)?.[0] ?? kind] ?? {};
    if (filmed.winds === true && !small) winds = winding();
    if (filmed.jumps === true && !small) jumps = jumping();
    if (jumps !== null || winds !== null) {
      // Nor does it tip over as it strikes. The stage tips and moves whoever strikes once it has asked how he stands, so this is worked out as it is drawn.
      const drawn = carried.updateMatrix.bind(carried);
      carried.updateMatrix = () => {
        const on = root.parent?.parent;
        if (on != null && seenAt !== null) {
          const tips = root.rotation.z + on.rotation.z, x = (seenAt[0] - on.position.x) / on.scale.x, y = (seenAt[1] - on.position.y) / on.scale.y;
          // Where it is to be seen, as it is from the stage's group and from what it hangs in there.
          const back = (by: number, [a, b]: readonly [number, number]): readonly [number, number] => [a * cos(by) + b * sin(by), b * cos(by) - a * sin(by)];
          const [a, b] = back(on.rotation.z, [x, y]), [c, d] = back(root.rotation.z, [a - root.position.x, b - root.position.y]);
          carried.position.set(c, d, 0);
          carried.rotation.z = -tips;
        }
        drawn();
      };
    }
    const now = (of: Seen['as']): Pose | null => (Object.entries(of ?? {}) as readonly (readonly [Stance, Pose])[]).find(([so]) => ways.get(so)?.on === true)?.[1] ?? null;
    const DESK_TALL = DESK_ROOM.high[1] - DESK_ROOM.low[1];
    // Ruth in SCP-3125's room, where she comes in and sits down (room-acts.ts `ruthFilmed`); in any other she stands behind him, and in a small picture by herself.
    const there = kind !== 'a3_ruth' || him === null || small ? null : (): ReturnType<typeof ruthFilmed> => ruthFilmed((him.stage.userData['is'] as RuthPose | undefined) ?? ruthBehind(0));
    const herPose = (): Pose => {
      const says = speaker() === 'her' ? 1 : afraid() ? 2 : 0;
      if (there === null || ways.get('behind')?.on === true) return says;
      const { as } = there();
      return as === 'sits' ? 3 : as === 'looksUp' ? 6 : (4 + says) as Pose;
    };
    // Its blow is seen as it was about to be when it began, to the end of it: how it stood is over once it has landed.
    let blow: Pose | null = null;
    const seenTo = fighting(jumps !== null);
    const poses = (leans: number): Pose => {
      // One that jumps is home again before the stage is done.
      const seen = seenTo(mood, jumps?.back() === true ? 0 : leans, last), does = seen === 1 && winds?.holds() === true ? 0 : seen;
      wearing?.winds?.(winds?.much() ?? 0);
      if (does !== 1) blow = null;
      return does === 1 ? (blow ??= now(filmed.hits) ?? 1) : does || (now(filmed.as) ?? 0);
    };
    // One without a photograph of it asleep lies there as it does frightened, on the floor and curled up.
    const asleep: Pose = shots.more?.[(filmed.as?.sleeps ?? 2) - 3] === undefined ? 2 : filmed.as!.sleeps!;
    const pictures = shotsIn(shots).map((shot, k) => photograph(shot.file, k === 0));
    const joiners = small ? [] : joinersOf(foe ?? kind).flatMap((its, n): readonly Joiner[] => {
      const seat = filmed.joins?.[n];
      return seat === undefined ? [] : [{ shots: its, pictures: shotsIn(its).slice(0, 3).map((shot) => photograph(shot.file, false)), at: seat.at, there: () => ways.get(seat.so)?.on === true }];
    });
    wearing = filmFigure(him, carried, shots, pictures, leans => (!ruth ? (ways.get('sleeps')?.on === true ? asleep : poses(leans)) : herPose()), () => (speaker() === null || (ruth && speaker() === 'her') ? 0 : -1), foe === null || (FOES[foe] as Fits).shown === undefined, filmed, shots.stands.behind === undefined ? null : [photograph(shots.stands.behind[0], true), photograph(shots.stands.behind[1], false)], there === null ? null : () => { const at = there(); return { here: at.here, x: at.x / DESK_TALL, y: (at.y - DESK_ROOM.low[1]) / DESK_TALL, size: at.size }; }, joiners);
    waits = { comes: pictures[0]!.came };
  } else if (trained !== null && foe !== null && hasFoe(foe)) {
    const him: Trained = trained, now = foeNow(foe), fits: Fits = FOES[foe], who = whoOf(key);
    unseen(him.stage);
    him.rests?.();
    if (now !== null) wearing = now.wears(him, now.figure, fits, who);
    const still = now === null ? foeStill(him, root, stillName(foe, who, fits.men, kind), fits.shown === undefined) : null;
    wearing ??= still;
    waits = !small ? waitsForFoe(foe) : still === null ? {} : { comes: still.came };
  }
  const becomes = (next: string): boolean => {
    const [figure, stances] = unstanced(next);
    if (figure !== unstanced(key)[0] || whoOf(next) !== whoOf(key)) return false;
    for (const so of new Set([...ways.keys(), ...stances])) {
      const way = ways.get(so), on = stances.includes(so);
      if (way?.on === on) continue;
      ways.set(so, { on, since: null, from: way === undefined ? 0 : into(way, last) });
    }
    return true;
  };
  const fears = (is: boolean) => { feared = is ? 1 : 0; };
  if (hero !== null) return { root, animate, becomes, plays: actGoes, sees: (at) => { sight = at; }, fears, wins: (so) => { won = so; }, heeds: (what) => { heeds = what; }, watches: (is) => { if (gazes !== is) left = is || last === 0 ? null : last; gazes = is; }, poses: hero.poses, ...(man === null ? {} : { planted: true as const, face: man.face, shades: man.shades, ...(man.makes === undefined ? {} : { makes: man.makes }), ...(man.lit === undefined ? {} : { lit: man.lit }), ...(man.shoes === undefined ? {} : { shoes: man.shoes }) }), ...waits };
  const looks = (held: number): void => { lens = ways.get('sleeps')?.on === true || mood.down > 0 ? 0 : held; };
  return { root, animate, becomes, lens: looks, plays: foePlays, fears, ...(strikes === null ? {} : { reach: () => Math.abs(strikes! * rig.scale.x + middle.x) }), ...(ape === null && wearing === null ? {} : { planted: true as const }), ...(wearing === null ? {} : { trails: false as const }), ...(jumps === null && winds === null ? {} : { apart: () => apart }), ...waits };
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
  dclass: { coat: 0xe06a1c, legs: 0xe06a1c, hair: grape, helmet: null },
  scientist: { coat: white, legs: slate, hair: 0x6f7f86, helmet: null },
  soldier: { coat: slate, legs: navy, hair: null, helmet: steel },
};

export function makeFallen(key: string): Figure {
  const look = FALLEN_LOOK[key.replace(/^fallen\//, '')] ?? FALLEN_LOOK['dclass']!;
  const root = new THREE.Group(), rig = new THREE.Group();
  root.name = key;
  // Out of the bodies of those who stand (body/foe-still.ts): a prisoner, a doctor and a guard, each on his face.
  const lies = fallenStill(key.replace(/^fallen\//, ''));
  if (lies !== null) {
    lies.scale.setScalar(FALLEN_LENGTH);
    lies.position.y = -.5;
    root.add(lies);
    return { root, animate: () => {} };
  }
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
