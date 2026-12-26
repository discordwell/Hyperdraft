// A run played by commands, as a model plays one: what is written down is what was played. On the scaffold's pack.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ActionCardDef, ActionKey, Game, GameState } from "@yard/core";
import { gameForRun, legalActions, observe } from "@yard/core";
import { actionNames } from "@yard/protocol";
import { greedyPolicy, rand } from "@yard/sim";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { FILES, applyBatch, createStore, hiddenIn, load, newSession, readLog, readMeta, record, replay, replayKeys, summarize, turnRecord } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";
import { keepApart } from "./apart.ts";

keepApart();

/** A run begun in a folder of its own. */
function begin(game: Game = scaffold, tuning?: string): string {
  const dir = testDir("yard-session-");
  const { meta, state } = newSession(game, "stub", 3, "hard", tuning);
  createStore(dir, meta, state);
  return dir;
}
/** One call of `act`: read, play, write. */
function act(dir: string, commands: readonly string[], game: Game = scaffold) {
  const { state, lines } = load(game, dir);
  const batch = applyBatch(game, state, commands, lines.length + 1);
  record(dir, batch.lines, batch.state);
  return batch;
}
const nameOf = (game: Game, state: GameState, key: string): string => actionNames(observe(game, state)).find((n) => n.legal.key === key)!.name;
const card = (state: GameState): string => actionNames(observe(scaffold, state)).find((n) => n.legal.action.t === "play")!.name;

