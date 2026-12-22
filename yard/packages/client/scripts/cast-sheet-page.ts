// The page cast-sheet.ts drives: one person of the 3D cast (src/stage/cast/) beside their painting, in the fight's light.

import * as THREE from "three";
import { light } from "../../shell/src/cinema/scene.tsx";
import type { Person } from "../src/stage/cast/kit.ts";
import { figure } from "../src/stage/cast/make.ts";
// @ts-expect-error cast-sheet.ts puts the person asked for here.
import * as file from "virtual:person";

export interface Moment {
  readonly name: string;
  readonly attack: number;
  readonly hit: number;
  readonly painting: string;
}
export interface Told {
  /** Idle, the attack and the hit; and the paintings past those three, where a person has more. */
  readonly sheet: string;
  readonly more: string | null;
  readonly plain: string;
  readonly film: string;
  readonly turned: string;
  readonly shape: string;
  readonly close: readonly string[];
  readonly match: readonly string[];
  readonly triangles: number;
  readonly ms: number;
}
type Box = readonly [x: number, y: number, w: number, h: number];

const GROUND = ["#5d5563", "#2d2833"] as const;
const who = Object.values(file as Record<string, unknown>).find((v): v is Person => typeof v === "object" && v !== null && "build" in v && "frame" in v)!;

const image = (src: string): Promise<HTMLImageElement> => new Promise((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = () => no(new Error("a painting did not load"));
  i.src = src;
});
const board = (w: number, h: number): CanvasRenderingContext2D => {
  const c = document.createElement("canvas");
  c.width = Math.round(w);
  c.height = Math.round(h);
  return c.getContext("2d", { willReadFrequently: true })!;
};
const ground = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void => {
  const fill = g.createLinearGradient(0, y, 0, y + h);
  fill.addColorStop(0, GROUND[0]);
  fill.addColorStop(1, GROUND[1]);
  g.fillStyle = fill;
  g.fillRect(x, y, w, h);
};

