// The tutorial's lesson as the page draws it (lesson.ts says which step stands): one sentence on a passenger's ticket
// beside the thing it speaks of, that thing lit. The ticket's stub holds six spots, a hole punched through each as its
// step is done, and under them SKIP, which leaves the tutorial. It is slid in from the roll and taken away when punched, each heard as it is seen
// (audio.ts). Nothing here takes the pointer but SKIP, and that not while a card is held; the ticket gives way to a card
// held over what it covers. After a turn ended without what was asked, the ticket says what was missed, with AGAIN beside it
// over the same light: the next card goes on.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Point, Rect, Size } from "../../../packages/shell/src/game.ts";
import type { InputKind } from "../../../packages/shell/src/app/input.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { FACES, notchRect } from "./lever.tsx";
import type { LeverPlace } from "./layout.tsx";
import { meets } from "./layout.tsx";
import type { Miss, Step } from "./lesson.ts";
import { STEPS } from "./lesson.ts";
import { wrap } from "./phone/rect.tsx";
import type { Lever as Notch } from "../mechanics/types.ts";
import { COMES, FIG } from "./shape.tsx";
import type { TextPx } from "./text.ts";
import { DRAWN_PX } from "./text.ts";
import { MISSED, SKIP_LESSON, TURN_AGAIN, lessonLine } from "./words.tsx";

// ---- the ticket's shapes and where it stands -----------------------------------------------------------------------

type Side = "left" | "right" | "up" | "down";
/** A ticket's size for its words in so many lines, set at `px`. */
export type TicketShape = Size & { readonly words: number; readonly lines: number; readonly px: number };
/** Where a ticket stands, and where along which of its sides its corner points at the thing. */
export type TicketAt = { readonly rect: Rect; readonly shape: TicketShape; readonly side: Side; readonly along: number };

/** Its type, the room round its words, its stub, and the spots there: a stub is a finger's size on a phone. */
type Dress = { readonly px: number; readonly line: number; readonly pad: number; readonly side: number; readonly stub: number; readonly least: number; readonly spot: number; /** AGAIN and the room before it. */ readonly again: Size & { readonly gap: number; readonly px: number } };
const DRESS: { readonly desk: Dress; readonly phone: Dress } = {
  desk: { px: 17, line: 23, pad: 11, side: 15, stub: 64, least: 58, spot: 4.4, again: { w: 82, h: 38, gap: 14, px: 17 } },
  phone: { px: 13, line: 17, pad: 6, side: 10, stub: 46, least: 46, spot: 3.2, again: { w: 62, h: 46, gap: 8, px: 14 } },
};
/** The same with its type as the player has it (Settings, TEXT). */
const dressed = (phone: boolean, tx: TextPx): Dress => {
  const d = phone ? DRESS.phone : DRESS.desk;
  return { ...d, px: tx(d.px), line: (d.line * tx(d.px)) / d.px, again: { ...d.again, px: tx(d.again.px) } };
};
/** How far its corner stands out, and the least it keeps from the thing it points at. */
const NIB = 9;
/** Further off than this, its corner seems to point at something nearer: each px more counts for four. */
const FAR = 90;
/** The bite the perforation takes out of each edge. */
const BITE = 5;
const ROUND = 7;
/** The least its corner that points keeps from either end of its side. */
const ENDS = ROUND + NIB + 3;

/** The shapes a line can take, its words in one line to four, with room for AGAIN after them where the ticket has it. */
export function shapesOf(line: string, dress: Dress, again = false): readonly TicketShape[] {
  const beside = again ? dress.again.gap + dress.again.w : 0;
  return [2, 3, 1, 4].flatMap((lines) => {
    for (let words = 60; words <= 520; words += 4) {
      const { lines: takes, fits } = wrap(line, dress.px, words);
      if (fits && takes <= lines) return takes < lines ? [] : [{ words, lines, px: dress.px, w: words + beside + 2 * dress.side + dress.stub, h: Math.max(dress.least, 2 * dress.pad + lines * dress.line) }];
    }
    return [];
  });
}

/** What a ticket may not cover, and what it covers only where there is no other room: each of these with what hiding the whole of it costs, in px of distance. */
export type Taken = { readonly never: readonly Rect[]; readonly rather: readonly { readonly rect: Rect; readonly costs: number }[] };

