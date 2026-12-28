// A card under a hand: taken up by a click it goes with the mouse, no button held (as asked, 2026-12-24; carried.ts), the
// page is as it would be with the card laid where it is, and the next click, or letting go, does what the page shows. No card
// is lost or laid twice, whatever a hand does.

import { act, createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { Corner } from "../../../../packages/shell/src/ui/Corner.tsx";
import { DragStore, cancelDrags, drags, startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { actsOf } from "../../../../packages/shell/src/ui/Tip.tsx";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { heldPlaces } from "../held-places.tsx";
import type { CourseTurn, DelveState, Model } from "../shape.tsx";
import { DROP, KEY, ZONE } from "../shape.tsx";
import { cellAt, courseOf, layoutOfModel, letGo, sentOff } from "../table.tsx";
import type { Form } from "./drawn.tsx";
import { boxOf, frame, frames, storeAt } from "./drawn.tsx";

// A picture is painted a while after it is asked for, which here is after the page has gone.
vi.mock("../skin/stills.ts", async (real) => ({ ...(await real<typeof import("../skin/stills.ts")>()), askStill: () => {} }));
afterEach(() => {
  cancelDrags();
  setInputKind("mouse");
});

type Point = { readonly x: number; readonly y: number };
type Knot = { readonly attrs: ReadonlyMap<string, string>; readonly style: Readonly<Record<string, unknown>>; readonly all: () => readonly Knot[] };
type Heard = Record<string, ((e: unknown) => void) | undefined>;
const heardBy = (k: Knot): Heard => (k as unknown as Record<string, Heard>)[Object.keys(k).find((x) => x.startsWith("__reactProps"))!]!;
const pointer = ({ x, y }: Point, more: object = {}) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 0, clientX: x, clientY: y, movementX: 4, movementY: 0, detail: 1, stopImmediatePropagation() {}, ...more });

/** What the small page does not know: where a thing stands. */
const stands = <T extends object>(el: T, r: Rect): T => Object.assign(el, { getBoundingClientRect: () => ({ left: r.x, top: r.y, right: r.x + r.w, bottom: r.y + r.h, width: r.w, height: r.h }) });

