// SCP-106 gone into the wall (in-wall.tsx; 2026-12-23). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/in-wall.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { AT_HOME, CHEST, InWall, chestStyle, followed, goneSaid } from "../in-wall.tsx";
import { thingFigure } from "../shape.tsx";

const HOME = 1168, TALL = 280;
const said = (x: number, pose: string, act?: readonly [name: string, at: number]) => ({ id: "e1", pose, x, y: 512, skew: 0, rotation: 0, rise: 0, flash: false, alpha: 1, box: null, ...(act === undefined ? {} : { act: { name: act[0], at: act[1] } }) });
/** What the stage said of him, 60 ms apart, as a turn ended: down with the card he takes, over to him, and home. */
const TURN = [
  said(1168, "idle"), said(1168, "attack", ["sinks", 0.03]), said(1175, "attack", ["sinks", 0.23]), said(1168, "attack", ["sinks", 0.5]), said(1168, "attack", ["sinks", 0.7]), said(1168, "idle", ["sinks", 0.83]),
  said(1099, "attack", ["sinks", 0.9]), said(901, "attack", ["sinks", 0.97]), said(818, "attack"), said(565, "attack"), said(378, "attack"), said(443, "attack"), said(453, "idle"), said(742, "idle"), said(989, "idle"), said(1148, "idle"), said(1168, "idle"),
];

// Regression (filmed 2026-12-23): the cards in his chest hung in the air over nobody while he was in the wall, and his plate
// and his next move stood there with them.
it("nothing of his stands where he is not, from the end of a turn until he is home", () => {
  const follow = followed();
  const seen = TURN.map((x) => ({ x, ...follow(x, HOME, TALL) }));
  for (const { x, at, gone } of seen) {
    const s = chestStyle(at, TALL), shown = s.opacity === "" ? 1 : Number(s.opacity);
    // The hole is in him, or it is not seen.
    if (shown > 0) expect(HOME + (s.translate === "" ? 0 : parseFloat(s.translate)), `${x.x} ${x.pose}`).toBeCloseTo(x.x, 0);
    if (gone) expect(shown, `${x.x} ${x.pose}`).toBe(0);
  }
  // Gone from where he goes under until he is nearly home; down in his own rot he is there still.
  expect(seen.map((s) => (s.gone ? "gone" : "here")).join(" ")).toBe([...Array(8).fill("here"), ...Array(7).fill("gone"), "here", "here"].join(" "));
  expect(seen.at(-1)!.at).toBe(AT_HOME);
});

it("is down with his card as he sinks, chest and all", () => {
  const down = [0.03, 0.23, 0.43, 0.7, 0.99].map((k) => followed()(said(HOME, "attack", ["sinks", k]), HOME, TALL).at.down);
  expect(Math.max(...down)).toBe(down[2]);
  expect(down[2]).toBeGreaterThan(0.6 * CHEST);
  expect(down[4]).toBeLessThan(0.05);
});

it("is in no wall as he walks into the cage, or as a blow knocks him", () => {
  const follow = followed();
  follow(said(HOME, "idle"), HOME, TALL);
  expect([1168, 900, 700, 480].map((x) => follow(said(x, "idle"), 480, TALL)).map((s) => [s.gone, s.at.deep])).toEqual(Array(4).fill([false, 0]));
  expect(follow(said(500, "hit"), 480, TALL)).toMatchObject({ gone: false, at: { deep: 0 } });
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
