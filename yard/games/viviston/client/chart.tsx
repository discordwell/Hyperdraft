// The chart of an act: water, stops, and lanes with a tick for each day. Pointing at a stop draws the way there and says
// what it costs and what stands at the end of it; one press goes.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Observation, SeenStop } from "../rules/observe.ts";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { painted } from "./art.ts";
import { PartStamp, PartTile } from "./card.tsx";
import { groupName, nameOf } from "./engine.ts";
import { HIGH, standAt, under } from "./her-layer.tsx";
import type { Rest } from "./mouse.ts";
import { mouseAt, moved } from "./mouse.ts";
import type { MarkName } from "./marks.tsx";
import { FoePicture, FoeShape, Mark, STOP_MARK } from "./marks.tsx";
import type { Props } from "./parts.tsx";
import { Go, Page, Tile, barOf, daysWill, isPhone } from "./parts.tsx";
import { point } from "./point.ts";
import { beginWords } from "./say.ts";
import { drawSea } from "./sea.ts";
import type { Pt } from "./shapes.ts";
import { dealt } from "./shapes.ts";
import { headOf, stopName, whoOf } from "./stop.ts";
import { CHART, STOPS, days } from "./words.ts";

type At = { readonly x: number; readonly y: number };

/** How long she sails for each day, in ms. */
export const DAY_MS = 330;

function layout(box: DesignBox) {
  const { w, h } = box.size;
  const phone = isPhone(box);
  const bar = barOf(box);
  const strip = phone ? 0 : 214;
  const city = phone ? 46 : 84;
  // She can lie to the left of the first stop, where no lane is.
  // The line of words under the bar has its own band: no stop and no lane comes up into it.
  const [head, foot] = phone ? [44, 34] : [96, 46];
  return { phone, bar, strip, city, x: phone ? 40 : 146, y: bar + head, w: w - (phone ? 40 + 60 + city * 2 : 146 + 70 + city * 2 + 26), h: h - bar - strip - head - foot };
}

/** A lane between two stops: it bends a little, the same way each time. */
function lane(a: At, b: At, key: string): { readonly d: string; at(t: number): { readonly p: Pt; readonly n: Pt } } {
  const bend = (dealt(key)() - 0.5) * 0.22;
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const c = { x: (a.x + b.x) / 2 - dy * bend, y: (a.y + b.y) / 2 + dx * bend };
  return {
    d: `M${a.x} ${a.y}Q${c.x} ${c.y} ${b.x} ${b.y}`,
    at(t) {
      const u = 1 - t;
      const p: Pt = [u * u * a.x + 2 * u * t * c.x + t * t * b.x, u * u * a.y + 2 * u * t * c.y + t * t * b.y];
      const [tx, ty] = [2 * u * (c.x - a.x) + 2 * t * (b.x - c.x), 2 * u * (c.y - a.y) + 2 * t * (b.y - c.y)];
      const l = Math.hypot(tx, ty) || 1;
      return { p, n: [-ty / l, tx / l] };
    },
  };
}

/** Where she lies at a stop: beside it, on whichever side she covers no stop and least of the lanes. */
function berth(at: At, stops: readonly At[], lanes: readonly At[], w: number, ground: { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }): At {
  const [a, b] = [w * 0.54, w * HIGH * 0.62];
  const off = w * 0.17;
  let best: At = { x: at.x, y: at.y - b - off };
  let least = Infinity;
  for (const [i, [dx, dy]] of ([[0, -1], [0, 1], [-1, 0], [-0.75, -0.9], [-0.75, 0.9], [0.75, -0.9], [0.75, 0.9], [1, 0], [-1.3, -1], [-1.3, 1]] as const).entries()) {
    const c = { x: at.x + dx * (a + off), y: at.y + dy * (b + off) };
    const over = (p: At, more: number): boolean => ((p.x - c.x) / (a + more)) ** 2 + ((p.y - c.y) / (b + more)) ** 2 < 1;
    const out = c.x - a < ground.x0 || c.x + a > ground.x1 || c.y - b < ground.y0 || c.y + b > ground.y1;
    const cost = (out ? 900 : 0) + stops.filter((p) => p !== at && over(p, 26)).length * 200 + lanes.filter((p) => over(p, 2)).length * 5 + i;
    if (cost < least) [best, least] = [c, cost];
  }
  return best;
}

