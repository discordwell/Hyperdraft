// Only Skating's pages (packages/shell/src/game.ts `Views`): the run between fights on the zine's page (grid.tsx), the
// fight (fight.tsx, over the stage table.tsx stands), the reward, a Rest's choice of rest or fix, Wheels's cart (the
// Shop) and the fix (the template's Study), the ending, the deck and map drawers, and a scene the run plays over any of
// them. Wherever the observation lists the dark gods' offer (shape.tsx `offerOf`: the reward after the first fight, the
// opening stash, the page after it, a Rest) it is drawn there with offer.tsx. Every page of a run carries the run bar
// (bar.tsx). Every legal action has one control on its page, and a page with one way on draws it as the way on.

import type { CSSProperties, ReactNode } from "react";
import type { CardFaceView, FenceView, Observation } from "../../../packages/core/src/index.ts";
import { onMap } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, Route, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER, saysAttrs } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { ActionButton, TipButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { BAR_H, RunBar } from "./bar.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { Fight, fightKeys } from "./fight.tsx";
import { ZineMap, layerOf, stopsOpen } from "./grid.tsx";
import { GodsAnswer, Offer, godsAnswer, godsLine } from "./offer.tsx";
import type { Answer, Model, Shape, SkateObs } from "./shape.tsx";
import { ART, FIG, VALUE, ZONE, offerOf, pageObs, readHub } from "./shape.tsx";
import { canvasOf, darkKey } from "./art.tsx";
import { pictureOf } from "./slice.tsx";
import { faceOf, sceneOf } from "./table.tsx";

type Props = ViewProps<Shape>;

/** The page's margin. */
const PAD = 16;
/** The band the offer stands in at a page's foot (the map, a Rest, a reward): the gods' line over a row of gifts and Walk on. */
const OFFER_BAND = 196;

const CARD = { w: 152, h: 212 } as const;
const SHOP_CARD = { w: 120, h: 168 } as const;
/**
 * A card drawn small (the deck to take one out of, a Fix of more than five), eight to a row. 108 wide: at 96 a name that
 * filled its face ("Brace+", "Boneless") stood a fraction of a pixel past it, which the grid's largest windows magnify
 * past the clipping check's pixel (the integrator, 2026-12-14; screen.clipping on the fix page at 2560 by 1440 and the
 * Shop at 1920 by 1080 and 2560 by 1440).
 */
const SMALL = { w: 108, h: 151 } as const;
/** A row of small cards: eight, inside the page's least width (1024 less its pads). */
const SMALL_ROW = (SMALL.w + 12) * 8;

/** Whether a legal action is one of the gods' offer's acts, which offer.tsx draws. */
const isOffer = (l: Legal<Shape>): boolean => readHub(l.key as string) !== null;

/** The bar at the top of a page of the run. */
function Bar(props: Props & { readonly map?: boolean }) {
  return <RunBar model={props.model} send={props.send} rect={{ x: 0, y: 0, w: props.box.size.w, h: BAR_H }} {...(props.map === undefined ? {} : { map: props.map })} />;
}

/** A page's body under the bar, a column centred in `rect`. */
function Body(props: { readonly region: string; readonly rect: Rect; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const r = props.rect;
  return (
    <div data-region={props.region} className="col" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, alignItems: "center", justifyContent: "center", gap: 18, ...props.style }}>
      {props.children}
    </div>
  );
}

/** The region under the bar, less a band of `bottom` px at its foot. */
const under = (props: Props, opts: { readonly bottom?: number } = {}): Rect => {
  const { w, h } = props.box.size;
  const top = BAR_H + PAD;
  return { x: PAD, y: top, w: w - 2 * PAD, h: h - top - PAD - (opts.bottom === undefined ? 0 : opts.bottom + PAD) };
};

/**
 * The band at the page's foot the gods' offer takes while it stands, or while the gods answer the step just taken on it
 * (T7 r2: a blessing taken or Walk on pressed closed the band, so the gods' answer was never drawn and the stash's parts
 * jumped down the page; looker-rules 13, first-timer 9).
 */
