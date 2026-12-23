// Two cards that look alike and differ in what stays or leaves are found by name, from their words.

import { describe, expect, it } from "vitest";
import { turnEnd, wordsAlike, wordsOf } from "../src/look-alike.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { game as alike } from "./plants/alike-pack.ts";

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
  });
});
