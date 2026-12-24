// Everybody back in: the last picture of a won run (the coordinator, 2026-12-23). His cell on day one, with one mark on
// its wall, in the middle of his block, and round it each cell this run shut, with the very things it shut in there, as
// the fights drew them (the shell's cinema/still.ts), and the days on its lintel in his chalk. It is the run's own block
// (screens.json "Death and victory"), so a won ending pins no card of it over the picture. Where everything stands, and
// how it is drawn: skin/back_in.ts. As the page comes, it is dark round his own cell, and lights up cell by cell (lights-up.tsx).

import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import type { Game } from "../../../packages/core/src/index.ts";
import type { Size } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { RISEN, foeId } from "../content/act3/index.ts";
import { art, dayOneCell, look, PLATE } from "./art.tsx";
import { LOCKED_UP, cellTip } from "./grid.tsx";
import type { Lit } from "./lights-up.tsx";
import { LAMP, LAMPS_CSS, Stroke, chalked, darkOver, lightIn } from "./lights-up.tsx";
import { blockRows } from "./phone/views.tsx";
import { listedWords } from "./phone/parts.tsx";
import type { BlockCell } from "./shape.tsx";
import { ART, VALUE } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";
import type { Seat } from "./skin/back_in.ts";
import { HIS, blockWall, cellBars, cellBehind, crowdIn, hisFrame, lampLight, room, seats, spareCell } from "./skin/back_in.ts";
import { stills } from "./skin/site.tsx";

/** Who the ending has somewhere else by then: the Doorman, holding the Beast's own door, and SCP-3125, in its room. */
const ELSEWHERE: ReadonlySet<string> = new Set([foeId("gate_one"), ...Object.values(RISEN), foeId("scp_3125")]);

/** The cells of a block with somebody in them on day one, each with its place in the block and its things. */
export const whoIsIn = (block: readonly BlockCell[]): readonly { readonly i: number; readonly cell: BlockCell; readonly things: readonly string[] }[] =>
  block.map((cell, i) => ({ i, cell, things: cell.kinds.filter((k) => !ELSEWHERE.has(k)) })).filter((c) => c.things.length > 0);

/** Asks for the pictures of everything in a block, so that they are drawn before its page is reached; draws again as each comes. */
export const useCaughtPictures = (block: readonly BlockCell[]): void => usePicturesOf(whoIsIn(block).flatMap((c) => c.things));

/** The same of these things, by content id. */
export function usePicturesOf(things: readonly string[]): void {
  const [, told] = useReducer((k: number) => k + 1, 0);
  const figures = [...new Set(things.map(look.figureArt))].sort().join(" ");
  useEffect(() => {
    const stops = figures === "" ? [] : figures.split(" ").map((f) => stills.ask(f, told));
    return () => stops.forEach((stop) => stop());
  }, [figures]);
}

/** A thing's picture: the 3D figure its fight draws; where the page draws no 3D, its painting or its drawing; null until it is here. */
function pictureOf(figure: string): string | null {
  return stills.of(figure) === "waiting" ? null : pictureNow(figure);
}

