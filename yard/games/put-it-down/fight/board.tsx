// The landing as it is drawn, and all the page asks of it (client/fight.tsx). The piano hangs between the two; beside each end stands a
// ladder of the heights that end can still be lifted to, and a press on a rung, or a drag of the end, sends it there. A pale piano shows
// where it will hang when the turn ends, pale people where they will be, and under each of the two stands what weighs on that end over
// what is there to hold it.

import type { PointerEvent } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { type Place, TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { HUE, INK } from "../client/skin.tsx";
import { type Body, ENDS, type End, type Ev, type Fight, PLACES, type Shown, TOP, isThing, kindOf, turnOver } from "./beam.ts";
import { door, readKey } from "./door.ts";

const THICK = 46;
const BODY = 118;
const FOOT = 74;

type Lay = { readonly x: readonly [number, number]; readonly floor: number; readonly u: number };
const layIn = (r: Rect): Lay => {
  const long = Math.min(r.w * 0.5, 920);
  return { x: [r.x + (r.w - long) / 2, r.x + (r.w + long) / 2], floor: r.y + r.h - FOOT, u: Math.min(52, (r.h - FOOT - THICK - BODY - 34) / TOP) };
};
/** The underside of the piano, at a height. */
const yOf = (l: Lay, h: number): number => l.floor - h * l.u;
type Spot = { readonly x: number; readonly y: number; readonly turn: number };
const tilt = (l: Lay, h: readonly [number, number]): number => (Math.atan2(yOf(l, h[1]) - yOf(l, h[0]), l.x[1] - l.x[0]) * 180) / Math.PI;
/** Where one's feet are. */
function spotOf(l: Lay, f: Fight, w: Body): Spot {
  if (w.place >= 0) {
    const t = (w.place + 0.5) / PLACES;
    return { x: l.x[0] + (l.x[1] - l.x[0]) * t, y: yOf(l, f.h[0] + (f.h[1] - f.h[0]) * t) - THICK, turn: tilt(l, f.h) };
  }
  const row = f.who.filter((x) => x.place < 0 && x.side === w.side && kindOf(x).way !== "lift");
  const i = row.findIndex((x) => x.uid === w.uid);
  const lift = f.who.some((x) => kindOf(x).way === "lift") && w.side === 1;
  const step = Math.min(116, 330 / Math.max(1, row.length));
  return { x: w.side === 0 ? l.x[0] - 178 - i * step : l.x[1] + 178 + i * step, y: l.floor - (lift ? f.floor[1] * l.u : 0), turn: 0 };
}

const named = (w: Body): string => `who-${w.uid}`;
/** The people, as the hand knows them. */
export const placesOf = (f: Fight, r: Rect): readonly Place[] => f.who.filter((w) => !isThing(w)).map((w) => ((s) => ({ name: named(w), rect: { x: s.x - BODY / 2, y: s.y - BODY, w: BODY, h: BODY }, says: kindOf(w).name }))(spotOf(layIn(r), f, w)));
/** The card a key of the fight plays, and the place it is let go on; null for a key that plays none. */
export function playOf(key: string): { readonly uid: string; readonly at: string } | null {
  const does = readKey(key);
  return does === null || !("uid" in does) ? null : { uid: does.uid, at: does.aim === null ? TABLE : `who-${does.aim}` };
}

/** The fight with the held act done (its key, or null for none), and what the turn's end would then do. */
export type Then = { readonly fight: Fight; readonly end: Fight; readonly weigh: Extract<Ev, { t: "weigh" }> | null; readonly lost: Readonly<Record<string, number>> };
export function tried(f: Fight, key: string | null): Then {
  const act = key === null ? null : door.read(f, key);
  const done = act === null ? null : door.step(f, act);
  const fight = done?.state ?? f;
  const end = door.forecast(fight);
  const log: Shown[] = [];
  turnOver(structuredClone(fight), log);
  const weigh = log.map((m) => m.ev).find((e): e is Extract<Ev, { t: "weigh" }> => e?.t === "weigh") ?? null;
  const lost: Record<string, number> = {};
  for (const w of f.who) if (!isThing(w)) lost[w.uid] = w.want - (fight.who.find((x) => x.uid === w.uid)?.want ?? 0);
  return { fight, end, weigh, lost };
}

const ms = (glides: boolean, m: number): string => (glides ? `${m}ms cubic-bezier(.35,.05,.45,1)` : "0ms");

function Grand(props: { readonly l: Lay; readonly h: readonly [number, number]; readonly glide: string; readonly ghost?: boolean; readonly down?: boolean }) {
  const { l, h } = props;
  const long = l.x[1] - l.x[0];
  const ink = props.down === true ? INK.rust : INK.lacquer;
  const y = (yOf(l, h[0]) + yOf(l, h[1])) / 2 - THICK;
  const keys = 52;
  return (
    <svg aria-hidden="true" width={long} height={THICK + 60} viewBox={`0 0 ${long} ${THICK + 60}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transformOrigin: `${long / 2}px ${THICK}px`, transform: `translate(${l.x[0]}px, ${y}px) rotate(${tilt(l, h)}deg)`, transition: `transform ${props.glide}`, pointerEvents: "none" }}>
      {props.ghost === true ? (
        <rect x={2} y={2} width={long - 4} height={THICK - 4} rx={6} fill={ink} fillOpacity={0.1} stroke={ink} strokeWidth={3} strokeDasharray="12 9" />
      ) : (
        <>
          {[0.08, 0.5, 0.92].map((t) => <path key={t} d={`M${long * t - 9} ${THICK}h18l-4 44h-10Z`} fill={INK.lacquer} />)}
          {[0.08, 0.5, 0.92].map((t) => <circle key={t} cx={long * t} cy={THICK + 48} r={7} fill={INK.brass} />)}
          <rect width={long} height={THICK} rx={5} fill={INK.lacquer} />
          <rect x={6} y={3} width={long - 12} height={5} rx={2} fill={INK.sky} opacity={0.55} />
          {Array.from({ length: keys }, (_, i) => <rect key={i} x={12 + (i * (long - 24)) / keys} y={16} width={(long - 24) / keys - 1.5} height={24} rx={1.5} fill={INK.ivory} />)}
          {Array.from({ length: keys }, (_, i) => ([0, 1, 3, 4, 5].includes(i % 7) && i < keys - 1 ? <rect key={i} x={12 + ((i + 0.68) * (long - 24)) / keys} y={16} width={((long - 24) / keys) * 0.6} height={14} fill={INK.lacquer} /> : null))}
        </>
      )}
    </svg>
  );
}

/** One of the two, flat for now: the feet on the floor, the hands under the end, the knees bent as it comes down. */
function Mover(props: { readonly l: Lay; readonly e: End; readonly h: number; readonly floor: number; readonly glide: string }) {
  const { l, e, h } = props;
  const s = e === 0 ? 1 : -1;
  const x = l.x[e] - s * 46;
  const ground = l.floor - props.floor * l.u;
  const hand = Math.min(ground - 14, yOf(l, h) - 6);
  const tall = Math.max(74, Math.min(e === 0 ? 176 : 142, ground - hand + 34));
  const wide = e === 0 ? 40 : 56;
  const top = ground - tall;
  const d = `M${x - wide / 2} ${top + 44}h${wide}l${6} ${tall - 104}l-4 60h-${wide * 0.36}l-6 -44l-6 44h-${wide * 0.36}l-6 -60Z`;
  return (
    <svg aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none", zIndex: 1 }}>
      <g style={{ transition: `all ${props.glide}` }}>
        <path d={d} fill={HUE[e]} />
        <circle cx={x} cy={top + 24} r={e === 0 ? 18 : 20} fill={INK.skin} />
        <path d={`M${x - 20} ${top + 20}q20 -34 40 0Z`} fill={INK.lacquer} />
        <path d={`M${x + s * wide * 0.3} ${top + 58}Q${x + s * 44} ${(top + 58 + hand) / 2 + 26} ${l.x[e] + s * 12} ${hand}`} stroke={INK.linen} strokeWidth={14} strokeLinecap="round" fill="none" />
      </g>
    </svg>
  );
}

/** A ladder of heights: the rungs it can go to now, those it can't pay for, and those that are lost for good. */
function Ladder(props: { readonly l: Lay; readonly e: End; readonly f: Fight; readonly end: Fight; readonly prefix: string; readonly look: (key: string | null) => void }) {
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
        return (
          <span key={h} data-rung={`${e}-${h}`} onPointerEnter={() => props.look(key)} onPointerLeave={() => props.look(null)} style={at({ x, y: yOf(l, h) - l.u / 2, w: 44, h: l.u }, { zIndex: 3 })}>
            <ActionButton actionKey={gone || under ? null : key} tip={null} label={`${e === 0 ? "His" : "Her"} end to ${h}${up > 0 ? `, costs ${up} strength` : ""}`} style={{ width: "100%", height: "100%", minWidth: 0, minHeight: 0, padding: 0, border: "none", background: "transparent", boxShadow: "none" }}>
              <span style={{ display: "block", height: here ? 12 : 8, borderRadius: 4, margin: "0 2px", background: gone ? "transparent" : goes ? "repeating-linear-gradient(90deg, var(--hot) 0 7px, transparent 7px 11px)" : here ? HUE[e] : INK.linen, border: gone ? `2px dashed ${INK.stone}` : `1px solid ${INK.lacquer}`, opacity: gone ? 0.35 : up > f.arms[e] ? 0.45 : 1 }} />
            </ActionButton>
          </span>
        );
      })}
    </>
  );
}

/** What weighs on an end, over the strength there to hold it. A weight nobody holds is red. */
function Scale(props: { readonly l: Lay; readonly e: End; readonly weigh: Then["weigh"]; readonly f: Fight }) {
  const { l, e, weigh, f } = props;
  const heavy = weigh?.heavy[e] ?? 0;
  const held = weigh?.held[e] ?? f.arms[e];
  const full = f.rules[e === 0 ? "his" : "hers"]!;
  const tip = useTip({ title: e === 0 ? "His end" : "Her end", line: `${heavy} will weigh on it and ${held} strength is there to hold it.${heavy > held ? ` It sinks ${heavy - held}, and can't be lifted that high again.` : ""}` });
  const one = (key: string, style: object) => <span key={key} style={{ width: 20, height: 20, boxSizing: "border-box", ...style }} />;
  const w = 26 * Math.max(heavy, held, full) + 8;
  return (
    <div {...tip} role="img" aria-label={`${e === 0 ? "His" : "Her"} end: ${heavy} weighs on it, ${held} to hold it`} style={at({ x: e === 0 ? l.x[0] - 122 : l.x[1] + 122 - w, y: l.floor + 14, w, h: 54 }, { zIndex: 3, display: "grid", gridTemplateRows: "22px 24px", gap: 4 })}>
      <span style={{ display: "flex", gap: 6, justifyContent: e === 0 ? "flex-start" : "flex-end" }}>{Array.from({ length: heavy }, (_, i) => one(`w${i}`, { background: i < held ? INK.lacquer : "var(--hot)", borderRadius: 3, ...(i < held ? {} : { outline: `2px solid ${INK.ivory}` }) }))}</span>
      <span style={{ display: "flex", gap: 6, justifyContent: e === 0 ? "flex-start" : "flex-end" }}>{Array.from({ length: Math.max(held, full) }, (_, i) => one(`h${i}`, { borderRadius: "50%", background: i < held ? HUE[e] : "transparent", border: `3px solid ${HUE[e]}`, opacity: i < held ? 1 : 0.4 }))}</span>
    </div>
  );
}

function Person(props: { readonly w: Body; readonly spot: Spot; readonly then: Spot | null; readonly left: number; readonly lost: number; readonly will: string; readonly glide: string }) {
  const { w, spot } = props;
  const k = kindOf(w);
  const tip = useTip({ title: k.name, line: `Wants it ${w.want}. Weighs ${w.weight}${k.grip < 9 ? ` and slides at a slope of ${k.grip}` : ""}. ${props.will}` }, { page: `e:${w.id}` });
  const body = (s: Spot, more: object) => (
    <div style={{ position: "absolute", left: 0, top: 0, width: BODY, height: BODY, transformOrigin: "50% 100%", transform: `translate(${s.x - BODY / 2}px, ${s.y - BODY + 2}px) rotate(${s.turn}deg)`, transition: `transform ${props.glide}`, ...more }}><Art artKey={`foe/${w.id}`} w={BODY} h={BODY} fit="contain" /></div>
  );
  const size = isThing(w) ? 0 : 1;
  return (
    <div data-body={w.uid} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2 }}>
      {props.then !== null && Math.abs(props.then.x - spot.x) + Math.abs(props.then.y - spot.y) > 6 && body(props.then, { opacity: 0.32, transition: "none" })}
      {body(spot, {})}
      <div {...tip} style={{ position: "absolute", left: 0, top: 0, width: BODY, height: BODY, transform: `translate(${spot.x - BODY / 2}px, ${spot.y - BODY - 26}px)`, transition: `transform ${props.glide}`, pointerEvents: "auto", display: "flex", justifyContent: "center", alignItems: "flex-start" }}>
        {size === 1 && <span className="display" style={{ background: INK.ivory, color: INK.lacquer, borderRadius: 12, padding: "1px 10px", fontSize: 22, lineHeight: 1.15, boxShadow: `0 2px 0 ${INK.shade}` }}>{props.left < w.want ? <>{w.want}<span style={{ color: "var(--hot)" }}> {"→"} {props.left}</span></> : w.want}</span>}
      </div>
      {props.lost > 0 && <span className="display" style={{ position: "absolute", left: spot.x - 40, top: spot.y - BODY - 74, width: 80, textAlign: "center", fontSize: 40, color: "var(--hot)", WebkitTextStroke: `6px ${INK.ivory}`, paintOrder: "stroke fill", animation: "yardRise 700ms ease-out" }}>-{props.lost}</span>}
    </div>
  );
}

const WILL: Readonly<Record<string, string>> = {
  on: "Gets on.", hang: "It slopes too steeply to get on: hangs from it instead.", put: "Puts a crate on, and goes round to the other end.", walk: "Goes three places towards the higher end.", run: "Runs to the other end.",
  settle: "Settles down: 1 heavier.", jump: "Jumps: 2 more weight this turn.", tug: "Goes to the end that hung lower when the turn began, and pulls at it.", rise: "Its floor comes up 1 under her end.", open: "Lets somebody out.",
};

export function Board(props: { readonly shown: Shown; /** `tried`, while the player can act. */ readonly then: Then | null; readonly rect: Rect; readonly glides: boolean; readonly prefix: string; readonly look: (key: string | null) => void; readonly press: (key: string) => void }) {
  const { fight: f, ev } = props.shown;
  const l = layIn(props.rect);
  const { then } = props;
  const now = then?.fight ?? f;
  const end = then?.end ?? f;
  const glide = ms(props.glides, Math.max(120, props.shown.ms - 60));
  const lost = ev !== null && "lost" in ev ? ev.lost : {};
  const later = (w: Body): Spot | null => ((x) => (then === null || x === undefined ? null : spotOf(l, end, x)))(end.who.find((x) => x.uid === w.uid));
  const rungAt = (e: End, y: number): string | null => {
    const near = ENDS.length && [...document.querySelectorAll<HTMLElement>(`[data-rung^="${e}-"]`)].map((n) => ((b) => ({ h: Number(n.dataset["rung"]!.slice(2)), off: Math.abs(b.top + b.height / 2 - y) }))(n.getBoundingClientRect())).sort((a, b) => a.off - b.off)[0];
    if (!near) return null;
    const key = `lift:${e}=${near.h}`;
    return door.read(f, key) === null ? null : props.prefix + key;
  };
  const drag = (e: End) => ({
    onPointerDown: (v: PointerEvent) => v.currentTarget.setPointerCapture(v.pointerId),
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
    <div data-region="board" style={{ position: "absolute", inset: 0 }}>
      <div aria-hidden="true" style={at({ x: props.rect.x - 40, y: l.floor, w: props.rect.w + 80, h: FOOT + 60 }, { background: INK.slab, borderTop: `4px solid ${INK.shade}` })} />
      {ENDS.map((e) => f.floor[e] > 0 && <div key={e} aria-hidden="true" style={at({ x: e === 0 ? l.x[0] - 300 : l.x[1] - 60, y: l.floor - f.floor[e] * l.u, w: 360, h: f.floor[e] * l.u }, { background: INK.seam, borderTop: `6px solid ${INK.brass}`, transition: `all ${glide}` })} />)}
      {then !== null && now === f && <Grand l={l} h={end.h} glide="0ms" ghost down={end.down !== null} />}
      {ENDS.map((e) => <Mover key={e} l={l} e={e} h={now.h[e]} floor={f.floor[e]} glide={glide} />)}
      <Grand l={l} h={now.h} glide={now === f ? glide : "120ms ease-out"} />
      {then !== null && now !== f && <Grand l={l} h={end.h} glide="0ms" ghost down={end.down !== null} />}
      {ENDS.map((e) => <Ladder key={e} l={l} e={e} f={now === f ? f : { ...f, h: now.h, arms: now.arms }} end={end} prefix={props.prefix} look={props.look} />)}
      {ENDS.map((e) => <Scale key={e} l={l} e={e} weigh={then?.weigh ?? (ev?.t === "weigh" ? ev : null)} f={now} />)}
      {f.who.map((w) => <Person key={w.uid} w={w} spot={spotOf(l, now === f ? f : { ...f, h: now.h }, w)} then={now === f ? later(w) : (() => { const x = now.who.find((y) => y.uid === w.uid); return x === undefined ? null : spotOf(l, now, x); })()} left={w.want - (then?.lost[w.uid] ?? 0)} lost={lost[w.uid] ?? 0} will={w.plan === null ? "" : (WILL[w.plan.do] ?? "")} glide={glide} />)}
      {then !== null && (now === f ? end : now).who.filter((x) => f.who.every((w) => w.uid !== x.uid)).map((x) => ((s) => <div key={x.uid} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: BODY, height: BODY, transformOrigin: "50% 100%", transform: `translate(${s.x - BODY / 2}px, ${s.y - BODY + 2}px) rotate(${s.turn}deg)`, opacity: 0.32, pointerEvents: "none", zIndex: 2 }}><Art artKey={`foe/${x.id}`} w={BODY} h={BODY} fit="contain" /></div>)(spotOf(l, now === f ? end : now, x)))}
      {then !== null && ENDS.map((e) => <div key={e} aria-hidden="true" data-end={e} {...drag(e)} style={at({ x: l.x[e] - 30, y: yOf(l, now.h[e]) - THICK / 2 - 30, w: 60, h: 60 }, { zIndex: 4, borderRadius: "50%", cursor: "ns-resize", touchAction: "none", background: HUE[e], border: `4px solid ${INK.ivory}`, boxShadow: `0 3px 8px ${INK.shade}`, display: "flex", alignItems: "center", justifyContent: "center" })}><svg width="26" height="34" viewBox="0 0 26 34"><path d="M13 0l11 13H2ZM13 34l11-13H2Z" fill={INK.ivory} /></svg></div>)}
    </div>
  );
}
