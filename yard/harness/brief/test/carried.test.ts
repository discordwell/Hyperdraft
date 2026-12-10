// What a new game is told (BRIEF 5.27, row LN20: "take all of the iterations that I've done on both this and her mark
// ... be able to one-shot these roguelikes"). A game with no rows of its own gets every kept every-game row: a row a
// brief line holds is named in the brief of every stage it is carried to, a row a check or an edge holds in the briefs
// of that check's or edge's stages, and a row held by nothing a new game is told names what it waits for. The audit of
// 2026-12-10 (yard/notes/hn-audit/LESSONS.md) found 82 of the first game's rows told to no later game, and two runs
// carrying its lessons by hand; the rule that closed it is `alone` (ledger/schema.ts).

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type Shape, STAGES, stageOf } from "../../graph.ts";
import { briefHeld, readCarry } from "../../intake/carry.ts";
import { type LedgerRow, parseThen } from "../../ledger/schema.ts";
import { castOf, seatsOf, workOf } from "../cast.ts";
import { type BriefIndex, briefIndex, briefText } from "../generate.ts";

const AGENT_WORK = new Set(["solo", "several", "build", "author", "look-fix", "review", "tune-round", "play", "art-batch"]);
/** A game no row names: what a new game started today is told. */
const GAME = "new-game-probe";
const scratch = mkdtempSync(join(tmpdir(), "yard-hn-carried-"));
const worker = join(scratch, "poteto-mode");
const dir = join(scratch, "runs", GAME);
let index: BriefIndex;
/** Every brief of every seat of a stage's rounds, by stage. */
const briefs = new Map<string, string[]>();

beforeAll(async () => {
  mkdirSync(worker, { recursive: true });
  writeFileSync(join(worker, "worker.md"), "You are working for the operator.\n");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "run.json"), `${JSON.stringify({ game: GAME, theme: "A theme of its own, in one sentence." })}\n`);
  index = await briefIndex();
  for (const g of STAGES)
    for (const role of new Set(["first", "band", ...g.fix, "again", "following"]))
      workOf(g.id, role).forEach((w, part) => {
        if (!AGENT_WORK.has(w)) return;
        const shape = w as Shape;
        const cast = castOf(g.id, shape, role);
        for (const seat of seatsOf(shape, cast)) {
          const text = briefText({ game: GAME, dir, id: g.id, round: role === "first" ? 1 : 2, part, role, shape, index, worker }, cast, seat);
          briefs.set(g.id, [...(briefs.get(g.id) ?? []), text]);
        }
      });
}, 120_000);
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

const named = (text: string, id: string) => text.includes(`\`${id}\``);
const kept = (): readonly LedgerRow[] => index.rows.filter((r) => r.scope === "every-game" && r.binding === "kept");

