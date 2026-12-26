import * as THREE from 'three';
import type { Build, Kit } from '../kit.ts';
import { Piece, coat, gloss, sides } from '../kit.ts';
import { drill, like } from '../drill.ts';
import { SKINS, face, type Looks } from '../face.ts';
import { ease, heave } from '../foe-pose.ts';
import { block, cloth, hard, lit, loft, man, plate, shown, toward, type Hold, type Pose } from '../man.ts';
import { EASY, fist, legs, open, shirt, type Look } from '../mtf.ts';
import type { Bead } from '../soft.ts';
import { skirt } from '../staff.ts';
import { Clock, Outset, Penned, Pelt, bulb, drawn, mixed, outBy, rgb, smooth } from './nap.ts';

// SCP-4723 (2026-12-24): a cat with a pistol in its mouth, whom everybody takes for a man in a suit. The man is only a
// picture: his feet are mist, what is thrown at him goes through him and leaves rings, and his shadow is a cat's. He does what
// the cat does: she washes a paw, and he wipes his face with the back of a bent wrist; she looks at the door, and he does.
// In a fright the picture is gone and there is a cat running, her belly low. Three of them: a long-haired one and a broad man
// in smoke grey, a slim blue one and a slim man in blue-grey, a cream one with dark points and a lean man in cream.
const { sin, cos, PI, abs, min, max, exp, floor, hypot, sqrt } = Math;

type Two = readonly [x: number, y: number];
type Three = readonly [x: number, y: number, z: number];

// ---- the three ---------------------------------------------------------------------------------------------------------
type Breed = {
  /** Her fur, where it is darker, and where it is paler. */
  readonly fur: number; readonly points: number; readonly ruff: number;
  /** How long it is, in how many layers, and how much of her there is under it. */
  readonly long: number; readonly layers: number; readonly stout: number; readonly tail: number; readonly size: Three;
  /** Her ears, how flat her face is, and her eyes. */
  readonly ears: number; readonly flat: number; readonly eye: number; readonly nose: number;
  /** The man everybody sees. */
  readonly suit: number; readonly dark: number; readonly shirt: number; readonly tie: number; readonly shoes: number; readonly broad: number; readonly looks: Looks;
};
const CATS: readonly Breed[] = [
  { fur: 0x70767f, points: 0x4d525b, ruff: 0xa7acb2, long: 3.1, layers: 10, stout: 1.42, tail: 2, size: [1, .9, 1.12], ears: .72, flat: 1, eye: 0xe08a1e, nose: 0x3a3238, suit: 0x646a73, dark: 0x4a4f58, shirt: 0xe9e8e2, tie: 0xb0641f, shoes: 0x191a1e, broad: 1.2, looks: { skin: SKINS.pale, lean: .1, jaw: 1, nose: .35, beard: 0, old: .5, brows: 0x6a6f78, iris: 0xc97a1c, wide: 1.1, stern: .9 } },
  { fur: 0x7587a0, points: 0x5b6b82, ruff: 0x94a5ba, long: .85, layers: 5, stout: .92, tail: 1, size: [1, 1, 1], ears: 1.12, flat: .2, eye: 0x6fd05a, nose: 0x5f6880, suit: 0x4f6480, dark: 0x3b4c64, shirt: 0xdfe6ee, tie: 0x232b3a, shoes: 0x17191e, broad: .95, looks: { skin: SKINS.pale, lean: .7, jaw: .55, nose: .8, old: .35, brows: 0x6b7585, iris: 0x4d8f45, stern: 1 } },
  { fur: 0xe4d2b2, points: 0x46301f, ruff: 0xf3e8d2, long: .7, layers: 5, stout: .84, tail: .9, size: [1, 1.05, .96], ears: 1.34, flat: -.2, eye: 0x4aa8ee, nose: 0x2b1d18, suit: 0xdcc9a4, dark: 0xb9a37c, shirt: 0x4a3324, tie: 0xe9dcc0, shoes: 0x3a2618, broad: .87, looks: { skin: SKINS.brown, lean: 1, jaw: .35, nose: .95, brows: 0x22150e, iris: 0x3b8fd6, wide: .96, stern: .7 } },
];

