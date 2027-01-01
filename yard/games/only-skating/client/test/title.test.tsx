// The title's ways to begin (title.tsx, on the shell's app/Starts.tsx): which of them stand there and which is lit, what one
// press does, and what REGULAR and HARD ask while a run is saved.

import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";
import { START_CONTROL, SURE_MS } from "../../../../packages/shell/src/app/starts.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Difficulty, GameShape } from "../../../../packages/shell/src/game.ts";
import { KEY, storageKey } from "../../../../packages/shell/src/game.ts";
import type { PastRun } from "../../../../packages/shell/src/session/past.ts";
import { NO_PAST, withRun } from "../../../../packages/shell/src/session/past.ts";
import { memoryStore, writePast } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { dealsLaid } from "../../../../packages/shell/src/ui/Deals.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { Boards, TitleWords, boardsNamed } from "../title.tsx";
import { layFirst } from "../wheels.ts";
import { boxAt, elements, live, markup, storeAt } from "./page.tsx";

type Kept = ReturnType<typeof memoryStore>;
const DIFFICULTIES = ["regular", "hard"] as const, SAVE = storageKey(client.ns, KEY.save), go = (begin: () => void) => begin();
const TITLE = <TitleWords ride={go} />, drawn = (store: Store<Shape>, what: ReactNode = TITLE) => elements(markup(store, boxAt("desk"), what));
const opens = (storage: Kept = memoryStore()): Store<Shape> => storeAt(null, { storage });
/** A browser in which a run on this difficulty was begun and left; `over`, and has ended. */
function begun(difficulty: Difficulty, over = false): Kept {
  const storage = memoryStore();
  opens(storage).newRun(difficulty, { seed: 3, intro: false });
  if (over) storage.removeItem(SAVE);
  return storage;
}
/** The ways in their order, the lit one in brackets. */
const ways = (store: Store<Shape>): readonly string[] =>
  drawn(store).flatMap(({ attrs }) => Object.entries(START_CONTROL).flatMap(([way, name]) => (attrs["data-control"] !== name ? [] : ["data-lit" in attrs ? `[${way}]` : way])));
const where = (store: Store<Shape>): string => store.getSnapshot().shell.screen;
/** The title as a mouse has it. `press`: at so many ms by the page's own clock. */
async function titleOf(store: Store<Shape>) {
  const on = await live(store, "desk", TITLE);
  return { ...on, press: async (way: keyof typeof START_CONTROL, timeStamp = 0) => (await on.point("data-control", START_CONTROL[way]), await on.click({ timeStamp })), asks: () => on.of("button").filter((b) => "data-asking" in b).map((b) => b["data-control"]) };
}

it("the ways to begin stand in one order, and the lit one is what comes next for whoever is here", () => {
  expect([opens(), opens(begun("regular", true)), opens(begun("hard", true)), opens(begun("hard"))].map(ways)).toEqual([
    ["regular", "hard", "[tutorial]"], ["[regular]", "hard", "tutorial"], ["regular", "[hard]", "tutorial"], ["[continue]", "regular", "hard", "tutorial"],
  ]);
});

it("CONTINUE says where the saved run stands, and a save of another build that it cannot be gone on with", () => {
  expect(drawn(opens(begun("regular"))).find((e) => e.attrs["data-region"] === "goes-on")!.text).toContain("Act 1");
  const storage = begun("hard");
  storage.setItem(SAVE, JSON.stringify({ ...JSON.parse(storage.getItem(SAVE)!), schema: -1 }));
  expect(ways(opens(storage))).toEqual(["regular", "[hard]", "tutorial"]);
  expect(drawn(opens(storage)).some((e) => e.attrs["data-save-stale"] === "true")).toBe(true);
});

// The owner, BRIEF 5.268: the words the game opens with, "only happens when you reload the game".
it("the game opens on its first words once, and never again on the way back from a run", async () => {
  // A page whose clock is held, for a picture of it, opens on its title at once.
  const store = storeAt(null, { storage: memoryStore(), clock: Object.assign(new ManualClock(), { frozen: () => false }) }), on = await live(store, "desk"), opening = (): boolean => on.of("div").some((e) => "data-opening" in e);
  expect(opening()).toBe(true);
  await on.after(() => store.newRun("regular", { seed: 3, intro: false }));
  await on.after(() => store.send({ kind: "title" }));
  expect([where(store), opening()]).toEqual(["title", false]);
});

// The owner, BRIEF 5.147: REGULAR, HARD and TUTORIAL start in one press.
it("a run begins at one press where none is saved, on Hard by way of the boards for whoever has some laid out", async () => {
  for (const way of DIFFICULTIES) for (const storage of [memoryStore(), begun("regular", true)]) {
    const store = opens(storage), on = await titleOf(store);
    await on.press(way);
    expect([where(store), store.lastDifficulty, store.lesson()]).toEqual(["game", way, null]);
  }
  const store = opens(begun("hard", true));
  store.openDeals(true);
  const on = await titleOf(store);
  await on.press("hard");
  expect(where(store)).toBe("newRun");
  await on.after(() => store.send({ kind: "title" }));
  await on.press("regular");
  expect(where(store)).toBe("game");
});

