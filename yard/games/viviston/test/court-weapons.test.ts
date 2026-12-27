// The Court's weapons come off ships of the last act, and who wanted to build on them had nothing to begin with: each dock and each wreck field of acts 1 and 2 has one (asked for so by the lead, 2026-12-26).

import { expect, it } from "vitest";
import { book, run } from "../content/index.ts";
import { makerOf } from "../content/parts/peoples.ts";
import { layGraveyard, layPort } from "../rules/stock.ts";
import type { RunState } from "../rules/types.ts";

it.each([1, 2])("each dock and each wreck field of act %i has a weapon off a ship of the Court, and a dock one part of her own kind as before", (act) => {
  for (let seed = 1; seed <= 40; seed++) {
    const s: RunState = { ...run.newRun({ seed, difficulty: "hard" }), act }, sold = layPort(book, structuredClone(s)).flatMap((d) => (d.goods.kind === "part" ? [d.goods.card.id] : [])), lies = layGraveyard(book, structuredClone(s)).flatMap((x) => (x.card === null ? [] : [x.card.id]));
    expect([sold.length, sold.some((id) => makerOf(id) === "court"), sold.some((id) => book.cards[id]?.family === "grown"), new Set(sold).size]).toEqual([book.numbers.port.deals.part, true, true, sold.length]);
    expect([lies.length, lies.some((id) => makerOf(id) === "court"), new Set(lies).size]).toEqual([book.numbers.graveyard.parts, true, lies.length]);
  }
});
