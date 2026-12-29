// Augie's office (office-and-city.md §2): home between cases and the frame every day starts in. The city map on the
// wall and the door are the way out; the case file holds today's leads as the board's cards (the two-click path); the
// cot and the desk lamp are Rest and Study; the deck, the notebook and the calendar open what they hold. Each thing
// names itself only under the pointer. Since the words build (BUILD-WORDS W4, 2026-12-09) the office tells nothing in
// words: a lead's arrival is part of the room (the telephone ringing, a card in the door, smoke at the window, a face at
// the door's glass, a note, a pawn ticket or a toe tag under the door, the paper on the mat, chalk on the frame) and a
// new pin on the wall map, with no page and nothing waiting for a click; the act's days change the room in pictures
// (Act 1 day 9's cage in chalk and the road kid at the glass, whose one line is the only one the office speaks; Act 2's
// gray glove; Act 3's lamps). No caption: Ida's paper on the blotter, pointed at, opens large to its witness line. A
// day off shut today shows a padlock and says why under the pointer. An act's day 1 has no office (W3).

import { useTapPad } from "../../shared/ui/TapPad.tsx";
import type { ActNo, BoardView, KitPieceView, LeadId, Observation, RunView } from "@yard/core";
import type { ArrivalShow, CityThing, OfficeDay, OfficeProp, Passage, Poly } from "@yard/content-noir";
import { arrivalShow, leadCorners, nameOf, noirCity, noirStory, witnessOf } from "@yard/content-noir";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { sound } from "../../audio/door.ts";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { NameLabel } from "../../shared/ui/NameUnder.tsx";
import { usePace } from "../../shared/app/pace.ts";
import type { Cutscene } from "../../shared/app/seam.ts";
import type { Frame, Rect } from "../../shared/layout/screens.ts";
import { WIDE, isPhone, spare } from "../../shared/layout/screens.ts";
import { useTextFactor } from "../../shared/theme/text.ts";
import { ActionButton } from "../../shared/ui/Button.tsx";
import type { ShareBox } from "../../shared/assets/catalog.ts";
import { isReal } from "../../shared/assets/resolve.ts";
import { Art } from "../../shared/ui/Art.tsx";
import { EnemyFace } from "../../shared/ui/Face.tsx";
import { Calls } from "../../shared/ui/Calls.tsx";
import { DAYS_PER_ACT } from "../../shared/ui/RunBar.tsx";
import { DeckSlip, HisThings, Kept, LeafSays, Owed, TellerPhoto, useHis } from "../../shared/ui/His.tsx";
import { behindPictures } from "../../shared/app/store.ts";
import { useTip } from "../../shared/ui/Tip.tsx";
import { undoPlace } from "../../shared/ui/Undo.tsx";
import { Sym } from "../../shared/ui/Sym.tsx";
import { PieceMark } from "../../shared/ui/Piece.tsx";
import { Calendar, OFF_DUTY_PAGE } from "../Calendar.tsx";
import { LeadCard, useCardWords } from "../LeadCard.tsx";
import { Fact } from "../parts.tsx";
import { SetWords } from "../SetWords.tsx";
import { SET_WORDS, dayWords, leadWords, wordsOf } from "../set-words.ts";
import { MAP_GOES } from "./Carry.tsx";
import { DAWN, Dawn, FirstLight, useDawn } from "./Dawn.tsx";
import { LampBreath, ShakingPhone, Shifting, WindowView } from "./Alive.tsx";
import { DaysOff, useDayOff } from "./dayoff.tsx";
import { AtTheDoor, DoorFace, DoorTag, doorKey, tagFoot } from "./AtTheDoor.tsx";
import { CallTag, Exchange, OFF_HOOK, Telephone, isOffHook } from "./Exchange.tsx";
import { Backdrop, Face, Picture, StoryLines, useEscape, useRow } from "./parts.tsx";
import type { OfficeLayout } from "./city.ts";
import { boxOf, harrow, officeNow } from "./city.ts";
import { LEAD_CARD, LeadPop } from "./CityMap.tsx";
import { arrivalPresses, pinsOf, placeRect } from "./places.ts";
import { WayPress, wayLabel } from "./WayPress.tsx";
import { dayWayOn, mustToday } from "./way-on.ts";

const pos = (r: Rect) => ({ left: r.x, top: r.y, width: r.w, height: r.h });

/** A box of shares in the picture's pixels. */
export const inPic = (pic: Rect, b: ShareBox): Rect => ({ x: b[0] * pic.w, y: b[1] * pic.h, w: b[2] * pic.w, h: b[3] * pic.h });

/** A thing's box in the picture's pixels, as the office picture on screen measures it. */
export function thingRect(pic: Rect, thing: CityThing): Rect {
  return inPic(pic, boxOf(officeNow().things[thing]));
}

/**
 * The office by night (Acts 2 and 3: the window's dark, the room lit by the green lamp alone): the painting, its props
 * and the door's glass a little darker; the window view keeps its own.
 */
const OFFICE_GRADE: Readonly<Record<ActNo, string | undefined>> = { 1: undefined, 2: "brightness(0.86) saturate(0.92)", 3: "brightness(0.82) saturate(0.88)", 4: undefined };

/** Each prop's width over its height, as painted (office/prop/*: 512 px tall). */
const PROP_ASPECT: Readonly<Record<OfficeProp | "blotter", number>> = {
  note: 600 / 512,
  tag: 744 / 512,
  paper: 793 / 512,
  chalk: 529 / 512,
  blotter: 773 / 512,
  chalk_cage: 300 / 512,
  sal_card: 975 / 512,
  pawn_ticket: 739 / 512,
  glove: 743 / 512,
  handbill: 477 / 512,
  landing_lamp: 189 / 512,
};

/** A thing as it lies there today: two leads that each come with a note are two notes, "note" and "note 2". */
type Lying = OfficeProp | `${OfficeProp} ${number}`;
type Shown = Omit<ArrivalShow, "prop"> & { readonly prop?: Lying };
const kindOf = (id: string): OfficeProp => id.split(" ")[0] as OfficeProp;

/** Where a prop lands in the picture's pixels: its middle at its spot, at its height, its width from its own picture's shape. */
function propRect(layout: OfficeLayout, pic: Rect, id: string): Rect | null {
  const at = layout.props[id];
  if (at === undefined) return null;
  const h = at.height * pic.h;
  const w = h * (PROP_ASPECT[kindOf(id)] ?? 1);
  return { x: at.at[0] * pic.w - w / 2, y: at.at[1] * pic.h - h / 2, w, h };
}

/** The papers that come under the door and lie on the floor by it. */
const FLOOR: ReadonlySet<string> = new Set(["note", "tag", "paper", "pawn_ticket", "handbill"]);
/** The office picture's width over its height: it is the 1440 x 900 design box (officeRect). */
const OFFICE_ASPECT = 1440 / 900;
/** The floor between two papers, as a share of the picture's width. */
const FLOOR_GAP = 0.006;

/**
 * The layout with today's papers on the floor laid side by side: in the order their own spots go from left to right,
 * each just clear of the one before it, the row centred where their spots were. One paper lies at its spot. Regression
 * (the Her Mark 4b look, finding 8): on a day Pour Night's note came under the door with Doc's toe tag, the two lay
 * half on each other, and the note's press was half under the tag's.
 */
function floorLaid(painted: OfficeLayout, today: readonly string[]): OfficeLayout {
  const layout = { ...painted, props: { ...painted.props, ...Object.fromEntries(today.flatMap((id) => (painted.props[kindOf(id)] === undefined ? [] : [[id, painted.props[kindOf(id)]!]]))) } };
  const on = today.filter((id) => FLOOR.has(kindOf(id)) && layout.props[id] !== undefined).sort((a, b) => layout.props[a]!.at[0] - layout.props[b]!.at[0]);
  if (on.length < 2) return layout;
  const half = (id: string): number => (layout.props[id]!.height * (PROP_ASPECT[kindOf(id)] ?? 1)) / OFFICE_ASPECT / 2;
  const xs: number[] = [];
  for (const id of on) {
    const prev = xs.length === 0 ? null : { x: xs.at(-1)!, half: half(on[xs.length - 1]!) };
    xs.push(prev === null ? layout.props[id]!.at[0] : Math.max(layout.props[id]!.at[0], prev.x + prev.half + FLOOR_GAP + half(id)));
  }
  // Where the spots' papers reached, and where the row reaches: the row's middle goes to theirs, inside the picture.
  const spots = on.map((id) => [layout.props[id]!.at[0] - half(id), layout.props[id]!.at[0] + half(id)] as const);
  const middle = (Math.min(...spots.map((x) => x[0])) + Math.max(...spots.map((x) => x[1]))) / 2;
  const left = xs[0]! - half(on[0]!);
  const right = xs.at(-1)! + half(on.at(-1)!);
  const shift = Math.max(FLOOR_GAP - left, middle - (left + right) / 2);
  const props = { ...layout.props };
  on.forEach((id, i) => {
    const p = layout.props[id]!;
    props[id] = { ...p, at: [xs[i]! + shift, p.at[1]] };
  });
  return { ...layout, props };
}

