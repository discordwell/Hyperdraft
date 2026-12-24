// How tall the foes stand beside each other (foe-heights.ts).

import { describe, expect, it } from "vitest";
import type { CaseDef } from "../../../../packages/core/src/index.ts";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { game } from "../../content/index.ts";
import { figureAspect, look } from "../art.tsx";
import type { FightLayout } from "../table.tsx";
import { fightLayout, tallOf, weightOf } from "../table.tsx";

const boxes = [...SIZE_GRID, ...PHONE_GRID].map(([w, h]) => {
  const at = boxOf({ w, h }, ["desk", "phone"], undefined, true);
  if (!at.ok) throw new Error(`${w} by ${h}: ${at.reason}`);
  return { name: `${w} by ${h}`, box: at.box };
});

const cases = Object.values(game.content.cases) as readonly CaseDef[];
/** Who stands in a fight, wave by wave. */
const waves = (c: CaseDef): readonly (readonly string[])[] => [c.enemies, ...c.waves.map((w) => w.enemies)].map((w) => w.map((e) => e.enemy as string));

/** `foes` with room kept for as many as the fight brings, and for one who sleeps by the seam where it brings one or two. */
function stood(box: (typeof boxes)[number]["box"], c: CaseDef, foes: readonly string[], group = foes.length): FightLayout {
  const all = waves(c).flat().length;
  return fightLayout(box, foes.map((_, i) => i + 1), 0, 5, 8, { foes: foes.map((e) => figureAspect(look.figureArt(e))), heavy: foes.map((e) => weightOf(e) !== "medium"), tall: foes.map(tallOf) }, Math.max(all, Math.min(3, all + 1)), group);
}

describe("the foes beside each other", () => {
  // 2026-12-24, as asked: "A boss stands taller than any ordinary foe of its act". The Toad, the Badger and the Geode
  // stood lower than a watchman, and on a phone nearly everybody stood at one height.
  for (const { name, box } of boxes)
    it(`has every boss taller than the ordinary foes of his act at ${name}`, () => {
      for (const act of [1, 2, 3]) {
        const heights = (boss: boolean): (readonly [string, number])[] => cases.filter((c) => c.act === act).flatMap((c) => waves(c).flatMap((foes) => stood(box, c, foes).figures.slice(1).flatMap((f, i) => {
          const role = weightOf(foes[i]!);
          return role === (boss ? "boss" : "medium") ? [[foes[i]!, f.height] as const] : [];
        })));
        const tallest = heights(false).reduce((a, b) => (b[1] > a[1] ? b : a));
        for (const [who, h] of heights(true)) {
          // The Adder is a head along the ground: where the page is narrow it is as wide as its place, and lower than a man.
          if (who === "delve_adder" && box.form !== "phone" && box.size.w <= 1440) continue;
          expect(h, `${who} beside ${tallest[0]}`).toBeGreaterThan(tallest[1]);
        }
      }
    });

  it("keeps a boss as tall as he is when who sleeps by the seam comes up before him, and the two apart", () => {
    for (const { name, box } of boxes) for (const c of cases) {
      if (c.tier !== "boss" || waves(c).flat().length > 1) continue;
      const boss = waves(c)[0]![0]!, at = `${boss} at ${name}`, alone = stood(box, c, [boss]).figures[1]!, [, wolf, he] = stood(box, c, ["delve_wolf", boss]).figures;
      expect(he!.height, at).toBe(alone.height);
      expect(wolf!.plate.x + wolf!.plate.w, at).toBeLessThanOrEqual(he!.plate.x);
      if (box.form !== "phone") expect(wolf!.feet.x + (wolf!.height * figureAspect(look.figureArt("delve_wolf"))) / 2, at).toBeLessThanOrEqual(he!.feet.x - (he!.height * figureAspect(look.figureArt(boss))) / 2 + 1);
    }
  });

  it("stands a Fieldstone at the height it is built at, well under her own", () => {
    expect(tallOf("delve_pebble")).toBeCloseTo(0.72, 2);
    expect(tallOf("delve_no_such_foe")).toBeUndefined();
  });
});
