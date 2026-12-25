// SCP-106 gone into the wall (in-wall.tsx; 2026-12-23). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/in-wall.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { AT_HOME, InWall, bodyAt, chestStyle, goneSaid, isGone } from "../in-wall.tsx";
import { thingFigure } from "../shape.tsx";
import type { InPool } from "../skin/in-pool.ts";

const HOME = 1168, TALL = 280;
const said = (x: number) => ({ id: "e1", pose: "idle", x, y: 512, skew: 0, rotation: 0, rise: 0, flash: false, alpha: 1, box: null });
/** Where his body has him in his pool as a turn ends: down with the card he takes, over to him under the floor, up there, down again, and home. */
const TURN: readonly InPool[] = [[0, 0], [0, 0.4], [0, 1], [-1.2, 0.93], [-2.4, 0.93], [-2.4, 0.28], [-2.4, 0.1], [-2.4, 0.9], [-1, 0.93], [0, 0.93], [0, 0.4], [0, 0]].map(([across, sunk]) => ({ across: across!, down: sunk!, sunk: sunk! }));

// Regression (filmed 2026-12-23, and again 2026-12-25 on his new body): the cards in his chest hung in the air over nobody
// while he was at the Beast, and his plate and his next move stood there with them.
it("nothing of his stands where he is not, from the end of a turn until he is home", () => {
  for (const pool of TURN) {
    const at = bodyAt(said(HOME), pool, HOME, TALL), s = chestStyle(at, TALL), shown = s.opacity === "" ? 1 : Number(s.opacity);
    // The hole is in him, wherever he has come up, or it is not seen.
    if (shown > 0) expect(s.translate === "" ? 0 : parseFloat(s.translate), `${pool.across}, ${pool.sunk}`).toBeCloseTo(pool.across * TALL, 0);
    if (pool.sunk > 0.8) expect(shown, `${pool.across}, ${pool.sunk}`).toBe(0);
  }
  expect(TURN.map((pool) => (isGone(pool) ? "gone" : "here")).join(" ")).toBe("here here here gone gone gone gone gone gone here here here");
  expect(bodyAt(said(HOME), TURN.at(-1)!, HOME, TALL)).toBe(AT_HOME);
});

it("is in no wall as he walks into the cage, or as a blow knocks him", () => {
  for (const x of [900, 700, 480]) expect([isGone({ across: 0, down: 0, sunk: 0 }), bodyAt(said(x), { across: 0, down: 0, sunk: 0 }, HOME, TALL).deep]).toEqual([false, 0]);
});

it("leaves a sign where he went in: his plate is gone, and what he does stands over it", () => {
  const of = thingFigure(1), box = { x: 1000, y: 200, w: 200, h: TALL };
  const html = renderToStaticMarkup(createElement(InWall, { who: "SCP-106", figure: of, box, head: { y: 190 }, u: 1 }));
  expect(html).toContain(`data-in-wall="${of}"`);
  expect(html).toContain(goneSaid("SCP-106"));
  expect(html).toContain(`[data-plate-of=${of}]{opacity:0!important}`);
  // Down from over his head to just over the rot, and never into it.
  const lower = Number(new RegExp(`\\[data-intent-of=${of}\\]\\{translate:0 ([\\d.]+)px`).exec(html)![1]);
  const top = Number(/;top:([\d.]+)px/.exec(html)![1]);
  expect(190 + lower).toBeLessThan(top);
  expect(top).toBeGreaterThan(box.y);
  expect(top).toBeLessThan(box.y + box.h);
});
