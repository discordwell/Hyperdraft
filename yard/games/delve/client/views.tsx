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
import { createElement, memo, useMemo, useState } from "react";
import type { CardFaceView, CardView, FenceView, HubView, Json, Observation, RelicId, RunState } from "../../../packages/core/src/index.ts";
import { cardLabel, relicsOffered } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, DesignBox, GameClient, GameShape, Legal, Rect, Route, Size, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { stoodAt } from "../../../packages/shell/src/session/stood.ts";
import { Descent, Garden, isGoneFromGate, mineStyle, nameStyle, wagersStyle } from "./skin/theatre.tsx";
import { titleSheet } from "./skin/title-page.ts";
import { TitlePage, WagersPage } from "./title.tsx";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { TEXT_MORE } from "../../../packages/shell/src/theme/text.ts";
import type { FaceAhead } from "../../../packages/shell/src/ui/card/FacesAhead.tsx";
import { RARITY_WORDS, marked } from "../../../packages/shell/src/ui/card/rarity.tsx";
import { ActionButton, TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { KeepRun } from "../../../packages/shell/src/kept/Keep.tsx";
import { ASKS, WhyLost } from "../../../packages/shell/src/lookback/WhyLost.tsx";
import { useLostFight } from "../../../packages/shell/src/lookback/asking.ts";
import { AgainButton, OtherButton, useEndingOffer } from "../../../packages/shell/src/ui/Again.tsx";
import { ROW_LETTERS, useRowFits } from "../../../packages/shell/src/ui/row-fits.ts";
import { DealInBar, DealOffer, OneDeal, RunDeal, useFreshDeal } from "../../../packages/shell/src/ui/Deals.tsx";
import { DEALS_DRESS } from "./deals.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Card, OFFERS, Together } from "./card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { EndLine, LastRuns } from "../../../packages/shell/src/ui/Past.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { shortOf, whyNot } from "../../../packages/shell/src/ui/refused.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { WorksWith } from "../../../packages/shell/src/ui/WorksWith.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { howFar } from "../../../packages/protocol/src/index.ts";
import type { WonPlaces } from "./slabs.tsx";
import { HerPlate, ON_PLATE, Slab, WayOn, WonPlace, fellOn, wonPlaces, wonStone, wonWay } from "./slabs.tsx";
import { NO_SLAB } from "./shelves.ts";
import { MORNING, OPENED } from "./turns.ts";
import { Named, namedIn, takeWords } from "./named.tsx";
import { whyMore } from "./things.tsx";
import { PLACE_NAMES } from "../content/fights.ts";
import { TIER_NAMES } from "../mechanics/types.ts";
import { BELT, LIP, STONE, WALL, overBelt } from "./frame/room.ts";
import { Herself, besideHer, hersIn, inCorner, narrowIn } from "./frame/herself.tsx";
import { kitDoes, metalInk, metalName } from "./bar.tsx";
import { Frame } from "./frame/frame.tsx";
import { KIT_FLAGS } from "../content/kit.ts";
import { DIG_ON_KEY, DigOnButton, MapOpens, RoomOpens, leavesFace } from "./digon.tsx";
import { Rest, atBunk, nightKeys, nightsAt } from "./bunk.tsx";
import { FORGE_W, Forge, onLedge } from "./forge.tsx";
import type { ForgeLay } from "./forge.tsx";
import { Fight, fightKeys } from "./fight.tsx";
import { RunCorner, SoundStone } from "./frame/corner.tsx";
import { ActMap, OreTag, layerOf, mapGlyphs, placeOfAct, stopsOpen } from "./grid.tsx";
import { MapOver } from "./map-over.tsx";
import type { Rock } from "./hillmap.tsx";
import { HillPicture, deskPlaces, useHillCell } from "./hillmap.tsx";
import { Plank } from "./plank.tsx";
import { DrawnAhead, DrawnFirst, useFirstPictures } from "./offered.tsx";
import { OfferedPair, deskPair, pairFaces, pairsRead } from "./pair.tsx";
import { Peekable, inDrawer } from "./peek.tsx";
import { EventPlace, keysOn } from "./places.tsx";
import { BossPacks } from "./boss-page.tsx";
import { KingSign } from "./king-sign.tsx";
import { bossAsked, leaveBoss, startOf } from "./boss-start.ts";
import { Climbs, LampHome, LitHouse, useClimb, useEndingAhead, useLights } from "./climb.tsx";
import { BestWork, DEALS_H, DigPicture, DigSpots, WAYS_H, clearOf, digRoom, dugOf, oneLine, useDigFrame } from "./lastdig.tsx";
import { RUN } from "./skin.tsx";
import type { Reads } from "./reads.ts";
import { BOARD, QUIET_STONE, stoneOn } from "./blocks.ts";
import { ACTS } from "./skin/lastdig.ts";
import { stopOf } from "./skin/wayside.ts";
import type { DelveObs, Fell, ForgePlace, GlyphName, Model, Next, Shape } from "./shape.tsx";
import { CONTROL, DRAWER, HOUSE_ART, VALUE, ZONE, actWord, keepsakeArt } from "./shape.tsx";
import { Deck, DiscardPile, DrawPile } from "./deck.tsx";
import { LIGHT_OVER, Trader } from "./stall.tsx";
import { useLively, usePace } from "./lively.ts";
import { BLOW, raisingIn, useStone } from "./raise.tsx";
import { FirstNightfall, ON_HER_WAY } from "./first-nightfall.tsx";
import { Taken, offerUid } from "./taken.tsx";
import { WaitMarks, WaitsAhead } from "./waits.tsx";
import { comesUp } from "./stall-moves.tsx";
import { useWalk, useWayOut } from "./walk.tsx";
import type { OreWon } from "./won.tsx";
import { inParting, oreWon } from "./won.tsx";
import { Stats } from "./stats.tsx";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { forgeMenu, forgePrice } from "../mechanics/course/forge.ts";
import { raisedWith } from "../mechanics/course/keepsakes.ts";
import { ofAlike, raiseName } from "../mechanics/course/words.ts";
import { GO_ON } from "../mechanics/course/events.ts";
import type { EventChoiceView } from "./event.ts";
import { DigPage } from "./dig.tsx";
import { liftWords } from "../mechanics/course/cards-now.ts";
import type { Faced } from "./table.tsx";
import { HAND_WIDEST, darkLine, faceOf, firesAtMetal, playedGame, raisedTier } from "./table.tsx";
import { stageOf } from "./last-fell.tsx";
import { useListed } from "./listed.tsx";
import { useSaid } from "./phone/words.tsx";
import { SettingsBench } from "./bench.tsx";
import { PhoneRest, PhoneReward, PhoneRun, PhoneEvent, PhoneTrader } from "./phone/views.tsx";
import { laidAs } from "./wide.ts";
import { widthOf } from "./plays.ts";

type Props = ViewProps<Shape>;

export const PAD = 16;
export const CARD = { w: 152, h: 212 } as const;
/** A card offered after a fight, or on the first morning, on a desk: where one meets it for the first time, so it stands larger than any other and its words with it (as asked, 2026-12-23). `most`: across, with `least`'s shape. */
export const OFFERED = { least: { w: 176, h: 220 }, most: 244, laid: 188 } as const;
/** What a card offered `r` large, of one block or more, is laid out at before it is drawn at its size: with the room for it, its words stand a quarter larger than a hand card's. */
export function offeredAt(r: { readonly w: number; readonly h: number }): { readonly w: number; readonly h: number } {
  return laidAs(r, { w: OFFERED.laid, h: Math.round((OFFERED.laid * OFFERED.least.h) / OFFERED.least.w) });
}

/** How large a card of the run's first choice is drawn, on a desk `h` tall. */
export const firstOffer = (h: number): Size => (h < 860 ? OFFERED.least : { w: OFFERED.most, h: Math.round((OFFERED.most * OFFERED.least.h) / OFFERED.least.w) });
/** How the face of a ware is drawn, and of a card offered; the page before sets them by the same (faces.ts). */
export const wareFace = (face: CardFace, { w, h }: Size): FaceAhead => ({ face, w, h, tips: true, kindWord: false });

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

/**
 * What a card on offer says of itself, and at its end what its corner means. Regression (a player on a phone, 28 December 2026): of the
 * blue corner with a diamond, and of the purple one with a star, no word stood anywhere; a finger opens nothing at so small a corner.
 */
function saidOnOffer(f: Faced): Faced["said"] {
  const m = marked(f.face.rarity);
  return m === null ? f.said : { ...f.said, line: `${f.said.line} ${RARITY_WORDS[m].title}. ${RARITY_WORDS[m].line}` };
}

/** A card offered as a reward: pressing it takes it into the deck, or the cards `takes` names. Its sentence is its tooltip; its next tier, its peek. `reads`: what it has its letters at in place of what a face of its size has. */
export function OfferedCard(props: { readonly takes?: readonly string[]; readonly reads?: Partial<Reads> | undefined; readonly face: CardFaceView; readonly uid: number; readonly k: ActionKey | null; readonly o: Observation; readonly size?: { readonly w: number; readonly h: number }; readonly attrs?: Readonly<Record<string, string>> }) {
  const f = faceOf(props.face, props.uid, props.o);
  const tip = useSaid(saidOnOffer(f));
  // A phone's reward draws its cards at the room's read face (phone/views.tsx); the desk's at `CARD`.
  const at = props.size ?? CARD;
  return (
    <Peekable change={{ adds: props.takes ?? [props.face.card] }} card={props.face} uid={props.uid} o={props.o} w={at.w} h={at.h}>
      <ActionButton actionKey={props.k} tip={tip} attrs={props.attrs} style={bare}>
        <Card {...wareFace(f.face, at)} reads={props.reads} zone={ZONE.reward} />
      </ActionButton>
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
  /** How many cards go up with the raise (`goUpWith`). */
  readonly many: number;
  readonly hub: HubView;
  /** The price as ore of a metal, or null when the module words it otherwise. */
  readonly ore: OrePrice | null;
  /** Its price in each metal that may pay for it here (`ForgeRaise`), where the page has asked. */
  readonly ways?: readonly Way[];
  /** Whether the forge here takes the card no higher after this raise (`ForgeRaise`), where the page has asked. */
  readonly ends?: boolean;
  /** How many just like it the deck holds, for the raise is one card's (`ForgeRaise`), where the page has asked. */
  readonly alike?: number;
};

/** So much ore of a metal, as a raise's price; and that with what the pack holds of the metal. */
export type OrePrice = { readonly metal: number; readonly n: number };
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
    return [{ key, card, to, fires: card === null ? 0 : firesAtMetal(card.card, to, o.inner), many: card === null ? 1 : goUpWith(o.inner, card), hub: h, ore: price === null || metal < 0 ? null : { metal, n: Number(price[1]) } }];
  });
}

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

