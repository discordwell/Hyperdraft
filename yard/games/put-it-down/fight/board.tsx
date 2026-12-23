// The landing as it is drawn, and all the page asks of it (client/fight.tsx). The piano hangs between the two; beside each end stands a
// ladder of the heights that end can still be lifted to, and a press on a rung, or a drag of the end, sends it there. A pale piano shows
// where it will hang when the turn ends, pale people where they will be, and under each of the two stands what weighs on that end over
// what is there to hold it.

import { type PointerEvent, useLayoutEffect, useRef } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { type Place, TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { type Painted, figureOf, whole } from "../client/art.tsx";
import { IDLE, TALL, WIDE, boxAt, chipAt, grandAt, holdAt, holdsOf, moverAt, play, settle, shadeAt } from "../client/moving.ts";
import { HUE, INK } from "../client/skin.tsx";
import { type Body, ENDS, type End, type Ev, type Fight, type Shown, TOP, hangs, heldBy, inLift, isLevel, isThing, kindOf, slope, turnOver } from "./beam.ts";
import { door, inHand, readKey } from "./door.ts";
import { Skateboard, Things } from "./lid.tsx";
import { Cabin, Doors } from "./lift.tsx";
import { Pipes, Rope, hasRope } from "./rope.tsx";
import { when } from "./times.ts";
import { BODY, FOOT, LEG, LEGS, type Lay, type Spot, THICK, type Two, cabinIn, lain, layIn, spotOf, stand, tilt, yOf } from "./moves.ts";

const named = (w: Body): string => `who-${w.uid}`;
/** The people, as the hand knows them. */
export const placesOf = (f: Fight, r: Rect): readonly Place[] => f.who.filter((w) => !isThing(w)).map((w) => ((s) => ({ name: named(w), rect: { x: s.x - BODY / 2, y: s.y - BODY, w: BODY, h: BODY }, says: kindOf(w).name }))(spotOf(layIn(r), f, w)));
/** The two ends, for a card that asks which. */
export const endsOf = (f: Fight, r: Rect): readonly Place[] => ENDS.map((e) => ((l) => ({ name: `end-${e}`, rect: { x: l.x[e] - (e === 0 ? 70 : 90), y: yOf(l, f.h[e]) - THICK - 50, w: 160, h: THICK + 110 }, says: e === 0 ? "his end" : "her end" }))(layIn(r)));
/** The card a key of the fight plays, and the place it is let go on; null for a key that plays none. */
export function playOf(key: string): { readonly uid: string; readonly at: string } | null {
  const does = readKey(key);
  return does === null || !("uid" in does) ? null : { uid: does.uid, at: does.aim === null ? TABLE : /^e[01]$/.test(does.aim) ? `end-${does.aim.slice(1)}` : `who-${does.aim}` };
}

/**
 * The fight with the held act done (its key, or null for none), and what the turn's end would then do. `still`: no act is held, or it moves
 * nobody by itself, so that what it does is seen at the turn's end. `left`: what each will want after the act, or then after the turn's end.
 */
export type Then = { readonly fight: Fight; readonly end: Fight; readonly still: boolean; readonly weigh: Extract<Ev, { t: "weigh" }> | null; readonly left: Readonly<Record<string, number>>; /** What takes it off each: so many places, times what one takes at that slope. Where something else takes a part of it, or it is more than two slides, nothing: a row of numbers said nothing to anybody. */ readonly how: Readonly<Record<string, string>> };
export function tried(f: Fight, key: string | null): Then {
  const act = key === null ? null : door.read(f, key);
  const done = act === null ? null : door.step(f, act);
  const fight = done?.state ?? f;
  const end = door.forecast(fight);
  const log: Shown[] = [];
  turnOver(structuredClone(fight), log);
  const weigh = log.map((m) => m.ev).find((e): e is Extract<Ev, { t: "weigh" }> => e?.t === "weigh") ?? null;
  const left: Record<string, number> = {};
  const lies = (g: Fight): string => JSON.stringify([g.h, g.who.map((w) => [w.uid, w.place, w.side, w.want])]);
  const still = fight === f || lies(fight) === lies(f);
  const how: Record<string, string> = {};
  for (const { ev } of still ? log : (done?.events ?? []) as readonly Shown[]) if (ev !== null && "lost" in ev)
    for (const [uid, n] of Object.entries(ev.lost)) how[uid] = [how[uid], ev.t === "slide" && n === ev.counts * ev.each ? `${ev.counts} × ${ev.each}` : "?"].filter((x) => x !== undefined).join(" + ");
  for (const [uid, sum] of Object.entries(how)) if (sum.includes("?") || sum.split("+").length > 2) delete how[uid];
  for (const w of f.who) if (!isThing(w)) left[w.uid] = (still ? end : fight).who.find((x) => x.uid === w.uid)?.want ?? 0;
  return { fight, end, still, weigh, left, how };
}

/** How high the painted piano is for its length (../art/grand.py): its lid is seen from a little over it. */
const GRAND = 169 / 1656;
/** What moves with a hand that tries an end; what a moment of the fight moves is ../client/moving.ts. */
const tries = (glides: boolean): string => (glides ? "120ms ease-out" : "0ms");
function Grand(props: { readonly l: Lay; readonly h: readonly [number, number]; readonly glide: string; readonly ghost?: boolean; readonly down?: boolean; /** What stands on it for good. */ readonly lid?: readonly string[]; readonly skate?: End | null; /** The cake slides off it. */ readonly falls?: boolean }) {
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
          <Things lid={props.lid ?? []} long={long} leans={tilt(l, h)} k={h[1] - h[0]} falls={props.falls === true} />
          {props.skate != null && <Skateboard at={props.skate} long={long} />}
          {Array.from({ length: keys }, (_, i) => <rect key={i} x={36 * (long / 1656) + (i * (long - 72 * (long / 1656))) / keys} y={THICK - long * 0.0465} width={(long - 72 * (long / 1656)) / keys - 1} height={long * 0.031} rx={1.5} fill={INK.ochre} opacity={0} style={{ mixBlendMode: "multiply" }} data-ivory="" />)}
        </g>
      )}
    </svg>
  );
}