const right = (r: Rect): number => r.x + r.w;
const foot = (r: Rect): number => r.y + r.h;
const shared = (a: Rect, b: Rect): number => Math.max(0, Math.min(right(a), right(b)) - Math.max(a.x, b.x)) * Math.max(0, Math.min(foot(a), foot(b)) - Math.max(a.y, b.y));
const apart = (a: Rect, b: Rect): Point => ({ x: Math.max(0, a.x - right(b), b.x - right(a)), y: Math.max(0, a.y - foot(b), b.y - foot(a)) });
const grown = (r: Rect, by: number): Rect => ({ x: r.x - by, y: r.y - by, w: r.w + 2 * by, h: r.h + 2 * by });

/** The corner that points from a ticket at a thing: on the side the thing lies by, clear of the ticket's rounded corners. */
function pointed(rect: Rect, thing: Rect): Pick<TicketAt, "side" | "along"> {
  const gap = apart(rect, thing);
  const middle = { x: thing.x + thing.w / 2, y: thing.y + thing.h / 2 };
  const within = (v: number, most: number): number => Math.max(ENDS, Math.min(most - ENDS, v));
  return gap.x > gap.y ? { side: middle.x > rect.x ? "right" : "left", along: within(middle.y - rect.y, rect.h) } : { side: middle.y > rect.y ? "down" : "up", along: within(middle.x - rect.x, rect.w) };
}

/**
 * The nearest place to one of the things a step speaks of where its ticket covers nothing the player needs, by how far it
 * stands off, what it would rather leave in sight, and its shape; of two as good, the one nearer `middle`. The best place
 * is always up against something or level with a thing's middle, so only those are tried. Null: there is none.
 */
export function ticketAt(shapes: readonly TicketShape[], things: readonly Rect[], middle: number, taken: Taken, size: Size, edge: number): TicketAt | null {
  let best: { readonly cost: number; readonly rect: Rect; readonly shape: TicketShape; readonly thing: Rect } | null = null;
  const never = [...taken.never.map((r) => grown(r, 1)), ...things.map((t) => grown(t, NIB + 1))];
  const all = [...never, ...taken.rather.map((r) => r.rect)];
  const tried = (from: (r: Rect) => number, long: (r: Rect) => number, own: number, most: number): readonly number[] =>
    [...new Set([edge, most - edge - own, ...all.flatMap((r) => [Math.ceil(from(r) + long(r)), Math.floor(from(r) - own)]), ...things.map((t) => Math.round(from(t) + (long(t) - own) / 2))])].filter((v) => v >= edge && v + own <= most - edge);
  shapes.forEach((shape, i) => {
    const xs = tried((r) => r.x, (r) => r.w, shape.w, size.w);
    for (const y of tried((r) => r.y, (r) => r.h, shape.h, size.h))
      for (const x of xs) {
        const rect = { x, y, w: shape.w, h: shape.h };
        for (const thing of things) {
          const gap = apart(rect, thing);
          // Level with the thing's middle, or over it, its corner points straight at it; past the ticket's end, at something nearer.
          const [off, reach] = gap.x > gap.y ? [Math.abs(y + shape.h / 2 - thing.y - thing.h / 2), shape.h / 2 - ENDS] : [Math.abs(x + shape.w / 2 - thing.x - thing.w / 2), shape.w / 2 - ENDS];
          let cost = gap.x + gap.y + 3 * Math.max(0, gap.x + gap.y - FAR) + 0.12 * off + Math.max(0, off - reach) + 0.02 * Math.abs(x + shape.w / 2 - middle) + 10 * i + shape.w / 20;
          if (best !== null && cost >= best.cost) continue;
          if (never.some((r) => meets(r, rect))) break;
          // A corner of a thing under the ticket is a quarter of the whole of it.
          for (const r of taken.rather) if (meets(r.rect, rect)) cost += r.costs * (0.25 + (0.75 * shared(r.rect, rect)) / (r.rect.w * r.rect.h));
          if (best === null || cost < best.cost) best = { cost, rect, shape, thing };
        }
      }
  });
  const found = best as { readonly rect: Rect; readonly shape: TicketShape; readonly thing: Rect } | null;
  return found === null ? null : { rect: found.rect, shape: found.shape, ...pointed(found.rect, found.thing) };
}

// ---- its look ------------------------------------------------------------------------------------------------------

