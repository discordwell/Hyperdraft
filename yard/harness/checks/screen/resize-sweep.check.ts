// Resizing (DESIGN 7.4; B5.13-resize, the owner 2026-12-06: "right now it just kind of awkwardly pops in"). Reads the
// record `node loops/resize.ts` writes in `pnpm gfx:input` (the one screen check that needs a live page) and runs the
// three tests of sweep.ts on it again: no blank frame; the layout after a resize equals the layout loaded fresh at that
// size; between two frames in a row no box moves farther than the window's change explains. It also runs them on the
// sweeps of the faults the live run planted, and fails when one was not seen: a sweep blind to a planted jump proves
// nothing about the real screens.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Check, Fault } from "../types.ts";
import { CLIENT_GAME, GRID_NAMES, MAX_FAULTS, noFacts } from "./facts.ts";
import type { SweepRecord } from "./sweep.ts";
import { RECORD_SUBPATH, SWEEP_VERSION, TESTS, caught, failedTests, sweepFindings } from "./sweep.ts";

const ROW = "B5.13-resize";

/** The record under the root, or why there is none or it cannot be trusted. */
async function openRecord(root: string, gameId: string): Promise<{ readonly record: SweepRecord; readonly build: string } | { readonly state: "blind" | "untrusted"; readonly why: string }> {
  if (gameId !== CLIENT_GAME) return { state: "blind", why: `no client draws ${gameId}; the sweep resizes ${CLIENT_GAME}'s screens until a client shell serves other games (BUILD.md X5)` };
  const file = join(root, RECORD_SUBPATH);
  if (!existsSync(file)) return { state: "blind", why: `no ${RECORD_SUBPATH} under the root: run \`node loops/resize.ts\` (in \`pnpm gfx:input\`)` };
  const record = JSON.parse(readFileSync(file, "utf8")) as SweepRecord;
  if (record.version !== SWEEP_VERSION) return { state: "untrusted", why: `the sweep's record is version ${record.version}, the tests read ${SWEEP_VERSION}: run the sweep again` };
  const dist = join(root, "packages", "client", "dist", "/");
  if (!existsSync(join(dist, "index.html"))) return { record, build: `the sweep's build ${record.build}; no client build under the root to compare` };
  const { buildId } = await import("../../../loops/facts.ts");
  const now = buildId(dist);
  if (now !== record.build) return { state: "untrusted", why: `the sweep resized client build ${record.build}, the client under the root is ${now}: run \`node loops/resize.ts\`` };
  return { record, build: `client build ${now}` };
}

const check: Check = {
  id: "screen.resize-sweep",
  rows: [ROW],
  level: "data",
  cls: "gate",
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.resize-blank", "screen.resize-stale", "screen.resize-jump"],
  least: () => 1,
  async run(_game, ctx) {
    const got = await openRecord(ctx.root, ctx.gameId);
    if (!("record" in got)) return noFacts(check.id, ctx, got);
    const { record } = got;
    const faults: Fault[] = [];
    const fault = (code: string, path: string, message: string, fix: string | null): void => void faults.push({ code, path, message, row: ROW, fix });
    for (const size of GRID_NAMES) if (!record.sizes.includes(size)) fault("screen.resize-grid", RECORD_SUBPATH, `the sweep never visited ${size}`, "sweep the whole grid");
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
      if (of.length === 0) fault("screen.resize-unplanted", RECORD_SUBPATH, `the sweep planted no fault for its ${aim} test`, "run the sweep with its plants");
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
