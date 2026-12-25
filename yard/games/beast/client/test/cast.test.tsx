// The 3D cast, a figure for everyone (beast cast-3d, 2026-12-20). Regression: the 3D cast built every key it had no
// figure for as the Counting Man, so in Act 1 SCP-650 and the acts' other new things, and in Acts 2 and 3
// nearly every thing (the rats, the dogs, the watchtower's, the gate's), stood as one shared stand-in, the Act 1 boss's
// own look; the Director stood on the Hall Monitor's rig. Every content enemy and the front gate's Porter now stands as
// a figure of its own: the stand-in is chosen for none, and no two of them share a rig. And the gate's caption named the
// Porter "standing in the open gate" while the stage showed nobody there but SCP-3125's pale oval: he stands in the
// gateway now, in the picture and not in the fight. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/cast.test.tsx

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { caseId } from "../../../../packages/core/src/index.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { RISEN } from "../../content/act3/index.ts";
import { game } from "../../content/index.ts";
import { firstOf } from "../../content/units.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { SCENE_ART, look } from "../art.tsx";
import { DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import { figureOf, makeCast } from "../skin/cast.ts";
import { framedOf, layoutFrom, sceneAsideOf, sizeOf } from "../table.tsx";
import { HERO, thingFigure } from "../shape.tsx";
import { cast, inFight } from "../skin/theatre.tsx";

/** Not the Doorman where he comes back as he was: he is one figure. */
const ENEMIES = Object.keys(game.content.enemies).filter((id) => id !== RISEN.chains && id !== RISEN.fire);

/** The Scenes that act (a pattern of their own), by name: none since A4 r3 (LN696: the Doorman is fought at the gate). */
const SCENES = [...new Set(Object.values(game.content.cases).flatMap((c) => (c.scene?.pattern ? [c.scene.name] : [])))];

/** Who stands on the 3D stage: every content enemy by its art key, and every Scene that acts by its figure. */
const WHO: readonly (readonly [string, string])[] = [
  // One who is met in two acts has the figure of the first (content/units.ts `firstOf`).
  ...ENEMIES.filter((e) => firstOf(e) === e).map((e) => [e, look.figureArt(e)] as const),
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
  // A4 r3's seventeen new foes (LN710) stood as the stand-in, a grey egg, until each was drawn (2026-12-21, ADDENDUM-40).
  it("knows every content enemy as a figure of its own, and none as the stand-in", () => {
    expect(SCENES).toEqual([]);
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

  // A4 r3 (2026-12-21, LN696): the Porter stood in the gateway as the front gate's Scene, in the picture and not in the
  // fight (the cast-3d looker's regression, 2026-12-20). The Doorman, in his place, is fought there: no room stands a
  // Scene aside now, so nothing stands over a thing's place.
  // One still to come stands dark, and the stage's light reaches a figure only through its materials' colours. What the
  // kit's coat shone by itself was added past them, so the guard behind the first one stood there in his own colours.
  it("shines nothing past the light a figure stands in", () => {
    const past: string[] = [];
    for (const [who, key] of [["him", HERO] as const, ...WHO])
      cast(key).root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        for (const m of [o.material].flat() as THREE.Material[]) {
          if (!(m instanceof THREE.MeshStandardMaterial)) continue;
          const shader = { uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
          m.onBeforeCompile(shader as unknown as Parameters<typeof m.onBeforeCompile>[0], null as never);
          // What is added before all of it is taken by the colour goes dark with the rest (SCP-1471's streaks).
          for (const [line] of shader.fragmentShader.split("outgoingLight *= diffuse;").at(-1)!.matchAll(/outgoingLight \+=.*/g)) if (!/\bdiffuse\b/.test(line)) past.push(`${who}: ${line}`);
        }
      });
    expect([...new Set(past)]).toEqual([]);
  });

  // Regression (2026-12-24): the kit's gloss was given a number called as the drag in the Grey Man's face was, on that same gloss.
  // The browser made no picture of a shader that says one name twice, and the page does not ask after it: he stood without his head.
  it("says no name twice in the shader of any figure", () => {
    const twice: string[] = [];
    for (const [who, key] of [["him", HERO] as const, ...WHO])
      cast(key).root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        for (const m of [o.material].flat() as THREE.Material[]) {
          const from = m instanceof THREE.ShaderMaterial ? m : m instanceof THREE.MeshBasicMaterial ? THREE.ShaderLib.basic : THREE.ShaderLib.standard;
          const shader = { uniforms: {}, vertexShader: from.vertexShader, fragmentShader: from.fragmentShader };
          m.onBeforeCompile(shader as unknown as Parameters<typeof m.onBeforeCompile>[0], null as never);
          for (const part of ["vertexShader", "fragmentShader"] as const) {
            const names = shader[part].split(";").flatMap((says) => /(?:^|\n)\s*(?:uniform|varying|attribute)\s+\w+\s+([^;]+)$/.exec(says)?.[1]!.split(",").map((n) => n.trim()) ?? []);
            for (const n of new Set(names)) if (names.indexOf(n) !== names.lastIndexOf(n)) twice.push(`${who}: ${n} in its ${part}`);
          }
        }
      });
    expect([...new Set(twice)]).toEqual([]);
  });

  it("stands no Scene aside in any room", () => {
    expect(Object.keys(game.content.cases).filter((c) => sceneAsideOf(game, c) !== null)).toEqual([]);
  });
});

