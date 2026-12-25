// What the figures of SCP-3125's room do as they come and go (2026-12-23), and who steps out of a cell back into the cage
// (Group Photo, 2026-12-24), each a move of the figure's own (foe-acts.ts
// `FoeAct`) in place of a walk to or from the room's edge. No three here: the beats read the lengths too.

import type { Aimed, FoeAct } from "./foe-acts.ts";
import { ease, type FoePose, leap, swell, trip } from "./foe-pose.ts";

const { sin, max, min } = Math;

/** How long SCP-3125 takes to unfold (asked for so, 2026-12-23: only when it is out do its plate, its sign and the hand come), in ms at Normal. */
export const UNFOLDS = 900;

/** When a limb of it that comes down has its fingers on the floor, in ms at Normal ("limb.comes"). */
export const LANDS = 780;

/**
 * Ruth in the room of SCP-3125 (2026-12-25, as asked, BRIEF 5.168), in ms at Normal. She comes in: the wheel of the hatch in the side wall
 * is spun, it is let go and swings open, she is in it, walks out into the room, stops and looks up at what hangs there ("ruth.comes"). She talks
 * with him standing. Then she turns, walks to the stool, hops on and has her hands on the keys ("ruth.sits").
 */
export const RUTH = { lets: 320, open: 780, out: 700, walks: 900, there: 2150, up: 2420, ms: 2700, step: 178, turns: 170, back: 900, sits: 1080, keys: 1240, sitting: 1300, wakes: 1150 } as const;
/** The room both she and the computer are measured by, so that one is as large as the other wants it: low and high, in the units they are drawn in. */
export const DESK_ROOM = { low: [-62, -29, 0], high: [62, 76, 0] } as const;
/** Where her feet are, from the middle of the computer, in the units the two are drawn in (ruth.ts `DESK_ROOM`), and how large she is: in the hatch, which is far off, where she stops, and at the stool. */
export const RUTH_AT = { hatch: { x: 25, y: 34, size: 0.52 }, stops: { x: -102, y: -31, size: 1 }, stool: { x: 47, y: -31, size: 1 } } as const;
/** The hatch round her there: its middle over her feet, and half its width and height. */
export const HATCH = { up: 24, w: 19, h: 30 } as const;
export type RuthPose = {
  readonly here: boolean; readonly x: number; readonly y: number; readonly size: number;
  /** How she is turned: 0 to the left, to him; a half turn to the right. */
  readonly turn: number;
  /** How far up on her feet, how far into her steps, how much she goes, and how high in her hop onto the stool. */
  readonly up: number; readonly stride: number; readonly walks: number; readonly hop: number;
  /** How far she looks up at it, how far to him, how far her hand is out as she asks, and how much she works at the keys. */
  readonly looks: number; readonly toHim: number; readonly asks: number; readonly types: number;
  /** How far open the hatch is. */
  readonly hatch: number;
};
const AT_WORK: RuthPose = { here: true, ...RUTH_AT.stool, turn: 0, up: 0, stride: 0, walks: 0, hop: 0, looks: 0, toHim: 0, asks: 0, types: 1, hatch: 1 };
/** Ruth on her feet in his other rooms, turned as he is; her eyes go over what is there now and then. Pure. */
export const ruthBehind = (t: number): RuthPose => ({ ...AT_WORK, x: 0, up: 1, types: 0, turn: 2, looks: 0.25 * trip(t % 9, 3, 3.4, 5, 5.6), hatch: 0 });
/** How long after its own place has shown through the room she looks up from the keys (whole-now.ts), and for how long, in s. */
const GLANCES = { after: 0.1, up: 0.16, stays: 1.1, down: 0.5 } as const;
let glanced = { nth: 0, at: -9 };
/** Ruth at the keys at `t` s; `nth`: how often the room has given way so far. She looks up each time. */
export function ruthWorks(t: number, nth: number): RuthPose {
  if (nth !== 0 && nth !== glanced.nth) glanced = { nth, at: t };
  const s = t - glanced.at - GLANCES.after;
  return t === 0 || s < 0 || s > 3 ? AT_WORK : { ...AT_WORK, looks: 0.8 * trip(s, 0, GLANCES.up, GLANCES.up + GLANCES.stays, GLANCES.up + GLANCES.stays + GLANCES.down) };
}
/** Ruth `t` ms into her coming in, or from `SITS_FROM` on into her sitting down; or on her feet while they talk, `on` ms by now. Pure. */
export const SITS_FROM = 10_000;
export function ruthAt(t: number | "talks", on = 0): RuthPose {
  const { hatch, stops, stool } = RUTH_AT, stands = { ...AT_WORK, ...stops, up: 1, types: 0 };
  // What she asks first is still said up to it; then she has turned to him.
  if (t === "talks") return { ...stands, looks: 0.85 * (1 - ease(on, 900, 1250)), toHim: ease(on, 900, 1250), asks: 0.8 * trip(on, 250, 550, 1500, 2000) };
  if (t < SITS_FROM) {
    const way = ease(t, RUTH.walks, RUTH.there), goes = trip(t, RUTH.walks, RUTH.walks + 160, RUTH.there - 180, RUTH.there), mix = (a: number, b: number): number => a + (b - a) * way;
    return { ...stands, here: t >= RUTH.out, x: mix(hatch.x, stops.x), y: mix(hatch.y, stops.y), size: mix(hatch.size, stops.size), stride: (max(0, min(t, RUTH.there) - RUTH.walks) / RUTH.step) * Math.PI, walks: goes, looks: 0.85 * ease(t, RUTH.there - 60, RUTH.up), hatch: ease(t, RUTH.lets, RUTH.open) };
  }
  const s = t - SITS_FROM, way = ease(s, RUTH.turns - 60, RUTH.back), hops = ease(s, RUTH.back, RUTH.sits);
  return { ...stands, x: stops.x + (stool.x - stops.x) * way, y: stool.y, turn: Math.PI * trip(s, 0, RUTH.turns, RUTH.back - 40, RUTH.sits - 40), stride: (min(s, RUTH.back) / (RUTH.step * 0.82)) * Math.PI, walks: trip(s, RUTH.turns - 80, RUTH.turns + 60, RUTH.back - 100, RUTH.back), up: 1 - hops, hop: leap(s, RUTH.back, RUTH.sits, 1), types: ease(s, RUTH.keys, RUTH.sitting) };
}