/** The run as the course's rules read it at the forge: its deck and the keepsakes held, which the observation has whole. */
const runOf = (o: Observation): RunState =>
  ({ deck: Object.fromEntries(o.run.deck.map((c) => [c.uid, { uid: c.uid, card: c.card, tier: c.tier, lifetime: "run", origin: String(c.uid) }])), relics: o.run.relics.map((r) => r.relic) }) as unknown as RunState;

/** How many cards of the deck go up a level as this one is raised, itself among them: one, or under a Clay Mould every copy of it at its level (the course's `raisedWith`). */
export const goUpWith = (o: Observation, c: Pick<CardView, "uid">): number => raisedWith(runOf(o), c.uid).length;
/** That, as the words of a raise say it, where the deck holds `alike` just like it; nothing of a card that is the only one. */
export const whoGoesUp = (n: number, alike = 1): string => (n > 1 ? `All ${n} copies go up. ` : ofAlike(alike));

/** What a forge tile's words read from: its card, and the forge's own name, price and words for the raise (core `HubOffer`). */
type RaiseWords = { readonly card: CardView | null; /** The tier the raise takes it to (`raisedTier`); 0 with no card. */ readonly to: number; /** The tier it fires at then (`firesAtMetal`). */ readonly fires: number; /** How many cards go up (`goUpWith`). */ readonly many: number; /** Whether the forge here takes it no higher after this. */ readonly ends?: boolean; /** How many just like it the deck holds. */ readonly alike?: number; readonly hub: { readonly name: string; readonly price: string; readonly gives?: string }; readonly ore?: OrePrice | null; readonly ways?: readonly Way[] };

/**
 * A forge offer's words: what it costs, then what the card will read (T7 r7 fixer, 2026-12-10, looker-first-timer F5:
 * the hover said nothing of the 3 ore, which only the screen reader's label named). What the card will read stands on the
 * strip itself, and is said again to who hears the page alone (`reads`; 2026-12-23: with it the words ran to 64).
 */
export function offerWords(offer: RaiseWords): { readonly title: string; readonly line: string; readonly reads: string } {
  const c = offer.card;
  const cost = `${whoGoesUp(offer.many, offer.alike)}It costs ${offer.hub.price}.${otherWays(offer.ore, offer.ways ?? [])}`;
  // A raise to the top of the ladder says so: it is the ladder's jump (screens.json, Smithing). One to the top of its act
  // too, before it is paid for (a player, 2026-12-27: with 6 ore left, neither of two raised cards was on the shelf again,
  // and nothing had said why).
  const top = c === null ? "" : offer.to === TOP_TIER ? ` Level ${TOP_TIER} is as high as a card goes.` : offer.ends === true ? ` Level ${offer.to} is as high as it goes in this act.` : "";
  const more = `${offer.fires > offer.to ? ` ${liftWords(offer.fires - offer.to)}` : ""}${top}`;
  return {
    title: c === null ? offer.hub.name : raiseName(c.name, offer.to),
    line: `${cost}${more}`,
    reads: offer.hub.gives === undefined ? "" : ` Then it will read: ${offer.hub.gives}`,
  };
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
  // With the keepsakes held, which change a raise's price. Regression (a fresh player, 2026-12-22): with File the
  // Pick's tile said 3 ore while the pack held them and 4 while it was short.
  const run = runOf(o.inner), { deck } = run;
  const have = (m: number): number => o.ore[String(m)] ?? 0;
  const raisesWith = (ore: Readonly<Record<string, number>>): readonly ForgeRaise[] =>
    forgeMenu(played, run, { ore } as Json).flatMap((h): ForgeRaise[] => {
      const uid = /^raise:(\d+)$/.exec(h.payload)?.[1];
      const card = uid === undefined ? undefined : o.inner.run.deck.find((c) => c.uid === Number(uid));
      if (card === undefined) return [];
      const to = raisedTier(card, o.inner);
      const ore = oreOfPrice(h.price);
      return [{ card, to, fires: firesAtMetal(card.card, to, o.inner), many: goUpWith(o.inner, card), hub: h, ore, ways: ore === null ? [] : [{ ...ore, held: have(ore.metal) }] }];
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
  const plenty = Object.fromEntries(metals.map((m) => [String(m), PLENTY]));
  // Whether the same menu has nothing more for the card once it stands at the raise's level.
  const ends = (r: ForgeRaise): boolean => forgeMenu(played, { ...run, deck: { [r.card.uid]: { ...deck[r.card.uid]!, tier: r.to } } } as RunState, { ore: plenty } as Json).length === 0;
  // In the module's order (best first), as asked with ore of every metal.
  return raisesWith(plenty).map((r) => ({ ...(nearest(r.card.uid) ?? r), alike: o.inner.run.deck.filter((c) => c.card === r.card.card && c.tier === r.card.tier).length, ...(ends(r) ? { ends: true } : {}) }));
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
    return { open: { ...open, ...(open.ore === null ? {} : { ways: r.ways }), ...(r.alike === undefined ? {} : { alike: r.alike }), ...(r.ends === true ? { ends: true } : {}) } };
  });
  return [...tiles, ...offers.filter((f) => !listed.has(f)).map((f) => ({ open: f }))];
}

/**
 * What stands in a place of the forge's row: a raise, or the card raised out of it on this page (`from` its tier then), as the deck holds it
 * now. A card raised here that can go up again is that next raise, with the same `from`.
 */
export type ForgeStand = (ForgeTile & { readonly from?: number }) | { readonly made: CardView; readonly from: number };

/**
 * What stands in the forge's row: each tile keeps its place while the page is open (`first`, the places before the last
 * raise on it), a raised card stands in its own with its next raise, and what a raise adds (the next copy of the card) comes
 * after them. Regression (a fresh player, 2026-12-22): one of three Picks raised made a new tile, every tile after it moved
 * one place, and the next press raised the card beside the one meant. Regression (a player, 2026-12-28): one Brace raised stood
 * in the row twice, as raised and as its next raise, and looked like two.
 */
export function forgeStands(o: DelveObs | null, tiles: readonly ForgeTile[], first: readonly ForgePlace[] = []): readonly ForgeStand[] {
  const left = [...tiles];
  // One tile stands for every copy of a card at a tier, and which copy the course names may change.
  const taken = (card: CardView): ForgeTile | undefined => {
    const i = left.findIndex((t) => tileCard(t)?.card === card.card && tileCard(t)?.tier === card.tier);
    return i < 0 ? undefined : left.splice(i, 1)[0];
  };
  const kept = first.map((p) => ({ p, card: o?.inner.run.deck.find((c) => (c.uid as unknown as number) === p.uid) }));
  // A tile that stood there already keeps its place before a raised card asks for it.
  const stood = kept.map(({ p, card }) => (card?.tier === p.tier ? taken(card) : undefined));
  const stands = kept.flatMap(({ p, card }, i): ForgeStand[] => {
    if (card === undefined || card.tier === p.tier) return stood[i] === undefined ? [] : [stood[i]];
    const next = taken(card);
    return [next === undefined ? { made: card, from: p.tier } : { ...next, from: p.tier }];
  });
  return [...stands, ...left];
}
const tileCard = (t: ForgeTile): CardView | null => ("open" in t ? t.open.card : t.short.card);

/** The places what stands in the row holds. */
export const forgePlaces = (stands: readonly ForgeStand[]): readonly ForgePlace[] =>
  stands.flatMap((s): ForgePlace[] => {
    const card = "made" in s ? s.made : tileCard(s);
    return card === null ? [] : [{ uid: card.uid as unknown as number, tier: s.from ?? card.tier }];
  });

/** How high the forge raises a card in the run's act: its place's metal, as a tier (course tuning `seamMetal`). */
export const forgeTop = (o: Observation): number => courseTuning(playedGame(o)).seamMetal[Math.max(1, o.run.act) - 1] ?? 0;

/** Whether the forge lays its cards out: while the ore pays for one, and on the page one was raised on (2026-12-23, as asked: a list nobody can press lies on no page). */
export const forgeLists = (tiles: readonly ForgeTile[], raised: unknown): boolean => raised !== null || tiles.some((t) => "open" in t);

/** What the forge's mark says pointed at: with a raise to be had what one does and how high it goes here, else why there is none and where ore comes from. */
export function forgeWords(o: DelveObs, tiles: readonly ForgeTile[]): string {
  const open = tiles.flatMap((t) => ("open" in t ? [t.open] : [])), top = forgeTop(o.inner);
  if (open.length === 0) return `${forgeShort(o) ?? ""} Ore comes from the seam you dig in a fight.`.trim();
  return `Raise a card ${open.some((f) => f.hub.price === FREE) ? "for no ore" : "with ore"}${top === 0 ? "" : `, as high as level ${top} here`}. It stays raised for the rest of the run.`;
}
/** The price of a raise owed for nothing (course/forge.ts). */
export const FREE = "no ore";

/** What a raise takes here, beside the forge's mark while the ore is short of every one: the least of each metal. */
export function forgePrices(o: DelveObs): readonly OrePrice[] {
  const least = new Map<number, number>();
  for (const { ore } of forgeRaises(o)) if (ore !== null) least.set(ore.metal, Math.min(ore.n, least.get(ore.metal) ?? Infinity));
  return [...least].sort(([a], [b]) => a - b).map(([metal, n]) => ({ metal, n }));
}

/**
 * Why the forge offers nothing now: the ore a raise takes here, or that no card can go higher here. The forge stands on
 * every page after a fight won, so its absence never goes unsaid (T7 r5 fixer, 2026-12-09, looker-first-timer F5: the
 * forge's row was on the reward page when the ore covered a raise and gone when it did not, and nothing said a raise takes
 * 3 ore).
 */
