// The pictures the night is made of, drawn once as the page starts: cloud, ripples, stars and the moon's face. And
// `Clay`, which gathers many small shapes into one mesh, so a whole coast is one thing to draw.

import * as THREE from "three";

export type Random = () => number;

/** Numbers from 0 to 1, the same ones every time for a seed. */
export function dice(seed: number): Random {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}

/** Soft noise that repeats at its edges, `size` across: `cells` lumps across its first layer, twice as many on each after. */
function tiling(size: number, cells: number, layers: number, random: Random): Float32Array {
  const out = new Float32Array(size * size);
  let weight = 0.5, total = 0;
  for (let layer = 0; layer < layers; layer++) {
    const n = cells << layer;
    const lattice = Float32Array.from({ length: n * n }, random);
    const step = n / size;
    for (let y = 0; y < size; y++) {
      const fy = y * step, y0 = Math.floor(fy), v = fy - y0, sv = v * v * (3 - 2 * v);
      const top = (y0 % n) * n, under = ((y0 + 1) % n) * n;
      for (let x = 0; x < size; x++) {
        const fx = x * step, x0 = Math.floor(fx), u = fx - x0, su = u * u * (3 - 2 * u);
        const a = x0 % n, b = (x0 + 1) % n;
        const high = lattice[top + a]! + (lattice[top + b]! - lattice[top + a]!) * su;
        const low = lattice[under + a]! + (lattice[under + b]! - lattice[under + a]!) * su;
        out[y * size + x]! += (high + (low - high) * sv) * weight;
      }
    }
    total += weight;
    weight *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i]! /= total;
  return out;
}

function tile(data: Uint8Array, size: number, format: THREE.PixelFormat): THREE.DataTexture {
  const map = new THREE.DataTexture(data, size, size, format);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

/** Cloud: how thick, 0 to 1. */
export function cloudMap(random: Random): THREE.DataTexture {
  const size = 512;
  const field = tiling(size, 4, 6, random);
  return tile(Uint8Array.from(field, (v) => Math.min(255, Math.max(0, (v - 0.18) * 400))), size, THREE.RedFormat);
}

/** Ripples: which way the water leans (red, green) and how high it stands (blue). */
export function rippleMap(random: Random): THREE.DataTexture {
  const size = 256;
  const field = tiling(size, 8, 4, random);
  const data = new Uint8Array(size * size * 4);
  const at = (x: number, y: number) => field[((y + size) % size) * size + ((x + size) % size)]!;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4;
    data[i] = 128 + 1500 * (at(x + 1, y) - at(x - 1, y));
    data[i + 1] = 128 + 1500 * (at(x, y + 1) - at(x, y - 1));
    data[i + 2] = 255 * Math.min(1, Math.max(0, (at(x, y) - 0.25) * 2));
    data[i + 3] = 255;
  }
  return tile(data, size, THREE.RGBAFormat);
}

function canvas(width: number, height: number): CanvasRenderingContext2D {
  const image = document.createElement("canvas");
  image.width = width;
  image.height = height;
  return image.getContext("2d")!;
}

/** The stars, white on black, the brightest with a small cross. */
export function starMap(random: Random): THREE.CanvasTexture {
  const pen = canvas(1024, 512);
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 950; i++) {
    const size = 0.55 + random() ** 9 * 1.7, x = random() * 1024, y = random() * 512;
    pen.globalAlpha = 0.25 + 0.75 * random();
    pen.fillStyle = random() < 0.2 ? "#ffe9c9" : random() < 0.4 ? "#bcd8ff" : "#fff";
    if (size > 1.35) {
      const halo = pen.createRadialGradient(x, y, 0, x, y, 7);
      halo.addColorStop(0, "#cfe6ff66");
      halo.addColorStop(1, "#cfe6ff00");
      pen.save();
      pen.fillStyle = halo;
      pen.fillRect(x - 7, y - 7, 14, 14);
      pen.restore();
      pen.fillRect(x - 0.35, y - 4, 0.7, 8);
      pen.fillRect(x - 4, y - 0.35, 8, 0.7);
    }
    pen.beginPath();
    pen.arc(x, y, size, 0, Math.PI * 2);
    pen.fill();
  }
  const map = new THREE.CanvasTexture(pen.canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return map;
}

/** The band of far stars over Act 3, from the horizon on the left to the top on the right; nothing at all for a night without one. */
export function bandMap(random: Random, shown: boolean): THREE.CanvasTexture {
  const [w, h] = shown ? [1536, 384] as const : [1, 1] as const, pen = canvas(w, h);
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, w, h);
  pen.globalCompositeOperation = "lighter";
  // Across it at `u`: its middle, which wanders, and how wide it lies there.
  const middle = (u: number) => h * (1.02 - u * 1.04) + 22 * Math.sin(u * 9 + 1) + 12 * Math.sin(u * 23);
  const spread = () => (random() + random() + random() - 1.5) / 1.5;
  const glow = (x: number, y: number, r: number, color: string) => {
    const light = pen.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, "#0000");
    pen.fillStyle = light;
    pen.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  if (shown) {
    for (let i = 0; i < 420; i++) {
      const u = random();
      glow(u * w, middle(u) + spread() * 88, 14 + random() ** 3 * 74, ["#7a68b01c", "#8d72d22c", "#6c86da26", "#c48fa622"][i % 4]!);
    }
    // Dust lies along the middle of it, darker than the light on either side.
    pen.globalCompositeOperation = "source-over";
    for (let i = 0; i < 90; i++) {
      const u = random();
      glow(u * w, middle(u) + 10 + spread() * 26, 10 + random() * 34, "#0a061638");
    }
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 2600; i++) {
      const u = random(), size = 0.4 + random() ** 12 * 1.5;
      pen.globalAlpha = 0.2 + 0.7 * random();
      pen.fillStyle = i % 5 === 0 ? "#ffd9cf" : "#dcd4ff";
      pen.fillRect(u * w, middle(u) + spread() * 100, size, size);
    }
  }
  return new THREE.CanvasTexture(pen.canvas);
}

