// Beast's pages (packages/shell/src/game.ts `Views`), each standing in his video's window (dress.tsx): the run on the
// Site's plan between fights (grid.tsx: what each stop is, and the plan of the floor it is drawn on, LN21 to LN23,
// B5.27), with a Rest just slept shown on it; the fight (fight.tsx, over the stage table.tsx stands); the reward (cards,
// and a trophy offered with its leave); Nan's hatch (the shop); Ruth's page (a card made better); the ending; the deck
// and plan drawers; and a scene the run plays as it comes to a row of the plan (LN40: kept from the template).
//
// Every legal action has one control on its page: each page's parts (`rewardParts`, `shopParts`, `studyParts`,
// `choiceParts`) give each action its own control, and the actions left over a plain button with its name. The words are
// the game's own and plain (docs/yard/harness/WORDS.md): prize money, not gold; a trophy, not a relic (asks
// T4-money-words, T4-relic-words).
//
// On the cage (T7 round 10, the pages unit, 2026-12-15): ported from round 1 (beast-v0.5, d6710594b), whose pages held no
// part of the pen but the tin of chalk's ink. New with the trunk's pack: the Rest room is one stop of one thing or
// another (LN125), chosen on the run page before any way on (`choiceParts`); Nan's three things open the run under the
// game's words (`RewardView.opening`); Ruth's page goes back to that choice while no card is made better
// (`StudyView.back`); Nan's hatch says why the kept cards stay (LN169 (1), LN185 (2)) and where a take-out ends the visit
// (`removalEnds`, the template's); his block between fights stands beside the plan and in the bar (grid.tsx
// `BlockCard`, `CellsItem`); a Rest the run went straight on from stands over the page it came to (the template's
// `RestedOver`, ask T7-rest-seen).
//
// G2 (the rooms unit, 2026-12-17; run/results/G2/r1/p0/architect.md): the pages read content through the run's game
// (acts.ts `gameAt`), so a page finds its act. A boss's trophies are headed by its room; a
// Rest room while Ruth is held is his own reading (story 6.4); Nan says her prices are up at Act 2's first hatch (story
// 6.4); a won run ends on its last act's ending, else Act 1's close, then the video's end card, and either ending's last
// page pins up the run's block; the deck drawer is sorted and shows raised faces on a toggle; every card a page draws
// opens its raised face (raised.tsx `RaisedFace`).

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CardFaceView, EndingPanel, FenceView, Game, Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, andList, cardsForSale, onMap, wordsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, DesignBox, Legal, Rect, Route, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, TipButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { AgainButton, ChooseButton, QUIET, useEndingOffer } from "../../../packages/shell/src/ui/Again.tsx";
import { DealOffer, RUN_DEAL_H, RunDeal } from "../../../packages/shell/src/ui/Deals.tsx";
import { DEALS_DRESS } from "./deals.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Card } from "./pictured.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { SCENE_ROWS, ScenePanel, SceneWindow } from "../../../packages/shell/src/ui/Frame.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { windowWhole } from "../../../packages/shell/src/ui/card/Card.tsx";
import { ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { BarItem, PROGRESS_H, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { EndLine } from "../../../packages/shell/src/ui/Past.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { endLine } from "../../../packages/shell/src/session/past.ts";
import { Cover } from "./cover.tsx";
import type { Dress } from "./dress.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { cageLine } from "../mechanics/cage/words.ts";
import { byFlags, moreAhead } from "./behind.ts";
import { namesOf } from "./cage.tsx";
import { CAPTION_LINES, captionsOf, closing, speakerName } from "./dress.tsx";
import { CHALK, TAG_ABOVE } from "./skin.tsx";
import { aheadLine } from "./cage.tsx";
import type { FaceMark, PictureAt } from "./fight.tsx";
import { bareMarks, FaceNumbers, Fight, Held, LoudOver, MAP_LINE, PRIZE_LINE, RESTED_CHIP, fightKeys, healedWords } from "./fight.tsx";
import { gameAt, ruthHeld, studyCount } from "./acts.ts";
import { BagLine, DeckItem, planNote } from "./bag.tsx";
import { BLOCK_W, BehindItem, BlockCard, CellsItem, SitePlan, layerOf, numberWord } from "./grid.tsx";
import { Book, Videos } from "./history.tsx";
import { RaisedFace, raisedOf } from "./raised.tsx";
import { chapterAct, seamPictures } from "./seam.ts";
import type { BeastObs, GlyphName, Model, Msg, Paid, Shape } from "./shape.tsx";
import { ART, CONTROL, DRAWER, HERO, HERO_ART, VALUE, ZONE } from "./shape.tsx";
import { cardNumbers, faceOf, loudFace, pileCards, sceneOf } from "./table.tsx";
import { thingAttr, trophyPage } from "./wiki.tsx";
import { useSaid } from "./phone/words.tsx";
import { TAP } from "./phone/rect.tsx";
import { PhoneBar, PhoneCardTabs, PhoneMapDrawer, PhonePileDrawer, PhonePinnedBlock, PhoneReward, PhoneRun, PhoneShop, PhoneStudy, drawerBodyW } from "./phone/views.tsx";

type Props = ViewProps<Shape>;
/** A page's props with its game's dress (null: plain), as `viewsOf` hands them. */
type Dressed = Props & { readonly dress: Dress | null };

/**
 * The drop target a card of his deck is dragged onto in Nan's hatch to go (`data-drop`): the take-out control. The
 * shape's `DROP` lost round 1's `takeOut` (asked of the integrator in the pages unit's report); gestures.tsx drags a
 * removal here.
 */
export const TAKE_OUT = "take-out";

/** The run bar's own height, as the shell draws it, and the inset of a page's body in its window. */
const BAR_H = 36;
const PAD = 16;
const GAP = 12;
/** The widest a card of his deck is drawn on Ruth's page. */
const DECK_CARD_W = 152;
/** A card's height over its width, as the shell's frame draws a hand card (120 by 170). */
const ASPECT = 170 / 120;

/** The page's observation: the one presented (a step's first, until a cut). */
const pageObs = (m: Model): BeastObs | null => m.shown ?? m.obs;

/** The bar's height on a page: its own, and the Route line under it when the dress draws one. */
function barHeight(dress: Dress | null, o: Observation): number {
  return BAR_H + (dress === null || dress.bar(o).progress === undefined ? 0 : PROGRESS_H);
}

/** The window a page of the run stands in: the dress's, or with no dress the page under the bar. */
function windowOf(dress: Dress | null, box: DesignBox, o: Observation | null): Rect {
  if (dress !== null) return dress.frame.window(box);
  const top = o === null ? BAR_H : barHeight(null, o);
  return { x: 0, y: top, w: box.size.w, h: box.size.h - top };
}

/** The room inside a page's window, its body's padding taken off. */
const inner = (r: Rect): { readonly w: number; readonly h: number } => ({ w: Math.max(0, r.w - 2 * PAD), h: Math.max(0, r.h - 2 * PAD) });

// ---- the bar ------------------------------------------------------------------------------------------------------------

/** Opens the plan over the page (the map drawer), from any page of the run; on the plan's own page it stands pressed. */
export function MapButton(props: { readonly send: Props["send"]; readonly o: Observation }) {
  // `valueOf` stated: left out, the prop reads as Object's own method and fails the type.
  return <BarItem glyph="map" valueOf={undefined} label="Map" control={CONTROL.map} onClick={() => props.send({ kind: "drawer", open: "map" })} here={props.o.screen.view === "board"} tip={{ title: "The map", line: MAP_LINE }} />;
}

/**
 * The run bar on a page between fights, under the video's dress: health and prize money on its left, then trophies, the
 * deck, his cells (synthesis 12.3: the run line's "cells 9"), the hard rooms walked past, a forfeit owed, the plan.
 * Regression (the G2 verifier, 2026-12-17; LN294): the money stood on the bar's right, and the deck drawer, which opens
 * on the page's right, covered it at every size. The fight bar keeps it on its left too.
 */
function Bar(props: Dressed) {
  // On a phone, the phone's bar (phone/views.tsx): a finger's height, folded to the row.
  if (props.box.form === "phone") return <PhoneBar {...props} />;
  const o = pageObs(props.model);
  if (o === null) return null;
  const hp = props.model.view?.hp ?? o.run.hp;
  const dress = props.dress;
  return (
    <RunBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: barHeight(dress, o) }}
      {...(dress === null ? {} : { dress: dress.bar(o), middle: dress.middle?.(o, chapterAct(props.model)) })}
      left={
        <>
          <BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp} of ${o.run.maxHp}`, line: "At 0 the run is over." }} />
          <BarItem glyph="prize" n={o.run.gold} valueOf={VALUE.prize} label={`Prize money ${o.run.gold}`} tip={{ title: `${o.run.gold} prize money`, line: PRIZE_LINE }} />
        </>
      }
      right={
        <>
          <Held o={o} />
          <DeckItem o={o} open={() => props.send({ kind: "drawer", open: "deck" })} />
          {/* Read against the facts where they give it: the run page's (facts.tsx `truth`, `cells` on the board). */}
          <CellsItem block={o.block ?? []} valueOf={o.screen.view === "board" ? VALUE.cells : undefined} />
          <BehindItem o={o} />
          <OwedItem o={o} />
          <AheadItem o={o} />
          {o.run.map !== undefined && <MapButton send={props.send} o={o} />}
        </>
      }
      variant={o.run.tuning?.name ?? null}
    />
  );
}

/**
 * A forfeit owed (a dare lost as a room cleared): its health in the bar between fights, with when it lands behind a hover.
 * Regression (the looker-screen, T7 r1 p1, 2026-12-11): a forfeit of 7 was owed across the reward, a scene and the Stores
 * with nothing on any page, and landed at the next fight's start unannounced.
 */
export function OwedItem(props: { readonly o: BeastObs }) {
  const owed = owedNow(props.o);
  // Nothing to pay (the Stunt Mat takes the one owed) is no count to stand in the bar. Regression (the looker-screen, T7
  // r6, 2026-12-12): "Forfeit owed: 0 health".
  if (owed === null || owed.n === 0) return null;
  return <BarItem glyph="forfeit" n={owed.n} valueOf={undefined} label={`Forfeit owed: ${owed.n} health`} tip={{ title: `Forfeit owed: ${owed.n} health`, line: owed.line }} />;
}

/**
 * The forfeits owed, as the dare's rules will land them at the next fight's first turn: the Stunt Mat takes the first,
 * and with no fight to come nothing is owed. Regression (the looker-rules and the first-timer, T7 r5, 2026-12-12): with
 * the Stunt Mat held the bar said "You take 7", and the won ending's bar still showed 7 owed.
 */
export function owedNow(o: BeastObs): { readonly n: number; readonly line: string } | null {
  const owed = o.owed ?? [];
  if (owed.length === 0 || !moreAhead(gameAt(o), o)) return null;
  const all = owed.reduce((a, b) => a + b, 0);
  const mat = o.run.relics.some((r) => r.relic === trophyId("stunt_mat"));
  const n = mat ? all - owed[0]! : all;
  const lost = owed.length === 1 ? "A dare was lost as the room cleared." : "Dares were lost as the room cleared.";
  if (!mat) return { n, line: `${lost} You take ${n} at the start of your next fight's first turn.` };
  return { n, line: n === 0 ? `${lost} The Stunt Mat takes it at the start of your next fight.` : `${lost} At the start of your next fight, the Stunt Mat takes the first, and you take ${n}.` };
}

/** The bars won dares put up as the next fight starts, in the bar between fights beside a forfeit owed (the cards round, 2026-12-22); none with no fight to come. */
export const aheadNow = (o: BeastObs): number => (moreAhead(gameAt(o), o) ? (o.ahead ?? 0) : 0);

export function AheadItem(props: { readonly o: BeastObs }) {
  const n = aheadNow(props.o);
  if (n === 0) return null;
  return <BarItem glyph="bars" n={`+${n}`} valueOf={undefined} label={`${n} bars for your next fight`} tip={{ title: `${n} bars for your next fight`, line: aheadLine(n) }} />;
}

/** A page's body: in its window, its parts in a column. */
function Body(props: { readonly region: string; readonly window: Rect; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const w = props.window;
  return (
    <div data-region={props.region} className="col" style={{ position: "absolute", left: w.x, top: w.y, width: w.w, height: w.h, padding: PAD, boxSizing: "border-box", alignItems: "center", justifyContent: "center", gap: GAP, ...props.style }}>
      {props.children}
    </div>
  );
}

/** A page of the run: the bar, and its body in the window. */
function Page(props: Dressed & { readonly region: string; readonly children: (room: { readonly w: number; readonly h: number }, o: BeastObs) => ReactNode; readonly style?: CSSProperties }) {
  const o = pageObs(props.model);
  const win = windowOf(props.dress, props.box, o);
  return (
    <>
      <Bar {...props} />
      <Body region={props.region} window={win} {...(props.style === undefined ? {} : { style: props.style })}>
        {o !== null && props.children(inner(win), o)}
      </Body>
    </>
  );
}

// ---- the plain controls -------------------------------------------------------------------------------------------------

/** What a control that moves on says: a word or two, plain (WORDS.md rule 9). `many`: more than one thing is offered. */
function nameOf(k: string, many = false): string {
  const [t] = k.split(":");
  switch (t) {
    case "skipCard":
      return "SKIP";
    case "leaveRelic":
      // A boss's three trophies, or a Hard room's two, are left as "them", as the engine's own name says (protocol
      // names.ts): "LEAVE IT" stood under three (G2, the rooms unit, 2026-12-17).
      return many ? "LEAVE THEM" : "LEAVE IT";
    case "leaveFence":
      return "LEAVE";
    case "finishStudy":
      // Ruth's page makes a card better and goes on; leaving it unused is a skip (the first-timer, T7 r2: DONE read as
      // finishing).
      return "SKIP";
    default:
      return (t ?? k).toUpperCase();
  }
}

const MOVE_ON: Readonly<Record<string, string>> = { skipCard: "skip", leaveRelic: "leave", leaveFence: "leave", finishStudy: "done" };

/**
 * The actions a page draws no part of its own for, each a button with its name: the plain controls that move on (skip,
 * leave, done), under what a page offers. `back`: Ruth's page goes back to the Rest room's choice while no card is made
 * better (core `StudyView.back`), so its finish says BACK and moves nothing on. `offered`: how many trophies the page
 * offers, which its leave names. They glide when a new window size moves them by a step (the shell's `data-glide`,
 * ui/glide.ts). Regression (the resize sweep, T7 r10, 2026-12-14): dragging the window across the width where Nan's
 * deck row takes one card more or fewer moved LEAVE 141 to 169 px in one frame.
 */
export function Plain(props: { readonly legal: readonly Legal<Shape>[]; readonly back?: boolean; readonly offered?: number; readonly finish?: ReturnType<typeof finishWords> }) {
  if (props.legal.length === 0) return null;
  const many = (props.offered ?? 0) > 1;
  return (
    <div className="row" data-glide="" style={{ justifyContent: "center", gap: 10, flex: "none" }}>
      {props.legal.map((l) => (
        <PlainButton key={l.key} l={l} back={props.back === true && l.action.t === "finishStudy"} many={many} finish={l.action.t === "finishStudy" ? (props.finish ?? null) : null} />
      ))}
    </div>
  );
}

/** What leaving a trophy offer says behind its hover: what it does, in the game's words (G2: a boss's trophies). */
export const leaveTip = (many: boolean): { readonly title: string; readonly line: string } => ({ title: many ? "Leave them" : "Leave it", line: "Take no trophy, and go on." });

export function PlainButton(props: { readonly l: Legal<Shape>; readonly back: boolean; readonly many: boolean; readonly finish: ReturnType<typeof finishWords> }) {
  const l = props.l;
  const leave = useTip(leaveTip(props.many));
  const rest = useTip(props.finish?.tip ?? { title: "", line: "" });
  const tip = l.action.t === "leaveRelic" ? leave : props.finish !== null ? rest : undefined;
  return (
    <ActionButton actionKey={l.key} moveOn={props.back ? undefined : MOVE_ON[l.action.t]} {...(tip === undefined ? {} : { tip })}>
      <span data-action-label={l.key}>{props.back ? "BACK" : (props.finish?.label ?? nameOf(l.key, props.many))}</span>
    </ActionButton>
  );
}

/** The legal actions not among `drawn`, in their order. */
const leftOver = (legal: readonly Legal<Shape>[], drawn: readonly (ActionKey | null)[]): Legal<Shape>[] => legal.filter((l) => !drawn.includes(l.key));

/** The key of the legal action `is` picks, or null when none is legal now. */
function keyOf(legal: readonly Legal<Shape>[], is: (a: Legal<Shape>["action"]) => boolean): ActionKey | null {
  return legal.find((l) => is(l.action))?.key ?? null;
}

/**
 * A card's face drawn small, off the hand: a face the shell draws narrow (under 136 px) leaves its Loud number to its text
 * ("Loud 1."), so its name has the width (the speaker's chip broke "Surprise!" across two lines at 96 wide, and in Nan's
 * hatch at 128 wide "EVERYBOD / Y BACK IN" and "MEGAPHO / NE": the first-timer, T7 r1 p1, 2026-12-11). The hand keeps
 * the chip: there its Loud number is read at a glance.
 */
export const small = (f: CardFace, w: number): CardFace => (w < NARROW_FACE ? { ...f, cost: null } : f);
/** The shell's narrow face (Card.tsx `narrow`): its name steps are smaller and its chip takes a third of its title's room. */
export const NARROW_FACE = 136;
const HAND_W = 120;
/** A small face's height over its width: taller than a hand card's, so a long text keeps its room ("I Bet I Can" at 96). */
const TALL = 1.56;

/**
 * A card offered, the button that takes it. One that cannot be taken now (sold, or more than the prize money he has) is
 * drawn faded, with why behind a hover on it: a disabled button takes no hover in some browsers. Regression (the
 * first-timer, T7 r1 p1, 2026-12-11): with 22 prize money a 30 card looked like the 10 one, and a click on it did nothing
 * and said nothing. G2: its raised face opens over it (raised.tsx), by the uid its drawing goes by.
 */
function CardButton(props: { readonly card: CardFaceView; readonly uid: number; readonly o: Observation | null; readonly k: ActionKey | null; readonly zone: string; readonly w: number; readonly h: number; readonly reason?: string; readonly under?: ReactNode }) {
  const face = faceOf(props.card, props.uid, props.o);
  // A card won names itself once: the engine's name for the take said "Take Take Cover" (the looker-rules, T7 r5,
  // 2026-12-12). A card for sale keeps the engine's "Buy ..., for ...".
  const tip = useSaid(TAKE_TIP(face));
  // One that cannot be taken says why and what it does on the button itself: the shell opens the innermost tooltip under
  // the pointer, and a disabled button's own is its reason alone. Regression (the looker-rules and the first-timer, T7 r6,
  // 2026-12-12): a thing he could not afford said only "Not enough prize money." and never what it does.
  const notNowTip = useTip({ title: face.title, line: `${props.reason ?? ""} ${face.text}`.trim() });
  const button = (
    <ActionButton actionKey={props.k} reason={props.reason} {...(props.zone === ZONE.reward ? { tip } : props.k === null && props.reason !== undefined ? { tip: notNowTip } : {})} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, ...(props.k === null ? { opacity: 0.5, filter: "grayscale(0.5)" } : {}) }}>
      <RaisedFace card={props.card} uid={props.uid} o={props.o} w={props.w} h={props.h}>
        <LoudOver face={small(face, props.w)} w={props.w} h={props.h}>
          <Card face={small(face, props.w)} w={props.w} h={props.h} zone={props.zone} tips={props.w >= HAND_W} />
        </LoudOver>
      </RaisedFace>
      {props.under}
    </ActionButton>
  );
  return props.k === null && props.reason !== undefined ? <NotNow title={face.title} why={props.reason}>{button}</NotNow> : button;
}

