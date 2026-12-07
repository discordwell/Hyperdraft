// Recording what players do (the owner, 2026-12-06, BRIEF 5.13): a run played in the client is recorded action by
// action, undos and look-ups included; the record replays to the run; it goes out in chunks at a case's end, a new day,
// the run's end and a hidden page, queued while offline (and the game plays the same); the browser keeps finished and
// abandoned runs; Settings' switch stops it; a save from before the recorder still becomes a record.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { newRun, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { RunLogChunk, RunLogLine } from "@yard/protocol";
import { assembleLog, parseRunLog, replayRunLog, runLogFromSave, stateHash } from "@yard/protocol";
import { greedyPolicy, rand } from "@yard/sim";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { SAVE_KEY, memoryStore, readSave } from "../../src/shared/session/save.ts";
import type { Transport } from "../../src/shared/session/runlog.ts";
import { HISTORY_CHARS, HISTORY_KEY, OUTBOX_CHARS, OUTBOX_KEY, RUN_KEY, RunLogBox } from "../../src/shared/session/runlog.ts";
import { Store } from "../../src/shared/app/store.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";

type Net = { readonly transport: Transport; readonly posted: RunLogChunk[]; readonly beacons: RunLogChunk[]; online: boolean; status: number; calls: number };

function net(): Net {
  const n: Net = {
    posted: [],
    beacons: [],
    online: true,
    status: 200,
    calls: 0,
    transport: {
      post: (_url, body) => {
        n.calls++;
        if (!n.online) return Promise.resolve(0);
        if (n.status !== 200) return Promise.resolve(n.status);
        n.posted.push(JSON.parse(body) as RunLogChunk);
        return Promise.resolve(200);
      },
      beacon: (_url, body) => {
        n.beacons.push(JSON.parse(body) as RunLogChunk);
        return true;
      },
    },
  };
  return n;
}

let ids = 0;
function box(store: KeyValueStore, n: Net, enabled = true): RunLogBox {
  let t = 1_700_000_000_000;
  return new RunLogBox({ storage: store, url: "http://play.test/runlog", transport: n.transport, commit: "test0001", now: () => (t += 1500), randomId: () => `0000-test-${String(++ids).padStart(4, "0")}`, enabled });
}

/** Plays a run through a Session with a mirror state for the greedy policy; undoes a play now and then and looks at things. */
function play(s: Session, runSeed: number, cap: number, from?: GameState): GameState {
  let mirror = from ?? newRun(noir, { seed: seed(runSeed), difficulty: "regular", profile: NEW_CLIENT_PROFILE });
  const r = rand(runSeed * 13 + 5);
  const undo: GameState[] = [];
  for (let i = 0; i < cap && s.obs().screen.view !== "over"; i++) {
    if (r.chance(0.2)) s.look(r.chance(0.5) ? "pile:draw" : "peek:c2");
    const key = greedyPolicy(r, s.obs().legal, mirror, noir).key;
    const c = s.act(key);
    if (!c.ok) throw new Error(`${key} refused`);
    const m = step(noir, mirror, c.action);
    if (!m.ok) throw new Error("mirror refused");
    if (s.undoDepth() > undo.length) undo.push(mirror);
    else undo.length = 0;
    mirror = m.state;
    if (s.undoDepth() > 0 && r.chance(0.3)) {
      s.undo();
      mirror = undo.pop()!;
    }
  }
  return mirror;
}

const lines = (cs: readonly RunLogChunk[]): RunLogLine[] => cs.flatMap((c) => c.lines);

