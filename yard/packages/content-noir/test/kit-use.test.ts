// What a piece of the kit does in the last case, as the choice at a full kit says it (rule 193): read from the case
// itself, so every boss that can stand on day 12 has a use for each of the four kinds, and the words name it.

import { describe, expect, it } from "vitest";
import { KIT_KINDS, bossesOf, initialRun, pieceUse, pieceUseSaid, seed } from "@yard/core";
import type { CaseId, RunState } from "@yard/core";
import { noir as game } from "../src/index.ts";

const last = game.content.acts[game.content.acts.length - 1]!;
const runAt = (boss: CaseId): RunState => ({ ...initialRun(game, { seed: seed(4), difficulty: "regular", forced: {}, flags: [] }), act: last.act, deal: { places: { [last.act]: { boss } }, last: [] } });

describe("what a kit piece does in the last case", () => {
  it("is something at every boss that can close the run", () => {
    for (const b of bossesOf(last)) for (const kind of KIT_KINDS) expect(pieceUseSaid(pieceUse(game, runAt(b.fallback), kind)), `${b.fallback} ${kind}`).toMatch(/^(A step of its own|Fills 1 circle of ".+") in the last case\./);
  });

  it("at the Ashworth House names the action it answers, and the door the chalk half opens", () => {
    const said = (kind: (typeof KIT_KINDS)[number]) => pieceUseSaid(pieceUse(game, runAt(last.boss.fallback), kind));
    expect(said("bell")).toBe('A step of its own in the last case. "Call a Guest" becomes "The House Is Quiet".');
    expect(said("chalk")).toBe('A step of its own in the last case. Fills 2 circles of "Back through the glass".');
  });
});
