// The chart of an act: how deep the wells are round the planet it lies by, the stops, and the ways between them with a mark for each day. Pointing
// at a stop draws the way there and says what it costs and what stands at the end of it; one press goes.

import type { CSSProperties, PointerEvent } from "react";
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { book } from "../content/game.ts";
import { journeys } from "../rules/chart.ts";
import type { Observation, SeenStop } from "../rules/observe.ts";
import type { Begin, Difficulty } from "../rules/types.ts";
import { healBy } from "../rules/reckon.ts";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { TIP_PRESS_MS, TIP_SLOP, holdPress } from "../../../packages/shell/src/ui/hold.ts";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { Grip, Organ } from "./card.tsx";
import { partWide, partsRoom } from "./chart-css.ts";
import type { Cost } from "../fight/cost.ts";
import { repays } from "../fight/types.ts";
import { useCost, useReckoning } from "./cost.ts";
import { BackFace } from "./back.tsx";
import { otherWay } from "./helps.ts";
import { useRest } from "./behind.ts";
import { Craft, Wreck as Halves, turnedBy } from "./craft.tsx";
import { groupName, nameOf } from "./engine.ts";
import { faceOf, linesOf } from "./face.ts";
import { calm, under, useSea } from "./her-layer.tsx";
import { inked } from "../look/dress.ts";
import { paintChart } from "./ink/chart.ts";
import { cloth } from "./ink/cloth.ts";
import { numbers } from "./move/numbers.ts";
import { along, pace, quick, sails as wayMs } from "./move/pace.ts";
import type { Rest } from "./mouse.ts";
import { astray, mouseAt, moved } from "./mouse.ts";
import { Face } from "./marks.tsx";
import { CALLED, CALLS, badgeSize, berth, charted, cityAt, cityRects, covers, drawnIn, endLetters, endWide, faceWide, fromAfar, groundOf, herLong, isLight, layout, markOf, type Lying, nameAt, type Rect, type Signed, solidsOf } from "./berths.ts";
import { Bare, Light, Node, STOP_PICTURES } from "./node.tsx";
import type { At } from "./orbit.ts";
import { ROOM, daysOn } from "./orbit.ts";
import type { Props } from "./parts.tsx";
import { Choice, Go, Page, Tile, barOf, daysWill, isPhone } from "./parts.tsx";
import type { People } from "./peoples.ts";
import { lightAtStop } from "../look/city/before.ts";
import { burns } from "../look/city/burns.ts";
import { CityOnMap } from "../look/city/map.tsx";
import { Icon } from "../look/icon.tsx";
import { theShips } from "../look/late.ts";
import { partIn } from "../look/parts.ts";
import { hangsDown } from "./hold-hand.ts";
import { peopleOf } from "./peoples.ts";
import type { Place } from "./place.ts";
import { grown, kept, placeOf } from "./place.ts";
import { point, waits } from "./point.ts";
import { UNREAD, tapOn } from "./tapped.ts";
import { COMES_BACK, beginWords } from "./say.ts";
import { floats } from "./rocks.ts";
import { Said } from "./steps/said.tsx";
import { body } from "./ship.ts";
import type { Moored } from "./ships.ts";
import { HULL, moor } from "./ships.ts";
import { sound } from "./sound/mouth.ts";
import { type Painted, painted, paintings, sharper } from "../look/corrigan.ts";
import { paintBehind } from "./spine-ground.ts";
import { HAND, SPINE_CSS } from "./spine.ts";
import { asksOf, hullOf, stopLine, stopName, whoOf } from "./stop.ts";
import type { Flow } from "./vessels.ts";
import { grow, twigs, vessel } from "./vessels.ts";
import { went } from "./went.ts";
import { ABOARD, ARRIVAL, CHART, FURTHER, SAID, STOPS, days } from "./words.ts";
import { volleysAt } from "../rules/siege.ts";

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
  const canvas = useRef<HTMLCanvasElement>(null), { sheet } = useSea().under();
  const key = [act, seed, innerWidth, innerHeight, devicePixelRatio, box.scale, box.offset.x, box.offset.y].join();
  useLayoutEffect(() => {
    const c = canvas.current; if (c === null) return; let gone = false; const of = { w: innerWidth, h: innerHeight, act, key: seed, place: grown(place, box.scale, box.offset), head: head && { x: box.offset.x + (head.x - 8) * box.scale, y: box.offset.y + (head.y - 12) * box.scale, w: 350 * box.scale, h: 54 * box.scale } };
    if (inked) { paintChart(c, Math.min(2, devicePixelRatio), { ...of, top: box.offset.y + barOf(box) * box.scale + 6 }, () => gone); return () => { gone = true; }; }
    const paint = (by: Painted | null): void => paintBehind(c, Math.min(2, devicePixelRatio), of, by);
    // The orbits do not wait for the paintings.
    const on = (by: Painted): void => { if (gone) return; paint(by); void sharper(by)?.then(() => on(by)); }, by = painted(); if (by !== null) on(by); else { paint(null); void paintings().then(on); } return () => { gone = true; };
  }, [key]);
  return createPortal(<div className="pl-ground"><canvas ref={canvas} /></div>, sheet);
}
/** The two ends of a way as one name. */
const pair = (a: string, b: string): string => (a < b ? `${a} ${b}` : `${b} ${a}`);
const pairs = (way: readonly string[]): string[] => way.slice(1).map((b, i) => pair(way[i] as string, b));
const RANK: readonly Flow[] = ["gone", "open", "next", "been", "later", "lit"];

