// The stage texts the second game's first stages needed (HA): every brief so far said "No stage text exists yet for
// this seat", and the maintainer carried each stage's task in a late note. Research, story, style and mechanic now have
// a text for every seat their shape gives them, generalised from those notes: a page at most, naming no game, and
// (as every brief, briefs.test.ts) restating no number.

import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type Shape, STAGES, stageOf } from "../../graph.ts";
import type { Manifest } from "../../../packages/core/node/manifest.ts";
import { gameIds, readManifest } from "../../../packages/core/node/manifest.ts";
import { packetPath } from "../../../tools/art/catalog.ts";
import { planPath } from "../../cmd/check.ts";
import screensCheck from "../../checks/art/screens.check.ts";
import { parityTablesOf } from "../../reference/parity.ts";
import { fixtureManifest } from "../../test/fixtures/games.ts";
import { screensSource } from "../../checks/art/run.ts";
import { matchesAny } from "../../run/guard.ts";
import { lanePaths } from "../../run/lanes.ts";
import { gameFiles } from "../../scaffold/scaffold.ts";
import { castOf, seatsOf, workOf } from "../cast.ts";
import { type BriefIndex, briefIndex, briefText } from "../generate.ts";

// A1 to F7 (2026-12-08): the stages after the first stop, written before the second game reaches them (BRIEF 5.20).
const STAGES_WITH_TEXT = ["T1", "T2", "T6", "T3", "T5", "T7", "A1", "A2", "A3", "A4", "A5", "A6", "A7", "G1", "G2", "G3", "G4", "G5", "W1", "J1", "F1", "F2", "F3", "F4", "F5", "F6", "F7"] as const;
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
  // A round the owner's send-back opens (`yard back`): again, or following, where a panel's critics read its judges' text.
  for (const role of new Set(["first", "band", ...g.fix, "again", "following"]))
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

  // Until 2026-12-08 this held that A1 still lacked its text. Every stage an agent works in has one now, so it holds
  // the whole graph: a stage added without a text fails here. The session's own stages (intake, the pages) have no seat.
  it("leave no seat of any stage an agent works in without a text", () => {
    for (const g of STAGES.filter((x) => x.work.some((w) => SHAPES.has(w)))) for (const b of seats(g.id)) expect(b.text.includes(MISSING), b.where).toBe(false);
  });
});

// T3-plan-path (2026-12-08): the check read a game's plan at `games/<id>/plan.ts`, the scaffold's brief said `bible/`,
// the gameplay lane held only `bible/`, and no stage's text said who writes it. And the style stage wrote its packet as
// `packet.md` where the art tool's catalog reads `packet-<style>.md`. Each file a text names is the file the harness
// reads, and in the lane of the stage that writes it.
describe("the files the stage texts name", () => {
  const text = (f: string) => readFileSync(join(TEXTS, f), "utf8").replaceAll("<game>", "x");

  it("put the plan where the checks read it, in the gameplay lane, and say T4 writes it", () => {
    const plan = planPath("x", "yard");
    expect(plan).toBe("yard/games/x/bible/plan.ts");
    expect(matchesAny(plan, lanePaths("gameplay", "x"))).toBe(true);
    expect(stageOf("T4").lanes).toEqual(["gameplay"]);
    expect(text("T4.md")).toContain(`\`${plan}\``);
    expect(text("T3.synthesis.md")).toContain(`\`${plan}\``);
    expect(text("T5.md")).toContain(`\`${plan}\``);
    const brief = gameFiles({ id: "x", title: "X", theme: "a theme", stops: [], date: "2026-12-08" })["yard/games/x/brief.md"]!;
    expect(brief).toMatch(/\| `bible\/` \|[^\n]*`plan\.ts` \(T4, /);
  });

  it("put the style packet where the art tool's catalog reads it", () => {
    const m = { id: "x", root: "/repo", docs: "docs/yard/x" } as unknown as Manifest;
    const packet = packetPath(m, "<kept style>")!.slice("/repo/".length);
    expect(packet).toBe("docs/yard/x/style/packet-<kept style>.md");
    expect(text("T6.synthesis.md")).toContain(`\`${packet}\``);
    expect(text("T6.revise.md")).toContain(`\`${packet}\``);
    expect(text("T7.md")).toContain(`\`${packetPath(m, "<style>")!.slice("/repo/".length)}\``);
  });

  // The HB check, 2026-12-08: the slice's gate reads its composed screens from one folder of the art run, which no stage
  // text named; a slice that put them elsewhere would spend a round on art.no-screens.
  it("put the slice's composed screens where the screen check reads them", async () => {
    const runs = mkdtempSync(join(tmpdir(), "yard-texts-screens-"));
    const was = process.env["YARD_ART_RUNS"];
    try {
      // The first game, whose style (B) is settled: the folder the check reads for any game is `<art run>/final/<style>/screens`.
      process.env["YARD_ART_RUNS"] = runs;
      expect((await screensSource("four-dollars"))?.dir).toBe(join(runs, "final", "B", "screens"));
      expect(screensCheck.stages).toContain("T7");
      expect(text("T7.md")).toContain("`final/<style>/screens/`");
    } finally {
      if (was === undefined) delete process.env["YARD_ART_RUNS"];
      else process.env["YARD_ART_RUNS"] = was;
      rmSync(runs, { recursive: true, force: true });
    }
  });

  it("put the screen list's marks where the parity check reads them, in the story stage's lane", () => {
    expect(matchesAny("yard/games/x/bible/screens.json", lanePaths("gameplay", "x"))).toBe(true);
    expect(stageOf("T2").lanes).toEqual(["gameplay"]);
    expect(text("T2.synthesis.md")).toContain("`yard/games/x/bible/screens.json`");
  });

  // The HB check, 2026-12-08: the check matches a mark to its line by the table's path, and the second game's story
  // synthesis named its founder's table parity.md; T4, which writes that game's marks, now names the paths the check reads.
  it("name the tables by the paths the parity check matches marks against", () => {
    const tables = parityTablesOf(fixtureManifest("lamp")).map((t) => t.from.replace("/lamp/", "/x/"));
    expect(tables).toEqual(["yard/harness/reference/parity.json", "docs/yard/x/research/parity.json"]);
    for (const f of ["T4.md", "T2.synthesis.md"]) for (const t of tables) expect(text(f), `${f}: ${t}`).toContain(`\`${t}\``);
  });
});

// The HG check's finding 4 (2026-12-09): fitting the stage texts to a page took guards with it. F6 lost "is not made"
// and "Nothing new is built", J1 "It builds nothing new", T7 "never from another game's" (which the slice needed: its
// integrator took the text game's words out of the second game's actions). Reading each text HG changed against its
// version before found three more (the frozen seeds read once, the held-out player's one-way results, a picture checked
// before use) and two pages a wiki owes. Each holds here, so a later trim cannot drop one.
describe("the guards a trim to the page must keep", () => {
  const GUARDS: readonly (readonly [file: string, guard: RegExp])[] = [
    ["F6.md", /Nothing new is built\./],
    ["F6.md", /A fix that would move a band is not made: it is listed/],
    ["F6.md", /frozen seeds, never drawn again/],
    ["F6.md", /Your results fire one way only/],
    ["J1.md", /It builds nothing new\./],
    ["T7.md", /this game's own documents and never from another game's/],
    ["T7.md", /checked before use/],
    // Harness unit HY (gap 3): the slice writes the art handoff by the tool, and its report names it.
    // Harness unit HZ (LN381): the slice runs beside the probes, so the handoff is of the content as it stands.
    ["T7.md", /`pnpm art:handoff --game <game>` first \(the content as it stands\) and after any round that changes content; your report names it/],
    ["W1.md", /one page of every card with its picture and text/],
    ["F5.md", /the all-cards page/],
    ["A4.md", /growth by act \([^)]*\), marked draft/],
  ];
  it("holds each", () => {
    for (const [f, re] of GUARDS) expect(readFileSync(join(TEXTS, f), "utf8"), `${f}: ${re}`).toMatch(re);
  });
});