/** A card won's tooltip: its name, what it does, and that a click takes it into the deck. */
export const TAKE_TIP = (f: Pick<CardFace, "title" | "text">): { readonly title: string; readonly line: string } => ({ title: f.title, line: `${f.text} Click to add it to your deck.` });

/**
 * A card drawn narrower than a hand card off the hand (the deck drawer, the deck in Nan's hatch): its name, picture,
 * glyph and kind, with its rules behind its hover. The rules of a card like I Bet I Can do not stand in such a face at
 * any size the shell draws (11 px, the picture cut to a quarter), so they were cut at its foot. Regression (the lookers,
 * T7 r1 p1, 2026-12-11): "...shut the door on" at 1024, and "Loud 4." lost in Nan's take-out row at 1440.
 *
 * G2: its raised face opens over it (raised.tsx). `shown` (the deck drawer's toggle) draws the raised face in its place
 * as this face draws any card, its rules behind its hover: raised.tsx draws a shown face with its rules at this width,
 * which is the cut the regression above names.
 */
function SmallFace(props: { readonly card: CardFaceView; readonly uid: number; readonly o: Observation | null; readonly w: number; readonly h: number; readonly zone: string; readonly selected?: boolean; readonly shown?: boolean; readonly does?: string; readonly copies?: number; readonly onPointerDown?: (e: PointerEvent<HTMLDivElement>) => void }) {
  const raised = props.shown === true ? raisedOf(props.card, props.uid, props.o) : null;
  const face = raised?.face ?? faceOf(props.card, props.uid, props.o);
  const tip = useSaid({ title: face.title, line: props.does === undefined ? face.text : `${face.text} ${props.does}` }, { focusable: false });
  const drawn = (
    <Bare face={face} card={raised === null ? props.card : { card: props.card.card, tier: props.card.tier + 1 }} o={props.o} w={props.w} h={props.h} copies={props.copies}>
      {(most) => <Card face={{ ...small(face, props.w), text: "" }} w={props.w} h={props.h} zone={props.zone} kindWord={false} windowMost={most} selected={props.selected === true} onPointerDown={props.onPointerDown} />}
    </Bare>
  );
  return (
    <span {...tip} data-rules-hover="" {...(raised === null ? {} : { "data-raised-shown": "" })} style={{ display: "inline-block", lineHeight: 0 }}>
      {raised === null ? (
        <RaisedFace card={props.card} uid={props.uid} o={props.o} w={props.w} h={props.h}>
          {drawn}
        </RaisedFace>
      ) : (
        drawn
      )}
    </span>
  );
}

/**
 * A face drawn without its rules (`children`, its rules behind its hover): what it does as glyphs and numbers, and its
 * Loud chip where its title has no room for one, at its foot under its name (fight.tsx `FaceNumbers`), as a narrow hand
 * card shows them, never an empty words box. Where the name's box and the picture end is read off the face as the shell's card fits it
 * (its steps down to three lines), and again whenever it changes.
 */
function Bare(props: { readonly face: CardFace; readonly card: Pick<CardFaceView, "card" | "tier">; readonly o: Observation | null; readonly w: number; readonly h: number; readonly copies?: number | undefined; readonly children: (windowMost: number | undefined) => ReactNode }) {
  const box = useRef<HTMLSpanElement | null>(null);
  const labels = useSnap().shell.settings.labels;
  const [at, setAt] = useState<{ readonly name: number; readonly pic: PictureAt | null }>({ name: 0, pic: null });
  useLayoutEffect(() => {
    const el = box.current;
    const name = el?.querySelector<HTMLElement>("[data-card-name]") ?? null;
    const pic = el?.querySelector<HTMLElement>(".card-window") ?? null;
    if (el === null || name === null || pic === null) return;
    const read = () => {
      const b = el.getBoundingClientRect();
      const k = b.height > 0 ? b.height / props.h : 1;
      const down = (y: number): number => Math.ceil((y - b.top) / k);
      const top = down(pic.getBoundingClientRect().top);
      const next = { name: down(name.getBoundingClientRect().bottom), pic: { top, foot: top + windowWhole(props.w, props.h) } };
      setAt((was) => (was.name === next.name && was.pic?.top === top && was.pic.foot === next.pic.foot ? was : next));
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(read);
    watch.observe(name);
    return () => watch.disconnect();
  }, [props.h, props.w, props.face.title]);
  const lf = loudFace(props.face);
  const loud = small(props.face, props.w).cost === null && lf.cost !== null ? lf : null;
  const all: FaceMark[] = [...cardNumbers(props.o, props.card), ...(loud === null ? [] : [{ loud: loud.cost! }]), ...(props.copies === undefined || props.copies < 2 ? [] : [{ copies: props.copies }])];
  // With NAMES on, the Loud chip's name stands under it: its row stands that much taller.
  const marks = bareMarks(all, props.w, props.h - (labels && loud !== null ? 12 : 0), at.name, at.pic);
  return (
    <span ref={box} data-bare-face="" style={{ position: "relative", display: "block", width: props.w, height: props.h }}>
      {props.children(at.pic === null ? undefined : marks?.window)}
      {marks !== null && <FaceNumbers marks={marks} loud={loud} />}
    </span>
  );
}

/** Why a thing on offer cannot be taken now, behind a hover on it. */
function NotNow(props: { readonly title: string; readonly why: string; readonly children: ReactNode; readonly kept?: boolean }) {
  const tip = useTip({ title: props.title, line: props.why });
  // A card Nan keeps is marked as such, apart from a thing he cannot afford (`data-not-now`).
  return (
    <span {...tip} {...(props.kept === true ? { "data-kept": "" } : { "data-not-now": "" })} style={{ display: "inline-flex" }}>
      {props.children}
    </span>
  );
}

/**
 * Words a screen reader and the cold read take as the control's, drawn nowhere: the shell's own pattern (ui/Offer.tsx),
 * a box a pixel square, clipped to nothing.
 */
const UNSEEN: CSSProperties = { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" };

/**
 * A price in prize money: the glyph and the number, said after what it buys as "…, for 50". Regression (the cold read,
 * T7 r10, 2026-12-15): a trophy's name ran into its price, "The Old Padlock50", and the take-out's, "Take a card out15".
 */
export function Price(props: { readonly n: number; readonly full?: number | undefined }) {
  // At her half price (LN538): the full price struck out before it, and said as "…, half price, for 7, not 15".
  const full = props.full;
  return (
    <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--fs-md)" }}>
      <span style={UNSEEN}>{full === undefined ? ", for " : ", half price, for "}</span>
      <Glyph name="prize" size={16} />
      {full !== undefined && (
        <s data-full-price="" aria-hidden="true" style={{ opacity: 0.75 }}>
          {full}
        </s>
      )}
      <span>{props.n}</span>
      {full !== undefined && <span style={UNSEEN}>{`, not ${full}`}</span>}
    </span>
  );
}

/**
 * The largest card that lays `n` cards in rows inside `w` by `h`, no wider than `most`: the width, and how many stand in a
 * row, so a deck of any size stays whole on the page and a new window size never pushes a control off it.
 */
export function fitCards(n: number, w: number, h: number, most: number, gap = 8, aspect = ASPECT): { readonly w: number; readonly h: number; readonly perRow: number } {
  for (let cw = most; cw > 40; cw -= 4) {
    const ch = Math.round(cw * (cw < HAND_W ? TALL : aspect));
    const perRow = Math.max(1, Math.floor((w + gap) / (cw + gap)));
    const rows = Math.ceil(n / perRow);
    // The rows as even as the count lets them be, so no card stands alone under a full row. Regression (G2 r1 p1, the
    // looker-screen, 2026-12-17): Nan's deck row at 1280 by 800 laid twelve and left Lean In Hard alone under them.
    if (rows * ch + (rows - 1) * gap <= h) return { w: cw, h: ch, perRow: Math.max(1, Math.ceil(n / rows)) };
  }
  const perRow = Math.max(1, Math.floor((w + gap) / (40 + gap)));
  return { w: 40, h: Math.round(40 * TALL), perRow };
}

/**
 * How many of `n` cards a row of at most `most` lays, the rows as even as they can be: no card left alone under a full
 * row (G2 r1 p1, the looker-screen: Lean In Hard alone under twelve at Nan's hatch, 1280 by 800).
 */
export const evenRow = (n: number, most: number): number => (n <= 0 ? 0 : Math.ceil(n / Math.ceil(n / Math.max(1, most))));

/** Cards laid in rows of a fixed count, each the control `k` gives it. */
function CardRows(props: { readonly cards: readonly Offered[]; readonly o: Observation | null; readonly zone: string; readonly size: { readonly w: number; readonly h: number; readonly perRow: number } }) {
  const { w, h, perRow } = props.size;
  return (
    <div className="row" data-zone={props.zone} data-glide="" style={{ justifyContent: "center", gap: 8, width: evenRow(props.cards.length, perRow) * (w + 8) - 8, flex: "none" }}>
      {props.cards.map((c) => (
        <CardButton key={c.uid} card={c.card} uid={c.uid} o={props.o} k={c.k} zone={props.zone} w={w} h={h} />
      ))}
    </div>
  );
}

// ---- the run on the plan ------------------------------------------------------------------------------------------------

/** The plan of the floor (grid.tsx `SitePlan`) at the size it is given; `open`, its rooms open now are the page's controls. */
function Plan(props: { readonly model: Model; readonly w: number; readonly h: number; readonly open: boolean; readonly legend?: boolean }) {
  const layer = layerOf(props.model);
  if (layer.map === undefined) return null;
  const o = pageObs(props.model);
  const act = o?.run.act ?? 1;
  const open = props.open ? Object.fromEntries(layer.open.map((x) => [x.place.id, x.key] as const)) : {};
  // His block stands beside the plan on the run page, where the plan's rooms are the page's controls.
  return <SitePlan note={planNote(o, Object.keys(open))} map={layer.map} open={open} w={props.w} h={props.h} act={act} fighting={o?.screen.view === "encounter"} choosing={choiceParts(props.model).things.length > 0} {...(props.legend === undefined ? {} : { legend: props.legend })} {...(props.open ? { block: o?.block ?? [] } : {})} />;
}

// ---- a stop of one thing or another -------------------------------------------------------------------------------------

/** One thing a stop offers, by the legal action that takes it. */
export type Offer = { readonly what: "rest" | "study" | "fence"; readonly k: ActionKey };

/**
 * The run page's controls beside the plan's rooms: while he stands in a Rest room and has not chosen (LN125, core
 * `choosingAt`: no way on until he does), each thing it offers; and any other action of the board, as a plain button.
 */
export function choiceParts(m: Model): { readonly things: readonly Offer[]; readonly plain: readonly Legal<Shape>[] } {
  const o = pageObs(m);
  if (o === null || o.screen.view !== "board") return { things: [], plain: [] };
  const things = m.legal.flatMap((l): Offer[] => (l.action.t === "offDuty" ? [{ what: l.action.what, k: l.key }] : []));
  return { things, plain: m.legal.filter((l) => l.action.t !== "travel" && l.action.t !== "offDuty") };
}

/**
 * What each thing a stop offers says on its control and behind its hover: sleep and its heal, Ruth's page, the shop.
 * `held`: Ruth is held (acts.ts `ruthHeld`; story 6.4: "While she is held in Act 2 he reads it himself"), and he
 * has her book.
 */
export function offerWords(what: Offer["what"], heal: number, held = false, study: number = game.content.economy.studyUpgrades): { readonly glyph: GlyphName; readonly label: string; readonly n: number | null; readonly tip: { readonly title: string; readonly line: string } } {
  switch (what) {
    case "rest":
      return { glyph: "rest", label: "Sleep", n: heal, tip: { title: `Sleep: heal ${heal}`, line: "You sleep in the bunk room, and heal." } };
    case "study":
      // How many cards the page makes better is the pack's (economy `studyUpgrades`), as the plan's tooltip says (grid.tsx
      // `doesSays`). Regression (G2 r1 p1, the looker-rules and the first-timer, 2026-12-17): the plan said "Ruth makes
      // three of your cards better" and this choice "Pick one card", so a player believed the page and skipped two.
      if (held) return { glyph: "page", label: studyLabel(study), n: null, tip: heldTip(study) };
      return { glyph: "page", label: studyLabel(study), n: null, tip: { title: "Ruth reads you a page", line: `Pick ${cardsWord(study)} of your deck, one at a time, and she makes each better.` } };
    case "fence":
      return { glyph: "shop", label: "Shop", n: null, tip: { title: SHOP_HEADING, line: "Buy cards and trophies, or pay to take a card out." } };
  }
}

/** "one card", "three cards": how many cards a page names, in words. */
export const cardsWord = (n: number): string => `${numberWord(n)} ${n === 1 ? "card" : "cards"}`;

/** The Rest room's control for Ruth's page: how many cards she makes better. */
export const studyLabel = (n: number): string => `Make ${cardsWord(n)} better`;

/** What his own reading says while Ruth is held, on the Rest room's choice and on the reading's picture. */
export const heldTip = (n: number): { readonly title: string; readonly line: string } => ({ title: "You read the book yourself", line: `Ruth is held, and she has pushed her book out to you. Pick ${cardsWord(n)} of your deck, one at a time, and make each better.` });

/** The field a Rest's heal is drawn under, as the client template's run layer and the facts name it. */
export const REST_HEAL = "rest-heal";

/** The height of the row of a stop's choices over the plan. */
const CHOICE_H = 52;

/** The things a Rest room offers, one or the other, each its control, over the plan (LN126: no way on until one is taken). */
function Choice(props: { readonly things: readonly Offer[]; readonly heal: number; readonly held: boolean; readonly study: number }) {
  return (
    <div data-region="choice" className="row" style={{ height: CHOICE_H, gap: 14, alignItems: "center", justifyContent: "center", flexWrap: "nowrap", flex: "none" }}>
      {props.things.map((t, i) => (
        <span key={t.what} className="row" style={{ gap: 14, alignItems: "center", flexWrap: "nowrap" }}>
          {i > 0 && (
            <span className="display" style={{ ...RESTED_CHIP, fontSize: "var(--fs-md)" }}>
              or
            </span>
          )}
          <OfferButton offer={t} heal={props.heal} held={props.held} study={props.study} />
        </span>
      ))}
    </div>
  );
}

function OfferButton(props: { readonly offer: Offer; readonly heal: number; readonly held: boolean; readonly study: number }) {
  const w = offerWords(props.offer.what, props.heal, props.held, props.study);
  const tip = useTip(w.tip);
  return (
    <ActionButton actionKey={props.offer.k} tip={tip} control={`choose-${props.offer.what}`} style={{ display: "inline-flex", alignItems: "center", gap: 10, height: CHOICE_H, padding: "0 18px", textTransform: "none", fontSize: "var(--fs-lg)" }}>
      <Glyph name={w.glyph} size={30} />
      <span className="display">{w.label}</span>
      {/* The heal as the facts give it (the template's `rest-heal`), its plus sign apart from the number. */}
      {w.n !== null && (
        <span className="display">
          {/* "Sleep +11", never "Sleep+11" (the cold read, T7 r10). */}
          <span style={UNSEEN}> </span>+<span data-value-of={REST_HEAL}>{w.n}</span>
        </span>
      )}
    </ActionButton>
  );
}

/**
 * The wall the plan is pinned to (packet section 4, the kept run screen `4-the-run`): the Deep Cells' hall, and him at
 * its foot, behind the sheet where the sheet leaves no room. A picture only: it takes no pointer and says nothing. The
 * plan on bare ground read 3% strong colour against the kept style's run screen's 28% (art.screens, the integrator,
 * 2026-12-11).
 */
export function Wall(props: { readonly w: number; readonly h: number; readonly radius: number }) {
  const him = Math.round(props.h * 0.46);
  return (
    <div aria-hidden="true" data-region="wall" style={{ position: "absolute", inset: 0, zIndex: -1, overflow: "hidden", borderRadius: props.radius, pointerEvents: "none" }}>
      <Art artKey={ART.hall} w={props.w} h={props.h} fit="cover" />
      <div style={{ position: "absolute", right: PAD, bottom: 0, width: Math.round(him * 0.7), height: him }}>
        <Art artKey={`char/${HERO_ART}/idle`} w={Math.round(him * 0.7)} h={him} fit="contain" style={{ objectPosition: "bottom" }} />
      </div>
    </div>
  );
}

/**
 * The run between fights: the plan pinned on the Site's wall, each room he can go to next its control; after a Rest,
 * what it healed over it. A Rest is the run page and not a page of its own: the shell declares the plan's map on the run
 * page alone (hooks.ts `facts`), and a page that draws the plan's rooms without it fails `screen.map-undeclared`.
 */
function Run(props: Dressed) {
  const rest = props.model.rest;
  const heal = rest?.heal ?? null;
  const words = healedWords(rest?.by ?? "other");
  const line = 48;
  const choice = choiceParts(props.model);
  return (
    <Page {...props} region={rest?.by === "rest" ? "rest" : "run"} style={{ isolation: "isolate" }}>
      {(room, o) => {
        const over = (heal === null ? 0 : line + GAP) + (choice.things.length === 0 ? 0 : CHOICE_H + GAP) + (choice.plain.length === 0 ? 0 : 44 + GAP);
        return (
          <>
            <Wall w={room.w + 2 * PAD} h={room.h + 2 * PAD} radius={props.dress?.frame.radius ?? 0} />
            {heal !== null && (
              <span role="img" aria-label={words.chip(heal)} className="display" style={{ ...RESTED_CHIP, gap: 12, height: line, padding: "0 18px", fontSize: "var(--fs-title)" }}>
                <Glyph name={words.glyph} size={44} />
                <span>+{heal}</span>
              </span>
            )}
            {choice.things.length > 0 && <Choice things={choice.things} heal={o.screen.view === "board" ? o.screen.restHeals : 0} held={ruthHeld(o)} study={studyCount(o)} />}
            <Plain legal={choice.plain} />
            {/* While a scene plays over the page the plan's key goes: the scene's lines are what is read then. */}
            <Plan model={props.model} w={room.w} h={room.h - over} open legend={props.model.scene >= scenesNow(props.model).length} />
          </>
        );
      }}
    </Page>
  );
}

// ---- the reward ---------------------------------------------------------------------------------------------------------

/** A card a page offers: its face as the pack shows it, the uid its drawing goes by, and the action that takes it. */
export type Offered = { readonly card: CardFaceView; readonly uid: number; readonly k: ActionKey | null };
export type TrophyOffered = { readonly relic: string; readonly name: string; readonly text: string; readonly k: ActionKey | null };

/** A room's bonus offered for its prize money (the cage's or-prize step, A4 r1): its name, its price and what it pays. */
export type BonusOffered = { readonly name: string; readonly price: string; readonly gives: string | null; readonly k: ActionKey | null };

/** The reward's controls: each card offered, each trophy offered, the room's bonus, and the rest (skip, leave) as plain buttons. */
export function rewardParts(m: Model): { readonly cards: readonly Offered[]; readonly trophies: readonly TrophyOffered[]; readonly bonus: readonly BonusOffered[]; readonly plain: readonly Legal<Shape>[] } {
  const o = pageObs(m);
  const legal = m.legal;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const cards = choice?.choice === "card" ? choice.options.map((f, i) => ({ card: f, uid: 1000 + i, k: keyOf(legal, (a) => a.t === "takeCard" && a.card === f.card) })) : [];
  const trophies = choice !== null && choice.choice !== "card" ? choice.options.map((r) => ({ relic: r.relic, name: r.name, text: r.text, k: keyOf(legal, (a) => a.t === "takeRelic" && a.relic === r.relic) })) : [];
  const hub = o?.screen.view === "reward" ? (o.screen.hub ?? []) : [];
  const bonus = hub.map((h) => ({ name: h.name, price: h.price, gives: h.gives ?? null, k: legal.find((l) => (l.key as string) === (h.key as string))?.key ?? null }));
  return { cards, trophies, bonus, plain: leftOver(legal, [...cards.map((c) => c.k), ...trophies.map((t) => t.k), ...bonus.map((b) => b.k)]) };
}

/**
 * A room's bonus on its reward page (ask A1-optional-steps, built by A4 r1's fixer, 2026-12-19): the crowd's thumbs-up,
 * its name, and what it costs and pays, the whole the button that takes it. Taking it ends no choice: the card or the
 * trophy above is still to pick. Regression: with no drawing of its own, the offer stood as a plain button reading "MECH".
 */
/** A bonus's tooltip: its name, and what it costs and pays. */
export const bonusTip = (b: BonusOffered): { readonly title: string; readonly line: string } => ({ title: `Bonus: ${b.name}`, line: `Give up ${b.price} for it${b.gives === null ? "" : `: ${b.gives}`}.` });

function BonusOffer(props: { readonly b: BonusOffered }) {
  const b = props.b;
  const pays = b.gives === null ? "" : `: ${b.gives}`;
  const tip = useTip(bonusTip(b));
  return (
    <ActionButton actionKey={b.k} tip={tip} attrs={thingAttr("t:bonus")} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 14px 6px 8px", minHeight: 0, maxWidth: 520, textTransform: "none", whiteSpace: "normal", textAlign: "left" }}>
      <Glyph name="liked" size={30} title="Bonus" />
      <span className="col" style={{ gap: 2, minWidth: 0 }}>
        <span data-bonus-name="" className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1.15 }}>
          {b.name}
        </span>
        <span data-bonus-pays="" className="small">{`For ${b.price}${pays}`}</span>
      </span>
    </ActionButton>
  );
}

