// The bench's pages between fights on the phone form, drawn from the template's model (views.tsx `asTemplate`): the
// run bar at PHONE.bar, a body under it that scrolls (with the shell's ScrollMore cue) where a page holds more than a
// short box shows, cards sized to the box's height, every control a tap's size. The run layer is the act's map where
// the run is travelled on one (the shell's RunMap, sized to the box), else the template's dig grid in smaller cells.
// The ending and the deck's drawer are the template's: they already fit a phone's box and the shell's drawer sheet.

import type { ReactNode } from "react";
import { useRef } from "react";
import type { CardFaceView } from "../../../../core/src/index.ts";
import type { ActionKey, Legal, ViewProps } from "../../../src/game.ts";
import { PHONE } from "../../../src/theme/css.ts";
import { ActionButton } from "../../../src/ui/Button.tsx";
import { Card } from "../../../src/ui/card/Card.tsx";
import { Glyph } from "../../../src/ui/Glyph.tsx";
import { ThingOffer, phoneOfferWidth } from "../../../src/ui/Offer.tsx";
import { BarItem, RunBar } from "../../../src/ui/RunBar.tsx";
import { RunMap } from "../../../src/ui/RunMap.tsx";
import { ScrollMore } from "../../../src/ui/ScrollMore.tsx";
import { useTip } from "../../../src/ui/Tip.tsx";
import { valueField } from "../../../src/ui/plate/PlateParts.tsx";
import type { Cell, Model, Shape } from "../../../../../harness/scaffold/client/engine.tsx";
import { Held } from "../../../../../harness/scaffold/client/fight.tsx";
import { AheadRow, BehindItem, COLS, MARKS, layerOf, mapGlyphs, stopsOpen } from "../../../../../harness/scaffold/client/grid.tsx";
import { HERO, faceOf } from "../../../../../harness/scaffold/client/table.tsx";
import { MapButton, removalEnds } from "../../../../../harness/scaffold/client/views.tsx";

type Props = ViewProps<Shape>;

/** A card's whole face at most (the desk's offered card), and the small face of a deck laid out to scroll. */
const CARD = { w: 152, h: 212 } as const;
const SMALL = { w: 96, h: 134 } as const;

const pageObs = (m: Model) => m.shown ?? m.obs;

/** The body's room under the bar, inside its margins. */
const room = (props: Props) => ({ w: props.box.size.w - 2 * PHONE.edge, h: props.box.size.h - PHONE.bar - 2 * PHONE.edge });

function Bar(props: Props) {
  const o = pageObs(props.model);
  if (o === null) return null;
  const hp = props.model.view?.hp ?? o.run.hp;
  return (
    <RunBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: PHONE.bar }}
      left={<BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp} of ${o.run.maxHp}`, line: "At 0 the run is over." }} />}
      right={
        <>
          <BarItem glyph="gold" n={o.run.gold} valueOf="gold" label={`Gold ${o.run.gold}`} tip={{ title: `${o.run.gold} gold`, line: "Spent between fights." }} />
          <BarItem glyph="deck" n={o.run.deck.length} valueOf="deck" label={`Deck ${o.run.deck.length}`} control="deck" onClick={() => props.send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${o.run.deck.length} cards`, line: "Every card you own." }} />
          <Held o={o} />
          <BehindItem o={o} />
          {o.run.map !== undefined && <MapButton send={props.send} />}
        </>
      }
      variant={o.run.tuning?.name ?? null}
    />
  );
}

