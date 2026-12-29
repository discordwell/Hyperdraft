// The yardstick everybody knows: runs of Slay the Spire, dealt into the same record as ours (pools.ts) and read the same way.
//
// WORKED OUT from its rules: pools, odds and pity, a boss's three rares, a shop's shelf, foes and events of an act (slay-the-spire.fandom.com: Card
// Rewards, Merchant, Relics, Unknown Location, Monsters, Events; slaythespire.wiki.gg: Cards, Map Locations; the port gamerpuppy/sts_lightspeed).
// COUNTED: how many of everything a run has, on 10,051 won runs of three characters out of the makers' public dump (October 2018, archive.org
// "slay-the-data"). That file keeps no shop's stock, so the deal is held against it by rewards alone: a given common, uncommon and rare stood in one
// in 83, 47 and 41 of 100 won runs of the Ironclad, and without shops this deals them in 85, 48 and 45.

import type { Counted, Met, Offer, Pool, Seen } from "./pools.ts";
import { CARD, RARITIES } from "./pools.ts";

/** The Ironclad's cards; the other three have 18 or 19, 33 to 36, 17 to 19. */
const CARDS = { common: 20, uncommon: 36, rare: 16 };
const RELICS = { common: 33, uncommon: 30, rare: 28, shop: 17 }, BOSS_RELICS = 22;
/** Counted: a won run's fights, elites, shops, events and chests; and card rewards that no fight gave (its first gift, events, relics), of which two came a run, but only 68 class cards were shown in all. */
const RUN = { fights: 15.1, elites: 4.8, shops: 4.3, events: 8.2, chests: 3.8, other: 0.8 };
/** Counted: of ten rewards seven are taken; class cards bought and cards taken out for good; the deck at the end. */
const TAKES = 0.71, BUYS = 2.7;
export const SPIRE_DECK = { first: 10, last: 29.6 };
/** Fights of an act: the easy ones it begins with, how many of them, then the others; elites; bosses. */
const FOES = [{ easy: 4, first: 3, others: 10 }, { easy: 5, first: 2, others: 8 }, { easy: 3, first: 2, others: 8 }];
const ELITES = 3, BOSSES = 3, EVENTS = 51;
/** Cards that make a thing or pay for it, without those that only carry its word: commons, uncommons, rares (docs/yard/research/reference-mechanic-share.md). */
const KINDS = { poison: [3, 4, 2], exhaust: [2, 6, 3], Strength: [2, 3, 2] } as const;

const ids = (name: string, n: number): string[] => Array.from({ length: n }, (_, i) => `${name} ${i + 1}`);
const cardsOf = Object.fromEntries(RARITIES.map((r) => [r, ids(r, CARDS[r])])) as Record<(typeof RARITIES)[number], string[]>;