/** So many days, at a stop's name. */
const Days = ({ n }: { readonly n: number }) => <i className="pl-n"><Icon id="day" size={15} />{n}</i>;

/** What a ship may carry, on the dark plate itself, `w` by `h` with its name under it: in the hand that is painted with it, down to its wrist, or alone while there is none (asked for so, 2026-12-23). */
function Carried({ id, w, h, size }: { readonly id: string; readonly w: number; readonly h: number; readonly size: number }) {
  const card = { id, level: 0, way: null } as const, face = faceOf(card), held = partIn(id);
  return (
    <span className="hf-stamp pl-carried" style={{ width: w, fontSize: size }}>
      <span style={{ width: w, height: h }}>{held !== null ? <img src={held.src} alt="" draggable={false} style={{ width: (h / HANDFUL / held.hand.h) * held.hand.w, ...hangsDown(held.hand, h, h / HANDFUL) }} /> : <Organ card={card} w={w} h={h} />}<Grip face={face} size={Math.min(20, h * 0.44)} /></span>
      <b>{face.name}</b>
    </span>
  );
}
/** So much of a painted hand, from the top, is the thing and the fingers on it. */
const HANDFUL = inked ? 0.76 : 0.66;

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
  readonly stop: SeenStop; readonly act: number; readonly at: At; /** Where its ships lie. */ readonly ships: Moored | undefined; /** Where the face lies of whoever has come back and stands there. */ readonly face: At | undefined; /** Whoever aboard could do something there now. */ readonly helps?: string | undefined; /** What one of its ships asks for. */ readonly sign: Signed | undefined; readonly phone: boolean; readonly live: boolean; readonly touch: boolean; /** A press goes there. */ readonly goes: boolean;
  /** She goes there, or would. */
  readonly lit: boolean;
  /** While another is pointed at: whether it can be gone to from there in one press. */
  readonly next: boolean | null;
  /** Pointed at: by the mouse at this place, or pressed. */
  readonly onLook: (id: string, mouse?: PointerEvent) => void;
  readonly onLeave: () => void;
};
function Stop({ stop, act, at, ships, face, helps, sign, phone, live, touch, goes, lit, next, onLook, onLeave }: StopProps) {
  const { kind } = stop;
  const boss = kind === "boss", /** Who lies there is the stop. */ lead = boss ? (stop.foes[0]?.id ?? null) : null;
  const size = badgeSize(kind, phone), n = ships?.at.length ?? 0, mark = markOf(kind, n, phone);
  const [least, h] = boss ? (phone ? [84, 48] : [150, 100]) : phone ? [44, 44] : kind === "hard" ? [92, 86] : [76, 72], w = Math.max(least, mark[0] + 8);
  const called = stopName(kind, act);
  const name = (stop.group === null ? called : `${called}: ${(boss ? stop.foes.slice(0, 1) : stop.foes).map((f) => nameOf(f.id)).join(", ")}`) + (stop.returns === null || stop.been ? "" : `. ${COMES_BACK.line(stop.returns)}`);
  // Whoever has come back is seen there from the first look at the chart, beside what the stop is (asked for so, 2026-12-24).
  const back = stop.returns !== null && !stop.been && face !== undefined && <span className="pl-face" style={{ left: `calc(50% + ${face.x - at.x}px)`, top: `calc(50% + ${face.y - at.y}px)` }}><BackFace id={stop.returns} size={faceWide(phone)} /></span>;
  const drawn = stop.been ? <Bare size={(stop.here ? 26 : 19) * (phone ? 0.64 : 1)} here={stop.here} /> : (
    <>
      {ships !== undefined && <span className="pl-ships">{fromAfar(stop.foes).map((f, i) => { const c = ships.at[i] ?? at; return <i key={i} style={{ left: c.x - at.x, top: c.y - at.y }}><span className="pl-floats" style={floats(`${act}/${stop.id}/${i}`, ships.wide, phone)}><Craft id={f.id} w={ships.wide} n={i} /></span></i>; })}</span>}
      {lead !== null ? <span className="pl-sign"><span className="pl-floats" style={{ ...floats(`${act}/${stop.id}`, endWide(phone), phone), display: "block" }}><Craft own afar id={lead} w={endWide(phone)} /></span></span> : isLight(kind, n) ? <Light className="pl-sign" size={mark[0]} /> : <Sign kind={kind} size={size} whose={boss || kind === "hard" ? peopleOf(stop.foes[0]?.id ?? "") : null} />}
      {sign !== undefined && <span className="pl-sought" style={{ left: `calc(50% + ${sign.x - at.x}px)`, top: `calc(50% + ${sign.y - at.y}px)`, fontSize: sign.px }}>{inked ? CHART.sought(sign.icon, sign.n) : <><Icon id={sign.icon} size={sign.px} />{sign.n}</>}</span>}
      {back}
      {helps !== undefined && back === false && <span className="pl-face" style={{ left: `calc(50% + ${0.42 * mark[0]}px)`, top: `calc(50% + ${0.42 * mark[1]}px)` }}><Face id={helps} size={Math.round(0.8 * faceWide(phone))} /></span>}
    </>
  );
  const attrs = { "data-stop": stop.id, "data-kind": kind, "data-been": String(stop.been), "data-lit": String(lit), "data-here": String(stop.here), ...(next === null || lit || stop.been ? {} : { "data-next": String(next), "data-off": String(!next) }) };
  const style: CSSProperties = { left: at.x - w / 2, top: at.y - h / 2, width: w, height: h };
  const over = (e: PointerEvent): void => { if (e.pointerType !== "touch" && !stop.been) onLook(stop.id, e); };
  const look = { onPointerEnter: over, onPointerMove: over, onPointerLeave: onLeave };
  if (stop.been || !live) return <span className="pl-stop" {...attrs} style={{ ...style, position: "absolute" }} role="img" aria-label={name}>{drawn}</span>;
  if (!stop.open || !goes) return <button type="button" className="pl-stop" {...attrs} data-open={stop.open} data-seen={!goes || undefined} data-solid="" style={style} aria-label={name} {...look} onClick={() => onLook(stop.id)}>{drawn}</button>;
  return (
    <span className="pl-stop-at" style={style} {...look} data-solid="" onClickCapture={(e) => { if (touch && !lit) { e.stopPropagation(); e.preventDefault(); onLook(stop.id); } }}>
      <ActionButton actionKey={`go:${stop.id}`} className="pl-stop" control={`go-${stop.id}`} tip={null} attrs={{ ...attrs, "data-open": "true" }}>{drawn}</ActionButton>
    </span>
  );
}

