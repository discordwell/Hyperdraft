// The gods' daemons on the act's map (docs/yard/only-skating/daemons.md, 6): the black cracked ring under a stop that is one's, the
// thing his god hangs over a fight, he himself at his own stop, and at the act's end beside the boss, a black shape for as long as
// she can still meet him before. And the thorns that come up round every stop a gift would give him, while she points at it. Pictures, never controls: the
// stop itself says it all under the pointer (grid.tsx `stopWords`).

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { cutOut } from "./art.tsx";
import type { GiftPrice } from "../mechanics/debt/price.ts";
import type { Stood } from "./daemons-seen.ts";
import { BASE } from "./paper-map.tsx";
import type { Kind } from "./shape.tsx";
import { markGlyph } from "./shape.tsx";
import { COSTS, MAP } from "./skin/palette.ts";
import { StopFigure } from "./stop-figure.tsx";

/** How much larger than anybody else he stands at his own stop, so that he is found at once. */
export const HIS_SIZE = 1.25;

/** The cracks that run out of his ring over the paper, in a box of 124 by 62 round a ring 98 by 34: as the one a debt leaves in her board. */
const CRACKS = "M16 24L6 17 2 19M6 17L5 11M30 15L25 6 28 1M63 13.500L66 5 62 0M95 15L102 7 101 2M102 7L109 6M109 27L119 24 123 27M105 41L115 48 114 54M70 48L74 56 71 61M74 56L80 59M34 46L27 54 29 60M15 39L5 44";
const at = (size: number, stop: number, foot: number): number => size * foot - stop * BASE.up;

/** The ring of a stop that is his, black and cracked, over its base. `wide`, `foot` as the base has them. */
export function HisRing(props: { readonly size: number; readonly stop: number; readonly wide?: number; readonly foot?: number }) {
  const k = (props.stop / 80) * (props.wide ?? 1), w = 124 * k, h = 62 * k;
  return (
    <svg aria-hidden="true" data-his-ring="" viewBox="0 0 124 62" style={{ position: "absolute", zIndex: -1, left: `calc(50% - ${w / 2}px)`, top: `calc(50% + ${at(props.size, props.stop, props.foot ?? BASE.feet) - h / 2}px)`, width: w, height: h, overflow: "visible", pointerEvents: "none" }}>
      <path d={CRACKS} fill="none" stroke={MAP.edge} strokeWidth={Math.max(2.6, 2.2 / k)} strokeLinejoin="bevel" />
      <ellipse cx={62} cy={31} rx={45} ry={15.500} fill="none" stroke={MAP.edge} strokeWidth={9} />
    </svg>
  );
}

/** Thorns round a stop that would be his: they come up out of the paper one after another and go down again with the pointer. */
const THORNS = Array.from({ length: 13 }, (_, i) => { const a = (Math.PI * 2 * i) / 13 + 0.3, long = 1 + 0.34 * Math.sin(i * 2.7); return { x: 62 + 52 * Math.cos(a), y: 31 + 19 * Math.sin(a), lean: 13 * Math.cos(a), high: (15 + (Math.sin(a) > 0 ? 6 : 0)) * long, at: i * 14 }; });
export function Thorns(props: { readonly size: number; readonly stop: number; readonly wide?: number; readonly foot?: number }) {
  const k = (props.stop / 80) * (props.wide ?? 1), w = 124 * k, h = 62 * k;
  return (
    <svg aria-hidden="true" data-thorns="" viewBox="0 0 124 62" style={{ position: "absolute", left: `calc(50% - ${w / 2}px)`, top: `calc(50% + ${at(props.size, props.stop, props.foot ?? BASE.feet) - h / 2}px)`, width: w, height: h, overflow: "visible", pointerEvents: "none" }}>
      <style>{THORNS_COME}</style>
      {THORNS.map((t, i) => <path key={i} d={`M${t.x - 3.600} ${t.y}L${t.x + t.lean} ${t.y - t.high}L${t.x + 3.600} ${t.y}Z`} fill={MAP.edge} stroke={COSTS.gods} strokeWidth={0.9} style={{ transformOrigin: `${t.x}px ${t.y}px`, animation: `only-skating-thorn 190ms cubic-bezier(.3,1.5,.6,1) ${t.at}ms both` }} />)}
    </svg>
  );
}
const THORNS_COME = "@keyframes only-skating-thorn { from { transform: scaleY(0) } to { transform: scaleY(1) } } [data-motion=off] [data-thorns] path { animation: none !important }";

/** The thing a god hangs over a fight, `px` high, its foot at a point over whoever stands there: black, with a rim of the paper's light, so that it is seen before whoever stands behind it. */
export function MarkOver(props: { readonly god: Kind; readonly px: number; /** On a phone it lies on the ring, light on a black disc: over a head it would be too small to know. */ readonly disc?: boolean; readonly style?: CSSProperties }) {
  if (props.disc === true) return <span aria-hidden="true" data-mark-over={props.god} style={{ position: "absolute", display: "grid", placeItems: "center", width: props.px * 1.35, height: props.px * 1.35, borderRadius: "50%", background: MAP.edge, border: `1px solid ${COSTS.bone}`, color: COSTS.bone, pointerEvents: "none", ...props.style }}><Glyph name={markGlyph(props.god)} size={props.px} /></span>;
  const light = `drop-shadow(0 0 1px ${COSTS.bone}) drop-shadow(0 0 1.5px ${COSTS.bone})`;
  return <span aria-hidden="true" data-mark-over={props.god} style={{ position: "absolute", width: props.px, height: props.px, color: MAP.edge, filter: light, pointerEvents: "none", ...props.style }}><Glyph name={markGlyph(props.god)} size={props.px} /></span>;
}

