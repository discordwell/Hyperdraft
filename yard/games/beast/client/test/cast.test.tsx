// The 3D cast, a figure for everyone (beast cast-3d, 2026-12-20). Regression: the 3D cast built every key it had no
// figure for as the Counting Man, so in Act 1 the Thing in the Wall and the acts' other new things, and in Acts 2 and 3
// nearly every thing (the rats, the dogs, the watchtower's, the gate's), stood as one shared stand-in, the Act 1 boss's
// own look; the Director stood on the Hall Monitor's rig. Every content enemy and the front gate's Porter now stands as
// a figure of its own: the stand-in is chosen for none, and no two of them share a rig. And the gate's caption named the
// Porter "standing in the open gate" while the stage showed nobody there but SCP-3125's pale oval: he stands in the
// gateway now, in the picture and not in the fight. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/cast.test.tsx

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { BOSSES_LATER } from "../acts.ts";
import { SCENE_ART, look } from "../art.tsx";
import { figureOf } from "../skin/cast.ts";
import { INTENT_REACH, layoutFrom, sceneAsideOf, sizeOf } from "../table.tsx";
import { HERO, SCENE_FIGURE, thingFigure } from "../shape.tsx";
import { cast } from "../skin/theatre.tsx";

const ENEMIES = Object.keys(game.content.enemies);

/** The Scenes that act (a pattern of their own), by name: the front gate's Porter. */
const SCENES = [...new Set(Object.values(game.content.cases).flatMap((c) => (c.scene?.pattern ? [c.scene.name] : [])))];

/** Who stands on the 3D stage: every content enemy by its art key, and every Scene that acts by its figure. */
const WHO: readonly (readonly [string, string])[] = [
  ...ENEMIES.map((e) => [e, look.figureArt(e)] as const),
  ...SCENES.map((name) => [`scene: ${name}`, SCENE_ART[name] ?? ""] as const),
];

/** A rig's make, as the stage builds it: how many vertices it has and how wide and deep it stands for its height. */
function makeOf(key: string): string {
  const root = cast(key).root;
  let vertices = 0;
  root.traverse((o) => void (o instanceof THREE.Mesh && (vertices += (o.geometry as THREE.BufferGeometry).getAttribute("position").count)));
  const size = new THREE.Box3().setFromObject(root, true).getSize(new THREE.Vector3());
  return `${vertices} ${(size.x / size.y).toFixed(3)} ${(size.z / size.y).toFixed(3)}`;
}

describe("the 3D cast", () => {
  it("knows every content enemy and the gate's Porter as a figure of its own, and none as the stand-in", () => {
    expect(SCENES).toEqual(["The Porter"]);
    expect(WHO.filter(([, key]) => figureOf(key) === null).map(([who]) => who)).toEqual([]);
    const shared = WHO.filter(([who, key]) => WHO.some(([other, k]) => other !== who && figureOf(k) === figureOf(key)));
    expect(shared.map(([who, key]) => `${who} as ${figureOf(key)}`)).toEqual([]);
  });

  it("builds each its own rig, unlike the stand-in's and unlike every other's", () => {
    const standIn = makeOf("enemy/nobody_known");
    const makes = WHO.map(([who, key]) => [who, makeOf(key)] as const);
    expect(makes.filter(([, m]) => m === standIn).map(([who]) => who)).toEqual([]);
    expect(makes.filter(([who, m]) => makes.some(([other, n]) => other !== who && n === m)).map(([who]) => who)).toEqual([]);
  });

  // Regression (the cast-3d looker, 2026-12-20): the Porter stood exactly on SCP-3125's place, over its plate and under
  // its intent chip, in front of its oval, so the boss's numbers read as his and a blow on it popped at his feet.
  it("stands the gate's Porter at the back in a room of his own, clear of every thing's place, and no Scene in any other room", () => {
    const gate = BOSSES_LATER.cases.gate;
    const aside = sceneAsideOf(game, gate);
    expect(aside).toMatchObject({ art: SCENE_ART["The Porter"] });
    const things = game.content.cases[gate]!.enemies.map((x) => x.enemy as string);
    const sizes = new Map(things.map((e, k) => [k + 1, sizeOf(e)] as const));
    for (const [w, h] of [[1024, 768], [1440, 900], [1920, 1080]] as const) {
      const at = `${w}x${h}`;
      const l = layoutFrom({ box: { size: { w, h } }, framed: null, roster: things.map((_, k) => k + 1), sizes, stands: new Map(), fallen: [], aside });
      const porter = l.stands.get(SCENE_FIGURE)!;
      const hero = l.stands.get(HERO)!;
      expect(porter.feet.y, at).toBeLessThan(hero.feet.y);
      expect(porter.height, at).toBeLessThan(hero.height);
      // In the gateway, the middle of the stage, where the 3D Site's gate stands (skin/world.ts).
      expect(Math.abs(porter.feet.x - (l.stage.x + l.stage.w / 2)), at).toBeLessThan(l.stage.w * 0.12);
      const half = Math.max(0.3, aside!.reach) * porter.height;
      for (const t of l.things) {
        const s = l.stands.get(t.figure)!;
        // Its place: its box, and its intent's chips over it.
        const from = Math.min(t.box.x, s.feet.x - INTENT_REACH), to = Math.max(t.box.x + t.box.w, s.feet.x + INTENT_REACH);
        expect(porter.feet.x + half <= from + 0.5 || porter.feet.x - half >= to - 0.5, `${at}: clear of ${t.figure}`).toBe(true);
      }
    }
    const others = Object.keys(game.content.cases).filter((c) => c !== gate && sceneAsideOf(game, c) !== null);
    expect(others).toEqual([]);
  });
});

