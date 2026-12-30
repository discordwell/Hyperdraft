// A card of a full hand shows a strip of itself where the next one covers it (NarrowFace.tsx). Once it leaves the row, nothing covers it.
// Regression (the owner's trailer, 2026-12-26): a card thrown out of a hand of eight flew as that strip, in the left third of a white card.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { ActionKey, CardFace } from "../src/game.ts";
import { FxLayer } from "../src/stage/fx/FxLayer.tsx";
import { domCapture } from "../src/stage/fx/fx.ts";
import { Hand } from "../src/ui/hand/Hand.tsx";
import { layHand } from "../src/ui/hand/lay.ts";
import { signsIn } from "../src/ui/hand/NarrowFace.tsx";
import { TABLE } from "../src/ui/hand/plays.ts";
import { mounted } from "./mounted.ts";

const snap = { shell: { settings: { labels: false }, replayKind: "none", drawer: null }, legal: [], offered: [] };
const store = {
  fx: { subscribe: () => () => {}, flying: () => false },
  skin: { card: { band: () => "tall" }, fonts: { faces: {} } },
  game: { words: { keywords: {} }, glyphs: {}, art: {} },
  subscribe: () => () => {},
  getSnapshot: () => snap,
  send: () => {},
};
const face = (uid: number) => ({ uid, title: `Card ${uid}`, text: "Deal 6 damage.", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 1, upgraded: false }) as unknown as CardFace;
const onPage = (what: ReturnType<typeof createElement>) => createElement(StoreContext.Provider, { value: store as never }, createElement("div", { "data-region": "app" }, what));

it.each([["a page as wide as a desk's", 700, { h: 186, w: 156, whole: 140 }], ["a phone's", 560, { h: 116, w: 97, whole: 90 }]])("flies as the whole card, its words with it, out of a row that shows a strip of it: %s", async (_, w, lay) => {
  const row = { x: 0, y: 600, w, h: lay.h + 4 }, uids = Array.from({ length: 9 }, (_, i) => i + 1);
  await mounted(onPage(createElement(Hand, { cards: uids.map((uid) => ({ uid, face: face(uid), ways: [{ key: `play:${uid}` as ActionKey, at: TABLE }] })), up: null, onUp: () => {}, row, spots: layHand(uids.length, w, lay), table: { rect: { x: 0, y: 0, w, h: 560 }, says: "the table" } })));
  const strip = document.querySelector<HTMLElement>("[data-card-spine]")!, r = { x: 0, y: 600, w: strip.offsetWidth, h: strip.offsetHeight };
  expect(strip.textContent).not.toContain("Deal 6 damage.");
  strip.getBoundingClientRect = () => ({ ...r, left: r.x, top: r.y, width: r.w, height: r.h }) as unknown as DOMRect;
  const fx = { subscribe: () => () => {}, getVersion: () => 0, factor: () => 1, timeOf: () => 1, active: () => [{ kind: "card", id: "a", uid: 1, keys: [{ t: 0, r }, { t: 2, r }], clone: domCapture("[data-card-spine]"), size: r }] };
  const flies = renderToStaticMarkup(onPage(createElement(FxLayer, { fx, glyphs: {} } as never)));
  expect(flies).not.toContain("data-card-spine");
  expect(flies.replace(/<[^>]*>/g, "")).toMatch(/Card 1.*Deal 6 damage\./);
});

// Regression (a new player's hand on a phone, 2026-12-28): of thirteen cards twelve had no name, and no two could be told apart. The
// owner, 2026-12-23: each shows its cost, its name and its picture.
it("says every card's name, however little of it is in sight", () => {
  const row = { x: 125, y: 276, w: 588, h: 114 }, uids = Array.from({ length: 13 }, (_, i) => i + 1), spots = layHand(uids.length, row.w, { h: 114, w: 118, whole: 104, raised: 0 });
  const drawn = renderToStaticMarkup(onPage(createElement(Hand, { cards: uids.map((uid) => ({ uid, face: face(uid), ways: [{ key: `play:${uid}` as ActionKey, at: TABLE }] })), up: null, onUp: () => {}, row, spots, table: { rect: { x: 0, y: 0, w: 844, h: 270 }, says: "the room" }, least: 10.5 })));
  for (const uid of uids) expect(drawn).toContain(`>Card ${uid}<`);
});

// Regression (two players by hand, 2026-12-30): with eight cards in hand nearly every morning a phone showed eight names, and "I am hovering
// ten cards without text". The owner: "an icon with numbers is all you need". A game that says nothing in signs has its names as before.
it("says in signs what a card does that has no room for its words, where its game has them", () => {
  const row = { x: 125, y: 276, w: 588, h: 114 }, uids = [1, 2, 3, 4, 5, 6, 7, 8], spots = layHand(uids.length, row.w, { h: 114, w: 118, whole: 104, raised: 0 });
  const drawn = (marks?: CardFace["marks"]) => renderToStaticMarkup(onPage(createElement(Hand, { cards: uids.map((uid) => ({ uid, face: { ...face(uid), ...(marks === undefined ? {} : { marks }) }, ways: [{ key: `play:${uid}` as ActionKey, at: TABLE }] })), up: null, onUp: () => {}, row, spots, table: { rect: { x: 0, y: 0, w: 844, h: 270 }, says: "the room" }, least: 10.5 } as never)));
  expect(drawn([[{ glyph: "star", text: "6×3" }]]).match(/data-card-marks[^]*?>6×3</g)).toHaveLength(uids.length);
  expect(drawn()).not.toContain("data-card-marks");
});

// Regression (the coordinator on a phone, 2026-12-30): two lines of signs left "SO WHAT+" half a line for its name.
it("leaves a phone's card room for its name under two lines of signs", () => {
  for (let room = 43; room < 110; room++) {
    const { high, lines } = signsIn([{ glyph: "shrug", text: "10" }, { glyph: "draw", text: "+1" }], room, true);
    // Of 114 px: the margins, the cost with the picture behind it, what stands between, and three lines of the smallest name.
    expect(114 - 12 - 26 - 2 * (lines.length > 1 ? 3 : 5) - high, `${room} px wide`).toBeGreaterThanOrEqual(3 * 10.5 * 1.12);
  }
});