/** Those who stand beside the act's boss for what she owes, behind him to his left, the second behind the first. `dark`: known by his shape alone yet. Their feet are at the boss's. */
export function BesideBoss(props: { readonly all: readonly (Stood & { readonly dark: boolean })[]; readonly most: { readonly tall: number; readonly broad: number }; readonly phone: boolean }) {
  const { most, phone } = props;
  return (
    <>
      {props.all.slice(0, 2).map((x, i) => x.comer === null ? null : (
        <span key={`${x.god}${i}`} data-beside-boss={x.comer.key} {...(x.dark ? { "data-dark": "" } : {})} style={{ position: "absolute", left: -most.broad * (phone ? 0.3 : 0.46) * (1 + 0.62 * i), top: -most.tall * (0.05 + 0.07 * i), pointerEvents: "none" }}>
          <StopFigure who={{ art: cutOut(x.comer.key), ...(x.dark ? { shape: true as const } : {}) }} most={{ tall: most.tall * 1.12, broad: most.broad * 1.12 }} />
        </span>
      )).reverse()}
    </>
  );
}

/** How high who would come for a gift stands beside the offer, and the bigger one behind him, in px of the page as drawn. */
const WOULD = { tall: 256, bigger: 1.18, broad: 400 } as const;
/** Who would come for the gift she points at: as he would stand on her road, and behind him, a black shape, the bigger one at the boss; he alone where the road has no room for him. */
export function WouldCome(props: { readonly price: GiftPrice; readonly x: number; readonly feet: number; readonly k: number }) {
  const { price: { him, gate }, k } = props, tall = WOULD.tall * k, broad = WOULD.broad * k;
  if (gate === null) return null;
  const at = (x: number, z: number): CSSProperties => ({ position: "absolute", left: props.x + x, top: props.feet, zIndex: z, pointerEvents: "none" });
  return (
    <span aria-hidden="true" data-would-come={(him ?? gate).key} data-tip-clear="">
      {him !== null && him.key !== gate.key && <span style={at(broad * 0.2, 0)}><StopFigure who={{ art: cutOut(gate.key), shape: true }} most={{ tall: tall * WOULD.bigger, broad }} /></span>}
      <span style={at(him === null ? 0 : -broad * 0.14, 1)}><StopFigure who={{ art: cutOut((him ?? gate).key) }} most={{ tall, broad }} /></span>
    </span>
  );
}

/** What of the map last shown was some god's, by the act's map: once he is beaten or has gone home his marks go out one after another before her eyes. */
const lastShown = new Map<string, readonly { readonly stop: string; readonly god: Kind; readonly debt: number | null }[]>();
/** How long one of them takes to go, and how long after the one before it, ms. */
const OUT = { each: 420, apart: 260, after: 700 } as const;
/** The marks that hung on this map when it was last seen and are gone now, in the order of the road, for as long as they go out. `on`: an act's map, by its stops. */
export function useGoneOut(on: string, his: Readonly<Record<string, readonly Stood[]>>, looked: boolean): readonly { readonly stop: string; readonly god: Kind; readonly at: number }[] {
  const [going, setGoing] = useState<readonly { readonly stop: string; readonly god: Kind; readonly at: number }[]>(() => {
    const was = lastShown.get(on) ?? [], owed = new Set(Object.values(his).flatMap((all) => all.map((x) => x.debt)));
    return looked ? [] : was.filter((x) => !owed.has(x.debt)).map((x, i) => ({ stop: x.stop, god: x.god, at: OUT.after + i * OUT.apart }));
  });
  useEffect(() => void (looked || lastShown.set(on, Object.entries(his).flatMap(([stop, all]) => all.flatMap((x) => (x.is === "mark" ? [{ stop, god: x.god, debt: x.debt }] : []))))), [on, his, looked]);
  useEffect(() => {
    if (going.length === 0) return;
    const t = setTimeout(() => setGoing([]), going.at(-1)!.at + OUT.each);
    return () => clearTimeout(t);
  }, []);
  return going;
}
/** One of them going out: its ring closes and its thing drops away. */
export function GoesOut(props: { readonly god: Kind; readonly at: number; readonly size: number; readonly stop: number; readonly px: number; readonly style: CSSProperties }) {
  const moves = (name: string): CSSProperties => ({ animation: `${name} ${OUT.each}ms ease-in ${props.at}ms both` });
  return (
    <>
      <style>{"@keyframes only-skating-ring-out { to { opacity: 0; transform: scale(1.18) } } @keyframes only-skating-mark-out { 30% { translate: 0 -5px } to { opacity: 0; translate: 0 26px; rotate: 24deg } }"}</style>
      <span data-goes-out="" style={{ position: "absolute", inset: 0, ...moves("only-skating-ring-out") }}><HisRing size={props.size} stop={props.stop} /></span>
      <MarkOver god={props.god} px={props.px} style={{ ...props.style, ...moves("only-skating-mark-out") }} />
    </>
  );
}
