// Beast's client engine on the cage (engine.tsx, turn.tsx, slice.tsx; the T7 architect's unit "engine", round 10,
// 2026-12-15): what the shell, the readers of runs and the sim's players lean on. Both ends of the turn are the pack's
// own keys; each end's offer is what its press does, on a shut, on a short cage held and on a short cage burst; a card's
// preview is the cage after the play; the owner's soft lock (LN152, LN155, LN156) on the cage; a new run opens on a cold
// open; a run's keys replay to the same state, each step's fold ending on its view; his block's days and the heads in
// his cells; the fallen on a fight's floor; and the rest page.

import { describe, expect, it } from "vitest";
import type { GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Difficulty, Log, LogEntry } from "../../../../packages/shell/src/game.ts";
import { encounterState, makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { PREFIX, thingId, trophyId } from "../../content/keys.ts";
import type { ThingKey } from "../../content/keys.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { CAGE } from "../../mechanics/types.ts";
import type { CageRun, CageState, TrophyKey } from "../../mechanics/types.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { RUN_ENDS, endLine } from "../cage.tsx";
import { engine } from "../engine.tsx";
import type { BeastEvent, BeastObs, BeastState, CageView } from "../shape.tsx";

// ---- helpers -------------------------------------------------------------------------------------------------------------

const encOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};
const cageOf = (s: GameState): CageState => encOf(s).mech![CAGE] as unknown as CageState;

/** A fight of the pack (a case by its key) on a seed and a difficulty, its first hand made of `hand` (an example's opening position). */
function fightOf(key: string, deck: readonly KindKey[], hand: readonly KindKey[], seed = 4, difficulty: Difficulty = "regular", relics: readonly TrophyKey[] = [], hp = 70): BeastState {
  const s = cloneState(encounterState(asItWas(game), { caseId: caseId(`${PREFIX}${key}`), difficulty, soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: relics.map(trophyId), flags: [], hp }, seed));
  const p = encOf(s).piles;
  const unseen = [...p.unseen, ...p.hand.map((h) => h.uid)];
  p.hand = [];
  for (const k of hand) {
    const uid = unseen.find((u) => s.run.deck[u]!.card === kindId(k));
    if (uid === undefined) throw new Error(`no ${k} left in the deck`);
    unseen.splice(unseen.indexOf(uid), 1);
    p.hand.push({ uid, paired: false });
  }
  p.unseen = unseen;
  // SCP-173's room is these tests' big thing and two small ones: its third moth (2026-12-22) stays out.
  if (key === "room_173") encOf(s).enemies.splice(3);
  // The two chairs' room is their plain END TURN over a full cage. Its Site Security would shut the door himself at once
  // (2026-12-23), so he asks nothing here.
  if (key === "chairs") for (const [uid, foe] of Object.entries(cageOf(s).foes ?? {})) if (foe.ask === "guard") delete (cageOf(s).foes as Record<string, unknown>)[uid];
  return s;
}

const thing = (s: BeastState, k: ThingKey, n = 0): number => encOf(s).enemies.filter((e) => e.enemy === thingId(k))[n]!.uid as number;
const card = (s: BeastState, k: KindKey, n = 0): number => encOf(s).piles.hand.map((h) => h.uid as number).filter((u) => s.run.deck[u as never]!.card === kindId(k))[n]!;
const playKey = (s: BeastState, k: KindKey, at: number | null = null): ActionKey => (at === null ? `play:${card(s, k)}` : `play:${card(s, k)}:e${at}`) as ActionKey;

type Act = { readonly key: ActionKey; readonly from: BeastState; readonly state: BeastState; readonly before: BeastObs; readonly after: BeastObs; readonly log: Log<BeastEvent>; readonly shown: Log<BeastEvent> };

function act(s: BeastState, key: ActionKey): Act {
  const before = engine.observe(s);
  if (!engine.legal(before).some((l) => l.key === key)) throw new Error(`${key} is not offered: ${engine.legal(before).map((l) => l.key).join(" ")}`);
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  return { key, from: s, state: r.state, before, after, log: r.log, shown: engine.shown(r.log, before, after) };
}

const events = (log: Log<BeastEvent>): GameEvent[] => log.flatMap((x: LogEntry<BeastEvent>): GameEvent[] => ("children" in x ? events(x.children) : [x as GameEvent]));