// ---- the cat -----------------------------------------------------------------------------------------------------------
/** One way she stands, facing left, her feet at 0. */
type Stand = {
  /** From behind her head along her back to her tail. */
  readonly back: readonly Two[];
  /** The front leg on this side and the far one, then the hind ones: hip, knee, ankle, paw. */
  readonly legs: readonly (readonly Three[])[];
  readonly tail: readonly Three[];
  /** Where her head is, turned from her front to the lens, up or down, and tilted. */
  readonly head: readonly [x: number, y: number, z: number, turned: number, nods: number, tilts: number];
  /** How far her ears lie back, and her mouth is open. */
  readonly ears: number;
  readonly jaw: number;
};
const STANDS: Stand = {
  back: [[-13.6, 24.6], [-10.6, 20.6], [-6, 18], [1, 17.4], [8, 17.6], [12.6, 16]],
  legs: [[[-8.4, 16, 2.7], [-7.8, 10.4, 3.1], [-8.4, 5, 3], [-9.4, 1.6, 3]], [[-8.4, 16, -2.7], [-9.2, 10.4, -3], [-10.2, 5, -2.9], [-11.4, 1.6, -2.9]], [[10, 15, 3], [7.6, 10, 3.9], [12, 6, 3.7], [9.8, 1.6, 3.8]], [[10, 15, -3], [9.4, 10, -3.8], [14, 6, -3.7], [12.4, 1.6, -3.8]]],
  tail: [[13, 17, 0], [16.6, 21, 0], [17.4, 28, 0], [16.4, 34, 0], [18, 39, 0]],
  head: [-16, 27, .4, .34, 0, 0], ears: 0, jaw: 0,
};
/** Sat down, a paw at her mouth. */
const WASHES: Stand = {
  back: [[-8.4, 26.4], [-6.8, 22.4], [-4, 17.4], [-.4, 12], [4.4, 7.6], [8, 5]],
  legs: [[[-5, 16.6, 2.8], [-10.6, 14.4, 4.6], [-13.4, 18, 4.4], [-12.8, 22, 3.2]], [[-5, 15.6, -2.6], [-5.6, 10, -2.8], [-6.6, 5, -2.8], [-7.8, 1.6, -2.8]], [[4.6, 7.4, 4], [-1.4, 7, 5.6], [2.8, 3, 5.6], [-3.6, 1.6, 5.8]], [[4.6, 7.4, -4], [-1, 7, -5.4], [3.2, 3, -5.4], [-3, 1.6, -5.6]]],
  tail: [[8, 4, 0], [13, 2, 3], [12, 1.6, 9], [4, 1.5, 11], [-4, 1.5, 9.6]],
  head: [-10.4, 27.6, .6, .5, .5, -.2], ears: .1, jaw: .14,
};
const SITS: Stand = { ...WASHES, legs: [[[-5, 15.6, 2.6], [-5, 10, 2.9], [-5.8, 5, 2.8], [-6.8, 1.6, 2.8]], ...WASHES.legs.slice(1)], head: [-10.6, 29, .4, .3, 0, 0], ears: 0, jaw: 0 };
/** Down in front, the pistol on him. */
const AIMS: Stand = {
  back: [[-14.6, 17.4], [-11.4, 15], [-6.6, 13.8], [1, 14.6], [8, 16.6], [12.6, 16.4]],
  legs: [[[-9, 12.4, 2.8], [-6.6, 8, 3.6], [-9.6, 4, 3.4], [-13, 1.6, 3.4]], [[-9, 12.4, -2.8], [-8, 8, -3.4], [-12, 4.4, -3.2], [-16.4, 1.6, -3.2]], STANDS.legs[2]!, STANDS.legs[3]!],
  tail: [[13, 17, 0], [17.6, 17.6, 0], [22, 15, 1], [26, 15.4, 2], [29.6, 19, 2]],
  head: [-18.6, 18.4, .4, .16, 0, 0], ears: .25, jaw: 0,
};
/** Up on her hind legs with her claws out. */
const CLAWS: Stand = {
  back: [[-9.4, 36], [-7.6, 31.6], [-4, 26], [1, 20], [6.4, 15], [9.6, 11.6]],
  legs: [[[-6, 26, 3], [-12.4, 27.4, 5], [-17, 31, 5], [-20, 35.6, 4]], [[-5.6, 26, -3], [-12, 24, -4.6], [-17, 23, -4.6], [-21.6, 23, -4]], [[7, 12.6, 3.4], [2.4, 9, 5], [7.4, 5, 5], [3.6, 1.6, 5]], [[7.4, 12.6, -3.4], [5.4, 8, -5], [11, 5, -5], [8.4, 1.6, -5]]],
  tail: [[9.6, 12, 0], [14, 9, 1], [19, 10, 3], [22, 15, 3], [21, 20, 2]],
  head: [-12.6, 37.6, .4, .3, -.1, .1], ears: .8, jaw: .8,
};
/** Every hair on end: her back arched, stiff on all four legs. */
const ARCHES: Stand = {
  back: [[-12.4, 24], [-9.6, 23.6], [-5, 25], [1, 27.4], [7, 24.6], [10.6, 19.6]],
  legs: [[[-6.4, 21, 3], [-6.6, 13.6, 3.8], [-7.6, 6.6, 4], [-9, 1.6, 4]], [[-6.4, 21, -3], [-7.6, 13.6, -3.6], [-9.4, 6.6, -3.8], [-11.4, 1.6, -3.8]], [[8, 19, 3.2], [7.4, 12.4, 4.4], [10.6, 7, 4.4], [9, 1.6, 4.4]], [[8, 19, -3.2], [8.8, 12.4, -4.2], [12.6, 7, -4.2], [11.4, 1.6, -4.2]]],
  tail: [[10.6, 20, 0], [15, 26, 0], [15.6, 33, 0], [13, 39, 0], [14.6, 44, 0]],
  head: [-15.4, 25, 1, .7, .1, .2], ears: 1, jaw: .75,
};
/** Off, belly low: stretched, and gathered. */
const STRETCHED: Stand = {
  back: [[-18, 14.6], [-13.4, 12.6], [-7, 11.4], [1, 11], [8.6, 11.4], [13, 11]],
  legs: [[[-10.4, 10, 2.8], [-17, 8.4, 3.4], [-22, 5.4, 3.4], [-26, 3.4, 3.4]], [[-10.4, 10, -2.8], [-16, 7, -3.4], [-20, 4, -3.4], [-24, 1.8, -3.4]], [[11, 10, 3], [15.6, 8, 3.8], [21, 6.4, 3.8], [25, 4, 3.8]], [[11, 10, -3], [14.6, 7, -3.8], [19, 4.4, -3.8], [23, 2, -3.8]]],
  tail: [[13, 11.6, 0], [19, 13, 0], [25, 13, 0], [31, 12, 0], [36, 13, 0]],
  head: [-21, 15.4, .4, .1, -.08, 0], ears: 1, jaw: 0,
};
const GATHERED: Stand = {
  ...STRETCHED, back: [[-15, 14.4], [-11, 13.4], [-5.6, 14], [1, 15], [6.6, 13], [9.4, 9.6]],
  legs: [[[-7.6, 11, 2.8], [-4, 7, 3.4], [-1.4, 4, 3.4], [1.6, 1.8, 3.4]], [[-7.6, 11, -2.8], [-6, 7, -3.4], [-4, 4, -3.4], [-1.4, 1.8, -3.4]], [[7.4, 10, 3], [1.6, 8, 4], [-2, 5, 4], [-7, 2, 4]], [[7.4, 10, -3], [3, 7.4, -4], [0, 4.4, -4], [-4.6, 1.8, -4]]],
  tail: [[9.4, 10.6, 0], [15.6, 14, 0], [21.6, 15, 0], [27, 13.6, 0], [32, 14.6, 0]],
  head: [-18.4, 15.6, .4, .1, -.06, 0],
};
/** Rolled up. */
const CURLS: Stand = {
  back: [[-8.4, 6.4], [-9.6, 8.6], [-5, 9.6], [1.6, 9.4], [7.4, 7.6], [9.6, 5]],
  legs: [[[-7, 6, 4], [-9.6, 4, 7], [-6, 2.4, 9], [-1.4, 2, 9.6]], [[-7, 5, -3], [-11, 3.4, 1], [-10, 2.4, 5], [-6, 2, 7.6]], [[6.4, 6, 4], [3, 5.6, 7.4], [6, 3, 8.4], [1, 2, 10]], [[6.4, 5, -3], [8, 4, 0], [8.6, 2.8, 4], [5.6, 2, 7]]],
  tail: [[9.6, 4.6, 1], [12.6, 3, 6], [8, 2.2, 11.6], [0, 2, 13], [-7, 2.4, 11]],
  head: [-7.4, 6.6, 7.4, 1.15, .35, .5], ears: .15, jaw: 0,
};
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const blended = <T,>(a: T, b: T, k: number): T => (typeof a === 'number' ? mix(a, b as number, k) : Array.isArray(a) ? a.map((x, i) => blended(x, (b as unknown as readonly unknown[])[i], k)) : Object.fromEntries(Object.entries(a as object).map(([name, x]) => [name, blended(x, (b as Record<string, unknown>)[name], k)]))) as T;
const between = (a: Stand, b: Stand, k: number): Stand => (k <= 0 ? a : k >= 1 ? b : blended(a, b, k));

/** How thick she is along her back, a front leg, a hind leg and her tail. */
const BACK: readonly Two[] = [[3.2, 3.2], [3.9, 3.9], [5, 4.6], [4.7, 4.5], [4.9, 4.8], [3.2, 3.4]], FRONT: readonly Two[] = [[3, 2.4], [2, 1.9], [1.5, 1.5], [1.8, 2]], HIND: readonly Two[] = [[4.4, 3], [3.2, 2.5], [1.5, 1.5], [1.8, 2]], TAIL = [1.7, 1.6, 1.5, 1.45, 1.1];
/** The parts of her picture. */
const PART = { back: { from: 0, to: .3 }, front: { from: .32, to: .44 }, hind: { from: .46, to: .58 }, tail: { from: .6, to: .68 }, head: { from: .7, to: .99 } } as const;

