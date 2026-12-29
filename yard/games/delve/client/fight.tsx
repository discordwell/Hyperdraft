// The fight (packages/shell/src/game.ts `Views.fight`; the T7 fight unit, 2026-12-09), drawn over the stage the shell
// draws from `sceneOf` (table.tsx): a plate under each figure with its Guard and statuses, and what the
// Work as laid would leave of it; each foe's intent over its head, and its marks on the course (front, lit or in the
// dark, a night thing, what it snaps back for) beside its statuses in its plate; at the rim of the light, what the noise has told and what this row would
// wake; the course with Work at its far end (course.tsx); the hand under it, and her piles on the belt under that; UNDO.
//
// The turn (synthesis 2.2, 2.3): drag a hand card onto a block (or press it, then a block) to lay it; drag a laid card
// along the course to move it, the others making room (rearrange.ts), or off the course to take it back; press a laid
// card to lift it back. A mouse's click takes up a card of the hand or a laid one, which then goes with the mouse to the next
// click (carried.ts). Press Work, or E, to fire the row. While a card is held over a place, every number on the page is
// what laying it there would make it (`modelIf`). A block that refuses a card says why. No energy, no timer, no
// turn number: numbers and glyphs at rest, their sentences in tooltips (L74; LN34).

import type { CSSProperties, HTMLAttributes, PointerEvent, ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { EnemyId, EnemyView, IntentView, MovesView } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, FigureId, PlateModel, Rect, Size, StatusChip as StatusChipModel, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import type { DragState, DragStore, DropTarget } from "../../../packages/shell/src/ui/drag.ts";
import { designPoint, designRect, drags, startDrag, targetsOnPage } from "../../../packages/shell/src/ui/drag.ts";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { glyphTitle } from "./glyphs.tsx";
import { titleOf } from "../../../packages/shell/src/ui/card/name.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { StatusChip, valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { arrivedStyle, useArrived } from "../../../packages/shell/src/ui/presence.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { cardData } from "../mechanics/course/data.ts";
import { type Called, calledOf } from "../mechanics/course/foes/called.ts";
import { WAVE_COMES } from "../mechanics/course/foes/said.ts";
import type { Heavier } from "../mechanics/noise/index.ts";
import { oneOf } from "../mechanics/noise/index.ts";
import { FROM_HAND } from "../mechanics/types.ts";
import { cutFace, cutFaceBlock, figureAspect, holeAt, look } from "./art.tsx";
import { INK, tone } from "./skin.tsx";
import { capsEms } from "./type.ts";
import { BOARD, stoneOn } from "./blocks.ts";
import { pointAt } from "./skin/pointed.ts";
import { ReadsLit } from "./reads.tsx";
import { foeTouched } from "./answers.ts";
import { oreInks } from "./bar.tsx";
import { setDown } from "./beats.tsx";
import type { Ground as CarryGround, Taken } from "./carried.ts";
import { ON_KEY, goesTo, groundIn, useCarried, useClicksTaken, useOnKey } from "./carried.ts";
import { lieBy, pocketHolds } from "./pocket.tsx";
import { takeHandKeys } from "../../../packages/shell/src/ui/hand/now.ts";
import { laidAs, movedTo, useOwnOrder } from "../../../packages/shell/src/ui/hand/order.ts";
import { Together } from "./card.tsx";
import { Chip, Course, HeldOver, HeldSmall, laidRow, lyingAt, rowFace, useDragged, workPressed } from "./course.tsx";
import { asLaid, handLaid, whatIf, workOf } from "./engine.tsx";
import { useRaises } from "./hand-lifts.tsx";
import { Gifts } from "./keeps.tsx";
import { handChips, leftShown, orderIn, signChips } from "./left.tsx";
import { nextFace } from "./peek.tsx";
import { OreFlies } from "./ore-flies.tsx";
import { usePace } from "./lively.ts";
import { moving, shieldRoom } from "./plate-moves.tsx";
import { wholeSentence } from "./turn.tsx";
import { MORE_CSS } from "./found.tsx";
import { Blast, blastListed, gasOn } from "./gas.tsx";
import { HandFeet, HandRow, feetOf, handBlocks, useTurnHand } from "./hand.tsx";
import { COMES, HEAVES_UP, handSinksAfter } from "./foe-looks.ts";
import { LastFell } from "./last-fell.tsx";
import { STEP, heardAt, isLow } from "./skin/hurt.ts";
import { widthOf } from "./plays.ts";
import { nearDeath, stageTime } from "./skin/quiet.ts";
import { BlockSaysNo } from "./refused.tsx";
import type { CourseTurn, DelveObs, GlyphName, HitPart, Keys, Model, NoiseView, Opening, Outcome, Place, Shape, Splits } from "./shape.tsx";
import { CONTROL, HERO, KEY, VALUE, ZONE, cracksTake, foeFigure } from "./shape.tsx";
import { bedrockOf, groundOf, type Ground, type Hour } from "./plan.ts";
import type { Asks, Came, FightLayout, Held, LineItem, Mark, Placed, Waiting } from "./table.tsx";
import { HOLDS_CARDS, HeldCards } from "./foe-things.tsx";
import { Breastplate, bareBlow, goldAhead, goldShown } from "./gold.tsx";
import { useSignPx } from "./sign-px.ts";
import { AtNotch, NotchCalls, OreAtNotch } from "./waits.tsx";
import { OverCourse } from "./house-over.tsx";
import { Frame, Under } from "./frame/frame.tsx";
import { PhonePiles, Piles } from "./frame/piles.tsx";
import { DIGIT_EM } from "./type.ts";
import { READ, cameIn, rowLights, standsDark, aheadWords, withSnaps, darkHead, dozesHead, hourAt, foesDid, growsOf, oreTold, playedGame, playsNow, workedTurn, EDGE, cellAt, handPlaces, LINE_GAP, HOUSED, isKing, onFeet, LINE_U, RULE_U, FOE_WORDS, wordsIn, foeSays, movesOfKind, movesWith, chipItem, markName, chipNamePx, plateScale, courseOf, digitsOf, encounterOf, faceOf, foeNameIn, foePlate, bothSides, foeSaid, headOf, heroPlate, heroSaid, intentOf, letGo, sentOff, liesFrom, nearBlock, lightFired, layoutOfModel, laysNowhere, lineScale, markItem, marksHere, metByWalls, noiseOf, pageObs, reachHeld, rosterOf, rowShown, standing, statusLine, stonedNow, waitingOf, wavesCameIn, lineKeyOf, lostLine, cutOf, asleepHead, sleepsOn, turnedIn, turnedMove } from "./table.tsx";
import { movesRow, withMoves, withRule } from "./foe-moves.tsx";
import type { Listed } from "./phone/hand.tsx";
import { PhoneColumn, PhoneHand, chipsListed, listedWords, listsAttrs } from "./phone/hand.tsx";
import type { HeadMark, HeadRow } from "./phone/fight.tsx";
import { ON_GROUND, freePlaces, lineOn, openingOn } from "./phone/ground.ts";
import { STONE } from "./frame/room.ts";
import { GAP, HEAD_U_LEAST, columnOf, headRows, headWidth, isPhone, phoneHandPlaces, phoneRefusal } from "./phone/fight.tsx";
import { SIDE } from "./phone/rect.tsx";
import { PHONE_QUIET_CSS, QUIET_NAMES, namesPrinted, useQuietNames } from "./phone/names.tsx";
import { NeckOf, OverRow, adderAreas, bareBlocks, liesOn, piecesOn } from "./adder.tsx";
import { Coiled } from "./coils.tsx";
import { ruleSign, ruleSoon } from "./rule-signs.ts";
import { notchNext, notchTold } from "../mechanics/course/foes/counts.ts";
import { SignTag, namesOn, signGlyph, signsListed, signsOf, signsOn, tagOf, tagScale, tagWidth } from "./signs.tsx";
import type { Names, Sign } from "./signs.tsx";
import { foePage, thingPage } from "./things.tsx";
import { PhoneSheet, SheetRoom } from "./phone/sheet.tsx";
import { SMALL, heldAt, pickedAt } from "./phone/small.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { enamel } from "./enamel.ts";

type Props = ViewProps<Shape>;

/**
 * On a plate everything is a glyph and a number in the plate's ink: its statuses and its after tag take the plate's own
 * ground for their chips, with no frame, as its marks already do. White chips framed on the night plate were edges the
 * figures' band counted (T7 r7 fixer, 2026-12-10, looker-screen 1); the after tag's arrow still says it is the Work's.
 */
export const ON_PLATE = { "--chip": "var(--plate)", "--chip-frame": "var(--plate)", "--chip-light": "transparent", "--on-chip": "var(--on-plate)" } as CSSProperties;

/**
 * A plate's own inks: its chips as ON_PLATE gives them, but the Guard shield (the shell's BlockShield, filled with the
 * chip's ink) in Guard's own blue with its number in the text ink, the one chip a plate holds in delve (no foe puts a
 * status on Wren, and a foe's statuses are on its line). In the plate's ink the shield was the plate's own colour, so
 * "10 123/123" read as one number and nothing said the 10 was Guard (T7 r9 p1 fixer, 2026-12-11, looker-screen 2;
 * L74). One shield a plate is a few edges in the figures' band, not the row of framed chips r7 took out.
 */
const PLATE_INKS = { ...ON_PLATE, "--chip": "var(--game-ink-guard)", "--chip-light": tone(INK.guard, 6), "--on-chip": "var(--game-ink-text)" } as CSSProperties;
/** How a plate is drawn: a phone's keeps its health at its top, over its line. */
export const plateInks = (phone: boolean): CSSProperties => (phone ? { ...PLATE_INKS, alignItems: "flex-start", "--plate-rows": "1px" } as CSSProperties : PLATE_INKS);

/** A move lost, as its intent draws it. */
const lostIntent = (w: Called) => ({ chips: [{ glyph: "lost", n: null, times: 1, tip: lostLine(w) }], unread: false }) as const;

/**
 * What the row as laid would leave of a foe once it has fired, before the foes act: its health, and its Guard when it
 * has any. Drawn only when it changes. Its words say the foes act after it (T7 r1 p1 fixer, 2026-12-09, looker-screen 15:
 * "After this Work" read as the turn's end, while Work's own words say the foes act in it). Wren's is `NextTag`.
 */
function AfterTag(props: { readonly figure: FigureId; /** What the foe is called by. */ readonly who: Called; readonly after: After; /** All of it, for its words, where `after` is what the plate has room for. */ readonly whole?: After; readonly u?: number; readonly won: boolean; readonly justIn?: boolean; /** On its plate on a phone, whose ground it stands on: ink alone. */ readonly bare?: boolean }) {
  const { hp, block, down, lost, hit, back, sent, bones = [], guarded = 0, comes = 0, flees, drops } = props.after, leaves = flees !== undefined || drops !== undefined, cracks = cracksTake(props.after);
  const arrived = useArrived(props.figure);
  const whole = props.whole ?? props.after, line = afterLine(whole, props.who, props.won, props.justIn === true);
  const tip = useTip({ title: AFTER_TITLE, line });
  const u = props.u ?? 0.8;
  // The last chip of a foe's line, at its right, or beside the chip of one who waits.
  const phone = useForm() === "phone";
  return (
    <span {...tip} role="img" aria-label={`${AFTER_TITLE}: ${leaves ? "" : `${whole.hp} health. `}${line}`} className="display" style={{ marginLeft: "auto", ...tagStyle(u, phone ? 0 : READ), ...(props.bare === true ? { padding: 0, border: 0 } : {}), ...arrivedStyle(arrived) }}>
      <span aria-hidden="true">→</span>
      {/* The log's own word: the door and arrow of its glyph, after the tag's arrow, read as two arrows. */}
      {drops !== undefined ? (
        <span data-after-drops={props.figure} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
          <span style={{ fontSize: "0.85em", marginRight: 2 * u }}>drops</span>
          <Glyph name="health" size={Math.max(12, 16 * u)} />
          {drops}
        </span>
      ) : leaves ? <span data-after-flees={props.figure} style={{ fontSize: "0.85em" }}>{flees === "bone" ? "leaves" : "flees"}</span> : <span {...(hp === whole.hp ? { "data-value-of": VALUE.afterHp(props.figure) } : { "data-after-cracks": props.figure })}>{hp}</span>}
      {block > 0 && (
        <>
          <Glyph name="guard" size={Math.max(12, 16 * u)} />
          <span data-value-of={VALUE.afterBlock(props.figure)}>{block}</span>
        </>
      )}
      {/* 2026-12-22: Cracks are damage that waits, so the tag says what they take before the foe moves, and with Splitting Wedges
          as her next turn starts too. A phone's has them off his health already (`phoneAfter`). */}
      {cracks > 0 && !down && (
        <span data-after-bite={props.figure} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
          <Glyph name="cracks" size={Math.max(12, 16 * u)} />
          <span>{`−${cracks}`}</span>
        </span>
      )}
      {props.after.waits !== undefined && (
        <span data-after-waits={props.figure} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
          <Glyph name="cracks" size={Math.max(12, 16 * u)} />
          <span>{props.after.waits}</span>
        </span>
      )}
      {lost && !down && (
        <span data-after-lost={props.figure} style={{ display: "inline-flex" }}>
          <Glyph name="lost" size={Math.max(12, 16 * u)} />
        </span>
      )}
      {/* 2026-12-22: the room is clear with this one, and how many come in then, by the sign they wait under. */}
      {comes > 0 && (
        <span data-after-comes={props.figure} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
          <Glyph name="arrive" size={Math.max(12, 16 * u)} />
          <span>{comes}</span>
        </span>
      )}
      {/* Each hit part as the intent draws it: "2×6", never the hits added into one (T7 r4 fixer, 2026-12-09, looker-rules 1). */}
      {hit !== null &&
        !down &&
        !lost &&
        hit.map((h, k) => (
          <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
            <Glyph name="hit" size={Math.max(12, 16 * u)} />
            {h.times > 1 && <span data-after-times={props.figure} style={{ fontSize: phone ? "0.7em" : `max(0.7em, ${READ}px)` }}>{`${h.times}×`}</span>}
            <span {...(k === 0 ? { "data-value-of": VALUE.afterHit(props.figure) } : {})}>{h.n}</span>
          </span>
        ))}
      {/* 2026-12-22 (Bounce Back, and the deal Stop Hitting Yourself): what it is hit back for in the foes' turn. */}
      {back.length > bones.length && !down && (
        <span data-after-back={props.figure} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
          <Glyph name={sent === true ? "guard" : "wall"} size={Math.max(12, 16 * u)} />
          <span>{`-${sum(back.slice(0, back.length - bones.length))}`}</span>
        </span>
      )}
      {/* 2026-12-24 (Throw It a Bone): what one on her side hits it for in the foes' turn. Who wakes only now has his blow over his hollow (den.tsx). */}
      {bones.length > 0 && !down && (
        <span data-after-bones={props.figure} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
          <Glyph name="hit" size={Math.max(12, 16 * u)} />
          <span>{`-${sum(bones)}`}</span>
        </span>
      )}
      {/* 2026-12-22 (Get Behind the Wall): what the Guard Wren has left hits it for as her next turn starts. */}
      {guarded > 0 && !down && (
        <span data-after-guarded={props.figure} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
          <Glyph name="guard" size={Math.max(12, 16 * u)} />
          <span>{`-${guarded}`}</span>
        </span>
      )}
    </span>
  );
}

const sum = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0);

/**
 * Wren's lights at the left of her plate's second row on a phone, as on a desk, and what her next turn finds of her at its
 * right. Regression (2026-12-23, at 844 by 390): the chip stood at the end of her health's row, over the red "→ 0". It
 * takes no press, so it is hidden from a finger's reading, as a foe's line is: her column lists it.
 */
function WrenLine(props: { readonly chips: readonly StatusChipModel[]; readonly plate: Rect }) {
  const arrived = useArrived(HERO), quietNames = useQuietNames(true), labels = useSnap().shell.settings.labels;
  return (
    <div data-line-of={HERO} aria-hidden="true" {...quietNames} style={{ ...at(statusLine(props.plate, true)), marginTop: -2, ...PLATE_INKS, display: "flex", alignItems: "center", gap: LINE_GAP, zIndex: "var(--z-live)", pointerEvents: "none", ...arrivedStyle(arrived) }}>
      {labels && <style>{PHONE_QUIET_CSS}</style>}
      {props.chips.map((c) => <StatusChip key={c.glyph} figure={HERO} chip={c} u={PHONE.u} />)}
    </div>
  );
}

/** A tag's chip at scale `u`: the plate's ground and ink, a display face. */
const tagStyle = (u: number, least: number): CSSProperties => ({ display: "inline-flex", alignItems: "center", gap: 3 * u, minHeight: 26 * u, boxSizing: "border-box", padding: `${1 * u}px ${5 * u}px`, fontSize: Math.max(18 * u, least), lineHeight: 1, background: "var(--plate)", color: "var(--on-plate)", border: `${1.5 * u}px solid var(--plate)`, borderRadius: 6 * u });

/** How long her next health's step takes, in ms at Normal, and how far it goes, in px. */
const NEXT_STEP = { ms: 240, px: 6 } as const;
type HeroNext = { readonly hero: Outcome["hero"]; readonly won: boolean };

/**
 * Wren's health as her next turn starts (ADDENDUM-13 item 1, 2026-12-20; LN446, "a preview as accurate as the fight"): the
 * Work and then the foes' shown hits past her Guard and walls. It drew her health once the course fired,
 * before the foes act, and a tester read →70 as the turn's end and ended it at 69.
 * As asked, 2026-12-24, after a stranger to whom "70 → ?" said nothing: "Say what is known and what is not." Where a foe in the
 * dark will act the arrow goes to the number that is certain, and right behind it stands the dark's own sign, the picture
 * over that foe's head: "70 → 61 ?", and "70 → 70 ?" with nothing certain. Its words say "at least" (`nextLine`).
 * As asked, 2026-12-24: "as large as her health itself, right behind it (70 → 51 read in one glance, desk and phone), in the
 * colour of harm as soon as it falls, and it moves (a short step, no sound) whenever a card laid or taken back changes it."
 * No word stands beside it.
 */
function NextHealth(props: { readonly on: HeroNext | null; readonly hp: number; readonly dark: number; readonly u: number }) {
  const { on, u } = props, phone = useForm() === "phone", pace = usePace();
  const { dark, title, line } = on === null ? { dark: 0, title: "", line: "" } : nextSaid(on.hero, props.dark, on.won);
  const tip = useTip({ title, line });
  const box = useRef<HTMLSpanElement>(null), said = on === null ? "" : `${on.hero.next}${dark > 0 ? "?" : ""}`, was = useRef<string | null>(null);
  useLayoutEffect(() => {
    const from = was.current;
    was.current = said;
    if (from === null || from === said || pace === 0) return;
    box.current?.animate([{ transform: "none" }, { transform: `translateX(${NEXT_STEP.px * u}px) scale(1.16)`, offset: 0.35 }, { transform: "none" }], { duration: NEXT_STEP.ms * pace, easing: "ease-out" });
  }, [said, pace, u]);
  if (on === null) return null;
  const { hero } = on, harm = hero.next < props.hp;
  // On a phone it is hidden from a finger's reading, as it takes no press: her column lists it.
  return (
    <span ref={box} {...tip} data-next-health={harm ? "harm" : "whole"} role="img" aria-label={`${title}: ${hero.next} health${dark > 0 ? " or less" : ""}. ${line}`} aria-hidden={phone || undefined} style={{ display: "inline-flex", alignItems: "baseline", gap: 4 * u, margin: `0 ${4 * u}px 0 ${6 * u}px`, ...(harm ? { color: INK.rose } : {}), ...(phone ? { pointerEvents: "none" } : {}) }}>
      <span aria-hidden="true">→</span>
      <span data-value-of={VALUE.afterHp(HERO)}>{hero.next}</span>
      {dark > 0 && (
        <span data-after-dark={HERO} aria-hidden="true" style={{ display: "inline-flex", alignSelf: "center" }}>
          <Glyph name="unread" size={darkSize(u)} />
        </span>
      )}
    </span>
  );
}

