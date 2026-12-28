// The "+" of an upgraded card. The owner, 2026-12-24, for every game: "cards should show if they have an upgrade or not.
// Little + next to the card title!" An exact wish: it stands right behind the name wherever a card or its name stands, and
// no other mark (the four bolts at a ticket's corners) takes its place. In the lemon that all an upgrade changed is written in.

import type { CSSProperties } from "react";

const LEMON = "var(--game-ink-lemon)";

/** Behind a name: it goes to the next line only with the word before it, and no smaller than `least` px where the name is set small. */
export const Plus = (props: { readonly least: number; readonly style?: CSSProperties }) => (
  <span data-plus="true" style={{ color: LEMON, fontSize: `max(1.12em, ${props.least}px)`, lineHeight: 0, whiteSpace: "nowrap", ...props.style }}>
    {"\u2060+"}
  </span>
);

/** On a card's small picture over its carriage, where no name stands. */
export const PlusAlone = (props: { readonly h: number; /** How much of the card's right edge something else lies on, px: it stands beside that. */ readonly covered?: number }) => (
  <span data-plus="true" aria-hidden="true" className="display" style={{ position: "absolute", right: 3 + (props.covered ?? 0), top: "50%", translate: "0 -50%", fontSize: Math.max(17, Math.round(props.h * 0.56)), lineHeight: 0.8, color: LEMON, WebkitTextStroke: ".26em var(--game-ink-plum-deep)", paintOrder: "stroke fill", strokeLinejoin: "round", pointerEvents: "none" }}>
    +
  </span>
);