function forgeShort(o: DelveObs): string | null {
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
export const OTHERS_CLEAR = { "data-tip-clear": "others" } as const;

/** The height of the reward's line that the fight was won. */
const WON_H = 32;
/** How tall one who waits, in the next fight or with the act's boss, stands on the page after a won fight. */
const WAITS_H = 48;
/** The height of the reward's line that names the fight it opens. */
const NEXT_H = 24;
/** The height of a row of relics offered (`OfferedKeepsake`: its name, picture and words). */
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
 * The fight a reward's choice opens, in few words, its tooltip (`nextTip`) saying the rest: the place the next
 * act goes to, or the run's first fight, by name (T7 r7 fixer, 2026-12-10, looker-first-timer F7, F8). T7 r11 fixer (2026-12-11, looker-screen
 * 3): as whole sentences the reward at the act's end held 49 words at rest, against the reward's own 30 (facts.tsx
 * `budgets`), and said two heals in a row; the heal the act's end gives back is a mark by the health glyph beside these
 * words (`NextFight`). 2026-12-27: it said "Act one is over.", which could stand in any game, and not where she goes.
 */
export const nextWords = (next: Next): string => `Next: ${next.act === null ? next.name : PLACE_NAMES[placeOfAct(next.act)]}`;

/** The tooltip of that line: when the next fight starts, and what the act's end gives back. */
export function nextTip(next: Next): { readonly title: string; readonly line: string } {
  const heal = next.heal ?? 0;
  return { title: next.act === null ? next.name : `Act ${actWord(next.act)}`, line: `It starts as soon as you take a card or skip${heal > 0 ? `, and you get back ${heal} more health${next.share === undefined ? "" : `, ${next.share} of what you have lost`}` : ""}.` };
}

/** What a plain fight chosen on the map paid, as its reward's tooltip says it. At rest the reward draws the ore's number by its glyph (`Gain`). */
export const paidWords = (ore: string): string => `The fight paid ${ore} on top of what you dug.`;

/** The gold a fight won put in the run, as its mark on the reward says it. */
export const wonGoldWords = (n: number): string => `The fight paid ${n} gold.`;

/** The ore a fight won put in the run, as its mark on the reward says it: what she dug, and what the fight paid on top. */
const oreWonWords = ({ n, metal, paid }: OreWon): string => {
  const ore = (x: number) => `${x} ${metalName(metal)} ore`;
  return paid === 0 ? `You dug ${ore(n)} in the fight.` : paid === n ? paidWords(ore(n)) : `You dug ${ore(n - paid)}, and the fight paid ${paid} more.`;
};

/**
 * Something the reward gives, drawn as her belt draws what it counts: the glyph (ore in its metal's ink) and "+N", with
 * no ring and no word, its sentence a tooltip. T7 r11 fixer (2026-12-11, looker-screen 2, 3): a fight's pay stood
 * alone on a line as "Harder" and "+3" in the rose-ringed tags, over "Next: Bear in the Hill", the pair that marks the
 * next fight harder, so it read as Bear in the Hill's mark; and the heals were sentences, two in a row at an act's end.
 */
export function Gain(props: { readonly glyph: GlyphName; readonly n: number; readonly says: { readonly title: string; readonly line: string }; readonly metal?: number; readonly attrs: Readonly<Record<string, string>>; readonly size: number; readonly font: string; readonly quiet?: boolean; /** What came of `n` from elsewhere, as a tag beside the rest of it. */ readonly of?: { readonly n: number; readonly tag: ReactNode } | undefined; /** A phone's box, a finger wide: what is longer than its line stands under the glyph. */ readonly narrow?: boolean }) {
  const tip = useTip(props.says), says = `+${props.n - (props.of?.n ?? 0)}`;
  const ink = props.metal === undefined ? undefined : metalInk(props.metal);
  const fill = ink === undefined ? {} : ({ "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties);
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={props.says.line} aria-hidden={props.quiet === true || undefined} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: props.font, ...fill, ...(props.narrow === true && (props.of !== undefined || says.length > 3) ? { flexDirection: "column", justifyContent: "center", gap: 1, lineHeight: 1 } : {}), ...(props.quiet === true ? { pointerEvents: "none" } : {}) }}>
      {props.of === undefined ? <Glyph name={props.glyph} size={props.size} /> : <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><Glyph name={props.glyph} size={props.size} />{says}</span>}
      {props.of === undefined ? <span>{says}</span> : props.of.tag}
    </span>
  );
}

/**
 * The ore a won fight put in the run, a mark a metal. What the fight paid on top of what was dug has the tag its stop wore on the map. Regression (a player
 * on a phone, 2026-12-28): the belt said "+9", 1 more was dug, and the page said "+16"; the 6 were in the words of the mark alone.
 */
export const oreGains = (won: readonly OreWon[], font: string, narrow = false) =>
  won.map((x) => <Gain key={`ore-${x.metal}`} glyph="ore" n={x.n} size={20} font={font} metal={x.metal} narrow={narrow} of={x.paid > 0 && x.paid < x.n ? { n: x.paid, tag: <OreTag pay={{ n: x.paid, metal: x.metal, says: "" }} /> } : undefined} says={{ title: "Ore", line: oreWonWords(x) }} attrs={{ "data-won-ore": String(x.n), "data-won-metal": String(x.metal), ...(x.paid > 0 ? { "data-paid": String(x.paid) } : {}) }} />);

/** The reward's line for the fight its choice opens at once, and the act's end's heal. */
export function NextFight(props: { readonly next: Next; readonly px?: number }) {
  const tip = useTip(nextTip(props.next));
  const heal = props.next.heal ?? 0;
  // On a phone the heal's tag says the line's own words and takes no press: the line, a finger's height, takes it (verify-r1).
  const phone = useForm() === "phone";
  return (
    <span {...tip} data-next-fight="" className="row" style={{ gap: 8, alignItems: "center", justifyContent: "center", fontSize: props.px ?? "var(--fs-md)", lineHeight: props.px === undefined ? `${NEXT_H}px` : 1.3, textAlign: "center" }}>
      <span>{nextWords(props.next)}</span>
      {heal > 0 && <Gain glyph="health" n={heal} size={20} font="var(--fs-md)" says={nextTip(props.next)} attrs={{ "data-act-heal": String(heal) }} quiet={phone} />}
    </span>
  );
}

/**
 * The run's first page teaches the rule before the first choice (the owner's lines, 2026-12-13, through Codex; G4.wire:
 * teach an unusual rule up front): who sends what
 * comes, then how Work fires the course. The story line counts as story and the rule as rules text, read when wanted, as
 * a card's own text is; neither counts among the page's words at rest.
 */
export const OPENING_STORY = "The King sent his miners to tear down your house.";
export const OPENING_RULE = "Work activates cards from left to right. Put a pick on the last block to mine ore.";

/** The run page's line under the place's name: what the player does here, and why. */
export const RUN_LINE = "Choose your way down to the king.";

/** The height of the forge's own line over its tiles, the gap under it included. */
const FORGE_HEAD = 38;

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

type Box = Pick<DesignBox, "size" | "form">;
/** The narrowest the act's map is drawn between her and the forge, and the narrowest a card of the forge has its words beside its picture. */
const MAP_LEAST = 480, BESIDE_LEAST = 260;
/**
 * The forge at the run page's right: how its cards lie, narrower where the map would have less than its least, and the most
 * they stand tall under its line before they scroll, so its slab never leaves the page; and the room it keeps, with the rock's edge there.
 */
export function runForge(box: Box): { readonly clear: number; readonly lay: ForgeLay } {
  const { from, to } = besideHer(box), round = 4 + 2 * RUN_SLAB + PAD, w = Math.min(FORGE_W, to - from - MAP_LEAST - round);
  return { clear: box.size.w - to + w + round, lay: { cols: 1, w, maxH: overBelt(box.size, "desk").h - 2 * PAD - 2 * RUN_SLAB - FORGE_HEAD, ...(w < BESIDE_LEAST ? { narrow: true } : {}) } };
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
function mapBox(box: Box): Rect {
  const { from } = besideHer(box);
  return { x: from, y: RUN_HEAD, w: Math.max(1, box.size.w - runForge(box).clear - from), h: Math.max(1, overBelt(box.size, "desk").h - RUN_HEAD - PAD) };
}

/** What the run page's rock is drawn from on a desk (hillmap.tsx), its box `size`; null without a map. */
export function deskRock(m: Model, size: Size): Rock<ActionKey> | null {
  const o = pageObs(m), { layer: { map }, stops } = runParts(m);
  return o === null || map === undefined ? null : { map, open: stops, act: o.inner.run.act, dug: o.dug ?? [], heads: o.heads, places: deskPlaces(map, mapBox({ size, form: "desk" })), room: overBelt(size, "desk"), form: "desk" };
}

/**
 * The run layer: the act's rock cut open over the whole page (hillmap.tsx), on it the act's place by name and what the
 * digging is for, the act's map (grid.tsx `ActMap`: the stops open now its controls, each fight ahead marked with what it
 * pays), and the forge's list on its shelves at its right.
 */
function Run(props: Props) {
  const o = pageObs(props.model);
  const { tiles, rest } = runParts(props.model), walk = useWalk(props.model.walk), rock = deskRock(props.model, props.box.size);
  if (o === null) return <Page {...props} region="run">{null}</Page>;
  const box = mapBox(props.box);
  return (
    <Page {...props} region="run" body={{ padding: 0 }} her={{ place: { act: o.inner.run.act, top: 85 } }}>
      {rock !== null && <HillPicture {...rock} walk={walk} />}
      {rock !== null && <RunHead o={o.inner} x={box.x + box.w / 2} to={box.x + box.w} rock={rock} />}
      {rock !== null && <ActMap rock={rock} hero={o.inner.words?.hero ?? "Wren"} atBoss={o.atBoss} atNext={o.atNext} walk={props.model.walk ?? null} />}
      <div style={{ position: "absolute", right: props.box.size.w - besideHer(props.box).to, top: PAD, padding: RUN_SLAB, ...NO_SLAB }}>
        <Forge tiles={tiles} raised={props.model.raised} o={o} lay={runForge(props.box).lay} pane="left" />
      </div>
      {rest.length > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: PAD }}>
          <Leftover legal={rest} />
        </div>
      )}
      {o.king !== undefined && <KingSign comes={o.king} size={props.box.size} />}
      <MapOpens />
    </Page>
  );
}

/** How high the plank with the place's name is. */
const PLANK_H = 38;

