// The owner, 2026-12-24: "It should also let you undo shopping decisions and choices when you haven't moved on yet".
// Whole runs on Hard, at whose every stop he chooses, takes it back and chooses the same again: the run stands as it did
// before the choice, and then as it did after it. What stands has shown him something. (Regular: undo-far.soak.test.ts.)
// Now and then he opens the page again, at a stop and in a turn: what went back before goes back then too, and nothing
// more. Regression (somebody who tried to break it, 2026-12-24): a page opened again on
// Hard had forgotten all he could take back.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { assembleLog, replayRunLog, stateHash } from "@yard/protocol";
import { greedyPolicy, rand, randomPolicy } from "@yard/sim";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { SAVE_KEY, memoryStore, readSave } from "../../src/shared/session/save.ts";
import { RunLogBox } from "../../src/shared/session/runlog.ts";

type Tally = Map<string, { back: number; stands: number; readonly takes: Set<string> }>;

/**
 * All of the run there is to see and to save, but the record's clock, what it says of the undos themselves, how many steps go
 * back, and the day that led into a case he has done something in. */
function whole(s: Session, saved: string | null): unknown {
  const env = JSON.parse(saved!) as { back?: number; eve?: unknown; rec: { lines: { key?: string }[]; tentative: { line: { key: string } }[] } };
  const { rec, back: _, eve: _eve, ...rest } = env;
  return { obs: s.obs(), told: s.told(), book: s.casebook(), receipt: s.receipt, rest, keys: [...rec.lines.map((l) => l.key), ...rec.tentative.map((t) => t.line.key)] };
}

const difficulty = "hard";

/** One run; how many steps of a turn went back for a page opened again. */
function play(n: number, tally: Tally): number {
  let turns = 0;
  const store = memoryStore();
  const box = new RunLogBox({ storage: store, url: "http://play.test/runlog", transport: { post: () => Promise.resolve(200), beacon: () => true }, commit: "test0001", now: () => 0, randomId: () => `0000-stops-${n}`, enabled: true });
  let s = Session.newRun(noir, { seed: n, difficulty }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: box });
  let mirror: GameState = newRun(noir, { seed: seed(n), difficulty, profile: NEW_CLIENT_PROFILE });
  const r = rand(n * 31 + 7);
  const seen = () => whole(s, store.getItem(SAVE_KEY));
  /** What the steps he can still take back looked like before them, in the order he took them. */
  let befores: unknown[] = [];
  const reopened = (): Session => {
    const l = readSave(store, noir);
    if (l.kind !== "ok") throw new Error("no save");
    return Session.resume(noir, l.envelope, store, box);
  };
  for (let stops = 0, i = 0; stops < 60 && i < 1500 && s.obs().screen.view !== "over"; i++) {
    const at = s.obs();
    if (at.screen.view === "encounter") {
      const key = greedyPolicy(r, at.legal, mirror, noir).key;
      const before = seen();
      const c = s.act(key);
      if (c.ok && r.chance(0.1)) {
        const after = seen();
        const depth = s.undoDepth();
        s = reopened();
        s.recall();
        expect(s.undoDepth()).toBe(depth);
        if (depth > 0) {
          turns++;
          expect(s.undo()).not.toBe(false);
          expect(seen()).toEqual(before);
          expect(s.act(key).ok).toBe(true);
          expect(seen()).toEqual(after);
        }
      }
      if (!c.ok) throw new Error(`${key} refused`);
      mirror = ((m) => (m.ok ? m.state : mirror))(step(noir, mirror, c.action));
      befores = [];
      continue;
    }
    stops++;
    const before = seen();
    const key = randomPolicy(r, at.legal).key;
    const c = s.act(key);
    if (!c.ok) throw new Error(`${key} refused`);
    const after = seen();
    const depth = s.undoDepth();
    const t = tally.get(c.action.t) ?? { back: 0, stands: 0, takes: new Set() };
    tally.set(c.action.t, t);
    if (depth === 0) {
      t.stands++;
      befores = [];
    } else {
      t.back++;
      t.takes.add(s.undoTakes()!);
      befores = [...befores, before].slice(-depth);
      expect(befores.length).toBe(depth);
      expect(s.undo()).not.toBe(false);
      expect(seen()).toEqual(before);
      if (r.chance(0.2)) {
        // He opens the page again on what he took back, and what he chose before it goes back as it did.
        s = reopened();
        expect(seen()).toEqual(before);
        if (r.chance(0.5)) s.recall();
      }
      const again = s.act(key);
      expect(again.ok).toBe(true);
      expect(seen()).toEqual(after);
      // Now and then all of it goes back, the last first.
      if (r.chance(0.15)) {
        const keys = (after as { keys: string[] }).keys.slice(-befores.length);
        for (const was of [...befores].reverse()) {
          s.undo();
          expect(seen()).toEqual(was);
        }
        expect(s.undoDepth()).toBe(0);
        for (const k of keys) expect(s.act(k).ok).toBe(true);
        expect(seen()).toEqual(after);
      }
    }
    const m = step(noir, mirror, c.action);
    if (!m.ok) throw new Error("mirror refused");
    mirror = m.state;
    expect(s.obs()).toEqual(observe(noir, mirror));
  }
  const log = assembleLog(s.recordLines()!);
  const replayed = replayRunLog(noir, log, { commit: "test0001" });
  expect(replayed.ok && stateHash(replayed.state)).toBe(stateHash(mirror));
  return turns;
}

describe("what he chose at a stop", () => {
  it("goes back and comes again as it was", { timeout: 120_000 }, () => {
    const tally: Tally = new Map();
    const turns = Array.from({ length: 12 }, (_, n) => play(n + 1, tally));
    expect(Math.max(...turns)).toBeGreaterThan(0);
    // Everything bought, taken out, made better or left goes back, and the way out to a case does not.
    for (const t of ["buyCard", "removeCard", "leaveFence", "offDuty"]) expect(tally.get(t), t).toMatchObject({ stands: 0 });
    expect(tally.get("follow")).toMatchObject({ back: 0 });
    // It is said as a player says it, with no key of the engine's.
    for (const [t, x] of tally) for (const says of x.takes) expect(says, t).not.toMatch(/[:_][a-z]|#/);
    if (process.env["TELL"] !== undefined) for (const [t, x] of tally) console.log(t, x.back, x.stands, [...x.takes].slice(0, 8).join(" | "));
  });
});
