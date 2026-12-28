// The page over the water: what is said in numbers, and what can be taken hold of (the owner, 2026-12-21: "if we have a
// detailed combat overlay, there should be a toggle for it or you have to hover over to see what exactly will happen").
// Always in sight: each creature's power and toughness, Maren's life and the hunter's as they are and as this turn leaves
// them, the food the same way, and what the hunt eats. With MATH on, or for the one thing under the pointer: what each
// creature that lives takes, what each strike lands, what each of hers strikes for and the parts of it, and the order the
// guards are met in. Every number is the engine's (board.ts); each rides on its animal (live.ts).
//
// A fish is put where it is to act, three ways with one result: dragged there; tapped or clicked, and then the place; or
// taken by a key (its number) and the place named by another (fight.tsx `fightKeys`).

import type { CSSProperties, PointerEvent as ReactPointer, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FillAt } from "../../../../packages/shell/src/ui/plate/Fill.tsx";
import { Fill, fillTo } from "../../../../packages/shell/src/ui/plate/Fill.tsx";
import { useDesignBox, useForm } from "../../../../packages/shell/src/app/box.ts";
import { sayTouch } from "../../../../packages/shell/src/audio/touch.ts";
import type { Statuses } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Rect, Send, StatusChip, Touched } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { swallowReleaseClick } from "../../../../packages/shell/src/ui/click.ts";
import { untilTakenAway } from "../../../../packages/shell/src/ui/taken-away.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph, useGlyphTitle } from "../../../../packages/shell/src/ui/Glyph.tsx";
import type { HandSpot } from "../../../../packages/shell/src/ui/hand/lay.ts";
import { NarrowFace } from "../../../../packages/shell/src/ui/hand/NarrowFace.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { IntentChipView } from "../../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { tips, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { foeLine, heroLine, withLine } from "../after.tsx";
import { asInHand, printedFaceOf, wearsCard } from "../cards.tsx";
import { pointing } from "../pointing.ts";
import type { GlyphName, Held, Model, OrderChoice, Shape, TurnView } from "../shape.tsx";
import { CONTROL, DROP, FIG, KEY, SPARED, THING, VALUE, ZONE, orderText } from "../shape.tsx";
import { ORDER, RISE } from "../foes.ts";
import { TERM, besideLanes, handRow, layoutFor, slotsOf, statusChips, termShort } from "../table.tsx";
import { game } from "../../content/index.ts";
import type { BlindView, EatView, HandView, HunterView, PlateNumbers } from "../../mechanics/fall/observe.ts";
import { TURNS_AS, eatSaid } from "../../mechanics/fall/observe.ts";
import { ahead, orderOf, putAt, sameOrder } from "../turn.tsx";
import type { Hush } from "../../mechanics/fall/own.ts";
import { countWhat } from "../../mechanics/fall/own.ts";
import { COLOURS } from "../../mechanics/types.ts";
import { actKeyOn, riseKey } from "./act.ts";
import { fishSaid, foodSaid, hunterSaid, kinSaid, ruleSaid, strikeSaid } from "./said.ts";
import type { Board, Fish, Ghost, Hunter, Kin, Lane, Rider } from "./board.ts";
import { broodsBy } from "./board.ts";
import type { Own } from "./own.ts";
import { plateOf, rowOf } from "./own.ts";
import { ROW, RuleSign, SignRow } from "./sign.tsx";
import type { Sign } from "./signs.ts";
import { beadsOf, grownSign, signOf } from "./signs.ts";
import type { LightAt } from "./light.tsx";
import { Aimed, Bead, BeadPlace, aimSaid, useLights } from "./light.tsx";
import { MOVED, besides, onWater, overFinger } from "./hands.ts";
import type { Dropped } from "./live.ts";
import { live, placed, risesSaid, saysRise } from "./live.ts";
import { cornerRoom } from "../frame.ts";
import type { Measure, Pt } from "./measure.ts";
import { along, letter, ruleLetter, lifeBox, lifeLeft, stagesAt } from "./measure.ts";
import { edgeOf } from "./skin-pale.ts";
import { DOOM, LOSS, PLATE, TAKES, heapAt } from "./skin-paint.ts";
import type { Pin } from "./pins.ts";
import { boxesOf, marksOf, nextTags, restPins, tagOf, tagged } from "./pins.ts";
import { shieldR } from "./shield.ts";
import type { Corner } from "./stings.ts";
import { RULE_BACK, Struck, useCrossing, whyNot } from "./crossed.tsx";
import { LentRow, REACHED, reached } from "./lent.tsx";
import { FIRST_CORNER, markSize, saysOnlyThen, stepAside, stepsOf, stingCorners } from "./stings.ts";
import type { LaneWay, Rest } from "./stand.ts";
import { berth, buttonAt, byHunter, fishSize, folds, ghostsAt, hangAt, hangs, hollowOf, homes, kinSize, landsAt, nextSeen, nextWays, openPlaces, openSpot, restOf, statusesOn, hunterSize, unlit, pastAt } from "./stand.ts";
import { WORKING, WorkingLook, useWorking } from "../working.tsx";

/** What is in the hand now, as the live store has it: a fish and the order it would take, or a card by its key. */
export const useHeld = (): Held | null => useSyncExternalStore(live.subscribe, live.held, () => null);
export const useLooming = (): ReturnType<typeof live.looming> => useSyncExternalStore(live.subscribe, live.looming, live.looming);
export const useMath = (): boolean => useSyncExternalStore(live.subscribe, live.mathOn, live.mathOn);

/** An Act that waits to be told what it names: whom it may, ringed, and the play a press on one of them is. */
type Naming = { readonly name: string; readonly fish: ReadonlySet<number>; readonly foes: ReadonlySet<number>; readonly key: (t: "e" | "f", id: number) => ActionKey };

type Props = {
  readonly m: Model;
  readonly send: Send<Shape>;
  readonly board: Board;
  readonly stage: Rect;
  readonly measure: Measure;
  readonly turn: TurnView | null;
  /** What the card in her hand that is held lights in the water: what each empty place gives by it, and the hunter's own rule that it crosses out. */
  readonly held: Pick<HandView, "rooms" | "hushes"> | null;
  /** Whom the card in the hand means by her biggest follower, then who that would be without it (hand.tsx `meansBiggest`). */
  readonly biggest: readonly number[];
  /** The empty place that card's follower would stand in, from 0, where it is held over one (hand.tsx `CardHeld`). */
  readonly seat: number | null;
};

/** An element that rides on the animals: at its place at rest until the stage moves it. */
function Pinned(props: { readonly name: string; readonly at: Pin | undefined; readonly k: number; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string | undefined>>; /** One of hers, which is a card: the wiki reads here which (cards.tsx `wearsCard`). */ readonly of?: { readonly kind: string; readonly tier: number; readonly high: number }; readonly children?: ReactNode }) {
  if (props.at === undefined) return null;
  const pin = live.pin(props.name), { of } = props;
  // Wider than high, or the wiki took a tall animal for a card whose words are read on the page.
  const wide: CSSProperties = of === undefined ? {} : { display: "flex", justifyContent: "center", minWidth: of.high * 1.4 };
  return (
    <div
      ref={(el) => {
        pin(el);
        if (of !== undefined) wearsCard(el, of.kind, of.tier);
      }}
      {...(of === undefined ? {} : { "data-thing": followerPage(of.kind) })}
      {...props.attrs}
      style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", ...wide, ...props.style, transform: placed(props.at, props.k) }}
    >
      {props.children}
    </div>
  );
}

const PILL: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", fontWeight: 800, lineHeight: 1, fontVariantNumeric: "tabular-nums", boxSizing: "border-box" };

/** The sign on a number a hidden strike may change: a question, with which way it may go where that is known ("−?"). */
const Doubt = (props: { readonly size: number; readonly way?: "−" | "+" }) => (
  <span data-doubt={props.way ?? ""} style={{ display: "inline-flex", alignItems: "center" }}>
    {props.way}
    <Glyph name="hidden" size={Math.round(props.size)} />
  </span>
);

/** A creature's power and toughness, as a Magic card says them. Bright where it is more than printed, in the colour of loss where less. */
function Plate(props: { readonly fig: string; readonly p: { readonly power: number; readonly toughness: number; readonly powerIs: string; readonly toughnessIs: string }; readonly hers: boolean; readonly size: number; readonly fields: { readonly power: string; readonly toughness: string }; readonly doomed: boolean; /** What this turn makes of it, with the key in the hand. */ readonly then?: PlateNumbers | null; readonly thenFields?: { readonly power: string; readonly toughness: string }; /** Only what it comes to: "→ 5/5". */ readonly brief?: boolean; /** stings.ts `stepAside`. */ readonly aside?: number; /** stings.ts `stepsOf`. */ readonly under?: number | undefined; readonly children?: ReactNode }) {
  const { p, size } = props;
  const tone = (is: string): string => (is === "more" ? "var(--game-glow)" : is === "less" ? LOSS : "var(--paper)");
  return (
    <span data-plate-of={props.fig} data-tip-clear="" data-body={`${p.power}/${p.toughness}`} data-dies={props.doomed ? "" : undefined} className="display" style={{ ...PILL, position: "relative", left: props.aside, top: props.under ?? 0, transition: "top calc(.12s * var(--pace, 1)) ease-out", height: Math.round(size * 1.46), padding: `0 ${Math.round(size * 0.46)}px`, gap: 1, borderRadius: size, fontSize: size, background: props.doomed ? DOOM : "var(--ink)", color: "var(--paper)", border: `2px solid ${props.doomed ? LOSS : props.hers ? "var(--line)" : "var(--game-hunt)"}` }}>
      {!(props.brief === true && props.then != null) && (
        <>
          <span data-value-of={props.fields.power} style={{ color: tone(p.powerIs) }}>{p.power}</span>
          <span aria-hidden="true">/</span>
          <span data-value-of={props.fields.toughness} style={{ color: tone(p.toughnessIs) }}>{p.toughness}</span>
        </>
      )}
      {props.then != null && <Then p={props.then} was={p} fields={props.thenFields} />}
      {props.children}
    </span>
  );
}

const stungNow = (e: { readonly statuses: Statuses }): number => (e.statuses as Readonly<Record<string, number | undefined>>)["stung"] ?? 0;

/** What its Sting will take from one of hers, or from a kin; of one that dies first, nothing. */
const fishSting = (f: Fish): number => f.stings?.n ?? (f.dies === null ? f.view.stung : 0);
const kinSting = (x: Kin): number => x.stings?.n ?? (x.dies === null ? stungNow(x.foe) : 0);

type Numbers = Pick<PlateNumbers, "power" | "toughness">;
/** What a creature comes to, beside what it is: "2/3 → 4/5". */
const Then = (props: { readonly p: Numbers; readonly was: Numbers; readonly fields: { readonly power: string; readonly toughness: string } | undefined }) => {
  const { p, was } = props;
  const tone = (n: number, before: number): string => (n < before ? LOSS : n > before ? "var(--game-glow)" : "var(--paper)");
  return (
    <span data-then={`${p.power}/${p.toughness}`} style={{ marginLeft: 4, whiteSpace: "nowrap" }}>
      <span aria-hidden="true" style={{ fontWeight: 600 }}>→ </span>
      <span data-value-of={props.fields?.power} style={{ color: tone(p.power, was.power) }}>{p.power}</span>/<span data-value-of={props.fields?.toughness} style={{ color: tone(p.toughness, was.toughness) }}>{p.toughness}</span>
    </span>
  );
};

/** Food a young one still needs to be grown, as empty dots; what it eats this turn fills them. */
function Young(props: { readonly need: number; readonly ate: number; readonly size: number }) {
  return (
    <span data-young={props.need} aria-hidden="true" style={{ display: "inline-flex", gap: 2, marginLeft: 5 }}>
      {Array.from({ length: props.need }, (_, i) => <span key={i} style={{ width: props.size, height: props.size, borderRadius: "50%", boxSizing: "border-box", border: "1.6px solid var(--game-glow)", background: i < props.ate ? "var(--game-glow)" : "transparent" }} />)}
    </span>
  );
}

/** Whoever is going down a throat this turn: a wide mouth, and what goes in. */
const Goes = (props: { readonly size: number }) => <span data-goes="in" style={{ marginLeft: 4, display: "inline-flex", color: "var(--game-hunt)" }}><Glyph name="swallow" size={Math.round(props.size * 1.05)} /></span>;

/** How much more health her light lasts, and what this turn leaves of that; "out" where it puts it out (the lead, 2026-12-22: "6 to go" belongs on her light, and a strike that puts it out says so before END TURN). */
function LampNumber(props: { readonly own: Own; /** What she has lost of it in the turn that plays, as far as it is told. */ readonly lost: number; readonly playing: boolean; readonly size: number }) {
  const { own, size } = props;
  const n = own.count!.n - props.lost;
  if (n <= 0) return null;
  const out = own.turns && !props.playing;
  return (
    <Tag size={size} tone={out ? "loss" : "plain"} attrs={{ "data-lamp": out ? "out" : "" }}>
      <Glyph name="lamp" size={Math.round(size * 1.1)} />
      <span data-own-count="">{n}</span>
      {out ? <span>→ out</span> : <>{own.then !== null && !props.playing && <span style={{ color: LOSS }}>→ <span data-own-then="">{own.then}</span></span>}<span style={{ fontWeight: 650, opacity: 0.85 }}>to go</span></>}
    </Tag>
  );
}

/** A number on the water: what is lost in the colour of loss, what the hunter loses in its own. */
function Tag(props: { readonly size: number; readonly tone: "loss" | "hunt" | "strike" | "plain"; readonly field?: string; readonly children: ReactNode; readonly attrs?: Readonly<Record<string, string>> | undefined; /** Lit as every place that takes what is held: the card in the hand changes it. */ readonly takes?: boolean }) {
  const look: CSSProperties = props.tone === "loss" ? { background: LOSS, color: "var(--ink)", borderColor: "var(--ink)" } : props.tone === "hunt" ? { background: "var(--game-hunt)", color: "var(--ink)", borderColor: "var(--ink)" } : props.tone === "strike" ? PLATE.strike : { background: "var(--ink)", color: "var(--paper)", borderColor: "var(--line)" };
  return (
    <span {...props.attrs} data-value-of={props.field} className="display" style={{ ...PILL, height: Math.round(props.size * 1.42), minWidth: Math.round(props.size * 1.42), gap: 3, padding: `0 ${Math.round(props.size * 0.4)}px`, borderRadius: props.size, borderWidth: 2, borderStyle: "solid", fontSize: props.size, ...look, ...(props.takes === true ? { borderColor: TAKES, boxShadow: `0 0 0 2px var(--ink), 0 0 12px 4px ${TAKES}` } : {}) }}>
      {props.children}
    </span>
  );
}

/** What is still to come of something, dashed: its sign and how much. */
const toCome = (size: number): CSSProperties => ({ ...PILL, height: Math.round(size * 1.42), gap: 2, padding: `0 ${Math.round(size * 0.36)}px`, borderRadius: size, border: "2px dashed var(--ink)", background: "var(--paper)", color: "var(--ink)", fontSize: size });
/** The food that falls as her next turn starts for health that goes in this one (Chum): the sign of food on the colour of its flakes. */
export function Bait(props: { readonly n: number; readonly size: number; readonly of: string }) {
  if (props.n <= 0) return null;
  return <span data-bait={props.n} data-bait-of={props.of} className="display" style={toCome(props.size)}><Glyph name="fall" size={Math.round(props.size * 0.95)} />+{props.n}</span>;
}
/** What a strike comes for where the turn itself makes that another number than it shows now: one before it reached her (Octopus Squid). */
function Turned(props: { readonly lane: Lane; readonly board: Board }) {
  const { lane, board: b } = props;
  if (b.playing || lane.hidden || !lane.comes || lane.lands === lane.amount) return null;
  return <><span aria-hidden="true">→</span><span data-comes-for={lane.lands}>{lane.lands}</span></>;
}
/** What a strike brings her as it lands: the food (Chum), and the cards she draws (Remora). `at`: beside its number, or over it where what it takes stands there; none where it has no number. */
function Brought(props: { readonly lane: Lane; readonly board: Board; readonly size: number; readonly at: CSSProperties | null }) {
  const { lane, size, board: b } = props;
  if (b.playing || lane.hidden) return null;
  return (
    <span style={{ display: "flex", gap: 3, ...props.at }}>
      {lane.brings > 0 && <span data-brings={lane.brings} data-brings-of={String(lane.ref)} className="display" style={toCome(size)}><Glyph name="draws" size={Math.round(size * 0.95)} />+{lane.brings}</span>}
      <Bait n={b.bait.each * lane.reaches} size={size} of={String(lane.ref)} />
    </span>
  );
}

const ROOMS_CSS = `[data-room]:not([data-held]) { opacity: 0; transition: opacity calc(.14s * var(--pace, 1)); }
[data-region="water"]:has([data-rooms]:hover, [data-rooms]:focus-visible, [data-rooms][data-selected]) [data-room] { opacity: 1; }`;
/**
 * What each empty place gives, written in it: while the card that counts them is held (`held`), in each but the one it takes itself, and while the follower
 * that does is pointed at. So the rule is seen before a word of it is read (the owner, 2026-12-23: "something that a human will infer, without text").
 */
function Rooms(props: { readonly board: Board; readonly u: Measure; readonly k: number; readonly size: number; readonly held: number; readonly seat: number | null }) {
  const { board: b, u } = props;
  const stands = Math.max(0, ...b.fish.map((f) => f.view.rooms));
  const n = props.held > 0 ? props.held : stands;
  if (n === 0 || b.playing || b.hunter === null) return null;
  const free = openPlaces(live.spots, b.fish);
  const own = props.held > 0 ? (props.seat ?? free[0]) : null;
  const open = free.filter((i) => i !== own);
  return (
    <>
      <style>{ROOMS_CSS}</style>
      {open.map((i) => {
        const at = berth(i, u);
        return <span key={i} data-room={i} data-held={props.held > 0 ? "" : undefined} style={{ position: "absolute", left: 0, top: 0, transform: placed({ x: at.x, y: at.y + 6 }, props.k), pointerEvents: "none", zIndex: 2 }}><Tag size={props.size} tone="plain" attrs={ROOM_LOOK}>+{n}/+{n}</Tag></span>;
      })}
    </>
  );
}
const ROOM_LOOK = { "data-room-gives": "" };

/**
 * A life: on hers an arm's curl, what it is, and what this turn leaves of it ("62 → 54"), the piece about to go already loose in the
 * bar. `after` equal to `now` says the one number. What a dark strike will take is not known and says so: "90 −?", or
 * "90 → 88 −?" with what is known before it, never an arrow to the same number (Pelagic's screen, 2026-12-22: "90 → 90"
 * stood there, and the strike took 14).
 */
function Life(props: { readonly fig: string; readonly at: Pt; readonly u: Measure; readonly now: number; readonly after: number; readonly most: number; readonly hers: boolean; readonly doubt: boolean; /** How many statuses stand on it. */ readonly marks: number; /** Health to a notch: an arm of hers, or what its hunt counts it by. */ readonly each?: number | undefined; /** What each of the bodies it is has of it, now and by the plan, where they are several. */ readonly bodies?: readonly { readonly now: number; readonly after: number }[] | undefined; /** The health at which its fight turns, and whether this turn brings it there. */ readonly mark?: { readonly at: number; readonly turns: boolean; readonly fin: boolean } | null; /** The health each half has of one this turn breaks in two. */ readonly splits?: number | null; readonly tip: Record<string, unknown>; readonly children?: ReactNode }) {
  const { u, now, after, most } = props;
  const size = letter(u, 27, 15);
  const box = lifeBox(u, { moves: after !== now, doubt: props.doubt, marks: props.marks + (props.splits == null ? 0 : 1.8) });
  const { w, h } = box;
  const left = lifeLeft(u, props.at.x, box, props.hers);
  const col = props.hers ? "var(--game-hers)" : "var(--game-hunt)";
  const keep = Math.max(0, Math.min(now, after));
  // A blow goes on being seen on the bar for a moment: what it took stands pale, and then runs out (the shell's `Fill`).
  const was = useRef<FillAt | null>(null);
  was.current = fillTo(was.current, now, keep);
  const moves = was.current.runs === "down" ? "none" : "width .25s";
  const pct = (n: number): string => `${(100 * Math.max(0, Math.min(1, n / Math.max(1, most)))).toFixed(1)}%`;
  return (
    <div {...props.tip} data-plate-of={props.fig} data-after-of={props.fig} data-tip-clear="" style={{ position: "absolute", left, top: props.at.y * u.k - h / 2, width: w, minHeight: h, display: "flex", alignItems: "center", gap: Math.round(size * 0.3), padding: `0 ${Math.round(size * 0.42)}px`, boxSizing: "border-box", background: "var(--ink)", color: "var(--paper)", border: `2px solid ${props.hers ? "var(--line)" : "var(--game-hunt)"}`, borderRadius: Math.round(h * 0.32), pointerEvents: "auto" }}>
      <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.24), fontSize: size, fontWeight: 800, lineHeight: 1, fontVariantNumeric: "tabular-nums", flex: "none", whiteSpace: "nowrap" }}>
        {props.hers && <span style={{ color: col, display: "inline-flex" }}><Glyph name="health" size={Math.round(size * 0.82)} /></span>}
        <span data-value-of={valueField.hp(props.fig)}>{now}</span>
        {after !== now && (
          <span data-after="after" style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.2), color: after < now ? LOSS : "var(--paper)" }}>
            <span aria-hidden="true" style={{ fontWeight: 600 }}>→</span>
            <span data-value-of={props.hers ? VALUE.hpAfter : VALUE.foeAfter(Number(props.fig.slice(1)))}>{after}</span>
            {/* What a break leaves it with is there twice. */}
            {props.splits != null && <span data-splits="" style={{ color: "var(--paper)" }}>+ {props.splits}</span>}
          </span>
        )}
        {props.doubt && <span style={{ color: LOSS }}><Doubt size={size * 0.8} way="−" /></span>}
      </span>
      <span aria-hidden="true" style={{ position: "relative", flex: "1 1 20px", minWidth: 20, height: Math.round(h * 0.42) }}>
      <span style={{ position: "absolute", inset: 0, borderRadius: 99, background: PLATE.bar, overflow: "hidden", border: `1.4px solid ${col}` }}>
        <Fill share={Math.max(0, Math.min(1, now / Math.max(1, most)))} ink="var(--paper)" />
        {props.bodies !== undefined ? (
          <span data-bodies={props.bodies.length} style={{ position: "absolute", inset: 0, display: "flex" }}>
            {props.bodies.map((x, i) => (
              <span key={i} style={{ width: pct(x.now), flex: "none", boxSizing: "border-box", position: "relative", background: PLATE.going(col), borderRight: "3px solid var(--ink)", transition: moves }}>
                <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(100 * Math.min(x.now, x.after)) / Math.max(1, x.now)}%`, background: col, transition: moves, boxShadow: PLATE.shine }} />
              </span>
            ))}
          </span>
        ) : (
          <>
            <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: pct(now), background: PLATE.going(col), opacity: 0.9, transition: moves }} />
            <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: pct(keep), background: col, transition: moves, boxShadow: PLATE.shine }} />
          </>
        )}
        {props.splits != null && <span style={{ position: "absolute", left: pct(after), top: 0, bottom: 0, width: pct(props.splits), background: col, borderLeft: "3px solid var(--ink)", boxSizing: "border-box", transition: "width .25s" }} />}
        {/* Health it will have back lies past what it has, in the light that mends. */}
        {after > now && <span data-gains="" style={{ position: "absolute", left: pct(now), top: 0, bottom: 0, width: pct(after - now), background: PLATE.going("var(--game-glow)"), transition: "width .25s" }} />}
        {props.each !== undefined && Array.from({ length: Math.ceil(most / props.each) - 1 }, (_, i) => <span key={i} style={{ position: "absolute", left: pct((i + 1) * props.each!), top: 0, bottom: 0, width: 3, marginLeft: -1.5, background: "var(--ink)" }} />)}
        {/* How much of it the dark will take cannot be seen. */}
        {props.doubt && <span data-dark="" style={{ position: "absolute", left: `calc(${pct(keep)} * 0.45)`, top: 0, bottom: 0, width: `calc(${pct(keep)} * 0.55)`, background: PLATE.dark }} />}
      </span>
      {props.mark != null && <FinMark at={pct(props.mark.at)} turns={props.mark.turns} fin={props.mark.fin} size={h} />}
      </span>
      {props.children}
    </div>
  );
}

/** The bosses whose rule turns the fight at a health of their own. */
const MARKED: ReadonlySet<string> = new Set(["blood", "steals", "blinds", "splits"]);
/** Where on a boss's life its rule turns the fight: a notch in the bar, and on it a fin, as one stands out of the water, or for one that has none a point. */
function FinMark(props: { readonly at: string; readonly turns: boolean; readonly fin: boolean; readonly size: number }) {
  const { size, turns } = props;
  const w = Math.round(size * (turns ? 0.74 : 0.6));
  return (
    <span data-turns-at="" data-turns={turns ? "" : undefined} style={{ position: "absolute", left: props.at, top: 0, bottom: 0 }}>
      <span style={{ position: "absolute", left: -1.5, top: -2, bottom: -2, width: 3, background: turns ? LOSS : "var(--paper)", boxShadow: "0 0 0 1.5px var(--ink)" }} />
      <svg width={w} height={w} viewBox="0 0 24 24" style={{ position: "absolute", left: -w * 0.56, bottom: "calc(100% - 1px)", overflow: "visible" }}>
        {!props.fin && <path d="M3 5H23L13.4 23Z" fill={turns ? LOSS : "var(--paper)"} stroke="var(--ink)" strokeWidth={5} strokeLinejoin="round" paintOrder="stroke" />}
        {props.fin && <path d="M1 23C6 18 9 5 18 1.5C22 .6 22.6 4 21 8C19.6 12 20 18 23 23Z" fill={turns ? LOSS : "#a3917a"} stroke="var(--ink)" strokeWidth={5} strokeLinejoin="round" paintOrder="stroke" />}
        {props.fin && <path d="M11.4 7.6C13 4.8 15.2 2.6 18 1.5C22 .6 22.6 4 21 8L18.4 9.4L16.6 7.4L14 9.8Z" fill="var(--paper)" />}
      </svg>
    </span>
  );
}

/** A creature's statuses, beside its numbers: each its mark and its count, with its own words on a desk (a phone's are the creature's). */
function Held(props: { readonly fig: string; readonly statuses: Readonly<Record<string, number>>; readonly size: number }) {
  return (
    <>
      {statusChips(props.statuses as Statuses).map((c) => (
        <HeldChip key={c.glyph} fig={props.fig} chip={c} size={props.size} />
      ))}
    </>
  );
}

/**
 * What its Sting takes from a creature, on the creature: a drop of it at the corner of its numbers, with the number that
 * will be lost (the plate's own count is of what stands on it now). One that sinks of it wears it in the colour of the dying.
 */
function StungMark(props: { readonly fig: string; readonly n: number; readonly sinks: boolean; readonly hers: boolean; readonly size: number; readonly at: CSSProperties }) {
  if (props.n <= 0) return null;
  const { size } = props;
  const look: CSSProperties = props.sinks ? PLATE.dying : { background: props.hers ? LOSS : "var(--game-hunt)", color: "var(--ink)", borderColor: "var(--ink)" };
  return (
    <span data-status-of={props.fig} data-status="stung" data-sinks={props.sinks ? "" : undefined} className="display" style={{ ...PILL, gap: 1, height: Math.round(size * 1.3), padding: `0 ${Math.round(size * 0.34)}px 0 ${Math.round(size * 0.2)}px`, borderWidth: 2, borderStyle: "solid", borderRadius: `${size}px ${size}px ${size}px ${Math.round(size * 0.2)}px`, fontSize: size, ...look, ...props.at }}>
      <Glyph name="stung" size={Math.round(size * 1.05)} />−{props.n}
    </span>
  );
}
/** Where that hangs on a creature's plate: past a corner of it, its own point to the numbers, so the plate stays as wide as they are (stings.ts `markAt`). */
function corner(c: Corner = FIRST_CORNER, size: number): CSSProperties {
  const point = Math.round(size * 0.2);
  const round = [!c.up && c.right, !c.up && !c.right, c.up && !c.right, c.up && c.right].map((x) => `${x ? point : size}px`).join(" ");
  const past = `calc(100% - ${Math.round(size * c.reach)}px)`;
  return { position: "absolute", zIndex: 1, borderRadius: round, [c.right ? "left" : "right"]: past, [c.up ? "bottom" : "top"]: "calc(100% - 1px)" };
}
function HeldChip(props: { readonly fig: string; readonly chip: StatusChip; readonly size: number }) {
  const { chip: c, size } = props;
  const phone = useForm() === "phone";
  const tip = useTip({ title: useGlyphTitle(c.glyph), line: c.tip });
  return (
    <span {...(phone ? {} : tip)} data-status-of={props.fig} data-status={c.glyph} data-status-count={c.shown} className="display" style={{ display: "inline-flex", alignItems: "center", flex: "none", fontSize: size, fontWeight: 700, lineHeight: 1 }}>
      <Glyph name={c.glyph} size={Math.round(size * 1.15)} />
      {c.shown === "none" ? null : <span>{c.shown === "adds" ? `+${c.n}` : c.n}</span>}
    </span>
  );
}

/** The one of hers in the hand, held or picked up, that may rise: her hand makes room at its end for the card it would be. */
export function useRiser(m: Model, b: Board | null): Fish | null {
  const id = useSyncExternalStore(live.subscribe, () => live.scene?.hand?.id ?? null, () => null) ?? m.local.pick;
  const f = id === null || b === null || !b.planning ? undefined : b.fish.find((x) => x.id === id);
  return f?.rise?.can === true ? f : null;
}

// ---- the hand on a fish ----------------------------------------------------------------------------------------------------

/** A fish as its drag is heard (audio/touch.ts). */
const inHerHand = (id: number): Touched => ({ kind: "control", id: `follower:${id}` });

/** How long a finger rests on a fish before it is reading it and not picking it up, in ms. */
const READS = 420;

export function Water(props: Props) {
  const { m, board: b, stage, turn: t } = props;
  const phone = useForm() === "phone";
  const box = useDesignBox();
  const water = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const { math, goes: mathGoes } = useWorking(useMath(), m.shell.settings);
  const looming = useLooming();
  const pick = b.planning ? m.local.pick : null;
  const may = (fish: number, order: OrderChoice): boolean => (t?.choices[fish] ?? []).some((c) => c.key !== null && sameOrder(c.order, order));

  const put = (fish: number, place: OrderChoice): OrderChoice => (t === null ? place : putAt(t, fish, place));

  // Her hand, as a place of the water's: the band under it takes a fish that may rise, and while one is held an empty place
  // stands at its end, for which the cards make room as they will once it is one of them (CLIENT.md 3.5).
  const riser = useRiser(m, b);
  const inHand = live.scene?.hand?.id ?? pick;
  const shieldUp = live.shieldUp();
  const heldFish = inHand === null || !b.planning ? undefined : b.fish.find((f) => f.id === inHand);
  const layout = box === null ? null : layoutFor(m, box);
  const last = box === null || layout === null || riser === null ? undefined : slotsOf(box, layout, handRow(m).length + 1).at(-1);
  const empty: HandSpot | null = last === undefined ? null : { ...last, x: layout!.hand.x + Math.min(last.x, layout!.hand.w - last.w), y: layout!.hand.y + last.y };
  const u: Measure = empty === null ? props.measure : { ...props.measure, slot: (empty.x + empty.w / 2 - stage.x) / props.measure.k };

  // The scene takes what the page draws, before the browser paints either.
  useLayoutEffect(() => {
    live.show(b, u, (fish, order) => (latest.current.turn?.choices[fish] ?? []).some((c) => c.key !== null && sameOrder(c.order, order)), (fish, place) => (latest.current.turn === null ? place : putAt(latest.current.turn, fish, place)), m.shell.settings.speed === "instant");
  });
  useLayoutEffect(() => () => live.leave(), []);
  // A fish picked up by a tap or a key is in the hand until it is put down.
  useLayoutEffect(() => {
    const hand = live.scene?.hand ?? null;
    if (pick !== null && hand?.id !== pick) live.take(pick, null, { touch: phone, stuck: true });
    else if (pick === null && hand?.stuck === true) live.drop(true);
  }, [pick]);

  /** Gives a fish its order, by the key the engine offers now, or has it Act or rise, which happens at once. One that goes back to where it was is heard so. */
  const give = ({ fish, order, does, refused }: Dropped): void => {
    const { m: now, send } = latest.current;
    const key = KEY.order(fish, order);
    const goesBack = (): void => sayTouch(refused ? "refused" : "back", inHerHand(fish));
    // Put down first, so an UNDO of the order finds an empty hand (the store gives back what the page held before a step).
    if (now.local.pick !== null) send({ kind: "local", msg: { t: "pick", follower: null } });
    if (does === "act") {
      const act = live.act(fish);
      if (act !== null) send(act);
      else goesBack();
      return;
    }
    if (does === "rise") {
      const up = riseKey(live.scene?.fish(fish)?.view ?? null);
      if (up === null) return goesBack();
      risesSaid("done");
      send({ kind: "act", key: up });
      return;
    }
    const { turn } = latest.current;
    const legal = now.legal.some((l) => l.key === key);
    if (!legal || (turn !== null && sameOrder(orderOf(turn.draft, fish), order))) goesBack();
    if (!legal) return;
    // Regression (the player of 2026-12-22): a guard put on one strike went back to the Beckon strike without a word.
    const a = live.scene?.actor(FIG.follower(fish));
    if (a !== undefined && latest.current.turn !== null && ahead(latest.current.turn, { t: "fish", follower: fish, order })?.outcome?.pulled.includes(fish) === true) live.say("Beckon pulls your smallest: it goes there", "water", { x: a.x, y: a.y - 88 });
    send({ kind: "act", key });
  };

  // One whose card was let go on a strike has joined: it guards there.
  useLayoutEffect(() => {
    const { sent } = live;
    const f = sent === null || t === null || !b.planning ? undefined : b.fish.find((x) => x.view.card === sent.card);
    if (f === undefined) return;
    live.sent = null;
    const order: OrderChoice = { kind: "g", guards: sent!.guards };
    if (may(f.id, order)) give({ fish: f.id, order, does: null, refused: false });
  });

  /** Takes hold of one of hers; or, `shield`, of its shield alone, where it strikes or eats and guards besides (shield.ts). */
  const grab = (f: Fish, shield = false) => (e: ReactPointer<HTMLElement>): void => {
    if (e.button !== 0 || !e.isPrimary || !latest.current.board.planning || latest.current.m.shell.replayKind === "other") return;
    const touch = e.pointerType !== "mouse";
    const from = onWater(water.current, e, u);
    const a = shield ? live.shieldAt(f.id) : live.scene?.actor(f.fig);
    if (a == null) return;
    const off = { x: a.x - from.x, y: a.y - from.y };
    const start = { x: e.clientX, y: e.clientY, at: performance.now() };
    let moved = false;
    if (!touch) tips.lifted(e.pointerId);
    if (shield) live.takeShield(f.id, { touch, stuck: false });
    else live.take(f.id, { x: a.x, y: a.y }, { touch, stuck: false });
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // A pointer the browser no longer knows (a script's event): its moves still come to the window.
    }
    const carry = (ev: { readonly clientX: number; readonly clientY: number }): void => {
      const p = onWater(water.current, ev, latest.current.measure);
      // It hangs from the pointer where it was taken, and comes to it; under a finger it rides above, so it can be seen.
      const t0 = Math.min(1, (performance.now() - start.at) / 220);
      live.carry({ x: p.x + off.x * (1 - 0.6 * t0), y: p.y + off.y * (1 - 0.6 * t0) - (touch ? t0 * overFinger(u) : 0) }, p);
    };
    const move = (ev: PointerEvent): void => {
      if (ev.pointerId !== e.pointerId) return;
      if (!moved && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < MOVED) return;
      if (!moved) {
        tips.lifted(e.pointerId);
        sayTouch("lift", inHerHand(f.id));
      }
      moved = true;
      carry(ev);
    };
    const stop = (): void => {
      kept();
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
    };
    const up = (ev: PointerEvent): void => {
      if (ev.pointerId !== e.pointerId) return;
      stop();
      swallowReleaseClick();
      if (!moved) {
        // A tap or a click takes it up, and the next puts it down; a finger that rested on it was reading it.
        live.drop(true);
        if (touch && performance.now() - start.at > READS) return;
        if (shield) return live.takeShield(f.id, { touch, stuck: true });
        latest.current.send({ kind: "local", msg: { t: "pick", follower: latest.current.m.local.pick === f.id ? null : f.id } });
        return;
      }
      carry(ev);
      const let_go = live.drop();
      if (let_go !== null) give(let_go);
    };
    const lost = (): void => {
      stop();
      live.drop(true);
      if (moved) sayTouch("back", inHerHand(f.id));
    };
    const kept = untilTakenAway({ pointerId: e.pointerId, held: () => moved, lost });
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
  };

  /** With a fish picked up: the next press on the water puts it there, or takes up the fish it lands on. */
  const placeIt = (e: ReactPointer<HTMLElement>): void => {
    if ((pick === null && !live.shieldUp()) || e.button !== 0) return;
    e.preventDefault();
    const p = onWater(water.current, e, u);
    live.carry(p);
    if (pick === null) {
      const put = live.drop();
      if (put !== null) give(put);
      return;
    }
    // The seabed and a lane are small and soon full: a press there puts the fish there, whoever stands in it already.
    const small = live.scene?.hand?.order.kind ?? "w";
    const crowdedPlace = small === "e" || small === "g" || (live.scene?.hand?.does ?? null) !== null;
    const other = crowdedPlace ? undefined : latest.current.board.fish.find((f) => {
      const a = live.scene?.actor(f.fig);
      const pad = e.pointerType === "mouse" ? 4 : 14;
      return f.id !== pick && a !== undefined && Math.abs(p.x - a.x) < a.w * 0.45 + pad && Math.abs(p.y - a.y) < a.h * 0.5 + pad;
    });
    if (other !== undefined) {
      live.drop(true);
      latest.current.send({ kind: "local", msg: { t: "pick", follower: other.id } });
      return;
    }
    const d = live.drop();
    if (d !== null) give(d);
  };

  // An Act that must be told what it names: what it may name is ringed, a press on one is it, and a press anywhere else
  // puts the fish back (CLIENT.md 3.6).
  const acting = b.acting === null ? undefined : b.fish.find((f) => f.id === b.acting);
  useLayoutEffect(() => (acting === undefined ? undefined : () => live.hold(null)), [acting?.id]);
  const naming: Naming | null = acting === undefined ? null : { name: acting.name, fish: new Set(acting.act!.aims.followers), foes: new Set(acting.act!.aims.foes), key: (t, id) => actKeyOn(acting.id, { t, id }) };

  const rest: Rest = restOf(b, u, live.spots, live.scene?.hand?.id ?? null);
  const ghosts = ghostsAt(b, live.spots, u);
  const pinsAt = restPins(b, u, rest, ghosts);
  const boxes = boxesOf(b, u, rest);
  const pin = (key: string): Pin | undefined => pinsAt.get(key);
  const k = u.k;
  const size = letter(u, 20, 13);
  const small = markSize(u);
  // One that eats or waits on a phone has no room for both what it is and what it comes to: it would lie over the food's own number, or over the next one's.
  // A kin says there what it is, since that is its strike, unless this turn takes something off it.
  const brief = u.phone;
  const corners = stingCorners(b, u, rest, pinsAt, [...b.fish.filter((f) => fishSting(f) > 0), ...b.kin.filter((x) => kinSting(x) > 0)].map((x) => x.fig));
  const steps = stepsOf(b, u, pinsAt);
  const ways = [...rest.ways.values()];
  const names = new Map(b.fish.map((f) => [f.id, f.name]));
  // The order her strikes land in: the order she sent them.
  const ordered = b.fish.filter((f) => f.strike !== null).sort((a, z) => a.nth - z.nth).map((f) => f.id);
  const foeName = (uid: number): string => b.kin.find((x) => x.uid === uid)?.name ?? b.hunter?.name ?? "the hunter";
  const after = b.outcome?.after ?? null;
  const heldId = live.scene?.hand?.id ?? null;
  // The card in the hand means its biggest: the first of them that is still there once it is let go.
  const meant = props.biggest.find((id) => b.fish.some((f) => f.id === id && f.dies !== "now" && !f.leaves));
  const gives = b.hunter?.fate?.word === "sword" ? b.hunter.fate.gives : null;
  const clasp = b.hunter?.fate?.word === "clasp" ? b.hunter.fate : null;
  const squeeze = b.lanes.find((l) => l.flags.includes("squeeze") && l.comes);
  const picked = pick === null ? undefined : b.fish.find((f) => f.id === pick);
  const held = live.held();
  const overAct = live.scene?.hand?.does === "act";
  // What a strike takes of Maren is said with the working shown, and in its frenzy, or as she gives an order, where it takes any; and always of one
  // that goes on past its guard (a newcomer, 2026-12-24: "I guarded, felt safe, and still lost 2 health and the bonus for not being touched").
  const works = (lane: Lane): boolean => math || ((held !== null || overAct || b.hunter?.view?.stage === 3 || lane.guards.length > 0) && lane.reaches > 0);
  const overHand = live.scene?.hand?.does === "rise";
  const ring = pin("squeeze");
  const lights = useLights({ water, turn: t, planning: b.planning && m.shell.replayKind !== "other", u, ways, rings: squeeze === undefined || ring === undefined ? [] : [{ ref: squeeze.ref, x: ring.x, y: ring.y }], send: props.send });
  const edge = edgeOf(b, u);
  const lands = landsAt(b, u);
  const onButton = around(buttonAt(u, "act"));
  // Where the pointer that carries a fish to a place goes: on a phone the fish rides above the finger.
  const goesTo = (r: Rect): number => (phone ? Math.min(u.H - 20 - r.h / 2, r.y + overFinger(u)) : r.y);
  /** The middle of a strike's place, for whoever drives the page: beside a fish that stands there now, or the drag that takes that fish up is too short to be one. */
  const besideFish = (r: Rect): Rect => {
    const mid = { x: r.x + r.w / 2, y: goesTo(r) + r.h / 2 };
    return b.fish.some((f) => { const a = rest.figures.get(f.fig); return a !== undefined && Math.hypot(a.x - mid.x, a.y - mid.y) * k < 3 * MOVED; }) ? { ...r, x: r.x + (4 * MOVED) / k } : r;
  };

  return (
    <>
    <div
      ref={water}
      data-region="water"
      data-verdict={b.verdict ?? undefined}
      data-looms={looming ?? undefined}
      onPointerMove={(e) => {
        if ((pick !== null || shieldUp) && e.pointerType === "mouse") live.carry(onWater(water.current, e, u));
      }}
      style={{ ...at(stage), overflow: "hidden", pointerEvents: "none", touchAction: "none" }}
    >
      {looming !== null && <style>{LOOMS}</style>}
      <style>{RULE_BACK}</style>
      {/* Where a held fish may be let go, each as its own box, and how far `below` the place itself: read by a drag's test, and by a screen reader through its button. */}
      {b.fish.length > 0 && placesOf(b, u, ways, rest).map((q) => <div key={q.drop} data-drop={q.drop} data-below={(goesTo(q.rect) - q.rect.y) * k} aria-hidden="true" style={{ ...at(scaled({ ...(q.order.kind === "g" ? besideFish(q.rect) : q.rect), y: goesTo(q.rect) }, k)), pointerEvents: "none" }} />)}
      {b.fish.some((f) => f.act !== null) && <div data-drop={DROP.act} aria-hidden="true" style={{ ...at(scaled({ ...onButton, y: goesTo(onButton) }, k)), pointerEvents: "none" }} />}

      {/* No card of words stands over Maren, or over what is about to land on her (Tip.tsx `placeTip`). */}
      <div data-tip-clear="" aria-hidden="true" style={{ ...at(scaled({ x: u.maren.x - 130, y: u.maren.y - 120, w: u.marenBar.x - u.maren.x + 480, h: 230 }, k)), pointerEvents: "none" }} />

      {ways.map((w) => <Spared key={String(w.lane.ref)} way={w} k={k} />)}

      {/* The foes: what a card is dropped or pressed on, and what is read of them. */}
      {b.hunter !== null && <HunterAnchor {...props} naming={naming} box={boxes.get(b.hunter.fig)} pin={pin(`fig:${b.hunter.fig}`)} />}
      {b.kin.map((x) => (
        <KinAnchor key={x.uid} {...props} naming={naming} box={boxes.get(x.fig)} kin={x} pin={pin(`fig:${x.fig}`)} name={(id) => names.get(id) ?? `a ${b.ghosts.find((g) => g.id === id)?.name ?? "follower"} that joins first`} />
      ))}

      {/* Her fish. */}
      {b.fish.map((f, i) => (
        <FishAnchor key={f.id} f={f} reached={reached(f) || f.id === meant} box={boxes.get(f.fig)} pin={pin(`fig:${f.fig}`)} k={k} planning={b.planning} line={fishSaid(f, b, (id) => names.get(id) ?? "a follower", { guard: b.lanes.some((l) => may(f.id, { kind: "g", guards: l.ref })) })} n={i + 1} picked={pick === f.id} naming={naming} send={props.send} onDown={grab(f)} onPick={() => props.send({ kind: "local", msg: { t: "pick", follower: pick === f.id ? null : f.id } })} />
      ))}

      {/* The shield of one that strikes or eats and still guards, to be put before a strike, or taken away from one. */}
      {b.planning && b.fish.map((f) => (f.view.both || f.order.kind !== "g" && f.order.guards !== undefined) && <ShieldAnchor key={f.id} f={f} pin={pin(`shield:${f.id}`)} k={k} r={shieldR(u)} onDown={grab(f, true)} />)}

      <Rooms board={b} u={u} k={k} size={small} held={props.held?.rooms ?? 0} seat={props.seat} />

      {/* Those that ride on them, each right over its host: what it brings is read here, and a hand on it is a hand on its host. */}
      {b.fish.flatMap((f) => f.riders.map((g) => (
        <RiderAnchor key={g.id} g={g} host={f} box={boxes.get(g.fig)} pin={pin(`fig:${g.fig}`)} k={k} naming={naming} send={props.send} grabs={b.planning} onDown={grab(f)} />
      )))}

      {/* While an Act waits, a press on nothing it may name puts its fish back. */}
      {acting !== undefined && <div data-region="acting" onPointerDown={() => props.send({ kind: "local", msg: { t: "act", follower: null } })} style={{ position: "absolute", inset: 0, pointerEvents: "auto", zIndex: 1 }} />}

      {/* The next press puts the fish picked up where it lands. */}
      {(pick !== null || shieldUp) && <div data-region="places" onPointerDown={placeIt} style={{ position: "absolute", inset: 0, pointerEvents: "auto", cursor: "grabbing", zIndex: 6 }} />}
      {picked !== undefined &&
        placesOf(b, u, ways, rest)
          .filter((q) => may(picked.id, q.order) && !sameOrder(q.order, t?.draft.orders.find((o) => o.follower === picked.id) ?? { kind: "w" }))
          .map((q) => <PlaceButton key={q.drop} fish={picked} order={q.order} sends={put(picked.id, q.order)} rect={scaled(q.rect, k)} onPlaced={() => props.send({ kind: "local", msg: { t: "pick", follower: null } })} foe={q.order.kind === "g" ? foeName(b.lanes.find((l) => l.ref === q.order.guards)?.foe ?? 0) : q.order.at !== undefined ? foeName(q.order.at) : null} />)}

      {/* What each strike is, at the foe that throws it; what it lands on her, at its end. */}
      {ways.map((w) => (
        <LaneNumbers key={String(w.lane.ref)} way={w} u={u} k={k} size={size} small={small} math={works(w.lane)} light={lights.at(w.lane.ref)} board={b} name={(id) => names.get(id) ?? "A follower"} />
      ))}

      <NextNumbers board={b} u={u} k={k} size={size} />

      {/* That its tail will stun whoever struck, over the end of it. */}
      {b.hunter?.tail?.by === "tail" && <Pinned name="tip" at={pin("tip")} k={k} style={{ zIndex: 3 }}><TailMark h={b.hunter} size={size} /></Pinned>}

      {/* How much its belly holds, of how much it can, on it. */}
      {b.hunter?.own?.count?.what === "toughness" && <Pinned name="belly" at={pin("belly")} k={k} style={{ zIndex: 3 }}><Tag size={size} tone="hunt"><span>{b.hunter.own.count.n}</span>{b.hunter.own.then !== null && <span>→ {b.hunter.own.then}</span>}<span style={{ fontWeight: 650, opacity: 0.8 }}>/ {b.hunter.own.count.of}</span></Tag></Pinned>}

      {/* How much more health puts her light out, by the light; and whom he will eat, and how much harder that has him strike. */}
      {b.hunter?.own?.count?.what === "health to go" && <Pinned name="lamp" at={pin("lamp")} k={k} style={{ zIndex: 3 }}><span style={{ display: "inline-flex", transform: "translateX(-50%)" }}><LampNumber own={b.hunter.own} lost={Math.max(0, b.hunter.foe.hp - b.hunter.hp)} playing={b.playing} size={size} /></span></Pinned>}
      {!b.playing && b.hunter?.fate?.word === "smallest" && b.hunter.fate.meals.map((x) => (
        <Pinned key={x.who} name={`meal:${x.who}`} at={pin(`meal:${x.who}`)} k={k} style={{ zIndex: 4 }}>
          <Tag size={small} tone="strike" attrs={{ "data-meal-of": x.who }}><Glyph name="strike" size={Math.round(small * 0.9)} />+{x.n}</Tag>
        </Pinned>
      ))}

      {!b.playing && b.hunter?.fate?.word === "whale" && b.hunter.eats !== null && b.hunter.eats.gives > 0 && (
        <Pinned name="whale" at={pin("whale")} k={k} style={{ zIndex: 4 }}><Tag size={small} tone="strike" attrs={{ "data-whale-gives": String(b.hunter.eats.gives) }}><Glyph name="strike" size={Math.round(small * 0.9)} />+{b.hunter.eats.gives}</Tag></Pinned>
      )}

      {/* What the arms round Maren put on each strike, by the sleeve of hers that strikes; and the squeeze, on the ring it is made with: it comes down no lane. */}
      {clasp !== null && clasp.harder > 0 && !b.playing && b.fish.filter((f) => f.strike !== null && f.order.kind === "s").map((f) => (
        <Pinned key={f.id} name={`sleeve:${f.fig}`} at={pin(`sleeve:${f.fig}`)} k={k} style={{ zIndex: 3 }}><Sleeve n={clasp.harder} size={Math.round(small * 0.92)} of={f.fig} /></Pinned>
      ))}
      {squeeze !== undefined && <Pinned name="squeeze" at={pin("squeeze")} k={k} style={{ zIndex: 4 }}><Squeeze lane={squeeze} light={lights.at(squeeze.ref)} size={Math.round(size * 1.16)} math={works(squeeze) && !b.playing ? small : null} board={b} /></Pinned>}

      {/* The food: what lies there, and what this turn leaves. */}
      <Heap board={b} m={u} size={size} math={math} />

      {/* Every creature's numbers; and of a hunter that is several bodies, its own. */}
      {b.hunter?.body != null && b.hunter.body.plate.toughness > 0 && !fallen(b) && (
        <Pinned name={`plate:${b.hunter.fig}`} at={pin(`plate:${b.hunter.fig}`)} k={k} style={{ zIndex: 3 }}>
          <Plate fig={`${b.hunter.fig}-own`} p={b.hunter.body.plate} then={b.hunter.body.then} hers={false} size={size} doomed={b.hunter.dies || b.hunter.body.then?.toughness === 0} fields={{ power: VALUE.ownPower, toughness: VALUE.ownHealth }} />
        </Pinned>
      )}
      {b.kin.map((x) => (
        <Pinned key={x.uid} name={`plate:${x.fig}`} at={pin(`plate:${x.fig}`)} k={k} style={{ zIndex: 3 }}>
          <Plate fig={x.fig} p={x.plate} then={brief && x.then !== null && x.then.toughness >= x.plate.toughness ? null : x.then} aside={stepAside(u, pin(`plate:${x.fig}`), x)} hers={false} size={size} doomed={x.dies !== null || x.eaten !== null || x.stings?.sinks === true} fields={{ power: VALUE.kinPower(x.uid), toughness: valueField.hp(x.fig) }}>
            {x.eaten !== null && !b.playing && <Goes size={size} />}
            {x.does === "brood" && !b.playing && x.dies === null && <span data-broods="" style={{ marginLeft: 5, display: "inline-flex", alignItems: "center", gap: 1, color: "var(--game-hunt)" }}><Glyph name="strike" size={Math.round(size * 0.85)} />+{broodsBy(b)}</span>}
            {x.eats !== null && x.dies === null && <WillEat eats={x.eats} was={x.plate} size={size} short={phone} />}
            {math && !b.playing && x.dies === null && x.takes > 0 && <Note side="right"><Tag size={small} tone="hunt" field={VALUE.foeLoses(x.uid)} attrs={WORKING}>−{x.takes}</Tag></Note>}
            <Held fig={x.fig} statuses={{ ...x.foe.statuses, grown: 0, stung: 0 }} size={Math.round(size * 0.8)} />
            <StungMark fig={x.fig} n={kinSting(x)} sinks={x.stings?.sinks === true} hers={false} size={small} at={corner(corners.get(x.fig), small)} />
          </Plate>
        </Pinned>
      ))}
      {b.fish.map((f) => (
        <Pinned key={f.id} name={`plate:${f.fig}`} at={pin(`plate:${f.fig}`)} k={k} style={{ zIndex: 3 }}>
          <Plate fig={f.fig} p={f.plate} then={f.then} aside={steps.get(f.id)?.aside ?? 0} under={steps.get(f.id)?.under ?? 0} hers size={size} doomed={(f.dies !== null && f.goes === null) || f.eaten !== null || f.stings?.sinks === true} fields={{ power: VALUE.power(f.id), toughness: VALUE.toughness(f.id) }} thenFields={{ power: VALUE.powerThen(f.id), toughness: VALUE.toughnessThen(f.id) }} brief={saysOnlyThen(u, f)}>
            {(f.goes === "in" || f.eaten !== null) && !b.playing && <Goes size={size} />}
            {/* The sword it will have, if it lives through it. */}
            {gives?.who === f.fig && !b.playing && <span data-gets={gives.n} style={{ marginLeft: 5, display: "inline-flex", alignItems: "center", gap: 2, color: "var(--game-glow)" }}><Glyph name="sword" size={Math.round(size * 0.95)} />+{gives.n}</span>}
            {f.adds > 0 && !b.playing && f.dies !== "now" && <span data-adds={f.adds} style={{ marginLeft: 5, display: "inline-flex", alignItems: "center", gap: 1, color: "var(--game-glow)" }}><Glyph name="strike" size={Math.round(size * 0.85)} />+{f.adds}</span>}
            {!b.playing && f.view.both && f.dies !== "now" && <Both f={f} size={Math.round(size * 0.8)} />}
            {!b.playing && (math || heldId === f.id) && <FishNote f={f} board={b} size={small} />}
            {f.view.young !== null && <Young need={f.view.young} ate={f.ate} size={Math.round(size * 0.46)} />}
            {f.times > 1 && f.order.kind === "s" && f.dies !== "now" && <Again f={f} size={size} />}
            <StungMark fig={f.fig} n={fishSting(f)} sinks={f.stings?.sinks === true} hers size={small} at={corner(corners.get(f.fig), small)} />
            {f.doubt && <span style={{ marginLeft: 3, display: "inline-flex" }}><Doubt size={size * 0.8} /></span>}
            {!b.playing && f.dies !== "now" && <LentRow lent={f.lent} size={small} phone={phone} />}
          </Plate>
        </Pinned>
      ))}

      {/* Who of hers would stand on the hunt's side, there: what it would be. */}
      {!b.playing && b.fish.map((f) => f.stands !== null && lands.has(f.id) && <Crossed key={f.id} f={f} at={lands.get(f.id)!} k={k} size={size} name={b.hunter?.name ?? "The hunter"} />)}

      {!b.playing && b.floor.signs.map((i, n) => <Hung key={i} at={berth(i, u)} size={hollowOf(u) * 2 * k} k={k} old={n < b.floor.old} read={heldId === null && b.acting === null} />)}

      {/* Who would come with what is in the hand: its numbers, where it would stand. */}
      {b.ghosts.map((x, i) => {
        const p = ghosts.get(x.id);
        return p === undefined ? null : <GhostAnchor key={`${x.art}:${b.ghosts.slice(0, i).filter((o) => o.art === x.art).length}`} x={x} at={p} k={k} size={size} read={x.late && heldId === null && b.planning} />;
      })}

      {/* The kin still to come, each turn's under its number. */}
      {!fallen(b) && edge.turns.map((q) => <Comes key={q.turn} at={q} of={edge.kin.filter((x) => x.turn === q.turn)} left={q.turn - b.turn} till={b.hunter?.own?.later == null ? undefined : TURNS_AS[b.hunter.own.word]} k={k} size={small} />)}

      {/* What the second green button does, while the fish is by it: its picture is one for every Act. */}
      {(acting ?? (overAct ? heldFish : undefined))?.act?.does != null && (
        <span data-region="act-does" style={{ position: "absolute", left: 0, top: 0, transform: placed({ x: buttonAt(u, "act").x + buttonAt(u, "act").r + 12, y: buttonAt(u, "act").y }, k).replace("translate(-50%, -50%)", "translate(0, -50%)"), pointerEvents: "none", zIndex: 5 }}>
          <Tag size={small} tone="plain"><Glyph name="act" size={Math.round(small * 1.1)} /><span>{(acting ?? heldFish)!.act!.does}</span></Tag>
        </span>
      )}

      {/* The working: MATH on, or the one fish in the hand. */}
      <WorkingLook goes={mathGoes} settings={m.shell.settings} />
      {!b.playing && b.fish.map((f) => (math || heldId === f.id || f.cut !== null) && <FishMath key={f.id} f={f} nth={math && ordered.length > 1 ? ordered.indexOf(f.id) + 1 : 0} at={pin} k={k} size={small} />)}
      {/* What the card in the hand would have hers strike at once: how hard, before whoever it hits, and by the one who strikes what it takes back. */}
      {b.swift.map((x, i) => <Pinned key={i} name={`swift:${i}`} at={pin(`swift:${i}`)} k={k} style={{ zIndex: 5 }}><Tag size={size} tone="hunt" attrs={{ "data-swift": `${x.who}>${x.foe}` }}><Glyph name="strike" size={Math.round(size * 0.9)} /><span>{x.n}</span></Tag></Pinned>)}
      {b.swift.map((x, i) => x.back > 0 && <Pinned key={i} name={`back:${i}`} at={pin(`back:${i}`)} k={k} style={{ zIndex: 5 }}><Tag size={size} tone="loss" attrs={{ "data-swift-back": `${x.who}<${x.foe}` }}>−{x.back}</Tag></Pinned>)}
      {lights.held}
      <MarenLife m={m} board={b} u={u} />
      {b.hunter !== null && <HunterLife board={b} u={u} hushes={props.held?.hushes ?? null} telling={m.shell.replayKind !== null} />}
    </div>

    {/* The hand as a place: lit while one that may rise is held, with an empty place at its end that says what its card then costs. */}
    {layout !== null && b.planning && b.fish.some((f) => f.rise?.can === true) && drags.get() === null && <div data-drop={DROP.rise} aria-hidden="true" style={{ ...at(inset(layout.hand, 8)), pointerEvents: "none" }} />}
    {layout !== null && riser !== null && <div data-region="rises" data-on={overHand ? "" : undefined} aria-hidden="true" style={{ position: "absolute", left: layout.hand.x - 6, top: stage.y + stage.h, width: layout.hand.w + 12, bottom: 0, pointerEvents: "none", borderRadius: 14, boxShadow: `inset 0 0 0 ${overHand ? 5 : 3}px var(--game-glow), inset 0 0 70px var(--game-lit)` }} />}
    {!b.playing && empty !== null && riser !== null && <RiseSlot rect={empty} fish={riser} turn={overHand ? t : null} phone={phone} />}
    {!b.playing && b.planning && heldId === null && t !== null && <RiseHint board={b} at={hangAt(u)} k={k} stage={stage} size={small} math={phone ? (layout?.math ?? null) : null} />}
    {layout !== null && picked?.rise?.can === true && (
      <>
        <div data-region="rise-here" onPointerMove={(e) => e.pointerType === "mouse" && live.carry(onWater(water.current, e, u))} onPointerDown={placeIt} style={{ position: "absolute", left: layout.hand.x - 6, top: stage.y + stage.h, width: layout.hand.w + 12, bottom: 0, pointerEvents: "auto", cursor: "grabbing", zIndex: 12 }} />
        <RiseButton fish={picked} rect={empty ?? layout.hand} onPlaced={() => (risesSaid("done"), props.send({ kind: "local", msg: { t: "pick", follower: null } }))} />
      </>
    )}
    </>
  );
}

/**
 * The empty place at the hand's end that waits for one that may rise. With the fish over it (`turn`), its card lies there
 * as the engine has it once it has risen: its new cost, and the body it would join with.
 */
function RiseSlot(props: { readonly rect: HandSpot; readonly fish: Fish; readonly turn: TurnView | null; readonly phone: boolean }) {
  const { rect, fish: f, phone } = props;
  const key = riseKey(f.view);
  const card = props.turn === null || key === null ? undefined : ahead(props.turn, { t: "key", key })?.now?.fall.hand.find((h) => h.card === f.view.card);
  const face = card === undefined ? null : printedFaceOf(f.view.kind, f.view.tier);
  return (
    <div data-region="rise-slot" aria-hidden="true" style={{ ...at(rect), zIndex: 1, pointerEvents: "none", ...(face === null ? { boxSizing: "border-box", borderRadius: phone ? 8 : 12, border: "2px dashed var(--line)", background: PLATE.slot, color: "var(--paper)", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.6 } : { borderRadius: 10, outline: "3px dashed var(--game-glow)", outlineOffset: 2, opacity: 0.94 }) }}>
      {face === null ? <Glyph name="rise" size={phone ? 24 : 46} /> : rect.narrow && !phone ? <NarrowFace face={asInHand(face, card!)} w={rect.w} h={rect.h} inSight={rect.inSight} playable /> : <Card face={asInHand(face, card!)} w={rect.w} h={rect.h} kindWord={false} tips={false} brief={phone} />}
    </div>
  );
}

/** How long the word of it stays at the least, in ms: from then on the next press of anything is taken for its having been read. */
const RISE_READ = 1200;
/**
 * How a follower rises, said where it goes on the first turn one of hers can (the lead, 2026-12-22): once in a browser, and
 * gone at the first press after it is read. On a phone it stands at the top of the water, over nobody: at its foot it lay on
 * the food for a whole turn (2026-12-23). Once one of hers strikes there it goes down to the right, past the food (a player,
 * 2026-12-28: it covered the upper row of them and who held them).
 */
function RiseHint(props: { readonly board: Board; readonly at: Pt; readonly k: number; readonly stage: Rect; readonly size: number; readonly math: Rect | null }) {
  const { board: b, k, stage, math } = props;
  const [read, setRead] = useState<string | null>(null);
  const f = b.fish.find((x) => x.rise?.can === true);
  const turn = `${b.key}:${b.turn}`;
  const says = f !== undefined && saysRise(turn);
  useEffect(() => {
    if (!says) return;
    risesSaid(turn);
    const since = performance.now();
    // Regression (the lead, 2026-12-24): it went in the middle of the press, and the card pressed was not taken up. It goes after it.
    const press = (): void => void (performance.now() - since > RISE_READ && setTimeout(() => setRead(turn)));
    window.addEventListener("pointerdown", press, true);
    return () => window.removeEventListener("pointerdown", press, true);
  }, [says, turn]);
  if (!says || read === turn) return null;
  const stands: CSSProperties = math === null ? { left: stage.x + props.at.x * k, top: stage.y + stage.h - 8, transform: "translate(-50%, -100%)" } : b.fish.some((x) => x.order.kind === "s") ? { left: stage.x + stage.w - 8, top: stage.y + stage.h - 8, transform: "translate(-100%, -100%)" } : { left: math.x - 8, top: stage.y + 3, transform: "translateX(-100%)" };
  return (
    <div role="status" data-region="rise-hint" style={{ position: "absolute", ...stands, zIndex: 8, pointerEvents: "none", display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", padding: "6px 12px", borderRadius: 10, background: "var(--paper)", color: "var(--on-paper)", border: "2px solid var(--ink)", boxShadow: "0 3px 0 var(--ink)", fontSize: props.size, fontWeight: 700, lineHeight: 1.1 }}>
      <Glyph name="rise" size={Math.round(props.size * 1.5)} />
      <span>Drag {f.name} down into your hand: it rises, 1 cheaper.</span>
    </div>
  );
}

/** What a foe that shows Eat gets of the food, and what it then is: "2 → 4/5"; 0 where nothing is left for it by then. */
function WillEat(props: { readonly eats: EatView; readonly was: Numbers; readonly size: number; /** On a phone what it grows to says that it eats: three of them side by side have no room for both. */ readonly short: boolean }) {
  const { eats: e } = props;
  const small = Math.round(props.size * 0.86);
  return (
    <span data-after="eats" style={{ display: "inline-flex", alignItems: "center", gap: 2, marginLeft: 4, color: e.n === 0 ? "var(--paper)" : "var(--game-glow)", opacity: e.n === 0 ? 0.8 : 1, fontSize: small }}>
      {!(props.short && e.n > 0 && e.body !== null) && (
        <>
          <Glyph name="eat" size={small} />
          <span data-value-of={VALUE.foeEats(e.foe)}>{e.n}</span>
        </>
      )}
      {e.n > 0 && e.body !== null && <Then p={e.body} was={props.was} fields={undefined} />}
    </span>
  );
}
/** The same in words, for whoever points at it. The game's inner number for a kin is never shown (the lead, 2026-12-22). */
const eatLine = (e: EatView | null, hunter: number | null): string => (e === null ? "" : ` ${eatSaid(e, hunter).replace(`${e.name} ${e.foe}`, e.name)}`);

/** In how many turns a group of kin comes, over the first of them. Not the number of the turn, which nothing on the page counts (a player, 2026-12-28, of the birds over the Gannets: "nothing says what the numbers are"). */
function Comes(props: { /** In how many turns; 0: the card she holds brings them. */ readonly left: number; readonly at: Pt & { readonly turn: number; readonly kin: readonly { readonly name: string }[] }; /** Where they wait: a finger on one of them is told the same as one on their number. */ readonly of: readonly (Pt & { readonly h: number })[]; /** What stops them for good. */ readonly till: string | undefined; readonly k: number; readonly size: number }) {
  const { at: q, left, k } = props;
  const now = left <= 0;
  const names = q.kin.map((x) => x.name).join(", ");
  const tip = useTip(now ? { title: "Now", line: `This card brings: ${names}.` } : { title: left === 1 ? "Next turn" : `In ${left} turns`, line: `Still to come: ${names}.${props.till === undefined ? "" : ` None come once ${props.till}.`}` });
  const at = now ? { x: q.x - (props.size * 0.7) / k, y: q.y } : q;
  return (
    <span {...tip} data-comes-on={q.turn} data-kin={q.kin.length} style={{ transition: "transform .6s", position: "absolute", left: 0, top: 0, transform: placed(at, k), pointerEvents: "auto", zIndex: 2 }}>
      {props.of.map((x, i) => <span key={i} aria-hidden="true" style={{ position: "absolute", left: "50%", top: "50%", width: Math.max(x.h, 44) * k, height: Math.max(x.h, 44) * k, translate: `calc(-50% + ${(x.x - at.x) * k}px) calc(-50% + ${(x.y - at.y) * k}px)` }} />)}
      <Tag size={props.size} tone="plain">{now ? "Now" : left}</Tag>
    </span>
  );
}

const inset = (r: Rect, by: number): Rect => ({ x: r.x + by, y: r.y + by, w: r.w - 2 * by, h: r.h - 2 * by });
const around = (q: Pt & { readonly r: number }): Rect => ({ x: q.x - q.r, y: q.y - q.r, w: 2 * q.r, h: 2 * q.r });
const scaled = (r: Rect, k: number): Rect => ({ x: r.x * k, y: r.y * k, w: r.w * k, h: r.h * k });

/** Every place a fish can be put now, in units: the attack zone, behind Maren, the seabed, a spot in each lane. */
function placesOf(b: Board, m: Measure, ways: readonly LaneWay[], rest: Rest): { readonly drop: string; readonly order: OrderChoice; readonly rect: Rect }[] {
  const box = (cx: number, cy: number, w: number, h: number): Rect => ({ x: cx - w / 2, y: cy - h / 2, w, h });
  const out: { drop: string; order: OrderChoice; rect: Rect }[] = [];
  const add = (order: OrderChoice, rect: Rect): void => void out.push({ drop: DROP.place(order), order, rect });
  add({ kind: "s" }, { x: m.zone.l, y: m.zone.t, w: m.zone.r - m.zone.l, h: m.zone.b - m.zone.t });
  for (const x of b.kin) {
    const q = x.part ? rest.figures.get(x.fig) : undefined;
    if (q !== undefined) add({ kind: "s", at: x.uid }, box(q.x, q.y, q.w, q.h));
  }
  add({ kind: "w" }, box(m.wait.x - 10, m.wait.y, m.wait.rx * 1.5, m.wait.ry * 1.7));
  add({ kind: "e" }, box(m.food.x - 116, m.food.y - 14, 200, 92));
  for (const w of ways) {
    const q = openSpot(b.fish.filter((f) => rest.figures.has(f.fig)), w, m);
    add({ kind: "g", guards: w.lane.ref }, box(q.x, q.y, 130, w.rows > 4 ? 40 : 64));
  }
  return out;
}

/** A place named, for the keys and for one who hears the page: Enter puts the fish there; coming to it shows what would happen. */
function PlaceButton(props: { readonly fish: Fish; readonly order: OrderChoice; readonly sends: OrderChoice; readonly rect: Rect; readonly foe: string | null; readonly onPlaced: () => void }) {
  const { order } = props;
  const o = ORDER[order.kind];
  const tip = useTip({ title: props.foe === null ? o.word : `${o.word} ${props.foe}`, line: o.line() }, { page: THING.term(o.term) });
  return (
    <span onFocus={() => live.over(order)} style={{ display: "contents" }}>
      <ActionButton keyboardOnly onPressed={props.onPlaced} actionKey={KEY.order(props.fish.id, props.sends)} control={CONTROL.place(order)} tip={tip} style={{ ...at(props.rect), minWidth: 0, minHeight: 0, padding: 0, background: "transparent", border: "none", borderRadius: 40, pointerEvents: "none", zIndex: 7 }}>
        {null}
      </ActionButton>
    </span>
  );
}

/** The hand named, for a fish picked up that may rise: Enter has it rise. */
function RiseButton(props: { readonly fish: Fish; readonly rect: Rect; readonly onPlaced: () => void }) {
  const tip = useTip({ title: RISE.word, line: RISE.line() }, { page: THING.term(RISE.term) });
  return (
    <span onFocus={() => live.over("rise")} style={{ display: "contents" }}>
      <ActionButton keyboardOnly onPressed={props.onPlaced} actionKey={riseKey(props.fish.view)!} control={CONTROL.rise} tip={tip} style={{ ...at(props.rect), minWidth: 0, minHeight: 0, padding: 0, background: "transparent", border: "none", borderRadius: 40, pointerEvents: "none", zIndex: 7 }}>
        {null}
      </ActionButton>
    </span>
  );
}

/** A follower's page: its card's, or the follower's term for one that is no card of the pack (a kit piece). */
const followerPage = (kind: string): string => ((game.content.cards as Readonly<Record<string, unknown>>)[kind] === undefined ? THING.term(TERM.follower) : THING.card(kind));

const bare: CSSProperties = { display: "block", minWidth: 0, minHeight: 0, padding: 0, margin: 0, background: "transparent", border: "none", borderRadius: 24, pointerEvents: "auto" };

/** One an Act may name: a press on it is that Act, a pointer on it shows what it comes to, and a ring says so. */
const named = (naming: Naming | null, t: "e" | "f", id: number): ActionKey | null => (naming !== null && (t === "e" ? naming.foes : naming.fish).has(id) ? naming.key(t, id) : null);
const NAMED: CSSProperties = { ...PLATE.aimed, borderRadius: "46%" };

function FishAnchor(props: { readonly f: Fish; /** The card in the hand reaches it, wherever that is held. */ readonly reached: boolean; readonly box: Rect | undefined; readonly pin: Pin | undefined; readonly k: number; readonly planning: boolean; readonly line: string; readonly n: number; readonly picked: boolean; readonly naming: Naming | null; readonly send: Send<Shape>; readonly onDown: (e: ReactPointer<HTMLElement>) => void; readonly onPick: () => void }) {
  const { f, k } = props;
  const act = named(props.naming, "f", f.id);
  const point = (on: boolean): void => {
    live.hover(on ? f.id : null);
    if (act !== null) live.hold(on ? { t: "key", key: act } : null);
  };
  const tip = besides(useTip({ title: f.name, line: props.line }, { page: followerPage(f.view.kind) }), {
    onPointerDown: (e) => {
      if (act === null) return props.onDown(e);
      if (e.button !== 0) return;
      swallowReleaseClick();
      props.send({ kind: "act", key: act });
    },
    ...pointing(point),
  });
  const card = f.view.card === null ? {} : { "data-card-uid": String(f.view.card), "data-card-zone": ZONE.floor };
  return (
    <Pinned name={`fig:${f.fig}`} at={props.pin} k={k} of={{ ...f.view, high: props.box?.h ?? 0 }} style={{ zIndex: 2 }} attrs={{ "data-named": act === null ? undefined : "", ...card }}>
      <button
        type="button"
        {...tip}
        {...SPARED}
        data-control={CONTROL.follower(f.id)}
        data-figure-of={f.fig}
        data-reached={props.reached ? "" : undefined}
        data-rooms={f.view.rooms > 0 ? f.view.rooms : undefined}
        data-order={f.order.kind}
        data-selected={props.picked ? "true" : undefined}
        aria-pressed={props.picked}
        aria-label={`${f.name}, ${f.plate.power}/${f.plate.toughness}${f.then === null ? "" : `, this turn ${f.then.power}/${f.then.toughness}`}, ${ORDER[f.order.kind].word.toLowerCase()}${f.dies === null ? "" : f.goes === "in" ? ", is swallowed" : f.goes === "over" ? ", dies and joins the hunt" : ", dies"}. Key ${props.n}.`}
        onClick={(e) => e.detail === 0 && (act !== null ? props.send({ kind: "act", key: act }) : props.planning && props.onPick())}
        style={{ ...bare, ...(act !== null ? NAMED : props.reached ? REACHED : {}), boxSizing: "border-box", width: props.box?.w, height: props.box?.h, cursor: act !== null ? "pointer" : props.planning ? "grab" : "default", touchAction: "none", outline: "none" }}
      />
    </Pinned>
  );
}

/** What a hand takes a shield by: as large as a finger, over what is drawn (shield.ts). There is none where the stage has none. */
function ShieldAnchor(props: { readonly f: Fish; readonly pin: Pin | undefined; readonly k: number; readonly r: number; readonly onDown: (e: ReactPointer<HTMLElement>) => void }) {
  const { f, k } = props;
  const o = ORDER.g;
  const tip = besides(useTip({ title: o.word, line: o.line() }, { page: THING.term(o.term) }), { onPointerDown: props.onDown });
  const side = Math.max(PHONE.tap, 2.4 * props.r * k);
  return (
    <Pinned name={`shield:${f.id}`} at={props.pin ?? { x: 0, y: 0, fade: 0 }} k={k} style={{ zIndex: 4 }}>
      <button type="button" {...tip} tabIndex={-1} data-control={CONTROL.shield(f.id)} data-stands={f.order.guards} aria-label={`${f.name}'s shield${f.order.guards === undefined ? "" : ", before a strike"}`} style={{ ...bare, width: side, height: side, cursor: "grab", touchAction: "none", outline: "none" }} />
    </Pinned>
  );
}

/** What one that can strike or eat and still guard does of the two: what it is told to is lit, the other is still open. */
const Both = (props: { readonly f: Fish; readonly size: number }) => {
  const { order } = props.f;
  const sign = (name: GlyphName, on: boolean): ReactNode => <span data-given={on ? "" : undefined} style={{ display: "inline-flex", ...(on ? { color: "var(--game-glow)" } : { opacity: 0.42 }) }}><Glyph name={name} size={props.size} /></span>;
  return <span data-both={orderText(order)} style={{ marginLeft: 5, display: "inline-flex", alignItems: "center", gap: 2 }}>{sign(order.kind === "e" ? "eat" : "strike", order.kind === "s" || order.kind === "e")}{sign("guard", order.guards !== undefined)}</span>;
};

/** One that is not there yet: its numbers under its pale shape. `read`: it joins by itself once the turn is ended, and says so. */
function GhostAnchor(props: { readonly x: Ghost; readonly at: Pt; readonly k: number; readonly size: number; readonly read: boolean }) {
  const { x, at: p, k, size } = props;
  const { w, h } = fishSize(x);
  const plate = x.bare !== true;
  const tip = useTip({ title: x.name, line: `If you end the turn now, it joins your floor by your next turn, ${x.plate.power}/${x.plate.toughness}.` });
  return (
    <>
      {props.read && <span {...tip} style={{ position: "absolute", left: 0, top: 0, width: w * k, height: h * k, transform: placed(p, k), pointerEvents: "auto", zIndex: 1 }} />}
      <span data-ghost={x.id} data-goes={x.goes ? "" : undefined} data-late={x.late ? "" : undefined} style={{ position: "absolute", left: 0, top: 0, transform: placed({ x: p.x, y: p.y + (h * 0.92) / 2 + (size / k) * 0.42 }, k), pointerEvents: "none", zIndex: 3, opacity: 0.86, animation: `pg-pale 140ms ease-out ${Math.round((x.from?.ms ?? 0) * 0.6)}ms backwards` }}>
        {plate && <Plate fig={`ghost${x.id}`} p={x.plate} hers size={size} doomed={x.goes} fields={{ power: `ghost${x.id}:power`, toughness: `ghost${x.id}:toughness` }} />}
      </span>
    </>
  );
}

/** A sign of hers in one of her places (No Vacancy), which the stage draws: what it says as it is pointed at. */
function Hung(props: { readonly at: Pt; readonly size: number; readonly k: number; readonly old: boolean; readonly read: boolean }) {
  const { at: p, size, k, old, read } = props;
  const tip = useTip({ title: "Closed", line: old ? "You closed this place in the last fight. It opens after this one." : "You closed this place for this fight and the next." });
  return <span data-hung={old ? "old" : "new"} {...(read ? tip : {})} style={{ position: "absolute", left: 0, top: 0, width: size, height: size, transform: placed(p, k), pointerEvents: read ? "auto" : "none", zIndex: 1 }} />;
}

/** One of hers as it would stand on the hunt's side: its numbers there, under the skin the stage draws. */
function Crossed(props: { readonly f: Fish; readonly at: Pt; readonly k: number; readonly size: number; readonly name: string }) {
  const { f, at: p, k, size } = props;
  const { w, h } = kinSize(f);
  const { power, toughness } = f.stands!;
  const tip = useTip({ title: f.name, line: `If you end the turn now, it sinks, and what is left of it joins the hunt as a ${power}/${toughness}.` });
  return (
    <>
      <span {...tip} style={{ position: "absolute", left: 0, top: 0, width: w * k, height: h * k, transform: placed(p, k), pointerEvents: "auto", zIndex: 1 }} />
      <span data-crosses={f.id} style={{ position: "absolute", left: 0, top: 0, transform: placed({ x: p.x, y: p.y + h / 2 + (size / k) * 0.42 }, k), pointerEvents: "none", zIndex: 3 }}>
        <Plate fig={`over${f.id}`} p={{ power, toughness, powerIs: "same", toughnessIs: "same" }} hers={false} size={size} doomed={false} fields={{ power: `over${f.id}:power`, toughness: `over${f.id}:toughness` }} />
      </span>
    </>
  );
}

/** What a guest brings the one that carries it, and what becomes of it, in words. */
export function riderLine(g: Rider, host: string): string {
  const { power, toughness } = g.view.body;
  return [
    `${g.pale ? "It would ride" : "It rides"} on ${host} and adds +${power}/+${toughness}.`,
    g.goes === "off" ? `${host} goes, and it swims on by itself.` : g.goes === "sinks" ? `It sinks in place of ${host}.` : g.view.text.replace(/^Guest\. ?/, ""),
  ].filter((x) => x !== "").join(" ");
}

/** A guest on its host's back: what is read of it; a hand on it is a hand on its host, but for an Act that names the guest itself. */
function RiderAnchor(props: { readonly g: Rider; readonly host: Fish; readonly box: Rect | undefined; readonly pin: Pin | undefined; readonly k: number; readonly naming: Naming | null; readonly send: Send<Shape>; readonly grabs: boolean; readonly onDown: (e: ReactPointer<HTMLElement>) => void }) {
  const { g, host } = props;
  const itself = g.pale ? null : named(props.naming, "f", g.id);
  const act = itself ?? named(props.naming, "f", host.id);
  // The one pointed at lies over the other guest of its host: the two swell and shift under a still pointer.
  const [looked, setLooked] = useState(false);
  const look = (on: boolean): void => {
    setLooked(on);
    live.look(on ? g.id : null);
    live.hover(on ? host.id : null);
  };
  const tip = besides(useTip({ title: g.name, line: riderLine(g, host.name) }, { page: followerPage(g.view.kind) }), {
    onPointerDown: (e) => {
      if (act === null) return props.onDown(e);
      if (e.button !== 0) return;
      swallowReleaseClick();
      props.send({ kind: "act", key: act });
    },
    onPointerEnter: (e) => e.pointerType === "mouse" && look(true),
    onPointerLeave: (e) => e.pointerType === "mouse" && look(false),
  });
  return (
    <Pinned name={`fig:${g.fig}`} at={props.pin} k={props.k} of={{ ...g.view, high: props.box?.h ?? 0 }} style={{ zIndex: looked ? 3 : 2 }} attrs={{ "data-named": itself === null ? undefined : "" }}>
      <div {...tip} role="img" aria-label={`${g.name}, ${g.pale ? "would ride" : "rides"} on ${host.name}`} data-rider={g.id} data-on={host.id} data-pale={g.pale ? "" : undefined} data-tip-clear={g.pale ? "" : undefined} data-goes={g.goes ?? undefined} style={{ ...bare, ...(itself === null ? {} : NAMED), boxSizing: "border-box", width: props.box?.w, height: props.box?.h, cursor: act !== null ? "pointer" : props.grabs ? "grab" : "default", touchAction: "none", ...(g.pale ? { pointerEvents: "none" } : {}) }} />
    </Pinned>
  );
}

/** How many boxes a strike's way is spared by. */
const PARTS = 4;
function Spared(props: { readonly way: LaneWay; readonly k: number }) {
  const { way, wide } = props.way;
  const step = way.len / PARTS;
  return Array.from({ length: PARTS }, (_, i) => {
    const [a, b] = [along(way, i * step), along(way, (i + 1) * step)];
    const r = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y) - wide / 2, w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) + wide };
    return <span key={i} {...SPARED} aria-hidden="true" style={{ ...at(scaled(r, props.k)), pointerEvents: "none" }} />;
  });
}

