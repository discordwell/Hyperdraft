// How a step is told is what happened: whose doing it is, whom it strikes, and when. All met by players, December 2026.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import type { Beat } from "../../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { HERO } from "../table.tsx";
import { ROOMS, draw, encOf, fight, open, press } from "./page.tsx";

const can = (state: GameState, starts: string) => legalActions(game, state).find((l) => l.key.startsWith(starts));
/** A step, and what the page is told of it, one cue after another. */
function told(state: GameState, starts: string): { readonly state: GameState; readonly beats: readonly Beat[] } {
  const before = observe(game, state), r = step(game, state, can(state, starts)!.action);
  if (!r.ok) throw new Error(`no ${starts}`);
  const at = { before, obs: observe(game, r.state), level: "full", view: { encounter: { enemies: encOf(state).enemies } } };
  return { state: r.state, beats: cuesOf(r.events as never).flatMap((c) => cues.beats(c as never, at as never)) };
}
const moves = (beats: readonly Beat[]): readonly string[] => beats.flatMap((b) => (b.beat === "own" ? [b.move] : []));

// "The Slater's health rose and I had no idea why" (23).
it("nothing comes to a foe but by its move or by a rule that is named", () => {
  const wrong: string[] = [];
  for (const room of ROOMS) {
    let state = fight(room, { hp: 900 });
    for (let turn = 1; turn <= 5; turn++) for (const does of ["mech:moult", "endTurn"]) {
      if (state.screen.screen !== "encounter" || can(state, does) === undefined) continue;
      const now = told(state, does);
      now.beats.forEach((b, i) => {
        if (!(b.beat === "guard" || b.beat === "heal" || (b.beat === "own" && b.move === "might" && (b.n ?? 0) > 0)) || b.who === HERO) return;
        const by = now.beats[i - 1], acts = now.beats.slice(0, i).findLast((x) => x.beat === "turn");
        if (!(by?.beat === "own" && by.move.startsWith("by:")) && (acts === undefined || acts.who === HERO)) wrong.push(`${room} turn ${turn}, ${does}: ${JSON.stringify(b)}`);
      });
      state = now.state;
    }
  }
  expect(wrong).toEqual([]);
});

// The rest of a card that had broken a shell struck whoever climbed out of it, for 0 each time (23).
it.each(["a3_dowager", "a3_loy"])("a card of many hits ends in the shell it breaks, and nobody who climbs out of it is struck: %s", (room) => {
  const state = fight(room, { cards: "four four four four four" });
  Object.assign(encOf(state).enemies[0]!, { hp: 1, block: 0 });
  const { beats } = told(state, "play"), out = beats.findIndex((b) => b.beat === "own" && b.move.startsWith("becomes"));
  expect(beats.slice(0, out).filter((b) => b.beat === "hit")).toHaveLength(1);
  expect(beats.slice(out).filter((b) => b.beat === "hit")).toEqual([]);
});

// It walked home on its feet, and turned over once all of the turn had been told (23).
it("the Watchman whose charge her Shell stops lies on its back there and then", () => {
  const charged = (shell: number): readonly string[] => {
    const { state } = told(fight("a1_watchman", { hp: 900 }), "endTurn");
    encOf(state).player.block = shell;
    return moves(told(state, "endTurn").beats);
  };
  expect(charged(200)).toContain("poses:back");
  expect(charged(0)).not.toContain("poses:back");
});

// Shown as her shell going to pieces, though it goes back on whole (23).
it("a shell hung on the nail is hung up, and comes down on her as her turn ends", () => {
  const up = told(fight("a1_watchman", { cards: "nail nail nail nail nail" }), "play"), down = moves(told(up.state, "endTurn").beats);
  expect(moves(up.beats)).toContain("hangs");
  expect(moves(up.beats)).not.toContain("bare");
  expect(down).toContain("unhangs");
});

// It ran down as he still ran to her old shell, which read as a great wound (23).
it("Loy's health is the new shell's from the moment he gets into it, and not before", () => {
  let state = fight("a3_loy", { cards: "cut cut cut cut cut", hp: 9000 });
  const goes = (starts: string) => {
    const from = state, before = engine.observe(from), r = engine.step(from, can(from, starts)!.key as never);
    if (!r.ok) throw new Error(r.reason);
    const obs = engine.observe((state = r.state));
    return layoutReplay(engine.present(from), { shown: engine.shown(r.log, before, obs), panels: [] }, { engine, cues, obs, before, timing: { level: "light", reach: () => 0 } } as never, "normal").cues;
  };
  encOf(state).enemies[0]!.hp = 1;
  goes("play");
  // The King's shell comes down on her first.
  goes("endTurn");
  (encOf(state).mech as unknown as { moult: { cast: number } }).moult.cast = 30;
  const was = encOf(state).enemies[0]!.hp, all = goes("endTurn"), [loy] = encOf(state).enemies, gets = all.find((c) => moves(c.beats).includes("puts:loy_cast"))!.at;
  const seen = (from: number, to: number) => new Set(all.filter((c) => c.at >= from && c.at < to).map((c) => (c.view as { encounter: { enemies: { hp: number }[] } }).encounter.enemies[0]!.hp));
  expect(loy!.hp).not.toBe(was);
  expect([gets > 0, seen(0, gets), seen(gets, Infinity)]).toEqual([true, new Set([was]), new Set([loy!.hp])]);
});

// BRIEF 5.179: it was said only where a relic was pointed at (2026-12-25).
it.each(["desk", "phone"] as const)("that The Porter owes her one stands on the page until she has taken it: %s", (size) => {
  const state = fight("a2_porter", { cards: "cut cut cut cut cut", relics: ["stone", "steel", "bud"] });
  Object.assign(encOf(state).player.statuses, { grit: 40 });
  const store = open(state), says = () => draw(store, size).includes('data-region="take-back"');
  expect(says()).toBe(false);
  press(store, "play");
  expect(says()).toBe(true);
  while (store.getSnapshot().legal.some((l) => l.key.startsWith("mech:moult:back"))) press(store, "mech:moult:back");
  expect(says()).toBe(false);
});
