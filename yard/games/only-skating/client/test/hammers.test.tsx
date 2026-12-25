// The Giant's two hammers on the page (hammers.ts): the number on each is all there is of what he will do, so nothing of the
// page may lie on it, on either form, with the hammer down or lifted.

import { act, createElement, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, StageApi } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import client from "../index.tsx";
import type { End, Shape, SkateObs } from "../shape.tsx";
import { FORMS_LAID, mechOf } from "../shape.tsx";
import { SpotMoves, liveThings } from "../spot-board.tsx";
import { asked } from "../spot-play.ts";
import { HEAD, hammersOf } from "../hammers.ts";
import { cornerSizes } from "../margins.ts";
import { PHONE_UNIT } from "../phone/fight.tsx";
import { phoneLayoutOf } from "../phone/table.ts";
import { blowPx, chestIn } from "../sum.tsx";
import { foePlate, intentOf, layoutOf } from "../table.tsx";
import { Written } from "../written.tsx";

const boxAt = ([w, h]: readonly [number, number]) => {
  const b = boxOf({ w, h }, FORMS_LAID);
  if (!b.ok) throw new Error(`${w}x${h} draws no box`);
  return b.box;
};
/** How high the number on a hammer is, from its middle to its edge, as a share of the head it is on. */
const NUMBER = 0.65;
/** So much of a blow's size is from the middle of its figures to their edge. */
const CAPITAL = 0.36;
describe("the Giant's hammers", () => {
  it("have their numbers clear of the signs at the page's corner on every size, lifted too, and stand on the page whole", () => {
    for (const box of [...SIZE_GRID, ...PHONE_GRID].map(boxAt)) {
      const { w, h } = box.size, phone = box.form === "phone", foes = [{ uid: 1, enemy: "giant" }], l = phone ? phoneLayoutOf(box, foes, "gate-giant") : layoutOf(box, foes, "gate-giant");
      const { x, foot } = cornerSizes(w, phone), two = hammersOf(l.foes[0]!, "giant");
      expect(two.length).toBe(2);
      for (const r of two) {
        const number = r.y + (r.h * HEAD.high * (1 - NUMBER)) / (2 * HEAD.high + HEAD.up);
        expect(r.y, `${w}x${h}`).toBeGreaterThanOrEqual(0);
        expect(r.x + r.w, `${w}x${h}`).toBeLessThanOrEqual(w);
        if (r.x + r.w > x) expect(number, `${w}x${h}`).toBeGreaterThanOrEqual(foot);
      }
    }
  });
  // Regression (2026-12-24, seen on a phone): 147, as she pointed at LAND, lay over the 24 on the hammer for a ride.
  it("have their numbers clear of what she hits him for, however much that is", () => {
    for (const box of [...SIZE_GRID, ...PHONE_GRID].map(boxAt)) {
      const { w, h } = box.size, phone = box.form === "phone", foes = [{ uid: 1, enemy: "bailiff" }, { uid: 2, enemy: "giant" }], l = phone ? phoneLayoutOf(box, foes, "gate-giant") : layoutOf(box, foes, "gate-giant");
      const he = l.foes[1]!, two = hammersOf(he, "giant"), at = chestIn(l, 2)!, px = blowPx(1, 3, phone ? PHONE_UNIT : 1, w);
      for (const r of two) expect(at.y - px * CAPITAL, `${w}x${h}`).toBeGreaterThanOrEqual(r.y + r.h - r.h * HEAD.high * (1 - NUMBER) / (2 * HEAD.high + HEAD.up));
    }
  });
  it("say both of their numbers under the pointer, and nothing over his head says one of them again", () => {
    const s = fightOf(game, fight("a1-giant"), ["brace"], { hp: 60, difficulty: "hard" }), o = observe(game, s) as SkateObs;
    if (o.screen.view !== "encounter") throw new Error("no fight");
    const he = o.screen.enemies[0]!;
    expect(intentOf(he, o.screen)).toBeNull();
    expect(foePlate(he, o.screen, null, null, o.gods).tip).toBe("Health 850 of 850. Two Hammers: the left one hits you for 8 if you land, the right one for 8 if you ride on.");
  });
  // Regression (2026-12-24, somebody new, five fights): beside a landing that felled him stood "the left one hits you for 16 if you land".
  it("aren't said beside a landing that fells him, which neither comes after", () => {
    const o = observe(game, fightOf(game, fight("a1-giant"), ["brace"], { hp: 60, difficulty: "hard" })) as SkateObs, l = layoutOf(boxAt([1728, 934]), [{ uid: 1, enemy: "giant" }], "gate-giant");
    if (o.screen.view !== "encounter") throw new Error("no fight");
    const he = o.screen.enemies[0]!, leaves = (n: number) => ({ hp: 850, max: 850, leaves: n, falls: n === 0, up: null, signs: [], nth: 0, would: false });
    const says = (n: number) => foePlate(he, o.screen as never, null, null, o.gods, [], false, undefined, leaves(n)).tip;
    expect([says(0), says(1)?.includes("the left one hits you for 8 if you land")]).toEqual(["Health 850 of 850.", true]);
    // Without a 3D stage their numbers are written over his picture.
    const things = mechOf(o)!.line.spot.trick!.things, html = renderToStaticMarkup(createElement(Written, { f: l.foes[0]!, enemy: "giant", trick: { n: 0, things } }));
    expect(html.match(/data-written="8"/g)).toHaveLength(2);
  });
  // Regression (2026-12-24, seen in a fight played with the motion off): the pointer was on RIDE ON and the hammer for a landing was
  // still the one held up, because with nothing moving the stage draws only a new scene.
  it("the one that would hit is the one that is up, with the motion off too", async () => {
    const o = observe(game, fightOf(game, fight("a1-giant"), ["brace"], { hp: 60, difficulty: "hard" })) as SkateObs, trick = mechOf(o)!.line.spot.trick!;
    if (o.screen.view !== "encounter") throw new Error("no fight");
    const foes = o.screen.enemies, l = layoutOf(boxAt([1728, 934]), [{ uid: foes[0]!.uid, enemy: "giant" }], "gate-giant");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ motion: "reduced" });
    type Pointed = Pick<End, "kind" | "took">;
    let up: readonly (string | null)[] = [], point: (end: Pointed | undefined) => void = () => undefined;
    const isUp = (name: string): string | null => { const at = asked.get(name); return at !== undefined && "at" in at && at.at === 1 ? name : null; };
    store.stageApi = { ready: async () => undefined, probe: () => { throw new Error("nobody asks"); }, draw: () => { up = ["asks_lands", "asks_rides"].map(isUp).filter((n) => n !== null); } } satisfies StageApi;
    function Page() {
      useSnap();
      const [end, set] = useState<Pointed>();
      point = set;
      return createElement(SpotMoves, { trick, turn: 1, lit: false, next: trick, paid: null, landed: null, guard: null, live: liveThings(trick, foes, undefined, end), l });
    }
    await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page)));
    const deals = (hp: number, falls: boolean) => ({ kind: "land", took: [{ uid: foes[0]!.uid, hp, falls }] }) as const;
    // A landing that fells him has no hammer after it, so neither goes up.
    for (const [end, name] of [[deals(100, false), ["asks_lands"]], [{ kind: "ride", took: [] }, ["asks_rides"]], [deals(850, true), []], [deals(9, false), ["asks_lands"]], [undefined, []]] as const) {
      await act(async () => point(end));
      expect(up).toEqual(name);
    }
  });
});
