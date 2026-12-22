// The players between the fights: the way over the chart, the draft, shops, docks and events.
//
//   careful  sails and buys what is worth most to a ship with this hull and purse, by the worth the verbs give.
//   owner    the game's owner, by the count of what he did in games before this one: tunes up instead of repairing,
//            takes the hard fight when an easier road is open, takes every trap's gift, and takes what the build wants.

import { book, tongue } from "../content/index.ts";
import { ahead, stopOf } from "../rules/chart.ts";
import { loose } from "../rules/dice.ts";
import { asked, berthsOf, lookOf, rulesOf } from "../rules/reckon.ts";
import type { Act, Ask, Rank, RunState, Stop, Use } from "../rules/types.ts";

export type Habits = "careful" | "owner";

/** What the owner did where he could do otherwise: 94 of 114 rests went to a card, 93 of 108 open hard fights were taken. */
export const OWNER = { tunesUp: 94 / 114, takesHard: 93 / 108 } as const;
/** The share of the hull under which he does repair, and under which he does go round a hard fight: set so that he comes out near those counts. */
const REPAIRS = 0.24;
const GOES_ROUND = 0.32;
/** What a card of the build is worth to him over one that is not, in points of hull. */
const BUILD = 9;
/** How far his first guess at a card or a souvenir can be off, either way: nobody knows the pool on a first run. */
const GUESS = 7;

const GOLD = 1 / 3;
/** What the careful one expects a fight to cost, by act: measured on its own runs. */
const COST: Readonly<Record<Rank, readonly number[]>> = { fight: [8, 11, 13], hard: [16, 22, 24], boss: [22, 28, 0] };
/** How much worse a fight can go than it is expected to. */
const BAD = 1.8;

const best = <T>(from: readonly T[], worth: (x: T) => number): T => from.reduce((a, b) => (worth(b) > worth(a) ? b : a));

// ---------------------------------------------------------------------------
// The way: every path to the boss, weighed by what its stops give to a ship with this hull and purse.

function wayOn(s: RunState, habits: Habits): Stop {
  let open = ahead(s.chart, s.path);
  const act = s.act - 1;
  const late = (4 - s.act) / 3;
  const bold = habits === "owner";
  const hard = bold ? open.find((x) => x.kind === "hard") : undefined;
  if (hard && s.hull >= s.hullMax * GOES_ROUND) return hard;
  if (hard && open.length > 1) open = open.filter((x) => x !== hard);
  const weigh = (stop: Stop, hull: number, gold: number): number => {
    let worth = 0;
    const { kind } = stop;
    if (kind === "fight" || kind === "hard") {
      const cost = COST[kind][act] as number;
      // The bad case must leave the ship afloat, or the way is no way.
      const danger = Math.max(0, cost * BAD - (hull - 8));
      worth += kind === "hard" ? 26 + 40 * late : 12;
      worth -= bold ? cost * 0.3 : cost + danger * 6;
      hull = Math.max(1, hull - cost);
      gold += kind === "hard" ? 31 : 15;
    } else if (kind === "shop") {
      worth += Math.min(gold, 240) * GOLD * 0.75;
      gold = Math.max(0, gold - 200);
    } else if (kind === "dock") {
      const mend = Math.min(s.hullMax - hull, s.hullMax * 0.3);
      worth += Math.max(mend * (hull < s.hullMax * 0.5 ? 1.6 : 1), 16);
      if (mend > 16) hull += mend;
    } else if (kind === "unknown") worth += 14;
    else if (kind === "boss") return worth - Math.max(0, (COST.boss[act] as number) * BAD - hull) * (bold ? 0 : 3);
    return worth + Math.max(...stop.next.map((id) => weigh(stopOf(s.chart, id), hull, gold)));
  };
  return best(open, (stop) => weigh(stop, s.hull, s.gold));
}

// ---------------------------------------------------------------------------
// The deck.

const buildOf = (id: string): string => book.cards[id]?.build ?? "";
const drafted = (id: string): boolean => !["starter", "curse"].includes(buildOf(id));

/** The build most of the drafted cards belong to; null before there are two of one. */
export function buildHeld(s: RunState): string | null {
  const held = new Map<string, number>();
  for (const c of s.deck) if (drafted(c.id)) held.set(buildOf(c.id), (held.get(buildOf(c.id)) ?? 0) + 1);
  const [top] = [...held].sort((a, b) => b[1] - a[1]);
  return top && top[1] >= 2 ? top[0] : null;
}

