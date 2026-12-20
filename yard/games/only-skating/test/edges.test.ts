// The turn's edges and the rules' boundaries (the T4 fixer, round 1, 2026-12-13): each a rule the T4 verifier broke in
// the real code with every test still passing (its findings 3, 4 and 6 to 16, 18 and 20), shown here on a fight
// through the engine. Each example fails on the break it is named for.
//
// The fights are the line's fixture game (test/helpers/fixture.ts) with the test foes (test/helpers/foes.ts) and a few
// foes of this file's own, each with one act it makes every turn.

import { describe, expect, it } from "vitest";
import type { ActionDef, EncounterView, EnemyDef, EventBlock, Game, GameState, LogEntry, Op } from "../../../packages/core/src/index.ts";
import { actionId, cloneState, enemyId, indexById, observe, rulesOf } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER, STATUS } from "../content/keys.ts";
import { bringBailiff } from "../mechanics/debt/fight.ts";
import { debt } from "../mechanics/debt/index.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { debtValue } from "../mechanics/debt/value.ts";
import { lineCardText } from "../mechanics/line/words.ts";
import { line } from "../mechanics/line/index.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import { closingFor } from "../mechanics/line/ride.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { FOE_HP, lineValue } from "../mechanics/line/value.ts";
import { debtOf, lineOf } from "../mechanics/state.ts";
import type { DebtRun, Gift, LineState } from "../mechanics/types.ts";
import { DEBT, LINE } from "../mechanics/types.ts";
import { debtIn, edit, endTurn, fightOf, flat, lineIn, play, read } from "./helpers/fight.ts";
import { FOE, FX, fixture, foesOn, handUid, plantHand, withTuning } from "./helpers/fixture.ts";
import { fightDef, testFight, testFoe, withFights, withTestFoes } from "./helpers/foes.ts";

// ---- the game ------------------------------------------------------------------------------------------------------

const hit = (n: number): Op => ({ op: "attack", amount: n, times: 1 });

/** A foe of this file: one act every turn, health far past anything a test lands but where it says. */
function foe(key: string, party: string, hp: number, effect: readonly Op[]): EnemyDef {
  const act: ActionDef = { id: actionId("edge_act"), name: key, effect, how: "fist" };
  return { id: enemyId(key), name: key, acts: [1], role: "regular", hp, pattern: { actions: [act], opener: [], then: { kind: "cycle", order: [act.id] }, swaps: [] }, triggers: [], mech: { [LINE]: { party } } };
}

const FOES: readonly EnemyDef[] = [
  foe("edge_wall", "knights", 400, [{ op: "gainBlock", amount: 1, target: { sel: "self" } }]),
  foe("edge_owing", "debtors", 400, [hit(2), { op: "mech", id: DEBT, ev: "push", n: 1 }]),
  foe("edge_polisher", "keepers", 400, [{ op: "mech", id: LINE, ev: "polish", n: 1 }]),
  foe("edge_seven", "knights", 400, [hit(7)]),
  foe("edge_net", "hunter", 400, [{ op: "mech", id: LINE, ev: "mark", n: 12 }]),
  foe("edge_wright", "priests", 6, [{ op: "mech", id: LINE, ev: "seize", n: 1 }]),
];
const id = (k: string) => enemyId(k);

const BASE = withTestFoes(fixture);
const G: Game = withFights({ ...BASE, content: { ...BASE.content, enemies: { ...BASE.content.enemies, ...indexById(FOES) } } }, [
  fightDef(BASE, "edge_owing_wall", [id("edge_wall"), id("edge_owing")], "stairs"),
  fightDef(BASE, "edge_polish", [id("edge_polisher"), id("edge_seven")], "stairs"),
  fightDef(BASE, "edge_seven", [id("edge_seven")], "stairs"),
  fightDef(BASE, "edge_net", [id("edge_net")], "stairs"),
  fightDef(BASE, "edge_wright", [id("edge_wright"), id("edge_wall")], "stairs"),
  fightDef(BASE, "edge_grab", [testFoe("grab"), id("edge_wall")], "stairs"),
]);

const OLLIES: readonly CardKey[] = Array.from({ length: 10 }, () => "ollie");
const owing =
  (...gifts: readonly (Gift | null)[]) =>
  (r: DebtRun): DebtRun => ({ ...r, owed: gifts.map((gift, i) => ({ id: i + 1, gift, from: gift === null ? "card" : "rest" })), nextId: gifts.length + 1 });

