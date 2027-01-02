// What lies on the grip beside her hand (docs/yard/only-skating/frame.md; the owner's sheet, 2026-12-24): her energy as a
// wheel, with the coin a card's cost is written on for its hub and a piece of tyre for each energy of the turn; the cards
// still to draw on their faces, and those she has played, the last one picture up; and UNDO, a strip of paper under the
// first of them.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { UndoButton, undoStands } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CardPicture, type SmallCard } from "./card-plus.tsx";
import { UndoPaper, WOULD_LINE } from "./cost.tsx";
import { written } from "./line.tsx";
import type { N, Takes } from "./num.tsx";
import { Num, UNSURE } from "./num.tsx";
import { CURVE, PACE, pageRate } from "./pace.ts";
import { PileDoor } from "./pile.tsx";
import { VALUE } from "./shape.tsx";
import { PileTag, type PileShuts } from "./shut-out.tsx";
import { COSTS } from "./skin/palette.ts";
import { boardAt, u } from "./unit.ts";

type Form = "desk" | "phone";
const AT = {
  desk: { wheel: { x: 42, y: 744, w: 128, f: 50 }, pile: { y: 758, w: 82, h: 100, x0: 5, y0: 3, card: 72, high: 94, edge: 3, round: 5, f: 27, count: 62, sign: 38, tag: 22 }, undo: { y: 868, h: 38, f: 25, pad: "0 11px 0 9px", sign: 22 } },
  phone: { wheel: { x: 6, y: 286, w: 70, f: 28 }, pile: { y: 272, w: 44, h: 50, x0: 2, y0: 1, card: 38, high: 48, edge: 2, round: 3, f: 17, count: 29, sign: 19, tag: 13 }, undo: { y: 330, h: 44, f: 14, pad: "2px 7px 0", sign: 17 } },
} as const;

// ---- energy -----------------------------------------------------------------------------------------------------------------

/** A point of energy a click, as she gets them back. */
const CLICKS: Takes = { clicks: PACE.row, slam: 1.15 };
const R = 52, on = (deg: number): string => `${(64 + R * Math.cos((deg * Math.PI) / 180)).toFixed(1)} ${(64 + R * Math.sin((deg * Math.PI) / 180)).toFixed(1)}`;
/** The `i`th of `of` pieces of the tyre. */
const piece = (i: number, of: number): string => {
  const a = -90 + (360 * i) / of, gap = of > 8 ? 3 : 5;
  return `M${on(a + gap)}A${R} ${R} 0 ${360 / of - 2 * gap > 180 ? 1 : 0} 1 ${on(a + 360 / of - gap)}`;
};

/**
 * Energy: `n` of the turn's `of`, null before the fight is dealt. One lost in a wipe-out is seen missing, and one the card
 * looked at would take (`then`) is hatched. It turns once as she gets some back.
 */
