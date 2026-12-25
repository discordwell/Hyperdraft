// The picture of somebody who comes for him that stands in a fight until his body is here (foe-still.ts), taken of the body
// itself at the first moment of his idle, in the fights' own light: art/foe-stills.ts opens this in a browser and keeps what
// it gives beside his file. No page loads it.

import * as THREE from "three";
import { light } from "../../../../../packages/shell/src/cinema/scene.tsx";
import { makeCast } from "../cast.ts";
import { stanced } from "../foe-acts.ts";
import { Piece, type Kit } from "../kit.ts";
import { man, type Man, type Pose } from "../man.ts";
import { PORTER } from "../names.ts";
import { HUGS, LOOSE } from "../staff.ts";
import { POLED } from "../units1.ts";
import { dressedAs } from "../prisoners.ts";
import { LAMPS } from "../theatre.tsx";
import { foeHere } from "./foe-files.ts";
import { FOES, foeNow, type Fits, type FoeId } from "./foes.ts";
import { ALSO, LIES, frameOf, stillName } from "./foe-still.ts";

/** How large one stands in a fight, in the stage's units. */
const STANDS = 2.2;
/** Every picture there has to be: whose it is, which of several people, and its file's name. */
export const foeShots = (): readonly { readonly id: FoeId; readonly who: number; readonly name: string }[] =>
  (Object.entries(FOES) as [FoeId, Fits][]).flatMap(([id, { men }]) => Array.from({ length: men ?? 1 }, (_, who) => ({ id, who, name: stillName(id, who, men) }))).concat(Object.entries(ALSO).map(([name, id]) => ({ id, who: 0, name })));

/** A renderer and a scene in the fights' light, on nothing. */
function studio(wide: number, high: number) {
  const canvas = Object.assign(document.createElement("canvas"), { width: wide, height: high }), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }), scene = new THREE.Scene();
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(1);
  renderer.setSize(wide, high, false);
  light(scene, LAMPS);
  return { canvas, renderer, scene };
}

/** Whose body lies there for whom, how that file rests (its maker's pose), and how far he is turned then. */
const LAID: Readonly<Record<string, { readonly id: FoeId; readonly who: number; readonly rests: Pose; readonly turn: number; /** His near hand, where that is not flung ahead of him. */ readonly hand?: Pose["hands"][0] }>> = {
  dclass: { id: "moth", who: 0, rests: LOOSE, turn: 0.62 }, scientist: { id: "chair", who: 0, rests: HUGS, turn: 0.58, hand: [-22, -8, 3, -0.3, -1, 0, 0, 0, 1] }, soldier: { id: "guard", who: 0, rests: POLED, turn: 0.5 },
};
export const fallenShots = (): readonly string[] => Object.keys(LAID);
/** Face down on the floor, one arm ahead of him and one knee drawn up: told as if he stood, and laid down whole. His face is turned away from us. */
const DOWN: Pose = {
  hips: [0, 50, 0], pelvis: [0, 0, 0.04], chest: [0.02, 0.06, -0.06], head: [-0.05, 1.15, 0],
  feet: [[-7, -3, 1, 0.5, 1.25], [17, -2, 17, 1.1, 1.2]], knees: [[-0.3, 0, 1], [1, 0.2, 0.35]],
  tool: [0, 0, 0, 0, 0, 0], free: [1, 1], hands: [[-15, 47, 3, 0.05, 1, 0, 0, 0, 1], [23, 21, 4, -0.3, 1, 0, 0, 0, 1]], elbows: [[-1, 0, -0.1], [1, -0.2, -0.1]],
};
/** One of the fallen as a WebP's address, `wide` pixels wide, seen a little from above, his head to the right. */
export async function fallenShot(role: string, wide: number, quality: number): Promise<string> {
  const { id, who, rests, turn, hand } = LAID[role]!;
  await foeHere(id);
  const { canvas, renderer, scene } = studio(wide, Math.round(wide * LIES.high)), body = new Piece(), laid = new THREE.Group();
  const joint = (parent: THREE.Object3D, x = 0, y = 0, z = 0): Piece => { const piece = new Piece(); parent.add(piece); piece.position.set(x, y, z); return piece; };
  body.rotation.y = -turn;
  const him: Man = man({ body, joint, turn() {}, man() {} } as unknown as Kit, turn);
  him.stand(rests);
  const { figure, wears } = foeNow(id)!, worn = wears(him, figure, FOES[id], who);
  body.rotation.y = 0;
  him.stand(hand === undefined ? DOWN : { ...DOWN, hands: [hand, DOWN.hands[1]] });
  worn.stands(0, 0);
  // What he held is not here.
  him.stage.traverse((o) => { if (/^(weapon|hang-net)/.test(o.name)) { if (o instanceof THREE.Bone) { o.scale.setScalar(1e-6); o.position.setScalar(0); } else o.visible = false; } });
  laid.add(body);
  laid.rotation.set(Math.PI / 2, 0, 0);
  const over = new THREE.Group();
  over.rotation.y = Math.PI / 2;
  over.add(laid);
  scene.add(over);
  over.updateMatrixWorld(true);
  // All of him as this eye sees him, the lowest of him at the picture's foot.
  const above = 0.42, eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 2000), box = new THREE.Box3(), at = new THREE.Vector3();
  eye.position.set(0, Math.sin(above), Math.cos(above)).multiplyScalar(500);
  eye.lookAt(0, 0, 0);
  eye.updateMatrixWorld(true);
  him.stage.traverseVisible((o) => {
    if (!(o instanceof THREE.SkinnedMesh)) return;
    const place = o.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < place.count; i += 3) box.expandByPoint(o.applyBoneTransform(i, at.fromBufferAttribute(place, i)).applyMatrix4(o.matrixWorld).applyMatrix4(eye.matrixWorldInverse));
  });
  const all = (box.max.x - box.min.x) / LIES.long, middle = (box.max.x + box.min.x) / 2;
  Object.assign(eye, { left: middle - all / 2, right: middle + all / 2, bottom: box.min.y, top: box.min.y + all * LIES.high });
  eye.updateProjectionMatrix();
  renderer.render(scene, eye);
  const url = canvas.toDataURL("image/webp", quality);
  renderer.dispose();
  return url;
}

/** One of them as a WebP's address, `high` pixels high; `asBuilt`: as it is built, for a book, and not as a fight begins with it (foes.ts `shown`); `name`: its picture's, for one who stands in another's file. */
export async function foeShot(id: FoeId, who: number, high: number, quality: number, asBuilt = false, name: string = id): Promise<string> {
  await foeHere(id);
  const frame = frameOf(id), { canvas, renderer, scene } = studio(Math.round((high * (frame.right - frame.left)) / (frame.high - frame.low)), high);
  const { shown }: Fits = FOES[id], { root, animate } = makeCast(stanced(dressedAs(id === "a3_gate_one" ? PORTER : id === "ruth" ? "enemy/beast_a3_ruth" : `enemy/beast_${Object.hasOwn(ALSO, name) ? name : id}`, who), asBuilt ? null : shown ?? null));
  animate(0, 0, 0);
  root.scale.setScalar(STANDS);
  root.position.set(0, 0, 0);
  scene.add(root);
  const eye = new THREE.OrthographicCamera(frame.left * STANDS, frame.right * STANDS, frame.high * STANDS, frame.low * STANDS, 0.01, 50);
  eye.position.z = 10;
  renderer.render(scene, eye);
  const url = canvas.toDataURL("image/webp", quality);
  renderer.dispose();
  return url;
}
