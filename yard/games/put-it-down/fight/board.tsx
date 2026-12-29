// The landing as it is drawn, and all the page asks of it (client/fight.tsx). The piano hangs between the two; beside each stands a ladder
// with the rungs that he, or she, has left, and a press on a rung, or a drag of the end, pulls the end down to that height. A pale piano
// shows where it will hang when the turn ends, pale people where they will be, and under each of the two stands what weighs on that end
// over what is there to hold it.

import { type CSSProperties, type PointerEvent, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { type Place, TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { isHere } from "../client/ahead.ts";
import { Alive } from "../client/alive.tsx";
import { type Painted, figureOf, painted, whole } from "../client/art.tsx";
import { IDLE, TALL, WIDE, afterOf, boxAt, chipAt, gladAt, grandAt, gripOf, hasten, holdAt, holdsOf, moverAt, play, settle, shadeAt } from "../client/moving.ts";
import { HUE, INK } from "../client/skin.tsx";
import { BAR_H } from "../client/parts.tsx";
import { DRAG_RUNG, type Fit, TAP, WHOLE } from "../client/phone.ts";
import { type Body, CLINGS, ENDS, type End, type Ev, type Fight, type Shown, PLACES, people, START, TIRE, TOP, breaksOf, heavierBy, gentlest, heldBy, heldNext, helpers, helpOf, hops, inLift, isLevel, isThing, kindOf, lowest, onFloor, over as endOf, playsIn, bitsOf, isRound, rest, slope, steep, timesFrom, turnOver } from "./beam.ts";
import { type Counted, countedIn, heldIn } from "./counts.ts";
import { asThrown, door, readKey, seatsHeld } from "./door.ts";
import { InPiano, Seats, Shuts, WouldOpen } from "./inside.tsx";
import { FACES, scenes } from "./scenes.ts";
import { type Outcome, type Outcomes, type Stuck, outcomesOf, stuckIn } from "./outcomes.ts";
import { type Means, type Slides, meansOf, slidesAt, willOf } from "./means.ts";
import { Skateboard, Things } from "./lid.tsx";
import { CORNER } from "./foes.ts";
import { PITCH, type RowOf, dotsIn, rowsIn } from "./scales.ts";
import { Blows } from "./blows.tsx";
import { Iron, Marks, blows } from "./marks.tsx";
import { Behind } from "./doors.tsx";
import { Cabin, Doors, Head, Hung, Stairs, StepSign } from "./lift.tsx";
import { APART, BESIDE, type Box, CHEEK, OVER, type Says, type Talk, talks, squeezed } from "./talks.ts";
import { BODY, CABIN, FOOT, LEG, LEGS, LEGS_UP, type Lay, type Pose, type Spot, THICK, type Two, cabinIn, hangsAt, lain, layIn, onLid, spotOf, stand, tilt, yOf } from "./moves.ts";

const named = (w: Body): string => `who-${w.uid}`;
/** Where one stands, sits or hangs while nothing moves; and where his feet would be for what he says to stand over him. */
const poseOf = (l: Lay, f: Pick<Fight, "who" | "lift"> & { readonly h: Two }, w: Body): Pose => (w.hung === true ? hangsAt(l, f, w, gripOf) : stand(spotOf(l, { ...f, h: lain(f) }, w)));
const saidAt = (p: Pose): { readonly x: number; readonly y: number } => p.said ?? p;
/** How high the sign stands of whoever is hit or hands a push on: on the piano's front, under his feet, for his numbers are over them; it lay on "106 \u2192 102" (12-24). On the floor it stands on his body, under what he says. */
const signAt = (w: Body, at: { readonly y: number }): number => (w.place >= 0 ? at.y + 36 : at.y - 0.7 * BODY);
/** How wide such a sign is with one head, in px, and where the one stands of whoever hands it on, `x` under the one he sends: clear of the signs of those who are hit. */
const SIGN = 74;
const handAt = (x: number, dir: -1 | 1, hits: readonly number[], q: number): number => hits.reduce((at, h) => ((h - at) * dir >= 0 && (h - at) * dir < SIGN * q + 4 ? h - dir * (SIGN * q + 4) : at), x);
/** A crate on the lid stands before the number of whoever hangs under it, so his words go clear of it ("344" was seen as "4", 12-24). None while nobody hangs. */
export const cratesOver = (l: Lay, f: Pick<Fight, "lift"> & { readonly h: Two }, who: readonly Body[]): readonly Box[] =>
  (who.some((w) => w.hung === true) ? who.filter((w) => isThing(w) && w.place >= 0) : []).map((w) => { const at = saidAt(poseOf(l, { ...f, who: [...who] }, w)), half = (looks(w, null).at(-1)?.p.w ?? BODY) / 2; return [at.x - half, at.y - BODY - over(w, null), at.x + half, at.y]; });
/** The boy, as it tips under him: he is in the air. */
const airs = (p: Pose, up: boolean): Pose => (up ? { ...p, y: p.y - 30 } : p);
/** Who stands in the cabin: whoever hangs from the end is seen there. */
const caged = (f: Fight): Body[] => inLift(f).filter((w) => w.hung !== true);
/** The people, as the hand knows them: from the feet to the top of the head, as they are painted. Whoever sits in the piano comes first, for the last of two who lie over each other takes the key. A box as high as their hips took a key at the legs and not at the face (a stranger, 12-23). */
export const placesOf = (f: Fight, r: Rect): readonly Place[] => {
  const all = [...f.who.filter((w) => w.inside !== undefined), ...f.who.filter((w) => !isThing(w) && w.inside === undefined)].map((w) => ({ w, at: saidAt(poseOf(layIn(r), f, w)), up: w.inside === undefined ? Math.max(0, over(w, null)) : over(w, null) }));
  // Whoever fell stands a third of himself from the next one: where two stand so close, each has the half of what is between them that is his.
  const half = (o: (typeof all)[number], dir: -1 | 1): number => Math.min(BODY / 2, ...(o.w.inside !== undefined ? [] : all.filter((x) => x.w.inside === undefined && Math.abs(x.at.y - o.at.y) < BODY / 2).map((x) => (x.at.x - o.at.x) * dir).filter((d) => d > 8).map((d) => d / 2)));
  return all.map((o) => ((left) => ({ name: named(o.w), rect: { x: o.at.x - left, y: o.at.y - BODY - o.up, w: left + half(o, 1), h: BODY + o.up }, says: kindOf(o.w).name }))(half(o, -1)));
};
/**
 * The two ends, for a key that asks which: each half of the landing is one, all the height of it. A box round each mover's hands, and then round his half of the lid, let a key go
 * home that lay over the end while the finger that held it was over the box (BRIEF 5.148). `table`: where a key can be let go, on the page.
 */
export const endsOf = (r: Rect, k: number, table: Rect, /** Of a key that is up and not dragged: how high the ends hang. A press takes it to the piano and to who stands on it, and not to the bare wall (a marker, 12-24). */ hang?: Two): readonly Place[] => ENDS.map((e) => ((l, mid) => {
  const wide = { x: e === 0 ? table.x : mid, w: e === 0 ? mid - table.x : table.x + table.w - mid }, says = e === 0 ? "his end" : "her end";
  if (hang === undefined) return { name: `end-${e}`, rect: { ...table, ...wide }, says };
  const half = [hang[e], (hang[0] + hang[1]) / 2], top = Math.max(table.y, (yOf(l, Math.max(...half)) - THICK - BODY) * k);
  return { name: `end-${e}`, rect: { ...wide, y: top, h: Math.min(table.y + table.h, (yOf(l, Math.min(...half)) + LEG) * k) - top }, says };
})(layIn(r), ((layIn(r).x[0] + layIn(r).x[1]) / 2) * k));
/** A strip of gold on the landing, by its middle: what takes the thing in the hand lies on one. */
export type Gold = { readonly x: number; readonly y: number; readonly w: number; readonly turn: number };
/**
 * Where a key can go, seen the moment it is taken up (BRIEF 5.148): under his feet, under the crate that would stand
 * there (`would`), under the seats it asks for (`seats`; null while none are marked on the lid), or along the whole lid. The open table was a dashed line at the edge of the page, and nobody saw it.
 */
export function goldAt(f: Pick<Fight, "who" | "lift"> & { readonly h: Two }, r: Rect, place: string, would: readonly Body[], seats: readonly number[] | null = null): readonly Gold[] {
  const l = layIn(r), under = ({ x, y, turn }: Spot, w = BODY): Gold => ({ x, y, w, turn });
  const seat = (l.x[1] - l.x[0]) / PLACES;
  if (place === TABLE && seats !== null && seats.length > 0) return seats.map((p) => under(onLid(l, f.h, p), seat * 0.9));
  if (place === TABLE) return [under(onLid(l, f.h, (PLACES - 1) / 2), Math.hypot(l.x[1] - l.x[0], yOf(l, f.h[1]) - yOf(l, f.h[0])))];
  if (place.startsWith("end-")) return would.length > 0 ? would.map((w) => under(spotOf(l, f, w))) : [under(onLid(l, f.h, place === "end-0" ? 0.25 : PLACES - 1.25))];
  // As wide as the seat he has, where all of them are marked: it lay over the ones beside it, and of those one is where he will stop.
  return f.who.filter((w) => named(w) === place).map((w) => under(poseOf(l, f, w), seats === null ? BODY : seat * 0.7));
}
/** What is done sends somebody home who would stay: where that is so the mark is another one. */
export const sendsHome = (f: Fight, act: string): boolean => Object.values(tried(f, act).left).includes(0);
/** The card a key of the fight plays, and the place it is let go on; null for a key that plays none. */
export function playOf(key: string): { readonly uid: string; readonly at: string } | null {
  const does = readKey(key);
  return does === null || !("uid" in does) ? null : { uid: does.uid, at: does.aim === null ? TABLE : /^e[01]$/.test(does.aim) ? `end-${does.aim.slice(1)}` : `who-${does.aim}` };
}

/**
 * The fight with the held act done (its key, or null for none), and what the turn's end would then do. `still`: no act is held, or it moves
 * nobody by itself, so that what it does is seen at the turn's end. `left`: what each wants when the act is done, and `later`: what the turn's end does to
 * him then, which stands apart from it and there whether anything is held or not. Both in one number were true of neither: SHOVE said 165, and the man had 153
 * when it was let go, for the widow plays only as the turn ends (a stranger, 12-24).
 */
export type Then = { readonly fight: Fight; readonly end: Fight; readonly still: boolean; readonly weigh: Extract<Ev, { t: "weigh" }> | null; readonly left: Readonly<Record<string, number>>; /** What takes it off each. */ readonly how: Readonly<Record<string, How>>; readonly later: Readonly<Record<string, Later>>; /** A push at one who has somebody right before him: he stays, and that one goes. */ readonly hands: Hands | null; /** Who would slide at this slope and does not, for somebody or a crate stands right before him. */ readonly stuck: readonly Stuck[]; /** What each crate that falls off would take off everybody. */ readonly crashes: readonly { readonly uid: string; readonly n: number }[]; /** WHO'S NEXT?: who gets on at once when this throw is let go, as the fight stands then; null where it does not go on. */ readonly goesOn: Fight | null };
/** Who is pushed, whom that sends instead of him, and which way. */
export type Hands = { readonly from: string; readonly to: string; readonly dir: -1 | 1 };
function handsOn(f: Fight, key: string | null, events: readonly Shown[]): Hands | null {
  const does = key === null ? null : readKey(key), aim = does !== null && "uid" in does ? f.who.find((w) => w.uid === does.aim) : undefined;
  const sent = events.map(({ ev }) => ev).find((ev): ev is Extract<Ev, { t: "slide" }> => ev?.t === "slide");
  return aim === undefined || aim.place < 0 || sent === undefined || sent.uid === aim.uid ? null : { from: aim.uid, to: sent.uid, dir: sent.dir };
}
/** What the turn's end does to him: `more` he wants it for what the widow plays, `tune` less for music that plays then, and what he wants after both. `helps`: it is what he carries that takes `tune` off him, and no music. */
export type Later = { readonly more: number; readonly tune: number; readonly left: number; readonly helps?: true };
/** `way`: so many places, times what one takes at that slope, for each time he slides. `hit`: what he loses besides, by whoever runs into him or falls on him, by a crate or a key. `tune`: what music takes: it stood under the sign of a hit, and somebody sent home by both was thought to go by the throw (a stranger, 12-24). */
export type How = { readonly way: string; readonly hit: number; readonly tune: number; /** What the hammer of this key takes off whoever sits in the piano. */ readonly hammer?: number; /** What he wants less because somebody at his end goes home. */ readonly after?: number; /** Who runs into him or falls on him, and whom he does it to: that number stood there with nobody's name on it, and a stranger could not foretell who runs into whom (12-24). */ readonly by: readonly string[]; /** He wakes by it, and wants it so much more for that. */ readonly cross?: number };
export function tried(f: Fight, key: string | null): Then {
  const act = key === null ? null : door.read(f, key);
  const done = act === null ? null : door.step(f, act);
  const then = done?.state ?? f, fight = done === null ? f : asThrown(done);
  const end = door.forecast(then);
  const log: Shown[] = [];
  turnOver(structuredClone(then), log);
  const weigh = log.map((m) => m.ev).find((e): e is Extract<Ev, { t: "weigh" }> => e?.t === "weigh") ?? null;
  const left: Record<string, number> = {};
  const lies = (g: Fight): string => JSON.stringify([g.h, g.who.map((w) => [w.uid, w.place, w.side, w.want])]);
  const still = fight === f || lies(fight) === lies(f);
  const how: Record<string, How> = {}, later: Record<string, Later> = {};
  for (const { ev } of (done?.events ?? []) as readonly Shown[]) if (ev !== null && "lost" in ev)
    for (const [uid, n] of Object.entries(ev.lost)) {
      const { way, hit, tune, by, hammer = 0, after = 0 } = how[uid] ?? { way: "", hit: 0, tune: 0, by: [] }, met = ev.t !== "slide" ? [] : uid === ev.uid ? Object.keys(ev.lost).filter((x) => x !== uid) : [ev.uid], plays = ev.t === "tell" && ev.music === true ? n : 0, his = ev.t === "slide" && uid === ev.uid ? ev.counts * ev.each * (ev.times ?? 1) + (ev.halved?.[uid] ?? 0) : 0, strikes = ev.t === "strike" ? n : 0, goes = ev.t === "tell" && ev.after !== undefined ? n : 0, half = ev.t === "slide" && uid === ev.uid && ev.halved?.[uid] !== undefined ? "\u00bd + " : "";
      how[uid] = { way: his === 0 ? way : `${way === "" ? "" : `${way} + `}${half}${(ev as Extract<Ev, { t: "slide" }>).counts} \u00d7 ${(ev as Extract<Ev, { t: "slide" }>).each}${((times) => (times === undefined ? "" : ` \u00d7 ${times}`))((ev as Extract<Ev, { t: "slide" }>).times)}`, hit: hit + n - his - plays - strikes - goes, ...(after + goes > 0 ? { after: after + goes } : {}), tune: tune + plays, ...(hammer + strikes > 0 ? { hammer: hammer + strikes } : {}), by: [...new Set([...by, ...met])] };
    }
  for (const { ev } of (done?.events ?? []) as readonly Shown[]) if (ev?.t === "wakes") for (const [uid, cross] of Object.entries(ev.more)) how[uid] = { ...(how[uid] ?? { way: "", hit: 0, tune: 0, by: [] }), cross };
  // What she plays now, because a key lets her, they all want it more for at once.
  if ((done?.events as readonly Shown[] | undefined)?.some(({ ev }) => ev?.t === "act" && ev.does === "play") === true) for (const w of fight.who) if (w.want > (f.who.find((x) => x.uid === w.uid)?.want ?? w.want)) how[w.uid] ??= { way: "", hit: 0, tune: 0, by: [] };
  for (const w of f.who) if (!isThing(w)) {
    const wants = (g: Fight): number => g.who.find((x) => x.uid === w.uid)?.want ?? 0, then = (left[w.uid] = wants(fight));
    if (then === 0) continue;
    const plays = fight.who.some((x) => x.uid === w.uid && x.inside !== undefined) ? 0 : log.filter(({ ev }) => ev?.t === "act" && ev.does === "play" && ev.uid !== w.uid).length, tune = log.reduce((n, { ev }) => n + (ev?.t === "tell" ? (ev.lost[w.uid] ?? 0) : 0), 0);
    if (plays > 0 || tune > 0) later[w.uid] = { more: playsIn(fight) * plays, tune, left: wants(end), ...(helpers(fight).some((x) => x.uid === w.uid) ? { helps: true as const } : {}) };
  }
  // The throw that wins sets the piano down at once: held, it hangs as the hand pulls it, as with every other throw (a stranger, 12-24), and the other end where the pull lets it hang: it was drawn level after a pull at that one (another, 12-28).
  const pull = /^lift:([01])=(\d+)$/.exec(key ?? ""), h: [number, number] | null = pull === null ? null : pull[1] === "0" ? [Number(pull[2]), rest(f)[1]] : [rest(f)[0], Number(pull[2])];
  return { fight: h !== null && endOf(fight) === "won" ? { ...fight, h, down: null } : fight, end, still, weigh, left, how, later, hands: handsOn(f, key, (done?.events ?? []) as readonly Shown[]), stuck: pull === null ? [] : stuckIn(f, fight), crashes: ((done?.events ?? []) as readonly Shown[]).flatMap(({ ev }) => (ev?.t === "tell" && ev.crash !== undefined ? [ev.crash] : [])), goesOn: fight === then ? null : then };
}

/** How high the painted piano is for its length (../art/grand.py): its lid is seen from a little over it. And the water on its lid, painted over it from its top edge down. */
const GRAND = 169 / 1656, WATER = 120 / 1656;
/** What moves with a hand that tries an end; what a moment of the fight moves is ../client/moving.ts. */
const tries = (glides: boolean): string => (glides ? "120ms ease-out" : "0ms");
export function Grand(props: { readonly l: Lay; readonly h: readonly [number, number]; readonly glide: string; readonly ghost?: boolean; readonly down?: boolean; /** What stands on it for good. */ readonly lid?: readonly string[]; readonly skate?: End | null; /** The cake slides off it. */ readonly falls?: boolean; readonly wet?: boolean }) {
  const { l, h } = props;
  const long = l.x[1] - l.x[0];
  const ink = props.down === true ? "var(--hot)" : INK.ivory;
  const keys = 52;
  return (
    <svg aria-hidden="true" {...(props.ghost === true ? {} : { "data-grand": "" })} width={long} height={THICK + 60} viewBox={`0 0 ${long} ${THICK + 60}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transformOrigin: `${long / 2}px ${THICK}px`, transform: grandAt(l, h), transition: `transform ${props.glide}`, pointerEvents: "none" }}>
      {props.ghost === true ? (
        <rect x={2} y={2} width={long - 4} height={THICK - 4} rx={6} fill={ink} fillOpacity={0.16} stroke={ink} strokeWidth={3} strokeDasharray="12 9" />
      ) : (
        <g className={IDLE.piano}>
          {LEGS.map((t) => <image key={t} href={whole("grand.leg")!} x={long * t - 16} y={THICK + LEG - 43} width={32} height={43} />)}
          {/* Who sits on it sits in the middle of its lid: the back of the lid goes on behind him. */}
          <image href={whole("grand")!} x={0} y={THICK - long * GRAND} width={long} height={long * GRAND} />
          {props.wet === true && whole("lid.wet") !== null && <image href={whole("lid.wet")!} x={0} y={THICK - long * GRAND} width={long} height={long * WATER} />}
          <Things lid={props.lid ?? []} long={long} leans={tilt(l, h)} k={h[1] - h[0]} falls={props.falls === true} />
          {props.skate != null && <Skateboard at={props.skate} long={long} />}
          {Array.from({ length: keys }, (_, i) => <rect key={i} x={36 * (long / 1656) + (i * (long - 72 * (long / 1656))) / keys} y={THICK - long * 0.0465} width={(long - 72 * (long / 1656)) / keys - 1} height={long * 0.031} rx={1.5} fill={INK.ochre} opacity={0} style={{ mixBlendMode: "multiply" }} data-ivory="" />)}
        </g>
      )}
    </svg>
  );
}

/** One of the two, flat for now. A picture of him takes the place of the drawing in the box, and the box goes on moving as it does. */
export function Mover(props: { readonly l: Lay; readonly e: End; readonly h: number; readonly glide: string }) {
  const { l, e, h } = props;
  const holds = holdsOf(e);
  if (holds.length > 0) {
    const at = holdAt(l, e, h);
    return <>{afterOf(e).map((it) => <div key={it.way} aria-hidden="true" data-glad={`${e}-${it.way}`} style={{ position: "absolute", left: 0, top: 0, width: it.p.w, height: it.p.h, pointerEvents: "none", zIndex: 1, transformOrigin: "50% 100%", transform: gladAt(l, e, 0, it), opacity: 0 }}><img src={it.p.url} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%" }} /></div>)}{holds.map((p, i) => <div key={i} aria-hidden="true" data-hold={`${e}-${i}`} style={{ position: "absolute", left: 0, top: 0, width: p.w, height: p.h, pointerEvents: "none", zIndex: 1, transformOrigin: `${p.hand![0]}px 100%`, transform: at.box[i], opacity: at.way === i ? 1 : 0, transition: `transform ${props.glide}` }}>{(at.way === i || isHere(p.url)) && <img className={IDLE.mover} src={p.url} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%", animationDelay: `${-1.3 * e}s` }} />}</div>)}</>;
  }
  const wide = WIDE[e], tall = TALL[e], x = 60;
  const now = moverAt(l, e, h);
  const d = `M${x - wide / 2} 44h${wide}l6 ${tall - 104}l-4 60h-${wide * 0.36}l-6 -44l-6 44h-${wide * 0.36}l-6 -60Z`;
  const place = { position: "absolute", left: 0, top: 0, pointerEvents: "none", zIndex: 1, transition: `transform ${props.glide}` } as const;
  return (
    <>
      <div aria-hidden="true" data-mover={e} style={{ ...place, width: 120, height: tall, transformOrigin: "50% 100%", transform: now.box }}>
        <svg className={IDLE.mover} width={120} height={tall} viewBox={`0 0 120 ${tall}`} style={{ display: "block", overflow: "visible", animationDelay: `${-1.3 * e}s` }}>
          <path d={d} fill={HUE[e]} />
          <circle cx={x} cy={24} r={e === 0 ? 18 : 20} fill={INK.skin} />
          <path d={`M${x - 20} 20q20 -34 40 0Z`} fill={INK.lacquer} />
        </svg>
      </div>
      <div aria-hidden="true" data-arm={e} style={{ ...place, width: 100, height: 14, borderRadius: 7, background: INK.linen, transformOrigin: "0 50%", transform: now.arm }} />
    </>
  );
}

/** What a pull to a rung does, in words: how much it takes off all of them, or how full the lift is then; and before it a house for each who goes home. */
export const Does = ({ is, size }: { readonly is: Outcome; readonly size: number }) => <>{Array.from({ length: is.home }, (_, i) => <Glyph key={i} name="home" size={size} />)}{is.wakes !== undefined && <Glyph name="wakes" size={size + 1} />}{is.fills === undefined ? `\u2212${is.off}` : is.fills.join("/")}</>;
/** Somebody goes home by it, or the lift goes down: gold. */
export const isGold = (is: Outcome | undefined): boolean => is !== undefined && (is.home > 0 || (is.fills !== undefined && is.fills[0] === is.fills[1]));
/** More in the lift than it takes, and it does not go: red, wherever that is said. */
export const tooFull = (is: Outcome | undefined): boolean => is?.fills !== undefined && is.fills[0] > is.fills[1];
/** The same on its rung. Where nobody slides the rung is bare. */
const OnRung = ({ is, at, high, gone, square }: { readonly is: Outcome; readonly at: string; readonly high: number; readonly gone: boolean; readonly square: ReactNode }) => ((gold, wide, /** As large as all of it fits: two who go home and a hundred were cut off at both ends (12-28). */ fits) => (
  <span data-does={at} className="display" style={{ position: "absolute", left: -wide, right: -wide, top: "50%", height: high - 1.5, transform: "translateY(-50%)", boxSizing: "border-box", borderRadius: 5, display: "flex", alignItems: "center", justifyContent: "center", gap: 2, fontSize: Math.min(18, fits), lineHeight: 1, whiteSpace: "nowrap", background: gold ? "var(--focus)" : gone ? INK.slab : INK.ivory, color: tooFull(is) ? (gone ? "color-mix(in srgb, var(--hot) 60%, black)" : "var(--hot)") : !gold && gone ? INK.ivory : INK.lacquer, border: `1px solid ${INK.lacquer}` }}>
    {square}<Does is={is} size={Math.min(16, fits)} />
  </span>
))(isGold(is), isGold(is) ? 8 : 2, Math.min(high * 0.84, (38 + (isGold(is) ? 16 : 4) - 2 * (is.home + (is.wakes === undefined ? 0 : 1) + (square === false ? 0 : 1))) / (is.home + (is.wakes === undefined ? 0 : 1) + 0.62 * (is.fills?.join("/") ?? `-${is.off}`).length + (square === false ? 0 : 0.8))));

/** His rungs, or hers, which are the health of both: whole ones, those that break when the turn ends, and broken ones. A press on one pulls the end down to where it is, broken or not. */
function Ladder(props: { readonly l: Lay; readonly e: End; readonly f: Fight; /** With what the hand tries. */ readonly now: Fight; /** This end can be put down on the floor. */ readonly floor: boolean; readonly end: Fight; readonly prefix: string; readonly look: (key: string | null) => void; readonly fit: Fit; /** The rungs that take this end while it is in the hand, and whether somebody goes home there. */ readonly takes: ReadonlyMap<number, boolean> | null; /** On a phone the ladder is pressed as a whole, and its rungs are laid out for a thumb (../client/rungs.tsx). */ readonly opens?: ((e: End) => void) | undefined; readonly waits: boolean; /** What a pull to each of them does; null while nobody can pull. */ readonly does: Outcomes | null }) {
  const { l, e, f, end, fit, opens } = props;
  const wide = opens === undefined ? 44 : 66, x = e === 0 ? l.x[0] - 78 - wide : l.x[1] + 78;
  return (
    <>
      {/* A shade behind them all: pale rungs before the pale rail of a stair could not be counted (a marker, 12-24). */}
      <div aria-hidden="true" data-ladder-ground={e} style={at({ x: x - 7, y: yOf(l, TOP) - 13, w: wide + 14, h: (TOP - 1) * l.u + 26 }, { zIndex: 1, borderRadius: 12, background: INK.lacquer, opacity: 0.42 })} />
      {Array.from({ length: TOP + 1 }, (_, i) => i).slice(props.floor ? 0 : 1).map((h) => {
        /** A rung under the cage pulls her end down to the cage, as the hand on it does. */
        const to = f.cage !== undefined && e === 1 ? Math.max(h, lowest(f, e)) : h, key = `${props.prefix}lift:${e}=${to}`;
        const gone = h > f.reach[e], goes = !gone && h > end.reach[e], home = props.takes?.get(h);
        /** By the cage, the rungs her end can go down: each lights a square. */
        const lights = f.cage !== undefined && e === 1 && h < START && h >= lowest(f, e);
        const square = lights && <span data-lights={h >= props.now.h[e] ? "soon" : ""} style={{ position: "absolute", left: "50%", top: "50%", width: 13, height: 13, margin: "-6.5px 0 0 -6.5px", boxSizing: "border-box", borderRadius: 3, background: h >= props.now.h[e] ? INK.lamp : INK.seam, border: `2px solid ${h >= props.now.h[e] ? INK.ivory : INK.dust}` }} />;
        const bar = <span style={{ position: "relative", display: "block", height: 8, borderRadius: 4, margin: "0 2px", background: home === true || h === 0 ? "var(--focus)" : gone ? "transparent" : goes ? "repeating-linear-gradient(90deg, var(--hot) 0 7px, transparent 7px 11px)" : INK.linen, border: gone ? `2px dashed ${INK.stone}` : `1px solid ${INK.lacquer}`, opacity: gone && !lights && home === undefined ? 0.35 : 1, ...(home === undefined ? {} : home ? { margin: "0 -5px" } : { boxShadow: "0 0 0 2px var(--focus)" }) }}>{square}</span>;
        const does = props.does?.at.get(`${e}=${h}`);
        if (opens !== undefined) return <span key={h} aria-hidden="true" data-rung={`${e}-${h}`} style={at({ x, y: yOf(l, h) - 4, w: wide, h: 12 }, { zIndex: 3, pointerEvents: "none" })}>{bar}</span>;
        return (
          <span key={h} data-rung={`${e}-${h}`} onPointerEnter={() => props.look(key)} onPointerLeave={() => props.look(null)} style={at({ x, y: yOf(l, h) - l.u / 2, w: 44, h: l.u }, { zIndex: 3, pointerEvents: "auto" })}>
            <ActionButton actionKey={door.read(f, `lift:${e}=${to}`) === null ? null : key} tip={null} label={`${e === 0 ? "His" : "Her"} end to ${h}`} style={{ width: "100%", height: "100%", minWidth: 0, minHeight: 0, padding: 0, border: "none", background: "transparent", boxShadow: "none" }}>
              {bar}
              {does !== undefined && <OnRung is={does} at={`${e}-${h}`} high={l.u} gone={gone} square={lights && <span style={{ width: 9, height: 9, borderRadius: 2, background: h >= props.now.h[e] ? INK.lamp : INK.seam, border: `1px solid ${INK.lacquer}` }} />} />}
            </ActionButton>
          </span>
        );
      })}
      {f.corner !== undefined && <ToMark x={e === 0 ? x - 22 : x + wide + 22} y={yOf(l, CORNER.mark)} e={e} f={f} fit={fit} soon={[props.now, end].some((g) => g.corner !== undefined && (g.corner.n > f.corner!.n || g.corner.been[e]))} />}
      {opens !== undefined && !props.waits && ((w) => <button type="button" data-control={`rungs-${e}`} aria-label={e === 0 ? "His rungs" : "Her rungs"} onClick={() => opens(e)} style={at({ x: x + wide / 2 - w / 2, y: yOf(l, TOP) - 14 / fit.k, w, h: (TOP - 1) * l.u + 28 / fit.k }, { zIndex: 3, pointerEvents: "auto", minWidth: 0, minHeight: 0, padding: 0, border: "none", background: "transparent", boxShadow: "none" })} />)(48 / fit.k)}
    </>
  );
}

/** On a phone a sign that is smaller than a finger takes one all the same: room round it, seen by nobody. In its own px, `w` by `h` of them drawn. */
const Room = ({ fit, w, h }: { readonly fit: Fit; readonly w: number; readonly h: number }) => {
  if (fit.k === 1) return null;
  const least = TAP / (fit.k * fit.q), [x, y] = [Math.max(0, (least - w) / 2), Math.max(0, (least - h) / 2)];
  return <span aria-hidden="true" style={{ position: "absolute", inset: `${-y}px ${-x}px`, pointerEvents: "auto" }} />;
};
/** Drawn larger again on a landing that is drawn small. */
const larger = (fit: Fit, origin: string): { readonly transform?: string; readonly transformOrigin?: string } => (fit.q === 1 ? {} : { transform: `scale(${fit.q})`, transformOrigin: origin });

/** What the landing says: a sign and its number, on a small plate. What it means is said where one points at it. */
const Plate = (props: { readonly hot?: boolean; readonly mark: object; readonly children: ReactNode }) => <span className="display" {...props.mark} style={{ display: "inline-flex", alignItems: "center", gap: 7, minHeight: 32, padding: "1px 11px", boxSizing: "border-box", borderRadius: 8, background: props.hot === true ? "var(--hot)" : INK.ivory, color: props.hot === true ? INK.ivory : INK.lacquer, fontSize: 22, lineHeight: 1.2, whiteSpace: "nowrap" }}>{props.children}</span>;

/** And so many more. */
const More = ({ n, wide }: { readonly n: number; readonly wide: number }) => <span className="display" data-more={n} style={{ width: wide, textAlign: "center", fontSize: 17, lineHeight: "20px", color: INK.lacquer }}>{`+${n}`}</span>;
/** What weighs on an end, over the strength there to hold it. A weight nobody holds is red. */
function Scale(props: { readonly l: Lay; readonly e: End; readonly weigh: Then["weigh"]; readonly f: Fight; /** The run ends here: it comes to the floor. */ readonly down: boolean; /** How much less strength there will be next turn, or more, under 0. */ readonly owes: number; /** From one square to the next. */ readonly pitch: number; readonly fit: Fit; /** The fight is won: it goes with the table. Of a lost one it stays, for it says what they could not carry. */ readonly goes: boolean }) {
  const { l, e, weigh, f, down, owes, pitch, fit } = props;
  const heavy = weigh?.heavy[e] ?? 0, up = weigh?.up[e] ?? 0;
  const held = weigh?.held[e] ?? (e === 0 && f.just.back > 0 ? 0 : f.arms[e]);
  const full = f.rules[e === 0 ? "his" : "hers"]!;
  const who = e === 0 ? "he" : "she", breaks = heavy - held;
  const tip = useTip({ title: e === 0 ? "His end" : "Her end", line: `${weigh?.rests === e ? "It stands on the floor, which carries it, with everybody there. " : ""}When the turn ends ${heavy - up} will weigh on it${up > 0 ? `, and ${up} more to take it up again, 1 for each rung it hangs low` : ""}. ${who === "he" ? "He" : "She"} can carry ${held}.${breaks > 0 ? (down ? ` That is ${breaks} too much, and no rung is left: it is put down, and the run is lost.` : ` That is ${breaks} too much, and ${((n) => (n === 0 ? "this turn no rung breaks" : n === 1 ? "a rung breaks" : `${n} rungs break`))(breaksOf(f, breaks))}.`) : ""}${owes === 0 ? "" : ` Next turn ${who} can carry ${heldNext(f, e, owes)}.`}` });
  const one = (key: string, mark: object, style: object) => <span key={key} {...mark} style={{ width: pitch * 20 / PITCH, height: pitch * 20 / PITCH, boxSizing: "border-box", ...style }} />;
  const row = dotsIn({ heavy, held, full }), w = pitch * row.n + 8;
  // What of hers is his: he holds her end too.
  const lent = e === 1 && f.just.one > 0 ? heldBy(f, 0) : 0;
  /** What whoever stands below carries of it, by his weight: gold, and square as a weight is. */
  const below = Math.min(held - lent, helpOf(f)[e]);
  /** A dot is what they have every turn, the other shape what a key or a crate adds. */
  const kinds = (of: End, n: number): { readonly of: End; readonly strength: boolean; readonly below?: true }[] => Array.from({ length: n }, (_, i) => ({ of, strength: i < (of === 0 && f.just.back > 0 ? 0 : f.arms[of]) }));
  const dots = [...kinds(e, held - lent - below), ...Array.from({ length: below }, () => ({ of: e, strength: false, below: true as const })), ...kinds(0, lent)];
  return (
    <div {...tip} {...(props.goes ? { "data-table": "" } : {})} data-scale={e} role="img" aria-label={`${e === 0 ? "His" : "Her"} end: ${heavy} weighs on it, ${held} to hold it`} style={at({ x: (e === 0 ? l.x[0] - 122 : l.x[1] + 122 - w) - (e === 0 ? 10 : 2), y: l.floor + 7, w: w + 12, h: 64 }, { zIndex: 3, boxSizing: "border-box", padding: e === 0 ? "7px 2px 7px 10px" : "7px 10px 7px 2px", background: INK.ivory, borderRadius: 12, boxShadow: `0 2px 0 ${INK.shade}`, display: "grid", gridTemplateRows: "22px 24px", gap: 4, pointerEvents: "auto", ...larger(fit, e === 0 ? "0 0" : "100% 0") })}>
      <span style={{ position: "absolute", top: 4, [e === 0 ? "left" : "right"]: w + 20, display: "flex", flexDirection: "column", alignItems: e === 0 ? "flex-start" : "flex-end", gap: 4 }}>
      {(breaksOf(f, heavy - held) > 0 || down) && <Plate hot mark={{ "data-sinks": e }}>{down ? <Glyph name="putdown" size={34} /> : <><Glyph name="health" size={22} />{`\u2212${breaksOf(f, heavy - held)}`}</>}</Plate>}
      {/* The number, for there is no room for so many dots: they lay over the other end's and over the count in the middle (12-24). */}
      {owes !== 0 && <Plate mark={{ "data-owes": e }}><Glyph name="next" size={22} />{heldNext(f, e, owes)}<span style={{ width: 16, height: 16, borderRadius: "50%", background: HUE[e] }} /></Plate>}
      </span>
      <span data-weights="" style={{ display: "flex", alignItems: "center", gap: pitch * 6 / PITCH, justifyContent: e === 0 ? "flex-start" : "flex-end" }}>{Array.from({ length: heavy }, (_, i) => one(`w${i}`, { ...(i < held ? {} : { "data-red": `${e}-${i - held}` }), ...(i < heavy - up ? {} : { "data-up": "" }) }, { ...(i < heavy - up ? {} : { clipPath: "polygon(50% 0, 100% 46%, 74% 46%, 74% 100%, 26% 100%, 26% 46%, 0 46%)" }), background: i < held ? INK.lacquer : "var(--hot)", borderRadius: 3, ...(i < held ? {} : { outline: `2px solid ${INK.ivory}` }) }))}</span>
      <span style={{ display: "flex", alignItems: "center", gap: pitch * 6 / PITCH, justifyContent: e === 0 ? "flex-start" : "flex-end" }}>{e === 1 && row.more > 0 && <More n={row.more} wide={2 * pitch} />}{Array.from({ length: row.more > 0 ? row.dots : Math.max(held, full) }, (_, i) => ((d) => one(`h${i}`, { "data-dot": i, ...(d?.below === true ? { "data-below": "" } : {}) }, { borderRadius: d?.below === true ? 4 : d?.strength === false ? "2px 2px 50% 50%" : "50%", background: d === undefined ? "transparent" : d.below === true ? "var(--focus)" : HUE[d.of], border: `3px solid ${d?.below === true ? INK.lacquer : HUE[d?.of ?? e]}`, opacity: d === undefined ? 0.4 : 1 }))(dots[i]))}{e === 0 && row.more > 0 && <More n={row.more} wide={2 * pitch} />}</span>
    </div>
  );
}

/** A picture of him in this moment: from when, and turned round or as it was painted. */
type Look = { readonly p: Painted; readonly from: number; readonly flip: boolean };
function looks(w: Body, ev: Ev | null, old?: Body, gone = false, ropes: -1 | 0 | 1 = 0): readonly Look[] {
  // The sailor on his knees, at his rope.
  if (ropes !== 0) return ((p) => (p === null ? [] : [{ p, from: 0, flip: FACES["stands"] !== ropes }]))(painted(`foe.${w.id}.ties`));
  const out: Look[] = [];
  for (const { from, ways, to } of scenes(w, ev, old, gone)) {
    // As he is first of what he was painted doing; but nobody is shown by a picture that is still on its way, for he was not to be seen at all then.
    const all = ways.filter((x) => painted(`foe.${w.id}.${x}`) !== null), way = [...all, "sits", "stands"].find((x) => ((p) => p !== null && isHere(p.url))(painted(`foe.${w.id}.${x}`))) ?? all[0], p = way === undefined ? figureOf(w.id, "sits", "stands") : painted(`foe.${w.id}.${way}`);
    if (p === null) return [];
    const flip = to !== 0 && way !== undefined && FACES[way] !== undefined && FACES[way] !== to, last = out.at(-1);
    if (last === undefined || last.p.url !== p.url || last.flip !== flip) out.push({ p, from, flip });
  }
  return out;
}
/** How wide a held key is on a phone, on the page. */
export const HELD = 62;
/** A cut-out stands with its feet in the middle of the box's foot, as large as it is. `flip`: it is turned round. */
const Cut = ({ p, flip = false, now, after }: { readonly p: Painted; readonly flip?: boolean; readonly now?: string | undefined; readonly after?: string }) => <img src={p.url} className={now} alt="" draggable={false} style={{ animationDelay: after, position: "absolute", left: BODY / 2 - (p.mid === undefined ? p.w / 2 : flip ? p.w - p.mid : p.mid), bottom: -3 - (p.low ?? 0), width: p.w, height: p.h, maxWidth: "none", transform: flip ? "scaleX(-1)" : undefined }} />;
/** How far his head is over the box he stands in, when the moment is over. */
const over = (w: Body, ev: Ev | null): number => (w.inside !== undefined ? LEGS_UP - BODY : Math.max(-46, ((p) => (p === undefined ? (isThing(w) ? BODY : FLAT) : p.h - (p.low ?? 0)))(looks(w, ev).at(-1)?.p) - BODY));
/** One who is not painted yet stands as a flat shape, as high as the others are. */
const FLAT = 168;
const Flat = ({ w }: { readonly w: Body }) => ((n) => <Art artKey={`foe/${w.id}`} w={n} h={n} fit="contain" style={{ position: "absolute", left: (BODY - n) / 2, bottom: 0, width: n, height: n }} />)(isThing(w) ? BODY : FLAT);

const Figure = ({ w, ev, old, gone = false, ropes = 0 }: { readonly w: Body; readonly ev: Ev | null; readonly old?: Body | undefined; readonly gone?: boolean; /** He holds on by his rope, to that side. */ readonly ropes?: -1 | 0 | 1 }) => <div className={isThing(w) ? undefined : IDLE.body} style={{ width: "100%", height: "100%", transformOrigin: "50% 100%", animationDelay: ((n) => `${-(n * 0.83) % 3.1}s, ${-(n * 3.7) % 11}s`)(Number(w.uid.slice(1))) }}>{((all) => {
  if (all.length === 0) return <Flat w={w} />;
  // Left alone he does something of his own now and then: a spoonful, the fan, a look at the watch.
  const does = ev === null && !gone && w.hung !== true && ropes === 0 && w.nap === undefined ? painted(`foe.${w.id}.${w.place >= 0 ? "sits" : "stands"}.waits`) : null, own = does !== null && isHere(does.url) ? does : null, after = `${-(Number(w.uid.slice(1)) * 2.9) % 9}s`;
  // The last of them is how he is when the moment is over; ../client/moving.ts shows each in its time.
  return <>{all.map((x, i) => <span key={i} data-from={x.from} data-tall={x.p.h - (x.p.low ?? 0)} style={{ position: "absolute", inset: 0, opacity: i === all.length - 1 ? 1 : 0, ...(w.nap !== undefined && i === all.length - 1 && painted(`foe.${w.id}.sleeps`) === null ? NODS : {}) }}><Cut p={x.p} flip={x.flip} now={own === null ? undefined : IDLE.rests} after={after} /></span>)}{own !== null && <Cut p={own} now={IDLE.waits} after={after} />}</>;
})(looks(w, ev, old, gone, ropes))}</div>;
/** Whoever is not painted asleep yet has nodded off as he sits or stands: dim, and leaning over. */
const NODS = { filter: "brightness(.72) saturate(.7)", transform: "rotate(9deg)", transformOrigin: "50% 100%" } as const;
/** Stands in for the painted landing of washing day (landings.ts `bg/fight/wash`): water on the floor, between the two and beside them. */
const Puddles = ({ l }: { readonly l: Lay }) => (
  <svg data-wet="" aria-hidden="true" style={{ position: "absolute", left: 0, top: l.floor - 30, width: "100%", height: 64, overflow: "visible", pointerEvents: "none" }}>
    {([[0.14, 96, 34], [0.42, 150, 20], [0.7, 118, 42], [1.13, 104, 26]] as const).map(([at, rx, y]) => <g key={at} transform={`translate(${l.x[0] + (l.x[1] - l.x[0]) * at} ${y})`}><ellipse rx={rx} ry={rx * 0.1} fill={INK.tile} opacity={0.45} /><ellipse cx={-rx * 0.2} cy={-rx * 0.02} rx={rx * 0.6} ry={rx * 0.05} fill={INK.ivory} opacity={0.7} /></g>)}
  </svg>
);
/** Washing day: soapy water runs off the piano, one drop after another. */
const Drops = ({ l, h }: { readonly l: Lay; readonly h: Two }) => ((url) => (url === null ? null : (
  <div data-drops="" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }}>
    <style>{"@keyframes pid-drop { 0% { transform: scale(.2); opacity: 0 } 12% { opacity: 1 } 55% { transform: scale(1) } 100% { transform: translateY(var(--pid-falls)) scale(1); opacity: 1 } }"}</style>
    {[0.07, 0.24, 0.41, 0.58, 0.79, 0.93].map((at, i) => ((x, y) => <img key={at} src={url} alt="" draggable={false} style={{ position: "absolute", left: x - 7, top: y, width: 14, height: 21, transformOrigin: "50% 0", ["--pid-falls" as string]: `${l.floor - y - 16}px`, animation: `pid-drop ${3.1 + 0.7 * (i % 3)}s cubic-bezier(.7,0,1,.6) ${-1.3 * i}s infinite` }} />)(l.x[0] + (l.x[1] - l.x[0]) * at, yOf(l, h[0] + (h[1] - h[0]) * at) + THICK / 2 - 4))}
  </div>
)))(whole("lid.drop"));
/** Whoever was left with it, and the crates, where each of them was, now that it stands on the floor: for the page after a lost run (../client/pages.tsx `Ends`). Who hung from its end stands beside it. */
export const Stay = ({ l, f }: { readonly l: Lay; readonly f: Pick<Fight, "who" | "lift"> }) => ((who) => who.map((w) => (
  <div key={w.uid} data-stays={w.id} style={{ position: "absolute", left: 0, top: 0, width: BODY, height: BODY, transformOrigin: "50% 100%", transform: boxAt(poseOf(l, { who, lift: f.lift, h: [0, 0] }, w)) }}><Figure w={w} ev={null} /></div>
)))(f.who.map(({ hung: _, ...w }) => w));
/** Bleached, with a pale line round him: he stands out before the painted wall and is not taken for one who is there. */
const PALE = `grayscale(.7) brightness(1.5) contrast(.7) drop-shadow(0 0 1px ${INK.ivory}) drop-shadow(0 0 2px ${INK.ivory})`;
/** Somebody where he will be, and as he will be, pale. */
const Pale = ({ w, pose }: { readonly w: Body; readonly pose: Pose }) => <div aria-hidden="true" data-pale="" style={{ position: "absolute", left: 0, top: 0, width: BODY, height: BODY, transformOrigin: "50% 100%", transform: boxAt(pose), opacity: 0.62, filter: PALE, pointerEvents: "none", zIndex: 1 }}>{((x) => (x === undefined ? <Flat w={w} /> : <Cut p={x.p} flip={x.flip} />))(looks(w, null)[0])}</div>;
/** One who is gone after this moment, and is still seen to go. */
const Goer = ({ w, ev }: { readonly w: Body; readonly ev: Ev | null }) => (
  <div aria-hidden="true" data-goer={w.uid} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2, visibility: "hidden" }}>
    <div data-shade={w.uid} style={SHADE} />
    <div data-box={w.uid} style={{ position: "absolute", left: 0, top: 0, width: BODY, height: BODY, transformOrigin: "50% 100%" }}><Figure w={w} ev={ev} gone={ev?.t === "go"} /></div>
  </div>
);
const SHADE = { position: "absolute", left: 0, top: 0, width: BODY, height: 12, borderRadius: "50%", background: INK.lacquer, opacity: 0.22, transformOrigin: "50% 50%" } as const;
const CHIP = { background: INK.ivory, color: INK.lacquer, borderRadius: 12, padding: "1px 10px", fontSize: 24, lineHeight: 1.15, whiteSpace: "nowrap" } as const;
const SUM = { display: "inline-flex", alignItems: "center", gap: 5, fontSize: 17, lineHeight: 1, padding: "0 8px 5px", whiteSpace: "nowrap" } as const;
/** It slopes, and not enough for him: the dots beside the slope over his head say how much more it takes. */
type Slope = Slides & { readonly now: number };
const holds = (s: Slope | null): boolean => s !== null && !s.hops && s.now > 0 && (s.now < s.at || s.now > s.to);
/** From which slope he slides, as dots that fill as it tips, or from which to which; or that a crate or somebody has to run into him, for he jumps as it tips. That he jumps stood there, and what does move him at the end of his box (12-24). */
const Slip = ({ s, dot = 9 }: { readonly s: Slope; readonly dot?: number }) => {
  if (s.hops) return <span data-slides="hops" style={{ display: "inline-flex", alignItems: "center", marginLeft: 5 }}><Glyph name="crate" size={20} /><Glyph name="hops" size={21} /></span>;
  const goes = s.now >= s.at && s.now <= s.to;
  return <span data-slides={s.at} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, marginLeft: 5, fontSize: 17, lineHeight: 1, whiteSpace: "nowrap", color: goes ? "var(--hot)" : INK.lacquer }}><Glyph name="slope" size={18} />{s.wet && <Glyph name="wet" size={13} style={{ marginLeft: -4, marginRight: -1 }} />}{s.to < Infinity ? `${s.at}\u2013${s.to}` : Array.from({ length: s.at }, (_, i) => <span key={i} style={{ width: dot, height: dot, boxSizing: "border-box", borderRadius: "50%", border: "2px solid currentColor", background: i < s.now ? "currentColor" : "transparent" }} />)}</span>;
};
const slipWide = (s: Slides | null, dot = 9): number => (s === null ? 0 : s.hops ? 46 : (s.wet ? 11 : 0) + (s.to < Infinity ? 52 : 23 + (dot + 3) * s.at));
/** His sign, with the weight that comes by it, or how much more the others will want it. */
const Sign = ({ m }: { readonly m: Means }) => m.glyph === "hammer" ? <><span data-next={m.more} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, padding: "0 7px 0 4px", borderRadius: 7, background: INK.lacquer, color: INK.ivory, fontSize: 22, lineHeight: 1.1 }}><Glyph name="hammer" size={21} />{m.more}</span>{m.ends !== undefined && <Glyph name={m.ends} size={24} />}</> : <><Glyph name={m.glyph} size={24} style={m.back ? { transform: "scaleX(-1)" } : {}} />{m.more !== undefined && <span className="display" style={{ fontSize: 18, lineHeight: 1 }}>{m.more}</span>}{Array.from({ length: m.weight }, (_, i) => <span key={i} style={{ width: 9, height: 9, borderRadius: 2, background: INK.lacquer }} />)}</>;
/** The sign of whoever the key in the hand is for: larger, on gold, where it stands. */
const bidOf = (m: Means) => ({ background: "var(--focus)", borderRadius: 8, boxShadow: `0 0 0 3px ${INK.lacquer}`, /* With so many squares beside each other there is no more room. */ transform: `scale(${m.weight > 2 ? 1.1 : 1.4})`, transformOrigin: "88% 100%", position: "relative", zIndex: 1 }) as const;
const signWide = (m: Means | null): number => (m === null ? 0 : m.glyph === "hammer" ? 35 + wideOf(String(m.more), 22) + (m.ends === undefined ? 0 : 27) : 24 + (m.more === undefined ? 0 : 25) + (m.weight > 0 ? 3 + m.weight * 12 : 0));
/** On a phone, where there is no line to spare for the words, so large is the sign beside his number that he stays where he is. The words made what he says a line higher than the room it was given, and its signs went under the next one's body and the bar's (12-24). */
const STAYS = 19;
/** What one says, out of his own mouth: that he wants it put down, and how much. */
const SAYS = { position: "relative", display: "flex", flexDirection: "column", alignItems: "center", background: INK.ivory, color: INK.lacquer, borderRadius: 14, boxShadow: `0 2px 0 ${INK.shade}` } as const;
/** From his mouth to what he says: `aside`, how far it was moved to a side; `up`, how far up; beside his head it comes out of its edge. */
function Tail({ at, q }: { readonly at: Talk; readonly q: number }) {
  if (at.beside * at.aside < 0) return <span aria-hidden="true" style={{ position: "absolute", [at.beside > 0 ? "left" : "right"]: Math.max(10, Math.min(at.w / q - 24, (Math.abs(at.aside) - BESIDE) / q - 6)), bottom: "calc(100% - 2px)", borderLeft: "6px solid transparent", borderRight: "6px solid transparent", borderBottom: `9px solid ${INK.ivory}` }} />;
  if (at.beside !== 0) return <span aria-hidden="true" style={{ position: "absolute", top: `calc(50% + ${Math.max(12 - at.h / q / 2, Math.min(at.h / q / 2 - 12, at.up / q))}px)`, [at.beside > 0 ? "right" : "left"]: "calc(100% - 2px)", marginTop: -6, borderTop: "5px solid transparent", borderBottom: "8px solid transparent", [at.beside > 0 ? "borderRight" : "borderLeft"]: `${13 + Math.abs(at.aside) / q}px solid ${INK.ivory}` }} />;
  const x = -at.aside / q, y = (OVER + 3 + at.up) / q, half = at.w / q / 2, foot = Math.max(-half + 16, Math.min(half - 16, x));
  return <svg aria-hidden="true" width="1" height="1" style={{ position: "absolute", left: "50%", top: "calc(100% - 2px)", overflow: "visible" }}><path d={`M${foot - 6} 0H${foot + 8}L${x} ${y}Z`} fill={INK.ivory} /></svg>;
}
/** From one letter to the next (the skin's `trackDisplay`, and what the signs between are wider): left out, a long sum was wider than its place and lay on the next one's (12-28). */
const TRACK = 0.05;
/** How wide and how high what one says stands, with its number, the sum under it, and the words over it. */
const wideOf = (says: string, size: number): number => [...says].reduce((n, c) => n + TRACK + (c === " " ? 0.26 : c === "→" ? 0.94 : c === "×" || c === "+" ? 0.6 : /[0-9]/.test(c) ? 0.6 : /[A-Z]/.test(c) ? 0.72 : 0.55), 0) * size;
/** How large a number is that somebody wears in the lift, and how wide it stands: with the number that will be left under it. */
const WORN = 20;
const worn = (want: number, left: number): number => 13 + Math.max(wideOf(String(want), WORN), left >= want ? 0 : left === 0 ? wideOf("→ ", 18) + 20 : wideOf(`→ ${left}`, 18));
/** How far to a side each wears his number, so that all of them stand whole beside each other in a cabin from `from` to `to`. */
function wears(all: readonly { readonly uid: string; readonly x: number; readonly w: number }[], from: number, to: number): ReadonlyMap<string, number> {
  const row = [...all].sort((a, b) => a.x - b.x), wide = row.reduce((n, o) => n + o.w + 2, -2);
  if (row.every((o, i) => i === 0 || o.x - o.w / 2 >= row[i - 1]!.x + row[i - 1]!.w / 2 + 1)) return new Map(row.map((o) => [o.uid, 0]));
  let at = Math.max(from, Math.min(to - wide, row.reduce((n, o) => n + o.x, 0) / row.length - wide / 2));
  return new Map(row.map((o) => { const x = at + o.w / 2; at += o.w + 2; return [o.uid, x - o.x]; }));
}
/** How many squares of the lift's sign he lights, at his feet: who makes the sum is what one looks for there, and his weight stood nowhere but in his box. */
const Lights = ({ n }: { readonly n: number }) => <span data-lights={n} aria-hidden="true" style={{ position: "absolute", left: "50%", bottom: -7, transform: "translateX(-50%)", display: "flex", gap: 2, padding: 3, borderRadius: 5, background: INK.lacquer }}>{Array.from({ length: n }, (_, i) => <span key={i} style={{ width: 11, height: 11, boxSizing: "border-box", borderRadius: 3, background: INK.lamp, border: `1.5px solid ${INK.ivory}` }} />)}</span>;
const STILL: Talk = { aside: 0, up: 0, beside: 0, w: 60, h: 30 };

function Person(props: { readonly w: Body; /** On a phone, where no sum stands under his number: it goes up because he wakes. "290 → 351" with a crate held beside him was not to be told (a new player, 12-28). */ readonly wakes: boolean; /** The crate that the key in the hand puts under an end: it is hardly there any more. */ readonly goesUnder: boolean; /** By the lift: his weight stands at his feet. */ readonly lights: boolean; readonly pose: Pose; readonly left: number; readonly will: string; readonly glide: string; /** What he means to do, if anything. */ readonly means: Means | null; /** The slope from which he slides, and how steep it is now. */ readonly slides: Slope | null; /** The gentlest slope that moves him now, for his tip. */ readonly grip: number; /** What takes it off him. */ readonly how: How | null; /** What the turn's end does to him then. */ readonly later: Later | null; /** What will be left stands under the number. */ readonly two: boolean; readonly ev: Ev | null; /** Where his words stand. */ readonly talk: Talk; /** He stands in the lift: he wears his number at his feet, so far to a side of them, that it stands beside the others' (`wears`). */ readonly inside: number | null; /** He before this moment. */ readonly old: Body | undefined; readonly fit: Fit; /** How far down the bar comes. */ readonly bar: number; /** Those on the lid sit too close for a number over each head: he wears his before him, so far to a side (`tight`). */ readonly worn: number | null; /** What is tried does something to him: what will be left is shown. */ readonly told: boolean; /** The key in the hand is for him, by what his sign says. */ readonly bid: boolean; /** The sailor holds on by his rope, to that side. */ readonly ropes: -1 | 0 | 1; /** A hit of his counts so many times, where it counts more than once. */ readonly blow: number | null; /** On a phone: there is something to read in the bar where his head comes up, so he stays behind it. */ readonly shy: boolean }) {
  const { w, pose, fit, bar } = props, { q } = fit;
  const k = kindOf(w);
  const tip = useTip({ title: k.name, line: w.inside !== undefined ? `Wants it ${w.want}. ${props.will}` : `Wants it ${w.want}. Weighs ${w.weight}${props.grip < 9 ? ` and slides from a slope of ${props.grip} on` : ""}. ${props.will}` }, { page: `e:${w.id}` });
  const glide = `transform ${props.glide}`;
  // On an end that is held high his head comes up over the bar at the top of the page, in front of it; what he says beside it stays under the bar.
  const head = pose.y - BODY - over(w, props.ev), high = w.place >= 0 && (q === 1 ? head : head - OVER - props.talk.up - props.talk.h) < bar, down = Math.max(0, bar + 4 - (head + CHEEK - props.talk.h / 2));
  /** It slopes, and he stays where he is. */
  const stays = holds(props.slides) && !props.told;
  // All the numbers are in front of all the people: the next one's body stood on the signs of who sat beside him (a phone, 12-24). One whose words are held up over another's says them
  // behind his, so that what points down to his head goes behind that one's number too; and a crate on the floor stands behind everybody. What flies (5, ../client/moving.ts) goes behind
  // every number that is worn or said over the lid or from under it, and a number that falls (9) before all of them. The bar is 7, and a key that is held or read stands over all of it (10).
  const own = props.inside !== null || props.worn !== null, behind = props.talk.up > 24 ? 1 : 0, [body, words] = props.worn !== null ? [2, 6] : own ? [2, 3] : w.inside !== undefined ? [1, 9 - behind] : w.place >= 0 ? [high && !isThing(w) && !props.shy ? 8 : 2, 9 - behind] : [isThing(w) ? 1 : 2, /* Under his face it stands where the signs of those who land beside him are, and over them. */ props.talk.beside * props.talk.aside < 0 ? 9 : (w.hung === true ? 6 : 4) - behind];
  return (
    <div data-body={w.uid} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {w.inside === undefined && <div aria-hidden="true" data-shade={w.uid} style={{ ...SHADE, transform: shadeAt(pose), transition: glide }} />}
      <div data-box={w.uid} style={{ position: "absolute", zIndex: body, left: 0, top: 0, width: BODY, height: BODY, transformOrigin: "50% 100%", transform: boxAt(pose), transition: glide, ...(props.goesUnder ? { opacity: 0.3 } : {}) }}>{w.inside !== undefined ? <InPiano w={w} falls={props.ev?.t === "in" && props.ev.uid === w.uid} /> : <Figure w={w} ev={props.ev} old={props.old} ropes={props.ropes} />}{props.lights && <Lights n={w.weight} />}</div>
      <div {...tip} data-chip={w.uid} style={{ position: "absolute", zIndex: words, left: 0, top: 0, width: BODY, height: BODY, transform: chipAt(pose), transition: glide, pointerEvents: "auto", display: "flex", justifyContent: "center", alignItems: "flex-start" }}>
        {!isThing(w) && props.inside !== null && props.means !== null && <span data-means={props.means.glyph} data-caged-says="" style={{ position: "absolute", left: BODY / 2, bottom: BODY + over(w, props.ev) - 26 + OVER, transform: `translateX(-50%)${q === 1 ? "" : ` scale(${q})`}`, transformOrigin: "50% 100%", width: 28, height: 26, borderRadius: 8, background: props.bid ? "var(--focus)" : INK.ivory, color: INK.lacquer, display: "grid", placeItems: "center" }}><Glyph name={props.means.glyph} size={21} style={props.means.back ? { transform: "scaleX(-1)" } : {}} /></span>}
        {!isThing(w) && props.inside !== null && (
          <span className="display" data-number={w.uid} style={{ ...CHIP, position: "relative", alignSelf: "flex-end", marginBottom: -34, padding: "1px 6px", fontSize: WORN, textAlign: "center", boxShadow: `0 2px 0 ${INK.shade}`, transform: `translateX(${props.inside}px)${q === 1 ? "" : ` scale(${q})`}`, transformOrigin: "50% 0" }}>
            {w.want}
            {props.told && <span style={{ display: "block", color: props.left < w.want ? "var(--hot)" : INK.lacquer, fontSize: 18 }}>{"→"} {props.left === 0 ? <Glyph name="home" size={20} style={{ verticalAlign: "-3px" }} /> : props.left}</span>}
            <span aria-hidden="true" data-was={w.uid} style={{ ...CHIP, position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", fontSize: WORN, opacity: 0 }} />
          </span>
        )}
        {!isThing(w) && props.worn !== null && (
          <span data-worn="" style={{ ...SAYS, position: "absolute", left: BODY / 2, bottom: WORN_AT, padding: "3px 5px", borderRadius: 11, transform: `translateX(calc(-50% + ${props.worn}px))` }}>
            {props.blow !== null && <Iron n={props.blow} x="calc(100% - 22px)" y="calc(100% - 9px)" size={34} />}
            {(!props.told || props.bid) && props.means !== null && <span data-means={props.means.glyph} style={{ display: "flex", alignItems: "center", gap: 3, height: 23, ...(props.bid ? { ...bidOf(props.means), padding: "0 4px" } : {}) }}><Sign m={props.means} /></span>}
            {!props.told && props.slides !== null && <span style={{ display: "flex", height: 18, marginLeft: -5 }}><Slip s={props.slides} dot={7} /></span>}
            <span className="display" data-number={w.uid} style={{ position: "relative", fontSize: 22, lineHeight: 1.1, whiteSpace: "nowrap" }}>{w.want}<span aria-hidden="true" data-was={w.uid} style={{ ...CHIP, position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", fontSize: 22, opacity: 0 }} /></span>
            {props.told && <span className="display" style={{ fontSize: 20, lineHeight: 1.1, whiteSpace: "nowrap", color: props.left < w.want ? "var(--hot)" : INK.lacquer }}>{"\u2192"} {props.left === 0 ? <Glyph name="home" size={20} style={{ verticalAlign: "-2px" }} /> : props.left}</span>}
            {props.told && props.how !== null && sumWide(props.how, 14) < WORN_MOST - 10 && <span data-how="" className="display" style={{ ...SUM, gap: 3, padding: 0, fontSize: 14, height: 18, color: "var(--hot)" }}><Sum how={props.how} size={14} /></span>}
            {props.later !== null && <AtEnd it={props.later} size={14} />}
          </span>
        )}
        {!isThing(w) && props.inside === null && props.worn === null && (
          <span data-tip-clear="" style={{ ...SAYS, position: "absolute", left: BODY / 2, bottom: BODY + over(w, props.ev) + (props.talk.beside === 0 ? props.talk.up - 26 + OVER : -26 - CHEEK - props.talk.h / q / 2 - down + props.talk.up), minWidth: 34, transform: `${props.talk.beside === 0 ? `translateX(calc(-50% + ${props.talk.aside}px))` : props.talk.beside > 0 ? `translateX(${BESIDE + props.talk.aside}px)` : `translateX(calc(-100% - ${BESIDE - props.talk.aside}px))`}${q === 1 ? "" : ` scale(${q})`}`, transformOrigin: props.talk.beside === 0 ? "50% 100%" : props.talk.beside > 0 ? "0 50%" : "100% 50%" }}>
            {props.blow !== null && <Iron n={props.blow} x="calc(100% - 26px)" y="calc(100% - 9px)" />}
            {(props.means !== null || props.slides !== null) && <span data-means={props.means?.glyph} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 3, height: 24, marginTop: 4, marginBottom: -2, padding: q === 1 ? "0 8px" : "0 6px" }}>{props.means !== null && (props.bid ? <span data-bid="" style={{ ...bidOf(props.means), display: "inline-flex", alignItems: "center", gap: 3, padding: "0 5px" }}><Sign m={props.means} /></span> : <Sign m={props.means} />)}{props.slides !== null && <Slip s={props.slides} />}</span>}
            <span className="display" data-number={w.uid} style={{ ...CHIP, padding: "1px 7px", position: "relative", ...(props.two ? { padding: "2px 7px 4px", fontSize: 22, lineHeight: 1, textAlign: "center" } : {}) }}>
              {props.two ? <>{w.want}<span style={{ display: "block", marginTop: 2, color: "var(--hot)", fontSize: 20 }}>{"→"} {props.left === 0 ? <Glyph name="home" size={20} style={{ verticalAlign: "-2px" }} /> : props.left}</span></> : props.told ? <>{w.want}<span style={{ color: props.left < w.want ? "var(--hot)" : INK.lacquer }}> {"→"} {props.wakes && props.left > 0 && <Glyph name="wakes" size={20} style={{ verticalAlign: "-3px", marginRight: 2 }} />}{props.left === 0 ? <Glyph name="home" size={24} style={{ verticalAlign: "-3px" }} /> : props.left}</span></> : w.want}
              {stays && fit.k !== 1 && <Glyph name="still" size={STAYS} title="Holds on" style={{ marginLeft: 4, verticalAlign: "-3px" }} />}
              <span aria-hidden="true" data-was={w.uid} style={{ ...CHIP, position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", opacity: 0 }} />
            </span>
            {props.told && props.how !== null && <span data-how="" className="display" style={{ ...SUM, color: "var(--hot)" }}><Sum how={props.how} size={17} /></span>}
            {props.later !== null && <AtEnd it={props.later} size={16} />}
            {stays && fit.k === 1 && <span data-holds="" className="display" style={SUM}>HOLDS ON</span>}
            <Tail at={props.talk} q={q} />
          </span>
        )}
      </div>
    </div>
  );
}

/** What takes it off him, and what comes on top: the places times the slope, what runs into him or falls on him, and what he wants it more for the music. */
const Sum = ({ how, size }: { readonly how: How; readonly size: number }) => <>{how.way}{how.hammer !== undefined && <><Glyph name="hammer" size={size + 3} style={{ marginLeft: how.way === "" ? 0 : size / 4 }} />{how.hammer}</>}{how.hit > 0 && <><Glyph name="hitBy" size={size + 3} style={{ marginLeft: how.way === "" ? 0 : size / 4 }} />{how.hit}</>}{how.after !== undefined && <><Glyph name="follows" size={size + 4} style={{ marginLeft: how.way === "" ? 0 : size / 4 }} />{how.after}</>}{how.tune > 0 && <span style={{ display: "inline-flex", alignItems: "center", gap: 2, marginLeft: how.way === "" && how.hit === 0 ? 0 : size / 4 }}><Glyph name="note" size={size + 2} />{how.tune}</span>}{how.cross !== undefined && how.cross > 0 && <span data-cross="" style={{ display: "inline-flex", alignItems: "center", gap: 2, marginLeft: size / 4, color: INK.lacquer }}><Glyph name="wakes" size={size + 4} />+{how.cross}</span>}</>;
const sumWide = (how: How, size: number): number => wideOf(how.way, size) + (how.hammer !== undefined ? size + 11 + wideOf(String(how.hammer), size) : 0) + (how.hit > 0 ? size + 11 + wideOf(String(how.hit), size) : 0) + (how.after !== undefined ? size + 12 + wideOf(String(how.after), size) : 0) + (how.tune > 0 ? size + 9 + wideOf(String(how.tune), size) : 0) + ((how.cross ?? 0) > 0 ? size + 11 + wideOf(`+${how.cross}`, size) : 0);
/** And what the turn's end does to him then, apart from it and behind a line: the sign of the next turn, so much more for what she plays, so much less for music, and the house where it sends him home. */
const AtEnd = ({ it, size }: { readonly it: Later; readonly size: number }) => <span data-later={it.left} className="display" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 3, height: size + 5, margin: "0 7px 3px", borderTop: `2px solid ${INK.bone}`, fontSize: size, lineHeight: 1, whiteSpace: "nowrap", color: INK.lacquer }}><Glyph name="next" size={size} />{it.more > 0 && <><Glyph name="plays" size={size + 1} />+{it.more}</>}{it.tune > 0 && <><Glyph name={it.helps === true ? "carries" : "note"} size={size + 1} />{"\u2212"}{it.tune}</>}{it.left === 0 && <Glyph name="home" size={size + 1} />}</span>;
const laterWide = (it: Later | undefined, size: number): number => (it === undefined ? 0 : 14 + size + (it.more > 0 ? size + 7 + wideOf(`+${it.more}`, size) : 0) + (it.tune > 0 ? size + 7 + wideOf(`+${it.tune}`, size) : 0) + (it.left === 0 ? size + 4 : 0));
/** Where on him such a number stands, from his feet up, and how wide it may be at most: no wider than from one who sits there to the next. */
const WORN_AT = 4, WORN_MOST = 78;
const wornWide = (w: Body, left: number | null, m: Means | null, s: Slides | null, later: Later | undefined): number => 12 + Math.max(24, laterWide(later, 14), wideOf(String(w.want), 22), left === null ? Math.max(signWide(m), slipWide(s, 7) - 5) : left === 0 ? wideOf("\u2192 ", 20) + 20 : wideOf(`\u2192 ${left}`, 20));

/** The least such a sign takes with its squares. */
const meansWide = (m: Means | null, slides: Slides | null): number => signWide(m) + slipWide(slides);

/** From whoever fell to the seat he gets on at: along the floor under the piano, and up at the other end. */
function Rounds(props: { readonly l: Lay; readonly now: Fight; /** Where they are seen to stand. */ readonly soon: Fight; readonly end: Fight }) {
  const { l, now, soon, end } = props, goes = now.stay.across === 0 ? [] : people(now).flatMap((w) => { const to = end.who.find((x) => x.uid === w.uid)?.place ?? -1; return w.fell === true && w.hung !== true && w.place < 0 && w.plan?.do === "on" && w.plan.end !== w.side && to >= 0 ? [{ w, to }] : []; });
  // They all take the one way along the floor, and from it each goes up to his own seat: four ways beside each other looked like a fence (12-24).
  const y = l.floor - 14, ways = ENDS.flatMap((e) => {
    const from = goes.filter(({ w }) => w.side === e), s = e === 0 ? 1 : -1, seats = from.map(({ to }) => onLid(l, now.h, to)).sort((a, b) => (b.x - a.x) * s);
    if (from.length === 0) return [];
    const starts = Math.min(...from.map(({ w }) => spotOf(l, soon, soon.who.find((x) => x.uid === w.uid && x.place < 0) ?? w).x * s)) * s + s * BODY * 0.36, far = seats[0]!;
    return [{ lines: [`M${starts} ${y}H${far.x - s * 14}Q${far.x} ${y} ${far.x} ${y - 14}V${far.y + 8}`, ...seats.slice(1).map((at) => `M${at.x} ${y}V${at.y + 8}`)], tips: seats.map((at) => `M${at.x - 15} ${at.y + 14}L${at.x} ${at.y - 6}L${at.x + 15} ${at.y + 14}Z`) }];
  });
  return goes.length === 0 ? null : <svg data-rounds={goes.map(({ w, to }) => `${w.uid}>${to}`).join(" ")} aria-hidden="true" width="1" height="1" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", zIndex: 1 }}>{ways.map(({ lines, tips }, i) => (
    <g key={i} strokeLinecap="round" strokeLinejoin="round"><path d={lines.join("")} fill="none" stroke={INK.lacquer} strokeWidth={10} /><path d={lines.join("")} fill="none" stroke="var(--focus)" strokeWidth={5} />{tips.map((d) => <path key={d} d={d} fill="var(--focus)" stroke={INK.lacquer} strokeWidth={3} />)}</g>
  ))}</svg>;
}
/** That end is taken up again for nothing: on the piano's front, there where it is taken. */
function Free(props: { readonly l: Lay; readonly e: End; readonly h: Two; readonly fit: Fit }) {
  const { l, e, fit } = props, { x, y, turn } = onLid(l, props.h, e === 0 ? 1.35 : PLACES - 2.35);
  const tip = useTip({ title: e === 0 ? "His end" : "Her end", line: "This turn it is taken up again for nothing, however low it hangs." });
  return <span {...tip} data-free={e} role="img" aria-label={`${e === 0 ? "his" : "her"} end is taken up for nothing`} className="display" style={{ position: "absolute", left: x, top: y + THICK / 2, transform: `translate(-50%, -50%) rotate(${turn}deg)${fit.q === 1 ? "" : ` scale(${fit.q})`}`, display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 11px 2px 7px", borderRadius: 9, background: "var(--focus)", color: INK.lacquer, border: `3px solid ${INK.lacquer}`, fontSize: 25, lineHeight: 1.15, whiteSpace: "nowrap", pointerEvents: "auto", zIndex: 3 }}><Glyph name="up" size={24} />0<Room fit={fit} w={62} h={35} /></span>;
}

/** Who is in the way of one who would slide. Pressed, it says so: a press on it opened his ladder (a new player on a phone, 12-28). */
function Stuck({ who, by, style }: { readonly who: Body; readonly by: Body; readonly style: CSSProperties }) {
  const tip = useTip({ title: kindOf(by).name, line: `Is in the way. ${kindOf(who).name} can't slide until that place is free.` });
  return (
    <span {...tip} data-stuck={who.uid} data-by={by.uid} role="img" aria-label={`${kindOf(by).name} is in the way`} style={style}>
      <span style={{ width: 34, display: "grid", placeItems: "center" }}><Glyph name="still" size={24} /></span>
      <span style={{ width: 34, height: 34, borderRadius: "50%", overflow: "hidden", background: INK.ivory, display: "grid", placeItems: "center" }}><Head id={by.id} size={34} /></span>
    </span>
  );
}
/** The crates that stand under an end and carry it. */
function Prop(props: { readonly l: Lay; readonly e: End; readonly h: number; readonly glide: string; /** The floor is won and the piano is put down: they are pushed out from under it first (../client/moving.ts). It came down through them, and they stood before its keys (a new player, 12-28). */ readonly out: boolean }) {
  const { l, e } = props, top = yOf(l, props.h);
  return <div data-prop={e} role="img" aria-label="a crate under it" style={at({ x: e === 0 ? l.x[0] + 34 : l.x[1] - 116, y: top, w: 82, h: l.floor - top }, { transition: `top ${props.glide}, height ${props.glide}`, pointerEvents: "none", zIndex: 1, opacity: props.out ? 0 : 1, background: `url("${whole("foe.crate.sits")!}") 50% 100% / 100% auto repeat-y` })} />;
}
/** How steeply it slopes, which is what each place takes off whoever slides; or that it is level. */
function Level(props: { readonly l: Lay; readonly f: Fight; /** A key asks for level. */ readonly asked: boolean; readonly fit: Fit }) {
  const { l, f, fit } = props, is = slope(f) === 0, n = Math.abs(slope(f));
  const tip = useTip(is ? { title: "Level", line: "Both ends hang equally high. Nobody slides." } : { title: `Slope ${n}`, line: `One end hangs ${n} higher than the other. ${f.corner !== undefined && isLevel(f) ? "So it hangs here while nobody pulls: whoever can't hold on is at the lower end already, and loses nothing by it." : `Whoever slides loses ${n} for each place he goes.`}` });
  // Level is what one sees; it is said only while a key asks for it.
  if (is && !props.asked) return null;
  return (
    <span {...tip} data-table="" data-level={is ? "yes" : "no"} role="img" aria-label={is ? "level" : `slope ${n}`} className="display" style={{ position: "absolute", left: (l.x[0] + l.x[1]) / 2, top: yOf(l, (f.h[0] + f.h[1]) / 2) + LEG + 4, transform: `translateX(-50%)${fit.q === 1 ? "" : ` scale(${fit.q})`}`, transformOrigin: "50% 0", display: "inline-flex", alignItems: "center", gap: 7, padding: "2px 13px", borderRadius: 8, background: is && props.asked ? INK.ochre : INK.ivory, color: INK.lacquer, fontSize: 24, lineHeight: 1.2, whiteSpace: "nowrap", pointerEvents: "auto", zIndex: 1 }}>
      <Glyph name={is ? "even" : "slope"} size={26} style={slope(f) > 0 ? { transform: "scaleX(-1)" } : {}} />{is ? null : n}<Room fit={fit} w={52} h={33} />
    </span>
  );
}

/** What stands under the middle of the piano, for it is both ends': one plate beside the other. */
/**
 * How far in what is said under an end reaches (`Scale`): with eleven weights on hers and the sign of the next turn before them it lay over the count in the middle, and
 * neither was to be read (12-24).
 */
const rowsOf = (l: Lay, weigh: Then["weigh"], f: Fight, owe: Two, q: number): { readonly pitch: number; readonly between: readonly [number, number] } => {
  const row = (e: End): RowOf => {
    const heavy = weigh?.heavy[e] ?? 0, held = weigh?.held[e] ?? f.arms[e];
    return { n: dotsIn({ heavy, held, full: f.rules[e === 0 ? "his" : "hers"]! }).n, sign: Math.max(breaksOf(f, heavy - held) > 0 ? 84 : 0, owe[e] === 0 ? 0 : 92) };
  };
  const [from, to] = [l.x[0] - 132, l.x[1] + 132], { pitch, wide } = rowsIn((to - from) / q, [row(0), row(1)]);
  return { pitch, between: [from + q * wide[0], to - q * wide[1]] };
};
/**
 * On a phone, and wherever there is no room for it between the two, it stands a row higher, on the floor over the scales, where the sign of the slope over it leaves room: three counts lay under what is said under both ends, and none
 * of the five was to be read (a stranger's whole run, 12-24).
 */
const lifted = (l: Lay, h: number, q: number): number => Math.max(0, Math.min(69, l.floor + 73 - (yOf(l, h) + LEG + 4 + 33 * q + 3 + 32 * q)));
/**
 * `between`: where what is said under his end and under hers leaves off. It stands in the middle, or as near it as there is room. With an end pulled deep there is none on a phone, neither in the row nor over it, and the signs of
 * the broken rungs lay on it (a new player, 12-28): then it stands beside the sign of the slope.
 */
const Middle = ({ l, fit, many, h, between: [from, to], children }: { readonly l: Lay; readonly fit: Fit; readonly many: number; /** How high the middle of the piano hangs. */ readonly h: number; readonly between: readonly [number, number]; readonly children: ReactNode }) => ((half, up, beside) => (
  <div data-table="" style={{ position: "absolute", left: beside ? (l.x[0] + l.x[1]) / 2 + 60 * fit.q + half : up > 60 ? (l.x[0] + l.x[1]) / 2 : from + 2 * half > to ? (from + to) / 2 : Math.min(to - half, Math.max(from + half, (l.x[0] + l.x[1]) / 2)), top: beside ? yOf(l, h) + LEG + 4 + 33 * fit.q - 32 : l.floor + 41 - up, transform: `translateX(-50%)${fit.q === 1 ? "" : ` scale(${fit.q})`}`, transformOrigin: "50% 100%", display: "flex", gap: 8, zIndex: 2 }}>{children}</div>
))(35 * many * fit.q, fit.q !== 1 || from + 70 * many > to ? lifted(l, h, fit.q) : 0, fit.q !== 1 && from + 70 * many * fit.q > to && lifted(l, h, fit.q) < 62);
/** How much there was in this fight of what a key of the deck counts: its sign and the number (counts.ts). */
function CountPlate({ c }: { readonly c: Counted }) {
  const tip = useTip({ title: c.title, line: c.line });
  return <span {...tip} data-count={c.what} role="img" aria-label={c.title} style={{ pointerEvents: "auto" }}><Plate mark={{}}><Glyph name={c.glyph} size={22} />{(c.what === "slide" || (c.what === "heavy" && c.n !== null)) && "+"}{c.what === "next" && c.n !== null && "\u00d7 "}{c.n}{c.first !== undefined && <span data-first={c.first ? "made" : ""} style={{ width: 15, height: 15, boxSizing: "border-box", borderRadius: "50%", border: `3px solid ${INK.lacquer}`, background: c.first ? INK.ochre : "transparent" }} />}</Plate></span>;
}
const tires = (f: Fight): "now" | "next" | null => (f.turn > 1 && (f.turn - 1) % TIRE === 0 ? "now" : f.turn % TIRE === 0 ? "next" : null);
/** The turn before the piano grows heavier, and the turn it has: nobody noticed it, and it cost a stranger a run (12-23). */
function Tires({ f }: { readonly f: Fight }) {
  const when = tires(f), now = when === "now";
  const tip = useTip({ title: "The piano grows heavier", line: `${now ? "From this turn on" : "From the next turn on"} it weighs 1 more at each end. It does so every ${TIRE} turns: their arms tire.` });
  if (when === null) return null;
  return <span {...tip} data-tires={when} role="img" aria-label={`1 more weight at each end ${now ? "from this turn on" : "from the next turn on"}`} style={{ pointerEvents: "auto" }}><Plate mark={{}}>{!now && <Glyph name="next" size={22} />}<span style={{ width: 18, height: 18, borderRadius: 3, background: INK.lacquer }} />+1</Plate></span>;
}
/** By the cage: how much heavier the piano is by now at each end, for having been taken up there, and what one more ride makes of it. It is that much heavier for good, and that was said in words alone. `rides`: how many there will have been as the turn ends. */
function Ridden({ f, rides }: { readonly f: Fight; readonly rides: number }) {
  const each = heavierBy(f), is = f.cage!.n * each, will = rides * each;
  const tip = useTip({ title: `The piano weighs ${is} more at each end`, line: `Each time the lift takes her end up it weighs ${each} more, for the rest of the fight, whether by one rung or by five.` });
  return <span {...tip} data-ridden={`${is}-${will}`} role="img" aria-label={`The piano weighs ${is} more at each end${will > is ? `, and ${will} when this turn ends` : ""}`} style={{ pointerEvents: "auto" }}><Plate mark={{}}><Stairs size={22} /><span style={{ width: 18, height: 18, borderRadius: 3, background: INK.lacquer }} />+{is}{will > is && <span style={{ color: "var(--hot)" }}>{"\u2192"} +{will}</span>}</Plate></span>;
}

/** What stands over the piano when the last of them has gone home, and how far down. */
const WON = "ALL GONE HOME", ROUND = "ROUND THE CORNER";
/** The corner of floor 26, on each ladder: the rung that end has to come down to. Gold once it has been there; with both it comes round a bit. */
function ToMark({ x, y, e, f, soon, fit }: { readonly x: number; readonly y: number; readonly e: End; readonly f: Fight; /** With what the hand tries, or as this turn ends. */ readonly soon: boolean; readonly fit: Fit }) {
  const been = f.corner!.been[e];
  const tip = useTip({ title: "The mark", line: `${been ? `${e === 0 ? "His" : "Her"} end has been down here.` : `Bring ${e === 0 ? "his" : "her"} end down to here, or lower.`} When both ends have been at their marks, it comes round a bit.` });
  return (
    <span {...tip} data-mark={e} data-been={been ? "yes" : soon ? "soon" : "no"} role="img" aria-label={`mark, ${been ? "been there" : "not yet"}`} style={at({ x: x - 15, y: y - 15, w: 30, h: 30 }, { zIndex: 3, pointerEvents: "auto", boxSizing: "border-box", borderRadius: "50%", display: "grid", placeItems: "center", background: been || soon ? INK.lamp : INK.ivory, color: INK.lacquer, border: `3px ${soon && !been ? "dashed" : "solid"} ${INK.lacquer}`, transform: fit.q === 1 ? "none" : `scale(${fit.q})` })}><Glyph name="corner" size={19} /></span>
  );
}
/** How far round it is: the two flights from above and the piano between them, pale as it will lie; and a square for each bit. */
function Bits({ f, now, end }: { readonly f: Fight; readonly now: Fight; readonly end: Fight }) {
  const of = bitsOf(f), is = f.corner!.n, will = Math.max(now.corner!.n, end.corner!.n), left = of - is;
  const tip = useTip({ title: "The corner", line: `The stairs are too narrow to turn, and one end lies on the next flight. Each time both ends have been down at their marks, in one turn or in several, it comes round a bit, and then the other end lies higher. After ${left} more it is round, and the fight is won. It is won too when all of them have gone home.` });
  /** From above: in the lower flight, across the corner, in the upper one. */
  const lies = (n: number, pale: boolean) => ((p) => <rect key={pale ? "will" : "is"} x={-15} y={-5} width={30} height={10} rx={2.5} fill={pale ? "none" : INK.lacquer} stroke={INK.lacquer} strokeWidth={pale ? 1.6 : 0} strokeDasharray={pale ? "3 2" : undefined} style={{ transform: `translate(${17 + 16 * Math.sin((p * Math.PI) / 2)}px, ${33 - 16 * (1 - Math.cos((p * Math.PI) / 2))}px) rotate(${-90 * p}deg)`, transition: "transform 600ms ease-in-out" }} />)(n / of);
  return (
    <span {...tip} data-bits={`${is}/${of}`} role="img" aria-label={`${is} of ${of} round the corner`} style={{ pointerEvents: "auto" }}>
      <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 46, padding: "0 12px 0 6px", boxSizing: "border-box", borderRadius: 8, background: INK.ivory }}>
        <svg width={44} height={42} viewBox="0 0 48 46" aria-hidden="true" style={{ overflow: "visible" }}>
          <path d="M1 44H44V1" fill="none" stroke={INK.lacquer} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M1 22H22V1" fill="none" stroke={INK.lacquer} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
          {will > is && lies(will, true)}{lies(is, false)}
        </svg>
        {Array.from({ length: of }, (_, i) => <span key={i} data-bit={i < is ? "is" : i < will ? "soon" : ""} style={{ width: 17, height: 17, boxSizing: "border-box", borderRadius: 4, border: `2px ${i >= is && i < will ? "dashed" : "solid"} ${INK.lacquer}`, background: i < will ? INK.lamp : "transparent" }} />)}
      </span>
    </span>
  );
}
const wonAt = (l: Lay, bar: number): number => Math.max(bar + 12, l.floor - TOP * l.u - LEG - THICK - 96);
/** How far down the painted landing its floor begins, and how wide it is for its height. */
const GROUND = { from: 0.7, wide: 16 / 9 } as const;
/** The landing as it is painted, set so that its floor begins where theirs does; under it the floor goes on. What moves in it (../client/alive.tsx) knows its picture by the key. */
function Landing(props: { readonly l: Lay; readonly w: number; readonly picture: string }) {
  const url = whole(props.picture.replaceAll("/", "."));
  if (url === null) return null;
  const { l, w } = props, h = w / GROUND.wide;
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: w, height: 2000, overflow: "hidden", pointerEvents: "none", background: INK.floor }}>
      <img src={url} alt="" draggable={false} style={{ position: "absolute", left: 0, top: l.floor - GROUND.from * h, width: w, height: h, maxWidth: "none" }} />
      <Alive picture={props.picture} w={w} h={h} style={{ top: l.floor - GROUND.from * h }} />
      {/* Its last strip is let into the floor that goes on under the hand, and the hand's end of the floor lies in the shade. */}
      <div style={{ position: "absolute", left: 0, top: l.floor + (1 - GROUND.from) * h - 90, width: w, height: 90, background: `linear-gradient(transparent, ${INK.floor})` }} />
      <div style={{ position: "absolute", left: 0, top: l.floor + 40, width: w, height: 340, background: `linear-gradient(transparent, ${INK.shade})`, opacity: 0.55, mixBlendMode: "multiply" }} />
    </div>
  );
}
/** What the piano and the two throw on the floor under them: fainter the higher it hangs. */
const Under = ({ l, f }: { readonly l: Lay; readonly f: Fight }) => (
  <>
    <div aria-hidden="true" data-under="" style={{ position: "absolute", left: l.x[0] - 10, top: l.floor - 22, width: l.x[1] - l.x[0] + 20, height: 26, borderRadius: "50%", background: INK.shade, opacity: 0.62 - 0.045 * (f.h[0] + f.h[1]) / 2, filter: "blur(5px)", mixBlendMode: "multiply", pointerEvents: "none" }} />
    {ENDS.map((e) => <div key={e} aria-hidden="true" data-under="" style={{ position: "absolute", left: l.x[e] + (e === 0 ? -104 : 0), top: l.floor - 10, width: 104, height: 16, borderRadius: "50%", background: INK.shade, opacity: 0.6, filter: "blur(3px)", mixBlendMode: "multiply", pointerEvents: "none" }} />)}
  </>
);

