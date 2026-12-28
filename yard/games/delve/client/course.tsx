// The course, drawn inside the fight (the T7 fight unit, 2026-12-09; synthesis 2.1 to 2.10, packet sections 6 and 7):
// a row of carved blocks along the floor from Wren toward the foes, each block a drop target and a card zone. A laid
// card lies on its blocks and is lifted back with one press; what stands keeps its block and shows its number; frozen
// blocks show their rime; the last block is the seam's face, with the ore left. Over each block
// the forecast of the row as laid: the tier it fires at, and how many times. Work stands at the course's far end.
// Words at rest are none: numbers and glyphs, their sentences in tooltips (L74).

import type { CSSProperties, MouseEvent, PointerEvent, ReactNode } from "react";
import { useSyncExternalStore } from "react";
import { cardLabel, starterTier } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, Drawn, Rect } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { openWhy } from "../../../packages/shell/src/wiki/store.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { PAN_X } from "../../../packages/shell/src/theme/touch.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { swallowAgain } from "../../../packages/shell/src/ui/click.ts";
import { Nugget, oreInks } from "./bar.tsx";
import { Card } from "./card.tsx";
import type { Taken } from "./carried.ts";
import { byMouse, useOnKey } from "./carried.ts";
import type { FaceAhead } from "../../../packages/shell/src/ui/card/FacesAhead.tsx";
import { designRect, drags } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at as place } from "../../../packages/shell/src/ui/place.ts";
import { ChipFace } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { KEEPSAKE_POOL } from "../content/pool/skeleton.ts";
import { cardData } from "../mechanics/course/data.ts";
import { NONE_BEFORE } from "../mechanics/course/foes/hound.ts";
import { signText } from "../mechanics/course/foes/words.ts";
import { edgeBarWords } from "../mechanics/course/ops/edges.ts";
import { stepsAt } from "../mechanics/course/tiers.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { levelName, levels, tierName } from "../mechanics/course/words.ts";
import { kindNamed } from "../mechanics/course/who.ts";
import { oneOf } from "../mechanics/noise/index.ts";
import type { Count, CourseCardData, CourseOp, FoeSign } from "../mechanics/types.ts";
import { look } from "./art.tsx";
import type { BuiltLook, CourseTurn, CourseView, DelveObs, GlyphName, Idle, Laid, LaidOn, Model, NoiseView, Outcome, Place, Scale, Spot } from "./shape.tsx";
import { workOf } from "./engine.tsx";
import { CONTROL, DROP, KEY, VALUE, ZONE, isWork, scaleNumber } from "./shape.tsx";
import { blockEdge } from "./answers.ts";
import { Den } from "./den.tsx";
import { hitsInTurn, timesSaid } from "./face-words.ts";
import { OVER_ROW } from "./plan.ts";
import { unitOf } from "./skin/rooms.ts";
import { emptyChips } from "./left.tsx";
import { OnBlockSigns, type Lying, bareOver, frozenLine, lookOn, lyingListed, lyingOn, lyingWidth } from "./on-block.tsx";
import type { Raised } from "./lifts.tsx";
import { Betweens, Burnt, Gains, OreLeft, Rolling, frameOf, useHeldPlaces } from "./held-places.tsx";
import { GivesTag, Ledges, RAISED, liftingOf } from "./lifts.tsx";
import { AdderRow, liesOn, piecesOn } from "./adder.tsx";
import { CREEPS, STIRS, STIRS_CSS, FoeThings, GONE, carriedTo, LEAVES, MOVED_CSS, OverMark, overWidth, cutStones, holesIn, doneTo, goesBy, headsOver, movedBy, overStanding, riseOver, WallStruck, type DoneTo, type OverIt } from "./foe-things.tsx";
import type { BesideShown, FaceDig, Faced, FightLayout, FireMark, Said, Soft, Wakes } from "./table.tsx";
import { INK } from "./skin.tsx";
import { capsEms } from "./type.ts";
import { LAMP_WORDS, NOBODY, ROOM_LIFTS, TAKEN_LIGHT, jarLights, spikeLine } from "../mechanics/course/cards-now.ts";
import { burntBlocks, listed, rolledBy, HAND_WIDEST, READ, standsDark, besideOf, besideSlots, blastName, blockAt, builtLook, cellAt, chipWidth, courseNow, courseOf, digFires, digFloor, digsAfar, faceCover, faceDiggers, STARTER_DIGGERS, faceCoverCard, faceSoft, laidWalls, leastScale, faceOf, fireMarks, fireWords, firingAt, labelOf, putFor, marksAt, marksByBlock, nameWidth, noiseOf, pageObs, pastWalls, playedGame, rowShown, scaleSize, scaleWords, standsDo, standsLook, staysWords, stillDone, wallHit, wallsHit, wallsThrew, tierMaterial, wallHits } from "./table.tsx";
import { GasOnBlocks, gasOn } from "./gas.tsx";
import type { Dealt } from "./hand.tsx";
import { Peekable } from "./peek.tsx";
import { useSaid } from "./phone/words.tsx";
import { CourseWindow, PHONE_MARKS_CSS, PhoneLaid, anchorOf, marksSide, phoneMarksScales } from "./phone/course.tsx";
import type { MarksSide } from "./phone/course.tsx";
import { isPhone } from "./phone/fight.tsx";
import { WorkLamp, nothingToLay } from "./work-lamp.tsx";
import type { Listed } from "./phone/hand.tsx";
import { listedWords, listsAttrs } from "./phone/hand.tsx";
import { PHONE_QUIET_CSS, namesPrinted, useQuietNames } from "./phone/names.tsx";
import { SmallCard, smallBy } from "./phone/small.tsx";
import { LAID_BAND, SEAM_TAKEN_W, SIGN, SeamTaken, SignGround, SignMarks, SignTag, namesOn, seamTaken, signsAt, signsListed, signsOf, signsOn, spanOf, sparedBy, tagOf, wornBy, wornWidth } from "./signs.tsx";
import type { Bearer, Names, Sign, Worn } from "./signs.tsx";
import { cardPage, thingPage } from "./things.tsx";
import { enamel } from "./enamel.ts";

/** No rows: a desk block lists nothing under its words. */
const NONE: readonly Listed[] = [];
/** A block nothing lies on. */
const NOTHING: readonly Lying[] = [];

/** A refused lay says why, by the block it was tried on. */
export type Say = (why: string, at: number) => void;

/** The pointer stands over a place a picked card goes to, by its key; null as it leaves. */
export type Over = (key: ActionKey | null) => void;

/** A drawing made in code, at a box's size, never taking a press. */
export function Drawing(props: { readonly drawn: Drawn; readonly r: Rect; readonly style?: CSSProperties }) {
  return <span aria-hidden="true" style={{ ...place(props.r), display: "block", lineHeight: 0, pointerEvents: "none", ...props.style }} dangerouslySetInnerHTML={{ __html: props.drawn({ w: props.r.w, h: props.r.h }) }} />;
}

/** A glyph and a number in a chip, its words a tooltip; the number names its field when it has one. */
export function Chip(props: { readonly glyph: string; readonly n?: number | null; readonly field?: string; readonly tip: TipWords; readonly dashed?: boolean; readonly u?: number; readonly style?: CSSProperties; readonly lead?: ReactNode; /** Stands before the glyph. */ readonly before?: ReactNode }) {
  // Its term's page in the wiki where its title names one ("Wall 10"), on the desk: on a phone its holder lists it.
  const tip = useTip(props.tip, { page: useForm() === "phone" ? null : thingPage(props.tip.title) });
  const u = props.u ?? 0.8;
  return (
    <ChipFace glyph={props.glyph} u={u} dashed={props.dashed === true} label={`${props.tip.title}. ${props.tip.line}`} attrs={tip} {...(props.style === undefined ? {} : { style: props.style })}>
      {props.before !== undefined && <span style={{ order: -1 }}>{props.before}</span>}
      {props.lead}
      {props.n != null && <span data-value-of={props.field}>{props.n}</span>}
    </ChipFace>
  );
}

const rel = (r: Rect, within: Rect): Rect => ({ x: r.x - within.x, y: r.y - within.y, w: r.w, h: r.h });

/** The block whose face the seam is, or null where its ore is dug from any (the Geode). */
const seamEnd = (course: Pick<CourseView, "len" | "seam">): number | null => (course.seam.all === true ? null : course.len - 1);

/** One block: its face, what stands on it, its rime, the seam on the face, and while a card is held, whether it takes it. */
function Block(props: {
  readonly b: CourseView["blocks"][number];
  readonly o: DelveObs;
  readonly course: CourseView;
  readonly l: FightLayout;
  readonly aim: number | null;
  readonly turn: CourseTurn | null;
  /** How many blocks the light of what fires here takes in, its card's own width; 0 while nothing fires here. */
  readonly lit: number;
  /** A laid card lies over this block: what the block shows is drawn over the course's marks instead (`FaceMark`). */
  readonly covered: boolean;
  /** The wall standing here once the Work as laid is done, and what the foes' turn leaves of it, or null (at rest only). */
  readonly wallAfter: WallAfter | null;
  /** The tier what stands here fires at in the Work as laid, when the row raises it; else null. */
  readonly firesAt: number | null;
  /** The row as laid ends the fight: nothing says the foes act after it. */
  readonly won: boolean;
  /** The lowest tier a card digs this seam at, when the starter's does not (`digFloor`). */
  readonly floor: number | null;
  /** The starter's cards that dig the face under the keepsakes held, as its words name them (`faceDiggers`). */
  readonly diggers: string;
  /**
   * On a phone, what the marks over this block say (`marksListed`): the block's tap lists them with its chips', as they
   * take no press of their own there (verify-r1: each was a tap target under a finger's size). Empty on the desk.
   */
  readonly listed: readonly Listed[];
  /** What the foes will do to this block and to what stands on it, in words (signs.tsx). */
  readonly signs: readonly Listed[];
  /** The name of the card laid over this block, if one is. */
  readonly coveredBy: string | null;
  /** The ore the foes will dig out of the seam this turn. */
  readonly taken: number;
  /** What lies on it (on-block.tsx), and whether its signs stand in the row of marks over the block, not at its shoulder. */
  readonly lying: readonly Lying[];
  readonly lyingOver: boolean;
  /** On a phone, the seam's chip of this block stands in the row of marks over it (Course `seamOver`), not in its cell. */
  readonly seamOver?: boolean;
  /** A foe comes up from under the wall here (foe-things.tsx `holesIn`), and whether other marks have the row over the block. */
  readonly hole?: { readonly marks: boolean };
  /** What the foes have done to the course so far in the turn being replayed (foe-things.tsx). */
  readonly done: DoneTo;
  /** How far what a foe has put in it stands out over it (foe-things.tsx `riseOver`). */
  readonly rise: number;
  /** While a card is held (held-places.tsx): a foe's blow comes down here, and what the card would leave of the ore on this block. */
  readonly harm: boolean;
  /** Why the held card would change nothing here, where this block takes it all the same. */
  readonly idle: TipWords | null;
  readonly leaves: number | null;
  /** While a card is held: a Great Digger comes up through it this turn, and whether the card is over it now (`STIRS`). */
  readonly ground: "cracked" | "stirs" | null;
  readonly act: (key: ActionKey) => void;
  readonly say: Say;
  readonly over: Over;
}) {
  const { b, course, l } = props;
  const c = l.course;
  const cell = cellAt(c, b.at);
  const face = rel(blockAt(c, b.at), cell);
  const pl = course.place;
  const held = props.aim !== null && props.turn !== null ? putFor(props.turn, props.aim, b.at) : null;
  const taker = b.stands === null ? undefined : props.done.lights.get(b.stands.uid), s = taker === undefined || b.stands === null ? b.stands : unlit(b.stands);
  const standing = s === null ? undefined : props.o.inner.run.deck.find((x) => (x.uid as unknown as number) === s.uid);
  const card = standing?.card ?? null;
  // What it does, at the tier the row raises it to this Work, as a laid card's face says it (looker-rules 5: a forged
  // wall behind a Cairn said it gains 8 where the Work mends it 12).
  // A thing built on a block is no card a right-click opens: its words say nothing of a peek.
  const does = standing === undefined || s === null ? null : standsDo(standing, s, props.o.inner, props.firesAt);
  // The seam's ore on the face: a chip with its words. On a phone the block's list holds them, so the block itself says only where it is (as asked, 2026-12-23: said once).
  const phone = isPhone(l), seamHere = (b.face || (seamEnd(course) === b.at && s !== null)) && course.seam.ore > 0 && !props.covered ? seamSaid(course, b.face || s === null ? null : { name: s.name, now: true }, props.floor, null, props.diggers) : null;
  const rest = blockWords(b, course, does === null || s === null ? does : `${does}${wallHits(props.o, s.uid)}`, props.floor, phone && seamHere !== null ? "" : props.diggers, takenOff(props.o, b.at));
  // While a card is held, the block says whether it takes it: its refusal, or that it can be laid here.
  const words: TipWords = held !== null && "why" in held ? { title: `Block ${b.at + 1}`, line: held.why } : held !== null && b.stands === null ? { title: `Block ${b.at + 1}`, line: "It can be laid here." } : rest;
  // What stands here, each number of it a chip with its words.
  const built = s === null ? null : builtSaid(s, props.wallAfter, props.won, pastWalls(props.o));
  // On a phone the block is a column from its marks to its foot: a tap there lists every chip on it and every mark over
  // it, by name with its words, which take no press of their own; over a laid card, only the marks, under its name.
  const lies = lyingListed(props.lying, props.covered || s !== null);
  const rows: readonly Listed[] = !phone ? [...props.signs, ...lies] : [...props.signs, ...lies, ...(seamHere === null ? [] : [{ glyph: "ore", pic: <Nugget metal={course.seam.metal} size={20} />, n: course.seam.ore, title: seamHere.title, line: seamHere.line }]), ...builtListed(built), ...props.listed];
  // Its page in the wiki: the card that stands on it, else the block's.
  // Where its own line says its frost, no row under it says the same again (2026-12-23).
  const says = b.rime && s === null && words === rest && !props.covered;
  const tip = useSaid(listedWords(phone && props.covered ? { title: props.coveredBy ?? words.title, line: "" } : words, says ? rows.filter((x) => x.glyph !== "ice") : rows), { focusable: false, page: standing === undefined ? "t:block" : cardPage(standing.card) });
  // Under a laid card on a phone the block is no anchor of its own: the card covers it whole, so no finger reached it, and
  // the card's words list what the block's would (Course `coveredListed`; delve-merge, 2026-12-20, the phone checks).
  const under = phone && props.covered;
  const seamQuiet = useQuietNames(phone);
  // A block that shows something to read (the seam's face with its ore and rings, a thing built, frost) is one a peek
  // stands clear of (peek.tsx `IN_THE_WAY`): a raised Pick stood over the face and hid its ore (G2 verifier finding 7).
  const shows = b.face || s !== null || props.lying.length > 0;
  // Pointed at, it answers where a card or a rule could touch it (2026-12-23, as asked): not while nothing can be laid on it, and with a card held it has the look of that.
  const answers = props.aim === null && !props.covered && !b.rime && b.shut === undefined;
  const reach = held !== null || props.covered ? 0 : Math.max(phone ? c.marks : 0, props.rise);
  return (
    <div {...(under ? {} : tip)} {...(under ? {} : listsAttrs(rows))} data-touched={answers ? `block:${b.at}` : undefined} data-drop={DROP.block(b.at)} data-drop-by="pointer" data-zone={ZONE.block(b.at)} data-block={b.at} data-block-shows={shows ? "" : undefined} data-lit={props.lit > 0 ? props.lit : undefined} data-cracked={props.ground ?? undefined} style={{ ...place(cell), ...(props.ground === "stirs" ? STIRS : {}), ...(props.done.blocks.has(b.at) ? GONE : movedBy(-[...props.done.blocks].filter((x) => x < b.at).length * (c.block + c.gap))) }}>
      {props.lit > 0 && <span aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: cellAt(c, b.at, props.lit).w, height: cell.h, outline: "var(--stroke-heavy) solid var(--focus)", outlineOffset: 2, pointerEvents: "none" }} />}
      {/* On a phone the block's tap reaches over its marks' row, which takes no press: one target a finger's size. On both it reaches over what stands out of it. */}
      {reach > 0 && <span data-block-reach={b.at} aria-hidden="true" style={{ position: "absolute", left: 0, top: -reach, width: cell.w, height: reach }} />}
      <Drawing drawn={look.block({ index: b.at, place: pl, face: b.face ? tierMaterial(course.seam.metal) : null, frozen: b.rime, ...lookOn(b) })} r={face} />
      {answers && <span data-catches="" aria-hidden="true"><Drawing drawn={blockEdge({ index: b.at, place: pl, face: null, frozen: false })} r={face} /></span>}
      {/* The frost is on it from the moment the Thaw blows (2026-12-22): it came off as his turn began, and was back with hers. */}
      {!b.rime && props.done.frozen.has(b.at) && <span data-creeps={b.at} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", ...CREEPS }}><Drawing drawn={look.block({ index: b.at, place: pl, face: b.face ? tierMaterial(course.seam.metal) : null, frozen: true, ...lookOn(b) })} r={face} /></span>}
      {s !== null && built !== null && (
        <div key={s.uid} style={((goes) => (goes === null ? { display: "contents" } : { position: "absolute", inset: 0, ...goes }))(taker !== undefined && builtLook(s, card, props.o.inner) === "lamp" ? { opacity: 0 } : goesBy(props.done, s.uid, c.block + c.gap))}>
          <WallStruck how={props.done.walls[s.uid]} threw={props.done.threw[s.uid]}>
            <Built said={built} look={builtLook(s, card, props.o.inner)} pl={pl} r={{ x: 0, y: 0, w: cell.w, h: cell.h }} at={b.at} quiet={phone} {...(props.hole === undefined ? {} : { hole: props.hole })} aimed={held !== null} />
          </WallStruck>
        </div>
      )}
      {taker !== undefined && <span data-light-goes={taker} aria-hidden="true" style={{ position: "absolute", left: cell.w * .2, top: 0, width: cell.w * .6, height: cell.w * .6, pointerEvents: "none", ...carriedTo(taker, { x: cell.x + cell.w * .2, y: cell.y, w: cell.w * .6, h: cell.w * .6 }, course, l) }}><Drawing drawn={look.built("lamp", pl)} r={{ x: 0, y: 0, w: cell.w * .6, h: cell.w * .6 }} /></span>}
      {props.lying.length > 0 && !props.lyingOver && <OnBlockSigns at={b.at} on={props.lying} covered={false} phone={phone} shoulder={{ face: face.y, room: c.block - (seamHere === null ? 0 : ORE_W + (props.taken === 0 ? 0 : SEAM_TAKEN_W + 4) + (props.leaves === null ? 0 : SEAM_TAKEN_W + 4)) }} />}
      {(seamHere !== null || props.leaves !== null) && props.seamOver !== true && (
        // On a phone the seam's chip stands in the marks' row over its block, under the foes' plates: 30 px over the face,
        // as on the desk, it stood over the first foe's plate (delve-merge, 2026-12-20; the second touch player). Under a
        // thing standing on the face it stands in that row's marks (Course `seamOver`). Over the gas (gas.tsx).
        <div data-seam-row={b.at} aria-hidden={phone || undefined} {...seamQuiet} className="row" style={{ position: "absolute", right: 2, zIndex: 1, width: "max-content", ...(phone && s === null ? { top: -c.marks } : seamRowPlace(s !== null, face)), gap: 4, alignItems: "center", flexWrap: "nowrap", ...(phone ? { pointerEvents: "none" } : {}) }}>
          {seamHere !== null && <SeamChip course={course} cover={b.face || s === null ? null : { name: s.name, now: true }} floor={props.floor} diggers={props.diggers} />}
          <SeamTaken n={props.taken} />
          {props.leaves !== null && <OreLeft n={props.leaves} />}
        </div>
      )}
      {held !== null && (
        <Aimed cell={cell} held={held} at={b.at} act={props.act} say={props.say} over={props.over} harm={props.harm} idle={props.idle} />
      )}
    </div>
  );
}

