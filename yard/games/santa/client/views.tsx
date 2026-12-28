// Which page stands when (packages/shell/src/game.ts `Views`), and what each is told of the run: the map (roofs.tsx), the fight (fight.tsx, over the
// stage), the desk and what follows it (desk.tsx), the stable (stable.tsx), a rest, the shop and the lists (places.tsx), an event (event.tsx), the
// end (dawn.tsx), the drawers of cards, and a scene the run plays over any of them. Every legal action has one control on its page.

import type { ReactNode } from "react";
import { useCallback, useEffect, useState } from "react";
import type { CardFaceView, CardId, FenceView, Observation } from "../../../packages/core/src/index.ts";
import { onMap, relicsOffered } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { ActionKey, Legal, Rect, Route, StageScene, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { ListedCard } from "../../../packages/shell/src/ui/CardsBeside.tsx";
import { CardsBeside } from "../../../packages/shell/src/ui/CardsBeside.tsx";
import { Corner } from "../../../packages/shell/src/ui/Corner.tsx";
import { fullDrawer } from "../../../packages/shell/src/ui/Drawer.tsx";
import { Hint } from "./hints.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { Model, Shape, Tried } from "./engine.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { devOf } from "../content/developers.ts";
import { isForNow } from "../content/given.ts";
import { DeskPage, TakeIt, deskOf, firstOf, sleeperOf } from "./desk.tsx";
import { EventPage, eventOf } from "./event.tsx";
import { Fight, Held, endTurnKey, framedOf } from "./fight.tsx";
import { BehindItem, layerOf, stopsOpen } from "./grid.tsx";
import { DawnPage } from "./dawn.tsx";
import { WonPage, useWon } from "./won.tsx";
import { moves } from "./ink.tsx";
import { nightOf } from "./people.ts";
import { HourBack, MachinePage, OfficePage, TablePage } from "./places.tsx";
import { BarStrip } from "./promo.tsx";
import { TitlePage } from "./ridge.tsx";
import { Roofs } from "./roofs.tsx";
import { StablePage, isStable } from "./stable.tsx";
import { BAR_H, HERO, encounterOf, enemyId, faceOf, layoutOf, standsNow, weightOf } from "./table.tsx";

type Props = ViewProps<Shape>;

/** The page's observation: the one presented (a step's first, until a cut). */
const pageObs = (m: Model) => m.shown ?? m.obs;

/** A page's dress, where its game has one: the views below read it through `viewsOf`. */
type Dressed = Props & { readonly dress: Dress | null };

/** The run bar on a page between fights: his health, the cookies, what the run holds. */
export function Bar(props: Dressed) {
  const o = pageObs(props.model);
  if (o === null) return null;
  const hp = props.model.view?.hp ?? o.run.hp;
  const dress = props.dress;
  return (
    <RunBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: framedOf(dress, props.box, o)?.bar ?? BAR_H }}
      {...(dress === null ? {} : { dress: dress.bar(o) })}
      left={<BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(HERO)} label={`${hp} of ${o.run.maxHp} health`} tip={{ title: `${hp} of ${o.run.maxHp} health`, line: "At 0 it is dawn, and the run is over." }} />}
      right={
        <>
          <BarItem glyph="gold" n={o.run.gold} valueOf="gold" label={`${o.run.gold} cookies`} tip={{ title: `${o.run.gold} cookies`, line: "Left over from Christmas. You get them after fights, and you pay with them at vending machines." }} />
          <Held o={o} />
          <BehindItem o={o} />
        </>
      }
      middle={<BarStrip />}
      // The bar says itself which lines his list has ("Hard +2"); as a variant it would be called a tuning.
      variant={null}
    />
  );
}

/** Deck, map, rules and settings, at the top right of every page of the run (the shell lays them: ui/Corner.tsx). A run travelled on no map has no sign for one. */
export function RunCorner(props: Props) {
  const o = pageObs(props.model);
  if (useWon(o) !== "page") return null;
  return <Corner {...(o === null ? {} : { deck: { n: o.run.deck.length } })} map={o?.run.map === undefined ? null : {}} />;
}

/** What a page is for, in a few words, and a line under it. */
function Heading(props: { readonly children: ReactNode; readonly line?: ReactNode }) {
  return (
    <div style={{ textAlign: "center" }}>
      <h1 className="display" data-tip-clear="" style={{ fontSize: "var(--fs-title)", margin: 0 }}>{props.children}</h1>
      {props.line !== undefined && <p style={{ margin: "6px 0 0", fontSize: "var(--fs-lg)", opacity: 0.85 }}>{props.line}</p>}
    </div>
  );
}