export function Board(props: { readonly shown: Shown; /** Takes the layer, as large as the page, that the line of an arrow is drawn in: over the people and under their numbers. It ran over the very number it was about (two new players on a phone, 12-28). */ readonly line?: (el: HTMLElement | null) => void; /** The run is over with this fight, and the page says in its own words how (client/index.tsx `over`). */ readonly ends?: boolean; /** What a card that is held would put there, at one end or the other, while neither is chosen. */ readonly maybe?: readonly Body[]; /** The seats that count for the key in the hand; null while none that speaks of them is held (door.ts `seatsOf`). */ readonly seats?: readonly number[] | null; /** Whom the key in the hand is for by the signs over their heads, and what each says. */ readonly bids?: ReadonlyMap<string, Means> | null; /** What the key in the hand would leave, of one that can go only one way: as it is taken up, before it is over anything. */ readonly taken?: Fight | null; /** `tried`, while the player can act. */ readonly then: Then | null; readonly rect: Rect; /** The painted landing behind them, by its key (landings.ts). */ readonly picture: string; readonly glides: boolean; readonly prefix: string; readonly look: (key: string | null) => void; readonly press: (key: string) => void; /** On a phone: how small it is drawn, in a page so large in its own px, how far down the bar comes and what of the bar has nothing in it, and what a press on a ladder or an end opens. */ readonly phone?: { readonly fit: Fit; readonly page: { readonly w: number; readonly h: number }; readonly bar: number; readonly free: readonly [number, number]; readonly opens: (e: End) => void } }) {
  const { phone } = props, fit = phone?.fit ?? WHOLE, { q } = fit, bar = phone?.bar ?? BAR_H;
  const { fight: f, ev } = props.shown;
  const l = layIn(props.rect), won = (ev?.t === "go" || ev?.t === "lift") && ev.last === true;
  const { then } = props;
  const now = then?.fight ?? f, taken = props.taken ?? now;
  const end = then?.end ?? f;
  const glide = tries(props.glides);
  // The moment before this one: from there everything moves.
  const seen = useRef<{ shown: Shown; was: Fight | null; h: Two; drawn: Two }>({ shown: props.shown, was: null, h: now.h, drawn: now.h });
  if (seen.current.shown !== props.shown) seen.current = { shown: props.shown, was: seen.current.shown.fight, h: now.h, drawn: seen.current.h };
  seen.current.h = now.h;
  const { was, drawn } = seen.current;
  const goers = was === null || ev === null ? [] : was.who.filter((w) => f.who.every((x) => x.uid !== w.uid));
  const k = speedFactor[useSnap().shell.settings.speed];
  const { replayer } = useStore();
  // A press quickens what is under way, not only what comes after it.
  useEffect(() => replayer.onPress?.(({ by }) => hasten(by)), [replayer]);
  const root = useRef<HTMLDivElement>(null), air = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (ev === null) settle();
    else if ((was !== null || ev.t === "arrives") && k > 0) play({ root: root.current!, air: air.current!, l, was: was ?? f, drawn, shown: props.shown, pace: k, quick: replayer.progress()?.rate ?? 1, q, glides: props.glides, bar, notice: props.glides || (!won && people(f).some((w) => w.want > 0)) ? null : { x: (root.current!.offsetWidth || 1e4) / 2, top: wonAt(l, bar), half: (wideOf(isRound(f) ? ROUND : WON, 44) + 80) / 2, high: 82 } });
  }, [props.shown]);
  const drawnNow = now === f ? f : { ...f, h: now.h };
  /** With a key in the hand the rungs say what they would do after it; while an end is held, what they did before: that is what one chooses from. */
  const pulls = now.tips < f.tips, asks = pulls ? f : taken, does = useMemo(() => (then === null ? null : outcomesOf(asks)), [then === null, asks]);
  const stuck = pulls ? (then?.stuck ?? []) : (does?.blocked ?? []);
  /** How near to the piano's end the words of whoever stands on the landing may come: over the ladder, and not over the mover's head; on a phone over that too. */
  const past = phone === undefined ? 100 : 6;
  const leaves = (w: Body): number => then?.left[w.uid] ?? w.want;
  /** What is tried, or what comes at the turn's end, does something to him. */
  const told = (w: Body): boolean => then?.how[w.uid] !== undefined && leaves(w) !== w.want;
  /** A push goes through whoever sits close, to the last of them, and each leans on the next while the key is held: two new players let it go on one, saw another fly, and the sign under the lid told neither of them why (12-28). */
  const leans = (p: Pose, w: Body): Pose => {
    const by = then?.hands ?? null, from = by === null ? undefined : f.who.find((x) => x.uid === by.from), to = by === null ? undefined : f.who.find((x) => x.uid === by.to);
    return by === null || from === undefined || to === undefined || (w.place - from.place) * by.dir < 0 || (to.place - w.place) * by.dir <= 0 ? p : { ...p, x: p.x + by.dir * 9, turn: p.turn + by.dir * 11 };
  };
  /** The boy is in the air while an end is held low, and what he says goes with him. */
  const jumps = (w: Body): boolean => then !== null && steep(now) !== 0 && hops(f, w) && now.who.some((x) => x.uid === w.uid && x.place === w.place);
  /** What the turn's end does to him then: music always, but where three wait at one end, who have room for their signs alone; and what the widow plays, which stands over her own head, once something is tried on him and his number moves. Small, the third row of whoever carries at her end lay over who comes next: there he has it only if he goes home by it. */
  const laterOf = (w: Body): Later | undefined => ((it) => (it !== undefined && (!onFloor(w) || w.hung === true || f.who.filter((x) => !isThing(x) && onFloor(x) && x.side === w.side).length < 3) && (it.tune > 0 || (told(w) && fit.k === 1)) && !(it.helps === true && it.left > 0 && fit.k < 1 && w.side === 1 && f.waits.length > 0) ? it : undefined))(then?.later[w.uid]);
  /** Over the opened lid stands what the key takes that is held, and the next one's once it is let go. */
  const meansIn = (w: Body): Means | null => props.bids?.get(w.uid) ?? (then === null || f.lesson === true ? null : meansOf(w.inside !== undefined ? f : now, w.uid));
  /** The sum under a number; of a hammer alone it stands over it already. */
  const sumOf = (w: Body): How | undefined => ((how) => (how === undefined || (how.way === "" && how.hit === 0 && how.tune === 0) ? undefined : how))(then?.how[w.uid]);
  /** What each says, and how much room it takes; `two`: with what will be left under the number, on a phone where others stand close. */
  const saysOf = (w: Body, two = false): Says => {
    const s = saidAt(airs(poseOf(l, drawnNow, w), jumps(w))), lid = !onFloor(w) || w.hung === true || w.helps === true, left = leaves(w), tells = told(w), how = tells && fit.k === 1 ? sumOf(w) : undefined, means = meansIn(w), slides = then === null ? null : slidesAt(f, w), sign = means !== null || slides !== null, later = laterOf(w), ends = later === undefined ? 0 : 25;
    const stays = !tells && slides !== null && holds({ ...slides, now: steep(now) }), says = stays && fit.k === 1, sums = Math.max(how === undefined ? 0 : 16 + sumWide(how, 17), says ? 16 + wideOf("HOLDS ON", 17) : 0, laterWide(later, 16)), rows = (how === undefined ? 0 : 1) + (says ? 1 : 0);
    const number = tells ? `${w.want} → ${left === 0 ? "00" : left}` : `${w.want}`;
    return { uid: w.uid, x: s.x, head: s.y - BODY - over(w, ev), ...(phone === undefined || lid ? {} : { away: w.side === 0 ? (-1 as const) : (1 as const) }), ...(two ? { w: q * (14 + Math.max(24, wideOf(`${w.want}`, 22), left === 0 ? wideOf("→ ", 20) + 22 : wideOf(`→ ${left}`, 20), meansWide(means, slides), laterWide(later, 16))), h: q * ((sign ? 74 : 50) + ends) } : { w: q * Math.max(34, wideOf(number, 24) + (tells ? 20 : 14) + (tells && fit.k !== 1 && then?.how[w.uid]?.cross !== undefined ? 24 : 0) + (stays && !says ? STAYS + 4 : 0), sums, sign ? meansWide(means, slides) + 16 : 0), h: q * (30 + 22 * rows + (sign ? 26 : 0) + ends) }), from: lid ? l.x[0] - 74 : w.side === 1 ? l.x[1] + past : l.edge[0] + BODY - 8, to: lid ? l.x[1] + 74 : w.side === 0 ? l.x[0] - past : l.edge[1] - BODY + 8, ...(lid ? {} : { ends: true as const }) };
  };
  /**
   * One of them sits between two who are close to him: there is no room for his number over his head or beside it. Then all who sit there wear theirs
   * before them, in one row (a stranger, 12-24, and somebody else before him). It goes by where they sit and not by what the hand tries, so that no
   * number changes its place under it.
   */
  const sat = f.who.filter((w) => !isThing(w) && w.place >= 0), tight = squeezed(sat.map((w) => w.place));
  const before = tight ? wears(sat.map((w) => ({ uid: w.uid, x: saidAt(poseOf(l, drawnNow, w)).x, w: wornWide(w, told(w) ? leaves(w) : null, then === null || told(w) ? null : meansOf(now, w.uid), then === null || told(w) ? null : slidesAt(f, w), laterOf(w)) })), l.x[0] - 74, l.x[1] + 74) : null;
  const speak = f.who.filter((w) => !isThing(w) && !caged(f).includes(w) && before?.has(w.uid) !== true), wide = speak.map((w) => saysOf(w));
  /** On a phone whoever has another beside him says it on two lines, and may say it before the bar where that has nothing in it. */
  const two = new Set(phone === undefined ? [] : wide.filter((a) => told(f.who.find((w) => w.uid === a.uid)!) && wide.some((b) => b !== a && Math.abs(a.x - b.x) < (a.w + b.w) / 2 + APART)).map((a) => a.uid));
  const grip = phone === undefined ? 60 : 36 / fit.k;
  /** So many plates stand in the middle. */
  const many = [...countedIn(now), ...heldIn(taken)].reduce((n, c) => n + (c.what !== "slide" ? 1 : c.first === undefined ? 1.35 : 1.7), (then !== null && tires(now) !== null ? 1.5 : 0) + (now.cage === undefined ? 0 : 2));
  /** What stands there besides, and nobody's words may lie on or under: the numbers of those who wear theirs before them, a crate over whoever hangs, and the sign over the cage. */
  const read: readonly Box[] = [
    // On a phone the held key hangs over the finger, and the finger is over the lid: whoever is in the piano says beside it what that key takes, at his left, for the hammer is at his right.
    ...(phone === undefined ? [] : f.who.filter((w) => w.inside !== undefined).map((w): Box => ((at, half) => [at.x - half, 0, at.x + half + BODY / 2, at.y])(poseOf(l, drawnNow, w), HELD / 2 / fit.k))),
    ...sat.flatMap((w): Box[] => { const by = before?.get(w.uid); if (by === undefined) return []; const at = saidAt(poseOf(l, drawnNow, w)), half = wornWide(w, told(w) ? leaves(w) : null, then === null || told(w) ? null : meansOf(now, w.uid), then === null || told(w) ? null : slidesAt(f, w), laterOf(w)) / 2; return [[at.x + by - half, at.y - 26 - WORN_AT - 76, at.x + by + half, at.y - 26 - WORN_AT]]; }),
    ...cratesOver(l, drawnNow, f.who),
    // The grips lie over the ends: the note of a man who hung from his stood behind it, "18" of three figures (a new player, 12-28), and at the corner his head is as high as the grip.
    ...(then === null || f.tips <= 0 ? [] : ENDS.map((e): Box => ((x, y) => [x - grip / 2, y - grip / 2, x + grip / 2, y + grip / 2])(l.x[e] + (e === 0 ? 44 : -44), yOf(l, drawnNow.h[e]) - THICK / 2))),
    ...(f.cage === undefined ? [] : [((c, top): Box => [c.x, top, c.x + c.w, top + CABIN.sign])(cabinIn(l), l.floor - CABIN.h - CABIN.sign)]),
  ];
  const talk = talks(phone === undefined ? wide : speak.map((w) => ((a) => (onFloor(w) || a.x - a.w / 2 < phone.free[0] || a.x + a.w / 2 > phone.free[1] ? a : { ...a, top: 3 / fit.k }))(saysOf(w, two.has(w.uid)))), f.lesson && phone === undefined ? 118 : f.lesson ? 4 / fit.k : bar + 4, q, read);
  const inside = wears(caged(f).filter((w) => !isThing(w)).map((w) => ({ uid: w.uid, x: spotOf(l, drawnNow, w).x, w: q * worn(w.want, leaves(w)) })), cabinIn(l).x, cabinIn(l).x + cabinIn(l).w);
  /** The fight whose people stand there pale: when the turn ends, or right after an act that moves somebody itself. */
  const soon = then === null || then.still ? end : now;
  /** How large the grip on each end is: on a phone as large as a thumb sees beside itself, with room round it. */
  const grabbed = useRef(0);
  /** The end that is in the hand: every rung it can go to is marked, and another way where somebody goes home. */
  const [inHand, setInHand] = useState<End | null>(null);
  /** With a mouse a grip that is only clicked says how it is taken: it nods the way it goes, and the rungs it can go to stay gold as long (a marker clicked it and nothing answered, 12-24). */
  const [nods, setNods] = useState<End | null>(null);
  const marks = inHand ?? nods;
  const rungs = useMemo(() => new Map(marks === null ? [] : Array.from({ length: TOP + 1 }, (_, h) => h).flatMap((h) => ((act) => (door.read(f, act) === null ? [] : [[h, sendsHome(f, act)] as const]))(`lift:${marks}=${h}`))), [marks, f]);
  /** The end that was only tapped: its rungs open on the tap's click, or that click would fall on what has just opened. */
  const tapped = useRef<End | null>(null);
  /** The rung the hand asks for: as far as the hand has gone, so far goes the end, and no further than it can. */
  const wantAt = (e: End, y: number): number => {
    const u = Math.max(phone === undefined ? 0 : DRAG_RUNG, (root.current?.getBoundingClientRect().height ?? 1) / (root.current?.offsetHeight || 1) * l.u);
    return f.h[e] + Math.round((grabbed.current - y) / u);
  };
  const rungAt = (e: End, y: number): string | null => {
    const want = wantAt(e, y), step = want > f.h[e] ? -1 : 1;
    for (let h = want; h !== f.h[e]; h += step) if (door.read(f, `lift:${e}=${h}`) !== null) return `${props.prefix}lift:${e}=${h}`;
    return null;
  };
  useEffect(() => {
    if (nods === null) return;
    const done = setTimeout(() => setNods(null), 1300);
    return () => clearTimeout(done);
  }, [nods]);
  const drag = (e: End) => ({
    onPointerDown(v: PointerEvent) {
      grabbed.current = v.clientY;
      tapped.current = null;
      v.currentTarget.setPointerCapture(v.pointerId);
      setNods(null);
      setInHand(e);
    },
    onLostPointerCapture: () => setInHand(null),
    onPointerMove(v: PointerEvent) {
      if (!v.currentTarget.hasPointerCapture(v.pointerId)) return;
      props.look(rungAt(e, v.clientY));
    },
    onPointerUp(v: PointerEvent) {
      if (!v.currentTarget.hasPointerCapture(v.pointerId)) return;
      v.currentTarget.releasePointerCapture(v.pointerId);
      const key = rungAt(e, v.clientY);
      props.look(null);
      if (Math.abs(v.clientY - grabbed.current) < 6) return void (phone !== undefined ? (tapped.current = e) : setNods(e));
      if (key !== null) props.press(key);
    },
    onClick: () => void (tapped.current === e && phone?.opens(e)),
  });
  const landing = <Landing l={l} w={props.rect.w + 2 * props.rect.x} picture={props.picture} />;
  const small = phone === undefined ? null : ({ position: "absolute", left: 0, top: 0, width: phone.page.w, height: phone.page.h, transform: `scale(${fit.k})`, transformOrigin: "0 0", pointerEvents: "none" } as const);
  return (
    <>
    {/* On a phone the bar lies between the painted landing and whoever stands on it (client/parts.tsx `Bar`, 1). */}
    {small !== null && <div aria-hidden="true" style={small}>{landing}{f.lift !== null && <Cabin l={l} f={f} still />}{f.cage !== undefined && <Hung l={l} f={f} still />}</div>}
    <div ref={root} data-region="board" className={props.glides ? IDLE.on : undefined} style={small === null ? { position: "absolute", inset: 0, pointerEvents: "none" } : { ...small, zIndex: 2 }}>
      {small === null && landing}
      {whole(props.picture.replaceAll("/", ".")) === null && <div aria-hidden="true" style={at({ x: props.rect.x - 40, y: l.floor, w: props.rect.w + 80, h: FOOT + 500 }, { background: INK.slab, borderTop: `4px solid ${INK.shade}` })} />}
      {f.lift !== null && <Cabin l={l} f={f} under={phone?.bar ?? 0} />}
      {f.cage !== undefined && <><Hung l={l} f={f} under={phone?.bar ?? 0} glides={props.glides} /><StepSign l={l} f={f} end={end} fit={fit} under={phone?.bar ?? 0} /></>}
      {then !== null && now === f && <Grand l={l} h={end.h} glide="0ms" ghost down={end.down !== null} />}
      {ENDS.map((e) => f.prop[e] > 0 && <Prop key={e} l={l} e={e} h={now.h[e]} glide={glide} out={won} />)}
      {ENDS.map((e) => f.prop[e] === 0 && now.prop[e] > 0 && <Prop key={e} l={l} e={e} h={now.h[e]} glide="0ms" out={false} />)}
      <Under l={l} f={now} />
      {ENDS.map((e) => <Mover key={e} l={l} e={e} h={now.h[e]} glide={glide} />)}
      <Grand l={l} h={lain(now)} glide={glide} lid={f.lid} wet={f.wet !== undefined} skate={now.skate} falls={then !== null && f.lid.includes("cake") && !end.lid.includes("cake")} />
      {then !== null && now !== f && <Grand l={l} h={end.h} glide="0ms" ghost down={end.down !== null} />}
      <Seats l={l} h={lain(now)} marks={props.seats ?? null} held={seatsHeld(f)} best={(p) => timesFrom(now, p) > 1} q={q} />
      {ev !== null && was?.who.filter((w) => w.inside !== undefined && f.who.every((x) => x.uid !== w.uid || x.inside === undefined)).map((w) => <Shuts key={w.uid} spot={spotOf(l, { ...was, h: now.h }, w)} />)}
      {then !== null && f.lesson !== true && <Rounds l={l} now={now} soon={soon} end={end} />}
      <Marks l={l} f={f} now={taken} lies={now.h} fit={fit} acts={then !== null && f.lesson !== true} crashes={then?.crashes ?? []} />
      <Level l={l} f={now} asked={now.lid.includes("bowl")} fit={fit} />
      {ENDS.map((e) => <Ladder key={e} l={l} e={e} f={f} now={now} floor={lowest(taken, e) === 0} end={end} prefix={props.prefix} look={props.look} fit={fit} opens={phone?.opens} waits={then === null} takes={marks === e ? rungs : null} does={does} />)}
      {/* It ends where the slope's sign begins, and on a phone where the counts do, which stand as high as it there. */}
      {f.corner !== undefined && now.corner !== undefined && end.corner !== undefined && !won && <div data-table="" style={{ position: "absolute", left: (l.x[0] + l.x[1]) / 2 - fit.q * Math.max(52, fit.q === 1 ? 0 : 35 * many + 6), top: l.floor - 6, transform: `translate(-100%, -100%)${fit.q === 1 ? "" : ` scale(${fit.q})`}`, transformOrigin: "100% 100%", zIndex: 2 }}><Bits f={f} now={now} end={end} /></div>}
      <Behind f={taken} was={f} goes={goers.filter((w) => w.side === 0 && !isThing(w)).length} wide={phone === undefined ? [12, props.rect.w + 2 * props.rect.x - 12] : [8, phone.page.w - 8]} top={bar + 10} fit={fit} />
      {f.lesson !== true && <Middle l={l} fit={fit} h={(now.h[0] + now.h[1]) / 2} many={many} between={rowsOf(l, then?.weigh ?? null, now, (then === null ? f : end).owe, fit.q).between}>{[...countedIn(now), ...heldIn(taken)].map((c) => <CountPlate key={c.what} c={c} />)}{now.cage !== undefined && <Ridden f={now} rides={(then === null ? now : end).cage?.n ?? now.cage.n} />}{then !== null && <Tires f={now} />}</Middle>}
      {((weigh, { owe }) => ((pitch) => ENDS.map((e) => <Scale key={e} l={l} e={e} weigh={weigh} f={now} down={then !== null && end.down === e} owes={owe[e]} pitch={pitch} fit={fit} goes={won} />))(rowsOf(l, weigh, now, owe, fit.q).pitch))(then?.weigh ?? (ev?.t === "weigh" ? ev : null), then === null ? f : end)}
      {/* Where they will be, behind all who are there now. Who only goes down with the piano is not shown twice: the dashed piano says it. */}
      {f.who.map((w) => ((x) => x !== undefined && ((to, is) => (x.inside !== undefined && w.inside === undefined ? <WouldOpen key={w.uid} spot={to} /> : (Math.abs(to.x - is.x) + Math.abs(to.y - is.y) > BODY / 2 || (w.inside !== undefined && x.inside === undefined)) && <Pale key={w.uid} w={x} pose={to} />))(poseOf(l, soon, x), poseOf(l, drawnNow, w)))(then === null ? undefined : soon.who.find((x) => x.uid === w.uid)))}
      {/* Whom one of them runs into, or falls on, and who does: there where it happens. */}
      {then !== null && now !== f && <Blows q={q} page={phone === undefined ? [12, props.rect.w + 2 * props.rect.x - 12] : [8, phone.page.w - 8]} heads={(uid) => f.who.find((w) => w.uid === uid)?.id} hits={soon.who.filter((x) => (then.how[x.uid]?.hit ?? 0) > 0).map((x) => ((s, t) => ({
        uid: x.uid, id: x.id, by: then.how[x.uid]!.by, x: s.x, floor: x.place < 0, /* Who says it under his face has it under what he says. */ y: t !== undefined && t.beside * t.aside < 0 ? s.y - BODY - over(x, null) + 53 + t.h + 20 * q : signAt(x, s) + (f.corner !== undefined && x.place < 0 ? /* Under the mark beside his ladder. */ 46 * q : 0),
      }))(saidAt(poseOf(l, soon, x)), talk.get(x.uid)))} />}
      {/* And who hands the push on that he gets, to whoever sits before him. The one who goes stood there with a number, and nothing said why it was he (12-24). */}
      {then !== null && then.hands !== null && (({ from, to, dir }, by) => ((s, w) => (
        <span data-hands={from} data-to={to} aria-hidden="true" style={{ position: "absolute", left: handAt(s.x, dir, soon.who.flatMap((x) => (x.uid !== to && (then.how[x.uid]?.hit ?? 0) > 0 ? [saidAt(poseOf(l, soon, x)).x] : [])), q), top: signAt(by(to), s), transform: `translate(-50%, -50%) scale(${q})`, display: "flex", flexDirection: dir > 0 ? "row" : "row-reverse", alignItems: "center", height: 40, borderRadius: 20, background: INK.lacquer, color: INK.ivory, border: `3px solid ${INK.ivory}`, zIndex: 8, pointerEvents: "none" }}>
          <span style={{ width: 34, height: 34, borderRadius: "50%", overflow: "hidden", background: INK.ivory, display: "grid", placeItems: "center" }}><Head id={w.id} size={34} /></span>
          <span style={{ width: 34, display: "grid", placeItems: "center" }}><Glyph name="push" size={26} style={dir > 0 ? {} : { transform: "scaleX(-1)" }} /></span>
        </span>
      ))(saidAt(poseOf(l, drawnNow, by(to))), by(from)))(then.hands, (uid: string) => f.who.find((w) => w.uid === uid)!)}
      {/* And who is in the way of one who would slide: his head, and that it goes no further, between the two of them, for as long as they stand so. It was there only while an end was held (12-24). */}
      {stuck.map(({ uid, by }) => ((a, b) => (
        <Stuck key={`${uid} ${by.uid}`} who={f.who.find((w) => w.uid === uid)!} by={by} style={{ position: "absolute", left: (a.x + b.x) / 2, top: (a.y + b.y) / 2 + /* Clear of the grip on that end. */ (ENDS.some((e) => Math.abs((a.x + b.x) / 2 - l.x[e]) < 120 * q) && f.tips > 0 ? 88 : 36), transform: `translate(-50%, -50%) scale(${q})`, display: "flex", flexDirection: b.x < a.x ? "row-reverse" : "row", alignItems: "center", height: 40, borderRadius: 20, background: INK.lacquer, color: INK.ivory, border: `3px solid ${INK.ivory}`, zIndex: 8, pointerEvents: "auto" }} />
      ))(saidAt(poseOf(l, drawnNow, f.who.find((w) => w.uid === uid)!)), saidAt(poseOf(l, drawnNow, by))))}
      {f.wet !== undefined && whole("bg.fight.wash") === null && <Puddles l={l} />}
      {f.wet !== undefined && props.glides && !won && <Drops l={l} h={lain(now)} />}
      {/* In the lift whoever is taller stands behind. */}
      {[...f.who.filter((w) => !inside.has(w.uid)), ...f.who.filter((w) => inside.has(w.uid)).sort((a, b) => over(b, null) - over(a, null))].map((w) => <Person key={w.uid} w={w} goesUnder={isThing(w) && now.prop[0] + now.prop[1] > f.prop[0] + f.prop[1] && now.who.every((x) => x.uid !== w.uid)} wakes={fit.k !== 1 && then?.how[w.uid]?.cross !== undefined} lights={now.lift !== null && !isThing(w) && w.hung !== true && w.inside === undefined && !inside.has(w.uid)} old={ev === null ? undefined : was?.who.find((x) => x.uid === w.uid)} inside={inside.get(w.uid) ?? null} talk={talk.get(w.uid) ?? STILL} pose={leans(airs(poseOf(l, drawnNow, w), jumps(w)), w)} left={leaves(w)} means={meansIn(w)} worn={before?.get(w.uid) ?? null} told={told(w)} bid={props.bids?.has(w.uid) === true} ropes={kindOf(w).way === "rope" && w.place >= 0 && Math.abs(slope(now)) > CLINGS && now.who.some((x) => x.uid === w.uid && x.place === w.place) ? (slope(now) > 0 ? 1 : -1) : 0} grip={gentlest(now, w)} slides={((s) => (then === null || s === null ? null : { ...s, now: steep(now) }))(slidesAt(f, w))} two={two.has(w.uid)} blow={blows(taken, w)} shy={phone !== undefined && ((x) => x - BODY / 2 < phone.free[0] || x + BODY / 2 > phone.free[1])(poseOf(l, drawnNow, w).x)} later={laterOf(w) ?? null} how={fit.k === 1 ? (sumOf(w) ?? null) : null} ev={ev} fit={fit} bar={bar} will={isThing(w) ? "" : willOf(now, w.uid)} glide={glide} />)}
      {ENDS.map((e) => (e === 0 ? now.just.full0 : now.just.full1) > 0 && <Free key={e} l={l} e={e} h={now.h} fit={fit} />)}
      {f.lift !== null && <Doors under={phone?.bar ?? 0} l={l} f={f} now={now} end={end} was={was} ev={ev} fit={fit} />}
      {props.maybe?.map((x) => <Pale key={`maybe-${x.place}`} w={x} pose={poseOf(l, drawnNow, x)} />)}
      {goers.map((w) => <Goer key={w.uid} w={w} ev={ev} />)}
      {then !== null && soon.who.filter((x) => f.who.every((w) => w.uid !== x.uid)).map((x) => <Pale key={x.uid} w={x} pose={poseOf(l, soon, x)} />)}
      {/* Whoever comes out of his door for this throw, on the lid as it hangs now. */}
      {then !== null && then.goesOn !== null && then.goesOn.who.filter((x) => x.place >= 0 && now.who.every((w) => w.uid !== x.uid)).map((x) => <Pale key={`next-${x.uid}`} w={x} pose={poseOf(l, now, x)} />)}
      {won && props.ends !== true && <div className="display" data-won="" style={{ position: "absolute", left: "50%", top: wonAt(l, bar), transform: "translateX(-50%)", padding: "10px 34px", borderRadius: 14, background: INK.lacquer, color: INK.lamp, border: `3px solid ${INK.lamp}`, fontSize: 44, lineHeight: 1.2, whiteSpace: "nowrap", zIndex: 6 }}>{f.cage !== undefined ? "IN IT GOES" : isRound(f) ? ROUND : WON}</div>}
      <div ref={air} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />
      <div ref={props.line} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, ...(phone === undefined ? { width: "100%", height: "100%" } : { width: phone.page.w * fit.k, height: phone.page.h * fit.k, transform: `scale(${1 / fit.k})`, transformOrigin: "0 0" }), zIndex: 7, pointerEvents: "none" }} />
      {/* Its half of the piano's front is the end as well: it is taken by any part of it (BRIEF 5.148), and the round grip only shows which way it goes. */}
      {then !== null && f.tips > 0 && ENDS.map((e) => (({ x, y, turn }, wide) => <div key={e} aria-hidden="true" data-front={e} data-tip-clear="" data-tip-through="" {...drag(e)} style={at({ x: x - wide / 2, y, w: wide, h: THICK }, { zIndex: 1, pointerEvents: "auto", cursor: "ns-resize", touchAction: "none", transformOrigin: "50% 0", transform: `rotate(${turn}deg)` })} />)(onLid(l, now.h, e === 0 ? PLACES / 4 - 0.5 : (3 * PLACES) / 4 - 0.5), (l.x[1] - l.x[0]) / 2))}
      {nods !== null && props.glides && <style>{`@keyframes pid-nod { 0%, 100% { translate: 0 0 } 30% { translate: 0 var(--pid-nod) } 55% { translate: 0 0 } 78% { translate: 0 var(--pid-nod) } }`}</style>}
      {then !== null && f.tips > 0 && ENDS.map((e) => <div key={e} aria-hidden="true" data-end={e} data-tip-clear="" data-tip-through="" {...drag(e)} style={at({ x: l.x[e] + (e === 0 ? 44 : -44) - grip / 2, y: yOf(l, now.h[e]) - THICK / 2 - grip / 2, w: grip, h: grip }, { zIndex: 7, pointerEvents: "auto", borderRadius: "50%", cursor: "ns-resize", touchAction: "none", ...(nods === e && props.glides ? { ["--pid-nod" as string]: `${now.h[e] < rest(f)[e] ? -34 : 34}px`, animation: "pid-nod 900ms ease-in-out" } : {}), background: HUE[e], border: `4px solid ${INK.ivory}`, boxShadow: `0 3px 8px ${INK.shade}`, display: "flex", alignItems: "center", justifyContent: "center" })}><svg width={26 * (grip / 60)} height={34 * (grip / 60)} viewBox="0 0 26 34"><path d={now.h[e] === lowest(f, e) ? "M13 0l11 13H2ZM1 24h24v6H1Z" : now.h[e] < rest(f)[e] ? "M13 0l11 13H2ZM13 34l11-13H2Z" : "M13 29l13-16H0Z"} fill={INK.ivory} /></svg>{phone !== undefined && <span style={{ position: "absolute", inset: -11 / fit.k, borderRadius: "50%" }} />}</div>)}
    </div>
    </>
  );
}
