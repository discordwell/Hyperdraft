// What a thing's body does as its own rule works (2026-12-22; mechanics/cage/foes): one row a sign the fight gives, so the
// Law's Left Hand stamps, the Fox Breacher charges and the Dog barks, and nothing a thing does by its rule is only a number that
// changes. An act shows its cause and its effect: the one that does it goes for what it touches, and what is touched
// answers (`ANSWERS`, or the hit it takes). A row says where the body goes and how it stands from moment to moment; its
// limbs are its own blow's (`attack`). It runs under whatever comes after it, so it never holds up his next click: what
// the rule does lands `FOE_LEAD` in, all the page waits for it (beats.tsx `HOLD.foe`). None is played with motion off.
// No three here: the beats read the table too. test/foe-acts.test.ts holds every sign to a row.

import type { Weight } from "../../../../packages/shell/src/game.ts";
import type { SignKind } from "../../mechanics/types.ts";
import { BODIES, type BodyKind, NEXT_DOWN } from "./foe-bodies.ts";
import { ease, type FoePose, heave, leap, swell, trip } from "./foe-pose.ts";
import { CHANGES, SWELLS } from "../unlocks.ts";
import { THROW, leansAt } from "./lock-throw.ts";
import { ROOM_ACTS, SNAPS, isRoomAct } from "./room-acts.ts";

/** How far into an act what the rule does lands, in ms at Normal. */
export const FOE_LEAD = 300;

/** Whom the act is aimed at, from the thing's place in its own heights: right is positive, him at the left end. */
export type Aimed = { readonly across: number; readonly up: number; readonly tall: number; readonly who?: string };

export type FoeAct = {
  /** How long it runs, in ms at Normal. */
  readonly ms: number;
  /** Whom it goes for: him, the thing its sign is on or the cell of it, or nobody. */
  readonly aim: "him" | "on" | "none";
  /** How it stands `t` ms in; one timed by its blows is halfway from the first of them that lands to the last, and `blows` says how far it is from one to the next (stage/director.ts `Act`). */
  readonly at: (t: number, to: Aimed | null, blows?: Blows) => FoePose;
};
export type Blows = { readonly landed: number; readonly of: number; readonly next: number };

const { sin, cos, PI, max, min } = Math;
/** How far short of the one it goes for it stops. */
const short = (to: Aimed | null, by: number, none: number): number => (to === null ? none : to.across - Math.sign(to.across) * min(by, Math.abs(to.across)));

/**
 * The open cage, for an act that goes to it: who is in it, or, where the stage names him instead, the place beside him where it stands. Regression (logged in the
 * page, 2026-12-24): SCP-1568 reached for his feet and not into the cage, for its own blow comes next, and the stage says whom that is on before whom the act is on
 * (packages/shell/src/stage/director.ts `toward`).
 */
const cageBy = (to: Aimed | null): Aimed | null => (to?.who === "hero" ? { ...to, across: to.across + 0.96 * to.tall } : to);

/** How long one that runs into the cage is on its way (`FLEES`): as long as the longest way there takes (packages/shell/src/stage/director.ts `walkMs`), and until it stands still. */
export const FLEES_MS = 1160;

/** How far one goes that lays its head against a cell he has shut, and to which side: they stand at the end of the room, to its right, where the stage names nobody. */
const cellBy = (to: Aimed | null): number => (to === null || to.who === "hero" ? 0.1 : Math.sign(to.across) * max(0.1, Math.abs(to.across) - 1.05));

/** How far from his middle SCP-173 stands with its hands at his neck, in its own heights. */
const NECK = 0.5;

const L = FOE_LEAD;
/** SCP-914 at work (big/scp_914.ts): every wheel of it races, and its right door is thrown open. */
const churns: FoeAct = { ms: 820, aim: "none", at: (t) => ({ own: trip(t, 0, L - 60, 520, 820) }) };

