// The text session tells what the page tells (docs/yard/players: "nothing more than the page tells, and nothing less").
// Each case is one that test players on Hard were misled by, on the real game.

import { describe, expect, it } from "vitest";
import type { CaseId, Game, GameState } from "@yard/core";
import { createLog, legalActions, modulesOf, newRun, observe, rulesOf, seed, startEncounter, step } from "@yard/core";
import { game as moult } from "../../../games/moult/content/index.ts";
import { terms } from "../../../games/moult/wiki/terms.ts";
import { NOTHING_SHOWN, pageWords, sessionScreen } from "../src/index.ts";

const page = pageWords(moult, "Moult", { terms });

function opens(game: Game, id: string, act: 1 | 2 | 3): GameState {
  const state = newRun(game, { seed: seed(9000001), difficulty: "hard" });
  Object.assign(state.run, { act, hp: 9000, maxHp: 9000 });
  startEncounter({ game, state, log: createLog(false) }, { caseId: id as CaseId, soured: false, street: null });
  return state;
}

function endTurn(game: Game, state: GameState): GameState {
  const end = legalActions(game, state).find((l) => l.action.t === "endTurn")!, r = step(game, state, end.action);
  if (!r.ok) throw new Error("the turn did not end");
  return r.state;
}

const foesOf = (state: GameState) => ((v) => (v.view === "encounter" ? v.enemies : []))(observe(moult, state).screen);

// 2026-12-25: three of three lost Moult to Loy and had read none of this before it happened: what he does in the next
// shell, how far off his great blow is, and that every foe gains Might once a fight drags on.
describe("the last fight of Moult", () => {
  it("tells the rules of the shell Loy gets into next while he wears the one before it, once, and none that is not so now", () => {
    const state = opens(moult, "a3_loy", 3), first = sessionScreen(moult, state, 0, NOTHING_SHOWN, { page });
    const loy = foesOf(state)[0]!, view = observe(moult, state).screen as unknown as { mech: { moult: { beasts: { loy: { next: string } } } } };
    const next = moult.content.enemies[view.mech.moult.beasts.loy.next as keyof typeof moult.content.enemies]!;
    const line = first.text.split("\n").find((l) => l.startsWith(`  ${next.name}, still to come: `))!;
    const said = (id: string): string => next.traits!.find((t) => t.id === id)!.says.replace(/\.$/, "");
    expect(line).toContain(said("strikesFirst"));
    // How many of his hits are sure to land hangs on Hard, and his sign has it right.
    expect(loy.traits!.some((t) => t.id === "knows")).toBe(true);
    expect(line).not.toContain(said("knows"));
    expect(sessionScreen(moult, state, 0, first.shown, { page }).text).not.toContain(line);
  });

  it("says in how many turns the squire's great blow comes, one fewer each turn", () => {
    const state = opens(moult, "a3_loy_squire", 3), blow = foesOf(state)[0]!.traits!.find((t) => "turns" in t) as unknown as { name: string; turns: number };
    const text = (s: GameState): string => sessionScreen(moult, s, 0, NOTHING_SHOWN, { page }).text;
    expect(text(state)).toContain(`${blow.name}, in ${blow.turns} turns (`);
    expect(text(endTurn(moult, state))).toContain(`${blow.name}, in ${blow.turns - 1} turns (`);
  });

  it("tells the rule of a fight that drags on before the first Might of it is there", () => {
    const rule = modulesOf(moult).flatMap((m) => rulesOf(moult, m)).find((r) => r.id === "moult.drags")!.text;
    let state = opens(moult, "a3_vinegar", 3);
    const now = () => observe(moult, state).screen as unknown as { turn: number; mech: { moult: { beasts: { drags: Record<string, { from: number }> } } } };
    const text = (): string => sessionScreen(moult, state, 0, NOTHING_SHOWN, { page }).text;
    expect(text()).not.toContain(rule);
    for (let k = 0; k < 9 && !text().includes(rule); k++) state = endTurn(moult, state);
    expect(now().turn).toBeLessThan(Object.values(now().mech.moult.beasts.drags)[0]!.from);
  });
});