// The phone rule (the YARD kit, LN472: "I want to play them on my phone"): the stages that build, look at and word a new
// game each say it plays on a phone by touch, and none tells a game the opposite. The kit's verifier (round 2,
// 2026-12-19) found F5 still telling the words stage "The game does not support phones; the title and the wiki say so",
// after T7 and G2 had been given the rule.
describe("the phone rule in the stage texts", () => {
  const PHONE: readonly (readonly [file: string, guard: RegExp])[] = [
    ["T7.md", /to a phone \(`forms`: `"phone"`\), played there by touch/],
    ["G2.md", /\*\*On a phone\*\* \(`forms`: `"phone"`\), by touch alone, nothing on hover alone/],
    ["G2.md", /facts and the phone run/],
    ["F5.md", /On a phone the game plays sideways, by touch; the wiki says so\./],
  ];
  it("holds each line that gives the rule", () => {
    for (const [f, re] of PHONE) expect(readFileSync(join(TEXTS, f), "utf8"), `${f}: ${re}`).toMatch(re);
  });
  it("has no text that says a game does not play on a phone", () => {
    for (const f of readdirSync(TEXTS).filter((n) => n.endsWith(".md"))) expect(readFileSync(join(TEXTS, f), "utf8"), f).not.toMatch(/(not|never|no)\b[^.]*\b(support|play|run)s? (on )?(a )?phones?\b/i);
  });
});

// A play preview never holds a lane (harness unit HV, 2026-12-12): a play server started from a lane's folder worked
// in it, so one stage could not start and another failed its end. `pnpm yard play` serves from outside every lane, and
// a stage text names it and no other way to serve a copy or a build.
describe("the command a stage text serves a build by", () => {
  it("is `pnpm yard play`, never the play server run in the lane", () => {
    for (const f of readdirSync(TEXTS).filter((x) => x.endsWith(".md"))) expect(readFileSync(join(TEXTS, f), "utf8"), f).not.toMatch(/tools\/play-server\/serve\.ts|client:build/);
    for (const f of ["T7.md", "J1.md"]) expect(readFileSync(join(TEXTS, f), "utf8"), f).toMatch(/`pnpm yard play --game <game>` serves it/);
    for (const f of ["G4.md", "J1.md"]) expect(readFileSync(join(TEXTS, f), "utf8"), f).toMatch(/`pnpm yard play --game <game> --build`/);
  });
});
