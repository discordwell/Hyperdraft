// The chart of an act: how deep the wells are round the planet it lies by, the stops, and the ways between them with a mark for each day. Pointing
// at a stop draws the way there and says what it costs and what stands at the end of it; one press goes.

import type { CSSProperties, PointerEvent } from "react";
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { book } from "../content/game.ts";
import { journeys } from "../rules/chart.ts";
import type { Observation, SeenStop } from "../rules/observe.ts";
import { healBy } from "../rules/reckon.ts";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { Grip, Organ } from "./card.tsx";
import { partWide, partsRoom } from "./chart-css.ts";
import type { Cost } from "../fight/cost.ts";
import { useCost, useReckoning } from "./cost.ts";
import { Craft } from "./craft.tsx";
import { CITY, Quarters } from "./city.tsx";
import { groupName, nameOf } from "./engine.ts";
import { painting } from "./fight.tsx";
import { faceOf, linesOf } from "./face.ts";
import { calm, under } from "./her-layer.tsx";
import { useLights } from "./move/arrive.tsx";
import { pace, quick, sails as wayMs } from "./move/pace.ts";
import type { Rest } from "./mouse.ts";
import { mouseAt, moved } from "./mouse.ts";
import { Face } from "./marks.tsx";
import { Bare, Light, Node, STOP_PICTURES, reach } from "./node.tsx";
import type { At } from "./orbit.ts";
import { ROOM, daysOn } from "./orbit.ts";
import type { Props } from "./parts.tsx";
import { Choice, Go, Page, Tile, barOf, daysWill, isPhone } from "./parts.tsx";
import type { People } from "./peoples.ts";
import { partIn } from "../look/parts.ts";
import { peopleOf } from "./peoples.ts";
import type { Place } from "./place.ts";
import { grown, kept, placeOf } from "./place.ts";
import { point } from "./point.ts";
import { beginWords } from "./say.ts";
import { flickers, floats } from "./rocks.ts";
import { Said } from "./steps/said.tsx";
import { body } from "./ship.ts";
import type { Moored } from "./ships.ts";
import { HULL, moor } from "./ships.ts";
import { sound } from "./sound/mouth.ts";
import { paintBehind } from "./spine-ground.ts";
import { HAND, SPINE_CSS } from "./spine.ts";
import { hullOf, stopLine, stopName, whoOf } from "./stop.ts";
import type { Flow } from "./vessels.ts";
import { grow, twigs, vessel } from "./vessels.ts";
import { ABOARD, CHART, SAID, STOPS, days } from "./words.ts";

function layout(box: DesignBox) {
  const { w, h } = box.size;
  const phone = isPhone(box);
  const bar = barOf(box);
  const strip = phone ? 0 : 214;
  const city = phone ? 46 : 84;
  // She can lie to the left of the first stop, where no way is.
  // The line under the bar has its own band: no stop and no way comes up into it.
  const [head, foot] = phone ? [44, 34] : [88, 46];
  return { phone, bar, strip, city, cityX: w - city * 1.15 - (phone ? 8 : 26), foot, x: phone ? 40 : 146, y: bar + head, w: w - (phone ? 40 + 60 + city * 2 : 146 + 70 + city * 2 + 26), h: h - bar - strip - head - foot };
}

/** Where she lies at a stop: beside it, on whichever side she covers no stop and least of the ways, least of all one she can take now (`dear`), and rather above or under the way than ahead on it (asked for so, 2026-12-23). `y0`: how far up she can lie with her stern at `left`. */
function berth(at: At, stops: readonly At[], ways: readonly { readonly points: readonly At[]; readonly dear: boolean }[], w: number, ground: { readonly x0: number; readonly x1: number; readonly y0: (left: number) => number; readonly y1: number }): At {
  const [a, b] = [w * 0.52, w * 0.18];
  const off = w * 0.14;
  let best: At = { x: at.x, y: at.y - b - off };
  let least = Infinity;
  for (const far of [1, 1.3, 1.65, 2, 2.5, 3, 3.4]) for (let k = 0; k < 48; k++) {
    const turn = (k / 48) * 2 * Math.PI, c = { x: at.x + Math.cos(turn) * (a + off) * far, y: at.y + Math.sin(turn) * (b + off) * far };
    const over = (p: At, more: number): boolean => ((p.x - c.x) / (a + more)) ** 2 + ((p.y - c.y) / (b + more)) ** 2 < 1;
    const out = c.x - a < ground.x0 || c.x + a > ground.x1 || c.y - b < ground.y0(c.x - a) || c.y + b > ground.y1;
    const cost = (out ? 900 : 0) + stops.filter((p) => p !== at && over(p, 30)).length * 300 + ways.reduce((sum, { points, dear }) => sum + points.filter((p) => over(p, 8)).length * (dear ? 16 : 5), 0) + (far - 1) * 14 + Math.max(0, c.x - at.x) * 0.25;
    if (cost < least) [best, least] = [c, cost];
  }
  return best;
}

/** The line from the ring of her stop to her side, so that it is plain which ring is hers. */
function lies(ring: At, her: At, w: number): string {
  const [dx, dy] = [her.x - ring.x, her.y - ring.y];
  const far = Math.hypot(dx, dy) || 1;
  // Where the line meets her body, which is an ellipse for this.
  const side = 1 - 1 / Math.hypot(dx / (w * 0.44), dy / (w * 0.1));
  const from = Math.min(1, 11 / far);
  return side <= from ? "" : `M${ring.x + dx * from} ${ring.y + dy * from}L${ring.x + dx * side} ${ring.y + dy * side}`;
}

