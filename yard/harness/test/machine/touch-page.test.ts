// What `yard touch` and `yard look` make of a page, on one of a few lines: two cards, two foes, a pick, DONE and UNDO, and
// one fault at a time laid in it. Regressions (2026-12-22, the first person to use the two): a pick that took no press
// only after its card was played by two presses, one of whose cards could only be told DONE, and an attack that always hit
// the first foe all went unnamed; "nobody can play on" was said where UNDO worked; `look` pressed a pile that said "6" when
// told DISCARD, and refused words that its own `said` had printed. Pelagic, the first game with a hand of its own to be read,
// was told that nothing plays a card that is pressed and then one of the hand's other cards.

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { launch } from "../../../packages/shell/gfx/browser.ts";
import { type TouchPage, touchPage } from "../../../packages/shell/gfx/touch-page.ts";
import { Toucher } from "../../../packages/shell/gfx/touch.ts";

type Fault = "none" | "after presses" | "no card" | "nothing" | "first foe" | "no place";
const PEEK = 1;
const JAB = 3;
const TUCK = 4;

/** The page: card 1 asks for card 2, card 3 hits the foe it is played at, card 4 is pressed and then card 2, and no drag plays it. */
function game(fault: string): void {
  type S = { rev: number; asks: boolean; by: string; up: number | null; hand: number[]; hits: string[]; was: string | null };
  const first: S = { rev: 0, asks: false, by: "", up: null, hand: [1, 2, 3, 4], hits: [], was: null };
  let s: S = structuredClone(first);
  const NAMES: Record<number, string> = { 1: "Peek", 2: "Plain", 3: "Jab", 4: "Tuck" };
  const box = (x: number, y: number, w: number, h: number): string => `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;
  const takes = (key: string): boolean => !(fault === "nothing" || (fault === "after presses" && s.by === "presses") || (fault === "no card" && key.startsWith("chooseCard")));
  const draw = (): void => {
    document.body.dataset["pageKind"] = "fight";
    if (s.asks) document.body.dataset["pending"] = "pick";
    else delete document.body.dataset["pending"];
    const card = (uid: number, i: number): string => `<div data-card-uid="${uid}" data-card-zone="hand" data-card="${NAMES[uid]}" ${s.asks && takes("chooseCard") ? `data-action-key="chooseCard:${uid}"` : ""} tabindex="0" style="${box(100 + i * 150, 20, 120, 160)}background:#ccc;outline:${s.up === uid ? 3 : 0}px solid red">${NAMES[uid]}</div>`;
    const foe = (n: number): string => `<div data-drop="e${n}" style="${box(n * 300, 100, 120, 200)}background:#aaa">4${n} / 4${n}</div>`;
    const button = (key: string, words: string, x: number, more = ""): string => `<button data-action-key="${key}" ${more} style="${box(x, 650, 90, 50)}">${words}</button>`;
    document.body.innerHTML = `<div data-drop="stage" style="${box(0, 0, 1200, 560)}"></div>${foe(1)}${foe(2)}<div data-zone="hand" style="${box(0, 580, 800, 200)}">${s.hand.map(card).join("")}</div>${s.asks ? (takes("doneChoosing") ? button("doneChoosing", "DONE", 900) : "") : button("endTurn", "END TURN", 900)}<button data-control="undo" ${s.was === null ? "disabled" : ""} style="${box(1010, 650, 90, 50)}">UNDO</button><button aria-label="Open the discard pile" style="${box(1120, 650, 60, 50)}">6</button>`;
  };
  const act = (key: string, by: string): boolean => {
    const [verb, uid, at] = key.split(":");
    if (!legal().includes(key)) return false;
    const was = JSON.stringify(s);
    const hand = s.hand.filter((c) => c !== Number(uid));
    s = { ...s, rev: s.rev + 1, by, up: null, was, hand, asks: verb === "play" && uid === "1", hits: at === undefined ? s.hits : [...s.hits, at] };
    draw();
    return true;
  };
  const legal = (): string[] => (s.asks ? [...s.hand.map((c) => `chooseCard:${c}`), "doneChoosing"] : [...(s.hand.includes(1) ? ["play:1"] : []), ...(s.hand.includes(3) ? ["play:3:e1", "play:3:e2"] : []), ...(s.hand.includes(4) && s.hand.includes(2) ? ["play:4:c2"] : []), "endTurn"]);
  /** The card let go or its place pressed at a point. */
  const played = (uid: number, x: number, y: number, by: string): void => {
    const foe = document.elementsFromPoint(x, y).map((e) => e.getAttribute("data-drop")).find((d) => d?.startsWith("e"));
    if (y > 560) return;
    if (uid === 1) act("play:1", by);
    if (uid === 3 && foe != null) act(`play:3:${fault === "first foe" ? "e1" : foe}`, by);
  };
  let held: { uid: number | null; x: number; y: number } | null = null;
  addEventListener("pointerdown", (e) => {
    const card = (e.target as Element).closest("[data-card-uid]");
    held = { uid: card === null ? null : Number(card.getAttribute("data-card-uid")), x: e.clientX, y: e.clientY };
  });
  addEventListener("pointerup", (e) => {
    const from = held;
    held = null;
    if (from === null) return;
    const el = (e.target as Element).closest<HTMLElement>("[data-action-key], [data-control]");
    if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 10) {
      if (from.uid !== null && !s.asks) played(from.uid, e.clientX, e.clientY, "a drag");
    } else if (el?.dataset["control"] === "undo" && s.was !== null) {
      s = { ...(JSON.parse(s.was) as S), rev: s.rev + 1 };
      draw();
    } else if (el?.dataset["actionKey"] !== undefined) act(el.dataset["actionKey"], "a press");
    else if (s.up === 4 && from.uid === 2 && fault !== "no place") act("play:4:c2", "presses");
    else if (from.uid !== null) (s = { ...s, up: s.up === from.uid ? null : from.uid }), draw();
    else if (s.up !== null && !s.asks) played(s.up, e.clientX, e.clientY, "presses");
  });
  addEventListener("keydown", (e) => e.key === "Escape" && ((s = { ...s, up: null }), draw()));
  Object.assign(window, {
    reset: () => ((s = structuredClone(first)), draw()),
    __yard: {
      revision: () => s.rev,
      here: () => JSON.stringify([s.asks, s.hand, s.hits]),
      legal: () => legal().map((key) => ({ key, name: key })),
      gesture: (key: string) => {
        const [verb, uid, at] = key.split(":");
        const press = (card: string) => ({ kind: "click", at: `[data-card-uid="${card}"]` });
        if (at?.startsWith("c")) return { kind: "steps", steps: [press(uid!), press(at.slice(1))] };
        return verb === "play" ? { kind: "drag", from: `[data-card-uid="${uid}"]`, to: `[data-drop="${at ?? "stage"}"]` } : { kind: "click", at: `[data-action-key="${key}"]` };
      },
      act: (key: string) => Promise.resolve({ ok: act(key, "the hook") }),
      settle: () => Promise.resolve(),
      errors: () => [],
    },
  });
  draw();
}

let browser: Awaited<ReturnType<typeof launch>>;
beforeAll(async () => void (browser = await launch()), 600_000);
afterAll(() => browser.close());

const open = async (fault: Fault) => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  await page.addInitScript(touchPage);
  await page.goto("about:blank");
  await page.evaluate(game, fault);
  return page;
};
const faults = async (fault: Fault, uid: number): Promise<readonly string[]> => {
  const page = await open(fault);
  const t = new Toucher(page, () => page.evaluate(() => (window as unknown as { reset(): void }).reset()));
  const r = await t.card(uid, { [PEEK]: "Peek", [JAB]: "Jab", [TUCK]: "Tuck" }[uid]!);
  await page.close();
  return r.faults.map((f) => `${f.kind}: ${f.gesture}`);
};

describe("a card used every way a hand uses it", () => {
  it("is named by its fault, and by no other", async () => {
    expect(await faults("none", PEEK)).toEqual([]);
    expect(await faults("none", JAB)).toEqual([]);
    expect(await faults("none", TUCK)).toEqual([]);
    expect(await faults("no place", TUCK)).toEqual(["no-gesture: a press on it and one on its place"]);
    expect(await faults("after presses", PEEK)).toEqual(["only-undo: pressed, and its place pressed"]);
    expect(await faults("nothing", PEEK)).toEqual(["only-undo: played"]);
    expect(await faults("no card", PEEK)).toEqual(["choice-dead: played"]);
    expect(await faults("first foe", JAB)).toEqual(["wrong-foe: let go on the foe"]);
  }, 300_000);
});

describe("what `look` finds by its words", () => {
  it("is what `said` lists, the foes by their place, and never a thing drawn with other words", async () => {
    const page = await open("none");
    const T = <R>(f: (t: TouchPage) => R): Promise<R> => page.evaluate(`(${f.toString()})(window.__touch)`) as Promise<R>;
    expect(await T((t) => t.said().filter((s) => t.find(s.text).length === 0).map((s) => s.text))).toEqual([]);
    expect(await T((t) => t.said().filter((s) => s.what === "place").map((s) => s.text))).toEqual(["foe 1 41 / 41", "foe 2 42 / 42"]);
    expect(await T((t) => [t.find("foe 2"), t.find("DISCARD").length, t.called("DISCARD").length])).toEqual([[{ x: 660, y: 200 }], 0, 1]);
    await page.close();
  }, 120_000);
});
