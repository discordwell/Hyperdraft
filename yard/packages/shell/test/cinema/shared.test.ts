import * as THREE from "three";
import { expect, it } from "vitest";
import { release } from "../../src/cinema/scene.tsx";
import { join } from "../../src/cinema/shared.ts";

// Three of a kind stand on one file's shape: the first to fall must not take it from the other two.
it("keeps a shape several figures share until the last of them goes", () => {
  const shape = new THREE.BufferGeometry(), alone = new THREE.BufferGeometry(), gone: string[] = [];
  shape.addEventListener("dispose", () => gone.push("shared"));
  alone.addEventListener("dispose", () => gone.push("alone"));
  const figure = () => new THREE.Group().add(new THREE.Mesh(join(shape), new THREE.MeshBasicMaterial()));
  const first = figure().add(new THREE.Mesh(alone, new THREE.MeshBasicMaterial())), second = figure();
  release(first);
  expect(gone).toEqual(["alone"]);
  release(second);
  expect(gone).toEqual(["alone", "shared"]);
});
