// The first tap on whatever a page offers raises it, the second takes it, wherever it then lies: at what a fight pays, at
// the shop's shelves, at a fix, at the stash, at a Rest and at the dark gods' offer (closer.tsx, raise.tsx), and a card of
// her hand in a fight, which the stage then plays.
// Regressions (played by thumb at 844 by 390, 2026-12-24): in the shop the raised card came up beside the thumb, and the
// second tap put it back or did nothing, where it took everywhere else; a finger held on a choice to ask about it took it
// as it lifted, since that can be taken back.

import { expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { CLOSER } from "../closer-names.ts";
import { HAND_PLACE } from "../hand-on.ts";
import { position } from "../lesson.ts";
import type { Shape } from "../shape.tsx";
import { CONTROL } from "../shape.tsx";
import type { Form } from "./page.tsx";
import { FORMS, frame, live, storeAt } from "./page.tsx";

/** The fix's page at another of its works, as a stash sends her to it. */
const working = (how: object): GameState => ({ ...frame("fix"), screen: { screen: "study", left: 1, then: { screen: "reward", queue: [], later: [], followUps: [], bossClosed: false }, ...how } } as unknown as GameState);
/** With coin for everything. */
const rich = (s: GameState): GameState => ({ ...s, run: { ...s.run, gold: 2000 } });

/** Every page where something is chosen, and by the act that takes them the things on it that are raised first. */
const CHOSEN: readonly (readonly [page: string, state: () => GameState, acts: string])[] = [
  ["the cards a fight pays", () => frame("reward"), "takeCard:"],
  ["the parts a run begins with", () => frame("stash"), "takeRelic:"],
  ["the parts a boss pays", () => frame("reward-part"), "takeRelic:"],
  ["the shop's cards", () => rich(frame("shop")), "buyCard:"],
  ["the shop's parts", () => rich(frame("shop")), "buyRelic:"],
  ["the shop's deck, a card to take out", () => rich(frame("shop")), "removeCard:"],
  ["a fix", () => frame("fix"), "upgrade:"],
  ["a card to take out", () => working({ does: "remove" }), "removeCard:"],
  ["a card to double", () => working({ does: "copy", of: Object.keys(frame("fix").run.deck).slice(0, 3).map(Number) }), "copyCard:"],
  ["the stash's coin and card", () => frame("stash-stop"), "takeThing:"],
  ["the drum of a Rest", () => frame("rest-offer"), "offDuty:rest"],
  ["the gods' offer at a Rest", () => frame("rest-offer"), "mech:debt:take:"],
  ["the gods' offer beside the map", () => frame("scene-a2-home"), "mech:debt:take:"],
];

/** What a browser gives a page and the tree it is mounted on here does not: asking for a control by its name, and pressing it. */
function presses(): void {
  type Knot = { all(): Knot[]; matches(what: string): boolean };
  const knot = (globalThis as unknown as { Element: { prototype: Record<string, unknown> } }).Element.prototype;
  const byClass = knot["querySelector"] as (what: string) => unknown;
  vi.stubGlobal("CSS", { escape: (s: string) => s });
  if (knot["click"] !== undefined) return;
  knot["querySelector"] = function (this: Knot, what: string) {
    return what.startsWith("[data-control") ? (this.all().slice(1).find((k) => k.matches(what)) ?? null) : byClass.call(this, what);
  };
  knot["click"] = function (this: Record<string, { readonly onClick?: (e: unknown) => void }>) {
    this[Object.keys(this).find((k) => k.startsWith("__reactProps"))!]!.onClick!({ target: this, currentTarget: this, preventDefault() {}, stopPropagation() {} });
  };
}

/** The page of this save with a finger on it, and with the pictures over it gone on from. */
async function open(save: GameState, form: Form) {
  const store = storeAt(save), on = await live(store, form);
  presses();
  while (on.of("button").some((x) => x["data-control"] === "scene-continue")) await on.after(() => store.send({ kind: "local", msg: { t: "scene" } }));
  const has = (name: string) => [...on.of("button"), ...on.of("div")].some((x) => x["data-control"] === name);
  const tap = async (name: string) => { await on.point("data-control", name); await on.click(); };
  return { store, on, has, tap };
}
const keysOf = (store: Store<Shape>, acts: string): string[] => store.getSnapshot().model.legal.map((l) => l.key as string).filter((k) => k.startsWith(acts));
/** What she has and where she stands. */
const stands = (store: Store<Shape>): string => JSON.stringify(store.getSnapshot().model.obs);
const each = <T extends readonly unknown[]>(rows: readonly T[]) => rows.flatMap((row) => FORMS.map((form) => [row[0], form, ...row.slice(1)] as unknown as [T[0], Form, ...(T extends readonly [unknown, ...infer R] ? R : never)]));

it.each(each(CHOSEN))("%s (%s): the first tap raises, the second takes", async (_, form, state, acts) => {
  const save = state();
  /** The page, and its things to raise by the act that takes each. */
  const page = async () => {
    const at = await open(save, form);
    if (at.has(TAKE_OUT.open)) await at.tap(TAKE_OUT.open);
    return { ...at, things: keysOf(at.store, acts).filter((k) => at.has(CLOSER.at(k))) };
  };
  const { things } = await page();
  expect(things.length).toBeGreaterThan(0);
  // The first and the last: what comes up lies elsewhere for each.
  for (const key of new Set([things[0]!, things.at(-1)!])) {
    const { store, on, has, tap } = await page(), before = stands(store);
    await tap(CLOSER.at(key));
    expect(stands(store), `${key}: one tap`).toBe(before);
    expect(store.putsDown(key), `${key}: a slow press`).toBe(false);
    // It lies under the thumb now, or it is the thing itself, still where it was.
    if (has(CLOSER.again)) await tap(CLOSER.again);
    else await on.click();
    expect(stands(store), `${key}: two taps`).not.toBe(before);
  }
});

it.each(each([["reward", "takeCard:"], ["stash", "takeRelic:"], ["reward-part", "takeRelic:"]] as const))("what is given for nothing (%s, %s): another is another choice, Escape is none, and the page's tail takes the one that is up", async (id, form, act) => {
  const { store, on, has, tap } = await open(frame(id), form), before = stands(store), keys = keysOf(store, act);
  expect([keys.length > 1, has("take-it")]).toEqual([true, false]);
  const up = () => on.of("span").flatMap((x) => (x["data-raised"] === undefined ? [] : [x["data-raises"]]));
  for (const key of [keys[0]!, keys[1]!]) {
    await tap(CLOSER.at(key));
    expect([up(), stands(store) === before]).toEqual([[key], true]);
  }
  await on.hears("keydown", { key: "Escape" });
  expect([up(), stands(store) === before, has("take-it")]).toEqual([[], true, false]);
  await tap(CLOSER.at(keys.at(-1)!));
  await tap("take-it");
  expect(stands(store)).not.toBe(before);
});

// The owner, 2026-12-12 (BRIEF 5.99): a tap never spends a card.
it.each(FORMS)("a card of her hand (%s): the first tap picks it up, one beside it puts it back, and the stage plays it", async (form) => {
  const { store, on, has, tap } = await open(position({ line: ["ollie_flip"], hand: ["boneless", "feeble"], energy: 3 }), form), before = stands(store), { model } = store.getSnapshot();
  const uid = model.legal.flatMap(({ action: a }) => (a.t === "play" && a.target === null ? [a.card as number] : []))[0]!, aim = () => store.getSnapshot().model.aim;
  const TOUCH = { pointerType: "touch" };
  const picks = async () => { await on.point(HAND_PLACE, String(uid), TOUCH); await on.point("data-fan", "hand", TOUCH); await on.click({ detail: 1 }); };
  expect(has(CONTROL.playHere)).toBe(false);
  await picks();
  expect([aim(), stands(store) === before]).toEqual([uid, true]);
  await on.point("data-region", "fight", TOUCH);
  await on.click({ detail: 1 });
  expect([aim(), stands(store) === before]).toEqual([null, true]);
  await picks();
  await tap(CONTROL.playHere);
  expect(stands(store)).not.toBe(before);
});

// Regression (played by thumb, 2026-12-24): what hangs at a Rest moved as the gods' gift was taken, and a tap on FIX raised REST.
it.each(FORMS)("what hangs at a Rest stays where it was once the gods' gift is taken (%s)", async (form) => {
  const { store, on } = await open(frame("rest-offer"), form), lies = () => on.styles("data-placed").map(({ left, top, width, height }) => ({ left, top, width, height }));
  const before = lies();
  expect(before.length).toBe(2);
  for (let g = keysOf(store, "mech:debt:take:")[0]; g !== undefined; g = keysOf(store, "mech:debt:take:")[0]) await on.after(() => { store.send({ kind: "act", key: g as never }); store.settleNow(); });
  expect(on.of("button").some((x) => x["data-control"]?.startsWith("closer:mech:debt:take:"))).toBe(false);
  expect(lies()).toEqual(before);
});
