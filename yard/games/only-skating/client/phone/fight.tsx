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
// - the line (phone/line.tsx) dragged onto a foe lands it there; a tap on a foe's landing ring lands too;
// - a tap on the kicktail rides (or stays on); UNDO stands over it;
// - a hold opens words on anything, and the lift after it plays nothing (the shell's anchors, ui/Tip.tsx).
//
// The run bar is the phone's (phone/bar.tsx): her health is her plate's. A choice from the hand the engine waits on says
// so in the bar's middle, never over the hand, and DONE takes the kicktail's place (L100).

import { capitalize, cardLabel } from "../../../../packages/core/src/index.ts";
import type { EnemyView, FoeTrait } from "../../../../packages/core/src/index.ts";
import type { CSSProperties, ReactNode } from "react";
import { useRef, useState, useSyncExternalStore } from "react";
import { ATTR } from "../../../../packages/shell/src/page.ts";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import type { ActionKey, FigureId, Intent, Rect, ViewProps, StatusChip } from "../../../../packages/shell/src/game.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { ActionButton, UiButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../../packages/shell/src/ui/DragLayer.tsx";
import { drags, startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { InPlay } from "../../../../packages/shell/src/ui/InPlay.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../../packages/shell/src/ui/UndoButton.tsx";
import { game } from "../../content/index.ts";
import { wayOf } from "../../content/keys.ts";
import { Chipper, feedOf, mealOf } from "../chipper.tsx";
import { BoardSign, NoLanding, noLanding } from "../board-sign.tsx";
import { BossName, bossName } from "../boss-name.tsx";
import { ParkDark, darkOf } from "../park-dark.tsx";
import { CrowdAsk, CrowdSign } from "../crowd.tsx";
import { AIMED_LOOK, CLICKS, cardSeen, nothingDone, FEED_LINE, FallsMark, LosesTurn, OWN_LAYER, HitMark, OnceOff, RideAsked, OverStage, StageTake, choiceSays, costSays, freePlay, lineChips, noted, nothingToPlay, plannedCost, playAt, playsOf, saidLines, boardLine, openingLines, getsNext, rideLeaves, stayOn, stoppedBy, WheelRim, wholeLine } from "../fight.tsx";
import { OwesMark, PartPops } from "../pops.tsx";
import { Companion } from "../quits.tsx";
import { TurnedUp } from "../trace.tsx";
import { LiftFlight } from "../lifted.tsx";
import { SignAnswers } from "../answers.tsx";
import { LetOff, saidThen } from "../let-off.tsx";
import { ThrownCards } from "../thrown.tsx";
import { PayFlight, PaysHere, SpotMoves, SpotThing, WayUp, guardOf, thingAt, wakes, wouldDo } from "../spot-board.tsx";
import { PlaceSign, saidBeside } from "../spot-sign.tsx";
import { FallenWords, FoePlate, walksOff } from "../fallen.tsx";
import { FightKerb, foeFigures } from "../kerb-fight.tsx";
import { kerbFalls } from "../kerb.tsx";
import { BlowMarks, FourLit, LandingCount, chestIn } from "../sum.tsx";
import { LINE_UID, LandComes, LandMark, NextIn, SkateMark, Sticker, asksFirst, blockThen, landingAt, landings, lineFace, offSign, runsOnTo, signLeast, skateEnd, speaksOfGrip, written } from "../line.tsx";
import type { N } from "../num.tsx";
import type { SmallCard } from "../card-plus.tsx";
import { CutPlus } from "../card-plus.tsx";
import { CardPile, PILE_PHONE, PileDoor } from "../pile.tsx";
import { Foretold, Num, WOULD_FRAMES, wouldPace } from "../num.tsx";
import { costWith, endThen, fallsWith, hitsMore, landsWith, useWould } from "../would.ts";
import { herOf, holdsPart, stampOf, stamped } from "../fight.tsx";
import { Hung } from "../hung.tsx";
import { SCUFFED, Scuffed } from "../scuffed.tsx";
import { HandStamp } from "../line.tsx";
import { Asks, AsksElsewhere, debtOn } from "../asks.tsx";
import { handCard } from "../hand-keys.ts";
import { Carried, HerLight, inTheAir, teaches } from "../hand-moves.tsx";
import type { Lifts } from "../hand-on.ts";
import { HAND_PLACE, liftedFrom, useHandOn } from "../hand-on.ts";
import { SlimFace } from "../hand-slim.tsx";
import type { FightLayout, Shape, SkateObs } from "../shape.tsx";
import { DROP, END, VALUE, ZONE, mechOf, pageObs } from "../shape.tsx";
import { FightEnds } from "../last.tsx";
import { usePaceVars } from "../pace.ts";
import type { HandCard } from "../table.tsx";
import { crestOf, encounterOf, faceOf, foePlate, herPlaceAtTheEnd, heroPlate, inPlayRect, intentOf, laidFoes, layoutFor, overFallen, presentedHand, risesAgain, standing } from "../table.tsx";
import { LETTER } from "../closer.tsx";
import { PhoneLine } from "./line.tsx";
import { cornerSizes } from "../margins.ts";
import { END_W, INTENT_CHIP, KERB, LINE_CELL, LINE_PRESS, PILE, STICKER_H, TOP, WHEEL, besideHer, foesPart, phoneCard, phoneRow } from "./table.ts";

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
 * window's right edge (T7 r5, the verifier's finding 1: 82.5 by 35 of it left to a finger at 932 by 430).
 */
