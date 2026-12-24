// The Aims family (2026-12-22, the cards round, part 2c): many aims at one thing, and the marks read in all. The owner:
// "you have one multi-hit guy and then you have another that's dependent on how many times you drew a card this turn."
//
// - `aimAgain` (Over Your Shoulder, Peekaboo): the card's next hit. A card that hits three times is its act written three
//   times with this between, and each hit counts as a card aimed at its thing (rules.ts `aimAt`): Jittery, Star Power, Prop
//   Box and On Camera answer every hit, and SCP-096 counts every look. What can happen once happens once: a hider is found
//   by the first hit. The card is one card still, so its Loud, and what a trophy adds to it,
//   lands once.
// - `scareByAims n` (Got You Again): n for each time a card was aimed at its thing this turn before this one.
// - `hypeByMarks n` (Shout-Out): Hype n for each kind of mark on its thing (rules.ts `statusesOn`).
// - `scareByLost n` (Lose Count): n for each point the card's `uncount` (ops/marks.ts) took off its thing's hits.
// - `prizeBack` (Prize Nobody Asked For), `prizeAllBack` (You Won a House!): the prize, and all the move it takes would have
//   hit him for (types.ts `ThingView.blow`), as Fright; a move lost before the card gives none.
// - `scareByStars n`, `unstarLoose` (Meet and Greet): n for each Starstruck on any loose thing, then all of them off.
// - `blockByLoose n` (Free Samples): n Block for each loose thing.
// - `scareByBlow n` (Boo!, 2026-12-24): n times all the move its thing shows would hit him for (`ThingView.blow`); a thing
//   that only winds up gives none.
//
// Load order as ops/marks.ts: this file loads only types.ts and marks.ts, and reads the registry inside functions.

import type { EncSim, Json } from "../../../../../packages/core/src/index.ts";
import type { CageState, PoolCardEv, ScalesCount, ThingView } from "../../types.ts";
import { POOL_WORDS, key } from "../../types.ts";
import type { CardFight } from "../value.ts";
import type { Said, Who } from "../words.ts";
import type { Family, Quantity, WordAct, WordNow } from "./family.ts";
import { softenedBy } from "./marks.ts";

/** The family's fight state (`CageState.fam.aims`), plain JSON. */
export type AimsState = {
  /** Times a card was aimed at each thing this turn, by thing: each hit of a card that hits more than once is one. */
  at: Record<string, number>;
};

const fresh = (): AimsState => ({ at: {} });
const aimsOf = (s: CageState): AimsState => ((s.fam ??= {}).aims ??= fresh());

/** Times a card was aimed at a thing this turn. */
export const aimsAt = (s: CageState, uid: number): number => s.fam?.aims?.at[key(uid)] ?? 0;

/** The Starstruck on everything loose. */
const starsLoose = (things: readonly ThingView[]): number => things.reduce((n, th) => n + th.stars, 0);

// ---- the words' acts --------------------------------------------------------------------------------------------------

/** A prize for one thing, and what its move would have hit him for as its Fright. */
function prizeBack(w: WordAct, th: ThingView): void {
  const blow = th.blow();
  w.kit.prize(th.uid);
  w.port.emit("aims:back", blow, th.uid);
  w.kit.frighten(th.uid, blow);
}

function apply(ev: PoolCardEv, w: WordAct): void {
  const { s, port, n, aim, kit } = w;
  switch (ev) {
    case "aimAgain":
      if (aim === undefined) return;
      port.emit("aims:again", 0, aim.uid);
      kit.aimAgain(aim.uid);
      return;
    case "scareByAims": {
      if (aim === undefined) return;
      const before = Math.max(0, aimsAt(s, aim.uid) - 1);
      if (before === 0) port.emit("aims:first", 0, aim.uid);
      kit.frighten(aim.uid, n * before);
      return;
    }
    case "hypeByMarks":
      if (aim !== undefined) kit.addHype(n * kit.marksOn(aim));
      return;
    case "scareByLost":
      if (aim !== undefined) kit.frighten(aim.uid, n * softenedBy(s));
      return;
    case "prizeBack":
      if (aim !== undefined) prizeBack(w, aim);
      return;
    case "prizeAllBack":
      for (const th of kit.reached()) prizeBack(w, th);
      return;
    case "scareByStars": {
      if (aim === undefined) return;
      const stars = starsLoose(kit.loose());
      if (stars === 0) port.emit("aims:noStars", 0);
      kit.frighten(aim.uid, n * stars);
      return;
    }
    case "scareByBlow": {
      if (aim === undefined) return;
      const blow = aim.blow();
      if (blow === 0) port.emit("aims:noBlow", 0, aim.uid);
      kit.frighten(aim.uid, n * blow);
      return;
    }
    case "unstarLoose":
      for (const th of kit.reached()) if (th.stars > 0) port.setStars(th.uid, 0);
      return;
    case "blockByLoose": {
      const block = n * kit.loose().length;
      if (block > 0) port.block(block);
      return;
    }
    default:
      throw new Error(`the aims family has no word ${ev}`);
  }
}

/** What a prize does, said on every card that gives one; and what its better cards add (as asked, 2026-12-23). */
export const PRIZE_DOES = "it loses its next move";
const PRIZE_BACK = "Its lost hits frighten it";

// ---- the words' words -----------------------------------------------------------------------------------------------