/** What lies there in the bar, on a slip that hangs from it, on the very first map: whoever saw that row for the first time took it for their cards (found by eight of eight, 2026-12-26). */
function Cargo({ box, n }: { readonly box: DesignBox; readonly n: number }) {
  const at = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const el = at.current, quay = document.querySelector(".hf-bar .hf-quay")?.getBoundingClientRect(), head = document.querySelector(".pl-head span")?.getBoundingClientRect(); if (el === null || quay === undefined) return;
    /* against the page, that is still on its way in */ const page = el.offsetParent?.getBoundingClientRect(), x = (px: number): number => (px - (page?.left ?? 0)) / box.scale, from = Math.max(x(quay.left), head === undefined ? 0 : x(head.right) + 26), /* the page begins under the bar */ top = isPhone(box) ? 6 : 12;
    el.style.top = `${top}px`;
    // Along the row it hangs where no ship of the map is under it.
    const there = [...document.querySelectorAll(".pl-craft, .pl-stop")].map((q) => q.getBoundingClientRect()), last = x(quay.right) - 18, bare = (at: number): boolean => { el.style.left = `${at}px`; const r = el.getBoundingClientRect(); return there.every((q) => q.width === 0 || q.right < r.left || q.left > r.right || q.top > r.bottom + 3 || q.bottom < r.top); };
    if (!Array.from({ length: Math.max(1, Math.ceil((last - from) / 12)) }, (_, i) => from + 12 * i).some(bare)) el.style.left = `${from}px`; el.style.setProperty("--up", `${top - (quay.bottom - (page?.top ?? 0)) / box.scale}px`);
  }, [box, n]);
  return <p ref={at} className="pl-cargo">{CHART.cargo(n)}</p>;
}
type Tapped = { readonly open: string | null; readonly under: string | null; readonly ms: number };
/** A stop the mouse is crossing while the card of another is open, and where on it the mouse is. */
/** The stop that a finger is on, or on the ships that lie there: resting on them it got no word, and tapping on them neither (found by both who played on a phone, 2026-12-26). */
function stopUnder({ currentTarget: on, clientX: x, clientY: y }: { readonly currentTarget: Element; readonly clientX: number; readonly clientY: number }): string | null {
  const NEAR = 5, off = (r: DOMRect): number => (r.width === 0 || x < r.left - NEAR || x > r.right + NEAR || y < r.top - NEAR || y > r.bottom + NEAR ? Infinity : Math.hypot(x - r.x - r.width / 2, y - r.y - r.height / 2));
  return [...on.querySelectorAll<HTMLElement>('.pl-stop[data-stop]:not([data-been="true"])')].reduce<{ readonly id: string | null; readonly far: number }>((best, el) => { const far = Math.min(off(el.getBoundingClientRect()), ...[...el.querySelectorAll(".pl-craft, .pl-ships img")].map((q) => off(q.getBoundingClientRect()))); return far < best.far ? { id: el.dataset["stop"] ?? null, far } : best; }, { id: null, far: Infinity }).id;
}
/** So long the chart's music takes to die, ms. */
const DIES = 500;
type Passing = { readonly id: string; x: number; y: number };
/** Pixels in 60 ms: slower than that, and the mouse has come to a stop and doesn't only pass it. */
const SLOW = 10;

