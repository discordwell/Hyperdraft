// A card with its picture (skin/stills.ts draws it): the shell's card, asking for the picture as it is first shown and
// drawn again when it is there. Most are drawn before their card is shown (cards-next.ts). One that is late stands on its
// ground with its sign large on it until it comes, and then the picture fades in over them, the words laid out round it
// from the first; a card wears its sign alone only where the page draws no 3D.

import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { svgUrl } from "../../../packages/shell/src/art/seed.ts";
import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import { ART_STEPS, GLYPH_WINDOW, NARROW_UNDER, Card as Plain, windowHeight } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { pictureGround } from "./art.tsx";
import { glyphs } from "./glyphs.tsx";
import type { Sizes } from "./reads.ts";
import { readTogether } from "./reads.ts";
import type { GlyphName } from "./shape.tsx";
import { saidBy } from "./skin.tsx";
import { keyOf } from "./skin/acts.ts";
import { PALETTE } from "./skin/palette.ts";
import { drawnPicture, pictureComes, pictureOf } from "./skin/pictures.ts";
import { BY_FOOT, BY_TOP } from "./skin/shots.ts";
import { shots } from "./skin/site.tsx";

/** The name of a card's picture in the art table once it is drawn, for a face; null until then. */
export const cardPicture = (card: string): string | null => (drawnPicture(pictureOf(card)) === null ? null : pictureOf(card));

/**
 * The first of the window's steps (Card.tsx `ART_STEPS`) that is lower than a sign's own least on a card `w` by `h`, by
 * its name in the card's style. From it on the window is its top line alone, as on a card whose words leave it nothing.
 * Regression (the hand at 1280 by 720, 2026-12-22): sixteen cards with many words, Cage Match and Double Dare among them,
 * showed 13 px of his chin. The shell keeps the window's height, since the words are fitted against it.
 */
export function bareFrom(w: number, h: number): string {
  const pad = w < NARROW_UNDER ? 5 : 7;
  return BARE + ART_STEPS.findIndex((_, k) => windowHeight(w - 2 * pad, h, pad, k) < GLYPH_WINDOW);
}
const BARE = "--bare-";
function bareCss(): string {
  const at = ART_STEPS.flatMap((_, from) => ART_STEPS.flatMap((_, k) => (k < from ? [] : [`.card[style*="${BARE}${from}"] .card-window:has(> img[data-art^="act/"]):has(~ .card-text[data-fit-art="${k}"])`])));
  return ` ${at.join(", ")} { clip-path: inset(0 0 calc(100% - var(--stroke-hair)) 0); } ${at.map((x) => `${x} > *`).join(", ")} { visibility: hidden; }`;
}

/** The end of its picture a low window shows, where that is not the middle (skin/shots.ts). */
const endOf = (cards: readonly string[], at: string): string => ` ${cards.map((card) => `.card-window > img[data-art="${pictureOf(card)}"]`).join(", ")} { object-position: 50% ${at}; }`;

// The window's one row is as tall as the window, so a low one (a card with many words) shows the picture's middle,
// where his face is, and not its top. Regression (seen on the pages, 2026-12-22): it showed the top of his head.
export const CSS = '.card-window:has(> img[data-art^="act/"]) { grid-template-rows: 100%; } .card-window > img[data-art^="act/"] { object-position: 50% 38%; }' + endOf(BY_TOP, "0%") + endOf(BY_FOOT, "100%") + bareCss();
if (typeof document !== "undefined") document.head.appendChild(Object.assign(document.createElement("style"), { id: "beast-pictured", textContent: CSS }));

/**
 * A card's picture by its name in the art table, asked for as it is first shown; null for no card, and where none comes.
 * Regression (a first-time player, 2026-12-22, shots 0060 and 0064): it was null until the picture was there, so the
 * card was laid out for its sign and its words moved as the picture came.
 */
export function useCardPicture(card: string | null): string | null {
  useStill(shots, card === null ? null : keyOf(card));
  return card !== null && pictureComes(card) ? pictureOf(card) : null;
}

/**
 * What a picture that comes late fades in over, in ms (2026-12-23, as asked: "the ground with its sign, 120 ms in, the
 * card's height never moves"), and the names in a card's style that say it is waited for and that it has come late.
 */
