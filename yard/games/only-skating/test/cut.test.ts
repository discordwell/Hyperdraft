// The session arm's cut and the run's side of the debt (unit debt-fight; docs/yard/only-skating/mechanic/synthesis.md 3,
// 9.2; promises 46 and 51): each fight she wins that a Bailiff leaves unpaid takes `cut.maxHp` of her most health, never under 30,
// written once as a receipt; the codex arm takes none and the debt stays; Regrowth's health. The fights are the
// fixture's (test/helpers/fixture.ts), won by felling every foe through core and closed through the engine.

import { describe, expect, it } from "vitest";
import type { Game, GameEvent, GameState, LogEntry, Mechanic } from "../../../packages/core/src/index.ts";
import { createLog, defeatEnemies, encSim, finishEncounter, loseHp } from "../../../packages/core/src/index.ts";
import { debt } from "../mechanics/debt/index.ts";
import { debtRunClose } from "../mechanics/debt/run.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import type { BlessingId, DebtRun, DebtState, Kind } from "../mechanics/types.ts";
import { DEBT } from "../mechanics/types.ts";
import { debtIn, endTurn, fightOf, flat, nextFight, play, read } from "./helpers/fight.ts";
import { FOE, FX, NO_ADDS, failsAsExample, fixture as packFixture, foesOn, handUid, plantHand, withTuning } from "./helpers/fixture.ts";

// Each line here is sized to leave a foe standing with the line's additions off (helpers/fixture.ts `NO_ADDS`; T5 r7,
// LN665): with them the landing that pays the debt fells the fight's foes, and the fight ends before the Bailiff is read.
const fixture = withTuning(NO_ADDS, packFixture);

const DECK = ["ollie", "ollie", "ollie", "ollie", "ollie", "brace", "brace", "brace", "brace", "boneless"];

const BLESSING: Readonly<Record<Kind, BlessingId>> = { spin: "frenzy", grind: "callus", hands: "loophole", flip: "afterglow" };

/** The debt's run state owing one debt to each of these gods, oldest first, each with its blessing asleep (or the one given). */
const owing =
  (gods: readonly Kind[], blessing: Partial<Record<number, BlessingId>> = {}) =>
  (r: DebtRun): DebtRun => ({
    ...r,
    blessings: gods.map((god, i) => ({ id: blessing[i] ?? BLESSING[god], god, act: 1, debt: i + 1, awake: false })),
    owed: gods.map((god, i) => ({ id: i + 1, god, blessing: blessing[i] ?? BLESSING[god], act: 1, from: "stash" as const })),
    nextId: gods.length + 1,
  });

const runOf = (s: GameState): DebtRun => s.run.mech?.[DEBT] as unknown as DebtRun;

/** What the chassis heals after any won fight (core rule 96), beside what the debt does. */
const CASE_HEAL = fixture.content.economy.healAfterCase.regular;

/** A fight won through the engine: every foe felled through core, and the fight closed. The step's events with it. */
function win(g: Game, s: GameState): { readonly state: GameState; readonly events: readonly GameEvent[] } {
  const c = structuredClone(s);
  const log = createLog(true);
  const es = encSim({ game: g, state: c, log });
  log.open("deaths", "the room cleared");
  defeatEnemies(es, es.enc.enemies.map((e) => e.uid), "killed");
  finishEncounter(es);
  log.close();
  return { state: c, events: flat(log.take() as unknown as LogEntry[]) };
}

/** A fight lost: her health to 0 through core, and the fight closed. */
function lose(g: Game, s: GameState): GameState {
  const c = structuredClone(s);
  const es = read(g, c);
  loseHp(es, { unit: "player" }, es.run.hp);
  finishEncounter(es);
  return c;
}

const cutsSaid = (events: readonly GameEvent[]) => events.filter((e): e is Extract<GameEvent, { e: "mech" }> => e.e === "mech" && e.by === DEBT && e.ev === "cut");

const CUT = DEBT_TUNING.cut.maxHp;

// ---- promise 46: the cut ---------------------------------------------------------------------------------------------------

/** Owing the Scab and the Kick at 50 of 70 health: a won fight leaves both unpaid and takes the cut of her most health for each. */
function cutsEach(g: Game): void {
  const s = fightOf(g, FX.rail, DECK, { hp: 50, debt: owing(["grind", "flip"]) });
  const won = win(g, s);
  expect(won.state.run.maxHp).toBe(70 - 2 * DEBT_TUNING.cut.maxHp);
  expect(won.state.run.hp).toBe(Math.min(62, 50 + CASE_HEAL));
  expect(cutsSaid(won.events).map((e) => e.n)).toEqual([CUT, CUT]);
  // At 31 most health the first takes 1 and the second nothing: never under 30.
  const low = fightOf(g, FX.rail, DECK, { hp: 31, debt: owing(["grind", "flip"]) });
  const lowWon = win(g, edit(g, low, (r) => (r.maxHp = 31)));
  expect(lowWon.state.run.maxHp).toBe(30);
  expect(lowWon.state.run.hp).toBe(30);
}

const edit = (g: Game, s: GameState, change: (run: GameState["run"]) => void): GameState => {
  const c = structuredClone(s);
  change(read(g, c).run);
  return c;
};