const bandOf = (o: SkateObs | null, answer: Answer | null = null): number | undefined => (offerOf(o).length > 0 || (o !== null && answer !== null && godsAnswer(o.run.act, answer) !== null) ? OFFER_BAND : undefined);

/** The gods' offer in its band at the page's foot, or their answer to it alone once it is closed; nothing with neither. */
function BandOffer(props: Props & { readonly o: SkateObs | null }) {
  const o = props.o;
  const answer = props.model.answer ?? null;
  if (o === null || bandOf(o, answer) === undefined) return null;
  const { w, h } = props.box.size;
  const rect = { x: 2 * PAD, y: h - PAD - OFFER_BAND, w: w - 4 * PAD, h: OFFER_BAND };
  // After a blessing is taken or the offer walked past, the gods answer it (the rules looker's found 9: their answers were
  // written and never shown); else they make the offer.
  const said = answer === null ? null : godsAnswer(o.run.act, answer);
  if (offerOf(o).length === 0) return said === null ? null : <GodsAnswer rect={rect} line={said} />;
  return <Offer offer={offerOf(o)} gods={o.gods} rect={rect} say={said ?? godsLine(o.run.act)} />;
}

/** Every legal action a page draws no other control for, each a button with its plain word. */
function Actions(props: { readonly legal: readonly Legal<Shape>[]; readonly except?: (l: Legal<Shape>) => boolean; readonly moveOn?: (l: Legal<Shape>) => string | undefined }) {
  return (
    <div className="row" style={{ justifyContent: "center", gap: 10 }}>
      {props.legal
        .filter((l) => !isOffer(l) && props.except?.(l) !== true)
        .map((l) => (
          <ActionButton key={l.key} actionKey={l.key} moveOn={props.moveOn?.(l)} style={{ textTransform: "none" }}>
            <ActionName k={l.key} t={l.action.t} />
          </ActionButton>
        ))}
    </div>
  );
}

/** A way on's plain word: Skip, Leave, Done; any other by the engine's name for it. */
function ActionName(props: { readonly k: ActionKey; readonly t: string }) {
  const name = useStore().nameOf(props.k);
  const word = WORD[props.t] ?? name.charAt(0).toUpperCase() + name.slice(1);
  return <span data-action-label={props.k}>{word}</span>;
}

const WORD: Readonly<Record<string, string>> = { skipCard: "Skip", leaveRelic: "Leave", leaveFence: "Leave", finishStudy: "Done" };

/** Offered cards, each the button that takes it, drawn as the hand draws them, with what it costs where it costs. */
function Offered(props: { readonly cards: readonly { readonly face: CardFaceView; readonly key: ActionKey | null; readonly uid: number; readonly price?: number }[]; readonly zone: string; readonly size?: { readonly w: number; readonly h: number } | undefined; readonly width?: number | undefined; readonly style?: CSSProperties | undefined }) {
  const size = props.size ?? CARD;
  return (
    <div className="row" data-zone={props.zone} data-glide="" style={{ justifyContent: "center", gap: 12, flexWrap: "wrap", width: props.width, ...props.style }}>
      {props.cards.map((c) => (
        <span key={c.uid} className="col" style={{ alignItems: "center", gap: 4 }}>
          <ActionButton actionKey={c.key} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
            {/* No kind word: a trick said ATTACK on the reward and nothing in the hand (the rules looker's found 2). */}
            <Card face={faceOf(c.face, c.uid)} w={size.w} h={size.h} zone={props.zone} tips kindWord={false} />
          </ActionButton>
          {c.price !== undefined && <Price n={c.price} on={c.key} />}
        </span>
      ))}
    </div>
  );
}

/** What a thing costs: the coin glyph and the number; where it can be bought now, the claim the engine's step holds it to. */
function Price(props: { readonly n: number; readonly on: ActionKey | null }) {
  const claim = props.on === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.n, on: [props.on] });
  return (
    <span {...claim} role="img" aria-label={`${props.n} coin`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, opacity: props.on === null ? 0.5 : 1 }}>
      <Glyph name="gold" size={18} />
      <span>{props.n}</span>
    </span>
  );
}

// ---- the run on the zine's page ---------------------------------------------------------------------------------------------

