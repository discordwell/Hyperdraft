// A finger that rests on a card of the phone's hand reads it, along the row it reads the next, and up out of the row it
// takes the card it read last with it, as in every game's hand (packages/shell/src/ui/hand/finger.ts). Regression (played by
// finger at 844 by 390, 2026-12-24): a card read first could not be pulled up: no arrow, no ring, and let go on a thing it did nothing.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/finger-lifts.test.tsx

import { act, createElement } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { cloneState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { cancelDrags, drags } from "../../../../packages/shell/src/ui/drag.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import client from "../index.tsx";
import { DRESS } from "../dress.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { fightLayout } from "../table.tsx";
import { openDocument } from "./small-dom.ts";

type El = ReturnType<typeof openDocument>;
type At = { readonly x: number; readonly y: number };
const HAND = ["surprise", "duck", "hello", "surprise"] as const satisfies readonly KindKey[];

let goes: (() => Promise<void>) | undefined;
afterEach(async () => {
  cancelDrags();
  await goes?.();
  goes = undefined;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** The guards' room on a phone, drawn as a browser holds it, and a finger on it. */
async function table(w: number, h: number, cards: readonly KindKey[] = HAND) {
  const s = cloneState(encounterState(game, { caseId: pieceCaseId({ key: "guards" }), difficulty: "regular", soured: false, deck: [...cards, "put_up_bars" as const].map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 4)) as BeastState;
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const { enemies, piles } = s.screen.enc, all = [...piles.hand.map((x) => x.uid), ...piles.unseen];
  piles.hand = cards.map((k) => ({ uid: all.splice(all.findIndex((u) => s.run.deck[u]!.card === kindId(k)), 1)[0]!, paired: false }));
  piles.unseen = all;
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  const played: string[] = [], send = store.send;
  store.send = (i) => {
    if (i.kind === "act") played.push(i.key);
    return send(i);
  };
  const at = boxFor({ w, h }, "phone");
  if (!at.ok) throw new Error("no phone box");

  const root = openDocument(), page = new EventTarget();
  const px = (el: El, side: string): number => Number.parseFloat(String(el.style[side] ?? 0)) || 0;
  const found = (q: string): readonly El[] => {
    const parts = [...q.matchAll(/\[([\w-]+)(?:="?([^"\]]*)"?)?\]/g)];
    return parts.length === 0 || q.includes(",") || q.includes(" ") ? [] : root.having(parts[0]![1]!).filter((el) => parts.every(([, name, is]) => el.attributes.has(name!) && (is === undefined || el.attributes.get(name!) === is)));
  };
  Object.defineProperties(Object.getPrototypeOf(root), {
    closest: { value: () => null, configurable: true }, contains: { value: () => false, configurable: true }, matches: { value: () => false, configurable: true },
    querySelector: { value: (q: string) => found(q)[0] ?? null, configurable: true }, querySelectorAll: { value: found, configurable: true },
    dataset: { get(this: El) { return { cardUid: this.attributes.get("data-card-uid"), drop: this.attributes.get("data-drop") }; }, configurable: true },
    parentElement: { get(this: El) { return this.parentNode; }, configurable: true },
    getBoundingClientRect: {
      configurable: true,
      value(this: El) {
        let left = 0, top = 0;
        for (let el: El | null = this; el !== null; el = el.parentNode) [left, top] = [left + px(el, "left"), top + px(el, "top") + (el === this ? 0 : px(el, "paddingTop"))];
        const [width, height] = [px(this, "width"), px(this, "height")];
        return { left, top, width, height, x: left, y: top, right: left + width, bottom: top + height };
      },
    },
  });
  vi.stubGlobal("document", Object.assign(Object.create(document), { querySelector: (q: string) => found(q)[0] ?? null, querySelectorAll: found, visibilityState: "visible" }));
  vi.stubGlobal("getComputedStyle", () => ({ overflowX: "visible", overflowY: "visible" }));
  vi.stubGlobal("addEventListener", page.addEventListener.bind(page));
  vi.stubGlobal("removeEventListener", page.removeEventListener.bind(page));
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("cancelAnimationFrame", () => {});
  const { createRoot } = await import("react-dom/client");
  const drawn = createRoot(root as never);
  await act(async () => drawn.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(Page, { box: at.box })))));
  goes = () => act(async () => drawn.unmount());
  vi.useFakeTimers();

  let last: At = { x: 0, y: 0 };
  const event = (p: At) => ({ pointerId: 5, pointerType: "touch", isPrimary: true, button: 0, buttons: 1, clientX: p.x, clientY: p.y, timeStamp: performance.now() });
  const hears = (type: string, p: At) => act(async () => void page.dispatchEvent(Object.defineProperties(new Event(type), Object.getOwnPropertyDescriptors(event(p)))));
  const tab = (uid: number): El => found(`[data-tab][data-card-uid="${uid}"]`)[0]!;
  const middle = (el: El): At => { const r = (el as unknown as Element).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const finger = {
    /** Lands on a card's tab and stands there so long. */
    down: async (uid: number, stands: number) => {
      const el = tab(uid), props = (el as unknown as Record<string, Record<string, (e: unknown) => void>>)[Object.keys(el).find((k) => k.startsWith("__reactProps"))!]!;
      last = middle(el);
      await act(async () => props["onPointerDown"]!({ ...event(last), nativeEvent: event(last), currentTarget: el, target: el, preventDefault() {}, stopPropagation() {} }));
      await act(async () => void vi.advanceTimersByTime(stands));
    },
    to: async (p: At) => {
      const from = last, n = Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / 8);
      for (let i = 1; i <= n; i++) {
        vi.advanceTimersByTime(8);
        await hears("pointermove", (last = { x: from.x + ((p.x - from.x) * i) / n, y: from.y + ((p.y - from.y) * i) / n }));
      }
    },
    up: () => hears("pointerup", last),
  };
  const l = fightLayout(DRESS, store.getSnapshot().model as Model, at.box) as PhoneFightLayout;
  const over = (uid: number): At => { const r = l.phone.columns.find((c) => c.id === `e${uid}`)!.r; return { x: r.x + r.w / 2, y: r.y + r.h * 0.6 }; };
  /** The upper corner of a thing's ring, where the arrow's head stands on the wall over it. */
  const corner = (uid: number): At => { const r = l.phone.columns.find((c) => c.id === `e${uid}`)!.r; return { x: r.x + 4, y: r.y + 3 }; };
  return {
    finger, played, over, corner,
    hand: piles.hand.map((c) => c.uid as unknown as number),
    foes: enemies.map((e) => e.uid as unknown as number),
    floor: { x: l.stage.x + l.stage.w * 0.42, y: l.stage.y + l.stage.h * 0.6 },
    tab: (uid: number) => middle(tab(uid)),
    /** The card read large, by its number. */
    read: () => { const face = root.having("data-card-read")[0]; return face === undefined ? null : Number([face, ...face.having("data-card-uid")].map((x) => x.attributes.get("data-card-uid")).find((n) => n !== undefined)); },
    /** All that stands with the card read large, its words among them. */
    says: () => root.having("data-region").filter((x) => x.attributes.get("data-region") === "held-face").map((x) => x.textContent).join(" "),
    /** What the card in the air says, by its signs. */
    inTheAir: () => root.having("data-air-says").flatMap((x) => x.having("data-card-number").map((n) => n.attributes.get("data-card-number"))),
    rings: () => root.having("data-aim-at").length,
    arrow: () => root.having("data-arrow").length,
    pick: (uid: number) => act(async () => void store.send({ kind: "local", msg: { t: "aim", card: uid } })),
    page: () => root.having("data-sheet-of").length,
  };
}

for (const [w, h] of [[844, 390], [667, 331]] as const) {
  it(`takes the card it read up out of the row with it, to a thing, at ${w} by ${h}`, async () => {
    const t = await table(w, h), [scare] = t.hand as [number], [first] = t.foes as [number];
    await t.finger.down(scare, 700);
    expect([t.read(), drags.get()]).toEqual([scare, null]);
    await t.finger.to(t.over(first));
    expect([t.read(), drags.get()?.uid, t.arrow(), t.rings()]).toEqual([null, scare, 1, t.foes.length]);
    await t.finger.up();
    expect(t.played).toEqual([`play:${scare}:e${first}`]);
  }, 60_000);

  it(`and one that goes to no thing, to the room, at ${w} by ${h}`, async () => {
    const t = await table(w, h), duck = t.hand[1]!;
    await t.finger.down(duck, 700);
    expect(t.read()).toBe(duck);
    await t.finger.to(t.floor);
    expect([t.read(), drags.get()?.uid]).toEqual([null, duck]);
    // In the air it says what its tab says: 5 Block, and the cage calmed by half.
    expect(t.inTheAir()).toEqual(["block", "calm"]);
    await t.finger.up();
    expect(t.played).toEqual([`play:${duck}`]);
  }, 60_000);
}

it("takes the card it read last along the row, and plays nothing let go in the row", async () => {
  const t = await table(844, 390), [, duck, , scare] = t.hand as [number, number, number, number], second = t.foes[1]!;
  await t.finger.down(duck, 700);
  await t.finger.to(t.tab(scare));
  expect([t.read(), drags.get()]).toEqual([scare, null]);
  await t.finger.to(t.over(second));
  expect([t.read(), drags.get()?.uid]).toEqual([null, scare]);
  await t.finger.up();
  expect(t.played).toEqual([`play:${scare}:e${second}`]);

  const u = await table(844, 390);
  await u.finger.down(u.hand[1]!, 700);
  await u.finger.to(u.tab(u.hand[3]!));
  await u.finger.up();
  expect([u.read(), drags.get(), u.played]).toEqual([null, null, []]);
}, 60_000);

it("shuts the page a hold on the picked card opened, as it takes that card up", async () => {
  const t = await table(844, 390), [scare] = t.hand as [number], [first] = t.foes as [number];
  await t.pick(scare);
  await t.finger.down(scare, 700);
  expect([t.page(), drags.get()]).toEqual([1, null]);
  await t.finger.to(t.over(first));
  expect([t.page(), drags.get()?.uid, t.arrow()]).toEqual([0, scare, 1]);
  await t.finger.up();
  expect(t.played).toEqual([`play:${scare}:e${first}`]);
}, 60_000);

it("is on a thing whose upper corner the finger is on, though the arrow's head stands over that on the wall", async () => {
  const t = await table(844, 390), [scare] = t.hand as [number], [first] = t.foes as [number];
  await t.finger.down(scare, 0);
  await t.finger.to(t.corner(first));
  await t.finger.up();
  expect(t.played).toEqual([`play:${scare}:e${first}`]);
}, 60_000);

it("says that a dare can't be won, and why, beside the card it reads, and of one that can be won nothing", async () => {
  const t = await table(844, 390, ["bet_i_can", "bet_cant", "duck"]), [three, two] = t.hand as [number, number];
  await t.finger.down(three, 700);
  expect(t.says()).toContain("This dare can't be won. It bets on shutting the door on three. Only two things are left to shut in.");
  await t.finger.to(t.tab(two));
  expect(t.read()).toBe(two);
  expect(t.says()).not.toContain("can't be won");
  await t.finger.up();
}, 60_000);