/** SCP-3125 that far out, 0 to 1: how much of its core is there, of each of its five fingers, and of the shadow behind it. */
export const unfoldsAt = (out: number) => ({ core: ease(out, 0, 0.3), finger: (i: number) => ease(out, 0.16 + 0.12 * i, 0.52 + 0.12 * i), echo: ease(out, 0.7, 1) });

/**
 * The Grey Man's coming in (../lamps.tsx), in ms at Normal: when the lamps go out, when they stutter, how long each time, when
 * they stay on, and when the fight goes on. Two stutters lie half a second apart, so there are never more than three flashes in a second.
 */
export const ALL_ALONG = { out: 300, first: 950, second: 1450, third: 2000, blink: 180, ends: 2500 } as const;

/**
 * The Grey Man's field takes a card (../palm.tsx; 2026-12-23, asked for so: he lifts his hand, the card goes grey, crosses to
 * his palm and is wiped out there), in ms at Normal: when it is grey in the hand, in his palm, wiped, and gone.
 */
export const PALM = { grey: 150, there: 360, wipes: 400, gone: 700 } as const;

/** With his palm on the face of whom he goes for, his arm all out. */
const palmOn = (to: Aimed | null): FoePose => ({ attack: 1, across: to === null ? -2 : to.across - Math.sign(to.across) * PALM_ON.short, up: PALM_ON.up });

/**
 * How short a light between two darks may be (asked for so, 2026-12-23: "a light between two darks stays on at least 120 ms at
 * Normal or does not come on at all"), in ms at Normal.
 */
export const LIT_AT_LEAST = 120;
/**
 * The Grey Man's first blow (his-lights.tsx; 2026-12-23, asked for so: no walk, the lamps out, the palm on the Beast's face, one
 * contact), in ms at Normal: when the lamps are back, when the blow lands, and the second dark, in which he is put back.
 */
export const LAYS = { on: 460, hit: 720, off: 1180, ends: 1420 } as const;
/**
 * SCP-173 moves (mechanics/cage/foes/scp_173.ts; 2026-12-25): nobody sees it. The lamps blink, and it stands at him with its hands
 * at his neck; the blow lands; they blink once more, and it stands a step nearer than before. In ms at Normal: when the light
 * is on it, when the blow lands (its scrape over the floor ends there: audio/patches.ts "comes.stone"), and the second blink;
 * and how long the one is in which it goes into the cage.
 */
export const SNAPS = { on: 300, hit: 480, off: 1160, ends: 1360, blink: 220 } as const;
/**
 * Wipe It Clean, his strongest (his-lights.tsx; 2026-12-23, asked for so: the lamps sink from the start of the turn it comes in,
 * the hum stops, he stands nearer, and the blow lands in the dark), in ms at Normal: the lamps are out while he comes nearer,
 * up to where they stay by `sunk`; at his act the blow lands `hit` in; and they stay out `back` longer while he goes to his place.
 * 2026-12-24, as asked ("the black stays, it is his; but in it one must see the hand laid on him, a pale one out of the dark, and
 * him struck, before the light is back"): from `hand` it comes, it lies on the Beast's face from `on`, and it is `gone` in the dark.
 */
export const WIPES = { out: 620, sunk: 980, hand: 230, on: 470, hit: 620, off: 800, gone: 1000, home: 1040, back: 460, up: 420 } as const;
/**
 * How far short of whom he lays his palm on he stands, how much higher than on the floor, and how far his hand goes after the
 * face it has hit, in his heights. Regression (filmed on the Beast's new body, 2026-12-25): that is thrown off further than
 * the drawn one's was, and the hand stayed in the air where it had been.
 */
