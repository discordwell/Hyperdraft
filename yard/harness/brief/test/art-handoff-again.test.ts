// The art handoff written again where content keys change (gap 3 of harness unit HY; BRIEF 5.44, 5.45): T7 writes it
// first, once tuning has fixed the cards, and a later stage that adds, renames or drops a card, a relic, a foe or a place
// writes it again, so the model painting the game reads a short list of what changed. Before the HY check no brief of
// A1 to A4 said so, and the change reached the other model only when the session compared ids by hand.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type Shape, STAGES } from "../../graph.ts";
import { castOf, seatsOf, workOf } from "../cast.ts";
import { type BriefIndex, briefIndex, briefText } from "../generate.ts";

const GAME = "handoff-probe";
const LINE = `pnpm art:handoff --game ${GAME}`;
const AGENT_WORK = new Set(["solo", "several", "build", "author", "look-fix", "review", "tune-round", "play", "art-batch"]);
const scratch = mkdtempSync(join(tmpdir(), "yard-hy-handoff-"));
const worker = join(scratch, "poteto-mode");
const dir = join(scratch, "runs", GAME);
/** Each seat's brief of a stage's first round: its duty and whether it names the handoff. */
const told = new Map<string, { duty: string; names: boolean }[]>();
let index: BriefIndex;

beforeAll(async () => {
  mkdirSync(worker, { recursive: true });
  writeFileSync(join(worker, "worker.md"), "You are working for the operator.\n");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "run.json"), `${JSON.stringify({ game: GAME, theme: "A theme of its own, in one sentence." })}\n`);
  index = await briefIndex();
  for (const g of STAGES)
    workOf(g.id, "first").forEach((w, part) => {
      if (!AGENT_WORK.has(w)) return;
      const cast = castOf(g.id, w as Shape, "first");
      for (const seat of seatsOf(w as Shape, cast)) {
        const text = briefText({ game: GAME, dir, id: g.id, round: 1, part, role: "first", shape: w as Shape, index, worker }, cast, seat);
        told.set(g.id, [...(told.get(g.id) ?? []), { duty: seat.duty, names: text.includes(LINE) }]);
      }
    });
}, 120_000);
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

describe("the art handoff written again where content keys change", () => {
  it("every seat that writes the game at A1 to A4 is told to write it again and report its change list", () => {
    for (const id of ["A1", "A2", "A3", "A4"]) {
      const writers = (told.get(id) ?? []).filter((s) => !["judge", "critic", "referee", "verifier", "looker", "art-looker", "diagnosis", "refuter", "mid-check", "player", "draft", "draft-codex", "reviewer", "investigator", "triage"].includes(s.duty));
      expect(writers.length, id).toBeGreaterThan(0);
      expect(writers.filter((s) => !s.names).map((s) => s.duty), id).toEqual([]);
    }
  });

  it("a seat that only reads is not told, and no stage before the slice is", () => {
    for (const id of ["A1", "A3", "A4"]) for (const s of told.get(id) ?? []) if (["judge", "referee", "verifier"].includes(s.duty)) expect(s.names, `${id} ${s.duty}`).toBe(false);
    for (const id of ["T1", "T3", "T5"]) expect((told.get(id) ?? []).filter((s) => s.names), id).toEqual([]);
  });
});
