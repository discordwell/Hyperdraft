// The Beast's deals as he is handed them (packages/shell/src/ui/Deals.tsx; 2026-12-22): sponsors' contracts on paper, each
// with its sponsor's sticker, what it gives and what it takes in the signs the fight wears, and a line at the foot he
// signs in his chalk as the hand comes over it. All of it is drawn from the skin's inks. The whole rule is the deal's own
// (deals/<id>.ts), and pointing at the contract says it.

import type { CSSProperties, ComponentProps, ReactNode } from "react";
import { createContext, useContext } from "react";
import type { Deal, DealDress, DealMark, Send } from "../../../packages/shell/src/game.ts";
import { OneDeal, dealLetters } from "../../../packages/shell/src/ui/Deals.tsx";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { QUIET_IS } from "../deals/back-to-front-earmuffs.ts";
import { PLAYS } from "../deals/enormous-trousers.ts";
import { DEALS } from "../deals/index.ts";
import { TIMES } from "../deals/same-again-porridge.ts";
import { STORAGE } from "../mechanics/cage/tuning.ts";
import { SPARE, widthOf } from "./letters.ts";
import type { GlyphName, Shape } from "./shape.tsx";
import { PALETTE, useLarger } from "./skin.tsx";

/** The ink of everything he writes himself. */
const CHALK = PALETTE.pink;
/** The stickers' inks and the letters' on each, in the order the deals are listed: ten before one comes twice. */
const STICKERS: readonly (readonly [fill: string, text: string])[] = [
  [PALETTE.tile, PALETTE.ink],
  [PALETTE.green, PALETTE.paper],
  [PALETTE.door, PALETTE.paper],
  [PALETTE.nightLight, PALETTE.paper],
  [PALETTE.lemon, PALETTE.ink],
  [PALETTE.dusk, PALETTE.paper],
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

/** One side of a contract: its signs, a glyph by its name and anything else as it stands, and the one line that reads them. */
type Term = { readonly signs: readonly (GlyphName | { readonly say: string } | { readonly cards: "held" | "coming" | "stops" })[]; readonly line: string };

const say = (words: string | number): { readonly say: string } => ({ say: String(words) });
const TO = say("→");

/**
 * What each deal gives and what it takes. The coordinator, 2026-12-23: plain before the first press, in signs, with one line
 * of words at most each. The contract had printed the deal's whole rule, up to 35 words, and no sign.
 */
export const TERMS: Readonly<Record<string, { readonly gives: Term; readonly takes: Term }>> = {
  "a-cell-for-two": {
    gives: { signs: ["paired", TO, "push", say("0")], line: "A pair pushes only extra push." },
    takes: { signs: ["leftOver", TO, "push", say("×2")], line: "One left over pushes double." },
  },
  "back-to-front-earmuffs": {
    gives: { signs: ["loud", TO, "quiet"], line: "Loud cards are quiet." },
    takes: { signs: ["quiet", TO, "loud", say(QUIET_IS)], line: `Quiet cards are Loud ${QUIET_IS}.` },
  },
  "enormous-trousers": {
    gives: { signs: ["deck", TO, { cards: "held" }, { cards: "held" }, { cards: "held" }, { cards: "held" }], line: "Your whole deck is your hand." },
    takes: { signs: ["played", say(PLAYS)], line: `${PLAYS} a turn, and no card twice.` },
  },
  "shush-storage": {
    gives: { signs: ["asleep", say("="), "guest"], line: "Last fight's catch still counts." },
    takes: { signs: ["loud", say(STORAGE.loud), TO, "push", say(`+${STORAGE.push}`)], line: `Loud ${STORAGE.loud} wakes them to push.` },
  },
  "same-again-porridge": {
    gives: { signs: ["scare", "bars", "block", say(`×${TIMES}`)], line: "Your starting cards do double." },
    takes: { signs: [{ cards: "held" }, TO, "gone"], line: "Others are gone once played." },
  },
  "one-more-crisp": {
    gives: { signs: [{ cards: "held" }, { cards: "coming" }, { cards: "coming" }, { cards: "coming" }, { cards: "coming" }], line: "Play on as long as you dare." },
    takes: { signs: [{ cards: "stops" }, TO, "burst"], line: "Buffering bursts the cage." },
  },
};

/** A card among the signs: one he holds, one still to come, face down, or Buffering, its three dots on it. */
function CardSign(props: { readonly kind: "held" | "coming" | "stops"; readonly size: number }) {
  return (
    <svg viewBox="0 0 17 24" width={(props.size * 17) / 24} height={props.size} style={{ display: "block" }}>
      <rect x={1.5} y={2} width={14} height={20} rx={2} fill={props.kind === "coming" ? PALETTE.door : PALETTE.paper} stroke={PALETTE.ink} strokeWidth={1.8} />
      {props.kind === "stops" && [5, 8.5, 12].map((x) => <circle key={x} cx={x} cy={12} r={1.4} fill={PALETTE.ink} />)}
    </svg>
  );
}

const LONGEST = Math.max(...Object.values(TERMS).flatMap((t) => [t.gives.line, t.takes.line]).map((line) => widthOf(line, 1) * SPARE));
/**
 * His lines' size on a phone's paper, which has no room for a second row of one: the player's, as far as the longest of
 * them all stands in one row of it (`cqw`: the paper's inside). One that lies low has two rows, its sides beside each other.
 */
const ON_PHONE = `max(12px, min(${asText(12)}, 100cqw / ${LONGEST.toFixed(2)}))`;

/** A row of contracts on a desk, or one: `h` px tall, and taller where larger words stand in two rows. */
export const useContractH = (h: number): CSSProperties => (useLarger() ? { minHeight: h } : { height: h });

/** One side of the contract as it lies: what it gives on the paper, what it takes on the hazard yellow every cost in the fight wears. */
function TermRow(props: { readonly term: Term; readonly side: "gives" | "takes"; readonly phone: boolean }) {
  const { term, side, phone } = props, low = useContext(Low), larger = useLarger();
  const size = phone ? 17 : 28;
  const sign = (s: Term["signs"][number], i: number): ReactNode =>
    typeof s === "string" ? <Glyph key={i} name={s} size={size} /> : "say" in s ? <span key={i}>{s.say}</span> : <CardSign key={i} kind={s.cards} size={size} />;
  return (
    <span data-side={side} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: phone ? 2 : 5 }}>
      <span aria-hidden="true" className="display" style={{ display: "inline-flex", alignItems: "center", gap: phone ? 3 : 6, height: size + (phone ? 4 : 10), boxSizing: "border-box", padding: phone ? "0 7px" : "0 12px", borderRadius: size, border: `${phone ? 1.5 : 2}px solid ${PALETTE.ink}`, background: side === "takes" ? PALETTE.lemon : PALETTE.paper, fontSize: phone ? 14 : 22, lineHeight: 1, whiteSpace: "nowrap" }}>
        <span style={{ marginRight: phone ? 1 : 3 }}>{side === "gives" ? "+" : "−"}</span>
        {term.signs.map(sign)}
      </span>
      <span style={{ fontSize: low ? asText(12) : phone ? ON_PHONE : "var(--fs-md)", lineHeight: 1.2, ...(larger && (low || !phone) ? { whiteSpace: "normal", textWrap: "balance" } : { whiteSpace: "nowrap" }) }}>{term.line}</span>
    </span>
  );
}

