// A card a click of the mouse takes up goes on with the mouse, no button held (ui/drag.ts `carry`), in every game's hand (the
// owner's wish, 2026-12-24): it lies over a place as a dragged one does, says the same there, and the next click lets it go.
// What a real pointer meets on the way is gfx/input/carry.spec.ts.

import { createElement, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionKey, CardFace } from "../src/game.ts";
import { StoreContext } from "../src/app/context.tsx";
import { setInputKind } from "../src/app/input.ts";
import { cancelDrags, drags } from "../src/ui/drag.ts";
import { setDragging, tips, useThing } from "../src/ui/Tip.tsx";
import { forgetPages, setPagesFile } from "../src/wiki/pages.ts";
import type { HandProps } from "../src/ui/hand/Hand.tsx";
import { Hand } from "../src/ui/hand/Hand.tsx";
import { layHand } from "../src/ui/hand/lay.ts";
import { handKey, handNow, layBack } from "../src/ui/hand/now.ts";
import { holesIn } from "../src/ui/hand/page-controls.ts";
import type { HandCard, Place } from "../src/ui/hand/plays.ts";
import { TABLE } from "../src/ui/hand/plays.ts";
import { refusals } from "../src/ui/refused.ts";
import { Knot, mounted } from "./mounted.ts";

const snap = { shell: { settings: { labels: false }, replayKind: "none", drawer: null }, legal: [], offered: [] };
const store = {
  fx: { subscribe: () => () => {}, flying: () => false },
  skin: { card: { band: () => "tall" }, fonts: { faces: {} } },
  game: { words: { keywords: {} }, glyphs: {}, art: {} },
  subscribe: () => () => {},
  getSnapshot: () => snap,
  send: vi.fn(),
};
const face = (uid: number) => ({ uid, title: `Card ${uid}`, text: "", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 1, upgraded: false }) as unknown as CardFace;
const row = { x: 0, y: 600, w: 700, h: 190 };
const FOES: readonly Place[] = [{ name: "left", rect: { x: 60, y: 200, w: 160, h: 200 }, says: "the left one" }, { name: "right", rect: { x: 460, y: 200, w: 160, h: 200 }, says: "the right one" }];
const IN_HAND = { x: 350, y: 700 }, ON_LEFT = { x: 140, y: 300 }, OPEN = { x: 340, y: 300 };

beforeEach(() => {
  store.send.mockClear();
  // What a page keeps of the one before it.
  cancelDrags();
});

type Kind = "attack" | "skill" | "both" | "aimed" | "marks";
/** A hand of three on a page with these foes: its cards go to either of them, to the table, to all of these, are aimed at a foe, or mark any number of them. */
const cardsOf = (kind: Kind, foes: readonly Place[]): HandCard[] =>
  [1, 2, 3].map((uid) => {
    const at = (name: string) => ({ key: `play:${uid}:${name}` as ActionKey, at: name });
    if (kind === "skill") return { uid, face: face(uid), ways: [at(TABLE)] };
    if (kind === "both") return { uid, face: face(uid), ways: [at(TABLE), ...foes.map((f) => at(f.name))] };
    if (kind === "marks") return { uid, face: face(uid), ways: [], any: { of: foes.map((f) => f.name), go: (marked) => `play:${uid}:${marked.join("+")}` as ActionKey } };
    return { uid, face: face(uid), ...(kind === "aimed" ? { aims: true } : {}), ways: foes.map((f) => at(f.name)) };
  });

const pointer = ({ x, y }: { readonly x: number; readonly y: number }, more: object = {}) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 0, clientX: x, clientY: y, timeStamp: 1000, detail: 1, ...more });

