// Recording what players do (the owner, 2026-12-06, BRIEF 5.13): a run played in the client is recorded action by
// action, undos and look-ups included; the record replays to the run; it goes out in chunks at a case's end, a new day,
// the run's end and a hidden page, queued while offline (and the game plays the same); the browser keeps finished and
// abandoned runs; Settings' switch off stops the record itself, so nothing of a run played while off is recorded or
// sent; a save from before the recorder still becomes a record.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { newRun, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { RunLogChunk, RunLogLine } from "@yard/protocol";
import { assembleLog, replayRunLog, stateHash } from "@yard/protocol";
import { greedyPolicy, rand } from "@yard/sim";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { memoryStore, readSave } from "../../src/shared/session/save.ts";
import type { Transport } from "../../src/shared/session/runlog.ts";
import { PLAYER_KEY, RunLogBox } from "../../src/shared/session/runlog.ts";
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
    }
  });

  it("with the switch off a run is recorded for its own browser alone: nothing is sent, and no player id is made", async () => {
    const store = memoryStore();
    const n = net();
    const b = box(store, n, false);
    const s = Session.newRun(noir, { seed: 5, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    play(s, 5, 2000);
    await b.flush();
    s.pageHidden();
    s.abandon();
    expect(s.recording).toBe(false);
    expect(replayRunLog(noir, assembleLog(s.recordLines()!)).ok).toBe(true);
    expect(n.posted).toEqual([]);
    expect(n.beacons).toEqual([]);
    expect(store.getItem(PLAYER_KEY)).toBeNull();
  });

  // Regression (site check, 2026-12-08, "Open"): switched on again, a run sent the part played while off. The run now stays
  // home from the moment it is switched off. What reached the server before is a run from its start with no hole (ux look,
  // 2026-12-06, defect 1: a run once reached it without its start), and nothing played after reaches it, though the switch
  // go on again or the page reload; this browser has all of it.
  it("switched off mid-run, the run stays home: on again, or after a reload, nothing played since is sent", async () => {
    const store = memoryStore();
    const n = net();
    const b = box(store, n);
    const s = Session.newRun(noir, { seed: 5, difficulty: "hard" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: b });
    let m = play(s, 5, 40);
    await b.flush();
    const before = lines(n.posted);
    expect(before[0]?.t).toBe("head");
    b.setEnabled(false);
    s.stayHome();
    expect(s.recording).toBe(false);
    m = play(s, 5, 30, m);
    b.setEnabled(true);
    m = play(s, 5, 30, m);
    s.pageHidden();
    const load = readSave(store, noir);
    if (load.kind !== "ok") throw new Error(load.kind);
    expect(load.envelope.home).toBe(true);
    const back = Session.resume(noir, load.envelope, store, b);
    expect(back.recording).toBe(false);
    play(back, 5, 2000, m);
    if (back.obs().screen.view !== "over") back.abandon();
    await b.flush();
    expect(lines(n.posted)).toEqual(before);
    const sent = assembleLog(before);
    expect(sent.actions.map((a) => a.n)).toEqual(sent.actions.map((_, i) => i + 1));
    expect(sent.footer).toBeNull();
    const whole = assembleLog(back.recordLines()!);
    expect(whole.footer).not.toBeNull();
    expect(replayRunLog(noir, whole).ok).toBe(true);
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
    // Switched off in Settings, the run stays home (session.ts stayHome).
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
});
