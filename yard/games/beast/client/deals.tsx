// The Beast's deals as he is handed them (packages/shell/src/ui/Deals.tsx; 2026-12-22): sponsors' contracts on paper, each
// with its sponsor's sticker, and a line at the foot he signs in his chalk as the hand comes over it. All of it is drawn
// from the skin's inks. A contract's words are its deal's own (deals/<id>.ts).

import type { CSSProperties, ComponentProps } from "react";
import type { Deal, DealDress, DealMark } from "../../../packages/shell/src/game.ts";
import { dealLetters } from "../../../packages/shell/src/ui/Deals.tsx";
import { DEALS } from "../deals/index.ts";
import { PALETTE } from "./skin.tsx";

/** The ink of everything he writes himself. */
const CHALK = PALETTE.pink;
/** The stickers' inks and the letters' on each, in the order the deals are listed: ten before one comes twice. */
const STICKERS: readonly (readonly [fill: string, text: string])[] = [
  [PALETTE.door, PALETTE.paper],
  [PALETTE.lemon, PALETTE.ink],
  [PALETTE.green, PALETTE.paper],
  [PALETTE.dusk, PALETTE.paper],
  [PALETTE.tile, PALETTE.ink],
  [PALETTE.nightLight, PALETTE.paper],
  [PALETTE.lilac, PALETTE.ink],
  [PALETTE.teal, PALETTE.paper],
  [PALETTE.cream, PALETTE.ink],
  [PALETTE.plum, PALETTE.paper],
];
const placeOf = (deal: Deal): number => Math.max(0, Object.keys(DEALS).indexOf(deal.id));
const inkOf = (deal: Deal): (typeof STICKERS)[number] => STICKERS[placeOf(deal) % STICKERS.length]!;