/** The dark's sign behind her next health at scale `u`. */
const darkSize = (u: number): number => Math.max(16, 22 * u);

/** Whether her plate at scale `u` holds the most she has too, behind her health and what her next turn finds of it: her Guard's shield, the numbers, the dark's sign, and her bar at its least. */
const holdsWhole = (w: number, u: number, hp: number, max: number, next: number, guard: number, dark: boolean): boolean => {
  const digits = (digitsOf(hp) + digitsOf(next)) * DIGIT_EM * 22 * u + (dark ? 4 * u + darkSize(u) : 0), most = (1 + digitsOf(max)) * DIGIT_EM * Math.max(12, 14 * u);
  return (guard > 0 ? 24 + 9 * digitsOf(guard) : 3 * u) + digits + 40 * u + most + 6 * u + 36 + 3 * u <= w;
};

/** Where what else her next turn finds stands on her plate: at its foot, right-aligned. On a phone it is ink alone and takes no press (her column lists it). */
const tagAt = (r: Rect, phone: boolean): CSSProperties => ({ position: "absolute", left: r.x + r.w - (phone ? 7 : 4), top: r.y + r.h - 4, transform: "translate(-100%, -100%)", zIndex: "var(--z-live)", ...(phone ? { minHeight: 0, padding: 0, border: 0, background: "none", pointerEvents: "none" } : {}) });

/**
 * At her plate's foot: what the foes' shown hits take when they fell her (T7 r6 fixer, 2026-12-09, looker-first-timer F1), or the
 * Guard she starts her next turn with (2026-12-22, Standing Stone), with the dark's own sign while a foe in it may take some.
 */
function NextTag(props: { readonly hero: Outcome["hero"]; readonly dark: number; readonly won: boolean; readonly r: Rect }) {
  const { hero, won } = props;
  const { dark, title, line } = nextSaid(hero, props.dark, won);
  const falls = won ? undefined : heroFalls({ hero, won }), less = falls === undefined && dark > 0;
  const arrived = useArrived(HERO), phone = useForm() === "phone", u = 0.8;
  const tip = useTip({ title, line: less ? `${keptInDark(hero.kept)} What stands in the dark may take some of it.` : line });
  if (falls === undefined && hero.kept === 0) return null;
  return (
    <span {...tip} aria-hidden="true" className="display" style={{ ...tagStyle(u, phone ? 0 : READ), ...tagAt(props.r, phone), ...(falls === undefined ? {} : { color: INK.rose }), ...arrivedStyle(arrived) }}>
      {falls !== undefined ? (
        <span data-after-falls={HERO} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
          <Glyph name="hit" size={Math.max(12, 16 * u)} />
          <span data-value-of={VALUE.afterHit(HERO)}>{falls}</span>
        </span>
      ) : (
        <span data-after-kept={HERO} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
          <Glyph name="guard" size={Math.max(12, 16 * u)} />
          <span>{hero.kept}</span>
          {less && <span>?</span>}
        </span>
      )}
    </span>
  );
}

/** What of her Guard stays while a foe acts in the dark. */
const keptInDark = (kept: number): string => `You keep ${kept} Guard at the most.`;

/** Wren's tag's dark (none once the fight is won or she falls), its title and its words, as the tag and her phone column say them. */
const nextSaid = (hero: Outcome["hero"], dark: number, won: boolean): { readonly dark: number; readonly title: string; readonly line: string } => {
  const d = won || hero.next <= 0 ? 0 : dark;
  return { dark: d, title: won ? AFTER_TITLE : NEXT_TITLE, line: nextLine(hero, won, d) };
};

/** Wren's tag as a row of her column on a phone: its arrow, its title and its words, as the tag says them. */
export const nextListed = (hero: Outcome["hero"], dark: number, won: boolean): Listed => {
  const { dark: less, title, line } = nextSaid(hero, dark, won);
  return { glyph: "", lead: "→", title, line: less > 0 && hero.kept > 0 ? `${line} ${keptInDark(hero.kept)}` : line };
};

/** Wren's tag's title, but on a Work that ends the fight: what she has when her next turn starts (ADDENDUM-13 item 1). */
const NEXT_TITLE = "When your next turn starts";

/**
 * Wren's tag's words. As asked (2026-12-23): "The foes' hits take 8. More if the one in the dark hits you." The tag has her
 * health and the Guard she keeps, and the words say only how it comes to that: what snaps back in the Work and what the foes'
 * shown hits take. While a foe in the dark acts (`dark`: how many of them do) they say what is certain and what is not, and no
 * more. As asked, 2026-12-24, in these words: "At least 9. What stands in the dark may add to it." A Work that ends the fight
 * says so, and never that the foes act (T7 r4 fixer, 2026-12-09, looker-rules 5).
 */
function nextLine(h: Outcome["hero"], won: boolean, dark = 0): string {
  const king = h.answered === 0 ? "" : h.answered === 1 ? "The King strikes back." : `The King strikes back ${h.answered} times.`;
  const snaps = h.snapped === 0 ? king : h.snapped === 1 ? "A foe snaps back at you." : `Foes snap back at you ${h.snapped} times.`;
  const say = (...lines: readonly string[]): string => lines.filter((x) => x !== "").join(" ");
  if (h.hp <= 0) return say("You fall as the cards activate.", snaps);
  if (won) return say("This Work ends the fight.", snaps);
  if (h.next <= 0) return say(snaps, `The foes' hits take ${h.struck}, more than you have.`);
  if (dark > 0) return h.next < h.was ? `At least ${h.was - h.next}. What stands in the dark may add to it.` : `No hit you can see ${h.hits > 0 ? "gets through to" : "comes at"} you. What stands in the dark may hit you.`;
  const foes = h.struck > 0 ? `The foes' hits take ${h.struck}.` : h.hits > 0 ? "None of the foes' hits gets through to you." : "No foe hits you.";
  // Regression (a player by hand, 2026-12-28): two loud cards laid, her Loud Hammer gave 20 Guard, her loss of 14 was gone, and nothing on the page said why.
  const given = h.hits > 0 ? h.given.map((g) => `${g.name} gives you ${g.n} Guard.`) : [];
  return say(snaps, ...given, foes, h.kept > 0 ? `You start your next turn with ${h.kept} Guard.` : "");
}

/** An after tag's title: what the course as laid leaves once it fires (course.tsx titles a wall's the same). */
const AFTER_TITLE = "Once the cards activate";

/** A foe that leaves the fight and does not fall, in words; null for any other. `comes`: how many of a waiting wave come in as it goes. */
function leavesLine({ flees, drops, comes = 0 }: Pick<After, "flees" | "drops" | "comes">, { He }: Called, won: boolean): string | null {
  const then = won ? ", and the fight is won" : comes === 0 ? "" : comes === 1 ? ", and one more comes in" : `, and ${comes} more come in`;
  // 2026-12-24 (See You Downstairs, Throw It a Bone).
  if (drops !== undefined) return `${He} drops down the hole${then}. ${He} stands in your next fight with ${drops} health.`;
  if (flees === "bone") return `${He} leaves as the last of the others is gone${then}.`;
  // As its boss falls.
  return flees === true ? `${He} flees as the boss falls, and the fight is won.` : null;
}

/** A move's hits in words: "hits you for 9", "hits you 2 times for 6". */
export const hitWords = (hit: readonly HitPart[]): string => hit.map((h) => (h.times > 1 ? `hits you ${h.times} times for ${h.n}` : `hits you for ${h.n}`)).join(", then ");

/** What a foe's Cracks take, in words: as its turn starts, and with Splitting Wedges (2026-12-25) as her next turn does. */
function cracksSay(a: Pick<After, "hp" | "bite" | "splits">, { he, his }: Called): string {
  const { bite = 0, splits } = a;
  if (bite >= a.hp) return `the last ${bite} as ${his} turn starts, so ${he} falls before ${he} moves.`;
  if (splits === undefined) return `${bite} more (−${bite}) as ${his} turn starts, before ${he} moves.`;
  const then = splits.last ? `the last ${splits.n} as your next turn starts, so ${he} falls then.` : `${bite > 0 ? splits.n : `${splits.n} more (−${splits.n})`} as your next turn starts.`;
  return bite === 0 ? then : `${bite} more as ${his} turn starts, before ${he} moves, and ${then.slice(0, -1)} (−${cracksTake(a)} in all).`;
}

/**
 * A foe's after tag's words: what the row leaves of it. A row that ends the fight says so, and never that the foes act
 * after it (T7 r4 fixer, 2026-12-09, looker-rules 5). A row that fells the last foe standing while a wave waits for the
 * cleared room says how many come in (T7 r5 fixer, 2026-12-09, looker-first-timer F2; the count, 2026-12-22). The course is called the course, as
 * the cards and Work call it (T7 r5 fixer, 2026-12-09, looker-first-timer F8: "your row" on every tag). Wren's are
 * `nextLine`'s.
 */
function afterLine(a: After, w: Called, won = false, justIn = false): string {
  // Guard is said as what it will be, never "left" of Guard the figure did not have (T7 r7 fixer, 2026-12-10,
  // looker-first-timer F4: "68 health and 6 Guard left." with no Guard before).
  const bites = won || cracksTake(a) === 0 ? "" : ` ${w.His} Cracks take ${cracksSay(a, w)}`;
  const left = `${a.hp} health left${a.block > 0 ? `, and ${a.block} Guard` : ""}.${bites}`;
  const leaves = leavesLine(a, w, won);
  if (leaves !== null) return leaves;
  if (a.down) return `${w.He} falls${won ? ", and the fight is won" : (a.comes ?? 0) === 0 ? " before the foes act" : a.comes === 1 ? ", and one more comes in" : `, and ${a.comes} more come in`}.`;
  // 2026-12-22 (Bounce Back): the hits it takes back from the walls it strikes, in the foes' turn; or from the block she burnt.
  const met = a.back.slice(0, a.back.length - (a.carts?.length ?? 0) - (a.bones?.length ?? 0) - (a.rests?.length ?? 0));
  const back = met.length === 0 || won ? "" : ` ${a.sent === true ? `What you stop of ${w.his} move hits ${w.him} back` : `${w.He} ${a.gap === true ? "runs into the gap and is hit" : "strikes your walls and is hit back"}`} ${met.length === 1 ? `for ${met[0]}` : `${met.length} times, for ${sum(met)} in all`}${sum(met) >= a.hp + a.block ? ", and falls" : ""}.`;
  // 2026-12-24: what rolls off the end by a foe's push hits it too.
  const carts = `${won || a.carts === undefined ? "" : ` The cart pushed off the end hits every foe for ${sum(a.carts)}.`}${won || a.rests === undefined ? "" : ` What is left of a hit that fells another hits ${w.him} for ${sum(a.rests)}.`}`;
  // 2026-12-24 (Throw It a Bone): what hits it in Wren's place, in the coming foes' turn.
  const bones = won ? "" : a.bones !== undefined ? ` Who you threw a bone hits ${w.him} ${a.bones.length === 1 ? `for ${a.bones[0]}` : `${a.bones.length} times, for ${sum(a.bones)} in all`}.` : "";
  // 2026-12-22 (Get Behind the Wall): Wren's Guard hits the front foe as her next turn starts.
  const guarded = won || (a.guarded ?? 0) === 0 ? "" : ` Then the Guard you have left hits ${w.him} for ${a.guarded}.`;
  // A foe just in sits out the coming foes' turn (core rule 54), so what the course changes is its move after that (T7 r6
  // fixer, 2026-12-09, looker-rules 2: a wolf just in, under a light, read "It loses its move, so it does nothing when
  // the foes act", and the light took the move after).
  if (justIn && !won) return `${left}${a.waits === undefined ? "" : ` ${w.He} has ${a.waits} Cracks then, and they take nothing this turn.`} ${cameIn(w)}${a.lost ? ` ${w.He} loses ${w.his} move after that too.` : a.hit !== null ? ` After that ${w.his} move ${hitWords(a.hit)}.` : ""}`;
  if (bites !== "" && a.bite! >= a.hp) return left;
  if (a.lost) return `${left} ${w.He} loses ${w.his} move, so ${w.he} does nothing when the foes act.${carts}${bones}${guarded}`;
  if (a.hit !== null) return `${left} ${w.His} move then ${hitWords(a.hit)}.${back}${carts}${bones}${guarded}`;
  return `${left}${won ? " This Work ends the fight." : ` The foes act after that.${back}${carts}${bones}${guarded}`}`;
}

/**
 * A foe's after tag as a row of its column on a phone: its arrow, its title and its words, said as the tag says them
 * (`afterLine`, with the same end and arrivals). Whose fall lets more in has their sign there, as its plate does. Regression (a player on a
 * phone, 2026-12-28): a yellow arrow with a "1" stood beside "→ 0", and the sheet it opened had no such sign.
 */
export const afterListed = (a: After, w: Called, won: boolean, justIn = false): Listed => ({ ...((a.comes ?? 0) > 0 && a.down ? { glyph: "arrive" } : { glyph: "", lead: "→" }), title: AFTER_TITLE, line: afterLine(a, w, won, justIn) });

/** Whether the Work as laid fells every foe standing and the fight goes on: a wave waiting for the cleared room comes in. */
const clearsRoom = (after: Pick<Outcome, "won" | "foes"> | null): boolean => after !== null && !after.won && after.foes.length > 0 && after.foes.every((f) => f.down);

/** What the row as laid leaves of a foe, when that differs from what it has now: its move's hits when the row changes them. */
export type After = { readonly hp: number; readonly block: number; readonly down: boolean; readonly lost: boolean; readonly hit: readonly HitPart[] | null; readonly back: readonly number[]; readonly sent?: true; readonly gap?: true; readonly carts?: readonly number[]; readonly bones?: readonly number[]; readonly rests?: readonly number[]; readonly guarded?: number; readonly bite?: number; readonly waits?: number; readonly splits?: Splits | undefined; readonly comes?: number; readonly flees?: true | "bone"; readonly drops?: number };

/**
 * What the Work as laid leaves of each foe, by its uid, the last to fall carrying how many of a waiting wave come in as
 * the room is cleared (`comes`).
 */
function aftersOf(after: Outcome | null): ReadonlyMap<number, Outcome["foes"][number] & Pick<After, "comes">> {
  const last = clearsRoom(after) ? after!.foes.at(-1)!.uid : null;
  return new Map((after?.foes ?? []).map((f) => [f.uid, f.uid === last ? { ...f, comes: after!.came.length } : f]));
}

/**
 * The foes that act after the Work as laid with their moves hidden: in the dark, not just in, and neither felled nor
 * robbed of their move by the row. Wren's tag counts them (T7 r7 fixer, 2026-12-10, looker-first-timer F1).
 */
export function darkActing(foes: readonly Pick<EnemyView, "uid" | "intentHidden" | "justIn">[], after: Pick<Outcome, "won" | "foes"> | null): number {
  if (after === null || after.won) return 0;
  return foes.filter((e) => {
    const f = after.foes.find((x) => x.uid === (e.uid as unknown as number));
    return e.intentHidden === true && !e.justIn && f !== undefined && !f.down && !f.lost;
  }).length;
}

/** What the foes' shown hits take from Wren after the Work as laid, when it fells her; else undefined. */
export const heroFalls = (a: Pick<Outcome, "hero" | "won">): number | undefined => (!a.won && a.hero.hp > 0 && a.hero.struck >= a.hero.hp ? a.hero.struck : undefined);

/** The digits an after tag draws past its arrow: health, what its Cracks take and their glyph, what a Bounce Back hits it back for and its glyph, what Wren's Guard hits it for and its glyph, Guard and its glyph, a lost move's glyph, each changed hit, its times and its glyph. */
export const afterDigits = (a: After): number =>
  (a.drops !== undefined ? 7 + digitsOf(a.drops) : a.flees === "bone" ? 6 : a.flees === true ? 5 : digitsOf(a.hp)) + (!a.down && cracksTake(a) > 0 ? 3 + digitsOf(cracksTake(a)) : 0) + (a.back.length > 0 && !a.down ? 3 + digitsOf(sum(a.back)) : 0) + ((a.bones?.length ?? 0) > 0 && a.back.length > a.bones!.length && !a.down ? 3 : 0) + ((a.guarded ?? 0) > 0 && !a.down ? 3 + digitsOf(a.guarded!) : 0) + (a.block > 0 ? 2 + digitsOf(a.block) : 0) + (a.waits === undefined ? 0 : 2 + digitsOf(a.waits)) + (a.lost && !a.down ? 2 : 0) + ((a.comes ?? 0) > 0 ? 2 + digitsOf(a.comes!) : 0) + (a.hit !== null && !a.lost ? a.hit.reduce((n, h) => n + 2 + digitsOf(h.n) + (h.times > 1 ? 1 + digitsOf(h.times) : 0), 0) : 0);

/**
 * The ink of words drawn on a place's stage (a glyph's name under an intent, when Names is on). The print's Salt and
 * Noon Hall were pale grounds, where the page's pale words could not be read, and took the keyline (T7 r2 fixer,
 * 2026-12-09, looker-first-timer F5). The voxel plates are dark in all three places (the upper stage's mean lightness
 * 86, 86 and 92 of 255 in bg.meadow.night, bg.caves.stair and bg.oldcountry.hall), so every place takes the page's own
 * pale ink (T7 r9 fight unit, 2026-12-11).
 */
const stageWordsInk = (_place: Place): string | undefined => undefined;

/**
 * What a foe's head is drawn from: its intent, the foot of its chips over its figure's head, the place's stage, how its
 * row is drawn beside its neighbours' (phone/fight.tsx `headRows`), and what a joined row's press opens on a phone.
 */
type HeadProps = { readonly figure: FigureId; readonly intent: ReturnType<typeof foePlate>["intent"]; readonly p: Placed["intent"]; readonly place: Place; readonly row?: HeadRow | undefined; /** The turns one asleep has left, over his back. */ readonly turns?: { readonly n: number; readonly words: TipWords } | undefined; readonly says?: { readonly words: TipWords; readonly rows: readonly Listed[]; readonly page: string | null } | undefined };