/**
 * The owner's fight (LN155, LN156): The Tenant, a D-Class alone, on Hard, run seed 3919102971. The opening the owner
 * played on the pen, on the cage: two Surprise! take the moth four past its nerve, so it runs in pushing 8, and Put Up
 * Bars stands 6 bars against it. The cage is 2 short. Two Ducks stay in hand.
 */
const TENANT_SEED = 3919102971;
function tenantShort(): BeastState {
  const s0 = fightOf("tenant", STARTER, ["surprise", "surprise", "put_up_bars", "duck", "duck"], TENANT_SEED, "hard");
  const moth = thing(s0, "moth");
  let s = act(s0, playKey(s0, "surprise", moth)).state;
  s = act(s, playKey(s, "surprise", moth)).state;
  return act(s, playKey(s, "put_up_bars")).state;
}

// ---- both ends of the turn are the pack's own keys -----------------------------------------------------------------------

// ---- each end's offer is what its press does -------------------------------------------------------------------------------

describe("each end's offer is what its press does", () => {
  // Regression (T7 r10 p1, looker-screen 2, 2026-12-15): the boss's last END TURN at 2 health said only "they hit you for
  // 8, and 3 gets past your Block", and the press ended the run.
  it("says an end that takes the last of his health ends the run, and no other", () => {
    const burst = (hp: number) => {
      const s = cloneState(tenantShort());
      const past = engine.observe(s).turn!.ends.find((e) => e.payload === "press")!.hits.afterBlock;
      s.run.hp = past + hp;
      const press = engine.observe(s).turn!.ends.find((e) => e.payload === "press")!;
      return { press, over: act(s, press.key).state.screen.screen === "over" };
    };
    const dies = burst(0);
    expect(dies.over).toBe(true);
    expect(dies.press.endsRun).toBe(true);
    expect(endLine(dies.press)).toContain(RUN_ENDS);
    const lives = burst(1);
    expect(lives.over).toBe(false);
    expect(lives.press.endsRun).toBe(false);
    expect(endLine(lives.press)).not.toContain(RUN_ENDS);
  });
});

// ---- a card's preview -----------------------------------------------------------------------------------------------------

describe("a play that shows a move", () => {
  // Regression (2026-12-24): on Hard a look at a hiding thing's move was free, and so was one at what the field would take.
  it("can't be taken back once it found a hiding thing, or the field took one card of several at random", () => {
    const takesBack = (f: { readonly s: GameState }, key: string): boolean => engine.undoable({ t: "play" } as never, act(f.s as BeastState, key as ActionKey).log, f.s as BeastState);
    const quiet = foeFight(["beast_a2_balloons", "security"], ["surprise", "surprise"], { room: "a2_quiet_room" });
    const { screen } = engine.observe(quiet.s as BeastState);
    const seen = screen.view === "encounter" ? (screen.mech![CAGE] as unknown as CageView).things : [];
    const [open, hides] = [false, true].map((h) => seen.find((t) => t.marks.some((m) => m.id === "hiding") === h)!.uid);
    expect([open, hides].map((uid) => takesBack(quiet, `play:${quiet.hand[0]}:e${uid}`))).toEqual([true, false]);
    const found = act(quiet.s as BeastState, `play:${quiet.hand[0]}:e${hides}` as ActionKey).state;
    expect(takesBack({ s: found }, `play:${quiet.hand[1]}:e${hides}`), "it is found already").toBe(true);
    // The Grey Man's field takes a card as every second one is done: out of two it is a roll, and the last one is no news.
    const grey = (n: number) => {
      const f = foeFight(["grey"], Array.from({ length: n }, () => "duck" as const));
      return { f, s: act(f.s as BeastState, `play:${f.hand[0]}` as ActionKey).state };
    };
    expect([4, 3].map(grey).map(({ f, s }) => takesBack({ s }, `play:${f.hand[1]}`))).toEqual([false, true]);
  });
});

describe("a choice from the hand (Give It Away's topdeck)", () => {
  it("leaves no turn while it waits, and a draw card's preview shows nothing of what it would draw", () => {
    const s0 = fightOf("chairs", [...STARTER, "give_away"], ["give_away", "surprise", "duck", "put_up_bars", "hello"]);
    const before = engine.observe(s0).turn!.previews[playKey(s0, "give_away")]!;
    expect(before).toMatchObject({ bars: 0, push: 0, block: 0, runsIn: [] });
    const pick = (o: BeastObs) => engine.legal(o).find((l) => l.action.t === "chooseCard")!.key;
    const given = act(s0, playKey(s0, "give_away"));
    const a = act(given.state, pick(given.after));
    expect(a.after.screen.view === "encounter" && a.after.screen.pending?.choice).toBe("topdeck");
    expect(a.after.turn).toBeNull();
    expect(engine.legal(a.after).some((l) => l.action.t === "endTurn")).toBe(false);
    expect(act(a.state, pick(a.after)).after.turn).not.toBeNull();
  });
});