/**
 * Where the seam's chip stands in the last block's cell: over the face, where a laid card's top would be; under a thing
 * that stands there, at the foot of the face, below the built thing's chips (T7 r4 fixer, 2026-12-09, looker-screen 2: a
 * wall standing on the face drew its health and its after tag along the cell's top, and the seam's chip lay over the
 * after tag's number).
 */
export function seamRowPlace(stands: boolean, face: Rect): CSSProperties {
  return stands ? { top: face.y + face.h - 2 - SEAM_CHIP_H } : { top: face.y - 30 };
}

/** The room the ore's chip takes at its block's right shoulder. */
const ORE_W = 44;

/** The seam's chip's height at its scale (a chip at 0.8 and its frame). */
export const SEAM_CHIP_H = 24;

/** What a place that takes the held card says: that it fits, or how the cards laid there make room (rearrange.ts). */
export const roomWords = (back: readonly number[] | undefined, names: string | undefined): string =>
  back === undefined ? "It can be laid here." : back.length === 0 ? "It goes in here, and the cards beside it make room." : `It takes this place, and ${names ?? "the card laid here"} ${back.length === 1 ? "goes" : "go"} back to your hand.`;

/** A block while a card is held: a block that takes it is the button that lays it there; one that does not says why. */
function Aimed(props: { readonly cell: Rect; readonly held: Spot; readonly at: number; readonly act: (key: ActionKey) => void; readonly say: Say; readonly over: Over; readonly harm: boolean; readonly idle: TipWords | null; readonly back?: string | undefined }) {
  const style: CSSProperties = { position: "absolute", inset: 0, padding: 0, minHeight: 0, minWidth: 0, background: "transparent", borderRadius: 6 };
  const h = props.held;
  // A refusal says why on hover as well as on a press: over a laid card it lies over the card's own tooltip (T7 r4
  // fixer, 2026-12-09, looker-screen 4: with a card held, a laid card's block said why only when pressed).
  // A refusal's Why asks the wiki about the engine's own reason (the YARD kit's design 2.4; shell wiki/store.ts `openWhy`).
  const tip = useTip({ title: `Block ${props.at + 1}`, line: "why" in h ? h.why : [...(props.idle === null ? [] : [props.idle.line]), ...(props.idle !== null && h.back === undefined ? [] : [roomWords(h.back, props.back)])].join(" "), ...("why" in h ? { more: { label: "Why?", go: () => openWhy(h.why, `Lay a card on block ${props.at + 1}`) } } : {}) }, { focusable: false });
  if ("key" in h)
    return (
      // Its name is the lay's ("Lay Pick on block 2"), as its aria-label: no hidden words inside it, which the screen
      // checks read as words cut inside a control (T7 integrator, 2026-12-09).
      // The card laid there takes a press at once (`LaidCard`), but not the second click of the double click that laid it.
      <span data-aimed="takes" data-aimed-harm={props.harm ? "" : undefined} data-aimed-idle={props.idle === null ? undefined : ""} style={{ display: "contents" }} onClickCapture={(e) => e.detail !== 0 && swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp })} onPointerOver={(e) => e.pointerType === "mouse" && props.over(h.key)} onPointerOut={() => props.over(null)}>
        {/* Over a laid card it says how that one makes room, and which goes back to the hand. It comes up as the card is
            picked and takes it at once (index.tsx `settleMs`). */}
        <ActionButton actionKey={h.key} tip={h.back === undefined && props.idle === null ? undefined : tip} attrs={{ "data-at-once": "" }} style={{ ...style, border: frameOf(props.harm, props.idle !== null) }}>
          <span />
        </ActionButton>
      </span>
    );
  return (
    <span data-aimed="refuses" style={{ display: "contents" }}>
      <UiButton onClick={() => props.say(h.why, props.at)} label={`Block ${props.at + 1}: ${h.why}`} tip={tip} style={{ ...style, border: "var(--stroke-hair) dashed var(--line)", opacity: 0.55, background: "var(--shadow)" }}>
        <span />
      </UiButton>
    </span>
  );
}

/**
 * The seam's ore left, on its face: the gem in its metal, as ore has everywhere (as asked, 2026-12-24: "the gem as the one sign for ore, over the seam too, in the metal's colour"). While a thing built on the last block covers the face, or a card laid there will,
 * the chip is dashed and says so: the ore stays under it and nothing digs it (T7 r2 fixer, 2026-12-09, looker-rules 4:
 * a wall laid on the face said the face digs, and once it stood the seam's ore was gone from the screen).
 */
function SeamChip(props: { readonly course: CourseView; readonly cover?: { readonly name: string; readonly now: boolean } | null; readonly floor: number | null; readonly diggers: string; readonly soft?: Soft | null }) {
  const { seam } = props.course;
  const said = seamSaid(props.course, props.cover ?? null, props.floor, props.soft ?? null, props.diggers);
  // With Names on, the chip and its name stand on a plate of the tooltip's inks: "Seam" lay half on the seam block's pale
  // top, white on it at 1.9:1 (G2 r2, looker-screen 8).
  const plate = useSnap().shell.settings.labels ? NAMED_CHIP : {};
  return <Chip glyph="ore" n={seam.ore} field={VALUE.seam} dashed={said.dashed} tip={{ title: said.title, line: said.line }} style={{ ...oreInks(seam.metal), ...plate }} />;
}

/**
 * The seam's chip's words, and whether it is dashed: covered by a thing that stands or a card laid there, one too soft to
 * dig it, or the face open to a dig.
 */
export function seamSaid(course: CourseView, cover: { readonly name: string; readonly now: boolean } | null, floor: number | null, soft: Soft | null, diggers: string = STARTER_DIGGERS): { readonly title: string; readonly line: string; readonly dashed: boolean } {
  const { seam } = course;
  const title = `${seam.ore} ${tierName(seam.metal)} ore`;
  if (cover !== null) return { title: `${title}, covered`, line: coverWords(cover.name, cover.now), dashed: true };
  // A digging card laid here at a tier too soft for the seam hits instead (T7 r5 fixer, 2026-12-09, looker-rules 2, looker-first-timer F1).
  if (soft !== null) return { title, line: softWords(soft), dashed: true };
  return { title, line: `${diggers === "" ? "" : `${diggers} laid here digs it instead of hitting${fromLevel(floor)}. `}What you dig is yours when you win.`, dashed: false };
}

/** A chip whose name Names prints under it, on a plate of the tooltip's inks, read on any ground under it. */
export const NAMED_CHIP: CSSProperties = { background: "var(--tip)", color: "var(--on-tip)", borderRadius: 6, padding: "0 2px 2px" };

/**
 * The seam's face in words: a Pick or a Mattock laid here digs, and below which tier it cannot (2.9), where the starter's
 * tier cannot dig it (T7 r5 fixer, 2026-12-09, looker-rules 2, looker-first-timer F1: in the Salt the face promised a
 * slate Pick a dig it could not make).
 */
export function faceWords(floor: number | null, diggers: string = STARTER_DIGGERS): string {
  // A4 r2 fixer (2026-12-19; LN443, LN446): the cards named are the starter's that dig under the keepsakes held
  // (`faceDiggers`): under Stamp a Pick digs no more, and the face said it did.
  if (diggers === "") return "The last block, where the ore is.";
  return `The last block, where the ore is. ${diggers} laid here digs ore instead of hitting${fromLevel(floor)}.`;
}
const fromLevel = (floor: number | null): string => (floor === null ? "" : `, if it activates at ${levelName(floor)} or higher`);

/** Why a digging card on the face hits instead: it fires at a tier too soft for the seam's metal. */
const softWords = (s: Pick<Soft, "name" | "tier" | "metal" | "hitsNone">): string => `${s.name} activates at ${levelName(s.tier)}, too low to dig ${tierName(s.metal)} ore, so it ${s.hitsNone === true ? "digs nothing" : "hits instead"}.`;

/**
 * What the face's covered chip says the Work does (page.ts `Says`, LN114, page.says-true): the card laid there stays on
 * its block. Said only of a thing no foe can break (a wall can fall in the foes' turn the Work's step ends with) and while
 * the forecast's Work does not end the fight, when nothing stays anywhere.
 */
export function coverSays(o: DelveObs, dataOf: (uid: number) => CourseCardData | null): Says | null {
  const c = faceCoverCard(o);
  if (c === null || o.turn === null || o.turn.after.won || dataOf(c.uid)?.wall !== undefined || !o.legal.some((l) => l.key === KEY.work)) return null;
  return { what: "stays", of: `card:${c.uid}`, n: null, on: [KEY.work] };
}

/** What becomes of a Work's ore under Burst the Vein (2026-12-22). */
const blastWords = (by: string): string => `Half this Work's ore, rounded up, goes up in ${by}'s blast. The rest is yours when you win the fight.`;

/** The words of the ore a card shakes loose as it fires, `blast` the card whose blast takes it (table.tsx `blastName`). */
const looseWords = (name: string, n: number, blast: string | null = null): TipWords => ({ title: "Ore shaken loose", line: `${name} shakes ${n} ore loose. ${blast === null ? "It's yours when you win the fight." : blastWords(blast)}` });

/** What a thing on the last block does to the seam: it covers the face while it stands. */
export const coverWords = (name: string, now: boolean): string =>
  `${name} ${now ? "stands" : "will stand"} on the last block. The ore stays under it, and nothing can dig there while it stands.`;

/** What a thing under a Shield-bearer's shield says before what it does. */
export const UNDER_SHIELD = "It stands here for the fight. While the shield is over it, it does nothing.";
/** What one under a Hall Miner says (2026-12-23). */
export const UNDER_MAN = "It stands here for the fight. While the Hall Miner is on it, it does nothing.";

/**
 * A block's words at rest. A thing that stands says what it does as well (T7 r1 p1 fixer, 2026-12-09, looker-rules 6: a
 * standing Cairn said only that it stands and fires, so the course could not be read back). One a laid card takes off its
 * block this Work stands there no longer than that (`leaves`; 2026-12-26: it said for the fight all the same).
 */
export function blockWords(b: CourseView["blocks"][number], course: CourseView, does: string | null, floor: number | null = null, diggers: string = STARTER_DIGGERS, leaves = false): TipWords {
  const title = `Block ${b.at + 1}`;
  const what = does === null ? "" : ` ${does}`;
  const covers = seamEnd(course) === b.at && course.seam.ore > 0 ? ` ${coverWords(b.stands?.name ?? "", true)}` : "";
  // A4 r3 (LN468): a wall that holds a Lamp Niche's light says so.
  const lamp = b.stands?.lamp === true ? ` ${LAMP_WORDS(b.stands.name, b.stands.flat).line}` : b.stands?.dark === true ? ` ${TAKEN_LIGHT}` : "";
  if (b.stands !== null) return { title: b.stands.name, line: (b.free ? "It stands here for the fight. Every block is taken, so a card laid here " + (b.stands.piece === undefined ? "sends it to the discard pile." : "takes its place.") : b.stands.under === "man" ? UNDER_MAN : b.stands.under === "shield" ? UNDER_SHIELD : leaves ? "It stands here and activates in this Work." : "It stands here for the fight and activates every turn.") + what + lamp + covers };
  if (b.rime) return { title, line: ((said) => `Frozen: ${said.charAt(0).toLowerCase()}${said.slice(1)}`)(frozenLine(b.thaws)) };
  if (b.shut !== undefined) return { title, line: `${b.shut} holds this block. No card can be laid here this turn.` };
  if (b.face && course.seam.ore > 0) return { title, line: faceWords(floor, diggers) };
  return { title, line: "Drag a card here to lay it." };
}

/**
 * A standing wall's words, in words the first fight has shown. In round 6 no starter card gave Guard, and the wall named
 * none (T7 r6 fixer, 2026-12-09, looker-first-timer F5); LN109's starter holds three Braces whose words say what Guard
 * does, so a wall says a hit meets her Guard first, as the rules do (course.guard-first; T7 r9 fight unit, 2026-12-11).
 * It mends at every fire after the one that builds it, in the same Work too (T7 r7 fixer, 2026-12-10, looker-rules 3:
 * "It gains health at each Work" undersold a Once More before a wall). `past`: the moves of the foes standing that pass
 * it (table.tsx `pastWalls`; 2026-12-22, beside a Lamp-thief whose hits did).
 */
export const wallLine = (past: string | null): string => `A hit that gets past your Guard strikes it before it reaches you.${past === null ? "" : ` ${past}`} It gains health each turn after the one it is laid in.`;

/** A wall's tag for what the Work as laid leaves of it: titled as a figure's after tag is (fight.tsx `AFTER_TITLE`). */
const AFTER_WALL = "Once the cards activate";

/** A wall as the Work as laid leaves it, and then the foes' shown hits (shape.tsx `Outcome.walls`). */
export type WallAfter = Omit<Outcome["walls"][number], "at">;

/**
 * What the foes' turn does to a wall, in words (2026-12-22): their shown hits' toll on it, and the hand it comes back to
 * where a Rebuild stands. Null where they do nothing to it.
 */
export const wallThen = (w: WallAfter): string | null =>
  w.health === 0 ? null : w.left === w.health ? null : w.left > 0 ? `Then the foes' hits leave it ${w.left}.` : `Then the foes' hits bring it down.${w.back > 0 ? ` It comes back to your hand next turn, ${levels(w.back)} higher.` : ""}`;

/** What a Rob the Walls takes from a wall in the Work as laid, in words; empty where none does (2026-12-22). */
const robbedLine = (w: WallAfter | null): string => (w?.robbed === undefined ? "" : ` The hit takes ${w.robbed} from it.`);

/** What a thing standing on a block says by its chips: a wall's health and what the Work leaves of it, or that it lies flat and stands again, a spike's number where it grows. */
export type BuiltSaid = { readonly health: Counted | null; readonly after: Counted | null; readonly flat: Counted | null; readonly lamp: (Counted & { readonly dark: boolean }) | null; readonly flatAfter: Counted | null; readonly spike: Counted | null; readonly back: Counted | null };

/** A chip's words and its number. */
type Counted = TipWords & { readonly n: number | null };

/** A wall the foes' shown hits bring down with a Rebuild standing, or the Work throws: its chip's words (2026-12-22). */
const comesBack = (name: string, w: WallAfter): Counted | null => (w.back > 0 ? { title: "Comes back", line: `${w.health === 0 ? "Your Work throws it" : "The foes' hits break it"}: ${name} comes back to your hand next turn, ${levels(w.back)} higher.`, n: null } : null);
/** Drawn as Rebuild's own face draws it: from the discard pile to the hand. */
const BackChip = (props: { readonly said: Counted }) => <Chip glyph="discard" lead={<><span aria-hidden="true">→</span><Glyph name="card" size={14} /></>} dashed u={0.7} tip={props.said} />;

/** A thing with a light of its own as a foe has just taken that: it stands there without it. */
function unlit({ lamp: _lamp, ...s }: NonNullable<CourseView["blocks"][number]["stands"]>): NonNullable<CourseView["blocks"][number]["stands"]> {
  return { ...s, dark: true };
}

