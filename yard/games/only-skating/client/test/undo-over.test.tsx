// Whatever lies over a page of the run, UNDO is on the kerb, takes a press and goes back: under a picture of the story,
// beside a thing or a card brought up large, and over the deck a card is taken out of. What was up when a choice was made
// is not up again once it is taken back.
// Regressions (2026-12-24): the page under a picture answers nothing, and UNDO on its kerb stood there and did nothing; on a
// phone so it did under every card brought up at the cart and at the hammock. A card taken out at the Shop and taken back
// stood the deck open over the cart again, and the first of two cards fixed, or a sleep, brought its close look back up.

import { afterEach, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, newRun, seed } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { sendOf } from "../../../../packages/shell/src/app/store.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { atShop, keysOf, onward, stepped, until, wonHere } from "../../test/helpers/stops.ts";
import { CLOSER } from "../closer-names.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import type { Form } from "./page.tsx";
import { FORMS, boxAt, live, storeAt } from "./page.tsx";

afterEach(() => void vi.useRealTimers());

/** A step of a run on Regular, and what it came to. */
type Came = { readonly from: GameState; readonly key: string; readonly to: GameState };
/** Every step of a run that is no play of a card, its fights won where they stand. */
function* steps(n: number): Generator<Came, void> {
  let s = newRun(game, { seed: seed(n), difficulty: "regular", profile: { ...NEW_PROFILE, coldOpensSeen: [fight("a1-new-boots")] } });
  while (s.screen.screen !== "over") {
    if (s.screen.screen === "encounter") {
      s = wonHere(s);
      continue;
    }
    const keys = keysOf(s), key = keys.find((k) => k.startsWith("travel:") && ["shop", "rest"].includes(s.run.map!.stops.find((x) => x.id === k.slice(7))!.kind)) ?? onward(keys), to = stepped(s, key);
    yield { from: s, key, to };
    s = to;
  }
}

/** A page with whatever lies over it, as the shell lays the two (app/App.tsx): the page under a panel is inert. */
async function pageOf(store: Store<Shape>, form: Form) {
  // What the store waits for a moment to say, it says to no page here.
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  const box = boxAt(form), send = sendOf(store), isOver = () => client.views.over(store.getSnapshot().model) !== null;
  function Whole() {
    const { model } = useSnap() as unknown as ReturnType<typeof store.getSnapshot>, over = client.views.over(model);
    return (
      <>
        <div inert={over !== null}>
          <Page box={box} />
        </div>
        {over !== null && <over.view box={box} model={model} send={send} />}
      </>
    );
  }
  const on = await live(store, form, <Whole />);
  vi.stubGlobal("CSS", { escape: (x: string) => x });
  for (const each of ["requestAnimationFrame", "cancelAnimationFrame"]) vi.stubGlobal(each, () => 0);
  Object.assign(document.body, { matches: () => false });
  return {
    store, on, isOver,
    controls: () => on.of("button").map((x) => String(x["data-control"])),
    press: async (name: string) => (await on.point("data-control", name), await on.click()),
    does: (key: string) => on.after(() => (store.press(key as never), store.settleNow())),
    undo: () => on.after(() => void store.send({ kind: "undo" })),
    up: () => on.of("div").map((x) => x["data-region"]).filter((r) => r === "closer" || r === "take-out"),
  };
}

/** An element of the test's page (shell test/mounted.ts). */
type Knot = { readonly parentNode: Knot | null; readonly style: Readonly<Record<string, unknown>>; all(): Knot[]; closest(what: string): Knot | null; contains(k: Knot): boolean; getAttribute(name: string): string | null; hasAttribute(name: string): boolean; setAttribute(name: string, value: string): void };
const all = (): Knot[] => (document.body as unknown as Knot).all();
/** Whether a press is let through it to what lies under: the nearest that says so, itself or what it stands in. */
const letsThrough = (k: Knot | null): boolean => k !== null && (k.style["pointerEvents"] === undefined || k.style["pointerEvents"] === "" ? letsThrough(k.parentNode) : k.style["pointerEvents"] === "none");
/** Something as large as the page, laid over it, that takes the press itself. */
const covers = (k: Knot, what: Knot): boolean => /^0(px)?$/.test(String(k.style["inset"])) && Number(k.style["zIndex"]) > 1 && !letsThrough(k) && !k.contains(what);
/** The UNDOs a press comes to. */
const undos = (): Knot[] => all().filter((k) => k.getAttribute("data-control") === "undo" && !k.hasAttribute("disabled") && k.closest("[inert]") === null && !letsThrough(k) && !all().some((over) => covers(over, k)));

