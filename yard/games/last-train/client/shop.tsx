// The Cash Cow's shop: her flatcar run up beside the train, what she sells on its deck, and she herself behind it. A card
// or a fitting is its own control, its price on the deck's edge, lemon while it can be paid; one that is gone leaves SOLD
// on its place. The fittings hang on the car's side under the cards, and under them are the two ways to thin the deck,
// which clear the car for it (bench.tsx). The lever is the way on.
// One page for a desk and a phone: near.ts lays it out for either.

import type { CSSProperties } from "react";
import { useRef } from "react";
import type { CardFaceView } from "../../../packages/core/src/index.ts";
import { cardLabel, wordsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card, RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useOpenedByPress } from "../../../packages/shell/src/ui/click.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { WHY_AT, shortOf, whyNot } from "../../../packages/shell/src/ui/refused.ts";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { TAP_WHOLE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { TrainSaid, withFitting } from "./train-said.tsx";
import { SHE_BUYS } from "../mechanics/road/shop.ts";
import type { TrainCount } from "../mechanics/train/carriages.ts";
import type { NeedSign } from "../mechanics/train/needs.ts";
import { TrainBar } from "./chart.tsx";
import { Clopper, SPENT_LINE } from "./clopper.tsx";
import { GOES, paceOf } from "./going.ts";
import { KEYS_AT, useKeysGoOn } from "./keys.ts";
import { Tag, PriceTag, press } from "./kit.tsx";
import { PLATE, benchLay, shopLay } from "./near.ts";
import { NearCar, RISES, Reach, Rolls, Trader, WARE, comeTo, placed, useArrives } from "./near.tsx";
import { Offered, needsOf } from "./needs.tsx";
import { RemovalBench, SaleBench, openAt, outOver, removalOf, sellsOf } from "./outs.tsx";
import type { Model, Shape } from "./shape.tsx";
import { ZONE, faceOf, pageObs } from "./shape.tsx";
import { fitPx, grown, grownPx } from "./text.ts";
import { brought, useWayOn } from "./way.tsx";
import { KINDS } from "./words.tsx";

type Props = ViewProps<Shape>;

const W = wordsOf(game);
const RELIC = W.relic ?? "relic";

/** The deck opened at the shop, and shut with nothing taken and nothing paid (LN539). */
const OPEN_REMOVAL = { kind: "local", msg: { t: "removing", open: true } } as const;
export const OPEN_SALE = { kind: "local", msg: { t: "removing", open: "sell" } } as const;
export const SHUT_REMOVAL = { kind: "local", msg: { t: "removing", open: false } } as const;

/** The name of the control that opens the deck to sell from, as `TAKE_OUT.open` is the removal's. */
export const SELL_OPEN = "sell-open";

/**
 * What is too dear now: a tap says what it lacks at its price, and its words open on a hold. Regression (the look at the
 * stops, 2026-12-23): on a phone a tap opened them over three cards, and LEAVE then took two.
 */
const tooDear = (short: string | null) => (short === null ? {} : { ...whyNot(short), [TAP_WHOLE]: "" });

/** What a price is, said of the action that pays it. */
const costs = (n: number, on: readonly string[]) => (on.length === 0 ? {} : saysAttrs({ what: "costs", of: "gold", n, on }));

/** Her card as it lies on the counter, with what is on it: the bar's number, said as the bar says it. */
function Balance(props: { readonly r: Rect; readonly money: number }) {
  const tip = useTip({ title: `Money: ${props.money}`, line: SPENT_LINE }, { focusable: false, page: "t:money" });
  return (
    <span {...tip} aria-hidden="true" style={placed(props.r)}>
      <Clopper w={props.r.w} balance={props.money} />
    </span>
  );
}