/** `seen`: the chart lies open over another page and is only looked at. Nothing on it is a way to press, pointing explains as it always does, and which stop that is it remembers itself (asked for so by the owner, 2026-12-24). */
export function ChartPage({ seen, ...props }: Props & { readonly seen?: { readonly stop: string | null; readonly at: (stop: string | null) => void } }) {
  const { box, model, send } = props;
  const { obs, local } = model;
  const touch = useInputKind() === "touch";
  const { sails } = local, stopAt = seen === undefined ? local.stop : seen.stop, turnTo = seen?.at ?? ((stop: string | null): void => send({ kind: "local", msg: { m: "stop", stop } }));
  const l = layout(box.size, isPhone(box), barOf(box));
  const stops = obs?.chart.stops ?? [];
  // The same chart from the act's first day to its last: where she has been changes, and where things are does not.
  const cityIs = cityRects(obs?.act, box.size, l);
  const seed = `${obs?.act ?? 0}/${stops.map((s) => `${s.x},${s.y}`).join()}`;
  const drawnOf = drawnIn(stops);
  const { place, spots, ways, moored, faces, signs, fine } = useMemo(() => charted(obs?.act ?? 1, stops, box.size, l, obs?.difficulty ?? "hard"), [seed, stops.map((s) => `${drawnOf(s).length}${s.returns ?? ""}`).join(), l.x, l.y, l.w, l.h]);
  const overCity = useMemo(() => ({ ways: ways.map((x) => x.fall.points), marks: solidsOf("", stops, { spots, moored, faces, signs }, l.phone) }), [spots, stops]);
  const spot = (id: string): At => spots.get(id) ?? { x: 0, y: 0 };
  const long = herLong(l.phone);
  // Who ends the act is read from its first day on.
  const end = stops.find((s) => s.kind === "boss" && !s.been && s.foes.length > 0), called = end === undefined || obs === null ? null : end.group === null ? nameOf(end.foes[0]!.id) : groupName(end.group, obs.difficulty);
  const feed = obs !== null && "at" in obs.page && obs.page.at === "chart" ? obs.page.feed : null;
  const ahead = new Set(stops.filter((s) => s.open).flatMap((s) => pairs(s.way)));
  const berthAt = (id: string): Lying => berth(spot(id), [...solidsOf(id, stops, { spots, moored, faces, signs }, l.phone), ...cityIs], ways.map((x) => ({ points: x.fall.points, dear: ahead.has(pair(x.a, x.b)) })), long, groundOf(box.size, l, feed !== null, local.behind > 0));
  const lying = useMemo(() => (obs === null ? null : berthAt(obs.chart.at)), [spots, moored, obs?.chart.at, stops.filter((s) => s.open).map((s) => s.id).join(), feed !== null, local.behind > 0]);
  const ends = useMemo((): Rect | null => (end === undefined || called === null ? null : nameAt(end, called.length, stops, { spots, moored, ways, faces, signs }, cityIs, box.size, l, lying)), [spots, moored, called, lying]);
  // What draws the painted fight comes while the chart is read; its pictures as soon as it is known which fight that is (`look/needs.ts`).
  useEffect(() => { const wait = setTimeout(() => { void theShips(); }, 400); return () => clearTimeout(wait); }, []);
  const gone = obs !== null && hasGone(obs);
  const first = obs !== null && seen === undefined && obs.act === 1 && !went() && !gone;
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
      let left = along(t) * all;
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
    // One press ends the way, the days and their lights, but the second of two quick ones that sent her does not, nor one on the bar (asked for so, 2026-12-24).
    const ends = (e: Event): void => {
      if (performance.now() - t0 < 300 || (e.target instanceof Element && e.target.closest(".hf-bar") !== null) || (e instanceof KeyboardEvent && (e.repeat || !["Enter", " "].includes(e.key)))) return;
      burns.ends(); numbers.settle(); send({ kind: "skip" });
    };
    for (const what of ["pointerdown", "keydown"]) window.addEventListener(what, ends, true);
    return () => { cancelAnimationFrame(frame); under().her.style.translate = ""; for (const what of ["pointerdown", "keydown"]) window.removeEventListener(what, ends, true); };
  }, [sails]);
  const live = seen !== undefined || !model.shell.busy;
  // A page that closed over a stop leaves the mouse lying on it: its card opens when the mouse has moved.
  const rest = useRef<Rest>(null);
  useLayoutEffect(() => { rest.current = mouseAt(); }, [live]);
  useReckoning(stops);
  const passing = useRef<Passing | null>(null);
  /* Where a finger has come down, and what stood there then. It has rested ("held"): the click that some browsers give as it is lifted would set out for what it has just picked. */ const press = useRef<Tapped | "held" | null>(null);
  const sheet = useRef({ of: stopAt, at: -Infinity }); if (sheet.current.of !== stopAt) sheet.current = { of: stopAt, at: performance.now() }; const stood = (): number => performance.now() - sheet.current.at;
  useEffect(() => () => { passing.current = null; }, [live]);
  const looked = stops.find((s) => s.id === stopAt && !s.been) ?? null;
  // The card of a stop goes when the mouse has left both of them, or at once with a press on the empty chart: it stayed for good (2026-12-23).
  const open = live && sails === null ? (looked?.id ?? null) : null;
  useEffect(() => {
    if (open === null) return;
    const shuts = (): void => { passing.current = null; turnTo(null); }, gone = astray(shuts);
    const on = (e: globalThis.PointerEvent, what: string): boolean => e.target instanceof Element && e.target.closest(what) !== null;
    const move = (e: globalThis.PointerEvent): void => {
      if (e.pointerType === "touch") return; const r = document.querySelector(".pl-told")?.getBoundingClientRect();
      gone(r === undefined || on(e, ".pl-told, .pl-stop-at, button.pl-stop") ? null : Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)));
    };
    const down = (e: globalThis.PointerEvent): void => { if (!on(e, "button, a, [data-solid], [role=dialog], .hf-bar")) shuts(); };
    addEventListener("pointermove", move); addEventListener("pointerdown", down);
    return () => { gone(null); removeEventListener("pointermove", move); removeEventListener("pointerdown", down); };
  }, [open]);
  // The bar says no more what going there would cost, whoever closed it.
  useEffect(() => { if (stopAt === null) point.leave(); }, [stopAt]);
  /* a stop that a finger has picked is put down by Undo, and nothing is taken back yet */ useEffect(() => (touch && seen === undefined && stopAt !== null ? waits(() => turnTo(null)) : undefined), [touch, stopAt, seen === undefined]);
  if (obs === null || lying === null) return null;
  // While she sails, the stop she goes to is still what the page tells of.
  const to = sails !== null ? (stops.find((s) => s.id === sails.way.at(-1)) ?? null) : looked;
  const way = sails?.way ?? to?.way ?? [];
  // Beyond a stop that she has to make first she does not come in one press.
  const halt = to?.halts == null ? Infinity : way.indexOf(to.halts);
  const on = (a: string, b: string): "true" | "later" | "false" => {
    const i = way.findIndex((id, k) => (id === a && way[k + 1] === b) || (id === b && way[k + 1] === a));
    return i < 0 ? "false" : i >= halt ? "later" : "true";
  };
  const here = lying, { w } = here;
  // From the stop that is pointed at, these can be gone to in one press; the others fall away.
  const onward = to === null ? null : journeys(obs.chart, to.id, [...stops.filter((s) => s.been).map((s) => s.id), ...to.way]);
  const look = (id: string, mouse?: PointerEvent): void => {
    if (mouse !== undefined) { if (!moved(rest.current, mouse)) return; rest.current = null; }
    const s = stops.find((x) => x.id === id);
    if (s === undefined || (stopAt === id && point.get().will !== null)) return;
    if (stopAt !== id) turnTo(id);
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
  const marks = (s: SeenStop): readonly [w: number, h: number] => markOf(s.kind, s.been ? 0 : drawnOf(s).length, false), off = (s: SeenStop, side: number): number => marks(s)[side === 0 ? 1 : 0] * 0.61 + 6, toOff = (side: number): number => {
    const face = to === null || goal === null ? undefined : faces.get(to.id), beside = to === null ? 0 : off(to, side);
    // Over a face that stands over the stop, and not on it.
    return side !== 0 || face === undefined || goal === null || face.y > goal.y ? beside : Math.max(beside, goal.y - face.y + faceWide(false) / 2 + 12);
  };
  const would = goal === null || comes === undefined || comes.y > goal.y - 5 || to?.kind === "boss" ? 0 : comes.x > goal.x ? -1 : 1;
  // Never over the mark of another stop, where one of the three places is free of them: it hid the dock that came next (2026-12-23). Nor over ships, over her or over the city, if it can be. The last ship has its name on the chart and is only told the days (asked for so, 2026-12-24).
  const hides = (side: number): number => {
    if (goal === null) return 0;
    const wide = to?.kind === "boss" ? 32 : 100, x = goal.x + side * (toOff(side) + wide), y = goal.y - (side === 0 ? toOff(0) + 15 : 0);
    const over = (p: At, w: number, h: number): boolean => Math.abs(p.x - x) < wide + w / 2 && Math.abs(p.y - y) < 15 + h / 2;
    return stops.reduce((sum, s) => {
      const { wide = 0, at = [] } = (s.been ? undefined : moored.get(s.id)) ?? {}, [w, h] = marks(s);
      return sum + (s.id !== to?.id && over(spot(s.id), w, h) ? 10 : 0) + at.filter((c) => over(c, wide * HULL.w, wide * HULL.h)).length;
    }, (covers(here, w, { x, y, w: wide, h: 15 }) ? 2 : 0) + [...faces.values()].filter((c) => over(c, faceWide(false), faceWide(false))).length * 5 + (cityIs.some((r) => over(r, 2 * r.w, 2 * r.h)) ? 5 : 0) + (ends !== null && over(ends, 2 * ends.w, 2 * ends.h) ? 5 : 0));
  };
  const beside = [would, 0, 1, -1].reduce((best, side) => (hides(side) < hides(best) ? side : best));
  // It calls while nothing is pointed at.
  const calls = to === null && sails === null && seen === undefined ? (stops.find((s) => s.open && !s.been && s.group === CALLS) ?? null) : null;
  // The made-up run has a way out into a real one (asked for so, 2026-12-23).
  const trial = stops.some((s) => s.group === CALLS);
  // She came along these.
  const { trail } = obs.chart, other = otherWay(obs);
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
      <style>{cloth(SPINE_CSS)}</style>
      <Ground box={box} act={obs.act} seed={seed} place={place} head={l.phone ? null : { x: 40, y: l.bar + 10 }} />
      <div className="pl" onPointerDown={(e) => { const finger = e.pointerType === "touch", id = finger ? stopUnder(e) : null; press.current = finger ? { open: stopAt, under: id, ms: stood() } : null; if (id !== null) holdPress(window, e.nativeEvent, TIP_SLOP, TIP_PRESS_MS, () => { press.current = "held"; lookAt(id); }); }} onClickCapture={(e) => {
        const was = press.current, does = was === null || was === "held" ? null : tapOn(was.open, was.under, was.ms); press.current = null; if (was === null || does === "goes" || (was !== "held" && was.open === null && was.under === null)) return;
        e.stopPropagation(); e.preventDefault(); if (does === "closes") { passing.current = null; turnTo(null); } else if (does === "looks") lookAt((was as Tapped).under!);
      }} data-still={calm() || pace() === 0 || undefined} style={{ top: -l.bar, "--space": obs.act === 3 ? HAND.cone : HAND.space[obs.act - 1] } as CSSProperties}>
        {!l.phone && <header className="pl-head" style={{ left: 40, right: box.size.w * 0.24, top: l.bar + 10 }}><h1>{CHART.act[obs.act - 1]}</h1><span>{CHART.sheet(obs.difficulty === "hard", obs.act)}</span>{told}</header>}
        {l.phone && told}
        <CityOnMap box={box} obs={obs} lights={model.purse.lights} to={to === null ? null : to.after.lights} landed={to === null ? null : to.after.relit} brings={obs.containers * book.numbers.relights} her={sails === null ? null : berthAt(sails.way.at(-1) ?? "")} stop={end === undefined || end.group === null ? null : lightAtStop(end.group, spot(end.id), endWide(l.phone), turnedBy(end.foes[0]!.id))} at={cityAt(obs.act, box.size, l)} over={overCity} phone={l.phone} />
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
        {stops.map((s) => <Stop key={s.id} stop={s} act={obs.act} at={spot(s.id)} ships={moored.get(s.id)} face={faces.get(s.id)} helps={s.kind === "quiet" ? other?.who : undefined} sign={signs.get(s.id)} phone={l.phone} lit={to?.id === s.id || (sails !== null && way.includes(s.id))} next={onward === null ? null : way.includes(s.id) || onward.get(s.id)?.halts === null} live={live} goes={seen === undefined} onLook={lookAt} onLeave={() => { passing.current = null; }} touch={touch} />)}
        {ends !== null && <b className="pl-ends" aria-hidden="true" style={{ left: ends.x, top: ends.y, fontSize: endLetters(l.phone) }}>{called}</b>}
        {calls !== null && <><i className="pl-calls" style={{ left: spot(calls.id).x, top: spot(calls.id).y }} />{!l.phone && <span className="pl-tag" data-beside={1} style={{ left: spot(calls.id).x + CALLED + 10, top: spot(calls.id).y }}><b>{stopName(calls.kind, obs.act)}</b><Days n={calls.days} /></span>}</>}
        {to !== null && goal !== null && <span className="pl-tag" data-beside={beside} data-sails={sails !== null} style={{ left: Math.max(90, goal.x + beside * toOff(beside)), top: goal.y - (beside === 0 ? toOff(0) : 0) }}>{to.kind === "boss" ? null : <b>{stopName(to.kind, obs.act)}</b>}<Days n={to.days} /></span>}
      </div>
      {feed !== null && sails === null && seen === undefined && <div className="pl-feed"><Choice k="feed" className="hf-plain" control="feed" will={{ ...daysWill(obs, feed.days, feed.after), containers: feed.containers }}><b>{CHART.feed.title}</b><small>{CHART.feed.line(feed.n, feed.days)}</small></Choice></div>}
      {trial && sails === null && seen === undefined && !l.phone && <button type="button" className="hf-plain pl-new" data-control="title" onClick={() => send({ kind: "title" })}>{CHART.fresh}</button>}
      {first && to === null && sails === null && obs.containers > 0 && <Cargo box={box} n={obs.containers} />}
      {/* She has chosen: the card would lie over the city while its lights go out (asked for so, 2026-12-24). */}
      {sails === null && <Told box={box} stop={to} obs={obs} phone={l.phone} goes={touch && seen === undefined} read={() => stood() >= UNREAD} left={to !== null && spot(to.id).x > box.size.w * 0.5} send={send} />}
    </Page>
  );
}