/**
 * A thing's hot area in the picture's pixels: its measured box, grown to hold the prop drawn on it. Regression (Her
 * Mark stage 1's look, defect 10): the blotter kept the bills' box when its painting grew a third taller (art top-up 6,
 * height 0.045 to 0.06), so the bottom of Ida's handkerchief showed no tooltip.
 */
function hotRect(layout: OfficeLayout, pic: Rect, thing: CityThing): Rect {
  const box = inPic(pic, boxOf(layout.things[thing]));
  const prop = propRect(layout, pic, thing);
  if (prop === null) return box;
  const x = Math.min(box.x, prop.x);
  const y = Math.min(box.y, prop.y);
  return { x, y, w: Math.max(box.x + box.w, prop.x + prop.w) - x, h: Math.max(box.y + box.h, prop.y + prop.h) - y };
}

/** A prop where it lands (its middle at its spot), at its height, its width from its own picture's shape. */
function Prop(props: { readonly id: Lying | "blotter"; readonly pic: Rect; readonly act: number; readonly layout: OfficeLayout }) {
  const r = propRect(props.layout, props.pic, props.id);
  if (r === null) return null;
  return (
    <span className="hub-pic office-prop" data-prop={props.id} style={{ ...pos(r), pointerEvents: "none" }}>
      <Art assetKey={`office/prop/${kindOf(props.id)}`} act={props.act} fit="contain" />
    </span>
  );
}

/** What stands on the door and brings no lead: what it is, for whoever rests the pointer on it or holds it to ask. */
const ON_THE_DOOR: Partial<Readonly<Record<OfficeProp, { readonly title: string; readonly line: string }>>> = {
  chalk_cage: { title: "A birdcage in chalk", line: "The Ragman's men have the girl you're looking for." },
  landing_lamp: { title: "A lamp on the landing", line: "One of the League's. Nobody saw who brought it." },
};

/**
 * One of them, inside whatever press the door is today, which a tap on it still is. Regression (a stranger, 2026-12-24):
 * the cage was held and tapped, and both times answered for the man at the door.
 */
function OnTheDoor(props: { readonly id: OfficeProp; readonly at: Rect; readonly door: Rect }) {
  const { title, line } = ON_THE_DOOR[props.id]!;
  const tip = useTip({ page: null, title, line }, { focusable: false });
  const { at } = props;
  const [w, h] = [Math.max(at.w, 44), Math.max(at.h, 44)];
  return <span {...tip} data-on-door={props.id} role="img" aria-label={title} style={{ position: "absolute", left: at.x + (at.w - w) / 2 - props.door.x, top: at.y + (at.h - h) / 2 - props.door.y, width: w, height: h }} />;
}

/** The office picture's box in the design box: the whole painting, or on a wide window from wall to wall, the chair's back cut (`placeRect`). */
export const officeRect = (frame: Frame): Rect => placeRect(frame, 1440, 900);

/** Where on a page his pad hangs at home and his deck lies, in the page's px. */
export function hisHome(frame: Frame): Readonly<Record<"calendar" | "deck", Rect>> {
  const pic = officeRect(frame);
  const at = (thing: "calendar" | "deck"): Rect => {
    const r = thingRect(pic, thing);
    return { ...r, x: pic.x + r.x, y: pic.y + r.y };
  };
  return { calendar: at("calendar"), deck: at("deck") };
}

/** A piece of the painted room, `of` in the picture's px, cut out along `edge` where it has one, with what lies on it. */
function Cut(props: { readonly pic: Rect; readonly of: Rect; readonly act: ActNo; readonly edge?: Poly; readonly children?: ReactNode }) {
  const { pic, of } = props;
  const edge = props.edge?.map(([x, y]) => `${((x * pic.w - of.x) / of.w) * 100}% ${((y * pic.h - of.y) / of.h) * 100}%`).join(", ");
  return (
    <span style={{ position: "absolute", inset: 0, clipPath: edge === undefined ? undefined : `polygon(${edge})` }}>
      <span style={{ position: "absolute", inset: 0, overflow: "hidden", filter: OFFICE_GRADE[props.act] }}>
        <span style={{ position: "absolute", left: -of.x, top: -of.y, width: pic.w, height: pic.h }}>
          <Art assetKey={noirCity.office.picture} act={props.act} fit="fill" />
        </span>
      </span>
      {props.children}
    </span>
  );
}

/** What the wall's calendar says, its paper as the painting has it, on a piece of the room that begins at `of`. */
function WallSays(props: { readonly pic: Rect; readonly of: Rect; readonly day?: number | undefined; readonly children?: ReactNode }) {
  const { pic, of } = props;
  return (
    <span className="his-leaf wall-leaf" style={{ ...pos({ x: PAPER.x * pic.w - of.x, y: PAPER.y * pic.h - of.y, w: PAPER.w * pic.w, h: PAPER.h * pic.h }), ["--his-k" as string]: pic.w / DRAWN_W }}>
      <LeafSays wall day={props.day} />
      {props.children}
    </span>
  );
}

/** His pad or his deck as it is at home, to be laid over the place `hisHome` gives it. */
export function AtHome(props: { readonly thing: "calendar" | "deck"; readonly frame: Frame; readonly act: ActNo; readonly day?: number | undefined }) {
  const pic = officeRect(props.frame);
  const of = thingRect(pic, props.thing);
  return (
    <Cut pic={pic} of={of} act={props.act} edge={officeNow().things[props.thing]}>
      {props.thing === "calendar" ? (
        <WallSays pic={pic} of={of} day={props.day} />
      ) : (
        <span style={{ position: "absolute", left: -of.x, top: -of.y, width: pic.w, height: pic.h }}>
          <DeckSlip className="desk-slip" />
        </span>
      )}
    </Cut>
  );
}

/** The wall and the desk where they lie bare while his pad and his deck are not at home: each a piece of the painting beside it. */
const BARE = [
  { thing: "calendar", from: { x: 0.42, y: 0.53, w: 0.2, h: 0.11 }, more: 0.3 },
  { thing: "deck", from: { x: 0.342, y: 0.768, w: 0.05, h: 0.06 }, more: 0.3 },
] as const;

