// What only showed once the game was built, or while its pictures were on the way. All met in December 2026.

import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { ownAddresses } from "../../../../packages/shell/test/addresses.ts";
import { LOOK, installLook } from "../look.ts";
import { inBook, lay } from "../stage/bits.ts";
import type { Look } from "../stage/company.ts";
import { keepsUp } from "../stage/keeps.ts";

const CLIENT = new URL("..", import.meta.url);

// The game took the title's emptied copy of its sheet for its own: no page had gold or vellum (23).
it("puts its own sheet in beside the title's emptied copy, and once", () => {
  type Sheet = { id: string; textContent: string; readonly early: boolean };
  const sheets: Sheet[] = [{ id: "moult-look", textContent: ".b-field { background: none; }", early: true }], has = (asked: string) => sheets.find((s) => asked.includes(s.id) && !(s.early && asked.includes(":not([data-early-sheet])"))) ?? null;
  const page = { getElementById: has, querySelector: has, createElement: () => ({ id: "", textContent: "", early: false }), body: { appendChild: (el: Sheet) => sheets.push(el) } } as unknown as Document;
  installLook(page);
  installLook(page);
  expect(sheets.map((s) => s.textContent === LOOK)).toEqual([false, true]);
});

// All the sheets go into one page: a name written three times took the card as it is now off every page (24).
it("writes no animation's name twice", () => {
  const files = readdirSync(CLIENT, { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !f.startsWith("test"));
  const all = files.flatMap((f) => [...readFileSync(new URL(f, CLIENT), "utf8").matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]!));
  expect(all.length).toBeGreaterThan(20);
  expect(all.filter((n, i) => all.indexOf(n) !== i)).toEqual([]);
});

// The build's files may lie at another address than the page (24).
it("puts no address together from the page's own", () => {
  expect(ownAddresses(fileURLToPath(CLIENT), { "audio/thread.ts": "asks whether a worker's file is from there", "stage/fetched.ts": "asks whether a picture is" })).toEqual([]);
});

// Loy was gone for the first blow of the fight, while the picture of it was unpacked (24).
it("leaves who stands there in the picture before, till the next is here", () => {
  const here = new Set(["foe/loy-you/rest"]), keeps = keepsUp((pic) => here.has(pic)), drawn = (pic: string): string => keeps([{ who: "e1", pic } as unknown as Look])[0]!.pic;
  expect([drawn("foe/loy-you/rest"), drawn("foe/loy-you/cut")]).toEqual(["foe/loy-you/rest", "foe/loy-you/rest"]);
  here.add("foe/loy-you/cut");
  expect(drawn("foe/loy-you/cut")).toBe("foe/loy-you/cut");
});

// The arm was cut out of a picture the book does not have, and lay on every fight's ground as a white slip (23).
it.each(["limb", "claw"] as const)("her %s that falls is cut out of a picture the book has", (kind) => {
  const pics: string[] = [];
  lay({ kind, t: 0, x: 400, y: 300, dir: 1, force: 0.6, size: 300, seed: 1, floor: 500 }, 2000, { poly: () => undefined, piece: (pic) => void pics.push(pic) });
  expect(pics.length).toBeGreaterThan(0);
  expect(pics.filter((pic) => !inBook(pic))).toEqual([]);
});
