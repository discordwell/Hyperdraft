// The night a fight is fought in: sky, moon, sea, fog and shore, and every light that falls on them. One world of three
// dimensions seen through the stage as through a window: whatever stands at z 0 (Pip, the foes) keeps its place on the
// glass however the eye behind it moves, and all that lies further back slides past it.
//
// Units are the stage's: five high, 0 in the middle. The water lies flat at `ground`, just under the figures' feet, and
// the sea meets the sky at `HORIZON`. The shaders keep light linear and turn it to the screen's own values last.

import * as THREE from "three";
import { eyeAt } from "./eye.ts";
import { makeRuin } from "./church.ts";
import type { beaconAt } from "./light.ts";
import { bandMap, cloudMap, dice, fogMap, moonMap, rippleMap, starMap } from "./paint.ts";
import type { Doing, Elsewhere, Guest, Place } from "./places.ts";
import { DOING, makePlace } from "./places.ts";
import { farTower, makeShore } from "./shores.ts";

export const HORIZON = 0.3;
/** How far the eye stands behind the glass, and how far out the shore lies. */
const EYE = 5, SHORE_Z = -11;
/** The most of each a frame is lit by: a fixed number, so no fight ever stops to build a new shader. */
const LIGHTS = 6, FOES = 5, RINGS = 4;

export type Skies = {
  readonly zenith: string; readonly upper: string; readonly haze: string;
  readonly moon: string; readonly at: readonly [x: number, y: number]; readonly size: number; readonly shine: number;
  readonly deep: string; readonly swell: number; readonly stars: number; /** The band of far stars across the sky. */ readonly band: number; readonly cloud: readonly [thin: number, thick: number]; readonly fog: number;
  /** Where the shore stands on the glass, and its size. */
  readonly shore: readonly [x: number, size: number];
};

/** The night as an act's first stop sees it: the beacon far off, before a moon that is low and large. By its keeper all is as in `NIGHTS`. */
type Afar = { readonly z: number; readonly x: number; /** How far round it the coast is seen from. */ readonly turn: number; readonly at: readonly [x: number, y: number]; readonly size: number };
const AFAR: readonly Afar[] = [
  { z: -27, x: -0.66, turn: -0.5, at: [-0.78, 0.92], size: 0.74 },
  { z: -26, x: -0.6, turn: 0.45, at: [-0.7, 1.05], size: 0.52 },
  { z: -27, x: -0.62, turn: -0.4, at: [-0.72, 1.0], size: 0.74 },
];
/** The act's own sky. */
export const nightOf = (act: number): Skies => NIGHTS[act - 1] ?? NIGHTS[0]!;
const between = (from: number, to: number, u: number): number => from + (to - from) * u;

const NIGHTS: readonly Skies[] = [
  // A glass harbour: still water, a clear moon.
  { zenith: "#050b1e", upper: "#0f2a48", haze: "#2f7580", moon: "#f3f4dd", at: [-1.28, 1.32], size: 0.6, shine: 1, deep: "#03101c", swell: 0.055, stars: 0.75, band: 0, cloud: [0.52, 0.86], fog: 0.55, shore: [0.02, 1] },
  // A drowned choir: fog, a cold moon behind it.
  { zenith: "#06071b", upper: "#1a2256", haze: "#4560a4", moon: "#c8e4ff", at: [-0.92, 1.5], size: 0.42, shine: 0.85, deep: "#050819", swell: 0.1, stars: 0.4, band: 0, cloud: [0.4, 0.8], fog: 1, shore: [0.12, 1] },
  // Midnight under an eclipse: a black swell, every star out.
  { zenith: "#05040f", upper: "#170f30", haze: "#54294a", moon: "#ffd3a6", at: [-0.98, 1.36], size: 0.62, shine: 0.8, deep: "#07050f", swell: 0.15, stars: 1.25, band: 1, cloud: [0.56, 0.9], fog: 0.4, shore: [0.06, 1] },
];

/** A light on the scene, where it stands on the glass, and how far it carries over the water. */
export type Glow = { x: number; y: number; z: number; reach: number; power: number; color: THREE.Color };
export type Ring = { x: number; z: number; r: number; power: number };

/** One frame of light. */
export type Frame = {
  time: number;
  /** The glass's half width, and where the water lies on it. */
  half: number; ground: number;
  sway: number;
  /** Pip's lantern first; then the foes' own light and the blow's. */
  glows: readonly Glow[];
  foes: readonly { readonly x: number; readonly wide: number }[];
  rings: readonly Ring[];
  /** A warm ring running out from the lantern as the wick catches: how far it has gone, how strong it still is. */
  catching: Ring;
  beacon: ReturnType<typeof beaconAt>;
  /** How much of the moon is covered. */
  cover: number;
  /** How near the beacon is, 0 to 1. */
  near: number;
  /** What of the drowned church stands near in the water, on the foes' side. */
  church?: number;
  /** 0 to 1 each: the sea held still, the moon turned to blood, morning coming up behind it all, every light but the last put out. */
  calm: number; blood: number; dawn: number; dark: number;
  /** Where the fight goes on, if not under this sky (places.ts); and for a page's place, what Pip does there. */
  place: Place | null; doing?: Doing; guest?: Guest | null;
  /** A picture seen from another place than the fights are (aloft.ts): no shore and no fog stand in it, `eye` is how high on the glass the eye is, and the sea's edge with it, and `moon` is where the moon is, from there, and its size. */
  view?: { readonly eye: number; readonly moon: readonly [x: number, y: number, size: number]; /** How far the act's sky has become the place's own, 0 to 1. */ readonly skies?: number };
};

