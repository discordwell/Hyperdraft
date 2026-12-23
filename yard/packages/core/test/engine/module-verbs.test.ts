// Verbs a module calls in a fight (harness unit HW-b): Block taken off a unit (ask delve A3-block-strip), a foe moved
// in the line (A3-move-foe), a card lost for the run (last-train T3-lose-for-run), the hero's Block a module keeps
// through the next turn's start (A3-guard-stays), and the cards of the hand it keeps as the turn ends. On the scaffold's pack.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, Game, GameEvent, GameState, Mechanic } from "../../src/index.ts";
import { addBlock, caseId, cloneState, createLog, encSim, foldEvents, legalActions, loseBlock, loseForRun, moveEnemy, newRun, projectView, seed, statusTableOf, step } from "../../src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const flat = (blocks: readonly unknown[]): GameEvent[] => blocks.flatMap((b) => ("block" in (b as object) ? flat((b as { children: readonly unknown[] }).children) : [b as GameEvent]));

/** A run of `game` in its first fight, with a fight sim on a copy. */
function fight(game: Game = scaffold): { state: GameState; es: EncSim } {
  const state = cloneState(newRun(game, { seed: seed(3), difficulty: "regular" }));
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  const log = createLog(true);
  log.open("play", "test");
  return { state, es: encSim({ game, state, log }) };
}

describe("a module's verbs in a fight", () => {
  it("takes Block off the hero or a foe, no more than there is, with its event", () => {
    const { es } = fight();
    addBlock(es, { unit: "player" }, 5);
    expect(loseBlock(es, { unit: "player" }, 3)).toBe(3);
    expect(es.enc.player.block).toBe(2);
    expect(loseBlock(es, { unit: "player" }, 9)).toBe(2);
    expect(es.enc.player.block).toBe(0);
    const foe = es.enc.enemies[0]!;
    addBlock(es, { unit: "enemy", uid: foe.uid }, 4);
    expect(loseBlock(es, { unit: "enemy", uid: foe.uid }, 10)).toBe(4);
    es.log.close();
    expect(flat(es.log.take()).filter((e) => e.e === "block").map((e) => (e as { delta: number }).delta)).toEqual([5, -3, -2, 4, -4]);
  });

  it("moves a foe in the line, the others keeping their order", () => {
    const three = { ...scaffold, content: { ...scaffold.content, acts: scaffold.content.acts.map((a) => ({ ...a, coldOpens: [caseId("scaffold_last")] })) } } as unknown as Game;
    const { state, es } = fight(three);
    const order = es.enc.enemies.map((e) => e.uid);
    expect(order.length).toBe(3);
    moveEnemy(es, order[2]!, 0);
    expect(es.enc.enemies.map((e) => e.uid)).toEqual([order[2], order[0], order[1]]);
    // Each move is said, so a view folded from the events has the line as the fight has it; a foe there already says nothing.
    moveEnemy(es, order[2]!, 9);
    moveEnemy(es, order[1]!, 1);
    expect(es.enc.enemies.map((e) => e.uid)).toEqual(order);
    es.log.close();
    const moves = flat(es.log.take()).filter((e) => e.e === "moved");
    expect(moves).toEqual([{ e: "moved", enemy: order[2], at: 0 }, { e: "moved", enemy: order[2], at: 2 }]);
    const start = projectView(state);
    expect(foldEvents(start, moves as never, statusTableOf(three)).encounter!.enemies.map((e) => e.uid)).toEqual(order);
    expect(foldEvents(start, moves.slice(0, 1) as never, statusTableOf(three)).encounter!.enemies.map((e) => e.uid)).toEqual([order[2], order[0], order[1]]);
  });

  it("loses a card for the run: out of the fight now, out of the deck as the fight ends, logged as a removal", () => {
    const { state, es } = fight();
    const uid = es.enc.piles.hand[0]!.uid;
    loseForRun(es, uid);
    expect(es.enc.piles.hand.some((h) => h.uid === uid)).toBe(false);
    expect(es.enc.piles.exhausted).toContain(uid);
    es.log.close();
    // The fight won at once: the card leaves the deck as it closes.
    let s = state;
    for (const e of (s.screen as { enc: { enemies: { hp: number }[] } }).enc.enemies) e.hp = 1;
    for (let i = 0; i < 40 && s.screen.screen === "encounter"; i++) {
      const legal = legalActions(scaffold, s);
      const a = legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.action.t === "endTurn") ?? legal[0]!;
      const r = step(scaffold, s, a.action, { events: true });
      if (!r.ok) throw new Error("refused");
      if (r.state.screen.screen !== "encounter") expect(flat(r.events).some((e) => e.e === "cardRemoved" && e.card === uid)).toBe(true);
      s = r.state;
    }
    expect(s.run.deck[uid]).toBeUndefined();
  });
});

