// The rock Pip stands on as the ferry comes in: flat where his feet are, wet and grown over where the tide has been, a
// taller stone at its back, and an iron post on it for whoever makes fast there. Its top is at 0 where he stands; the
// water lies about 1.3 under it.

import * as THREE from "three";
import type { Random } from "../paint.ts";
import { Clay, dice } from "../paint.ts";
import type { Cut, P3 } from "./end-kit.ts";
import { cos, cuts, hue, line, mix, PI, ramp, sin, stone, TAU } from "./end-kit.ts";

const SLATE = hue("#546a99"), PALE = hue("#8494bb"), DEEP = hue("#2c3a63"), WEED = hue("#33483a"), WET = hue("#141a28"), LICHEN = hue("#a8955a"), SHELL = hue("#a9b0bd");
const TIDE = -1.3;

/** What the stones are of, close by: `clouds` breaks their faces up, cuts them with fissures and has the wet ones shine. */
function stoneware(clouds: THREE.Texture, ripples: THREE.Texture) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0 }), told = { grain: { value: clouds }, bumps: { value: ripples }, seen: { value: new THREE.Color() } };
  m.customProgramCacheKey = () => "end-stone";
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, told);
    shader.vertexShader = `varying vec3 here, faces;\n${shader.vertexShader}`.replace("#include <begin_vertex>", "#include <begin_vertex>\nhere = position; faces = normal;");
    shader.fragmentShader = `uniform sampler2D grain, bumps; uniform vec3 seen; varying vec3 here, faces; float lump, fine;\n${shader.fragmentShader}`
      .replace("#include <color_fragment>", `#include <color_fragment>
        lump = texture2D(grain, here.xy * .21 + here.z * vec2(.13, .17)).r; fine = texture2D(grain, here.zy * vec2(.8, 1.1) + here.x * vec2(.55, .23)).r;
        float split = smoothstep(.0, .05, abs(texture2D(grain, here.xy * vec2(.27, .09) - here.z * .2).r - .45));
        diffuseColor.rgb *= (.42 + .6 * lump + .6 * fine) * mix(1., mix(.45, 1., split), smoothstep(.45, .6, fine));`)
      .replace("#include <roughnessmap_fragment>", `float roughnessFactor = mix(roughness, .32, smoothstep(-.8, -1.15, here.y) * (.5 + .5 * fine));`)
      .replace("#include <normal_fragment_maps>", `{
        vec3 lean = vec3(0.), of = abs(faces);
        for (int i = 0; i < 2; i++) { float f = i == 0 ? .34 : 1.25, k = i == 0 ? 1. : .8;
          vec2 a = texture2D(bumps, here.xz * f).rg - .5, b = texture2D(bumps, here.xy * vec2(f, f * .7) + .3).rg - .5, c = texture2D(bumps, here.zy * vec2(f, f * .7) + .6).rg - .5;
          lean += k * (vec3(a.x, 0., a.y) * of.y + vec3(b.x, b.y, 0.) * of.z + vec3(0., c.y, c.x) * of.x); }
        normal = normalize(normal - mat3(viewMatrix) * lean * 1.5); }`)
      .replace("#include <opaque_fragment>", `
        float rim = pow(1. - saturate(dot(normal, geometryViewDir)), 3.5);
        outgoingLight += vec3(.42, .55, .95) * rim * .2 * saturate(normal.y + .35) * (.4 + 2. * diffuseColor.rgb);
        outgoingLight *= seen;
        #include <opaque_fragment>`);
  };
  // In the water before it a rock lit by a lantern is mud, not stone: there it is seen as deep as the water is.
  const before = (renderer: THREE.WebGLRenderer): void => void told.seen.value.set(renderer.getRenderTarget() === null ? "#ffffff" : "#4a6088");
  return { ware: m, before };
}

