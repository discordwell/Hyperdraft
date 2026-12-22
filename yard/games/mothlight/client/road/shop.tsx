// The night market: five cards on the cloth, three finds on the counter, and a brazier that burns one card for a price,
// told when it is asked.

import { useState } from "react";
import type { CardView, FenceView } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox } from "../../../../packages/shell/src/game.ts";
import { ActionButton, TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { Card, RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { faceOf } from "../table.tsx";
import { PickCard } from "./dark.tsx";
import { Place, Quiet, pictureOf, RelicPicture, wideOf } from "./place.tsx";
import { night, roadStyle, shadowText } from "./skin/look.ts";

export function Shop(props: { readonly box: DesignBox; readonly act: number; readonly stock: FenceView; readonly gold: number; readonly deck: readonly CardView[]; readonly legal: readonly { readonly key: ActionKey; readonly action: { readonly t: string } }[] }) {
  const { stock, gold } = props;
  const wide = wideOf(props.box), k = wide / 1728;
  const [burning, setBurning] = useState(false);
  const has = (key: string): string | null => (props.legal.some(l => l.key === key) ? key : null);
  const may = props.deck.filter(c => has(`removeCard:${c.uid}`) !== null);
  const short = gold < stock.removalPrice;
  return (
    <Place box={props.box} region="fence" picture={pictureOf("shop", props.act)}>
      <style>{roadStyle}</style>
      {stock.cards.map((c, i) => (
        <ActionButton key={i} actionKey={c.sold ? null : has(`buyCard:${c.card.card}`)} className="road-pick" control={`card-${i}`} reason={c.sold ? "Sold" : `It costs ${c.price} gold`} style={{ left: (212 + i * 262) * k - 104, top: 142, width: 208, opacity: c.sold ? 0 : 1 }}>
          <span className="road-thing" style={{ display: "block", filter: c.price > gold ? "saturate(.5) brightness(.72)" : undefined }}><Card face={faceOf(c.card, 2000 + i)} w={208} h={292} zone="shop" tips /></span>
          <Price n={c.price} short={c.price > gold} />
        </ActionButton>
      ))}
      {stock.relics.map((r, i) => (
        <ActionButton key={r.relic} actionKey={r.sold ? null : has(`buyRelic:${r.relic}`)} className="road-pick" control={`relic-${i}`} attrs={{ "data-thing": `r:${r.relic}` }} reason={r.sold ? "Sold" : `It costs ${r.price} gold`} style={{ left: (300 + i * 420) * k - 180, top: 512, width: 360, opacity: r.sold ? 0 : 1 }}>
          <span className="road-thing" style={{ display: "grid", placeItems: "center", height: 132, filter: r.price > gold ? "saturate(.5) brightness(.72)" : undefined }}><RelicPicture relic={r.relic} size={128} /></span>
          <span className="display" style={{ display: "block", marginTop: 14, fontSize: 23, textShadow: shadowText }}>{r.name}</span>
          <span style={{ display: "block", fontSize: 17, lineHeight: 1.3, minHeight: 44, color: "var(--pale)", textShadow: shadowText }}><RulesText text={r.text} size={15} tips /></span>
          <Price n={r.price} short={r.price > gold} />
        </ActionButton>
      ))}
      {!stock.removalUsed && (
        <TipButton words={{ title: "Burn a card", line: "Take one card out of your deck for good." }} className="road-answer" data-control="burn" disabled={may.length === 0 && !short} onClick={() => setBurning(true)} style={{ position: "absolute", width: 236, left: 1572 * k - 118, top: 640, textAlign: "center" }}>
          <strong className="display" style={{ fontSize: 25, fontWeight: 600 }}>Burn a card</strong>
        </TipButton>
      )}
      <ActionButton actionKey={has("leaveFence")} className="road-quiet" control="leave" moveOn="leave" style={{ position: "absolute", right: 54, bottom: 40, fontSize: 21 }}>Sail on</ActionButton>
      {burning && !stock.removalUsed && (short
        ? <TooDear price={stock.removalPrice} gold={gold} back={() => setBurning(false)} />
        : <PickCard title={`Burn a card for ${stock.removalPrice} gold`} cards={may} wide={wide} keyFor={uid => `removeCard:${uid}`} back={() => setBurning(false)} />)}
    </Place>
  );
}

function Price(props: { readonly n: number; readonly short: boolean }) {
  return <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 7, marginTop: 8, fontSize: 24, color: props.short ? "var(--dim)" : "var(--warm)", textShadow: shadowText }}><Glyph name="gold" size={22} />{props.n}</span>;
}

function TooDear(props: { readonly price: number; readonly gold: number; readonly back: () => void }) {
  return (
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: night(0.7) }} onClick={props.back}>
      <div style={{ display: "grid", gap: 20, justifyItems: "center" }}>
        <p className="display" style={{ margin: 0, fontSize: 34 }}>It costs {props.price} gold. You have {props.gold}.</p>
        <Quiet name="Back" control="back" onClick={props.back} />
      </div>
    </div>
  );
}