/** A thing's own act, by the sign the fight gives as its rule works. */
export const FOE_ACTS: Readonly<Record<SignKind, FoeAct>> = {
  // ---- Act 1
  // The Fox Breacher takes a step back for it, runs at him across the whole room behind his ram, and backs off to his place.
  rams: {
    ms: 860, aim: "him",
    at: (t, to) => ({ across: 0.3 * swell(t, 0, 130, 220) + short(to, 0.75, -2) * trip(t, 120, L, L + 60, 860), tip: -0.05 * swell(t, 0, 130, 230) + 0.1 * swell(t, 170, L, 460), attack: trip(t, 130, L, L + 80, 620) }),
  },
  // SCP-1471 takes no step for it, as asked (2026-12-24): where it stands its jaw drops and both arms come up out of its hair, and stay so till it is far away again.
  strikes: { ms: 1000, aim: "none", at: (t) => ({ attack: trip(t, 60, L - 60, 980, 1000) }) },
  // SCP-173 is at him between two blinks of the lamps, and in its place, a step nearer, once they are dark again.
  snaps: { ms: SNAPS.ends, aim: "him", at: (t, to) => (t < SNAPS.on - 40 || t >= SNAPS.off + 40 ? {} : { attack: 1, across: short(to, NECK, -2) }) },
  // SCP-3199 squats with its plates on end, has the egg out of its beak as it lands on the floor, and looks at it; and an egg
  // shakes, cracks, has a leg out, and what is in it stands there (both are scp_3199.ts's).
  lays: { ms: 900, aim: "none", at: (t) => ({ lays: t / 900, tall: 1 - 0.07 * swell(t, 0, 170, L + 60), wide: 1 + 0.06 * swell(t, 0, 170, L + 60) }) },
  hatches: { ms: 820, aim: "none", at: (t) => ({ hatches: t / 820, up: leap(t, 0, 160, 0.05) + leap(t, 380, 640, 0.09), tip: 0.09 * sin(t / 20) * trip(t, 0, 60, 260, 420) }) },
  // The Researcher backs into the next one in the row with his eyes on the Beast, and his pages fly on to that one (staff.ts).
  rolls: {
    ms: 760, aim: "on",
    at: (t, to) => ({ across: short(to, 0.8, 0.7) * trip(t, 0, L, L + 60, 760), tip: -0.09 * swell(t, 200, L, 470), eyes: 1 + 0.6 * trip(t, 0, 80, 520, 760) }),
  },
  // SCP-738 sweeps over and lays his card back in his hand; played again, it swells with it.
  handsBack: { ms: 820, aim: "him", at: (t, to) => ({ across: short(to, 0.75, -2) * trip(t, 0, L, 420, 820), up: leap(t, 0, L, 0.18) + leap(t, 440, 800, 0.1), tip: 0.24 * trip(t, 120, L, 420, 640) }) },
  harder: { ms: 700, aim: "none", at: (t) => ({ tall: 1 + 0.22 * trip(t, 0, 240, 420, 700), wide: 1 + 0.18 * trip(t, 0, 240, 420, 700), tip: 0.05 * sin(t / 16) * trip(t, 100, 240, 420, 640), attack: 0.8 * trip(t, 60, L, 420, 700) }) },
  // SCP-650 knocks twice, and goes.
  walksIn: { ms: 520, aim: "none", at: (t) => ({ attack: swell(t, 0, 90, 190) + swell(t, 200, L, 430), tip: 0.12 * (swell(t, 0, 90, 190) + swell(t, 200, L, 430)) }) },
  // SCP-303 turns on its heel in the other doorway.
  stepsOut: { ms: 640, aim: "none", at: (t) => ({ spin: 2 * PI * ease(t, 0, 520), up: leap(t, 60, 420, 0.1), wide: 1 - 0.55 * swell(t, 0, 240, 520) }) },
  // SCP-1048 is pulled up off its feet by the thread, and out.
  letOut: { ms: 640, aim: "none", at: (t) => ({ up: 0.3 * trip(t, 0, 180, 420, 640), tip: -0.34 * trip(t, 0, 180, 400, 640), tall: 1 + 0.14 * swell(t, 0, 180, 420) }) },
  // A D-Class starts as another runs, and is off after him with a hand out for his back.
  follows: { ms: 640, aim: "none", at: (t) => ({ up: leap(t, 0, 170, 0.05), across: 0.05 * swell(t, 0, 110, 230) - 0.3 * trip(t, 200, 420, 500, 640), tip: 0.05 * trip(t, 200, 380, 500, 640), attack: 0.45 * trip(t, 120, L, 460, 640), eyes: 1 + 0.5 * trip(t, 0, 60, 480, 640) }) },
  // The Site Security goes up to the cage and throws its door to, all his weight on it.
  shutsDoor: { ms: 820, aim: "on", at: (t, to) => ({ across: short(to, 0.7, -0.7) * trip(t, 0, L, 520, 820), tip: -0.18 * swell(t, 60, 180, L - 20) + 0.34 * trip(t, 190, L, 500, 720), attack: trip(t, 160, L, 480, 700), wide: 1 + 0.1 * swell(t, L - 30, L + 20, 480) }) },
  // With too few bars up it swings straight back at him: he is thrown off it, and whoever is in there walks out.
  walksOut: { ms: 860, aim: "on", at: (t, to) => ({ across: short(to, 0.7, -0.7) * trip(t, 0, 200, L, 760), tip: 0.26 * swell(t, 80, 200, L) - 0.36 * swell(t, L - 20, 400, 760), up: leap(t, L, 520, 0.14), attack: trip(t, 80, 200, L, 460) }) },
  // What winds up draws back what it will strike with, and settles: O5 takes the lever, and SCP-106 draws his pool wide (`attack` under 0; big/o5.ts, scp_106.ts).
  winds: { ms: 760, aim: "none", at: (t) => ({ attack: -trip(t, 0, L, 460, 760) }) },
  windsLong: { ms: 760, aim: "none", at: (t) => ({ attack: -trip(t, 0, L, 460, 760) }) },
  // SCP-966 jump clear of his card.
  misses: { ms: 560, aim: "none", at: (t) => ({ up: leap(t, 0, 520, 0.42), tip: 0.2 * sin((t / 560) * 2 * PI) * swell(t, 0, 280, 560) }) },

  // ---- Act 2
  // SCP-7416 has three of its feelers up and taps the cards left with them, one after another (scps/grub.ts; it was Law's Left Hand's until 2026-12-24,
  // who brought a stamp down on them).
  cuts: { ms: 760, aim: "none", at: (t) => ({ tall: 1 + 0.06 * swell(t, 40, 180, 280) - 0.07 * swell(t, L - 40, L + 20, 480), wide: 1 + 0.05 * swell(t, L - 30, L + 20, 480), attack: trip(t, 170, L, L + 90, 560), own: t / 760 }) },
  // SCP-4384 gives his noise back from where it sits (`own`: its beak, its breast and the rings are scps/hawk.ts's), and
  // the Sound Man clatters at his card a hop a key and bangs its carriage home, and the noise that lands then cuts it short.
  types: {
    ms: 900, aim: "none",
    at: (t) => {
      const keys = Math.abs(sin((t / 65) * PI)) * (1 - ease(t, 175, 200) + trip(t, 420, 480, 780, 880));
      return { own: trip(t, 0, L, 560, 900), across: -0.95 * ease(t, 0, 195) * (1 - ease(t, 380, 900)), up: 0.16 * keys + leap(t, 190, 460, 0.42), tip: 0.13 * sin((t / 65) * PI) * (1 - ease(t, 175, 200)) - 0.4 * swell(t, 180, 250, 470), attack: max(0.55 * keys, trip(t, 180, 250, 380, 520)) };
    },
  },
  // Security throws the net over his cards, and shakes them out again.
  takes: { ms: 720, aim: "him", at: (t) => ({ tip: -0.16 * swell(t, 0, 140, 240) + 0.2 * trip(t, 180, L, 440, 720), across: -0.3 * trip(t, 160, L, 440, 720), attack: trip(t, 140, L, 440, 720) }) },
  drops: { ms: 420, aim: "none", at: (t) => ({ tip: 0.09 * sin((t / 420) * 4 * PI) * swell(t, 0, 140, 420) }) },
  givesBack: { ms: 560, aim: "none", at: (t) => ({ tip: 0.16 * sin((t / 560) * 6 * PI) * swell(t, 0, 200, 560), up: leap(t, 0, 260, 0.08) }) },
  // ●●|●●●●●|●●|● swallows the noise: up on its toes, wide with it, and down again.
  eatsOutside: { ms: 700, aim: "none", at: (t) => gulp(t) },
  eatsInside: { ms: 700, aim: "none", at: (t) => gulp(t) },
  // SCP-610 swells at the card he played, past its new size and back to it.
  swells: { ms: 680, aim: "none", at: (t) => ({ wide: 1 + 0.36 * swell(t, 40, L, 480) + 0.1 * swell(t, 440, 540, 680), tall: 1 + 0.24 * swell(t, 40, L, 480) + 0.07 * swell(t, 440, 540, 680), tip: 0.06 * sin(t / 24) * swell(t, 60, L, 420) }) },
  // The Wrong Copy does the card he aimed at another after him, from where it stands: up on its toes, arms out, a step at him.
  copies: { ms: 760, aim: "none", at: (t) => ({ attack: trip(t, 60, L, 460, 720), tall: 1 - 0.14 * swell(t, 0, 110, 210) + 0.26 * trip(t, 170, L, 460, 720), across: -0.32 * trip(t, 140, L, 460, 720), up: leap(t, 130, L + 60, 0.2), tip: 0.12 * trip(t, 170, L, 460, 720) }) },
  // SCP-914 works on the card in it.
  refines: churns,
  doubles: churns,
  wrecks: churns,
  halves: churns,
  leaves: churns,
  // SCP-1370 falls over, gets up, bows, and is somebody else (scps/robot.ts; it was a Forget-Me-Not's until 2026-12-24, who shook his head clean).
  forgets: { ms: 1150, aim: "none", at: (t) => ({ own: min(1, t / 1150), up: leap(t, 90, L + 80, 0.09), tall: 1 + 0.06 * trip(t, 0, 120, 380, 640) }) },
  // The White one turns its back on him until tomorrow.
  tomorrow: { ms: 900, aim: "none", at: (t) => ({ spin: 2.6 * trip(t, 0, L, 620, 900), tall: 1 - 0.12 * trip(t, 60, L, 620, 900) }) },
  // SCP-8647 goes to the cell and lays its head against the bars, and the lock falls out (scps/snake.ts; it was the Fire Eater's until 2026-12-24, who
  // leaned his torch into them).
  burns: { ms: 1100, aim: "on", at: (t, to) => ({ own: t / 1100, attack: trip(t, 100, 240, 700, 900), across: cellBy(to) * trip(t, 0, 240, 720, 1100) }) },

  // ---- Act 3
  // SCP-2662 rolls in front of the one he aims at, stands there for the card, and goes back.
  stepsIn: { ms: 1150, aim: "on", at: (t, to) => ({ across: (to === null ? -0.6 : to.across - 0.35) * trip(t, 0, L - 40, 760, 1150), up: leap(t, 0, L - 40, 0.12) + leap(t, 760, 1100, 0.08), attack: 0.4 * trip(t, 120, L, 700, 1000) }) },
  // SCP-1175 screams, crosses the yard at a run, rams whoever is new in the cage through the bars, and walks back to its place (scps/goat.ts).
  butts: { ms: 1300, aim: "none", at: (t) => ({ across: -0.62 * trip(t, 20, L - 20, 640, 1290), attack: 0.6 * trip(t, 120, L, 560, 800), own: t / 1300 }) },
  // Hammer Down strode up to the cage and beat the new bar flat; he is in saved fights alone.
  noBars: { ms: 1300, aim: "none", at: (t) => ({ across: -0.62 * trip(t, 20, L - 20, 640, 1290), attack: 0.6 * trip(t, 120, L, 560, 800), own: t / 1300 }) },
  // SCP-106 sinks out of sight and comes up again as he goes from card to card; caught, he is jerked up out of his pool and shakes (`own`: how far he is down in it, big/scp_106.ts).
  comesUp: { ms: 460, aim: "none", at: (t) => ({ own: trip(t, 0, 150, 200, 440) }) },
  caught: { ms: 820, aim: "none", at: (t) => ({ own: -0.15 * trip(t, 0, L, 420, 820), hit: 0.9 * trip(t, 0, 90, 420, 820), across: 0.012 * sin(t / 18) * trip(t, 40, L, 560, 820) }) },
  // And as the turn ends he goes down with the card he is behind, and comes up with it.
  sinks: { ms: 900, aim: "none", at: (t) => ({ own: trip(t, 0, L, 640, 880) }) },
  // SCP-2006 has not seen this card before: off the floor with both feet, down again, and a shake.
  learns: { ms: 680, aim: "none", at: (t) => ({ eyes: 1 + 0.5 * trip(t, 0, 60, 420, 680), up: leap(t, 0, 360, 0.13), tip: -0.06 * trip(t, 0, 120, 300, 620) + 0.05 * sin(t / 20) * trip(t, 380, 430, 480, 680) }) },
  // The Doorman bows his head to what the fire takes (gate_fire.ts).
  feeds: { ms: 640, aim: "none", at: (t) => ({ tip: 0.09 * trip(t, 0, L, 420, 640), tall: 1 - 0.03 * trip(t, 0, L, 420, 640) }) },
  // SCP-049 dabs a sign off his slip; at a card that does not fit he draws himself up and shakes his beak; and with the slip full he bows over it.
  ticks: { ms: 460, aim: "none", at: (t) => ({ attack: 0.4 * trip(t, 0, L - 40, L + 40, 460), tip: 0.09 * trip(t, 0, L - 40, L + 40, 460) }) },
  blots: { ms: 640, aim: "none", at: (t) => ({ tall: 1 + 0.06 * trip(t, 0, 160, 420, 640), spin: 0.22 * sin((t / 640) * 6 * PI) * swell(t, 0, 240, 640) }) },
  fills: { ms: 760, aim: "none", at: (t) => ({ up: leap(t, 0, L, 0.08), tall: 1 - 0.08 * trip(t, L - 40, L + 80, 560, 760), tip: 0.1 * trip(t, L - 40, L + 80, 560, 760) }) },
  // SCP-079 has one card too many (big/scp_079.ts): every cable of it stands on end at once, the arm goes up, its picture runs over, and it comes down hard on its feet.
  overflows: { ms: 1100, aim: "none", at: (t) => ({ up: leap(t, 0, L + 40, 0.12), tip: 0.075 * sin(t / 21) * trip(t, 60, L, 620, 860), own: trip(t, 0, L - 80, 640, 1080) }) },
  // The Foxhound barks twice, all of it off the floor.
  barks: { ms: 600, aim: "none", at: (t) => ({ attack: swell(t, 20, 130, 240) + swell(t, 250, 360, 540), up: leap(t, 20, 230, 0.16) + leap(t, 250, 470, 0.2), across: -0.1 * (swell(t, 20, 130, 240) + swell(t, 250, 360, 540)) }) },
  // SCP-1568's claw goes in between the bars and takes one out again, all of it but the claw staying as far back as its arm is long (scps/crab.ts; it was a
  // Field Medic's until 2026-12-24, who dragged him out).
  pulled: { ms: 980, aim: "on", at: (t, to) => ({ across: short(cageBy(to), 0.95, -0.4) * trip(t, 0, L, 380, 900), attack: trip(t, 60, L, 560, 900), own: t / 980 }) },
  // The pole sways with all it can take.
  caps: { ms: 860, aim: "none", at: (t) => ({ tip: 0.2 * sin((t / 860) * 5 * PI) * (1 - t / 860), tall: 1 - 0.05 * swell(t, 0, 90, 300) }) },
  // The Crawler folds flat and is through.
  slips: { ms: 680, aim: "none", at: (t) => ({ tall: 1 - 0.62 * trip(t, 0, 200, 440, 680), wide: 1 + 0.3 * trip(t, 0, 200, 440, 680), across: 0.1 * sin(t / 26) * trip(t, 120, 240, 420, 520) }) },
  // SCP-3008-2 lifts itself over the top.
  stepsOver: { ms: 780, aim: "none", at: (t) => ({ up: leap(t, 60, 700, 0.55), tip: -0.3 * swell(t, 40, 360, 740), tall: 1 + 0.12 * swell(t, 0, 340, 740) }) },
  // SCP-4743: two in five of its balloons burst on the first note of the scream, it jumps for it, and what is left of it is off into the cage (fodder/balloons.ts).
  pops: { ms: FLEES_MS, aim: "none", at: (t) => ({ own: t > 0 ? 1 : 0, flees: trip(t, 200, 330, 760, 1060), up: 0.12 * trip(t, 0, 130, 260, 520), across: 0.05 * trip(t, 0, 130, 240, 420), tall: 1 + 0.08 * swell(t, 0, 110, 330), eyes: 1 + 0.5 * trip(t, 0, 60, L, 600) }) },
  // A pin starts as the ball goes in; how it goes over is its going out of the fight (`GOES_OVER`).
  topples: { ms: 700, aim: "none", at: (t) => ({ up: leap(t, 0, L + 80, 0.07) }) },
  // SCP-3198 lets go with everything it has at whoever stands before it (fodder/scout.ts).
  shoots: { ms: 760, aim: "on", at: (t) => ({ attack: trip(t, 40, 130, 600, 740), across: 0.055 * trip(t, 40, 200, 560, 760) }) },
  // SCP-1661 is down over the bars as they go up, two turns of the pliers, and off with half of them in a neat bundle (fodder/scrap.ts).
  strips: { ms: 1100, aim: "none", at: (t) => ({ across: -0.5 * trip(t, 0, L - 50, 560, 1100), up: -0.24 * trip(t, 40, L - 50, 480, 900), attack: 0.94 * trip(t, 90, L, 460, 560), own: trip(t, L + 40, 460, 960, 1090) }) },
  // SCP-2303 shrinks from the blank side of his cards along the wall, as low as it gets, and is back.
  blanks: { ms: 760, aim: "none", at: (t) => ({ across: 0.34 * trip(t, 60, L, 460, 760), tall: 1 - 0.34 * trip(t, 40, L, 460, 740), wide: 1 + 0.22 * trip(t, 40, L, 460, 740) }) },
  // SCP-3097 is off after what he threw, over whoever it hit, and back; and SCP-7566 stands your cage's door beside its own, is the taller for a moment, and goes in yours.
  fetches: { ms: 940, aim: "on", at: (t, to) => ({ across: short(to, 0.5, -0.9) * trip(t, 0, L, 420, 900), up: leap(t, 20, L, 0.16) + leap(t, 440, 700, 0.12) + leap(t, 700, 900, 0.07), tip: 0.12 * swell(t, 40, L, 420) - 0.1 * swell(t, 440, 620, 880), attack: 0.6 * trip(t, 80, L, 380, 620) }) },
  wearsDoor: { ms: 900, aim: "none", at: (t) => ({ own: ease(t, 200, 480), across: 0.16 * trip(t, 0, 160, 300, 460), tip: 0.09 * swell(t, 0, 140, 300) - 0.09 * swell(t, 280, 420, 600), wide: 1 - 0.3 * swell(t, 240, 400, 620), up: leap(t, 560, 880, 0.1) }) },
  // SCP-2317 comes up as a chain goes; it lies on the bars and takes what it breaks; and with too few of them it is out over him to the shoulders.
  chainOff: { ms: 900, aim: "none", at: (t) => ({ tall: 1 + 0.1 * swell(t, 80, L + 60, 700), wide: 1 - 0.04 * swell(t, 80, L + 60, 700), tip: 0.03 * sin(t / 26) * trip(t, 60, L, 520, 900) }) },
  // The Doorman plucks the lock that has just sprung open off the rail and throws it underhand (lock-throw.ts).
  throws: { ms: THROW.ms, aim: "none", at: (t) => ({ across: leansAt(t), throws: t / THROW.ms }) },
  leans: { ms: 900, aim: "none", at: (t) => ({ tip: -0.12 * trip(t, 0, L, 560, 900), across: -0.12 * trip(t, 0, L, 560, 900), attack: 0.5 * trip(t, 60, L, 560, 860), wide: 1 + 0.05 * swell(t, L - 60, L + 40, 620) }) },
  breaksIn: { ms: 980, aim: "him", at: (t, to) => ({ across: 0.35 * short(to, 0.8, -1.4) * trip(t, 120, L, 520, 980), tip: 0.06 * swell(t, 0, 120, 220) - 0.3 * trip(t, 150, L, 520, 900), attack: trip(t, 100, L, 520, 900) }) },
  // SCP-3168 has its carpet out of the front door as the next bar goes, and takes it in; SCP-1779 has its mouth open for the coins that come from his
  // counter, and chews; as a door shuts on it, it coughs all of them up; and SCP-3586 swells, and one more is out of it (fodder/; 2026-12-24).
  eatsBar: { ms: 700, aim: "none", at: (t) => ({ own: trip(t, 0, L, L + 40, 680), tip: 0.07 * trip(t, 20, L - 80, L + 60, 660) }) },
  eatsMoney: { ms: 960, aim: "none", at: (t) => ({ own: trip(t, 0, 170, L, L + 90) + 0.5 * trip(t, L + 40, L + 100, 700, 940), across: -0.07 * trip(t, 0, 170, L + 60, 760) }) },
  coughsUp: { ms: 900, aim: "none", at: (t) => ({ down: 1, own: trip(t, 40, L, 560, 880), across: 0.08 * swell(t, 20, 200, 420) - 0.06 * swell(t, 300, 440, 820) }) },
  brings: { ms: 900, aim: "none", at: (t) => ({ own: trip(t, 0, 180, 620, 860), tall: 1 + 0.08 * trip(t, 0, 200, 620, 840) }) },
  // SCP-3092 stops dead, lets go of what it has and hangs its head (its `attack` below 0 says so to its body, which stays so till it is in the cage);
  // SCP-7598 nods to a card aimed at it, twice, and once it has exploded it shakes itself; and the cat under SCP-4723 ducks as his card goes
  // through the man, who is gone for that long (fodder/; 2026-12-24).
  sorry: { ms: 900, aim: "none", at: (t) => ({ attack: -trip(t, 0, 160, 720, 900), tip: 0.1 * trip(t, 60, L, 620, 900), tall: 1 - 0.05 * trip(t, 60, L, 620, 900) }) },
  politely: { ms: 640, aim: "none", at: (t) => ({ attack: -trip(t, 0, 110, 500, 640), tip: 0.13 * swell(t, 40, 190, 330) + 0.1 * swell(t, 260, 400, 600), tall: 1 - 0.03 * swell(t, 40, 190, 330) }) },
  explodes: { ms: 700, aim: "none", at: (t) => ({ tip: 0.09 * sin(t / 26) * trip(t, 60, 160, 420, 680), tall: 1 + 0.07 * swell(t, 40, 240, 520) }) },
  overIt: { ms: 640, aim: "none", at: (t) => ({ attack: -trip(t, 60, 130, 420, 640), tall: 1 - 0.07 * swell(t, 40, 200, 520) }) },
  // The Extra Dog sits down again.
  sits: { ms: 460, aim: "none", at: (t) => ({ tall: 1 + 0.1 * swell(t, 0, 130, 250) - 0.12 * swell(t, 200, L, 460) }) },
};

