// Pip and the foes as they stand in the pictures of the road: the bodies the fights are fought with, in the stance the
// place asks for, in that painting's own light (road/skin/pictures/cast.ts). Each is drawn in parts, so that the page
// can have it breathe, blink and swing its lantern (road/figure.ts), and each part that the lantern lights twice, with
// the flame high and low. `node export-panels.mjs cast` draws them to client/pictures/cast/ and pictures/cast.json.

import * as THREE from "three";
import type { Cast, Figure, Stance } from "../road/skin/pictures/cast.ts";
import { FLAME, nights } from "../road/skin/pictures/kit.ts";
import { makeFoe } from "./foes.ts";
import type { Joints } from "./pip.ts";
import { makePip } from "./pip.ts";

type V3 = readonly [x: number, y: number, z: number];
/** Directions as we see them, before the figure is turned to the left: right, up, toward us. Angles in radians. */
export type Pose = {
  /** The lantern's arm and the free hand; in a stance that reaches, the longer arm does, and the lantern hangs from the other hand. */
  readonly arm: V3; readonly hand: V3; readonly swaps?: true;
  /** How far the wings are folded back, each, and how far they are raised. */
  readonly wings: readonly [near: number, far: number, raised: number];
  /** The wings lie back flat, as far as this, for an eye over him. */
  readonly flat?: number;
  /** Each leg: forward, and out. */
  readonly legs: readonly [readonly [number, number], readonly [number, number]];
  /** The whole of him leans: forward, and over. */
  readonly lean?: readonly [forward: number, over: number];
  readonly nod?: number; readonly tilt?: number;
  /** 1 open, 0 shut. */
  readonly eyes?: number;
  readonly scarf?: number;
  /** The lantern is not in his hand: where it is, from the ground under him, and how it lies. */
  readonly down?: { readonly at: V3; readonly roll: number };
  /** He sits on an edge: his feet hang over it, and the ground is what he sits on. */
  readonly edge?: true;
  /** He lies on his back, and we look straight down on him: what is up is toward us. */
  readonly lain?: true;
  /** Hands opened toward us, with fingers: the free one, or both. */
  readonly open?: "free" | "both";
  /** An edge stands before him: his trunk and his legs are not seen below it, in his own measure from the middle of him. */
  readonly behind?: number;
  /** The ground under him is not seen: he throws no shadow on it. */
  readonly aloft?: true;
};
const POSES: Readonly<Record<Stance, Pose>> = {
  stands: { arm: [0.86, -0.12, 0.5], hand: [-0.5, -0.8, 0.35], wings: [0.62, 0.5, 0.04], legs: [[0.06, 0.1], [-0.1, 0.1]] },
  lifts: { arm: [0.95, 0.6, 0.12], hand: [-0.66, -0.66, 0.3], wings: [0.5, 0.36, 0.16], legs: [[0.16, 0.08], [-0.26, 0.12]], lean: [0.02, 0.07], tilt: -0.05, scarf: -0.3 },
  sails: { arm: [0.95, 0.5, 0.2], hand: [-0.5, -0.8, 0.35], wings: [0.9, 0.42, 0.36], legs: [[0.2, 0.08], [-0.3, 0.12]], lean: [0.08, 0.02], scarf: -0.3 },
  reaches: { arm: [0.96, 0.2, 0.16], hand: [-0.12, -0.3, 0.9], swaps: true, wings: [0.7, 0.5, 0.14], legs: [[0.3, 0.06], [-0.42, 0.1]], lean: [0.2, 0], nod: 0.04, scarf: -0.36 },
  sits: { arm: [0.8, -0.3, 0.6], hand: [-0.3, -0.75, 0.6], wings: [0.8, 0.7, -0.1], legs: [[-1.3, 0.16], [-1.18, 0.2]], tilt: 0.05 },
  turns: { arm: [0.96, 0.42, -0.1], hand: [-0.2, -0.95, 0.2], wings: [1.12, 0.8, 0.1], legs: [[0.12, 0.06], [-0.2, 0.08]], scarf: -0.2 },
  sleeps: { arm: [0.8, -0.3, 0.5], hand: [0.2, 0.3, 0.9], wings: [1.36, 1.2, -0.1], legs: [[-0.7, 0.05], [-0.4, 0.05]], lean: [0, 1.35], tilt: 0.12, eyes: 0, down: { at: [-0.76, 0.37, 0.1], roll: 0 } },
  lands: { arm: [0.72, 0.5, 0.5], hand: [-0.72, 0.5, 0.5], wings: [0.02, 0.02, 0.2], flat: -1.35, legs: [[0.7, 0.24], [0.35, 0.3]], lean: [0.34, 0], nod: -0.5 },
  warms: { arm: [0.5, 0.1, 0.86], hand: [-0.5, 0.1, 0.86], wings: [0.42, 0.42, 0.1], legs: [[0, 0.1], [0, 0.1]], down: { at: [0.45, 0.37, -0.2], roll: 0 }, open: "both", aloft: true },
  leans: { arm: [0.3, -0.95, 0.3], hand: [-0.7, -0.5, 0.5], wings: [0.5, 0.4, 0.3], legs: [[0, 0.1], [0, 0.1]], lean: [0.5, 0], behind: -0.2, aloft: true },
  gropes: { arm: [0.84, 0.16, 0.5], hand: [-0.2, -0.12, 0.97], wings: [0.5, 0.4, 0.1], legs: [[0, 0.1], [0, 0.1]], lean: [0.1, 0], open: "free", aloft: true },
  dozes: { arm: [0.8, -0.3, 0.5], hand: [0.2, 0.3, 0.9], wings: [1.36, 1.2, -0.1], legs: [[-0.7, 0.05], [-0.4, 0.05]], lean: [0, 1.35], tilt: 0.12, eyes: 0, scarf: -1.5, down: { at: [-0.8, 0.27, 0.1], roll: 0 } },
  fallen: { arm: [0.95, -0.1, 0.3], hand: [-0.7, -0.4, 0.6], wings: [1.2, 0.86, -0.5], legs: [[-0.5, 0.1], [0.24, 0.16]], lean: [0.1, 1.6], tilt: -0.1, eyes: 0, scarf: 0.5, down: { at: [0.72, 0.085, 0.16], roll: -1.36 } },
  perches: { edge: true, arm: [0.92, 0.04, 0.4], hand: [-0.8, -0.62, 0.3], wings: [0.5, 0.42, 0.12], legs: [[0.02, 0.2], [-0.42, 0.26]], tilt: 0.06 },
  lies: { lain: true, arm: [0.92, 0.1, 0.3], hand: [-0.9, 0.3, 0.3], wings: [0.12, 0.12, 0.12], legs: [[-0.1, 0.34], [0.05, 0.22]], lean: [0, 0.36], tilt: -0.1, scarf: -0.5, down: { at: [0.5, 0.34, 0.1], roll: 0.2 } },
  abed: { lain: true, arm: [0.4, -0.8, 0.4], hand: [-0.3, -0.5, 0.8], wings: [1.36, 1.36, -0.2], legs: [[0, 0.05], [0, 0.05]], lean: [0, 1.15], tilt: 0.14, eyes: 0, down: { at: [-0.187, -0.161, 0.1], roll: 0 } },
};

