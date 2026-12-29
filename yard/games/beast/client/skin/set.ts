import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { light } from "../../../../packages/shell/src/cinema/scene.tsx";
import { NOTHING } from "../../../../packages/shell/src/cinema/sight.ts";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import { actNamed } from "./acts.ts";
import { isSheet } from "./body/film-figure.ts";
import { makeCast } from "./cast.ts";
import { Piece, gloss, plum } from "./kit.ts";
import { MOTIONS, READY } from "./motions.ts";
import { HIGH, WIDE } from "./paint.ts";
import { dressedAs } from "./prisoners.ts";
import { ROOM, type Room } from "./places.ts";
import { PREY, STANDS } from "./prey.ts";
import { handSteps } from "./hands.ts";
import { buildProp, type PropName } from "./props.ts";
import { buildScenery, isHeld, isScenery, type SceneryName } from "./scenery.ts";
import type { Put, Shot } from "./shots.ts";
import { BORROWED } from "./shots.ts";
import type { At, Shade, Staged, Turn } from "./staged.ts";

// What a card's picture is taken of (stills.ts takes it): him, the D-Class, the cage and whatever stands about, lit, and
// the eye. A shot is stood in one of two ways: `act`, his own act for the card, cut close on both from straight before
// them; or `staged`, from a place of its own, with a vanishing point.

export type Set = {
  readonly scene: THREE.Scene;
  readonly him: ReturnType<typeof makeCast>;
  /** Whom he does it to, stood once in `crowd` for each that is in the picture; and the next of them, for they are different men (prisoners.ts), built as a picture first has so many. */
  readonly thing: ReturnType<typeof makeCast>;
  readonly others: ReturnType<typeof makeCast>[];
  /** The hair on the back of his head, which no fight sees and so he is built without. */
  readonly mane: THREE.Object3D;
  readonly crowd: THREE.Group;
  /** The eye straight before them, and the one that stands where the shot has it. */
  readonly flat: THREE.OrthographicCamera;
  readonly eye: THREE.PerspectiveCamera;
  readonly lamps: Lamps;
  /** What stands about, built once each. */
  readonly built: Map<string, THREE.Object3D>;
  /** Who else of the cast has been in a picture, built once each. */
  readonly cast: Map<string, ReturnType<typeof makeCast>>;
  readonly material: THREE.Material;
};
type Lamps = { readonly sky: THREE.HemisphereLight; readonly rim: THREE.DirectionalLight; readonly key: THREE.DirectionalLight; readonly spark: THREE.PointLight; /** As every picture has them. */ readonly own: { readonly sky: number; readonly rim: number; readonly key: number; readonly from: THREE.Vector3 } };