/** A swallow: it opens up, takes it in, and it goes down. */
function gulp(t: number): FoePose {
  return { tip: -0.2 * swell(t, 0, 150, L) + 0.12 * swell(t, 200, L, 460), attack: trip(t, 40, 180, L, 440), tall: 1 + 0.16 * swell(t, 0, 180, L) - 0.18 * swell(t, L - 40, 420, 700), wide: 1 + 0.3 * swell(t, L - 60, 420, 700) };
}

/** The move of a thing whose nerve is gone: it runs into the cage as its kind of body does (foe-bodies.ts `runs`), for as long as the stage takes it there. */
export const FLEES = "flees";

/** The move of a thing a cage that bursts lets go of, as its kind of body does (foe-bodies.ts `bursts`), and as long as one that runs in. */
export const BURSTS = "bursts";
export const BURSTS_MS = FLEES_MS;

/** The move of a thing that another's act touches: it starts back as that lands, and shakes it off. */
export const ANSWERS = "answers";
const answers: FoeAct = {
  ms: 720, aim: "none",
  at: (t) => ({ across: 0.16 * trip(t, L - 20, L + 60, L + 100, 700), up: leap(t, L - 20, L + 200, 0.12), tip: -0.2 * trip(t, L - 20, L + 60, L + 120, 700), wide: 1 + 0.1 * swell(t, L - 20, L + 50, 560), tall: 1 - 0.12 * swell(t, L - 20, L + 50, 560) }),
};

/**
 * The move of a thing that runs for it, out of the room (the Doorman's end: mechanics/cage/gate.ts `afterDoors`): a start off
 * the floor, round on its heel, and away to the right, faster and faster, till it is out of the picture. Regression: it was
 * there in one picture and gone in the next, without a sound.
 */
export const RUNS_OFF = "runsOff";
export const RUNS_OFF_MS = 760;
/** When it is off, in ms, and how far it runs, in its own heights: out of the picture for the smallest. */
const OFF = 220, FAR = 9;
const runsOff: FoeAct = {
  ms: RUNS_OFF_MS, aim: "none",
  at: (t) => {
    const u = max(0, t - OFF) / (RUNS_OFF_MS - OFF), going = ease(t, OFF - 80, OFF + 60);
    return { across: -0.07 * swell(t, 0, 110, OFF + 40) + FAR * u * u, up: leap(t, 0, OFF, 0.16) + 0.07 * Math.abs(sin(((t - OFF) / 95) * PI)) * going, spin: 2.2 * ease(t, 110, OFF + 60), tip: -0.2 * going, tall: 1 + 0.12 * swell(t, 0, 90, 230) - 0.1 * swell(t, OFF - 60, OFF, OFF + 110), eyes: 1 + 0.6 * ease(t, 0, 60), flees: going };
  },
};

/**
 * A pin of SCP-6409's is struck by the ball on its way in, and is out of the fight (2026-12-24): it stands till the ball, which it is aimed at, is on it,
 * flies, and comes down (all of it fodder/king.ts's); and then they are swept off to the right, all of them together, as in an alley.
 */
export const GOES_OVER = "goesOver";
export const GOES_OVER_MS = 1600;
/** When what sweeps them comes, in ms: the ball is in the cage by then. */
export const SWEPT = 1080;
const goesOver: FoeAct = { ms: GOES_OVER_MS, aim: "on", at: (t) => ({ own: min(1, t / GOES_OVER_MS), across: 14 * (max(0, t - SWEPT) / (GOES_OVER_MS - SWEPT)) ** 2 }) };

/**
 * SCP-939 comes for him through the air (2026-12-24): one spring over the cage, and a bite for each Loud card he played, and each lands by
 * itself. It comes down with its hind feet on the top of the cage, for its way must not pass through the cage's front (asked for so,
 * 2026-12-24), both forepaws on his chest, and its jaws shut on his arm; it holds him so, throws itself back off the cage, and goes the
 * rest of the way low on all four, its head to him. From one blow to the next it only draws its head
 * back. Its limbs go by `own` (big/scp_939.ts): 0 to .5 there, .5 to 1 home. Regression (filmed, 2026-12-25): it hung in the air in one
 * stretched pose, there and back.
 */