/** The page under the bar: a column that scrolls where it holds more than the box shows, the cue under it. */
function Body(props: { readonly region: string; readonly children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  return (
    <div className="col" style={{ position: "absolute", left: 0, right: 0, top: PHONE.bar, bottom: 0 }}>
      <div ref={list} data-region={props.region} className="col" style={{ flex: 1, minHeight: 0, overflowY: "auto", alignItems: "center", justifyContent: "safe center", gap: PHONE.gap, padding: PHONE.edge }}>
        {props.children}
      </div>
      <ScrollMore list={list} name={props.region} />
    </div>
  );
}

/** A chassis action's name on its button: the template's words (views.tsx `nameOf`). */
function nameOf(k: string): string {
  const [t, arg] = k.split(":");
  switch (t) {
    case "follow":
      return "FOLLOW";
    case "walkBeat":
      return "WALK";
    case "offDuty":
      return (arg ?? "").toUpperCase();
    case "skipCard":
      return "SKIP";
    case "leaveFence":
    case "leaveRelic":
      return "LEAVE";
    case "finishStudy":
      return "DONE";
    case "removeCard":
      return "REMOVE";
    default:
      return (t ?? k).toUpperCase();
  }
}

/** Every legal action the page draws no card for, a button each, in one row that does not wrap. */
function Actions(props: { readonly legal: readonly Legal<Shape>[]; readonly except?: (l: Legal<Shape>) => boolean; readonly moveOn?: (l: Legal<Shape>) => string | undefined }) {
  return (
    <div className="row" style={{ justifyContent: "center", gap: PHONE.gap, flexShrink: 0 }}>
      {props.legal
        .filter((l) => props.except?.(l) !== true)
        .map((l) => (
          <ActionButton key={l.key} actionKey={l.key} moveOn={props.moveOn?.(l)}>
            <span data-action-label={l.key}>{nameOf(l.key)}</span>
          </ActionButton>
        ))}
    </div>
  );
}

/** Cards offered, each the button that takes it, at `size`; a row that wraps where the page scrolls. */
function Offered(props: { readonly cards: readonly { readonly face: CardFaceView; readonly key: ActionKey | null; readonly uid: number }[]; readonly zone: string; readonly size: { readonly w: number; readonly h: number } }) {
  return (
    <div className="row" data-zone={props.zone} data-glide="" style={{ justifyContent: "center", gap: PHONE.gap, flexShrink: 0 }}>
      {props.cards.map((c) => (
        <ActionButton key={c.uid} actionKey={c.key} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
          <Card face={{ ...faceOf(c.face, c.uid), id: c.face.card }} w={props.size.w} h={props.size.h} zone={props.zone} tips pick />
        </ActionButton>
      ))}
    </div>
  );
}

/** A few cards side by side, as large as the box's height leaves room for under them and a row of buttons. */
function fewCards(props: Props, n: number): { readonly w: number; readonly h: number } {
  const r = room(props);
  const byH = Math.min(CARD.h, r.h - PHONE.tap - PHONE.gap);
  const byW = ((r.w - (n - 1) * PHONE.gap) / Math.max(1, n)) * (CARD.h / CARD.w);
  const h = Math.round(Math.max(SMALL.h, Math.min(byH, byW)));
  return { w: Math.round((h * CARD.w) / CARD.h), h };
}

const cellSize = (h: number, ahead: boolean): number => Math.round(Math.max(PHONE.tap + 4, Math.min(64, (h - (ahead ? 32 + PHONE.gap : 0) - 2 * PHONE.gap) / 3)));

/** The dig grid on the phone: the last row dug, the row being dug and one solid row, in cells a tap's size or more. */
function PhoneGrid(props: { readonly model: Model; readonly size: number }) {
  const layer = layerOf(props.model);
  const width = Math.max(COLS, layer.open.length);
  const last = layer.passed.at(-1);
  const s = props.size;
  const box = { width: s, height: s, minWidth: 0, minHeight: 0, padding: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, borderRadius: 4 } as const;
  const solid = (key: number, deep: boolean) => <div key={key} aria-hidden="true" data-cell="solid" style={{ ...box, background: deep ? "var(--game-deep)" : "var(--game-block)", boxShadow: "inset 0 -4px 0 var(--game-deep)" }} />;
  const row = (key: string, cell: (col: number) => ReactNode) => (
    <div key={key} className="row" style={{ gap: PHONE.gap, flexWrap: "nowrap" }}>
      {Array.from({ length: width }, (_, col) => cell(col))}
    </div>
  );
  return (
    <div data-region="grid" className="col" style={{ gap: PHONE.gap, alignItems: "center", flexShrink: 0 }}>
      {last !== undefined && row("above", (col) => (col === last.col ? <Hollow key={col} cell={last} size={s} /> : solid(col, false)))}
      {row("dig", (col) => {
        const c = layer.open.find((x) => x.place.col === col);
        return c === undefined ? solid(col, false) : <OpenCell key={col} k={c.key} cell={c.place} size={s} />;
      })}
      {row("below", (col) => solid(col, true))}
    </div>
  );
}

function Hollow(props: { readonly cell: Cell; readonly size: number }) {
  const tip = useTip(props.cell.tip);
  return (
    <div {...tip} role="img" aria-label="Dug" data-cell="dug" style={{ width: props.size, height: props.size, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 4, background: "var(--game-hollow)", color: "var(--line)", opacity: 0.7 }}>
      <Glyph name={props.cell.glyph} size={Math.round(props.size * 0.45)} />
    </div>
  );
}

function OpenCell(props: { readonly k: ActionKey; readonly cell: Cell; readonly size: number }) {
  const c = props.cell;
  const tip = useTip(c.tip);
  return (
    <ActionButton actionKey={props.k} tip={tip} moveOn={c.kind === "fight" ? "dig" : undefined} control={`cell-${c.col}`} style={{ width: props.size, height: props.size, minWidth: 0, minHeight: 0, padding: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 2, borderRadius: 4, background: "var(--game-lit)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--line)", textTransform: "none" }}>
      <Glyph name={c.glyph} size={Math.round(props.size * 0.5)} />
      {c.n !== null && (
        <span className="display" data-value-of="rest-heal" style={{ fontSize: "var(--fs-lg)" }}>
          {c.n}
        </span>
      )}
    </ActionButton>
  );
}

/** The run layer in the body's room `h` high: the map sized to it, or what lies ahead over the grid. */
function Layer(props: Props & { readonly h: number }) {
  const layer = layerOf(props.model);
  if (layer.map !== undefined) {
    const act = pageObs(props.model)?.run.act ?? 1;
    return <RunMap map={layer.map} open={stopsOpen(props.model.legal)} w={room(props).w} h={props.h} glyphs={mapGlyphs()} marks={MARKS} backdrop={`map/act${act}`} />;
  }
  return (
    <>
      {layer.ahead !== undefined && <AheadRow ahead={layer.ahead} />}
      <PhoneGrid model={props.model} size={cellSize(props.h, layer.ahead !== undefined)} />
    </>
  );
}

export function PhoneRun(props: Props) {
  return (
    <>
      <Bar {...props} />
      <Body region="run">{pageObs(props.model) !== null && <Layer {...props} h={room(props).h} />}</Body>
    </>
  );
}

export function PhoneRest(props: Props) {
  const heal = props.model.rest?.heal ?? 0;
  const healed = 44;
  return (
    <>
      <Bar {...props} />
      <Body region="rest">
        <span role="img" aria-label={`Healed ${heal}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: "var(--fs-xl)", height: healed, flexShrink: 0 }}>
          <Glyph name="rest" size={36} />
          <span>+{heal}</span>
        </span>
        {pageObs(props.model) !== null && <Layer {...props} h={room(props).h - healed - PHONE.gap} />}
      </Body>
    </>
  );
}

export function PhoneReward(props: Props) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const take = (card: string) => legal.find((l) => l.action.t === "takeCard" && l.action.card === card)?.key ?? null;
  const keep = (relic: string) => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const relics = choice !== null && choice.choice !== "card" ? choice.options : [];
  return (
    <>
      <Bar {...props} />
      <Body region="reward">
        {choice?.choice === "card" && <Offered zone="reward" size={fewCards(props, choice.options.length)} cards={choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: 1000 + i }))} />}
        {relics.length > 0 && (
          <div data-region="options" className="row" style={{ width: "100%", gap: PHONE.gap, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap", flexShrink: 0 }}>
            {relics.map((r) => (
              <ThingOffer key={r.relic} thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} actionKey={keep(r.relic)} width={Math.min(phoneOfferWidth(relics.length), (room(props).w - (relics.length - 1) * PHONE.gap) / relics.length)} take={{ title: `Take ${r.name}`, line: "It works for the rest of the run." }} moveOn="relic" />
            ))}
          </div>
        )}
        <Actions legal={legal} except={(l) => l.action.t === "takeCard" || l.action.t === "takeRelic"} moveOn={(l) => (l.action.t === "skipCard" ? "skip" : l.action.t === "leaveRelic" ? "leave" : undefined)} />
      </Body>
    </>
  );
}

export function PhoneFence(props: Props) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const buy = (card: string) => legal.find((l) => l.action.t === "buyCard" && l.action.card === card)?.key ?? null;
  const remove = (uid: number) => legal.find((l) => l.action.t === "removeCard" && l.action.card === uid)?.key ?? null;
  const fence = o?.screen.view === "fence" ? o.screen : null;
  return (
    <>
      <Bar {...props} />
      <Body region="fence">
        <Actions legal={legal} except={(l) => l.action.t === "buyCard" || l.action.t === "removeCard"} moveOn={(l) => (l.action.t === "leaveFence" ? "leave" : undefined)} />
        {fence !== null && <Offered zone="shop" size={SMALL} cards={fence.cards.map((c, i) => ({ face: c.card, key: c.sold ? null : buy(c.card.card), uid: 2000 + i }))} />}
        {fence !== null && !fence.removalUsed && o !== null && (
          <>
            <Price n={fence.removalPrice} ends={removalEnds(fence, o.run.gold)} />
            <Offered zone="remove" size={SMALL} cards={o.run.deck.map((c) => ({ face: c, key: remove(c.uid), uid: c.uid }))} />
          </>
        )}
      </Body>
    </>
  );
}

/** What a removal costs, and where it leaves nothing to pay for, that it ends the visit (the template's `Price`). */
function Price(props: { readonly n: number; readonly ends: boolean }) {
  const tip = useTip({ title: `Remove a card: ${props.n} gold`, line: props.ends ? "Pick a card of your deck to take it out. Then nothing here is left that you can pay for, so your visit ends." : "Pick a card of your deck to take it out." });
  return (
    <span className="row" style={{ alignItems: "center", gap: PHONE.gap, flexShrink: 0 }}>
      <span {...tip} role="img" aria-label={`Remove a card for ${props.n} gold`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-lg)", minHeight: PHONE.tap }}>
        <Glyph name="junk" size={22} />
        <Glyph name="gold" size={22} />
        <span>{props.n}</span>
      </span>
      {props.ends && <span data-removal-ends="true">Ends your visit</span>}
    </span>
  );
}

export function PhoneStudy(props: Props) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const up = (uid: number) => legal.find((l) => l.action.t === "upgrade" && l.action.card === uid)?.key ?? null;
  const back = o?.screen.view === "study" && o.screen.back === true;
  const finish = legal.find((l) => l.action.t === "finishStudy");
  return (
    <>
      <Bar {...props} />
      <Body region="study">
        <div className="row" style={{ gap: PHONE.gap, flexShrink: 0 }}>
          <Actions legal={legal} except={(l) => l.action.t === "upgrade" || (back && l.action.t === "finishStudy")} moveOn={(l) => (l.action.t === "finishStudy" ? "done" : undefined)} />
          {back && finish !== undefined && <ActionButton actionKey={finish.key}>BACK</ActionButton>}
        </div>
        {o?.screen.view === "study" && <Offered zone="study" size={SMALL} cards={o.screen.upgrades.map((c) => ({ face: c, key: up(c.uid), uid: c.uid }))} />}
      </Body>
    </>
  );
}

/** The act's map in the drawer's sheet (Drawer.tsx `drawerWidth(true)`), as wide as the sheet and the box's height. */
export function PhoneMapDrawer(props: Props) {
  const map = layerOf(props.model).map;
  if (map === undefined) return null;
  const w = Math.round(Math.max(360, props.box.size.w * 0.64)) - 2 * PHONE.edge - 8;
  return <RunMap map={map} open={{}} w={w} h={props.box.size.h - 72} glyphs={mapGlyphs()} marks={MARKS} backdrop={`map/act${props.model.obs?.run.act ?? 1}`} />;
}
