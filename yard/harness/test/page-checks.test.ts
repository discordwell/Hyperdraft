// The page checks (harness/checks/page/) on the frame fixture, as it is and planted: each registers and catches its
// plant; the fixture's page passes; a page that keeps its own rule for a cost, a page that throws on a card it has no line
// for, and two cards that look alike and differ in what stays or leaves are each found, by name.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Registry } from "../checks/registry.ts";
import { openHarness } from "../checks/registry.ts";
import type { Ctx, Verdict } from "../checks/types.ts";
import { pageAlike, turnEnd, wordsAlike, wordsOf } from "../checks/page/look-alike.check.ts";
import { STAMP } from "../checks/screen/test/ctx.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { game as alike } from "../plants/page/alike-pack.ts";

const HARNESS = join(import.meta.dirname, "..");
const PAGE = ["page.credits-shown", "page.every-card-renders", "page.look-alike", "page.says-true"];

let registry: Registry;
let root: string;
const ctx = (): Ctx => ({ gameId: "stub-frame", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: null });
beforeAll(async () => {
  registry = (await openHarness(HARNESS)).registry;
  root = mkdtempSync(join(tmpdir(), "yard-page-"));
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

const run = (id: string): Promise<Verdict> => registry.checks.get(id)!.run(scaffold, ctx());
const onPlant = async (id: string, plant: string): Promise<Verdict> => {
  const made = await registry.plants.get(plant)!.make(scaffold, ctx());
  return registry.checks.get(id)!.run(made.game, made.ctx);
};

describe("the page checks in the registry", () => {
  it("registers each, refused by nothing, each catching its plant", async () => {
    expect([...registry.checks.keys()].filter((id) => id.startsWith("page.")).sort()).toEqual(PAGE);
    expect(registry.refused.filter((r) => r.id.startsWith("page."))).toEqual([]);
    for (const id of PAGE)
      for (const p of registry.checks.get(id)!.plants) {
        const v = await onPlant(id, p);
        expect(v.state, `${id} on ${p}: ${v.evidence}`).toBe("fail");
      }
  }, 300_000);
});

describe("the frame fixture's page, as it is", () => {
  it("says only what the engine's step does: every cost mark held, none unread", async () => {
    const v = await run("page.says-true");
    expect(v.faults ?? [], v.evidence).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.examined).toBeGreaterThan(100);
  }, 300_000);

  it("draws every card in hand, laid and offered", async () => {
    const v = await run("page.every-card-renders");
    expect(v.faults ?? [], v.evidence).toEqual([]);
    expect(v.state).toBe("pass");
  }, 300_000);

  it("holds no look-alike pair: cards that open alike end their turn in one place", async () => {
    const v = await run("page.look-alike");
    expect(v.entries ?? [], v.evidence).toEqual([]);
  }, 300_000);
});

describe("the frame fixture's page, planted", () => {
  it("a cost mark kept by the page's own rule is found on the card whose play costs otherwise", async () => {
    const v = await onPlant("page.says-true", "page.says-own-rule");
    const wrong = (v.faults ?? []).filter((f) => f.code === "page.says-wrong");
    expect(wrong.length).toBeGreaterThan(0);
    expect(wrong.every((f) => f.path.includes("Scaffold Look+"))).toBe(true);
    expect(wrong[0]!.message).toMatch(/says it costs 1 of energy on .*energy went from 3 to 3/);
  }, 300_000);

  it("a page that throws on a card is found on that card, with the line that threw", async () => {
    const v = await onPlant("page.every-card-renders", "page.card-throws");
    const kinds = new Set((v.faults ?? []).map((f) => f.path.replace(/ (in hand|laid|offered)$/, "")));
    expect([...kinds].sort()).toEqual(["Scaffold Brace", "Scaffold Brace+", "Scaffold Look", "Scaffold Look+"]);
    expect(v.faults![0]!.message).toMatch(/no line for the operation draw .*games\/stub-frame\/client\/index\.tsx/);
  }, 300_000);

  it("two cards that open alike and differ in what stays or leaves are flagged from the words and from the page", async () => {
    const v = await onPlant("page.look-alike", "page.look-alike-pack");
    const paths = (v.entries ?? []).map((e) => e.path);
    expect(paths.some((p) => p.startsWith("words: Scaffold Strike and Scaffold Heavy open alike"))).toBe(true);
    expect(paths.some((p) => p.startsWith("page: Scaffold Strike and Scaffold Heavy"))).toBe(true);
  }, 300_000);
});

describe("look-alike readings", () => {
  it("reads the engine's fate of each card from the chassis's own play", async () => {
    const seen = await wordsOf(alike);
    expect(seen.find((s) => s.name === "Scaffold Heavy")?.fate).toBe("exhausted");
    expect(seen.find((s) => s.name === "Scaffold Strike")?.fate).toBe("discard");
    expect(wordsAlike(await wordsOf(scaffold))).toEqual([]);
  });

  // Regression (ask beast T4-look-alike-fate, 2026-12-13): the third game's cage names its turn ends ("press", "hold")
  // and offers no empty payload, so no card's place was read once its turn ended (0 of 54 kinds); and its word for a
  // card used up, "Used up.", was no word of what leaves, so a pair differing only in it passed.
  it("ends the turn with a module's named payload where it offers no empty one, and reads the game's own word for a card used up", () => {
    const end = (payload: string) => ({ action: { t: "endTurn", payload } });
    expect(turnEnd([{ action: { t: "play" } }, end("press"), end("hold")])).toEqual(end("press"));
    expect(turnEnd([end("press"), end("")])).toEqual(end(""));
    expect(turnEnd([{ action: { t: "play" } }])).toBeUndefined();
    const seen = [
      { id: "a", name: "Hold Fast", text: "Holds the door for a turn. Used up.", fate: null },
      { id: "b", name: "Hold Firm", text: "Holds the door for a turn. Loud.", fate: null },
    ];
    expect(wordsAlike(seen)).toEqual([]);
    expect(wordsAlike(seen, "Used up")).toEqual([`words: Hold Fast and Hold Firm open alike ("Holds the door for a turn."), and only later do their words differ on what stays or leaves (Hold Fast: "Used up."; Hold Firm: nothing)`]);
  });

  it("flags words that open alike and differ only later in what stays or leaves", () => {
    const seen = [
      { id: "a", name: "Lampstone", text: "Stays on its block and fires at every Work. Leaves its block after the Work it is laid.", fate: null },
      { id: "b", name: "Light the Room", text: "Stays on its block and fires at every Work. Lights the room.", fate: null },
    ];
    expect(wordsAlike(seen)).toEqual([`words: Lampstone and Light the Room open alike ("Stays on its block and fires at every Work."), and only later do their words differ on what stays or leaves (Lampstone: "Leaves its block after the Work it is laid."; Light the Room: nothing)`]);
  });

  // Regression (ask T7-width-opening, the second game's slice, 2026-12-11): every card's words opened "Width N.", the
  // width its face's glyphs already show, and 46 pairs read alike on that opening alone.
  it("reads a sentence most kinds open with as the game's form, and compares what follows it", () => {
    const card = (name: string, text: string, fate: string | null = null) => ({ id: name, name, text, fate });
    const seen = [
      card("Pick", "Width 1. Hits the first foe for 4.", "discard"),
      card("Cairn", "Width 2. Stands on its block.", "block:0"),
      card("Drystone Wall", "Width 3. Guards 6.", "discard"),
      card("Lampstone", "Width 1. Stays on its block and fires at every Work. Leaves its block after the Work it is laid.", "exhausted"),
      card("Light the Room", "Width 1. Stays on its block and fires at every Work. Lights the room.", "block:5"),
      card("Temper", "Width 2. Raises the card beside it.", "discard"),
    ];
    expect(wordsAlike(seen)).toEqual([`words: Lampstone and Light the Room open alike ("Stays on its block and fires at every Work."), and once its turn has ended Lampstone is at exhausted and Light the Room at block:5`]);
    // Drawn: the same, from the words the sweep kept.
    const kinds = seen.map((c) => ({ name: c.name, opening: "Width #.", words: c.text, board: [], fate: c.fate }));
    expect(pageAlike(kinds)).toEqual([`page: Lampstone and Light the Room are drawn with words that open alike ("Stays on its block and fires at every Work."), and once the turn has ended Lampstone is at exhausted and Light the Room at block:5`]);
  });

  it("flags a glyph two cards wear once laid when they end the turn in different places", () => {
    const kinds = [
      { name: "Lampstone", opening: "{lamp}", board: ["lamp"], fate: "exhausted" },
      { name: "Light the Room", opening: "{spike}", board: ["lamp"], fate: "block:5" },
      { name: "Cairn", opening: "{stands}", board: ["stands"], fate: "block:0" },
    ];
    expect(pageAlike(kinds)).toEqual(["page: Lampstone and Light the Room wear the same glyph (lamp) once laid, and once the turn has ended Lampstone is at exhausted and Light the Room at block:5"]);
  });
});