const furs: (THREE.DataTexture | undefined)[] = [];
const furOf = (who: number): THREE.DataTexture => (furs[who] ??= (() => {
  const { fur, points, ruff } = CATS[who]!, own = rgb(fur), dark = rgb(points), pale = rgb(ruff), pointed = who === 2 ? 1 : .45;
  return drawn(160, 384, (round, along) => {
    const off = abs(((round - .25 + 1.5) % 1) - .5) * 2 * PI, stripe = .5 + .5 * sin(along * 210 + 3 * sin(round * 12));
    if (along < .31) { const v = along / .3, up = .5 + .5 * cos(round * 2 * PI); return [...mixed(mixed(own, dark, (who === 2 ? .35 : .5) * smooth(up, .45, 1) * smooth(v, .1, .4) + .06 * stripe), pale, .8 * smooth(1 - up, .5, 1) + .75 * (1 - smooth(v, .16, .42)) * smooth(1 - up, .2, .8)), 1]; }
    if (along < .59) { const v = along < .45 ? (along - .32) / .12 : (along - .46) / .12; return [...mixed(own, dark, pointed * smooth(v, .35, .85)), 1 - .72 * smooth(v, .3, .75)]; }
    if (along < .69) return [...mixed(own, dark, pointed * smooth((along - .6) / .08, .05, .3)), 1];
    // Her face: dark in its middle where she has points, paler round her mouth, and no fur on her nose.
    const v = (along - .7) / .29, mask = hypot(off / 1.15, (v - .46) / .3), cheeks = hypot((off - .3) / .42, (v - .3) / .13);
    return [...mixed(mixed(mixed(own, dark, (who === 2 ? .95 : .22) * (1 - smooth(mask, .55, 1.05))), pale, (who === 2 ? .12 : .6) * (1 - smooth(cheeks, .6, 1))), dark, (who === 2 ? .8 : .3) * smooth(v, .86, 1) * .3), .25 + .75 * smooth(off, .7, 1.5)];
  });
})());

const steel = hard(0x2a2e35, .4, .04), blued = hard(0x17191e, .3, .03), gleam = hard(0x4a515b, .55, .05);
/** A small pistol: its muzzle ahead, its grip down from 0. */
function pistol(piece: Piece, size = 1): void {
  const put = (color: number, g: THREE.BufferGeometry, x: number, y: number, z: number): void => piece.shape(color, g.scale(size, size, size), x * size, y * size, z * size);
  put(steel, block(1.7, 2.1, 10.4, .3), 0, 1.3, 3.1);
  put(blued, block(1.5, 1.1, 8.6, .22), 0, -.2, 3.2);
  put(blued, block(1.55, 5, 2.5, .3).rotateX(.24), 0, -2.7, -.9);
  put(gleam, new THREE.CylinderGeometry(.55, .55, .7, 12).rotateX(PI / 2), 0, 1.4, 8.5);
  put(blued, new THREE.CylinderGeometry(.34, .34, .8, 10).rotateX(PI / 2), 0, 1.4, 8.62);
  put(blued, new THREE.TorusGeometry(1.15, .22, 6, 14).rotateY(PI / 2), 0, -1.3, 1.7);
  put(gleam, block(.4, .5, .5, .1), 0, 2.6, 7.6); put(gleam, block(1.1, .5, .5, .1), 0, 2.6, -1.4);
  for (let k = 0; k < 4; k++) put(blued, block(1.8, 1.7, .22, .04), 0, 1.35, -1.7 + k * .5);
}

// ---- the man -----------------------------------------------------------------------------------------------------------
/** A picture of a man and nothing else: he thins to mist at his feet, is there as far as `there` says, and round `band`, a height in the scene, `wide` either way, the wall is seen through him. */
function light(stripe: number) {
  const own = gloss(), base = own.material.onBeforeCompile, there = { value: 1 }, striped = { value: stripe }, band = { value: -1e6 }, wide = { value: 1 };
  own.material.userData['there'] = there;
  own.material.onBeforeCompile = (shader, renderer) => {
    base.call(own.material, shader, renderer);
    Object.assign(shader.uniforms, { there, striped, band, wide });
    shader.vertexShader = `attribute float thins; varying float thin, high; varying vec3 cut;\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n thin = thins; cut = position; high = (modelMatrix * vec4(position, 1.)).y;');
    shader.fragmentShader = `varying float thin, high; varying vec3 cut; uniform float there, striped, band, wide;\n${shader.fragmentShader}`
      // What is cloth on him is woven, and the broad one's has a chalk stripe.
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (polish.x < -.7) {
          float twill = sin(cut.y * 11. + (cut.x + cut.z) * 11.) * sin(cut.y * 7. - (cut.x - cut.z) * 13.);
          diffuseColor.rgb *= 1. + .07 * twill;
          float line = abs(fract((cut.x + .35 * cut.z) * .42) - .5);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .74, .78) * diffuse, striped * .42 * smoothstep(.09, .03, line));
        }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float seen = there * thin * (1. - .82 * smoothstep(1., .25, abs(high - band) / wide));
        if (seen < .995 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) >= seen) discard;`)
      // His edges are lit, as what is thrown on a wall is.
      .replace('outgoingLight *= diffuse;', 'outgoingLight += diffuse * vec3(.2, .42, .6) * pow(1.0 - saturate(dot(normal, geometryViewDir)), 2.2) * (.55 + (1. - thin) * 1.2);\n outgoingLight *= diffuse;');
  };
  own.material.customProgramCacheKey = () => 'a man who is a picture';
  return { ...own, there, band, wide };
}