const ink = (name: string): string => `var(--game-ink-${name})`;
/** The way a ticket comes and goes: from the side away from the thing. */
const FROM: Readonly<Record<Side, readonly [x: number, y: number]>> = { right: [-1, 0], left: [1, 0], down: [0, -1], up: [0, 1] };
const BREATH = "1.15s ease-in-out infinite alternate";

const CSS = `
.lesson{position:absolute;pointer-events:none;z-index:calc(var(--z-live) + 2);color:${ink("plum")};transition:opacity .12s}
.lesson[data-gives-way]{opacity:0}
.lesson>svg{position:absolute;inset:0;overflow:visible}
.lesson .card-stock{fill:${ink("bone")};stroke:${ink("plum")};stroke-width:2.4;stroke-linejoin:round;fill-rule:evenodd}
.lesson .shade{fill:${ink("plum-deep")};opacity:.45;fill-rule:evenodd}
.lesson .torn{fill:none;stroke:${ink("plum")};stroke-width:2;stroke-dasharray:1 5;stroke-linecap:round}
.lesson .spot{fill:none;stroke:${ink("plum")};stroke-width:1.5;opacity:.5}
.lesson .spot[data-now]{fill:${ink("raspberry")};stroke-width:2;opacity:1}
.lesson .chad{fill:${ink("bone")};stroke:${ink("plum")};stroke-width:1.5}
.lesson b{font-family:var(--font-display);font-weight:700;letter-spacing:.02em;color:${ink("raspberry")}}
.lesson-skip.lesson-skip.lesson-skip,.lesson-skip.lesson-skip.lesson-skip:hover{position:absolute;min-width:0;min-height:0;padding:0;margin:0;border:none;border-radius:6px;background:transparent;display:flex;justify-content:center;align-items:flex-start;box-shadow:none;color:${ink("plum")};font:700 1em var(--font-display);letter-spacing:.06em;opacity:.72;pointer-events:auto}
.lesson-skip.lesson-skip.lesson-skip:hover,.lesson-skip.lesson-skip.lesson-skip:focus-visible{opacity:1;background:${ink("lemon")}}
.lesson-again.lesson-again.lesson-again,.lesson-again.lesson-again.lesson-again:hover{position:absolute;min-width:0;min-height:0;margin:0;border:none;background:transparent;box-shadow:none;display:grid;pointer-events:auto}
.lesson-again>span{display:grid;place-items:center;height:100%;box-sizing:border-box;border:2px solid ${ink("plum")};border-radius:8px;background:${ink("lemon")};color:${ink("plum")};font:700 1em/1 var(--font-display);letter-spacing:.06em;box-shadow:0 2.5px 0 ${ink("plum")}}
.lesson-again:hover>span,.lesson-again:focus-visible>span{background:${ink("raspberry")};color:${ink("bone")}}
.lesson-again:active>span{transform:translateY(2px);box-shadow:0 .5px 0 ${ink("plum")}}
.lesson[data-held] :is(.lesson-skip.lesson-skip.lesson-skip,.lesson-again.lesson-again.lesson-again){pointer-events:none}
@keyframes lesson-comes{from{opacity:0;transform:translate(var(--fx),var(--fy)) rotate(-2.5deg)}60%{opacity:1}}
@keyframes lesson-punched{0%{transform:none}9%{transform:scale(.955) rotate(-1.4deg)}24%,46%{transform:none;opacity:1}to{opacity:0;transform:translate(var(--fx),var(--fy)) rotate(2deg)}}
@keyframes lesson-goes{to{opacity:0;transform:translate(var(--fx),var(--fy))}}
@keyframes lesson-chad{to{transform:translate(9px,46px) rotate(230deg);opacity:0}}
.lesson-light{position:absolute;pointer-events:none;will-change:opacity;animation:lesson-lit ${BREATH} both,lesson-dawns .3s ease-out backwards}
@keyframes lesson-lit{from{opacity:.45}to{opacity:1}}
@keyframes lesson-dawns{from{opacity:0}}
`;
/** With motion off a ticket stands where it is and only comes and goes, and its light is steady. Regression (filmed, 2026-12-23): by the system's word alone, so the game's own Motion off left the light breathing and the ticket sliding. */
const STILL = `
@keyframes lesson-comes{from{opacity:0}}
@keyframes lesson-punched{46%{opacity:1}to{opacity:0}}
@keyframes lesson-goes{to{opacity:0}}
@keyframes lesson-chad{to{opacity:0}}
@keyframes lesson-lit{from,to{opacity:1}}
`;