/** Plays these cards from a planted hand, in order (energy enough for all). */
function plays(game: Game, s: GameState, keys: readonly CardKey[]): GameState {
  let out = plantHand(game, s, keys);
  for (const k of keys) out = play(game, out, handUid(game, out, k)).state;
  return out;
}
const withBlock = (game: Game, s: GameState, n: number): GameState => edit(game, s, (es) => void (es.enc.player.block = n));
/** The hits on her in a step, each as it came before the line's step and Block. */
const hitsOnHer = (events: readonly EventBlock[]): number[] => flat(events as unknown as LogEntry[]).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
const handSize = (game: Game, s: GameState): number => read(game, s).enc.piles.hand.length;

// ---- the turn's tallies start again each turn (findings 4, 9, 10) ---------------------------------------------------

describe("each turn starts its own tallies", () => {
  it("promise 30: the Sisters' penance counts the tricks of the turn just ended, and Shrine Nose pays the first trick of every turn, a trick of a kind", () => {
    let s = plays(G, fightOf(G, testFight("penance"), OLLIES), ["ollie", "ollie", "ollie"]);
    let r = endTurn(G, s, `land:${foesOn(G, s)[0]}`);
    expect(hitsOnHer(r.events)).toEqual([3, 3]);
    s = plays(G, r.state, ["ollie"]);
    r = endTurn(G, s, `land:${foesOn(G, s)[0]}`);
    expect(hitsOnHer(r.events)).toEqual([3, 1]);

    // T5 r3 (LN139): the starter's plain Ollie is no trick of a kind, so Shrine Nose lifts it no more.
    let n = plays(G, fightOf(G, FX.rail, OLLIES, { parts: ["shrine_nose"] }), ["ollie"]);
    expect(lineIn(G, n).tricks.map((t) => t.adds)).toEqual([6]);
    const flips = ["kickflip", "kickflip", "kickflip", "kickflip", "kickflip", "kickflip"] as const;
    n = plays(G, fightOf(G, FX.rail, flips, { parts: ["shrine_nose"] }), ["kickflip"]);
    const first = lineIn(G, n).tricks[0]!.adds;
    n = endTurn(G, n, `land:${foesOn(G, n)[0]}`).state;
    n = plays(G, n, ["kickflip", "kickflip"]);
    expect(lineIn(G, n).tricks.map((t) => t.adds)).toEqual([first, first - lineTuning(G).parts.shrineNose]);
  });

  it("promise 27: a Scout last turn does not make this turn's first Scout take all three", () => {
    const deck: readonly CardKey[] = ["scout_the_spot", "scout_the_spot", ...OLLIES];
    let s = plays(G, fightOf(G, FX.rail, deck), ["scout_the_spot"]);
    expect(handSize(G, s)).toBe(1);
    s = endTurn(G, s, "").state;
    s = plays(G, s, ["scout_the_spot"]);
    expect(handSize(G, s)).toBe(1);
  });

  it("the Bought's push reads this turn's landings only, and a landing that stops at a standing foe reaches no one past it", () => {
    // The wall first, the Bought second, Rattled: a small landing on the wall stops there.
    let s = fightOf(G, testFight("edge_owing_wall"), OLLIES);
    const [wall, owe] = foesOn(G, s) as [number, number];
    const rattle = (x: GameState): GameState =>
      edit(G, x, (es) => {
        (es.enc.enemies.find((e) => e.uid === owe)!.statuses as Record<string, number>)[STATUS.rattled] = 1;
      });
    s = rattle(s);
    // Turn 1: landed on the Bought, so his push opens nothing.
    s = plays(G, s, ["ollie"]);
    let r = endTurn(G, s, `land:${owe}`);
    expect(debtIn(G, r.state).owed).toEqual([]);
    // Turn 2: landed on the wall alone; the Bought keeps his Rattled and pushes a debt.
    s = rattle(plays(G, r.state, ["ollie"]));
    r = endTurn(G, s, `land:${wall}`);
    expect((read(G, r.state).enc.enemies.find((e) => e.uid === owe)!.statuses as Record<string, number>)[STATUS.rattled]).toBe(1);
    expect(debtIn(G, r.state).owed).toHaveLength(1);
  });
});

// ---- riding: who closes in, the boundaries, three turns (findings 11 to 14) --------------------------------------------

