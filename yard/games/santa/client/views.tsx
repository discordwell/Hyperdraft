// The template's pages (packages/shell/src/game.ts `Views`) on the chassis's screens: the run layer between fights (a
// grid dug down through, grid.tsx, or the act's map), the fight (fight.tsx, over the stage), the reward, a rest, the
// services (the Fence, Study and an event, event.tsx), the ending, the deck and map drawers, and a scene the run plays over any of them.
// Plain pages from the shell's parts: a game replaces each with its own, one at a time. Every legal action has one
// control on its page.

import type { ReactNode } from "react";
import { useCallback, useState } from "react";
import type { CardFaceView, CardId, FenceView, Observation } from "../../../packages/core/src/index.ts";
import { onMap, relicsOffered } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { ActionKey, Legal, Rect, Route, StageScene, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { ActionButton, TipButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { ListedCard } from "../../../packages/shell/src/ui/CardsBeside.tsx";
import { CardsBeside } from "../../../packages/shell/src/ui/CardsBeside.tsx";
import { Corner } from "../../../packages/shell/src/ui/Corner.tsx";
import { fullDrawer } from "../../../packages/shell/src/ui/Drawer.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { TAKE_OUT, TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { Model, Shape } from "./engine.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { DEVELOPERS } from "../content/developers.ts";
import { DeskPage, deskOf, firstOf, sleeperOf } from "./desk.tsx";
import { EventPage, eventOf } from "./event.tsx";
import { Fight, Held, endTurnKey, framedOf } from "./fight.tsx";
import { AheadRow, BehindItem, DigGrid, layerOf, stopsOpen } from "./grid.tsx";
import { DawnPage } from "./dawn.tsx";
import { moves } from "./ink.tsx";
import { nightOf } from "./people.ts";
import { HourBack, MachinePage, PassPage, TablePage } from "./places.tsx";
import { TitlePage } from "./ridge.tsx";
import { Roofs } from "./roofs.tsx";
import { StablePage, isStable } from "./stable.tsx";
import { BAR_H, HERO, encounterOf, enemyId, faceOf, layoutOf, weightOf } from "./table.tsx";

type Props = ViewProps<Shape>;

const CARD = { w: 200, h: 279 } as const;
const SMALL = { w: 120, h: 167 } as const;

/** The page's observation: the one presented (a step's first, until a cut). */
const pageObs = (m: Model) => m.shown ?? m.obs;

/** A page's dress, where its game has one: the views below read it through `viewsOf`. */
type Dressed = Props & { readonly dress: Dress | null };

/** The run bar on a page between fights: health, gold, what the run holds. */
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
          <Held o={o} />
          <BehindItem o={o} />
        </>
      }
      variant={o.run.tuning?.name ?? null}
    />
  );
}