/** What a figure is drawn in, from the back to the front as a rule; a figure that shows its back has its wings last. */
const PARTS = ["wings", "scarf", "body", "head", "eyes", "lantern"] as const;
type Part = (typeof PARTS)[number];

/** Where a figure's parts lie in its file and on the page, all in shares: `box` in figures' heights from the feet, the rest across and down that box. */
export type Sprite = {
  readonly box: readonly [left: number, top: number, wide: number, high: number];
  /** The cells of the file, `across` in a row: `x` as the flame is high, `x-low` as it is low. */
  readonly cells: readonly string[]; readonly across: number;
  readonly foot: readonly [number, number]; readonly neck: readonly [number, number]; readonly hook: readonly [number, number]; readonly flame: readonly [number, number]; readonly face: readonly [number, number];
  /** How bright the painting's own lights leave the lantern's to be: 0 none. */
  readonly lit: number;
};

/** How finely it is drawn: file px for one of the picture's. One seen by an eye of its own stands large in its painting, and is drawn less finely. */
const FINE = 1.65;
/** One laid on his back, with all of him spread out. */
const LAIN = 1.4;
/** A foe longer than this many times its height is measured by its length. */
const LONG = 1.2;
/** Pip's own height, from his soles to his feelers, as he is built. */
const PIP_TALL = 0.93;
/** The most a figure's file may weigh, in bytes. */
const HEAVIEST = 83_000;
/** We look down on the ground a little, as the paintings do. */
const DOWN = 0.17;

