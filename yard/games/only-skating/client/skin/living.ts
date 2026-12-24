import * as T from 'three';
import { P } from './palette.ts';

/** Over the city's roofs, over the trenches, under the vault of the gods' halls. */
export type Where = 'street' | 'front' | 'dome';

const BEAM_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BEAM_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float edge = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
    float foot = smoothstep(0.0, 0.10, vUv.y);
    float height = pow(max(0.0, 1.0 - vUv.y), 0.56);
    float alpha = edge * foot * height * uOpacity;
    gl_FragColor = vec4(uColor * alpha, alpha);
  }
`;

const PATCH_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uSeed;
  uniform float uTime;
  varying vec2 vUv;
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed * 17.13) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float oval = 1.0 - smoothstep(0.32, 1.0, dot(p * vec2(0.93, 1.32), p));
    float lumps = 0.53 + 0.25 * noise(p * 3.2 + vec2(uTime * 0.018, -uTime * 0.011));
    lumps += 0.12 * noise(p * 7.0 + vec2(2.0, -1.0));
    float alpha = max(0.0, oval * lumps) * uOpacity;
    gl_FragColor = vec4(uColor * alpha, alpha);
  }
`;

function beamGeometry(): T.BufferGeometry {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute([
    -14, 0, 0, 14, 0, 0, 88, 700, 0, -88, 700, 0,
  ], 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  return geometry;
}

function lightMaterial(color: number): T.ShaderMaterial {
  return new T.ShaderMaterial({
    uniforms: {
      uColor: { value: new T.Color(color) },
      uOpacity: { value: 0 },
    },
    vertexShader: BEAM_VERTEX,
    fragmentShader: BEAM_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    toneMapped: false,
  });
}

function patchMaterial(color: number): T.ShaderMaterial {
  return new T.ShaderMaterial({
    uniforms: {
      uColor: { value: new T.Color(color) },
      uOpacity: { value: 0 },
      uSeed: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: BEAM_VERTEX,
    fragmentShader: PATCH_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    toneMapped: false,
  });
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function eventEnvelope(at: number): number {
  if (at <= 0 || at >= 1) return 0;
  return smoothstep(0, 0.11, at) * (1 - smoothstep(0.88, 1, at));
}

/**
 * What goes on far behind a fight's stage now and then (life.ts), hung in the skyline's units: a searchlight that goes
 * across the smoke; over the trenches a flare that goes up, hangs and sinks; in the halls the light of water on the vault.
 * `at`: how far it is, 0 to 1; `n`: which of all there have been.
 */
export function cityLives(where: Where): { readonly root: T.Group; draw(light: { readonly at: number; readonly n: number } | null, time: number): void } {
  const root = new T.Group(), cold = where === 'front' ? P.flare : P.fill;
  const beamMat = lightMaterial(cold), patchMat = patchMaterial(where === 'front' ? P.blush : P.fill);
  const beam = new T.Mesh(beamGeometry(), beamMat), patch = new T.Mesh(new T.PlaneGeometry(2, 2), patchMat);
  beam.frustumCulled = patch.frustumCulled = false;
  root.add(beam, patch);
  beamMat.uniforms['uOpacity']!.value = patchMat.uniforms['uOpacity']!.value = 0;
  // In the stage's first picture it is drawn with no light in it: what draws it is made ready there, not as it first goes by.
  let ready = false;
  return {
    root,
    draw(light, time) {
      root.visible = light !== null || !ready;
      ready = true;
      if (light === null) return;
      const { at, n } = light, fade = eventEnvelope(at), side = n % 2 === 0 ? -1 : 1, place = (n * .618) % 1;
      const lit = (bright: number, patchy: number) => { beamMat.uniforms['uOpacity']!.value = bright*fade; patchMat.uniforms['uOpacity']!.value = patchy*fade; };
      patchMat.uniforms['uSeed']!.value = n % 97;
      patchMat.uniforms['uTime']!.value = time;
      if (where === 'street') {
        const x = side*(70+place*180)-260, y = 60, angle = side*(.88*smoothstep(0, 1, at)-.44);
        beam.position.set(x, y, 0); beam.rotation.z = angle;
        patch.position.set(x-Math.sin(angle)*405, y+405, 1); patch.rotation.z = angle*.25;
        patch.scale.set(118+place*38, 55+place*20, 1);
        lit(.34, .2);
      } else if (where === 'front') {
        const up = Math.sin(Math.PI*at), x = side*(350+place*300), y = 68+up*430;
        beam.position.set(x, y-300, 0); beam.scale.set(.2, .43, 1);
        patch.position.set(x, y, 1); patch.scale.set(120+60*up, 90+45*up, 1);
        lit(.12, .34*up);
      } else {
        const x = side*(1300*smoothstep(0, 1, at)-650), y = 230+25*Math.sin(at*6.28);
        beam.position.set(x, y-60, 0); beam.scale.set(.8, .3, 1); beam.rotation.z = side*.5;
        patch.position.set(x, y, 1); patch.rotation.z = side*.12; patch.scale.set(230, 34, 1);
        lit(.1, .2);
      }
    },
  };
}
