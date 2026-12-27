// The pages between the fights: what the owner asked of every game, and what somebody once could not find or pressed by mistake.

import { type ComponentType, createElement } from "react";
import { expect, it, test, vi } from "vitest";
import type { Route, ViewProps } from "../../../../packages/shell/src/game.ts";
import type { PastRun } from "../../../../packages/shell/src/session/past.ts";
import { Settings } from "../../../../packages/shell/src/ui/Settings.tsx";
import { entryFaults } from "../../../../packages/wiki/src/entries.ts";
import { ARTIFACTS } from "../../content/artifacts.ts";
import { EVENTS } from "../../content/events.ts";
import { KEPT } from "../../fight/cards.ts";
import { GROUPS, KINDS } from "../../fight/foes.ts";
import { entries } from "../../wiki/book.ts";
import { type Shape, engine } from "../engine.ts";
import client from "../index.tsx";
import { Before } from "../pages.tsx";
import { TitlePage } from "../title.tsx";
import { PLAIN, RUN, drawn } from "./drawn.tsx";

/** All that is explained on the page that was drawn. */
const SAID = vi.hoisted((): { readonly title: string; readonly line: string; readonly held?: string | undefined }[] => []);
vi.mock("../../../../packages/shell/src/ui/Tip.tsx", async (own) => {
  const all = await own<typeof import("../../../../packages/shell/src/ui/Tip.tsx")>();
  return { ...all, useTip: (...a: Parameters<typeof all.useTip>) => (SAID.push(a[0]), all.useTip(...a)) };
});

const { views } = client;
type Page = ComponentType<ViewProps<Shape>>;
const DESK = { w: 1440, h: 800 }, PHONE = { w: 844, h: 390 }, WINDOWS = [["desk", DESK], ["phone", PHONE]] as const;
const all = (html: string, what: RegExp): readonly string[] => [...html.matchAll(what)].map((m) => m[1]!);

