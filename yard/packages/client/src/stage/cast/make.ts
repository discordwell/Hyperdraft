// One person on the stage: their body, built once and kept, with bones and paint of its own.

import * as THREE from "three";
import { Body, type Cast, type Person } from "./kit.ts";
import { paint } from "./paint.ts";

export interface Figure {
  readonly root: THREE.Group;
  /** When every painting has come. */
  readonly painted: Promise<void>;
  /** Whether the body's lining shows with it, as it does on the stage; a sculptor looks at the body without. */
  lined(on: boolean): void;
  /** `pose`, where the stage says it, is the painting the pose is wanted from: which attack, or `hit` for as long as it hurts. */
  animate(time: number, attack: number, hit: number, pose?: string): void;
}

/** Each person's body as it was built the first time they came on: building one takes a moment, and three of a kind may stand together. */
const built = new Map<Person, { readonly body: Body; readonly cast: Cast }>();

/**
 * A person a unit tall, as their painting is from its feet to its highest paint, standing about the middle of that height. `painting`
 * says where one of their paintings is (by its pose), or null: without them they wear the colours they were modelled in.
 */
export function figure(who: Person, painting: (pose: string) => string | null = () => null): Figure {
  let made = built.get(who);
  if (made === undefined) {
    const body = new Body(who.frame);
    who.build(body);
    made = { body, cast: body.cast(who.frame.canvas) };
    built.set(who, made);
  }
  const { baseline, top } = who.frame;
  const { geometry, paintings, foremost, body } = made.cast;
  const rig = made.body.rig();
  const { material, show, hurt } = paint(who.frame, foremost, who.frame.canvas, rig);
  const mesh = new THREE.SkinnedMesh(geometry, material);
  mesh.frustumCulled = false;
  for (const bone of rig.root) mesh.add(bone);
  mesh.bind(rig.skeleton, new THREE.Matrix4());
  material.addEventListener("dispose", () => rig.skeleton.dispose());
  const painted = Promise.all(paintings.map(async (pose, k) => {
    const url = painting(pose);
    // One that will not come leaves that pose in the colours the body was modelled in.
    const texture = url === null ? null : await new THREE.TextureLoader().loadAsync(url).catch(() => null);
    if (texture === null) return;
    texture.colorSpace = THREE.SRGBColorSpace;
    show(k, texture);
    material.addEventListener("dispose", () => texture.dispose());
  })).then(() => undefined);
  const root = new THREE.Group(), model = new THREE.Group();
  root.add(model);
  model.add(mesh);
  const tall = baseline - top;
  model.scale.setScalar(1 / tall);
  model.position.y = -0.5;
  const animate = (time: number, attack: number, hit: number, pose?: string): void => {
    rig.animate(time, attack, pose === "hit" ? 1 : hit, pose);
    hurt(hit * 0.05 + rig.hurt * 0.03);
  };
  animate(0, 0, 0);
  const lined = (on: boolean): void => geometry.setDrawRange(0, on ? Infinity : body);
  return { root, painted, lined, animate };
}