/** A trophy offered, drawn as what it is: its picture, its name and what it does, the whole the button that keeps it. */
function TrophyOffer(props: { readonly t: TrophyOffered; readonly n: number }) {
  return <ThingOffer thing={{ picture: `relic/${props.t.relic}`, name: props.t.name, text: props.t.text }} actionKey={props.t.k} width={offerWidth(props.n)} take={{ title: `Keep ${props.t.name}`, line: "It works for the rest of the run." }} moveOn="relic" />;
}

/**
 * A line of the story said over a page between fights, whole and in its speaker's name, in the caption's inks: not a
 * caption said over the stage, so it is not cut to a caption's twelve words. Regression (the cold read, T7 r1 p1,
 * 2026-12-11): the way out cut in two captions read "Every moth's in a cage," as a line of its own.
 */
export function StoryLine(props: { readonly line: { readonly by: string; readonly text: string } }) {
  return (
    <p data-story-line="" style={{ margin: 0, flex: "none", display: "flex", alignItems: "baseline", gap: 8, maxWidth: "100%", padding: "3px 12px", borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", fontSize: "var(--fs-lg)", lineHeight: 1.3, textAlign: "center" }}>
      <span data-words="story" className="display" style={{ flex: "none", fontSize: "var(--fs-sm)", opacity: 0.85 }}>
        {props.line.by}
      </span>
      {/* A speaker's story, drawn plain: its "cell", "door" and "quiet" are the story's, not the rules' (beast-wiki
          verify r1, 2026-12-20: "back in my cell" and "pointed at the door" were marked as the cage's terms). */}
      <span data-words="story">{props.line.text}</span>
    </p>
  );
}

/**
 * A page between fights' heading: what the page is, in a few plain words, by its kind's mark. Regression (the
 * first-timer, T7 r2, 2026-12-11): the reward pages had no heading, and the Stores' trophy, with no name, read as a
 * bonus for the fight before it.
 */
export function Heading(props: { readonly glyph: GlyphName; readonly words: string }) {
  return (
    <h2 data-heading="" className="display" style={{ margin: 0, flex: "none", display: "inline-flex", alignItems: "center", gap: 10, fontSize: "var(--fs-xl)", fontWeight: "normal" }}>
      <Glyph name={props.glyph} size={30} />
      <span>{props.words}</span>
    </h2>
  );
}

/** A reward page's heading by what it offers: a card, a fight's trophy, a boss's, or the Stores' trophy (no fight's). */
export function rewardHeading(o: (Observation & { readonly wonLast?: string | null }) | null): { readonly glyph: GlyphName; readonly words: string } | null {
  if (o === null || o.screen.view !== "reward") return null;
  // Nan's three things, the run's own first choice (LN125, content `firstChoice`): under the game's words for it, never
  // as a fight's reward or the Stores'.
  const opening = wordsOf(gameAt(o)).opening;
  if (o.screen.opening === true && opening !== undefined) return { glyph: "trophy", words: opening };
  const c = o.screen.choice.choice;
  if (c === "card") return { glyph: "deck", words: "Pick a card" };
  // One trophy offered is taken or left, not picked (the looker-rules, T7 r4, 2026-12-12: "pick a trophy" over one).
  const one = o.screen.choice.options.length === 1;
  const pick = one ? "a trophy" : "pick a trophy";
  if (c === "prizeRelic") return { glyph: "stores", words: `The Stores: ${pick}` };
  // A boss's trophies are from its own room (screens.json "Boss relic choice": "one of three trophies from the boss's
  // own room, or none"), and the heading says whose.
  const room = c === "bossRelic" ? bossRoom(o) : null;
  if (room !== null) return { glyph: "boss", words: `${room}'s room: ${pick}` };
  return { glyph: "trophy", words: one ? "A trophy" : "Pick a trophy" };
}

/** The boss just beaten, by name: the fight the reward follows (`wonLast`), else the act's last stop as the plan names it. */
function bossRoom(o: Observation & { readonly wonLast?: string | null }): string | null {
  const won = o.wonLast ?? null;
  const name = won === null ? undefined : (gameAt(o).content.cases as Readonly<Record<string, { readonly name?: string } | undefined>>)[won]?.name;
  return name ?? o.run.map?.stops.find((s) => s.kind === LAST_STOP)?.name ?? null;
}

/** What Nan's picture says behind its hover: who she is, as Cell One's scene says it (story a1-home). */
export const NAN_TIP = { title: "Nan", line: "She has had Cell One for sixty years, and she keeps things." } as const;

/**
 * Nan at the bars of Cell One (art.tsx `ART.nan`): over her three things, and beside her hatch's heading. A picture,
 * never a control. Regression (G2 r1 p1, the looker-rules and the looker-screen, 2026-12-17): both pages were drawn on
 * the bare page colour with no one, so her three things came from nobody.
 */
export function NanPicture(props: { readonly w: number; readonly h: number }) {
  const tip = useTip(NAN_TIP, { focusable: false });
  return (
    <span {...tip} role="img" aria-label={NAN_TIP.title} data-nan="" style={{ width: props.w, height: props.h, flex: "none", borderRadius: "var(--radius-card)", overflow: "hidden", border: "var(--stroke) solid var(--line)", boxSizing: "border-box" }}>
      <Art artKey={ART.nan} w={props.w} h={props.h} fit="cover" />
    </span>
  );
}

/** Nan's picture over her three things: its height in the page's room, and its width. */
export function nanSize(room: { readonly w: number; readonly h: number }): { readonly w: number; readonly h: number } {
  const h = Math.round(Math.min(NAN_MOST, room.h * 0.3));
  return { w: Math.min(room.w, Math.round((h * 4) / 3)), h };
}
const NAN_MOST = 220;

/** Nan's picture beside her hatch's heading: as tall as the shop's room spares. */
export const hatchNanH = (roomH: number): number => Math.max(0, Math.min(72, Math.round(roomH * 0.09)));

/** A tier that pays on top of the cells: its label on the reward page, and its name in a sentence (the map's word for the Hard room's kind). */
export const TIER_SAID = { elite: { label: "Hard fight", said: "Hard fight" }, boss: { label: "Boss", said: "boss" } } as const;

/** All a won fight brought: what its purse gained from the fight's start. */
export const paidAll = (p: Paid): number => p.pay + (p.tier?.n ?? 0) + (p.extra ?? []).reduce((n, x) => n + x.n, 0);

/** One part of what a won fight brought past its cells: what paid it, in a sentence and as a phone's mark, and its number's place on the page. */
export type PaidPart = { readonly name: string; readonly said: string; readonly short: string; readonly glyph: GlyphName; readonly n: number; readonly field: string; readonly attrs: Readonly<Record<string, string>> };

/**
 * Every part past the cells, in the order it came: the dares won at the door, what paid as the fight closed (a trophy, the
 * room's bonus), what a Hard fight or a boss pays, and last what he gave back on this page for the room's bonus.
 */
export function paidParts(p: Paid): readonly PaidPart[] {
  const extra = (p.extra ?? []).map((x, i): PaidPart => ({ name: x.name, said: x.name, short: x.short ?? x.name, glyph: x.glyph, n: x.n, field: VALUE.paidExtra(i), attrs: { "data-paid-extra": x.name } }));
  const t = p.tier;
  const tier: readonly PaidPart[] = t === undefined ? [] : [{ name: TIER_SAID[t.of].label, said: `the ${TIER_SAID[t.of].said}`, short: TIER_SAID[t.of].label, glyph: t.of === "elite" ? "hard" : "boss", n: t.n, field: VALUE.paidTier, attrs: { "data-paid-tier": t.of } }];
  return [...extra.filter((x) => x.n >= 0), ...tier, ...extra.filter((x) => x.n < 0)];
}

/** The pay's title: all of it, and each part by what paid it. */
export function paidTitle(p: Paid): string {
  const all = paidParts(p);
  const parts = [`${p.pay} for your cells`, ...all.filter((x) => x.n >= 0).map((x) => `${x.n} for ${x.said}`)];
  const back = all.filter((x) => x.n < 0).map((x) => `, less ${-x.n} you gave for ${x.said}`).join("");
  return parts.length === 1 && back === "" ? `${p.pay} prize money for your cells` : `${paidAll(p)} prize money: ${namesOf(parts)}${back}`;
}

/**
 * The pay's sentence behind its hover: the cage's own line (words.ts `cageLine`), what each cell paid, and the tier's pay:
 * its range, and what this fight drew of it (LN540).
 */
export function paidLine(p: Paid): string {
  const each = p.cells.map((c) => `a cell of ${c.heads} pays ${c.pays}`).join(", ");
  const t = p.tier;
  const tier = t === undefined ? "" : t.lo === t.hi ? ` A ${TIER_SAID[t.of].said} pays ${t.n} more.` : ` A ${TIER_SAID[t.of].said} pays ${t.lo} to ${t.hi} more, and this one paid ${t.n}.`;
  return `${cageLine(p.mixed ? "paidMixed" : "paid", p.pay)} Here ${each}.${tier}`;
}

/**
 * What the fight just won paid for its cells (`BeastObs.paid`), under the reward page's heading, by eye: each cell's
 * heads times its heads, and the pay; the sentence behind a hover. Regression (G2 r2 p0, the looker-rules 1 and the
 * first-timer 8, 2026-12-17): the pay and the square were in the page's live region alone, so the money rose from 20 to
 * 29 with nothing drawn to say why, and the reason to shut a crowd in one door went unseen.
 */
export function CellsPaid(props: { readonly paid: Paid }) {
  const p = props.paid;
  const tip = useTip({ title: paidTitle(p), line: paidLine(p) }, { focusable: false });
  const parts = paidParts(p);
  return (
    <div {...tip} data-paid="" role="img" aria-label={paidTitle(p)} className="display" style={{ flex: "none", display: "inline-flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 12, fontSize: "var(--fs-lg)" }}>
      {p.cells.map((c, i) => (
        <span key={i} data-paid-cell={c.heads} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          {i > 0 && <span style={{ marginRight: 8 }}>+</span>}
          <Glyph name="shut" size={22} />
          <span>
            {c.heads}×{c.heads}
            {c.pays > c.heads * c.heads ? "×2" : ""}
          </span>
        </span>
      ))}
      {parts.map((x, i) => (
        <span key={`p${i}`} {...x.attrs} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ marginRight: 6 }}>{x.n < 0 ? "−" : "+"}</span>
          <span style={{ fontSize: "var(--fs-md)" }}>{x.name}</span>
          <span data-value-of={x.field}>{Math.abs(x.n)}</span>
        </span>
      ))}
      <span>=</span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: CHALK }}>
        <Glyph name="prize" size={22} />
        <span>+</span>
        <span data-value-of={parts.length === 0 ? VALUE.paid : VALUE.paidAll}>{paidAll(p)}</span>
      </span>
    </div>
  );
}