/** The first fight on a page that stays, under a mouse, with three cards in her hand: the page looks at every place of each ahead. `held`: the keepsakes she has. */
async function fight(form: Form = "desk", held: readonly string[] = []) {
  const box = boxOf(form), save = structuredClone(frame("fight"));
  if (save.inner.screen.screen !== "encounter") throw new Error("no fight");
  Object.assign(save.inner.run, { relics: [...save.inner.run.relics, ...held] });
  const { piles } = save.inner.screen.enc;
  piles.unseen.push(...piles.hand.splice(3).map((h) => h.uid));
  const store = storeAt(save);
  // The small page of `mounted` has no canvas to paint on.
  await mounted(createElement("p"));
  Object.assign(Object.getPrototypeOf(document.body) as object, { getContext: () => null });
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }), createElement(Corner))));
  const obs = engine.observe(save), l = layoutOfModel({ obs, shown: obs, view: { ...engine.present(save), fired: 0 }, legal: obs.legal, aim: null, dug: [], shell: {} } as unknown as Model, box);
  const mid = (r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }): Point => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  const all = () => (document.body as unknown as Knot).all(), one = (attr: string, value: string) => all().find((k) => k.attrs.get(attr) === value);
  const turn = (): CourseTurn => store.obs()!.turn!;
  const flown: number[] = [], seen = new Set<number>([drags.getBack()?.id ?? 0]);
  drags.subscribe(() => {
    const back = drags.getBack();
    if (back === null || seen.has(back.id)) return;
    seen.add(back.id);
    flown.push(back.uid);
  });
  let now = performance.now();
  /** A click of the mouse on what carries this attribute, at this point of the page, `after` ms after the last. */
  const click = async (attr: string, value: string, p: Point, more: { readonly after?: number; readonly pointerType?: string; readonly detail?: number } = {}) => {
    const { after = 2000, ...how } = more;
    now += after;
    let stopped = false;
    const e = pointer(p, { timeStamp: now, ...how, preventDefault() {}, stopImmediatePropagation: () => void (stopped = true) });
    await page.tells("pointermove", e);
    await page.tells("pointerdown", { ...e, stopPropagation() {} });
    await page.tells("click", e);
    if (stopped) return;
    await page.point(attr, value, e);
    await page.click(pointer(p, { timeStamp: now, ...how }));
    await page.after(() => store.settleNow());
  };
  const block = (b: number): Point => mid(cellAt(l.course, b)), hand = mid(l.hand);
  return {
    page, store, l, turn, click, hand, one, all, block,
    len: courseOf(obs)!.len,
    /** Over Wren's ground, on no block and by none. */
    grass: { x: l.course.x + 20, y: l.course.y - 120 },
    uids: obs.legal.flatMap((x) => (x.action.t === "lay" && x.action.at === 0 ? [x.action.card] : [])),
    /** Blocks that take this card of the hand as the row is. */
    takes: (uid: number): readonly number[] => turn().spots[uid]!.flatMap((s, b) => ("key" in s ? [b] : [])),
    row: () => store.obs()!.row.map((x) => [x.uid, x.at]),
    aim: () => store.getSnapshot().model.aim,
    moves: (p: Point) => page.tells("pointermove", pointer(p)),
    up: (uid: number, more: object = {}) => click("data-hand-card", `${uid}`, hand, more),
    onBlock: (b: number, more: object = {}) => click("data-block", `${b}`, block(b), more),
    /** The block from which the card in the air lies for all that the page shows, or null. */
    lies: () => ((k) => (k === undefined ? null : Number(k.attrs.get("data-lands"))))(all().find((k) => k.attrs.has("data-lands"))),
    /** The cards that have flown home since this was last asked. */
    flown: () => flown.splice(0),
    /** The cards of the hand from left to right. */
    hands: () => all().flatMap((k) => (k.attrs.has("data-hand-card") ? [{ uid: Number(k.attrs.get("data-hand-card")), x: Number.parseFloat(String(k.style["left"])) }] : [])).sort((a, b) => a.x - b.x).map((c) => c.uid),
    raised: () => all().filter((k) => k.attrs.has("data-raised")).length,
    framed: () => all().filter((k) => k.attrs.get("data-aimed") === "takes").length,
    /** The hand's places drawn faint. */
    faint: () => all().map((k) => (k as unknown as { textContent: string }).textContent).find((s) => /^\[data-zone="hand"\][^{]*\{ opacity: 0\.3/.test(s)) ?? "",
    says: () => all().filter((k) => k.attrs.has("data-refusal")).map((k) => (k as unknown as { textContent: string }).textContent),
  };
}

describe("a card of the hand taken up by a click of the mouse", () => {
  // As asked, 2026-12-24: "we should show highlights of the acceptable positions".
  it("goes with the mouse, every block that takes it framed, and a click lays it where the page shows it, on a block or beside one", async () => {
    const h = await fight(), [uid, two] = h.uids as [number, number];
    await h.up(uid);
    await h.moves(h.grass);
    expect(drags.get()).toMatchObject({ uid, from: ZONE.hand, carried: true, over: null });
    expect(h.framed()).toBe(h.takes(uid).length);
    const bare = h.page.says();
    for (const b of h.takes(uid)) {
      await h.moves(h.block(b));
      expect([drags.get()?.over, h.lies(), h.row(), h.page.says() === bare]).toEqual([DROP.block(b), b, [], false]);
    }
    const first = h.takes(uid)[0]!, last = cellAt(h.l.course, h.len - 1), beside = { x: last.x + last.w + 30, y: last.y + 20 };
    await h.onBlock(first);
    expect([h.row(), drags.get(), h.flown(), h.aim()]).toEqual([[[uid, first]], null, [], null]);
    await h.up(two);
    await h.moves(beside);
    expect([drags.get()?.over, h.lies()]).toEqual([DROP.near(h.len - 1), h.len - 1]);
    await h.click("data-region", "fight", beside);
    expect(h.row()).toContainEqual([two, h.len - 1]);
  }, 120_000);

  // Regression (2026-12-24): a click on a wolf with a Pick in the air sent the Pick home and opened the wolf's page of the wiki.
  it("goes home and is laid nowhere: by a click past the blocks, by Escape, the other button and whatever opens over the page", async () => {
    const h = await fight(), [uid, two] = h.uids as [number, number], opens = () => ["data-figure-tip", "data-tip"].map((attr) => h.all().filter((k) => k.attrs.has(attr) && !k.attrs.has("data-hand-card") && !actsOf(k as unknown as Element)).length);
    expect(opens().every((n) => n > 0), "with no card in the air each says what it is").toBe(true);
    const ways: readonly (readonly [string, () => Promise<unknown>])[] = [
      ["the grass", () => h.click("data-region", "fight", h.grass)],
      ["the hand", () => h.click("data-zone", "hand", { x: h.l.hand.x + 5, y: h.hand.y })],
      ["Escape", () => h.page.after(() => h.store.cancel())],
      ["the other button", () => h.page.tells("pointerdown", pointer(h.block(1), { button: 2, stopPropagation() {} }))],
      ["a window that loses the focus", () => h.page.tells("blur", {})],
      ["its own place", () => h.up(uid)],
      ["a drawer", () => h.page.after(() => h.store.send({ kind: "drawer", open: "deck" }))],
    ];
    for (const [how, does] of ways) {
      await h.up(uid);
      await h.moves(h.block(1));
      expect([how, h.lies(), opens()]).toEqual([how, 1, [0, 0]]);
      await does();
      expect([how, drags.get()?.uid ?? null, h.lies(), h.row()]).toEqual([how, null, null, []]);
    }
    // 2026-12-19: one let go away from every block with the button held went home without a word.
    const card = { uid, from: ZONE.hand, ...h.grass, grab: { x: 10, y: 10 }, w: 96, h: 134, over: null };
    expect(h.says()).toEqual([]);
    await h.page.after(() => {
      for (const at of [{ ...card, ...h.hand }, card, null]) drags.set(at);
      drags.springBack(card);
    });
    expect(h.says()).toEqual([expect.stringMatching(/block/)]);
  }, 120_000);

  // 2026-12-09: with the keyboard alone no card could be laid.
  it("is reached by a key and picked up by one, and then each block that takes it is a button", async () => {
    const h = await fight(), [uid] = h.uids as [number], card = h.one("data-hand-card", `${uid}`)!;
    for (const later of ["requestAnimationFrame", "cancelAnimationFrame"]) vi.stubGlobal(later, () => 0);
    await h.page.after(() => heardBy(card)["onKeyDown"]!({ key: "Enter", ctrlKey: false, metaKey: false, altKey: false, preventDefault() {}, currentTarget: card, nativeEvent: {} }));
    expect([card.attrs.get("role"), card.attrs.get("tabindex"), drags.get(), h.aim(), h.all().filter((k) => k.attrs.get("data-action-key")?.startsWith(`lay:${uid}@`)).length]).toEqual(["button", "0", null, uid, h.takes(uid).length]);
  }, 120_000);

  it("is home before WORK, UNDO and the corner do their work", async () => {
    const h = await fight(), [one, two] = h.uids as [number, number], first = h.takes(one)[0]!, turn = h.store.obs()!.inner.screen;
    await h.up(one);
    await h.onBlock(first);
    for (const [control, value] of [["data-control", "undo"], ["data-control", "settings"], ["data-action-key", KEY.work]] as const) {
      await h.up(two);
      await h.moves(h.block(2));
      await h.click(control, value, h.grass);
      expect([value, drags.get(), h.aim(), h.row()]).toEqual([value, null, null, []]);
      if (value !== "settings") continue;
      expect(h.store.getSnapshot().shell.drawer).toBe("settings");
      await h.page.after(() => h.store.cancel());
      await h.up(one);
      await h.onBlock(first);
    }
    expect(h.store.obs()!.inner.screen).not.toEqual(turn);
  }, 120_000);

  it("stays raised in its place for a finger's tap and for the keys, and a tap on a block lays it", async () => {
    const h = await fight("phone"), [uid] = h.uids as [number], first = h.takes(uid)[0]!;
    setInputKind("touch");
    await h.up(uid, { pointerType: "touch" });
    expect([drags.get(), h.aim()]).toEqual([null, uid]);
    await h.click("data-action-key", KEY.lay(uid, first), h.block(first), { pointerType: "touch" });
    expect(h.row()).toEqual([[uid, first]]);
    await h.click("data-action-key", KEY.lift(uid), h.block(first), { pointerType: "touch" });
    expect([h.row(), drags.get()]).toEqual([[], null]);
    setInputKind("keys");
    await h.up(uid, { detail: 0 });
    expect([drags.get(), h.aim()]).toEqual([null, uid]);
  }, 120_000);
});

describe("a card laid on a block, taken up by a click of the mouse", () => {
  it("goes with the mouse: to another block, into another's place, and back into the hand", async () => {
    const h = await fight(), [uid, other] = h.uids as [number, number], from = h.takes(uid)[0]!, take = (at: number) => h.click("data-action-key", KEY.lift(uid), h.block(at));
    await h.up(uid);
    await h.onBlock(from);
    await take(from);
    expect([drags.get(), h.row()]).toMatchObject([{ uid, from: ZONE.block(from), carried: true }, [[uid, from]]]);
    await h.onBlock(from + 1);
    expect([h.row(), drags.get(), h.aim()]).toEqual([[[uid, from + 1]], null, null]);
    await h.up(other);
    await h.onBlock(from + 2);
    await take(from + 1);
    await h.onBlock(from + 2);
    expect(h.store.obs()!.row.find((x) => x.uid === uid)?.at).toBe(from + 2);
    expect(h.row()).toHaveLength(2);
    await take(from + 2);
    await h.click("data-region", "fight", h.grass);
    expect([h.row().map(([x]) => x), drags.get()]).toEqual([[other], null]);
  }, 120_000);
});

// BRIEF 5.182, 2026-12-25: "The order stays", "what lets one keep a card has a place beside the hand, and the card is dragged
// there, at any moment of the turn. END TURN then asks nothing."
describe("the hand in the player's own order", () => {
  it("keeps for the next turn the card laid in her pocket, though another came first, by WORK and by E", async () => {
    for (const press of ["WORK", "E"]) {
      const h = await fight("desk", ["delve_saltpouch"]), [one, two, last] = h.hands() as [number, number, number], pocket = { x: h.l.hand.x + 5, y: h.hand.y };
      expect(h.all().filter((k) => k.attrs.has("data-pocket")), press).toHaveLength(1);
      await h.up(last);
      await h.click("data-zone", "hand", pocket);
      expect([press, h.hands(), h.row(), drags.get(), h.says()]).toEqual([press, [last, one, two], [], null, []]);
      if (press === "WORK") await h.click("data-action-key", KEY.work, h.grass);
      else await h.page.after(() => (client.views.keys!({ key: "e", ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent, h.store.getSnapshot().model, (x) => h.store.send(x)), h.store.settleNow()));
      const now = h.hands();
      expect([press, now[0], now.includes(one) || now.includes(two), now.length > 1]).toEqual([press, last, false, true]);
    }
  }, 120_000);
});

// Regression (`yard playable`, 2026-12-24): a card pressed within half a second of being laid stayed where it lay; and the second
// click of a double click laid the card it had taken up, or took back the one it had laid.
it("the second of two quick clicks does nothing, and a card just laid can be taken up at once", async () => {
  const h = await fight(), [uid] = h.uids as [number], p = { x: h.block(1).x, y: h.l.course.y + 40 };
  await h.click("data-hand-card", `${uid}`, p);
  await h.click("data-block", "1", { x: p.x + 5, y: p.y + 3 }, { after: 150 });
  expect([h.row(), drags.get(), h.aim(), h.says()], "taken up twice").toEqual([[], null, null, []]);
  await h.up(uid);
  await h.onBlock(1);
  const lift = (after: number) => h.click("data-action-key", KEY.lift(uid), h.block(1), { after });
  await lift(150);
  expect([h.row(), drags.get()], "the second of the two that laid it").toEqual([[[uid, 1]], null]);
  await lift(900);
  expect([h.row(), drags.get()], "a press of its own").toMatchObject([[[uid, 1]], { uid, carried: true }]);
}, 120_000);

// Regression (2026-12-24): the card in the air lay over WORK, two blocks wide over all of it, and the page's numbers counted it
// out of the row, 62 health, though the press works the row as it lay and left her 56.
it("over WORK a card in the air is seen through, and every number is what the press will do", async () => {
  const h = await fight(), { work } = h.l, onWork = { x: work.x + work.w / 2, y: work.y + work.h / 2 }, text = (k: Knot): string => (k as unknown as { textContent: string }).textContent;
  Object.assign(document, { querySelectorAll: (what: string) => (what.startsWith("button") ? [stands(h.one("data-action-key", KEY.work)!, work)] : []) });
  const sums = () => h.all().filter((k) => k.attrs.has("data-plate-of") || k.attrs.has("data-intent-of")).map(text), seen = () => Number(h.page.styles("data-drag-ghost")[0]!["opacity"]), bare = sums();
  let laid = -1, asItIs = bare;
  for (const uid of h.uids) {
    await h.up(uid);
    await h.moves(h.grass);
    expect(seen()).toBe(1);
    await h.moves(onWork);
    expect([seen() < 0.5, sums()], "one of the hand").toEqual([true, bare]);
    await h.onBlock(h.takes(uid)[0]!);
    asItIs = sums();
    if (JSON.stringify(asItIs) !== JSON.stringify(bare) && (laid = uid)) break;
    await h.page.after(() => (h.store.press(KEY.lift(uid)), h.store.settleNow()));
  }
  expect(laid, "a card that changes a number").toBeGreaterThan(0);
  await h.click("data-action-key", KEY.lift(laid), h.block(h.row()[0]![1]!));
  await h.moves(h.grass);
  expect(sums(), "over the grass it goes back into the hand").toEqual(bare);
  await h.moves(onWork);
  expect(sums(), "over WORK it lies where it lay").toEqual(asItIs);
}, 120_000);

// Regression (2026-12-24): the press asked which card the pointer read as the page was last drawn. With a move and a press
// before the next picture of a busy page it lifted the card read before: a Pick 336 px away for the Mattock pressed. And a
// card let go beside a block was laid on none.
it("a drag lifts the card that is pressed, and let go beside a block it is laid on the nearest", async () => {
  const h = await fight(), last = cellAt(h.l.course, h.len - 1), to = { x: last.x + last.w + 30, y: last.y + 20 };
  const zone = stands(h.one("data-zone", ZONE.hand)!, h.l.hand), cards = zone.all().filter((k) => k.attrs.has("data-hand-card")), n = 1, uid = Number(cards[n]!.attrs.get("data-hand-card"));
  // Where each stands with none looked at.
  const lefts = cards.map((k) => Number.parseFloat(String(k.style["left"])) + 40), across = (i: number): number => lefts[i]!, told = (i: number) => ({ ...pointer({ x: across(i), y: 60 }), type: "pointermove", target: zone, currentTarget: { contains: () => true, getBoundingClientRect: () => ({ left: 0, top: 0 }) } });
  Object.assign(document, {
    querySelectorAll: (what: string) => (what === "[data-drop]" ? Array.from({ length: h.len }, (_, b) => stands({ dataset: { drop: DROP.block(b), dropBy: "pointer" }, parentElement: null }, cellAt(h.l.course, b))) : []),
    querySelector: (what: string) => (what === '[data-zone="hand"]' ? zone : null),
  });
  await act(async () => heardBy(zone)["onPointerMove"]!(told(0)));
  const card = stands(cards[n]!, { x: h.hand.x - 50, y: h.hand.y - 70, w: 100, h: 140 }), face = card.all().find((k) => k.attrs.get("data-card-zone") === ZONE.hand)!;
  const e = { ...pointer(h.hand, { buttons: 1, target: document.body, currentTarget: face }), type: "pointerdown", preventDefault() {}, stopPropagation() {} };
  await act(async () => {
    heardBy(zone)["onPointerMove"]!(told(n));
    heardBy(face)["onPointerDown"]!({ ...e, nativeEvent: e });
  });
  await h.page.tells("pointermove", pointer(to, { buttons: 1 }));
  expect([drags.get()?.uid, drags.get()?.over, h.lies()]).toEqual([uid, DROP.near(h.len - 1), h.len - 1]);
  await h.page.tells("pointerup", pointer(to));
  await h.page.after(() => h.store.settleNow());
  expect(h.row()).toEqual([[uid, h.len - 1]]);
}, 120_000);

describe("where a card lies as it is let go", () => {
  const spot = (uid: number, at: number) => ({ key: KEY.lay(uid, at) }), no = (why: string) => ({ why });
  const turnOf = (wide: number, spots: readonly object[]) => ({ widths: { 7: wide }, moves: {}, onThing: {}, spots: { 7: spots } }) as unknown as CourseTurn;

  // Regression (2026-12-22 and 12-24): a Mattock let go over blocks 2 and 3 was laid on 3 and 4, and one taken at its end was laid
  // under the pointer.
  it("is by its own middle, one, two or three blocks wide, taken at either end or in the middle", () => {
    const block = (b: number): Rect => ({ x: 200 + 110 * b, y: 300, w: 100, h: 140 });
    for (const wide of [1, 2, 3]) for (const by of [0.03, 0.5, 0.97]) for (let first = 0; first + wide <= 6; first++) {
      const win = new EventTarget(), store = new DragStore(), card = { x: 500, y: 700, w: 110 * wide - 10, h: 200 };
      vi.stubGlobal("window", win);
      vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible", querySelector: () => null, querySelectorAll: () => Array.from({ length: 6 }, (_, b) => stands({ dataset: { drop: DROP.block(b) }, parentElement: null }, block(b))) }));
      vi.stubGlobal("getComputedStyle", () => ({}));
      const turn = turnOf(wide, Array.from({ length: 6 }, (_, at) => (at + wide <= 6 ? spot(7, at) : no("It runs past the end."))));
      const mouse = (type: string, x: number, y: number) => Object.assign(new Event(type), pointer({ x, y }, { buttons: 1 }), { stopImmediatePropagation: undefined });
      const press = { x: card.x + by * card.w, y: 790 }, by0 = block(first).x - card.x;
      let laid: ReturnType<typeof letGo> = null;
      startDrag({ uid: 7, from: ZONE.hand, event: mouse("pointerdown", press.x, press.y) as unknown as PointerEvent, card, blocked: () => false, onDrop: (_, _on, held) => ((laid = letGo(turn, held)), "taken"), store });
      // A little to either side of the blocks it is meant for.
      for (const side of [-30, 0, 30]) win.dispatchEvent(mouse("pointermove", press.x + by0 + side, 380));
      win.dispatchEvent(mouse("pointerup", press.x + by0 + 30, 380));
      expect(laid, `${wide} wide, taken at ${by}, over blocks from ${first}`).toEqual(spot(7, first));
      vi.unstubAllGlobals();
    }
  });

  // As asked, 2026-12-23: "A card let go near a block lands on it. From the top of the blocks down to the hand, the nearest free
  // block takes it."
  it("is the nearest block that takes it where the one under it refuses, and it says why only where none does", () => {
    const held = (over: string) => ({ uid: 7, over, on: { x: 500, w: 100 }, x: 550 });
    const some = turnOf(1, [spot(7, 0), spot(7, 1), no("Block 3 is frozen."), no("Block 4 is frozen."), no("Block 5 is frozen.")]), none = turnOf(1, [no("Block 1 is frozen."), no("Block 2 is frozen.")]);
    for (const over of [DROP.block(4), DROP.near(4), DROP.block(2), DROP.block(1)]) expect(letGo(some, held(over)), over).toEqual(spot(7, 1));
    expect([letGo(none, held(DROP.block(1))), letGo(none, held(DROP.near(0)))]).toEqual([{ why: "Block 2 is frozen.", at: 1 }, { why: "Block 1 is frozen.", at: 0 }]);
  });

  // Regression (a player, 2026-12-28): let go over a Cairn on block 1 a wall went to block 5, and nothing said why.
  it("says what kept it from the block it was let go on, where it goes further off than beside that", () => {
    const f = foeFight([{ key: "wolf" }], [{ stands: "digin" }, { stands: "wall" }, { stands: "wall" }, null, null, "wall"], { len: 6, meadow: true }), { spots, moves, widths, onThing } = engine.observe({ inner: f.s, row: [] }).turn!, uid = Number(f.uids[5]);
    const over = (at: number) => sentOff({ spots, moves, widths, onThing }, { uid, over: DROP.block(at), on: { x: 500, w: 100 }, x: 550 });
    expect([over(0), over(1)]).toEqual([{ why: "Hunker Down is on block 1", at: 0 }, { why: "Drystone Wall is on block 2", at: 1 }]);
    expect([over(2), over(3)]).toEqual([null, null]);
  });
});

const go = (s: DelveState, key: Parameters<typeof engine.step>[1]): DelveState => {
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(r.reason);
  return r.state;
};

// Regressions (2026-12-24, by mouse): over the thing it was held on One Last Job said "x5" and no sum; Both Hands counted levels
// that came after its hit; Elbow Grease said "Hit 50x2" of three hits on two foes. 2026-12-25: a Hammer said "5x2" where four hits come.
it("a card held over a block, or over a thing, says the hits that laying it there then makes", () => {
  let read = 0, jobs = 0;
  const wrong: string[] = [];
  // A card on a thing has it hit (`on`); every other says its own hits.
  for (const k of (Object.keys(KINDS) as KindKey[]).filter((x) => game.content.cards[kindId(x)] !== undefined && (KINDS[x].type === "attack" || "on" in KINDS[x].course))) {
    const f = foeFight([{ key: "tender2", hp: 400, full: 400 }], ["on" in KINDS[k].course ? { stands: "foot" } : { stands: "guide" }, null, null, null, null, null, k], { len: 6, meadow: true });
    const s: DelveState = { inner: f.s, row: [] }, uid = Number(f.uids[6]), o = engine.observe(s), m = { obs: o, shown: o, view: { ...engine.present(s), fired: 0 }, legal: o.legal, aim: null, dug: [], shell: {} } as unknown as Model;
    for (const g of heldPlaces(m, uid).gains) {
      const [, n, times] = /^(?:Hit )?(\d+)(?:×(\d+))?$/.exec(g.says) ?? [], r = engine.step(s, KEY.lay(uid, g.at));
      if (n === undefined || !r.ok) continue;
      const { dealt } = engine.observe(r.state).turn!, on = f.uids[g.at], hits = dealt[uid]?.length ? dealt[uid] : on === null || on === undefined ? [] : (dealt[Number(on)] ?? []);
      if (hits.length === 0) continue;
      read++;
      if (on !== null && on !== undefined) jobs++;
      // Hits that differ are one sum; of hits alike it says how many.
      const each = hits.map((d) => d.amount), same = each.every((x) => x === Number(n)), says = times === undefined ? each.reduce((a, b) => a + b, 0) === Number(n) : same && hits.length === Number(times);
      if (!says) wrong.push(`${k} over block ${g.at + 1}: says ${g.says}, deals ${each}`);
    }
  }
  expect(wrong).toEqual([]);
  expect([read > 15, jobs > 0]).toEqual([true, true]);
});

// As asked, 2026-12-22: the order of the cards on the course is the game, and a card already laid could not be moved.
it("never loses a card and never lays one twice, whatever is put where", () => {
  let a = 77, took = 0, gone = 0;
  const roll = (): number => (a = (a * 48271) % 2147483647) / 2147483647;
  for (const { id, s: s0 } of frames().filter((f, i) => f.id.startsWith("encounter-") && i % 6 === 0)) {
    const { widths, course: { len } } = engine.observe(s0).turn!, hand = s0.inner.screen.screen === "encounter" ? s0.inner.screen.enc.piles.hand.map((x) => x.uid as unknown as number) : [];
    let s = s0;
    for (let n = 0; n < 300; n++) {
      const uid = hand[Math.floor(roll() * hand.length)]!, at = Math.floor(roll() * (len + 1)), k = roll(), key = k < 0.6 ? KEY.move(uid, at) : k < 0.9 ? KEY.lay(uid, at) : KEY.lift(uid), r = engine.step(s, key);
      if (!r.ok) continue;
      took++;
      gone += Math.max(0, s.row.length - r.state.row.length);
      const { row } = r.state, on = row.flatMap((l) => Array.from({ length: widths[l.uid] ?? 1 }, (_, i) => l.at + i));
      expect([r.state.inner === s.inner || JSON.stringify(r.state.inner) === JSON.stringify(s.inner), new Set(row.map((l) => l.uid)).size === row.length, row.every((l) => hand.includes(l.uid)), new Set(on).size === on.length, on.every((b) => b >= 0 && b < len)], `${id}: ${key} on ${JSON.stringify(s.row)}`).toEqual([true, true, true, true, true]);
      // A Work is a step of the whole fight: the pack is asked of one row in twelve.
      if (took % 12 === 0) expect(engine.step(r.state, KEY.work).ok, `${id}: ${key} leaves a row the pack takes`).toBe(true);
      s = r.state;
    }
  }
  expect([took > 500, gone > 20]).toEqual([true, true]);
});
