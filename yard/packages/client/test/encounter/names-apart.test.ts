// The names of those who stand by, on their first meeting: each is read whole. Regression (seen at 1024 by 768,
// 2026-12-24): in the Midnight Incline, ROSA QUILL, DOC HENNESSY and NELL PACEK lay on one another.

import { beforeAll, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { encounterModel } from "../../src/encounter/model.ts";
import { nameSize, namesAt } from "../../src/encounter/Standers.tsx";
import { roomSign } from "../../src/encounter/ways.ts";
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
    expect(names.length).toBeGreaterThan(3);
    expect(names.flatMap((a, i) => names.slice(i + 1).filter((b) => overlaps(a, b))), text).toEqual([]);
  }
});

// Regression (2026-12-24): at Rosa's own counter, on a desk, what the room does stood at her feet over half of ROSA QUILL.
it.each([["a phone", phoneFrame], ["a small phone", () => phoneFrame(667, 375)], ["a desk", () => frameAt(1728, 934)]] as const)("on %s no name lies under the room's sign, in any room", (_, frame) => {
  const under: string[] = [];
  for (const id of Object.keys(noir.content.cases)) {
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, id));
    clock.advance(400);
    const m = encounterModel(store.getSnapshot(), frame(), noir.content)!;
    const sign = roomSign(m);
    if (sign !== null && namesAt(m, nameSize(m)).some((r) => overlaps(r, sign))) under.push(id);
  }
  expect(under).toEqual([]);
});