describe("the Beast in a fight", () => {
  // Regression (seen on the pages, 2026-12-22): a rig stands centred on its whole width, and his is half as wide again as
  // he is tall, so in every fight the hand he waves with was cut off by the window's left edge.
  it("keeps the hand he waves with inside the window at every size of the grid", () => {
    /** The share of its height the stage draws a figure at (`size` in packages/shell/src/cinema/stage.tsx). */
    const DRAWN = 0.92;
    const him = inFight(HERO);
    let left = 0;
    for (let t = 0; t <= 6; t += 0.25) {
      him.animate(t, 0, 0);
      left = Math.min(left, new THREE.Box3().setFromObject(him.root, true).min.x);
    }
    const deck = STARTER.map((k) => ({ card: kindId(k), upgraded: false }));
    const o = engine.observe(encounterState(game, { caseId: caseId("beast_boss"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 1));
    const past = SIZE_GRID.map(([w, h]) => {
      const box = boxFor({ w, h });
      if (!box.ok) throw new Error(`no box at ${w} by ${h}`);
      const l = layoutFrom({ box: box.box, framed: framedOf(DRESS, box.box), roster: [1], sizes: new Map(), stands: new Map(), fallen: [] });
      const at = l.stands.get(HERO)!;
      return { size: `${w} by ${h}`, px: Math.round(l.stage.x - (at.feet.x + left * at.height * DRAWN)) };
    });
    expect(past.filter((p) => p.px > 0)).toEqual([]);
  });
});

describe("the Beast and what stands still while he looks at it", () => {
  it("has his head on it without a blink for as long, and off it for a moment once he looks elsewhere", () => {
    const him = makeCast("hero");
    const head = (): THREE.Object3D => him.root.getObjectByName("head")!;
    /** The joint of his two whites, which holds that of his pupils. */
    const eyes = head().children.find((x) => x.position.z === 21 && x.children.some((y) => y.type === "Group"))!;
    /** How far round to it his face is, in the room, and how far open his eyes are, over a stretch of time. */
    const over = (from: number, to: number) => {
      const seen: { readonly turned: number; readonly open: number }[] = [];
      for (let t = from; t < to; t += 1 / 60) {
        him.animate(t, 0, 0);
        him.root.updateMatrixWorld(true);
        const facing = new THREE.Vector3(0, 0, 1).applyQuaternion(head().getWorldQuaternion(new THREE.Quaternion()));
        seen.push({ turned: Math.atan2(facing.x, facing.z), open: eyes.scale.y });
      }
      return seen;
    };
    const plain = over(1, 9);
    expect(Math.min(...plain.map((x) => x.open)), "he blinks").toBeLessThan(0.3);
    him.watches!(true);
    over(9, 10);
    const on = over(10, 18);
    expect(Math.min(...on.map((x) => x.turned))).toBeGreaterThan(Math.max(...plain.map((x) => x.turned)) + 0.3);
    expect(Math.max(...on.map((x) => x.turned)) - Math.min(...on.map((x) => x.turned))).toBeLessThan(0.15);
    expect(Math.min(...on.map((x) => x.open)), "no blink").toBeGreaterThan(0.9);
    him.watches!(false);
    const off = over(18, 19.2);
    expect(Math.min(...off.map((x) => x.turned))).toBeLessThan(Math.min(...plain.map((x) => x.turned)) - 0.3);
    over(19.2, 20);
    expect(Math.min(...over(20, 24).map((x) => x.turned))).toBeGreaterThan(Math.min(...plain.map((x) => x.turned)) - 0.05);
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
    // Two pieces of scrap abreast of it leave it less room than its height asks for (client/art.tsx `HEIGHTS`): no lower than a man's shoulder.
    for (const t of room("beast_a3_floodlights").filter((x) => x.enemy === "beast_a3_truck")) expect(t.tall).toBeGreaterThan(0.85 * hallMoths);
    const firstOut = room("beast_a3_first_out");
    const bottom = firstOut.find((t) => t.enemy === "beast_a3_runner")!;
    // The truck behind it is longer, with its trailer, and no higher.
    for (const t of firstOut.filter((x) => x !== bottom)) expect(bottom.tall, t.enemy).toBeGreaterThanOrEqual(t.tall);
    // Three as low as an alligator is, and still seen.
    expect(room("beast_a3_storm_drains").find((t) => t.enemy === "beast_a3_gator")!.tall).toBeGreaterThanOrEqual(0.2);
    const fence = room("beast_a3_fence");
    for (const t of fence.filter((x) => x.enemy === "beast_a3_fence_walker")) expect(t.tall).toBeGreaterThanOrEqual(0.85);
  });

  it("keeps the things that stand three to a room inside their own room in every pose", () => {
    // Not the Field Medic, whose line goes out over the row to whoever is on it.
    for (const enemy of ["beast_a3_big_moth"]) {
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
      expect(past, enemy).toBeLessThanOrEqual(0.12);
    }
  });
});