const up = new THREE.Vector3(0, 1, 0);
const v = (a: V3) => new THREE.Vector3(...a);
const turnOf = (o: THREE.Object3D) => o.getWorldQuaternion(new THREE.Quaternion());
/** Points a limb that was built along `rest` the way we should see it go. */
function aim(limb: THREE.Object3D, rest: V3, to: V3) {
  const way = v(to).normalize().applyQuaternion(turnOf(limb.parent!).invert());
  limb.quaternion.setFromUnitVectors(v(rest).normalize(), way);
  limb.updateMatrixWorld(true);
}

/** Puts him in a pose, turned and looking so many degrees. */
export function strike(j: Joints, pose: Pose, [turn, look]: readonly [number, number]) {
  const yaw = (turn * Math.PI) / 180, away = Math.abs(yaw) > 1.7;
  // He turns about his own middle first and then leans, or lies down, as we see it.
  j.flight.quaternion.setFromEuler(new THREE.Euler(0, 0, pose.lean?.[1] ?? 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(pose.lean?.[0] ?? 0, yaw, 0, "YXZ")));
  j.body.rotation.set(0, 0, 0);
  j.head.rotation.set((pose.nod ?? 0) - (look * Math.PI) / 180, 0.1, pose.tilt ?? 0, "YXZ");
  j.eyes.scale.y = Math.max(0.1, pose.eyes ?? 1);
  j.scarf.rotation.z = pose.scarf ?? 0;
  const [near, folded, raised] = pose.wings;
  // The far wing opens as he turns from us: folded, it would be seen from its edge.
  const far = away || pose.eyes === 0 ? folded : folded * Math.max(0, 1 - Math.abs(turn) / 52);
  j.wings.forEach((wing, i) => { const side = i === 0 ? -1 : 1; wing.rotation.set(pose.flat ?? 0, side * (side === 1 ? far : near), side * raised, "ZYX"); });
  j.feet.forEach((leg, i) => leg.rotation.set(pose.legs[i]![0], 0, (i === 0 ? -1 : 1) * pose.legs[i]![1]));
  j.flight.updateMatrixWorld(true);
  aim(j.arm, [0.203, 0, 0.081], pose.swaps === true ? [pose.arm[0], pose.arm[1] + look / 40, pose.arm[2]] : pose.arm);
  aim(j.hand, [-0.107, -0.135, 0.074], pose.hand);
  if (pose.swaps === true) {
    j.hand.add(j.lantern);
    j.lantern.position.set(-0.108, -0.137, 0.075);
    j.lantern.updateMatrixWorld(true);
  }
  // The lantern hangs straight whatever holds it, its star to us, or away with him.
  j.lantern.quaternion.copy(turnOf(j.lantern.parent!).invert().multiply(new THREE.Quaternion().setFromAxisAngle(up, away ? 2.7 : 0.2)));
  j.flight.updateMatrixWorld(true);
}

