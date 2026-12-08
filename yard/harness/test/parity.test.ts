// The parity tables a game's screen list is marked against (DESIGN 6.6; HA, T1-parity): a game whose theme names a
// second reference game keeps that game's table in its own documents, and the check that marks a screen list
// (`parity.screen-list`, HB) reads every line of it beside the reference game's fifteen. On the fixture games
// (fixtures/repo): no test here reads a live game.

import { describe, expect, it } from "vitest";
import check from "../checks/parity/screen-list.check.ts";
import type { ParityCtx } from "../checks/parity/screen-list.check.ts";
import type { Ctx, Game } from "../checks/types.ts";
import plant from "../plants/parity/unmarked-line.plant.ts";
import { marksPath, parityTablesOf, readMarks } from "../reference/parity.ts";
import { fixtureManifest } from "./fixtures/games.ts";

const lamp = fixtureManifest("lamp");
const lit = fixtureManifest("lamp-lit");
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctxOf = (parity: NonNullable<ParityCtx["parity"]>): ParityCtx => ({ gameId: parity.manifest?.id ?? "lamp", plan: { source: "a test", counts: {} }, root: "", stamp, workers: 1, plant: null, parity });
const NO_GAME = {} as Game;

describe("the parity tables of a game", () => {
  it("are the reference game's fifteen screens, then the game's own table from its documents", () => {
    const t = parityTablesOf(lamp);
    expect(t.map((x) => [x.from, x.rows.length])).toEqual([
      ["yard/harness/reference/parity.json", 15],
      ["docs/yard/lamp/research/parity.json", 2],
    ]);
    expect(t[1]!.of).toBe("Lighthouse Keeper, a second reference game");
    expect(t[1]!.rows[0]).toMatchObject({ screen: "The lamp room", serves: "where the night is fought [judged]" });
  });

  it("are the reference game's alone for a game that names no second reference", () => {
    expect(parityTablesOf(lit).map((x) => x.from)).toEqual(["yard/harness/reference/parity.json"]);
  });
});

describe("the check that marks a screen list against them", () => {
  it("passes a game whose every line of both tables is marked, a change or an absence with its reason", async () => {
    const v = await check.run(NO_GAME, ctxOf({ manifest: lamp }));
    expect([v.state, v.examined, v.faults]).toEqual(["pass", 17, undefined]);
    expect(v.evidence).toBe("17 of 17 lines marked, from yard/harness/reference/parity.json (15) and docs/yard/lamp/research/parity.json (2)");
  });

  it("fails a line of the game's own table left unmarked, and a change with no reason, naming each", async () => {
    const marks = readMarks(lamp);
    if ("missing" in marks) throw new Error(marks.missing);
    const open = { marks: marks.marks.filter((m) => m.screen !== "The log book").map((m) => (m.mark === "changed" ? { ...m, why: " " } : m)) };
    const v = await check.run(NO_GAME, ctxOf({ manifest: lamp, marks: open }));
    expect(v.state).toBe("fail");
    expect(v.faults?.map((f) => [f.code, f.path, f.message])).toEqual([
      ["parity.unmarked", "yard/harness/reference/parity.json: Title and character select", "is marked changed with no reason"],
      ["parity.unmarked", "docs/yard/lamp/research/parity.json: The log book", "is not marked"],
    ]);
  });

  it("fails a game whose story stage wrote no marks, having marked nothing", async () => {
    const v = await check.run(NO_GAME, ctxOf({ manifest: lit }));
    expect([v.state, v.examined]).toEqual(["fail", 0]);
    expect(v.faults?.map((f) => [f.code, f.path])).toEqual([["parity.no-marks", marksPath("lamp-lit")]]);
  });

  it("is red on its plant, on the dropped line alone, for a game with its own table and for one without", async () => {
    for (const m of [lamp, lit]) {
      const { game, ctx } = await plant.make(NO_GAME, ctxOf({ manifest: m }) as Ctx);
      const v = await check.run(game, ctx);
      expect(v.state, m.id).toBe("fail");
      expect(v.faults?.map((f) => f.path), m.id).toEqual([m.id === "lamp" ? "docs/yard/lamp/research/parity.json: The lamp room" : "yard/harness/reference/parity.json: Title and character select"]);
    }
  });
});