export const castHim = (): Set["him"] => makeCast("hero", true, true);
export const castThing = (): Set["thing"] => makeCast(THING_ART);
/** How many of them are different men. */
const MEN = 3;
/** The `k`th of a picture's people. */
function manOf({ thing, others }: Set, k: number): Set["thing"] {
  const which = k % MEN;
  return which === 0 ? thing : (others[which - 1] ??= makeCast(dressedAs(THING_ART, which)));
}
const THING_ART = "enemy/beast_moth";
/** Stands him as a picture has him, held still: afraid, 0 to 1 (his hands at his head and his mouth open), or asleep where he sits. */
function stands(thing: Set["thing"], afraid: number, sleeps = false): void {
  const { name } = thing.root;
  thing.becomes!(sleeps ? `${name}+sleeps` : name);
  thing.animate(0, 0, afraid);
}
/** The `k`th of a picture's as its card has them (prey.ts): his figure's key, which of his kind he is with it, and how tall he is beside a man; null where they are men. */
function preyOf(card: string, k: number): { readonly key: string; readonly tall: number } | null {
  const all = PREY[BORROWED[card] ?? card];
  if (all === undefined) return null;
  const at = (i: number): string => all[i % all.length]!, kind = at(k), same = Array.from({ length: k }, (_, i) => at(i)).filter((x) => x === kind).length;
  return { key: dressedAs(`enemy/beast_${kind}`, same), tall: STANDS[kind] ?? 1 };
}
/** One of them as the picture has him, his bones his own: a man of its own three, or the card's (`preyOf`), whose feet stay where a man's are, `tall` being a man's height there. */
function victim(set: Set, card: string, k: number, tall: number, afraid: number, sleeps = false): { readonly one: THREE.Object3D; readonly tall: number; readonly low: number } {
  const prey = preyOf(card, k);
  if (prey === null) {
    const man = manOf(set, k);
    stands(man, afraid, sleeps);
    const one = copied(man);
    // The flash of a blow is in the coat all of him share: out, or whoever is thrown makes every one of them white.
    stands(man, 0);
    return { one, tall, low: 0 };
  }
  const it = other(set, sleeps ? `${prey.key}+sleeps` : prey.key);
  it.animate(0, 0, afraid);
  const one = copied(it);
  it.animate(0, 0, 0);
  return { one, tall: tall * prey.tall, low: (tall * (1 - prey.tall)) / 2 };
}
/** What each photograph is printed in on a card. */
const PRINTS = new WeakMap<THREE.Material, THREE.MeshBasicMaterial>();
/**
 * Another of him as he stands now, his bones his own (body/worn.ts), and what his photographs are printed in.
 * Regression (seen, 2026-12-29): it was one with the first one's, who goes back to his place before the picture is taken, and so whoever was frightened out of his wits or asleep faded out of six cards.
 */
function copied(thing: Set["thing"]): THREE.Object3D {
  const one = clone(thing.root);
  one.traverse((node) => {
    if (!isSheet(node)) return;
    const print = PRINTS.get(node.material) ?? node.material.clone();
    PRINTS.set(node.material, print);
    print.opacity = 1;
    node.material = print;
  });
  return one;
}
/** Lets go of whoever stood in the picture before. */
function empties(crowd: THREE.Group): void {
  crowd.traverse((node) => { if (node instanceof THREE.SkinnedMesh) node.skeleton.dispose(); });
  crowd.clear();
}

export function makeSet(him: Set["him"], thing: Set["thing"]): Set {
  const scene = new THREE.Scene(), crowd = new THREE.Group(), { material } = gloss();
  light(scene, { rim: 0xbdfff6, key: 0xfff0e4 });
  const sky = scene.children.find((one) => one instanceof THREE.HemisphereLight)!, [rim, key] = scene.children.filter((one) => one instanceof THREE.DirectionalLight) as [THREE.DirectionalLight, THREE.DirectionalLight];
  // Always there, so that no shader is made anew for a picture that lights it.
  const spark = new THREE.PointLight(0xffffff, 0, 0, 1.6);
  // On his own head (hero.ts), row over row, the way his ruff goes.
  const mane = new Piece();
  for (let row = 0; row < 4; row++) for (let k = -4 + (row % 2) / 2; k <= 4; k++) {
    const a = k * .33, up = 17 - row * 9.5, out = Math.sqrt(1 - (up / 25) ** 2);
    mane.tuft((k * 2 + row) % 3 === 0 ? 0x934387 : plum, Math.sin(a) * 28 * out, up, -Math.cos(a) * 20 * out - 1, 6, 17, Math.PI - a * .35);
  }
  mane.finish(material);
  him.root.getObjectByName("head")!.add(mane);
  // His body out of the file has hair of its own all round.
  if (him.face !== undefined) mane.scale.setScalar(0);
  // Never drawn: there when the shaders are made, so that the first shape in one colour (`shadeOf`) waits for none.
  const plain = new THREE.Mesh(new THREE.BufferGeometry(), shadeOf([0, 0xffffff]));
  plain.visible = false;
  scene.add(him.root, crowd, spark, plain);
  return {
    scene, him, thing, others: [], mane, crowd, material, built: new Map(), cast: new Map(),
    flat: new THREE.OrthographicCamera(0, 1, 0, -1, .01, 60), eye: new THREE.PerspectiveCamera(40, WIDE / HIGH, .02, 60),
    lamps: { sky, rim, key, spark, own: { sky: sky.intensity, rim: rim.intensity, key: key.intensity, from: key.position.clone() } },
  };
}