const BARE: readonly [Hold, null] = [[-.9, -2.5, -.9, 0, .1, 1, 1, 0, 0], null];
/** His feet apart, his hands folded before him, the pistol in the right. */
const FOLDED: Pose = like(EASY, {
  hips: [0, 50.4, 0], pelvis: [.01, -.06, 0], chest: [.02, -.02, 0], head: [-.02, .34, 0], feet: [[-10.6, -1, 0, -.42, 0], [10.6, 2, 0, .42, 0]], knees: [[-.3, 0, 1], [.3, 0, 1]],
  tool: [-1.2, -4.4, 12.4, 1.34, .1, .1], free: [0, 1], hands: [[-14, -9, 3, .1, -1, .1, 1, 0, .1], [1.4, -2.6, 13.6, -.78, -.5, .1, 0, -.2, -1]], elbows: [[-1, -.2, -.7], [1, -.2, -.7]],
});
/** The back of a bent wrist at his mouth: he has a paw to wash. */
const WIPES: Pose = like(FOLDED, { head: [.26, .16, -.16], tool: [-15, -9, 3, 1.5, 0, 0], free: [1, 1], hands: [[-3.4, 28.6, 13, .5, -.8, .2, -.1, -.2, -1], [15, -8.6, 2, -.05, -1, .15, -1, 0, .1]], elbows: [[-1, -.5, .1], [1, -.3, -.7]] });
/** His arm straight out, one hand in his pocket. */
const POINTS: Pose = like(FOLDED, {
  hips: [0, 49, 1], pelvis: [.02, -.34, 0], chest: [.03, -.4, .02], head: [-.02, .12, 0], feet: [[-11.6, 3, 0, -.6, 0], [10.6, -3, 0, .3, 0]],
  tool: [-8, 20.6, 30.4, -.02, .16, 0], hands: [FOLDED.hands[0], [12.4, -7, 3, -.1, -1, .3, -1, 0, .1]], elbows: [[-1, -.6, 0], [1, -.1, -.7]],
});
const FIRES: Pose = like(POINTS, { chest: [-.05, -.36, .03], tool: [-7.4, 23.4, 29, -.26, .16, 0], head: [.02, .14, 0] });
/** His hands behind him, and he only leans. */
const LEANS: Pose = like(FOLDED, { hips: [0, 50, -2], pelvis: [.06, -.2, 0], chest: [.2, -.1, 0], head: [.1, .3, .05], tool: [-4, -3, -9, 1.6, 0, 0], free: [1, 1], hands: [[-3.4, -1.6, -9.6, .7, -.6, -.2, 0, .1, 1], [3.4, -2.4, -10.4, -.7, -.6, -.2, 0, .1, 1]], elbows: [[-1, .1, -.6], [1, .1, -.6]] });
const BOWS: Pose = like(LEANS, { hips: [0, 48.6, 4], pelvis: [.16, -.1, 0], chest: [.44, -.05, 0], head: [-.2, .1, -.1], feet: [[-10.6, 4, 0, -.4, 0], [10.6, -5, 0, .4, .35]] });
/** Up on his toes, his arms stiff from his sides. */
const STARTS: Pose = like(FOLDED, { hips: [0, 52.6, -2], pelvis: [-.06, 0, 0], chest: [-.14, .1, 0], head: [-.1, .3, .1], feet: [[-9, -2, 0, -.4, .5], [9, 1, 0, .4, .5]], tool: [-22, 0, 4, 1, .4, 0], hands: [FOLDED.hands[0], [21, 0, 4, .7, -.5, .4, 0, -.8, .6]], elbows: [[-1, .2, -.5], [1, .2, -.5]] });
/** Both hands on the bars. */
const HOLDS: Pose = like(FOLDED, { hips: [0, 50, 3], pelvis: [.05, -.1, 0], chest: [.12, -.05, 0], head: [-.04, .3, 0], tool: [-9, -8, 2, 1.5, 0, 0], free: [1, 1], hands: [[-8.6, 19, 20, .1, 1, .1, .15, 0, 1], [8.6, 21.6, 20, -.1, 1, .1, -.15, 0, 1]], elbows: [[-1, -.7, -.2], [1, -.7, -.2]] });
/** On the floor, rolled up as a cat is. */
const ROLLED: Partial<Pose> = {
  hips: [13, 12.4, -7], pelvis: [0, .1, 1.24], chest: [.3, 0, .1], head: [.34, .2, .05], feet: [[31, -3, 1, 1.4, 0], [28, 2, 5, 1.4, 0]], knees: [[-.3, -.2, 1], [-.3, .2, 1]],
  tool: [-3, 20, 9, 1.4, .8, 0], free: [1, 1], hands: [[-7, 27.6, 5, .3, .9, 0, .9, .1, -.3], [2, 14, 13, -.6, .6, 0, 0, .1, -1]], elbows: [[-.6, -.5, .9], [.8, -.5, .9]],
};

/** Laid on his chest, which goes back from its middle up to his neck. */
function onChest(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const at = g.getAttribute('position');
  // How far back it is there, from half way up it: at its collar bones, and at its neck.
  const back = (y: number): number => (y < 15 ? 0 : y < 19.6 ? .9 * ((y - 15) / 4.6) ** 2 : y < 22.6 ? .9 + 1.7 * (y - 19.6) / 3 : 2.6 + .4 * (y - 22.6) / 2.4);
  for (let i = 0; i < at.count; i++) at.setZ(i, at.getZ(i) - back(at.getY(i)));
  g.computeVertexNormals();
  return g;
}