describe("the cut (promise 46)", () => {
  it("promise 46: each fight she wins that a Bailiff leaves unpaid takes `cut.maxHp` of her most health, never under 30", () => cutsEach(fixture));

  it("break: a cut that goes under the floor, caught by promise 46", () => {
    // The planted close takes the cut as if no floor stood under it.
    const floorless = withTuning({}, fixture, { cut: { ...DEBT_TUNING.cut, floor: 1 } });
    const deep = Object.defineProperties({}, {
      ...Object.getOwnPropertyDescriptors(debt),
      run: { value: { ...debt.run!, close: (es: Parameters<typeof debtRunClose>[0], s: DebtState | null, r: DebtRun) => debtRunClose({ ...es, game: floorless }, s, r) } },
    }) as Mechanic;
    failsAsExample(() => cutsEach({ ...fixture, rules: { ...fixture.rules, mechanics: { ...fixture.rules.mechanics, risk: deep } } }));
  });

  it("promise 46: knocked out or standing at the end, an unpaid Bailiff takes his cut, and the cut is written once a fight as a receipt", () => {
    const s0 = fightOf(fixture, FX.carry, DECK, { hp: 50, debt: owing(["grind"]) });
    const s = structuredClone(s0);
    defeatEnemies(read(fixture, s), [read(fixture, s).enc.enemies.find((e) => e.enemy === FOE.bailiff.grind)!.uid], "killed");
    const first = win(fixture, s).state;
    expect(first.run.maxHp).toBe(70 - CUT);
    const second = win(fixture, nextFight(fixture, first, FX.rail)).state;
    expect(second.run.maxHp).toBe(70 - 2 * CUT);
    expect(runOf(second).receipts).toEqual([
      { id: "cut:1:1", what: "cut", debt: 1, n: CUT },
      { id: "cut:1:2", what: "cut", debt: 1, n: CUT },
    ]);
  });

  it("promise 46: a debt let go in the fight costs nothing, and a lost fight takes no cut", () => {
    // Owing the Carver: four spins, his Ultimate, let it go; then the fight is won.
    const s0 = fightOf(fixture, FX.rail, ["nine_hundred", ...DECK], { debt: owing(["spin"]) });
    let s = plantHand(fixture, s0, ["nine_hundred"]);
    s = play(fixture, s, handUid(fixture, s, "nine_hundred")).state;
    s = endTurn(fixture, s, `land:${foesOn(fixture, s)[0]}`).state;
    expect(debtIn(fixture, s).owed).toEqual([]);
    expect(win(fixture, s).state.run.maxHp).toBe(70);
    const lost = lose(fixture, fightOf(fixture, FX.rail, DECK, { debt: owing(["grind"]) }));
    expect(lost.run.maxHp).toBe(70);
    expect(runOf(lost).owed.map((d) => d.god)).toEqual(["grind"]);
  });
});

// ---- promise 51: the codex arm takes no cut --------------------------------------------------------------------------------

describe("the codex arm's debt (promise 51)", () => {
  const codex = withTuning({ bargain: "codex" }, fixture, { bargain: "codex" });

  it("promise 51: a debt she has not paid costs no most health in a fight she wins, and stays on the board", () => {
    const s = fightOf(codex, FX.rail, DECK, { hp: 50, debt: owing(["grind", "flip"]) });
    const won = win(codex, s).state;
    expect(won.run.maxHp).toBe(70);
    expect(runOf(won).owed.map((d) => d.god)).toEqual(["grind", "flip"]);
    expect(runOf(won).receipts).toEqual([]);
  });

  it.todo("promise 51: a new debt missed costs its toll once: waits on ask T3-judge-line (the Bailiff's line before her next foe)");
});

// ---- Regrowth: the Scab's blessing of more health ---------------------------------------------------------------------------

describe("Regrowth (the session arm)", () => {
  it("the fight it wakes gives 15 more most health and health, and every fight it is awake heals 6 after; asleep, nothing", () => {
    // Owing the Scab for Regrowth: four grinds, his Ultimate, wake it; then the fight is won.
    const s0 = fightOf(fixture, FX.rail, ["long_rail", "fifty_fifty", ...DECK], { hp: 40, debt: owing(["grind"], { 0: "regrowth" }) });
    let s = plantHand(fixture, s0, ["long_rail", "fifty_fifty"]);
    for (const k of ["long_rail", "fifty_fifty"]) s = play(fixture, s, handUid(fixture, s, k)).state;
    s = endTurn(fixture, s, `land:${foesOn(fixture, s)[0]}`).state;
    expect(debtIn(fixture, s).blessings[0]).toMatchObject({ id: "regrowth", awake: true });
    const hp = s.run.hp;
    const first = win(fixture, s).state;
    expect(first.run.maxHp).toBe(85);
    expect(first.run.hp).toBe(Math.min(85, hp + 15 + 6 + CASE_HEAL));
    const second = win(fixture, nextFight(fixture, first, FX.carry)).state;
    expect(second.run.maxHp).toBe(85);
    expect(second.run.hp).toBe(Math.min(85, first.run.hp + 6 + CASE_HEAL));

    const sleeping = win(fixture, fightOf(fixture, FX.rail, DECK, { hp: 40, debt: owing(["grind"], { 0: "regrowth" }) })).state;
    expect(sleeping.run.maxHp).toBe(70 - CUT);
    expect(sleeping.run.hp).toBe(Math.min(70 - CUT, 40 + CASE_HEAL));
  });
});