/** A foe as something to read, or, while an Act waits that may name it, to press. */
function FoeAnchor(props: { readonly fig: string; readonly uid: number; readonly name: string; readonly page: string; readonly line: string; readonly box: Rect | undefined; readonly pin: Pin | undefined; readonly k: number; readonly naming: Naming | null }) {
  const act = named(props.naming, "e", props.uid);
  const tip = useTip({ title: props.name, line: props.line }, { page: props.page });
  const aim = useTip({ title: props.name, line: act === null ? "" : `Press to play ${props.naming!.name} on ${props.name}.` });
  const size = { width: props.box?.w, height: props.box?.h };
  return (
    <Pinned name={`fig:${props.fig}`} at={props.pin} k={props.k} style={{ zIndex: 1 }} attrs={{ "data-aimed": act === null ? undefined : "" }}>
      {act !== null ? (
        <ActionButton actionKey={act} tip={aim} control="aim-at" attrs={{ tabIndex: "-1", "data-figure-of": props.fig }} style={{ ...bare, ...size, ...NAMED, cursor: "pointer" }}>
          {null}
        </ActionButton>
      ) : (
        <div {...tip} {...SPARED} role="img" aria-label={props.name} data-figure-of={props.fig} style={{ ...bare, ...size, boxSizing: "border-box" }} />
      )}
    </Pinned>
  );
}

