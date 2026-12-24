// A card a click of the mouse takes up goes on with the mouse, no button held (as asked, 2026-12-24; carried.ts): over a
// block the page is as it would be with the card laid there, and the next click does what the page shows. The shell's own
// hand is tested so in packages/shell/test/hand-carry.test.tsx.
//
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/hand-carried.test.tsx

import { act, createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { Corner } from "../../../../packages/shell/src/ui/Corner.tsx";
import type { DragState } from "../../../../packages/shell/src/ui/drag.ts";
import { cancelDrags, drags } from "../../../../packages/shell/src/ui/drag.ts";
import { actsOf } from "../../../../packages/shell/src/ui/Tip.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { ON_KEY, goesTo, groundIn, placeUnder } from "../carried.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { CourseTurn, DelveState, Model, Shape } from "../shape.tsx";
import { DROP, KEY, ZONE } from "../shape.tsx";
import { cellAt, courseOf, layoutOfModel } from "../table.tsx";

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

/** The first fight on a page that stays, under a mouse. */
async function fight(form: "desk" | "phone" = "desk") {
  const at = form === "desk" ? boxFor({ w: 1440, h: 900 }, "desk", client.fillsWindow) : boxFor({ w: 844, h: 390 }, "phone", client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  const save = structuredClone(client.frames.scripted(null).find((f) => f.id === "fight")!.save) as DelveState;
  store.loadFixture(save);
  store.settleNow();
  // The small page of `mounted` has no canvas to paint on.
  await mounted(createElement("p"));
  Object.assign(Object.getPrototypeOf(document.body) as object, { getContext: () => null });
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(Page, { box: at.box }), createElement(Corner))));
  const obs = engine.observe(save), l = layoutOfModel({ obs, shown: obs, view: { ...engine.present(save), fired: 0 }, legal: obs.legal, aim: null, dug: [], shell: {} } as unknown as Model, at.box);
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
    raised: () => all().filter((k) => k.attrs.has("data-raised")).length,
    framed: () => all().filter((k) => k.attrs.get("data-aimed") === "takes").length,
    /** The hand's places drawn faint. */
    faint: () => all().map((k) => (k as unknown as { textContent: string }).textContent).find((s) => /^\[data-zone="hand"\][^{]*\{ opacity: 0\.3/.test(s)) ?? "",
    says: () => all().filter((k) => k.attrs.has("data-refusal")).map((k) => (k as unknown as { textContent: string }).textContent),
  };
}

