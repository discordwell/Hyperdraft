// Recording what players do (the owner, 2026-12-06, BRIEF 5.13): a run played in the client is recorded action by
// action, undos and look-ups included, and the record replays to the run; Settings' switch off stops the record itself, so
// nothing of a run played while off is recorded or sent. What a run on Regular sends is shared/there-and-back.test.ts's.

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
import { PLAYER_KEY, RunLogBox } from "../../src/shared/session/runlog.ts";
import { Store } from "../../src/shared/app/store.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";

let ids = 0;
/** A browser that records, or does not, and the lines its site has had of it; none while its `line` is down. */
function browser(enabled = true) {
  const storage = memoryStore(), sent: RunLogLine[] = [], line = { up: true };
  const takes = (body: string) => void sent.push(...(JSON.parse(body) as RunLogChunk).lines);
  let t = 1_700_000_000_000;
  const box = () => new RunLogBox({
    storage, url: "http://play.test/runlog", commit: "test0001", enabled, now: () => (t += 1500), randomId: () => `0000-test-${String(++ids).padStart(4, "0")}`,
    transport: { post: (_, body) => (line.up ? (takes(body), Promise.resolve(200)) : Promise.resolve(0)), beacon: (_, body) => (line.up && takes(body), line.up) },
  });
  const runlog = box();
  const run = (of: number) => Session.newRun(noir, { seed: of, difficulty: "hard" }, { mode: "run", store: storage, profile: NEW_CLIENT_PROFILE, runlog });
  return { storage, sent, line, runlog, run, box };
}

/** On Hard, where what is settled goes at once: plays a run through a Session with a mirror state for the greedy policy; undoes a play now and then and looks at things. */
function play(s: Session, of: number, cap: number, from?: GameState): GameState {
  let mirror = from ?? newRun(noir, { seed: seed(of), difficulty: "hard", profile: NEW_CLIENT_PROFILE });
  const r = rand(of * 13 + 5);
  const undo: GameState[] = [];
  for (let i = 0; i < cap && s.obs().screen.view !== "over"; i++) {
    if (r.chance(0.2)) s.look(r.chance(0.5) ? "pile:draw" : "peek:c2");
    const c = s.act(greedyPolicy(r, s.obs().legal, mirror, noir).key);
    if (!c.ok) throw new Error("refused");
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

describe("a run played in the client is recorded", () => {
  it("every action, undos and look-ups included, replays to the run, and what the site has is the record", async () => {
    const { sent, runlog, run } = browser();
    const s = run(1), final = play(s, 1, 2000);
    await runlog.flush();
    const log = assembleLog(s.recordLines()!);
    expect(log.header).toMatchObject({ who: { kind: "human" }, build: { commit: "test0001" } });
    expect(log.actions.some((a) => (a.undo?.length ?? 0) > 0)).toBe(true);
    expect(log.actions.some((a) => a.look?.includes("pile:draw"))).toBe(true);
    const r = replayRunLog(noir, log, { commit: "test0001" });
    expect(r.ok && stateHash(r.state)).toBe(stateHash(final));
    expect(assembleLog(sent).actions.map((a) => a.key)).toEqual(log.actions.map((a) => a.key));
  });

  it("with the switch off a run is recorded for its own browser alone: nothing is sent, and no player id is made", async () => {
    const { storage, sent, runlog, run } = browser(false);
    const s = run(5);
    play(s, 5, 2000);
    await runlog.flush();
    s.pageHidden();
    s.abandon();
    expect(s.recording).toBe(false);
    expect(replayRunLog(noir, assembleLog(s.recordLines()!)).ok).toBe(true);
    expect([sent, storage.getItem(PLAYER_KEY)]).toEqual([[], null]);
  });

  // Regression (site check, 2026-12-08, "Open"): switched on again, a run sent the part played while off. What reached the
  // server before is a run from its start with no hole (ux look, 2026-12-06, defect 1: a run once reached it without its
  // start), and nothing played after reaches it, though the switch go on again or the page reload; this browser has all of it.
  it("switched off mid-run, the run stays home: on again, or after a reload, nothing played since is sent", async () => {
    const { storage, sent, runlog, run } = browser();
    const s = run(5);
    let m = play(s, 5, 40);
    await runlog.flush();
    const before = [...sent];
    expect(before[0]?.t).toBe("head");
    runlog.setEnabled(false);
    s.stayHome();
    m = play(s, 5, 30, m);
    runlog.setEnabled(true);
    m = play(s, 5, 30, m);
    s.pageHidden();
    const load = readSave(storage, noir);
    if (load.kind !== "ok") throw new Error(load.kind);
    const back = Session.resume(noir, load.envelope, storage, runlog);
    expect(back.recording).toBe(false);
    play(back, 5, 2000, m);
    if (back.obs().screen.view !== "over") back.abandon();
    await runlog.flush();
    expect(sent).toEqual(before);
    const { actions } = assembleLog(before);
    expect(actions.map((a) => a.n)).toEqual(actions.map((_, i) => i + 1));
    const whole = assembleLog(back.recordLines()!);
    expect([whole.footer === null, replayRunLog(noir, whole).ok]).toEqual([false, true]);
  });

  // Regression (2026-12-08): what had waited out an outage went to the site though RECORD RUNS was off by then.
  it("switched off, nothing that waits in the browser is sent; on again, it goes", async () => {
    const { sent, line, runlog, run } = browser();
    line.up = false;
    const s = run(5);
    play(s, 5, 40);
    await runlog.flush();
    runlog.setEnabled(false);
    line.up = true;
    await runlog.flush();
    s.pageHidden();
    expect([sent, runlog.queued().length > 0]).toEqual([[], true]);
    runlog.setEnabled(true);
    await runlog.flush();
    expect([sent[0]?.t, runlog.queued()]).toEqual(["head", []]);
  });

  // The site tells a player once that runs are recorded (docs/yard/site/DESIGN.md 4.4).
  it("the title's notice shows until this browser's first run, and only while recording is on", () => {
    const { storage, box } = browser();
    const page = (at: KeyValueStore, runlog: RunLogBox | null) => new Store({ game: noir, clock: new ManualClock(), storage: at, strict: true, randomSeed: () => 7, runlog });
    const st = page(storage, box());
    const noticed = (record: boolean) => (st.setSettings({ record }), st.recordNotice);
    expect([noticed(false), noticed(true)]).toEqual([false, true]);
    st.newRun("hard", { seed: 7 });
    expect([st.recordNotice, page(storage, box()).recordNotice, page(memoryStore(), null).recordNotice]).toEqual([false, false, false]);
    // Switched off in Settings, the run stays home (session.ts stayHome).
    const recording = (record: boolean) => (st.setSettings({ record }), st.currentSession()?.recording);
    expect([st.currentSession()?.recording, recording(false), recording(true)]).toEqual([true, false, false]);
  });
});
