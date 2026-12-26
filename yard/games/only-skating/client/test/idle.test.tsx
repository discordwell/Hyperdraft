// What of a card would come to nothing now is faint on it in her hand, and nothing else of it; and one in the line that
// waits for more tricks says how far the turn is.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { edit, fightOf, lineIn, read } from "../../test/helpers/fight.ts";
import { lay, plantHand } from "./pack.tsx";
import type { Form } from "./page.tsx";
import { FORMS, boxAt, elements, markup, storeAt, upFrom } from "./page.tsx";

/** These laid, with those left in her hand, and so much Grip. */
const laid = (up: readonly CardKey[], left: readonly CardKey[], grip = 0): GameState => edit(game, lay(fightOf(game, fight("a1-first-boots"), STARTER), [...up, ...left], up, 20), (es) => void Object.assign(lineIn(game, es.state), { longest: 0, grip }));
const drawn = (s: GameState, form: Form) => elements(markup(storeAt(s), boxAt(form)));
/** What is faint on this card: its words, or the signs of a narrow face. */
const faint = (s: GameState, k: CardKey, form: Form) => {
  const uid = String(read(game, s).enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === k)!.uid);
  return drawn(s, form).filter((e) => "data-idle" in e.attrs && [...upFrom(e)].some((x) => x.attrs["data-card-uid"] === uid)).flatMap((e) => (form === "desk" ? e.text.replace(/\W+/g, " ").trim() : e.kids.flatMap((x) => x.attrs["data-glyph"] ?? [])));
};

it("a card in hand has faint on it what would come to nothing now", () => {
  const hand = ["white_knuckles", "ollie", "smith", "five_o", "brace", "nose_grab"] as const;
  expect(FORMS.map((form) => faint(laid([], hand), "white_knuckles", form))).toEqual([["Spend 2 Grip to draw 2 cards"], ["draw"]]);
  expect(FORMS.map((form) => faint(laid([], hand, 2), "white_knuckles", form)), "with the Grip for it").toEqual([[], []]);
});

// Regression (dealt fights, 2026-12-25): with no points before it, a fixed Bluntslide's second Block comes to nothing, and the sign with the whole of its Block was faint.
it("has its Block in full ink where another of its sentences gives some", () => {
  const s = edit(game, plantHand(laid([], []), ["bluntslide", "ollie", "ollie", "ollie", "ollie", "ollie"]), (es) => void ((es.run.deck[es.enc.piles.hand[0]!.uid] as { tier: number }).tier = 1));
  expect(drawn(s, "phone").some((e) => e.attrs["data-glyph"] === "guard")).toBe(true);
  expect(faint(s, "bluntslide", "phone")).not.toContain("guard");
});

it("a card in the line that waits for the turn's third trick says how far it is", () => {
  const asks = (...up: CardKey[]) => FORMS.map((form) => drawn(laid(up, ["brace"]), form).find((e) => "data-asks" in e.attrs)?.attrs["data-asks"]);
  expect([asks("tre_flip"), asks("tre_flip", "ollie_180"), asks("kickflip", "tre_flip", "ollie_180")]).toEqual([["1/3", "1/3"], ["2/3", "2/3"], ["0/3", "0/3"]]);
});