/** The run between fights: the act's page, its stops open now the ways on, the gods' offer beside it while it stands. */
function Run(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const map = layerOf(m).map;
  const band = bandOf(o, m.answer ?? null);
  const r = under(props, band === undefined ? {} : { bottom: band });
  return (
    <>
      <Bar {...props} map={false} />
      <div data-region="run" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }}>
        {o !== null && map !== undefined && <ZineMap map={map} open={stopsOpen(m.legal)} w={r.w} h={r.h} act={o.run.act} />}
      </div>
      <BandOffer {...props} o={o} />
    </>
  );
}

/** The act's page, opened over any page (the map drawer): looked at, nothing taken from it. */
function MapDrawer(props: Props) {
  const o = pageObs(props.model);
  const map = layerOf(props.model).map;
  if (o === null || map === undefined) return null;
  // The drawer is a column at the page's side (the shell's Drawer, at most 384 wide): the act runs down it.
  return <ZineMap map={map} open={{}} w={320} h={Math.max(480, props.box.size.h - 140)} act={o.run.act} />;
}

// ---- a Rest: rest, or fix a card --------------------------------------------------------------------------------------------

/** What the stop she stands on offers, in the map's words ("heal 21 at most, or make 1 card better"), the part a choice says. */
function stopSaysOf(o: Observation, starts: string): string | null {
  const map = o.run.map;
  const here = map?.stops.find((s) => s.id === map.at);
  const part = here?.says.split(", or ").find((x) => x.startsWith(starts));
  return part === undefined ? null : `${part.charAt(0).toUpperCase()}${part.slice(1)}.`;
}

/**
 * A Rest (map kind `rest`, core `choosingAt`): her sleeping bag, and the two things a Rest offers, one or the other:
 * rest, with the health it gives back, or fix a card. The gods' offer stands beside them, as it does at every Rest.
 */
function RestStop(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null) return null;
  const heal = o.screen.view === "board" ? o.screen.restHeals : 0;
  const rest = m.legal.find((l) => l.action.t === "offDuty" && l.action.what === "rest");
  const fix = m.legal.find((l) => l.action.t === "offDuty" && l.action.what === "study");
  const band = bandOf(o, m.answer ?? null);
  const names = game.words?.dayOffName;
  return (
    <>
      <Bar {...props} />
      <Body region="rest" rect={under(props, band === undefined ? {} : { bottom: band })} style={{ flexDirection: "row", gap: 28 }}>
        {rest !== undefined && (
          <Choice k={rest.key} glyph="rest" word={names?.rest ?? "Rest"} tip={{ title: heal > 0 ? `Rest: heal ${heal}` : "Rest", line: heal > 0 ? `Sleep here and get ${heal} health back.` : "You are at full health: a rest heals nothing." }} claim={heal > 0 ? saysAttrs({ what: "gains", of: valueField.hp(FIG.hero), n: heal, on: [rest.key] }) : {}}>
            <span data-value-of={VALUE.restHeal}>+{heal}</span>
          </Choice>
        )}
        {fix !== undefined && <Choice k={fix.key} glyph="upgrade" word={names?.study ?? "Fix"} tip={{ title: names?.study ?? "Fix", line: stopSaysOf(o, "make") ?? "Make a card of your deck better." }} claim={{}} />}
      </Body>
      <BandOffer {...props} o={o} />
    </>
  );
}