it.each(DIFFICULTIES)("while a run is saved %s asks in the button's own place what is given up, and begins at the second press, which no double click is", async (way) => {
  const store = opens(begun("regular")), on = await titleOf(store);
  await on.press(way, 1000);
  expect([on.asks(), where(store)]).toEqual([[START_CONTROL[way]], "title"]);
  expect(on.of("button").find((b) => "data-asking" in b)).toBeDefined();
  expect(on.says()).toContain("You have a run in Act 1 on Regular. Press again to give it up");
  await on.press(way, 1000 + SURE_MS / 2);
  expect([on.asks(), where(store)]).toEqual([[START_CONTROL[way]], "title"]);
  await on.press(way, 1000 + 2 * SURE_MS);
  expect([where(store), store.lastDifficulty]).toEqual(["game", way]);
});

it("and takes the question back at Escape, at a press elsewhere and at the other one, and asks anew", async () => {
  const store = opens(begun("regular")), on = await titleOf(store);
  for (const [i, back] of [() => on.hears("keydown", { key: "Escape" }), () => on.hears("pointerdown", { target: null }), () => on.press("regular", 9000)].entries()) {
    await on.press("hard", 1000 + 2000 * i);
    expect(on.asks()).toEqual([START_CONTROL.hard]);
    await back();
    expect(on.asks()).toEqual(i < 2 ? [] : [START_CONTROL.regular]);
  }
  expect(where(store)).toBe("title");
});

const BOARDS = <Boards ride={go} />;
/** What lies on the page of a run on Hard, in order, by the boards' ids; her own is "". */
const laid = (store: Store<Shape>): readonly string[] => drawn(store, BOARDS).flatMap((e) => e.attrs["data-deal"] ?? []);

// Regression (a player's evening on Hard, 2026-12-24): after his win the title said nowhere that three boards waited, and pointing at HARD did not either.
it("the boards that wait for a run on Hard stand behind HARD, the same that a press on it lays out, and pointing at it names them", () => {
  const store = opens(begun("hard", true)), waits = () => drawn(store).some((e) => e.attrs["data-region"] === "boards-wait");
  expect(waits()).toBe(false);
  store.openDeals(true);
  const { offered } = store.dealsNow()!, says = drawn(store, <p>{boardsNamed(dealsLaid((store as unknown as Store<GameShape>).dealsNow()))!.node}</p>)[0]!.text;
  expect([waits(), offered.length, offered.filter(({ name }) => !says.includes(name))]).toEqual([true, 3, []]);
  expect(laid(store)).toEqual([...offered.map((d) => d.id), ""]);
});

// Regression (the same evening): Wheels meant The Same Ten, whose turn had not come; he took it, gave the run up, and it lay nowhere any more and hung on the wall as one never met.
it("the board she laid down first after his last run is among them until she lays another, also when a run on it was given up", () => {
  vi.stubGlobal("localStorage", memoryStore());
  const store = opens(begun("hard", true));
  store.openDeals(true);
  const meant = store.dealsNow()!.wall.find((m) => !m.seen)!.deal.id;
  expect(laid(store)).not.toContain(meant);
  layFirst(meant);
  expect([laid(store)[0], laid(store).length]).toEqual([meant, 4]);
  layFirst(null);
  expect(laid(store)).not.toContain(meant);
});

// Regression (the same evening): a small x was all the title had of a run of thirty-one days, and who, where and how it went stood under the pointer alone.
it("her last runs say without pointing who stood over her, in which act and how much she landed, and a kept one opens its page at a press", async () => {
  const runs: readonly Partial<PastRun>[] = [{ where: "in Act 4", by: "Her Highness", foe: "receiver", best: 41_865, run: "r-3" }, { won: true, where: "in Act 4", best: 5791 }], storage = begun("hard", true);
  writePast(storage, client.ns, runs.toReversed().reduce((p, r) => withRun(p, { won: false, difficulty: "hard", at: null, where: null, by: null, ...r }).past, NO_PAST));
  storage.setItem(storageKey(client.ns, KEY.runs), JSON.stringify([{ runId: "r-3", startedAt: null, endedAt: null, result: "lost", difficulty: "hard", actions: 1 }]));
  const store = opens(storage), past = drawn(store).filter((e) => "data-past-run" in e.attrs), signs = (e: (typeof past)[number]): readonly string[] => [...(e.attrs["data-foe-sign"] ? [e.attrs["data-foe-sign"]] : []), ...e.kids.flatMap(signs)];
  expect(past.map((e) => signs(e))).toEqual([[], ["receiver"]]);
  expect(past.map((e) => /Act 4.*(5,791|41,865)/.test(e.text))).toEqual([true, true]);
  const on = await live(store, "desk", TITLE);
  await on.point("data-control", "kept-r-3");
  await on.click();
  expect(store.getSnapshot().shell.drawer).toBe("kept:r-3");
});

it.each(["Skip", "Escape"])("the tutorial is left by %s for the title, with REGULAR lit", (by) => {
  const store = opens();
  store.openTutorial();
  const { at, buttons } = store.lesson()!;
  expect(at).toBe(0);
  if (by === "Skip") buttons.find((b) => b.is === "skip")!.go();
  else store.send({ kind: "cancel" });
  expect([store.lesson(), where(store), ways(store)]).toEqual([null, "title", ["[regular]", "hard", "tutorial"]]);
});
