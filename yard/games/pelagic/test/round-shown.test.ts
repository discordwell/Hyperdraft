// What she is shown before END TURN is what happens: over a few hundred random fights of the game's own, with its cards
// and keepsakes, whom the kin block, who dies and what reaches the hunter and Maren are read before the turn is ended and
// then held against the turn as the engine plays it. And what must hold of any round, whatever was played in it.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../packages/core/src/index.ts";
import { NAMED_KEEPSAKES, SLICE_KEEPSAKES } from "../content/keepsakes.ts";
import { FIGHT_SPECS } from "../content/fights.ts";
import { FIGHTS } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { ahead } from "../mechanics/fall/ahead.ts";
import { kinBlocks, strikesOn } from "../mechanics/fall/block.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { leftOf } from "../mechanics/fall/floor.ts";
import { fallEndTurn } from "../mechanics/fall/payload.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallPayload, Told } from "../mechanics/types.ts";
import { parsePayload } from "../mechanics/types.ts";
import { fightOf, read } from "./helpers/fight.ts";
import { toldIn } from "./helpers/hunt.ts";

/** `SHOWN_FIGHTS=2000` plays more, for one who has changed the round. */
const FIGHTS_PLAYED = Number(process.env["SHOWN_FIGHTS"] ?? 300);
/** What the round shows and does, by name: the rest of the log is not looked at here. */
const ROUND: ReadonlySet<string> = new Set(["block", "strike", "blow", "sink", "guard", "reaches", "room", "hurt", "stung", "hunt-eats", "hunt-grows", "rise", "gulp", "eat"]);

