// Every card wears its picture the first time it is seen (skin/queue.ts, cards-next.ts; a first-time player, 2026-12-22:
// a reward and a card just drawn stood as bare signs for some seconds). Which cards' pictures are drawn first, and that
// one on its way back from the graphics card holds up no other; the drawing itself is looked at on the page.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/cards-next.test.tsx

import { describe, expect, it } from "vitest";
import { newRun, seed } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { listAsked } from "../card-now.ts";
import { cardsNext, cardsOn } from "../cards-next.ts";
import { engine, pagesNext } from "../engine.tsx";
import client from "../index.tsx";
import type { BeastObs, BeastState, Model, Shape } from "../shape.tsx";
import { keyOf } from "../skin/acts.ts";
import { pictureQueue } from "../skin/queue.ts";

const settled = async (): Promise<void> => { for (let k = 0; k < 50; k++) await Promise.resolve(); };

/** A queue whose pictures come back only when told, on a page with `idle` ms to spare in every moment. */
function desk(idle: number) {
  const begun: string[] = [], back = new Map<string, () => void>();
  let moments = 0, dones = 0;
  const queue = pictureQueue(
    async (card, pause) => {
      await pause();
      begun.push(card);
      await new Promise<void>((then) => back.set(card, then));
      return { url: card };
    },
    // A page that is never idle is looked at for a while and no longer, so that a test of it ends.
    async () => (++moments > 200 ? new Promise<number>(() => {}) : idle),
    () => void dones++,
  );
  return { queue, begun, back, dones: () => dones };
}

describe("which picture is drawn next", () => {
  it("draws what a card on the page waits for, then what comes next, and the rest of the game's last", async () => {
    const { queue, begun, back } = desk(50);
    queue.ask("on-the-page", () => {});
    queue.soon(["soon-1", "soon-2"], ["rest-1", "rest-2"]);
    await settled();
    // As they come back, the next is begun: one on its way holds up no other.
    for (let k = 0; k < 5; k++) { for (const [card, come] of back) { back.delete(card); come(); } await settled(); }
    expect(begun).toEqual(["on-the-page", "soon-1", "soon-2", "rest-1", "rest-2"]);
    expect(queue.of("soon-1")).toEqual({ url: "soon-1" });
  });

  // Regression (2026-12-22): on a page busy with a fight a picture came back after 2 to 7 s, and the next was begun only then.
  it("has several on their way back at once, and on a page never idle still draws those that come next", async () => {
    const { queue, begun } = desk(0);
    queue.soon(["a", "b", "c", "d"], ["rest"]);
    await settled();
    expect(begun).toEqual(["a", "b", "c", "d"]);
  });

  it("leaves the rest of the game's to a page with nothing to do", async () => {
    const { queue, begun } = desk(0);
    queue.soon([], ["rest-1", "rest-2"]);
    await settled();
    expect(begun).toEqual([]);
  });

  // Regression (2026-12-24, over a whole run): what draws the pictures, some 25 MB, stood for the page's life, though the
  // last of them was drawn by the third fight.
  it("says when the game's last is drawn, and not while one is in hand or yet to come", async () => {
    const { queue, back, dones } = desk(50), come = async (card: string) => { back.get(card)!(); await settled(); };
    queue.ask("a", () => {});
    await settled();
    await come("a");
    expect(dones()).toBe(0);
    queue.soon(["b"], ["a", "b", "c"]);
    await settled();
    await come("c");
    expect(dones()).toBe(0);
    await come("b");
    expect(dones()).toBe(1);
  });

  it("tells every card that waits, and asks again for none that is drawn", async () => {
    const { queue, begun, back } = desk(50), told: string[] = [];
    queue.ask("a", () => told.push("one"));
    queue.ask("a", () => told.push("two"));
    queue.ask("a", () => told.push("gone"))();
    await settled();
    back.get("a")!();
    await settled();
    queue.soon(["a"], ["a"]);
    await settled();
    expect(told).toEqual(["one", "two"]);
    expect(begun).toEqual(["a"]);
  });
});

describe("the cards the player may see next", () => {
  const deckOf = (cards: readonly string[]) => cards.map((card, uid) => ({ card, uid }));

  it("are the ones a run starts with, before one is begun", () => {
    expect(cardsNext({ obs: null, shown: null, view: null })).toEqual([...new Set(game.content.starterDeck.map(String))]);
  });

  it("are a reward's own first, though the page still shows the fight that won it", () => {
    const [a, b, c, ...others] = Object.keys(game.content.cards) as [string, string, string];
    const obs = { screen: { view: "reward", choice: { choice: "card", options: [{ card: a }, { card: b }, { card: c }] } }, run: { deck: deckOf(others.slice(0, 5)) } } as unknown as BeastObs;
    expect(cardsNext({ obs, shown: null, view: null }).slice(0, 3)).toEqual([a, b, c]);
  });

  it("are, in a fight, his hand and the draw pile, which the next hand comes from, before the rest of his deck", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(foeFight(["moth"], ["surprise"], { pile: ["put_up_bars", "duck", "duck"] }).s as Shape["state"]);
    store.settleNow();
    const next = cardsNext(store.getSnapshot().model as Model).map((card) => keyOf(card));
    expect(next[0]).toBe("surprise");
    expect(next.slice(1, 3).sort()).toEqual(["duck", "put_up_bars"]);
    expect(new Set(next).size).toBe(next.length);
  });

  it("are, on the plan, those the shops ahead sell, and looking changes nothing", () => {
    const s = structuredClone(newRun(game, { seed: seed(1), difficulty: "regular" }));
    const { stops } = s.run.map!, shop = (id: string): boolean => stops.find((x) => x.id === id)?.kind === "shop";
    const before = stops.find((x) => x.to.some(shop))!;
    s.screen = { screen: "board" };
    Object.assign(s.run.map!, { at: before.id, taken: [...s.run.map!.taken, before.id] });
    const was = JSON.stringify(s), pages = pagesNext(engine.observe(s as unknown as BeastState)).map((look) => look());
    expect(pages.map((o) => o?.screen.view)).toEqual(before.to.filter(shop).map(() => "fence"));
    for (const o of pages) expect(cardsOn(o!).length).toBeGreaterThan(0);
    expect(JSON.stringify(s)).toBe(was);
  });

  // Regression (2026-12-24): Free Samples' three lay on its page as bare signs, since nothing asked for their pictures before.
  it("are, with Free Samples in his hand, the three its page will lay out", () => {
    const f = foeFight(["grey"], ["duck", "free_samples"]);
    const pages = pagesNext(engine.observe(f.s as unknown as BeastState)).map((look) => look());
    expect(pages.map((o) => listAsked(o)?.title)).toEqual(["Pick a card"]);
    const laid = listAsked(pages[0]!)!.cards.map((x) => x.card.card as string);
    expect(laid).toHaveLength(3);
    expect(cardsOn(pages[0]!)).toEqual(expect.arrayContaining(laid));
  });
});
