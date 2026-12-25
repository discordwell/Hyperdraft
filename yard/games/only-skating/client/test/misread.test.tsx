// What somebody who had not built the pages read as something else (2026-12-24), each asked of the page as it is drawn: whose
// line it is, what a card costs, why somebody does nothing, which card is chosen, and what a won fight's page keeps in its
// place whatever else is on it. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/misread.test.tsx

import type { ComponentType, ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, observe } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { PartKey } from "../../content/keys.ts";
import { STARTER, fight, part } from "../../content/keys.ts";
import { blessingDef } from "../../mechanics/debt/blessings.ts";
import { act, edit, fightOf, read } from "../../test/helpers/fight.ts";
import { CardList } from "../card-list.tsx";
import { Fight, overSpeaker, saidBy } from "../fight.tsx";
import client from "../index.tsx";
import type { Model, PlacePaid, Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { PhoneFight } from "../phone/fight.tsx";
import { LOST_CHIP, faceOf, intentOf, layoutFor } from "../table.tsx";
import { DESK_PAGES } from "../views.tsx";
import { lay, plantHand } from "./pack.tsx";

const SIZES = [[1728, 934], [1440, 900], [1024, 768]] as const;
const desk = (w: number, h: number): DesignBox => {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error("no desk box");
  return b.box;
};
/** A store of the shell with a state in it. */
function storeOf(s: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  return store;
}
const within = (store: Store<Shape>, box: DesignBox, node: ReactNode): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, node)));
const saveOf = (id: string): GameState => client.frames.scripted().find((x) => x.id === id)!.save as GameState;
/** A page of the desk drawn for a state, with what the shell keeps beside it (`more`). */
function drawn(s: GameState, Page: ComponentType<ViewProps<Shape>>, box: DesignBox, more: Partial<Model> = {}): { readonly html: string; readonly model: Model } {
  const store = storeOf(s), model = { ...store.getSnapshot().model, ...more } as Model;
  return { model, html: within(store, box, createElement(Page, { box, model, send: () => undefined } as ViewProps<Shape>)) };
}

describe("a line said by one of them", () => {
  it("stands over him and not over her", () => {
    const said = Object.values(game.content.cases).filter((c) => c.opening?.says !== undefined && c.opening.narrated !== true), s = fightOf(game, said.find((c) => c.opening!.says.includes("boots"))!.id, STARTER);
    for (const [w, h] of SIZES) {
      const box = desk(w, h), { html, model } = drawn(s, Fight as ComponentType<ViewProps<Shape>>, box), o = model.obs!;
      if (o.screen.view !== "encounter") throw new Error("no fight");
      const line = o.screen.stage.line!, who = saidBy([{ by: line.name, text: line.says }], o.screen.enemies);
      expect(who, `${line.name} is in the fight`).not.toBeNull();
      const l = layoutFor(box, o.screen), his = l.foes.find((f) => f.uid === who)!, style = /data-spoken="" style="([^"]*)"/.exec(html)![1]!;
      const px = (side: string): number => Number(new RegExp(`(?:^|;)${side}:(-?[\\d.]+)px`).exec(style)![1]);
      const middle = px("left") + px("width") / 2;
      expect(Math.abs(middle - his.feet.x), `at ${w}x${h}`).toBeLessThan(Math.abs(middle - l.hero.feet.x) / 2);
      expect(px("left") + px("width")).toBeLessThanOrEqual(box.size.w);
    }
  });
  it("is hers, or nobody's, where nobody here says it", () => {
    const foes = [{ uid: 3, name: "Trooper", cast: null }] as never;
    expect(saidBy([{ by: "A trooper", text: "" }], foes)).toBe(3);
    expect([saidBy([{ by: "Scuff", text: "" }], foes), saidBy([{ by: null, text: "" }], foes), saidBy([], foes)]).toEqual([null, null, null]);
    expect(overSpeaker({ x: 700, foot: 190, from: 690 }, 1, { ...desk(1728, 934), size: { w: 800, h: 934 } })).toBeNull();
  });
});

