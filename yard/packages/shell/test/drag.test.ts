// Dragging a card (SPEC §6.1 item 3, §6.3; ui/drag.ts): a drop lands on the target it is inside (the last drawn on
// top), else the nearest within the slop, else nowhere; the view says what a drop means, and one nothing takes
// springs back.

import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CardFace } from "../src/game.ts";
import type { DropTarget } from "../src/ui/drag.ts";
import { DragStore, SLOP, dropUnder, refit } from "../src/ui/drag.ts";
import { DragLayer, ghostTop } from "../src/ui/DragLayer.tsx";
import { flat } from "../src/ui/card/flat.ts";
import { sendHome, undoneMs } from "../src/ui/hand/undone.ts";
import { render, tagsWith, testStore } from "./helpers.ts";

const T: readonly DropTarget[] = [
  { name: "bench:0", rect: { x: 100, y: 500, w: 120, h: 160 } },
  { name: "bench:1", rect: { x: 240, y: 500, w: 120, h: 160 } },
  { name: "foe", rect: { x: 700, y: 200, w: 200, h: 260 } },
  // Drawn last, over the first slot.
  { name: "discard", rect: { x: 180, y: 600, w: 60, h: 80 } },
];

afterEach(() => vi.unstubAllGlobals());

describe("a drop", () => {
  it("lands on the target it is inside, the last drawn when two overlap", () => {
    expect(dropUnder(T, 150, 550)).toBe("bench:0");
    expect(dropUnder(T, 200, 650)).toBe("discard");
    expect(dropUnder(T, 800, 300)).toBe("foe");
  });

  it("lands on the nearest within the slop, and nowhere past it", () => {
    expect(dropUnder(T, 230, 520)).toBe("bench:0");
    expect(dropUnder(T, 235, 520)).toBe("bench:1");
    expect(dropUnder(T, 700 - SLOP + 1, 300)).toBe("foe");
    expect(dropUnder(T, 700 - SLOP - 1, 300)).toBeNull();
    expect(dropUnder([], 0, 0)).toBeNull();
  });

  it("springs a card back from where it was let go, and is gone once it lands", async () => {
    const d = new DragStore();
    d.springBack({ uid: 3, from: "hand", x: 400, y: 300, grab: { x: 20, y: 30 }, w: 120, h: 170, over: null });
    expect(d.getBack()).toMatchObject({ uid: 3, from: "hand", x: 380, y: 270, w: 120, h: 170 });
    await new Promise((r) => setTimeout(r, 260));
    expect(d.getBack()).toBeNull();
  });

  // Regression (Put It Down's builder, 2026-12-24): a key drawn small over the board sprang up to a hand card's size under
  // the pointer as it was let go, before it went to its pile.
  it("leaves from where it was let go at the size it was drawn at there", () => {
    const d = new DragStore();
    const held = { uid: 3, from: "hand", x: 400, y: 300, grab: { x: 60, y: 85 }, w: 120, h: 170, over: "board" };
    const small = { w: 60, h: 40 };
    expect(d.drop(held, () => (expect(d.letGo(3)).toEqual({ x: 340, y: 215, w: 120, h: 170 }), "taken"))).toBe("taken");
    d.sizeAt = (s) => (s.over === "board" ? small : null);
    d.drop(held, () => (expect(d.letGo(3)).toEqual({ x: 370, y: 280, ...small }), "taken"));
    d.drop({ ...held, over: null }, () => (expect(d.letGo(3)).toEqual({ x: 340, y: 215, w: 120, h: 170 }), "taken"));
    d.sizeAt = () => ({ ...small, above: 12 });
    d.drop(held, () => (expect(d.letGo(3)).toEqual({ x: 370, y: 248, ...small }), "taken"));
    // Nothing takes it: it grows from there to its place's size, about the middle of where it was drawn.
    d.sizeAt = () => small;
    d.springBack(held);
    expect(d.getBack()).toMatchObject({ x: 340, y: 215, w: 120, h: 170, begins: 0.5 });
  });

  // Regression (the Beast's hand looked at frame by frame, 2026-12-23): a card nothing took was drawn with no opacity from
  // its first frame, so it vanished under the pointer and stood in the hand at once.
  it("a card nothing took is seen flying to its own place, and lands there at its size", () => {
    class Drawn {
      readonly offsetWidth = 100;
      readonly offsetHeight = 140;
      getAttribute = (): string => "hand";
      closest = (): null => null;
      // Turned a little in the hand's fan, its box is wider and higher than it is.
      getBoundingClientRect = () => ({ left: 90, top: 690, right: 210, bottom: 850 });
    }
    vi.stubGlobal("Element", Drawn);
    vi.stubGlobal("document", { querySelectorAll: () => [new Drawn()], querySelector: () => null });
    const d = new DragStore();
    d.springBack({ uid: 5, from: "hand", x: 420, y: 330, grab: { x: 20, y: 30 }, w: 200, h: 280, over: null });
    vi.unstubAllGlobals();
    expect(d.getBack()?.home).toEqual({ x: 100, y: 700, w: 100, h: 140 });
    const face: CardFace = { uid: 5, title: "Back", text: "", kind: "block", rarity: "common", art: null, glyph: null, cost: null, upgraded: false };
    const [tag] = tagsWith(render(testStore().store, createElement(DragLayer, { faceOf: () => face, store: d })), { "data-drag-back": "5" });
    expect(tag).toContain("yard-home");
    expect(tag).not.toMatch(/opacity:0/);
    // From the middle of where it was let go (500, 440) to the middle of its place (150, 770), at half the size.
    expect(tag).toContain("--home-x:-350px;--home-y:330px;--home-size:0.5");
  });

  // Regression (as asked, 2026-12-23): UNDO had a card back in the hand in one frame, and nothing was heard.
  it("a card an undo gives back goes home from where it lay, as large as it lay, and one that comes to no hand does not", async () => {
    const at = (uid: string, zone: string, x: number, y: number, w: number, h: number) => ({
      dataset: { cardUid: uid },
      offsetWidth: w,
      offsetHeight: h,
      getAttribute: () => zone,
      closest: () => null,
      getBoundingClientRect: () => ({ left: x, top: y, right: x + w, bottom: y + h }),
    });
    class Drawn {}
    const card = (...a: Parameters<typeof at>) => Object.assign(new Drawn(), at(...a));
    let page = [card("5", "block:0", 100, 400, 60, 80), card("6", "block:1", 180, 400, 60, 80)];
    let pile: ReturnType<typeof card> | null = null;
    vi.stubGlobal("Element", Drawn);
    vi.stubGlobal("document", {
      querySelector: (what: string) => (what === '[data-zone="discard"]' ? pile : null),
      querySelectorAll: (what: string) => page.filter((c) => (what.includes(":not(") ? c.getAttribute() !== "hand" : what.includes('="hand"') ? c.getAttribute() === "hand" : what === `[data-card-uid="${c.dataset.cardUid}"]`)),
    });
    const d = new DragStore();
    const drawn = () => void (page = [page[0]!, card("6", "hand", 500, 700, 120, 160)]);
    sendHome(drawn, 20, d);
    expect(d.getBack()).toMatchObject({ uid: 6, from: "hand", refused: false, ms: 20, begins: 0.5, home: { x: 500, y: 700, w: 120, h: 160 } });
    // Its middle where the middle of the laid card was.
    expect([d.getBack()!.x + 60, d.getBack()!.y + 80]).toEqual([210, 440]);
    await new Promise((r) => setTimeout(r, 60));
    expect(d.getBack()).toBeNull();
    sendHome(() => {}, 20, d);
    expect(d.getBack()).toBeNull();
    // One card played and done with lies nowhere on the page: it comes out of the discard pile. Two at once stand there as they come.
    pile = card("", "", 900, 700, 60, 80);
    const gives = (...uids: readonly string[]) => () => void (page = [...page, ...uids.map((uid, i) => card(uid, "hand", 640 + 130 * i, 700, 120, 160))]);
    sendHome(gives("7", "8"), 20, d);
    expect(d.getBack()).toBeNull();
    sendHome(gives("9"), 20, d);
    expect(d.getBack()).toMatchObject({ uid: 9, begins: 0.5, home: { x: 640, y: 700 } });
    pile = null;
    await new Promise((r) => setTimeout(r, 60));
    sendHome(gives("10"), 20, d);
    expect(d.getBack()).toBeNull();
  });

  it("goes home in every game but one that wants none of it, at the player's speed, and with motion off is heard alone", () => {
    const on = { motion: "full", speed: "normal" } as const;
    expect(undoneMs(undefined, on)).toBe(170);
    expect(undoneMs({ undone: 0 }, on)).toBeNull();
    expect(undoneMs(false, on)).toBeNull();
    expect(undoneMs({ undone: 170 }, on)).toBe(170);
    expect(undoneMs({ undone: 170 }, { ...on, speed: "instant" })).toBe(0);
    expect(undoneMs({ undone: 170 }, { ...on, motion: "reduced" })).toBe(0);
  });

  // Regression (the X5 check, 2026-12-08): the drag layer took one size for every card, so a bench card two slots wide
  // was ghosted at a hand card's size. The ghost is the size of the card lifted.
  it("draws the ghost at the size of the card it lifts", () => {
    const d = new DragStore();
    const face: CardFace = { uid: 5, title: "Wide", text: "", kind: "block", rarity: "common", art: null, glyph: null, cost: null, upgraded: false };
    const ghostAt = (w: number, h: number) => {
      d.set({ uid: 5, from: "bench:0", x: 500, y: 400, grab: { x: 10, y: 10 }, w, h, over: null });
      const markup = render(testStore().store, createElement(DragLayer, { faceOf: () => face, store: d }));
      expect(tagsWith(markup, { "data-drag-ghost": "5" })).toHaveLength(1);
      return [...markup.matchAll(/data-card-uid="5"[^>]*style="[^"]*width:(\d+)px;height:(\d+)px/g)].map((m) => [Number(m[1]), Number(m[2])]);
    };
    expect(ghostAt(250, 170)).toEqual([[250, 170]]);
    expect(ghostAt(120, 170)).toEqual([[120, 170]]);
  });

  // Regression (the live build of block world, 2026-12-24): the card in the air is drawn a little turned, and a turned line
  // reaches past its box, so a face with a long line fitted at no size: a white sheet, no picture, its words at 9 px.
  it("is measured as it lies flat, and stands as it stood after", () => {
    const d = new DragStore();
    d.set({ uid: 5, from: "hand", x: 500, y: 400, grab: { x: 10, y: 10 }, w: 112, h: 146, over: null });
    const face: CardFace = { uid: 5, title: "Brace", text: "", kind: "skill", rarity: "common", art: null, glyph: null, cost: null, upgraded: false };
    const [ghost] = tagsWith(render(testStore().store, createElement(DragLayer, { faceOf: () => face, store: d })), { "data-drag-ghost": "5" });
    expect(ghost).toContain("rotate(-3deg)");
    expect(ghost).toContain("data-turned");
    const turned = { style: { transform: "rotate(-3deg)" } };
    const words = (inAir: boolean) => ({ closest: (what: string) => (inAir && what === "[data-turned]" ? turned : null) }) as unknown as HTMLElement;
    expect(flat(words(true), () => turned.style.transform)).toBe("none");
    expect(turned.style.transform).toBe("rotate(-3deg)");
    expect(() => flat(words(true), () => { throw new Error("no page"); })).toThrow("no page");
    expect(turned.style.transform).toBe("rotate(-3deg)");
    expect(flat(words(false), () => turned.style.transform)).toBe("rotate(-3deg)");
  });
});

