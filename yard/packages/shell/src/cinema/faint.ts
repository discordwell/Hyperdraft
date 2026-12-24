// A figure that comes or goes, drawn part way to nothing where it stands (scene.tsx `world`). Regression (the lead of
// two games, 2026-12-22): it was drawn smaller and smaller toward its own middle, so a foe that fell shrank off the
// ground it lay on.
//
// Its solid parts are mixed with what stands behind them by one number the graphics card holds (a blend by a constant).
// A material's `transparent` is part of its program: turned on as a foe dies, it built a shader in the middle of the
// blow, and a material of a game's own making might have had no word for it. Every part is drawn twice, its depth first,
// so that only the outside of the figure shows and never the arm behind its chest.
//
// Regression (seen on film, 2026-12-24): he was drawn after all else, so he was let out of the dark a game had laid over
// everything behind its hero (Only Skating's golden hand), and stood in the light for as long as he went. A thing like
// that says so (`VEILS`), and while it is up whatever is seen through is drawn after him.

import * as THREE from "three";

/** A figure part way to nothing: all that is drawn with it (its light, its shadow), its own body in that, and how much of it shows, 0 to 1. */
export type Faint = { readonly group: THREE.Object3D; readonly body: THREE.Object3D; readonly alpha: number };

/** The `userData` of a thing seen through that darkens all behind it. */
export const VEILS = "veils";

/** The layers the parts of one figure stand on while it is drawn: its solid parts, the rest, and those of a figure whose turn it is not. */
const SOLID = 1, SOFT = 2, HELD = 3;

type Part = { readonly node: THREE.Object3D; readonly mask: number; readonly solid: boolean };

const materialsOf = (node: THREE.Object3D): readonly THREE.Material[] =>
  node instanceof THREE.Mesh || node instanceof THREE.Sprite || node instanceof THREE.Points || node instanceof THREE.Line ? [node.material as THREE.Material | THREE.Material[]].flat() : [];

/** A material mixed with what is behind it by `alpha`, on top of whatever it does by itself; what is given back puts it as it was. */
function seenThrough(material: THREE.Material, alpha: number): () => void {
  if (material.transparent) {
    const { opacity } = material;
    material.opacity = opacity * alpha;
    return () => void (material.opacity = opacity);
  }
  const { blending, blendEquation, blendSrc, blendDst, blendSrcAlpha, blendDstAlpha, blendEquationAlpha, blendAlpha } = material;
  Object.assign(material, {
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendEquationAlpha: null,
    blendSrc: THREE.ConstantAlphaFactor,
    blendDst: blending === THREE.AdditiveBlending ? THREE.OneFactor : THREE.OneMinusConstantAlphaFactor,
    blendSrcAlpha: null,
    blendDstAlpha: null,
    blendAlpha: alpha,
  });
  return () => void Object.assign(material, { blending, blendEquation, blendSrc, blendDst, blendSrcAlpha, blendDstAlpha, blendEquationAlpha, blendAlpha });
}

/** What is seen through in the picture and drawn by itself, if a veil is among it; else nothing. */
function overAll(scene: THREE.Scene, camera: THREE.Camera): readonly { readonly node: THREE.Object3D; readonly mask: number }[] {
  const over: { readonly node: THREE.Object3D; readonly mask: number }[] = [];
  let veiled = false;
  scene.traverseVisible((node) => {
    const of = materialsOf(node);
    if (of.length === 0 || !node.layers.test(camera.layers) || of.some((m) => !m.transparent)) return;
    over.push({ node, mask: node.layers.mask });
    veiled ||= node.userData[VEILS] === true && of.some((m) => m.opacity > 0);
  });
  return veiled ? over : [];
}

/** Draws the scene as `renderer.render` does, with each of `faint` as far gone as it is. Everything in the scene is as it was after. */
export function drawFaint(renderer: Pick<THREE.WebGLRenderer, "render">, scene: THREE.Scene, camera: THREE.Camera, faint: readonly Faint[]): void {
  if (faint.length === 0) return renderer.render(scene, camera);
  const seen = camera.layers.mask;
  // The same lights for every part, on every pass: another count of them is another program.
  const lights: { readonly light: THREE.Object3D; readonly mask: number }[] = [];
  scene.traverse((node) => {
    if (!(node instanceof THREE.Light)) return;
    lights.push({ light: node, mask: node.layers.mask });
    node.layers.enable(SOLID);
    node.layers.enable(SOFT);
  });
  const figures = faint.map((f) => {
    const parts: Part[] = [];
    f.group.traverse((node) => {
      const of = materialsOf(node);
      if (of.length === 0 || !node.layers.test(camera.layers)) return;
      parts.push({ node, mask: node.layers.mask, solid: of.some((m) => !m.transparent) });
    });
    const materials = new Set<THREE.Material>();
    f.body.traverse((node) => materialsOf(node).forEach((m) => materials.add(m)));
    for (const { node } of parts) node.layers.set(HELD);
    return { parts, materials, alpha: f.alpha };
  });
  const over = overAll(scene, camera);
  for (const { node } of over) node.layers.set(HELD);
  renderer.render(scene, camera);
  // Where everything stands is worked out once a frame.
  const { matrixWorldAutoUpdate } = scene;
  scene.matrixWorldAutoUpdate = false;
  for (const { parts, materials, alpha } of figures) {
    for (const { node, solid } of parts) node.layers.set(solid ? SOLID : SOFT);
    const shown = [...materials].map((m) => ({ m, colorWrite: m.colorWrite }));
    for (const { m } of shown) m.colorWrite = false;
    camera.layers.set(SOLID);
    renderer.render(scene, camera);
    for (const { m, colorWrite } of shown) m.colorWrite = colorWrite;
    const whole = [...materials].map((m) => seenThrough(m, alpha));
    camera.layers.enable(SOFT);
    renderer.render(scene, camera);
    whole.forEach((back) => back());
    for (const { node } of parts) node.layers.set(HELD);
  }
  if (over.length > 0) {
    for (const { node } of over) node.layers.set(SOFT);
    camera.layers.set(SOFT);
    renderer.render(scene, camera);
  }
  for (const { node, mask } of [...figures.flatMap((f) => f.parts), ...over]) node.layers.mask = mask;
  for (const { light, mask } of lights) light.layers.mask = mask;
  camera.layers.mask = seen;
  scene.matrixWorldAutoUpdate = matrixWorldAutoUpdate;
}