export function Shop(props: Props) {
  const m = props.model;
  const o = pageObs(m)?.inner;
  const page = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const { lever, leaves } = useWayOn(m, props.box);
  const tx = useTextPx();
  useArrives(page, m, "shop", comeTo(m) && m.before!.inner.screen.view !== "fence");
  useKeysGoOn(page);
  if (o === undefined || o.screen.view !== "fence") return <TrainBar model={m} />;
  const s = o.screen;
  const { gold } = o.run;
  const count = pageObs(m)?.count;
  const key = (t: string, test: (a: Record<string, unknown>) => boolean): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && l.action.action.t === t && test(l.action.action as unknown as Record<string, unknown>))?.key ?? null;
  const L = shopLay(props.box, s.cards.length, s.relics, tx);
  const needs = needsOf(m);
  const removal = removalOf(m);
  const sells = sellsOf(m);
  const open = openAt(m);
  const his = brought(leaves, L.back);
  const px = (n: number) => Math.round(n * L.s);
  const side = { px: L.phone ? fitPx("REMOVE A CARD".length, 16, L.remove.w - 12, tx, "display") : px(28), stacked: L.phone };
  const tag = { height: L.phone ? grownPx(18, 14, tx) : "1.4em", fontSize: L.phone ? tx(14) : px(23), padding: L.phone ? "0 9px" : "0 .5em" };
  const off = (away: boolean) => {
    const ms = GOES.falls * paceOf(m.shell);
    return { translate: away ? "104vw 0" : "0 0", visibility: away ? "hidden" : "visible", transition: `translate ${ms}ms cubic-bezier(.5, 0, .3, 1), visibility 0s ${away ? ms : 0}ms` } as const;
  };
  // Over one row of cards the Cash Cow looks on; two rows would leave her legs alone in sight.
  const out = outOver(m);
  const covered = out !== null && benchLay(props.box, out.n, "shop", out.by).rows > 1;
  const at = L.rolls === null ? { x: 0, y: 0 } : { x: 0, y: L.rolls.y };
  const cards = s.cards.map((c, i) => {
    const r = L.cards[i]!;
    const k = c.sold ? null : key("buyCard", (a) => a["card"] === c.card.card);
    return <CardWare key={`${c.card.card}-${i}`} face={c.card} needs={needs(c.card)} uid={2000 + i} r={{ ...r, y: r.y - at.y }} tag={L.prices[i]!.y - r.y} price={c.price} gold={gold} actionKey={k} sold={c.sold} phone={L.phone} />;
  });
  return (
    <>
      <div ref={page} data-region="shop" style={{ position: "absolute", inset: 0 }}>
        <div data-rolls="" style={{ position: "absolute", inset: 0 }}>
          {L.trader !== null && (
            <div style={{ position: "absolute", inset: 0, pointerEvents: "none", ...off(L.phone ? open !== null : covered) }}>
              <Trader r={L.trader} model={m} />
            </div>
          )}
          <div {...his}>
            <NearCar r={L.car} />
          </div>
          {/* What she sells goes off to the right while the car is her deck's, and comes back as it was. */}
          <div inert={open !== null} data-goods="" style={{ position: "absolute", inset: 0, ...off(open !== null) }}>
            <TrainSaid o={pageObs(m)} />
            <div {...his}>
              {L.rolls === null ? (
                <div data-zone={ZONE.shop}>{cards}</div>
              ) : (
                <Rolls r={L.rolls} along zone={ZONE.shop} list={list} length={L.cards.at(-1)!.x + L.cards.at(-1)!.w + 8}>
                  {cards}
                </Rolls>
              )}
              {s.relics.map((r, i) => {
                const f = L.fittings[i]!;
                return <FittingWare key={r.relic} relic={r} count={count} r={f.r} picture={f.picture} words={f.words} tag={f.price} price={r.price} gold={gold} actionKey={r.sold ? null : key("buyRelic", (a) => a["relic"] === r.relic)} sold={r.sold} px={f.px} phone={L.phone} />;
              })}
              {L.purse !== null && <Balance r={L.purse} money={gold} />}
              {removal !== null ? (
                <Opens r={L.remove} {...side} control={TAKE_OUT.open} words={{ title: `Remove a card: ${removal.price}`, line: "Open your deck and pick a card: she takes it off your hands for good. She takes one a visit." }} onOpen={() => props.send(OPEN_REMOVAL)}>
                  <span>REMOVE A CARD</span>
                  <PriceTag n={removal.price} can style={tag} {...costs(removal.price, removal.keys)} />
                </Opens>
              ) : (
                <Shut r={L.remove} {...side} control={TAKE_OUT.open} short={s.removalUsed ? null : shortOf(s.removalPrice, gold)} words={s.removalUsed ? { title: "Card removed", line: "She takes one off your hands a visit." } : { title: `Removing a card costs ${s.removalPrice}`, line: gold < s.removalPrice ? `You have ${gold}.` : "Nothing in your deck can go." }}>
                  <span>{s.removalUsed ? "CARD REMOVED" : "REMOVE A CARD"}</span>
                  {!s.removalUsed && <PriceTag n={s.removalPrice} can={false} {...{ [WHY_AT]: "" }} style={tag} />}
                </Shut>
              )}
              {sells.length > 0 ? (
                <Opens r={L.sell} {...side} control={SELL_OPEN} words={{ title: "Sell a card", line: `${SHE_BUYS} Pick one to see what she pays.` }} onOpen={() => props.send(OPEN_SALE)}>
                  <span>SELL A CARD</span>
                </Opens>
              ) : (
                <Shut r={L.sell} {...side} control={SELL_OPEN} short={null} words={{ title: holdsHers(o.run.deck) ? "Card sold" : "No card to sell", line: SHE_BUYS }}>
                  <span>{holdsHers(o.run.deck) ? "CARD SOLD" : "SELL A CARD"}</span>
                </Shut>
              )}
            </div>
          </div>
          {open === "out" && <RemovalBench {...props} removal={removal!} onBack={() => props.send(SHUT_REMOVAL)} />}
          {open === "sale" && <SaleBench {...props} sells={sells} onBack={() => props.send(SHUT_REMOVAL)} />}
        </div>
      </div>
      {lever}
      <TrainBar model={m} />
    </>
  );
}

