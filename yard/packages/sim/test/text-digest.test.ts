// The first game's text, held as recorded (BUILD.md X3: "The first game renders byte-equal text"). X3 proved it once,
// over every trace item, with a tool kept outside the repository, and no standing check read the text a player reads:
// wave 4a's integrator planted a sentence that names a won fight in the chassis's words ("Fight won" where the first
// game says "Case closed") and all 3,516 fast tests passed. This holds a sample of the trace's items (three acts, Hard,
// a sampled fight) to the lines in text/digest.txt. When the first game's text changes on purpose, record them again:
//
//   node packages/sim/bin/text-digest.ts --sample --out packages/sim/test/text/digest.txt

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { noir, noirWords } from "@yard/content-noir";
import { CHASSIS_WORDS } from "@yard/core";
import { digestLines } from "../src/behaviour-digest.ts";
import { TEXT_SAMPLE, itemsLabelled, textLine } from "../src/text-digest.ts";

const RECORD = new URL("text/digest.txt", import.meta.url);
const items = itemsLabelled(TEXT_SAMPLE);
/** A line's text part and its behaviour part. */
const parts = (line: string): [string, string] => [line.slice(0, line.indexOf(" | ")), line.slice(line.indexOf(" | ") + 3)];

describe("the first game's text", () => {
  const now = items.map((it) => textLine(noir, it));

  it("reads as recorded: every screen in full and in brief, every note shown, every line of narration", () => {
    expect(now, "the first game's text changed: if on purpose, record it again (this file's head says how)").toEqual(digestLines(readFileSync(RECORD, "utf8")));
  });

  it("is read through the game's words: the same play with one phrase of the chassis's reads differently", () => {
    const chassis = textLine({ ...noir, words: { ...noirWords, fightWon: CHASSIS_WORDS.fightWon } }, items[0]!);
    expect(parts(chassis)[1]).toBe(parts(now[0]!)[1]);
    expect(parts(chassis)[0]).not.toBe(parts(now[0]!)[0]);
  });
});
