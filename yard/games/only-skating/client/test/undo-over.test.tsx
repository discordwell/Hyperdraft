// Whatever lies over a page of the run, UNDO is on the kerb, takes a press and goes back: under a picture of the story,
// beside a thing or a card brought up large, and over the deck a card is taken out of.
// Regression (2026-12-24): the page under a picture answers nothing, and UNDO on its kerb stood there and did nothing; on a
// phone so it did under every card brought up at the cart and at the hammock.

import { afterEach, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, newRun, seed } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { keysOf, onward, stepped, wonHere } from "../../test/helpers/stops.ts";
import { CLOSER } from "../closer-names.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const boxAt = (form: "desk" | "phone") => {
  const b = boxFor(form === "desk" ? { w: 1728, h: 934 } : { w: 844, h: 390 }, form);
  if (!b.ok) throw new Error(`no box for a ${form}`);
  return b.box;
};

afterEach(() => void vi.useRealTimers());

/** The last step of a run on Regular, and what it came to. */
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

/** The page a step came to, with whatever lies over it, as the shell lays the two (app/App.tsx): the page under a panel is inert. */
async function pageAfter({ from, key }: Came, form: "desk" | "phone") {
  for (const listens of ["addEventListener", "removeEventListener"]) vi.stubGlobal(listens, () => undefined);
  vi.stubGlobal("CSS", { escape: (x: string) => x });
  // What the store waits for a moment to say, it says to no page here.
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  for (const frame of ["requestAnimationFrame", "cancelAnimationFrame"]) vi.stubGlobal(frame, () => 0);
  const box = boxAt(form), store = opened(from), send = sendOf(store), isOver = () => client.views.over(store.getSnapshot().model) !== null, was = isOver();
  expect(store.press(key as never)).toBeNull();
  store.settleNow();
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
  const on = await mounted(
    <StoreContext.Provider value={store as unknown as Store<GameShape>}>
      <BoxContext.Provider value={box}>
        <Whole />
      </BoxContext.Provider>
    </StoreContext.Provider>,
  );
  Object.assign(document.body, { matches: () => false });
  return {
    store, on, isOver,
    /** Whether a picture lay over the page before the step. */
    was,
    controls: () => on.of("button").map((x) => String(x["data-control"])),
    press: async (name: string) => (await on.point("data-control", name), await on.click()),
    up: () => on.of("div").map((x) => x["data-region"]).filter((r) => r === "closer" || r === "take-out"),
  };
}
function opened(state: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return store;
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
const rest = came("Rest", (c) => keysOf(c.to).includes("offDuty:study") && (c.to.run.map?.scenes ?? []).length === 0);
const PAGES = {
  "a picture over the map": came("picture", (c) => (c.to.run.map?.scenes ?? []).length > 0),
  "a picture between two acts": came("second act", (c) => c.to.run.act > c.from.run.act),
  "the cart": came("cart", (c) => c.to.screen.screen === "fence"),
  "a Rest": rest,
  "a Rest of Act 4": came("pump room", (c) => keysOf(c.to).includes("offDuty:rest") && c.to.run.act === 4),
  "cards to fix": { from: rest.to, key: "offDuty:study", to: stepped(rest.to, "offDuty:study") },
  "cards to be rid of": came("card to throw out", (c) => c.to.screen.screen === "study"),
} as const;
/** What is brought up over a page: the first of its things of each kind (`closer:buyCard:…`), and a card out of a deck. */
const kindsOf = (controls: readonly string[]): string[] => [...new Map(controls.filter((x) => x.startsWith(CLOSER.at("")) || x.startsWith(TAKE_OUT.pick(0).slice(0, -1))).map((x) => [x.split(":").slice(0, 2).join(":"), x])).values()];

it.each((["desk", "phone"] as const).flatMap((form) => (Object.keys(PAGES) as (keyof typeof PAGES)[]).map((what) => [form, what] as const)))("goes back on a %s: %s", async (form, what) => {
  const c = PAGES[what], picture = what.startsWith("a picture"), pages = async () => {
    const p = await pageAfter(c, form);
    expect(!picture || p.isOver()).toBe(true);
    while (!picture && p.isOver()) await p.press("scene-continue");
    return p;
  };
  const first = await pages();
  const brings = picture ? [[]] : kindsOf(first.controls()).map((x) => [x]);
  if (first.controls().includes(TAKE_OUT.open)) {
    await first.press(TAKE_OUT.open);
    brings.push([TAKE_OUT.open], [TAKE_OUT.open, kindsOf(first.controls()).find((x) => x.startsWith(TAKE_OUT.pick(0).slice(0, -1)))!]);
  }
  expect(brings.length).toBeGreaterThan(0);
  for (const presses of brings) {
    const p = await pages();
    for (const name of presses) await p.press(name);
    expect(p.up().length, presses.join()).toBe(presses.length);
    expect(undos().length, presses.join()).toBe(1);
    undos()[0]!.setAttribute("data-live", "");
    await p.on.point("data-live");
    await p.on.click();
    // As it stood before the step, a picture that was over it then with it, and nothing brought up.
    expect([p.store.getSnapshot().shell.undoDepth, p.up(), p.isOver()], presses.join()).toEqual([0, [], p.was]);
  }
});
