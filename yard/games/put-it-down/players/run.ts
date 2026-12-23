// The two players of a whole run (loops/heads.ts). `looks` has done the lesson and nothing more: he takes what looks big. `knows` plays whole
// turns, and between the floors he weighs keys, rungs and minutes against each other in one coin, rungs. A person lies between the two.
// `pnpm yard heads --game put-it-down`, or `node packages/run/bin/runs.ts --game put-it-down` for who stopped them.

import type { Act, CardInDeck, RunState } from "../../../packages/run/src/index.ts";
import { type Mine, TURN_MINUTES, book, game } from "../content/index.ts";
import { type Fight, broken } from "../fight/beam.ts";
import { CARDS } from "../fight/cards.ts";
import { door } from "../fight/door.ts";
import { ahead } from "./fights.ts";
import { TUNED, WORTH } from "./worth.ts";

type S = RunState<Mine>;
type Player = (s: S) => string;

/** A roll of his own, 0 to 1. */
function dice(seed: number): () => number {
  let a = (seed * 7919) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const most = <T>(from: readonly T[], worth: (x: T) => number): T => from.reduce((a, b) => (worth(b) > worth(a) ? b : a));

// ---------------------------------------------------------------------------
// He who looks.

/** What the page shows him at a glance: the numbers over their heads, the rungs that go red, and that an end hangs low. */
function glance(f: Fight): number {
  if (door.over(f) === "won") return 1000;
  if (f.down !== null) return -1000;
  const low = Math.min(f.h[0] - f.floor[0], f.h[1] - f.floor[1]);
  return -f.who.reduce((n, w) => n + w.want, 0) - 9 * broken(f) + 3 * Math.min(4, low) + (f.h[0] + f.h[1]);
}
/** One act at a time: whatever makes the best show of it, as near as he can tell, until nothing does. */
function looksFight(d: () => number): (f: Fight) => string {
  let did = 0;
  return (f) => {
    const shown = glance(door.forecast(f));
    let best = { key: "end", worth: shown + 4 };
    if (did < 14)
      for (const a of door.legal(f)) {
        if (a.kind === "end") continue;
        const g = door.step(f, a).state;
        // He is out by some either way, and never by so much that he overlooks an end on the floor.
        const worth = (door.over(g) === null ? glance(door.forecast(g)) : glance(g)) + (d() - 0.5) * 10;
        if (worth > best.worth) best = { key: a.key, worth };
      }
    did = best.key === "end" ? 0 : did + 1;
    return `f:${best.key}`;
  };
}
const RARE = ["common", "uncommon", "rare"];
function looksRoad(s: S, acts: readonly Act<Mine>[], d: () => number): string {
  const kind = (a: Act<Mine>): string => (a.do === "go" ? (s.chart.stops.find((x) => x.id === a.stop)?.kind ?? "") : "");
  const hurt = s.health * 2 < s.healthMax;
  return most(acts, (a) => {
    switch (a.do) {
      case "take": return 10 + 10 * RARE.indexOf(CARDS[a.card]!.rarity) + (CARDS[a.card]!.cost ?? 0) + d();
      case "hold": return 10 + d();
      case "go": return (hurt ? ["hard", "fight", "unknown", "find", "shop", "rest"] : ["rest", "fight", "hard", "unknown", "shop", "find"]).indexOf(kind(a)) + d();
      case "rest": return a.id === "down" ? (s.health <= s.healthMax - 3 ? 8 : 0) : s.gold > 90 ? 5 : 0;
      case "buy": return a.ware === "artifacts" ? 6 : s.gold > 120 ? 4 + d() : 0;
      case "choose": return 2 + d();
      case "pick": return 1 + d();
      case "leave": return 1;
      default: return 0.5;
    }
  }).key;
}

// ---------------------------------------------------------------------------
// He who knows. All he weighs is in rungs.

/** Twenty minutes at a floor where nobody is home are three rungs. */
const MINUTE = 3 / 20;
/** A key is measured on one hard floor and the lift, and serves on every floor after this one. */
const often = (left: number): number => 0.35 * left + 0.65;
const floorsLeft = (s: S): number => 13 - s.path.length;
/** What keys that belong together are worth beyond themselves. */
const kin = (id: string, deck: readonly CardInDeck[]): number => ((n) => (CARDS[id]!.build === "starter" ? 0 : 0.35 * Math.min(4, n)))(deck.filter((c) => CARDS[c.id]!.build === CARDS[id]!.build).length);
function keyWorth(s: S, id: string, level = 0): number {
  if (id === "stuck") return -2.5;
  const has = s.deck.filter((c) => c.id === id).length;
  // Each key more is drawn less often, and what is played once is wanted once.
  const again = has === 0 ? 1 : CARDS[id]!.stays ? 0.2 : 0.6;
  return ((WORTH[id] ?? 0) + (level > 0 ? (TUNED[id] ?? 0.4) : 0) + kin(id, s.deck)) * again - 0.05 * Math.max(0, s.deck.length - 14);
}
const THINGS: Readonly<Record<string, number>> = { oil: 5, cage: 2, rice: 4, webbing: 6, gloves: 7, watch: 2.5 };
/** What stands on the lid weighs the more, the more stands there. */
const thingWorth = (s: S, id: string): number => (THINGS[id] ?? 0) - (id === "cage" || id === "rice" ? s.artifacts.filter((a) => a.id === "cage" || a.id === "rice").length : 0);

/** The minutes the floors still ahead will take, and a rung is worth the more the fewer there are. */
const needs = (s: S): number => 4.5 * TURN_MINUTES * Math.max(1, 0.6 * floorsLeft(s));
const rung = (s: S): number => (s.health <= 5 ? 1.8 : s.health <= 9 ? 1.3 : s.health <= 12 ? 1 : 0.7);
/** What so many minutes are worth now: past what the floors take they buy rest, and the last of them keep people from coming home. */
const costs = (s: S, minutes: number): number => MINUTE * minutes * (s.gold - minutes >= needs(s) ? 0.6 : 1) + (s.gold - minutes <= 0 ? 0.8 * floorsLeft(s) + 1.5 : 0);
const tuneWorth = (s: S, c: CardInDeck): number => (c.level > 0 ? 0 : (TUNED[c.id] ?? 0.4) * often(floorsLeft(s)));

/** What a stop is worth on the way, and the best way on from it. */
function wayWorth(s: S, id: string, seen: Map<string, number>, row: number): number {
  const had = seen.get(id);
  if (had !== undefined) return had;
  const stop = s.chart.stops.find((x) => x.id === id)!;
  const left = 13 - row, fit = s.health;
  const here: Readonly<Record<string, number>> = {
    fight: -1.2 + 0.22 * left, hard: fit >= 12 ? 2 + 0.25 * left : fit >= 9 ? 0 : -6, find: 5, shop: s.gold > needs(s) + 30 ? 2.5 : 0.5,
    rest: Math.min(6, (s.healthMax - fit) * rung(s) * 0.6) + 1.5, unknown: 1.2, boss: 0,
  };
  const worth = (here[stop.kind] ?? 0) + (stop.next.length === 0 ? 0 : Math.max(...stop.next.map((n) => wayWorth(s, n, seen, row + 1))));
  seen.set(id, worth);
  return worth;
}

function knowsRoad(s: S, acts: readonly Act<Mine>[]): string {
  const [ask] = s.asks;
  const { place } = s;
  const seen = new Map<string, number>();
  const level = (id: string, of: readonly { readonly id: string; readonly level: number }[] | null | undefined): number => of?.find((c) => c.id === id)?.level ?? 0;
  const gone = (c: CardInDeck): number => -keyWorth(s, c.id, c.level);
  const best = (by: (c: CardInDeck) => number): number => Math.max(0, ...s.deck.map(by));
  /** What an event's price or gain comes to, by its verb. */
  const deed = (u: { readonly v: string; readonly [k: string]: unknown }): number => {
    const n = Number(u["n"] ?? 1);
    switch (u.v) {
      case "hurt": return s.health - n < 4 ? -99 : -n * rung(s);
      case "heal": return Math.min(n, s.healthMax - s.health) * rung(s);
      case "healthMax": return n * 1.6;
      case "pay": return -costs(s, n);
      case "upgrade": return n * best((c) => tuneWorth(s, c));
      case "remove": return best(gone) * often(floorsLeft(s)) + 0.5;
      case "card": return keyWorth(s, String(u["id"]));
      case "gain": return thingWorth(s, String(u["id"]));
      default: return 0;
    }
  };
  return most(acts, (a) => {
    switch (a.do) {
      case "take": return keyWorth(s, a.card, ask?.ask === "offer" ? level(a.card, ask.cards) : 0);
      case "pass": case "decline": case "leave": case "back": return 0;
      case "hold": return 1 + thingWorth(s, a.artifact);
      case "go": return wayWorth(s, a.stop, seen, s.path.length);
      case "buy": {
        const w = place.at === "shop" ? place.shelf[a.ware].find((x) => x.id === a.id) : undefined;
        const gains = a.ware === "artifacts" ? thingWorth(s, a.id) : keyWorth(s, a.id, level(a.id, place.at === "shop" ? place.shelf.cards : [])) * often(floorsLeft(s));
        return gains - costs(s, w?.price ?? 0);
      }
      case "remove": return best(gone) * often(floorsLeft(s)) - costs(s, place.at === "shop" ? (place.shelf.removal ?? 0) : 0);
      case "rest": return a.id === "down" ? Math.min(3, s.healthMax - s.health) * rung(s) * 1.4 - costs(s, 20) : best((c) => tuneWorth(s, c)) - costs(s, 30);
      case "choose": {
        const c = place.at === "event" ? book.events?.[place.id]?.choices.find((x) => x.id === a.id) : undefined;
        return [...(c?.price ?? []), ...(c?.gain ?? [])].reduce((n, u) => n + deed(u), 0);
      }
      case "pick": {
        const c = s.deck.find((x) => x.uid === a.uid)!;
        return 100 + (ask?.ask === "pick" && ask.why === "upgrade" ? tuneWorth(s, c) : ask?.ask === "pick" && ask.why === "copy" ? keyWorth(s, c.id, c.level) : gone(c));
      }
      default: return -1;
    }
  }).key;
}
/** Plays a turn he has thought out to its end, and thinks again where a draw changed it. */
function knowsFight(seed: number): (f: Fight) => string {
  const think = ahead();
  let line: readonly string[] = [], n = 0;
  return (f) => {
    const [next, ...rest] = line;
    if (next !== undefined && door.read(f, next) !== null) {
      line = rest;
      return `f:${next}`;
    }
    const all = [...think(f, seed * 31 + n++).map((a) => a.key), "end"];
    line = all.slice(1);
    return `f:${all[0]!}`;
  };
}

const player = (fight: (f: Fight) => string, road: (s: S, acts: readonly Act<Mine>[]) => string): Player => (s) =>
  s.place.at === "fight" && s.asks.length === 0 ? fight(s.place.fight as Fight) : road(s, game.rules.legal(s));

export const pilots = {
  looks: (seed: number): Player => {
    const d = dice(seed);
    return player(looksFight(d), (s, acts) => looksRoad(s, acts, d));
  },
  knows: (seed: number): Player => player(knowsFight(seed), knowsRoad),
};
