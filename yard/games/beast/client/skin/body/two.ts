// The Beast as he is since 24 December 2026: DAY 1 AND DAY 100, one man in two bodies on one skeleton. Both do the same thing
// at the same moment; a line goes straight up and down through him, on the side of his back one sees the host, on the side
// of the foes the beast (line.ts says where the line is, cut.ts cuts them by it and draws it).

import * as THREE from "three";
import { embodied, type Body } from "./bones.ts";
import { makeCut } from "./cut.ts";
import { RESTS, lineClock, type Line, type Told } from "./line.ts";
import { GROUND, HIM, RUNS, type Files, type Man, type Runs } from "./man.ts";
import { copied, posed, poseOf, toward, type Built, type Drawn, type Pose } from "./pose.ts";

export { readFigure } from "../../../../../packages/shell/src/cinema/figure/read.ts";
export type Two = Man & {
  readonly pose: Pose;
  readonly line: () => Line;
  readonly bodies: { readonly host: Body; readonly beast: Body };
};

/** The drawn one's head is 29 of his units wide to either side; a man's is so much of his height. */
const HEAD = { drawn: 29, wide: 0.05 } as const;
/** Past his fingers the line has left him; how far past, in his heights. */
const PAST = 0.03;
/** How high his belt is, a share of the way to his hips: the line's handle is there. */
const BELT = 1.02;
/** How long he takes from the pose his picture stood in to his own breathing, and from the floor to his feet, in seconds. */
const EASES = { still: 1.4, floor: 0.6 } as const;

export function makeTwo(files: Files, after = false): Two {
  const root = new THREE.Group(), place = new THREE.Group(), pose = poseOf(), clock = lineClock(), cut = makeCut();
  root.name = "him";
  root.add(place, cut.root);
  const host = embodied(files.host, place, { tall: HIM.tall, front: HIM.front.host });
  const beast = embodied(files.beast, place, { tall: HIM.tall, front: HIM.front.beast, neck: host.measure.neck.y, ankle: host.measure.ankle });
  cut.cuts(host.model, -1);
  cut.cuts(beast.model, 1);
  const hat = new THREE.Group(), face = new THREE.Group();
  place.add(hat, face);
  const middle = 0.5 * HIM.tall, { now } = cut;
  let runs: Runs = RUNS, line: Line = { at: 0, off: 0, runs: 0 };
  // The pose he comes out of (his picture's, or sat on the floor), since when, and how long that takes him.
  let was: Pose | null = null, since: number | null = null, eases: number = EASES.still, sat: Pose | null = null;

  const nose = new THREE.Vector3(), other = new THREE.Vector3(), way = new THREE.Vector3(), turn = new THREE.Quaternion();
  now.across = (right) => {
    // Through his nose while he faces us; turned to the side he has it at his edge, and there the line goes through the middle of his head.
    const looks = other.set(0, 0, 1).applyQuaternion(face.getWorldQuaternion(turn)).dot(right), aside = THREE.MathUtils.smoothstep(Math.abs(looks), 0.3, 0.8);
    const back = other.copy(host.measure.nose).setX(0).setY(0).applyQuaternion(turn).dot(right) * (now.tall / HIM.tall) * aside;
    const rest = (RESTS[runs.act] + line.off) * now.tall - back, { at } = line;
    if (at === 0) return rest;
    // How far he reaches to that side of his nose, seen by this eye.
    way.copy(right).applyQuaternion(place.getWorldQuaternion(turn).invert());
    const size = now.tall / HIM.tall, from = nose.dot(way), ends = [host.reach(way), beast.reach(way)];
    const past = at < 0 ? Math.min(...ends.map(([left]) => left)) - PAST - from : Math.max(...ends.map(([, to]) => to)) + PAST - from;
    return THREE.MathUtils.lerp(rest, past * size, Math.abs(at));
  };

  function stands(him: Drawn, built: Built, told: Told): void {
    posed(him, built, host.measure, pose);
    if (after && told.time === 0 && was === null) [was, eases] = [copied(pose), EASES.still];
    // From the floor he gets up again: the next run is on, and he does not stand there from one picture to the next.
    const sits = him.plays?.motion === "falls";
    if (sat !== null && !sits) [was, since, eases] = [told.time === 0 ? null : sat, told.time, EASES.floor];
    if (was !== null && told.time > 0) {
      since ??= told.time;
      const w = (told.time - since) / eases;
      if (w >= 1 || told.act !== null) was = null;
      else toward(pose, was, 1 - THREE.MathUtils.smoothstep(w, 0, 1));
    }
    sat = sits ? copied(pose) : null;
    const { spot } = pose, { time } = told, moves = clock.now({ ...told, calm: runs.calm });
    line = runs.still === null ? moves : { at: runs.still, off: 0, runs: 0 };
    // Turned over it is about his middle; his feet are his ground.
    place.rotation.set(spot.pitch, 0, spot.roll);
    place.position.set(spot.x, GROUND + spot.up + middle, spot.z).add(other.set(0, -middle, 0).applyEuler(place.rotation));
    // One who is not seen is not moved.
    const alone = line.at <= -0.999 ? "beast" : line.at >= 0.999 ? "host" : null;
    host.model.visible = alone !== "beast";
    beast.model.visible = alone !== "host";
    host.wears(pose, time);
    if (beast.model.visible) beast.wears(pose, time);
    hat.quaternion.copy(pose.head);
    hat.position.copy(host.nose(nose)).add(other.set(0, 0.012 * HIM.tall, 0.02 - host.measure.nose.z).applyQuaternion(pose.head));
    hat.scale.setScalar((HEAD.wide * HIM.tall) / HEAD.drawn);
    face.position.copy(hat.position);
    face.quaternion.copy(pose.head);
    if (beast.model.visible && alone === null) nose.lerp(beast.nose(other), 0.5);
    root.updateMatrixWorld(true);

    now.alone = alone;
    now.shows = alone !== null ? 0 : 1 - THREE.MathUtils.smoothstep(Math.abs(line.at), 0.9, 0.999);
    now.handle = line.runs;
    now.glows = runs.still === null ? 1 : 0;
  }
  now.reads = () => {
    const high = (y: number): number => place.localToWorld(other.set(0, y, 0)).y;
    now.tall = HIM.tall * place.getWorldScale(other).y;
    now.nose.copy(place.localToWorld(other.copy(nose)));
    now.floor = high(Math.max(0, Math.min(pose.feet[0].at.y, pose.feet[1].at.y) - host.measure.ankle) * 0.9);
    now.top = place.localToWorld(other.copy(face.position)).y + 0.075 * now.tall;
    now.belt = high(pose.hips.at.y * BELT);
  };
  return {
    root, stands, hat, face, pose, bodies: { host, beast },
    runs: (so) => { runs = { ...runs, ...so }; },
    pales: (much) => { now.pale = much; },
    shades: (as) => { now.shade = as; },
    line: () => line,
    palm: (i, into) => place.localToWorld(host.palm(i, into)),
    mouth: (into) => place.localToWorld(host.mouth(into)),
  };
}