async function hand(kind: Kind, how: { readonly foes?: readonly Place[]; readonly takesUp?: (uid: number | null) => boolean } & Partial<HandProps> = {}) {
  const { foes = FOES, takesUp = () => true, ...props } = how;
  let ups: (number | null)[] = [];
  const pressed: string[] = [];
  /** What stands on the page and explains itself: a click on it opens its page of the wiki. */
  const Money = () => createElement("div", { ...useThing("t:money", { title: "Money: 20", line: "What you have to spend." }), "data-money": "" });
  const Page = () => {
    const [up, setUp] = useState<number | null>(null);
    const onUp = (uid: number | null) => {
      ups.push(uid);
      if (takesUp(uid)) setUp(uid);
    };
    const own = (name: string) => createElement("button", { "data-control": name, onClick: () => void pressed.push(name) });
    return createElement("div", {}, own("rules"), createElement("button", { "data-control": "undo", disabled: true }), createElement(Money), createElement("div", { "data-figure-of": "e1" }, own("foe")), createElement(Hand, { cards: cardsOf(kind, foes), up, onUp, row, spots: layHand(3, row.w, { h: 186, w: 156, whole: 140 }), table: { rect: { x: 0, y: 0, w: 700, h: 560 }, says: "the table" }, places: foes, ...props }));
  };
  const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Page)));
  /** The mouse clicks what carries this attribute, at this point of the page. */
  const click = async (attr: string, value: string, at: { readonly x: number; readonly y: number }, more: object = {}) => {
    await page.tells("pointermove", pointer(at, more));
    await page.press(attr, value, pointer(at, { buttons: 1, ...more }));
    await page.tells("pointerup", pointer(at, more));
    await page.point(attr, value, pointer(at, more));
    await page.click(pointer(at, more));
  };
  return {
    page,
    click,
    takes: (uid = 2, more: object = {}) => click("data-hand-card", `${uid}`, IN_HAND, more),
    moves: (at: { readonly x: number; readonly y: number }) => page.tells("pointermove", pointer(at)),
    /** A click on the open page, on nothing of the hand's. */
    onPage: (at: { readonly x: number; readonly y: number }) => click("data-drop", TABLE, at),
    ups: () => ups,
    /** The page's own controls that did their work. */
    pressed,
    forget: () => void (ups = []),
  };
}

const sent = (): readonly string[] => store.send.mock.calls.map(([what]) => what.key as string);

