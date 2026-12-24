// A press on the tag of a card that stays in play says what the card does. On a phone it opened the whole of the rules over
// the fight, at the card's page (a player, 2026-12-23): the shell takes a thing's page from `data-thing`.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Tags } from "../tags.tsx";

it.each([true, false])("a tag leads to no page (phone: %s)", (phone) => {
  const face = { uid: 1, id: "cuff", title: "A Slap in Passing", upgraded: false, text: "Deal 1 damage.", glyph: null } as never;
  const row = renderToStaticMarkup(createElement(Tags, { faces: [face], most: null, fired: null, phone, style: {} }));
  expect(row).toContain('data-tip-line="Deal 1 damage."');
  expect(row).not.toContain("data-thing");
});

it.each([true, false])("a tag shows the number that holds now, on the card that said it (phone: %s)", (phone) => {
  const face = (uid: number, title: string) => ({ uid, id: title, title, upgraded: false, text: "", glyph: null }) as never;
  const row = renderToStaticMarkup(createElement(Tags, { faces: [face(1, "Lighter Without It"), face(2, "Don't Let It Set")], most: { n: 4, card: 2 as never }, fired: null, phone, style: {} }));
  const [other, own] = row.split("data-in-play").slice(1);
  expect(other).not.toContain("data-now");
  expect(own).toMatch(/data-now=""[^>]*>4</);
});
