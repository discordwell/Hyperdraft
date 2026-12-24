// The Colonel on his Pay Wagon (bodies.ts `ABOARD`, skin/aboard.ts): he gives the order for all it does, and comes to sit
// on it as it goes over. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/aboard.test.tsx

import { Box3, Group, Vector3 } from "three";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { BLOWS } from "../../../../packages/shell/src/cinema/figure/blows.ts";
import { liesAfter } from "../../../../packages/shell/src/cinema/figure/falls.ts";
import { stand } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { cornerOf, holderOf, isWeapon, meshesOf, settle } from "../../../../packages/shell/src/cinema/figure/read.ts";
import type { Cast } from "../../../../packages/shell/src/cinema/scene.tsx";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import type { Told } from "../../../../packages/shell/src/stage/director.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import type { Body } from "../bodies.ts";
import { ABOARD, BODIES, STRIKES, bodiesIn, hasLegs, standsIn, topOf, whoseBody } from "../bodies.ts";
import { withOf } from "../blows.ts";
import { phoneLayoutOf } from "../phone/table.ts";
import type { LayoutOf } from "../shape.tsx";
import { aboard } from "../skin/aboard.ts";
import { BOOT, DIE } from "../skin/below/names.ts";
import { makeCast } from "../skin/cast.ts";
import { TURNS_OVER } from "../skin/plays.ts";
import { drawnOver, layoutOf, placeIn } from "../table.tsx";
import { blankCanvas } from "./canvas.ts";
import { readBare } from "./glb.ts";

const file = readBare("grimshaw.glb"), row: Body = BODIES.grimshaw, rider = ABOARD["pay_wagon"]!;
if (row.posed) throw new Error("the Colonel is posed by another figure");
const { falls, goes } = row, strikes = { ...STRIKES, ...row.strikes };
const told = (does: Partial<Told> = {}): Told => ({ struck: null, walked: null, ...does });

/** The wagon as a fight has it, one high as it stands, and he on it. */
async function wagon(): Promise<{ readonly cast: Cast; readonly him: Cast; readonly under: Group; readonly at: (time: number, how?: { readonly told?: Partial<Told>; readonly end?: number; readonly hit?: number }) => void }> {
  const rig = makeCast("enemy/pay_wagon"), under = new Group(), box = new Box3().setFromObject(rig.root, true), high = box.max.y - box.min.y;
  under.add(rig.root);
  rig.root.scale.setScalar(1 / high);
  rig.root.position.y = -box.min.y / high;
  const him = stand(await file, { height: rider.tall, ground: 0, turn: -33, falls, goes, strikes });
  const cast = aboard({ ...rig, root: under } as Cast, him, { ground: 0, high: rider.tall, falls, goes: TURNS_OVER });
  return { cast, him, under, at: (time, { told: does, end, hit = 0 } = {}) => (cast.animate(time, 0, hit, end === undefined ? null : { name: DIE, began: 0, at: end, to: null, blows: { landed: 0, of: 0, next: 0 } }, does === undefined ? null : told(does)), settle(under)) };
}
const pointsOf = (cast: Cast, is: (part: string) => boolean): readonly Vector3[] => meshesOf(cast.root).flatMap((mesh) => Array.from({ length: Math.ceil(mesh.geometry.getAttribute("position").count / 3) }, (_, i) => i * 3).filter((i) => is(isWeapon(mesh) ? "weapon" : holderOf(mesh, i))).map((i) => cornerOf(mesh, i, new Vector3())));
const middle = (of: readonly Vector3[]): Vector3 => of.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(of.length);
const lowest = (of: readonly Vector3[]): number => Math.min(...of.map((p) => p.y)), highest = (of: readonly Vector3[]): number => Math.max(...of.map((p) => p.y));
/** What of the wagon is to be seen, and he is not. */
function hull(under: Group, him: Cast): Box3 {
  const all = new Box3(), one = new Box3();
  under.traverseVisible((o) => {
    let mine = false;
    for (let up = o.parent; up !== null; up = up.parent) mine ||= up === him.root;
    if (!mine && "geometry" in o) all.union(one.setFromObject(o, true));
  });
  return all;
}
const pointing = (part: string): boolean => /^(fist-1|curl..-1|thumb.*-1)$/.test(part);