describe("riding at its edges", () => {
  it("promise 8: a Bailiff who comes in at her turn's start while the line rides wears its Ridden as the rest do", () => {
    // At the boss, owing two: one Bailiff on the first turn, the next on the second, after a ride.
    let s = fightOf(G, FX.boss, OLLIES, { debt: owing(null, null) });
    s = withBlock(G, plays(G, s, ["ollie"]), 99);
    s = endTurn(G, s, "ride").state;
    const view = observe(G, cloneState(s)).screen as EncounterView;
    const ridden = (e: (typeof view.enemies)[number]) => (e.statuses as Record<string, number>)[STATUS.closing] ?? 0;
    expect(view.enemies.filter((e) => e.enemy === FOE.bailiff)).toHaveLength(2);
    expect(view.enemies.map(ridden)).toEqual(view.enemies.map(() => closingFor(lineTuning(G), 1)));
  });

  it("promise 9: a hit equal to the Block she has left does not bail a riding line", () => {
    // The Seven's 7 and closing in's 2 against 9 Block.
    const s = withBlock(G, plays(G, fightOf(G, testFight("edge_seven"), OLLIES), ["ollie"]), 9);
    const r = endTurn(G, s, "ride");
    expect(hitsOnHer(r.events)).toEqual([9]);
    expect(lineIn(G, r.state).tricks).toHaveLength(1);
    expect(lineIn(G, r.state).bails).toBe(0);
  });

  it("the net falls on a riding line of exactly its mark", () => {
    const s = withBlock(G, plays(G, fightOf(G, testFight("edge_net"), OLLIES), ["ollie", "ollie"]), 99);
    expect(landingOf(read(G, s), lineIn(G, s), foesOn(G, s)[0]!).count).toBe(12);
    const r = endTurn(G, s, "ride");
    expect(lineIn(G, r.state).bails).toBe(1);
  });

  it("promise 8: a line rides three turns, keeps every trick, and lands them all on the fourth", () => {
    let s = fightOf(G, FX.rail, OLLIES);
    for (let turn = 1; turn <= 3; turn++) {
      s = endTurn(G, withBlock(G, plays(G, s, ["ollie"]), 99), "ride").state;
      expect([lineIn(G, s).tricks.length, lineIn(G, s).ridden]).toEqual([turn, turn]);
    }
    s = plays(G, s, ["ollie"]);
    expect(landingOf(read(G, s), lineIn(G, s), foesOn(G, s)[0]!).deals).toBe(24);
  });

  it("a polish that takes the last trick of a riding line takes its Ridden too: the next foe that turn hits for its own number", () => {
    const s = withBlock(G, plays(G, fightOf(G, testFight("edge_polish"), OLLIES), ["ollie"]), 99);
    const r = endTurn(G, s, "ride");
    expect(hitsOnHer(r.events)).toEqual([7]);
    expect(lineIn(G, r.state).tricks).toEqual([]);
  });
});

// ---- a trick does what its words say, and no more (finding 14) ------------------------------------------------------

/** What a card's words say it adds and winds: "+N to the line", "A spin of two half turns." / "A spin of a half turn." */
function said(game: Game, key: CardKey): { readonly adds: number; readonly half: number } {
  const text = lineCardText(game, game.content.cards[key as never]!, 0)!;
  const adds = Number(/^\+(\d+) to the line/.exec(text)?.[1] ?? 0);
  const words: Readonly<Record<string, number>> = { a: 1, two: 2, three: 3, four: 4 };
  const m = /of (a|two|three|four) half turns?/.exec(text);
  return { adds, half: m === null ? 0 : words[m[1]!]! };
}

describe("a trick does what its words say, whatever the order", () => {
  it("promise 3, the words' half: every order of four spin tricks winds the half turns and adds the numbers their words say", () => {
    const hand: readonly CardKey[] = ["frontside_180", "kick_turn", "three_sixty", "five_forty"];
    const want = hand.map((k) => said(G, k));
    const orders = (xs: readonly CardKey[]): CardKey[][] => (xs.length <= 1 ? [[...xs]] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((o) => [x, ...o])));
    for (const order of orders(hand)) {
      // A rail: no spin trick adds the spot's 2.
      const s = plays(G, fightOf(G, FX.rail, [...STARTER, ...hand]), order);
      const l = lineIn(G, s);
      expect(l.half, order.join(" ")).toBe(want.reduce((n, w) => n + w.half, 0));
      expect(l.tricks.reduce((n, t) => n + t.adds, 0), order.join(" ")).toBe(want.reduce((n, w) => n + w.adds, 0));
    }
  });
});

