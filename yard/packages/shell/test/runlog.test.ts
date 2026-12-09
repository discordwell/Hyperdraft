// Recording what players do (the owner, 2026-12-06, BRIEF 5.13; game.ts `Recorder`): a run played on the shell is
// recorded action by action through the game's recorder, undos and look-ups included; it goes out in chunks where the
// game says one closes, at the run's end and on a hidden page, queued while offline (and the game plays the same); a
// reload carries on the record; a new run over a saved one abandons and keeps it; the browser keeps finished and
// abandoned runs under the game's namespace and one anonymous player id for the site; Settings' switch stops it; a
// fixture records nothing.

import { describe, expect, it } from "vitest";
import type { RecordChunk, RecordLine } from "../src/session/record.ts";
import { PLAYER_KEY, storageKey } from "../src/game.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { memoryStore, readSlot } from "../src/session/save.ts";
import type { Transport } from "../src/session/runlog.ts";
import { HISTORY_CHARS, OUTBOX_CHARS, RunLogBox } from "../src/session/runlog.ts";
import { Session, expectOf } from "../src/session/session.ts";
import { tipLook } from "../src/app/looks.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { choose, rand, testStore } from "./helpers.ts";

type Net = { readonly transport: Transport; readonly posted: RecordChunk[]; readonly beacons: RecordChunk[]; online: boolean; status: number; calls: number };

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
        n.posted.push(JSON.parse(body) as RecordChunk);
        return Promise.resolve(200);
      },
      beacon: (_url, body) => {
        n.beacons.push(JSON.parse(body) as RecordChunk);
        return true;
      },
    },
  };
  return n;
}

let ids = 0;
function box(store: KeyValueStore, n: Net, enabled = true): RunLogBox {
  let t = 1_700_000_000_000;
  return new RunLogBox({ ns: tiny.ns, storage: store, url: "http://play.test/runlog", transport: n.transport, commit: "test0001", now: () => (t += 1500), randomId: () => `0000-test-${String(++ids).padStart(4, "0")}`, enabled });
}

const start = (store: KeyValueStore, b: RunLogBox | null, seed = 4) => Session.newRun(tiny, { seed, difficulty: "regular", variant: null }, { mode: "run", store, profile: engine.profiles.fresh, runlog: b });

/** Plays a session on, looking at things and undoing a play now and then. */
function play(s: Session<TinyShape>, seed: number, cap: number): void {
  const r = rand(seed * 13 + 5);
  for (let i = 0; i < cap && s.legal().length > 0; i++) {
    if (r() < 0.2) s.look(r() < 0.5 ? "drawer:deck" : tipLook("Health 30"));
    s.act(choose("greedy", s.legal(), r));
    if (s.undoDepth() > 0 && r() < 0.3) s.undo();
  }
}

const lines = (cs: readonly RecordChunk[]): RecordLine[] => cs.flatMap((c) => c.lines);
const acts = (ls: readonly RecordLine[]) => ls.filter((l) => l.t === "act");

