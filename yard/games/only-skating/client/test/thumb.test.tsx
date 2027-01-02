// What a finger's tap does in a fight, and what it leaves behind: a tap that is lost, or that does more than was meant, is
// the fault (played through by thumb at 844 by 390, 2026-12-24). That the first tap raises and the second takes is
// second-tap.test.tsx.

import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it } from "vitest";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { OverStage, useBodies } from "../fight.tsx";
import { position } from "../lesson.ts";
import type { Shape } from "../shape.tsx";
import { SHEET } from "../sheet.ts";
import { ahead, bringsNow } from "../would.ts";
import type { Form } from "./page.tsx";
import { FORMS, boxAt, live, stands, storeAt } from "./page.tsx";
import { spotFight } from "../../test/helpers/spots.ts";
import { phoneCard } from "../phone/table.ts";
import { encounterOf, layoutFor } from "../table.tsx";

afterEach(() => setInputKind("mouse"));

const FIGHT = position({ line: ["ollie_flip", "ollie_180"], hand: ["boneless", "feeble"], energy: 3 });

it("a tap on what lies over the stage plays the card that is up, and nothing while none is", async () => {
  const done: string[] = [];
  for (const takes of ["play:9", null]) {
    const on = await stands(<OverStage takes={takes as never} act={(key) => void done.push(key)}><span data-sign="">The Great No</span></OverStage>);
    await on.point("data-sign");
    await on.click();
  }
  expect(done).toEqual(["play:9"]);
});

// A tap on the middle of a foe opened the words of a sign that lay over him, and nothing landed (a visitor's three fights by finger, 2027-01-02).
it("a finger on a foe's body lands the line on him through a sign that lies there, beside him and by the mouse it is the sign's, and a button keeps its own", () => {
  const done: string[] = [], body = (key: string, left: number) => ({ dataset: { actionKey: key }, firstElementChild: { getBoundingClientRect: () => ({ left, right: left + 40, top: 100, bottom: 180 }) } });
  let bodies!: ReturnType<typeof useBodies>;
  const Fight = () => ((bodies = useBodies((key) => void done.push(key))), null);
  renderToStaticMarkup(<Fight />);
  const marks = new Set<string>(), fight = { querySelectorAll: () => [body("land:1", 300), body("land:2", 330)], toggleAttribute: (name: string, on: boolean) => void (on ? marks.add(name) : marks.delete(name)), removeAttribute: (name: string) => void marks.delete(name) };
  const tap = (x: number, y: number, pointerType: string, button = false) => {
    bodies.onPointerDownCapture({ currentTarget: fight, clientX: x, clientY: y, pointerType } as never);
    // The sign's words wait for a hold from here on (ui/Tip.tsx `actsOf`).
    const holds = marks.has("data-takes-clicks");
    return [holds, bodies.takes({ currentTarget: fight, detail: 1, target: { closest: () => (button ? {} : null) } } as never), marks.size];
  };
  expect([tap(310, 140, "touch"), tap(345, 140, "touch"), tap(310, 90, "touch"), tap(310, 140, "mouse"), tap(310, 140, "touch", true)]).toEqual([[true, true, 0], [true, true, 0], [false, false, 0], [false, false, 0], [true, false, 0]]);
  expect(done).toEqual(["land:1", "land:2"]);
});

// NEXT and SKIP shared a corner, and the tap after NEXT was SKIP: the whole lesson gone.
it("the lesson's SKIP has a corner of the page to itself in every step, where NEXT never stands", () => {
  const rules = SHEET.split("\n").filter((x) => x.startsWith(`[data-region="lesson"]`)), says = (selector: string) => rules.find((x) => x.startsWith(`${selector} {`)) ?? "";
  expect(says(`[data-region="lesson"] [data-is="skip"]`)).toMatch(/position: fixed; top: \d+px; right: \d+px;/);
  // The corner is the page's, and not the box's, only while the box is moved by no transform.
  for (const box of [`[data-form="desk"]`, `[data-form="phone"]:not([data-low][data-waits])`, `[data-form="phone"][data-low][data-waits]`]) expect(says(`[data-region="lesson"]${box}`), box).toContain("transform: none");
  expect(rules.filter((x) => x.includes(`[data-is="on"]`) && x.includes("position:"))).toEqual([]);
});

// With an explanation open the next tap on LAND, on RIDE ON or on a card only closed it.
it.each(FORMS)("a press anywhere on LAND, on RIDE ON or on a card goes through any explanation that is open (%s)", async (form) => {
  const on = await live(storeAt(FIGHT), form), of = (mark: string) => on.of("button").filter((x) => x[mark] !== undefined), ends = [...of("data-land"), ...of("data-tail")], cards = of("data-fan");
  expect([of("data-land").length > 0, of("data-tail").length, cards.length]).toEqual([true, 1, 2]);
  for (const x of [...ends, ...cards]) expect(x["data-tip-through"], x["data-action-key"]).toBe("");
  for (const x of ends) expect(x["data-tap-whole"], x["data-action-key"]).toBe("");
});

