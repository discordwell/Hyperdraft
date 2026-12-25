// The shell's card as this game draws it, in her hand, in a list and up close: its words as much larger as the player has
// the page's (TEXT in Settings; the shell's theme/text.ts), or the largest that stand in it whole.

import type { CSSProperties } from "react";
import { useState } from "react";
import type { CardProps } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Card as ShellCard } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import type { OneLine } from "./stickers.ts";

/** How much larger its words are tried at, the most first: from the player's own to as they were drawn. */
export const growths = (text: number): readonly number[] => (text <= 1 ? [1] : [text, 1 + (text - 1) / 2, 1]);

/** `grown`: how much larger than the shell's face lays them out its words are drawn at any TEXT (stickers.ts `--words-grow`). */
export function Card(props: CardProps & { readonly grown?: number }) {
  const { grown = 1, ...card } = props, { face: f, onCut } = card, by = growths(useTextFactor());
  const id = [f.title, f.upgraded, f.text, card.w, card.h, by[0]].join("|");
  const [tried, setTried] = useState({ id, i: 0 });
  const i = tried.id === id ? tried.i : 0, k = by[i]!;
  // The shell keeps a face's fit by what its props say of it, and TEXT is none of them: the room its words keep free says it, by less than a px.
  const clear = k === 1 ? {} : { wordsClear: [0, (k - 1) / 100] as const };
  return <ShellCard {...card} {...clear} larger={false} style={{ ...card.style, "--words-grow": grown * k } as CSSProperties} onCut={i < by.length - 1 ? () => setTried({ id, i: i + 1 }) : onCut} />;
}

/** The most of a card its words and the strip over them take for the sake of larger ones: its picture is what tells it from the others. */
const WORDS_MOST = 0.7;
/** The room of a card `h` high for its words (stickers.ts `lineFor`), with TEXT at so many times the normal: they take more across and down. */
export const roomier = (line: OneLine, h: number, text: number): OneLine => ({ ...line, words: Math.max(line.words, Math.round(Math.min(line.words * text * text, h * WORDS_MOST - line.strip))) });
