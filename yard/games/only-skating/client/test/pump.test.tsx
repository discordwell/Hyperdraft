// The pump room, Act 4's Rest (rest.tsx): what hangs there has its words over it and hangs before a painting with three
// people in it, so both have to stay where the painting is bare. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/pump.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import type { RestThing } from "../rest.tsx";
import { RestPlace } from "../rest.tsx";
import type { Shape } from "../shape.tsx";
import { PUMP } from "../skin/hole.ts";

const KERB = 118;
const thing = (name: RestThing["name"]): RestThing => ({ k: `offDuty:${name}` as ActionKey, name, art: `thing/hang_${name}`, word: name, tip: { title: name, line: "" }, once: false }) as unknown as RestThing;

/** Each thing's box with its words, across and down the page's room. */
function boxes(w: number, h: number): readonly { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number }[] {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(RestPlace, { things: [thing("rest"), thing("upgrade")], pump: true, room: { w, h }, foot: KERB })));
  return [...html.matchAll(/data-placed="" style="([^"]*)"/g)].map((m) => {
    const at = (p: string): number => Number(new RegExp(`(?:^|;)${p}:(-?[\\d.]+)`).exec(m[1]!)![1]);
    return { left: at("left"), top: at("top"), right: at("left") + at("width"), bottom: at("top") + at("height") };
  });
}

describe.each([[1728, 934], [1440, 900], [1280, 720], [1024, 768]])("the pump room at %i by %i", (w, h) => {
  // Regression (seen on a built page, 2026-12-24): REST and FIX were cut off by the page's upper edge.
  it("shows the words over what hangs whole", () => {
    const all = boxes(w, h);
    expect(all).toHaveLength(2);
    for (const b of all) expect(b.top).toBeGreaterThanOrEqual(0);
  });
  it("hangs both on the bare wall between the two heads", () => {
    const k = Math.max(w / PUMP.w, (h - KERB) / PUMP.h), left = (w - PUMP.w * k) / 2, [a, b] = boxes(w, h);
    expect(a!.left).toBeGreaterThanOrEqual(Math.floor(left + PUMP.left * PUMP.w * k));
    expect(b!.right).toBeLessThanOrEqual(Math.ceil(left + PUMP.right * PUMP.w * k));
    expect(a!.right).toBeLessThanOrEqual(b!.left);
  });
});