function Bare(props: { readonly pic: Rect; readonly act: ActNo }) {
  const { pic, act } = props;
  return BARE.map(({ thing, from, more }) => {
    const r = thingRect(pic, thing);
    // More than the thing by its shadow, and soft at the edge.
    const m = r.w * more;
    const [w, h] = [r.w + 2 * m, r.h + 2 * m];
    const of = { x: from.x * pic.w, y: from.y * pic.h, w: from.w * pic.w, h: from.h * pic.h };
    return (
      <span key={thing} className="room-bare" style={pos({ x: r.x - m, y: r.y - m, w, h })}>
        <span style={{ position: "absolute", left: 0, top: 0, width: of.w, height: of.h, transformOrigin: "0 0", transform: `scale(${w / of.w}, ${h / of.h})` }}>
          <Cut pic={pic} of={of} act={act} />
        </span>
        {/* It lies in the light as the thing does, and in the room's shade past it (Shade). */}
        <span style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 ${2 * LIT.soft * pic.w}px ${m - LIT.reach * pic.w}px color-mix(in srgb, var(--ink) ${100 * LIT.shade}%, transparent)` }} />
      </span>
    );
  });
}

/** The room left under a paper on the floor at a screen's foot, in design pixels. */
const FLOOR_FOOT = 6;

/**
 * The layout with every paper on the floor whole on the screen: on a wide window the painting's foot is past the
 * screen's, and what lies under the door is drawn up with it.
 */
export function floorSeen(layout: OfficeLayout, pic: Rect, screenH: number): OfficeLayout {
  if (pic.y + pic.h <= screenH) return layout;
  const foot = (screenH - FLOOR_FOOT - pic.y) / pic.h;
  const props = Object.fromEntries(Object.entries(layout.props).map(([id, p]) => [id, FLOOR.has(kindOf(id)) ? { ...p, at: [p.at[0], Math.min(p.at[1], foot - p.height / 2)] as const } : p]));
  return { ...layout, props };
}

/** The wiki's page of what each thing in the office opens. */
const HOT_PAGE: { readonly [K in CityThing]?: string } = { wall_map: "t:lead", door: "t:lead", case_file: "t:lead", calendar: "t:day", deck: "t:deck", notebook: "t:flag" };

/**
 * A clickable thing in the office: its box, and its name on a small plaque under it that shows only under the pointer
 * or the keyboard's focus (first-run.new.md 18: "nothing carries a plaque: each thing names itself when the pointer
 * rests on it").
 */
function Hot(props: { readonly thing: CityThing; readonly pic: Rect; readonly label: ReactNode; readonly aria: string; /** What it is, for whoever holds it to ask; under a mouse its plaque names it. */ readonly says: string; readonly onClick: () => void; readonly lit?: boolean; /** It is the way out to the map. */ readonly out?: boolean; /** What it is the page's only way to, by its name. */ readonly control?: string | undefined; readonly children?: ReactNode }) {
  const page = HOT_PAGE[props.thing] ?? null;
  const tip = useTip({ page, title: props.aria, line: props.says, only: null });
  return (
    <button type="button" {...tip} className="hot" data-thing={props.thing} data-page={page ?? undefined} data-control={props.control} data-move-on={props.out === true ? "go-out" : undefined} data-lit={props.lit === true ? "true" : undefined} aria-label={props.aria} style={pos(thingRect(props.pic, props.thing))} onClick={props.onClick}>
      {props.children}
      {props.label !== null && <span className="hot-label">{props.label}</span>}
    </button>
  );
}

/** How far the light on a thing reaches past it, and how soft its edge is, in shares of the picture's width; `shade`: how dark the room is past it. */
const LIT = { reach: 0.006, soft: 0.011, shade: 0.46 } as const;

/**
 * The room in shade but for what takes a press today: what can be pressed stands in the light, before the pointer finds
 * it. Regression (a cold reader, 2026-12-23): "newspaper, letter, open book, folder, phone, deck: unsure which are buttons".
 */
function Shade(props: { readonly pic: Rect; readonly lit: readonly Rect[] }) {
  const { w, h } = props.pic;
  const reach = LIT.reach * w;
  return (
    <svg className="office-shade" viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ opacity: LIT.shade }}>
      <filter id="office-soft" filterUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
        <feGaussianBlur stdDeviation={LIT.soft * w} />
      </filter>
      <mask id="office-lit" maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
        <rect width={w} height={h} fill="white" />
        <g filter="url(#office-soft)">
          {props.lit.map((r, i) => (
            <rect key={i} x={r.x - reach} y={r.y - reach} width={r.w + 2 * reach} height={r.h + 2 * reach} rx={reach * 2} fill="black" />
          ))}
        </g>
      </mask>
      <rect width={w} height={h} mask="url(#office-lit)" />
    </svg>
  );
}

/** A small padlock where a day off is shut today (first-run.new.md 18: "a small padlock on each"). */
function Padlock() {
  return (
    <span className="padlock" data-padlock="true" aria-hidden="true">
      <Sym name="closed" size={22} />
    </span>
  );
}

/**
 * Rest and Study at home (§5): the cot and the desk lamp. A press opens the day off's look, with what the day gives;
 * shut today, a padlock with its reason under the pointer (BUILD-WORDS W4). The cot at full HP stands dim: resting heals
 * nothing.
 */
function DayOffHot(props: { readonly off: "rest" | "study"; readonly thing: CityThing; readonly pic: Rect; readonly label: string }) {
  const store = useStore();
  const d = useDayOff(props.off);
  const open = d.key !== null;
  const tip = useTip(open ? { title: d.title, line: d.line, page: OFF_DUTY_PAGE[props.off] } : { title: `${d.title}: closed today`, line: d.whyNot, page: OFF_DUTY_PAGE[props.off] });
  const r = pos(thingRect(props.pic, props.thing));
  const idle = props.off === "rest" && d.n === "+0";
  return open ? (
    <button type="button" {...tip} className="hot" data-thing={props.thing} data-dayoff={props.off} data-page={OFF_DUTY_PAGE[props.off]} data-ask-off={props.off} data-idle={idle ? "true" : undefined} aria-label={d.title} style={r} onClick={() => store.askDayOff(props.off)}>
      <span className="hot-label">
        {props.label} <Fact sym={d.sym} n={d.n} tone="paper" size={16} focusable={false} tip={{ title: d.title, line: d.line, page: OFF_DUTY_PAGE[props.off] }} />
      </span>
    </button>
  ) : props.off === "study" ? (
    // Closed today, still looked in: Study's upgrades, none pressable (peek look, defect 11).
    <button type="button" {...tip} className="hot" data-thing={props.thing} data-dayoff={props.off} data-page={OFF_DUTY_PAGE[props.off]} data-closed="true" data-ask-off={props.off} aria-label={`${d.title}: closed today. ${d.whyNot} Press to look anyway.`} style={r} onClick={() => store.askDayOff(props.off)}>
      <Padlock />
    </button>
  ) : (
    <span {...tip} className="hot" data-thing={props.thing} data-dayoff={props.off} data-page={OFF_DUTY_PAGE[props.off]} data-closed="true" role="img" aria-label={`${d.title}: closed today. ${d.whyNot}`} style={{ ...r }}>
      <Padlock />
    </span>
  );
}

/**
 * The wall calendar's pad: today's number written on it in ink over a strip of the act's twelve days, today's marked
 * and the last, the boss's, dark (first-run.new.md 18: the strip in place of the printed "of 12").
 */
function CalendarPad(props: { readonly day: number }) {
  const w = 76 / DAYS_PER_ACT;
  return (
    <svg className="cal-pad" data-pad-day={props.day} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <text x="50" y="62" textAnchor="middle" fontSize="44">
        {props.day}
      </text>
      {Array.from({ length: DAYS_PER_ACT }, (_, i) => (
        <rect key={i} data-pad-square={i + 1} x={12 + i * w + 0.6} y={74} width={w - 1.2} height={8} className={i + 1 === props.day ? "today" : i + 1 < props.day ? "past" : i + 1 === DAYS_PER_ACT ? "boss" : undefined} />
      ))}
    </svg>
  );
}

/** How far down the calendar's box its leaves are bound, in hundredths, and where the desk hides what falls (a share of the picture's height). */
const LEAF_TOP = 18;
const DESK_BACK = 0.71;

/** When yesterday's leaf comes off, from the office's first frame, and today's new pins after it, then who has come: two knocks and his face at the glass, and the telephone after them; in ms at Normal, and all later by the time the map takes to go up on the wall. */
const NEW_DAY = { leaf: 80, pins: 240, apart: 90, lands: 110, knocks: 640, face: 1000, rings: 1500 } as const;

/** Yesterday's leaf comes off the wall calendar, down behind the desk. */
function CalendarLeaf(props: { readonly day: number; readonly at: number; readonly pic: Rect; readonly act: ActNo }) {
  const pace = usePace();
  useRow(1, props.at, 0, () => sound("leaf"));
  if (pace === 0) return null;
  const box = thingRect(props.pic, "calendar");
  const h = box.h * (1 - LEAF_TOP / 100);
  const top = box.y + box.h - h;
  return (
    <span className="cal-fall" aria-hidden="true" style={{ left: box.x - box.w * 1.6, top: box.y, width: box.w * 2.7, height: props.pic.h * DESK_BACK - box.y }}>
      <span className="cal-leaf" style={{ left: box.w * 1.6, top: top - box.y, width: box.w, height: h, ["--at" as string]: `${props.at}ms` }}>
        <Cut pic={props.pic} of={{ x: box.x, y: top, w: box.w, h }} act={props.act}>
          <WallSays pic={props.pic} of={{ x: box.x, y: top, w: box.w, h }} day={props.day} />
        </Cut>
      </span>
    </span>
  );
}

/** Where on the painted office the calendar's paper hangs, and how high the sill of its window lies, in shares of the picture; and what a px of the drawing is there. */
const PAPER = { x: 0.6085, y: 0.1535, w: 0.0905, h: 0.214 } as const;
const SILL = { x: 0.742, y: 0.571, w: 0.236, size: 0.0345 } as const;
const DRAWN_W = 1799;
/** The leaves under today's, which hang out below its paper: a card under the calendar begins under them. */
const LEAVES = 0.026;

/** Today's leaf on the wall's own calendar, what he keeps on the window sill, and the cards of those who owe him one under the calendar. */
function OnTheWall(props: { readonly pic: Rect; readonly board: BoardView; readonly run: RunView; readonly act: number; readonly phone: boolean }) {
  const { pic, run } = props;
  const size = Math.min(SILL.size, SILL.w / Math.max(1, run.relics.length)) * pic.w;
  const teller = witnessOf(run.tuning?.name);
  return (
    <>
      {/* On a phone they end before the window sill. Regression (2026-12-29): MRS. ABERNATHY lay under his relics. */}
      <span className="wall-owes" style={{ ...(props.phone ? { right: (1 - SILL.x) * pic.w + 6, alignItems: "flex-end" } : { left: PAPER.x * pic.w }), top: (PAPER.y + PAPER.h + LEAVES) * pic.h }}>
        <Owed run={run} />
      </span>
      <WallSays pic={pic} of={{ x: 0, y: 0, w: pic.w, h: pic.h }}>
        {props.board.noDaysOff !== true && (
          <span className="wall-off">
            <DaysOff board={props.board} size={Math.round((34 * pic.w) / DRAWN_W)} ground="paper" />
          </span>
        )}
        {teller !== null && <TellerPhoto teller={teller} rule={run.tuning?.deal ?? ""} act={props.act} />}
      </WallSays>
      <Kept run={run} size={size} style={{ position: "absolute", left: SILL.x * pic.w, bottom: (1 - SILL.y) * pic.h, flexWrap: "nowrap", alignItems: "flex-end", gap: 0, minHeight: props.phone ? 44 : size }} />
    </>
  );
}

/** The day the office was last seen on in the run on show, by store. */
const lastSeen = new WeakMap<object, { readonly session: number; readonly act: number; readonly day: number }>();

/**
 * A morning the office has not been seen on: the day whose leaf still hangs, and how long (`after`) the map takes to go up
 * on the wall first, or the light to come; null on any other visit, on a run opened again, and while pictures lie over the office.
 */
function useMorning(session: number, act: number, day: number, after: number, behind: boolean): { readonly was: number; readonly from: number } | null {
  const store = useStore();
  const look = () => {
    if (behind) return { act, day, behind, morning: null };
    const last = lastSeen.get(store);
    const was = last?.session === session ? last : null;
    const fresh = was === null ? after > 0 : was.act !== act || was.day !== day;
    return { act, day, behind, morning: fresh ? { was: was?.day ?? (day > 1 ? day - 1 : DAYS_PER_ACT), from: after } : null };
  };
  const [now, setNow] = useState(look);
  const seen = now.act === act && now.day === day && now.behind === behind ? now : look();
  if (seen !== now) setNow(seen);
  useEffect(() => {
    if (!behind) lastSeen.set(store, { session, act, day });
  }, [store, session, act, day, behind]);
  return seen.morning;
}

/**
 * The wall map in miniature: today's pins on its paper, so a glance from the office says where the leads are (§2). A lead
 * that came today drops in (BUILD-WORDS W4: "a new pin appears on the wall map").
 */
function WallMap(props: { readonly pins: readonly { readonly spot: readonly [number, number]; readonly lead: { readonly lead: string; readonly redPencil: boolean } }[]; readonly fresh: ReadonlySet<string>; readonly from: number | null; readonly act: number; readonly pic: Rect }) {
  const isNew = (p: { readonly lead: { readonly lead: string } }) => props.fresh.has(p.lead.lead);
  const first = (props.from ?? 0) + NEW_DAY.pins;
  useRow(props.from === null ? 0 : props.pins.filter(isNew).length, first + NEW_DAY.lands, NEW_DAY.apart, (nth) => sound("pin", { nth }));
  const hot = thingRect(props.pic, "wall_map");
  const paper = inPic(props.pic, officeNow().wallMap);
  // The painted office has its own map on the wall; the drawn one shows the city's.
  const painted = isReal(noirCity.office.picture);
  return (
    <span style={{ position: "absolute", left: paper.x - hot.x, top: paper.y - hot.y, width: paper.w, height: paper.h, overflow: "hidden" }}>
      {!painted && <Art assetKey={noirCity.map} act={props.act} fit="fill" />}
      {props.pins.map((p, i) => (
        <span key={i} className="mini-pin" data-elite={p.lead.redPencil ? "true" : undefined} data-new={isNew(p) ? "true" : undefined} data-falls={isNew(p) && props.from !== null ? "true" : undefined} style={{ left: `${p.spot[0] * 100}%`, top: `${p.spot[1] * 100}%`, ["--at" as string]: `${first + NEW_DAY.apart * props.pins.slice(0, i).filter(isNew).length}ms` }} />
      ))}
    </span>
  );
}

/**
 * A seen cutscene's name, as its button reads to a screen reader: the act's end or its start. Regression (Her Mark 4a's
 * look, nit): by the act alone, Act 2's closing and opening were both "Watch again: act 2".
 */
const sceneLabel = (c: Pick<Cutscene, "id" | "act">): string => `Watch again: the ${c.id.endsWith("closing") ? "end" : "start"} of act ${c.act}`;

/**
 * The cutscenes the run has seen (rule 186), each played again on a press: the case file's Scenes list. They end before
 * UNDO (`to`): on a phone with no room for them all they are drawn narrower, and then scroll.
 */
function Scenes(props: { readonly left: number; readonly to: number; readonly bottom: number }) {
  const store = useStore();
  const seen = store.currentSession()?.scenes() ?? [];
  if (seen.length === 0) return null;
  return (
    <div data-region="scenes" className="row" style={{ position: "absolute", left: props.left, maxWidth: props.to - props.left, bottom: props.bottom, gap: 10, alignItems: "center" }}>
      <Fact sym="again" tone="paper" size={20} tip={{ page: "t:act", title: "Scenes", line: "Watch the scenes between the acts again." }} />
      {seen.map((c) => (
        <button key={c.id} type="button" className="scene-thumb" data-scene={c.id} aria-label={sceneLabel(c)} onClick={() => store.replayCutscene(c.id)}>
          <Art assetKey={c.panels[0]!.panel.replace(".", "/")} act={c.act} fit="cover" />
        </button>
      ))}
    </div>
  );
}

/** The widest a lead's card stands on a phone, where the desk's width is most of the screen's. */
const PHONE_CARD_W = 390;

/**
 * The case file opened (§6): today's leads as the board's cards in a row. Every card carries its FOLLOW or says why it
 * cannot be followed today: on a day a lead has to be followed, that one is ringed and the others name it.
 */
function CaseFile(props: { readonly obs: Observation; readonly board: BoardView; readonly frame: Frame; readonly arrived: ReadonlySet<string>; readonly onClose: () => void }) {
  const store = useStore();
  const snap = useSnap();
  const his = useHis();
  const [following, setFollowing] = useState<string | null>(null);
  const more = useTextFactor();
  const n = Math.max(1, props.board.leads.length);
  const W = props.frame.size.w;
  const H = props.frame.size.h;
  // Past 1440 the cards grow with the page, in width and height alike, and stand nearer its middle. They grow with his words too.
  const wide = spare(props.frame) / WIDE.w;
  const must = props.board.mustFollow?.lead ?? null;
  const on = dayWayOn(props.obs, store.game.content, snap.dayCase);
  // A lead that is the day's one way on is followed from its own card.
  const way = on?.to === "case" ? null : on;
  // On a phone the cards stand from under his tabs down to the foot's row (or the day's way on over it), and the
  // folder joins the foot's row, so a card's facts and FOLLOW stay on the screen (unit hermark-phone, verify r1).
  const phone = isPhone(props.frame);
  const w = Math.min(phone ? PHONE_CARD_W : 250 * (1 + wide) * more, (W - his.column - 16 - (n - 1) * 12) / n);
  const deskH = Math.min(430 * (1 + wide) * more, H - 180);
  const top = phone ? 56 : wide > 0 ? Math.max(96, (H - deskH) * 0.42) : 96;
  const h = phone ? H - top - (way === null ? 20 + 44 + 8 : 84 + 48 + 8) : deskH;
  const x0 = Math.max(his.column, (W - (n * w + (n - 1) * 12)) / 2);
  return (
    <div data-region="case-file" data-way-on={way?.to} role="dialog" aria-label="Today's leads" className="hub" style={{ background: "color-mix(in srgb, var(--ink) 92%, transparent)", zIndex: 4 }}>
      <div className="kicker" style={phone ? { position: "absolute", left: his.column + 130, bottom: 20, height: 44, fontSize: "var(--fs-md)", display: "flex", alignItems: "center", gap: 14 } : { position: "absolute", left: his.column, top: 24, fontSize: "var(--fs-md)", display: "flex", alignItems: "center", gap: 14 }}>
        <Fact sym="folder" tone="paper" size={22} tip={{ page: "t:lead", title: "Today's leads", line: way === null ? "Follow one, or go out to the map." : "" }} />
      </div>
      <div data-region="leads" data-goes={following !== null && snap.busy ? "true" : undefined} style={{ position: "absolute", left: 0, top, width: W, height: h }}>
        {props.board.leads.map((lead, i) => (
          <LeadCard
            key={lead.lead}
            lead={lead}
            obs={props.obs}
            content={store.game.content}
            must={must === lead.lead}
            follow
            shut={must === lead.lead ? null : mustToday(props.board)}
            arrived={props.arrived.has(lead.lead)}
            lifting={following === lead.lead && snap.busy}
            onFollow={() => setFollowing(lead.lead)}
            style={{ position: "absolute", left: x0 + i * (w + 12), top: 0, width: w, height: h, ["--nth" as string]: i }}
          />
        ))}
      </div>
      <button type="button" className="back" data-control="close-file" data-move-on="back" style={{ left: his.column, bottom: 20 }} onClick={props.onClose}>
        THE OFFICE
      </button>
      {/* The day's one way on, from the file as from the door (the Her Mark 4c look, finding 6): the file read, its forced
          card pressed or the dimmed door under it pressed, nothing went on, and nothing said the lit door did. It stands
          above the foot's row: Act 3's four scene thumbnails reach x 644 beside THE OFFICE, under a long case name at 1024. */}
      {way !== null && (
        <WayPress way={way} className="back btn-big file-way-on" style={{ right: 24, bottom: 84 }}>
          <span data-file-way-on={way.to}>{wayLabel(way)}</span>
        </WayPress>
      )}
      <Scenes left={his.column + 176} to={undoPlace(props.frame).x - 12} bottom={20} />
    </div>
  );
}

/**
 * What the office shows today, read from the day's telling and the act's days: each lead that arrived today as its
 * picture (its own, else its channel's), the day's face at the glass and its one line, and the props of the act's days
 * that stay. Pure: the same telling and day give the same room.
 */
export type OfficeToday = {
  readonly props: readonly Lying[];
  /** The prop the act's day itself lays this morning (Act 2 day 5's toe tag), apart from the arrivals'. */
  readonly own: OfficeProp | null;
  /** The face behind the door's glass: the day's, else the first arrival's. */
  readonly glass: string | null;
  readonly rings: ReadonlySet<"telephone" | "window">;
  /** The window's view from the newest day that changed it, else the act's. */
  readonly window: string;
  /** The day's one spoken line and who says it (Act 1 day 9's road kid). */
  readonly says: Passage | null;
  /** The leads that came today: their pins drop onto the wall map. */
  readonly fresh: ReadonlySet<string>;
  /** Each lead that came to the office today with the picture that brought it, so the picture names it under the pointer. */
  readonly arrivals: readonly { readonly lead: string; readonly show: Shown }[];
};

export function officeToday(act: ActNo, day: number, office: readonly Passage[], scene: Passage | null): OfficeToday {
  const days = noirStory.acts.find((a) => a.act === act)?.days ?? {};
  const lie = new Map<OfficeProp, number>();
  const arrivals = office.flatMap((p) => p.leads.flatMap((l) => {
    const show = arrivalShow(noirStory, l);
    if (show === null || show === undefined) return [];
    if (show.prop === undefined || !FLOOR.has(show.prop)) return [{ lead: l as string, show }];
    const n = (lie.get(show.prop) ?? 0) + 1;
    lie.set(show.prop, n);
    return [{ lead: l as string, show: n === 1 ? show : { ...show, prop: `${show.prop} ${n}` as const } }];
  }));
  const shows: Shown[] = arrivals.map((a) => a.show);
  const todays: OfficeDay | undefined = days[day];
  const kept = Object.entries(days).flatMap(([d, o]) => (o !== undefined && Number(d) < day && o.stays === true && o.prop !== undefined ? [o.prop] : []));
  const laid = [...new Set([...kept, ...(todays?.prop === undefined ? [] : [todays.prop]), ...shows.flatMap((s) => (s.prop === undefined ? [] : [s.prop]))])];
  // The cage in chalk stands where Tuesday's sign is, in its place (Her Mark 4a's look, finding 10: both on the door).
  const props = laid.includes("chalk_cage") ? laid.filter((p) => p !== "chalk") : laid;
  const glass = todays?.glass ?? shows.find((s) => s.glass !== undefined)?.glass ?? null;
  const rings = new Set(shows.flatMap((s) => (s.ring === undefined ? [] : [s.ring])));
  const windowDay = Object.entries(days).filter(([d, o]) => Number(d) <= day && o?.window !== undefined).sort((a, b) => Number(b[0]) - Number(a[0]))[0];
  const says = office.find((p) => p.leads.length === 0 && p.lines.length > 0) ?? null;
  const fresh = new Set([...office.flatMap((p) => p.leads), ...(scene?.leads ?? [])]);
  return { props, own: todays?.prop ?? null, glass, rings, window: windowDay?.[1]?.window ?? noirCity.acts[act].office.window, says, fresh, arrivals };
}

/**
 * What brought a lead today, pressable: its title under the pointer, and a press turns up its card beside it. The words
 * build's screen look (2026-12-09): the telephone, the face at the glass, the chalk and the note had no hover and no
 * press, and nothing tied an arrival to its lead. The office still raises no page and waits for nothing (W4). Regression
 * (a cold reader, 2026-12-23): a press on the paper on the mat opened the map.
 */
function ArrivalHot(props: { readonly rect: Rect; readonly lead: string; readonly title: string; readonly onOpen: () => void }) {
  const words = useCardWords(props.lead as LeadId);
  const tip = useTip({ title: props.title, line: words.says.join(" "), story: true, page: "t:lead" });
  return <button type="button" {...tip} className="hot" data-arrival={props.lead} aria-label={props.title} style={{ ...pos(props.rect), minWidth: 0, minHeight: 0 }} onClick={props.onOpen} />;
}

/** A paper in the office that opens large under the pointer with words set on it: where it lies, what opens, its words. */
type Paper = { readonly id: Lying; readonly art: string; readonly words: string };

/**
 * The papers that open large today with their own words (Her Mark 4b, W11), each keyed where it is the only one of its
 * picture with them: the act's day's own prop (Act 2 day 5's toe tag, by act and day), and the thing a lead brings in
 * its card's corner (Pour Night's note, by lead). Sal's card and the handbill open as their own pictures.
 */
function papersToday(act: ActNo, day: number, today: Pick<OfficeToday, "own" | "arrivals">): readonly Paper[] {
  const own = today.own;
  const ownWords = own === null ? null : dayWords(`office/prop/${own}`, act, day);
  return [
    ...(own === null || ownWords === null ? [] : [{ id: own, art: `office/prop/${own}`, words: ownWords }]),
    ...today.arrivals.flatMap((a): Paper[] => {
      const corner = leadCorners[a.lead as LeadId];
      const words = corner === undefined ? null : leadWords(corner, a.lead);
      return a.show.prop === undefined || corner === undefined || words === null ? [] : [{ id: a.show.prop, art: corner, words }];
    }),
  ];
}

/** How far under his tag, px, the door stops being his who sells there, where it has the day's way on too. */
const UNDER_TAG = 3;

/** About how high the way's name is under the door. */
const WAY_NAME = 28;

/**
 * Where whoever stands behind the door's glass is pressed: all of him that is seen, down to a little over the door's own middle, which stays GO
 * OUT's at every size. Regression (a new player on a phone, 2026-12-28): it was the glass's upper half, and a press on his chest opened the map.
 */
const faceAt = (glass: Rect): Rect => ({ ...glass, h: glass.h * 0.92 });

/** Where an arrival's picture stands in the office: the telephone, the window, the door's glass, or its prop. */
function arrivalRect(layout: OfficeLayout, pic: Rect, show: Shown): Rect | null {
  if (show.ring === "telephone") return thingRect(pic, "telephone");
  if (show.ring === "window") return inPic(pic, layout.window);
  if (show.glass !== undefined) return faceAt(inPic(pic, layout.doorGlass));
  return show.prop === undefined ? null : propRect(layout, pic, show.prop);
}

/** `under`: the map is on its way up to the wall as the office comes. `bare`: his pad and his deck are on their way over it. `dawn`: he comes to it out of a night. */
export function Office(props: { readonly frame: Frame; readonly file: boolean; readonly under?: boolean; readonly bare?: boolean; readonly dawn?: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const pace = usePace();
  const run = snap.shown?.run;
  const obsDay = run?.day ?? 0;
  const [fromNight] = useState(props.dawn === true);
  const dawn = useDawn(fromNight);
  const newDay = useMorning(snap.session, run?.act ?? 0, run?.day ?? 0, fromNight ? DAWN.leaf : props.under === true ? MAP_GOES : 0, behindPictures(snap));
  // Held large it is where he is: the map comes over it, and by the same key goes back to it.
  const calendar = snap.hub.at === "office" && snap.hub.calendar === true;
  const setCalendar = (large: boolean) => store.goHub(large ? { at: "office", calendar: true } : { at: "office" });
  // The card turned up at what brought its lead.
  const [card, setCard] = useState<{ readonly lead: string; readonly x: number; readonly y: number } | null>(null);
  useEffect(() => {
    store.readLead(card?.lead ?? null);
  }, [card, store]);
  // How often the telephone has rung.
  const [rings, setRings] = useState(0);
  // The enlarged calendar is a dialog: Esc puts it away before anything else (hub look, defect 6).
  useEscape(calendar, () => setCalendar(false));
  useEffect(() => {
    setCard(null);
  }, [props.file, obsDay]);
  const obs = snap.shown;
  const board = obs === null || obs.screen.view !== "board" ? null : obs.screen;
  if (obs === null || board === null) return null;
  const door = props.file ? undefined : board.door;
  const atDoor = door !== undefined && snap.pickedUp === doorKey(door);
  const informant = props.file ? undefined : board.informant;
  const offHook = informant !== undefined && isOffHook(informant, snap.pickedUp);
  const act = obs.run.act as ActNo;
  const pic = officeRect(props.frame);
  const town = harrow();
  const pins = pinsOf(board, store.game.content, town);
  const today = officeToday(act, obs.run.day, snap.told?.office ?? [], snap.told?.scene ?? null);
  const layout = floorSeen(floorLaid(officeNow(), today.props), pic, props.frame.size.h);
  const city = noirCity.acts[act];
  // The day's one way on, when it has one (walking the beat, a forced day's lead): the door takes it, lit.
  const way = dayWayOn(obs, store.game.content, snap.dayCase);
  const lamp = today.props.includes("landing_lamp");
  const telephone = today.rings.has("telephone");
  // Who has something to sell stands at the glass himself, before whoever brought a lead (it is on the map and in the file).
  const glass = board.door !== undefined && today.says === null ? null : today.glass;
  const visited = glass !== null || board.door !== undefined;
  // On the act's last day the door goes to one man, and nothing else on it says to whom.
  const boss = visited || obs.run.day !== DAYS_PER_ACT || way === null ? null : (board.ahead?.people.boss.who?.enemy ?? null);
  // He is his offer, and the door he stands at with him: the way out is then the map on the wall. Regression (a player's
  // first half hour, 2026-12-23): a press on the man behind the glass opened the map, and only the paper what he has.
  const his = door !== undefined && way === null;
  // On a day with one way on they share the door: its foot, with the way's name, goes on, and the rest is his. Regression
  // (somebody new by thumb, 2026-12-25): the whole door was lit and named DOWN NUMBER NINE, and a tap on it opened the Super's offer.
  const doorAt = thingRect(pic, "door"), shared = door !== undefined && way !== null && glass === null;
  // On a phone his tag comes down nearly to the door's end, so the way on takes its own name in, and lies over what was left on the floor there. Regression (a finger's play
  // of an act, 2026-12-25): the tag lay over the middle of the foot, and pressing the way on opened what the Stevedore sells.
  const named = shared && isPhone(props.frame);
  const footAt = tagFoot(doorAt, isPhone(props.frame)) + UNDER_TAG;
  const wayAt = shared ? { ...doorAt, y: footAt, h: doorAt.y + doorAt.h + (named ? WAY_NAME : 0) - footAt } : doorAt;
  const hisAt = shared ? { ...doorAt, h: footAt - doorAt.y } : doorAt;
  // The way's name under the door, or in its foot where the page ends with it. Regression (seen on a desk at 1728 by 934, 2026-12-25): it was below the page's edge.
  const past = pic.y + doorAt.y + doorAt.h - props.frame.size.h;
  const nameAt = past + WAY_NAME > 0 ? { opacity: 1, bottom: past + 8 + (named ? WAY_NAME : 0), transform: "none" } : named ? { opacity: 1, bottom: 0, transform: "none" } : { opacity: 1 };
  const papers = papersToday(act, obs.run.day, today);
  const arrivals = today.arrivals.flatMap((a) => {
    // Where somebody else stands at the glass, whoever brought it is not seen: what he left at the door is still pointed at.
    // Regression (a first half hour, 2026-12-24): the chalk on the door had only the words of the man selling there.
    const { glass: _, ...left } = a.show;
    const r = arrivalRect(layout, pic, glass === null ? left : a.show);
    const lead = board.leads.find((l) => l.lead === a.lead);
    // A prop that opens large on its own (Sal's card, the handbill, a paper with its own words) keeps its own press.
    if (r === null || lead === undefined || a.show.prop === "sal_card" || a.show.prop === "handbill" || papers.some((p) => p.id === a.show.prop)) return [];
    return [{ r, lead: a.lead, title: lead.title }];
  });
  const arrivalsAt = arrivalPresses(arrivals.map((h) => h.r), pic);
  const onTheDoor = today.props.flatMap((id) => {
    const at = ON_THE_DOOR[kindOf(id)] === undefined ? null : propRect(layout, pic, id);
    return at === null ? [] : [<OnTheDoor key={id} id={kindOf(id)} at={at} door={doorAt} />];
  });
  const presses = (off: "rest" | "study") => obs.legal.some((l) => l.action.t === "offDuty" && l.action.what === off);
  const things: readonly CityThing[] = ["wall_map", "door", "calendar", "deck", "notebook", ...(informant !== undefined ? (["telephone"] as const) : []), ...(board.leads.length > 0 ? (["case_file"] as const) : []), ...(city.rest === "cot" && presses("rest") ? (["cot"] as const) : []), ...(city.study === "desk" && presses("study") ? (["lamp_books"] as const) : [])];
  const turned = card === null ? null : (board.leads.find((l) => l.lead === card.lead) ?? null);
  return (
    <div data-region="office" data-hub="office" data-act={act} data-way-on-day={way?.to} data-on-the-way={props.under === true || props.bare === true ? "true" : undefined} className="hub">
      {pic.h < props.frame.size.h && <Backdrop assetKey={noirCity.office.picture} act={act} />}
      <HisThings home={!props.file} />
      <Picture
        assetKey={noirCity.office.picture}
        act={act}
        rect={pic}
        region="office-picture"
        grade={OFFICE_GRADE[act]}
        // Under the case file or the calendar opened large (Her Mark 4b) the room is behind a screen: no press, no Tab.
        inert={props.file || calendar || atDoor || offHook || turned !== null}
        behind={
          <>
            <WindowView view={today.window} act={act} rect={inPic(pic, layout.window)} />
            {dawn && <FirstLight window={inPic(pic, layout.window)} />}
          </>
        }
      >
        <span style={{ position: "absolute", inset: 0, filter: OFFICE_GRADE[act], pointerEvents: "none" }}>
          <ShakingPhone ring={telephone ? rings : 0} act={act} />
          <DoorGlass rect={inPic(pic, layout.doorGlass)} glass={glass} visitor={board.door?.by ?? null} lamp={lamp ? propRect(layout, pic, "landing_lamp") : null} act={act} comes={newDay === null ? null : newDay.from + NEW_DAY.face} />
          {boss !== null && <BossAtDoor enemy={boss} pane={inPic(pic, layout.doorGlass)} act={act} />}
          {act !== 3 && <Prop id="blotter" pic={pic} act={act} layout={layout} />}
          {today.props
            .filter((p) => p !== "landing_lamp")
            .map((p) => (
              <Prop key={p} id={p} pic={pic} act={act} layout={layout} />
            ))}
        </span>
        {/* By night the lamp's pool alone: the room falls off into the dark away from it. */}
        {act > 1 && <span className="office-night" aria-hidden="true" />}
        {!props.file && <Shade pic={pic} lit={[...things.map((t) => thingRect(pic, t)), ...arrivalsAt]} />}
        <LampBreath act={act} />
        {today.rings.has("window") && <WindowCall pic={pic} act={act} />}
        {informant !== undefined && !telephone && <Telephone on={informant} at={thingRect(pic, "telephone")} onOpen={() => store.pickUp(OFF_HOOK)} />}
        <Hot thing="wall_map" pic={pic} label="THE MAP" aria="The map" says="Where today's leads are, and what waits later in the act." out={his} onClick={() => store.goHub({ at: "map" })}>
          <WallMap pins={pins} fresh={today.fresh} from={newDay?.from ?? null} act={act} pic={pic} />
        </Hot>
        {way !== null && props.file ? (
          // Under the case file the file carries the way on (CaseFile); the door stays lit with no key.
          <span className="hot hot-lit" aria-hidden="true" style={{ ...pos(wayAt), position: "absolute", pointerEvents: "none" }}>
            <span className="hot-label" style={nameAt}>
              {wayLabel(way)}
            </span>
          </span>
        ) : way !== null ? (
          // Walking the beat: GO OUT. A forced day (Her Mark 4c, item 4): the door goes into the lead's case, its name
          // under the door where GO OUT stands, and the case file and the map carry no FOLLOW that day.
          <WayPress way={way} className="hot hot-lit" onCard={(lead) => setCard({ lead, x: pic.x + wayAt.x + wayAt.w / 2, y: pic.y + wayAt.y + wayAt.h / 2 })} style={{ ...pos(wayAt), position: "absolute", ...(named ? { zIndex: 1 } : {}) }}>
            <span data-thing="door" {...(way.to === "walk" ? { "data-walk-door": "true" } : { "data-way-on": way.to === "case" ? way.lead : way.to })} />
            <span className="hot-label" style={nameAt}>
              {way.to === "case" ? way.name : wayLabel(way)}
            </span>
            {!shared && onTheDoor}
          </WayPress>
        ) : (
          !his && <Hot thing="door" pic={pic} label="GO OUT" aria="Go out" says="To the map, and today's leads on it." out onClick={() => store.goHub({ at: "map" })}>{onTheDoor}</Hot>
        )}
        {door !== undefined && (his || glass === null) && <DoorFace door={door} at={hisAt} gold={obs.run.gold} onOpen={() => store.pickUp(doorKey(door))}>{onTheDoor}</DoorFace>}
        {door !== undefined && <DoorTag door={door} at={thingRect(pic, "door")} gold={obs.run.gold} act={act} onOpen={() => store.pickUp(doorKey(door))} />}
        {/* Under it hang the cards of those who owe him one, where its label would stand. */}
        <Hot thing="calendar" pic={pic} label={(obs.run.favors ?? []).length > 0 ? null : "CALENDAR"} aria={`Day ${obs.run.day} of ${DAYS_PER_ACT}`} says="What each day of the act has brought, and what is still to come." onClick={() => setCalendar(!calendar)}>
          {props.file && <CalendarPad day={obs.run.day} />}
        </Hot>
        {!props.file && <OnTheWall pic={pic} board={board} run={obs.run} act={act} phone={isPhone(props.frame)} />}
        {newDay !== null && visited && <Calls key={`knock.${obs.run.day}`} by="knock" after={(newDay.from + NEW_DAY.knocks) * pace} />}
        {newDay !== null && <CalendarLeaf key={obs.run.day} day={newDay.was} at={newDay.from + NEW_DAY.leaf} pic={pic} act={act} />}
        {city.rest === "cot" && <DayOffHot off="rest" thing="cot" pic={pic} label="REST" />}
        {city.study === "desk" && <DayOffHot off="study" thing="lamp_books" pic={pic} label="STUDY" />}
        <Hot thing="deck" pic={pic} label="DECK" aria="Deck" says="Every card you have." control={props.file ? undefined : "deck"} onClick={() => store.openDrawer("deck")} />
        {!props.file && <DeckSlip className="desk-slip" />}
        {(props.under === true || props.bare === true) && <Bare pic={pic} act={act} />}
        <Hot thing="notebook" pic={pic} label="CASEBOOK" aria="Casebook" says="What you have found out." control={props.file ? undefined : "casebook"} onClick={() => store.openDrawer("casebook")} />
        {board.leads.length > 0 && <Hot thing="case_file" pic={pic} label="TODAY'S LEADS" aria="Today's leads" says="The cases you can follow today." onClick={() => store.goHub({ at: "file" })} />}
        {(act === 1 || act === 2) && <IdasPaper pic={pic} act={act} />}
        {obs.run.kit !== undefined && <BlotterKit kit={obs.run.kit} pic={pic} act={act} />}
        {act !== 3 && today.props.includes("glove") && <Glove pic={pic} />}
        {today.props.includes("sal_card") && <PropOpens id="sal_card" pic={pic} act={act} aria="A card in the door" layout={layout} />}
        {today.props.includes("handbill") && <PropOpens id="handbill" pic={pic} act={act} aria="A handbill" layout={layout} />}
        {papers.map((p) => (
          <PropOpens key={p.words} id={p.id} art={p.art} words={p.words} pic={pic} act={act} layout={layout} />
        ))}
        {telephone && (
          <Ringing at={thingRect(pic, "telephone")} rings={rings} on={() => setRings((n) => n + 1)} after={newDay === null ? 0 : (newDay.from + (visited ? NEW_DAY.rings : NEW_DAY.knocks)) * pace} />
        )}
        {arrivals.map((h, i) => {
          const r = arrivalsAt[i]!;
          return <ArrivalHot key={h.lead} rect={r} lead={h.lead} title={h.title} onOpen={() => setCard({ lead: h.lead, x: pic.x + r.x + r.w / 2, y: pic.y + r.y + r.h / 2 })} />;
        })}
        {informant !== undefined && <CallTag on={informant} gold={obs.run.gold} at={thingRect(pic, "telephone")} onOpen={() => store.pickUp(OFF_HOOK)} />}
        {dawn && <Dawn pic={pic} window={inPic(pic, layout.window)} />}
      </Picture>
      {today.says !== null && !props.file && <AtTheGlass says={today.says} pic={pic} act={act} />}
      {calendar && !props.file && (
        <>
          <button type="button" className="pop-shade" data-control="close-calendar" aria-label="Put the calendar back" onClick={() => setCalendar(false)} />
          <div data-region="calendar-big" className="on-paper" role="dialog" aria-label="The calendar" style={{ position: "absolute", left: "50%", top: 64, transform: "translateX(-50%)", width: Math.min(900, props.frame.size.w - 48), zIndex: 6 }} onClick={() => setCalendar(false)}>
            <Calendar board={board} content={store.game.content} narrow={props.frame.fx < 0.5} turned={false} />
          </div>
        </>
      )}
      {card !== null && turned !== null && <LeadPop lead={turned} obs={obs} x={card.x} y={card.y} w={LEAD_CARD.w} h={LEAD_CARD.h} frame={props.frame} must={board.mustFollow?.lead === turned.lead} onClose={() => setCard(null)} />}
      {atDoor && <AtTheDoor door={door} gold={obs.run.gold} act={act} frame={props.frame} onClose={() => store.pickUp(null)} />}
      {offHook && <Exchange on={informant} picked={snap.pickedUp!} gold={obs.run.gold} act={act} frame={props.frame} />}
      {props.file && <CaseFile obs={obs} board={board} frame={props.frame} arrived={today.fresh} onClose={() => store.goHub({ at: "office" })} />}
    </div>
  );
}

/**
 * The door's frosted pane: the lettering read from inside, reversed (the painting leaves the glass blank, as an image
 * model letters badly), a visitor's face behind it the morning they come, and from Act 3's day 9 a brass lamp burning on
 * the landing, nobody near it.
 */
/** Frosted glass over a figure: soft, grey and flat, as the painted faces at the glass are. */
const FROSTED = "blur(3px) grayscale(0.6) contrast(0.7) brightness(0.8)";

/**
 * The figure behind the door's glass where the art has no painting of that person there but has their own figure: that
 * figure, frosted (a stand-in for the art run, `office/glass/<id>`). Regression (the Her Mark 4b look, finding 7): Nell
 * Pacek at the glass was a grey person anyone could be; in her own blue pit coat she is the woman a player then meets at
 * the cage.
 */
function glassFigure(glass: string, real: (key: string) => boolean = isReal): string | null {
  if (!glass.startsWith("office/glass/") || real(glass)) return null;
  const figure = `person/${glass.slice("office/glass/".length)}`;
  return real(figure) ? figure : null;
}

/**
 * How far under the pane's foot a visitor's portrait goes: each is painted down to another height, the night man's to 0.79 of
 * his. Regression (a new player, 2026-12-28): he ended in a straight line a hand above the foot of the glass.
 */
const VISITOR_FOOT = "-19%";

function DoorGlass(props: { readonly rect: Rect; readonly glass: string | null; /** The portrait of whoever is there with something to sell, seen where no other face is. */ readonly visitor: string | null; readonly lamp: Rect | null; readonly act: number; /** How long after the office he is at the glass, in ms at Normal; null where he stood there already. */ readonly comes: number | null }) {
  const r = props.rect;
  const comes = props.comes === null ? undefined : `${props.comes}ms`;
  const figure = props.glass === null ? null : glassFigure(props.glass);
  return (
    <span className="hub-pic door-glass" data-door-glass="true" style={{ ...pos(r), pointerEvents: "none" }}>
      {props.lamp !== null && (
        <span className="hub-pic" data-landing-lamp="true" style={{ left: props.lamp.x - r.x, top: props.lamp.y - r.y, width: props.lamp.w, height: props.lamp.h, filter: "blur(1.5px)", opacity: 0.85 }}>
          <Art assetKey="office/prop/landing_lamp" act={props.act} fit="contain" />
        </span>
      )}
      {props.glass !== null && (
        <span className="hub-pic" data-glass={props.glass} data-glass-figure={figure ?? undefined} data-comes={comes} style={{ inset: 0, overflow: "hidden", ["--at" as string]: comes }}>
          <Shifting>
            {figure === null ? (
              <Art assetKey={props.glass} act={props.act} fit="contain" style={{ objectPosition: "50% 100%" }} />
            ) : (
              // Head and shoulders filling the glass from a little below its top, as the painted faces stand.
              <span style={{ position: "absolute", left: "-30%", top: "8%", width: "160%", height: "200%" }}>
                <Art assetKey={figure} act={props.act} fit="contain" style={{ objectPosition: "50% 0%", filter: FROSTED }} />
              </span>
            )}
          </Shifting>
        </span>
      )}
      {props.glass === null && props.visitor !== null && (
        <span className="hub-pic" data-visitor={props.visitor} data-comes={comes} style={{ ["--at" as string]: comes, left: "-45%", width: "190%", bottom: VISITOR_FOOT, height: "82%", filter: "blur(1px) contrast(0.85) brightness(0.8)" }}>
          <Shifting>
            <Art assetKey={props.visitor} act={props.act} fit="contain" style={{ objectPosition: "50% 100%" }} />
          </Shifting>
        </span>
      )}
      <DoorLetters />
    </span>
  );
}

/** His face on the glass as it stood over the act's days (CityMap.tsx `AheadFace`): the door goes to him today. A first player's evening, 2026-12-24: the second act's last door showed nobody. */
function BossAtDoor(props: { readonly enemy: string; readonly pane: Rect; readonly act: number }) {
  const { x, y, w, h } = props.pane;
  const size = 0.56 * w;
  return (
    <span className="hub-pic" data-door-boss={props.enemy} style={{ ...pos({ x: x + (w - size) / 2, y: y + 0.66 * h - size / 2, w: size, h: size }), pointerEvents: "none" }}>
      <EnemyFace enemy={props.enemy} act={props.act} size={size} ring="var(--mark)" />
    </span>
  );
}

function DoorLetters() {
  return (
    <svg className="door-letters" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <g transform="translate(100 0) scale(-1 1)">
        <text x="50" y="22" textAnchor="middle" fontSize="15" textLength="74" lengthAdjust="spacingAndGlyphs">A. SLOANE</text>
        <text x="50" y="33" textAnchor="middle" fontSize="8.5" textLength="62" lengthAdjust="spacingAndGlyphs">INQUIRIES</text>
      </g>
    </svg>
  );
}

/**
 * The office as a picture, where the office's own page has it, with nobody and nothing of the day in it: the act's view at
 * the window, the day on the calendar, his name on the door. Regression (R3's look, and Act 2's first morning, 2026-12-23):
 * drawn bare, the window's glass was a flat hole in the page's ink and the calendar was blank.
 */
export function OfficeStill(props: { readonly frame: Frame; readonly act: ActNo; readonly day: number }) {
  const pic = officeRect(props.frame);
  const layout = officeNow();
  return (
    <span className="hub-pic" style={pos(pic)}>
      <span className="hub-pic" data-still-window={props.act} style={pos(inPic(pic, layout.window))}>
        <Art assetKey={noirCity.acts[props.act].office.window} act={props.act} fit="cover" />
      </span>
      <span className="hub-pic" style={{ inset: 0, filter: OFFICE_GRADE[props.act] }}>
        <Art assetKey={noirCity.office.picture} act={props.act} fit="fill" />
      </span>
      <span className="hub-pic" style={pos(inPic(pic, layout.doorGlass))}>
        <DoorLetters />
      </span>
      <span className="hub-pic" style={pos(thingRect(pic, "calendar"))}>
        <CalendarPad day={props.day} />
      </span>
    </span>
  );
}

/** The telephone ringing: two rings of the bell and a rest, the arcs with each, and the telephone itself (Alive.tsx `ShakingPhone`); `rings`, how often so far, and `on` each time. */
function Ringing(props: { readonly at: Rect; readonly after: number; readonly rings: number; readonly on: () => void }) {
  // As it was when it was first drawn: what he does meanwhile starts no other ring.
  const [after] = useState(props.after);
  const { rings } = props;
  return (
    <>
      <span key={rings} className={rings === 0 ? "hot" : "hot ring-ringing"} data-ringing="true" aria-hidden="true" style={{ ...pos(props.at), pointerEvents: "none" }}>
        <RingArcs />
      </span>
      <Calls by="bell" after={after} again={[6200, 14000, 31000]} on={props.on} />
    </>
  );
}

/** A ring drawn as a comic draws one: two arcs each side of the thing (the telephone ringing, a shout up at the window). */
function RingArcs() {
  return (
    <svg className="ring-arcs" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M24 30 Q16 40 24 50 M17 24 Q6 40 17 56 M76 30 Q84 40 76 50 M83 24 Q94 40 83 56" />
    </svg>
  );
}

/** Someone in the street shouting up at the window, and in Act 1 smoke over the roofs (first-run.new.md 27). */
function WindowCall(props: { readonly pic: Rect; readonly act: number }) {
  const w = thingRect(props.pic, "window");
  return (
    <span className="hot ring-ringing window-call" data-ringing="window" aria-hidden="true" style={{ ...pos(w), pointerEvents: "none" }}>
      {/* The shout: the ring's arcs at the sill, where the street is. */}
      <span style={{ position: "absolute", left: "35%", width: "30%", top: "62%", height: "30%" }}>
        <RingArcs />
      </span>
      {props.act === 1 && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="window-smoke" data-smoke="true" style={{ position: "absolute", inset: "8% 10% 30% 10%", width: "80%", height: "62%" }}>
          <path d="M60 100 C 40 80, 70 65, 52 48 C 36 33, 62 20, 48 0 L 70 0 C 82 22, 60 34, 74 50 C 88 66, 64 80, 80 100 Z" />
          <path d="M28 100 C 18 84, 36 72, 26 58 C 18 46, 30 36, 24 24 L 36 24 C 44 38, 32 48, 40 60 C 48 74, 34 86, 42 100 Z" opacity="0.7" />
        </svg>
      )}
    </span>
  );
}

/**
 * The day's one line, said by the face behind the door's glass beside it (Act 1 day 9: the road kid from Tuesday's fire,
 * the only line the office speaks; VOICE.md rule 1). It stands while the office does; nothing waits on it.
 */
function AtTheGlass(props: { readonly says: Passage; readonly pic: Rect; readonly act: number }) {
  const glass = inPic(props.pic, officeNow().doorGlass);
  const name = nameOf(useStore().game.content, props.says.speaker);
  // Beside the door, over the wall; on a phone's small painting still wide enough to read across.
  const w = Math.min(360, Math.max(300, props.pic.w * 0.27));
  return (
    <div className="at-glass on-paper" data-region="at-glass" data-speaker={props.says.speaker} style={{ position: "absolute", left: props.pic.x + glass.x + glass.w + 14, top: props.pic.y + glass.y + 12, width: w }}>
      <span className="who">
        <Face art={props.says.speaker} act={props.act} className="face" />
        {name !== null && <NameLabel who={props.says.speaker} name={name} />}
      </span>
      <p className="says" data-words="story">
        <StoryLines lines={props.says.lines} />
      </p>
    </div>
  );
}

/** The foot of Ida's paper in intro panel 4's painting (painting px of 1672 by 941): the X and the witness line. */
const PAPER_FOOT = { x: 480, y: 380, w: 770, h: 380, of: [1672, 941] } as const;
/** How wide a thing opened large stands, in design px. */
const OPEN_W = 520;

/**
 * The witness line of Ida's paper, large: the foot of the 1921 note as intro panel 4 painted it, cropped to the paper,
 * its words set in code there (set-words.ts, W11's).
 */
function PaperFoot() {
  const f = PAPER_FOOT;
  return (
    <span className="paper-foot" data-paper-foot="true" style={{ display: "block", position: "relative", overflow: "hidden", width: OPEN_W, aspectRatio: `${f.w} / ${f.h}` }}>
      <span style={{ position: "absolute", left: `${(-f.x / f.w) * 100}%`, top: `${(-f.y / f.h) * 100}%`, width: `${(f.of[0] / f.w) * 100}%`, height: `${(f.of[1] / f.h) * 100}%` }}>
        <Art assetKey="panel/intro/stove" act={1} fit="fill" />
        <SetWords picture="panel/intro/stove" fit="fill" />
      </span>
    </span>
  );
}

/**
 * Ida's paper on the blotter (story v3 10.4), Acts 1 and 2; in Act 3 it is filed with the court and the blotter is bare.
 * Pointed at, it opens large to its witness line, every run, with no caption and no line (seams.pictures.md, Act 1's
 * office; BUILD-WORDS W4). Its name is the words table's, "Ida's paper" (VOICE.md: never "carbon").
 */
function IdasPaper(props: { readonly pic: Rect; readonly act: 1 | 2 }) {
  const tip = useTip({ page: null, title: "Ida's paper", line: "", width: OPEN_W + 24, through: true, extra: { key: "ida-paper", node: <PaperFoot /> } });
  const pad = useTapPad(true);
  return (
    <span {...tip} className="hot" data-thing="blotter" data-opens="paper" role="img" aria-label="Ida's paper" style={pos(hotRect(officeNow(), props.pic, "blotter"))}>
      {pad.node}
    </span>
  );
}

/**
 * Where the kit stands on the desk in Act 3 (Her Mark 4c, K4), as shares of the office picture: across the bare blotter
 * and the desk to its left, above the deck's box (y 0.72) and right of the lamp's (x 0.27), so no thing's press is under
 * it, bottoms on the blotter's foot.
 */
const BLOTTER_KIT = { x0: 0.29, x1: 0.445, top: 0.62, foot: 0.71 } as const;

/** Act 3's bare blotter carrying the kit's pieces (K4), the book first, each its name under the pointer. */
function BlotterKit(props: { readonly kit: readonly KitPieceView[]; readonly pic: Rect; readonly act: number }) {
  if (props.kit.length === 0) return null;
  const b = BLOTTER_KIT;
  const r: Rect = { x: b.x0 * props.pic.w, y: b.top * props.pic.h, w: (b.x1 - b.x0) * props.pic.w, h: (b.foot - b.top) * props.pic.h };
  const size = Math.min(r.h, r.w / 4.4);
  const pieces = [...props.kit.filter((p) => p.kind === "book"), ...props.kit.filter((p) => p.kind !== "book")];
  return (
    <span className="blotter-kit" data-region="blotter-kit" style={pos(r)}>
      {pieces.map((p) => (
        <PieceMark key={p.kind} piece={p} size={size} act={props.act} data={{ "blotter-piece": p.kind }} />
      ))}
    </span>
  );
}

/** Act 2 from day 7: a gray kid glove across Ida's paper, over its witness line; pointed at, it names itself alone. */
function Glove(props: { readonly pic: Rect }) {
  const r = propRect(officeNow(), props.pic, "glove");
  const tip = useTip({ page: null, title: "A gray glove", line: "" });
  const pad = useTapPad(true);
  if (r === null) return null;
  return (
    <span {...tip} className="hot" data-thing="glove" role="img" aria-label="A gray glove" style={pos(r)}>
      {pad.node}
    </span>
  );
}

/**
 * A prop that opens large when pointed at, so the words on it read, with no title (BUILD-WORDS W4, W11): Sal's card in
 * the door, the union's handbill, Act 2 day 5's toe tag, Pour Night's note. Its words are set on its picture in code
 * (set-words.ts, W11's), each in its blank. `art` is what opens, where it is not the prop itself (Pour Night's note
 * unfolded), and `words` the key of its words, where they are its alone; a paper with no label of its own is read out by
 * its words.
 */
function PropOpens(props: { readonly id: Lying; readonly art?: string; readonly words?: string; readonly pic: Rect; readonly act: number; readonly aria?: string; readonly layout: OfficeLayout }) {
  const r = propRect(props.layout, props.pic, props.id);
  const key = props.art ?? `office/prop/${props.id}`;
  const words = props.words ?? key;
  const set = SET_WORDS[words];
  const aspect = props.art === undefined || set === undefined ? PROP_ASPECT[kindOf(props.id)] : set.size[0] / set.size[1];
  // As wide as the paper opens, or for a tall thing (the handbill) as tall as a wide one would stand.
  const w = aspect >= 1 ? OPEN_W : Math.round(OPEN_W * 0.62 * aspect);
  const tip = useTip({
    page: null,
    title: "",
    line: "",
    width: w + 24,
    through: true,
    extra: {
      key,
      node: (
        <span className="prop-large" data-prop-large={props.id} data-prop-words={words} style={{ display: "block", position: "relative", width: w, aspectRatio: `${aspect}` }}>
          <Art assetKey={key} act={props.act} fit="fill" />
          <SetWords picture={words} fit="fill" />
        </span>
      ),
    },
  });
  const pad = useTapPad(true);
  if (r === null) return null;
  return (
    <span {...tip} className="hot" data-thing={props.id} data-opens={props.id} role="img" aria-label={props.aria ?? (set === undefined ? key : wordsOf(set))} style={pos(r)}>
      {pad.node}
    </span>
  );
}
