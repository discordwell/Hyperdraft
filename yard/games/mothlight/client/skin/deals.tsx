// Mothlight's deals as a player finds them (packages/shell/src/ui/Deals.tsx): a card each, larger than any in the deck,
// with its painting over the deal's words, and a round mark cut from the same painting. pictures/deal/<id>.webp is all a
// deal needs; one that has none yet shows its letters.

import type { CSSProperties, ComponentProps } from "react";
import type { DealDress } from "../../../../packages/shell/src/game.ts";
import { dealLetters } from "../../../../packages/shell/src/ui/Deals.tsx";
import { asText } from "../../../../packages/shell/src/theme/text.ts";

const LAMP = "255, 207, 120", MOON = "214, 236, 246", NIGHT = "7, 13, 34";

const PAINTED = Object.fromEntries(Object.entries(import.meta.glob<string>("../pictures/deal/*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1, -5), url]));
/** What of its painting a mark shows: `at`, the middle of the mark, in hundredths of the painting's width; `near`, how many times the mark's height the painting is. */
const CUT: Readonly<Record<string, { readonly at: number; readonly near: number }>> = {
  "stolen-light": { at: 37, near: 1.25 }, "the-long-night": { at: 51, near: 1.3 }, "two-moons": { at: 53, near: 1.06 }, "keep-it-lit": { at: 56, near: 1 },
};
const WHOLE = { at: 50, near: 1 };

/** The painting as a page's background. */
const pictureOf = (deal: string): string | null => (PAINTED[deal] === undefined ? null : `url("${PAINTED[deal]}")`);

const CREAM = "#f7f2df", INK = "#16213f";

function DealCard({ deal, held, won, phone }: ComponentProps<DealDress["Card"]>) {
  const picture = deal === null ? null : pictureOf(deal.id);
  const dark = deal === null;
  const box: CSSProperties = {
    display: "flex", flexDirection: "column", height: "100%", boxSizing: "border-box", overflow: "hidden", borderRadius: phone ? 12 : 18,
    border: `${phone ? 2.5 : 4}px solid ${held ? `rgb(${LAMP})` : dark ? `rgba(${MOON}, 0.4)` : "#c99a3f"}`, background: dark ? `rgba(${NIGHT}, 0.74)` : CREAM, color: dark ? "var(--paper)" : INK,
    boxShadow: held ? `0 0 30px rgba(${LAMP}, 0.55)` : "0 6px 18px rgba(0, 0, 0, 0.4)", transform: held && !phone ? "translateY(-8px)" : "none", transition: "transform 140ms, box-shadow 140ms",
  };
  return (
    <span style={box}>
      {picture !== null && <span aria-hidden="true" style={{ flex: phone ? "0 1 32%" : "0 1 42%", background: `${picture} center/cover`, borderBottom: `2px solid ${INK}` }} />}
      {/* The picture gives way to a long deal's words, and none of them is cut (filmed on a phone, 2026-12-23). */}
      <span style={{ flex: "1 0 auto", display: "grid", alignContent: "start", justifyItems: "center", gap: phone ? 3 : 10, padding: phone ? "5px 8px 0" : "18px 18px 0", textAlign: "center" }}>
        <span className="display" style={{ fontSize: asText(phone ? 17 : 27), lineHeight: 1.05 }}>
          {deal === null ? DEALS_DRESS.words.none.title : deal.name}
        </span>
        <span style={{ fontSize: asText(phone ? 13 : 18), lineHeight: phone ? 1.2 : 1.28, fontWeight: 500, textWrap: "balance" }}>{deal === null ? DEALS_DRESS.words.none.line : deal.face}</span>
        {won > 0 && <span className="display" style={{ fontSize: asText(phone ? 13 : 17), color: "#8a5f13" }}>{won === 1 ? "Won once" : `Won ${won} times`}</span>}
      </span>
    </span>
  );
}

/** Round, the deal's picture in it: in a ring of lamplight once won with, dimmed until tried, and closed until met. */
function DealMarkOf({ mark, size }: ComponentProps<DealDress["Mark"]>) {
  const { deal, won, tried, seen } = mark;
  const picture = seen ? pictureOf(deal.id) : null;
  const ring = Math.max(1.5, size / 16);
  // The painting is twice as wide as it is high: as high as the mark or a little higher, with the deal's own middle in its middle.
  const { at, near } = CUT[deal.id] ?? WHOLE, room = size - 2 * ring, high = room * near;
  return (
    <span style={{ position: "relative", display: "grid", placeItems: "center", width: size, height: size, flex: "none" }}>
      <span
        aria-hidden="true"
        className="display"
        style={{
          display: "grid", placeItems: "center", width: size, height: size, boxSizing: "border-box", borderRadius: "50%", fontSize: size * 0.42, lineHeight: 1, color: "var(--paper)",
          border: `${ring}px ${seen ? "solid" : "dashed"} ${won > 0 ? `rgb(${LAMP})` : `rgba(${MOON}, ${tried ? 0.75 : 0.45})`}`,
          background: picture === null ? `rgba(${NIGHT}, 0.8)` : `${picture} ${room / 2 - (at / 50) * high}px 50%/${2 * high}px ${high}px no-repeat`,
          ...(won > 0 ? { boxShadow: `0 0 ${size / 3}px rgba(${LAMP}, 0.6)` } : tried || !seen ? {} : { filter: "saturate(0.55) brightness(0.72)" }),
        }}
      >
        {!seen ? "?" : picture === null ? dealLetters(deal.name) : null}
      </span>
      {won > 1 && <span className="display" style={{ position: "absolute", right: -size * 0.12, bottom: -size * 0.1, minWidth: size * 0.42, height: size * 0.42, borderRadius: size, display: "grid", placeItems: "center", background: `rgb(${LAMP})`, color: INK, fontSize: size * 0.32, lineHeight: 1 }}>{won}</span>}
    </span>
  );
}

export const DEALS_DRESS: DealDress = {
  Card: DealCard,
  Mark: DealMarkOf,
  words: { wall: "Deals", none: { title: "No deal", line: "The crossing as it is." } },
};
