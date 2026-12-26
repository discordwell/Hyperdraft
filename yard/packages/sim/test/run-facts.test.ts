// A person's run log read back (src/run-facts.ts), on runs made up here and played on the scaffold's pack: what a row
// says of the run, and what only a person's run has. The games the shell draws, and reading in a build's scratch copy,
// are held by harness/test/read-runs.test.ts.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { legalActions, step } from "@yard/core";
import type { KeptAction, RunLogSetup } from "@yard/protocol";
import { runLogFromActions, runLogText, startState } from "@yard/protocol";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import type { PlayedGame, RunFacts } from "../src/run-facts.ts";
import { factsOf } from "../src/run-facts.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const played: PlayedGame = { id: "made-up", title: "A Made-up Game", pack: { module: "yard/harness/scaffold/content/index.ts", export: "game" } };
const setup: RunLogSetup = { seed: 5, difficulty: "hard", coldOpen: String(scaffold.content.acts[0]!.coldOpens[0]) };

type Choice = Omit<KeptAction, "key"> & { readonly key: string };

/** A run of `n` actions at most, each as `choose` makes it, or up to where `until` holds; and the state it was left in. */
function madeUp(n: number, choose: (s: GameState, keys: readonly string[]) => Choice, abandoned = false, until: (s: GameState) => boolean = () => false, game: Game = scaffold): { readonly text: string; readonly state: GameState } {
  let s = startState(game, { kind: "run", setup: { ...setup, coldOpen: String(game.content.acts[0]!.coldOpens[0]) } });
  const kept: Choice[] = [];
  while (kept.length < n && s.screen.screen !== "over" && !until(s)) {
    const legal = legalActions(game, s);
    const c = choose(s, legal.map((l) => l.key));
    kept.push(c);
    const r = step(game, s, legal.find((l) => l.key === c.key)!.action);
    if (!r.ok) throw new Error(r.rejected.reason);
    s = r.state;
  }
  const built = runLogFromActions(game, { runId: "r-made-up-0001", playerId: "p-made-up-001", who: { kind: "human" }, commit: "abcdef12", startedAt: "2026-01-02T03:04:05.000Z", setup: { ...setup, coldOpen: String(game.content.acts[0]!.coldOpens[0]) } }, "live", kept, { abandoned });
  if (!built.ok) throw new Error(built.reason);
  return { text: runLogText(built.log), state: s };
}
async function read(text: string, of: PlayedGame = played): Promise<RunFacts> {
  const r = await factsOf(YARD, text, of);
  if (!r.ok) throw new Error(r.why);
  if ("own" in r) throw new Error("read as a game with rules of its own");
  return r.facts;
}

describe("a person's run read back", () => {
  // The promise: a person's run read back is the run they played.
  it("says how it ended, each fight, and what was offered and taken, as the run itself had them", async () => {
    const { text, state } = madeUp(3000, (_s, keys) => ({ key: keys[0]!, ms: 1000 }));
    if (state.screen.screen !== "over") throw new Error("the made-up run did not end");
    const f = await read(text);
    expect(f).toMatchObject({ run: "r-made-up-0001", game: "made-up", title: "A Made-up Game", commit: "abcdef12", seed: 5, difficulty: "hard", result: state.screen.result, left: null, packStart: true, problems: [] });
    expect(f.row.fights.length).toBeGreaterThan(1);
    expect(f.row.fights).toHaveLength(f.fightMs.length);
    expect(f.row.deck).toHaveLength(Object.keys(state.run.deck).length);
    // The first reward of this start offers three, and the first is taken.
    expect(f.row.cards[0]).toMatchObject({ from: "reward", took: f.row.cards[0]!.offered[0] });
    expect(f.names[f.row.cards[0]!.took!]).toMatch(/^Scaffold /);
    // A second an action, in fights and between them.
    expect(f.playedMs).toBe(f.actions * 1000);
    expect(f.fightMs.reduce((a, b) => a + b, 0)).toBeLessThan(f.playedMs!);
  });

  // 2026-12-22: the time a page took to draw was counted as the player's own.
  it("counts the player's own time, the screen's taken off, in the fight it was spent in, and what was taken back", async () => {
    let n = 0;
    const { text } = madeUp(3000, (_s, keys) => ({ key: keys[0]!, ms: 1000, ...(++n === 2 ? { undo: [keys[0]!, keys[0]!] } : {}) }), true, (s) => s.screen.screen === "reward");
    const f = await read(text.replace('"n":3,', '"n":3,"wait":400,'));
    expect(f.undos).toBe(2);
    expect(f.fightMs).toEqual([n * 1000 - 400]);
    expect(f.playedMs).toBe(n * 1000 - 400);
    // Between fights no fight's time runs.
    const on = await read(madeUp(n + 1, (_s, keys) => ({ key: keys[0]!, ms: 1000 }), true).text);
    expect(on.fightMs[0]).toBe(n * 1000);
    expect(on.playedMs).toBe((n + 1) * 1000);
  });

  // A log of another build is refused in words, never read as this one's.
  it("says why a log of another content cannot be read", async () => {
    const { text } = madeUp(4, (_s, keys) => ({ key: keys[0]!, ms: 1000 }), true);
    const r = await factsOf(YARD, text.replace(/"contentHash":"[^"]*"/, '"contentHash":"0000000000000000"'), played);
    expect(r).toMatchObject({ ok: false, why: expect.stringMatching(/content/) });
  });
});
