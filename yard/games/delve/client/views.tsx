// Delve's pages (packages/shell/src/game.ts `Views`): the run layer between fights (the act's map, grid.tsx, over its
// rock cut open, hillmap.tsx, with the forge beside it), the fight (fight.tsx, over the stage table.tsx stands), the reward (a
// card for the deck or a relic, and the forge; the run's first choice is drawn on it too), a night at the bunk (bunk.tsx), an event
// (`EventPage`: its choices, then what came of the one taken), the trader (stall.tsx), the ending, and the deck
// drawers. Her frame (frame/frame.tsx) is round every page. A card
// is drawn as the fight draws it (table.tsx `faceOf`: its width as blocks and its tier on the face, its sentence a
// tooltip). Every legal action has one control on its page; one a page draws no part for is a plain button with its
// name (`Leftover`). The title and the difficulty page are the mine entrance (skin/theatre.tsx `Descent`), and nothing is played over a page:
// the story's interruptions were taken out at the owner's ask (2026-12-13, through Codex).
//
// A1 r2 (2026-12-12, LN162): the run opens on the first morning's choice and travels the act's map, whose stops hold a
// rest, Keld's bench and the stall's trade beside the fights. How these pages look is G2's; they are built from the shell's
// parts and say what the engine does.
//
// G2 (the pages unit, 2026-12-12; run/results/G2/r1/p0/architect.md): every card a page draws stands in a peek
// (peek.tsx `Peekable`); the run page says the place by its name and keeps the rest of its words in tooltips (L60); the
// forge lists every raise the deck could take here, those the ore does not reach greyed with what they lack; the rest is
// the house's bunk (`HOUSE_ART`), never the map; a keepsake offered can be left where the engine lets it be; the ending
// names what took Wren and how deep she got when she falls, and after a won run shows the run's counts, then the
// credits, then the title.