/** An open hand at the end of an arm, four fingers and a thumb spread. `side`: which way its thumb goes. */
function openHand(at: THREE.Object3D, end: V3, side: 1 | -1, lifted: { readonly tips: number; readonly big: number }) {
  const hand = new THREE.Group(), leather = new THREE.MeshStandardMaterial({ color: "#b0554a", roughness: 0.7 }), cuff = new THREE.MeshStandardMaterial({ color: "#ffa122", roughness: 0.7 });
  const add = (m: THREE.Material, shape: THREE.BufferGeometry) => { hand.add(new THREE.Mesh(shape, m)); };
  // Built with its fingers up and its palm toward us.
  add(leather, new THREE.SphereGeometry(1, 24, 16).scale(0.05, 0.052, 0.026).translate(0, 0.03, 0));
  add(cuff, new THREE.TorusGeometry(0.036, 0.014, 10, 24).rotateX(Math.PI / 2).translate(0, -0.018, 0));
  for (const [i, long] of [0.05, 0.062, 0.058, 0.044].entries()) add(leather, new THREE.CapsuleGeometry(0.0145, long, 6, 12).translate(0, long / 2, 0).rotateZ(-side * (i - 1.5) * 0.2).rotateX(0.12).translate(side * (i - 1.5) * 0.026, 0.062, 0.002));
  add(leather, new THREE.CapsuleGeometry(0.0155, 0.04, 6, 12).translate(0, 0.02, 0).rotateZ(side * 1.05).translate(-side * 0.036, 0.022, 0.006));
  hand.position.set(...end);
  at.add(hand);
  // Bent up at the wrist, its palm to us and its fingers `tips` toward us; pale in the palm, where the glove is worn.
  at.updateWorldMatrix(true, false);
  hand.quaternion.copy(turnOf(at).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(lifted.tips, 0, side * 0.16))));
  hand.scale.setScalar(lifted.big);
  add(new THREE.MeshStandardMaterial({ color: "#ffc48e", roughness: 0.8 }), new THREE.SphereGeometry(1, 24, 16).scale(0.036, 0.036, 0.012).translate(0, 0.03, 0.019));
}

/** What light falls on a figure from the painting, each as where it comes from and how strong it is there. */
function warmth(cast: Cast, f: Figure) {
  const cx = f.x, cy = f.y - f.h * 0.5;
  return cast.lights.map((l) => {
    const dx = l.x - cx, dy = cy - l.y, d = Math.hypot(dx, dy);
    return { x: dx / Math.max(1, d), y: dy / Math.max(1, d), color: l.color ?? FLAME.edge, k: d < f.h * 0.45 ? 0 : l.a * Math.max(0, 1 - d / (l.r * 1.7)) ** 1.2 };
  }).filter((l) => l.k > 0.04).sort((a, b) => b.k - a.k).slice(0, 3);
}

let gl: THREE.WebGLRenderer | null = null;
const flatten = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const pen = c.getContext("2d")!; pen.imageSmoothingQuality = "high"; return [c, pen] as const; };