/** A stop on the way, as we speak of it. */
const passed = (stop: SeenStop, difficulty: Difficulty): string => {
  if (stop.group === null || stop.kind === "boss") return STOPS[stop.kind].name.toLowerCase();
  const who = groupName(stop.group, difficulty);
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

/** The only wreck there would be, and the face of whoever aboard keeps it: nothing is offered then (reported 2026-12-24: a prison ship alone paid nothing, and one of its parts was offered still). */
function OnlyOne({ foe, by, w }: { readonly foe: string; readonly by: string; readonly w: number }) {
  // As it was in the fight, once the file is here that can draw that: by name the first script had all of it with it, 54 KB more before the first page (measured 2026-12-24).
  const Wreck = useRest()?.Wreck ?? Halves;
  return <span className="pl-kept" {...useTip({ title: nameOf(by), line: `${linesOf(by).asks ?? ""} ${CHART.only}` })}><Wreck id={foe} n={1} w={w} /><Face id={by} size={Math.round(w * 0.36)} /></span>;
}
/** Whoever aboard keeps the smallest wreck, after the words that leave it out. */
function AllBut({ by, size }: { readonly by: string; readonly size: number }) {
  return <span className="pl-but" {...useTip({ title: nameOf(by), line: linesOf(by).asks ?? "" })}>{CHART.but} <Face id={by} size={size} /></span>;
}

/** She has gone to a stop in this act, beyond the one where she came in. */
const hasGone = (obs: Observation): boolean => obs.chart.stops.some((s) => s.been && s.kind !== "gate");

/** What a ship asks for that the first hands do not have, seen before one gets there: its icon and its number (asked for so, 2026-12-24). */
function Asks({ id, asks, size }: { readonly id: string; readonly asks: NonNullable<ReturnType<typeof asksOf>>; readonly size: number }) {
  return <em {...useTip({ title: nameOf(id), line: asks.says })} className="pl-asks"><Icon id={asks.icon} size={size} />{asks.n}</em>;
}
/** What the next fight begins with, each once, and how often it is there: the second of the same waits for the fight after it. */
const beginsOf = (all: Observation["begins"]): readonly { readonly is: Begin; readonly n: number }[] => [...new Set(all)].map((is) => ({ is, n: all.filter((b) => b === is).length }));
const Begins = ({ of: { is, n } }: { readonly of: { readonly is: Begin; readonly n: number } }) => <>{beginWords[is]}{n > 1 && <Times n={n} />}.</>;
const Times = ({ n }: { readonly n: number }) => <b {...useTip({ title: CHART.times.title(n), line: CHART.times.line(n) })} className="pl-times">&times;{n}</b>;
/** What stands at the stop that is pointed at, and what going there costs. */
export function Told({ box, stop, obs, phone, goes, read = () => true, left, send }: { readonly box: DesignBox; readonly stop: SeenStop | null; readonly obs: Observation; readonly phone: boolean; /** Its card has the press that goes there, for a finger. */ readonly goes: boolean; /** Whether it has stood there long enough for that. */ readonly read?: () => boolean; readonly left: boolean; readonly send: Props["send"] }) {
  const begins = beginsOf(obs.begins);
  const cost = useCost(stop?.meets ?? null);
  if (stop === null) {
    if (phone) return null;
    // At rest the chart is alone on the page: what a stop is, its card says (the trial of the new look, 2026-12-23).
    return <p className="pl-hint">{obs.lights <= 0 && <b className="hf-bad">{CHART.dark} </b>}{begins.map((b) => <b key={b.is}><Begins of={b} /> </b>)}{/* Only on the first run, as she first sets out (asked for so, 2026-12-24). */ obs.act === 1 && obs.lights > 0 && begins.length === 0 && !went() && !hasGone(obs) && CHART.point}</p>;
  }
  const { pays } = stop, other = otherWay(obs);
  const last = stop.kind === "boss" && obs.act === obs.acts, hull = hullOf(stop.foes[0]?.id ?? "", obs.rules.foeHull, obs.difficulty);
  // Who stands there takes what room it needs, and what they carry has the rest.
  const foes = whoOf(stop.foes);
  const tight = !phone && box.size.w < 1600;
  // Whoever is locked up there has room for two lines, and several ships stand one under the other for it.
  const held = pays?.person ?? null, locked = held?.is === "person" ? held.id : null, stacked = !phone && locked !== null && foes.length > 1;
  const crowd = foes.length > 3 && !stacked;
  const who = locked !== null && tight ? 104 : stacked ? 130 : crowd ? (foes.length > 4 ? (tight ? 3 * 104 + 12 : 3 * 111 + 20) : 2 * 111 + 10) : foes.length * (foes.length > 2 ? 104 : 130) + (foes.length - 1) * 14;
  // The one ship at the end of an act is named under the heading, and not again under its picture.
  const own = stop.kind === "boss" && stop.group !== null ? groupName(stop.group, obs.difficulty) : null;
  const parts = [...new Set(stop.foes.flatMap((f) => f.parts))];
  const halt = obs.chart.stops.find((s) => s.id === stop.halts);
  // What waits at the city for the day she lands, and the lights that her containers alone put on there.
  const lands = stop.kind === "boss" && obs.act === obs.acts ? obs.landing : undefined, carried = Math.max(0, stop.after.relit - (lands?.lights ?? 0));
  const called = obs.people.some((p) => p.id === "gwen") ? (book.people["gwen"]?.fight?.n["out"] ?? 0) : 0;
  // What the next fight begins with; where a boss is thin is said of the boss alone.
  const starts = stop.group === null ? [] : begins.filter((b) => b.is !== "weak" || stop.kind === "boss");
  const full = !phone && Number(stop.after.fallen) + Number(halt !== undefined) + Number(own !== null) + Number(stop.kind === "hard" || cost !== null) + starts.length + Number(stop.returns !== null) > 1;
  // What is left for a card of its own beside who stands there and what each wreck gives.
  const room = partsRoom(box.size.w, tight, full, who, locked !== null);
  const tile = partWide(room, parts.length);
  // A few stand as cards; more of them in two rows, small, their names whole under them.
  const few = !phone && parts.length < 5 && (locked === null || tile >= 62);
  const cols = few ? parts.length : Math.max(phone ? 6 : 0, Math.ceil(parts.length / 2));
  const stamp = few ? tile : phone ? Math.floor((inked ? 428 : 442) / cols) - 8 : partWide(room, cols);
  return (
    <aside className="pl-told" data-solid="" onClickCapture={(e) => { if (goes && e.detail > 0 && !read()) { e.stopPropagation(); e.preventDefault(); } }} data-left={left} data-tight={tight} data-fight={stop.group !== null}>
      <section className="pl-there" data-full={full}>
        {/* Who ends the act comes first and large, and what stop that is small under it (asked for so, 2026-12-24). */}
        <h2>{own ?? stopName(stop.kind, obs.act)}</h2>
        {own !== null && <p className="pl-own">{stopName(stop.kind, obs.act)}</p>}
        <p className="pl-days"><b>{CHART.arrive(stop.days)}</b> <span>{CHART.left(stop.after.lights - stop.after.relit)}</span>{carried > 0 && <span className="hf-good">, {CHART.relit(carried)}</span>}{stop.group !== null && called > 0 && stop.after.lights > 0 && <em className="hf-bad"> {CHART.called(called)}</em>}{stop.after.harder > obs.siege.harder && <em className="hf-bad"> {CHART.harder(stop.after.harder)}</em>}</p>
        {stop.after.fallen && <p className="hf-bad">{CHART.falls}</p>}
        {stop.kind === "boss" && obs.act === obs.acts && !stop.after.fallen && <p className={volleysAt(stop.after.lights) > 0 ? "hf-good" : "hf-bad"}>{ARRIVAL.first(volleysAt(stop.after.lights))}</p>}
        {lands !== undefined && <p className="hf-good">{CHART.lands(lands.words)}</p>}
        {halt !== undefined && <p className="hf-bad">{CHART.first(passed(halt, obs.difficulty))}</p>}
        {/* What the drift gives and how hard a prison ship hits is said however far off they lie: a way is planned before it is gone. */}
        {stop.kind === "quiet" && <p className="hf-good">{CHART.heals(healBy(book, obs.rules), obs.bloodMax - stop.after.blood)}</p>}
        {cost !== null ? <Costs of={cost} /> : stop.kind === "hard" && !phone ? <p>{CHART.hits}</p> : halt === undefined && stop.group === null && <p>{stopLine(stop.kind, obs.act)}</p>}
        {starts.length > 0 && <p>{starts.map((b) => <em key={b.is}><Begins of={b} /> </em>)}</p>}
        {stop.kind === "quiet" && other !== null && <p className="pl-comes"><Face id={other.who} size={phone ? 24 : 34} />{FURTHER.other.stop(other.many, other.days)}</p>}
        {stop.returns !== null && <p className="pl-comes"><BackFace id={stop.returns} size={phone ? 24 : 34} />{COMES_BACK.line(stop.returns)}</p>}
        {goes && stop.open && <Go k={`go:${stop.id}`}>{CHART.go}</Go>}
      </section>
      {stop.group !== null && (
        <>
          <section className="pl-who" data-crowd={crowd} data-stacked={stacked} style={phone ? undefined : { flexBasis: who, maxWidth: who }}>{foes.map((f) => <span key={f.id}><Craft own={stop.kind === "boss"} id={f.id} w={phone ? (crowd ? 34 : 46) : stacked ? 46 : crowd ? 62 : foes.length > 2 || who < 130 ? 92 : 104} />{nameOf(f.id) !== own && <b>{nameOf(f.id)}{f.n > 1 && <i> &times;{f.n}</i>}</b>}{((asks) => asks !== null && <Asks id={f.id} asks={asks} size={phone ? 14 : 20} />)(asksOf(f.id, obs.difficulty))}</span>)}{phone && locked !== null && <Locked id={locked} size={40} whole={false} />}{phone && held?.is === "containers" && <b className="pl-instead">{CHART.instead(held.n)}</b>}</section>
          {stop.back !== undefined && <section className="pl-back">{stop.back.map(({ kind, blood }, i) => <span key={kind}><Craft id={kind} w={phone ? 46 : 92} n={i} /><b>{nameOf(kind)}</b>{blood > 0 && <i><Icon id="gives" size={phone ? 13 : 17} />{repays(blood)}</i>}</span>)}</section>}
          {last && <section className="pl-last">{hull !== null && <p>{CHART.hull(hull)}</p>}<p>{CHART.with(stop.after.lights)}</p></section>}
          {phone && pays?.kept?.all === true && <OnlyOne foe={stop.foes[0]!.id} by={pays.kept.by} w={92} />}
          {pays !== null && pays.kept?.all !== true && (
            <section className="pl-may">
              <h3>{CHART.carries}{phone && pays.kept !== null && <>, all <AllBut by={pays.kept.by} size={20} /></>}</h3>
              <div className="hf-row" style={{ maxWidth: cols * (stamp + 8) }}>{parts.map((id) => { const card = { id, level: 0, way: null } as const; return <Tile key={id} card={card} send={send}><Carried id={id} w={stamp} h={few ? 86 : phone ? 28 : 44} size={few ? 15 : phone ? 10 : tight ? 12 : 13} /></Tile>; })}</div>
            </section>
          )}
          {pays !== null && !phone && (
            <section className="pl-pays" data-locked={locked !== null} {...(pays.kept?.all === true ? { "data-kept": "" } : {})}>
              {pays.kept?.all === true ? <OnlyOne foe={stop.foes[0]!.id} by={pays.kept.by} w={tight ? 104 : 130} /> : <>
                <h3>{CHART.each}{pays.kept !== null && <> <AllBut by={pays.kept.by} size={26} /></>}</h3>
                <p>{CHART.gives(pays).map((line) => <Fragment key={line}>{line} <br /></Fragment>)}</p>
              </>}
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