/** The ticket's outline: its corners rounded, a bite out of both edges at the perforation, its corner pointing out, and a hole for each step done. */
function outline(t: TicketAt, stub: number, holes: readonly Point[], hole: number): string {
  const { w, h } = t.rect;
  const r = ROUND;
  const nib = (on: Side, a: string, b: string, c: string): string => (t.side === on ? `L${a}L${b}L${c}` : "");
  const n = t.along;
  const bite = (dir: 1 | -1, y: number): string => `L${stub - dir * BITE} ${y}A${BITE} ${BITE} 0 0 0 ${stub + dir * BITE} ${y}`;
  // A point on the perforation would be cut by it: the corner takes the bite's place on that edge.
  const near = (on: Side): boolean => t.side === on && Math.abs(n - stub) < BITE + NIB + 2;
  const top = [{ x: stub, d: near("up") ? "" : bite(1, 0) }, { x: n, d: nib("up", `${n - NIB} 0`, `${n} ${-NIB}`, `${n + NIB} 0`) }].sort((a, b) => a.x - b.x);
  const low = [{ x: stub, d: near("down") ? "" : bite(-1, h) }, { x: n, d: nib("down", `${n + NIB} ${h}`, `${n} ${h + NIB}`, `${n - NIB} ${h}`) }].sort((a, b) => b.x - a.x);
  const edge = `M${r} 0${top.map((p) => p.d).join("")}L${w - r} 0Q${w} 0 ${w} ${r}${nib("right", `${w} ${n - NIB}`, `${w + NIB} ${n}`, `${w} ${n + NIB}`)}L${w} ${h - r}Q${w} ${h} ${w - r} ${h}${low.map((p) => p.d).join("")}L${r} ${h}Q0 ${h} 0 ${h - r}${nib("left", `0 ${n + NIB}`, `${-NIB} ${n}`, `0 ${n - NIB}`)}L0 ${r}Q0 0 ${r} 0Z`;
  return edge + holes.map((p) => `M${p.x - hole} ${p.y}a${hole} ${hole} 0 1 0 ${2 * hole} 0a${hole} ${hole} 0 1 0 ${-2 * hole} 0Z`).join("");
}

/** The lever's words in a line stand in the lever's own letters. */
const worded = (line: string): ReactNode[] => line.split(/(END TURN|HIGHBALL|WIDE OPEN)/).map((part, i) => (i % 2 === 1 ? <b key={i}>{part}</b> : part));

/** How long the ticket jogs at a press lost to it. */
const JOG_MS = 200;

/** `missed`: it says what the last turn was ended without, and has AGAIN. */
type TicketNow = { readonly step: Step; readonly missed: boolean; readonly line: string; readonly done: readonly Step[]; readonly place: TicketAt; readonly phone: boolean; /** How large the player has a px of its words. */ readonly text: number };