const FADES = 120, WAITS = "--picture-waits", CAME = "--picture-came", UNDER = "--picture-under";
/** The ground of a card's picture as the window's own background, cut as the picture is, and the card's sign large on it. */
const under = (card: string, glyph: string | null): string => {
  const sign = glyph === null ? "" : `url("${svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" color="${PALETTE.ink}">${glyphs[glyph as GlyphName].svg}</svg>`)}") 50% 50% / auto 72% no-repeat, `;
  return `${sign}url("${svgUrl(pictureGround(keyOf(card))({ w: 240, h: 120 }))}") 50% 38% / cover`;
};
const LATE_CSS = `.card[style*="${UNDER}"] .card-window { background: var(${UNDER}); } .card[style*="${WAITS}"] .card-window > img[data-art^="act/"] { visibility: hidden; } .card[style*="${CAME}"] .card-window > img[data-art^="act/"] { animation: picture-in ${FADES}ms ease-out; } @keyframes picture-in { from { opacity: 0; } }`;
if (typeof document !== "undefined") document.head.appendChild(Object.assign(document.createElement("style"), { id: "beast-picture-late", textContent: LATE_CSS }));

/**
 * What a card's style says while its picture is late: nothing for one that was there as the card was first drawn, and nothing
 * once it has faded in. Regression (filmed, 2026-12-24): the style stayed, and with it the sign under the picture; the hand
 * that flies away as a turn ends is a copy of the hand, in which the fade began again, so the signs were seen once more.
 */
function useLate(card: string | null, glyph: string | null): CSSProperties {
  const waits = useStill(shots, card === null ? null : keyOf(card)) === "waiting", seen = useRef<{ readonly card: string | null; readonly late: boolean } | null>(null), [faded, setFaded] = useState<string | null>(null);
  if (seen.current?.card !== card) seen.current = { card, late: waits };
  const came = seen.current!.late && !waits;
  useEffect(() => {
    if (!came) return;
    const over = setTimeout(() => setFaded(card), FADES);
    return () => clearTimeout(over);
  }, [card, came]);
  return card === null || !seen.current!.late || faded === card ? {} : ({ [UNDER]: under(card, glyph), [waits ? WAITS : CAME]: 1 } as CSSProperties);
}

/**
 * The sign of a card whose picture is still to come, on that picture's ground in the window `w` by `h` of a face too small
 * for a whole card (a phone's hand, a strip, a tray's row): nothing once the picture is there. Regression (filmed,
 * 2026-12-24): there the ground stood bare for as long as seven seconds.
 */
export function SignUntil(props: { readonly card: string | null; readonly glyph: string | null; readonly w: number; readonly h: number }) {
  const { card, glyph, w, h } = props;
  const waits = useStill(shots, card === null ? null : keyOf(card)) === "waiting";
  if (!waits || glyph === null) return null;
  return (
    <span aria-hidden="true" data-picture-sign={glyph} style={{ position: "absolute", left: 0, top: 0, width: w, height: h, display: "grid", placeItems: "center", color: PALETTE.ink, pointerEvents: "none" }}>
      <Glyph name={glyph} size={Math.round(0.72 * Math.min(w, h))} />
    </span>
  );
}

const Row = createContext<readonly CardFace[]>([]);
/**
 * Cards that stand in one row or list. For a player who has the text larger than normal all of them are read at one size, as
 * large as the wordiest one there has room for (reads.ts `readTogether`). A hand is read so through a turn (fight.tsx).
 */
export const Together = (props: { readonly cards: readonly (CardFace | null)[]; readonly children: ReactNode }) => <Row.Provider value={props.cards.filter((f) => f !== null)}>{props.children}</Row.Provider>;

/** What `cards` are read at on faces `w` by `h` where the player has the text larger than normal; null at the normal size, and for no cards. */
function useTogether(cards: readonly CardFace[], w: number, h: number): Sizes | null {
  const larger = useTextFactor();
  return larger <= 1 || cards.length === 0 ? null : readTogether(cards.map(saidBy), w, h, larger);
}
/** The same for something that stands in the row and is no card (trays.tsx `TrophyFace`). */
export const useRowSizes = (w: number, h: number): Sizes | null => useTogether(useContext(Row), w, h);

/** `among`: the cards it is read with at one size, where they are others than its row's (`Together`): itself alone for one held up to be read. */
export function Card({ among, ...props }: ComponentProps<typeof Plain> & { readonly among?: readonly CardFace[] }) {
  const { face, w, h } = props, card = props.faceDown === true ? null : (face.id ?? null), row = useContext(Row);
  const art = useCardPicture(card), late = useLate(card, face.glyph), sizes = useTogether(among ?? row, w, h);
  return <Plain {...props} {...(sizes === null ? {} : { reads: { ...props.reads, ...sizes } })} face={{ ...face, art }} style={{ ...props.style, ...late, [bareFrom(w, h)]: 1 } as CSSProperties} />;
}