/** The moon's face: how bright each part of it is, its dark seas and the few craters an eye picks out. Its edge is the sky's to draw. */
export function moonMap(random: Random): THREE.DataTexture {
  const size = 512;
  const seas = tiling(size, 2, 6, random), dust = tiling(size, 14, 4, random);
  const soft = (v: number, from: number, to: number) => { const u = Math.min(1, Math.max(0, (v - from) / (to - from))); return u * u * (3 - 2 * u); };
  const value = Float32Array.from(seas, (v, i) => 1.02 - soft(v, 0.47, 0.66) * 0.4 - (dust[i]! - 0.5) * 0.16);
  const crater = (cx: number, cy: number, r: number, deep: number) => {
    for (let y = Math.max(0, Math.floor(cy - r * 1.5)); y < Math.min(size, cy + r * 1.5); y++) for (let x = Math.max(0, Math.floor(cx - r * 1.5)); x < Math.min(size, cx + r * 1.5); x++) {
      const dx = (x - cx) / r, dy = (y - cy) / r, d = Math.hypot(dx, dy);
      if (d > 1.5) continue;
      const lit = (dx * 0.6 + dy * 0.8) / Math.max(d, 0.01);
      value[y * size + x]! += deep * (Math.exp(-(((d - 1) * 5) ** 2)) * (0.55 + 0.45 * lit) - 0.6 * soft(1 - d, 0, 0.5));
    }
  };
  for (let i = 0; i < 90; i++) crater(random() * size, random() * size, 3 + random() ** 4 * 26, 0.05 + random() * 0.07);
  return tile(Uint8Array.from(value, (v) => 255 * Math.min(1, Math.max(0.2, v * 0.94))), size, THREE.RedFormat);
}

/** A lump of cloud with soft edges, for the fog that lies on the water. */
export function fogMap(random: Random): THREE.DataTexture {
  const size = 256;
  const field = tiling(size, 3, 5, random);
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4, u = (x / size) * 2 - 1, v = (y / size) * 2 - 1;
    const edge = Math.max(0, 1 - u * u) * Math.max(0, 1 - v * v);
    data[i] = data[i + 1] = data[i + 2] = 255;
    data[i + 3] = 255 * Math.min(1, Math.max(0, (field[y * size + x]! - 0.3) * 2.6 * edge));
  }
  const map = tile(data, size, THREE.RGBAFormat);
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
  return map;
}

/** Many shapes in one mesh: each with a colour, smooth or cut in flat faces. */
export class Clay {
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly colors: number[] = [];

  add(shape: THREE.BufferGeometry, color: THREE.ColorRepresentation, flat = false): this {
    const cut = shape.index === null ? shape : shape.toNonIndexed();
    if (flat) cut.computeVertexNormals();
    const p = cut.getAttribute("position"), n = cut.getAttribute("normal"), c = new THREE.Color(color);
    for (let i = 0; i < p.count; i++) {
      this.positions.push(p.getX(i), p.getY(i), p.getZ(i));
      this.normals.push(n.getX(i), n.getY(i), n.getZ(i));
      this.colors.push(c.r, c.g, c.b);
    }
    shape.dispose();
    if (cut !== shape) cut.dispose();
    return this;
  }

  /** Points that have a colour each, three to a face. */
  dyed(positions: ArrayLike<number>, normals: ArrayLike<number>, colors: ArrayLike<number>): this {
    for (const [all, to] of [[positions, this.positions], [normals, this.normals], [colors, this.colors]] as const) for (let i = 0; i < all.length; i++) to.push(all[i]!);
    return this;
  }

  box(color: THREE.ColorRepresentation, x: number, y: number, z: number, w: number, h: number, d = w, turn = 0): this {
    return this.add(new THREE.BoxGeometry(w, h, d).rotateY(turn).translate(x, y, z), color, true);
  }

  /** A post or a tower: `base` wide at the foot, `top` at the head, `sides` round. */
  post(color: THREE.ColorRepresentation, x: number, y: number, z: number, base: number, top: number, h: number, sides = 24): this {
    return this.add(new THREE.CylinderGeometry(top, base, h, sides).translate(x, y + h / 2, z), color, sides < 9);
  }

  /** A bar from one point to another. */
  bar(color: THREE.ColorRepresentation, a: THREE.Vector3Tuple, b: THREE.Vector3Tuple, thick: number, sides = 5): this {
    const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), way = to.clone().sub(from);
    const shape = new THREE.CylinderGeometry(thick, thick, way.length(), sides);
    shape.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize()));
    return this.add(shape.translate((from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2), color, sides < 9);
  }

  /** A broken rock, its corners pushed about. */
  rock(color: THREE.ColorRepresentation, x: number, y: number, z: number, w: number, h: number, d: number, random: Random): this {
    const shape = new THREE.IcosahedronGeometry(1, 1);
    const p = shape.getAttribute("position");
    const moved = new Map<string, number>();
    for (let i = 0; i < p.count; i++) {
      const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
      const by = moved.get(key) ?? 0.72 + random() * 0.5;
      moved.set(key, by);
      p.setXYZ(i, p.getX(i) * by, p.getY(i) * by, p.getZ(i) * by);
    }
    return this.add(shape.scale(w, h, d).rotateY(random() * 6).translate(x, y, z), color, true);
  }

  mesh(material: THREE.Material): THREE.Mesh {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
    return new THREE.Mesh(geometry, material);
  }
}