/** One of a Rest's two things: its glyph, its word and what it gives, the whole of it the control that takes it. */
function Choice(props: { readonly k: ActionKey; readonly glyph: string; readonly word: string; readonly tip: { readonly title: string; readonly line: string }; readonly claim: Readonly<Record<string, string>>; readonly children?: ReactNode }) {
  const tip = useTip(props.tip);
  return (
    <ActionButton actionKey={props.k} tip={tip} moveOn={props.glyph} control={`rest-${props.glyph}`} style={{ width: 196, height: 196, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, textTransform: "none", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke) solid var(--ink)" }}>
      <Glyph name={props.glyph} size={72} />
      <span className="display" style={{ fontSize: "var(--fs-xl)" }}>
        {props.word}
      </span>
      <span {...props.claim} className="display" style={{ fontSize: "var(--fs-lg)", minHeight: "1.2em" }}>
        {props.children}
      </span>
    </ActionButton>
  );
}

// ---- after a fight: the reward, and the offer beside it ----------------------------------------------------------------------

/**
 * The stash's two people, each by its painted pose, the share of the home's height it stands, its side, and who it is
 * when pointed at (T7 r2, first-timer 4: at the first offer nobody on the screen was named, and Velvet read as the one
 * offering, with nothing to say he sells the dark gods' gifts).
 */
const HOME_PEOPLE = [
  { id: "mentor", pose: "idle", tall: 0.62, side: "left", who: "She runs the cart." },
  { id: "villain", pose: "sit", tall: 0.56, side: "right", who: "He sells the dark gods' gifts, to anybody." },
] as const;

/** A person of the stash, standing on its ground: named when pointed at, never a control. */
function HomePerson(props: { readonly id: string; readonly pose: string; readonly who: string; readonly box: CSSProperties; readonly w: number; readonly h: number }) {
  const name = story.cast.find((c) => c.id === props.id)?.name ?? props.id;
  // Not focusable: a picture, never a control (dress is never drawn as one).
  const tip = useTip({ title: name, line: props.who }, { focusable: false });
  return (
    <div {...tip} data-person={props.id} style={{ position: "absolute", width: props.w, height: props.h, pointerEvents: "auto", ...props.box }}>
      <Art artKey={`char/${props.id}/${props.pose}`} w={props.w} h={props.h} fit="contain" />
    </div>
  );
}

/**
 * The opening stash under the rail, Act 1's home (`ART.home`; `compose:home`): its plate under the bar with the dark
 * ground laid over (LN314), Wheels standing at its left and Velvet sitting on her rail at its right, each the art run's
 * final, their feet on the ground over the gods' band; the parts, Leave and the offer stand on it. A picture, never a
 * control. The page was a flat panel, the plate and both of them drawn by no view (the T7 verifier's finding 2,
 * 2026-12-15). Each person is held to the room beside the parts, so neither stands behind them at 1024 wide.
 */
export function Home(props: { readonly rect: Rect; readonly feet: number; readonly middle: number }) {
  const r = props.rect;
  const side = Math.max(0, (r.w - props.middle) / 2 - PAD);
  return (
    <div data-region="home" aria-hidden="true" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, overflow: "hidden", pointerEvents: "none" }}>
      <Art artKey={darkKey(ART.home)} w={r.w} h={r.h} fit="cover" />
      {HOME_PEOPLE.map((p) => {
        const c = canvasOf(p.id);
        if (c === null) return null;
        const h = Math.round(Math.min(props.feet * p.tall, (side * c[1]) / c[0]));
        const w = Math.round((h * c[0]) / c[1]);
        return <HomePerson key={p.id} id={p.id} pose={p.pose} who={p.who} w={w} h={h} box={{ top: props.feet - h, ...(p.side === "left" ? { left: PAD } : { right: PAD }) }} />;
      })}
    </div>
  );
}

