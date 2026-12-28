// The finished body of somebody who comes for him (foes.ts), on the trained man of man.ts. The man is posed as ever, unseen,
// and once he stands the file's bones go where his pieces are: the file rests as the man rests, so a bone turns by as much as
// its piece has turned since then (pelvis, chest, head, hands, feet), and arms and legs are bent anew between shoulder and
// hand, hip and sole, with the file's own lengths, the elbow and the knee on the side where the man has them. What he holds
// (the bone `weapon`) goes as far from its rest as the man's `tool` does, and a hand the man has on that stays on it.
//
// It comes from the figure workshop (kit/man-wears.ts), where every body was tried by it before it was handed over.

import * as THREE from "three";
import { swinging } from "../../../../../packages/shell/src/cinema/figure/cloth.ts";
import { copyOf } from "../../../../../packages/shell/src/cinema/figure/copy.ts";
import type { Stands } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import { meshesOf, settle, type Figure } from "../../../../../packages/shell/src/cinema/figure/read.ts";
import { BONES as LIKE, type Man } from "../man.ts";
import { ridesOn, type Fits, type Worn } from "./foes.ts";
import { COATS, type Coat } from "./coats.ts";
import { ownBones } from "./own-bones.ts";

export { readFigure } from "../../../../../packages/shell/src/cinema/figure/read.ts";

const V = THREE.Vector3, Q = THREE.Quaternion;
const { max, min, sqrt } = Math;
const ENDS = ["-1", "1"] as const;
/** The bones a soldier's body cannot do without (figures/foes/needs.json: a build stops at a file that lacks one). */
export const BONES: readonly string[] = ["body", "hips", "crown", ...ENDS.flatMap((s) => ["sleeve", "fore", "fist", "leg", "shin", "shoe"].map((n) => n + s))];

/** The pieces of the man by the names the bones have. */
const PIECES = ["pelvis", "chest", "head", "tool", ...ENDS.flatMap((s) => ["leg", "shin", "shoe", "sleeve", "fore", "fist"].map((n) => n + s))] as const;
type Rig = Readonly<Record<string, Stands>>;
const rigOf = (): Rig => Object.fromEntries(PIECES.map((n) => [n, { at: new V(), turn: new Q() }]));

/** Where his pieces are on his own stage, in the file's metres; a hand by its wrist. */
function reads(him: Man, unit: number, into: Rig): Rig {
  const { pelvis, chest, head, tool, thighs, shins, feet, arms, fores, hands } = him;
  const put = (n: string, piece: THREE.Object3D, over?: Stands): void => {
    const s = into[n]!;
    s.at.copy(piece.position);
    s.turn.copy(piece.quaternion);
    if (over !== undefined) { s.at.applyQuaternion(over.turn).add(over.at); s.turn.premultiply(over.turn); }
  };
  put("pelvis", pelvis);
  put("chest", chest, into["pelvis"]);
  put("head", head, into["chest"]);
  put("tool", tool, into["chest"]);
  for (const [k, s] of [[0, "-1"], [1, "1"]] as const) {
    for (const [n, all] of [["leg", thighs], ["shin", shins], ["shoe", feet], ["sleeve", arms], ["fore", fores], ["fist", hands]] as const) put(n + s, all[k]);
    const fist = into[`fist${s}`]!;
    fist.at.add(WRIST.set(0, -LIKE.wrist, 0).applyQuaternion(fist.turn));
  }
  for (const n of PIECES) into[n]!.at.multiplyScalar(unit);
  return into;
}
const WRIST = new V();

const along = (a: THREE.Vector3, b: THREE.Vector3): THREE.Vector3 => b.clone().sub(a);
/** The turn that has Y along `y` and Z as near to `z` as it can be. */
const frame = (y: THREE.Vector3, z: THREE.Vector3): THREE.Quaternion => {
  const u = y.clone().normalize(), w = z.clone().addScaledVector(u, -z.dot(u)).normalize();
  return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V().crossVectors(u, w), u, w));
};

