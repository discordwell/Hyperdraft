// A card's raised face (raised.tsx; the G2 fight unit, 2026-12-17): the card made better, read off the observation's own
// `CardFaceView.upgrade` and drawn by `faceOf`; none for a card with nothing to raise; opened on a right-click, a long
// press or a frame's tag, it stands beside its card, above a card of the hand and clear of what is in the way; Escape or
// a press elsewhere shuts it, so does a step; opening it takes no action and moves no card. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/raised.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { CardFaceView, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { PREFIX } from "../../content/keys.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { RAISE_LINE, openRaised, raisedOf } from "../raised.tsx";
import type { Shape } from "../shape.tsx";

/** The moths' room on Regular, the starter in hand. */
function moths(): GameState {
  return cloneState(encounterState(game, { caseId: caseId(`${PREFIX}moths`), difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 4));
}

function storeOn(s: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  return store;
}

const box = boxFor({ w: 1280, h: 720 });
if (!box.ok) throw new Error("no box at 1280 by 720");
const page = (store: Store<Shape>): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: box.box })));

/** The hand of the fight on `s`, as the observation shows it. */
function handOf(s: GameState): readonly (CardFaceView & { readonly uid: number })[] {
  const o = engine.observe(s);
  if (o.screen.view !== "encounter") throw new Error("no fight");
  return o.screen.hand as unknown as readonly (CardFaceView & { readonly uid: number })[];
}

afterEach(() => openRaised(null));

describe("a card's raised face", () => {
  // As asked, 2026-12-24: under the words on such a card the shell said that a right click keeps them open.
  it("takes the right click of its card for itself, and says so, as the room does while a card is picked up", () => {
    const store = storeOn(moths()), taken = 'data-right-click="taken"';
    const cards = page(store).match(/<span data-raisable="[^>]*>/g)!;
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.filter((c) => !c.includes(taken))).toEqual([]);
    const room = (): string => /<div data-region="fight"[^>]*>/.exec(page(store))![0];
    expect(room()).not.toContain(taken);
    store.send({ kind: "local", msg: { t: "aim", card: handOf(moths())[0]!.uid } });
    expect(room()).toContain(taken);
  });

  // That a card opens so is said on the page of rules (wiki/questions.ts), no more over each card of the hand (2026-12-23).
  it("opens over the hand's card on its frame's tag, and takes no action and moves no card", () => {
    const s = moths();
    const store = storeOn(s);
    const card = handOf(s).find((c) => raisedOf(c, c.uid, engine.observe(s)) !== null)!;
    const before = page(store);
    expect(before).not.toContain("data-region=\"raised\"");
    expect(before).not.toContain(RAISE_LINE);
    const revision = store.getSnapshot().shell.revision;
    const local = store.getSnapshot().model;
    openRaised(card.uid);
    const after = page(store);
    expect(after).toContain(`data-raised-of="${card.uid}"`);
    expect(after).toContain(card.upgrade!.to.text.split(".")[0]!);
    expect(store.getSnapshot().shell.revision).toBe(revision);
    expect((store.getSnapshot().model as { aim: unknown }).aim).toBe((local as { aim: unknown }).aim);
  });
});

