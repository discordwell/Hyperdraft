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
import { RISEN } from "../../content/act3/index.ts";
import { game } from "../../content/index.ts";
import { firstOf } from "../../content/units.ts";
import { SCENE_ART, look } from "../art.tsx";
import { figureOf } from "../skin/cast.ts";
import { HERO } from "../shape.tsx";
import { cast } from "../skin/theatre.tsx";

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

describe("the 3D cast", () => {
  // A4 r3's seventeen new foes (LN710) stood as the stand-in, a grey egg, until each was drawn (2026-12-21, ADDENDUM-40).
  it("knows every content enemy as a figure of its own, and none as the stand-in", () => {
    expect(SCENES).toEqual([]);
    expect(WHO.filter(([, key]) => figureOf(key) === null).map(([who]) => who)).toEqual([]);
    const shared = WHO.filter(([who, key]) => WHO.some(([other, k]) => other !== who && figureOf(k) === figureOf(key)));
    expect(shared.map(([who, key]) => `${who} as ${figureOf(key)}`)).toEqual([]);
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
});

