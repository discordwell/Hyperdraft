// People's own fights, as they played them, for the boss reading (harness/checks/fights/run.ts `recordedBoards` with
// `people`; ledger LN74). A person's recorded run of a game the shell draws is replayed through the game's own engine,
// and each fight it met is booked turn by turn: what each foe turn took from them, and what it would have taken had they
// answered nothing on their turn before it. The owner's fight with the second game's last boss was read this way.

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { gitCommit } from "../../packages/sim/src/index.ts";
import type { ActionKey } from "../../packages/shell/src/engine.ts";
import { loadShellClient } from "../../packages/shell/node/load.ts";
import { RunRecord } from "../../packages/shell/src/session/record.ts";
import { loadGame } from "../cmd/check.ts";
import { recordedBoards } from "../checks/fights/run.ts";
import { YARD } from "./toy.ts";

const dir = mkdtempSync(join(tmpdir(), "yard-people-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** A run of the stub played by a seeded random choice through its client's engine, recorded as the shell records one. */
async function stubRun(seed: number): Promise<string> {
  const client = await loadShellClient(readManifest("stub"));
  const e = client.engine;
  const setup = { seed, difficulty: "hard" as const, variant: null };
  let state = e.newRun(setup, e.profiles.fresh);
  let t = 0;
  const rec = RunRecord.start({ id: client.id, engine: e }, { runId: `r-people-${String(seed).padStart(6, "0")}`, playerId: "p-people-test", commit: gitCommit(), startedAt: "2026-12-11T12:00:00.000Z", setup, client: { speed: "normal", input: "mouse", width: 1440, height: 900, dpr: 1 } }, state, e.profiles.fresh, () => (t += 900));
  let r = seed;
  const next = () => ((r = (r * 1103515245 + 12345) >>> 0) / 2 ** 32);
  let ended: "won" | "lost" | null = null;
  for (let i = 0; i < 400 && ended === null; i++) {
    const legal = e.legal(e.observe(state));
    if (legal.length === 0) break;
    const key = legal[Math.floor(next() * legal.length)]!.key;
    const s = e.step(state, key as ActionKey);
    if (!s.ok) throw new Error(s.reason);
    rec.commit(key as ActionKey, s.state, false);
    ended = e.ended(s.log);
    state = s.state;
  }
  rec.finish(state, ended ?? "abandoned", null);
  return rec.allLines().map((l) => `${JSON.stringify(l)}\n`).join("");
}

describe("people's own fights", () => {
  it("are booked turn by turn as the person played them, beside the boards they met", async () => {
    writeFileSync(join(dir, "r-people-1.jsonl"), await stubRun(11));
    const was = process.env["YARD_HUMAN_RUNS"];
    process.env["YARD_HUMAN_RUNS"] = dir;
    try {
      const r = await recordedBoards(await loadGame("stub"), readManifest("stub"), YARD, { people: true });
      expect(r.people.length).toBeGreaterThan(0);
      expect(r.people.length).toBe(r.boards.length);
      for (const p of r.people) {
        expect(p.fight.by).toBe("person");
        expect(p.deck.length).toBeGreaterThan(0);
      }
      const turns = r.people.flatMap((p) => p.fight.foe);
      expect(turns.length).toBeGreaterThan(0);
      // Each foe turn after a turn of theirs is read bare too: the foes hit the stub's player whatever he does.
      expect(turns.every((t) => t.bare !== null)).toBe(true);
      expect(turns.some((t) => t.bare!.health > 0)).toBe(true);
      // Without `people`, nothing is booked.
      expect((await recordedBoards(await loadGame("stub"), readManifest("stub"), YARD)).people).toEqual([]);
    } finally {
      if (was === undefined) delete process.env["YARD_HUMAN_RUNS"];
      else process.env["YARD_HUMAN_RUNS"] = was;
    }
  }, 300_000);
});