/** Stands a shot. Which way he faces in it, and the eye it is taken with. */
export function pose(set: Set, card: string, shot: Shot): { readonly face: 1 | -1; readonly eye: THREE.Camera } {
  const { lamps, him } = set, lamp = shot.staged?.lamp ?? {}, [at, bright, color] = lamp.spark ?? [[0, 0, 0], 0, 0xffffff];
  lamps.sky.intensity = lamps.own.sky * (lamp.sky ?? 1);
  lamps.rim.intensity = lamps.own.rim * (lamp.rim ?? 1);
  lamps.key.intensity = lamps.own.key * (lamp.key ?? 1);
  if (lamp.from === undefined) lamps.key.position.copy(lamps.own.from);
  else lamps.key.position.set(...lamp.from);
  lamps.spark.position.set(...at);
  lamps.spark.intensity = bright;
  lamps.spark.color.set(color);
  him.root.position.set(0, 0, 0);
  him.root.scale.setScalar(1);
  him.root.rotation.set(0, 0, 0);
  him.root.visible = true;
  him.shades?.(null);
  worn(him.root, null);
  set.mane.visible = false;
  him.sees?.(NOTHING);
  empties(set.crowd);
  return shot.staged === null ? act(set, card, shot) : staged(set, card, shot.staged);
}

// ---- his own act --------------------------------------------------------------------------------------------------------------

/** Where the thing stands for his act, in his heights from his place, and a room with nothing else in his way. */
const AIM = { across: .8, up: 0, tall: .6 };
const CLEAR: Room = { ...ROOM, cage: [-3, -2] };

/** Stands him and what is with him as the picture wants them; which way he faces in it. */
function act(set: Set, card: string, shot: Shot): ReturnType<typeof pose> {
  const { him, flat: camera, crowd } = set;
  const name = `beast_${card}`, row = actNamed(name)!, stand = row.stand ?? MOTIONS[row.motion].stand;
  const face = stand === "behind" || stand === "end" || stand === "door" || (row.motion === "selfie" && stand !== "cage") ? -1 : 1;
  const room = stand === "cage" || stand === "door" ? ROOM : CLEAR;
  // From the start in small steps: what he throws leaves his hand on its way.
  const act = (at: number): Act => ({ name, began: 0, at, to: AIM, blows: { landed: 0, of: 0, next: 0 } });
  him.animate(0, 0, 0, null, null, room);
  for (let at = 0; at < shot.at; at += .02) him.animate(at, 0, 0, act(at), null, room);
  him.animate(1, 0, 0, act(shot.at), null, room);
  // What flies is drawn on the picture by hand (paint.ts), where it hides nobody's face.
  for (const one of him.root.children) if (one instanceof THREE.Mesh) one.visible = false;
  him.root.rotation.y = -face * shot.turn;
  him.root.updateMatrixWorld(true);
  const head = (him.face ?? him.root.getObjectByName("head")!).getWorldPosition(new THREE.Vector3());
  // As near to his face as to the drawn one's, which is a little larger.
  const high = shot.view * (him.face === undefined ? 1 : NEARER), wide = (high * WIDE) / HIGH, side = (across: number): number => (face > 0 ? across : 1 - across);
  const left = head.x - side(shot.face[0]) * wide, top = head.y + shot.face[1] * high;
  Object.assign(camera, { left: 0, right: wide, top: 0, bottom: -high });
  camera.position.set(left, top, 12);
  camera.updateProjectionMatrix();
  const put = (it: THREE.Object3D, [across, down, tall]: Put, z: number): void => {
    it.position.set(left + side(across) * wide, top - down * high, z);
    it.scale.setScalar(tall * high);
  };
  const scared = shot.kind === "scare";
  shot.things.forEach((at, k) => {
    const { one, tall, low } = victim(set, card, k, at[2], scared ? .8 : 0);
    put(one, [at[0], at[1] + low, tall], head.z - .9 - .1 * k);
    one.rotation.z = face * (scared ? .3 - .22 * k : k * .1);
    crowd.add(one);
  });
  return { face, eye: camera };
}

