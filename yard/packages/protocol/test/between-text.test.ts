// The text game's acts and settings between fights that core gives a module (asks T3-settings, T3-button-screens,
// T3-ways; LN2066): a setting is listed on its screen and typed as it reads, never a numbered action, and `step` takes
// what the parser reads (core's test game, packages/core/test/run/between.ts).

import { describe, expect, it } from "vitest";
import { observe, step } from "@yard/core";
import { actionNames, parseCommand, renderObservation, settingDone } from "../src/index.ts";
import { ADD, atFence, basics, button, game, held, stubMap, walk, withSettings } from "../../core/test/run/between.ts";

describe("a module's setting in the text game", () => {
  const board = walk(1, (s) => s.screen.screen === "board")!;
  const reward = walk(1, (s) => s.screen.screen === "reward")!;

  it("is listed on the board and a reward screen, and never as a numbered action", () => {
    for (const s of [board, reward]) {
      const obs = observe(game, s);
      expect(renderObservation(obs)).toContain("You can set these as often as you like, typed as each reads:\n  Add a Scaffold Basic (0 held)");
      expect(actionNames(obs).some((n) => n.legal.key.startsWith("setting:"))).toBe(false);
    }
  });

  it("is taken typed as it reads, case and spacing loose, or by its key", () => {
    const obs = observe(game, board);
    for (const typed of ["add a scaffold basic", "  Add a  Scaffold Basic ", "Add a Scaffold Basic (0 held)", ADD]) {
      const parsed = parseCommand(typed, actionNames(obs), obs, game);
      if (!parsed.ok) throw new Error(parsed.error);
      expect(parsed.legal.key).toBe(ADD);
      const r = step(game, board, parsed.legal.action);
      expect(r.ok && held(r.state)).toBe(1);
      expect(r.ok && settingDone(parsed.legal.action, obs, observe(game, r.state))).toEqual(["Done: Add a Scaffold Basic (1 held)."]);
    }
  });

  it("a name the screen does not list is read as before", () => {
    const obs = observe(game, board);
    expect(parseCommand("take out a scaffold basic", actionNames(obs), obs, game).ok).toBe(false);
  });
});

describe("a module's act and setting at the Fence in the text game", () => {
  const shop = withSettings(stubMap, basics, { ...button, atFence: true });
  const fence = atFence(shop, walk(1, (s) => s.screen.screen === "board")!, 999);

  it("lists the act after the shop's own lines and among the numbered actions by its name, and the setting typed", () => {
    const obs = observe(shop, fence);
    const text = renderObservation(obs);
    expect(text).toContain("Before you leave you can also:\n  Balance the basics (free)\nYou can set these as often as you like, typed as each reads:\n  Add a Scaffold Basic (0 held)");
    expect(actionNames(obs).at(-1)?.name).toBe("Balance the basics (free)");
    const parsed = parseCommand("add a scaffold basic", actionNames(obs), obs, shop);
    if (!parsed.ok) throw new Error(parsed.error);
    const r = step(shop, fence, parsed.legal.action);
    expect(r.ok && r.state.screen.screen === "fence" && held(r.state)).toBe(1);
  });
});
