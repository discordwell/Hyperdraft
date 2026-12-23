// The hard fights' own places (spots.ts, spot-verbs.ts). By Act 3 her energy stops being a limit, and nothing else takes
// its place: a turn has as many cards as she likes, and two of them can be a line far too big for whoever stands there. So
// the place of a hard fight has a price on the line itself, on the thing from before her first card, and it ticks as she
// plays: what stands on her bar, what the line is multiplied by, how many tricks a turn has. A turn of twenty is allowed; it is
// paid for. A line of a few tricks hardly meets it.
//
// What makes each harder is its one number: `FIST`, `STARES`, `NOISE`.

import { pushEffect } from "../../../../packages/core/src/index.ts";
import { foe } from "../../content/keys.ts";
import { numberWord } from "./say.ts";
import { barSize } from "../types.ts";
import { timesOf } from "./bar.ts";
import { timesNow } from "./landing.ts";
import type { SpotAt, SpotRow } from "./spot-verbs.ts";
import { PLACE, bad, isHard, moved, placeHitsHer } from "./spot-verbs.ts";

/** The stone hand has five fingers. */
const FINGERS = 5;
/** What each fist hits her for as it comes down. Block meets it. */
export const FIST = { hard: 4, regular: 3 } as const;
const fist = (hard: boolean): number => (hard ? FIST.hard : FIST.regular);
/** How many fists so many tricks make. */
const fists = (tricks: number): number => Math.floor(tricks / FINGERS);
/** The hand has as many fingers shut as her bar has tricks. Kept as she plays: a landing clears the bar before the fists come down. */
const shuts = ({ s, now }: SpotAt): void => void (now.n = barSize(s.bar));
/** The thing of the place that moves as the fists come down, whole. */
const COMES_DOWN = "fist";

/** Each so much on the line's multiplier the mirror throws back. */
export const EACH = 10;
/** The health a landing costs her for each of them. No Block stops it. */
export const STARES = { hard: 5, regular: 3 } as const;
const stares = (hard: boolean): number => (hard ? STARES.hard : STARES.regular);
/** How often the mirror has the line in it. */
const over = (times: number): number => Math.floor(times / EACH);
const timesOn = ({ es, s }: SpotAt): number => timesOf(timesNow(es, s));

/** The tricks of a turn that wake one of those in the pit, and how many of them the beam holds. */
const LOUD = 6;
const ON_THE_BEAM = 5;
/** What each of them bites for as it wakes. Block meets it. */
export const NOISE = { hard: 8, regular: 5 } as const;
const noise = (hard: boolean): number => (hard ? NOISE.hard : NOISE.regular);
const woken = (tricks: number): number => Math.floor(tricks / LOUD);

export const HARD_SPOTS: Readonly<Record<string, SpotRow>> = {
  // The pit took the road, and is awake to anybody who makes a noise on what is left of it.
  "a2-road": {
    says: (h) => `Every sixth trick of a turn wakes a Crawler, and it bites you for ${noise(h)}.`,
    rule: (h) => `The place does this by itself, all fight. The pit hears every trick, and each sixth one in a turn wakes a Crawler down there. As your turn ends each of those bites you for ${noise(h)} and climbs up, as long as there are fewer than ${numberWord(ON_THE_BEAM)} on the beam. Block stops the bites. A landing that wins the fight comes before them.`,
    name: "The pit",
    thing: "eyes",
    pays: [],
    place: true,
    hard: true,
    joined: ({ s, now }) => void (now.n = s.tricksThisTurn),
    turnStarts: ({ now }) => void (now.n = 0),
    turnEnds: ({ es, now }) => {
      const up = woken(now.n);
      if (up === 0) return;
      moved(es, up, 1, () => (up === 1 ? "One more wakes in the pit." : `${up} more wake in the pit.`));
      pushEffect(es, [{ op: "summon", enemy: foe("crawler"), count: Math.max(0, Math.min(up, ON_THE_BEAM - es.enc.enemies.length)), upTo: null }], { source: PLACE, target: null, subject: null, paired: false }, null);
      for (let i = 0; i < up; i++) placeHitsHer(es, noise(isHard(es)));
    },
    at: ({ now }) => (now.n === 0 ? 0 : (((now.n - 1) % LOUD) + 1) / LOUD),
    note: ({ now }) => {
      const [left, one] = [LOUD - (now.n % LOUD), woken(now.n) === 0 ? "one" : "another"];
      return now.n === 0 ? null : left === 1 ? bad(`the next trick wakes ${one}`) : `${left} more wake ${one}`;
    },
    chalked: ({ es, now }) => [woken(now.n) * noise(isHard(es)) || null],
  },
  // The statue their order swore on, as big as a bus. It let go of its sword before they let go of their oath; what she does
  // on the sword it wants back.
  "a3-oath": {
    says: (h) => `Every five tricks on your bar make a fist. Each hits you for ${fist(h)} a turn.`,
    rule: (h) => `The place does this by itself, all fight. The stone hand shuts a finger for each trick on your bar, and every five make a fist. As your turn ends, landed or ridden, the fists come down on you, and each hits you for ${fist(h)}. Block stops them. A landing that wins the fight comes before them.`,
    name: "The fists",
    thing: "hand",
    pays: [],
    place: true,
    hard: true,
    opens: shuts,
    turnStarts: (at) => shuts(at),
    drawn: shuts,
    played: shuts,
    turnEnds: ({ es, now }) => {
      const down = fists(now.n);
      if (down === 0) return;
      moved(es, down, 1, () => (down === 1 ? "The fist comes down." : `The fists come down, ${down} of them.`), undefined, COMES_DOWN);
      for (let i = 0; i < down; i++) placeHitsHer(es, fist(isHard(es)));
    },
    // A finger for each trick; a fist opens again with the trick after it.
    at: ({ now }) => (now.n === 0 ? 0 : (((now.n - 1) % FINGERS) + 1) / FINGERS),
    note: ({ now }) => {
      const [left, one] = [FINGERS - (now.n % FINGERS), fists(now.n) === 0 ? "a" : "another"];
      return now.n === 0 ? null : left === 1 ? bad(`the next trick makes ${one} fist`) : `${left} more make ${one} fist`;
    },
    chalked: ({ es, now }) => [fists(now.n) * fist(isHard(es)) || null],
  },
  // What the guests were asked to see: a looking-glass, so that they could look at themselves. Bare, it has her line in it.
  "a3-private": {
    says: (h) => `The mirror throws back each ×${EACH} you land: you lose ${stares(h)} health.`,
    rule: (h) => `The place does this by itself, all fight. When you land, you lose ${stares(h)} health for each whole ×${EACH} your line is multiplied by, and Block doesn't stop it. Under ×${EACH} the cloth stays on the mirror and a landing costs nothing. Nor does the one that wins the fight.`,
    name: "The mirror",
    thing: "cloth",
    pays: [],
    place: true,
    hard: true,
    landCosts: ({ es }, landing) => {
      const n = over(landing.times) * stares(isHard(es));
      return n === 0 ? null : { n, says: `The mirror throws it back: you lose ${n} health.` };
    },
    at: (at) => Math.min(1, timesOn(at) / EACH),
    note: (at) => (timesOn(at) <= 1 ? null : `×${(over(timesOn(at)) + 1) * EACH} costs ${(over(timesOn(at)) + 1) * stares(isHard(at.es))}`),
    chalked: (at) => [over(timesOn(at)) * stares(isHard(at.es)) || null],
  },
};