/** A foe's head: its intent's chips, or the unread stamp. */
function FoeHead(props: HeadProps) {
  const phone = useForm() === "phone";
  const u = props.row?.u ?? 1;
  return (
    <div data-head-of={props.figure} data-head-scale={u} style={{ position: "absolute", left: props.p.x, top: props.p.y, transform: `translate(${props.p.ends === true ? -100 : -50}%, -100%)`, /* Over its head, though its plate goes under another's (`FoeParts`). */ translate: "0 calc(var(--foe-under, 0) * -1 * var(--foe-tall, 0px) - var(--foe-up, 0px))", zIndex: "var(--z-live)", color: stageWordsInk(props.place) }}>
      {props.row?.joined === true && props.says !== undefined ? (
        <JoinedHead figure={props.figure} intent={props.intent} u={u} says={props.says} />
      ) : (
        // On a phone each chip is a tap wide already: the row's gap set two foes' rows over each other (delve-merge, 2026-12-20).
        <IntentRow figure={props.figure} intent={props.intent} u={u} {...(phone ? { style: { gap: 0 } } : {})} />
      )}
      {props.turns !== undefined && <span style={{ position: "absolute", left: "50%", top: `calc(100% + ${phone ? 1 : 6}px)`, transform: "translateX(-50%)", whiteSpace: "nowrap" }}><TurnsTag turns={props.turns.n} words={props.turns.words} /></span>}
    </div>
  );
}

/** A foe's intent too wide for its place on a phone: its marks on one plate, one press that opens its column's words. */
function JoinedHead(props: { readonly figure: FigureId; readonly intent: HeadProps["intent"]; readonly u: number; readonly says: NonNullable<HeadProps["says"]> }) {
  const tip = useTip(listedWords(props.says.words, props.says.rows), { acts: false, focusable: false, page: props.says.page });
  return <IntentRow figure={props.figure} intent={props.intent} u={props.u} joined={{ ...tip, ...listsAttrs(props.says.rows) }} />;
}

/** A foe's intent's marks as its row reckons them (phone/fight.tsx `headRows`); the unread stamp is one mark. */
function headMarks(intent: HeadProps["intent"], names: boolean): HeadMark[] {
  if (intent === null) return [];
  if (intent.unread) return [{ digits: 0, hits: 0, name: names ? glyphTitle("unread").length : 0 }];
  return intent.chips.map((c) => ({ digits: digitsOf(c.n) + (c.plus === true ? 1 : 0), hits: c.times > 1 ? digitsOf(c.times) : 0, name: names ? glyphTitle(c.glyph).length : 0, ...(c.ends === undefined ? {} : { ends: true as const }) }));
}

/**
 * A foe's mark on the course, on its plate's paper: its glyph and its number, with no frame of its own (a frame round
 * each of four marks in every plate made the composed fights busier than the screens the owner accepted, L57).
 */
function MarkView(props: { readonly mark: Mark; readonly u: number; readonly named: boolean }) {
  const { mark: k } = props, form = useForm() === "phone" ? "phone" : "desk", u = k.rule === true ? RULE_U[form] : props.u;
  // Its term's page in the wiki where its title names one ("Front 6": the front foe), on the desk: a phone lists it.
  const tip = useTip(k.tip, { page: form === "phone" ? null : thingPage(k.tip.title) });
  // With Names on, each mark prints its glyph's name under it, as the intents' and the statuses' chips do (T7 r2 fixer,
  // 2026-12-09, looker-first-timer F5: only the intents and the seam took a name); the first of its kind on the stage
  // only (`namedFirst`).
  const labels = useSnap().shell.settings.labels && props.named, phone = form === "phone";
  return (
    <span {...tip} role="img" aria-label={`${k.tip.title}. ${k.tip.line}`} data-mark={k.glyph} data-rule={k.rule === true ? k.glyph : undefined} className="display" style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", padding: `0 ${2 * u}px`, lineHeight: 1, color: "var(--on-plate)" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 2 * u, minHeight: 26 * u, fontSize: Math.max(18 * u, phone ? 0 : READ) }}>
        <Glyph name={k.glyph} size={Math.max(12, 20 * u)} />
        {k.n !== null && <span>{k.said ?? k.n}</span>}
      </span>
      {labels && (
        <span className="small" data-label-of={k.glyph} style={{ fontSize: chipNamePx(u), whiteSpace: "nowrap", textTransform: "none" }}>
          {markName(k.glyph)}
        </span>
      )}
    </span>
  );
}

/**
 * One of the signs under a foe's feet: what this Work makes of him (a call, a light shaken loose, a foe he gets up), a status, or
 * a mark (`Mark`). `rule`: it stands in the place of his own rule's sign, whose glyph it wears, with that rule's words.
 */
type LineSign = { readonly sign: Sign; readonly n?: string; readonly rule?: TipWords } | { readonly chip: StatusChipModel } | { readonly mark: Mark };

/** The statuses that change what a card laid now does to their foe. Those that only make its blow are in its number. */
const NOW_STATUS: ReadonlySet<string> = new Set(["cracks", "ravenous", "exposed"]);
const isNow = (x: LineSign): boolean => "sign" in x || ("chip" in x ? NOW_STATUS.has(x.chip.glyph) : x.mark.now === true);
/** The one sign of the foe's own rule, which no line leaves out. */
const isRule = (x: LineSign): boolean => ("sign" in x ? x.rule !== undefined : "mark" in x && x.mark.rule === true);

/** The signs a crowded line leaves to the foe's hover, the first to go first. */
const FOLDS: readonly string[] = ["exposed", "ravenous", "ore", "carried", "ring", "closing", "cracks"];
const isOf = (x: LineSign, glyph: string): boolean => !isRule(x) && ("sign" in x ? "sign" : "chip" in x ? x.chip.glyph : x.mark.glyph) === glyph;

/** The least scale a foe's line is read at: its signs 13 px. Its numbers stand at `READ` whatever it is. */
const READ_SCALE = 0.65;

/** A foe's line as its plate holds it: the signs drawn, those left to his hover, what the row laid leaves of it, and the scale. */
export type HeldLine = { readonly shown: readonly LineSign[]; readonly folded: readonly LineSign[]; readonly after: After | null; readonly u: number };

/** What the row laid leaves of a foe, as wide as a chip, and on a phone without a chip's box. */
const afterItem = (a: After, phone: boolean): LineItem => (u, least) => chipItem(afterDigits(a))(u, least) - (phone ? 13 * u : 0);

/** How large a sign of this Work stands in a line at `u`: in the place of his rule's never under that one's number. */
const lineTagK = (x: LineSign, phone: boolean, u: number, px: number): number => tagScale(phone, u, isRule(x) ? Math.max(px, 18 * RULE_U[phone ? "phone" : "desk"]) : px);

/** What stands in a foe's line, left to right, each with its width. */
function foeLineItems(held: Omit<HeldLine, "u">, names: boolean, named: (glyph: GlyphName) => boolean = () => true, phone = false): LineItem[] {
  const item = (x: LineSign): LineItem => {
    if ("sign" in x) return (u, px = 0) => tagWidth(x.sign, phone, lineTagK(x, phone, u, px), x.n);
    if ("chip" in x) return chipItem(digitsOf(x.chip.n), names ? glyphTitle(x.chip.glyph) : "");
    const { mark: k } = x, wide = markItem(k.said?.length ?? digitsOf(k.n), names && named(k.glyph) ? markName(k.glyph) : "");
    return k.rule === true ? (_, px) => wide(RULE_U[phone ? "phone" : "desk"], px) : wide;
  };
  return [...held.shown.map(item), ...(held.after === null ? [] : [afterItem(held.after, phone)])];
}

/** What hits it in the foes' turn and after, left out of a tag with no room for it. */
const NO_BLOWS = { back: [], bones: [], guarded: 0 } as const;
/**
 * What is left of him once his Cracks have taken theirs, for a tag with no room to say them beside his health. Regression (a player by hand, 2026-12-28): a
 * phone said "→ 8" of the Great Tor, whose Cracks took the 8 before he moved.
 */
const cracksOff = (a: After): After => (a.down ? a : { ...a, hp: Math.max(0, a.hp - cracksTake(a)), bite: 0, splits: undefined });
/** What the row laid leaves of a foe as a phone's plate says it. What the walls and the like do to him in the foes' turn is in the bar and the column. */
const phoneAfter = (a: After): After => ({ ...cracksOff(a), ...NO_BLOWS });

/**
 * A foe's line as its plate holds it: the one sign of his rule, whatever room there is, and after it what he carries now, as many as
 * are read at their size. Nothing on the plate says that there is more (2026-12-24, as asked, after a stranger who read "4 more"
 * as four more foes: "Pointing at the foe already opens everything; nothing on the plate has to announce that").
 * Regression (a fresh player, 2026-12-22): the Risen Stone's eight signs stood in one row at half their size and could not be
 * read. Regression (2026-12-23, four wolves at 844 by 390): every sign was drawn, in two rows over each wolf's body.
 */
function foeLineHeld(signs: readonly LineSign[], after: After | null, line: Pick<Rect, "w" | "h">, names: boolean, named: (glyph: GlyphName) => boolean = () => true, phone = false): HeldLine {
  const least = phone ? LINE_U : READ_SCALE;
  const drawn = (shown: readonly LineSign[], tag: After | null): HeldLine => {
    const held = { shown, folded: signs.filter((x) => !shown.includes(x)), after: tag };
    return { ...held, u: lineScale(foeLineItems(held, names, named, phone), line, names, phone ? 0 : READ) };
  };
  let held = drawn(signs.filter(isNow), after !== null && phone ? phoneAfter(after) : after);
  // Its Cracks first where what the row leaves of it says them too ("−12").
  for (const glyph of [...(cracksTake(held.after ?? {}) > 0 ? ["cracks"] : []), ...FOLDS, ...(phone ? ["sign"] : [])]) {
    if (held.u >= least) break;
    if (held.shown.some((x) => isOf(x, glyph))) held = drawn(held.shown.filter((x) => !isOf(x, glyph)), held.after);
  }
  // On the narrowest plates what is left of its blow goes to its words too, and so on, before its health is drawn smaller.
  const less: readonly ((a: After) => After)[] = [(a) => ({ ...a, hit: null }), (a) => ({ ...a, ...NO_BLOWS }), cracksOff, (a) => ({ ...a, block: 0 })];
  for (const of of less) if (held.u < least && held.after !== null) held = drawn(held.shown, of(held.after));
  // Its health goes down to a phone's least text beside his rule's sign, and under that it is his column's and his bar's.
  return phone && held.u < HEAD_U_LEAST && held.after !== null && held.shown.some(isRule) ? drawn(held.shown, null) : held;
}

type FoeNext = Outcome["foes"][number] & Pick<After, "comes">;
/**
 * What the Work as laid would leave of a foe, where that is news on its plate, and whether it changes more of it than its
 * Cracks take. Those are on its line already, so they are told here only where the Work adds to them or they fell it, then or as her next turn starts
 * (2026-12-23: "→ 310" under a foe of 310 said that nothing happens, four times in one row).
 */
function leftOf(next: FoeNext | null, plate: PlateModel, guard: number): { readonly changed: boolean; readonly foeAfter: FoeNext | null } {
  if (next === null) return { changed: false, foeAfter: null };
  const changed = next.hp !== plate.hp || next.block !== guard || next.lost || next.hit !== null || next.back.length > 0 || (next.guarded ?? 0) > 0 || next.waits !== undefined;
  const cracks = plate.statuses.find((x) => x.glyph === "cracks")?.n ?? 0, bite = next.bite ?? 0;
  return { changed, foeAfter: changed || (bite > 0 && (bite !== cracks || bite >= next.hp)) || next.splits?.last === true ? next : null };
}

/**
 * Everything a foe's line has to say, left to right: the one sign of his rule, what this Work makes of him, his statuses, his
 * marks. A sign of this Work that is his rule's own stands in its place, so it is there once: a card about to stick in a Risen Stone.
 */
function lineSigns(own: Mark | null, soon: ReturnType<typeof ruleSoon>, sign: Sign | null, plate: PlateModel, marks: readonly Mark[]): readonly LineSign[] {
  const his: LineSign | null = own === null ? null : soon !== null ? { ...soon, rule: own.tip } : sign !== null && signGlyph(sign) === own.glyph ? { sign, rule: own.tip } : { mark: own };
  return [...(his === null ? [] : [his]), ...(sign === null || (his !== null && "sign" in his) ? [] : [{ sign }]), ...plate.statuses.map((chip) => ({ chip })), ...marks.map((mark) => ({ mark }))];
}

/**
 * Which foe's plate names each kind of mark with Names on: the first, left to right, that wears it. A mark the stage has
 * named already is drawn with no name, its name in its tooltip (L60: no label names what the screen already shows).
 * Regression (G2 r2, looker-screen 5): with Names on, a live fight of the Great Tor and two wolves read 34 words at rest
 * against the owner's 30, "Lit, Night, Snaps" under each wolf among them.
 */
export function namedFirst(marks: readonly { readonly uid: number; readonly marks: readonly Mark[] }[]): ReadonlyMap<GlyphName, number> {
  const out = new Map<GlyphName, number>();
  for (const f of marks) for (const k of f.marks) if (!out.has(k.glyph)) out.set(k.glyph, f.uid);
  return out;
}

/**
 * What a desk's plate does not show of a foe, as rows of the list his hover opens: each with its words as long as the whole
 * hover keeps to a foe's 45, and by its name alone after that, whose page the wiki has (2026-12-24: the count under his feet
 * listed them till then). `said`: the words over them.
 */
function unseenRows(folded: readonly LineSign[], said: number): readonly Listed[] {
  const rank = (x: LineSign): number => ("chip" in x ? 1 : "mark" in x ? ({ dark: 0, night: 2, front: 3, lit: 4 } as Partial<Record<GlyphName, number>>)[x.mark.glyph] ?? 1 : 1);
  let room = FOE_WORDS - said;
  return [...folded].sort((a, b) => rank(a) - rank(b)).flatMap((x) => chipsListed(null, "chip" in x ? [x.chip] : [], "mark" in x ? [x.mark] : [])).map((x) => {
    const long = wordsIn(`${x.title} ${x.line}`), fits = long <= room;
    room -= fits ? long : wordsIn(x.title);
    return fits ? x : { ...x, line: "" };
  });
}

/** A sign of this Work under a foe's feet: in the place of his rule's it says that rule. */
function LineTag(props: { readonly x: Extract<LineSign, { sign: Sign }>; readonly phone: boolean; readonly k: number }) {
  const { x, phone, k } = props, tip = useTip(x.rule ?? { title: "", line: "" }, { focusable: false });
  return <SignTag sign={x.sign} n={x.n} phone={phone} k={k} tip={x.rule === undefined ? undefined : tip} />;
}

/**
 * What a phone's plate lists under its words: all that its figure's column does. Regression (every sign held by a finger,
 * 2026-12-23): the plate lies over the column and the signs on it take no press, so a finger held at her lights or at
 * what the row leaves of a foe was told the health alone. And under a foe's own `words` (2026-12-27: a player's finger on the
 * snap under a wolf's health opened his rule with neither its sign nor its number, and without his moves).
 */
const plateLists = (rows: readonly Listed[], words: TipWords = { title: "", line: "" }) => ({ extra: listedWords(words, rows).extra, attrs: listsAttrs(rows) });

/**
 * The signs under a foe's feet, in its plate under its health: the one sign of its rule, what it carries now, and at the right
 * what the row as laid leaves of it (`foeLineHeld`). The plate itself is drawn with no statuses.
 * On a phone they take no press: a tap on the foe opens its column, which lists each with its words.
 */
function FoeLine(props: { readonly figure: FigureId; readonly who: Called; readonly held: HeldLine; readonly after: After | null; readonly named: (glyph: GlyphName) => boolean; readonly plate: Rect; readonly won: boolean; readonly justIn: boolean }) {
  const arrived = useArrived(props.figure);
  const phone = useForm() === "phone";
  const { shown, folded, after, u } = props.held;
  const labels = useSnap().shell.settings.labels;
  const quietNames = useQuietNames(phone);
  // On a phone its chips are ink alone: a chip's box cut a strip off the health bar right over it.
  // The line's words are in the plate's ink: a status chip's name, printed under it with Names on, takes the ink of what
  // holds it, and on the page's ink it stood white on the plate's paper (T7 r3 fixer, 2026-12-09).
  // The line takes no pointer itself, only its chips do: over the plate's lower half it stood between the pointer and the
  // plate, so wherever no chip stood a hover there showed nothing (T7 r5 fixer, 2026-12-09, looker-screen 1).
  return (
    <div data-marks-of={props.figure} aria-hidden={phone || undefined} {...quietNames} style={{ ...at(statusLine(props.plate, phone)), ...ON_PLATE, ...(phone ? { "--plate": "transparent" } : {}), display: "flex", flexWrap: phone ? "nowrap" : "wrap", alignContent: "flex-start", alignItems: "center", gap: LINE_GAP, color: "var(--on-plate)", zIndex: "var(--z-live)", pointerEvents: "none", ...arrivedStyle(arrived) }}>
      {phone && labels && <style>{PHONE_QUIET_CSS}</style>}
      <span data-line-items={props.figure} style={{ display: "contents", pointerEvents: phone ? "none" : "auto" }}>
        {shown.map((x) =>
          "sign" in x ? <LineTag key={x.rule === undefined ? "sign" : "rule"} x={x} phone={phone} k={lineTagK(x, phone, u, phone ? 0 : READ)} /> : "chip" in x ? <StatusChip key={`status-${x.chip.glyph}`} figure={props.figure} chip={x.chip} u={u} /> : <MarkView key={x.mark.rule === true ? "rule" : `mark-${x.mark.glyph}`} mark={x.mark} u={u} named={props.named(x.mark.glyph)} />,
        )}
        {/* A status the line has no room for is on it by a chip's own attributes, so the page's checks read it there. */}
        <span className="sr-only">{folded.map((x) => ("chip" in x ? <span key={x.chip.glyph} data-status-of={props.figure} data-status={x.chip.glyph}>{x.chip.n}</span> : null))}</span>
        {after !== null && <AfterTag figure={props.figure} who={props.who} after={after} whole={props.after ?? after} u={u} won={props.won} justIn={props.justIn} bare={phone} />}
      </span>
    </div>
  );
}

/**
 * A figure's hover: over the picture on the stage, who it is, its health and what it will do (T7 r1 p1 fixer, 2026-12-09,
 * looker-rules 10: Wren, the wolves and the Thaw had no tooltip, though their plates did). It takes no press and no drop.
 */