export function Wheel(props: { readonly form: Form; readonly n: number | null; readonly of: number; readonly then?: N | undefined; readonly children?: ReactNode }) {
  const { n, then } = props, z = AT[props.form].wheel, has = n ?? 0, left = typeof then === "number" ? then : has, all = Math.max(props.of, has, left, 1);
  const tip = useTip({ title: "Energy", line: "Pays for the cards you play this turn." });
  const tyre = useRef<SVGGElement>(null), had = useRef(n);
  useLayoutEffect(() => {
    const more = n !== null && n > (had.current ?? 0), k = pageRate();
    had.current = n;
    if (more && k > 0) tyre.current?.animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: PACE.spin * k, easing: CURVE.ride });
  }, [n]);
  const [hub, ring, coin] = n === 0 ? ["#a9a493", "#67646a", "#7c7259"] : ["#f1ebd8", "#8797a6", "#e2c689"], changes = then !== undefined && then !== n;
  return (
    <span {...tip} data-energy="" data-goes="" role="img" aria-label={n === null ? "Energy" : `Energy ${n}`} style={{ position: "absolute", left: u(z.x), top: boardAt(z.y, 0.5), width: u(z.w), height: u(z.w) }}>
      <svg viewBox="0 0 128 128" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", borderRadius: "50%", boxShadow: `0 ${u(5)} ${u(8)} #000` }}>
        <circle cx={64} cy={64} r={63} fill="#0b0e13" />
        <g ref={tyre} fill="none" style={{ transformOrigin: "64px 64px" }}>
          {Array.from({ length: all }, (_, i) => {
            const d = piece(i, all), stays = i < Math.min(has, left), goes = !stays && i < has, comes = !stays && i < left;
            if (!stays && !goes && !comes) return <path key={i} d={d} stroke="#2a3038" strokeWidth={15} />;
            return (
              <g key={i} data-tyre={stays ? "has" : goes ? "goes" : "comes"}>
                <path d={d} stroke="#0f5949" strokeWidth={19} />
                <path d={d} stroke={stays ? COSTS.hers : "#2f7f6b"} strokeWidth={15} />
                {stays ? <path d={d} stroke="#c9f5e6" strokeOpacity={0.7} strokeWidth={2} transform="translate(64 64) scale(1.085) translate(-64 -64)" /> : <path d={d} stroke={COSTS.hers} strokeWidth={15} strokeDasharray="3 5" />}
              </g>
            );
          })}
        </g>
        <circle cx={64} cy={64} r={43} fill="#0b0e13" />
        <circle cx={64} cy={64} r={40.5} fill={coin} />
        {Array.from({ length: 12 }, (_, k) => <circle key={k} cx={64 + 36 * Math.cos((k * Math.PI) / 6)} cy={64 + 36 * Math.sin((k * Math.PI) / 6)} r={2.2} fill={COSTS.ink} fillOpacity={0.45} />)}
        <circle cx={64} cy={64} r={31.5} fill={ring} />
        <circle cx={64} cy={64} r={27.5} fill={hub} />
      </svg>
      <span className="display" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: u(z.f), lineHeight: 1, color: COSTS.ink }}>
        {n !== null && (changes ? <span data-value-of={VALUE.energy} data-would={String(then)} style={{ ...WOULD_LINE, backgroundImage: `linear-gradient(${COSTS.ink}, ${COSTS.ink})` }}>{then === UNSURE ? "?" : then}</span> : <Num now={String(n)} by={{ to: "over", size: 0.7 }} takes={CLICKS} attrs={{ "data-value-of": VALUE.energy }} />)}
      </span>
      {props.children}
    </span>
  );
}

// ---- the piles --------------------------------------------------------------------------------------------------------------

/** The strip a pile's count is written on, over the card under it. */
const STRIP = `linear-gradient(transparent 61%, ${COSTS.ink} 61% 93%, ${COSTS.sheet} 93%)`;
const BACK = `${STRIP}, repeating-linear-gradient(135deg, #3a4757 0 7px, #2a3440 7px 14px)`;

