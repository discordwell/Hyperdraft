// The two players of a whole run (loops/heads.ts). `looks` is a newcomer: he goes by what the page shows. `knows` plays whole turns, and
// between the floors he weighs keys, rungs and minutes against each other in one coin, rungs. A person lies between the two.
// `pnpm yard heads --game put-it-down`, or `node packages/run/bin/runs.ts --game put-it-down` for who stopped them.

import type { Act, CardInDeck, RunState } from "../../../packages/run/src/index.ts";
import { type Mine, TURN_MINUTES, book, floorsUp, game } from "../content/index.ts";
import type { Count, Fight } from "../fight/beam.ts";
import { CARDS } from "../fight/cards.ts";
import { door, makes } from "../fight/door.ts";
import { ahead, dice, near, newcomer } from "./fights.ts";
import { novice, road } from "./genre.ts";
import { TUNED, WORTH } from "./worth.ts";

type S = RunState<Mine>;
type Player = (s: S) => string;

const most = <T>(from: readonly T[], worth: (x: T) => number): T => from.reduce((a, b) => (worth(b) > worth(a) ? b : a));

/**
 * Plays a turn that was thought out to its end, and thinks again where a draw changed it, or where another floor has begun: what was left of the line that won the
 * last one was its END TURN, and he began every fight after such a one by ending his first turn unplayed (found 12-24; whole runs counted before that say too little).
 */
function inTurn(think: (f: Fight) => readonly string[]): (f: Fight, floor: number) => string {
  let line: readonly string[] = [], on = -1;
  return (f, floor) => {
    if (floor !== on) line = [], on = floor;
    const [next] = line;
    const all = next !== undefined && door.read(f, next) !== null ? line : [...think(f), "end"];
    line = all.slice(1);
    return `f:${all[0]!}`;
  };
}

// ---------------------------------------------------------------------------
// He who looks: his fights are `newcomer` in fights.ts. Between them he takes a key nearly every time, the one that looks biggest, and sits down when he is under half.

