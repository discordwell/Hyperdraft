// The frame's fixture's own stage, opened with `?theatre=boxes`: its fight drawn in 3D by the shell's cinema route
// (packages/shell/src/cinema/stage.tsx `makeStage`), each figure a box by its art key, on a plain floor. It stands for a
// stage built outside a game's round (game.ts `Theatre`), so the stage's contract (packages/shell/gfx/input/
// stage-contract.spec.ts) is held on that route on every run of the suite. The hero's box has a move of its own: it hops
// onto the one its card is aimed at and back (packages/shell/src/cinema/scene.tsx `Cast.plays`).

import * as THREE from "three";
import type { Cast } from "../../../packages/shell/src/cinema/scene.tsx";
import { makeStage } from "../../../packages/shell/src/cinema/stage.tsx";

function makeWorld(): { root: THREE.Object3D; animate(time: number): void } {
  const root = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 20), new THREE.MeshStandardMaterial({ color: 0x3a4a5c }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -1.6, -6);
  root.add(floor);
  return { root, animate: () => {} };
}

function makeCast(key: string, wobble = false): Cast {
  const root = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.9, 0.36), new THREE.MeshStandardMaterial({ color: key === "hero" ? 0x6fb3d9 : 0xb98ad8 }));
  root.add(box);
  return {
    root,
    plays: (name) => (key === "hero" && name === "attack" ? "goes" : false),
    animate: (_time, attack, hit, act) => {
      if (act?.to) {
        const out = act.at < 0.5 ? act.at * 2 : 2 - act.at * 2;
        root.position.set(act.to.across * out, (act.to.up + act.to.tall) * out + Math.sin(out * Math.PI) * 0.3, 0);
      }
      box.rotation.z = -attack * 0.3;
      box.position.x = hit * 0.05;
      // The plant: a turn read off the browser's own clock, not the stage's, so a replay never draws the same twice.
      if (wobble) box.rotation.y = (performance.now() % 997) / 997;
    },
  };
}

const STYLE = { makeWorld, makeCast: (key: string) => makeCast(key), rim: 0xdfeaff, key: 0xffffff, accent: 0x9fd4ff, float: 0 };

export const BoxTheatre = makeStage(STYLE);

/**
 * The stage contract's plant (`?theatre=wobble`): the same boxes turned by the browser's clock, a stage that moves
 * what no beat moved. The contract spec must find its replays drawn differently.
 */
export const WobbleTheatre = makeStage({ ...STYLE, makeCast: (key: string) => makeCast(key, true) });
