// What a finger's tap does in a fight, and what it does not: a tap that is lost, or that does more than was meant, is the
// fault (played through by thumb at 844 by 390, 2026-12-24).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { ComponentType } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { CardFace, GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { overIt } from "../closer.tsx";
import { Fight as DeskFight, OverStage, stamped } from "../fight.tsx";
import client from "../index.tsx";
import { lesson, position, steps } from "../lesson.ts";
import { NOTHING } from "../line.tsx";
import { PhoneFight } from "../phone/fight.tsx";
import { PHONE_PAGES } from "../phone/pages.tsx";
import type { Shape } from "../shape.tsx";
import { SHEET } from "../sheet.ts";
import { pinnedOf, plateOf, plateScale } from "../signs.tsx";
import { ahead, bringsNow } from "../would.ts";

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

// A thumb beside SKIP, with a card up over the stage, ended the whole lesson (2026-12-24): SKIP stood where the card is played.
it("the lesson's words on a phone take no press while a card is up, and SKIP does not stand under the button that goes on", () => {
  const says = (selector: string) => SHEET.split("\n").find((x) => x.startsWith(`${selector} {`))?.slice(selector.length);
  const box = `[data-region="lesson"][data-form="phone"]`;
  expect(says(`body:has([data-peek-of]) ${box}`)).toContain("pointer-events: none");
  expect(says(`[data-region="lesson"][data-good] [data-is="skip"]`)).toContain("display: none");
});

// Regression (played by thumb, 2026-12-24): NEXT and SKIP shared a corner, and the tap after NEXT was SKIP: the whole lesson gone.
it("the lesson's SKIP has a corner of the page to itself in every step, where NEXT never stands", () => {
  const rules = SHEET.split("\n").filter((x) => x.startsWith(`[data-region="lesson"]`)), says = (selector: string) => rules.find((x) => x.startsWith(`${selector} {`)) ?? "";
  expect(says(`[data-region="lesson"] [data-is="skip"]`)).toMatch(/position: fixed; top: \d+px; right: \d+px;/);
  expect(says(`[data-region="lesson"][data-form="phone"] [data-is="skip"]`)).toMatch(/top: \d+px; right: \d+px;/);
  // The corner is the page's, and not the box's, only while the box is moved by no transform.
  for (const box of [`[data-form="desk"]`, `[data-form="phone"]:not([data-low][data-waits])`, `[data-form="phone"][data-low][data-waits]`]) expect(says(`[data-region="lesson"]${box}`), box).toContain("transform: none");
  expect(rules.filter((x) => x.includes(`[data-is="on"]`) && x.includes("position:"))).toEqual([]);
});

// Regression (2026-12-24): what is chosen at a stop can be taken back, and so a finger held on one to ask took it as it lifted.
it.each(["reward", "study", "fence", "board"])("a slow press at a stop (%s) asks and takes nothing, though UNDO could take it back", async (screen) => {
  const { store } = await page(saved((s) => s.screen.screen === screen), (() => null) as unknown as ComponentType<ViewProps<Shape>>);
  const keys = store.getSnapshot().model.legal.map((l) => l.key as string);
  expect(keys.length).toBeGreaterThan(0);
  expect(keys.filter((k) => store.putsDown(k))).toEqual([]);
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

// Regression (two played by thumb, 2026-12-24): with an explanation open the next tap on LAND or RIDE ON only closed it.
// A press anywhere on either is the button's: on its word, its price, each sign beside that.
it.each([["phone", PhoneFight], ["desk", DeskFight]])("a tap anywhere on LAND or RIDE ON presses it, with an explanation open or none (%s)", async (_, Page) => {
  const { on } = await page(position({ line: ["ollie_flip", "ollie_180"], hand: ["boneless"], energy: 1 }), Page as ComponentType<ViewProps<Shape>>);
  const lands = on.of("button").filter((x) => x["data-land"] !== undefined), ride = on.of("button").filter((x) => x["data-tail"] !== undefined);
  expect([lands.length > 0, ride.map((x) => x["data-action-key"])]).toEqual([true, ["endTurn:ride"]]);
  for (const x of [...lands, ...ride]) expect([x["data-tip-through"], x["data-tap-whole"]], x["data-action-key"]).toEqual(["", ""]);
});

// Regression (played by thumb, 2026-12-24): with an explanation open, a tap on a card only closed it, and the next tap, on
// the stage, did nothing either.
it.each([["phone", PhoneFight], ["desk", DeskFight]])("a press on a card of the hand lifts it through any explanation that is open (%s)", async (_, Page) => {
  const { on } = await page(position({ line: ["ollie_flip"], hand: ["boneless", "feeble", "ollie_180"], energy: 3 }), Page as ComponentType<ViewProps<Shape>>);
  const cards = on.of("button").filter((x) => x["data-fan"] === "hand");
  expect(cards.length).toBe(3);
  for (const x of cards) expect(x["data-tip-through"]).toBe("");
});

// Regression (2026-12-24, played by mouse): her gifts and parts at the kerb's end said the name of the foe beside them, and on a
// phone a tap on their count was a press on him. His part of the page is a press for LAND and reaches down to its strip.
it("her gifts and parts on the kerb lie over a foe's part of the page, in both forms", () => {
  const desk = boxFor({ w: 1728, h: 934 }, "desk");
  if (!desk.ok) throw new Error("1728x934 draws no box");
  const state = position({ line: ["ollie_flip", "ollie_180"], hand: ["boneless"], energy: 1 });
  for (const [form, at, Page] of [["phone", box, PhoneFight], ["desk", desk.box, DeskFight]] as const) {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.loadFixture(state as Shape["state"]);
    store.settleNow();
    const fight = createElement(Page as ComponentType<ViewProps<Shape>>, { box: at, model: store.getSnapshot().model, send: () => undefined });
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at }, fight)));
    const tags = [...html.matchAll(/<[a-z]+ [^>]*>/g)].map(([tag]) => tag), kerb = tags.findIndex((x) => x.includes('data-region="kerb"'));
    const his = tags.filter((x) => x.includes('land-at')), hers = tags.slice(kerb).filter((x) => x.includes('data-goes="all-out"')).slice(0, 1);
    expect(his.length, form).toBeGreaterThan(0);
    for (const x of his) expect(x, form).not.toContain("z-index");
    expect(hers, form).toHaveLength(1);
    expect(hers[0], form).toContain("z-index:var(--z-live)");
  }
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

