// What an action is said to do is what it does: random plays, Acts, inks and ends of the turn over whole fights, each
// told ahead and then done by the engine's own step, the same events in the same order up to the first card nobody had
// seen, and the same fight after where none was. Past that card, what comes the same with any others on top of the deck
// comes in the fight too, however its cards lie. And it is quick enough to run as she moves her hand.

import { describe, expect, it } from "vitest";
import type { Action, Game, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { inCommon, legalActions, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS } from "../content/keys.ts";
import { ahead } from "../mechanics/fall/ahead.ts";
import { cardOf } from "../mechanics/fall/data.ts";
import { endAhead, fallView } from "../mechanics/fall/observe.ts";
import { fallOf } from "../mechanics/state.ts";
import type { Ahead, Told, ToldOf } from "../mechanics/types.ts";
import { FALL, FALL_EV } from "../mechanics/types.ts";
import { endTurn, fallIn, fightOf, read } from "./helpers/fight.ts";
import { eat, stage, strike, wait, withHunt } from "./helpers/hunt.ts";

/** A small keyed generator: the test's own picks, the same on every machine. */
function dice(seed: number): (n: number) => number {
  let x = seed;
  return (n) => {
    x = (Math.imul(x ^ (x >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0;
    return ((x ^ (x >>> 13)) >>> 0) % n;
  };
}

/** The step's fall events in order, as `ahead` tells them, short of the next turn and of a won fight's close (its deeds, and what a card then keeps for the run); and how many came before the first unseen card. */
function happened(events: readonly LogEntry[]): { readonly told: readonly Told[]; readonly from: number | null } {
  const told: Told[] = [];
  let from: number | null = null;
  let over = false;
  const walk = (xs: readonly LogEntry[]): void => {
    for (const x of xs) {
      if (over) return;
      if ("children" in x) walk(x.children);
      else if (x.e === "turnStarted") over = true;
      else if (x.e === "cardMoved" && x.from === "unseen") from ??= told.length;
      else if (x.e === "mech" && x.by === FALL && x.ev !== FALL_EV.deed) {
        const own = x.about?.own as unknown as ToldOf;
        if (own.gives !== "run") told.push({ ...own, ev: x.ev as Told["ev"], n: x.n });
      }
    }
  };
  walk(events);
  return { told, from };
}

const plain = (x: unknown): unknown => JSON.parse(JSON.stringify(x));
/** What of the fight must be as it was said: the module's state, each foe's health, hers. */
function fightAt(g: Game, s: GameState): unknown {
  const es = read(g, s);
  return plain({ fall: fallOf(es), foes: es.enc.enemies.map((e) => [e.uid, e.hp, e.maxHp]), hp: es.run.hp, hand: es.enc.piles.hand.map((h) => h.uid), spent: es.enc.piles.discard });
}

/** What a play may change beside her cards and her mana. */
function table(g: Game, s: GameState): unknown {
  const es = read(g, s);
  const { followers, foes, sources, kept, aside, fall } = fallOf(es)!;
  return plain({ followers, foes, sources: sources.map((x) => x.card), kept, aside, fall, health: es.enc.enemies.map((e) => [e.uid, e.hp]), hp: es.run.hp });
}

const KEYS = Object.keys(game.content.cards).filter((k) => cardOf(game, k) !== null && cardOf(game, k)?.source?.basic !== true);

/** Those that draw a card or look at the deck, whatever else they do. */
const DRAWING = KEYS.filter((k) => /\b(?:draw|look)\(/.test(JSON.stringify(cardOf(game, k))));

/** Plays one random fight, every action told ahead first; `on` hears each. `from`: the cards its deck is made of, beside the sources. */
function playOne(seed: number, on: (a: Action, said: Ahead<GameState>, did: readonly Told[]) => void, from: readonly string[] = KEYS): void {
  const roll = dice(seed);
  const deck = ["glow", "drift", "heat", "glow", "drift", "heat"].map((c) => `source_${c}`).concat(Array.from({ length: 14 }, (_, i) => (i % 2 === 0 ? from : KEYS)[roll((i % 2 === 0 ? from : KEYS).length)]!));
  const fight = FIGHTS[roll(FIGHTS.length)]!;
  let s = fightOf(game, fight.key.replaceAll("-", "_"), deck, { seed: seed + 1, act: fight.act });
  for (let i = 0; i < 60 && s.screen.screen === "encounter"; i++) {
    const legal = legalActions(game, s);
    const plays = legal.filter((l) => l.action.t !== "endTurn");
    const pick = plays.length > 0 && roll(5) > 0 ? plays[roll(plays.length)]! : legal[roll(legal.length)]!;
    const before = JSON.stringify(s);
    const said = ahead(game, s, pick.action);
    expect(JSON.stringify(s)).toBe(before);
    const r = step(game, s, pick.action);
    if (!r.ok) throw new Error(`${pick.key}: ${JSON.stringify(r.rejected)}`);
    expect(said, pick.key).not.toBeNull();
    const did = happened(r.events);
    const until = said!.unknown.from;
    // A strike in the dark is not foretold, and nor is the card that comes of whom it sinks.
    if (said!.blind.length === 0) expect(until === null, `${pick.key}: a draw`).toBe(did.from === null);
    if (said!.blind.length === 0) expect(plain(said!.told.slice(0, until ?? undefined)), pick.key).toEqual(plain(did.told.slice(0, did.from ?? undefined)));
    if (until === null && pick.action.t !== "endTurn" && r.state.screen.screen === "encounter") expect(fightAt(game, said!.after), pick.key).toEqual(fightAt(game, r.state));
    // What says nothing does nothing. Regression (four who played the rares by hand, 2026-12-22): One Body, and others.
    if (pick.action.t !== "endTurn" && pick.action.t !== "scryPlace" && until === null && said!.told.every((t) => t.ev === FALL_EV.sounds)) expect(table(game, said!.after), pick.key).toEqual(table(game, s));
    // Nothing of the hunt's own turn is told before it begins, and nothing of hers that strikes after. What a hunter's own rule does as it begins, Carmine's meal at the whale, is told by then.
    if (pick.action.t === "endTurn" && said!.hunt !== null) {
      const hunts: ReadonlySet<string> = new Set([FALL_EV.huntEats, FALL_EV.huntGrows, FALL_EV.guard, FALL_EV.reaches]);
      expect(said!.told.slice(0, said!.hunt).filter((t) => hunts.has(t.ev) && t.cause?.key !== "own"), pick.key).toEqual([]);
    }
    if (pick.action.t === "endTurn" && said!.blind.length === 0) {
      const end = endAhead(read(game, s), pick.action.payload);
      if (end !== null) expect(end.eats.map((e) => e.n).filter((n) => n > 0), pick.key).toEqual(did.told.filter((t) => t.ev === FALL_EV.huntEats && t.n > 0).map((t) => t.n));
    }
    on(pick.action, said!, did.told);
    s = r.state;
  }
}

describe("what an action is said to do", () => {
  it("is what it does, over random fights", () => {
    const n: Record<string, number> = {};
    for (let seed = 1; seed <= 24; seed++) playOne(seed, (a) => (n[a.t] = (n[a.t] ?? 0) + 1));
    expect(n["play"]).toBeGreaterThan(200);
    expect(n["endTurn"]).toBeGreaterThan(40);
    expect(n["mech"]).toBeGreaterThan(20);
  }, 120_000);

  it("is what it does past a card nobody has seen too, as far as that hangs on no card", () => {
    const n = { drew: 0, past: 0, left: 0 };
    // As many fights as it takes to see enough: which they are changes with every hunt and card that is added.
    for (let seed = 1; seed <= 400 && (n.drew <= 150 || n.past <= 200); seed++)
      playOne(seed, (a, said, did) => {
        if (said.unknown.from === null || said.blind.length > 0) return;
        n.drew += 1;
        // Which card is given up at the hand's limit is never told by its name, where nobody has seen it.
        const says = (xs: readonly Told[]): string[] => xs.map((t) => (t.ev === FALL_EV.spend ? t.ev : JSON.stringify(t)));
        const sure = inCommon([said, ...said.others()].map((x) => says(x.told)));
        const comes = says(did);
        expect(inCommon([sure, comes]), `seed ${seed}: ${JSON.stringify(a)}`).toEqual(sure);
        n.past += sure.length - said.unknown.from;
        n.left += said.told.length - sure.length;
      }, DRAWING);
    expect(n.drew).toBeGreaterThan(150);
    expect(n.past).toBeGreaterThan(200);
    expect(n.left).toBeLessThan(n.past / 20);
  }, 120_000);

  it("tells the strike and the meal of one that then guards a dark hunter's strike", () => {
    // Regression (the client's after test, 2026-12-22): the copy she looks ahead on shows no strike of a dark hunter's, and the whole order went with the guard.
    const g = withHunt(game, { dark: true, turns: [[wait], [strike(9, "heavy")]] });
    const s = stage(g, { fall: 3, floor: [{ power: 3, toughness: 9, wake: true }, { power: 1, toughness: 9, wake: true }] });
    const orders = "1:s>h,2:e>h";
    const said = ahead(g, s, { t: "endTurn", payload: orders })!;
    expect(said.told.map((t) => t.ev)).toEqual(expect.arrayContaining([FALL_EV.eat, FALL_EV.strike]));
    expect(said.told.slice(0, said.hunt!)).toEqual(happened(endTurn(g, s, orders).events).told.slice(0, said.hunt!));
  });

  it("is told well within a frame of the screen on a busy floor, and so is the whole view", () => {
    const kin = { squid: { power: 2, toughness: 6, moves: [[eat(2)]] }, crab: { power: 2, toughness: 5, moves: [[strike(2)]] } } as const;
    const g = withHunt(game, { turns: [[strike(4)], [strike(6), strike(6)]], kin, comes: { 1: ["squid", "crab", "squid", "crab"] } });
    // Six with words that hear what the others do, two of them carrying guests; keepsakes that hear it too; a hand of ten.
    const floor = ["king_crab", "sea_lily", "herring_ball", "lanternfish", "vent_skate", "grouper"].map((key) => ({ key, power: 3, toughness: 4 }));
    const s = stage(g, { fall: 12, floor, hp: 80, deck: KEYS.filter((_, i) => i % 4 === 0), keepsakes: Object.keys(game.content.relics).filter((_, i) => i % 5 === 0) });
    const f = fallIn(g, s);
    for (const [i, id] of [[0, 90], [2, 91]] as const) f.followers[i]!.guests.push({ ...structuredClone(f.followers[i]!), id, key: "remora", power: 1, toughness: 1, guests: [] });
    f.mana.any = 9;
    const actions = legalActions(g, s).map((l) => l.action);
    expect(actions.length).toBeGreaterThan(15);
    // The least each took over the rounds: what it costs by itself, and not what else the machine was doing (a worker at load 40, 2026-12-23).
    const took: number[] = actions.flatMap(() => [Infinity, Infinity]);
    for (let round = 0; round < 5; round++)
      actions.forEach((a, i) => {
        const t0 = performance.now();
        expect(ahead(g, s, a)).not.toBeNull();
        const t1 = performance.now();
        fallView(read(g, s), f);
        took[2 * i] = Math.min(took[2 * i]!, t1 - t0);
        took[2 * i + 1] = Math.min(took[2 * i + 1]!, performance.now() - t1);
      });
    took.sort((a, b) => a - b);
    expect(took[Math.floor(took.length * 0.9)]!).toBeLessThan(16);
  }, 60_000);
});
