// Delve's deals as Wren finds them (packages/shell/src/ui/Deals.tsx; 2026-12-22): wagers the King Under has scratched in a
// slab of stone, his crown under his words, and beside it a hollow where her pick strikes as the hand comes over it.
// All of it is drawn in blocks from the skin's inks. A wager's words are its deal's own (deals/<id>.ts).

import type { CSSProperties, ComponentProps } from "react";
import type { DealDress, DealMark } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { dealLetters } from "../../../packages/shell/src/ui/Deals.tsx";
import { Named, namedIn } from "./named.tsx";
import { useSignPx } from "./sign-px.ts";
import { INK, tone } from "./skin.tsx";

/** A drawing cut in stone, a character a block. */
const CROWN = ["#....#....#", "##..###..##", "###.###.###", "###########", "###########", ".#########."];
const STRUCK = ["##.....##", "###...###", ".###.###.", "..#####..", "...###...", "..#####..", ".###.###.", "###...###", "##.....##"];

function Cut(props: { readonly rows: readonly string[]; readonly ink: string; readonly size: number; readonly style?: CSSProperties }) {
  const w = props.rows[0]!.length;
  return (
    <svg viewBox={`0 0 ${w} ${props.rows.length}`} width={props.size} height={(props.size * props.rows.length) / w} shapeRendering="crispEdges" style={{ display: "block", ...props.style }}>
      {props.rows.flatMap((r, y) => [...r].map((c, x) => (c === "#" ? <rect key={`${x},${y}`} x={x} y={y} width={1} height={1} fill={props.ink} /> : null)))}
    </svg>
  );
}

/** A box with its corners taken out by one block of `s` px. */
const blocky = (s: number): string => `polygon(${s}px 0, calc(100% - ${s}px) 0, calc(100% - ${s}px) ${s}px, 100% ${s}px, 100% calc(100% - ${s}px), calc(100% - ${s}px) calc(100% - ${s}px), calc(100% - ${s}px) 100%, ${s}px 100%, ${s}px calc(100% - ${s}px), 0 calc(100% - ${s}px), 0 ${s}px, ${s}px ${s}px)`;

/** Words cut in stone: dark in the cut, the light caught on its lower edge. */
const CUT = (ink: string): CSSProperties => ({ color: INK.coal, textShadow: `0 1px 0 ${tone(ink, 4)}` });

/** A wager's stone chip: gold with how often once she has won with it, whole stone once tried, dark rock with its letters chalked on until then, and nameless when not yet met. */
function Chip(props: { readonly mark: DealMark; readonly size: number }) {
  // On a desk its letters are read at the least size the page's words are (table.tsx `READ`), the belt's small one too.
  const { mark } = props, desk = useForm() === "desk", size = desk ? Math.max(props.size, mark.won > 0 ? 38 : 30) : props.size;
  const s = Math.max(2, Math.round(size / 11)), px = useSignPx()(Math.max(size * (mark.won > 0 ? 0.34 : 0.42), desk ? 15.5 : 0));
  const ink = !mark.seen ? INK.basalt : mark.won > 0 ? INK.gold : mark.tried ? INK.stone : INK.peat;
  return (
    <span aria-hidden="true" className="display" style={{ display: "grid", placeItems: "center", flex: "none", width: size, height: size, clipPath: blocky(s), background: ink, boxShadow: `inset 0 ${s}px 0 ${tone(ink, 3)}, inset 0 -${s}px 0 ${tone(ink, -4)}`, fontSize: px, lineHeight: 1, letterSpacing: 0, ...(mark.won > 0 || mark.tried ? CUT(ink) : { color: mark.seen ? INK.paper : INK.mist }) }}>
      {!mark.seen ? "?" : mark.won > 0 ? (
        <span style={{ display: "grid", justifyItems: "center", gap: 1 }}>
          <span>{dealLetters(mark.deal.name)}</span>
          <span>×{mark.won}</span>
        </span>
      ) : (
        dealLetters(mark.deal.name)
      )}
    </span>
  );
}

/** The place in the slab her pick strikes as the hand comes over it. */
const HOLLOW = 52;

