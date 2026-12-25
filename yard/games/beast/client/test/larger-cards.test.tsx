// Settings, TEXT: at every step of it the wordiest card stands whole.
//
// A promise of the game (as asked, 2026-12-25): the words of a hand are as much larger as the player asks for, as far as its
// wordiest card still says all it says at the normal size and keeps at least half of its picture, and all cards of a hand
// have them at one size. Held for every card of the game, each made better, dealt five at a time.

import type { ComponentProps } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import type { CardId } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import type { Sizes } from "../reads.ts";
import { pictureHigh } from "../reads.ts";
import type { BeastState, Shape } from "../shape.tsx";
import { saidBy } from "../skin.tsx";
import { cardFace } from "../wiki.tsx";

type Drawn = ComponentProps<typeof import("../../../../packages/shell/src/ui/card/Card.tsx").Card>;
// Every card the page has the shell draw, with the size its letters are asked for at.
const drawn = vi.hoisted(() => [] as unknown[]);
vi.mock("../../../../packages/shell/src/ui/card/Card.tsx", async (real) => {
  const was = await real<typeof import("../../../../packages/shell/src/ui/card/Card.tsx")>();
  return { ...was, Card: (p: Drawn) => (drawn.push(p), was.Card(p)) };
});

const HAND = 5;
const CARDS = (Object.keys(game.content.cards) as CardId[]).filter((id) => cardFace(id) !== null);
const HANDS = Array.from({ length: Math.ceil(CARDS.length / HAND) }, (_, i) => Array.from({ length: HAND }, (_, j) => CARDS[(i * HAND + j) % CARDS.length]!));

/** The hand's cards on the page of a player who has TEXT at `text`: the size of each one's words, and how high its picture is drawn over them, null where they do not stand whole. */
function handAt(cards: readonly CardId[], text: TextSize) {
  const deck = cards.map((card) => ({ card, upgraded: true, tier: 1 }));
  const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ text });
  store.loadFixture(encounterState(game, { caseId: pieceCaseId({ key: "drain" }), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 1) as unknown as BeastState);
  store.settleNow();
  const fits = boxFor({ w: 1728, h: 934 }, "desk", true);
  if (!fits.ok) throw new Error(fits.reason);
  drawn.length = 0;
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: fits.box }, createElement(Page, { box: fits.box }))));
  return (drawn as Drawn[]).filter((c) => c.zone === "hand").map((c) => {
    const { name, words, row = name } = c.reads as Sizes;
    return { name: c.face.title, words, picture: pictureHigh(saidBy(c.face), c.w, c.h, words, row) };
  });
}

it("at every step of TEXT the wordiest card stands whole", () => {
  let grew = 0;
  for (const cards of HANDS) {
    const normal = handAt(cards, "normal");
    expect(normal.length, cards.join()).toBe(HAND);
    for (const text of ["large", "largest"] as const) {
      const hand = handAt(cards, text);
      const broken = hand.filter((c, i) => c.words !== hand[0]!.words || c.picture === null || 2 * c.picture < normal[i]!.picture!);
      expect(broken, `${cards.join()}, ${text}`).toEqual([]);
      if (hand[0]!.words > normal[0]!.words) grew++;
    }
  }
  expect(grew, "hands that have their words larger").toBeGreaterThan(HANDS.length);
});