/** Deck, map, rules and settings, at the top right of every page of the run (the shell lays them: ui/Corner.tsx). A run travelled on no map has no sign for one. */
export function RunCorner(props: Props) {
  const o = pageObs(props.model);
  return <Corner {...(o === null ? {} : { deck: { n: o.run.deck.length } })} map={o?.run.map === undefined ? null : {}} />;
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

const placeAt = (p: Props) => ({ size: p.box.size, phone: p.box.form === "phone", act: pageObs(p.model)?.run.act ?? 1 });

/** The road: the hut on the pass while the run rests at one, and else the roofs. */
function Run(props: Dressed) {
  const o = pageObs(props.model), off = (what: string) => props.model.legal.find((l) => l.action.t === "offDuty" && l.action.what === what)?.key ?? null;
  if (o?.screen.view === "board" && (off("rest") !== null || off("study") !== null)) return <><PassPage {...placeAt(props)} rest={off("rest")} study={off("study")} heals={o.screen.restHeals} /><Bar {...props} /></>;
  return (
    <>
      {o !== null && (o.run.map === undefined ? <Body region="run" window={windowOf(props)}><Layer {...props} /></Body> : <Layer {...props} />)}
      <Bar {...props} />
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
  const o = pageObs(props.model);
  return <Roofs map={layer.map} open={stopsOpen(props.model.legal)} size={props.box.size} act={o?.run.act ?? 1} night={nightOf(o)} phone={props.box.form === "phone"} moves={moves(levelOf(props.model.shell.settings.motion))} />;
}

/** The act's map, opened over any page and whole (`Views.full`): looked at, nothing taken from it. */
export function MapDrawer(props: Props) {
  const map = layerOf(props.model).map, o = props.model.obs, room = fullDrawer(props.box.size, props.box.form === "phone");
  if (map === undefined) return null;
  return <div style={{ position: "relative", width: room.w, height: room.h }}><Roofs map={map} open={{}} size={room} act={o?.run.act ?? 1} night={nightOf(o)} phone={props.box.form === "phone"} moves={moves(levelOf(props.model.shell.settings.motion))} still /></div>;
}

/** A rest just taken: an hour goes back. It goes by itself, or by a press. */
function RestedOver(props: Dressed) {
  return <HourBack {...placeAt(props)} heals={props.model.rest?.heal ?? 0} moves={moves(levelOf(props.model.shell.settings.motion))} onGo={() => props.send({ kind: "local", msg: { t: "restSeen" } })} />;
}

const deskProps = (p: Props) => ({ size: p.box.size, phone: p.box.form === "phone", act: pageObs(p.model)?.run.act ?? 1, paid: p.model.paid });

/** A present was left: the desk as it happens, over whatever page comes next. It goes by itself, or by a press. */
function LeftOver(props: Dressed) {
  const { left, shell } = props.model, who = DEVELOPERS.find((d) => d.id === left?.who);
  if (left === null || who === undefined) return null;
  return <DeskPage {...deskProps(props)} who={who} sack={0} phase={{ at: "left", gives: left.gives, moves: moves(levelOf(shell.settings.motion)), onGo: () => props.send({ kind: "local", msg: { t: "leftSeen" } }) }} />;
}

function Reward(props: Dressed) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const take = (card: string) => legal.find((l) => l.action.t === "takeCard" && l.action.card === card)?.key ?? null;
  const keep = (relic: string) => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const relics = choice === null ? [] : relicsOffered(choice);
  if (isStable(relics)) return <><StablePage {...placeAt(props)} moves={moves(levelOf(props.model.shell.settings.motion))} of={relics.map((r) => ({ id: r.relic, name: r.name, text: r.text, key: keep(r.relic) }))} none={legal.find((l) => l.action.t === "leaveRelic")?.key ?? null} again={nightOf(o).pulls !== null} /><Bar {...props} /></>;
  const now = sleeperOf(props.model), here = o?.run.map?.at ?? null, lit = now === null, after = here === null ? null : nightOf(o).at(here);
  const at = now ?? (after === null ? null : { who: after, sack: 0 }), skip = legal.find((l) => l.action.t === "skipCard" || l.action.t === "leaveRelic")?.key ?? null;
  if (at !== null && choice !== null && (choice.choice === "card" || relics.length > 0))
    return (
      <>
        <DeskPage {...deskProps(props)} who={at.who} sack={at.sack} phase={choice.choice === "card" ? { at: "notes", cards: choice.options.map((f) => ({ face: f, key: take(f.card) })), skip, lit } : { at: "drawer", things: relics.map((r) => ({ id: r.relic, name: r.name, text: r.text, key: keep(r.relic) })), skip, lit }} />
        <Bar {...props} />
      </>
    );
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
        <MachinePage {...placeAt(props)} shop={shop} now={props.model.obs} gold={o.run.gold} buy={buy} buyRelic={buyRelic} leave={legal.find((l) => l.action.t === "leaveFence")?.key ?? null} onFlap={() => setTaking(true)}
          flap={{ can, ends, line: shop.removalUsed ? "It took one already." : !can ? "You have too few." : ends ? "Then nothing here is left that you can pay for, and you go on." : "Look through your deck and pick one. Looking costs nothing." }} />
        <Bar {...props} />
      </div>
      {open && (
        <TakeOut
          top={framedOf(props.dress, props.box, o)?.bar ?? BAR_H}
          zone="remove"
          cards={o.run.deck.map((c) => ({ uid: c.uid, face: faceOf(c), key: remove(c.uid), why: staysWhy(c.card, o.run.deck) }))}
          words={{ ask: "Which one goes in?", gone: ends ? "It is gone. Nothing else here is in your reach, so you go on." : "It is gone for the rest of the night.", take: "Put it in" }}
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

/** What is done to a card of the deck at a table: improved, taken out, or doubled. */
const WORK = { upgrade: { t: "upgrade", word: "Improve", one: "Improve a card", n: (n: number) => `Improve ${n} cards` }, remove: { t: "removeCard", word: "Take out", one: "Take a card out of your deck", n: (n: number) => `Take ${n} cards out of your deck` }, copy: { t: "copyCard", word: "Copy", one: "Which card do you want twice?", n: (n: number) => `Copy ${n} cards` } } as const;

/** The deck, one card of it to be worked on: beside the list the one picked, and what it becomes (the shell's CardsBeside). */
export function Study(props: Dressed) {
  const o = pageObs(props.model);
  if (o?.screen.view !== "study") return null;
  const legal = props.model.legal, does = o.screen.does, work = WORK[does === "remove" || does === "copy" ? does : "upgrade"], ups = new Map(o.screen.upgrades.map((u) => [u.uid, u]));
  const back = o.screen.back === true, finish = legal.find((l) => l.action.t === "finishStudy"), key = (uid: unknown): ActionKey | null => legal.find((l) => l.action.t === work.t && "card" in l.action && l.action.card === uid)?.key ?? null;
  const cards = o.run.deck.flatMap((c): ListedCard[] => { const up = work.t === "upgrade" ? ups.get(c.uid) : undefined, takes = key(c.uid); return takes === null && up === undefined ? [] : [{ face: faceOf(c), ...(up === undefined ? {} : { becomes: faceOf(up) }), takes }]; });
  return (
    <>
      <TablePage {...placeAt(props)} region="study">
        <CardsBeside
          cards={cards}
          zone="study"
          act={{ word: work.word, title: work.word }}
          over={<h1 className="display" style={{ fontSize: props.box.form === "phone" ? "var(--fs-xl)" : "var(--fs-title)", lineHeight: 1.1, margin: 0 }}>{o.screen.left === 1 ? work.one : work.n(o.screen.left)}</h1>}
          under={finish !== undefined && <ActionButton actionKey={finish.key} className="i-press" attrs={{ "data-quiet": "" }} {...(back ? {} : { moveOn: "done" })}>{back ? "Back" : "Leave it"}</ActionButton>}
        />
      </TablePage>
      <Bar {...props} />
    </>
  );
}

/** Min-jun's gift: the card that is in every first hand from now on. */
function FirstCard(props: Dressed & { readonly of: ReadonlyMap<number, ActionKey> }) {
  const cards = (pageObs(props.model)?.run.deck ?? []).flatMap((c): ListedCard[] => { const takes = props.of.get(c.uid as unknown as number); return takes === undefined ? [] : [{ face: faceOf(c), takes }]; });
  return <><TablePage {...placeAt(props)} region="study"><CardsBeside cards={cards} zone="study" act={{ word: "This one", title: "This one" }} over={<h1 className="display" style={{ fontSize: props.box.form === "phone" ? "var(--fs-xl)" : "var(--fs-title)", lineHeight: 1.1, margin: 0 }}>Which card is in your first hand in every fight?</h1>} /></TablePage><Bar {...props} /></>;
}

/** Something on the road, and a choice with a price (event.tsx). */
function Event(props: Dressed) {
  const at = eventOf(props.model), desk = deskOf(props.model);
  if (desk !== null) return <><DeskPage {...deskProps(props)} who={desk.who} sack={desk.sack} phase={{ at: "ask", leave: desk.leave?.key ?? null, keep: desk.keep.key, gives: desk.who.gets }} /><Bar {...props} /></>;
  const first = firstOf(props.model);
  if (first !== null) return <FirstCard {...props} of={first} />;
  return at === null ? null : <><EventPage at={at} {...placeAt(props)} /><Bar {...props} /></>;
}

/** The end: the windows of everybody who got one, and on his list what beat him, the next run and the way to the title (app/Ending.tsx). */
function Ending(props: Dressed) {
  const o = pageObs(props.model);
  return <DawnPage {...placeAt(props)} won={o?.screen.view === "over" && o.screen.result === "won"} gave={nightOf(o).gave} />;
}

/** A pile's cards, opened over the fight: the discards, or the cards still to come in no order. */
function Pile(props: Props & { readonly of: "draw" | "discard" }) {
  const o = props.model.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const out = new Set([...enc.hand, ...enc.discard, ...enc.exhausted, ...enc.habits].map((c) => c.uid as unknown as number));
  const cards = props.of === "discard" ? enc.discard : o.run.deck.filter((c) => !out.has(c.uid as unknown as number));
  return <CardsBeside zone={props.of} cards={byName(cards)} {...(props.of === "draw" ? { over: <p style={{ margin: 0 }}>In no order.</p> } : {})} />;
}

const byName = (cards: readonly CardFaceView[]): readonly ListedCard[] => [...cards].sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ face: faceOf(c) }));

const Deck = (props: Props) => <CardsBeside zone="deck" cards={(props.model.obs?.run.deck ?? []).map((c) => ({ face: faceOf(c) }))} />;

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

/** Where the model says the page is: the presented observation's screen. */
export function route(m: Model): Route {
  const v = pageObs(m)?.screen.view;
  if (eventOf(m) !== null || deskOf(m) !== null || firstOf(m) !== null) return { view: "service", service: "event" };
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
  const l = layoutOf(box, enemies, framedOf(dress, box, o));
  const local = (p: { readonly x: number; readonly y: number }) => ({ x: p.x - l.stage.x, y: p.y - l.stage.y });
  return {
    rect: l.stage,
    backdrop: `bg/${enc.case.id}`,
    figures: l.figures.map((f) => {
      const e = enemies.find((x) => enemyId(x.uid) === f.id);
      return { id: f.id, art: f.art, faces: e === undefined ? "right" : "left", feet: local(f.feet), height: f.height, width: f.width, weight: e === undefined ? "medium" : weightOf(e.enemy), kind: "fighter", dark: false, ...(f.lift === undefined ? {} : { lifts: { idle: f.lift, attack: f.lift, hit: f.lift } }) };
    }),
    acting: null,
    bandTop: l.bandTop,
  };
}

/** The drawers that hold a list of cards with the one pointed at large beside it: as wide on a phone as `Views.wide` has them on a desk. */
const LISTS: readonly string[] = ["deck", "draw", "discard"];

/** The pages, dressed as `dress` says (dress.tsx), or plain with none. */
export function viewsOf(dress: Dress | null): Views<Shape> {
  const at = (V: (p: Dressed) => ReactNode) => (p: Props) => <V {...p} dress={dress} />;
  // One component for the scene's panel, made once, so a picture is not drawn again at every change of the page.
  const sceneView = at(SceneOver), leftView = at(LeftOver);
  return {
    title: (p) => <TitlePage box={p.box} level={levelOf(p.model.shell.settings.motion)} />,
    run: at(Run),
    layer: layerOf,
    fight: at(Fight),
    reward: at(Reward),
    rest: at(RestedOver),
    services: { fence: at(Fence), study: at(Study), event: at(Event) },
    ending: at(Ending),
    corner: RunCorner,
    full: ["map"],
    wide: LISTS,
    drawerRoom: (name, _, box) => (box.form === "phone" && LISTS.includes(name) ? Math.round(box.size.w * 0.84) : null),
    drawers: { deck: Deck, map: MapDrawer, draw: (p) => <Pile {...p} of="draw" />, discard: (p) => <Pile {...p} of="discard" /> },
    route,
    // A scene the run plays now, until the player has gone on from its last picture (page.ts SCENE_OVER, `:<n>` from 1).
    over: (m) => (m.left !== null ? { name: "left", view: leftView } : m.scene < scenePictures(pageObs(m)).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: sceneView } : m.rest !== null && route(m).view !== "rest" ? { name: "rested", view: at(RestedOver) } : null),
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