/** A pile of her cards about `x`, in the drawn page's px. `top`: the picture of the one on top, null where they lie on their faces. Pressed it shows its own cards; an empty one is a dent in the grip. */
export function Pile(props: { readonly form: Form; readonly x: number; readonly of: "draw" | "discard"; readonly top?: SmallCard | null; readonly n: number | null; readonly then?: N | undefined; /** What she looks at puts something on top of it. */ readonly lit?: boolean; /** What whoever steps in next shuts out of it (shut-out.tsx). */ readonly shuts?: PileShuts | null; readonly onOpen: (drawer: string) => void }) {
  const { n, x } = props, z = AT[props.form].pile, top = props.top ?? null, some = (n ?? 0) > 0, lies = some ? Math.min(3, 1 + Math.floor(n! / 3)) : 0;
  const card: CSSProperties = { position: "absolute", left: u(z.x0), top: u(z.y0), width: u(z.card), height: u(z.high), boxSizing: "border-box", border: `${u(z.edge)} solid ${COSTS.sheet}`, borderRadius: u(z.round), background: COSTS.ink, boxShadow: `0 ${u(2)} ${u(3)} #000`, overflow: "hidden" };
  return (
    <span data-goes="" style={{ position: "absolute", left: u(x - z.w / 2), top: boardAt(z.y, 0), width: u(z.w), height: u(z.h) }}>
      <PileDoor of={props.of} n={n} says={props.shuts?.says} phone={props.form === "phone"} onOpen={props.onOpen} style={{ position: "relative", display: "block", width: u(z.w), height: u(z.h) }}>
        <span data-pile-thick={lies} {...(props.lit === true ? { "data-pile-lit": "" } : {})} style={{ position: "absolute", inset: 0 }}>
          {!some && <span aria-hidden="true" style={{ ...card, borderColor: "transparent", background: "rgba(4,6,9,.42)", backgroundClip: "padding-box", boxShadow: "none" }} />}
          {Array.from({ length: lies }, (_, i) => {
            const under = lies - 1 - i, up = under === 0;
            return (
              <span key={i} aria-hidden="true" style={{ ...card, ...(top === null ? { translate: `${u(-2.5 * under)} ${u(3 * under)}` } : { rotate: `${[-6, 4, -1][i + 3 - lies]}deg` }), ...(up && top === null ? { background: BACK } : {}), ...(up && props.lit === true ? { outline: `${u(3)} solid var(--game-spin)` } : {}) }}>
                {up && top !== null && <CardPicture of={top} w={z.card} h={Math.round(z.high * 0.61)} />}
                {up && top !== null && <span style={{ position: "absolute", inset: 0, background: STRIP }} />}
                {up && top === null && <Glyph name="trick" style={{ position: "absolute", left: "50%", top: u(z.sign * 0.16), width: u(z.sign), height: u(z.sign), marginLeft: u(-z.sign / 2), color: "#a9b8c8" }} />}
              </span>
            );
          })}
        </span>
        <span style={{ position: "absolute", left: u(z.x0), width: u(z.card), top: u(z.count), textAlign: "center", fontSize: u(z.f), lineHeight: 1, color: COSTS.bone, opacity: some ? 1 : 0.55 }}>
          {n !== null && <Num now={String(n)} would={written(props.then)} by={{ to: "over", size: 0.62 }} attrs={{ "data-value-of": VALUE[props.of] }} style={{ lineHeight: 1 }} />}
        </span>
        {props.shuts != null && <PileTag of={props.shuts} f={z.tag} low={props.form === "phone" && props.of === "discard"} />}
      </PileDoor>
    </span>
  );
}

// ---- taking back ------------------------------------------------------------------------------------------------------------

/** UNDO, its right edge at `right` on the drawn page. On Regular it stands all through, on Hard and in the tutorial while there is something to take back. */
export function Undo(props: { readonly form: Form; readonly right: number }) {
  const z = AT[props.form].undo;
  const store = useStore(), snap = useSnap();
  if (!undoStands(snap) || (snap.shell.undoDepth === 0 && store.inTutorial() !== null)) return null;
  return (
    <UndoPaper sign={z.sign} lies={props.form === "phone" ? "over" : "row"} attrs={{ "data-goes": "" }} style={{ position: "absolute", left: 0, width: u(props.right), top: boardAt(z.y, 1), display: "flex", justifyContent: "flex-end", pointerEvents: "none" }}>
      <UndoButton style={{ pointerEvents: "auto", flexDirection: props.form === "phone" ? "column" : "row", gap: u(props.form === "phone" ? 0 : 6), minWidth: 0, minHeight: 0, height: u(z.h), padding: z.pad.replace(/([\d.]+)px/g, (_, n: string) => u(Number(n))), border: "none", borderRadius: 0, fontSize: u(z.f), letterSpacing: "0.02em" }} />
    </UndoPaper>
  );
}
