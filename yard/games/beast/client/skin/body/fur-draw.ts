// How his fur is drawn: every strand a thin ribbon of its own, rooted on his skin and gathered into tufts, all of them in one
// call. It leaves the skin steeper than it lies, turns over at its tip, and is dark at the root and light at the tip. The
// stage's own lamps light it, as a round tuft and as a hair both, and the one behind him shines through its edge.

import * as THREE from "three";
import type { Roots } from "./fur-roots.ts";
import { HIS_LAMP } from "./lamp.ts";

/** The skin is pulled in by this share of the fur that grows on it, so that he is as large with it as he was painted. */
export const SINKS = 0.4;
/** How wide a strand of the longest fur is at its root, how far the tufts are apart (both in the file's lengths, metres), and of how many pieces a strand is made. */
export const STRAND = { wide: 0.0052, tuft: 0.058, pieces: 4 } as const;

type Holds<T> = THREE.IUniform<T>;
export type FurUniforms = {
  readonly map: Holds<THREE.Texture | null>;
  /** The faint light his skin gives of itself (the file's own picture of it, and how much), which his fur gives too. */
  readonly glowMap: Holds<THREE.Texture | null>;
  readonly glow: Holds<THREE.Color>;
  /** His bones, and where they were a moment ago (fur-late.ts). */
  readonly boneTexture: Holds<THREE.Texture | null>;
  readonly lateTexture: Holds<THREE.Texture>;
  /** From his skin's own room into the one his bones are bound in, and from the world into the room the strands hang in. */
  readonly bound: Holds<THREE.Matrix4>;
  readonly inward: Holds<THREE.Matrix4>;
  /** The longest fur, and a strand's width, in the file's lengths; one point of the picture, in the world's. */
  readonly longest: Holds<number>;
  readonly wide: Holds<number>;
  readonly pixel: Holds<number>;
  /** How much of it stands out of his skin, 0 to 1. */
  readonly grown: Holds<number>;
  readonly time: Holds<number>;
  readonly sways: Holds<number>;
  /** The light of the room at the edge of him (lamp.ts `edge`). */
  readonly room: Holds<THREE.Color>;
  /** How much light he stands in (the shell's cinema/scene.tsx `dimmer`). */
  readonly light: Holds<number>;
};

/** One strand's corners, and what each of them all stands on. */
export function strandsOf(roots: Roots): THREE.InstancedBufferGeometry {
  const shape = new THREE.InstancedBufferGeometry(), corner: number[] = [], index: number[] = [];
  for (let s = 0; s <= STRAND.pieces; s++) {
    corner.push(-1, s / STRAND.pieces, 1, s / STRAND.pieces);
    if (s < STRAND.pieces) index.push(s * 2, s * 2 + 1, s * 2 + 2, s * 2 + 1, s * 2 + 3, s * 2 + 2);
  }
  shape.setIndex(index);
  shape.setAttribute("corner", new THREE.Float32BufferAttribute(corner, 2));
  // Whoever asks a shape how far it reaches hears of one place in the middle of him (fur.ts hangs it on his hips).
  shape.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array((corner.length / 2) * 3), 3));
  const each = (name: string, data: THREE.TypedArray, size: number, share = false): void => void shape.setAttribute(name, new THREE.InstancedBufferAttribute(data, size, share));
  each("root", roots.root, 3);
  each("facing", roots.facing, 4, true);
  each("way", roots.way, 4, true);
  each("seed", roots.seed, 4, true);
  each("pull", roots.pull, 3);
  each("laid", roots.uv, 2);
  each("onBones", roots.bones, 4);
  each("byWeights", roots.weights, 4, true);
  shape.instanceCount = roots.many;
  shape.boundingBox = new THREE.Box3();
  return shape;
}

export function furMaterial(uniforms: FurUniforms): THREE.ShaderMaterial {
  const material = new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...uniforms }, vertexShader: GROWS, fragmentShader: SHOWS, lights: true, side: THREE.DoubleSide });
  // Its soft edges are laid on the picture's own finer points: nothing has to be drawn in any order, and it hides what is behind it.
  material.alphaToCoverage = true;
  // The picture lies over the page: what is half covered by a strand must not let the page through.
  Object.assign(material, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
  return material;
}