export function drawFigure(cast: Cast, f: Figure): { readonly url: string; readonly sprite: Sprite } {
  gl ??= new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  const renderer = gl;
  renderer.setPixelRatio(1);
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const n = nights[cast.act - 1]!, isPip = f.who === "pip", lit = isPip && f.stance !== "fallen", mirrored = f.flip === true;
  const scene = new THREE.Scene(), stand = new THREE.Group(), side = mirrored ? -1 : 1;
  scene.add(stand);
  const pip = isPip ? makePip() : null, foe = pip === null ? makeFoe(f.who) : null;
  const root = pip?.root ?? foe!.root;
  stand.add(root);
  const pose = POSES[f.stance];
  if (pip !== null) {
    pip.light(lit ? 1 : 0);
    // His feelers hang, as at the end of a fight that went badly.
    if (f.stance === "fallen") pip.worn(2);
    pip.animate(0, 0, 0);
    strike(pip.joints, pose, f.look);
    // Shut, they are a thin line that gives no light.
    if (pose.eyes === 0) for (const lid of pip.joints.eyes.children) ((lid as THREE.Mesh).material = ((lid as THREE.Mesh).material as THREE.MeshBasicMaterial).clone()).color.setScalar(0.3);
    const held = pose.open === "both" ? { tips: 0.4, big: 1 } : { tips: 0.45, big: 1.5 };
    if (pose.open !== undefined) openHand(pip.joints.hand, [-0.112, -0.142, 0.078], -1, held);
    if (pose.open === "both") openHand(pip.joints.arm, [0.235, 0, 0.097], 1, held);
  } else foe!.animate(2.2, 0, 0, null, {});
  scene.updateMatrixWorld(true);

  // ---- the parts, and the ground under the lowest of them
  const partOf = (o: THREE.Object3D): Part => {
    if (pip === null) return "body";
    const j = pip.joints;
    for (let p: THREE.Object3D | null = o; p !== null; p = p.parent) {
      if (p === j.lantern) return "lantern";
      if (p === j.eyes) return "eyes";
      if (p === j.head) return "head";
      if (p === j.scarf) return "scarf";
      if (j.wings.includes(p as THREE.Group)) return "wings";
    }
    return "body";
  };
  const meshes: { readonly mesh: THREE.Mesh; readonly part: Part }[] = [];
  root.traverse((o) => { if (o instanceof THREE.Mesh) meshes.push({ mesh: o, part: partOf(o) }); });
  const floor = new THREE.Box3();
  const hangs = new Set<THREE.Object3D>();
  if (pose.edge === true) for (const foot of pip!.joints.feet) foot.traverse((o) => { hangs.add(o); });
  for (const { mesh, part } of meshes) if (pip === null || (part !== "wings" && part !== "lantern" && part !== "scarf" && !hangs.has(mesh))) floor.expandByObject(mesh, true);
  const ground = floor.min.y;
  if (pip !== null && pose.down !== undefined) {
    const l = pip.joints.lantern;
    root.attach(l);
    l.position.set(pose.down.at[0], ground + pose.down.at[1], pose.down.at[2]);
    // From above it is its lid we see, and a little of its glass.
    l.quaternion.setFromEuler(pose.lain === true ? new THREE.Euler(1.02, 0, pose.down.roll) : new THREE.Euler(0, 0.5, pose.down.roll));
    // It lies on its side about its own middle, not about its ring.
    l.updateMatrixWorld(true);
  }
  stand.scale.x = side;
  scene.updateMatrixWorld(true);

  // What stands behind the edge he leans over is not drawn; his arms reach over it.
  if (pip !== null && pose.behind !== undefined) {
    const { arm, hand, head } = pip.joints, edge = new THREE.Plane(up, -pose.behind), over = (o: THREE.Object3D | null): boolean => o !== null && (o === arm || o === hand || o === head || over(o.parent));
    renderer.localClippingEnabled = true;
    for (const { mesh } of meshes) if (!over(mesh)) (mesh.material = (mesh.material as THREE.Material).clone()).clippingPlanes = [edge];
  }

  // ---- how it is seen: `unit` of its own measures are one of its heights on the page
  const whole = new THREE.Box3().setFromObject(root, true), unit = isPip ? PIP_TALL : Math.max(whole.max.y - whole.min.y, (whole.max.x - whole.min.x) / LONG);
  const { near, at: lookAt = 0, roll = 0 } = f.eye ?? {}, down = pose.lain === true ? 0 : f.eye?.down === undefined ? DOWN : THREE.MathUtils.degToRad(f.eye.down), far = (near ?? 20) * unit;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 60 * unit), middle = isPip ? 0 : (whole.max.x + whole.min.x) / 2, eye = new THREE.Vector3(middle, ground, 0), aimed = new THREE.Vector3(middle, ground + lookAt * unit, 0);
  camera.position.set(middle, aimed.y + Math.sin(down) * far, Math.cos(down) * far);
  // From straight above, what is behind him is at the top of the page.
  if (down > 1.4) camera.up.set(0, 0, -1);
  camera.lookAt(aimed);
  if (roll !== 0) camera.rotateZ(THREE.MathUtils.degToRad(-roll));
  camera.updateMatrixWorld(true);
  const above = down > 1.2;
  /** A direction as we see it, for an eye of its own; as the paintings' common eye has it, it is the world's. */
  const toUs = (a: V3): THREE.Vector3 => (f.eye === undefined ? v(a) : v(a).applyQuaternion(camera.quaternion));
  /** On the page, in his measure: what is nearer than he is stands larger there. */
  const flat = (p: THREE.Vector3) => { const q = p.clone().applyMatrix4(camera.matrixWorldInverse), k = near === undefined ? 1 : far / Math.max(0.01, -q.z); return { x: q.x * k, y: q.y * k }; };
  const feet = flat(eye);
  /** Across and up from the feet, in heights. */
  const seen = (p: THREE.Vector3): [number, number] => { const q = flat(p); return [(q.x - feet.x) / unit, (q.y - feet.y) / unit]; };
  const across: number[] = [], over: number[] = [], corner = new THREE.Vector3();
  for (const { mesh } of meshes) {
    const at = mesh.geometry.getAttribute("position");
    for (let i = 0; i < at.count; i += 3) { const [x, y] = seen(corner.fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld)); across.push(x); over.push(y); }
  }
  const room = 0.07, l = Math.min(...across) - room, r = Math.max(...across) + room, t = Math.max(...over) + room, b = Math.min(...over, -0.02) - 0.13;
  if (near === undefined) {
    Object.assign(camera, { left: feet.x + l * unit, right: feet.x + r * unit, top: feet.y + t * unit, bottom: feet.y + b * unit });
    camera.updateProjectionMatrix();
  } else {
    const k = 0.05 / far, close = 0.05;
    camera.projectionMatrix.makePerspective((feet.x + l * unit) * k, (feet.x + r * unit) * k, (feet.y + t * unit) * k, (feet.y + b * unit) * k, close, far + 20 * unit);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  const fine = pose.lain === true ? LAIN : f.eye === undefined ? FINE : near === undefined ? Math.min(FINE, 300 / f.h) : 0.78, w = Math.round((r - l) * f.h * fine), h = Math.round((t - b) * f.h * fine), SS = 3;
  renderer.setSize(w * SS, h * SS, false);
  const share = (p: THREE.Vector3): readonly [number, number] => { const [x, y] = seen(p); return [+((x - l) / (r - l)).toFixed(3), +((t - y) / (t - b)).toFixed(3)]; };

  // ---- the painting's light
  const tone = (hex: string, toward: string, k: number) => new THREE.Color(hex).lerp(new THREE.Color(toward), k);
  const mx = cast.moon === null ? -0.5 : THREE.MathUtils.clamp((cast.moon[0] - f.x) / 700, -1, 1);
  const moon = new THREE.DirectionalLight(tone(n.moon, n.rim, 0.65), cast.moon === null ? 1.5 : cast.act === 3 ? 1.7 : 3.1);
  moon.position.copy(toUs([mx * 5, 5.4, pose.lain === true ? 1.5 : -5]));
  const sky = new THREE.HemisphereLight(tone(n.haze, "#9fc4ff", 0.35), tone(n.mid, n.low, 0.4), isPip ? 0.8 : 1.15);
  if (pose.lain === true) sky.position.set(0, 0.3, 1);
  scene.add(moon, sky);
  // With his lantern out he has the moon alone.
  if (isPip && !lit) {
    const pale = new THREE.DirectionalLight(tone(n.moon, n.rim, 0.4), 2);
    pale.position.set(mx * 4, 3.4, 4);
    scene.add(pale);
  }
  const fires = warmth(cast, f);
  for (const { x, y, k, color } of fires) {
    const fire = new THREE.DirectionalLight(color, 3.4 * k);
    fire.position.copy(toUs([x * 5, y * 5 + 0.6, 2.4]));
    scene.add(fire);
  }
  const lamp = new THREE.Vector3(), lantern = new THREE.PointLight("#ffb75a", 0, 3, 0.5);
  if (lit) {
    pip!.lamp.getWorldPosition(lamp);
    const back = Math.abs(f.look[0]) > 97;
    if (f.eye === undefined) lantern.position.set(lamp.x, lamp.y + 0.05, back ? lamp.z + 0.1 : Math.max(0.42, lamp.z + 0.3));
    else lantern.position.copy(lamp).add(toUs([0, 0.05, 0.3]));
    scene.add(lantern);
  }
  /** `high`: how high the lantern's flame stands, 0 to 1. */
  const burn = (high: number) => {
    if (!lit) return;
    lantern.intensity = 4.6 * (0.42 + 0.58 * high);
    pip!.light(0.55 + 0.45 * high);
    for (const { mesh, part } of meshes) if (part === "lantern" && mesh.material instanceof THREE.MeshBasicMaterial) mesh.material.color.setScalar(0.72 + 0.4 * high);
  };

  // ---- the cells
  const order: readonly Part[] = pip === null ? ["body"] : Math.abs(f.look[0]) > 97 || above ? ["scarf", "body", "head", "eyes", "lantern", "wings"] : PARTS;
  const hidden = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
  const show = (which: (p: Part) => boolean) => { for (const { mesh, part } of meshes) mesh.visible = which(part); };
  const cells: { readonly name: string; readonly at: HTMLCanvasElement }[] = [];
  const cut = (name: string, blur = 0) => {
    const [c, pen] = flatten(w, h);
    if (blur > 0) pen.filter = `blur(${blur}px)`;
    pen.drawImage(renderer.domElement, 0, 0, w, h);
    cells.push({ name, at: c });
    return pen;
  };
  // Flat on it, or down what he sits on the edge of, his shadow is his own shape, a little away from the light and soft.
  if (pose.lain === true || pose.edge === true) {
    const key = fires[0] ?? { x: 0, y: 1 }, over = pose.edge === true, far = f.h * fine * (over ? 0.1 : 0.035);
    show(() => true);
    renderer.autoClear = true;
    renderer.render(scene, camera);
    const [c, pen] = flatten(w, h);
    pen.filter = `brightness(0) blur(${(f.h * fine * 0.022).toFixed(1)}px)`;
    pen.globalAlpha = over ? 0.5 : 0.72;
    pen.drawImage(renderer.domElement, -key.x * far, key.y * far, w, h);
    // Off an edge it falls only on what is under it.
    if (over) pen.clearRect(0, 0, w, h * share(eye)[1]);
    cells.push({ name: "shade", at: c });
  } else if (pip !== null && pose.aloft !== true) {
    // Its shadow on the ground, away from the strongest light: its own lantern's where the painting has none.
    const key = fires[0], sun = new THREE.DirectionalLight("#fff", 1), from = key !== undefined && key.k > 0.12 ? { x: key.x, y: key.y, k: Math.min(1, 0.5 + key.k) } : { x: side * 0.8, y: 0.5, k: 0.42 };
    const high = THREE.MathUtils.clamp(Math.atan2(Math.abs(from.y), Math.abs(from.x) + 0.001), 0.5, 1.15);
    if (above) sun.position.copy(toUs([from.x * 2.4, from.y * 2.4, 4])).add(new THREE.Vector3(0, ground, 0));
    else sun.position.set(Math.sign(from.x) * Math.cos(high) * 4, Math.sin(high) * 4 + ground, -1.5);
    sun.target.position.set(0, ground, 0);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.1, far: 12 });
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.radius = 3;
    const floorOf = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ opacity: 0.62 * from.k }));
    floorOf.rotation.x = -Math.PI / 2;
    floorOf.position.y = ground + 0.002;
    floorOf.receiveShadow = true;
    scene.add(sun, sun.target, floorOf);
    show(() => true);
    const kept = new Map<THREE.Material, readonly [boolean, boolean]>();
    for (const { mesh } of meshes) {
      mesh.castShadow = true;
      const m = mesh.material as THREE.Material;
      if (!kept.has(m)) kept.set(m, [m.colorWrite, m.depthWrite]);
      Object.assign(m, { colorWrite: false, depthWrite: false });
    }
    renderer.autoClear = true;
    renderer.render(scene, camera);
    const pen = cut("shade", f.h * fine * 0.016);
    // It thins out with its distance, and is darkest right under him.
    const [fx, fy] = share(eye), W0 = w * fx, H0 = h * fy, reach = f.h * fine;
    pen.filter = "none";
    pen.save();
    pen.globalCompositeOperation = "destination-in";
    pen.translate(W0, H0);
    pen.scale(1, above ? 1 : 0.4);
    const thin = pen.createRadialGradient(0, 0, reach * 0.12, 0, 0, reach * 0.8);
    thin.addColorStop(0, "#000"); thin.addColorStop(0.55, "rgb(0 0 0 / 0.7)"); thin.addColorStop(1, "rgb(0 0 0 / 0)");
    pen.fillStyle = thin;
    pen.fillRect(-w * 2, -h * 4, w * 4, h * 8);
    pen.restore();
    const prone = f.stance === "sleeps" || f.stance === "dozes" || f.stance === "fallen", spread = reach * (prone ? 0.46 : f.stance === "sits" ? 0.26 : 0.2);
    pen.save();
    pen.globalCompositeOperation = "destination-over";
    pen.translate(prone ? w * share(floor.getCenter(new THREE.Vector3()).applyMatrix4(stand.matrixWorld))[0] : W0, H0);
    pen.scale(1, prone ? 0.14 : 0.2);
    const under = pen.createRadialGradient(0, 0, 0, 0, 0, spread);
    under.addColorStop(0, "rgb(0 0 0 / 0.6)"); under.addColorStop(0.5, "rgb(0 0 0 / 0.42)"); under.addColorStop(1, "rgb(0 0 0 / 0)");
    pen.fillStyle = under;
    if (!above) pen.fillRect(-spread, -spread, spread * 2, spread * 2);
    pen.restore();
    for (const [m, [colorWrite, depthWrite]] of kept) Object.assign(m, { colorWrite, depthWrite });
    scene.remove(sun, sun.target, floorOf);
  }
  renderer.autoClear = false;
  const flames: readonly (readonly [string, number])[] = lit ? [["", 1], ["-low", 0]] : [["", 1]];
  for (const [suffix, high] of flames) {
    burn(high);
    order.forEach((part, i) => {
      if (part === "eyes" && suffix !== "") return;
      renderer.clear();
      if (i > 0) {
        // What stands before it hides it.
        const done: readonly Part[] = order.slice(0, i).filter((p) => p !== "wings");
        show((p) => done.includes(p));
        scene.overrideMaterial = hidden;
        renderer.render(scene, camera);
        scene.overrideMaterial = null;
      }
      show((p) => p === part);
      renderer.render(scene, camera);
      cut(part + suffix);
    });
  }
  // The whole of it once more for the water to give back, broken by its small waves.
  if (f.mirror !== undefined) {
    burn(1);
    renderer.clear();
    show(() => true);
    renderer.render(scene, camera);
    const [c, pen] = flatten(w, h), [soft, softPen] = flatten(w, h);
    softPen.drawImage(renderer.domElement, 0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const down = (h - y) / h, sway = (Math.sin(y * 0.55) + 0.6 * Math.sin(y * 0.23 + 1)) * (0.6 + 3.2 * down) * (w / 300);
      pen.drawImage(soft, 0, y, w, 1, sway, y, w, 1);
    }
    cells.push({ name: "mirror", at: c });
  }

  const inUse = cells.filter(({ at }) => { const d = at.getContext("2d")!.getImageData(0, 0, w, h).data; for (let i = 3; i < d.length; i += 4) if (d[i]! > 8) return true; return false; });
  const cols = Math.ceil(Math.sqrt(inUse.length)), rows = Math.ceil(inUse.length / cols), [sheet, ink] = flatten(cols * w, rows * h);
  inUse.forEach(({ at }, i) => ink.drawImage(at, (i % cols) * w, Math.floor(i / cols) * h));
  const spot = (o: THREE.Object3D, dy = 0) => o.localToWorld(new THREE.Vector3(0, dy, 0));
  const j = pip?.joints, still = [0.5, 0.5] as const;
  const sprite: Sprite = {
    box: [+l.toFixed(3), +(-t).toFixed(3), +(r - l).toFixed(3), +(t - b).toFixed(3)], cells: inUse.map((c) => c.name), across: cols,
    foot: share(eye), neck: j === undefined ? still : share(spot(j.head, -0.13)), hook: j === undefined ? still : share(spot(j.lantern)), face: j === undefined ? still : share(spot(j.eyes)),
    flame: j === undefined ? still : share(pip!.lamp.getWorldPosition(new THREE.Vector3())), lit: lit ? 1 : 0,
  };
  scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
  // A large one is pressed harder: it comes with the page.
  let url = sheet.toDataURL("image/webp", f.eye === undefined ? 0.8 : 0.7);
  for (let q = 0.7; pose.lain === true && url.length * 0.75 > HEAVIEST && q > 0.3; q -= 0.1) url = sheet.toDataURL("image/webp", q);
  return { url, sprite };
}
