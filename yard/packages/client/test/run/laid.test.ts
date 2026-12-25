// One page laid over another (run/Laid.tsx): once the one that comes has come, the one it came over is gone, whatever he
// pressed meanwhile. Regression (2026-12-24): the shop, pressed on the map that lay over the study, came up out of its sign
// and the study stood under it from then on, with a second pad and a second deck.

import { createElement, useState } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Page } from "../../src/run/Laid.tsx";
import { Laid } from "../../src/run/Laid.tsx";
import { Knot, mounted } from "../../../shell/test/mounted.ts";

type Way = { onfinish: (() => void) | null; cancelled: boolean };
let ways: Way[] = [];
const proto = Knot.prototype as unknown as { animate?: () => unknown };
beforeEach(() => {
  ways = [];
  proto.animate = () => {
    const w = { onfinish: null, cancelled: false, cancel: () => void (w.cancelled = true), updatePlaybackRate() {}, play() {} };
    ways.push(w);
    return w;
  };
});
afterEach(() => void delete proto.animate);

const look = (key: string): Page => ({ key, shows: createElement("div", { "data-look": key }), out: { of: () => null, as: "room" } });

async function laid() {
  let lay: (p: Page | null) => void = () => undefined;
  const told: (string | null)[] = [];
  const Lays = () => {
    const [page, setPage] = useState<Page | null>(null);
    lay = setPage;
    return createElement(Laid, { page, moves: (how) => void told.push(how) });
  };
  const at = await mounted(createElement(Lays));
  return {
    told,
    looks: () => at.of("div").flatMap((d) => d["data-look"] ?? []),
    lay: (p: Page | null) => at.after(() => lay(p)),
    ends: (nth: number) => at.after(() => ways[nth]!.onfinish?.()),
  };
}

describe("a page that comes up out of its place", () => {
  it("leaves nothing under it of the page it came over", async () => {
    const at = await laid();
    await at.lay(look("study"));
    await at.ends(0);
    await at.lay(look("fence"));
    expect(at.looks()).toEqual(["study", "fence"]);
    await at.ends(1);
    expect(at.looks()).toEqual(["fence"]);
    expect(at.told.at(-1)).toBeNull();
  });

  it("goes on its way when the one before it, pressed away as it came, is done with its own", async () => {
    const at = await laid();
    await at.lay(look("study"));
    await at.lay(look("fence"));
    await at.ends(0);
    expect([ways[1]!.cancelled, at.told.at(-1)]).toEqual([false, "comes"]);
    await at.ends(1);
    expect(at.looks()).toEqual(["fence"]);
  });

  it("is gone once it is back in its place", async () => {
    const at = await laid();
    await at.lay(look("study"));
    await at.ends(0);
    await at.lay(null);
    expect(at.looks()).toEqual(["study"]);
    await at.ends(1);
    expect([at.looks(), at.told.at(-1)]).toEqual([[], null]);
  });
});
