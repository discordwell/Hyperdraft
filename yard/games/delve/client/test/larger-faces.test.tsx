// Settings, TEXT: at every step of it the wordiest card stands whole.
//
// A promise of the game (as asked, 2026-12-25): the words of a hand are as much larger as the player asks for, as far as its
// wordiest card still says all it says at the normal size and keeps at least half of its picture, and all cards of a hand
// have them at one size. Held for every card of the game, each forged as far as it goes, dealt five at a time.

import type { ComponentProps } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { cardData } from "../../mechanics/course/data.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import client from "../index.tsx";
import type { Reads } from "../reads.ts";
import { drawnAs } from "../reckon.ts";
import type { Shape } from "../shape.tsx";

type Drawn = ComponentProps<typeof import("../../../../packages/shell/src/ui/card/Card.tsx").Card>;
// Every card the page has the shell draw, with the size its letters are asked for at.
const drawn = vi.hoisted(() => [] as unknown[]);
vi.mock("../../../../packages/shell/src/ui/card/Card.tsx", async (real) => {
  const was = await real<typeof import("../../../../packages/shell/src/ui/card/Card.tsx")>();
  return { ...was, Card: (p: Drawn) => (drawn.push(p), was.Card(p)) };
});

const HAND = 5;
const KEYS = (Object.keys(KINDS) as KindKey[]).filter((k) => cardData(game, kindId(k)) !== null);
const HANDS = Array.from({ length: Math.ceil(KEYS.length / HAND) }, (_, i) => Array.from({ length: HAND }, (_, j) => KEYS[(i * HAND + j) % KEYS.length]!));

/** The hand's cards on the page of a player who has TEXT at `text`, and how the words and the picture of each share its face. */
function handAt(keys: readonly KindKey[], text: TextSize) {
  const deck = keys.map((k) => ({ card: kindId(k), upgraded: true, tier: game.content.tuning.topTier ?? 1 }));
  const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ text });
  store.loadFixture({ inner: encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 7), row: [] });
  store.settleNow();
  const fits = boxFor({ w: 1728, h: 934 }, "desk", true);
  if (!fits.ok) throw new Error(fits.reason);
  drawn.length = 0;
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: fits.box }, createElement(Page, { box: fits.box }))));
  return (drawn as Drawn[]).filter((c) => c.zone === "hand").map((c) => {
    const asked = c.reads as Reads, is = drawnAs(c, asked, false);
    return { name: c.face.title, asked: asked.words, words: is.px, sentences: is.lines, past: is.past, picture: is.high };
  });
}

it("at every step of TEXT the wordiest card stands whole", () => {
  let grew = 0;
  for (const keys of HANDS) {
    const normal = handAt(keys, "normal");
    expect(normal.length, keys.join()).toBe(HAND);
    for (const text of ["large", "largest"] as const) {
      const hand = handAt(keys, text);
      const broken = hand.filter((c, i) => c.words !== hand[0]!.asked || c.sentences < normal[i]!.sentences || c.past > 0 || 2 * c.picture < normal[i]!.picture);
      expect(broken, `${keys.join()}, ${text}`).toEqual([]);
      if (hand[0]!.words > normal[0]!.words) grew++;
    }
  }
  expect(grew, "hands that have their words larger").toBeGreaterThan(HANDS.length);
});
