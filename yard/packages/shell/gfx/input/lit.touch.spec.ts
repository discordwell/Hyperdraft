// What on a page has an entry in the wiki, read off a phone's fight (lit-page.ts): each foe's parts are its own, and the cards
// of the hand are among them.

import { join } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { build } from "vite";
import type { Read } from "./lit-page.ts";

let code = "";
test.beforeAll(async () => {
  const made = await build({ configFile: false, logLevel: "error", define: { "process.env.NODE_ENV": `"production"` }, build: { write: false, minify: false, lib: { entry: join(import.meta.dirname, "lit-page.ts"), formats: ["iife"], name: "Lit" } } });
  const out = (Array.isArray(made) ? made[0]! : made) as { readonly output: readonly { readonly type: string; readonly code?: string }[] };
  code = out.output.find((o) => o.type === "chunk")!.code!;
});
test.use({ viewport: { width: 750, height: 340 } });

type Win = { Lit: typeof import("./lit-page.ts") };
async function read(page: Page, up: boolean | "map" | "sign"): Promise<readonly Read[]> {
  await page.setContent("<!doctype html><title>A phone's fight</title>");
  await page.addScriptTag({ content: `${code}\nwindow.Lit = Lit;` });
  return page.evaluate((up) => {
    const { Lit } = window as unknown as Win;
    if (up === "map") Lit.putUpMap();
    else if (up === "sign") Lit.putUpSign();
    else Lit.putUp(up);
    return Lit.read();
  }, up);
}
const foes = (read: readonly Read[]): readonly (string | null)[] => read.filter((t) => t.to === "e:model").map((t) => t.who);

// Regression (2026-12-24): the sign on one Model's plate went to the figure over it, the other Model's, and a figure under the
// button of a sight was taken for whichever foe's plate stood nearest: one was named twice and the other never.
test("where the plates stand apart from the figures, each part is of the foe it is of", async ({ page }) => {
  const lit = await read(page, false);
  expect([...foes(lit)].sort()).toEqual(["e2", "e2", "e3", "e3"]);
  // A figure with what it means to do, and a plate with its sign (a figure that has a button over it is that button).
  expect(lit.filter((t) => t.to === "e:model").map((t) => t.parts)).toEqual([2, 2, 2, 2]);
});

test("a name that its plate says is read as said, for the figure too", async ({ page }) => {
  for (const t of (await read(page, true)).filter((t) => t.to === "e:model")) expect(` ${t.wears} `).toContain(" Model ");
  for (const t of (await read(page, false)).filter((t) => t.to === "e:model")) expect(t.wears).not.toContain("Model");
});

// Regression (2026-12-24): the sign wore its foe's plate as well, "+3 35/35", and the page as a list gave it the health for its count.
test("a sign on a foe's plate wears its own number, and the foe all that its plate says", async ({ page }) => {
  const lit = await read(page, "sign"), wears = (to: string): readonly string[] => lit.filter((t) => t.to === to).map((t) => t.wears);
  expect(wears("t:strength")).toEqual(["+3"]);
  expect(wears("e:model").join(" ")).toContain("35/35");
});

// Regression (2026-12-24): a ticket holds the face of its card undrawn, for its explanation to read, and every card a phone
// flies by itself is marked so; either kept the whole hand dark.
test("a phone's hand has its cards, the undrawn face and the mark of flying or not", async ({ page }) => {
  expect((await read(page, false)).filter((t) => t.to.startsWith("c:")).map((t) => t.to).sort()).toEqual(["c:brace", "c:graze"]);
});

// Regression (2026-12-24, one game's lead): the page was read once, as the wiki opened over it, and what came to it later stayed
// dark: under the wiki it is inert and takes no hit, and the wiki lies over it.
for (const k of [0.86, 0.09]) test(`under the wiki it is read as before, drawn at ${k} of its size, and takes no press after`, async ({ page }) => {
  const before = await read(page, false);
  const after = await page.evaluate((k) => {
    const { Lit } = window as unknown as Win;
    Lit.stepBack(k);
    return { read: Lit.read(), inert: Lit.inert() };
  }, k);
  // Two foes as large as each other may change places in the list.
  const each = (all: readonly Read[]): readonly string[] => all.map((t) => JSON.stringify(t)).sort();
  expect([each(after.read), after.inert]).toEqual([each(before), true]);
});

test("two stops of one kind that stand close on a map are two, each with its own marks", async ({ page }) => {
  expect((await read(page, "map")).map((t) => [t.to, t.parts])).toEqual([["s:fight", 1], ["s:fight", 2]]);
});
