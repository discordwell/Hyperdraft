// The player who knows the genre and not this game (BRIEF 5.171, 2026-12-25), laid on Put It Down: a first run by somebody
// who has played ten games of this kind. What goes together, which deck is in mind and what is left out of it is
// packages/sim/src/genre.ts, out of the keys' own words. Here is only what a key looks like by itself, what this player
// reckons a floor takes before one was played, and who fights: one turn ahead, and a slip now and then.
//
// What it is not told: what a key, a thing or a floor has been counted to be worth (worth.ts, and `knows` in run.ts).

import type { Act, CardInDeck, FightAct, RunState } from "../../../packages/run/src/index.ts";
import { type Face, Mind, Reading } from "../../../packages/sim/src/genre.ts";
import { type Mine, TURN_MINUTES, book, floorsUp } from "../content/index.ts";
import type { Fight } from "../fight/beam.ts";
import { CARDS, KEPT } from "../fight/cards.ts";
import { door } from "../fight/door.ts";
import { dice, near, newcomer } from "./fights.ts";

type S = RunState<Mine>;

/** In ordinary keys of a first offer. A tuned one is worth half of one more, a thing about one and a half. */
const RARE: Readonly<Record<string, number>> = { starter: 0.6, common: 1, uncommon: 1.3, rare: 1.7, curse: -1 }, TUNED = 0.5, THING = 1.5, FITS = 0.5;
/** All the rungs there are, and all the minutes of the morning, in ordinary keys. */
const RUNGS = 12, MINUTES = 12;
/** What a stop takes of all the rungs, and what it brings, as somebody guesses who has not been there. */
const STOP: Readonly<Record<string, readonly [takes: number, brings: number]>> = { fight: [0.1, 1], hard: [0.22, 2.6], find: [0, 1.5], shop: [0, 1], rest: [-0.2, 0.5], unknown: [0.03, 0.8], boss: [0, 0] };
/** With less than this share of the rungs nobody who can go elsewhere goes to a hard floor, and with less than this he puts it down where nobody is home. */
const WELL = 0.5, TIRED = 0.4;
/** In one turn of so many he plays by the first idea. */
const SLIP = 0.2;

const FACES = new Map<string, Face>();
function face(id: string, level = 0): Face {
  const key = `${id}/${level}`;
  let f = FACES.get(key);
  if (f === undefined) FACES.set(key, (f = { id, words: book.tongue.card(id, level).text, looks: (RARE[CARDS[id]!.rarity] ?? 1) + (level > 0 ? TUNED : 0), ...(CARDS[id]!.rarity === "starter" ? { starter: true } : {}) }));
  return f;
}
const thing = (id: string): Face => ({ id, words: book.tongue.artifactWords(id), looks: THING });
const READING = new Reading(KEPT.filter((id) => CARDS[id]!.rarity !== "curse").map((id) => face(id)));