describe("a new game, with no rows of its own", () => {
  it("has no row of its own, and every row of another game says why it is that game's alone", () => {
    expect(index.rows.filter((r) => r.scope === `game:${GAME}`)).toEqual([]);
    expect(index.rows.filter((r) => r.scope !== "every-game" && !r.alone?.trim()).map((r) => r.id)).toEqual([]);
  });

  it("is told every every-game row a brief line holds, in the brief of every stage the row is carried to", () => {
    const carry = readCarry();
    const missed: string[] = [];
    let told = 0;
    for (const r of index.rows.filter((x) => x.scope === "every-game" && briefHeld(x))) {
      const e = carry[r.id];
      const stages = e === undefined || e === "every" ? [...briefs.keys()] : e;
      for (const s of stages) {
        const mine = briefs.get(s);
        if (mine === undefined) continue; // a stage no agent works in has no brief
        for (const text of mine) {
          if (named(text, r.id)) told++;
          else missed.push(`${r.id} at ${s}`);
        }
      }
    }
    expect(missed).toEqual([]);
    expect(told).toBeGreaterThan(0);
  });

  it("is told every every-game row a check or an edge holds, in the briefs of that check's or edge's stages", () => {
    const missed: string[] = [];
    for (const r of index.rows.filter((x) => x.scope === "every-game")) {
      const h = r.holder;
      const stages = h.kind === "edge" ? [h.from, h.to] : h.kind === "check" ? STAGES.filter((g) => (index.checks[g.id] ?? []).some((c) => c.id === h.id)).map((g) => g.id) : [];
      for (const s of stages) for (const text of briefs.get(s) ?? []) if (!named(text, r.id)) missed.push(`${r.id} at ${s}`);
    }
    expect(missed).toEqual([]);
  });

  // HO (2026-12-10): a row waiting on its check is told meanwhile, where carry.json names and nowhere else, and no brief
  // says a row twice (its stage's checks print it, or the line does, never both).
  it("is told each waiting row with a told line at the stages named, nowhere else, and no row twice in one brief", () => {
    const carry = readCarry();
    const told = index.rows.filter((r) => r.scope === "every-game" && r.holder.kind === "pending" && r.holder.told !== undefined);
    expect(told.length).toBeGreaterThan(0);
    const wrong: string[] = [];
    for (const r of told) {
      const e = carry[r.id];
      if (e === undefined) wrong.push(`${r.id}: no carry entry`);
      for (const [s, texts] of briefs) for (const t of texts) if (named(t, r.id) !== (e === "every" || (e ?? []).includes(s))) wrong.push(`${r.id} at ${s}`);
    }
    expect([...new Set(wrong)]).toEqual([]);
    const twice: string[] = [];
    for (const [s, texts] of briefs)
      for (const t of texts) {
        const ids = [...t.matchAll(/^- `([^`]+)` \(/gm)].map((m) => m[1]!);
        for (const id of new Set(ids)) if (ids.filter((x) => x === id).length > 1) twice.push(`${id} at ${s}`);
      }
    expect([...new Set(twice)]).toEqual([]);
  });

  it("is told no row of another game", () => {
    const others = index.rows.filter((r) => r.scope !== "every-game");
    expect(others.length).toBeGreaterThan(0);
    const leaked = others.flatMap((r) => [...briefs].filter(([, texts]) => texts.some((t) => named(t, r.id))).map(([s]) => `${r.id} at ${s}`));
    expect(leaked).toEqual([]);
  });

  it("has no kept every-game row held by nothing it is told, unless the row names what holds it or what it waits for", () => {
    const quiet: string[] = [];
    for (const r of kept()) {
      const h = r.holder;
      if (h.kind === "check" || h.kind === "edge" || h.kind === "brief") continue; // told: the two tests above
      if (h.kind === "default" || h.kind === "stop") continue; // the code or the stop page holds it, with no seat to tell
      if (h.kind === "none") {
        if (!/\S/.test(h.proxy)) quiet.push(`${r.id}: a judge with no seat named`);
        continue;
      }
      // Pending: told now when it waits as a brief line; else it names the check, default or edge it waits for.
      const then = parseThen(h.then);
      if (then.kind === "brief") continue;
      const what = then.kind === "check" ? then.id : then.kind === "edge" ? `${then.from}>${then.to}` : then.what;
      if (!/\S/.test(h.unit) || !/\S/.test(what)) quiet.push(`${r.id}: pending on nothing named`);
    }
    expect(quiet).toEqual([]);
  });

  // The lessons the audit found told to no new game, each now in the briefs of the stage that decides it.
  it("is told the audit's gaps at the stages that decide them", () => {
    const at = (id: string, stage: string) => (briefs.get(stage) ?? []).every((t) => named(t, id));
    const want: readonly (readonly [string, string])[] = [
      ["B5.27-run-page", "T6"],
      ["B5.27-run-page", "G4"],
      ["B5.25-kind", "T2"],
      ["B5.23-act1", "A6"],
      ["B5.19-lone-card", "F3"],
      ["B5.23-hidden", "A4"],
      ["B5.23-undo", "G2"],
      ["B5.26-send-up", "T1"],
      ["B1.4-risk-relics", "A3"],
      ["P19", "A6"],
      ["B5.13-weak-caller", "A4"],
      ["L61", "T6"],
      ["B5.14-office", "T2"],
      ["B5.14-tone", "T2"],
      ["B5.14-tease", "T2"],
      ["L7", "A6"],
      ["L21", "T3"],
      ["L27", "A3"],
      ["L28", "A3"],
      ["L23", "A4"],
      ["B5.14-optional-list", "A4"],
      ["B5.14-rarity-guidelines", "A3"],
      ["B5.15-shuffle-marks", "G2"],
      ["L110", "G3"],
      ["L57", "T6"],
    ];
    expect(want.filter(([id, s]) => !at(id, s)).map(([id, s]) => `${id} at ${s} (${stageOf(s).title})`)).toEqual([]);
  });
});