type AnchorProps = Props & { readonly naming: Naming | null; readonly box: Rect | undefined; readonly pin: Pin | undefined };

function KinAnchor(props: AnchorProps & { readonly kin: Kin; readonly name: (id: number) => string }) {
  const { kin: x, board: b, measure: u } = props;
  return <FoeAnchor fig={x.fig} uid={x.uid} name={x.name} page={THING.foe(x.foe.enemy as string)} line={kinSaid(x, b, props.name)} box={props.box} pin={props.pin} k={u.k} naming={props.naming} />;
}

/**
 * The hunter pointed at says its own rule, as its plate does; what it strikes for stands on its strikes. Regression (a
 * stranger, 2026-12-24): "At Gloves I pointed at the shark himself and never at the box, so I thought there was no help."
 */
function HunterAnchor(props: AnchorProps) {
  const { board: b, measure: u } = props;
  const h = b.hunter!;
  return <FoeAnchor fig={h.fig} uid={h.uid} name={h.name} page={THING.foe(h.foe.enemy as string)} line={h.own === null ? hunterSaid(b, termShort(TERM.hunter)) : ruleSaid(h.own, b)} box={props.box} pin={props.pin} k={u.k} naming={props.naming} />;
}

/** A mark beside a strike's number. The arrow through a guard goes the way the strike does. */
const Mark = (props: { readonly of: GlyphName; readonly size: number }) => <Glyph name={props.of} size={props.size} {...(props.of === "through" ? { style: { transform: "scaleX(-1)" } } : {})} />;

