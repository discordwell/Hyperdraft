// A promise of every game here: what a page claims of an action (`data-says`: a price, what is gained or taken, what stays or
// goes) is what the engine's own step does. Asked of every page the client scripts. That each card there is can be drawn in
// the hand, laid and offered is asked by `pnpm yard playable` (harness/run/first-pages.ts).

import { expect, it } from "vitest";
import { atLine, sweep } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { boxAt, opened, scripted, whole } from "./page.tsx";

it("no page throws, and each claim one makes is what comes", () => {
  const out = sweep({ ...client, frames: { ...client.frames, scripted } }, game, { kinds: [] });
  expect([out.blind, out.claims.unreadWhy, out.says.map((f) => `${atLine(f)}: ${f.message}`)]).toEqual([null, [], []]);
  expect(out.claims.held).toBeGreaterThan(100);
});

// Regression (the public page, looked through on 2026-12-31): the old pictures of the foes went, and the undercity's end on the map and every
// offer of the dark gods still asked for one by its name: a white box with a stroke through it, on the first page of every run.
it("every picture a page asks for is there", () => {
  const box = boxAt("desk"), none = scripted().flatMap((f) => [...whole(opened(f), box).matchAll(/data-art="([^"]+)" data-art-status="(?!real")/g)].map((m) => m[1]!));
  expect([...new Set(none)]).toEqual([]);
});