/** What she lies at her stop by: from its ring to her side, so that it is plain which ring is hers. */
function rope(ring: At, her: At, w: number): string {
  const [dx, dy] = [her.x - ring.x, her.y - ring.y];
  const far = Math.hypot(dx, dy) || 1;
  // Where the line meets her body, which is an ellipse for this.
  const side = 1 - 1 / Math.hypot(dx / (w * 0.44), dy / (w * 0.1));
  const from = Math.min(1, 9 / far);
  if (side <= from) return "";
  const [a, b] = [{ x: ring.x + dx * from, y: ring.y + dy * from }, { x: ring.x + dx * side, y: ring.y + dy * side }];
  return `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + 10} ${b.x} ${b.y}`;
}

function Sea({ act, seed }: { readonly act: number; readonly seed: string }) {
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState(`${innerWidth}x${innerHeight}`);
  useEffect(() => {
    const on = (): void => setSize(`${innerWidth}x${innerHeight}`);
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, []);
  useLayoutEffect(() => {
    if (canvas !== null) drawSea(canvas, innerWidth, innerHeight, act, seed, innerHeight < 500 ? 8 : 12);
  }, [canvas, act, seed, size]);
  return createPortal(<canvas ref={setCanvas} className="hf-sea" />, under().sheet);
}

/** Viviston, the photograph everybody aboard has seen: its quarters go dark one by one, and those a journey would cost
 *  tremble as it is pointed at. The heart of the city is the last to go. */
const ACROSS = 8;
function City({ lit, to, max, r, x, y }: { readonly lit: number; readonly to: number; readonly max: number; readonly r: number; readonly x: number; readonly y: number }) {
  const rows = Math.ceil(max / ACROSS);
  const place = useMemo(() => {
    const far = (i: number): number => Math.hypot((i % ACROSS) - 4.2, (Math.floor(i / ACROSS) - rows * 0.42) * 1.5);
    const order = Array.from({ length: max }, (_, i) => i).sort((a, b) => far(a) - far(b));
    return order.map((_, i) => order.indexOf(i));
  }, [max, rows]);
  return (
    <div className="hf-city" style={{ left: x - r * 1.3, top: y - r, width: r * 2.6 }}>
      <span style={{ height: r * 1.76, backgroundImage: `url("${painted("sky/viviston") ?? ""}")`, gridTemplateColumns: `repeat(${ACROSS}, 1fr)` }}>
        {place.map((n, i) => <i key={i} data-lit={n < Math.min(lit, to)} data-goes={n < lit && n >= to} />)}
      </span>
      <b>{CHART.city(lit)}</b><small>{CHART.fires(lit)}</small>
    </div>
  );
}

function Stop({ stop, act, at, phone, lit, live, onLook, onLeave, touch }: { readonly stop: SeenStop; readonly act: number; readonly at: At; readonly phone: boolean; readonly lit: boolean; readonly live: boolean; /** Pointed at: by the mouse at this place, or pressed. */ readonly onLook: (id: string, mouse?: PointerEvent) => void; readonly onLeave: () => void; readonly touch: boolean }) {
  const boss = stop.kind === "boss";
  const [w, h] = boss ? (phone ? [84, 48] : [172, 92]) : phone ? [48, 44] : [84, 68];
  const called = stopName(stop.kind, act);
  const name = stop.group === null ? called : `${called}: ${stop.foes.map((f) => nameOf(f.id)).join(", ")}`;
  const foe = boss ? (phone ? 78 : 158) : stop.kind === "hard" ? (phone ? 42 : 78) : phone ? 34 : 52;
  const drawn: ReactNode = stop.been ? <i className="hf-spent" /> : stop.group !== null ? (
    <span className="hf-fleet" data-kind={stop.kind} style={boss ? { maxWidth: foe * 1.05 } : undefined}>{stop.foes.map((f, i) => <FoeShape key={i} id={f.id} w={stop.foes.length === 1 || stop.kind === "fight" ? foe : !boss ? foe * 0.72 : i === 0 ? foe * 0.86 : foe * 0.24} />)}{stop.kind === "hard" && <Mark name="lock" size={phone ? 12 : 19} />}</span>
  ) : <span className="hf-buoy"><Mark name={STOP_MARK[stop.kind as keyof typeof STOP_MARK] as MarkName} size={phone ? 20 : 32} /></span>;
  const attrs = { "data-stop": stop.id, "data-kind": stop.kind, "data-been": String(stop.been), "data-lit": String(lit), "data-here": String(stop.here) };
  const style: CSSProperties = { left: at.x - w / 2, top: at.y - h / 2, width: w, height: h };
  const over = (e: PointerEvent): void => { if (e.pointerType !== "touch" && !stop.been) onLook(stop.id, e); };
  const look = { onPointerEnter: over, onPointerMove: over, onPointerLeave: onLeave };
  if (stop.been || !live) return <span className="hf-stop" {...attrs} style={style} role="img" aria-label={name}>{drawn}</span>;
  if (!stop.open) return <button type="button" className="hf-stop" {...attrs} data-open="false" data-solid="" style={style} aria-label={name} {...look} onClick={() => onLook(stop.id)}>{drawn}</button>;
  return (
    <span className="hf-stop-at" style={style} {...look} data-solid="" onClickCapture={(e) => { if (touch && !lit) { e.stopPropagation(); e.preventDefault(); onLook(stop.id); } }}>
      <ActionButton actionKey={`go:${stop.id}`} className="hf-stop" control={`go-${stop.id}`} tip={null} attrs={{ ...attrs, "data-open": "true" }}>{drawn}</ActionButton>
    </span>
  );
}

/** A stop the mouse is crossing while the card of another is open, and where on it the mouse is. */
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
  const spots = useMemo(() => new Map(stops.map((s) => [s.id, { x: l.x + s.x * l.w, y: l.y + s.y * l.h }])), [stops, l.x, l.y, l.w, l.h]);
  const spot = (id: string): At => spots.get(id) ?? { x: 0, y: 0 };
  const lanes = useMemo(() => stops.flatMap((s) => s.lanes.filter((x) => s.id < x.to).map((x) => ({ a: s.id, b: x.to, days: x.days, line: lane(spot(s.id), spot(x.to), `${s.id}-${x.to}`) }))), [spots]);
  const w = l.phone ? 86 : 172;
  const lies = (id: string): At => berth(spot(id), [...spots.values()], lanes.flatMap((x) => Array.from({ length: 21 }, (_, i) => { const [px, py] = x.line.at(i / 20).p; return { x: px, y: py }; })), w, { x0: 4, x1: box.size.w - l.city * 2.3 - 20, y0: l.bar + (l.phone ? 18 : 46), y1: box.size.h - l.strip });
  // While the days go by she sails: from her berth onto the lane, along it, and to her berth at the other end.
  useEffect(() => {
    if (sails === null) return;
    const legs = sails.way.slice(1).flatMap((to, i) => {
      const from = sails.way[i] ?? "";
      const x = lanes.find((q) => (q.a === from && q.b === to) || (q.a === to && q.b === from));
      return x === undefined ? [] : [{ days: x.days, at: (t: number): At => { const [px, py] = x.line.at(x.a === from ? t : 1 - t).p; return { x: px, y: py }; } }];
    });
    const all = legs.reduce((sum, x) => sum + x.days, 0);
    const [first, last] = [sails.way[0] ?? "", sails.way.at(-1) ?? ""];
    const [out, home] = [lies(first), lies(last)];
    const t0 = performance.now();
    let frame = 0;
    const go = (): void => {
      const t = Math.min(1, (performance.now() - t0) / (all * DAY_MS));
      let left = t * all;
      const leg = legs.find((x) => (left <= x.days ? true : ((left -= x.days), false))) ?? legs.at(-1);
      if (leg === undefined) return;
      const on = leg.at(Math.min(1, left / leg.days));
      const ease = (from: At, by: number): At => ({ x: on.x + (from.x - on.x) * by, y: on.y + (from.y - on.y) * by });
      const p = t < 0.2 ? ease(out, (1 - t / 0.2) ** 2) : t > 0.8 ? ease(home, ((t - 0.8) / 0.2) ** 2) : on;
      standAt(box, { ...p, w });
      if (t < 1) frame = requestAnimationFrame(go);
    };
    frame = requestAnimationFrame(go);
    return () => cancelAnimationFrame(frame);
  }, [sails]);
  const live = !model.shell.busy;
  // A page that closed over a stop leaves the mouse lying on it: its card opens when the mouse has moved.
  const rest = useRef<Rest>(null);
  useLayoutEffect(() => { rest.current = mouseAt(); }, [live]);
  const passing = useRef<Passing | null>(null);
  useEffect(() => () => { passing.current = null; }, [live]);
  if (obs === null) return null;
  const looked = stops.find((s) => s.id === local.stop && !s.been) ?? null;
  const to = sails !== null ? null : looked;
  const way = sails?.way ?? to?.way ?? [];
  const on = (a: string, b: string): boolean => way.some((id, i) => (id === a && way[i + 1] === b) || (id === b && way[i + 1] === a));
  const here = lies(obs.chart.at);
  const boss = spot(stops.find((s) => s.kind === "boss")?.id ?? "");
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
  const cityX = box.size.w - l.city * 1.15 - (l.phone ? 8 : 22);
  return (
    <Page {...props} at="chart" without="touch" preview={false} stand={{ ...here, w }}>
      <Sea act={obs.act} seed={`${obs.act}/${stops.map((s) => s.x).join()}`} />
      <div className="hf-chart" style={{ top: -l.bar }}>
        {!l.phone && <p className="hf-sheet" style={{ top: l.bar + 12 }}>{CHART.sheet(obs.difficulty === "hard", obs.act)}</p>}
        <p className="hf-act" style={{ left: l.phone ? 12 : 40, right: l.phone ? 12 : 40, top: l.bar + (l.phone ? 2 : 10) }}>{headOf(obs.act, stops, local.says)}</p>
        <svg className="hf-lanes" width={box.size.w} height={box.size.h} aria-hidden="true">
          {lanes.map(({ a, b, days: n, line }) => {
            const lit = on(a, b);
            const long = l.phone ? (lit ? 6 : 4) : lit ? 10 : 7;
            return (
              <g key={`${a}-${b}`} data-lit={lit}>
                <path d={line.d} className="under" /><path d={line.d} className="lane" />
                {Array.from({ length: n }, (_, i) => { const { p, n: q } = line.at(0.5 + (i - (n - 1) / 2) * Math.min(0.14, 0.4 / n)); return <path key={i} className="tick" d={`M${p[0] - q[0] * long} ${p[1] - q[1] * long}L${p[0] + q[0] * long} ${p[1] + q[1] * long}`} />; })}
              </g>
            );
          })}
          {sails === null && <path className="rope" d={rope(spot(obs.chart.at), here, w)} />}
        </svg>
        {stops.map((s) => <Stop key={s.id} stop={s} act={obs.act} at={spot(s.id)} phone={l.phone} lit={to?.id === s.id || (sails !== null && way.includes(s.id))} live={live} onLook={lookAt} onLeave={() => { passing.current = null; }} touch={touch} />)}
        <City lit={model.purse.lights} to={to === null ? model.purse.lights : Math.max(0, to.after.lights)} max={obs.lightsMax} r={l.city} x={cityX} y={Math.min(Math.max(boss.y, l.bar + l.city + 20), box.size.h - l.strip - l.city - 88)} />
      </div>
      <StopPaper box={box} stop={to} obs={obs} phone={l.phone} touch={touch} left={to !== null && spot(to.id).x > box.size.w * 0.5} send={send} />
    </Page>
  );
}

