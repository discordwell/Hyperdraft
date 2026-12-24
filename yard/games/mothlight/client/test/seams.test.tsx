// What lies between two pages (turning.ts, sums.ts, sewn.ts) and the last page's ferry (road/ferry.tsx), as far as it is
// numbers and markup: that nothing is cut is seen on film.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { DESK, PHONE, hang } from "../road/way-line.tsx";
import { NOTES, stitches } from "../sewn.ts";
import { holds, landed } from "../sums.ts";
import { meantBy, unnamed } from "../turning.ts";

/** The last page of a run, won on Hard if no other is named, by a player the deals are open to. */
function lastPage(form: "desk" | "phone", frame = "ending-won-deals"): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  store.openDeals(true);
  store.loadFixture(client.frames.scripted().find((f) => f.id === frame)!.save as Shape["state"]);
  const b = boxFor(form === "desk" ? { w: 1728, h: 934 } : { w: 844, h: 390 }, form);
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

// Three cards lay over the ferry, Pip and the beacons (the owner's list, 2026-12-23).
it.each(["desk", "phone"] as const)("lays the deals beside Again as marks, none of them open, and brings the ferry in: %s", (form) => {
  const html = lastPage(form), foot = html.slice(html.indexOf('data-control="to-title"'));
  expect(html).toContain("She sees your light.");
  expect(html).toContain('class="ferry"');
  expect(foot.match(/class="deal-mark"/g)).toHaveLength(3);
  expect(html).not.toContain('class="deal-open"');
  // Under a finger the first tap opens one, and starts nothing.
  expect(html.match(/data-deal="/g) ?? []).toHaveLength(form === "desk" ? 3 : 0);
  expect(foot).toContain('data-control="again"');
});

it.each(["desk", "phone"] as const)("hangs a lamp for every stop of the run, and has the last one dark where the light went out: %s", (form) => {
  const lamps = (html: string) => html.match(/class="way-lamp"/g) ?? [], dark = (html: string) => html.match(/class="way-lamp" data-end/g) ?? [];
  const won = lastPage(form), lost = lastPage(form, "ending-lost-deal");
  expect([lamps(won).length > 0, dark(won).length]).toEqual([true, 0]);
  expect([lamps(lost).length > 0, dark(lost).length]).toEqual([true, 1]);
  expect(lost).toContain('data-control="deck"');
});

it("keeps the whole way on the page, however long the run was", () => {
  for (const [form, wide] of [[DESK, 1728], [PHONE, 844]] as const)
    for (let n = 1; n <= 33; n++) {
      const { stops } = hang(n, wide, form);
      expect(stops).toHaveLength(n);
      expect(stops.at(-1)!.x + form.lamp / 2).toBeLessThanOrEqual(wide);
      if (n > 1) expect(stops[1]!.x - stops[0]!.x).toBeGreaterThan(form.lamp * 0.8);
    }
});

// The deck said one card more before the card had left its place (filmed 2026-12-23).
it("keeps a sum where it was until what flies to it lands, in parts and one behind the other", () => {
  expect(landed("deck", 12)).toBe(12);
  const first = holds("deck", 12);
  expect(landed("deck", 13)).toBe(12);
  const second = holds("deck", 13);
  expect(landed("deck", 14)).toBe(12);
  first();
  expect(landed("deck", 14)).toBe(13);
  second();
  expect(landed("deck", 14)).toBe(14);
  const purse = holds("gold", 50);
  purse(10);
  expect(landed("gold", 80)).toBe(60);
  // What is spent meanwhile is never said to be there.
  expect(landed("gold", 55)).toBe(60);
  purse();
  expect(landed("gold", 80)).toBe(80);
  // Nothing was ever said of it: nothing is kept back.
  holds("relics", null)();
  expect(landed("relics", 3)).toBe(3);
});

it("sews one short number with a stitch on each of the sound's notes, and a long rule along its lines in three parts", () => {
  const one = stitches([{ x: 100, y: 40, w: 9 }]);
  expect(one.map((s) => s.note)).toEqual([0, 1, 2]);
  expect((one[0]!.x + one.at(-1)!.x + 9) / 2).toBeCloseTo(104.5);
  const rule = stitches([{ x: 10, y: 40, w: 120 }, { x: 10, y: 58, w: 60 }]);
  expect(new Set(rule.map((s) => s.note)).size).toBe(NOTES.length);
  expect(rule.every((s) => s.x >= 0 && s.x + 9 <= 140)).toBe(true);
  expect(rule.map((s) => s.note)).toEqual([...rule.map((s) => s.note)].sort());
  expect(stitches([])).toEqual([]);
});

// A press on the edge of a pile, which is one of the cards under it, sent no card to the deck (filmed 2026-12-23).
it("takes a press on the edge of a pile for that pile's card", () => {
  const card = { name: "card" }, pile = { querySelector: (of: string) => (of === ".deal-card" ? card : null) };
  const at = (inPile: boolean) => ({ closest: (of: string) => (inPile && of === ".deck-pile" ? pile : null) }) as unknown as Element;
  expect(meantBy(at(true))).toBe(card);
  const alone = at(false);
  expect(meantBy(alone)).toBe(alone);
});

// Regression (filmed, 2026-12-23): a page's copy lost the ids inside its pictures too, and what is painted by them went out in one frame as the page left.
it("leaves the parts of a picture the ids they find each other by, in the copy of a page that goes", () => {
  const at = (inside: string | null) => ({ closest: () => inside }) as unknown as Element;
  expect(unnamed(at("svg"))).not.toContain("id");
  expect(unnamed(at("svg"))).toContain("data-control");
  expect(unnamed(at(null))).toContain("id");
});
