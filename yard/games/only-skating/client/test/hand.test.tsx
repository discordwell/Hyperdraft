// What a card of her hand shows on the page, and what a press on it may do for good.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { feedOf } from "../chipper.tsx";
import { stamped } from "../fight.tsx";
import client from "../index.tsx";
import { NOTHING } from "../line.tsx";
import { DROP } from "../shape.tsx";
import { pinnedOf } from "../signs.tsx";
import { handUid, lay, plantHand } from "./pack.tsx";
import { FORMS, boxAt, markup, storeAt } from "./page.tsx";

// Regression (2026-12-24, somebody who played it): with her energy spent every card went dark but Pebble, which can never be
// played: the sheet asked a card's price, and it has none.
it.each(FORMS)("a card that cannot be played now is dark, and so is one that has no price (%s)", (form) => {
  const held = ["ollie", "pebble", "five_o"];
  /** The names of those that are dark, with so much energy left. */
  const dark = (energy: number): readonly string[] =>
    markup(storeAt(plantHand(fightOf(game, fight("a1-first-boots"), [...STARTER, "pebble"]), held, energy)), boxAt(form)).split(/(?=<div data-hand-place=)/).slice(1).flatMap((x, i) => (/^<div [^>]*data-cannot=/.test(x) ? [held[i]!] : []));
  expect([dark(3), dark(0)]).toEqual([["pebble"], held]);
});

it("a card whose trick would score nothing says 0 where its points stand, and keeps what else it says", () => {
  const face = { uid: 3, title: "Feeble", text: "", cost: 1, pinned: "grind flip line:9", marks: [[{ glyph: "grind" }, { glyph: "flip" }, { text: "+9" }], [{ glyph: "guard" }, { text: "4" }]] } as unknown as CardFace;
  const now = stamped(face, { glyph: "hush", says: NOTHING, line: "" });
  expect(now.marks).toEqual([[{ glyph: "grind" }, { glyph: "flip" }, { text: "+0" }], [{ glyph: "guard" }, { text: "4" }]]);
  expect(pinnedOf(now.pinned!)).toEqual({ ...pinnedOf(face.pinned!), points: { n: 0, plain: false } });
});

// The Wood Chipper takes a card for good, so no click alone may feed it.
it("a card for the Wood Chipper is picked up first, and only then has the machine a control that eats it", () => {
  const s = lay(fightOf(game, fight("a1-first-boots"), [...STARTER, "kickflip"], { parts: ["wood_chipper"] }), ["kickflip", "brace"], []), uid = handUid(s, "kickflip"), feed = feedOf(client.engine.legal(client.engine.observe(s)), uid)!;
  const page = (at: GameState, held: number | null): string => {
    const store = storeAt(at);
    if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: held } });
    return markup(store, boxAt("desk"));
  };
  expect([page(s, null), page(s, uid)].map((html) => html.includes(`data-action-key="${feed}"`))).toEqual([false, true]);
  const r = client.engine.step(s, feed);
  if (!r.ok) throw new Error(r.reason);
  expect(page(r.state, null)).not.toContain(`data-drop="${DROP.chipper}"`);
});
