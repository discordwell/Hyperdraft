// screen.installed-card-seen (LN222, the owner on the fourth game: "Every installed carriage visibly changes your
// train."): a card a module stands on its board is drawn where the state places it. It fails its plant, passes the card
// drawn in its carriage, fails it drawn in the hand or in another carriage, and reads a place with no slot as any zone
// but the hand. A frame held at a step's moment is not read (ask beast T7-moment-installed: the third game's run-in, held
// as Surprise! is played, placed card 1 at "played" from the step's end while the page drew it still in flight, and
// failed at every size).

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import seen from "../installed-card-seen.check.ts";
import unseen from "../../../plants/screen/installed-card-unseen.plant.ts";
import type { BaseFrame, Mutable } from "../../../plants/screen/base.ts";
import { baseFrameV2, plantRoot } from "../../../plants/screen/base.ts";
import type { FrameFactsV2 } from "../facts.ts";
import type { TestRoot } from "./ctx.ts";
import { NO_GAME, faultsOf, onPlant, testRoot } from "./ctx.ts";

/** Each fault's message once: a page is read at every size of the grid. */
const said = (v: { faults?: readonly { message: string }[] }) => [...new Set((v.faults ?? []).map((f) => f.message))];

let t: TestRoot;
beforeEach(() => {
  t = testRoot("stub");
});
afterEach(() => t.remove());

/** The base fight page whose state places card 7 at `place`, drawn in `zone` (or not at all), its frame tagged as given. */
function page(place: string, zone: string | null, tags: readonly string[] = []): BaseFrame<FrameFactsV2> {
  const base = baseFrameV2("fight");
  const f = { ...base, tags: [...base.tags, ...tags] };
  for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) {
    p.frame = { ...p.frame, id: `installed-${place}-${zone}` };
    p.game = { ...(p.game ?? { budget: null, reach: [], truth: {} }), where: { "card:7": place, "card:1": "hand" } };
    const like = p.cards[0]!;
    p.cards = p.cards.filter((c) => c.uid !== 7) as Mutable<FrameFactsV2>["cards"];
    if (zone !== null) p.cards.push({ ...like, uid: 7, zone, ghost: false, rendered: true, box: { x: 100, y: 100, w: 80, h: 110 } });
  }
  return { ...f, id: `installed-${place}-${zone}`, hash: `${f.hash}-installed-${place}-${zone}` };
}

describe("screen.installed-card-seen", () => {
  it("fails its plant: an installed card drawn nowhere", async () => {
    const v = await onPlant(seen, unseen, t.ctx);
    expect([v.state, said(v)]).toEqual(["fail", ["card 7 stands at car:2 and is not drawn on the page"]]);
  });

  it("passes the card drawn in its carriage, and fails it in the hand or another carriage", async () => {
    expect(faultsOf(await seen.run(NO_GAME, plantRoot(t.ctx, "there", [page("car:2", "car:2")])))).toEqual([]);
    for (const zone of ["hand", "car:3"]) {
      const v = await seen.run(NO_GAME, plantRoot(t.ctx, `off-${zone}`, [page("car:2", zone)]));
      expect(said(v), zone).toEqual([`card 7 stands at car:2 and is drawn in ${zone}, not there`]);
    }
  });

  it("reads a place with no slot as any zone but the hand", async () => {
    expect(faultsOf(await seen.run(NO_GAME, plantRoot(t.ctx, "board", [page("board", "bench")])))).toEqual([]);
    expect((await seen.run(NO_GAME, plantRoot(t.ctx, "board-hand", [page("board", "hand")]))).state).toBe("fail");
  });

  it("does not read a frame held at a step's moment, where the card played is still in flight, and says how many it left", async () => {
    const at = await seen.run(NO_GAME, plantRoot(t.ctx, "played-at-rest", [page("played", null)]));
    expect(said(at)).toEqual(["card 7 stands at played and is not drawn on the page"]);
    const held = await seen.run(NO_GAME, plantRoot(t.ctx, "played-at-moment", [page("played", null, ["moment:play:1:e1"])]));
    expect(faultsOf(held)).toEqual([]);
    expect(held.evidence).toMatch(/; 5 pages held at a step's moment, not read: they draw the replay part way$/);
  });
});