/** Whether the deck holds a card she would buy: with none on offer then, she has bought one here. */
const holdsHers = (deck: readonly { readonly rarity: string }[]): boolean => deck.some((c) => c.rarity !== "starter" && c.rarity !== "special");

/** One of the two controls that open her deck on the car. */
function Opens(props: { readonly r: Rect; readonly px: number; readonly stacked: boolean; readonly control: string; readonly words: TipWords; readonly onOpen: () => void; readonly children: React.ReactNode }) {
  return (
    <TipButton words={props.words} data-control={props.control} {...{ [KEYS_AT]: props.control }} onClick={props.onOpen} style={{ ...placed(props.r), ...sideWords(props.stacked), fontSize: props.px }}>
      {!props.stacked && <Straps h={props.r.h} />}
      {props.children}
    </TipButton>
  );
}
/** What each of the two hangs by on a desk, bolted to the foot of the car's side: `h` px tall itself. */
const Straps = (props: { readonly h: number }) => (
  <>
    {["11%", "83%"].map((left) => (
      <span key={left} aria-hidden="true" style={{ position: "absolute", left, bottom: "90%", width: props.h * 0.36, height: props.h * 0.4, zIndex: -2, boxSizing: "border-box", border: "2px solid var(--game-ink-plum-deep)", borderRadius: 3, background: `radial-gradient(circle at 50% ${props.h * 0.13}px, var(--game-ink-plum-deep) 0 ${props.h * 0.06}px, transparent ${props.h * 0.07}px), var(--game-ink-steel)` }} />
    ))}
  </>
);

/** On a phone, over the lever, the price stands under the words. */
const sideWords = (stacked: boolean): CSSProperties => ({ ...SIDE_WORDS, ...(stacked ? { flexDirection: "column", gap: 2, lineHeight: 1 } : {}) });
const SIDE_WORDS = { padding: 0, minWidth: 0, minHeight: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: ".5em", whiteSpace: "nowrap" } as const;

