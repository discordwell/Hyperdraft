// A key in a full hand is too narrow for its words: its marks say what it does (content/words.ts `MARKS`), with no word of it left to guess.

import { expect, test } from "vitest";
import { marksOf } from "../../../packages/shell/src/ui/hand/marks.ts";
import { MARKS, words } from "../content/words.ts";
import { CARDS } from "../fight/cards.ts";

// Regression (12-23): most of the forty keys of the ways to win had no number that a mark found, and stood in a hand of nine as a name alone.
test("every key says by its marks what it does, as it is and tuned", () => {
  const faces = Object.keys(CARDS).flatMap((id) => (words.more(id, 0) ? [0, 1] : [0]).map((level) => words.card(id, level)));
  expect(faces.length).toBeGreaterThan(70);
  for (const face of faces) {
    const marks = marksOf(face.text, MARKS).flat();
    expect(marks.length, `${face.name}: ${face.text}`).toBeGreaterThan(0);
    for (const m of marks) {
      expect(m.text, `${face.name}: ${m.glyph} says nothing`).toMatch(/\w/);
      expect(m.text, face.name).not.toMatch(/#|undefined/);
    }
    // A number on it is one of its own.
    for (const n of marks.flatMap((m) => m.text!.match(/\d+/g) ?? [])) expect(face.text.match(/\d+/g) ?? ["1"], `${face.name} says ${n}`).toContain(n);
  }
});