export function skateAt(l: FightLayout): { readonly x: number; readonly y: number } {
  // Close under what hangs from the top, before the foes' part: the crowd's sign stands over the kerb below it.
  return { x: Math.round(Math.min(l.hero.feet.x + l.hero.height * 0.4 + PHONE.gap, foesPart(l.stage.w).from - PHONE.gap - SKATE_W)), y: TOP.foot + 2 };
}
/** "Skate with her" with its glyph, measured in the build at 844 by 390. */
const SKATE_W = 205;
/** How tall what the crowd says beside her is on a phone, with a gap over it. */
const CROWD_SIGN = 31;

/**
 * Where a foe's intent stands across: over its head, moved inside its plate's span where its chips fit there, so two
 * neighbours' rows never meet (T7 r5 fixer: at 750 by 340 Velvet's two chips stood over the Kick's Bailiff's one). A chip
 * is a tap wide on a phone, with the row's gap.
 */
export function intentX(f: FightLayout["foes"][number], chips: number): number {
  const w = intentW(chips);
  if (chips === 0 || w > f.plate.w) return f.intent.x;
  return Math.round(clamp(f.intent.x, f.plate.x + w / 2, f.plate.x + f.plate.w - w / 2));
}

/**
 * How much lower a joined row is held: its press is a tap high round a drawing of 21, by margins of the same that lift it
 * over its place, and it stood across the page's edge (2026-12-23). It hangs into a hat; over horns it stands clear of them.
 */
const JOINED_DROP = { hat: 12, horns: 3 } as const;

/** The size of a landing's count and of a blow's number, against a desk's. */
const PHONE_UNIT = 0.62;

/** How wide a row of chips stands on a phone, each a tap wide. */
const intentW = (chips: number): number => chips * PHONE.tap + Math.max(0, chips - 1) * PHONE.u * 6;

/**
 * A foe's intent on a phone. Where the fight is so full that somebody's chips are wider than his plate (`joined`), each
 * foe's stand on one plate and one press, which says them all: apart, nobody could tell whose chip was whose (the Last
 * Park, 2026-12-22).
 */
function FoeIntent(props: { readonly figure: FigureId; readonly intent: Intent | null; readonly name: string; readonly foe: FightLayout["foes"][number]; readonly joined: boolean; readonly horns: boolean; readonly falls: boolean | null; readonly more: number | null; readonly stopped: boolean; readonly owes: ReactNode; readonly asks: ReactNode; readonly traits: readonly FoeTrait[] | undefined }) {
  const { intent, foe: f } = props;
  const chips = intent?.chips ?? [];
  const joined = props.joined && chips.length > 1;
  const tip = useTip({ title: props.name, line: chips.map((c) => c.tip).join(" ") }, { focusable: false });
  const ends = f.intent.ends === true, drop = joined && !ends ? JOINED_DROP[props.horns ? "horns" : "hat"] : 0;
  return (
    <span data-goes="out" style={{ position: "absolute", left: ends ? f.intent.x + INTENT_CHIP.half : joined ? f.intent.x : intentX(f, chips.length), top: f.intent.y + drop, transform: `translate(${ends ? -100 : -50}%, -100%)`, zIndex: "var(--z-live)" }}>
      <LosesTurn on={props.stopped}>{(waits) => <IntentRow figure={props.figure} intent={waits ?? intent} u={PHONE.u} {...(joined && waits === null ? { joined: tip } : {})} />}</LosesTurn>
      <PaysHere traits={props.traits} phone />
      {props.asks}
      <FallsMark falls={props.falls} size={18} />
      <HitMark more={props.more} size={16} />
      {props.owes}
    </span>
  );
}

/** What a debt asks stands over its Bailiff's intent where there is as much room there, a chip and a row. `half`: how far it reaches to either side of the intent's middle. */
const ASKS = { over: 42, half: 60 } as const;
/** Where there is not, it is under the intent; and before it for one with the signs of the page's corner over him, whose head is right under it. */
function asksAt(f: FightLayout["foes"][number], wide: number): CSSProperties {
  const signs = cornerSizes(wide, true), at = f.intent, cornered = at.x + ASKS.half > signs.x;
  if (at.y - ASKS.over >= (cornered ? signs.foot : 0)) return { position: "absolute", bottom: "100%", left: "50%", transform: "translateX(-50%)" };
  if (at.ends === true) return { position: "absolute", top: "100%", right: 0 };
  return cornered ? { position: "absolute", bottom: 0, right: "100%", marginRight: PHONE.gap } : { position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)" };
}

/** A plate narrower than this has its numbers a size smaller: "500/500" ran out of it. */
const NARROW_PLATE = 64;

/** What a foe's health takes of his part of the stone on a phone, as many figures as it ever has, with his Block before it and the gap after it. */
const healthW = (f: FightLayout["foes"][number], e: EnemyView | undefined): number => (e === undefined ? 0 : Math.ceil(String(e.maxHp).length * 0.4 * foeFigures(f.plate.h, f.plate.w, true)) + 11 + (e.block > 0 ? 30 : 0));
/** What the signs at a foe's feet take of his part: each its glyph and its air, and a figure's width for each it has. */
const feetW = (chips: readonly StatusChip[]): number => chips.reduce((w, c) => w + 34 + (c.shown === "none" ? 0 : 10 * (String(c.n).length + (c.shown === "adds" ? 1 : 0))), 0);
/** What the marks on a landing's edge take, and how high those signs stand. */
const EDGE_WORD = 68, FEET_H = 22;
/** What who is next in may take of a phone's stage left of the foes' part. */
const PHONE_NEXT = 130;
/** Who is next in, over the middle of the stage, comes and goes as their turn begins and ends. */
const ASIDE = { transition: "opacity 120ms linear" } as const;