/** One of the two, flat for now. A picture of him takes the place of the drawing in the box, and the box goes on moving as it does. */
function Mover(props: { readonly l: Lay; readonly e: End; readonly h: number; readonly floor: number; readonly glide: string }) {
  const { l, e, h } = props;
  const holds = holdsOf(e);
  if (holds.length > 0) {
    const at = holdAt(l, e, h, props.floor);
    return <>{holds.map((p, i) => <div key={i} aria-hidden="true" data-hold={`${e}-${i}`} style={{ position: "absolute", left: 0, top: 0, width: p.w, height: p.h, pointerEvents: "none", zIndex: 1, transformOrigin: `${p.hand![0]}px 100%`, transform: at.box[i], opacity: at.way === i ? 1 : 0, transition: `transform ${props.glide}` }}><img className={IDLE.mover} src={p.url} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%", animationDelay: `${-1.3 * e}s` }} /></div>)}</>;
  }
  const wide = WIDE[e], tall = TALL[e], x = 60;
  const now = moverAt(l, e, h, props.floor);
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

/** A ladder of heights: the rungs it can go to now, those it can't pay for, and those that are lost for good. `counts`: a key counts this rung. */
function Ladder(props: { readonly counts: (h: number, gone: boolean) => boolean; readonly l: Lay; readonly e: End; readonly f: Fight; readonly end: Fight; readonly prefix: string; readonly look: (key: string | null) => void }) {
  const { l, e, f, end } = props;
  const x = e === 0 ? l.x[0] - 122 : l.x[1] + 78;
  return (
    <>
      {Array.from({ length: TOP }, (_, i) => i + 1).map((h) => {
        const key = `${props.prefix}lift:${e}=${h}`;
        const gone = h > f.reach[e];
        const goes = !gone && h > end.reach[e];
        const under = h <= f.floor[e];
        const here = h === f.h[e];
        const up = h - f.h[e];
        const counts = props.counts(h, gone);
        return (
          <span key={h} data-rung={`${e}-${h}`} onPointerEnter={() => props.look(key)} onPointerLeave={() => props.look(null)} style={at({ x, y: yOf(l, h) - l.u / 2, w: 44, h: l.u }, { zIndex: 3, pointerEvents: "auto" })}>
            <ActionButton actionKey={gone || under ? null : key} tip={null} label={`${e === 0 ? "His" : "Her"} end to ${h}${up > 0 ? `, costs ${up} strength` : ""}`} style={{ width: "100%", height: "100%", minWidth: 0, minHeight: 0, padding: 0, border: "none", background: "transparent", boxShadow: "none" }}>
              <span data-counts={counts ? "" : undefined} style={{ display: "block", height: here ? 12 : 8, borderRadius: 4, margin: "0 2px", outline: counts ? `3px solid ${INK.ochre}` : undefined, background: gone ? "transparent" : goes ? "repeating-linear-gradient(90deg, var(--hot) 0 7px, transparent 7px 11px)" : here ? HUE[e] : INK.linen, border: gone ? `2px dashed ${INK.stone}` : `1px solid ${INK.lacquer}`, opacity: counts ? 1 : gone ? 0.35 : up > f.arms[e] || (f.tied === e && !here) ? 0.45 : 1 }} />
            </ActionButton>
          </span>
        );
      })}
    </>
  );
}

/** What weighs on an end, over the strength there to hold it. A weight nobody holds is red. */
function Scale(props: { readonly l: Lay; readonly e: End; readonly weigh: Then["weigh"]; readonly f: Fight; /** It would touch the floor. */ readonly down: boolean; /** The sailor ties it when the turn is over. */ readonly ties: boolean; /** How much less strength there will be next turn, or more, under 0. */ readonly owes: number }) {
  const { l, e, weigh, f, down, ties, owes } = props;
  const heavy = weigh?.heavy[e] ?? 0, tied = f.tied === e;
  const held = weigh?.held[e] ?? f.arms[e];
  const full = f.rules[e === 0 ? "his" : "hers"]!;
  const tip = useTip({ title: e === 0 ? "His end" : "Her end", line: tied ? `It is tied. It moves neither up nor down until the turn is over, whatever weighs on it, and nobody has to hold it.` : `${heavy} will weigh on it and ${held} strength is there to hold it.${ties ? " When the turn is over the sailor ties it." : ""}${heavy > held ? ` It sinks ${heavy - held}, and can't be lifted that high again.` : ""}` });
  const one = (key: string, mark: object, style: object) => <span key={key} {...mark} style={{ width: 20, height: 20, boxSizing: "border-box", ...style }} />;
  const w = 26 * Math.max(heavy, held, full) + 8;
  // What of hers is his: he holds her end too.
  const lent = e === 1 && f.just.one > 0 ? heldBy(f, 0) : 0;
  /** A dot is strength, which also pays; a strap only holds. */
  const kinds = (of: End, n: number): { readonly of: End; readonly strength: boolean }[] => Array.from({ length: n }, (_, i) => ({ of, strength: i < f.arms[of] }));
  const dots = [...kinds(e, held - lent), ...kinds(0, lent)];
  const label = (hot: boolean) => ({ padding: "2px 12px", borderRadius: 8, background: hot ? "var(--hot)" : INK.ivory, color: hot ? INK.ivory : INK.lacquer, fontSize: hot ? 20 : 16, lineHeight: 1.2, whiteSpace: "nowrap" }) as const;
  return (
    <div {...tip} data-scale={e} role="img" aria-label={`${e === 0 ? "His" : "Her"} end: ${heavy} weighs on it, ${held} to hold it`} style={at({ x: (e === 0 ? l.x[0] - 122 : l.x[1] + 122 - w) - (e === 0 ? 10 : 2), y: l.floor + 7, w: w + 12, h: 64 }, { zIndex: 3, boxSizing: "border-box", padding: e === 0 ? "7px 2px 7px 10px" : "7px 10px 7px 2px", background: INK.ivory, borderRadius: 12, boxShadow: `0 2px 0 ${INK.shade}`, display: "grid", gridTemplateRows: "22px 24px", gap: 4, pointerEvents: "auto" })}>
      <span style={{ position: "absolute", top: 4, [e === 0 ? "left" : "right"]: w + 20, display: "flex", flexDirection: "column", alignItems: e === 0 ? "flex-start" : "flex-end", gap: 4 }}>
      {tied && <span className="display" data-is-tied={e} style={label(false)}>TIED THIS TURN</span>}
      {!tied && (heavy > held || down) && <span className="display" data-sinks={e} style={label(true)}>{f.laid[e] ? "LIFT IT, OR IT STAYS HERE" : down ? "TOUCHES THE FLOOR" : `SINKS ${heavy - held}${f.just.soft > 0 ? ", NO RUNG BREAKS" : ""}`}</span>}
      {owes !== 0 && <span className="display" data-owes={e} style={label(false)}>{`NEXT TURN ${Math.max(0, full - owes)} STRENGTH`}</span>}
      {ties && <span className="display" style={label(false)}>TIED NEXT TURN</span>}
      </span>
      <span data-weights="" style={{ display: "flex", gap: 6, justifyContent: e === 0 ? "flex-start" : "flex-end" }}>{Array.from({ length: heavy }, (_, i) => one(`w${i}`, i < held || tied ? {} : { "data-red": `${e}-${i - held}` }, { background: i < held || tied ? INK.lacquer : "var(--hot)", borderRadius: 3, ...(i < held || tied ? {} : { outline: `2px solid ${INK.ivory}` }) }))}</span>
      <span style={{ display: "flex", gap: 6, justifyContent: e === 0 ? "flex-start" : "flex-end" }}>{Array.from({ length: Math.max(held, full) }, (_, i) => ((d) => one(`h${i}`, {}, { borderRadius: d?.strength === false ? "2px 2px 50% 50%" : "50%", background: d === undefined ? "transparent" : HUE[d.of], border: `3px solid ${HUE[d?.of ?? e]}`, opacity: d === undefined ? 0.4 : 1 }))(dots[i]))}</span>
    </div>
  );
}

/** Which picture of him it is: what he does in this moment, or how he waits. `gone`: he walks off. */
export function wayOf(w: Body, ev: Ev | null, gone = false): readonly string[] {
  if (gone) return ["walks", "stands"];
  if (ev?.t === "slide" && ev.uid === w.uid) return ev.rides === true ? ["rides", "stands"] : ["slides"];
  if (ev !== null && "lost" in ev && ev.lost[w.uid] !== undefined && w.place < 0) return ["hit", "stands"];
  if (ev?.t === "act" && ev.uid === w.uid) return ev.does === "put" ? ["empty", "stands"] : ev.does === "tug" ? ["tugs", "stands"] : ev.does === "tie" ? ["ties", "stands"] : ev.does === "hang" ? ["hangs", "stands"] : ev.does === "walk" || ev.does === "run" ? ["walks", "stands"] : w.place >= 0 ? ["sits", "stands"] : ["stands"];
  return w.place >= 0 ? ["sits", "stands"] : ["stands"];
}
/** A cut-out stands with its feet in the middle of the box's foot, as large as it is. `flip`: it was painted going to the left. */
const Cut = ({ p, flip = false }: { readonly p: Painted; readonly flip?: boolean }) => <img src={p.url} alt="" draggable={false} style={{ position: "absolute", left: (BODY - p.w) / 2, bottom: -3, width: p.w, height: p.h, maxWidth: "none", transform: flip ? "scaleX(-1)" : undefined }} />;
const picOf = (w: Body, ev: Ev | null, gone = false): Painted | null => figureOf(w.id, ...wayOf(w, ev, gone), "sits", "stands");
/** How far his head is over the box he stands in. */
const over = (w: Body, ev: Ev | null): number => Math.max(-30, (picOf(w, ev)?.h ?? (isThing(w) ? BODY : FLAT)) - BODY);
/** One who is not painted yet stands as a flat shape, as high as the others are. */
const FLAT = 168;
const Flat = ({ w }: { readonly w: Body }) => ((n) => <Art artKey={`foe/${w.id}`} w={n} h={n} fit="contain" style={{ position: "absolute", left: (BODY - n) / 2, bottom: 0, width: n, height: n }} />)(isThing(w) ? BODY : FLAT);

const Figure = ({ w, ev, gone = false }: { readonly w: Body; readonly ev: Ev | null; readonly gone?: boolean }) => <div className={isThing(w) ? undefined : IDLE.body} style={{ width: "100%", height: "100%", transformOrigin: "50% 100%", animationDelay: ((n) => `${-(n * 0.83) % 3.1}s, ${-(n * 3.7) % 11}s`)(Number(w.uid.slice(1))) }}>{((p) => (p === null ? <Flat w={w} /> : <Cut p={p} flip={ev?.t === "slide" && ev.uid === w.uid && ev.dir > 0} />))(picOf(w, ev, gone))}</div>;
/** Bleached, with a pale line round him: he stands out before the painted wall and is not taken for one who is there. */
const PALE = `grayscale(.7) brightness(1.5) contrast(.7) drop-shadow(0 0 1px ${INK.ivory}) drop-shadow(0 0 2px ${INK.ivory})`;
/** Somebody where he will be, pale. */
const Pale = ({ w, spot, floor }: { readonly w: Body; readonly spot: Spot; /** Whoever is there then stands. */ readonly floor: number }) => <div aria-hidden="true" data-pale="" style={{ position: "absolute", left: 0, top: 0, width: BODY, height: BODY, transformOrigin: "50% 100%", transform: boxAt(stand(spot)), opacity: 0.62, filter: PALE, pointerEvents: "none", zIndex: 2 }}>{((p) => (p === null ? <Flat w={w} /> : <Cut p={p} />))(figureOf(w.id, spot.y > floor - 1 ? "stands" : "sits", "stands"))}</div>;
/** One who is gone after this moment, and is still seen to go. */
const Goer = ({ w, ev }: { readonly w: Body; readonly ev: Ev | null }) => (
  <div aria-hidden="true" data-goer={w.uid} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2, visibility: "hidden" }}>
    <div data-shade={w.uid} style={SHADE} />
    <div data-box={w.uid} style={{ position: "absolute", left: 0, top: 0, width: BODY, height: BODY, transformOrigin: "50% 100%" }}><Figure w={w} ev={ev} gone={ev?.t === "go"} /></div>
  </div>
);
const SHADE = { position: "absolute", left: 0, top: 0, width: BODY, height: 12, borderRadius: "50%", background: INK.lacquer, opacity: 0.22, transformOrigin: "50% 50%" } as const;
const CHIP = { background: INK.ivory, color: INK.lacquer, borderRadius: 12, padding: "1px 10px", fontSize: 24, lineHeight: 1.15, whiteSpace: "nowrap" } as const;
/** What one says, out of his own mouth: that he wants it put down, and how much. */
const SAYS = { position: "relative", display: "flex", flexDirection: "column", alignItems: "center", background: INK.ivory, color: INK.lacquer, borderRadius: 14, boxShadow: `0 2px 0 ${INK.shade}` } as const;
/** From his mouth up to what he says, `up` farther than usual. */
const tail = (up: number) => ({ position: "absolute", left: "50%", top: "calc(100% - 2px)", width: 0, height: 0, marginLeft: -3, borderLeft: "5px solid transparent", borderRight: "9px solid transparent", borderTop: `${11 + up}px solid ${INK.ivory}` }) as const;
/** How wide and how high what one says is, at most: two who stand nearer than that would talk over each other. In the first turn it is more than a number. */
const SAID = { w: 146, h: 58, first: 80 } as const;
/** How far each one's words go up, so that nobody's hide another's: from left to right, the next is held up over the one before. */
function raised(l: Lay, f: Fight, ev: Ev | null): ReadonlyMap<string, number> {
  const up = new Map<string, number>();
  const high = f.turn === 1 ? SAID.first : SAID.h;
  let last: { x: number; top: number } | null = null;
  for (const one of f.who.filter((w) => !isThing(w) && !inLift(f).includes(w)).map((w) => ((s) => ({ uid: w.uid, x: s.x, top: s.y - BODY - over(w, ev) }))(spotOf(l, f, w))).sort((a, b) => a.x - b.x)) {
    const by: number = last !== null && one.x - last.x < SAID.w && Math.abs(one.top - last.top) < high ? one.top - last.top + high : 0;
    up.set(one.uid, by);
    last = { x: one.x, top: one.top - by };
  }
  return up;
}

function Person(props: { readonly floor: number; readonly w: Body; readonly spot: Spot; readonly then: Spot | null; readonly left: number; readonly will: string; readonly glide: string; /** What he says over his number, if anything. */ readonly aloud: string | null; /** What takes it off him. */ readonly how: string; readonly ev: Ev | null; /** How often he has slid this turn, where a key counts it. */ readonly slid: number; /** How far up his words are held. */ readonly up: number; /** He stands in the lift: under its sign he only wears his number. */ readonly inside: boolean }) {
  const { w, spot } = props;
  const k = kindOf(w);
  const tip = useTip({ title: k.name, line: `Wants it ${w.want}. Weighs ${w.weight}${k.grip < 9 ? ` and slides at a slope of ${k.grip}` : ""}. ${props.will}` }, { page: `e:${w.id}` });
  const now = stand(spot), glide = `transform ${props.glide}`;
  return (
    <div data-body={w.uid} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2 }}>
      {/* Who only goes down with the piano is not shown twice: the dashed piano says it. */}
      {props.then !== null && Math.abs(props.then.x - spot.x) + Math.abs(props.then.y - spot.y) > BODY / 2 && <Pale w={w} spot={props.then} floor={props.floor} />}
      <div aria-hidden="true" data-shade={w.uid} style={{ ...SHADE, transform: shadeAt(now), transition: glide }} />
      <div data-box={w.uid} style={{ position: "absolute", left: 0, top: 0, width: BODY, height: BODY, transformOrigin: "50% 100%", transform: boxAt(now), transition: glide }}><Figure w={w} ev={props.ev} /></div>
      <div {...tip} data-chip={w.uid} style={{ position: "absolute", left: 0, top: 0, width: BODY, height: BODY, transform: chipAt(now), transition: glide, pointerEvents: "auto", display: "flex", justifyContent: "center", alignItems: "flex-start" }}>
        {!isThing(w) && props.inside && (
          <span className="display" data-number={w.uid} style={{ ...CHIP, position: "relative", alignSelf: "flex-end", marginBottom: -34, padding: "1px 7px", fontSize: 21, textAlign: "center", boxShadow: `0 2px 0 ${INK.shade}` }}>
            {w.want}
            {props.left < w.want && <span style={{ display: "block", color: "var(--hot)", fontSize: 18 }}>{"→"} {props.left === 0 ? "home" : props.left}</span>}
            <span aria-hidden="true" data-was={w.uid} style={{ ...CHIP, position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", fontSize: 21, opacity: 0 }} />
          </span>
        )}
        {!isThing(w) && !props.inside && (
          <span data-tip-clear="" style={{ ...SAYS, marginTop: -props.up + (props.aloud === null ? -8 : -30) - (props.left < w.want && props.how !== "" ? 18 : 0) - over(w, props.ev) }}>
            {props.aloud !== null && <span data-says="" style={{ fontSize: 16, lineHeight: 1, padding: "7px 12px 0", whiteSpace: "nowrap" }}>{props.aloud}</span>}
            <span className="display" data-number={w.uid} style={{ ...CHIP, position: "relative" }}>
              {props.left < w.want ? <>{w.want}<span style={{ color: "var(--hot)" }}> {"→"} {props.left === 0 ? "home" : props.left}</span></> : w.want}
              {w.plays > 0 && <span data-plays={w.uid} role="img" aria-label="plays, if the turn ends level" style={{ marginLeft: 6, color: INK.leaf }}><Glyph name="note" size={22} /></span>}
              {props.slid > 0 && <span data-slid={props.slid} role="img" aria-label={`has slid ${props.slid} times this turn`} style={{ position: "absolute", left: 0, right: 0, top: -6, display: "flex", justifyContent: "center", gap: 4 }}>{Array.from({ length: props.slid }, (_, i) => <span key={i} style={{ width: 9, height: 9, borderRadius: "50%", background: INK.ochre, border: `1px solid ${INK.lacquer}` }} />)}</span>}
              <span aria-hidden="true" data-was={w.uid} style={{ ...CHIP, position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", opacity: 0 }} />
            </span>
            {props.left < w.want && props.how !== "" && <span data-how="" className="display" style={{ fontSize: 17, lineHeight: 1, padding: "0 10px 6px", whiteSpace: "nowrap", color: "var(--hot)" }}>{props.how}</span>}
            <span aria-hidden="true" style={tail(props.up)} />
          </span>
        )}
      </div>
    </div>
  );
}

const WILL: Readonly<Record<string, string>> = {
  on: "Gets on at the end of the turn. If it slopes too steeply then, he hangs from it.", put: "Puts a crate on, and goes round to the other end.", walk: "Goes three places towards the higher end.", run: "Runs to the other end.",
  settle: "Settles down: 1 heavier.", jump: "Jumps: 2 more weight this turn.", tug: "Goes to the end that hung lower when the turn began, and pulls at it.",
  tie: "Ties the end he stands at when the turn is over, and goes to the other one. A tied end moves neither up nor down for a turn.",
};

/** By how it hangs now, he can't get on when the turn ends. */
const steep = (f: Fight, uid: string): boolean => f.who.some((w) => w.uid === uid && w.place < 0 && w.plan?.do === "on" && hangs(f, w, w.plan.end));
/** The crate that stands under an end and holds it. `goes`: what is held now would lose it. */
function Prop(props: { readonly l: Lay; readonly e: End; readonly h: number; readonly goes: boolean; readonly glide: string }) {
  const { l, e, goes } = props, top = yOf(l, props.h);
  return (
    <div data-prop={e} role="img" aria-label={goes ? "the crate under it goes" : "a crate under it"} style={at({ x: e === 0 ? l.x[0] + 34 : l.x[1] - 104, y: top, w: 70, h: l.floor - top }, { transition: `top ${props.glide}, height ${props.glide}`, pointerEvents: "none", zIndex: 1 })}>
      <div style={{ position: "absolute", inset: 0, boxSizing: "border-box", border: `4px solid ${goes ? "var(--hot)" : INK.brass}`, borderRadius: 4, background: `repeating-linear-gradient(0deg, ${INK.ochre} 0 22px, ${INK.brass} 22px 26px)`, opacity: goes ? 0.45 : 1 }} />
      {goes && <span className="display" style={{ position: "absolute", left: "50%", bottom: 6, transform: "translateX(-50%)", padding: "2px 10px", borderRadius: 8, background: "var(--hot)", color: INK.ivory, fontSize: 18, whiteSpace: "nowrap" }}>THE CRATE GOES</span>}
    </div>
  );
}
/** How steeply it slopes, which is what each place takes off whoever slides; or that it is level, or counts as that. */
const Level = (props: { readonly l: Lay; readonly f: Fight; /** A key asks for level. */ readonly asked: boolean }) => ((is) => (
  <span data-level={is ? "yes" : "no"} className="display" style={{ position: "absolute", left: (props.l.x[0] + props.l.x[1]) / 2, top: yOf(props.l, (props.f.h[0] + props.f.h[1]) / 2) + LEG + 4, transform: "translateX(-50%)", padding: "2px 14px", borderRadius: 8, background: is && props.asked ? INK.ochre : INK.ivory, color: INK.lacquer, fontSize: 20, lineHeight: 1.2, whiteSpace: "nowrap", pointerEvents: "none", zIndex: 1 }}>{is ? "LEVEL" : `SLOPE ${Math.abs(slope(props.f))}`}</span>
))(isLevel(props.f));

/** How far down the painted landing its floor begins, and how wide it is for its height. */
const GROUND = { from: 0.7, wide: 16 / 9 } as const;
/** The landing as it is painted, set so that its floor begins where theirs does; under it the floor goes on. */
function Landing(props: { readonly l: Lay; readonly w: number }) {
  const url = whole("bg.fight");
  if (url === null) return null;
  const { l, w } = props, h = w / GROUND.wide;
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: w, height: 2000, overflow: "hidden", pointerEvents: "none", background: INK.floor }}>
      <img src={url} alt="" draggable={false} style={{ position: "absolute", left: 0, top: l.floor - GROUND.from * h, width: w, height: h, maxWidth: "none" }} />
      {/* Its last strip is let into the floor that goes on under the hand, and the hand's end of the floor lies in the shade. */}
      <div style={{ position: "absolute", left: 0, top: l.floor + (1 - GROUND.from) * h - 90, width: w, height: 90, background: `linear-gradient(transparent, ${INK.floor})` }} />
      <div style={{ position: "absolute", left: 0, top: l.floor + 40, width: w, height: 340, background: `linear-gradient(transparent, ${INK.shade})`, opacity: 0.55, mixBlendMode: "multiply" }} />
    </div>
  );
}
/** What the piano and the two throw on the floor under them: fainter the higher it hangs. */
const Under = ({ l, f }: { readonly l: Lay; readonly f: Fight }) => (
  <>
    <div aria-hidden="true" style={{ position: "absolute", left: l.x[0] - 10, top: l.floor - 22, width: l.x[1] - l.x[0] + 20, height: 26, borderRadius: "50%", background: INK.shade, opacity: 0.62 - 0.045 * (f.h[0] + f.h[1]) / 2, filter: "blur(5px)", mixBlendMode: "multiply", pointerEvents: "none" }} />
    {ENDS.map((e) => <div key={e} aria-hidden="true" style={{ position: "absolute", left: l.x[e] + (e === 0 ? -104 : 0), top: l.floor - f.floor[e] * l.u - 10, width: 104, height: 16, borderRadius: "50%", background: INK.shade, opacity: 0.6, filter: "blur(3px)", mixBlendMode: "multiply", pointerEvents: "none" }} />)}
  </>
);

export function Board(props: { readonly shown: Shown; /** `tried`, while the player can act. */ readonly then: Then | null; readonly rect: Rect; readonly glides: boolean; readonly prefix: string; readonly look: (key: string | null) => void; readonly press: (key: string) => void }) {
  const { fight: f, ev } = props.shown;
  const l = layIn(props.rect);
  const { then } = props;
  const now = then?.fight ?? f;
  const end = then?.end ?? f;
  const glide = tries(props.glides);
  // The moment before this one: from there everything moves.
  const seen = useRef<{ shown: Shown; was: Fight | null; h: Two; drawn: Two }>({ shown: props.shown, was: null, h: now.h, drawn: now.h });
  if (seen.current.shown !== props.shown) seen.current = { shown: props.shown, was: seen.current.shown.fight, h: now.h, drawn: seen.current.h };
  seen.current.h = now.h;
  const { was, drawn } = seen.current;
  const goers = was === null || ev === null ? [] : was.who.filter((w) => f.who.every((x) => x.uid !== w.uid));
  const k = speedFactor[useSnap().shell.settings.speed];
  const root = useRef<HTMLDivElement>(null), air = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (ev === null) settle();
    else if (was !== null && k > 0) play({ root: root.current!, air: air.current!, l, was, drawn, shown: props.shown, pace: k, glides: props.glides });
  }, [props.shown]);
  const ups = raised(l, now === f ? f : { ...f, h: now.h }, ev);
  const later = (w: Body): Spot | null => ((x) => (then === null || x === undefined ? null : spotOf(l, end, x)))(end.who.find((x) => x.uid === w.uid));
  const grabbed = useRef(0);
  /** As far as the hand has gone, so far goes the end, and no further than it can. */
  const rungAt = (e: End, y: number): string | null => {
    const u = (root.current?.getBoundingClientRect().height ?? 1) / (root.current?.offsetHeight || 1) * l.u;
    const want = f.h[e] + Math.round((grabbed.current - y) / u), step = want > f.h[e] ? -1 : 1;
    for (let h = want; h !== f.h[e]; h += step) if (door.read(f, `lift:${e}=${h}`) !== null) return `${props.prefix}lift:${e}=${h}`;
    return null;
  };
  const drag = (e: End) => ({
    onPointerDown(v: PointerEvent) {
      grabbed.current = v.clientY;
      v.currentTarget.setPointerCapture(v.pointerId);
    },
    onPointerMove: (v: PointerEvent) => void (v.currentTarget.hasPointerCapture(v.pointerId) && props.look(rungAt(e, v.clientY))),
    onPointerUp(v: PointerEvent) {
      if (!v.currentTarget.hasPointerCapture(v.pointerId)) return;
      v.currentTarget.releasePointerCapture(v.pointerId);
      const key = rungAt(e, v.clientY);
      props.look(null);
      if (key !== null) props.press(key);
    },
  });
  return (
    <div ref={root} data-region="board" className={props.glides ? IDLE.on : undefined} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <Landing l={l} w={props.rect.w + 2 * props.rect.x} />
      {whole("bg.fight") === null && <div aria-hidden="true" style={at({ x: props.rect.x - 40, y: l.floor, w: props.rect.w + 80, h: FOOT + 500 }, { background: INK.slab, borderTop: `4px solid ${INK.shade}` })} />}
      {f.lift !== null && <Cabin l={l} f={f} />}
      {hasRope(f) && <Pipes l={l} />}
      {ENDS.map((e) => (f.floor[e] > 0 || (was !== null && was.floor[e] > 0)) && <div key={e} aria-hidden="true" data-floor={e} style={at({ x: e === 0 ? l.x[0] - 300 : l.x[1] - 60, y: l.floor - TOP * l.u, w: f.lift === null ? 360 : cabinIn(l).x + cabinIn(l).w + 12 - l.x[1] + 60, h: TOP * l.u }, { clipPath: `inset(0 0 0 0)`, overflow: "hidden", pointerEvents: "none" })}><div style={{ height: "100%", background: INK.seam, borderTop: `6px solid ${INK.brass}`, transform: `translateY(${(TOP - f.floor[e]) * l.u}px)` }} /></div>)}
      {then !== null && now === f && <Grand l={l} h={end.h} glide="0ms" ghost down={end.down !== null} />}
      {then !== null && inHand(f, "back") && (f.began[0] !== now.h[0] || f.began[1] !== now.h[1]) && <svg aria-hidden="true" data-began="" width="1" height="1" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}><path d={`M${l.x[0] - 20} ${yOf(l, f.began[0])}L${l.x[1] + 20} ${yOf(l, f.began[1])}`} stroke={INK.ochre} strokeWidth={4} strokeDasharray="3 9" strokeLinecap="round" /></svg>}
      {ENDS.map((e) => f.prop[e] > 0 && <Prop key={e} l={l} e={e} h={now.h[e]} goes={then !== null && end.prop[e] === 0} glide={glide} />)}
      {ENDS.map((e) => f.prop[e] === 0 && now.prop[e] > 0 && <Prop key={e} l={l} e={e} h={now.h[e]} goes={false} glide="0ms" />)}
      <Under l={l} f={now} />
      {ENDS.map((e) => <Mover key={e} l={l} e={e} h={now.h[e]} floor={f.floor[e]} glide={glide} />)}
      <Grand l={l} h={lain(now)} glide={glide} lid={f.lid} skate={now.skate} falls={then !== null && f.lid.includes("cake") && !end.lid.includes("cake")} />
      {then !== null && now !== f && <Grand l={l} h={end.h} glide="0ms" ghost down={end.down !== null} />}
      {f.tied !== null && <Rope l={l} e={f.tied} h={now.h[f.tied]} />}
      {then !== null && end.tied !== null && end.down === null && <Rope l={l} e={end.tied} h={end.h[end.tied]} next />}
      <Level l={l} f={now} asked={now.lid.includes("bowl") || now.stay.near > 0 || now.stay.tune > 0 || now.just.quiet > 0 || now.who.some((w) => w.plays > 0) || inHand(f, "play", "quiet", "tune", "near")} />
      {ENDS.map((e) => <Ladder key={e} l={l} e={e} f={now === f ? f : { ...f, h: now.h, arms: now.arms }} end={end} prefix={props.prefix} look={props.look} counts={(h, gone) => (then !== null && gone && (now.stay.worn > 0 || inHand(f, "worn"))) || (then !== null && inHand(f, "play") && isLevel(now) && h > Math.max(...now.h))} />)}
      {ENDS.map((e) => <Scale key={e} l={l} e={e} weigh={then?.weigh ?? (ev?.t === "weigh" ? ev : null)} f={now} down={then !== null && end.h[e] <= end.floor[e]} ties={then !== null && end.tied === e} owes={(then === null ? f : end).owe[e]} />)}
      {f.who.map((w) => <Person key={w.uid} w={w} inside={inLift(f).includes(w)} floor={l.floor} up={ups.get(w.uid) ?? 0} spot={spotOf(l, now === f ? f : { ...f, h: now.h }, w)} then={then === null || then.still ? later(w) : (() => { const x = now.who.find((y) => y.uid === w.uid); return x === undefined ? null : spotOf(l, now, x); })()} left={then?.left[w.uid] ?? w.want} aloud={then !== null && steep(now, w.uid) ? "Too steep!" : f.turn === 1 ? "Put it down!" : null} how={then?.how[w.uid] ?? ""} ev={ev} will={isThing(w) ? "" : (now.who.find((x) => x.uid === w.uid) ?? w).plan === null ? "Does nothing this turn." : (WILL[w.plan?.do ?? ""] ?? "")} glide={glide} slid={then !== null && (now.just.again > 0 || inHand(f, "again")) ? (now.who.find((x) => x.uid === w.uid)?.slid ?? 0) : 0} />)}
      {f.lift !== null && <Doors l={l} f={f} now={now} end={end} was={was} ev={ev} />}
      {/* Where its floor will be under her end. */}
      {then !== null && f.lift !== null && end.floor[1] > now.floor[1] && <div data-rises="" aria-hidden="true" style={{ position: "absolute", left: l.x[1] - 60, top: l.floor - end.floor[1] * l.u, width: 200, height: 0, borderTop: `4px dashed ${end.down === 1 ? "var(--hot)" : INK.ivory}`, zIndex: 3, pointerEvents: "none" }}><span className="display" style={{ position: "absolute", left: 66, top: -13, padding: "1px 9px", borderRadius: 7, background: INK.ivory, color: INK.lacquer, fontSize: 16, lineHeight: 1.25, whiteSpace: "nowrap" }}>UP {end.floor[1] - now.floor[1]}</span></div>}
      {goers.map((w) => <Goer key={w.uid} w={w} ev={ev} />)}
      {then !== null && (then.still ? end : now).who.filter((x) => f.who.every((w) => w.uid !== x.uid)).map((x) => <Pale key={x.uid} w={x} spot={spotOf(l, then.still ? end : now, x)} floor={l.floor} />)}
      {(ev?.t === "go" || ev?.t === "lift") && ev.last === true && <div className="display" data-won="" style={{ /* The lift has gone down first. */ ...(ev.t === "lift" && props.glides ? { animation: `pid-late 1ms step-end ${when(ev).land * k}ms both` } : {}), position: "absolute", left: "50%", top: l.floor - TOP * l.u - 40, transform: "translateX(-50%)", padding: "10px 34px", borderRadius: 14, background: INK.lacquer, color: INK.lamp, border: `3px solid ${INK.lamp}`, fontSize: 44, lineHeight: 1.2, whiteSpace: "nowrap", zIndex: 6 }}>ALL GONE HOME</div>}
      <div ref={air} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5 }} />
      {then !== null && ENDS.filter((e) => f.tied !== e).map((e) => <div key={e} aria-hidden="true" data-end={e} {...drag(e)} style={at({ x: l.x[e] + (e === 0 ? 14 : -74), y: yOf(l, now.h[e]) - THICK / 2 - 30, w: 60, h: 60 }, { zIndex: 4, pointerEvents: "auto", borderRadius: "50%", cursor: "ns-resize", touchAction: "none", background: HUE[e], border: `4px solid ${INK.ivory}`, boxShadow: `0 3px 8px ${INK.shade}`, display: "flex", alignItems: "center", justifyContent: "center" })}><svg width="26" height="34" viewBox="0 0 26 34"><path d="M13 0l11 13H2ZM13 34l11-13H2Z" fill={INK.ivory} /></svg></div>)}
    </div>
  );
}