/** The widest a card offered after a fight is drawn, and what stands on the page with the cards: its lines, its pay, SKIP. */
const REWARD_W = 208;
const REWARD_REST = 200;

/**
 * The cards a fight offers, in one row, as large as the page's room holds up to `REWARD_W`. Regression (seen on the
 * pages, 2026-12-22): they stood 152 px wide on a page 1440 wide, their words at 11 to 13 px, with nothing else on it.
 */
export function rewardSize(n: number, room: { readonly w: number; readonly h: number }): { readonly w: number; readonly h: number; readonly perRow: number } {
  const across = (room.w - (n - 1) * 8) / Math.max(1, n);
  const w = Math.floor(Math.min(REWARD_W, across, (room.h - REWARD_REST) / ASPECT));
  return { w, h: Math.round(w * ASPECT), perRow: n };
}

function Reward(props: Dressed) {
  const parts = rewardParts(props.model);
  const o = pageObs(props.model);
  // The room's way out, said over the reward page as the video's captions (the looker-rules, T7 r1 p1, 2026-12-11: no
  // fight's close reached the screen). G2: not over a boss's trophies (core rewards.ts offers them first), only over its
  // card reward after them: the Counting Man's close, his room's heading and three trophies held about 40 words against
  // the reward page's 30.
  const close = o?.screen.view === "reward" && o.screen.choice.choice === "bossRelic" ? null : closing(o);
  const head = rewardHeading(o);
  const opening = o?.screen.view === "reward" && o.screen.opening === true;
  return (
    <Page {...props} region="reward">
      {(room) => (
        <>
          {close !== null && <StoryLine line={close} />}
          {opening && <NanPicture {...nanSize(room)} />}
          {head !== null && <Heading glyph={head.glyph} words={head.words} />}
          {o?.paid !== undefined && <CellsPaid paid={o.paid} />}
          {parts.cards.length > 0 && <CardRows zone={ZONE.reward} o={o} cards={parts.cards} size={rewardSize(parts.cards.length, room)} />}
          {o !== null && parts.cards.length > 0 && <BagLine o={o} by={1} said style={{ maxWidth: 560, flex: "none" }} />}
          {parts.trophies.length > 0 && (
            <div data-region="options" className="row" style={{ width: "100%", gap: 18, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap" }}>
              {parts.trophies.map((t) => (
                <TrophyOffer key={t.relic} t={t} n={parts.trophies.length} />
              ))}
            </div>
          )}
          {parts.bonus.length > 0 && (
            <div data-region="bonus" className="row" style={{ justifyContent: "center", gap: 10, flex: "none" }}>
              {parts.bonus.map((b) => (
                <BonusOffer key={b.k ?? b.name} b={b} />
              ))}
            </div>
          )}
          <Plain legal={parts.plain} offered={parts.trophies.length} />
        </>
      )}
    </Page>
  );
}

// ---- Nan's hatch (the shop) ---------------------------------------------------------------------------------------------

/** A card for sale: its price, and `full` where it is at her half price (LN538): the price it would be, struck out. */
type ForSale = Offered & { readonly price: number; readonly sold: boolean; readonly full?: number };
type TrophyForSale = TrophyOffered & { readonly price: number; readonly sold: boolean };

/**
 * The shop's controls: each card for sale, on her first shelf (`cards`) and on her own (`own`: core `FenceView.secondShelf`,
 * cards only she sells; LN538, 2026-12-19), each trophy, each card of the deck she would take out, and leaving.
 */
export function shopParts(m: Model): { readonly cards: readonly ForSale[]; readonly own: readonly ForSale[]; readonly trophies: readonly TrophyForSale[]; readonly removal: number | null; readonly remove: readonly Offered[]; readonly plain: readonly Legal<Shape>[] } {
  const o = pageObs(m);
  const legal = m.legal;
  if (o === null || o.screen.view !== "fence") return { cards: [], own: [], trophies: [], removal: null, remove: [], plain: [...legal] };
  const s = o.screen;
  const sale = (c: FenceView["cards"][number], uid: number): ForSale => ({ card: c.card, uid, price: c.price, sold: c.sold, k: c.sold ? null : keyOf(legal, (a) => a.t === "buyCard" && a.card === c.card.card) });
  // Her first shelf's card at half price (core `fence.halfPrice`; LN538, LN541): its price under the one its rarity lists.
  const listed = gameAt(o).content.economy.cardPrice as Readonly<Record<string, number | undefined>>;
  const cards = s.cards.map((c, i) => {
    const full = listed[c.card.rarity];
    return { ...sale(c, 2000 + i), ...(full !== undefined && c.price < full ? { full } : {}) };
  });
  const own = (s.secondShelf ?? []).map((c, i) => sale(c, 2100 + i));
  const trophies = s.relics.map((r) => ({ relic: r.relic, name: r.name, text: r.text, price: r.price, sold: r.sold, k: r.sold ? null : keyOf(legal, (a) => a.t === "buyRelic" && a.relic === r.relic) }));
  const remove = s.removalUsed ? [] : o.run.deck.map((c) => ({ card: c, uid: c.uid, k: keyOf(legal, (a) => a.t === "removeCard" && a.card === c.uid) }));
  return { cards, own, trophies, removal: s.removalUsed ? null : s.removalPrice, remove, plain: leftOver(legal, [...cards.map((c) => c.k), ...own.map((c) => c.k), ...trophies.map((t) => t.k), ...remove.map((r) => r.k)]) };
}

/**
 * Her own shelf's caption (LN538, 2026-12-19; the owner: a shop's cards "a wider and different selection worth paying
 * for"): the words over the cards only she sells, what they mean in its tooltip.
 */
export const OWN_SHELF = { title: "Only at Nan's", line: "Cards no fight gives you. Any deck can use them." } as const;
const OWN_CAPTION_H = 22;
/** The caption's room over the shelf, clear of the rarity tags pinned over its cards' tops. */
const OWN_CAPTION_GAP = 14;

function OwnCaption() {
  const tip = useTip(OWN_SHELF, { focusable: false });
  return (
    <span {...tip} className="small" data-own-caption="" style={{ height: OWN_CAPTION_H, lineHeight: `${OWN_CAPTION_H}px`, flex: "none" }}>
      {OWN_SHELF.title}
    </span>
  );
}

/**
 * A card for sale on a shelf: an empty space marked sold once bought, else the card, its price under it; at her half
 * price (LN538, LN541, 2026-12-19: Spire's shop puts one card on sale), marked "Half price" on a slip at its top, its
 * full price struck out before its price.
 */
function SaleCard(props: { readonly c: ForSale; readonly o: Observation; readonly w: number; readonly h: number }) {
  const c = props.c;
  if (c.sold) return <SoldSpace w={props.w} h={props.h + PRICE_H + 4} what={c.card.name} />;
  const button = <CardButton card={c.card} uid={c.uid} o={props.o} k={c.k} zone="shop" w={props.w} h={props.h} reason={notNow(c.sold, c.price, props.o.run.gold)} under={<Price n={c.price} full={c.full} />} />;
  if (c.full === undefined) return button;
  return (
    <span style={{ position: "relative", display: "inline-flex" }}>
      {button}
      <HalfMark />
    </span>
  );
}

/** The words over a card at her half price (LN538): a slip on its top edge. A picture, never a control. */
export const HALF_PRICE = "Half price";
/**
 * How far the slip stands over its card's top edge, clear of the name under it. Regression (seen on the pages,
 * 2026-12-22): it stood 10 px over, and hid the first line of a name of two lines ("CUT TO" of Cut to Black).
 */
const HALF_OVER = 18;

function HalfMark() {
  return (
    <span data-half-price="" className="display" style={{ position: "absolute", left: "50%", top: -HALF_OVER, transform: "translateX(-50%)", whiteSpace: "nowrap", padding: "1px 8px", lineHeight: 1.25, borderRadius: 999, background: "var(--paper)", color: "var(--ink)", border: "var(--stroke) solid var(--ink)", fontSize: "var(--fs-sm)", pointerEvents: "none" }}>
      {HALF_PRICE}
    </span>
  );
}

/** Why a thing for sale cannot be bought now. */
/**
 * Why a thing for sale cannot be bought now: sold, or out of reach, said as what it costs and what he has (LN538, LN541,
 * 2026-12-19: three trophies, each drawn with its price; one out of reach says what it costs and what the player has).
 */
export const notNow = (sold: boolean, price: number, gold: number): string => (sold ? "Sold." : `It costs ${price} prize money, and you have ${gold}.`);

/** A trophy for sale: its picture, name and price, what it does when pointed at; the button that buys it. */
function TrophySale(props: { readonly t: TrophyForSale; readonly gold: number }) {
  const t = props.t;
  const short = notNow(t.sold, t.price, props.gold);
  const tip = useTip({ title: `${t.name}: ${t.price} prize money`, line: t.text });
  const why = useTip({ title: `${t.name}: ${t.price} prize money`, line: `${short} ${t.text}` });
  // One that cannot be bought says why behind a hover on it, as a card for sale does: a disabled button takes no hover in
  // some browsers. Regression (the first-timer, T7 r2, 2026-12-11): a trophy he could not afford was dashed, and its
  // hover said nothing of why. The button inside says the same, since the shell opens the innermost tooltip under the
  // pointer: the looker-rules and the first-timer (T7 r6, 2026-12-12) read only "Not enough prize money." there.
  if (t.k === null)
    return (
      <NotNow title={`${t.name}: ${t.price} prize money`} why={`${short} ${t.text}`}>
        <TrophySaleButton t={t} tip={why} reason={short} />
      </NotNow>
    );
  return <TrophySaleButton t={t} tip={tip} reason={short} />;
}

function TrophySaleButton(props: { readonly t: TrophyForSale; readonly tip: ReturnType<typeof useTip> | undefined; readonly reason: string }) {
  const t = props.t;
  const tip = props.tip;
  return (
    <ActionButton actionKey={t.k} reason={props.reason} tip={tip} attrs={thingAttr(trophyPage(t.relic))} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 12px 6px 6px", minHeight: 0, width: TROPHY_W, textTransform: "none", whiteSpace: "normal", textAlign: "left", ...(t.k === null ? { opacity: 0.5, filter: "grayscale(0.5)" } : {}) }}>
      <span aria-hidden="true" style={{ width: 52, height: 52, flex: "none", borderRadius: "var(--radius)", overflow: "hidden" }}>
        <Art artKey={`relic/${t.relic}`} w={52} h={52} fit="contain" />
      </span>
      <span className="col" style={{ gap: 2, minWidth: 0 }}>
        <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1.15 }}>
          {t.name}
        </span>
        <Price n={t.price} />
      </span>
    </ActionButton>
  );
}

/** The goods' cards at most this wide, the gap between two, and the room under each for its price. */
const GOODS_W = 164;
const GOODS_GAP = 10;
const PRICE_H = 24;
/** A trophy for sale's width, and the gap between a row's parts. */
const TROPHY_W = 220;
const ROW_GAP = 18;
/** A trophy for sale's height, and its column's for `n` of them. */
const TROPHY_H = 64;
const trophiesH = (n: number): number => (n === 0 ? 0 : n * TROPHY_H + (n - 1) * 10);

/**
 * A card or a trophy sold: its place on the shelf left empty, with SOLD chalked in it, so it never looks like one he only
 * cannot afford. Regression (the looker-screen, T7 r3, 2026-12-12): a card bought faded exactly as one he could not afford,
 * and only its hover said "Sold."
 */
function SoldSpace(props: { readonly w: number; readonly h: number; readonly what: string }) {
  const tip = useTip({ title: `${props.what}: sold`, line: "You bought it. It's in your deck now." });
  return (
    <span {...tip} data-sold="" role="img" aria-label={`${props.what}: sold`} className="display" style={{ width: props.w, height: props.h, flex: "none", display: "grid", placeItems: "center", boxSizing: "border-box", border: `var(--stroke) dashed var(--line)`, borderRadius: "var(--radius-card)", color: CHALK, fontSize: "var(--fs-lg)" }}>
      Sold
    </span>
  );
}

/** The shop's heading, as every page between fights has one (the looker-screen and the first-timer, T7 r3). */
export const SHOP_HEADING = "The Shop";
const HEADING_H = 34;