/**
 * The place's name on a plank over the map (plank.tsx), what the digging is for its tooltip (T7 r9 p1 fixer, 2026-12-11,
 * looker-first-timer F7, put the line on the page it is done). G2 (2026-12-12, L60): the line stood at rest under the
 * name, seven of the run page's 31 words where its budget is 24, saying what the map under it shows. A night just
 * slept is said on the rest's own page (bunk.tsx). It stands over the middle of the map,
 * `x`, and in a window too narrow for that further left, so it ends where the map does, `to`, before the forge.
 */
export function RunHead(props: { readonly o: Observation; readonly x: number; readonly to: number; readonly rock: Rock }) {
  const { rock } = props, cell = useHillCell(rock.room.h, rock.form);
  const place = PLACE_NAMES[placeOfAct(props.o.run.act)];
  const tip = useTip({ title: place, line: RUN_LINE }, { focusable: false });
  return (
    <div style={{ position: "absolute", top: PAD / 2, left: 0, width: props.to, display: "flex", pointerEvents: "none" }}>
      <span style={{ flex: `1 1 ${Math.max(0, 2 * props.x - props.to)}px` }} />
      <div {...tip} data-run-line={RUN_LINE} style={{ flex: "none", pointerEvents: "auto" }}>
        <Plank act={rock.act} high={PLANK_H} top={PAD / 2} ground={rock.places.top} cell={cell} style={{ gap: 10, padding: `0 ${RUN_SLAB * 1.5 + 2}px` }}>
          <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-lg)", lineHeight: 1.2 }}>
            {place}
          </h2>
          <DarkHere o={props.o} px={24} />
        </Plank>
      </div>
      <span style={{ flex: "1 1 0px" }} />
    </div>
  );
}

/**
 * The dark's sign beside the act's name on its map, and in its tooltip what the dark does in this act. 2026-12-23, a fresh
 * player: "Light changes its meaning between the acts without a word." As asked the same evening: one sign and no sentence.
 */