/** A word's clause on a card, lower case; an aimed word said of `who`. `aimAgain` says nothing: words.ts folds the hits it parts into one. */
function text(ev: PoolCardEv, k: number, q: Quantity, who: Who, said: Said): string {
  const num = q(() => "");
  const a = who === "a thing";
  switch (ev) {
    case "aimAgain":
      return "it counts as one more card you aim at it";
    case "scareByAims":
      return `frighten ${who} ${num} for each card already aimed at it this turn`;
    case "hypeByMarks":
      return `gain ${num} Hype for each kind of mark on ${a ? "a thing" : "it"}`;
    case "scareByLost":
      return `frighten ${who} ${num} for each point its hits lost`;
    case "prizeBack":
      return `give ${who} a prize: ${PRIZE_DOES}. ${PRIZE_BACK}`;
    case "prizeAllBack":
      return `give every loose thing a prize: ${PRIZE_DOES}. ${PRIZE_BACK}`;
    case "scareByStars":
      return `frighten ${who} ${num} for each Starstruck on any loose thing`;
    case "scareByBlow":
      return `frighten ${who} by ${k === 1 ? "" : "twice "}as much as it is about to hit you for`;
    case "unstarLoose":
      return "take the Starstruck off every loose thing";
    case "blockByLoose":
      return `gain ${num} ${said.block} for each loose thing`;
    default:
      return ev;
  }
}

function line(ev: string, n: number, names: readonly string[]): string | null {
  const it = names[0] ?? "It";
  switch (ev) {
    // The card's next hit on the same thing: his figure and the numbers show it, and the hit has its own line. Regression
    // (the fresh player, 2026-12-22): it was read aloud as "Cage: aims:again 0."
    case "aims:again":
      return "";
    case "aims:first":
      return `This is the first card you aim at ${it} this turn, so there is nothing to count.`;
    case "aims:back":
      return n > 0 ? `${it} takes the ${n} it would have hit you for as Fright.` : `${it} was not going to hit you, so it takes no Fright for its move.`;
    case "aims:noBlow":
      return `${it} is not about to hit you, so it takes no Fright.`;
    case "aims:noStars":
      return "Nothing loose is Starstruck: there is nothing to cash in.";
    default:
      return null;
  }
}

/**
 * What a word that counts the room would give now (ops/family.ts `Family.now`). The marks, the aims, the points lost and
 * the move taken are its target's, so the aim's preview says those.
 */
function now(ev: PoolCardEv, n: number, { fight }: WordNow): number | null {
  if (fight === null) return null;
  if (ev === "scareByStars") return n * starsLoose(fight.kit.loose());
  if (ev === "blockByLoose") return n * fight.kit.loose().length;
  return null;
}

// ---- worth --------------------------------------------------------------------------------------------------------------

/** The leaf's price of a point of nerve and a point of Hype, and the probe's fight (value.ts `FOE_HP`, `A_FIGHT`; ops/marks.ts says why they are written again). */
const FOE_HP = 0.6;
const HYPE = 0.45;
const HIT = 5;
const LOOSE = 1.5;
/** The kinds of mark on a card's thing and the Starstruck in a room, in a deck that reads them; the points a thing's hits have grown by. */
const KINDS_ON = 0.5;
const STARS = 1.5;
const GROWN = 1;
/** The share of turns the thing a card is aimed at is about to hit him. */
const HITS_NOW = 0.75;

/** A word's worth in one play, in health, on the fight a card meets (value.ts `opWorth`). */
function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  const fright = (x: number): number => FOE_HP * Math.min(x, k.nerve);
  // Half a hand's other aimed cards are played before this one, and one of two hits twice or more.
  const before = Math.max(1, k.aimed * 0.75);
  switch (ev) {
    // What answers an aimed card, on average: a Jittery, a mark under Prop Box, Got You Again after it.
    case "aimAgain":
      return fright(1);
    case "scareByAims":
      return fright(n * before);
    case "hypeByMarks":
      return HYPE * n * KINDS_ON;
    case "scareByLost":
      return fright(n * GROWN);
    case "prizeBack":
      return HIT + fright(HIT);
    case "prizeAllBack":
      return (HIT + fright(HIT)) * LOOSE;
    case "scareByStars":
      return fright(n * STARS);
    case "scareByBlow":
      return fright(n * HIT) * HITS_NOW;
    case "unstarLoose":
      return -HIT * 0.25;
    case "blockByLoose":
      return Math.min(n * LOOSE, HIT * LOOSE);
    default:
      return 0;
  }
}

// ---- the family --------------------------------------------------------------------------------------------------------

const GROWS: Partial<Readonly<Record<PoolCardEv, ScalesCount>>> = {
  scareByAims: "aims at it this turn",
  hypeByMarks: "kinds of mark on it",
  scareByLost: "points its hits lose",
  prizeBack: "what its move would have hit for",
  prizeAllBack: "what its move would have hit for",
  scareByStars: "Starstruck on what is loose",
  scareByBlow: "what its move would have hit for",
  blockByLoose: "loose things",
};

export const aims: Family = {
  id: "aims",
  part: "P-aims",
  words: POOL_WORDS.aims,
  fresh: fresh as () => Json,
  apply,
  text,
  worth,
  now,
  grows: GROWS,
  line,
  counts: () => [],
  // The turn's aims are gone before a leaf is read.
  value: (_es: EncSim, _s: CageState) => 0,
  at: {
    turnStart: ({ s }) => {
      if (s.fam?.aims !== undefined) s.fam.aims = fresh();
    },
    aim: ({ s, th }) => {
      const st = aimsOf(s);
      st.at[key(th.uid)] = (st.at[key(th.uid)] ?? 0) + 1;
    },
  },
  trophies: {},
};