/**
 * The goods' cards on the shop's page: as wide as `GOODS_W`, narrower where the room's height, less what else stands on
 * the page (`rest`), does not hold a row of them for each shelf, or where its width does not hold the longest row: `row`'s
 * cards and what stands `beside` them. Regression (seen on the pages, 2026-12-22): at 1728 by 934 they stood 128 px wide
 * with the page's lower third empty, their words at 11 px.
 */
export function goodsSize(room: { readonly w: number; readonly h: number }, rest: number, shelves: number, row: { readonly cards: number; readonly beside: number }): { readonly w: number; readonly h: number } {
  const each = (room.h - rest) / Math.max(1, shelves) - PRICE_H - 4;
  const across = (room.w - row.beside - (row.cards - 1) * GOODS_GAP) / Math.max(1, row.cards);
  const h = Math.max(60, Math.min(Math.round(GOODS_W * ASPECT), Math.floor(across * ASPECT), Math.floor(each)));
  return { w: Math.round(h / ASPECT), h };
}


/**
 * The shop's page stands from its top, so a part that goes below (the take-out row once a card is out) moves nothing
 * above it. Regression (the looker-screen, T7 r4, 2026-12-12): with the take-out row gone, the shelf was centred again
 * and dropped about 180 px at 1024, away from where the player was buying.
 */
export const SHOP_BODY: CSSProperties = { justifyContent: "flex-start" };

/** The height a line of the story takes over a page between fights (`StoryLine`: one row at --fs-lg, its padding). */
const STORY_LINE_H = 32;

/** The act's home scene whose line of Nan's the act's first hatch says (story 6.4): her prices are up in Act 2. */
const NAN_SAYS: Readonly<Record<number, string>> = { 2: "a2-home" };

/**
 * What Nan calls up the shaft as an act's first hatch opens (story 6.4: "Her prices go up in Act 2: 'There's a breach
 * on.'"): her line of the act's home scene, as the bible writes it, said at that act's first Shop room alone. Null at
 * any other hatch and in an act she says nothing of her prices.
 */
export function nanSays(o: Observation): { readonly by: string; readonly text: string } | null {
  const scene = NAN_SAYS[o.run.act];
  if (scene === undefined || !firstHatch(o)) return null;
  const line = story.scenes.find((s) => s.key === scene)?.lines?.find((l) => l.by === "trader");
  return line === undefined ? null : { by: speakerName("trader"), text: line.text };
}

/** Whether the hatch he stands at is the act's first: no other Shop room of the act's plan is behind him. */
function firstHatch(o: Observation): boolean {
  const map = o.run.map;
  const kinds = gameAt(o).content.map?.kinds ?? {};
  return map === undefined || !map.stops.some((s) => s.id !== map.at && s.been === "taken" && kinds[s.kind]?.does.does === "fence");
}

function Shop(props: Dressed) {
  const parts = shopParts(props.model);
  // The card taken out, by name, for the take-out's place once it is done (the page keeps no word of which: the engine's
  // shop says only that its removal is used).
  const [gone, setGone] = useState<string | null>(null);
  return (
    <Page {...props} region="fence" style={SHOP_BODY}>
      {(room, o) => {
        if (o.screen.view !== "fence") return null;
        const head = 28;
        const leave = parts.plain.length > 0 ? 44 : 0;
        const nan = nanSays(o);
        const face = hatchNanH(room.h);
        const own = parts.own.length > 0;
        // Two rows of wares (LN538, LN539): the five a fight could offer and the trophies; her own shelf, under its
        // caption, and her take-out's offer. His deck is drawn only once the offer is pressed, over her page.
        const fixed = leave + head + Math.max(HEADING_H, face) + 3 * GAP + (nan === null ? 0 : STORY_LINE_H + GAP) + OWN_CAPTION_H + OWN_CAPTION_GAP;
        const row = { cards: parts.cards.length, beside: parts.trophies.length > 0 ? TROPHY_W + ROW_GAP : 0 };
        const even = goodsSize(room, fixed, 2, row);
        // The first row is as tall as its trophies' column where that is taller than its cards (three trophies, LN541).
        const tall = trophiesH(parts.trophies.length);
        const goods = tall > even.h + PRICE_H + 4 ? goodsSize({ w: room.w, h: room.h - tall }, fixed, 1, row) : even;
        const offer = takeOutOffer(o.screen, parts, o.run.gold);
        const opened = props.model.removing === true && offer === "open";
        return (
          <>
            <div className="col" inert={opened} aria-hidden={opened ? true : undefined} style={{ alignItems: "center", gap: GAP, flex: "none", width: "100%" }}>
              {nan !== null && <StoryLine line={nan} />}
              <div className="row" style={{ gap: 14, alignItems: "center", flex: "none" }}>
                {face >= 40 && <NanPicture w={Math.round((face * 4) / 3)} h={face} />}
                <Heading glyph="shop" words={SHOP_HEADING} />
                <BagLine o={o} by={1} />
              </div>
              <div className="row" style={{ gap: ROW_GAP, alignItems: "flex-start", justifyContent: "center", flexWrap: "nowrap", flex: "none", marginTop: HALF_OVER - GAP }}>
                <div className="row" data-zone="shop" data-glide="" style={{ gap: GOODS_GAP, flexWrap: "nowrap" }}>
                  {parts.cards.map((c) => (
                    <SaleCard key={c.uid} c={c} o={o} w={goods.w} h={goods.h} />
                  ))}
                </div>
                {parts.trophies.length > 0 && (
                  <div data-region="options" className="col" style={{ gap: 10 }}>
                    {parts.trophies.map((t) => (t.sold ? <SoldSpace key={t.relic} w={TROPHY_W} h={TROPHY_H} what={t.name} /> : <TrophySale key={t.relic} t={t} gold={o.run.gold} />))}
                  </div>
                )}
              </div>
              <div className="row" style={{ gap: ROW_GAP, alignItems: "flex-end", justifyContent: "center", flexWrap: "nowrap", flex: "none" }}>
                {own && (
                  <div className="col" style={{ alignItems: "center", gap: OWN_CAPTION_GAP, flex: "none" }}>
                    <OwnCaption />
                    <div className="row" data-zone="own" data-glide="" style={{ gap: GOODS_GAP, flexWrap: "nowrap" }}>
                      {parts.own.map((c) => (
                        <SaleCard key={c.uid} c={c} o={o} w={goods.w} h={goods.h} />
                      ))}
                    </div>
                  </div>
                )}
                <TakeOutOffer offer={offer} n={o.screen.removalPrice} gold={o.run.gold} ends={removalEnds(o.screen, o.run.gold, gameAt(o))} gone={gone} w={goods.w} h={goods.h} send={props.send} />
              </div>
              <Plain legal={parts.plain} />
            </div>
            {opened && parts.removal !== null && <RemovalDeck n={parts.removal} ends={removalEnds(o.screen, o.run.gold, gameAt(o))} cards={parts.remove} o={o} room={room} radius={props.dress?.frame.radius ?? 0} send={props.send} onTaken={setGone} />}
          </>
        );
      }}
    </Page>
  );
}

/**
 * What Nan's take-out offer is now (LN539): to be opened, out of reach of his prize money, with no card of his deck she
 * would take, or used on this visit.
 */
export type TakeOutState = "open" | "short" | "none" | "used";

export function takeOutOffer(f: FenceView, parts: Pick<ReturnType<typeof shopParts>, "remove">, gold: number): TakeOutState {
  if (f.removalUsed) return "used";
  if (gold < f.removalPrice) return "short";
  return parts.remove.some((r) => r.k !== null) ? "open" : "none";
}

/** The tooltip on Nan's take-out offer, by what it is now (LN539, 2026-12-19). */
export function takeOutOfferTip(offer: TakeOutState, n: number, gold: number, ends: boolean, gone: string | null = null): { readonly title: string; readonly line: string } {
  const title = `Take a card out: ${n} prize money`;
  if (offer === "used") return { title: takenOutWords(gone), line: "Nan takes one card out a visit, and she has." };
  if (offer === "short") return { title, line: `${notNow(false, n, gold)} Nan takes one card of your deck out for good.` };
  if (offer === "none") return { title, line: "Nan keeps every card of your deck in: every deck needs them." };
  return { title, line: `Opens your deck. Pick the card Nan takes out for good, or go back with nothing taken.${ends ? " Then nothing here is left that you can pay for, so your visit ends." : ""}` };
}

/** The message Nan's take-out offer sends, and its Back's (LN539). */
export const OPEN_TAKE_OUT: Msg = { t: "removing", open: true };
export const SHUT_TAKE_OUT: Msg = { t: "removing", open: false };

/**
 * Nan's take-out offer (LN539, 2026-12-19; the owner: "card removal (should only show your deck when you click and
 * should allow you to back out)"): at a ware's size beside her own shelf, its glyph, its words and its price; a press
 * opens his deck over her page (`RemovalDeck`), and nothing is taken until a card of it is picked and taken out. Out of
 * reach, or with no card she would take, it says why; used on this visit, it says which card went. Where taking a card
 * out leaves nothing here to pay for, it says the visit ends (ask T5-shop-remove-ends, the template's). Regression: his
 * whole deck was laid out under her shelves at every visit, the first click of it a pick for her take-out, with no way
 * to look at the shop without it.
 */
function TakeOutOffer(props: { readonly offer: TakeOutState; readonly n: number; readonly gold: number; readonly ends: boolean; readonly gone: string | null; readonly w: number; readonly h: number; readonly send: Props["send"] }) {
  const { offer, n } = props;
  const words = takeOutOfferTip(offer, n, props.gold, props.ends, props.gone);
  const tip = useTip(words);
  const used = offer === "used";
  const box = (
    <span className="col" data-take-out={offer} {...(used ? { "data-taken-out": "" } : {})} style={{ width: props.w, height: props.h, boxSizing: "border-box", alignItems: "center", justifyContent: "center", gap: 8, padding: 8, borderRadius: "var(--radius-card)", border: "var(--stroke) dashed var(--line)", opacity: offer === "open" ? 1 : 0.6, textAlign: "center" }}>
      <Glyph name="discard" size={Math.round(Math.min(40, props.w * 0.36))} />
      <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1.15 }}>
        {used ? takenOutWords(props.gone) : "Take a card out"}
      </span>
      {props.ends && offer === "open" && (
        <span className="small" data-removal-ends="true">
          {ENDS_VISIT}
        </span>
      )}
    </span>
  );
  const button = (
    <UiButton control={CONTROL.takeOutOpen} label="Take a card out" tip={tip} disabled={offer !== "open"} onClick={() => props.send({ kind: "local", msg: OPEN_TAKE_OUT })} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      {box}
      <span style={{ visibility: used ? "hidden" : undefined }}>
        <Price n={n} />
      </span>
    </UiButton>
  );
  return offer === "open" ? button : <NotNow title={words.title} why={words.line}>{button}</NotNow>;
}

/**
 * His deck opened over Nan's hatch for her take-out (LN539, 2026-12-19): what to do, the deck to pick from and the take-out
 * (`TakeOut`: a card picked, then taken out, or dragged onto it), and Back, which shuts it with no card taken out and no
 * prize money spent, as Escape does (slice.tsx `cancel`). Her page stands under it, inert.
 */
function RemovalDeck(props: { readonly n: number; readonly ends: boolean; readonly cards: readonly Offered[]; readonly o: Observation; readonly room: { readonly w: number; readonly h: number }; readonly radius: number; readonly send: Props["send"]; readonly onTaken: (name: string) => void }) {
  const backTip = useTip({ title: "Back", line: "Shut your deck. Nothing is taken out and no prize money is spent." });
  const size = fitCards(props.cards.length, props.room.w, props.room.h - REMOVAL_REST, 96);
  return (
    <div data-region="removal" className="col" style={{ position: "absolute", inset: 0, zIndex: 2, alignItems: "center", justifyContent: "center", gap: GAP, padding: PAD, boxSizing: "border-box", borderRadius: props.radius, background: "var(--ground)", color: "var(--paper)" }}>
      <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-xl)", lineHeight: 1.2, textAlign: "center" }}>
        {`Pick the card Nan takes out of your deck, for ${props.n} prize money.`}
      </h2>
      <BagLine o={props.o} by={-1} />
      <TakeOut n={props.n} ends={props.ends} cards={props.cards} o={props.o} size={size} send={props.send} onTaken={props.onTaken} />
      <UiButton control={CONTROL.takeOutBack} tip={backTip} onClick={() => props.send({ kind: "local", msg: SHUT_TAKE_OUT })}>
        Back
      </UiButton>
    </div>
  );
}

/** What stands on the opened deck beside its cards: its heading, the bag's line, the take-out's row, the deck's word, Back, the gaps. */
const REMOVAL_REST = 40 + 24 + 36 + 18 + 44 + 6 * GAP + 2 * PAD;

/** The height of the word over the shop's deck row. */
const DECK_LABEL_H = 18;

/** The drop target a card of the deck is dragged onto to go (page.ts `data-drop`): the take-out control. */
const BIN = TAKE_OUT;

/**
 * Whether taking a card out leaves nothing here the player can pay for, so the visit ends with it (core run/fence.ts
 * `leaveIfOneWay`: on a map, and on a lead board that goes straight on). The removal says so before it is pressed (ask
 * beast T5-shop-remove-ends: the visit ended with no word, the player meaning to buy after). The template's, kept.
 */
export function removalEnds(f: FenceView, gold: number, g: Game = game): boolean {
  if (f.removalUsed || g.content.economy.fence.stays === "open" || !(onMap(g) || g.content.oneWay === "on")) return false;
  const left = gold - f.removalPrice;
  // Both shelves, as core's `fenceActions` reads them (`cardsForSale`). Regression (core-eco's report, de770c7ac): it read
  // her first shelf alone, so with a card of her own shelf in reach it said the visit ended, and the visit went on.
  return !cardsForSale(f).some(({ slot }) => !slot.sold && slot.price <= left) && !f.relics.some((r) => !r.sold && r.price <= left);
}

/** What the take-out says under its price where it ends the visit. */
export const ENDS_VISIT = "Ends your visit";

/**
 * Why a kept card stays (synthesis 2.2: "Nan never takes them out, so every deck can always build a cage, calm it, and
 * frighten what is in the room"), by the card's kind, in her hatch's words to him.
 */
const KEPT_WHY: Readonly<Record<string, string>> = {
  [kindId("put_up_bars")]: "Nan keeps your last one in: every deck needs bars for the cage.",
  [kindId("duck")]: "Nan keeps your last one in: every deck needs a way to calm a thing that's too scared, even if it only calms it halfway.",
  [kindId("hello")]: "Nan keeps your last one in: every deck needs a way to frighten the whole room.",
};

/**
 * Why Nan will not take a card of his deck out while she takes others (core run/fence.ts `removable`; LN169 (1), LN185
 * (2): "say on the shop page why Duck is not on the take-out list"): a kept card, or his last card aimed at a thing.
 * Null for a card she takes, and for every card while she takes none (the take-out not affordable).
 */
export function keptWhy(card: Pick<CardFaceView, "card">, k: ActionKey | null, anyOut: boolean, g: Game = game): string | null {
  if (k !== null || !anyOut) return null;
  const def = g.content.cards[card.card] as { readonly kept?: unknown; readonly type?: string } | undefined;
  if (def?.kept !== undefined && def.kept !== false) return KEPT_WHY[card.card as string] ?? "Nan keeps your last one in: every deck needs it.";
  // Core rule 126: never his last card aimed at a thing (the chassis's last Attack).
  if (def?.type === "attack") return "Nan keeps it in your deck: it's the last card you can aim at a thing.";
  return "Nan keeps it in your deck: every deck needs it.";
}

/** The line under his deck's row where Nan keeps some of it, so why is said at rest and not only behind a hover. */
// G2 r1 (integrator, 2026-12-17): "Nan keeps the greyed cards in" lost its first words. With Nan's Act 2 line over the
// same page, the first hatch of the Offices read 41 words at rest at 1440 by 900 against the service budget of 40.
export const KEPT_LINE = "Greyed cards stay in: every deck needs them.";

/**
 * The key the take-out control sends: the removal of the card picked, or null while none is (a card of the deck is
 * picked first, then taken out).
 */