// ---- a seized trick, a bail read, gifts held (findings 6 to 8) ----------------------------------------------------------

describe("what the line gives back and counts", () => {
  it("a Wright felled mid-fight gives back the trick he seized, to her discard pile, while the fight goes on", () => {
    // The Ollie is seized; a Kickflip (7, and the stairs' 2) fells the Wright, and 3 carries on to the wall. The hand is
    // planted from cards other than the Ollie, which a planted hand would take back from wherever it lies.
    let s = fightOf(G, testFight("edge_wright"), ["ollie", "kickflip", "brace", "brace", "brace", "brace", "brace"]);
    const [wright, wall] = foesOn(G, s) as [number, number];
    s = plays(G, s, ["ollie"]);
    s = endTurn(G, s, `land:${wall}`).state;
    const held = lineIn(G, s).seized.map((x) => x.uid);
    expect(held).toHaveLength(1);
    expect(read(G, s).enc.piles.exhausted).toContain(held[0]);
    s = plays(G, s, ["kickflip"]);
    s = endTurn(G, s, `land:${wright}`).state;
    expect(s.screen.screen).toBe("encounter");
    expect(lineIn(G, s).seized).toEqual([]);
    expect(read(G, s).enc.piles.exhausted).not.toContain(held[0]);
    const es = read(G, s);
    expect([...es.enc.piles.discard, ...es.enc.piles.hand.map((h) => h.uid), ...es.enc.piles.window, ...es.enc.piles.unseen]).toContain(held[0]);
  });

  it("Everybody Falls reads a bail of this fight: 10 more once the line has bailed", () => {
    const deck: readonly CardKey[] = ["everybody_falls", ...OLLIES];
    const plain = plays(G, fightOf(G, FX.rail, deck), ["everybody_falls"]);
    expect(landingOf(read(G, plain), lineIn(G, plain), foesOn(G, plain)[0]!).count).toBe(10);
    const fell = plays(G, edit(G, fightOf(G, FX.rail, deck), (es) => void (lineOf(es)!.bails = 1)), ["everybody_falls"]);
    expect(landingOf(read(G, fell), lineIn(G, fell), foesOn(G, fell)[0]!).count).toBe(20);
  });

  it("Owe It and Cracked Deck count every gift she holds, one whose Bailiff stands among them", () => {
    // At the boss, owing Speed: its Bailiff stands from the first turn, and the gift is still hers.
    const s = fightOf(G, FX.boss, ["owe_it", ...OLLIES], { debt: owing("speed"), parts: ["cracked_deck"] });
    expect(read(G, s).enc.enemies.some((e) => e.enemy === FOE.bailiff)).toBe(true);
    const p = plays(G, s, ["owe_it"]);
    const t = lineTuning(G);
    expect(lineIn(G, p).tricks.map((x) => x.adds)).toEqual([3 + t.parts.crackedDeck]);
    expect(landingOf(read(G, p), lineIn(G, p), foesOn(G, p)[0]!).count).toBe(3 + t.parts.crackedDeck + 4);
  });
});

// ---- a landing while Grabbed (finding 18) ------------------------------------------------------------------------------

describe("a landing on the grabber", () => {
  it("promise 6: a landing that fells the foe who grabbed her carries what is left on to the next foe standing", () => {
    let s = fightOf(G, testFight("edge_grab"), OLLIES);
    const [grab, wall] = foesOn(G, s) as [number, number];
    s = edit(G, s, (es) => {
      lineOf(es)!.grabbedBy = grab;
      es.enc.enemies.find((e) => e.uid === grab)!.hp = 5;
    });
    s = plays(G, s, ["ollie", "ollie"]);
    const wallHp = read(G, s).enc.enemies.find((e) => e.uid === wall)!.hp;
    const r = endTurn(G, s, `land:${grab}`);
    expect(read(G, r.state).enc.enemies.find((e) => e.uid === grab)).toBeUndefined();
    expect(wallHp - read(G, r.state).enc.enemies.find((e) => e.uid === wall)!.hp).toBe(12 - 5);
  });
});

