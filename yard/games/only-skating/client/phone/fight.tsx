// The fight on a phone held on its side (T7 r5, unit phone, 2026-12-20; LN4011 to LN4014): the desk's parts and actions
// (fight.tsx, line.tsx, table.tsx) laid out by phone/table.ts `phoneLayoutOf`, every action by touch. The gesture table
// on a phone (fight.tsx's on the desk):
//
// - a tap on a card that takes no foe picks it up, and a tap on the stage plays it, as a drag there does;
// - a tap on a card that takes a foe picks it up, raised, every foe it can go to ringed; a tap on that foe (its plate or
//   its figure) plays it there, a tap on the card again puts it back; a drag onto the foe plays it too;
// - a hand card shows its cost, its picture, its name and what it gives as icons, its symbols, points and Block
//   (hand-slim.tsx, table.tsx `cardMarks`). A phone's card is too small for its words at the phone's 12 px (Handplant's
//   74 letters at 83 px wide), so its whole face stands over the hand while it is pressed or up, the others aside, and a
//   hold opens its words;
// - the line (kerb-line.tsx) dragged onto a foe lands it there; a tap on a foe's strip lands too;
// - a tap on her board's tail rides on; UNDO stands at the hand's other end;
// - a hold opens words on anything, and the lift after it plays nothing (the shell's anchors, ui/Tip.tsx).
//
// The run bar is the phone's (phone/bar.tsx): her health is her plate's. A choice from the hand the engine waits on says
// so in the bar's middle, never over the hand, and the tail is DONE while it waits (L100).

