// The hard fights' own places (spots.ts, spot-verbs.ts). By Act 3 her energy stops being a limit: cards that cost nothing
// draw others, and a turn has no end but her own. So the place of a hard fight counts the tricks of a turn, and past a
// number of them each more has a price. It is on the thing itself before her first card and ticks as she plays, so where to
// stop is hers to say. A turn of twenty is allowed; it is paid for. A deck of a few tricks a turn hardly meets it.
//
// What makes each harder is its one number: `FIST`, `STARES`, `NOISE`.

import { pushEffect } from "../../../../packages/core/src/index.ts";
import { foe } from "../../content/keys.ts";
import { numberWord } from "./say.ts";
import type { SpotRow } from "./spot-verbs.ts";
import { PLACE, isHard, moved, placeCostsHer, placeHitsHer } from "./spot-verbs.ts";

/** The stone hand has five fingers. */
const FINGERS = 5;
/** What each fist hits her for as it comes down. Block meets it. */
export const FIST = { hard: 6, regular: 4 } as const;
const fist = (hard: boolean): number => (hard ? FIST.hard : FIST.regular);
/** How many fists a turn with so many tricks in it has made. */
const fists = (tricks: number): number => Math.floor(tricks / FINGERS);
/** The thing of the place that moves as the fists come down, whole. */
const COMES_DOWN = "fist";

/** The tricks of a turn the thing at the end of the table stays covered for. */
const COVERED = 10;
/** The health each trick after them costs her. No Block stops it. */
export const STARES = { hard: 2, regular: 1 } as const;
const stares = (hard: boolean): number => (hard ? STARES.hard : STARES.regular);
const past = (tricks: number): number => Math.max(0, tricks - COVERED);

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
      return now.n === 0 ? null : left === 1 ? `the next trick wakes ${one}` : `${left} more wake ${one}`;
    },
    chalked: ({ es, now }) => [woken(now.n) * noise(isHard(es)) || null],
  },
  // The statue their order swore on, as big as a bus. It let go of its sword before they let go of their oath; what she does
  // on the sword it wants back.
  "a3-oath": {
    says: (h) => `Every fifth trick of a turn makes a fist. Each one hits you for ${fist(h)}.`,
    rule: (h) => `The place does this by itself, all fight. Each trick you play shuts a finger of the stone hand, and every fifth one in a turn makes a fist. As your turn ends the fists come down on you, and each hits you for ${fist(h)}. Block stops them. A landing that wins the fight comes before them.`,
    name: "The fists",
    thing: "hand",
    pays: [],
    place: true,
    hard: true,
    joined: ({ s, now }) => void (now.n = s.tricksThisTurn),
    turnStarts: ({ now }) => void (now.n = 0),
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
      return now.n === 0 ? null : left === 1 ? `the next trick makes ${one} fist` : `${left} more make ${one} fist`;
    },
    chalked: ({ es, now }) => [fists(now.n) * fist(isHard(es)) || null],
  },
  // What the guests were asked to see: a looking-glass, so that they could look at themselves. Bare, it has her in it.
  "a3-private": {
    says: (h) => `A turn's tenth trick bares the mirror. Each one after costs you ${stares(h)} health.`,
    rule: (h) => `The place does this by itself, all fight. Each trick you play pulls at the cloth on the mirror, and the tenth in a turn brings it down. From there each trick more that turn costs you ${stares(h)} health there and then, and Block doesn't stop it. The cloth is back on as your next turn starts.`,
    name: "The mirror",
    thing: "cloth",
    pays: [],
    place: true,
    hard: true,
    joined: ({ es, s, now }) => {
      now.n = s.tricksThisTurn;
      if (now.n === COVERED) moved(es, now.n, 1, () => "The cloth is off the mirror.");
      if (now.n > COVERED) placeCostsHer({ es, s }, stares(isHard(es)));
    },
    turnStarts: ({ now }) => void (now.n = 0),
    at: ({ now }) => Math.min(1, now.n / COVERED),
    // Counted down to nothing, and on past it in health.
    note: ({ es, now }) => (now.n === 0 ? null : now.n < COVERED ? `${COVERED - now.n} more` : `each one now costs ${stares(isHard(es))} health`),
    chalked: ({ es, now }) => [now.n <= COVERED ? COVERED - now.n : -past(now.n) * stares(isHard(es))],
  },
};
