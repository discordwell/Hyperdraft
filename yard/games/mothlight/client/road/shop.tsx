// The night market: five cards on the cloth, three finds on the counter, and a brazier that burns one card for a price,
// told when it is asked.

import { useState } from "react";
import type { CardView, FenceView } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox } from "../../../../packages/shell/src/game.ts";
import { ActionButton, TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { shortOf, whyNot } from "../../../../packages/shell/src/ui/refused.ts";
import { Card, RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { buttons } from "../../content/economy.ts";
import { faceOf } from "../table.tsx";
import { PickCard } from "./dark.tsx";
import { Place, pictureOf, RelicPicture, wideOf } from "./place.tsx";
import { SELL } from "./sale.ts";
import type { LightSale } from "./sale.ts";
import { night, roadStyle, shadowText } from "./skin/look.ts";

export function Shop(props: { readonly box: DesignBox; readonly act: number; readonly stock: FenceView; readonly gold: number; readonly deck: readonly CardView[]; readonly light: LightSale | null; readonly legal: readonly { readonly key: ActionKey; readonly action: { readonly t: string } }[] }) {
  const { stock, gold } = props;
  const wide = wideOf(props.box), k = wide / 1728;
  const [burning, setBurning] = useState(false);
  /** The fire's price stands on its button once it has been asked. */
  const [asked, setAsked] = useState(false);
  // How many lights there were as the sale was asked for: sold, the next one is asked for anew.
  const [selling, setSelling] = useState(0);
  // On the front of the counter, under the relics: beside the fire it stood on the way out.
  const sale = { position: "absolute", width: 470, left: 735 * k - 235, bottom: 28, textAlign: "center", padding: "10px 18px" } as const;
  const has = (key: string): string | null => (props.legal.some(l => l.key === key) ? key : null);
  const may = props.deck.filter(c => has(`removeCard:${c.uid}`) !== null);
  const short = gold < stock.removalPrice;
  return (
    <Place box={props.box} region="fence" picture={pictureOf("shop", props.act)}>
      <style>{roadStyle}</style>
      {stock.cards.map((c, i) => (
        <ActionButton key={i} actionKey={c.sold ? null : has(`buyCard:${c.card.card}`)} className="road-pick" control={`card-${i}`} reason={c.sold ? "Sold" : `It costs ${buttons(c.price)}`} short={c.sold ? null : shortOf(c.price, gold)} style={{ left: (212 + i * 262) * k - 104, top: 142, width: 208, opacity: c.sold ? 0 : 1 }}>
          <span className="road-thing" style={{ display: "block", filter: c.price > gold ? "saturate(.5) brightness(.72)" : undefined }}><Card face={faceOf(c.card, 2000 + i)} w={208} h={292} zone="shop" tips /></span>
          <Price n={c.price} short={c.price > gold} />
        </ActionButton>
      ))}
      {stock.relics.map((r, i) => (
        <ActionButton key={r.relic} actionKey={r.sold ? null : has(`buyRelic:${r.relic}`)} className="road-pick" control={`relic-${i}`} attrs={{ "data-thing": `r:${r.relic}` }} reason={r.sold ? "Sold" : `It costs ${buttons(r.price)}`} short={r.sold ? null : shortOf(r.price, gold)} style={{ left: (300 + i * 420) * k - 180, top: 512, width: 360, opacity: r.sold ? 0 : 1 }}>
          <span className="road-thing" style={{ display: "grid", placeItems: "center", height: 132, filter: r.price > gold ? "saturate(.5) brightness(.72)" : undefined }}><RelicPicture relic={r.relic} size={128} /></span>
          <span className="display" style={{ display: "block", marginTop: 14, fontSize: 23, textShadow: shadowText }}>{r.name}</span>
          <span style={{ display: "block", fontSize: 17, lineHeight: 1.3, minHeight: 44, color: "var(--pale)", textShadow: shadowText }}><RulesText text={r.text} size={15} tips={false} /></span>
          <Price n={r.price} short={r.price > gold} />
        </ActionButton>
      ))}
      <span aria-hidden="true" className="road-flare" style={{ left: 1572 * k - 130, top: 430 }} />
      {!stock.removalUsed && (
        <TipButton words={{ title: "Remove a card", line: asked && short ? "You cannot pay for it." : "Once a visit, take a card out of your deck for good." }} className="road-answer" {...whyNot(asked ? shortOf(stock.removalPrice, gold) : null)} data-control="burn" disabled={(may.length === 0 && !short) || (asked && short)} onClick={() => { setAsked(true); setBurning(!short); }} style={{ position: "absolute", width: 236, left: 1572 * k - 118, top: 640, textAlign: "center", ...(asked && short ? { opacity: 1, background: night(0.6) } : {}) }}>
          <strong className="display" style={{ display: "block", fontSize: 25, fontWeight: 600, opacity: asked && short ? 0.5 : 1 }}>Remove a card</strong>
          {asked && <Price n={stock.removalPrice} short={short} />}
        </TipButton>
      )}
      {props.light !== null && (selling === props.light.lights ? (
        <ActionButton actionKey={props.light.key} className="road-answer" control="sell" style={sale}><SaleLine gold={props.light.gold}>{props.light.sure}</SaleLine></ActionButton>
      ) : (
        <TipButton words={{ title: SELL.name, line: SELL.line(props.light) }} className="road-answer" data-control="sell" onClick={() => setSelling(props.light!.lights)} style={sale}><SaleLine gold={props.light.gold}>{SELL.name}</SaleLine></TipButton>
      ))}
      <ActionButton actionKey={has("leaveFence")} className="road-quiet" control="leave" moveOn="leave" style={{ position: "absolute", right: 54, bottom: 40, fontSize: 21 }}>Sail on</ActionButton>
      {burning && may.length > 0 && !stock.removalUsed && <PickCard title={`Remove a card for ${buttons(stock.removalPrice)}`} cards={may} wide={wide} keyFor={uid => `removeCard:${uid}`} back={() => setBurning(false)} />}
    </Place>
  );
}

function Price(props: { readonly n: number; readonly short: boolean }) {
  return <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 7, marginTop: 8, fontSize: 24, color: props.short ? "var(--dim)" : "var(--warm)", textShadow: shadowText }}><Glyph name="gold" size={22} />{props.n}</span>;
}

function SaleLine(props: { readonly gold: number; readonly children: string }) {
  return <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 16, fontSize: 24, whiteSpace: "nowrap" }}>{props.children}<span style={{ display: "inline-flex", alignItems: "center", gap: 7, color: "var(--warm)" }}><Glyph name="gold" size={22} />+{props.gold}</span></span>;
}