function Reward(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const legal = m.legal;
  const take = (card: string) => legal.find((l) => l.action.t === "takeCard" && l.action.card === card)?.key ?? null;
  const keep = (relic: string) => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const relics = choice !== null && choice.choice !== "card" ? choice.options : [];
  const band = bandOf(o, m.answer ?? null);
  const body = under(props, band === undefined ? {} : { bottom: band });
  // The run's opening stash is drawn at home: the stash under the rail with its two people (`Home`).
  const home = o?.screen.view === "reward" && o.screen.opening === true && relics.length > 0;
  const { w, h } = props.box.size;
  return (
    <>
      {home && <Home rect={{ x: 0, y: BAR_H, w, h: h - BAR_H }} feet={body.y + body.h - BAR_H} middle={relics.length * offerWidth(relics.length) + (relics.length - 1) * 18} />}
      <Bar {...props} />
      <Body region="reward" rect={body}>
        {/* The fight just won, and the coin it paid (T7 r2, first-timer 12: the reward had no title, and the coin came with no word). */}
        {choice?.choice === "card" && m.won !== undefined && m.won !== null && (
          <h2 data-region="won" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: "var(--fs-xl)" }}>
            Fight won
            {m.won > 0 && (
              <span role="img" aria-label={`${m.won} coin`} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <Glyph name="gold" size={24} />+{m.won}
              </span>
            )}
          </h2>
        )}
        {choice?.choice === "card" && <Offered zone={ZONE.reward} cards={choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: 1000 + i }))} />}
        {/* A Stash met on the map is titled so: after a fight on a one-way road it read as the fight's reward (the first-timer's found 13). */}
        {choice?.choice === "prizeRelic" && !home && (
          // Its word alone: the map key's stash glyph is a cross, which at a page's head read as a close (T7 r2,
          // looker-rules 15, looker-screen 11, first-timer 12).
          <h2 data-region="stash-title" className="display" style={{ fontSize: "var(--fs-xl)" }}>
            {STASH_WORD}
          </h2>
        )}
        {/* A part offered (a hard fight's, a boss's, a Stash's two): its picture, name and what it does, the button that takes it. */}
        {relics.length > 0 && (
          <div data-region="options" className="row" style={{ width: "100%", gap: 18, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap" }}>
            {relics.map((r) => (
              <ThingOffer key={r.relic} thing={{ picture: ART.part(r.relic), name: r.name, text: r.text }} actionKey={keep(r.relic)} width={offerWidth(relics.length)} take={{ title: `Take ${r.name}`, line: "It works for the rest of the run." }} moveOn="relic" />
            ))}
          </div>
        )}
        <Actions legal={legal} except={(l) => l.action.t === "takeCard" || l.action.t === "takeRelic"} moveOn={(l) => (l.action.t === "skipCard" ? "skip" : l.action.t === "leaveRelic" ? "leave" : undefined)} />
      </Body>
      <BandOffer {...props} o={o} />
    </>
  );
}

// ---- Wheels's cart: the Shop ------------------------------------------------------------------------------------------------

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

/** The cards and parts the cart sells, each with its price, and a card of the deck taken out for coin; Leave goes on. */
function Shop(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const legal = m.legal;
  const buy = (card: string) => legal.find((l) => l.action.t === "buyCard" && l.action.card === card)?.key ?? null;
  const buyPart = (relic: string) => legal.find((l) => l.action.t === "buyRelic" && l.action.relic === relic)?.key ?? null;
  const removes = legal.filter((l) => l.action.t === "removeCard");
  const remove = (uid: number) => removes.find((l) => l.action.t === "removeCard" && l.action.card === uid)?.key ?? null;
  const f = o?.screen.view === "fence" ? o.screen : null;
  const r = under(props);
  // The deck taken out from scrolls in the room the cards for sale, its price and Leave leave it, and the line that says a
  // removal ends the visit where it does (at 1024 by 768 it pushed the deck's last row under the window's foot).
  const ends = o !== null && f !== null && !f.removalUsed && removalEnds(f, o.run.gold);
  const deckH = Math.max(SMALL.h + 16, r.h - (SHOP_CARD.h + 30) - 30 - 48 - 3 * 18 - 24 - (ends ? ENDS_H : 0));
  return (
    <>
      <Bar {...props} />
      <Body region="fence" rect={r} style={{ justifyContent: "flex-start", paddingTop: 12 }}>
        {o !== null && f !== null && (
          <div className="row" style={{ gap: 16, alignItems: "flex-start", justifyContent: "center", flexWrap: "nowrap" }}>
            <Offered zone={ZONE.shop} size={SHOP_CARD} cards={f.cards.map((c, i) => ({ face: c.card, key: c.sold ? null : buy(c.card.card), uid: 2000 + i, price: c.price }))} style={{ flexWrap: "nowrap" }} />
            {f.relics.length > 0 && (
              <div className="col" style={{ gap: 10 }}>
                {f.relics.map((p) => (
                  <PartForSale key={p.relic} relic={p.relic} name={p.name} text={p.text} price={p.price} k={p.sold ? null : buyPart(p.relic)} />
                ))}
              </div>
            )}
          </div>
        )}
        {/* A card of the deck taken out for coin: the deck drawn small, each card the button that removes it. */}
        {o !== null && f !== null && !f.removalUsed && (
          <div className="col" style={{ alignItems: "center", gap: 6 }}>
            <RemovalPrice n={f.removalPrice} ends={ends} on={removes.map((l) => l.key)} />
            <Offered zone={ZONE.remove} size={SMALL} width={SMALL_ROW} style={{ maxHeight: deckH, overflowY: "auto" }} cards={o.run.deck.map((c) => ({ face: c, key: remove(c.uid), uid: c.uid }))} />
          </div>
        )}
        <Actions legal={legal} except={(l) => l.action.t === "buyCard" || l.action.t === "buyRelic" || l.action.t === "removeCard"} moveOn={(l) => (l.action.t === "leaveFence" ? "leave" : undefined)} />
      </Body>
    </>
  );
}

