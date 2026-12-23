// A foe's plate on a phone, with a full row of them. Regression (reported 2026-12-22): at Chalk on the Water Tower with
// six people a face and a Block stood before each man's numbers, on a plate with room for the numbers and the bar alone,
// and pushed his bar under the next man's.

import { describe, expect, it } from "vitest";
import { enemyUid } from "@yard/core";
import { noir } from "@yard/content-noir";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { testStore } from "../shared/store-runs.ts";
import { edit, enc } from "../../../protocol/test/truth/helpers.ts";
import { frameOf } from "../../src/shared/layout/screens.ts";
import { assets, render } from "./helpers.ts";

/** Each plate of the Water Tower with `n` people behind Block, as markup: what stands before his numbers, and all of it. */
async function plates(n: number, w: number, h: number): Promise<readonly { readonly before: string; readonly all: string }[]> {
  await assets();
  const state = edit(firstTurnState(noir, "chalk_on_the_water_tower"), (c) => {
    const e = enc(c);
    const one = e.enemies[0]!;
    e.enemies = Array.from({ length: n }, (_, i) => ({ ...structuredClone(one), uid: i === 0 ? one.uid : enemyUid(900 + i), block: 5 }));
  });
  const t = testStore();
  t.store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  t.clock.advance(400);
  const f = frameOf({ w, h });
  if (!f.ok) throw new Error("no frame");
  return render(t.store, f.frame)
    .split(/(?=<div data-enemy-uid=)/)
    .slice(1)
    .map((all) => ({ before: all.slice(0, all.indexOf("data-enemy-hp")), all }));
}

describe("a foe's plate on a phone", () => {
  it("gives his numbers and his bar the whole row when six stand there, and still shows his face and his Block", async () => {
    const six = await plates(6, 844, 390);
    expect(six).toHaveLength(6);
    for (const p of six) {
      expect(p.before).not.toMatch(/<img|<svg|data-enemy-block/);
      expect(p.all).toMatch(/data-enemy-block/);
      expect(p.all).toMatch(/<img|<svg/);
    }
  });

  it("keeps them before his numbers where there is room", async () => {
    for (const p of [...(await plates(2, 844, 390)), ...(await plates(6, 1440, 900))]) expect(p.before).toMatch(/data-enemy-block/);
  });
});
