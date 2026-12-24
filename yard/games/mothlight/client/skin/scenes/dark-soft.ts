// The harbour at night as an eye sees it that looks at something close by: soft, and every light in it a round.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import { times } from "./cove-stuff.ts";
import type { Making } from "./scene.ts";

/** Its sky, its stars, the town and the shore, whose edge is seen `high` over the ground. */
export function softly({ far, light, roll, onFrame }: Making, high: number): void {
  const z = -7, sky = new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, dark: { value: 0 } }, depthWrite: false,
    vertexShader: "varying vec2 at; void main() { at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `uniform float clock, dark; varying vec2 at;
      float bump(float x, float c, float w, float h) { float u = (x - c) / w; return h * exp(-u * u); }
      void main() { float y = at.y; vec3 c = mix(vec3(.050, .165, .190), vec3(.012, .045, .100), smoothstep(.0, 1.4, y)); c = mix(c, vec3(.0025, .008, .026), smoothstep(1.0, 4.2, y)); c += vec3(.06, .11, .10) * exp(-y * y * 9.);
        float land = bump(at.x, -4.6, 1.5, .62) + bump(at.x, -2.6, .9, .36) + bump(at.x, 2.4, 2.4, .34) + bump(at.x, 6.5, 2.2, .5); c = mix(c, vec3(.007, .028, .046), smoothstep(.12, -.12, y - land) * .92);
        vec3 water = mix(vec3(.020, .070, .092), vec3(.006, .020, .040), smoothstep(0., -.9, y)); water += vec3(.05, .09, .09) * exp(-y * y * 60.); c = mix(c, water, smoothstep(.05, -.05, y));
        c = mix(c, vec3(.008, .007, .011), smoothstep(-.75, -1.3, y));
        gl_FragColor = vec4(c * .55 * (1. - .86 * dark), 1.);
        #include <colorspace_fragment>
      }`,
  }), m = new THREE.Mesh(new THREE.PlaneGeometry(40, 18).translate(0, 4, 0), sky);
  m.position.set(0, high, z);
  m.renderOrder = 21;
  far.add(m);
  // Stars over it, the town's lamps, and what the water has of them.
  const at: number[] = [], tint: number[] = [], size: number[] = [], cool = new THREE.Color("#bcdcec"), warm = new THREE.Color("#ffc06a"), sea = new THREE.Color("#7fc0c8");
  const round = (x: number, y: number, r: number, c: THREE.Color, a: number) => { at.push(x, y + high, z + 0.3 + roll() * 0.2); tint.push(c.r * a, c.g * a, c.b * a); size.push(r); };
  times(64, () => round(-6 + 18 * roll(), 0.9 + 4.6 * roll() ** 1.3, 0.05 + 0.055 * roll(), cool, 0.10 + 0.32 * roll() ** 2));
  times(20, (i) => round(-5.6 + 4.2 * roll(), 0.02 + 0.34 * roll(), 0.1 + 0.12 * roll(), i % 4 === 0 ? cool : warm, 0.22 + 0.4 * roll()));
  times(9, () => round(1.6 + 4 * roll(), 0.02 + 0.2 * roll(), 0.07 + 0.08 * roll(), warm, 0.2 + 0.3 * roll()));
  times(30, (i) => round(-6 + 10 * roll(), -0.08 - 0.5 * roll(), 0.07 + 0.1 * roll(), i % 3 === 0 ? warm : sea, 0.07 + 0.14 * roll()));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("tint", new THREE.Float32BufferAttribute(tint, 3)); g.setAttribute("r", new THREE.Float32BufferAttribute(size, 1));
  const discs = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, dark: sky.uniforms["dark"]!, tall: { value: 1 } }, ...LIGHT,
    vertexShader: "attribute vec3 tint; attribute float r; uniform float clock, tall; varying vec3 c; void main() { c = tint * (.8 + .2 * sin(clock * (.7 + fract(r * 91.)) + position.x * 7.)); vec4 e = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * e; gl_PointSize = tall * r * projectionMatrix[1][1] / -e.z; }",
    fragmentShader: `uniform float dark; varying vec3 c; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * smoothstep(1., .86, d) * (.72 + .28 * smoothstep(.5, .9, d)) * (1. - dark), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  discs.onBeforeRender = (renderer) => { discs.material.uniforms["tall"]!.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y; };
  discs.frustumCulled = false;
  discs.renderOrder = 22;
  far.add(discs);
  onFrame(({ dark }) => { sky.uniforms["dark"]!.value = dark; });
}