describe("a card a click of the mouse takes up", () => {
  it("goes with the mouse with no button held, and its place in the row stays open", async () => {
    const h = await hand("attack");
    await h.takes();
    expect(drags.get()).toMatchObject({ uid: 2, from: "hand", carried: true, over: null });
    await h.moves({ x: 340, y: 450 });
    expect(drags.get()).toMatchObject({ x: 340, y: 450 });
    expect(h.page.styles("data-drag-ghost")).toHaveLength(1);
    // The place is as it lies in the row, faint: not the raised card, nor a picked one standing out of it.
    const [at, own] = [layHand(3, row.w, { h: 186, w: 156, whole: 140 })[1]!, h.page.styleOf("data-hand-card", "2")];
    expect([own["opacity"], Number.parseFloat(`${own["top"]}`)]).toEqual(["0.35", at.y]);
    expect(h.page.styles("data-raised")).toEqual([]);
  });

  it("is over a place as a dragged card is, says the same of it there, and a click there plays it", async () => {
    const h = await hand("attack");
    await h.takes();
    await h.moves(ON_LEFT);
    expect(handNow.get()).toEqual({ uid: 2, by: "drag", carried: true, over: "left", key: "play:2:left", marked: [] });
    await h.onPage(ON_LEFT);
    expect([sent(), drags.get(), drags.getBack()]).toEqual([["play:2:left"], null, null]);
  });

  it("goes to its one place from the open table, as a dragged card does", async () => {
    const h = await hand("attack", { foes: [FOES[0]!] });
    await h.takes();
    await h.moves(OPEN);
    expect(handNow.get()).toMatchObject({ over: "left", key: "play:2:left" });
    await h.onPage(OPEN);
    expect(sent()).toEqual(["play:2:left"]);
  });

  it("lies down again from the open table where it has several places", async () => {
    const h = await hand("attack", { which: "Which foe?" });
    await h.takes();
    await h.moves(OPEN);
    expect(handNow.get()).toMatchObject({ over: null, key: null });
    await h.onPage(OPEN);
    expect([sent(), h.ups(), drags.get(), drags.getBack()]).toMatchObject([[], [2, null], null, { uid: 2, refused: false }]);
  });

  // The owner: "A click or a tap never spends a card." A raised card stands over the table, where a skill is played.
  it("is over nothing as near as a click may slip from where it was taken up, so two quick clicks never play it", async () => {
    const h = await hand("skill"), head = { x: 350, y: 545 };
    await h.click("data-hand-card", "2", head);
    expect(handNow.get()).toMatchObject({ by: "drag", over: null, key: null });
    await h.onPage({ x: 356, y: 540 });
    expect([sent(), h.ups(), drags.get()]).toEqual([[], [2, null], null]);
    await h.click("data-hand-card", "2", head);
    await h.moves({ x: 350, y: 500 });
    expect(handNow.get()).toMatchObject({ over: TABLE, key: "play:2:stage" });
  });

  it("stays with the mouse for what it marks, and goes with what is marked", async () => {
    const h = await hand("marks");
    await h.takes();
    await h.moves(ON_LEFT);
    await h.onPage(ON_LEFT);
    expect([sent(), drags.get()?.uid]).toEqual([[], 2]);
    await h.moves(OPEN);
    expect(handNow.get()).toMatchObject({ over: TABLE, key: "play:2:left", marked: ["left"] });
    await h.onPage(OPEN);
    expect([sent(), drags.get()]).toEqual([["play:2:left"], null]);
  });

  it("goes back from a place that is shut, which says why", async () => {
    const said = vi.spyOn(refusals, "say").mockImplementation(() => undefined);
    const h = await hand("attack", { foes: FOES, places: [FOES[0]!, { ...FOES[1]!, shut: "FULL" }], cards: [2].map((uid) => ({ uid, face: face(uid), ways: [{ key: "play:2:left" as ActionKey, at: "left" }] })), spots: layHand(1, row.w, { h: 186, w: 156, whole: 140 }) });
    await h.takes();
    await h.moves({ x: 540, y: 300 });
    await h.onPage({ x: 540, y: 300 });
    expect([said.mock.calls.map(([why]) => why), sent(), h.ups(), drags.getBack()?.refused]).toEqual([["FULL"], [], [2, null], true]);
    said.mockRestore();
  });

  it("gives its place to another card that is clicked, and is laid back by a click on its own", async () => {
    const h = await hand("attack");
    await h.takes(2);
    await h.moves(OPEN);
    await h.takes(3);
    expect([h.ups(), drags.get()?.uid, drags.get()?.carried, drags.getBack()?.uid]).toEqual([[2, 3], 3, true, 2]);
    await h.takes(3);
    expect([h.ups(), sent(), drags.get(), drags.getBack()?.uid]).toEqual([[2, 3, null], [], null, 3]);
  });

  it("goes home when it is taken away, and nothing is played", async () => {
    const h = await hand("skill");
    for (const [kind, e] of [["pointerdown", pointer(OPEN, { button: 2, stopPropagation() {} })], ["blur", {}]] as const) {
      h.forget();
      await h.takes();
      await h.moves(OPEN);
      await h.page.tells(kind, e);
      expect([kind, h.ups(), drags.get(), drags.getBack()?.uid, sent()]).toEqual([kind, [2, null], null, 2, []]);
    }
  });

  it("goes home by Escape as a dragged one does: the keys, which had no hold on it, get none, and it does not stand up in the row", async () => {
    const h = await hand("attack");
    await h.takes();
    await h.moves(OPEN);
    await h.page.after(() => (setInputKind("keys"), layBack()));
    expect([h.ups(), drags.get(), h.page.focused("data-hand-card"), h.page.styles("data-raised"), handNow.get()]).toEqual([[2, null], null, [], [], null]);
    // One the keys took up is theirs again.
    await h.page.after(() => handKey({ key: "2", target: null }));
    await h.page.after(() => layBack());
    expect([h.page.focused("data-hand-card"), handNow.get()]).toMatchObject([["2"], { uid: 2, by: "read" }]);
    await h.page.after(() => setInputKind("mouse"));
  });

  // Another game's hand stood its card up for good here (its lead, 2026-12-24): what the mouse was on had gone from the page as the
  // card came home, so nobody told the hand that the mouse had left.
  it("lies down for good once it is put back and the mouse has gone, though the hand is not told that it left", async () => {
    const h = await hand("attack");
    await h.takes();
    await h.moves(OPEN);
    await h.onPage(OPEN);
    expect(drags.getBack()?.uid).toBe(2);
    await h.page.move("data-hand-card", "2", pointer(IN_HAND));
    expect(handNow.get()).toMatchObject({ uid: 2, by: "read" });
    await h.page.tells("pointermove", pointer(OPEN, { target: new Knot(null, 1, "div") }));
    expect([handNow.get(), h.page.styles("data-raised")]).toEqual([null, []]);
  });

  it("is left raised in its place by a finger's tap", async () => {
    const h = await hand("attack");
    await h.takes(2, { pointerType: "touch" });
    expect([h.ups(), drags.get(), handNow.get()?.by]).toEqual([[2], null, "up"]);
  });

  it("is up for the keys: Enter plays one that goes to one place, and a digit takes up another in its stead", async () => {
    const h = await hand("skill");
    await h.takes(2);
    await h.moves(OPEN);
    await h.page.after(() => handKey({ key: "3", target: null }));
    expect([h.ups(), drags.get(), handNow.get()]).toMatchObject([[2, 3], null, { uid: 3, by: "up" }]);
    await h.takes(2);
    await h.page.after(() => handKey({ key: "Enter", target: null }));
    expect([sent(), drags.get()]).toEqual([["play:2:stage"], null]);
  });

  // What is lit, and what Enter plays, is one place: the pointer still over another says nothing.
  it("is aimed by the keys once they go to a place, and goes with the mouse no more", async () => {
    const h = await hand("attack");
    await h.takes();
    await h.moves(ON_LEFT);
    await h.page.after(() => setInputKind("keys"));
    await h.page.focus("data-spot", "right");
    await h.page.after(() => setInputKind("mouse"));
    expect([drags.get(), handNow.get()]).toMatchObject([null, { uid: 2, by: "up", over: "right", key: "play:2:right" }]);
  });

  // Regression (2026-12-24): while the row glided a press between two cards met nothing.
  it("is taken up from its place too, where the card has not come to yet", async () => {
    const h = await hand("attack");
    await h.page.press("data-place-of", "2", pointer(IN_HAND, { buttons: 1 }));
    await h.page.tells("pointermove", pointer(ON_LEFT, { buttons: 1 }));
    expect(drags.get()).toMatchObject({ uid: 2, from: "hand" });
    await h.page.tells("pointerup", pointer(ON_LEFT, { timeStamp: 2000 }));
    expect(drags.get()).toBeNull();
  });

  // The stub page gives a card in the row no size, at the page's corner: its middle is as far from the pointer as the press was from there.
  it("dragged, shows where it goes before it is let go, and goes there: the lit place under the pointer, not the ground its middle hangs over", async () => {
    const h = await hand("both"), from = { x: 160, y: 700 }, on = { x: 200, y: 390 };
    await h.page.press("data-hand-card", "1", pointer(from, { buttons: 1 }));
    await h.page.tells("pointermove", pointer(on, { buttons: 1 }));
    expect([drags.get(), handNow.get()]).toMatchObject([{ x: 40, y: 6, over: "left" }, { over: "left", key: "play:1:left" }]);
    await h.page.tells("pointerup", pointer(on, { timeStamp: 2000 }));
    expect([sent(), drags.get()]).toEqual([["play:1:left"], null]);
  });

  it("does not go with the mouse where the game did not take it up", async () => {
    const h = await hand("attack", { takesUp: () => false });
    await h.takes();
    expect([h.ups(), drags.get()]).toEqual([[2], null]);
  });
});