const RUN = [...steps(1)], came = (what: string, is: (c: Came) => boolean): Came => {
  const c = RUN.find(is);
  if (c === undefined) throw new Error(`the run comes to no ${what}`);
  return c;
};
const cart = came("cart", (c) => c.to.screen.screen === "fence").to, rest = came("Rest", (c) => keysOf(c.to).includes("offDuty:study") && (c.to.run.map?.scenes ?? []).length === 0).to;
/** The first thing that begins so, done there: the way to a stop goes back on neither difficulty (the owner, 2026-12-26). */
const done = (from: GameState, starts: string): Came => ((key) => ({ from, key, to: stepped(from, key) }))(keysOf(from).find((k) => k.startsWith(starts))!);
const PAGES: readonly (readonly [what: string, step: Came])[] = [
  ["a picture over the map", came("picture", (c) => c.from.screen.screen === "reward" && (c.to.run.map?.scenes ?? []).length > 0)],
  ["a picture between two acts", came("second act", (c) => c.to.run.act > c.from.run.act)],
  ["the cart", done({ ...cart, run: { ...cart.run, gold: 900 } }, "buyCard:")],
  ["a Rest", done(rest, "mech:")],
  ["cards to fix", done(rest, "offDuty:study")],
  ["cards to be rid of", came("card to throw out", (c) => c.to.screen.screen === "study")],
];
/** What is brought up over a page: the first of its things of each kind (`closer:buyCard:…`), and a card out of a deck. */
const PICK = TAKE_OUT.pick(0).slice(0, -1);
const kindsOf = (controls: readonly string[]): string[] => [...new Map(controls.filter((x) => x.startsWith(CLOSER.at("")) || x.startsWith(PICK)).map((x) => [x.split(":").slice(0, 2).join(":"), x])).values()];

it.each(PAGES.flatMap(([what, step]) => FORMS.map((form) => [what, form, step] as const)))("goes back over whatever is up: %s (%s)", async (what, form, { from, key }) => {
  const picture = what.startsWith("a picture");
  /** The page the step came to, and whether a picture lay over the one before. */
  const page = async () => {
    const store = storeAt(from), was = client.views.over(store.getSnapshot().model) !== null;
    expect(store.press(key as never)).toBeNull();
    store.settleNow();
    const p = await pageOf(store, form);
    expect(!picture || p.isOver()).toBe(true);
    while (!picture && p.isOver()) await p.press("scene-continue");
    return { ...p, was };
  };
  const first = await page(), brings = picture ? [[]] : kindsOf(first.controls()).map((x) => [x]);
  if (first.controls().includes(TAKE_OUT.open)) {
    await first.press(TAKE_OUT.open);
    brings.push([TAKE_OUT.open], [TAKE_OUT.open, kindsOf(first.controls()).find((x) => x.startsWith(PICK))!]);
  }
  expect(brings.length).toBeGreaterThan(0);
  for (const presses of brings) {
    const p = await page();
    for (const name of presses) await p.press(name);
    expect([p.up().length, undos().length], presses.join()).toEqual([presses.length, 1]);
    undos()[0]!.setAttribute("data-live", "");
    await p.on.point("data-live");
    await p.on.click();
    // As it stood before the step, a picture that was over it then with it, and no card brought up; the deck she is choosing from stays.
    expect([p.store.getSnapshot().shell.undoDepth, p.up(), p.isOver()], presses.join()).toEqual([0, presses.includes(TAKE_OUT.open) ? ["take-out"] : [], p.was]);
    expect(p.on.of("button").filter((x) => x["data-control"] === "undo").length, "one place").toBeLessThanOrEqual(1);
  }
});

const shop = atShop(), sleepy = until(1, (s) => keysOf(s).includes("offDuty:rest") && s.screen.screen === "board");
it.each([
  ["a card taken out at the cart", { ...shop, run: { ...shop.run, gold: 900 } }, "removeCard:", false],
  ["the first of two cards fixed", { ...shop, screen: { screen: "study", left: 2, paid: true, does: "upgrade" } } as never, "upgrade:", false],
  ["a sleep she still sinks into", { ...sleepy, run: { ...sleepy.run, hp: sleepy.run.maxHp - 30 } }, "offDuty:rest", true],
] as const)("what was up when a choice was made is not up again once it is taken back: %s", async (_, state: GameState, act, plays) => {
  const store = storeAt(state);
  if (plays) store.setSettings({ speed: "normal" });
  const p = await pageOf(store, "desk"), opens = p.controls().includes(TAKE_OUT.open) ? TAKE_OUT.open : p.controls().find((x) => x.startsWith(CLOSER.at(act)))!;
  await p.press(opens);
  expect(p.up()).toHaveLength(1);
  if (plays) await p.press(CLOSER.take);
  else await p.does(store.getSnapshot().legal.find((l) => l.key.startsWith(act))!.key);
  expect([store.getSnapshot().shell.busy, store.getSnapshot().shell.undoDepth]).toEqual([plays, 1]);
  await p.undo();
  expect([store.getSnapshot().shell.undoDepth, p.up(), p.controls().includes(opens)]).toEqual([0, [], true]);
});
