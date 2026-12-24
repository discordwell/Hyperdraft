// What stands on the kerb's stone in a fight: each thing whole on its own stone, and nothing over a number of health, at the
// sizes the page is looked at in. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/stone.test.tsx

import { describe, expect, it } from "vitest";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { designBox } from "../../../../packages/shell/src/app/box.ts";
import { FORMS } from "../../../../packages/shell/src/theme/css.ts";
import { game } from "../../content/index.ts";
import { FOES } from "../../content/keys.ts";
import { foeFigures } from "../kerb-fight.tsx";
import { landTop, phoneLayoutOf } from "../phone/table.ts";
import type { FightPlace } from "../shape.tsx";
import { SET } from "../shape.tsx";
import { LINES, layoutOf } from "../table.tsx";

const SIZES = [[1728, 934], [1440, 800], [1024, 768], [844, 390], [750, 340]] as const;
const boxOf = (w: number, h: number): DesignBox => {
  const form = w < 1000 ? "phone" : "desk";
  return designBox({ w, h }, FORMS[form]);
};
const foesOf = (kind: string): string[] => (Object.entries(FOES) as [string, { readonly kind: string }][]).filter(([id, f]) => f.kind === kind && id in game.content.enemies).map(([id]) => id);
const plain = foesOf("plain"), boss = foesOf("boss")[0]!;
const FIGHTS = [[plain[0]!], [plain[0]!, plain[0]!], [plain[0]!, plain[1]!, boss], [plain[0]!, plain[1]!, plain[2]!, plain[3]!], ["velvet", "rails_bailiff", "bailiff_hands"], ["velvet", "rails_bailiff", "rails_bailiff", "bailiff_hands", "bailiff_grind"]].map((x) => x.map((enemy, i) => ({ uid: i + 1, enemy })));
/** How wide a figure of a sprayed number is, of its size, at the most. */
const FIGURE = 0.42;

describe("the kerb's stone in a fight", () => {
  for (const [w, h] of SIZES)
    it(`has no number on a joint, and nothing over one of theirs, at ${w} by ${h}`, () => {
      const box = boxOf(w, h), phone = box.form === "phone";
      for (const place of Object.keys(SET) as FightPlace[])
        for (const foes of FIGHTS) {
          const l = (phone ? phoneLayoutOf : layoutOf)(box, foes, place), at = `${foes.map((f) => f.enemy).join(", ")} at ${place}`, first = l.kerb.joints[0]!;
          // Hers end before the first joint: her health and its plasters, and her line with its total.
          expect(l.hero.plate.x + l.hero.plate.w, at).toBeLessThanOrEqual(first + 0.5);
          if (l.line.on === "stone") expect(l.line.x + l.line.w, at).toBeLessThanOrEqual(first - 6 * l.u);
          else expect(l.line.y + l.line.h, at).toBeLessThanOrEqual(l.kerb.y + l.kerb.iron);
          // Each of theirs has his whole number, four figures of it and some of his bar, between two joints.
          const columns = l.foes.map((f) => f.plate).sort((a, b) => a.x - b.x), joints = [...l.kerb.joints, box.size.w + 1];
          columns.forEach((c, i) => {
            expect(c.x, `${at}: ${i}`).toBeGreaterThanOrEqual(joints[i]!);
            expect(c.x + c.w, `${at}: ${i}`).toBeLessThanOrEqual(joints[i + 1]! + 0.5);
            expect(4 * FIGURE * foeFigures(l.u, c.w, phone), `${at}: ${i}`).toBeLessThanOrEqual(c.w);
            // His landing hangs under his number's foot.
            expect(phone ? landTop(l) : LINES.land * l.u, at).toBeGreaterThanOrEqual(c.y + c.h - 1);
          });
        }
    });
});
