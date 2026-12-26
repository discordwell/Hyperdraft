// The Beast in his room (seen, 2026-12-24: "he does not stand in the room"): a warm pool of light on
// the floor round him, a narrow dark shadow under each shoe, and the dusk at the edges of the stage's picture laid behind him.

import * as THREE from "three";

/** A shoe over the floor: how far right of his middle and how high off the ground, and how wide it is seen, in the units of what this stands in. */
export type Shoe = { readonly x: number; readonly up: number; readonly wide: number };

const vertex = "varying vec2 at; void main(){ at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
/** A round soft patch, `core` of it whole. */
const patch = (color: string, core: number, blending: THREE.Blending): THREE.ShaderMaterial => new THREE.ShaderMaterial({
  uniforms: { color: { value: new THREE.Color(color) }, much: { value: 0 }, light: { value: 1 } }, vertexShader: vertex,
  fragmentShader: `varying vec2 at; uniform vec3 color; uniform float much, light; void main(){ float far = length(at) * 2.; gl_FragColor = vec4(color * light, much * (1. - smoothstep(${core.toFixed(2)}, 1., far)));\n#include <colorspace_fragment>\n}`,
  transparent: true, depthWrite: false, blending,
});

/** How far off the floor a shadow is gone, how wide it is of the shoe over it and how high, and how the pool lies: in his heights. */
const SHADOW = { gone: 0.22, wide: 1.22, high: 0.062, much: 0.86 } as const, POOL = { wide: 1.75, high: 0.3, much: 0.48, gone: 0.6, behind: 0.62 } as const;

/** `ground`: how high the floor lies in what this stands in. It is not there until he is first drawn, so whoever measures him before that measures him alone. */
export function floorUnder(ground: number): { readonly root: THREE.Group; readonly lies: (shoes: readonly Shoe[], middle: number, depth: number, size: number) => void } {
  const root = new THREE.Group(), plane = new THREE.PlaneGeometry(), pool = new THREE.Mesh(plane, patch("#ffb060", 0, THREE.AdditiveBlending)), shades = [0, 1].map(() => new THREE.Mesh(plane, patch("#04050a", 0.35, THREE.NormalBlending)));
  root.add(pool, ...shades);
  root.visible = false;
  // The pool first, the shadows on it.
  pool.renderOrder = -2;
  for (const shade of shades) shade.renderOrder = -1;
  return {
    root,
    lies(shoes, middle, depth, size) {
      root.visible = true;
      const lowest = Math.min(...shoes.map((s) => Math.max(0, s.up)));
      // On the floor, so behind the others too where he is before them all.
      const lies = Math.min(depth - POOL.behind * size, -POOL.behind);
      pool.position.set(middle, ground, lies);
      pool.scale.set(POOL.wide * size, POOL.high * size, 1);
      pool.material.uniforms["much"]!.value = POOL.much * (1 - THREE.MathUtils.smoothstep(lowest / size, 0, POOL.gone));
      shades.forEach((shade, i) => {
        const shoe = shoes[i], off = shoe === undefined ? 1 : Math.max(0, shoe.up) / size / SHADOW.gone;
        shade.visible = off < 1;
        if (shoe === undefined || !shade.visible) return;
        // Thinner and wider the higher the shoe is over it.
        shade.position.set(shoe.x, ground, lies + 0.02);
        shade.scale.set(shoe.wide * SHADOW.wide * (1 + 0.5 * off), SHADOW.high * size * (1 + off), 1);
        shade.material.uniforms["much"]!.value = SHADOW.much * (1 - off) ** 1.5;
      });
    },
  };
}

/**
 * The dusk at the edges of the stage's picture. The shell lays it over everybody, so at his own place, near the left edge, he
 * stood in it: his white shoes were grey there and white as he leapt into the middle (2026-12-24). Here it lies over them
 * only where the foes are; the rest of it is drawn on the room behind them all, and the room looks as it did.
 */
const DUSK = { from: 0.57, much: 0.4, color: "#010716" } as const;
const OPEN = { x: 0.32, y: 0.5, wide: 0.82, high: 0.71 } as const;
export const DUSK_OVER = `linear-gradient(to top,#071529a0,transparent 2%),radial-gradient(ellipse ${OPEN.wide * 100}% ${OPEN.high * 100}% at ${OPEN.x * 100}% ${OPEN.y * 100}%,transparent ${DUSK.from * 100}%,${DUSK.color}66)`;
export function duskBehind(): THREE.Mesh {
  const whole = (at: string, by: string): string => `${DUSK.much.toFixed(2)} * clamp((length((tex - ${at}) / ${by}) - ${DUSK.from.toFixed(2)}) / ${(1 - DUSK.from).toFixed(2)}, 0., 1.)`;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color().setStyle(DUSK.color, THREE.LinearSRGBColorSpace) } },
    vertexShader: "varying vec2 tex; void main(){ tex = vec2(uv.x, 1. - uv.y); gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: `varying vec2 tex; uniform vec3 color; void main(){ float all_ = ${whole("vec2(.5)", "vec2(.7071)")}, over = ${whole(`vec2(${OPEN.x.toFixed(2)}, ${OPEN.y.toFixed(2)})`, `vec2(${OPEN.wide.toFixed(2)}, ${OPEN.high.toFixed(2)})`)}; gl_FragColor = vec4(color, max(0., 1. - (1. - all_) / (1. - over))); }`,
    transparent: true, depthTest: false, depthWrite: false,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 1000;
  return mesh;
}
