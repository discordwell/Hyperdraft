// What is picked up shows every place that takes it, and lies by its own middle (2026-12-24, as asked: "we should show
// highlights of the acceptable positions", those that matter more now each in a way of its own).
//
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/picked-up.test.tsx

import { act, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { DragStore, drags, startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { engine } from "../engine.tsx";
import { heldPlaces } from "../held-places.tsx";
import client from "../index.tsx";
import type { CourseTurn, DelveState, Model, Shape } from "../shape.tsx";
import { DROP, KEY, ZONE } from "../shape.tsx";
import { INK } from "../skin.tsx";
import { letGo } from "../table.tsx";
import { script } from "./scripted.ts";

// A picture is painted a while after it is asked for, which here is after the page has gone.
vi.mock("../skin/stills.ts", async (real) => ({ ...(await real<typeof import("../skin/stills.ts")>()), askStill: () => {} }));
afterEach(() => drags.set(null));

/** A row where all three are true: a Twin Cairn on block 1, a foe's pick to come down on block 3, and the ore on block 4. */
function marked(): { readonly s: DelveState; readonly uid: (kind: KindKey) => number } {
  const s = structuredClone(script(null).frames.find((f) => f.id === "fight-hard")!.save) as DelveState;
  if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
  const uids = s.inner.screen.enc.piles.hand.map((h) => h.uid);
  const deck = { ...s.inner.run.deck };
  (["guide", "mattock", "pick", "brace"] as const).forEach((k, i) => (deck[uids[i]!] = { ...deck[uids[i]!]!, card: kindId(k) }));
  const r = engine.step({ ...s, inner: { ...s.inner, run: { ...s.inner.run, deck } } }, KEY.lay(uids[0]! as unknown as number, 0));
  if (!r.ok) throw new Error(r.reason);
  return { s: r.state, uid: (kind) => uids[["guide", "mattock", "pick", "brace"].indexOf(kind)]! as unknown as number };
}
const modelOf = (s: DelveState): Model => ((o) => ({ obs: o, shown: o, view: { ...engine.present(s), fired: 0 }, legal: o.legal, aim: null, dug: [], shell: {} }) as unknown as Model)(engine.observe(s));

it("tells apart the blocks where a blow comes down, where the card gains, and what a digging one leaves of the ore", () => {
  const { s, uid } = marked(), at = (kind: KindKey) => ((h) => ({ harm: [...h.harm], gains: h.gains.map((g) => [g.at, g.says]), leaves: h.leaves }))(heldPlaces(modelOf(s), uid(kind)));
  expect(at("pick")).toEqual({ harm: [2], gains: [[1, "5×2"]], leaves: 2 });
  // Two blocks wide, it gains on the block that is struck too.
  expect(at("mattock")).toEqual({ harm: [2], gains: [[1, "12×2"]], leaves: 0 });
  expect(at("brace")).toEqual({ harm: [2], gains: [[1, "12"]], leaves: null });
});

/** The page with a card in the air over no place. */
function inAir(s: DelveState, uid: number, form: "desk" | "phone"): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  const b = form === "desk" ? boxFor({ w: 1440, h: 900 }) : boxFor({ w: 844, h: 390 }, "phone");
  if (!b.ok) throw new Error("no box");
  drags.set({ uid, from: ZONE.hand, x: 400, y: 200, grab: { x: 40, y: 60 }, w: 96, h: 134, over: null, on: null, mid: { x: 408, y: 207 } });
  try {
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
  } finally {
    drags.set(null);
  }
}

it("shows them the moment the card is in the air, on a desk and on a phone, each block that takes it framed", () => {
  const { s, uid } = marked();
  for (const form of ["desk", "phone"] as const) {
    const page = inAir(s, uid("pick"), form);
    const frames = [...page.matchAll(/data-aimed="takes"( data-aimed-harm="")?.*?border:([^;"]*)/g)].map((m) => [m[1] !== undefined, m[2]!.includes(INK.rose)]);
    // Block 1 is the Cairn's, which makes room: it is framed as the rest are.
    expect(frames, form).toEqual([[false, false], [true, true], [false, false]]);
    expect([...page.matchAll(/data-takes="(\d)"/g)].map((m) => m[1]), form).toEqual(["0"]);
    expect([...page.matchAll(/data-gains="(\d)"[^>]*>([^<]*)/g)].map((m) => [m[1], m[2]]), form).toEqual([["1", "5×2"]]);
    expect(/data-ore-left="(\d+)"/.exec(page)?.[1], form).toBe("2");
    // A card that does not dig says nothing of the ore.
    expect(inAir(s, uid("brace"), form), form).not.toContain("data-ore-left");
  }
});

/** Blocks 100 px wide, 10 px between them. */
const block = (b: number) => ({ x: 200 + 110 * b, y: 300, w: 100, h: 140 });

// Regression (2026-12-24, asked for so of every game): a card taken at its end was laid under the pointer.
it("lays a card one, two or three blocks wide by its own middle, taken at either end or in the middle", () => {
  for (const wide of [1, 2, 3]) for (const by of [0.03, 0.5, 0.97]) for (let first = 0; first + wide <= 6; first++) {
    const win = new EventTarget(), store = new DragStore(), card = { x: 500, y: 700, w: 110 * wide - 10, h: 200 };
    vi.stubGlobal("window", win);
    vi.stubGlobal("document", Object.assign(new EventTarget(), {
      visibilityState: "visible",
      querySelector: () => null,
      querySelectorAll: () => Array.from({ length: 6 }, (_, b) => ({ dataset: { drop: DROP.block(b) }, parentElement: null, getBoundingClientRect: () => ((r) => ({ left: r.x, top: r.y, right: r.x + r.w, bottom: r.y + r.h, width: r.w, height: r.h }))(block(b)) })),
    }));
    vi.stubGlobal("getComputedStyle", () => ({}));
    const turn = { widths: { 7: wide }, moves: {}, spots: { 7: Array.from({ length: 6 }, (_, at) => (at + wide <= 6 ? { key: KEY.lay(7, at) } : { why: "It runs past the end." })) } } as unknown as CourseTurn;
    const pointer = (type: string, x: number, y: number) => Object.assign(new Event(type), { pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 1, clientX: x, clientY: y });
    const press = { x: card.x + by * card.w, y: 790 }, mid = block(first).x + card.w / 2;
    let laid: ReturnType<typeof letGo> = null;
    startDrag({ uid: 7, from: ZONE.hand, event: pointer("pointerdown", press.x, press.y) as unknown as PointerEvent, card, blocked: () => false, middle: true, onDrop: (_, _on, held) => ((laid = letGo(turn, held)), "taken"), store });
    // A little to either side of the blocks it is meant for.
    for (const side of [-30, 0, 30]) win.dispatchEvent(pointer("pointermove", press.x + mid + side - (card.x + card.w / 2), 380));
    win.dispatchEvent(pointer("pointerup", press.x + mid + 30 - (card.x + card.w / 2), 380));
    expect(laid, `${wide} wide, taken at ${by}, over blocks from ${first}`).toEqual({ key: KEY.lay(7, first) });
    vi.unstubAllGlobals();
  }
});

type Knot = { readonly attrs: ReadonlyMap<string, string>; readonly style: Readonly<Record<string, unknown>>; readonly all: () => readonly Knot[] };
type Heard = Record<string, ((e: unknown) => void) | undefined>;
const heardBy = (k: Knot): Heard => (k as unknown as Record<string, Heard>)[Object.keys(k).find((x) => x.startsWith("__reactProps"))!]!;

// Regression (2026-12-24): the press asked which card the pointer read as the page was last drawn. With a move and a press
// before the next picture of a busy page it lifted the card read before: a Pick 336 px away for the Mattock pressed.
it("lifts the card that is pressed, though the page has not been drawn since the pointer came to it", async () => {
  const at = boxFor({ w: 1728, h: 934 }, "desk", client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(structuredClone(client.frames.scripted(null).find((f) => f.id === "fight")!.save) as Shape["state"]);
  store.settleNow();
  // The small page of `mounted` has no canvas to paint on.
  await mounted(createElement("p"));
  Object.assign(Object.getPrototypeOf(document.body) as object, { getContext: () => null });
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(Page, { box: at.box }))));

  const hand = (document.body as unknown as Knot).all().find((k) => k.attrs.get("data-zone") === "hand")!;
  const cards = hand.all().filter((k) => k.attrs.has("data-hand-card")), uidAt = (i: number): number => Number(cards[i]!.attrs.get("data-hand-card"));
  const across = (i: number): number => Number.parseFloat(String(cards[i]!.style["left"])) + 40;
  const told = (type: string, x: number, more: object = {}) => {
    const e = { type, pointerType: "mouse", pointerId: 1, isPrimary: true, button: 0, buttons: 1, clientX: x, clientY: 60, movementX: 4, movementY: 0, target: document.body, relatedTarget: null, currentTarget: { contains: () => true, getBoundingClientRect: () => ({ left: x - 40, top: 0, right: x + 60, bottom: 134, width: 100, height: 134 }) }, preventDefault() {}, stopPropagation() {}, ...more };
    return { ...e, nativeEvent: e };
  };
  // The first card is read, and drawn so.
  await act(async () => heardBy(hand)["onPointerMove"]!(told("pointermove", across(0))));
  expect(cards[0]!.attrs.has("data-raised")).toBe(true);
  // Two moves and a press with nothing drawn between them.
  const face = cards[3]!.all().find((k) => k.attrs.get("data-card-zone") === ZONE.hand)!;
  await act(async () => {
    heardBy(hand)["onPointerMove"]!(told("pointermove", across(1)));
    heardBy(hand)["onPointerMove"]!(told("pointermove", across(3)));
    heardBy(face)["onPointerDown"]!(told("pointerdown", across(3)));
  });
  await page.tells("pointermove", told("pointermove", across(3) + 40, { clientY: 20 }));
  expect(drags.get()?.uid).toBe(uidAt(3));
});