const HEAVEN = /* glsl */ `
  uniform vec3 zenith, upper, haze, moonColor;
  uniform vec4 moon;
  uniform vec2 thick;
  uniform float cover, shine, blood, dawn, dark, clock, hushed;
  uniform sampler2D clouds, face;
  float moonAway(vec2 d) { return length(d - moon.xy) / moon.z; }
  vec3 moonTint() { return mix(moonColor, vec3(1., .07, .05), blood); }
  vec3 heaven(vec2 d) {
    float e = max(d.y, 0.);
    // A bite out of it takes no light yet.
    float open = shine * (1. - .93 * cover * smoothstep(0., .45, cover));
    vec3 c = mix(haze * (.35 + .65 * open), upper * (.55 + .45 * open), smoothstep(0., .13, e));
    c = mix(c, zenith, smoothstep(.09, .4, e));
    // The whole moon covered takes the sky with it: what is left is the lantern's.
    c *= 1. - .5 * smoothstep(.75, 1., cover);
    float r = moonAway(d);
    vec3 m = moonTint();
    vec3 aura = mix(m, m * vec3(.42, .74, 1.12), .75 * (1. - blood));
    c += aura * open * (1. - .4 * hushed) * (.3 * exp(-max(r - .9, 0.) * 1.3) + .06 / (1. + r * r * .12));
    vec2 q = vec2(d.x * .62, e * 1.7 + .13 / (e + .3));
    float v = texture2D(clouds, q + vec2(clock * .0035, 0.)).r * .64 + texture2D(clouds, q * 2.6 - vec2(clock * .006, .1)).r * .36;
    float k = smoothstep(thick.x, thick.y, v) * smoothstep(.0, .07, e);
    vec3 lining = mix(m, aura, .7) * open * (.05 + .46 * exp(-r * .75)) + haze * .10;
    c = mix(c, lining * (1.25 - .75 * k), k * .8);
    if (dawn > 0.) c += dawn * (vec3(1., .36, .13) * exp(-e * 7.) + vec3(.72, .30, .34) * .34 * exp(-e * 2.2) + vec3(1., .5, .22) * .3 * k * exp(-e * 3.)) * (.55 + .45 * exp(-abs(d.x - .1) * 1.8));
    return c * (1. - .86 * dark);
  }
  // The moon's disc over the sky c: its face, the shadow across it, and what burns round the edge once it is covered. veil: the cloud before it.
  vec3 moonIn(vec3 c, vec2 d, float veil) {
    float r = moonAway(d), gone = smoothstep(.55, 1., cover);
    float disc = 1. - smoothstep(.985, 1.012, r);
    vec2 on = (d - moon.xy) / moon.z;
    vec3 lit = moonTint() * texture2D(face, on * .5 + .5).r * (.6 - .1 * r * r) * mix(1., .55, blood) * mix(vec3(1.), vec3(.5, .6, .68), hushed);
    vec2 shade = on - vec2(.8, .6) * 2.12 * (1. - cover);
    float covered = 1. - smoothstep(.97, 1.03, length(shade));
    vec3 shadow = mix(vec3(.014, .008, .020), vec3(.0), gone * .95);
    float thin = smoothstep(.62, 1.1, veil) * .5;
    c = mix(c, mix(lit * shine * (1. - thin), shadow, covered) * (1. - .7 * dark), disc);
    float a = atan(on.y, on.x);
    float rays = .5 + .32 * sin(a * 7. + 1.3) * sin(a * 3. - .4) + .22 * sin(a * 17. + clock * .12);
    float corona = gone * smoothstep(.96, 1.01, r) * (exp(-(r - 1.) * 9.) * 1.1 + rays * exp(-(r - 1.) * 2.6) * .34);
    c += vec3(.92, .74, .95) * corona * (1. - .5 * dark);
    c += vec3(1., .82, .62) * gone * exp(-pow((r - 1.005) * 34., 2.)) * (.35 + .65 * smoothstep(-.2, 1., dot(normalize(on), vec2(-.6, .8))));
    return c;
  }
  vec3 soften(vec3 c) { return mix(c, .7 + .3 * (1. - exp(-(c - .7) / .55)), step(.7, c)); }
  float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }`;

const SKY = /* glsl */ `
  varying vec3 way;
  uniform float starry, milk;
  uniform sampler2D stars, band;
  ${HEAVEN}
  void main() {
    vec2 d = way.xy / max(.08, -way.z);
    vec3 c = heaven(d);
    float r = moonAway(d);
    float e = max(d.y, 0.);
    float gone = smoothstep(.55, 1., cover);
    float twinkle = .6 + .4 * sin(clock * 1.7 + dot(floor(d * 90.), vec2(12.9, 78.2)));
    vec3 star = texture2D(stars, d * vec2(.78, 1.5)).rgb;
    float veil = texture2D(clouds, vec2(d.x * .62, e * 1.7 + .13 / (e + .3)) + vec2(clock * .0035, 0.)).r;
    c += star * star * starry * twinkle * smoothstep(.015, .2, e) * smoothstep(1.02, 1.7 + 1.4 * (1. - gone), r) * (1. - smoothstep(thick.x - .12, thick.y, veil)) * (1. - .8 * dark);
    if (milk > 0.) {
      vec3 far = texture2D(band, vec2(d.x * .5 + .5, d.y * 2.1)).rgb;
      // Over its picture's edge there is no more of it.
      c += far * far * milk * smoothstep(.0, .16, e) * smoothstep(.47, .38, e) * smoothstep(1., 1.9, r) * (1. - .7 * smoothstep(thick.x, thick.y, veil)) * (1. - .55 * gone) * (1. - .8 * dark);
    }
    c = moonIn(c, d, veil);
    gl_FragColor = vec4(soften(c), 1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb += grain(gl_FragCoord.xy) / 200.;
  }`;

