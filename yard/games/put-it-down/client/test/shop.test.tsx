// What was bought leaves its place empty for as long as one is at that door. The page goes away while a key is taken out of the deck, and came back with
// its row closed up: the next press bought a key nobody had asked for (a stranger, 12-24).

import { type ComponentType, createElement } from "react";
import { expect, test, vi } from "vitest";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import type { Shape } from "../engine.ts";
import client from "../index.tsx";
import { PLAIN, RUN, drawn } from "./drawn.tsx";

/** All that is explained on the page that was drawn. */
const SAID = vi.hoisted((): { readonly title: string; readonly line: string; readonly held?: string | undefined }[] => []);
vi.mock("../../../../packages/shell/src/ui/Tip.tsx", async (own) => {
  const all = await own<typeof import("../../../../packages/shell/src/ui/Tip.tsx")>();
  return { ...all, useTip: (...a: Parameters<typeof all.useTip>) => (SAID.push(a[0]), all.useTip(...a)) };
});

const Shop = client.views.services["shop"] as ComponentType<ViewProps<Shape>>;
/** Where the key that is still for sale lies, by the places on the page before it. */
const before = (run: Shape["state"]): string => ((html) => html.slice(0, html.indexOf(`buy:${PLAIN}`)).replace(/<[^>]*data-card=[\s\S]*/, ""))(drawn({ w: 1440, h: 800 }, "desk", (props) => createElement(Shop, props), {}, run));
const leftOf = (html: string): string | undefined => [...html.matchAll(/left:\s*([\d.]+)px/g)].at(-1)?.[1];

test("a ware lies where it lay when the page comes again with another one bought", () => {
  const all = RUN.shop(), at = leftOf(before(all)), shelf = (all as unknown as { place: { shelf: { cards: readonly unknown[] } } }).place.shelf;
  const less = { ...all, place: { at: "shop", shelf: { ...shelf, cards: shelf.cards.slice(1) } } } as unknown as Shape["state"];
  expect(Number(at)).toBeGreaterThan(0);
  expect(Math.abs(Number(leftOf(before(less))) - Number(at))).toBeLessThan(10);
});

test("a finger that stays on a ware reads it, and has not bought it as it lifts", () => {
  // Explained by its name alone, a ware took a hold as a slow press: held for the sake of a word on it, the key was bought (a stranger, 12-24).
  SAID.length = 0;
  drawn({ w: 844, h: 390 }, "phone", (props) => createElement(Shop, props), {}, RUN.shop());
  // The button calls for its label's words besides, and shows those it is given.
  const wares = [...new Set(SAID.map((w) => w.title).filter((title) => title.startsWith("Buy ")))];
  expect(wares.length).toBeGreaterThan(0);
  expect(wares.filter((title) => !SAID.some((w) => w.title === title && (w.held ?? w.line) !== ""))).toEqual([]);
});
