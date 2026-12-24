// The four signs at the end of the bar (parts.tsx `RunCorner`), which the shell lays over every page of a run, and what the first two open.

import { type ComponentType, createElement } from "react";
import { expect, it } from "vitest";
import type { Route, ViewProps } from "../../../../packages/shell/src/game.ts";
import { fullOf } from "../../../../packages/shell/src/ui/Drawer.tsx";
import type { Shape } from "../engine.ts";
import client from "../index.tsx";
import { RUN, drawn } from "./drawn.tsx";

const { views } = client;
const WINDOWS = [["desk", { w: 1440, h: 800 }], ["desk", { w: 1280, h: 692 }], ["phone", { w: 844, h: 390 }]] as const;
const PAGES = Object.entries(RUN);
const signs = (html: string): readonly string[] => [...html.matchAll(/data-control="(deck|map|rules|settings)"/g)].map((m) => m[1]!);
const viewOf = (r: Route) => (r.view === "service" ? views.services[r.service] : r.view === "rest" ? views.rest : r.view === "reward" ? views.reward : r.view === "fight" ? views.fight : views.run) as ComponentType<ViewProps<Shape>>;

it.each(WINDOWS)("on a %s of %o every page of a run has the deck with its number, the map, the rules and the menu, in this order, and has them once", (form, size) => {
  for (const [name, state] of PAGES) {
    const corner = drawn(size, form, (p) => createElement(views.corner!, p), {}, state());
    expect([name, signs(corner)]).toEqual([name, ["deck", "map", "rules", "settings"]]);
    expect(corner).toContain(`data-value-of="deck">${state().deck.length}<`);
    // Without motion: a run's first page has the street before it, and the bar comes with the map (begins.tsx).
    const page = drawn(size, form, (p) => createElement(viewOf(views.route(p.model, p.model.shell)), p), { motion: "reduced" }, state());
    expect([name, signs(page)]).toEqual([name, []]);
    expect([name, page.includes('data-region="run-bar"')]).toEqual([name, true]);
  }
});

it("on the map itself the map's sign stands pressed, and on no other page", () => {
  for (const [name, state] of PAGES) expect([name, drawn({ w: 1440, h: 800 }, "desk", (p) => createElement(views.corner!, p), {}, state()).includes('aria-pressed="true"')]).toEqual([name, name === "chart"]);
});

it.each(WINDOWS)("on a %s of %o the map opens over the whole page, with every stop on it, what each sign means, and nothing on it to go to", (form, size) => {
  const stops = RUN.fight().chart.stops.length;
  const html = drawn(size, form, (p) => (expect(fullOf(views.full, "map", p.box)).toBe("framed"), createElement(views.drawers["map"]!, p)), {}, RUN.fight());
  expect(html.match(/data-stop="/g)).toHaveLength(stops);
  expect(html).toContain('data-region="map-key"');
  expect(html).not.toContain("data-action-key=");
});
