// The first tap on whatever a page offers raises it, the second takes it, wherever it then lies: at what a fight pays, at
// the shop's shelves, at a fix, at the stash, at a Rest and at the dark gods' offer (closer.tsx, raise.tsx).
// Regression (played by thumb at 844 by 390, 2026-12-24): in the shop the raised card came up beside the thumb, and the
// second tap put it back or did nothing, where it took everywhere else.

import { createElement } from "react";
import type { ComponentType } from "react";
import { expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { CLOSER } from "../closer-names.ts";
import client from "../index.tsx";
import { route } from "../laid.tsx";
import { PHONE_PAGES } from "../phone/pages.tsx";
import type { Shape } from "../shape.tsx";
import { DESK_PAGES } from "../views.tsx";

const FORMS = { phone: { w: 844, h: 390 }, desk: { w: 1728, h: 934 } } as const;
type Form = keyof typeof FORMS;

const FRAMES = client.frames.scripted();
const frame = (id: string): GameState => FRAMES.find((f) => f.id === id)!.save as GameState;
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
  ["the hammock", () => frame("rest-offer"), "offDuty:rest"],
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

async function open(save: GameState, form: Form) {
  for (const listens of ["addEventListener", "removeEventListener"]) vi.stubGlobal(listens, () => undefined);
  const at = boxFor(FORMS[form], form);
  if (!at.ok) throw new Error(`no box for ${form}`);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(save as Shape["state"]);
  store.settleNow();
  const { model } = store.getSnapshot(), to = route(model), name = (to.view === "service" ? to.service : to.view) as keyof typeof PHONE_PAGES;
  const Page = (form === "phone" ? PHONE_PAGES : DESK_PAGES)[name] as ComponentType<ViewProps<Shape>>;
  const on = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(Page, { box: at.box, model, send: (msg) => store.send(msg) }))));
  presses();
  return { store, on };
}

it.each(CHOSEN.flatMap(([page, state, acts]) => (Object.keys(FORMS) as Form[]).map((form) => [page, form, state, acts] as const)))("%s (%s): the first tap raises, the second takes", async (_, form, state, acts) => {
  const save = state();
  /** The page with a finger on it, its things to raise by the act that takes each. */
  const stands = async () => {
    const at = await open(save, form);
    const has = (name: string) => [...at.on.of("button"), ...at.on.of("div")].some((x) => x["data-control"] === name);
    const tap = async (name: string) => { await at.on.point("data-control", name); await at.on.click(); };
    if (has(TAKE_OUT.open)) await tap(TAKE_OUT.open);
    const keys = at.store.getSnapshot().model.legal.map((l) => l.key as string).filter((k) => k.startsWith(acts));
    return { ...at, has, tap, things: keys.filter((k) => has(CLOSER.at(k))) };
  };
  const { things } = await stands();
  expect(things.length).toBeGreaterThan(0);
  // The first and the last: what comes up lies elsewhere for each.
  for (const key of new Set([things[0]!, things.at(-1)!])) {
    const { store, on, has, tap } = await stands(), is = () => JSON.stringify(store.getSnapshot().model.obs), before = is();
    await tap(CLOSER.at(key));
    expect(is(), `${key}: one tap`).toBe(before);
    // It lies under the thumb now, or it is the thing itself, still where it was.
    if (has(CLOSER.again)) await tap(CLOSER.again);
    else await on.click();
    expect(is(), `${key}: two taps`).not.toBe(before);
  }
});