/**
 * A lane's numbers: at the foe that throws it, what the strike is (always for the hunter's; for a kin only where it is not
 * the power on its plate), with its words as marks, the Dazzle that lies on it before all; at Maren's end what of it lands on her, with MATH on.
 */
function LaneNumbers(props: { readonly way: LaneWay; readonly u: Measure; readonly k: number; readonly size: number; readonly small: number; readonly math: boolean; readonly light: LightAt | null; readonly board: Board; readonly name: (id: number) => string }) {
  const { way: w, k, board: b } = props;
  const { lane } = w;
  const after = b.outcome?.after ?? null;
  const flags = marksOf(lane);
  // What the arms round Maren put on it, as each of hers that strikes says it too; on a phone there is no room for it here.
  const harder = byHunter(lane.ref) && !props.u.phone && b.hunter?.fate?.word === "clasp" ? b.hunter.fate.harder : 0;
  const words = { title: lane.hidden ? "A dark strike" : `Strike ${lane.amount}`, line: withLine(withLine(strikeSaid(lane, b, props.name), lane.brings === 0 ? null : `As it reaches you, you draw ${lane.brings === 1 ? "a card" : `${lane.brings} cards`}.`), aimSaid(props.light)) };
  const page = THING.term(lane.hidden ? TERM.dark : TERM.strikeIntent);
  const tip = useTip(words, { page });
  const lands = useTip(words, { page, focusable: false });
  const from = tagOf(b, props.u, w);
  const end = pastAt(w.way);
  const says = tagged(b, lane);
  const stop: CSSProperties = { position: "absolute", left: 0, top: 0, pointerEvents: "auto", zIndex: 4 };
  const big = byHunter(lane.ref) ? props.size * 1.16 : props.small;
  return (
    <div data-lane={String(lane.ref)} data-comes={lane.comes ? "" : undefined} style={{ display: "contents" }}>
      {says && lane.comes && !fallen(b) && (
        <span ref={live.pin(`lane:${lane.ref}`)} data-tip-clear="" style={{ ...stop, transform: placed(from, k) }}>
          <Aimed of={lane.ref} light={props.light} tip={tip} reach={props.u.phone ? 9 : 5}><Tag size={big} tone="strike" takes={lane.less === true} attrs={lane.lit ? LIT : undefined}>
            {lane.hidden ? <><Glyph name="hidden" size={Math.round(big * 0.95)} /><Glyph name="dark" size={big} /></> : (
              <>
                {lane.lit ? <Bead size={big} /> : props.light !== null && <BeadPlace size={big} />}
                <span data-strike-of={String(lane.ref)}>{lane.amount}</span>
                <Turned lane={lane} board={b} />
                {flags.filter((g) => g !== "dazzled").map((g) => <Mark key={g} of={g} size={Math.round(big * 0.86)} />)}
                {harder > 0 && <span data-sleeve-of={String(lane.ref)} style={{ display: "inline-flex", alignItems: "center", gap: 1, fontSize: Math.round(big * 0.74), opacity: 0.94 }}><Glyph name="clasp" size={Math.round(big * 0.7)} />+{harder}</span>}
              </>
            )}
          </Tag></Aimed>
          <Brought lane={lane} board={b} size={props.small} at={BAIT_AT} />
        </span>
      )}
      {/* A kin's strike says no number of its own where its plate does, and still says its food. Regression (the lead, 2026-12-24): with Chum kept the hunter's 5 showed +5 and the squid's 2 nothing. */}
      {!says && lane.comes && !lane.hidden && !b.playing && !fallen(b) && <span style={{ ...stop, pointerEvents: "none", transform: placed(from, k) }}><Brought lane={lane} board={b} size={props.small} at={null} /></span>}
      {props.math && !lane.hidden && !b.playing && lane.comes && lane.bites === null && (
        <span {...lands} style={{ ...stop, transform: placed(end, k) }}>
          <Tag size={props.small} tone={lane.reaches > 0 ? "loss" : "plain"} field={VALUE.reaches(lane.ref)} attrs={WORKING}>{lane.reaches > 0 ? `−${lane.reaches}` : "0"}</Tag>
        </span>
      )}
    </div>
  );
}

