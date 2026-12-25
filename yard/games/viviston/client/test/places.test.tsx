// What stands on her where something can be put ("4 → 5" at her cubicles) looks like something to press, and is.
// Reported 2026-12-24: a press on it went through to the page behind it, and only closed the choice.
// From yard/: node_modules/.bin/vitest run --config games/viviston/client/vitest.config.ts places

import type { MouseEvent, ReactElement, ReactNode } from "react";
import { isValidElement } from "react";
import { expect, it, vi } from "vitest";
import { HELD_CSS as css } from "../../look/hold-css.ts";
import { Places } from "../../look/places.tsx";

// It is asked what it lays out, and not drawn.
vi.mock("react", async (own) => ({ ...(await own<object>()), useEffect: () => undefined, useRef: (current: unknown) => ({ current }) }));
vi.mock("../her-layer.tsx", () => ({ her: () => null }));

type Plate = ReactElement<{ readonly children?: ReactNode; readonly onClick?: (e: MouseEvent) => void; readonly "data-press"?: string }>;
const all = (node: ReactNode): readonly Plate[] => (Array.isArray(node) ? node.flatMap(all) : isValidElement(node) ? [node as Plate, ...all((node as Plate).props.children)] : []);
const at = { x: 0, y: 0, w: 1, h: 1 };
/** The plates on her, by what they say. */
const plates = (presses?: (g: "mouth" | "racks") => void, full = false) => new Map(all(Places({ all: ["mouth", "racks"], where: () => ({ mouth: at, racks: at }), box: { scale: 1, offset: { x: 0, y: 0 } }, lifted: true, goal: null, shows: () => true, none: (g) => full && g === "racks", says: { mouth: "53 → 62", racks: full ? "No free cubicle" : "4 → 5" }, ...(presses === undefined ? {} : { presses }), children: () => null })).filter((q) => q.type === "b").map((q) => [q.props.children as string, q.props]));

it("a press on what it comes to puts it there, and does not reach the page behind", () => {
  const put: string[] = [], stopped = vi.fn(), of = plates((g) => put.push(g));
  for (const says of ["4 → 5", "53 → 62"]) of.get(says)!.onClick!({ stopPropagation: stopped } as unknown as MouseEvent);
  expect(put).toEqual(["racks", "mouth"]); expect(stopped).toHaveBeenCalledTimes(2);
});
it("where nothing can be put nothing is pressed, and it has no ground to look like it", () => {
  const props = plates(() => undefined, true).get("No free cubicle")!;
  expect([props.onClick, props["data-press"]]).toEqual([undefined, undefined]);
  expect(/\.hf-goes\[data-none\] > b \{[^}]*background: none/.test(css)).toBe(true);
  expect(/\.hf-goes\[data-shows\] > b\[data-press\] \{[^}]*pointer-events: auto/.test(css)).toBe(true);
});
