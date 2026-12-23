// What a card shows of itself: the words on it that open, and the steps it plays.

import { describe, expect, test, vi } from "vitest";
import { momentOf, bits, meaning } from "../client/steps/explain.ts";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
import { KINDS } from "../content/foes.ts";
import { PEOPLE } from "../content/people.ts";
import { tongue } from "../content/game.ts";
import { PART_IDS } from "../wiki/pages.ts";
import { board, press } from "./board.ts";

vi.mock("../client/ship.ts", async () => ({ KINDS: (await import("../ship/kinds.ts")).MODELS }));

/** Every text that stands on a card, with whose it is. */
const texts: readonly (readonly [string, string])[] = [
  ...PART_IDS.flatMap((id) => ([null, "own", "metal"] as const).map((way) => [`${id} ${way}`, tongue.card(id, way).text] as const)),
  ...Object.keys(PEOPLE).map((id) => [id, tongue.personWords(id)] as const),
  ...Object.entries(KINDS).map(([id, k]) => [id, k.text] as const),
];

// Asked for so by the lead, 2026-12-23: ten readers of the bare cards could not say what "caught" is, nor how it differs from "held".
describe("held and caught", () => {
  test("open wherever they stand on a card, and say what they are", () => {
    let n = 0;
    for (const [whose, text] of texts) for (const word of ["held", "caught"] as const) {
      const stands = text.match(new RegExp(`\\b${word}\\b`, "gi"))?.length ?? 0;
      n += stands;
      expect(bits(text).filter((b) => b.word === word && b.text.toLowerCase() === word).length, `${whose}: ${text}`).toBe(stands);
    }
    expect(n).toBeGreaterThan(20);
    for (const word of ["held", "caught"]) expect(meaning(word)?.says).toBeTruthy();
    expect(meaning("held")?.says).not.toBe(meaning("caught")?.says);
  });
  test("a card's text is the same with its words marked", () => {
    for (const [, text] of texts) expect(bits(text).map((b) => b.text).join("")).toBe(text);
  });
  test("in a fight they say the numbers of the moment", () => {
    const s = press(board({ hand: ["palm:3", "palm:2", "palm"], foes: [{ kind: "picket", pull: 9 }, { kind: "cutter", pull: 5 }], wounds: { 1: 4 } }), "grab:a0:f2", "grab:a1:f2", "grab:a2:w1");
    const now = momentOf(rules, s as unknown as Fight);
    const caught = now("caught"), held = now("held");
    expect(caught[0]).toMatch(/grip 5 of pull 5, caught/);
    expect(caught[1]).toMatch(/grip 0 of pull 9\./);
    expect(held).toHaveLength(2);
    expect(held[0]).toMatch(/2 hands/);
    expect(held[1]).toMatch(/1 hand /);
  });
});