/** What is said beside a creature's numbers with MATH on, past the end of them. */
function Note(props: { readonly side: "left" | "right"; readonly children: ReactNode }) {
  return <span style={{ position: "absolute", top: "50%", transform: "translateY(-50%)", display: "inline-flex", gap: 3, ...(props.side === "right" ? { left: "calc(100% + 3px)" } : { right: "calc(100% + 3px)" }) }}>{props.children}</span>;
}

/** What a fish that lives takes, and which guard of several it is. */
function FishNote(props: { readonly f: Fish; readonly board: Board; readonly size: number }) {
  const { f, size } = props;
  const lane = props.board.lanes.find((l) => l.guards.some((g) => g.follower === f.id));
  const nth = lane === undefined || lane.guards.length < 2 ? null : lane.guards.findIndex((g) => g.follower === f.id) + 1;
  const takes = f.dies === null ? f.takes : 0;
  if (nth === null && takes === 0) return null;
  return (
    <Note side="right">
      {nth !== null && <Tag size={size} tone="plain" attrs={{ ...WORKING, "data-guard-nth": String(nth) }}>{nth}.</Tag>}
      {takes > 0 && <Tag size={size} tone="loss" field={VALUE.takes(f.id)} attrs={WORKING}>−{takes}</Tag>}
    </Note>
  );
}

