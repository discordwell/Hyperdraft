// The built page comes with a copy of the book's sheet for its title, every picture in it emptied. The game took it for its
// own and put none in: no page of a built game had gold or vellum (2026-12-23).

import { expect, it } from "vitest";
import { LOOK, installLook } from "../look.ts";

type Sheet = { id: string; textContent: string; readonly early: boolean };
/** A document with the sheets it has; it is asked for one by its name, with or without the title's mark. */
function pageWith(sheets: Sheet[]): Document {
  const has = (asked: string) => sheets.find((s) => asked.includes(s.id) && !(s.early && asked.includes(":not([data-early-sheet])"))) ?? null;
  return { getElementById: has, querySelector: has, createElement: () => ({ id: "", textContent: "", early: false }), body: { appendChild: (el: Sheet) => sheets.push(el) } } as unknown as Document;
}

it("puts its own sheet in beside the title's emptied copy, and once", () => {
  const sheets: Sheet[] = [{ id: "moult-look", textContent: ".b-field { background: none; }", early: true }];
  installLook(pageWith(sheets));
  installLook(pageWith(sheets));
  expect(sheets.map((s) => s.textContent === LOOK)).toEqual([false, true]);
});
