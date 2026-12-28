// The shop is a boat (trader.tsx): five cards on the line between her masts, three finds in her hold, and a fire in her
// stern that burns one card for a price. What a thing costs is a button and a number (the owner's rule
// for every page, 2026-12-23), and the fire's price stands on its board from the first (a stranger, the same day).

import { useLayoutEffect, useState } from "react";
import type { CardView, FenceView } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox } from "../../../../packages/shell/src/game.ts";
import { ActionButton, TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { shortOf, whyNot } from "../../../../packages/shell/src/ui/refused.ts";
import { WorksWith } from "../../../../packages/shell/src/ui/WorksWith.tsx";
import { Card, RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { Plank } from "../plank.tsx";
import { LIST_LEAST } from "../pages/face.ts";
import { faceOf } from "../table.tsx";
import { Money } from "../token.tsx";
import { PickCard } from "./dark.tsx";
import { BOAT, CLOTHS, FIRE, railAt } from "./lighter.ts";
import { HIGH, Place, photoOfHer, pictureOf, RelicPicture, wideOf } from "./place.tsx";
import { SELL } from "./sale.ts";
import type { LightSale } from "./sale.ts";
import { roadStyle } from "./skin/look.ts";
import { Hung, Laid, Rail, Shade, Trader, goodsOf, lies, useTrader } from "./trader.tsx";
import { grows } from "../skin/grows.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";

/** How far from its place's middle a find's words reach, and the two boards at her stern, clear of Pip's boat under her bow: in her own px. */
const WORDS = 152, SELLS = { left: 1280, top: 676, width: 172 } as const, BURNS = { left: 1460, top: 652, width: 214 } as const;
/** A card is drawn so much larger than it is laid out, its words with it: in a window under a screen's bars the boat is up to 8 in 100 smaller than her measures. */
const DRAWN = 1.06;

export function Shop(props: { readonly box: DesignBox; readonly act: number; /** Which of the run's stops this is. */ readonly stop: string; readonly stock: FenceView; readonly gold: number; readonly deck: readonly CardView[]; readonly light: LightSale | null; /** Lights the shops have bought on this run. */ readonly sold: number; readonly legal: readonly { readonly key: ActionKey; readonly action: { readonly t: string } }[] }) {
  const { stock, gold } = props;
  const wide = wideOf(props.box), scale = Math.min(1, wide / BOAT.w), left = (wide - BOAT.w * scale) / 2, top = HIGH - BOAT.h * scale, { card } = CLOTHS.desk;
  const [burning, setBurning] = useState(false), aboard = useTrader(props.act), by = props.box.size.h / HIGH;
  useLayoutEffect(() => lies(props.box, { scale, x: left, y: top }, by), [scale, left, top, by, props.box.size.w]);
  // How many lights there were as the sale was asked for: sold, the next one is asked for anew.
  const [selling, setSelling] = useState(0);
  const has = (key: string): string | null => (props.legal.some(l => l.key === key) ? key : null);
  const may = props.deck.filter(c => has(`removeCard:${c.uid}`) !== null);
  const short = gold < stock.removalPrice, shut = may.length === 0 || short;
  return (
    <Place box={props.box} region="fence" open={aboard.open} goes={aboard.goes} {...(aboard.covered ? { picture: { ...pictureOf("shop", props.act), photo: photoOfHer(left * by, top * by, scale * by) } } : {})}>
      <style>{grows(roadStyle)}</style>
      <Trader act={props.act} stop={props.stop} aboard={aboard} goods={goodsOf(stock, gold, props.sold, props.light !== null)} form="desk" scale={scale} x={left} y={top}>
        {stock.cards.map((c, i) => (
          <Hung key={i} i={i} form="desk" act={props.act} out={c.price > gold} sold={c.sold} price={<Price n={c.price} />}>
            <ActionButton actionKey={c.sold ? null : has(`buyCard:${c.card.card}`)} className="trader-pick" control={`card-${i}`} {...words(c.card.name, c.sold ? null : shortOf(c.price, gold))} style={{ left: 0, top: 0, width: card.w, height: card.h }}>
              <span className="trader-card" style={{ width: card.w, height: card.h }}><span style={{ display: "block", width: card.w / DRAWN, transform: `scale(${DRAWN})`, transformOrigin: "0 0" }}><Card face={faceOf(c.card, 2000 + i)} w={card.w / DRAWN} h={card.h / DRAWN} zone="shop" textLeast={LIST_LEAST} tips /></span><Shade lamp={i} /></span>
            </ActionButton>
          </Hung>
        ))}
        {stock.relics.map((r, i) => (
          <Laid key={r.relic} i={i} out={r.price > gold} sold={r.sold}>
            <ActionButton actionKey={r.sold ? null : has(`buyRelic:${r.relic}`)} className="trader-pick" control={`relic-${i}`} attrs={{ "data-thing": `r:${r.relic}` }} {...words(r.name, r.sold ? null : shortOf(r.price, gold))} style={{ left: -WORDS, top: -128, width: 2 * WORDS, height: 300 }}>
              <span className="trader-find" style={{ width: 128 }}><RelicPicture relic={r.relic} size={128} /><WorksWith thing={r} style={{ top: 0, right: 0 }} /></span>
              <span className="trader-said" style={{ left: 0, right: 0, top: 160 }}>
                <b style={{ fontSize: asText(25) }}>{r.name}<span><Price n={r.price} /></span></b>
                <span className="rule" style={{ marginTop: 7, fontSize: asText(18), lineHeight: 1.3 }}><RulesText text={r.text} size={17} tips={false} /></span>
              </span>
            </ActionButton>
          </Laid>
        ))}
        <Rail form="desk" sold={props.sold} hook={props.light !== null} />
        {/* Until the sale is answered nothing else is sold: a press anywhere else puts the question away. Regression (a newcomer on Hard, 2026-12-24): a card was bought in the middle of it. */}
        {props.light !== null && selling === props.light.lights && <div data-asks="sell" onClick={() => setSelling(0)} style={{ position: "absolute", inset: -2000, zIndex: 3, pointerEvents: "auto", background: "color-mix(in srgb, var(--ink) 45%, transparent)" }} />}
        {props.light !== null && (selling === props.light.lights ? (
          <ActionButton actionKey={props.light.key} className="trader-board planked" control="sell" style={{ ...SELLS, zIndex: 4 }}><Plank n={6} loose />{props.light.sure}<span><Price n={props.light.gold} more /></span><Ropes of={SELLS} /></ActionButton>
        ) : (
          <TipButton words={{ title: SELL.name, line: SELL.line(props.light) }} className="trader-board planked" data-control="sell" onClick={() => setSelling(props.light!.lights)} style={SELLS}><Plank n={6} loose />{SELL.name}<span><Price n={props.light.gold} more /></span><Ropes of={SELLS} /></TipButton>
        ))}
        {!stock.removalUsed && (
          <TipButton words={{ title: "Remove a card", line: "Once a visit, take a card out of your deck for good." }} className="trader-board trader-burns planked" {...whyNot(shortOf(stock.removalPrice, gold))} data-control="burn" disabled={shut} onClick={() => setBurning(true)} style={BURNS}>
            <Plank n={7} off={shut} loose from={[0.4, 0]} />
            Remove a card<span><Price n={stock.removalPrice} /></span><Ropes of={BURNS} />
          </TipButton>
        )}
      </Trader>
      <ActionButton actionKey={has("leaveFence")} className="road-quiet" control="leave" moveOn="leave" style={{ position: "absolute", right: 54, bottom: 40, fontSize: asText(21) }}>Sail on</ActionButton>
      {burning && may.length > 0 && !stock.removalUsed && <PickCard title={<>Remove a card <span style={{ display: "inline-flex", alignItems: "center", gap: 8, marginLeft: 12, color: "var(--warm)" }}><Money n={stock.removalPrice} size={34} /></span></>} cards={may} wide={wide} fire={{ x: left + FIRE.x * scale, y: top + (FIRE.y - 50) * scale }} keyFor={uid => `removeCard:${uid}`} back={() => setBurning(false)} />}
    </Place>
  );
}

/** What is too dear says so by its lamp and its price, and how much is missing once it is asked for; a screen reader is told at once. */
const words = (name: string, short: string | null) => (short === null ? {} : { tip: null, short, label: `${name}, ${short}` });
/** A board hangs from her rail by two ropes. */
const Ropes = ({ of }: { readonly of: { readonly left: number; readonly top: number; readonly width: number } }) => <>{[24, of.width - 30].map(x => <i key={x} aria-hidden="true" className="trader-ropes" style={{ left: x, height: of.top + 9 - railAt(of.left + x) }} />)}</>;
const Price = ({ n, more }: { readonly n: number; readonly more?: true }) => (more === true ? <i data-pays={n} style={{ fontStyle: "normal" }}><Money n={n} more size={26} /></i> : <Money n={n} size={26} />);