describe("a run played by commands", () => {
  // Promise: a record read back is the run that was played (2026-12-03). BRIEF 5.11: under the setting it was begun with.
  it("is written down as it was played, to its end, under the game's own setting and under another", () => {
    const strong = { name: "strong", title: "Strong", about: "", sets: { "cards.scaffold_strike.base.effect.0.amount": 9 } };
    const tuned: Game = { ...scaffold, tunings: { base: scaffold.content, list: [{ name: "base", title: "Base", about: "", sets: {} }, strong] } };
    const ends = [undefined, "strong"].map((tuning) => {
      const dir = begin(tuned, tuning);
      expect(readMeta(dir).tuning).toBe(tuning);
      const roll = rand(1);
      let live = load(tuned, dir).state;
      const game = gameForRun(tuned, live.run);
      for (let i = 0; i < 2000 && live.screen.screen !== "over"; i++) live = act(dir, [nameOf(game, live, greedyPolicy(roll, legalActions(game, live), live, game).key)], game).state;
      expect(live.screen.screen).toBe("over");
      expect(replay(tuned, readMeta(dir), readLog(dir))).toEqual(live);
      expect(summarize(tuned, readMeta(dir), readLog(dir), 0).result).toBe((live.screen as { readonly result: string }).result);
      return readLog(dir).length;
    });
    expect(ends[1]).not.toBe(ends[0]);
  });

  // Promise: a command the game refuses changes nothing (2026-12-03).
  it("stands where it stood after a command the game refuses", () => {
    const dir = begin();
    const files = (): string[] => [join(hiddenIn(dir), FILES.state), join(dir, FILES.log)].map((f) => readFileSync(f, "utf8"));
    const before = files();
    expect(act(dir, ["play Nothing #99"]).stop).toMatchObject({ stop: "rejected", command: "play Nothing #99" });
    expect(files()).toEqual(before);
  });

  // Promise: a player decides on what it has seen (2026-12-03). The owner, 2026-12-19: "every time you drink you scry 2".
  it("plays no command written before the cards it is played on were seen: a new hand, or a scry's", () => {
    const dir = begin();
    const early = card(load(scaffold, dir).state);
    expect(act(dir, ["end turn", early])).toMatchObject({ stop: { stop: "interrupted", index: 0 }, notApplied: [early] });
    // Nor a number, which names a line of the page as it was before the command ahead of it.
    expect(act(dir, [card(load(scaffold, dir).state), "1"])).toMatchObject({ stop: { stop: "rejected", index: 1 } });

    const strike = scaffold.content.cards["scaffold_strike" as never] as ActionCardDef;
    const face = { ...strike.base, effect: [{ op: "scry", n: 2 }] } as unknown as ActionCardDef["base"];
    const scrying = { ...scaffold, content: { ...scaffold.content, starterDeck: scaffold.content.starterDeck.map(() => strike.id), cards: { ...scaffold.content.cards, [strike.id]: { ...strike, type: "skill", base: face } } } } as Game;
    const other = begin(scrying);
    const state = load(scrying, other).state;
    const play = nameOf(scrying, state, legalActions(scrying, state).find((l) => l.action.t === "play")!.key);
    const stopped = act(other, [play, "end turn"], scrying);
    expect(stopped).toMatchObject({ stop: { stop: "interrupted", index: 0 }, notApplied: ["end turn"] });
    const answer = actionNames(observe(scrying, stopped.state)).find((n) => n.legal.action.t === "scryPlace")!.name;
    expect(act(other, [answer, "end turn"], scrying).stop).toBeNull();
  });

  // Promise: a run stopped between its two files goes on where it was (2026-12-03).
  it("goes on from its log where the state beside it fell behind", () => {
    const dir = begin();
    const old = readFileSync(join(hiddenIn(dir), FILES.state), "utf8");
    const live = act(dir, ["end turn"]).state;
    writeFileSync(join(hiddenIn(dir), FILES.state), old);
    expect(load(scaffold, dir).state).toEqual(live);
  });

  // Promise: a record that is not the run is refused, naming the line (2026-12-03). Bug 2026-12-03: one of an older build could not be read at all.
  it("is refused at the line that was not played so, and one of an older build is read by its actions alone", () => {
    const dir = begin();
    for (let i = 0; i < 3; i++) act(dir, ["end turn"]);
    const [meta, lines, live] = [readMeta(dir), readLog(dir), load(scaffold, dir).state];
    const changed = (line: number, to: object) => lines.map((l) => (l.line === line ? { ...l, ...to } : l));
    expect(() => replay(scaffold, meta, changed(2, { after: "0000000000000000" }))).toThrow(/line 2/);
    expect(() => replay(scaffold, meta, changed(3, { key: "play:99" as ActionKey }))).toThrow(/line 3/);

    const older = lines.map((l) => ({ ...l, before: "0", after: "0" }));
    expect(replayKeys(scaffold, { ...meta, contentHash: "older" }, older)).toMatchObject({ state: live, replayed: 3, stop: null, drift: null });
    expect(replayKeys(scaffold, meta, changed(2, { at: { ...lines[1]!.at, hp: 1 } })).drift).toMatchObject({ line: 2 });
    expect(replayKeys(scaffold, meta, changed(3, { key: "play:99" as ActionKey }))).toMatchObject({ replayed: 2, stop: expect.stringMatching(/^line 3/) });
  });

  // BRIEF 5.13 (2026-12-06): "what are their options, what do they do, and what's the status", turn by turn.
  it("is told turn by turn: how it stood, what the foes were about to do, the hand, what was done and what followed", () => {
    const dir = begin();
    const s = load(scaffold, dir).state;
    const seen = observe(scaffold, s).screen;
    if (seen.view !== "encounter") throw new Error("a run opens in a fight");
    const played = card(s);
    const after = observe(scaffold, act(dir, [played]).state).screen;
    const took = seen.enemies[0]!.hp - (after.view === "encounter" ? after.enemies[0]!.hp : 0);
    act(dir, ["end turn"]);
    const told = turnRecord(scaffold, readMeta(dir), readLog(dir));
    const from = (start: string): string => told.find((l) => l.trimStart().startsWith(start)) ?? "";
    expect(told[0]).toContain(seen.case.name);
    expect(from("T1")).toContain(`HP ${s.run.hp}`);
    expect(from("foes:")).toContain(seen.enemies[0]!.intent!.text);
    for (const h of seen.hand) expect(from("hand:")).toContain(h.name);
    expect(took).toBeGreaterThan(0);
    expect(from("did:")).toBe(`   did: ${played.replace(/^play /, "").replace(/ #\d+/g, "")} (${took}) · end turn`);
    expect(from("then:")).toMatch(/you take \d+/);
    expect(from("T2")).toContain(`HP ${load(scaffold, dir).state.run.hp}`);
  });
});