export const LEAPS = "leaps";
const ARC = 0.34, REACHES = 0.72;
/** How far short of his middle its own is with its paws on him, how high it springs, and how much of the way home it is thrown back before it is on its feet. */
const ON_HIM = 0.62, SPRINGS_UP = 0.12, THROWN = 0.62;
/** How high the top of the open cage is, which it stands on to get at him, in its heights. */
const ON_CAGE = 0.285;
/** How long after its last blow it is down on all four again, thrown back off him, in ms (at a desk the way home is 1010 of them, on a phone 910); from there it only goes backwards. */
export const LEAPT_HOME = 600;
const leapsAt: FoeAct = {
  ms: 1000, aim: "him",
  at: (t, to, blows = { landed: 0, of: 1, next: 0 }) => {
    const there = to === null ? -2 : min(0, to.across + ON_HIM);
    if (t < 500) {
      const u = max(0, t / 500 - 0.26) / 0.74;
      return { across: 0.05 * ease(t, 0, 120) * (1 - u) + there * u, up: ON_CAGE * ease(u, 0, 0.6) + leap(u, 0, 1, SPRINGS_UP), attack: ease(u, 0, 0.4), own: max(0.001, t / 1000) };
    }
    if (blows.landed < blows.of) {
      const back = swell(blows.next, 0.12, 0.5, 1);
      return { across: there + 0.08 * back, up: ON_CAGE, attack: 1 - 0.4 * back, own: 0.5 - 0.085 * back };
    }
    const off = ease(t, 555, 745), rest = ease(t, 800, 1000);
    return { across: there * (1 - THROWN * off - (1 - THROWN) * rest), up: ON_CAGE * (1 - ease(t, 725, 800)) + leap(t, 560, 760, 0.05), attack: 1 - ease(t, 560, 760), own: min(0.999, t / 1000) };
  },
};

/**
 * SCP-682 bites him (2026-12-25): it goes to him on its own feet and stops with its snout at his chest, its jaws wide over his arm, and
 * they shut as the blow lands; it wrenches at him once, and goes home backwards with its head to him. Its limbs go by `own`
 * (big/scp_682.ts): 0 to .5 there, .5 to 1 home. Regression (filmed, 2026-12-25): it stopped with its middle at him, so it bit past
 * him at the edge of the picture and hid him behind its back.
 */
export const LUNGES = "lunges";
/** How far short of his middle its own is as it bites, in its own heights. */
const AT_HIM = 1.2;
const lunges: FoeAct = {
  ms: 1000, aim: "him",
  at: (t, to, blows = { landed: 0, of: 1, next: 0 }) => {
    const there = to === null ? -2 : min(0, to.across + AT_HIM);
    if (t < 500) return { across: 0.05 * swell(t, 0, 90, 200) + there * ease(t, 70, 470), attack: ease(t, 120, 480), own: max(0.001, t / 1000) };
    if (blows.landed < blows.of) {
      const back = swell(blows.next, 0.1, 0.5, 1);
      return { across: there + 0.14 * back, attack: 1 - 0.4 * back, own: 0.5 - 0.08 * back };
    }
    return { across: there * (1 - ease(t, 590, 985)), attack: 1 - ease(t, 580, 800), own: min(0.999, t / 1000) };
  },
};

/**
 * SCP-2006 lets the sheet go (2026-12-24): its own face is there and grins at him for as long as `BARES_FOR`, and only then does it throw
 * itself at him; on its way home it pulls the sheet on again (its body is big/scp_2006.ts's). Regression (filmed, 2026-12-24): the grin
 * was there for a tenth of a second, in what the stage gives any blow to wind up.
 */
export const BARES = "bares";
/** How long before it sets out, in ms at Normal; and how far in its body the grin is, and the jaw wide open (big/scp_2006.ts). */
export const BARES_FOR = 520;
const GRINS = 0.34;
const baresAt: FoeAct = {
  ms: 1000, aim: "him",
  at: (t, to) => {
    const there = to === null ? -2 : min(0, to.across + REACHES), u = max(0, t / 500 - 0.62) / 0.38, home = min(1, max(0, t - 500) / 380);
    if (t < 500) return { across: 0.05 * swell(t, 0, 110, 330) + there * u * u, up: leap(u, 0, 1, ARC), attack: GRINS * ease(t, 0, 70) + (1 - GRINS) * ease(u, 0, 0.5) };
    return { across: there * (1 - home), up: leap(home, 0, 1, 0.5 * ARC), attack: 1 - ease(home, 0.35, 1) };
  },
};

/** What holds a prize spends the turn it loses with its nose in the box (2026-12-24; prize-box.ts opens that): down to it at its feet, wide-eyed, and up again. */
export const PEEKS = "peeks";
export const PEEKS_MS = 860;
const peeks: FoeAct = {
  ms: PEEKS_MS, aim: "none",
  at: (t) => {
    const down = trip(t, 40, 240, 600, PEEKS_MS);
    return { tip: 0.3 * down + 0.03 * sin(t / 26) * swell(t, 200, 330, 560), across: -0.05 * down, tall: 1 - 0.1 * down, eyes: 1 + 0.5 * trip(t, 160, 280, 620, 820) };
  },
};

/**
 * SCP-3125 strikes him from where it hangs (2026-12-24, as asked: "each of the five is one arm that reaches him"): for each of
 * several blows one of its five arms is drawn back, shoots out over the cage and is on him as that blow lands, and is home as
 * the next one does; for a single blow all five are on him at once. Its arms are scp_3125.ts's. Regression (filmed,
 * 2026-12-24): they folded up at the first blow and stayed so, and he was hit five times by nothing.
 */
export const GRASPS = "grasps";
const ARMS = 5;
/** Drawn back, and then quicker and quicker; and off him again, both over their part of the way, 0 to 1. */
const outTo = (u: number): number => -0.3 * swell(u, 0, 0.26, 0.5) + max(0, (u - 0.34) / 0.66) ** 1.8, homeAgain = (u: number): number => 1 - ease(u, 0.1, 0.72);
/** How far each of `n` arms is on its way: one a blow, and then the next, or `all` of them for each. */
function armsOut(n: number, all: boolean, t: number, { landed, of, next }: Blows): readonly number[] {
  const comes = landed < of ? landed % n : -1, goes = landed > 0 ? (landed - 1) % n : -1;
  const out = landed === 0 ? min(1, t / 500) : next, back = landed < of ? next : max(0, t - 500) / 500;
  return Array.from({ length: n }, (_, i) => {
    if (all) return landed === 0 ? outTo(max(0, out - 0.03 * i) / (1 - 0.03 * i)) : homeAgain(back);
    return i === comes ? outTo(out) : i === goes ? homeAgain(back) : 0;
  });
}
const graspsAt: FoeAct = {
  ms: 1000, aim: "him",
  at: (t, to, blows = { landed: 0, of: 1, next: 0 }) => ({ attack: 0.3 * trip(t, 0, 200, 560, 900), ...(to === null ? {} : { grasps: { arms: armsOut(ARMS, blows.of <= 1, t, blows), to } }) }),
};

/**
 * SCP-096's Sob (2026-12-25): it stays where it sits, and what reaches him is the sound of it. Its shoulders go and the rings are big/scp_096.ts's.
 * Regression (filmed, 2026-12-25): it slid over the floor to him in its seat and back.
 */
export const WEEPS = "weeps";
const weeps: FoeAct = { ms: 1000, aim: "him", at: (t) => ({ own: min(0.999, max(0.001, t / 1000)) }) };

/**
 * O5 has him hit and does not come herself (2026-12-24): at her word, her hand out at him or shut, a shutter comes down on
 * his head from over the picture as the blow lands, and for each of several it goes up and comes down again; with all her
 * weight on the lever (`COMMANDS_ALL`) three come at once. Her arms, the lever and the shutters are big/o5.ts's. Regression
 * (filmed, 2026-12-24): she slid over the floor and touched him with an open hand, the same for 14 as for 30.
 */
export const COMMANDS = "commands", COMMANDS_ALL = "commands_all";
const SHUTTERS = 3;
const commandsAt = (all: boolean): FoeAct => ({
  ms: 1000, aim: "him",
  at: (t, to, blows = { landed: 0, of: 1, next: 0 }) => {
    // Back a little first; the lever is at its foot, or her arm out, before what it lets go of is on him.
    const first = all ? -0.3 * swell(t, 0, 130, 250) + ease(t, 200, 430) : -0.35 * swell(t, 0, 120, 230) + ease(t, 180, 380);
    const word = blows.landed === 0 ? first : blows.landed < blows.of ? 1 - 0.7 * swell(blows.next, 0, 0.35, 0.75) : 1 - ease(t, all ? 780 : 680, 990);
    return { attack: word, ...(to === null ? {} : { grasps: { arms: armsOut(SHUTTERS, all, t, blows), to } }) };
  },
});
const commands = commandsAt(false), commandsAll = commandsAt(true);

/**
 * The Doorman strikes him with his door (2026-12-24): he pulls it to and leans away behind it, walks it over, and throws it
 * open at him; from one blow to the next he pulls it to again. His legs and the door are big/doorman.ts's. Regression (filmed,
 * 2026-12-24): one held pose slid over the floor and back, with nothing drawn back and nothing swung; and (2026-12-25) the door
 * opened beside the Beast's new body, against the end of his arm.
 */