function FigureTip(props: { readonly figure: FigureId; readonly r: Rect; readonly words: TipWords; readonly quiet?: boolean; readonly page?: string | null; /** All it is called by where no plate and no chip says the rest: its title alone when not given. */ readonly said?: string; /** What its words list. */ readonly rows?: readonly Listed[]; /** A foe's, whose edge catches the light, with a tick: its name (answers.ts `foeTouched`). Absent while a card is held, which has its own look. */ readonly answers?: string | undefined }) {
  // A foe's figure opens its page in the wiki (things.tsx `foePage`).
  const tip = useTip(props.words, { focusable: false, page: props.page ?? null });
  const arrived = useArrived(props.figure), { figure, answers } = props;
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on || answers === undefined) return;
    pointAt(figure);
    return () => pointAt(null);
  }, [on, answers === undefined, figure]);
  if (!arrived) return null;
  const pointer = {
    onPointerEnter: (e: PointerEvent<HTMLElement>) => (tip.onPointerEnter(e), setOn(e.pointerType === "mouse")),
    onPointerLeave: (e: PointerEvent<HTMLElement>) => (tip.onPointerLeave(e), setOn(false)),
  };
  // `quiet`: its words are read in a column that holds it (a phone's rim), so it takes no press of its own.
  return <span {...tip} {...pointer} {...listsAttrs(props.rows ?? [])} data-touched={answers} data-figure-tip={props.figure} role="img" aria-label={props.said ?? props.words.title} aria-hidden={props.quiet === true || undefined} style={{ ...at(props.r), zIndex: 1, ...(props.quiet === true ? { pointerEvents: "none" } : {}) }} />;
}

/**
 * The hole behind Wren (2026-12-23, as asked: "pointing at it says in one line what will come, when and how much"), at the
 * left of the stage from a fight's first turn, up to where she stands. On a phone it is tapped, over her column's own words.
 */
function HoleTip(props: { readonly stage: Rect; readonly hero: { readonly feet: { readonly x: number; readonly y: number }; readonly height: number }; readonly says: string }) {
  const { stage, hero, says } = props, hole = holeAt(stage, { x: hero.feet.x - stage.x, y: hero.feet.y - stage.y, height: hero.height });
  const x = stage.x + Math.max(0, hole.x), y = stage.y + hole.y, w = figureBox(hero, figureAspect("hero")).x - x, h = Math.min(hole.h, stage.h - hole.y);
  const tip = useTip({ title: "The hole behind you", line: says }, { focusable: false });
  return <span {...tip} data-hole="" role="img" aria-label={`The hole behind you. ${says}`} style={{ ...at({ x, y, w, h }), zIndex: 1 }} />;
}

/** A plate's box right of the Guard shield in it (the shell's Plate: its padding, the shield and its gap). */
const pastShield = (r: Rect, guard: number, u: number): Rect => ((x) => ({ ...r, x: r.x + x, w: r.w - x }))(guard > 0 ? 37 * u : 0);

/**
 * A desk's foe's plate, pointed at: his health in words, then what his figure's hover says, his row of moves too (LN158; ask
 * T7-plate-tip: who pointed at the plate never read the order). It lies over the shell's plate, whose own words are plain
 * text, right of his Guard, which says its own.
 */
function PlateTip(props: { readonly figure: FigureId; readonly r: Rect; readonly words: TipWords; readonly page: string | null }) {
  const tip = useTip(props.words, { focusable: false, page: props.page });
  return <span {...tip} data-plate-tip={props.figure} aria-hidden="true" style={{ ...at(props.r), zIndex: "var(--z-live)" }} />;
}

/** A figure's box on the stage: its height up from its feet, as wide as its picture stands; or its body as it lies. */
const figureBox = (f: Pick<Placed, "feet" | "height" | "lies">, aspect: number): Rect => {
  const { over, under, wide } = f.lies ?? { over: 1, under: 0, wide: aspect }, w = f.height * wide;
  return { x: f.feet.x - w / 2, y: f.feet.y - over * f.height, w, h: (over + under) * f.height };
};

/** "a Starving Wolf", "an Eel", "one of the King's Folk" (noise/index.ts `oneOf`; ask T4-pack-names). */
const an = (name: string): string => oneOf(name);
/** A title opens on a capital: "A Starving Wolf is coming", "One of the King's Folk is coming". */
const upperFirst = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * When a figure waiting past the light comes in, in words: a wave's foe at the end of the foes' turn, or once every foe
 * in the room has fallen; one the noise woke before, as it steps in. A course that ends the fight keeps them all out (T7 r3
 * fixer, 2026-12-09, looker-rules 2: on a winning row the told chip still said it comes in). `clears`: the course as
 * laid fells every foe standing, and the fight goes on.
 */
// 2026-12-22 (Brace the Door): `held`, the Work as laid puts a told arrival off a turn.
// `ahead`: the boss that what this fight leaves behind it waits with (2026-12-22, noise/waits.ts); `joins`: what it makes of one who waits there already.
function waitingWords(t: Waiting, won: boolean, clears = false, came: Came | null = null, held = false, ahead: string | null = null, joins: Heavier | null = null): string {
  const w = calledOf(t.enemy), { he, him, He } = w;
  const steps = t.bone === undefined ? "steps in front of the boss" : "steps in behind the boss", hits = t.bone === undefined ? "" : ` ${He} hits the front foe instead of you, for ${t.bone}.`;
  if (won && t.from === "noise" && came !== null) return `This Work takes the boss down to ${t.low?.hp ?? 0} health or less, so ${he} steps in front of the boss then, and the fight ends as the boss falls.`;
  if (won && t.from === "noise" && ahead !== null) return `Your cards as laid end the fight first, so ${he} goes on ahead${aheadWords(ahead, joins, `, with ${t.hp} health${t.rise > 0 ? `, each hit ${t.rise} harder` : ""}`)}`;
  if (won) return `Your cards as laid end the fight, so ${he} never comes in.`;
  if (t.second !== undefined) return `${t.hp} health.${t.second.opens === null ? "" : ` ${He} opens with ${t.second.opens}.`}`;
  if (t.from === "wave") return WAVE_COMES.wave(w, t.hp);
  // A wave that waits for the cleared room (T7 r5 fixer, 2026-12-09, looker-rules 3, looker-first-timer F2), and what
  // the rest of the Work does to it once in (A4 carry, 2026-12-19; ADDENDUM 10 item 4).
  if (t.from === "cleared") {
    if (!clears) return WAVE_COMES.cleared(w, t.hp, t.within);
    const then = `This Work fells every foe in the room, so ${he} comes in then, with ${t.hp} health`;
    if (came === null || came.struck === 0) return `${then}.`;
    const leaves = leavesLine(came, w, false);
    if (leaves !== null) return came.flees === true ? leaves : `${then}. ${leaves}`;
    return came.down ? `${then}, and the rest of the Work fells ${him} too.` : `${then}, and the rest of the Work hits ${him} for ${came.struck}: ${came.hp} health left.`;
  }
  // The Work as laid brings the boss down to his notch (2026-12-23, as asked: "in the forecast he steps in where he will").
  if (came !== null) {
    const then = `This Work takes the boss down to ${t.low?.hp ?? 0} health or less, so ${he} ${steps} then, with ${t.hp} health`;
    return came.struck === 0 ? `${then}. ${He} does not act this turn.${hits}` : came.down ? `${then}, and the rest of the Work fells ${him} too.` : `${then}, and the rest of the Work hits ${him} for ${came.struck}: ${came.hp} health left.`;
  }
  return `${held ? "Held back a turn," : `${He} has waited here for you, and`} ${he} ${t.waited === "boss" ? steps : "comes in"} ${t.turns <= 1 ? "next turn" : `in ${t.turns} turns`}${t.low === undefined ? "" : `, or as soon as the boss is down to ${t.low.hp} health`}, with ${t.hp} health${t.rise > 0 ? `, each hit ${t.rise} harder` : ""}.${hits}`;
}

/** A chip on the stage with Names on: its name on a plate in the tooltip's inks, read on any ground the stage has. */
const NAMED_ON_STAGE: CSSProperties = { background: "var(--tip)", color: "var(--on-tip)", borderRadius: 6, padding: "0 2px 2px" };

/** When one who waits comes in, as his chip says it before his health; null where the turns stand over it. */
const whenOf = (t: Waiting): string | null => (t.second !== undefined ? `turn ${t.second.turn}` : t.from === "cleared" ? "then" : null);
/** Whether the turns until he comes stand over his health: one whose sign says his turn needs no count, nor does one the fallen bring. */
const counted = (t: Waiting): boolean => t.from !== "cleared" && t.second === undefined;
const turnsIn = (n: number): string => (n <= 1 ? "1 turn" : `${n} turns`);
/**
 * Whether the health of one who waits stands over him. As asked, 2026-12-24, after a stranger who counted "THEN 20" and "1 turn, 16"
 * among eight signs of a first turn: what comes later is quiet, and "THEN 20" stood "beside a figure that already stands there dark".
 * So he has his count of turns over him, or nothing where he waits for a cleared room, and his health and the rest are in his
 * words; until this Work brings him in. One who joins on Hard keeps what was asked of him, and with Names on a figure has its name.
 */
const healthOver = (t: Waiting, came: Came | null, names: boolean): boolean => t.second !== undefined || came !== null || names;
/** How large a phone writes when one who waits comes in, before his health and over it, in px (sign-px.ts). */
const WHEN_PX = 0.85 * 18 * 0.8, TURNS_PX = 13;
/** About how wide a phone draws what stands over one who waits: his name, his chip where it stands, or the turns over it. `sign`: its numbers as large as the player has them. */
const overWidth = (t: Waiting, health: boolean, sign: (px: number) => number): number => Math.max(t.second === undefined ? 0 : 8 + 6.2 * t.name.length, health ? 30 + 8.5 * digitsOf(t.hp) + 6 * (sign(WHEN_PX) / WHEN_PX) * (whenOf(t)?.length ?? 0) : 0, counted(t) ? 12 + 7.5 * (sign(TURNS_PX) / TURNS_PX) * turnsIn(t.turns).length : 0);

/**
 * A figure waiting past the light, and over its head when it comes (`healthOver`). It waits for its figure. Beside its
 * health, where the Work as laid brings it in and strikes it, what the Work leaves of it, short of the rim's right edge.
 * Regression (a player's notes on a Hard run, 2026-12-22): the forecast stood at its feet, where another figure stood in
 * front of it, so a wolf of 103 read "→ 124".
 */
function Told(props: { readonly t: Waiting; readonly p: { readonly x: number; readonly y: number }; readonly right: number; readonly line: string; readonly came: Came | null; readonly quiet: boolean; readonly held: boolean; /** On a phone, where many wait: all of it stands on one line (`PhoneFightParts.toldSlim`). */ readonly slim: boolean }) {
  const { t, came, slim } = props, sign = useSignPx();
  const arrived = useArrived(t.id);
  const names = useSnap().shell.settings.labels, phone = useForm() === "phone";
  // His turns stand before his health where he has one line, or a name under it on a phone.
  const health = healthOver(t, came, names), first = health && (slim || (phone && names)), turns = counted(t) ? turnsIn(Math.max(1, t.turns)) : null, when = whenOf(t) ?? (first ? turns : null), words = toldWords(t, props.line);
  // On a phone its name lies close under it, so that two who wait stand clear of each other with Names on.
  const named: CSSProperties = phone ? { ...NAMED_ON_STAGE, minHeight: 0, lineHeight: 1.1 } : NAMED_ON_STAGE;
  const back = props.held && <Chip glyph="waits" lead={<span aria-hidden="true">+</span>} n={1} tip={words} u={0.7} {...(names && !slim ? { style: named } : {})} />;
  return (
    <div data-waiting={t.id} aria-hidden={props.quiet || undefined} {...(slim ? { [QUIET_NAMES]: "" } : {})} style={{ position: "absolute", left: props.p.x, top: props.p.y, display: "flex", alignItems: "flex-end", gap: 3, transform: `translate(min(-50%, calc(${props.right - props.p.x}px - 100%)), -100%)`, zIndex: "var(--z-live)", ...arrivedStyle(arrived), ...(props.quiet ? { pointerEvents: "none" } : {}) }}>
      {/* A wave comes once the foes standing have fallen, and the noise's in its own time: one word tells the two apart. */}
      {slim && back}
      <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
        {t.second !== undefined && !first && <span data-second={t.id} aria-hidden="true" className="small" style={{ ...NAMED_ON_STAGE, padding: "0 4px", whiteSpace: "nowrap" }}>{t.name}</span>}
        {/* As asked (2026-12-23): the time first, then the heart with his health, "turn 2 ♥80". */}
        {health && <Chip glyph="health" {...(when === null ? {} : { before: <span style={{ fontSize: phone ? sign(WHEN_PX) : READ, marginRight: 2, whiteSpace: "nowrap" }}>{when}</span> })} n={t.hp} field={valueField.hp(t.id)} tip={words} u={0.8} {...(names && !slim ? { style: named } : {})} />}
        {!slim && ((turns !== null && !first) || props.held) && (
          // Over the health and not beside it: the rim is the screen's edge on a phone, and cut the number off (2026-12-22).
          // 2026-12-23, as asked: the one on its way has "the count of turns", since the one asleep in the rock may have the same health. One whose
          // sign says its turn needs none, and the count lay over the sign of who waits beside him. It takes its own width of the row, so that
          // where it is the wider of the two it stands clear of the corner's stones too.
          <span {...(props.held ? { "data-held-back": t.id } : {})} style={{ order: -1, marginBottom: 2, display: "flex", gap: 2, whiteSpace: "nowrap" }}>
            {turns !== null && !first && <TurnsTag turns={Math.max(1, t.turns)} words={words} />}
            {back}
          </span>
        )}
      </span>
      {/* As a foe standing shows it (ADDENDUM 10 item 4). */}
      {came !== null && came.struck > 0 && <AfterTag figure={t.id} who={calledOf(t.enemy)} after={{ hp: came.hp, block: came.block, down: came.down, ...(came.flees === undefined ? {} : { flees: came.flees }), ...(came.drops === undefined ? {} : { drops: came.drops }), lost: false, hit: null, back: [] }} won={false} justIn />}
    </div>
  );
}

/** The turns until one on his way comes in, over his chip, and pointed at it says what the chip says (as asked, 2026-12-23). */
function TurnsTag(props: { readonly turns: number; readonly words: TipWords }) {
  const tip = useTip(props.words), phone = useForm() === "phone", sign = useSignPx();
  return (
    <span {...tip} data-turns={props.turns} role="img" aria-label={`${props.words.title}. ${props.words.line}`} className="display" style={{ padding: "1px 5px", fontSize: phone ? sign(TURNS_PX) : READ, lineHeight: 1.15, ...enamel("iron") }}>
      {turnsIn(props.turns)}
    </span>
  );
}

/** He who waits with the boss, at his notch on the boss's bar. */
const waitsHere = (t: Waiting): { readonly title: string; readonly line: string } => ({ title: `${upperFirst(an(t.name))} waits with the boss`, line: waitingWords(t, false) });

/** A waiting figure's chip's words: what is coming, and when. */
const toldWords = (t: Waiting, line: string): TipWords => ({ title: t.second === undefined ? `${upperFirst(an(t.name))} is coming` : t.name, line });

/** The rim's column's title on a phone, whose tap lists each figure waiting past the light and what the noise wakes. */
const RIM_TITLE = "Past the light";

/**
 * The rim of the light (2.10): over each figure waiting past it, what it is and its health; at the rim's top, what the
 * noise of the row as laid would wake.
 */
function Rim(props: { readonly l: FightLayout; readonly m: Model; readonly noise: NoiseView | null; readonly after: Outcome | null }) {
  const { l, noise } = props;
  const waiting = waitingOf(props.m);
  const page = pageObs(props.m);
  const won = props.after?.won === true;
  const clears = clearsRoom(props.after);
  const enc = encounterOf(page?.inner ?? null);
  const cameIn = page === null || enc === null ? new Map<FigureId, Came>() : wavesCameIn(page.inner, enc, props.after);
  // With Names on, the chip's name stands on a plate of its own: at the rim's top it lay half on the Fell's pale sky band
  // and half on the heather, white, and could be read on neither (T7 r5 fixer, 2026-12-09, looker-first-timer F6).
  const names = useSnap().shell.settings.labels, sign = useSignPx();
  // On a phone the rim is one column: a tap there lists each figure waiting and what the noise wakes, and the figures
  // and chips in it take no press of their own (verify-r1: a waiting wolf's figure was a tap target 52 by 39).
  const phone = isPhone(l);
  const told = waiting.flatMap((t, k) => {
    const f = l.told[k];
    if (f === undefined) return [];
    const came = cameIn.get(t.id) ?? null;
    // The arrivals told come last, in the noise's own order; one the Work as laid puts off comes a turn later in its view.
    const mine = t.from === "noise" ? k - waiting.filter((x) => x.from !== "noise").length : -1;
    const then = mine < 0 || won ? undefined : props.after?.noise?.told[mine];
    const held = then !== undefined && then.turns > t.turns;
    const line = waitingWords(held ? { ...t, turns: then.turns } : t, won, clears, came, held, noise?.ahead ?? null, noise?.joins[mine] ?? null);
    const moves = page === null || t.second !== undefined ? null : movesRow(page.inner, t.enemy as EnemyId, movesOfKind(page.inner, t.enemy));
    return [{ t, f, came, line, held, moves }];
  });
  const rows: Listed[] = !phone ? [] : told.map((x): Listed => ({ glyph: "health", title: toldWords(x.t, x.line).title, n: x.t.hp, line: x.line, under: withMoves({ title: "", line: "" }, x.moves).extra }));
  // As asked (2026-12-23): the column is as wide as what stands in it. "then 20" lay left of it, where a finger found nothing.
  // On a phone that column ends at the corner's stones, and what stands over him with it.
  const column = isPhone(l) ? columnOf(l, "rim" as FigureId, l.rim) : l.rim, end = column.x + column.w - (phone ? 2 : 0);
  const left = Math.floor(Math.min(column.x, ...told.map(({ t, f, came }) => ((w) => Math.min(f.intent.x - w / 2, end - w))(overWidth(t, healthOver(t, came, names), sign)))));
  const rim: Rect = { ...column, x: left, w: column.x + column.w - left };
  return (
    <>
      {rows.length > 0 && isPhone(l) && <PhoneColumn figure={"rim" as FigureId} r={rim} words={{ title: RIM_TITLE, line: "" }} rows={rows} rim />}
      {told.map(({ t, f, came, line, held, moves }) => {
        const r = figureBox(f, figureAspect(look.figureArt(t.enemy)));
        // Its figure has a hover too, as every figure does (T7 r2 fixer, 2026-12-09, looker-rules 8).
        return (
          <span key={t.id}>
            <FigureTip figure={t.id} r={r} words={withMoves({ title: t.name, line }, moves)} said={`${t.name}. ${line}`} quiet={phone} />
            <Told t={t} p={f.intent} right={end} line={line} came={came} quiet={phone} held={held} slim={isPhone(l) && l.phone.toldSlim} />
          </span>
        );
      })}
    </>
  );
}

/** How long a fight's opening stands over its stage, coming and going, in ms: an act's or a boss's, and a fight's name alone, which every fight opens with. */
const OPENING_MS = { told: 3200, name: 2000 } as const;
/** The King's name (2026-12-23, as asked: "It opens, he stands in it, his name, then his words"): from when he comes, ms at Normal, as his staff comes down on the sill, until he is in his place. */
/** Who steps in for a notch of his bar. */
const HIS_MAN = "delve_hallminer" as EnemyId;
const HIS_NAME = { after: COMES.stands, stands: COMES.home - COMES.stands } as const;

/** How long the stage's line stands over the field at most, in ms: a line of up to 12 words, read once (ADDENDUM 10 item 6a). */
const STAGE_LINE_MS = 6000;