/** UNDO's width on a phone, a tap and a little (the shell's UndoButton), so the sticker's note stands beside it. */
const UNDO_W = PHONE.tap + 4;

/**
 * A foe's part of the stone on a phone: his health, what stands on him at his feet over the iron (sheet.ts), and the landing's
 * sign as high as the stone is, beside his health or, where a crowd's parts are too narrow for both (`over`), over it, which
 * the sign says itself then. Regression (2026-12-23): at their feet the signs hid the Pay Wagon's three men up to their hats.
 */
function OnStone(props: { readonly rect: Rect; readonly over: boolean; readonly sign: ReactNode; readonly children: ReactNode }) {
  const signed = props.sign !== null && props.sign !== false;
  return (
    <div {...(signed ? { "data-signed": props.over ? "over" : "beside" } : {})} style={{ ["--iron" as string]: `${KERB.iron}px`, ...at(props.rect), display: "flex", alignItems: "flex-end", zIndex: "var(--z-live)" }}>
      <div style={{ width: "100%" }}>{props.children}</div>
      {props.sign}
    </div>
  );
}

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

/** Energy as a skate wheel seen face-on (the packet's section 4), a tap's size and a little. */
function Wheel(props: { readonly n: number | null; readonly then?: N | undefined }) {
  const tip = useTip({ title: "Energy", line: "Pays for the cards you play this turn." }, { focusable: false });
  return (
    <span {...tip} role="img" aria-label={props.n === null ? "Energy" : `Energy ${props.n}`} style={{ display: "inline-flex", width: WHEEL }}>
      <span style={{ position: "relative", width: WHEEL, height: WHEEL, borderRadius: "50%", boxSizing: "border-box", border: "6px solid var(--paper)", outline: "var(--stroke) solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--ink)" }}>
        <WheelRim n={props.n} size={WHEEL} tread={6} />
        <span className="display" style={{ position: "relative", width: 28, height: 28, borderRadius: "50%", background: "var(--hot)", color: "var(--on-hot)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "var(--fs-lg)", lineHeight: 1 }}>
          {props.n === null ? null : <Num now={String(props.n)} would={written(props.then)} by={{ to: "over", size: 0.7, gap: 18, ink: "var(--paper)" }} ink="var(--on-hot)" takes={CLICKS} attrs={{ "data-value-of": VALUE.energy }} />}
        </span>
      </span>
    </span>
  );
}

/** A pile of her cards and its count, a tap's size; a count not known yet (the fight's first turn has not begun) is blank, never 0. */
function Pile(props: { readonly of: "draw" | "discard"; readonly top?: SmallCard | null; readonly n: number | null; readonly then?: N | undefined; readonly onOpen: (drawer: string) => void }) {
  return (
    <PileDoor of={props.of} n={props.n} phone onOpen={props.onOpen} style={{ width: PILE, height: PILE, alignItems: "flex-end", justifyContent: "center", lineHeight: 1 }}>
      <CardPile n={props.n} top={props.top ?? null} {...PILE_PHONE}>
        {props.n !== null && <Num now={String(props.n)} would={written(props.then)} by={{ to: "over", size: 0.62 }} attrs={{ "data-value-of": VALUE[props.of] }} />}
      </CardPile>
    </PileDoor>
  );
}

/** A picked-up card's play on a foe by a tap on the foe's figure, its drop's whole box under its plate (the plate takes the same tap). */
function AimAt(props: { readonly card: string; readonly foe: string; readonly actionKey: ActionKey; readonly rect: Rect }) {
  const tip = useTip({ title: props.foe, line: `Tap to play ${props.card} on ${props.foe}.` });
  return <ActionButton actionKey={props.actionKey} tip={tip} control="aim-at" attrs={{ tabIndex: "-1" }} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none" }}>{null}</ActionButton>;
}

/**
 * What a finger's tap on a hand card does: picks it up, or puts it back where it is held already; null for a card nothing
 * plays now and the Wood Chipper would not take (`feeds`). A tap never spends a card (the owner, 2026-12-12, BRIEF 5.99): the next one, on the foe or the stage, does.
 */
export function tapPick(plays: readonly { readonly key: ActionKey; readonly target: number | null }[], aim: number | null, uid: number, feeds = false): { readonly t: "aim"; readonly card: number } | { readonly t: "drop" } | null {
  if (plays.length === 0 && !feeds) return null;
  return aim === uid ? { t: "drop" } : { t: "aim", card: uid };
}

/** What a hand card's tap does, in its tooltip's words: the card's own stand under them (ui/Tip.tsx `CardSection`), as its face shows none at rest. */
export const TAP_LINE = { play: "Tap it, then tap the stage. Or drag it up there.", up: "Now tap the stage to play it, or tap the card again to put it back.", aim: "Tap it, then tap the one it's for. Or drag it onto them.", aimed: "Now tap the one it's for, or tap the card again to put it back.", never: "Nothing plays it. It only takes a place in your hand.", not: "It can't be played now.", pick: "Tap it to pick it." } as const;

/** One card of the phone's hand: the control its plays ask for, its face inside it. */
function HandControl(props: { readonly card: HandCard; readonly note: string | undefined; readonly plays: readonly { readonly key: ActionKey; readonly target: number | null }[]; readonly feeds: boolean; readonly chosen: ActionKey | null; readonly choosing: boolean; readonly aimed: boolean; readonly onPick: () => void; readonly style: CSSProperties; readonly children: ReactNode }) {
  const h = props.card;
  const fan = { "data-fan": "hand" };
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

/** The pending choice's prompt, in the bar's middle: what the cards picked now do, and how many are left to pick. */
function ChoicePrompt(props: { readonly choice: { readonly choice: "topdeck" | "exhaustFromHand"; readonly remaining: number; readonly own?: { readonly pick: string } } }) {
  return (
    <span data-region="choice" data-words="prompt" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: PHONE.tap, fontSize: "var(--fs-lg)", whiteSpace: "nowrap" }}>
      {props.choice.own !== undefined ? capitalize(props.choice.own.pick) : props.choice.choice === "topdeck" ? "On top" : "Snap"} <span data-value-of="choice-left">{props.choice.remaining}</span>
    </span>
  );
}

/**
 * What is said over the stage on a phone: the first to speak in the room beside Scuff (`besideHer`), the name over the
 * words, and what is added after (the Last Park's rule) over the kerb. Regression (2026-12-22): said across the stage
 * under the line, it stood over Scuff, and a long line over the first foe's intent.
 */
function SaidBeside(props: { readonly lines: ReturnType<typeof saidLines>; readonly l: FightLayout; readonly box: Props["box"]; readonly attrs: Readonly<Record<string, string>>; readonly then: CSSProperties }) {
  const says: { by: string | null; texts: string[] }[] = [];
  for (const x of props.lines) {
    const last = says.at(-1);
    if (last !== undefined && last.by === x.by) last.texts.push(x.text);
    else says.push({ by: x.by, texts: [x.text] });
  }
  const { l, box } = props;
  const r = besideHer(l, box);
  const place = (i: number): CSSProperties => (i === 0 ? { left: r.x, top: r.y, maxWidth: r.w } : { left: PHONE.edge, bottom: box.size.h - l.kerb.y + LINE_PRESS, maxWidth: l.hero.plate.w - PHONE.edge });
  return (
    <div {...props.attrs} style={{ ...props.then, position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {says.map((s, i) => (
        <div key={i} data-region="captions" style={{ position: "absolute", ...place(i), boxSizing: "border-box", padding: "3px 8px 4px", borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", fontSize: "var(--fs-sm)", lineHeight: 1.2 }}>
          {s.by !== null && (
            <span data-words="line" className="display" style={{ display: "block", fontSize: PHONE.rules, lineHeight: 1.2, opacity: 0.85 }}>
              {s.by}
            </span>
          )}
          {s.texts.map((t, k) => (
            <p key={k} {...{ [ATTR.caption]: "" }} data-words="line" style={{ display: "inline", margin: 0 }}>
              {t}{" "}
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}

export function PhoneFight(props: Props) {
  const { model: m, send, box } = props;
  const on = useHandOn();
  /** The card the last press of a finger was on. */
  const pressed = useRef<number | null>(null);
  const [asksRide, setAsksRide] = useState(false);
  const [overFoe, setOverFoe] = useState<number | null>(null);
  const dragged = useSyncExternalStore(drags.subscribe, draggedFromHand, draggedFromHand);
  const air = useSyncExternalStore(drags.subscribe, inTheAir, inTheAir);
  const lineHeld = useSyncExternalStore(drags.subscribe, draggingLine, draggingLine);
  const over = useSyncExternalStore(drags.subscribe, dragOver, dragOver);
  // The card she looks at: the one carried, the one under her finger, or the one picked up.
  const looksAt = dragged ?? on.looked ?? m.aim;
  const { would, said } = useWould(m, looksAt, over);
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  usePaceVars();
  const deal = useStore().deal();
  const o = pageObs(m);
  const enc = encounterOf(o);
  const l = phoneLayoutFor(m, box);
  const trick = mechOf(o)?.line.spot.trick ?? null;
  if (o === null || enc === null || l === null) return null;
  const v = m.view;
  const presented = v?.encounter ?? null;
  const dealt = presented !== null && presented.turn > 0;
  const laid = laidFoes(m) ?? enc;
  const foes = standing(laid, v);
  const mech = mechOf(o);
  const crowd = mech?.line.crowd ?? null;
  const chipper = mech?.line.chipper ?? null;
  const opening = openingLines(enc, mech?.line ?? null, boardLine(o, deal));
  const name = (uid: number): string => laid.enemies.find((e) => (e.uid as number) === uid)?.name ?? "one of them";
  const act = (key: ActionKey) => send({ kind: "act", key });
  const openPile = (drawer: string) => send({ kind: "drawer", open: drawer });
  const blocked = () => m.shell.replayKind === "other";
  // Who comes over to her on a phone strikes where it says who is next in: that is gone for their turn.
  const aside = m.shell.replayKind === "other";
  const legal = new Set(m.legal.map((x) => x.key as string));
  const lands = landings(o.turn);
  const skate = skateEnd(o.turn);
  const asks = asksRide && m.shell.replayKind !== "other", stopped = stoppedBy(o.turn, asks), rides = rideLeaves(o, asks);
  const runs = runsOnTo(would !== null || m.shell.replayKind === "other" ? undefined : landingAt(lands, lineHeld ? over : overFoe === null ? null : DROP.foe(overFoe)), (uid) => enc.enemies.find((e) => (e.uid as number) === uid)?.hp ?? 0);
  const ready = nothingToPlay(m.legal);
  const aim = m.aim;
  const aimKeys = aim === null ? [] : playsOf(m.legal, aim);
  const held = presentedHand(m)!;
  const looks = held.hand.find((h) => (h.uid as number) === looksAt) ?? null;
  const picked = aim === null ? undefined : held.hand.find((x) => x.uid === aim), aimName = aim === null ? "" : picked === undefined ? "the card" : cardLabel(picked);
  const heldUid = dragged ?? aim;
  const heldFor = heldUid === null ? [] : playsOf(m.legal, heldUid);
  // A card held that plays with no foe lights the stage it can go on (LN503; looker-rules 3).
  const stageLit = freePlay(heldFor) !== null;
  const takes = dragged === null && !blocked() ? freePlay(aimKeys) : null;
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  const done = m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null;
  const pick = (uid: number) => {
    const msg = tapPick(playsOf(m.legal, uid), aim, uid, feedOf(m.legal, uid) !== null);
    if (msg !== null) send({ kind: "local", msg });
  };
  /** Lifts a card of the hand: a mouse's press once it moves, a finger's out of the row by its top. */
  const lift = (uid: number, event: Lifts) => {
    const el = handCard(uid);
    if (el === null || choice !== null || (playsOf(m.legal, uid).length === 0 && feedOf(m.legal, uid) === null)) return;
    startDrag({
      uid,
      from: ZONE.hand,
      event,
      card: liftedFrom(el, event),
      blocked,
      onDrop: (card, target) => {
        if (target === DROP.chipper) {
          const feed = feedOf(m.legal, card);
          if (feed !== null) act(feed);
          return feed === null ? "none" : "taken";
        }
        const plays = playsOf(m.legal, card);
        const key = playAt(plays, target);
        if (key !== null) {
          act(key);
          return "taken";
        }
        if (target === DROP.stage && plays.length > 0 && plays.every((x) => x.target !== null)) {
          send({ kind: "local", msg: { t: "aim", card } });
          return "taken";
        }
        return "none";
      },
    });
  };
  const card = phoneCard(box);
  // A card shows its whole face over the hand while it is pressed, or picked up for its foe, up to the line on the kerb's iron: what the card makes of its points is read there.
  const peekH = Math.min(Math.round(card.h * 1.5), l.hand.y + card.h - l.kerb.y - KERB.iron - 2);
  const peekW = Math.round((peekH * card.w) / card.h);
  const lies = on.lay(held.hand.map((x) => x.uid), l.hand.w, { ...phoneRow(card, peekW), middle: l.stage.w / 2 - l.hand.x }, aim, dragged !== null);
  const peeked = held.hand[lies.at] ?? null;
  const peekStamp = peeked === null ? null : stampOf(peeked, mech, holdsPart(o, "locals_only"));
  const bandH = box.size.h - l.bandTop;
  const speaks = m.said != null || (m.greeted !== true && opening.length > 0);
  // Two Styles lay over the heat of Suet's pot and the button on it: where nobody is to come and nothing is said, they hang over it.
  const overPot = trick !== null && thingAt(l, trick.key).own && !speaks && skate === null && mech !== null && mech.line.next.length === 0;
  const joined = foes.some((e) => intentW(intentOf(e, enc)?.chips.length ?? 0) > (l.foes.find((x) => x.uid === (e.uid as number))?.plate.w ?? Infinity));
  const herPlate = heroPlate(o, enc, v, mech, true);
  const falls = kerbFalls(l.kerb, box.size.h, "phone");
  const counted = { landed: m.landed ?? null, obs: o, at: { x: l.hero.feet.x + l.hero.height * 0.46, y: l.hero.feet.y - l.hero.height * 0.66 }, on: (uid: number) => chestIn(l, uid), wide: box.size.w, unit: PHONE_UNIT };
  // One way for all of them: every sign lies beside its foe's health, or every one over it.
  const overHealth = l.foes.some((f) => {
    const e = foes.find((x) => (x.uid as number) === f.uid);
    return f.plate.w - healthW(f, e) < signLeast(e?.maxHp ?? 0);
  });
  return (
    <div data-region="fight" {...(m.landed == null ? {} : { "data-lands": "" })} style={{ position: "absolute", inset: 0, userSelect: "none", ...wouldPace(still) }}>
      <Foretold.Provider value={said}>
      <style>{WOULD_FRAMES}</style>
      {mech !== null && Object.keys(mech.line.worn).length > 0 && <style>{SCUFFED}</style>}
      {crowd !== null && <ParkDark dark={darkOf(mech, enc.enemies)} rect={l.stage} />}
      <div data-drop={DROP.stage} aria-hidden="true" {...(stageLit ? { "data-drop-lit": "true" } : {})} style={{ ...at(l.stage), pointerEvents: "none" }} />
      <HerLight on={stageLit} hero={l.hero} />
      <FightKerb {...props} o={o} l={l} plate={{ ...herPlate, ...blockThen(enc.block, would?.then.block) }} hpThen={would?.then.hp} name={game.words?.hero ?? "You"} signs={null} said={0} />
      {/* The hand's own question hangs where the place's rule does while it waits. */}
      {choice !== null && <span style={{ position: "absolute", left: TOP.edge, top: 0, height: TOP.foot, zIndex: "var(--z-live)" }}><ChoicePrompt choice={choice} /></span>}
      {foes.map((e, nth) => {
        const uid = e.uid as number;
        const f = l.foes.find((x) => x.uid === uid);
        if (f === undefined) return null;
        const plate = foePlate(e, enc, v, mech, o.gods, o.seized, true);
        const end = lands.get(uid);
        const dropRect = foeDropRect(f);
        const from = overHealth ? 0 : healthW(f, e);
        const landAt: Rect = { x: from, y: 0, w: f.plate.w - from, h: f.plate.h };
        const k = aimKeys.find((x) => x.target === uid)?.key ?? null;
        const ringed = heldFor.some((x) => x.target === uid) || (lineHeld && end !== undefined);
        const then = end === undefined ? undefined : endThen(would, end.key);
        const comes = landsWith(would, `endTurn:land:${uid}`), none = mech === null ? null : noLanding(mech.line, uid);
        const aimed = k === null ? plate : { ...plate, tip: `Tap to play ${aimName} on ${name(uid)}. ${plate.tip ?? ""}`.trim() };
        return (
          <div key={uid} onPointerEnter={() => setOverFoe(uid)} onPointerLeave={() => setOverFoe((x) => (x === uid ? null : x))} onFocus={() => setOverFoe(uid)} onBlur={() => setOverFoe((x) => (x === uid ? null : x))}>
            <div data-drop={DROP.foe(uid)} aria-hidden="true" style={{ ...at(dropRect), pointerEvents: "none" }} />
            {k !== null && <AimAt card={aimName} foe={name(uid)} actionKey={k} rect={dropRect} />}
            {/* What he meant to do is over on the frame that fells him, or pays him. */}
            {plate.hp > 0 && !walksOff(m.said, uid) && <FoeIntent figure={plate.figure} intent={intentOf(e, enc)} name={name(uid)} foe={f} joined={joined} horns={crestOf(e.enemy as string) > 1} falls={fallsWith(would, uid)} more={hitsMore(would, uid)} stopped={stopped.has(uid)} traits={e.traits} owes={mech !== null && <OwesMark line={mech.line} foe={uid} relics={o.run.relics} phone under={debtOn(mech, uid) !== null} />} asks={debtOn(mech, uid) !== null && <Asks debt={debtOn(mech, uid)!} then={would?.then.debts[String(debtOn(mech, uid)!.id)] ?? null} px={14} style={asksAt(f, box.size.w)} />} />}
            <OnStone rect={f.plate} over={overHealth} sign={overHealth && k !== null ? null : end === undefined && comes !== null ? <LandComes then={comes} rect={landAt} foeHp={e.hp} hp={m.obs?.run.hp ?? null} phone over={overHealth} /> : end === undefined && none !== null && plate.hp > 0 && m.shell.replayKind !== "other" ? <NoLanding why={none} rect={landAt} phone hp={overHealth ? e.hp : undefined} /> : end !== undefined && legal.has(end.key) && m.shell.replayKind !== "other" && <LandMark end={end} nth={nth} aimed={k !== null} then={then === undefined ? undefined : then.then} rect={landAt} foeHp={e.hp} name={name} hp={m.obs?.run.hp ?? null} ringed={lineHeld} ready={ready} phone over={overHealth} tags={overHealth || l.kerb.y >= f.intent.y} tagsOver={KERB.iron + (plate.statuses.length > 0 && f.plate.w - feetW(plate.statuses) < EDGE_WORD ? FEET_H : 0)} />}>
              <FoePlate leaves={walksOff(m.said, uid)} fallen={m.fallen ?? null} rising={risesAgain(mech, uid)} then={runs.get(uid)} plate={aimed} name={name(uid)} u={f.plate.w < NARROW_PLATE ? PHONE.u * 0.76 : PHONE.u} high={f.plate.h} wide={f.plate.w} clear actionKey={k} style={{ ...OWN_LAYER, ...(ringed ? AIMED_LOOK : {}), minHeight: f.plate.h }} />
            </OnStone>
            {skate !== null && skate.foe === uid && legal.has(skate.key) && m.shell.replayKind !== "other" && <SkateMark end={skate} at={f.land} topLeft={skateAt(l)} />}
          </div>
        );
      })}
      {takes !== null && <StageTake card={aimName} actionKey={takes} rect={l.stage} touch says={teaches(o, enc.turn, mech?.line ?? null)} />}
      <OverStage takes={takes} act={act}>
      {mech !== null && <PhoneLine line={mech.line} then={would?.then.line ?? rides} gets={getsNext(o, held.hand, heldUid, peeked?.uid ?? null, m.shell.replayKind === "own")} same={looksAt} cards={stayOn(lineChips(mech.line, o, m.wiped), would == null ? rides : null)} turn={o.turn} rect={l.line} dealt={dealt} land={act} blocked={blocked} gripSaid={speaksOfGrip(held.hand)} asks={<AsksElsewhere debt={mech.debt} then={would?.then.debts ?? null} px={13} />} />}
      {/* The bar's middle is the choice's while one waits. */}
      {mech !== null && choice === null && <PlaceSign key={trick?.key ?? "none"} line={mech.line} place={wayOf(String(enc.case.id)) ?? enc.case.name} lit={trick !== null && wouldDo(o.turn, trick)} then={would?.then.spot} paid={m.paid ?? null} wide={box.size.w} fresh={nothingDone(enc, mech.line, held)} beside={trick === null ? null : saidBeside(trick.key, trick.says, box.size.w, l)} card={(uid) => cardSeen(o, uid)} phone />}
      <div data-goes="all-out" style={{ display: "contents" }}>
      {trick !== null && <SpotMoves trick={trick} turn={enc.turn} lit={m.shell.replayKind !== "other" && wakes(o.turn, trick, would?.then.spot)} next={mechOf(m.obs)?.line.spot.trick ?? null} paid={m.paid ?? null} landed={m.landed ?? null} guard={guardOf(trick.key, enc.enemies, v?.encounter?.enemies)} l={l} />}
      {trick !== null && trick.state === "open" && <SpotThing line={mech!.line} paid={m.paid ?? null} turn={o.turn} then={would === null ? undefined : { spot: would.then.spot, end: endThen(would, END.thing)?.then }} l={l} legal={legal} name={name} hp={m.obs?.run.hp ?? null} ringed={lineHeld} ready={ready} live={m.shell.replayKind !== "other"} taken={takes !== null} phone />}
      {trick !== null && <Hung trick={trick} then={would?.then.spot} stage={l.stage} named={(m.comes ?? null) !== null} phone />}
      <div style={aside ? { ...ASIDE, opacity: 0 } : ASIDE}>
        {mech !== null && dealt && <NextIn line={mech.line} room={PHONE_NEXT} phone style={{ left: foesPart(box.size.w).from - PHONE.gap, top: TOP.foot + 2, transform: "translateX(-100%)" }} />}
      </div>
      {mech !== null && <Companion line={mech.line} relics={o.run.relics} pops={m.pops ?? []} hero={l.hero} looks={looks} phone />}
      {/* Under what her parts do and what is said, which stand over it. */}
      {chipper !== null && dealt && <Chipper view={chipper} layout={l} pops={m.pops ?? []} takes={heldUid === null ? null : feedOf(m.legal, heldUid)} picked={dragged === null && aim !== null ? aimName : null} over={over === DROP.chipper} meal={mealOf(held.hand, heldUid)} touch />}
      </div>
      <PartPops pops={m.pops ?? []} relics={o.run.relics} at={{ x: Math.max(8, l.hero.feet.x - l.hero.height * 0.42), y: l.hero.feet.y - l.hero.height * 1.0 }} />
      <BossName comes={m.comes ?? null} name={bossName(o)} wide={box.size.w} y={l.stage.y + l.stage.h * 0.34} size={48} />
      <FourLit {...counted} />
      <LandingCount {...counted} />
      <WayUp landed={counted.landed} obs={counted.obs} />
      <FightEnds ends={m.ends ?? null} hero={herPlaceAtTheEnd(l, falls)} falls={falls} />
      <BlowMarks layout={l} wide={box.size.w} unit={PHONE_UNIT} />
      <PayFlight paid={m.paid ?? null} phone />
      <LiftFlight lifted={m.lifted ?? null} at={(uid) => chestIn(l, uid)} phone />
      <SignAnswers draws={m.draws ?? null} />
      <ThrownCards flung={m.flung ?? null} deck={o.run.deck} l={l} phone />
      <FallenWords fallen={m.fallen ?? null} at={overFallen(l, m.fallen ?? null)} size={20} wide={box.size.w} />
      <div data-goes="all-out" style={{ display: "contents" }}>
      {held.inPlay.length > 0 && <InPlay faces={held.inPlay} fired={m.fired ?? null} phone zone={ZONE.inPlay} style={at(inPlayRect(l, box, overPot))} />}
      {held.inPlay.some((f) => f.upgraded || f.title.includes("+")) && <CutPlus on={`${held.inPlay.map((f) => f.title).join()} ${inPlayRect(l, box, overPot).w}`} />}
      {/* The gods' moment while a step replays, else the fight's own line until her first action (T7 r6, first-timer 2). */}
      <LetOff said={m.said} on="phone" stage={l.stage} wide={box.size.w} top={0.3} />
      {speaks && (
        <SaidBeside then={saidThen(m.said, "phone")} lines={m.said != null ? saidLines(m.said, mech) : opening} l={l} box={box} attrs={m.said != null ? { "data-said": m.said.ev } : { "data-spoken": "" }} />
      )}
      {/* On a stage too low for both, the way out of the last fight has the room. */}
      {crowd !== null && dealt && (skate === null || !legal.has(skate.key) || l.kerb.y - skateAt(l).y - PHONE.tap > CROWD_SIGN + LINE_PRESS) && <CrowdSign crowd={crowd} phone style={{ left: besideHer(l, box).x, bottom: box.size.h - l.kerb.y + LINE_PRESS }} />}
      {/* In the room the words have: her board's sentence says as much while it stands there. */}
      {mech !== null && dealt && !speaks && <BoardSign line={mech.line} phone style={{ left: besideHer(l, box).x, bottom: box.size.h - l.kerb.y + LINE_PRESS + (crowd === null ? 0 : 31) }} />}
      {crowd !== null && dealt && <CrowdAsk crowd={crowd} says={wholeLine(enc.stage.line)} rect={l.stage} phone guest={(o as SkateObs).trace !== undefined} />}
      {crowd !== null && dealt && (
        <div style={{ ...at(l.stage), zIndex: "calc(var(--z-live) + 1)", pointerEvents: "none" }}>
          <TurnedUp o={o} w={l.stage.w} h={l.stage.h} side="right" />
        </div>
      )}
      </div>
      </OverStage>
      <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0, background: "var(--ink)", color: "var(--paper)" }}>
        <div style={{ position: "absolute", left: PHONE.edge, top: Math.max(0, (bandH - 2 * PILE - 4) / 2), display: "flex", gap: 4, alignItems: "flex-start" }}>
          <span style={{ position: "relative", display: "block", paddingTop: Math.max(0, (2 * PILE + 4 - WHEEL - 14) / 2) }}>
            <Wheel n={dealt ? (presented?.energy ?? null) : null} then={would?.then.energy} />
            {/* Over the wheel, in the band's own room: beside or under it, it would push the piles behind her hand. */}
            {mech !== null && dealt && <span style={{ position: "absolute", left: "50%", bottom: "100%", marginBottom: -Math.max(0, (2 * PILE + 4 - WHEEL - 14) / 2 - 3), transform: "translateX(-50%)" }}><OnceOff line={mech.line} phone /></span>}
          </span>
          <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <Pile of="draw" n={held.draw} then={would?.then.draw} onOpen={openPile} />
            <Pile of="discard" top={held.last} n={held.discard} onOpen={openPile} />
          </span>
        </div>
        {/* What a finger went down on is what it presses, though the row has made way since. */}
        <div
          data-zone={ZONE.hand}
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
          style={{ position: "absolute", left: l.hand.x, top: l.hand.y - l.bandTop, width: l.hand.w, height: l.hand.h, isolation: "isolate", touchAction: "none" }}
        >
          {held.hand.map((h, i) => {
            const p = lies.row.spots[i]!;
            const style = { position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" } as const;
            const chosen = choice === null ? null : (m.legal.find((x) => x.action.t === "chooseCard" && (x.action.card as number) === h.uid)?.key ?? null);
            const plays = choice === null ? playsOf(m.legal, h.uid) : [];
            const feeds = choice === null && feedOf(m.legal, h.uid) !== null;
            const stamp = stampOf(h, mech, holdsPart(o, "locals_only"));
            const full = costWith(would, h.uid) ?? plannedCost(mech?.line ?? null, h.uid, aim === h.uid);
            const drawn = stamped(faceOf(full === null ? h : { ...h, cost: full }, h.uid, herOf(o, mech)), stamp);
            return (
              <div key={h.uid} {...{ [HAND_PLACE]: h.uid }} {...(stamp?.barred === true ? { "data-roped": "" } : {})} style={{ position: "absolute", left: p.x + (lies.way?.by[i] ?? 0), top: 0, width: p.w, height: card.h, zIndex: i + 1 }}>
                <div style={{ position: "absolute", inset: 0, ...(air === h.uid ? { opacity: 0 } : {}) }}>
                  <HandControl card={h} note={stamp?.line} plays={plays} feeds={feeds} chosen={chosen} choosing={choice !== null} aimed={aim === h.uid} onPick={() => pick(h.uid)} style={style}>
                    <SlimFace counts={mech?.line.worn[String(h.uid)]} face={drawn} w={p.w} h={card.h} zone={ZONE.hand} playable={choice === null ? h.playable : chosen !== null} selected={aim === h.uid} inSight={p.inSight} says={choice !== null ? choiceSays(h.uid, chosen) : full === null ? costSays(drawn, plays) : null} />
                    {stamp !== null && <HandStamp stamp={stamp} brief left={2} top={2} />}
                  </HandControl>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: l.endColumn.x, top: 0, width: l.endColumn.w, height: bandH, display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "center", gap: Math.max(0, Math.min(4, bandH - PHONE.tap - STICKER_H)) }}>
          <UndoButton style={{ minWidth: UNDO_W, padding: 0 }} />
          {done !== null ? (
            <ActionButton actionKey={done} moveOn="done" control="done-choosing" style={{ minWidth: l.endColumn.w, minHeight: STICKER_H, fontSize: "var(--fs-lg)" }}>
              Done
            </ActionButton>
          ) : (
            <RideAsked onAsk={setAsksRide}>
              <Sticker turn={m.obs?.turn ?? null} foes={foes.map((e) => ({ uid: e.uid as number, name: e.name, foe: String(e.enemy) }))} anyway={mech?.line.closing.anyway === true} then={m.obs?.turn?.sticker == null ? undefined : endThen(would, m.obs.turn.sticker)?.then} open={(mech?.line.cards.length ?? 0) > 0} lead={mech?.line.lead ?? null} offSign={offSign(mech?.line ?? null, enc.pending !== null)} choosing={enc.pending !== null} asked={asksFirst(mech?.line ?? null)} over={m.obs?.screen.view !== "encounter"} playing={m.shell.replayKind === "other"} ready={ready} hp={m.obs?.run.hp ?? null} noteBeside={{ right: UNDO_W + 4, gap: Math.max(0, Math.min(4, bandH - PHONE.tap - STICKER_H)), room: END_W - UNDO_W - 4}} />
            </RideAsked>
          )}
        </div>
      </div>
      {/* The card up or under the finger, whole, over the plates its top reaches: it is what is being read. */}
      {peeked !== null && (
        <div data-peek="" data-peek-of={peeked.uid} aria-hidden="true" style={{ position: "absolute", left: l.hand.x + lies.way!.x, top: l.hand.y + card.h - peekH, width: peekW, height: peekH, zIndex: "calc(var(--z-live) + 2)", pointerEvents: "none", filter: "drop-shadow(0 6px 10px var(--shadow))", ...LETTER }}>
          <Scuffed counts={mech?.line.worn[String(peeked.uid)]} uid={peeked.uid}>
            <Card face={stamped(faceOf(peeked, -1), peekStamp)} w={peekW} h={peekH} zone="peek" playable={peeked.playable} kindWord={false} />
          </Scuffed>
          {peekStamp !== null && <HandStamp stamp={peekStamp} left={4} top={4} />}
        </div>
      )}
      <DragLayer
        faceOf={(uid) => {
          if (uid === LINE_UID) return mech === null ? null : lineFace(mech.line);
          const h = held.hand.find((x) => x.uid === uid);
          return h === undefined ? null : faceOf(h);
        }}
        draw={(face, w, h) => (
          <Carried w={w} h={h} own={{ w, h }}>
            <Scuffed counts={mech?.line.worn[String(inTheAir())]} uid={inTheAir() ?? 0}>
              {/* A card of the hand is as narrow in the air as in its row, and shows what it shows there: words begun on it were cut (2026-12-23). */}
              {inTheAir() !== null ? <SlimFace face={face} w={w} h={h} inSight={w} /> : <Card face={face} w={w} h={h} kindWord={false} />}
            </Scuffed>
          </Carried>
        )}
      />
      </Foretold.Provider>
    </div>
  );
}
