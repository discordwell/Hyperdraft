// What Perkin Loy will do stands on him before he does it. Four of five who played him by hand ran into the quarter he keeps in the
// open, nobody could read there that he comes for a cast, and that a missed hit of his strikes again was told only by the shell he
// was in already (2026-12-23).

import { describe, expect, it } from "vitest";
import type { EncounterView, EnemyView, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { beastsIn } from "../../mechanics/beasts.ts";
import type { MoultView } from "../../mechanics/moult.ts";
import type { Tried } from "../engine.tsx";
import { engine } from "../engine.tsx";
import { MOULT_KEY } from "../stage/keys.ts";
import { climbWords } from "../stage/Moult.tsx";
import { aheadOf, encounterOf, enemyPlate, foeShown, toldOf } from "../table.tsx";

const enc = (state: GameState) => { if (state.screen.screen !== "encounter") throw new Error("the fight is over"); return state.screen.enc; };
const goes = (state: GameState, does: string): GameState => {
  const key = engine.legal(engine.observe(state)).find((l) => l.key.startsWith(does))?.key, r = key === undefined ? null : engine.step(state, key);
  if (r === null || !r.ok) throw new Error(`no ${does}`);
  return r.state;
};
/** The page: he as he stands there, and all that is on him. */
const page = (state: GameState): { readonly o: Tried; readonly now: EncounterView; readonly loy: EnemyView; readonly on: ReturnType<typeof toldOf> } => {
  const o = engine.observe(state) as Tried, now = encounterOf(o)!, loy = now.enemies[0]!;
  return { o, now, loy, on: toldOf(enemyPlate(loy, null, false, [], now)) };
};
const sign = (state: GameState, title: string) => page(state).on.find((s) => s.title.startsWith(title));
/** The fight with him, in these two shells between the first and the last. */
function facing(second: string, first: string): GameState {
  const state = newRun(game, { seed: seed(5), difficulty: "hard", deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  Object.assign(state.run, { act: 3, hp: 900, maxHp: 900 });
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a3_loy" as never, soured: false, street: null });
  (enc(state).mech as unknown as { moult: { beasts: { loy: { shells: string[] } } } }).moult.beasts.loy.shells = ["loy_king", second, first, "loy_her"];
  return state;
}
/** One Cut into the shell he is in, which has struck by then: he is out of it. */
function broken(from: GameState): GameState {
  const state = structuredClone(from);
  Object.assign(enc(state).enemies[0]!, { hp: 1, block: 0 });
  return goes(state, "play:");
}
/** He is out on the floor, the King's shell has come down, and he runs. */
const running = (second = "loy_number_nine", first = "loy_stag"): GameState => goes(broken(facing(second, first)), "end");

describe("Loy in the open", () => {
  it("has on him what no hit takes him below, on every turn he is there", () => {
    for (const state of [broken(facing("loy_robber", "loy_stag")), running()]) {
      const quarter = Math.ceil(page(state).loy.maxHp / 4);
      expect(sign(state, "Not below")).toMatchObject({ number: `${quarter}` });
      expect(sign(state, "Not below")!.tip).toContain(`No hit takes it below ${quarter}`);
      const hit = structuredClone(state);
      enc(hit).player.statuses.grit = 900;
      expect(page(goes(hit, "play:")).loy).toMatchObject({ enemy: "loy_open", hp: quarter });
    }
  });

  it.each([[], ["horn"]])("comes for the cast a moult leaves, whatever keeps foes from smelling it: his sign says with what, and so does the page while the moult is pointed at", (...relics) => {
    const state = running();
    state.run.relics.push(...(relics as unknown as typeof state.run.relics));
    enc(state).player.block = 25;
    const { o, now, loy } = page(state), shell = now.mech!["moult"] as unknown as MoultView, then = o.climb!;
    expect(sign(state, "Wants a shell")!.tip).toBe("Leave an old shell while Loy is not attacking, and Loy comes for it: Boathook, 30.");
    expect(shell.moult.smells).toEqual([loy.uid]);
    expect(climbWords(shell, { then, hit: undefined })).toContain("Perkin Loy comes for your old shell.");
    // Over his head stands then what comes: the hurdle halves it, for she is Soft.
    const over = enemyPlate(foeShown(loy, then), null, false, [], then).intent!.chips.find((c) => c.glyph === "hit")!;
    expect(over.tip).toMatch(/^Boathook: 15 damage\. It would be 30: the Bit of Fence halves it/);
    expect(page(goes(state, MOULT_KEY)).now.incoming.total).toBe(over.n);
  });
  it("does not turn on a moult that leaves him nothing, nor while a shell still comes down", () => {
    const bare = running(), falls = broken(facing("loy_robber", "loy_stag"));
    enc(bare).player.block = 0;
    enc(falls).player.block = 25;
    for (const state of [bare, falls]) {
      const { o, now, loy } = page(state);
      expect((now.mech!["moult"] as unknown as MoultView).moult.smells).toEqual([]);
      expect(foeShown(loy, o.climb!).intent!.name).toBe(loy.intent!.name);
    }
  });
});

describe("the shell he goes into next", () => {
  /** What is told of it to whoever points at it: at the sign on him that names it. */
  const ahead = (state: GameState): readonly string[] => {
    expect(page(state).on.map((s) => s.glyph)).toContain("toNext");
    return aheadOf(beastsIn(page(state).now)?.loy.next)!.own.map((s) => `${s.title}. ${s.tip}`);
  };
  /** The rules on him that are his shell's, and not the moment's. */
  const rules = (state: GameState): readonly string[] => ((has) => has.filter((t) => t.id !== "wears").map((t) => `${t.name}. ${t.says}`))(game.content.enemies[page(state).loy.enemy]!.traits ?? []);

  it.each([["loy_number_nine", "loy_stag"], ["loy_robber", "loy_wallfish"], ["loy_victualler", "loy_hornet"]])("says every rule it has before he is in it: %s, %s", (second, first) => {
    let state = running(second, first);
    for (const shell of [second, first]) {
      const told = ahead(state);
      state = goes(state, "end");
      expect(page(state).loy.enemy).toBe(shell);
      expect(rules(state).length).toBeGreaterThan(1);
      expect(told).toEqual(rules(state));
      // It has its turn, and breaks.
      state = goes(state, "end");
      if (shell === second) state = broken(state);
    }
    const told = ahead(state);
    expect(told).toContain("Knows you. Loy's first hit each turn cannot miss, and no limb or old shell takes it for you.");
    state = broken(state);
    expect(page(state).loy.enemy).toBe("loy_her");
    expect(told).toEqual(rules(state));
  });
});
