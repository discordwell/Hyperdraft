// The names of those who stand by, on their first meeting: each is read whole. Regression (seen at 1024 by 768,
// 2026-12-24): in the Midnight Incline, ROSA QUILL, DOC HENNESSY and NELL PACEK lay on one another.

import { beforeAll, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { encounterModel } from "../../src/encounter/model.ts";
import { nameSize, namesAt } from "../../src/encounter/Standers.tsx";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { overlaps } from "../../src/shared/layout/screens.ts";
import { textPx } from "../../src/shared/theme/text.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, phoneFrame } from "./helpers.ts";

beforeAll(assets);

it.each([["a phone", phoneFrame], ["a small desk", () => frameAt(1024, 768)], ["a desk", () => frameAt(1728, 934)]] as const)("on %s no name of the six in the Incline lies on another", (_, frame) => {
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, "the_midnight_incline"));
  clock.advance(400);
  const m = encounterModel(store.getSnapshot(), frame(), noir.content)!;
  for (const text of ["normal", "largest"] as const) {
    const names = namesAt(m, textPx(nameSize(m), text));
    expect(names.length).toBeGreaterThan(4);
    expect(names.flatMap((a, i) => names.slice(i + 1).filter((b) => overlaps(a, b))), text).toEqual([]);
  }
});