/** What a card adds to the deck: how much better it is than the deck's middling card, over the turns still to come. */
/** What the owner makes of a card or a souvenir this run, over what it is worth: the same all run, another next run. */
const fancy = (s: RunState, id: string): number => (loose(s.dice.seed ^ [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) | 0, 7))() * 2 - 1) * GUESS;

function cardGain(s: RunState, id: string, level: number, habits: Habits): number {
  const at = lookOf(s);
  const mean = s.deck.reduce((n, c) => n + tongue.cardWorth(c.id, c.level, at), 0) / s.deck.length;
  const wanted = habits === "owner" && drafted(id) ? fancy(s, id) + (buildOf(id) === buildHeld(s) ? BUILD : 0) : 0;
  return (tongue.cardWorth(id, level, at) + wanted - mean - s.deck.length * 0.06) * 3;
}

/** What taking the deck's worst card out gives: how far it is under the middling one. */
const removeGain = (s: RunState): number => Math.max(...s.deck.map((c) => -cardGain(s, c.id, c.level, "careful")));

/** The deck's card to say a verb on. */
function cardFor(s: RunState, ask: Extract<Ask, { ask: "pick" }>, uids: readonly string[], habits: Habits): string {
  const at = lookOf(s);
  const build = habits === "owner" ? buildHeld(s) : null;
  const worth = (uid: string, up = 0): number => {
    const c = s.deck.find((x) => x.uid === uid) as RunState["deck"][number];
    return tongue.cardWorth(c.id, c.level + up, at) + (build !== null && buildOf(c.id) === build ? BUILD : 0);
  };
  if (ask.why === "remove") return best(uids, (u) => -worth(u));
  if (ask.why === "copy") return best(uids, (u) => worth(u));
  return best(uids, (u) => worth(u, 1) - worth(u) + 0.2 * worth(u));
}

// ---------------------------------------------------------------------------
// Every page but a fight's.

export function choose(s: RunState, acts: readonly Act[], habits: Habits): string {
  const at = lookOf(s);
  const owner = habits === "owner";
  const souvenir = (id: string): number => tongue.artifactWorth(id, at) + (owner ? 3 * fancy(s, id) : 0);
  const [ask] = s.asks;
  if (ask?.ask === "offer") {
    if (ask.cards) {
      const card = best(ask.cards, (c) => cardGain(s, c.id, c.level, habits));
      const pays = ask.pass ? ask.pass.gold * GOLD + Math.min(ask.pass.hull, s.hullMax - s.hull) : 0;
      return cardGain(s, card.id, card.level, habits) > pays ? `card:${card.id}` : "pass";
    }
    const id = best(ask.artifacts ?? [], (a) => souvenir(a));
    return owner || tongue.artifactWorth(id, at) > 0 ? `artifact:${id}` : "decline";
  }
  if (ask) return `pick:${cardFor(s, ask, acts.flatMap((a) => (a.do === "pick" ? [a.uid] : [])), habits)}`;

  const { place } = s;
  if (place.at === "chart") return `sail:${wayOn(s, habits).id}`;
  if (place.at === "seam") return "on";

  // A shop, a dock or an event: what is worth more than it costs, the most of it first.
  const rules = rulesOf(book, s);
  // Gold is worth less the fewer shops are left to spend it in.
  const cost = (price: number): number => (asked(rules, price) * GOLD * (4 - s.act)) / 3;
  const mends = (does: readonly Use[]): boolean => does.some((u) => u.v === "repair" || u.v === "heal");
  const gain = (a: Act): number => {
    if (a.do === "remove") return removeGain(s) - cost(place.at === "shop" ? (place.shelf.removal ?? 0) : 0);
    if (a.do === "buy" && place.at === "shop") {
      const ware = place.shelf[a.ware].find((w) => w.id === a.id) as { id: string; price: number; level?: number };
      const worth = a.ware === "cards" ? cardGain(s, ware.id, ware.level ?? 0, habits) * 1.6 : a.ware === "artifacts" ? souvenir(ware.id) : tongue.worth(book.odd[ware.id]?.does ?? [], at);
      return worth - cost(ware.price);
    }
    if (a.do === "berth") {
      const does = berthsOf(book, s).find((b) => b.id === a.id)?.does ?? [];
      return tongue.worth(does, at) + (owner && mends(does) === s.hull < s.hullMax * REPAIRS ? 200 : 0);
    }
    if (a.do === "choose" && place.at === "event") {
      const c = book.events[place.id]?.choices.find((x) => x.id === a.id);
      if (!c) return -1;
      // The gift is what he looks at; the price is for later.
      return owner ? 1 + tongue.worth(c.gain, at) : tongue.worth(c.price, at) + tongue.worth(c.gain, at);
    }
    return 0;
  };
  return best(acts, gain).key;
}

