// What the test player does everywhere but in a fight and on the chart: it weighs what lies before it in points of
// blood, by the same worths the content is measured by, and takes the most.

import { book, tongue } from "../content/index.ts";
import { type Maker, makerOf } from "../content/parts/peoples.ts";
import { looks, saves } from "../content/worths.ts";
import { choicesOf } from "../rules/about.ts";
import { asked, eatOf, freeRacks, furtherable, grafted, healOf, homeFor, joinedParts, liftOf, lookOf, pickable, rulesOf } from "../rules/reckon.ts";
import { strongest } from "../rules/run-verbs.ts";
import { shownAt } from "../rules/stock.ts";
import type { Act, Card, CardInDeck, CardOffer, RunState, Shown, Way } from "../rules/types.ts";

/**
 * What the player holds dear, in points of blood. `day`: a quarter of the city gone dark. `part`: what a
 * point of blood that a part saves in a measured fight (content/worths.ts) is worth to her in a fight of the run. `container`: one in port or on a
 * wreck. `crate`: one in a fight, which is what whoever fights for her must gain by throwing it: more than a few points
 * when she means to bring them to the last stop, where each is a light. `taste`: she knows what every part has been
 * measured to save, as somebody does after many runs, or goes by its grip and how rare it is, as somebody new does.
 */
export type Habits = { readonly day: number; readonly container: number; readonly part: number; readonly crate: number; readonly taste: "known" | "looks"; /** She goes for a deck of these parts and people: the first of each part is worth so much more to her, a second of it half of that, and one of these people as much as two others (asked for so by the lead, 2026-12-27: a chain of hands). */ readonly wants?: readonly string[]; /** She takes the weapons of this people only, and what is her own or the city's: each of the three has to be a way to win (asked for so, 2026-12-26). */ readonly only?: Maker; /** Somebody else's mind, in the place of both tastes (genre.ts): blood a fight that a part saves, what a person is worth, and what a part is missed when one has to go. */ readonly judge?: { readonly part: (s: RunState, c: Pick<CardInDeck, "id" | "way"> & { readonly uid?: string }) => number; readonly person: (s: RunState, id: string) => number; readonly missed: (s: Pick<RunState, "deck">, c: CardInDeck) => number } };
export const HABITS: Habits = { day: 14, container: 16, part: 1.5, crate: 8, taste: "known" };

const dear = (s: RunState): number => (s.blood < s.bloodMax * 0.35 ? 1.8 : s.blood < s.bloodMax * 0.6 ? 1.2 : 0.8);
const bloodWorth = (s: RunState, n: number): number => Math.min(n, s.bloodMax - s.blood) * dear(s);
const ahead = (s: RunState): number => (4 - s.act) / 3;

/** Fights she usually has in each act, and stops. */
const USUAL = { fights: [3.8, 3.1, 2.5], stops: 8, /** Containers she keeps to throw, and those a port finds a use for beyond them. */ keeps: 4, spends: 5 };
/** Blood in a fight that a part worth sailing to a port for saves her. */
const GOOD_PART = 1.2;
const mid = ([lo, hi]: readonly [number, number]): number => (lo + hi) / 2;
const fightsLeft = (s: RunState): number => USUAL.fights.reduce((sum, n, i) => sum + (i + 1 < s.act ? 0 : i + 1 > s.act ? n : n * Math.max(0.3, 1 - (s.been.length - 1) / USUAL.stops)), 0);
/**
 * What one card more in the deck saves her in a fight, whatever it is: with a small deck she is glad of it, with a large
 * one she would sooner have a Palm of hers again. (Measured: 1.1 in act 1, -1.1 in acts 2 and 3, by which she has about ten.)
 */
const roomFor = (s: RunState): number => 1 - 1.7 * Math.min(1, grafted(s) / 10);
/** A second copy of a part saves her less than the first, and so on. (Measured for the Shutter Trap: 1.9, 0.9, 0.7.) */
const AGAIN = 0.3;
/**
 * Parts of which the second is worth much less than the first: how much less, from the second on. (Asked for so, 2026-12-24.
 * Measured in whole decks, the first, second, third and fourth copy: Parting Blow 4.3, 0.0, 0.9, 0.5; Good Riddance 2.9, 1.1,
 * 1.7, 1.5; Twin Lance beside four Parting Blows nothing, and alone as good as they are.) Those of one `kin` do the same work,
 * so each is one more copy of the other: a deck has the one or the other, and two captains need not end with the same.
 */
