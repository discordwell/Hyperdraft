// A control's words (protocol `spokenName`; WORDS.md rule 7). The HG cold read, 2026-12-09: the client template spoke the
// text game's typed names as each control's label, "play Scaffold Strike #2 -> Scaffold Dummy 1" and "remove Scaffold
// Strike #1 for 75", so every shell game that copied it showed a player ids and arrows. The typed names stay the text
// game's (`actionNames`).

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { legalActions, newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { actionNames, spokenName } from "../src/index.ts";

/** Every state a walk of first legal actions, then each third, passes through, over a few seeds. */
function states(game: Game, n: number): GameState[] {
  const out: GameState[] = [];
  for (const s0 of [1, 2, 3]) {
    let s = newRun(game, { seed: seed(s0), difficulty: "regular" });
    for (let i = 0; i < n; i++) {
      out.push(s);
      const legal = legalActions(game, s);
      if (legal.length === 0) break;
      const r = step(game, s, legal[(i * 3) % legal.length]!.action);
      if (!r.ok) break;
      s = r.state;
    }
  }
  return out;
}

describe("a legal action as a player says it", () => {
  const walked = states(noir, 150);

  it("names no id, arrow or key, and starts with a capital", () => {
    let plays = 0;
    for (const s of walked) {
      const obs = observe(noir, s);
      for (const l of obs.legal) {
        const said = spokenName(obs, l.key);
        expect(said, said).not.toMatch(/#\d|->|\[/);
        expect(said.charAt(0), said).toBe(said.charAt(0).toUpperCase());
        if (l.action.t === "play") plays++;
      }
    }
    expect(plays).toBeGreaterThan(20);
  });

  it("names a play's card and its target by the names the screen gives them", () => {
    for (const s of walked) {
      const obs = observe(noir, s);
      if (obs.screen.view !== "encounter") continue;
      const enemies = obs.screen.enemies;
      for (const l of obs.legal) {
        if (l.action.t !== "play" || l.action.target === null) continue;
        const target = l.action.target;
        const e = enemies.find((x) => x.uid === target)!;
        const name = e.cast ?? e.name;
        const shared = enemies.some((x) => x.uid !== target && (x.cast ?? x.name) === name);
        expect(spokenName(obs, l.key)).toMatch(new RegExp(` on ${name}${shared ? ` ${target}` : ""}$`));
      }
    }
  });

  it("leaves the text game's typed names as they were", () => {
    const obs = observe(noir, walked[0]!);
    const play = actionNames(obs).find((n) => n.legal.action.t === "play" && n.legal.action.target !== null);
    expect(play?.name).toMatch(/^play .+ #\d+ -> .+ \d+$/);
  });
});