const SEA = /* glsl */ `
  varying vec3 place;
  uniform vec3 eye, deep, fogColor, beamAt, lampColor;
  uniform vec2 beamWay, pixels;
  uniform float swell, glass, starry, calm, lit, beam, fogged;
  uniform sampler2D ripples, mirror, stars;
  uniform vec4 glowAt[${LIGHTS}];
  uniform vec3 glowColor[${LIGHTS}];
  uniform vec2 foe[${FOES}];
  uniform vec4 ring[${RINGS}];
  uniform vec4 catching;
  uniform vec4 far[2];
  ${HEAVEN}
  void main() {
    vec3 p = place;
    float away = -(viewMatrix * vec4(p, 1.)).z;
    vec3 look = normalize(p - eye);
    float still = 1. - .82 * calm;
    vec2 q = p.xz * vec2(.19, .3);
    vec3 a = texture2D(ripples, q + vec2(clock * .021, clock * .034)).rgb;
    vec3 b = texture2D(ripples, q * 2.35 + vec2(-clock * .031, clock * .047)).rgb;
    vec3 w = texture2D(ripples, q * .37 + vec2(clock * .008, clock * .013)).rgb;
    // Small water, seen only close by.
    float close = 1. - smoothstep(2.5, 11., away);
    vec3 s = texture2D(ripples, q * 6.7 + vec2(clock * .06, -clock * .043)).rgb;
    vec2 lean = ((a.xy - .5) + (b.xy - .5) * .7 + (w.xy - .5) * 1.5 + (s.xy - .5) * .8 * close) * 2.;
    float crest = a.b * .4 + b.b * .3 + w.b * .3;
    float amp = swell * still / (1. + away * .018);
    vec3 warm = vec3(0.);
    // Rings on the water: where a blow landed, and the one the wick sends out as it catches.
    for (int i = 0; i < ${RINGS}; i++) {
      if (ring[i].w <= 0.) continue;
      vec2 o = p.xz - ring[i].xy; float d = length(o), g = exp(-pow((d - ring[i].z) * 5., 2.)) * ring[i].w;
      lean += o / max(d, .01) * g * 1.6 * sin((d - ring[i].z) * 16.);
      crest += g * .5;
    }
    if (catching.w > 0.) { vec2 o = p.xz - catching.xy; float d = length(o), g = exp(-pow((d - catching.z) * 2.2, 2.)) * catching.w;
      lean += o / max(d, .01) * g * .9 * sin((d - catching.z) * 9.);
      warm += lampColor * g * (.35 + 1.1 * crest * crest); }
    vec3 n = normalize(vec3(lean.x * amp, 1., lean.y * amp));
    vec3 r = reflect(look, n);
    r.y = abs(r.y);
    float grazing = 1. - max(dot(-look, n), 0.);
    float gloss = mix(.12 + .88 * pow(grazing, 3.2), .8, glass);
    vec3 c = heaven(r.xy / max(.08, -r.z)) * gloss + deep * (1. - .8 * dark);
    // Quite still, it has the moon and the stars in it as they are.
    if (glass > .01) { vec2 up = r.xy / max(.08, -r.z); vec3 star = texture2D(stars, up * vec2(.78, 1.5)).rgb; c = mix(c, moonIn(c + star * star * starry * .7 * step(1.02, moonAway(up)), up, .5), glass * .86); }
    // The moon's road.
    vec3 toMoon = normalize(vec3(moon.x, moon.y, -1.));
    float along = max(dot(r, toMoon), 0.);
    float full = shine * (1. - .97 * cover) * (1. - .9 * dark);
    c += mix(moonTint(), vec3(.62, .84, 1.), .4 * (1. - blood)) * full * (1. - .8 * glass) * (pow(along, 900.) * .72 + pow(along, 90.) * .11 * (.3 + crest)) * (1. - .3 * calm);
    // What stands over the water, upside down in it.
    vec2 at = gl_FragCoord.xy / pixels;
    // By the long water only: small water this near would tear the picture to crumbs.
    vec2 tilt = ((a.xy - .5) + (b.xy - .5) * .5 * (1. - .75 * close) + (w.xy - .5) * 1.7) * 2.;
    vec4 seen = texture2D(mirror, at + vec2(tilt.x * .010, tilt.y * .024) * (.4 + swell * 9.) * still * (1. - glass) * (.5 + 3.2 / away));
    if (glass > .01) { vec2 o = 1.5 / pixels; seen = mix(seen, .25 * (texture2D(mirror, at + o * vec2(1., .35)) + texture2D(mirror, at + o * vec2(-.35, 1.)) + texture2D(mirror, at - o * vec2(1., .35)) + texture2D(mirror, at - o * vec2(-.35, 1.))), glass); }
    c = mix(c, seen.rgb, seen.a * mix(.34 + .5 * pow(grazing, 1.5), .84, glass));
    c += seen.rgb * (1. - seen.a) * .55;
    // Every lamp: a pool about it as far as it reaches, and its own broken road.
    float winks = mix(smoothstep(.54, .84, a.b * .55 + b.b * .45 + .3 * (w.b - .5)), pow(max(0., 1. - 3.2 * abs(s.b - b.b * .6 - a.b * .4)), 5.) * smoothstep(.25, .7, w.b * .6 + a.b * .4), .85 * close);
    for (int i = 0; i < ${LIGHTS}; i++) {
      if (glowAt[i].w < .02) continue;
      vec3 to = glowAt[i].xyz - p;
      float flat2 = dot(to.xz * vec2(1., .8), to.xz * vec2(1., .8)), reach = glowAt[i].w;
      float fall = max(0., 1. - flat2 / (reach * reach)); fall *= fall;
      float shade = 1.;
      if (i == 0) for (int k = 0; k < ${FOES}; k++) {
        if (foe[k].y <= .01) continue;
        vec2 e = p.xz - glowAt[0].xz, f = vec2(foe[k].x, 0.) - glowAt[0].xz;
        float u = dot(f, e) / max(dot(e, e), .001);
        shade *= 1. - .8 * step(.05, u) * (1. - smoothstep(.82, 1., u)) * (1. - smoothstep(foe[k].y * .45, foe[k].y * 1.15, length(e * u - f)));
      }
      // Lit water is clear, not sand: a little of the light comes back out of it with the sea's own colour, the rest off the faces that catch it.
      float toward = max(dot(r, normalize(to)), 0.), glint = pow(toward, 60.), sheen = pow(toward, 7.);
      vec3 body = mix(dot(glowColor[i], vec3(.45, .45, .1)) * vec3(.34, .66, .82), glowColor[i], .25) * (.011 + .05 * crest * crest);
      vec3 faces = glowColor[i] * (winks * (.15 + .62 * sheen) + .04 * sheen);
      vec3 shed = fall * shade * (body + faces) + glowColor[i] * glint * (.28 + .75 * crest) * min(1., reach * .35) * mix(1., shade, .6) / (1. + dot(to, to) * .05);
      c += (1. - .85 * glass) * shed / (1. + .85 * shed.r);
    }
    c += warm;
    // The beacon: its road to you, and the beam going over the water like a hand.
    if (lit > .003) {
      vec3 to = beamAt - p;
      c += lampColor * lit * pow(max(dot(r, normalize(to)), 0.), 130.) * .85 * (.4 + crest);
      vec2 o = p.xz - beamAt.xz; float d = length(o);
      float facing = dot(o / d, beamWay);
      c += lampColor * beam * (smoothstep(.93, 1., facing) * .10 + smoothstep(.988, .9995, facing) * .5) * (.25 + 1.5 * crest * crest) * exp(-d * .028);
    }
    for (int i = 0; i < 2; i++) if (far[i].w > 0.) c += lampColor * far[i].w * pow(max(dot(r, normalize(far[i].xyz - p)), 0.), 420.) * (.5 + crest) * 1.6;
    float mistiness = 1. - exp(-max(away - 7., 0.) * .021 * (.35 + fogged));
    c = mix(c, fogColor * (1. - .85 * dark), mistiness);
    gl_FragColor = vec4(soften(c), 1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb += grain(gl_FragCoord.xy) / 200.;
  }`;

