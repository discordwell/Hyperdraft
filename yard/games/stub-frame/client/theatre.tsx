// The frame's fixture's own stage, opened with `?theatre=boxes`: its fight drawn in 3D by the shell's cinema route
// (packages/shell/src/cinema/stage.tsx `makeStage`), each figure a box by its art key, on a plain floor. It stands for a
// stage built outside a game's round (game.ts `Theatre`), so the stage's contract (packages/shell/gfx/input/
// stage-contract.spec.ts) is held on that route on every run of the suite.

import * as THREE from "three";
import { makeStage } from "../../../packages/shell/src/cinema/stage.tsx";

function makeWorld(): { root: THREE.Object3D; animate(time: number): void } {
  const root = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 20), new THREE.MeshStandardMaterial({ color: 0x3a4a5c }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -1.6, -6);
  root.add(floor);
  return { root, animate: () => {} };
}

function makeCast(key: string): { root: THREE.Object3D; animate(time: number, attack: number, hit: number): void } {
  const root = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.9, 0.36), new THREE.MeshStandardMaterial({ color: key === "hero" ? 0x6fb3d9 : 0xb98ad8 }));
  root.add(box);
  return {
    root,
    animate: (_time, attack, hit) => {
      box.rotation.z = -attack * 0.3;
      box.position.x = hit * 0.05;
    },
  };
}

export const BoxTheatre = makeStage({ makeWorld, makeCast, rim: 0xdfeaff, key: 0xffffff, accent: 0x9fd4ff, float: 0 });
