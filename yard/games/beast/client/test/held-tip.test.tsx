// The words of what a held card is over, in every room at three windows. Regression (a first-time player, shot 0133,
// 2026-12-22): with Surprise! held over the Fox Shield, their hover stood on what the card would do to them, on the Hall
// Moth's own numbers and on END TURN. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts held-tip

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { cloneState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { placeOver } from "../../../../packages/shell/src/ui/Tip.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { DRESS } from "../dress.tsx";
import { captionBoxes, figureBox } from "../fight.tsx";
import { BOSSES_LATER } from "../acts.ts";
import client from "../index.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { INTENT_REACH, INTENT_ROOM, encounterOf, fightLayout, pageObs } from "../table.tsx";
import { HERO } from "../shape.tsx";

/** Every room but SCP-3125's second, where nobody stands on the first turn to hold a card over. */
const ROOMS = (Object.keys(game.content.cases) as (keyof typeof game.content.cases)[]).filter((c) => c !== BOSSES_LATER.cases.last[1]);
const WINDOWS = [[1728, 934, "desk"], [1024, 768, "desk"], [712, 300, "phone"]] as const;

/** The room's first turn with a Surprise! in the hand picked up, as a click on it does, and the page as it draws then and before. */
function pickedUp(room: (typeof ROOMS)[number], w: number, h: number, form: "desk" | "phone") {
  const fit = boxFor({ w, h }, form, client.fillsWindow);
  if (!fit.ok) throw new Error(`no box at ${w} by ${h}`);
  const s = cloneState(encounterState(game, { caseId: room, difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 4)) as BeastState;
  if (s.screen.screen !== "encounter") throw new Error(`${room} opens on ${s.screen.screen}`);
  const p = s.screen.enc.piles;
  const uid = [...p.hand.map((x) => x.uid), ...p.unseen].find((u) => s.run.deck[u]!.card === kindId("surprise"))!;
  p.unseen = [...p.unseen, ...p.hand.map((x) => x.uid)].filter((u) => u !== uid);
  p.hand = [{ uid, paired: false }];
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  const draw = () => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: fit.box })));
  const before = draw();
  store.send({ kind: "local", msg: { t: "aim", card: uid as unknown as number } });
  const m = store.getSnapshot().model as Model;
  return { before, held: draw(), l: fightLayout(DRESS, m, fit.box)!, m, room: fit.box.size };
}

const tags = (markup: string, attr: string): readonly string[] => markup.match(new RegExp(`<[a-z]+ [^>]*${attr}[= ][^>]*>`, "g")) ?? [];
const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("the words of what a held card is over", () => {
  it.each(WINDOWS)("keep off every plate, every sign and END TURN in every room at %i by %i", (w, h, form) => {
    let placed = 0;
    // Each window with every third room, the next window with the next ones.
    const nth = WINDOWS.findIndex(([x]) => x === w), rooms = ROOMS.filter((_, k) => k % 3 === nth);
    for (const room of rooms) {
      const { before, held, l, m, room: size } = pickedUp(room, w, h, form);
      const aimed = form === "phone" ? "data-column-of" : "data-figure-tip";
      expect(tags(held, aimed).filter((t) => !t.includes("data-tip-over")), `${room}: a hover that does not wait`).toEqual([]);
      expect(tags(before, aimed).filter((t) => t.includes("data-tip-over")), `${room}: with no card held`).toEqual([]);
      const kept = form === "phone" ? [...tags(held, "data-column-of"), ...tags(held, 'data-region="ends"')] : [...tags(held, "data-thing-line"), ...tags(held, "data-cage-pays"), ...tags(held, "data-ends-clear")];
      expect(kept.length, room).toBeGreaterThan(1);
      expect(kept.filter((t) => !t.includes("data-tip-clear")), `${room}: a part a hover may cover`).toEqual([]);
      if (form === "phone") continue;
      // Where they stand by the page's own layout: over the thing or at an edge, on none of these.
      const signs = l.things.filter((t) => t.stand !== "cage" && t.stand !== "shut").map((t) => l.stands.get(t.figure)!.intent).map((i) => ({ x: i.x - INTENT_REACH, y: i.y - INTENT_ROOM, w: 2 * INTENT_REACH, h: INTENT_ROOM }));
      // His line as the fight opens (seen at 1024 by 768, 2026-12-22: the words lay over the middle of it).
      const line = captionBoxes(l, [l.stands.get(HERO)!, ...l.things.flatMap((t) => (t.stand === "shut" ? [] : [l.stands.get(t.figure)!]))], DRESS.captions?.(m) ?? []);
      expect(tags(held, "data-line-clear").length, `${room}: his line`).toBe(line.length);
      const clear = [...l.lines.values(), l.heroPlate, l.ends, ...signs, ...line];
      for (const t of l.things) {
        const e = encounterOf(pageObs(m)!)?.enemies.find((x) => (x.uid as unknown as number) === t.uid) ?? null;
        const tag = tags(held, `data-figure-tip="${t.figure}"`)[0];
        if (e === null || tag === undefined) continue;
        const words = / data-tip-line="([^"]*)"/.exec(tag)?.[1] ?? "";
        const tip = { w: 312, h: 40 + 19.5 * Math.ceil(words.length / 42) };
        const figure = figureBox(l.stands.get(t.figure)!, e.enemy as string);
        const at = placeOver(figure, tip, size, clear);
        // No such place: the words wait until the card is let go.
        if (at === null) continue;
        placed++;
        expect([figure, ...clear].filter((c) => meets({ ...at, ...tip }, c)), `${room}: ${e.name}`).toEqual([]);
      }
    }
    if (w === 1728) expect(placed).toBeGreaterThan(rooms.length);
  });
});

// Regression (Act 1 by finger, 2026-12-23): with a thing's words open, a drag of a card closed them and lifted nothing.
it.each(WINDOWS)("a card of the hand takes the press that closes open words at %i by %i", (w, h, form) => {
  const { before } = pickedUp(ROOMS[0]!, w, h, form);
  // The bar's buttons that only open something take it too (the shell's `OPENS_ONLY`).
  expect(tags(before, 'data-card-zone="hand"').length).toBe(1);
  expect(tags(before, "data-tip-through").filter((t) => !t.includes("data-control=")).length).toBe(1);
});
