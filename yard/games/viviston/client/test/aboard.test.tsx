// Two people ask to come aboard, one after the other: the second has a page of their own.
// Regression (found 2026-12-24): on the page of the first, which had taken somebody in, no press took the second one.
// From yard/: node_modules/.bin/vitest run --config games/viviston/client/vitest.config.ts aboard

import type { ReactElement } from "react";
import { expect, it, vi } from "vitest";
import { AskedPage } from "../../look/aboard.tsx";
import type { Props } from "../parts.tsx";

// Her body wants a browser, and so do the layers behind the page.
vi.mock("../ship.ts", async () => ({ KINDS: (await import("../../ship/kinds.ts")).MODELS, body: { high: 0.37, rise: () => 0 } }));
vi.mock("../her-layer.tsx", async (own) => ({ ...(await own<object>()), Her: () => null, Tendon: () => null, her: () => null, placeOf: () => null, useTouch: () => undefined }));
vi.mock("../water.tsx", () => ({ Water: () => null }));

/** What React tells one page from the next by. */
const pageOf = (...who: readonly string[]): string | null => (AskedPage({ model: { obs: { page: { ask: "aboard", who, from: "hard" } } } } as unknown as Props) as ReactElement).key;

it("whoever asks after somebody else is asked about on a new page, and the same ones on the same", () => {
  expect(pageOf("junho")).not.toBe(pageOf("wiebke"));
  expect(pageOf("wiebke", "junho")).toBe(pageOf("wiebke", "junho"));
  expect(pageOf("wiebke")).not.toBeNull();
});