export function spire(runs: number, shops = true): Counted {
  let seed = 1;
  const d = (): number => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  const one = <T>(of: readonly T[]): T => of[Math.floor(d() * of.length)]!;
  /** So many on average, a whole number each time. */
  const about = (n: number): number => Math.floor(n) + (d() < n % 1 ? 1 : 0);
  const some = (of: readonly string[], n: number): string[] => {
    const left = [...of], out: string[] = [];
    while (out.length < n && left.length > 0) out.push(left.splice(Math.floor(d() * left.length), 1)[0]!);
    return out;
  };
  const relicsLeft = (): Record<string, string[]> => Object.fromEntries(Object.entries(RELICS).map(([k, n]) => [k, some(ids(`${k} relic`, n), n)]));

  const run = (n: number): Seen => {
    const offers: Offer[] = [], met: Met[] = [], relics = relicsLeft(), bosses = some(ids("boss relic", BOSS_RELICS), BOSS_RELICS);
    let pity = -5;
    /** The rarity of one card: `rare` and `uncommon` in a hundred; a rare gets likelier with each common, and starts over with each rare. */
    const rarity = (rare: number, uncommon: number, moves: boolean): (typeof RARITIES)[number] => {
      const roll = d() * 100 + -pity, r = roll < rare ? "rare" : roll < rare + uncommon ? "uncommon" : "common";
      if (moves) pity = r === "rare" ? -5 : r === "common" ? Math.min(40, pity + 1) : pity;
      return r;
    };
    const lay = (act: number, from: Offer["from"], cards: readonly string[], takes: number): void => void offers.push({ act, from, what: CARD, ids: cards, took: some(cards, takes) });
    const cards = (k: number, roll: () => (typeof RARITIES)[number]): string[] => {
      const out: string[] = [];
      while (out.length < k) {
        const of = cardsOf[roll()], id = one(of);
        out.push(out.includes(id) ? one(of.filter((x) => !out.includes(x))) : id);
      }
      return out;
    };
    const reward = (act: number, from: Offer["from"], rare = 3, uncommon = 37): void => lay(act, from, cards(3, () => rarity(rare, uncommon, true)), d() < TAKES ? 1 : 0);
    const relic = (act: number, from: Offer["from"], kinds: readonly (readonly [string, number])[]): void => {
      const roll = d() * 100;
      let sum = 0;
      const kind = kinds.find(([, share]) => (sum += share) > roll)![0], id = relics[kind]?.pop();
      if (id !== undefined) offers.push({ act, from, what: "artifact", ids: [id], took: from === "shop" ? [] : [id] });
    };
    const events = some(ids("event", EVENTS), about(RUN.events));
    FOES.forEach(({ easy, first, others }, i) => {
      const act = i + 1, fights = about(RUN.fights / 3), elites = about(RUN.elites / 3);
      met.push(...some(ids(`easy ${act}`, easy), Math.min(first, fights)).map((id) => ({ act, what: "fight" as const, id })), ...some(ids(`fight ${act}`, others), Math.max(0, fights - first)).map((id) => ({ act, what: "fight" as const, id })));
      let last = "";
      for (let k = 0; k < elites; k++) met.push({ act, what: "hard", id: (last = one(ids(`elite ${act}`, ELITES).filter((x) => x !== last))) });
      met.push({ act, what: "boss", id: one(ids(`boss ${act}`, BOSSES)) });
      for (let k = 0; k < fights; k++) reward(act, "fight");
      for (let k = 0; k < about(RUN.other / 3); k++) reward(act, "event");
      for (let k = 0; k < elites; k++) reward(act, "hard", 10, 40), relic(act, "hard", [["common", 50], ["uncommon", 33], ["rare", 17]]);
      for (let k = 0; k < about(RUN.chests / 3); k++) relic(act, "event", [["common", 49], ["uncommon", 42], ["rare", 9]]);
      if (shops)
        for (let k = 0; k < about(RUN.shops / 3); k++) {
          // The last of the five is a power, and there is no common one.
          const four = cards(4, () => rarity(9, 37, false));
          lay(act, "shop", [...four, one(cardsOf[rarity(9, 37, false) === "rare" ? "rare" : "uncommon"].filter((x) => !four.includes(x)))], about(BUYS / RUN.shops));
          relic(act, "shop", [["common", 50], ["uncommon", 33], ["rare", 17]]), relic(act, "shop", [["common", 50], ["uncommon", 33], ["rare", 17]]), relic(act, "shop", [["shop", 100]]);
        }
      if (act < 3) {
        lay(act, "boss", some(cardsOf.rare, 3), d() < TAKES ? 1 : 0), (pity = -5);
        const three = bosses.splice(0, 3);
        offers.push({ act, from: "boss", what: "artifact", ids: three, took: three.slice(0, 1) });
      }
    });
    return { seed: n, whole: true, end: "won", stops: [17, 17, 17], offers, met: [...met, ...events.map((id) => ({ act: 1, what: "event" as const, id }))], deck: { ...SPIRE_DECK, better: 0 } };
  };
  const pool = (what: string, group: string, of: readonly string[]): Pool => ({ what, group, ids: of });
  return {
    stock: {
      title: "Slay the Spire", acts: 3, names: {}, kinds: Object.entries(KINDS).map(([name, of]) => ({ name, ids: RARITIES.flatMap((r, i) => cardsOf[r].slice(0, of[i])) })),
      pools: [...RARITIES.map((r) => pool(CARD, r, cardsOf[r])), pool("artifact", "", Object.entries(RELICS).flatMap(([k, n]) => ids(`${k} relic`, n))), pool("artifact", "from a boss", ids("boss relic", BOSS_RELICS))],
      foes: FOES.flatMap(({ easy, others }, i) => [
        { act: i + 1, what: "fight" as const, ids: [...ids(`easy ${i + 1}`, easy), ...ids(`fight ${i + 1}`, others)] },
        { act: i + 1, what: "hard" as const, ids: ids(`elite ${i + 1}`, ELITES) }, { act: i + 1, what: "boss" as const, ids: ids(`boss ${i + 1}`, BOSSES) },
      ]),
    },
    runs: Array.from({ length: runs }, (_, i) => run(i)),
  };
}