/** The words of what stands on a block, chip by chip (`Built`), and on a phone, as the block's list (`builtListed`). */
export function builtSaid(s: NonNullable<CourseView["blocks"][number]["stands"]>, wall: WallAfter | null, won: boolean, past: string | null = null): BuiltSaid {
  const after = wall?.health ?? null;
  // A row that ends the fight leaves no foe to act (T7 r4 fixer, 2026-12-09, looker-rules 5).
  const toll = won || wall === null ? null : wallThen(wall);
  const then = won ? "" : ` ${toll ?? "The foes act after that."}`;
  return {
    health: s.wall && !s.flat ? { title: `${s.name}: ${s.health} health`, line: toll === null || after !== s.health ? wallLine(past) : `${wallLine(past)} ${toll}`, n: s.health } : null,
    // What the Work as laid leaves of it, before the foes act (T7 r2 fixer, 2026-12-09, looker-rules 5).
    after: s.wall && !s.flat && after !== null && after > 0 && (after !== s.health || wall?.robbed !== undefined) ? { title: AFTER_WALL, line: `${s.name} has ${after} health.${robbedLine(wall)}${then}`, n: after } : null,
    flat: s.wall && s.flat ? { title: `${s.name} is down`, line: "It takes no hits now. It stands up again next turn.", n: null } : null,
    // The light a Lamp Niche put in this wall, dark while it lies flat (A4 r3, LN468).
    lamp: s.lamp === true ? { ...LAMP_WORDS(s.name, s.flat), n: null, dark: s.flat } : s.dark === true ? { title: `${s.name}: no light`, line: TAKEN_LIGHT, n: null, dark: true } : null,
    // A flat wall the Work stands again: the health it stands with (T7 r3 fixer, 2026-12-09, looker-rules 6: the Fold stood with 13 and hit for 13, and nothing showed it before Work).
    flatAfter: s.wall && s.flat && after !== null ? { title: AFTER_WALL, line: `${s.name} stands again with ${after} health.${then}`, n: after } : null,
    // A spike's own number only where it grows (Light the Room, Struck Lode): the Fold and Temper read a count instead,
    // drawn over the block, and a number that never moves said it grows (ask T5-fold-chip).
    spike: s.spike && s.grows > 0 ? { title: `${s.name}: ${s.n}`, line: spikeLine(s.grows), n: s.n } : null,
    back: won || wall === null ? null : comesBack(s.name, wall),
  };
}

/** What stands on a block, as rows of the block's list on a phone, in its chips' order. */
function builtListed(b: BuiltSaid | null): readonly Listed[] {
  if (b === null) return NONE;
  const row = (w: Counted | null, glyph: string, lead?: string): readonly Listed[] => (w === null ? [] : [{ glyph, ...(lead === undefined ? {} : { lead }), title: w.title, line: w.line, n: w.n }]);
  return [...row(b.health, "wall"), ...row(b.after, "wall", "→"), ...row(b.flat, "wall"), ...row(b.lamp, "lamp"), ...row(b.flatAfter, "wall", "→"), ...row(b.spike, "spike"), ...row(b.back, "card")];
}

/** Where a wall stands while a foe comes up from under it: smaller and over the hole, so both are in sight. */
const overHole = (r: Rect): Rect => ({ x: r.x + r.w * .19, y: r.y - r.h * .19, w: r.w * .62, h: r.h * .62 });

/**
 * What stands on a block: the look's drawing, and its number (a wall's health, a spike's own). On a phone its chips take
 * no press: the block's tap lists them (`quiet`).
 *
 * They stand over what else is drawn on the block: the shade that says a held card cannot go here (`aimed`, `Aimed`), which
 * keeps the press, and a Great Digger's crack. Regressions (2026-12-23): the shade lay over them, so what a held card gives the
 * wall beside it could not be read, and on a phone the crack lay over the wall's health.
 */
function Built(props: { readonly said: BuiltSaid; readonly look: ReturnType<typeof builtLook>; readonly pl: Place; readonly r: Rect; readonly at: number; readonly quiet: boolean; /** It stands over a hole. */ readonly hole?: { readonly marks: boolean }; readonly aimed: boolean }) {
  const said = props.said;
  const quietNames = useQuietNames(props.quiet);
  const after = (w: Counted | null) => w !== null && <Chip glyph="wall" lead={<span aria-hidden="true">→</span>} n={w.n} field={VALUE.wallAfter(props.at)} dashed u={0.7} tip={w} />;
  // On a phone a wall has one sign for what it is and what it will be. Regression (a player on a phone, 2026-12-28): two signs, one under the
  // other, covered it whole, and two walls side by side could not be told from their blocks.
  const inOne = props.quiet && said.health !== null && said.after !== null;
  return (
    <>
      <Drawing drawn={look.built(props.look, props.pl)} r={props.hole === undefined ? props.r : overHole(props.r)} />
      <div className="row" aria-hidden={props.quiet || undefined} {...quietNames} style={{ position: "absolute", left: 2, top: props.hole?.marks === false ? -20 : 2, gap: 3, zIndex: 1, ...(props.quiet || props.aimed ? { pointerEvents: "none" } : {}) }}>
        {inOne ? <Chip glyph="wall" lead={<><span data-value-of={VALUE.wall(props.at)}>{said.health!.n}</span><span aria-hidden="true">→</span></>} n={said.after!.n} field={VALUE.wallAfter(props.at)} u={0.7} tip={said.after!} /> : <>
          {said.health !== null && <Chip glyph="wall" n={said.health.n} field={VALUE.wall(props.at)} tip={said.health} />}
          {after(said.after)}
        </>}
        {said.flat !== null && !(props.quiet && said.flatAfter !== null) && <Chip glyph="wall" tip={said.flat} dashed />}
        {/* A4 r3 (2026-12-19; LN468, LN450: a mark a card counts is one the screen shows): the light a Lamp Niche put in
            this wall, dark while it lies flat. */}
        {said.lamp !== null && <Chip glyph="lamp" dashed={said.lamp.dark} tip={said.lamp} />}
        {after(said.flatAfter)}
        {said.spike !== null && <Chip glyph="spike" n={said.spike.n} field={VALUE.spike(props.at)} tip={said.spike} />}
        {said.back !== null && <BackChip said={said.back} />}
      </div>
    </>
  );
}

/**
 * The box a laid card is laid out in, and the scale that fits it to its cell: never narrower than a card in the hand
 * at its widest at 1440 (table.tsx `HAND_WIDEST`), so a name that fits there fits on the course (T7 r3 fixer, 2026-12-09, looker-first-timer F2: at 1024 by 768 a block
 * is 93 px, three narrower than the hand's card, and "Light the Room" lost "Room" to a third line under its rare
 * corner). A cell wider than the hand's card (a wide card) is laid out at its own size.
 */
export function laidBox(cell: Pick<Rect, "w" | "h">): { readonly w: number; readonly h: number; readonly k: number } {
  // Never as a hand card grown past that (`handCardOf`). Regression (2026-12-22, 1728 by 934): the hand's cards grew and
  // the blocks did not, so a laid card's words were drawn at two thirds of their size.
  const k = Math.min(1, cell.w / HAND_WIDEST);
  return { w: Math.round(cell.w / k), h: Math.round(cell.h / k), k: Math.round(k * 1000) / 1000 };
}

/** How a card's face is drawn laid on its blocks. 2026-12-23, as asked: nothing on a laid card is under 16 px at 1728 wide; where its whole text does not stand at that, its first thing alone. */
export function laidFace(face: CardFace, cell: Pick<Rect, "w" | "h">): FaceAhead {
  const { w, h } = laidBox(cell);
  return { face, w, h, kindWord: false, short: "first" };
}
/** The cards of a turn's hand as they would lie, all read at one size where the player has the text larger, whichever of them lie there. */
export const laidRow = (l: FightLayout, dealt: readonly Dealt[]): readonly FaceAhead[] => dealt.map(({ face, takes }) => laidFace(face, cellAt(l.course, 0, takes)));

/** How much of its block a card laid on a thing that stands takes, from the foot up (2026-12-24): the thing is seen over it. */
const ON_THING = 0.44;
/** Where a card laid on `cell` is drawn: all of it, or its foot for one on a thing that stands. */
export function lyingAt(o: DelveObs, uid: number, cell: Rect, at = o.row.find((l) => l.uid === uid)?.at): Rect {
  const h = at !== undefined && o.turn?.onThing[uid]?.[at] !== undefined ? Math.round(cell.h * ON_THING) : cell.h;
  return { ...cell, y: cell.y + cell.h - h, h };
}

/** What of a laid card a foe stops, as `rowFace` finds it. */
type StoppedAs = NonNullable<ReturnType<typeof stoppedOn>>;

/** What says on a card what a foe strikes through on it (`STOPPED_CSS`). */
const struckOn = (face: CardFace, stopped: StoppedAs | null) => ({ "data-stopped": stopped ?? undefined, "data-stopped-line": hitLine(face, stopped), "data-stopped-first": face.stopped === true && !/\d/.test(face.first ?? "") ? "" : undefined, style: STOPPED_INK });

/** Whether the fight is over in the Work as laid before this card's turn comes. */
const isLate = (o: DelveObs, uid: number): boolean => o.turn?.idle.some((x) => x.uid === uid && x.why === "unfired") === true;

/**
 * A card the fight is over before: all of it is out, and the flag of the end is on its picture. Regression (a player by hand,
 * 2026-12-27): right of the blow that ended the fight a Pick lay on the ore as bright as any, "Hit 0 or dig 3" with the ore's 3
 * over it, and he wrote down ore that never came.
 */
const LATE: CSSProperties = { filter: "grayscale(1) brightness(.55)" };
function Late(props: { readonly r: Pick<Rect, "w" | "h">; readonly phone: boolean }) {
  const { r, phone } = props, size = phone ? Math.round(Math.min(r.w, r.h) * 0.56) : Math.round(Math.min(44, r.h * 0.32));
  return (
    <span data-late="" aria-hidden="true" style={{ position: "absolute", left: (r.w - size) / 2, top: phone ? (r.h - size) / 2 : r.h * LAID_BAND - 4, width: size, height: size, display: "grid", placeItems: "center", boxSizing: "border-box", ...enamel("iron"), pointerEvents: "none" }}>
      <Glyph name="late" size={Math.round(size * 0.74)} />
    </span>
  );
}

/** The card as it lies on its blocks: its box, its paper, what a foe strikes through on it, and whether it comes too `late`. `children`: its face, and what a press on it does. */
function Lying(props: { readonly face: CardFace; readonly stopped: StoppedAs | null; readonly late: boolean; readonly r: Pick<Rect, "w" | "h">; readonly children: ReactNode }) {
  const box = laidBox(props.r), { style, ...struck } = struckOn(props.face, props.stopped);
  return (
    <>
      <span {...struck} style={{ display: "block", width: box.w, height: box.h, ...LAID_WINDOW, ...style, ...(props.late ? LATE : {}), ...(box.k === 1 ? {} : { transform: `scale(${box.k})`, transformOrigin: "0 0" }) }}>
        {props.children}
      </span>
      {props.late && <Late r={props.r} phone={false} />}
    </>
  );
}

/** A card held over its blocks: the one that will lie there, as it will lie there. Regression (a test player, 2026-12-24): it was drawn as another face of its size, whose words had no room for a picture. */
export function HeldOver(props: { readonly m: Model; readonly o: DelveObs; readonly face: CardFace; readonly w: number; readonly h: number }) {
  const face = laysDown(props.o, props.face);
  return (
    <div style={{ position: "relative", width: props.w, height: props.h }}>
      <Lying face={face} stopped={stoppedOn(props.o, face.uid)} late={isLate(props.o, face.uid)} r={props}>
        <Card {...laidFace(face, props)} />
      </Lying>
      <HeldMark m={props.m} uid={props.face.uid} w={props.w} h={props.h} phone={false} />
    </div>
  );
}

/** The card a finger holds in the air, as the small card it is wherever it is held, struck through where a foe stops it (2026-12-24: its tile on the block was and it was not). */
export function HeldSmall(props: { readonly m: Model; readonly o: DelveObs; readonly face: CardFace; readonly w: number; readonly h: number }) {
  const { w, h } = props, face = laysDown(props.o, props.face), by = smallBy(face, props, useTextFactor()), late = isLate(props.o, face.uid), { style, ...struck } = struckOn(face, stoppedOn(props.o, face.uid));
  return (
    <div {...struck} style={{ position: "relative", width: w, height: h, ...style }}>
      <SmallCard face={face} w={w} by={by} style={{ position: "absolute", left: 0, bottom: 0, ...(late ? LATE : {}) }} />
      {late && <span style={{ position: "absolute", right: -8, top: -12, width: 34, height: 34 }}><Late r={{ w: 34, h: 34 }} phone /></span>}
      <HeldMark m={props.m} uid={face.uid} w={w} h={h} phone />
    </div>
  );
}

/** A card or thing on the course as its marks know it (signs.tsx `Bearer`). */
const bearer = (o: DelveObs, b: Bearer): Bearer => (stoppedOn(o, b.uid) === null ? b : { ...b, struck: true });

/**
 * What a foe will do to the card held in the air over its place, on that card, where it wears it laid. Regression (a test
 * player, 2026-12-24): the mark stood under it, on the block by its empty place in the hand.
 */
export function HeldMark(props: { readonly m: Model; readonly uid: number; readonly w: number; readonly h: number; readonly phone: boolean }) {
  const { w, h, phone } = props, o = pageObs(props.m), x = o?.row.find((y) => y.uid === props.uid);
  if (o === null || x === undefined) return null;
  const on = signsOn(signsOf(props.m)), b = bearer(o, { uid: x.uid, at: x.at, width: o.turn?.widths[x.uid] ?? 1, stands: false });
  const worn = wornBy(on, b, true), spared = phone ? [] : sparedBy(on, b), k = phone ? 1 : Math.min(1, w / 152);
  if (worn === null && spared.length === 0) return null;
  const at = phone ? { right: -6, top: -10 } : { left: 0, right: 0, top: h * LAID_BAND };
  return (
    <span data-held-mark={props.uid} aria-hidden="true" style={{ position: "absolute", display: "flex", justifyContent: "center", gap: 3, pointerEvents: "none", ...at }}>
      {worn !== null && <SignTag sign={worn.sign} n={worn.n} phone={phone} k={k} />}
      {spared.map((s, i) => <SignTag key={i} sign={s} n={String(s.n)} struck phone={phone} k={k} />)}
    </span>
  );
}

/** What a marked card says of the numbers that stay as they are at the tier it fires at. */
function staysBy(o: DelveObs, mark: FireMark): string {
  const played = playedGame(o.inner), card = o.inner.run.deck.find((x) => (x.uid as unknown as number) === mark.uid);
  const data = card === undefined ? null : cardData(played, card.card);
  return card === undefined || data === null ? "" : staysWords(data, card.tier, mark.tier, courseTuning(played));
}

/**
 * A laid card's tooltip: its words, and what a press does: it takes it back, or, with a `mouse`, takes it along (carried.ts).
 * Laid on the face at a tier too soft for its seam, it says it hits instead (T7 r5 fixer, 2026-12-09, looker-rules 2: the Pick's own words said it digs 2 ore).
 */
export function laidWords(o: DelveObs, uid: number, said: TipWords | null, phone = false, mouse = false): TipWords {
  const back = mouse ? "Click it to move it, or to take it back to your hand." : "Press it to take it back to your hand.";
  if (said === null) return { title: "A laid card", line: back };
  if (isLate(o, uid)) return { title: said.title, line: `${IDLE_WORDS.unfired.line} ${said.line} ${back}` };
  // Laid on a thing, what comes of it there (2026-12-24).
  const on = o.turn?.laidOn.find((x) => x.uid === uid), thing = on === undefined ? null : o.turn!.course.blocks[on.at]!.stands;
  if (on !== undefined && thing !== null) return { title: said.title, line: `${isGiven(o, uid) ? "" : `${said.line} `}${laidOnNote(on, thing, said.title).line} ${back}` };
  const soft = faceSoft(o, uid);
  const hits = soft === null || soft.uid !== uid ? "" : ` ${softWords(soft)}`;
  const short = o.turn?.idle.find((x) => x.uid === uid && x.why === "short");
  const unpaid = short?.why === "short" ? ` Your pack holds ${short.held}, so it does nothing this Work.` : "";
  // On a phone, whose tile holds no words, the face's own mark says it, and is listed with these.
  const digs = o.turn?.dug[uid]?.some((n) => n > 0) === true && !phone ? digFires(o, uid) : null, dug = digs === null ? "" : ` ${digWords(o.turn!.course, digs)}`;
  // Its sign counts the blows of every fire (2026-12-23: a Hammer that a Two-Headed Hammer fires twice shows 5 ×4 beside "for 5, twice").
  const fires = fireMarks((o.turn?.fires ?? []).filter((f) => f.guards !== true)).get(uid);
  const again = fires !== undefined && fires.times > 1 ? ` This Work activates it ${fires.times} times.` : "";
  // What it does in place of its own words (2026-12-24): Guard, or a hit of the front foe for its Guard.
  const covered = guardsInstead(o, uid), dealt = (o.turn?.dealt[uid] ?? []).filter((d) => d.guard === true).reduce((n, d) => n + d.amount, 0), turns = turnsGuard(o, uid);
  const instead = turns ? ` This turn the Guard ${covered ? "it gives in place of activating" : "it gives"} hits the front foe instead, for ${dealt}.` : covered ? ` This turn it does not activate: it gives ${(o.turn?.guards[uid] ?? []).reduce((a, b) => a + b, 0)} Guard.` : "";
  // A lifted card whose numbers do not all rise says so: its number on the row stands where it was.
  const same = fires !== undefined && o.turn?.lifts.some((x) => x.to === uid) === true ? staysBy(o, fires) : "", stays = same === "" ? "" : ` ${same}`;
  // Its number is what they come to.
  const walls = wallHits(o, uid), each = walls === "" ? hitsInTurn((o.turn?.dealt[uid] ?? []).filter((d) => d.guard !== true)) : "";
  return { title: said.title, line: `${said.line}${stays}${dug}${instead}${again}${hits}${unpaid}${walls}${each === "" ? "" : ` In this Work it hits for ${each}.`} ${back}` };
}

/**
 * A laid card's window on the card's own paper, its glyph in the card's ink, until its picture is there: the shell's
 * window is the night's ink, and a dark box in every laid card was a point of the figures' band at 1024 by 768 (T7 r7
 * fixer, 2026-12-10, looker-screen 1).
 */
export const LAID_WINDOW = { "--ground": "var(--card)", "--paper": "var(--on-card)", "--card-frame": "var(--card)" } as CSSProperties;

/**
 * What a foe keeps a card or thing on the course from doing in the Work as laid: its hits (the Risen Stone it sticks in, a
 * shut shell), or all it does (a card spent on a stone, what lies under a shield or a Hall Miner); null where nothing is.
 * Regression (a stranger, 2026-12-23): "Against the stone man my Mattock lost its hit number. I took it for a fault of the
 * row." So the number stays on the card, struck through, and no sign stands beside it. The same stroke wherever a foe
 * stops a card: under a shield a shade and a 0 said it till then.
 */