/** One run's head: what it does between the floors. */
export function road(): (s: S, acts: readonly Act<Mine>[]) => string {
  const mind = new Mind(READING);
  let shown = "";
  return (s, acts) => {
    const [ask] = s.asks, { place } = s, deckOf = (but?: string): Face[] => s.deck.filter((c) => c.uid !== but).map((c) => face(c.id, c.level));
    const offer = (ask?.ask === "offer" ? ask.cards : place.at === "shop" ? place.shelf.cards : null) ?? [];
    const key = `${floorsUp(s)} ${offer.map((c) => c.id).join(" ")}`;
    if (offer.length > 0 && key !== shown) mind.saw(offer.map((c) => face(c.id, c.level)));
    if (offer.length > 0) shown = key;
    const deck = deckOf();
    mind.think(deck);
    const level = (id: string): number => offer.find((c) => c.id === id)?.level ?? 0;
    const has = (c: CardInDeck): number => mind.worth(face(c.id, c.level), deckOf(c.uid));
    const worst = (): number => Math.max(0, ...s.deck.map((c) => -has(c))), fitting = (id: string): number => THING + (mind.belongs(thing(id)) ? FITS : 0);
    // What is left over when every floor still ahead has had its minutes buys nothing later.
    const minutes = (n: number): number => (MINUTES * n) / 300 * (s.gold - n >= 4 * TURN_MINUTES * (13 - s.path.length) * 0.6 ? 0.5 : 2);
    const rungs = (n: number): number => (RUNGS * Math.min(n, s.healthMax - s.health)) / s.healthMax;
    const deed = (u: { readonly v: string; readonly [k: string]: unknown }): number => {
      const n = Number(u["n"] ?? 1);
      switch (u.v) {
        case "hurt": return s.health - n < TIRED * s.healthMax ? -99 : (-RUNGS * n) / s.healthMax;
        case "heal": return rungs(n);
        case "healthMax": return (RUNGS * n) / s.healthMax;
        case "pay": return -minutes(n);
        case "upgrade": return n * TUNED;
        case "remove": return worst();
        case "card": return mind.worth(face(String(u["id"])), deck);
        case "gain": return fitting(String(u["id"]));
        default: return 0;
      }
    };
    const said = (does: readonly { readonly v: string }[]): number => does.reduce((n, u) => n + deed(u), 0);
    /** The best way on from a stop, with the rungs one would have there. */
    const way = (id: string, share: number): number => {
      const stop = s.chart.stops.find((x) => x.id === id)!, [takes, brings] = STOP[stop.kind] ?? [0, 0], left = Math.min(1, share - takes);
      const here = brings - (stop.kind === "hard" && share < WELL ? 6 : 0) - (left <= 0.1 ? 6 : 0) + (stop.kind === "rest" ? RUNGS * (left - share) : 0);
      return here + (stop.next.length === 0 ? RUNGS * left * 0.5 : Math.max(...stop.next.map((n) => way(n, left))));
    };
    const worth = (a: Act<Mine>): number => {
      switch (a.do) {
        case "take": return mind.worth(face(a.card, level(a.card)), deck);
        case "pass": case "decline": case "leave": case "back": return 0;
        case "hold": return fitting(a.artifact);
        case "go": return way(a.stop, s.health / s.healthMax);
        case "buy": {
          const price = place.at === "shop" ? (place.shelf[a.ware].find((x) => x.id === a.id)?.price ?? 0) : 0;
          return (a.ware === "cards" ? mind.worth(face(a.id, level(a.id)), deck) : fitting(a.id)) - minutes(price);
        }
        case "remove": return worst() - minutes(place.at === "shop" ? (place.shelf.removal ?? 0) : 0);
        case "rest": return a.id === "cake" ? 20 : a.id === "tune" ? TUNED * 2 - minutes(30) : s.health < TIRED * s.healthMax || s.gold < 20 ? rungs(3) : 0;
        case "choose": {
          const c = place.at === "event" ? book.events?.[place.id]?.choices.find((x) => x.id === a.id) : undefined;
          return said([...(c?.price ?? []), ...(c?.gain ?? [])]);
        }
        case "pick": {
          const c = s.deck.find((x) => x.uid === a.uid)!;
          return ask?.ask === "pick" && ask.why === "remove" ? 100 - has(c) : 100 + has(c) - (c.level > 0 && ask?.ask === "pick" && ask.why === "upgrade" ? 50 : 0);
        }
        default: return -1;
      }
    };
    return acts.reduce<readonly [string, number]>((best, a) => { const w = worth(a); return w > best[1] ? [a.key, w] : best; }, [acts[0]!.key, -Infinity])[0];
  };
}

/**
 * A turn as `think` plays it, by what a person at the page knows: what the pile holds and not its order. He thinks with the keys dealt anew, and thinks again
 * as soon as another one comes than he thought of.
 */
export function unseen(think: (f: Fight, floor: number) => readonly FightAct[], d: () => number): (f: Fight, floor: number) => string {
  const sees = (f: Fight, floor: number): string => `${floor} ${f.turn} ${f.hand.join(" ")}`;
  let line: readonly { readonly key: string; readonly at: string }[] = [];
  return (f, floor) => {
    if (line[0]?.at !== sees(f, floor) || door.read(f, line[0].key) === null) {
      let g = door.guess(f, Math.floor(d() * 1e9));
      const acts = think(g, floor);
      line = [...acts.map((a) => { const at = sees(g, floor); g = door.step(g, a).state; return { key: a.key, at }; }), { key: "end", at: sees(g, floor) }];
    }
    const { key } = line[0]!;
    line = line.slice(1);
    return `f:${key}`;
  };
}

/** Fights as somebody does who thinks this turn through and no further, and now and then plays a turn by the first idea. */
export function novice(seed: number): (f: Fight, floor: number) => string {
  const d = dice(seed), first = newcomer(d), think = near();
  let turn = "", slips = false;
  return unseen((f, floor) => {
    if (turn !== `${floor} ${f.turn}`) turn = `${floor} ${f.turn}`, slips = d() < SLIP;
    return (slips ? first : think)(f, seed);
  }, d);
}