export function DarkHere(props: { readonly o: Observation; readonly px: number }) {
  const { o, px } = props;
  const place = placeOfAct(o.run.act);
  const line = darkLine(place, courseTuning(playedGame(o)).ravenous);
  const tip = useTip({ title: "The dark", line }, { focusable: false });
  return (
    <span {...tip} data-dark-here={place} role="img" aria-label={`The dark. ${line}`} style={{ display: "inline-flex", flex: "none", padding: 6, margin: -6 }}>
      <Glyph name="dark" size={px} />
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

/** How large a keepsake offered is drawn, in its window. */
const KEEPSAKE = 150;
/**
 * A keepsake offered, as the cards beside which it is offered are: a slab of paper, its name over its picture and what it does
 * under that, the whole of it the button that takes it (2026-12-23, off the film of a run: three flat boxes in the buttons'
 * yellow stood in the rock).
 */
function OfferedKeepsake(props: { readonly relic: string; readonly name: string; readonly text: string; readonly k: ActionKey | null }) {
  const tip = useTip(takeWords(props), { page: `r:${props.relic}` });
  return (
    <div data-offer={keepsakeArt(props.relic)} {...OTHERS_CLEAR} style={{ display: "flex", width: "100%", minHeight: "100%" }}>
      <ActionButton actionKey={props.k} tip={tip} moveOn="relic" style={{ ...CARD_BUTTON, position: "relative", flex: 1, minWidth: 0, display: "flex", flexDirection: "column", boxSizing: "border-box", gap: 8, padding: "8px 0 12px", whiteSpace: "normal", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke) solid var(--line)", borderRadius: "var(--radius-card)", boxShadow: "none", opacity: 1 }}>
        <span className="display" style={{ padding: "0 14px", fontSize: "var(--fs-lg)", lineHeight: 1.1 }}>{props.name}</span>
        <span aria-hidden="true" style={{ alignSelf: "stretch", display: "grid", placeItems: "center", flex: "none", margin: "0 8px", height: KEEPSAKE, background: "var(--board)" }}>
          <Art artKey={keepsakeArt(props.relic)} w={KEEPSAKE - 8} h={KEEPSAKE - 8} fit="contain" style={{ width: KEEPSAKE - 8, height: KEEPSAKE - 8 }} />
        </span>
        <span data-words="rules" style={{ padding: "0 14px", fontSize: "var(--fs-md)", lineHeight: 1.3 }}>
          <Named text={props.text} />
        </span>
        <WorksWith thing={props} />
      </ActionButton>
    </div>
  );
}

/** How tall a keepsake offered `w` wide needs to be: its picture, its name at 13 px a letter and its words at 9, all of them larger by `more` where the player has them so. */
const offerTall = ({ name, text }: { readonly name: string; readonly text: string }, w: number, more: number): number => 186 + (1 + more) * (24 * Math.ceil((name.length * 13 * (1 + more)) / (w - 32)) + 20 * Math.ceil((text.length * 9 * (1 + more)) / (w - 32)));

/** Where the parts of a won fight's end stand on a desk (slabs.tsx `wonPlaces`). `digs`: whether there is a face to dig on in; `more`: how much larger the player has the words (theme/text.ts `TEXT_MORE`). */
export function placesWon(size: Size, fell: Fell | null, { cards, relics }: Pick<ReturnType<typeof rewardParts>, "cards" | "relics">, digs: boolean, more: number): WonPlaces {
  const pairs = cards.some((c) => c.partner !== null), pair = deskPair(size.w, more).size, wide = relics.length > 0 ? offerWidth(relics.length) : pairs ? pair.w : OFFERED.most;
  // Every keepsake's slab is as tall as the wordiest needs.
  return wonPlaces(size, fell, { n: cards.length || relics.length, ...(pairs || cards.length === 0 ? {} : { takes: cards.map((c) => widthOf(c.face.card)) }), least: relics.length > 0 ? { w: 240, h: RELIC_H * (240 / wide) } : pairs ? pair : OFFERED.least, most: wide, dig: digs, tall: (cw) => Math.max(0, ...relics.map((r) => offerTall(r, cw, more))) });
}

/**
 * The end of a won fight on a desk: a place, with no page over it (slabs.tsx; 2026-12-23, asked for). Every control and
 * every mark of the page it was is here, each where the thing it does is.
 */
function WonReward(props: Props & { readonly o: DelveObs }) {
  const { model: m, o } = props, { size } = props.box, { w, h } = size, room = overBelt(size, "desk");
  const { cards, relics, skip, leave, dig, tiles, rest } = rewardParts(m);
  const skips = skipWords(o, relics.length), skipTip = useTip(skips.card), leaveTip = useTip(skips.relics);
  const more = TEXT_MORE[m.shell.settings.text], pairBox = deskPair(w, more), pairs = cards.some((c) => c.partner !== null), fell = fellOn(m);
  const places = useMemo(() => placesWon({ w, h }, fell, { cards, relics }, o.face !== undefined, more), [more, w, h, fell?.enemy, fell?.i, fell?.of, cards.length, relics.map((r) => r.relic).join(), pairs, o.face === undefined]);
  const raising = raisingIn(m), pace = usePace(), strikes = useMemo(() => (raising === null || pace === 0 ? null : { of: raising, lead: BLOW * pace }), [raising, pace]);
  useStone(true);
  useWayOut(wonWay(places, room));
  const next = o.next ?? null, healed = m.healed ?? 0, gained = m.gained ?? null, ore = oreWon(gained, o.paid ?? null), way = skip ?? leave;
  // Her pack's tiles lie on the ledge only while there is ore for one, and while one just raised is seen there.
  const { to } = besideHer(props.box), { pit } = places, clear = (pit === null ? places.lies.y : pit.y + pit.h) + 8;
  const lies = forgeLists(tiles, m.raised) ? onLedge(o, tiles, m.raised, to - 16, 1 + more, room.h - clear - 16) : null;
  // More rows than the ledge holds stand up over it, and it with them; what a raise adds scrolls rather than move a tile.
  const ledge = lies === null ? places.ledge : Math.max(clear, Math.min(places.ledge, room.h - lies.h - 16));
  const marks = { x: pit === null ? Math.max(places.from * places.unit, places.plate.x + places.plate.w + 24) : pit.x + pit.w + 24, y: pit?.y ?? places.plate.y };
  return (
    <Page {...props} region="reward" body={{ isolation: "isolate", display: "block", padding: 0 }} her={null}>
      <WonPlace model={m} size={room} places={ledge === places.ledge ? places : { ...places, ledge }} face={o.face} strikes={strikes} offers={cards.length > 0 ? "cards" : relics.length > 0 ? "relics" : ""} />
      <RoomOpens stays />
      <Taken model={m} />
      <HerPlate r={places.plate} hp={o.inner.run.hp} most={o.inner.run.maxHp} healed={healed} gives={inParting(m)}>
        {(healed > 0 || (gained?.gold ?? 0) > 0 || ore.length > 0) && (
          <span className="row" style={{ gap: "2px 12px", flexWrap: "wrap" }}>
            {healed > 0 && <Gain glyph="health" n={healed} size={20} font="var(--fs-lg)" says={{ title: "Health", line: healedWords(healed, o.inner.run.maxHp, o.heals) }} attrs={{ "data-healed": String(healed) }} />}
            {gained !== null && gained.gold > 0 && <Gain glyph="gold" n={gained.gold} size={20} font="var(--fs-lg)" says={{ title: "Gold", line: wonGoldWords(gained.gold) }} attrs={{ "data-won-gold": String(gained.gold) }} />}
            {oreGains(ore, "var(--fs-lg)")}
          </span>
        )}
      </HerPlate>
      <div data-tip-clear="" className="col" style={{ position: "absolute", left: marks.x, top: marks.y, right: w - to, alignItems: "flex-start", gap: 8, pointerEvents: "none" }}>
        {o.face === undefined && o.atBoss !== undefined && (
          <span style={{ ...ON_PLATE, pointerEvents: "auto" }}>
            <WaitsAhead at={o.atBoss} h={WAITS_H} px={16} />
          </span>
        )}
        {o.atNext !== undefined && (
          <span style={{ ...ON_PLATE, pointerEvents: "auto" }}>
            <WaitMarks who={o.atNext.who} h={WAITS_H} px={16} />
          </span>
        )}
        {o.kit !== undefined && (
          <span style={{ ...ON_PLATE, pointerEvents: "auto" }}>
            <KitTaken flag={o.kit} o={o} />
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
          <Together faces={cards.map((c, i) => wareFace(faceOf(c.face, c.uid, o.inner).face, offeredAt(places.offers[i]!)))}>
          {cards.map(({ partner, ...c }, i) => {
            const r = places.offers[i]!;
            return (
              <Slab key={c.uid} r={r}>
                {partner === null ? <SmallCard layout={offeredAt(r)} size={r}><OfferedCard face={c.face} uid={c.uid} k={c.key} o={o.inner} size={offeredAt(r)} attrs={OTHERS_CLEAR} /></SmallCard> : <OfferedPair pair={{ ...c, partner }} o={o.inner} box={pairBox} reads={pairsRead(pairBox, pairFaces(cards, o.inner), 1 + more, false)} />}
              </Slab>
            );
          })}
          </Together>
        </div>
      )}
      {relics.length > 0 && (
        <div data-region="options" style={{ position: "absolute", left: 0, top: 0 }}>
          {relics.map((r, i) => (
            <Slab key={r.relic} r={places.offers[i]!}>
              <OfferedKeepsake relic={r.relic} name={r.name} text={r.text} k={r.key} />
            </Slab>
          ))}
        </div>
      )}
      {next !== null && (
        <span style={{ ...ON_PLATE, position: "absolute", right: w - to, top: Math.max(8, places.way.y - 48), maxWidth: to - 24 - ((places.offers.at(-1)?.x ?? 0) + (places.offers.at(-1)?.w ?? 0)) }}>
          <NextFight next={next} />
        </span>
      )}
      {way !== null && <WayOn r={places.way} k={way} tip={skip !== null ? skipTip : leaveTip} face={o.face} took={m.took} />}
      {lies !== null && <Forge tiles={tiles} raised={m.raised} bare o={o} lay={{ ...lies, maxH: room.h - ledge - 16 }} pane={{ upTo: (places.offers[0]?.x ?? w) - 2 * PAD }} at={{ top: ledge + 8, mid: Math.min(w / 2, to - (lies.cols * (lies.w + 8)) / 2) }} stone={wonStone(places)} />}
    </Page>
  );
}

/** How wide the row of what the first morning offers stands, its gaps with it, and whether it stands beside her as large as it is; a window too narrow for that has her plate over it. */
function openingRow({ cards, relics }: Pick<ReturnType<typeof rewardParts>, "cards" | "relics">, box: Props["box"]): { readonly offered: number; readonly beside: boolean } {
  const { w, h } = box.size, { from, to } = besideHer(box);
  const offered = Math.max(cards.length, relics.length) * ((cards.some((c) => c.partner !== null) ? deskPair(w).size.w : cards.length > 0 ? firstOffer(h).w : offerWidth(relics.length)) + 18);
  return { offered, beside: to - from >= offered - 18 };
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
  const more = TEXT_MORE[props.model.shell.settings.text], pairBox = deskPair(w, more), first = firstOffer(h);
  const { from, to } = besideHer(props.box), { offered, beside } = openingRow({ cards, relics }, props.box), sides = { from: beside ? from : PAD, to };
  const cardsH = cards.length === 0 ? 0 : cards.some((c) => c.partner !== null) ? pairBox.size.h : first.h;
  const next = o.next ?? null;
  // Before the first fight, with nothing to raise, the forge says nothing.
  const forged = forge.length > 0;
  // What the forge's rows may take: the page over the belt, less the heading, the cards or the relics, the skip, the
  // forge's mark and the gaps.
  const over = [WON_H, ...(next === null ? [] : [NEXT_H]), ...(cards.length > 0 ? [28, cardsH] : []), ...(relics.length > 0 ? [RELIC_H] : []), ...(skip !== null || leave !== null ? [SKIP_H] : []), ...(rest.length > 0 ? [40] : [])].reduce((a, x) => a + x + 16, 0);
  const maxH = h - BELT.desk - PAD - FORGE_HEAD - (PAD + over), lay = { ...onLedge(o, tiles, props.model.raised, sides.to - sides.from, 1 + more, maxH), maxH };
  return (
    <Page {...props} region="reward" body={{ isolation: "isolate", paddingTop: PAD, paddingLeft: sides.from, paddingRight: w - sides.to, justifyContent: "flex-start" }} her={beside ? { figure: ON_HER_WAY } : inCorner(hersIn(props.box), PAD)}>
      {/* The first page keeps to the top, over the sky, so the print in the ground is seen under it. */}
      <Garden />
      <FirstNightfall model={props.model} box={props.box} sits={beside} />
      <Taken model={props.model} />
      {/* On a slab: the morning sky behind them is too light to read them on. */}
      <div data-over-offers="" className="col" style={{ ...ON_SLAB, alignItems: "center", gap: 8, padding: "10px 28px 14px" }}>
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
          <Together faces={cards.map((c) => wareFace(faceOf(c.face, c.uid, o.inner).face, offeredAt(first)))}>
          {cards.map(({ partner, ...c }) =>
            partner === null ? <SmallCard key={c.uid} layout={offeredAt(first)} size={first}><OfferedCard face={c.face} uid={c.uid} k={c.key} o={o.inner} size={offeredAt(first)} attrs={OTHERS_CLEAR} /></SmallCard> : <OfferedPair key={c.uid} pair={{ ...c, partner }} o={o.inner} box={pairBox} reads={pairsRead(pairBox, pairFaces(cards, o.inner), 1 + more, false)} />,
          )}
          </Together>
        </div>
      )}
      {/* A relic offered (a boss's, or a harder fight's once one pays it): its picture, name and what it does, the button that takes it, as the client template draws it. */}
      {relics.length > 0 && (
        <div data-region="options" className="row" style={{ gap: 18, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap" }}>
          {/* A4 r2 (2026-12-18; LN449): "Work" keeps one meaning, the turn's act, so a keepsake is kept, not "works". */}
          {relics.map((r) => (
            <div key={r.relic} style={{ flex: `0 1 ${offerWidth(relics.length)}px`, minWidth: 0, display: "flex" }}>
              <OfferedKeepsake relic={r.relic} name={r.name} text={r.text} k={r.key} />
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
      {forged && <Forge tiles={tiles} raised={props.model.raised} onPlate o={o} lay={lay} pane={{ upTo: (w - offered) / 2 }} />}
      <Leftover legal={rest} />
    </Page>
  );
}

/**
 * One of the King's keepers' things, on the reward of the fight that gave it (A4 r3, 2026-12-19; LN470, LN481): its
 * picture from the keepsakes' voxel models, its name, and what it does in his fight. It is Wren's now: never a control.
 * Its two lines are story and rules words (shell Offer.tsx's way), so the reward's words at rest stay its own.
 */
function KitTaken(props: { readonly flag: string; readonly o: DelveObs }) {
  const name = KIT_FLAGS.find((f) => f.id === props.flag)?.name ?? props.flag;
  return (
    <div data-kit-taken={props.flag} className="row" style={{ gap: 14, alignItems: "center", justifyContent: "center", height: KIT_TAKEN_H }}>
      <span role="img" aria-label={name} style={{ display: "inline-flex", flex: "none", width: KIT_TAKEN_H, height: KIT_TAKEN_H }}>
        <Art artKey={keepsakeArt(props.flag)} w={KIT_TAKEN_H} h={KIT_TAKEN_H} fit="contain" />
      </span>
      <span className="col" style={{ gap: 2, alignItems: "flex-start" }}>
        <span data-words="story" className="display" style={{ fontSize: "var(--fs-lg)" }}>{`You took ${name.replace(/^The /, "the ")}.`}</span>
        <span data-words="rules">
          <Words text={kitDoes(props.flag, props.o)} />
        </span>
      </span>
    </div>
  );
}

export const ENDING = { won: "Your house is still standing.", lost: "The King’s miners got through." } as const;

/**
 * The ending's one press to the next run, won or lost (ui/Again.tsx says the difficulty after it, 2026-12-22). Until 2026-12-27
 * it said "Defend the house again", as what was asked of the climb (climb.tsx) names it: she had been far below, and no fight
 * has the house in it.
 */
export const AGAIN_WORDS = "Dig down again";
/** The same of a run that set out at a boss (boss-start.ts), however it ended. */
const bossAgain = (whom: "him" | "it") => `Fight ${whom} again`;

/**
 * The fight Wren fell in, by the pack's record of the run's last fight (engine.tsx `fellIn`): its name, and the kind of
 * the map's stop she fell at for its glyph; null when the run was not lost in a fight. Regression (G2 r1 p1,
 * looker-first-timer F1): read off the map's stop, an act's boss (its map's last stop, which has no name) was never named.
 */
function tookWren(o: DelveObs): NonNullable<DelveObs["fell"]> | null {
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

/**
 * Where a moment of a run stood, for UNDO to say where it leads and for the way back's lines (2026-12-24, as asked: every
 * line in the game's own words): a turn of a fight, an event by its name, the trader, a night's rest. Her map, where she may
 * raise a card before she goes on, has no line of its own.
 */
export const stood: NonNullable<GameClient<Shape>["stood"]> = (o) => {
  const { screen } = o.inner;
  if (screen.view === "reward" && screen.opening === true) return { stop: "the start", before: "you chose your first cards" };
  if (screen.view === "board" && o.event === undefined && !atBunk(o)) return { stop: "the map", chart: true };
  const at = stoodAt<GameShape>({ stopGlyphs: mapGlyphs }, o.inner);
  return at === null || o.event === undefined || "turn" in at ? at : { ...at, stop: o.event.name };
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
  // One that set out at a boss (boss-start.ts) goes on to the same again, or to the page with its packs: never to a new run.
  const setOut = startOf(o);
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

/** Blocks of one place in the row, which is as wide as the widest of them. */
const ON_ONE = { gridArea: "1 / 1" } as const;

/** Where its lines stand: over the middle of the ways on, on the rock. */
const WHY_BOX = {
  desk: { left: "50%", bottom: "calc(100% + 16px)", width: 620, transform: "translateX(-50%)" },
  phone: { left: "50%", bottom: "calc(100% + 6px)", width: "min(100%, 560px)", transform: "translateX(-50%)", fontSize: 14 },
} as const;

/**
 * "Why did I lose?", in the plain stone of the other quiet ways (`quiet`; 2026-12-24): one yellow block on a page, and it is
 * the next run's. Pressed, it stays in its place as closed rock, under its lines, so none of the ways on moves under the
 * pointer.
 */
function WhyBlock(props: { readonly phone: boolean; readonly quiet: CSSProperties }) {
  if (useLostFight() === null) return null;
  const size: CSSProperties = { ...props.quiet, ...ON_ONE };
  return (
    <span style={{ display: "grid" }}>
      {/* Once asked it lies in the same place as grey tin, as every press that cannot be pressed. */}
      <button type="button" disabled aria-hidden="true" tabIndex={-1} style={{ ...size, background: undefined, color: undefined, border: undefined }}>
        {ASKS}
      </button>
      <WhyLost style={{ ...size, position: "relative" }} box={{ ...ON_SLAB, position: "absolute", zIndex: 4, ...WHY_BOX[props.phone ? "phone" : "desk"] }} />
    </span>
  );
}

/** The words of the block that keeps a run, before its press and after (as asked, 2026-12-24), and the shell's in its place where this browser has no room for one more. */
const KEEPS = { keep: "KEEP THIS RUN", open: "OPEN THIS RUN" } as const, KEEPS_FILE = "SAVE AS A FILE";

/**
 * "Keep this run", on a lost run's end and on a won one's. The owner, 2026-12-24: "we should store run histories locally but
 * only on demand". Nothing of a run stays but its mark unless this is pressed; then the same block, in the same place, opens
 * the run's page. It is quiet stone, as every way beside the next run's. `no`: where the two lines stand that say this
 * browser has no room for it, whose block for the file takes this one's place.
 */
function KeepBlock(props: { readonly quiet: CSSProperties; readonly no: string }) {
  if (useStore().endedRun() === null) return null;
  const size: CSSProperties = { ...props.quiet, ...ON_ONE };
  return (
    <span style={{ display: "grid" }}>
      <style>{`[data-region="keep-refused"] > p { position: absolute; z-index: 3; box-sizing: border-box; max-width: none !important; padding: 1px 10px; background: ${RUN.shut[2]}; color: var(--paper); text-align: center; line-height: 1.25; ${props.no} }`}</style>
      {[KEEPS.keep, KEEPS.open, KEEPS_FILE].map((words) => (
        <button key={words} type="button" disabled aria-hidden="true" tabIndex={-1} style={{ ...size, visibility: "hidden" }}>
          {words}
        </button>
      ))}
      <KeepRun labels={KEEPS} style={size} box={{ display: "contents" }} />
    </span>
  );
}

/** The letters of the ways on, in px, and smaller where a window is too narrow for a row of them. */
const WAYS_PX = { desk: [20, 18, 16, 14, 12], phone: [14, 13, 12, 11, 10], dealt: [12, 11, 10] } as const;
/** The two lines that say there is no room for a run stand over the ways on, which go down for them; on a phone where the page's words did, which come back with the run kept: in the sky, or on one line at the slab's top. */
const NO_ROOM = { over: "left: 0; right: 0; bottom: calc(100% + 3px); width: fit-content; margin: 0 auto !important;", slab: "left: 0; right: 0; top: 6px; width: fit-content; margin: 0 auto !important;" } as const;
const NO_ROOM_CSS = {
  desk: `[data-ending]:not([data-low], [data-ending="credits"]) [data-region="ways"]:has([data-region="keep-refused"]) { top: 11px; }`,
  phone: `[data-ending]:has([data-region="keep-refused"]) [data-region="ending-words"], [data-ending="credits"]:has([data-region="keep-refused"]) > [data-region="credits-words"] { visibility: hidden; }`,
} as const;

/**
 * The run's end: won or lost, and the way back to the title, with a tooltip as every control of the game's has (T7 r9
 * fixer, 2026-12-11, the verifier's finding 2: it was the one control of delve's pages with none).
 *
 * 2026-12-23, the coordinator: the page is the dig of the run, drawn (lastdig.tsx), after a loss as much as after a win,
 * where a flat panel over a wood said "1, 3, 7". Its words stand in the sky and its ways on along the foot, never over a
 * hollow, and none of them waits for the picture. Its last line is the owner's (2026-12-13, through Codex): "Your house is
 * still standing." or "The King's miners got through.", with no pictures played before it. Each page starts the next run
 * in one press (AGAIN_WORDS); the credits and the title, where the other difficulty is, stand quieter beside it.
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
  // The lines of "Why did I lose?" stand where the one wager lies after a loss: it is not seen while they are, and keeps its place.
  const why = useLostFight()?.answer, asked = why !== undefined && (why.thinking !== null || why.told !== null || why.failed);
  const { lit, send } = useLights(props.send);
  // The way on after a loss says its wager's whole name, in smaller letters where a phone's row would be too narrow for it.
  const dealing = offer || store.deal() !== null, row = useRowFits(!phone ? WAYS_PX.desk : dealing ? WAYS_PX.dealt : WAYS_PX.phone);
  if (o === null) return <Page {...props} region="ending">{null}</Page>;
  const letters: CSSProperties = { ...ROW_LETTERS, ...(phone ? { padding: `0 ${dealing || size.w < 720 ? 9 : 14}px`, letterSpacing: 0, lineHeight: 1.15 } : {}) };
  const quiet: CSSProperties = { ...QUIET_STONE, ...letters };
  // The answer to "Why did I lose?" comes over the lines that say there is no room.
  const ways = (credits: boolean, no: string, position: "relative" | "static" = "relative") => (
    <div ref={row.ref} data-region="ways" className="row" style={{ ...row.style, position, width: "100%", minWidth: 0, gap: phone ? 8 : 14, alignItems: "center", justifyContent: "center", flexWrap: "nowrap" }}>
      <style>{NO_ROOM_CSS[form]}</style>
      {setOut !== null ? (
        <TipButton words={{ title: bossAgain(setOut.boss.whom), line: `Before ${setOut.boss.before} once more, with the same pack.` }} data-control="again" data-move-on="new-run" style={letters} onClick={() => props.send({ kind: "start", name: setOut.name })}>
          {bossAgain(setOut.boss.whom)}
        </TipButton>
      ) : (
        <>
          <AgainButton label={AGAIN_WORDS} difficulty={o.inner.run.difficulty} send={won ? props.send : send} noDeal={offer} style={letters} />
          {!won && <WhyBlock phone={phone} quiet={quiet} />}
          <KeepBlock quiet={quiet} no={asked ? "visibility: hidden;" : no} />
          <OtherButton difficulty={o.inner.run.difficulty} style={quiet} />
        </>
      )}
      {credits && (
        <button type="button" {...creditsTip} data-control={CONTROL.credits} data-move-on="credits" style={quiet} onClick={() => props.send({ kind: "local", msg: { t: "credits" } })}>
          Credits
        </button>
      )}
      <button type="button" {...tip} data-control={CONTROL.toTitle} data-move-on="title" style={quiet} onClick={() => props.send({ kind: "title" })}>
        {setOut !== null && bossAsked() !== null ? "Other packs" : "Back to the title"}
      </button>
    </div>
  );
  const heading = (words: string, style: CSSProperties = {}) => (
    <h1 className="display" style={{ margin: 0, fontSize: phone ? 26 : "var(--fs-title)", textAlign: "center", ...style }}>
      {words}
    </h1>
  );
  const slab: CSSProperties = { ...ON_SLAB, padding: phone ? 10 : "24px 32px", display: "flex", flexDirection: "column", alignItems: "center", gap: phone ? 8 : 24, maxWidth: "min(100%, 1040px)", boxSizing: "border-box", position: "relative" };
  // A phone's stones and its gauge reach further into the page than the slab ends before them.
  const onSlab: CSSProperties = { alignSelf: "stretch", ...(phone ? { marginRight: STONE.phone.w - WALL.phone } : {}) };
  // The run is over, so nobody's health stands on its last pages.
  if (won && m.credits === true)
    return (
      <Page {...props} region="ending" her={null}>
        <Backdrop artKey={HOUSE_ART} box={props.box} />
        {/* At the foot, its words on one line: over the middle of the page it lay on the house itself (2026-12-28, a player by finger). */}
        <div data-ending="credits" style={{ ...slab, marginTop: "auto" }}>
          <div data-region="credits-words" className="row" style={{ gap: phone ? 20 : 36, alignItems: "baseline", justifyContent: "center" }}>
            {heading(store.game.words.title)}
            {CREDITS.map((line) => (
              <p key={line} className="display" style={{ margin: 0, fontSize: "var(--fs-lg)", textAlign: "center", whiteSpace: "nowrap" }}>
                {line}
              </p>
            ))}
          </div>
          {phone ? <div style={onSlab}>{ways(false, NO_ROOM.slab, "static")}</div> : ways(false, NO_ROOM.over)}
        </div>
      </Page>
    );
  // How it ended stands on one line, beside what the sky has to its right.
  const from = measure === null ? size.w * 0.1 : clearOf(measure), gap = phone ? 16 : 44, dealt = won && !(offer && phone) && store.deal() !== null;
  // Regression (a phone's pages looked through, 2026-12-24): a wager's name beside them left these words 6 px at 667 by 331.
  // On a phone its mark stands alone, as in the run's bar: a held finger says its name, and so does the way on.
  const ended = won ? ENDING.won : ENDING.lost, beside = ((o.dig?.best ?? null) === null ? 0 : gap + (phone ? 90 : 120)) + (dealt ? gap + (phone ? 44 : 320) : 0);
  const large = Math.min(phone ? (laid ? 19 : 26) : laid ? 36 : 56, oneLine(ended, size.w * 0.92 - from - beside));
  // What the run did to his wins in a row, under how it ended (the owner, 2026-12-22: "I want to try streaking on these runs."),
  // and on a desk his last runs beside it.
  // On a phone's slab with the wagers they stand on one line, or the ways on went down under her belt with the words at their largest.
  const words = (
    <div data-region="ending-words" className="row" style={{ gap, alignItems: "center", justifyContent: "center", flexWrap: "nowrap" }}>
      <div className="col" style={{ alignItems: "center", gap: phone ? 2 : 8, ...(phone && offer && (dug === null || room === null || measure === null) ? { flexDirection: "row", gap: 14 } : {}) }}>
        {heading(ended, { fontSize: large, whiteSpace: "nowrap", ...(phone ? { lineHeight: 1.2 } : {}) })}
        <div className="row" style={{ gap: 20, alignItems: "center", justifyContent: "center" }}>
          <EndLine style={{ fontSize: phone ? "var(--fs-sm)" : "var(--fs-lg)", textAlign: "center" }} />
          {!phone && <LastRuns />}
        </div>
      </div>
      <BestWork o={o} size={phone ? 30 : 44} named={!phone || !laid} />
      {dealt && (phone ? <DealInBar deal={store.deal()!} /> : <RunDeal />)}
    </div>
  );
  // The King's next wagers, after a win on Hard.
  const deals = (style: CSSProperties) =>
    offer ? (
      <DealOffer send={props.send} none={false} style={{ ...style, minHeight: DEALS_H[form] }} />
    ) : fresh !== null ? (
      <div className="row" style={{ ...style, justifyContent: "center", alignItems: "stretch", pointerEvents: "none", ...(asked ? { visibility: "hidden" } : {}) }}>
        <style>{SET_DOWN}</style>
        <OneDeal deal={fresh} send={props.send} style={{ flex: "none", width: phone ? 280 : 300, minHeight: DEALS_H[form], pointerEvents: "auto", animation: "delve-set-down 300ms steps(6) 450ms backwards" }} />
      </div>
    ) : null;
  // The credits are the title page's too: a phone's one row of ways under the wagers leaves them there.
  const credits = won && !(offer && phone);
  const ending = { "data-ending": won ? "won" : "lost" } as const;
  if (dug === null || room === null || measure === null)
    return (
      <Page {...props} region="ending" her={null}>
        <Backdrop artKey={HOUSE_ART} box={props.box} />
        <div {...ending} data-low="" style={slab}>
          {words}
          {/* The way on without a wager comes first to the keys, and stands under them to the eye. */}
          <div style={{ order: 1, ...onSlab }}>{phone && (won || fresh !== null) ? ways(credits, NO_ROOM.slab, "static") : ways(credits, NO_ROOM.over)}</div>
          {deals({ alignSelf: "stretch" })}
        </div>
      </Page>
    );
  const rock = WAYS_H[form] - (phone ? 4 : 8), sky = room.sky * (phone ? (laid ? 0.92 : 0.8) : 0.78);
  const inSky = `left: ${Math.round(from - 8)}px; width: ${Math.round(size.w * 0.92 - from)}px; top: calc(50% - ${Math.round(overBelt(size, form).h - LIP[form] - rock / 2 - sky / 2)}px); transform: translateY(-50%);`;
  return (
    <Page {...props} region="ending" body={{ padding: 0, gap: 0 }} her={null}>
      <div {...ending} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <Climbs climb={climb} measure={measure}>
          <DigPicture dug={dug} {...measure} />
          {lit && <LitHouse measure={measure} />}
          {won && <LampHome measure={measure} />}
          <div style={{ position: "absolute", left: from, right: "8%", top: 0, height: sky, display: "flex", alignItems: "center", justifyContent: "center", color: won ? "var(--ink)" : "var(--paper)" }}>{words}</div>
          <DigSpots o={o} {...measure} form={form} />
        </Climbs>
        <div style={{ position: "absolute", left: 8, right: phone ? STONE.phone.w : 8 + WALL.desk, bottom: LIP[form], height: rock, display: "flex", alignItems: "center", justifyContent: "center" }}>{ways(credits, phone ? inSky : NO_ROOM.over)}</div>
        {/* A phone's corner stones reach down beside them. Regression (2026-12-24): the third wager ended 10 px under the settings' stone. */}
        {deals({ position: "absolute", left: "4%", right: phone ? STONE.phone.w + 8 : "4%", bottom: LIP[form] + rock, minHeight: DEALS_H[form] })}
      </div>
    </Page>
  );
}

// ---- a rest, the trader, and what the run plays over a page ------------------------------------------------------

/** A card drawn small: one of a night's list, or one taken out of the deck. */
export const SMALL = { w: 112, h: 157 } as const;

/**
 * The size a small card is laid out at before it is drawn at its own: a hand card's at its widest (table.tsx
 * `HAND_WIDEST`), as the fight lays out every card it draws, so a face's marks and its picture fit as they do in the
 * hand (G2 r2, LN191, with Names on: laid out at 96 px, Temper's and Ring Wall's names took three and four lines,
 * and a face whose words stood at the edge of the shell's last two picture steps never came to rest, which blanks the
 * page). Regression (a fresh player's pack at the trader's, 2026-12-22): with Names off it was `SMALL`, where one card in
 * eight gave some of its picture to its words and Landslide gave it all.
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
 * A card the trader sells for gold: a press takes it up (`up`), and its price under it is then the button that buys it
 * (`PriceOrBuy`). What buying it does is drawn as a claim the gate holds to the engine's step (page.ts `Says`, B5.29-page-says): the price costs that much gold.
 *
 * It is drawn as what it is now (`stock`). Bought on this visit, its place stands empty (`EmptyPlace`), with no price
 * under it; past the gold's reach, its face is dimmed (its price reads as any other's), and its tooltip says the gold it
 * costs and the gold there is. Regression (G2 r2, looker-rules 1, looker-first-timer F7: a card bought stood in her row at
 * its price, faded as a card the gold did not reach was, and only its hover said "Sold."; looker-screen 10: a card the
 * gold did not reach was drawn at full ink and its tooltip said "Buy it for 75 gold."). `size`: drawn at that size, laid
 * out at a card's (her shelves, which the window's width sets).
 */
export function CardForGold(props: { readonly face: CardFaceView; readonly uid: number; readonly k: ActionKey | null; readonly o: Observation; readonly price: number; readonly zone: string; readonly line: string; readonly size: Size; readonly stock: Stock; readonly up: boolean }) {
  const { size, stock, up } = props;
  const f = faceOf(props.face, props.uid, props.o);
  const tip = useListed({ title: f.said.title, line: `${props.line} ${saidOnOffer(f).line}`, ...whyMore(stock === "short", props.line, `Buy ${f.said.title}`) });
  const phone = useForm() === "phone";
  // A phone's trader lays her cards out at the room's read face (phone/views.tsx), its words at their own sizes; the
  // desk's shelves draw a card's layout at their size.
  const layout = phone ? size : laidAs(size, CARD);
  const on = props.k === null ? null : [props.k as string];
  const costs = on === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.price, on });
  return (
    <span className="col" data-ware={props.face.card} data-stock={stock === "open" ? undefined : stock} {...whyNot(stock === "short" && props.o !== null ? shortOf(props.price, props.o.run.gold) : null)} style={{ alignItems: "center", gap: 4 }}>
      <Peekable change={stock === "sold" ? undefined : { adds: [props.face.card] }} card={props.face} uid={props.uid} o={props.o} w={size.w} h={size.h} face={layout}>
        <ActionButton goods actionKey={props.k} tip={tip} label={stock === "sold" ? f.said.title : undefined} style={bare}>
          {stock === "sold" ? (
            <EmptyPlace {...size} />
          ) : (
            <span {...comesUp(up)} style={{ display: "block", opacity: STOCK_INK[stock], ...(up ? { borderRadius: "var(--radius-card)", ...LIGHT_OVER } : {}) }}>
              <SmallCard layout={layout} size={size}>
                <Card {...wareFace(f.face, layout)} zone={props.zone} />
              </SmallCard>
            </span>
          )}
        </ActionButton>
      </Peekable>
      <PriceOrBuy price={props.price} stock={stock} claims={costs} says={phone && stock === "short" ? { title: f.said.title, line: props.line } : null} buys={up ? props.k : null} />
    </span>
  );
}

/**
 * What the trader's page says stands on a tag of the place's shut stone, as the run page's words stand on slabs over its
 * section (ADDENDUM-15 item 1, 2026-12-20). Behind her shelves her scene's bluffs and yard stand as light as 2.2 to 1
 * against the paper ink, and words on them could not be read.
 */
export const ON_TAG: CSSProperties = { background: "var(--board)", color: "var(--paper)", padding: "1px 8px" };

/** A price tag as it hangs on a ware (2026-12-23): paper, cut to a point at its left where its string goes through. */
export const PRICE_TAG: CSSProperties = { background: "var(--paper)", color: "var(--on-paper)", padding: "1px 8px 1px 14px", lineHeight: "var(--lh-body)", clipPath: "polygon(9px 0, 100% 0, 100% 100%, 9px 100%, 0 50%)" };

/**
 * A ware's price under it, on its tag: the gold glyph and the price. A ware the gold does not reach says so by its face,
 * dimmed and no control, and its tooltip; its price reads as any other's. A ware bought keeps its price's room, so nothing
 * in her row moves (B5.13). Regression (ADDENDUM-15 item 1): a price out of reach stood in the removal's dark rose at
 * three quarters, 1.2 to 1 on the page. As asked (2026-12-23), it answers the pointer with what the ware takes (`says`), or, under a card on
 * a desk, the card does that stands large as the pointer comes to its tag; a finger's press on the tag of a ware in reach takes the ware up.
 * Regressions (players, 2026-12-28): the tag's words lay over the large card and said what stood under it; by finger they said "Buy it for 90
 * gold.", and nothing there bought it.
 */
export const WarePrice = ({ says, ...tag }: PriceTagProps & { readonly says: TipWords | null }) => (says === null ? <PriceTag {...tag} /> : <TellingPrice {...tag} says={says} />);
const TellingPrice = ({ says, ...tag }: PriceTagProps & { readonly says: TipWords }) => <PriceTag {...tag} tip={useTip(says, { focusable: false })} />;

/**
 * A ware's price where it hangs, and once the ware is taken up the button that buys it, in the tag's place. As asked,
 * 2026-12-24: "one press on the goods shows the thing large with its price and a button that says what it does ("BUY 90"); only
 * that button ... pays". `buys`: its action, while it is up.
 */
export function PriceOrBuy(props: PriceTagProps & { readonly says: TipWords | null; readonly buys: ActionKey | null }) {
  const { buys, ...tag } = props, phone = useForm() === "phone";
  return (
    <span style={{ position: "relative", display: "inline-flex", justifyContent: "center" }}>
      <span style={{ display: "inline-flex", ...(buys === null ? {} : { visibility: "hidden" }) }}><WarePrice {...tag} /></span>
      {buys !== null && (
        <ActionButton pays actionKey={buys} control="buy" tip={null} style={{ position: "absolute", left: "50%", top: "50%", translate: "-50% -50%", zIndex: 2, display: "inline-flex", alignItems: "center", gap: 6, minHeight: phone ? PHONE.tap : 40, padding: "0 12px", whiteSpace: "nowrap" }}>
          <span className="display">Buy</span>
          <Glyph name="gold" size={20} />
          <span className="display">{props.price}</span>
        </ActionButton>
      )}
    </span>
  );
}
/** The light round a ware that is no card, as the one round a card (stall.tsx `LIGHT_OVER`). */
const THING_LIT: CSSProperties = { filter: "drop-shadow(0 0 3px var(--game-lit)) drop-shadow(0 0 12px var(--game-lit))" };

type PriceTagProps = { readonly price: number; readonly stock: Stock; readonly claims: Readonly<Record<string, string>> };

/** The tag itself, for a ware it stands on, whose own words the pointer gets there (the crusher's). */
export function PriceTag(props: PriceTagProps & { readonly tip?: ReturnType<typeof useTip> | undefined }) {
  return (
    <span {...props.tip} className="display" data-price-tag="" {...props.claims} style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: "var(--fs-md)", ...PRICE_TAG, visibility: props.stock === "sold" ? "hidden" : undefined }}>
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
 * name (2026-12-23: on a paper tile it read as another card), the whole of its place pressed to take it up, its price on
 * the shelf's board as a card's is, and what it does in its tooltip, or large beside it once it is `up`. Drawn whether or not the gold reaches it: out of
 * reach, its picture dimmed (its price reads as any other's), and its tooltip says the gold it costs and the gold there is;
 * bought, its place stands empty. Regression: only a keepsake the gold reached was drawn, as a plain button with
 * the engine's name for it.
 */
export function KeepsakeWare(props: { readonly relic: KeepsakeForSale; readonly k: ActionKey | null; readonly gold: number; readonly size: Size; readonly up: boolean }) {
  const r = props.relic, { up } = props;
  const { w, h } = props.size;
  const stock: Stock = r.sold ? "sold" : props.k === null ? "short" : "open";
  const tip = useTip({ title: r.name, line: `${stockLine(stock, r.price, props.gold, "keepsake")} ${r.text}`, ...namedIn(r.text), ...whyMore(stock === "short", stockLine(stock, r.price, props.gold, "keepsake"), `Buy ${r.name}`) });
  const costs = props.k === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: r.price, on: [props.k as string] });
  const ink = wareInk(stock === "short" ? "short" : "open");
  const pic = { w, h: Math.min(w, h - 64) };
  return (
    <span className="col" data-keepsake-ware={r.relic} data-stock={stock === "open" ? undefined : stock} style={{ alignItems: "center", gap: 4 }}>
      <ActionButton goods actionKey={props.k} short={stock === "short" ? shortOf(r.price, props.gold) : null} tip={up ? null : tip} label={r.sold ? r.name : undefined} style={{ ...bare, ...ink.button }}>
        <span {...comesUp(up)} className="col" style={{ position: "relative", width: w, height: h, alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
          {r.sold ? (
            <EmptyPlace {...pic} />
          ) : (
            <>
              <span className="display" style={{ fontSize: w < 110 ? "var(--fs-sm)" : "var(--fs-md)", letterSpacing: 0, lineHeight: 1.15, textAlign: "center", position: "relative", ...ON_TAG, padding: "2px 6px" }}>
                {r.name}
                {/* At its name: its place on the shelf is taller than it, and the number stood alone in the dark over it. */}
                <WorksWith thing={r} style={{ top: -18, right: -14 }} />
              </span>
              <span aria-hidden="true" style={{ width: pic.w, height: pic.h, flex: "none", ...ink.picture, ...(up ? THING_LIT : {}) }}>
                <Art artKey={keepsakeArt(r.relic)} {...pic} fit="contain" />
              </span>
            </>
          )}
        </span>
      </ActionButton>
      <PriceOrBuy price={r.price} stock={stock} claims={costs} says={{ title: r.name, line: stockLine(stock, r.price, props.gold, "keepsake") }} buys={up ? props.k : null} />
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
  const tip = useTip(props.says ?? goneWords(cardLabel(c)), { focusable: false });
  return (
    <span {...tip} role="img" aria-label={`${cardLabel(c)} is out of your deck`} data-removed={String(c.uid)} style={{ position: "relative", display: "block", flex: "none", width: size.w, height: size.h, ...REMOVE_RING }}>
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

/**
 * An event the run stands at (A4 r3, the author of act three, 2026-12-19; LN469, LN480; event.ts): the place it is
 * (places.tsx), or the site one digs at (dig.tsx).
 */
function EventPage(props: Props) {
  const o = pageObs(props.model);
  const legal = pageLegal(props.model);
  const ev = o?.event;
  if (o === null || ev === undefined) return <Page {...props} region="event">{null}</Page>;
  if (ev.dig !== undefined)
    return (
      <Page {...props} region="event" her={{ plateOnly: true }}>
        <DigPage {...props} ev={ev} v={ev.dig} act={o.inner.run.act} />
      </Page>
    );
  const keyOf = keysOn(legal);
  const on = keyOf(GO_ON);
  const drawn = ev.chose === null ? ev.choices.map((c) => keyOf(c.payload)) : [on];
  const stop = stopOf(ev.id), rest = leftOver(legal, drawn);
  if (stop === null) throw new Error(`the event ${ev.id} has no place`);
  return (
    <Page {...props} region="event" body={{ padding: 0, isolation: "isolate" }} her={{ place: { act: o.inner.run.act, deep: overBelt(props.box.size, "desk").h - hersIn(props.box).feet.y + 6 } }}>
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

/** What an event's choice does, in a sentence: its price and what it gives, or the gamble it is. */
export function choiceLine(c: EventChoiceView): string {
  if (c.walk) return "Leave it and go on.";
  if (c.bet) return c.price === "nothing" ? `A gamble: ${c.gives}.` : `Pay ${c.price} for a gamble: ${c.gives}.`;
  return `Pay ${c.price}, get ${c.gives}.`;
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
      // The first morning's gives way to the night, and no other's does.
      return { view: "reward", ...(part === undefined ? {} : { part: rewardKind(pageObs(m)!.inner) === "opening" ? `${MORNING}${part}` : part }) };
    }
    case "fence":
      // The deck opened over a page to take a card out of it is a page of its own to whoever turns them, as its drawers are.
      return { view: "service", service: "fence", ...(m.removing === true ? { part: OPENED } : {}) };
    case "over":
      return { view: "ending" };
    default:
      return atBunk(pageObs(m)) || m.rested > 0 || (m.spent ?? null) !== null ? { view: "rest", ...((m.night ?? null) === null ? {} : { part: OPENED }) } : { view: "run" };
  }
}

/** A page drawn by the form of the box: the phone's own (phone/views.tsx) on a phone, the desk's elsewhere; and while it is open, the pictures of what the next one offers. */
const byForm =
  (desk: ComponentType<Props>, phone: ComponentType<Props>): ComponentType<Props> =>
  (props: Props) => (
    <>
      {createElement(props.box.form === "phone" ? phone : desk, props)}
      <DrawnAhead model={props.model} box={props.box} />
    </>
  );

/** The mine entrance (skin/theatre.tsx `Descent`), with a page of the shell's over its left half. */
function AtTheEntrance(props: { readonly children: ReactNode; readonly model: Model; readonly box: Props["box"]; readonly empty?: boolean }) {
  const phone = useForm() === "phone", { size } = props.box, { w, h } = size;
  useFirstPictures(size);
  return <div className="mine-title" data-lively={useLively() ? "" : undefined}>
    <style>{mineStyle(phone) + nameStyle(w, h, phone) + titleSheet(phone) + wagersStyle(h, phone)}</style>
    <Descent empty={props.empty === true} />
    <div style={{ position:"absolute", inset:"0 50% 0 0" }}>{props.children}</div>
    <DrawnFirst model={props.model} box={props.box} />
  </div>;
}

/** The title, or at a boss's own address the page that lays out three packs for him (boss-start.ts). */
function Entrance(props: Props) {
  const [boss, setBoss] = useState(bossAsked);
  if (boss !== null) return <BossPacks box={props.box} boss={boss} send={props.send} onTitle={() => (leaveBoss(), setBoss(null))} />;
  return <AtTheEntrance {...props}><TitlePage box={props.box} /></AtTheEntrance>;
}

export const views: Views<Shape> = {
  title: Entrance,
  run: byForm(Run, PhoneRun),
  layer: layerOf,
  fight: byForm(FightPage, FightPage),
  reward: byForm(Reward, PhoneReward),
  rest: byForm(Rest, PhoneRest),
  services: { fence: byForm(Trader, PhoneTrader), event: byForm(EventPage, PhoneEvent) },
  ending: Ending,
  // As asked, 2026-12-24: no page stands behind the title but the wagers', the first of a run on Hard. In the entrance's scene, as the title (ADDENDUM 10 item 6b).
  deals: { ...DEALS_DRESS, Page: (props: Props) => <AtTheEntrance {...props} empty><WagersPage box={props.box} /></AtTheEntrance> },
  // G2 (the architect, 2026-12-12): the statistics drawer is stats.tsx's, opened at the rock's edge (DRAWER.stats).
  drawers: { [DRAWER.deck]: inDrawer(Deck), [DRAWER.map]: inDrawer(MapOver), [DRAWER.draw]: inDrawer(DrawPile), [DRAWER.discard]: inDrawer(DiscardPile), [DRAWER.stats]: inDrawer(Stats) },
  // The act's map lies where it says itself (map-over.tsx), on a desk at one side of the page.
  full: { [DRAWER.map]: (box: DesignBox) => ({ x: 0, y: 0, ...box.size }) },
  // On a desk it lies beside the cards she chooses between (map-over.tsx), but for a first morning's that take the window's whole width.
  keepsOffers: (m, box) => {
    const o = pageObs(m);
    return box.form !== "phone" && (o === null || rewardKind(o.inner) !== "opening" || openingRow(rewardParts(m), box).beside);
  },
  corner: RunCorner,
  sound: SoundStone,
  settings: SettingsBench,
  route,
  over: () => null,
  whole: () => isGoneFromGate(),
  stage: stageOf,
  keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
};
