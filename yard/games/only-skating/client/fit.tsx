// Beside the words of a piece on offer, how many cards of her deck are of the kind those words name (mechanics/line/fit.ts),
// and nothing where they name none. Under a part and on a gift looked at closer it is her deck as a strip of small cards,
// those lit in their kind's colour and counted; on a card, and on a gift in its row, the count alone. For a part that goes by
// something else of her run (her coin, her gods, how few cards she has) it is what that would do as she stands.

import type { CSSProperties, ReactNode } from "react";
import type { CardFaceView } from "../../../packages/core/src/index.ts";
import { andList } from "../../../packages/core/src/index.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import type { Fit } from "../mechanics/line/fit.ts";
import { cardFit, fitOf, giftFit } from "../mechanics/line/fit.ts";
import type { Held } from "../mechanics/line/parts.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { BlessingId } from "../mechanics/types.ts";
import type { SkateObs } from "./shape.tsx";
import { KIND_INK } from "./skin.tsx";

/** What each part would do for her run as a page shows it, once it is paid for (`price`, where it has one). */
export function fitsOf(o: Pick<SkateObs, "held">): (relic: string, price?: number) => Fit | null {
  const t = lineTuning(game);
  return (relic, price = 0) => fitOf(relic, { ...o.held, coin: Math.max(0, o.held.coin - price) }, t);
}

/** The words a reader who sees no strip is given. */
export const fitSaid = (f: Fit): string => [f.named === null ? "" : `${f.named}: ${cardsSaid(f)}`, f.now === null ? "" : f.now.says].filter((s) => s !== "").join(" ");
/** How many of her cards they are, and which: "3 of 11: Five-O ×2 and Smith." */
function cardsSaid(f: Fit): string {
  const n = f.lit, of = f.each.length;
  return n === 0 ? `None of your ${of} cards.` : n === of ? `All ${of} of your cards.` : `${n} of ${of}: ${byName(f.each.flatMap((c) => (c.lit ? [c.name] : [])))}.`;
}
/** Those cards by name, each once: "Ollie ×3 and Boneless". */
const byName = (names: readonly string[]): string => andList([...new Set(names)].map((x) => ((n) => (n > 1 ? `${x} ×${n}` : x))(names.filter((y) => y === x).length)));

/** A small card of the strip. Of a deck over `MANY` they are narrower: thirty lie in one line under a part offered. */
const PIP = { desk: { few: { w: 9, h: 13, gap: 3 }, many: { w: 5, h: 13, gap: 2 } }, phone: { few: { w: 5, h: 8, gap: 2 }, many: { w: 5, h: 8, gap: 1 } } } as const;
const MANY = 20;

/** The strip, and what a part would do now; nothing for a piece that goes by neither. `short`: its count without the strip, in one row where a shelf is only so high. */
export function FitStrip(props: { readonly fit: Fit | null; readonly phone?: boolean; readonly left?: boolean; readonly short?: boolean }): ReactNode {
  const { fit } = props;
  if (fit === null) return null;
  const pip = PIP[props.phone === true ? "phone" : "desk"][fit.each.length > MANY ? "many" : "few"];
  const side = props.left === true ? "flex-start" : "center";
  return (
    <span data-fit={`${fit.lit}/${fit.each.length}`} role="img" aria-label={fitSaid(fit)} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: side, columnGap: 10, rowGap: 4, maxWidth: "100%" }}>
      {fit.named !== null && (
        <>
          {props.short !== true && <Which fit={fit} style={{ display: "flex", flexWrap: "wrap", justifyContent: side, gap: pip.gap, minWidth: 0 }}>
            {fit.each.map((c, i) => (
              <span key={i} style={{ width: pip.w, height: pip.h, boxSizing: "border-box", borderRadius: 2, ...(c.lit ? { background: c.kind === null ? "var(--paper)" : KIND_INK[c.kind] } : { border: "1px solid currentColor", opacity: 0.35 }) }} />
            ))}
          </Which>}
          <InDeck fit={fit} phone={props.phone === true} />
        </>
      )}
      {fit.now !== null && <NowMark now={fit.now} phone={props.phone === true} />}
    </span>
  );
}

/** The count on a card offered, over its upper edge; on a phone more of it lies on the card, whose page begins right over it. `corner`: at its right, where a price hangs at its left. */
export function CardFit(props: { readonly face: CardFaceView; readonly held: Held; readonly phone?: boolean; readonly corner?: boolean }): ReactNode {
  const fit = cardFit(props.face.card, props.face.tier, props.held);
  if (fit === null) return null;
  return <span data-card-fit={fit.named === null ? fit.now!.shown : `${fit.lit}/${fit.each.length}`} style={{ ...OVER_IT, ...(props.corner === true ? { right: 4, translate: "0 -35%" } : { left: "50%", translate: props.phone === true ? "-50% -22%" : "-50% -55%" }) }}>{fit.named === null ? <NowMark now={fit.now!} phone={props.phone === true} /> : <InDeck fit={fit} phone={props.phone === true} />}</span>;
}
const OVER_IT: CSSProperties = { position: "absolute", top: 0, zIndex: 1, display: "inline-flex", padding: "2px 8px", borderRadius: 4, background: "var(--ink)", color: "var(--paper)" };

/** The count after a gift's words in its row, and the strip under them where it is looked at closer (`close`). */
export function GiftFit(props: { readonly id: BlessingId; readonly held: Held; readonly phone?: boolean; readonly close?: boolean }): ReactNode {
  const fit = giftFit(props.id, props.held);
  if (fit === null) return null;
  return props.close === true ? <FitStrip fit={fit} phone={props.phone === true} left /> : <span data-gift-fit={`${fit.lit}/${fit.each.length}`} style={{ display: "inline-flex", verticalAlign: "bottom", marginLeft: "0.5em" }}><InDeck fit={fit} phone={props.phone === true} /></span>;
}

/** What says under the pointer which cards of her deck they are: the strip and the count both. */
function Which(props: { readonly fit: Fit; readonly className?: string; readonly style: CSSProperties; readonly children: ReactNode }) {
  const tip = useTip({ title: props.fit.named ?? "", line: cardsSaid(props.fit) }, { focusable: false });
  return <span {...tip} className={props.className} style={props.style}>{props.children}</span>;
}

/** How many cards of her deck they are. */
function InDeck(props: { readonly fit: Fit; readonly phone: boolean }) {
  return (
    <Which fit={props.fit} className="display" style={{ ...MARK, fontSize: props.phone ? "var(--fs-sm)" : "var(--fs-md)" }}>
      <Glyph name="deck" size={props.phone ? 15 : 20} /> {props.fit.lit}/{props.fit.each.length}
    </Which>
  );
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