export const BEAM = {
  vertexShader: /* glsl */ `
    varying vec2 at;
    uniform vec3 way; uniform float run, narrow, wide;
    void main() {
      at = uv;
      vec3 from = (modelMatrix * vec4(0., 0., 0., 1.)).xyz, w = normalize(mat3(modelMatrix) * way);
      vec3 p = from + w * run * uv.x;
      vec3 side = normalize(cross(w, p - cameraPosition));
      p += side * (uv.y - .5) * mix(narrow, wide, uv.x);
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
    }`,
  fragmentShader: /* glsl */ `
    varying vec2 at;
    uniform vec3 color; uniform float power, clock; uniform sampler2D clouds;
    void main() {
      float a = abs(at.y - .5) * 2.;
      float body = pow(1. - a, 2.) * .55 + pow(1. - a, 9.) * .75;
      float smoke = .72 + .5 * texture2D(clouds, vec2(at.x * .9 - clock * .01, at.y * .22 + clock * .006)).r;
      float k = body * smoke * pow(1. - at.x, 1.7) * smoothstep(0., .012, at.x) * power;
      gl_FragColor = vec4(color * k, 1.);
      #include <colorspace_fragment>
    }`,
};

const spot = () => new THREE.Vector4(0, 0, 0, 0), hue = (c: string) => new THREE.Color(c);

/** What only adds light. It leaves alpha alone, or the water's picture would take a beam for something solid. */
export const LIGHT = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } as const;

function dot(): THREE.CanvasTexture {
  const image = document.createElement("canvas");
  image.width = image.height = 128;
  const pen = image.getContext("2d")!, light = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, alpha] of [[0, 1], [0.08, 0.82], [0.2, 0.42], [0.42, 0.14], [0.7, 0.035], [1, 0]] as const) light.addColorStop(at, `rgba(255,255,255,${alpha})`);
  pen.fillStyle = light;
  pen.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(image);
}

/** The pictures every night shares. */
export type Maps = ReturnType<typeof makePictures>;
function makePictures(band: boolean) {
  const random = dice(719);
  return { clouds: cloudMap(random), ripples: rippleMap(random), stars: starMap(random), face: moonMap(random), fog: fogMap(random), dot: dot(), band: bandMap(random, band) };
}

/** Draws a scene as its camera sees it, or has it compiled (show.ts). */
export type Render = (scene: THREE.Scene, camera: THREE.Camera) => void;
export type NightWorld = ReturnType<typeof makeNight>;

