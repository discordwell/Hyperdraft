// A choice of a random encounter on the page (client/encounter.tsx).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { StoreContext } from "../../../packages/shell/src/app/context.tsx";
import { TAP_WHOLE } from "../../../packages/shell/src/ui/Tip.tsx";
import { Choice } from "../client/encounter.tsx";

const snap = { shell: { settings: { labels: false }, replayKind: "none", drawer: null }, legal: [], offered: [{ key: "choose:guest" }], shown: null };
const store = { game: { words: { keywords: {} }, glyphs: {}, art: {} }, skin: { card: {}, fonts: { faces: {} } }, subscribe: () => () => {}, getSnapshot: () => snap, nameOf: () => "Say something", send: () => {} };

// Regression (30 December 2026, by finger): whoever could sign stood in the middle of the button, and four taps there opened their note four times and chose nothing.
it("takes a finger's tap on whoever is drawn on it as the choice", () => {
  const o = { id: "guest", word: "Say something", pays: [], gives: [{ v: "signs", who: "poster" }], shut: null };
  const drawn = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(Choice, { o, small: false, model: { obs: null } } as never)));
  const [button = ""] = drawn.match(/<button[^>]*>/) ?? [];
  expect(drawn.slice(button.length)).toContain("data-tip=");
  expect(button).toContain(TAP_WHOLE);
});
