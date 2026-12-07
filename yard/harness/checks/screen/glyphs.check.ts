// Glyphs (DESIGN 7.4; L74, the owner 2026-12-04: "a bullet symbol and then 2x10 / Street Fighter style ... under your
// character"). On every recorded frame at every size: every intent chip is a glyph, and a hit chip shows its hit and,
// for more than one hit, how many; every status is a chip with its count, drawn under its owner. Read from frame facts.
//
// A chip may show no number when its glyph has none to show (an intent kept hidden, a turn spent hesitating): the
// facts carry no engine amount for a chip that is not a hit, so only a hit chip is held to its number here. Whether a
// shown number is the engine's is screen truth, another check.

import type { Check, Fault } from "../types.ts";
import type { FrameFacts } from "./facts.ts";
import { GRID_NAMES, gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";

/** What one page draws as words where a glyph and a number belong. */
export function glyphProblems(f: FrameFacts): readonly string[] {
  const out: string[] = [];
  for (const intent of f.intents) {
    if (intent.chips.length === 0) out.push(`the intent of ${intent.of} has no chip`);
    for (const c of intent.chips) {
      if (c.sym === null) out.push(`an intent chip of ${intent.of} has no glyph: "${c.text}"`);
      if (c.hit !== null && !c.text.includes(String(c.hit))) out.push(`a hit chip of ${intent.of} does not show its hit ${c.hit}: "${c.text}"`);
      if (c.hit !== null && c.hits !== null && c.hits > 1 && !c.text.includes(String(c.hits))) out.push(`a hit chip of ${intent.of} does not show its ${c.hits} hits: "${c.text}"`);
    }
  }
  for (const s of f.statuses) {
    if (s.shown === null) out.push(`the status ${s.status} of ${s.owner} shows no count`);
    if (/^\d+$/.test(s.owner)) {
      const owners = f.controls.filter((c) => c.attrs["enemy-uid"] === s.owner);
      const cx = s.box.x + s.box.w / 2;
      if (owners.length > 0 && !owners.some((o) => cx >= o.box.x - 1 && cx <= o.box.x + o.box.w + 1)) out.push(`the status ${s.status} of enemy ${s.owner} is not drawn under it`);
    }
  }
  return out;
}

const check: Check = {
  id: "screen.glyphs",
  rows: ["L74"],
  level: "data",
  cls: "gate",
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.intent-as-words", "screen.status-without-count"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    let chips = 0;
    let statuses = 0;
    for (const page of got.set.pages()) {
      chips += page.facts.intents.reduce((n, i) => n + i.chips.length, 0);
      statuses += page.facts.statuses.length;
      for (const p of glyphProblems(page.facts)) faults.push(pageFault("screen.glyph", page, p, "L74", "draw a glyph and a number; put the sentence behind a hover"));
    }
    return gateVerdict(check.id, ctx, got.set, faults, [`${chips} intent chips and ${statuses} status chips read`]);
  },
};

export default check;
