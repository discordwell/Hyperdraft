// The hatchet's count by END TURN (a deal's own rule, `DealRules.thrownIsGone`). Regression (a player's log, 2026-12-23):
// it stood by CLOSE THE CASE too, "The hatchet takes 4", and a case that closes throws no hand away.

import { describe, expect, it } from "vitest";
import type { CardUid } from "@yard/core";
import type { EncounterModel } from "../../src/encounter/model.ts";
import { goneNow } from "../../src/encounter/Says.tsx";

const uids = [1, 2, 3] as unknown as readonly CardUid[];
const m = { live: true, enc: { goneAtEnd: uids }, hand: uids.map((uid, i) => ({ uid, staged: i === 0 })) } as unknown as EncounterModel;

describe("the hatchet's count", () => {
  it("is of the cards the turn's end would throw away, none of them spent", () => expect(goneNow(m, false)).toBe(2));
  it("is nothing where the turn closes the case", () => expect(goneNow(m, true)).toBe(0));
});
