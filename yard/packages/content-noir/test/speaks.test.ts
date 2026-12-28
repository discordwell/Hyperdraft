import { describe, expect, test } from "vitest";
import type { CardDef } from "@yard/core";
import { cardTextAt, faceSymbols, relicText, statusTableOf } from "@yard/core";
import { inDeckOf, noir } from "@yard/content-noir";
import type { DeckCard, Piece } from "@yard/content-noir";

const { content } = noir;
const ctx = { game: noir, combat: null, voice: "you" } as const;
const textOf = (def: CardDef, tier: number) => cardTextAt(ctx, def, tier);
const deck: DeckCard[] = Object.values(content.cards).flatMap((def) => [0, 1].map((tier) => ({ card: def.id, tier, type: def.type, symbols: faceSymbols(def, tier) })));
const pieces: { name: string; piece: Piece; text: string }[] = [
  ...Object.values(content.relics).map((r) => ({ name: r.name, piece: { relic: r.id }, text: relicText(ctx, r) })),
  ...deck.map((c) => ({ name: `${content.cards[c.card]!.name}${c.tier > 0 ? "+" : ""}`, piece: c, text: textOf(content.cards[c.card]!, c.tier) })),
];
const STATUSES = statusTableOf(noir).map((s) => s.id);
/** Whether words say a kind of card by its name. */
const says = (text: string, kind: string) => new RegExp(kind === "scry" ? "\\bscr(y|ie)" : kind === "status" ? `\\b(status|${STATUSES.join("|")})` : `\\b${kind}`, "i").test(text);

// The owner, 2026-12-28 (BRIEF 5.237): "I do like my "unstated combos" where you kind of have to figure it out [...] keep
// building the feature, but make sure that you're not relying on the feature." The line under a thing on offer counts what
// the thing says itself: it gives away no combination that its words, or the cards it lights, leave for him to find.
describe("the cards of his deck a thing on offer speaks of (BRIEF 5.237)", () => {
  const found = pieces.map((p) => ({ ...p, found: inDeckOf(content, p.piece, deck) }));

  test("no piece names what its words do not", () => {
    const told = found.flatMap(({ name, text, found }) => (found?.spoken ?? []).filter((s) => !says(text, s.id)).map((s) => `${name} names ${s.id}: ${text}`));
    expect(told).toEqual([]);
    expect(found.filter((p) => p.found === null).length).toBeGreaterThan(0);
  });

  test("a card it lights says so on its own face", () => {
    const mute = found.flatMap(({ name, found }) =>
      deck.filter((c, i) => {
        if (found?.lit[i] !== true) return false;
        const own = `${textOf(content.cards[c.card]!, c.tier)} ${c.type} ${c.symbols.join(" ")}`;
        return !found.spoken.some((s) => says(own, s.id) || (s.one.includes("wild") && c.symbols.includes("wild")));
      }).map((c) => `${name} lights ${c.card}`));
    expect([...new Set(mute)]).toEqual([]);
  });
});
