// Pure foot paths for the painted runners.  A paw spends its contact time on
// one level line moving back with the train, then folds under quickly.  Ride
// and runner.ts both read these values so the body's rise is the same motion as
// the feet, rather than a second bob layered on top.

export type Foot = { readonly x: number; readonly y: number; readonly down: boolean };
export type LegMotion = { readonly foot: Foot; readonly hip: readonly [number, number]; readonly bend: readonly [number, number, number] };
export type RunnerMotion = { readonly bodyLift: number; readonly pitch: number; readonly arch: number; readonly legs: readonly LegMotion[] };

const DEG = Math.PI / 180;
const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const clamp = (u: number): number => Math.max(0, Math.min(1, u));
const frac = (u: number): number => u - Math.floor(u);

/** A bound's phase, shortened a little at highball and varied by the foe's salt. */
export function runnerPhase(stride: number, rush: number, salt: number, bound: number): number {
  const period = bound * (1 - 0.16 * clamp(rush)) * (0.97 + 0.06 * salt);
  return frac(stride / period + salt);
}

type Def = { readonly hip: readonly [number, number]; readonly joints: readonly (readonly [number, number])[]; readonly paw: readonly [number, number]; readonly phase: number; readonly stance: number; readonly hind: boolean; readonly horse?: boolean };

const heelerDefs: readonly Def[] = [
  { hip: [420, 450], joints: [[420, 450], [385, 517], [350, 555]], paw: [330, 545], phase: 0.46, stance: 0.27, hind: false },
  { hip: [620, 430], joints: [[620, 430], [590, 500], [570, 555]], paw: [550, 600], phase: 0.56, stance: 0.24, hind: false },
  { hip: [800, 440], joints: [[800, 440], [760, 520], [730, 580]], paw: [730, 580], phase: 0, stance: 0.27, hind: true },
  { hip: [890, 410], joints: [[890, 410], [850, 480], [985, 480]], paw: [975, 555], phase: 0.05, stance: 0.27, hind: true },
];

const horseDefs: readonly Def[] = [
  { hip: [1030, 570], joints: [[1030, 570], [1215, 650], [1328, 708]], paw: [1406, 744], phase: 0.12, stance: 0.27, hind: true, horse: true },
  { hip: [1085, 525], joints: [[1085, 525], [1245, 602], [1388, 672]], paw: [1482, 703], phase: 0.17, stance: 0.27, hind: true, horse: true },
  { hip: [600, 585], joints: [[600, 585], [425, 642], [318, 702]], paw: [234, 746], phase: 0.56, stance: 0.26, hind: false, horse: true },
  { hip: [528, 585], joints: [[528, 585], [425, 642], [262, 643]], paw: [188, 672], phase: 0.66, stance: 0.24, hind: false, horse: true },
];

/** Contact path for one paw.  Positive x is back along the ground as the train runs left. */
function path(def: Def, u: number): Foot {
  const t = frac(u - def.phase);
  const reach = 88;
  if (t <= def.stance) {
    const q = t / def.stance;
    return { x: def.hip[0] - reach + 2 * reach * q, y: def.paw[1], down: true };
  }
  const q = smooth((t - def.stance) / (1 - def.stance));
  const x = def.hip[0] + reach - 2 * reach * q;
  return { x, y: def.paw[1] - 14 - 54 * Math.sin(Math.PI * q), down: false };
}

/** Three-segment IK for the painted leg, with the paw as the end effector.
 * Starting from the drawing's own joints means the idle pose has exactly zero
 * bend. The last segment is the paw, so its contact point stays on the path. */
