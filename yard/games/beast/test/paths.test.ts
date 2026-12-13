// The core paths the cage leans on, proved on core before the cage is built on them (T4 unit paths; synthesis 13.4 and
// 20.1 item 1). Each runs the engine as it plays, with the throwaway modules of helpers/paths-fixture.ts: no rule of the
// cage or the dare is in it, so a failure here is core's and an ask to the harness.

import { describe, expect, it } from "vitest";
import type { CaseDef, EncSim, EventBlock, Game, GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, hitBonusStatus, legalAction, legalActions, observe, statusTableOf, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import type { BetRun, BetState, BoxRun, BoxState } from "./helpers/paths-fixture.ts";
import { BET, BET_CARD, BOX, CALLS, GUARD, HOLD_PRICE, MOTH, MOTH_HIT, ONE, PRIZE, PRIZE_STACKS, READ, SCARE, SLAM, TWO, lateGame, pathsGame } from "./helpers/paths-fixture.ts";

const game = pathsGame;
const HP = 60;
const GUARDS = Array.from({ length: 9 }, () => GUARD);

function fight(c: CaseDef, deck: readonly string[], g: Game = game): GameState {
  const setup = { caseId: c.id, difficulty: "regular" as const, soured: false, deck: deck.map((card) => ({ card: card as never, upgraded: false })), relics: [], flags: [], hp: HP };
  return encounterState(g, setup, 7);
}

const read = (s: GameState, g: Game = game): EncSim => encSim({ game: g, state: s, log: createLog(false) });

function edit(s: GameState, change: (es: EncSim) => void): GameState {
  const c = cloneState(s);
  change(read(c));
  return c;
}

function act(s: GameState, key: string, g: Game = game): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(g, s, key);
  if (l === null) throw new Error(`${key} is not legal: ${legalActions(g, s).map((x) => x.key).join(" ")}`);
  const r = step(g, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${key} was rejected`);
  return { state: r.state, events: r.events };
}

function flat(entries: readonly LogEntry[]): GameEvent[] {
  return entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
}

/** Every block of this kind, however deep. */
function blocks(entries: readonly LogEntry[], kind: string): EventBlock[] {
  return entries.flatMap((x) => ("block" in x ? [...(x.block === kind ? [x] : []), ...blocks(x.children, kind)] : []));
}

/** The amounts of each hit on the player inside the named thing's acts. */
const hitsBy = (events: readonly LogEntry[], name: string): number[] =>
  blocks(events, "enemyAct")
    .filter((b) => b.label === name)
    .flatMap((b) => flat(b.children))
    .flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));

const handOf = (s: GameState, card: string): number => read(s).enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === card)!.uid;
const boxOf = (s: GameState): BoxState => read(s).enc.mech![BOX] as unknown as BoxState;
const betOf = (s: GameState, g: Game = game): BetState => read(s, g).enc.mech![BET] as unknown as BetState;

/** The hand set to these cards of the deck, in order, and the rest of the deck in the draw pile. */
function withHand(s: GameState, cards: readonly string[]): GameState {
  return edit(s, (es) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const picked: number[] = [];
    for (const c of cards) picked.push(all.find((u) => es.run.deck[u]!.card === c && !picked.includes(u))!);
    es.enc.piles.hand = picked.map((uid) => ({ uid: uid as never, paired: false }));
    es.enc.piles.window = [];
    es.enc.piles.unseen = all.filter((u) => !picked.includes(u));
    es.enc.piles.discard = [];
  });
}

describe("the core paths the cage leans on (13.4, 20.1 item 1)", () => {
  it("path 1: a card's word cages things in the middle of a turn, at once, and the fight goes on while others stand", () => {
    const s0 = withHand(fight(TWO, [SCARE, SLAM, ...GUARDS]), [SCARE, SLAM, GUARD]);
    const [a, b] = read(s0).enc.enemies.map((e) => e.uid);
    const s1 = act(s0, `play:${handOf(s0, SCARE)}:e${a}`).state;
    // At 0 it stays on the board until a door shuts on it.
    expect(read(s1).enc.enemies.map((e) => [e.uid, e.hp])).toEqual([[a, 0], [b, read(s0).enc.enemies[1]!.hp]]);
    const { state, events } = act(s1, `play:${handOf(s1, SLAM)}`);
    // The card's word removed it in that play, as one caged.
    expect(flat(events).filter((e) => e.e === "defeated")).toEqual([{ e: "defeated", enemy: a, how: "killed", caged: true }]);
    expect(read(state).enc.defeated.map((d) => d.caged)).toEqual([a]);
    expect(boxOf(state).marks).toEqual([{ heads: 1, mid: true }]);
    // The other stands and the turn goes on: no turn end ran, and the player can still play and end the turn.
    const es = read(state);
    expect(state.screen.screen).toBe("encounter");
    expect([es.enc.outcome, es.enc.phase, es.enc.turn]).toEqual([null, "player", 1]);
    expect(es.enc.enemies.map((e) => e.uid)).toEqual([b]);
    expect(boxOf(state).turnEnds).toBe(0);
    expect(legalActions(game, state).map((l) => l.key)).toEqual(expect.arrayContaining(["endTurn:press", "endTurn:hold", `play:${handOf(state, GUARD)}`]));
  });

  /** The bet, a Scare and a Slam on the room's one moth, in the game given: the fight's end state and its log. */
  function slamLast(g: Game): { readonly state: GameState; readonly events: readonly EventBlock[]; readonly from: number | null } {
    const s0 = withHand(fight(ONE, [BET_CARD, SCARE, SLAM, ...GUARDS], g), [BET_CARD, SCARE, SLAM]);
    const moth = read(s0, g).enc.enemies[0]!.uid;
    let s = act(s0, `play:${handOf(s0, BET_CARD)}`, g).state;
    const from = betOf(s, g).from;
    s = act(s, `play:${handOf(s, SCARE)}:e${moth}`, g).state;
    return { ...act(s, `play:${handOf(s, SLAM)}`, g), from };
  }

  it("path 2 (G3, LN248): a cage in the middle of a turn that takes the room's last thing wins at once; the risk module's say reads the mark first, its turn end never runs, both closes run", () => {
    const { state, events, from } = slamLast(game);
    // The bet noted where the box's marks stood as it was taken.
    expect(from).toBe(0);
    // Won in that play, on the first turn, with no turn end in between.
    expect(state.screen.screen).not.toBe("encounter");
    expect(state.run.lastEncounter).toMatchObject({ result: "victory", turns: 1 });
    expect(blocks(events, "endTurn")).toEqual([]);
    const evs = flat(events);
    expect(evs.findIndex((e) => e.e === "defeated")).toBeLessThan(evs.findIndex((e) => e.e === "encounterEnded"));
    const boxRun = state.run.mech![BOX] as unknown as BoxRun;
    const betRun = state.run.mech![BET] as unknown as BetRun;
    // Both modules' run close ran, once each.
    expect([boxRun.closes, betRun.closes]).toEqual([1, 1]);
    // The risk module's say ran before its close (the close was given the say's record), and it read the box's state as
    // the card's word left it: the door's mark, appended before the cage, with no turn end heard.
    expect(betRun.last!.said).toEqual([{ marks: [{ heads: 1, mid: true }], heard: 0 }]);
    expect(boxRun.last!.marks).toEqual([{ heads: 1, mid: true }]);
    // Neither module's turn end ran.
    expect([boxRun.last!.turnEnds, betRun.last!.turnEnds]).toEqual([0, 0]);
  });

  it("path 2, the order it rests on: the say runs inside defeatEnemies, so a mark appended after the cage is one it never reads", () => {
    const { state } = slamLast(lateGame);
    const betRun = state.run.mech![BET] as unknown as BetRun;
    const boxRun = state.run.mech![BOX] as unknown as BoxRun;
    expect(state.run.lastEncounter).toMatchObject({ result: "victory", turns: 1 });
    expect(betRun.last!.said).toEqual([{ marks: [], heard: 0 }]);
    expect(boxRun.last!.marks).toEqual([{ heads: 1, mid: true }]);
  });

  it("path 3: a thing an enemy's word brings in through addEnemy comes in, shows its intent, and acts a turn later", () => {
    const s0 = fight(CALLS, GUARDS);
    const { state: s1, events: e1 } = act(s0, "endTurn:press");
    const arrived = flat(e1).flatMap((e) => (e.e === "arrived" ? [e] : []));
    expect(arrived.map((e) => e.def)).toEqual([MOTH]);
    const moth = arrived[0]!.enemy;
    expect(boxOf(s1).arrived).toEqual([moth]);
    // It does not act on the enemy turn it came in on: only the caller did.
    expect(blocks(e1, "enemyAct").map((b) => b.label)).toEqual(["Caller"]);
    // It stands and shows its intent for the next enemy turn, on the screen as in the state.
    const es1 = read(s1);
    expect(es1.enc.enemies.find((e) => e.uid === moth)?.intent).not.toBeNull();
    const view = observe(game, s1).screen;
    expect(view.view === "encounter" ? view.enemies.find((e) => e.uid === moth)?.intent ?? null : null).not.toBeNull();
    // A turn later it acts: its hit reaches the player.
    const { events: e2 } = act(s1, "endTurn:press");
    expect(hitsBy(e2, "Moth")).toEqual([MOTH_HIT]);
  });

  it("path 4: a held door's price through loseHp takes health past Block, and Block is unchanged", () => {
    const s0 = withHand(fight(ONE, GUARDS), [GUARD]);
    const s1 = act(s0, `play:${handOf(s0, GUARD)}`).state;
    const block = read(s1).enc.player.block;
    expect(block).toBeGreaterThan(HOLD_PRICE);
    const { state, events } = act(s1, "endTurn:hold");
    expect(boxOf(state).held).toEqual([{ hpBefore: HP, hpAfter: HP - HOLD_PRICE, blockBefore: block, blockAfter: block }]);
    // In the turn end's log: health lost with no hit, and no Block moved.
    const turnEnd = flat(blocks(events, "endTurn")[0]!.children);
    expect(turnEnd.filter((e) => e.e === "hp")).toEqual([{ e: "hp", unit: { unit: "player" }, delta: -HOLD_PRICE, after: HP - HOLD_PRICE, cause: "bleeding" }]);
    expect(turnEnd.filter((e) => e.e === "hit" || e.e === "block")).toEqual([]);
  });

  it("path 5: a card [box draw, core topdeck, box loud] runs its trailing word after the hand choice resolves", () => {
    const s0 = withHand(fight(ONE, [READ, ...GUARDS]), [READ, GUARD]);
    const card = handOf(s0, READ);
    const s1 = act(s0, `play:${card}`).state;
    const es1 = read(s1);
    // The box drew two through core, then the put-back paused the card: its last word has not run.
    expect(boxOf(s1).drawn).toBe(2);
    expect(es1.enc.piles.hand.length).toBe(3);
    expect(es1.enc.pending?.choice).toMatchObject({ choice: "topdeck", remaining: 1 });
    expect(boxOf(s1).heard.map((h) => h.ev)).toEqual(["draw"]);
    expect(legalActions(game, s1).map((l) => l.key)).toEqual(es1.enc.piles.hand.map((h) => `chooseCard:${h.uid}`));
    const put = es1.enc.piles.hand[0]!.uid;
    const s2 = act(s1, `chooseCard:${put}`).state;
    const es2 = read(s2);
    // The chosen card is the next one drawn, and then the card's last word ran, with the card as its source.
    expect(es2.enc.pending).toBeNull();
    expect(es2.enc.piles.window[0]).toBe(put);
    expect(boxOf(s2).heard.map((h) => [h.ev, h.card])).toEqual([["draw", card], ["loud", card]]);
  });

  it("path 6: a prize's hesitate skips the thing's whole move; the defining module's turn start then adds hit-bonus stacks, and its next hit carries them", () => {
    const s0 = withHand(fight(ONE, [PRIZE, ...GUARDS]), [PRIZE]);
    const moth = read(s0).enc.enemies[0]!.uid;
    const s1 = act(s0, `play:${handOf(s0, PRIZE)}:e${moth}`).state;
    expect(read(s1).enc.enemies[0]!.intent?.hesitate).toBe(true);
    expect(boxOf(s1).lost).toEqual([moth]);
    const { state: s2, events: e1 } = act(s1, "endTurn:press");
    // Its whole move was skipped: no hit, and the box's word inside the move did not run either.
    expect(hitsBy(e1, "Moth")).toEqual([]);
    expect(boxOf(s2).ticks).toBe(0);
    // At the next turn's start the box gave it stacks for the move it lost.
    const bonus = hitBonusStatus(statusTableOf(game));
    expect((read(s2).enc.enemies[0]!.statuses as Readonly<Record<string, number>>)[bonus]).toBe(PRIZE_STACKS);
    expect(boxOf(s2).lost).toEqual([]);
    // Its next hit carries them, and its whole move runs.
    const { state: s3, events: e2 } = act(s2, "endTurn:press");
    expect(hitsBy(e2, "Moth")).toEqual([MOTH_HIT + PRIZE_STACKS]);
    expect(boxOf(s3).ticks).toBe(1);
  });
});
