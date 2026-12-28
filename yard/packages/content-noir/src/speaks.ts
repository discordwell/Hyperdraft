// The cards of a deck a relic or a card speaks of, where he chooses one (the owner, 2026-12-28, BRIEF 5.237: "It shows you at
// a glance how many cards in your deck interact with it [...] make sure that you're not relying on the feature"). It is
// read off the piece's own rule, never written beside it: what the rule waits for, counts or changes that is a card of his
// (a Drink card, a boot card) or that a card of his does by the same word (scries, applies Bleeding). The client draws
// it (client run/InDeck.tsx).
//
// Everything else is silent, for him to find out: a rule that keeps or turns something (Thermos, Long Memory, Night
// Shift) says of no card what it is good for. So is what comes about without a card that says it, where a count would be
// a lie: most pairs are drawn, and most Hunches spent.

import type { CardDef, CardFaceView, Content, Op, RelicId, StatusId, Sym } from "@yard/core";
import { opsIn } from "@yard/core";

/** A card of the deck as its view has it, a book that a relic made wild among its symbols as a wild. */
export type DeckCard = Pick<CardFaceView, "card" | "tier" | "type" | "symbols">;

/** What a card is or does that another piece may speak of: `one` and `many` of them in the sentence "3 of your 14 cards ...". */
export type Spoken = { readonly id: string; readonly one: string; readonly many: string; readonly is: (card: DeckCard, does: readonly Op[], def: CardDef) => boolean };

/** What was offered: a relic, or a card at its tier. */
export type Piece = { readonly relic: RelicId } | Pick<CardFaceView, "card" | "tier">;

const face = (def: CardDef, tier: number) => (def.type === "junk" ? null : tier > 0 ? def.upgraded : def.base);
/** All a card does: played, spent, and while it stays in play. */
function doesOf(def: CardDef, tier: number): Op[] {
  if (def.type === "junk") return [];
  const { effect, spent } = tier > 0 ? def.upgraded : def.base;
  const inPlay = def.type === "habit" ? (tier > 0 ? def.upgraded : def.base).passives.triggers : [];
  return [...opsIn(effect), ...opsIn(spent ?? []), ...inPlay.flatMap((t) => opsIn(t.effect))];
}

const does = (id: string, one: string, many: string, op: (o: Op) => boolean): Spoken => ({ id, one, many, is: (_, all) => all.some(op) });
const DRINK = does("drink", "is a Drink card", "are Drink cards", (o) => o.op === "drink");
const SCRY = does("scry", "scries", "scry", (o) => o.op === "scry");
const GRIT = does("grit", "gives you Grit", "give you Grit", (o) => o.op === "gainGrit" || o.op === "takeGrit" || (o.op === "applyStatus" && o.status === "grit" && o.target.sel === "player"));
const BLOCK = does("block", "gives you Block", "give you Block", (o) => o.op === "block");
const EXHAUST: Spoken = { id: "exhaust", one: "Exhausts", many: "Exhaust", is: (c, all, def) => face(def, c.tier)?.keywords.includes("exhaust") === true || all.some((o) => o.op === "exhaustFromHand") };
const ATTACK: Spoken = { id: "attack", one: "is an Attack", many: "are Attacks", is: (c) => c.type === "attack" };
const applies = (status: StatusId | null): Spoken =>
  does(status ?? "status", ...((s: string): [string, string] => [`applies ${s}`, `apply ${s}`])(status === null ? "a status" : `${status.charAt(0).toUpperCase()}${status.slice(1)}`), (o) => o.op === "applyStatus" && o.target.sel !== "player" && (status === null || o.status === status));
/** `wilds`: where a wild counts as the symbol, as it does for "a boot card" (core `subjectHas`). */
const shows = (s: Sym, wilds: boolean): Spoken => ({ id: s, one: `shows a ${s}${wilds ? " or a wild" : ""}`, many: `show a ${s}${wilds ? " or a wild" : ""}`, is: (c) => c.symbols.includes(s) || (wilds && c.symbols.includes("wild")) });

type Part = { readonly on?: string; readonly cond?: string; readonly count?: string; readonly mod?: string; readonly status?: StatusId; readonly statuses?: readonly StatusId[]; readonly to?: string; readonly by?: string; readonly only?: string; readonly has?: Sym | "drink"; readonly symbol?: Sym; readonly target?: { readonly sel: string } };

/** What one part of a rule speaks of: a trigger, a condition, a count or a lasting change. */
function spokenBy(p: Part): readonly Spoken[] {
  switch (p.on) {
    case "drinkPlayed":
      return [DRINK];
    case "scried":
      return [SCRY];
    case "cardMissed":
      return [ATTACK];
    case "statusApplied":
      return p.to === "enemy" ? [applies(p.status ?? null)] : p.status === "grit" ? [GRIT] : [];
  }
  switch (p.cond) {
    case "subjectHas":
      return [p.has === "drink" ? DRINK : shows(p.has!, true)];
    case "statusesOnEnemies":
      return p.statuses!.map(applies);
  }
  switch (p.count) {
    case "drinksThisEncounter":
      return [DRINK];
    case "playedThisTurn":
      return p.only === "drink" ? [DRINK] : [];
    case "scriedThisEncounter":
      return [SCRY];
    case "exhausted":
      return [EXHAUST];
    case "block":
      return [BLOCK];
    case "onEnemies":
      return [applies(p.status!)];
    case "statusStacks":
      return p.target?.sel === "player" ? (p.status === "grit" ? [GRIT] : []) : [applies(p.status!)];
    case "differentStatusesOn":
      return p.target?.sel === "player" ? [] : [applies(null)];
  }
  switch (p.mod) {
    case "firstDrinkFree":
    case "drinkScries":
      return [DRINK];
    case "scryBonus":
      return [SCRY];
    case "missPaid":
    case "drunkSweep":
      return [ATTACK];
    case "symbolIsWild":
    case "symbolTwice":
      return [shows(p.symbol!, false)];
  }
  return [];
}

/** What a piece's words speak of, each once, in their order. */
export function spokenOf(content: Content, piece: Piece): readonly Spoken[] {
  const found = new Map<string, Spoken>();
  const walk = (v: unknown): void => {
    if (typeof v !== "object" || v === null) return;
    if (!Array.isArray(v)) for (const s of spokenBy(v as Part)) if (!found.has(s.id)) found.set(s.id, s);
    Object.values(v).forEach(walk);
  };
  if ("relic" in piece) walk(content.relics[piece.relic]?.passives);
  else {
    const def = content.cards[piece.card];
    if (def !== undefined) walk(face(def, piece.tier));
  }
  return [...found.values()];
}

/** Which cards of a deck a piece speaks of, or null for one that speaks of none by its words. */
export function inDeckOf(content: Content, piece: Piece, deck: readonly DeckCard[]): { readonly spoken: readonly Spoken[]; readonly lit: readonly boolean[] } | null {
  const spoken = spokenOf(content, piece);
  if (spoken.length === 0) return null;
  return {
    spoken,
    lit: deck.map((c) => {
      const def = content.cards[c.card];
      return def !== undefined && spoken.some((s) => s.is(c, doesOf(def, c.tier), def));
    }),
  };
}
