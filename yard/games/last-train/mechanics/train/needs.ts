// What a card works with that a deck can have none of: Heat, cows, extra cards and Flagged foes. An offered card has a sign
// for each (client/needs.tsx): lit where the deck has the other side of it, dark where it has not and the card does no more
// alone than the Headbutts and Braces she holds, and none where it has not and the card is good all the same: a dark sign
// says that it is of no use here yet. The first cards a run is offered have no dark one (content/first-offer.ts). Which card
// is on which side, and which does well alone, is read off its acts and never listed by hand.
//
// What every train has is none of them, for its sign would always be lit: Block, which the starter's Braces give; Cinders,
// repeats, fire and carriages destroyed, which come of the lever or the foes.
//
// Heat alone is worth nothing: what makes it wants a card that uses it, as much as the other way round. A cow adds to any
// carriage, an extra card is a card and a Flagged foe takes more from everything, so what brings those wants nobody: it has
// a sign only where a card of the deck waits for it, and never a dark one.

import { cardLabel } from "../../../../packages/core/src/index.ts";
import { FITTINGS } from "../../content/fittings.ts";
import type { CardKey, FittingKey } from "../../content/keys.ts";
import { CARDS } from "../../content/keys.ts";
import type { RiderKey } from "../../content/riders.ts";
import { RIDERS, isRider, riderRules } from "../../content/riders.ts";
import type { Act, Count, Hears, Rule, StandingName, Tally } from "../types.ts";
import { countsOf, flatActs, hearsOf } from "../types.ts";
import { BUCKS } from "../road/terms.ts";
import { KINDS } from "./cards.ts";

export const NEEDS = ["heat", "cows", "draws", "flags"] as const;
export type Need = (typeof NEEDS)[number];

/** The sides of a thing: what makes it, what puts it to use, and the part of those uses that spends it (Heat only). */
type Side = "makes" | "uses" | "spends";

type Row = {
  /** The acts and the holding words that make it where there was none. */
  readonly makes: (a: Act) => boolean;
  readonly tallies: readonly Tally[];
  readonly hears: readonly Hears[];
  /** Acts and holding words that use it and count nothing. */
  readonly uses: (a: Act) => boolean;
};
const holds = (a: Act, ...what: readonly StandingName[]): boolean => a.do === "while" && what.includes(a.what);
const ROWS: Readonly<Record<Need, Row>> = {
  heat: {
    makes: (a) => (a.do === "heat" && a.back !== true) || holds(a, "blockToHeat"),
    tallies: ["heat", "heatRun", "heatTurn"],
    hears: [],
    uses: (a) => a.do === "spend" && a.what === undefined,
  },
  cows: { makes: (a) => a.do === "cows", tallies: ["cows", "cowCars", "ownCows", "cowsThere"], hears: ["cowAboard"], uses: (a) => a.do === "gather" || (a.do === "activate" && a.who === "cowed") || holds(a, "sharedHerd", "cowsCount", "cowsGive") },
  draws: { makes: (a) => a.do === "draw" || a.do === "drawTo", tallies: ["drawnPast"], hears: ["drawnPast"], uses: () => false },
  flags: { makes: (a) => a.do === "flag", tallies: ["flagged"], hears: [], uses: () => false },
};

/** Heat that only grows, or comes back: nothing without a card that makes it and one that uses it. */
const growsHeat = (a: Act): boolean => (a.do === "heat" && a.back === true) || (a.do === "multiply" && a.what === "heat") || (a.do === "activate" && a.who === "heaters") || holds(a, "moreHeat", "firstHeat");
/** What Heat costs her is no use of it. */
const noUse = (a: Act): boolean => a.do === "heat" || a.do === "loseHealth";
/** What waits for Heat to be spent, by another card. */
const waitsForSpent = (a: Act): boolean => countsOf(a).includes("spentTurn") || (a.do === "on" && hearsOf(a).includes("spent"));

/** Whether an act reads what there is of a thing. */
const reads = (row: Row, a: Act): boolean => row.uses(a) || countsOf(a).some((t) => row.tallies.includes(t)) || (a.do === "on" && hearsOf(a).some((h) => row.hears.includes(h)));
/** Whether an act that both makes a thing and counts what there is of it makes some where there is none. */
const fromNone = (a: Act): boolean => { const { plus = 0, least = 0 } = a as { readonly plus?: number; readonly least?: number }; return plus > 0 || least > 0; };