/** A fish's strike and the parts of it, on its way. */
function FishMath(props: { readonly f: Fish; /** Which of her strikes it is, of several, in the order they land; 0: not said. */ readonly nth: number; readonly at: (key: string) => Pin | undefined; readonly k: number; readonly size: number }) {
  const { f, k, size } = props;
  const run = props.at(`run:${f.id}`);
  if (f.strike === null || run === undefined) return null;
  const parts = partsOf(f);
  const even = f.blows.every((n) => n === f.blows[0]);
  const part = { fontWeight: 650, fontSize: Math.round(size * 0.82), opacity: 0.92 };
  return (
    <Pinned name={`run:${f.id}`} at={run} k={k} style={{ zIndex: 5 }}>
      <Tag size={size} tone={f.strike.at === "h" ? "hunt" : "plain"} attrs={WORKING}>
        {props.nth > 0 && <span data-strike-nth={props.nth} style={{ opacity: 0.8 }}>{props.nth}.</span>}
        <Glyph name="strike" size={Math.round(size * 0.9)} />
        {f.cut !== null && <s data-cut={f.cut} style={{ opacity: 0.62, fontWeight: 650 }}>{f.cut}</s>}
        <span data-value-of={VALUE.strikes(f.id)}>{f.strike.n}</span>
        {even && f.blows.length > 1 && <span>×{f.blows.length}</span>}
        {/* Two that are not the same are written one by one, and the word stands at the one it makes harder. */}
        {!even && f.parts.some((x) => x.by === "first") && <span style={part}>first</span>}
        {!even && <span data-blows={f.blows.join("+")}>{f.blows.slice(1).map((n) => `+ ${n}`).join(" ")}</span>}
        {even && f.cut === null && parts.length > 1 && <span data-parts="" style={part}>= {parts.map((x) => `${x.n}${x.word === "" ? "" : ` ${x.word}`}`).join(" + ")}</span>}
      </Tag>
    </Pinned>
  );
}

/**
 * That one strikes more than once, on its sign: how often, or where the first is the harder one what each of the others adds.
 * Regression (a player on a phone, 2026-12-28): "6/6 +12 ×2" was counted as 36, and the Sword Tip's 6 of it were the first strike's alone.
 */
function Again(props: { readonly f: Fish; readonly size: number }) {
  const { f, size } = props, first = f.parts.find((x) => x.by === "first")?.n ?? 0;
  const [adds, more] = first > 0 ? [`+${f.adds - first}`, f.times - 1] : ["", f.times];
  return (
    <span data-strikes={f.times} style={{ marginLeft: 4, display: "inline-flex", alignItems: "center", gap: 1, ...(first > 0 ? { color: "var(--game-glow)" } : { fontSize: Math.round(size * 0.86) }) }}>
      <Glyph name="strike" size={Math.round(size * (first > 0 ? 0.85 : 0.8))} />
      {adds}{more > 1 && `×${more}`}
    </span>
  );
}

/** A strike's parts as they are read: the power on its plate, what it eats first, then each of the engine's own (Shoal, a keepsake). */
export function partsOf(f: Pick<Fish, "parts" | "view">): readonly { readonly n: number; readonly word: string }[] {
  const power = f.parts.find((x) => x.by === "power")?.n ?? 0;
  const now = f.view.plate.power;
  const WORD = { shoal: "Shoal", first: "first", held: "from arms" } as const;
  return [
    { n: Math.min(now, power), word: "" },
    ...(power > now ? [{ n: power - now, word: "eaten" }] : []),
    ...f.parts.flatMap((x) => (x.by === "power" || x.n === 0 ? [] : [{ n: x.n, word: WORD[x.by] }])),
  ];
}

/**
 * Pointing at what says that a hunter eats rings the food it will take. A stranger, 2026-12-23, of the Shark's rule: it says
 * how much and when, and not from where. Its signs are known by the mark of eating in them.
 */
const EATS_HERE = `[data-heap-ring] { opacity: 0; transition: opacity calc(.14s * var(--pace, 1)); }
[data-region="water"]:has([data-hunter-eats]:hover, [data-region="own-rule"]:hover [data-part="eat"], [data-region="grown"]:hover [data-part="eat"], [data-region="turns"]:hover [data-does="eat"]) [data-heap-ring] { opacity: 1; }`;

/** The food on the seabed: what lies there and what this turn leaves, "4 → 11". */
function Heap(props: { readonly board: Board; readonly m: Measure; readonly size: number; /** Its working is shown. */ readonly math: boolean }) {
  const { board: b, m: u, size } = props;
  const { after } = b.food;
  // The lead, 2026-12-23: the count ran ahead of the food, which falls out of a body as that reaches the bed.
  const now = Math.max(0, b.food.now - useSyncExternalStore(live.subscribe, live.owed, live.owed));
  const a = b.outcome?.after ?? null;
  const worth = b.food.pays.each * now + b.food.pays.change;
  // Round all of it, however high it is heaped, and down to its number.
  const high = now === 0 ? 0 : -heapAt(now - 1, now, 11).y;
  const tip = useTip({ title: "Food", line: foodSaid(b, now) }, { page: THING.term(TERM.fall) });
  return (
    <div {...tip} {...SPARED} data-zone={ZONE.fall} role="img" aria-label={`Food on the sand: ${now}`} style={{ position: "absolute", left: 0, top: 0, transform: placed({ x: u.food.x, y: u.food.y + 19 }, u.k), pointerEvents: "auto", zIndex: 3 }}>
      {b.hunter !== null && !b.playing && <><style>{EATS_HERE}</style><span data-heap-ring="" aria-hidden="true" style={{ position: "absolute", left: "50%", top: "50%", width: (116 + Math.min(14, now) * 7) * u.k, height: (66 + high) * u.k, translate: `-50% ${-(43 + high) * u.k}px`, boxSizing: "border-box", borderRadius: "50%", border: "2.4px solid var(--game-hunt)", boxShadow: "0 0 12px var(--game-hunt), inset 0 0 12px var(--game-hunt)", pointerEvents: "none" }} /></>}
      <Tag size={size} tone="plain">
        {/* It is money too, and where it pays as much as it is, one number says both (played, 2026-12-24: "under the heap stand two pills with the same number. I did not know why there are two"). */}
        {worth > 0 && worth === now && <span data-food-pays={worth} style={{ display: "inline-flex" }}><Glyph name="generic" size={Math.round(size * 0.84)} /></span>}
        <span data-value-of={VALUE.fall}>{now}</span>
        {after !== now && (
          <>
            <span aria-hidden="true" style={{ fontWeight: 600, opacity: 0.8 }}>→</span>
            <span data-value-of={VALUE.fallAfter}>{after}</span>
          </>
        )}
        {/* What a dark strike kills falls here too. */}
        {b.doubt && !b.playing && <Doubt size={size * 0.8} way="+" />}
      </Tag>
      {/* Where each pays more than one, or some is left of the last: so much of the mana that has no colour. */}
      {worth > 0 && worth !== now && <span data-food-pays={worth} style={{ position: "absolute", right: "calc(100% + 3px)", top: "50%", translate: "0 -50%" }}><Tag size={Math.round(size * 0.86)} tone="plain"><Glyph name="generic" size={Math.round(size * 0.72)} />{worth}</Tag></span>}
      {!b.playing && <span style={{ position: "absolute", left: "calc(100% + 3px)", top: "50%", translate: "0 -50%" }}><Bait n={b.bait.comes} size={Math.round(size * 0.86)} of="heap" /></span>}
      {/* Its working stands over the heap, between those that eat of it: two abreast, and up as it needs. A phone has room for one, clear of her life. */}
      {props.math && b.food.parts.length > 0 && (
        <span data-parts="" {...WORKING} style={{ position: "absolute", ...(u.phone ? { left: "50%", marginLeft: -12 } : { left: "50%", translate: "-50% 0" }), bottom: "100%", width: "max-content", marginBottom: Math.round((22 - (now === 0 ? 0 : heapAt(now - 1, now, 11).y)) * u.k), display: "grid", gridTemplateColumns: `repeat(${u.phone ? 1 : Math.min(2, b.food.parts.length)}, auto)`, gap: 2 }}>
          {b.food.parts.map((x) => (
            <Tag key={`${x.art}${x.n < 0}`} size={Math.round(size * 0.86)} tone={x.n < 0 ? "loss" : "plain"}>
              {x.art !== null && <Art artKey={x.art} w={Math.round(size * 1.4)} h={size} fit={x.art.startsWith("card/") ? "cover" : "contain"} />}
              {x.n < 0 ? `−${-x.n}` : `+${x.n}`}
            </Tag>
          ))}
        </span>
      )}
    </div>
  );
}

function MarenLife(props: { readonly m: Model; readonly board: Board; readonly u: Measure }) {
  const { board: b, u } = props;
  const a = b.outcome?.after ?? null;
  const { hp, max, after } = b.maren;
  const statuses = props.m.view?.encounter?.statuses ?? {};
  // On a desk each status says its own words (`Held`); a phone's marks are too small to tap, so its plate says them.
  const said = u.phone ? statusChips(statuses as Statuses).map((c) => ` ${c.tip}`).join("") : "";
  const tip = useTip({ title: "Maren", line: `${withLine(`Health ${hp} of ${max}.`, a === null || (b.verdict === "wins" && after >= hp) ? null : heroLine(a))}${said}` });
  const size = letter(u, 27, 15);
  // Its bar is in eight, as she is (arms.ts).
  // A dark strike that has landed took what nobody could say: from there on her life is what it is, with no promise beside it.
  const struck = b.playing && b.doubt && hp < after;
  return <Life fig={FIG.hero} at={u.marenBar} u={u} now={hp} after={struck ? hp : after} most={max} hers doubt={b.doubt && !struck} marks={statusChips(statuses as Statuses).length} each={max / 8} tip={tip as unknown as Record<string, unknown>}><Held fig={FIG.hero} statuses={statuses} size={Math.round(size * 0.7)} /></Life>;
}

