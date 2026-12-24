// The run's side of the debt (unit debt-fight; docs/yard/only-skating/mechanic/synthesis.md 3, 9.2; promise 46): what a
// fight leaves of a debt owed, and Regrowth's health. The fights are the fixture's (test/helpers/fixture.ts), won by
// felling every foe through core and closed through the engine.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { defeatEnemies, finishEncounter, loseHp } from "../../../packages/core/src/index.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import type { BlessingId, DebtRun, Kind } from "../mechanics/types.ts";
import { DEBT } from "../mechanics/types.ts";
import { debtIn, endTurn, fightOf, nextFight, play, read } from "./helpers/fight.ts";
import { FOE, FX, NO_ADDS, fixture as packFixture, foesOn, handUid, plantHand, withTuning } from "./helpers/fixture.ts";

// Each line here is sized to leave a foe standing with the line's additions off (helpers/fixture.ts `NO_ADDS`; T5 r7,
// LN665): with them the landing that pays the debt fells the fight's foes, and the fight ends before the Bailiff is read.
const fixture = withTuning(NO_ADDS, packFixture);

const DECK = ["ollie", "ollie", "ollie", "ollie", "ollie", "brace", "brace", "brace", "brace", "boneless"];

const BLESSING: Readonly<Record<Kind, BlessingId>> = { spin: "frenzy", grind: "callus", hands: "loophole", flip: "afterglow" };

/** The debt's run state owing one debt to each of these gods, oldest first, each with its blessing (or the one given). */
const owing =
  (gods: readonly Kind[], blessing: Partial<Record<number, BlessingId>> = {}) =>
  (r: DebtRun): DebtRun => ({
    ...r,
    blessings: gods.map((god, i) => ({ id: blessing[i] ?? BLESSING[god], god, act: 1, debt: i + 1 })),
    owed: gods.map((god, i) => ({ id: i + 1, god, blessing: blessing[i] ?? BLESSING[god], act: 1, from: "stash" as const })),
    nextId: gods.length + 1,
  });

const runOf = (s: GameState): DebtRun => s.run.mech?.[DEBT] as unknown as DebtRun;

/** What the chassis heals after any won fight (core rule 96), beside what the debt does. */
const CASE_HEAL = fixture.content.economy.healAfterCase.regular;

/** A fight won: every foe felled through core, and the fight closed. */
function win(g: Game, s: GameState): GameState {
  const c = structuredClone(s);
  const es = read(g, c);
  defeatEnemies(es, es.enc.enemies.map((e) => e.uid), "killed");
  finishEncounter(es);
  return c;
}

/** A fight lost: her health to 0 through core, and the fight closed. */
function lose(g: Game, s: GameState): GameState {
  const c = structuredClone(s);
  const es = read(g, c);
  loseHp(es, { unit: "player" }, es.run.hp);
  finishEncounter(es);
  return c;
}

// ---- promise 46: what a fight leaves of a debt ----------------------------------------------------------------------------

describe("a debt still owed as a fight ends (promise 46)", () => {
  it("promise 46: his Bailiff standing or knocked out, a won fight takes nothing for it, and the debt goes on to the next", () => {
    const s = fightOf(fixture, FX.carry, DECK, { hp: 50, debt: owing(["grind", "flip"]) });
    const felled = structuredClone(s);
    defeatEnemies(read(fixture, felled), [read(fixture, felled).enc.enemies.find((e) => e.enemy === FOE.bailiff.grind)!.uid], "killed");
    for (const x of [s, felled]) {
      const won = win(fixture, x);
      expect(won.run.maxHp).toBe(s.run.maxHp);
      expect(runOf(won).owed.map((d) => d.god)).toEqual(["grind", "flip"]);
      expect(debtIn(fixture, nextFight(fixture, won, FX.rail)).standing.map((b) => b.god)).toEqual(["grind"]);
    }
  });

  it("promise 46: a debt let go in the fight is let go for the run; a lost fight keeps the one owed", () => {
    // Owing the Carver: four spins, his Ultimate, let it go; then the fight is won.
    const s0 = fightOf(fixture, FX.boss, ["nine_hundred", ...DECK], { debt: owing(["spin"]) });
    let s = plantHand(fixture, s0, ["nine_hundred"]);
    s = play(fixture, s, handUid(fixture, s, "nine_hundred")).state;
    s = endTurn(fixture, s, `land:${foesOn(fixture, s)[0]}`).state;
    expect(runOf(win(fixture, s))).toMatchObject({ owed: [], letGo: [1] });
    const lost = lose(fixture, fightOf(fixture, FX.rail, DECK, { debt: owing(["grind"]) }));
    expect(runOf(lost).owed.map((d) => d.god)).toEqual(["grind"]);
  });
});

// ---- Regrowth: the Scab's blessing of more health ---------------------------------------------------------------------------

describe("Regrowth", () => {
  it("heals her after every fight she wins, owed for or paid", () => {
    const { heal } = DEBT_TUNING.blessings.regrowth!;
    const s = fightOf(fixture, FX.rail, DECK, { hp: 40, debt: owing(["grind"], { 0: "regrowth" }) });
    const first = win(fixture, s);
    expect(first.run.hp).toBe(40 + heal! + CASE_HEAL);
    expect(first.run.maxHp, "her most health went up as she took it (hub.test.ts)").toBe(s.run.maxHp);
    const second = win(fixture, nextFight(fixture, first, FX.carry));
    expect(second.run.hp).toBe(Math.min(second.run.maxHp, first.run.hp + heal! + CASE_HEAL));
  });
});