describe("a run played on the shell is recorded", () => {
  it("every settled action, undos and look-ups included; chunks go where the game closes one and at the run's end", async () => {
    const store = memoryStore();
    const n = net();
    const b = box(store, n);
    const s = start(store, b);
    play(s, 4, 400);
    expect(s.obs().page).toBe("over");
    await b.flush();
    const sent = lines(n.posted);
    expect(sent[0]?.t).toBe("head");
    expect(sent.at(-1)?.t).toBe("end");
    expect(acts(sent).map((a) => a.n)).toEqual(acts(sent).map((_, i) => i + 1));
    expect(acts(sent).some((a) => a.t === "act" && (a.undo?.length ?? 0) > 0)).toBe(true);
    expect(acts(sent).some((a) => a.t === "act" && (a.look ?? []).includes("drawer:deck"))).toBe(true);
    // A fight's end closes a chunk (the fixture's `closesChunk`): more than one went.
    expect(n.posted.length).toBeGreaterThan(1);
    expect(sent).toEqual(s.recordLines());
    // The finished run is kept in the browser, under the game's namespace.
    expect(b.history()).toHaveLength(1);
    expect(b.history()[0]).toMatchObject({ result: s.obs().result, difficulty: "regular" });
    expect(store.getItem(storageKey(tiny.ns, "runs"))).not.toBeNull();
  });

  it("names one anonymous player for the whole site, and keeps every other key under the game's namespace", async () => {
    const store = memoryStore();
    const n = net();
    n.online = false;
    const s = start(store, box(store, n));
    play(s, 4, 30);
    const head = s.recordLines()![0]!;
    expect(head.t === "head" && head.playerId).toBe(store.getItem(PLAYER_KEY));
    expect([...store.data.keys()].filter((k) => k !== PLAYER_KEY).every((k) => k.startsWith("yard.tiny."))).toBe(true);
  });

  it("a reload carries on the same record, and a new run over a saved one abandons it and keeps it", async () => {
    const store = memoryStore();
    const n = net();
    const b = box(store, n);
    const s = start(store, b);
    play(s, 4, 6);
    const o = readSlot<TinyShape>(store, expectOf(tiny));
    if (o.kind !== "ok") throw new Error(o.kind);
    const back = Session.resume(tiny, o.envelope, { store, runlog: b });
    expect(back.recordLines()).toEqual(s.recordLines());
    play(back, 4, 3);
    expect(acts(back.recordLines()!).length).toBeGreaterThan(acts(s.recordLines()!).length);
    start(store, b, 9);
    expect(b.history()).toHaveLength(1);
    expect(b.history()[0]!.result).toBe("abandoned");
    await b.flush();
    expect(lines(n.posted).filter((l) => l.t === "end")).toHaveLength(1);
  });

  it("offline, chunks wait in the browser and the game plays the same; online, they go in order; hidden, they beacon", async () => {
    const storeA = memoryStore();
    const offline = net();
    offline.online = false;
    const b = box(storeA, offline);
    const a = start(storeA, b);
    const plain = start(memoryStore(), null);
    play(a, 4, 400);
    play(plain, 4, 400);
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
    expect(offline.posted.map((c) => c.chunk)).toEqual(offline.posted.map((_, i) => i));
  });

  it("a host that takes no run logs (405) is asked once a page; the queue waits, and the game plays on", async () => {
    const store = memoryStore();
    const n = net();
    n.status = 405;
    const b = box(store, n);
    const s = start(store, b);
    play(s, 4, 400);
    await b.flush();
    expect(n.calls).toBe(1);
    expect(b.queued().length).toBeGreaterThan(1);
    s.pageHidden();
    expect(n.beacons).toEqual([]);
  });

  // Regression (ux look, 2026-12-06, defect 1): off dropped the queue and the lines taken while off, so a run switched
  // off and on again reached the server without its start, and the reader skipped it.
  it("switched off and on again mid-run, the run still reaches the server whole, from its start", async () => {
    const store = memoryStore();
    const n = net();
    const b = box(store, n, false);
    const s = start(store, b);
    play(s, 4, 8);
    s.pageHidden();
    await b.flush();
    expect(n.posted).toEqual([]);
    b.setEnabled(true);
    play(s, 4, 400);
    await b.flush();
    expect(lines(n.posted)).toEqual(s.recordLines());
  });

  it("the switch off sends nothing; the history is still kept in the browser", async () => {
    const store = memoryStore();
    const n = net();
    const b = box(store, n, false);
    const s = start(store, b);
    play(s, 4, 400);
    await b.flush();
    s.pageHidden();
    expect(n.posted).toEqual([]);
    expect(n.beacons).toEqual([]);
    expect(b.history()).toHaveLength(1);
  });

  it("the store records look-ups (a drawer, a tooltip by one name whatever its numbers) and the replay's wait", () => {
    const store = memoryStore();
    const n = net();
    n.online = false;
    const b = box(store, n);
    const { store: page } = testStore({ storage: store, runlog: b });
    page.newRun("regular", { seed: 4 });
    page.send({ kind: "drawer", open: "deck" });
    page.send({ kind: "look", what: tipLook("Health 29") });
    page.press(page.getSnapshot().legal.find((l) => l.key === "draw")?.key ?? "end");
    const act = acts(page.currentSession()!.recordLines()!)[0];
    expect(act?.t === "act" && act.look).toEqual(["drawer:deck", "tip:Health #"]);
  });

  it("a fixture, and a page with no box, record nothing", () => {
    const store = memoryStore();
    const n = net();
    const b = box(store, n);
    const f = Session.newRun(tiny, { seed: 1, difficulty: "regular", variant: null }, { mode: "fixture", store, profile: engine.profiles.fresh, runlog: b });
    f.act(f.legal()[0]!.key);
    expect(f.recordLines()).toBeNull();
    expect(start(memoryStore(), null).recordLines()).toBeNull();
  });
});

describe("what the browser keeps stays small, so the save always fits beside it", () => {
  it("the history keeps the newest runs within its budget, and the outbox the newest chunks within its own", () => {
    const store = memoryStore();
    const n = net();
    n.online = false;
    const b = box(store, n);
    const s = start(store, b);
    play(s, 4, 400);
    const all = s.recordLines()!;
    const head = all[0]!;
    const long = [...all, ...Array.from({ length: 300 }, (_, i) => ({ t: "act", n: 1000 + i, key: "x".repeat(200) }) as RecordLine)];
    const copies = 1 + Math.ceil((HISTORY_CHARS * 2) / JSON.stringify(long).length);
    for (let i = 0; i < copies; i++) b.keep(long.map((l) => (l.t === "head" ? { ...l, runId: `r-copy-${String(i).padStart(6, "0")}` } : l)));
    const kept = b.history();
    expect(kept.length).toBeLessThan(copies);
    expect(kept.at(-1)?.runId).toBe(`r-copy-${String(copies - 1).padStart(6, "0")}`);
    const runKey = storageKey(tiny.ns, "run.");
    const chars = [...store.data].filter(([k]) => k.startsWith(runKey)).reduce((a, [, v]) => a + v.length, 0);
    expect(chars).toBeLessThanOrEqual(HISTORY_CHARS + JSON.stringify(long).length);
    expect(store.getItem(`${runKey}r-copy-000000`)).toBeNull();
    for (let i = 0; i < 400; i++) b.send({ runId: head.t === "head" ? head.runId : "r", chunk: 1000 + i, lines: long.slice(0, 20) });
    expect((store.getItem(storageKey(tiny.ns, "outbox")) ?? "").length).toBeLessThanOrEqual(OUTBOX_CHARS + 20_000);
    expect(b.queued().at(-1)?.chunk).toBe(1399);
  });
});
