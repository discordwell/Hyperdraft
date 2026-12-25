// Scuff in the body out of her file (bodies.ts `player`), posed by every trick of the pool as the fight poses her: her soles
// are on her board and her hand is on its edge where the trick has them, and what a god has changed on her goes with her.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/scuff.test.tsx

import * as T from "three";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Figure } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { embody } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { cornerOf, holderOf } from "../../../../packages/shell/src/cinema/figure/read.ts";
import { POOL } from "../../mechanics/line/cards.ts";
import { makeCast } from "../skin/cast.ts";
import { FINE, OPEN, STONE, crackNet } from "../skin/cracks.ts";
import { stoneOf } from "../skin/crust.ts";
import { given } from "../skin/given.ts";
import { slam, trickFor } from "../skin/plays.ts";
import { ROLL, type Stance, comesIn, stanceOf, under, worn } from "../skin/tricks.ts";
import { KINDS } from "../shape.tsx";
import { blankCanvas } from "./canvas.ts";
import { readBare } from "./glb.ts";

let figure: Figure;
beforeAll(async () => {
  vi.stubGlobal("document", { createElement: () => blankCanvas() });
  figure = await readBare("scuff.glb");
});

/** Her, the drawn one's joints and her own bones by their names, 1 high. */
function her() {
  const rig = makeCast("player"), pose = embody(rig.root, figure, { turn: -33 }), theirs = new Map<string, T.Object3D>(), bones = new Map<string, T.Object3D>();
  rig.root.traverse((node) => void (node instanceof T.Bone ? bones : theirs).set(node.name, node));
  let time = 0;
  const draw = (stance: Stance, after = 5): void => {
    rig.pose("roll", 0, 0, 0, stance);
    pose((time += after));
    rig.root.updateMatrixWorld(true);
  };
  const at = (of: Map<string, T.Object3D>, name: string): T.Vector3 => of.get(name)!.getWorldPosition(new T.Vector3());
  /** Where a joint is as the board under it sees it. */
  const onBoard = (of: Map<string, T.Object3D>, name: string): T.Vector3 => at(of, name).sub(at(of, "board")).applyQuaternion(of.get("board")!.getWorldQuaternion(new T.Quaternion()).invert());
  return { root: rig.root, theirs, bones, draw, at, onBoard };
}
const ON_ONE_HAND = ["handplant", "inverted_540", "say_your_prayers"];
/** On the board's own edge or its belly, whose sides her file has at places of their own. */
const ON_ITS_SIDE = ["primo", "casper"];

