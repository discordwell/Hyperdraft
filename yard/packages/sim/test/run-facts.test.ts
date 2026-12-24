// A person's run log read back (src/run-facts.ts), on runs made up here and played on the scaffold's pack: what a row
// says of the run, and what only a person's run has. The games the shell draws, and reading in a build's scratch copy,
// are held by harness/test/read-runs.test.ts.

import { writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { legalActions, step } from "@yard/core";
import type { KeptAction, RunLogSetup } from "@yard/protocol";
import { runLogFromActions, runLogText, startState } from "@yard/protocol";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { testDir } from "../../tmp/src/test.ts";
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

const cardIn = (s: GameState, uid: string): string => String((s.run.deck as unknown as Record<string, { card: string }>)[uid]!.card);
const inHand = (s: GameState): string[] => (s.screen.screen === "encounter" ? s.screen.enc.piles.hand.map((h) => String(h.uid)) : []);
/** Every card but a guard, then the turn's end: a player who never finds out what a guard is for. */
const noGuard = (s: GameState, keys: readonly string[]): string =>
  s.screen.screen !== "encounter" ? keys[0]! : (keys.find((k) => k.startsWith("play:") && cardIn(s, k.split(":")[1]!) !== "scaffold_guard") ?? "endTurn:");

describe("a person's run read back", () => {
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

  it("finds the card that was held and looked at and never played, by its name or by its number, and none that was played", async () => {
    let turn = "";
    const { text } = madeUp(60, (s, keys) => {
      const guard = inHand(s).find((u) => cardIn(s, u) === "scaffold_guard");
      const now = s.screen.screen === "encounter" ? `${s.screen.enc.key}/${s.screen.enc.turn}` : "";
      const look = guard === undefined || now === turn ? [] : [`peek:c${guard}`, "tip:Scaffold Guard 5", "tip:Scaffold Strike 6"];
      turn = now;
      return { key: noGuard(s, keys), ms: 1000, look };
    }, true);
    const f = await read(text);
    expect(f.unplayed.map((u) => u.name)).toEqual(["Scaffold Guard"]);
    expect(f.unplayed[0]!.hands).toBeGreaterThanOrEqual(2);
    // Two looks a turn it was held, both at the guard.
    expect(f.unplayed[0]!.looks).toBe(2 * f.unplayed[0]!.hands);
    expect(f.held).toMatchObject({ scaffold_strike: true, scaffold_guard: false });
  });

  it("says where a run given up was left, and tells one with no end from it", async () => {
    const left = madeUp(2, (_s, keys) => ({ key: keys[0]!, ms: 1000 }), true);
    const f = await read(left.text);
    expect(f.result).toBe("abandoned");
    expect(f.left).toMatchObject({ at: { act: 1, day: 1, turn: 1, screen: "fight" }, open: null });
    expect(f.left!.answers).toBe(legalActions(scaffold, left.state).length);
    expect(f.row.fights.at(-1)).toMatchObject({ won: false });
    expect((await read(madeUp(2, (_s, keys) => ({ key: keys[0]!, ms: 1000 })).text)).result).toBe("unfinished");
  });

  it("names the choice that was open where it was left", async () => {
    const { text, state } = madeUp(3000, (_s, keys) => ({ key: keys[0]!, ms: 1000 }), true, (s) => s.screen.screen === "reward");
    const f = await read(text);
    expect(f.left).toMatchObject({ at: { fight: null, screen: "card" }, open: "card", answers: legalActions(scaffold, state).length });
  });

  it("gives the longest pauses, longest first, with what was done; a page left open for an hour counts as two minutes of play", async () => {
    let n = 0;
    const { text } = madeUp(8, (_s, keys) => ({ key: keys[0]!, ms: ++n === 3 ? 3_600_000 : n * 1000 }), true);
    const f = await read(text);
    expect(f.pauses.map((p) => p.n)).toEqual([3, 8, 7, 6, 5]);
    expect(f.pauses[0]).toMatchObject({ ms: 3_600_000, at: { fight: expect.any(String), turn: 1 }, did: expect.stringMatching(/Strike/i) });
    expect(f.playedMs).toBe((1 + 2 + 4 + 5 + 6 + 7 + 8) * 1000 + 120_000);
  });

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

  it("reads its fights turn by turn: each turn that was ended, its time, and the cards left that could be played", async () => {
    // Nothing but the turn's end in every fight, until one is lost.
    const { text } = madeUp(3000, (s, keys) => ({ key: s.screen.screen === "encounter" ? (keys.find((k) => k.startsWith("endTurn")) ?? keys[0]!) : keys[0]!, ms: 1000 }));
    const f = await read(text);
    const { turns } = f.turns!;
    expect(f.result).toBe("lost");
    expect(turns).toHaveLength(f.row.fights.reduce((n, x) => n + x.turns, 0));
    expect(turns[0]).toMatchObject({ act: 1, fight: f.row.fights[0]!.name, nth: 1, turn: 1, ms: 1000, back: 0, moved: true });
    expect(turns.every((t) => t.left! > 0)).toBe(true);
    // Every card but a guard, while there is something to pay with: a strike is never left.
    const all = await read(madeUp(60, (s, keys) => ({ key: noGuard(s, keys) }), true).text);
    expect(all.turns!.turns.some((t) => t.left === 0)).toBe(true);
  });

  it("says how often each card was played in each fight, by the choices that played it", async () => {
    const played: Record<string, number>[] = [];
    let fight = "";
    const { text } = madeUp(3000, (s, keys) => {
      if (s.screen.screen === "encounter" && s.screen.enc.key !== fight) (fight = s.screen.enc.key), played.push({});
      const [what, uid] = keys[0]!.split(":");
      if (what === "play") played.at(-1)![cardIn(s, uid!)] = (played.at(-1)![cardIn(s, uid!)] ?? 0) + 1;
      return { key: keys[0]! };
    });
    const f = await read(text);
    expect(played.length).toBeGreaterThan(1);
    expect(f.plays).toEqual(played);
    expect(f.plays).toHaveLength(f.row.fights.length);
  });

  it("says where a test player begins to stand where this run began, whatever the person's record picked for the first fight", async () => {
    const f = await read(madeUp(4, (_s, keys) => ({ key: keys[0]! }), true).text);
    const start = startState(scaffold, { kind: "run", setup: { seed: f.seed, difficulty: f.difficulty as "hard", coldOpen: f.opening! } });
    expect(f.starter).toEqual(Object.values(start.run.deck).map((c) => String(c.card)));
    expect(f).toMatchObject({ opening: setup.coldOpen, acts: scaffold.content.acts.length, tuning: null });
  });

  it("gives the relics offered, and the one taken", async () => {
    const file = join(testDir("yard-made-up-pack-"), "pack.ts");
    writeFileSync(
      file,
      `import { game as base } from ${JSON.stringify(join(YARD, "harness/scaffold/content/index.ts"))};
const relic = (id, name) => ({ id, name, rarity: "common", passives: { triggers: [], statics: [] } });
const { content } = base;
export const game = { ...base, content: { ...content, relics: { bell: relic("bell", "Bell"), rope: relic("rope", "Rope") }, economy: { ...content.economy, maxHp: 900, eliteRelicOffer: 2 }, acts: [{ ...content.acts[0], coldOpens: ["scaffold_pair"] }] } };
`,
    );
    const { game } = (await import(file)) as { readonly game: Game };
    const takes = (what: string) => {
      let done = false;
      return madeUp(3000, (_s, keys) => {
        const key = keys.find((k) => k.startsWith(what)) ?? keys[0]!;
        done ||= key.startsWith(what);
        return { key, ms: 1000 };
      }, true, () => done, game).text;
    };
    const of = { ...played, pack: { module: relative(join(YARD, ".."), file), export: "game" } };
    const took = await read(takes("takeRelic"), of);
    expect(took.relics).toEqual([{ act: 1, offered: expect.arrayContaining(["bell", "rope"]), took: expect.stringMatching(/^(bell|rope)$/) }]);
    expect(took.names).toMatchObject({ bell: "Bell", rope: "Rope" });
    expect((await read(takes("leaveRelic"), of)).relics).toMatchObject([{ took: null }]);
  });

  it("says why a log of another content cannot be read", async () => {
    const { text } = madeUp(4, (_s, keys) => ({ key: keys[0]!, ms: 1000 }), true);
    const r = await factsOf(YARD, text.replace(/"contentHash":"[^"]*"/, '"contentHash":"0000000000000000"'), played);
    expect(r).toMatchObject({ ok: false, why: expect.stringMatching(/content/) });
  });
});
