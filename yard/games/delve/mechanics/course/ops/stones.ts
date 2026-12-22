// Family `stones` (A3 r1; part P-cairn): the cairn road's new op, Landslide's throw (synthesis 12.2 S23, read as an op
// of its own so the walls' Topple stays the mason's). Drive Home's `hitStanding` stays in work.ts (P-roads builds B2's
// separate hits there); S24, a Cairn or a wall standing at a fight's start with no card, is the keepsakes' (P-keepsakes,
// ../keepsakes.ts).
//
// Landslide is the cairn road's cash-in (synthesis 10.2; LN136, LN137): the Cairns a run builds up are spent at once
// for a hit on every foe that grows with them, and the blocks come free to build again. Where the words leave a case
// open (P-cairn, 2026-12-12):
//   - its count is the Cairns it throws, each by its weight (Heaped Cairn two), so what only counts as a Cairn for a
//     while, by Set the Foot or by Dovetail Gauge, is neither counted nor thrown (2026-12-22);
//   - it throws down every Cairn standing on the course, to its left and to its right: one to its right does not fire
//     in this Work, so a Drive Home laid after it counts none, and the order of the two is the player's to choose.

import { FED_WORDS, doubling, feedWeight, onCourse, rise, timesWord } from "./counts.ts";
import { is } from "./family.ts";
import type { Family, Slot } from "./family.ts";
import { falls } from "./walls.ts";
import type { ScaleWord } from "../scales.ts";
import type { Who } from "../../types.ts";

/**
 * Landslide grows with the Cairns, the word scales.ts `SCALES.cairn` gives Drive Home. Written out and typed, since a
 * value import of scales.ts from a family closes a cycle through data.ts and ops/index.ts that the test runner
 * evaluates with this family still undefined; the type holds it to the list.
 */
const CAIRNS: ScaleWord = "course:Cairns standing on the course";

/** The foes an op names, as the object of a sentence (words.ts says the course's own ops the same way). */
const WHO_OBJECT: Readonly<Record<Who, string>> = {
  front: "the front foe",
  farthest: "the farthest foe",
  every: "every foe",
  lit: "every lit foe",
  night: "every night thing",
  arrived: "every foe that came in this fight",
};

const COUNT_WORDS = ["one", "two", "three", "four"] as const;

export const STONE_OPS: Family<"cairnfall"> = {
  cairnfall: {
    part: "P-cairn",
    fields: { who: is.who, size: is.size },
    fire: (op, x) => {
      const thrown = x.c.built.filter((b) => onCourse(b) && x.r.data(b.card).feeds === "cairn");
      const counted = thrown.reduce((n, b) => n + feedWeight(x.c, x.r.data(b.card), "cairn", b.tier), 0) * doubling(x.c, x.r.data, "cairn");
      // The Work reads `slots` block by block; a Cairn thrown down to the right of this card leaves its block before
      // the Work reaches it, so it does not fire (the contract types the list read-only for the families that only read it).
      const slots = x.slots as (Slot | null)[];
      for (const b of thrown) {
        x.c.built.splice(x.c.built.indexOf(b), 1);
        if (b.at > x.end && slots[b.at]?.built === b) slots[b.at] = null;
        falls(x.c, x.r.data, x.port, b);
      }
      if (thrown.length > 0) x.port.emit("thrown", thrown.length, { card: x.s.uid, block: x.b });
      const each = x.sized(x.tier, op.size);
      for (let k = 0; k < rise(counted); k++) {
        if (x.port.over()) return;
        // Each hit is its own, on the foes standing as it lands (B2): a foe felled by one is not hit by the next.
        x.hit(x.foes(op.who), each);
      }
    },
    words: (op, s) => {
      const one = FED_WORDS.cairn[0];
      // Every count says it is times, as Drive Home's does (words.ts). Regression (a fresh player, 2026-12-22): "1 hit of 10
      // for one Cairn, 3 for two" read as 3 damage for two.
      const times = COUNT_WORDS.map((w, i) => `${timesWord(rise(i + 1))} with ${w}${i === 0 ? ` ${one}` : ""}`);
      return `throw down every ${one} on the course to the discard pile. Hit ${WHO_OBJECT[op.who]} for ${s.n(op.size)}, ${times.join(", ")}, and more after`;
    },
    // A move never stands, so it yields nothing while standing; the search prices its hits, and the Cairns it throws
    // down, by the state the Work leaves (value.ts prices the Cairns standing).
    worth: () => 0,
    scales: () => [CAIRNS],
  },
};