/** `beacons`: how many burn already, far off. The others of the three stand out there with no light in them. */
export function makeNight(act: number, beacons: number) {
  const night = NIGHTS[act - 1] ?? NIGHTS[0]!, afar = AFAR[act - 1] ?? AFAR[0]!;
  const maps = makePictures(night.band > 0);
  const scene = new THREE.Scene();
  const haze = hue(night.haze), lampColor = hue("#ffdc95");
  const veil = haze.clone().multiplyScalar(0.42);
  scene.fog = new THREE.Fog(veil.clone(), 9, 74);
  const camera = new THREE.PerspectiveCamera();
  camera.matrixAutoUpdate = false;

  const heaven = {
    zenith: { value: hue(night.zenith) }, upper: { value: hue(night.upper) }, haze: { value: haze }, moonColor: { value: hue(night.moon) },
    moon: { value: new THREE.Vector4(night.at[0] / EYE, (night.at[1] - HORIZON) / EYE, night.size / EYE, 0) }, thick: { value: new THREE.Vector2(...night.cloud) },
    cover: { value: 0 }, shine: { value: night.shine }, blood: { value: 0 }, dawn: { value: 0 }, dark: { value: 0 }, clock: { value: 0 }, hushed: { value: 0 }, clouds: { value: maps.clouds }, face: { value: maps.face },
  };
  const eye = { value: new THREE.Vector3(0, HORIZON, EYE) };

  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { ...heaven, starry: { value: night.stars }, milk: { value: night.band }, band: { value: maps.band }, stars: { value: maps.stars } },
    // Every point of it is a way from the eye, whatever that is turned to.
    vertexShader: "varying vec3 way; void main() { way = transpose(mat3(viewMatrix)) * vec3((position.x + projectionMatrix[2][0]) / projectionMatrix[0][0], (position.y + projectionMatrix[2][1]) / projectionMatrix[1][1], -1.); gl_Position = vec4(position.xy, 1., 1.); }",
    fragmentShader: SKY, depthWrite: false, depthFunc: THREE.LessEqualDepth,
  }));
  sky.frustumCulled = false;
  sky.renderOrder = 20;

  const mirror = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true });
  const water = new THREE.ShaderMaterial({
    uniforms: {
      ...heaven, eye, deep: { value: hue(night.deep) }, fogColor: { value: veil }, ripples: { value: maps.ripples }, mirror: { value: mirror.texture }, pixels: { value: new THREE.Vector2(1, 1) },
      swell: { value: night.swell }, glass: { value: 0 }, starry: { value: night.stars }, stars: { value: maps.stars }, calm: { value: 0 }, lit: { value: 0 }, beam: { value: 0 }, fogged: { value: night.fog }, beamAt: { value: new THREE.Vector3() }, beamWay: { value: new THREE.Vector2(0, 1) }, lampColor: { value: lampColor },
      glowAt: { value: Array.from({ length: LIGHTS }, spot) }, glowColor: { value: Array.from({ length: LIGHTS }, () => new THREE.Color()) },
      foe: { value: Array.from({ length: FOES }, () => new THREE.Vector2()) }, ring: { value: Array.from({ length: RINGS }, spot) }, catching: { value: spot() }, far: { value: [spot(), spot()] },
    },
    vertexShader: "varying vec3 place; void main() { place = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(place, 1.); }",
    fragmentShader: SEA,
  });
  // In strips, narrow near the eye: one plane a kilometre long would wobble where it is closest.
  const sheet = new THREE.PlaneGeometry(1, 1, 1, 24).rotateX(-Math.PI / 2);
  const flat = sheet.getAttribute("position");
  for (let i = 0; i < flat.count; i++) {
    const u = flat.getZ(i) + 0.5, z = 4.4 - 520 * (1 - u) ** 3.2;
    flat.setXYZ(i, flat.getX(i) * (60 + (4.4 - z) * 6), 0, z);
  }
  const sea = new THREE.Mesh(sheet, water);
  sea.frustumCulled = false;
  sea.renderOrder = 10;
  scene.add(sky, sea);

  const way = new THREE.Vector3();
  // The shore, and the lights that fall on it: mirrored whole for the water's picture of them.
  const land = new THREE.Group(), coast = new THREE.Group(), suns = new THREE.Group();
  scene.add(land);
  land.add(coast);
  coast.add(suns);
  const shore = makeShore(act, dice(1031 + act * 77));
  shore.root.scale.setScalar(night.shore[1]);
  coast.add(shore.root);
  const moonlight = new THREE.DirectionalLight(hue(night.moon), 2.2);
  const skylight = new THREE.HemisphereLight(hue(night.upper).lerp(new THREE.Color("#a9c8ff"), 0.35), hue(night.deep), 0.9);
  const warmth = new THREE.DirectionalLight("#ffc978", 0);
  warmth.position.set(-3, 1.2, 9);
  const lamplight = new THREE.PointLight("#ffd48a", 0, 16, 1.3);
  suns.add(moonlight, moonlight.target, skylight, warmth, warmth.target, lamplight);

  // Cut into many lengths: a beam widens as it goes, and one long quad would be lit on one side of its diagonal only.
  const reach = () => new THREE.PlaneGeometry(1, 1, 48, 2);
  const beams = [0, Math.PI].map((turn) => {
    const mesh = new THREE.Mesh(reach(), new THREE.ShaderMaterial({
      uniforms: { way: { value: new THREE.Vector3(1, 0, 0) }, run: { value: 1 }, narrow: { value: 0.34 }, wide: { value: 5.4 }, color: { value: hue("#ffe6ae") }, power: { value: 0 }, clock: heaven.clock, clouds: { value: maps.clouds } },
      ...BEAM, ...LIGHT, side: THREE.DoubleSide,
    }));
    mesh.frustumCulled = false;
    mesh.renderOrder = 40;
    coast.add(mesh);
    return { mesh, turn };
  });
  const flare = (color: string) => new THREE.Sprite(new THREE.SpriteMaterial({ map: maps.dot, color, fog: false, opacity: 0, ...LIGHT }));
  const halo = flare("#ffcf7d"), core = flare("#fff3d0");
  for (const s of [halo, core]) { s.renderOrder = 41; coast.add(s); }

  const lampPoint = new THREE.Vector3(), moonNow = { x: 0 };
  let stands = -1;
  /** The coast and the moon as they are seen `near` the beacon, and all that is lit from its lamp with them. */
  function stand(near: number) {
    if (near === stands) return;
    stands = near;
    // Even steps on the glass, not over the water: the last stops would else bring all of it.
    const z = EYE - 1 / between(1 / (EYE - afar.z), 1 / (EYE - SHORE_Z), near);
    shore.root.position.set((between(afar.x, night.shore[0], near) * (EYE - z)) / EYE, 0, z);
    shore.root.rotation.y = afar.turn * (1 - near);
    shore.root.updateMatrix();
    lampPoint.copy(shore.lamp).applyMatrix4(shore.root.matrix);
    lamplight.position.copy(lampPoint).add(way.set(0, -0.35, 0.9));
    warmth.target.position.set(0, 1, z);
    for (const { mesh } of beams) mesh.position.copy(lampPoint);
    for (const s of [halo, core]) s.position.copy(lampPoint).add(way.set(0, 0, 0.5));
    const [x, y, size] = [between(afar.at[0], night.at[0], near), between(afar.at[1], night.at[1], near), between(afar.size, night.size, near)];
    moonNow.x = x;
    heaven.moon.value.set(x / EYE, (y - HORIZON) / EYE, size / EYE, 0);
    moonlight.position.set(x * 5, y * 4.4, -9);
  }

  stand(1);

  // Beacons behind you, an act away each: low on the horizon, turning, in the gaps of the shore: clear of Pip's wings, the needles and the bell tower.
  const places = act === 1 ? ([[-3.15, -62], [3.5, -78]] as const) : act === 2 ? ([[-0.4, -58], [0.68, -74]] as const) : ([[-0.6, -58], [0.68, -74]] as const);
  const fars = places.map(([x, z], i) => {
    const tower = farTower(), burning = i < beacons;
    const wx = (x * (EYE - z)) / EYE;
    tower.position.set(wx, 0, z);
    tower.scale.setScalar(1.55);
    // A dark one is only a cap that floats over the hills.
    tower.visible = burning;
    (tower.material as THREE.MeshStandardMaterial).fog = false;
    const glow = flare("#ffd58c"), star = flare("#fff4d4");
    for (const s of [glow, star]) { s.position.set(wx, 5.3, z + 1); s.renderOrder = 39; coast.add(s); }
    const ray = new THREE.Mesh(reach(), beams[0]!.mesh.material.clone());
    ray.material.uniforms = { ...THREE.UniformsUtils.clone({ way: { value: new THREE.Vector3(1, 0, 0) }, run: { value: 26 }, narrow: { value: 0.5 }, wide: { value: 5 }, color: { value: hue("#ffdf9f") }, power: { value: 0 } }), clock: heaven.clock, clouds: { value: maps.clouds } };
    ray.position.set(wx, 5.3, z);
    ray.frustumCulled = false;
    ray.renderOrder = 38;
    coast.add(tower, ray);
    return { burning, glow, star, ray, x: wx, z, phase: i * 2.4 };
  });

  // Fog, in banks that drift past each other.
  const banks = ([[-15, 30, 3.0, 0.55, 0.5], [-8.2, 24, 1.9, 0.62, -0.35], [-13.2, 40, 4.4, 0.4, 0.2], [-30, 80, 9, 0.7, -0.6], [-4.6, 17, 1.1, 0.42, 0.45]] as const).map(([z, wide, high, power, drift], i) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(wide, high), new THREE.MeshBasicMaterial({ map: maps.fog, transparent: true, depthWrite: false, fog: false, color: haze.clone().lerp(hue(night.moon), 0.16).multiplyScalar(0.62) }));
    mesh.position.set((i - 2) * 2.2, high * 0.3, z);
    mesh.renderOrder = 30 + i;
    scene.add(mesh);
    return { mesh, power, drift, home: mesh.position.x, high, color: mesh.material.color.clone() };
  });

  function size(width: number, height: number) {
    mirror.setSize(Math.max(2, Math.round(width / 2)), Math.max(2, Math.round(height / 2)));
    water.uniforms["pixels"]!.value.set(width, height);
  }

  // The other places this fight can go on in, each built before it is needed.
  // One piece at a time, made as its fight begins: a few thousand corners in one mesh, drawn once and once more for the water's picture of it.
  let church: { readonly ruin: number; readonly mesh: THREE.Mesh } | null = null;
  function churchIs(ruin: number) {
    if (ruin === (church?.ruin ?? 0)) return;
    if (church !== null) { church.mesh.removeFromParent(); church.mesh.geometry.dispose(); (church.mesh.material as THREE.Material).dispose(); }
    church = ruin === 0 ? null : { ruin, mesh: makeRuin(ruin) };
    if (church !== null) coast.add(church.mesh);
  }
  const elsewhere = new Map<Place, Elsewhere>();
  let here: Place | null = null, skies = night, swell = night.swell;
  function build(place: Place): Elsewhere {
    let p = elsewhere.get(place);
    if (p === undefined) {
      elsewhere.set(place, (p = makePlace(place, act, maps)));
      p.root.visible = false;
      land.add(p.root);
      if (p.back !== undefined) { p.back.visible = false; scene.add(p.back); }
    }
    return p;
  }
  /** Takes one that is not needed again out of the night, for whoever asks to let go of. */
  function drop(place: Place): THREE.Object3D | null {
    const p = elsewhere.get(place);
    if (p === undefined || place === here) return null;
    elsewhere.delete(place);
    p.leave?.();
    p.root.removeFromParent();
    return p.root;
  }
  /** Has the scene stand in `place`, or on its own shore again. */
  function go(place: Place | null) {
    if (place === here) return;
    // Asked for before its pieces were all put together, it is so now.
    if (place !== null) while (build(place).grow?.() === true);
    const was = here === null ? null : build(here), next = place === null ? null : build(place);
    for (const [p, on] of [[was, false], [next, true]] as const) if (p !== null) { p.root.visible = on; if (p.back !== undefined) p.back.visible = on; }
    // Under the open sky the act's own goes on.
    coast.visible = next === null || next.shore === true;
    // A place that keeps the act's shore has lights of its own to show it by.
    suns.visible = next === null;
    sea.visible = next?.sea !== false;
    sky.visible = next?.back === undefined;
    [here, skies] = [place, next?.skies ?? night];
    dress(1);
    [(scene.fog as THREE.Fog).near, (scene.fog as THREE.Fog).far] = next?.air ?? [9, 74];
  }
  const hues = [[heaven.zenith.value, "zenith"], [heaven.upper.value, "upper"], [haze, "haze"], [heaven.moonColor.value, "moon"], [water.uniforms["deep"]!.value as THREE.Color, "deep"]] as const, toward = new THREE.Color();
  /** The sky of where the scene stands, `u` of it, and the act's the rest. */
  function dress(u: number) {
    for (const [color, name] of hues) color.set(night[name]).lerp(toward.set(skies[name]), u);
    heaven.thick.value.set(between(night.cloud[0], skies.cloud[0], u), between(night.cloud[1], skies.cloud[1], u));
    swell = between(night.swell, skies.swell, u);
    heaven.shine.value = sky.visible ? between(night.shine, skies.shine, u) : 0;
  }

  const pane = eyeAt();
  let hushedAt = -9;
  function set(f: Frame) {
    go(f.place);
    stand(f.near);
    churchIs(f.church ?? 0);
    const eyeHigh = f.view?.eye ?? HORIZON;
    if (f.view !== undefined) {
      coast.visible = false;
      const [x, y, size] = f.view.moon;
      heaven.moon.value.set(x / EYE, y / EYE, size / EYE, 0);
      moonNow.x = x;
      stands = -1;
      if (f.view.skies !== undefined) dress(f.view.skies);
    }
    const within = here === null ? null : build(here), open = sky.visible, cover = open ? f.cover : 0, from = within?.eye?.(f) ?? null;
    if (within !== null && open && f.view === undefined) heaven.moon.value.lerp(new THREE.Vector4(skies.at[0] / EYE, (skies.at[1] - HORIZON) / EYE, skies.size / EYE, 0), from === null ? (f.doing ?? DOING).comes : 1);
    heaven.clock.value = f.time;
    heaven.cover.value = cover;
    heaven.blood.value = f.blood;
    heaven.dawn.value = f.dawn;
    heaven.dark.value = f.dark;
    // Over a fight the moon stands back, so that whoever fights is seen before it (the film's judge, 2026-12-23: blurred, "moon and cards come before the figures"). A red moon is a blow, and does not.
    const hush = f.foes.length > 0 ? 1 - f.blood : 0, since = Math.abs(f.time - hushedAt);
    heaven.hushed.value += (hush - heaven.hushed.value) * (since > 1 ? 1 : 1 - Math.exp(-3 * since));
    hushedAt = f.time;
    // The window's own projection: z 0 fills the glass exactly, from wherever the eye stands.
    if (from === null) { pane.at.set(f.sway, eyeHigh, EYE); pane.ahead.set(f.sway, eyeHigh); }
    const { at, turn: facing, far, ahead } = from ?? pane, near = 0.4, k = near / far;
    eye.value.copy(at);
    camera.position.copy(at);
    camera.quaternion.copy(facing);
    camera.updateMatrix();
    camera.updateMatrixWorld(true);
    // Aboard the trading boat the picture shows a part of the glass alone.
    const glass = within?.hosts?.window?.() ?? { x: 0, y: 0, k: 1 }, wide = f.half / glass.k, high = 2.5 / glass.k;
    camera.projectionMatrix.makePerspective((glass.x - wide - ahead.x) * k, (glass.x + wide - ahead.x) * k, (glass.y + high - ahead.y) * k, (glass.y - high - ahead.y) * k, near, 700);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    // The sheet is narrow near the eye, so it goes with it.
    sea.position.set(from === null ? 0 : at.x, f.ground, from === null ? 0 : at.z - EYE);
    sea.rotation.y = from === null ? 0 : Math.atan2(2 * (facing.w * facing.y + facing.x * facing.z), 1 - 2 * (facing.x * facing.x + facing.y * facing.y));
    land.position.y = f.ground;

    const { lamp, beam, fog, turn, windows } = f.beacon;
    const live = 1 - f.dark;
    const seen = (1 - 0.94 * cover * THREE.MathUtils.smoothstep(cover, 0, 0.45)) * live;
    moonlight.intensity = 2.5 * night.shine * seen;
    moonlight.color.set(night.moon).lerp(new THREE.Color("#ff2a20"), f.blood * 0.8);
    skylight.intensity = (0.32 + 0.6 * seen + lamp * 0.5) * (1 - 0.8 * f.dark);
    const lantern = f.glows[0];
    warmth.intensity = lantern === undefined ? 0 : Math.max(0, lantern.power - 0.45) * 0.85;
    lamplight.intensity = lamp * 16;
    shore.light(lamp, windows, live);
    shore.bob(f.time);
    for (const { mesh, turn: half } of beams) {
      const a = turn + half, facing = Math.cos(a);
      way.set(Math.sin(a), -0.035, facing);
      const u = mesh.material.uniforms;
      u["way"]!.value.copy(way);
      u["run"]!.value = 4 + 20 * beam;
      u["power"]!.value = beam * (0.6 + 0.55 * facing);
      mesh.visible = beam > 0.003;
    }
    const toward = Math.max(0, Math.cos(turn)) ** 24 * beam, back = Math.max(0, Math.cos(turn + Math.PI)) ** 24 * beam;
    const glare = Math.max(toward, back * 0.4);
    halo.scale.setScalar(3.6 + glare * 7);
    halo.material.opacity = lamp * (0.62 + 0.38 * glare);
    core.scale.set(1.25 + glare * 6, 1.25 + glare * 1.2, 1);
    core.material.opacity = Math.min(1, lamp * 1.1);

    const u = water.uniforms;
    u["calm"]!.value = f.calm;
    u["lit"]!.value = within === null ? lamp : 0;
    u["beam"]!.value = within === null ? beam : 0;
    u["fogged"]!.value = skies.fog * fog;
    u["beamAt"]!.value.copy(beams[0]!.mesh.position).setY(f.ground + beams[0]!.mesh.position.y);
    u["beamWay"]!.value.set(Math.sin(turn), Math.cos(turn)).normalize();
    for (let i = 0; i < LIGHTS; i++) {
      const g = f.glows[i];
      (u["glowAt"]!.value as THREE.Vector4[])[i]!.set(g?.x ?? 0, g?.y ?? 0, g?.z ?? 0, Math.max(0.01, g?.reach ?? 0.01));
      const c = (u["glowColor"]!.value as THREE.Color[])[i]!;
      if (g === undefined) c.setRGB(0, 0, 0);
      else c.copy(g.color).multiplyScalar(g.power);
    }
    for (let i = 0; i < FOES; i++) (u["foe"]!.value as THREE.Vector2[])[i]!.set(f.foes[i]?.x ?? 0, f.foes[i]?.wide ?? 0);
    for (let i = 0; i < RINGS; i++) {
      const r = f.rings[i];
      (u["ring"]!.value as THREE.Vector4[])[i]!.set(r?.x ?? 0, r?.z ?? 0, r?.r ?? 0, r?.power ?? 0);
    }
    u["catching"]!.value.set(f.catching.x, f.catching.z, f.catching.r, f.catching.power);
    // Under the whole eclipse the lights behind you are embers: Pip's is the only one.
    const drowned = 1 - 0.86 * Math.max(0, cover - 0.8) * 5;
    fars.forEach((b, i) => {
      const a = f.time * 0.42 + b.phase, toYou = Math.max(0, Math.cos(a)) ** 14, on = b.burning && open && within?.lamps === undefined && (from === null || coast.visible) ? live * drowned : 0;
      b.glow.scale.setScalar(6.5 + 9 * toYou);
      b.glow.material.opacity = on * (0.5 + 0.5 * toYou);
      b.star.scale.set(2.2 + 7 * toYou, 2.2 + 1.5 * toYou, 1);
      b.star.material.opacity = on;
      b.ray.material.uniforms["way"]!.value.set(Math.sin(a), 0, Math.cos(a));
      b.ray.material.uniforms["power"]!.value = on * 0.8;
      (u["far"]!.value as THREE.Vector4[])[i]!.set(b.x, f.ground + 5.3, b.z, on * (0.45 + 0.7 * toYou));
    });
    for (const b of banks) {
      b.mesh.position.x = b.home + b.drift * 6 * Math.sin(f.time * 0.03 + b.home);
      b.mesh.position.y = f.ground + b.high * 0.24;
      b.mesh.material.opacity = Math.min(1, b.power * night.fog * fog * 1.25) * (0.55 + 0.45 * seen);
      b.mesh.material.color.copy(b.color).multiplyScalar(0.3 + 0.7 * seen);
      b.mesh.visible = open && f.view === undefined && from === null && b.mesh.material.opacity > 0.004;
    }
    const mist = (0.42 + lamp * 0.1) * (0.4 + 0.6 * seen);
    veil.copy(haze).multiplyScalar(mist);
    (scene.fog as THREE.Fog).color.copy(veil).multiplyScalar(live);
    const [first, ...others] = f.glows, second = others.sort((a, b) => b.power * b.reach - a.power * a.reach)[0];
    within?.set({ time: f.time, half: f.half, ground: f.ground, eye: eye.value, dark: f.dark, cover: f.cover, doing: f.doing ?? DOING, guest: f.guest ?? null, lights: [...(first === undefined ? [] : [first]), ...(second === undefined ? [] : [second])] });
    const lies = within?.still?.() ?? 0;
    [u["glass"]!.value, u["swell"]!.value] = [lies, swell * (1 - lies)];
    const [near1, ...off] = within?.lamps ?? [];
    if (near1 !== undefined) {
      [u["lit"]!.value, u["beam"]!.value] = [near1.power * live, near1.beam * live];
      u["beamAt"]!.value.copy(near1.at).setY(f.ground + near1.at.y);
      u["beamWay"]!.value.copy(near1.way);
      off.slice(0, 2).forEach((b, i) => (u["far"]!.value as THREE.Vector4[])[i]!.set(b.at.x, f.ground + b.at.y, b.at.z, b.power * live));
    }
  }

  /** The shore's picture upside down in the water; `also` draws what stands before it in the same picture. */
  function reflect(renderer: THREE.WebGLRenderer, ground: number, render: Render, also: () => void) {
    if (!sea.visible) return;
    const shown = [sky, sea, ...banks.map((b) => b.mesh), ...[...elsewhere.values()].flatMap((p) => [p.back, p.hosts?.near, ...(p.dry ?? [])]).filter((m) => m !== undefined)].map((m) => [m, m.visible] as const);
    for (const [m] of shown) m.visible = false;
    land.scale.y = -1;
    renderer.setRenderTarget(mirror);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    render(scene, camera);
    renderer.clearDepth();
    also();
    renderer.setRenderTarget(null);
    land.scale.y = 1;
    for (const [m, v] of shown) m.visible = v;
    void ground;
  }

  /** Where the beacon's lamp is seen on the glass, `half` wide to each side, as the last frame was drawn. */
  function lampAt(half: number): readonly [x: number, y: number] {
    way.copy(lampPoint).setY(lampPoint.y + land.position.y).project(camera);
    return [way.x * half, way.y * 2.5];
  }

  return {
    scene, camera, maps, size, set, reflect, lampAt, build, go, drop,
    /** The sky over where the fight now is. */
    skies: () => skies,
    /** Where the moon is on the glass, across. */
    moonAt: () => moonNow.x,
    place: () => here,
    draw: (render: Render) => render(scene, camera),
    destroy: () => { for (const p of elsewhere.values()) p.leave?.(); mirror.dispose(); },
  };
}