import { HeldNote, heldSays } from "../held-note.tsx";
import { fightId, useFirstFights } from "../first-fights.ts";
import { RideSum, floorBeside, sumStands } from "../ride-sum.tsx";
import { cardLabel } from "../../../../packages/core/src/index.ts";
import type { FoeTrait } from "../../../../packages/core/src/index.ts";
import type { CSSProperties, ReactNode } from "react";
import { useRef, useState, useSyncExternalStore } from "react";
import { ATTR } from "../../../../packages/shell/src/page.ts";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import type { ActionKey, DesignBox, FigureId, Intent, Point, Rect, ViewProps } from "../../../../packages/shell/src/game.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";
import { asksToRead } from "../../../../packages/shell/src/lesson/lead.ts";
import { ActionButton, UiButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../../packages/shell/src/ui/DragLayer.tsx";
import { drags, startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { InPlay } from "../../../../packages/shell/src/ui/InPlay.tsx";
import { useTextFactor } from "../../../../packages/shell/src/ui/text-px.ts";
import { TIP_STANDS, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../../content/index.ts";
import { wayOf } from "../../content/keys.ts";
import { Chipper, feedOf, mealOf } from "../chipper.tsx";
import { BoardSign, noLanding } from "../board-sign.tsx";
import type { Over, Seen } from "../costs.ts";
import { WholeMeals, asideOf } from "../his-deed.tsx";
import type { OverHead } from "../does.tsx";
import { OverHim, overSays, overWide } from "../does.tsx";
import { Pile, Undo, Wheel } from "../grip.tsx";
import { Asked, LandComes, LandMark, NoLanding, SkateMark, holdsOf, landHigh, landLook, landOut, landUp, landWide } from "../land.tsx";
import { Board, RideOn } from "../tail.tsx";
import { boardStands, u, unit, unitOf } from "../unit.ts";
import { BossName, bossName, laidName } from "../boss-name.tsx";
import { HerHouse, isOver } from "../her-house.tsx";
import { ParkDark } from "../park-dark.tsx";
import { CrowdAsk, CrowdSign } from "../crowd.tsx";
import { asksWhom, cardSeen, hisChip, newcomers, lessOff, goesRound, saidAsHeStands, choiceWords, endsOn, stillStopped, nothingDone, ruleFirst, overHead, FEED_LINE, OWN_LAYER, OnceOff, OverStage, StageTake, pressBeside, useBodies, choiceSays, costSays, freePlay, laidChips, landedOn, noted, playAt, playsOf, cardGoes, cardMeets, lineGoes, styleOf, saidBy, saidLines, boardLine, openingLines, getsNext, rideLeaves, wholeLine } from "../fight.tsx";
import { OwesMark, PartPops, popsAt } from "../pops.tsx";
import { chalkedRects, clearOfChalk } from "../chalked.ts";
import { GOES_UP, ON_HEAD, STRIP_ON_HEAD, hopped, onItsHead } from "../on-head.ts";
import { cannot } from "../stickers.ts";
import { Stopped } from "../stopped.tsx";
import { pointing, useAnswered } from "../pointed.ts";
import { Companion } from "../quits.tsx";
import { TurnedUp } from "../trace.tsx";
import { CarriedCard } from "../carried.tsx";
import { Brings } from "../brings.tsx";
import { LiftFlight } from "../lifted.tsx";
import { SignAnswers, goesOut } from "../answers.tsx";
import { LetOff, saidThen } from "../let-off.tsx";
import { NoBrakes } from "../brakes.tsx";
import { PayFlight, PaysHere, Pours, SpotMoves, SpotThing, WayUp, guardOf, liveThings, thingAt, thingStrip, wakes, wouldDo } from "../spot-board.tsx";
import { MarkHangs } from "../mark-hangs.tsx";
import { MarkSign } from "../mark-sign.tsx";
import { markFoot } from "../mark-size.ts";
import { PlaceSign, besideSign, saidOn, signEnd, signFoot } from "../spot-sign.tsx";
import { HisName, himself } from "../his-name.tsx";
import { FallenWords, FoePlate, shortOf, walksOff } from "../fallen.tsx";
import { MARK_H } from "../marks.tsx";
import { FightKerb, signsAt } from "../kerb-fight.tsx";
import { kerbFalls } from "../kerb.tsx";
import { BlowMarks, FourLit, LandingCount, MakesRoom, WillHit, chestIn, willHit } from "../sum.tsx";
import { pileShuts, shutsNext, stampNext } from "../shut-out.tsx";
import { pinnedOf } from "../signs.tsx";
import { asksFirst, landingAt, landings, offSign, skateEnd } from "../line.tsx";
import { Foretold, WOULD_FRAMES, wouldPace } from "../num.tsx";
import { goesBack, litTricks, coinOf, endThen, landsWith, staysOut, thingNext, useBrings, useOnEach, useOnHer, useKeeps, useWould } from "../would.ts";
import { BESIDE_HIM, Body, FigureAnchor, figureRect, handNote, herOf, holdsPart, overIron, stampOf, stamped, withIdle } from "../fight.tsx";
import { hammersOf } from "../hammers.ts";
import { Hung, hangsHere, hungFoot, looseEnd } from "../hung.tsx";
import { dialIn } from "../hour.tsx";
import { Written } from "../written.tsx";
import { againFirst, againOf } from "../again.ts";
import { SCUFFED, Scuffed } from "../scuffed.tsx";
import { HandStamp, darkened } from "../line.tsx";
import type { Worn } from "../asks.tsx";
import { Asks, Owes, asksSize, asksThen, debtOn, overHis, owedPx, owesBeside, pricesOver } from "../asks.tsx";
import { handCard } from "../hand-keys.ts";
import { Carried, HerLight, inTheAir, teaches } from "../hand-moves.tsx";
import type { Lifts } from "../hand-on.ts";
import { HAND_PLACE, liftedFrom, useHandOn } from "../hand-on.ts";
import { SlimFace } from "../hand-slim.tsx";
import type { Fallen, FightLayout, FightMech, LineView, Shape, SkateObs } from "../shape.tsx";
import { DROP, END, ZONE, mechOf, pageObs } from "../shape.tsx";
import { endsOnTheCook } from "../stop-figure.tsx";
import { FightEnds } from "../last.tsx";
import { usePaceVars } from "../pace.ts";
import { useStrips } from "../under.ts";
import type { HandCard } from "../table.tsx";
import { IN_PLAY_H, asTheyStand, encounterOf, faceOf, foePlate, heroPlate, hitsBackFor, inPlayRect, laidFoes, layoutFor, placeOf, overFallen, presentedHand, risesAgain, upBy, standing, stylesRows, whoHeIs } from "../table.tsx";
import { LETTER } from "../closer.tsx";
import { CutPlus, faceTitle } from "../card-plus.tsx";
import { cornerSizes } from "../margins.ts";
import { Line, LineHeld } from "../kerb-line.tsx";
import { NextIn, letsIn, nextAs, nextWide, withWaiting } from "../next-in.tsx";
import type { HeldTo } from "../takes.tsx";
import { CarriedSays, TakesRing, landingMatters, marksOf, placeMatters, sizeOver, styleLies, takesPlate } from "../takes.tsx";
import { CROWDED, OVER_HEAD, PILES, TOP, besideHer, foesPart, landTop, phoneCard, phoneRow } from "./table.ts";
import { signsStand } from "./signs.ts";
import type { Bearer } from "./signs.ts";

type Props = ViewProps<Shape>;

/** A card pressed stays large this long after the finger is gone: till the tap has picked it up. */
const PRESS_ENDS_MS = 60;

/**
 * The fight's layout on a phone box with a place for every foe of the page (table.tsx `laidFoes`), on its place's set
 * (table.tsx `placeIn`): the layout the stage stands its figures by on a phone (table.tsx `sceneOf`), so a plate stands
 * under its figure.
 */
export function phoneLayoutFor(m: Props["model"], box: Props["box"]): FightLayout | null {
  const enc = laidFoes(m);
  if (pageObs(m) === null || enc === null) return null;
  return layoutFor(box, enc);
}

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

/**
 * Where Skate with her stands on a phone (LN621, LN622): in the sky beside Scuff, between the place's rule and the kerb. On
 * a desk it stands beside Velvet's ring; on a phone the Last Park's crowd leaves no room there, and it ran past the
 * window's right edge (T7 r5, the verifier's finding 1: 82.5 by 35 of it left to a finger at 932 by 430). `under`: how far
 * down what hangs from the top there reaches.
 */
function skateAt(l: FightLayout, under: number = TOP.foot): { readonly x: number; readonly y: number } {
  // Close under what hangs from the top, before the foes' part: the crowd's sign stands over the kerb below it.
  return { x: Math.round(Math.min(l.hero.feet.x + l.hero.height * 0.4 + PHONE.gap, foesPart(l.stage.w).from - PHONE.gap - SKATE_W)), y: Math.round(under) + 2 };
}
/** How wide "Skate with her" stands with its sign, and how high. */
const SKATE_W = 190, SKATE_H = 40;

/** What stands over each of them, how large it is drawn, and where its middle and its foot are: in his own column, over nobody's head and nothing of another's (signs.ts). */
function overRows(l: FightLayout, foes: readonly { readonly uid: number; readonly intent: OverHead | null; readonly over: Over | undefined; readonly stops: boolean }[], W: number, aside: (uid: number) => number = () => 0) {
  const splash = foes.length >= CROWDED ? OVER_HEAD.crowd : OVER_HEAD.splash, sign = (OVER_HEAD.deed * splash) / OVER_HEAD.splash, signs = cornerSizes(W, true);
  const row = [...l.foes].sort((a, b) => a.feet.x - b.feet.x), way = (i: number, j: number): number => (row[j] === undefined ? (j < i ? 2 * (row[i]!.feet.x - foesPart(W).from) : 2 * (W - PHONE.gap - row[i]!.feet.x)) : Math.abs(row[j]!.feet.x - row[i]!.feet.x));
  const all = foes.map(({ uid, intent, over, stops }): Bearer => {
    const i = row.findIndex((x) => x.uid === uid), f = placeOf(l, uid), side = f.intent.starts === true ? 1 : f.intent.ends === true ? -1 : 0;
    return { uid, x: f.intent.x - side * OVER_HEAD.half - aside(uid) * f.height, left: way(i, i - 1), right: way(i, i + 1), foot: f.intent.y, side, wide: (of) => overWide(intent, over, stops, splash * of, sign * of) * l.u, high: (of) => splash * of * l.u };
  });
  const stood = signsStand(all, l.foes.filter((f) => foes.some((x) => x.uid === f.uid)).map((f) => f.head!), [{ x: signs.x, y: 0, w: W - signs.x, h: signs.foot }], { from: foesPart(W).from - PHONE.gap, to: W - PHONE.gap });
  return {
    does: new Map(foes.map(({ uid, intent }) => { const s = stood.get(uid)!; return [uid, { uid, intent, x: s.x, foot: s.foot, wide: s.wide, high: s.high, h: splash * s.of, deed: sign * s.of }] as const; })),
    rows: new Map([...stood].map(([uid, s]) => [uid, s.x] as const)),
  };
}

/** Round what stands on the stone of the landing on one of them: under a card that is up, and over his health. */
const ONTO_HEAD: CSSProperties = { position: "absolute", left: 0, top: 0, width: 0, height: 0, zIndex: "calc(var(--z-live) + 1)", transition: GOES_UP };

/** The size of a landing's count and of a blow's number, against a desk's. */
const PHONE_UNIT = 0.62;

/** What a foe is about to do, on a phone: one thing to touch, which says all of it. */
function FoeIntent(props: { readonly figure: FigureId; readonly uid: number; readonly intent: OverHead | null; readonly over: Over | undefined; readonly stops: boolean; readonly name: string; readonly at: Point; readonly k: number; /** How high its splash and a deed are, in px of the page as drawn. */ readonly h: number; readonly deed: number; readonly owes: ReactNode; readonly asks: ReactNode; readonly traits: readonly FoeTrait[] | undefined; readonly out: CSSProperties }) {
  const { intent, over, stops, k, h, deed } = props;
  const tip = useTip({ title: props.name, line: overSays(intent, stops) }, { focusable: false });
  return (
    <span data-goes="out" {...BESIDE_HIM} data-tip-clear="others" style={{ position: "absolute", left: props.at.x, top: props.at.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", ...props.out }}>
      <OverHim figure={props.figure} uid={props.uid} intent={intent} over={over} stops={stops} h={h} deed={deed} whole={tip} style={{ minWidth: PHONE.tap, justifyContent: "center", paddingBottom: Math.max(0, PHONE.tap - h * k), marginBottom: -Math.max(0, PHONE.tap - h * k) }} />
      <PaysHere traits={props.traits} phone />
      {props.asks}
      {props.owes}
    </span>
  );
}

/** How large the signs of a debt's price are over one of the gods' head, and beside her. */
const ASKS_PX = { over: 16, beside: 15 } as const;
/** How high that row beside her is: what is told of a sign the first time stands over it. */
const OWES_ROW = 34;
/** So far over the iron her line reaches while a card stands raised under it. */
const LINE_LIFTS = 28;
/**
 * What these of the gods' ask, over what they will do: where all of it has room there, on nothing of another's and
 * not under the signs of the page's corner. Else all of it is beside her (asks.tsx `Owes`): one row over a head and one at
 * her feet read as two different things (2026-12-24, Suet with two of them, somebody new).
 */
export function asksOver(mech: FightMech | null, does: ReturnType<typeof overRows>["does"], wide: number): ReturnType<typeof pricesOver> {
  const signs = cornerSizes(wide, true), bearers = [...does.values()].flatMap((d) => { const debt = debtOn(mech, d.uid); return debt === null ? [] : [{ uid: d.uid, x: d.x, top: d.foot - d.high, size: asksSize(debt, ASKS_PX.over) }]; });
  const over = pricesOver(
    bearers,
    [{ x: signs.x, y: 0, w: signs.w + signs.edge, h: signs.foot }, ...[...does.values()].map((d) => ({ x: d.x - d.wide / 2, y: d.foot - d.high, w: d.wide, h: d.high }))],
    { to: [wide], rows: 1, gap: 0 },
  );
  return over.size === bearers.length ? over : new Map();
}
/** How far over his sign what he owes her stands, a picture 24 high: on what his debt asks where that is there, and null where the page ends before it. */
const owesOver = (d: { readonly foot: number; readonly high: number }, asks: Worn | undefined): number | null => { const over = asks?.high ?? 0; return d.foot - d.high - over - 26 >= 0 ? over : null; };

/** What who is next in may take of a phone's top, before the foes' part, in px of the page as drawn. */
const PHONE_NEXT = 224;
/** The least between the place's sign and who is next in, in the same px: how wide each of them comes out is reckoned, and may be five short. */
const NEXT_CLEAR = 14;
/**
 * Where who is next in hangs on a phone, and what it may take there: before the foes' part, beside the place's sign, or under
 * it where what is left there has no room for one of them; and under the rule while that is said whole.
 */
function phoneNext(line: LineView, price: Seen | null, box: DesignBox, l: Pick<FightLayout, "hero" | "foes" | "stage" | "u">, fresh: boolean): { readonly room: number; readonly at: CSSProperties } {
  const k = unitOf(box), from = foesPart(box.size.w).from - PHONE.gap, least = nextWide(line, { each: false, lots: 0 }, true);
  // Where that is too narrow for one of them, as far on as the first foe's own column leaves free: under the sign it lies on her head (The Long Trench on Hard).
  const needs = (signEnd(line, price, box) + NEXT_CLEAR + least) * k, to = needs > from && needs <= Math.min(...l.foes.map((f) => f.plate.x)) - PHONE.gap ? needs : from;
  const at = { left: to, transform: "translateX(-100%)" }, trick = line.spot.trick;
  if (fresh && trick !== null) return { room: PHONE_NEXT, at: { ...at, top: markFoot(line, box, saidOn(trick, box, l).foot, true) + 2 } };
  return needs <= to ? { room: Math.max(least, Math.min(PHONE_NEXT, to / k - signEnd(line, price, box) - NEXT_CLEAR)), at } : { room: PHONE_NEXT, at: { ...at, top: signFoot(line, box) + PHONE.gap } };
}
/** Who is next in, over the middle of the stage, comes and goes as their turn begins and ends. */
const ASIDE = { transition: "opacity 120ms linear" } as const;

/** Where a card or the line is dropped on a foe, and where a tap plays a card picked up on it: its figure down to its plate. */
const foeDropRect = (f: FightLayout["foes"][number]): Rect => ({ x: f.plate.x, y: Math.min(f.intent.y, f.plate.y), w: f.plate.w, h: f.plate.y + f.plate.h - Math.min(f.intent.y, f.plate.y) });

/** The hand card being dragged now, or null. */
function draggedFromHand(): number | null {
  const d = drags.get();
  return d !== null && d.from === ZONE.hand ? d.uid : null;
}

/** The drop a card dragged now is over, or null. */
const dragOver = (): string | null => drags.get()?.over ?? null;

/** Whether the line is being dragged now (LN503: every foe it can land on is ringed while it is). */
function draggingLine(): boolean {
  const d = drags.get();
  return d !== null && d.from === ZONE.line;
}

/** A picked-up card's play on a foe by a tap on the foe's figure, its drop's whole box under its plate (the plate takes the same tap). */
function AimAt(props: { readonly card: string; readonly foe: string; readonly actionKey: ActionKey; readonly rect: Rect; readonly body: Rect }) {
  const him = useRef<HTMLSpanElement>(null), tip = useTip({ title: props.foe, line: `Tap to play ${props.card} on ${props.foe}.` }, { anchor: () => him.current });
  return <ActionButton actionKey={props.actionKey} tip={tip} control="aim-at" attrs={{ tabIndex: "-1" }} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none" }}><Body el={him} at={props.body} from={props.rect} /></ActionButton>;
}

/** All of a foe's column over his stone, tapped while there is a line to land on him and nothing held for him, lands it on him, as his strip does (../fight.tsx `LandAt`). */
function LandAt(props: { readonly actionKey: ActionKey; readonly name: string; readonly line: string; readonly rect: Rect; readonly body: Rect }) {
  const him = useRef<HTMLSpanElement>(null), tip = useTip({ title: props.name, line: props.line }, { anchor: () => him.current });
  return <ActionButton actionKey={props.actionKey} tip={tip} control="land-at" attrs={{ tabIndex: "-1", "data-own-touch": "" }} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none" }}><Body el={him} at={props.body} from={props.rect} /></ActionButton>;
}

/**
 * What a finger's tap on a hand card does: picks it up, or puts it back where it is held already; null for a card nothing
 * plays now and the Wood Chipper would not take (`feeds`). A tap never spends a card (the owner, 2026-12-12, BRIEF 5.99): the next one, on the foe or the stage, does.
 */
function tapPick(plays: readonly { readonly key: ActionKey; readonly target: number | null }[], aim: number | null, uid: number, feeds = false): { readonly t: "aim"; readonly card: number } | { readonly t: "drop" } | null {
  if (plays.length === 0 && !feeds) return null;
  return aim === uid ? { t: "drop" } : { t: "aim", card: uid };
}

/** What a hand card's tap does, in its tooltip's words: the card's own stand under them (ui/Tip.tsx `CardSection`), as its face shows none at rest. */
export const TAP_LINE = { play: "Tap it, then tap the stage. Or drag it up there.", up: "Now tap the stage to play it, or tap the card again to put it back.", aim: "Tap it, then tap the one it's for. Or drag it onto them.", aimed: "Now tap the one it's for, or tap the card again to put it back.", never: "Nothing plays it. It only takes a place in your hand.", not: "It can't be played now.", pick: "Tap it to pick it." } as const;

/** One card of the phone's hand: the control its plays ask for, its face inside it. */
function HandControl(props: { readonly card: HandCard; readonly note: string | undefined; readonly plays: readonly { readonly key: ActionKey; readonly target: number | null }[]; readonly feeds: boolean; readonly chosen: ActionKey | null; readonly choosing: boolean; readonly aimed: boolean; readonly onPick: () => void; readonly style: CSSProperties; readonly children: ReactNode }) {
  const h = props.card;
  // A tap on one goes through any words that are open, and lifts it: that can be taken back. One she chooses for good does not.
  const fan: Readonly<Record<string, string>> = props.choosing ? { "data-fan": "hand" } : { "data-fan": "hand", "data-tip-through": "" };
  const free = props.plays.find((p) => p.target === null) ?? null;
  const never = h.type === "junk";
  const how = props.choosing ? TAP_LINE.pick : free !== null ? (props.aimed ? TAP_LINE.up : TAP_LINE.play) : props.plays.length > 0 ? (props.aimed ? TAP_LINE.aimed : TAP_LINE.aim) : props.feeds ? FEED_LINE : never ? TAP_LINE.never : TAP_LINE.not;
  const tip = useTip({ title: cardLabel(h), line: noted(props.note, how) });
  if (props.choosing)
    return (
      <ActionButton actionKey={props.chosen} tip={tip} style={props.style} attrs={fan}>
        {props.children}
      </ActionButton>
    );
  // A card that cannot be played now is no control: a tap opens its words, as a disabled button's never would on a phone.
  if (props.plays.length === 0 && !props.feeds)
    return (
      <span {...tip} {...fan} role="img" aria-label={cardLabel(h)} style={{ ...props.style, display: "block" }}>
        {props.children}
      </span>
    );
  return (
    <UiButton control="aim" label={cardLabel(h)} selected={props.aimed} onClick={props.onPick} style={props.style} attrs={fan} tip={tip}>
      {props.children}
    </UiButton>
  );
}

/** How much of the stage what somebody says may take up and down, four lines with his name, and what somebody asks who has no room for it over him, two rows. */
const SAID_HIGH = 84, OWES_HIGH = 56;
/** What a debt asks stands so far over the iron: a multiplier of ×13 reaches up past it (by thumb, 2026-12-28: it lay on the last sign of the row). */
const OVER_PLATE = 14;
/** How far what one of them says points at them, px. */
const TAIL = 9;
/** The letters of a boss's name as he comes, and the room beside Scuff it leaves to what is said meanwhile. */
const NAME_HIGH = 48, SAID_LEAST = 120;

/**
 * What is said over the stage on a phone: the first to speak in the room beside Scuff (`besideHer`), the name over the
 * words, and what is added after (the Last Park's rule) over the kerb. Regression (2026-12-22): said across the stage
 * under the line, it stood over Scuff, and a long line over the first foe's intent. `under`: how far down what
 * the place has there reaches, its rule while that is said whole and what hangs: what is said stands under that (2026-12-24, it
 * lay on the rule's second row, and on the first piece of the Collector's collection). `theirs`: one of them says it, and it ends
 * where they begin and points at them (2026-12-25, by thumb: a Trooper's line stood at Scuff's mouth and was read as hers).
 * Who says it stands on the first row of it: on one of its own (by thumb, 2026-12-28) two rows of words lay on the Styles in play.
 */
function SaidBeside(props: { readonly lines: ReturnType<typeof saidLines>; readonly l: FightLayout; readonly box: Props["box"]; readonly attrs: Readonly<Record<string, string>>; readonly then: CSSProperties; readonly under: number; /** The place's own numbers, which nothing said lies on. */ readonly chalked: readonly Rect[]; /** Where a boss's name begins, while he is said to have come: what is said ends before it. */ readonly name: number; /** Where the first of their signs begins, for what one of them says; null for anybody else's words. */ readonly theirs: number | null }) {
  const says: { by: string | null; texts: string[] }[] = [];
  for (const x of props.lines) {
    const last = says.at(-1);
    if (last !== undefined && last.by === x.by) last.texts.push(x.text);
    else says.push({ by: x.by, texts: [x.text] });
  }
  const { l, box } = props;
  const r = besideHer(l, box);
  const top = Math.max(r.y, props.under + 2), upTo = (from: number, a: number, b: number, w: number): number => Math.min(w, clearOfChalk(props.chalked, from, a, b) - from);
  const { theirs } = props, first = Math.min(upTo(r.x, top, top + SAID_HIGH, theirs === null ? r.w : Math.max(r.w, theirs - r.x - TAIL - 3)), props.name - r.x - 6);
  const place = (i: number): CSSProperties => (i === 0 ? { ...(theirs !== null ? { right: box.size.w - r.x - first } : { left: r.x }), top: r.y, maxWidth: first } : { left: PHONE.edge, bottom: box.size.h - l.kerb.y + 3, maxWidth: upTo(PHONE.edge, l.kerb.y - SAID_HIGH, l.kerb.y, (l.kerb.joints[0] ?? l.stage.w / 2) - PHONE.edge) });
  return (
    <div {...props.attrs} style={{ ...props.then, position: "absolute", inset: 0, top: Math.max(0, props.under + 2 - r.y), pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {says.map((s, i) => (
        <div key={i} data-region="captions" style={{ position: "absolute", ...place(i), boxSizing: "border-box", padding: "3px 8px 4px", borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", fontSize: "var(--fs-sm)", lineHeight: 1.2 }}>
          {s.by !== null && (
            <span data-words="line" className="display" style={{ marginRight: 6, fontSize: asText(PHONE.rules), opacity: 0.85 }}>
              {s.by}
            </span>
          )}
          {s.texts.map((t, k) => (
            <p key={k} {...{ [ATTR.caption]: "" }} data-words="line" style={{ display: "inline", margin: 0 }}>
              {t}{" "}
            </p>
          ))}
          {i === 0 && theirs !== null && <span aria-hidden="true" style={{ position: "absolute", left: "100%", bottom: 8, border: "6px solid transparent", borderLeft: `${TAIL}px solid var(--caption, var(--ink))`, borderRight: 0 }} />}
        </div>
      ))}
    </div>
  );
}

/** How far over his health what is stuck on him stands: over the iron, and right on it where his health is up on a card (`hop`), or it would lie on his head and on what he will do. */
const marksOver = (l: Pick<FightLayout, "kerb">, hop: number): number => (hop === 0 ? l.kerb.iron : 2);
/** From so many foes on, what is stuck on one lies on his own body: before it, between two who stand so near, it read as the other's. */
const MARKS_ON_HIM = 4;
/**
 * Where a foe's body begins on a phone, from his part of the stone's left, and how much of the stage is free between it and
 * whoever stands before him; undefined where nothing of his stands there. Regression (2026-12-24, the plank and the Bell Tower
 * with two of the gods' own, by thumb, somebody new): what one of them had grown by stood nearer the man before him.
 */
function roomBefore(l: Pick<FightLayout, "hero" | "foes" | "kerb">, f: FightLayout["foes"][number]): { readonly to: number; readonly room: number } | undefined {
  if (l.foes.length >= MARKS_ON_HIM) return undefined;
  const body = (x: Pick<FightLayout["hero"], "feet" | "height">): Rect => figureRect(x.feet, x.height, l.kerb.y), from = body(f).x;
  return { to: from - f.plate.x, room: from - Math.max(...[l.hero, ...l.foes].filter((o) => o.feet.x < f.feet.x).map((o) => body(o).x + body(o).w)) };
}

/** How wide the ring at a foe's feet is while what is held can go on him, in px. */
const AIM_RING = 46;

export function PhoneFight(props: Props) {
  const { model: m, send, box } = props;
  const underStory = useStrips(m.shell.intro, box.size.w);
  const on = useHandOn(), text = useTextFactor();
  /** The card the last press of a finger was on. */
  const pressed = useRef<number | null>(null);
  /** She points at riding on, or at landing on the place's thing. */
  const [asksRide, setAsksRide] = useState(false), [asksThing, setAsksThing] = useState(false);
  const [overFoe, setOverFoe] = useState<number | null>(null);
  const dragged = useSyncExternalStore(drags.subscribe, draggedFromHand, draggedFromHand);
  const air = useSyncExternalStore(drags.subscribe, inTheAir, inTheAir);
  const lineHeld = useSyncExternalStore(drags.subscribe, draggingLine, draggingLine);
  const over = useSyncExternalStore(drags.subscribe, dragOver, dragOver);
  // The card she looks at: the one carried, the one under her finger, or the one picked up.
  const looksAt = dragged ?? on.looked ?? m.aim;
  // Over the Wood Chipper nothing of it is played.
  const { would, said } = useWould(m, over === DROP.chipper ? null : looksAt, over), brings = useBrings(m, over === DROP.chipper ? null : looksAt, over), onEach = useOnEach(m, dragged ?? m.aim), foreseen = useOnHer(m, over === DROP.chipper ? looksAt : null), keeps = useKeeps(m, would), firstFight = useFirstFights(fightId(m.obs));
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  usePaceVars();
  const store = useStore(), deal = store.deal(), toRead = asksToRead(store.lesson());
  const o = pageObs(m);
  const enc = encounterOf(o);
  const l = phoneLayoutFor(m, box);
  const trick = mechOf(o)?.line.spot.trick ?? null;
  const cooks = endsOnTheCook(o?.run.map);
  useAnswered(enc?.turn ?? null, () => (setOverFoe(null), setAsksRide(false), setAsksThing(false)));
  const knewStops = useRef<Pick<ReturnType<typeof endsOn>, "costs" | "lost" | "stops"> | null>(null);
  if (o === null || enc === null || l === null) return null;
  const v = m.view, laid = laidFoes(m) ?? enc, boss = bossName(laid);
  const bossAt = boss.uid === null ? 0 : figureRect(placeOf(l, boss.uid).feet, placeOf(l, boss.uid).height, l.kerb.y).x, nameFrom = besideHer(l, box).x + SAID_LEAST + 6;
  const presented = v?.encounter ?? null;
  const dealt = presented !== null && presented.turn > 0;
  const foes = standing(laid, v);
  const mech = lessOff(mechOf(o), m.crumpled);
  const crowd = mech?.line.crowd ?? null;
  const chipper = mech?.line.chipper ?? null;
  const name = (uid: number): string => ((e) => e?.cast ?? e?.name ?? "one of them")(laid.enemies.find((e) => (e.uid as number) === uid));
  const act = (key: ActionKey) => send({ kind: "act", key });
  const openPile = (drawer: string) => send({ kind: "drawer", open: drawer });
  const blocked = () => m.shell.replayKind === "other";
  // Who comes over to her on a phone strikes where it says who is next in: that is gone for their turn.
  const aside = m.shell.replayKind === "other";
  const legal = new Set(m.legal.map((x) => x.key as string));
  const lands = landings(o.turn);
  const skate = skateEnd(o.turn);
  const theirs = m.shell.replayKind === "other", rides = rideLeaves(o, asksRide && !theirs);
  // Gone as they set out: whoever comes over to her passes where it hangs.
  const opening = theirs ? [] : openingLines(enc, mech?.line ?? null, boardLine(o, deal));
  const aim = m.aim;
  const aimKeys = aim === null ? [] : playsOf(m.legal, aim);
  const held = presentedHand(m)!;
  const looks = held.hand.find((h) => (h.uid as number) === looksAt) ?? null;
  const { asked, costs, moves, lefts, lost, stops, thing } = stillStopped(knewStops, endsOn(o, enc, would, { theirs, line: lineHeld ? { over } : null, ride: asksRide, thing: asksThing, foe: dragged !== null || aim !== null ? null : overFoe, held: { each: onEach, on: over } }), o.turn !== null && would === null, enc.pending !== null);
  const back = litTricks(o, would, asked);
  const pointed = asked === null ? undefined : o.turn?.ends.find((e) => e.key === asked);
  const hits = lineHeld ? [] : willHit(l, box.size.w, PHONE_UNIT, pointed);
  // Where the words of what lies under the iron stand that is weighed against the foes: LAND's, RIDE ON's and a held card's.
  const herSide = { [TIP_STANDS]: `foot ${overIron(l)} ${10 * l.u} ${400 * l.u}` };
  const look = landLook(l, { phone: true, w: box.size.w, to: box.size.w }, holdsOf([...lands.values()], costs, would), text);
  // What each will do, over his head: nobody's over another's.
  const { does, rows } = overRows(l, foes.map((e) => ({ uid: e.uid as number, intent: overHead(e, enc, { costs, lost, moves }, mech, would?.then.deeds), over: costs.blows.get(e.uid as number), stops: stops.has(e.uid as number) })), box.size.w, (uid) => 0.75 * asideOf(mech?.line.daemons, uid));
  const asking = asksOver(mech, does, box.size.w);
  const picked = aim === null ? undefined : held.hand.find((x) => x.uid === aim), aimName = aim === null ? "" : picked === undefined ? "the card" : cardLabel(picked);
  const heldUid = dragged ?? aim;
  const heldFor = heldUid === null ? [] : playsOf(m.legal, heldUid);
  // What is held, and where it goes from each place: the places that take it are marked, and the one it is over shines.
  const heldTo: HeldTo = (target) => (lineHeld ? lineGoes(lands, target) : heldUid === null ? null : cardGoes(heldFor, feedOf(m.legal, heldUid) !== null, target));
  const mark = marksOf(heldTo, over, (place) => (lineHeld ? landingMatters(landingAt(lands, place)!) : placeMatters(place, onEach, would ?? foreseen)));
  // A card held that plays with no foe lights the stage it can go on (LN503; looker-rules 3).
  const stageLit = playAt(heldFor, DROP.stage) !== null;
  const onHer = mark(DROP.stage);
  const takes = dragged === null && !blocked() ? freePlay(aimKeys) : null;
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  const done = m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null;
  const pick = (uid: number) => {
    const msg = tapPick(playsOf(m.legal, uid), aim, uid, feedOf(m.legal, uid) !== null);
    if (msg !== null) send({ kind: "local", msg });
  };
  /** Lifts a card of the hand: a mouse's press once it moves, a finger's out of the row by its top, at that move (`now`). */
  const lift = (uid: number, event: Lifts, now?: PointerEvent) => {
    const el = handCard(uid);
    if (el === null || choice !== null || (playsOf(m.legal, uid).length === 0 && feedOf(m.legal, uid) === null)) return;
    startDrag({
      uid,
      from: ZONE.hand,
      event,
      card: liftedFrom(el, event),
      ...(now === undefined ? {} : { now }),
      blocked,
      takes: (target) => cardMeets(playsOf(m.legal, uid), target),
      away: true,
      onDrop: (card, target, drag) => {
        if (target === DROP.chipper) {
          const feed = feedOf(m.legal, card);
          if (feed !== null) act(feed);
          return feed === null ? "none" : "taken";
        }
        const key = playAt(playsOf(m.legal, card), target);
        if (key === null) {
          if (target === null && asksWhom(playsOf(m.legal, card), drag, l.hand.y) && aim !== card) send({ kind: "local", msg: { t: "aim", card } });
          return "none";
        }
        act(key);
        return "taken";
      },
    });
  };
  const shut = shutsNext(mech?.line, pointed);
  /** What a card of hers shows, in the hand and carried alike: its coin (would.ts `coinOf`) and its numbers as they are now. */
  const shows = (h: (typeof held.hand)[number]) => {
    const stamp = stampOf(h, mech, holdsPart(o, "locals_only")) ?? stampNext(shut, h.uid), cost = coinOf(h, mech?.line, would, h.uid === looksAt);
    return { stamp, drawn: withIdle(stamped(faceOf(cost === h.cost ? h : { ...h, cost }, h.uid, herOf(o, mech)), stamp, againOf(h, mech)), mech) };
  };
  const styleHeld = styleOf(held.hand, onHer === null ? null : heldUid);
  const card = phoneCard(box);
  // A card shows its whole face over the hand while it is pressed, or picked up for its foe, up to the line on the kerb's iron: what the card makes of its points is read there.
  const peekH = Math.min(Math.round(card.h * 1.5), l.hand.y + card.h - l.kerb.y - l.kerb.iron - 2);
  const peekW = Math.round((peekH * card.w) / card.h);
  const lies = on.lay(held.hand.map((x) => x.uid), l.hand.w, { ...phoneRow(card, peekW), middle: l.stage.w / 2 - l.hand.x }, aim, dragged !== null);
  const peeked = held.hand[lies.at] ?? null;
  const gets = getsNext(o, held.hand, heldUid, peeked?.uid ?? null, m.shell.replayKind === "own");
  /** Where the card that is up stands. */
  const peek: Rect | null = peeked === null ? null : { x: l.hand.x + lies.way!.x, y: l.hand.y + card.h - peekH, w: peekW, h: peekH };
  const { stamp: peekStamp, drawn: peekFace } = peeked === null ? { stamp: null, drawn: null } : shows(peeked);
  const speaks = m.said != null || (m.greeted !== true && opening.length > 0), saidNow = m.said != null ? saidLines(m.said, mech) : opening;
  const chalked = trick === null ? [] : chalkedRects(trick.key, l, box.form), strip = mech === null ? null : thingStrip(l, mech.line);
  // Two Styles lay over the heat of Suet's pot and the button on it: where nobody is to come and nothing is said, they hang over it.
  const overPot = trick !== null && thingAt(l, trick.key).own && !speaks && skate === null && mech !== null && mech.line.next.length === 0;
  const beside = besideHer(l, box), bare = (uid: number): boolean => rows.has(uid) && !asking.has(uid);
  const owes: readonly Rect[] = mech === null || owesBeside(mech.debt, bare).length === 0 ? [] : [{ ...beside, y: l.kerb.y - OWES_HIGH, h: OWES_HIGH }];
  const owesThere = owes.length > 0 ? OWES_ROW : 0;
  // RIDE ON says nothing of its price meanwhile.
  const plays = theirs || (enc.pending !== null && choice === null) || (store.lesson() !== null && !legal.has(m.obs?.turn?.sticker ?? "")), sticker = m.obs?.turn?.sticker ?? null;
  const sum = sumStands(costs.tail, (firstFight || asksRide) && !plays && choice === null && sticker !== null && m.obs?.screen.view === "encounter");
  const noteFloor = floorBeside({ x: beside.x, w: beside.w, foot: l.kerb.y - 4 - owesThere }, sum, l, "phone");
  const heldNote = theirs ? null : heldSays(o, heldUid, heldFor.map((x) => x.target), l.foes.find((f) => DROP.foe(f.uid) === over)?.uid ?? null);
  // Every name whole, in two rows where one is too narrow for them. Regression (played by thumb, 2026-12-25): of three of them stood "CROW", "VER +" and "SPIN".
  const styles = hangsHere(trick) ? besideSign(mech!.line, costs.place, box, IN_PLAY_H) : inPlayRect(l, box, overPot, 0, [...chalked, ...owes, ...(strip === null ? [] : [strip])], Math.min(2, stylesRows(beside.w, styleHeld === null ? held.inPlay : [...held.inPlay, styleHeld], "phone")));
  const herPlate = heroPlate(o, enc, v, mech), lineThen = would?.then.line ?? rides;
  const falls = kerbFalls(l.kerb, box);
  const counted = { landed: m.landed ?? null, obs: o, dial: dialIn(l, enc.enemies), at: { x: l.hero.feet.x + l.hero.height * 0.46, y: l.hero.feet.y - l.hero.height * (looseEnd(trick, l.stage) > 0 ? 0.3 : 0.66) }, on: (uid: number) => chestIn(l, uid), thing: trick === null ? null : thingAt(l, trick.key).at, wide: box.size.w, until: Math.min(box.size.w, ...l.foes.map((f) => f.feet.x - f.height * 0.5)), unit: PHONE_UNIT };
  // Her lesson may ask for it to be read with a line up.
  const bodies = useBodies(act), fresh = mech !== null && (nothingDone(enc, mech.line, held) || toRead);
  // How far down the place's sign reaches: its rule is on it, in two lines, until she has done something.
  const hangsTo = Math.max(TOP.foot, fresh && trick !== null ? markFoot(mech?.line ?? null, box, saidOn(trick, box, l).foot, true) : 0);
  return (
    <div ref={underStory} data-region="fight" {...(still ? {} : { "data-ends": "own" })}
      {...{ [TIP_STANDS]: `foot ${overIron(l)}` }} {...(m.landed == null && m.lineOff !== true ? {} : { "data-lands": "" })} {...(m.theirs === true ? { "data-theirs": "" } : {})} style={{ position: "absolute", inset: 0, userSelect: "none", ...unit(l.u), ...boardStands(box, l.bandTop), ...wouldPace(still) }} onPointerDownCapture={bodies.onPointerDownCapture} onClick={(e) => void (bodies.takes(e) || pressBeside(aim, send)(e))}>
      <Foretold.Provider value={said}>
      <style>{WOULD_FRAMES}</style>
      {mech !== null && Object.keys(mech.line.worn).length > 0 && <style>{SCUFFED}</style>}
      {mech !== null && <WholeMeals line={mech.line} />}
      {crowd !== null && <ParkDark foes={enc.enemies} rect={l.stage} />}
      {crowd !== null && <HerHouse n={crowd.n} foes={enc.enemies} line={mech!.line.herLine} draws={m.draws ?? null} over={isOver(enc.enemies, foes, encounterOf(m.obs) === null)} l={l} />}
      <div data-drop={DROP.stage} aria-hidden="true" {...(stageLit ? { "data-drop-lit": "true" } : {})} style={{ ...at(l.stage), pointerEvents: "none" }} />
      <HerLight on={onHer !== null} hero={l.hero} />
      {onHer !== null && gets === null && styleHeld === null && <TakesRing place={DROP.stage} at={l.hero.feet} wide={AIM_RING} takes={onHer} phone />}
      <FigureAnchor name={game.words?.hero ?? "You"} line={herPlate.tip ?? ""} page={herPlate.page} rect={figureRect(l.hero.feet, l.hero.height, l.kerb.y)} figure={herPlate.figure} />
      <FightKerb {...props} o={o} l={l} plate={herPlate} then={would?.then ?? null} hand={held.hand} name={game.words?.hero ?? "You"} signs={mech !== null && dealt && (
        <>
          {crowd !== null && <CrowdSign crowd={crowd} phone />}
          <BoardSign line={mech.line} phone />
        </>
      )} />
      {foes.map((e) => {
        const uid = e.uid as number;
        const f = l.foes.find((x) => x.uid === uid);
        if (f === undefined) return null;
        const owed = debtOn(mech, uid);
        const end = lands.get(uid);
        // Nothing of hers held or up: a tap anywhere on him lands on him, as one on the strip does.
        const presses = end !== undefined && legal.has(end.key) && !theirs && heldUid === null && peeked === null && !lineHeld ? end : null;
        const plate = foePlate(e, enc, v, upBy(mech, mechOf(m.obs), m.fallen ?? null), o.gods, o.seized, true, costs.blows.get(uid), lefts.get(uid) ?? null, hitsBackFor(o.turn, uid, presses));
        const dropRect = foeDropRect(f);
        const k = aimKeys.find((x) => x.target === uid)?.key ?? null;
        const taking = mark(DROP.foe(uid));
        const then = end === undefined ? undefined : endThen(would, end.key), strip = { x: Math.round(f.plate.x + f.plate.w / 2), y: landTop(l) - Math.round(landUp(look) * l.u) };
        const comes = landsWith(would, `endTurn:land:${uid}`), none = mech === null ? null : noLanding(mech.line, uid);
        const mayLand = end !== undefined && legal.has(end.key) && !theirs, says = mayLand || (end === undefined && (comes !== null || (none !== null && plate.hp > 0 && !theirs)));
        // A card that is up lies over all of the page. What it would lie over of his column goes up onto its head, his health and the landing on him as they stand one over the other.
        const half = says ? (landWide(look) * l.u) / 2 : 0, from = Math.min(f.plate.x, strip.x - half), to = Math.max(f.plate.x + f.plate.w, strip.x + half + (says ? landOut(look) * l.u : 0));
        const hop = onItsHead(peek, { x: from, w: to - from, foot: says ? strip.y + landHigh(look) * l.u : f.plate.y + f.plate.h }, signsAt(o, l, box.size.w));
        const aimed = k === null ? plate : { ...plate, tip: `Tap to play ${aimName} on ${name(uid)}. ${plate.tip ?? ""}`.trim() };
        return (
          <div key={uid} {...pointing(() => setOverFoe(uid), () => setOverFoe((x) => (x === uid ? null : x)))}>
            <div data-drop={DROP.foe(uid)} aria-hidden="true" style={{ ...at(dropRect), pointerEvents: "none" }} />
            <Written f={f} enemy={e.enemy as string} trick={trick} />
            {hammersOf(f, e.enemy as string).map((r) => <span key={r.x} data-tip-clear="" aria-hidden="true" style={{ ...at(r), pointerEvents: "none" }} />)}
            {k === null && presses === null && <FigureAnchor name={whoHeIs(e, cooks)} line={plate.tip ?? ""} page={plate.page} rect={figureRect(f.feet, f.height, l.kerb.y)} figure={plate.figure} />}
            {k !== null && <AimAt card={aimName} foe={name(uid)} actionKey={k} rect={dropRect} body={figureRect(f.feet, f.height, l.kerb.y)} />}
            {presses !== null && <LandAt actionKey={presses.key} name={whoHeIs(e, cooks)} line={plate.tip ?? ""} rect={{ ...dropRect, h: strip.y + landHigh(look) * l.u - dropRect.y }} body={figureRect(f.feet, f.height, l.kerb.y)} />}
            {taking !== null && <TakesRing place={DROP.foe(uid)} at={f.feet} wide={AIM_RING} takes={taking} phone />}
            {/* What he meant to do is over on the frame that fells him, or pays him. */}
            {plate.hp > 0 && !walksOff(m.said, uid) && <FoeIntent figure={plate.figure} uid={uid} intent={does.get(uid)!.intent} over={costs.blows.get(uid)} stops={stops.has(uid)} out={goesOut(m.draws, uid)} name={whoHeIs(e, cooks)} at={{ x: rows.get(uid)!, y: does.get(uid)!.foot }} k={l.u} h={does.get(uid)!.h} deed={does.get(uid)!.deed} traits={e.traits} owes={mech !== null && <OwesMark line={mech.line} foe={uid} relics={o.run.relics} phone={{ over: owesOver(does.get(uid)!, asking.get(uid)) }} />} asks={owed !== null && asking.has(uid) && <Asks debt={owed} then={asksThen(would?.then.debts, owed)} px={ASKS_PX.over} style={overHis(asking.get(uid)!)} />} />}
            <div {...{ [ON_HEAD]: hop }} style={{ ["--iron" as string]: `${marksOver(l, hop)}px`, ...at(f.plate), translate: hopped(hop), transition: GOES_UP, ...(hop === 0 ? {} : { zIndex: "var(--z-live)" }) }}>
              <FoePlate leaves={walksOff(m.said, uid)} fallen={m.fallen ?? null} rising={risesAgain(mech, uid)} left={lefts.get(uid) ?? null} plate={aimed} name={whoHeIs(e, cooks)} k={l.u} wide={f.plate.w} high={f.plate.h} before={roomBefore(l, f)} aimed={k !== null} clear actionKey={k ?? presses?.key ?? null} style={{ ...OWN_LAYER, ...(taking !== null ? takesPlate(taking) : {}) }} />
            </div>
            {says && <span {...herSide} {...{ [STRIP_ON_HEAD]: hop }} style={{ ...ONTO_HEAD, translate: hopped(hop) }}>
              {mayLand ? <LandMark end={end} aimed={k !== null} taken={takes !== null} points={asked === end.key || (lineHeld && over === DROP.foe(uid))} then={then === undefined ? undefined : then.then} at={strip} look={look} name={name} his={e.hp} hp={m.obs?.run.hp ?? null} block={enc.block} price={costs.prices.get(end.key)!} parts={costs.strips.get(end.key) ?? []} thing={thing} /> : comes !== null ? <LandComes then={comes} at={strip} look={look} uid={uid} price={costs.prices.get(`endTurn:land:${uid}`)!} /> : <NoLanding why={none!} at={strip} look={look} taken={takes !== null} />}
            </span>}
            {skate !== null && skate.foe === uid && legal.has(skate.key) && !theirs && <SkateMark end={skate} h={SKATE_H} style={{ position: "absolute", left: skateAt(l).x, top: skateAt(l, hangsTo).y, minHeight: PHONE.tap, zIndex: "var(--z-live)" }} />}
          </div>
        );
      })}
      {takes !== null && <StageTake card={aimName} actionKey={takes} rect={l.stage} touch says={teaches(o, enc.turn, mech?.line ?? null)} />}
      <OverStage takes={takes} act={act}>
      {mech !== null && <Line phone line={mech.line} lies={l.line} k={l.u} his={hisChip(mech.line, o, dealt ? lineThen : null, m.hung ?? null)} up={peek} then={lineThen} gets={gets} same={looksAt} on={landedOn(o.turn, asked)} cards={laidChips(mech.line, o, m.wiped ?? [], dealt ? lineThen : null, dealt && !theirs && (asksRide || goesRound(o, looksAt)), dealt && !theirs ? back : undefined)} turn={o.turn} dealt={dealt} land={act} blocked={blocked} takes={onHer} counted={counted} />}
      <RideSum sum={sum} l={l} form="phone" lift={owesThere} />
      {heldNote !== null && noteFloor !== null && <HeldNote says={heldNote} form="phone" on={{ ...noteFloor, foot: noteFloor.foot - LINE_LIFTS }} />}
      {mech !== null && <Owes debt={mech.debt} then={would?.then.debts ?? null} px={mech.debt.owed.some((d) => d.ways.length > 0) ? owedPx(mech.debt.owed, beside.w, ASKS_PX.beside) : ASKS_PX.beside} bare={bare} at={{ left: beside.x, bottom: box.size.h - l.kerb.y + OVER_PLATE, flexWrap: "wrap", maxWidth: Math.min(beside.w, clearOfChalk(chalked, beside.x, l.kerb.y - OWES_HIGH, l.kerb.y) - beside.x) }} />}
      <HisName who={himself(mech, o.run.act)} at={{ x: 10, y: 6, w: Math.min(...l.foes.map((f) => f.feet.x - f.height * 0.5), ...[...does.values()].map((d) => d.x - d.wide / 2), l.stage.w * 0.55) - 16, h: 66 }} />
      {mech !== null && mech.line.mark !== null && <MarkHangs mark={mech.line.mark} l={l} hung={m.hung ?? null} />}
      {mech !== null && <MarkSign line={mech.line} box={box} l={l} price={costs.place} fresh={fresh} />}
      {mech !== null && <PlaceSign key={trick?.key ?? "none"} line={mech.line} place={wayOf(String(enc.case.id)) ?? enc.case.name} lit={trick !== null && wouldDo(o.turn, trick)} then={would?.then.spot} price={costs.place} paid={m.paid ?? null} struck={m.struck === true || pointed?.loses === true} box={box} l={l} fresh={fresh} plays={m.shell.replayKind !== null} card={(uid) => cardSeen(o, uid)} />}
      <div data-goes="all-out" style={{ display: "contents" }}>
      {trick !== null && <SpotMoves trick={trick} turn={enc.turn} lit={m.shell.replayKind !== "other" && wakes(o.turn, trick, would?.then.spot)} next={mechOf(m.obs)?.line.spot.trick ?? null} paid={m.paid ?? null} landed={m.landed ?? null} guard={guardOf(trick.key, enc.enemies, v?.encounter?.enemies)} live={liveThings(trick, enc.enemies, v?.encounter?.enemies, pointed)} l={l} />}
      {trick !== null && trick.state === "open" && <SpotThing line={mech!.line} next={rides === null ? null : thingNext(o)} paid={m.paid ?? null} turn={o.turn} under={hits.map((x) => x.rect)} then={would === null ? undefined : { spot: would.then.spot, end: endThen(would, END.thing)?.then, total: would.then.line.total }} l={l} legal={legal} name={name} hp={m.obs?.run.hp ?? null} block={enc.block} price={costs.prices.get(END.thing)} parts={costs.strips.get(END.thing) ?? []} onAsk={setAsksThing} live={!theirs} taken={takes !== null} takes={mark(DROP.thing)} phone />}
      {trick !== null && <MakesRoom whole landed={counted.landed} obs={counted.obs}><Hung trick={trick} then={would?.then.spot} l={l} paid={m.paid ?? null} named={(m.comes ?? null) !== null} hard={o.run.difficulty === "hard"} phone /></MakesRoom>}
      <div style={aside ? { ...ASIDE, opacity: 0 } : ASIDE}>
        {mech !== null && dealt && <NextIn line={nextAs(withWaiting(m.next ?? mech.line, mech.debt, o.run.act, newcomers(enc, m.view)), pointed)} out={staysOut(o, would, asked)} comes={letsIn(pointed)} phone {...phoneNext({ ...mech.line, ...withWaiting(m.next ?? mech.line, mech.debt, o.run.act, newcomers(enc, m.view)) }, costs.place, box, l, fresh)} />}
      </div>
      {mech !== null && <Companion line={mech.line} relics={o.run.relics} pops={m.pops ?? []} hero={l.hero} looks={looks} phone />}
      {/* Under what her parts do and what is said, which stand over it. */}
      {chipper !== null && dealt && <Chipper view={chipper} layout={l} pops={m.pops ?? []} takes={heldUid === null ? null : feedOf(m.legal, heldUid)} mark={mark(DROP.chipper)} picked={dragged === null && aim !== null ? aimName : null} over={over === DROP.chipper} meal={mealOf(held.hand, heldUid)} touch />}
      </div>
      <BossName comes={m.comes ?? null} name={boss} his={bossAt} from={nameFrom} y={l.stage.y + l.stage.h * 0.49} size={NAME_HIGH} />
      <FourLit {...counted} />
      <LandingCount {...counted} />
      {counted.thing !== null && <Pours landed={counted.landed} paid={m.paid ?? null} at={counted.thing} unit={PHONE_UNIT} />}
      <WayUp landed={counted.landed} obs={counted.obs} />
      <FightEnds ends={m.ends ?? null} layout={asTheyStand(l, m)} falls={falls} />
      <BlowMarks layout={l} wide={box.size.w} unit={PHONE_UNIT} landed={counted.landed} obs={o} />
      <WillHit hits={hits} />
      <PayFlight paid={m.paid ?? null} phone />
      <LiftFlight lifted={m.lifted ?? null} at={(uid) => chestIn(l, uid)} phone />
      <CarriedCard taken={m.taken ?? null} layout={l} />
      <SignAnswers draws={m.draws ?? null} />
      <FallenWords fallen={m.fallen ?? null} short={shortOf(trick)} at={overFallen(l, m.fallen ?? null, { signs: l.kerb.iron + MARK_H.phone, size: 20 })} size={20} wide={box.size.w} />
      <div data-goes="all-out" style={{ display: "contents" }}>
      <Stopped fired={m.fired ?? null} faces={held.inPlay} />
      <MakesRoom landed={counted.landed} obs={counted.obs}>
        {(held.inPlay.length > 0 || styleHeld !== null) && <InPlay faces={held.inPlay} fired={m.fired ?? null} phone zone={ZONE.inPlay} style={{ ...at(styles), ...(styles.h > IN_PLAY_H ? { flexWrap: "wrap", alignContent: "flex-start" } : {}), ...(hangsHere(trick) ? { justifyContent: "flex-end" } : {}) }} {...styleLies(styleHeld, onHer, true)} />}
        {held.inPlay.length > 0 && <CutPlus on={`${held.inPlay.map(faceTitle).join()} ${styles.w} ${styles.h}`} rows={styles.h > IN_PLAY_H ? 2 : 1} />}
      </MakesRoom>
      {/* What a part of hers does is there for a moment, over the Styles, which stay. */}
      {(m.ends ?? null) === null && <PartPops pops={m.pops ?? []} relics={o.run.relics} at={popsAt(l.hero, true, looseEnd(trick, l.stage))} phone />}
      {/* The gods' moment while a step replays, else the fight's own line until her first action (T7 r6, first-timer 2). */}
      <LetOff said={m.said} on="phone" stage={l.stage} wide={box.size.w} top={0.3} />
      <NoBrakes round={m.round} stage={l.stage} wide={0.66} top={0.24} />
      {speaks && (
        <SaidBeside chalked={chalked} name={(m.comes ?? null) === null ? Infinity : bossAt - laidName(boss, bossAt, NAME_HIGH, nameFrom).wide} under={trick === null ? 0 : Math.max(fresh ? markFoot(mech?.line ?? null, box, saidOn(trick, box, l).foot, true) : 0, hungFoot(trick, l))} then={m.said != null ? saidThen(m.said, "phone") : saidAsHeStands(presented)} lines={saidNow} theirs={saidBy(saidNow, enc.enemies) === null ? null : Math.min(...[...does.values()].map((d) => d.x - d.wide / 2))} l={l} box={box} attrs={m.said != null ? { "data-said": m.said.ev } : { "data-spoken": "" }} />
      )}
      {crowd !== null && dealt && <CrowdAsk crowd={crowd} says={wholeLine(enc.stage.line)} rect={{ ...l.stage, h: Math.min(l.stage.h, l.kerb.y + l.kerb.iron) }} phone guest={(o as SkateObs).trace !== undefined} />}
      {crowd !== null && dealt && (
        <div style={{ ...at(l.stage), zIndex: "calc(var(--z-live) + 1)", pointerEvents: "none" }}>
          <TurnedUp o={o} w={l.stage.w} h={l.stage.h} side="right" />
        </div>
      )}
      </div>
      </OverStage>
      <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0, color: "var(--game-bone)" }}>
        <Board form="phone" />
      </div>
      <Wheel form="phone" n={dealt ? (presented?.energy ?? null) : null} of={enc.energyPerTurn + (mech?.line.energyOver ?? 0)} then={would?.then.energy}>
        {mech !== null && dealt && <span style={{ position: "absolute", display: "flex", left: "50%", top: `calc(100% + ${u(3)})`, transform: "translateX(-50%)" }}><OnceOff line={mech.line} phone /></span>}
      </Wheel>
      <Pile form="phone" x={PILES.draw} of="draw" n={held.draw} then={would?.then.draw} lit={goesBack(o, would, asked).size > 0} shuts={pileShuts(shut, "draw")} onOpen={openPile} />
      <Pile form="phone" x={box.size.w / l.u - PILES.played} of="discard" top={held.last} n={held.discard} shuts={pileShuts(shut, "discard")} onOpen={openPile} />
      <Undo form="phone" right={PILES.undo} />
      <div data-goes="" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {/* What a finger went down on is what it presses, though the row has made way since. */}
        <div
          data-zone={ZONE.hand}
          // A held card's words stand on the stage at her side, over neither the hand nor the foes (the owner's sheet, 2026-12-24).
          {...herSide}
          ref={on.zone.ref}
          onPointerDownCapture={(e) => {
            pressed.current = on.finger(e);
            on.see(pressed.current);
          }}
          onPointerDown={(e) => {
            const uid = pressed.current;
            if (uid === null) return;
            if (e.pointerType === "mouse") lift(uid, e.nativeEvent);
            else if (e.isPrimary) on.along(e.nativeEvent, uid, lift);
          }}
          onPointerUp={() => setTimeout(on.gone, PRESS_ENDS_MS, pressed.current)}
          onPointerCancel={() => on.gone(pressed.current)}
          onClickCapture={(e) => {
            const uid = pressed.current;
            if (e.detail === 0 || uid === null || uid === lies.under(e, true)) return;
            e.preventDefault();
            e.stopPropagation();
            if (choice === null) pick(uid);
            else handCard(uid)?.closest("button")?.click();
          }}
          style={{ position: "absolute", left: l.hand.x, top: l.hand.y, width: l.hand.w, height: l.hand.h, isolation: "isolate", touchAction: "none", pointerEvents: "auto" }}
        >
          {held.hand.map((h, i) => {
            const p = lies.row.spots[i]!;
            const style = { position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" } as const;
            const chosen = choice === null ? null : (m.legal.find((x) => x.action.t === "chooseCard" && (x.action.card as number) === h.uid)?.key ?? null);
            const plays = choice === null ? playsOf(m.legal, h.uid) : [];
            const feeds = choice === null && feedOf(m.legal, h.uid) !== null;
            const { stamp, drawn } = shows(h), playable = choice === null ? h.playable : chosen !== null;
            return (
              <div key={h.uid} {...{ [HAND_PLACE]: h.uid }} {...darkened(stamp)} {...cannot(playable)} style={{ position: "absolute", left: p.x + (lies.way?.by[i] ?? 0), top: 0, width: p.w, height: card.h, zIndex: i + 1 }}>
                <div style={{ position: "absolute", inset: 0, ...(air === h.uid ? { opacity: 0 } : {}) }}>
                  <HandControl card={h} note={handNote(h, mech, stamp)} plays={plays} feeds={feeds} chosen={chosen} choosing={choice !== null} aimed={aim === h.uid} onPick={() => pick(h.uid)} style={style}>
                    <SlimFace counts={mech?.line.worn[String(h.uid)]} face={drawn} w={p.w} h={card.h} zone={ZONE.hand} playable={playable} selected={aim === h.uid} inSight={p.inSight} says={choice !== null ? choiceSays(h.uid, chosen) : drawn.cost === h.cost ? costSays(drawn, plays) : null} />
                    <Brings phone bring={brings.get(h.uid)} w={p.w} inSight={p.inSight} top={0} cut={pinnedOf(drawn.pinned ?? "").symbols} />
                    {stamp !== null && <HandStamp stamp={stamp} brief left={2} top={2} />}
                  </HandControl>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <span {...herSide} style={{ display: "contents" }}><Asked onAsk={setAsksRide}>
        <RideOn form="phone" floor={(m.said == null && speaks && boardLine(o, deal) !== null) || (mech !== null && ruleFirst(mech.line, enc)) || heldNote !== null ? null : noteFloor} turn={m.obs?.turn ?? null} name={name} price={m.obs?.turn?.sticker == null ? undefined : costs.prices.get(m.obs.turn.sticker)} keeps={keeps} again={againFirst(m.obs)} parts={costs.tail} thing={thing} block={enc.block} open={(mech?.line.cards.length ?? 0) > 0} noGrip={mech?.line.grip === 0 && mech.line.marks.grabbedBy === null} offSign={offSign(mech?.line ?? null, false)} choosing={choice === null ? null : { says: choiceWords(choice), left: choice.remaining, done }} asked={asksFirst(mech?.line ?? null)} over={m.obs?.screen.view !== "encounter"} playing={plays} hp={m.obs?.run.hp ?? null} />
      </Asked></span>
      {/* The card up or under the finger, whole, over the plates its top reaches: it is what is being read. */}
      {peeked !== null && peek !== null && (
        <div data-peek="" data-goes="" data-peek-of={peeked.uid} {...darkened(peekStamp)} {...cannot(peeked.playable)} aria-hidden="true" style={{ ...at(peek), zIndex: "calc(var(--z-live) + 2)", pointerEvents: "none", filter: "drop-shadow(0 6px 10px var(--shadow))", ...LETTER }}>
          <Scuffed counts={mech?.line.worn[String(peeked.uid)]} uid={peeked.uid}>
            <Card face={{ ...peekFace!, uid: -1 }} w={peekW} h={peekH} zone="peek" playable={peeked.playable} kindWord={false} textLeast={PHONE.rules} />
          </Scuffed>
          <Brings phone bring={brings.get(peeked.uid)} w={peekW} top={0} cut={pinnedOf(peekFace!.pinned ?? "").symbols} />
          {peekStamp !== null && <HandStamp stamp={peekStamp} left={4} top={4} />}
        </div>
      )}
      {mech !== null && <LineHeld phone line={mech.line} cards={() => laidChips(mech.line, o, [], null)} l={l} wide={box.size.w} strong={over !== null && mark(over)?.strong === true} />}
      <DragLayer
        faceOf={(uid) => {
          const h = held.hand.find((x) => x.uid === uid);
          return h === undefined ? null : shows(h).drawn;
        }}
        sizeAt={sizeOver(onEach, heldTo(DROP.chipper) !== null)}
        draw={(face, w, h) => {
          const own = drags.get() ?? { w, h };
          return (
            <Carried w={w} h={h} own={own}>
              {/* A card of the hand is as narrow in the air as in its row, and shows what it shows there: words begun on it were cut (2026-12-23). */}
              <Scuffed counts={mech?.line.worn[String(face.uid)]} uid={face.uid}><SlimFace face={face} w={own.w} h={own.h} inSight={own.w} /></Scuffed>
              {dragged !== null && would !== null && <CarriedSays now={would.now} then={would.then} strong={(mark(over ?? "") ?? onHer)?.strong === true} phone large={own.w / w} />}
            </Carried>
          );
        }}
      />
      </Foretold.Provider>
    </div>
  );
}
