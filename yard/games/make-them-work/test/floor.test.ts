// What lies on the floor of a side, drawn (fight/floor.tsx).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { StoreContext } from "../../../packages/shell/src/app/context.tsx";
import { game } from "../content/index.ts";
import { Floor } from "../fight/floor.tsx";
import { layOf } from "../fight/lay.ts";
import { ahead } from "../fight/read.ts";
import { type Fight, start, step } from "../fight/rules.ts";

const snap = { shell: { settings: { labels: false }, replayKind: "none", drawer: null }, legal: [], offered: [], shown: null };
const store = { game: { words: { keywords: {} }, glyphs: {}, art: {} }, skin: { card: {}, fonts: { faces: {} } }, subscribe: () => () => {}, getSnapshot: () => snap, nameOf: () => "", send: () => {} };

// Regression (2026-12-31, a run saved by the live build): in The Roll Call a Networker rang on the first day and the Chief picked up from upstairs. He stands in no row there, and the whole page was gone.
test("the floor is drawn while somebody upstairs picks up", () => {
  let met = 0;
  for (let seed = 1; seed <= 12; seed++) {
    let f: Fight = start({ seed, group: "rollcall", deck: game.rules.newRun({ seed, difficulty: "hard" }).deck, rules: { offer: 0, mends: 0, price: 1, rest: 1, foeHits: 1, ...game.content.numbers.rules }, patience: 900, most: 900, people: true });
    for (let day = 1; day <= 3 && f.over === null; day++, f = step(f, "end").state) {
      const turn = ahead(f)!.end;
      if (!turn.lies.rings[1].some((r) => f.lift.some((m) => m.id === r.to))) continue;
      met++;
      const floor = createElement(Floor, { f, l: layOf(1280, 720, 40, false), side: 1, of: f.room.length, there: f.desk[1], turn, plays: null, teaches: false, ink: "red", edge: "" } as never);
      expect(() => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, floor))).not.toThrow();
    }
  }
  expect(met).toBeGreaterThan(0);
});