function LessonTicket(props: TicketNow & { readonly leaves: "punched" | "goes" | null; readonly knocks?: number; readonly still?: boolean; readonly held: boolean; readonly givesWay: boolean; readonly onSkip: () => void; readonly onAgain: () => void; readonly onGone: () => void }) {
  const { place, phone, leaves } = props;
  const tx = useTextPx();
  // Its words are as large as they were laid out: where the page had no room for larger ones, as they are drawn.
  const d = dressed(phone, place.shape.px === (phone ? DRESS.phone : DRESS.desk).px ? DRAWN_PX : tx);
  const { w, h } = place.rect;
  // The words stand by the thing: the stub on the other side of them.
  const left = place.side === "right";
  const stub = left ? d.stub : w - d.stub;
  const from = left ? d.stub : 0;
  const r = d.spot;
  const row = r * 3.3;
  // The six in two rows over SKIP.
  const spot = (i: number): Point => ({ x: (left ? 0 : stub) + d.stub / 2 + ((i % 3) - 1) * row, y: h / 2 - (phone ? 12 : 15) + (i < 3 ? 0 : row) });
  const punched = STEPS.map((s, i) => (props.done.includes(s) ? spot(i) : null)).filter((p) => p !== null);
  const path = outline(place, stub, punched, r);
  const far = phone ? 18 : 30;
  const [fx, fy] = FROM[place.side];
  const comes = leaves === null ? `lesson-comes ${COMES.ms}ms cubic-bezier(.2,1.25,.4,1) ${COMES.after}ms backwards` : leaves === "punched" ? `lesson-punched ${COMES.goes}ms ease-in both` : `lesson-goes ${COMES.goes / 2}ms ease-in both`;
  const style = { ...at(place.rect), ["--fx" as string]: `${fx * far}px`, ["--fy" as string]: `${fy * far}px`, animation: comes } as CSSProperties;
  const again = props.missed ? d.again : null;
  const own = props.done.includes(props.step) ? spot(STEPS.indexOf(props.step)) : undefined;
  const root = useRef<HTMLDivElement>(null);
  const heard = useRef(props.knocks);
  useEffect(() => {
    if (heard.current === props.knocks) return;
    heard.current = props.knocks;
    root.current?.animate(props.still === true ? [{ opacity: 0.5 }, { opacity: 1 }] : [{ translate: "0 0" }, { translate: `0 ${phone ? 4 : 7}px`, offset: 0.3 }, { translate: "0 0" }], { duration: JOG_MS, easing: "ease-out" });
  }, [props.knocks]);
  return (
    <div ref={root} className="lesson" data-lesson={leaves === null ? (props.missed ? "again" : props.step) : undefined} data-tip-clear={leaves === null && !props.givesWay ? "" : undefined} data-held={props.held || leaves !== null ? "" : undefined} data-gives-way={props.givesWay ? "" : undefined} style={style} onAnimationEnd={(e) => leaves !== null && e.target === e.currentTarget && props.onGone()}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <path className="shade" d={path} transform="translate(2.5 4)" />
        <path className="card-stock" d={path} />
        <path className="torn" d={`M${stub} ${BITE + 4}V${h - BITE - 3}`} />
        {STEPS.map((s, i) => (props.done.includes(s) ? null : <circle key={s} className="spot" data-now={s === props.step ? "" : undefined} cx={spot(i).x} cy={spot(i).y} r={r - 0.7} />))}
        {leaves === "punched" && own !== undefined && <circle className="chad" cx={own.x} cy={own.y} r={r - 0.7} style={{ transformOrigin: `${own.x}px ${own.y}px`, animation: `lesson-chad ${COMES.goes}ms cubic-bezier(.4,0,1,1) 40ms both` }} />}
      </svg>
      <span data-words="line" style={{ position: "absolute", left: from + d.side, top: 0, width: w - d.stub - 2 * d.side - (again === null ? 0 : again.w + again.gap), height: h, display: "grid", alignContent: "center", fontSize: d.px, lineHeight: `${d.line}px`, fontWeight: 600, textWrap: "balance" } as CSSProperties}>
        <span>{worded(props.line)}</span>
      </span>
      {again !== null && (
        <TipButton className="lesson-again" data-control="lesson-again" words={TURN_AGAIN.tip} focusOpens={false} onClick={props.onAgain} style={{ left: from + w - d.stub - d.side - again.w, top: (h - again.h) / 2, width: again.w, height: again.h, fontSize: again.px, padding: phone ? "6px 0" : 0 }}>
          <span>{TURN_AGAIN.word}</span>
        </TipButton>
      )}
      <TipButton className="lesson-skip" data-control="skip-lesson" words={SKIP_LESSON.tip} focusOpens={false} onClick={props.onSkip} style={{ left: left ? 0 : stub, top: 0, width: d.stub, height: h, paddingTop: h / 2 + (phone ? 6 : 8), fontSize: asText(phone ? 12 : 14), lineHeight: 1 }}>
        {SKIP_LESSON.word}
      </TipButton>
    </div>
  );
}

// ---- the light -----------------------------------------------------------------------------------------------------

/** The number on Daisy's plate that says what the turn leaves her (the shell's `AfterHp`). */
const NUMBER = `[data-after-of="${FIG.hero}"]`;
const GLOW = `0 0 0 2.5px ${ink("lemon")},0 0 14px 3px ${ink("lemon")}`;
/** A light of the page's own parts, drawn as a ring about each that breathes: nothing of theirs moves or is drawn again for it. */
const ringed = (of: readonly string[], room: number, round: number): string =>
  `:is(${of.join(",")})::after{content:"";position:absolute;inset:-${room}px;border-radius:${round}px;box-shadow:${GLOW};pointer-events:none;will-change:opacity;animation:lesson-lit ${BREATH} both}`;

