// What the figures of SCP-3125's room do as they come and go (2026-12-23), and who steps out of a cell back into the cage
// (Group Photo, 2026-12-24), each a move of the figure's own (foe-acts.ts
// `FoeAct`) in place of a walk to or from the room's edge: the star tears open down the wall, each spider comes out through
// it legs first and lands at the end of the line, and the star closes behind the last. No three here: the beats read the
// lengths too.

import type { Aimed, FoeAct } from "./foe-acts.ts";
import { ease, type FoePose, leap, swell, trip } from "./foe-pose.ts";

const { sin, max, min } = Math;

/** How long SCP-3125 takes to unfold (asked for so, 2026-12-23: only when it is out do its plate, its sign and the hand come), in ms at Normal. */
export const UNFOLDS = 900;

/** When the crack has run down the wall and is torn open, in ms at Normal: the sound's own rip is there too (audio/patches.ts "star.tears"). */
const RIPS = 460;
/** When a spider is through, lets go of the star's edge and jumps, and when it lands ("spider.comes"). */
const JUMPS = 360;
export const LANDS = 780;

/** Ruth runs in with the laptop: when she is at her stool and hops on, sits, has put it down, and has the lid open ("ruth.runs"). */
export const RUTH = { step: 118, there: 620, sits: 800, put: 900, opens: 960, open: 1260 } as const;
/**
 * Ruth that long on her way in, or null at her desk: how far from her stool (1 out of the room), how upright, how far into
 * her steps, how high in her hop, how far the laptop is still in her arms and how far its lid is open.
 */
export function ruthAt(t: number | null) {
  if (t === null) return { far: 0, up: 0, stride: 0, hop: 0, holds: 0, open: 1 };
  const sits = ease(t, RUTH.there, RUTH.sits);
  return { far: 0.9 * (1 - min(1, max(0, t / RUTH.there))) + 0.1 * (1 - sits), up: 1 - sits, stride: (min(t, RUTH.there) / RUTH.step) * Math.PI, hop: leap(t, RUTH.there, RUTH.sits, 1), holds: 1 - ease(t, RUTH.there + 40, RUTH.put), open: ease(t, RUTH.opens, RUTH.open) };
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
  // Ruth runs in from the room's edge with the laptop in her arms, hops on the stool, puts it down and opens it. Her desk stands still.
  runsIn: { ms: 1340, aim: "none", at: (t): FoePose => ({ comes: t }) },
  // A crack runs down the wall from the top, shivers, and is torn wide.
  tearsOpen: {
    ms: 1100, aim: "none",
    at: (t): FoePose => {
      const crack = ease(t, 0, 300), rip = ease(t, RIPS, RIPS + 130);
      const tall = max(0.01, crack * (1 + 0.12 * swell(t, RIPS, RIPS + 120, 760)));
      return { tall, up: 1 - max(crack, 0.01), wide: 0.08 + 0.06 * Math.abs(sin(t / 17)) * (1 - rip) + 0.92 * rip + 0.34 * swell(t, RIPS, RIPS + 160, 760) - 0.09 * swell(t, 640, 800, 1060), across: 0.014 * sin(t / 11) * crack * (1 - ease(t, 620, 900)), tip: 0.05 * sin(t / 70) * swell(t, RIPS, 620, 1000) };
    },
  },
  // It is pushed wide as something comes through.
  yields: { ms: 700, aim: "none", at: (t): FoePose => ({ wide: 1 + 0.42 * swell(t, 0, 240, 700), tall: 1 + 0.07 * swell(t, 40, 260, 640), across: 0.01 * sin(t / 14) * swell(t, 0, 200, 520) }) },
  // It is drawn shut to a line, and the line runs up the wall and is gone.
  closesUp: {
    ms: 760, aim: "none",
    at: (t): FoePose => {
      const shut = ease(t, 90, 340), gone = ease(t, 430, 720);
      return { wide: 1 + 0.16 * swell(t, 0, 80, 200) - 0.95 * shut, tall: max(0.01, 1 - gone), up: 1 - max(0.01, 1 - gone), across: 0.012 * sin(t / 9) * swell(t, 280, 380, 520) };
    },
  },
  // Its front legs are through first, then all of it hangs in the star, small; it jumps, and lands on its feet in its place.
  comesOut: {
    ms: 1040, aim: "on",
    at: (t, to): FoePose => {
      const from = to === null ? { x: 0, y: 0.7 } : { x: to.across, y: to.up + 0.36 * to.tall };
      const out = ease(t, 0, JUMPS), jump = ease(t, JUMPS, LANDS);
      const size = 0.1 + 0.34 * out + 0.56 * jump;
      const lands = swell(t, LANDS - 10, LANDS + 60, 1040);
      return {
        across: from.x * (1 - jump),
        up: from.y * (1 - jump) + leap(t, JUMPS, LANDS, 0.32),
        tall: size * (1 - 0.3 * lands) * (1 + 0.14 * swell(t, JUMPS, 520, LANDS)),
        wide: size * (0.55 + 0.45 * ease(t, 120, JUMPS + 120)) * (1 + 0.2 * lands),
        comes: t,
        tip: 0.32 * swell(t, JUMPS - 60, 500, LANDS),
      };
    },
  },
  // On the script's last turn it loses its outline and falls apart where it hangs: its bones let go of one another, its black body drifts off, and nothing lands (big/spider.ts).
  goesOut: { ms: 760, aim: "none", at: (t): FoePose => ({ own: ease(t, 0, 700), up: 0.075 + 0.05 * ease(t, 0, 760), tall: 1 + 0.1 * swell(t, 0, 120, 420), wide: 1 - 0.08 * swell(t, 0, 90, 260) }) },
} as const satisfies Readonly<Record<string, FoeAct>>;
export type RoomAct = keyof typeof ROOM_ACTS;
/** The beat's word for one of them, aimed `at` another figure, the replay going on after `waits` of it. */
export const roomMove = <F>(pose: RoomAct, o: { readonly at?: readonly F[]; readonly waits?: number } = {}) => ({ pose, ms: ROOM_ACTS[pose].ms, ...o });
export const isRoomAct = (name: string): name is RoomAct => Object.hasOwn(ROOM_ACTS, name);