/** The room an opening keeps from what it must not cover, and its padding. */
const OPENING_GAP = 8;
const OPENING_PAD = { x: 24, y: 8 } as const;
/** The size of the line over the title ("Act two"), and the gap under it. */
const OPENING_OVER = { px: 16, gap: 4 } as const;
/** The title's size at most and at least. */
const OPENING_PX = { most: 40, least: 18 } as const;
/** A title's width as a share of its size, a little generous, so that it never runs wider than this. */
const titleEms = (s: string): number => 1.05 * capsEms(s);

/**
 * The room a fight's opening stands in: across the stage under every foe's intent and over every plate, from the page's
 * left edge to the rim of the light. Only figures stand there, never a number or a control (T7 r4 fixer, 2026-12-09,
 * looker-screen 1, looker-rules 6, looker-first-timer F6: centred near the stage's top, the card lay over the front foe's
 * intent, the first turn's one reading, for its 3.2 s).
 */
function openingRoom(l: FightLayout): Rect {
  const top = Math.max(l.stage.y, ...l.figures.slice(1).map((f) => f.intent.y)) + OPENING_GAP;
  const bottom = Math.min(...l.figures.map((f) => f.plate.y)) - OPENING_GAP;
  const left = EDGE;
  const right = l.rim.x - OPENING_GAP;
  return { x: left, y: top, w: right - left, h: bottom - top };
}

/** The height a stage's line may take at the foot of the opening's room: its speaker and three lines of a caption, its longest in a gap between figures. */
const LINE_H = 120;

/**
 * Whether the opening and a stage's line both have their place in the room: the opening at its top, the line at its foot.
 * Regression (the owner's fresh player at 1728 by 934, 2026-12-22): with the opening in the room's middle, the first
 * fight's line lay over its title.
 */
const openingShares = (l: FightLayout, o: Pick<Opening, "over" | "title">): boolean => openingRoom(l).h >= openingBox(l, o).h + OPENING_GAP + LINE_H;

/** The opening's box in so much room, its title in these lines, and the size they are set at: the largest that fits, up to 40. */
function openingIn(room: { readonly w: number; readonly h: number }, o: Pick<Opening, "over" | "title">, lines: readonly string[] = [o.title]): { readonly w: number; readonly h: number; readonly px: number; readonly lines: readonly string[] } {
  const over = o.over === null ? 0 : OPENING_OVER.px + OPENING_OVER.gap;
  const long = Math.max(...lines.map(titleEms)), above = o.over === null ? 0 : titleEms(o.over) * OPENING_OVER.px;
  const byW = (room.w - 2 * OPENING_PAD.x) / Math.max(long, above / OPENING_PX.most);
  const byH = (room.h - 2 * OPENING_PAD.y - over) / lines.length;
  const px = Math.max(OPENING_PX.least, Math.floor(Math.min(OPENING_PX.most, byW, byH)));
  const w = Math.ceil(Math.max(long * px, above) + 2 * OPENING_PAD.x);
  return { w, h: Math.ceil(lines.length * px + over + 2 * OPENING_PAD.y), px, lines };
}
/** A title in two lines, the longer of them as short as it can be. */
function inTwo(title: string): readonly string[] {
  const words = title.split(" "), at = (n: number): readonly string[] => [words.slice(0, n).join(" "), words.slice(n).join(" ")], long = (s: readonly string[]): number => Math.max(...s.map((x) => x.length));
  return words.slice(1).map((_, i) => at(i + 1)).sort((a, b) => long(a) - long(b))[0] ?? [title];
}

/** The opening's box in its room: centred, or at the room's top where a line stands at its foot (`line`, `openingShares`). */
function openingBox(l: FightLayout, o: Pick<Opening, "over" | "title">, line = false): Rect & { readonly px: number; readonly lines: readonly string[] } {
  const room = openingRoom(l), b = openingIn(room, o);
  return { ...b, x: Math.round(room.x + (room.w - b.w) / 2), y: Math.round(line ? room.y : room.y + (room.h - b.h) / 2) };
}

/** How tall a row of marks over a foe's head stands at most, their names on. */
const HEAD_H = 46;
/** And how far to each side of the middle of his head. */
const HEAD_W = 80;
/** A title in the sky is no smaller than this: a sky too low for it leaves it to the room under the marks. */
const SKY_PX = 28;

/**
 * The opening's box in the sky: over every foe's marks, or where a foe stands too tall for that, between him and Wren
 * (`figures`: she, and each foe, as wide as they stand); null where neither holds it. 2026-12-23: every fight opens with its
 * name since that day, and in the room under the marks it lay across who comes, for the three seconds they come in.
 */
function openingSky(l: FightLayout, o: Pick<Opening, "over" | "title">, figures: readonly Rect[]): (Rect & { readonly px: number; readonly lines: readonly string[] }) | null {
  const y = l.stage.y + OPENING_GAP, foes = l.figures.slice(1), h = Math.min(...foes.map((f) => f.intent.y)) - HEAD_H - y;
  const b = openingBox(l, o);
  if (b.px < SKY_PX) return null;
  if (b.h <= h) return { ...b, y: Math.round(y + (h - b.h) / 2) };
  const room = openingRoom(l), tall = { x: room.x, y, w: room.w, h: room.y + room.h - y };
  const gap = widestGap(tall, [...figures, ...foes.map((f) => ({ x: f.intent.x - HEAD_W, y: f.intent.y - HEAD_H, w: 2 * HEAD_W, h: HEAD_H }))]);
  // In one line or two, as the gap holds it the larger (2026-12-23): too wide for it in one, "The King's Stair" lay across the face of the first who comes there.
  const [whole, two] = [[o.title], inTwo(o.title)].map((lines) => openingIn({ w: gap.w - 2 * OPENING_GAP, h: tall.h }, o, lines)), beside = two!.px > whole!.px ? two! : whole!;
  return beside.px < SKY_PX ? null : { ...beside, x: Math.round(gap.x + (gap.w - beside.w) / 2), y: Math.round(y + OPENING_GAP + HEAD_H / 2) };
}

/**
 * A fight's opening over its stage, as the fight comes in: a new act's number and place, a boss's name, or the fight's. It
 * takes no press, stands where no intent, plate or control is (`openingSky`, else `openingRoom`), and goes by itself (T7 r3
 * fixer, 2026-12-09, looker-rules 4, looker-first-timer F10). It is the slab the map's place stands on, let down and drawn up.
 */
function OpeningCard(props: { readonly opening: Opening; readonly l: FightLayout; readonly line: boolean; readonly sky: ReturnType<typeof openingSky>; /** A phone's free places, the title's first (phone/ground.ts); none on a desk. */ readonly free: readonly Rect[]; /** Who it names, where it waits until that one stands there (foe-looks.ts `HEAVES_UP`). */ readonly names?: FigureId | undefined; /** The King's own, on his way: under him where he stands in his gate, which it covered. */ readonly his?: Rect | undefined; readonly onGone?: (() => void) | undefined }) {
  const [gone, setGone] = useState(false);
  const pace = usePace();
  const stands = useArrived(props.names ?? HERO) || props.names === undefined;
  const motion = levelOf(useSnap().shell.settings.motion);
  const ref = useRef<HTMLDivElement>(null);
  const onGone = useRef(props.onGone);
  onGone.current = props.onGone;
  useEffect(() => {
    if (!stands) return;
    const his = props.his !== undefined && pace > 0;
    const node = ref.current, ms = his ? HIS_NAME.stands * pace : props.opening.over === null ? OPENING_MS.name : OPENING_MS.told, moves = (220 * (his ? pace : 1)) / ms;
    const up = { opacity: 0, transform: "translateY(-18px)" }, down = { opacity: 1, transform: "none" };
    const over = () => {
      setGone(true);
      onGone.current?.();
    };
    if (motion !== "off" && node !== null && typeof node.animate === "function") {
      const a = node.animate([{ ...up, easing: "cubic-bezier(.2, .8, .3, 1)" }, { ...down, offset: moves }, { ...down, offset: 1 - moves, easing: "ease-in" }, up], { duration: ms, delay: his ? HIS_NAME.after * pace : 0, fill: "both" });
      a.onfinish = over;
      return () => a.cancel();
    }
    const t = setTimeout(over, ms);
    return () => clearTimeout(t);
  }, [stands]);
  // Where it was let down it stays, whatever comes to stand under it meanwhile.
  const { on, b } = useMemo((): { readonly on: ReturnType<typeof openingOn>; readonly b: Rect & { readonly px: number; readonly lines?: readonly string[] } } => {
    const on = props.free.flatMap((r) => openingOn(r, props.opening) ?? [])[0] ?? null;
    const { his } = props;
    if (on === null && his !== undefined) {
      const b = openingBox(props.l, props.opening);
      return { on, b: { ...b, x: Math.round(his.x + (his.w - b.w) / 2), y: his.y + his.h - b.h } };
    }
    return { on, b: on ?? props.sky ?? openingBox(props.l, props.opening, props.line) };
  }, [props.l.stage.w, props.l.stage.h]);
  if (gone) return null;
  const over = on === null ? OPENING_OVER.px : ON_GROUND.over;
  const lead = on === null ? 1 : ON_GROUND.lead;
  return (
    <div ref={ref} data-opening={props.opening.n} className="col display" style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: "border-box", alignItems: "center", justifyContent: "center", gap: OPENING_OVER.gap, padding: on === null ? `${OPENING_PAD.y}px 0` : `${ON_GROUND.pad.y}px ${ON_GROUND.pad.x}px`, textAlign: "center", ...BOARD, pointerEvents: "none", zIndex: "var(--z-live)", whiteSpace: on === null ? "nowrap" : "normal", ...(stands ? {} : { visibility: "hidden" }) }}>
      {props.opening.over !== null && <span style={{ fontSize: over, lineHeight: lead }}>{props.opening.over}</span>}
      <span style={{ fontSize: b.px, lineHeight: lead, ...((b.lines?.length ?? 1) > 1 ? { whiteSpace: "pre" } : {}) }}>{b.lines?.join("\n") ?? props.opening.title}</span>
    </div>
  );
}

/** The least width a stage's line is given between figures; where no gap is as wide, it takes the opening's whole room. */
const LINE_LEAST = 200;

/**
 * The room a stage's line stands in: the opening's room (`openingRoom`), narrowed to the widest stretch of it that no
 * figure stands across, so the line never stands over a figure (G2 r1 p1, looker-screen 4: at the room's foot the
 * Mason's and the King's lines stood across their own lower legs at every size). Where no stretch is `LINE_LEAST` wide,
 * the whole room.
 */
function lineRoom(l: FightLayout, figures: readonly Rect[]): Rect {
  const room = openingRoom(l), gap = widestGap(room, figures);
  const pad = OPENING_GAP;
  return gap.w - 2 * pad >= LINE_LEAST ? { x: gap.x + pad, y: room.y, w: gap.w - 2 * pad, h: room.h } : room;
}

/** The widest stretch across `room` that nothing of `figures` stands in. */
function widestGap(room: Rect, figures: readonly Rect[]): { readonly x: number; readonly w: number } {
  const stand = figures.filter((f) => f.y < room.y + room.h && f.y + f.h > room.y).map((f) => [Math.max(room.x, f.x), Math.min(room.x + room.w, f.x + f.w)] as const).filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
  let best = { x: room.x, w: 0 };
  let from = room.x;
  for (const [a, b] of [...stand, [room.x + room.w, room.x + room.w] as const]) {
    if (a - from > best.w) best = { x: from, w: a - from };
    from = Math.max(from, b);
  }
  return best;
}

/**
 * The line the fight's stage holds (core `StageView.line`): a boss's opening, said as its fight opens and held until the
 * player's next action (A1 r2, 2026-12-12, LN162; LN46: "the boss's day goes straight to its fight with its own
 * opening"). It is drawn as a caption at the foot of the room the opening stands in, clear of every intent, plate and
 * control; null when the stage holds none. `by` is who says it, null for narration (core `Line.narrated`: a pool piece's
 * line, G2 verifier finding 1; LN227).
 */
function stageLineOf(o: DelveObs): { readonly by: string | null; readonly text: string } | null {
  const e = o.inner.screen;
  const line = e.view === "encounter" ? e.stage.line : null;
  return line === null ? null : { by: line.narrated === true ? null : line.name, text: line.says };
}

/**
 * The stage's line: who says it on a tab over the caption, and the caption the line alone; narration has no tab, as a
 * cutscene draws a narrated line (slice.tsx `pictureOf`). A line holds 12 words at most (core content.ts `Line`, lint
 * 20), and the caption's count is the line's: with the speaker's name inside it, the King's opening ("Every night I'll
 * come up, until there's nothing left on my roof.", 12 words) read 14 and failed screen.dress at every size (the G2
 * gate; the G2 fight unit, 2026-12-12). The name is the page's own words, counted at rest.
 */
