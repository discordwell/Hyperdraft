// The template's pages (packages/shell/src/game.ts `Views`) on the chassis's screens: the run layer between fights (a
// grid dug down through, grid.tsx, or the act's map), the fight (fight.tsx, over the stage), the reward, a rest, the
// services (the Fence, Study and an event, event.tsx), the ending, the deck and map drawers, and a scene the run plays over any of them.
// Plain pages from the shell's parts: a T7 replaces each with the game's own, one at a time. Every legal action has one
// control on its page.

import type { ReactNode } from "react";
import { useCallback, useState } from "react";
import type { CardFaceView, CardId, FenceView, Observation } from "../../../packages/core/src/index.ts";
import { onMap, relicsOffered } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { ActionKey, Legal, Rect, Route, StageScene, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { EndingParts } from "../../../packages/shell/src/app/Ending.tsx";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { ActionButton, TipButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { TAKE_OUT, TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { Model, Shape } from "./engine.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { EventPage, eventOf } from "./event.tsx";
import { Fight, Held, endTurnKey, framedOf } from "./fight.tsx";
import { AheadRow, BehindItem, DigGrid, MARKS, layerOf, mapGlyphs, stopsOpen } from "./grid.tsx";
import type { MapDirection } from "../../../packages/shell/src/ui/RunMap.tsx";
import { RunMap } from "../../../packages/shell/src/ui/RunMap.tsx";
import { BAR_H, HERO, encounterOf, enemyId, faceOf, layoutOf, weightOf } from "./table.tsx";
import { LIFTS } from "./art.tsx";

type Props = ViewProps<Shape>;

const CARD = { w: 200, h: 279 } as const;
const SMALL = { w: 120, h: 167 } as const;

/** Which way the map runs: "up", a climb with the last fight at the top; "down", a way into something; "across", a journey. */
const MAP_RUNS: MapDirection = "up";

/** The page's observation: the one presented (a step's first, until a cut). */
const pageObs = (m: Model) => m.shown ?? m.obs;

/** A page's dress, where its game has one: the views below read it through `viewsOf`. */
type Dressed = Props & { readonly dress: Dress | null };

/** The run bar on a page between fights: health, gold, the deck. */
export function Bar(props: Dressed) {
  const o = pageObs(props.model);
  if (o === null) return null;
  const hp = props.model.view?.hp ?? o.run.hp;
  const dress = props.dress;
  return (
    <RunBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: framedOf(dress, props.box, o)?.bar ?? BAR_H }}
      {...(dress === null ? {} : { dress: dress.bar(o), middle: dress.middle?.(o) })}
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

/** Opens the act's map over the page (the map drawer), from any page of a run travelled on one. */
export function MapButton(props: { readonly send: Props["send"] }) {
  return <BarItem glyph="map" valueOf={undefined} label="Map" control="map" onClick={() => props.send({ kind: "drawer", open: "map" })} tip={{ title: "The map", line: "Every stop of the act and the paths between them." }} />;
}

/** A page's body under the bar: the whole page under it, or the frame's window. */
export function Body(props: { readonly region: string; readonly children: ReactNode; readonly window?: Rect | null }) {
  const w = props.window ?? null;
  return (
    <div data-region={props.region} className="col" style={{ position: "absolute", ...(w === null ? { left: 0, right: 0, top: 36, bottom: 0 } : { left: w.x, top: w.y, width: w.w, height: w.h }), alignItems: "center", justifyContent: "center", gap: 20, padding: 24 }}>
      {props.children}
    </div>
  );
}

/** What a page is for, in a few words, and a line under it. */
function Heading(props: { readonly children: ReactNode; readonly line?: ReactNode }) {
  return (
    <div style={{ textAlign: "center" }}>
      <h1 className="display" style={{ fontSize: "var(--fs-title)", margin: 0 }}>{props.children}</h1>
      {props.line !== undefined && <p style={{ margin: "6px 0 0", fontSize: "var(--fs-lg)", opacity: 0.85 }}>{props.line}</p>}
    </div>
  );
}

/** The frame's window for a page of the run, or null with no dress. */
const windowOf = (props: Dressed): Rect | null => (props.dress === null ? null : props.dress.frame.window(props.box));

/** Every legal action the page draws no card for, as a button with its name. */
export function Actions(props: { readonly legal: readonly Legal<Shape>[]; readonly except?: (l: Legal<Shape>) => boolean; readonly moveOn?: (l: Legal<Shape>) => string | undefined }) {
  return (
    <div className="row" style={{ justifyContent: "center", gap: 10 }}>
      {props.legal
        .filter((l) => props.except?.(l) !== true)
        .map((l) => (
          <ActionButton key={l.key} actionKey={l.key} moveOn={props.moveOn?.(l)}>
            <ActionName k={l.key} />
          </ActionButton>
        ))}
    </div>
  );
}

/** An action's name as the engine says it (the button's own label). */
function ActionName(props: { readonly k: ActionKey }) {
  return <span data-action-label={props.k}>{nameOf(props.k)}</span>;
}

/** A short label for a chassis action key: what it does, in a word or two. */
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

/** Offered cards, each a button that takes it, drawn as the hand draws them. */
export function Offered(props: { readonly cards: readonly { readonly face: CardFaceView; readonly key: ActionKey | null; readonly uid: number; readonly price?: number; readonly full?: number | undefined; readonly sold?: boolean; readonly was?: CardFaceView }[]; readonly zone: string; readonly small?: boolean }) {
  // A few cards are drawn large; a whole deck small, in rows of a fixed width, so the page's controls stay on screen
  // and a new window size never moves a card to another row.
  const small = props.small === true || props.cards.length > 5;
  const size = small ? SMALL : CARD;
  return (
    <div className="row" data-zone={props.zone} data-glide="" style={{ justifyContent: "center", gap: small ? 10 : 18, width: small ? (SMALL.w + 10) * 8 : undefined }}>
      {props.cards.map((c) => (
        <span key={c.uid} className="col" style={{ alignItems: "center", gap: 6, opacity: c.sold === true ? 0.35 : 1 }}>
          <ActionButton actionKey={c.key} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
            <Card face={faceOf(c.face, c.uid)} w={size.w} h={size.h} zone={props.zone} tips />
          </ActionButton>
          {c.price !== undefined && <Tag price={c.price} full={c.full} sold={c.sold === true} can={c.key !== null} />}
        </span>
      ))}
    </div>
  );
}

/** What a thing for sale costs, under it; at half price, after what it would cost, struck out. */
const Tag = (props: { readonly price: number; readonly full?: number | undefined; readonly sold: boolean; readonly can: boolean }) => (
  <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-xl)", opacity: props.sold || props.can ? 1 : 0.5 }}>
    {props.sold ? "SOLD" : <><Glyph name="gold" size={20} />{props.full !== undefined && <s aria-label={`was ${props.full}`} style={{ opacity: 0.6, fontSize: "var(--fs-lg)" }}>{props.full}</s>}<span style={props.full === undefined ? undefined : { color: "var(--focus)" }}>{props.price}</span></>}
  </span>
);

/** The run layer: the grid dug down through, one cell a legal action (grid.tsx). */
function Run(props: Dressed) {
  const o = pageObs(props.model);
  return (
    <>
      <Bar {...props} />
      <Body region="run" window={windowOf(props)}>{o !== null && <Layer {...props} />}</Body>
    </>
  );
}

/**
 * The run layer: the act's map where the run is travelled on one (the shell's RunMap, over the picture of the act's
 * place, `map/act<n>` in the art table), else the grid dug down through.
 */
function Layer(props: Dressed) {
  const layer = layerOf(props.model);
  if (layer.map === undefined)
    return (
      <div className="col" style={{ gap: 12, alignItems: "center" }}>
        {layer.ahead !== undefined && <AheadRow ahead={layer.ahead} />}
        <DigGrid layer={layer} />
      </div>
    );
  if (props.model.legal.some((l) => l.action.t === "offDuty")) return <RestChoice {...props} />;
  const act = pageObs(props.model)?.run.act ?? 1;
  const w = windowOf(props);
  return <RunMap map={layer.map} open={stopsOpen(props.model.legal)} w={(w?.w ?? props.box.size.w) - 48} h={(w?.h ?? props.box.size.h - 36) - 48} glyphs={mapGlyphs()} marks={MARKS} direction={MAP_RUNS} backdrop={`map/act${act}`} />;
}

/** A rest stop: heal, or work on a card. */
function RestChoice(props: Dressed) {
  const o = pageObs(props.model);
  if (o === null || o.screen.view !== "board") return null;
  const heals = o.screen.restHeals;
  const does = (what: string): ActionKey | null => props.model.legal.find((l) => l.action.t === "offDuty" && l.action.what === what)?.key ?? null;
  return (
    <>
      <Heading>Rest</Heading>
      <div className="row" style={{ gap: 18, justifyContent: "center" }}>
        <ActionButton actionKey={does("rest")} moveOn="rest" style={{ width: 320, padding: 24, textTransform: "none" }}><span className="display" style={{ fontSize: "var(--fs-xl)" }}>Sleep: heal {heals}</span></ActionButton>
        <ActionButton actionKey={does("study")} moveOn="study" style={{ width: 320, padding: 24, textTransform: "none" }}><span className="display" style={{ fontSize: "var(--fs-xl)" }}>Upgrade a card</span></ActionButton>
      </div>
    </>
  );
}

/** The act's map, opened over any page (the deck's drawer's kin): looked at, nothing taken from it. */
function MapDrawer(props: Props) {
  const map = layerOf(props.model).map;
  if (map === undefined) return null;
  // The drawer is a column at the page's side (the shell's Drawer, at most 384 wide): the map is drawn to its width.
  return <RunMap map={map} open={{}} w={320} h={Math.max(480, props.box.size.h - 140)} glyphs={mapGlyphs()} marks={MARKS} direction={MAP_RUNS} backdrop={`map/act${props.model.obs?.run.act ?? 1}`} />;
}

/** A rest just taken: what it healed, over the grid's next row, whose cells go on from it. */
function Rest(props: Dressed) {
  const o = pageObs(props.model);
  const heal = props.model.rest?.heal ?? 0;
  return (
    <>
      <Bar {...props} />
      <Body region="rest" window={windowOf(props)}>
        <span role="img" aria-label={`Healed ${heal}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 12, fontSize: "var(--fs-title)" }}>
          <Glyph name="rest" size={64} />
          <span>+{heal}</span>
        </span>
        {o !== null && <Layer {...props} />}
      </Body>
    </>
  );
}

function Reward(props: Dressed) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const take = (card: string) => legal.find((l) => l.action.t === "takeCard" && l.action.card === card)?.key ?? null;
  const keep = (relic: string) => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const relics = choice === null ? [] : relicsOffered(choice);
  return (
    <>
      <Bar {...props} />
      <Body region="reward" window={windowOf(props)}>
        <Heading>{choice?.choice === "card" ? "Take a card" : "Take one"}</Heading>
        {choice?.choice === "card" && <Offered zone="reward" cards={choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: 1000 + i }))} />}
        {/* A relic offered (a harder fight's, a boss's, a prize's): its picture, name and what it does, the button that takes it. */}
        {relics.length > 0 && (
          <div data-region="options" className="row" style={{ width: "100%", gap: 18, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap" }}>
            {relics.map((r) => (
              <ThingOffer key={r.relic} thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} actionKey={keep(r.relic)} width={offerWidth(relics.length)} take={{ title: `Take ${r.name}`, line: "It works for the rest of the run." }} moveOn="relic" />
            ))}
          </div>
        )}
        <Actions legal={legal} except={(l) => l.action.t === "takeCard" || l.action.t === "takeRelic"} moveOn={(l) => (l.action.t === "skipCard" ? "skip" : l.action.t === "leaveRelic" ? "leave" : undefined)} />
      </Body>
    </>
  );
}

/**
 * Whether taking a card out leaves nothing here the player can pay for, so the visit ends with it (core run/fence.ts
 * `leaveIfOneWay`: on a map, and on a lead board that goes straight on). The removal says so before it is pressed (ask
 * beast T5-shop-remove-ends: the visit ended with no word, the player meaning to buy after).
 */
export function removalEnds(f: FenceView, gold: number): boolean {
  if (f.removalUsed || !(onMap(game) || game.content.oneWay === "on")) return false;
  const left = gold - f.removalPrice;
  return !f.cards.some((c) => !c.sold && c.price <= left) && !f.relics.some((r) => !r.sold && r.price <= left);
}

/** Why a card stays in the deck while others can come out, or null for the shell's own word (core run/fence.ts `removableAt`). */
export function staysWhy(card: CardId, deck: readonly { readonly card: CardId }[]): string | null {
  const type = (id: CardId) => game.content.cards[id]?.type;
  if (type(card) === "junk") return "Nothing takes it out of your deck.";
  return type(card) === "attack" && deck.filter((c) => type(c.card) === "attack").length === 1 ? "It's your last attack." : null;
}

/** The shop, and over it the deck to take a card out of (the shell's TakeOut), which leaves the page under it out of reach. */
function Fence(props: Dressed) {
  const [taking, setTaking] = useState(false);
  const shut = useCallback(() => setTaking(false), []);
  const o = pageObs(props.model);
  const legal = props.model.legal;
  if (o === null || o.screen.view !== "fence") return null;
  const shop = o.screen;
  const buy = (card: string) => legal.find((l) => l.action.t === "buyCard" && l.action.card === card)?.key ?? null;
  const buyRelic = (relic: string) => legal.find((l) => l.action.t === "buyRelic" && l.action.relic === relic)?.key ?? null;
  const remove = (uid: unknown) => legal.find((l) => l.action.t === "removeCard" && l.action.card === uid)?.key ?? null;
  const can = !shop.removalUsed && o.run.gold >= shop.removalPrice;
  const ends = can && removalEnds(shop, o.run.gold);
  const open = taking && can;
  return (
    <>
      <div inert={open} style={{ display: "contents" }}>
        <Bar {...props} />
        <Body region="fence" window={windowOf(props)}>
          <Heading>Shop</Heading>
          <Offered zone="shop" cards={shop.cards.map((c, i) => ({ face: c.card, key: c.sold ? null : buy(c.card.card), uid: 2000 + i, price: c.price, full: c.full, sold: c.sold }))} />
          {shop.relics.length > 0 && (
            <div className="row" style={{ gap: 18, justifyContent: "center" }}>
              {shop.relics.map((r) => (
                <span key={r.relic} className="col" style={{ alignItems: "center", gap: 6, opacity: r.sold ? 0.35 : 1 }}>
                  <span className="row" style={{ width: offerWidth(3) }}>
                    <ThingOffer thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} actionKey={r.sold ? null : buyRelic(r.relic)} width={offerWidth(3)} take={{ title: `Buy ${r.name}: ${r.price} gold`, line: "It works for the rest of the run." }} />
                  </span>
                  <Tag price={r.price} sold={r.sold} can={buyRelic(r.relic) !== null} />
                </span>
              ))}
            </div>
          )}
          <div className="row" style={{ gap: 16, justifyContent: "center" }}>
            <OpenDeck price={shop.removalPrice} can={can} used={shop.removalUsed} ends={ends} onOpen={() => setTaking(true)} />
            <Actions legal={legal} except={(l) => l.action.t === "buyCard" || l.action.t === "buyRelic" || l.action.t === "removeCard"} moveOn={(l) => (l.action.t === "leaveFence" ? "leave" : undefined)} />
          </div>
        </Body>
      </div>
      {open && (
        <TakeOut
          top={framedOf(props.dress, props.box, o)?.bar ?? BAR_H}
          zone="remove"
          cards={o.run.deck.map((c) => ({ uid: c.uid, face: faceOf(c), key: remove(c.uid), why: staysWhy(c.card, o.run.deck) }))}
          words={{ ask: "Which one goes?", gone: ends ? "Gone for good. Nothing else here is in your reach, so your visit ends." : "Gone for the rest of the run.", take: "Take it out" }}
          price={<><Glyph name="gold" size={18} />{shop.removalPrice}</>}
          onBack={shut}
        />
      )}
    </>
  );
}

/** The card whose tile stands for this one's: the first like it. */
export function tileOf(deck: readonly { readonly uid: unknown; readonly name: string; readonly text: string }[], uid: number): number {
  const c = deck.find((x) => x.uid === uid);
  return (deck.find((x) => x.name === c?.name && x.text === c?.text)?.uid as number | undefined) ?? uid;
}

/** Opens the deck to take a card out of: its price, and whether the visit ends with it. */
function OpenDeck(props: { readonly price: number; readonly can: boolean; readonly used: boolean; readonly ends: boolean; readonly onOpen: () => void }) {
  const tip = useTip({ title: `Take a card out: ${props.price} gold`, line: props.used ? "Done here once already." : !props.can ? "You can't pay for it." : props.ends ? "Then nothing here is left that you can pay for, so your visit ends." : "Look through your deck and pick one. Looking is free." });
  return (
    <UiButton control={TAKE_OUT.open} tip={tip} label={`Take a card out of your deck for ${props.price} gold`} disabled={!props.can} onClick={props.onOpen} {...(props.ends ? { attrs: { "data-removal-ends": "true" } } : {})}>
      <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}><Glyph name="junk" size={20} />TAKE A CARD OUT <Glyph name="gold" size={18} />{props.price}</span>
    </UiButton>
  );
}

/** One of each card of a deck: like cards stand once. */
function eachOnce<C extends { readonly name: string; readonly text: string }>(deck: readonly C[]): readonly C[] {
  return deck.filter((c, i) => deck.findIndex((x) => x.name === c.name && x.text === c.text) === i);
}

/** What a removal costs: the gold glyph and the number, and, where it leaves nothing to pay for, that it ends the visit. */
export function Price(props: { readonly n: number; readonly ends: boolean }) {
  const tip = useTip({ title: `Remove a card: ${props.n} gold`, line: props.ends ? "Pick a card of your deck to take it out. Then nothing here is left that you can pay for, so your visit ends." : "Pick a card of your deck to take it out." });
  return (
    <span className="col" style={{ alignItems: "center", gap: 2 }}>
      <span {...tip} role="img" aria-label={`Remove a card for ${props.n} gold`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-lg)" }}>
        <Glyph name="junk" size={22} />
        <Glyph name="gold" size={22} />
        <span>{props.n}</span>
      </span>
      {props.ends && <span data-removal-ends="true">Ends your visit</span>}
    </span>
  );
}

function Study(props: Dressed) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const up = (uid: number) => legal.find((l) => l.action.t === "upgrade" && l.action.card === uid)?.key ?? null;
  const back = o?.screen.view === "study" && o.screen.back === true;
  const finish = legal.find((l) => l.action.t === "finishStudy");
  return (
    <>
      <Bar {...props} />
      <Body region="study" window={windowOf(props)}>
        {o?.screen.view === "study" && <Heading line="Each is shown as it would be. Hold a card with the right button to see it as it is.">{o.screen.left === 1 ? "Upgrade a card" : `Upgrade ${o.screen.left} cards`}</Heading>}
        {o?.screen.view === "study" && <Offered zone="study" cards={eachOnce(o.screen.upgrades).map((c) => ({ face: c, key: up(c.uid), uid: c.uid }))} />}
        {/* While no card is fixed at a stop of one thing or another, finishing goes back to its choices (StudyView.back). */}
        <Actions legal={legal} except={(l) => l.action.t === "upgrade" || (back && l.action.t === "finishStudy")} moveOn={(l) => (l.action.t === "finishStudy" ? "done" : undefined)} />
        {back && finish !== undefined && <ActionButton actionKey={finish.key}>BACK</ActionButton>}
      </Body>
    </>
  );
}

/** Something on the road, and a choice with a price (event.tsx). */
function Event(props: Dressed) {
  const at = eventOf(props.model);
  if (at === null) return null;
  return (
    <>
      <Bar {...props} />
      <Body region="event" window={windowOf(props)}>
        <EventPage at={at} phone={props.box.form === "phone"} heading={(name, says) => <Heading line={says}>{name}</Heading>} />
      </Body>
    </>
  );
}

/** What beat him, his wins in a row, one control for the next run and the way to the title: the shell's parts (app/Ending.tsx). */
function Ending(props: Dressed) {
  const o = pageObs(props.model);
  const won = o?.screen.view === "over" && o.screen.result === "won";
  return (
    <Body region="ending" window={windowOf(props)}>
      <EndingParts title={won ? "You won" : "You lost"} />
      <div className="row" data-zone="ended" style={{ justifyContent: "center", gap: 10, maxWidth: Math.min((SMALL.w + 10) * 8, props.box.size.w - 48) }}>
        {eachOnce(o?.run.deck ?? []).map((c) => <Card key={c.uid} face={faceOf(c)} w={SMALL.w} h={SMALL.h} zone="ended" tips />)}
      </div>
    </Body>
  );
}

/** A pile's cards, opened over the fight: the discards, or the cards still to come in no order. */
function Pile(props: Props & { readonly of: "draw" | "discard" }) {
  const o = props.model.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const out = new Set([...enc.hand, ...enc.discard, ...enc.exhausted, ...enc.habits].map((c) => c.uid as unknown as number));
  const cards = props.of === "discard" ? enc.discard : o.run.deck.filter((c) => !out.has(c.uid as unknown as number));
  return (
    <>
      {props.of === "draw" && <p style={{ margin: "4px 0" }}>In no order.</p>}
      <div className="row" data-zone={props.of} style={{ gap: 6, marginTop: 8 }}>
        {[...cards].sort((a, b) => a.name.localeCompare(b.name)).map((c) => <Card key={c.uid} face={faceOf(c)} w={104} h={146} zone={props.of} kindWord={false} />)}
      </div>
    </>
  );
}

function Deck(props: Props) {
  const o = props.model.obs;
  return (
    <div className="row" data-zone="deck" style={{ gap: 6, marginTop: 8 }}>
      {(o?.run.deck ?? []).map((c) => (
        <Card key={c.uid} face={faceOf(c)} w={104} h={146} zone="deck" kindWord={false} />
      ))}
    </div>
  );
}

/** Each picture of the scenes the run plays now (core `MapView.scenes`), in order: its art key, and its lines by who says them. */
export function scenePictures(o: Observation | null): readonly ScenePicture[] {
  return (o?.run.map?.scenes ?? []).flatMap((x) => x.panels.map((p) => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })) })));
}

/**
 * A scene the run plays as it comes to a row of its map, over the page the step left, one picture at a time, in the
 * frame's window or, with no frame, in the page under the bar; CONTINUE goes on, and after the last the page is the
 * player's. The core keeps the scene until the player's next action, so a save taken on it opens on it again.
 */
function SceneOver(props: Dressed) {
  const m = props.model;
  const pictures = scenePictures(pageObs(m));
  const n = Math.min(m.scene, pictures.length - 1);
  const picture = pictures[n];
  if (picture === undefined) return null;
  const { w, h } = props.box.size;
  const rect = windowOf(props) ?? { x: 16, y: BAR_H + 16, w: w - 32, h: h - BAR_H - 32 };
  return <ScenePanel at={{ rect, radius: props.dress?.frame.radius ?? 12 }} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={() => props.send({ kind: "local", msg: { t: "scene" } })} />;
}

/**
 * A rest the run went straight on from (slice.tsx `healedBefore`): over the page it came to, what the rest healed, until
 * it is pressed, so the stop the player chose is seen to happen before the next one's page (ask beast T7-rest-seen).
 */
function RestedOver(props: Dressed) {
  const heal = props.model.rest?.heal ?? 0;
  const { w, h } = props.box.size;
  const rect = windowOf(props) ?? { x: 16, y: BAR_H + 16, w: w - 32, h: h - BAR_H - 32 };
  const tip = useTip({ title: "Go on", line: `You rested and healed ${heal}. Go on to what comes next.` });
  return (
    <UiButton control="go-on" tip={tip} label={`You rest and heal ${heal}. Go on`} onClick={() => props.send({ kind: "local", msg: { t: "restSeen" } })} style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "var(--ground)", color: "var(--paper)", border: "none", zIndex: "var(--z-dialog)" }}>
      <span data-region="rested" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 12, fontSize: "var(--fs-title)" }}>
        <Glyph name="rest" size={64} />
        <span>+{heal}</span>
      </span>
      <span style={{ fontSize: "var(--fs-lg)" }}>You rest. Go on.</span>
    </UiButton>
  );
}

/** Where the model says the page is: the presented observation's screen. */
export function route(m: Model): Route {
  const v = pageObs(m)?.screen.view;
  if (eventOf(m) !== null) return { view: "service", service: "event" };
  switch (v) {
    case "encounter":
      return { view: "fight" };
    case "reward":
      return { view: "reward" };
    case "fence":
    case "study":
      return { view: "service", service: v };
    case "over":
      return { view: "ending" };
    default:
      return m.rest !== null ? { view: "rest" } : { view: "run" };
  }
}

/** What the stage stands in a fight: the hero and each enemy the replay still shows, where the table puts their plates. */
export function scene(m: Model, box: Parameters<Views<Shape>["stage"]>[1], dress: Dress | null = null): StageScene | null {
  const o = pageObs(m);
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = enc.enemies.filter((e) => v !== null && v.enemies.some((x) => x.uid === e.uid));
  const l = layoutOf(box, enemies.map((e) => e.uid), framedOf(dress, box, o));
  const local = (p: { readonly x: number; readonly y: number }) => ({ x: p.x - l.stage.x, y: p.y - l.stage.y });
  return {
    rect: l.stage,
    backdrop: `bg/${enc.case.id}`,
    figures: l.figures.map((f) => {
      const e = enemies.find((x) => enemyId(x.uid) === f.id);
      const art = e === undefined ? "hero" : `enemy/${e.enemy}`;
      return { id: f.id, art, faces: e === undefined ? "right" : "left", feet: local(f.feet), height: f.height, weight: e === undefined ? "medium" : weightOf(e.enemy), kind: "fighter", dark: false, ...(LIFTS[art] === undefined ? {} : { lifts: LIFTS[art] }) };
    }),
    acting: null,
    bandTop: l.bandTop,
  };
}

/** The pages, dressed as `dress` says (dress.tsx), or plain with none. */
export function viewsOf(dress: Dress | null): Views<Shape> {
  const at = (V: (p: Dressed) => ReactNode) => (p: Props) => <V {...p} dress={dress} />;
  // One component for the scene's panel, made once, so a picture is not drawn again at every change of the page.
  const sceneView = at(SceneOver);
  return {
    run: at(Run),
    layer: layerOf,
    fight: at(Fight),
    reward: at(Reward),
    rest: at(Rest),
    services: { fence: at(Fence), study: at(Study), event: at(Event) },
    ending: at(Ending),
    drawers: { deck: Deck, map: MapDrawer, draw: (p) => <Pile {...p} of="draw" />, discard: (p) => <Pile {...p} of="discard" /> },
    route,
    // A scene the run plays now, until the player has gone on from its last picture (page.ts SCENE_OVER, `:<n>` from 1).
    over: (m) => (m.scene < scenePictures(pageObs(m)).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: sceneView } : m.rest !== null && route(m).view !== "rest" ? { name: "rested", view: at(RestedOver) } : null),
    stage: (m, box) => scene(m, box, dress),
    keys,
  };
}

/** E ends the turn with nothing spent. */
const keys: Views<Shape>["keys"] = (e, m, send) => {
  const end = endTurnKey(m.legal);
  if (e.key.toLowerCase() === "e" && end !== null && route(m).view === "fight") {
    send({ kind: "act", key: end });
    return true;
  }
  return false;
};

export const views: Views<Shape> = viewsOf(DRESS);