// Regression (ask T7-drag-resize, the second game's slice, 2026-12-09): a card held while the window was resized kept
// its old size and its old place in the design box, so at 1024 the ghost was a 1440 card over 96 px cards and at 1920
// it stood about 220 px from the pointer. The browser's own resize is gfx/input/drag.spec.ts.
// Regression (the Beast's fresh player on a phone, 2026-12-22): a card held by its foot over a thing near the top of the
// window went out of the window by its name.
it("draws a card dragged to the window's top with its name inside the window", () => {
  const card = { grab: { x: 40, y: 150 }, w: 120, h: 170 };
  expect(ghostTop({ ...card, y: 60 })).toBeGreaterThan(0);
  expect(ghostTop({ ...card, y: 260 }), "where there is room").toBe(110);
});

// As asked, 2026-12-23: held over the lower half of a thing a card lay on that thing's plate, on the numbers it was about to change.
it("keeps the lowest corner of a card over what it stands clear of, and hangs it on the pointer above that", () => {
  const card = { grab: { x: 86, y: 116 }, w: 172, h: 232 };
  const low = (y: number): number => ghostTop({ ...card, y }, 598) + card.h + (card.w / 2) * Math.sin(Math.PI / 60);
  for (let y = 0; y <= 900; y += 7) expect(low(y), `pointer at ${y}`).toBeLessThan(598);
  expect(ghostTop({ ...card, y: 420 }, 598)).toBe(ghostTop({ ...card, y: 420 }));
  expect(ghostTop({ ...card, y: 700 }, null)).toBe(584);
});

