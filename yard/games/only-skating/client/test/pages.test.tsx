// A promise of every game here: what a page claims of an action (`data-says`: a price, what is gained or taken, what stays or
// goes) is what the engine's own step does. Asked of every page the client scripts. That each card there is can be drawn in
// the hand, laid and offered is asked by `pnpm yard playable` (harness/run/first-pages.ts).

import { expect, it } from "vitest";
import { atLine, sweep } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { scripted } from "./page.tsx";

it("no page throws, and each claim one makes is what comes", () => {
  const out = sweep({ ...client, frames: { ...client.frames, scripted } }, game, { kinds: [] });
  expect([out.blind, out.claims.unreadWhy, out.says.map((f) => `${atLine(f)}: ${f.message}`)]).toEqual([null, [], []]);
  expect(out.claims.held).toBeGreaterThan(100);
});
