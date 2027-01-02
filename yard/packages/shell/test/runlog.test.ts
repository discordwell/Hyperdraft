// The record of a player's run (session/record.ts, session/runlog.ts; ruling 5.13): it reaches the play server whole and
// plays again there to the same end, and nothing leaves the browser that he has said should stay.

import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readRunLog, refusalText } from "@yard/protocol";
import type { Shape } from "../../../harness/scaffold/client/engine.tsx";
import { makeRunlogStore } from "../../../tools/play-server/handler.ts";
import { testDir } from "../../tmp/src/test.ts";
import { replayShellRun } from "../node/replay.ts";
import type { GameClient } from "../src/game.ts";
import { KEY, storageKey } from "../src/game.ts";
import type { RecordChunk, RecordLine } from "../src/session/record.ts";
import { OUTBOX_CHARS, RunLogBox } from "../src/session/runlog.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { memoryStore, readSlot } from "../src/session/save.ts";
import { Session, expectOf } from "../src/session/session.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { rand, testStore } from "./helpers.ts";

/** What the runs of a browser are sent to: what came there, by post and by beacon, and what it answers. */
function net(answers: (c: RecordChunk) => number = () => 200) {
  const n = { came: [] as RecordChunk[], status: answers };
  const take = (body: string): number => {
    const chunk = JSON.parse(body) as RecordChunk, status = n.status(chunk);
    if (status === 200) n.came.push(chunk);
    return status;
  };
  return Object.assign(n, { transport: { post: (_: string, body: string) => Promise.resolve(take(body)), beacon: (_: string, body: string) => take(body) === 200 } });
}
let ids = 0;
function box(storage: KeyValueStore, n: ReturnType<typeof net>, enabled = true, ns = tiny.ns): RunLogBox {
  let t = 1_700_000_000_000;
  return new RunLogBox({ ns, storage, url: "http://play.test/runlog", transport: n.transport, commit: "abc12345", now: () => (t += 700), randomId: () => `0000-test-${String(++ids).padStart(4, "0")}`, enabled });
}
const run = (storage: KeyValueStore, runlog: RunLogBox, seed = 4) => Session.newRun(tiny, { seed, difficulty: "regular", variant: null }, { mode: "run", store: storage, profile: engine.profiles.fresh, runlog });

/** Plays a session on, a random action at a time, with an undo now and then. */
function play(s: Session<TinyShape> | Session<Shape>, cap = 400, seed = 9): void {
  const r = rand(seed);
  for (let i = 0; i < cap && s.legal().length > 0; i++) {
    const keys = s.legal().map((l) => l.key);
    s.act(keys.find((k) => k.startsWith("play") && r() < 0.8) ?? keys[Math.floor(r() * keys.length)]!);
    if (s.undoDepth() > 0 && r() < 0.25) s.undo();
  }
}
const lines = (n: { readonly came: readonly RecordChunk[] }): RecordLine[] => n.came.flatMap((c) => c.lines);
/** The same as the server keeps it: a chunk that came by beacon and by post is one. */
const linesOnce = (n: { readonly came: readonly RecordChunk[] }): RecordLine[] => n.came.filter((c, i) => n.came.findIndex((x) => x.chunk === c.chunk) === i).flatMap((c) => c.lines);
const text = (all: readonly RecordLine[]): string => all.map((l) => `${JSON.stringify(l)}\n`).join("");

