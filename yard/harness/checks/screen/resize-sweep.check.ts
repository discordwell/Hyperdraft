// Resizing (DESIGN 7.4; B5.13-resize, the owner 2026-12-06: "right now it just kind of awkwardly pops in"). Reads the
// game's record `node loops/resize.ts --game <id>` writes in `pnpm gfx:input` (the one screen check that needs a live
// page; `loops/.cache/<id>/resize/record.json`) and runs the
// three tests of sweep.ts on it again: no blank frame; the layout after a resize equals the layout loaded fresh at that
// size; between two frames in a row no box moves farther than the window's change explains. It also runs them on the
// sweeps of the faults the live run planted, and fails when one was not seen: a sweep blind to a planted jump proves
// nothing about the real screens.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Check, Fault } from "../types.ts";
import { GRID_NAMES, MAX_FAULTS, clientOfGame, noFacts, underYard } from "./facts.ts";
import type { SweepRecord } from "./sweep.ts";
import { SWEEP_VERSION, TESTS, caught, failedTests, recordSubpath, sweepFindings } from "./sweep.ts";

const ROW = "B5.13-resize";

/** The game's record under the root, or why there is none (no client, no record) or it cannot be trusted. */
export async function openSweep(root: string, gameId: string): Promise<{ readonly record: SweepRecord; readonly build: string; readonly path: string } | { readonly state: "blind" | "untrusted"; readonly why: string }> {
  const c = clientOfGame(gameId);
  if (!("client" in c)) return c;
  const path = recordSubpath(gameId);
  const file = join(root, path);
  if (!existsSync(file)) return { state: "blind", why: `no resize record for ${gameId}: run pnpm gfx:input --game ${gameId} (its resize sweep writes ${path})` };
  const record = JSON.parse(readFileSync(file, "utf8")) as SweepRecord;
  if (record.game !== undefined && record.game !== gameId) return { state: "untrusted", why: `the record is ${record.game}'s sweep, not ${gameId}'s: run pnpm gfx:input --game ${gameId}` };
  if (record.version !== SWEEP_VERSION) return { state: "untrusted", why: `the sweep's record is version ${record.version}, the tests read ${SWEEP_VERSION}: run the sweep again` };
  const dist = join(underYard(root, c.client.dist), "/");
  if (!existsSync(join(dist, "index.html"))) return { record, path, build: `the sweep's build ${record.build}; no client build under the root to compare` };
  const { buildId } = await import("../../../loops/facts.ts");
  const now = buildId(dist);
  if (now !== record.build) return { state: "untrusted", why: `the sweep resized client build ${record.build}, the client under the root is ${now}: run \`node loops/resize.ts --game ${gameId}\`` };
  return { record, path, build: `client build ${now}` };
}

const check: Check = {
  id: "screen.resize-sweep",
  rows: [ROW],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a layout that jumps on resize" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.resize-blank", "screen.resize-stale", "screen.resize-jump", "screen.v2-resize-jump"],
  reads: ["resize"],
  least: () => 1,
  async run(_game, ctx) {
    const got = await openSweep(ctx.root, ctx.gameId);
    if (!("record" in got)) return noFacts(check.id, ctx, got);
    const { record, path } = got;
    const faults: Fault[] = [];
    const fault = (code: string, path: string, message: string, fix: string | null): void => void faults.push({ code, path, message, row: ROW, fix });
    for (const size of GRID_NAMES) if (!record.sizes.includes(size)) fault("screen.resize-grid", path, `the sweep never visited ${size}`, "sweep the whole grid");
    let frames = 0;
    for (const s of record.screens) {
      if (s.error !== null) {
        fault("screen.resize-unswept", s.name, `${s.name} could not be swept: ${s.error}`, null);
        continue;
      }
      frames += s.samples.length;
      const stopped = new Set(s.stops.map((x) => x.size));
      for (const size of GRID_NAMES) if (!stopped.has(size)) fault("screen.resize-grid", s.name, `${s.name} has no stop at ${size}`, "stop at every size of the grid");
      for (const f of sweepFindings(s)) fault(`screen.resize-${f.test}`, s.name, f.text, f.test === "blank" ? "draw the stage in the frame its buffer is resized" : f.test === "fresh" ? "lay a resized screen out from the size alone" : "keep the layout continuous in the window's size, or glide what steps");
    }
    const plantLines: string[] = [];
    for (const aim of TESTS) {
      const of = record.plants.filter((p) => p.aims === aim);
      if (of.length === 0) fault("screen.resize-unplanted", path, `the sweep planted no fault for its ${aim} test`, "run the sweep with its plants");
      for (const p of of) {
        const fails = p.sweep.error === null ? failedTests(p.sweep) : [];
        plantLines.push(`${p.plant} fails ${fails.length === 0 ? "nothing" : fails.join(" and ")}`);
        if (!caught(p)) fault("screen.resize-blind", p.plant, `the sweep's planted fault "${p.what}" was not seen by its ${aim} test${p.sweep.error === null ? "" : ` (${p.sweep.error})`}: the sweep is blind to it`, null);
      }
    }
    const pages = new Set(faults.map((f) => f.path)).size;
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      examined: record.screens.length,
      stamp: ctx.stamp,
      faults: faults.slice(0, MAX_FAULTS),
      evidence: [
        `${record.screens.length} screens, ${frames} frames, swept ${record.sizes.join(" > ")} at ${record.at}, ${got.build}`,
        faults.length === 0 ? "no fault" : `${faults.length} faults on ${pages} screens or plants${faults.length > MAX_FAULTS ? `, the first ${MAX_FAULTS} listed` : ""}`,
        `live plants: ${plantLines.join("; ") || "none"}`,
      ].join("; "),
    };
  },
};

export default check;
