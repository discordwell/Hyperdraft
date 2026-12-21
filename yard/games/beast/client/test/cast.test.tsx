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
import { art } from "../../art/tables.ts";
import { game } from "../../content/index.ts";
import { SCENE_ART, look } from "../art.tsx";
import { figureOf } from "../skin/cast.ts";
import { layoutFrom, sceneAsideOf, sizeOf } from "../table.tsx";
import { HERO, thingFigure } from "../shape.tsx";
import { cast } from "../skin/theatre.tsx";

const ENEMIES = Object.keys(game.content.enemies);

/**
 * A4 r3 (the integrator, 2026-12-21; LN710): the new foes of this round, each with an id and its shape in words in the
 * art tables (art/tables.ts), stand as the fallback figure until the Mac builds each from that list; G1 (LN706, LN708)
 * gives each a figure of its own, and takes it off this list. Nothing else may stand as the stand-in.
 */
const AWAITING_FIGURE: readonly string[] = [
  "beast_grey", "beast_scp_173", "beast_scp_096", "beast_scp_1048", "beast_bear",
  "beast_a2_scp_914", "beast_a2_scp_049", "beast_a2_patient", "beast_a2_scp_106",
  "beast_a3_scp_079", "beast_a3_scp_035", "beast_a3_scp_682", "beast_a3_gate_two", "beast_a3_spider", "beast_a3_door", "beast_a3_terminal", "beast_a3_portal",
];
const awaits = (who: string): boolean => AWAITING_FIGURE.includes(who);

/** The Scenes that act (a pattern of their own), by name: none since A4 r3 (LN696: the Doorman is fought at the gate). */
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
  it("knows every content enemy as a figure of its own, and none as the stand-in but the new foes awaiting theirs", () => {
    expect(SCENES).toEqual([]);
    expect(WHO.filter(([who, key]) => figureOf(key) === null && !awaits(who)).map(([who]) => who)).toEqual([]);
    const own = WHO.filter(([who]) => !awaits(who));
    const shared = own.filter(([who, key]) => own.some(([other, k]) => other !== who && figureOf(k) === figureOf(key)));
    expect(shared.map(([who, key]) => `${who} as ${figureOf(key)}`)).toEqual([]);
    // Each awaiting one is a foe of the pack with its words in the art tables, for the Mac to build from (LN710).
    for (const who of AWAITING_FIGURE) {
      expect(ENEMIES, who).toContain(who);
      expect(art.cast?.[who]?.look, who).toBeTruthy();
    }
  });

  it("builds each its own rig, unlike the stand-in's and unlike every other's", () => {
    const standIn = makeOf("enemy/nobody_known");
    const makes = WHO.filter(([who]) => !awaits(who)).map(([who, key]) => [who, makeOf(key)] as const);
    expect(makes.filter(([, m]) => m === standIn).map(([who]) => who)).toEqual([]);
    expect(makes.filter(([who, m]) => makes.some(([other, n]) => other !== who && n === m)).map(([who]) => who)).toEqual([]);
  });

  // A4 r3 (2026-12-21, LN696): the Porter stood in the gateway as the front gate's Scene, in the picture and not in the
  // fight (the cast-3d looker's regression, 2026-12-20). The Doorman, in his place, is fought there: no room stands a
  // Scene aside now, so nothing stands over a thing's place.
  it("stands no Scene aside in any room", () => {
    expect(Object.keys(game.content.cases).filter((c) => sceneAsideOf(game, c) !== null)).toEqual([]);
  });
});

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
    expect(room("beast_a3_pole").find((t) => t.enemy === "beast_a3_pole")!.tall).toBeGreaterThanOrEqual(1);
    const hallMoths = tallest(cases.filter((c) => c.act === 1).map((c) => room(c.id as string)), "beast_moth");
    for (const id of ["beast_a3_floodlights", "beast_a3_first_out", "beast_a3_pole"])
      for (const t of room(id).filter((x) => x.enemy === "beast_a3_big_moth")) expect(t.tall, id).toBeGreaterThan(hallMoths);
    const firstOut = room("beast_a3_first_out");
    const bottom = firstOut.find((t) => t.enemy === "beast_a3_runner")!;
    for (const t of firstOut.filter((x) => x !== bottom)) expect(bottom.area, t.enemy).toBeGreaterThan(t.area);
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
