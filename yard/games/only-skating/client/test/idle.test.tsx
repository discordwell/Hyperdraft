// What a card of hers waits for, on both pages: the tricks High Five asks for are counted on its tile in the line, and what
// of a card in hand would come to nothing now is faint on it. The rules themselves: ../../test/idle.test.ts. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/idle.test.tsx
// Regression (somebody new to it, 2026-12-24): High Five was laid in a line of three, and nothing said its promise stayed away.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { idleCut } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { fight } from "../../content/keys.ts";
import { edit, fightOf, inHand, lineIn, play } from "../../test/helpers/fight.ts";
import { plantHand } from "../../test/helpers/fixture.ts";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import type { LineChip } from "../kerb-line.tsx";
import { Stuck, chipWords } from "../kerb-line.tsx";
import { PhoneFight } from "../phone/fight.tsx";
import type { Shape } from "../shape.tsx";

const boxOf = (w: number, h: number) => {
  const b = boxFor({ w, h }, w < 1000 ? "phone" : "desk");
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return b.box;
};
const PAGES = [{ box: boxOf(1728, 934), page: Fight }, { box: boxOf(844, 390), page: PhoneFight }] as const;
const storeOf = () => new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });

function drawn(state: GameState, { box, page }: (typeof PAGES)[number]): string {
  const store = storeOf();
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(page, { model: store.getSnapshot().model, send: sendOf(store), box } as never)));
}
/** These played, with those left in her hand, no Grip in it but what they bring. */
function laid(up: readonly CardKey[], left: readonly CardKey[]): GameState {
  let s = plantHand(game, fightOf(game, fight("a1-first-boots"), [...up, ...left, ...Array.from({ length: 9 }, () => "ollie" as const)]), [...up, ...left], 20);
  for (const k of up) s = play(game, s, inHand(game, s, k)[0]!).state;
  return edit(game, s, (es) => void (lineIn(game, es.state).longest = 0));
}

describe("a card in the line that waits for more tricks", () => {
  it("has them counted on it, and says when there are enough", () => {
    const three = laid(["kickflip", "ollie_180", "high_five"], ["brace"]), five = laid(["kickflip", "ollie_180", "smith", "five_o", "high_five"], ["brace"]);
    for (const at of PAGES) {
      expect(/data-asks="([^"]*)"( data-there="")?/.exec(drawn(three, at))?.slice(1)).toEqual(["3/5", undefined]);
      expect(/data-asks="([^"]*)"( data-there="")?/.exec(drawn(five, at))?.slice(1)).toEqual(["5/5", ' data-there=""']);
    }
  });
  it("says how far the turn is to its third trick", () => {
    const asks = (up: readonly CardKey[], at: (typeof PAGES)[number]) => /data-asks="([^"]*)"/.exec(drawn(laid(up, ["brace"]), at))?.[1];
    for (const at of PAGES) expect([asks(["tre_flip"], at), asks(["tre_flip", "ollie_180"], at), asks(["kickflip", "tre_flip", "ollie_180"], at)]).toEqual(["1/3", "2/3", "0/3"]);
  });
  it("is struck through while a landing that leaves it out is pointed at, and has it in words", () => {
    const high: LineChip = { uid: 1, name: "High Five", art: null, plain: false, points: 2, put: { hands: 1 }, asks: { of: "tricks", has: 3, asks: 5 } } as unknown as LineChip;
    const store = storeOf(), html = (stays: boolean): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Stuck, { card: high, stays })));
    expect([html(false).includes("data-stays"), html(true).includes("data-stays")]).toEqual([false, true]);
    expect(JSON.stringify(chipWords(high))).toContain("It takes five tricks, and there are three.");
  });
});

describe("a card in hand", () => {
  it("has faint on it what would come to nothing now, in its words and in the marks of a narrow face", () => {
    const [desk, phone] = PAGES.map((at) => drawn(laid([], ["white_knuckles", "ollie", "smith", "five_o", "brace", "high_five"]), at));
    expect(desk!.split('data-idle=""').length - 1).toBe(1);
    expect(desk!.slice(desk!.indexOf('data-idle=""')).replace(/<[^>]*>/g, "")).toMatch(/^[^>]*>Spend\W+2\W+Grip\W+to\W+draw\W+2\W+cards\./);
    expect(phone).toMatch(/data-idle=""[^>]*><[^>]*data-glyph="draw"/);
  });
  // Regression (dealt fights, 2026-12-25): with no points before it, a fixed Bluntslide's second Block comes to nothing, and the sign with the whole of its Block was faint.
  it("has its Block in full ink where another of its sentences gives some", () => {
    const s = plantHand(game, fightOf(game, fight("a1-first-boots"), ["bluntslide", ...Array.from({ length: 9 }, () => "ollie" as const)], { fixed: [0] }), ["bluntslide", "ollie", "ollie", "ollie", "ollie", "ollie"], 20);
    const phone = drawn(s, PAGES[1]);
    expect(phone).toMatch(/data-glyph="guard"/);
    expect(phone).not.toMatch(/data-idle=""[^>]*><[^>]*data-glyph="guard"/);
  });
  it("is cut at the sentence, whatever number of this moment stands in it", () => {
    expect(idleCut("A grind. Spend all your Block to add 1 for every 6 (0 now). Gain 4.", ["Spend all your Block to add 1 for every 6."])).toEqual([
      { text: "A grind. ", idle: false }, { text: "Spend all your Block to add 1 for every 6 (0 now).", idle: true }, { text: " Gain 4.", idle: false },
    ]);
    expect(idleCut("Gain 4.", ["Not in it."])).toEqual([{ text: "Gain 4.", idle: false }]);
  });
});
