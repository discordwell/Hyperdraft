// The stage texts the second game's first stages needed (HA): every brief so far said "No stage text exists yet for
// this seat", and the maintainer carried each stage's task in a late note. Research, story, style and mechanic now have
// a text for every seat their shape gives them, generalised from those notes: a page at most, naming no game, and
// (as every brief, briefs.test.ts) restating no number.

import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type Shape, stageOf } from "../../graph.ts";
import { gameIds, readManifest } from "../../../packages/core/node/manifest.ts";
import { castOf, seatsOf, workOf } from "../cast.ts";
import { type BriefIndex, briefIndex, briefText } from "../generate.ts";

const STAGES_WITH_TEXT = ["T1", "T2", "T6", "T3", "T5", "T7"] as const;
const MISSING = "No stage text exists yet for this seat";
const TEXTS = join(import.meta.dirname, "..", "..", "stages");
const SHAPES = new Set(["solo", "several", "build", "author", "look-fix", "review", "tune-round", "play", "art-batch"]);

const scratch = mkdtempSync(join(tmpdir(), "yard-ha-texts-"));
const worker = join(scratch, "poteto-mode");
const dir = join(scratch, "runs", "probe");
let index: BriefIndex;
beforeAll(async () => {
  mkdirSync(worker, { recursive: true });
  writeFileSync(join(worker, "worker.md"), "You are working for the operator.\n");
  mkdirSync(dir, { recursive: true });
  index = await briefIndex();
}, 60_000);
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

/** Every seat of every round a stage's shape gives it: its first round, its fix rounds and its band rounds. */
function seats(id: string): { readonly where: string; readonly text: string }[] {
  const g = stageOf(id);
  const out: { where: string; text: string }[] = [];
  for (const role of new Set(["first", "band", ...g.fix]))
    workOf(id, role).forEach((w, part) => {
      if (!SHAPES.has(w)) return;
      const shape = w as Shape;
      const cast = castOf(id, shape, role);
      for (const seat of seatsOf(shape, cast)) out.push({ where: `${id} ${role} ${seat.name}`, text: briefText({ game: "probe", dir, id, round: role === "first" ? 1 : 2, part, role, shape, index, worker }, cast, seat) });
    });
  return out;
}

describe("the stage texts of research, story, style and mechanic", () => {
  it("leave no seat of those stages without its text", () => {
    for (const id of STAGES_WITH_TEXT) {
      const briefs = seats(id);
      expect(briefs.length, id).toBeGreaterThan(0);
      for (const b of briefs) expect(b.text.includes(MISSING), b.where).toBe(false);
    }
  });

  it("are each a page at most, and name no game", () => {
    const names = gameIds().flatMap((id) => [id, readManifest(id).title]);
    for (const f of readdirSync(TEXTS).filter((x) => STAGES_WITH_TEXT.some((s) => x.startsWith(`${s}.`)))) {
      const text = readFileSync(join(TEXTS, f), "utf8");
      expect(text.split(/\s+/).filter(Boolean).length, f).toBeLessThanOrEqual(500);
      for (const n of names) expect(text.toLowerCase().includes(n.toLowerCase()), `${f} names ${n}`).toBe(false);
    }
  });

  it("are still missing for a stage the acceptance run writes later", () => {
    expect(seats("A1").some((b) => b.text.includes(MISSING))).toBe(true);
  });
});