describe("a run played in the client is recorded", () => {
  it("every committed action, undos and look-ups included, replays to the run; chunks go at a case's end and a new day", async () => {
    const store = memoryStore();
    const n = net();
    const b = box(store, n);
    const s = Session.newRun(noir, { seed: 1, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    const final = play(s, 1, 2000);
    await b.flush();
    const log = assembleLog(s.recordLines()!);
    expect(log.header.who).toEqual({ kind: "human" });
    expect(log.header.build.commit).toBe("test0001");
    expect(log.actions.some((a) => (a.undo?.length ?? 0) > 0)).toBe(true);
    expect(log.actions.some((a) => a.look?.includes("pile:draw"))).toBe(true);
    expect(log.actions.every((a) => a.ms === 1500 || (a.ms ?? 0) > 1500)).toBe(true);
    const r = replayRunLog(noir, log, { commit: "test0001" });
    expect(r.ok && stateHash(r.state)).toBe(stateHash(final));
    // What was sent is the record, in chunks that never take a line back.
    const sent = assembleLog(lines(n.posted));
    expect(sent.actions.map((a) => a.key)).toEqual(log.actions.map((a) => a.key));
    expect(n.posted.length).toBeGreaterThan(3);
    if (s.obs().screen.view === "over") {
      expect(sent.footer?.summary.result).toBe(s.obs().screen.view === "over" ? (s.obs().screen as { result: string }).result : "");
      expect(b.history().map((h) => h.runId)).toEqual([log.header.runId]);
      expect(parseRunLog(b.runText(log.header.runId)!).footer).not.toBeNull();
    }
  });

  it("a reload carries on the same record, and a new run over a saved one abandons it and keeps it", async () => {
    const store = memoryStore();
    const n = net();
    const b = box(store, n);
    const s = Session.newRun(noir, { seed: 2, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    play(s, 2, 25);
    const runId = s.recordLines()![0]!.t === "head" ? (s.recordLines()![0] as { runId: string }).runId : "";
    const l = readSave(store, noir);
    if (l.kind !== "ok") throw new Error("no save");
    const again = Session.resume(noir, l.envelope, store, b);
    expect(again.recordLines()).toEqual(s.recordLines());
    const key = again.obs().legal[0]!.key;
    again.act(key);
    expect(assembleLog(again.recordLines()!).actions.at(-1)?.key).toBe(key);
    // The title's NEW RUN over the saved run: it ends as abandoned, in the history and sent.
    Session.newRun(noir, { seed: 3, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    await b.flush();
    expect(b.history()).toMatchObject([{ runId, result: "abandoned" }]);
    const kept = parseRunLog(b.runText(runId)!);
    expect(kept.footer?.summary.result).toBe("abandoned");
    expect(replayRunLog(noir, kept).ok).toBe(true);
    expect(assembleLog(lines(n.posted.filter((c) => c.runId === runId))).footer?.summary.result).toBe("abandoned");
  });

  it("offline, chunks wait in the browser and the game plays the same; online, they go in order; hidden, they beacon", async () => {
    const storeA = memoryStore();
    const storeB = memoryStore();
    const offline = net();
    offline.online = false;
    const b = box(storeA, offline);
    const a = Session.newRun(noir, { seed: 4, difficulty: "regular" }, { mode: "run", store: storeA, profile: NEW_CLIENT_PROFILE, runlog: b });
    const plain = Session.newRun(noir, { seed: 4, difficulty: "regular" }, { mode: "run", store: storeB, profile: NEW_CLIENT_PROFILE });
    play(a, 4, 120);
    play(plain, 4, 120);
    expect(a.obs()).toEqual(plain.obs());
    await b.flush();
    expect(offline.posted).toEqual([]);
    const queued = b.queued();
    expect(queued.length).toBeGreaterThan(0);
    a.pageHidden();
    expect(offline.beacons.length).toBeGreaterThanOrEqual(queued.length);
    offline.online = true;
    await b.flush();
    expect(b.queued()).toEqual([]);
    expect(offline.posted.map((c) => c.chunk)).toEqual([...offline.posted.map((c) => c.chunk)].sort((x, y) => x - y));
  });

  it("a host that takes no run logs (405) is asked once a page; the queue waits, and the game plays on", async () => {
    const store = memoryStore();
    const n = net();
    n.status = 405;
    const b = box(store, n);
    const s = Session.newRun(noir, { seed: 9, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    play(s, 9, 120);
    await b.flush();
    expect(n.calls).toBe(1);
    expect(b.queued().length).toBeGreaterThan(1);
    s.pageHidden();
    expect(n.beacons).toEqual([]);
  });

  it("the switch off sends nothing and drops the queue; the history is still kept in the browser", async () => {
    const store = memoryStore();
    const n = net();
    n.online = false;
    const b = box(store, n);
    const s = Session.newRun(noir, { seed: 5, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    const m = play(s, 5, 40);
    expect(b.queued().length).toBeGreaterThan(0);
    b.setEnabled(false);
    expect(store.getItem(OUTBOX_KEY)).toBeNull();
    n.online = true;
    play(s, 5, 2000, m);
    await b.flush();
    s.abandon();
    expect(n.posted).toEqual([]);
    expect(JSON.parse(store.getItem(HISTORY_KEY)!)).toHaveLength(1);
  });

  it("the store records look-ups: a drawer, a pile, an enemy, a day off, a place", () => {
    const store = memoryStore();
    const n = net();
    const b = box(store, n);
    const st = new Store({ game: noir, clock: new ManualClock(), storage: store, strict: true, randomSeed: () => 7, runlog: b });
    st.setSettings({ speed: "instant" });
    st.newRun("regular", { seed: 7 });
    st.openDrawer("discard");
    st.openDrawer("deck");
    st.openDrawer("settings");
    st.look("tip:Exposed");
    const enemy = st.getSnapshot().obs!.screen;
    if (enemy.view === "encounter" && enemy.enemies[0] !== undefined) st.inspect({ kind: "enemy", uid: enemy.enemies[0].uid });
    const s = st.currentSession()!;
    s.act(s.obs().legal.find((l) => l.action.t === "endTurn")!.key);
    const first = assembleLog(s.recordLines()!).actions[0]!;
    expect(first.look?.slice(0, 4)).toEqual(["pile:discard", "pile:deck", "drawer:settings", "tip:Exposed"]);
    expect(first.look?.some((x) => x.startsWith("enemy:e"))).toBe(enemy.view === "encounter" && enemy.enemies.length > 0);
  });

  it("guided and fixture sessions, and a page with no box, record nothing", () => {
    const store = memoryStore();
    const b = box(store, net());
    const f = Session.newRun(noir, { seed: 8, difficulty: "regular" }, { mode: "fixture", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    expect(f.recordLines()).toBeNull();
    const plain = Session.newRun(noir, { seed: 8, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE });
    expect(plain.recordLines()).toBeNull();
  });
});

describe("what the browser keeps stays small, so the save always fits beside it", () => {
  it("the history keeps the newest runs within its budget, and the outbox the newest chunks within its own", () => {
    const store = memoryStore();
    const n = net();
    n.online = false;
    const b = box(store, n);
    const s = Session.newRun(noir, { seed: 10, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    play(s, 10, 200);
    const lines = s.recordLines()!;
    const head = lines[0] as { runId: string };
    // Many copies of one long run, each under its own id.
    const copies = 1 + Math.ceil((HISTORY_CHARS * 2) / JSON.stringify(lines).length);
    for (let i = 0; i < copies; i++) b.keep(lines.map((l) => (l.t === "head" ? { ...l, runId: `r-copy-${String(i).padStart(6, "0")}` } : l)));
    const kept = b.history();
    expect(kept.length).toBeLessThan(copies);
    expect(kept.at(-1)?.runId).toBe(`r-copy-${String(copies - 1).padStart(6, "0")}`);
    const chars = [...store.data].filter(([k]) => k.startsWith(RUN_KEY)).reduce((a, [, v]) => a + v.length, 0);
    expect(chars).toBeLessThanOrEqual(HISTORY_CHARS + JSON.stringify(lines).length);
    expect(store.getItem(RUN_KEY + "r-copy-000000")).toBeNull();
    for (let i = 0; i < 400; i++) b.send({ runId: head.runId, chunk: 1000 + i, lines: lines.slice(0, 20) });
    expect((store.getItem(OUTBOX_KEY) ?? "").length).toBeLessThanOrEqual(OUTBOX_CHARS + 20_000);
    expect(b.queued().at(-1)?.chunk).toBe(1399);
  });
});

describe("a save from before the recorder", () => {
  it("becomes a record of the run as far as the save allows, and the run records on from there", () => {
    const store = memoryStore();
    const s = Session.newRun(noir, { seed: 6, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE });
    play(s, 6, 80);
    const env = JSON.parse(store.getItem(SAVE_KEY)!) as { state: GameState; journal: { key: string }[] };
    expect((env as { rec?: unknown }).rec).toBeUndefined();
    const converted = runLogFromSave(noir, env, { runId: "r-converted-0001", playerId: "p-owner-0001", commit: "17a6f39b" });
    if (!converted.ok) throw new Error(converted.reason);
    expect(converted.log.header.source).toBe("save");
    expect(converted.log.actions.length).toBe(env.journal.length);
    expect(replayRunLog(noir, converted.log).ok).toBe(true);
    // Continuing it in a build with the recorder: the journal becomes the record's first lines.
    const l = readSave(store, noir);
    if (l.kind !== "ok") throw new Error("no save");
    const b = box(store, net());
    const again = Session.resume(noir, l.envelope, store, b);
    const rec = assembleLog(again.recordLines()!);
    expect(rec.header.source).toBe("save");
    expect(rec.actions.map((a) => a.key)).toEqual(env.journal.map((e) => e.key));
  });

  it("is refused when its journal does not replay to the saved state", () => {
    const store = memoryStore();
    const s = Session.newRun(noir, { seed: 6, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE });
    play(s, 6, 30);
    const env = JSON.parse(store.getItem(SAVE_KEY)!) as { state: GameState; journal: { key: string }[] };
    const r = runLogFromSave(noir, { ...env, journal: env.journal.slice(0, -1) }, { runId: "r-converted-0002", playerId: "p-owner-0001", commit: null });
    expect(r.ok).toBe(false);
  });
});