/**
 * The same control while it opens nothing: its money short, or done once already. It keeps its place, and says why.
 * Regressions (players' looks, 2026-12-22 and 2026-12-23): it went once the money ran short and the page under it jumped
 * up; an empty dashed line stood where a card had been taken.
 */
function Shut(props: { readonly r: Rect; readonly px: number; readonly stacked: boolean; readonly control: string; readonly short: string | null; readonly words: TipWords; readonly children: React.ReactNode }) {
  const tip = useTip(props.words);
  return (
    <button type="button" aria-disabled="true" {...{ [KEYS_AT]: props.control }} {...tip} {...tooDear(props.short)} {...press("back")} aria-label={props.words.title} style={{ ...placed(props.r), ...sideWords(props.stacked), fontSize: props.px, color: "var(--game-ink-bone-dim)" }}>
      {!props.stacked && <Straps h={props.r.h} />}
      {props.children}
    </button>
  );
}

/** What a phone's card says of its kind in its tooltip, where the face draws no kind tag for a tap to land on. */
export const kindSays = (kind: string): string => (KINDS[kind] === undefined ? "" : `${kind[0]!.toUpperCase()}${kind.slice(1)}: ${KINDS[kind]} `);

/** SOLD on the deck's edge, where the price of what stood there was. The second of two quick presses on what stood there opens nothing of it. */
function Sold(props: { readonly name: string; readonly at: string; readonly x: number; readonly y: number }) {
  useOpenedByPress();
  const tip = useTip({ title: "Sold", line: `${props.name}: bought already.` });
  return (
    <Tag can={false} {...tip} {...{ [KEYS_AT]: props.at }} role="img" aria-label={`Sold: ${props.name}`} style={{ position: "absolute", left: props.x, top: props.y, translate: "-50% 0" }}>
      SOLD
    </Tag>
  );
}

/** A card on her deck: the whole of it, down to its price, is what buys it. */
function CardWare(props: { readonly face: CardFaceView; readonly needs: readonly NeedSign[]; readonly uid: number; readonly r: Rect; readonly tag: number; readonly price: number; readonly gold: number; readonly actionKey: ActionKey | null; readonly sold: boolean; readonly phone: boolean }) {
  const { face, r, price, gold } = props;
  const can = props.actionKey !== null;
  const tx = useTextPx();
  const card = useRef<HTMLSpanElement>(null);
  const over = { anchor: () => card.current };
  const buy = useTip({ title: `Buy ${cardLabel(face)} for ${price}`, line: `${props.phone ? kindSays(face.type) : ""}It goes into your deck.` }, over);
  const short = useTip({ title: `${cardLabel(face)} costs ${price}`, line: `You have ${gold}.` }, over);
  const place = `card:${props.uid}`;
  if (props.sold) return <Sold name={cardLabel(face)} at={place} x={r.x + r.w / 2} y={r.y + props.tag} />;
  const rises = RISES[props.phone ? "phone" : "desk"];
  const inside = (
    <>
      <Reach by={card} h={r.h} rises={rises} />
      <span data-forward="" style={{ position: "absolute", left: 0, top: 0, width: r.w, height: r.h, ["--rises" as string]: `${-rises}px` }}>
        <Offered signs={props.needs}>
          <Card face={faceOf(face, props.uid)} w={r.w} h={r.h} zone={ZONE.shop} tips kindWord={false} pick />
        </Offered>
      </span>
      <PriceTag n={price} can={can} {...{ [WHY_AT]: "" }} {...costs(price, can ? [props.actionKey!] : [])} style={{ position: "absolute", left: "50%", top: props.tag, translate: "-50% 0" }} />
    </>
  );
  const at = { ...WARE, left: r.x, top: r.y, width: r.w, height: props.tag + (props.phone ? grownPx(24, 15.5, tx) : grownPx(36, 24, tx)) };
  if (!can)
    return (
      <span {...short} {...tooDear(shortOf(price, gold))} role="img" aria-label={`${cardLabel(face)} costs ${price}`} style={at}>
        {inside}
      </span>
    );
  return (
    <ActionButton actionKey={props.actionKey} tip={buy} attrs={{ "data-ware": "", [KEYS_AT]: place }} style={at}>
      {inside}
    </ActionButton>
  );
}

