// Changes to a game's content that the lab plays under: usage masks (audit-players method C: "a mode mask on a card
// face") and stress. A mask changes the card for the engine and the pilot alike, so "never play this card" is a rule
// the pilot plans with, not a filter laid over a plan made without it.

import type { CardDef, CardFace, Game } from "@yard/core";
import type { Mask, MaskMode, Shape } from "./types.ts";

/** A cost no turn's energy reaches. */
const OUT_OF_REACH = 99;

function maskFace<F extends CardFace>(face: F, mode: MaskMode): F {
  let out: F = face;
  if (mode === "noPlay" || mode === "inert") out = { ...out, cost: OUT_OF_REACH };
  if (mode === "noSpent" || mode === "inert") {
    const { spent: _gone, ...rest } = out;
    out = rest as F;
  }
  return out;
}

function maskCard(def: CardDef, mode: MaskMode): CardDef {
  if (def.type === "junk") return def;
  const faces = { base: maskFace(def.base, mode), upgraded: maskFace(def.upgraded, mode) };
  const marks = mode === "noMarks" || mode === "inert" ? { symbols: [] as never } : {};
  return { ...def, ...faces, ...marks } as CardDef;
}

export function shapeKey(shape: Shape): string {
  return `${shape.stress}|${[...shape.masks].map((m) => `${m.card}:${m.mode}`).sort().join(",")}`;
}

/** The game as `shape` changes it. Masks on one card stack. */
export function shaped(game: Game, shape: Shape): Game {
  if (shape.masks.length === 0 && shape.stress === 1) return game;
  const cards = { ...game.content.cards } as Record<string, CardDef>;
  for (const m of shape.masks) {
    const def = cards[m.card];
    if (def === undefined) throw new Error(`mask names a card the game does not have: ${m.card}`);
    cards[m.card] = maskCard(def, m.mode);
  }
  let enemies = game.content.enemies;
  if (shape.stress !== 1) {
    enemies = Object.fromEntries(Object.entries(game.content.enemies).map(([id, e]) => [id, { ...e, hp: Math.ceil(e.hp * shape.stress) }])) as typeof enemies;
  }
  return { ...game, content: { ...game.content, cards: cards as typeof game.content.cards, enemies } };
}

export function withMasks(shape: Shape, masks: readonly Mask[]): Shape {
  return { ...shape, masks: [...shape.masks, ...masks] };
}