/** A small keyed generator: the same picks on every machine. */
function dice(seed: number): (n: number) => number {
  let x = seed | 0;
  return (n) => {
    x = (x + 0x6d2b79f5) | 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
}

const CARDS = Object.keys(game.content.cards).filter((k) => cardOf(game, k) !== null && cardOf(game, k)?.source?.basic !== true && cardOf(game, k)?.kind !== "source");
const KEEPSAKES = Object.keys(SLICE_KEEPSAKES).filter((k) => NAMED_KEEPSAKES[k]!.waits === undefined).map(idOf);
const WITH_KIN = FIGHTS.filter((f) => Object.keys(FIGHT_SPECS[f.key]!.kin).length > 1 || FIGHT_SPECS[f.key]!.every !== undefined);
const SOURCES = ["source_glow", "source_drift", "source_heat"];

const says = (t: Told): string => JSON.stringify([t.ev, t.n, t.who ?? null, t.foe ?? null]);
const roundOf = (told: readonly Told[]): readonly string[] => told.filter((t) => ROUND.has(t.ev)).map(says);

/** Orders a player could give: one the game proposes, with a few of them changed at random. */
function someOrders(g: Game, s: GameState, roll: (n: number) => number): string {
  const es = read(g, s);
  const from = [...fallEndTurn.search!.seeds(es, true), ...fallEndTurn.menu(es)];
  let payload = from[roll(from.length)]!;
  for (let i = roll(4); i > 0; i--) {
    const more = fallEndTurn.search!.grow!(es, payload);
    if (more.length > 0) payload = more[roll(more.length)]!;
  }
  return payload;
}

/** With nobody in the way each strike lands as the number over it, while Maren has the health for it. */
function numbersHold(at: string, s: GameState): void {
  const es = read(game, s);
  const strikes = strikesOn(es, fallOf(es)!, []);
  const idle = ahead(game, s, { t: "endTurn", payload: "" })!;
  // A Beckon puts somebody in its way; one that is Dazzled or stung as her turn ends, or that a card dropped then makes miss, strikes for less or not at all;
  // and Carmine, felled as her turn ends, eats his pack before it strikes.
  if (idle.unknown.draws > 0 || strikes.some((x) => x.hidden === true || x.flags.includes("beckon")) || idle.told.some((t) => t.ev === "dazzle" || t.ev === "missed" || t.ev === "second" || (t.ev === "stung" && t.who !== undefined && "e" in t.who)) || read(game, idle.after).enc.outcome === "victory") return;
  // Nor does one that Carmine eats first.
  const eaten = new Set(idle.told.flatMap((t) => (t.ev === "meal" && t.who !== undefined && "e" in t.who ? [t.who.e] : [])));
  const lands = strikes.flatMap((x) => (typeof x.ref !== "string" && eaten.has(x.ref) ? [] : [x.amount]));
  // What fells her stops at the health she has by then, which a keepsake may have mended as her turn ended.
  if (lands.reduce((a, b) => a + b, 0) >= s.run.hp) return;
  // A bite lands on one of hers as hard as it would on her.
  expect([at, idle.told.flatMap((t) => (t.ev === "reaches" ? [t.n] : t.ev === "bitten" ? [t.strike!.n] : []))]).toEqual([at, lands.filter((n) => n > 0)]);
}

/** Who each was before it left and joined again in this round (Beaked Whale, Argonaut), since a body that joins has a number of its own. */
function joinedAgain(told: readonly Told[]): (id: number) => number {
  const was = new Map<number, number>();
  told.forEach((t, i) => {
    const next = told[i + 1];
    if (t.ev === "leave" && next?.ev === "join" && next.was?.key === t.was?.key) was.set(next.n, t.n);
  });
  const first = (id: number): number => (was.has(id) ? first(was.get(id)!) : id);
  return first;
}

type Seen = { next: number; ends: number; blocks: number; strikes: number; same: number };

/** One fight with random plays and random orders; every END TURN of it is read ahead and held against what comes. */
function playOne(seed: number, seen: Seen): void {
  const roll = dice(seed);
  const pick = <T>(xs: readonly T[]): T => xs[roll(xs.length)]!;
  const deck = [...SOURCES, ...SOURCES, ...Array.from({ length: 16 }, () => pick(CARDS))];
  const fight = pick(roll(3) > 0 ? WITH_KIN : FIGHTS);
  let s = fightOf(game, idOf(fight.key), deck, { seed: seed + 1, act: fight.act, hp: 160 + roll(160), keepsakes: [...new Set(Array.from({ length: roll(5) }, () => pick(KEEPSAKES)))], practised: deck.map((_, i) => i).filter(() => roll(3) === 0) });
  /** Who has blocked since her turn started. */
  let blocked = new Set<number>();
  for (let i = 0; i < 400 && s.screen.screen === "encounter"; i++) {
    const at = `seed ${seed}, step ${i}`;
    const plays = legalActions(game, s).filter((l) => l.action.t !== "endTurn");
    const es = read(game, s);
    const f = fallOf(es)!;
    const mustAnswer = es.enc.pending !== null || (f.stones.n > 0 && f.stones.colours === null);
    if (plays.length > 0 && (mustAnswer || roll(6) > 0)) {
      const { key, action } = pick(plays);
      const r = step(game, s, action, { events: true });
      if (!r.ok) throw new Error(`${at}: ${key} was refused: ${r.rejected.reason}`);
      for (const t of toldIn(r.events)) if (t.ev === "block") {
        const kin = (t.foe as { readonly e: number }).e;
        expect([at, key, kin, blocked.has(kin)]).toEqual([at, key, kin, false]);
        blocked.add(kin);
      }
      s = r.state;
    } else {
      const payload = someOrders(game, s, roll);
      const text = `${at}: ${fallEndTurn.name(payload, String, es)}`;
      const { orders } = parsePayload(payload) as FallPayload;
      const before = JSON.stringify(s);
      const blocks = kinBlocks(es, f, orders).map((b) => [b.kin, b.striker]);
      const shown = ahead(game, s, { t: "endTurn", payload })!;
      expect([text, JSON.stringify(s) === before]).toEqual([text, true]);
      numbersHold(at, s);
      const r = step(game, s, { t: "endTurn", payload }, { events: true });
      if (!r.ok) throw new Error(`${text}: refused: ${r.rejected.reason}`);
      const came = toldIn(r.events);
      const same = joinedAgain(came);
      const hers = came.filter((t) => t.ev === "block").map((t) => [(t.foe as { readonly e: number }).e, same((t.who as { readonly f: number }).f)]);
      // A strike made now as one sets out has its own block, before these or after them.
      const from = Math.max(0, hers.findIndex((_, k) => JSON.stringify(hers.slice(k, k + blocks.length)) === JSON.stringify(blocks)));
      expect([text, hers.slice(from, from + blocks.length)]).toEqual([text, blocks]);
      for (const [kin] of hers) {
        expect([text, kin, blocked.has(kin!)]).toEqual([text, kin, false]);
        blocked.add(kin!);
      }
      // From the first card drawn or looked at on nobody could know what comes; a dark hunter's move is not told.
      if (shown.blind.length === 0) {
        const said = roundOf(shown.told.slice(0, shown.unknown.from ?? shown.told.length));
        expect([text, roundOf(came).slice(0, said.length)]).toEqual([text, said]);
        seen.same += 1;
        // And the strikes it says the hunt then shows are the ones that stand there as her next turn starts.
        if ((shown.unknown.from ?? null) === null && r.state.screen.screen === "encounter") {
          const then = read(game, r.state);
          const bare = (xs: readonly { readonly ref: unknown; readonly amount: number }[]): unknown => xs.map((x) => [x.ref, x.amount]);
          expect([text, bare(shown.next)]).toEqual([text, bare(strikesOn(then, fallOf(then)!, []))]);
          seen.next += 1;
        }
      }
      seen.ends += 1;
      seen.blocks += hers.length;
      seen.strikes += came.filter((t) => t.ev === "strike").length;
      blocked = new Set();
      s = r.state;
    }
    if (s.screen.screen !== "encounter") return;
    const now = read(game, s);
    const fall = fallOf(now)!;
    expect([at, fall.followers.length <= 6, now.enc.enemies.length <= 7, fall.fall >= 0, fall.followers.every((x) => leftOf(now, fall, x) > 0)]).toEqual([at, true, true, true, true]);
  }
}

describe("END TURN", () => {
  it(`shows what happens, over ${FIGHTS_PLAYED} random fights`, () => {
    const seen: Seen = { next: 0, ends: 0, blocks: 0, strikes: 0, same: 0 };
    // Which fights they are changes with every hunt that is added, and with that how many kin are blocked in them.
    for (let seed = 1; seed <= FIGHTS_PLAYED || (seen.blocks <= 100 && seed <= 2 * FIGHTS_PLAYED); seed++) playOne(seed, seen);
    // Enough of every sort was seen for this to have said something.
    expect([seen.ends > 1500, seen.blocks > 100, seen.strikes > 500, seen.same > 1500, seen.next > 500]).toEqual([true, true, true, true, true]);
  }, 180_000);
});