export function takeOutKey(cards: readonly Offered[], picked: number | null): ActionKey | null {
  return cards.find((c) => c.uid === picked)?.k ?? null;
}

/**
 * What a press on a card of his deck at Nan's hatch does, after its words. Regression (G2 r1 p1, the looker-rules,
 * 2026-12-17): its hover was the card's text alone, and only TAKE A CARD OUT's said, once a card was picked, what the
 * press had done.
 */
export const pickOutLine = (picked: boolean): string => (picked ? "Click it again to keep it." : "Click it to pick it for Take out, or drag it there.");

/** What the take-out's offer says once it is done: the card by name where the page saw it go. */
export const takenOutWords = (gone: string | null): string => (gone === null ? "A card is taken out" : `${gone} is taken out`);

/**
 * The take-out's tooltip: before a pick, how to use it; once a card is picked, what a click does with it. Regression (the
 * looker-screen, T7 r7, 2026-12-12): with Surprise! picked the button said "Take out Surprise!" and its tip still said
 * "Pick a card of your deck, then take it out here."
 */
export function takeOutTip(picked: string | null, n: number, ends = false): { readonly title: string; readonly line: string } {
  const after = ends ? " Then nothing here is left that you can pay for, so your visit ends." : "";
  if (picked === null) return { title: `Take a card out: ${n} prize money`, line: `Pick a card of your deck, then take it out here. It goes for good.${after}` };
  return { title: `Take out ${picked} for ${n} prize money`, line: `Click to take ${picked} out of your deck for good, or pick another card first.${after}` };
}

/**
 * Taking a card of the deck out: the deck drawn small, each card picked by a click, and the take-out control, which
 * takes the card picked out for its price; or a card dragged onto that control. Regression (the first-timer, T7 r1 p1,
 * 2026-12-11): each card of the deck was the button that took it out, so one click to look at a card deleted it, with
 * no word at rest and no undo.
 */
function TakeOut(props: { readonly n: number; readonly ends: boolean; readonly cards: readonly Offered[]; readonly o: Observation | null; readonly size: { readonly w: number; readonly h: number; readonly perRow: number }; readonly send: Props["send"]; readonly onTaken?: (name: string) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const { w, h, perRow } = props.size;
  const key = takeOutKey(props.cards, picked);
  const name = props.cards.find((c) => c.uid === picked);
  const title = name === undefined ? null : faceOf(name.card, name.uid, props.o).title;
  const tip = useSaid(takeOutTip(title, props.n, props.ends));
  // Nan takes a card out only where the prize money covers it; while she takes none, no card is greyed for being kept.
  const anyOut = props.cards.some((c) => c.k !== null);
  const g = gameAt(props.o);
  const kept = props.cards.some((c) => keptWhy(c.card, c.k, anyOut, g) !== null);
  return (
    <>
      {/* Where the take-out leaves nothing to pay for, the visit ends with it: said beside it before it is pressed (the
          template's, ask T5-shop-remove-ends), on its own row, so the deck row below keeps round 1's room. */}
      <span className="row" style={{ gap: 12, alignItems: "center", flexWrap: "nowrap", flex: "none" }}>
        <ActionButton actionKey={key} reason={anyOut ? "Pick a card of your deck first." : "Not enough prize money."} tip={tip} attrs={{ "data-drop": BIN }} control="take-out" onPressed={() => title !== null && props.onTaken?.(title)} style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 36, padding: "2px 14px", flex: "none", textTransform: "none", fontSize: "var(--fs-md)" }}>
          <Glyph name="discard" size={22} />
          <span className="display">{title === null ? "Take a card out" : `Take out ${title}`}</span>
          <Price n={props.n} />
        </ActionButton>
        {props.ends && (
          <span className="small" data-removal-ends="true">
            {ENDS_VISIT}
          </span>
        )}
      </span>
      {/* The row is his own deck, not more for sale (the first-timer, T7 r4, 2026-12-12: it had no word); where Nan keeps
          some of it, why, on the same line (LN169 (1): "say on the shop page why Duck is not on the take-out list"). */}
      <span className="row" style={{ gap: 10, height: DECK_LABEL_H, alignItems: "center", flexWrap: "nowrap", flex: "none" }}>
        <span className="small" data-deck-row="" style={{ height: DECK_LABEL_H, lineHeight: `${DECK_LABEL_H}px` }}>
          Your deck
        </span>
        {kept && (
          <span className="small" data-kept-line="" style={{ height: DECK_LABEL_H, lineHeight: `${DECK_LABEL_H}px` }}>
            {KEPT_LINE}
          </span>
        )}
      </span>
      <div className="row" data-zone="remove" data-glide="" style={{ justifyContent: "center", gap: 8, width: evenRow(props.cards.length, perRow) * (w + 8) - 8, flex: "none" }}>
        {props.cards.map((c) => {
          const face = faceOf(c.card, c.uid, props.o);
          const why = keptWhy(c.card, c.k, anyOut, g);
          const button = (
            // Each its own name (`pick-out:<uid>`): the resize sweep tells controls of one name apart by their order,
            // which shifts while a neighbour glides, and read the row as jumping (gfx:input, T7 r1 p1).
            <UiButton key={c.uid} control={`pick-out:${c.uid}`} label={`Pick ${face.title}`} selected={picked === c.uid} disabled={c.k === null} onClick={() => setPicked((p) => (p === c.uid ? null : c.uid))} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", ...(why === null ? {} : { opacity: 0.5, filter: "grayscale(0.6)" }) }}>
              <SmallFace
                card={c.card}
                uid={c.uid}
                o={props.o}
                w={w}
                h={h}
                zone="remove"
                selected={picked === c.uid}
                {...(c.k === null ? {} : { does: pickOutLine(picked === c.uid) })}
                onPointerDown={(e) => {
                  const k = c.k;
                  if (k === null) return;
                  startDrag({ uid: c.uid, from: "remove", event: e.nativeEvent, card: designRect(e.currentTarget), blocked: () => false, onDrop: (_card, target) => (target === BIN ? (props.onTaken?.(face.title), props.send({ kind: "act", key: k }), "taken") : "none") });
                }}
              />
            </UiButton>
          );
          // A card Nan keeps says why behind a hover on it, as a thing he cannot afford does: a disabled button takes
          // no hover in some browsers (LN169 (1), LN185 (2)).
          return why === null ? (
            button
          ) : (
            <NotNow key={c.uid} title={face.title} why={why} kept>
              {button}
            </NotNow>
          );
        })}
      </div>
      <DragLayer faceOf={(uid) => { const c = props.cards.find((x) => x.uid === uid); return c === undefined ? null : small(faceOf(c.card, c.uid, props.o), w); }} />
    </>
  );
}

// ---- Ruth's page (a card made better) -----------------------------------------------------------------------------------

/** Ruth's page: each card of the deck she can make better, drawn as it will be, and done. */
export function studyParts(m: Model): { readonly cards: readonly Offered[]; readonly plain: readonly Legal<Shape>[] } {
  const o = pageObs(m);
  const legal = m.legal;
  const cards = o?.screen.view === "study" ? o.screen.upgrades.map((c) => ({ card: c, uid: c.uid, k: keyOf(legal, (a) => a.t === "upgrade" && a.card === c.uid) })) : [];
  return { cards, plain: leftOver(legal, cards.map((c) => c.k)) };
}

/** A place on Ruth's page: a card she can make better, or one made better on this visit, as the deck holds it now. */
export type StudyPlace = Offered & { readonly made: boolean };

/**
 * The places of Ruth's page: each card she could make better as the page opened keeps its own until the page is left.
 * Regression (a first-time player, 2026-12-22, shots 0143 and 0144): a card made better left the row, the cards after it
 * slid into its place, and a second press at the same spot made another card better than the one meant.
 */
export function studyPlaces(first: readonly number[], cards: readonly Offered[], o: Observation | null): readonly StudyPlace[] {
  const now = new Map(cards.map((c) => [c.uid, c] as const));
  const uids = [...first, ...cards.map((c) => c.uid).filter((uid) => !first.includes(uid))];
  return uids.flatMap((uid): StudyPlace[] => {
    const c = now.get(uid);
    if (c !== undefined) return [{ ...c, made: false }];
    const card = o?.run.deck.find((x) => x.uid === uid);
    return card === undefined ? [] : [{ card, uid, k: null, made: true }];
  });
}

/** The page's places, held from its first drawing on (`studyPlaces`). */
export function useStudyPlaces(cards: readonly Offered[], o: Observation | null): readonly StudyPlace[] {
  const [first] = useState(() => cards.map((c) => c.uid));
  return studyPlaces(first, cards, o);
}

/** The mark on a card made better on this visit: the raised face's glyph on his chalk, as a hand card's (fight.tsx `BetterMark`). */
export function MadeMark(props: { readonly style?: CSSProperties }) {
  return (
    <span data-made-better="" aria-hidden="true" style={{ position: "absolute", left: "50%", top: -10, transform: "translateX(-50%)", display: "inline-flex", alignItems: "center", height: 24, borderRadius: 12, padding: "0 7px", background: "var(--focus)", color: "var(--paper)", pointerEvents: "none", zIndex: 2, ...props.style }}>
      <Glyph name="raised" size={20} />
    </span>
  );
}

/** What a card made better on this visit says. */
export const madeTip = (face: { readonly title: string; readonly text: string }): { readonly title: string; readonly line: string } => ({ title: `Made better: ${face.title}`, line: face.text });

/**
 * What a card on Ruth's page is now, for its hover beside what it will be: its face in the deck. Regression (the lookers,
 * T7 r2, 2026-12-11): the page drew each card only as it would become ("Surprise!+ ... Frighten it 7"), with nothing
 * saying it was 5.
 */
export function wasOf(o: Observation | null, uid: number): { readonly title: string; readonly line: string } | null {
  const now = o?.run.deck.find((c) => c.uid === uid);
  if (now === undefined) return null;
  const face = faceOf(now, uid, o);
  return { title: `Now: ${face.title}`, line: face.text };
}

/** His own reading's picture over Ruth's page while she is held: its height in the page's room, and its width. */
export function readingSize(room: { readonly w: number; readonly h: number }): { readonly w: number; readonly h: number } {
  const h = Math.round(Math.min(READING_MOST, room.h * 0.24));
  return { w: Math.min(room.w, Math.round((h * 16) / 9)), h };
}
const READING_MOST = 160;

/**
 * His own reading while Ruth is held (story 6.4: "While she is held in Act 2 he reads it himself, with the book upside
 * down"): its picture over the page, what it is behind its hover. A picture, never a control; the cards are the same.
 */
export function Reading(props: { readonly w: number; readonly h: number; readonly n: number }) {
  const words = heldTip(props.n);
  const tip = useTip(words, { focusable: false });
  return (
    <span {...tip} role="img" aria-label={words.title} data-reading="" style={{ width: props.w, height: props.h, flex: "none", borderRadius: "var(--radius-card)", overflow: "hidden", border: "var(--stroke) solid var(--line)", boxSizing: "border-box" }}>
      <Art artKey={ART.reading} w={props.w} h={props.h} fit="cover" />
    </span>
  );
}

function Study(props: Dressed) {
  const parts = studyParts(props.model);
  const places = useStudyPlaces(parts.cards, pageObs(props.model));
  return (
    <Page {...props} region="study">
      {(room, o) => {
        const reading = ruthHeld(o) ? readingSize(room) : null;
        const size = fitCards(places.length, room.w, room.h - 44 - 40 - 3 * GAP - (reading === null ? 0 : reading.h + GAP), DECK_CARD_W);
        return (
          <>
            {reading !== null && <Reading w={reading.w} h={reading.h} n={studyAll(o)} />}
            <Heading glyph="page" words={studyHeading(studyLeft(o), studyAll(o))} />
            <div className="row" data-zone="study" data-glide="" style={{ justifyContent: "center", gap: 8, flex: "none", flexWrap: "wrap", maxWidth: room.w }}>
              {places.map((c) => (
                <StudyCard key={c.uid} card={c.card} uid={c.uid} o={o} k={c.k} made={c.made} w={size.w} h={size.h} was={wasOf(o, c.uid)} />
              ))}
            </div>
            <Plain legal={parts.plain} back={o.screen.view === "study" && o.screen.back === true} finish={finishWords(studyLeft(o), studyAll(o))} />
          </>
        );
      }}
    </Page>
  );
}

/** How many cards Ruth's page has left to make better (core `StudyView.left`). */
export const studyLeft = (o: Observation): number => (o.screen.view === "study" ? o.screen.left : 0);

/** How many the page makes in all: the pack's (economy `studyUpgrades`), or more where a trophy gave more. */
export const studyAll = (o: Observation): number => Math.max(studyLeft(o), studyCount(o));

/**
 * Ruth's page's heading: how many cards she makes better, then how many are left. Regression (G2 r1 p1, the looker-rules
 * and the first-timer, 2026-12-17): the page said "Make one card better" all three times, so a player who believed it
 * pressed SKIP after the first and gave up two.
 */
export const studyHeading = (left: number, all: number): string => (left >= all ? `Make ${cardsWord(all)} better` : `Make ${numberWord(left)} more better`);

/**
 * What the page's finish says once a card is made better: it gives up the rest. Null while none is made, where it is the
 * engine's own skip (or BACK, at a Rest room of one thing or another). Regression (G2 r1 p1, the same lookers): after one
 * card, SKIP still said "Leave without making a card better".
 */
export function finishWords(left: number, all: number): { readonly label: string; readonly tip: { readonly title: string; readonly line: string } } | null {
  if (left >= all) return null;
  return { label: "SKIP THE REST", tip: { title: "Skip the rest", line: `Go on without making the last ${left === 1 ? "one" : numberWord(left)} better.` } };
}

/**
 * The least width a face on Ruth's page draws its rules at: under it, the face is drawn as the deck drawer draws one
 * (`SmallFace`), its rules behind its hover, where the button's tooltip already says what it does now and made better.
 * A face as tall as `TALL` holds the longest rules at 96 ("I Bet I Can"). Regression (G2 r1 integrator, 2026-12-17):
 * a deck of 23 on Ruth's page at 1024 by 768 laid its cards 72 wide, and Duck's rules stood 28 px past their box.
 */
export const STUDY_WORDS_LEAST = 96;

/** A card on Ruth's page as it will be, the button that makes it so, with what it is now behind its hover; one made better on this visit, in its place, marked. */
function StudyCard(props: { readonly card: CardFaceView; readonly uid: number; readonly o: Observation; readonly k: ActionKey | null; readonly made: boolean; readonly w: number; readonly h: number; readonly was: { readonly title: string; readonly line: string } | null }) {
  const face = faceOf(props.card, props.uid, props.o);
  const tip = useTip(props.made ? madeTip(face) : props.was === null ? { title: face.title, line: face.text } : { title: props.was.title, line: `${props.was.line} Made better: ${face.text}` });
  const bare = props.w < STUDY_WORDS_LEAST;
  if (props.made)
    return (
      <span {...tip} role="img" aria-label={madeTip(face).title} style={{ position: "relative", display: "flex", flex: "none" }}>
        <span style={{ display: "flex", opacity: 0.6 }}>
          <Card face={bare ? { ...small(face, props.w), text: "" } : small(face, props.w)} w={props.w} h={props.h} zone="study" tips={false} {...(bare ? { kindWord: false } : {})} />
        </span>
        <MadeMark />
      </span>
    );
  return (
    <ActionButton actionKey={props.k} tip={tip} attrs={{ ...(props.was === null ? {} : { "data-was": props.was.title }), ...(bare ? { "data-rules-hover": "" } : {}) }} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <RaisedFace card={props.card} uid={props.uid} o={props.o} w={props.w} h={props.h}>
        {bare ? (
          <Bare face={face} card={props.card} o={props.o} w={props.w} h={props.h}>
            {(most) => <Card face={{ ...small(face, props.w), text: "" }} w={props.w} h={props.h} zone="study" tips={false} kindWord={false} windowMost={most} />}
          </Bare>
        ) : (
          <LoudOver face={small(face, props.w)} w={props.w} h={props.h}>
            <Card face={small(face, props.w)} w={props.w} h={props.h} zone="study" tips={false} />
          </LoudOver>
        )}
      </RaisedFace>
    </ActionButton>
  );
}