async function tell(moments: readonly Moment[], close: readonly Box[], show: boolean): Promise<Told> {
  const paintings = await Promise.all(moments.map((m) => image(m.painting)));
  const W = paintings[0]!.naturalWidth, H = paintings[0]!.naturalHeight, { anchor, baseline, top } = who.frame, tall = baseline - top;
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setClearColor(0, 0);
  const began = performance.now();
  const body = figure(who, (pose) => (show ? (moments.find((m) => m.name === pose)?.painting ?? null) : null));
  const ms = Math.round(performance.now() - began);
  const scene = new THREE.Scene();
  light(scene, { rim: 0x8ad8ff, key: 0xffdfad });
  const lamp = new THREE.PointLight(0xff9a53, 2.6, 7);
  lamp.position.set(-3, -0.08, 1.25);
  scene.add(lamp, body.root);
  let triangles = 0;
  body.root.traverse((n) => {
    if (n instanceof THREE.Mesh) triangles += (n.geometry as THREE.BufferGeometry).index!.count / 3;
  });
  if (show) await new Promise((r) => setTimeout(r, 400));
  /** The body at a moment, seen on a piece of the painting's canvas, `zoom` pixels to one of the painting's. */
  const shoot = ([x, y, w, h]: Box, zoom: number): HTMLCanvasElement => {
    renderer.setSize(Math.round(w * zoom), Math.round(h * zoom), false);
    const camera = new THREE.OrthographicCamera((x - anchor) / tall, (x + w - anchor) / tall, (baseline - y) / tall - 0.5, (baseline - y - h) / tall - 0.5, 0.01, 50);
    camera.position.z = 10;
    renderer.render(scene, camera);
    return canvas;
  };
  const see = (m: { readonly name?: string; readonly attack: number; readonly hit: number }, box: Box, zoom: number, yaw = 0): HTMLCanvasElement => {
    body.root.rotation.y = yaw;
    body.animate(0, 0, 0);
    body.animate(0, m.attack, m.hit, m.name);
    shoot(box, zoom);
    return canvas;
  };
  const whole: Box = [0, 0, W, H];
  const n = moments.length, k = Math.min(1, 2100 / (W * n));
  const shape = board(W * n * k, H * k);
  const match: string[] = [];
  moments.forEach((m, i) => {
    const x = Math.round(i * W * k), w = Math.round(W * k), h = Math.round(H * k);
    // The outlines, the body's without its lining: grey where both are, red where only the painting is, blue where only the body is.
    const a = board(w, h), b = board(w, h);
    a.drawImage(paintings[i]!, 0, 0, w, h);
    body.lined(false);
    b.drawImage(see(m, whole, k), 0, 0, w, h);
    body.lined(true);
    const p = a.getImageData(0, 0, w, h), q = b.getImageData(0, 0, w, h).data;
    let both = 0, either = 0;
    for (let j = 0; j < q.length; j += 4) {
      const one = p.data[j + 3]! > 128, two = q[j + 3]! > 128;
      if (one && two) both++;
      if (one || two) either++;
      const c = one && two ? [150, 150, 150] : one ? [230, 50, 40] : two ? [60, 110, 255] : [24, 22, 28];
      p.data.set([c[0]!, c[1]!, c[2]!, 255], j);
    }
    shape.putImageData(p, x, 0);
    match.push(`${m.name} ${((both / Math.max(1, either)) * 100).toFixed(0)}%`);
  });
  /** The paintings of some moments in a row, and the body at each below. */
  const sheetOf = (some: readonly Moment[]): string | null => {
    if (some.length === 0) return null;
    const fit = Math.min(1, 2400 / (W * some.length)), w = Math.round(W * fit), h = Math.round(H * fit), g = board(w * some.length, h * 2);
    some.forEach((m, i) => {
      ground(g, i * w, 0, w, h);
      ground(g, i * w, h, w, h);
      g.drawImage(paintings[moments.indexOf(m)]!, i * w, 0, w, h);
      // Drawn twice as large and brought down, as a fight on a sharp screen shows it.
      g.drawImage(see(m, whole, fit * 2), i * w, h, w, h);
    });
    return g.canvas.toDataURL("image/png");
  };
  const three = ["idle", moments[1]!.name, "hit"];
  const yaws = [-90, -50, -25, 0, 25, 50, 90, 180], wide = Math.max(W, H) * 0.9;
  const turned = board(yaws.length * wide * 0.32, H * 0.42);
  yaws.forEach((yaw, i) => {
    const w = wide * 0.32, x = i * w;
    ground(turned, x, 0, w, H * 0.42);
    turned.drawImage(see({ attack: 0, hit: 0 }, [anchor - (w / 0.42) / 2, 0, w / 0.42, H], 0.84, (yaw * Math.PI) / 180), x, 0, w, H * 0.42);
  });
  const closes = close.map((box) => {
    const zoom = Math.min(5, 640 / box[3], 900 / box[2]), w = Math.round(box[2] * zoom), h = Math.round(box[3] * zoom);
    const g = board(w * 2 + 8, h);
    ground(g, 0, 0, w * 2 + 8, h);
    g.drawImage(paintings[0]!, box[0], box[1], box[2], box[3], 0, 0, w, h);
    g.drawImage(see({ attack: 0, hit: 0 }, box, zoom), w + 8, 0);
    return g.canvas.toDataURL("image/png");
  });
  // The same moments in the colours they were modelled in.
  const bare = figure(who);
  scene.remove(body.root);
  scene.add(bare.root);
  const plain = board(W * n * k, H * k);
  moments.forEach((m, i) => {
    const x = Math.round(i * W * k), w = Math.round(W * k), h = Math.round(H * k);
    ground(plain, x, 0, w, h);
    bare.animate(0, m.attack, m.hit, m.name);
    plain.drawImage(shoot(whole, k), x, 0, w, h);
    bare.animate(0, 0, 0);
  });
  scene.remove(bare.root);
  scene.add(body.root);
  // The way there and back: each attack, then the hit, a frame every twentieth of a second.
  const strikes = moments.filter((m) => m.attack === 1), rows = strikes.length + 1, cells = 14, f = 1960 / cells / W;
  const film = board(1960, rows * H * f);
  let time = 1;
  body.root.rotation.y = 0;
  for (let row = 0; row < rows; row++) for (let i = 0; i < cells; i++) {
    const on = i > 0 && i < 7 ? (i < 3 ? 0.65 : 1) : 0;
    const blow = strikes[row];
    body.animate((time += 0.05), blow === undefined ? 0 : on, blow === undefined && on > 0 ? 1 : 0, blow !== undefined && on > 0 ? blow.name : "idle");
    ground(film, i * W * f, row * H * f, W * f, H * f);
    film.drawImage(shoot(whole, f * 2), i * W * f, row * H * f, W * f, H * f);
  }
  return { plain: plain.canvas.toDataURL("image/png"), film: film.canvas.toDataURL("image/png"), sheet: sheetOf(moments.filter((m) => three.includes(m.name)))!, more: sheetOf(moments.filter((m) => !three.includes(m.name))), shape: shape.canvas.toDataURL("image/png"), turned: turned.canvas.toDataURL("image/png"), close: closes, match, triangles, ms };
}

Object.assign(globalThis, { tell });
