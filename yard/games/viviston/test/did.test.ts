// A second press where something was just taken or paid for takes and pays nothing (`client/move/did.ts`).
// Reported 2026-12-24: two wrecks had the same part; after a click on "Take Twin Lance" the second one's stood in the same place under the same words, and a second click took it too.

import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { isGuarded, isGuarding } from "../../../packages/shell/src/ui/click.ts";
import { engine } from "../client/engine.ts";
import type * as Did from "../client/move/did.ts";
import { DID } from "../client/words.ts";
import type { Ask, CardOffer, RunState } from "../rules/types.ts";

type Box = { readonly left: number; readonly top: number; readonly width: number; readonly height: number };
/** Just enough of an element for a press on it. */
class El {
  readonly box: Box; readonly offsetHeight: number; readonly style = { cssText: "" }; className = ""; textContent = ""; ariaHidden = ""; there = true;
  constructor(box: Box = { left: 0, top: 0, width: 0, height: 0 }) { this.box = box; this.offsetHeight = box.height; }
  closest(css: string): El | null { return css.includes("undo") ? null : this; }
  matches(): boolean { return false; }
  querySelector(): null { return null; }
  getBoundingClientRect() { const { left, top, width, height } = this.box; return { left, top, width, height, right: left + width, bottom: top + height }; }
  remove(): void { this.there = false; }
}
const page = new EventTarget(), plates: El[] = [], frames: (() => void)[] = [];
let now = 0, coming = false, did: typeof Did;
/** So much time goes by, a picture every 20 ms. */
const lasts = (ms: number): void => { for (const end = now + ms; now < end; ) { now = Math.min(end, now + 20); for (const f of frames.splice(0)) f(); } };

beforeAll(async () => {
  vi.stubGlobal("Element", El); vi.stubGlobal("performance", { now: () => now }); vi.stubGlobal("requestAnimationFrame", (f: () => void) => frames.push(f));
  vi.stubGlobal("addEventListener", page.addEventListener.bind(page)); vi.stubGlobal("getComputedStyle", () => ({ fontSize: "18px", fontFamily: "x" }));
  vi.stubGlobal("document", { documentElement: { dataset: {} }, body: { dataset: {}, append: (el: El) => plates.push(el) }, createElement: () => new El(), querySelector: (css: string) => (coming && css.includes("data-coming") ? new El() : null) });
  did = await import("../client/move/did.ts"); did.watches();
});
// The files of this game share a worker: a page left standing here met whatever file came next, and that one did not load.
afterAll(() => { vi.unstubAllGlobals(); });
beforeEach(() => { coming = false; lasts(20_000); plates.splice(0); });

/** A click there, or a key's on it (`detail` 0): whether the page hears it. */
function press(el: El, by: "mouse" | "key" = "mouse", off = 0, made = now): boolean {
  const { left, top, width, height } = el.box, e = Object.defineProperties(new Event("click", { cancelable: true }), { timeStamp: { value: made }, target: { value: el }, isTrusted: { value: true }, detail: { value: by === "key" ? 0 : 1 }, clientX: { value: by === "key" ? 0 : left + width / 2 + off }, clientY: { value: by === "key" ? 0 : top + height / 2 } });
  let hears = false; const hear = (): void => { hears = true; }; page.addEventListener("click", hear); page.dispatchEvent(e); page.removeEventListener("click", hear); return hears;
}
const stateOf = (name: string): RunState => (JSON.parse(readFileSync(new URL("./fixtures/saves-493ad4aca.json", import.meta.url), "utf8")) as { readonly saves: Readonly<Record<string, RunState>> }).saves[name]!;
const part = (id: string): CardOffer => ({ id, level: 0, way: null }), wreck = () => ({ foe: "lighter", parts: [part("looseOne"), part("hatStand")], fate: null });
const asked = (ask: Ask, more: Partial<RunState> = {}): RunState => ({ ...stateOf("3 ask wrecks"), cost: {}, returns: [], people: [], containers: 1, place: { at: "chart" }, asks: [ask], ...more }) as RunState;
const before = (s: RunState) => engine.observe(s), wrecks = (more: Partial<RunState> = {}): RunState => asked({ ask: "wrecks", rank: "fight", group: "roadsMindTheDoor", wrecks: [wreck(), wreck()] }, more);
const HERE = new El({ left: 600, top: 200, width: 220, height: 300 }), THERE = new El({ left: 900, top: 200, width: 220, height: 300 });
/** The part that both wrecks have is taken off the first one. */
const takes = (by: "mouse" | "key" = "mouse"): void => { expect(press(HERE, by)).toBe(true); did.done("graft:0:looseOne", before(wrecks()), false); };