describe("a drag through a resize", () => {
  it("draws the ghost at the card's new size, held at the same share of it, under the pointer's new place", () => {
    const s = { uid: 4, from: "hand", x: 500, y: 400, grab: { x: 36, y: 68 }, w: 120, h: 170, over: "slot:1" };
    const r = refit(s, { w: 96, h: 136 }, { x: 610, y: 455 });
    expect(r).toMatchObject({ uid: 4, from: "hand", x: 610, y: 455, w: 96, h: 136, over: "slot:1" });
    expect(r.grab.x / r.w).toBeCloseTo(s.grab.x / s.w, 9);
    expect(r.grab.y / r.h).toBeCloseTo(s.grab.y / s.h, 9);
    // The pointer stands where it held the card: the ghost's corner moves with it.
    expect(r.x - r.grab.x).toBeCloseTo(610 - 0.3 * 96, 9);
  });

  it("keeps the size it had where the card in its place cannot be read", () => {
    const s = { uid: 4, from: "hand", x: 500, y: 400, grab: { x: 36, y: 68 }, w: 120, h: 170, over: null };
    expect(refit(s, { w: 0, h: 0 }, { x: 1, y: 2 })).toMatchObject({ x: 1, y: 2, w: 120, h: 170, grab: { x: 36, y: 68 } });
  });
});
