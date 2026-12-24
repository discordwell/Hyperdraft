// Recording what players do (the owner, 2026-12-06, BRIEF 5.13): a run played in the client is recorded action by
// action, undos and look-ups included; the record replays to the run; it goes out in chunks at a case's end, a new day,
// the run's end and a hidden page, queued while offline (and the game plays the same); the browser keeps finished and
// abandoned runs; Settings' switch off stops the record itself, so nothing of a run played while off is recorded or
// sent; a save from before the recorder still becomes a record.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { newRun, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { RecorderState, RunLogChunk, RunLogLine } from "@yard/protocol";
import { assembleLog, parseRunLog, replayRunLog, runLogFromSave, stateHash } from "@yard/protocol";
import { greedyPolicy, rand } from "@yard/sim";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { SAVE_KEY, memoryStore, readSave } from "../../src/shared/session/save.ts";
import type { Transport } from "../../src/shared/session/runlog.ts";
import { HISTORY_CHARS, HISTORY_KEY, OUTBOX_CHARS, OUTBOX_KEY, PLAYER_KEY, RUN_KEY, RunLogBox } from "../../src/shared/session/runlog.ts";
import { Store } from "../../src/shared/app/store.ts";
import { tipLook } from "../../src/shared/app/looks.ts";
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

