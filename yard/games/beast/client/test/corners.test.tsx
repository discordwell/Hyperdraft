// The four corners of his camera's picture hold everything a run can hold, clear of the fight, at every size (client/corners.ts, finder.tsx).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { publicModel } from "../../../../packages/sim/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { hasCorner } from "../../../../packages/shell/src/app/corner.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { DEALS } from "../../deals/index.ts";
import { game } from "../../content/index.ts";
import type { HeadNeeds } from "../corners.ts";
import { ROW, corners, countsEnd, headOf, wordsWide } from "../corners.ts";
import { CHAPTER_NARROW } from "../dress.tsx";
import client from "../index.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { CONTROL } from "../shape.tsx";
import { walker } from "./walker.ts";

const longest = (xs: readonly string[]): string => [...xs].sort((a, b) => b.length - a.length)[0]!;
const PLACE = longest(game.content.acts.map((a) => a.name));
const SIZES = SIZE_GRID.map(([w, h]) => {
  const box = boxFor({ w, h }, "desk", true);
  if (!box.ok) throw new Error(`no box at ${w} by ${h}`);
  return box.box;
});

/** The most the top left says: the longest place and deal, four digits watching, and that no save is kept. */
const fullest = (w: number, unsaved: boolean): HeadNeeds => ({
  chapter: w > CHAPTER_NARROW ? `Act 2: ${PLACE}` : PLACE,
  items: [{ n: 2214 }, { n: 163 }, { n: 54 }],
  deal: longest(Object.values(DEALS).map((d) => d.name)),
  unsaved,
});
/** The counts of a run at the right of the second row, and the trophies' one chip. */
const COUNTS = ["22", "12", "14", "+10", "+12"].reduce((a, n) => a + ROW.sign + wordsWide(n) + ROW.gap, 0);

describe("the picture's corners on the desk", () => {
  it("keep the words at the left clear of the keys and the counts at the right, with all a run can hold", () => {
    // Four keys in a fight, and UNDO beside them between fights.
    for (const { size } of SIZES)
      for (const [unsaved, n] of [[false, 4], [true, 4], [false, 5], [true, 5]] as const) {
        const head = headOf(size.w, fullest(size.w, unsaved), n);
        const keys = corners(size).battery.x - 10 - n * (ROW.key + ROW.keyGap);
        expect(head.first, `the first row at ${size.w} with ${n} keys`).toBeLessThanOrEqual(keys);
        expect(head.to + ROW.gap + COUNTS, `the second row at ${size.w}, unsaved ${unsaved}`).toBeLessThanOrEqual(size.w - countsEnd(size, head.to));
        // Regression (seen 2026-12-24): what a card held would leave him of his health stood on his trophies. It has a place of its own.
        if (!unsaved) expect(size.w - countsEnd(size, head.to), `the trophies' end at ${size.w}`).toBeLessThan(corners(size).after.x);
      }
  });
});

// As asked, 2026-12-24: "You should always have a map button that you can pull up because sometimes when you're taking a
// card, you have to decide on the map", and beside it the deck, the wiki and the menu, the same four everywhere.
describe("the four signs of the corner", () => {
  /** The first state of each kind of page a run has, the quick player playing until it is over. */
  const pages = (): ReadonlyMap<string, GameState> => {
    const found = new Map<string, GameState>();
    for (let n = 1; n <= 4; n++) {
      const bot = walker();
      let s = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
      for (let i = 0; i < 600 && s.screen.screen !== "over"; i++) {
        const o = observe(game, s), { screen } = o;
        const kind = screen.view === "reward" && screen.opening === true ? "first gift" : screen.view === "reward" ? `reward ${screen.choice.choice}` : screen.view === "encounter" && screen.pending !== null ? "encounter, a choice" : screen.view;
        if (!found.has(kind)) found.set(kind, s);
        const next = step(game, s, legalAction(game, s, bot.decide(o, publicModel(game, s)).key)!.action);
        if (!next.ok) throw new Error("refused");
        s = next.state;
      }
    }
    return found;
  };

  it("stand on every page of a run in one order: deck, map, wiki, menu", () => {
    const met = pages();
    expect([...met.keys()]).toEqual(expect.arrayContaining(["first gift", "board", "encounter", "encounter, a choice", "fence", "reward card", "reward eliteRelic", "reward bossRelic", "study"]));
    const desk = boxFor({ w: 1440, h: 900 }), phone = boxFor({ w: 844, h: 390 }, "phone");
    if (!desk.ok || !phone.ok) throw new Error("no box");
    for (const [kind, s] of met)
      for (const { box } of [desk, phone]) {
        const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
        store.setSettings({ speed: "instant" });
        store.loadFixture(s as BeastState);
        store.settleNow();
        const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }), hasCorner(client.views, store.getSnapshot()) && createElement(CornerLayer, { box, fight: kind.startsWith("encounter"), panel: null, inert: false }))));
        // On a phone the tapes with the deck's count are its sign.
        const signs = [CONTROL.deck, CONTROL.map, "rules", "settings"].map((c) => html.indexOf(`data-control="${c}"`));
        expect(signs.every((x, i) => x > (signs[i - 1] ?? 0)), `${kind} on a ${box.form}: ${signs}`).toBe(true);
      }
  }, 300_000);
});

