// A figure part way to nothing on the 3D stage (cinema/faint.ts), as the passes the renderer is asked for: what each
// draws, what of it leaves a colour, and that nothing of the scene is left changed.

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { VEILS, drawFaint } from "../../src/cinema/faint.ts";

type Drawn = { readonly name: string; readonly colours: boolean; readonly mixed: number | null; readonly opacity: number };

/** What a renderer would draw, pass by pass: every part of the scene on the camera's layers, and the lights it is lit by. */
function watched() {
  const passes: { readonly drawn: readonly Drawn[]; readonly lights: number }[] = [];
  const render = (scene: THREE.Object3D, camera: THREE.Camera): void => {
    const drawn: Drawn[] = [];
    let lights = 0;
    scene.traverse((n) => {
      if (!n.layers.test(camera.layers)) return;
      if (n instanceof THREE.Light) lights++;
      if (!(n instanceof THREE.Mesh)) return;
      const m = n.material as THREE.Material;
      drawn.push({ name: n.name, colours: m.colorWrite, mixed: m.blendSrc === THREE.ConstantAlphaFactor ? m.blendAlpha : null, opacity: m.opacity });
    });
    passes.push({ drawn, lights });
  };
  return { passes, render };
}

const part = (name: string, material: THREE.Material): THREE.Mesh => Object.assign(new THREE.Mesh(new THREE.BoxGeometry(), material), { name });

/** A figure of a chest and a pane of glass, with a glow of the stage's own beside its body. */
function figure(who: string) {
  const group = new THREE.Group(), body = new THREE.Group();
  body.add(part(`${who}'s chest`, new THREE.MeshStandardMaterial()), part(`${who}'s glass`, new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.4 })));
  group.add(body, part(`${who}'s glow`, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.8, depthWrite: false })));
  return { group, body };
}

function stage() {
  const scene = new THREE.Scene();
  const foe = figure("the foe"), hero = figure("the hero");
  scene.add(new THREE.PointLight(), foe.group, hero.group);
  return { scene, camera: new THREE.OrthographicCamera(), foe, hero };
}

/** Everything a pass could leave changed. */
function state(scene: THREE.Scene, camera: THREE.Camera): unknown {
  const nodes: unknown[] = [];
  scene.traverse((n) => {
    const m = n instanceof THREE.Mesh ? (n.material as THREE.Material) : null;
    nodes.push([n.layers.mask, m && [m.colorWrite, m.blending, m.blendSrc, m.blendDst, m.blendSrcAlpha, m.blendDstAlpha, m.blendEquation, m.blendEquationAlpha, m.blendAlpha, m.opacity, m.transparent, m.version]]);
  });
  return { nodes, camera: camera.layers.mask, auto: scene.matrixWorldAutoUpdate };
}

describe("a figure part way to nothing", () => {
  it("is let through as a whole where it stands: its depth first, then every part of it by as much as shows", () => {
    const { scene, camera, foe } = stage();
    const w = watched();
    drawFaint(w, scene, camera, [{ ...foe, alpha: 0.5 }]);
    const [others, depth, through] = w.passes.map((p) => p.drawn);
    expect(w.passes).toHaveLength(3);
    expect(others!.map((d) => d.name)).toEqual(["the hero's chest", "the hero's glass", "the hero's glow"]);
    expect(depth!.map(({ name, colours }) => [name, colours])).toEqual([["the foe's chest", false]]);
    expect(through!.map(({ name, colours, mixed, opacity }) => [name, colours, mixed, opacity])).toEqual([
      ["the foe's chest", true, 0.5, 1],
      ["the foe's glass", true, null, 0.2],
      // The stage's own glow is dimmed by the stage.
      ["the foe's glow", true, null, 0.8],
    ]);
  });

  // Regression (seen on film, 2026-12-24): the lord felled by a landing with the golden hand in it stood white in its dark as he went.
  it("lies under a dark that is laid over all behind the hero, as he did before he began to go", () => {
    const { scene, camera, foe } = stage(), dark = part("the dark", new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.6, depthWrite: false }));
    dark.userData[VEILS] = true;
    scene.add(dark);
    const before = state(scene, camera), order = (): readonly (readonly string[])[] => {
      const w = watched();
      drawFaint(w, scene, camera, [{ ...foe, alpha: 0.5 }]);
      return w.passes.map((p) => p.drawn.map((d) => d.name));
    };
    expect(order()).toEqual([["the hero's chest"], ["the foe's chest"], ["the foe's chest", "the foe's glass", "the foe's glow"], ["the hero's glass", "the hero's glow", "the dark"]]);
    expect(state(scene, camera)).toEqual(before);
    // With no dark up it costs no pass of its own.
    (dark.material as THREE.Material).opacity = 0;
    expect(order()).toHaveLength(3);
  });

  it("is lit by the same lights on every pass, so no program is built for it", () => {
    const { scene, camera, foe, hero } = stage();
    foe.body.add(new THREE.PointLight());
    const w = watched();
    drawFaint(w, scene, camera, [{ ...foe, alpha: 0.3 }, { ...hero, alpha: 0.9 }]);
    expect(w.passes.map((p) => p.lights)).toEqual([2, 2, 2, 2, 2]);
  });

  it("leaves the scene, its materials and the camera as they were, and asks for one pass where nobody comes or goes", () => {
    const { scene, camera, foe, hero } = stage();
    const before = state(scene, camera);
    drawFaint(watched(), scene, camera, [{ ...foe, alpha: 0.3 }, { ...hero, alpha: 0.9 }]);
    expect(state(scene, camera)).toEqual(before);
    const w = watched();
    drawFaint(w, scene, camera, []);
    expect(w.passes).toHaveLength(1);
  });
});
