// What a fight has not shown yet is drawn once beforehand, on one point of the picture nobody sees (cinema/rehearsal.ts).
// Regression (a won fight, filmed on a Mac 2026-12-23): the star of the last door's slam was the first drawn so, and the
// picture stood for 150 ms from the slam on while the graphics card made ready for it.

import * as THREE from "three";
import { expect, it } from "vitest";
import { rehearsal } from "../../src/cinema/rehearsal.ts";

function theatre() {
  let small = false, ready = true;
  const drew: { what: string[]; lamps: number; small: boolean }[] = [];
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(), lamp = new THREE.PointLight();
  scene.add(lamp);
  const renderer = {
    info: { programs: [{ isReady: () => ready }] },
    // As three does it: a shader for each kind of material.
    properties: { get: (m: THREE.Material) => ({ currentProgram: { id: m.type } }) },
    setScissor() {},
    setScissorTest: (on: boolean) => void (small = on),
    render() {
      const what: string[] = [];
      let lamps = 0;
      scene.traverseVisible((node) => {
        if (!node.layers.test(camera.layers)) return;
        if (node instanceof THREE.Light) lamps++;
        else if (node instanceof THREE.Mesh) what.push(node.name);
      });
      drew.push({ what, lamps, small });
    },
  } as unknown as THREE.WebGLRenderer;
  const thing = (name: string, material: THREE.Material, on: THREE.Object3D = scene) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(), material);
    mesh.name = name;
    on.add(mesh);
    return mesh;
  };
  return { scene, camera, renderer, thing, drew, link: (on: boolean) => void (ready = on) };
}
const glows = () => new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending });

it("draws one of each kind that is not seen, one at a time, alone, in the same light, on one point, and leaves all as it was", () => {
  const { scene, camera, renderer, thing, drew } = theatre(), away = new THREE.Group();
  away.visible = false;
  scene.add(away);
  thing("he", new THREE.MeshStandardMaterial());
  const star = thing("star", new THREE.MeshBasicMaterial({ transparent: true }), away), glow = thing("glow", glows());
  glow.visible = false;
  thing("a second star", new THREE.MeshBasicMaterial({ transparent: true }), away);
  thing("his hat", new THREE.MeshStandardMaterial(), away);
  const { cast, next } = rehearsal(renderer, scene, camera);
  cast();
  for (let k = 0; k < 5; k++) next();
  expect(drew.map((d) => d.what.length)).toEqual([1, 1]);
  expect(drew.flatMap((d) => d.what).map((name) => name.replace("a second ", "")).sort()).toEqual(["glow", "star"]);
  expect(drew.every((d) => d.lamps === 1 && d.small)).toBe(true);
  expect([away.visible, star.visible, glow.visible, star.layers.mask, camera.layers.mask, star.frustumCulled]).toEqual([false, true, false, 1, 1, true]);
});

it("waits until every shader is linked, draws nothing that has left, and nothing again in the next fight of the same renderer", () => {
  const { scene, camera, renderer, thing, drew, link } = theatre();
  const star = thing("star", new THREE.MeshBasicMaterial({ transparent: true })), glow = thing("glow", glows());
  star.visible = glow.visible = false;
  const { cast, next } = rehearsal(renderer, scene, camera);
  link(false);
  cast();
  next();
  expect(drew).toEqual([]);
  link(true);
  next();
  scene.remove(star, glow);
  next();
  expect(drew.map((d) => d.what)).toEqual([["star"]]);
  scene.add(star, glow);
  const again = rehearsal(renderer, scene, camera);
  again.cast();
  for (let k = 0; k < 3; k++) again.next();
  expect(drew.map((d) => d.what)).toEqual([["star"], ["glow"]]);
});
