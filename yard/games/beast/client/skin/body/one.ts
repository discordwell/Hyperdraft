// The Beast as he is since 24 December 2026: a huge friendly monster in one body out of a file. He stands where a pose has
// him (pose.ts), makes the faces that go with it (faces.ts), and what is soft on him comes after the rest of him.

import * as THREE from "three";
import { embodied, type Body } from "./bones.ts";
import { faceClock, talksIn, winking, type Face } from "./faces.ts";
import { GROUND, HIM, type Man, type Told } from "./man.ts";
import { copied, posed, poseOf, toward, type Built, type Drawn, type Pose } from "./pose.ts";
import { printOf } from "./print.ts";
import { surfaceOf } from "./surface.ts";
import { toner } from "./toner.ts";
import { IN_HIS_CELL } from "./mends.ts";
import { LANDS_HARD } from "../thud.ts";
import { furred } from "./fur.ts";
import type { MotionName } from "../motions.ts";
import { meshesOf, type Figure } from "../../../../../packages/shell/src/cinema/figure/read.ts";

export { readFigure } from "../../../../../packages/shell/src/cinema/figure/read.ts";
export { comb } from "./fur.ts";
export { paws } from "./paw.ts";
export type One = Man & { readonly pose: Pose; readonly shows: () => Face; readonly body: Body };

const { min, max, exp, abs, sin, atan2, hypot } = Math;
const clamp = (v: number, far: number): number => max(-far, min(far, v));
/** The same turn, the short way round. */
const round = (a: number): number => atan2(sin(a), Math.cos(a));
const smooth = (v: number): number => THREE.MathUtils.smoothstep(v, 0, 1);

/** The drawn one's head is 29 of his units wide to either side. */
const DRAWN_HEAD = 29;
/** How long he takes from the pose his picture stood in to his own breathing, and from the floor to his feet, in seconds. */
const EASES = { still: 1.4, floor: 0.6 } as const;
/** A gap in the clock longer than this, seconds: whatever was on its way is there. */
const GAP = 0.25;
/** His belly on its spring: how stiff it is, how soon it is still, how far it goes, in his heights. */
const BELLY = { stiff: 250, slow: 9, most: 0.04 } as const;
/**
 * How far his eyes turn in his head, radians, and how fast they and his head get to what they look at, seconds. What is
 * further off his head turns to, so his irises are never lost in the corners of his eyes. Regression (seen,
 * 2026-12-24): bent over the cage he had two white balls for a quarter of a second.
 */
export const EYES = { aside: 0.42, up: 0.26, down: 0.17, /** And from straight at us, his head's own turn counted: an iris that looks past that is a sliver at the edge of its ball. */ seen: 0.82, there: 0.035, head: 0.09 } as const;
/** How far his head turns for that at the most, to a side and up or down. */
const TURNS_HEAD = { aside: 0.8, up: 0.45 } as const;
/** How much of the way to whom the player aims at his head goes, and how much where he starts at something. */
const HEAD = { aims: 0.55, starts: 0.7, rests: 0.25 } as const;
/** How much nearer to us he looks past those before him while nobody asks anything of him: his eyes would stand in their corners else, all white. */
const TO_US = 1.4;
/** How far to us he looks for each step to a side of what he looks at, as an actor does. */
const CHEATS = 0.55;
/** While nobody asks anything of him he looks at those before him, and every so many seconds, for so long, into the camera. */
const GLANCES = { every: 7.4, from: 3.1, lasts: 2.2 } as const;
const glances = (time: number): number => { const t = time % GLANCES.every; return t > GLANCES.from && t < GLANCES.from + GLANCES.lasts ? 1 : 0; };
/** How he breathes, his heights and radians: his trunk goes up and down, and he shifts his weight from foot to foot. */
const BREATH = { high: 0.0035, sways: 0.007, turns: 0.012 } as const;

/** What of his shakes the floor, and how hard the air of it blows his fur back (fur.ts), on the frame it lands. */
const BLASTS: Partial<Record<MotionName, number>> = { slam: 2.4, stomp: 2, bang: 1.6, pounce: 1.2, falls: 3 };
/** `at` of a motion is this on that frame. */
const landsAt = (motion: MotionName): number => LANDS_HARD[motion]?.at ?? 0.5;

