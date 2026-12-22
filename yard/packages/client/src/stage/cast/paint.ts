// What the cast is painted with: one material that takes the stage's own lights and lays them on as the paintings do, in
// planes with a brush's edge, the darks in plum, and the person's own paintings over that, each thrown from the front on the
// body as it stands in that painting. It reads what kit.ts leaves in the mesh: `trait` (gloss, glow, grain, how much of the
// painting shows), `lit` (how much sky and key light reach the point, and how near the painting's colour must be) and
// `stood` (where the point stood in the idle painting, and in up to three others).

import * as THREE from "three";
import type { Frame } from "./kit.ts";

export interface Paint {
  readonly material: THREE.MeshLambertMaterial;
  /** One of the person's paintings, once it has come, by its place in the cast's list. */
  show(k: number, painting: THREE.Texture): void;
  /** How struck it is now, 0 to 1. */
  hurt(value: number): void;
}

const VERTEX_HEAD = `
attribute vec4 trait; attribute vec3 lit, stood, stood1, stood2, stood3; attribute float lines;
varying vec4 vTrait; varying vec3 vLit, vStood, vStood1, vStood2, vStood3; varying float vLines;
uniform vec4 held, come;
`;

const FRAGMENT_HEAD = `
varying vec4 vTrait; varying vec3 vLit, vStood, vStood1, vStood2, vStood3; varying float vLines;
uniform sampler2D painting0, painting1, painting2, painting3, foremost;
uniform vec4 canvasOf, shown, held, come; uniform float struck;
float seed(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float cloud(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(seed(i), seed(i + vec3(1,0,0)), f.x), mix(seed(i + vec3(0,1,0)), seed(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(seed(i + vec3(0,0,1)), seed(i + vec3(1,0,1)), f.x), mix(seed(i + vec3(0,1,1)), seed(i + vec3(1,1,1)), f.x), f.y), f.z);
}
// A painting's colour on a point that stood at "at" in its pose, and how much of it lies there: none where the painting is
// bare, where something else stood before the point, or where the paint is another thing's colour. "within" is how much of
// the point the painting's outline holds: the body is carved to it, so it need only be a little larger than the painting.
// While the body holds the painting's very pose, everything that is seen of it is where the painting has it: no doubts then.
void lay(sampler2D painting, vec3 at, vec4 channel, float weight, vec3 plain, inout vec3 sum, inout float laid, inout float within) {
  if (weight < 0.004) return;
  if (dot(come, channel) < 0.5) { within += weight; return; }
  // A steep side falls away faster than the depths' grid can follow: the steeper, the more is forgiven.
  float steep = length(vec2(dFdx(at.z), dFdy(at.z))) / max(0.0001, length(vec4(dFdx(at.xy), dFdy(at.xy))));
  vec2 uv = vec2((at.x + canvasOf.x) * canvasOf.z, (canvasOf.y - at.y) * canvasOf.w);
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return;
  vec4 paint = texture2D(painting, vec2(uv.x, 1.0 - uv.y));
  within += weight * paint.a;
  float still = vLines > 0.5 ? 1.0 : smoothstep(0.55, 0.85, dot(held, channel)), take = weight;
  if (still < 1.0) {
    vec2 cell = 0.7 / vec2(textureSize(foremost, 0));
    float open = 0.0;
    for (int i = 0; i < 4; i++) open += step(dot(texture2D(foremost, uv + cell * vec2(i < 2 ? -1.0 : 1.0, i == 0 || i == 2 ? -1.0 : 1.0)), channel), at.z + 8.0 + min(steep, 6.0) * 7.0) * 0.25;
    vec3 one = (paint.rgb + 0.004) / dot(paint.rgb + 0.004, vec3(1.0)), two = (plain + 0.004) / dot(plain + 0.004, vec3(1.0));
    float apart = distance(one, two) + 0.05 * abs(log((dot(paint.rgb, vec3(1.0)) + 0.02) / (dot(plain, vec3(1.0)) + 0.02)));
    float sure = smoothstep(0.55, 0.95, paint.a) * smoothstep(0.3, 0.8, open) * (1.0 - smoothstep(vLit.z * 0.8, vLit.z * 1.25, apart)) * vTrait.w * (gl_FrontFacing ? 1.0 : 0.0);
    take *= mix(sure, 1.0, still);
  }
  sum += paint.rgb * take;
  laid += take;
}
`;

const LIGHTS = `
varying vec3 vViewPosition;
struct LambertMaterial { vec3 diffuseColor; float gloss, sun, sky, brush; };
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  float front = step(0.0, directLight.direction.z);
  float raw = saturate(dot(geometryNormal, directLight.direction));
  // The planes: a dark, a half tone and a light, each with a brushed edge.
  float edge = raw + material.brush * 0.16;
  float planes = smoothstep(0.06, 0.26, edge) * 0.40 + smoothstep(0.36, 0.56, edge) * 0.34 + smoothstep(0.70, 0.92, edge) * 0.26;
  float reach = mix(raw, planes, 0.55 * front);
  reach *= mix(1.0, smoothstep(0.15, 0.85, material.sun + material.brush * 0.25), 0.82 * front);
  reflectedLight.directDiffuse += reach * directLight.color * BRDF_Lambert(material.diffuseColor);
  float shine = mix(7.0, 90.0, material.gloss * material.gloss);
  float glint = pow(saturate(dot(geometryNormal, normalize(directLight.direction + geometryViewDir))), shine);
  vec3 tint = mix(vec3(1.0), material.diffuseColor * 1.7, 0.55);
  reflectedLight.directDiffuse += glint * material.gloss * (0.35 + 1.5 * material.gloss) * directLight.color * tint * mix(1.0, material.sun, front) * 0.42;
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  // What the rest of the body hides from the sky goes to plum, not to black.
  vec3 shade = mix(vec3(0.42, 0.26, 0.40), vec3(1.0), smoothstep(0.10, 0.95, material.sky));
  reflectedLight.indirectDiffuse += irradiance * shade * BRDF_Lambert(material.diffuseColor);
}
#define RE_Direct RE_Direct_Lambert
#define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert
`;