const SECOND: Readonly<Record<string, { readonly kin: string; readonly less: number }>> = {
  sorryGun: { kin: "parting", less: 3.5 },
  looseOne: { kin: "parting", less: 3.5 },
  goodRiddance: { kin: "riddance", less: 1.5 },
};
/** What a copy is worth less for those like it that the deck has already. */
function again(s: Pick<RunState, "deck">, c: Pick<CardInDeck, "id"> & { readonly uid?: string }): number {
  if (book.cards[c.id]?.rarity === "starter") return 0;
  const second = SECOND[c.id];
  const has = s.deck.filter((x) => x.uid !== c.uid && (second ? SECOND[x.id]?.kin === second.kin : x.id === c.id)).length;
  return second ? (has > 0 ? second.less : 0) : AGAIN * has;
}
/** What having a part is worth to her for the rest of the run. */
/** Blood in a fight that a part she goes for saves her beyond what it was measured to save. */
const WANTED = 4;
const wanted = (s: RunState, c: { readonly id: string; readonly uid?: string }, h: Habits): number => (h.wants?.includes(c.id) !== true ? 0 : s.deck.some((x) => x.uid !== c.uid && x.id === c.id) ? WANTED / 2 : WANTED) * h.part * fightsLeft(s);
const having = (s: RunState, c: Pick<CardInDeck, "id" | "way"> & { readonly uid?: string }, h: Habits): number => wanted(s, c, h) + (h.judge !== undefined ? h.judge.part(s, c) * h.part : h.taste === "known" ? (saves(c.id, c.way) + roomFor(s) - again(s, c)) * h.part : looks(c.id, c.way) / (1 + grafted(s) / 8)) * fightsLeft(s);
/**
 * What one container more is worth to her when she has so many. The first few are what she throws, and a light each at the
 * end; those beyond them wait for a port, and while one may come they are worth what they buy there.
 */
function boxWorth(s: RunState, has: number, h: Habits): number {
  if (has < USUAL.keeps) return h.container;
  const near = s.chart.stops.some((x) => x.kind === "port" && !s.been.includes(x.id));
  const share = has >= USUAL.keeps + USUAL.spends ? 0 : near ? 1 : s.act < book.numbers.acts ? 0.6 : 0;
  return Math.max(h.container * 0.4, (share * GOOD_PART * h.part * fightsLeft(s)) / mid(book.numbers.port.part.common));
}
/** What paying so many costs her: of what she has, those she would miss least first. */
const priceOf = (s: RunState, n: number, h: Habits): number => Array.from({ length: n }, (_, i) => boxWorth({ ...s, been: s.chart.stops.map((x) => x.id) }, s.containers - 1 - i, h)).reduce((a, b) => a + b, 0);
/** What she would miss least, of all that could make room for a part. */
function leastMissed(s: RunState, h: Habits): { key: string; worth: number } {
  const parts = joinedParts(s).map((c) => ({ key: `over:${c.uid}`, worth: having(s, c, h) }));
  return [...(s.containers > 0 ? [{ key: "over:container", worth: boxWorth(s, s.containers - 1, h) }] : []), ...parts].sort((a, b) => a.worth - b.worth)[0] as { key: string; worth: number };
}
/** What a part on offer is worth to her, less what goes overboard for it. */
const partWorth = (s: RunState, c: CardOffer, h: Habits): number => (h.only !== undefined && (makerOf(c.id) ?? h.only) !== h.only ? -99 : 0) + having(s, c, h) - (freeRacks(s) > 0 ? 0 : leastMissed(s, h).worth);
const bestPart = (s: RunState, cards: readonly CardOffer[], h: Habits): { card: CardOffer; worth: number } | null =>
  cards.map((card) => ({ card, worth: partWorth(s, card, h) })).sort((a, b) => b.worth - a.worth)[0] ?? null;

/** What the best of the parts she would be shown is worth to her on average, or nothing when it is worth less: she may take none. */
function grownWorth(s: RunState, h: Habits): number {
  const { weight, rules } = book.numbers;
  const all = shownAt(book, "quiet", "grown", null).map((id) => {
    const { rarity, ways } = book.cards[id] as Card, own = ways === null ? { level: 0, way: null } as const : { level: 1, way: "own" } as const;
    return { w: weight[rarity as Shown], worth: partWorth(s, { id, ...own }, h) };
  }).sort((a, b) => a.worth - b.worth);
  const sum = all.reduce((n, x) => n + x.w, 0);
  let below = 0, mean = 0;
  for (const { w, worth } of all) { const was = below; below += w / sum; mean += Math.max(0, worth) * (below ** rules.grown - was ** rules.grown); }
  return mean;
}