describe("Block a module keeps", () => {
  const keeper: Mechanic = { ...scaffold.rules.mechanics.defining, keepsBlock: () => 3 };
  const game = { ...scaffold, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining: keeper } } } as Game;
  const blockNextTurn = (g: Game): number => {
    let s = cloneState(newRun(g, { seed: seed(3), difficulty: "regular" }));
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    s.screen.enc.player.block = 7;
    const end = legalActions(g, s).find((l) => l.action.t === "endTurn")!;
    const r = step(g, s, end.action);
    if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("the fight ended");
    s = r.state;
    return (s.screen as { enc: { player: { block: number } } }).enc.player.block;
  };

  it("stands through the next turn's start, up to what the module keeps; with none kept, rule 13 drops it all", () => {
    // The foes hit as their turn comes; what is left after their hits is kept up to 3.
    const kept = blockNextTurn(game);
    expect(kept).toBeGreaterThan(0);
    expect(kept).toBeLessThanOrEqual(3);
    expect(blockNextTurn(scaffold)).toBe(0);
  });

  it("is a foe's for the foes the module names, and its neighbour's goes as its turn comes", () => {
    const three = { ...scaffold, content: { ...scaffold.content, acts: scaffold.content.acts.map((a) => ({ ...a, coldOpens: [caseId("scaffold_last")] })) } } as unknown as Game;
    const left = (keeps: (foe: number) => boolean): number[] => {
      const defining: Mechanic = { ...scaffold.rules.mechanics.defining, foesKeepBlock: (_es, _s, foe) => keeps(foe) };
      const g = { ...three, rules: { ...three.rules, mechanics: { ...three.rules.mechanics, defining } } } as Game;
      const s = cloneState(newRun(g, { seed: seed(3), difficulty: "regular" }));
      if (s.screen.screen !== "encounter") throw new Error("no fight");
      for (const e of s.screen.enc.enemies) e.block = 50;
      const r = step(g, s, legalActions(g, s).find((l) => l.action.t === "endTurn")!.action);
      if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("the fight ended");
      return r.state.screen.enc.enemies.map((e) => e.block);
    };
    const none = left(() => false), first = left((foe) => foe === 1);
    expect(first).toEqual([none[0]! + 50, ...none.slice(1)]);
  });
});

describe("cards of the hand a module keeps", () => {
  it("stay in the hand as the turn ends, in their place, beside the next turn's whole draw; one not in the hand is passed over", () => {
    const start = cloneState(newRun(scaffold, { seed: seed(3), difficulty: "regular" }));
    if (start.screen.screen !== "encounter") throw new Error("no fight");
    const hand = start.screen.enc.piles.hand.map((h) => h.uid);
    const keeping = (uids: readonly CardUid[]): Game => {
      const defining: Mechanic = { ...scaffold.rules.mechanics.defining, keepsHand: () => uids };
      return { ...scaffold, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining } } } as Game;
    };
    const nextHand = (g: Game): CardUid[] => {
      const r = step(g, cloneState(start), legalActions(g, start).find((l) => l.action.t === "endTurn")!.action);
      if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("the fight ended");
      return r.state.screen.enc.piles.hand.map((h) => h.uid);
    };
    const plain = nextHand(scaffold);
    const two = [hand[2]!, hand[0]!];
    const kept = nextHand(keeping([...two, 999 as CardUid]));
    expect(kept.slice(0, 2)).toEqual([hand[0], hand[2]]);
    expect(kept.length).toBe(plain.length + 2);
    expect(plain.length).toBe(nextHand(keeping([])).length);
  });
});