/** The room "Ends your visit" takes under a removal's price. */
const ENDS_H = 24;

/** A part for sale's tile: its width, and the room its name has beside its picture (168 less padding, picture and gap). */
export const PART_TILE = { w: 168, text: 168 - 20 - 48 - 8 } as const;
/**
 * The widest a capital of the display face runs, in ems with its tracking: Arial Narrow's about 0.58 (the cut name's
 * eight letters filled 92 px at 20), the Arial it falls back to about 0.72.
 */
export const DISPLAY_EM = 0.74;
/** A part's name at its size in the tile, in px. */
const PART_NAME_PX = 16;

/**
 * A part's name size in its tile: its longest word whole on one line (T7 r1 p1 fixer, 2026-12-15; L140, the lookers'
 * found 3 and 1: PATCHWORK DECK read "PATCHWOR" at the cart, a word too long for the tile cut at its edge).
 */
export function partNamePx(name: string): number {
  const longest = Math.max(1, ...name.split(/\s+/).map((x) => x.length));
  return Math.min(PART_NAME_PX, Math.floor(PART_TILE.text / (longest * DISPLAY_EM)));
}

/** A part for sale: its picture, name and price, the button that buys it; what it does when pointed at. */
function PartForSale(props: { readonly relic: string; readonly name: string; readonly text: string; readonly price: number; readonly k: ActionKey | null }) {
  const tip = useTip({ title: `${props.name}: ${props.price} coin`, line: props.text });
  return (
    <ActionButton actionKey={props.k} tip={tip} attrs={{ "data-part": props.relic }} style={{ width: PART_TILE.w, display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", textTransform: "none", textAlign: "left", whiteSpace: "normal" }}>
      <span aria-hidden="true" style={{ width: 48, height: 48, flex: "none" }}>
        <Art artKey={ART.part(props.relic)} w={48} h={48} fit="contain" />
      </span>
      <span className="col" style={{ gap: 2, alignItems: "flex-start", minWidth: 0 }}>
        <span className="display" data-part-name="" style={{ fontSize: partNamePx(props.name), lineHeight: 1.1 }}>
          {props.name}
        </span>{" "}
        <Price n={props.price} on={props.k} />
      </span>
    </ActionButton>
  );
}

/** What a removal costs: the coin and the number, and, where it leaves nothing to pay for, that it ends the visit. */
function RemovalPrice(props: { readonly n: number; readonly ends: boolean; readonly on: readonly ActionKey[] }) {
  // With too little coin it says so, not to pick a card (T7 r2, first-timer 12: at 64 coin it said "Pick a card" and no card took it).
  const tip = useTip({ title: `Remove a card: ${props.n} coin`, line: props.on.length === 0 ? `You need ${props.n} coin to take a card out.` : props.ends ? "Pick a card of your deck to take it out. Then nothing here is left that you can pay for, so your visit ends." : "Pick a card of your deck to take it out." });
  const claim = props.on.length === 0 ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.n, on: props.on.map((k) => k as string) });
  return (
    <span className="col" style={{ alignItems: "center", gap: 2 }}>
      <span {...tip} {...claim} role="img" aria-label={`Remove a card for ${props.n} coin`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-lg)" }}>
        <Glyph name="junk" size={22} />
        <Glyph name="gold" size={22} />
        <span>{props.n}</span>
      </span>
      {props.ends && <span data-removal-ends="true">Ends your visit</span>}
    </span>
  );
}