/** A stop on the way, as we speak of it. */
const passed = (stop: SeenStop): string => {
  if (stop.group === null || stop.kind === "boss") return STOPS[stop.kind].name.toLowerCase();
  const who = groupName(stop.group);
  return stop.kind === "hard" ? `${STOPS.hard.name.toLowerCase()}, ${who}` : who.charAt(0).toLowerCase() + who.slice(1);
};

/** What stands at the stop that is pointed at, and what going there costs. */
function StopPaper({ box, stop, obs, phone, touch, left, send }: { readonly box: DesignBox; readonly stop: SeenStop | null; readonly obs: Observation; readonly phone: boolean; readonly touch: boolean; readonly left: boolean; readonly send: Props["send"] }) {
  const begins = obs.begins.map((b) => beginWords[b]).filter((x) => x !== undefined);
  if (stop === null) {
    if (phone) return null;
    return (
      <aside className="hf-strip hf-paper" data-solid="">
        <ul className="hf-legend">{(["fight", "hard", "port", "quiet", "lifeboat", "graveyard", "signal"] as const).map((kind) => (
          <li key={kind}>{kind === "fight" || kind === "hard" ? <span className="hf-fleet"><FoeShape id={kind === "fight" ? "picket" : "handsToYourself"} w={kind === "fight" ? 40 : 56} />{kind === "hard" && <Mark name="lock" size={15} />}</span> : <Mark name={STOP_MARK[kind]} size={30} />}<span><b>{STOPS[kind].name}</b><small>{STOPS[kind].line}</small></span></li>
        ))}
          <li className="hf-next">{obs.lights <= 0 && <b className="hf-bad">{CHART.dark(obs.dark)}</b>}{begins.map((b) => <b key={b}>{b}.</b>)}{obs.lights > 0 && begins.length === 0 && <small>{CHART.point}</small>}</li>
        </ul>
      </aside>
    );
  }
  const { pays } = stop;
  // Who stands there takes what room it needs, and what they carry has the rest.
  const foes = whoOf(stop.foes);
  const crowd = foes.length > 3;
  const tight = !phone && box.size.w < 1600;
  const who = crowd ? (foes.length > 4 ? (tight ? 3 * 104 + 12 : 3 * 111 + 20) : 2 * 111 + 10) : foes.length * (foes.length > 2 ? 104 : 130) + (foes.length - 1) * 14;
  // The one ship at the end of an act is named under the heading, and not again under its picture.
  const own = stop.kind === "boss" && stop.group !== null ? nameOf(stop.group) : null;
  const parts = [...new Set(stop.foes.flatMap((f) => f.parts))];
  // A few stand as cards; more of them in two rows, small, their names whole under them.
  const few = !phone && parts.length < 5;
  const bleeds = obs.blood - stop.after.blood;
  const halt = obs.chart.stops.find((s) => s.id === stop.halts);
  // What the next fight begins with; where a boss is thin is said of the boss alone.
  const starts = stop.group === null ? [] : obs.begins.filter((b) => b !== "weak" || stop.kind === "boss").flatMap((b) => beginWords[b] ?? []);
  const full = !phone && Number(bleeds > 0) + Number(halt !== undefined) + Number(own !== null) + Number(stop.kind === "hard") + starts.length > 1;
  const cols = few ? parts.length : Math.max(phone ? 6 : 0, Math.ceil(parts.length / 2));
  const stamp = few ? 122 : phone ? Math.floor(442 / cols) - 8 : Math.floor(Math.min(122, (box.size.w - (tight ? 706 : 810) - (full ? 90 : 0) - who) / cols - 8));
  return (
    <aside className="hf-strip hf-paper" data-solid="" data-left={left} data-tight={tight} data-fight={stop.group !== null}>
      <section className="hf-there" data-full={full}>
        <h2>{stopName(stop.kind, obs.act)}</h2>
        {own !== null && <p className="hf-order hf-own">{own}</p>}
        <p className="hf-cost-days"><b>{CHART.arrive(stop.days)}</b> <span>{CHART.left(Math.max(0, stop.after.lights - stop.after.relit))}</span>{stop.after.relit > 0 && <span className="hf-good">, {CHART.relit(stop.after.relit)}</span>}{stop.after.harder > obs.siege.harder && <em className="hf-bad"> {CHART.harder(stop.after.harder)}</em>}</p>
        {bleeds > 0 && <p className="hf-bad">{CHART.bleeds(bleeds)}</p>}
        {halt !== undefined && <p className="hf-bad">{CHART.first(passed(halt))}</p>}
        {/* How hard a prison ship hits is said however far off it lies: a way is planned before it is sailed. */}
        {stop.kind === "hard" && !phone ? <p>{CHART.hits}</p> : halt === undefined && stop.group === null && <p>{STOPS[stop.kind].line}</p>}
        {starts.length > 0 && <p>{starts.map((b) => <em key={b}>{b}. </em>)}</p>}
        {touch && stop.open && <Go k={`go:${stop.id}`}>{CHART.go}</Go>}
      </section>
      {stop.group !== null && (
        <>
          <section className="hf-who" data-crowd={crowd} style={phone ? undefined : { flexBasis: who, maxWidth: who }}>{foes.map((f) => <span key={f.id}><FoePicture id={f.id} w={phone ? (crowd ? 34 : 46) : crowd ? 62 : foes.length > 2 ? 92 : 104} />{nameOf(f.id) !== own && <b className="hf-order">{nameOf(f.id)}{f.n > 1 && <i className="hf-times"> &times;{f.n}</i>}</b>}</span>)}</section>
          {pays !== null && (
            <section className="hf-may">
              <h3>{CHART.carries}</h3>
              <div className="hf-row" style={{ maxWidth: cols * (stamp + 8) }}>{parts.map((id) => { const card = { id, level: 0, way: null } as const; return <Tile key={id} card={card} send={send}>{few ? <PartTile card={card} w={122} /> : <PartStamp card={card} w={stamp} h={phone ? 28 : 36} size={phone ? 10 : tight ? 12 : 13} />}</Tile>; })}</div>
            </section>
          )}
          {pays !== null && !phone && (
            <section className="hf-pays">
              <h3>{CHART.each}</h3>
              <p>{CHART.shows(pays.shows)}<br />{CHART.eat(pays.eat)}<br />{CHART.strip(pays.strip, pays.feasts)}</p>
              {pays.person && <p><b>{CHART.person}</b></p>}
              {pays.arm && <p><b>{CHART.arm}</b></p>}
            </section>
          )}
        </>
      )}
    </aside>
  );
}
export { days };
