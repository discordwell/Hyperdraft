// Regressions (2026-12-24, landings that had three parts at work): on a desk the lowest of them lay over Scuff's eyes; on a
// phone they lay over all of her, and the uppermost was cut off by the page's top.
import { expect, it } from "vitest";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { FORMS_LAID } from "../shape.tsx";
import { phoneLayoutOf } from "../phone/table.ts";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import client from "../index.tsx";
import { popAt, popsAt } from "../pops.tsx";
import { encounterOf, inPlayRect, layoutFor, stylesFoot } from "../table.tsx";

it("on a desk the parts at work stand clear of her face", () => {
  const hero = { feet: { x: 285, y: 410 }, height: 172 };
  expect(popsAt(hero).y + 44).toBeLessThanOrEqual(hero.feet.y - hero.height);
});

it("on a phone they stand beside her, all of them on the page and over the kerb", () => {
  const b = boxOf({ w: 844, h: 390 }, FORMS_LAID);
  if (!b.ok) throw new Error("no box");
  const l = phoneLayoutOf(b.box, [1, 2].map((uid) => ({ uid, enemy: "trooper" })));
  const at = popsAt(l.hero, true), { x, y } = at;
  expect(x).toBeGreaterThan(l.hero.feet.x + l.hero.height * 0.5);
  expect(popAt(at, 2, true).y).toBeGreaterThanOrEqual(l.stage.y);
  expect(y + 28).toBeLessThanOrEqual(l.kerb.y);
});

// Regression (2026-12-24, somebody's whole evening): with three parts at work the topmost lay behind the Styles in play, its
// name cut through; and where the Styles take a second row, nothing knew of it.
it("on a desk they stand clear of the Styles in play, one row of them or two, and of the first foe", () => {
  const styles = ["Whiplash Claim+", "Rot", "Stunt Double", "No Pads", "Deja Vu", "Gravel Rash+", "It's All a Ledge"].map((name, uid) => ({ uid, id: name, title: name, upgraded: false }) as never as CardFace);
  for (const [w, h] of [[1728, 934], [1440, 900], [1366, 768], [1024, 768]] as const) for (const n of [0, 5, 7]) {
    const b = boxOf({ w, h }, FORMS_LAID);
    if (!b.ok) throw new Error("no box");
    const l = layoutFor(b.box, encounterOf(client.engine.observe(fightOf(game, fight("a1-walker"), STARTER)))!), foot = stylesFoot(inPlayRect(l, b.box, false, 72 * l.u), styles.slice(0, n));
    const at = popsAt(l.hero, false, 0, foot), all = [0, 1, 2].map((row) => popAt(at, row));
    for (const p of all) {
      expect(p.y, `${n} Styles at ${w}`).toBeGreaterThanOrEqual(foot);
      expect(p.x + p.w, `${n} Styles at ${w}`).toBeLessThanOrEqual(Math.min(...l.foes.map((f) => f.feet.x)));
    }
    expect(new Set(all.map((p) => `${p.x},${p.y}`)).size).toBe(3);
  }
});
