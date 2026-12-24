// The owner, 2026-12-24: "I would like undo to be *much* more generous in regular mode, basically all the way up to the
// last act boss!" Whole runs on Regular, in which he goes back, now a step and now a hundred, over turns, cases, days and
// the case he lost the run in, and comes again the same way: every page stands as it stood, and the run goes on from it.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { newRun, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { assembleLog, replayRunLog, stateHash } from "@yard/protocol";
import { greedyPolicy, rand } from "@yard/sim";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import type { Envelope, KeyValueStore } from "../../src/shared/session/save.ts";
import { SAVE_KEY, memoryStore, readSave } from "../../src/shared/session/save.ts";
import type { RunLogChunk } from "@yard/protocol";
import { RunLogBox } from "../../src/shared/session/runlog.ts";

/** All of the run there is to see and to save, but the record, and the day that led into a case: one gone back to stands in the case (eve.ts). */
function whole(s: Session, saved: string): string {
  const { rec: _, eve: _eve, ...rest } = JSON.parse(saved) as Envelope;
  return JSON.stringify([s.obs(), s.told(), rest]);
}

/** One run. `sturdy`: with health enough to get past an act's boss. */
function play(n: number, sturdy: boolean, says: Set<string>): { readonly over: boolean; readonly bosses: number; readonly far: number } {
  const store = memoryStore();
  const sent: RunLogChunk[] = [];
  const post = (_: string, body: string): Promise<number> => (sent.push(JSON.parse(body) as RunLogChunk), Promise.resolve(200));
  const box = new RunLogBox({ storage: store, url: "http://play.test/runlog", transport: { post, beacon: () => true }, commit: "test0001", enabled: true, now: () => 0, randomId: () => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}` });
  let s = Session.newRun(noir, { seed: n, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: box });
  let state: GameState = newRun(noir, { seed: seed(n), difficulty: "regular", profile: NEW_CLIENT_PROFILE });
  if (sturdy) {
    const l = readSave(store, noir);
    if (l.kind !== "ok") throw new Error("no save");
    state = { ...l.envelope.state, run: { ...l.envelope.state.run, hp: 900, maxHp: 900 } };
    const env: Envelope = { ...l.envelope, state, rec: "off" };
    // Saved as he now is, or his very first page would not be the one he comes back to.
    store.setItem(SAVE_KEY, JSON.stringify(env));
    s = Session.resume(noir, env, store, null);
  }
  const r = rand(n * 17 + 3);
  const seen = () => whole(s, store.getItem(SAVE_KEY)!);
  /** Every page since the act's last boss, the state it shows and the step taken on it. */
  let way: { readonly page: string; readonly state: GameState; readonly key: string }[] = [];
  let bosses = 0, far = 0;
  let page = seen();
  for (let i = 0; i < 4000 && bosses < 2; i++) {
    const over = s.obs().screen.view === "over";
    if (way.length > 0 && (over || r.chance(0.02))) {
      const back = over && r.chance(0.5) ? Math.min(3, way.length) : 1 + Math.floor(r.next() * way.length);
      far = Math.max(far, back);
      const again = way.slice(-back);
      for (const was of [...again].reverse()) {
        says.add(s.undoTakes()!);
        expect(s.undo()).not.toBe(false);
        expect(seen()).toBe(was.page);
      }
      // Half of the time he comes the same way again.
      if (over || r.chance(0.5)) {
        for (const x of again) {
          expect(seen()).toBe(x.page);
          expect(s.act(x.key).ok).toBe(true);
        }
        expect(seen()).toBe(page);
      } else {
        state = again[0]!.state;
        page = again[0]!.page;
        way = way.slice(0, -back);
      }
    }
    if (over) break;
    const key = greedyPolicy(r, s.obs().legal, state, noir).key;
    const c = s.act(key);
    if (!c.ok) throw new Error(`${key} refused`);
    way.push({ page, state, key });
    const m = step(noir, state, c.action);
    if (!m.ok) throw new Error("mirror refused");
    state = m.state;
    page = seen();
    if (s.undoDepth() === 0) {
      expect(c.before.screen.view === "encounter" && noir.content.cases[c.before.screen.case.id]!.tier).toBe("boss");
      bosses++;
      way = [];
    }
    expect(s.undoDepth()).toBe(way.length);
  }
  if (!sturdy) {
    const log = assembleLog(s.recordLines()!);
    const replayed = replayRunLog(noir, log, { commit: "test0001" });
    expect(replayed.ok && stateHash(replayed.state)).toBe(stateHash(state));
    // Whatever went out stands in the record still.
    const lines = s.recordLines()!.map((l) => JSON.stringify(l));
    for (const l of sent.flatMap((x) => x.lines)) expect(lines).toContain(JSON.stringify(l));
    if (s.obs().screen.view === "over") expect(s.profile.runsPlayed).toBe(1);
  }
  return { over: s.obs().screen.view === "over", bosses, far };
}

/** A run played straight on, and its page before every step since the act's last boss as it stood at each. */
function straight(n: number) {
  const store = memoryStore();
  const s = Session.newRun(noir, { seed: n, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: quiet(store) });
  let state: GameState = newRun(noir, { seed: seed(n), difficulty: "regular", profile: NEW_CLIENT_PROFILE });
  const r = rand(n * 17 + 3);
  const at: { readonly saved: string; readonly page: string; readonly key: string; readonly from: number }[] = [];
  let from = 0;
  const now = (key: string) => ({ saved: store.getItem(SAVE_KEY)!, page: whole(s, store.getItem(SAVE_KEY)!), key, from });
  while (s.obs().screen.view !== "over") {
    const { key } = greedyPolicy(r, s.obs().legal, state, noir);
    at.push(now(key));
    const c = s.act(key);
    const m = c.ok ? step(noir, state, c.action) : null;
    if (m === null || !m.ok) throw new Error(`${key} refused`);
    state = m.state;
    if (s.undoDepth() === 0) from = at.length;
  }
  return [...at, now("")];
}

const quiet = (storage: KeyValueStore): RunLogBox =>
  new RunLogBox({ storage, url: null, transport: null, commit: "test0001", enabled: true, now: () => 0, randomId: () => "00000000-0000-4000-8000-000000000001" });

describe("the way back on Regular", () => {
  it("is there again once the run is opened again, back and forward, over the case it was lost in", { timeout: 200_000 }, () => {
    let bosses = 0;
    for (const n of [2, 21]) {
      const at = straight(n);
      const last = at.length - 1;
      const boss = at.findLast((x, i) => i > 0 && x.from !== at[i - 1]!.from)?.from ?? 60;
      for (const i of new Set([1, Math.floor(last / 3), boss + 3, last])) {
        const store = memoryStore();
        // One of them is a run from before its record was kept: what is written then of its steps stands.
        const { rec: _, ...bare } = JSON.parse(at[i]!.saved) as Envelope;
        store.setItem(SAVE_KEY, i === Math.floor(last / 3) ? JSON.stringify(bare) : at[i]!.saved);
        const load = readSave(store, noir);
        if (load.kind !== "ok") throw new Error("no save");
        const s = Session.resume(noir, load.envelope, store, quiet(store));
        const seen = () => whole(s, store.getItem(SAVE_KEY)!);
        const { from } = at[i]!;
        // He plays on before all of it is there.
        s.recall(5);
        let to = i;
        for (; to < Math.min(i + 3, last - 1) && at[to + 1]!.from === from; to++) expect(s.act(at[to]!.key).ok).toBe(true);
        for (let k = to - 1; k >= from; k--) {
          expect(s.undo()).not.toBe(false);
          expect(seen()).toBe(at[k]!.page);
        }
        expect(s.undo()).toBe(false);
        const way = s.way()!;
        expect(way).toMatchObject({ at: 0, begins: from === 0 ? "run" : "boss" });
        if (from > 0) bosses++;
        // Nothing goes forward into the run's end.
        const end = Math.min(to, last - 1) - from;
        expect(way.steps.length).toBe(end);
        for (const k of [end, Math.floor(end / 2), end - 1, 0, end]) {
          s.goTo(k);
          expect(seen()).toBe(at[from + k]!.page);
        }
        for (let k = from + end; k < last; k++) {
          s.act(at[k]!.key);
          if (s.undoDepth() === 0) break;
        }
        if (s.obs().screen.view !== "over") continue;
        expect(seen()).toBe(at[last]!.page);
        const replayed = replayRunLog(noir, assembleLog(s.recordLines()!), { commit: "test0001" });
        expect(replayed.ok && replayed.state.screen.screen).toBe("over");
      }
    }
    expect(bosses).toBeGreaterThan(0);
  });

  it("goes over anything since the act's last boss, and the same comes again", { timeout: 300_000 }, () => {
    const says = new Set<string>();
    const runs = [1, 2, 3, 4, 5, 6].map((n) => play(n, false, says));
    expect(runs.some((r) => r.over)).toBe(true);
    expect(Math.max(...runs.map((r) => r.far))).toBeGreaterThan(50);
    const past = [1, 2].map((n) => play(n, true, says));
    expect(Math.max(...past.map((r) => r.bosses))).toBeGreaterThan(0);
    for (const x of says) expect(x).not.toMatch(/[:_][a-z]|#/);
    if (process.env["TELL"] !== undefined) console.log(JSON.stringify({ runs, past }), [...says].join(" | "));
  });
});