// ---- from a place of its own -------------------------------------------------------------------------------------------------

/** A build's units to a height of his. */
const UNIT = 1 / 115;

/** What each mesh was built in, of those that have worn a shade. */
const OWN = new WeakMap<THREE.Mesh, THREE.Material | THREE.Material[]>();
/** Every mesh of it in `shade`'s two colours, or in what it was built in again. */
function worn(root: THREE.Object3D, shade: Shade | null): void {
  root.traverse((node) => {
    // His body out of the file has a way of its own (body/man.ts `shades`), and so has a photograph (`shadeOn`).
    if (!(node instanceof THREE.Mesh) || node instanceof THREE.SkinnedMesh || isSheet(node) || node.material instanceof THREE.ShaderMaterial) return;
    if (shade === null) node.material = OWN.get(node) ?? node.material;
    else {
      if (!OWN.has(node)) OWN.set(node, node.material);
      node.material = shadeOf(shade);
    }
  });
}

const SHADES = new Map<string, THREE.Material>();
/** A shape in one colour, a little of its own left in it, its eyes and its teeth (all it has that is nearly white) in another. */
function shadeOf([dark, lit]: Shade): THREE.Material {
  const name = `${dark}/${lit}`, made = SHADES.get(name) ?? new THREE.MeshBasicMaterial({ vertexColors: true });
  if (SHADES.has(name)) return made;
  SHADES.set(name, made);
  made.userData = { shade: [dark, lit] };
  const colors = { shadeDark: { value: new THREE.Color(dark) }, shadeLit: { value: new THREE.Color(lit) } };
  made.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, colors);
    shader.fragmentShader = `uniform vec3 shadeDark, shadeLit;\n${shader.fragmentShader}`
      .replace("#include <color_fragment>", "diffuseColor.rgb = mix(shadeDark + .07 * vColor.rgb, shadeLit, smoothstep(.45, .52, min(vColor.r, min(vColor.g, vColor.b))));");
  };
  // One program for all of them; the colours are each one's own.
  made.customProgramCacheKey = () => "beast-shade";
  return made;
}

function thingOf(set: Set, name: PropName | SceneryName): THREE.Object3D {
  const had = set.built.get(name);
  if (had !== undefined && !isHeld(had)) return had.clone();
  const made = isScenery(name) ? buildScenery(name) : buildProp(name);
  made.traverse((node) => { if (node instanceof Piece) node.finish(set.material); });
  set.built.set(name, made);
  return isHeld(made) ? made : made.clone();
}

function turned(it: THREE.Object3D, [about, over = 0, aside = 0]: Turn = [0]): void {
  it.rotation.set(over, about, aside, "ZYX");
}

function other(set: Set, who: string): ReturnType<typeof makeCast> {
  const it = set.cast.get(who) ?? makeCast(who);
  set.cast.set(who, it);
  return it;
}
/** What the picture needs that no picture before it had, each a piece of work of its own: SCP-682 alone is as much as he is. */
export const lacks = (set: Set, { staged: shot, things }: Shot, card: string): readonly (() => void)[] => [
  ...(shot?.people ?? things).map(({}, k) => preyOf(card, k)?.key).filter((key): key is string => key !== undefined && !set.cast.has(key)).map((key) => () => { other(set, key); }),
  ...(shot?.others ?? []).filter(({ who }) => !set.cast.has(who)).map(({ who }) => () => { other(set, who); }),
  ...(shot?.things ?? []).filter(({ name }) => !set.built.has(name)).flatMap(({ name }) => [...handSteps(name), () => { thingOf(set, name); }]),
];