import type { CSSProperties, ComponentType, ReactNode } from "react";
import { createElement, memo, useEffect, useMemo, useRef, useState } from "react";
import type { CardFaceView, CardView, FenceView, HubView, Json, Observation, RelicId, RunState } from "../../../packages/core/src/index.ts";
import { relicsOffered } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, GameClient, Legal, Rect, Route, Size, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { Title } from "../../../packages/shell/src/app/Title.tsx";
import { NewRun } from "../../../packages/shell/src/app/NewRun.tsx";
import { Descent, Garden, firstStyle, minePhoneStyle, mineStyle, nameStyle, newRunStyle } from "./skin/theatre.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { CardsLevel } from "../../../packages/shell/src/ui/card/Card.tsx";
import { ActionButton, TipButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { AgainButton, ChooseButton, QUIET, useEndingOffer } from "../../../packages/shell/src/ui/Again.tsx";
import { DealOffer, OneDeal, RunDeal, useFreshDeal } from "../../../packages/shell/src/ui/Deals.tsx";
import { DEALS_DRESS } from "./deals.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Card, OFFERS, Still, pixelsOf } from "./card.tsx";
import { Glyph, useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { EndLine, LastRuns } from "../../../packages/shell/src/ui/Past.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { shortOf, whyNot } from "../../../packages/shell/src/ui/refused.ts";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { howFar } from "../../../packages/protocol/src/index.ts";
import { HerPlate, ON_PLATE, Slab, WayOn, WonPlace, fellOn, wonPlaces, wonStone, wonWay } from "./slabs.tsx";
import { Named, heldBy, namedIn, takeWords } from "./named.tsx";
import { whyMore } from "./things.tsx";
import { PLACE_NAMES } from "../content/fights.ts";
import { HARD_SAYS } from "../content/second.ts";
import { TIER_NAMES } from "../mechanics/types.ts";
import { look } from "./art.tsx";
import { BELT, LIP, WALL, overBelt } from "./frame/room.ts";
import { Herself, besideHer, hersIn, inCorner, narrowIn } from "./frame/herself.tsx";
import { OreCount, kitDoes, metalInk, metalName } from "./bar.tsx";
import { Frame } from "./frame/frame.tsx";
import { KIT_FLAGS } from "../content/kit.ts";
import { DIG_ON_KEY, DigOnButton, MapOpens, RoomOpens, leavesFace } from "./digon.tsx";
import { Rest, atBunk, nightKeys, nightsAt } from "./bunk.tsx";
import { Fight, fightKeys } from "./fight.tsx";
import { ActMap, HarderTag, OreTag, Tag, layerOf, placeOfAct, stopsOpen } from "./grid.tsx";
import type { Rock } from "./hillmap.tsx";
import { HillPicture, deskPlaces, isRockWhole } from "./hillmap.tsx";
import { rockOf, useDrawnAhead, useFirstPictures } from "./offered.tsx";
import { OfferedPair, deskPair } from "./pair.tsx";
import { changes } from "./found.tsx";
import { Given } from "./gave.tsx";
import { Peekable, inDrawer } from "./peek.tsx";
import { EventPlace } from "./places.tsx";
import { KingPage } from "./king-page.tsx";
import { kingAsked, kingStartOf, leaveKing } from "./king.ts";
import { Climbs, LitHouse, isClimbWhole, useClimb, useEndingAhead, useLights } from "./climb.tsx";
import { BestWork, DEALS_H, DigPicture, DigSpots, WAYS_H, clearOf, digRoom, dugOf, oneLine, useDigFrame } from "./lastdig.tsx";
import { RUN } from "./skin.tsx";
import { BOARD, BOARD_ROUND, stoneOn } from "./blocks.ts";
import { ACTS } from "./skin/lastdig.ts";
import { stopOf } from "./skin/wayside.ts";
import type { DelveObs, ForgePlace, GlyphName, Model, Msg, Next, OrePay, Raised, Shape } from "./shape.tsx";
import { CONTROL, DRAWER, HOUSE_ART, VALUE, ZONE, actWord, keepsakeArt } from "./shape.tsx";
import { Trader } from "./stall.tsx";
import { useLively, usePace } from "./lively.ts";
import { BLOW, Raising, StruckSheet, raisingIn, struck, useStone } from "./raise.tsx";
import type { Stone } from "./raise.tsx";
import { Taken, offerUid } from "./taken.tsx";
import { WaitsAhead } from "./waits.tsx";
import { comesUp } from "./stall-moves.tsx";
import { useWalk, useWayOut } from "./walk.tsx";
import { dugOre } from "./won.tsx";
import { Stats } from "./stats.tsx";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { forgeMenu, forgePrice } from "../mechanics/course/forge.ts";
import { GO_ON } from "../mechanics/course/events.ts";
import type { EventChoiceView, EventPage as EventView } from "./event.ts";
import { dearAttrs } from "./no.ts";
import { DigPage } from "./dig.tsx";
import { DARK_DOES, HAND_WIDEST, darkLine, faceOf, firesAtMetal, liftWords, playedGame, raisedTier, sceneOf } from "./table.tsx";
import { useSaid } from "./phone/words.tsx";
import { SettingsBench } from "./bench.tsx";
import { PhoneRest, PhoneReward, PhoneRun, PhoneEvent, PhoneTrader } from "./phone/views.tsx";

type Props = ViewProps<Shape>;

export const PAD = 16;
export const CARD = { w: 152, h: 212 } as const;
/** A card offered after a fight, or on the first morning, on a desk: where one meets it for the first time, so it stands larger than any other and its words with it (as asked, 2026-12-23). `most`: across, with `least`'s shape. */
export const OFFERED = { least: { w: 176, h: 220 }, most: 244, laid: 188, words: 16.5 } as const;
/** What a card offered `r` large is laid out at before it is drawn at its size: with the room for it, its words stand a quarter larger than a hand card's. */
export function offeredAt(r: { readonly w: number; readonly h: number }): { readonly w: number; readonly h: number } {
  return { w: OFFERED.laid, h: Math.round((OFFERED.laid * r.h) / r.w) };
}

/** The page's observation: the one presented (a step's first, until a cut). */
export const pageObs = (m: Model): DelveObs | null => m.shown ?? m.obs;
/**
 * What may be done on the page as it is drawn. Regression (a walk through Act 1, 2026-12-23): the stall and an event read the
 * run's own (`Model.legal`), the next page's already while theirs still faded, so "Lay Pick on block 1" and eleven more stood
 * on the stall as she left it for a fight.
 */
export const pageLegal = (m: Model): readonly Legal<Shape>[] => pageObs(m)?.legal ?? [];

/**
 * A button that is a card: no frame of its own, and its words set as a card sets them anywhere else, a two-line title
 * at the left (T7 r3 fixer, 2026-12-09, looker-screen 4: a button centres its text, so "RAISE THE FOLD" stood centred
 * on the reward and left in the hand and the drawer). A laid card's button (course.tsx `LaidCard`) does the same.
 */
export const CARD_BUTTON: CSSProperties = { padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", textAlign: "left" };
const bare = CARD_BUTTON;

/** A card offered as a reward: pressing it takes it into the deck, or the cards `takes` names. Its sentence is its tooltip; its next tier, its peek. */
export function OfferedCard(props: { readonly takes?: readonly string[]; readonly face: CardFaceView; readonly uid: number; readonly k: ActionKey | null; readonly o: Observation; readonly size?: { readonly w: number; readonly h: number }; readonly attrs?: Readonly<Record<string, string>> }) {
  const f = faceOf(props.face, props.uid, props.o);
  const tip = useSaid(f.said);
  // A phone's reward draws its cards at the room's read face (phone/views.tsx); the desk's at `CARD`.
  const at = props.size ?? CARD;
  return (
    <Peekable change={{ adds: props.takes ?? [props.face.card] }} card={props.face} uid={props.uid} o={props.o} w={at.w} h={at.h}>
      <ActionButton actionKey={props.k} tip={tip} attrs={props.attrs} style={bare}>
        <Card face={f.face} w={at.w} h={at.h} zone={ZONE.reward} tips kindWord={false} textLeast={at.w === OFFERED.laid ? OFFERED.words : undefined} />
      </ActionButton>
    </Peekable>
  );
}

/**
 * A card of the deck, in the drawer, with its next tier on its peek. A drawer marks no card as come in after a shuffle,
 * nor any other difference that no longer matters to play (B5.15-shuffle-marks): the drawer's cards are drawn alike.
 */
function DeckCard(props: { readonly card: CardView; readonly o: Observation }) {
  const f = faceOf(props.card, props.card.uid, props.o);
  const tip = useSaid(f.said);
  return (
    <Peekable card={props.card} uid={props.card.uid as unknown as number} o={props.o} w={CARD.w} h={CARD.h}>
      <span {...tip} style={{ display: "inline-flex" }}>
        <Card face={f.face} w={CARD.w} h={CARD.h} zone={ZONE.deck} tips kindWord={false} />
      </span>
    </Peekable>
  );
}

// ---- the forge ---------------------------------------------------------------------------------------------------

/** One of the forge's offers as the page draws it: the deck's card, the tier it goes to, and what it costs. */
export type ForgeOffer = {
  readonly key: ActionKey;
  /** The card raised, or null when the offer names none the deck holds (it is then drawn as a button with its name). */
  readonly card: CardView | null;
  /** The tier the raise takes it to (table.tsx `raisedTier`); 0 with no card. */
  readonly to: number;
  /** The tier it will fire at then, under the keepsakes held (table.tsx `firesAtMetal`), as its face will say. */
  readonly fires: number;
  readonly hub: HubView;
  /** The price as ore of a metal, or null when the module words it otherwise. */
  readonly ore: OrePrice | null;
  /** Its price in each metal that may pay for it here (`ForgeRaise`), where the page has asked. */
  readonly ways?: readonly Way[];
};

/** So much ore of a metal, as a raise's price; and that with what the pack holds of the metal. */
type OrePrice = { readonly metal: number; readonly n: number };
type Way = OrePrice & { readonly held: number };

/** The forge's offers legal now, in the module's order (best first), from the page's screen (`BoardView.hub`, `RewardView.hub`). */
export function forgeOffers(o: DelveObs | null, legal: readonly Legal<Shape>[]): readonly ForgeOffer[] {
  const s = o?.inner.screen;
  if (o === null || s === undefined || (s.view !== "board" && s.view !== "reward")) return [];
  const now = new Map(legal.map((l) => [l.key as string, l.key]));
  return (s.hub ?? []).flatMap((h): ForgeOffer[] => {
    const key = now.get(h.key);
    // A night at the bunk (`instead`) is the bunk's page's to draw (bunk.tsx), and dig on its own control's (digon.tsx):
    // neither is a tile of the forge.
    if (key === undefined || h.instead === true || h.key === DIG_ON_KEY) return [];
    // The course's payload is `raise:<uid>` and its price "<n> <metal> ore" (course/forge.ts forgeMenu).
    const uid = /raise:(\d+)$/.exec(h.key)?.[1];
    const card = uid === undefined ? null : (o.inner.run.deck.find((c) => c.uid === Number(uid)) ?? null);
    const price = /^(\d+) (.+) ore$/.exec(h.price);
    const metal = price === null ? -1 : (TIER_NAMES as readonly string[]).indexOf(price[2]!);
    const to = card === null ? 0 : raisedTier(card, o.inner);
    return [{ key, card, to, fires: card === null ? 0 : firesAtMetal(card.card, to, o.inner), hub: h, ore: price === null || metal < 0 ? null : { metal, n: Number(price[1]) } }];
  });
}

/**
 * A forge tile: the card's picture, its name under it, then the tier it goes to and the price, each a glyph and its
 * number. What it will read is its tooltip, and its raised face its peek. The name is the owner's side's word
 * (2026-12-22, over G2's of 2026-12-12, which left it to the tooltip): a player could not tell a tile's card by its
 * sign, and up to three pairs of tiles wore one.
 */
const TILE: TileBox = { w: 150, h: 100, pic: { w: 148, h: 52 } };
/** On the won fight's ledge, before the rock. */
const LEDGE_TILE: TileBox = { ...TILE, on: "var(--plate)" };
/** On a phone the picture stands at the left, its name and marks beside it: a finger's column shows two tiles whole. */
export const PHONE_TILE: TileBox = { w: 150, h: 60, pic: { w: 44, h: 44 }, beside: true };
/** A tile's box and its picture's: the picture over the name and the marks, or `beside` them. */
type TileBox = { /** What it stands on, where that is no plain ground to read it on. */ readonly on?: string; readonly w: number; readonly h: number; readonly pic: { readonly w: number; readonly h: number }; readonly beside?: true };
/** The least a tile's picture is tall where the rows need its room (`lowered`). */
const PIC_LEAST = 28;
/** A tile no taller than `h`, its picture lower for it, as far as that goes. */
const lowered = (box: TileBox, h: number): TileBox => {
  const pic = box.beside === true ? box.pic.h : Math.max(PIC_LEAST, Math.min(box.pic.h, box.pic.h - (box.h - h)));
  return pic === box.pic.h ? box : { ...box, h: box.h - (box.pic.h - pic), pic: { ...box.pic, h: pic } };
};

/** The top of the ladder, roots-metal: a raise to it is the ladder's jump (LN10; screens.json, Smithing). */
export const TOP_TIER = TIER_NAMES.length - 1;

/**
 * What else the raise may be paid in, after its price: the forge takes the softest ore the pack holds enough of
 * (course/forge.ts `payWith`). Regression (a fresh player, 2026-12-23): Chisel cost 3 lake-iron, and after more ore was dug
 * 5 roots-metal, and nothing said why.
 */
const otherWays = (ore: OrePrice | null | undefined, ways: readonly Way[]): string =>
  ways
    .filter((w) => w.metal !== ore?.metal)
    .map((w) => (w.held >= w.n ? ` With less than that it takes ${w.n} ${metalName(w.metal)} ore.` : ` ${w.n} ${metalName(w.metal)} ore would pay for it too, and you have ${w.held}.`))
    .join("");

/** What a forge tile's words read from: its card, and the forge's own name, price and words for the raise (core `HubOffer`). */
type RaiseWords = { readonly card: CardView | null; /** The tier the raise takes it to (`raisedTier`); 0 with no card. */ readonly to: number; /** The tier it fires at then (`firesAtMetal`). */ readonly fires: number; readonly hub: { readonly name: string; readonly price: string; readonly gives?: string }; readonly ore?: OrePrice | null; readonly ways?: readonly Way[] };

/**
 * A forge offer's words: what it costs, then what the card will read (T7 r7 fixer, 2026-12-10, looker-first-timer F5:
 * the hover said nothing of the 3 ore, which only the screen reader's label named).
 */
export function offerWords(offer: RaiseWords): { readonly title: string; readonly line: string } {
  const c = offer.card;
  const cost = `It costs ${offer.hub.price}.${otherWays(offer.ore, offer.ways ?? [])}`;
  // A raise to the top of the ladder says so: it is the ladder's jump (screens.json, Smithing).
  const top = c !== null && offer.to === TOP_TIER ? ` ${metalName(TOP_TIER).replace(/^./, (a) => a.toUpperCase())} is the top of the ladder.` : "";
  return {
    title: c === null ? offer.hub.name : `Forge ${c.name} to ${metalName(offer.to)}`,
    line: `${offer.hub.gives === undefined ? cost : `${cost} Then it will read: ${offer.hub.gives}`}${offer.fires > offer.to ? ` ${liftWords(offer.fires - offer.to)}` : ""}${top}`,
  };
}

/** A glyph on a forge tile, its name beside it with Names on, as a card face's glyphs take theirs. */
function TileGlyph(props: { readonly name: string; readonly size: number; readonly labels: boolean; readonly children?: ReactNode }) {
  const title = useGlyphTitle(props.name);
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
      {props.children ?? <Glyph name={props.name} size={props.size} />}
      {props.labels && (
        <span className="small" data-label-of={props.name} style={{ whiteSpace: "nowrap" }}>
          {title}
        </span>
      )}
    </span>
  );
}

/**
 * A tile's look: its box, framed in the metal its card is in as the card itself is (skin.tsx `cardFrame`), and a raise to
 * the top of the ladder ringed in that metal's ink.
 */
const tileLook = (is: number, to: number | null, box: TileBox): CSSProperties => ({
  // Named only where it has one: set to nothing it took the button's own see-through ground away, and the tile was a yellow block.
  ...(box.on === undefined ? {} : { background: box.on }),
  width: box.w,
  height: box.h,
  boxSizing: "border-box",
  padding: box.beside === true ? "0 2px 0 6px" : 0,
  overflow: "hidden",
  border: `var(--stroke) solid ${metalInk(to === TOP_TIER ? TOP_TIER : is) ?? "var(--line)"}`,
  borderRadius: 0,
  display: "flex",
  flexDirection: box.beside === true ? "row" : "column",
  alignItems: "center",
  gap: box.beside === true ? 6 : 3,
});

/** A tile's picture and its card's name, with what stands under the name: side by side, or `under` each other. */
function TileCard(props: { readonly card: CardView; readonly o: Observation; readonly box: TileBox; readonly under?: boolean; readonly children: ReactNode }) {
  const { card: c, box } = props;
  const beside = box.beside === true, phone = useForm() === "phone";
  const sign = <Glyph name={faceOf(c, c.uid, props.o).face.glyph ?? "card"} size={36} />;
  const name = <span data-tile-name="" className="small" style={{ ...(phone ? { fontSize: !beside && c.name.length < 20 ? 13 : 12 } : {}), lineHeight: 1.1, ...(beside ? {} : { whiteSpace: "nowrap" }) }}>{c.name}</span>;
  return (
    <>
      <span style={{ display: "grid", placeItems: "center", width: box.pic.w, height: box.pic.h, flex: "none" }}>
        <Still card={c.card} w={box.pic.w} h={box.pic.h} sign={sign} />
      </span>
      <span className="col" style={{ gap: beside ? 2 : 4, minWidth: 0, alignItems: beside ? "flex-start" : "center", textAlign: beside ? "left" : "center" }}>
        {name}
        <span className="display" style={{ display: "flex", ...(props.under === true ? { flexDirection: "column", alignItems: "flex-start", gap: 2 } : { alignItems: "center", gap: beside ? 5 : 14 }), fontSize: beside ? 14 : "var(--fs-md)", lineHeight: 1.05 }}>{props.children}</span>
      </span>
    </>
  );
}

/**
 * What a tile draws: the card, the tier it fires at and the one it will, as its raised face says it, beside the ore it
 * takes. Regression (a fresh player, 2026-12-23): of two Guide Stones, one at 2 and one at 3, a tile said only what each
 * would be, so which was which took a hover.
 */
function TileBody(props: { readonly card: CardView; readonly o: Observation; readonly to: number; readonly fires: number; readonly ways: readonly (OrePrice & { readonly paid: boolean })[]; readonly price: string; readonly named: boolean; readonly box: TileBox }) {
  // With Names on, the first tile names its tier and ore marks; the rest draw them bare, their names in their tooltips
  // (G2 r2, looker-screen 11: "Tier" and "Ore" under each of five tiles were ten of the run page's 25 to 27 words at
  // rest, where its budget is 24, and named the same two marks five times over; L60).
  const labels = useSnap().shell.settings.labels && props.named;
  const now = firesAtMetal(props.card.card, props.card.tier, props.o);
  // On a desk a third price takes the tier mark's room. Beside its picture a phone's tile has some 88 px, which hold the
  // tiers and one price: more of them stand in a line under the tiers. Regression (2026-12-23): three stood under each
  // other beside the tiers, and in Act 3 every tile's name and last price were cut.
  const beside = props.box.beside === true, under = beside && props.ways.length > 1, full = !beside && props.ways.length > 2;
  const mark = beside || full ? 14 : 18, gap = mark === 14 ? 2 : 3;
  return (
    <TileCard card={props.card} o={props.o} box={props.box} under={under}>
      <span style={{ display: "inline-flex", alignItems: "center", gap }} {...(props.to === TOP_TIER ? { "data-top-tier": "" } : {})}>
        {!full && <TileGlyph name="tier" size={mark} labels={labels} />}
        <span data-tile-tier={`${now}-${props.fires}`} style={{ whiteSpace: "nowrap" }}>
          {now}
          <span aria-hidden="true" style={{ margin: "0 1px", fontFamily: "var(--font-body)" }}>→</span>
          {props.fires}
        </span>
      </span>
      {props.ways.length === 0 ? (
        <span className="small">{props.price}</span>
      ) : (
        <TileGlyph name="ore" size={mark} labels={labels}>
          {/* 2026-12-23: every ore that may pay for it, so its price does not change as more is dug; the one it takes now stands out. */}
          <span style={{ display: "inline-flex", alignItems: "center", gap: mark === 14 ? 4 : 8, flexWrap: "wrap" }}>
            {props.ways.map((w) => (
              <span key={w.metal} data-tile-ore={`${w.metal}:${w.n}`} style={{ display: "inline-flex", alignItems: "center", gap, ...(w.paid ? {} : { opacity: 0.5 }) }}>
                <OreCount metal={w.metal} n={w.n} size={mark} />
              </span>
            ))}
          </span>
        </TileGlyph>
      )}
    </TileCard>
  );
}

/** One offer: pressing it pays the ore and raises the card a tier. Its raised face is its peek. */
function ForgeButton(props: { readonly offer: ForgeOffer; readonly o: Observation; readonly named: boolean; readonly box: TileBox }) {
  const { offer } = props;
  const c = offer.card;
  const words = offerWords(offer);
  const tip = useSaid(words);
  if (c === null)
    return (
      <ActionButton actionKey={offer.key} tip={tip}>
        {offer.hub.name}
      </ActionButton>
    );
  return (
    <Peekable card={c} uid={c.uid as unknown as number} o={props.o} w={props.box.w} h={props.box.h} face={CARD} note={words}>
      {/* The tile has no fill of its own, so its words take the page's light ink, not the button's, which is for mustard
          (T7 r9 integrator, 2026-12-11: the voxel skin's dark button ink drew the forge's names on the dark page unread). */}
      <ActionButton actionKey={offer.key} tip={tip} style={{ ...bare, ...tileLook(c.tier, offer.to, props.box), color: "var(--paper)" }}>
        <TileBody card={c} o={props.o} to={offer.to} fires={offer.fires} ways={(offer.ways ?? (offer.ore === null ? [] : [offer.ore])).map((w) => ({ ...w, paid: w.metal === offer.ore?.metal }))} price={offer.hub.price} named={props.named} box={props.box} />
      </ActionButton>
    </Peekable>
  );
}

/**
 * A raise the ore held does not reach: drawn greyed and as no control, what it lacks in its tooltip (screens.json,
 * Crafting table: "greys out what is short of material, says what is missing"), its raised face its peek.
 */
function ShortTile(props: { readonly raise: ForgeRaise; readonly o: DelveObs; readonly named: boolean; readonly box: TileBox }) {
  const { card: c, ore, ways } = props.raise;
  const words = offerWords(props.raise);
  const lacks = ways.length === 0 ? "" : `You need ${ways.map((w) => `${w.n - w.held} more ${metalName(w.metal)} ore`).join(" or ")} for it. `;
  const said = { title: words.title, line: `${lacks}${words.line}` };
  const tip = useSaid(said);
  return (
    <Peekable card={c} uid={c.uid as unknown as number} o={props.o.inner} w={props.box.w} h={props.box.h} face={CARD} note={said}>
      <span {...tip} role="img" aria-label={`${words.title}: ${lacks.trim()}`} data-raise-short={c.uid} style={{ ...tileLook(c.tier, props.raise.to, props.box), opacity: 0.5, borderStyle: "dashed" }}>
        <TileBody card={c} o={props.o.inner} to={props.raise.to} fires={props.raise.fires} ways={ways.map((w) => ({ ...w, paid: true }))} price={props.raise.hub.price} named={props.named} box={props.box} />
      </span>
    </Peekable>
  );
}

/** The card the forge just raised, in the forge's row: as its tile was, with the tier it stands at now. */
function RaisedTile(props: { readonly card: CardView; readonly o: Observation; readonly box: TileBox; /** What the card the last blow fell on answers with (raise.tsx `struck`). */ readonly attrs: Readonly<Record<string, string>>; readonly style: CSSProperties }) {
  const c = props.card;
  const f = faceOf(c, c.uid, props.o);
  const tip = useSaid({ title: `${c.name}, raised to ${metalName(c.tier)}`, line: `It reads now: ${f.said.line}` });
  return (
    <Peekable card={c} uid={c.uid as unknown as number} o={props.o} w={props.box.w} h={props.box.h} face={CARD}>
      <span {...tip} role="img" aria-label={`${c.name}, raised to ${metalName(c.tier)}`} data-raised={c.uid} {...props.attrs} className="display" style={{ ...tileLook(c.tier, c.tier, props.box), border: "var(--stroke) dashed var(--focus)", ...props.style }}>
        <TileCard card={c} o={props.o} box={props.box}>
          <Glyph name="tier" size={18} />
          <span data-new-tier="">{firesAtMetal(c.card, c.tier, props.o)}</span>
        </TileCard>
      </span>
    </Peekable>
  );
}

/** A raise the forge here could make, the ore held or not: the card, the forge's own words for it, and its price as ore of a metal. */
export type ForgeRaise = RaiseWords & { readonly card: CardView; readonly ore: OrePrice | null; /** Its price in each metal the run can pay in here, softest first. */ readonly ways: readonly Way[] };

/** A price "<n> <metal> ore" (course/forge.ts `forgeMenu`) as ore of a metal; null when the module words it otherwise. */
function oreOfPrice(price: string): OrePrice | null {
  const m = /^(\d+) (.+) ore$/.exec(price);
  const metal = m === null ? -1 : (TIER_NAMES as readonly string[]).indexOf(m[2]!);
  return m === null || metal < 0 ? null : { metal, n: Number(m[1]) };
}

/** More ore of a metal than any raise costs, whatever keepsake sets its price. */
const PLENTY = 999;

/**
 * Every raise the forge here could make of the deck with ore enough (screens.json, Crafting table: it "lists ... every
 * raise, greys out what is short of material, says what is missing"): the course's own menu (course/forge.ts
 * `forgeMenu`) asked with plenty of every metal the act's place reaches, so the page keeps no rule of which
 * card can go higher, or with what (B5.29-page-says). The menu reads the run's deck alone (its `raisable` and `payWith`),
 * which the observation holds whole. Those the ore held reaches are the forge's legal offers (`forgeOffers`).
 */
export function forgeRaises(o: DelveObs): readonly ForgeRaise[] {
  const played = playedGame(o.inner);
  const t = courseTuning(played);
  const top = t.seamMetal[Math.max(1, o.inner.run.act) - 1];
  if (top === undefined) return [];
  const metals = [...new Set(t.seamMetal)].filter((m) => m <= top).sort((a, b) => a - b);
  const deck = Object.fromEntries(o.inner.run.deck.map((c) => [c.uid, { uid: c.uid, card: c.card, tier: c.tier, lifetime: "run", origin: String(c.uid) }]));
  // With the keepsakes held, which change a raise's price. Regression (a fresh player, 2026-12-22): with Keld's File the
  // Pick's tile said 3 ore while the pack held them and 4 while it was short.
  const run = { deck, relics: o.inner.run.relics.map((r) => r.relic) } as unknown as RunState;
  const have = (m: number): number => o.ore[String(m)] ?? 0;
  const raisesWith = (ore: Readonly<Record<string, number>>): readonly ForgeRaise[] =>
    forgeMenu(played, run, { ore } as Json).flatMap((h): ForgeRaise[] => {
      const uid = /^raise:(\d+)$/.exec(h.payload)?.[1];
      const card = uid === undefined ? undefined : o.inner.run.deck.find((c) => c.uid === Number(uid));
      if (card === undefined) return [];
      const to = raisedTier(card, o.inner);
      const ore = oreOfPrice(h.price);
      return [{ card, to, fires: firesAtMetal(card.card, to, o.inner), hub: h, ore, ways: ore === null ? [] : [{ ...ore, held: have(ore.metal) }] }];
    });
  // Each card's raise in each metal alone, as the module prices it (it takes the lowest metal past the card's tier that
  // the ore held pays for, course/forge.ts `payWith`).
  const byMetal = metals.map((m) => ({ m, raises: raisesWith({ [String(m)]: PLENTY }) }));
  // A card's raise as the page draws it: in the metal nearest in reach (the least ore still lacking) of those the run can
  // pay in here, this place's seam's or one held; the lower metal on a tie, as the module takes it. Regression (G2 r2,
  // looker-first-timer F1): asked with ore of every metal, the module priced every raise in the lowest metal, so in Act
  // 2, holding lake-iron and no bluesilver, a short tile said "You need 3 more bluesilver ore" for a raise the reward then
  // charged 4 lake-iron for, and the Salt's seam gives no bluesilver.
  const nearest = (uid: CardView["uid"]): ForgeRaise | undefined => {
    let best: { readonly r: ForgeRaise; readonly lacks: number } | undefined;
    const ways: Way[] = [];
    for (const { m, raises } of byMetal) {
      if (m !== top && have(m) === 0) continue;
      const r = raises.find((x) => x.card.uid === uid);
      if (r === undefined) continue;
      ways.push(...r.ways);
      const lacks = r.ore === null ? Infinity : Math.max(0, r.ore.n - have(m));
      if (best === undefined || lacks < best.lacks) best = { r, lacks };
    }
    return best === undefined ? undefined : { ...best.r, ways };
  };
  // In the module's order (best first), as asked with ore of every metal.
  return raisesWith(Object.fromEntries(metals.map((m) => [String(m), PLENTY]))).map((r) => nearest(r.card.uid) ?? r);
}

/** A tile of the forge: a raise the ore reaches (its offer, a control) or one it does not (short, no control). */
export type ForgeTile = { readonly open: ForgeOffer } | { readonly short: ForgeRaise };

/**
 * The forge's tiles, in the module's order (best first): each raise the forge here could make, its legal offer where
 * the ore reaches it and short where it does not; then any legal offer the list lacks, so every one has its control.
 */
export function forgeTiles(o: DelveObs | null, legal: readonly Legal<Shape>[]): readonly ForgeTile[] {
  if (o === null || (o.inner.screen.view !== "board" && o.inner.screen.view !== "reward")) return [];
  const offers = forgeOffers(o, legal);
  const byUid = new Map(offers.flatMap((f) => (f.card === null ? [] : [[f.card.uid as unknown as number, f] as const])));
  const listed = new Set<ForgeOffer>();
  const tiles = forgeRaises(o).map((r): ForgeTile => {
    const open = byUid.get(r.card.uid as unknown as number);
    if (open === undefined) return { short: r };
    listed.add(open);
    // A raise owed for nothing takes no ore, whatever the pack holds.
    return { open: open.ore === null ? open : { ...open, ways: r.ways } };
  });
  return [...tiles, ...offers.filter((f) => !listed.has(f)).map((f) => ({ open: f }))];
}

/** What stands in a place of the forge's row: a raise, or the card raised out of it on this page (`from` its tier then), as the deck holds it now. */
export type ForgeStand = ForgeTile | { readonly made: CardView; readonly from: number };

/**
 * What stands in the forge's row: each tile keeps its place while the page is open (`first`, the places before the last
 * raise on it), a raised card stands in its own, and what a raise adds (the next copy of the card, its next tier) comes
 * after them. Regression (a fresh player, 2026-12-22): one of three Picks raised made a new tile, every tile after it moved
 * one place, and the next press raised the card beside the one meant.
 */
export function forgeStands(o: DelveObs | null, tiles: readonly ForgeTile[], first: readonly ForgePlace[] = []): readonly ForgeStand[] {
  const left = [...tiles];
  const kept = first.flatMap((p): ForgeStand[] => {
    const card = o?.inner.run.deck.find((c) => (c.uid as unknown as number) === p.uid);
    if (card === undefined) return [];
    if (card.tier !== p.tier) return [{ made: card, from: p.tier }];
    // One tile stands for every copy of a card at a tier, and which copy the course names may change.
    const i = left.findIndex((t) => tileCard(t)?.card === card.card && tileCard(t)?.tier === card.tier);
    return i < 0 ? [] : left.splice(i, 1);
  });
  return [...kept, ...left];
}
const tileCard = (t: ForgeTile): CardView | null => ("open" in t ? t.open.card : t.short.card);

/** The places what stands in the row holds. */
export const forgePlaces = (stands: readonly ForgeStand[]): readonly ForgePlace[] =>
  stands.flatMap((s): ForgePlace[] => {
    const card = "made" in s ? s.made : tileCard(s);
    return card === null ? [] : [{ uid: card.uid as unknown as number, tier: "made" in s ? s.from : card.tier }];
  });

/** The forge's grid: its columns, the height its tiles stand in, and how much of that a raise on this page added. */
export type ForgeGrid = { readonly raised: Raised | null; readonly box: TileBox; readonly stands: readonly ForgeStand[]; readonly room: number; readonly cols: number; readonly h: number; readonly grew: number };

/**
 * The grid of a forge of `cols` columns that may stand `maxH` tall in a column centred on its page. It keeps the room it
 * opened with (`kept` tiles or more), and what a raise adds stands under that: the page gives `grew` back over the forge,
 * so no tile moves, and past half the room left the row scrolls. Rows that would open taller than `maxH` have lower
 * tiles. Regression (a fresh player, 2026-12-23): with sixteen kinds to raise the fourth row was cut under its picture,
 * with no name, no price and nothing that said it scrolls.
 */
export function forgeGrid(o: DelveObs, tiles: readonly ForgeTile[], raised: Raised | null, cols: number, maxH: number, kept = 0, tile: TileBox = TILE): ForgeGrid {
  const stands = forgeStands(o, tiles, raised?.places);
  const first = Math.max(raised?.opened ?? stands.length, kept);
  const room = Math.max(stands.length, first);
  const wide = Math.max(1, Math.min(first, cols));
  const box = lowered(tile, Math.floor((maxH + 6) / Math.ceil(first / wide)) - 10);
  const tall = (n: number): number => Math.ceil(n / wide) * (box.h + 10) - 10 + 4;
  const most = Math.max(box.h + 4, maxH);
  const opened = Math.min(tall(first), most);
  const h = Math.max(opened, Math.min(tall(room), Math.floor((opened + most) / 2)));
  return { raised, box, stands, room, cols: wide, h, grew: h - opened };
}

/**
 * The forge (the course's act between fights): its mark, and each raise a tile, the cards raised on this page in their
 * places, in the grid the page gives it (`forgeGrid`). A page gives that a fixed count of columns, so a new window size
 * never moves a tile to another row, and a height that follows the window's, so the page never jumps by a row (the
 * owner's B5.13: resizing never pops or jumps). It stays while it shows a raise, though no offer is left.
 */
export function Forge(props: { readonly grid: ForgeGrid; readonly o: DelveObs; readonly short?: string | null; readonly onPlate?: boolean; /** Its tiles alone, in a room that needs no word for them (slabs.tsx). */ readonly bare?: boolean; /** Its top on the page, where it stands apart from the column. */ readonly top?: number; /** Where Wren strikes what is raised, on a page with her at the stone. */ readonly stone?: Stone | null }) {
  // How high the forge raises a card here: the place's metal (synthesis 2.13; T7 r4 fixer, 2026-12-09,
  // looker-first-timer F8: after one raise Drive Home was no longer offered, and nothing said bluesilver is as high as
  // the Fell's forge goes).
  const tip = useTip({ title: "The forge", line: forgeWords(props.o.inner) });
  const { raised, box, stands, room, cols, h } = props.grid, pace = usePace();
  const list = useRef<HTMLDivElement>(null);
  const open = stands.filter((t) => "open" in t).length;
  // The raise under way: its tile is still on offer on the page as it is drawn, at the tier it goes to.
  const raising = stands.flatMap((s) => ("open" in s ? [s.open] : [])).find((f) => raised !== null && f.to === raised.tier && (f.card?.uid as unknown) === raised.uid);
  return (
    <div data-region="forge" {...(props.onPlate === true ? OTHERS_CLEAR : {})} className="col" style={{ ...(props.onPlate === true ? BOARD_ROUND : {}), gap: 8, alignItems: "center", flex: "none", ...(props.top === undefined ? {} : { position: "absolute", top: props.top, left: "50%", transform: "translateX(-50%)" }) }}>
      {props.bare !== true && <span {...tip} role="img" aria-label="The forge" className="row" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        <Glyph name="forge" size={30} />
        {open === 0 && props.short != null ? (
          // With nothing on offer the forge says why, in place of its invitation: after a raise that left too little ore
          // for another it still read "Raise a card with ore." over the raised tile alone, with nothing to say why no raise
          // was offered (T7 r11 fixer, 2026-12-11, looker-rules 7; it said why only while no tile stood).
          <span data-forge-short="" className="small">
            <Words text={props.short} />
          </span>
        ) : (
          <span className="small">
            <Words text={FORGE_LINE} />
          </span>
        )}
      </span>}
      <StruckSheet />
      {raised !== null && raising?.card != null && pace > 0 && (
        <Raising raised={raised} card={raising.card} to={{ tier: raising.to, text: raising.hub.gives ?? "" }} o={props.o} stone={props.stone ?? null} tile={() => list.current?.children[stands.findIndex((s) => "open" in s && s.open === raising)]} />
      )}
      <div data-forge-tiles={room} className="col" style={{ minHeight: h, maxHeight: h, gap: 0 }}>
        <div ref={list} style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${box.w}px)`, gap: 10, flex: "1 1 auto", minHeight: 0, alignContent: "start", overflowY: "auto", overflowX: "hidden", padding: 2 }}>
          {stands.map((t, i) =>
            "made" in t ? (
              <RaisedTile key={`raised:${t.made.uid}:${t.from}`} card={t.made} o={props.o.inner} box={box} {...struck(raised?.uid === (t.made.uid as unknown as number), pace)} />
            ) : "open" in t ? (
              <ForgeButton key={t.open.key} offer={t.open} o={props.o.inner} named={i === 0} box={box} />
            ) : (
              <ShortTile key={`short:${t.short.card.uid}`} raise={t.short} o={props.o} named={i === 0} box={box} />
            ),
          )}
        </div>
        {box.beside !== true && <ScrollMore list={list} name="forge" bare />}
      </div>
    </div>
  );
}

/** How high the forge raises a card in the run's act: its place's metal, as a tier (course tuning `seamMetal`). */
export const forgeTop = (o: Observation): number => courseTuning(playedGame(o)).seamMetal[Math.max(1, o.run.act) - 1] ?? 0;

/** The forge's words: where ore comes from, and how high it raises a card here. */
export function forgeWords(o: Observation): string {
  const top = forgeTop(o);
  return `Ore comes from the seam you dig in a fight. A raised card stays raised for the rest of the run.${top === 0 ? "" : ` Here the forge raises a card as high as ${metalName(top)}.`}`;
}

/**
 * Why the forge offers nothing now, in a line under its mark: the ore a raise takes here, or that no card can go higher
 * here. The forge stands on every page after a fight won, so its absence never goes unsaid (T7 r5
 * fixer, 2026-12-09, looker-first-timer F5: the forge's row was on the reward page when the ore covered a raise and gone
 * when it did not, and nothing said a raise takes 3 ore).
 */
export function forgeShort(o: DelveObs): string | null {
  const t = courseTuning(playedGame(o.inner));
  const top = t.seamMetal[Math.max(1, o.inner.run.act) - 1];
  if (top === undefined) return null;
  const price = forgePrice(t, top);
  const have = o.ore[top] ?? 0;
  const raises = forgeRaises(o);
  if (raises.length === 0 && have >= price) return "No card in your deck can go higher here.";
  // The ore held is her belt's to show (T7 r9 p1 fixer, 2026-12-11, looker-rules 10; L60). A price is named
  // only where every raise the forge lists takes it; where they take ore of different metals, each tile says its own.
  // Regression (G2 r2, looker-screen 9, looker-first-timer F1): in Act 3 the line said "A raise here takes 6 roots-metal
  // ore." over a tile that raised a Brace for 3 bluesilver.
  const prices = new Set(raises.map((r) => (r.ore === null ? r.hub.price : `${r.ore.n} ${metalName(r.ore.metal)} ore`)));
  const one = prices.size === 1 ? [...prices][0]! : prices.size === 0 ? `${price} ${metalName(top)} ore` : null;
  return one === null ? "Your ore is short of every raise here." : `A raise here takes ${one}.`;
}

/** What may be pressed on the reward: the tooltip of one thing never stands over another (shell Tip.tsx `data-tip-clear`). */
const OTHERS_CLEAR = { "data-tip-clear": "others" } as const;

/** The height of the reward's line that the fight was won. */
const WON_H = 32;
/** The height of the reward's line that names the fight it opens. */
const NEXT_H = 24;
/** The height of a row of relics offered (the shell's `ThingOffer`: its picture, name and words). */
const RELIC_H = 300;
/** The height of a keeper's thing taken, as the reward of the fight that gave it shows it (`KitTaken`). */
const KIT_TAKEN_H = 56;
/** The height of the reward's way on, Skip. */
const SKIP_H = 44;

/**
 * The heal after a fight won, on its reward (T7 r6 fixer, 2026-12-09, looker-first-timer F10), as its tooltip says it: the
 * rule with its number (2026-12-22, a first player: +4, then +12, then +5, and nothing said why). `n`: what she got back
 * as the fight ended; `heals`: what each fight won gives back; what is past that came from what she holds. Where another act
 * gives back another, it says that the number is this act's.
 */
export const healedWords = (n: number, full: number, heals: NonNullable<DelveObs["heals"]> = { n, byAct: false }): string =>
  `Each fight you win${heals.byAct ? " in this act" : ""} gives back ${heals.n} health, up to your full ${full}.${n > heals.n ? ` Your cards and keepsakes gave ${n - heals.n} more.` : ""}`;

/**
 * The fight a reward's choice opens, in few words, its tooltip (`nextTip`) saying the rest: the act's end, the act's last
 * fight by name, any other as the next fight (T7 r7 fixer, 2026-12-10, looker-first-timer F7, F8: "Salt-Eels starts as
 * soon as you take a card or skip" read as a broken sentence, and it was the only word that Act 1 was over). T7 r11
 * fixer (2026-12-11, looker-screen 3): as whole sentences the reward before the Great Tor held 46 words at rest and the
 * one at the act's end 49, against the reward's own 30 (facts.tsx `budgets`), and the act's end said two heals in a row;
 * the heal the act's end gives back is now a mark by the health glyph beside these words (`NextFight`).
 */
export function nextWords(next: Next): string {
  if (next.act !== null) return `Act ${actWord(next.act - 1)} is over.`;
  // The act's boss is "Next:" too, marked by the boss's tag beside it (`NextFight`). Regression (G2 r2,
  // looker-first-timer F3): "Last fight: The Great Tor" under "You won the fight." read as the fight just won.
  if (next.boss) return `Next: ${next.name}`;
  // LN117 (2026-12-11, the maintainer): a fight the run goes straight on to, with no run page between, is named here,
  // in few words, and its tags and tooltip say the rest.
  return `Next: ${next.name}`;
}

/** The tooltip of that line: when the next fight starts, what the act's end gives back, whether it is a harder fight, and the ore it pays, as its way on the run page says it. */
export function nextTip(next: Next): { readonly title: string; readonly line: string } {
  const when = "starts as soon as you take a card or skip";
  if (next.act !== null) {
    const heal = next.heal ?? 0;
    return { title: `Act ${actWord(next.act)}`, line: `It ${when}${heal > 0 ? `, and you get back ${heal} more health` : ""}.` };
  }
  // A rest the run comes to on the way (the bunk's row before a boss) is said with the fight it leads to (A1 r2, LN162).
  const rest = (next.heal ?? 0) > 0 ? ` You rest on the way and get back ${next.heal} health.` : "";
  if (next.boss) return { title: next.name, line: `The last fight of this act. It ${when}.${rest}` };
  const pays = next.pay === undefined ? "" : ` Win it for ${next.pay.says} on top of what you dig.`;
  return { title: next.name, line: `${next.harder === undefined ? "It" : "A harder fight. It"} ${when}.${rest}${pays}` };
}

/** What a plain fight chosen on the map paid, as its reward's tooltip says it. At rest the reward draws the ore's number by its glyph (`Gain`). */
export const paidWords = (ore: string): string => `The fight paid ${ore} on top of what you dug.`;

/** The gold a fight won put in the run, as its mark on the reward says it. */
export const wonGoldWords = (n: number): string => `The fight paid ${n} gold.`;

/** The ore a fight won dug, as its mark on the reward says it. */
export const dugWords = (n: number, metal: number): string => `You dug ${n} ${metalName(metal)} ore in the fight.`;

/** The word on the tag beside the act's boss a reward's choice opens: the map's word for its stop. */
const BOSS_TAG = "Boss";

/**
 * Something the reward gives, drawn as her belt draws what it counts: the glyph (ore in its metal's ink) and "+N", with
 * no ring and no word, its sentence a tooltip. T7 r11 fixer (2026-12-11, looker-screen 2, 3): a fight's pay stood
 * alone on a line as "Harder" and "+3" in the rose-ringed tags, over "Next: Bear in the Hill", the pair that marks the
 * next fight harder, so it read as Bear in the Hill's mark; and the heals were sentences, two in a row at an act's end.
 */
export function Gain(props: { readonly glyph: GlyphName; readonly n: number; readonly says: { readonly title: string; readonly line: string }; readonly metal?: number; readonly attrs: Readonly<Record<string, string>>; readonly size: number; readonly font: string; readonly quiet?: boolean }) {
  const tip = useTip(props.says);
  const ink = props.metal === undefined ? undefined : metalInk(props.metal);
  const fill = ink === undefined ? {} : ({ "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties);
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={props.says.line} aria-hidden={props.quiet === true || undefined} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: props.font, ...fill, ...(props.quiet === true ? { pointerEvents: "none" } : {}) }}>
      <Glyph name={props.glyph} size={props.size} />
      <span>{`+${props.n}`}</span>
    </span>
  );
}

/** The reward's line for the fight its choice opens at once, with the tags the run page would have marked its way with, and the act's end's heal. */
export function NextFight(props: { readonly next: Next; readonly px?: number }) {
  const tip = useTip(nextTip(props.next));
  const heal = props.next.heal ?? 0;
  // On a phone the heal's tag says the line's own words and takes no press: the line, a finger's height, takes it (verify-r1).
  const phone = useForm() === "phone";
  return (
    <span {...tip} data-next-fight="" className="row" style={{ gap: 8, alignItems: "center", justifyContent: "center", fontSize: props.px ?? "var(--fs-md)", lineHeight: props.px === undefined ? `${NEXT_H}px` : 1.3, textAlign: "center" }}>
      <span>{nextWords(props.next)}</span>
      {props.next.boss && props.next.act === null && (
        <Tag glyph="boss" ring="var(--hot)" attrs={{ "data-boss-next": "" }}>
          {BOSS_TAG}
        </Tag>
      )}
      {props.next.harder === true && <HarderTag />}
      {props.next.pay !== undefined && <OreTag pay={props.next.pay} />}
      {heal > 0 && <Gain glyph="health" n={heal} size={20} font="var(--fs-md)" says={nextTip(props.next)} attrs={{ "data-act-heal": String(heal) }} quiet={phone} />}
    </span>
  );
}

/**
 * The run's first page teaches the rule before the first choice (the owner's lines, 2026-12-13, through Codex; G4.wire:
 * teach an unusual rule up front, with a reminder by its control, which the first fight's hints are): who sends what
 * comes, then how Work fires the course. The story line counts as story and the rule as rules text, read when wanted, as
 * a card's own text is; neither counts among the page's words at rest.
 */
export const OPENING_STORY = "The King sent his miners to tear down your house.";
export const OPENING_RULE = "Work activates cards from left to right. Put a pick on the last block to mine ore.";

/** The run page's line under the place's name: what the player does here, and why. */
export const RUN_LINE = "Choose your way down to the king.";

/**
 * The forge's line. A1 r2 (2026-12-12, LN162): no reward's choice opens the next fight at once while the forge has a
 * raise to offer, since the map keeps its run page open for it (core run/days.ts `startDay`), so the forge's warning
 * that the next fight comes first went with the lead board's forced day.
 */
export const FORGE_LINE = "Raise a card with ore.";

/** The forge's columns beside the run layer's grid, and under the reward's cards: each fits at 1024 by 768. */
const FORGE_COLS = { run: 2, reward: 5 } as const;
/** The height of the forge's own line over its tiles, the gap under it included. */
const FORGE_HEAD = 38;
/** The forge's width at a count of columns: its tiles, their gaps and its box's padding. */
const forgeWidth = (cols: number): number => cols * TILE.w + (cols - 1) * 10 + 4;

// ---- what a page draws, and the legal actions it leaves to `Leftover` ---------------------------------------------

/** The legal actions a page draws no part for: every one but those whose keys it draws. */
export function leftOver(legal: readonly Legal<Shape>[], drawn: readonly (ActionKey | null)[]): readonly Legal<Shape>[] {
  const has = new Set(drawn.filter((k): k is ActionKey => k !== null));
  return legal.filter((l) => !has.has(l.key));
}

/**
 * The run layer's page: the map's stops open now, the forge's offers, the bunk's nights while one is to spend (null
 * where none is), and any other legal action, each read from the
 * presented page's own observation, so the page holds still while a step it took plays (its controls are live only at
 * rest).
 */
export function runParts(m: Model) {
  const o = pageObs(m);
  const legal = pageLegal(m);
  const layer = layerOf(m);
  const stops = stopsOpen(legal);
  const forge = forgeOffers(o, legal);
  const nights = nightsAt(o);
  return { layer, stops, forge, nights, tiles: forgeTiles(o, legal), rest: leftOver(legal, [...Object.values(stops), ...forge.map((f) => f.key), ...nightKeys(nights)]) };
}

/**
 * The reward page: the cards offered (each its take's key), the skip, a relic offered (a boss's, or a harder fight's,
 * each its take's key, as the client template draws them), the leave (core
 * `leaveRelic`), the forge's offers, and any other legal action.
 */
export function rewardParts(m: Model) {
  const o = pageObs(m);
  const legal = pageLegal(m);
  const s = o?.inner.screen;
  const choice = s?.view === "reward" ? s.choice : null;
  const inner = legal.flatMap((l) => (l.action.t === "inner" ? [{ key: l.key, a: l.action.action }] : []));
  const take = (card: string) => inner.find((x) => x.a.t === "takeCard" && x.a.card === card)?.key ?? null;
  const keep = (relic: RelicId) => inner.find((x) => x.a.t === "takeRelic" && x.a.relic === relic)?.key ?? null;
  // A card's partner (pair.tsx) is numbered on from the cards, so each has a peek of its own.
  const cards =
    choice?.choice === "card"
      ? choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: offerUid(i), partner: f.partner === undefined ? null : { face: f.partner, uid: offerUid(choice.options.length + i) }, says: f.says ?? "" }))
      : [];
  const relics = choice !== null && choice !== undefined ? relicsOffered(choice).map((r) => ({ ...r, key: keep(r.relic) })) : [];
  const skip = inner.find((x) => x.a.t === "skipCard")?.key ?? null;
  const leave = inner.find((x) => x.a.t === "leaveRelic")?.key ?? null;
  const forge = forgeOffers(o, legal);
  const dig = legal.find((l) => l.key === DIG_ON_KEY)?.key ?? null;
  return { cards, relics, skip, leave, forge, dig, tiles: forgeTiles(o, legal), rest: leftOver(legal, [...cards.map((c) => c.key), ...relics.map((r) => r.key), skip, leave, ...forge.map((f) => f.key), dig]) };
}

/** Each legal action no part of the page draws, as a button with the engine's name for it. */
export function Leftover(props: { readonly legal: readonly Legal<Shape>[] }) {
  const store = useStore();
  if (props.legal.length === 0) return null;
  return (
    <div className="row" style={{ justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
      {props.legal.map((l) => (
        <ActionButton key={l.key} actionKey={l.key}>
          {store.nameOf(l.key)}
        </ActionButton>
      ))}
    </div>
  );
}

// ---- the pages ------------------------------------------------------------------------------------------------

/** Her on a page: where she stands and in what, or only her plate; `null` where the page has both of its own. */
export type OnPage = Partial<Omit<Parameters<typeof Herself>[0], "model" | "phone">> | null;

/** A page: its body over her belt, she at her place in it with her health, and her frame round it. */
export function Page(props: Props & { readonly region: string; readonly body?: CSSProperties; readonly her?: OnPage; readonly children: ReactNode }) {
  const { her = {}, box } = props, form = box.form ?? "desk", phone = form === "phone";
  return (
    <>
      <div data-region={props.region} {...stoneOn(props.model)} className="col" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: BELT[form], alignItems: "center", justifyContent: "center", gap: 16, padding: PAD, paddingRight: PAD + WALL[form], boxSizing: "border-box", ...props.body }}>
        {props.children}
        {her !== null && <Herself model={props.model} hers={phone ? narrowIn(box) : hersIn(box)} phone={phone} {...her} />}
      </div>
      <Frame model={props.model} send={props.send} size={box.size} />
    </>
  );
}

/** The sides of a page whose one board, `wide`, stands in its middle: past her where the middle has no room beside her for it. */
function pastHer(box: Box, wide: number): CSSProperties {
  const { from, to } = besideHer(box);
  return (box.size.w - wide) / 2 >= from ? {} : { paddingLeft: from, paddingRight: box.size.w - to };
}

/** The narrowest the act's map is drawn beside the forge: under it, the forge keeps one column. */
const MAP_LEAST = 520;

type Box = Pick<DesignBox, "size" | "form">;
/**
 * The forge's columns on the run page, the room it keeps at the page's right with the rock's edge there (two while the map
 * keeps its least width, else one), and the most its tiles stand tall under its line before they scroll, so its slab never leaves the page.
 */
export function runForge(box: Box): { readonly cols: number; readonly clear: number; readonly maxH: number } {
  const { from, to } = besideHer(box), clear = (cols: number): number => box.size.w - to + forgeWidth(cols) + 2 * RUN_SLAB + PAD;
  const cols = box.size.w - clear(FORGE_COLS.run) - from >= MAP_LEAST ? FORGE_COLS.run : 1;
  return { cols, clear: clear(cols), maxH: overBelt(box.size, "desk").h - 2 * PAD - 2 * RUN_SLAB - FORGE_HEAD };
}

/** The padding of the slabs the run page's words and forge stand on over the rock. */
export const RUN_SLAB = 10;
/** The height the place's name and its dark's line keep over the act's ground. */
const RUN_HEAD = 74;
/**
 * The slabs are the act's own shut stone, a block of the place and no grey panel over it (T7 r9 integrator,
 * 2026-12-11: on the dark panel the forge alone took 9 to 15% of the page out of strong colour).
 */
export const ON_SLAB: CSSProperties = { ...BOARD, padding: RUN_SLAB };

/** Where the act's rooms lie on the run page: under the place's name, past her plate, left of the forge, inside the page's padding. */
export function mapBox(box: Box): Rect {
  const { from } = besideHer(box);
  return { x: from, y: RUN_HEAD, w: Math.max(1, box.size.w - runForge(box).clear - from), h: Math.max(1, overBelt(box.size, "desk").h - RUN_HEAD - PAD) };
}

/** What the run page's rock is drawn from on a desk (hillmap.tsx), its box `size`; null without a map. */
export function deskRock(m: Model, size: Size): Rock | null {
  const o = pageObs(m), { layer: { map }, stops } = runParts(m);
  return o === null || map === undefined ? null : { map, open: stops, act: o.inner.run.act, dug: o.dug ?? [], heads: o.heads, places: deskPlaces(map, mapBox({ size, form: "desk" })), room: overBelt(size, "desk"), form: "desk" };
}

/**
 * The run layer: the act's rock cut open over the whole page (hillmap.tsx), on it the act's place by name and what the
 * digging is for, the act's map (grid.tsx `ActMap`: the stops open now its controls, each fight ahead marked with what it
 * pays), and the forge on a slab at its right.
 */
function Run(props: Props) {
  const o = pageObs(props.model);
  const { tiles, rest } = runParts(props.model), walk = useWalk(props.model.walk), rock = deskRock(props.model, props.box.size);
  if (o === null) return <Page {...props} region="run">{null}</Page>;
  const f = runForge(props.box);
  const grid = forgeGrid(o, tiles, props.model.raised, f.cols, f.maxH);
  const box = mapBox(props.box);
  return (
    <Page {...props} region="run" body={{ padding: 0 }} her={{ place: { act: o.inner.run.act, top: 85 } }}>
      {rock !== null && <HillPicture {...rock} walk={walk} />}
      <RunHead o={o.inner} x={box.x + box.w / 2} />
      {rock !== null && <ActMap map={rock.map} place={placeOfAct(o.inner.run.act)} open={rock.open} places={rock.places} w={rock.room.w} h={rock.room.h} hero={o.inner.words?.hero ?? "Wren"} atBoss={o.atBoss} atNext={o.atNext} heads={o.heads} walk={props.model.walk ?? null} />}
      <div style={{ position: "absolute", right: props.box.size.w - besideHer(props.box).to, top: grid.grew, bottom: 0, display: "flex", alignItems: "center" }}>
        <div style={ON_SLAB}>
          <Forge grid={grid} o={o} short={forgeShort(o)} />
        </div>
      </div>
      {rest.length > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: PAD }}>
          <Leftover legal={rest} />
        </div>
      )}
      <MapOpens />
    </Page>
  );
}

/**
 * The place's name on a slab over the map, what the digging is for its tooltip (T7 r9 p1 fixer, 2026-12-11,
 * looker-first-timer F7, put the line on the page it is done). G2 (2026-12-12, L60): the line stood at rest under the
 * name, seven of the run page's 31 words where its budget is 24, saying what the map under it shows. A rest just taken
 * is said by her plate, on whatever page it went on to (frame/herself.tsx `Rested`).
 */
export function RunHead(props: { readonly o: Observation; readonly x: number }) {
  const place = PLACE_NAMES[placeOfAct(props.o.run.act)];
  const tip = useTip({ title: place, line: RUN_LINE }, { focusable: false });
  return (
    <div {...tip} data-run-line={RUN_LINE} className="col" style={{ position: "absolute", top: PAD / 2, left: props.x, transform: "translateX(-50%)", alignItems: "center", whiteSpace: "nowrap", ...ON_SLAB, padding: `4px ${RUN_SLAB * 1.5}px` }}>
      <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-lg)", lineHeight: 1.2 }}>
        {place}
      </h2>
      <DarkHere o={props.o} px={16} />
    </div>
  );
}

/**
 * What the dark does in this act, under its name on its map: the dark's sign as a foe's plate draws it here, and one line.
 * 2026-12-23, a fresh player: "Light changes its meaning between the acts without a word."
 */
export function DarkHere(props: { readonly o: Observation; readonly px: number }) {
  const { o, px } = props;
  const place = placeOfAct(o.run.act);
  const { ravenous } = courseTuning(playedGame(o));
  return (
    <span data-dark-here={place} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "var(--font-body)", fontSize: px, lineHeight: 1.25, textTransform: "none", letterSpacing: "normal" }}>
      <span aria-hidden="true" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 2, flex: "none" }}>
        {(["dark", ...DARK_DOES[place]] as const).map((g) => (
          <Glyph key={g} name={g} size={px + 2} />
        ))}
        {place === "salt" && ravenous}
      </span>
      <span data-words="rules">
        <Named text={darkLine(place, ravenous)} />
      </span>
    </span>
  );
}

/**
 * What a reward page offers: the run's own first choice (core `RewardView.opening`, LN122, LN123), or a fight's reward.
 * Only a fight's says it was won. A4 r3 (2026-12-19; LN469): Keld's bench, a prize stop's choice, is an event's page now.
 */
export type RewardKind = "opening" | "fight";

/** The kind of the reward a page shows, from its observation: the opening by its mark. */
export function rewardKind(o: Observation): RewardKind {
  return o.screen.view === "reward" && o.screen.opening === true ? "opening" : "fight";
}

/** The heading of the run's own first choice, in the game's words; a won fight's end is a place and has none (slabs.tsx). */
export function rewardHeading(o: Observation): string {
  // A title the words end on a colon, which brings on the text game's list of cards, ends on a full stop on the page,
  // where the cards stand under it (G2 r2, looker-rules 7: "TAKE ONE BEFORE THEY REACH YOUR DOOR:" introduced nothing;
  // ask G2-opening-colon).
  return (o.words?.opening ?? "Take one.").replace(/:\s*$/, ".");
}

/**
 * What Skip does with the card and with the keepsakes, in words. Every control has a tooltip (T7 r2 fixer, 2026-12-09,
 * looker-rules 8: Skip had none); one keepsake offered is left, not "none of them" (G2 r1 p1, looker-first-timer F7).
 */
export const skipWords = (o: DelveObs | null, relics: number) => {
  const face = leavesFace(o?.face);
  return { card: { title: "Skip", line: `Take no card. Your deck stays as it is.${face}` }, relics: { title: "Skip", line: `${relics === 1 ? "Leave it where it is." : "Take none of them."}${face}` } };
};

function Reward(props: Props) {
  const o = pageObs(props.model);
  return o !== null && rewardKind(o.inner) === "fight" ? <WonReward {...props} o={o} /> : <OpeningReward {...props} />;
}

/** How tall a keepsake offered `w` wide needs to be: its picture, its name at 13 px a letter and its words at 9. */
const offerTall = ({ name, text }: { readonly name: string; readonly text: string }, w: number): number => 186 + 24 * Math.ceil((name.length * 13) / (w - 32)) + 20 * Math.ceil((text.length * 9) / (w - 32));

/**
 * The end of a won fight on a desk: a place, with no page over it (slabs.tsx; 2026-12-23, asked for). Every control and
 * every mark of the page it was is here, each where the thing it does is.
 */
function WonReward(props: Props & { readonly o: DelveObs }) {
  const { model: m, o } = props, { size } = props.box, { w, h } = size, room = overBelt(size, "desk");
  const { cards, relics, skip, leave, forge, dig, tiles, rest } = rewardParts(m);
  const skips = skipWords(o, relics.length), skipTip = useTip(skips.card), leaveTip = useTip(skips.relics);
  const n = cards.length || relics.length, pairBox = deskPair(w), pairs = cards.some((c) => c.partner !== null), fell = fellOn(m);
  const wide = relics.length > 0 ? offerWidth(relics.length) : pairs ? pairBox.size.w : OFFERED.most;
  // Every keepsake's slab is as tall as the wordiest needs.
  const places = useMemo(() => wonPlaces({ w, h }, fell, { n, least: relics.length > 0 ? { w: 240, h: RELIC_H * (240 / wide) } : pairs ? pairBox.size : OFFERED.least, most: wide, dig: o.face !== undefined, tall: (cw) => Math.max(0, ...relics.map((r) => offerTall(r, cw))) }), [w, h, fell?.enemy, fell?.i, fell?.of, n, relics.map((r) => r.relic).join(), wide, pairs, o.face === undefined]);
  const raising = raisingIn(m), pace = usePace(), strikes = useMemo(() => (raising === null || pace === 0 ? null : { of: raising, lead: BLOW * pace }), [raising, pace]);
  useStone(true);
  useWayOut(wonWay(places, room));
  const next = o.next ?? null, healed = m.healed ?? 0, paid = o.paid ?? null, gained = m.gained ?? null, dug = dugOre(gained, paid), way = skip ?? leave;
  // Her pack's tiles lie on the ledge only while there is ore for one, and while one just raised is seen there.
  const raises = forge.length > 0 || m.raised !== null, cols = Math.floor((w - 2 * PAD + 10) / (TILE.w + 10));
  // More rows than the ledge holds stand up over it, and it with them; what a raise adds scrolls rather than move a tile.
  const { pit } = places, clear = (pit === null ? places.lies.y : pit.y + pit.h) + 8, opened = raises ? forgeGrid(o, tiles, m.raised, cols, room.h - clear - 16, 0, LEDGE_TILE) : null;
  const ledge = opened === null ? places.ledge : Math.min(places.ledge, room.h - (opened.h - opened.grew) - 16), grid = opened === null ? null : { ...opened, h: Math.min(opened.h, room.h - ledge - 16) };
  const marks = { x: pit === null ? Math.max(places.from * places.unit, places.plate.x + places.plate.w + 24) : pit.x + pit.w + 24, y: pit?.y ?? places.plate.y };
  return (
    <Page {...props} region="reward" body={{ isolation: "isolate", display: "block", padding: 0 }} her={null}>
      <WonPlace model={m} size={room} places={ledge === places.ledge ? places : { ...places, ledge }} face={o.face} strikes={strikes} offers={cards.length > 0 ? "cards" : relics.length > 0 ? "relics" : ""} />
      <RoomOpens stays />
      <Taken model={m} />
      <HerPlate r={places.plate} hp={o.inner.run.hp} most={o.inner.run.maxHp} healed={healed}>
        {(healed > 0 || (gained?.gold ?? 0) > 0 || dug.length > 0 || paid !== null) && (
          <span className="row" style={{ gap: "2px 12px", flexWrap: "wrap" }}>
            {healed > 0 && <Gain glyph="health" n={healed} size={20} font="var(--fs-lg)" says={{ title: "Health", line: healedWords(healed, o.inner.run.maxHp, o.heals) }} attrs={{ "data-healed": String(healed) }} />}
            {gained !== null && gained.gold > 0 && <Gain glyph="gold" n={gained.gold} size={20} font="var(--fs-lg)" says={{ title: "Gold", line: wonGoldWords(gained.gold) }} attrs={{ "data-won-gold": String(gained.gold) }} />}
            {dug.map((x) => (
              <Gain key={x.metal} glyph="ore" n={x.n} size={20} font="var(--fs-lg)" metal={x.metal} says={{ title: "Ore", line: dugWords(x.n, x.metal) }} attrs={{ "data-dug": String(x.n), "data-dug-metal": String(x.metal) }} />
            ))}
            {paid !== null && <Gain glyph="ore" n={paid.n} size={20} font="var(--fs-lg)" metal={paid.metal} says={{ title: "Ore", line: paidWords(paid.says) }} attrs={{ "data-paid": "", "data-pay": String(paid.n) }} />}
          </span>
        )}
      </HerPlate>
      <div data-tip-clear="" className="col" style={{ position: "absolute", left: marks.x, top: marks.y, right: w - besideHer(props.box).to, alignItems: "flex-start", gap: 8, pointerEvents: "none" }}>
        {o.face === undefined && o.atBoss !== undefined && (
          <span style={{ ...ON_PLATE, pointerEvents: "auto" }}>
            <WaitsAhead at={o.atBoss} h={WON_H} />
          </span>
        )}
        {o.kit !== undefined && (
          <span style={{ ...ON_PLATE, pointerEvents: "auto" }}>
            <KitTaken flag={o.kit} />
          </span>
        )}
        {rest.length > 0 && (
          <span style={{ pointerEvents: "auto" }}>
            <Leftover legal={rest} />
          </span>
        )}
      </div>
      {o.face !== undefined && pit !== null && (
        <div data-pit="" data-tip-clear="" style={at(pit)}>
          <DigOnButton face={o.face} k={dig} form="desk" r={{ x: 0, y: 0, w: pit.w, h: pit.h }} />
        </div>
      )}
      {cards.length > 0 && (
        <div data-zone={ZONE.reward} data-glide="" {...OFFERS} style={{ position: "absolute", left: 0, top: 0 }}>
          <CardsLevel>
          {cards.map(({ partner, ...c }, i) => {
            const r = places.offers[i]!;
            return (
              <Slab key={c.uid} r={r}>
                {partner === null ? <SmallCard layout={offeredAt(r)} size={r}><OfferedCard face={c.face} uid={c.uid} k={c.key} o={o.inner} size={offeredAt(r)} attrs={OTHERS_CLEAR} /></SmallCard> : <OfferedPair pair={{ ...c, partner }} o={o.inner} box={pairBox} />}
              </Slab>
            );
          })}
          </CardsLevel>
        </div>
      )}
      {relics.length > 0 && (
        <div data-region="options" style={{ position: "absolute", left: 0, top: 0 }}>
          {relics.map((r, i) => (
            <Slab key={r.relic} r={places.offers[i]!}>
              <div {...OTHERS_CLEAR} style={{ display: "flex", width: "100%", minHeight: "100%" }}>
                <ThingOffer thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} actionKey={r.key} width={places.offers[i]!.w} words={<Named text={r.text} />} take={takeWords(r)} moveOn="relic" />
              </div>
            </Slab>
          ))}
        </div>
      )}
      {next !== null && (
        <span style={{ ...ON_PLATE, position: "absolute", right: w - besideHer(props.box).to, top: Math.max(8, places.way.y - 48), maxWidth: besideHer(props.box).to - 24 - ((places.offers.at(-1)?.x ?? 0) + (places.offers.at(-1)?.w ?? 0)) }}>
          <NextFight next={next} />
        </span>
      )}
      {way !== null && <WayOn r={places.way} k={way} tip={skip !== null ? skipTip : leaveTip} />}
      {grid !== null && <Forge grid={grid} bare o={o} top={ledge + 8} stone={wonStone(places)} />}
    </Page>
  );
}

/** The run's own first choice, on the first morning, over the garden: nothing was won yet. */
function OpeningReward(props: Props) {
  const o = pageObs(props.model);
  const { cards, relics, skip, leave, forge, tiles, rest } = rewardParts(props.model);
  const skips = skipWords(o, relics.length);
  const skipTip = useTip(skips.card);
  const leaveTip = useTip(skips.relics);
  useWayOut(null);
  if (o === null) return <Page {...props} region="reward">{null}</Page>;
  const { w, h } = props.box.size;
  const pairBox = deskPair(w), first = h < 860 ? OFFERED.least : { w: OFFERED.most, h: Math.round((OFFERED.most * OFFERED.least.h) / OFFERED.least.w) };
  // The offers stand beside her as large as they are; a window too narrow for that has her plate over them.
  const { from, to } = besideHer(props.box), wide = cards.some((c) => c.partner !== null) ? pairBox.size.w : cards.length > 0 ? first.w : offerWidth(relics.length), n = Math.max(cards.length, relics.length);
  const beside = to - from >= n * wide + (n - 1) * 18;
  const cardsH = cards.length === 0 ? 0 : cards.some((c) => c.partner !== null) ? pairBox.size.h : first.h;
  const next = o.next ?? null;
  // Before the first fight, with nothing to raise, the forge says nothing.
  const forged = forge.length > 0;
  // What the forge's rows may take: the page over the belt, less the heading, the cards or the relics, the skip, the
  // forge's mark and the gaps.
  const over = [WON_H, ...(next === null ? [] : [NEXT_H]), ...(cards.length > 0 ? [28, cardsH] : []), ...(relics.length > 0 ? [RELIC_H] : []), ...(skip !== null || leave !== null ? [SKIP_H] : []), ...(rest.length > 0 ? [40] : [])].reduce((a, x) => a + x + 16, 0);
  const grid = forgeGrid(o, tiles, props.model.raised, FORGE_COLS.reward, h - BELT.desk - PAD - FORGE_HEAD - (PAD + over));
  return (
    <Page {...props} region="reward" body={{ isolation: "isolate", paddingTop: PAD + (forged ? grid.grew : 0), paddingLeft: beside ? from : PAD, paddingRight: w - to, justifyContent: "flex-start" }} her={beside ? {} : inCorner(hersIn(props.box), PAD)}>
      {/* The first page keeps to the top, over the sky, so the print in the ground is seen under it. */}
      <Garden />
      <Taken model={props.model} />
      {/* On a slab: the morning sky behind them is too light to read them on. */}
      <div className="col" style={{ ...ON_SLAB, alignItems: "center", gap: 8, padding: "10px 28px 14px" }}>
        <span className="row" data-tip-clear="" style={{ gap: 14, alignItems: "center", justifyContent: "center", height: WON_H }}>
          <h2 data-reward-of="opening" className="display" style={{ margin: 0, fontSize: "var(--fs-xl)", lineHeight: `${WON_H}px` }}>
            {rewardHeading(o.inner)}
          </h2>
        </span>
        {next !== null && <NextFight next={next} />}
        <div data-opening-lines="" style={{ textAlign: "center", fontSize: "var(--fs-lg)" }}>
          <span data-words="story">{OPENING_STORY}</span>
          <br />
          <span data-words="rules">
            <Words text={OPENING_RULE} />
          </span>
        </div>
      </div>
      {cards.length > 0 && (
        <div className="row" data-zone={ZONE.reward} data-glide="" {...OFFERS} style={{ position: "relative", justifyContent: "center", gap: 18 }}>
          <CardsLevel>
          {cards.map(({ partner, ...c }) =>
            partner === null ? <SmallCard key={c.uid} layout={offeredAt(first)} size={first}><OfferedCard face={c.face} uid={c.uid} k={c.key} o={o.inner} size={offeredAt(first)} attrs={OTHERS_CLEAR} /></SmallCard> : <OfferedPair key={c.uid} pair={{ ...c, partner }} o={o.inner} box={pairBox} />,
          )}
          </CardsLevel>
        </div>
      )}
      {/* A relic offered (a boss's, or a harder fight's once one pays it): its picture, name and what it does, the button that takes it, as the client template draws it. */}
      {relics.length > 0 && (
        <div data-region="options" className="row" style={{ gap: 18, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap" }}>
          {/* A4 r2 (2026-12-18; LN449): "Work" keeps one meaning, the turn's act, so a keepsake is kept, not "works". */}
          {relics.map((r) => (
            <div key={r.relic} {...OTHERS_CLEAR} style={{ flex: `0 1 ${offerWidth(relics.length)}px`, minWidth: 0, display: "flex" }}>
              <ThingOffer thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} actionKey={r.key} width={offerWidth(relics.length)} words={<Named text={r.text} />} take={takeWords(r)} moveOn="relic" />
            </div>
          ))}
        </div>
      )}
      {skip !== null && (
        <ActionButton actionKey={skip} moveOn="skip" tip={skipTip} attrs={OTHERS_CLEAR}>
          Skip
        </ActionButton>
      )}
      {/* A keepsake offered can be left, a boss's three too (screens.json, Combat rewards and Treasure: "taken or left"). */}
      {leave !== null && (
        <ActionButton actionKey={leave} moveOn="skip" tip={leaveTip} attrs={OTHERS_CLEAR}>
          Skip
        </ActionButton>
      )}
      {forged && <Forge grid={grid} onPlate o={o} short={forgeShort(o)} />}
      <Leftover legal={rest} />
    </Page>
  );
}

/**
 * One of the King's keepers' things, on the reward of the fight that gave it (A4 r3, 2026-12-19; LN470, LN481): its
 * picture from the keepsakes' voxel models, its name, and what it does in his fight. It is Wren's now: never a control.
 * Its two lines are story and rules words (shell Offer.tsx's way), so the reward's words at rest stay its own.
 */
function KitTaken(props: { readonly flag: string }) {
  const name = KIT_FLAGS.find((f) => f.id === props.flag)?.name ?? props.flag;
  return (
    <div data-kit-taken={props.flag} className="row" style={{ gap: 14, alignItems: "center", justifyContent: "center", height: KIT_TAKEN_H }}>
      <span role="img" aria-label={name} style={{ display: "inline-flex", flex: "none", width: KIT_TAKEN_H, height: KIT_TAKEN_H }}>
        <Art artKey={keepsakeArt(props.flag)} w={KIT_TAKEN_H} h={KIT_TAKEN_H} fit="contain" />
      </span>
      <span className="col" style={{ gap: 2, alignItems: "flex-start" }}>
        <span data-words="story" className="display" style={{ fontSize: "var(--fs-lg)" }}>{`You took ${name.replace(/^The /, "the ")}.`}</span>
        <span data-words="rules">
          <Words text={kitDoes(props.flag)} />
        </span>
      </span>
    </div>
  );
}

export const ENDING = { won: "Your house is still standing.", lost: "The King’s miners got through." } as const;

/** The ending's one press to the next run, won or lost (ui/Again.tsx says the difficulty after it, 2026-12-22). */
export const AGAIN_WORDS = "Defend the house again";
/** The same of a run that set out at the last fight (king.ts), however it ended. */
const KING_AGAIN = "Fight him again";

/**
 * The fight Wren fell in, by the pack's record of the run's last fight (engine.tsx `fellIn`): its name, and the kind of
 * the map's stop she fell at for its glyph; null when the run was not lost in a fight. Regression (G2 r1 p1,
 * looker-first-timer F1): read off the map's stop, an act's boss (its map's last stop, which has no name) was never named.
 */
export function tookWren(o: DelveObs): NonNullable<DelveObs["fell"]> | null {
  return o.fell ?? null;
}

/**
 * Where a run stands and what beat it, for the runs the shell remembers (game.ts `runSaid`): the rows down its act's map,
 * and the foe that took Wren as the lost ending names it (`tookWren`), else the fight she fell in.
 */
export const runSaid: NonNullable<GameClient<Shape>["runSaid"]> = (o) => {
  const took = tookWren(o);
  return { where: howFar(o.inner, { one: "row", many: "rows" }), by: took === null ? null : { name: took.by?.name ?? took.name, foe: took.by?.enemy ?? null } };
};

/** Where a run stands, under the title's CONTINUE (2026-12-23, as asked: "Act 1, stop 3, 41 health"). */
export const goesOn: NonNullable<GameClient<Shape>["goesOn"]> = (o) => {
  const { act, hp, map } = o.inner.run, row = map?.stops.find((s) => s.id === map.at)?.row;
  return `Act ${act}${row === undefined ? "" : `, stop ${row + 1}`}, ${hp} health`;
};

/** A picture filling the page over her belt, behind what the page draws on it. */
export function Backdrop(props: { readonly artKey: string; readonly box: Props["box"] }) {
  const { w, h } = props.box.size;
  return (
    <div aria-hidden="true" data-region="backdrop" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Art artKey={props.artKey} w={w} h={h - BELT[props.box.form ?? "desk"]} fit="cover" />
    </div>
  );
}

/** A wager set down on a lost run's last page. */
const SET_DOWN = "@keyframes delve-set-down { from { transform: translateY(-48px); opacity: 0; } }";

/** The credits of a won run (screens.json, Winning: "The Last Block, then the credits, then the title"). */
export const CREDITS = ["Made with Claude.", "Thank you for playing."] as const;

/** The run's end as its page lays it out. */
function useLastDig(o: DelveObs | null, box: Props["box"]) {
  const won = o?.inner.screen.view === "over" && o.inner.screen.result === "won";
  // One that set out at the last fight (king.ts) goes on to the same again, or to the page with its packs: never to a new run.
  const setOut = kingStartOf(o);
  const offer = useEndingOffer(won, o?.inner.run.difficulty ?? "regular") && setOut === null;
  // The wager a run lost in Act 3 laid out (the coordinator, 2026-12-23): over the way to the next run with none, which
  // stays first and waits for nothing. It is set down there once, a moment after the page.
  const freshDeal = useFreshDeal(), fresh = setOut === null ? freshDeal : null, laid = offer || fresh !== null;
  const { size } = box, form = box.form ?? "desk", page = overBelt(size, form);
  const dug = o === null ? null : dugOf(o), reached = won ? ACTS - 1 : (dug?.hollows.at(-1)?.act ?? (o?.inner.run.act ?? 1) - 1);
  const room = digRoom(page, besideHer({ size, form }).from, form, reached, laid, won);
  return { won, setOut, offer, fresh, laid, dug, room, measure: useDigFrame(room, form, reached) };
}

/** The last page's picture, painted under the last turn of the run's last fight. */
const EndingAhead = memo(function EndingAhead(props: { readonly obs: DelveObs; readonly box: Props["box"] }) {
  const { dug, measure } = useLastDig(props.obs, props.box);
  useEndingAhead(measure, dug, props.box.form ?? "desk");
  return null;
});
function FightPage(props: Props) {
  const { obs } = props.model;
  return (
    <>
      <Fight {...props} />
      {obs?.inner.screen.view === "over" && <EndingAhead obs={obs} box={props.box} />}
    </>
  );
}

/**
 * The run's end: won or lost, and the way back to the title, with a tooltip as every control of the game's has (T7 r9
 * fixer, 2026-12-11, the verifier's finding 2: it was the one control of delve's pages with none).
 *
 * 2026-12-23, the coordinator: the page is the dig of the run, drawn (lastdig.tsx), after a loss as much as after a win,
 * where a flat panel over a wood said "1, 3, 7". Its words stand in the sky and its ways on along the foot, never over a
 * hollow, and none of them waits for the picture. Its last line is the owner's (2026-12-13, through Codex): "Your house is
 * still standing." or "The King's miners got through.", with no pictures played before it. Each page starts the next run
 * in one press (AGAIN_WORDS); the page that says how hard, the credits and the title stand quieter beside it.
 */
function Ending(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const store = useStore();
  const tip = useTip({ title: "Back to the title", line: "Leave the ending." });
  const creditsTip = useTip({ title: "Credits", line: "Who made the game." });
  const { won, setOut, offer, fresh, laid, dug, room, measure } = useLastDig(o, props.box);
  const { size } = props.box, form = props.box.form ?? "desk", phone = form === "phone";
  const climb = useClimb(dug, measure, props.box, { ...overBelt(size, form), top: 0 });
  const { lit, send } = useLights(props.send);
  if (o === null) return <Page {...props} region="ending">{null}</Page>;
  // Closed rock under each of the quieter ways, so its words stand clear of the picture.
  const quiet: CSSProperties = { ...QUIET, background: RUN.shut[2], color: "var(--paper)", ...(phone ? { fontSize: 12, padding: "0 9px", letterSpacing: 0 } : {}) };
  // The way on after a loss says its wager's whole name, in smaller letters where a phone's row would be too narrow for it.
  const again: CSSProperties = !phone ? {} : { fontSize: offer || store.deal() !== null ? 12 : 14, padding: "0 12px", letterSpacing: 0 };
  const ways = (credits: boolean) => (
    <div data-region="ways" className="row" style={{ gap: phone ? 8 : 14, alignItems: "center", justifyContent: "center", flexWrap: "nowrap" }}>
      {setOut !== null ? (
        <TipButton words={{ title: KING_AGAIN, line: "Before The King's hall once more, with the same pack." }} data-control="again" data-move-on="new-run" style={again} onClick={() => props.send({ kind: "start", name: setOut })}>
          {KING_AGAIN}
        </TipButton>
      ) : (
        <>
          <AgainButton label={AGAIN_WORDS} difficulty={o.inner.run.difficulty} send={won ? props.send : send} noDeal={offer} style={again} />
          <ChooseButton send={props.send} deals={!offer} style={quiet} />
        </>
      )}
      {credits && (
        <button type="button" {...creditsTip} data-control={CONTROL.credits} data-move-on="credits" style={quiet} onClick={() => props.send({ kind: "local", msg: { t: "credits" } })}>
          Credits
        </button>
      )}
      <button type="button" {...tip} data-control={CONTROL.toTitle} data-move-on="title" style={quiet} onClick={() => props.send({ kind: "title" })}>
        {setOut !== null && kingAsked() ? "Other packs" : "Back to the title"}
      </button>
    </div>
  );
  const heading = (words: string, style: CSSProperties = {}) => (
    <h1 className="display" style={{ margin: 0, fontSize: phone ? 26 : "var(--fs-title)", textAlign: "center", ...style }}>
      {words}
    </h1>
  );
  const slab: CSSProperties = { ...ON_SLAB, padding: phone ? 10 : "24px 32px", display: "flex", flexDirection: "column", alignItems: "center", gap: phone ? 8 : 24, maxWidth: "min(100%, 1040px)", boxSizing: "border-box", position: "relative" };
  // Her plate stands where it stands in a fight, and the page's own things past it.
  const past = besideHer(props.box), pastPlate: CSSProperties = { paddingLeft: past.from, paddingRight: size.w - past.to };
  if (won && m.credits === true)
    return (
      <Page {...props} region="ending" body={pastPlate} her={{ plateOnly: true }}>
        <Backdrop artKey={HOUSE_ART} box={props.box} />
        <div data-ending="credits" style={slab}>
          {heading(store.game.words.title)}
          {CREDITS.map((line) => (
            <p key={line} className="display" style={{ margin: 0, fontSize: "var(--fs-lg)", textAlign: "center" }}>
              {line}
            </p>
          ))}
          {ways(false)}
        </div>
      </Page>
    );
  // How it ended stands on one line, beside what the sky has to its right.
  const from = measure === null ? size.w * 0.1 : clearOf(measure), gap = phone ? 16 : 44, dealt = won && !(offer && phone) && store.deal() !== null;
  const ended = won ? ENDING.won : ENDING.lost, beside = ((o.dig?.best ?? null) === null ? 0 : gap + (phone ? 90 : 120)) + (dealt ? gap + (phone ? 210 : 320) : 0);
  const large = Math.min(phone ? (laid ? 19 : 26) : laid ? 36 : 56, oneLine(ended, size.w * 0.92 - from - beside));
  // What the run did to his wins in a row, under how it ended (the owner, 2026-12-22: "I want to try streaking on these runs."),
  // and on a desk his last runs beside it.
  const words = (
    <div data-region="ending-words" className="row" style={{ gap, alignItems: "center", justifyContent: "center", flexWrap: "nowrap" }}>
      <div className="col" style={{ alignItems: "center", gap: phone ? 2 : 8 }}>
        {heading(ended, { fontSize: large, whiteSpace: "nowrap", ...(phone ? { lineHeight: 1.2 } : {}) })}
        <div className="row" style={{ gap: 20, alignItems: "center", justifyContent: "center" }}>
          <EndLine style={{ fontSize: phone ? "var(--fs-sm)" : "var(--fs-lg)", textAlign: "center" }} />
          {!phone && <LastRuns />}
        </div>
      </div>
      <BestWork o={o} size={phone ? 30 : 44} />
      {dealt && <RunDeal />}
    </div>
  );
  // The King's next wagers, after a win on Hard.
  const deals = (style: CSSProperties) =>
    offer ? (
      <DealOffer send={props.send} none={false} style={{ ...style, minHeight: DEALS_H[form] }} />
    ) : fresh !== null ? (
      <div className="row" style={{ ...style, justifyContent: "center", alignItems: "stretch", pointerEvents: "none" }}>
        <style>{SET_DOWN}</style>
        <OneDeal deal={fresh} send={props.send} style={{ flex: "none", width: phone ? 280 : 300, minHeight: DEALS_H[form], pointerEvents: "auto", animation: "delve-set-down 300ms steps(6) 450ms backwards" }} />
      </div>
    ) : null;
  // The credits are the title page's too: a phone's one row of ways under the wagers leaves them there.
  const credits = won && !(offer && phone);
  const ending = { "data-ending": won ? "won" : "lost" } as const;
  if (dug === null || room === null || measure === null)
    return (
      <Page {...props} region="ending" body={pastPlate} her={{ plateOnly: true }}>
        <Backdrop artKey={HOUSE_ART} box={props.box} />
        <div {...ending} data-low="" style={slab}>
          {words}
          {/* The way on without a wager comes first to the keys, and stands under them to the eye. */}
          <div style={{ order: 1 }}>{ways(credits)}</div>
          {deals({ alignSelf: "stretch" })}
        </div>
      </Page>
    );
  const rock = WAYS_H[form] - (phone ? 4 : 8);
  return (
    <Page {...props} region="ending" body={{ padding: 0, gap: 0 }} her={{ plateOnly: true }}>
      <div {...ending} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <Climbs climb={climb} measure={measure}>
          <DigPicture dug={dug} {...measure} />
          {lit && <LitHouse measure={measure} />}
          <div style={{ position: "absolute", left: from, right: "8%", top: 0, height: room.sky * (phone ? (laid ? 0.92 : 0.8) : 0.78), display: "flex", alignItems: "center", justifyContent: "center", color: won ? "var(--ink)" : "var(--paper)" }}>{words}</div>
          <DigSpots o={o} {...measure} form={form} />
        </Climbs>
        <div style={{ position: "absolute", left: 8, right: 8 + WALL[form], bottom: LIP[form], height: rock, display: "flex", alignItems: "center", justifyContent: "center" }}>{ways(credits)}</div>
        {deals({ position: "absolute", left: phone ? past.from : "4%", right: "4%", bottom: LIP[form] + rock, height: DEALS_H[form] })}
      </div>
    </Page>
  );
}

/** The deck drawer: every card the run holds, as the fight draws it (its width and its tier on its face). */
function Deck(props: Props) {
  const o = props.model.obs;
  if (o === null) return null;
  return (
    <>
      <RunDeal />
      <CardList cards={o.inner.run.deck} o={o.inner} />
    </>
  );
}

/**
 * A drawer's cards, two to a row; a line when it holds none. They scroll in the drawer's own box, whose strip says more
 * is below (the shell's ScrollMore). Regression (delve-wiki, 2026-12-21; chromium at 932 by 430, Names on, the deck
 * opened in a fight): in a box of their own inside the drawer's, the drawer's box never overflowed while a card's words
 * crossed its foot, and ScrollMore's room at the foot flipped every render (React's error 185): the page went blank.
 * On a desk that box of their own cut a card across its middle over an empty band, with nothing to say the list went
 * on (the owner's fresh player at 1728 by 934, 2026-12-22).
 */
function CardList(props: { readonly cards: readonly CardView[]; readonly o: Observation; readonly none?: string }) {
  if (props.cards.length === 0 && props.none !== undefined)
    return (
      <p data-drawer-empty="" className="small" style={{ textAlign: "center", marginTop: 16 }}>
        {props.none}
      </p>
    );
  return (
    <div data-zone={ZONE.deck} style={{ display: "grid", gridTemplateColumns: `repeat(2, ${CARD.w}px)`, gap: 8, marginTop: 8, justifyContent: "center", paddingBottom: 4 }}>
      {props.cards.map((c) => (
        <DeckCard key={c.uid} card={c} o={props.o} />
      ))}
    </div>
  );
}

/** The order a pile's cards are shown in: by name, then tier, so the draw pile's order is never read from it. */
const byName = (a: CardView, b: CardView): number => a.name.localeCompare(b.name) || a.tier - b.tier;

/**
 * The cards in the draw pile, by name: the deck less the hand, the discard pile and what is out of the fight (the pack
 * shows the draw pile as a count; T7 r6 fixer, 2026-12-09, looker-first-timer F10). Empty off a fight.
 */
export function drawPileOf(o: Observation): readonly CardView[] {
  const e = o.screen.view === "encounter" ? o.screen : null;
  if (e === null) return [];
  const away = new Set<unknown>([...e.hand.map((h) => h.uid), ...e.discard.map((c) => c.uid), ...e.exhausted.map((c) => c.uid)]);
  return o.run.deck.filter((c) => !away.has(c.uid)).sort(byName);
}

/** The discard pile's cards, by name; empty off a fight. */
export function discardOf(o: Observation): readonly CardView[] {
  return o.screen.view === "encounter" ? [...o.screen.discard].sort(byName) : [];
}

/** The draw pile's drawer: its cards, in no order a draw could be read from. */
function DrawPile(props: Props) {
  const o = props.model.obs;
  return o === null ? null : <CardList cards={drawPileOf(o.inner)} o={o.inner} none="No cards are left to draw." />;
}

/** The discard pile's drawer. */
function DiscardPile(props: Props) {
  const o = props.model.obs;
  return o === null ? null : <CardList cards={discardOf(o.inner)} o={o.inner} none="No cards are in the discard pile." />;
}

// ---- a rest, the trader, and what the run plays over a page ------------------------------------------------------

/** A card drawn small: one of a night's list, or one taken out of the deck. */
export const SMALL = { w: 112, h: 157 } as const;

/**
 * The size a small card is laid out at before it is drawn at its own: a hand card's at its widest (table.tsx
 * `HAND_WIDEST`), as the fight lays out every card it draws, so a face's marks and its picture fit as they do in the
 * hand (G2 r2, LN191, with Names on: laid out at 96 px, Temper's and Raise the Fold's names took three and four lines,
 * and a face whose words stood at the edge of the shell's last two picture steps never came to rest, which blanks the
 * page). Regression (a fresh player's pack at the trader's, 2026-12-22): with Names off it was `SMALL`, where one card in
 * eight gave some of its picture to its words and Landslide gave it all (client/test/face-room.test.tsx).
 */
export const SMALL_LAYOUT = { w: HAND_WIDEST, h: Math.round(HAND_WIDEST * 1.4) } as const;

/** A card laid out at `layout` and drawn at `size`: scaled down from its top left, its box the drawn card's. */
export function SmallCard(props: { readonly layout: { readonly w: number; readonly h: number }; readonly size?: { readonly w: number; readonly h: number }; readonly children: ReactNode }) {
  const size = props.size ?? SMALL;
  if (props.layout.w === size.w) return <>{props.children}</>;
  const k = Math.round((size.w / props.layout.w) * 1000) / 1000;
  return (
    <span style={{ position: "relative", display: "block", width: size.w, height: size.h }}>
      <span style={{ position: "absolute", left: 0, top: 0, width: props.layout.w, height: props.layout.h, transform: `scale(${k})`, transformOrigin: "0 0" }}>{props.children}</span>
    </span>
  );
}

/**
 * A card the trader sells for gold: pressing it buys it, its price under it. What pressing it does is drawn as a claim
 * the gate holds to the engine's step (page.ts `Says`, B5.29-page-says): the price costs that much gold.
 *
 * It is drawn as what it is now (`stock`). Bought on this visit, its place stands empty (`EmptyPlace`), with no price
 * under it; past the gold's reach, its face is dimmed (its price reads as any other's), and its tooltip says the gold it
 * costs and the gold there is. Regression (G2 r2, looker-rules 1, looker-first-timer F7: a card bought stood in her row at
 * its price, faded as a card the gold did not reach was, and only its hover said "Sold."; looker-screen 10: a card the
 * gold did not reach was drawn at full ink and its tooltip said "Buy it for 75 gold."). `size`: drawn at that size, laid
 * out at a card's (her shelves, which the window's width sets).
 */
export function CardForGold(props: { readonly face: CardFaceView; readonly uid: number; readonly k: ActionKey | null; readonly o: Observation; readonly price: number; readonly zone: string; readonly line: string; readonly size: Size; readonly stock: Stock }) {
  const { size, stock } = props;
  const f = faceOf(props.face, props.uid, props.o);
  const tip = useSaid({ title: f.said.title, line: `${props.line} ${f.said.line}`, ...whyMore(stock === "short", props.line, `Buy ${f.said.title}`) });
  const phone = useForm() === "phone";
  // A phone's trader lays her cards out at the room's read face (phone/views.tsx), its words at their own sizes; the
  // desk's shelves draw a card's layout at their size.
  const layout = phone ? size : CARD;
  const on = props.k === null ? null : [props.k as string];
  const costs = on === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.price, on });
  return (
    <span className="col" data-ware={props.face.card} data-stock={stock === "open" ? undefined : stock} {...whyNot(stock === "short" && props.o !== null ? shortOf(props.price, props.o.run.gold) : null)} style={{ alignItems: "center", gap: 4 }}>
      <Peekable change={stock === "sold" ? undefined : { adds: [props.face.card] }} card={props.face} uid={props.uid} o={props.o} w={size.w} h={size.h} face={layout}>
        <ActionButton actionKey={props.k} tip={tip} label={stock === "sold" ? f.said.title : undefined} style={bare}>
          {stock === "sold" ? (
            <EmptyPlace {...size} />
          ) : (
            <span {...comesUp()} style={{ display: "block", opacity: STOCK_INK[stock] }}>
              <SmallCard layout={layout} size={size}>
                <Card face={f.face} w={layout.w} h={layout.h} zone={props.zone} tips kindWord={false} />
              </SmallCard>
            </span>
          )}
        </ActionButton>
      </Peekable>
      <WarePrice price={props.price} stock={stock} claims={costs} />
    </span>
  );
}

/**
 * What the trader's page says stands on a tag of the place's shut stone, as the run page's words stand on slabs over its
 * section (ADDENDUM-15 item 1, 2026-12-20). Behind her shelves her scene's bluffs and yard stand as light as 2.2 to 1
 * against the paper ink (test/legible.ts), and words on them could not be read.
 */
export const ON_TAG: CSSProperties = { background: "var(--board)", color: "var(--paper)", padding: "1px 8px" };

/** A price tag as it hangs on a ware (2026-12-23): paper, cut to a point at its left where its string goes through. */
export const PRICE_TAG: CSSProperties = { background: "var(--paper)", color: "var(--on-paper)", padding: "1px 8px 1px 14px", clipPath: "polygon(9px 0, 100% 0, 100% 100%, 9px 100%, 0 50%)" };

/**
 * A ware's price under it, on its tag: the gold glyph and the price. A ware the gold does not reach says so by its face,
 * dimmed and no control, and its tooltip; its price reads as any other's. A ware bought keeps its price's room, so nothing
 * in her row moves (B5.13). Regression (ADDENDUM-15 item 1): a price out of reach stood in the removal's dark rose at
 * three quarters, 1.2 to 1 on the page.
 */
export function WarePrice(props: { readonly price: number; readonly stock: Stock; readonly claims: Readonly<Record<string, string>> }) {
  return (
    <span className="display" data-price-tag="" {...props.claims} style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: "var(--fs-md)", ...PRICE_TAG, visibility: props.stock === "sold" ? "hidden" : undefined }}>
      <Glyph name="gold" size={18} />
      <span>{props.price}</span>
    </span>
  );
}

/** What a card she sells is now: for sale, bought on this visit, or past what the gold reaches. */
export type Stock = "open" | "sold" | "short";

/** How strongly a ware still on its shelf is inked, by what it is now. */
export const STOCK_INK: Readonly<Record<Exclude<Stock, "sold">, number>> = { open: 1, short: 0.6 };

/** An ink let through to what is under it, by `n` of 1. */
const thin = (ink: string, n: number): string => (n === 1 ? ink : `color-mix(in srgb, ${ink} ${Math.round(n * 100)}%, transparent)`);

/**
 * How a ware that is no card (a keepsake, the take-out tile) is inked: its paper, its frame and its picture as a
 * card's are, and its words whole, so the name of a keepsake the gold does not reach reads. Its button
 * takes no dimming of the shell's own (`button`: theme/css.ts dims a disabled button that holds no card). Regression (a
 * player at the hosted copy, 2026-12-22): both dimmed it, to a quarter of its ink, and its name could not be read.
 */
export function wareInk(stock: Exclude<Stock, "sold">) {
  const n = STOCK_INK[stock];
  return {
    button: { opacity: 1 },
    paper: (line: "solid" | "dashed", ink: string) => ({ border: `var(--stroke) ${line} ${thin(ink, n)}`, background: thin("var(--paper)", n) }),
    picture: { opacity: n },
  } as const;
}

/** The tooltip's first line on a ware she sells for gold, by what it is now: a card, or a keepsake (`thing`). */
export function stockLine(stock: Stock, price: number, gold: number, thing: "card" | "keepsake" = "card"): string {
  if (stock === "sold") return thing === "card" ? "You bought it. It's in your deck now." : "You bought it. You keep it for the rest of the run.";
  if (stock === "short") return `It costs ${price} gold, and you have ${gold}.`;
  return `Buy it for ${price} gold.`;
}

/** The place of a ware that is gone, as large as what stood there: it is left standing empty on its shelf (2026-12-23, as asked), and its tooltip says where the ware is now. */
export const EmptyPlace = ({ w, h }: Size) => <span data-empty="" style={{ display: "block", width: w, height: h }} />;

/** A keepsake she sells, as the Fence's view holds it. */
type KeepsakeForSale = FenceView["relics"][number];

/**
 * A keepsake for sale (ADDENDUM-12, 2026-12-19; LN538, LN541): the thing itself standing on the cart's shelf under its
 * name (2026-12-23: on a paper tile it read as another card), the whole of its place the button that buys it, its price on
 * the shelf's board as a card's is, and what it does in its tooltip. Drawn whether or not the gold reaches it: out of
 * reach, its picture dimmed (its price reads as any other's), and its tooltip says the gold it costs and the gold there is;
 * bought, its place stands empty. Regression: only a keepsake the gold reached was drawn, as a plain button with
 * the engine's name for it.
 */
export function KeepsakeWare(props: { readonly relic: KeepsakeForSale; readonly k: ActionKey | null; readonly gold: number; readonly size: Size }) {
  const r = props.relic;
  const { w, h } = props.size;
  const stock: Stock = r.sold ? "sold" : props.k === null ? "short" : "open";
  const tip = useTip({ title: r.name, line: `${stockLine(stock, r.price, props.gold, "keepsake")} ${r.text}`, ...namedIn(r.text), ...whyMore(stock === "short", stockLine(stock, r.price, props.gold, "keepsake"), `Buy ${r.name}`) });
  const costs = props.k === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: r.price, on: [props.k as string] });
  const ink = wareInk(stock === "short" ? "short" : "open");
  const pic = { w, h: Math.min(w, h - 64) };
  return (
    <span className="col" data-keepsake-ware={r.relic} data-stock={stock === "open" ? undefined : stock} style={{ alignItems: "center", gap: 4 }}>
      <ActionButton actionKey={props.k} short={stock === "short" ? shortOf(r.price, props.gold) : null} tip={tip} label={r.sold ? r.name : undefined} style={{ ...bare, ...ink.button }}>
        <span {...comesUp()} className="col" style={{ position: "relative", width: w, height: h, alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
          {r.sold ? (
            <EmptyPlace {...pic} />
          ) : (
            <>
              <span className="display" style={{ fontSize: w < 110 ? "var(--fs-sm)" : "var(--fs-md)", letterSpacing: 0, lineHeight: 1.15, textAlign: "center", ...ON_TAG, padding: "2px 6px" }}>
                {r.name}
              </span>
              <span aria-hidden="true" style={{ width: pic.w, height: pic.h, flex: "none", ...ink.picture }}>
                <Art artKey={keepsakeArt(r.relic)} {...pic} fit="contain" />
              </span>
            </>
          )}
        </span>
      </ActionButton>
      <WarePrice price={r.price} stock={stock} claims={costs} />
    </span>
  );
}

/** The ring round a card taken out: dashed, in the removal glyph's rose, drawn outside its box so nothing moves. */
const REMOVE_RING: CSSProperties = { outline: "var(--stroke) dashed var(--hot)", outlineOffset: 6, borderRadius: 8 };

/** What the card the trader just took out says. */
export const goneWords = (name: string): { readonly title: string; readonly line: string } => ({ title: `${name} is out`, line: `The crusher took ${name}. It's out of your deck for good.` });

/** A card just taken out of the deck, drawn small and faded, the removal's glyph over it, or what it `says`. */
export function GoneCard(props: { readonly card: CardView; readonly o: Observation; readonly says?: { readonly title: string; readonly line: string }; readonly size?: Size }) {
  const c = props.card;
  const size = props.size ?? SMALL;
  const f = faceOf(c, c.uid, props.o);
  const layout = props.size ?? SMALL_LAYOUT;
  const tip = useTip(props.says ?? goneWords(c.name), { focusable: false });
  return (
    <span {...tip} role="img" aria-label={`${c.name} is out of your deck`} data-removed={String(c.uid)} style={{ position: "relative", display: "block", flex: "none", width: size.w, height: size.h, ...REMOVE_RING }}>
      <span style={{ display: "block", opacity: 0.45 }}>
        <SmallCard layout={layout} size={size}>
          <Card face={f.face} w={layout.w} h={layout.h} zone="removed" kindWord={false} short="sentences" />
        </SmallCard>
      </span>
      <span aria-hidden="true" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
        <span style={{ display: "grid", placeItems: "center", width: 44, height: 44, borderRadius: "50%", background: "var(--paper)", border: "var(--stroke) solid var(--hot)" }}>
          <Glyph name="out" size={30} />
        </span>
      </span>
    </span>
  );
}

/** The size an event's picture is drawn at on its page: the voxel vignettes' own shape, two wide to one high. */
const EVENT_ART = { w: 312, h: 156 } as const;

/**
 * An event the run stands at (A4 r3, the author of act three, 2026-12-19; LN469, LN480; event.ts): its name, its
 * picture, a sentence of what is there where the picture does not show it, and its choices, each a button with what it costs and what it gives, a gamble's every
 * way with its odds. A choice the run cannot pay stands greyed, with why. Once one is taken: what it did, and Go on.
 * An event with a place of its own fills the page with it (places.tsx).
 */
function EventPage(props: Props) {
  const o = pageObs(props.model);
  const legal = pageLegal(props.model);
  const goTip = useTip({ title: "Go on", line: "Back to the map." });
  const ev = o?.event;
  if (o === null || ev === undefined) return <Page {...props} region="event">{null}</Page>;
  if (ev.dig !== undefined)
    return (
      <Page {...props} region="event" her={{ plateOnly: true }}>
        <DigPage {...props} ev={ev} v={ev.dig} act={o.inner.run.act} />
      </Page>
    );
  const mech = legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "mech" ? [{ key: l.key, payload: l.action.action.payload }] : []));
  const keyOf = (payload: string): ActionKey | null => mech.find((x) => x.payload === payload)?.key ?? null;
  const on = keyOf(GO_ON);
  const drawn = ev.chose === null ? ev.choices.map((c) => keyOf(c.payload)) : [on];
  const stop = stopOf(ev.id), place = { act: o.inner.run.act, deep: overBelt(props.box.size, "desk").h - hersIn(props.box).feet.y + 6 };
  if (stop !== null) {
    const rest = leftOver(legal, drawn);
    return (
      <Page {...props} region="event" body={{ padding: 0, isolation: "isolate" }} her={{ place }}>
        <EventPlace stop={stop} ev={ev} o={o} healed={props.model.healed ?? 0} dug={props.model.dug ?? null} paid={props.model.paid ?? null} page={overBelt(props.box.size, "desk")} free={besideHer(props.box)} form="desk" keyOf={keyOf} on={on}>
          {rest.length > 0 && (
            <div style={{ position: "absolute", left: PAD, top: PAD }}>
              <Leftover legal={rest} />
            </div>
          )}
        </EventPlace>
      </Page>
    );
  }
  return (
    <Page {...props} region="event" body={pastHer(props.box, 704)} her={{ place }}>
      <Backdrop artKey={look.backdrop(placeOfAct(o.inner.run.act))} box={props.box} />
      <div className="col" style={{ ...ON_SLAB, position: "relative", alignItems: "center", gap: 14, padding: "20px 32px 24px", width: "min(704px, 100%)", boxSizing: "border-box" }}>
        <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-xl)", lineHeight: 1.2 }}>
          {ev.name}
        </h2>
        <div className="row" style={{ justifyContent: "center", gap: 14 }}>
          <span role="img" aria-label={ev.name} data-event-art={ev.id} style={{ width: EVENT_ART.w, height: EVENT_ART.h, borderRadius: "var(--radius-card)", overflow: "hidden", background: "var(--board)", border: "var(--stroke) solid var(--ink)", boxSizing: "border-box" }}>
            <Art artKey={`event/${ev.id}`} w={EVENT_ART.w} h={EVENT_ART.h} fit="cover" />
          </span>
        </div>
        {ev.chose === null ? (
          <>
            {ev.opening !== null && (
              <p data-words="story" style={{ margin: 0, maxWidth: 640, textAlign: "center", fontSize: "var(--fs-lg)" }}>
                <Named text={ev.opening} story />
              </p>
            )}
            <div data-region="choices" className="col" style={{ gap: 10, alignItems: "stretch", width: "min(640px, 100%)" }}>
              {ev.choices.map((c) => (
                <EventChoiceButton key={c.payload} c={c} k={keyOf(c.payload)} held={heldBy(o)} />
              ))}
            </div>
          </>
        ) : (
          <>
            {/* A4 r3 integrator (2026-12-19): after a choice the page says what came of it, in place of the opening line. */}
            {ev.said !== null && (
              <p data-event-said="" data-words="story" className="display" style={{ margin: 0, maxWidth: 640, textAlign: "center", fontSize: "var(--fs-lg)" }}>
                <Named text={ev.said} story />
              </p>
            )}
            <Given gave={ev.gave} healed={props.model.healed ?? 0} o={o} />
            <ActionButton actionKey={on} moveOn="leave" tip={goTip}>
              Go on
            </ActionButton>
          </>
        )}
        <Leftover legal={leftOver(legal, drawn)} />
      </div>
    </Page>
  );
}

