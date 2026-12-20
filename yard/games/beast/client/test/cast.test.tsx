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
import { game } from "../../content/index.ts";
import { BOSSES_LATER } from "../acts.ts";
import { SCENE_ART, look } from "../art.tsx";
import { figureOf } from "../skin/cast.ts";
import { sceneFigureOf } from "../table.tsx";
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

  it("stands the gate's Porter in its gateway, at the back and in no fight, and no Scene in any other room", () => {
    const stage = { x: 0, y: 40, w: 1200, h: 520 };
    const hero = { feet: { x: 220, y: 500 }, height: 330 };
    const porter = sceneFigureOf(game, BOSSES_LATER.cases.gate, stage, hero);
    expect(porter).toMatchObject({ art: SCENE_ART["The Porter"], kind: "bystander", faces: "left" });
    expect(porter!.feet.y).toBeLessThan(hero.feet.y - stage.y);
    expect(porter!.height).toBeLessThan(hero.height);
    const others = Object.keys(game.content.cases).filter((c) => c !== BOSSES_LATER.cases.gate && sceneFigureOf(game, c, stage, hero) !== null);
    expect(others).toEqual([]);
  });
});