it("a run that is played arrives at the play server, reads whole and plays again to the state it ended in", async () => {
  const template = ((await import(/* @vite-ignore */ join(import.meta.dirname, "../../../harness/scaffold/client/index.tsx"))) as { readonly default: GameClient<Shape> }).default;
  const n = net(), b = box(memoryStore(), n, true, template.ns), dir = testDir("yard-record-");
  const s = Session.newRun(template, { seed: 11, difficulty: "regular", variant: null }, { mode: "run", store: memoryStore(), profile: template.engine.profiles.fresh, runlog: b });
  play(s, 160);
  s.abandon();
  await b.flush();
  try {
    const store = makeRunlogStore(dir);
    for (const c of n.came) expect((await store(JSON.stringify(c))).status).toBe(200);
    const read = readRunLog(readFileSync(join(dir, `${n.came[0]!.runId}.jsonl`), "utf8"));
    expect(read.problems).toEqual([]);
    const again = replayShellRun(template, read.log, null);
    if (!again.ok) throw new Error(refusalText(again.refusal));
    expect(template.engine.observe(again.run.final)).toEqual(s.obs());
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// 2027-01-02: a run on Regular sent a fight as the next one began, so of whoever left in the first one the server had that a run was begun and nothing else.
it("what was played of a fight is sent as the page is hidden, and a run that is gone back over after that still reads and plays again to where it stands", async () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const n = net(), b = box(memoryStore(), n), s = run(memoryStore(), b, seed), r = rand(seed);
    let hidden = 0;
    for (let i = 0; i < 400 && s.legal().length > 0; i++) {
      play(s, 1, seed * 1000 + i);
      if (s.undoDepth() === 0 || r() > 0.3) continue;
      s.pageHidden();
      await b.flush();
      hidden++;
      expect(linesOnce(n)).toEqual(s.recordLines());
      for (let back = Math.floor(r() * 4); back > 0 && s.undoDepth() > 0; back--) s.undo();
    }
    s.pageHidden();
    await b.flush();
    const read = readRunLog(text(linesOnce(n)));
    expect([hidden > 0, read.problems]).toEqual([true, []]);
    const again = replayShellRun(tiny, read.log, null);
    if (!again.ok) throw new Error(refusalText(again.refusal));
    expect(engine.observe(again.run.final)).toEqual(s.obs());
  }
});

// Pelagic, 2026-12-21: a run stopped playing again at an answer the engine takes and its list of actions left out.
it("a run plays again through an action the engine takes though its list leaves it out, and stops by name at one it does not", () => {
  const s = run(memoryStore(), box(memoryStore(), net()));
  play(s);
  const { log } = readRunLog(text(s.recordLines()!));
  const sampled = { ...tiny, engine: { ...engine, legal: (o: Parameters<typeof engine.legal>[0]) => engine.legal(o).filter((l) => !l.key.startsWith("play")) } };
  const ok = replayShellRun(sampled, log, null);
  if (!ok.ok) throw new Error(refusalText(ok.refusal));
  expect(engine.observe(ok.run.final)).toEqual(s.obs());
  const wrong = replayShellRun(tiny, { ...log, actions: [{ ...log.actions[0]!, key: "play:999" }, ...log.actions.slice(1)] }, null);
  expect(wrong.ok ? null : wrong.refusal).toMatchObject({ at: 1, reason: expect.stringMatching(/^play:999 was refused/) });
});

describe("on a line that is down", () => {
  it("the game plays the same, and the run goes out whole and in order once it is back, over a reload too", async () => {
    const storage = memoryStore(), n = net(() => 0), b = box(storage, n), s = run(storage, b);
    play(s, 6);
    const slot = readSlot<TinyShape>(storage, expectOf(tiny));
    if (slot.kind !== "ok") throw new Error(slot.kind);
    const back = Session.resume(tiny, slot.envelope, { store: storage, runlog: b });
    play(back);
    await b.flush();
    expect([back.obs().page, n.came]).toEqual(["over", []]);
    n.status = () => 200;
    await b.flush();
    expect(lines(n)).toEqual(back.recordLines());
  });

  it("what waits to go stays small, so that the save fits beside it", () => {
    const storage = memoryStore(), b = box(storage, net(() => 0)), line = { t: "act", n: 1, key: "x".repeat(200) } as RecordLine;
    for (let chunk = 0; chunk < 400; chunk++) b.send({ runId: "r", chunk, lines: Array.from({ length: 20 }, () => line) });
    expect(storage.getItem(storageKey(tiny.ns, "outbox"))!.length).toBeLessThanOrEqual(OUTBOX_CHARS + 20_000);
    expect(b.queued().at(-1)?.chunk).toBe(399);
  });

  // 2026-12-24: a service older than the game refuses a header with a word it does not know, and the run was dropped.
  it("a service older than the game is given the run without the word it does not know", async () => {
    const storage = memoryStore(), n = net((c) => (c.lines.some((l) => l.t === "head" && l.free === true) ? 400 : 200)), b = box(storage, n), s = run(storage, b);
    play(s);
    await b.flush();
    const { free: _, ...head } = s.recordLines()![0] as Extract<RecordLine, { t: "head" }>;
    expect(lines(n)).toEqual([head, ...s.recordLines()!.slice(1)]);
  });
});

// 2026-12-08: switched off, a run was still recorded in the browser, and switched on again it sent the part played while off.
describe("with RECORD RUNS off", () => {
  it("nothing of a run goes out, not even once it is on again; the next run does, from its start", async () => {
    const storage = memoryStore(), n = net(), b = box(storage, n, false), s = run(storage, b);
    play(s, 8);
    b.setEnabled(true);
    play(s);
    s.pageHidden();
    await b.flush();
    expect([s.obs().page, n.came, storage.getItem(storageKey(tiny.ns, KEY.player))]).toEqual(["over", [], null]);
    const next = run(storage, b, 9);
    play(next);
    await b.flush();
    expect(lines(n)).toEqual(next.recordLines());
  });

  it("switched off in the middle of a run, nothing played since goes out, over a reload too", async () => {
    const storage = memoryStore(), n = net(), b = box(storage, n), { store } = testStore({ storage, runlog: b });
    store.newRun("regular", { seed: 4 });
    const s = store.currentSession()!;
    for (let i = 0; i < 400 && n.came.length === 0; i++) play(s, 1, i);
    await b.flush();
    const before = lines(n);
    expect(before.length).toBeGreaterThan(0);
    store.setSettings({ record: false });
    play(s, 4);
    store.setSettings({ record: true });
    const slot = readSlot<TinyShape>(storage, expectOf(tiny));
    if (slot.kind !== "ok") throw new Error(slot.kind);
    const back = Session.resume(tiny, slot.envelope, { store: storage, runlog: b });
    play(back);
    back.pageHidden();
    await b.flush();
    expect(lines(n)).toEqual(before);
  });

  it("a page made for a picture or a check records nothing", () => {
    const storage = memoryStore(), s = Session.newRun(tiny, { seed: 1, difficulty: "regular", variant: null }, { mode: "fixture", store: storage, profile: engine.profiles.fresh, runlog: box(storage, net()) });
    play(s, 3);
    expect(s.recordLines()).toBeNull();
  });
});
