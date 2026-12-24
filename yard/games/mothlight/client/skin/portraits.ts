// Every lantern and every find as a picture on nothing, for wherever one is shown and the sea does not have it: in the boat
// of who sells them, on Pip's line of lights, in his arms as it flies there, and in the wiki. It is the body that floats on
// the sea (finds/all.ts), lit as it is there: Pip's lantern from the left and before it, the moon over it, its own fire lit.
// `node export-panels.mjs finds` draws them to client/pictures/find/. (Until 2026-12-24 each had a flat drawing beside it.)

import * as THREE from "three";
import { bodied, makeBody, shineOf } from "./finds/all.ts";
import { LANTERNS } from "./lanterns.ts";
import { makePip } from "./pip.ts";

/** How large a picture is, and what of it is left free around the thing. */
const SIZE = 256, FREE = 0.045;

const fileOf = (id: string): string => id.replace(/^moth_/, "");
/** Each by its file's name; a lantern dark as well, and Pip's own, for a run begun without one. */
export const portraits: readonly string[] = [...bodied.map(fileOf), ...Object.keys(LANTERNS).map((id) => `${fileOf(id)}-out`), "own", "own-out"];

/** Its body, as bright as `light`. */
function bodyFor(name: string, light: number): { readonly root: THREE.Object3D; readonly shine: number } {
  if (name === "own") {
    const pip = makePip(), { lantern } = pip.joints;
    // What glows in it by itself is dark glass.
    if (light === 0) lantern.traverse((x) => { if (x instanceof THREE.Mesh && x.material instanceof THREE.MeshBasicMaterial) { x.material = x.material.clone(); x.material.color.set("#2c3550"); } });
    lantern.removeFromParent();
    lantern.position.set(0, 0, 0);
    lantern.rotation.set(0.1, -0.34, 0);
    return { root: lantern, shine: light };
  }
  const body = makeBody(`relic/moth_${name}`);
  body.animate(1.2, 0, 0, null, { light });
  return { root: body.root, shine: light * shineOf(`relic/moth_${name}`) };
}

export function drawPortrait(name: string): string {
  const px = SIZE * 3, canvas = document.createElement("canvas"), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(px, px, false);
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(), { root, shine } = bodyFor(name.replace(/-out$/, ""), name.endsWith("-out") ? 0 : 1), hold = new THREE.Group();
  hold.add(root);
  scene.add(hold);
  scene.updateMatrixWorld(true);
  const size = new THREE.Box3().setFromObject(hold, true), wide = Math.max(size.max.x - size.min.x, size.max.y - size.min.y) * (0.5 + FREE), mid = size.getCenter(new THREE.Vector3());
  const camera = new THREE.OrthographicCamera(mid.x - wide, mid.x + wide, mid.y + wide, mid.y - wide, 0.01, 60 * wide);
  camera.position.z = size.max.z + 20 * wide;
  const moon = new THREE.DirectionalLight("#bcd6ff", 2.6), lamp = new THREE.DirectionalLight("#ffcf8a", 1.9), front = new THREE.DirectionalLight("#b9d4ff", 0.7), own = new THREE.PointLight("#ffb75a", 5 * shine * wide * wide, 0, 2);
  moon.position.set(2, 5, -2.4);
  lamp.position.set(-4, 1.4, 4);
  front.position.set(0.4, 1, 6);
  own.position.set(mid.x, mid.y, size.max.z + 0.5 * wide);
  scene.add(moon, lamp, front, own, new THREE.HemisphereLight("#9fc4ff", "#24304f", 1.1));
  renderer.render(scene, camera);
  const flat = document.createElement("canvas"), pen = flat.getContext("2d")!;
  [flat.width, flat.height] = [SIZE, SIZE];
  pen.imageSmoothingQuality = "high";
  pen.drawImage(canvas, 0, 0, SIZE, SIZE);
  renderer.dispose();
  return flat.toDataURL("image/webp", 0.8);
}