test("a second click where the first wreck's part was, 100 to 700 ms later, takes no other one's, and the word says meanwhile what has happened", () => {
  for (const ms of [100, 300, 450, 600, 700]) {
    takes(); expect(plates.at(-1)).toMatchObject({ textContent: DID.taken, there: true });
    lasts(ms); expect(press(HERE, "mouse", 2), `${ms} ms later`).toBe(false); expect(plates.at(-1)?.there).toBe(true); lasts(20_000);
  }
});
test("once what stands there now has been seen, the word is gone and the place takes a press", () => {
  takes(); lasts(did.SEEN + 60); expect(plates.at(-1)?.there).toBe(false); expect(press(HERE)).toBe(true);
});
test("it is counted from when that is there, and not from the press", () => {
  takes(); coming = true; lasts(1500); coming = false; lasts(600); expect(press(HERE)).toBe(false); lasts(300); expect(press(HERE)).toBe(true);
});
test("a page that stands still between the two hears the second one late, and it takes nothing all the same", () => {
  takes(); const made = now + 600; now += 2500; expect(press(HERE, "mouse", 1, made)).toBe(false); lasts(100); expect(press(HERE, "mouse", 1)).toBe(false);
});
test("a page that stands still before it hears the first one says it all the same, and is shut from then on", () => {
  const made = now; now += 4500; expect(press(HERE, "mouse", 0, made)).toBe(true); lasts(200); did.done("graft:0:looseOne", before(wrecks()), false); expect(plates.at(-1)).toMatchObject({ textContent: DID.taken, there: true }); lasts(600); expect(press(HERE)).toBe(false);
});
test("a press that was made while the place was shut takes nothing, though the page hears of it only once it is open again", () => {
  takes(); const made = now + 600; lasts(did.SEEN + 400); expect(plates.at(-1)?.there).toBe(false); expect(press(HERE, "mouse", 1, made)).toBe(false); expect(press(HERE)).toBe(true);
});
test("another place takes a press at once", () => { takes(); lasts(40); expect(press(THERE)).toBe(true); });
test("a finger's tap opens no words there either, and what presses by itself is told to wait", () => {
  takes(); lasts(300); expect([isGuarded({ x: 700, y: 350, at: now }), isGuarded({ x: 1000, y: 350, at: now }), isGuarding(now)]).toEqual([true, false, true]); lasts(700); expect(isGuarding(now)).toBe(false);
});
test("a second press of the key takes nothing either, until the player goes elsewhere with it", () => {
  takes("key"); lasts(300); expect(press(HERE, "key")).toBe(false); page.dispatchEvent(Object.defineProperties(new Event("keydown"), { key: { value: "Tab" }, target: { value: HERE } })); expect(press(THERE, "key")).toBe(true);
});
test("a key that is held down is one press", () => {
  const held = Object.defineProperties(new Event("keydown", { cancelable: true }), { key: { value: "Enter" }, repeat: { value: true }, target: { value: HERE } }); page.dispatchEvent(held); expect(held.defaultPrevented).toBe(true);
});
test("while her hand still closes on it the place is shut, and what the run then does counts from there", () => {
  expect(press(HERE)).toBe(true); did.does("graft:0:looseOne", before(wrecks())); lasts(950); expect(press(HERE)).toBe(false);
  did.done("graft:0:looseOne", before(wrecks()), false); expect(plates).toHaveLength(1); lasts(500); expect(press(HERE)).toBe(false); lasts(400); expect(press(HERE)).toBe(true);
});
test("the word is what has happened, and none stands where nothing is taken yet", () => {
  const full = (s: RunState): RunState => ({ ...s, containers: s.racks - s.deck.filter((c) => c.from !== "start").length }), offers = [part("looseOne")], word = (key: string, s: RunState): string | null => did.wordOf(key, before(s)), port = { ...stateOf("3 port"), cost: {}, returns: [], blood: 40 } as RunState;
  const parts = (from: "grow" | "signal"): RunState => asked({ ask: "parts", from, cards: offers });
  expect([word("graft:0:looseOne", wrecks()), word("eat:0", wrecks()), word("strip:0", wrecks()), word("take:looseOne", parts("grow")), word("take:looseOne", parts("signal")), word("arm:davit", asked({ ask: "arm", kinds: ["davit"] })), word("yes:wiebke", asked({ ask: "aboard", who: ["wiebke"], from: "hard", deal: null }))])
    .toEqual([DID.taken, DID.eaten, DID.stripped, DID.grown, DID.taken, DID.grown, DID.aboard]);
  // A part, somebody, a part made better, blood: she is asked first which one gets better.
  expect([0, 3, 4, 5].map((i) => word(`deal:${i}`, port))).toEqual([DID.taken, DID.hired, null, DID.taken]);
  // She has no cubicle free, and says first what is cut loose for it.
  expect([word("graft:0:looseOne", full(wrecks())), word("take:looseOne", full(parts("grow"))), word("home", port), word("none", parts("signal"))]).toEqual([null, null, null, null]);
});
