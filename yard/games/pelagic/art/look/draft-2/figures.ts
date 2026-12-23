import * as T from "three";
import { jelly } from "./places.ts";
import { agnes, giant } from "./visitors.ts";
import { shell } from "./shells.ts";
import { maw } from "./hunters.ts";
import { whale } from "./whale.ts";
import { fish } from "./fish.ts";
import { forms } from "./forms.ts";
import { type Animal, type Family, motion, type Parts, type Pose } from "./motion.ts";
import { octopus, squid } from "./cephalopods.ts";
import type { Optics } from "./engraving.ts";

export type Actor = Parts & {
  id: Animal;
  pose?: Pose;
  family?: Family;
  x: number;
  base: number;
  width: number;
  height?: number;
  face?: 1 | -1;
  roll?: number;
  yaw?: number;
  fog?: number;
  line?: number;
  rim?: number;
  z?: number;
};
export function figure(actor: Actor, optics: Optics, solo = false) {
  const { id, pose = "idle", x, base, width, height = optics.h, face = 1 } = actor;
  const m = motion(id, pose, actor.family);
  const o = {
    ...optics,
    dir: face,
    fog: actor.fog ?? 0,
    rim: actor.rim ?? (id === "maren" ? 1.26 : .73),
    flash: m.flash * (actor.cold ? .47 : 1),
    thickness: optics.thickness * (actor.line ?? (id === "maren" ? 1.17 : 1)),
  };
  const r = forms(o, solo || (!optics.outlineOnly && width > 510));
  if (id === "jelly") jelly(r, 0, 0, 0, 1);
  else if (id === "maren") octopus(r, m, actor);
  else if (id === "carmine" || id === "rank") squid(r, m, id === "carmine", !!actor.cold, !!actor.signal);
  else if (id === "isopod" || id === "crab") shell(r, id === "crab", m);
  else if (id === "agnes") agnes(r, m);
  else if (id === "giant") giant(r, m);
  else if (id === "glim" || id === "lamp" || id === "gulper") maw(r, id, m);
  else if (id === "whale") whale(r, !!actor.mat);
  else fish(r, id, m, actor);
  r.root.rotation.order = "YXZ";
  r.root.rotation.y = (actor.yaw ?? -.16) + m.yaw;
  r.root.rotation.z = (actor.roll ?? 0) + m.roll;
  const box = new T.Box3().setFromObject(r.root, true);
  const size = box.getSize(new T.Vector3()), center = box.getCenter(new T.Vector3());
  const scale = Math.min(width / size.x, height / size.y);
  const holder = new T.Group();
  holder.add(r.root);
  holder.scale.set(face * scale, scale, scale);
  holder.position.set(x - scale * face * center.x, optics.h - base - scale * box.min.y, actor.z ?? 0);
  if (id !== "whale") {
    const origin = holder.position.clone();
    const travel = pose === "leave" ? 1.9 : .48;
    const swim = pose === "leave" && (id === "isopod" || id === "crab");
    // Pose frames are registered on their baseline. During playback the pose also
    // carries the animal's displacement, including a retreat through the haze.
    r.ticks.push((t) => {
      const u = Math.min(1, Math.max(0, t / travel));
      const f = pose === "leave" ? u * u : u * u * (3 - 2 * u);
      const stride = swim ? .033 * Math.sin(12 * t) : .019 * (Math.sin(t * 1.41 + x * .016) - Math.sin(x * .016));
      holder.position.x = origin.x + face * m.dx * scale * f;
      holder.position.y = origin.y + scale * (stride + f * m.dy);
      if (pose === "leave") {
        holder.position.z = origin.z - f * width;
        holder.scale.set(face * scale, scale, scale).multiplyScalar(1 - .33 * f);
        r.fade(o.fog + (1 - o.fog) * f * f);
      }
      r.root.rotation.z = (actor.roll ?? 0) + m.roll + .024 * Math.sin(t * 1.5);
    });
  }
  return {
    actor,
    r,
    holder,
    box: { left: x - size.x * scale / 2, right: x + size.x * scale / 2, top: base - size.y * scale, bottom: base },
  };
}
export function camera(w: number, h: number) {
  const cam = new T.OrthographicCamera(0, w, h, 0, .1, 12000);
  cam.position.z = 4800;
  return cam;
}
export function release(scene: T.Object3D) {
  const resources = new Set<T.Material | T.BufferGeometry>();
  scene.traverse((o) => {
    if (o instanceof T.Mesh) {
      resources.add(o.geometry);
      resources.add(o.material);
    }
  });
  for (const res of resources) res.dispose();
}
export function soloActor(id: Animal, pose: string, w: number, h: number): Actor {
  return {
    id,
    pose: pose.startsWith("idle") ? "idle" : pose as Pose,
    arms: pose === "idle-seven" ? 7 : 8,
    torn: pose === "idle-torn",
    ...(id === "agnes" ? { rim: .64 } : id === "giant" ? { rim: .51 } : {}),
    face: ["carmine", "rank", "isopod", "glim", "gulper", "lamp", "broadbill", "giant"].includes(id) ? -1 : 1,
    x: w * (id === "glim" ? .547 : .5),
    base: h * .878,
    width: w * (id === "glim" ? .827 : .914),
    height: h * .805,
  };
}