// After RIDE ON was tapped and the foes' turn was over, the line said what one more ride would leave, 67 where it was 20, and
// the foes' bars had lost their marks, until something else was touched; by mouse, which still rested on it, 37 where it was 10.
const TOUCH = { pointerType: "touch" }, RIDE = "endTurn:ride";
type On = Awaited<ReturnType<typeof live>>;
/** What the page says once it has reckoned what each card would do: until then a card is without what it brings. */
const says = async (on: On, store: Store<Shape>) => {
  await on.after(() => expect.poll(() => ((o) => (ahead.begin(o), o.screen.view !== "encounter" || bringsNow(o).size === o.screen.hand.length))(store.getSnapshot().model.obs!)).toBe(true));
  return { says: on.says(), bars: on.of("span").filter((x) => x["data-scrape"] !== undefined).map((x) => [x["data-scrape"], x["data-falls"]]), ends: on.of("span").filter((x) => x["data-will-hit"] !== undefined).length };
};
const rides = (on: On, store: Store<Shape>) => on.after(() => { store.send({ kind: "act", key: RIDE as never }); store.settleNow(); });
/** What a page that nobody has touched says of the store as it stands. */
const fresh = async (store: Store<Shape>, form: Form) => says(await live(store, form), store);

it("a finger that has gone up points at nothing: neither at a foe nor at RIDE ON, once their turn is over", async () => {
  const store = storeAt(FIGHT), on = await live(store, "phone"), rest = await says(on, store);
  /** All a browser tells of a tap, and of the mouse it makes up where the page then changes under it. */
  const taps = async (attr: string, value: string) => {
    setInputKind("touch");
    await on.point(attr, value, TOUCH);
    const held = await says(on, store);
    await on.hears("pointerup", TOUCH);
    await on.point("no-such-thing", "", TOUCH);
    await on.focus(attr, value);
    await on.point(attr, value, { pointerType: "mouse" });
    return held;
  };
  for (const [attr, value] of [["data-land", on.of("button").find((x) => x["data-land"] !== undefined)!["data-land"]!], ["data-action-key", RIDE]] as const) {
    // Held it says what comes of it, up again it says what stands.
    expect(await taps(attr, value), attr).not.toEqual(rest);
    expect(await says(on, store), attr).toEqual(rest);
  }
  await rides(on, store);
  await on.point("no-such-thing", "", { pointerType: "mouse" });
  await on.point("data-action-key", RIDE, { pointerType: "mouse" });
  const after = await says(on, store);
  expect(after).toEqual(await fresh(store, "phone"));
  expect(after.bars.length).toBeGreaterThan(0);
});

it.each([["mouse", "desk"], ["keys", "desk"], ["mouse", "phone"]] as const)("a turn that has gone by leaves nothing pointed at under a mouse at rest (ended by the %s, %s), until it goes a hand's breadth away", async (by, form) => {
  const store = storeAt(FIGHT), on = await live(store, form), rest = await says(on, store), mouse = (clientX: number) => ({ pointerType: "mouse", clientX, clientY: 300 }), over = (x: number) => on.moves("data-action-key", RIDE, mouse(x));
  setInputKind(by);
  await on.point("data-action-key", RIDE, mouse(700));
  await over(702);
  expect(await says(on, store)).not.toEqual(rest);
  await rides(on, store);
  const after = await says(on, store);
  // The page has changed under it, and a hand is never quite still.
  await on.point("no-such-thing", "", mouse(702));
  await on.point("data-action-key", RIDE, mouse(702));
  await over(707);
  expect(await says(on, store)).toEqual(after);
  await over(780);
  expect(await says(on, store)).not.toEqual(after);
  expect(after).toEqual(await fresh(store, form));
});

// Regression (Facebook's browser on an iPhone, held upright, 2027-01-02): of a page 660 by 393 a fifth lay empty under her cards, since the fight hung on the page's width.
it("a fight on a phone fills its page whatever that is high for its width, her cards at its foot and the stage with all that is left", () => {
  const enc = encounterOf(storeAt(spotFight("a1-first-boots")).obs())!;
  for (const size of [[844, 390], [660, 393], [640, 356], [750, 340], [667, 331]] as const) {
    const box = boxAt("phone", size), l = layoutFor(box, enc), foot = l.hand.y + phoneCard(box).h;
    expect(box.size.h - foot, String(size)).toBeGreaterThan(0);
    expect(box.size.h - foot, String(size)).toBeLessThan(10);
  }
});