/** What an event's choice does, in a sentence: its price and what it gives, or the gamble it is. */
export function choiceLine(c: EventChoiceView): string {
  if (c.walk) return "Leave it and go on.";
  if (c.bet) return c.price === "nothing" ? `A gamble: ${c.gives}.` : `Pay ${c.price} for a gamble: ${c.gives}.`;
  return `Pay ${c.price}, get ${c.gives}.`;
}

/**
 * One choice of an event: its words, and under them what it costs and gives, as rules words (read when wanted and not
 * counted at rest, as shell Offer.tsx says what a thing does); greyed with why where it cannot be paid.
 */
function EventChoiceButton(props: { readonly c: EventChoiceView; readonly k: ActionKey | null; readonly held: readonly string[] }) {
  const c = props.c;
  const line = choiceLine(c);
  const tip = useTip({ title: c.label, line: c.short === null ? line : `${line} ${c.short}`, ...namedIn(line, props.held) });
  return (
    <ActionButton actionKey={props.k} reason={c.short ?? undefined} short={c.lacks} tip={tip} {...(c.walk ? { moveOn: "leave" } : {})} attrs={{ "data-choice": c.payload, ...dearAttrs(c.short), ...changes(c.deck ?? {}) }}>
      <span className="col" style={{ alignItems: "flex-start", gap: 2, textAlign: "left" }}>
        <span>{c.label}</span>
        {!c.walk && (
          <span data-words="rules" style={{ fontSize: "var(--fs-sm)" }}>
            <Named text={line} held={props.held} />
          </span>
        )}
      </span>
    </ActionButton>
  );
}

