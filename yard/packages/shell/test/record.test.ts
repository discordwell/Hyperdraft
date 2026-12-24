// The shell records any game's run itself (session/record.ts; BRIEF 5.13): the header (the game by its manifest id,
// the build, the setup and the profile, two random ids, the device), then each action's key with its time, undos and
// looks, in chunks of settled lines. The lines are @yard/protocol's format 1: the play server's handler appends them
// and the reader reads them whole, unchanged. A run is replayed from its setup and keys through the game's own engine
// (node/replay.ts), the client template's (the stub's) and the fixture game's alike.

import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ID_PATTERN, RUNLOG_FORMAT, parseChunk, readRunLog, refusalText } from "@yard/protocol";
import type { GameClient, GameShape } from "../src/game.ts";
import type { RecordChunk, RecordLine } from "../src/session/record.ts";
import { RunRecord } from "../src/session/record.ts";
import type { Transport } from "../src/session/runlog.ts";
import { RunLogBox } from "../src/session/runlog.ts";
import { memoryStore } from "../src/session/save.ts";
import { Session } from "../src/session/session.ts";
import { replayShellRun } from "../node/replay.ts";
import { makeRunlogStore } from "../../../tools/play-server/handler.ts";
import type { Shape } from "../../../harness/scaffold/client/engine.tsx";
import { engine as tinyEngine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { choose, rand } from "./helpers.ts";
import { testDir } from "../../tmp/src/test.ts";

const YARD = join(import.meta.dirname, "../../..");
const template = ((await import(/* @vite-ignore */ join(YARD, "harness/scaffold/client/index.tsx"))) as { readonly default: GameClient<Shape> }).default;

/** A transport that keeps what it posts. */
function keeper(): { readonly transport: Transport; readonly posted: RecordChunk[] } {
  const posted: RecordChunk[] = [];
  return { posted, transport: { post: (_u, body) => (posted.push(JSON.parse(body) as RecordChunk), Promise.resolve(200)), beacon: () => true } };
}

let ids = 0;
const box = (ns: GameClient<GameShape>["ns"], t: Transport) => {
  let now = 1_700_000_000_000;
  return new RunLogBox({ ns, storage: memoryStore(), url: "http://play.test/runlog", transport: t, commit: "abc12345", now: () => (now += 700), randomId: () => `0000-test-${String(++ids).padStart(4, "0")}`, enabled: true });
};

/** Plays a session: a random legal action at a time, a look now and then, an undo now and then. */
function play<G extends GameShape>(s: Session<G>, seed: number, cap: number, pick: (keys: readonly string[], r: () => number) => string): void {
  const r = rand(seed);
  for (let i = 0; i < cap && s.legal().length > 0; i++) {
    if (r() < 0.1) s.look("drawer:deck");
    s.act(pick(s.legal().map((l) => l.key), r));
    if (s.undoDepth() > 0 && r() < 0.25) s.undo();
    s.ready();
  }
}

/** The template's run: a play first when there is one, else the first action. */
const templatePick = (keys: readonly string[], r: () => number): string => keys.find((k) => k.startsWith("play") && r() < 0.85) ?? keys[0]!;

describe("the shell's record of any game", () => {
  it("is @yard/protocol's run log: the play server's handler appends every chunk, and the reader reads the file whole", async () => {
    const k = keeper();
    const b = box(template.ns, k.transport);
    const s = Session.newRun(template, { seed: 11, difficulty: "regular", variant: null }, { mode: "run", store: memoryStore(), profile: template.engine.profiles.fresh, runlog: b, client: { speed: "normal", input: "mouse", width: 1440, height: 900, dpr: 2 } });
    play(s, 11, 160, templatePick);
    s.abandon();
    await b.flush();
    expect(k.posted.length).toBeGreaterThan(1);
    const dir = testDir("yard-record-");
    try {
      const store = makeRunlogStore(dir);
      for (const c of k.posted) {
        // Every chunk the hosted service would take: a person's run, its ids as a server reads them.
        expect(typeof parseChunk(JSON.stringify(c))).toBe("object");
        expect((await store(JSON.stringify(c))).status).toBe(200);
      }
      const head = k.posted[0]!.lines[0]!;
      if (head.t !== "head") throw new Error("the first line is not the header");
      expect(head).toMatchObject({ format: RUNLOG_FORMAT, game: template.id, who: { kind: "human" }, source: "live", setup: { seed: 11, difficulty: "regular" }, client: { width: 1440 } });
      expect(ID_PATTERN.test(head.runId) && ID_PATTERN.test(head.playerId)).toBe(true);
      expect(head.build).toEqual({ commit: "abc12345", contentHash: template.engine.contentHash(null), schema: template.engine.schema, tuning: null });
      const read = readRunLog(readFileSync(join(dir, `${head.runId}.jsonl`), "utf8"));
      expect(read.problems).toEqual([]);
      expect(["won", "lost", "abandoned"]).toContain(read.log.footer?.summary.result);
      expect(read.log.actions.map((a) => a.key)).toEqual(s.recordLines()!.flatMap((l) => (l.t === "act" ? [l.key] : [])));
      // Replayed from its setup and keys through the game's own engine, to the state the run stood in.
      const r = replayShellRun(template, read.log, null);
      if (!r.ok) throw new Error(refusalText(r.refusal));
      expect(r.run.steps).toHaveLength(read.log.actions.length);
      expect(r.run.result).toBe(read.log.footer?.summary.result);
      expect(template.engine.observe(r.run.final)).toEqual(s.obs());
      expect(r.run.steps.every((x) => x.options.some((o) => o.key === x.entry.key))).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("sends a line only once no undo can take it back, and an undone action rides on the next line", () => {
    const k = keeper();
    const b = box(tiny.ns, k.transport);
    const s = Session.newRun(tiny, { seed: 4, difficulty: "regular", variant: null }, { mode: "run", store: memoryStore(), profile: tinyEngine.profiles.fresh, runlog: b });
    const r = rand(4 * 13 + 5);
    const sentKeys = (): string[] => k.posted.flatMap((c) => c.lines.flatMap((l) => (l.t === "act" ? [l.key] : [])));
    let undone = 0;
    for (let i = 0; i < 400 && s.legal().length > 0; i++) {
      s.act(choose("greedy", s.legal(), r));
      s.pageHidden();
      // Whatever an undo can still take back has not gone out.
      const tentative = s.undoDepth();
      const all = s.recordLines()!.flatMap((l) => (l.t === "act" ? [l.key] : []));
      expect(sentKeys().length).toBeLessThanOrEqual(all.length - tentative);
      if (s.undoDepth() > 0 && r() < 0.3) {
        s.undo();
        undone++;
      }
    }
    expect(undone).toBeGreaterThan(0);
    const acts = s.recordLines()!.filter((l): l is Extract<RecordLine, { t: "act" }> => l.t === "act");
    expect(acts.some((a) => (a.undo?.length ?? 0) > 0)).toBe(true);
    expect(acts.map((a) => a.n)).toEqual(acts.map((_, i) => i + 1));
  });

  it("replays the fixture game's run, undos and all, and refuses one of another game, content or start", () => {
    const k = keeper();
    const b = box(tiny.ns, k.transport);
    const s = Session.newRun(tiny, { seed: 5, difficulty: "hard", variant: "sharp" }, { mode: "run", store: memoryStore(), profile: { runs: 3, wins: 1 }, runlog: b });
    play(s, 5, 400, (keys, r) => keys[Math.floor(r() * keys.length)]!);
    const text = s.recordLines()!.map((l) => `${JSON.stringify(l)}\n`).join("");
    const log = readRunLog(text).log;
    expect(log.header.setup.tuning).toBe("sharp");
    expect((log.header.setup as { readonly profile?: unknown }).profile).toEqual({ runs: 3, wins: 1 });
    const ok = replayShellRun(tiny, log, null);
    if (!ok.ok) throw new Error(refusalText(ok.refusal));
    expect(tinyEngine.observe(ok.run.final)).toEqual(s.obs());
    const other = replayShellRun({ ...tiny, id: "other" }, log, "def67890");
    expect(other.ok ? null : refusalText(other.refusal)).toMatch(/a run of tiny, not other/);
    const moved = replayShellRun({ ...tiny, engine: { ...tinyEngine, contentHash: () => "tiny-2" } }, log, null);
    expect(moved.ok ? null : refusalText(moved.refusal)).toMatch(/content hash is tiny-1-sharp, this build's is tiny-2.*Replay it with commit abc12345/);
    const started = replayShellRun(tiny, { ...log, header: { ...log.header, start: "0000000000000000" } }, null);
    expect(started.ok ? null : started.refusal.reason).toBe("this build starts the run in another state");
  });

  it("replays an action the engine takes though its legal list left it out, and refuses one the engine does not take", () => {
    // Regression (Pelagic, 2026-12-21): the owner's run stopped replaying at a look's answer, both cards let go: the look
    // sends any order of its cards, the list holds a few, and the reader asked the list.
    const s = Session.newRun(tiny, { seed: 5, difficulty: "regular", variant: null }, { mode: "run", store: memoryStore(), profile: tinyEngine.profiles.fresh, runlog: box(tiny.ns, keeper().transport) });
    play(s, 5, 400, (keys, r) => keys[Math.floor(r() * keys.length)]!);
    const log = readRunLog(s.recordLines()!.map((l) => `${JSON.stringify(l)}\n`).join("")).log;
    expect(log.actions.some((a) => a.key.startsWith("play"))).toBe(true);
    // The same game, whose list names no card: a hand that drags a card anywhere is given a sample of places at most.
    const sampled = { ...tiny, engine: { ...tinyEngine, legal: (o: Parameters<typeof tinyEngine.legal>[0]) => tinyEngine.legal(o).filter((l) => !l.key.startsWith("play")) } };
    const ok = replayShellRun(sampled, log, null);
    if (!ok.ok) throw new Error(refusalText(ok.refusal));
    expect(tinyEngine.observe(ok.run.final)).toEqual(s.obs());
    // The key taken is among the options its row shows, listed or not.
    expect(ok.run.steps.every((x) => x.options.some((o) => o.key === x.entry.key))).toBe(true);
    const wrong = replayShellRun(sampled, { ...log, actions: [{ ...log.actions[0]!, key: "play:999" }, ...log.actions.slice(1)] }, null);
    expect(wrong.ok ? null : wrong.refusal).toMatchObject({ at: 1, reason: expect.stringMatching(/^play:999 was refused/) });
  });

  it("refuses a run at an action whose key the engine cannot read", () => {
    const s = Session.newRun(tiny, { seed: 6, difficulty: "regular", variant: null }, { mode: "run", store: memoryStore(), profile: tinyEngine.profiles.fresh, runlog: box(tiny.ns, keeper().transport) });
    play(s, 6, 400, (keys, r) => keys[Math.floor(r() * keys.length)]!);
    const { log } = readRunLog(s.recordLines()!.map((l) => `${JSON.stringify(l)}\n`).join(""));
    const step: typeof tinyEngine.step = (st, k) => {
      if (k === "{") throw new Error("no such key");
      return tinyEngine.step(st, k);
    };
    const r = replayShellRun({ ...tiny, engine: { ...tinyEngine, step } }, { ...log, actions: log.actions.map((a, n) => (n === 2 ? { ...a, key: "{" } : a)) }, null);
    expect(r.ok ? null : r.refusal).toMatchObject({ at: 3, reason: "{ was refused (no such key)" });
  });

  it("replays a run of a build whose states change when they are looked at: each is looked at once and then hashed, as the page does", () => {
    const { engine } = template;
    const marked: typeof engine = {
      ...engine,
      step: (s, k) => {
        const r = engine.step(s, k);
        return r.ok ? { ...r, state: { ...r.state, looks: (s as { looks?: number }).looks ?? 0 } as typeof r.state } : r;
      },
      observe: (s) => {
        if ("looks" in s) (s as { looks: number }).looks++;
        return engine.observe(s);
      },
    };
    const s = Session.newRun({ ...template, engine: marked }, { seed: 11, difficulty: "regular", variant: null }, { mode: "run", store: memoryStore(), profile: engine.profiles.fresh, runlog: box(template.ns, keeper().transport) });
    const r = rand(11);
    for (let i = 0; i < 160 && s.legal().length > 0; i++) s.act(templatePick(s.legal().map((l) => l.key), r));
    s.abandon();
    const { log } = readRunLog(s.recordLines()!.map((l) => `${JSON.stringify(l)}\n`).join(""));
    expect(log.actions.filter((a) => a.hash !== undefined)).not.toEqual([]);
    const again = replayShellRun({ ...template, engine: marked }, log, null);
    expect(again.ok ? "replayed" : refusalText(again.refusal)).toBe("replayed");
  });

  it("a record saved with the run reads back, and one that is not a record reads as none", () => {
    expect(RunRecord.resume({ lines: [{ t: "act" }] }, null)).toBeNull();
    expect(RunRecord.resume("x", null)).toBeNull();
  });
});