/** The sides a list of acts gives. */
function givesOf(need: Need, acts: readonly Act[]): ReadonlySet<Side> {
  const row = ROWS[need];
  const out = new Set<Side>();
  for (const a of flatActs(acts)) {
    if (row.makes(a) && (fromNone(a) || !reads(row, a))) out.add("makes");
    if (need === "heat" && row.uses(a)) out.add("spends");
    if (reads(row, a) && !(need === "heat" && noUse(a))) out.add("uses");
  }
  return out;
}

/** What one face of a card waits for: each the sides of which one is enough. */
function faceWants(need: Need, acts: readonly Act[]): readonly Side[] {
  const gives = givesOf(need, acts);
  const all = flatActs(acts);
  const wants: Side[] = [];
  if (gives.has("uses")) wants.push("makes");
  if (need === "heat") {
    if (gives.has("makes")) wants.push("uses");
    if (all.some(growsHeat)) wants.push("makes", "uses");
    // Cows that add to Heat (Cowpower) add to a card that makes some, and are no use of it.
    if (all.some((a) => holds(a, "cowsGive"))) wants.push("makes");
    if (all.some(waitsForSpent)) wants.push("makes", "spends");
  }
  return wants.filter((s) => !gives.has(s));
}

/** What an act's number is with everything it counts at nothing. */
const leastOf = (a: Count): number => Math.max(a.per === undefined ? a.n + (a.plus ?? 0) : (a.plus ?? 0), a.least ?? 0);
const played = (key: CardKey, kind: "hit" | "block"): number => KINDS[key].played[0].reduce((n, a) => (a.do === kind ? n + leastOf(a) : n), 0);
/** What 1 energy buys of each: a Headbutt's damage, a Brace's Block, two cards. */
const FOR_ONE = { hit: played("headbutt", "hit"), block: played("brace", "block"), draw: 2, energy: 1 } as const;
/**
 * What a Play side gives in any deck, in the energy it is worth: each count at nothing, each condition unmet, one foe
 * standing. Only damage, Block, cards and energy count: what else it does is worth something by what the deck makes of it.
 */
const sureOf = (acts: readonly Act[]): number =>
  acts.reduce((n, a): number => {
    switch (a.do) {
      case "hit":
        return n + (leastOf(a) * (a.times ?? 1)) / FOR_ONE.hit;
      case "block":
      case "draw":
      case "energy":
        return n + leastOf(a) / FOR_ONE[a.do];
      case "next":
        return a.what === "noPass" || a.what === "noHand" || a.what === "passes" ? n : n + leastOf(a) / FOR_ONE[a.what];
      case "spend":
      case "burn":
      case "if":
        return n + sureOf(a.else ?? []);
      default:
        return n;
    }
  }, 0);
/**
 * Whether a card is good where the deck has nothing of the thing: one of its halves waits for none, or played it gives more
 * than her starting cards do for as much energy. A small number on a Couple side that waits is none: it takes a carriage's place.
 */
const goodAlone = (need: Need, key: CardKey, tier: 0 | 1): boolean => {
  const { played, coupled, cost } = KINDS[key];
  return [played[tier], coupled[tier]].some((face) => faceWants(need, face).length === 0) || sureOf(played[tier]) > cost[tier];
};

/** What a card gives of a thing, what it waits for (each part of `waits` the sides of which one is enough), and whether it is good without. */
type Part = { readonly gives: ReadonlySet<Side>; readonly waits: readonly (readonly Side[])[]; readonly alone: boolean };
function partOf(need: Need, key: CardKey, tier: 0 | 1): Part {
  const { played, coupled } = KINDS[key];
  const faces = [played[tier], coupled[tier]];
  const gives = givesOf(need, faces.flat());
  const wants = [...new Set(faces.flatMap((f) => faceWants(need, f)))];
  // One half brings it and the other counts it: whichever side the deck has, one of its halves works with that.
  return { gives, waits: wants.map((side) => (side === "makes" && gives.has("makes") ? ["makes", "uses"] : [side])), alone: goodAlone(need, key, tier) };
}
const PARTS = new Map<string, Part>();
function part(need: Need, key: CardKey, tier: number): Part {
  const id = `${need} ${key} ${tier > 0 ? 1 : 0}`;
  const had = PARTS.get(id) ?? partOf(need, key, tier > 0 ? 1 : 0);
  PARTS.set(id, had);
  return had;
}