export function stoppedOn(o: DelveObs, uid: number): "hit" | "all" | null {
  const { turn } = o;
  if (turn === null) return null;
  const by = (kind: FoeSign["kind"]) => turn.after.signs.filter((s) => s.kind === kind && "card" in s.on && s.on.card === uid).map((s) => turn.course.foes.find((f) => f.uid === s.foe)?.ask);
  if (splitsHim(turn, uid)) return null;
  if (by("breaks").length > 0 || by("stops").some((ask) => ask !== "shell")) return "all";
  return (turn.dealt[uid] ?? []).length > 0 || turn.stopped[uid] === undefined ? null : "hit";
}

/** Whether a card is the one that splits a Risen Stone: it keeps the number it strikes with, whole, for what it does there is the best of the fight. */
const splitsHim = (turn: CourseTurn, uid: number): boolean => turn.after.signs.some((s) => s.kind === "sticks" && "card" in s.on && s.on.card === uid && turn.after.signs.some((x) => x.kind === "splits" && x.foe === s.foe));

/** The stroke through what a foe keeps from happening, in the foes' rose: on a card its first number is struck by the card itself (`CardFace.stopped`), and all its words where all it does is stopped; on a phone's tile, which holds no words, and on a thing that stands, it lies across.
 * Regression (a run by mouse, 2026-12-24): "Guard hits" has no number, so a Drop Your Guard spent on a stone lay there as if it worked, and the Guard it was to turn stayed Guard. */
const STOPPED_CSS = `[data-stopped="all"] [data-card-line], [data-stopped-first] .card-first, ${[1, 2, 3].map((n) => `[data-stopped-line="${n}"] :nth-child(${n} of [data-card-line])`).join(", ")} { text-decoration: line-through; text-decoration-thickness: 0.12em; text-decoration-color: var(--stopped); }
[data-laid-tile][data-stopped]::after, [data-stands-stopped]::after { content: ""; position: absolute; left: -15%; right: -15%; top: 50%; height: 4px; margin-top: -2px; background: ${INK.rose}; box-shadow: 0 0 0 1.5px ${INK.key}; transform: rotate(-38deg); }
[data-stands-stopped]::after { left: 0; right: 0; }`;

/** Which of a face's sentences says the hit a foe stops, where that is not the first thing it says. */
function hitLine(face: CardFace, stopped: "hit" | "all" | null): number | undefined {
  if (stopped !== "hit" || (face.first ?? "").startsWith("Hit ")) return undefined;
  const at = face.text.split("\n").findIndex((x) => /\bhits?\b/i.test(x));
  return at < 0 ? undefined : at + 1;
}
const STOPPED_INK = { "--stopped": INK.rose } as CSSProperties;

/** Whether a laid card gives Guard in place of what it does (2026-12-24: it lies right of a Hunker Down), and whether Guard it gives hits (right of a Drop Your Guard). */
const guardsInstead = (o: DelveObs, uid: number): boolean => o.turn?.fires.some((f) => f.uid === uid && f.guards === true) === true;
const turnsGuard = (o: DelveObs, uid: number): boolean => [...(o.turn?.dealt[uid] ?? []), ...(o.turn?.stopped[uid] ?? [])].some((d) => d.guard === true);

/** Whether a laid card is given to the thing it lies on, and does nothing itself (Heaped Cairn, Anvil, 2026-12-24). */
const isGiven = (o: DelveObs, uid: number): boolean => o.row.some((l) => l.uid === uid && o.turn?.onThing[uid]?.[l.at]?.given === true);
/** Whether a card laid on what stands at `at` takes it off its block in this Work: One Last Job and Capstone, by their own words. */
const takenOff = (o: DelveObs, at: number): boolean => o.row.some((l) => l.at === at && o.turn?.onThing[l.uid]?.[at] !== undefined && !isGiven(o, l.uid));
/** What a card shows on the blocks, laid or held over them: one that does nothing itself is its picture alone. "Hit 5" stood on a Pick over the Anvil, and "Hit 0" on it laid there. */
const laysDown = (o: DelveObs, face: CardFace): CardFace => (isGiven(o, face.uid) ? { ...face, first: "", text: "" } : face);

/** A card as the row on this page works it: its tier, its hits, the Guard it gives and its counts as the forecast's Work fires it. */
export function rowFace(o: DelveObs, uid: number): Faced | null {
  const c = o.inner.run.deck.find((x) => (x.uid as unknown as number) === uid);
  if (c === undefined) return null;
  if (isGiven(o, uid)) return faceOf(c, uid, o.inner);
  // The tier its last fire is at, as the block's mark says it.
  const tiers = (o.turn?.fires ?? []).filter((f) => f.uid === uid).map((f) => f.tier);
  // A4 r2 (LN446): its hits are the ones the preview's turn end deals (CourseTurn `dealt`), none where it deals none.
  // What a foe stops keeps its numbers: of a hit what it would have dealt, and of a card that never fires, by a foe or by the fight's end, its own.
  const stopped = stoppedOn(o, uid);
  const covered = guardsInstead(o, uid);
  const none = o.turn === null || stopped === "all" || isLate(o, uid), took = none ? 0 : (o.turn!.dug[uid] ?? []).reduce((a, n) => a + n, 0);
  const faced = faceOf(c, uid, o.inner, o.turn?.widths[uid], tiers.length === 0 ? undefined : Math.max(...tiers), o.turn?.counted[uid], o.turn?.scales[uid] ?? null, none ? undefined : ((stopped === null && (o.turn!.dealt[uid] !== undefined || !splitsHim(o.turn!, uid)) ? o.turn!.dealt : o.turn!.stopped)[uid] ?? []), true, o.turn?.after.honed?.[uid], none ? undefined : (o.turn!.guards[uid] ?? []), { took, ...(covered ? { covered } : {}) });
  const face: CardFace = stopped === null || hitLine(faced.face, stopped) !== undefined ? faced.face : { ...faced.face, stopped: true };
  // What another card or thing lifts in this Work is marked against what it does alone (lifts.tsx), and so is Guard it gives in
  // place of what it does, and Guard that hits (2026-12-24, Hunker Down and Drop Your Guard).
  const still = o.turn?.left?.works.some((x) => x.to === uid) === true;
  if (!still && !covered && !turnsGuard(o, uid) && o.turn?.lifts.some((x) => x.to === uid) !== true) return { ...faced, face };
  const alone = faceOf(c, uid, o.inner, o.turn!.widths[uid], undefined, o.turn!.counted[uid], o.turn!.scales[uid] ?? null, undefined, true, o.turn!.after.honed?.[uid], undefined, { took, alone: true }).face;
  // A rule that goes on from the printed number has it in front ("6, 6 more if the next card digs"), and that is no new one.
  // What a digging card hits for by a card in the hand is.
  return { ...faced, face: { ...face, was: { text: !still && face.text.endsWith(alone.text) ? face.text : alone.text, first: alone.first ?? "", cost: null } } };
}

/** A number on a card's face, with the word it follows where that begins its sentence ("Hit 15"). */
const NUMBER = /(?:\b([A-Z][a-z]*) )?(\d+(?:\u00d7\d+)?)/g;

/** The first number of a laid card's face that the row raises, and its word; null for a card none is raised of. */
function raisedTo(o: DelveObs, uid: number): Raised | null {
  const face = rowFace(o, uid)?.face, was = face?.was;
  if (face === undefined || was === undefined) return null;
  const now = /^(Hit|Guard) (\d+(?:×\d+)?)$/.exec(face.first ?? "");
  if (now !== null && !(was.first ?? "").startsWith(now[1]!) && (guardsInstead(o, uid) || turnsGuard(o, uid))) return { word: null, n: now[2]!, glyph: now[1] === "Guard" ? "guard" : "hit" };
  const raised = (now: string, before: string): Raised | null => {
    const had = new Set([...before.matchAll(NUMBER)].map((m) => m[2]));
    const m = [...now.matchAll(NUMBER)].find((x) => !had.has(x[2]));
    // A tile holds no words, so the number has their "twice" in it.
    const times = m?.[1] === "Hit" && !m[2]!.includes("×") ? timesSaid(face.text.split("\n")) : 1;
    return m === undefined ? null : { word: m[1] ?? null, n: times === 1 ? m[2]! : `${m[2]}×${times}` };
  };
  return raised(face.first ?? "", was.first ?? "") ?? raised(face.text, was.text);
}

/** How a laid card stands while a hand holds a card: held itself (its place, faint under the hand), or one that makes room. */
type Handled = "held" | "away" | "still" | null;

/** A held card's place on the course, faint: the card itself is under the hand. Held off the course it has none. */
const HANDLED: Readonly<Record<"held" | "away" | "still", CSSProperties>> = {
  held: { opacity: 0.45, pointerEvents: "none" },
  away: { opacity: 0, pointerEvents: "none" },
  still: { pointerEvents: "none" },
};

/**
 * A card laid on its blocks: one press lifts it back to the hand. It keeps the picture it had there. Regression (a fresh
 * player, 2026-12-22): a card laid swapped its picture for a sign, and looked like another card.
 */