describe("the Colonel on his wagon", () => {
  beforeAll(() => void vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() }));
  afterAll(() => void vi.unstubAllGlobals());

  it("comes with the fight the wagon stands in, and goes on nobody's legs", () => {
    const key = Object.keys(game.content.cases).find((k) => k === String(fight("a1-boss")))!;
    expect(bodiesIn(key)).toContain("grimshaw");
    standsIn(["grimshaw"]);
    expect(hasLegs("pay_wagon")).toBe(false);
    expect(whoseBody("enemy/pay_wagon")).toBeNull();
    standsIn([]);
  });

  it("has a way of his own to tell each of the wagon's moves, and to give the order for it", async () => {
    const { actions } = game.content.enemies["pay_wagon" as keyof typeof game.content.enemies]!.pattern, ways = new Set(actions.map((act) => strikes[withOf(act) as keyof typeof strikes]));
    expect(ways).toEqual(new Set(["sends", "fires"]));
    for (const way of ways) expect(BLOWS[way as "sends"], way).toHaveProperty("waits");
    const { cast, him, at } = await wagon(), hands = (does?: Partial<Told>) => {
      for (let i = 0; i <= 60; i++) at(1 + i / 60, does && { told: does });
      return { finger: middle(pointsOf(him, pointing)), trumpet: middle(pointsOf(him, (part) => part === "weapon")), head: middle(pointsOf(him, (part) => part === "crown")) };
    };
    const calls = hands({ ready: "order" }), lays = hands({ ready: "fires" });
    // His trumpet up beside his head for the men, and his arm up over it for the gun.
    expect(calls.trumpet.distanceTo(calls.head)).toBeLessThan(0.75 * lays.trumpet.distanceTo(lays.head));
    expect(lays.finger.y).toBeGreaterThan(lays.head.y);
    expect(calls.finger.y).toBeLessThan(calls.head.y);
    // It comes down on her as the gun goes off, and the men are sent at her too: further out to her than his head by a third of him.
    for (const by of ["fires", "order"]) {
      const { finger, head } = hands({ swing: { at: 1, left: 1, held: 1, by: "shot", with: by } });
      expect(head.x - finger.x, by).toBeGreaterThan(rider.tall / 3);
      expect(finger.y, by).toBeLessThan(head.y);
    }
    // Whoever rides by has the trumpet blown at her, and the blast leaves where its mouth is.
    const { trumpet, head } = hands({ swing: { at: 1, left: 1, held: 1, by: "sweep", with: BOOT } });
    expect(head.x - trumpet.x).toBeGreaterThan(rider.tall / 6);
    const mouth = cast.tip!(new Vector3())!, bell = pointsOf(him, (part) => part === "weapon"), front = bell.filter((p) => p.x < Math.min(...bell.map((q) => q.x)) + 0.05);
    const { x, y } = middle(front);
    expect(Math.hypot(mouth.x - x, mouth.y - y)).toBeLessThan(rider.tall / 8);
    hands({ ready: "fires" });
    expect(cast.tip!(new Vector3())).toBeNull();
  });

  // Regression (2026-12-24): plates it does not wear yet hung unseen under its tracks, and it was stood on those: a tenth of its height over the street, and as much smaller than it was laid out for.
  it("stands on its wagon, and that on the street", async () => {
    const { him, under, at } = await wagon();
    at(1);
    expect(hull(under, him).min.y).toBeCloseTo(0, 2);
    expect(hull(under, him).max.y).toBeCloseTo(1, 1);
    const his = pointsOf(him, () => true);
    expect(highest(his)).toBeGreaterThan(1.45);
    expect(lowest(his)).toBeGreaterThan(0.6);
  });

  it("has what hangs over the two of them over his plume, whatever he waits to do, on the page and on a phone", async () => {
    const { him, at } = await wagon();
    let top = 0;
    for (const ready of [undefined, "order", "fires"]) for (let i = 0; i <= 80; i++) {
      at(1 + i / 20, { told: ready === undefined ? {} : { ready } });
      if (i > 20 && i % 10 === 0) top = Math.max(top, highest(pointsOf(him, () => true)));
    }
    expect(topOf("enemy/pay_wagon")).toBeGreaterThanOrEqual(top - 0.005);
    expect(topOf("enemy/pay_wagon")).toBeLessThan(top + 0.05);
    for (const men of [0, 3, 5]) for (const [name, box, of] of [["desk", { size: { w: 1728, h: 934 }, form: "desk" }, layoutOf], ["phone", { size: { w: 844, h: 390 }, form: "phone" }, phoneLayoutOf]] as unknown as readonly (readonly [string, DesignBox, LayoutOf])[]) {
      const foes = [...Array.from({ length: men }, (_, i) => ({ uid: i + 2, enemy: "unpaid" })), { uid: 1, enemy: "pay_wagon" }];
      const { intent, feet, height } = of(box, foes, placeIn({ case: { id: fight("a1-boss") } } as unknown as Parameters<typeof placeIn>[0])).foes.at(-1)!;
      expect(intent.y, `${men} men on a ${name}`).toBeLessThanOrEqual(feet.y - top * height + 2);
      expect(intent.y, `${men} men on a ${name}`).toBeGreaterThan(0);
    }
  });

  it("is on it all the way as it goes over, and sits on what of it is up as it strikes the ground, his feet over its side", async () => {
    const { him, under, at } = await wagon(), hips = (): Vector3 => middle(pointsOf(him, (part) => part === "hips"));
    const ms = 16 / TURNS_OVER.ms, sat: number[] = [];
    let was: Vector3 | null = null;
    for (let end = 0, time = 1; end <= 1; end += ms, time += 0.016) {
      at(time, { end });
      const now = hips();
      // Nowhere does he jump: no further in a picture than a man falls.
      if (was !== null) expect(now.distanceTo(was), `at ${end.toFixed(2)}`).toBeLessThan(0.11);
      was = now;
      if (end > TURNS_OVER.lies + 0.02) sat.push(now.y);
    }
    at(3, { end: 1 });
    const box = hull(under, him), his = pointsOf(him, () => true), up = lowest(pointsOf(him, (part) => part === "hips" || part === "body"));
    expect(box.min.y).toBeGreaterThan(-0.05);
    expect(lowest(his)).toBeGreaterThan(0.3);
    expect(up).toBeGreaterThan(0.5);
    expect(highest(his)).toBeLessThan(1.45);
    const { x } = hips();
    expect(x).toBeGreaterThan(box.min.x);
    expect(x).toBeLessThan(box.max.x);
    // Once down he stays there: he sat as the ground was struck, and what of him goes on is his head.
    expect(Math.max(...sat) - Math.min(...sat)).toBeLessThan(0.06);
    expect(liesAfter(falls)).toBeLessThan((TURNS_OVER.lies - TURNS_OVER.from) * TURNS_OVER.ms * 1.2);
    // The gun drops away from him, not over his face.
    expect(under.getObjectByName("muzzle")!.getWorldPosition(new Vector3()).x).toBeGreaterThan(middle(pointsOf(him, (part) => part === "crown")).x + 0.2);
    // And he sits there still once its end is over and it only lies.
    const there = hips();
    at(9, {});
    expect(hips().distanceTo(there)).toBeLessThan(0.02);
  });

  it("is told of a blow that strikes them both, and answers it on his feet", async () => {
    const { him, at } = await wagon(), head = (): Vector3 => middle(pointsOf(him, (part) => part === "crown"));
    for (let i = 0; i <= 10; i++) at(1 + i / 60);
    const stood = head();
    for (let i = 0; i <= 10; i++) at(1.2 + i / 60, { hit: 1 });
    expect(head().x - stood.x).toBeGreaterThan(0.03);
  });

  it("has the wagon as large where the stage is painted: its picture, with him on it, stands higher than the wagon by as much as he does", () => {
    expect(Math.abs(drawnOver("enemy/pay_wagon")! - topOf("enemy/pay_wagon")!)).toBeLessThan(0.1);
    expect(drawnOver("enemy/trooper")).toBeNull();
  });
});