/** A fitting: its plate on the car's side, with the thing itself and its price at the left and its words beside them, read before it is bought. */
function FittingWare(props: { readonly relic: { readonly relic: string; readonly name: string; readonly text: string }; readonly count: TrainCount | undefined; readonly r: Rect; readonly picture: Rect; readonly words: number; readonly tag: { readonly x: number; readonly y: number }; readonly price: number; readonly gold: number; readonly actionKey: ActionKey | null; readonly sold: boolean; readonly px: { readonly name: number; readonly words: number }; readonly phone: boolean }) {
  const { relic, r, picture, price, gold, phone, px } = props;
  const on = PLATE[phone ? "phone" : "desk"];
  const can = props.actionKey !== null;
  const page = { page: `r:${relic.relic}` };
  const says = (title: string, line: string): TipWords => withFitting({ title, line }, props.count, relic.relic);
  const buy = useTip(says(`Buy ${relic.name} for ${price}`, `Bolt this ${RELIC} on for the rest of the run.`), page);
  const short = useTip(says(`${relic.name} costs ${price}`, `You have ${gold}.`), page);
  const place = `relic:${relic.relic}`;
  if (props.sold) return <Sold name={relic.name} at={place} x={r.x + props.tag.x} y={r.y + props.tag.y} />;
  const inside = (
    <>
      <span data-fitting-plate="" style={{ ...ON_PLATE, position: "absolute", inset: 0, padding: `${on.top}px ${on.right}px 0 ${props.words}px`, borderWidth: on.border }}>
        <span className="display" style={{ display: "block", fontSize: px.name, lineHeight: 1.05, marginBottom: 3 }}>
          {relic.name}
        </span>
        <span data-words="rules" style={{ display: "block", fontSize: px.words, lineHeight: PLATE.line }}>
          <RulesText text={relic.text} size={14} tips={!phone} />
        </span>
      </span>
      <FittingPicture relic={relic.relic} r={picture} />
      <PriceTag n={price} can={can} {...{ [WHY_AT]: "" }} {...costs(price, can ? [props.actionKey!] : [])} style={{ position: "absolute", left: props.tag.x, top: props.tag.y, translate: "-50% 0", ...(phone ? { height: grown(on.price, 14), padding: "0 11px", fontSize: asText(14) } : {}) }} />
    </>
  );
  if (!can)
    return (
      <span {...short} {...tooDear(shortOf(price, gold))} data-offer={`relic/${relic.relic}`} role="img" aria-label={`${relic.name} costs ${price}`} style={{ ...WARE, ...placed(r) }}>
        {inside}
      </span>
    );
  return (
    <ActionButton actionKey={props.actionKey} tip={buy} attrs={{ "data-ware": "fitting", "data-offer": `relic/${relic.relic}`, [KEYS_AT]: place }} style={{ ...WARE, ...placed(r) }}>
      {inside}
    </ActionButton>
  );
}
const ON_PLATE = { boxSizing: "border-box", overflow: "hidden", background: "var(--game-ink-bone)", color: "var(--game-ink-plum)", border: "2px solid var(--game-ink-plum-deep)", borderRadius: 6, whiteSpace: "normal", fontFamily: "var(--font-body)", letterSpacing: "normal", wordSpacing: "normal", textTransform: "none" } as const;

const FittingPicture = (props: { readonly relic: string; readonly r: Rect }) => (
  <span data-forward="" aria-hidden="true" style={{ position: "absolute", left: props.r.x, top: props.r.y, width: props.r.w, height: props.r.h, ["--rises" as string]: `${-RISES.desk}px` }}>
    <Art artKey={`relic/${props.relic}`} w={Math.round(props.r.w)} h={Math.round(props.r.h)} fit="contain" style={{ objectPosition: "50% 100%" }} />
  </span>
);