function LaidCard(props: { readonly laid: Laid; /** What a foe has done to it in the Work being replayed. */ readonly goes: CSSProperties | null; readonly o: DelveObs; readonly turn: CourseTurn | null; readonly l: FightLayout; readonly listed: readonly Listed[]; /** On a phone, how far over it its press reaches: over its chips, which take none. */ readonly reach: number; /** How far up it stands (lifts.tsx `RAISED`). */ readonly up: number; readonly handled: Handled; readonly onDown: ((e: PointerEvent<HTMLElement>) => void) | undefined; readonly onTake: ((by: Taken) => boolean) | undefined }) {
  const { laid, o } = props;
  const c = o.inner.run.deck.find((x) => (x.uid as unknown as number) === laid.uid);
  const width = props.turn?.widths[laid.uid] ?? o.turn?.widths[laid.uid];
  const faced = rowFace(o, laid.uid);
  const cell = cellAt(props.l.course, laid.at, width ?? 1), whole = { ...cell, y: cell.y - props.up }, r = lyingAt(o, laid.uid, whole, laid.at);
  // Under its words, what the foes will do to it and to its blocks; on a phone the list of the blocks it covers too
  // (Course `coveredListed`).
  const mouse = useInputKind() === "mouse";
  const said = useSaid(listedWords(laidWords(o, laid.uid, faced?.said ?? null, isPhone(props.l), mouse && !isPhone(props.l)), props.listed));
  if (faced === null || c === undefined) return null;
  // A press lifts it back; a drag takes it along the course (the owner, 2026-12-22: "drag a laid card"). It takes
  // either as soon as it lies there (`data-at-once`): he has just put it there himself. Regression (2026-12-24): for half a
  // second it took none, as a control that has come up under a press meant for another (index.tsx `settleMs`). A card that
  // makes room for the one held steps over at the hand's pace.
  const onDown = props.onDown;
  const tip = onDown === undefined ? said : { ...said, onPointerDown: (e: PointerEvent<HTMLElement>) => (said.onPointerDown(e), onDown(e)) };
  // Where a phone's course scrolls, a finger that starts along it slides it, and one that starts up or down lifts the card.
  const step: CSSProperties = { touchAction: onDown === undefined ? undefined : isPhone(props.l) && props.l.phone.scrolls ? PAN_X : "none", transition: "left var(--t-fast), top var(--t-fast)", ...(props.handled === null ? {} : HANDLED[props.handled]), ...props.goes };
  const stopped = stoppedOn(o, laid.uid), late = isLate(o, laid.uid);
  if (isPhone(props.l)) return <PhoneLaid r={whole} tile={r} uid={laid.uid} card={c} o={o.inner} at={laid.at} tip={tip} listed={props.listed} reach={props.reach} stopped={stopped ?? undefined} raised={raisedTo(o, laid.uid)} {...(late ? { out: { look: LATE, sign: <Late r={r} phone /> } } : {})} style={step} />;
  const box = laidBox(r), face = laysDown(o, faced.face);
  // The mouse's own click takes it along (carried.ts); a finger's tap and a key's press lift it back to the hand.
  const onClick = (e: MouseEvent<HTMLElement>): void => {
    if (!byMouse(e) || props.onTake?.({ at: e, card: designRect(e.currentTarget.firstElementChild) }) !== true) return;
    e.preventDefault();
    e.stopPropagation();
  };
  return (
    <span data-laid={laid.uid} style={{ display: "contents" }} onClickCapture={onClick}>
    <ActionButton actionKey={KEY.lift(laid.uid)} tip={tip} attrs={{ "data-at-once": "" }} style={{ ...place(r), padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", textAlign: "left", zIndex: 2, ...step }}>
      <Lying face={face} stopped={stopped} late={late} r={r}>
        {/* With its peek (peek.tsx; G2): a right-click shows it raised above the course, and lifts nothing. */}
        <Peekable card={c} uid={laid.uid} o={o.inner} w={box.w} h={box.h} side="above" frame={false}>
          <Card {...laidFace(face, r)} zone={ZONE.block(laid.at)} />
        </Peekable>
      </Lying>
    </ActionButton>
    </span>
  );
}

/** A card that stood up in the Work being replayed, drawn built on its block until the step settles. */
function BuiltNow(props: { readonly laid: Laid; readonly done: DoneTo; readonly o: DelveObs; readonly l: FightLayout; readonly pl: Place }) {
  const card = props.o.inner.run.deck.find((x) => (x.uid as unknown as number) === props.laid.uid)?.card ?? null;
  const r = cellAt(props.l.course, props.laid.at);
  return (
    <div data-built-now={props.laid.at} style={{ ...place(r), pointerEvents: "none", ...goesBy(props.done, props.laid.uid, props.l.course.block + props.l.course.gap) }}>
      <WallStruck how={props.done.walls[props.laid.uid]} threw={props.done.threw[props.laid.uid]}>
        <Drawing drawn={look.built(standsLook(card, props.o.inner), props.pl)} r={{ x: 0, y: 0, w: r.w, h: r.h }} />
      </WallStruck>
    </div>
  );
}

/**
 * The mark over what fires more than once: ×N. On a phone it stands with no glyph before it: a block there is a finger
 * wide. Regression (2026-12-22): in the last fight at 750 by 340 the mark of a card that fires twice ran on under the
 * next block's. It says no tier: a raised card says the number it comes to (lifts.tsx), and a metal's number over an empty
 * block read as something still lying there (a stranger, 2026-12-23).
 */
function FireMarkView(props: { readonly phone: boolean; readonly at: number; readonly mark: FireMark }) {
  const m = props.mark;
  const words = fireWords(m);
  const tip = useTip(words);
  return (
    <span {...tip} role="img" aria-label={`${words.title}. ${words.line}`} data-fire-mark={props.at} className="row display" style={{ alignItems: "center", gap: 4, fontSize: "var(--fs-lg)", lineHeight: 1, flexWrap: "nowrap", flexShrink: 0 }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
        {!props.phone && <Glyph name="twice" size={18} />}
        <span data-value-of={VALUE.fireTimes(props.at)}>{`×${m.times}`}</span>
      </span>
    </span>
  );
}

/** What a fire changes nothing with, before Work (2.4: "and the block says so before Work"), by why. */
const IDLE_WORDS: Readonly<Record<Idle["why"], TipWords>> = {
  // As a person would say it (T7 r4 fixer, 2026-12-09, looker-rules 8).
  nothing: { title: "Changes nothing", line: "Nothing is in the next block, so what this card gives it goes to waste." },
  alone: { title: "Changes nothing", line: "Nothing is to its right, so what this card gives the cards on its right goes to waste." },
  unfired: { title: "Too late", line: "The fight is over before this card can activate." },
  // T7 r6 fixer, 2026-12-09 (looker-first-timer F4): Burst the Vein laid with no ore dug.
  empty: { title: "Changes nothing", line: "There is nothing for it to count, so it does nothing." },
  wants: { title: "Changes nothing", line: "What it is for is not there, so it does nothing." },
  still: { title: "Changes nothing", line: "There is nothing here for it to change, so it does nothing." },
  // One Last Job on what holds while it stands (2026-12-24, the words as they were asked for).
  falls: { title: "Changes nothing", line: "Going again changes nothing. It only falls." },
  short: { title: "Changes nothing", line: "Your pack holds too little ore for it to spend, so it does nothing. Ore dug this fight reaches your pack once you win." },
};

/**
 * What a card that finds nothing to count or act on in the Work as laid says, by the count it reads, or by its op where
 * it reads none (2026-12-22: the cards that read the ore, the lights and the hand, and Crust of Bread);
 * `IDLE_WORDS.empty` for any other.
 */
const EMPTY_LINES: Readonly<Partial<Record<Count | CourseOp["op"], string>>> = {
  oreBeyond: "You dig no ore this Work, and have dug none beyond the seam's own, so it hits for nothing.",
  oreLeft: "The seam has no ore left, so it gives no Guard.",
  light: "No light is lit when it activates, so it does nothing.",
  hand: "No card is left in your hand as it activates, so it hits for nothing.",
  fireHand: "No light is lit, or no card that hits is left in your hand, so nothing activates from it.",
  edgesFromHand: "No tool lies just right of it, or no tool is left in your hand, so nothing activates from it.",
  packWalls: "You have no wall.",
  mendWalls: "You have no wall.",
  robWalls: "You have no wall.",
  stagger: "You have no wall.",
  lampWalls: "You have no wall.",
  wall: "You have no wall.",
  putBack: "You have no ore from this fight to put back.",
  bone: "Nothing sleeps here.",
  drop: "No foe stands in front.",
  lost: "Last turn took nothing from you or your walls, so it heals nothing and hits for nothing.",
  // 2026-12-24: the cards that go by where they lie.
  hitLost: "The front foe has lost no health this turn when it activates, so it hits for nothing.",
  guardHits: "No card to its right gives Guard, so nothing hits.",
  blockTimes: "It lies on block 4 itself, so nothing there activates more often.",
};

/** The same of a card without which the Work is the same (`still`, 2026-12-25), where its op says what it did not find. */
const STILL_LINES: Readonly<Partial<Record<Count | CourseOp["op"], string>>> = {
  mendWalls: "No wall stands when it activates, so it does nothing.",
  stagger: "No wall stands when it activates, so it does nothing.",
  wall: "No wall stands when it activates, so it does nothing.",
  lampWalls: "No wall is beside it, so it does nothing.",
  cairnfall: "No Cairn stands when it activates, so it does nothing.",
};

/**
 * What one idle fire says: "nothing to its right" only when nothing is there (the `alone` event's count, ask
 * T5-alone-line); with cards there it does not change, it says that, and Temper names the edges it raises.
 */
export function idleWords(idle: Idle, data: CourseCardData | null): TipWords {
  if (idle.why === "empty" || idle.why === "wants") {
    if (data?.wall?.healthPer?.count === "oreDug") return { title: IDLE_WORDS.empty.title, line: "No ore is dug or shaken loose in this fight yet, so it has no health, and it breaks after this Work." };
    const line = data?.ops.map((x) => ("count" in x ? EMPTY_LINES[x.count] : EMPTY_LINES[x.op])).find((x) => x !== undefined);
    const kind = data?.ops.map(kindNamed).find((k) => k !== null) ?? null;
    return { title: IDLE_WORDS.empty.title, line: line ?? (kind === null ? IDLE_WORDS.empty.line : NOBODY[kind].idle) };
  }
  if (idle.why === "still" && idle.over) return { title: IDLE_WORDS.still.title, line: "This Work ends the fight without it too." };
  if (idle.why === "still") return { title: IDLE_WORDS.still.title, line: data?.ops.map((x) => ("count" in x ? STILL_LINES[x.count] : STILL_LINES[x.op])).find((x) => x !== undefined) ?? IDLE_WORDS.still.line };
  if (idle.why === "short") {
    const costs = spends(data);
    return costs === null ? IDLE_WORDS.short : { title: IDLE_WORDS.short.title, line: `It spends ${costs} ore and your pack holds ${idle.held}, so it does nothing. Ore dug this fight reaches your pack once you win.` };
  }
  if (idle.why === "falls" && idle.rings) return { title: "Only noise", line: "Going again only makes noise. Then it falls." };
  if (idle.why !== "alone" || idle.right === 0) return IDLE_WORDS[idle.why];
  const has = (op: CourseOp["op"]) => data?.ops.some((x) => x.op === op) === true;
  // A3 r1 (the true-text judge's T2): the edges by the keyword, not by hand-written names the pool outgrew.
  if (has("edgeTier")) return { title: "Changes nothing", line: data?.ops.some((x) => x.op === "edgeTier" && x.at === "next") === true ? "The next card is no tool, so it raises nothing." : "No tool is to its right for it to raise." };
  if (has("muffle")) return { title: "Changes nothing", line: "No card to its right digs, so it has nothing to quiet." };
  if (has("asHigh")) return { title: "Changes nothing", line: "No higher card is on its left, so it raises nothing." };
  if (has("hunker")) return { title: "Changes nothing", line: "You laid no card to its right, so it gives no Guard." };
  return { title: "Changes nothing", line: "No card to its right is one it changes, so what it gives goes to waste." };
}

/** The glyph a road's number is drawn with: a Cairn, raised walls (a wall alone is a wall's health; as asked, 2026-12-23), a tier, the row it weighs. */
export const SCALE_GLYPH: Readonly<Record<Scale["op"], GlyphName>> = { hitStanding: "cairn", foldMend: "fold", edgeTier: "tier", balance: "balance" };

/**
 * A count a road reads in the Work as laid (`CourseTurn.scales`), as a chip: its glyph and its count, its words a
 * tooltip; dashed for a Fold or a Temper the Work does not count (ask T5-fold-chip), and while a Rocking Stone does not
 * balance (2026-12-24): the cards on its left stand before its glyph, those on its right after it.
 */
export function ScaleChip(props: { readonly uid: number; readonly scale: Scale; readonly said: Said; readonly u?: number }) {
  const s = props.scale;
  const counts = !("counts" in s) || s.counts;
  return (
    <span data-scale-of={props.uid} data-counts={counts ? undefined : "false"} style={{ display: "inline-flex" }}>
      <Chip glyph={SCALE_GLYPH[s.op]} n={scaleNumber(s)} field={VALUE.scale(props.uid)} dashed={!counts} u={props.u ?? 0.7} tip={props.said} lead={counts || s.op === "balance" ? undefined : <Glyph name="idle" size={14} />} {...(s.op === "balance" ? { before: <span data-value-of={VALUE.scaleLeft(props.uid)}>{s.left}</span> } : {})} />
    </span>
  );
}

/** The words of the count a thing on the course reads, by its uid (its card's name and its size at its tier). */
function scaleSaid(o: DelveObs, uid: number, s: Scale, tier?: number): Said {
  const card = o.inner.run.deck.find((c) => (c.uid as unknown as number) === uid);
  const played = playedGame(o.inner);
  const data = card === undefined ? null : cardData(played, card.card);
  const t = courseTuning(played);
  const bar = edgeBarWords(t, starterTier(played));
  return scaleWords(card === undefined ? "" : cardLabel(card), s, scaleSize(data, tier ?? card?.tier ?? 1, t), bar === null ? "" : `${bar}.`);
}

/**
 * The face's own marks while a laid card covers it (T7 r1 p1 fixer, 2026-12-09, looker-rules 3, looker-first-timer F2:
 * the dig's take and the seam's ore were drawn under the laid card, so nothing on screen said what a dig would take):
 * what the card there digs, else the seam's ore left.
 */
function FaceMark(props: { readonly course: CourseView; readonly dig: FaceDig | null; readonly cover: string | null; readonly says?: Says | null; readonly floor: number | null; readonly diggers: string; readonly soft: Soft | null }) {
  if (props.dig === null) {
    const chip = <SeamChip course={props.course} cover={props.cover === null ? null : { name: props.cover, now: false }} floor={props.floor} diggers={props.diggers} soft={props.soft} />;
    return props.says === undefined || props.says === null ? chip : <span {...saysAttrs(props.says)} style={{ display: "contents" }}>{chip}</span>;
  }
  return <Chip glyph="ore" lead={<span aria-hidden="true">+</span>} n={comes(props.dig)} dashed u={0.75} tip={digSaid(props.course, props.dig)} style={oreInks(props.course.seam.metal)} />;
}

/** The words of the face's marks while a laid card covers it, as rows of its block's list on a phone (`FaceMark`'s chips). */
export function faceMarkListed(course: CourseView, dig: FaceDig | null, cover: string | null, floor: number | null, soft: Soft | null, diggers: string = STARTER_DIGGERS): readonly Listed[] {
  const pic = <Nugget metal={course.seam.metal} size={20} />;
  if (dig === null) {
    const seam = seamSaid(course, cover === null ? null : { name: cover, now: false }, floor, soft, diggers);
    return [{ glyph: "ore", pic, n: course.seam.ore, title: seam.title, line: seam.line }];
  }
  return [{ glyph: "ore", pic, n: comes(dig), ...digSaid(course, dig) }];
}

/** The ore a dig's sign counts: what it takes, and what a keepsake shakes loose beside it. */
const comes = (dig: FaceDig): number => dig.took + (dig.more?.n ?? 0);

/** The dig's chip on the face: what the card there takes. */
export const digSaid = (course: Pick<CourseView, "seam">, dig: FaceDig): TipWords => ({ title: dig.more === undefined ? `Digs ${dig.took} ore` : "Ore this Work", line: digWords(course, dig) });

/**
 * What the card on the face digs this Work, and whether it hits too: a fire that finds the seam dry, or too soft for it,
 * hits as the card's words say (2.9; T7 r6 fixer, 2026-12-09, looker-rules 3).
 */
export function digWords(course: Pick<CourseView, "seam">, dig: FaceDig): string {
  const { seam } = course, whose = seam.all === true ? "its" : "the seam's";
  // A4 r2 fixer (2026-12-19; LN446): the dig is the preview's own, and a Digging Cairn to its left adds ore to the seam in the
  // Work, so a dig may take more than the seam holds now: then it names no share of it ("digs 4 of its 2").
  const of = dig.took <= seam.ore ? ` of ${whose} ${seam.ore}` : "";
  const digs = `It digs ${dig.took}${of} ${tierName(seam.metal)} ore this Work`;
  const up = `${dig.more === undefined ? "" : ` ${dig.more.by} shakes ${dig.more.n} more loose.`}${dig.blast === undefined ? "" : ` ${blastWords(dig.blast)}`}`;
  if (dig.hits === null) return `${digs}.${up}`;
  if (dig.hits === 0) return `${digs}, instead of hitting.${up}`;
  return `${digs}. ${dig.hits === 1 ? "The other time it hits" : `The other ${dig.hits} times it hits`}, as its words say.${up}`;
}

const NO_SCALES: ReadonlyMap<number, { readonly uid: number; readonly scale: Scale; readonly tier: number | undefined }> = new Map();

const NO_DIGS: ReadonlyMap<number, FaceDig> = new Map();

/** The gap between the marks of a row over a block. */
const MARKS_GAP = 4;

/** A digit's width in the display face at `px`, as a share of its size (table.tsx's measure). */
const digit = (px: number): number => 0.62 * px;

/**
 * What an idle mark prints beside its glyph, after the ore's: for a card that spends more ore than the pack holds, what the
 * pack holds of what it takes, so the reason stands in sight beside a face that asks for 2 (2026-12-22: a player laid Throw
 * Ore with 1 ore and 4 dug, and only a hover said why it did nothing). As asked (2026-12-23), the ore's sign and "1/2" on
 * the desk and on a phone, where the desk said "pack holds 1".
 */
function idleSaid(idle: Idle, data: CourseCardData | null): string {
  const costs = spends(data);
  return idle.why !== "short" || costs === null ? "" : `${idle.held}/${costs}`;
}

/** The ore a card spends from the pack as it fires, or null for one that spends none. */
const spends = (data: CourseCardData | null): number | null => data?.ops.flatMap((x) => (x.op === "spendOre" ? [x.n] : []))[0] ?? null;

/** The size an idle mark's numbers are printed at, and the ore's sign before them with the gap after it. */
const IDLE_SAID_PX = 13, IDLE_ORE = { px: 15, gap: 2 } as const;

/**
 * How wide the forecast's marks over one block stand, unscaled: the fire mark (×N), the chip that says nothing changes,
 * and the face's own marks (what the card there digs and what its noise wakes, or the seam's ore).
 */
function rowMarksWidth(mark: Pick<FireMark, "times"> | undefined, idle: string | null, face: { readonly dig: number | null; readonly ore: number; readonly taken?: number } | null, wall: Pick<WallAfter, "health" | "back"> | null = null, scale: Scale | null = null, notes: readonly MarkNote[] = NO_NOTES, chips: readonly { readonly mark: string }[] = [], phone = false): number {
  const least = phone ? 0 : READ;
  const items: number[] = notes.map((x) => chipWidth(0.7, (x.lead === undefined ? 0 : 1) + String(x.n ?? "").length, least));
  if (mark !== undefined) items.push((phone ? 0 : 18 + 1) + (1 + String(mark.times).length) * digit(20));
  if (idle !== null) items.push(chipWidth(0.7, 0, least) + (idle === "" ? 0 : IDLE_ORE.px + IDLE_ORE.gap + nameWidth(idle, phone ? IDLE_SAID_PX : READ)));
  // A road's count: its glyph and its number, and a Fold or Temper that does not count wears the idle mark too.
  if (scale !== null) items.push(chipWidth(0.7, String(scaleNumber(scale)).length, least) + (scale.op === "balance" ? digit(18 * 0.7) + 2 : "counts" in scale && !scale.counts ? 14 + 2 * 0.7 : 0));
  // A laid wall's stand: its arrow is a digit's room.
  if (wall !== null) items.push(...(wall.health > 0 ? [chipWidth(0.7, 1 + String(wall.health).length, least)] : []), ...(wall.back > 0 ? [chipWidth(0.7, 1, least) + 16] : []));
  for (const c of chips) items.push(chipWidth(0.7, c.mark.length, least));
  if (face !== null) {
    if (face.dig === null) items.push(chipWidth(0.8, String(face.ore).length, least));
    else items.push(chipWidth(0.75, String(face.dig).length, least));
    if ((face.taken ?? 0) !== 0) items.push(SEAM_TAKEN_W);
  }
  return items.reduce((a, b) => a + b, 0) + Math.max(0, items.length - 1) * MARKS_GAP;
}

/**
 * The scale the forecast's marks over a block are drawn at: whole while they fit over the block and the gaps at its
 * sides, else smaller, on one line. Wrapped onto a second line, they lay under the card on the block, with their hovers
 * (T7 r2 fixer, 2026-12-09, looker-first-timer F2: at 1024 by 768 the dig's take and its noise lay under the Pick on the
 * seam's face).
 */
/** The smallest words a row of marks draws: a chip's number at u 0.7 (the shell's ChipFace sets it at 18 u). */
const MARKS_TEXT_PX = 18 * 0.7;

/**
 * The least a row of marks is shrunk to: its smallest words stay at the screen checks' text floor at every size of the
 * grid, as the design box scales them (T7 r9 integrator, 2026-12-11, screen.text-size: Drive Home's row, its fire, its
 * Cairns' count and the seam, shrank to 0.61 at 1024 by 768 and its count read 7.69 px under the floor of 8). A row wider
 * than its block at this scale reaches a little over the gaps beside it.
 */
const MARKS_LEAST = leastScale(MARKS_TEXT_PX);

/**
 * On a phone a row of marks shrinks no further than keeps its smallest words, a chip's number, at the phone's floor
 * (delve-merge, 2026-12-20, screen.phone-fits: a row shrunk to the desk's least drew its numbers at 8.65 px on a phone).
 */
const PHONE_MARKS_LEAST = Math.ceil((100 * PHONE.text) / MARKS_TEXT_PX) / 100;

function rowMarksScale(width: number, c: Pick<FightLayout["course"], "block" | "gap">, least: number = MARKS_LEAST): number {
  const room = c.block + c.gap;
  return width <= room ? 1 : Math.max(least, Math.floor((room / width) * 100) / 100);
}

/** What the Work as laid makes of the card on a block, as a chip over it: an edge it is this Work alone, the tiers it gives every edge after it, what a wall hits for. */
type MarkNote = { readonly glyph: GlyphName; readonly n?: number; readonly lead?: string; readonly title: string; readonly line: string; /** A foe's sign says it in its block's own list already. Its lead goes before its glyph: then a bite here. */ readonly signed?: true };
const NO_NOTES: readonly MarkNote[] = [];
const NO_CRAWLERS: ReadonlyMap<number, OverIt> = new Map();

/** What a card laid on a thing comes to, over the thing (2026-12-24). */
function laidOnNote(on: LaidOn, thing: Pick<NonNullable<CourseView["blocks"][number]["stands"]>, "name" | "wall">, card: string): MarkNote {
  if (on.does === "heaped") return { glyph: "cairn", n: on.n, title: `Counts as ${on.n} Cairns`, line: `${card} is gone for the fight, and the ${thing.name} counts as one Cairn more.` };
  if (on.does === "reworked") return { glyph: "tier", lead: "+", n: on.n, title: "Back next turn", line: `${card} does nothing this turn. It returns next turn, ${on.n === 1 ? "a level" : `${on.n} levels`} higher for the fight.` };
  return { glyph: "width", lead: "+", n: on.n, title: "Goes beside the blocks", line: `After this Work the ${thing.name} stands beside the blocks. It activates and counts as a Cairn there, and its block is free.${thing.wall ? " It is no wall there and stops no hits." : ""}` };
}
/** A Heaped Cairn with cards on it says how many Cairns it counts as. */
const heapNote = (s: NonNullable<CourseView["blocks"][number]["stands"]>): MarkNote | null =>
  s.cairns === undefined ? null : { glyph: "cairn", n: s.cairns, title: `Counts as ${s.cairns} Cairns`, line: "Each card laid on it is gone for the fight and made it count as one more." };

/** What the Work as laid and the foes' turn after it make of a card or thing, over its block: what a wall hits for, and whom a Swinging Gate sends to the end of the line (2026-12-24). */
function notesOf(course: CourseView, o: DelveObs, turn: Pick<CourseTurn, "after" | "laidOn" | "carried" | "strewn" | "heals">, names: Names, shaken: CourseTurn["shaken"]): ReadonlyMap<number, readonly MarkNote[]> {
  const row = o.row;
  const out = new Map<number, readonly MarkNote[]>();
  const places = [...course.blocks.flatMap((b) => (b.stands === null || row.some((x) => x.at === b.at) ? [] : [{ at: b.at, uid: b.stands.uid }])), ...row];
  for (const { at, uid } of places) {
    const hits = wallHit(o, uid), sent = [...new Set(turn.after.sent.filter((s) => s.by === uid).map((s) => s.foe))];
    const on = turn.carried[uid] ?? [], heals = turn.heals[uid];
    const notes: MarkNote[] = [
      ...(hits === null ? [] : [{ glyph: "hit" as const, n: hits.n, title: "Hits this Work", line: hits.line }]),
      // What a keepsake makes of it (28 December 2026), under that keepsake's name.
      ...(on.length === 0 ? [] : [{ glyph: "hit" as const, lead: "→", n: on.reduce((n, d) => n + d.amount, 0), title: KEEPSAKE_POOL.longhandle.name, line: `What is left as a foe falls hits the next one: ${listed(on.map((d) => `${names.foe(d.foe)} for ${d.amount}`))}.` }]),
      ...(heals === undefined ? [] : [{ glyph: "health" as const, lead: "+", n: heals, title: KEEPSAKE_POOL.supper.name, line: `It is still waiting when you win the fight, so it heals ${heals}.` }]),
      ...(sent.length === 0 ? [] : [{ glyph: "far" as const, lead: "→", title: "In the foes' turn", line: `${sent.map(names.foe).join(" and ")} ${sent.length === 1 ? "hits it and goes" : "hit it and go"} to the end of the line.` }]),
    ];
    if (notes.length > 0) out.set(at, notes);
  }
  for (const { at, n } of turn.strewn) out.set(at, [...(out.get(at) ?? []), { glyph: "guard", n, title: KEEPSAKE_POOL.bale.name, line: `This block is empty, so it gives ${n} Guard as the Work passes it.` }]);
  const blast = blastName(o);
  for (const { at, n, by } of shaken) out.set(at, [...(out.get(at) ?? []), { glyph: "ore", lead: "+", n, title: by, line: `This dig also shakes ${n} ore loose. ${blast === null ? "It's yours when you win the fight." : blastWords(blast)}` }]);
  for (const { at, stands } of course.blocks) {
    if (stands === null) continue;
    const on = turn.laidOn.find((l) => l.at === at), note = on === undefined ? heapNote(stands) : laidOnNote(on, stands, names.thing(on.uid));
    if (note !== null) out.set(at, [...(out.get(at) ?? []), note]);
  }
  // Where a Stone Hound will be once the turn is done, as asked (2026-12-22): "the row must show where each Hound stands
  // next turn before he commits a card." Its head there, drawn faint behind the row, lay under the block's other marks.
  for (const s of turn.after.signs) {
    if (s.kind !== "nears" || !("block" in s.on)) continue;
    const next: MarkNote = { glyph: "bitten", lead: "→", title: SIGN.nears.title, line: `${signText(s, names.foe(s.foe), names.thing, names.foe)} It bites there next turn.${s.on.block === 0 ? ` ${NONE_BEFORE}` : ""}`, signed: true };
    out.set(s.on.block, [...(out.get(s.on.block) ?? []), next]);
  }
  return out;
}

/** The mark over a card that does nothing in the Work as laid, with what it prints of why (`idleSaid`). */
function IdleChip(props: { readonly idle: Idle; readonly data: CourseCardData | null; readonly phone: boolean }) {
  const said = idleSaid(props.idle, props.data);
  const lead = said === "" ? {} : { lead: <span className="small" data-idle-short={said} style={{ display: "inline-flex", alignItems: "center", gap: IDLE_ORE.gap, fontSize: props.phone ? IDLE_SAID_PX : READ, whiteSpace: "nowrap" }}><Glyph name="ore" size={IDLE_ORE.px} />{said}</span> };
  return <Chip glyph="idle" dashed u={0.7} tip={idleWords(props.idle, props.data)} {...lead} />;
}

/**
 * The forecast's row over one block: its fire mark, what changes nothing there, and the face's own marks, on one line.
 * `beside`: a foe's head is over the right of the block (foe-things.tsx), or what lies on it has its sign there, whose
 * place is the left (on-block.tsx), so the row stands from its left.
 */
function RowMarks(props: { readonly at: number; readonly len: number; readonly l: FightLayout; readonly scale: number; readonly side?: MarksSide; readonly beside: boolean; readonly children: ReactNode }) {
  // On a phone no mark takes a press: the block under them reaches over their row and lists them (`Block` `listed`); the
  // first block's row and the last's stand from the course's ends (phone/course.tsx `marksSide`), or the last's on into
  // the room after the course where it has none before it (`phoneMarksScales`).
  const quiet = isPhone(props.l);
  const quietNames = useQuietNames(quiet);
  const anchor = quiet ? anchorOf(props.side ?? marksSide(props.at, props.len)) : anchorOf(props.beside ? "left" : "centre");
  return (
    <div data-marks-at={props.at} data-tip-clear="" data-marks-scale={props.scale} aria-hidden={quiet || undefined} {...quietNames} style={{ ...place(marksAt(props.l.course, props.at)), display: "flex", flexWrap: "nowrap", justifyContent: anchor.justifyContent, alignItems: "center", gap: MARKS_GAP, overflow: "visible", whiteSpace: "nowrap", zIndex: 4, ...(props.scale < 1 ? { transform: `scale(${props.scale})`, transformOrigin: anchor.transformOrigin } : {}), ...(quiet ? { pointerEvents: "none" } : {}) }}>
      {props.children}
    </div>
  );
}

/**
 * What a thing beside the course says of itself, by what it is: a Lampstone still lights; Light the Room stays lit and
 * lifts the cards laid by the lights lit (A4 r2, LN442); Temper raises the edges laid, by its count this Work (asks
 * T4-beside, T5-beside-marks: every thing there said it "still lights every foe", Temper too).
 */
function besideWords(b: Pick<BesideShown, "name" | "look" | "lights" | "cairns"> & Partial<Pick<BesideShown, "does">>, count: Said | null): TipWords {
  // Under a Capstone, whatever else it is (2026-12-26): what counts Cairns counts it there.
  const cairn = b.cairns === null ? "" : ` It counts as ${b.cairns === 1 ? "a Cairn" : `${b.cairns} Cairns`} there.`;
  switch (b.look) {
    case "lamp":
      // 2026-12-22: Glowworm Jar's number is the lights it is.
      return { title: b.name, line: `It stands beside the blocks and still lights every foe.${b.lights === null ? "" : ` ${jarLights(b.lights)}`}${cairn}` };
    case "light-room":
      // A4 r2 (2026-12-18, LN442 fault 1: "because it moves to the side it only activates once per battle"): it said it
      // grew and hit every foe for 0, a card it no longer is. It is a light that stays lit, and it lifts at every Work.
      return { title: b.name, line: `It stands beside the blocks, still lit for the rest of the fight: it is one of the lights lit, so every foe is lit. ${ROOM_LIFTS}` };
    case "temper":
      return { title: count?.title ?? b.name, line: `It stands beside the blocks, and as each Work starts it raises the tools you lay.${count === null ? "" : ` ${count.line}`}` };
    default:
      // 2026-12-22 (Fault Line, Ore Cart): it said each "fires as each Work starts", and neither does.
      return { title: b.name, line: `It stands beside the blocks for the rest of the fight.${cairn} ${b.does ?? ""}`.trim() };
  }
}

/** A number on a thing beside the course, at its foot: its glyph and the number, read with the thing's own hover. */
function Badge(props: { readonly glyph: GlyphName | null; readonly n: number; readonly field: string }) {
  const phone = useForm() === "phone";
  return (
    <span className="display" style={{ position: "absolute", right: 0, bottom: 0, display: "inline-flex", alignItems: "center", gap: 1, padding: "0 3px", minHeight: 16, fontSize: phone ? 14 : READ, lineHeight: 1, ...enamel("iron"), pointerEvents: "none" }}>
      {props.glyph !== null && <Glyph name={props.glyph} size={12} />}
      <span data-value-of={props.field}>{props.n}</span>
    </span>
  );
}

/** One thing beside the course, in its slot: its drawing, its number where it grows, its count where it reads one. */
function BesideItem(props: { readonly goes: CSSProperties | null; readonly b: BesideShown; readonly r: Rect; readonly pl: Place; readonly lit: boolean; readonly words: TipWords; readonly quiet: boolean; readonly sign: Sign | null; readonly signs: readonly Listed[]; /** The tiers it lifts others by now (lifts.tsx). */ readonly gives: number | undefined }) {
  const { b, r } = props;
  // Its card's page in the wiki.
  const tip = useTip(listedWords(props.words, props.signs), { focusable: false, page: b.card === null ? null : cardPage(b.card) });
  return (
    <div {...tip} data-beside={b.uid} data-lit={props.lit ? "true" : undefined} role="img" aria-label={`${props.words.title}. ${props.words.line}`} aria-hidden={props.quiet || undefined} style={{ ...place(r), pointerEvents: props.quiet ? "none" : "auto", outline: props.lit ? "var(--stroke-heavy) solid var(--focus)" : undefined, outlineOffset: 2, ...props.goes }}>
      <Drawing drawn={look.built(b.look, props.pl)} r={{ x: 0, y: 0, w: r.w, h: r.h }} />
      {b.n !== null && <Badge glyph={null} n={b.n} field={VALUE.besideN(b.uid)} />}
      {props.gives !== undefined && (
        <span style={{ position: "absolute", right: -4, bottom: -4, pointerEvents: "none" }}>
          <GivesTag uid={b.uid} n={props.gives} phone={props.quiet} />
        </span>
      )}
      {b.n === null && b.scale !== null && (b.scale.op !== "edgeTier" || props.gives === undefined) && <Badge glyph={SCALE_GLYPH[b.scale.op]} n={scaleNumber(b.scale)} field={VALUE.scale(b.uid)} />}
      {/* The hand that will take it, closing on it from above: the light and its number stay in sight. */}
      {props.sign !== null && (
        <span style={{ position: "absolute", left: "50%", bottom: "62%", transform: "translateX(-50%)", pointerEvents: "none" }}>
          <SignTag sign={props.sign} phone={props.quiet} k={props.quiet ? 0.9 : 0.86} />
        </span>
      )}
    </div>
  );
}

/**
 * What stands beside the course and holds no block (a Lampstone, Temper, Light the Room after the Work each is set),
 * each thing in its own slot of the column left of the course's first block, drawn as itself, with its number or its
 * count, lit while it fires as a Work starts (asks T4-beside, T3-lamp-beside, T5-lightroom-leaves, T5-beside-marks). The
 * column is the `beside` zone a card flies to when the Work moves it there, so it stands while empty too.
 */
function Beside(props: { readonly m: Model; readonly o: DelveObs; readonly l: FightLayout; readonly pl: Place; readonly firing: number | null }) {
  const items = besideOf(props.m);
  const slots = besideSlots(props.l, items.length);
  const col = props.l.beside, lifting = liftingOf(props.o.turn);
  const said = items.map((b) => besideWords(b, b.scale === null ? null : scaleSaid(props.o, b.uid, b.scale)));
  // On a phone the column is one tap that lists each thing in it: a thing is drawn under a finger's size (verify-r1).
  const phone = isPhone(props.l);
  const signs = signsOn(signsOf(props.m)).light, done = doneTo(stillDone(props.m), wallsHit(props.m));
  const told = items.map((b) => signsListed(signs.get(b.uid), namesOn(props.m)));
  const rows: readonly Listed[] = phone ? items.flatMap((b, k) => [{ glyph: BESIDE_GLYPH[b.look] ?? "wall", title: said[k]!.title, line: said[k]!.line, n: b.n ?? (b.scale === null ? null : scaleNumber(b.scale)) }, ...told[k]!]) : NONE;
  return (
    <div data-zone={ZONE.beside} data-region="beside" style={{ ...place(col), pointerEvents: "none" }}>
      {rows.length > 0 && <BesideReach r={{ x: 0, y: 0, w: col.w, h: col.h }} rows={rows} />}
      {items.map((b, k) => (
        <BesideItem key={b.uid} goes={((foe, course) => (foe === undefined || course === null ? goesBy(done, b.uid, 0) : carriedTo(foe, slots[k]!, course, props.l)))(done.lights.get(b.uid), courseOf(props.o))} b={b} r={rel(slots[k]!, col)} pl={props.pl} lit={props.firing === b.uid} words={said[k]!} quiet={phone} sign={tagOf(signs.get(b.uid))} signs={told[k]!} gives={lifting.by.get(b.uid)} />
      ))}
    </div>
  );
}

/** What the column beside the course is called where it lists the things in it. */
const BESIDE_TITLE = "Beside the blocks";

/** The glyph a thing beside the course is listed with, by its look. */
const BESIDE_GLYPH: { readonly [K in BuiltLook]?: GlyphName } = { lamp: "lamp", "light-room": "light-room", temper: "edge", lode: "ore", fault: "cracks", spike: "spike", marks: "marked", flaw: "flaw", frost: "ice", cart: "stands", stands: "cairn", heaped: "cairn", counting: "cairn", standing: "cairn", wedge: "cairn", digging: "cairn", rocking: "cairn" };

/** The phone's one tap over the column beside the course, listing what stands there. */
function BesideReach(props: { readonly r: Rect; readonly rows: readonly Listed[] }) {
  const tip = useSaid(listedWords({ title: BESIDE_TITLE, line: "" }, props.rows), { focusable: false, page: "t:beside-the-course" });
  return <span {...tip} {...listsAttrs(props.rows)} data-beside-reach="" style={{ ...place(props.r), pointerEvents: "auto" }} />;
}

/**
 * A press of Work shuts the tooltip open over it, so the Work's replay plays with nothing over the foes' chips and the
 * forecast. T7 r11 fixer (2026-12-11, looker-screen 5): Work's tooltip stayed open through 33 of 34 replays at 1024 and
 * 76 of 76 at 1440, over the Ice Cave's chips; the shell closes no tooltip on a press (ask T7-tip-press, for every game).
 */
export const workPressed = (): void => tips.clear();

/** Work, at the course's far end: enabled exactly while it is legal; E presses it too. */
/**
 * Work's own look, a block of the voxel world (L61: the control a player touches most is drawn in the game's own
 * character, and keeps its plain word): Wren's mustard face with the keyline round it and the block's deeper side under it,
 * as every button's now (blocks.ts), and the course's glyph beside the word. Regression (G2 r1 p1, looker-rules 10): Work was the same mustard button as
 * Skip, Leave and Continue, larger and nothing else.
 */
export const WORK_LOOK: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
};

/** How high Work stands at the least for the rivets it is held by: lower, they lay by its letters. */
const BOLTED = 56;
/** Work's word, as a share of its type's size, and a little to spare. */
const WORK_EM = 1.05 * capsEms("Work");
/**
 * Work's glyph, the gap and its word, in a button `w` by `h`: as large as the form draws them, and whole, clear of both
 * edges. Regression (2026-12-22): at 1024 by 768 the glyph and the word filled the button from edge to edge, and the "K"
 * lay on its border.
 */
export function workFace(w: number, h: number, phone: boolean): { readonly glyph: number; readonly gap: number; readonly px: number } {
  const [most, px, gap, pad] = phone ? ([22, 16, 4, 5] as const) : ([34, 26, 8, 9] as const);
  const room = w - 2 * pad;
  const glyph = Math.round(Math.min(most, h * 0.5, room * 0.27));
  return { glyph, gap, px: Math.min(px, Math.floor(((room - glyph - gap) / WORK_EM) * 10) / 10) };
}

/**
 * Whether a press on Work is only the replay's that plays: while a fight opens (`step` led into it), a press hurries that on
 * and works nothing. Regression (2026-12-23, asked of the quiet before a boss: a press ends it, "if that press does nothing
 * else"): the shell takes a press on a control on to it, so one on Work ended his coming and the turn, with no card laid.
 */
const workWaits = (replay: "own" | "other" | null, step: string | null): boolean => replay === "other" && !isWork(step);

/**
 * Whether the next press beside what is open only shuts it, on Work too: words a finger opened or a right click holds (the shell's Tip.tsx
 * `tapWhilePinned`), but for a finger's on Work's own. Regression (a player on a phone, 2026-12-28): Work stood as yellow as ever
 * beside Wren's sheet, and the press on it did nothing but shut that.
 */
const shutsFirst = (): boolean => {
  const o = tips.get();
  return o?.pinned === true && (o.by === "mouse" || (o.from ?? o.el).closest?.(`[data-control="${CONTROL.work}"]`) == null);
};

/** `held`: a card is picked up or read by a finger, and a press beside it puts it back. */
function Work(props: { readonly l: FightLayout; readonly turn: CourseTurn | null; readonly by: ActionKey; readonly held: boolean }) {
  const asleep = useSyncExternalStore(tips.subscribe, shutsFirst, shutsFirst) || props.held;
  const snap = useSnap(), legal = snap.legal.some((x) => x.key === KEY.work), waits = workWaits(snap.shell.replayKind, useStore().lastStep()?.key ?? null);
  const won = props.turn?.after.won === true;
  // The course as the cards and the keywords name it (T7 r4 fixer, 2026-12-09, looker-first-timer F5: Work called it "your row").
  // Work's page in the wiki is its term's (a hold's explanation goes there; its click is the Work's).
  const tip = useTip({ title: "Work", line: won ? "Everything on the blocks activates, block by block from the left, and the fight ends." : "Everything on the blocks activates, block by block from the left. Then the foes act.", key: "E" }, { page: "t:work" });
  const phone = isPhone(props.l);
  const face = workFace(props.l.work.w, props.l.work.h, phone);
  return (
    <ActionButton actionKey={props.by} control={CONTROL.work} moveOn="work" tip={tip} onPressed={workPressed} attrs={{ "data-work-look": props.l.work.h < BOLTED ? "" : "bolted", ...(asleep ? { "data-work-rests": "" } : {}) }} style={{ ...place(props.l.work), ...WORK_LOOK, fontSize: face.px, gap: face.gap, padding: 0, ...(waits ? { pointerEvents: "none" } : {}), ...(phone ? { zIndex: "var(--z-live)" } : {}) }}>
      <WorkLamp lit={legal && nothingToLay(props.turn)} room={props.l.work.y - props.l.course.y} phone={phone} />
      <Glyph name="work" size={face.glyph} />
      WORK
    </ActionButton>
  );
}

/** The card being dragged now, or null: the drag store's card, read as its uid alone so a move redraws nothing. */
export function useDragged(): number | null {
  const uid = () => drags.get()?.uid ?? null;
  return useSyncExternalStore(drags.subscribe, uid, uid);
}

/** The drop target under the card being dragged, or null. */
export function useDropUnder(): string | null {
  const over = () => drags.get()?.over ?? null;
  return useSyncExternalStore(drags.subscribe, over, over);
}

/**
 * Each road on a block and what it reads in the Work as laid, by its block: a thing standing there (not under a laid
 * card, which sends it to the discard pile), then each laid card on its first block, each with the tier it fires at.
 */
export function scalesOnBlocks(course: CourseView, row: readonly Laid[], turn: Pick<CourseTurn, "scales" | "fires">, under: ReadonlySet<number>): ReadonlyMap<number, { readonly uid: number; readonly scale: Scale; readonly tier: number | undefined }> {
  const out = new Map<number, { readonly uid: number; readonly scale: Scale; readonly tier: number | undefined }>();
  const firesAt = (uid: number): number | undefined => ((tiers) => (tiers.length === 0 ? undefined : Math.max(...tiers)))(turn.fires.filter((f) => f.uid === uid).map((f) => f.tier));
  for (const b of course.blocks) {
    const s = b.stands === null ? undefined : turn.scales[b.stands.uid];
    if (b.stands !== null && s !== undefined && !under.has(b.at)) out.set(b.at, { uid: b.stands.uid, scale: s, tier: firesAt(b.stands.uid) ?? b.stands.tier });
  }
  for (const x of row) {
    const s = turn.scales[x.uid];
    if (s !== undefined) out.set(x.at, { uid: x.uid, scale: s, tier: firesAt(x.uid) });
  }
  return out;
}

/** An empty picture over the tops of the blocks: the stage draws the dust off them here as the last of a row lands (skin/theatre.tsx `dust`). */
function RowDust({ l }: { readonly l: FightLayout }) {
  const cell = unitOf(l.stage), wide = Math.ceil(l.stage.w / cell);
  return <canvas data-row-dust="" aria-hidden="true" width={wide} height={OVER_ROW.high} style={{ position: "absolute", left: l.stage.x, top: cellAt(l.course, 0).y - OVER_ROW.up * cell, width: wide * cell, height: OVER_ROW.high * cell, imageRendering: "pixelated", pointerEvents: "none", zIndex: 1 }} />;
}

/** What a hand is given of the course: how a laid card is picked up, and what the pointer stands over with a card picked. */
export type Hands = { readonly onDown: ((uid: number, at: number) => (e: PointerEvent<HTMLElement>) => void) | undefined; /** A click of the mouse on a card laid from block `at`: whether it goes with the mouse now (carried.ts). */ readonly onTake: (uid: number, at: number, by: Taken) => boolean; readonly over: Over };

/**
 * `m` is the page as it is shown: while a card is held over a place, the row and its forecast as if it were laid there
 * (fight.tsx `Fight`). `real` is the row as it is: what a hand picks up, and which places take the card held.
 */
export function Course(props: { readonly m: Model; readonly real: Model; readonly l: FightLayout; readonly act: (key: ActionKey) => void; readonly say: Say; readonly hands: Hands; /** A finger has a card picked up or open to read. */ readonly held: boolean }) {
  const { m, l } = props;
  // The card held: picked up by a click, or dragged. Each block shows whether it takes it, and why not, in both (T7 r2
  // fixer, 2026-12-09, looker-screen 6, looker-rules 6: a drag outlined no block, and a block under a dragged Rubble
  // said "Drag a card here to lay it", its tooltip then standing over the refusal).
  const inAir = useDragged(), up = inAir ?? m.aim;
  // On WORK it counts for nothing (carried.ts `ON_KEY`): the blocks that take it are marked, and all else is as with no card up.
  const onKey = useOnKey(), dragged = onKey ? null : inAir;
  // With Names on a row of marks is drawn whole: each chip's name (the shell's ChipFace) is wider than its chip, so the
  // row reaches over the gaps beside its block either way, and shrunk to fit it the names fell under the text floor
  // (T7 r9 integrator, 2026-12-11: the Cairn's name under Drive Home's count chip read
  // 6.7 px at 1024 by 768, and 12.9 against 13 at 2560 by 1440 with the row held at 0.74).
  const named = useSnap().shell.settings.labels;
  const held = onKey ? null : up, overDrop = useDropUnder(), places = useHeldPlaces(props.real, up);
  const o = pageObs(m);
  const course = courseNow(m);
  if (o === null || course === null) return null;
  // The turn the page forecasts (the step's first page during a replay) and the newest, which a press reads.
  const shownTurn = o.turn;
  const turn = m.obs?.turn ?? null;
  const fired = m.view?.fired ?? 0;
  const lit = firingAt(m);
  const row = rowShown(m);
  const lies = props.real === m ? row : rowShown(props.real);
  // The blocks a laid card lies on: the card is the control there (a press lifts it), so no block's control lies under it.
  const blocksOf = (laid: readonly Laid[]): ReadonlySet<number> => new Set(laid.flatMap((x) => Array.from({ length: turn?.widths[x.uid] ?? o.turn?.widths[x.uid] ?? 1 }, (_, i) => x.at + i)));
  const under = blocksOf(row.laid);
  const taken = lies === row ? under : blocksOf(lies.laid);
  // The cards on the course as a hand has them: the row shown, and a laid card held off the course, kept in the page (not
  // drawn) until the hand lets go of it, as a finger's drag is held to the card it pressed.
  const handled = (uid: number): Handled => (uid === dragged || (row !== lies && !lies.laid.some((x) => x.uid === uid)) ? "held" : row !== lies ? "still" : null);
  const cards: { readonly laid: Laid; readonly handled: Handled }[] = [...row.laid.map((x) => ({ laid: x, handled: handled(x.uid) })), ...lies.laid.filter((x) => x.uid === dragged && !row.laid.some((y) => y.uid === x.uid)).map((x) => ({ laid: x, handled: "away" as const }))];
  // In the row's own order, kept while a hand rearranges it, so no card's drawing is taken out of the page and put back.
  const order = new Map(lies.laid.map((x, i) => [x.uid, i]));
  cards.sort((a, b) => (order.get(a.laid.uid) ?? cards.length) - (order.get(b.laid.uid) ?? cards.length));
  const lands = dragged === null || row === lies ? undefined : row.laid.find((x) => x.uid === dragged);
  const lifting = liftingOf(shownTurn), laidNow = new Set(row.laid.map((x) => x.uid));
  // Each thing's fires are its own mark, keyed by its uid; over a block, the mark of what fires there (ask T5-beside-marks)
  // more than once. A card whose own number counts every time has none ("Hit 5×2", "Guard 12"; on a phone the number on
  // its picture), and neither has one that is gone: only what lies or stands there. Regression (a stranger's round,
  // 2026-12-23): "Hit 5×2" stood under a ×2, and the dig's mark stood on over the empty block until the foes were done.
  const stays = new Set([...laidNow, ...row.built.map((x) => x.uid), ...course.blocks.flatMap((b) => (b.stands === null ? [] : [b.stands.uid]))]);
  const counted = (uid: number): boolean => {
    const first = laidNow.has(uid) ? (rowFace(o, uid)?.face.first ?? "") : "";
    return /^(?:Hit|Guard|Dig) /.test(first) && (!isPhone(l) || first.endsWith(` ${raisedTo(o, uid)?.n}`));
  };
  const marks: ReadonlyMap<number, FireMark> = new Map([...marksByBlock(fireMarks((shownTurn?.fires ?? []).filter((f) => f.guards !== true)))].filter(([, x]) => x.times > 1 && stays.has(x.uid) && !counted(x.uid)));
  const noise = noiseOf(o);
  const dig = fired === 0 ? digFires(o) : null;
  // What the fight is over before says so on the card itself (`Late`), and has no mark over it.
  const idle = fired === 0 ? (shownTurn?.idle ?? []).filter((x) => x.why !== "unfired") : [];
  // The face, when a laid card covers it: its marks stand over it in the forecast's row. On a desk a card that digs says
  // there itself what it takes ("Dig 2"), and the face has none (2026-12-23, as asked: "where the card says it, the older tag goes").
  // Under one that comes too late no ore is counted: none is dug any more.
  const face = course.blocks.find((b) => b.face && course.seam.ore > 0 && under.has(b.at) && !row.laid.some((x) => isLate(o, x.uid) && x.at <= b.at && b.at < x.at + (shownTurn?.widths[x.uid] ?? 1))) ?? null, faceSays = isPhone(l) || dig === null;
  // What lies on each block, and what will: over a card, a thing and a phone's block it is the first of the row's marks.
  // A stone that falls in the foes' turn where a card of hers lay is among it: the card covers its outline (signs.tsx
  // `SignGround`), and only the block's words told it (2026-12-25, the Hod-carriers of The Low Gallery on Hard).
  const told = signsOf(m), falls = new Set(told.flatMap((s) => (s.kind === "stone" && "block" in s.on && under.has(s.on.block) ? [s.on.block] : [])));
  const willLie = (at: number) => { const after = fired === 0 ? shownTurn?.after.blocks[at] : undefined; return after !== undefined && falls.has(at) ? { ...after, stone: true as const } : after; };
  const onBlock = new Map(course.blocks.map((b) => [b.at, lyingOn(b, willLie(b.at))] as const).filter(([, x]) => x.length > 0));
  const lyingOver = (at: number): boolean => onBlock.has(at) && (isPhone(l) || under.has(at) || course.blocks[at]!.stands !== null);
  // On a phone, the face a thing stands on: the seam's chip stands in the row of marks over its block, as a laid card's
  // face's does. Regression (delve-merge verify-r1, fell-face-wall at 750, 800 and 844): in a phone's block, a finger
  // wide, the wall's after chip wrapped under its health, and the seam's chip at the face's foot stood over its number.
  // So it does over a bare one that gives Guard (Straw Bale, 28 December 2026), whose mark lay on it.
  const strewn = new Set(fired === 0 ? shownTurn?.strewn.map((x) => x.at) : []);
  const seamOver = isPhone(l) ? (course.blocks.find((b) => seamEnd(course) === b.at && (b.stands !== null || onBlock.has(b.at) || strewn.has(b.at)) && course.seam.ore > 0 && !under.has(b.at)) ?? null) : null;
  // What is dug from another block than the ore's stands over whoever digs it.
  const digsBy = fired === 0 ? digsAfar(o, isPhone(l)) : NO_DIGS;
  const floor = digFloor(o, course);
  const diggers = faceDiggers(o);
  const walls: ReadonlyMap<number, WallAfter & { readonly name: string }> = fired === 0 ? laidWalls(o) : new Map();
  const then = shownTurn?.after.won === true ? "" : " The foes act after that.";
  const soft = fired === 0 ? faceSoft(o) : null;
  // What each road on a block reads in the Work as laid, at rest: a laid one's on its first block, a standing one's on
  // its block (asks T4-road-ops, T5-fold-chip).
  // What a Temper gives it says itself, and counts nothing beside it (lifts.tsx).
  const scaled = new Map([...(fired === 0 && shownTurn !== null ? scalesOnBlocks(course, o.row, shownTurn, under) : NO_SCALES)].filter(([, x]) => x.scale.op !== "edgeTier" || !lifting.by.has(x.uid)));
  // What a keepsake shakes loose beside a dig is in the dig's own sign (`FaceDig.more`); a card laid on a desk says its dig itself, so there it has a sign.
  const shakenBy = isPhone(l) ? [] : (shownTurn?.shaken ?? []).filter((x) => o.row.some((r) => r.uid === x.uid));
  const notes = fired === 0 && shownTurn !== null ? notesOf(course, o, shownTurn, namesOn(m), shakenBy) : new Map<number, readonly MarkNote[]>();
  // The thing beside the course firing now, as the Work starts.
  const now = fired > 0 ? shownTurn?.fires[fired - 1] : undefined;
  const besideFiring = now !== undefined && now.at < 0 ? now.uid : null;
  const played = playedGame(o.inner);
  const dataOf = (uid: number): CourseCardData | null => {
    const card = o.inner.run.deck.find((x) => (x.uid as unknown as number) === uid)?.card;
    return card === undefined ? null : cardData(played, card);
  };
  // The ore a card firing on its block shakes loose (Struck Lode), over that block while it fires: the moment beats.tsx
  // holds for it (ask T5-loosed-beat; T7 r9 integrator, 2026-12-11: the hold lit the block and nothing said why the run
  // bar's ore rose).
  const loosed = ((): { readonly at: number; readonly n: number; readonly name: string; readonly blast: string | null } | null => {
    if (now === undefined || now.at < 0) return null;
    const op = dataOf(now.uid)?.ops.find((x) => x.op === "loose");
    const card = o.inner.run.deck.find((x) => (x.uid as unknown as number) === now.uid);
    return op === undefined || op.op !== "loose" || card === undefined ? null : { at: now.at, n: stepsAt(op.n, card.tier), name: cardLabel(card), blast: blastName(o) };
  })();
  // An empty block's own mark (2026-12-22; left.tsx): counted by Leave a Gap.
  const counts = (uid: number): string => labelOf(o.inner, uid) ?? "A card";
  const empties = new Map(fired === 0 ? course.blocks.map((b) => [b.at, emptyChips(shownTurn, b.at, counts)] as const).filter(([, c]) => c.length > 0) : []);
  const signs = signsOn(told), digs = seamTaken(signs, course.len - 1);
  const crawlers = isPhone(l) ? overStanding(course, under, told) : NO_CRAWLERS;
  const rowAt = [...new Set([...[...onBlock.keys()].filter(lyingOver), ...digsBy.keys(), ...crawlers.keys(), ...empties.keys(), ...marks.keys(), ...idle.map((x) => x.at), ...(face === null || (!faceSays && digs === 0) ? [] : [face.at]), ...(seamOver === null ? [] : [seamOver.at]), ...walls.keys(), ...scaled.keys(), ...notes.keys(), ...(loosed === null ? [] : [loosed.at])])].sort((a, b) => a - b);
  const wallLine = (wall: WallAfter & { readonly name: string }): string => {
    const toll = then === "" ? null : wallThen(wall);
    return `${wall.name} stands with ${wall.health} health.${robbedLine(wall)}${toll === null ? then : ` ${toll}`}`;
  };
  // On a phone the marks over a block take no press: the block lists them, in the row's order.
  const phone = isPhone(l);
  const names = namesOn(m);
  const widthOf = (uid: number): number => turn?.widths[uid] ?? o.turn?.widths[uid] ?? 1;
  // What stands is one thing on all its blocks.
  const standing = (free: (at: number) => boolean): readonly Bearer[] => {
    const built = new Map<number, Bearer>();
    for (const b of course.blocks) {
      if (b.stands === null || !free(b.at)) continue;
      const has = built.get(b.stands.uid);
      built.set(b.stands.uid, { uid: b.stands.uid, at: has?.at ?? b.at, width: (has?.width ?? 0) + 1, stands: true, ...(seamEnd(course) === b.at && course.seam.ore > 0 ? { ore: true } : {}) });
    }
    return [...built.values()];
  };
  const laid = row.laid.map((x): Bearer => ({ uid: x.uid, at: x.at, width: widthOf(x.uid), stands: false }));
  const bearers: readonly Bearer[] = [...laid, ...standing((at) => !under.has(at))].map((b) => bearer(o, b));
  // The Gas Toad's gas over her blocks (gas.tsx), and what sets it off this turn.
  const gas = gasOn(m), gasLit = bearers.find((b) => b.uid === gas?.by) ?? null;
  // On a phone a standing thing's mark is over it, where its block may have marks of its own: it is the first of them then
  // (2026-12-22: the Mason's mark stood over the seam's count).
  const wornAt = new Map<number, Worn & { readonly uid: number }>();
  // One with no such row stands there alone, and the rows beside it give way to it.
  const wornAlone: { readonly at: number; readonly w: number }[] = [];
  const holes = holesIn(course);
  if (phone) for (const b of bearers.filter((x) => x.stands)) {
    if (holes.has(b.at)) continue;
    const worn = wornBy(signs, b);
    const at = rowAt.findLast((x) => x >= b.at && x < b.at + b.width);
    if (worn !== null && at !== undefined) wornAt.set(at, { ...worn, uid: b.uid });
    else if (worn !== null) wornAlone.push({ at: b.at, w: wornWidth(worn) });
  }
  // With Names on a phone's marks print no names (phone/names.tsx): their rows are scaled as with Names off.
  const printed = namesPrinted(named, phone);
  const marksListed = (at: number): readonly Listed[] => {
    if (!phone || !rowAt.includes(at)) return NONE;
    const mark = marks.get(at);
    const why = idle.find((x) => x.at === at);
    const wall = walls.get(at) ?? null;
    const back = wall === null ? null : comesBack(wall.name, wall);
    const sc = scaled.get(at) ?? null;
    const count = sc === null ? null : scaleSaid(o, sc.uid, sc.scale, sc.tier);
    return [
      ...(mark === undefined ? [] : [{ glyph: "twice", n: mark.times, ...fireWords(mark) }]),
      ...(why === undefined ? [] : [{ glyph: "idle", ...idleWords(why, dataOf(why.uid)) }]),
      ...(sc === null || count === null ? [] : [{ glyph: SCALE_GLYPH[sc.scale.op], ...(sc.scale.op === "balance" ? { lead: `${sc.scale.left}` } : {}), n: scaleNumber(sc.scale), title: count.title, line: count.line }]),
      ...(notes.get(at) ?? NO_NOTES).filter((x) => x.signed !== true),
      ...(loosed?.at === at ? [{ glyph: "ore", n: loosed.n, ...looseWords(loosed.name, loosed.n, loosed.blast) }] : []),
      ...(wall === null ? [] : [...(wall.health === 0 ? [] : [{ glyph: "wall", lead: "→", n: wall.health, title: AFTER_WALL, line: wallLine(wall) }]), ...(back === null ? [] : [{ glyph: "card", ...back }])]),
      ...(empties.get(at) ?? []).map((c) => ({ glyph: c.glyph, title: c.words.title, line: c.words.line })),
      ...(digsBy.has(at) ? faceMarkListed(course, digsBy.get(at)!, null, floor, null, diggers) : []),
      ...(face?.at === at ? faceMarkListed(course, dig, faceCover(o), floor, soft, diggers) : []),
    ];
  };
  const bareAt = (at: number): boolean => phone && bareOver(onBlock.get(at) ?? NOTHING, l.course.block / PHONE_MARKS_LEAST);
  /** The bare ore's block with its chip in the row: what the held card would leave of the ore stands beside it there. */
  const oreLeftAt = (at: number): boolean => seamOver?.at === at && seamOver.stands === null && places.leaves !== null;
  // How wide each block's row of marks stands unscaled; on a phone, each row's scale (`phoneMarksScales`).
  const widthAt = (at: number): number => {
    const why = idle.find((x) => x.at === at);
    const wall = walls.get(at) ?? null;
    const sc = scaled.get(at) ?? null;
    return rowMarksWidth(marks.get(at), why === undefined ? null : idleSaid(why, dataOf(why.uid)), face?.at === at ? { dig: dig === null ? null : comes(dig), ore: course.seam.ore, taken: digs } : digsBy.has(at) ? { dig: comes(digsBy.get(at)!), ore: course.seam.ore } : seamOver?.at === at ? { dig: null, ore: course.seam.ore, taken: digs } : null, wall, sc?.scale ?? null, notes.get(at), empties.get(at), phone) + (wornAt.has(at) ? wornWidth(wornAt.get(at)!) + MARKS_GAP : 0) + (crawlers.has(at) ? overWidth(crawlers.get(at)!, l.course) + MARKS_GAP : 0) + (lyingOver(at) ? lyingWidth(onBlock.get(at)!, phone, bareAt(at)) + MARKS_GAP : 0) + (oreLeftAt(at) ? SEAM_TAKEN_W + MARKS_GAP : 0);
  };
  const heads = headsOver(course);
  // The blocks a Great Digger comes up through this turn, and those of them a card is held over now: laid there as the page
  // shows it, or dragged over what stands there.
  const cracked = new Set(fired > 0 ? [] : told.flatMap((s) => ((s.kind === "bursts" || s.kind === "erupts") && "block" in s.on ? [s.on.block] : [])));
  const lifted = row.laid.filter((x) => handled(x.uid) === "held"), stirs = new Set([...cracked].filter((at) => overDrop === DROP.block(at) || lifted.some((x) => x.at <= at && at < x.at + widthOf(x.uid))));
  /** How many blocks the card laid from `at` lies on: 1 where a wall that stands does the hitting. */
  const firesWide = (at: number): number => { const x = cards.find((c) => c.laid.at === at); return x === undefined ? 1 : widthOf(x.laid.uid); };
  // The Adder lies over the row: over a block with a thing, a card or marks on it, its piece there lifts.
  const lying = course.foes.find(liesOn), pieces = lying === undefined ? [] : piecesOn(m, lying);
  const full = new Set([...under, ...rowAt, ...onBlock.keys(), ...course.blocks.flatMap((b) => (b.stands !== null || (b.face && course.seam.ore > 0) ? [b.at] : []))]);
  const did = stillDone(m), burnt = burntBlocks(m), told_ = doneTo(did, wallsHit(m), wallsThrew(m), rolledBy(m));
  // Closed up over what burnt, the course is so many blocks shorter at its end.
  const done = burnt.closed ? { ...told_, blocks: new Set([...told_.blocks, ...burnt.at.map((_, i) => course.len - 1 - i)]) } : told_;
  const dugOut = did.filter((s) => s.kind === "digs").length;
  // The room the course's window has after its last block, where the course ends short of it and does not scroll.
  const tail = isPhone(l) && !l.phone.scrolls && l.phone.blocks === course.len ? l.phone.courseView.x + l.phone.courseView.w - (l.course.x + course.len * (l.course.block + l.course.gap) - l.course.gap) : 0;
  // The open face's ore stands over its block with no row of marks: a row beside it gives way to it as to another row
  // (2026-12-22: a Hatchet's three fires and the edges it counts as stood over the ore's glyph).
  const openFace = course.blocks.find((b) => b.face && course.seam.ore > 0 && !rowAt.includes(b.at));
  const oreRow = openFace === undefined ? [] : [{ at: openFace.at, w: rowMarksWidth(undefined, null, { dig: null, ore: course.seam.ore, taken: digs }) }];
  const phoneRows = phone ? phoneMarksScales([...rowAt.map((at) => ({ at, w: widthAt(at), ...(onBlock.has(at) ? { left: true as const } : {}) })), ...oreRow, ...wornAlone], l.course, course.len, PHONE_MARKS_LEAST, MARKS_LEAST, MARKS_GAP, Math.max(0, tail)) : null;
  // On a phone a laid card covers its blocks whole, and no finger reaches them: what each would list (its frost, what
  // stands on it, the marks over it) is listed in the card's words instead, block by block.
  const won = fired === 0 && shownTurn?.after.won === true;
  const coveredListed = (x: { readonly at: number; readonly uid: number }): readonly Listed[] => {
    if (!phone) return NONE;
    const width = turn?.widths[x.uid] ?? o.turn?.widths[x.uid] ?? 1;
    return course.blocks.filter((b) => b.at >= x.at && b.at < x.at + width).flatMap((b) => [...lyingListed(onBlock.get(b.at) ?? [], true), ...builtListed(b.stands === null ? null : builtSaid(b.stands, null, won, pastWalls(o))), ...marksListed(b.at)]);
  };
  const nameOf = (uid: number): string => labelOf(o.inner, uid) ?? "the card laid here";
  // The card laid over a block, by name: a covered block's list is titled with it.
  const coverName = (at: number): string | null => {
    const x = row.laid.find((y) => y.at <= at && at < y.at + (turn?.widths[y.uid] ?? o.turn?.widths[y.uid] ?? 1));
    return x === undefined ? null : labelOf(o.inner, x.uid);
  };
  /** A block's signs in words, those of a stretch that runs over it too, and what stands on it. */
  const blockSigns = (at: number, uid: number | null, width = 1): readonly Listed[] => signsListed(signsAt(signs, at, uid, width), names);
  // The tier a thing standing on a block fires at this Work, when the row raises it past its own.
  const raisedAt = (b: CourseView["blocks"][number]): number | null => {
    const tiers = (shownTurn?.fires ?? []).filter((f) => f.uid === b.stands?.uid).map((f) => f.tier);
    const top = tiers.length === 0 ? null : Math.max(...tiers);
    return top !== null && b.stands !== null && top > b.stands.tier ? top : null;
  };
  return (
    <div data-region="course" data-table="">
      {phone && <style>{PHONE_MARKS_CSS}</style>}
      {bearers.some((b) => b.struck === true) && <style>{STOPPED_CSS}</style>}
      {(did.length > 0 || done.rolls.size > 0 || Object.keys({ ...done.walls, ...done.threw }).length > 0) && <style>{MOVED_CSS}</style>}
      {phone && named && <style>{PHONE_QUIET_CSS}</style>}
      {cracked.size > 0 && held !== null && <style>{STIRS_CSS}</style>}
      <CourseWindow l={l}>
      {lying !== undefined && <AdderRow uid={lying.uid} pieces={pieces} was={lying.pieces} full={full} l={l} front={false} dark={standsDark(m, lying.uid)} />}
      <FoeThings layer="behind" course={course} covered={under} signs={did} will={told} carries={m.view?.carries} l={l} />
      {course.blocks.map((b) => (
        <Block key={b.at} done={done} rise={riseOver(b.at, did, { course, covered: under, l })} ground={held === null || !cracked.has(b.at) ? null : stirs.has(b.at) ? "stirs" : "cracked"} b={b} o={o} course={course} l={l} aim={fired === 0 && !taken.has(b.at) ? up : null} turn={turn} harm={places.harm.has(b.at)} idle={places.idle.get(b.at) ?? null} leaves={held !== null && seamEnd(course) === b.at ? places.leaves : null} lit={lit === b.at ? firesWide(b.at) : 0} covered={under.has(b.at)} act={props.act} say={props.say} over={props.hands.over} wallAfter={fired === 0 && !under.has(b.at) ? (shownTurn?.after.walls.find((w) => w.at === b.at) ?? null) : null} firesAt={raisedAt(b)} won={fired === 0 && shownTurn?.after.won === true} floor={floor} diggers={diggers} listed={marksListed(b.at)} taken={digs} signs={blockSigns(b.at, under.has(b.at) ? null : (b.stands?.uid ?? null))} coveredBy={under.has(b.at) ? coverName(b.at) : null} lying={onBlock.get(b.at) ?? NOTHING} lyingOver={lyingOver(b.at)} {...(seamOver?.at === b.at ? { seamOver: true } : {})} {...(holes.has(b.at) ? { hole: { marks: rowAt.includes(b.at) } } : {})} />
      ))}
      {/* Over the blocks and behind the cards laid on them (theirs is 2), whose names it hid as it rose. */}
      <RowDust l={l} />
      <FoeThings layer="front" course={course} covered={under} signs={did} will={told} stirs={stirs} l={l} inRow={crawlers} />
      {dugOut > 0 && (
        <span key={`ore-${dugOut}`} data-seam-leaves={dugOut} aria-hidden="true" style={{ ...place(cellAt(l.course, course.len - 1, 1)), display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", zIndex: 3, ...LEAVES }}>
          <Glyph name="ore" size={phone ? 26 : 44} />
        </span>
      )}
      {gas !== null && <GasOnBlocks gas={gas} lit={gasLit} full={new Set(bearers.filter((b) => b.stands).flatMap((b) => Array.from({ length: b.width }, (_, i) => b.at + i)))} course={l.course} phone={phone} />}
      <SignGround on={signs} course={l.course} cut={cutStones(course)} full={new Set(bearers.flatMap((b) => Array.from({ length: b.width }, (_, i) => b.at + i)))} phone={phone} />
      {rowAt.map((at) => {
        const mark = marks.get(at);
        const why = idle.find((x) => x.at === at);
        const wall = walls.get(at) ?? null;
        const back = wall === null ? null : comesBack(wall.name, wall);
        const sc = scaled.get(at) ?? null;
        const width = widthAt(at);
        return (
          <RowMarks key={`marks-${at}`} at={at} len={course.len} l={l} beside={heads.has(at) || onBlock.has(at)} scale={printed ? 1 : (phoneRows?.get(at)?.scale ?? rowMarksScale(width, l.course))} {...(printed || phoneRows?.get(at) === undefined ? {} : { side: phoneRows.get(at)!.side })}>
            {lyingOver(at) && <OnBlockSigns at={at} on={onBlock.get(at)!} covered={under.has(at) || course.blocks[at]!.stands !== null} phone={phone} bare={bareAt(at)} />}
            {wornAt.has(at) && <SignTag sign={wornAt.get(at)!.sign} n={wornAt.get(at)!.n} phone />}
            {mark !== undefined && <FireMarkView phone={phone} at={at} mark={mark} />}
            {why !== undefined && <IdleChip idle={why} data={dataOf(why.uid)} phone={phone} />}
            {(notes.get(at) ?? NO_NOTES).map((x) => (
              <Chip key={x.glyph} glyph={x.glyph} n={x.n ?? null} dashed u={0.7} tip={x} {...(x.glyph === "ore" ? { style: oreInks(course.seam.metal) } : {})} {...(x.lead === undefined ? {} : { lead: <span aria-hidden="true" {...(x.signed === true ? { style: { order: -1 } } : {})}>{x.lead}</span> })} />
            ))}
            {/* After the wall's hit, which a card held on a phone's next block would lie over (2026-12-23). */}
            {sc !== null && <ScaleChip uid={sc.uid} scale={sc.scale} said={scaleSaid(o, sc.uid, sc.scale, sc.tier)} />}
            {loosed?.at === at && <Chip glyph="ore" lead={<span aria-hidden="true">+</span>} n={loosed.n} tip={looseWords(loosed.name, loosed.n, loosed.blast)} style={oreInks(course.seam.metal)} />}
            {/* The health a wall laid now stands with, where the Work builds and mends it (T7 r5 fixer, 2026-12-09, looker-rules 6). */}
            {wall !== null && wall.health > 0 && <Chip glyph="wall" lead={<span aria-hidden="true">→</span>} n={wall.health} field={VALUE.wallAfter(at)} dashed u={0.7} tip={{ title: AFTER_WALL, line: wallLine(wall) }} />}
            {back !== null && <BackChip said={back} />}
            {(empties.get(at) ?? []).map((c) => (
              <Chip key={c.glyph} glyph={c.glyph} {...(c.mark === "" ? {} : { lead: <span>{c.mark}</span> })} dashed u={0.7} tip={c.words} />
            ))}
            {digsBy.has(at) && <FaceMark course={course} dig={digsBy.get(at)!} cover={null} floor={floor} diggers={diggers} soft={null} />}
            {face?.at === at && faceSays && <FaceMark course={course} dig={dig} cover={faceCover(o)} says={coverSays(o, dataOf)} floor={floor} diggers={diggers} soft={soft} />}
            {face?.at === at && <SeamTaken n={digs} />}
            {seamOver?.at === at && <SeamChip course={course} cover={seamOver.face || seamOver.stands === null ? null : { name: seamOver.stands.name, now: true }} floor={floor} diggers={diggers} />}
            {seamOver?.at === at && <SeamTaken n={digs} />}
            {oreLeftAt(at) && <OreLeft n={places.leaves!} />}
            {crawlers.has(at) && <OverMark at={at} {...crawlers.get(at)!} c={l.course} />}
          </RowMarks>
        );
      })}
      {row.built.map((x) => (
        <BuiltNow key={`built-${x.uid}`} laid={x} done={done} o={o} l={l} pl={course.place} />
      ))}
      {cards.map(({ laid: x, handled }) => (
        <LaidCard key={`laid-${x.uid}`} laid={x} goes={goesBy(done, x.uid, l.course.block + l.course.gap) ?? (handled === "held" && [...stirs].some((at) => x.at <= at && at < x.at + widthOf(x.uid)) ? STIRS : null)} o={o} turn={turn} l={l} listed={[...blockSigns(x.at, x.uid, widthOf(x.uid)), ...coveredListed(x)]} reach={held === null ? l.course.marks : 0} up={lifting.to.has(x.uid) ? RAISED[phone ? "phone" : "desk"] : 0} handled={handled} onDown={fired === 0 && turn !== null ? props.hands.onDown?.(x.uid, x.at) : undefined} onTake={fired === 0 ? (by) => props.hands.onTake(x.uid, x.at, by) : undefined} />
      ))}
      {/* Where the card in the hand lands if it is let go now: the brightest thing on the row (as asked, 2026-12-23: "it is lit before one lets go"). */}
      {lands !== undefined && <span data-lands={lands.at} aria-hidden="true" style={{ ...place(cellAt(l.course, lands.at, widthOf(lands.uid))), borderRadius: 6, outline: "var(--stroke-heavy) solid var(--focus)", outlineOffset: 2, background: "color-mix(in srgb, var(--focus) 22%, transparent)", boxShadow: "0 0 18px 4px var(--focus)", pointerEvents: "none", zIndex: 3 }} />}
      <Ledges lifting={lifting} lifts={shownTurn?.lifts ?? []} nameOf={nameOf} quiet={held !== null} bearers={[...laid.filter((b) => b.uid !== dragged), /* One with a card on it (One Last Job) gives its levels still. */ ...standing(() => true)]} course={l.course} phone={phone} runs={signs.range.flatMap((s) => (s.kind === "stretch" ? [spanOf(s)!] : []))} />
      {lying !== undefined && <AdderRow uid={lying.uid} pieces={pieces} was={lying.pieces} full={full} l={l} front dark={standsDark(m, lying.uid)} />}
      <SignMarks on={signs} names={names} course={l.course} bearers={bearers} air={dragged} phone={phone} inRow={new Set([...wornAt.values()].map((x) => x.uid))} holes={holes} picked={held === null ? null : turn?.holders[held] === undefined ? "other" : { left: turn.holders[held] }} />
      {shownTurn?.burns !== undefined && <Burnt burns={shownTurn.burns} now={burnt.closed ? "closed" : fired === 0 ? "laid" : shownTurn.fires.slice(0, fired).some((f) => shownTurn.burns!.gaps.includes(f.at)) ? "burns" : "waits"} course={l.course} phone={phone} />}
      {fired === 0 && <Rolling rolls={shownTurn?.after.rolls ?? []} held={held} course={l.course} phone={phone} />}
      {held !== null && <Betweens between={places.between} over={row === lies ? null : (row.laid.find((x) => x.uid === held)?.at ?? null)} course={l.course} />}
      {held !== null && <Gains gains={places.gains} lies={lands === undefined ? null : { at: lands.at, width: widthOf(lands.uid) }} walls={new Set(course.blocks.flatMap((b) => (b.stands?.wall === true ? [b.at] : [])))} course={l.course} phone={phone} />}
      {/* While a card is held, a laid card's blocks say whether they take it, as a free block does: a press there puts the
          card picked in that place and lifts nothing (T7 r3 fixer, 2026-12-09, looker-first-timer F7: a click on a full
          block with a card picked lifted the card laid there and let go of the one held). Under a drag a block that takes it
          has its frame alone, its own old place too (2026-12-24, as asked: "every place that takes it is marked"). */}
      {fired === 0 && inAir !== null && turn !== null && [...taken].filter((at) => !(lands !== undefined && lands.at <= at && at < lands.at + widthOf(lands.uid)) && ((spot) => spot === null || "key" in spot)(putFor(turn, inAir, at))).map((at) => (
        <span key={`takes-${at}`} data-takes={at} aria-hidden="true" style={{ ...place(cellAt(l.course, at)), boxSizing: "border-box", border: frameOf(places.harm.has(at), places.idle.has(at)), borderRadius: 6, pointerEvents: "none", zIndex: 3 }} />
      ))}
      {fired === 0 &&
        up !== null &&
        turn !== null &&
        lies.laid
          .filter((x) => x.uid !== up)
          .map((x) => {
            const width = turn.widths[x.uid] ?? 1;
            const spot = putFor(turn, up, x.at);
            return spot === null || ("key" in spot && inAir !== null) ? null : (
              <div key={`held-over-${x.uid}`} data-held-over={x.at} style={{ ...place(cellAt(l.course, x.at, width)), zIndex: 3 }}>
                <Aimed cell={cellAt(l.course, x.at, width)} held={spot} at={x.at} act={props.act} say={props.say} over={props.hands.over} harm={places.harm.has(x.at)} idle={places.idle.get(x.at) ?? null} back={"key" in spot && spot.back !== undefined ? spot.back.map((uid) => nameOf(uid)).join(" and ") : undefined} />
              </div>
            );
          })}
      {noise !== null && l.den.w > 0 && <Den m={m} o={o} l={l} place={course.place} />}
      </CourseWindow>
      <Beside m={m} o={o} l={l} pl={course.place} firing={besideFiring} />
      <Work l={l} turn={turn} by={workOf(props.real.obs)} held={props.held} />
    </div>
  );
}