function Wager({ deal, held, won, phone }: ComponentProps<DealDress["Card"]>) {
  if (deal === null) return <NoWager held={held} phone={phone} />;
  const s = phone ? 5 : 8;
  const ink = held ? tone(INK.stone, 2) : INK.stone;
  const cut = (on: boolean): CSSProperties => ({ display: "grid", placeItems: "center", width: HOLLOW, height: HOLLOW, flex: "none", ...(on ? { background: tone(INK.stone, -6), boxShadow: `inset 0 ${s / 2}px 0 ${tone(INK.stone, -9)}` } : {}) });
  return (
    <span
      style={{
        display: "flex",
        flexDirection: "column",
        gap: phone ? 5 : 12,
        height: "100%",
        boxSizing: "border-box",
        padding: phone ? "11px 11px 12px" : "22px 20px 22px",
        clipPath: blocky(s),
        background: ink,
        boxShadow: `inset 0 ${s}px 0 ${tone(INK.stone, 5)}, inset 0 -${s}px 0 ${tone(INK.stone, -4)}, inset -${s}px 0 0 ${tone(INK.stone, -2)}`,
        transform: held ? "translateY(-6px)" : "none",
        transition: "transform 100ms steps(3)",
        ...CUT(INK.stone),
      }}
    >
      <span className="display" style={{ display: "flex", gap: 6, fontSize: phone ? asText(14) : "var(--fs-lg)", lineHeight: 1.12 }}>
        <span style={{ flex: 1, textWrap: "balance" }}>{deal.name}</span>
        {/* A phone's slab has no hand over it to strike for: his crown stands by the name, and the words have the height. */}
        {phone && won > 0 && <span>×{won}</span>}
        {phone && (
          <span aria-hidden="true">
            <Cut rows={CROWN} ink={INK.coal} size={22} />
          </span>
        )}
      </span>
      <span style={{ flex: 1, fontSize: phone ? asText(12.5) : "var(--fs-md)", lineHeight: phone ? 1.28 : 1.4 }}>
        <Named text={deal.face} story />
      </span>
      {!phone && (
        <span aria-hidden="true" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={cut(false)}>
            <Cut rows={CROWN} ink={INK.coal} size={HOLLOW * 0.86} />
          </span>
          {won > 0 && (
            <span className="display" style={{ fontSize: "var(--fs-lg)" }}>
              Won ×{won}
            </span>
          )}
          <span style={cut(true)}>
            <Cut rows={STRUCK} ink={INK.gold} size={HOLLOW * 0.66} style={{ clipPath: held ? "inset(0 0 0 0)" : "inset(0 0 100% 0)", transition: held ? "clip-path 220ms steps(5)" : "none" }} />
          </span>
        </span>
      )}
    </span>
  );
}

/** The way on with no wager: the hollow in the rock where a slab would stand. */
function NoWager(props: { readonly held: boolean; readonly phone: boolean }) {
  const s = props.phone ? 5 : 8;
  const { title, line } = DEALS_DRESS.words.none;
  return (
    <span style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: 8, height: "100%", boxSizing: "border-box", padding: props.phone ? 9 : 16, clipPath: blocky(s), background: props.held ? INK.oak : INK.peat, boxShadow: `inset 0 ${s}px 0 ${tone(INK.peat, -5)}`, color: INK.paper }}>
      <span className="display" style={{ fontSize: props.phone ? asText(14) : "var(--fs-lg)" }}>
        {title}
      </span>
      <span style={{ fontSize: props.phone ? asText(12.5) : "var(--fs-md)", lineHeight: 1.3 }}>{line}</span>
    </span>
  );
}

// Regression (every sign held by a finger, 2026-12-23): a wager's words name cards ("Brace"), which a mouse read by pointing at
// the name; a finger held there got the wager's own words, and nothing of the card.
export const DEALS_DRESS: DealDress = { Card: Wager, Mark: Chip, shows: (deal) => namedIn(deal.face).extra, words: { wall: "Wagers", none: { title: "No deal", line: "Defend the house with no wager." }, closed: "Win on Hard and your next run can take a wager." } };