// ---- the debt's edges: Speed, Bailiff's Receipt (findings 3, 15) ---------------------------------------------------------

describe("the debt at its edges", () => {
  /** The energy of the turn after a ride under full cover, at a fight of `key` with this run's debt state. */
  function energyAfterRide(key: string, debtState?: (r: DebtRun) => DebtRun): number {
    const s0 = fightOf(G, key, OLLIES, debtState === undefined ? {} : { debt: debtState });
    const s = withBlock(G, plays(G, s0, ["ollie"]), 99);
    return read(G, endTurn(G, s, "ride").state).enc.player.energy;
  }

  it("promise 15: Speed's energy comes with the gift alone: none without it, and none while its Bailiff stands", () => {
    const energy = G.content.economy.energy;
    expect(energyAfterRide(FX.rail)).toBe(energy);
    expect(energyAfterRide(FX.rail, owing("speed"))).toBe(energy + debtTuning(G).sizes.small.speed.energy);
    expect(energyAfterRide(FX.boss, owing("speed"))).toBe(energy);
  });

  it("Bailiff's Receipt brings a Bailiff in at half his health", () => {
    const bailiffHp = (parts: readonly string[]) => read(G, fightOf(G, FX.boss, OLLIES, { debt: owing(null), parts })).enc.enemies.find((e) => e.enemy === FOE.bailiff)!.hp;
    const full = bailiffHp([]);
    expect(full).toBe(debtTuning(G).bailiff.hp[0]);
    expect(bailiffHp(["bailiffs_receipt"])).toBe(Math.round(full * debtTuning(G).receipt));
  });
});

// ---- the rules follow the tuning (finding 20) -------------------------------------------------------------------------

describe("each module's rules as the game's tuning plays them", () => {
  it("say a fork arm's own rule beside cards worded for it, and the built arms for the pack", () => {
    const text = (g: Game, rid: string) => [line, debt].flatMap((m) => rulesOf(g, m as never)).find((r) => r.id === rid)?.text ?? "";
    for (const m of [line, debt]) expect(rulesOf(fixture, m as never)).toEqual(m.rules);
    const arm = withTuning({ unwind: "turn", scoutTwice: "drawOne", ridePays: "energy" }, fixture, { offer: "unasked", bailiff: { ...debtTuning(fixture).bailiff, scale: 150 } });
    expect(text(arm, "line.ride")).toContain("its spin does not");
    expect(text(arm, "line.scout")).toContain("also draws 1 card");
    expect(text(arm, "line.ride-pays")).toContain("1 more energy");
    expect(text(arm, "debt.gift")).toContain("asked or not");
    expect(text(arm, "debt.bailiff")).toContain("30, 45 or 60 health");
    expect(text(fixture, "line.ride-pays")).toBe("");
  });
});

// ---- the leaf's prices, pinned from above (finding 16) ------------------------------------------------------------------

describe("the leaf's prices, from above as from below", () => {
  it("an open line is worth less at the leaf than the same line landed now, its next hand aside", () => {
    // A ridden line of 18 at a rail with nothing left to draw: what it lands next turn is what it lands now, unwound.
    let s = fightOf(G, FX.rail, ["ollie", "ollie", "ollie"]);
    s = plays(G, s, ["ollie", "ollie", "ollie"]);
    s = edit(G, s, (es) => {
      const l = lineOf(es)!;
      l.ridden = 1;
      es.enc.piles.window = [];
      es.enc.piles.unseen = [];
      es.enc.piles.discard = [];
    });
    const es = read(G, s);
    const l = lineIn(G, s);
    const landed = FOE_HP * landingOf(es, l, foesOn(G, s)[0]!).deals;
    expect(lineValue(es, l)).toBeGreaterThan(0);
    expect(lineValue(es, l)).toBeLessThan(landed);
  });

  it("a gift a 720 let off is worth what it saves in the fights ahead, each gift more", () => {
    const free = (gifts: Gift[]) => (r: DebtRun): DebtRun => ({ ...r, free: gifts });
    const v = (gifts: Gift[]) => {
      const s = fightOf(G, FX.rail, OLLIES, { debt: free(gifts) });
      return debtValue(read(G, s), debtIn(G, s));
    };
    expect(v(["nerve"])).toBeGreaterThan(v([]));
    expect(v(["nerve", "luck"])).toBeGreaterThan(v(["nerve"]));
  });
});
