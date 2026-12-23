// The places she stops at live while she thinks (client/place.tsx, skin/stops, skin/unknowns): alive on a page that moves, still with
// motion off and where the picture only lies dim behind another page. Alive or still it is one drawing: what is drawn
// still is in the living one, and what a page takes out of it (homing.tsx) or lights (rest.tsx) is there by its name.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, MotionLevel } from "../../../../packages/shell/src/game.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { UNKNOWN_WAYS } from "../../mechanics/fall/gang.ts";
import { stopAlive, stopArt } from "../../skin/stops/index.ts";
import { unknownArt } from "../../skin/unknowns/index.ts";
import client from "../index.tsx";
import { Place } from "../place.tsx";
import type { Shape } from "../shape.tsx";

const PLACES = ["shop", "rest", "treasure"].flatMap((k) => [1, 2, 3].map((act) => `${k}-${act}`));
const UNKNOWNS = Object.keys(UNKNOWN_WAYS);
const ALL = [...PLACES.map((p) => `stop/${p}`), ...UNKNOWNS.map((u) => `met/${u}`)];
const SIZES = [{ w: 1728, h: 897 }, { w: 844, h: 342 }];
const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: { now: () => 0, loop: () => undefined, frozen: () => true }, storage: null, replayer: createReplayer }) as unknown as Store<GameShape>;
const at = (art: string, level: MotionLevel, lit = true) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Place, { art, w: 1728, h: 897, level, lit, lost: 0 })));

/** Where a drawing's tags do not close one another, or null. */
function torn(body: string): string | null {
  const open: string[] = [];
  for (const [tag, end, name, alone] of body.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
    if (end !== "") { if (open.pop() !== name) return tag; } else if (alone === "") open.push(name!);
  }
  return open[0] ?? null;
}

describe("a place", () => {
  it.each(ALL)("%s moves, less with less motion, and stands still with none", (art) => {
    expect(at(art, "lively")).toContain("animation:");
    expect(at(art, "light")).toContain("animation:");
    expect(at(art, "light")).not.toBe(at(art, "lively"));
    for (const still of [at(art, "off"), at(art, "lively", false)]) expect(still).not.toContain("animation:");
  });

  it.each(PLACES)("%s is drawn at both sizes, with no number gone wrong", (name) => {
    for (const size of SIZES) for (const art of [stopAlive(name, size, "light")!.html, stopArt(name)!(size).body]) expect(/NaN|undefined|Infinity/.exec(art)?.[0], `${name} ${size.w}`).toBeUndefined();
  });

  // The Bottom's den, still, had a part of a drawing without its beginning, and a browser shows none of such a picture (2026-12-23).
  it("is a whole drawing when it stands still", () => {
    for (const name of UNKNOWNS) expect(torn(unknownArt(name)!), name).toBeNull();
    for (const name of [...PLACES, ...["", "-full", "-sleep", "-practise", "-asleep"].flatMap((part) => [1, 2, 3].map((act) => `rest-${act}${part}`))]) for (const size of SIZES) expect(torn(stopArt(name)!(size).body), `${name} ${size.w}`).toBeNull();
  });

  it("has what the pages take out of it", () => {
    for (const act of [1, 2, 3]) {
      const shop = stopAlive(`shop-${act}`, SIZES[0]!, "light")!.html, den = stopAlive(`rest-${act}`, SIZES[0]!, "light")!.html;
      expect(shop.match(/data-own="wrasse"/g)?.length, `shop-${act}`).toBeGreaterThanOrEqual(2);
      expect(shop.match(/data-part="eye"/g)?.length).toBe(2);
      for (const part of ["light-sleep", "light-practise"]) expect(den, `rest-${act}`).toContain(`data-part="${part}"`);
    }
  });
});