// ---- the owner's soft lock, on the cage (LN152, LN153, LN155, LN156) ------------------------------------------------------------

// ---- a save ------------------------------------------------------------------------------------------------------------------

// ---- a new run, and a run's keys ---------------------------------------------------------------------------------------------

/** A run played by the sim's player through this engine from a new run, holding the door the first time the pack offers it, until `enough` holds or it ends. */
type Run = { readonly start: BeastState; readonly keys: readonly ActionKey[]; readonly steps: readonly Act[]; readonly done: boolean };
function playRun(seed: number, difficulty: Difficulty, enough: (keys: readonly ActionKey[], s: BeastState) => boolean, cap = 800): Run {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "t2" }));
  const start = engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh);
  let s = start;
  const keys: ActionKey[] = [];
  const steps: Act[] = [];
  while (steps.length < cap) {
    const offered = engine.legal(engine.observe(s)).map((l) => l.key);
    const held = keys.includes("endTurn:hold" as ActionKey);
    const next = !held && offered.includes("endTurn:hold" as ActionKey) ? ["endTurn:hold" as ActionKey] : player.next(s);
    for (const key of next) {
      const a = act(s, key);
      keys.push(key);
      steps.push(a);
      s = a.state;
      if (enough(keys, s)) return { start, keys, steps, done: true };
      if (engine.ended(a.log) !== null) return { start, keys, steps, done: false };
    }
  }
  return { start, keys, steps, done: false };
}

describe("a run's keys", () => {
  it("replay to the same state: plays, both ends, a stop of the Site's plan and a reward, each step's fold ending on its view", () => {
    const has = (keys: readonly ActionKey[], s: BeastState) =>
      keys.some((k) => k.startsWith("play:")) &&
      keys.includes("endTurn:press" as ActionKey) &&
      keys.includes("endTurn:hold" as ActionKey) &&
      keys.some((k) => k.startsWith("travel")) &&
      keys.some((k) => /^(takeCard|skipCard|takeRelic|leaveRelic)/.test(k)) &&
      s.screen.screen !== "over";
    let run: Run | null = null;
    for (const seed of [2, 3, 5, 7, 11, 13, 17, 19]) {
      const r = playRun(seed, "regular", has);
      if (r.done) {
        run = r;
        break;
      }
    }
    if (run === null) throw new Error("no seed's run had plays, both ends, a stop and a reward");
    const fresh = engine.newRun({ seed: run.start.run.seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
    expect(fresh).toEqual(run.start);
    const again = run.keys.reduce((s, k) => {
      const r = engine.step(s, k);
      if (!r.ok) throw new Error(`${k} was refused on replay: ${r.reason}`);
      return r.state;
    }, fresh);
    expect(again).toEqual(run.steps.at(-1)!.state);
    for (const a of run.steps) {
      const folded = events(a.shown).reduce((v, e) => engine.fold(v, e), engine.present(a.from));
      expect([a.key, engine.differ(folded, engine.present(a.state))]).toEqual([a.key, null]);
    }
    // On the reward page after a won fight: the fight just won, and his cells counted once.
    const reward = run.steps.find((a) => a.after.screen.view === "reward" && a.from.screen.screen === "encounter")!;
    expect(reward.after.wonLast).toBe(reward.state.run.lastEncounter!.case);
    const cells = (reward.state.run.mech![CAGE] as unknown as CageRun).cells;
    expect(reward.after.inCells).toBe(cells.reduce((n, c) => n + c.heads, 0));
    expect(reward.after.inCells).toBeGreaterThan(0);
    expect(reward.after.turn).toBeNull();
  });
});

// ---- his block, his cells and the fallen -------------------------------------------------------------------------------------

// ---- the slice ---------------------------------------------------------------------------------------------------------------------

// ---- a run in a later act (acts.ts; the G2 fixtures unit, 2026-12-17) -----------------------------------------------------