function ik(def: Def, foot: Foot): readonly [number, number, number] {
  const p = [
    [def.joints[0]![0], def.joints[0]![1]],
    [def.joints[1]![0], def.joints[1]![1]],
    [def.joints[2]![0], def.joints[2]![1]],
    [def.paw[0], def.paw[1]],
  ] as [[number, number], [number, number], [number, number], [number, number]];
  const lengths = [
    Math.max(24, Math.hypot(p[1]![0] - p[0]![0], p[1]![1] - p[0]![1])),
    Math.max(24, Math.hypot(p[2]![0] - p[1]![0], p[2]![1] - p[1]![1])),
    Math.max(18, Math.hypot(p[3]![0] - p[2]![0], p[3]![1] - p[2]![1])),
  ];
  const rest = [
    Math.atan2(p[1]![1] - p[0]![1], p[1]![0] - p[0]![0]),
    Math.atan2(p[2]![1] - p[1]![1], p[2]![0] - p[1]![0]),
    Math.atan2(p[3]![1] - p[2]![1], p[3]![0] - p[2]![0]),
  ];
  const dx = foot.x - p[0]![0];
  const dy = foot.y - p[0]![1];
  const distance = Math.hypot(dx, dy);
  const maxReach = lengths[0]! + lengths[1]! + lengths[2]! - 1;
  if (distance > maxReach) {
    const q = maxReach / Math.max(1, distance);
    p[3]![0] = p[0]![0] + dx * q;
    p[3]![1] = p[0]![1] + dy * q;
  } else {
    p[3]![0] = foot.x;
    p[3]![1] = foot.y;
  }
  // FABRIK follows the preferred bend from the painted pose and converges in a
  // handful of passes for the short dog and horse limbs.
  for (let pass = 0; pass < 8; pass++) {
    p[2]![0] = p[3]![0] + (p[2]![0] - p[3]![0]) * lengths[2]! / Math.max(1, Math.hypot(p[2]![0] - p[3]![0], p[2]![1] - p[3]![1]));
    p[2]![1] = p[3]![1] + (p[2]![1] - p[3]![1]) * lengths[2]! / Math.max(1, Math.hypot(p[2]![0] - p[3]![0], p[2]![1] - p[3]![1]));
    for (let i = 1; i >= 0; i--) {
      const dx2 = p[i]![0] - p[i + 1]![0];
      const dy2 = p[i]![1] - p[i + 1]![1];
      const q = lengths[i]! / Math.max(1, Math.hypot(dx2, dy2));
      p[i]![0] = p[i + 1]![0] + dx2 * q;
      p[i]![1] = p[i + 1]![1] + dy2 * q;
    }
    p[0]![0] = def.hip[0];
    p[0]![1] = def.hip[1];
    for (let i = 0; i < 3; i++) {
      const dx2 = p[i + 1]![0] - p[i]![0];
      const dy2 = p[i + 1]![1] - p[i]![1];
      const q = lengths[i]! / Math.max(1, Math.hypot(dx2, dy2));
      p[i + 1]![0] = p[i]![0] + dx2 * q;
      p[i + 1]![1] = p[i]![1] + dy2 * q;
    }
  }
  const now = [
    Math.atan2(p[1]![1] - p[0]![1], p[1]![0] - p[0]![0]),
    Math.atan2(p[2]![1] - p[1]![1], p[2]![0] - p[1]![0]),
    Math.atan2(p[3]![1] - p[2]![1], p[3]![0] - p[2]![0]),
  ];
  // The painted limbs are short. Keep the solver on the visible bend of the
  // drawing when a target is near the reach limit, instead of taking the
  // equivalent turn around the back of a joint.
  const limit = def.horse ? 2.1 : 0.9;
  return [
    Math.max(-limit, Math.min(limit, now[0]! - rest[0]!)),
    Math.max(-limit, Math.min(limit, now[1]! - rest[1]!)),
    Math.max(-limit, Math.min(limit, now[2]! - rest[2]!)),
  ];
}

function motion(defs: readonly Def[], u: number, rush: number, horse: boolean): RunnerMotion {
  const flight = horse ? u < 0.12 : u >= 0.32 && u < 0.46;
  const gathered = horse ? u >= 0.88 : u >= 0.8;
  const legs: LegMotion[] = [];
  for (const def of defs) {
    let foot = path(def, u);
    if (flight) foot = horse
      ? { x: def.paw[0], y: def.paw[1], down: false }
      : { x: def.hip[0] + (def.hind ? 88 : -88), y: def.paw[1] - 18, down: false };
    else if (gathered) foot = { x: def.hip[0] + (def.hind ? -28 : 0), y: def.paw[1] - 58, down: false };
    const bend = ik(def, foot);
    legs.push({ foot, hip: def.hip, bend });
  }
  const f1 = horse ? (u < 0.12 ? Math.sin((u / 0.12) * Math.PI) : 0) : u >= 0.32 && u < 0.46 ? Math.sin(((u - 0.32) / 0.14) * Math.PI) : 0;
  const f2 = horse ? (u >= 0.88 ? Math.sin(((u - 0.88) / 0.12) * Math.PI) : 0) : u >= 0.8 ? Math.sin(((u - 0.8) / 0.2) * Math.PI) : 0;
  const bodyLift = -(horse ? 0.065 : 0.09) * (f1 + f2) * (1 + 0.1 * clamp(rush));
  // The nose rises through the hind push and dips as the fore pair lands.
  const pitch = (u < 0.32 ? 4 * Math.sin((u / 0.32) * Math.PI) : 0) * DEG - (u >= 0.46 && u < 0.8 ? 4 * Math.sin(((u - 0.46) / 0.34) * Math.PI) : 0) * DEG;
  const arch = gathered ? 18 * Math.sin(((u - (horse ? 0.88 : 0.8)) / (horse ? 0.12 : 0.2)) * Math.PI) : 0;
  return { bodyLift, pitch, arch, legs };
}

export function heelerMotion(u: number, rush = 0, salt = 0): RunnerMotion {
  return motion(heelerDefs, frac(u + (salt - 0.5) * 0.015), rush, false);
}

export function outriderMotion(u: number, rush = 0, salt = 0): RunnerMotion {
  return motion(horseDefs, frac(u + (salt - 0.5) * 0.012), rush, true);
}

export const HEELER_BOUND = 430;
export const OUTRIDER_BOUND = 470;
