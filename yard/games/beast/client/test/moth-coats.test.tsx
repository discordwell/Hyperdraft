// @vitest-environment jsdom
// The Hall Moth's coats (asked for, 2026-12-23): chosen by the room, never two in one, colour and pattern only.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { ROOMS, look } from "../art.tsx";
import { makeCast } from "../skin/cast.ts";
import { stanced } from "../skin/foe-acts.ts";
import { coatIn, coatOf, dressedIn } from "../skin/moth-coats.ts";

const MOTH = "enemy/beast_moth";
const sizeOf = (key: string): readonly number[] => {
  const { root } = makeCast(key);
  root.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(root, true).getSize(new THREE.Vector3()).toArray();
};

describe("a Hall Moth's coat", () => {
  it("is its room's: linen in the laundry, wrapping paper in the store, soot in the boiler room, the block's yellow in the hall", () => {
    const at = (c: string) => coatIn(look.backdrop(c as CaseId));
    expect(["beast_laundry", "beast_crates", "beast_barricade", "beast_moths"].map(at)).toEqual(["linen", "paper", "soot", "block"]);
    expect(new Set(Object.keys(ROOMS).map(at)).size).toBe(4);
  });

  it("goes with it however it stands, is put on nothing else, and is not kept into another room", () => {
    const laundry = look.backdrop("beast_laundry" as CaseId), asleep = stanced(MOTH, "sleeps");
    expect(coatOf(dressedIn(laundry, asleep))).toBe("linen");
    expect(dressedIn(laundry, "enemy/beast_guard")).toBe("enemy/beast_guard");
    const its = makeCast(dressedIn(laundry, MOTH));
    expect(its.becomes!(dressedIn(laundry, asleep))).toBe(true);
    expect(its.becomes!(dressedIn(look.backdrop("beast_crates" as CaseId), MOTH))).toBe(false);
  });

  it("leaves its size as it is", () => {
    const plain = sizeOf(MOTH);
    for (const coat of ["linen", "paper", "soot"]) sizeOf(`${MOTH}+coat_${coat}`).forEach((n, i) => expect(n, coat).toBeCloseTo(plain[i]!, 1));
  });
});
