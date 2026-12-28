// The sea cut through as at the glass of a tank: over the cut is the night and the top of the water, under it all that is in
// the water. It stands `AT` toward us, across the whole picture, and what is under it is drawn after it.

import * as THREE from "three";
import type { Making, Now } from "./scene.ts";

/** Where the cut stands; and from which order on a thing is drawn over it. */
export const AT = 1.4, OVER_IT = 12;

/** `from`: whose light is in the water, how far it goes and how strong it is, each frame. */
export const under = (from: (now: Now, into: THREE.Vector4) => number) => ({ near, light, maps, onFrame }: Making): void => {
  const u = { clock: light.clock, moon: light.moon, warmth: light.warm, lampAt: light.lamp, power: light.power, clouds: { value: maps.clouds }, hers: { value: new THREE.Vector4() }, much: { value: 1 }, dark: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: u, depthFunc: THREE.AlwaysDepth,
    vertexShader: "varying vec3 way; void main() { way = transpose(mat3(viewMatrix)) * vec3((position.x + projectionMatrix[2][0]) / projectionMatrix[0][0], (position.y + projectionMatrix[2][1]) / projectionMatrix[1][1], -1.); gl_Position = vec4(position.xy, .99998, 1.); }",
    fragmentShader: /* glsl */ `varying vec3 way; uniform vec4 hers; uniform vec3 moon, warmth, lampAt; uniform float clock, power, much, dark; uniform sampler2D clouds;
      void main() {
        float t = (${AT.toFixed(2)} - cameraPosition.z) / way.z; vec3 p = cameraPosition + way * t;
        // The water's edge on the glass, that climbs and falls.
        float edge = .022 * sin(p.x * 2.3 + clock * .9) + .012 * sin(p.x * 5.9 - clock * 1.4) + .006 * sin(p.x * 13. + clock * 2.3), deep = edge - p.y;
        if (deep < 0.) discard;
        // The same way on, to where she is.
        vec3 q = cameraPosition + way * (hers.z - cameraPosition.z) / way.z; float d = length((q.xy - hers.xy) * vec2(1., .92)) / hers.w;
        float smoke = texture2D(clouds, q.xy * .11 + vec2(clock * .004, -clock * .003)).r;
        vec3 c = mix(vec3(.013, .010, .038), vec3(.0022, .0022, .010), smoothstep(0., 2.6, deep)) * (.6 + .8 * smoke);
        c += moon * .016 * exp(-deep * 1.5) * (.6 + .8 * smoke);
        c += vec3(.012, .125, .245) * much * (.55 * exp(-d * d * 1.7) + .20 * exp(-d * 1.7)) * (.75 + .5 * smoke);
        vec3 to = lampAt - q; c += warmth * power * .10 * exp(-dot(to.xy, to.xy) * 1.4);
        // The film that stands up along the glass: dark, and bright under it where it gathers the light.
        float shine = .6 + .4 * sin(p.x * 3.7 + clock * .8), wide = .016 + .008 * sin(p.x * 4.1 - clock);
        c = mix(c, vec3(.004, .006, .016), smoothstep(wide * .5, 0., deep) * .8);
        c += (vec3(.10, .26, .36) * (.35 + much * exp(-d * .7)) + moon * .10 + warmth * power * .5 * exp(-abs(p.x - lampAt.x) * 1.6)) * shine * smoothstep(wide * .4, wide, deep) * smoothstep(wide * 3.2, wide, deep);
        gl_FragColor = vec4(c * (1. - .9 * dark), 1.);
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = OVER_IT - 1;
  near.add(m);
  onFrame((now) => { u.much.value = from(now, u.hers.value); u.dark.value = now.dark; });
};