/** How far each contract lies turned on the table, by its place; it is squared up as it is picked up. */
const TILT = [-1.4, 0.9, -0.5];
/** His name as he writes it, all in one go. */
const SIGNED = "M8 35C11 23 14 12 17 5C27 1 34 9 22 17C37 15 38 30 19 33C31 37 40 25 45 21C42 31 50 33 56 22C52 31 58 33 62 23C60 33 69 33 71 26C73 20 66 20 68 25C70 32 79 28 84 9C82 20 80 31 88 30C98 28 108 20 132 26";

/** Whether a contract lies low, along the foot of a phone's picture: its name and his line in one row, its two sides beside each other under them. */
const Low = createContext(false);

function Contract({ deal, held, won, phone }: ComponentProps<DealDress["Card"]>) {
  if (deal === null) return <NoContract held={held} phone={phone} />;
  const low = useContext(Low);
  // The longest two lines stand beside each other on the narrowest phone, 712 by 300, with these sides.
  const pad = low ? "9px 6px" : phone ? 9 : 16;
  const terms = TERMS[deal.id];
  const line = (
    <span aria-hidden="true" style={{ position: "relative", display: "block", ...(low ? { flex: 1, minWidth: 70 } : {}), height: phone ? 26 : 42, borderBottom: `var(--stroke-hair) solid ${PALETTE.steelDark}` }}>
      <span className="display" style={{ position: "absolute", left: 0, bottom: 2, fontSize: phone ? 13 : 18, lineHeight: 1, color: PALETTE.steelDark }}>
        ×
      </span>
      <svg viewBox="0 0 140 40" preserveAspectRatio="xMinYMax meet" style={{ position: "absolute", left: phone ? 14 : 22, bottom: phone ? -4 : -7, height: "116%", overflow: "visible" }}>
        <path d={SIGNED} pathLength={1} fill="none" stroke={CHALK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1.2" strokeDashoffset={held ? 0 : 1.1} style={{ transition: held ? "stroke-dashoffset 420ms ease-out 60ms" : "none" }} />
      </svg>
    </span>
  );
  return (
    <span
      style={{
        display: "flex",
        flexDirection: "column",
        gap: phone ? 5 : 10,
        height: "100%",
        boxSizing: "border-box",
        padding: pad,
        ...(phone ? { containerType: "inline-size" } : {}),
        background: PALETTE.paper,
        color: PALETTE.ink,
        border: `var(--stroke-hair) solid ${PALETTE.ink}`,
        boxShadow: held ? `0 14px 0 -4px ${PALETTE.glass}` : `3px 4px 0 ${PALETTE.glass}`,
        transform: held ? "translateY(-8px)" : `rotate(${TILT[placeOf(deal) % TILT.length]}deg)`,
        transition: "transform 140ms, box-shadow 140ms",
      }}
    >
      <span style={{ display: "flex", alignItems: "center", gap: phone ? 7 : 12 }}>
        <Sticker mark={{ deal, won, tried: true, seen: true }} size={phone ? 32 : 52} />
        <span className="display" style={{ fontSize: low ? 18 : phone ? asText(18) : "var(--fs-lg)", lineHeight: 1.1, minWidth: 0 }}>
          {deal.name}
        </span>
        {low && line}
      </span>
      <span style={{ flex: 1, display: "flex", ...(low ? { justifyContent: "space-between", alignItems: "center", gap: 6 } : { flexDirection: "column", justifyContent: "center", gap: phone ? 6 : 14 }) }}>
        {terms === undefined ? <span style={{ fontSize: phone ? asText(12.5) : "var(--fs-md)", lineHeight: 1.3 }}>{deal.face}</span> : (["gives", "takes"] as const).map((side) => <TermRow key={side} term={terms[side]} side={side} phone={phone} />)}
      </span>
      {!low && line}
    </span>
  );
}

/** It slides in from the right of the picture and comes to lie there, once, a moment after the page. */
const HANDED = "@keyframes beast-handed { from { transform: translateX(240%) rotate(9deg); } }";

/**
 * The contract that a run lost in Act 3 brought him (the coordinator, 2026-12-23: it lies beside the way to the next run
 * with none, which stays first and waits for nothing), over the lost ending's picture.
 */
export function HandedContract(props: { readonly deal: Deal; readonly low: boolean; readonly send: Send<Shape>; readonly style: CSSProperties }) {
  return (
    <Low.Provider value={props.low}>
      <style>{HANDED}</style>
      <OneDeal deal={props.deal} send={props.send} style={{ position: "absolute", ...(useLarger() ? { display: "grid" } : {}), ...props.style, animation: "beast-handed 420ms cubic-bezier(.2,.8,.3,1) 450ms backwards" }} />
    </Low.Provider>
  );
}

/** The way on with no sponsor: the bare table where a contract would lie. */
function NoContract(props: { readonly held: boolean; readonly phone: boolean }) {
  const { title } = DEALS_DRESS.words.none;
  return (
    <span style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: 8, height: "100%", boxSizing: "border-box", padding: props.phone ? 8 : 14, border: `var(--stroke) ${props.held ? "solid" : "dashed"} ${props.held ? "var(--focus)" : PALETTE.sage}`, background: "color-mix(in srgb, var(--ground) 78%, transparent)", color: PALETTE.paper }}>
      <span className="display" style={{ fontSize: props.phone ? asText(18) : "var(--fs-lg)" }}>
        {title}
      </span>
    </span>
  );
}

export const DEALS_DRESS: DealDress = { Card: Contract, Mark: Sticker, rule: (deal) => deal.face, words: { wall: "Sponsors", none: { title: "No deal", line: "" } } };