// Regression (the cast-3d looker, 2026-12-20): Act 3's things stood far under their sizes in their rooms, the widest ones
// shrinking the rest. The Thing from the Bottom, the biggest and oldest thing, stood the smallest in its room (0.27 of
// the Beast); the moths "as big as cars" under Act 1's dog-sized Hall Moths; the Tall Thing, "as tall as the floodlight
// poles", and the Thing up the Flagpole at 0.72 of the Beast; the stilt things that step over the fence under the kennel
// dog beside them. And three Storm Drain Arms crossed into each other's places: a figure reached past its own room.
describe("Act 3's things in their rooms", () => {
  /** Each thing of a case's room at 1440 by 900: its height and its width beside the Beast's height. */
  function room(caseId: string): readonly { readonly enemy: string; readonly tall: number; readonly area: number }[] {
    const things = game.content.cases[caseId as CaseId]!.enemies.map((x) => x.enemy as string);
    const sizes = new Map(things.map((e, k) => [k + 1, sizeOf(e)] as const));
    const l = layoutFrom({ box: { size: { w: 1440, h: 900 } }, framed: null, roster: things.map((_, k) => k + 1), sizes, stands: new Map(), fallen: [], aside: sceneAsideOf(game, caseId) });
    const hero = l.stands.get(HERO)!.height;
    return things.map((enemy, k) => {
      const tall = l.stands.get(thingFigure(k + 1))!.height / hero;
      return { enemy, tall, area: tall * tall * 2 * sizes.get(k + 1)!.reach };
    });
  }
  const cases = Object.values(game.content.cases);
  const tallest = (rooms: readonly (readonly { readonly enemy: string; readonly tall: number }[])[], enemy: string) => Math.max(...rooms.flat().filter((t) => t.enemy === enemy).map((t) => t.tall));

  it("stands each at a size that reads beside the Beast and its neighbours", () => {
    expect(room("beast_a3_still").find((t) => t.enemy === "beast_a3_tall")!.tall).toBeGreaterThanOrEqual(1);
    expect(room("beast_a3_pole").find((t) => t.enemy === "beast_a3_pole")!.tall).toBeGreaterThanOrEqual(1);
    const hallMoths = tallest(cases.filter((c) => c.act === 1).map((c) => room(c.id as string)), "beast_moth");
    for (const id of ["beast_a3_floodlights", "beast_a3_first_out", "beast_a3_pole", "beast_a3_still"])
      for (const t of room(id).filter((x) => x.enemy === "beast_a3_big_moth")) expect(t.tall, id).toBeGreaterThan(hallMoths);
    const firstOut = room("beast_a3_first_out");
    const bottom = firstOut.find((t) => t.enemy === "beast_a3_runner")!;
    for (const t of firstOut.filter((x) => x !== bottom)) expect(bottom.area, t.enemy).toBeGreaterThan(t.area);
    const gate = room("beast_a3_gate");
    expect(gate.find((t) => t.enemy === "beast_a3_fence_walker")!.tall).toBeGreaterThan(gate.find((t) => t.enemy === "beast_a3_kennel_dog")!.tall);
    const fence = room("beast_a3_fence");
    expect(fence.find((t) => t.enemy === "beast_a3_crawler")!.tall).toBeGreaterThanOrEqual(0.27);
    for (const t of fence.filter((x) => x.enemy === "beast_a3_fence_walker")) expect(t.tall).toBeGreaterThanOrEqual(0.85);
  });

  it("keeps the things that stand three to a room inside their own room in every pose", () => {
    for (const enemy of ["beast_a3_storm_arm", "beast_a3_big_moth", "beast_a3_fence_walker"]) {
      const figure = cast(look.figureArt(enemy));
      const rest = new THREE.Box3().setFromObject(figure.root, true);
      const unit = rest.max.y - rest.min.y;
      let past = 0;
      for (let t = 0; t <= 6; t += 0.25)
        for (const [attack, hit] of [[0, 0], [0.5, 0], [1, 0], [0, 0.5], [0, 1]] as const) {
          figure.animate(t, attack, hit);
          const at = new THREE.Box3().setFromObject(figure.root, true);
          past = Math.max(past, (rest.min.x - at.min.x) / unit, (at.max.x - rest.max.x) / unit);
        }
      expect(past, enemy).toBeLessThanOrEqual(0.06);
    }
  });
});