/** Whether somebody aboard gives a second one of each part that grows further. */
const twins = (s: RunState): boolean => s.people.some((p) => book.people[p.id]?.run?.when?.some((w) => w.on === "furthered" && w.does.some((u) => u.v === "twin")));
/** The part that gains most by growing further, and which way. A second one that comes of it is a part like any other: a good one is a gift, a poor one is in the way. */
function bestFurther(s: RunState, h: Habits, among: readonly CardInDeck[] = furtherable(book, s)): { uid: string; way: Way; worth: number } | null {
  const again = twins(s);
  // A Paired Palm for every two she has: one more finds no other for it.
  const palms = s.deck.filter((c) => c.id === "palm"), full = palms.filter(isPaired).length >= Math.floor(palms.length / 2);
  return among.flatMap((c) => (["own", "metal"] as const).filter((way) => way !== c.way && !(full && c.id === "palm" && way === "own")).map((way) => ({ uid: c.uid, way, worth: having(s, { ...c, way }, h) - having(s, c, h) + (again ? partWorth(s, { id: c.id, level: c.level, way: c.way }, h) : 0) }))).sort((a, b) => b.worth - a.worth)[0] ?? null;
}
/** What a Suture is missed more than its number says, and a plain Palm when a Paired one needs it for its pair. */
const MISSED = { seam: 0.5, palm: 1 } as const;
const isPaired = (c: CardInDeck): boolean => c.id === "palm" && (c.way === "own" || c.both === true);
/** Who goes home first: a Palm before a Suture, unless a Paired one would be left without its other. */
export function worst(s: Pick<RunState, "deck">, h: Habits): CardInDeck {
  const { judge } = h;
  if (judge !== undefined) { const by = new Map(s.deck.map((c) => [c, judge.missed(s, c)])); return [...s.deck].sort((a, b) => (by.get(a) as number) - (by.get(b) as number))[0] as CardInDeck; }
  const of = h.taste === "known" ? saves : looks;
  const palms = s.deck.filter((c) => c.id === "palm"), paired = palms.some(isPaired) && palms.length <= 2 * palms.filter(isPaired).length;
  const missed = (c: CardInDeck): number => of(c.id, c.way) + (c.way !== null ? 0 : c.id === "seam" ? MISSED.seam : c.id === "palm" && paired ? MISSED.palm : 0);
  return [...s.deck].sort((a, b) => missed(a) - missed(b))[0] as CardInDeck;
}
const personWorth = (s: RunState, id: string, h: Habits): number => (h.judge === undefined ? tongue.personWorth(id) * (h.wants?.includes(id) === true ? 2 : 1) : h.judge.person(s, id)) * ahead(s);

/** Who of those that ask does most for her; null when each would do more harm than good. */
const bestPerson = (s: RunState, who: readonly string[], h: Habits, least = 0): string | null => who.map((id) => ({ id, worth: personWorth(s, id, h) })).filter((x) => x.worth >= least).sort((a, b) => b.worth - a.worth)[0]?.id ?? null;

const has = (legal: readonly Act[], key: string): boolean => legal.some((a) => a.key === key);