/** What lies behind it all, painted again when the act or the window changes. */
function Ground({ box, act, seed, place, head }: { readonly box: DesignBox; readonly act: number; readonly seed: string; readonly place: Place; /** Where the act's name stands. */ readonly head: At | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const key = [act, seed, innerWidth, innerHeight, devicePixelRatio, box.scale, box.offset.x, box.offset.y].join();
  useLayoutEffect(() => { if (canvas.current !== null) paintBehind(canvas.current, Math.min(2, devicePixelRatio), { w: innerWidth, h: innerHeight, act, key: seed, place: grown(place, box.scale, box.offset), head: head && { x: box.offset.x + (head.x - 8) * box.scale, y: box.offset.y + (head.y - 12) * box.scale, w: 350 * box.scale, h: 54 * box.scale } }); }, [key]);
  return createPortal(<div className="pl-ground"><canvas ref={canvas} /></div>, under().sheet);
}
/** The two ends of a way as one name. */
const pair = (a: string, b: string): string => (a < b ? `${a} ${b}` : `${b} ${a}`);
const pairs = (way: readonly string[]): string[] => way.slice(1).map((b, i) => pair(way[i] as string, b));
const RANK: readonly Flow[] = ["gone", "open", "next", "been", "later", "lit"];

/** Viviston, the picture everybody aboard has seen: its lights go out one by one, and those a journey would cost
 *  tremble as it is pointed at. The heart of the city is the last to go. */
function City({ shown, lit: has, to: then, max, r, x, y }: { readonly shown: number; readonly lit: number; /** What a journey would leave; null while none is thought of. */ readonly to: number | null; readonly max: number; readonly r: number; readonly x: number; readonly y: number }) {
  // They go out here as they do in the bar.
  const lit = useLights(has), to = then ?? lit, [came] = useState(lit);
  const w = r * 2.6 - 12, h = r * 1.76, s = (w * 0.95) / 1000;
  return (
    <div className="pl-city" style={{ left: x - r * 1.3, top: y - r, width: r * 2.6 }}>
      <span style={{ height: h }}>
        <Quarters s={s} shown={shown} far of={max} style={{ left: w * 0.02, top: h * 0.44 - s * 500 * CITY }}
          quarter={(n) => ({ "data-lit": n < lit, "data-goes": n < lit && n >= to, "data-comes": n >= lit && n < to, "data-out": n >= lit && n < came, style: n < Math.min(lit, to) ? flickers(n) : undefined })} />
      </span>
      <b>{CHART.city(lit)}</b><small>{CHART.helps(lit)}</small>
    </div>
  );
}

/** What a ship may carry, on the dark plate itself, `w` by `h` with its name under it: in the hand that is painted with it, down to its wrist, or alone while there is none (asked for so, 2026-12-23). */
function Carried({ id, w, h, size }: { readonly id: string; readonly w: number; readonly h: number; readonly size: number }) {
  const card = { id, level: 0, way: null } as const, face = faceOf(card), held = partIn(id);
  return (
    <span className="hf-stamp pl-carried" style={{ width: w, fontSize: size }}>
      <span style={{ width: w, height: h }}>{held !== null ? <img src={held.src} alt="" draggable={false} style={{ width: (h / HANDFUL / held.hand.h) * held.hand.w }} /> : <Organ card={card} w={w} h={h} />}<Grip face={face} size={Math.min(20, h * 0.44)} /></span>
      <b>{face.name}</b>
    </span>
  );
}
/** So much of a painted hand, from the top, is the thing and the fingers on it. */
const HANDFUL = 0.66;

/** How large the pictures of the ships are that stand at a stop, by how many they are. */
const shipsWide = (kind: SeenStop["kind"], n: number, phone: boolean): number => (kind === "boss" ? 150 : kind === "hard" ? Math.min(112, 260 / n) : [0, 78, 64, 104][n] ?? 46) * (phone ? 0.56 : 1);
/** How large the badge of a stop is: a prison ship is no common fight, and is seen to be none. */
const badgeWide = (kind: SeenStop["kind"]): number => (kind === "boss" ? 70 : kind === "hard" ? 62 : 48);
const badgeSize = (kind: SeenStop["kind"], phone: boolean): number => badgeWide(kind) * (phone ? 0.64 : 1);
/** Whether its own ships say what it is: a fight she can take now. */
const isLight = (kind: SeenStop["kind"], ships: number): boolean => kind === "fight" && ships > 0;
/** How wide and high its mark is, where so many ships of its own lie round it. */
const markOf = (kind: SeenStop["kind"], ships: number, phone: boolean): readonly [w: number, h: number] => { const size = badgeSize(kind, phone); return isLight(kind, ships) ? [size * 0.6, size * 0.6] : /* another ship than the Harrow lies beside its badge */ kind === "boss" && ships > 0 ? [size, size] : reach(kind, size); };
/** How far it reaches from its middle, its rim with it; round a mere light there is as much room as round a badge. */
const badgeEdge = (kind: SeenStop["kind"], ships: number, phone: boolean): number => Math.max(badgeSize(kind, phone), markOf(kind, ships, phone)[0]) / 2 + (kind === "boss" || kind === "hard" ? 4 : 2);
/** The fight the trial of the new look opens before (asked for so, 2026-12-23): its stop calls, and until it is fought its ships alone lie on the chart. */
const CALLS = "lookThree";
/** How wide the ring round it is, from its middle. */
const CALLED = 29;
/** Whose ships lie on the chart: of the stops she can take now, and of what ends the act, but for the Harrow, which is its own stop. */
const drawnIn = (stops: readonly SeenStop[]) => { const waits = stops.some((s) => s.group === CALLS && !s.been); return ({ group, foes, open, been, kind }: SeenStop): SeenStop["foes"] => (been ? [] : waits ? (group === CALLS ? foes : []) : kind === "boss" ? (peopleOf(foes[0]?.id ?? "") === "melk" ? [] : foes) : open ? foes : []); };

/** Whose ship lies across the end of this act. */
const lastOf = (obs: Observation): People | null => peopleOf(obs.chart.stops.find((s) => s.kind === "boss")?.foes[0]?.id ?? "");
/** Whose prison ships lie on this chart, if they are all of one people. */
function holdOf(obs: Observation): People | null {
  const [one = null, ...more] = new Set(obs.chart.stops.filter((s) => s.kind === "hard").map((s) => peopleOf(s.foes[0]?.id ?? "")));
  return more.length > 0 ? null : one;
}
/** The mark of a kind of stop on its round badge, `size` across. The badge of a prison ship and of the ship at the end of an act has a rim in the colour of the people `whose` they are. */
const Sign = ({ kind, size, whose = null }: { readonly kind: SeenStop["kind"]; readonly size: number; readonly whose?: People | null }) => <Node className="pl-sign" kind={kind} size={size} whose={whose ?? undefined} />;

type StopProps = {
  readonly stop: SeenStop; readonly act: number; readonly at: At; /** Where its ships lie. */ readonly ships: Moored | undefined; readonly phone: boolean; readonly live: boolean; readonly touch: boolean;
  /** She goes there, or would. */
  readonly lit: boolean;
  /** While another is pointed at: whether it can be gone to from there in one press. */
  readonly next: boolean | null;
  /** Pointed at: by the mouse at this place, or pressed. */
  readonly onLook: (id: string, mouse?: PointerEvent) => void;
  readonly onLeave: () => void;
};
function Stop({ stop, act, at, ships, phone, live, touch, lit, next, onLook, onLeave }: StopProps) {
  const { kind } = stop;
  const boss = kind === "boss";
  const size = badgeSize(kind, phone), n = ships?.at.length ?? 0, mark = markOf(kind, n, phone);
  const [least, h] = boss ? (phone ? [84, 48] : [150, 100]) : phone ? [44, 44] : kind === "hard" ? [92, 86] : [76, 72], w = Math.max(least, mark[0] + 8);
  const called = stopName(kind, act);
  const name = stop.group === null ? called : `${called}: ${stop.foes.map((f) => nameOf(f.id)).join(", ")}`;
  const drawn = stop.been ? <Bare size={(stop.here ? 26 : 19) * (phone ? 0.64 : 1)} here={stop.here} /> : (
    <>
      {ships !== undefined && <span className="pl-ships">{stop.foes.map((f, i) => { const c = ships.at[i] ?? at; return <i key={i} style={{ left: c.x - at.x, top: c.y - at.y }}><span className="pl-floats" style={floats(`${act}/${stop.id}/${i}`, ships.wide, phone)}><Craft id={f.id} w={ships.wide} n={i} /></span></i>; })}</span>}
      {isLight(kind, n) ? <Light className="pl-sign" size={mark[0]} /> : <Sign kind={kind} size={size} whose={boss || kind === "hard" ? peopleOf(stop.foes[0]?.id ?? "") : null} />}
    </>
  );
  const attrs = { "data-stop": stop.id, "data-kind": kind, "data-been": String(stop.been), "data-lit": String(lit), "data-here": String(stop.here), ...(next === null || lit || stop.been ? {} : { "data-next": String(next), "data-off": String(!next) }) };
  const style: CSSProperties = { left: at.x - w / 2, top: at.y - h / 2, width: w, height: h };
  const over = (e: PointerEvent): void => { if (e.pointerType !== "touch" && !stop.been) onLook(stop.id, e); };
  const look = { onPointerEnter: over, onPointerMove: over, onPointerLeave: onLeave };
  if (stop.been || !live) return <span className="pl-stop" {...attrs} style={{ ...style, position: "absolute" }} role="img" aria-label={name}>{drawn}</span>;
  if (!stop.open) return <button type="button" className="pl-stop" {...attrs} data-open="false" data-solid="" style={style} aria-label={name} {...look} onClick={() => onLook(stop.id)}>{drawn}</button>;
  return (
    <span className="pl-stop-at" style={style} {...look} data-solid="" onClickCapture={(e) => { if (touch && !lit) { e.stopPropagation(); e.preventDefault(); onLook(stop.id); } }}>
      <ActionButton actionKey={`go:${stop.id}`} className="pl-stop" control={`go-${stop.id}`} tip={null} attrs={{ ...attrs, "data-open": "true" }}>{drawn}</ActionButton>
    </span>
  );
}

/** A stop the mouse is crossing while the card of another is open, and where on it the mouse is. */
/** So long the chart's music takes to die, ms. */
const DIES = 500;
type Passing = { readonly id: string; x: number; y: number };
/** Pixels in 60 ms: slower than that, and the mouse has come to a stop and doesn't only pass it. */
const SLOW = 10;

export function ChartPage(props: Props) {
  const { box, model, send } = props;
  const { obs, local } = model;
  const touch = useInputKind() === "touch";
  const { sails } = local;
  const l = layout(box);
  const stops = obs?.chart.stops ?? [];
  // The same chart from the act's first day to its last: where she has been changes, and where things are does not.
  // In the first act the city hangs under the planet, where no stop ever lies: beside its top there was one under the city on two charts of three (asked for so, 2026-12-23: clear of the planet).
  const low = obs?.act === 1 && !l.phone;
  const cityX = low ? box.size.w - 120 : l.cityX, cityY = low ? box.size.h - 166 : l.y + l.h * (obs?.act === 1 ? 0.6 : obs?.act === 2 ? 0.3 : 0.44);
  const seed = `${obs?.act ?? 0}/${stops.map((s) => `${s.x},${s.y}`).join()}`;
  const drawnOf = drawnIn(stops);
  const { place, spots, ways, moored, fine } = useMemo(() => {
    const place = placeOf(obs?.act ?? 1, l);
    const spots = new Map(stops.map((s) => [s.id, { x: l.x + s.x * l.w, y: l.y + s.y * l.h }]));
    const between = stops.flatMap((s) => s.lanes.filter((x) => s.id < x.to).map((x) => ({ a: s.id, b: x.to, days: x.days })));
    const ways = grow(spots, between, ROOM[l.phone ? "phone" : "desk"]);
    const edged = stops.map((s) => ({ id: s.id, at: spots.get(s.id) ?? { x: 0, y: 0 }, edge: badgeEdge(s.kind, drawnOf(s).length, l.phone) }));
    const moored = moor(stops.flatMap((s, i) => { const n = drawnOf(s).length, e = edged[i]; return n === 0 || e === undefined ? [] : [{ ...e, n, wide: shipsWide(s.kind, n, l.phone) }]; }), {
      stops: edged, ways, scale: l.phone ? 0.6 : 1, page: { x0: 8, x1: box.size.w - 8, y0: l.bar + 10, y1: box.size.h - (l.phone ? 6 : l.strip + 4) },
      not: [{ x0: cityX - l.city * 1.3, x1: cityX + l.city * 1.3, y0: cityY - l.city, y1: cityY + l.city * 1.45 }, ...(l.phone ? [] : [{ x0: 40, x1: 700, y0: 0, y1: l.bar + 58 }])],
    });
    // No moon stands among the ships or behind the city, and none behind Undo or in the bearing circle.
    const drawn = [...(l.phone ? [] : [-70, 0, 70].flatMap((x) => [-40, 20, 80].map((y) => ({ x: cityX + x, y: cityY + y })))), ...[16, 40, 64].map((x) => ({ x, y: box.size.h - (l.phone ? 24 : 110) })), ...(l.phone ? [] : [-0.06, 0, 0.06]).flatMap((x) => [-0.06, 0, 0.06].map((y) => ({ x: box.size.w * 0.07 + x * box.size.h, y: box.size.h * (0.78 + y) }))), ...ways.flatMap((x) => x.fall.points), ...spots.values(), ...[...moored.values()].flatMap(({ wide, at }) => at.flatMap((c) => [-0.4, 0, 0.4].map((x) => ({ x: c.x + x * wide, y: c.y }))))];
    return { place: kept(place, drawn, l.phone ? 14 : 24), spots, ways, moored, fine: twigs(ways, [...spots.values()], [...moored.values()].flatMap((m) => m.at), l.phone ? 0.6 : 1) };
  }, [seed, stops.map((s) => drawnOf(s).length).join(), l.x, l.y, l.w, l.h]);
  const spot = (id: string): At => spots.get(id) ?? { x: 0, y: 0 };
  const w = l.phone ? 112 : 224;
  // She covers the ships of others as little as the stops.
  const taken = [...spots.values(), ...stops.filter((s) => !s.been).flatMap((s) => moored.get(s.id)?.at ?? [])];
  const feed = obs !== null && "at" in obs.page && obs.page.at === "chart" ? obs.page.feed : null;
  const ahead = new Set(stops.filter((s) => s.open).flatMap((s) => pairs(s.way)));
  const berthAt = (id: string): At => berth(spot(id), taken, ways.map((x) => ({ points: x.fall.points, dear: ahead.has(pair(x.a, x.b)) })), w, { x0: 4, x1: box.size.w - l.city * 2.3 - 20, y0: (left) => l.bar + (l.phone ? (feed !== null && left < 150 ? 44 : 18) : left > 420 && local.behind === 0 ? 14 : 74), y1: box.size.h - (l.phone ? l.foot : l.strip) });
  // What the painted fight is made of comes while the chart is read, or the press leads into an empty page for a moment (2026-12-23).
  useEffect(() => { const wait = setTimeout(() => { void painting(); void import("../look/corvettes.ts"); void import("../look/arms.ts"); }, 400); return () => clearTimeout(wait); }, []);
  // While the days go by she falls: from her berth onto the way, along it, and to her berth at the other end.
  useEffect(() => {
    if (sails === null) return;
    const legs = sails.way.slice(1).flatMap((to, i) => {
      const from = sails.way[i] ?? "";
      const x = ways.find((q) => (q.a === from && q.b === to) || (q.a === to && q.b === from));
      return x === undefined ? [] : [{ days: x.days, at: (t: number): At => x.fall.at(x.a === from ? t : 1 - t).p }];
    });
    const all = legs.reduce((sum, x) => sum + x.days, 0);
    const [first, last] = [sails.way[0] ?? "", sails.way.at(-1) ?? ""];
    // Toward the ship that lies across the way out the music dies as she sets out: she comes to it in silence (asked for so, 2026-12-23).
    if (stops.find((x) => x.id === last)?.kind === "boss") sound.still(DIES);
    const [out, home] = [berthAt(first), berthAt(last)];
    const t0 = performance.now(), long = Math.max(1, wayMs(all) * quick());
    let frame = 0;
    const go = (): void => {
      const t = Math.min(1, (performance.now() - t0) / long);
      let left = t * all;
      const leg = legs.find((x) => (left <= x.days ? true : ((left -= x.days), false))) ?? legs.at(-1);
      if (leg === undefined) return;
      const on = leg.at(Math.min(1, left / leg.days));
      const ease = (from: At, by: number): At => ({ x: on.x + (from.x - on.x) * by, y: on.y + (from.y - on.y) * by });
      const p = t < 0.2 ? ease(out, (1 - t / 0.2) ** 2) : t > 0.8 ? ease(home, ((t - 0.8) / 0.2) ** 2) : on;
      // She herself, whose place the page keeps until it turns.
      under().her.style.translate = `${(p.x - out.x) * box.scale}px ${(p.y - out.y) * box.scale}px`;
      if (t < 1) frame = requestAnimationFrame(go);
    };
    frame = requestAnimationFrame(go);
    return () => { cancelAnimationFrame(frame); under().her.style.translate = ""; };
  }, [sails]);
  const live = !model.shell.busy;
  // A page that closed over a stop leaves the mouse lying on it: its card opens when the mouse has moved.
  const rest = useRef<Rest>(null);
  useLayoutEffect(() => { rest.current = mouseAt(); }, [live]);
  useReckoning(stops);
  const passing = useRef<Passing | null>(null);
  useEffect(() => () => { passing.current = null; }, [live]);
  if (obs === null) return null;
  const looked = stops.find((s) => s.id === local.stop && !s.been) ?? null;
  // While she sails, the stop she goes to is still what the page tells of.
  const to = sails !== null ? (stops.find((s) => s.id === sails.way.at(-1)) ?? null) : looked;
  const way = sails?.way ?? to?.way ?? [];
  // Beyond a stop that she has to make first she does not come in one press.
  const halt = to?.halts == null ? Infinity : way.indexOf(to.halts);
  const on = (a: string, b: string): "true" | "later" | "false" => {
    const i = way.findIndex((id, k) => (id === a && way[k + 1] === b) || (id === b && way[k + 1] === a));
    return i < 0 ? "false" : i >= halt ? "later" : "true";
  };
  const here = berthAt(obs.chart.at);
  // From the stop that is pointed at, these can be gone to in one press; the others fall away.
  const onward = to === null ? null : journeys(obs.chart, to.id, [...stops.filter((s) => s.been).map((s) => s.id), ...to.way]);
  const look = (id: string, mouse?: PointerEvent): void => {
    if (mouse !== undefined) { if (!moved(rest.current, mouse)) return; rest.current = null; }
    const s = stops.find((x) => x.id === id);
    if (s === undefined || (local.stop === id && point.get().will !== null)) return;
    if (local.stop !== id) send({ kind: "local", msg: { m: "stop", stop: id } });
    point.at({ will: daysWill(obs, s.days, s.after) });
  };
  // The way down to the card crosses other stops. One of them opens once the mouse slows down on it, not as it passes.
  const lookAt = (id: string, mouse?: PointerEvent): void => {
    if (mouse === undefined || to === null || to.id === id) { passing.current = null; look(id, mouse); return; }
    if (!moved(rest.current, mouse)) return;
    const { clientX: x, clientY: y } = mouse;
    if (passing.current?.id === id) { passing.current.x = x; passing.current.y = y; return; }
    const on: Passing = { id, x, y };
    passing.current = on;
    const wait = (was: At): void => void setTimeout(() => {
      if (passing.current !== on) return;
      if (Math.hypot(on.x - was.x, on.y - was.y) >= SLOW) return wait({ x: on.x, y: on.y });
      passing.current = null;
      look(id);
    }, 60);
    wait({ x, y });
  };
  const goal = to === null || l.phone ? null : spot(to.id);
  // Its name stands over a stop, or beside it where the way there comes in from above.
  const last = ways.find((x) => x.b === to?.id ? x.a === way.at(-2) : x.a === to?.id && x.b === way.at(-2));
  const comes = last?.fall.at(last.b === to?.id ? 0.8 : 0.2).p;
  const marks = (s: SeenStop): readonly [w: number, h: number] => markOf(s.kind, s.been ? 0 : drawnOf(s).length, false), off = (s: SeenStop, side: number): number => marks(s)[side === 0 ? 1 : 0] * 0.61 + 6, toOff = (side: number): number => (to === null ? 0 : off(to, side));
  const would = goal === null || comes === undefined || comes.y > goal.y - 5 || to?.kind === "boss" ? 0 : comes.x > goal.x ? -1 : 1;
  // Never over the mark of another stop, where one of the three places is free of them: it hid the dock that came next (2026-12-23). Nor over ships, if it can be.
  const hides = (side: number): number => goal === null ? 0 : stops.reduce((sum, s) => {
    const x = goal.x + side * (toOff(side) + 100), y = goal.y - (side === 0 ? toOff(0) + 15 : 0);
    const over = (p: At, w: number, h: number): boolean => Math.abs(p.x - x) < 100 + w / 2 && Math.abs(p.y - y) < 15 + h / 2;
    const { wide = 0, at = [] } = (s.been ? undefined : moored.get(s.id)) ?? {}, [w, h] = marks(s);
    return sum + (s.id !== to?.id && over(spot(s.id), w, h) ? 10 : 0) + at.filter((c) => over(c, wide * HULL.w, wide * HULL.h)).length;
  }, 0);
  const beside = [would, 0, 1, -1].reduce((best, side) => (hides(side) < hides(best) ? side : best));
  // It calls while nothing is pointed at.
  const calls = to === null && sails === null ? (stops.find((s) => s.open && !s.been && s.group === CALLS) ?? null) : null;
  // The made-up run has a way out into a real one (asked for so, 2026-12-23).
  const trial = stops.some((s) => s.group === CALLS);
  // She came along these.
  const { trail } = obs.chart;
  const came = new Set(trail.slice(1).flatMap((b, i) => pairs(journeys(obs.chart, trail[i] as string, trail.slice(0, i + 1)).get(b)?.way ?? [])));
  const flowOf = (a: string, b: string): Flow => {
    const lit = on(a, b), name = pair(a, b);
    if (calls !== null && calls.way.length === 2 && calls.way.includes(a) && calls.way.includes(b)) return "lit";
    return lit === "true" ? "lit" : lit === "later" ? "later" : came.has(name) ? "been" : ahead.has(name) ? "next" : [a, b].every((id) => stops.some((s) => s.id === id && s.been)) ? "gone" : "open";
  };
  const thick = l.phone ? 0.62 : 1;
  const flows = ways.map((x) => ({ ...x, flow: flowOf(x.a, x.b) })).sort((x, y) => RANK.indexOf(x.flow) - RANK.indexOf(y.flow));
  // Beside the name of the act stands what was left behind, and nothing else is said there (asked for so, 2026-12-23).
  const told = local.behind > 0 && <p className="pl-says" style={l.phone ? { position: "absolute", left: feed === null ? 12 : 150, right: 12, top: l.bar + 2 } : undefined}>{SAID.behind(local.behind)}</p>;
  return (
    <Page {...props} at="chart" without="touch" preview={false} stand={{ x: here.x - (body.sits?.x ?? 0) * w, y: here.y - (body.sits?.y ?? 0) * w, w }}>
      <style>{SPINE_CSS}</style>
      <Ground box={box} act={obs.act} seed={seed} place={place} head={l.phone ? null : { x: 40, y: l.bar + 10 }} />
      <div className="pl" data-still={calm() || pace() === 0 || undefined} style={{ top: -l.bar, "--space": obs.act === 3 ? HAND.cone : HAND.space[obs.act - 1] } as CSSProperties}>
        {!l.phone && <header className="pl-head" style={{ left: 40, right: box.size.w * 0.24, top: l.bar + 10 }}><h1>{CHART.act[obs.act - 1]}</h1><span>{CHART.sheet(obs.difficulty === "hard", obs.act)}</span>{told}</header>}
        {l.phone && told}
        <svg className="pl-ways" width={box.size.w} height={box.size.h} aria-hidden="true" data-pointed={to !== null}>
          {fine.map((d) => <path key={d} d={d} className="v-twig" />)}
          {flows.map((x) => {
            const v = vessel(x.fall.points, x.flow, thick);
            const long = Math.max(v.half + 3.4 * thick, 6 * thick);
            const thin = x.flow === "gone" || x.flow === "open";
            return (
              <g key={`${x.a}-${x.b}`} data-flow={x.flow}>
                <path d={x.fall.d} className="v-case" strokeWidth={v.half * 2 + 5 * thick} />
                <path d={v.body} className="v-body" />
                {!thin && x.flow !== "later" && <><path d={v.shade} className="v-shade" /><path d={v.light} className="v-light" strokeWidth={v.half * 0.42} /></>}
                {daysOn(x).map(({ p, across: q }, i) => { const d = `M${p.x - q.x * long} ${p.y - q.y * long}L${p.x + q.x * long} ${p.y + q.y * long}`; return <Fragment key={i}><path className="v-ring" d={d} strokeWidth={6 * thick} /><path className="v-day" d={d} strokeWidth={3 * thick} /></Fragment>; })}
              </g>
            );
          })}
          {sails === null && <path className="lies" d={lies(spot(obs.chart.at), here, w)} />}
        </svg>
        {stops.map((s) => <Stop key={s.id} stop={s} act={obs.act} at={spot(s.id)} ships={moored.get(s.id)} phone={l.phone} lit={to?.id === s.id || (sails !== null && way.includes(s.id))} next={onward === null ? null : way.includes(s.id) || onward.get(s.id)?.halts === null} live={live} onLook={lookAt} onLeave={() => { passing.current = null; }} touch={touch} />)}
        {calls !== null && <><i className="pl-calls" style={{ left: spot(calls.id).x, top: spot(calls.id).y }} />{!l.phone && <span className="pl-tag" data-beside={1} style={{ left: spot(calls.id).x + CALLED + 10, top: spot(calls.id).y }}><b>{stopName(calls.kind, obs.act)}</b>{CHART.arrive(calls.days)}</span>}</>}
        {to !== null && goal !== null && <span className="pl-tag" data-beside={beside} data-sails={sails !== null} style={{ left: Math.max(90, goal.x + beside * toOff(beside)), top: goal.y - (beside === 0 ? toOff(0) : 0) }}><b>{stopName(to.kind, obs.act)}</b>{CHART.arrive(to.days)}</span>}
        <City shown={box.scale} lit={model.purse.lights} to={to === null ? null : Math.max(0, to.after.lights)} max={obs.lightsMax} r={l.city} x={cityX} y={cityY} />
      </div>
      {feed !== null && sails === null && <div className="pl-feed"><Choice k="feed" className="hf-plain" control="feed" will={{ ...daysWill(obs, feed.days, feed.after), containers: feed.containers }}><b>{CHART.feed.title}</b><small>{CHART.feed.line(feed.n, feed.days)}</small></Choice></div>}
      {trial && to === null && sails === null && !l.phone && <button type="button" className="hf-plain pl-new" data-control="title" onClick={() => send({ kind: "title" })}>{CHART.fresh}</button>}
      <Told box={box} stop={to} obs={obs} phone={l.phone} touch={touch} left={to !== null && spot(to.id).x > box.size.w * 0.5} send={send} />
    </Page>
  );
}

/** A stop on the way, as we speak of it. */
const passed = (stop: SeenStop): string => {
  if (stop.group === null || stop.kind === "boss") return STOPS[stop.kind].name.toLowerCase();
  const who = groupName(stop.group);
  return stop.kind === "hard" ? `${STOPS.hard.name.toLowerCase()}, ${who}` : who.charAt(0).toLowerCase() + who.slice(1);
};

/** What the fight there will about cost her; its line is kept free until that is known. */
function Costs({ of }: { readonly of: Cost | "soon" }) {
  const [says, warns] = of === "soon" ? ["\u00a0", ""] : CHART.costs(of);
  return <p>{says}{says !== "" && warns !== "" && " "}{warns !== "" && <span className="hf-bad">{warns}</span>}</p>;
}

/**
 * Who is locked up there and asks to come aboard once the ship is beaten: the face, the name, what they do in their card's own words
 * and what that costs. A hard fight is a wish too, and not only a danger. (Asked for by the lead, 2026-12-23: the portrait round as in
 * the bar and larger, two lines at most; on the phone portrait and name only.)
 */
export function Locked({ id, size, whole }: { readonly id: string; readonly size: number; readonly whole: boolean }) {
  const { gives, asks } = linesOf(id);
  return (
    <div className="pl-locked">
      <Face id={id} size={size} />
      <b>{nameOf(id)}</b>
      {whole && <p><Said text={gives} /></p>}
      {whole && asks !== null && <p className="hf-costs"><i>{ABOARD.costs}</i><span><Said text={asks} /></span></p>}
    </div>
  );
}

/** What stands at the stop that is pointed at, and what going there costs. */
export function Told({ box, stop, obs, phone, touch, left, send }: { readonly box: DesignBox; readonly stop: SeenStop | null; readonly obs: Observation; readonly phone: boolean; readonly touch: boolean; readonly left: boolean; readonly send: Props["send"] }) {
  const begins = obs.begins.map((b) => beginWords[b]).filter((x) => x !== undefined);
  const cost = useCost(stop?.meets ?? null);
  if (stop === null) {
    if (phone) return null;
    // At rest the chart is alone on the page: what a stop is, its card says (the trial of the new look, 2026-12-23).
    return <p className="pl-hint">{obs.lights <= 0 && <b className="hf-bad">{CHART.dark(obs.dark)} </b>}{begins.map((b) => <b key={b}>{b}. </b>)}{obs.lights > 0 && begins.length === 0 && CHART.point}</p>;
  }
  const { pays } = stop;
  const last = stop.kind === "boss" && obs.act === obs.acts;
  // Who stands there takes what room it needs, and what they carry has the rest.
  const foes = whoOf(stop.foes);
  const tight = !phone && box.size.w < 1600;
  // Whoever is locked up there has room for two lines, and several ships stand one under the other for it.
  const held = pays?.person ?? null, locked = held?.is === "person" ? held.id : null, stacked = !phone && locked !== null && foes.length > 1;
  const crowd = foes.length > 3 && !stacked;
  const who = locked !== null && tight ? 104 : stacked ? 130 : crowd ? (foes.length > 4 ? (tight ? 3 * 104 + 12 : 3 * 111 + 20) : 2 * 111 + 10) : foes.length * (foes.length > 2 ? 104 : 130) + (foes.length - 1) * 14;
  // The one ship at the end of an act is named under the heading, and not again under its picture.
  const own = stop.kind === "boss" && stop.group !== null ? nameOf(stop.group) : null;
  const parts = [...new Set(stop.foes.flatMap((f) => f.parts))];
  const bleeds = obs.blood - stop.after.blood;
  const halt = obs.chart.stops.find((s) => s.id === stop.halts);
  // What the next fight begins with; where a boss is thin is said of the boss alone.
  const starts = stop.group === null ? [] : obs.begins.filter((b) => b !== "weak" || stop.kind === "boss").flatMap((b) => beginWords[b] ?? []);
  const full = !phone && Number(bleeds > 0) + Number(halt !== undefined) + Number(own !== null) + Number(stop.kind === "hard" || cost !== null) + starts.length > 1;
  // What is left for a card of its own beside who stands there and what each wreck gives.
  const room = partsRoom(box.size.w, tight, full, who, locked !== null);
  const tile = partWide(room, parts.length);
  // A few stand as cards; more of them in two rows, small, their names whole under them.
  const few = !phone && parts.length < 5 && (locked === null || tile >= 62);
  const cols = few ? parts.length : Math.max(phone ? 6 : 0, Math.ceil(parts.length / 2));
  const stamp = few ? tile : phone ? Math.floor(442 / cols) - 8 : partWide(room, cols);
  return (
    <aside className="pl-told" data-solid="" data-left={left} data-tight={tight} data-fight={stop.group !== null}>
      <section className="pl-there" data-full={full}>
        <h2>{stopName(stop.kind, obs.act)}</h2>
        {own !== null && <p className="pl-own">{own}</p>}
        <p className="pl-days"><b>{CHART.arrive(stop.days)}</b> <span>{CHART.left(Math.max(0, stop.after.lights - stop.after.relit))}</span>{stop.after.relit > 0 && <span className="hf-good">, {CHART.relit(stop.after.relit)}</span>}{stop.after.harder > obs.siege.harder && <em className="hf-bad"> {CHART.harder(stop.after.harder)}</em>}</p>
        {bleeds > 0 && <p className="hf-bad">{CHART.bleeds(bleeds)}</p>}
        {halt !== undefined && <p className="hf-bad">{CHART.first(passed(halt))}</p>}
        {/* What the drift gives and how hard a prison ship hits is said however far off they lie: a way is planned before it is gone. */}
        {stop.kind === "quiet" && <p className="hf-good">{CHART.heals(healBy(book, obs.rules), obs.bloodMax - stop.after.blood)}</p>}
        {cost !== null ? <Costs of={cost} /> : stop.kind === "hard" && !phone ? <p>{CHART.hits}</p> : halt === undefined && stop.group === null && <p>{stopLine(stop.kind, obs.act)}</p>}
        {starts.length > 0 && <p>{starts.map((b) => <em key={b}>{b}. </em>)}</p>}
        {touch && stop.open && <Go k={`go:${stop.id}`}>{CHART.go}</Go>}
      </section>
      {stop.group !== null && (
        <>
          <section className="pl-who" data-crowd={crowd} data-stacked={stacked} style={phone ? undefined : { flexBasis: who, maxWidth: who }}>{foes.map((f) => <span key={f.id}><Craft id={f.id} w={phone ? (crowd ? 34 : 46) : stacked ? 46 : crowd ? 62 : foes.length > 2 || who < 130 ? 92 : 104} />{nameOf(f.id) !== own && <b>{nameOf(f.id)}{f.n > 1 && <i> &times;{f.n}</i>}</b>}</span>)}{phone && locked !== null && <Locked id={locked} size={40} whole={false} />}{phone && held?.is === "containers" && <b className="pl-instead">{CHART.instead(held.n)}</b>}</section>
          {last && <section className="pl-last"><p>{CHART.hull(hullOf(stop.foes[0]?.id ?? "", obs.rules.foeHull))}</p><p>{CHART.with(stop.after.lights)}</p></section>}
          {pays !== null && (
            <section className="pl-may">
              <h3>{CHART.carries}</h3>
              <div className="hf-row" style={{ maxWidth: cols * (stamp + 8) }}>{parts.map((id) => { const card = { id, level: 0, way: null } as const; return <Tile key={id} card={card} send={send}><Carried id={id} w={stamp} h={few ? 86 : phone ? 28 : 44} size={few ? 15 : phone ? 10 : tight ? 12 : 13} /></Tile>; })}</div>
            </section>
          )}
          {pays !== null && !phone && (
            <section className="pl-pays" data-locked={locked !== null}>
              <h3>{CHART.each}</h3>
              <p>{CHART.gives(pays).map((line) => <Fragment key={line}>{line} <br /></Fragment>)}</p>
              {pays.arm && <p><b>{CHART.arm}</b></p>}
              {held?.is === "person" && <Locked id={held.id} size={tight ? 44 : 64} whole />}
              {held?.is === "stranger" && <p><b>{CHART.person}</b></p>}
              {held?.is === "containers" && <b className="pl-instead">{CHART.instead(held.n)}</b>}
            </section>
          )}
        </>
      )}
    </aside>
  );
}
export { days };