function staged(set: Set, card: string, shot: Staged): ReturnType<typeof pose> {
  const { him, crowd, eye } = set, body = shot.him;
  looksFrom(eye, shot);
  him.root.visible = body !== undefined;
  set.mane.visible = true;
  if (body !== undefined) {
    const looks = body.looks ?? 0;
    him.sees?.({ ...NOTHING, lens: 1 - Math.max(0, looks), away: Math.max(0, -looks) * .42 });
    him.animate(1, 0, 0);
    him.poses!({ ...READY, yaw: 0, ...body.stance }, body.holds, body.palms);
    // His figure hangs about the middle of all he takes up, his arms too; a shot counts from where his feet are.
    him.root.updateWorldMatrix(true, true);
    const off = him.root.getObjectByName("head")!.parent!.parent!.getWorldPosition(new THREE.Vector3()).setY(0);
    him.root.scale.setScalar(body.size ?? 1);
    turned(him.root, body.turn);
    him.root.position.set(...(body.at ?? [0, 0, 0])).sub(off.multiply(him.root.scale).applyEuler(him.root.rotation));
    if (him.face !== undefined) nearer(set, shot, body);
    if (body.shade !== undefined) { worn(him.root, body.shade); him.shades?.(body.shade); }
  }
  for (const [k, who] of (shot.people ?? []).entries()) {
    const { one, tall, low } = victim(set, card, k, who.tall, Math.max(who.thrown ?? 0, who.gasps === true ? .4 : 0), who.sleeps), [x, y, z] = who.at;
    stood(one, [x, y - low, z], tall, who.turn, who.shade, eye);
    crowd.add(one);
  }
  for (const { who, at, tall, turn, blow = 0 } of shot.others ?? []) {
    const it = other(set, who);
    it.animate(0, blow, 0);
    const one = copied(it);
    stood(one, at, tall, turn, undefined, eye);
    crowd.add(one);
  }
  for (const { name, at, size = 1, turn, shade } of shot.things ?? []) {
    const one = new THREE.Group().add(thingOf(set, name));
    stood(one, at, size * UNIT, turn, shade);
    crowd.add(one);
  }
  looksFrom(eye, shot);
  eye.rotateZ(shot.eye.tips ?? 0);
  return { face: 1, eye };
}
/** The eye where the shot has it, upright. */
function looksFrom(eye: THREE.PerspectiveCamera, shot: Staged): void {
  eye.fov = shot.eye.sees;
  eye.position.set(...shot.eye.from);
  eye.up.set(0, 1, 0);
  eye.lookAt(...shot.eye.to);
  eye.updateProjectionMatrix();
}
/** How much of what a picture of the drawn one shows a picture of him does, and how much larger he stands in one that has no floor under him. */
const NEARER = 0.92, LARGER = 1.12;
/** How high over the middle of his face his brow is and how high the top of his hair, in his heights; how far up a picture either may be, -1 to 1; and how much smaller he may be for it. */
const BROW = 0.13, HAIR = 0.21, SEEN = 0.94, SMALLER = 0.8;
/**
 * The pictures were taken of one whose head is two fifths of him (staged.ts): his is a third, with his horns. Where a picture
 * goes down to his feet he stands in it as he is; in any other he stands a little larger, his face where that one's is, so
 * the picture's middle and what a narrow window shows of it stay right.
 */
