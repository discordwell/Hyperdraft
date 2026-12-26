// How far UNDO goes back (session/way.ts; the owner, 2026-12-24: "much more generous in regular mode, basically all the way
// up to the last act boss", and shopping decisions "when you haven't moved on yet"). On Regular over a draw, the foe's
// turn, a fight won, what was chosen after it and a lost run, never over an act's boss; on Hard as far as the engine says.
// What comes again is the same, a reload changes nothing, and what was gone back over can be gone over again.

import { describe, expect, it } from "vitest";
import { readRunLog, refusalText } from "@yard/protocol";
import { replayShellRun } from "../node/replay.ts";
import type { GameClient } from "../src/game.ts";
import { storageKey } from "../src/game.ts";
import type { RecordChunk } from "../src/session/record.ts";
import { RunLogBox } from "../src/session/runlog.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { choose, rand, testStore } from "./helpers.ts";

/** The fixture with its fights marked; `boss`: the fight that ends an act. What is taken on the reward page can be taken back on either difficulty. */
const marked = (boss: number | null): GameClient<TinyShape> => ({
  ...tiny,
  engine: {
    ...engine,
    undoable: (a, log, before) => a.t === "take" || engine.undoable(a, log, before),
    opening: (o) => (o.page === "fight" ? { t: "fight", id: `f${o.fights}`, name: `Fight ${o.fights}`, hp: o.hp } : null),
    marks: (_log, was, now) => [
      ...(was.page === "fight" && now.page !== "fight" ? [{ t: "fought" as const, result: now.result === "lost" ? ("lost" as const) : ("won" as const), hp: now.hp, turns: 1, ...(was.fights === boss ? { act: true as const } : {}) }] : []),
      ...(was.page !== "fight" && now.page === "fight" ? [{ t: "fight" as const, id: `f${now.fights}`, name: `Fight ${now.fights}`, hp: now.hp }] : []),
    ],
  },
});

function page(opts: { readonly boss?: number | null; readonly storage?: KeyValueStore; readonly posted?: RecordChunk[] } = {}) {
  const storage = opts.storage ?? memoryStore(), game = marked(opts.boss ?? null), posted = opts.posted ?? [];
  let ids = 0;
  const runlog = new RunLogBox({ ns: game.ns, storage: memoryStore(), url: "http://play.test/runlog", transport: { post: (_u, body) => (posted.push(JSON.parse(body) as RecordChunk), Promise.resolve(200)), beacon: () => true }, commit: "abc12345", now: () => 1_700_000_000_000, randomId: () => `0000-test-${String(++ids).padStart(4, "0")}`, enabled: true });
  return { store: testStore({ storage, game, runlog }).store, storage, game, posted, runlog };
}
type Page = ReturnType<typeof page>;
const saved = (p: Page) => JSON.parse(p.storage.getItem(storageKey(p.game.ns, "save"))!) as { state: unknown; undo: { keys: string[]; near?: { at: number } } | null };

/** Plays until `until` holds or the run is over, a legal action at a time, and gives each page it stood on. */
function play(p: Page, seed: number, until: (o: TinyShape["obs"]) => boolean = () => false, policy: "greedy" | "random" = "greedy"): TinyShape["obs"][] {
  const r = rand(seed), seen = [p.store.obs()!];
  for (let i = 0; i < 400 && p.store.getSnapshot().legal.length > 0 && !until(p.store.obs()!); i++) {
    expect(p.store.press(choose(policy, p.store.getSnapshot().legal, r))).toBeNull();
    p.store.settleNow();
    seen.push(p.store.obs()!);
  }
  return seen;
}

/** Takes back all it can, and gives the pages it went over, the last first. */
function allBack(p: Page): TinyShape["obs"][] {
  const seen = [];
  while (p.store.undo()) seen.push(p.store.obs()!);
  return seen;
}

/** A seed whose run ends so under this policy. */
function seedOf(result: "won" | "lost", policy: "greedy" | "random"): number {
  for (let seed = 1; seed < 60; seed++) {
    const p = page();
    p.store.newRun("regular", { seed });
    if (play(p, seed, undefined, policy).at(-1)!.result === result) return seed;
  }
  throw new Error(`no run is ${result}`);
}

