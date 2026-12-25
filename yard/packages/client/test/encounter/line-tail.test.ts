// A line's bubble stands on no chip row, and neither does its tail (ui-v2 D16; LineBubble.bubblePlace). Regression
// (screen M3, 2026-12-04): the Peacoat's opening line on Twelve Dollars' first turn stood over his head with its tail
// run straight down through his tell's door chip to his face, so the chip read as part of the line.

import { expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Stood } from "../../src/encounter/LineBubble.tsx";
import { bubblePlace, clearPlace, faceBox, headDrawn, speakerHead } from "../../src/encounter/LineBubble.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { firstTurnSession, firstTurnState, saveSession } from "../../src/shared/hooks/fixtures.ts";
import type { Rect } from "../../src/shared/layout/screens.ts";
import { frameOf } from "../../src/shared/layout/screens.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt } from "./helpers.ts";

/** A line of an enemy's in the picture, whether or not his case has one to say. */
const said = (enemy: string) => ({ who: { by: "enemy", enemy }, says: "A line about as long as the ones they say." }) as unknown as Parameters<typeof bubblePlace>[1];

const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

// Regression (2026-12-25): as the row closed up round the Mayor, what he was saying went from his left to his right from one
// picture to the next, and pointed at Augie's face.
it("a line that is up stays on the side of its speaker it is on, as the row closes up", async () => {
  await assets();
  const f = frameOf({ w: 1728, h: 934 });
  if (!f.ok) throw new Error("no frame");
  let seen = 0;
  const hops: string[] = [];
  for (const id of Object.keys(noir.content.cases)) {
    const model = (gone: number | null) => {
      const state = firstTurnState(noir, id, {});
      if (state.screen.screen !== "encounter") return null;
      if (gone !== null) state.screen.enc.enemies.splice(gone, 1);
      const t = testStore();
      t.store.load(saveSession(noir, state));
      t.clock.advance(400);
      return encounterModel(t.store.getSnapshot(), f.frame, noir.content);
    };
    const m = model(null);
    if (m === null || m.pv.enemies.length < 3) continue;
    const [w, h] = [300 * m.layout.u, 62 * m.layout.u];
    for (const speaker of m.pv.enemies) {
      const kind = m.kindOf(speaker.uid)!;
      if (m.pv.enemies.filter((e) => m.kindOf(e.uid) === kind).length > 1) continue;
      const line = said(kind);
      const at = (on: NonNullable<typeof m>, stood: Stood | null) => {
        const head = speakerHead(on, line)!;
        const p = bubblePlace(on, line, w, h, false, [], [on.layout.band], stood);
        return { dx: p.x - head.x, dy: p.y - head.top, w, h, tail: p.tail };
      };
      const first = at(m, null);
      m.pv.enemies.forEach((e, gone) => {
        if (e.uid === speaker.uid) return;
        const on = model(gone)!;
        const head = speakerHead(on, line)!;
        // Where it would leave the page there, or hide somebody's face, it has to go.
        const there: Rect = { x: head.x + first.dx, y: head.top + first.dy, w, h };
        const faces = on.layout.enemyFeet.map((foot, i) => faceBox(foot.x, foot.y - on.layout.enemyDrawn[i]!, on.layout.enemyDrawn[i]!));
        if (there.x < 0 || there.x + w > on.layout.backdrop.w || faces.some((face) => overlaps(there, face))) return;
        const after = at(on, first);
        seen++;
        if (after.tail?.side !== first.tail?.side || Math.sign(after.dx + w / 2) !== Math.sign(first.dx + w / 2)) hops.push(`${id}: ${kind}, without ${gone}`);
      });
    }
  }
  expect(seen).toBeGreaterThan(0);
  expect(hops).toEqual([]);
});

// Regression (2026-12-24, seen on the page where June Lacey tells it, at the barber's): he gets down to the tray in a
// crouch, but until its body has come over the line he stands there, and the tail of his line ended on his belly.
it("the tail of Augie's line ends at his face as the stage draws him, standing where his step has him crouch", async () => {
  await assets();
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, "five_chairs"));
  clock.advance(400);
  const at = encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!;
  const { feet, height } = at.layout.augie;
  expect(at.augie.pose).toBe("lens");
  // His face as the stage has it (stage/app.ts `face`).
  const face = { x: feet.x - 0.12 * height, y: feet.y - height, w: 0.4 * height, h: 0.2 * height };
  const m = { ...at, augie: { ...at.augie, head: headDrawn(at, face)! } };
  const shape = { px: 18, max: 330, w: 330, h: 105 };
  for (const p of [clearPlace(m, [shape], [m.layout.band])!, bubblePlace(m, { who: { by: "augie" } } as Parameters<typeof bubblePlace>[1], 330, 105, false)]) {
    const tip = { x: p.x + p.tail!.to.x - 1, y: p.y + p.tail!.to.y - 1, w: 2, h: 2 };
    expect(overlaps(tip, faceBox(feet.x, feet.y - height, height))).toBe(true);
  }
  // Where he crouches as his step has him, a line already up does not hop for the few pixels between the two.
  expect(headDrawn(at, { ...face, y: feet.y - 0.62 * height })).toBeUndefined();
  // Nowhere, or still where the last fight had him: his place in the picture says where his head is.
  expect(headDrawn(at, null)).toBeUndefined();
  expect(headDrawn(at, { ...face, x: face.x + height })).toBeUndefined();
});