function nearer({ him, eye }: Set, shot: Staged, body: NonNullable<Staged["him"]>): void {
  him.root.updateWorldMatrix(true, true);
  const face = him.root.getObjectByName("head")!.getWorldPosition(new THREE.Vector3()), feet = new THREE.Vector3(face.x, him.root.position.y - 0.5 * him.root.scale.y, face.z);
  eye.updateMatrixWorld(true);
  const his = new THREE.Vector3();
  const low = feet.clone().project(eye).y;
  if (low <= -1.02 || body.whole === false) {
    him.root.scale.multiplyScalar(LARGER);
    him.face!.getWorldPosition(his);
    him.root.position.add(face).sub(his);
  } else {
    // All of him is to be seen, his hair too, which is how one knows him: he is that much smaller where he stands. Regression (seen, 2026-12-24): a shove, a slam and a jump cut him off at his eyes.
    him.root.updateMatrixWorld(true);
    const high = him.face!.localToWorld(his.set(0, HAIR, 0)).project(eye).y, fits = high > SEEN ? Math.max(SMALLER, (SEEN - low) / (high - low)) : 1;
    him.root.scale.multiplyScalar(fits);
    him.root.position.sub(feet).multiplyScalar(fits).add(feet);
  }
  // He is taller by his horns: where they would take his eyes and his brow out of the picture he comes down in it, but for one so near that his face is more than it holds.
  him.root.updateMatrixWorld(true);
  const brow = him.face!.localToWorld(his.set(0, BROW, 0)), far = -eye.worldToLocal(brow.clone()).z, half = far * Math.tan(THREE.MathUtils.degToRad(eye.fov) / 2), over = brow.project(eye).y - SEEN;
  if (over > 0 && half > 0.3 * him.root.scale.y) him.root.position.y -= over * half;
}

function stood(one: THREE.Object3D, at: At, size: number, turn: Turn | undefined, shade: Shade | undefined, eye?: THREE.Camera): void {
  one.position.set(...at);
  one.scale.setScalar(size);
  turned(one, turn);
  if (eye !== undefined && photographed(one)) facesUs(one, eye, turn);
  if (shade === undefined) return;
  worn(one, shade);
  one.traverse((node) => { if (node instanceof THREE.SkinnedMesh || isSheet(node)) node.material = shadeOn(node.material as THREE.MeshBasicMaterial, shade); });
}

/** Whether he is a photograph (body/film-figure.ts). */
function photographed(one: THREE.Object3D): boolean {
  let is = false;
  one.traverse((node) => { is ||= isSheet(node); });
  return is;
}
/** How a figure at rest is turned (staged.ts), and how far from there one looks to the right: all of them are photographed looking to the left. */
const AT_REST = 0.28, TO_THE_RIGHT = 0.5, LIES = -1.2;
/**
 * A photograph stands before the eye whichever way its shot turns him, seen in a mirror where he looks to the right; laid on the floor it lies there.
 * Regression (seen, 2026-12-29): turned as a body is he was gone from behind and a sliver from the side, on sixteen cards: nobody under his arm on THERE, THERE, no SCP-939 on TUG OF WAR.
 */
function facesUs(one: THREE.Object3D, eye: THREE.Camera, [about, over = 0, aside = 0]: Turn = [AT_REST]): void {
  if (over <= LIES) return void one.rotation.set(over, -aside, 0, "YXZ");
  one.quaternion.copy(eye.quaternion);
  one.rotateZ(aside);
  if (Math.sin(about - AT_REST) > TO_THE_RIGHT) one.scale.x *= -1;
}

/** The same for a body out of a painting: one dark shape, a little of its own colours left in it. */
function shadeOn({ map, transparent, depthWrite }: THREE.MeshStandardMaterial | THREE.MeshBasicMaterial, [dark]: Shade): THREE.Material {
  const name = `${dark} on ${map?.uuid}`, had = SHADES.get(name);
  if (had !== undefined) return had;
  const made = new THREE.MeshBasicMaterial({ map, transparent, depthWrite }), color = { value: new THREE.Color(dark) };
  made.onBeforeCompile = (shader) => {
    shader.uniforms["shadeDark"] = color;
    shader.fragmentShader = `uniform vec3 shadeDark;\n${shader.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n\tdiffuseColor.rgb = shadeDark + .07 * diffuseColor.rgb;")}`;
  };
  made.customProgramCacheKey = () => "beast-shade-on-a-body";
  SHADES.set(name, made);
  return made;
}