function StageLine(props: { readonly line: { readonly by: string | null; readonly text: string }; readonly l: FightLayout; readonly figures: readonly Rect[]; /** A phone's free places, the line's first (phone/ground.ts); none on a desk. */ readonly free: readonly Rect[] }) {
  // A4 carry (2026-12-19; ADDENDUM 10 item 6a): it stood over the field for the whole first turn. It goes after a few
  // seconds, or at the player's first action (the slice's `linePassed`), whichever comes first.
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setGone(true), STAGE_LINE_MS);
    return () => clearTimeout(t);
  }, []);
  // Where neither holds it whole it takes the first: it stands out over a block's edge there, and over no foe.
  const on = props.free.find((r) => lineOn(r, props.line)) ?? props.free[0];
  const room = on ?? lineRoom(props.l, props.figures);
  if (gone) return null;
  return (
    <div data-stage-line="" style={{ position: "absolute", left: room.x, top: room.y, width: room.w, height: room.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {props.line.by !== null && (
        <span data-stage-by="" className="display" style={{ padding: "2px 12px", borderRadius: "var(--radius) var(--radius) 0 0", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", fontSize: "var(--fs-sm)", lineHeight: 1.3 }}>
          {props.line.by}
        </span>
      )}
      <Captions lines={[{ by: null, text: props.line.text }]} style={{ maxWidth: "100%" }} />
    </div>
  );
}

/**
 * A foe's parts on the page (its hover, intent, plate, marks and Guard), held together. They stand where its figure
 * stands: the shell's stage waits for a figure on its way, so the page keeps no glide of its own (LN39 (2); T7 r9 fight
 * unit, 2026-12-11). While the ring turns the stage carries them (skin/theatre.tsx `carry`): one that passes another goes
 * under it by its own plate's height.
 */
function FoeParts(props: { readonly figure: FigureId; readonly plate: Rect; readonly children: ReactNode }) {
  return (
    <div data-parts-of={props.figure} style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, "--foe-tall": `${props.plate.h}px` } as CSSProperties}>
      {props.children}
    </div>
  );
}

/**
 * What a hand card's width, its only cost (the first glyphs of its face), says a lay takes (page.ts `Says`): that many of
 * the course's blocks no laid card lies on, on each of its lays (LN114, page.says-true). None while no lay of it is open.
 */
export function costSays(o: DelveObs, uid: number): Says | null {
  const width = o.turn?.widths[uid];
  const lays = o.legal.flatMap((l) => (l.action.t === "lay" && l.action.card === uid ? [l.key] : []));
  return width === undefined || lays.length === 0 ? null : { what: "costs", of: VALUE.free, n: width, on: lays };
}

/**
 * A press on a hand card: it picks the card up for a block's press, or lets go of it if it is held; a card no block takes
 * is not picked up, and the course's words say why (T7 r2 fixer, 2026-12-09, looker-first-timer F7).
 */
function pressCard(turn: CourseTurn | null, aim: number | null, uid: number): { readonly msg: { readonly t: "drop" } | { readonly t: "aim"; readonly card: number } } | { readonly why: string } {
  if (aim === uid) return { msg: { t: "drop" } };
  const why = laysNowhere(turn, uid);
  return why === null ? { msg: { t: "aim", card: uid } } : { why };
}

/**
 * The shown line under the course when a block refuses a card: the course's own words. `point`: where a card let go away
 * from every block was let go, in design px, where its line stands instead (ADDENDUM-12 part 4, 2026-12-19).
 */
type Refusal = { readonly why: string; readonly at: number; readonly n: number; readonly point?: { readonly x: number; readonly y: number } };

const REFUSAL_MS = 2600;
const REFUSAL_W = 300;

/**
 * What says a refusal: the line by the block, and the tooltip then open shut, so the two do not stack. T7 r11 fixer
 * (2026-12-11, looker-first-timer F6): at 1024 by 768, the Lampstone dropped on a block the Drystone Wall held, the
 * block's tooltip, opened as the card was dragged over it and saying the same, stood over the line and left "...ock 1"
 * of it.
 */
function refuser(set: (f: (r: Refusal | null) => Refusal) => void): (why: string, block: number, point?: { readonly x: number; readonly y: number }) => void {
  return (why, block, point) => {
    tips.clear();
    // A whole sentence, whatever words came (ask A1-refusal-stop): the course's are made whole where a turn reads them.
    set((r) => ({ why: wholeSentence(why), at: block, n: (r?.n ?? 0) + 1, ...(point === undefined ? {} : { point }) }));
  };
}

/** How far over the point a card was let go its line stands, in design px: clear of the card flying back from there. */
const AWAY_LIFT = 44;
/** How tall they stand at the most: two lines. */
const REFUSAL_H = 52;

/**
 * Where a refusal's words stand: over the forecast's row, centred on the block, kept inside the page; a card let go away
 * from every block, over the point it was let go at, kept inside the page and before the corner's stones. For one that no
 * block takes, pressed in the hand, they stand over the forecast's row too. Regression (2026-12-24): "Cairn does not stand
 * yet." lay over the cards beside the one pressed, which could be laid.
 */
function refusalBox(l: Pick<FightLayout, "course" | "size" | "hand">, r: Refusal): { readonly left: number; readonly top: number; readonly width: number } {
  const mid = r.point?.x ?? l.course.x + r.at * (l.course.block + l.course.gap) + l.course.block / 2;
  const by = r.point === undefined ? Infinity : r.point.y - AWAY_LIFT, top = by + REFUSAL_H > l.hand.y ? l.course.y - 4 : Math.max(8, by);
  return { left: Math.max(16, Math.min(mid - REFUSAL_W / 2, l.size.w - STONE.desk.w - 8 - REFUSAL_W)), top, width: REFUSAL_W };
}

/**
 * ADDENDUM-12 part 4 (2026-12-19; ADDENDUM-11's gap): what a hand card let go away from every block says, where it was
 * let go: the course's own words where it can be laid on no block this turn, else where it goes. Regression: it flew back
 * to the hand with no word.
 */
const AWAY_LINE = "Lay it on a block.";
const awayWords = (turn: CourseTurn | null, uid: number): string => laysNowhere(turn, uid) ?? AWAY_LINE;

/**
 * Watches the page's drag for a hand card let go away from every block and outside the hand, which flies back there, and
 * calls `say` with the card and the point it was let go at. A drop a block refused (its `onDrop` said why) and a card let go
 * over the hand (`home`), where it has a place, say nothing here. `picked` is called as a card, any card, is picked up: the words of the one before go then, as on a phone
 * they lie over the hand (2026-12-24, seen at 667x331). Returns its unsubscribe.
 */
function watchAway(store: DragStore, home: (held: DragState) => boolean, say: (uid: number, point: { readonly x: number; readonly y: number }) => void, picked: () => void): () => void {
  let last: DragState | null = null, held = store.get() !== null;
  let seen = store.getBack()?.id ?? 0;
  return store.subscribe(() => {
    const s = store.get(), before = held;
    held = s !== null;
    if (s !== null) {
      if (!before) picked();
      last = s;
      return;
    }
    const back = store.getBack();
    if (back === null || back.id === seen) return;
    seen = back.id;
    const was = last;
    last = null;
    // One that went with the mouse says it itself where a click lets it go (carried.ts), and nothing where WORK or UNDO sent it home.
    if (was === null || was.over !== null || was.from !== ZONE.hand || was.carried === true || home(was)) return;
    const { x, y } = was.at ?? was;
    say(was.uid, { x, y });
  });
}

/**
 * `nearBlock` of the blocks as they stand on the page. The shell keeps places that go by the pointer, as the blocks do, from
 * what it asks about near ones. Regression (2026-12-24): since they do, a card let go beside a block was laid on none.
 */
export const besideBlocks = (_: readonly DropTarget[], p: { readonly x: number; readonly y: number }, hand: Rect | null): DropTarget | null => nearBlock(targetsOnPage(), p, hand);

/**
 * What a card dropped on the page does (table.tsx `letGo`): on a block that takes it, it is laid or moved there (`act`),
 * and a laid card off the course goes back to the hand; on a block that refuses it, the course's words say why (`say`);
 * a hand card anywhere else, nothing. `turn` is read at the drop, so a drop that lands after the
 * model it began on reads the newest turn.
 */
function dropper(turn: () => CourseTurn | null, act: (key: ActionKey) => void, say: (why: string, block: number) => void): (held: Held) => "taken" | "none" {
  return (held) => {
    const t = turn();
    const r = t === null ? null : letGo(t, held);
    if (r === null) return "none";
    if ("key" in r) {
      const off = sentOff(t!, held);
      act(r.key);
      if (off !== null) say(off.why, off.at);
      return "taken";
    }
    say(r.why, r.at);
    return "none";
  };
}

/**
 * The key letting go of the dragged card now would send, or null where it would send none. Read as the key alone, so the
 * page draws again when the card comes over another place, never for each move of the pointer.
 */
function useDropKey(m: Model, ground: RefObject<CarryGround | null>): ActionKey | null {
  const read = (): ActionKey | null => {
    const d = drags.get();
    const turn = m.obs?.turn ?? null;
    const r = d === null || turn === null ? null : goesTo(turn, d, ground.current);
    return r !== null && "key" in r ? r.key : null;
  };
  return useSyncExternalStore(drags.subscribe, read, read);
}

/** A hand card dragged is under the pointer, and one nothing took is on its way home: its place in the hand is kept, faint, until it lies there, so the card is seen in one place; one may be on its way as the next is taken up. A phone's tab writes its own opacity. */
export function LiftedFromHand() {
  const away = () => [drags.get(), drags.getBack()].flatMap((x) => (x === null ? [] : [`[data-zone="${ZONE.hand}"] [data-card-uid="${x.uid}"]`])).join(", ");
  const places = useSyncExternalStore(drags.subscribe, away, away);
  return places === "" ? null : <style>{`${places} { opacity: 0.3 !important; }`}</style>;
}

/**
 * The page with a held card laid where it is held (the owner, 2026-12-22): the row and the whole forecast as that lay,
 * move or lift would leave them (engine.tsx `whatIf`), on the page's own model, so every number on it is read as at any
 * other time. The page itself at no place, and while a Work plays.
 */
export function modelIf(m: Model, key: ActionKey | null): Model {
  if (key === null || m.obs === null || m.view === null || m.view.fired > 0) return m;
  const o = whatIf(m.obs, key);
  return o === null ? m : { ...m, shown: o, view: { ...m.view, row: o.row } };
}

/** The page by the hand as the player has laid it (engine.tsx `handLaid`); what a replay plays over stays as it was worked out before it. */
export function modelBy(m: Model, hand: readonly number[]): Model {
  if (m.obs === null) return m;
  const obs = handLaid(m.obs, hand), shown = m.shown === null ? null : m.shown === m.obs ? obs : asLaid(m.shown);
  return obs === m.obs && shown === m.shown ? m : { ...m, obs, shown };
}

/** How much nearer another place of the row has to be than the one a held card has, in px of the page, for the card to go there: a hand at rest never has two of them change back and forth. */
const STEADY = 12;

/** The least a held card is drawn at over a block: its name and its marks read; on a phone all its words (phone/small.tsx). */
const HELD_LEAST = { w: 84, h: 80 } as const;
const HELD_PHONE = { w: SMALL.held, h: HELD_LEAST.h } as const;

/**
 * How far over a finger a held card hangs while it is over a block on a phone: its foot stands clear of the plates, on
 * the figures, so what laying it there leaves her and does to the front foe is read before the finger lifts. The same
 * height over every block, so it does not hop as the finger slides along the row. Regression (the first act played by
 * finger at 844 by 390, 2026-12-23): hung at the finger it lay on her plate, on the number it was being held there for.
 */
function overPlates(l: Pick<FightLayout, "course" | "figures">, y: number): number {
  const plates = Math.min(l.course.y, ...l.figures.map((f) => f.plate.y));
  return Math.max(0, y - plates + 4);
}

/**
 * A laid card a finger lifts, as it is held: above the finger, which hides none of it and the row none of its cards, at a
 * size its face reads at, held at the same share of its width as it was taken (`letGo` reads its place from that). `x` is
 * the finger's.
 */
export function overFinger(card: Rect, x: number): Rect {
  const w = Math.max(card.w, HELD_PHONE.w);
  const h = Math.max(card.h, HELD_PHONE.h);
  return { x: x - ((x - card.x) / card.w) * w, y: card.y - h, w, h };
}

/**
 * The fight's page. No text on it is selected by a drag: a drag that began between two hand cards selected the page's
 * words, and Work and the piles stayed lit until the next click (T7 r1 p1 fixer, 2026-12-09, looker-first-timer F11).
 */
const FIGHT: CSSProperties = { position: "absolute", inset: 0, userSelect: "none", WebkitUserSelect: "none" };

/**
 * On a phone the sheet of a card held stands over the stage, the course and the hand left live under it: what it covers
 * is inert while it is open, so no finger and no key reaches it (delve-merge, 2026-12-20: the phone checks found the bar's
 * controls and the figures' columns under the sheet, each a press no finger could reach). The desk draws its parts as
 * they were.
 */
export function UnderSheet(props: { readonly phone: boolean; readonly open: boolean; readonly children: ReactNode }): ReactNode {
  return props.phone ? (
    <div data-under-sheet="" inert={props.open} style={{ display: "contents" }}>
      {props.children}
    </div>
  ) : (
    props.children
  );
}

/** What a tap may land on, with a card picked up or read on a phone, and do what it does: the hand's cards, the sheet, the blocks. */
const ANSWERS = '[data-hand-card], [data-region="sheet"], [data-aimed]';

/**
 * A finger's taps while a card is picked up or its sheet is open: on another card of the hand, on a block and in the
 * sheet each does its own; anywhere else it only puts the card back, so nothing is spent, WORK's turn neither (as asked,
 * 2026-12-23: "a tap on the same card or anywhere else puts it back; nothing is spent"). A hold still says what it is on.
 */
function putsBack(back: () => void): Pick<HTMLAttributes<HTMLElement>, "onPointerDownCapture" | "onClickCapture"> {
  const own = (e: { readonly target: EventTarget }): boolean => (e.target as Partial<Element>).closest?.(ANSWERS) != null;
  return {
    onPointerDownCapture: (e) => void (own(e) || tips.holdOnly()),
    onClickCapture: (e) => {
      if (own(e)) return;
      e.preventDefault();
      e.stopPropagation();
      back();
    },
  };
}

/** Where the ground's cut face lies on the page, and how large a block of it is, in px. */
export function faceUnder(l: FightLayout): Size & { readonly top: number; readonly block: number } {
  const top = l.stage.y + l.stage.h;
  return { top, w: l.size.w, h: Math.max(0, l.size.h - top), block: cutFaceBlock(l.stage) };
}

/**
 * The ground's cut face under the stage, from the stage's foot to the page's, in the place's strata (packet sections 3
 * and 4): the page behind the plates, the course and the hand, its blocks the plate's own size (T7 r9 integrator,
 * 2026-12-11, the look unit's `cutFace`, which no page drew: the fight stood on the run bar's flat slab).
 */
function CutFace(props: { readonly place: Ground; readonly hour: Hour; readonly l: FightLayout }) {
  const { l, place, hour } = props, { top, block, ...size } = faceUnder(l);
  return (
    <div data-region="ground" aria-hidden="true" style={{ position: "absolute", left: 0, top, width: size.w, height: size.h, pointerEvents: "none" }}>
      <div dangerouslySetInnerHTML={{ __html: cutFace(place, block, hour)(size) }} />
      {/* The hall's lamps go out over it as well (skin/theatre.tsx), under all that is read. */}
      <div data-dusk="" style={{ position: "absolute", inset: 0, background: INK.coal, opacity: 0 }} />
    </div>
  );
}

/** The band the hand lies on, under the course: the place's last stratum. */
const HandBand = (props: { readonly place: Ground; readonly l: FightLayout }) => <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: props.l.bandTop, bottom: 0, background: `var(--game-${bedrockOf(props.place)}-under)` }}><Under w={props.l.size.w} h={props.l.size.h - props.l.bandTop} rock={bedrockOf(props.place)} phone={isPhone(props.l)} /></div>;

/** What is laid on the ground as the fight's start is folded in comes up on it; the ground is there from the first frame. */
const COMES_CSS = `
@keyframes delve-fight-comes { from { opacity: 0; } }
[data-was-bare] > [data-region="course"], [data-was-bare] > [data-plate-of="hero"] { animation: delve-fight-comes var(--t-slow) ease-out backwards; }`;

/** The hand goes down out of the page (`useWon`). */
const WON_CSS = `
[data-won] > [data-zone="${ZONE.hand}"] { transform: translateY(110%); opacity: 0; transition: transform var(--won-ms) cubic-bezier(.5, 0, .8, .5) var(--won-after), opacity var(--won-ms) ease-in var(--won-after); }`;

/** Her breath and her lamp are heard while she has little health left and nothing else of the fight is (2026-12-23, as asked: "Near death it is breath and lamp, no heart"): so long (ms) after the last of it, from a breath in on. */
const BREATH_AFTER = 1200;
function useNearDeath(on: boolean, moves: boolean) {
  useEffect(() => {
    if (!on) return;
    let t: ReturnType<typeof setTimeout>, breathes = false;
    // By the stage's own time, read again at each step: what is heard never drifts from what is seen.
    function wait(n: number) {
      t = setTimeout(() => {
        const heard = heardAt(n, moves);
        breathes ||= heard.includes("hero.breath.in");
        if (breathes) heard.forEach(nearDeath);
        wait(Math.round(stageTime()/STEP)+1);
      }, n*STEP-stageTime());
    }
    wait(Math.ceil((stageTime()+BREATH_AFTER)/STEP));
    return () => clearTimeout(t);
  }, [on, moves]);
}

/** That the hand goes down `after` ms, in the play numbered `session` (shell store `sessions`). */
type HandDown = { readonly after: number; readonly session: number };
/**
 * How long after now the hand goes down, or null where it is held: in the play it was won in, and in no other.
 * Regression (the joined game played by mouse, 2026-12-23): the lesson opens its next fight on the same page, and its
 * cards lay out of sight below it.
 */
export const downIn = (won: HandDown | null, session: number): number | null => (won?.session === session ? won.after : null);
/** How long (ms) the hand takes to go down as the last foe lies there. */
const HAND_SINKS = 460;
/** The hand sinks away as a fight is won (2026-12-23, as asked: "The lamps flare, the hand sinks away"): how long after now it begins, ms; null in a fight that goes on. */
function useWon(goesOn: boolean): number | null {
  const store = useStore(), pace = usePace(), { session } = useSnap().shell, [won, setWon] = useState<HandDown | null>(null);
  useEffect(
    () =>
      pace > 0
        ? store.replayer.subscribe((d) => {
            const after = d.snap ? null : handSinksAfter(d.beats);
            if (after !== null) setWon({ after: after * pace, session: store.getSnapshot().shell.session });
          })
        : undefined,
    [store, pace],
  );
  // A fight begins on this page, or one is on with nothing left to play: the hand is held up.
  useEffect(() => {
    if (goesOn) setWon(null);
  }, [goesOn]);
  return downIn(won, session);
}

const WIDTHS = new Map<string, number>();
/** How many blocks a card of the pack takes as it is printed (plays.ts `widthOf`), reckoned once. */
const wideAs = (id: string): number => WIDTHS.get(id) ?? ((n) => (WIDTHS.set(id, n), n))(widthOf(id));