/** The frame's window for a page of the run, or null with no dress. */
const windowOf = (props: Dressed): Rect | null => (props.dress === null ? null : props.dress.frame.window(props.box));

/** What is left to do on a page that draws no control for it. */
const Actions = (props: { readonly legal: readonly Legal<Shape>[]; readonly except: (l: Legal<Shape>) => boolean; readonly moveOn: (l: Legal<Shape>) => string | undefined }) => (
  <div className="row" style={{ justifyContent: "center", gap: 10 }}>
    {props.legal.filter((l) => !props.except(l)).map((l) => <ActionButton key={l.key} actionKey={l.key} className="i-press" attrs={{ "data-quiet": "" }} moveOn={props.moveOn(l)}><span data-action-label={l.key}>{l.action.t === "skipCard" || l.action.t === "leaveRelic" ? "Leave it" : l.key}</span></ActionButton>)}
  </div>
);

/** Offered cards, each a button that takes it, drawn as the hand draws them. */
const Offered = (props: { readonly cards: readonly { readonly face: CardFaceView; readonly key: ActionKey | null; readonly uid: number }[]; readonly w: number }) => (
  <div className="row" data-zone="reward" data-glide="" style={{ justifyContent: "center", gap: 18 }}>
    {props.cards.map((c) => <ActionButton key={c.uid} actionKey={c.key} className="i-bare"><Card face={faceOf(c.face, c.uid)} w={props.w} h={Math.round((props.w * 279) / 200)} zone="reward" tips /></ActionButton>)}
  </div>
);

const placeAt = (p: Props) => ({ size: p.box.size, phone: p.box.form === "phone", act: pageObs(p.model)?.run.act ?? 1 });

/** What can be done in the office the run rests at, or null while it rests at none. */
function offDutyKeys(m: Model): { readonly rest: ActionKey | null; readonly study: ActionKey | null } | null {
  const off = (what: string) => m.legal.find((l) => l.action.t === "offDuty" && l.action.what === what)?.key ?? null, rest = off("rest"), study = off("study");
  return pageObs(m)?.screen.view === "board" && (rest !== null || study !== null) ? { rest, study } : null;
}

/** The road: the office while the run rests at one, and else the map. */
function Run(props: Dressed) {
  const o = pageObs(props.model), off = offDutyKeys(props.model);
  if (o?.screen.view === "board" && off !== null) return <><OfficePage {...placeAt(props)} rest={off.rest} study={off.study} heals={o.screen.restHeals} all={o.run.hp + o.screen.restHeals >= o.run.maxHp} improves={(o as Tried).improves ?? 1} /><Bar {...props} /></>;
  return (
    <>
      {o !== null && <Layer {...props} />}
      <Bar {...props} />
    </>
  );
}

const giftsOf = (props: Props) => ({ on: props.model.gifts, press: () => props.send({ kind: "local", msg: { t: "gifts" } }) });

/** The act's map. */
function Layer(props: Dressed) {
  const layer = layerOf(props.model);
  if (layer.map === undefined) return null;
  const o = pageObs(props.model);
  return <Roofs map={layer.map} open={stopsOpen(props.model.legal)} size={props.box.size} act={o?.run.act ?? 1} night={nightOf(o)} phone={props.box.form === "phone"} moves={moves(levelOf(props.model.shell.settings.motion))} gifts={giftsOf(props)}><Hint id="house" now={o?.run.act === 1 && layer.map.at === null} phone={props.box.form === "phone"} style={{ left: "50%", bottom: props.box.form === "phone" ? 8 : 18, transform: "translateX(-50%)", zIndex: 173, whiteSpace: "nowrap" }} /></Roofs>;
}

