// The phone's parts as data (the YARD kit, beast stage 2, mender round 1, 2026-12-19): a hold read from the whole page's
// pointer events, a sheet's ground, a thing's chips and what its column lists, the discard pile's words and a past
// plan's rows; each answers a fault of the beast-phone verifier's r1. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/phone-parts.test.tsx
import { afterEach, describe, expect, it, vi } from "vitest";
import { startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { MARKS } from "../../mechanics/cage/words.ts";
import type { CageThing } from "../../mechanics/cage/words.ts";
import { signAt } from "../phone/parts.tsx";
import { holdReads, opensPage } from "../phone/press.ts";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** A pointer event of pointer `id` at (x, y), `after` ms from now by its own stamp, as the window hears it. */
const pointer = (type: string, id: number, x: number, y: number, after = 0): Event => Object.defineProperty(Object.assign(new Event(type), { pointerId: id, clientX: x, clientY: y }), "timeStamp", { value: performance.now() + after });

describe("a finger held on a hand card reads it while it is down", () => {
  const over = (_x: number, y: number) => y > 280;
  const reads = (then: (page: EventTarget, cancel: () => void) => void): readonly string[] => {
    vi.useFakeTimers();
    const page = new EventTarget();
    const said: string[] = [];
    const cancel = holdReads(page, { pointerId: 7, clientX: 100, clientY: 300, timeStamp: performance.now() }, 10, 400, over, { show: () => said.push("shown"), done: (stood) => said.push(stood ? "done" : "never stood") });
    then(page, cancel);
    vi.advanceTimersByTime(1000);
    return said;
  };
  const stand = () => vi.advanceTimersByTime(500);

  // Regression (2026-12-23): a finger that strayed 7 px as it stood had lifted the card, and slid away it played the card
  // unseen behind the sheet its hold had opened.
  it("plays nothing when a finger that strayed as it stood slides off the card", () => {
    vi.useFakeTimers();
    const page = new EventTarget();
    vi.stubGlobal("window", page);
    vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible", querySelector: () => null, querySelectorAll: () => [] as never[] }));
    const dropped = vi.fn(() => "taken" as const);
    const press = { pointerId: 7, clientX: 100, clientY: 300, timeStamp: performance.now() };
    const pick = () => startDrag({ uid: 9, from: "hand", event: { ...press, button: 0, isPrimary: true, pointerType: "touch", target: null }, card: { x: 80, y: 180, w: 84, h: 119 }, blocked: () => false, over: () => "stage", onDrop: dropped });
    const hold = () => holdReads(page, { ...press, timeStamp: performance.now() }, 10, 400, over, { show: () => {}, done: () => {} });
    const slide = (first: readonly [number, number]) => {
      page.dispatchEvent(pointer("pointermove", 7, ...first));
      vi.advanceTimersByTime(500);
      page.dispatchEvent(pointer("pointermove", 7, 120, 150));
      page.dispatchEvent(pointer("pointerup", 7, 120, 150));
    };
    for (const first of [[105, 295], [100, 300]] as const) {
      dropped.mockClear();
      pick();
      slide(first);
      expect(dropped, "a drag no hold reads is dropped where it is let go").toHaveBeenCalledTimes(1);
      hold();
      pick();
      slide(first);
      expect(dropped).toHaveBeenCalledTimes(1);
    }
    // The same drag begun in time, its first move heard after the hold's timer behind a busy page.
    dropped.mockClear();
    hold();
    pick();
    vi.advanceTimersByTime(500);
    page.dispatchEvent(pointer("pointermove", 7, 110, 250, -400));
    page.dispatchEvent(pointer("pointerup", 7, 120, 150));
    expect(dropped, "a quick drag heard late").toHaveBeenCalledTimes(1);
  });

  // Regression (played by finger, 2026-12-23): a tap that puts the picked card back, heard late, left its page over the fight.
  it("opens the picked card's page for a finger that stood, and leaves none open for a tap heard late", () => {
    const opens = (after: number): readonly string[] => {
      vi.useFakeTimers();
      const page = new EventTarget(), said: string[] = [];
      holdReads(page, { pointerId: 7, clientX: 100, clientY: 300, timeStamp: performance.now() }, 10, 400, over, opensPage(() => said.push("open"), () => said.push("shut")));
      stand();
      page.dispatchEvent(pointer("pointerup", 7, 100, 300, after));
      return said;
    };
    expect(opens(0)).toEqual(["open"]);
    expect(opens(-400)).toEqual(["open", "shut"]);
  });
});

describe("a thing's chips on a phone", () => {
  const chair: CageThing = { uid: 1, name: "Researcher", cls: "safe", nerve: 8, fright: 2, panic: 0, push: 3, inCage: false, out: 0, marks: [MARKS.hiding, MARKS.spooked], family: [] };

  // As asked (2026-12-23): a finger held on a sign explains that sign. Regression (played by finger that day): whichever
  // sign was held, the thing's column told them all, 160 words over the whole height of the phone.
  it("reads the one sign under a finger, a finger's width round a small one, and none beside them", () => {
    const sign = (title: string, x: number, y: number, w: number, h: number) => ({ row: { title, line: "" }, at: { x, y, w, h } });
    const line = sign("Fright", 100, 300, 80, 44), push = sign("Push", 150, 310, 28, 20), over = sign("Block", 104, 270, 24, 18);
    const at = (x: number, y: number) => signAt([line, push, over], { x, y })?.title ?? null;
    expect([at(110, 320), at(160, 320), at(116, 279)]).toEqual(["Fright", "Push", "Block"]);
    expect([at(96, 279), at(116, 262)]).toEqual(["Block", "Block"]);
    expect([at(140, 200), at(90, 200)]).toEqual([null, null]);
  });
});