const PASSES = 0.1;
const RARE = ["common", "uncommon", "rare"];
function looksRoad(s: S, acts: readonly Act<Mine>[], d: () => number): string {
  const kind = (a: Act<Mine>): string => (a.do === "go" ? (s.chart.stops.find((x) => x.id === a.stop)?.kind ?? "") : "");
  const hurt = s.health * 2 < s.healthMax;
  return most(acts, (a) => {
    switch (a.do) {
      case "pass": return d() < PASSES ? 99 : 0;
      case "take": return 10 + 10 * RARE.indexOf(CARDS[a.card]!.rarity) + (CARDS[a.card]!.cost ?? 0) + d();
      case "hold": return 10 + d();
      case "go": return (hurt ? ["hard", "fight", "unknown", "find", "shop", "rest"] : ["rest", "fight", "hard", "unknown", "shop", "find"]).indexOf(kind(a)) + d();
      case "rest": return a.id === "cake" ? 9 : a.id === "breath" ? (s.health < s.healthMax ? 9 : 0) : a.id === "down" ? (s.health * 4 < s.healthMax * 3 ? 8 : 0) : s.gold > 90 ? 5 : 0;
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
/** A key is measured on two hard floors and the lift, and serves on every floor after this one. */
const often = (left: number): number => 0.35 * left + 0.65;
const floorsLeft = (s: S): number => 13 - s.path.length;
/** How many keys of that way the deck has. */
const ofWay = (s: S, build: string): number => s.deck.filter((c) => CARDS[c.id]!.build === build).length;
/** What each key of its way that lies in the deck already adds to one, up to four of them. By count 59 runs of 100 are won with 0, 64 with 0.3 and 66 with 0.6 (12-24), which is within what luck does: no more than this is shown. */
const BOUND = 0.3;
/** What pays for a way counts the keys of the deck: which it counts, and how many of them the run's first ten and one more hold. */
const PAYS: Readonly<Record<string, readonly [Count, number]>> = { rock: ["swing", 2], longway: ["crate", 2], tune: ["music", 1], worn: ["rung", 1] };
/** What each key that is counted so adds, in rungs. */
const COUNTED = 0.4;
/** What a key is worth to a deck. */
function keyWorth(s: S, id: string, level = 0): number {
  if (id === "stuck") return -2.5;
  const has = s.deck.filter((c) => c.id === id).length;
  // Each key more is drawn less often, and what is played once is wanted once.
  const again = has === 0 ? 1 : CARDS[id]!.stays ? 0.2 : 0.6;
  // Half of what was measured is luck, and in a deck that has grown already one more takes less from the rest.
  const { build } = CARDS[id]!;
  const pays = PAYS[id], bound = COUNTED * (pays !== undefined ? s.deck.filter((c) => c.id !== id && makes(c.id, c.level).includes(pays[0])).length - pays[1] : makes(id, level).filter((c) => s.deck.some((x) => PAYS[x.id]?.[0] === c)).length);
  return (bound + 0.6 * (WORTH[id] ?? 0) + 0.6 + (level > 0 ? (TUNED[id] ?? 0.6) : 0) + (build === "starter" ? 0 : BOUND * Math.min(4, ofWay(s, build)))) * again - 0.05 * Math.max(0, s.deck.length - 14);
}
/** The last three by what they win whole runs from the first floor on, beside the webbing (12-28). What one saves on a hard floor with the first ten (`fights.ts 24 plain near party,night,lift 10 oil`, where half a rung is luck), over the four floors or so it serves. Rice and the watch do nothing in a fight: these two are reckoned. */
const THINGS: Readonly<Record<string, number>> = { oil: 6.4, webbing: 5.6, skate: 5.2, gloves: 3.2, bowl: 1.6, truck: 4, sewing: 0.8, rice: 0, cake: 0, thermos: 5, watch: 2.5, chair: 3, stand: 3.2, cushion: 2.8 };
/** The way that a thing ties together: with none of its keys the birdcage and the ladder do nothing. */
const TIES: Readonly<Record<string, string>> = { truck: "crates", cage: "music", ladder: "low" };
const thingWorth = (s: S, id: string): number => (THINGS[id] ?? 0) + (TIES[id] === undefined ? 0 : Math.min(4, ofWay(s, TIES[id]!)));

/** The minutes the floors still ahead will take, and a rung is worth the more the fewer there are. */
const needs = (s: S): number => 4.5 * TURN_MINUTES * Math.max(1, 0.6 * floorsLeft(s));
const rung = (s: S): number => (s.health <= 5 ? 1.8 : s.health <= 9 ? 1.3 : s.health <= 12 ? 1 : 0.7);
/** What so many minutes are worth now: past what the floors take they buy rest, and the last of them keep people from coming home. */
const costs = (s: S, minutes: number): number => MINUTE * minutes * (s.gold - minutes >= needs(s) ? 0.6 : 1) + (s.gold - minutes <= 0 ? 0.8 * floorsLeft(s) + 1.5 : 0);
const tuneWorth = (s: S, c: CardInDeck): number => (c.level > 0 ? 0 : (TUNED[c.id] ?? 0.6) * often(floorsLeft(s)));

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
      case "rest": return a.id === "cake" ? 20 : a.id === "down" ? Math.min(3, s.healthMax - s.health) * rung(s) * 1.4 - costs(s, 20) : best((c) => tuneWorth(s, c)) - costs(s, 30);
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
const player = (fight: (f: Fight, floor: number) => string, road: (s: S, acts: readonly Act<Mine>[]) => string): Player => (s) =>
  s.place.at === "fight" && s.asks.length === 0 ? fight(s.place.fight as Fight, floorsUp(s)) : road(s, game.rules.legal(s));

const thinks = (think: ReturnType<typeof ahead>) => (seed: number): Player => {
  let n = 0;
  return player(inTurn((f) => think(f, seed * 31 + n++).map((a) => a.key)), knowsRoad);
};
export const pilots = {
  looks: (seed: number): Player => {
    const d = dice(seed), think = newcomer(d);
    return player(inTurn((f) => think(f).map((a) => a.key)), (s, acts) => looksRoad(s, acts, d));
  },
  knows: thinks(ahead()),
};
/** And one between them for the counts of floors.ts: he thinks a turn through and no further, and knows what things are worth. */
export const crew = {
  ...pilots, near: thinks(near()),
  /** Knows such games and has never seen this one (genre.ts). */
  genre: (seed: number): Player => player(novice(seed), road()),
};