/** A new act: where he is now, on its map, before anything is chosen there. */
function ActOver({ model, ...props }: Dressed) {
  // The new act's from its first frame, and not what the step began with. Regression (a reader, 2026-12-27): "The Village. On the way here you got 27 health back.", and then the same under The Suburbs.
  const now = { ...model, shown: null }, { map } = layerOf(now), o = now.obs, phone = props.box.form === "phone", health = model.came?.health ?? 0;
  if (map === undefined || o === null) return null;
  return (
    <div data-region="act" style={{ position: "absolute", inset: 0, zIndex: "var(--z-dialog)" as never }}>
      <Roofs map={map} open={{}} size={props.box.size} act={o.run.act} night={nightOf(o)} phone={phone} moves={moves(levelOf(model.shell.settings.motion))} gifts={giftsOf({ ...props, model })} still>
        <div className="i-note" style={{ position: "absolute", left: "50%", bottom: phone ? 14 : 40, transform: "translateX(-50%)", zIndex: 173, display: "flex", alignItems: "center", gap: phone ? 18 : 40, padding: phone ? "6px 14px 8px" : "16px 28px 18px", whiteSpace: "nowrap" }}>
          <div>
            <h1 className="display" style={{ margin: 0, fontSize: phone ? 28 : 56, lineHeight: 1 }}>{game.content.acts.find((a) => a.act === o.run.act)?.name}</h1>
            {health > 0 && <p data-words="rules" style={{ margin: phone ? "2px 0 0" : "8px 0 0", fontFamily: "var(--font-body)", fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)", lineHeight: 1.2 }}>On the way here you got {health} health back.</p>}
          </div>
          <button type="button" className="i-press" data-control="go-on" data-move-on="act" onClick={() => props.send({ kind: "local", msg: { t: "cameSeen" } })}>Go on</button>
        </div>
      </Roofs>
    </div>
  );
}

/** The act's map, opened over any page and whole (`Views.full`): looked at, nothing taken from it. */
export function MapDrawer(props: Props) {
  const map = layerOf(props.model).map, o = props.model.obs, room = fullDrawer(props.box.size, props.box.form === "phone");
  if (map === undefined) return null;
  return <div style={{ position: "relative", width: room.w, height: room.h }}><Roofs map={map} open={{}} size={room} act={o?.run.act ?? 1} night={nightOf(o)} phone={props.box.form === "phone"} moves={moves(levelOf(props.model.shell.settings.motion))} gifts={giftsOf(props)} still whole /></div>;
}

/** A rest just taken: an hour goes back. It goes by itself, or by a press. */
function RestedOver(props: Dressed) {
  return <HourBack {...placeAt(props)} heals={props.model.rest?.heal ?? 0} moves={moves(levelOf(props.model.shell.settings.motion))} onGo={() => props.send({ kind: "local", msg: { t: "restSeen" } })} />;
}

const deskProps = (p: Props) => ({ size: p.box.size, phone: p.box.form === "phone", act: pageObs(p.model)?.run.act ?? 1, paid: p.model.paid });

/** A present was left: the desk as it happens, over whatever page comes next. It goes by itself, or by a press. */
function LeftOver(props: Dressed) {
  const { left, shell } = props.model, o = (props.model.shown ?? props.model.obs) as unknown as { readonly names?: Readonly<Record<string, string>> } | null, who = devOf(left?.who, o?.names);
  if (left === null || who === null) return null;
  return <DeskPage {...deskProps(props)} who={who} sack={0} phase={{ at: "left", gives: left.gives, moves: moves(levelOf(shell.settings.motion)), onGo: () => props.send({ kind: "local", msg: { t: "leftSeen" } }) }} />;
}

function Reward(props: Dressed) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const take = (card: string) => legal.find((l) => l.action.t === "takeCard" && l.action.card === card)?.key ?? null;
  const keep = (relic: string) => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const relics = choice === null ? [] : relicsOffered(choice);
  if (isStable(relics)) return <><StablePage {...placeAt(props)} moves={moves(levelOf(props.model.shell.settings.motion))} of={relics.map((r) => ({ id: r.relic, name: r.name, text: r.text, key: keep(r.relic) }))} none={legal.find((l) => l.action.t === "leaveRelic")?.key ?? null} again={nightOf(o).pulls.length > 0} /><Bar {...props} /></>;
  const now = sleeperOf(props.model), here = o?.run.map?.at ?? null, lit = now === null, after = here === null ? null : nightOf(o).at(here);
  const at = now ?? (after === null ? null : { who: after, sack: 0 }), skip = legal.find((l) => l.action.t === "skipCard" || l.action.t === "leaveRelic")?.key ?? null;
  if (at !== null && choice !== null && (choice.choice === "card" || relics.length > 0))
    return (
      <>
        <DeskPage {...deskProps(props)} who={at.who} sack={at.sack} phase={choice.choice === "card" ? { at: "notes", cards: choice.options.map((f) => ({ face: f, key: take(f.card) })), skip, lit, all: choice.all === true, ...(choice.any === undefined ? {} : { any: choice.any }) } : { at: "drawer", things: relics.map((r) => ({ id: r.relic, name: r.name, text: r.text, key: keep(r.relic) })), skip, lit, ...(relics.length > 1 ? { from: devOf("luca", (o as unknown as { readonly names?: Readonly<Record<string, string>> } | null)?.names)!.name } : {}) }} />
        <Bar {...props} />
      </>
    );
  // Where nobody sleeps, a boss's house: what is found there lies on a table.
  return (
    <>
      <TablePage {...placeAt(props)} region="reward">
        <div className="col" style={{ alignItems: "center", gap: props.box.form === "phone" ? 8 : 24 }}>
          <Heading>{choice?.choice === "card" ? "Take a card" : relics.length === 1 ? "You found this" : "Take one"}</Heading>
          {choice?.choice === "card" && <Offered w={props.box.form === "phone" ? 134 : 200} cards={choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: 1000 + i }))} />}
          {relics.length > 0 && (
            <div data-region="options" className="row" style={{ gap: 18, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap" }}>
              {relics.map((r) => <ThingOffer key={r.relic} thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} actionKey={keep(r.relic)} width={offerWidth(relics.length)} take={{ title: `Take ${r.name}`, line: "It works for the rest of the run." }} moveOn="relic" under={<TakeIt />} />)}
            </div>
          )}
          <Actions legal={legal} except={(l) => l.action.t === "takeCard" || l.action.t === "takeRelic"} moveOn={(l) => (l.action.t === "skipCard" ? "skip" : l.action.t === "leaveRelic" ? "leave" : undefined)} />
        </div>
      </TablePage>
      <Bar {...props} />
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
  // A player, 2026-12-27: two grey cards said "It stays in your deck.", and nothing that they were what a present had brought.
  if (isForNow(card)) return "You got it for a present, and it stays in your deck.";
  return type(card) === "attack" && deck.filter((c) => type(c.card) === "attack").length === 1 ? "It's your last attack." : null;
}