/**
 * Where the model says the page is: the presented observation's screen; the run page is the rest's while a night at the
 * bunk is still to spend, and while what one did stands (bunk.tsx). The trader is a service of the game's map (content/map.ts `door`), and so is an event the run stands at
 * (A4 r3, 2026-12-19; LN469: content/map.ts `bench`).
 */
export function route(m: Model): Route {
  if (pageObs(m)?.event !== undefined) return { view: "service", service: "event" };
  switch (pageObs(m)?.inner.screen.view) {
    case "encounter":
      return { view: "fight" };
    case "reward": {
      // Its card, its keepsake and its way on are three pages to whoever turns them (turns.ts).
      const screen = pageObs(m)?.inner.screen, part = screen?.view === "reward" ? screen.choice?.choice : undefined;
      return { view: "reward", ...(part === undefined ? {} : { part }) };
    }
    case "fence":
      return { view: "service", service: "fence" };
    case "over":
      return { view: "ending" };
    default:
      return atBunk(pageObs(m)) || m.rested > 0 || (m.spent ?? null) !== null ? { view: "rest" } : { view: "run" };
  }
}

/** A page drawn by the form of the box: the phone's own (phone/views.tsx) on a phone, the desk's elsewhere; and while it is open, the pictures of what the next one offers. */
const byForm =
  (desk: ComponentType<Props>, phone: ComponentType<Props>): ComponentType<Props> =>
  (props: Props) => {
    useDrawnAhead(props.model, props.box);
    return createElement(props.box.form === "phone" ? phone : desk, props);
  };