/** A flat ring of light, one across, `thick` of that. */
function hoop(color: number, thick: number): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> {
  const mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>(new THREE.TorusGeometry(1, thick, 5, 44), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  mesh.frustumCulled = false;
  return mesh;
}

export const suit: Build = kit => {
  const { mood } = kit, who = kit.who % 3, breed = CATS[who]!, TURN = .5;
  // ---- the man: all of him is of the one light.
  const pieces: Piece[] = [], picture = light(who === 0 ? 1 : 0);
  const shone: Kit = { ...kit, mood, joint: (parent, left = 0, up = 0, depth = 0) => { const p = new Piece(); parent.add(p); p.position.set(left, up, depth); pieces.push(p); return p; } };
  const stood = shone.joint(kit.body, 0, 0, -9);
  const him = man({ ...shone, body: stood }, TURN), { chest, pelvis, head, tool } = him, broad = breed.broad;
  const wool = cloth(breed.suit), dark = cloth(breed.dark), linen = cloth(breed.shirt, .1), silk = coat(breed.tie, -.1, .08), leather = hard(breed.shoes, .3), black = cloth(0x15171b, 0), skin = breed.looks.skin;
  const look: Look = { cloth: wool, dark, gear: black, web: black, glove: skin, boot: leather, hood: black };
  const shoe = (foot: Piece, color: number): void => {
    foot.shape(hard(0x101114, .1), plate([[-2.3, -4], [-2.8, -1], [-2.5, 3], [-3, 7], [-2.2, 11], [0, 12.6], [1.8, 11.4], [2.9, 7], [2.5, 3], [2.8, -1], [2.3, -4]], 1.5, .25).rotateX(PI / 2), 0, -4.35, 0);
    foot.shape(color, loft([[-4, 1.4, 1.2, 1.4, 2.4], [-3.2, 2.4, 2.4, 1.2, 2.5], [0, 2.5, 2.5, 1.2, 2.4], [4, 2.7, 1.8, 2, 2.4], [8, 2.7, 1.3, 2.6, 2.4], [11, 1.7, .9, 3, 2.2], [12.3, .6, .4, 3.3]], { round: 22, steps: 4 }).rotateX(PI / 2), 0, 0, 0);
    for (let k = 0; k < 3; k++) foot.shape(black, block(2, .3, .5, .08), 0, -1 + k * .2, 3.4 + k * 1.1);
    foot.shape(wool, loft([[-2.6, 3.4, 4.2, .3], [4, 3.5, 4.2]], { round: 20 }), 0, 0, 0);
  };
  legs(him, { ...look, boot: leather }, { pads: false, loose: .98 * sqrt(broad), shoes: shoe });
  shirt(him, look, { pads: false, broad, loose: 1.02, collar: false });
  const speaks = face(shone, head, breed.looks), hair = shone.joint(head, 0, 6, 0), furred: Pelt[] = [];
  // It is her fur on him, swept back; and the broad one has whiskers.
  const mane = new Pelt(), wide = breed.looks.wide ?? 1, thick = who === 0 ? .55 : who === 1 ? .35 : .2;
  mane.shape(bulb(52, 22, (a, v) => {
    const f = sin(a), rim = f > -.1 ? .86 + (f > .2 ? .2 * (1 - f) : 0) + .34 * smooth(1 - f, .25, .9) - (who === 1 ? .1 : .06) * exp(-(((abs(cos(a)) - .55) / .16) ** 2)) * f : 1.2 + .92 * smooth(-f, .1, .75), t = rim * (1 - v), r = sin(t) ** .72, off = thick * min(1, v * 5);
    return [cos(a) * r * (4.4 * wide + off), .7 + (6.8 + off) * cos(t), .1 + f * r * ((f > 0 ? 4.85 : 5.55) + off)];
  }), { from: .63, to: .66, round: 62, along: 15 }, (x, y, z) => [x * .05, z > 2 ? .1 : -.7, -1.1]);
  mane.finish(hair, { map: furOf(who), long: who === 0 ? 1.7 : who === 1 ? 1.15 : .6, layers: 6, deep: .45, mottle: .3 }, -.35, .05);
  if (who === 0) for (const side of sides) {
    const cheek = new Pelt();
    cheek.shape(bulb(12, 10, (a, v) => { const t = PI * v; return [side * 3.9 + cos(a) * sin(t) * 1.1, 4.2 - 2.9 * cos(t), 1.6 + sin(a) * sin(t) * 2.1 - .5 * cos(t)]; }), { from: .63, to: .66, round: 18, along: 8 }, () => [side * .3, -1, .1]);
    cheek.finish(hair.parent!, { map: furOf(0), long: 1.5, layers: 6, deep: .45, mottle: .3 }, -.35, .05);
    furred.push(cheek);
    head.cord(cloth(0x9298a1), .6, [0, 3.55, 5.8], [side * 1.3, 3.5, 5.7], [side * 2.7, 2.9, 4.9], [side * 3.5, 3.5, 4.2]);
  }
  furred.push(mane);
  kit.face(head);
  // A shirt and a tie in the opening, lapels, two buttons, a pocket with a handkerchief, cuffs.
  const w = .5 + .5 * broad, out = 7.7 * w + .7;
  chest.shape(linen, onChest(plate([[-4, 25.4], [0, 23.9], [4, 25.4], [3.4, 18], [.4, 8.6], [-.4, 8.6], [-3.4, 18]], .8, .15)), 0, 0, out);
  for (const side of sides) { const leaf: [number, number][] = [[.3, 24.4], [1.7, 22.2], [3.5, 24.2], [3.9, 26.2], [2.2, 26.2]]; chest.shape(linen, onChest(plate(side > 0 ? leaf : leaf.map(([x, y]): [number, number] => [-x, y]).reverse(), .7, .15)), 0, 0, out + .5); }
  chest.shape(linen, loft([[24, 4.4, 4.2, -.5], [27.2, 3.7, 3.9, -.4]], { round: 22 }), 0, 0, 0);
  chest.shape(silk, onChest(plate([[-.7, 23], [.7, 23], [1.45, 11.4], [0, 9.2], [-1.45, 11.4]], .7, .15)), 0, 0, out + .4);
  chest.shape(silk, onChest(plate([[-.9, 22.2], [.9, 22.2], [1.35, 24.2], [-1.35, 24.2]], 1.4, .35)), 0, 0, out + .55);
  for (const side of sides) {
    const lapel: [number, number][] = [[.4, 7.6], [6.4, 16.4], [5.1, 17.9], [6.9, 19.6], [4.9, 24.6], [3.5, 24.4]];
    chest.shape(dark, onChest(plate(side > 0 ? lapel : lapel.map(([x, y]): [number, number] => [-x, y]).reverse(), .9, .2)), 0, 0, out + .25);
    him.fores[side < 0 ? 0 : 1].shape(linen, loft([[-12.8, 2.7, 2.9], [-14.6, 2.5, 2.7]], { round: 20, steps: 1 }), 0, 0, 0);
  }
  chest.shape(dark, block(4, .8, .7, .15), 6.8 * w, 14.6, 6.9 * w, .06); chest.shape(linen, plate([[-1.4, -.4], [1.4, -.4], [1.1, 1], [.2, .6], [-.6, 1.3], [-1.2, .7]], .4, .1), 6.8 * w, 15.2, 7 * w);
  for (const up of [6, 1.6]) chest.shape(black, new THREE.CylinderGeometry(.55, .55, .4, 12).rotateX(PI / 2), .9, up, 7.1 * w + up * .06);
  const swings = skirt(shone, him, wool, [[9.6, 9.4 * w, 6.9 * w], [3, 10.6 * w, 7.9 * w], [-5, 11.4 * w, 8.8 * w, .2], [-11.6, 11.8 * w, 9.2 * w, .2]], .16, .1);
  for (const side of sides) pelvis.shape(dark, block(5, 1.7, .8, .2, 9), side * 7.6, 1, 6.4 * w, side * .1);
  pelvis.shape(black, loft([[4, 9.2 * w, 6.6 * w, -.1], [6.2, 9.1 * w, 6.5 * w, -.1]], { round: 26, steps: 1 }), 0, 0, 0);
  pistol(tool); fist(him.hands[0], -1, skin, null, .9); open(him.hands[1], 1, skin, .62);
  const muzzle = shone.joint(tool, 0, 1.4, 9.4);

  let washes = 0, seconds = 0, held = 0, cases = 0, kicks = 0;
  const outset = new Outset(), pen = new Penned();
  const lookout = (t: number): readonly [turned: number, nods: number] => { const u = (t * .34) % 1, door = 1 - ease(u, .4, .5), clock = ease(u, .5, .58) * (1 - ease(u, .92, 1)); return [.34 * (1 - door) - .62 * door + .5 * clock, -.34 * clock]; };
  drill(shone, him, {
    easy: FOLDED, ready: POINTS, blow: FIRES, hit: STARTS, runs: FOLDED, calm: .35, before: 'braced', grips: BARE, sleeps: ROLLED,
    caged: () => HOLDS,
    own: (p, now) => {
      const t = now.time;
      if (washes > .01) p = toward(p, like(WIPES, { head: [WIPES.head[0] + .1 * sin(t * 6.4), WIPES.head[1], WIPES.head[2]], hands: [[-3.4 + .5 * sin(t * 6.4), 28.4 + 1.6 * sin(t * 6.4), 13, .5, -.8, .2, -.1, -.2, -1], WIPES.hands[1]] }), washes);
      // He looks the place over: the door, and the clock.
      if (cases > .01) { const [turned, nods] = lookout(t); p = toward(p, like(FOLDED, { head: [nods, turned, 0] }), cases); }
      if (kicks > .01) p = toward(p, FIRES, kicks);
      // While something goes through him he does nothing: he is not there.
      if (now.attack < 0) p = toward(p, FOLDED, min(1, -4 * now.attack));
      if (seconds > .01) p = toward(toward(p, LEANS, seconds), BOWS, seconds * max(0, now.attack) * (1 - held));
      if (held > .01) p = toward(p, like(HOLDS, { chest: [.12 + .1 * heave(t * 1000) * kit.stands('shoves', t), -.05, 0], head: [-.04, .3 + .5 * sin(t * .5), .05 * sin(t * .7)] }), held);
      return p;
    },
  }, ({ fright, hit, time }) => { const lets = max(washes, seconds, held, kit.stands('sleeps', time)); tool.scale.setScalar(max(1e-3, 1 - ease(lets, .1, .5))); speaks(max(.001, fright, hit, held * .8 * max(0, sin(time * 1.4)) ** 6), time); swings(); });
  for (const p of pieces) {
    p.finish(picture.material);
    const kind = him.feet.includes(p) ? 2 : him.shins.includes(p) ? 1 : 0;
    p.traverse(o => { if (!(o instanceof THREE.Mesh) || o.parent !== p) return; const at = o.geometry.getAttribute('position'); o.geometry.setAttribute('thins', new THREE.Float32BufferAttribute(Array.from({ length: at.count }, (_, i) => (kind === 2 ? max(.12, .3 + .03 * at.getY(i)) : kind === 1 ? 1 - .66 * smooth(-at.getY(i), 5, 22) : 1)), 1)); });
  }

  // ---- the cat, who is there.
  const cat = kit.joint(kit.body, 1, 0, 9), her = new Pelt(), s = breed.stout, fur = { map: furOf(who), long: breed.long, layers: breed.layers, deep: who === 0 ? .55 : .34, mottle: who === 0 ? .32 : .2 }, comb = who === 0 ? 1.2 : 1;
  const spine = her.limb(26, 24, { ...PART.back, round: who === 0 ? 58 : 96, along: who === 0 ? 26 : 74 }, comb), limbs = [0, 1, 2, 3].map(k => her.limb(16, 14, { ...(k < 2 ? PART.front : PART.hind), round: who === 0 ? 26 : 42, along: who === 0 ? 24 : 42 }, comb)), brush = her.limb(22, 14, { ...PART.tail, round: who === 0 ? 26 : 34, along: who === 0 ? 22 : 60 }, comb);
  her.finish(cat, fur, -.5, .05);
  const mug = kit.joint(cat), skull = new Pelt(), flat = breed.flat;
  skull.shape(bulb(36, 26, (a, v) => {
    const t = PI * (.04 + .96 * v), f = sin(a), y = -4.2 * cos(t), r = sin(t) ** .8, front = max(0, f), snout = exp(-(((y + 1.5) / 1.7) ** 2)) * front ** 4;
    return [cos(a) * r * (4.5 + .5 * exp(-(((y + 1) / 2.4) ** 2)) + .25 * flat), y, f * r * (f > 0 ? 3.9 : 4.2) + snout * (2.5 - 1.4 * flat)];
  }), { ...PART.head, round: who === 0 ? 44 : 76, along: who === 0 ? 20 : 34 }, (x, y, z) => [x * .12, y * .06, z > 0 ? -.6 : -.2]);
  // Her ears: thin cups, bare inside.
  const rose = coat(who === 2 ? 0x8a6a5e : 0xc79a98, -.3, .06), nose = coat(breed.nose, -.1, .04), whisker = coat(0xf4f2ea, -.2, .25);
  skull.finish(mug, { ...fur, long: breed.long * (who === 0 ? .8 : .9) }, -.5, .05);
  const ears = sides.map(side => {
    const ear = kit.joint(mug, side * 2.9, 2.5, -.4), cup = new Pelt(), e = breed.ears;
    cup.shape(bulb(16, 12, (a, v) => { const t = 1 - v, width = 2.5 * e * sqrt(max(0, t)) * (1 - .15 * t), deep = sin(a) > 0 ? -.5 * (1 - v * .4) : .7; return [cos(a) * width + side * v * .9, v * 5.4 * e - .6, sin(a) * deep * width * .55]; }), { from: PART.head.to - .02, to: PART.head.to, round: 14, along: 9 }, () => [0, .8, 0]);
    cup.finish(ear, { ...fur, long: min(1.4, breed.long * .7) }, -.5, .05);
    ear.shape(rose, new THREE.SphereGeometry(1, 12, 10).scale(1.55 * e, 2.1 * e, .3), side * .42, 1.75 * e, .42 * e);
    ear.rotation.set(-.12, side * .3, side * -.26);
    return { ear, cup, side };
  });
  // A muzzle of two halves, a nose, whiskers, and a jaw that opens on what a cat has in there.
  const chin = kit.joint(mug, 0, -1.8, 1.6), out2 = 5.4 - 1.5 * flat;
  for (const side of sides) for (let k = 0; k < 3; k++) mug.cord(whisker, .07, [side * 1.4, -1.5 - k * .35, out2 - .1], [side * 4.4, -1.1 - k * .8, out2 - .2], [side * 7.6, -1.2 - k * 1.5, out2 - 2]);
  mug.shape(nose, new THREE.SphereGeometry(1, 10, 8).scale(.78, .5, .5), 0, -.55 + .4 * flat, out2 + .6);
  mug.cord(nose, .12, [0, -.9 + .4 * flat, out2 + .75], [0, -1.6, out2 + .8]);
  for (const side of sides) mug.cord(nose, .12, [0, -1.6, out2 + .8], [side * .7, -2, out2 + .5], [side * 1.5, -1.75, out2]);
  const throat = coat(0x8c3038, -.1, .08), tooth = coat(0xf6f1e2, 0, .16), jawFur = coat(who === 2 ? breed.points : breed.ruff, -.6, .05);
  chin.ball(jawFur, 0, -.9, out2 - 2.6, 1.9, .8, 2);
  chin.ball(throat, 0, -.42, out2 - 2.5, 1.5, .5, 1.75);
  const gapes = kit.joint(mug, 0, -2.1, out2 - 1.2);
  gapes.ball(throat, 0, 0, 0, 1.5, 1, 1.3);
  for (const side of sides) { mug.shape(tooth, new THREE.ConeGeometry(.3, 1.5, 7).rotateX(PI), side * .95, -2.6, out2 - .1); chin.shape(tooth, new THREE.ConeGeometry(.24, 1.1, 7), side * .8, .2, out2 - 1.2); }
  const seen = kit.joint(mug), closed = kit.joint(mug), iris = coat(breed.eye, .1, .34), slit = coat(0x0b0a0c, .3, 0), shine = coat(0xffffff, 0, 1), rimmed = coat(who === 2 ? 0x2a1b12 : 0x2f3138, -.2, .02);
  const slits: Piece[] = [];
  for (const side of sides) {
    const x = side * 2.05, y = .75, z = 3.55 - .1 * flat, e = who === 0 ? 1.28 : 1.12;
    seen.ball(rimmed, x, y, z - .12, e * 1.16, e * 1, .8, side * .2);
    seen.ball(iris, x, y, z + .08, e, e * .86, .78, side * .2);
    const pupil = kit.joint(seen, x - .12, y, z + .68); pupil.ball(slit, 0, 0, 0, .34, e * .74, .26); slits.push(pupil);
    seen.ball(shine, x - .42, y + .42, z + .82, .2);
    closed.ball(coat(who === 2 ? breed.points : breed.fur, -.5, .05), x, y, z - .05, e * 1.1, e * .96, .8, side * .2);
    kit.line(closed, slit, [x, y - .1, z + .72], 2.1, .16);
  }
  kit.lids(seen, closed);
  const gun = kit.joint(mug, 0, -3, out2 + .3); pistol(gun, .82);
  const paws = [0, 1, 2, 3].map(k => { const paw = kit.joint(cat), c = coat(who === 2 ? breed.points : breed.ruff, -.6, .05); paw.ball(c, -.7, -.35, 0, 2, 1.25, 1.65); for (const n of [-1, 0, 1]) paw.ball(c, -2.1, -.6, n * .9, .85, .8, .66); const claws = kit.joint(paw); if (k < 2) for (const n of [-1, 0, 1]) claws.shape(tooth, new THREE.ConeGeometry(.24, 1.5, 6).rotateZ(PI / 2 + .3), -3.2, -.8, n * .9); return { paw, claws }; });

  // Her shadow, which is his too: she again, laid flat on the floor.
  const shade = new THREE.Group(), night = new THREE.MeshBasicMaterial({ color: 0x020409, transparent: true, opacity: .46, depthWrite: false, side: THREE.DoubleSide });
  shade.matrixAutoUpdate = false;
  kit.body.add(shade);
  const plainOf = (mesh: THREE.Mesh): THREE.BufferGeometry => { const g = new THREE.BufferGeometry(), from = mesh.geometry; g.setIndex(from.index); g.setAttribute('position', from.getAttribute('position')); g.setAttribute('normal', from.getAttribute('normal')); return g; };
  const umbra = [her, skull, ...ears.map(e => e.cup)].map(pelt => { const m = new THREE.Mesh(plainOf(pelt.mesh!), night); m.frustumCulled = false; m.matrixAutoUpdate = false; shade.add(m); return { m, of: pelt.mesh! }; });

  // What is seen of a blow: two flashes, three claws' marks from below, and the rings a thing leaves that goes through him.
  const flashes = [muzzle, kit.joint(gun, 0, 1.2, 8)].map(at => { const star = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xffe6a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); const points: number[] = [], index: number[] = []; for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI, r = k % 2 ? 1.3 : k % 4 ? 3.4 : 5.4; points.push(cos(a) * r, sin(a) * r, 0); } points.push(0, 0, 0); for (let k = 0; k < 12; k++) index.push(12, k, (k + 1) % 12); star.geometry.setIndex(index); star.geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); star.geometry.setAttribute('normal', new THREE.Float32BufferAttribute(points.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); star.frustumCulled = false; at.add(star); return star; });
  const scratches = [0, 1, 2].map(n => { const slash = kit.joint(kit.body, -26, 34, 24), g = new THREE.TorusGeometry(15, .62, 5, 26, 1.5); slash.shape(lit(0xfff4d8, 1.2), g.scale(1, 1, .5).rotateZ(2.3), 0, 0, n * 2.4); return slash; });
  const rings = [0, 1, 2].map(() => { const ring = hoop(0x9fd4ff, .05); kit.body.add(ring); return ring; });

  let was = 0, there = 1, through: number | null = null, puffs = 0, claws = false, struck = -9;
  const beads: Bead[] = [], own = who * 2.9, turned = new THREE.Matrix4(), flatten = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion();
  const clock = new Clock();
  kit.move((stage, attack, hit) => {
    const time = clock.at(stage);
    const dt = max(0, min(.1, time - was)), t = time === 0 ? 0 : time + own; was = time;
    const first = kit.stands('braced', time), second = kit.stands('braced_2', time), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time), penned = max(pen.now(kit.stands('penned', time), mood.flees), shoves, mood.down), blow = min(1, max(0, attack)) * (1 - min(1, 3 * shoves)), runs = min(1, abs(mood.flees)), w1 = kit.wears('braced', time), w2 = kit.wears('braced_2', time);
    // The fight lets go of how he stood as the blow lands, and he is still on his way home from it.
    if (max(w1, w2) > .3) { claws = w2 > w1; if (blow > .02) struck = time; }
    // A shot leaves as its blow sets out. Just out of a cage he had no time to get ready: she is at him with her claws.
    const setOut = outset.since(time, blow, w1);
    if (blow > .02 && max(w1, w2) < .3 && outset.brought && time - struck > 1.2) claws = true;
    if (blow > .02 && outset.brought) struck = time;
    // A move that hits nobody has no way to stand before it: he cases the place.
    cases = time - struck > 1.2 ? min(1, 2.2 * blow) : 0;
    kicks = claws ? 0 : outBy(setOut);
    // Something goes through him (foe-acts.ts `overIt` runs its blow below nothing): he is gone for that long, and there are rings where it went.
    const gone = attack < 0 ? min(1, -attack * 1.6) : 0;
    if (gone > .4) through ??= time; else if (through !== null && time - through > .9) through = null;
    const lap = (t % 10.4) / 10.4, free = (1 - max(first, second)) * (1 - penned) * (1 - sleeps) * (1 - blow) * (1 - hit) * (1 - runs) * (1 - gone);
    const sat = ease(lap, .34, .4) * (1 - ease(lap, .88, .94)) * free, licks = ease(lap, .42, .47) * (1 - ease(lap, .8, .85)) * free;
    washes = licks; seconds = max(second, claws ? blow : 0); held = penned * (1 - runs);
    const aim = max(first, claws || cases > 0 ? 0 : max(kicks, blow));

    // The picture: gone in a fright and where a thing goes through it; it comes back by itself, not all at once.
    const wants = 1 - max(gone, ease(runs, .05, .4)), quick = wants < there ? 30 : 5;
    there = time === 0 ? wants : there + (wants - there) * min(1, dt * quick);
    // And as he stands there he is seen to be one: the wall shows through a band that rolls up him, and now and then all of him stutters. Regression (played,
    // 2026-12-24): he was as solid as any man, so one saw two of them, a man and a grey thing at his feet.
    const idles = time === 0 ? 0 : 1 - max(blow, hit, gone), lap_ = (time + 1.37 * who) % 4.3, stutters = idles > .5 && lap_ > 3.7 && lap_ < 4.02 ? .28 + .5 * Number(sin(time * 61) > 0) : 1;
    const world = kit.body.matrixWorld.elements, unit = Math.hypot(world[4]!, world[5]!, world[6]!);
    picture.wide.value = 8 * unit; picture.band.value = idles > .5 ? world[13]! + unit * (-22 + 120 * ((time * .38 + .31 * who) % 1)) : -1e6;
    picture.there.value = (there > .96 ? 1 : there * (.85 + .15 * sin(time * 70))) * stutters;
    stood.visible = there > .02;
    picture.flinch.value = mood.pale; picture.charge.value = blow;

    // The cat.
    const breath = sin(t * 2), [turns, nods] = lookout(time);
    let so = between(STANDS, { ...STANDS, head: [STANDS.head[0], STANDS.head[1], STANDS.head[2], .34 + .4 * sin(t * .5) * free, .1 * sin(t * .8), 0] }, free);
    so = between(so, SITS, sat);
    const lick = sin(t * 6.4);
    so = between(so, { ...WASHES, head: [WASHES.head[0], WASHES.head[1] + .3 * lick, WASHES.head[2], .5, .5 + .16 * lick, -.2] }, licks);
    const looks = max(second * (1 - blow), cases);
    so = between(so, { ...AIMS, head: [AIMS.head[0], AIMS.head[1] + .2 * breath, AIMS.head[2], .16, 0, 0] }, aim);
    so = between(so, { ...SITS, head: [SITS.head[0], SITS.head[1], SITS.head[2], .7 + turns, nods, 0], ears: .2 }, looks);
    if (claws && blow > 0) { const swipe = sin(time * 34); so = between(so, { ...CLAWS, legs: CLAWS.legs.map((leg, k) => (k > 1 ? leg : leg.map(([x, y, z], i): Three => [x, y + (k === 0 ? 1 : -1) * swipe * 3.4 * i / 1.6, z]))) }, blow); }
    if (kicks > 0) so = between(so, { ...AIMS, back: AIMS.back.map(([x, y], i): Two => [x + 2.4 * (1 - i / 5), y + 1.4 * (1 - i / 5)]), head: [AIMS.head[0] + 3, AIMS.head[1] + 2, AIMS.head[2], .16, -.3, 0], ears: .9 }, kicks);
    const hisses = max(0, sin(t * 1.4)) ** 6;
    so = between(so, { ...between(SITS, ARCHES, .35 + .4 * hisses), head: [-13, 26, 1, .6 + .5 * sin(t * .5), 0, .1], jaw: .85 * hisses, ears: .35 + .6 * hisses }, penned * (1 - mood.down * .6));
    so = between(so, CURLS, sleeps);
    so = between(so, ARCHES, max(hit, runs < .05 ? min(1, max(0, mood.eyes - 1) / .6) * .5 : 0));
    if (runs > 0) so = between(so, between(GATHERED, STRETCHED, .5 + .5 * sin(time * 25)), runs);
    if (gone > 0) so = between(so, { ...AIMS, ears: 1, head: [AIMS.head[0] + 3, AIMS.head[1] - 3, AIMS.head[2], .3, .1, 0] }, gone);

    const bob = runs * 1.8 * max(0, sin(time * 25 + 1));
    cat.rotation.y = TURN - .04 * sin(time * 1.7) + .16 - .3 * runs + 2.6 * min(1, 1.6 * max(0, -mood.flees));
    cat.position.set(1 + 9 * sleeps, bob, 9 + 21 * sleeps);
    cat.scale.set(...breed.size);
    beads.length = 0;
    so.back.forEach(([x, y], i) => { const [up, wide] = BACK[i]!, swells = 1 + (i > 1 && i < 5 ? .02 * breath * (sleeps > .5 ? 2 : 1) : 0); beads.push([x, y, 0, up * s * swells, wide * s * swells]); });
    her.lay(spine, beads);
    so.legs.forEach((leg, k) => {
      const sizes = k < 2 ? FRONT : HIND, thick = .5 + .5 * s;
      beads.length = 0;
      leg.forEach(([x, y, z], i) => { const [up, wide] = sizes[i]!; beads.push([x, y, z * (.4 + .6 * s), up * thick, wide * thick]); });
      her.lay(limbs[k]!, beads);
      const [x, y, z] = beads[3]!, [px, py] = beads[2]!, { paw, claws: nails } = paws[k]!;
      paw.position.set(x, y, z);
      paw.rotation.z = y > 4 ? Math.atan2(y - py, -(x - px)) * -1 : 0;
      paw.scale.setScalar(.9 * thick);
      if (k < 2) shown(nails, claws && blow > .2);
      if (k < 2 && claws && blow > .2) nails.scale.setScalar(1.5);
    });
    // The end of her tail is never quite still; and every hair of it is up when the rest is.
    const wide = min(1, max(hit * 1.4, .8 * runs, penned * .7 * hisses, .35 * min(1, max(0, mood.eyes - 1)))), rest = 1 - sleeps;
    puffs = time === 0 ? wide : puffs + (wide - puffs) * min(1, dt * (wide > puffs ? 40 : 4));
    beads.length = 0;
    so.tail.forEach(([x, y, z], i) => { const free2 = i / 4 * rest, sway = (1 - runs) * (2.4 + 3 * max(aim, looks)) * sin(t * (1.2 + 3 * max(aim, looks)) - i * .8); beads.push([x + free2 * sway * .5, y + free2 * .8 * sin(t * 1.1 - i), z + free2 * sway, TAIL[i]! * breed.tail * (1 + .5 * puffs), TAIL[i]! * breed.tail * (1 + .5 * puffs)]); });
    her.lay(brush, beads);
    const up = puffs * (who === 0 ? .7 : 2.2);
    her.wears(mood.pale, attack, up); skull.wears(mood.pale, attack, up * .7);
    const [hx, hy, hz, faced, nodded, tilted] = so.head;
    mug.position.set(hx, hy, hz);
    mug.rotation.set(nodded, faced - PI / 2, tilted, 'YXZ');
    mug.scale.setScalar(who === 0 ? 1.24 : 1.08);
    for (const { ear, cup, side } of ears) { const twitch = max(0, sin(t * 1.7 + side * 2)) ** 40 * .4; ear.rotation.set(-.12 - .5 * so.ears, side * (.3 + 1.1 * so.ears - twitch), side * (-.26 - .85 * so.ears)); cup.wears(mood.pale, attack, up * .5); }
    chin.rotation.x = .85 * so.jaw;
    if (shown(gapes, so.jaw > .3)) { gapes.scale.set(1, so.jaw, 1); gapes.position.set(0, -2.1 - so.jaw * .5, out2 - 1.2); }
    // She lets go of the pistol for what she needs her mouth for.
    const bites = 1 - min(1, 1.6 * max(licks, so.jaw > .3 ? so.jaw : 0, sleeps, held, seconds * blow));
    if (shown(gun, bites > .05)) { gun.scale.setScalar(bites); gun.position.set(0, -3, out2 + .3); }
    for (const p of slits) p.scale.x = 1 + 1.7 * max(hit, .6 * runs, .4 * max(aim, looks));
    // His hair stands up with hers.
    for (const p of furred) { p.wears(mood.pale, attack, 2.6 * puffs); p.mesh!.visible = there > .3; }

    // Her shadow lies on the floor before her, her legs up.
    const lies = time === 0 ? 1e-4 : 1;
    shade.visible = time !== 0;
    flatten.set(1, .42, 0, 0, 0, -.17, 0, .3, 0, 0, .02, 13, 0, 0, 0, 1);
    kit.body.updateMatrix();
    // The kit turns, tips and leans its whole body; what lies on the floor does not.
    shade.matrix.makeRotationFromQuaternion(Q.copy(kit.body.quaternion).invert()).multiply(flatten).multiply(turned.makeRotationFromQuaternion(kit.body.quaternion)).scale(V.setScalar(lies));
    shade.matrixWorldNeedsUpdate = true;
    for (const { m, of } of umbra) { m.matrix.identity(); for (let o: THREE.Object3D | null = of; o !== null && o !== kit.body; o = o.parent) { o.updateMatrix(); m.matrix.premultiply(o.matrix); } }

    for (const [k, star] of flashes.entries()) { const on = !claws && setOut > .03 && setOut < .16 && (k === 1 || there > .5); star.visible = on; star.scale.setScalar(on ? .8 + .5 * sin(time * 90 + k) ** 2 : 1e-4); star.rotation.set(0, 0, floor(time * 30) * 1.3); }
    // Her claws go over him again and again for as long as she is at him.
    const lash = (time * 3.4) % 1;
    scratches.forEach((slash, n) => { const u = claws && blow > .55 && lash < .8 ? ease(lash, n * .1, .26 + n * .1) : 0; if (!shown(slash, u > .02)) return; slash.position.set(-20 - 4.4 * n, 30 + 1.4 * n, 26); slash.scale.setScalar((.6 + .4 * u) * (1 - ease(lash, .6, .8) * .7)); slash.rotation.z = -1 + u; });
    const since = through === null ? 9 : time - through;
    rings.forEach((ring, n) => { const u = (since - n * .09) / .5; ring.visible = u > 0 && u < 1; ring.scale.setScalar(ring.visible ? 2 + 15 * u : 1e-4); ring.position.set(0, 68, 6); ring.material.opacity = ring.visible ? .8 * (1 - u) : 0; });
  });
};