describe("a card of the hand taken up by a click of the mouse", () => {
  it("goes with the mouse, its place in the row open, every block that takes it framed, and nobody else rises", async () => {
    const h = await fight(), [uid] = h.uids as [number];
    await h.up(uid);
    expect(drags.get()).toMatchObject({ uid, from: ZONE.hand, carried: true, over: null });
    expect([h.raised(), h.framed(), h.one("data-hand-card", `${uid}`)!.attrs.get("aria-pressed")]).toEqual([0, h.takes(uid).length, "false"]);
    expect(h.faint()).toContain(`[data-card-uid="${uid}"]`);
    await h.moves(h.grass);
    expect(drags.get()).toMatchObject({ ...h.grass, over: null });
    // The pointer along the row reads no other card meanwhile.
    const zone = h.one("data-zone", "hand")!, over = h.all().filter((k) => k.attrs.has("data-hand-card"))[3]!;
    await act(async () => heardBy(zone)["onPointerMove"]!({ ...pointer({ x: Number.parseFloat(String(over.style["left"])) + 40, y: 60 }), type: "pointermove", target: zone, currentTarget: { contains: () => true } }));
    expect(h.raised()).toBe(0);
  }, 120_000);

  it("lies on a block under it with its numbers in the sum, and the next click lays it there", async () => {
    const h = await fight(), [uid] = h.uids as [number], shown = () => h.page.says();
    await h.up(uid);
    await h.moves(h.grass);
    const bare = shown(), seen: string[] = [];
    for (const b of h.takes(uid).slice(0, 3)) {
      await h.moves(h.block(b));
      expect([drags.get()?.over, h.lies(), h.row()]).toEqual([DROP.block(b), b, []]);
      seen.push(shown());
    }
    expect(seen).not.toContain(bare);
    const last = h.takes(uid).slice(0, 3).at(-1)!;
    await h.onBlock(last);
    expect([h.row(), drags.get(), h.flown(), h.aim()]).toEqual([[[uid, last]], null, [], null]);
  }, 120_000);

  it("goes home from the grass and from the hand, and nothing is laid", async () => {
    const h = await fight(), [uid] = h.uids as [number];
    await h.up(uid);
    await h.click("data-region", "fight", h.grass);
    expect([h.row(), drags.get(), h.flown(), h.aim(), h.says()]).toEqual([[], null, [uid], null, ["Lay it on a block."]]);
    await h.up(uid);
    await h.click("data-zone", "hand", { x: h.l.hand.x + 5, y: h.hand.y });
    expect([h.row(), drags.get(), h.aim()]).toEqual([[], null, null]);
  }, 120_000);

  // Regression (2026-12-24): a click on a wolf with a Pick in the air sent the Pick home and opened the wolf's page of the wiki
  // over the fight. A click on what explains itself opens its page where nothing says the click is its own (ui/Tip.tsx).
  it("goes home from a foe and from a count too, and the click opens no page of theirs", async () => {
    const h = await fight(), [uid] = h.uids as [number], own = () => ["data-figure-tip", "data-tip"].map((attr) => h.all().filter((k) => k.attrs.has(attr) && !k.attrs.has("data-hand-card")).filter((k) => !actsOf(k as unknown as Element)).length);
    expect(own().every((n) => n > 0), "with no card in the air each says what it is").toBe(true);
    await h.up(uid);
    expect(own(), "with one in the air").toEqual([0, 0]);
    await h.click("data-region", "fight", h.grass);
    expect(own().every((n) => n > 0)).toBe(true);
  }, 120_000);

  it("is laid by the block it is beside, as a dragged one is, which the page shows before the click", async () => {
    const h = await fight(), [uid] = h.uids as [number], b = h.takes(uid).at(-1)!, right = cellAt(h.l.course, b), p = { x: right.x + right.w + 30, y: right.y + 20 };
    if (b !== h.len - 1) throw new Error("the last block takes it here");
    await h.up(uid);
    await h.moves(p);
    expect([drags.get()?.over, h.lies()]).toEqual([DROP.near(b), b]);
    await h.click("data-region", "fight", p);
    expect(h.row()).toEqual([[uid, b]]);
  }, 120_000);

  it("is laid by no second of two quick clicks, though it lies there by a block", async () => {
    const h = await fight(), [uid] = h.uids as [number], p = { x: h.block(1).x, y: h.l.course.y + 40 };
    // The click that takes it up falls by the blocks, where a raised card stands before them.
    await h.click("data-hand-card", `${uid}`, p);
    expect(drags.get()).toMatchObject({ carried: true, over: null });
    await h.click("data-block", "1", { x: p.x + 5, y: p.y + 3 }, { after: 150 });
    expect([h.row(), drags.get(), h.aim(), h.says()]).toEqual([[], null, null, []]);
  }, 120_000);

  it("is put back by Escape, the other button, a window that loses the focus and what opens over the page", async () => {
    const h = await fight(), [uid] = h.uids as [number];
    const ways: readonly (readonly [string, () => Promise<unknown>])[] = [
      ["Escape", () => h.page.after(() => h.store.cancel())],
      ["the other button", () => h.page.tells("pointerdown", pointer(h.block(1), { button: 2, stopPropagation() {} }))],
      ["blur", () => h.page.tells("blur", {})],
      ["a drawer", () => h.page.after(() => h.store.send({ kind: "drawer", open: "deck" }))],
    ];
    for (const [how, does] of ways) {
      await h.up(uid);
      await h.moves(h.block(1));
      expect([how, h.lies()]).toEqual([how, 1]);
      await does();
      expect([how, drags.get(), h.flown(), h.aim(), h.lies(), h.row()]).toEqual([how, null, [uid], null, null, []]);
    }
  }, 120_000);

  it("gives its place to another card that is clicked, and is put back by a click on its own", async () => {
    const h = await fight(), [one, two] = h.uids as [number, number];
    await h.up(one);
    await h.moves(h.grass);
    await h.up(two);
    expect([drags.get()?.uid, drags.get()?.carried, h.flown(), h.aim()]).toEqual([two, true, [one], two]);
    await h.up(two);
    expect([drags.get(), h.flown(), h.aim(), h.row()]).toEqual([null, [two], null, []]);
  }, 120_000);

  it("is home before WORK, UNDO and the corner do their work", async () => {
    const h = await fight(), [one, two] = h.uids as [number, number], first = h.takes(one)[0]!;
    await h.up(one);
    await h.onBlock(first);
    // UNDO: the card laid before is in the hand again, and not the one that was up.
    await h.up(two);
    await h.moves(h.block(2));
    await h.click("data-control", "undo", h.grass);
    expect([h.row(), drags.get(), h.flown(), h.aim()]).toEqual([[], null, [two], null]);
    await h.up(two);
    await h.click("data-control", "settings", h.grass);
    expect([drags.get(), h.aim(), h.store.getSnapshot().shell.drawer]).toEqual([null, null, "settings"]);
    await h.page.after(() => h.store.cancel());
    await h.up(one);
    await h.onBlock(first);
    const turn = h.store.obs()!.inner.screen;
    await h.up(two);
    await h.moves(h.block(2));
    await h.click("data-action-key", KEY.work, h.grass);
    expect([drags.get(), h.aim(), h.store.obs()!.row]).toEqual([null, null, []]);
    expect(h.store.obs()!.inner.screen).not.toEqual(turn);
  }, 120_000);

  it("stays raised in its place for a finger's tap and for the keys, and a tap on a block lays it", async () => {
    const h = await fight(), [uid] = h.uids as [number], first = h.takes(uid)[0]!;
    setInputKind("touch");
    await h.up(uid, { pointerType: "touch" });
    expect([drags.get(), h.aim(), h.one("data-hand-card", `${uid}`)!.attrs.get("aria-pressed")]).toEqual([null, uid, "true"]);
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
  /** The first card laid on the first block that takes it. */
  async function laid() {
    const h = await fight(), [uid, other] = h.uids as [number, number], from = h.takes(uid)[0]!;
    await h.up(uid);
    await h.onBlock(from);
    expect(h.row()).toEqual([[uid, from]]);
    return { ...h, uid, other, from, take: (more: object = {}) => h.click("data-action-key", KEY.lift(uid), h.block(from), more) };
  }

  it("goes with the mouse, and a click lays it on another block", async () => {
    const h = await laid(), to = h.from + 1;
    await h.take();
    expect([drags.get(), h.aim(), h.row()]).toMatchObject([{ uid: h.uid, from: ZONE.block(h.from), carried: true }, h.uid, [[h.uid, h.from]]]);
    await h.moves(h.block(to));
    await h.onBlock(to);
    expect([h.row(), drags.get(), h.aim()]).toEqual([[[h.uid, to]], null, null]);
  }, 120_000);

  it("changes places with another, as a dragged one does", async () => {
    const h = await laid(), to = h.from + 1;
    await h.up(h.other);
    await h.onBlock(to);
    const s = h.turn().moves[h.uid]![to]!;
    if (!("key" in s)) throw new Error("it takes it");
    await h.take();
    await h.onBlock(to);
    expect(h.store.obs()!.row.find((x) => x.uid === h.uid)?.at).toBe(to);
  }, 120_000);

  it("goes back into the hand by a click over the hand or the grass", async () => {
    const h = await laid();
    await h.take();
    await h.moves(h.hand);
    expect([h.lies(), h.one("data-hand-card", `${h.uid}`) !== undefined]).toEqual([null, true]);
    await h.click("data-hand-card", `${h.other}`, h.hand);
    expect([h.row(), drags.get(), h.aim()]).toEqual([[], null, null]);
  }, 120_000);

  it("lies where it lay after two quick clicks, and after Escape", async () => {
    const h = await laid();
    await h.take();
    await h.take({ after: 150 });
    expect([h.row(), drags.get(), h.aim()]).toEqual([[[h.uid, h.from]], null, null]);
    await h.take();
    await h.moves(h.block(h.from + 2));
    await h.page.after(() => h.store.cancel());
    expect([h.row(), drags.get(), h.flown(), h.aim()]).toEqual([[[h.uid, h.from]], null, [h.uid, h.uid], null]);
  }, 120_000);
});

describe("a card that goes with the mouse, over WORK", () => {
  const text = (k: Knot): string => (k as unknown as { textContent: string }).textContent;
  /** The first fight, whose page knows where WORK stands; the sums on it, and how much of the card in the air is seen. */
  async function byWork() {
    const h = await fight(), { work } = h.l, onWork = { x: work.x + work.w / 2, y: work.y + work.h / 2 };
    const key = () => stands(h.one("data-action-key", KEY.work)!, work);
    Object.assign(document, { querySelectorAll: (what: string) => (what.startsWith("button") ? [key()] : []) });
    return {
      ...h, onWork,
      /** What the turn would leave of her and of each foe, and what each foe will do. */
      sums: () => h.all().filter((k) => k.attrs.has("data-plate-of") || k.attrs.has("data-intent-of")).map(text),
      /** What the card in the air would come to on the blocks, and leave of the ore. */
      would: () => h.all().filter((k) => k.attrs.has("data-gains") || k.attrs.has("data-ore-left")).map(text),
      seen: () => Number(h.page.styles("data-drag-ghost")[0]!["opacity"]),
      press: () => h.click("data-action-key", KEY.work, onWork),
    };
  }

  // Regression (2026-12-24): the card in the air lay over WORK, two blocks wide over all of it, and the ore's number was the
  // one it would leave, though the press lays no card.
  it("is seen through, and no number counts one out of the hand", async () => {
    const h = await byWork(), asItIs = h.sums();
    expect(asItIs.length).toBeGreaterThan(2);
    let digs: number | null = null;
    for (const uid of h.uids) {
      await h.up(uid);
      await h.moves(h.grass);
      if (h.would().length > 0) digs = uid;
      if (digs !== null) break;
      await h.up(uid);
    }
    expect([digs === null, h.seen()], "over the grass").toEqual([false, 1]);
    const framed = h.framed();
    await h.moves(h.onWork);
    expect([drags.get()?.carried, h.sums(), h.would(), h.framed()]).toEqual([true, asItIs, [], framed]);
    expect(h.seen(), "WORK is read through the card").toBeLessThan(0.5);
    await h.moves(h.grass);
    expect([h.seen(), h.would().length > 0]).toEqual([1, true]);
  }, 120_000);

  // Regression (2026-12-24): with a card of the row carried onto WORK the page said what the Work leaves without it, 62 health,
  // and the press left her 56, for the card is on its block again first.
  it("counts where it lies, one taken up from its block, which is what the press fires", async () => {
    const h = await byWork(), bare = h.sums();
    let laid: number | null = null;
    for (const uid of h.uids) {
      await h.up(uid);
      await h.onBlock(h.takes(uid)[0]!);
      laid = uid;
      if (JSON.stringify(h.sums()) !== JSON.stringify(bare)) break;
      await h.page.after(() => (h.store.press(KEY.lift(uid)), h.store.settleNow()));
      laid = null;
    }
    if (laid === null) throw new Error("no card changes a sum");
    const asItIs = h.sums(), [[, at]] = h.row() as [[number, number]], lies = () => h.all().find((k) => k.attrs.get("data-laid") === `${laid}`)!.all().find((k) => k.attrs.get("data-card-uid") === `${laid}`) !== undefined;
    await h.click("data-action-key", KEY.lift(laid), h.block(at));
    await h.moves(h.grass);
    expect(h.sums(), "over the grass it goes back into the hand").toEqual(bare);
    await h.moves(h.onWork);
    expect([drags.get()?.carried, h.sums(), lies()]).toEqual([true, asItIs, true]);
    expect(h.seen()).toBeLessThan(0.5);
    const fired = vi.spyOn(h.store, "send");
    await h.press();
    expect([fired.mock.calls.flatMap(([i]) => (i.kind === "act" ? [i.key] : [])), drags.get(), h.store.obs()!.row]).toEqual([[KEY.work], null, []]);
  }, 120_000);
});

// Regression (2026-12-24): since the blocks go by the pointer, the shell asked about near places of none of them, and a card
// let go beside a block was laid on none.
it("a card dragged and let go beside a block is laid on the nearest", async () => {
  const h = await fight(), [uid] = h.uids as [number], last = cellAt(h.l.course, h.len - 1), to = { x: last.x + last.w + 30, y: last.y + 20 };
  const hand = stands(h.one("data-zone", ZONE.hand)!, h.l.hand), card = stands(h.one("data-hand-card", `${uid}`)!, { x: h.hand.x - 50, y: h.hand.y - 70, w: 100, h: 140 }), face = card.all().find((k) => k.attrs.get("data-card-zone") === ZONE.hand)!;
  Object.assign(document, {
    querySelectorAll: (what: string) => (what === "[data-drop]" ? Array.from({ length: h.len }, (_, b) => stands({ dataset: { drop: DROP.block(b), dropBy: "pointer" }, parentElement: null }, cellAt(h.l.course, b))) : []),
    querySelector: (what: string) => (what === '[data-zone="hand"]' ? hand : null),
  });
  const e = { ...pointer(h.hand, { buttons: 1, target: document.body, currentTarget: face }), type: "pointerdown", preventDefault() {}, stopPropagation() {} };
  await act(async () => heardBy(face)["onPointerDown"]!({ ...e, nativeEvent: e }));
  await h.page.tells("pointermove", pointer(to, { buttons: 1 }));
  expect([drags.get()?.over, h.lies()]).toEqual([DROP.near(h.len - 1), h.len - 1]);
  await h.page.tells("pointerup", pointer(to));
  await h.page.after(() => h.store.settleNow());
  expect(h.row()).toEqual([[uid, h.len - 1]]);
}, 120_000);

describe("where a card that goes with the mouse is", () => {
  const ground = groundIn({ course: { x: 200, y: 280, marks: 20, block: 100, gap: 10, cell: 140 } as never, hand: { x: 100, y: 600, w: 800, h: 200 } }, 6);
  it("is the block under the pointer, a control of the page, or the block beside it, and none in the hand or above the blocks", () => {
    const mid = ground.blocks[2]!.rect, at = (x: number, y: number, controls: readonly { x: number; y: number; w: number; h: number }[] = []) => placeUnder(ground, controls, { x, y });
    expect(at(mid.x + 5, mid.y + 5)).toBe(DROP.block(2));
    const last = ground.blocks[5]!.rect, off = { x: last.x + last.w + 60, y: last.y + 20 };
    expect(at(off.x, off.y)).toBe(DROP.near(5));
    expect(at(off.x, off.y, [{ x: off.x - 20, y: off.y - 20, w: 40, h: 40 }])).toBe(ON_KEY);
    expect([at(400, 650), at(400, mid.y - 40)]).toEqual([null, null]);
  });

  it("is told for a wide card by its own middle, as for a dragged one", () => {
    const turn = { widths: { 7: 2 }, moves: {}, onThing: {}, spots: { 7: Array.from({ length: 6 }, (_, at) => (at < 5 ? { key: KEY.lay(7, at) } : { why: "It runs past the end." })) } } as unknown as CourseTurn;
    const on = ground.blocks[2]!.rect, y = on.y + 20;
    const held = (x: number, over: string | null): DragState => ({ uid: 7, from: ZONE.hand, x, y, grab: { x: 105, y: 70 }, w: 210, h: 140, over, on: null, at: { x, y }, carried: true });
    expect(goesTo(turn, held(on.x + 20, DROP.block(2)), ground)).toEqual({ key: KEY.lay(7, 1) });
    expect(goesTo(turn, held(on.x + 80, DROP.block(2)), ground)).toEqual({ key: KEY.lay(7, 2) });
    expect(goesTo(turn, held(on.x, null), ground)).toBeNull();
  });

  it("is laid on a thing that takes it with the pointer over that, and not from the block beside it", () => {
    const full = { why: "The Anvil stands there." }, turn = { widths: { 7: 1 }, moves: {}, onThing: { 7: { 2: { width: 1, given: true } } }, spots: { 7: Array.from({ length: 6 }, (_, at) => (at === 2 ? { key: KEY.lay(7, at) } : full)) } } as unknown as CourseTurn;
    const over = (block: number) => ((r) => goesTo(turn, { uid: 7, from: ZONE.hand, x: r.x, y: r.y, grab: { x: 50, y: 70 }, w: 100, h: 140, over: DROP.block(block), on: null, at: { x: r.x + 50, y: r.y + 70 }, carried: true }, ground))(ground.blocks[block]!.rect);
    expect(over(2)).toEqual({ key: KEY.lay(7, 2) });
    expect(over(3)).toMatchObject(full);
  });
});
