// The names of those who stand by, on their first meeting: each is read whole. Regression (seen at 1024 by 768,
// 2026-12-24): in the Midnight Incline, ROSA QUILL, DOC HENNESSY and NELL PACEK lay on one another.

import { beforeAll, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { encounterModel } from "../../src/encounter/model.ts";
import { nameAt } from "../../src/encounter/Standers.tsx";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { overlaps } from "../../src/shared/layout/screens.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, phoneFrame } from "./helpers.ts";

beforeAll(assets);

it.each([["a phone", phoneFrame, 13], ["a small desk", () => frameAt(1024, 768), 15.5], ["a desk", () => frameAt(1728, 934), 16.1]] as const)("on %s no name of the six in the Incline lies on another", (_, frame, size) => {
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, "the_midnight_incline"));
  clock.advance(400);
  const m = encounterModel(store.getSnapshot(), frame(), noir.content)!;
  const people = m.extras.filter((e) => e.kind === "person");
  const names = people.map((e) => {
    const { left, top, transform } = nameAt(m, e) as { left: number; top: number; transform?: string };
    // About as wide as its letters are drawn.
    const w = e.name.length * size * 0.42 + 12;
    return { x: transform === undefined ? left : left - w / 2, y: top, w, h: size * 1.1 + 2 };
  });
  expect(people.length).toBeGreaterThan(4);
  expect(names.flatMap((a, i) => names.slice(i + 1).filter((b) => overlaps(a, b)))).toEqual([]);
});