// ---- the ending ---------------------------------------------------------------------------------------------------------

/** The act whose close the won ending plays where the observation gives no ending of its own: the pack's run is won at Act 1's stair. */
const CLOSE_SCENE = "a1-close";

/**
 * The ending's words where the observation gives none: the story's own (bible/story.ts). Lost, the Site's report and his
 * one line (`loss/report`, `loss/line`); won, the act's close (`a1-close`) as the bible writes it, each line by its
 * speaker: his day done, Ruth on what Keter means, the Thing from the Bottom afraid of him in the stair (LN19), and his
 * prize. The report is said a sentence a line, its second sentence as two: a line over the picture holds at most twelve
 * words (screen.dress), and the story's second sentence holds fourteen (the integrator, 2026-12-11; ask T7-loss-report
 * to the story's lane). His own lines carry his name, as a scene's do (the lookers, T7 r1 p1); the Site's report is the
 * telling's own. Regression (the looker-rules, T7 r2, 2026-12-11): the won ending said his first line alone over his
 * empty block, and dropped the close's exchange and its painting.
 */
export function endingLines(won: boolean): readonly Said[] {
  const him = speakerName("player");
  if (won) return (story.scenes.find((x) => x.key === CLOSE_SCENE)?.lines ?? []).map((l) => ({ by: speakerName(l.by), text: l.text }));
  return [...["Incident closed.", "The Beast is back in his cell.", "This time it has a lock."].map((text) => ({ by: null, text })), { by: him, text: "Hey! Who locked this?" }];
}

/** What the won ending says it is, plainly, beside what he locked up: the run is over, and won. */
export const WON_WORDS = "You won the run!";

/**
 * The ending's controls' tooltips (B5.4-tip-every-control, LN160). Regression (screen.tip-every-control, T7 r5,
 * 2026-12-12): its CONTINUE and TITLE SCREEN anchored none.
 */
export const ENDING_TIPS = {
  next: { title: "Continue", line: "See the next part of the ending." },
  title: { title: "Title screen", line: "Back to the cover." },
} as const;

/** The ending's one press to the next run, by how this one ended (ui/Again.tsx says the difficulty after it). */
export const AGAIN_WORDS = { won: "Next video", lost: "Shoot it again" } as const;

/** Words over the ending's picture: his page's paper on its ground, as its captions are. */
const SAID_OVER: CSSProperties = { padding: "4px 12px", borderRadius: 8, background: "var(--ground)", color: "var(--paper)", fontSize: "var(--fs-lg)", lineHeight: 1.3 };

/** The ending's main control: his paper with his pink round it, as the page marks a thing chosen; the others stay quiet beside it. */
const MAIN: CSSProperties = { flex: "none", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke) solid var(--focus)" };
/** On a phone the ending's controls share a column 290 px wide: small letters, the main one a row of its own on the last page. */
const PHONE_ENDS: CSSProperties = { flex: "1 1 0", minHeight: TAP, padding: "2px 6px", fontSize: 13, lineHeight: 1.15 };

/** A page of the ending: its picture, the lines said over it, and whether it is the video's end card. */
export type EndingPage = { readonly picture: string; readonly lines: readonly Said[]; readonly card?: true };

/** An ending's or a scene's picture's lines as a page says them: his own carry his name, as every other speaker's do. */
const panelLines = (p: EndingPanel): readonly Said[] => p.lines.map((l) => ({ by: l.narrated === true ? speakerName("player") : l.name, text: l.says }));

/**
 * An ending picture's lines as captions (dress.tsx `captionsOf`): each in CAPTION_WORDS with its speaker's name, its
 * speaker named on its first; at most CAPTION_LINES captions a page, whole lines together where they stand in one, and a
 * line carried to a new page named again there. The ending is a page of its own, so `screen.dress` holds its captions to
 * CAPTION_WORDS: Day One opens on a line of twenty words (bible a3-end).
 */
export function pagesOfPicture(picture: string, lines: readonly Said[]): readonly EndingPage[] {
  const pages: Said[][] = [];
  let page: Said[] = [];
  for (const l of lines) {
    const caps = captionsOf(l.by ?? "", l.text).map((c, i): Said => ({ by: i === 0 ? l.by : null, text: c.text }));
    if (page.length > 0 && page.length + caps.length > CAPTION_LINES) {
      pages.push(page);
      page = [];
    }
    for (const c of caps) {
      if (page.length === CAPTION_LINES) {
        pages.push(page);
        page = [];
      }
      page.push(page.length === 0 ? { ...c, by: l.by } : c);
    }
  }
  if (page.length > 0 || pages.length === 0) pages.push(page);
  return pages.map((p) => ({ picture, lines: p }));
}

/**
 * The ending's pages, gone through as a scene's are (the slice's `scene`, from 0 at the step that ends the run); the last
 * stands. Won: the last act's ending as the observation gives it (core `OverView.ending`: Day One), each
 * picture its captions (`pagesOfPicture`); with none (the pack's one act), Act 1's close two lines a page as a scene says
 * them (content/map.ts `panelsOf`); then the video's end card, which offers the next one (screens.json "Death and
 * victory"). Lost: its report and his line on one page (the video stops before its end, story 8), and where the run
 * caged something its picture again with no line, his block pinned over it. Said on one page, the close and the run's
 * end held 53 words against the ending's 30, and a lost run's report beside what it locked up held 32 and 33 (T7 r11).
 * The client's own lines are written within CAPTION_WORDS (test/run-pages.test.tsx).
 */
export function endingPagesOf(o: (Pick<Observation, "screen"> & Pick<BeastObs, "block">) | null): readonly EndingPage[] {
  const over = o !== null && o.screen.view === "over" ? o.screen : null;
  if (over === null || over.result === "lost") {
    const report: EndingPage = { picture: ART.lost, lines: endingLines(false) };
    return o !== null && o.block.length > 0 ? [report, { picture: ART.lost, lines: [] }] : [report];
  }
  const close = endingLines(true);
  const told: EndingPage[] = over.ending.flatMap((p) => pagesOfPicture(p.panel, panelLines(p)));
  for (let i = 0; over.ending.length === 0 && i < close.length; i += 2) told.push({ picture: ART.close(1), lines: close.slice(i, i + 2) });
  return [...told, { picture: ART.endCard, lines: [], card: true }];
}

/**
 * The things of the hard rooms a run walked past that waited in its last fight and were caught there (story 6.2: "its
 * thing is at the gate in the last fight"; screens.json "Death and victory": "the hard rooms it left behind shown as
 * caught at the gate"), by name: each enemy the last act's last fight holds only by a walked-past room's flag the run
 * holds (content `MapRules.passed`; behind.ts `byFlags`: a slot's `ifFlag`, or the gate's queue), its boss picked by
 * the run's flags as the core picks it. None where that fight reads no such flag.
 */
export function caughtAtGate(g: Game, o: Pick<Observation, "run">): readonly string[] {
  const held = new Set<string>(o.run.flags);
  const passed = new Set<string>(Object.values(g.content.map?.passed ?? {}));
  const lastAct = Math.max(...g.content.acts.map((a) => a.act));
  const boss = g.content.acts.find((a) => a.act === lastAct)?.boss;
  const kase = boss === undefined ? undefined : (boss.variants.find((v) => v.when.every((c) => c.cond === "flag" && held.has(c.flag) === c.set))?.case ?? boss.fallback);
  const def = kase === undefined ? undefined : g.content.cases[kase];
  if (def === undefined) return [];
  return byFlags(g, def, new Set([...held].filter((f) => passed.has(f))));
}

/** What the gate's mark on the end card says behind its hover. */
export const gateTip = (caught: readonly string[]): { readonly title: string; readonly line: string } => ({
  title: `Caught at the gate: ${caught.length}`,
  line: `What got out of the hard rooms you walked past waited for you at the front gate, and you caught it there: ${andList([...caught])}.`,
});

/** The hard rooms walked past, caught at the gate, on a won run's end card: the gate's mark and how many, who behind its hover. */
function GateCaught(props: { readonly o: BeastObs }) {
  const caught = caughtAtGate(gameAt(props.o), props.o);
  const tip = useTip(gateTip(caught), { focusable: false });
  // On a phone a finger taps it for its words: a tap's height (the beast-phone verifier, r1: 44 by 27).
  const phone = useForm() === "phone";
  if (caught.length === 0) return null;
  return (
    <span {...tip} role="img" aria-label={gateTip(caught).title} data-gate-caught={caught.length} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-lg)", ...(phone ? { minHeight: TAP, minWidth: TAP } : {}) }}>
      <Glyph name="gate" size={26} />
      <span>{caught.length}</span>
    </span>
  );
}

/**
 * What the scene window keeps under its picture, holding `rows` caption rows: the lines' room (Frame.tsx `rowsRoom`, a
 * row at --fs-lg 20 and 1.3, its padding and the gap between rows), its padding and gap, and the row of controls.
 */
const endingFoot = (rows: number): number => rows * 32 + (rows - 1) * 6 + 26 + 10 + 48;

/**
 * His block pinned up on the ending's last page (screens.json "Death and victory": "Under either, the run's own block:
 * only what this run caged, each behind its door with its chalk mark"): the plan page's index card (grid.tsx
 * `BlockCard`), each cell's heads and days as the facts give them, at the picture's top right and no lower than the
 * picture. It replaces round 1's "Locked up: 6, in 3 cells", which named what the doors now show (L60).
 */
function PinnedBlock(props: { readonly block: BeastObs["block"]; readonly rect: Rect; readonly rows: number }) {
  // On a phone, over the picture's top right, one tap (phone/views.tsx).
  const phone = useForm() === "phone";
  if (phone) return <PhonePinnedBlock block={props.block} rect={props.rect} />;
  const r = props.rect;
  return (
    <div data-region="ending-block" style={{ position: "absolute", left: r.x + r.w - BLOCK_W - PAD, top: r.y + PAD, width: BLOCK_W }}>
      <BlockCard block={props.block} w={BLOCK_W} h={Math.max(0, r.h - endingFoot(props.rows) - 2 * PAD)} />
    </div>
  );
}

function Ending(props: Dressed) {
  const phone = props.box.form === "phone";
  const o = pageObs(props.model);
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const rect = windowOf(props.dress, props.box, o);
  const pages = endingPagesOf(o);
  const n = Math.min(props.model.scene, pages.length - 1);
  const page = pages[n]!;
  const last = n === pages.length - 1;
  // Every page keeps the room of the most lines any page says, so the picture holds still from page to page (Frame.tsx
  // `SceneWindow`, ask T7-scene-steady).
  const rows = Math.max(SCENE_ROWS, ...pages.map((p) => p.lines.length));
  // The end card says no line of the story: that the run is won stands where the lines stand. Regression (G2 r2 p0, the
  // looker-screen 4, 2026-12-17): it stood in small letters at the card's foot under an empty band of lines, a third of
  // the screen at 2560 wide.
  const wonCard = won && last && page.lines.length === 0;
  const offer = useEndingOffer(won, o?.run.difficulty ?? "regular") && last;
  // What the run did to his wins in a row (the owner, 2026-12-22: "I want to try streaking on these runs."): under the end
  // card's words; on a lost run's pages, and on a phone whose deals cover those words, over the picture's foot.
  const end = useStore().ended()?.end ?? null;
  const row = end === null ? null : endLine(end);
  const lines: readonly Said[] = wonCard ? (offer && phone ? [] : [WON_WORDS, ...(row === null ? [] : [row])].map((text) => ({ by: null, text }))) : page.lines;
  const ends = phone ? PHONE_ENDS : undefined;
  // The next run is one press from any page of a lost ending, and from a won run's end card, always at the row's right end,
  // so it holds still while the player goes on through a lost run's two pages (2026-12-22).
  const again = o !== null && <AgainButton label={won ? AGAIN_WORDS.won : AGAIN_WORDS.lost} difficulty={o.run.difficulty} send={props.send} noDeal={offer} style={{ ...MAIN, ...ends, ...(phone ? { flex: last ? "1 0 100%" : "1.4 1 0" } : {}) }} />;
  return (
    <div data-region="ending" style={{ position: "absolute", inset: 0 }}>
      <Bar {...props} />
      <SceneWindow at={{ rect, radius: props.dress?.frame.radius ?? 12 }} picture={page.picture} lines={lines} rows={rows} words="story">
        <div className="row" style={{ alignSelf: "stretch", justifyContent: "space-between", alignItems: "center", flexWrap: "nowrap", gap: 12 }}>
          {last ? (
            <>
              {/* Said plainly, so the won ending does not read as a break between acts (the first-timer, T7 r2,
                  2026-12-11). The left of the row always holds something, so the controls stand at the right on every
                  ending (the looker-screen). */}
              <span className="row" style={{ gap: 16, alignItems: "center", flexWrap: "nowrap" }}>
                {won && !wonCard && (
                  <span data-ending="won" className="display" style={{ fontSize: "var(--fs-lg)" }}>
                    {WON_WORDS}
                  </span>
                )}
                {won && o !== null && <GateCaught o={o} />}
                {/* A lost run's button names its deal. */}
                {!phone && won && <RunDeal />}
              </span>
              <span className="row" style={{ gap: phone ? 6 : 12, alignItems: "center", flexWrap: phone ? "wrap" : "nowrap", ...(phone ? { flex: 1 } : {}) }}>
                <TipButton words={ENDING_TIPS.title} data-control={CONTROL.toTitle} data-move-on="title" style={{ ...QUIET, ...ends }} onClick={() => props.send({ kind: "title" })}>
                  TITLE SCREEN
                </TipButton>
                <ChooseButton send={props.send} deals={!offer} style={ends} />
                {again}
              </span>
            </>
          ) : (
            <>
              {/* On a phone the ten dots and CONTINUE shared a row too narrow for both, and CONTINUE's last letter stood
                  on its button's edge (2026-12-21). */}
              <span aria-hidden="true" className="row" style={{ gap: phone ? 5 : 8, flexWrap: "nowrap" }}>
                {pages.map((_, i) => (
                  <span key={i} style={{ width: phone ? 8 : 10, height: phone ? 8 : 10, borderRadius: 5, background: i === n ? "var(--paper)" : "transparent", border: "var(--stroke-hair) solid var(--paper)" }} />
                ))}
              </span>
              <span className="row" style={{ gap: phone ? 6 : 12, alignItems: "center", flexWrap: "nowrap", ...(phone && !won ? { flex: 1 } : {}) }}>
                <TipButton words={ENDING_TIPS.next} data-control="ending-continue" data-move-on="scene" style={{ flex: "none", ...(won ? {} : { ...QUIET, ...ends }) }} onClick={() => props.send({ kind: "local", msg: { t: "scene" } })}>
                  CONTINUE
                </TipButton>
                {!won && again}
              </span>
            </>
          )}
        </div>
      </SceneWindow>
      {(!won || (offer && phone)) && <EndLine style={{ position: "absolute", left: rect.x + 16, bottom: props.box.size.h - rect.y - rect.h + (phone ? 12 : endingFoot(rows) + 14), ...SAID_OVER }} />}
      {last && o !== null && o.block.length > 0 && !(offer && phone) && <PinnedBlock block={o.block} rect={rect} rows={rows} />}
      {/* After a win on Hard he holds out the next videos' contracts, over the picture's foot; on a phone, over all of it. */}
      {offer && <DealOffer send={props.send} none={false} style={{ position: "absolute", left: rect.x + 24, right: props.box.size.w - rect.x - rect.w + 24, ...(phone ? { top: rect.y + 8, height: 164 } : { bottom: props.box.size.h - rect.y - rect.h + endingFoot(rows) + 20, height: 268 }) }} />}
    </div>
  );
}

// ---- the drawers --------------------------------------------------------------------------------------------------------