/** Its life is out and it has no other: nothing on the board says any more what it would have done. */
export const fallen = (b: Board): boolean => b.playing && b.hunter !== null && b.hunter.hp <= 0 && (b.hunter.view?.second ?? null) === null;

/** Auntie Glim's lamp is out before her, at the height of what a phone writes along the top of the water: so that is written before the lamp. */
const lampOn = (h: Hunter): boolean => h.own?.count?.what === "health to go";
const LAMP = 117;

/** While a boss is on its way in nothing is written in the water but what is Maren's; it comes up with it (live.ts `looming`). */
const LOOMS = [
  '[data-region="water"][data-looms="in"]>*{transition:opacity .35s ease-out!important}',
  `[data-region="water"][data-looms="dark"]>:not([data-plate-of="${FIG.hero}"]){opacity:0!important}`,
].join("");

/** The hunter's name, small over its life for as long as the hunt lasts: what beat a stranger had its name on the lost page alone (2026-12-27). A phone has no room for that. */
function Named(props: { readonly name: string; readonly u: Measure }) {
  const { u } = props;
  if (useLooming() === "dark" || u.phone) return null;
  return <span data-named aria-hidden="true" className="display" style={{ position: "absolute", left: 10, bottom: "100%", fontSize: letter(u, 17, 11), fontWeight: 800, lineHeight: 1.25, letterSpacing: ".04em", whiteSpace: "nowrap", color: "var(--paper)", pointerEvents: "none", textShadow: PLATE.name }}>{props.name}</span>;
}

function HunterLife(props: { readonly board: Board; readonly u: Measure; /** The card in her hand crosses out the hunter's own rule, or finds nothing to. */ readonly hushes: Hush | null; /** A step is being told, the first cards dealt. */ readonly telling: boolean }) {
  const { board: b, u } = props;
  const h = b.hunter!;
  const size = letter(u, 27, 15);
  const a = b.outcome?.after ?? null;
  const said = u.phone ? statusChips({ ...unlit(b).statuses, grown: 0, stung: 0 } as unknown as Statuses).map((c) => ` ${c.tip}`).join("") : "";
  const rules = u.phone && h.boss && h.own !== null ? ` ${ruleSaid(h.own, b)}` : "";
  const tip = useTip({ title: h.name, line: withLine(`Health ${h.hp} of ${h.max}.${rules}${said}`, a === null ? null : foeLine(a, h.uid, h.stings?.n ?? 0)) }, { page: THING.foe(h.foe.enemy as string) });
  // What it grows, a meal, a tail, a throat and a dive have a sign of their own by now, and so has a sleep.
  const chips = besideLanes(h.foe).filter((c) => !["grow", "eat", "tail", "swallow"].includes(c.glyph) && (c.glyph !== "wait" || h.own === null));
  // Under his life on a desk; before it on a phone, where his kin stand right under it.
  const kx = u.hunterBar.x * u.k;
  const v = h.view;
  const intents = chips.length === 0 ? null : (
    <div role="group" data-intent-of={h.fig} aria-label="Intent" style={{ display: "flex", gap: 6, pointerEvents: "auto" }}>
      {chips.map((c, i) => <IntentChipView key={i} chip={c} u={u.phone ? 0.72 : 0.86} />)}
    </div>
  );
  // A rule of its own stands under its stages on a desk. On a phone those are over its life, so the rule is under that, with
  // what else it says of the turn, and wider than that while the numbers of its strikes leave it room.
  const under = u.phone && h.own !== null;
  const life = lifeBox(u, { moves: false, doubt: false, marks: 0 });
  const word = ruleLetter(u);
  const over = fallen(b);
  const sign = h.own === null || h.boss || over ? null : signOf(b);
  // Carmine's row on a phone lies over his own mantle, at the page's edge: left of him are the numbers of those who strike, and over them
  // it hid what they would do (2026-12-24). So it is short where more stands beside it: her cards under his ink, or what he has eaten.
  const carmine = h.own !== null && ["smallest", "whale", "inks"].includes(h.own.word);
  const row = h.fate?.word === "inks" && h.fate.lie.length > 0 ? "His ink takes these" : h.own?.word === "whale" && !h.own.turned ? "He eats of the whale" : undefined;
  // On a phone the numbers of the highest strikes are under the sentence: it is as wide as three lines of it ask, for a
  // fourth lay under them (played, 2026-12-24: the strike of 9 over "until they eat").
  // Its words give way there once one of hers strikes: they lay on the Sponge held out before it, and on its 0/9 (a player, 2026-12-28).
  const strikes = folds(b, u) && b.fish.some((f) => f.order.kind === "s");
  const rule = h.own === null || over ? null
    : h.boss ? <OwnRule own={h.own} held={props.hushes} blind={h.blind} line={ruleSaid(h.own, b)} row={row} telling={props.telling} size={word} width={folds(b, u) ? null : u.phone && b.lanes.filter((l) => byHunter(l.ref)).length < 3 ? Math.max(life.w, word * 17.5) : life.w} />
    : <RuleSign h={h} sign={sign} held={props.hushes} words={h.greets && !strikes} size={letter(u, 16, 11.5)} letter={word} width={folds(b, u) ? Math.max(life.w, Math.min(word * 21, word * (0.27 * h.own.says.length + 4.4))) : life.w} />;
  // One whose own rule is a meal says it there, and what it has grown by it from the next turn on.
  const eatsBy = h.eats !== null && sign?.left.some((x) => x.mark === "eat" && x.most === undefined) === true;
  const strong = over ? null : grownSign(eatsBy ? { ...h, eats: null, grown: { now: h.grown.now, then: h.grown.now } } : h);
  const grown = strong === null ? null : <Grown h={h} sign={strong} size={letter(u, 16, 11.5)} />;
  const second = v?.second ?? null;
  const rises = second !== null && h.own?.turns === true && !b.playing;
  // Risen in the turn that plays: that bar is his life now.
  const risen = b.playing && h.hp > h.foe.hp;
  // Its second bar is right under the first on a desk, its top behind that, and what is under its life begins under both.
  const [barLeft, foot] = [lifeLeft(u, u.hunterBar.x, life, false), u.hunterBar.y * u.k + life.h / 2];
  const more = second === null || u.phone ? 0 : word * 1.7 - 2;
  // Beaten, it has no more use for them: they go out as its body goes down past them.
  const beaten = b.playing && h.hp <= 0;
  return (
    <div data-beaten={beaten ? "" : undefined} style={{ opacity: beaten ? 0 : 1, transition: beaten ? "opacity calc(.18s * var(--pace, 1)) ease-in calc(.12s * var(--pace, 1))" : undefined }}>
      {second !== null && !risen && <SecondBody second={second} rises={rises} size={word} style={u.phone ? { right: 4, top: cornerRoom(true).foot + 2, borderWidth: "1.6px", borderRadius: 99, width: SECOND_W * word } : { left: barLeft + 14, top: foot - 2, width: life.w - 28 }} />}
      <Life fig={h.fig} at={u.hunterBar} u={u} now={h.hp} after={over ? h.hp : h.after} most={h.max} hers={false} doubt={false} marks={statusesOn(unlit(b))} each={h.own?.count?.each} bodies={h.body === null || over ? undefined : [h.body, ...b.kin.filter((x) => x.part && x.dies !== "now")].flatMap((x) => (x.plate.toughness === 0 ? [] : [{ now: x.plate.toughness, after: ("dies" in x && x.dies !== null) || h.dies ? 0 : (x.then ?? x.plate).toughness }]))} mark={h.own === null || !MARKED.has(h.own.word) || h.own.at === null ? null : { at: h.own.at, turns: h.own.turns && !b.playing, fin: h.own.word === "blood" || h.own.word === "steals" }} splits={over || b.playing ? null : h.splits} tip={tip as unknown as Record<string, unknown>}><Named name={h.name} u={u} /><Held fig={h.fig} statuses={{ ...unlit(b).statuses, grown: 0, stung: 0 }} size={Math.round(size * 0.7)} /><StungMark fig={h.fig} n={h.stings?.n ?? stungNow(h.foe)} sinks={h.stings?.sinks === true} hers={false} size={Math.round(size * 0.72)} at={{ position: "absolute", right: 12, [u.phone ? "top" : "bottom"]: "calc(100% - 4px)" }} /></Life>
      <div style={{ position: "absolute", top: stagesAt(u, hangs(h)).t + more, ...(u.phone ? { right: 4 } : { left: kx, transform: "translateX(-50%)" }), display: "flex", flexDirection: "column", alignItems: "center", gap: 4, pointerEvents: "none", zIndex: 3 }}>
        {/* What it has grown stands on a line of its own where both are wider than the page is there ("+1 → +3" was cut, by hand, 2026-12-27). */}
        <span style={{ display: "inline-flex", gap: 6, ...(u.phone ? {} : { flexWrap: "wrap", justifyContent: "center", rowGap: 4, maxWidth: 2 * (u.W * u.k - kx) - 10 }) }}>
          {v !== null && !over && <Turns v={v} turn={b.at} marks={beadsOf(h, b.at)} board={b} size={letter(u, 16, 11.5)} most={u.phone ? 10.3 : 13} />}
          {!under && grown}
        </span>
        {!under && rule}
        {!u.phone && intents}
      </div>
      {under && (
        <div style={{ position: "absolute", pointerEvents: "none", zIndex: 3, display: "flex", gap: 3, ...(folds(b, u) ? { top: cornerRoom(true).foot + 2, right: hangs(h) ? 4 + letter(u, 16, 11.5) * 15 : second !== null ? SECOND_W * word + 8 : lampOn(h) ? (u.W - u.hunter.x + LAMP) * u.k + 16 : h.greets && !carmine && !b.fish.some((f) => f.order.kind === "s") ? (u.W - u.hunter.x + hunterSize(b).w / 2) * u.k + 6 : 4, flexDirection: "row-reverse", alignItems: "center" } : { right: 4, top: u.hunterBar.y * u.k + life.h / 2 + 3 + (u.phone && (h.stings?.n ?? stungNow(h.foe)) > 0 ? Math.round(size * 0.94) : 0), flexDirection: "column", alignItems: "flex-end" }) }}>
          {rule}
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>{intents}{grown}</span>
        </div>
      )}
      {u.phone && !under && intents !== null && <div style={{ position: "absolute", left: kx - lifeBox(u, { moves: true, doubt: false, marks: 0 }).w / 2 - 6, top: u.hunterBar.y * u.k, transform: "translate(-100%, -50%)", zIndex: 3 }}>{intents}</div>}
    </div>
  );
}

/** How many of the next turn's strikes stand one by one in its bead; of more, those that are the same stand as one, with how many. */
const APART = 4;
type Soon = { readonly amount: number | null; readonly times: number };
/** The next turn's strikes in the order they come; null for the number of one whose hunter hides it. */
function soonOf(next: readonly Lane[]): readonly Soon[] {
  const all = next.map((lane) => (lane.hidden ? null : lane.amount));
  if (all.length <= APART) return all.map((amount) => ({ amount, times: 1 }));
  return [...new Set(all)].map((amount) => ({ amount, times: all.filter((x) => x === amount).length }));
}
/** How wide the bead they stand in is, as so many times its letters. */
const soonWide = (soon: readonly Soon[]): number => (soon.length === 0 ? 0 : 0.35 + soon.reduce((n, x) => n + 0.5 + (x.amount === null ? 1 : 0.62 * `${x.amount}`.length) + (x.times > 1 ? 1.2 : 0), 0));

/** The bead of the next turn, open: dashed, as all that is still to come, with what each of its strikes will be. */
function Opened(props: { readonly soon: readonly Soon[]; readonly size: number; readonly attrs?: Readonly<Record<string, string | number | undefined>> }) {
  const { soon, size } = props;
  return (
    <span {...props.attrs} data-soon={soon.map((x) => `${x.amount ?? "hidden"}${x.times > 1 ? `x${x.times}` : ""}`).join(" ")} style={{ ...PILL, height: "1.36em", borderRadius: size, border: "1.6px dashed", padding: "0 .1em", ...PLATE.strike }}>
      {soon.map((x, i) => (
        <span key={i} style={{ ...ROW, gap: 0, padding: "0 .25em", ...(i > 0 ? { borderLeft: "1.4px solid var(--game-hunt)" } : {}) }}>
          {x.amount ?? <Glyph name="hidden" size={size} />}
          {x.times > 1 && `×${x.times}`}
        </span>
      ))}
    </span>
  );
}

/**
 * The turns of its hunt under its life: a bead for each up to its frenzy, and at their end its face in a rage. A bead is as big as all
 * that strikes on its turn, and an empty ring where nothing does; this turn's is white, and those behind us are spent. The next
 * one's is open, with its strikes in it as this turn leaves them (a stranger, 2026-12-24, on every turn but the first: "After that they jump: 4+3
 * became 13+7+5"), and they stand in the water for as long as she is on them. Two strangers, 2026-12-23, read the row that stood here (a hat 1, a fin 2, fins 8+1) as
 * its strengths; and one, 2026-12-24, over beads that were all alike, was hit by a turn she had not seen coming.
 */