/** `prints`: he is SCP-914's Wrong Copy of himself (print.ts). */
export function makeOne(his: Figure, after = false, once = false, prints = false): One {
  const file = prints ? printOf(his) : his;
  const root = new THREE.Group(), place = new THREE.Group(), pose = poseOf(), turns = faceClock(), room = { value: new THREE.Color(0) }, surface = surfaceOf(room);
  root.name = "him";
  root.add(place);
  const body = embodied(file, place, { tall: HIM.tall, front: HIM.front }), { measure } = body;
  const fur = furred(body.model, file, once, 1, room);
  surface.takes(body.model);
  if (prints) for (const material of new Set(meshesOf(body.model).flatMap((mesh) => [mesh.material].flat()))) toner(material, true);
  const hat = new THREE.Group(), face = new THREE.Group(), middle = 0.5 * HIM.tall;
  place.add(hat, face);
  hat.scale.setScalar(measure.head.wide / DRAWN_HEAD);
  let shown: Face | null = null;
  // The pose he comes out of (his picture's, or sat on the floor), since when, and how long that takes him.
  let was: Pose | null = null, from: number | null = null, eases: number = EASES.still, sat: Pose | null = null, last = 0;
  // Where his belly is, how fast it goes, and where it is to be, across and up.
  const belly = { at: new THREE.Vector2(), goes: new THREE.Vector2(), to: new THREE.Vector2() }, late = new THREE.Vector3();
  const gaze = { aside: 0, up: 0, turns: 0, nods: 0 };
  // Whether he has been drawn on a clock that runs: his picture looked into the camera, and he goes on from that. Regression (filmed, 2026-12-24): his eyes were off to one side for a single frame as his body came.
  let begun = !after;
  const v = new THREE.Vector3(), q = new THREE.Quaternion(), turn = new THREE.Quaternion(), world = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), other = new THREE.Vector3();

  /** Which way a place of the room is from his eyes, as he is turned in it. */
  function wayTo(across: number, up: number, into: THREE.Vector3): THREE.Vector3 {
    body.eyes(into).applyQuaternion(place.quaternion).add(place.position);
    const far = across - into.x;
    // Never away from us, however far to a side or behind him it stands: the stage has no nearer and farther, and his face is what is looked at.
    return into.set(far, GROUND + up - into.y, max(0.3 - into.z, CHEATS * abs(far))).normalize();
  }
  /** The camera is straight before whatever is drawn: along the world's own depth. */
  const toCamera = (into: THREE.Vector3): THREE.Vector3 => into.set(0, 0, 1).applyQuaternion(root.getWorldQuaternion(world).invert());

  /** What he looks at now, as a way in the root's own room, and how much of his head goes with it. */
  function looks(him: Drawn, told: Told, startled: number | null, into: THREE.Vector3): number {
    const { plays } = him, motion = plays?.motion ?? null, { sight, aim, start } = told, rests = motion === null;
    // Back in his cell: at the lock on it, and now and then at whoever watches.
    if (motion === "dozes") { toCamera(into); return 0; }
    if (motion === "sits") {
      if (glances(told.time) > 0) { toCamera(into); return HEAD.starts; }
      wayTo(IN_HIS_CELL.lock[0], IN_HIS_CELL.lock[1], into).z += 0.35;
      into.normalize();
      return HEAD.starts;
    }
    if (winking({ winks: told.winks, time: told.time }) > 0) { toCamera(into); return rests ? 1 : 0; }
    if (motion !== "selfie" && talksIn(motion, plays?.at ?? 0) || sight.lens > 0.5) { toCamera(into); return sight.lens; }
    // His camera is in his own hand.
    if (motion === "selfie") { body.palm(him.face > 0 ? 0 : 1, other).applyQuaternion(place.quaternion).add(place.position); wayTo(other.x, other.y - GROUND + 0.12 * HIM.tall, into); return 0; }
    if (told.at !== null) { wayTo(told.at.across, told.at.up, into); return 0; }
    if (!rests) return Number.NaN;
    if (startled !== null && start !== null) { wayTo(start.across, start.up, into); return HEAD.starts; }
    if (aim !== null) { wayTo(aim.across, aim.up, into); return HEAD.aims; }
    // As the drawn one's: to the side he faces, into the lens, or away from both.
    if (told.held || sight.away > 0) { toCamera(into).applyAxisAngle(UP, 0.5 * (1 - sight.lens) - 1.2 * sight.away); return 0; }
    if (him.marks.fear.position.x > 0.5 || told.time === 0 || glances(told.time) > 0) { toCamera(into); return 0; }
    wayTo(1.5, 0.45, into).z += TO_US;
    into.normalize();
    return HEAD.rests;
  }

  function stands(him: Drawn, built: Built, told: Told): void {
    const { time } = told, gone = time - last, runs = gone > 0 && gone < GAP;
    posed(him, built, measure, pose);
    if (time > 0 && !told.held) breathes(him, time);
    if (after && time === 0 && was === null) [was, eases] = [copied(pose), EASES.still];
    // From the floor he gets up again: the next run is on, and he does not stand there from one picture to the next.
    const sits = him.plays?.motion === "sits" || him.plays?.motion === "dozes";
    if (sat !== null && !sits) [was, from, eases] = [time === 0 ? null : sat, time, EASES.floor];
    if (was !== null && time > 0) {
      from ??= time;
      const w = (time - from) / eases;
      if (w >= 1 || him.plays !== null) was = null;
      else toward(pose, was, 1 - smooth(w));
    }
    sat = sits ? copied(pose) : null;
    const { spot } = pose;
    // Turned over it is about his middle; his feet are his ground.
    place.rotation.set(spot.pitch, 0, spot.roll);
    place.scale.set(1 + 0.5 * spot.squash, 1 - spot.squash, 1 + 0.5 * spot.squash);
    place.position.set(spot.x, GROUND + spot.up + middle, spot.z).add(v.set(0, -middle, 0).applyEuler(place.rotation));

    // ---- where he looks: his head some of the way, his eyes the rest
    const startled = told.startled !== null && time - told.startled < 0.9 ? told.startled : null;
    const much = looks(him, told, startled, v), eased = (tau: number): number => (runs ? 1 - exp(-gone / tau) : begun || time === 0 ? 1 : 0);
    const sees = !Number.isNaN(much), past = (a: number, far: number): number => a - clamp(a, far);
    if (sees) v.applyQuaternion(q.copy(place.quaternion).invert());
    // His head goes so much of the way as he is asked to, and all of it that is too far for his eyes; about his own upright, so his chin stays where it is.
    other.set(0, 0, 1).applyQuaternion(pose.head);
    const across = sees ? round(atan2(v.x, v.z) - atan2(other.x, other.z)) : 0;
    gaze.turns += (clamp(across * (sees ? much : 0) + past(across * (1 - (sees ? much : 0)), EYES.aside), TURNS_HEAD.aside) - gaze.turns) * eased(EYES.head);
    pose.head.premultiply(q.setFromAxisAngle(UP, gaze.turns));
    if (sees) v.applyQuaternion(turn.copy(pose.head).invert()); else v.set(0, 0, 1);
    const rises = atan2(v.y, hypot(v.x, v.z)), most = (a: number): number => (a < 0 ? EYES.down : EYES.up);
    gaze.nods += (clamp(past(rises, most(rises)), TURNS_HEAD.up) - gaze.nods) * eased(EYES.head);
    q.setFromAxisAngle(other.set(1, 0, 0), -gaze.nods);
    pose.head.multiply(q);
    v.applyQuaternion(q.invert());
    // What is far to a side and low is in the corner of an eye twice: the two together go no further than either.
    other.set(0, 0, 1).applyQuaternion(pose.head).applyQuaternion(place.quaternion);
    const faces = atan2(other.x, other.z), aside = max(-EYES.seen - faces, min(EYES.seen - faces, clamp(atan2(v.x, v.z), EYES.aside))), up = atan2(v.y, hypot(v.x, v.z)), far = max(1, hypot(aside / EYES.aside, up / most(up)));
    gaze.aside += (aside / far - gaze.aside) * eased(EYES.there);
    gaze.up += (up / far - gaze.up) * eased(EYES.there);
    begun ||= time > 0;

    shown = turns({ time, motion: him.plays?.motion ?? null, at: him.plays?.at ?? 0, jaw: pose.jaw, eyes: pose.eyes, hit: told.hit, fear: him.marks.fear.position.x, no: told.no, stares: told.stares, startled: told.startled, winks: told.winks });
    shown.aside = gaze.aside;
    shown.up = gaze.up;
    softens(runs ? gone : 0);
    last = time;
    body.wears(pose, shown, time, late);
    hat.quaternion.copy(pose.head);
    // The drawn one's things for his head are built round its middle, his eyes a fifth of it higher up.
    hat.position.copy(body.eyes(v)).add(other.set(0, -0.2 * measure.head.wide, -measure.eyes.z + 0.1 * measure.head.wide).applyQuaternion(pose.head));
    face.position.copy(body.eyes(v)).add(other.set(0, 0.35 * (measure.mouth.y - measure.eyes.y), 0).applyQuaternion(pose.head));
    face.quaternion.copy(pose.head);
    root.updateMatrixWorld(true);
    blows(him);
    fur?.goesTo(told.held ? 0 : time);
  }

  let blew: MotionName | null = null;
  /** What he brings down on the floor blows his fur back from there, once. */
  function blows({ plays }: Drawn): void {
    if (plays === null || plays.at < landsAt(plays.motion)) { blew = null; return; }
    if (blew === plays.motion) return;
    blew = plays.motion;
    const force = BLASTS[plays.motion];
    if (force === undefined || plays.at > landsAt(plays.motion) + 0.15) return;
    const [a, b] = [place.localToWorld(body.palm(0, v)).clone(), place.localToWorld(body.palm(1, v)).clone()];
    fur?.blown(plays.motion === "stomp" || plays.motion === "falls" ? place.getWorldPosition(v) : a.y < b.y ? a : b, force);
  }

  /** He breathes, and shifts his weight as he only stands there. */
  function breathes(him: Drawn, time: number): void {
    const rest = him.marks.stands.position.x * (him.plays === null ? 1 : 0), much = 1 + 1.5 * him.marks.fear.position.x, in_ = sin(time * 2 * much);
    pose.nape += BREATH.high * HIM.tall * in_;
    for (const i of [0, 1] as const) pose.shrug[i] += BREATH.high * HIM.tall * in_;
    if (rest === 0) return;
    const over = sin(time * 0.83) * rest;
    pose.hips.at.x += BREATH.sways * HIM.tall * over;
    pose.chest.multiply(q.setFromAxisAngle(v.set(0, 0, 1), BREATH.turns * over));
  }

  /** His belly comes after the rest of him and swings on as he stops. */
  function softens(gone: number): void {
    const { at, goes, to } = belly, x = pose.spot.x + pose.hips.at.x, y = pose.spot.up + pose.hips.at.y * (1 - pose.spot.squash);
    if (gone === 0) {
      at.set(x, y);
      goes.set(0, 0);
    } else {
      const steps = Math.ceil(gone / 0.008), h = gone / steps, vx = (x - to.x) / gone, vy = (y - to.y) / gone;
      for (let k = 1; k <= steps; k++) {
        const px = to.x + vx * h * k, py = to.y + vy * h * k;
        goes.x += (BELLY.stiff * (px - at.x) + BELLY.slow * (vx - goes.x)) * h;
        goes.y += (BELLY.stiff * (py - at.y) + BELLY.slow * (vy - goes.y)) * h;
        at.x += goes.x * h;
        at.y += goes.y * h;
      }
    }
    to.set(x, y);
    // No further than it goes, and it does not stick there.
    const most = BELLY.most * HIM.tall, soft = (d: number): number => (most * d) / (most + abs(d));
    late.set(soft(at.x - x), soft(at.y - y), 0);
  }

  return {
    root, stands, hat, face, pose, body, shows: () => shown!,
    makes: (one) => body.wears(pose, one, last, late),
    pales: surface.pales,
    lit: (by) => void room.value.copy(by),
    shoes: () => ([-1, 1] as const).map((side) => { const at = place.localToWorld(v.copy(body.at(`shoe${side}`)).addScaledVector(UP, -measure.ankle)); return at.clone(); }),
    // What is white under his chin is a shoe.
    shades: (as) => surface.shades(as, () => place.localToWorld(body.mouth(v)).y - 0.12 * HIM.tall * place.getWorldScale(other).y),
    palm: (i, into) => place.localToWorld(body.palm(i, into)),
    mouth: (into) => place.localToWorld(body.mouth(into)),
  };
}
