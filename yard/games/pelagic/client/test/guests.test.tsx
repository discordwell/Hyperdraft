// Guests on the backs of hers: where one sits, that it keeps the back it is on until the turn tells it what becomes of it,
// and that what the board says of it before END TURN is what comes. Dropping one is aim.test.tsx's, and guests.browser.ts's
// by a real mouse; that no number lies over another with guests aboard is water.test.tsx's. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/guests.test.tsx

import { describe, expect, it } from "vitest";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { fallOf } from "../../mechanics/state.ts";
import { Water } from "../../test/helpers/water.ts";
import type { Board, Fish } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import type { Measure } from "../board/measure.ts";
import { measureOf } from "../board/measure.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { Model, PgState, Shape } from "../shape.tsx";
import { layoutFor } from "../table.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { fallView } from "./held.ts";

const DESK: DesignBox = (() => {
  const b = boxFor({ w: 1728, h: 934 }, "desk");
  if (!b.ok) throw new Error("no desk");
  return b.box;
})();
function modelOf(s: PgState): Model {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store.getSnapshot().model;
}
const stateOf = (w: Water): PgState => ({ inner: w.state, draft: NO_DRAFT, spending: false });
function at(s: PgState): { readonly m: Model; readonly b: Board; readonly u: Measure } {
  const m = modelOf(s);
  return { m, b: boardOf(m)!, u: measureOf(layoutFor(m, DESK)!.stage, false) };
}
const ordered = (s: PgState, key: string): PgState => {
  const r = engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
};
const fishOf = (b: Board, w: Water, k: string): Fish => b.fish.find((f) => f.id === w.follower(k).id)!;

describe("a guest aboard", () => {
  const floor = (more: Partial<ConstructorParameters<typeof Water>[0]> = {}): Water => new Water({ hunt: "a3-first-frozen", floor: ["krill", "goatfish", "wreckfish"], hand: ["anglers-mate", "tongue-louse", "cloak-anemone", "remora"], food: 2, ...more });
  /** Krill with two aboard and Goatfish with a Cloak Anemone, each before a strike that kills it. */
  const doomed = (): { readonly w: Water; readonly s: PgState } => {
    const w = floor();
    w.board("krill", "anglers-mate", "tongue-louse").board("goatfish", "cloak-anemone");
    fallOf(w.es)!.followers.find((f) => f.key === "goatfish")!.damage = 3;
    let s = stateOf(w);
    const refs = fallView(engine, s).strikes.map((x) => x.ref);
    for (const [i, k] of ["krill", "goatfish"].entries()) {
      const id = w.follower(k).id;
      s = ordered(s, engine.observe(s).turn!.choices[id]!.find((c) => c.order.kind === "g" && c.order.guards === refs[i])!.key!);
    }
    return { w, s };
  };

  it("is on the board with its host, in the order they came aboard, and nowhere else", () => {
    const w = floor();
    w.board("krill", "anglers-mate", "tongue-louse");
    const { b } = at(stateOf(w));
    expect(fishOf(b, w, "krill").riders.map((g) => [g.name, g.pale, g.goes])).toEqual([["Angler's Mate", false, null], ["Tongue Louse", false, null]]);
    expect(b.fish).toHaveLength(3);
  });

  it("is said to come off a host that will sink, and one that sinks in its place to sink: and so it goes", () => {
    const { w, s } = doomed();
    const { b } = at(s);
    const [krill, goatfish] = [fishOf(b, w, "krill"), fishOf(b, w, "goatfish")];
    expect([krill.dies, krill.riders.map((g) => g.goes)]).toEqual(["hunt", ["off", "off"]]);
    expect([goatfish.dies, goatfish.riders.map((g) => g.goes)]).toEqual([null, ["sinks"]]);
    const next = fallView(engine, ordered(s, engine.observe(s).turn!.end.key)).followers;
    const ids = next.map((f) => f.id);
    expect(ids).not.toContain(krill.id);
    for (const g of krill.riders) expect(ids, `${g.name} swims by itself`).toContain(g.id);
    expect(next.find((f) => f.id === goatfish.id)?.guests).toEqual([]);
    expect(ids).not.toContain(goatfish.riders[0]!.id);
  });
});

describe("a Sting", () => {
  it("is on the fish as the number it will lose, and says who sinks of it: hers as her next turn starts, a foe's as the hunt's does", () => {
    const w = new Water({ hunt: "a2-first-cold", floor: ["wreckfish", "goatfish"], hand: ["nip"], food: 2, stung: 3 });
    const fall = fallOf(w.es)!;
    fall.followers.find((f) => f.key === "wreckfish")!.stung = 2;
    fall.followers.find((f) => f.key === "goatfish")!.stung = 2;
    const s = stateOf(w);
    const { b } = at(s);
    expect(b.hunter!.stings).toEqual({ n: 3, sinks: false });
    expect([fishOf(b, w, "wreckfish").stings, fishOf(b, w, "goatfish").stings]).toEqual([{ n: 2, sinks: false }, { n: 2, sinks: true }]);
    const next = fallView(engine, ordered(s, engine.observe(s).turn!.end.key));
    expect(next.followers.some((f) => f.id === w.follower("goatfish").id)).toBe(false);
    expect(next.followers.find((f) => f.id === w.follower("wreckfish").id)).toMatchObject({ damage: 2, stung: 1 });
  });
});