describe("the coin on a card", () => {
  const phone = boxFor({ w: 844, h: 390 }, "phone"), HAND = ["ollie", "handrail", "kickflip", "five_o"] as const;
  if (!phone.ok) throw new Error("no phone box");
  const PAGES = [["desk", Fight, desk(1728, 934)], ["phone", PhoneFight, phone.box]] as const;
  const fresh = (sleeve: boolean): GameState => fightOf(game, fight("a1-first-boots"), STARTER, sleeve ? { debt: (r) => ({ ...r, blessings: [{ id: "upTheSleeve", god: blessingDef("upTheSleeve").god, act: 1 as const, debt: 1 }], owed: [] }) } : {});
  /** Wax in play, and a turn on which she has played nothing yet. */
  const waxed = (s: GameState): GameState => edit(game, lay(s, ["wax"], ["wax"]), (es) => { es.enc.turnState.played = 0; });
  const energy = (s: GameState): number => read(game, s).enc.player.energy;
  const played = (s: GameState, uid: number): GameState => { const at = legalActions(gameForRun(game, s.run), s).map((x) => x.key as string).find((k) => k === `play:${uid}` || k.startsWith(`play:${uid}:`)); return act(game, s, at!).state; };
  /** What a card takes of her energy, by the rules, once those before it are played. */
  const takes = (s: GameState, uid: number, before: readonly number[]): number => { const then = before.reduce(played, s); return energy(then) - energy(played(then, uid)); };
  const coins = (s: GameState, [, Page, box]: (typeof PAGES)[number], aim: number | null): number[] => [...drawn(s, Page as ComponentType<ViewProps<Shape>>, box, { aim }).html.matchAll(/class="card-cost display"[^>]*aria-label="costs (\d+)/g)].map((m) => Number(m[1])).slice(0, HAND.length);
  // Regression (two cold readers, 2026-12-25): with only the first card of the turn 1 cheaper, each of three said 0, and all three were
  // read as free. The day before each had said 1, the first of them played too, and somebody new wondered that it cost nothing.
  it("is what it costs as the last of them, and on the one that is up what it takes now", () => {
    let less = 0;
    for (const [name, from] of [["Up the Sleeve", fresh(true)], ["Wax", waxed(fresh(false))], ["both", waxed(fresh(true))], ["neither", fresh(false)]] as const) {
      const s = plantHand(from, HAND), hand = read(game, s).enc.piles.hand.map((h) => h.uid as number);
      const last = hand.map((uid) => takes(s, uid, hand.filter((x) => x !== uid))), now = hand.map((uid) => takes(s, uid, []));
      for (const page of PAGES) {
        expect(coins(s, page, null), `${name}, ${page[0]}, at rest`).toEqual(last);
        hand.forEach((uid, i) => expect(coins(s, page, uid), `${name}, ${page[0]}, ${HAND[i]} up`).toEqual(last.map((n, j) => (j === i ? now[i] : n))));
      }
      less += last.filter((n, i) => n > now[i]!).length;
    }
    expect(less, "cards that are cheaper only as the first").toBe(4 + 2 + 4);
  });
});

describe("one who does nothing by the place's own rule", () => {
  it("says the place's sentence, and not that he has lost his turn", () => {
    const o = observe(game, fightOf(game, fight("a1-poster"), STARTER));
    if (o.screen.view !== "encounter") throw new Error("no fight");
    const provost = o.screen.enemies.find((e) => (e.enemy as string) === "provost")!, says = mechOf(o)!.line.spot.trick!.says;
    expect(provost.intent?.hesitate).toBe(true);
    const tips = intentOf(provost, o.screen)!.chips.map((c) => c.tip);
    expect(tips).toContain(says);
    expect(says).toMatch(/does nothing until/);
    expect(tips).not.toContain(LOST_CHIP.tip);
  });
});

describe("a list of her deck", () => {
  it("has no card up large before one is pointed at", () => {
    const store = storeOf(saveOf("run")), o = store.getSnapshot().model.obs!;
    const html = within(store, desk(1728, 934), createElement(CardList, { cards: (o.run.deck as unknown as Parameters<typeof faceOf>[0][]).map((c, i) => ({ uid: i, face: faceOf(c, i) })), room: { w: 1200, h: 700 }, zone: "deck" }));
    expect(html).toContain("data-pile");
    expect(html).not.toContain('data-region="card-large"');
    expect(html).toContain('data-region="card-large-place"');
  });
});

describe("a won fight's page", () => {
  const WANTED: PlacePaid = { place: "Wanted", pays: [{ pays: "here", says: "a free first turn at every Provost this act", later: true }], here: null, cards: 0 };
  const holds = (s: GameState, ...parts: readonly string[]): GameState => ({ ...s, run: { ...s.run, relics: [...s.run.relics, ...parts.map((k) => part(k as PartKey))] } });
  it("has its cards one size at one height and her board under them, whatever else it says", () => {
    const s = saveOf("reward");
    for (const [w, h] of SIZES) {
      const pages = [drawn(s, DESK_PAGES.reward as never, desk(w, h), { won: 14 }), drawn(s, DESK_PAGES.reward as never, desk(w, h), { won: 14, place: WANTED }), drawn(holds(s, "dumpster_key", "no_skating_sign"), DESK_PAGES.reward as never, desk(w, h), { won: 14, place: WANTED })];
      const at = pages.map(({ html }) => [...html.matchAll(/data-raises="[^"]*"[^>]*style="([^"]*)"/g)].map((m) => m[1]!));
      expect(at[0]!.length).toBeGreaterThan(1);
      expect(at[1]).toEqual(at[0]);
      expect(at[2]).toEqual(at[0]);
      for (const { html } of pages) expect(html).toContain("data-her-board");
    }
  });
  it("names every sticker of her board, its free place and the coin under the pointer", () => {
    const { html, model } = drawn(saveOf("reward"), DESK_PAGES.reward as never, desk(1728, 934), { won: 14 });
    const says = (attr: string): number => [...html.matchAll(new RegExp(`<[a-z]+[^>]*\\s${attr}[^>]*>`, "g"))].filter((m) => m[0].includes("data-tip")).length;
    expect(says("data-stuck")).toBe(model.obs!.run.deck.length);
    expect(says("data-free-place")).toBe(1);
    expect(says('aria-label="14 coin"')).toBe(1);
  });
});