// BRIEF 5.138, 12-24: the same corner on every page of a run.
const pageOf = (r: Route): Page => (r.view === "service" ? views.services[r.service] : r.view === "rest" ? views.rest : r.view === "reward" ? views.reward : r.view === "fight" ? views.fight : views.run) as Page;
it.each(WINDOWS)("on a %s every page of a run has the deck, the map, the wiki and the menu, in this order and once, and the map opens with nothing on it to go to", (form, size) => {
  const signs = (html: string): readonly string[] => all(html, /data-control="(deck|map|rules|settings)"/g);
  for (const [name, state] of Object.entries(RUN)) {
    const page = drawn(size, form, (p) => createElement(pageOf(views.route(p.model, p.model.shell)), p), { motion: "reduced" }, state());
    expect([name, signs(drawn(size, form, (p) => createElement(views.corner!, p), {}, state())), signs(page)]).toEqual([name, ["deck", "map", "rules", "settings"], []]);
  }
  const map = drawn(size, form, (p) => createElement(views.drawers["map"]!, p), {}, RUN.fight());
  expect([all(map, /data-stop="([^"]*)"/g).length, map.includes("data-action-key=")]).toEqual([RUN.fight().chart.stops.length, false]);
});

// BRIEF 5.143, 12-24: "cards should show if they have an upgrade or not. Little + next to the card title!"
const SHOWN: readonly (readonly [string, () => Shape["state"], Page])[] = [
  ["an offer", RUN.offer, views.reward!], ["an open door", RUN.shop, views.services["shop"]!], ["taking one out", RUN.remove, views.services["pick"]!], ["tuning one", RUN.tune, views.services["pick"]!],
  ["the hand", RUN.fight, views.fight!], ["the draw pile", RUN.fight, views.drawers["draw"]!], ["the deck", RUN.chart, views.drawers["deck"]!],
];
/** The keys on a page, each with whether it is tuned and what stands behind its name. On a phone the deck a key is picked out of is lines of the shell's. */
const keysOf = (html: string): readonly { readonly tuned: boolean; readonly behind: string }[] => [
  ...html.split(/(?= data-card=")/).slice(1).map((key) => ({ tuned: key.includes('data-upgraded="true"'), behind: /data-plus="true"[^>]*>(\++)</.exec(key)?.[1] ?? "" })),
  ...[...html.matchAll(/data-card-line="([^"]*)"(.*?)data-words="rules"/gs)].map(([, name, line]) => ((after) => ({ tuned: after === "+", behind: after }))(line!.split(name!)[1]!.startsWith("+") ? "+" : "")),
];
it.each(WINDOWS)("on a %s every tuned key has its + wherever keys are shown, and no other key has one", (form, size) => {
  for (const [name, run, page] of SHOWN) {
    const keys = keysOf(drawn(size, form, (p) => createElement(page, p), {}, run()));
    expect([name, keys.some((k) => k.tuned), keys.some((k) => !k.tuned), keys.filter((k) => k.behind !== (k.tuned ? "+" : ""))]).toEqual([name, true, true, []]);
  }
});

// BRIEF 5.143: every name can be looked up, events and all.
test("every key, person, thing, stop and fight of the game has its page in the wiki, and no link leads nowhere", () => {
  const ids = (of: readonly { readonly id: string }[] | undefined): readonly string[] => (of ?? []).map((x) => x.id).sort(), of = (all: object): readonly string[] => Object.keys(all).sort();
  expect(entryFaults(entries)).toEqual([]);
  expect([ids(entries.cards), ids(entries.foes), ids(entries.relics), ids(entries.events), ids(entries.fights)]).toEqual([[...KEPT].sort(), of(KINDS).filter((id) => KINDS[id]!.thing !== true), of(ARTIFACTS), of(EVENTS), of(GROUPS)]);
});

// BRIEF 5.147, 12-24: Regular, Hard and Tutorial on every title.
test("the title starts a run by one key, and who has never played has TUTORIAL lit", () => {
  const html = drawn(DESK, "desk", (p) => createElement(TitlePage, p));
  expect([...html.matchAll(/<button[^>]*data-control="([^"]+)"[^>]*>/g)].map(([tag, c]) => (tag.includes("pid-first") ? `${c}*` : c))).toEqual(["new-regular", "new-hard", "lesson*", "sound", "settings", "rules"]);
});

test("the settings on the piano's front have every control of the shell's own, on a desk and on a phone", () => {
  // All but the speaker in the head of the shell's: the keys here have the sound's own two.
  const names = (html: string): readonly string[] => [...new Set(all(html, /data-(?:setting|control)="([^"]+)"/g))].filter((n) => n !== "scroll-more" && n !== "sound").sort();
  for (const [form, size] of WINDOWS) expect(names(drawn(size, form, (p) => createElement(views.settings!, p)))).toEqual(names(drawn(size, form, () => createElement(Settings))));
});

// LAST RUNS and a cross said nothing, and people pressed the words (12-24).
test("each of the runs before says its floor without being pointed at", () => {
  const run = (floor: number, won = false): PastRun => ({ won, difficulty: "hard", at: "2026-12-24T01:00:00Z", where: `on floor ${floor}`, by: won ? null : "The boy" });
  expect(drawn(DESK, "desk", () => createElement(Before, { phone: false, runs: [run(9), run(13, true), run(4)] })).replace(/<[^>]*>/g, " ").match(/\d+/g)).toEqual(["9", "13", "4"]);
});

const Shop = views.services["shop"] as Page;
// The page goes away while a key is taken out of the deck, and came back with its row closed up: the next press bought a key nobody had asked for (a stranger, 12-24).
test("a ware lies where it lay when the page comes again with another one bought", () => {
  const run = RUN.shop(), { shelf } = (run as unknown as { place: { shelf: { cards: readonly unknown[] } } }).place, less = { ...run, place: { at: "shop", shelf: { ...shelf, cards: shelf.cards.slice(1) } } } as unknown as Shape["state"];
  const left = (s: Shape["state"]): number => ((html) => Number(all(html.slice(0, html.indexOf(`buy:${PLAIN}`)).replace(/<[^>]*data-card=[\s\S]*/, ""), /left:\s*([\d.]+)px/g).at(-1)))(drawn(DESK, "desk", (p) => createElement(Shop, p), {}, s));
  expect(left(run)).toBeGreaterThan(0);
  expect(Math.abs(left(less) - left(run))).toBeLessThan(10);
});
// Explained by its name alone, a ware took a hold as a slow press: held for the sake of a word on it, the key was bought (a stranger, 12-24).
test("a finger that stays on a ware reads it, and has not bought it as it lifts", () => {
  SAID.length = 0;
  drawn(PHONE, "phone", (p) => createElement(Shop, p), {}, RUN.shop());
  const wares = [...new Set(SAID.map((w) => w.title).filter((title) => title.startsWith("Buy ")))];
  expect(wares.length).toBeGreaterThan(0);
  expect(wares.filter((title) => !SAID.some((w) => w.title === title && (w.held ?? w.line) !== ""))).toEqual([]);
});

// With one of its name in the deck, Keep Playing+ was sold as 72 and came to 101 (a reader of its text, 12-26).
test("a key that counts the deck says on offer what it comes to once it is taken", () => {
  const says = (page: Page, s: Shape["state"]): readonly string[] => [...new Set(all(drawn(DESK, "desk", (p) => createElement(page, p), {}, s), /That is (\d+) now/g))];
  for (const id of ["rock", "longway", "tune", "worn"]) {
    const with1 = <S extends Shape["state"]>(s: S): S => ({ ...s, deck: [...s.deck, { uid: "c90", id, level: 1 }] }), key = { id, level: 1 };
    const shop = with1({ ...RUN.shop(), place: { at: "shop", shelf: { cards: [{ ...key, price: 1, sale: false }], artifacts: [], odd: [], removal: 20 } } } as Shape["state"]);
    const offer = with1({ ...RUN.offer(), asks: [{ ask: "offer", from: "fight", gold: 0, mended: 0, gained: null, cards: [key], artifacts: null }] } as Shape["state"]);
    const bought = engine.step(shop, engine.legal(engine.observe(shop)).find((a) => a.key === `buy:${id}`)!.key);
    if (!bought.ok) throw new Error(bought.reason);
    const then = says(views.drawers["deck"]! as Page, bought.state);
    expect([id, then.length, says(Shop, shop), says(views.reward! as Page, offer)]).toEqual([id, 1, then, then]);
  }
});
