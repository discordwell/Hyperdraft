// A card's words as its face draws them (packages/shell ui/card/Card.tsx): what it does played and what it does laid,
// each a paragraph with its name running in before it in the cut letters, and a fine line between the two. The game's
// own words are heavier than the rest, and pointed at or held they say what they mean.

import type { CardSlots } from "../../../packages/shell/src/game.ts";
import { CUT_WIDE, FAMILY, WORDS_HEAVY, WORDS_WIDE } from "./letters.ts";
import { NARROW, cardSides } from "./sides.ts";

/** A name's letters are narrow, so on a face read at arm's length it stands larger than the shell's own largest. A smaller face's height is its words'. */
const NAME_FROM = [20] as const;

export const CARD_WORDS: Pick<CardSlots, "sides" | "nameFrom"> = { sides: cardSides, nameFrom: (w) => (w <= NARROW ? [] : NAME_FROM) };

/** The card's own rules, in the skin's stylesheet (skin.tsx): art/faces.ts measures a face's words under them, on a page of the game. */
export const CARD_CSS = `
[data-card-name] { font-stretch: ${CUT_WIDE.name}; }
.card-text { font-weight: ${WORDS_HEAVY.plain}; }
.card { container-type: inline-size; }
@container (max-width: ${NARROW}px) { .card-text { font-stretch: ${WORDS_WIDE.card}; } }
.card-text > div { text-align: left; text-wrap: pretty; }
[data-side] + [data-side] { margin-top: .25em; padding-top: .25em; border-top: 1.5px solid var(--game-ink-plum-light); }
[data-side-name] { font-family: ${FAMILY.cut}; font-weight: 800; font-stretch: ${CUT_WIDE.most}; text-transform: uppercase; letter-spacing: .02em; word-spacing: .08em; margin-right: .3em; }
/* The game's own words: heavier, and underlined under the pointer, for they say what they mean. */
:root .kw { font-variant-caps: normal; letter-spacing: normal; font-weight: ${WORDS_HEAVY.own}; }
:root [data-side-name] .kw { font-weight: inherit; letter-spacing: inherit; }
:root .kw:not(.kw-link, .kw-in) { border-bottom: none; }
@media (hover: hover) { :root .kw:not(.kw-link, .kw-in, .kw-chip):hover { text-decoration: underline; text-decoration-thickness: .09em; text-underline-offset: .16em; } }
/* What an upgrade changes in the words is lemon and heavier, with no ground of its own: the letters stand too close for one. */
.card-text .card-new { font-weight: ${WORDS_HEAVY.fresh}; color: var(--game-ink-lemon); background: none; box-shadow: none; }
`;
