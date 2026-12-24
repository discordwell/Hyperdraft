// What a finger's tap does in a fight, and what it does not: a tap that is lost, or that does more than was meant, is the
// fault (played through by thumb at 844 by 390, 2026-12-24).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { ComponentType } from "react";
import { expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { CardFace, GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { overIt } from "../closer.tsx";
import { OverStage, stamped } from "../fight.tsx";
import client from "../index.tsx";
import { position } from "../lesson.ts";
import { NOTHING } from "../line.tsx";
import { PhoneFight } from "../phone/fight.tsx";
import { PHONE_PAGES } from "../phone/pages.tsx";
import { raisedIn } from "../raise.tsx";
import type { Shape } from "../shape.tsx";
import { pinnedOf, plateOf, plateScale } from "../signs.tsx";

const phone = boxFor({ w: 844, h: 390 }, "phone");
if (!phone.ok) throw new Error("844x390 draws no box");
const box = phone.box;
const saved = (of: (s: GameState) => boolean): GameState => client.frames.scripted().find((x) => x.save !== null && of(x.save as GameState))!.save as GameState;
/** A page on a phone 844 by 390, as it stands and answers. */
async function page(state: GameState, Page: ComponentType<ViewProps<Shape>>) {
  for (const listens of ["addEventListener", "removeEventListener"]) vi.stubGlobal(listens, () => undefined);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  const at = createElement(Page, { box, model: store.getSnapshot().model, send: (msg) => store.send(msg) });
  return { store, on: await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, at))) };
}

it("a tap on what lies over the stage plays the card that is up, and nothing while none is", async () => {
  const done: string[] = [];
  const act = (key: string) => void done.push(key);
  const up = await mounted(<OverStage takes={"play:9" as never} act={act}><span data-sign="">Old No</span></OverStage>);
  await up.point("data-sign");
  await up.click();
  expect(done).toEqual(["play:9"]);
  const none = await mounted(<OverStage takes={null} act={act}><span data-sign="">Old No</span></OverStage>);
  await none.point("data-sign");
  await none.click();
  expect(done).toEqual(["play:9"]);
});

it("the first tap on a card a fight pays raises it, and only the second takes it", async () => {
  const { store, on } = await page(saved((s) => s.screen.screen === "reward" && s.screen.queue[0]?.choice === "card"), PHONE_PAGES.reward as ComponentType<ViewProps<Shape>>);
  const deck = () => store.getSnapshot().model.obs!.run.deck.length, had = deck();
  const key = store.getSnapshot().model.legal.find((l) => l.action.t === "takeCard")!.key as string;
  const raised = () => on.of("span").filter((x) => x["data-raised"] !== undefined).map((x) => x["data-raises"]);
  expect(raised()).toEqual([]);
  // What takes nothing is no control for the act: whoever looks for one finds the thing to raise.
  expect(on.of("button").some((x) => x["data-action-key"] === key)).toBe(false);
  await on.point("data-control", on.of("button").find((x) => x["data-control"]?.includes(key))!["data-control"]!);
  await on.click();
  expect([raised(), deck()]).toEqual([[key], had]);
  await on.click();
  expect(deck()).toBe(had + 1);
});

// Regression (2026-12-24, 712 by 300): the card grew past the page's foot, which began to scroll, its way down over the words.
it("what is raised keeps to the room under it, TAKE and all", () => {
  for (const [free, tall] of [[0, 180], [6, 186], [20, 180], [200, 190]] as const) {
    const { grows, out } = raisedIn({ free, tall }, 1.16);
    expect([grows >= 1, grows <= 1.16, out >= 0], `${free} under ${tall}`).toEqual([true, true, true]);
    expect((tall + out) * grows - tall, `${free} under ${tall}`).toBeLessThanOrEqual(free + 1e-9);
  }
  expect(raisedIn({ free: 200, tall: 190 }, 1.16).grows).toBe(1.16);
});

it("a press on LAND lands through an explanation that is open; one on what spends a turn only closes it", async () => {
  const { on } = await page(position({ line: ["ollie_flip", "ollie_180"], hand: ["boneless"], energy: 1 }), PhoneFight as ComponentType<ViewProps<Shape>>);
  const controls = on.of("button"), lands = controls.filter((x) => x["data-land"] !== undefined);
  expect(lands.length).toBeGreaterThan(0);
  for (const x of lands) expect(x["data-tip-through"], x["data-land"]).toBe("");
  for (const x of controls.filter((x) => x["data-action-key"] === "end")) expect(x["data-tip-through"]).toBeUndefined();
});

it("what a tap brought up lies over all of what was tapped, as far as the page has room", () => {
  const room = { from: 12, to: 800 };
  expect(overIt({ from: 300, to: 500 }, { from: 340, to: 460 }, room)).toBe(0);
  expect(overIt({ from: 300, to: 500 }, { from: 60, to: 190 }, room)).toBe(-240);
  expect(overIt({ from: 300, to: 500 }, { from: 610, to: 740 }, room)).toBe(240);
  expect(overIt({ from: 300, to: 500 }, { from: 0, to: 100 }, room)).toBe(-288);
});

it("a card whose trick would score nothing says 0 where its points stand, and keeps what else it says", () => {
  const face = { uid: 3, title: "Feeble", text: "", cost: 1, pinned: "grind flip line:9", marks: [[{ glyph: "grind" }, { glyph: "flip" }, { text: "+9" }], [{ glyph: "guard" }, { text: "4" }]] } as unknown as CardFace;
  const now = stamped(face, { glyph: "hush", says: NOTHING, line: "" });
  expect(now.marks).toEqual([[{ glyph: "grind" }, { glyph: "flip" }, { text: "+0" }], [{ glyph: "guard" }, { text: "4" }]]);
  expect(pinnedOf(now.pinned!)).toEqual({ ...pinnedOf(face.pinned!), points: { n: 0, plain: false } });
  expect(stamped(face, { glyph: "hit", says: "+4", line: "" })).toBe(face);
});

it("a plate of signs stays on its own card, however many it lays", () => {
  const eight = ["spin", "spin", "grind", "grind", "flip", "flip", "grab", "grab"] as unknown as Parameters<typeof plateOf>[0];
  expect(plateOf(eight).map((x) => [x.kinds.length, x.n])).toEqual([[4, 2]]);
  expect(plateScale(60, 120)).toBe(1);
  for (const wide of [120, 160, 240]) expect(wide * plateScale(wide, 120)).toBeLessThan(120);
});

// Regression (2026-12-24, 844 by 390): Wheels stood on the Shop's last shelf, under the fold, so nobody saw whose shop it is, nor that she was glad of what they bought.
it("Wheels stands in her shop beside the shelves that scroll, and not on one of them", () => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.loadFixture(client.frames.scripted().find((f) => f.id === "shop")!.save as Shape["state"]);
  store.settleNow();
  const at = createElement(PHONE_PAGES.fence as ComponentType<ViewProps<Shape>>, { box, model: store.getSnapshot().model, send: () => undefined });
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, at)));
  const from = html.search(/<div data-region="fence"[^>]*overflow-y:auto/);
  let deep = 0, to = from;
  for (const tag of html.slice(from).matchAll(/<(\/?)div\b/g)) if ((deep += tag[1] === "" ? 1 : -1) === 0) { to = from + tag.index; break; }
  const shelves = html.slice(from, to), her = html.search(/data-wheels="shop"/);
  expect([from > 0, shelves.includes("data-zone="), her > 0]).toEqual([true, true, true]);
  expect(her > to || her < from).toBe(true);
});
