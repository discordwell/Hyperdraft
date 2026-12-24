// The rules' page (settings.tsx `RulesPage`): every word of the game is a key of the piano, by the names the shell's panel gives its ways.

import { createElement, createRef } from "react";
import { afterEach, expect, test } from "vitest";
import { wiki } from "../../../../packages/shell/src/wiki/store.ts";
import { terms } from "../../wiki/terms.ts";
import { glyphs } from "../glyphs.tsx";
import { TURN } from "../../content/says.ts";
import { RulesPage } from "../settings.tsx";
import { drawn } from "./drawn.tsx";

const page = (w: number, h: number): string => drawn({ w, h }, w < 1000 ? "phone" : "desk", ({ box }) => createElement(RulesPage, { box, title: "Rules", planning: false, dialog: { ref: createRef<HTMLDivElement>(), tabIndex: -1, role: "dialog", "aria-modal": true, "aria-label": "Rules" }, back: () => undefined, plan: null, close: () => undefined, ask: createRef<HTMLDivElement>(), children: null }));
afterEach(() => wiki.close());

test.each([[1440, 800], [844, 390]] as const)("at %i by %i every word is a key, and the way out and the way back are there", (w, h) => {
  const html = page(w, h), keys = [...html.matchAll(/<button[^>]*pid-white[^>]*>/g)].map(([tag]) => /data-wiki-link="([^"]+)"/.exec(tag)?.[1]).filter((x) => x !== undefined);
  expect(keys).toEqual(terms.terms.map((t) => `t:${t.id}`));
  expect([html.includes("data-wiki-close"), html.includes("data-wiki-back"), html.includes("data-wiki-head")]).toEqual([true, true, true]);
});

test("the word that is read lies pressed down, and before one is, a turn stands on the sheet by its signs", () => {
  for (const { glyph } of TURN) expect(glyphs[glyph]).toBeDefined();
  expect(page(1440, 800)).toContain(TURN[0].says);
  wiki.open("t:rung");
  const html = page(1440, 800);
  expect(html).not.toContain(TURN[0].says);
  expect([...html.matchAll(/<button[^>]*aria-current="page"[^>]*>/g)].map(([tag]) => /data-wiki-link="([^"]+)"/.exec(tag)![1])).toEqual(["t:rung"]);
});
