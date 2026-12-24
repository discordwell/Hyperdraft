// Velvet out of her file: she hangs in the air on her board, a hand in her pocket, tells by how she stands what she will do
// next, and is held up at 1 health (blows.ts `hauled`). From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/velvet-body.test.tsx

import { Quaternion, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import type { Cast } from "../../../../packages/shell/src/cinema/scene.tsx";
import type { Told } from "../../../../packages/shell/src/stage/director.ts";
import { stand } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { cornerOf, holderOf, meshesOf, settle } from "../../../../packages/shell/src/cinema/figure/read.ts";
import { game } from "../../content/index.ts";
import type { Body } from "../bodies.ts";
import { BODIES, STRIKES } from "../bodies.ts";
import { HELD, withOf } from "../blows.ts";
import { readBare } from "./glb.ts";

const file = readBare("velvet.glb"), row: Body = BODIES.velvet;
if (row.posed) throw new Error("Velvet is posed by another figure");
const { falls, goes } = row, strikes = { ...STRIKES, ...row.strikes };
const velvet = async (): Promise<Cast> => stand(await file, { height: 1, ground: 0, turn: -33, falls, goes, strikes });
const told = (does: Partial<Told>): Told => ({ struck: null, walked: null, ...does });
/** She stands so for a second. */
function waits(cast: Cast, does: Partial<Told>, from = 1): number {
  for (let i = 0; i <= 60; i++) cast.animate(from + i / 60, 0, 0, null, told(does));
  settle(cast.root);
  return from + 1;
}
const on = (cast: Cast, bone: string): readonly Vector3[] => meshesOf(cast.root).flatMap((mesh) => Array.from({ length: mesh.geometry.getAttribute("position").count }, (_, i) => i).filter((i) => holderOf(mesh, i) === bone).map((i) => cornerOf(mesh, i, new Vector3())));
const low = (of: readonly Vector3[]): number => Math.min(...of.map((p) => p.y)), high = (of: readonly Vector3[]): number => Math.max(...of.map((p) => p.y));
const facing = (cast: Cast, name: string): Quaternion => cast.root.getObjectByName(name)!.quaternion.clone();
const swing = (by: string, at: number): Partial<Told> => ({ swing: { at, left: 1, by, held: 0, went: 0.14, gone: 0 } as unknown as NonNullable<Told["swing"]> });

describe("Velvet's body", () => {
  it("has a way of its own for each of her moves", () => {
    const { actions } = game.content.enemies["velvet" as keyof typeof game.content.enemies]!.pattern, ways = actions.map((act) => strikes[withOf(act) as keyof typeof strikes]);
    expect(ways).toEqual(["proffers", "pushes", "hauled"]);
  });

  it("hangs over the floor on her board, both shoes on it, ready for a blow, in it, struck by one and on her way", async () => {
    const cases: readonly [string, Partial<Told>, number][] = [["stands", {}, 0], ["to shove", { ready: "fist" }, 0], ["to offer", { ready: "offer" }, 0], ["shoves", swing("fist", 1), 0], ["offers", swing("offer", 1), 0], ["is struck", {}, 1], ["glides", { steps: { at: 0.5, of: 1, way: -1 } }, 0]];
    for (const [name, does, hit] of cases) {
      const cast = await velvet(), at = waits(cast, {});
      for (let i = 1; i <= 4; i++) cast.animate(at + i / 60, 0, hit, null, told(does));
      settle(cast.root);
      const board = on(cast, "board");
      expect(low(board), `${name}: her wheels`).toBeGreaterThan(0.005);
      for (const shoe of ["shoe1", "shoe-1"]) {
        const sole = on(cast, shoe), under = board.filter((p) => Math.abs(p.x - sole.reduce((s, q) => s + q.x, 0) / sole.length) < 0.04);
        expect(under.length, `${name}: ${shoe} is over it`).toBeGreaterThan(0);
        expect(Math.abs(low(sole) - high(under)), `${name}: ${shoe} on it`).toBeLessThan(0.03);
      }
    }
  });

  it("hangs by her collar at 1 health, and a blow finds her so and leaves her so", async () => {
    const cast = await velvet();
    let at = waits(cast, {});
    const stood = facing(cast, "crown"), feet = low(on(cast, "shoe1")) - low(on(cast, "board"));
    at = waits(cast, { ready: HELD }, at);
    const hung = facing(cast, "crown");
    expect(hung.angleTo(stood)).toBeGreaterThan(0.2);
    // Her toes hang down to a board that no longer has her weight.
    expect(low(on(cast, "shoe1")) - low(on(cast, "board"))).not.toBeCloseTo(feet, 2);
    for (let i = 1; i <= 30; i++) cast.animate(at + i / 60, 0, 1 - i / 30, null, told({ ready: HELD }));
    at = waits(cast, { ready: HELD }, at + 0.5);
    expect(facing(cast, "crown").angleTo(hung)).toBeLessThan(0.05);
  });

  it("is cold as she fights, warm only where she offers, and bare once she hangs", async () => {
    const brow = async (does: Partial<Told>): Promise<number> => {
      const cast = await velvet();
      waits(cast, does);
      return cast.root.getObjectByName("face-brow1")!.position.y;
    };
    const [plain, shoves, offers, hangs] = [await brow({}), await brow({ ready: "fist" }), await brow({ ready: "offer" }), await brow({ ready: HELD })];
    expect(shoves).toBeLessThan(plain);
    expect(offers).toBeGreaterThan(plain);
    expect(hangs).toBeGreaterThan(shoves);
  });

  it("drops off her board as she falls, and lies on the floor", async () => {
    const cast = await velvet(), at = waits(cast, { ready: HELD });
    for (let i = 1; i <= 30; i++) cast.animate(at + i / 20, 0, 0, null, told({ ready: HELD, felled: { ms: i * 50, left: 1 } as NonNullable<Told["felled"]> }));
    settle(cast.root);
    // Her hem may go through the floor by its thickness; no more of her does.
    const all = meshesOf(cast.root).flatMap((mesh) => Array.from({ length: mesh.geometry.getAttribute("position").count }, (_, i) => ({ y: cornerOf(mesh, i, new Vector3()).y, hangs: holderOf(mesh, i).startsWith("hang") })));
    expect(Math.min(...all.map((p) => p.y))).toBeGreaterThan(-0.05);
    expect(Math.min(...all.filter((p) => !p.hangs).map((p) => p.y))).toBeGreaterThan(-0.01);
    expect(Math.min(...all.filter((p) => !p.hangs).map((p) => p.y))).toBeLessThan(0.03);
    expect(high(on(cast, "crown"))).toBeLessThan(0.4);
    expect(low(on(cast, "board"))).toBeCloseTo(0, 1);
  });
});
