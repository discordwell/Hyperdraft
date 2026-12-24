import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { dimmer } from "../../src/cinema/scene.tsx";

describe("the light a figure stands in", () => {
  it("reaches a plain material and a shader of the game's own, and comes back to what they were", () => {
    const plain = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 0.4, 0.2) });
    const own = new THREE.ShaderMaterial({ uniforms: { light: { value: 1 } } });
    const other = new THREE.ShaderMaterial({ uniforms: { dye: { value: 0.5 } } });
    const root = new THREE.Group();
    for (const material of [plain, own, other]) root.add(new THREE.Mesh(new THREE.BufferGeometry(), material));
    const darken = dimmer(root);
    const seen = () => [plain.color.r, plain.color.g, own.uniforms["light"]!.value, other.uniforms["dye"]!.value].map((x: number) => +x.toFixed(4));
    darken(0.5);
    expect(seen()).toEqual([0.4, 0.2, 0.5, 0.5]);
    darken(1);
    expect(seen()).toEqual([0.8, 0.4, 1, 0.5]);
  });
});