/** A lamp's pool on what stands on the ground or the rails: bright at its foot, thin over the rest. */
function Pool(props: { readonly rect: Rect; readonly after: number }) {
  const { x, y, w, h } = props.rect;
  const low = Math.min(h * 0.24, 46);
  return (
    <>
      <span className="lesson-light" style={{ left: x - w * 0.06, top: y - h * 0.06, width: w * 1.12, height: h * 1.12, animationDelay: `${props.after}ms`, background: `radial-gradient(closest-side, color-mix(in srgb, ${ink("lemon")} 42%, transparent), transparent)` }} />
      <span className="lesson-light" style={{ left: x - w * 0.03, top: y + h - low * 0.62, width: w * 1.06, height: low, animationDelay: `${props.after}ms`, borderRadius: "50%", border: `3px solid ${ink("lemon")}`, boxSizing: "border-box", boxShadow: `0 0 12px 2px ${ink("lemon")}` }} />
    </>
  );
}

/** A carriage's deck lit along its edge, one after another from the engine back. */
const Deck = (props: { readonly rect: Rect; readonly after: number }) => {
  const { x, y, w, h } = props.rect;
  return <span className="lesson-light" style={{ left: x + w * 0.02, top: y - 3, width: w * 0.96, height: h * 0.5, animationDelay: `${props.after}ms`, borderRadius: 5, boxShadow: GLOW, background: `color-mix(in srgb, ${ink("lemon")} 26%, transparent)` }} />;
};

function NotchLight(props: { readonly notch: Notch; readonly lever: LeverPlace }) {
  const { hub, k } = props.lever;
  return (
    <svg className="lesson-light" aria-hidden="true" width={1} height={1} style={{ left: hub.x, top: hub.y, overflow: "visible", zIndex: "calc(var(--z-live) + 1)" }}>
      <g transform={`scale(${k})`} style={{ fill: "none", stroke: ink("lemon"), strokeLinejoin: "round" }}>
        <path d={FACES[props.notch]} style={{ strokeWidth: 17, opacity: 0.35 }} />
        <path d={FACES[props.notch]} style={{ strokeWidth: 6.5 }} />
      </g>
    </svg>
  );
}

// ---- the lesson ----------------------------------------------------------------------------------------------------

/** What a step speaks of, as the page has it now. */
export type LessonSees = {
  /** The foes a card of the hand reaches, and the cards that can go where the step says: at one of them, or on an empty carriage. */
  readonly foes: readonly { readonly uid: number; readonly rect: Rect }[];
  readonly cards: readonly number[];
  /** The empty carriages, front to back: the deck of each, and the room over it that a card is dropped in. */
  readonly free: readonly { readonly deck: Rect; readonly room: Rect }[];
  readonly lever: LeverPlace;
  /** Where the number of Daisy's health after the turn stands. */
  readonly after: Rect;
};

const NOTCH: { readonly [S in Step]?: Notch } = { end: "end", highball: "highball", wide: "wide" };

/** The things on the page a step speaks of: its ticket stands beside one of them. An empty carriage's is over all its room on a desk; a phone's sky is too low for that. */
export function thingsOf(step: Step, see: LessonSees, phone: boolean): readonly Rect[] {
  const notch = NOTCH[step];
  if (notch !== undefined) return [notchRect(notch, see.lever)];
  return step === "foe" ? see.foes.map((f) => f.rect) : step === "lay" ? see.free.map((c) => (phone ? c.deck : c.room)) : [see.after];
}

/** Where the step's ticket stands on a page of this size: by the first of the empty carriages, by the foe nearest the middle of them all. */
export function placeOf(step: Step, missed: boolean, line: string, see: LessonSees, taken: Taken, size: Size, phone: boolean, tx: TextPx = DRAWN_PX): TicketAt | null {
  const things = thingsOf(step, see, phone);
  const by = step === "lay" ? things.slice(0, 1) : things;
  const middle = by.reduce((sum, t) => sum + t.x + t.w / 2, 0) / Math.max(1, by.length);
  const at = (t: TextPx): TicketAt | null => ticketAt(shapesOf(line, dressed(phone, t), missed), things, middle, taken, size, phone ? 6 : 14);
  // Where larger words have no clear place it says it as drawn: a lesson is never left unsaid.
  return at(tx) ?? at(DRAWN_PX);
}