export function Fight(props: Props) {
  const { model: ruled, send, box } = props;
  // The hand in the player's own order (BRIEF 5.182, 2026-12-25: "the cards of a hand can be put in another order by dragging
  // one along the hand. The order stays"), and the place in it the card in the air is over: the others make room for it there.
  const dragged = useDragged(), inHand = ruled.view?.inner.encounter?.hand;
  const own = useOwnOrder(useMemo(() => (inHand ?? []).map((h) => h.uid as unknown as number), [inHand]), inHand !== undefined);
  const rowNow = useRef<{ readonly over: (held: DragState) => number | null; readonly moved: (uid: number, to: number) => readonly number[] } | null>(null);
  const placeOver = (): number | null => ((held) => (held === null ? null : (rowNow.current?.over(held) ?? null)))(drags.get());
  const to = useSyncExternalStore(drags.subscribe, placeOver, placeOver);
  const order = to === null || dragged === null || rowNow.current === null ? own.seen : laidAs(null, own.seen, rowNow.current.moved(dragged, to)).lie, lying = order.join(",");
  const real = useMemo(() => modelBy(ruled, order), [ruled, lying]);
  // The newest model, for a drop that lands after the model it began on.
  const latest = useRef(real);
  latest.current = real;
  // While a card is held over a place, the page reads as if it were laid there: dragged there, or picked by a click with
  // the pointer on the place.
  const under = useRef<CarryGround | null>(null);
  const dropKey = useDropKey(real, under);
  const [pointed, setPointed] = useState<{ readonly key: ActionKey; readonly aim: number | null; readonly obs: DelveObs | null } | null>(null);
  const onKey = useOnKey(), clicks = useClicksTaken();
  // A place pointed at with another card picked, or before the row changed, says nothing of this one; and with a card in the air, where that is says it alone.
  const goes = dropKey ?? (dragged === null && pointed !== null && real.aim !== null && pointed.aim === real.aim && pointed.obs === real.obs ? pointed.key : null);
  const m = useMemo(() => modelIf(real, goes), [real, goes]);
  const store = useStore();
  const { settings: { labels: names, motion }, busy } = useSnap().shell, pace = usePace();
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const takesUp = useCarried(real, under, {
    lay: (key) => setDown(() => send({ kind: "act", key })),
    say: refuser(setRefusal),
    away: (uid) => awayWords(latest.current.obs?.turn ?? null, uid),
    inRow: (held) => layInRow(held),
    drop: () => send({ kind: "local", msg: { t: "drop" } }),
    blocked: () => latest.current.shell.replayKind === "other",
  });
  /** Lays a card let go over the hand's row in the place it is over there; false where it is over none. */
  const layInRow = (held: DragState): boolean => {
    const at = held.over === null ? rowNow.current?.over(held) : null;
    if (at == null) return false;
    own.lay(rowNow.current!.moved(held.uid, at));
    return true;
  };
  const inRow = useRef(layInRow);
  inRow.current = layInRow;
  // Shift and an arrow move the card that is picked up along the row, or the one the keys are on.
  const handKey = useRef<Parameters<typeof takeHandKeys>[0]>(() => false);
  handKey.current = (e) => {
    const way = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0, on = document.activeElement, focused = on?.closest<HTMLElement>("[data-hand-card]")?.dataset["handCard"];
    const uid = real.aim ?? (focused === undefined ? null : Number(focused));
    if (e.shiftKey !== true || way === 0 || uid === null || rowNow.current === null || drags.get() !== null) return false;
    const now = rowNow.current.moved(uid, 0).length - 1, was = lies.current.indexOf(uid);
    if (was < 0) return false;
    own.lay(rowNow.current.moved(uid, Math.max(0, Math.min(now, was + way))));
    // The browser lets go of what is set in another place of the page.
    if (on instanceof HTMLElement && on !== document.activeElement) on.focus({ preventScroll: true });
    return true;
  };
  const lies = useRef<readonly number[]>([]);
  useLayoutEffect(() => takeHandKeys((e) => handKey.current(e)), []);
  // One that no block takes goes along the row as any other, and says why as it leaves it.
  const stuck = dragged === null || to !== null || !lies.current.includes(dragged) ? null : laysNowhere(real.obs?.turn ?? null, dragged);
  useEffect(() => {
    const held = drags.get();
    if (stuck !== null && held !== null) refuser(setRefusal)(stuck, 0, held.at ?? held);
  }, [stuck]);
  // The opening gone by (its number): on a phone the stage's line waits for it, as the short stage holds one of them.
  const [openingGone, setOpeningGone] = useState<number | null>(null);
  useEffect(() => {
    if (refusal === null) return;
    const t = setTimeout(() => setRefusal((r) => (r?.n === refusal.n ? null : r)), REFUSAL_MS);
    return () => clearTimeout(t);
  }, [refusal]);
  // ADDENDUM-12 part 4: a hand card let go away from every block says why where it was let go.
  useEffect(
    () =>
      watchAway(
        drags,
        (held) => rowNow.current?.over(held) != null,
        (uid, point) => refuser(setRefusal)(awayWords(latest.current.obs?.turn ?? null, uid), 0, point),
        () => setRefusal(null),
      ),
    [],
  );
  const o = pageObs(m);
  const enc = encounterOf(o?.inner ?? null);
  // What the row, or the card in the air, would raise of the hand (hand-lifts.tsx); nothing while a Work plays.
  const raised = useRaises((m.view?.fired ?? 0) > 0 ? null : o, onKey ? null : (dragged ?? real.aim));
  const l = layoutOfModel(m, box), textLarger = useTextFactor(), turnHand = useTurnHand(m), laidTogether = useMemo(() => laidRow(l, turnHand), [turnHand, box]);
  const frame = <Frame model={m} send={send} size={box.size} {...(isPhone(l) ? { depthTo: l.course.y - GAP } : {})} />;
  const v = m.view?.inner.encounter ?? null;
  const course = courseOf(o);
  const place = course?.place ?? "fell";
  under.current = isPhone(l) || course === null ? null : groundIn(l, course.len);
  // Every nugget of the page is this seam's metal (2026-12-23: ore is the nugget everywhere, the rock is the seam alone).
  const inks = course === null ? {} : oreInks(course.seam.metal);
  // Until the replay has folded the fight's start in, nothing of it is drawn but the ground: no foe, no card, no number.
  const bare = useRef(false), won = useWon(v === null || (!busy && real.obs?.inner.screen.view === "encounter")), health = m.view?.inner.hp ?? 0;
  useNearDeath(!busy && v !== null && health > 0 && isLow(health, o?.inner.run.maxHp ?? 0), levelOf(motion) !== "off");
  if (o === null || enc === null) return <div data-region="fight" style={FIGHT}>{frame}</div>;
  const hour = hourAt(place, o.inner.run.map, enc.case.id), ground = groundOf(place, hour);
  if (v === null) {
    bare.current = true;
    // Regression (a film of an act's first fight, 2026-12-23): the page had no ground under the stage for 200 ms, only a flat slab, and then all of it in one frame.
    return (
      <div data-region="fight" {...stoneOn(m)} style={FIGHT}>
        <CutFace place={ground} hour={hour} l={l} />
        {frame}
        <HandBand place={ground} l={l} />
        <HandFeet place={ground} l={l} feet={[]} />
      </div>
    );
  }
  const noise = noiseOf(o);
  const fired = m.view?.fired ?? 0;
  // The forecast: what the Work as laid would leave (the page's turn; a lay's replay keeps the page's until it settles).
  // Gone once a Work has begun to fire: the Work itself shows it then.
  const after = fired === 0 ? (o.turn?.after ?? null) : null;
  const turn = m.obs?.turn ?? null;
  const act = (key: ActionKey) => send({ kind: "act", key });
  const drop = (key: ActionKey) => setDown(() => act(key));
  const say = refuser(setRefusal);
  const foes = standing(m);
  const lamp = lightFired(m);
  const dark = darkActing(foes, after);
  const stoned = stonedNow(m);
  const placed = (id: FigureId) => l.figures.find((f) => f.id === id)!;
  // Wren's numbers as the replay folds them.
  const hp = m.view?.inner.hp ?? o.inner.run.hp;
  const hero = placed(HERO);
  // The hand as the replay has folded it, less what lies on the course; each card faced from the newest deck. A card held
  // over a place is in the hand till it is let go, and one that would come back to the hand for it is there already.
  const row = rowShown(real);
  const laidNow = new Set(rowShown(m).laid.map((x) => x.uid));
  const onCourse = new Set([...row.laid.filter((x) => laidNow.has(x.uid)), ...row.built].map((x) => x.uid));
  const deck = new Map((m.obs ?? o).inner.run.deck.map((c) => [c.uid as unknown as number, c]));
  for (const h of encounterOf(m.obs?.inner ?? null)?.hand ?? []) deck.set(h.uid as unknown as number, h);
  const worked = workedTurn(m), widths = { ...(turn ?? o.turn)?.widths, ...worked?.widths };
  const turnFor = (uid: number) => (worked?.widths[uid] === undefined ? turn : worked);
  // What the row as laid does with the cards left in the hand, or what the card held would do (2026-12-22; left.tsx).
  const left = leftShown(o.turn, fired === 0 && !onKey ? (dragged ?? m.aim) : null);
  const now = fired > 0 ? o.turn?.fires[fired - 1] : undefined;
  // What acts from the hand now: a card thrown, or the one by which a card that dug hits too (Elbow Grease).
  const throwing = now?.at === FROM_HAND ? now.uid : (now?.by ?? null);
  // What this Work makes of each foe, what each will do to another, and what one will take from the hand (signs.tsx).
  const signs = signsOn(signsOf(m));
  const signNames = namesOn(m);
  // A card held over the row counts as laid there, so what a foe does to it stands on the card in the air (course.tsx `HeldMark`) and not over its empty place here. Regression (a test player, 2026-12-24).
  const inAir = new Set((pageObs(m)?.row ?? []).map((x) => x.uid));
  // From left to right as they lie: the first in the pocket, while something keeps a card there (pocket.tsx).
  const lie = (uids: readonly number[]) => lieBy(uids, pocketHolds(o), (uid) => deck.get(uid)?.type === "junk"), here = lie(order.filter((uid) => !onCourse.has(uid) && deck.has(uid)));
  lies.current = here.order;
  const hand = here.order.flatMap((uid, i) => {
    const c = deck.get(uid);
    if (c === undefined) return [];
    const f = faceOf(c, uid, o.inner, widths[uid], undefined, (turnFor(uid) ?? o.turn)?.counted[uid]);
    const chips = [...(left === null ? [] : handChips(left, uid, i < here.kept)), ...(inAir.has(uid) ? [] : signChips(signs.card.get(uid), signNames))];
    const line = [f.said.line, ...chips.map((x) => x.words.line)].join(" ");
    const up = raised.get(uid);
    return [{ uid, card: c, chips, rests: own.seen.indexOf(uid), raised: up?.levels, faced: { said: { title: f.said.title, line }, face: up?.face ?? f.face } }];
  });
  const takes = hand.map((h) => widths[h.uid] ?? 1);
  /** Where the cards stand, lying so. */
  const spotsOf = ({ order, kept, holds }: typeof here): readonly Rect[] => {
    const wide = order.map((uid) => widths[uid] ?? 1), first = holds === 0 ? null : kept;
    return isPhone(l) ? phoneHandPlaces(l, order.map((uid) => titleOf(hand.find((h) => h.uid === uid)!.faced.face)), wide, first, textLarger).slots : handPlaces(l, wide, first).spots;
  };
  /** The middle of each place of the row the held card may have, from the left, with it in that place. */
  let middles: { readonly of: number; readonly at: readonly number[] } | null = null;
  const rests = lie(own.seen.filter((uid) => here.order.includes(uid))).order;
  rowNow.current = {
    moved: (uid: number, to: number) => movedTo(rests, uid, to),
    over: (held: DragState): number | null => {
      const was = rests.indexOf(held.uid);
      if (held.over !== null || was < 0 || Math.max(held.y, (held.at ?? held).y) < l.hand.y) return null;
      if (middles?.of !== held.uid) middles = { of: held.uid, at: rests.map((_, k) => ((lies) => ((r) => r.x + r.w / 2)(spotsOf(lies)[lies.order.indexOf(held.uid)]!))(lie(movedTo(rests, held.uid, k)))) };
      const x = held.x - l.hand.x + (document.querySelector(`[data-zone="${ZONE.hand}"]`)?.scrollLeft ?? 0), off = (k: number): number => Math.abs(middles!.at[k]! - x);
      const near = rests.reduce((a, _, k) => (off(k) < off(a) ? k : a), was);
      return off(was) - off(near) <= STEADY ? was : near;
    },
  };
  const plays = (h: (typeof hand)[number]): boolean => playsNow(turnFor(h.uid), h.uid, cardData(playedGame(o.inner), h.card.card));
  // What is still to be dealt has its pictures at a hand's own size by the time it comes (card.tsx), each drawn for the first card in the hand as wide as it.
  const inDeck = [...new Set<string>((m.obs ?? o).inner.run.deck.map((c) => c.card))], ahead = (i: number) => (takes.indexOf(takes[i]!) === i ? inDeck.filter((id) => wideAs(id) === takes[i]).join(" ") : undefined);
  const dealt = v.turn > 0;
  // What a foe holds waits in the third pile, but is not out of the fight: it comes back as he falls. Regression (a test player, 2026-12-24): two cards stuck in a Risen Stone were counted there "until the fight ends".
  const inArms = new Set([course, courseOf(m.obs)].flatMap((c) => (c?.foes ?? []).flatMap((f) => f.holds ?? [])));
  const piles = { draw: dealt ? v.unseen.length : null, discard: dealt ? v.discard.length : null, exhausted: dealt ? v.exhausted.filter((c) => !inArms.has(c as unknown as number) && deck.get(c as unknown as number)?.foes !== true).length : null };
  const opens = { draw: () => send({ kind: "drawer", open: "draw" }), discard: () => send({ kind: "drawer", open: "discard" }) } as const;
  const blocked = () => latest.current.shell.replayKind === "other";
  const elsewhere = dropper(() => latest.current.obs?.turn ?? null, drop, say);
  // Over the row it goes to the place it is over, a laid one back from the blocks too; it flies there from where it was let go.
  const dropped = (held: DragState): "taken" | "none" => (inRow.current(held) && held.from === ZONE.hand ? "none" : elsewhere(held));
  const lifted = (uid: number, from: string, e: PointerEvent<HTMLElement>, card: Rect) => {
    startDrag({ uid, from, event: e.nativeEvent, card, blocked, near: besideBlocks, takes: (over) => liesFrom(latest.current.obs?.turn ?? null, uid, over), away: true, onDrop: (_, _over, held) => dropped(held) });
  };
  const dragLaid = (uid: number, from: number) => (e: PointerEvent<HTMLElement>) => {
    const r = designRect(e.currentTarget);
    lifted(uid, ZONE.block(from), e, isPhone(l) ? overFinger(r, designPoint(e.clientX, e.clientY).x) : r);
  };
  // The face a held card is drawn with: over a place, as the row there works it; else as it lay or as the hand has it.
  const heldFace = (uid: number): CardFace | null => {
    const inHand = hand.find((h) => h.uid === uid)?.faced.face ?? null;
    const worked = laidNow.has(uid) || inHand === null ? (rowFace(o, uid)?.face ?? null) : null;
    return worked ?? inHand;
  };
  // Over a place that takes it, a held card is the size it lies there, so the cards beside it are seen; on a phone, whose
  // blocks are too small for a face, it is a small card, as tall as its words (phone/small.tsx), wherever it is held.
  // Regression (2026-12-23, by finger): it was 80 px tall whatever it said, and the last line of a long one was cut in half.
  const heldSize = (s: DragState) => {
    const on = dropKey !== null && s.over !== null;
    if (isPhone(l)) {
      const wide = Math.max(on ? cellAt(l.course, 0, o.turn?.widths[s.uid] ?? 1).w : 0, HELD_PHONE.w), face = heldFace(s.uid);
      const finger = s.at?.y ?? s.y, foot = finger - (on ? overPlates(l, finger) : Math.max(0, finger - s.y - s.h / 2));
      return { ...(face === null ? { w: wide, h: HELD_PHONE.h } : heldAt(face, wide, box.size.h, textLarger)), above: s.y - foot };
    }
    if (!on) return null;
    const { w, h } = cellAt(l.course, 0, o.turn?.widths[s.uid] ?? 1), k = Math.max(1, HELD_LEAST.w / w, HELD_LEAST.h / h);
    return { w: w * k, h: lyingAt(o, s.uid, { x: 0, y: 0, w: w * k, h: h * k }).h };
  };
  const pick = (uid: number, by: Taken | null) => {
    const p = pressCard(turn, m.aim, uid);
    if ("why" in p) {
      if (m.aim !== null && by !== null) send({ kind: "local", msg: { t: "drop" } });
      return say(p.why, 0);
    }
    send({ kind: "local", msg: p.msg });
    if (p.msg.t === "aim" && by !== null) takesUp(uid, ZONE.hand, by);
  };
  // A laid card goes with the mouse from a click on; with one in the air already the click is that one's.
  const takeLaid = (uid: number, from: number, by: Taken): boolean => {
    if (turn?.moves[uid] === undefined || drags.get() !== null || blocked()) return false;
    send({ kind: "local", msg: { t: "aim", card: uid } });
    takesUp(uid, ZONE.block(from), by);
    return true;
  };
  // A chassis action the fight offers that is none of the course's (no delve card opens one): its button, named as the
  // engine names it, so no legal action is left without a control. Read from the presented page's own observation, as
  // every other page reads its controls (T7 r2 fixer, 2026-12-09, looker-rules 1: read from the newest, a winning
  // Work's replay drew the reward's actions over the course as live buttons named by their keys, TAKECARD and MECH).
  const others = o.legal.filter((x) => x.action.t === "inner");
  const phone = isPhone(l) ? l : null;
  // Each foe's marks on the course.
  const afters = aftersOf(after);
  const held = reachHeld(o);
  const ruleAt = {
    hard: o.inner.run.difficulty === "hard",
    elite: o.inner.screen.view === "encounter" && playedGame(o.inner).content.cases[o.inner.screen.case.id]?.tier === "elite",
    ring: (course?.foes ?? []).filter((f) => f.ask === "ringstone").length,
    ore: ((x) => x.left - x.goes)(oreTold(m, o)),
    signs: o.turn?.after.signs ?? [],
  };
  const marksAll = foes.map((e) => {
    const uid = e.uid as unknown as number;
    const rule = ruleSign(course?.foes.find((x) => x.uid === uid), { ...ruleAt, hp: v.enemies.find((x) => x.uid === e.uid)?.hp ?? e.hp, max: e.maxHp });
    return { uid, rule, marks: marksHere(o, e, after) };
  });
  /** Its question in a sentence, and what it has of hers now. */
  const asksOf = (uid: number): Asks => {
    const foe = course?.foes.find((x) => x.uid === uid);
    return { rule: marksAll.find((x) => x.uid === uid)?.rule?.tip.line ?? foe?.brief ?? foe?.says ?? "", has: foe?.has ?? "", lights: phone === null && foe?.lit === false && after !== null && rowLights(o) };
  };
  /** A foe with its move as the row makes it, where it counts the row (2026-12-22, `Outcome.foes` counted), and what of its blow comes from behind her. */
  const readNow = (e: (typeof foes)[number]): (typeof foes)[number] => {
    const counted = o.turn?.after.foes.find((x) => x.uid === (e.uid as unknown as number))?.counted;
    const next = bothSides(turnedMove(counted ?? e.intent, turnedIn(o, e.uid as unknown as number)), course);
    return { ...e, intent: held ? metByWalls(next) : next, ...(counted === undefined || e.moves === undefined ? {} : { moves: movesWith(e.moves, counted.name) }) };
  };
  /** A foe's plate as the page shows it now, and its Guard. */
  const plateNow = (e: (typeof foes)[number]) => {
    const uid = e.uid as unknown as number, who = calledOf(e.enemy);
    const now = v.enemies.find((x) => (x.uid as unknown as number) === uid) ?? null;
    const guard = now?.block ?? e.block;
    // Once a light in the Work being replayed has fired, a move it brings to view shows (T7 r6 fixer, 2026-12-09,
    // looker-first-timer F8).
    const seen = lamp ? (o.turn?.after.foes.find((x) => x.uid === uid)?.seen ?? null) : null;
    const shown = foePlate(readNow(e), now, isKing(e.enemy), guard, asksOf(uid));
    // Turned to stone by a card the Work has fired: its move is lost from then on (looker-first-timer F2).
    const plate = stoned.has(uid) ? { ...shown, intent: lostIntent(who) } : seen === null ? shown : { ...shown, intent: intentOf(bothSides(turnedMove(seen, turnedIn(o, uid)), course), who, false, e.justIn) };
    const { over: whole } = headOf(plate.intent), he = course?.foes.find((x) => x.uid === uid), over = onFeet(bareBlow(whole, goldAhead(he, o.turn?.after.signs ?? [])), he);
    const head = darkHead(over, marksAll.find((x) => x.uid === uid)?.marks ?? [], who);
    return { guard, plate, over: dozesHead(asleepHead(withSnaps(head, who, afters.get(uid)?.snaps), he?.asleep), signs.foe.get(uid)) };
  };
  const plates = foes.map(plateNow);
  const named = namedFirst(marksAll.map((x) => ({ uid: x.uid, marks: [...(x.rule === null ? [] : [x.rule]), ...x.marks.filter((k) => k.now === true)] })));
  const plateStyle = plateInks(phone !== null);
  // How each foe's marks stand over its head, so none lies over its neighbour's nor over the rim's.
  const rimHeld = waitingOf(m).length > 0;
  const headLeft = (e: (typeof foes)[number], w: number): number => (({ x, ends }) => x - (ends === true ? w : w / 2))(placed(foeFigure(e.uid as unknown as number)).intent);
  const rowsOver = (es: typeof foes, ps: typeof plates) => headRows(es.map((e, i) => {
    const marks = headMarks(ps[i]!.over, names), w = headWidth(marks, { joined: false, u: 1 }, phone === null ? "desk" : "phone");
    return { x: headLeft(e, w) + w / 2, marks };
  }), rimHeld ? l.rim.x : box.size.w - SIDE, phone === null ? "desk" : "phone");
  const headRow = rowsOver(foes, plates);
  // The Gas Toad's gas, and what the blast would do now (gas.tsx).
  const gas = gasOn(m), toadHere = gas === null ? undefined : foes.find((e) => (e.uid as unknown as number) === gas.foe);
  const toad = toadHere === undefined ? null : placed(foeFigure(gas!.foe)), toadName = toadHere === undefined ? "" : foeNameIn(m, toadHere);
  // Where Wren and the foes stand, and how far the marks over the foes' heads reach (phone/ground.ts).
  const bodyOf = (e: (typeof foes)[number]): Rect => figureBox(placed(foeFigure(e.uid as unknown as number)), figureAspect(look.figureArt(e.enemy)));
  const bodies = [figureBox(hero, figureAspect("hero")), ...foes.map(bodyOf)];
  // Whether the fight's opening stands over its line, each in its place, rather than before it.
  const sky = phone === null && m.opening !== null ? openingSky(l, m.opening, bodies) : null;
  // The King comes out of his gate: his name waits till the replay has him come, and his words till his name has gone.
  const king = m.opening === null || o.inner.screen.view !== "encounter" ? undefined : o.inner.screen.enemies.find((e) => isKing(e.enemy));
  const kingComes = king !== undefined && v.enemies.some((x) => x.uid === king.uid);
  const shares = king === undefined && phone === null && m.opening !== null && stageLineOf(o) !== null && (sky !== null || openingShares(l, m.opening));
  // A phone's free places are off every foe of the fight as its opening is let down, those who have still to come in too:
  // the opening stays where it was let down (2026-12-23, seen at 844 by 390: the Great Tor rose under "THE GREAT TOR").
  const awaited = phone === null || m.opening === null ? foes : rosterOf(m), theirs = awaited.map(plateNow), over = rowsOver(awaited, theirs);
  const heads = awaited.map((e, i) => {
    const w = headWidth(headMarks(theirs[i]!.over, names), over[i]!, "phone");
    return { x: headLeft(e, w), w };
  });
  const free = phone === null ? null : freePlaces({ room: openingRoom(l), top: l.stage.y, wren: bodies[0]!, foes: [...awaited.map(bodyOf), ...heads], row: phone.phone.courseView, last: l.den.w > 0 ? l.den : cellAt(l.course, (course?.blocks.length ?? 1) - 1) });
  // On a phone a card picked up stands over Wren, clear of the foes and of what they do next.
  const foesFrom = Math.min(l.size.w, ...l.figures.filter((f) => f.id !== HERO).map((f) => f.plate.x), ...[...awaited.map(bodyOf), ...heads].map((r) => r.x));
  const picked = phone === null || m.aim === null ? undefined : hand.find((h) => h.uid === m.aim);
  const read = phone === null ? undefined : hand.find((h) => h.uid === m.peek);
  const back = (): void => {
    if (read !== undefined) send({ kind: "local", msg: { t: "peek", card: null } });
    if (m.aim !== null) send({ kind: "local", msg: { t: "drop" } });
  };
  // Wren's health as her next turn starts, when it differs from what she has (her tag; her column lists it too).
  const wren = heroPlate(hp, o.inner.run.maxHp, v.statuses, v.block, course?.lights ?? null);
  const heroNext = after !== null && (after.hero.next !== hp || after.hero.block !== v.block || after.hero.kept > 0 || dark > 0) ? after : null;
  const wrenU = phone !== null ? PHONE.u : 1;
  const heroRows = [...(gas === null || gas.n === 0 ? [] : [blastListed(gas, "her", toadName)]), ...chipsListed(null, wren.statuses, [], heroNext === null ? null : nextListed(heroNext.hero, dark, heroNext.won))];
  return (
    <SheetRoom.Provider value={phone?.phone.sheet ?? null}>
    <div data-region="fight" {...stoneOn(m)} {...clicks} data-was-bare={bare.current ? "" : undefined} data-won={won === null ? undefined : ""} style={won === null ? { ...FIGHT, ...inks } : { ...FIGHT, ...inks, ["--won-after" as never]: `${Math.round(won)}ms`, ["--won-ms" as never]: `${Math.round(HAND_SINKS * pace)}ms` }} {...(phone !== null && (picked !== undefined || read !== undefined) ? putsBack(back) : {})}>
      {bare.current && <style>{COMES_CSS}</style>}
      {won !== null && <style>{WON_CSS}</style>}
      <UnderSheet phone={phone !== null} open={read !== undefined}>
      <CutFace place={ground} hour={hour} l={l} />
      <LastFell m={real} box={box} l={l} />
      {frame}
      {(course?.foes ?? []).filter(liesOn).map((own) => {
        const e = foes.find((x) => (x.uid as unknown as number) === own.uid);
        return <NeckOf key={own.uid} uid={own.uid} now={e === undefined ? null : { n: own.pieces.length, l, f: placed(foeFigure(own.uid)), art: look.figureArt(e.enemy), dark: standsDark(m, own.uid) }} />;
      })}
      {phone !== null ? (
        <PhoneColumn figure={HERO} r={columnOf(phone, HERO, figureBox(hero, figureAspect("hero")))} words={heroSaid(hp, o.inner.run.maxHp)} rows={heroRows} />
      ) : (
        <FigureTip figure={HERO} r={figureBox(hero, figureAspect("hero"))} words={heroSaid(hp, o.inner.run.maxHp)} />
      )}
      {course?.behind !== undefined && <HoleTip stage={l.stage} hero={hero} says={course.behind.says} />}
      {/* Wren's plate, her Guard, and her health as her next turn starts with the row as laid (ADDENDUM-13 item 1). */}
      {/* A4 r2 (2026-12-18, LN444): the lights lit, the one count of light, on Wren's plate at the page's left. */}
      <Plate plate={moving(phone !== null ? { ...wren, statuses: [] } : wren, wrenU, { next: <NextHealth on={heroNext} hp={hp} dark={dark} u={wrenU} />, whole: heroNext === null || holdsWhole(hero.plate.w, wrenU, hp, wren.maxHp, heroNext.hero.next, wren.block, dark > 0 && !heroNext.won) })} name="Wren" rect={hero.plate} clear tall {...(phone !== null ? { u: PHONE.u, ...plateLists(heroRows), style: { ...plateStyle, ...shieldRoom(wren.block, PHONE.u) } } : { style: plateStyle })} />
      {phone !== null && <WrenLine chips={wren.statuses} plate={hero.plate} />}
      {heroNext !== null && <NextTag hero={heroNext.hero} dark={dark} won={heroNext.won} r={hero.plate} />}
      {foes.map((e, i) => {
        const uid = e.uid as unknown as number;
        const fig = foeFigure(uid);
        const { marks, rule } = marksAll[i]!;
        const f = placed(fig);
        const { guard, plate, over: head } = plates[i]!;
        const next = afters.get(uid) ?? null;
        // What the Work as laid would leave of it, when that changes it: the last chip of its line, and on a phone the
        // last row of its column's list too, as its line's chips take no press there (verify-r1: read by hover alone).
        const left = leftOf(next, plate, guard), { foeAfter } = left;
        const signed = signs.foe.get(uid);
        const own = course?.foes.find((x) => x.uid === uid);
        // That he digs in after his blow his head says, where the dark does not hide it.
        const sign = tagOf(signed?.filter((s) => s.kind !== "beds" || head?.chips.some((c) => c.glyph === "asleep") !== true));
        const told = signsListed(signed, signNames);
        const called = foeNameIn(m, e);
        const read = readNow(e);
        const asks = [read.intent, e.intentHidden === true, e.justIn, read.moves, asksOf(uid), e.enemy] as const;
        const said = withMoves(withRule(called, foeSays(...asks), rule), movesRow(o.inner, e.enemy, read.moves, { intent: read.intent, course, uid, held, turned: turnedIn(o, uid) }));
        // Under its feet the one sign of its rule and what it carries now (`foeLineHeld`). A desk's hover lists what its plate
        // does not show; a phone's column lists everything.
        const printed = namesPrinted(names, phone !== null), namesHere = (g: GlyphName) => named.get(g) === uid;
        const line = foeLineHeld(lineSigns(rule, ruleSoon(course?.foes.find((x) => x.uid === uid), ruleAt.signs), sign, plate, marks), phone !== null && !left.changed ? null : foeAfter, statusLine(f.plate, phone !== null), printed, namesHere, phone !== null);
        const waits = waitingOf(m).find((t) => t.low?.foe === uid);
        // At what health the next notch of his bar is, and what comes there (a reader, 2026-12-26: only the text had the number).
        const notch = ((x): readonly Listed[] => (x === null ? [] : [{ glyph: "health", ...notchTold(x) }]))(notchNext(own?.ask, plate.hp, plate.maxHp));
        const rows = phone === null ? [...told, ...notch, ...unseenRows(line.folded, wordsIn(`${rule?.tip.title ?? ""} ${foeSaid(called, ...asks).line} ${[...told, ...notch].map((x) => `${x.title} ${x.line}`).join(" ")}`))] : [...told, ...notch, ...(waits === undefined ? [] : [{ glyph: "health", n: waits.hp, ...waitsHere(waits) }]), ...chipsListed(null, plate.statuses, marks, foeAfter === null ? null : afterListed(foeAfter, calledOf(e.enemy), after?.won === true, e.justIn))];
        const gold = goldShown(m, own);
        const cut = cutOf(own, plate.maxHp, waits?.low!.hp);
        const grows = own?.ask === "geode" ? growsOf(m, o, e, plate.hp) : null;
        // On a phone no larger than hers: a lone foe's row was, and its foot stood under the sign of its rule (2026-12-24).
        const u = Math.min(phone === null ? 1 : PHONE.u, plateScale(f.plate.w, plate.maxHp, plate.maxHp, phone === null ? READ : 0));
        const drawn = <Plate plate={{ ...moving(plate, u), statuses: [], ...(phone === null ? {} : { tip: said.line }), ...(next !== null && cracksTake(next) > 0 ? { soon: { hp: next.hp, loses: cracksTake(next) } } : {}), ...cut }} name={called} rect={f.plate} clear tall u={u} {...(phone === null ? {} : plateLists(rows, said))} style={phone === null ? plateStyle : { ...plateStyle, ...shieldRoom(plate.block, u) }} />;
        return (
          <FoeParts key={uid} figure={fig} plate={f.plate}>
            {/* Up on another's back his body has a place of its own under a finger, over that one's column (2026-12-24, as asked: "pointing at him and at the Shell are two different things, by finger too"). */}
            {phone !== null && own?.as === "rider" && f.feet.y < l.ground && <PhoneColumn figure={fig} r={figureBox(f, figureAspect(look.figureArt(e.enemy)))} words={said} rows={rows} page={foePage(e.enemy)} />}
            {phone !== null ? (
              <PhoneColumn figure={fig} r={columnOf(phone, fig, figureBox(f, figureAspect(look.figureArt(e.enemy))))} words={said} rows={rows} page={foePage(e.enemy)} />
            ) : (
              <FigureTip figure={fig} r={figureBox(f, figureAspect(look.figureArt(e.enemy)))} words={listedWords(said, rows)} rows={rows} page={foePage(e.enemy)} answers={m.aim == null ? foeTouched(e.enemy, fig) : undefined} />
            )}
            {liesOn(own) && adderAreas(l, piecesOn(m, own), f, course === null || (dragged ?? m.aim) !== null ? new Set() : bareBlocks(course, row.laid, o.turn?.widths ?? {})).map((r, k) => (phone !== null ? <PhoneColumn key={k} figure={fig} r={r} words={said} rows={rows} page={foePage(e.enemy)} /> : <FigureTip key={k} figure={fig} r={r} words={listedWords(said, rows)} page={foePage(e.enemy)} answers={m.aim == null ? foeTouched(e.enemy, fig) : undefined} />))}
            {gold !== null && <Breastplate figure={fig} n={gold} at={f} least={phone === null ? READ : 19} />}
            <FoeHead figure={fig} intent={head} p={f.intent} place={place} row={headRow[i]} turns={own?.asleep === undefined || !sleepsOn(head) ? undefined : { n: own.asleep.turns, words: { title: "Asleep", line: own.has ?? "" } }} {...(phone === null ? {} : { says: { words: said, rows, page: foePage(e.enemy) } })} />
            {cut.part === undefined || own?.ask !== "serpent" ? drawn : <Coiled hp={plate.hp} max={plate.maxHp} coil={cut.part}>{drawn}</Coiled>}
            {phone === null && <PlateTip figure={fig} r={pastShield(f.plate, plate.block, u)} words={{ ...listedWords(said, rows), title: `${called}: ${plate.hp} of ${plate.maxHp} health` }} page={foePage(e.enemy)} />}
            {waits !== undefined && <AtNotch of={fig} kind={waits.enemy} share={waits.low!.hp / plate.maxHp} h={phone === null ? 28 : 16} words={waitsHere(waits)} on={phone !== null} />}
            {grows !== null && <OreAtNotch of={fig} grows={grows} h={phone === null ? 28 : 16} on={phone !== null} />}
            {own?.ask === "stowe" && cut.part !== undefined && <NotchCalls of={fig} kind={HIS_MAN} hp={plate.hp} max={plate.maxHp} part={cut.part} stepped={foesDid(m).filter((s) => s.kind === "steps").length} h={phone === null ? 28 : 16} words={{ title: playedGame(o.inner).content.enemies[HIS_MAN]?.name ?? "", line: "" }} on={phone !== null} />}
            <FoeLine figure={fig} who={calledOf(e.enemy)} held={line} after={foeAfter} named={namesHere} plate={f.plate} won={after?.won === true} justIn={e.justIn} />
          </FoeParts>
        );
      })}
      {gas !== null && !gas.felled && toad !== null && <Blast gas={gas} toad={toadName} plates={{ her: hero.plate, toad: toad.plate }} wren={bodies[0]!} phone={phone !== null} />}
      <HeldCards at={foes.flatMap((e) => (HOLDS_CARDS.has(course?.foes.find((x) => x.uid === (e.uid as unknown as number))?.ask ?? "") ? [{ uid: e.uid as unknown as number, r: figureBox(placed(foeFigure(e.uid as unknown as number)), figureAspect(look.figureArt(e.enemy))) }] : []))} done={foesDid(m)} hand={new Set(v.hand.map((c) => c.uid as unknown as number))} />
      <Rim l={l} m={m} noise={noise} after={after} />
      {m.opening !== null && (king === undefined || kingComes) && <OpeningCard key={m.opening.n} opening={m.opening} l={l} line={shares} sky={sky} free={free === null ? [] : king === undefined ? [free.between, free.past] : [free.past, free.between]} names={(o.foes ?? []).flatMap((x) => (HEAVES_UP.has(x.enemy) ? [foeFigure(x.uid)] : []))[0]} his={king === undefined ? undefined : lineRoom(l, bodies)} onGone={((n) => () => setOpeningGone(n))(m.opening.n)} />}
      {/* Where the stage is too short for both, a phone's always, the line waits while the opening stands (verify-r1: the
          boss's opening, "LAST FIGHT", lay under Wren's line). Its time starts once it shows, so it is still read. */}
      {stageLineOf(o) !== null && lineKeyOf(o) !== (m.linePassed ?? null) && (m.opening === null || shares || openingGone === m.opening.n) && <StageLine key={lineKeyOf(o)!} line={stageLineOf(o)!} l={l} figures={bodies} free={free === null ? [] : [free.past, free.between]} />}
      </UnderSheet>
      <Together faces={laidTogether}><Course m={m} real={real} l={l} act={act} held={phone !== null && (picked !== undefined || read !== undefined)} say={picked === undefined ? say : (why, at) => (say(why, at), back())} hands={{ onDown: turn !== null ? dragLaid : undefined, onTake: takeLaid, over: (key) => setPointed(key === null ? null : { key, aim: real.aim, obs: real.obs }) }} /></Together>
      {refusal !== null && refusal.point === undefined && <BlockSaysNo key={refusal.n} at={refusal.at} />}
      {refusal !== null && (
        <div role="status" data-refusal={refusal.point === undefined ? refusal.at : "away"} style={{ position: "absolute", ...(phone !== null ? ((r) => ({ left: r.x, top: r.y, width: r.w, minHeight: r.h, boxSizing: "border-box" as const, display: "grid", alignContent: "center" }))(phoneRefusal(phone, refusal.at, refusal.point, picked === undefined ? null : pickedAt(phone, picked.faced.face, foesFrom, textLarger))) : refusalBox(l, refusal)), padding: "3px 10px", background: "var(--tip)", color: "var(--on-tip)", border: "var(--stroke-hair) solid var(--line)", borderRadius: 6, fontSize: "var(--fs-md)", textAlign: "center", zIndex: "var(--z-flight)", pointerEvents: "none" }}>
          {refusal.why}
        </div>
      )}
      {/* The hand's band meets the course's by its tone alone: a pale line across the whole screen was a double edge in
          the figures' band at 1280 and 1920 (T7 r7 fixer, 2026-12-10, looker-screen 1). It is the place's last stratum,
          flat, the ink under the hand (packet section 4; T7 r9 integrator, 2026-12-11). */}
      <HandBand place={ground} l={l} />
      {(m.more?.length ?? 0) > 0 && <style>{MORE_CSS}</style>}
      {phone !== null ? (
        <>
          <PhonePiles r={phone.phone.piles} n={piles} opens={opens} />
          <PhoneHand l={phone} lies={here} hand={hand.map((h) => ({ uid: h.uid, rests: h.rests, tier: h.card.tier, width: widths[h.uid] ?? 1, faced: h.faced, chips: h.chips, raised: h.raised, order: orderIn(left, h.uid), firing: throwing === h.uid, more: m.more?.includes(h.uid) === true, can: plays(h) }))} aim={m.aim} reads={read !== undefined} foes={foesFrom} says={(uid) => costSays(o, uid)} onDown={turn !== null ? (uid) => (e, ghost) => lifted(uid, ZONE.hand, e, ghost) : undefined} onLift={back}
            onHold={(uid) => send({ kind: "local", msg: { t: "peek", card: uid } })}
            onPick={(uid) => {
              const was = m.aim;
              back();
              if (was === uid) return;
              // A card no block takes now is picked up too, for its words: a phone has no hover. Beside them stands why.
              send({ kind: "local", msg: { t: "aim", card: uid } });
              const p = turn === null ? null : pressCard(turn, null, uid);
              if (p !== null && "why" in p) say(p.why, 0);
            }} />
          {/* A hand card held: its sheet over the stage. */}
          {read !== undefined && <PhoneSheet key={read.uid} room={phone.phone.sheet} uid={read.uid} tier={read.card.tier} faced={read.faced} raised={nextFace(read.card, read.uid, o.inner)} close={() => send({ kind: "local", msg: { t: "peek", card: null } })} />}
        </>
      ) : (
        <>
        <Piles r={l.piles} n={piles} opens={opens} />
        <HandRow
          l={l}
          ground={ground}
          o={o.inner}
          blocks={handBlocks(v.hand, widths)}
          dealt={turnHand}
          lies={here}
          items={hand.map((h, i) => ({ uid: h.uid, rests: h.rests, card: h.card, faced: h.faced, chips: h.chips, raised: h.raised, takes: takes[i]!, more: m.more?.includes(h.uid) === true, order: orderIn(left, h.uid), firing: throwing === h.uid, can: plays(h), why: laysNowhere(turnFor(h.uid), h.uid), says: costSays(o, h.uid), ahead: ahead(i) }))}
          aim={m.aim}
          onDown={turn === null ? undefined : (uid, e, card) => lifted(uid, ZONE.hand, e, card)}
          onPick={(uid, by) => turn !== null && pick(uid, by)}
        />
        </>
      )}
      {phone !== null && (here.holds === 0 || hand.length > here.kept) && <HandFeet place={ground} l={l} feet={feetOf(l.hand, spotsOf(here).slice(here.kept), takes.slice(here.kept))} />}
      <UndoButton style={{ ...at(l.undo), fontSize: "var(--fs-xs)", ...(l.undo.w > 2 * l.undo.h ? { flexDirection: "row", gap: 6 } : {}) }} />
      {others.length > 0 && (
        <div className="row" style={{ position: "absolute", right: 16, top: l.bandTop - 56, gap: 8, zIndex: "var(--z-live)" }}>
          {others.map((x) => (
            <ActionButton key={x.key} actionKey={x.key}>
              {store.nameOf(x.key)}
            </ActionButton>
          ))}
        </div>
      )}
      {(gas !== null || enc?.enemies.some((e) => e.enemy === HOUSED) === true) && <OverCourse l={l} />}
      {(course?.foes ?? []).filter(liesOn).map((own) => <OverRow key={own.uid} uid={own.uid} l={l} />)}
      <Gifts l={l} />
      <OreFlies l={l} />
      <LiftedFromHand />
      <ReadsLit o={o} picked={m.aim} />
      {/* On WORK, or another control, it is seen through: what the press does is read there, and it plays no card. */}
      <DragLayer faceOf={heldFace} sizeAt={heldSize} clear={(over) => (over === ON_KEY ? 0.2 : false)} {...(phone === null ? (dragged === null || !laidNow.has(dragged) ? {} : { draw: (face, w, h) => <Together faces={laidTogether}><HeldOver m={m} o={o} face={face} w={w} h={h} /></Together> }) : { draw: (face, w, h) => <HeldSmall m={m} o={o} face={face} w={w} h={h} /> })} />
    </div>
    </SheetRoom.Provider>
  );
}

/**
 * E works the row as laid, while Work is legal (its keycap shows in Work's tooltip once a key has been used): the key that
 * ends the turn in the Beast too. W, its key until 2026-12-24, is the wiki's in every game (packages/shell wiki/glance.ts). Never while the run's introduction stands over the fight (T7 r2 fixer, 2026-12-09, looker-rules 2: W under the intro worked
 * the first turn the player had not seen, and Undo could not take it back; the shell's own guard is ask T7-intro-keys).
 */
export const fightKeys: Keys = (e, m, send) => {
  if (m.shell.intro) return false;
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.toLowerCase() !== "e") return false;
  if (!m.legal.some((x) => x.key === KEY.work)) return false;
  workPressed();
  send({ kind: "act", key: workOf(m.obs) });
  return true;
};