/** A card as a run or an offer names it. */
export type CardAt = { readonly card: string; readonly tier: number };
/** What a run holds: the cards of its deck, its fittings and its riders with what each does, and Buck's carriage where it has a rider's rule. What the run is owed for a fight or two is no part of it. */
export type Holds = { readonly cards: readonly { readonly key: CardKey; readonly tier: number }[]; readonly fittings: readonly FittingKey[]; readonly riders: readonly { readonly name: string; readonly rules: readonly Rule[] }[] };

const isCard = (id: string): id is CardKey => Object.hasOwn(CARDS, id);
/** The same from a run's ids. What the content does not know, and the Cinder, are left out. `own`: the riders have carriages of their own (`TrainTuning.ridersCarriages`), and `bucks` is whose rule his has. */
export const holdsOf = (deck: readonly CardAt[], relics: readonly string[], riders: readonly string[], own = false, bucks?: RiderKey): Holds => ({
  cards: deck.flatMap((c) => (isCard(c.card) ? [{ key: c.card, tier: c.tier }] : [])),
  fittings: relics.filter((r): r is FittingKey => Object.hasOwn(FITTINGS, r)),
  riders: [...riders.filter(isRider).map((key) => ({ name: RIDERS[key].name, rules: riderRules(key, own) })), ...(bucks === undefined ? [] : [{ name: BUCKS, rules: RIDERS[bucks].carriage?.rules ?? [] }])],
});

/** A card's name as every page says it, its plus with it where it has an upgrade. */
const label = (key: CardKey, tier: number): string => cardLabel({ name: CARDS[key].name, tierMark: { word: null, plus: tier } });
/** The names of what gives a side of a thing, each once: the cards as they lie in the deck, then the fittings, then the riders. */
function givers(need: Need, side: Side, has: Holds): readonly string[] {
  return [...new Set([
    ...has.cards.flatMap((c) => (part(need, c.key, c.tier).gives.has(side) ? [label(c.key, c.tier)] : [])),
    ...has.fittings.flatMap((k) => (givesOf(need, FITTINGS[k].rules).has(side) ? [FITTINGS[k].name] : [])),
    ...has.riders.flatMap(({ name, rules }) => (givesOf(need, rules).has(side) ? [name] : [])),
  ])];
}

/**
 * A card's sign for a thing it works with. Lit: `makes` and `uses`, the names in the deck of what makes it and what uses it,
 * where the card works with those. Dark: `lacks`, the side the deck has nothing of, on a card that does little without it.
 */
export type NeedSign = { readonly need: Need } & ({ readonly lit: true; readonly makes: readonly string[]; readonly uses: readonly string[] } | { readonly lit: false; readonly lacks: Side });

/** The signs of a card offered to a run that holds this. */
export function signsOf(offered: CardAt, has: Holds): readonly NeedSign[] {
  const key = offered.card;
  if (!isCard(key)) return [];
  return NEEDS.flatMap((need): NeedSign[] => {
    const { gives, waits, alone } = part(need, key, offered.tier);
    const by = (side: Side): readonly string[] => givers(need, side, has);
    const lacks = waits.find((sides) => sides.every((s) => by(s).length === 0));
    if (lacks !== undefined) return alone ? [] : [{ need, lit: false, lacks: lacks[0]! }];
    // What brings a thing that is good by itself pairs with what waits for it, and says nothing where nothing does.
    // One that makes what it uses waits for nothing, and works with either side.
    const sides = new Set<Side>(waits.length > 0 ? waits.flat() : gives.has("makes") ? (gives.has("uses") ? ["makes", "uses"] : ["uses"]) : []);
    const [makes, uses] = [sides.has("makes") ? by("makes") : [], sides.has("spends") ? by("spends") : sides.has("uses") ? by("uses") : []];
    return makes.length + uses.length === 0 ? [] : [{ need, lit: true, makes, uses }];
  });
}

/** Whether a card is of little use to a run for what the run has none of: a sign of it is dark. */
export const lacksSome = (offered: CardAt, has: Holds): boolean => signsOf(offered, has).some((s) => !s.lit);