export const SLAMS = "slams";
/** How far short of his middle the one with the door stands, and what is under his livery, in its own heights; when the blow leaves, of the 500 to it; and how many steps he takes each way. */
const DOOR = 0.24, TIDE = 0.76, SWUNG = 425;
export const STEPS = 2;
/** Quicker and quicker to the blow. */
const strikes = (t: number, from: number): number => (max(0, t - from) / (500 - from)) ** 2;
/** Lower with its feet apart. */
const walks = (steps: number): Pick<FoePose, "steps" | "up"> => ({ steps, up: -0.03 * sin(steps * PI) ** 2 });
const slamsAt: FoeAct = {
  ms: 1000, aim: "him",
  at: (t, to, { landed, of, next } = { landed: 0, of: 1, next: 0 }) => {
    const there = to === null ? -2 : min(0, to.across + DOOR);
    if (t < 500) {
      const u = ease(t, 120, SWUNG), blow = strikes(t, SWUNG);
      return { ...walks(STEPS * u), across: 0.07 * swell(t, 0, 110, 220) + there * u, tip: -0.13 * ease(t, 0, 110) + 0.29 * blow, attack: -0.4 * ease(t, 0, 100) + 1.4 * blow };
    }
    if (landed < of) {
      const off = swell(next, 0, 0.5, 1);
      return { across: there + 0.12 * off, tip: 0.16 - 0.29 * off, attack: 1 - 1.4 * off };
    }
    const home = ease(t, 580, 970);
    return { ...walks(STEPS * home), across: there * (1 - home), tip: 0.16 * (1 - ease(t, 550, 680)), attack: 1 - ease(t, 570, 760) };
  },
};
/** And as what was under his livery: it draws itself up with every glove back, pours over the floor to him and comes down on him, all of them out. */
export const POURS = "pours";
const poursAt: FoeAct = {
  ms: 1000, aim: "him",
  at: (t, to, { landed, of, next } = { landed: 0, of: 1, next: 0 }) => {
    const there = to === null ? -2 : min(0, to.across + TIDE);
    if (t < 500) {
      const u = ease(t, 190, 480), low = swell(t, 200, 330, 450), up = trip(t, 0, 170, 200, 300) + swell(t, 380, 450, 500), blow = strikes(t, SWUNG);
      return { across: 0.08 * swell(t, 0, 160, 260) + there * u, tall: 1 + 0.15 * up - 0.2 * low, wide: 1 - 0.09 * up + 0.16 * low, tip: -0.15 * trip(t, 0, 170, 230, 400) + 0.17 * blow, attack: -0.4 * ease(t, 0, 150) + 1.4 * blow };
    }
    if (landed < of) {
      const up = swell(next, 0, 0.55, 1);
      return { across: there + 0.1 * up, tall: 1 + 0.16 * up, wide: 1 - 0.09 * up, tip: 0.17 - 0.3 * up, attack: 1 - 1.4 * up };
    }
    const home = ease(t, 560, 960), low = swell(t, 560, 740, 960);
    return { across: there * (1 - home), tall: 1 - 0.16 * low, wide: 1 + 0.14 * low, tip: 0.17 * (1 - ease(t, 540, 700)), attack: 1 - ease(t, 560, 760) };
  },
};

/**
 * A limb of SCP-3125 is thrown out at him from where it stands, over the cage and whoever is in its way, its arm after it,
 * has him in its hand for the blow and goes back where it came from. All that are loose are drawn back at once and leave together, and each lands on
 * him `POUNCE.next` after the one before (2026-12-24, asked for so: "they should all attack at once"; beats.tsx `pounces`).
 */
export const POUNCES = "pounces";
/** How long they crouch and fly before the first of them lands, beside what the stage gives a blow, how long after it each next one lands, and how far apart they are heard to set out, in ms at Normal. */
export const POUNCE = { flies: 340, next: 200, apart: 70 } as const;
/** How far short of his middle it stands as its hand is on him, how high up him, how far over that its arc goes, in its own heights, and how much of its way across comes late. */
export const PREY = { short: 0.46, up: 0.72, arc: 0.85, steep: 2 } as const;
const pouncesAt: FoeAct = {
  ms: 1000, aim: "him",
  at: (t, to) => {
    const there = to === null ? -2 : min(0, to.across + PREY.short);
    // Up before it goes across, and across before it comes down: the one that stands beside the cage clears its corner too.
    const out = max(0, t / 500 - 0.3) / 0.7, home = min(1, max(0, t - 540) / 420);
    if (t < 500) return { across: there * out ** PREY.steep, up: PREY.up * ease(out, 0, 0.8) + leap(out, 0, 1, PREY.arc), tall: 1 - 0.22 * swell(t, 0, 120, 200) + 0.08 * swell(out, 0, 0.4, 1), wide: 1 + 0.12 * swell(t, 0, 120, 200), attack: ease(out, 0, 0.45) };
    return { across: there * (1 - home) ** PREY.steep, up: PREY.up * (1 - ease(home, 0.2, 1)) + leap(home, 0, 1, PREY.arc), attack: 1 - ease(home, 0.3, 0.9), tall: 1 - 0.14 * swell(t, 930, 962, 1000), wide: 1 + 0.1 * swell(t, 930, 962, 1000) };
  },
};

/**
 * SCP-914 strikes him from where it stands (2026-12-25): the toothed rod comes out of its left booth, is on him as the blow lands, draws back by
 * half of its way between two of several, and goes home. The rod is big/scp_914.ts's. Regression (filmed, 2026-12-25): with each blow the whole
 * machine, several tons of it, rose off the floor and slid at him.
 */
export const DRIVES = "drives";
const drivesAt: FoeAct = {
  ms: 1000, aim: "him",
  at: (t, to, { landed, of, next } = { landed: 0, of: 1, next: 0 }) => {
    const out = landed === 0 ? -0.05 * swell(t, 0, 150, 330) + strikes(t, 260) : landed < of ? 1 - 0.5 * swell(next, 0, 0.45, 1) : 1 - ease(t, 640, 960);
    return { attack: 0.6 * trip(t, 0, 200, 620, 960), ...(to === null ? {} : { grasps: { arms: [out], to } }) };
  },
};

/**
 * SCP-1048 goes to him on its own stiff legs (2026-12-25): four steps from the hips, its arms out before it, and as the blow lands they
 * are shut round his shin, or its needle is down on him; it holds that for a moment and walks home backwards. Its limbs are
 * big/scp_1048.ts's. Regression (filmed, 2026-12-25): it slid there and back in an arc, in one held pose with its feet in the air, and hugged nobody.
 */
export const STRUTS = "struts";
/** How many steps it takes each way, and how far short of his middle it stands, in its own heights. */
export const STRUTS_STEPS = 4;
const SHIN = 0.33;
const strutsAt: FoeAct = {
  ms: 1000, aim: "him",
  at: (t, to, { landed, of, next } = { landed: 0, of: 1, next: 0 }) => {
    const there = to === null ? -2 : min(0, to.across + SHIN), rolls = (steps: number): Pick<FoePose, "steps" | "up"> => ({ steps, up: 0.02 * sin(steps * PI) ** 2 });
    if (t < 500) {
      const u = ease(t, 40, 420);
      return { ...rolls(STRUTS_STEPS * u), across: there * u, tip: -0.05 * swell(t, 0, 60, 140) + 0.05 * strikes(t, 400), attack: strikes(t, 330) };
    }
    if (landed < of) return { across: there, tip: 0.05 - 0.07 * swell(next, 0, 0.5, 1), attack: 1 - 0.9 * swell(next, 0, 0.5, 1) };
    const home = ease(t, 640, 1000);
    return { ...rolls(STRUTS_STEPS * home), across: there * (1 - home), tip: 0.05 * (1 - ease(t, 600, 720)) + 0.02 * sin((t - 500) / 40) * (1 - ease(t, 600, 680)), attack: 1 - ease(t, 620, 800) };
  },
};

/** SCP-939 after a turn that was quiet (2026-12-24): it finds nobody. Its ears are up, its head goes from side to side, and it does nothing else. */
export const SEARCHES = "searches";
export const SEARCHES_MS = 1500;
const searches: FoeAct = { ms: SEARCHES_MS, aim: "none", at: (t) => ({ seeks: sin((t / SEARCHES_MS) * 3 * PI) * trip(t, 0, 160, SEARCHES_MS - 200, SEARCHES_MS) }) };

/** SCP-682 grows back in place of its bite (2026-12-24): it stands quite still, shakes off all that is dead on it, and has its plates again. */
export const REGROWS = "regrows";
export const REGROWS_MS = 1500;
const regrows: FoeAct = { ms: REGROWS_MS, aim: "none", at: (t) => ({ own: min(0.999, t / REGROWS_MS), tip: 0.012 * sin(t / 26) * trip(t, 330, 480, 860, 1050) }) };

/** The Doorman in his open cell as what is under his livery begins to push (mechanics/cage/gate.ts), till `UNLOCKS` takes it from there. */
export const SEAMS = "seams";
const seams: FoeAct = {
  ms: SWELLS + 300, aim: "none",
  at: (t) => ({ own: ease(t, 0, SWELLS), tip: 0.02 * sin(t / 19) * ease(t, 0, 160) }),
};

/**
 * What was under his livery, as it gives way: it stands up where he stood, no bigger than he was, past its size and back,
 * and throws out every arm it has.
 */
export const UNLOCKS = "unlocks";
const unlocks: FoeAct = {
  ms: CHANGES, aim: "none",
  at: (t) => ({ tall: 0.52 + 0.48 * ease(t, 60, 720) + 0.13 * swell(t, 620, 780, 1020), wide: 0.42 + 0.58 * ease(t, 100, 760) + 0.12 * swell(t, 660, 820, 1060), tip: 0.05 * sin(t / 38) * trip(t, 40, 200, 560, 800), attack: trip(t, 440, 740, 880, CHANGES) }),
};

/** How heavy one moves that has halved so many times (mechanics/cage/foes/scp_3199.ts): each half a class lighter, so eight of them are quick. */
export const halvedWeight = (whole: Weight, halved = 0): Weight => (halved === 0 ? whole : (["heavy", "medium", "small"] as const)[Math.min(halved, 3) - 1]!);

/** A stance each kind of body has its own of. */
const ofItsBody = (): FoePose => ({});

/** So many sizes bigger than it came, and it pops up to it. */
const grown = (n: number) => (t: number): FoePose => {
  const by = 0.055 * n * (ease(t, 0, 260) + 0.35 * swell(t, 160, 300, 520));
  return { tall: 1 + by, wide: 1 + by };
};

/**
 * How a thing stands for as long as its rule or its next move holds it so, `t` ms after it began to, by the word behind the `+` of its art
 * key (`stanced`; table.tsx `sceneWith`). An act it plays meanwhile takes its place. Held still, it stands as it ends up.
 */