// ---- the fix (the template's Study) -----------------------------------------------------------------------------------------

function Fix(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const legal = m.legal;
  const up = (uid: number) => legal.find((l) => l.action.t === "upgrade" && l.action.card === uid)?.key ?? null;
  const back = o?.screen.view === "study" && o.screen.back === true;
  const finish = legal.find((l) => l.action.t === "finishStudy");
  return (
    <>
      <Bar {...props} />
      <Body region="study" rect={under(props)}>
        {o?.screen.view === "study" && <Offered zone={ZONE.fix} size={o.screen.upgrades.length > 5 ? SMALL : CARD} width={o.screen.upgrades.length > 5 ? SMALL_ROW : undefined} cards={o.screen.upgrades.map((c) => ({ face: c, key: up(c.uid), uid: c.uid }))} />}
        {/* While no card is fixed at a stop of one thing or another, finishing goes back to its choices (StudyView.back). */}
        <Actions legal={legal} except={(l) => l.action.t === "upgrade" || (back && l.action.t === "finishStudy")} moveOn={(l) => (l.action.t === "finishStudy" ? "done" : undefined)} />
        {back && finish !== undefined && (
          <ActionButton actionKey={finish.key} moveOn="back" style={{ textTransform: "none" }}>
            Back
          </ActionButton>
        )}
      </Body>
    </>
  );
}

// ---- the end of the run -----------------------------------------------------------------------------------------------------

/** A Stash's word, the page key's (the bible's `page/key/stash`). */
const STASH_WORD = story.strings?.find((x) => x.path === "page/key/stash")?.text ?? "Stash";

/** What Wheels says over a run lost (the bible's `loss/line`, story 8.5: she picks up the zine), or null. */
export const LOSS_LINE: string | null = story.strings?.find((x) => x.path === "loss/line")?.text ?? null;
const MENTOR = story.cast.find((c) => c.id === "mentor")?.name ?? "Wheels";

/**
 * The end of the run: the act's own place on its dark ground behind it, and on a loss Wheels's line from the story
 * (T7 r1 p1 fixer, 2026-12-15; the lookers' found 8 and 16: a bare "You lost" on slate). The title and new-run pages
 * are the shell's (ask T7-front-pages).
 */
function Ending(props: Props) {
  const o = pageObs(props.model);
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const { w, h } = props.box.size;
  return (
    <Body region="ending" rect={{ x: 0, y: 0, w, h }}>
      <div data-region="ending-picture" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        <Art artKey={ART.plate(o?.run.act ?? 1)} w={w} h={h} fit="cover" />
        {/* The page's own ground laid over it, so its words read as they did on the bare page. */}
        <div style={{ position: "absolute", inset: 0, background: "var(--back)", opacity: 0.72 }} />
      </div>
      <h1 style={{ position: "relative", fontSize: "var(--fs-title)" }}>{won ? "You won" : "You lost"}</h1>
      {!won && LOSS_LINE !== null && (
        <div style={{ position: "relative" }}>
          <Captions lines={[{ by: MENTOR, text: LOSS_LINE }]} words="story" />
        </div>
      )}
      <TipButton words={{ title: "Title", line: won ? "Back to the title. The run is won." : "Back to the title, to start again." }} data-control="to-title" data-move-on="title" onClick={() => props.send({ kind: "title" })} style={{ position: "relative" }}>
        TITLE
      </TipButton>
    </Body>
  );
}

function Deck(props: Props) {
  const o = props.model.obs;
  return (
    <div className="row" data-zone={ZONE.deck} style={{ gap: 6, marginTop: 8 }}>
      {(o?.run.deck ?? []).map((c) => (
        <Card key={c.uid} face={faceOf(c)} w={104} h={146} zone={ZONE.deck} kindWord={false} />
      ))}
    </div>
  );
}

// ---- what stands over a page --------------------------------------------------------------------------------------------------

/** Each picture of the scenes the run plays now (core `MapView.scenes`), in order: its art key, and its lines by who says them. */
export function scenePictures(o: Observation | null): readonly ScenePicture[] {
  return (o?.run.map?.scenes ?? []).flatMap((x) => x.panels.map(pictureOf));
}