describe("a card that needs a foe, taken up by a click", () => {
  it("stays where it lies, and its arrow goes with the mouse to the foe a click then strikes", async () => {
    const h = await hand("aimed");
    await h.takes();
    expect(drags.get()).toMatchObject({ uid: 2, aims: true, carried: true });
    const stood = JSON.stringify([h.page.styles("data-raised"), h.page.styleOf("data-hand-card", "2")]);
    await h.moves(ON_LEFT);
    expect(h.page.of("svg").filter((a) => a["data-arrow"] !== undefined)).toHaveLength(1);
    expect(h.page.styles("data-drag-ghost")).toEqual([]);
    expect(JSON.stringify([h.page.styles("data-raised"), h.page.styleOf("data-hand-card", "2")])).toBe(stood);
    expect(handNow.get()).toMatchObject({ by: "drag", over: "left", key: "play:2:left" });
    await h.onPage(ON_LEFT);
    expect(sent()).toEqual(["play:2:left"]);
  });

  it("lies as before after a click anywhere else, with one foe standing too", async () => {
    const h = await hand("aimed", { foes: [FOES[0]!] }), flown = drags.getBack()?.id;
    await h.takes();
    await h.moves(OPEN);
    expect(handNow.get()).toMatchObject({ over: null, key: null });
    await h.onPage(OPEN);
    expect([sent(), h.ups(), drags.get(), [undefined, flown].includes(drags.getBack()?.id)]).toEqual([[], [2, null], null, true]);
  });
});