/** The shop, and over it the deck to take a card out of (the shell's TakeOut), which leaves the page under it out of reach. */
function Fence(props: Dressed) {
  const [taking, setTaking] = useState(false);
  const shut = useCallback(() => setTaking(false), []);
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const can = o?.screen.view === "fence" && !o.screen.removalUsed && o.run.gold >= o.screen.removalPrice;
  // Once it has taken one the deck is shut: taken back, that press shows the machine again.
  useEffect(() => { if (!can) setTaking(false); }, [can]);
  if (o === null || o.screen.view !== "fence") return null;
  const shop = o.screen;
  const buy = (card: string) => legal.find((l) => l.action.t === "buyCard" && l.action.card === card)?.key ?? null;
  const buyRelic = (relic: string) => legal.find((l) => l.action.t === "buyRelic" && l.action.relic === relic)?.key ?? null;
  const remove = (uid: unknown) => legal.find((l) => l.action.t === "removeCard" && l.action.card === uid)?.key ?? null;
  const ends = can && removalEnds(shop, o.run.gold);
  const open = taking && can;
  return (
    <>
      <div inert={open} style={{ display: "contents" }}>
        <MachinePage {...placeAt(props)} shop={shop} now={props.model.obs} gold={o.run.gold} buy={buy} buyRelic={buyRelic} leave={legal.find((l) => l.action.t === "leaveFence")?.key ?? null} onFlap={() => setTaking(true)}
          flap={{ can, ends, line: shop.removalUsed ? "It took one already." : !can ? "You have too few." : ends ? "Then nothing here is left that you can pay for, and you go on." : "Look through your deck and pick one. It takes only one here. Looking costs nothing." }} />
        <Bar {...props} />
      </div>
      {open && (
        <TakeOut
          top={framedOf(props.dress, props.box, o)?.bar ?? BAR_H}
          zone="remove"
          cards={o.run.deck.map((c) => ({ uid: c.uid, face: faceOf(c), key: remove(c.uid), why: staysWhy(c.card, o.run.deck) }))}
          words={{ ask: "Which one goes in?", gone: ends ? "It is gone. Nothing else here is in your reach, so you go on." : "It is gone for the rest of the run.", take: "Put it in" }}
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

const listOf = (names: readonly string[]): string => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
/** What is done to a card of the deck at a table: improved, taken out, or doubled. */
const WORK = { upgrade: { t: "upgrade", word: "Improve", one: "Improve a card", n: (n: number) => `Improve ${n} cards` }, remove: { t: "removeCard", word: "Take out", one: "Take a card out of your deck", n: (n: number) => `Take ${n} cards out of your deck` }, copy: { t: "copyCard", word: "Copy", one: "Which card do you want twice?", n: (n: number) => `Copy ${n} cards` } } as const;

/** The deck, one card of it to be worked on: beside the list the one picked, and what it becomes (the shell's CardsBeside). */
export function Study(props: Dressed) {
  const o = pageObs(props.model);
  if (o?.screen.view !== "study") return null;
  const legal = props.model.legal, does = o.screen.does, work = WORK[does === "remove" || does === "copy" ? does : "upgrade"], ups = new Map(o.screen.upgrades.map((u) => [u.uid, u]));
  const back = o.screen.back === true, finish = legal.find((l) => l.action.t === "finishStudy"), key = (uid: unknown): ActionKey | null => legal.find((l) => l.action.t === work.t && "card" in l.action && l.action.card === uid)?.key ?? null;
  const cards = o.run.deck.flatMap((c): ListedCard[] => { const up = work.t === "upgrade" ? ups.get(c.uid) : undefined, takes = key(c.uid); return takes === null && up === undefined ? [] : [{ face: faceOf(c), ...(up === undefined ? {} : { becomes: faceOf(up) }), takes }]; });
  // A player, 2026-12-27, went in to improve All Hands, and it was not there.
  const kept = work.t === "upgrade" ? [...new Set(o.run.deck.filter((c) => isForNow(c.card)).map((c) => c.name))] : [];
  return (
    <>
      <TablePage {...placeAt(props)} region="study">
        <CardsBeside
          cards={cards}
          zone="study"
          act={{ word: work.word, title: work.word }}
          over={<><h1 className="display" style={{ fontSize: props.box.form === "phone" ? "var(--fs-xl)" : "var(--fs-title)", lineHeight: 1.1, margin: 0 }}>{o.screen.left === 1 ? work.one : work.n(o.screen.left)}</h1>{kept.length > 0 && <p data-words="rules" style={{ margin: "4px 0 0", fontSize: "var(--fs-md)", lineHeight: 1.2 }}>You got {listOf(kept)} for a present. {kept.length === 1 ? "It" : "They"} cannot be improved.</p>}</>}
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
  return <><TablePage {...placeAt(props)} region="study"><CardsBeside cards={cards} zone="study" act={{ word: "This one", title: "This one" }} over={<h1 className="display" style={{ fontSize: props.box.form === "phone" ? "var(--fs-xl)" : "var(--fs-title)", lineHeight: 1.1, margin: 0 }}>Which card is in your first hand in each fight?</h1>} /></TablePage><Bar {...props} /></>;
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
  const o = pageObs(props.model), step = useWon(o);
  if (step !== "page") return <WonPage {...placeAt(props)} o={o!} step={step} moves={moves(levelOf(props.model.shell.settings.motion))} />;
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
      // The office is a page of its own: were it plain "run", the shell would take it for the map, whose sign in the bar then does nothing.
      return m.rest !== null ? { view: "rest" } : offDutyKeys(m) !== null ? { view: "run", part: "office" } : { view: "run" };
  }
}

/** What the stage stands in a fight: the hero and each enemy the replay still shows, where the table puts their plates. */
export function scene(m: Model, box: Parameters<Views<Shape>["stage"]>[1], dress: Dress | null = null): StageScene | null {
  const o = pageObs(m);
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = standsNow(enc, v);
  const l = layoutOf(box, enemies, framedOf(dress, box, o));
  const local = (p: { readonly x: number; readonly y: number }) => ({ x: p.x - l.stage.x, y: p.y - l.stage.y });
  return {
    rect: l.stage,
    backdrop: `bg/${enc.case.id}`,
    figures: l.figures.map((f) => {
      const e = enemies.find((x) => enemyId(x.uid) === (f.of ?? f.id));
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
  const sceneView = at(SceneOver), leftView = at(LeftOver), actView = at(ActOver);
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
    over: (m) => (m.left !== null ? { name: "left", view: leftView } : m.came !== null ? { name: "act", view: actView } : m.scene < scenePictures(pageObs(m)).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: sceneView } : m.rest !== null && route(m).view !== "rest" ? { name: "rested", view: at(RestedOver) } : null),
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