/** The pictures of a run's ending (core's over view's `ending`: the last act's, on a run won), or none. */
export function endingPictures(o: Observation | null): readonly ScenePicture[] {
  const s = o?.screen;
  return s?.view === "over" ? (s.ending ?? []).map(pictureOf) : [];
}

/**
 * Every picture played over the page now, in order: a seam between acts the step just played (slice.tsx `seamOf`), the
 * scenes the map plays, and a won run's ending (T7 r2, looker-rules 1 and 12: the seams and the ending were placed or
 * placeable and none was drawn).
 */
export function overPictures(m: Pick<Model, "obs" | "shown" | "seam">): readonly ScenePicture[] {
  const o = pageObs(m);
  return [...(m.seam ?? []), ...scenePictures(o), ...endingPictures(o)];
}

/** The room under the bar a panel over the page stands in. */
const overRect = (props: Props): Rect => ({ x: PAD, y: BAR_H + PAD, w: props.box.size.w - 2 * PAD, h: props.box.size.h - BAR_H - 2 * PAD });

/**
 * A scene the run plays as it comes to a row of its map, over the page the step left, one picture at a time; CONTINUE
 * goes on, and after the last the page is the player's. The core keeps the scene until the player's next action, so a
 * save taken on it opens on it again.
 */
function SceneOver(props: Props) {
  const m = props.model;
  const pictures = overPictures(m);
  const n = Math.min(m.scene, pictures.length - 1);
  const picture = pictures[n];
  if (picture === undefined) return null;
  return <ScenePanel at={{ rect: overRect(props), radius: 12 }} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={() => props.send({ kind: "local", msg: { t: "scene" } })} />;
}

/**
 * A rest the run went straight on from into a fight (slice.tsx `healedBefore`): over the fight it came to, what the rest
 * healed, until it is pressed, so the stop she chose is seen to happen before the fight (ask beast T7-rest-seen). A rest
 * taken on the map is seen in the run bar instead, and the map stays the page.
 */
function RestedOver(props: Props) {
  const heal = props.model.rest?.heal ?? 0;
  const rect = overRect(props);
  const tip = useTip({ title: "Go on", line: `You rested and healed ${heal}. Go on to what comes next.` });
  return (
    <UiButton control="go-on" tip={tip} label={`You rest and heal ${heal}. Go on`} onClick={() => props.send({ kind: "local", msg: { t: "restSeen" } })} style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "var(--back)", color: "var(--on-back)", border: "none", zIndex: "var(--z-dialog)" }}>
      <span data-region="rested" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 12, fontSize: "var(--fs-title)" }}>
        <Glyph name="rest" size={64} />
        <span>+{heal}</span>
      </span>
      <span style={{ fontSize: "var(--fs-lg)" }}>You rest. Go on.</span>
    </UiButton>
  );
}

/**
 * Where the model says the page is: the presented observation's screen. A page of the map where she must first rest or
 * fix (a Rest's choice: its legal acts are `offDuty`) is the Rest's own page.
 */
export function route(m: Model): Route {
  const v = pageObs(m)?.screen.view;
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
      return m.legal.some((l) => l.action.t === "offDuty") ? { view: "rest" } : { view: "run" };
  }
}

/** The pages. This game dresses none (dress.tsx `DRESS` null, decision 8): `dress` is the client's switch, read by none here. */
export function viewsOf(_dress: Dress | null): Views<Shape> {
  return {
    run: Run,
    layer: layerOf,
    fight: Fight,
    reward: Reward,
    rest: RestStop,
    services: { fence: Shop, study: Fix },
    ending: Ending,
    drawers: { deck: Deck, map: MapDrawer },
    route,
    // A scene the run plays now, until the player has gone on from its last picture (page.ts SCENE_OVER, `:<n>` from 1);
    // a rest the run went straight on from, over the fight it came to.
    over: (m) => (m.scene < overPictures(m).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: SceneOver } : m.rest !== null && route(m).view === "fight" ? { name: "rested", view: RestedOver } : null),
    stage: (m, box) => sceneOf(m, box),
    keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
  };
}

export const views: Views<Shape> = viewsOf(DRESS);