/** How far the man's hand or foot goes from its rest before a file that rests otherwise (its arm further out, its feet wider apart, as it was painted) begins to have its own where his is, and where it does, in hundredths of his height. */
const OWN = [8, 26] as const, FEET = [4, 18] as const;
/** A hand is on what he holds while it is no further from it than this at rest, and no further from its place on it than that now. */
const HOLDS = { far: 40, off: 3 } as const;
/** How hard what hangs on him is drawn back to its place, and how soon it is still. */
const CHAIN = { stiff: 60, slow: 5 } as const;
/** Of the way to the other hand, how far a hand slides along a pole at the most. */
const SLIDES = 0.7;

export function worn(him: Man, figure: Figure, fits: Fits, who: number): Worn {
  const { unit } = fits, own = `man${who + 1}`;
  const model = copyOf(figure, { without: Array.from({ length: fits.men ?? 0 }, (_, k) => `man${k + 1}`).filter((name) => name !== own) });
  const uniforms = skins(model, fits.edge ?? 1, fits.coat);
  settle(model);
  const bones = new Map<string, THREE.Bone>();
  for (const mesh of meshesOf(model)) if (mesh instanceof THREE.SkinnedMesh) {
    for (const bone of mesh.skeleton.bones) bones.set(bone.name, bone);
    // As large as the man it stands on, for whoever measures him: worked out from its own corners it cost a frame.
    mesh.boundingBox = new THREE.Box3();
    mesh.boundingSphere = new THREE.Sphere();
  }
  const wants = BONES.filter((name) => !bones.has(name));
  if (wants.length > 0) throw new Error(`a soldier's body has no bone ${wants.join(", ")}`);
  // Each bone is put where it stands by itself, so none hangs on another.
  const rest = new Map<string, Stands>(), now = new Map<string, Stands>(), front = new Q().setFromAxisAngle(new V(0, 1, 0), -THREE.MathUtils.degToRad(fits.front ?? 0));
  for (const bone of bones.values()) model.attach(bone);
  const was = reads(him, unit, rigOf()), rig = rigOf();
  // Over the man's own hips, however far from the middle of his picture he was painted.
  const middle = bones.get("hips")!.position.clone().applyQuaternion(front).sub(was["pelvis"]!.at).setY(0);
  for (const [name, bone] of bones) {
    const stood = { at: bone.position.clone().applyQuaternion(front).sub(middle), turn: bone.quaternion.clone().premultiply(front) };
    rest.set(name, stood);
    now.set(name, { at: stood.at.clone(), turn: stood.turn.clone() });
  }
  him.stage.add(model);
  model.scale.setScalar(1 / unit);

  const R = (n: string): Stands => rest.get(n)!, N = (n: string): Stands => now.get(n)!;
  const back = new Map(PIECES.map((n) => [n as string, was[n]!.turn.clone().invert()]));
  /** How far a piece of the man has turned since the rest. */
  const since = (n: string): THREE.Quaternion => rig[n]!.turn.clone().multiply(back.get(n)!);
  const limbs = ([["leg", "shin", "shoe"], ["sleeve", "fore", "fist"]] as const).flatMap((names) => ENDS.map((s) => {
    const [a, b, c] = names.map((n) => n + s) as [string, string, string], A = R(a).at, B = R(b).at, C = R(c).at, d = along(A, C).normalize(), p = along(was[a]!.at, was[b]!.at), line = along(was[a]!.at, was[c]!.at).normalize();
    // The side his knee or his elbow is on is the man's, at rest too. Regression (2026-12-24): by the file's own, a leg painted all but straight was wrung by a quarter turn as he stood, and the Researcher's coat came apart at his belt.
    p.addScaledVector(line, -p.dot(line));
    p.addScaledVector(d, -p.dot(d)).normalize();
    return { a, b, c, arm: names[0] === "sleeve", one: A.distanceTo(B), two: B.distanceTo(C), up: frame(along(A, B), p).invert(), low: frame(along(B, C), p).invert() };
  }));
  /** Something stiff on another bone. */
  const rides = (n: string, o: string): void => {
    const by = N(o).turn.clone().multiply(R(o).turn.clone().invert()), s = N(n);
    s.at.copy(R(n).at).sub(R(o).at).applyQuaternion(by).add(N(o).at);
    s.turn.copy(R(n).turn).premultiply(by);
  };

  // ---- what he holds
  const holds = bones.has("weapon"), tip = holds ? new V(...((bones.get("weapon")!.userData as { tip?: [number, number, number] }).tip ?? [0, 1, 0])).applyQuaternion(front).normalize() : null;
  const inTool = (s: Rig, n: string): THREE.Vector3 => along(s["tool"]!.at, s[n]!.at).applyQuaternion(s["tool"]!.turn.clone().invert());
  const placed = new Map(ENDS.map((s) => [`fist${s}`, inTool(was, `fist${s}`)]));
  const held = (n: string): boolean => holds && placed.get(n)!.length() < HOLDS.far * unit && inTool(rig, n).distanceTo(placed.get(n)!) < HOLDS.off * unit;
  const turnedBy = new Q(), wentTo = new V();
  /** Where a place on it is now, from where it rests. */
  const onTool = (p: THREE.Vector3): THREE.Vector3 => p.clone().sub(was["tool"]!.at).applyQuaternion(turnedBy).add(wentTo);
  /** Turns it about his hands until no end of it is under the floor. */
  function clears(ends: NonNullable<Fits["ends"]>): void {
    const low = (): number => min(...ends.map(([far, broad]) => onTool(R("weapon").at.clone().addScaledVector(tip!, far * tall)).y - broad * tall));
    if (low() >= 0) return;
    const about = along(rig["fist-1"]!.at, rig["fist1"]!.at).multiplyScalar(0.5).add(rig["fist-1"]!.at), d = tip!.clone().applyQuaternion(turnedBy), side = new V(0, 1, 0).cross(d).normalize(), degree = new Q().setFromAxisAngle(side, (d.y > 0 ? 1 : -1) * THREE.MathUtils.degToRad(1));
    for (let k = 0; k < 90 && low() < 0; k++) { turnedBy.premultiply(degree); wentTo.sub(about).applyQuaternion(degree).add(about); }
  }
  const tall = 100 * unit;

  // ---- fingers, a jaw, what hangs on him, and what stands on the floor beside him (`foot-`: O5's lever) and stays there
  const fixed = [...bones.keys()].filter((n) => !BONES.includes(n) && n !== "weapon" && figure.hangs[n] === undefined).map((n) => {
    const curl = figure.curls[n];
    return { n, on: curl?.on ?? (n.startsWith("foot-") ? null : "body"), hand: n.endsWith("-1") ? 0 : 1, shuts: curl === undefined ? null : { about: new V(...curl.about).applyQuaternion(front).normalize(), most: curl.most } } as const;
  });
  const deep = (n: string): number => { const it = fixed.find((f) => f.n === n); return it === undefined || it.on === null ? 0 : 1 + deep(it.on); };
  fixed.sort((a, b) => deep(a.n) - deep(b.n));
  // A ring its maker said nothing more of than what it hangs on swings as a chain does.
  // One that is said to hang straight down, whatever way what it hangs on is turned (`plumb`, 0 to 1), hangs on a joint of its own that goes with that and turns so much less.
  const size = (n: string): number => (him.hung[n] ?? 1) * (figure.hangs[n] === undefined ? 1 : size(figure.hangs[n].on));
  const hangs = Object.fromEntries(Object.entries(figure.hangs).map(([name, by]) => {
    const { on, plumb } = by, r = rest.get(name), o = rest.get(on);
    if (plumb === undefined || r === undefined || o === undefined) return [name, { ...CHAIN, ...by }];
    const turned = (): THREE.Quaternion => N(on).turn.clone().multiply(o.turn.clone().invert());
    rest.set(`at ${name}`, { at: r.at, turn: new Q() });
    now.set(`at ${name}`, {
      get at() { return r.at.clone().sub(o.at).multiplyScalar(size(on)).applyQuaternion(turned()).add(N(on).at); },
      get turn() { return turned().slerp(new Q(), plumb); },
    });
    return [name, { ...CHAIN, ...by, on: `at ${name}` }];
  }));
  const cloth = swinging(hangs, bones, rest, now, { size: 1, turned: front, tall, ground: 0 });

  const spine = (s: Rig): THREE.Quaternion => { const up = along(s["pelvis"]!.at, s["head"]!.at); return frame(up, new V().crossVectors(new V(1, 0, 0).applyQuaternion(s["chest"]!.turn), up)); };
  const extras = ownBones({ him, model, bones, rest, now, tall });
  const finger = new Q(), line = new V(), upright = spine(was).invert(), slips = new V(), higher = R("hips").at.y / was["pelvis"]!.at.y;

  function stands(time: number, leans: number): void {
    reads(him, unit, rig);
    uniforms.skinCharge.value = max(0, leans);
    const went = along(was["pelvis"]!.at, rig["pelvis"]!.at);
    // His own hips are higher or lower than the man's: down on a knee, or on the floor, he is as near to it.
    went.y *= higher;
    N("hips").at.copy(R("hips").at).add(went);
    N("hips").turn.copy(R("hips").turn).premultiply(since("pelvis"));
    // His trunk points from the hips to the nape as the man's does, and turns about that line with the chest.
    N("body").at.copy(R("body").at).add(went);
    N("body").turn.copy(R("body").turn).premultiply(spine(rig).multiply(upright));
    rides("crown", "body");
    N("crown").turn.copy(R("crown").turn).premultiply(since("head"));
    if (holds) {
      turnedBy.copy(since("tool"));
      wentTo.copy(rig["tool"]!.at);
      if (fits.ends !== undefined) clears(fits.ends);
    }
    slips.set(0, 0, 0);
    let hands = 0;
    for (const { a, b, c, arm, one, two, up, low } of limbs) {
      rides(a, arm ? "body" : "hips");
      const A = N(a).at, end = N(c).at, most = (one + two) * 0.999, grips = arm && held(c);
      if (!arm) {
        const goes = along(was[c]!.at, rig[c]!.at), { y } = end.copy(goes).add(R(c).at);
        end.lerp(rig[c]!.at, THREE.MathUtils.smoothstep(goes.length() / unit, ...FEET)).setY(y);
      }
      else if (grips) end.copy(onTool(fits.slides === true ? reached(c, A, most) : R(c).at));
      else {
        end.copy(along(rig[a]!.at, rig[c]!.at)).sub(along(was[a]!.at, was[c]!.at)).add(along(R(a).at, R(c).at)).add(A);
        const gone = along(was[a]!.at, was[c]!.at).distanceTo(along(rig[a]!.at, rig[c]!.at)) / unit, k = THREE.MathUtils.smoothstep(gone, ...OWN);
        if (k > 0) end.lerp(along(rig[a]!.at, rig[c]!.at).add(A), k);
      }
      const asked = grips ? end.clone() : end, d = along(A, end), l = min(d.length(), most);
      d.normalize();
      end.copy(A).addScaledVector(d, l);
      const line = along(rig[a]!.at, rig[c]!.at).normalize(), pole = along(rig[a]!.at, rig[b]!.at);
      pole.addScaledVector(line, -pole.dot(line));
      pole.addScaledVector(d, -pole.dot(d)).normalize();
      const x = (one * one - two * two + l * l) / (2 * l);
      N(b).at.copy(A).addScaledVector(d, x).addScaledVector(pole, sqrt(max(0, one * one - x * x)));
      N(a).turn.copy(R(a).turn).premultiply(frame(along(A, N(b).at), pole).multiply(up));
      N(b).turn.copy(R(b).turn).premultiply(frame(along(N(b).at, end), pole).multiply(low));
      N(c).turn.copy(R(c).turn).premultiply(grips ? turnedBy : since(c));
      // His arm is too short: what he holds comes with his hand.
      if (grips) { slips.add(end).sub(asked); hands++; }
    }
    if (holds) {
      N("weapon").at.copy(onTool(R("weapon").at)).addScaledVector(slips, 1 / max(1, hands));
      N("weapon").turn.copy(R("weapon").turn).premultiply(turnedBy);
    }
    for (const { n, on, hand, shuts } of fixed) {
      if (on === null) continue;
      rides(n, on);
      const much = him.turns[n] ?? him.fists[hand];
      // A finger shuts about its own line across the hand, which goes with what it is on.
      if (shuts !== null && much !== 0) N(n).turn.premultiply(finger.setFromAxisAngle(line.copy(shuts.about).applyQuaternion(finger.copy(N(on).turn).multiply(R(on).turn.clone().invert())), shuts.most * much));
    }
    for (const { moves } of extras) moves?.();
    cloth(time);
    for (const { follows } of extras) follows?.(time);
    for (const [name, bone] of bones) {
      bone.position.copy(N(name).at);
      bone.quaternion.copy(N(name).turn);
      if (figure.hangs[name] !== undefined || him.hung[name] !== undefined) bone.scale.setScalar(size(name));
    }
    for (const { sizes } of extras) for (const [name, by] of sizes?.() ?? []) { const { scale } = bones.get(name)!; if (typeof by === "number") scale.setScalar(by); else scale.set(...by); }
    for (const { piece, bone, own } of beside) {
      piece.position.copy(N(bone).at).divideScalar(unit);
      piece.quaternion.copy(N(bone).turn).multiply(finger.copy(R(bone).turn).invert()).multiply(own);
    }
  }
  /** Where on the pole a hand is that has to reach it from a shoulder: in its own place, or as far towards the other hand as it takes. */
  function reached(fist: string, shoulder: THREE.Vector3, most: number): THREE.Vector3 {
    const own = R(fist).at, other = R(fist === "fist1" ? "fist-1" : "fist1").at, at = own.clone();
    for (let k = 0; k <= SLIDES && onTool(at).distanceTo(shoulder) > most; k += 0.02) at.copy(own).lerp(other, k);
    return at;
  }

  // Pieces of the drawn one that no file has, on the bones that say where they are (foes.ts `seenBeside`).
  const beside: { readonly piece: THREE.Object3D; readonly bone: string; readonly own: THREE.Quaternion }[] = [];
  him.stage.traverse((o) => {
    const bone = ridesOn(o);
    if (bone !== null && bones.has(bone)) beside.push({ piece: o, bone, own: o.quaternion.clone() });
  });
  for (const { piece } of beside) him.stage.add(piece);

  stands(0, 0);
  return {
    stands,
    pales: (much) => { uniforms.skinPale.value = much; },
  };
}