describe("Scuff in the body out of her file", () => {
  it("has every bone the game's own figure has a joint for, her fingers and what swings on her", () => {
    const { bones } = her(), both = (names: readonly string[]): string[] => names.flatMap((n) => [`${n}1`, `${n}-1`]);
    expect([...bones.keys()]).toEqual(expect.arrayContaining(["body", "hips", "crown", "board", "hang-bag", "skirtb", ...both(["sleeve", "fore", "fist", "leg", "shin", "shoe", "curl0a", "curl0b", "curl3a", "curl3b", "thumb", "thumbb", "hang-tail", "skirt"])]));
  });

  it("keeps her soles where they stand on the board and her hand where it holds it, in every trick, as long as the trick does", () => {
    const { theirs, bones, draw, at, onBoard } = her(), off: string[] = [];
    draw(stanceOf(trickFor("push"), 0));
    const stood = Object.fromEntries(["shoe1", "shoe-1"].map((shoe) => [shoe, { theirs: onBoard(theirs, shoe), hers: onBoard(bones, shoe) }]));
    for (const slug of Object.keys(POOL)) for (let i = 0; i <= 8; i++) {
      const stance = stanceOf(trickFor(slug), i / 8);
      draw(stance);
      if (!ON_ITS_SIDE.includes(slug)) for (const [shoe, was] of Object.entries(stood)) if (onBoard(theirs, shoe).distanceTo(was.theirs) < 0.02 && onBoard(bones, shoe).distanceTo(was.hers) > 0.02) off.push(`${slug} ${i}/8 ${shoe}`);
      for (const [hand, hold] of [["fist-1", stance.left], ["fist1", stance.right]] as const) {
        // It is the palm of her hand that is there: as it was at the wrist, her arm went through the wood.
        const palm = at(bones, hand).lerp(at(bones, hand.replace("fist", "curl1a")), 0.42), apart = at(theirs, hand).sub(at(theirs, "board")).distanceTo(palm.sub(at(bones, "board")));
        if (hold && hold.w > 0.98 && apart > 0.05) off.push(`${slug} ${i}/8 ${hand} by ${apart.toFixed(3)}`);
      }
    }
    expect(off).toEqual([]);
  });

  // Seen 2026-12-23: her fingers were a hand's length deep in the ledge, and her other hand as far short of the board over her.
  // Seen 2026-12-24: she stood on her fingertips, her wrist a seventh of her height over the ground, for her arms are shorter than the drawn ones.
  it("stands on her hand in a handplant, flat on the ground and not in it", () => {
    const { root, bones, draw, at } = her(), p = new T.Vector3(), low: number[] = [];
    for (const slug of ON_ONE_HAND) for (const u of [0.3, 0.38, 0.44]) {
      draw(stanceOf(trickFor(slug), u));
      root.traverse((node) => {
        if (!(node instanceof T.SkinnedMesh)) return;
        let y = Number.POSITIVE_INFINITY;
        for (let i = 0; i < node.geometry.getAttribute("position").count; i += 3) y = Math.min(y, cornerOf(node, i, p).y);
        low.push(y);
      });
      const hand = ["fist-1", "fist1"].toSorted((a, b) => at(bones, a).y - at(bones, b).y)[0]!, wrist = at(bones, hand).y + 0.5, tips = [0, 1, 2, 3].map((n) => at(bones, hand.replace("fist", `curl${n}b`)).y + 0.5);
      expect(wrist, `${slug} ${u}`).toBeLessThan(0.06);
      for (const tip of tips) expect(tip, `${slug} ${u}`).toBeLessThan(0.08);
    }
    for (const y of low) expect(Math.abs(y + 0.5)).toBeLessThan(0.02);
  });

  it("has both feet level on the ground where she is off her board: behind it in a Block, knocked down, raising it", () => {
    const { bones, draw, at } = her();
    for (const [slug, u] of [["guards/900", 0.5], ["falls/folds", 1], ["raise", 0.5]] as const) {
      draw(stanceOf(trickFor(slug), u));
      expect(Math.abs(at(bones, "shoe1").y - at(bones, "shoe-1").y), slug).toBeLessThan(0.015);
    }
  });

  it("pushes with her back foot as she rides on: it stands in one place on the ground beside the board while she goes on past it", () => {
    const { theirs, bones, draw, at } = her(), ride = trickFor("ride_on");
    draw(stanceOf(ride, 0));
    const [from, on] = [at(bones, "crown").x, at(bones, "shoe-1")];
    const stood = [0.13, 0.2, 0.26, 0.32].map((u) => {
      draw(stanceOf(ride, u), 1 / 60);
      return { hers: at(bones, "shoe-1"), drawn: at(theirs, "shoe-1") };
    });
    for (const foot of ["hers", "drawn"] as const) {
      expect(Math.max(...stood.map((s) => s[foot].x)) - Math.min(...stood.map((s) => s[foot].x)), foot).toBeLessThan(0.03);
      expect(Math.max(...stood.map((s) => s[foot].y)), foot).toBeLessThan(on.y - 0.06);
    }
    expect(at(bones, "crown").x - from).toBeGreaterThan(0.2);
    draw(stanceOf(ride, 1));
    expect(at(bones, "shoe-1").distanceTo(on)).toBeLessThan(0.02);
  });

  it("lands a board that came half round under her with each foot on its own side and her toes the way they were", () => {
    const { theirs, bones, draw, at } = her(), toes = (shoe: string): T.Vector3 => new T.Vector3(0, 0, 1).applyQuaternion(bones.get(shoe)!.getWorldQuaternion(new T.Quaternion()));
    draw(stanceOf(trickFor("ollie"), 0));
    const were = Object.fromEntries(["shoe1", "shoe-1"].map((shoe) => [shoe, toes(shoe)]));
    for (const slug of ["pop_shove_it", "varial", "no_comply", "push", "nightmare_flip"]) for (const u of [0.75, 1]) {
      draw(stanceOf(trickFor(slug), u));
      for (const of of [theirs, bones]) expect(at(of, "shoe1").x - at(of, "shoe-1").x, `${slug} at ${u}`).toBeGreaterThan(0.25);
      for (const [shoe, was] of Object.entries(were)) expect(toes(shoe).angleTo(was), `${slug} at ${u}, ${shoe}`).toBeLessThan(0.3);
    }
  });

  // Regression (the owner's watcher, 2026-12-23): on a phone her head left the picture for 300 ms of an Ollie Flip.
  it("goes up no further than there is room for her head over her, and as high as ever where there is", () => {
    const { theirs, draw, at } = her(), room = 1.44, over: string[] = [];
    draw(ROLL);
    // Rolling, the top of her hair is 1.07 of her heights over her place, as a phone's page draws her.
    const rests = at(theirs, "crown").y;
    for (const slug of Object.keys(POOL)) for (let u = 0; u <= 1; u += 0.05) {
      const trick = trickFor(slug);
      if (trick.act !== "trick" || trick.grind !== null) continue;
      expect(under(trick, 2.08), slug).toEqual(trick);
      draw(stanceOf(under(trick, room), u));
      const up = 1.07 + at(theirs, "crown").y - rests;
      if (up > room + 0.02) over.push(`${slug} at ${u.toFixed(2)}: ${up.toFixed(2)}`);
    }
    expect(over).toEqual([]);
  });

  // Regression (the owner's watcher, 2026-12-23): off whom she had struck she was down in the air beside him, sparks and all.
  it("throws up what lies on the ground only once she is down on it", () => {
    const early = [...Object.keys(POOL), "falls/folds", "falls/back", "falls/under", "falls/thrown", slam(false, 0.2), slam(false, 1), slam(true, 1)].flatMap((slug) => {
      const at = Array.from({ length: 101 }, (_, i) => stanceOf(trickFor(slug), i / 100)), first = at.findIndex((s) => s.thud > 0);
      return first < 0 || at[first]!.at[1] < 4 ? [] : [`${slug} at ${first}: ${at[first]!.at[1].toFixed(1)} up`];
    });
    expect(early).toEqual([]);
  });

  it("rides lower with her head down and a hand at her ribs while hardly anything is left of her", () => {
    const { bones, draw, at } = her();
    draw(ROLL);
    const crown = at(bones, "crown").y, reaches = at(bones, "fist-1").distanceTo(at(bones, "body"));
    draw(worn(0, 1));
    expect(crown - at(bones, "crown").y).toBeGreaterThan(0.05);
    expect(at(bones, "fist-1").distanceTo(at(bones, "body"))).toBeLessThan(0.75 * reaches);
    expect(worn(0, 1).look).toBeLessThan(0);
  });

  it("comes in with a push, leans into the way, and stands as ever a moment after she is there", () => {
    const { bones, draw, at } = her(), leans = (ms: number): number => { draw(comesIn(ms, 700) ?? ROLL); return at(bones, "crown").x - at(bones, "hips").x; };
    const rolls = leans(5000);
    expect(comesIn(100, 700)!.kicks).not.toBeNull();
    expect(leans(300)).toBeGreaterThan(rolls);
    expect(leans(760)).toBeLessThan(rolls);
    expect(comesIn(1100, 700)).toBeNull();
  });

  it("goes from picture to picture as the drawn one does: no hand, foot or head of hers jumps", () => {
    const { theirs, bones, draw, at } = her(), jumps: string[] = [], joints = ["fist1", "fist-1", "shoe1", "shoe-1", "crown"];
    for (const slug of ["ollie", "pop_shove_it", "roast_beef", "kick_out", "casper", "stalefish", "guards/900", "ride_on"]) {
      const trick = trickFor(slug), last = Math.round((trick.ms * 60) / 1000);
      let was: readonly T.Vector3[] = [];
      for (let i = 0; i <= last; i++) {
        draw(stanceOf(trick, i / last), i === 0 ? 5 : 1 / 60);
        const now = [theirs, bones].flatMap((of) => joints.map((j) => at(of, j)));
        const [drawn, hers] = [0, joints.length].map((from) => joints.map((_, k) => (was.length === 0 ? 0 : now[from + k]!.distanceTo(was[from + k]!)))) as [number[], number[]];
        joints.forEach((j, k) => void (hers[k]! > drawn[k]! + 0.15 && jumps.push(`${slug} ${i}/${last} ${j} goes ${hers[k]!.toFixed(2)}, drawn ${drawn[k]!.toFixed(2)}`)));
        was = now;
      }
    }
    expect(jumps).toEqual([]);
  });

  it("has on her what each god has changed, over the body she stands in, and her fingers a joint longer in black", () => {
    const { root, bones, draw } = her();
    given(root, KINDS);
    draw(stanceOf(trickFor("indy"), 0.5));
    const changed = new Map<string, T.Object3D[]>();
    root.traverse((node) => void (node.name.startsWith("change:") && node.parent instanceof T.Bone && changed.set(node.name, [...(changed.get(node.name) ?? []), node.parent])));
    expect(Object.fromEntries([...changed].map(([name, on]) => [name, [...new Set(on.map((b) => b.name))].sort()]))).toEqual({ "change:flip": ["crown"], "change:hands": ["fist-1", "fist1"] });
    const skins: T.SkinnedMesh[] = [];
    root.traverse((node) => void (node instanceof T.SkinnedMesh && skins.push(node)));
    const black = skins.find((s) => s.name === "change:hands")!, hers = skins.find((s) => !s.name.startsWith("change:"))!;
    const reach = (skin: T.SkinnedMesh, finger: string): number => {
      const from = bones.get(finger)!.getWorldPosition(new T.Vector3()), p = new T.Vector3();
      return Math.max(...Array.from({ length: skin.geometry.getAttribute("position").count }, (_, i) => (holderOf(skin, i) === finger ? cornerOf(skin, i, p).distanceTo(from) : 0)));
    };
    for (const finger of ["curl0b1", "curl1b1", "thumbb1", "curl0b-1", "curl1b-1", "thumbb-1"]) expect(reach(black, finger) / reach(hers, finger), finger).toBeGreaterThan(1.15);
    // The cracks lie on the cloth of one arm, from the back of its hand to its shoulder, and the stone on that of the other's elbow and of the knee under it.
    const heldBy = (name: string): string[] => [...new Set(skins.filter((s) => s.name === name).flatMap((s) => Array.from({ length: s.geometry.getAttribute("position").count }, (_, i) => holderOf(s, i))))].filter((bone) => bone !== "body").sort();
    expect(heldBy("change:spin")).toEqual(["fist-1", "fore-1", "sleeve-1"]);
    expect(heldBy("change:grind")).toEqual(["fore1", "leg1", "shin1", "sleeve1"]);
    const p = new T.Vector3(), q = new T.Vector3(), unit = 1 / 94;
    for (const [name, limb, over] of [["change:spin", /^(fist|fore|sleeve)-1$/, 0.4], ["change:grind", /^(fore|sleeve|leg|shin)1$/, 0.8]] as const) {
      const cloth = Array.from({ length: hers.geometry.getAttribute("position").count }, (_, i) => i).filter((i) => limb.test(holderOf(hers, i))).map((i) => cornerOf(hers, i, new T.Vector3()));
      for (const piece of skins.filter((s) => s.name === name)) for (let i = 0; i < piece.geometry.getAttribute("position").count; i += 40) if (holderOf(piece, i) !== "body") expect(Math.min(...cloth.map((c) => q.copy(c).distanceTo(cornerOf(piece, i, p)))), name).toBeLessThan(over * unit);
    }
  });

  // Regression (24 December 2026): the stone asked her cloth how it is drawn when it was drawn itself. A picture's light had been laid on
  // both by then, so the stone had it twice, and the card drew none of it.
  it("has the light of a picture once in the stone, though it is laid on her cloth as well", () => {
    const cloth = new T.MeshStandardMaterial(), stone = stoneOf(cloth), lit = "// lit";
    for (const surface of [cloth, stone]) {
      const before = surface.onBeforeCompile.bind(surface);
      surface.onBeforeCompile = (shader, renderer) => {
        before(shader, renderer);
        shader.fragmentShader += lit;
      };
    }
    const shader = { uniforms: {}, vertexShader: "", fragmentShader: "" };
    stone.onBeforeCompile(shader as never, null as never);
    expect(shader.fragmentShader.split(lit).length - 1).toBe(1);
  });

  // The owner's side, 24 December 2026 (ADDENDUM-424): a cut lengthwise on an arm reads as somebody who has hurt herself.
  it("has no change of any god on her that is one long line the way a limb goes: cracks, none of them longer that way than a third of her forearm", () => {
    const { root, bones } = her(), { data, width: w, height: h } = crackNet().image as { data: Uint8Array; width: number; height: number };
    given(root, KINDS);
    // Every line on her is the net's: whatever else a god has put on her is no longer that way than it is broad, or one of her own fingers.
    const lined: string[] = [];
    root.traverse((node) => {
      if (!(node instanceof T.Mesh)) return;
      for (let on: T.Object3D | null = node; on; on = on.parent) if (on.name.startsWith("change:")) {
        const drawn = { uniforms: { ...(node.material as Partial<T.ShaderMaterial>).uniforms } as Record<string, unknown>, vertexShader: "", fragmentShader: "" };
        (node.material as T.Material).onBeforeCompile(drawn as never, null as never);
        if (drawn.uniforms["net"]) lined.push(on.name);
        else if (on.name !== "change:hands") {
          node.geometry.computeBoundingBox();
          const size = node.geometry.boundingBox!.getSize(new T.Vector3()).multiply(node.scale);
          expect(size.y / Math.max(size.x, size.z), on.name).toBeLessThan(1.5);
        }
        return;
      }
    });
    expect([...new Set(lined)].sort()).toEqual(["change:grind", "change:spin"]);
    // How far a crack can be followed along the limb without turning more than a quarter of the way from it to straight across.
    const far = new Uint16Array(w * h), open = (x: number, y: number): boolean => data[2 * (y * w + (((x % w) + w) % w))]! < OPEN;
    let longest = 0;
    for (let y = 2; y < h; y++) for (let x = 0; x < w; x++) if (open(x, y) && open(x, y - 1)) longest = Math.max(longest, (far[y * w + x] = 2 + Math.max(...[-1, 0, 1].map((d) => far[(y - 2) * w + ((x + d + w) % w)]!))));
    const forearm = 94 * bones.get("fore-1")!.getWorldPosition(new T.Vector3()).distanceTo(bones.get("fist-1")!.getWorldPosition(new T.Vector3()));
    expect(longest / FINE, "a crack there is").toBeGreaterThan(1);
    expect(longest / FINE / STONE, "along the limb, in the stone, where they are largest").toBeLessThan(forearm / 3);
  });
});
