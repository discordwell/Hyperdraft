// A card's rarity: a stone set in the foot of its frame, a diamond or a star, so that its name has the whole of the top
// to itself. The frame wears the same ink (the shell's), for a card half under another.

import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { RARITY_WORDS, marked } from "../../../../packages/shell/src/ui/card/rarity.tsx";
import { useCardPart } from "../../../../packages/shell/src/ui/Words.tsx";

const SHAPE = {
  uncommon: "M10 1L19 10L10 19L1 10Z",
  rare: "M10 0.6L12.7 6.8L19.4 7.4L14.3 11.8L15.9 18.4L10 14.9L4.1 18.4L5.7 11.8L0.6 7.4L7.3 6.8Z",
} as const;

export function Gem({ face }: { readonly face: CardFace }) {
  const m = marked(face.rarity);
  const tip = useCardPart(m === null ? { title: "", line: "" } : RARITY_WORDS[m]);
  // Under a finger the card is one press: the mark is on it, and its words are said where the card is read (phone/face.tsx).
  const phone = useForm() === "phone";
  if (m === null) return null;
  return (
    <span {...(phone ? {} : tip)} data-rarity-mark={m} role="img" aria-label={RARITY_WORDS[m].title} className="gem" style={phone ? { pointerEvents: "none" } : undefined}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d={SHAPE[m]} style={{ fill: `var(--rarity-${m})`, stroke: "var(--card)", strokeWidth: 1.6, strokeLinejoin: "round" }} />
      </svg>
    </span>
  );
}