// Regression (a player's look, 2026-12-24): the open table's place lay over the whole page, and a click on RULES played the card.
describe("a control of the page pressed while a card is up", () => {
  for (const pointerType of ["mouse", "touch"])
    it(`does its work, and the card is laid back: by ${pointerType}`, async () => {
      const h = await hand("skill");
      await h.takes(2, { pointerType });
      await h.click("data-control", "rules", OPEN, { pointerType });
      expect([h.pressed, h.ups(), sent(), drags.get()]).toEqual([["rules"], [2, null], [], null]);
    });

  // Regression (2026-12-24): a browser tells of no click on a control that is shut. The card stayed with the mouse after one on
  // UNDO with nothing to undo.
  it("lays the card back where it is shut too, though no click comes of it", async () => {
    const h = await hand("skill"), undo = (document.body as unknown as Knot).all().find((k) => k.attrs.get("data-control") === "undo");
    await h.takes();
    await h.moves(OPEN);
    await h.page.press("data-control", "undo", pointer(OPEN, { buttons: 1 }));
    await h.page.tells("pointerup", pointer(OPEN, { target: undo }));
    expect([h.ups(), sent(), drags.get(), drags.getBack()?.uid]).toEqual([[2, null], [], null, 2]);
  });

  it("is a foe's own where it stands on him: the click is one on the place", async () => {
    const h = await hand("skill");
    await h.takes();
    await h.click("data-control", "foe", OPEN);
    expect([h.pressed, sent()]).toEqual([[], ["play:2:stage"]]);
  });

  // Regression (a player's look at Last Train, 2026-12-24): the card lay whole over END TURN and its price, and a click there
  // ends the turn.
  it("is seen through the card that goes with the mouse, which is whole beside it and over the table", async () => {
    const h = await hand("both"), rules = h.page.pressable().find((k) => k.attrs.get("data-control") === "rules")!;
    vi.spyOn(rules, "getBoundingClientRect").mockReturnValue({ x: 600, y: 10, left: 600, top: 10, right: 680, bottom: 40, width: 80, height: 30 });
    const asked = vi.spyOn(Knot.prototype, "querySelectorAll").mockImplementation(((what: string) => (what.startsWith("button") ? [rules] : [])) as never);
    const left = () => Number(h.page.styles("data-drag-ghost")[0]?.["opacity"]);
    await h.takes();
    await h.moves({ x: 640, y: 25 });
    expect(left()).toBeLessThan(0.5);
    await h.moves({ x: 340, y: 150 });
    expect(left()).toBe(1);
    asked.mockRestore();
  });

  it("is cut out of the open table's place, each once, and nothing is where none is under it", () => {
    const table = { x: 0, y: 40, w: 700, h: 500 };
    const bar = { x: 600, y: 50, w: 80, h: 30 }, end = { x: 500, y: 500, w: 150, h: 80 };
    expect(holesIn(table, [{ x: 10, y: 0, w: 80, h: 30 }])).toBeUndefined();
    expect(holesIn(table, [bar, end])).toBe('path(evenodd, "M-8,-8h716v516h-716zM600,10h80v30h-80zM500,460h150v80h-150z")');
    // A control in another, and the same box twice, would fill the hole again.
    expect(holesIn(table, [bar, { ...bar, w: 20 }, bar])).toBe('path(evenodd, "M-8,-8h716v516h-716zM600,10h80v30h-80z")');
  });
});

// Regression (a player's look at Last Train, 2026-12-24): what explains itself hears a click before the hand does. With a card
// that goes with the mouse, one on "Money: 20" opened its page of the wiki over the fight.
describe("a click on what explains itself", () => {
  const MONEY = { x: 340, y: 20 };
  const wiki = () => {
    const opened: string[] = [];
    setPagesFile({ v: 1, game: "t", title: "T", build: "", pages: [{ id: "t:money", kind: "term", title: "Money", text: "", links: [] }] });
    tips.setWiki((page) => void opened.push(page));
    setDragging(() => drags.get() !== null);
    return opened;
  };
  afterEach(() => {
    forgetPages();
    setDragging(() => false);
  });

  it("is the card's while one goes with the mouse: it goes home, nothing is spent, and no page opens", async () => {
    const opened = wiki(), h = await hand("attack");
    await h.takes();
    await h.click("data-money", "", MONEY);
    expect([opened, h.ups(), sent(), drags.get(), drags.getBack()?.uid]).toEqual([[], [2, null], [], null, 2]);
    // With nothing in the air it opens its page, as ever.
    await h.click("data-money", "", MONEY);
    expect(opened).toEqual(["t:money"]);
  });

  it("lays the card where a place takes it, whatever stands there", async () => {
    const opened = wiki(), h = await hand("attack");
    await h.takes();
    await h.click("data-money", "", ON_LEFT);
    expect([opened, sent(), drags.get()]).toEqual([[], ["play:2:left"], null]);
  });
});