export const STANCES = {
  // SCP-049-2 lies down in the cage, its head to him, and breathes.
  lies: (t: number): FoePose => ({ tip: 1.42 * ease(t, 0, 420), across: 0.5 * ease(t, 0, 420), up: 0.12 * ease(t, 100, 420), tall: 1 + 0.02 * sin(t / 600) }),
  // Asleep in a room one hand long (../one-hand.tsx): it has sunk down over what it lies on, and breathes slowly.
  sleeps: (t: number): FoePose => ({ tip: 0.34 * ease(t, 0, 600), wide: 1 + 0.06 * ease(t, 0, 600), tall: 1 - 0.26 * ease(t, 0, 600) + 0.045 * sin(t / 900) * ease(t, 600, 1200) }),
  // An Angle Grinder has gone up to your bars, and his disc is on them from outside (units3.ts).
  leans: (t: number): FoePose => ({ across: -0.3 * ease(t, 0, 300) }),
  // A Fox Shield has one arm back across whoever is behind him (units1.ts).
  holds: ofItsBody,
  // The Little Bear squeezes the one it hugs, and sways with it.
  hugs: (t: number): FoePose => ({ attack: 0.75 * ease(t, 0, 360) + 0.12 * sin(t / 300), tip: 0.14 * sin(t / 620) + 0.08 * ease(t, 0, 360) }),
  // Law's Left Hand has his beam on the cards still in the hand, while there is one to shoot at (units2.ts).
  snaps: ofItsBody,
  // The Wrong Copy has him in its eye, up on its toes with its arms half out, and sways a beat behind him, while there is a card in his hand to copy.
  apes: (t: number): FoePose => ({ attack: (0.34 + 0.12 * sin(t / 340)) * ease(t, 0, 320), tall: 1 + (0.07 + 0.03 * sin(t / 340)) * ease(t, 0, 320), tip: 0.1 * sin(t / 680) * ease(t, 0, 320), across: -0.14 * ease(t, 0, 320) }),
  // SCP-610 climbs up the bars, all of it shaking, once one more card of his is more than they hold.
  strains: (t: number): FoePose => ({ attack: 0.5 * ease(t, 0, 260) + 0.2 * sin(t / 70) * ease(t, 160, 320), tall: 1 + 0.2 * ease(t, 0, 260) + 0.03 * sin(t / 55), wide: 1 - 0.06 * ease(t, 0, 260), tip: 0.2 * ease(t, 0, 260) + 0.03 * sin(t / 45), across: -0.12 * ease(t, 0, 260) }),
  // One of the small fry in the cage while it holds (2026-12-24): each does there what is its own to do (fodder/).
  penned: ofItsBody,
  // How many meals SCP-1779 has had of his money (fodder/lizard.ts), and SCP-3586 when it came out of another one, with no tag on its ankle (gull.ts).
  fed_1: ofItsBody, fed_2: ofItsBody, fed_3: ofItsBody, no_tag: ofItsBody,
  // SCP-4743 once it has popped, thinner by what burst (balloons.ts).
  popped: ofItsBody,
  // And before its second blow, and before the one it has wound up for: `braced` is its first.
  braced_2: ofItsBody, braced_3: ofItsBody,
  // Everything in a cage that will burst as he ends the turn shoves at its bars, all together (2026-12-22).
  shoves: (t: number): FoePose => ({ attack: (0.2 + 0.35 * heave(t)) * ease(t, 0, 260), across: 0.09 * heave(t), up: 0.03 * heave(t), tall: 1 + (0.03 + 0.08 * heave(t)) * ease(t, 0, 260), tip: -0.1 * heave(t) }),
  // SCP-058 is up off the floor and squeezed small, its head no higher than it was, once his cards miss it.
  hides: (t: number): FoePose => ({ up: 0.34 * ease(t, 0, 320) + 0.01 * sin(t / 420), tall: 1 - 0.36 * ease(t, 0, 320), wide: 1 - 0.26 * ease(t, 0, 320), tip: 0.03 * sin(t / 700) }),
  // The last Foxhound of a pack sits with its head up while it waits for tomorrow (2026-12-22): units3.ts has its body.
  listens: ofItsBody,
  // SCP-9192 is water, from the card that breaks it until the one it runs in with (2026-12-24; mechanics/cage/foes/squonk.ts).
  puddle: ofItsBody,
  // SCP-939 with a Loud card held (2026-12-24): a paw up and both ears on him; with one played, down in front with its jaw open, for that is a
  // turn it bites in; and in the cage it lies with its ears out over the top (its body is scp_939.ts's).
  hears: ofItsBody,
  springs: (t: number): FoePose => ({ across: 0.05 * ease(t, 0, 320) }),
  curls: ofItsBody,
  // SCP-682 before its bites, low with its jaws coming open, and before the worst of them up on its hind legs; while its next move is to grow back it
  // stands quite still; and in the cage it lies with its tail round it (2026-12-24; its body is big/scp_682.ts's).
  lowers: ofItsBody, rears_up: ofItsBody, knits: ofItsBody, coiled: ofItsBody,
  // The Grey Man while the next card costs him one of his hand (asked for so, 2026-12-24): his arm is half up already, the palm open for it
  // (grey_man.ts's), he leans to it a little, and his field's own act goes on from there (room-acts.ts `palms`).
  asks: (t: number): FoePose => ({ tip: 0.04 * ease(t, 0, 320) }),
  // Dr. Gears has one hand up, flat, while he can aim no card (staff.ts).
  order: ofItsBody,
  // SCP-173 while he looks at it (2026-12-22): caught in the middle of a step, all its weight forward, and nothing of it
  // moves (its leg and its arms are big/scp_173.ts's).
  watched: (t: number): FoePose => ({ tip: 0.13 * ease(t, 0, 60), across: -0.06 * ease(t, 0, 60) }),
  // SCP-035 once somebody has run in (2026-12-22): the mask lies on the floor with its face up, and the man it wore hangs as if his
  // strings were cut (big/scp_035.ts, `HIS_OWN`).
  fell: (t: number): FoePose => ({ tall: 1 - 0.5 * ease(t, 40, 300) - 0.05 * swell(t, 260, 340, 460), wide: 1 + 0.12 * ease(t, 60, 320) }),
  // SCP-049 while he writes a full slip down (2026-12-23): bowed over it, his hand going along the lines (doctor.ts).
  writes: (t: number): FoePose => ({ tip: 0.07 * ease(t, 0, 320), tall: 1 - 0.05 * ease(t, 0, 320) }),
  // SCP-096 (2026-12-22): it sits with its back to him and its face in its hands, and shakes, until he aims a card at it; then
  // it is up and turned to him, its hands still on its face (big/scp_096.ts).
  sobs: (t: number): FoePose => ({ spin: 2.35 * ease(t, 0, 300) }),
  seen: (t: number): FoePose => ({ across: 0.08 * ease(t, 0, 200) }),
  // SCP-914 on 1:1 (2026-12-22): its right door stands open a crack; once he has aimed at it, wide, for the copy. It shuts as the dial turns on (big/scp_914.ts).
  ajar: ofItsBody, gapes: ofItsBody,
  // And on 1:1 once its two copies are out: the door shut, for nobody comes (as asked, 2026-12-25).
  even: ofItsBody,
  // The Doorman in both forms, before each of his moves (`DOORMAN_READY`): his limbs, his doors and his bell are doorman.ts's and big/gate_two.ts's.
  bows: (t: number): FoePose => ({ tip: 0.06 * ease(t, 0, 360), tall: 1 - 0.04 * ease(t, 0, 360) }),
  flaps: (t: number): FoePose => ({ tip: 0.05 * ease(t, 0, 300) + 0.03 * sin(t / 100) * ease(t, 200, 400) }),
  winds: (t: number): FoePose => ({ tip: -0.17 * ease(t, 0, 360) + 0.012 * sin(t / 30) * ease(t, 300, 500), across: 0.09 * ease(t, 0, 360), tall: 1 + 0.09 * ease(t, 0, 360) }),
  rings: (t: number): FoePose => ({ tip: 0.05 * sin(t / 110) * ease(t, 100, 400), tall: 1 + 0.05 * ease(t, 0, 300) }),
  reaches: (t: number): FoePose => ({ tip: 0.13 * ease(t, 0, 360) + 0.02 * sin(t / 300), across: -0.05 * ease(t, 0, 360) }),
  opens: (t: number): FoePose => ({ tip: -0.05 * ease(t, 0, 360), wide: 1 + 0.07 * ease(t, 0, 360), tall: 1 - 0.05 * ease(t, 0, 360) }),
  // Off 1:1 its dial is at the setting it is on.
  fine: ofItsBody, veryFine: ofItsBody, rough: ofItsBody, coarse: ofItsBody,

  // SCP-2006 before each of its blows: both arms up under the sheet, and shaking (big/scp_2006.ts's; asked for so, 2026-12-24).
  boos: ofItsBody,
  gathers: (t: number): FoePose => ({ up: 0.012 * ease(t, 0, 320), tip: 0.014 * sin(t / 27) * ease(t, 0, 320) }),
  // SCP-2006 while he holds a card that it has seen before: its arms hang and its lids are half down (big/scp_2006.ts's; asked for so, 2026-12-24).
  seen_it: ofItsBody,
  // SCP-2006 in the cage: it sits with its knees at its chin, the sheet pulled tight round it (big/scp_2006.ts's).
  huddles: ofItsBody,

  // SCP-1471 right behind him, its shoulders and his further apart on a phone: nothing of it moves but its two hands, onto his (big/scp_1471.ts's).
  lays: ofItsBody, lays_by: ofItsBody,

  // SCP-3199 still in its egg (scp_3199.ts's), its next turn's hatching ahead of it.
  egg: ofItsBody,
  // Out of it: in the cage with its hands on the rim and its neck out over the top; the smallest of them under its hat; and
  // before it pecks, its neck drawn back and a foot off the floor.
  peers: ofItsBody, tiny: ofItsBody,
  cranes: (t: number): FoePose => ({ across: 0.04 * ease(t, 0, 320) }),

  // ---- before a blow on him (`READY`, 2026-12-22): held, so what is not ready is what moves. Each is the first of the blow
  // that follows, its limbs drawn back from where that blow throws them (`attack` under 0), one for a kind of body.
  // What has wings hangs off the floor with them open and up (cast.ts, act3.ts).
  spreads: (t: number): FoePose => ({ up: 0.05 * ease(t, 0, 320), tip: -0.1 * ease(t, 0, 320) }),
  // What stands on wheels is tipped right back on them.
  rears: (t: number): FoePose => ({ attack: -0.75 * ease(t, 0, 320), tip: -0.1 * ease(t, 0, 320), across: 0.1 * ease(t, 0, 320) }),
  // What has something in its hand has it back over its shoulder, its weight on its back foot.
  cocks: (t: number): FoePose => ({ tip: -0.17 * ease(t, 0, 320), across: 0.1 * ease(t, 0, 320) }),
  // What shoots has it up on its shoulder, braced.
  aims: (t: number): FoePose => ({ tip: -0.1 * ease(t, 0, 320), across: 0.08 * ease(t, 0, 320), tall: 1 - 0.04 * ease(t, 0, 320) }),
  // One of the men has his weight on his front foot and what he carries up at him: drill.ts has all of it, his bones and not his outline.
  braced: ofItsBody,
  // SCP-035 before it corrodes: the sleeve of the man it wears is drawn back, to be shaken out (big/scp_035.ts).
  sheds: ofItsBody,
  // The Sound Man's carriage is drawn right over, and it leans back after it (act2.ts).
  winds_on: (t: number): FoePose => ({ tip: -0.16 * ease(t, 0, 320), up: 0.09 * ease(t, 0, 320) }),
  // SCP-966 are back on their heels (act1.ts).
  heels: (t: number): FoePose => ({ across: 0.1 * ease(t, 0, 320), wide: 1 + 0.02 * sin(t / 200) }),
  // What goes on four feet is down on its haunches.
  crouches: (t: number): FoePose => ({ tall: 1 - 0.16 * ease(t, 0, 320), wide: 1 + 0.06 * ease(t, 0, 320), across: 0.12 * ease(t, 0, 320) }),
  // What has no limbs to draw back leans back whole, off its front edge.
  tilts: (t: number): FoePose => ({ tip: -0.24 * ease(t, 0, 320), across: 0.14 * ease(t, 0, 320) }),
  // A swarm is up in one heap (cast.ts).
  heaps: (t: number): FoePose => ({ across: 0.08 * ease(t, 0, 320), tip: 0.02 * sin(t / 90) }),
  // A rug of a thing has its front up off the floor (act3.ts).
  lifts: (t: number): FoePose => ({ across: 0.1 * ease(t, 0, 320) }),
  // SCP-3008-2's leading stilt is up, its claw at him, before it stabs down, and its knee over its body before it steps over.
  stalks: (t: number): FoePose => ({ tip: -0.07 * ease(t, 0, 350) + 0.012 * sin(t / 520) }),
  strides: (t: number): FoePose => ({ tip: -0.05 * ease(t, 0, 320), across: 0.08 * ease(t, 0, 320) }),
  // Arms out of a drain are bent right back, their hands at him (act3.ts).
  coils: (t: number): FoePose => ({ across: 0.06 * ease(t, 0, 320) }),
  // The pole is bent back under the thing at the top of it (act3.ts).
  bends: (t: number): FoePose => ({ tip: -0.17 * ease(t, 0, 320) }),
  // What cowers in a heap is up out of it, over him, its eyes open.
  looms: (t: number): FoePose => ({ attack: 0.4 * ease(t, 0, 320), tip: -0.06 * ease(t, 0, 320), across: 0.06 * ease(t, 0, 320), tall: 1 + 0.06 * ease(t, 0, 320) }),
  // O5 gives an order, her flat hand out before her; and before the shutters she takes the lever and looks at him (big/o5.ts).
  orders: ofItsBody, switches: ofItsBody,
  // What reaches has its arms drawn right back.
  draws: (t: number): FoePose => ({ attack: -0.9 * ease(t, 0, 320), tip: -0.12 * ease(t, 0, 320), across: 0.08 * ease(t, 0, 320) }),

  // ---- behind a door, the first, the second and the rest to go down (2026-12-22): each kind of body its own way (foe-bodies.ts `shut`).
  shut: ofItsBody,
  shut_2: ofItsBody,
  shut_3: ofItsBody,

  // ---- each door that stands open in the Doorman's coat, and each he has reached through (2026-12-22; mechanics/cage/ring.ts): body/leaf.ts and big/gate_two.ts show them, and he stands as he stood.
  key_1: ofItsBody, key_2: ofItsBody, key_3: ofItsBody, key_4: ofItsBody, key_5: ofItsBody, key_6: ofItsBody, key_7: ofItsBody,
  lit_1: ofItsBody, lit_2: ofItsBody, lit_3: ofItsBody, lit_4: ofItsBody, lit_5: ofItsBody, lit_6: ofItsBody, lit_7: ofItsBody,

  // ---- how many teeth O5's lever is down (mechanics/cage/foes/director.ts; big/o5.ts), one for each move of hers that got past his Block.
  tooth_1: ofItsBody, tooth_2: ofItsBody, tooth_3: ofItsBody, tooth_4: ofItsBody, tooth_5: ofItsBody, tooth_6: ofItsBody,

  // ---- each card in SCP-079's memory (2026-12-22; mechanics/cage/foes/scp_079.ts): big/scp_079.ts shows them on its screen, and with the third the whole picture turns.
  mem_1: ofItsBody, mem_2: ofItsBody, mem_3: ofItsBody,

  // ---- the eyes of SCP-058 that are shut (2026-12-23; mechanics/cage/foes/vents.ts): lab_four.ts draws them.
  eye_1: ofItsBody, eye_2: ofItsBody,

  // ---- each card in the Red Right Hand's net, to four (2026-12-24; mechanics/cage/foes/security.ts), and how many rings of the Sound Man's dish are lit, by
  // your loudest card this turn (typewriter.ts): units2.ts draws both.
  net_1: ofItsBody, net_2: ofItsBody, net_3: ofItsBody, net_4: ofItsBody,
  loud_1: ofItsBody, loud_2: ofItsBody, loud_3: ofItsBody, loud_4: ofItsBody, loud_5: ofItsBody,
  // A Maz Hatter who has broken, and waits because there are two in the cage: two fingers up (units2.ts).
  counts_two: ofItsBody,
  // A Field Medic whose hook is in somebody in the cage (storm_arm.ts), and a Hammer Down while no bar of yours will stand (gate_guard.ts): units3.ts.
  has_line: ofItsBody, shoulders: ofItsBody,
  // SCP-1568 with a claw between the bars, on whoever it will take back as the turn ends; SCP-7566 with your cage's door beside its own, while it would
  // leave in it; and SCP-3097 a size bigger for each throw it has brought back (2026-12-24; mechanics/cage/foes/crab.ts, squid.ts, corgi.ts).
  claw_in: ofItsBody, measures: ofItsBody,
  grown_1: grown(1), grown_2: grown(2), grown_3: grown(3), grown_4: grown(4),
  // A Fire Eater who has burned his one cell (masked.ts): the dial on his bottle says so (act2.ts).
  spent_gas: ofItsBody,

  // SCP-966 while his next card misses it; the turn's pose of SCP-650; SCP-610's arms, one for each card he has played this turn;
  // his own card in SCP-738's hand (numbers1.ts).
  unseen: ofItsBody, pose_1: ofItsBody, pose_2: ofItsBody, pose_3: ofItsBody,
  arm_1: ofItsBody, arm_2: ofItsBody, arm_3: ofItsBody, arm_4: ofItsBody, arm_5: ofItsBody, arm_6: ofItsBody,
  has_card: ofItsBody, winds_up: ofItsBody,
  // How long SCP-058's sting is by now, and D-9341 with his back to him until tomorrow (numbers2.ts).
  sting_2: ofItsBody, sting_3: ofItsBody, sting_4: ofItsBody, back_turned: ofItsBody,

  // ---- SCP-106 behind a card of the hand (2026-12-23; mechanics/cage/foes/scp_106.ts): his arm is in the wall up to the elbow (big/scp_106.ts).
  in_wall: ofItsBody,
  // The room's side door while whoever waited at it comes in (side_door.ts swings it open).
  let_in: ofItsBody,
  // The door of SCP-3125's room while it is shut (scp_3125.ts), from the fight's start on; it opens as this goes.
  closed: ofItsBody,

  // ---- A spider on the script's last turn (2026-12-23): off the floor, unsteady, and only half there (big/spider.ts lets the room show through it).
  thins: (t: number): FoePose => ({ up: (0.075 + 0.02 * sin(t / 380)) * ease(t, 0, 700), tall: 1 + 0.03 * sin(t / 290) * ease(t, 0, 700), tip: 0.035 * sin(t / 520) * ease(t, 0, 700) }),
  // ---- The computer in SCP-3125's room before Ruth sits down at it (table.tsx `DESK`): it sleeps (computer.ts). And she, while the two of them talk (ruth.ts).
  empty: ofItsBody,
  talks: ofItsBody,
  // Her finger over the last key; and she looks up at what is over them, wherever she stands.
  over_key: ofItsBody, looks_up: ofItsBody,
  // And in his other rooms, on her feet behind him (ruth-there.ts).
  behind: ofItsBody,

  // What holds a prize, with the box at its feet (prize-box.ts).
  prized: ofItsBody,

  // A spider in the back rank (shares.ts `inRanks`): a step behind the others, clear of their legs (`farBack`).
  back_rank: ofItsBody,
} as const;
export type Stance = keyof typeof STANCES;
const SHUT = ["shut", "shut_2", "shut_3"] as const satisfies readonly Stance[];
export const isShut = (so: Stance): boolean => (SHUT as readonly Stance[]).includes(so);
/** What a figure built standing so has stood in all along, and does not come into as it is first seen: behind a door, and what is shut till it opens, or in its egg (scp_3199.ts); and whoever sleeps in a room one hand long as he comes in sits there from the first picture (as asked, 2026-12-25). */
export const stoodSo = (so: Stance): boolean => isShut(so) || so === "sleeps" || so === "closed" || so === "empty" || so === "talks" || so === "behind" || so === "over_key" || so === "back_rank" || so === "egg" || so === "tiny";
/** How the `k`th thing behind one door stands. */
export const shutAs = (k: number): Stance => SHUT[Math.min(Math.max(0, k), SHUT.length - 1)]!;
/** The doors there are in the Doorman's corridor, in the order they open. */
export const RING = [1, 2, 3, 4, 5, 6, 7] as const;
/** Whether a stance is a number drawn on a body, a door open in a coat, a tooth of a lever, a card in a memory, an eye shut, an arm in a wall, a door let open or a rank, and no way to stand. */
export const isKey = (so: Stance): boolean => so === "counts_two" || so === "shoulders" || so === "back_turned" || so === "winds_up" || so === "unseen" || so === "has_card" || so === "spent_gas" || so === "has_line" || so === "claw_in" || so === "measures" || so === "in_wall" || so === "let_in" || so === "closed" || so === "empty" || so === "talks" || so === "behind" || so === "over_key" || so === "looks_up" || so === "no_tag" || so === "back_rank" || so === "prized" || /^(key|lit|tooth|mem|eye|net|loud|pose|arm|sting|fed)_\d$/.test(so);
/** The doors open in his coat now, and those he has reached through, as the words of his art key; none for a thing with no such coat. */
export const keysOn = (ring: { readonly hung: number; readonly turned: number } | undefined): readonly Stance[] =>
  ring === undefined ? [] : RING.flatMap((n) => [...(n <= ring.hung ? [`key_${n}` as const] : []), ...(n <= ring.turned ? [`lit_${n}` as const] : [])]);
