// What was bought leaves its place empty for as long as one is at that door. The page goes away while a key is taken out of the deck, and came back with
// its row closed up: the next press bought a key nobody had asked for (a stranger, 12-24).

import { type ComponentType, createElement } from "react";
import { expect, test } from "vitest";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import type { Shape } from "../engine.ts";
import client from "../index.tsx";
import { PLAIN, RUN, drawn } from "./drawn.tsx";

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