function Turns(props: { readonly v: HunterView; readonly turn: number; readonly size: number; /** What its own rule does on a turn, among the beads (signs.ts `beadsOf`). */ readonly marks: ReadonlyMap<number, GlyphName>; readonly board: Pick<Board, "hard" | "next" | "turn">; /** How wide it may be, as so many times its letters, with the next bead open. */ readonly most: number }) {
  const { v, turn, size, board: b } = props;
  const last = v.stages.find((x) => x.stage === 3)?.from ?? null;
  // Where it is seen how hard each turn is, that is all there is to say of one it is away in, or back in.
  const marks = new Map([...props.marks].filter(([, g]) => b.hard.size === 0 || !SIZED.includes(g)));
  const [on, mark0] = [...marks].find(([n]) => n >= turn) ?? [];
  const does = on === undefined || mark0 === undefined ? "Its" : `It ${DOES[mark0] ?? ""} on turn ${on}, and its`;
  const then = b.hard.get(turn + 1);
  const next = then === undefined ? "" : then === 0 ? "Nothing strikes then. " : "What strikes then, as this turn stands. ";
  const tip = useTip({ title: then === undefined ? `Turn ${turn}` : "Next turn", line: last === null ? "" : `${next}${turn >= last ? "It is in its frenzy." : `${does} frenzy begins on turn ${last}${v.sooner ? " at the latest" : ""}.`}` }, { page: THING.term(TERM.stages) });
  const row = useRef<HTMLSpanElement>(null);
  // A finger's tap opens its words, and they stay.
  const opened = useSyncExternalStore(tips.subscribe, () => tips.get()?.el === row.current && row.current !== null, () => false);
  useEffect(() => {
    if (!opened) return;
    live.glance(true);
    return () => live.glance(false);
  }, [opened]);
  // As the turn it was to bring is told to begin, that is what stands in the water.
  const soon = turn === b.turn ? soonOf(b.next) : [];
  // A hunt that turned into one without a frenzy has no end to count to.
  if (last === null && soon.length === 0) return null;
  // No bead before it is as big.
  const mark = Math.round(size * 1.3);
  const gap = Math.max(2, Math.round(size * 0.2));
  const most = Math.max(HARD, ...b.hard.values());
  const wide = (n: number): number => {
    const x = b.hard.get(n);
    return n < turn ? 0.34 : marks.has(n) ? 1.15 : x === undefined ? 0.7 : x === 0 ? 0.42 : 0.4 + 0.85 * (x / most);
  };
  const beads = last === null ? [turn] : Array.from({ length: last - 1 }, (_, i) => i + 1);
  const opens = (n: number): boolean => n === turn + 1 && soon.length > 0;
  const fits = Math.min(1, (size * (soon.length === 0 ? 9.1 : props.most - soonWide(soon)) - gap * beads.length) / (size * beads.reduce((n, x) => n + (opens(x) && !marks.has(x) ? 0 : wide(x)), 0)));
  const look = (n: number, d: number): CSSProperties => {
    const none = b.hard.get(n) === 0;
    return {
      width: d, height: d, flex: "none", boxSizing: "border-box", borderRadius: 99, transition: "all calc(.25s * var(--pace, 1))",
      ...(n < turn ? { background: "var(--game-hunt)", opacity: 0.4 }
        : n === turn ? { background: none ? "transparent" : "var(--paper)", border: none ? "2px solid var(--paper)" : "none", boxShadow: "0 0 0 1.6px var(--ink), 0 0 0 3.2px var(--paper)" }
        : none ? { border: "1.6px solid var(--game-hunt)" } : { background: "var(--game-hunt)" }),
    };
  };
  return (
    <span style={{ display: "inline-flex", pointerEvents: "auto" }} onPointerEnter={(e) => { if (e.pointerType === "mouse") live.glance(true); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") live.glance(false); }}>
      <span {...tip} ref={row} data-region="turns" data-turn={turn} data-last={last} role="img" aria-label={`Turn ${turn}${last === null ? "" : `, its frenzy ${turn >= last ? "is here" : `on turn ${last}`}`}${b.next.length === 0 ? "" : `. Next turn strikes ${b.next.map((x) => (x.hidden ? "unseen" : x.amount)).join(", ")}`}`} className="display" style={{ ...ROW, fontSize: size, gap, padding: "0 .2em 0 .5em", background: "var(--ink)", color: "var(--paper)", border: "1.6px solid var(--game-hunt)" }}>
        {beads.map((n) => {
          const d = Math.max(4, Math.round(size * wide(n) * fits));
          const does = n < turn ? undefined : marks.get(n);
          const open = opens(n) ? <Opened key={`${n} open`} soon={soon} size={size} attrs={does === undefined ? { "data-bead": n, "data-hard": b.hard.get(n) } : {}} /> : null;
          if (does === undefined) return open ?? <span key={n} data-bead={n} data-now={n === turn ? "" : undefined} data-hard={b.hard.get(n)} style={look(n, d)} />;
          return [
            <span key={n} data-bead={n} data-does={does} data-now={n === turn ? "" : undefined} style={{ display: "inline-flex", borderRadius: 99, ...(n === turn ? { background: "var(--paper)", color: "var(--ink)", boxShadow: "0 0 0 2px var(--paper)" } : { color: "var(--game-hunt)" }) }}><Glyph name={does} size={d} /></span>,
            open,
          ];
        })}
        {turn + 1 === last && soon.length > 0 && <Opened soon={soon} size={size} />}
        {last !== null && (
          <span data-frenzy="" data-now={turn >= last ? "" : undefined} style={{ ...ROW, height: "1.36em", padding: "0 .25em", ...(turn >= last ? { background: "var(--game-hunt)", color: "var(--ink)" } : {}) }}>
            <Glyph name="frenzies" size={mark} />
          </span>
        )}
        {(last === null || turn >= last) && soon.length > 0 && <Opened soon={soon} size={size} />}
      </span>
    </span>
  );
}
/** What a turn has to come to for the biggest of beads, in a hunt that has none so hard. */
const HARD = 24;
/** Marks of a turn that its bead's size says too. */
const SIZED: readonly GlyphName[] = ["dive", "hunts"];
/** What a mark among the beads says that it does on that turn. */
const DOES: Partial<Readonly<Record<GlyphName, string>>> = { wakes: "wakes by itself", eat: "eats", swallow: "swallows your biggest" };

/** The numbers of the next turn's strikes, where each comes from, while they stand in the water (stand.ts `nextSeen`): dashed, as what is still to come. */
function NextNumbers(props: { readonly board: Board; readonly u: Measure; readonly k: number; readonly size: number }) {
  const { board: b, u } = props;
  const on = useSyncExternalStore(live.subscribe, live.glancing, live.glancing);
  if (!nextSeen(b, on)) return null;
  const at = homes(b, u);
  return (
    <>
      {b.lanes.length > 0 && <style>{GLANCE}</style>}
      {[...nextTags(b, new Set(at.keys()), u, [...nextWays(b, at, u).values()])].map(([w, pin]) => (
        <span key={String(w.lane.ref)} data-next={String(w.lane.ref)} data-tip-clear="" className="display" style={{ ...PILL, position: "absolute", left: 0, top: 0, zIndex: 5, pointerEvents: "none", transform: placed(pin, props.k), height: Math.round(props.size * 1.42), minWidth: Math.round(props.size * 1.42), gap: 3, padding: `0 ${Math.round(props.size * 0.4)}px`, borderRadius: props.size, border: "2px dashed", fontSize: props.size, ...PLATE.strike }}>
          {w.lane.hidden ? <Glyph name="hidden" size={props.size} /> : w.lane.amount}
          {marksOf(w.lane).map((g) => <Mark key={g} of={g} size={Math.round(props.size * 0.86)} />)}
        </span>
      ))}
    </>
  );
}
/** This turn's numbers make room for them. */
const GLANCE = `[data-region="water"] [data-lane] > * > * { opacity: 0; transition: opacity .14s; }`;

/** What its strikes are stronger by since it came (signs.ts `grownSign`), with its meal where it eats this turn. */
function Grown(props: { readonly h: Hunter; readonly sign: Sign; readonly size: number }) {
  const { h, sign } = props;
  const tip = useTip({ title: h.eats === null ? "Stronger" : "It will eat", line: sign.now ?? "" }, { page: THING.term(h.eats === null ? TERM.grown : TERM.eatIntent) });
  return (
    <span {...tip} data-region="grown" data-hunter-eats={h.eats?.n} {...(h.grown.now > 0 ? { "data-status-of": h.fig, "data-status": "grown" } : {})} style={{ display: "inline-flex", pointerEvents: "auto" }}>
      <SignRow size={props.size} sign={sign} />
    </span>
  );
}

/** Whether a boss has come in and her first cards are not all dealt yet. */
function useWaits(telling: boolean): boolean {
  const [waits, set] = useState(false), looming = useLooming() !== null;
  const now = looming || (waits && telling);
  if (now !== waits) set(now);
  return now;
}

/** A boss's own rule: one line of it, how his fight turns, and what it counts by its side; what is left out is told whoever points at it. With no `width` it is one row, in the words of `row` where they are given; a tap says the rest. */
function OwnRule(props: { readonly own: Own; readonly held: Hush | null; readonly blind: BlindView | null; readonly line: string; readonly row: string | undefined; readonly telling: boolean; readonly size: number; readonly width: number | null }) {
  const { count, then, turns, hushed } = props.own;
  const { says, later } = plateOf(props.own);
  const waits = useWaits(props.telling);
  const { attrs, ring } = useCrossing({ held: props.held, hushed });
  const tip = useTip({ title: "Its own rule", line: `${whyNot(props.held)}${props.line}` });
  if (props.width === null) {
    return (
      <span {...tip} {...attrs} data-region="own-rule" className="display" style={{ ...ROW, height: "1.7em", fontSize: props.size, fontWeight: 750, background: "var(--ink)", color: "var(--game-hunt)", border: "1.6px solid var(--game-hunt)", pointerEvents: "auto", ...ring }}>
        <Struck on={hushed > 0}>{props.blind !== null && spentAny(props.blind) ? <Spent blind={props.blind} size={props.size} /> : count === null || count.what === "health to go" ? (props.row ?? rowOf(props.own)) : `${count.n}${then === null ? "" : ` → ${then}`} ${count.of === null ? countWhat({ ...count, n: then ?? count.n }) : `of ${count.of}${props.own.word === "clasp" ? ` ${count.what}` : ""}`}`}</Struck>
      </span>
    );
  }
  return (
    <span {...tip} {...attrs} data-region="own-rule" className="display" style={{ display: "flex", flexDirection: "column", gap: ".25em", width: "min-content", minWidth: props.width, padding: ".3em .7em", boxSizing: "border-box", borderRadius: 10, fontSize: props.size, fontWeight: 650, lineHeight: 1.2, textWrap: "balance", textAlign: "center", background: "var(--ink)", color: "var(--paper)", border: "1.6px solid var(--game-hunt)", pointerEvents: "auto", ...ring }}>
      <span style={says.length * props.size * 0.7 <= props.width * 1.12 ? { whiteSpace: "nowrap" } : undefined}><Struck on={hushed > 0}>{says}</Struck></span>
      {/* The owner, 2026-12-21, of each of the three bosses: how its fight will turn stands here from turn 1, and lights up when this turn does it. As it comes in it is the other sentence alone (2026-12-23), and this one's place is kept. */}
      {later !== null && <span data-own-later="" data-waits={waits ? "" : undefined} data-turns={turns ? "" : undefined} style={{ opacity: waits ? 0 : 1, transition: waits ? undefined : "opacity calc(.4s * var(--pace, 1)) ease-out", margin: ".1em -.7em -.3em", padding: ".25em .7em .3em", borderTop: "1.6px solid var(--game-hunt)", borderRadius: "0 0 8px 8px", ...(turns ? { background: "var(--game-hunt)", color: "var(--ink)", fontWeight: 800 } : { color: "var(--game-hunt)" }) }}><Struck on={hushed > 0}>{later}</Struck></span>}
      {props.blind !== null && <Spent blind={props.blind} size={props.size} />}
      {count !== null && count.what !== "health to go" && (
        <span style={{ display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: "0 .5em", fontWeight: 800, whiteSpace: "nowrap", color: "var(--game-hunt)", fontVariantNumeric: "tabular-nums" }}>
          {count.of !== null && <Pips n={count.n} of={count.of} then={then ?? count.n} />}
          <span>
            <span data-own-count="">{count.n}</span>
            {then !== null && <span style={{ color: "var(--paper)" }}> → <span data-own-then="">{then}</span></span>}
            {count.of === null ? ` ${countWhat({ ...count, n: then ?? count.n })}` : ` of ${count.of}`}
          </span>
        </span>
      )}
    </span>
  );
}
const spentAny = (blind: BlindView): boolean => COLOURS.some((c) => blind.spent[c] > 0);
/** What she has spent on each colour this turn, under the rule that goes by it: the one that goes dark next turn is lit, as her lamp is. */
function Spent(props: { readonly blind: BlindView; readonly size: number }) {
  const { blind, size } = props;
  return (
    <span data-spent="" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: ".45em", fontWeight: 800, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
      {COLOURS.map((c) => {
        const [n, dark] = [blind.spent[c], blind.next.includes(c)];
        return (
          <span key={c} data-spent-on={c} data-dark={dark ? "" : undefined} style={{ display: "inline-flex", alignItems: "center", gap: ".2em", padding: "0 .4em", borderRadius: "1em", opacity: n === 0 ? 0.45 : 1, ...(dark ? { background: `var(--game-${c})`, color: "var(--ink)" } : { color: "var(--paper)" }) }}>
            <Glyph name={c} size={Math.round(size * 1.05)} />{n}
          </span>
        );
      })}
    </span>
  );
}
/** How much stronger a strike is for the arms round Maren. */
function Sleeve(props: { readonly n: number; readonly size: number; readonly of: string }) {
  return <Tag size={props.size} tone="strike" attrs={{ "data-sleeve-of": props.of }}><Glyph name="clasp" size={Math.round(props.size * 0.9)} />+{props.n}</Tag>;
}
/** On the strike's own arm, before its number: the next strike's comes right under that. */
const BAIT_AT: CSSProperties = { position: "absolute", right: "calc(100% + 3px)", top: "50%", translate: "0 -50%", pointerEvents: "none" };
const OVER_AT: CSSProperties = { position: "absolute", right: 0, bottom: "calc(100% + 3px)", pointerEvents: "none" };
/** A strike's number with a Dazzle on it. */
const LIT = { "data-lit": "" };
/** The squeeze and how hard it is, on the ring round Maren; beside it, with the working shown, what it takes of her: under it is her life. */
function Squeeze(props: { readonly lane: Lane; readonly light: LightAt | null; readonly size: number; /** How large that is written, null where the working is not shown. */ readonly math: number | null; readonly board: Board }) {
  const tip = useTip({ title: "Squeeze", line: withLine(`She squeezes you for ${props.lane.amount}. No guard stops it.`, aimSaid(props.light)) }, { page: THING.term(TERM.strikeIntent) });
  return (
    <span data-tip-clear="" data-lane={String(props.lane.ref)} data-comes="" style={{ position: "relative", display: "inline-flex", pointerEvents: "auto" }}>
      <Aimed of={props.lane.ref} light={props.light} tip={tip} reach={6}><Tag size={props.size} tone="strike" attrs={props.lane.lit ? LIT : undefined}>{props.lane.lit ? <Bead size={props.size} /> : props.light !== null && <BeadPlace size={props.size} />}<span data-strike-of={String(props.lane.ref)}>{props.lane.amount}</span><Turned lane={props.lane} board={props.board} /><Glyph name="clasp" size={Math.round(props.size * 0.86)} /></Tag></Aimed>
      <Brought lane={props.lane} board={props.board} size={Math.round(props.size * 0.8)} at={props.math === null ? BAIT_AT : OVER_AT} />
      {props.math !== null && (
        <span style={{ position: "absolute", right: "calc(100% + 3px)", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
          <Tag size={props.math} tone={props.lane.reaches > 0 ? "loss" : "plain"} field={VALUE.reaches(props.lane.ref)} attrs={WORKING}>{props.lane.reaches > 0 ? `−${props.lane.reaches}` : "0"}</Tag>
        </span>
      )}
    </span>
  );
}
function TailMark(props: { readonly h: Hunter; readonly size: number }) {
  const tip = useTip({ title: "Its tail", line: `${props.h.foe.intent?.parts.flatMap((p) => (p.part === "mech" && p.ev === "tail" ? [p.text] : [])).join(" ") ?? ""}. No guard stops it, and Dazzling it does not.`.replace(/^./, (x) => x.toUpperCase()) }, { page: THING.foe(props.h.foe.enemy as string) });
  return (
    <span {...tip} data-region="tail" style={{ pointerEvents: "auto" }}>
      <Tag size={props.size} tone="strike"><Glyph name="tail" size={Math.round(props.size * 1.05)} /></Tag>
    </span>
  );
}
/** The count as so many marks: those there are, those the plan adds (half lit) or takes (struck out), and those there might be. More than can be counted at a look are one bar. */
function Pips(props: { readonly n: number; readonly of: number; readonly then: number }) {
  const { n, of, then } = props;
  if (of > 15)
    return (
      <span aria-hidden="true" style={{ position: "relative", width: "8em", height: ".62em", borderRadius: 99, boxSizing: "border-box", border: "1.6px solid var(--game-hunt)", overflow: "hidden" }}>
        {([[then, "var(--game-glow)"], [n, "var(--game-hunt)"]] as const).map(([to, background]) => <span key={background} style={{ position: "absolute", inset: 0, width: `${(100 * to) / of}%`, background }} />)}
      </span>
    );
  return (
    <span aria-hidden="true" style={{ display: "inline-flex", gap: ".22em" }}>
      {Array.from({ length: of }, (_, i) => {
        const [has, will] = [i < n, i < then];
        return <span key={i} style={{ width: ".62em", height: ".62em", borderRadius: 99, boxSizing: "border-box", border: `1.6px solid ${has === will ? "var(--game-hunt)" : has ? LOSS : "var(--game-glow)"}`, background: has && will ? "var(--game-hunt)" : will ? "var(--game-glow)" : "transparent", transition: "background .25s" }} />;
      })}
    </span>
  );
}

/** How wide that second life is on a phone, in letters of its size: the word, the number, and a bar its notches can be counted on. */
const SECOND_W = 11.6;
/**
 * The life it has when it falls and rises: a second bar behind the first, dark and empty, with a notch for each of its kin
 * that stands, for it eats those as it rises (the owner, 2026-12-21). On a phone at the top of the water, off the kin that
 * crowd up to its life.
 */
function SecondBody(props: { readonly second: NonNullable<HunterView["second"]>; readonly rises: boolean; readonly size: number; readonly style: CSSProperties }) {
  const { health, each, now } = props.second;
  const kin = Math.round((now - health) / each);
  const tip = useTip({ title: `Rises again at ${now}`, line: `When its health is gone it eats its small ones and rises again, at ${health} and ${each} more for each still standing.` });
  const edge = props.rises ? "var(--game-glow)" : "var(--game-hunt)";
  return (
    <span {...tip} data-region="second-body" data-rises={props.rises ? "" : undefined} className="display" style={{ ...ROW, position: "absolute", boxSizing: "border-box", height: "1.7em", gap: ".4em", padding: "0 .7em 0 .6em", fontSize: props.size, background: "var(--ink)", color: "var(--paper)", borderStyle: "solid", borderColor: edge, borderWidth: "0 1.6px 1.6px", borderRadius: "0 0 .7em .7em", pointerEvents: "auto", ...props.style }}>
      <span style={{ fontWeight: 650, opacity: 0.9 }}>then</span>
      <span data-second-now="">{now}</span>
      <span aria-hidden="true" style={{ flex: "1 1 20px", minWidth: 20, height: ".62em", display: "flex", gap: 2 }}>
        <span style={{ flex: `${health} 0 0`, borderRadius: "99px 2px 2px 99px", border: `1.4px solid ${edge}`, background: PLATE.bar, opacity: 0.75 }} />
        {Array.from({ length: kin }, (_, i) => <span key={i} data-notch="" style={{ flex: `${each} 0 0`, borderRadius: 2, border: "1.4px solid var(--game-hunt)", background: "color-mix(in srgb, var(--game-hunt) 45%, var(--ink))" }} />)}
      </span>
    </span>
  );
}