/** The teeth of O5's lever there is a stance for, and those it is down, for what her hits are harder by now, `step` for each. */
export const TEETH = [1, 2, 3, 4, 5, 6] as const;
export const teethOn = (harder: number, step: number): readonly Stance[] => TEETH.filter((n) => n <= harder / step).map((n) => `tooth_${n}` as const);
/** The cards in SCP-079's memory as the words of its art key; none for a thing with no memory. */
export const memoryOn = (held: number | undefined): readonly Stance[] => ([1, 2, 3] as const).filter((n) => n <= (held ?? 0)).map((n) => `mem_${n}` as const);
/** The eyes shut on SCP-058, of its two, while `finds` more cards of his reach it, as the words of its art key. */
export const eyesShut = (finds: number): readonly Stance[] => ([1, 2] as const).filter((n) => n > finds).map((n) => `eye_${n}` as const);
/** SCP-106's arm in the wall while he is behind a card, as a word of his art key. */
export const inWall = (behind: unknown): readonly Stance[] => (behind === undefined ? [] : ["in_wall"]);
/**
 * How far back a thing stands, in its own heights: the 3D stage draws by depth and not by order, so the spiders' back rank
 * is clear behind all of the front one, and before the star (theatre.tsx).
 */
export const farBack = (so: Stance): number => (so === "back_rank" ? 1.4 : 0);
/**
 * How the Doorman stands before each move of his two forms, by its name (content/act3/things.ts), so his body says what
 * comes next: a bow, his door flapping, his bell, three gloves up, his little door open for whoever comes in, or, before
 * his hardest hit, his door pulled shut and all of him leaning back from it.
 */
