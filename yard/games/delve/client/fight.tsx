// The fight (packages/shell/src/game.ts `Views.fight`; the T7 fight unit, 2026-12-09), drawn over the stage the shell
// draws from `sceneOf` (table.tsx): the run bar; a plate under each figure with its Guard and statuses, and what the
// Work as laid would leave of it; each foe's intent over its head, and its marks on the course (front, lit or in the
// dark, a night thing, what it snaps back for) beside its statuses in its plate; at the rim of the light, what the noise has told and what this row would
// wake; the course with Work at its far end (course.tsx); the hand under it between its piles, and UNDO.
//
// The turn (synthesis 2.2, 2.3): drag a hand card onto a block (or press it, then a block) to lay it; drag a laid card
// along the course to move it, the others making room (rearrange.ts), or off the course to take it back; press a laid
// card to lift it back; press Work, or W, to fire the row. While a card is held over a place, every number on the page is
// what laying it there would make it (`modelIf`). A block that refuses a card says why. No energy, no timer, no
// turn number: numbers and glyphs at rest, their sentences in tooltips (L74; LN34).

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { CardFaceView, EnemyId, EnemyView, IntentView, MovesView, Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, FigureId, Rect, StatusChip as StatusChipModel, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "./card.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import type { DragState, DragStore } from "../../../packages/shell/src/ui/drag.ts";
import { designPoint, designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { glyphs as glyphTable } from "./glyphs.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { StatusChip, valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { arrivedStyle, useArrived } from "../../../packages/shell/src/ui/presence.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { keepsakeId } from "../mechanics/course/keepsakes.ts";
import type { Heavier } from "../mechanics/noise/index.ts";
import { oneOf } from "../mechanics/noise/index.ts";
import { FROM_HAND } from "../mechanics/types.ts";
import { cutFace, cutFaceBlock, figureAspect, holeAt, look } from "./art.tsx";
import { INK } from "./skin.tsx";
import { BOARD, stoneOn } from "./blocks.ts";
import { pointAt } from "./skin/pointed.ts";
import { foeTouched } from "./answers.ts";
import { setDown } from "./beats.tsx";
import { Chip, Course, rowFace, useDragged, workPressed } from "./course.tsx";
import { whatIf } from "./engine.tsx";
import { Gifts } from "./keeps.tsx";
import type { LeftChip } from "./left.tsx";
import { LIT_RISE, LeftChips, LitRing, handChips, leftShown, litDelay, orderIn, saidLeft, signChips } from "./left.tsx";
import { Peekable, nextFace } from "./peek.tsx";
import { OreFlies } from "./ore-flies.tsx";
import { usePace } from "./lively.ts";
import { moving } from "./plate-moves.tsx";
import { wholeSentence } from "./turn.tsx";
import { MORE_COMES, MORE_CSS } from "./found.tsx";
import { COMES, HEAVES_UP, handSinksAfter } from "./foe-looks.ts";
import { STEP, heardAt, isLow } from "./skin/hurt.ts";
import { widthOf } from "./plays.ts";
import { nearDeath, stageTime } from "./skin/quiet.ts";
import { BlockSaysNo, useMoves } from "./refused.tsx";
import type { CourseTurn, DelveObs, GlyphName, HitPart, Keys, Model, NoiseView, Opening, Outcome, Place, Shape } from "./shape.tsx";
import { CONTROL, GUARD_LINE, HERO, KEY, VALUE, ZONE, foeFigure, guardKeptLine } from "./shape.tsx";
import { bedrockOf, groundOf, type Ground } from "./plan.ts";
import type { Came, Faced, FightLayout, Held, LineItem, Mark, Waiting } from "./table.tsx";
import { HOLDS_CARDS, HeldCards } from "./foe-things.tsx";
import { AtNotch, NotchCalls } from "./waits.tsx";
import { Frame, Lip, Under, type Feet } from "./frame/frame.tsx";
import { Rested } from "./frame/herself.tsx";
import { READ, aheadWords, hourAt, foesDid, playedGame, EDGE, cellAt, HAND_WIDEST, HAND_WORDS, JUST_IN_LINE, LINE_GAP, PEEK_LINE, VILLAIN, chipHeight, chipNamePx, handFull, movesLine, movesOfKind, movesWith, chipItem, markName, markNamePx, plateScale, courseOf, digitsOf, encounterOf, faceFor, faceOf, foeNameIn, foePlate, bothSides, foeSaid, handSlots, heroPlate, heroSaid, intentOf, letGo, lightFired, laysAnywhere, layoutOfModel, laysNowhere, lineScale, markItem, marksOf, noiseOf, pageObs, reachHeld, reachingMoves, rosterOf, rowLights, rowShown, standing, statusLine, stonedNow, waitingOf, wavesCameIn, lineKeyOf, LOST_LINE, closingMark, cutOf } from "./table.tsx";
import { useSaid } from "./phone/words.tsx";
import { peekToldBy } from "./hints.tsx";
import type { Listed } from "./phone/hand.tsx";
import { PhoneColumn, PhoneHand, PhonePiles, chipsListed, listedWords, listsAttrs } from "./phone/hand.tsx";
import type { HeadMark, HeadRow } from "./phone/fight.tsx";
import { ON_GROUND, freePlaces, lineOn, openingOn } from "./phone/ground.ts";
import { columnOf, headFootLeast, headRows, headWidth, isPhone, phoneFoeLine, phoneHandSlots, phoneRefusal } from "./phone/fight.tsx";
import { SIDE } from "./phone/rect.tsx";
import { HEAD_QUIET, PHONE_HEAD_QUIET_CSS, PHONE_QUIET_CSS, headNamed, namesPrinted, useQuietNames } from "./phone/names.tsx";
import { Coiled } from "./coils.tsx";
import { SignTag, namesOn, signsListed, signsOf, signsOn, tagOf } from "./signs.tsx";
import type { Sign } from "./signs.tsx";
import { foePage, thingPage } from "./things.tsx";
import { PhoneSheet, SheetRoom } from "./phone/sheet.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { PHONE_CHIP_U } from "./phone/fight.tsx";

type Props = ViewProps<Shape>;

/**
 * On a plate everything is a glyph and a number in the plate's ink: its statuses and its after tag take the plate's own
 * ground for their chips, with no frame, as its marks already do. White chips framed on the night plate were edges the
 * figures' band counted (T7 r7 fixer, 2026-12-10, looker-screen 1); the after tag's arrow still says it is the Work's.
 */
export const ON_PLATE = { "--chip": "var(--plate)", "--chip-frame": "var(--plate)", "--on-chip": "var(--on-plate)" } as CSSProperties;

/**
 * A plate's own inks: its chips as ON_PLATE gives them, but the Guard shield (the shell's BlockShield, filled with the
 * chip's ink) in Guard's own blue with its number in the text ink, the one chip a plate holds in delve (no foe puts a
 * status on Wren, and a foe's statuses are on its line). In the plate's ink the shield was the plate's own colour, so
 * "10 123/123" read as one number and nothing said the 10 was Guard (T7 r9 p1 fixer, 2026-12-11, looker-screen 2;
 * L74). One shield a plate is a few edges in the figures' band, not the row of framed chips r7 took out.
 */
export const PLATE_INKS = { ...ON_PLATE, "--chip": "var(--game-ink-guard)", "--on-chip": "var(--game-ink-text)" } as CSSProperties;

/** A move lost, as its intent draws it. */
const LOST_INTENT = { chips: [{ glyph: "lost", n: null, times: 1, tip: LOST_LINE }], unread: false } as const;

/**
 * What the row as laid would leave of a foe once it has fired, before the foes act: its health, and its Guard when it
 * has any. Drawn only when it changes. Its words say the foes act after it (T7 r1 p1 fixer, 2026-12-09, looker-screen 15:
 * "After this Work" read as the turn's end, while Work's own words say the foes act in it). Wren's is `NextTag`.
 */
function AfterTag(props: { readonly figure: FigureId; readonly after: After; readonly r?: Rect; readonly u?: number; readonly won: boolean; readonly justIn?: boolean }) {
  const { hp, block, down, lost, hit, back, sent, guarded = 0, bite = 0, comes = 0, flees = false } = props.after;
  const arrived = useArrived(props.figure);
  const line = afterLine(props.after, props.won, props.justIn === true);
  const tip = useTip({ title: AFTER_TITLE, line });
  const u = props.u ?? 0.8;
  // At the last chip of a foe's status line, at its right, or at a waiting figure's plate foot. A phone's plate is one
  // row, so there it stands over its plate's right corner instead, and takes no press: the figure's column lists it
  // (verify-r1: at Wren's foot it covered her lights' chip; in a foe's line it wrapped under the plate, out of reach).
  const phone = useForm() === "phone";
  const where: CSSProperties = props.r === undefined ? { marginLeft: "auto" } : phone ? phoneTagAt(props.r) : tagAt(props.r);
  // Taking no press there, it is hidden from a finger's reading too: its column says it.
  const quiet = phone && props.r !== undefined;
  return (
    <span {...tip} role="img" aria-label={`${AFTER_TITLE}: ${flees ? "" : `${hp} health. `}${line}`} aria-hidden={quiet || undefined} className="display" style={{ ...where, ...tagStyle(u, phone ? 0 : READ), ...arrivedStyle(arrived) }}>
      <span aria-hidden="true">→</span>
      {/* The log's own word: the door and arrow of its glyph, after the tag's arrow, read as two arrows. */}
      {flees ? <span data-after-flees={props.figure} style={{ fontSize: "0.85em" }}>flees</span> : <span data-value-of={VALUE.afterHp(props.figure)}>{hp}</span>}
      {block > 0 && (
        <>
          <Glyph name="guard" size={Math.max(12, 16 * u)} />
          <span data-value-of={VALUE.afterBlock(props.figure)}>{block}</span>
        </>
      )}
      {/* 2026-12-22: Cracks are damage that waits, so the tag says what they take before the foe moves. A phone's tag has
          no room for it (the line over the plate took a third row, over the foe): there its bar and its column say it. */}
      {bite > 0 && !down && !quiet && (
        <span data-after-bite={props.figure} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
          <Glyph name="cracks" size={Math.max(12, 16 * u)} />
          <span>{`−${bite}`}</span>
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
      {/* 2026-12-22 (Buttress, and the deal Stop Hitting Yourself): what it is hit back for in the foes' turn. */}
      {back.length > 0 && !down && (
        <span data-after-back={props.figure} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
          <Glyph name={sent === true ? "guard" : "wall"} size={Math.max(12, 16 * u)} />
          <span>{`-${sum(back)}`}</span>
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

/** On a phone, the gap between a tag and the top of the plate it stands over. */
export const AFTER_OVER = 2;

/** Where a tag stands on a rect: at its foot, right-aligned, over the figures. */
const tagAt = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x + r.w - 4, top: r.y + r.h - 4, transform: "translate(-100%, -100%)", zIndex: "var(--z-live)" });

/** On a phone, where a tag stands on its plate: over its top's right corner, taking no press (its column lists it). */
const phoneTagAt = (r: Rect): CSSProperties => ({ ...tagAt(r), top: r.y - AFTER_OVER, pointerEvents: "none" });

/** A tag's chip at scale `u`: the plate's ground and ink, a display face. */
const tagStyle = (u: number, least: number): CSSProperties => ({ display: "inline-flex", alignItems: "center", gap: 3 * u, minHeight: 26 * u, boxSizing: "border-box", padding: `${1 * u}px ${5 * u}px`, fontSize: Math.max(18 * u, least), lineHeight: 1, background: "var(--plate)", color: "var(--on-plate)", border: `${1.5 * u}px solid var(--plate)`, borderRadius: 6 * u });

/**
 * Wren's tag (ADDENDUM-13 item 1, 2026-12-20; LN446, "a preview as accurate as the fight"): her health as her next turn
 * starts, the Work and then the foes' shown hits past her Guard and walls. It drew her health once the course fired,
 * before the foes act, and a tester read →70 as the turn's end and ended it at 69. With a foe in the dark acting the
 * number is the most she can have: it is drawn "≤", with the dark's mark, and its words say what it leaves out. When the
 * foes' shown hits fell her, it draws what they take (T7 r6 fixer, 2026-12-09, looker-first-timer F1).
 */
function NextTag(props: { readonly hero: Outcome["hero"]; readonly dark: number; readonly won: boolean; readonly r: Rect }) {
  const { hero, won } = props;
  const { dark, title, line } = nextSaid(hero, props.dark, won);
  const falls = won ? undefined : heroFalls({ hero, won });
  const arrived = useArrived(HERO);
  const tip = useTip({ title, line });
  // 2026-12-23, as asked: "'→ 0' is red and large."
  const last = hero.next <= 0, u = last ? 1.25 : 0.8;
  // On a phone it stands over her plate's top and takes no press, hidden from a finger's reading: her column lists it.
  const phone = useForm() === "phone";
  return (
    <span {...tip} role="img" aria-label={`${title}: ${dark > 0 ? "at most " : ""}${hero.next} health. ${line}`} aria-hidden={phone || undefined} className="display" style={{ ...(phone ? phoneTagAt(props.r) : tagAt(props.r)), ...tagStyle(u, phone ? 0 : READ), ...(last ? { color: INK.rose } : {}), ...arrivedStyle(arrived) }}>
      <span aria-hidden="true">→</span>
      {dark > 0 && <span data-after-most={HERO} aria-hidden="true">≤</span>}
      <span data-value-of={VALUE.afterHp(HERO)}>{hero.next}</span>
      {/* The foes in the dark that can still hit her (T7 r7 fixer, 2026-12-10, looker-first-timer F1). */}
      {dark > 0 && (
        <span data-after-dark={HERO} style={{ display: "inline-flex" }}>
          <Glyph name="unread" size={Math.max(12, 16 * u)} />
        </span>
      )}
      {falls !== undefined && (
        <span data-after-falls={HERO} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
          <Glyph name="hit" size={Math.max(12, 16 * u)} />
          <span data-value-of={VALUE.afterHit(HERO)}>{falls}</span>
        </span>
      )}
      {/* 2026-12-22 (Standing Stone): the Guard she starts that turn with. */}
      {hero.kept > 0 && falls === undefined && (
        <span data-after-kept={HERO} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u }}>
          <Glyph name="guard" size={Math.max(12, 16 * u)} />
          <span>{hero.kept}</span>
        </span>
      )}
    </span>
  );
}

/** Wren's tag's dark (none once the fight is won or she falls), its title and its words, as the tag and her phone column say them. */
const nextSaid = (hero: Outcome["hero"], dark: number, won: boolean): { readonly dark: number; readonly title: string; readonly line: string } => {
  const d = won || hero.next <= 0 ? 0 : dark;
  return { dark: d, title: won ? AFTER_TITLE : NEXT_TITLE, line: nextLine(hero, d, won) };
};

/** Wren's tag as a row of her column on a phone: its arrow, its title and its words, as the tag says them. */
export const nextListed = (hero: Outcome["hero"], dark: number, won: boolean): Listed => {
  const { title, line } = nextSaid(hero, dark, won);
  return { glyph: "", lead: "→", title, line };
};

/** Wren's tag's title, but on a Work that ends the fight: what she has when her next turn starts (ADDENDUM-13 item 1). */
export const NEXT_TITLE = "When your next turn starts";

/**
 * Wren's tag's words (ADDENDUM-13 item 1, 2026-12-20; LN446): her health as her next turn starts, then how the Work and
 * the foes' shown hits come to it. A Work that ends the fight says so, and never that the foes act (T7 r4 fixer,
 * 2026-12-09, looker-rules 5). Guard is said as what the course leaves her, with what it does (T7 r7 fixer, 2026-12-10,
 * looker-first-timer F4), and the snaps that cost her health in the Work (T7 r3 fixer, 2026-12-09, looker-first-timer
 * F8). `dark`: the foes in the dark that act, whose hits the number cannot count.
 */
export function nextLine(h: Outcome["hero"], dark: number, won: boolean): string {
  const snaps = h.snapped === 0 ? "" : h.snapped === 1 ? " A foe snaps back at you as the course fires." : ` Foes snap back at you ${h.snapped} times as the course fires.`;
  const guard = h.kept > 0 ? ` ${guardKeptLine(h.kept)}` : h.block > 0 ? ` ${GUARD_LINE}` : "";
  if (h.hp <= 0) return `You fall as the course fires.${snaps}`;
  if (won) return `${h.hp} health left.${snaps} This Work ends the fight.`;
  const head = h.next <= 0 ? "You fall before your next turn." : `${dark > 0 ? "At most " : ""}${h.next} health when your next turn starts.`;
  const course = ` The course leaves you ${h.hp} health${h.block > 0 ? ` and ${h.block} Guard` : ""}.${snaps}`;
  const foes = h.hits === 0 ? (dark > 0 ? " None of the foes you can see hits you." : " Then no foe hits you.") : h.struck === 0 ? " Then none of the foes' hits gets through to you." : h.next <= 0 ? ` Then the foes' hits take ${h.struck}, more than you have.` : ` Then the foes' hits take ${h.struck} of your health.`;
  return `${head}${course}${foes}${dark > 0 ? ` ${darkWords(dark)}` : ""}${guard}`;
}

/** An after tag's title: what the course as laid leaves once it fires (course.tsx titles a wall's the same). */
export const AFTER_TITLE = "Once the course fires";

/** A glyph's name, as Names prints it under a status chip (the shell's ChipFace). */
const glyphTitle = (g: string): string => (glyphTable as Readonly<Record<string, { readonly title: string }>>)[g]?.title ?? g;

/** A foe that flees as its boss falls, in words. */
const FLEES_LINE = "It flees as the boss falls, and the fight is won.";

/** A move's hits in words: "hits you for 9", "hits you 2 times for 6". */
export const hitWords = (hit: readonly HitPart[]): string => hit.map((h) => (h.times > 1 ? `hits you ${h.times} times for ${h.n}` : `hits you for ${h.n}`)).join(", then ");

/**
 * A foe's after tag's words: what the row leaves of it. A row that ends the fight says so, and never that the foes act
 * after it (T7 r4 fixer, 2026-12-09, looker-rules 5). A row that fells the last foe standing while a wave waits for the
 * cleared room says how many come in (T7 r5 fixer, 2026-12-09, looker-first-timer F2; the count, 2026-12-22). The course is called the course, as
 * the cards and Work call it (T7 r5 fixer, 2026-12-09, looker-first-timer F8: "your row" on every tag). Wren's are
 * `nextLine`'s.
 */
export function afterLine(a: After, won = false, justIn = false): string {
  // Guard is said as what it will be, never "left" of Guard the figure did not have (T7 r7 fixer, 2026-12-10,
  // looker-first-timer F4: "68 health and 6 Guard left." with no Guard before).
  const bites = won || a.bite === undefined || a.bite === 0 ? "" : a.bite >= a.hp ? ` Its Cracks take the last ${a.bite} as its turn starts, so it falls before it moves.` : ` Its Cracks take ${a.bite} more as its turn starts, before it moves.`;
  const left = `${a.hp} health left${a.block > 0 ? `, and ${a.block} Guard` : ""}.${bites}`;
  if (a.flees === true) return FLEES_LINE;
  if (a.down) return won ? "It falls, and the fight is won." : (a.comes ?? 0) === 0 ? "It falls before the foes act." : a.comes === 1 ? "It falls, and one more comes in." : `It falls, and ${a.comes} more come in.`;
  // 2026-12-22 (Buttress): the hits it takes back from the walls it strikes, in the foes' turn.
  const back = a.back.length === 0 || won ? "" : ` ${a.sent === true ? "What you stop of its move hits it back" : "It strikes your walls and is hit back"} ${a.back.length === 1 ? `for ${a.back[0]}` : `${a.back.length} times, for ${sum(a.back)} in all`}${sum(a.back) >= a.hp + a.block ? ", and falls" : ""}.`;
  // 2026-12-22 (Get Behind the Wall): Wren's Guard hits the front foe as her next turn starts.
  const guarded = won || (a.guarded ?? 0) === 0 ? "" : ` Then the Guard you have left hits it for ${a.guarded}.`;
  // A foe just in sits out the coming foes' turn (core rule 54), so what the course changes is its move after that (T7 r6
  // fixer, 2026-12-09, looker-rules 2: a wolf just in, under a light, read "It loses its move, so it does nothing when
  // the foes act", and the light took the move after).
  if (justIn && !won) return `${left} ${JUST_IN_LINE}${a.lost ? " It loses its move after that too." : a.hit !== null ? ` After that its move ${hitWords(a.hit)}.` : ""}`;
  if (bites !== "" && a.bite! >= a.hp) return left;
  if (a.lost) return `${left} It loses its move, so it does nothing when the foes act.${guarded}`;
  if (a.hit !== null) return `${left} Its move then ${hitWords(a.hit)}.${back}${guarded}`;
  return `${left}${won ? " This Work ends the fight." : ` The foes act after that.${back}${guarded}`}`;
}

/**
 * A foe's after tag as a row of its column on a phone: its arrow, its title and its words, said as the tag says them
 * (`afterLine`, with the same end and arrivals).
 */
export const afterListed = (a: After, won: boolean, justIn = false): Listed => ({ glyph: "", lead: "→", title: AFTER_TITLE, line: afterLine(a, won, justIn) });

/** Whether the Work as laid fells every foe standing and the fight goes on: a wave waiting for the cleared room comes in. */
export const clearsRoom = (after: Pick<Outcome, "won" | "foes"> | null): boolean => after !== null && !after.won && after.foes.length > 0 && after.foes.every((f) => f.down);

/** What the row as laid leaves of a foe, when that differs from what it has now: its move's hits when the row changes them. */
export type After = { readonly hp: number; readonly block: number; readonly down: boolean; readonly lost: boolean; readonly hit: readonly HitPart[] | null; readonly back: readonly number[]; readonly sent?: true; readonly guarded?: number; readonly bite?: number; readonly comes?: number; readonly flees?: true };

/**
 * What the Work as laid leaves of each foe, by its uid, the last to fall carrying how many of a waiting wave come in as
 * the room is cleared (`comes`).
 */
export function aftersOf(after: Outcome | null): ReadonlyMap<number, Outcome["foes"][number] & Pick<After, "comes">> {
  const last = clearsRoom(after) ? after!.foes.at(-1)!.uid : null;
  return new Map((after?.foes ?? []).map((f) => [f.uid, f.uid === last ? { ...f, comes: after!.came.length } : f]));
}

/** What Wren's tag says of the foes whose moves the dark hides, which act after the course fires: their hits are not in her number. */
export const darkWords = (n: number): string => (n === 1 ? "You can't see what the one in the dark will do, and if it hits you, you'll have less." : `You can't see what the ${n} in the dark will do, and if they hit you, you'll have less.`);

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

/** The digits an after tag draws past its arrow: health, what its Cracks take and their glyph (not on a phone, `bites`), what a Buttress hits it back for and its glyph, what Wren's Guard hits it for and its glyph, Guard and its glyph, a lost move's glyph, each changed hit, its times and its glyph. */
export const afterDigits = (a: After, bites = true): number =>
  (a.flees === true ? 5 : digitsOf(a.hp)) + (bites && !a.down && (a.bite ?? 0) > 0 ? 3 + digitsOf(a.bite!) : 0) + (a.back.length > 0 && !a.down ? 3 + digitsOf(sum(a.back)) : 0) + ((a.guarded ?? 0) > 0 && !a.down ? 3 + digitsOf(a.guarded!) : 0) + (a.block > 0 ? 2 + digitsOf(a.block) : 0) + (a.lost && !a.down ? 2 : 0) + ((a.comes ?? 0) > 0 ? 2 + digitsOf(a.comes!) : 0) + (a.hit !== null && !a.lost ? a.hit.reduce((n, h) => n + 2 + digitsOf(h.n) + (h.times > 1 ? 1 + digitsOf(h.times) : 0), 0) : 0);

/**
 * The ink of words drawn on a place's stage (a glyph's name under an intent, when Names is on). The print's Salt and
 * Noon Hall were pale grounds, where the page's pale words could not be read, and took the keyline (T7 r2 fixer,
 * 2026-12-09, looker-first-timer F5). The voxel plates are dark in all three places (the upper stage's mean lightness
 * 86, 86 and 92 of 255 in bg.meadow.night, bg.caves.stair and bg.oldcountry.hall), so every place takes the page's own
 * pale ink (T7 r9 fight unit, 2026-12-11).
 */
export const stageWordsInk = (_place: Place): string | undefined => undefined;

/**
 * What a foe's head is drawn from: its intent, the foot of its chips over its figure's head, the place's stage, how its
 * row is drawn beside its neighbours' (phone/fight.tsx `headRows`), and what a joined row's press opens on a phone.
 */
type HeadProps = { readonly sign?: Sign | null; readonly figure: FigureId; readonly intent: ReturnType<typeof foePlate>["intent"]; readonly p: { readonly x: number; readonly y: number }; readonly place: Place; readonly row?: HeadRow | undefined; readonly says?: { readonly words: TipWords; readonly rows: readonly Listed[]; readonly page: string | null } | undefined };

/** A foe's head: its intent's chips, or the unread stamp. */
function FoeHead(props: HeadProps) {
  const phone = useForm() === "phone";
  const u = props.row?.u ?? 1;
  return (
    <div data-head-of={props.figure} data-head-scale={u} style={{ position: "absolute", left: props.p.x, top: props.p.y, transform: "translate(-50%, -100%)", /* Over its head, though its plate goes under another's (`FoeParts`). */ translate: "0 calc(var(--foe-under, 0) * -1 * var(--foe-tall, 0px) - var(--foe-up, 0px))", zIndex: "var(--z-live)", color: stageWordsInk(props.place) }}>
      {props.row?.joined === true && props.says !== undefined ? (
        <JoinedHead figure={props.figure} intent={props.intent} u={u} says={props.says} />
      ) : (
        // On a phone each chip is a tap wide already: the row's gap set two foes' rows over each other (delve-merge, 2026-12-20).
        <IntentRow figure={props.figure} intent={props.intent} u={u} {...(phone ? { style: { gap: 0 } } : {})} />
      )}
      {/* What this Work makes of him, beside his move: a call, a light shaken loose, a foe he gets up (signs.tsx). On a
          phone the next foe's move stands there and covered it, so it hangs under his (2026-12-23). */}
      {props.sign != null && <SignTag sign={props.sign} phone={phone} style={{ position: "absolute", ...(phone ? { left: "50%", top: "100%", transform: "translateX(-50%)", marginTop: 2 } : { left: "100%", top: "50%", transform: "translateY(-50%)", marginLeft: 6 }) }} />}
    </div>
  );
}

/** A foe's intent too wide for its place on a phone: its marks on one plate, one press that opens its column's words. */
function JoinedHead(props: { readonly figure: FigureId; readonly intent: HeadProps["intent"]; readonly u: number; readonly says: NonNullable<HeadProps["says"]> }) {
  const tip = useTip(listedWords(props.says.words, props.says.rows), { acts: false, focusable: false, page: props.says.page });
  return <IntentRow figure={props.figure} intent={props.intent} u={props.u} joined={{ ...tip, ...listsAttrs(props.says.rows) }} />;
}

/** A foe's intent's marks as its row reckons them (phone/fight.tsx `headRows`); the unread stamp is one mark. */
export function headMarks(intent: HeadProps["intent"], names: boolean): HeadMark[] {
  if (intent === null) return [];
  if (intent.unread) return [{ digits: 0, hits: 0, name: names ? glyphTitle("unread").length : 0 }];
  return intent.chips.map((c) => ({ digits: digitsOf(c.n), hits: c.times > 1 ? digitsOf(c.times) : 0, name: names ? glyphTitle(c.glyph).length : 0 }));
}

/**
 * A foe's mark on the course, on its plate's paper: its glyph and its number, with no frame of its own (a frame round
 * each of four marks in every plate made the composed fights busier than the screens the owner accepted, L57).
 */
function MarkView(props: { readonly mark: Mark; readonly u: number; readonly named: boolean }) {
  const { mark: k, u } = props;
  // Its term's page in the wiki where its title names one ("Front 6": the front foe), on the desk: a phone lists it.
  const tip = useTip(k.tip, { page: useForm() === "phone" ? null : thingPage(k.tip.title) });
  // With Names on, each mark prints its glyph's name under it, as the intents' and the statuses' chips do (T7 r2 fixer,
  // 2026-12-09, looker-first-timer F5: only the intents and the seam took a name); the first of its kind on the stage
  // only (`namedFirst`).
  const labels = useSnap().shell.settings.labels && props.named, phone = useForm() === "phone";
  // A phone's text is never under 11 px (DESIGN 1.1; verify-r1: "Front" and "Dark" stood at 9 px under a foe's marks).
  const namePx = phone ? Math.max(PHONE.text, markNamePx(u)) : markNamePx(u);
  return (
    <span {...tip} role="img" aria-label={`${k.tip.title}. ${k.tip.line}`} data-mark={k.glyph} className="display" style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", padding: `0 ${2 * u}px`, lineHeight: 1, color: "var(--on-plate)" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 2 * u, minHeight: 26 * u, fontSize: Math.max(18 * u, phone ? 0 : READ) }}>
        <Glyph name={k.glyph} size={Math.max(12, 20 * u)} />
        {(k.does ?? []).map((g) => (
          <span key={g} data-does={g} style={{ display: "inline-flex" }}>
            <Glyph name={g} size={Math.max(12, 20 * u)} />
          </span>
        ))}
        {k.n !== null && <span>{k.n}</span>}
      </span>
      {labels && (
        <span className="small" data-label-of={k.glyph} style={{ fontSize: namePx, whiteSpace: "nowrap", textTransform: "none" }}>
          {markName(k.glyph)}
        </span>
      )}
    </span>
  );
}

/** The order a foe's line stands in: its statuses, then its marks; Ravenous, which only the caves' dark gives, right after the dark's own sign (2026-12-23). */
function lineOrder(statuses: readonly StatusChipModel[], marks: readonly Mark[]): readonly ({ readonly chip: StatusChipModel } | { readonly mark: Mark })[] {
  const dark = marks.findIndex((k) => k.glyph === "dark");
  const from = (c: StatusChipModel): boolean => dark >= 0 && c.glyph === "ravenous";
  const chips = (own: boolean) => statuses.filter((c) => from(c) === own).map((chip) => ({ chip }));
  return [...chips(false), ...marks.slice(0, dark + 1).map((mark) => ({ mark })), ...chips(true), ...marks.slice(dark + 1).map((mark) => ({ mark }))];
}

/** A foe's status line's items, as `FoeLine` draws them: its statuses and its marks (`lineOrder`), the count of the signs `folded` away, and what the row leaves of it, last. */
export function foeLineItems(statuses: readonly StatusChipModel[], marks: readonly Mark[], after: After | null, names: boolean, named: (glyph: GlyphName) => boolean = () => true, folded = false): LineItem[] {
  const tag = [...(folded ? [FOLD_ITEM] : []), ...(after === null ? [] : [chipItem(afterDigits(after))])];
  return [...lineOrder(statuses, marks).map((x) => ("chip" in x ? chipItem(digitsOf(x.chip.n), names ? glyphTitle(x.chip.glyph) : "") : markItem(digitsOf(x.mark.n), names && named(x.mark.glyph) ? markName(x.mark.glyph) : "", x.mark.does?.length))), ...tag];
}

/** The least scale a foe's line is read at: its signs 13 px. Its numbers stand at `READ` whatever it is. */
export const READ_SCALE = 0.65;

/** The signs a crowded line leaves to the foe's hover, the first to go first. None of them has a number. */
const FOLDS: readonly GlyphName[] = ["lit", "night", "front", "dark", "reach"];

/** The width of the "+2" that stands for the signs a line leaves out: how many there are (2026-12-23, as asked, in place of dots). */
const FOLD_ITEM: LineItem = (u, least = 0) => 4 * u + 1.2 * Math.max(18 * u, least);

/**
 * A foe's line as its plate holds it: the marks drawn, those left to its hover, and the scale. Its statuses, its numbers
 * and what the held card makes of it always stand. Regression (a fresh player, 2026-12-22): the Risen Stone's eight signs
 * stood in one row at half their size and could not be read.
 */
export function foeLineHeld(statuses: readonly StatusChipModel[], marks: readonly Mark[], after: After | null, line: Pick<Rect, "w" | "h">, names: boolean, named: (glyph: GlyphName) => boolean = () => true): { readonly shown: readonly Mark[]; readonly folded: readonly Mark[]; readonly u: number } {
  let shown = marks;
  let u = lineScale(foeLineItems(statuses, shown, after, names, named), line, names, READ);
  for (const glyph of FOLDS) {
    if (u >= READ_SCALE) break;
    if (!shown.some((k) => k.glyph === glyph)) continue;
    shown = shown.filter((k) => k.glyph !== glyph);
    u = lineScale(foeLineItems(statuses, shown, after, names, named, true), line, names, READ);
  }
  return { shown, folded: marks.filter((k) => !shown.includes(k)), u };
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
 * A phone's foe line on its room's foot (phone/fight.tsx `phoneFoeLine`: `w` the most it stands across, `y + h` its foot):
 * as wide and as tall as its chips are drawn, its rows growing up from the foot over the figure's feet, never down over
 * the plate. Regression (delve-merge verify-r1): drawn in the estimate's box, a row more than reckoned spilled down over
 * the plate's health in both browsers at every phone size.
 */
export function onFoot(r: Rect): CSSProperties {
  return { position: "absolute", left: r.x, top: r.y + r.h, width: "max-content", maxWidth: r.w, transform: "translateY(-100%)" };
}

/** The room between a foe's intent and its line's top on a phone. */
export const HEAD_OVER_LINE = LINE_GAP;

/**
 * Where a foe's intent stands on a phone, in its line's room (`onFoot` of `r`, as tall as the line's rows are drawn): its
 * chips' foot at `head`, over the figure's head, or over the line's top where the line's rows reach that high, `gap`
 * clear of them, up to `highest` (phone/fight.tsx `headFootLeast`: its press under the run bar), where it is drawn over
 * the line's top row. CSS's `bottom` takes its percentage of the room's height, the rows' as the browser lays them, so a
 * row more than reckoned lifts the intent with it. Regression (delve-merge verify-r2, blocking): the intent stood at its
 * figure's head alone, and a crawler's line of three rows at 750 by 340 lay over its "3x8", which read "x8".
 */
export function headOver(r: Rect, head: { readonly x: number; readonly y: number }, highest: number, gap = HEAD_OVER_LINE): CSSProperties {
  const foot = r.y + r.h;
  return { position: "absolute", left: head.x - r.x, bottom: `max(${foot - head.y}px, min(calc(100% + ${gap}px), ${foot - highest}px))`, width: 0, height: 0, pointerEvents: "auto" };
}

/** How many signs a crowded line leaves out, "+2": its hover lists them. */
function FoldedSigns(props: { readonly marks: readonly Mark[]; readonly u: number }) {
  const rows = chipsListed(null, [], props.marks);
  const tip = useTip(listedWords({ title: "Also", line: "" }, rows));
  return (
    <span {...tip} {...listsAttrs(rows)} data-folded role="img" aria-label={props.marks.map((k) => `${k.tip.title}. ${k.tip.line}`).join(" ")} className="display" style={{ padding: `0 ${2 * props.u}px`, minHeight: 26 * props.u, lineHeight: 1, fontSize: Math.max(18 * props.u, READ), color: "var(--on-plate)" }}>
      +{props.marks.length}
    </span>
  );
}

/**
 * A foe's status line, in its plate under its health: its statuses, then its marks on the course (the front one, lit or
 * in the dark, a night thing, what it snaps back for), at the scale that keeps them inside the plate (table.tsx
 * `lineScale`). The plate itself is drawn with no statuses.
 */
function FoeLine(props: { readonly figure: FigureId; readonly statuses: readonly StatusChipModel[]; readonly marks: readonly Mark[]; readonly named: (glyph: GlyphName) => boolean; readonly after: After | null; readonly plate: Rect; readonly won: boolean; readonly justIn: boolean; readonly tag?: After | null; readonly head?: HeadProps; readonly folded?: readonly Mark[] }) {
  const arrived = useArrived(props.figure);
  const folded = props.folded ?? [];
  const line = statusLine(props.plate);
  // What the row as laid leaves of it is the line's last chip, at its right: a tag at the plate's foot stood over the
  // marks (T7 r1 p1 fixer, 2026-12-09).
  // With Names on, each name under its glyph is counted in the line's scale, as the plate is taller by a names' line.
  const labels = useSnap().shell.settings.labels;
  // On a phone the line's chips are read in the figure's column (a tap there lists each by name, with its words), so
  // they take no press of their own, and stand no smaller than a phone's text.
  const phone = useForm() === "phone";
  // On a phone the line prints no names (phone/names.tsx; delve-merge verify-r3 C2): its rows are reckoned without them.
  const names = namesPrinted(labels, phone);
  const u = Math.max(lineScale(foeLineItems(props.statuses, props.marks, props.after, names, props.named, folded.length > 0), line, names, phone ? 0 : READ), phone ? PHONE_CHIP_U : 0);
  // On a phone the plate is one row with no room under its health: the line stands over its top edge, at the left of the
  // forecast's tag (`tag`, drawn over the right; phone/fight.tsx `phoneFoeLine`), its rows growing up.
  // A row is a name's line taller where Names prints one in it: under every status, under a mark only where it is named.
  const printed = names && (props.statuses.length > 0 || props.marks.some((k) => props.named(k.glyph)));
  const rowH = chipHeight(u) + (printed ? chipNamePx(u) + 1 : 0);
  const over = phone ? phoneFoeLine(props.plate, foeLineItems(props.statuses, props.marks, null, names, props.named).map((f) => f(u)), rowH, props.tag == null ? 0 : chipItem(afterDigits(props.tag, false))(0.8), LINE_GAP) : null;
  const quietNames = useQuietNames(phone);
  // A phone's foe with nothing on its line keeps its intent over its figure's head.
  if (phone && over === null) return props.head === undefined ? null : <FoeHead {...props.head} />;
  // With Names on, its intent over the line prints its name where the line's chips, a row each, never reach the stop
  // under the run bar a named intent keeps (phone/names.tsx `headNamed`; delve-merge verify-r3 C2).
  // A joined row prints none: its press lists each mark by name.
  const headName = props.head?.row?.joined !== true && (over === null || headNamed(labels, props.statuses.length + props.marks.length, rowH, LINE_GAP, HEAD_OVER_LINE, over.y + over.h - headFootLeast(true)));
  const items = (
    <span data-line-items={props.figure} style={{ display: "contents", pointerEvents: phone ? "none" : "auto" }}>
      {lineOrder(props.statuses, props.marks).map((x) =>
        "chip" in x ? <StatusChip key={`status-${x.chip.glyph}`} figure={props.figure} chip={x.chip} u={u} /> : <MarkView key={`mark-${x.mark.glyph}`} mark={x.mark} u={u} named={props.named(x.mark.glyph)} />,
      )}
      {folded.length > 0 && <FoldedSigns marks={folded} u={u} />}
      {props.after !== null && <AfterTag figure={props.figure} after={props.after} u={u} won={props.won} justIn={props.justIn} />}
    </span>
  );
  // The line's words are in the plate's ink: a status chip's name, printed under it with Names on, takes the ink of what
  // holds it, and on the page's ink it stood white on the plate's paper (T7 r3 fixer, 2026-12-09).
  // The line takes no pointer itself, only its chips do: over the plate's lower half it stood between the pointer and the
  // plate, so wherever no chip stood a hover there showed nothing (T7 r5 fixer, 2026-12-09, looker-screen 1).
  if (over === null)
    return (
      <div data-marks-of={props.figure} style={{ ...at(line), ...ON_PLATE, display: "flex", flexWrap: "wrap", alignContent: "flex-start", alignItems: "center", gap: LINE_GAP, color: "var(--on-plate)", zIndex: "var(--z-live)", pointerEvents: "none", ...arrivedStyle(arrived) }}>
        {items}
      </div>
    );
  // On a phone the line stands on its room's foot (`onFoot`), its rows first at the foot and growing up, and the foe's
  // intent stands in that room over the line's top wherever the rows reach its figure's head (`headOver`), drawn after
  // the line, so where the run bar stops it the intent is over the line's top row, not under it.
  return (
    <div data-line-room={props.figure} style={{ ...onFoot(over), zIndex: "var(--z-live)", pointerEvents: "none" }}>
      {labels && <style>{PHONE_QUIET_CSS + PHONE_HEAD_QUIET_CSS}</style>}
      <div data-marks-of={props.figure} aria-hidden {...quietNames} style={{ ...ON_PLATE, display: "flex", flexWrap: "wrap-reverse", alignItems: "center", gap: LINE_GAP, color: "var(--on-plate)", background: "var(--plate)", borderRadius: 5, ...arrivedStyle(arrived) }}>
        {items}
      </div>
      {props.head !== undefined && (
        <div data-head-room={props.figure} {...(labels && !headName ? { [HEAD_QUIET]: "" } : {})} style={headOver(over, props.head.p, headFootLeast(headName))}>
          <FoeHead {...props.head} p={{ x: 0, y: 0 }} />
        </div>
      )}
    </div>
  );
}

/**
 * A figure's hover: over the picture on the stage, who it is, its health and what it will do (T7 r1 p1 fixer, 2026-12-09,
 * looker-rules 10: Wren, the wolves and the Thaw had no tooltip, though their plates did). It takes no press and no drop.
 */
function FigureTip(props: { readonly figure: FigureId; readonly r: Rect; readonly words: TipWords; readonly quiet?: boolean; readonly page?: string | null; /** A foe's, whose edge catches the light, with a tick: its name (answers.ts `foeTouched`). Absent while a card is held, which has its own look. */ readonly answers?: string | undefined }) {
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
  return <span {...tip} {...pointer} data-touched={answers} data-figure-tip={props.figure} role="img" aria-label={props.words.title} aria-hidden={props.quiet === true || undefined} style={{ ...at(props.r), zIndex: 1, ...(props.quiet === true ? { pointerEvents: "none" } : {}) }} />;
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

/**
 * A foe's figure's hover: who it is, its health, what it will do, the move named once (table.tsx `intentLine`), and its
 * moves in order where the game shows them, the next one named while it can be read (`movesLine`; ask T3-moves-order).
 * Its plate says the same (table.tsx `foeSaid`, the plate's `tip`; LN158).
 */
export function foeWords(name: string, hp: number, maxHp: number, intent: IntentView | null, hidden: boolean, justIn = false, moves?: MovesView, asks = "", enemy?: EnemyId): TipWords {
  return foeSaid(name, hp, maxHp, intent, hidden, justIn, moves, asks, enemy);
}

/** A figure's box on the stage: its height up from its feet, as wide as its picture stands. */
export const figureBox = (f: { readonly feet: { readonly x: number; readonly y: number }; readonly height: number }, aspect: number): Rect => {
  const w = f.height * aspect;
  return { x: f.feet.x - w / 2, y: f.feet.y - f.height, w, h: f.height };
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
export function waitingWords(t: Waiting, won: boolean, clears = false, came: Came | null = null, held = false, ahead: string | null = null, joins: Heavier | null = null): string {
  if (won && t.from === "noise" && came !== null) return `This Work takes the boss down to ${t.low?.hp ?? 0} health or less, so it steps in front of him then, and the fight ends as he falls.`;
  if (won && t.from === "noise" && ahead !== null) return `The course as laid ends the fight first, so it goes on ahead${aheadWords(ahead, joins, `, with ${t.hp} health${t.rise > 0 ? `, each hit ${t.rise} harder` : ""}`)}`;
  if (won) return "The course as laid ends the fight, so it never comes in.";
  if (t.second !== undefined) return `${t.hp} health.${t.second.opens === null ? "" : ` It opens with ${t.second.opens}.`}`;
  if (t.from === "wave") return `It comes in at the end of this turn, once the foes have acted, with ${t.hp} health.`;
  // A wave that waits for the cleared room (T7 r5 fixer, 2026-12-09, looker-rules 3, looker-first-timer F2), and what
  // the rest of the Work does to it once in (A4 carry, 2026-12-19; ADDENDUM 10 item 4).
  if (t.from === "cleared") {
    // "Next turn" is the last it can wait for: a turn sooner the fight's own tell says so.
    const latest = t.within === undefined ? "" : t.within === 2 ? ", or at the end of the next turn" : `, or within ${t.within} turns`;
    if (!clears) return `It comes in once every foe in the room has fallen${latest}, with ${t.hp} health.`;
    const then = `This Work fells every foe in the room, so it comes in then, with ${t.hp} health`;
    if (came === null || came.struck === 0) return `${then}.`;
    if (came.flees === true) return FLEES_LINE;
    return came.down ? `${then}, and the rest of the Work fells it too.` : `${then}, and the rest of the Work hits it for ${came.struck}: ${came.hp} health left.`;
  }
  // The Work as laid brings the boss down to his notch (2026-12-23, as asked: "in the forecast he steps in where he will").
  if (came !== null) {
    const then = `This Work takes the boss down to ${t.low?.hp ?? 0} health or less, so it steps in front of him then, with ${t.hp} health`;
    return came.struck === 0 ? `${then}. It does not act this turn.` : came.down ? `${then}, and the rest of the Work fells it too.` : `${then}, and the rest of the Work hits it for ${came.struck}: ${came.hp} health left.`;
  }
  return `${held ? "Held back a turn, it" : "It has waited here for you, and it"} ${t.waited === "boss" ? "steps in front of him" : "comes in"} ${t.turns <= 1 ? "next turn" : `in ${t.turns} turns`}${t.low === undefined ? "" : `, or as soon as he is down to ${t.low.hp} health`}, with ${t.hp} health${t.rise > 0 ? `, each hit ${t.rise} harder` : ""}.`;
}

/** A chip on the stage with Names on: its name on a plate in the tooltip's inks, read on any ground the stage has. */
const NAMED_ON_STAGE: CSSProperties = { background: "var(--tip)", color: "var(--on-tip)", borderRadius: 6, padding: "0 2px 2px" };

/**
 * A figure waiting past the light, its chip over its head: what it is, and its health. It waits for its figure. Beside the
 * chip, where the Work as laid brings it in and strikes it, what the Work leaves of it, short of the rim's right edge.
 * Regression (a player's notes on a Hard run, 2026-12-22): the forecast stood at its feet, where another figure stood in
 * front of it, so a wolf of 103 read "→ 124".
 */
function Told(props: { readonly t: Waiting; readonly p: { readonly x: number; readonly y: number }; readonly right: number; readonly line: string; readonly came: Came | null; readonly quiet: boolean; readonly held: boolean }) {
  const { t, came } = props;
  const arrived = useArrived(t.id);
  const names = useSnap().shell.settings.labels, phone = useForm() === "phone";
  const when = t.second !== undefined ? `turn ${t.second.turn}` : t.from === "cleared" ? "then" : null;
  return (
    <div data-waiting={t.id} aria-hidden={props.quiet || undefined} style={{ position: "absolute", left: props.p.x, top: props.p.y, display: "flex", alignItems: "flex-start", gap: 3, transform: `translate(min(-50%, calc(${props.right - props.p.x}px - 100%)), -100%)`, zIndex: "var(--z-live)", ...arrivedStyle(arrived), ...(props.quiet ? { pointerEvents: "none" } : {}) }}>
      {/* A wave comes once the foes standing have fallen, and the noise's in its own time: one word tells the two apart. */}
      <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
        {t.second !== undefined && <span data-second={t.id} aria-hidden="true" className="small" style={{ ...NAMED_ON_STAGE, padding: "0 4px", whiteSpace: "nowrap" }}>{t.name}</span>}
        <Chip glyph="arrive" {...(when === null ? {} : { lead: <span style={{ fontSize: phone ? "0.85em" : READ, marginRight: 2, whiteSpace: "nowrap" }}>{when}</span> })} n={t.hp} field={valueField.hp(t.id)} tip={toldWords(t, props.line)} u={0.8} {...(names ? { style: NAMED_ON_STAGE } : {})} />
      </span>
      {/* As a foe standing shows it (ADDENDUM 10 item 4). */}
      {came !== null && came.struck > 0 && <AfterTag figure={t.id} after={{ hp: came.hp, block: came.block, down: came.down, ...(came.flees === true ? { flees: true as const } : {}), lost: false, hit: null, back: [] }} won={false} justIn />}
      {((t.from !== "cleared" && t.second === undefined) || props.held) && (
        // Over the health and not beside it: the rim is the screen's edge on a phone, and cut the number off (2026-12-22).
        // 2026-12-23, as asked: the one on its way has "the count of turns", since the one asleep in the rock may have the same health. One whose
        // sign says its turn needs none, and the count lay over the sign of who waits beside him.
        <div {...(props.held ? { "data-held-back": t.id } : {})} style={{ position: "absolute", left: "50%", bottom: "100%", transform: "translateX(-50%)", marginBottom: 2, display: "flex", gap: 2, whiteSpace: "nowrap" }}>
          {t.from !== "cleared" && t.second === undefined && <span data-turns={Math.max(1, t.turns)} aria-hidden="true" className="display" style={{ padding: "1px 5px", borderRadius: 4, fontSize: phone ? 13 : READ, lineHeight: 1.15, background: "var(--game-ink-coal)", color: "var(--paper)" }}>{t.turns <= 1 ? "1 turn" : `${t.turns} turns`}</span>}
          {props.held && <Chip glyph="waits" lead={<span aria-hidden="true">+</span>} n={1} tip={toldWords(t, props.line)} u={0.7} {...(names ? { style: NAMED_ON_STAGE } : {})} />}
        </div>
      )}
    </div>
  );
}

/** He who waits with the boss, at his notch on the boss's bar. */
const waitsHere = (t: Waiting): { readonly title: string; readonly line: string } => ({ title: `${upperFirst(an(t.name))} waits with him`, line: waitingWords(t, false) });

/** A waiting figure's chip's words: what is coming, and when. */
const toldWords = (t: Waiting, line: string): TipWords => ({ title: t.second === undefined ? `${upperFirst(an(t.name))} is coming` : t.name, line });

/** The rim's column's title on a phone, whose tap lists each figure waiting past the light and what the noise wakes. */
export const RIM_TITLE = "Past the light";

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
  const names = useSnap().shell.settings.labels;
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
    return [{ t, f, came, line, held, figure: t.second !== undefined ? line : [`It waits past the light. ${line}`, page === null ? null : movesLine(movesOfKind(page.inner, t.enemy), false)].filter((x) => x !== null).join(" ") }];
  });
  const rows: Listed[] = !phone ? [] : told.map((x): Listed => ({ glyph: "arrive", title: toldWords(x.t, x.line).title, n: x.t.second === undefined ? x.t.hp : null, line: x.figure }));
  return (
    <>
      {rows.length > 0 && <PhoneColumn figure={"rim" as FigureId} r={l.rim} words={{ title: RIM_TITLE, line: "" }} rows={rows} rim />}
      {told.map(({ t, f, came, line, held, figure }) => {
        const r = figureBox(f, figureAspect(look.figureArt(t.enemy)));
        // Its figure has a hover too, as every figure does (T7 r2 fixer, 2026-12-09, looker-rules 8).
        return (
          <span key={t.id}>
            <FigureTip figure={t.id} r={r} words={{ title: t.name, line: figure }} quiet={phone} />
            <Told t={t} p={f.intent} right={l.rim.x + l.rim.w} line={line} came={came} quiet={phone} held={held} />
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
export const STAGE_LINE_MS = 6000;

/** The room an opening keeps from what it must not cover, and its padding. */
const OPENING_GAP = 8;
const OPENING_PAD = { x: 24, y: 8 } as const;
/** The size of the line over the title ("Act two"), and the gap under it. */
const OPENING_OVER = { px: 16, gap: 4 } as const;
/** The title's size at most and at least. */
const OPENING_PX = { most: 40, least: 18 } as const;
/** A capital's width in the display face, as a share of its size: generous, so a title measured by it never runs wider. */
const CAP_EM = 0.78;

/**
 * The room a fight's opening stands in: across the stage under every foe's intent and over every plate, from the page's
 * left edge to the rim of the light. Only figures stand there, never a number or a control (T7 r4 fixer, 2026-12-09,
 * looker-screen 1, looker-rules 6, looker-first-timer F6: centred near the stage's top, the card lay over the front foe's
 * intent, the first turn's one reading, for its 3.2 s).
 */
export function openingRoom(l: FightLayout): Rect {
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
export const openingShares = (l: FightLayout, o: Pick<Opening, "over" | "title">): boolean => openingRoom(l).h >= openingBox(l, o).h + OPENING_GAP + LINE_H;

/**
 * The opening's box in its room, and the size its title is set at: the largest that fits, up to 40. Centred, or at the
 * room's top where a line stands at its foot (`line`, `openingShares`).
 */
export function openingBox(l: FightLayout, o: Pick<Opening, "over" | "title">, line = false): Rect & { readonly px: number } {
  const room = openingRoom(l);
  const over = o.over === null ? 0 : OPENING_OVER.px + OPENING_OVER.gap;
  const chars = Math.max(o.title.length, o.over === null ? 0 : (o.over.length * OPENING_OVER.px) / OPENING_PX.most);
  const byW = (room.w - 2 * OPENING_PAD.x) / (chars * CAP_EM);
  const byH = room.h - 2 * OPENING_PAD.y - over;
  const px = Math.max(OPENING_PX.least, Math.floor(Math.min(OPENING_PX.most, byW, byH)));
  const w = Math.ceil(Math.max(o.title.length * CAP_EM * px, o.over === null ? 0 : o.over.length * CAP_EM * OPENING_OVER.px) + 2 * OPENING_PAD.x);
  const h = Math.ceil(px + over + 2 * OPENING_PAD.y);
  return { x: Math.round(room.x + (room.w - w) / 2), y: Math.round(line ? room.y : room.y + (room.h - h) / 2), w, h, px };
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
export function openingSky(l: FightLayout, o: Pick<Opening, "over" | "title">, figures: readonly Rect[]): (Rect & { readonly px: number }) | null {
  const y = l.stage.y + OPENING_GAP, foes = l.figures.slice(1), h = Math.min(...foes.map((f) => f.intent.y)) - HEAD_H - y;
  const b = openingBox(l, o);
  if (b.px < SKY_PX) return null;
  if (b.h <= h) return { ...b, y: Math.round(y + (h - b.h) / 2) };
  const room = openingRoom(l), tall = { x: room.x, y, w: room.w, h: room.y + room.h - y };
  const gap = widestGap(tall, [...figures, ...foes.map((f) => ({ x: f.intent.x - HEAD_W, y: f.intent.y - HEAD_H, w: 2 * HEAD_W, h: HEAD_H }))]);
  return gap.w - 2 * OPENING_GAP < b.w ? null : { ...b, x: Math.round(gap.x + (gap.w - b.w) / 2), y: Math.round(y + OPENING_GAP + HEAD_H / 2) };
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
  const { on, b } = useMemo(() => {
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
      <span style={{ fontSize: b.px, lineHeight: lead }}>{props.opening.title}</span>
    </div>
  );
}

/** The least width a stage's line is given between figures; where no gap is as wide, it takes the opening's whole room. */
export const LINE_LEAST = 200;

/**
 * The room a stage's line stands in: the opening's room (`openingRoom`), narrowed to the widest stretch of it that no
 * figure stands across, so the line never stands over a figure (G2 r1 p1, looker-screen 4: at the room's foot the
 * Mason's and the King's lines stood across their own lower legs at every size). Where no stretch is `LINE_LEAST` wide,
 * the whole room.
 */
export function lineRoom(l: FightLayout, figures: readonly Rect[]): Rect {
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
export function stageLineOf(o: DelveObs): { readonly by: string | null; readonly text: string } | null {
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
 * A pile: its glyph and its number, blank (never 0) before the fight has dealt; its words a tooltip. The draw and discard
 * piles open a drawer of their cards when pressed (T7 r6 fixer, 2026-12-09, looker-first-timer F10: a press on either
 * showed its tooltip, never its cards).
 */
function Pile(props: { readonly glyph: string; readonly n: number | null; readonly title: string; readonly line: string; readonly field?: string; readonly zone: string; readonly r: Rect; readonly open?: { readonly control: string; readonly go: () => void } }) {
  // A pile opens its drawer only while it holds a card: the discard pile is shuffled into the draw at every turn's draw,
  // so it was empty whenever a player could press it, and its drawer never showed a card (T7 r7 fixer, 2026-12-10,
  // looker-screen 2: a part not built is absent, never a dead control).
  const open = props.n !== null && props.n > 0 ? props.open : undefined;
  const tip = useTip({ title: props.title, line: open === undefined ? props.line : `${props.line} Press it to see its cards.` });
  const label = props.n === null ? props.title : `${props.title} ${props.n}`;
  // Three in a row under a narrow window's Work (table.tsx `fightLayout`) stand smaller.
  const small = props.r.w < 60;
  const body = (
    <>
      <Glyph name={props.glyph} size={small ? 18 : 26} />
      {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={props.field}>{props.n}</span>}
    </>
  );
  const style: CSSProperties = { ...at(props.r), display: "inline-flex", alignItems: "center", gap: small ? 2 : 6, fontSize: small ? 17 : "var(--fs-xl)" };
  if (open === undefined)
    return (
      <span {...tip} data-zone={props.zone} role="img" aria-label={label} className="display" style={style}>
        {body}
      </span>
    );
  return (
    <button type="button" {...tip} data-zone={props.zone} data-control={open.control} aria-label={label} className="display" onClick={open.go} style={{ ...style, padding: 0, minHeight: 0, minWidth: 0, border: "none", background: "transparent", color: "inherit", justifyContent: "flex-start" }}>
      {body}
    </button>
  );
}

/** How far a hand card rises when picked up, and the layer a card under the pointer or picked up stands on over the fan. */
const LIFT = 12;
/** How far it stirs under the pointer (2026-12-23, as asked: "the card in the hand"), its place left where it was. */
const STIRS = 7;
const OVER_FAN = 100;

/**
 * A hand card's box: in the fan at its place and layer; under the pointer it stands over the fan, whole, and picked up it
 * rises too (T7 r1 p1 fixer, 2026-12-09, looker-screen 13: a hand of ten at 1024 by 768 hid the right end of every card,
 * its name and its numbers, and a hover did not bring it forward). A card under the pointer does not rise, so it never
 * slides out from under the pointer.
 */
export function handCardBox(r: Rect, z: number, aimed: boolean, over: boolean, full: { readonly w: number; readonly h: number } = r, order: number | null = null): CSSProperties {
  // A card a crowded fan draws smaller is laid out at its full size and scaled down, so its name and its numbers fit as
  // they do on a card at full size (T7 r2 fixer, 2026-12-09: drawn 84 px wide, "Swing Through" and "Read the Grain" were
  // cut and "Lampstone" broke inside the word). Under the pointer it stands at its full size.
  const k = over ? 1 : r.w / full.w;
  const scaled: CSSProperties = full.w === r.w ? {} : { transform: `scale(${Math.round(k * 1000) / 1000})`, transformOrigin: "50% 100%" };
  const dx = (r.w - full.w) / 2;
  const dy = r.h - full.h;
  return { position: "absolute", left: r.x + dx, top: r.y + dy - (aimed ? LIFT : order === null ? 0 : LIT_RISE), width: full.w, height: full.h, zIndex: over || aimed ? OVER_FAN + z : z, transition: `top var(--t-fast) ${litDelay(order ?? 0)}, transform var(--t-fast)`, ...scaled };
}

/** A hand card: dragged onto a block to lay it, or pressed to pick it up for a block's press. Its sentence is its tooltip. */
/**
 * The keys that pick a focused hand card up, as a click does: then Tab reaches each block that takes it, and Enter lays
 * it there (T7 r7 fixer, 2026-12-10, looker-screen 4: by keyboard no hand card took focus, and the one fight action a
 * keyboard reached was a Work with nothing laid).
 */
export const PICK_KEYS: ReadonlySet<string> = new Set(["Enter", " "]);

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
 * A hand card, drawn with its peek (peek.tsx `Peekable`; G2): a right-click or a long press shows it raised, above it,
 * clear of the hand's other cards; the card stays the control it was, and nothing on the course moves (L143).
 */
function HandCard(props: { /** Whether it is a card more than the last fight dealt, just come. */ readonly more: boolean; readonly faced: Faced; readonly ahead?: string | undefined; readonly chips: readonly LeftChip[]; /** Its place among the cards the row as laid fires from the hand, from 0; null for one that stays. */ readonly order: number | null; readonly firing: boolean; readonly card: CardFaceView; readonly o: Observation; readonly r: Rect; readonly full: { readonly w: number; readonly h: number }; readonly z: number; readonly aimed: boolean; readonly can: boolean; readonly says: Says | null; readonly onDown: ((e: PointerEvent<HTMLDivElement>) => void) | undefined; readonly onPick: () => void }) {
  const tip = useSaid(props.faced.said);
  const [over, setOver] = useState(false);
  const moves = useMoves();
  return (
    <div
      {...tip}
      {...(props.says === null ? {} : saysAttrs(props.says))}
      role="button"
      aria-label={props.faced.face.title}
      aria-pressed={props.aimed}
      data-hand-card={props.faced.face.uid}
      onKeyDown={(e) => {
        if (!PICK_KEYS.has(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
        e.preventDefault();
        const uid = props.faced.face.uid;
        props.onPick();
        // Picked up, the keyboard goes to the first block that takes it.
        requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-region="course"] [data-action-key^="lay:${uid}@"]`)?.focus());
      }}
      onPointerEnter={(e) => {
        tip.onPointerEnter(e);
        if (e.pointerType === "mouse") setOver(true);
      }}
      onPointerLeave={(e) => {
        tip.onPointerLeave(e);
        setOver(false);
      }}
      data-hand-fires={props.firing ? "" : undefined}
      data-tip-clear=""
      data-tip-through=""
      {...(props.more ? { "data-hand-more": "" } : {})}
      style={{ ...handCardBox(props.r, props.z, props.aimed || props.firing, over, props.full, props.order), ...(props.more && moves ? { animation: MORE_COMES } : {}) }}
    >
      {/* The card stirs under the pointer; the place that answers it stands, so it never slides out from under it. */}
      <div data-hand-stirs="" style={{ position: "relative", width: "100%", height: "100%", borderRadius: 9, transition: "transform var(--t-fast) ease-out, box-shadow var(--t-fast) ease-out", ...(over && moves && !props.aimed ? { transform: `translateY(${-STIRS}px)`, boxShadow: `0 ${STIRS}px 0 -1px rgb(0 0 0 / 0.28)` } : {}) }}>
      {props.order !== null && <LitRing order={props.order} radius={9} />}
      {props.chips.length > 0 && (
        <span className="row" style={{ position: "absolute", left: 2, bottom: "calc(100% - 4px)", alignItems: "flex-end", gap: 3, zIndex: 1, pointerEvents: "none" }}>
          <LeftChips chips={props.chips} u={0.8} />
        </span>
      )}
      <Peekable card={props.card} uid={props.faced.face.uid} o={props.o} w={props.full.w} h={props.full.h} side="above">
        <Card face={props.faced.face} {...(props.ahead === undefined ? {} : { ahead: props.ahead })} w={props.full.w} h={props.full.h} zone={ZONE.hand} kindWord={false} playable={props.can} selected={props.aimed || props.firing} textLeast={props.full.w > HAND_WIDEST ? HAND_WORDS : undefined} onPointerDown={props.onDown} onClick={props.onPick} />
      </Peekable>
      </div>
    </div>
  );
}

/**
 * A press on a hand card: it picks the card up for a block's press, or lets go of it if it is held; a card no block takes
 * is not picked up, and the course's words say why (T7 r2 fixer, 2026-12-09, looker-first-timer F7).
 */
export function pressCard(turn: CourseTurn | null, aim: number | null, uid: number): { readonly msg: { readonly t: "drop" } | { readonly t: "aim"; readonly card: number } } | { readonly why: string } {
  if (aim === uid) return { msg: { t: "drop" } };
  const why = laysNowhere(turn, uid);
  return why === null ? { msg: { t: "aim", card: uid } } : { why };
}

/**
 * The shown line under the course when a block refuses a card: the course's own words. `point`: where a card let go away
 * from every block was let go, in design px, where its line stands instead (ADDENDUM-12 part 4, 2026-12-19).
 */
export type Refusal = { readonly why: string; readonly at: number; readonly n: number; readonly point?: { readonly x: number; readonly y: number } };

const REFUSAL_MS = 2600;
const REFUSAL_W = 300;

/**
 * What says a refusal: the line by the block, and the tooltip then open shut, so the two do not stack. T7 r11 fixer
 * (2026-12-11, looker-first-timer F6): at 1024 by 768, the Lampstone dropped on a block the Drystone Wall held, the
 * block's tooltip, opened as the card was dragged over it and saying the same, stood over the line and left "...ock 1"
 * of it.
 */
export function refuser(set: (f: (r: Refusal | null) => Refusal) => void): (why: string, block: number, point?: { readonly x: number; readonly y: number }) => void {
  return (why, block, point) => {
    tips.clear();
    // A whole sentence, whatever words came (ask A1-refusal-stop): the course's are made whole where a turn reads them.
    set((r) => ({ why: wholeSentence(why), at: block, n: (r?.n ?? 0) + 1, ...(point === undefined ? {} : { point }) }));
  };
}

/** How far over the point a card was let go its line stands, in design px: clear of the card flying back from there. */
const AWAY_LIFT = 44;

/**
 * Where a refusal's words stand: over the forecast's row, centred on the block, kept inside the page; a card let go away
 * from every block, over the point it was let go at, kept inside the page under the run bar.
 */
function refusalBox(l: FightLayout, r: Refusal): { readonly left: number; readonly top: number; readonly width: number } {
  const mid = r.point?.x ?? l.course.x + r.at * (l.course.block + l.course.gap) + l.course.block / 2;
  const top = r.point === undefined ? l.course.y - 4 : Math.max(8, Math.min(r.point.y - AWAY_LIFT, l.size.h - 48));
  return { left: Math.max(16, Math.min(mid - REFUSAL_W / 2, l.size.w - 16 - REFUSAL_W)), top, width: REFUSAL_W };
}

/**
 * ADDENDUM-12 part 4 (2026-12-19; ADDENDUM-11's gap): what a hand card let go away from every block says, where it was
 * let go: the course's own words where it can be laid on no block this turn, else where it goes. Regression: it flew back
 * to the hand with no word.
 */
export const AWAY_LINE = "Lay it on a block of the course.";
export const awayWords = (turn: CourseTurn | null, uid: number): string => laysNowhere(turn, uid) ?? AWAY_LINE;

/**
 * Watches the page's drag for a hand card let go away from every block and outside the hand, which the shell flies back
 * without asking the page (drag.ts `startDrag`: a drop on no target never reaches `onDrop`), and calls `say` with the card
 * and the point it was let go at. A drop a block refused (its `onDrop` said why) and a card put back on the hand say
 * nothing here. Returns its unsubscribe.
 */
export function watchAway(store: DragStore, hand: () => Rect | null, say: (uid: number, point: { readonly x: number; readonly y: number }) => void): () => void {
  let last: DragState | null = null;
  let seen = store.getBack()?.id ?? 0;
  return store.subscribe(() => {
    const s = store.get();
    if (s !== null) {
      last = s;
      return;
    }
    const back = store.getBack();
    if (back === null || back.id === seen) return;
    seen = back.id;
    const was = last;
    last = null;
    if (was === null || was.over !== null || was.from !== ZONE.hand) return;
    const h = hand();
    if (h !== null && h.w > 0 && was.x >= h.x && was.x <= h.x + h.w && was.y >= h.y && was.y <= h.y + h.h) return;
    say(was.uid, { x: was.x, y: was.y });
  });
}

/**
 * What a card dropped on the page does (table.tsx `letGo`): on a block that takes it, it is laid or moved there (`act`),
 * and a laid card off the course goes back to the hand; on a block that refuses it, the course's words say why (`say`);
 * a hand card anywhere else, nothing. `turn` is read at the drop, so a drop that lands after the
 * model it began on reads the newest turn.
 */
export function dropper(turn: () => CourseTurn | null, act: (key: ActionKey) => void, say: (why: string, block: number) => void): (held: Held) => "taken" | "none" {
  return (held) => {
    const t = turn();
    const r = t === null ? null : letGo(t, held);
    if (r === null) return "none";
    if ("key" in r) {
      act(r.key);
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
function useDropKey(m: Model): ActionKey | null {
  const read = (): ActionKey | null => {
    const d = drags.get();
    const turn = m.obs?.turn ?? null;
    const r = d === null || turn === null ? null : letGo(turn, d);
    return r !== null && "key" in r ? r.key : null;
  };
  return useSyncExternalStore(drags.subscribe, read, () => null);
}

/** A hand card dragged is under the pointer, and one nothing took is on its way home: its place in the hand is kept, faint, until it lies there, so the card is seen in one place. A phone's tab writes its own opacity. */
export function LiftedFromHand() {
  const away = () => (drags.get() ?? drags.getBack())?.uid ?? null;
  const uid = useSyncExternalStore(drags.subscribe, away, away);
  return uid === null ? null : <style>{`[data-zone="${ZONE.hand}"] [data-card-uid="${uid}"] { opacity: 0.3 !important; }`}</style>;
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

/** The least a held card is drawn at over a block: its name and its marks read, and on a phone it leaves the hero's forecast in sight. */
const HELD_LEAST = { w: 84, h: 80 } as const;

/**
 * A laid card a finger lifts, as it is held: above the finger, which hides none of it and the row none of its cards, at a
 * size its face reads at, held at the same share of its width as it was taken (`letGo` reads its place from that). `x` is
 * the finger's.
 */
export function overFinger(card: Rect, x: number): Rect {
  const w = Math.max(card.w, HELD_LEAST.w);
  const h = Math.max(card.h, HELD_LEAST.h);
  return { x: x - ((x - card.x) / card.w) * w, y: card.y - h, w, h };
}

/**
 * The fight's page. No text on it is selected by a drag: a drag that began between two hand cards selected the page's
 * words, and Work and the piles stayed lit until the next click (T7 r1 p1 fixer, 2026-12-09, looker-first-timer F11).
 */
const FIGHT: CSSProperties = { position: "absolute", inset: 0, userSelect: "none", WebkitUserSelect: "none" };

/**
 * On a phone a card's sheet stands over the bar and the stage, the course and the hand left live under it: what it covers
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

/**
 * The ground's cut face under the stage, from the stage's foot to the page's, in the place's strata (packet sections 3
 * and 4): the page behind the plates, the course and the hand, its blocks the plate's own size (T7 r9 integrator,
 * 2026-12-11, the look unit's `cutFace`, which no page drew: the fight stood on the run bar's flat slab).
 */
function CutFace(props: { readonly place: Ground; readonly l: FightLayout }) {
  const { l } = props;
  const top = l.stage.y + l.stage.h;
  const w = l.size.w;
  const h = Math.max(0, l.size.h - top);
  const block = cutFaceBlock(l.stage);
  const svg = useMemo(() => cutFace(props.place, block)({ w, h }), [props.place, block, w, h]);
  return (
    <div data-region="ground" aria-hidden="true" style={{ position: "absolute", left: 0, top, width: w, height: h, pointerEvents: "none" }}>
      <div dangerouslySetInnerHTML={{ __html: svg }} />
      {/* The hall's lamps go out over it as well (skin/theatre.tsx), under all that is read. */}
      <div data-dusk="" style={{ position: "absolute", inset: 0, background: INK.coal, opacity: 0 }} />
    </div>
  );
}

/** The band the hand lies on, under the course: the place's last stratum. */
const HandBand = (props: { readonly place: Ground; readonly l: FightLayout }) => <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: props.l.bandTop, bottom: 0, background: `var(--game-${bedrockOf(props.place)}-under)` }}><Under w={props.l.size.w} h={props.l.size.h - props.l.bandTop} rock={bedrockOf(props.place)} phone={isPhone(props.l)} /></div>;

/** What the hand's cards stand in: a block of the ground for each block a card takes. */
const HandFeet = (props: { readonly place: Ground; readonly l: FightLayout; readonly feet: Feet }) => (
  <span aria-hidden="true" data-region="lip" style={{ position: "absolute", left: 0, top: props.l.hand.y + props.l.hand.h, pointerEvents: "none", zIndex: "var(--z-live)" }}>
    <Lip w={props.l.size.w} rock={bedrockOf(props.place)} phone={isPhone(props.l)} feet={props.feet} />
  </span>
);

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
export type HandDown = { readonly after: number; readonly session: number };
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

/** A card in the hand says how many blocks it takes by its own width, and no sign on its face says it again. */
const bodied = (f: CardFace): CardFace => ({ ...f, text: f.text.replace(/(\{glyph:width\}\s*)+/g, "") });

export function Fight(props: Props) {
  const { model: real, send, box } = props;
  // The newest model, for a drop that lands after the model it began on.
  const latest = useRef(real);
  latest.current = real;
  // While a card is held over a place, the page reads as if it were laid there: dragged there, or picked by a click with
  // the pointer on the place.
  const dropKey = useDropKey(real);
  const [pointed, setPointed] = useState<{ readonly key: ActionKey; readonly aim: number | null; readonly obs: DelveObs | null } | null>(null);
  // A place pointed at with another card picked, or before the row changed, says nothing of this one.
  const goes = dropKey ?? (pointed !== null && real.aim !== null && pointed.aim === real.aim && pointed.obs === real.obs ? pointed.key : null);
  const m = useMemo(() => modelIf(real, goes), [real, goes]);
  const store = useStore();
  const { settings: { labels: names, motion }, busy } = useSnap().shell, pace = usePace();
  const dragged = useDragged();
  const [refusal, setRefusal] = useState<Refusal | null>(null);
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
        () => designRect(document.querySelector(`[data-zone="${ZONE.hand}"]`)),
        (uid, point) => refuser(setRefusal)(awayWords(latest.current.obs?.turn ?? null, uid), 0, point),
      ),
    [],
  );
  const o = pageObs(m);
  const enc = encounterOf(o?.inner ?? null);
  const l = layoutOfModel(m, box);
  const frame = <Frame model={m} send={send} size={box.size} />;
  const v = m.view?.inner.encounter ?? null;
  const course = courseOf(o);
  const place = course?.place ?? "fell";
  // Until the replay has folded the fight's start in, nothing of it is drawn but the ground: no foe, no card, no number.
  const bare = useRef(false), won = useWon(v === null || (!busy && real.obs?.inner.screen.view === "encounter")), health = m.view?.inner.hp ?? 0;
  useNearDeath(!busy && v !== null && health > 0 && isLow(health, o?.inner.run.maxHp ?? 0), levelOf(motion) !== "off");
  if (o === null || enc === null) return <div data-region="fight" style={FIGHT}>{frame}</div>;
  const ground = groundOf(place, hourAt(place, o.inner.run.map, enc.case.id));
  if (v === null) {
    bare.current = true;
    // Regression (a film of an act's first fight, 2026-12-23): the page had no ground under the stage for 200 ms, only a flat slab, and then all of it in one frame.
    return (
      <div data-region="fight" {...stoneOn(m)} style={FIGHT}>
        <CutFace place={ground} l={l} />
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
  // Whether the row as laid holds a light: a night thing's mark on the Fell says what it does to it.
  const lights = rowLights(o);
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
  const widths = turn?.widths ?? o.turn?.widths ?? {};
  // What the row as laid does with the cards left in the hand, or what the card held would do (2026-12-22; left.tsx).
  const left = leftShown(o.turn, fired === 0 ? (dragged ?? m.aim) : null);
  const now = fired > 0 ? o.turn?.fires[fired - 1] : undefined;
  const throwing = now?.at === FROM_HAND ? now.uid : null;
  // What this Work makes of each foe, what each will do to another, and what one will take from the hand (signs.tsx).
  const signs = signsOn(signsOf(m));
  const signNames = namesOn(m);
  const tells = peekToldBy(v.hand.flatMap((h) => deck.get(h.uid as unknown as number) ?? []), o.inner);
  const hand = v.hand.flatMap((h) => {
    const uid = h.uid as unknown as number;
    const c = deck.get(uid);
    if (onCourse.has(uid) || c === undefined) return [];
    const f = faceOf(c, uid, o.inner, widths[uid], undefined, (turn ?? o.turn)?.counted[uid]);
    const chips = [...(left === null ? [] : handChips(left, uid)), ...signChips(signs.card.get(uid), signNames)];
    const line = saidLeft(c === tells ? `${f.said.line} ${PEEK_LINE}` : f.said.line, chips);
    return [{ uid, card: c, chips, faced: { said: { title: f.said.title, line }, face: bodied(faceFor(f.face, names)) } }];
  });
  const takes = hand.map((h) => widths[h.uid] ?? 1), slots = isPhone(l) ? phoneHandSlots(l, hand.map((h) => h.faced.face.title), takes).slots : handSlots(l, takes);
  // Each block of a card has its foot in the ground.
  const feet = slots.flatMap((r, i) => Array.from({ length: takes[i]! }, (_, k): Feet[number] => [l.hand.x + r.x + (k * (r.w + 6)) / takes[i]! + 2, l.hand.x + r.x + ((k + 1) * (r.w + 6)) / takes[i]! - 6]));
  // What is still to be dealt has its pictures by the time it comes (card.tsx), and then every other card there is: the
  // wiki's faces, which the shell draws, wear the last one made. Each is drawn for the first card in the hand as wide as it.
  const inDeck = [...new Set<string>([...(m.obs ?? o).inner.run.deck.map((c) => c.card), ...Object.keys(playedGame(o.inner).content.cards)])], ahead = (i: number) => (takes.indexOf(takes[i]!) === i ? inDeck.filter((id) => wideAs(id) === takes[i]).join(" ") : undefined);
  const dealt = v.turn > 0;
  const blocked = () => latest.current.shell.replayKind === "other";
  const dropped = dropper(() => latest.current.obs?.turn ?? null, drop, say);
  const lifted = (uid: number, from: string, e: PointerEvent<HTMLElement>, card: Rect) => {
    startDrag({ uid, from, event: e.nativeEvent, card, blocked, away: from !== ZONE.hand, onDrop: (_, _over, held) => dropped(held) });
  };
  const drag = (uid: number) => (e: PointerEvent<HTMLDivElement>) => lifted(uid, ZONE.hand, e, designRect(e.currentTarget));
  const dragLaid = (uid: number, from: number) => (e: PointerEvent<HTMLElement>) => {
    const r = designRect(e.currentTarget);
    lifted(uid, ZONE.block(from), e, isPhone(l) ? overFinger(r, designPoint(e.clientX, e.clientY).x) : r);
  };
  // The face a held card is drawn with: over a place, as the row there works it; else as it lay or as the hand has it.
  const heldFace = (uid: number): CardFace | null => {
    const inHand = hand.find((h) => h.uid === uid)?.faced.face ?? null;
    const worked = laidNow.has(uid) || inHand === null ? (rowFace(o, uid)?.face ?? null) : null;
    return worked === null ? inHand : faceFor(worked, names);
  };
  // Over a place that takes it, a held card is the size it lies there, so the cards beside it are seen; on a phone, whose
  // blocks are too small for a face, the least size its name and its marks read at (`HELD_LEAST`).
  const heldSize = (s: DragState) => {
    if (dropKey === null || s.over === null) return null;
    const { w, h } = cellAt(l.course, 0, turn?.widths[s.uid] ?? 1);
    return { w: Math.max(w, HELD_LEAST.w), h: Math.max(h, HELD_LEAST.h) };
  };
  const pick = (uid: number) => {
    const p = pressCard(turn, m.aim, uid);
    if ("why" in p) say(p.why, 0);
    else send({ kind: "local", msg: p.msg });
  };
  // A chassis action the fight offers that is none of the course's (no delve card opens one): its button, named as the
  // engine names it, so no legal action is left without a control. Read from the presented page's own observation, as
  // every other page reads its controls (T7 r2 fixer, 2026-12-09, looker-rules 1: read from the newest, a winning
  // Work's replay drew the reward's actions over the course as live buttons named by their keys, TAKECARD and MECH).
  const others = o.legal.filter((x) => x.action.t === "inner");
  // The first-time hints are the shell's guide now (client/wiki.tsx `tutorial`, from hints.tsx: the YARD kit's design
  // 2.5): beside what each names, by the player's own act, never drawn here as well.
  const phone = isPhone(l) ? l : null;
  // Each foe's marks on the course, and which plate names each kind of mark (`namedFirst`).
  const hat = o.inner.run.relics.some((r) => r.relic === keepsakeId("hardhat"));
  const afters = aftersOf(after);
  const held = reachHeld(o);
  const ring = (course?.foes ?? []).filter((f) => f.ask === "ringstone").length;
  const marksAll = foes.map((e) => {
    const uid = e.uid as unknown as number;
    const next = afters.get(uid) ?? null;
    return { uid, marks: marksOf(course?.foes.find((x) => x.uid === uid), place, after === null ? null : { laid: lights, lost: next?.lost === true }, hat, { moves: reachingMoves(o.inner, e.enemy), held }, ring, e.intentHidden !== true).concat(closingMark(noise, uid)) };
  });
  const named = namedFirst(marksAll);
  /** Its question, then what it has of hers now. */
  const asksOf = (uid: number): string => {
    const foe = course?.foes.find((x) => x.uid === uid);
    return `${foe?.says ?? ""} ${foe?.has ?? ""}`.trim();
  };
  /** A foe with its move as the row makes it, where it counts the row (2026-12-22, `Outcome.foes` counted), and what of its blow comes from behind her. */
  const readNow = (e: (typeof foes)[number]): (typeof foes)[number] => {
    const counted = o.turn?.after.foes.find((x) => x.uid === (e.uid as unknown as number))?.counted;
    return { ...e, intent: bothSides(counted ?? e.intent, course), ...(counted === undefined || e.moves === undefined ? {} : { moves: movesWith(e.moves, counted.name) }) };
  };
  /** A foe's plate as the page shows it now, and its Guard. */
  const plateNow = (e: (typeof foes)[number]) => {
    const uid = e.uid as unknown as number;
    const now = v.enemies.find((x) => (x.uid as unknown as number) === uid) ?? null;
    const guard = now?.block ?? e.block;
    // Once a light in the Work being replayed has fired, a move it brings to view shows (T7 r6 fixer, 2026-12-09,
    // looker-first-timer F8).
    const seen = lamp ? (o.turn?.after.foes.find((x) => x.uid === uid)?.seen ?? null) : null;
    const shown = foePlate(readNow(e), now, e.enemy === VILLAIN, guard, asksOf(uid));
    // Turned to stone by a card the Work has fired: its move is lost from then on (looker-first-timer F2).
    return { guard, plate: stoned.has(uid) ? { ...shown, intent: LOST_INTENT } : seen === null ? shown : { ...shown, intent: intentOf(bothSides(seen, course), false, e.justIn) } };
  };
  const plates = foes.map(plateNow);
  // How each foe's marks stand over its head, so none lies over its neighbour's nor over the rim's.
  const rimHeld = waitingOf(m).length > 0;
  const rowsOver = (es: typeof foes, ps: typeof plates) => headRows(es.map((e, i) => ({ x: placed(foeFigure(e.uid as unknown as number)).intent.x, marks: headMarks(ps[i]!.plate.intent, names) })), rimHeld ? l.rim.x : box.size.w - SIDE, phone === null ? "desk" : "phone");
  const headRow = rowsOver(foes, plates);
  // Where Wren and the foes stand, and how far the marks over the foes' heads reach (phone/ground.ts).
  const bodyOf = (e: (typeof foes)[number]): Rect => figureBox(placed(foeFigure(e.uid as unknown as number)), figureAspect(look.figureArt(e.enemy)));
  const bodies = [figureBox(hero, figureAspect("hero")), ...foes.map(bodyOf)];
  // Whether the fight's opening stands over its line, each in its place, rather than before it.
  const sky = phone === null && m.opening !== null ? openingSky(l, m.opening, bodies) : null;
  // The King comes out of his gate: his name waits till the replay has him come, and his words till his name has gone.
  const king = m.opening === null || o.inner.screen.view !== "encounter" ? undefined : o.inner.screen.enemies.find((e) => e.enemy === VILLAIN);
  const kingComes = king !== undefined && v.enemies.some((x) => x.uid === king.uid);
  const shares = king === undefined && phone === null && m.opening !== null && stageLineOf(o) !== null && (sky !== null || openingShares(l, m.opening));
  // A phone's free places are off every foe of the fight as its opening is let down, those who have still to come in too:
  // the opening stays where it was let down (2026-12-23, seen at 844 by 390: the Great Tor rose under "THE GREAT TOR").
  const awaited = phone === null || m.opening === null ? foes : rosterOf(m), theirs = awaited.map(plateNow), over = rowsOver(awaited, theirs);
  const heads = awaited.map((e, i) => {
    const w = headWidth(headMarks(theirs[i]!.plate.intent, names), over[i]!, "phone");
    return { x: placed(foeFigure(e.uid as unknown as number)).intent.x - w / 2, w };
  });
  const free = phone === null ? null : freePlaces({ room: openingRoom(l), top: l.stage.y, wren: bodies[0]!, foes: [...awaited.map(bodyOf), ...heads], row: phone.phone.courseView, last: l.den.w > 0 ? l.den : cellAt(l.course, (course?.blocks.length ?? 1) - 1) });
  // Wren's health as her next turn starts, when it differs from what she has (her tag; her column lists it too).
  const heroNext = after !== null && (after.hero.next !== hp || after.hero.block !== v.block || after.hero.kept > 0 || dark > 0) ? after : null;
  return (
    <SheetRoom.Provider value={phone?.phone.sheet ?? null}>
    <div data-region="fight" {...stoneOn(m)} data-was-bare={bare.current ? "" : undefined} data-won={won === null ? undefined : ""} style={won === null ? FIGHT : { ...FIGHT, ["--won-after" as never]: `${Math.round(won)}ms`, ["--won-ms" as never]: `${Math.round(HAND_SINKS * pace)}ms` }}>
      {bare.current && <style>{COMES_CSS}</style>}
      {won !== null && <style>{WON_CSS}</style>}
      <UnderSheet phone={phone !== null} open={(m.aim ?? m.peek ?? null) !== null}>
      <CutFace place={ground} l={l} />
      {frame}
      {phone !== null ? (
        <PhoneColumn figure={HERO} r={columnOf(phone, HERO, figureBox(hero, figureAspect("hero")))} words={heroSaid(hp, o.inner.run.maxHp)} rows={chipsListed(null, heroPlate(hp, o.inner.run.maxHp, v.statuses, v.block, course?.lights ?? null).statuses, [], heroNext === null ? null : nextListed(heroNext.hero, dark, heroNext.won))} />
      ) : (
        <FigureTip figure={HERO} r={figureBox(hero, figureAspect("hero"))} words={heroSaid(hp, o.inner.run.maxHp)} />
      )}
      {course?.behind !== undefined && <HoleTip stage={l.stage} hero={hero} says={course.behind.says} />}
      {/* Wren's plate, her Guard, and her health as her next turn starts with the row as laid (ADDENDUM-13 item 1). */}
      {/* A4 r2 (2026-12-18, LN444): the lights lit, the one count of light, on Wren's plate at the page's left. */}
      <Plate plate={moving(heroPlate(hp, o.inner.run.maxHp, v.statuses, v.block, course?.lights ?? null), phone !== null ? PHONE.u : 1)} name="Wren" rect={hero.plate} clear style={PLATE_INKS} {...(phone !== null ? { u: PHONE.u } : {})} />
      <Rested model={m} plate={hero.plate} />
      {heroNext !== null && <NextTag hero={heroNext.hero} dark={dark} won={heroNext.won} r={hero.plate} />}
      {foes.map((e, i) => {
        const uid = e.uid as unknown as number;
        const fig = foeFigure(uid);
        const marks = marksAll.find((x) => x.uid === uid)?.marks ?? [];
        const f = placed(fig);
        const { guard, plate } = plates[i]!;
        const next = afters.get(uid) ?? null;
        // What the Work as laid would leave of it, when that changes it: the last chip of its line, and on a phone the
        // last row of its column's list, as its line's chips take no press there (verify-r1: read by hover alone).
        const changed = next !== null && (next.hp !== plate.hp || next.block !== guard || next.lost || next.hit !== null || next.back.length > 0 || (next.guarded ?? 0) > 0);
        const foeAfter = changed || (next?.bite ?? 0) > 0 ? next : null;
        const phoneTag = phone !== null && changed ? next : null;
        const signed = signs.foe.get(uid);
        const sign = tagOf(signed);
        const told = signsListed(signed, signNames);
        const called = foeNameIn(m, e);
        const said = foeWords(called, plate.hp, plate.maxHp, readNow(e).intent, e.intentHidden === true, e.justIn, readNow(e).moves, asksOf(uid), e.enemy);
        // What a desk's plate has no readable room for is listed in its figure's hover (2026-12-22). A phone's line leaves
        // out the sign its foe's move wears over it: a rock of Bluesilver's five covered the rock (2026-12-23).
        const lined = phone === null ? foeLineHeld(plate.statuses, marks, foeAfter, statusLine(f.plate), names, (g) => named.get(g) === uid) : { shown: marks.filter((k) => k.glyph !== "reach" || plate.intent?.chips.some((c) => c.glyph === "reach") !== true), folded: [] };
        const waits = waitingOf(m).find((t) => t.low?.foe === uid);
        const rows = phone === null ? [...told, ...chipsListed(null, [], lined.folded)] : [...told, ...(waits === undefined ? [] : [{ glyph: "arrive", n: waits.low!.hp, ...waitsHere(waits) }]), ...chipsListed(plate.intent, plate.statuses, marks, foeAfter === null ? null : afterListed(foeAfter, after?.won === true, e.justIn))];
        const own = course?.foes.find((x) => x.uid === uid);
        const cut = cutOf(own, plate.maxHp, waits?.low!.hp);
        const u = plateScale(f.plate.w, plate.maxHp, plate.maxHp, phone === null ? READ : 0);
        const drawn = <Plate plate={{ ...moving(plate, u), statuses: [], ...((next?.bite ?? 0) > 0 && next !== null ? { soon: { hp: next.hp, loses: next.bite! } } : {}), ...cut }} name={called} rect={f.plate} clear u={u} style={PLATE_INKS} />;
        return (
          <FoeParts key={uid} figure={fig} plate={f.plate}>
            {phone !== null ? (
              <PhoneColumn figure={fig} r={columnOf(phone, fig, figureBox(f, figureAspect(look.figureArt(e.enemy))))} words={said} rows={rows} page={foePage(e.enemy)} />
            ) : (
              <FigureTip figure={fig} r={figureBox(f, figureAspect(look.figureArt(e.enemy)))} words={listedWords(said, rows)} page={foePage(e.enemy)} answers={m.aim == null ? foeTouched(e.enemy, fig) : undefined} />
            )}
            {phone === null && <FoeHead figure={fig} intent={plate.intent} p={f.intent} place={place} row={headRow[i]} sign={sign} />}
            {cut.part === undefined || own?.ask !== "serpent" ? drawn : <Coiled hp={plate.hp} max={plate.maxHp} coil={cut.part}>{drawn}</Coiled>}
            {waits !== undefined && <AtNotch kind={waits.enemy} share={waits.low!.hp / plate.maxHp} h={phone === null ? 28 : 16} words={waitsHere(waits)} under={phone !== null} />}
            {own?.ask === "stowe" && cut.part !== undefined && <NotchCalls kind={HIS_MAN} hp={plate.hp} max={plate.maxHp} part={cut.part} stepped={foesDid(m).filter((s) => s.kind === "steps").length} h={phone === null ? 28 : 16} words={{ title: playedGame(o.inner).content.enemies[HIS_MAN]?.name ?? "", line: "" }} under={phone !== null} />}
            {/* On a phone the after tag stands over the plate's corner, as Wren's does, inside the foe's column: in the line
                it wrapped under the plate, past the column and over the course's marks (verify-r1). The intent stands in
                the line's room, over its rows (verify-r2). */}
            <FoeLine figure={fig} statuses={plate.statuses} marks={lined.shown} folded={lined.folded} named={(g) => named.get(g) === uid} after={phone === null ? foeAfter : null} tag={phoneTag} plate={f.plate} won={after?.won === true} justIn={e.justIn} {...(phone === null ? {} : { head: { figure: fig, intent: plate.intent, p: f.intent, place, row: headRow[i], sign, says: { words: said, rows, page: foePage(e.enemy) } } })} />
            {phoneTag !== null && <AfterTag figure={fig} after={phoneTag} r={f.plate} won={after?.won === true} justIn={e.justIn} />}
          </FoeParts>
        );
      })}
      <HeldCards at={foes.flatMap((e) => (HOLDS_CARDS.has(course?.foes.find((x) => x.uid === (e.uid as unknown as number))?.ask ?? "") ? [{ uid: e.uid as unknown as number, r: figureBox(placed(foeFigure(e.uid as unknown as number)), figureAspect(look.figureArt(e.enemy))) }] : []))} done={foesDid(m)} hand={new Set(v.hand.map((c) => c.uid as unknown as number))} />
      <Rim l={l} m={m} noise={noise} after={after} />
      {m.opening !== null && (king === undefined || kingComes) && <OpeningCard key={m.opening.n} opening={m.opening} l={l} line={shares} sky={sky} free={free === null ? [] : king === undefined ? [free.between, free.past] : [free.past, free.between]} names={(o.foes ?? []).flatMap((x) => (HEAVES_UP.has(x.enemy) ? [foeFigure(x.uid)] : []))[0]} his={king === undefined ? undefined : lineRoom(l, bodies)} onGone={((n) => () => setOpeningGone(n))(m.opening.n)} />}
      {/* Where the stage is too short for both, a phone's always, the line waits while the opening stands (verify-r1: the
          boss's opening, "LAST FIGHT", lay under Wren's line). Its time starts once it shows, so it is still read. */}
      {stageLineOf(o) !== null && lineKeyOf(o) !== (m.linePassed ?? null) && (m.opening === null || shares || openingGone === m.opening.n) && <StageLine key={lineKeyOf(o)!} line={stageLineOf(o)!} l={l} figures={bodies} free={free === null ? [] : [free.past, free.between]} />}
      </UnderSheet>
      <Course m={m} real={real} l={l} act={act} say={say} hands={{ onDown: turn !== null ? dragLaid : undefined, over: (key) => setPointed(key === null ? null : { key, aim: real.aim, obs: real.obs }) }} />
      {refusal !== null && refusal.point === undefined && <BlockSaysNo key={refusal.n} at={refusal.at} />}
      {refusal !== null && (
        <div role="status" data-refusal={refusal.point === undefined ? refusal.at : "away"} style={{ position: "absolute", ...(phone !== null ? ((r) => ({ left: r.x, top: r.y, width: r.w, minHeight: r.h, boxSizing: "border-box" as const }))(phoneRefusal(phone, refusal.at, refusal.point)) : refusalBox(l, refusal)), padding: "3px 10px", background: "var(--tip)", color: "var(--on-tip)", border: "var(--stroke-hair) solid var(--line)", borderRadius: 6, fontSize: "var(--fs-md)", textAlign: "center", zIndex: "var(--z-live)", pointerEvents: "none" }}>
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
          <PhonePiles r={phone.phone.piles} draw={dealt ? v.unseen.length : null} discard={dealt ? v.discard.length : null} exhausted={dealt ? v.exhausted.length : null} openDraw={() => send({ kind: "drawer", open: "draw" })} openDiscard={() => send({ kind: "drawer", open: "discard" })} />
          <PhoneHand l={phone} hand={hand.map((h) => ({ uid: h.uid, tier: h.card.tier, width: widths[h.uid] ?? 1, faced: h.faced, chips: h.chips, order: orderIn(left, h.uid), firing: throwing === h.uid, more: m.more?.includes(h.uid) === true }))} aim={m.aim} can={(uid) => laysAnywhere(turn, uid)} says={(uid) => costSays(o, uid)} onDown={turn !== null ? (uid) => (e, ghost) => lifted(uid, ZONE.hand, e, ghost) : undefined} onPick={(uid) => {
              // A card no block takes now (or no turn to lay it in) is read in its sheet all the same: a phone has no hover.
              const p = turn === null ? null : pressCard(turn, m.aim, uid);
              if (p !== null && "msg" in p) send({ kind: "local", msg: p.msg });
              else {
                send({ kind: "local", msg: { t: "peek", card: uid } });
                if (p !== null) say(p.why, 0);
              }
            }} />
          {/* The card picked up, or a hand card held (its peek): its sheet over the stage. */}
          {((a) => (a === undefined ? null : <PhoneSheet key={a.uid} room={phone.phone.sheet} uid={a.uid} tier={a.card.tier} faced={a.faced} raised={nextFace(a.card, a.uid, o.inner)} close={() => send({ kind: "local", msg: m.aim === a.uid ? { t: "drop" } : { t: "peek", card: null } })} />))(hand.find((h) => h.uid === (m.aim ?? m.peek)))}
        </>
      ) : (
        <>
        <Pile glyph="draw" n={dealt ? v.unseen.length : null} title="Draw pile" line="Cards still to draw. When it runs out, the discard pile is shuffled in." field={VALUE.draw} zone={ZONE.draw} r={l.piles.draw} open={{ control: CONTROL.draw, go: () => send({ kind: "drawer", open: "draw" }) }} />
        {/* A4 r3 fixer (2026-12-19; LN449): "Work" keeps one meaning, the turn's act; the line said "Cards laid and Worked". */}
        <Pile glyph="discard" n={dealt ? v.discard.length : null} title="Discard pile" line="Cards the Work fired, and the rest of the hand at the end of the turn." field={VALUE.discard} zone={ZONE.discard} r={l.piles.discard} open={{ control: CONTROL.discard, go: () => send({ kind: "drawer", open: "discard" }) }} />
        <Pile glyph="exhausted" n={dealt ? v.exhausted.length : null} title="Out of the fight" line="Cards that stand on the course, and cards used up, until the fight ends." zone={ZONE.exhausted} r={l.piles.exhausted} />
        <div data-zone={ZONE.hand} style={{ ...at(l.hand) }}>
          {hand.map((h, i) => (
            <HandCard key={h.uid} more={m.more?.includes(h.uid) === true} faced={h.faced} ahead={ahead(i)} chips={h.chips} order={orderIn(left, h.uid)} firing={throwing === h.uid} card={h.card} o={o.inner} r={slots[i]!} full={handFull(slots[i]!, names)} z={i + 1} aimed={m.aim === h.uid} can={laysAnywhere(turn, h.uid)} says={costSays(o, h.uid)} onDown={turn !== null ? drag(h.uid) : undefined} onPick={() => turn !== null && pick(h.uid)} />
          ))}
        </div>
        </>
      )}
      <HandFeet place={ground} l={l} feet={feet} />
      <UndoButton style={{ ...at(l.undo), ...(l.undo.w > 2 * l.undo.h ? { flexDirection: "row", gap: 6 } : {}) }} />
      {others.length > 0 && (
        <div className="row" style={{ position: "absolute", right: 16, top: l.bandTop - 56, gap: 8, zIndex: "var(--z-live)" }}>
          {others.map((x) => (
            <ActionButton key={x.key} actionKey={x.key}>
              {store.nameOf(x.key)}
            </ActionButton>
          ))}
        </div>
      )}
      <Gifts l={l} />
      <OreFlies l={l} />
      <LiftedFromHand />
      <DragLayer faceOf={heldFace} sizeAt={heldSize} />
    </div>
    </SheetRoom.Provider>
  );
}

/**
 * W works the row as laid, while Work is legal (its keycap shows in Work's tooltip once a key has been used), and never
 * while the run's introduction stands over the fight (T7 r2 fixer, 2026-12-09, looker-rules 2: W under the intro worked
 * the first turn the player had not seen, and Undo could not take it back; the shell's own guard is ask T7-intro-keys).
 */
export const fightKeys: Keys = (e, m, send) => {
  if (m.shell.intro) return false;
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.toLowerCase() !== "w") return false;
  if (!m.legal.some((x) => x.key === KEY.work)) return false;
  workPressed();
  send({ kind: "act", key: KEY.work });
  return true;
};