describe("on Regular", () => {
  it("goes back over draws, the foe's turns, a fight won and what was taken after it, page by page to the run's start", () => {
    const p = page();
    p.store.newRun("regular", { seed: 2 });
    const seen = play(p, 2, (o) => o.fights === 1 && o.hand.length === 0);
    expect(new Set(seen.map((o) => o.page))).toEqual(new Set(["fight", "reward"]));
    expect(p.store.getSnapshot().shell.undoDepth).toBe(seen.length - 1);
    expect(allBack(p)).toEqual(seen.slice(0, -1).reverse());
    expect(p.store.getSnapshot().shell).toMatchObject({ undoDepth: 0, aheadDepth: seen.length - 1, back: true });
  });

  it("stops where an act's boss fell: his reward is chosen anew, his fight is not fought again", () => {
    const p = page({ boss: 0 });
    p.store.newRun("regular", { seed: 2 });
    play(p, 2, (o) => o.page === "reward");
    const reward = p.store.obs()!;
    expect(p.store.getSnapshot().shell.undoDepth).toBe(0);
    expect(p.store.undo()).toBe(false);
    for (const k of ["take:hit", "draw", "end"]) expect(p.store.press(k)).toBeNull(), p.store.settleNow();
    expect(allBack(p).at(-1)).toEqual(reward);
  });

  it("has the same luck again: the same steps lead to the same cards and the same end", () => {
    const seed = seedOf("lost", "random"), p = page();
    p.store.newRun("regular", { seed });
    const seen = play(p, seed, undefined, "random");
    allBack(p);
    expect(play(p, seed, undefined, "random")).toEqual(seen);
  });

  it("goes back into a run that was lost, which then counts as never ended, is saved where it stands, and ends once", () => {
    const seed = seedOf("lost", "random"), p = page();
    p.store.newRun("regular", { seed });
    const profile = p.store.currentSession()!.profile, before = p.store.past;
    play(p, seed, undefined, "random");
    expect(p.store.ended()?.won).toBe(false);
    expect(p.store.past.last).toHaveLength(1);
    expect(p.store.undo()).toBe(true);
    expect(p.store.ended()).toBeNull();
    expect(p.store.past).toEqual(before);
    expect(p.store.currentSession()!.profile).toEqual(profile);
    // The save goes on from there.
    const again = page({ storage: p.storage });
    expect(again.store.getSnapshot().shell.save).toMatchObject({ kind: "ok" });
    expect((again.store.getSnapshot().shell.save as { lost?: true }).lost).toBeUndefined();
    expect(again.store.continueRun()).toBe(true);
    expect(again.store.obs()).toEqual(p.store.obs());
    // Lost once more, forward again over the same step: one run lost, not two.
    expect(again.store.redo()).toBe(true);
    expect(again.store.ended()?.won).toBe(false);
    expect(again.store.past.last).toHaveLength(1);
    expect(again.store.past.streaks.regular.runs).toBe(1);
  });

  it("keeps the way back and the way forward over a reload, however long", () => {
    const p = page();
    p.store.newRun("regular", { seed: 4 });
    const seen = [p.store.obs()!];
    // Longer than what a save's page steps again as it opens.
    for (let i = 0; i < 90 && p.store.getSnapshot().legal.length > 0; i++) {
      const legal = p.store.getSnapshot().legal, o = p.store.obs()!;
      const guard = o.hand.find((h) => h.card === "guard");
      const key = o.page !== "fight" ? "take:guard" : guard !== undefined ? `play:${guard.uid}` : legal.some((l) => l.key === "draw") ? "draw" : "end";
      expect(p.store.press(key)).toBeNull();
      p.store.settleNow();
      seen.push(p.store.obs()!);
    }
    expect(seen.length).toBeGreaterThan(40);
    for (let i = 0; i < 3; i++) expect(p.store.undo()).toBe(true);
    expect(saved(p).undo!.near!.at).toBeGreaterThan(0);
    const again = page({ storage: p.storage });
    expect(again.store.continueRun()).toBe(true);
    expect(again.store.getSnapshot().shell).toMatchObject({ undoDepth: seen.length - 4, aheadDepth: 3, back: false });
    for (let i = 0; i < 3; i++) expect(again.store.redo()).toBe(true);
    expect(again.store.obs()).toEqual(seen.at(-1));
    expect(allBack(again)).toEqual(seen.slice(0, -1).reverse());
  });

  // Regression (2026-12-24): told by the run's record, a run that is not recorded was said to go back to its first step.
  it("says why it ends where it does, recorded or not, and over a reload", () => {
    const said = (p: Page, does: readonly string[] = []) => {
      for (const k of does) expect(p.store.press(k)).toBeNull(), p.store.settleNow();
      expect(p.store.openWay(null)).toBe(true);
      const { ends } = p.store.wayList()!.list;
      p.store.closeWay();
      const again = page({ storage: p.storage });
      expect(again.store.continueRun() && again.store.openWay(null)).toBe(true);
      expect(again.store.wayList()!.list.ends).toBe(ends);
      return ends;
    };
    for (const records of [true, false]) {
      const run = (difficulty: "regular" | "hard", boss: number | null = null) => {
        const p = page({ boss });
        p.runlog.setEnabled(records);
        p.store.newRun(difficulty, { seed: 2 });
        return p;
      };
      expect(said(run("regular"), ["draw"])).toBe("The run began here.");
      const past = run("regular", 0);
      play(past, 2, (o) => o.page === "reward");
      expect(past.store.nothingToUndo()).toBe("boss");
      expect(said(past, ["take:hit"])).toBe("The last boss stays beaten: this is as far back as you can go.");
      const hard = run("hard");
      play(hard, 2, (o) => o.page === "reward");
      expect(said(hard, ["take:hit"])).toBe("What came before showed you something new: it stands.");
    }
    // A save of before it was kept.
    const p = page(), key = storageKey(p.game.ns, "save");
    p.store.newRun("regular", { seed: 2 });
    expect(p.store.press("draw")).toBeNull();
    const { begins, ...old } = JSON.parse(p.storage.getItem(key)!) as { begins?: string };
    expect(begins).toBe("run");
    p.storage.setItem(key, JSON.stringify(old));
    const again = page({ storage: p.storage });
    expect(again.store.continueRun() && again.store.openWay(null)).toBe(true);
    expect(again.store.wayList()!.list.ends).toBe("This is as far back as you can go.");
  });

  it("keeps the way forward until something else is done, and the same step done again is nothing else", () => {
    const p = page();
    p.store.newRun("regular", { seed: 3 });
    for (const k of ["draw", "draw", "end"]) expect(p.store.press(k)).toBeNull(), p.store.settleNow();
    const end = p.store.obs()!;
    for (let i = 0; i < 3; i++) p.store.undo();
    expect(p.store.press("draw")).toBeNull();
    expect(p.store.getSnapshot().shell).toMatchObject({ aheadDepth: 2, back: false });
    p.store.settleNow();
    expect(p.store.redo() && p.store.redo()).toBe(true);
    expect(p.store.obs()).toEqual(end);
    p.store.undo();
    p.store.undo();
    expect(p.store.press("end")).toBeNull();
    expect(p.store.getSnapshot().shell.aheadDepth).toBe(0);
    expect(p.store.redo()).toBe(false);
  });
});