/** The mine entrance (skin/theatre.tsx `Descent`), with a page of the shell's over its left half. */
function AtTheEntrance(props: { readonly children: ReactNode; /** Its page's size. */ readonly size: Size }) {
  const phone = useForm() === "phone", { w, h } = props.size, { hook } = useStore().game.words;
  useFirstPictures(props.size);
  return <div className="mine-title" data-lively={useLively() ? "" : undefined}>
    <style>{(phone ? minePhoneStyle : mineStyle) + nameStyle(w, h, phone) + firstStyle(phone) + newRunStyle(w, h, phone, (hook ?? "").replaceAll("*", ""))}</style>
    <Descent />
    <div style={{ position:"absolute", inset:"0 50% 0 0" }}>{props.children}</div>
  </div>;
}

/** The title, or at the last fight's own address the page that lays out three packs for it (king.ts). */
function Entrance(props: Props) {
  const [atKing, setAtKing] = useState(kingAsked);
  if (atKing) return <KingPage box={props.box} send={props.send} onTitle={() => (leaveKing(), setAtKing(false))} />;
  return <AtTheEntrance size={props.box.size}><Title /></AtTheEntrance>;
}

export const views: Views<Shape> = {
  title: Entrance,
  // ADDENDUM 10 item 6b (2026-12-19): the difficulty page is dressed as the title is, in the entrance's voxel scene and
  // its palette, with the shell's own choice of Regular or Hard over it.
  // 2026-12-23, as asked: it "says in a line of its own what Hard does, without pointing at anything", whichever is picked.
  newRun: ({ box }) => <AtTheEntrance size={box.size}><NewRun /><p data-region="hard-says"><b>HARD</b> {HARD_SAYS}</p></AtTheEntrance>,
  run: byForm(Run, PhoneRun),
  layer: layerOf,
  fight: byForm(FightPage, FightPage),
  reward: byForm(Reward, PhoneReward),
  rest: byForm(Rest, PhoneRest),
  services: { fence: byForm(Trader, PhoneTrader), event: byForm(EventPage, PhoneEvent) },
  ending: Ending,
  deals: DEALS_DRESS,
  // G2 (the architect, 2026-12-12): the statistics drawer is stats.tsx's, opened at the rock's edge (DRAWER.stats).
  drawers: { [DRAWER.deck]: inDrawer(Deck), [DRAWER.draw]: inDrawer(DrawPile), [DRAWER.discard]: inDrawer(DiscardPile), [DRAWER.stats]: inDrawer(Stats) },
  settings: SettingsBench,
  route,
  over: () => null,
  whole: (m, box) => {
    const { view } = route(m), rock = view === "run" ? rockOf(m, box) : null;
    return view === "ending" ? isClimbWhole() : rock === null || isRockWhole(rock, pixelsOf(box));
  },
  stage: sceneOf,
  keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
};