type LessonProps = {
  readonly step: Step | null;
  /** The last turn was ended without that step, and AGAIN brings it back. */
  readonly missed: boolean;
  /** The steps with a hole punched (lesson.ts `punched`). */
  readonly done: readonly Step[];
  readonly see: LessonSees;
  readonly taken: Taken;
  readonly size: Size;
  readonly phone: boolean;
  /** Motion is off. */
  readonly still: boolean;
  /** How many presses of END TURN were lost to the offer of a turn (lever.tsx `offered`): at each the ticket jogs, so that none goes unanswered. */
  readonly knocks: number;
  readonly kind: InputKind;
  /** Whether the turn's end activates a carriage: what one of the lines says. */
  readonly rides: boolean;
  /** The places a held card can go: null while none is held. */
  readonly held: readonly Rect[] | null;
  readonly onSkip: () => void;
  readonly onAgain: () => void;
};

/** One ticket from another: that of a step missed is not the step's own. */
const ticketOf = (t: TicketNow | null): string | null => (t === null ? null : t.missed ? `${t.step} again` : t.step);

export function LessonOn(props: LessonProps) {
  const { step, missed, see, phone, held } = props;
  const tx = useTextPx();
  const line = step === null ? "" : missed ? MISSED[step as Miss] : lessonLine(step, props.kind, props.rides);
  const text = tx(1);
  const last = useRef<TicketNow | null>(null);
  const stood = last.current;
  const place = useMemo(() => {
    if (step === null) return null;
    // It stands where it stood while that is still clear: a ticket that moved with every card would be read twice.
    const kept = stood !== null && stood.step === step && stood.missed === missed && stood.line === line && stood.phone === phone && stood.text === text ? stood.place : null;
    const stays = kept !== null && kept.rect.x + kept.rect.w <= props.size.w && kept.rect.y + kept.rect.h <= props.size.h && ![...props.taken.never, ...thingsOf(step, see, phone)].some((r) => meets(r, kept.rect));
    return stays ? kept : placeOf(step, missed, line, see, props.taken, props.size, phone, tx);
  }, [step, missed, line, phone, text, JSON.stringify([props.size, props.taken, step === null ? null : thingsOf(step, see, phone)])]);
  const now: TicketNow | null = step === null || place === null ? null : { step, missed, line, done: props.done, place, phone, text };
  // The one that stood goes as the next comes: kept while it is taken away.
  const [seen, setSeen] = useState<{ readonly ticket: string | null; readonly going: (TicketNow & { readonly how: "punched" | "goes" }) | null }>({ ticket: ticketOf(now), going: null });
  if (seen.ticket !== ticketOf(now)) setSeen({ ticket: ticketOf(now), going: stood === null || ticketOf(stood) === ticketOf(now) ? null : stood.missed || !props.done.includes(stood.step) ? { ...stood, how: "goes" } : { ...stood, done: props.done, how: "punched" } });
  last.current = now;
  const over = now !== null && held !== null && held.some((r) => meets(r, now.place.rect));
  const notch = step === null ? undefined : NOTCH[step];
  return (
    <>
      <style>{props.still ? CSS + STILL : CSS}</style>
      {(step === "foe" || step === "lay") && see.cards.length > 0 && <style>{ringed(see.cards.map((uid) => `[data-hand-card="${uid}"]`), 0, 8)}</style>}
      {step === "after" && <style>{`${NUMBER}{position:relative}${ringed([NUMBER], 4, 7)}`}</style>}
      {held === null && step === "foe" && see.foes.map((f) => <Pool key={f.uid} rect={f.rect} after={0} />)}
      {held === null && step === "lay" && see.free.map((c, i) => <Deck key={i} rect={c.deck} after={i * 170} />)}
      {notch !== undefined && <NotchLight notch={notch} lever={see.lever} />}
      {seen.going !== null && <LessonTicket key={`${ticketOf(seen.going)} going`} {...seen.going} leaves={seen.going.how} held={false} givesWay={false} onSkip={() => undefined} onAgain={() => undefined} onGone={() => setSeen((s) => ({ ...s, going: null }))} />}
      {now !== null && <LessonTicket key={ticketOf(now)} {...now} leaves={null} knocks={props.knocks} still={props.still} held={held !== null} givesWay={over} onSkip={props.onSkip} onAgain={props.onAgain} onGone={() => undefined} />}
    </>
  );
}