describe("on Hard", () => {
  it("stops at a draw and at the foe's turn, and not at what was taken on a page the engine lets go", () => {
    const p = page();
    p.store.newRun("hard", { seed: 2 });
    expect(p.store.press("draw")).toBeNull();
    p.store.settleNow();
    expect(p.store.undo()).toBe(false);
    play(p, 2, (o) => o.page === "reward");
    expect(p.store.undo(), "a fight won stands").toBe(false);
    const reward = p.store.obs()!;
    expect(p.store.press("take:guard")).toBeNull();
    p.store.settleNow();
    expect(p.store.undo()).toBe(true);
    expect(p.store.obs()).toEqual(reward);
  });
});

describe("the record of a run gone back into", () => {
  it("is one run, replayed to its last end, with the way back into it told", async () => {
    let undone = 0, ends = 0;
    for (let seed = 1; seed <= 25; seed++) {
      const p = page(), r = rand(seed * 17);
      p.store.newRun("regular", { seed });
      for (let round = 0; round < 4; round++) {
        play(p, seed * 5 + round, undefined, "random");
        if (p.store.ended()?.won !== false || round === 3) break;
        const n = 1 + Math.floor(r() * 12);
        for (let i = 0; i < n; i++) if (p.store.undo()) undone++;
        // Now and then forward again a little, or all the way into the same end.
        for (let i = Math.floor(r() * (n + 2)); i > 0; i--) p.store.redo();
      }
      if (p.store.ended() === null) p.store.newRun("regular", { seed: 99 });
      await p.runlog.flush();
      const first = p.posted[0]!.runId;
      // What the server has of it, whatever order the chunks came in.
      const text = p.posted.filter((c) => c.runId === first).flatMap((c) => c.lines).reverse().map((l) => JSON.stringify(l)).join("\n");
      const read = readRunLog(text);
      expect(read.problems, `seed ${seed}`).toEqual([]);
      const run = replayShellRun(p.game, read.log, null);
      if (!run.ok) throw new Error(`seed ${seed}: ${refusalText(run.refusal)}`);
      expect(run.run.result).toBe(read.log.footer!.summary.result);
      if (p.store.ended() !== null) expect(p.game.engine.observe(run.run.final)).toEqual(p.store.obs());
      if (read.log.ends !== undefined) ends++;
      expect(read.log.actions.every((a, i) => a.n === i + 1 && a.back === undefined)).toBe(true);
    }
    expect(undone).toBeGreaterThan(20);
    expect(ends).toBeGreaterThan(3);
  });
});