// Two eyes, 2026-12-24: the lesson's last step says to read the place's trick, whose sentence a line that was up had folded.
it("the place's sentence stands whole while the lesson asks for it to be read, with a line up", async () => {
  const last = steps().at(-1)!;
  const { store, on } = await page(lesson.run(last.state) as GameState, PhoneFight as ComponentType<ViewProps<Shape>>);
  const stands = () => on.of("span").map((x) => x["data-sentence"]).filter((x) => x !== undefined);
  expect(stands()).toEqual(["folded"]);
  vi.spyOn(store, "lesson").mockReturnValue({ low: true, waits: "order" } as ReturnType<typeof store.lesson>);
  const asked = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(PhoneFight as ComponentType<ViewProps<Shape>>, { box, model: store.getSnapshot().model, send: () => undefined }))));
  expect(asked.of("span").map((x) => x["data-sentence"]).filter((x) => x !== undefined)).toEqual(["stands"]);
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

// Regression (played by thumb, 2026-12-24): after RIDE ON was tapped and the foes' turn was over, the line said what one more
// ride would leave, 67 where it was 20, and the foes' bars had lost their marks, until something else was touched.
describe("a finger that has gone up points at nothing", () => {
  afterEach(() => setInputKind("mouse"));
  const TOUCH = { pointerType: "touch" }, state = position({ line: ["ollie_flip", "ollie_180"], hand: ["boneless", "feeble"], energy: 3 });
  const desk = boxFor({ w: 1728, h: 934 }, "desk");
  if (!desk.ok) throw new Error("1728x934 draws no box");
  type Form = readonly [typeof box, ComponentType<ViewProps<Shape>>];
  const PHONE: Form = [box, PhoneFight as Form[1]], DESK: Form = [desk.box, DeskFight as Form[1]];
  /** The page over again for the store as it stands. */
  const fight = async (store: Store<Shape>, [box, Page] = PHONE) => Object.assign(await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(() => createElement(Page, { box, model: useSnap().model as never, send: (msg) => store.send(msg) }))))), { store });
  type On = Awaited<ReturnType<typeof fight>>;
  /** What the page says once it has reckoned what each card would do: until then a card is without what it brings. */
  const marks = async (on: On) => (await on.after(() => expect.poll(() => ((o) => (ahead.begin(o), o.screen.view !== "encounter" || bringsNow(o).size === o.screen.hand.length))(on.store.getSnapshot().model.obs!)).toBe(true)), { says: on.says(), bars: on.of("span").filter((x) => x["data-scrape"] !== undefined).map((x) => [x["data-scrape"], x["data-falls"]]), ends: on.of("span").filter((x) => x["data-will-hit"] !== undefined).length });
  /** All a browser tells of a tap, and of the mouse it makes up where the page then changes under it. */
  const taps = async (on: On, attr: string, value: string) => {
    setInputKind("touch");
    await on.point(attr, value, TOUCH);
    const held = await marks(on);
    await on.tells("pointerup", TOUCH);
    await on.point("no-such-thing", "", TOUCH);
    await on.focus(attr, value);
    await on.point(attr, value, { pointerType: "mouse" });
    return held;
  };

  it("RIDE ON tapped: once their turn is over the page says what a page that nobody has touched says", async () => {
    const { store } = await page(state, PhoneFight as ComponentType<ViewProps<Shape>>);
    const ride = store.getSnapshot().model.legal.find((l) => l.key === "endTurn:ride")!.key;
    const on = await fight(store), rest = await marks(on), held = await taps(on, "data-action-key", ride as string);
    // Held it says what riding leaves, up again it says what stands.
    expect(held).not.toEqual(rest);
    expect(await marks(on)).toEqual(rest);
    await on.after(() => { store.send({ kind: "act", key: ride }); store.settleNow(); });
    await on.point("no-such-thing", "", { pointerType: "mouse" });
    await on.point("data-action-key", ride as string, { pointerType: "mouse" });
    const after = await marks(on);
    expect(after).toEqual(await marks(await fight(store)));
    expect(after.bars.length).toBeGreaterThan(0);
  });

  // Regression (by mouse, 2026-12-24): it still rests on RIDE ON after the press, and the line said the next ride's 37 where it was 10.
  it.each([["mouse", "desk", DESK], ["keys", "desk", DESK], ["mouse", "phone", PHONE]] as const)("a turn that has gone by leaves nothing pointed at under a mouse at rest (ended by the %s, %s), until it goes off and comes back or a hand's breadth away", async (by, _, form) => {
    const { store } = await page(state, PhoneFight as ComponentType<ViewProps<Shape>>), ride = store.getSnapshot().model.legal.find((l) => l.key === "endTurn:ride")!.key;
    const on = await fight(store, form), mouse = (clientX: number) => ({ pointerType: "mouse", clientX, clientY: 300 }), over = (x: number) => on.moves("data-action-key", ride as string, mouse(x));
    const rest = await marks(on);
    setInputKind(by);
    await on.point("data-action-key", ride as string, mouse(700));
    await over(702);
    expect(await marks(on)).not.toEqual(rest);
    await on.after(() => { store.send({ kind: "act", key: ride }); store.settleNow(); });
    const after = await marks(await fight(store, form));
    expect(await marks(on)).toEqual(after);
    // The page has changed under it, and a hand is never quite still.
    await on.point("no-such-thing", "", mouse(702));
    await on.point("data-action-key", ride as string, mouse(702));
    await over(707);
    expect(await marks(on)).toEqual(after);
    await over(780);
    expect(await marks(on), "a hand's breadth away").not.toEqual(after);
    await on.after(() => { store.send({ kind: "act", key: ride }); store.settleNow(); });
    const last = await marks(await fight(store, form));
    expect(await marks(on)).toEqual(last);
    await on.point("no-such-thing", "", mouse(820));
    await on.point("data-action-key", ride as string, mouse(790));
    expect(await marks(on), "gone off and come back").not.toEqual(last);
  });

  // Regression (2026-12-24): at a desk a click beside a card that is up put it back, and on a phone no tap did.
  it.each([["phone", PHONE], ["desk", DESK]] as const)("a tap on the page beside a card that is up, off the stage, puts it back (%s)", async (_, form) => {
    const { store } = await page(state, PhoneFight as ComponentType<ViewProps<Shape>>), aim = () => store.getSnapshot().model.aim;
    const card = store.getSnapshot().model.legal.flatMap(({ action: a }) => (a.t === "play" ? [a.card as number] : []))[0]!;
    expect(card).toBeGreaterThan(0);
    store.send({ kind: "local", msg: { t: "aim", card } });
    const on = await fight(store, form);
    expect(aim()).toBe(card);
    await on.point("data-region", "fight", TOUCH);
    await on.click({ detail: 1 });
    expect(aim()).toBeNull();
  });

  it("a foe tapped leaves nobody pointed at", async () => {
    const { store } = await page(state, PhoneFight as ComponentType<ViewProps<Shape>>), on = await fight(store), rest = await marks(on);
    const foe = on.of("button").find((x) => x["data-land"] !== undefined)!["data-land"]!;
    expect(await taps(on, "data-land", foe)).not.toEqual(rest);
    expect(await marks(on)).toEqual(rest);
  });
});
