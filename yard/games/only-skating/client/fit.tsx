// What a part offered would do for the deck she holds (mechanics/line/fit.ts), under its words where she chooses one: her
// deck as a strip of small cards, those its words name lit in their kind's colour and counted, and for a part that goes by
// something else of her run (her coin, her gods, how few cards she has, how big she lands), what it would do as she stands.

import type { CSSProperties, ReactNode } from "react";
import type { CardFaceView, CardId } from "../../../packages/core/src/index.ts";
import { andList, cardLabel } from "../../../packages/core/src/index.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import type { PoolCard } from "../mechanics/line/cards.ts";
import { POOL } from "../mechanics/line/cards.ts";
import type { Fit } from "../mechanics/line/fit.ts";
import { fitOf } from "../mechanics/line/fit.ts";
import { NEEDS } from "../mechanics/line/kinds-of.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { Owned } from "./her-board.tsx";
import type { SkateObs } from "./shape.tsx";
import { KIND_INK } from "./skin.tsx";

/** What each part would do for her run as a page shows it, once it is paid for (`price`, where it has one). */
export function fitsOf(o: Pick<SkateObs, "held">): (relic: string, price?: number) => Fit | null {
  const t = lineTuning(game);
  return (relic, price = 0) => fitOf(relic, { ...o.held, coin: Math.max(0, o.held.coin - price) }, t);
}

/** The words a reader who sees no strip is given. */
export const fitSaid = (f: Fit): string => [f.each.length === 0 ? "" : `${f.lit} of your ${f.each.length} cards.`, f.now === null ? "" : f.now.says].filter((s) => s !== "").join(" ");

const PIP = { desk: { w: 9, h: 13, gap: 3 }, phone: { w: 5, h: 8, gap: 2 } } as const;

/** The strip, and what the part would do now; nothing for a part that goes by neither. `short`: its count without the strip, in one row where a shelf is only so high. */
export function FitStrip(props: { readonly fit: Fit | null; readonly phone?: boolean; readonly left?: boolean; readonly short?: boolean }): ReactNode {
  const { fit } = props;
  if (fit === null) return null;
  const pip = props.phone === true ? PIP.phone : PIP.desk;
  const side = props.left === true ? "flex-start" : "center";
  return (
    <span data-fit={`${fit.lit}/${fit.each.length}`} role="img" aria-label={fitSaid(fit)} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: side, columnGap: 10, rowGap: 4, maxWidth: "100%" }}>
      {fit.each.length > 0 && (
        <InDeck lit={fit.each.flatMap((c) => (c.lit ? [c.name] : []))} of={fit.each.length} phone={props.phone === true} side={side}>
          {props.short !== true && <span style={{ display: "flex", flexWrap: "wrap", justifyContent: side, gap: pip.gap, minWidth: 0 }}>
            {fit.each.map((c, i) => (
              <span key={i} style={{ width: pip.w, height: pip.h, boxSizing: "border-box", borderRadius: 2, ...(c.lit ? { background: c.kind === null ? "var(--paper)" : KIND_INK[c.kind] } : { border: "1px solid currentColor", opacity: 0.35 }) }} />
            ))}
          </span>}
        </InDeck>
      )}
      {fit.now !== null && <NowMark now={fit.now} phone={props.phone === true} />}
    </span>
  );
}

/** On a card offered that does something with some of hers alone (`NEEDS`): how many of her deck they are, on the wall under it; nothing for any other. */
export function CardFit(props: { readonly face: CardFaceView; readonly deck: readonly Owned[]; readonly phone?: boolean; readonly style?: CSSProperties }): ReactNode {
  const is = NEEDS[props.face.card as string as CardKey], row = (c: { readonly card: CardId }): PoolCard | undefined => (POOL as Readonly<Record<string, PoolCard>>)[c.card];
  if (is === undefined) return null;
  const lit = props.deck.filter((c) => ((card) => card !== undefined && is({ card, tier: c.tier > 0 ? 1 : 0 }))(row(c))).map(cardLabel);
  return <span data-card-fit={`${lit.length}/${props.deck.length}`} style={{ display: "inline-flex", padding: "2px 8px", borderRadius: 4, background: "var(--ink)", color: "var(--paper)", ...props.style }}><InDeck lit={lit} of={props.deck.length} phone={props.phone === true} /></span>;
}

/** Those cards by name, each once: "Ollie ×3 and Boneless". */
const byName = (names: readonly string[]): string => andList([...new Set(names)].map((x) => ((n) => (n > 1 ? `${x} ×${n}` : x))(names.filter((y) => y === x).length)));

/** How many cards of her deck it goes by, and which, after the strip that shows which (`children`): one thing under the pointer. */
function InDeck(props: { readonly lit: readonly string[]; readonly of: number; readonly phone: boolean; readonly side?: "flex-start" | "center"; readonly children?: ReactNode }) {
  const n = props.lit.length, tip = useTip({ title: "Your deck", line: `It works with ${n} of your ${props.of} cards${n === 0 || n === props.of ? "" : `: ${byName(props.lit)}`}.` }, { focusable: false });
  const count = (
    <span {...(props.children === undefined ? tip : {})} className="display" style={{ ...MARK, fontSize: props.phone ? "var(--fs-sm)" : "var(--fs-md)" }}>
      <Glyph name="deck" size={props.phone ? 15 : 20} /> {n}/{props.of}
    </span>
  );
  return props.children === undefined ? count : <span {...tip} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: props.side, columnGap: 10, rowGap: 4, minWidth: 0 }}>{props.children}{count}</span>;
}

const MARK = { display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" } as const;
/** What it would do as she stands: the picture of what it gives, and how much. */
function NowMark(props: { readonly now: NonNullable<Fit["now"]>; readonly phone: boolean }) {
  const { mark, shown, says } = props.now;
  const tip = useTip({ title: shown, line: says }, { focusable: false });
  return (
    <span {...tip} data-now={mark} className="display" style={{ ...MARK, fontSize: props.phone ? "var(--fs-sm)" : "var(--fs-md)" }}>
      <Glyph name={mark} size={props.phone ? 15 : 20} /> {shown}
    </span>
  );
}