/** The same, for a picture that cannot wait: until the 3D one is here, its painting or its drawing. */
export function pictureNow(figure: string): string {
  const still = stills.of(figure);
  if (typeof still === "object") return still.url;
  return art.figure(figure, "idle") ?? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(art.standIn(figure)({ w: 192, h: 192 }))}`;
}

/** One cell's hover: who is in it and since when, and the days on its lintel. */
function Lintel(props: { readonly cell: BlockCell; readonly i: number; readonly seat: Seat; readonly game: Game; readonly reads: boolean; readonly lit: boolean; readonly moves: boolean }) {
  const { cell, seat } = props;
  const px = Math.max(9, seat.h * 0.12);
  const said = cellTip(cell, props.game);
  const tip = useTip(said, { focusable: false });
  return (
    <span {...(props.reads ? tip : {})} role="img" aria-label={`${said.title}: ${cell.days} days`} data-block-cell={props.i} style={{ position: "absolute", left: seat.x, top: seat.y, width: seat.w, height: seat.h }}>
      <span className="display" style={{ position: "absolute", left: 0, right: 0, top: seat.h * 0.07, display: "flex", justifyContent: "center", alignItems: "center", gap: px * 0.24, fontSize: px, lineHeight: 1, color: PALETTE.chalkLight, ...chalked(props.lit, props.moves) }}>
        <Stroke h={px} />
        <span data-value-of={VALUE.cellDays(props.i)}>{cell.days}</span>
      </span>
    </span>
  );
}

/** The picture itself, over the whole of its place; `reads`: each cell says who is in it when pointed at. */
function Block(props: { readonly block: readonly BlockCell[]; readonly game: Game; readonly at: Size; readonly reads: boolean; readonly lit: Lit }) {
  const { lit } = props;
  const place = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>(props.at);
  useLayoutEffect(() => {
    const el = place.current;
    if (el === null) return;
    const read = (): void => setSize((was) => (el.clientWidth === 0 || (was.w === el.clientWidth && was.h === el.clientHeight) ? was : { w: el.clientWidth, h: el.clientHeight }));
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const inside = whoIsIn(props.block);
  const plan = seats(inside.length, size);
  const behind = blockWall(size, [...plan.cells, ...plan.spare]) + plan.spare.map(spareCell).join("") + plan.cells.map(cellBehind).join("");
  const his = dayOneCell();
  const { his: h } = plan;
  return (
    // A pixel over its place on every side: that place's edge falls between two pixels, and the picture under it showed there.
    <div ref={place} data-art={ART.endCard} data-back-in={inside.length} style={{ position: "absolute", inset: -1, overflow: "hidden" }}>
      <style>{LAMPS_CSS}</style>
      <svg aria-hidden="true" width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} style={{ position: "absolute", inset: 0, display: "block" }}>
        <defs>
          <linearGradient id="back-in-lamp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={LAMP.near} />
            <stop offset="1" stopColor={LAMP.far} />
          </linearGradient>
          {/* The dark line round each figure that every painted one has. */}
          <filter id="back-in-line" x="-5%" y="-5%" width="110%" height="110%">
            <feMorphology in="SourceAlpha" operator="dilate" radius={Math.max(0.6, size.h / 560)} result="wide" />
            <feFlood floodColor={PALETTE.ink} />
            <feComposite in2="wide" operator="in" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g dangerouslySetInnerHTML={{ __html: behind }} />
        {inside.map((c, k) => {
          const stand = crowdIn(plan.cells[k]!, c.things.length);
          return c.things.map((id, j) => {
            const url = pictureOf(look.figureArt(id));
            const s = stand[j]!;
            return url === null ? null : <image key={`${c.i}.${j}`} data-caught={id} href={url} x={s.x} y={s.y} width={s.w} height={s.h} filter="url(#back-in-line)" />;
          });
        })}
        <g dangerouslySetInnerHTML={{ __html: plan.cells.map(cellBars).join("") }} />
        <rect width={size.w} height={size.h} fill={NIGHT} style={{ opacity: inside.length === 0 ? 0 : 0.62 * (1 - lit.n / inside.length), ...(lit.moves ? { transition: "opacity 260ms ease-out" } : {}) }} />
        {plan.cells.map((s, k) => {
          const r = room(s);
          return (
            <g key={k} data-lit={k < lit.n ? "" : undefined}>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={NIGHT} style={darkOver(k < lit.n, lit.moves)} />
              <path d={lampLight(s)} fill="url(#back-in-lamp)" style={lightIn(k < lit.n, lit.moves)} />
            </g>
          );
        })}
        {his !== null && <svg x={h.x} y={h.y} width={h.w} height={h.h} viewBox={`${HIS.x} ${HIS.y} ${HIS.w} ${Math.min(HIS.h, PLATE.h)}`} preserveAspectRatio="xMidYMin slice" dangerouslySetInnerHTML={{ __html: his }} />}
        <g dangerouslySetInnerHTML={{ __html: hisFrame(h) }} />
      </svg>
      {inside.map((c, k) => (
        <Lintel key={c.i} cell={c.cell} i={c.i} seat={plan.cells[k]!} game={props.game} reads={props.reads} lit={k < lit.n} moves={lit.moves} />
      ))}
    </div>
  );
}

type Shown = { readonly block: readonly BlockCell[]; readonly game: Game; /** About how large its place is, until it is measured. */ readonly at: Size; /** How far its lamps have come. */ readonly lit: Lit };

/** The block with its lamps off. */
const NIGHT = "#04121c";

/** The picture at the desk: each cell says who is in it. */
export const BackIn = (props: Shown) => (
  <div data-region="ending-block" style={{ position: "absolute", inset: 0 }}>
    <Block {...props} reads />
  </div>
);

/** On a phone, one tap anywhere on it lists every cell: its cells are under a finger's size. */
export function PhoneBackIn(props: Shown) {
  const tip = useTip(listedWords(LOCKED_UP, blockRows(props.block, props.at.h), "ending-block"), { acts: false });
  return (
    <div {...tip} role="img" aria-label={LOCKED_UP.title} data-region="ending-block" data-block-read="" style={{ position: "absolute", inset: 0 }}>
      <div style={{ pointerEvents: "none" }}>
        <Block {...props} reads={false} />
      </div>
    </div>
  );
}