// ---- what the game does to his skin and his cloth -------------------------------------------------------------------------

/** Has every surface of him go white in a blow, shine by itself no brighter than the light he stands in, but for a blow of his, and have a cool light along his edge as whoever is drawn in code has (kit.ts `gloss`): dark cloth before a dark wall is seen by that. */
function skins(model: THREE.Object3D, edge: number, wears?: Coat) {
  const coat = wears === undefined ? { own: "", shine: "", lit: "" } : COATS[wears];
  const uniforms = { skinPale: { value: 0 }, skinCharge: { value: 0 } };
  for (const material of new Set(meshesOf(model).flatMap((mesh) => mesh.material))) {
    const before = material.onBeforeCompile, key = material.customProgramCacheKey();
    material.onBeforeCompile = (shader, renderer) => {
      before.call(material, shader, renderer);
      Object.assign(shader.uniforms, uniforms);
      shader.fragmentShader = `uniform float skinPale, skinCharge;\n${shader.fragmentShader
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n\ttotalEmissiveRadiance *= diffuse * (1. + .5 * skinCharge);")
        .replace("#include <roughnessmap_fragment>", `${coat.own}\n\t#include <roughnessmap_fragment>\n\t${coat.shine}`)
        .replace("#include <opaque_fragment>", `float skinEdge = pow(1. - saturate(dot(normal, geometryViewDir)), 2.5);\n#ifdef USE_AOMAP\n\tskinEdge *= smoothstep(.05, .4, ambientOcclusion);\n#endif\n\t\n\toutgoingLight += diffuse * vec3(.30, .62, .68) * skinEdge * ${edge.toFixed(2)} * (.26 + .22 * normal.y);\n\t${coat.lit}\n\toutgoingLight = mix(outgoingLight, vec3(1.3, 1.26, 1.15) * diffuse, skinPale);\n\t#include <opaque_fragment>`)}`;
    };
    material.customProgramCacheKey = () => `${key} soldier ${edge} ${wears ?? ""}`;
  }
  return uniforms;
}