export type Rock = ReturnType<typeof makeRock>;
export function makeRock(clouds: THREE.Texture, ripples: THREE.Texture) {
  const root = new THREE.Group(), small = new THREE.Group(), { ware, before } = stoneware(clouds, ripples), plain = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.25 });
  const c = new THREE.Color(), waves = (p: THREE.Vector3, f: number): number => sin(p.x * f + 1.3) * sin(p.z * f * 1.3 + p.y * f * 0.7) * 0.5 + sin(p.x * f * 2.3 - p.z * f * 1.9 + p.y * 2) * 0.3;
  const tint = (p: THREE.Vector3, n: THREE.Vector3): THREE.Color => {
    c.copy(DEEP).lerp(SLATE, ramp(p.y, -1, -0.1) * 0.8 + 0.2 * ramp(waves(p, 3), -0.3, 0.6)).lerp(PALE, 0.55 * ramp(n.y, 0.55, 1));
    c.lerp(LICHEN, 0.55 * ramp(waves(p, 4.1) + 0.3 * n.y, 0.55, 0.85) * ramp(p.y, -0.7, -0.2));
    // Laid down in beds, a dark seam between each and the next.
    c.multiplyScalar(1 - 0.45 * ramp(sin(p.y * 13 + 1.6 * waves(p, 1.7) + p.x * 1.1), 0.8, 0.97) * ramp(n.y, 0.7, 0.3));
    c.lerp(WEED, ramp(p.y + 0.09 * waves(p, 5), TIDE + 0.62, TIDE + 0.36) * 0.9);
    c.lerp(SHELL, 0.7 * ramp(sin(p.x * 31) * sin(p.z * 29 + p.y * 37), 0.72, 0.9) * ramp(p.y, TIDE + 0.12, TIDE + 0.3) * ramp(p.y, TIDE + 0.62, TIDE + 0.4));
    c.lerp(WET, ramp(p.y + 0.05 * waves(p, 6), TIDE + 0.24, TIDE + 0.06) * 0.85);
    // Where one leans on another no light comes.
    for (const s of laid) if (s !== now) { v.set((p.x - s.at[0]) / s.size[0], (p.y - s.at[1]) / s.size[1], (p.z - s.at[2]) / s.size[2]); const r = v.length(); if (r < 1.7) c.multiplyScalar(mix(0.16, 1, ramp(r * ends(s.planes, [v.x / r, v.y / r, v.z / r], 22) ** -1, 0.96, 1.34))); }
    return c;
  };
  type Laid = { readonly at: P3; readonly size: P3; readonly planes: readonly Cut[]; readonly fine: number };
  const laid: Laid[] = [], v = new THREE.Vector3();
  let now: Laid | null = null;
  /** Where along `way` a stone cut by `planes` ends. */
  const ends = (planes: readonly Cut[], way: P3, worn: number): number => planes.reduce((s, [m, d]) => { const k = (m[0] * way[0] + m[1] * way[1] + m[2] * way[2]) / d; return k > 0 ? s + k ** worn : s; }, 0) ** (-1 / worn);
  const set = (x: number, top: number, z: number, size: P3, seed: number, fine: number, flat: P3 = [0.03, 1, 0.05]) => {
    const l = Math.hypot(...flat), planes: Cut[] = [[[flat[0] / l, flat[1] / l, flat[2] / l], 0.62], ...cuts(dice(seed), 17, 0.78, 1.02).filter(([n]) => n[1] < 0.8)];
    laid.push({ at: [x, top - ends(planes, [0, 1, 0], 22) * size[1], z], size, planes, fine });
  };
  const cut = (from: number, to: number) => { const clay = new Clay(); for (const s of laid.slice(from, to)) { now = s; stone(clay, s.at, s.size, s.planes, tint, s.fine, 22); } const mesh = clay.mesh(ware); mesh.onBeforeRender = before; root.add(mesh); };

  set(0.05, 0.02, -0.12, [1.42, 2.2, 1.15], 12, 15);
  // The stone at his back, and what broke off them.
  set(-1.62, 0.62, -0.55, [0.62, 2.6, 0.7], 31, 10, [0.5, 1, 0.2]);
  set(-2.3, 0.05, 0.1, [0.8, 1.8, 0.9], 47, 9, [0.2, 1, 0.3]);
  set(1.36, -0.5, 0.12, [0.72, 1.3, 0.74], 8, 10, [0.16, 1, 0.1]);
  set(2.02, -0.98, 0.02, [0.5, 0.8, 0.55], 77, 8, [0.1, 1, 0.12]);
  set(0.78, -0.86, 0.95, [0.62, 0.9, 0.5], 21, 8, [0.05, 1, 0.3]);
  set(-0.75, -0.72, 0.98, [0.7, 1.1, 0.5], 65, 8, [-0.1, 1, 0.25]);
  set(2.55, -1.2, -0.35, [0.3, 0.42, 0.36], 5, 5);
  set(1.72, -1.16, 0.8, [0.34, 0.4, 0.3], 91, 5);

  function irons() {
    // The post, worn bright where ropes have run, its rope laid by, and an iron ring under it.
    const iron = new Clay(), x = 0.98, z = -0.22, y = -0.06;
    iron.add(new THREE.LatheGeometry([[0.001, 0], [0.12, 0], [0.12, 0.03], [0.075, 0.05], [0.068, 0.2], [0.085, 0.23], [0.105, 0.26], [0.1, 0.3], [0.06, 0.33], [0.001, 0.335]].map(([r, h]) => new THREE.Vector2(r!, h!)), 16).translate(x, y, z), "#3b414d");
    for (let i = 0; i < 4; i++) iron.add(new THREE.TorusGeometry(0.19 - 0.018 * i, 0.022, 6, 22).rotateX(PI / 2).translate(x - 0.36 + 0.01 * i, y + 0.03 + i * 0.036, z + 0.16), i % 2 === 0 ? "#a58c63" : "#8d7550");
    line(iron, "#a58c63", [[x - 0.2, y + 0.05, z + 0.2], [x - 0.06, y + 0.05, z + 0.12], [x + 0.07, y + 0.12, z + 0.06], [x + 0.08, y + 0.16, z - 0.03]], 0.02, 6);
    iron.add(new THREE.TorusGeometry(0.075, 0.014, 6, 16).rotateY(0.3).translate(1.24, -0.62, 0.82), "#5b4a40");
    small.add(iron.mesh(plain));
  }

  // Grass in the cracks and sea pinks over it, which the wind goes through.
  const wind = { clock: { value: 0 } };
  function green() {
    const p: number[] = [], n: number[] = [], col: number[] = [], bend: number[] = [];
    const point = (at: P3, b: number, color: THREE.Color, up: P3 = [0, 1, 0.25]) => { p.push(...at); n.push(...up); col.push(color.r, color.g, color.b); bend.push(b); };
    const blade = (x: number, y: number, z: number, tall: number, lean: number, turn: number, wide: number, low: THREE.Color, high: THREE.Color) => {
      const dx = cos(turn), dz = sin(turn), at = (v: number, side: number): P3 => [x + lean * v * v * tall * dx + side * wide * (1 - v) * -dz * 0.8 + side * wide * (1 - v) * 0.6, y + v * tall * (1 - 0.25 * lean * v), z + lean * v * v * tall * dz + side * wide * (1 - v) * dx * 0.6];
      const mid = low.clone().lerp(high, 0.55);
      point(at(0, -1), 0, low); point(at(0, 1), 0, low); point(at(0.5, 1), 0.25, mid);
      point(at(0, -1), 0, low); point(at(0.5, 1), 0.25, mid); point(at(0.5, -1), 0.25, mid);
      point(at(0.5, -1), 0.25, mid); point(at(0.5, 1), 0.25, mid); point(at(1, 0), 1, high);
    };
    const tuft = (x: number, y: number, z: number, wide: number, tall: number, many: number, pinks: number, r: Random) => {
      for (let i = 0; i < many; i++) { const a = r() * TAU, d = Math.sqrt(r()) * wide; blade(x + d * cos(a), y - 0.02, z + d * sin(a) * 0.6, tall * (0.55 + 0.6 * r()), 0.3 + r() * 0.7, a + (r() - 0.5), 0.011 + 0.006 * r(), hue("#26361f"), hue(["#7f9a50", "#93a65c", "#6b8a55"][i % 3]!)); }
      for (let i = 0; i < pinks; i++) {
        const a = r() * TAU, d = Math.sqrt(r()) * wide * 0.8, px = x + d * cos(a), pz = z + d * sin(a) * 0.6, high = tall * (1 + 0.5 * r()), ball = new THREE.IcosahedronGeometry(0.021 + 0.01 * r(), 1), q = ball.getAttribute("position");
        blade(px, y, pz, high, 0.05, a, 0.006, hue("#4a5b34"), hue("#7f9a50"));
        for (let j = 0; j < q.count; j++) { const v: P3 = [q.getX(j), q.getY(j) * 0.75, q.getZ(j)]; point([px + v[0] + 0.05 * high * cos(a), y + high + v[1], pz + v[2] + 0.05 * high * sin(a)], 1, hue(v[1] > 0.008 ? "#f2b3cb" : "#b56a92"), [v[0] * 30, v[1] * 30, v[2] * 30]); }
        ball.dispose();
      }
    };
    const r = dice(903);
    tuft(-0.86, -0.03, 0.02, 0.24, 0.24, 46, 5, r);
    tuft(-1.18, 0.0, -0.3, 0.3, 0.34, 40, 4, r);
    tuft(0.66, -0.05, -0.5, 0.2, 0.2, 30, 3, r);
    tuft(-0.62, -0.1, 0.62, 0.2, 0.15, 26, 0, r);
    tuft(1.2, -0.52, 0.02, 0.18, 0.2, 28, 4, r);
    tuft(0.3, -0.06, 0.72, 0.16, 0.12, 18, 0, r);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)).setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)).setAttribute("color", new THREE.Float32BufferAttribute(col, 3)).setAttribute("bend", new THREE.Float32BufferAttribute(bend, 1));
    const cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
    cloth.customProgramCacheKey = () => "end-grass";
    cloth.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, wind);
      shader.vertexShader = `attribute float bend; uniform float clock;\n${shader.vertexShader}`.replace("#include <begin_vertex>", "vec3 transformed = position; float gust = sin(clock * 1.9 - position.x * 2.6) * .6 + sin(clock * 3.7 + position.x * 5. + position.z * 7.) * .3 + .55; transformed.x += bend * gust * .055; transformed.y -= bend * gust * gust * .012;");
      // A blade is lit alike from both its sides.
      shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;");
    };
    small.add(new THREE.Mesh(g, cloth));
  }

  const parts = [() => cut(0, 1), () => cut(1, 5), () => cut(5, 9), irons, green];
  root.add(small);
  return { root, small, grows(): boolean { parts.shift()?.(); return parts.length > 0; }, set(time: number) { wind.clock.value = time; } };
}
