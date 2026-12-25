// Audio's cue table (SPEC §8.5, §8.7): the table's special cases make the sounds the spec names, what strikes and how
// hard is heard, and the table reads content and the page, never game state.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Sound, SoundCtx } from "../../src/audio/cues.ts";
import { plainCtx, soundsFor } from "../../src/audio/cues.ts";
import { FALL_LANDS_MS } from "../../src/shared/theme/weight.ts";

const ctx = (more: Partial<SoundCtx> = {}): SoundCtx => ({ ...plainCtx(noir.content), ...more });
const ids = (sounds: readonly Sound[]) => sounds.map((s) => s.id);

describe("a fall", () => {
  const down = (c: Partial<SoundCtx>) => soundsFor({ e: "defeated", enemy: 1 as never, how: "defeated" } as never, ctx({ kind: () => "tough", ...c }));

  // Regression (2026-12-23, a watcher): the thud came as the blow did, a third of a second before he lay there.
  it("is heard as he lands", () => {
    const s = down({ standing: 2, floor: "wood" });
    expect(ids(s)).toEqual(["fall.go", "fall.wood"]);
    expect(s[1]!.delay).toBe(FALL_LANDS_MS);
  });
});