/** A sponsor's sticker: a badge with a notched edge, his chalk ring and the count on one he has won with; an outline until it is tried. */
export function Sticker(props: { readonly mark: DealMark; readonly size: number }) {
  const { mark, size } = props;
  const [fill, text] = inkOf(mark.deal);
  const inked = mark.tried || mark.won > 0;
  const edge = Array.from({ length: 24 }, (_, i) => {
    const [a, r] = [(i / 24) * 2 * Math.PI, i % 2 === 0 ? 19 : 16.6];
    return `${(20 + r * Math.sin(a)).toFixed(2)},${(20 - r * Math.cos(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <span aria-hidden="true" style={{ position: "relative", display: "inline-block", width: size, height: size, flex: "none" }}>
      <svg viewBox="0 0 40 40" width={size} height={size} style={{ display: "block", overflow: "visible" }}>
        {mark.seen ? (
          <polygon points={edge} fill={inked ? fill : PALETTE.paper} stroke={mark.won > 0 ? CHALK : inked ? PALETTE.paper : fill} strokeWidth={mark.won > 0 ? 3 : 2} strokeLinejoin="round" />
        ) : (
          <circle cx={20} cy={20} r={17} fill="none" stroke={PALETTE.sage} strokeWidth={2} strokeDasharray="5 4.7" />
        )}
        <text x={20} y={26.5} textAnchor="middle" fontSize={18} className="display" fill={mark.seen ? (inked ? text : PALETTE.ink) : PALETTE.sage}>
          {mark.seen ? dealLetters(mark.deal.name) : "?"}
        </text>
      </svg>
      {mark.won > 0 && <Won n={mark.won} size={size * 0.46} style={{ position: "absolute", right: -size * 0.12, bottom: -size * 0.12 }} />}
    </span>
  );
}

/** How many times he has won with it, in his chalk. */
function Won(props: { readonly n: number; readonly size: number; readonly style?: CSSProperties }) {
  return (
    <span className="display" style={{ display: "grid", placeItems: "center", minWidth: props.size, height: props.size, boxSizing: "border-box", padding: "0 3px", borderRadius: props.size, background: CHALK, color: PALETTE.paper, fontSize: props.size * 0.7, lineHeight: 1, ...props.style }}>
      {props.n}
    </span>
  );
}

/** How far each contract lies turned on the table, by its place; it is squared up as it is picked up. */
const TILT = [-1.4, 0.9, -0.5];
/** His name as he writes it, all in one go. */
const SIGNED = "M8 35C11 23 14 12 17 5C27 1 34 9 22 17C37 15 38 30 19 33C31 37 40 25 45 21C42 31 50 33 56 22C52 31 58 33 62 23C60 33 69 33 71 26C73 20 66 20 68 25C70 32 79 28 84 9C82 20 80 31 88 30C98 28 108 20 132 26";

function Contract({ deal, held, won, phone }: ComponentProps<DealDress["Card"]>) {
  if (deal === null) return <NoContract held={held} phone={phone} />;
  const pad = phone ? 9 : 16;
  return (
    <span
      style={{
        display: "flex",
        flexDirection: "column",
        gap: phone ? 5 : 10,
        height: "100%",
        boxSizing: "border-box",
        padding: pad,
        background: PALETTE.paper,
        color: PALETTE.ink,
        border: `var(--stroke-hair) solid ${PALETTE.ink}`,
        boxShadow: held ? `0 14px 0 -4px ${PALETTE.caption}` : `3px 4px 0 ${PALETTE.caption}`,
        transform: held ? "translateY(-8px)" : `rotate(${TILT[placeOf(deal) % TILT.length]}deg)`,
        transition: "transform 140ms, box-shadow 140ms",
      }}
    >
      <span style={{ display: "flex", alignItems: "center", gap: phone ? 7 : 12 }}>
        <Sticker mark={{ deal, won, tried: true, seen: true }} size={phone ? 32 : 52} />
        <span className="display" style={{ fontSize: phone ? 14 : "var(--fs-lg)", lineHeight: 1.1, minWidth: 0, textWrap: "balance" }}>
          {deal.name}
        </span>
      </span>
      <span style={{ flex: 1, fontSize: phone ? 12.5 : "var(--fs-md)", lineHeight: phone ? 1.28 : 1.4 }}>{deal.face}</span>
      <span aria-hidden="true" style={{ position: "relative", display: "block", height: phone ? 26 : 42, borderBottom: `var(--stroke-hair) solid ${PALETTE.steelDark}` }}>
        <span className="display" style={{ position: "absolute", left: 0, bottom: 2, fontSize: phone ? 13 : 18, lineHeight: 1, color: PALETTE.steelDark }}>
          ×
        </span>
        <svg viewBox="0 0 140 40" preserveAspectRatio="xMinYMax meet" style={{ position: "absolute", left: phone ? 14 : 22, bottom: phone ? -4 : -7, height: "116%", overflow: "visible" }}>
          <path d={SIGNED} pathLength={1} fill="none" stroke={CHALK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1.2" strokeDashoffset={held ? 0 : 1.1} style={{ transition: held ? "stroke-dashoffset 420ms ease-out 60ms" : "none" }} />
        </svg>
      </span>
    </span>
  );
}

/** The way on with no sponsor: the bare table where a contract would lie. */
function NoContract(props: { readonly held: boolean; readonly phone: boolean }) {
  const { title, line } = DEALS_DRESS.words.none;
  return (
    <span style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: 8, height: "100%", boxSizing: "border-box", padding: props.phone ? 8 : 14, border: `var(--stroke) ${props.held ? "solid" : "dashed"} ${props.held ? "var(--focus)" : PALETTE.sage}`, color: PALETTE.paper }}>
      <span className="display" style={{ fontSize: props.phone ? 14 : "var(--fs-lg)" }}>
        {title}
      </span>
      <span style={{ fontSize: props.phone ? 12.5 : "var(--fs-md)", lineHeight: 1.3 }}>{line}</span>
    </span>
  );
}

export const DEALS_DRESS: DealDress = { Card: Contract, Mark: Sticker, words: { wall: "Sponsors", none: { title: "No deal", line: "Film it with no sponsor." } } };