const PALM_ON = { short: 0.56, up: 0, after: 0.2 } as const;
/** How far that is on its way `ms` into Wipe It Clean, 0 to 1: it stays there until the light goes, and the light goes after his face with it (his-lights.tsx). */
export const wipesOff = (ms: number): number => ease(ms, WIPES.hit - 60, WIPES.hit + 50) * (1 - ease(ms, WIPES.off, WIPES.gone));

/** One steps out of its cell and hops back into the cage (Group Photo), in ms at Normal: when it is off the floor, when it lands, and how long after it the next one goes. */
export const STEPS_BACK = { off: 90, lands: 430, next: 120 } as const;

export const ROOM_ACTS = {
  // From where it stood in its cell and as tall as it stood there, in one hop over what is between, and down on both feet.
  stepsBack: {
    ms: 600, aim: "on",
    at: (t, to): FoePose => {
      const from = to ?? { across: 1.6, up: 0, tall: 1 }, { off, lands } = STEPS_BACK;
      const goes = ease(t, off, lands), size = from.tall + (1 - from.tall) * goes, down = swell(t, lands - 10, lands + 60, 600);
      return {
        across: from.across * (1 - goes),
        up: from.up * (1 - goes) + leap(t, off, lands, 0.45),
        tall: size * (1 - 0.16 * swell(t, 0, off - 20, off + 80)) * (1 - 0.2 * down),
        wide: size * (1 + 0.14 * down),
        tip: 0.18 * swell(t, off, (off + lands) / 2, lands),
      };
    },
  },
  // He stands at the far door, then halfway, then in his place; he is moved in the dark, and stands quite still in the light.
  allAlong: {
    ms: ALL_ALONG.ends, aim: "on",
    at: (t, to): FoePose => {
      const { first, second, blink } = ALL_ALONG;
      const near = t < first + blink ? { tall: 0.36, up: 0.3, across: 0.34 } : t < second + blink ? { tall: 0.62, up: 0.16, across: 0.16 } : { tall: 1, up: 0, across: 0 };
      return { tall: near.tall, wide: near.tall, up: near.up, across: near.across * (to?.across ?? -1.6) };
    },
  },
  // His hand comes half out to the card where he stands, and goes back when it is wiped out.
  palms: { ms: 860, aim: "none", at: (t): FoePose => ({ attack: 0.34 * trip(t, 0, 160, PALM.gone - 40, 860) }) },
  // He is moved in the dark and only there: the lamps show him with his palm on the Beast's face, and then in his place again.
  laysHand: {
    ms: LAYS.ends + 60, aim: "him",
    at: (t, to): FoePose => (t < LAYS.on - 60 || t >= LAYS.off + 60 ? {} : palmOn(to)),
  },
  // Nobody sees him come or go: only his hand is seen, as it comes out of the dark onto the Beast's face and presses there (his-lights.tsx `handLit`).
  wipesClean: {
    ms: WIPES.home + 60, aim: "him",
    at: (t, to): FoePose => {
      if (t < 200 || t >= WIPES.home) return {};
      const on = palmOn(to), press = PALM_ON.after * wipesOff(t);
      return { ...on, attack: 0.3 + 0.7 * ease(t, WIPES.hand, WIPES.on), across: (on.across ?? 0) + Math.sign(on.across ?? 0) * press };
    },
  },
  // SCP-3125 unfolds out of its core where it stays, one finger after another (big/scp_3125.ts, `unfoldsAt`).
  unfolds: { ms: UNFOLDS, aim: "none", at: (t): FoePose => ({ comes: t }) },
  // Ruth comes in by the hatch, stops and looks up; and she sits down at the computer (`ruthAt`).
  comesIn: { ms: RUTH.ms, aim: "none", at: (t): FoePose => ({ comes: t }) },
  sitsDown: { ms: RUTH.sitting, aim: "none", at: (t): FoePose => ({ comes: SITS_FROM + t }) },
  // A limb comes down out of the dark over the gap where it will stand, its fingers shut, opens them, and is on the floor with all five at once (big/limb.ts).
  comesDown: { ms: 1040, aim: "none", at: (t): FoePose => ({ comes: t }) },
  // On the script's last turn it loses its outline and falls apart where it hangs: its bones let go of one another, its black body drifts off, and nothing lands (big/spider.ts).
  goesOut: { ms: 760, aim: "none", at: (t): FoePose => ({ own: ease(t, 0, 700), up: 0.075 + 0.05 * ease(t, 0, 760), tall: 1 + 0.1 * swell(t, 0, 120, 420), wide: 1 - 0.08 * swell(t, 0, 90, 260) }) },
} as const satisfies Readonly<Record<string, FoeAct>>;
export type RoomAct = keyof typeof ROOM_ACTS;
/** The beat's word for one of them, aimed `at` another figure, the replay going on after `waits` of it. */
export const roomMove = <F>(pose: RoomAct, o: { readonly at?: readonly F[]; readonly waits?: number } = {}) => ({ pose, ms: ROOM_ACTS[pose].ms, ...o });
export const isRoomAct = (name: string): name is RoomAct => Object.hasOwn(ROOM_ACTS, name);
