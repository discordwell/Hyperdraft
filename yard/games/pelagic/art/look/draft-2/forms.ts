import * as T from "three";
import { burin, type Light, type Optics, Skin } from "./engraving.ts";

export type Point = [number, number, number];
export type Knot = [number, number, number, number, number?];
export function random(seed: number) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
}
const vec = (p: Point | Knot) => new T.Vector3(p[0], p[1], p[2]);
export function surface(m: number, n: number, vertex: (u: number, v: number) => T.Vector3, loop = true) {
  const xyz: number[] = [], uv: number[] = [], indices: number[] = [];
  for (let i = 0; i <= m; i++) {
    for (let j = 0; j <= n; j++) {
      const k = i * (n + 1) + j;
      xyz.push(...vertex(i / m, j / n).toArray());
      uv.push(i / m, j / n);
      if (i < m && j < n) indices.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  if (loop) {
    const a = g.getAttribute("normal");
    for (let i = 0; i <= m; i++) {
      const k = i * (n + 1);
      const avg = new T.Vector3().fromBufferAttribute(a, k).add(new T.Vector3().fromBufferAttribute(a, k + n))
        .normalize();
      for (const j of [k, k + n]) a.setXYZ(j, avg.x, avg.y, avg.z);
    }
  }
  return g;
}
export type Rig = ReturnType<typeof forms>;
export function forms(optics: Optics, detail = true) {
  const pigment = burin(optics);
  const root = new T.Group(), lights: Light[] = [], ticks: ((t: number) => void)[] = [];
  const live = optics.outlineOnly;
  const sphere = new T.SphereGeometry(1, detail ? 44 : live ? 18 : 22, detail ? 30 : live ? 12 : 14);
  const seed = new T.SphereGeometry(1, detail ? 12 : live ? 6 : 8, detail ? 9 : live ? 4 : 6);
  function add(parent: T.Object3D, geo: T.BufferGeometry, tone: number, style: number, line: number) {
    const a = new T.Mesh(geo, pigment.material(tone, style));
    if (line > 0 && optics.thickness > 0) {
      const edge = new T.Mesh(geo, pigment.material(0, 0, line));
      // The silhouette goes behind the entire animal. Its own overlapping parts
      // retain curved shading without a separate border on each joint.
      if (optics.outlineOnly) edge.renderOrder = 1;
      a.add(edge);
    }
    parent.add(a);
    return a;
  }
  function ball(parent: T.Object3D, at: Point, r: Point, tone = 154, style: number = 0, line = 1, tilt = 0) {
    const mesh = add(
      parent,
      Math.max(...r) < .068 || (live && Math.max(...r) < .19 && line < .85) ? seed : sphere,
      tone,
      style,
      line,
    );
    mesh.position.set(...at);
    mesh.scale.set(...r);
    mesh.rotation.z = tilt;
    return mesh;
  }
  function tube(
    parent: T.Object3D,
    knots: Knot[],
    tone = 161,
    style: number = 0,
    line = .8,
    quality = 1,
    curl = false,
  ) {
    const path = new T.CatmullRomCurve3(knots.map(vec), false, "catmullrom", .48);
    const radii = new T.CatmullRomCurve3(
      knots.map((p) => new T.Vector3(p[3], p[4] ?? p[3], 0)),
      false,
      "catmullrom",
      .45,
    );
    // A fine crease has a subpixel cross section. Spend vertices on the
    // path and reserve the roundest profiles for the mantle and bodies.
    const fine = live && knots.every((q) => q[3] < .055);

    const steps = Math.max(
      knots.length - 1,
      Math.ceil((detail ? 6 : fine ? 1.16 : curl ? 3.56 : live ? 1.96 : 3.5) * (knots.length - 1) * quality),
    );
    const sides = fine ? 5 : Math.max(7, Math.round((detail ? 28 : live ? 8 : 13) * quality));
    let mid = new T.Vector3(), b = mid, c = mid;
    const geo = surface(steps, sides, (u, v) => {
      if (v === 0) {
        mid = path.getPoint(u);
        const a = path.getTangent(u), r = radii.getPoint(u);
        b = new T.Vector3(-a.y, a.x, 0).normalize();
        c = a.clone().cross(b).multiplyScalar(Math.max(.0001, r.y));
        b.multiplyScalar(Math.max(.0001, r.x));
      }
      const f = v * Math.PI * 2;
      return mid.clone().addScaledVector(b, Math.cos(f)).addScaledVector(c, Math.sin(f));
    });
    return add(parent, geo, tone, style, line);
  }
  function stroke(parent: T.Object3D, points: Point[], r = .009, tone = 65) {
    return tube(
      parent,
      points.map((p, i) => [...p, (i === 0 || i === points.length - 1) ? .0002 : r]),
      tone,
      Skin.flat,
      0,
      .44,
    );
  }
  // A fin is a closed, fluted membrane stretched over a curved fan of rays.
  function fin(parent: T.Object3D, base: Point, edge: Point[], tone = 150, depth = .05, rayCount = 12) {
    const path = new T.CatmullRomCurve3(edge.map(vec)), origin = vec(base);
    const steps = (edge.length - 1) * (detail ? 15 : live ? 2 : 6);
    const geo = surface(steps, detail ? 18 : live ? 6 : 10, (u, v) => {
      const f = v * 2 * Math.PI, s = .5 - .5 * Math.cos(f);
      const rib = 1 + (optics.outlineOnly ? .029 : .16) * Math.cos(u * rayCount * 6.283);
      const point = origin.clone().lerp(path.getPoint(u), s);
      point.z += depth * Math.sin(f) * Math.pow(Math.max(.0001, Math.sin(u * Math.PI)), .48) * rib;
      return point;
    });
    // Keep both faces visible irrespective of the ray order.
    const fan = add(parent, geo, tone, Skin.ray, 0);
    fan.material.side = T.DoubleSide;
    tube(
      parent,
      edge.map((p) => [...p, .0075]),
      optics.outlineOnly ? 133 : optics.white ? 230 : 57,
      Skin.flat,
      .71,
      .58,
    );
    for (let j = 1; j < rayCount; j += optics.outlineOnly ? 4 : detail ? 1 : 2) {
      const u = j / rayCount, tip = path.getPoint(u), k = origin.clone().lerp(tip, .64);
      k.z += depth * 1.1 * Math.sqrt(Math.sin(u * Math.PI));
      stroke(parent, [base, k.toArray(), tip.toArray()], .004, optics.white ? 168 : 103);
    }
    return fan;
  }
  function pivot(parent: T.Object3D, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function light(parent: T.Object3D, at: Point, r: number, power = 1) {
    const target = ball(parent, at, [r, r, r], 190, Skin.glow, 0);
    lights.push({ target, radius: r, power });
    return target;
  }
  function sway(node: T.Object3D, amp: number, phase = 0, speed = 1.5) {
    const z = node.rotation.z;
    ticks.push((t) => node.rotation.z = z + amp * (Math.sin(speed * t + phase) - Math.sin(phase)));
  }
  return {
    root,
    add,
    lights,
    ticks,
    ball,
    tube,
    stroke,
    fin,
    pivot,
    light,
    sway,
    detail,
    fade: pigment.fade,
    beacon: pigment.beacon,
    update(t: number) {
      pigment.clock.value = t;
      for (const fn of ticks) fn(t);
    },
  };
}

// Paired lens, iris, lid, pupil and a pair of reflected pinpoints.
export function eye(
  r: Rig,
  parent: T.Object3D,
  at: Point,
  size: number,
  kind: "bar" | "round" | "cloud" | "squid" = "round",
  lid = 0,
  palePupil = false,
) {
  const g = r.pivot(parent, ...at);
  g.scale.setScalar(size);
  const bar = kind === "bar", cloud = kind === "cloud", squid = kind === "squid";
  r.ball(g, [0, 0, 0], [1.15, 1.1, .76], bar ? 147 : 111, 0, .7);
  const lens = r.pivot(g, .04, -.035, .39);
  lens.scale.y = Math.max(.06, 1 - lid);
  r.ball(lens, [0, 0, .06], [1, .96, .57], 62, Skin.flat, .53);
  r.ball(lens, [.02, 0, .14], [.885, .85, .56], cloud ? 151 : 213, 0, 0);
  if (!cloud) {
    if (bar) {
      r.ball(lens, [.10, -.02, .62], [.77, .26, .16], 30, Skin.pupil, 0, .07);
      r.ball(lens, [.3, -.02, .70], [.33, .32, .085], 30, Skin.pupil, 0);
    } else {r.ball(
        lens,
        [.16, 0, .48],
        [squid ? .70 : .61, .69, .33],
        palePupil ? 54 : 30,
        palePupil ? Skin.flat : Skin.pupil,
        0,
      );}
    r.ball(lens, [-.20, .31, .76], [.185, .16, .06], 241, Skin.flat, 0);
    r.ball(lens, [.41, .22, .80], [.105, .105, .04], 180, Skin.glow, 0);
    r.stroke(lens, [[-.52, -.50, .53], [-.23, -.71, .52], [.32, -.65, .51], [.60, -.41, .54]], .033, 240);
  } else r.light(lens, [.26, .07, .70], .12, 1.1);
  if (bar || squid) {
    r.tube(
      g,
      [[-1, .54, .30, .01], [-.69, .87, .42, .11], [.04, 1, .43, .14], [.89, .57, .43, .055], [
        1.1,
        .16,
        .26,
        .002,
      ]],
      bar ? 132 : 97,
      0,
      .28,
    );
  }
  return g;
}