export function paint(frame: Frame, foremost: THREE.Texture, size: readonly [width: number, height: number], rig: { readonly shown: THREE.Vector4; readonly held: THREE.Vector4 }): Paint {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, alphaToCoverage: true });
  const none = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
  none.needsUpdate = true;
  const own = {
    painting0: { value: none as THREE.Texture }, painting1: { value: none as THREE.Texture }, painting2: { value: none as THREE.Texture }, painting3: { value: none as THREE.Texture },
    foremost: { value: foremost }, canvasOf: { value: new THREE.Vector4(frame.anchor, frame.baseline, 1 / size[0], 1 / size[1]) },
    shown: { value: rig.shown }, held: { value: rig.held }, come: { value: new THREE.Vector4(0, 0, 0, 0) }, struck: { value: 0 },
  };
  const slots = [own.painting0, own.painting1, own.painting2, own.painting3];
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, own);
    shader.vertexShader = (VERTEX_HEAD + shader.vertexShader).replace("#include <begin_vertex>", "#include <begin_vertex>\n vTrait = trait; vLit = lit; vStood = stood; vStood1 = stood1; vStood2 = stood2; vStood3 = stood3; vLines = lines;")
      .replace("#include <project_vertex>", `#include <project_vertex>
        // A lining whose painting is not the one held is nowhere.
        if (lines > 0.5) {
          vec4 mine = vec4(lessThan(abs(vec4(1, 2, 3, 4) - lines), vec4(0.5)));
          if (dot(held, mine) < 0.45 || dot(come, mine) < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`);
    shader.fragmentShader = (FRAGMENT_HEAD + shader.fragmentShader)
      .replace("#include <lights_lambert_pars_fragment>", LIGHTS)
      .replace("#include <color_fragment>", `
        vec3 plain = vColor.rgb;
        float bristle = cloud(vStood * vec3(0.11, 0.028, 0.09)) * 0.6 + cloud(vStood * vec3(0.30, 0.07, 0.27)) * 0.4 - 0.5;
        plain *= 1.0 + bristle * 0.26 * vTrait.z;
        vec3 thrown = vec3(0.0); float laid = 0.0, within = 0.0;
        vec4 now = shown, mine = vec4(lessThan(abs(vec4(1, 2, 3, 4) - vLines), vec4(0.5)));
        if (vLines > 0.5) now = mine;
        lay(painting0, vStood, vec4(1, 0, 0, 0), now.x, vColor.rgb, thrown, laid, within);
        lay(painting1, vStood1, vec4(0, 1, 0, 0), now.y, vColor.rgb, thrown, laid, within);
        lay(painting2, vStood2, vec4(0, 0, 1, 0), now.z, vColor.rgb, thrown, laid, within);
        lay(painting3, vStood3, vec4(0, 0, 0, 1), now.w, vColor.rgb, thrown, laid, within);
        // While a pose is held the painter's own light is right too: the stage's then only turns gently over the whole figure.
        float hold = laid * (vLines > 0.5 ? 1.0 : smoothstep(0.55, 0.85, max(max(held.x, held.y), max(held.z, held.w))));
        if (vLines > 0.5) within *= smoothstep(0.45, 0.75, dot(held, mine));
        diffuseColor.a = clamp((within - 0.5) * 2.2 + 0.5, 0.0, 1.0);
        if (diffuseColor.a < 0.02) discard;
        laid = min(laid, 1.0);
        diffuseColor.rgb *= mix(plain * (gl_FrontFacing ? 1.0 : 0.42), thrown / max(laid, 0.001), laid);`)
      .replace("#include <normal_fragment_maps>", `
        #include <normal_fragment_maps>
        // Between points that face opposite ways there is a place that faces nowhere.
        if (!(dot(normal, normal) > 0.25)) normal = vec3(0.0, 0.0, 1.0);
        normal = normalize(normal + vec3(bristle, cloud(vStood * 0.05 + 9.0) - 0.5, 0.0) * 0.22 * vTrait.z * (1.0 - hold));
        normal = normalize(mix(normal, vec3(0.0, 0.12, 1.0), 0.78 * hold));`)
      .replace("#include <lights_lambert_fragment>", `
        LambertMaterial material;
        material.diffuseColor = diffuseColor.rgb;
        material.gloss = vTrait.x * (1.0 - hold); material.sun = mix(vLit.y, 0.85, hold); material.sky = mix(vLit.x, 0.85, hold); material.brush = bristle * vTrait.z * (1.0 - hold);`)
      .replace("#include <opaque_fragment>", `
        // The painting has its light in it already: the stage's only leans on it.
        float lean = dot(outgoingLight, vec3(0.333)) / max(0.001, dot(diffuseColor.rgb, vec3(0.333)));
        outgoingLight = mix(outgoingLight, diffuseColor.rgb * (0.62 + 0.46 * min(lean, 1.6)), laid * mix(0.85, 1.0, hold));
        outgoingLight += diffuseColor.rgb * vTrait.y * 1.6;
        outgoingLight = mix(outgoingLight, outgoingLight * vec3(1.25, 0.72, 0.62) + vec3(0.30, 0.05, 0.03), struck);
        #include <opaque_fragment>`);
  };
  return {
    material,
    show(k, texture) {
      slots[k]!.value = texture;
      own.come.value.setComponent(k, 1);
    },
    hurt(value) {
      own.struck.value = value;
    },
  };
}