/** On Hard, where what is settled goes at once; what a run on Regular sends is undo-far.soak.test.ts's. Plays a run through a Session with a mirror state for the greedy policy; undoes a play now and then and looks at things. */
function play(s: Session, runSeed: number, cap: number, from?: GameState): GameState {
  let mirror = from ?? newRun(noir, { seed: seed(runSeed), difficulty: "hard", profile: NEW_CLIENT_PROFILE });
  const r = rand(runSeed * 13 + 5);
  const undo: GameState[] = [];
  for (let i = 0; i < cap && s.obs().screen.view !== "over"; i++) {
    if (r.chance(0.2)) s.look(r.chance(0.5) ? "pile:draw" : "peek:c2");
    const key = greedyPolicy(r, s.obs().legal, mirror, noir).key;
    const c = s.act(key);
    if (!c.ok) throw new Error(`${key} refused`);
    const m = step(noir, mirror, c.action);
    if (!m.ok) throw new Error("mirror refused");
    undo.push(mirror);
    undo.splice(0, undo.length - s.undoDepth());
    mirror = m.state;
    if (undo.length > 0 && r.chance(0.3)) {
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
    const s = Session.newRun(noir, { seed: 1, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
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
    const s = Session.newRun(noir, { seed: 2, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    play(s, 2, 25);
    const runId = s.recordLines()![0]!.t === "head" ? (s.recordLines()![0] as { runId: string }).runId : "";
    const l = readSave(store, noir);
    if (l.kind !== "ok") throw new Error("no save");
    const again = Session.resume(noir, l.envelope, store, b);
    expect(again.recordLines()).toEqual(s.recordLines());
    const key = again.obs().legal[0]!.key;
    again.act(key);
    expect(assembleLog(again.recordLines()!).actions.at(-1)?.key).toBe(key);
    // The title's REGULAR over the saved run: it ends as abandoned, in the history and sent.
    Session.newRun(noir, { seed: 3, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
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
    const a = Session.newRun(noir, { seed: 4, difficulty: "hard" }, { mode: "run", store: storeA, profile: NEW_CLIENT_PROFILE, runlog: b });
    const plain = Session.newRun(noir, { seed: 4, difficulty: "hard" }, { mode: "run", store: storeB, profile: NEW_CLIENT_PROFILE });
    play(a, 4, 120);
    play(plain, 4, 120);
    expect(a.obs()).toEqual(plain.obs());
    await b.flush();
    expect(offline.posted).toEqual([]);
    const queued = b.queued();
    expect(queued.length).toBeGreaterThan(0);
    a.pageHidden();
    expect(offline.beacons.length).toBeGreaterThanOrEqual(queued.length);
    // The hidden page's last try still finds no network.
    await b.flush();
    offline.online = true;
    await b.flush();
    expect(b.queued()).toEqual([]);
    expect(offline.posted.map((c) => c.chunk)).toEqual([...offline.posted.map((c) => c.chunk)].sort((x, y) => x - y));
  });

  // The site's service is deployed with the site and a game by itself: one from before the mark refuses a header that carries it.
  it.each([["knows no mark", false], ["takes the mark", true]] as const)("a run on Regular arrives at a service that %s", async (_, knows) => {
    const store = memoryStore();
    const n = net();
    const free = (body: string): boolean => (JSON.parse(body) as RunLogChunk).lines.some((l) => l.t === "head" && l.free === true);
    const take = n.transport.post;
    const b = box(store, { ...n, transport: { ...n.transport, post: (url, body) => (!knows && free(body) ? Promise.resolve(400) : take(url, body)) } });
    const s = Session.newRun(noir, { seed: 4, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    for (let i = 0; i < 3; i++) s.act(s.obs().legal.at(-1)!.key);
    expect(n.posted).toEqual([]);
    s.abandon();
    await b.flush();
    const { free: mark, ...head } = s.recordLines()![0] as Extract<RunLogLine, { t: "head" }>;
    expect(mark).toBe(true);
    expect(lines(n.posted)).toEqual([knows ? { ...head, free: true } : head, ...s.recordLines()!.slice(1)]);
    expect(b.queued()).toEqual([]);
  });

  it("a host that takes no run logs (405) is asked once a page; the queue waits, and the game plays on", async () => {
    const store = memoryStore();
    const n = net();
    n.status = 405;
    const b = box(store, n);
    const s = Session.newRun(noir, { seed: 9, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    play(s, 9, 120);
    await b.flush();
    expect(n.calls).toBe(1);
    expect(b.queued().length).toBeGreaterThan(1);
    s.pageHidden();
    expect(n.beacons).toEqual([]);
  });

  it("the switch off records nothing: nothing is sent, and the browser keeps no history and makes no player id", async () => {
    const store = memoryStore();
    const n = net();
    const b = box(store, n, false);
    const s = Session.newRun(noir, { seed: 5, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    play(s, 5, 2000);
    await b.flush();
    s.pageHidden();
    s.abandon();
    expect(s.recordLines()).toBeNull();
    expect(n.posted).toEqual([]);
    expect(n.beacons).toEqual([]);
    expect(store.getItem(HISTORY_KEY)).toBeNull();
    expect(store.getItem(PLAYER_KEY)).toBeNull();
  });

  // Regression (site check, 2026-12-08): a flush or a beacon that ignored RECORD RUNS passed every test, because no test
  // held a queue while the switch was off. Chunks that waited out an outage are neither posted nor beaconed while it is
  // off, are kept, and all go once it is on again.
  it("with RECORD RUNS off, chunks queued before are neither posted nor beaconed, and go when it is on again", async () => {
    const store = memoryStore();
    const n = net();
    n.online = false;
    const b = box(store, n);
    const s = Session.newRun(noir, { seed: 5, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    play(s, 5, 40);
    // The sends tried while offline end first.
    await b.flush();
    const queued = b.queued().length;
    expect(queued).toBeGreaterThan(0);
    b.setEnabled(false);
    n.online = true;
    await b.flush();
    s.pageHidden();
    expect(n.posted).toEqual([]);
    expect(n.beacons).toEqual([]);
    expect(b.queued()).toHaveLength(queued);
    b.setEnabled(true);
    await b.flush();
    expect(n.posted).toHaveLength(queued);
  });

  // Regression (site check, 2026-12-08, "Open"): off kept recording the run in the browser, and switched on again it
  // sent the part played while off. Off now ends the run's record where it stands. What reached the server before is a
  // run from its start with no hole (ux look, 2026-12-06, defect 1: a run once reached it without its start), and
  // nothing played after reaches it, though the switch go on again or the page reload.
  it("switched off mid-run, the record stops where it stands: on again, or after a reload, nothing played since is sent", async () => {
    const store = memoryStore();
    const n = net();
    const b = box(store, n);
    const s = Session.newRun(noir, { seed: 5, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    let m = play(s, 5, 40);
    await b.flush();
    const before = lines(n.posted);
    expect(before[0]?.t).toBe("head");
    b.setEnabled(false);
    s.stopRecording();
    expect(s.recording).toBe(false);
    expect(s.recordLines()).toBeNull();
    m = play(s, 5, 30, m);
    b.setEnabled(true);
    m = play(s, 5, 30, m);
    s.pageHidden();
    const load = readSave(store, noir);
    if (load.kind !== "ok") throw new Error(load.kind);
    expect(load.envelope.rec).toBe("off");
    const back = Session.resume(noir, load.envelope, store, b);
    expect(back.recordLines()).toBeNull();
    play(back, 5, 2000, m);
    if (back.obs().screen.view !== "over") back.abandon();
    await b.flush();
    expect(lines(n.posted)).toEqual(before);
    const sent = assembleLog(before);
    expect(sent.actions.map((a) => a.n)).toEqual(sent.actions.map((_, i) => i + 1));
    expect(sent.footer).toBeNull();
    expect(store.getItem(HISTORY_KEY)).toBeNull();
  });

  it("a run started with the switch off is never recorded, though it be switched on later; the next run is, from its start", async () => {
    const store = memoryStore();
    const n = net();
    const b = box(store, n, false);
    const s = Session.newRun(noir, { seed: 11, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    const m = play(s, 11, 12);
    expect(s.obs().screen.view).not.toBe("over");
    s.pageHidden();
    b.setEnabled(true);
    play(s, 11, 2000, m);
    if (s.obs().screen.view !== "over") s.abandon();
    await b.flush();
    expect(s.recordLines()).toBeNull();
    expect(n.posted).toEqual([]);
    const next = Session.newRun(noir, { seed: 12, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    play(next, 12, 2000);
    if (next.obs().screen.view !== "over") next.abandon();
    await b.flush();
    const sent = assembleLog(lines(n.posted));
    expect(sent.header.runId).toBe((next.recordLines()![0] as { runId: string }).runId);
    expect(sent.actions.length).toBe(assembleLog(next.recordLines()!).actions.length);
    expect(sent.footer).not.toBeNull();
  });

  // The site tells a player once that runs are recorded (docs/yard/site/DESIGN.md 4.4): on the title of a
  // browser that never started a run, where the page records; gone once a run starts, and never with RECORD RUNS off.
  it("the title's notice shows until this browser's first run, and only while recording is on", () => {
    const store = memoryStore();
    const b = box(store, net());
    const st = new Store({ game: noir, clock: new ManualClock(), storage: store, strict: true, randomSeed: () => 7, runlog: b });
    expect(st.recordNotice).toBe(true);
    st.setSettings({ record: false });
    expect(st.recordNotice).toBe(false);
    st.setSettings({ record: true, speed: "instant" });
    st.newRun("hard", { seed: 7 });
    expect(st.recordNotice).toBe(false);
    // Settings' switch off ends the run's record (session.ts stopRecording).
    expect(st.currentSession()?.recording).toBe(true);
    st.setSettings({ record: false });
    expect(st.currentSession()?.recording).toBe(false);
    st.setSettings({ record: true });
    expect(st.currentSession()?.recording).toBe(false);
    // The next page of the same browser.
    expect(new Store({ game: noir, clock: new ManualClock(), storage: store, strict: true, randomSeed: () => 7, runlog: box(store, net()) }).recordNotice).toBe(false);
    // A page that records nothing says nothing.
    expect(new Store({ game: noir, clock: new ManualClock(), storage: memoryStore(), strict: true, randomSeed: () => 7, runlog: null }).recordNotice).toBe(false);
  });

  it("the store records look-ups: a drawer, a pile, an enemy, a day off, a place", () => {
    const store = memoryStore();
    const n = net();
    const b = box(store, n);
    const st = new Store({ game: noir, clock: new ManualClock(), storage: store, strict: true, randomSeed: () => 7, runlog: b });
    st.setSettings({ speed: "instant" });
    st.newRun("hard", { seed: 7 });
    st.openDrawer("discard");
    st.openDrawer("deck");
    st.openDrawer("settings");
    st.look("tip:Exposed");
    const enemy = st.getSnapshot().obs!.screen;
    if (enemy.view === "encounter" && enemy.enemies[0] !== undefined) st.inspect({ kind: "enemy", uid: enemy.enemies[0].uid });
    const s = st.currentSession()!;
    s.act(s.obs().legal.find((l) => l.action.t === "endTurn")!.key);
    const first = assembleLog(s.recordLines()!).actions[0]!;
    // The deck is a drawer, not a fight's pile (ux look, 2026-12-06, defect 10).
    expect(first.look?.slice(0, 4)).toEqual(["pile:discard", "drawer:deck", "drawer:settings", "tip:Exposed"]);
    expect(first.look?.some((x) => x.startsWith("enemy:e"))).toBe(enemy.view === "encounter" && enemy.enemies.length > 0);
  });

  // Regression (ux look, 2026-12-06, defect 10): a day off was kept as looked at even when it was then taken, and a
  // tooltip's name carried its live numbers, so one tooltip was many names.
  it("a day off is kept as a look only when backed out of, and a tooltip by one name whatever its numbers", () => {
    expect(tipLook("Draw pile, 5 unseen")).toBe(tipLook("Draw pile, 14 unseen"));
    expect(tipLook("HP 31 of 70")).toBe("tip:HP # of #");
    const store = memoryStore();
    const b = box(store, net());
    const st = new Store({ game: noir, clock: new ManualClock(), storage: store, strict: true, randomSeed: () => 7, runlog: b });
    st.setSettings({ speed: "instant" });
    st.newRun("hard", { seed: 7 });
    const s = st.currentSession()!;
    const bot = rand(7);
    let mirror = newRun(noir, { seed: seed(7), difficulty: "hard", profile: NEW_CLIENT_PROFILE });
    for (let i = 0; i < 400 && !s.obs().legal.some((l) => l.action.t === "offDuty"); i++) {
      const c = s.act(greedyPolicy(bot, s.obs().legal, mirror, noir).key);
      if (!c.ok) throw new Error("refused");
      const m = step(noir, mirror, c.action);
      if (!m.ok) throw new Error("mirror refused");
      mirror = m.state;
    }
    const offs = s.obs().legal.filter((l) => l.action.t === "offDuty").map((l) => (l.action as { what: string }).what);
    expect(offs.length).toBeGreaterThan(0);
    const look = offs.find((w) => w === "study" || w === "fence") ?? offs[0]!;
    // Looked at and backed out of: kept.
    st.askDayOff(look as "study");
    st.askDayOff(null);
    // Looked at and taken: the day off is its own action, not a look.
    st.askDayOff("rest");
    const before = s.recordLines()!.length;
    s.act(s.obs().legal.find((l) => l.action.t === "offDuty" && l.action.what === "rest")!.key);
    st.askDayOff(null);
    const acts = assembleLog(s.recordLines()!).actions;
    const taken = acts[acts.length - 1]!;
    expect(acts.length).toBeGreaterThanOrEqual(before - 1);
    expect(taken.key).toContain("rest");
    expect(taken.look ?? []).toEqual([`dayoff:${look}`]);
  });

  // Regression (ux look, 2026-12-06, defect 6): an action's time held the replay before it, so times could not be
  // compared between speeds; the run did not say the speed, the pointer or the window either.
  it("each action keeps how long the replay before it ran, and the run names the client it was played on", () => {
    const store = memoryStore();
    let t = 1_700_000_000_000;
    const b = new RunLogBox({ storage: store, url: "http://play.test/runlog", transport: net().transport, commit: "test0001", now: () => t, randomId: () => `0000-test-${String(++ids).padStart(4, "0")}`, enabled: true });
    const clock = new ManualClock();
    const st = new Store({ game: noir, clock, storage: store, strict: true, randomSeed: () => 7, runlog: b });
    st.setSettings({ speed: "normal" });
    st.newRun("hard", { seed: 7 });
    clock.advance(60_000);
    const s = st.currentSession()!;
    const head = s.recordLines()![0] as { client?: { speed: string; input: string } };
    expect(head.client).toMatchObject({ speed: "normal", input: "mouse" });
    const endTurn = () => s.obs().legal.find((l) => l.action.t === "endTurn")!.key;
    t += 2000;
    expect(st.press(endTurn())).toBeNull();
    // The replay runs 3 s of the page's time, then the player takes 1.5 s.
    t += 3000;
    clock.advance(60_000);
    clock.advance(1_000);
    t += 1500;
    expect(st.press(endTurn())).toBeNull();
    const acts = assembleLog(s.recordLines()!).actions;
    expect(acts[1]).toMatchObject({ ms: 4500, wait: 3000 });
  });

  it("guided and fixture sessions, and a page with no box, record nothing", () => {
    const store = memoryStore();
    const b = box(store, net());
    const f = Session.newRun(noir, { seed: 8, difficulty: "hard" }, { mode: "fixture", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    expect(f.recordLines()).toBeNull();
    const plain = Session.newRun(noir, { seed: 8, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE });
    expect(plain.recordLines()).toBeNull();
  });
});

describe("what the browser keeps stays small, so the save always fits beside it", () => {
  it("the history keeps the newest runs within its budget, and the outbox the newest chunks within its own", () => {
    const store = memoryStore();
    const n = net();
    n.online = false;
    const b = box(store, n);
    const s = Session.newRun(noir, { seed: 10, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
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
  // Regression (ux look, 2026-12-06, defect 8): a save's own record was ignored, so its times, undos and looks were
  // lost and a run still in play read as abandoned.
  it("a save with its record is read as recorded, and a run in play has no end", () => {
    const store = memoryStore();
    const b = box(store, net());
    const s = Session.newRun(noir, { seed: 12, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    play(s, 12, 60);
    const env = JSON.parse(store.getItem(SAVE_KEY)!) as { state: GameState; journal: { key: string }[]; rec: RecorderState };
    expect(env.rec).toBeDefined();
    const r = runLogFromSave(noir, env, { runId: "r-ignored-0001", playerId: "p-ignored-0001", commit: null });
    if (!r.ok) throw new Error(r.reason);
    expect(r.from).toBe("record");
    expect(r.log).toEqual(assembleLog(s.recordLines()!));
    expect(r.log.footer).toBeNull();
    expect(r.log.actions.some((a) => a.ms !== undefined)).toBe(true);
  });

  it("becomes a record of the run as far as the save allows, and the run records on from there", () => {
    const store = memoryStore();
    const s = Session.newRun(noir, { seed: 6, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE });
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
    const s = Session.newRun(noir, { seed: 6, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE });
    play(s, 6, 30);
    const env = JSON.parse(store.getItem(SAVE_KEY)!) as { state: GameState; journal: { key: string }[] };
    const r = runLogFromSave(noir, { ...env, journal: env.journal.slice(0, -1) }, { runId: "r-converted-0002", playerId: "p-owner-0001", commit: null });
    expect(r.ok).toBe(false);
  });
});