/** The key of the next act, on any page but a fight and the chart. */
export function choose(s: RunState, legal: readonly Act[], h: Habits): string {
  const rules = rulesOf(book, s);
  const [ask] = s.asks;
  if (ask) {
    switch (ask.ask) {
      case "wrecks": {
        const i = ask.wrecks.findIndex((w) => w.fate === null);
        const part = bestPart(s, ask.wrecks[i]?.parts ?? [], h);
        const ways = [
          { key: `graft:${i}:${part?.card.id}`, worth: part?.worth ?? Number.NEGATIVE_INFINITY },
          { key: `eat:${i}`, worth: bloodWorth(s, eatOf(book, s)) },
          { key: `strip:${i}`, worth: Math.min(rules.strip, freeRacks(s)) * boxWorth(s, s.containers, h) },
        ];
        return (ways.filter((w) => has(legal, w.key)).sort((a, b) => b.worth - a.worth)[0] as { key: string }).key;
      }
      case "aboard": {
        // In a port she has weighed the price before she asked.
        const who = bestPerson(s, ask.who, h, has(legal, "nobody") ? 0 : Number.NEGATIVE_INFINITY);
        return who === null ? "nobody" : `yes:${who}`;
      }
      case "arm": return `arm:${[...ask.kinds].sort((a, b) => personWorth(s, b, h) - personWorth(s, a, h))[0]}`;
      case "parts": {
        const part = bestPart(s, ask.cards, h);
        return part && part.worth > 0 && has(legal, `take:${part.card.id}`) ? `take:${part.card.id}` : "none";
      }
      case "room": return leastMissed(s, h).key;
      case "further": {
        const best = bestFurther(s, h, pickable(book, s, ask));
        if (!best) return "back";
        return ask.uid === best.uid && ask.fuses !== true ? `way:${best.way}` : `pick:${best.uid}`;
      }
      // Where the grip of the hand that goes is what is paid for, the strongest goes, and else the one she can do without.
      case "home": return `home:${(ask.then.some((u) => u.v === "wins") ? strongest(s.deck, tongue) as CardInDeck : worst({ deck: s.deck.filter((c) => c.uid !== ask.into) }, h)).uid}`;
    }
  }
  const { place } = s;
  switch (place.at) {
    case "port": {
      const leaves = homeFor(book, s);
      // For nothing she thins her deck; for containers only if she would rather be rid of that part than have them.
      if (has(legal, "home") && (leaves === 0 ? s.deck.length > 8 : -having(s, worst(s, h), h) > priceOf(s, leaves, h))) return "home";
      const deals = place.deals.map((d, i) => {
        const price = asked(rules, d);
        const { goods } = d;
        const worth = goods.kind === "part" ? partWorth({ ...s, containers: s.containers - price }, goods.card, h) + 4 : goods.kind === "person" ? personWorth(s, goods.id, h) : goods.kind === "surgery" ? (bestFurther(s, h)?.worth ?? 0) : bloodWorth(s, goods.n);
        return { key: `deal:${i}`, worth: worth - priceOf(s, price, h) };
      });
      const best = deals.filter((d) => has(legal, d.key)).sort((a, b) => b.worth - a.worth)[0];
      return best && best.worth > 0 ? best.key : "leave";
    }
    case "quiet": {
      const cost = (place.done + 1) * h.day;
      const ways = [
        { key: "heal", worth: bloodWorth(s, healOf(book, s)) },
        { key: "further", worth: bestFurther(s, h)?.worth ?? 0 },
        { key: "grow", worth: grownWorth(s, h) },
      ].filter((w) => has(legal, w.key)).sort((a, b) => b.worth - a.worth);
      return ways[0] && ways[0].worth > cost ? ways[0].key : "leave";
    }
    case "graveyard": {
      const { hands } = liftOf(s, place.things);
      const worths = place.things.map((t) => (t.card ? partWorth(s, t.card, h) + 4 : t.salvage === null ? 0 : tongue.worth(book.salvage[t.salvage]?.does ?? [], lookOf(book, s))));
      let best = { set: 0, worth: 0 };
      for (let set = 1; set < 1 << place.things.length; set++) {
        const inSet = place.things.filter((_, i) => set & (1 << i));
        if (inSet.reduce((n, t) => n + t.hands, 0) > hands) continue;
        const worth = worths.reduce((n, w, i) => n + (set & (1 << i) ? w : 0), 0);
        if (worth > best.worth) best = { set, worth };
      }
      const down = place.things.findIndex((t, i) => t.lifted && !(best.set & (1 << i)));
      if (down >= 0) return `down:${down}`;
      const up = place.things.findIndex((t, i) => !t.lifted && best.set & (1 << i));
      return up >= 0 ? `lift:${up}` : "done";
    }
    case "signal": {
      const at = lookOf(book, s);
      const best = choicesOf(book.signals[place.id], place.about).map((c) => ({ key: `choose:${c.id}`, worth: tongue.worth([...c.price, ...c.gain], at) })).filter((c) => has(legal, c.key)).sort((a, b) => b.worth - a.worth)[0];
      return best && (best.worth > 0 || !has(legal, "leave")) ? best.key : "leave";
    }
    case "seam":
    case "arrival": return "on";
    default: throw new Error(`no choice to make at "${place.at}"`);
  }
}