const GROWS = `
#include <common>
#include <lights_pars_begin>
attribute vec2 corner, laid;
attribute vec3 root, pull;
attribute vec4 facing, way, seed, onBones, byWeights;
uniform highp sampler2D boneTexture, lateTexture;
uniform mat4 bound, inward;
uniform sampler2D map, glowMap;
uniform vec3 glow, room;
uniform float longest, wide, pixel, grown, time, sways;
varying vec3 vBase, vLit;
varying float vAcross, vThin;

mat4 boneOf(highp sampler2D from, float i) {
	int size = textureSize(from, 0).x, j = int(i) * 4, x = j % size, y = j / size;
	return mat4(texelFetch(from, ivec2(x, y), 0), texelFetch(from, ivec2(x + 1, y), 0), texelFetch(from, ivec2(x + 2, y), 0), texelFetch(from, ivec2(x + 3, y), 0));
}
mat4 held(highp sampler2D from) {
	mat4 by = boneOf(from, onBones.x) * byWeights.x;
	if (byWeights.y > 0.) by += boneOf(from, onBones.y) * byWeights.y;
	if (byWeights.z > 0.) by += boneOf(from, onBones.z) * byWeights.z;
	if (byWeights.w > 0.) by += boneOf(from, onBones.w) * byWeights.w;
	return by * bound;
}
/** The lamp behind him lights his cloth in its own colour. On fur of that colour's opposite it would be green, so there it is nearly white. */
vec3 pales(vec3 color, float behind) { return mix(color, vec3(dot(color, vec3(.25, .5, .25))) * ${HIS_LAMP.warm}, ${HIS_LAMP.behind} * smoothstep(-.2, .4, behind)); }
/** What one lamp gives a place on a strand. N: the way the tuft faces there, T: the strand's own way, V: to the eye, t: how far out on it. */
vec3 lamp(vec3 L, vec3 color, vec3 N, vec3 T, vec3 V, float t, float open, float edge, float wild, float shaggy) {
	color = pales(color, -dot(L, V));
	float faces = dot(N, L), wraps = clamp((faces + .3) / 1.3, 0., 1.), along = dot(T, L), half_ = dot(T, normalize(L + V));
	float sheen = pow(max(0., 1. - pow2(half_ + .12 + .1 * wild)), 60.), glow = pow(max(0., 1. - pow2(half_ - .16 + .1 * wild)), 14.);
	float behind = clamp(-dot(L, V), 0., 1.);
	vec3 all = vBase * mix(max(0., faces), wraps * wraps * mix(1., sqrt(max(0., 1. - along * along)), .6), .3 + .7 * shaggy) * open;
	all += (vec3(.05) * sheen + vBase * .22 * glow) * wraps * open;
	all += (vBase * .75 + vec3(.05, .042, .03)) * behind * edge * clamp(faces + .5, 0., 1.) * t * 1.7;
	return all * color * RECIPROCAL_PI;
}
void main() {
	float t = corner.y, share = way.w * way.w, L = share * longest * grown * mix(.72, 1.08, seed.x) * (1. + .12 * seed.w);
	vec3 N = normalize(facing.xyz), D = normalize(way.xyz), side = normalize(cross(N, D));
	// What the workshop pressed flat lies under a cuff or a hem: it stays there. What is free of them is shaggier than it was modelled.
	float free_ = smoothstep(.2, .5, dot(N, D));
	L *= mix(mix(.8, 1., free_), 1.25, free_ * smoothstep(.05, .09, share * longest));
	float lean = seed.z * 2. - 1., own = seed.y * 2. - 1.;
	// Short fur is a velvet: no dark between its strands, and no tufts that show.
	float shaggy = smoothstep(.01, .075, share * longest);
	// A tuft has a lean of its own, and each strand a little one.
	vec3 leaves = normalize(D + N * mix(.1, .55, free_)), ends = normalize(D - N * .3 + side * (lean * .28 + own * .14 + seed.w * own * .5) + N * lean * .12);
	vec3 gathers = pull * mix(.35, .86, shaggy) * mix(.3, 1., free_) * grown;
	vec3 out_ = L * (leaves * t + (ends - leaves) * t * t * .5) + gathers * t * t * (3. - 2. * t);
	vec3 goes = L * (leaves + (ends - leaves) * t) + gathers * 6. * t * (1. - t);
	vec3 stands = root - N * (${SINKS} * share * longest * grown);
	mat4 now = held(boneTexture), late = held(lateTexture);
	mat3 turns = mat3(now);
	vec3 from = (now * vec4(stands, 1.)).xyz, way_ = turns * out_, Nw = normalize(turns * N);
	float unit = length(turns * D), whole = L * unit;
	// Its tip is where the skin was a moment ago, hangs a little, and stirs as he stands; never through him, and no longer for it.
	vec3 off = (late * vec4(stands + out_, 1.)).xyz - from - way_ + vec3(0., -.22, 0.) * whole;
	off += sways * whole * .1 * vec3(sin(time * 1.7 + root.y * 5. + root.x * 3.), 0., cos(time * 1.3 + root.x * 6.));
	off -= Nw * min(0., dot(off, Nw)) * .75;
	float far = length(off), most = whole * .95;
	if (far > most) off *= most / max(far, 1e-9);
	vec3 bent = way_ + off * t * t;
	bent *= mix(1., length(way_) / max(1e-9, length(bent)), .85);
	vec3 T = normalize(turns * goes + off * 2. * t + Nw * 1e-6), at = from + bent;
	vec3 V = isOrthographic ? normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])) : normalize(cameraPosition - at);
	vec3 across = normalize(cross(T, V) + vec3(1e-6, 0., 0.));
	// Never thinner than most of a point of the picture: what it is thinner than that it is fainter.
	float w = min(wide * (min(1., sqrt(share * longest / .15)) * .7 + .3), share * longest * .1 * wide / ${STRAND.wide}) * unit * mix(.7, 1.25, seed.y) * (1. - .92 * t * t), used = max(w, pixel * .62);
	// Faint strands over one another do not add up (each takes the same of a point's four parts), and he was brown and bald where he stands small: so there are fewer of them, each nearly whole.
	vThin = clamp(w / used, 0., 1.);
	used *= step(fract(seed.x * 13.7 + seed.y * 5.1), vThin / .9);
	vThin = max(vThin, .9);
	at += across * corner.x * used;

	// Lit as the tuft it is part of: a strand on the left of it faces left.
	vec3 round_ = turns * -pull / (${(STRAND.tuft * 0.55).toFixed(4)} * unit * max(.2, facing.w));
	vec3 lies = normalize((viewMatrix * vec4(normalize(Nw + round_ * mix(.2, .75, shaggy) * (1. - .3 * t) + across * corner.x * .25), 0.)).xyz), runs = normalize((viewMatrix * vec4(T, 0.)).xyz), eye = normalize((viewMatrix * vec4(V, 0.)).xyz);
	// Looked at from its tips it is a bright pile and no hole.
	float down = pow2(dot(runs, eye));
	// His caramel is light at its tips; his beard stays chestnut to its ends.
	vec3 paint = textureLod(map, laid, .7).rgb;
	float gold = smoothstep(.2, .5, paint.r);
	vec3 deep = mix(paint, paint * (paint * .5 + .32) * vec3(1., .88, .8), shaggy * (1. - .45 * down)), tip = paint * mix(vec3(1.18), mix(vec3(1.3, 1.25, 1.2), vec3(1.55, 1.58, 1.5), gold), shaggy) + vec3(.07, .055, .025) * shaggy * gold;
	vBase = mix(mix(deep, paint, smoothstep(0., .45, t)), tip, smoothstep(.45, 1., t)) * (1. + .12 * shaggy + mix(.12, .28, shaggy) * (fract(seed.z * 7.3 + seed.y * .25) - .5));
	float open = mix(mix(1., .56 + .22 * down, shaggy), 1., pow(t, .7)), edge = pow2(1. - clamp(dot(lies, eye), 0., 1.));
	vLit = getAmbientLightIrradiance(ambientLightColor) * vBase * open * RECIPROCAL_PI;
	#if NUM_HEMI_LIGHTS > 0
	for (int i = 0; i < NUM_HEMI_LIGHTS; i++) vLit += mix(hemisphereLights[i].groundColor, hemisphereLights[i].skyColor, .5 * dot(lies, hemisphereLights[i].direction) + .5) * vBase * open * RECIPROCAL_PI;
	#endif
	#if NUM_DIR_LIGHTS > 0
	for (int i = 0; i < NUM_DIR_LIGHTS; i++) vLit += lamp(directionalLights[i].direction, directionalLights[i].color, lies, runs, eye, t, open, edge, own, shaggy);
	#endif
	#if NUM_POINT_LIGHTS > 0
	vec3 seen = (viewMatrix * vec4(at, 1.)).xyz;
	IncidentLight falls;
	for (int i = 0; i < NUM_POINT_LIGHTS; i++) { getPointLightInfo(pointLights[i], seen, falls); vLit += lamp(falls.direction, ${HIS_LAMP.red("falls.color")}, lies, runs, eye, t, open, edge, own, shaggy); }
	#endif
	// His own lamp (lamp.ts): a pile of fur takes it as a round soft thing does, however its strands lie.
	float before = clamp((dot(lies, ${HIS_LAMP.way}) + ${HIS_LAMP.round}) / (1. + ${HIS_LAMP.round}), 0., 1.);
	vLit += vBase * ${HIS_LAMP.color} * before * before * mix(open, 1., .35) * ${HIS_LAMP.chestnut("paint.r")} * (1. - clamp(vLit, 0., 1.));
	vLit += room * ${HIS_LAMP.edge("lies")} * (.06 + 1.1 * paint) * t * mix(.3, 1., shaggy);
	if (glow.r + glow.g + glow.b > 0.) vLit += textureLod(glowMap, laid, .7).rgb * glow * open;
	vAcross = corner.x;
	vec3 transformed = (inward * vec4(at, 1.)).xyz;
	#include <project_vertex>
}`;

const SHOWS = `
#include <common>
uniform float light;
varying vec3 vBase, vLit;
varying float vAcross, vThin;
void main() {
	vec4 diffuseColor = vec4(vBase * light, vThin);
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vLit * light * (1. - .25 * vAcross * vAcross);
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;
