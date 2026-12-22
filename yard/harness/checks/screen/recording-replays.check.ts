// The whole game in a real browser, and its record read back (DESIGN 7.4: "Recording | A run played in `pnpm full`
// replays from its log to the same final state hash"; B5.13-record, the owner 2026-12-06: "what are their options, what
// do they do, and what's the status?"). Reads the record `pnpm full --game <id>` writes for a game the shell draws
// (loops/whole.ts; `loops/.cache/<id>/full/record.json`) and holds it to whole.ts's tests again: each difficulty at each
// of the two window sizes played from the title to an ending in the last act, in step with the headless copy after every
// action, and its run's record replayed to the copy's final state hash. It also reads the runs the live test planted
// faults into, and fails when one was not caught: a test blind to a planted fault proves nothing about the real runs.
// J1 and F6 alone (L87: the whole game in a browser once at a join and once at the integration). Each run is held to the
// acts the stage holds built (graph.ts `heldActs`: the join the first act, the integration every act): it must finish
// them, and may die in a later act, which the evidence names as only played through. A record held to fewer acts than
// the stage holds fails.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Check, Fault } from "../types.ts";
import { MAX_FAULTS, clientOfGame, noFacts, underYard } from "./facts.ts";
import type { WholeRecord } from "./whole.ts";
import { PLANTS, WHOLE_VERSION, heldOf, heldText, missingRuns, plantCaught, runFaults, wholeSubpath } from "./whole.ts";
import { heldActs } from "../../graph.ts";

const ROW = "B5.13-record";

/** The game's record under the root, or why there is none (no client, a client of its own, no record) or it cannot be trusted. */
export async function openWhole(root: string, gameId: string): Promise<{ readonly record: WholeRecord; readonly build: string; readonly path: string } | { readonly state: "blind" | "untrusted"; readonly why: string }> {
  const c = clientOfGame(gameId);
  if (!("client" in c)) return c;
  const path = wholeSubpath(gameId);
  const file = join(root, path);
  if (!existsSync(file) && c.client.kind !== "shell") return { state: "blind", why: `${gameId}'s client has a build of its own: pnpm full runs its own e2e there, which writes no record this check reads` };
  if (!existsSync(file)) return { state: "blind", why: `no whole-game record for ${gameId}: run pnpm full --game ${gameId} (it writes ${path})` };
  const record = JSON.parse(readFileSync(file, "utf8")) as WholeRecord;
  if (record.game !== gameId) return { state: "untrusted", why: `the record is ${record.game}'s, not ${gameId}'s: run pnpm full --game ${gameId}` };
  if (record.version !== WHOLE_VERSION) return { state: "untrusted", why: `the record is version ${record.version}, the tests read ${WHOLE_VERSION}: run pnpm full --game ${gameId} again` };
  const dist = join(underYard(root, c.client.dist), "/");
  if (!existsSync(join(dist, "index.html"))) return { record, path, build: `the record's build ${record.build}; no client build under the root to compare` };
  const { buildId } = await import("../../../loops/facts.ts");
  const now = buildId(dist);
  if (now !== record.build) return { state: "untrusted", why: `pnpm full played client build ${record.build}, the client under the root is ${now}: run pnpm full --game ${gameId} again` };
  return { record, path, build: `client build ${now}` };
}

const check: Check = {
  id: "screen.recording-replays",
  rows: [ROW],
  level: "data",
  cls: "gate",
  side: { is: "unplayable", codes: { "screen.whole-run": "no-end", "screen.whole-stuck": "stuck" }, why: "a browser run that crashed, got stuck or reached no ending" },
  stages: ["J1", "F6"],
  plants: ["screen.whole-diverged", "screen.whole-replay-off", "screen.whole-blind", "screen.whole-held-short", "screen.whole-no-ending"],
  reads: ["whole"],
  least: () => 1,
  async run(_game, ctx) {
    const got = await openWhole(ctx.root, ctx.gameId);
    if (!("record" in got)) return noFacts(check.id, ctx, got);
    const { record, path } = got;
    const faults: Fault[] = [];
    const fault = (code: string, at: string, message: string, fix: string | null): void => void faults.push({ code, path: at, message, row: ROW, fix });
    for (const m of missingRuns(record)) fault("screen.whole-missing", path, `no run ${m}`, `run pnpm full --game ${ctx.gameId}`);
    // The acts this stage holds, and the acts the record was held to: a record held to fewer proves less than the stage asks.
    const of = Math.max(1, ...record.runs.map((r) => r.acts.of));
    const need = heldActs(ctx.stage ?? null, of, ctx.plan.built);
    const held = heldOf(record);
    const stageArg = ctx.stage == null ? "" : ` --stage ${ctx.stage}`;
    if (held < need.held) fault("screen.whole-held", path, `the record was held to ${held} of ${of} acts (${record.held?.why ?? "a record with no bound"}); ${need.why}, ${need.held}`, `run pnpm full --game ${ctx.gameId}${stageArg}`);
    for (const r of record.runs)
      for (const f of runFaults(r, held)) {
        const at = `${r.difficulty}@${r.size}`;
        if (f.kind === "stuck") fault("screen.whole-stuck", at, f.text, "give the page a gesture that takes every action the engine offers");
        else if (f.kind === "diverged") fault("screen.whole-diverged", at, f.text, "make the page show and take what the engine holds and offers");
        else if (f.kind === "replay") fault("screen.whole-replay", at, f.text, "record every action the page takes, as the engine took it");
        else if (f.kind === "acts") fault("screen.whole-acts", at, f.text, `pnpm full --game ${ctx.gameId}${stageArg} --seed N with a seed whose run finishes the held acts, or a player that does`);
        else fault("screen.whole-run", at, f.text, null);
      }
    const plantLines: string[] = [];
    for (const id of PLANTS) {
      const of = record.plants.filter((p) => p.plant === id);
      if (of.length === 0) fault("screen.whole-unplanted", path, `the test planted no ${id} fault`, `run pnpm full --game ${ctx.gameId} with its plants`);
      for (const p of of) {
        const ok = plantCaught(p);
        plantLines.push(`${p.plant} ${ok ? "caught" : "not caught"}`);
        if (!ok) fault("screen.whole-blind", p.plant, `the planted fault "${p.what}" was not caught: the test is blind to it`, null);
      }
    }
    const actions = record.runs.reduce((n, r) => n + r.actions, 0);
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      examined: record.runs.length,
      stamp: ctx.stamp,
      faults: faults.slice(0, MAX_FAULTS),
      evidence: [
        `${record.runs.length} runs (${record.runs.map((r) => `${r.difficulty}@${r.size} ${r.result ?? "no ending"} in ${r.actions}, act ${r.acts.reached} of ${r.acts.of}: ${heldText(r, held)}`).join("; ")}), ${actions} actions in all, at ${record.at}, ${got.build}`,
        `held to ${held} of ${of} acts (${record.held?.why ?? "a record with no bound: every act"}); this check holds ${need.held} (${need.why})`,
        `player: ${record.player}`,
        faults.length === 0 ? "no fault" : `${faults.length} faults${faults.length > MAX_FAULTS ? `, the first ${MAX_FAULTS} listed` : ""}`,
        `live plants: ${plantLines.join("; ") || "none"}`,
      ].join("; "),
    };
  },
};

export default check;