export const DOORMAN_READY: Readonly<Record<string, Stance>> = {
  "After You": "bows",
  "Mind the Door": "flaps",
  "Closing Time": "winds",
  "Ring for Service": "rings",
  "Past, Present, Future": "reaches",
  "No Door Is Shut": "opens",
  "All Doors Open": "opens",
  "Every Door at Once": "winds",
  // With the chains: he bends to the next lock.
  "The First Lock": "reaches",
  "One Lock More": "reaches",
  // With the fire: he fans it with his door, then leans back from it.
  "Stoke the Fire": "flaps",
  "Open the Furnace": "winds",
};
/**
 * How each common thing, and O5, stands while its next move will hit him, by its key (table.tsx `readyOf`): one held posture a kind
 * of body. By the move's name where two of its blows start from different places.
 */
export const READY: Readonly<Record<string, Stance | Readonly<Record<string, Stance>>>> = {
  moth: "braced",
  chair: "braced",
  guard: "braced",
  hands: "braced",
  captain: "braced",
  clerk: "braced",
  security: "braced",
  specimen: "braced",
  shoes: "braced",
  lab_rat: "braced",
  typewriter: "braced",
  kennel_dog: "braced",
  crawler: "braced",
  fence_walker: "braced",
  big_moth: "braced",
  storm_arm: "braced",
  gate_guard: "braced",
  extra_dog: "braced",
  pole: "braced",
  runner: "looms",
  rats: "heaps",
  third_chair: "braced",
  tapper: "braced",
  gold: "braced",
  twin: "braced",
  old_wing: "cocks",
  // What the bear is about to do is in the arm it has up: the needle over its head, or both of them open.
  scp_1048: { "Wave Hello": "braced", "Big Hug": "braced_2" },
  bear: "braced",
  scp_939: "springs",
  scp_914: { Fine: "braced", "Very Fine": "braced", Rough: "braced_2", Coarse: "braced_2" },
  scp_079: { "Out.": "braced", "Override the Lock": "braced_2", "Slam Every Door": "braced_3" },
  scp_2006: { "Say Boo": "boos", "Drop the Sheet": "gathers" },
  scp_035: { "Speak Softly": "braced", "Put Me On": "braced_2", "Another Face": "braced_2", "One More Face": "braced_2", "Raise Its Voice": "braced_3", Corrode: "sheds" },
  scp_106: { "Out of the Wall": "braced", Corrode: "braced", "Open the Pocket": "braced_2", "Pocket Dimension": "braced_2", "Rot the Bars": "braced_3" },
  scp_1471: "lays",
  scp_3199: "cranes",
  scp_682: { Adapt: "lowers", "Hard to Destroy": "lowers", Hatred: "rears_up" },
  masked: "braced",
  head: "braced",
  vents: "crouches",
  white: "braced",
  quiet: "looms",
  copy: "cocks",
  patient: "braced",
  // The small fry, by the blow where they have more than one (2026-12-24; fodder/).
  balloons: { "Static Shock": "braced", "Rub Your Hair": "braced_2", "Big Static Shock": "braced_3" },
  king: { "Roll at You": "braced", "Come Round Again": "braced_2", Strike: "braced_3" },
  pin: { "Hop on Your Foot": "braced", Clatter: "braced_3" },
  scout: { "Open Fire": "braced", "Everything They've Got": "braced_2", "Fire at Will": "braced_3" },
  scrap: { "Laser Cutter": "braced", Pliers: "braced_2" },
  hut: { Kick: "braced", "Slam the Door": "braced_2", "Kick and Slam": "braced_3" },
  lizard: { Bite: "braced", "Snap, Snap": "braced_2", "Go for Your Pocket": "braced_3" },
  gull: { Peck: "braced", "Beat Its Wings": "braced_2" },
  gorilla: { Slingshot: "braced", "Bucket on the Door": "braced_2", "Glitter Bomb": "braced_3" },
  penguin: "braced",
  suit: { "Hands Up": "braced", Claws: "braced_2" },
  // Fourteen more numbers (2026-12-24; scps/), stand-ins yet: a posture for all of a kind's blows.
  squonk: { "Sob at You": "braced", "Slip in the Puddle": "braced_2", "Burst into Tears": "braced_3" }, robot: { "Pinch Your Shin": "braced", "Fall on Your Foot": "braced_2" }, brass: { Stare: "braced", "Land on Your Foot": "braced_2" }, ink: { Drip: "braced", "Bleed Through": "braced_2" }, grub: { "Read You the Rules": "braced", "All Four Feelers": "braced_2" }, hawk: { Screech: "braced", Thunderclap: "braced_2" }, hider: { "One Claw Round the Corner": "braced", "Out from Behind": "braced_2" }, snake: { "Slam, Slam": "braced", "Every Door at Once": "braced_2", "Come Unlocked": "braced" },
  squid: { Tongue: "braced", "Knock, Knock": "braced_2" }, corgi: { "Jump Up": "braced", "Wag, Wag": "braced_2", "Sit on You": "braced_3" }, goat: { "Horns Down": "braced", "Sickle and Staff": "braced_2" }, gator: { "Up Out of the Puddle": "braced", "Roll Over": "braced_2" }, truck: { "Full Beam": "braced", "Death of All Barriers": "braced_2" }, crab: { "One Claw": "braced", "Both Claws": "braced_2" },
  director: { "Hold Him": "braced_2", "Stand Aside": "orders", "Shutters Down": "switches" },
};
/** The posture a thing has before a move of its own that will hit him; null for one that has none: the Hard rooms' and the bosses', but O5's (the Doorman has `DOORMAN_READY`). */
export function readyFor(key: string, move: string): Stance | null {
  const row = READY[key];
  return row === undefined ? null : typeof row === "string" ? row : (row[move] ?? null);
}
/** One way a thing stands or is leaving (`on` false): how far into it it is, 0 to 1, and since when it stands so, in ms. */
export type Way = { readonly so: Stance; readonly on: boolean; readonly into: number; readonly ms: number };
/** What one of the men does with his own bones where a thing is squashed or tipped whole (drill.ts): he sits down to sleep, and has a shoulder to the bars. */
const HIS_OWN: Readonly<Partial<Record<Stance, (t: number) => FoePose>>> = { sleeps: ofItsBody, fell: ofItsBody, shoves: (t) => ({ across: 0.05 * heave(t) }) };
/**
 * The pose of a thing that stands every way of `ways` at once, `blow` of the way into its blow on him, 0 to 1: it strikes
 * out of how it stood. `body`: its kind of body. Null where it stands as it was built.
 */
export function standing(ways: readonly Way[], blow: number, body: BodyKind = "stands"): FoePose | null {
  if (ways.length === 0) return null;
  const out = { attack: 0, across: 0, up: 0, spin: 0, tip: 0, tall: 1, wide: 1, eyes: 1, down: 0 };
  for (const { so, on, into, ms } of ways) {
    const t = on ? ms : 1000, nth = (SHUT as readonly Stance[]).indexOf(so);
    const pose: FoePose = nth < 0 ? (body === "trained" || body === "upright" || body === "polite" || body === "tar" || body === "limbed" || body === "iron" || body === "small" || body === "ears" || body === "hulk" || body === "plucked" || body === "sewn" || body === "stitched" || body === "sheeted" ? HIS_OWN[so] ?? STANCES[so] : STANCES[so])(t) : BODIES[body].shut(t, nth * NEXT_DOWN), part = (on ? 1 : into) * (1 - blow);
    for (const k of ["attack", "across", "up", "spin", "tip", "down"] as const) out[k] += (pose[k] ?? 0) * part;
    for (const k of ["tall", "wide", "eyes"] as const) out[k] *= 1 + ((pose[k] ?? 1) - 1) * part;
  }
  return { ...out, attack: out.attack + blow };
}
/** A thing's art key as it stands, and back: the figure alone, and every way it stands. */
export const stanced = (key: string, ...stances: readonly (Stance | null)[]): string => [key, ...stances.filter((x) => x !== null)].join("+");
export const unstanced = (key: string): readonly [key: string, stances: readonly Stance[]] => {
  const [bare, ...stances] = key.split("+") as [string, ...string[]];
  return [bare, stances.filter((x): x is Stance => Object.hasOwn(STANCES, x))];
};

const isAct = (name: string): name is SignKind => Object.hasOwn(FOE_ACTS, name);
/** The act a move's name says, or null. */
export const foeActOf = (name: string): FoeAct | null => (name === ANSWERS ? answers : name === RUNS_OFF ? runsOff : name === GOES_OVER ? goesOver : name === UNLOCKS ? unlocks : name === SEAMS ? seams : name === SEARCHES ? searches : name === REGROWS ? regrows : name === LEAPS ? leapsAt : name === BARES ? baresAt : name === POUNCES ? pouncesAt : name === GRASPS ? graspsAt : name === DRIVES ? drivesAt : name === WEEPS ? weeps : name === LUNGES ? lunges : name === COMMANDS ? commands : name === COMMANDS_ALL ? commandsAll : name === PEEKS ? peeks : name === SLAMS ? slamsAt : name === STRUTS ? strutsAt : name === POURS ? poursAt : isAct(name) ? FOE_ACTS[name] : isRoomAct(name) ? ROOM_ACTS[name] : null);

/** Where a body stands from its place, tipped on its foot and grown from the floor: its middle, half its height over the floor at rest. */
export function middleOf(p: FoePose): readonly [across: number, up: number] {
  const [tip, tall] = [p.tip ?? 0, p.tall ?? 1];
  return [(p.across ?? 0) - (sin(tip) * tall) / 2, (p.up ?? 0) + (cos(tip) * tall - 1) / 2];
}