/**
 * The deck, opened over any page: every card, sized so the whole deck stands in the drawer's column (the shell's Drawer,
 * at most 384 wide, under its title and the raised toggle) at every size of the window, as a small face. At 104 wide the
 * fifth row of the starter ran past the window's foot at 1024 by 768 and its words were cut (screen.clipping, the
 * integrator 2026-12-11). A deck of more kinds than stand so at `DECK_LEAST` scrolls under the drawer's title, which says
 * there is more (the shell's ScrollMore). Regression (the player of whole runs, 2026-12-22): sixteen kinds stood 72 wide
 * over half an empty drawer, names broken in three and chips over the pictures.
 */
export const deckFit = (n: number, boxH: number): ReturnType<typeof fitCards> => {
  const whole = fitCards(n, DECK_W, Math.max(240, boxH - DECK_HEAD), 104, 6);
  return whole.w >= DECK_LEAST ? whole : { w: DECK_LEAST, h: Math.round(DECK_LEAST * TALL), perRow: Math.floor((DECK_W + 6) / (DECK_LEAST + 6)) };
};
/** The narrowest a card's face stands in the deck's drawer: its name in two lines, its picture and its chips each in its own room. */
export const DECK_LEAST = 96;
/** The deck drawer's column, the raised toggle's row, and what the drawer's title, the toggle and its margins take of the window's height, in design px. */
const DECK_W = 320;
const TOGGLE_H = 36;
export const DECK_HEAD = 150 + TOGGLE_H + TAG_ABOVE + 2;

/**
 * The deck as the drawer shows it: each card once, with how many copies he holds, sorted by name, then by how far it is
 * made better (screens.json "Deck view": "Every card, its raised face on a toggle, sorted."). Grouped by card and tier
 * alone, so nothing a fight did to a copy (a pile it lies in, a shuffle it came back in) marks it (B5.15-shuffle-marks).
 * Regression (the looker-screen, T7 r2, 2026-12-11): the starter's twenty faces stood at 72 px at 1024 by 768, where
 * "EVERYBODY" broke mid-word ("EVERYB / ODY"); one face a card stands at 96 px.
 */
export function deckGroups<C extends { readonly card: string; readonly name: string; readonly tier: number; readonly uid: number }>(deck: readonly C[]): readonly { readonly card: C; readonly n: number }[] {
  const out: { card: C; n: number }[] = [];
  for (const c of deck) {
    const same = out.find((g) => g.card.card === c.card && g.card.tier === c.tier);
    if (same === undefined) out.push({ card: c, n: 1 });
    else same.n++;
  }
  return out.sort((a, b) => a.card.name.localeCompare(b.card.name, "en") || a.card.tier - b.card.tier);
}

/** What the deck drawer's raised toggle says behind its hover, by whether it shows the raised faces now. */
export const raisedTip = (on: boolean): { readonly title: string; readonly line: string } =>
  on ? { title: "Show them as they are", line: "Show each card as it is in your deck now." } : { title: "Show them made better", line: "Show each card as it would be once made better. Nothing in your deck changes." };

/** The deck drawer's toggle between each card as it is and its raised face (the slice's `raised`). */
function RaisedToggle(props: { readonly on: boolean; readonly send: Props["send"] }) {
  const tip = useTip(raisedTip(props.on));
  return (
    <UiButton control={CONTROL.raised} selected={props.on} tip={tip} attrs={{ "aria-pressed": String(props.on) }} onClick={() => props.send({ kind: "local", msg: { t: "raised" } })} style={{ display: "inline-flex", alignItems: "center", gap: 8, height: TOGGLE_H, padding: "0 14px", marginTop: 8, flex: "none", textTransform: "none", fontSize: "var(--fs-md)" }}>
      <Glyph name="raised" size={20} />
      <span className="display">Made better</span>
    </UiButton>
  );
}

function Deck(props: Props) {
  const o = props.model.obs;
  const dealt = o?.run.tuning?.deal !== undefined;
  const groups = deckGroups(o?.run.deck ?? []);
  // On a phone, the cards as tabs a finger's size (phone/views.tsx).
  if (props.box.form === "phone") {
    const anyRaised = groups.some(({ card: c }) => raisedOf(c, c.uid, o) !== null);
    return (
      <>
        <RunDeal />
        {anyRaised && <RaisedToggle on={props.model.raised === true} send={props.send} />}
        <PhoneCardTabs cards={groups} o={o} w={drawerBodyW(props.box.size)} zone={ZONE.deck} shown={props.model.raised === true} />
      </>
    );
  }
  const size = deckFit(groups.length, props.box.size.h - (dealt ? RUN_DEAL_H : 0));
  const on = props.model.raised === true;
  // The toggle stands only where some card has a raised face to show: with none it would change nothing.
  const any = groups.some(({ card: c }) => raisedOf(c, c.uid, o) !== null);
  return (
    <>
      <RunDeal />
      {any && <RaisedToggle on={on} send={props.send} />}
      {/* Every face hangs its rarity tag over its top since starters wear one too (G2 r2 p0): the first row keeps the tag's
          room, under the toggle or the drawer's title. */}
      <div className="row" data-zone={ZONE.deck} style={{ gap: 6, marginTop: TAG_ABOVE + 2, width: evenRow(groups.length, size.perRow) * (size.w + 6) - 6 }}>
        {groups.map(({ card: c, n }) => (
          <span key={c.uid} data-copies={n} style={{ position: "relative", display: "inline-block", lineHeight: 0 }}>
            <SmallFace card={c} uid={c.uid} o={o} w={size.w} h={size.h} zone={ZONE.deck} shown={on} copies={n} />
          </span>
        ))}
      </div>
    </>
  );
}

/** What a pile's drawer says with no card in it. */
export const PILE_EMPTY = { draw: "No cards are left to draw.", discard: "No cards are in the discard pile." } as const;

/**
 * A pile of the fight, opened from its count (fight.tsx `Pile`): its cards as the deck drawer draws them, each once with
 * its copies, sorted by name, so the draw pile's order is never read from it (table.tsx `pileCards`). Regression (G2 r1
 * p1, the looker-rules, 2026-12-17): the piles never opened, so a player never saw what was left to draw.
 */
function PileDrawer(props: Props & { readonly pile: "draw" | "discard" }) {
  // On a phone, as tabs, the cards played this turn and used up under the discard pile's (phone/views.tsx).
  if (props.box.form === "phone") return <PhonePileDrawer model={props.model} pile={props.pile} w={drawerBodyW(props.box.size)} />;
  const o = props.model.obs;
  const groups = deckGroups(pileCards(props.model, props.pile));
  if (groups.length === 0)
    return (
      <p data-drawer-empty="" className="small" style={{ textAlign: "center", marginTop: 16 }}>
        {PILE_EMPTY[props.pile]}
      </p>
    );
  const size = deckFit(groups.length, props.box.size.h);
  return (
    <div className="row" data-zone={ZONE.deck} data-pile-drawer={props.pile} style={{ gap: 6, marginTop: TAG_ABOVE + 2, width: evenRow(groups.length, size.perRow) * (size.w + 6) - 6 }}>
      {groups.map(({ card: c, n }) => (
        <span key={c.uid} data-copies={n} style={{ position: "relative", display: "inline-block", lineHeight: 0 }}>
          <SmallFace card={c} uid={c.uid} o={o} w={size.w} h={size.h} zone={ZONE.deck} copies={n} />
        </span>
      ))}
    </div>
  );
}

const DrawDrawer = (props: Props) => <PileDrawer {...props} pile="draw" />;
const DiscardDrawer = (props: Props) => <PileDrawer {...props} pile="discard" />;

/** The plan, opened over any page (the deck's drawer's kin): looked at, nothing taken from it. */
function MapDrawer(props: Props) {
  // On a phone, the plan across, scrolled to his row (phone/views.tsx).
  if (props.box.form === "phone") return <PhoneMapDrawer model={props.model} size={props.box.size} />;
  // The drawer is a column at the page's side (the shell's Drawer, at most 384 wide): the plan is drawn to its width.
  return <Plan model={props.model} w={320} h={Math.max(480, props.box.size.h - 140)} open={false} legend={false} />;
}

// ---- a scene over the page ----------------------------------------------------------------------------------------------

/** Each picture of the scenes the run plays now (core `MapView.scenes`), in order: its art key, and its lines by who says them. */
export function scenePictures(o: Observation | null): readonly ScenePicture[] {
  // His own lines are named as every other speaker's are, as the intro and the fight's captions name him. Regression (the
  // lookers, T7 r1 p1, 2026-12-11): a scene dropped his name, so in Cell One "I told him to go first." read as nobody's,
  // or as Nan's, and VOICE.md has no narrator.
  return (o?.run.map?.scenes ?? []).flatMap((x) => x.panels.map((p) => ({ picture: p.panel, lines: panelLines(p) })));
}

/**
 * The pictures of the scenes playing on the page now: the presented observation's, while they are the newest
 * observation's too. A step that leaves a scene behind replays from the observation before it, which still holds the
 * scene the player went on from, and a step that comes to a scene shows it once the page has reached it. Regression (the
 * looker-screen, T7 r2, 2026-12-11): the first step after every row scene drew that scene's picture over the fight again
 * for about a second, since each step counted its scenes from 0 while the page still showed the observation before it.
 */
export function scenesNow(m: Model): readonly ScenePicture[] {
  const shown = pageObs(m);
  const ids = (o: Observation | null): string => (o?.run.map?.scenes ?? []).map((x) => x.id).join("+");
  // G2 (the architect): an act's seam the last step told (seam.ts), before the scenes of the row it came to.
  return [...seamPictures(m.seam), ...(ids(shown) === ids(m.obs) ? scenePictures(shown) : [])];
}

/**
 * A scene the run plays as it comes to a row of the plan, over the page the step left, one picture at a time, in the
 * window; CONTINUE goes on, and after the last the page is the player's. The core keeps the scene until the player's
 * next action, so a save taken on it opens on it again (LN40: the template's, kept). Its picture is fetched ahead
 * (next.ts), and its frame draws the scene in code until it is here. Regression (2026-12-22): the scene waited for its
 * picture, and on a slow line the page under it, the next act's first fight, was shown and pressed before the scene.
 */
function SceneOver(props: Dressed) {
  const m = props.model;
  const pictures = scenesNow(m);
  const n = Math.min(m.scene, pictures.length - 1);
  const picture = pictures[n];
  if (picture === undefined) return null;
  const rect = windowOf(props.dress, props.box, pageObs(m));
  return <ScenePanel at={{ rect, radius: props.dress?.frame.radius ?? 12 }} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={() => props.send({ kind: "local", msg: { t: "scene" } })} onSkip={() => props.send({ kind: "local", msg: { t: "scene", to: pictures.length } })} />;
}

// ---- the pages ----------------------------------------------------------------------------------------------------------

/** Where the model says the page is: the presented observation's screen (a Rest just slept is the run page, `Run`). */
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
      return { view: "run" };
  }
}

/** What a Rest the run went straight on from says over the page it came to: what it healed, and the way on. */
export const RESTED_WORDS = { title: "Go on", go: "GO ON", ...healedWords("rest") } as const;

/**
 * A heal off a fight the run went on from (slice.tsx `healedOf`): over the page it came to, what healed him and how
 * much, until it is pressed, so the stop the player chose is seen to happen before the next one's page (ask beast
 * T7-rest-seen). The run page draws its own (`Run`), so this stands over every other page.
 */
function RestedOver(props: Dressed) {
  const heal = props.model.rest?.heal ?? 0;
  const words = healedWords(props.model.rest?.by ?? "other");
  const o = pageObs(props.model);
  const rect = windowOf(props.dress, props.box, o);
  const tip = useTip({ title: RESTED_WORDS.title, line: words.line(heal) });
  return (
    // It moves the game on, as the page contract marks such a control (page.ts `data-move-on`). Regression (G2 r1
    // integrator, 2026-12-17): unmarked, the input loop's play spec pressed the last control that moves on, the end turn
    // under this panel, and stood on its inert page until it timed out.
    <UiButton control="go-on" attrs={{ "data-move-on": "rest-seen" }} tip={tip} label={words.label(heal)} onClick={() => props.send({ kind: "local", msg: { t: "restSeen" } })} style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "var(--back)", color: "var(--on-back)", border: "none", borderRadius: props.dress?.frame.radius ?? 0, zIndex: "var(--z-dialog)", textTransform: "none" }}>
      <span data-region="rested" className="display" style={{ ...RESTED_CHIP, gap: 12, padding: "0 18px", fontSize: "var(--fs-title)" }}>
        <Glyph name={words.glyph} size={64} />
        <span>+{heal}</span>
      </span>
      <span data-rested-said="" className="display" style={{ fontSize: "var(--fs-lg)" }}>
        {words.said}
      </span>
      {/* His health after the sleep, as the bar counts it. Regression (G2 r1 p1, the looker-rules, 2026-12-17): the panel
          said "+2" and covered the bar, so the health it healed to was drawn nowhere on the page. */}
      {o !== null && (
        <span data-rested-health="" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-lg)" }}>
          <Glyph name="health" size={24} />
          <span>
            {o.run.hp}/{o.run.maxHp}
          </span>
        </span>
      )}
      {/* The way on, drawn as a control: the whole page takes the press, and this says so. Regression (T7 r10 p1,
          looker-first-timer 15, 2026-12-15): "YOU SLEPT. GO ON." stood with no control drawn, waiting for a click. */}
      <span data-go-on="" className="display" style={{ display: "inline-flex", alignItems: "center", padding: "6px 22px", borderRadius: "var(--radius)", background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)", fontSize: "var(--fs-lg)" }}>
        {RESTED_WORDS.go}
      </span>
    </UiButton>
  );
}

/**
 * What stands over the page now: a Rest the run went straight on from, off the run page, first, as it happened first;
 * then a scene the run plays as it comes to the next row, until gone through. Regression (T7 r10 p1, looker-rules 9,
 * 2026-12-15): he slept at 9B, Cell Nine's scene of row 10 played, and only then the Rest at row 9 said "You slept."
 */
export function overOf(m: Model): "scene" | "rested" | null {
  const scenes = m.scene < scenesNow(m).length;
  // The heal between acts comes after the act's closing (core days.ts `endDay`), so the seam's pictures are drawn first.
  if (m.rest !== null && route(m).view !== "run" && !(scenes && m.rest.by === "acts")) return "rested";
  return scenes ? "scene" : null;
}

/** The pages, dressed as `dress` says (dress.tsx), or plain with none. */
export function viewsOf(dress: Dress | null): Views<Shape> {
  const at = (V: (p: Dressed) => ReactNode) => (p: Props) => <V {...p} dress={dress} />;
  // A page drawn by the form of the box: the phone's own on a phone (phone/views.tsx, the YARD kit's stage 2), the desk's elsewhere.
  const byForm = (Desk: (p: Dressed) => ReactNode, Phone: (p: Dressed) => ReactNode) => (p: Props) => (p.box.form === "phone" ? <Phone {...p} dress={dress} /> : <Desk {...p} dress={dress} />);
  // One component for the scene's panel, made once, so a picture is not drawn again at every change of the page.
  const sceneView = at(SceneOver);
  const restedView = at(RestedOver);
  return {
    // The title as his video's cover (cover.tsx).
    title: Cover,
    run: byForm(Run, PhoneRun),
    layer: layerOf,
    fight: at(Fight),
    reward: byForm(Reward, PhoneReward),
    rest: null,
    services: { fence: byForm(Shop, PhoneShop), study: byForm(Study, PhoneStudy) },
    ending: at(Ending),
    deals: DEALS_DRESS,
    // G2: past videos and the Site's book, opened from the cover (history.tsx).
    drawers: { [DRAWER.deck]: Deck, [DRAWER.map]: MapDrawer, [DRAWER.videos]: Videos, [DRAWER.book]: Book, [DRAWER.draw]: DrawDrawer, [DRAWER.discard]: DiscardDrawer },
    route,
    // A Rest the run went straight on from, over any page but the run's; then a scene the run plays now, until the
    // player has gone on from its last picture (page.ts SCENE_OVER, `:<n>` from 1).
    over: (m) => {
      const what = overOf(m);
      return what === "scene" ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: sceneView } : what === "rested" ? { name: "rested", view: restedView } : null;
    },
    stage: sceneOf,
    // The fight's keys (E presses), on the fight alone.
    keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
  };
}
