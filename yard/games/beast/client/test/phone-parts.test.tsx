// The phone's parts as data (the YARD kit, beast stage 2, mender round 1, 2026-12-19): a hold read from the whole page's
// pointer events, a sheet's ground, a thing's chips and what its column lists, the discard pile's words and a past
// plan's rows; each answers a fault of the beast-phone verifier's r1. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/phone-parts.test.tsx
import { isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { STARSTRUCK } from "../../content/keys.ts";
import { MARKS } from "../../mechanics/cage/words.ts";
import { asWho } from "../who.ts";
import type { CageThing } from "../../mechanics/cage/words.ts";
import { statusWords } from "../cage.tsx";
import { PILE_OPENS, PILE_TIPS } from "../fight.tsx";
import { doorShut } from "../history.tsx";
import client from "../index.tsx";
import { pastPlanRows, tally } from "../phone/history.tsx";
import { chipRows, lineChips } from "../phone/marks.tsx";
import { signAt } from "../phone/parts.tsx";
import { discardWords, unsigned } from "../phone/play.tsx";
import { groundPress, holdPress, holdReads, opensPage } from "../phone/press.ts";
import { script } from "./scripted.ts";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** A pointer event of pointer `id` at (x, y), `after` ms from now by its own stamp, as the window hears it. */
const pointer = (type: string, id: number, x: number, y: number, after = 0): Event => Object.defineProperty(Object.assign(new Event(type), { pointerId: id, clientX: x, clientY: y }), "timeStamp", { value: performance.now() + after });

describe("a hold read from the whole page", () => {
  // The beast-phone verifier, r1 (non-blocking): in Chromium a hand card dragged off the bottom of the screen opened its
  // sheet, as the tab read the finger's moves and lift from its own events, which a drag takes from it.
  it("holds a press that stands still, and lets go of one the window hears move past the slop, lift or be cancelled", () => {
    vi.useFakeTimers();
    const page = new EventTarget();
    const held: string[] = [];
    const press = (what: string, then: () => void) => {
      holdPress(page, { pointerId: 7, clientX: 100, clientY: 300, timeStamp: performance.now() }, 10, 400, () => held.push(what));
      then();
      vi.advanceTimersByTime(1000);
    };
    press("still", () => page.dispatchEvent(pointer("pointermove", 7, 104, 306)));
    press("another finger moves", () => page.dispatchEvent(pointer("pointermove", 8, 300, 300)));
    press("dragged off the bottom", () => page.dispatchEvent(pointer("pointermove", 7, 110, 360)));
    press("lifted", () => page.dispatchEvent(pointer("pointerup", 7, 100, 300)));
    press("cancelled", () => page.dispatchEvent(pointer("pointercancel", 7, 100, 300)));
    expect(held).toEqual(["still", "another finger moves"]);
    // A finger that stood the time out behind a busy page has held, though its lift is heard before any timer runs.
    press("lifted late", () => page.dispatchEvent(pointer("pointerup", 7, 100, 300, 450)));
    expect(held).toEqual(["still", "another finger moves", "lifted late"]);
  });

  it("stops hearing the page once it holds or is let go of", () => {
    vi.useFakeTimers();
    const page = new EventTarget();
    const heard = vi.spyOn(page, "removeEventListener");
    const cancel = holdPress(page, { pointerId: 1, clientX: 0, clientY: 0, timeStamp: performance.now() }, 10, 400, () => {});
    cancel();
    expect(heard).toHaveBeenCalledTimes(3);
    holdPress(page, { pointerId: 1, clientX: 0, clientY: 0, timeStamp: performance.now() }, 10, 400, () => {});
    vi.advanceTimersByTime(400);
    expect(heard).toHaveBeenCalledTimes(6);
  });
});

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

  it("shows the card before the finger lifts, and takes it away once as it lifts, slides off or is lost", () => {
    expect(reads(() => {})).toEqual(["shown"]);
    expect(reads((page) => (stand(), page.dispatchEvent(pointer("pointermove", 7, 130, 290))))).toEqual(["shown"]);
    expect(reads((page) => (stand(), page.dispatchEvent(pointer("pointerup", 7, 100, 300))))).toEqual(["shown", "done"]);
    expect(reads((page) => (stand(), page.dispatchEvent(pointer("pointermove", 7, 100, 200)), page.dispatchEvent(pointer("pointerup", 7, 100, 200))))).toEqual(["shown", "done"]);
    expect(reads((page) => (stand(), page.dispatchEvent(pointer("pointercancel", 7, 100, 300))))).toEqual(["shown", "done"]);
    expect(reads((_page, cancel) => (stand(), cancel()))).toEqual(["shown", "done"]);
  });

  it("shows nothing for a tap, one heard late behind a busy page too, or for a drag", () => {
    expect(reads((page) => page.dispatchEvent(pointer("pointerup", 7, 100, 300)))).toEqual([]);
    expect(reads((page) => page.dispatchEvent(pointer("pointerup", 7, 100, 300, 450)))).toEqual([]);
    expect(reads((page) => page.dispatchEvent(pointer("pointermove", 7, 100, 250)))).toEqual([]);
  });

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

  it("takes a tap heard after its timer for the tap it was", () => {
    expect(reads((page) => (stand(), page.dispatchEvent(pointer("pointerup", 7, 100, 300, -400))))).toEqual(["shown", "never stood"]);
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

describe("a sheet's ground", () => {
  // The beast-phone verifier, r1: a hold on a hand tab opened its sheet under the finger, and the release's click landed
  // on the sheet's ground and shut it.
  it("shuts the sheet on a tap that began on its ground, and not on the click of a press that began before it", () => {
    const g = groundPress();
    expect(g.click(true), "the hold's release, its press begun on the tab").toBe(false);
    g.down(true);
    expect(g.click(true), "a tap on the ground").toBe(true);
    g.down(false);
    expect(g.click(true), "a press on the face let go over the ground").toBe(false);
    g.down(true);
    expect(g.click(false)).toBe(false);
    expect(g.click(true), "a second click with no press").toBe(false);
  });
});

describe("a thing's chips on a phone", () => {
  const chair: CageThing = { uid: 1, name: "Researcher", cls: "safe", nerve: 8, fright: 2, panic: 0, push: 3, inCage: false, out: 0, marks: [MARKS.hiding, MARKS.spooked], family: [] };

  // Faults 2 and 3 (the beast-phone verifier, r1): a thing's column listed neither its marks and statuses nor, on a
  // line under 96 px wide, its push.
  it("gives each mark, status and the push of a thing, its Block first, in the desk's words, and its column lists them", () => {
    const chips = lineChips(chair, { block: 2, statuses: { [STARSTRUCK]: 1 } as never }, client.words.block, null, null);
    const rows = chipRows(chips);
    expect(rows.map((r) => r.title)).toEqual([chips[0]!.tip.title, "Push: 3", "Hiding", "Jumpy", statusWords(STARSTRUCK, 1).title]);
    expect(rows[2]!.line).toBe(asWho("Researcher", MARKS.hiding.tip));
    expect(chips.find((c) => c.key === "push")?.field).toBe("push:e1");
    expect(chips.find((c) => c.key === `status-${STARSTRUCK}`)?.attrs).toEqual({ "data-status-of": "e1", "data-status": "starstruck" });
    expect(lineChips({ ...chair, marks: [] }, null, client.words.block, null, null).map((c) => c.key)).toEqual(["push"]);
  });

  // As asked, 2026-12-23: what a card puts on a thing's push or takes off it wears the push's own sign, and an exact break
  // is the lit gate at the end of its Fright (phone/play.tsx), so it has no chip.
  it("ends with what the card held makes of its push, and with nothing for an exact break", () => {
    const after = (x: CageThing, p: Parameters<typeof lineChips>[4], calming = false) => lineChips({ ...x, marks: [] }, null, client.words.block, null, p, calming).find((c) => c.key === "forecast");
    const exact = after(chair, { fright: 8, panic: 0, push: 3, inCage: true });
    expect(exact).toBeUndefined();
    const over = after(chair, { fright: 10, panic: 2, push: 5, inCage: true });
    expect(over).toMatchObject({ glyph: "push", n: "→5", tone: "warn", attrs: { "data-runs-in": "e1" }, tip: { title: "2 more push" } });
    const caged = { ...chair, fright: 11, panic: 3, inCage: true };
    const calmed = after(caged, { fright: 9, panic: 1, push: 4, inCage: true }, true);
    expect(calmed).toMatchObject({ glyph: "push", n: "→4", tip: { title: "1 extra push left" } });
    expect(calmed?.attrs).not.toHaveProperty("data-runs-in");
    // Short of its nerve the line's own dashed number says it all; with no card held nothing is said.
    expect(after(chair, { fright: 6, panic: 0, push: 3, inCage: false })).toBeUndefined();
    expect(after(chair, null)).toBeUndefined();
  });

  it("tells with a thing itself only the chips that no sign in its column says, once each and never its own words", () => {
    const own = { title: "Researcher", line: "Fright 2 of 8." };
    const hidden = { title: "Hidden", line: "Its next move is hidden." };
    const push = { title: "Push: 3", line: "It pushes the bars with 3." };
    expect(unsigned(own, [hidden], [push, hidden, own, push])).toEqual([push]);
  });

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

describe("the discard pile's words", () => {
  // Fault 4 (the beast-phone verifier, r1): the discard pile's words counted the cards played this turn ("Cards played
  // this turn: 2") and named none; the desk names them.
  it("names the cards played this turn and counts the cards used up under the pile's own words", () => {
    const w = discardWords(["Creepy Mask", "Selfie"], 1, true);
    expect(w.title).toBe(PILE_TIPS.discard.title);
    expect(w.line.endsWith(PILE_OPENS)).toBe(true);
    const node = w.extra?.node;
    expect(isValidElement(node)).toBe(true);
    const listed = renderToStaticMarkup(node as never);
    expect(listed).toContain(`Creepy Mask, Selfie. ${PILE_TIPS.played.line}`);
    expect(listed).toContain(`${PILE_TIPS.exhausted.title}: 1`);
    expect(discardWords([], 0, false)).toEqual({ title: PILE_TIPS.discard.title, line: PILE_TIPS.discard.line });
  });
});

describe("a past plan's rows", () => {
  // Fault 6 (the beast-phone verifier, r1): each room of a past plan was its own 28 by 18 px anchor; a tap on the plan
  // now lists them all, so every room is counted once.
  it("counts every room of every kept plan once, the rooms shut as the desk marks them", () => {
    const videos = script(null).history.videos;
    expect(videos.length).toBeGreaterThan(0);
    for (const v of videos)
      v.plans.forEach((plan, i) => {
        const last = i === v.plans.length - 1;
        const rows = pastPlanRows(plan, v.result, last);
        const n = (title: string) => Number(/: (\d+)$/.exec(title)?.[1] ?? (title === "The video ends here" ? 1 : NaN));
        expect(rows.reduce((a, r) => a + n(r.title), 0), `video ${v.n} act ${plan.act}`).toBe(plan.map.stops.length);
        const shut = plan.map.stops.filter((s) => doorShut(s, plan, v.result, last)).length;
        expect(rows.find((r) => r.title.startsWith("Shut: "))?.title ?? "Shut: 0").toBe(`Shut: ${shut}`);
      });
    expect(tally(["Fight", "Shop", "Fight"])).toBe("Fight ×2, Shop");
  });
});
