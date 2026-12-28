// The last page in the new look. Lost: it is the fight's own black, and she goes on in it as she drifted off, still, her arms loose, what she carried drifting out of her; far off hangs the city she did not reach (asked for so, 2026-12-23).
// Won: the same page the other way round. She has come in among the lights and lies in them, holding up what she has; her containers are set down, the way is whole, and who was aboard is there (asked for so, 2026-12-23).
// What there is to know stands at what it is about: the days at the end of the way she came, the containers where they drift, the lights under the city. Nothing waits for anything on it.
import { Craft } from '../client/craft.tsx';
import { GROUPS } from '../content/groups.ts';
import type { CSSProperties } from 'react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { useTip } from '../../../packages/shell/src/ui/Tip.tsx';
import type { Observation } from '../rules/observe.ts';
import type { Difficulty } from '../rules/types.ts';
import { Quarters } from '../client/city.tsx';
import { CITY } from './city/draw.ts';
import { groupName, groupSaid, nameOf } from '../client/engine.ts';
import { type Pile, faceOf, lineOf } from '../client/face.ts';
import { TILT } from '../ship/dead.ts';
import { boxPart } from '../client/her.ts';
import type { Stand } from '../client/her-layer.tsx';
import { bear, calm, under } from '../client/her-layer.tsx';
import type { Spot } from '../client/fight/arms-types.ts';
import { keepLook } from '../client/last.ts';
import { Face, Mark } from '../client/marks.tsx';
import { opening, pace } from '../client/move/pace.ts';
import { reach } from '../client/berths.ts';
import { Node } from '../client/node.tsx';
import type { Props } from '../client/parts.tsx';
import { Page, Tile, Undo, isPhone } from '../client/parts.tsx';
import { undoStands } from '../../../packages/shell/src/ui/UndoButton.tsx';
import { ReadRun } from '../client/comic/open.tsx';
import { KeepRun } from '../../../packages/shell/src/kept/Keep.tsx';
import { passed } from '../client/road.ts';
import { bledOf } from '../client/say.ts';
import { Signed } from '../client/signed.tsx';
import { met } from '../client/sound/heard.ts';
import { sound } from '../client/sound/mouth.ts';
import { stopLine, stopName } from '../client/stop.ts';
import { CHART, END } from '../client/words.ts';
import { type Berth, LANDED, adrift, inTurn } from './adrift.ts';
import { hash } from './art.ts';
import { NEXT, UPON } from './crate.ts';
import { SITS } from './flank.ts';
import { floating } from './floats.ts';
import { type Ends, handWith } from './high-arms.ts';
import { type Float, type Limbs, bareOf, keptBy, lies, limbsNow, middleOf } from './limbs.ts';
import { type Taken, on, roomy, settled } from './named.ts';
import { shine } from './shine.ts';
import { WHOLE } from '../rules/siege.ts';

type At = readonly [x: number, y: number];
/** Where all of it lies, in shares of the page. `road`: where the way she came begins and ends, and how high its middle is over that; `city`: its middle, and how wide it is; `lights`: where it is said how many are lit. */
type Lay = { readonly her: Stand; readonly cargo: At; readonly road: readonly [At, At]; readonly bow: number; readonly stop: number; readonly city: Stand; readonly lights: At };
type Drifts = Lay & { /** The way the containers drift, from her ribs on. */ readonly trail: readonly [At, At, At, At]; readonly wide: number; readonly long: number; readonly low: number };
type Stands = Lay & { /** The middle of the first container that is set down, and how many stand beside one another at most. */ readonly pile: At; readonly long: number; readonly across: number };
const LOST: Readonly<Record<'desk' | 'phone', Drifts>> = {
  desk: { her: { x: 0.545, y: 0.24, w: 0.60 }, trail: [[0.31, 0.62], [0.22, 0.68], [0.115, 0.6], [0.075, 0.36]], wide: 0.05, long: 96, low: 0.685, cargo: [0.034, 0.74], road: [[0.034, 0.888], [0.85, 0.852]], bow: 0.03, stop: 31, city: { x: 0.905, y: 0.725, w: 0.135 }, lights: [0.905, 0.80] },
  phone: { her: { x: 0.56, y: 0.198, w: 0.56 }, trail: [[0.42, 0.58], [0.3, 0.62], [0.2, 0.55], [0.17, 0.42]], wide: 0.05, long: 44, low: 0.64, cargo: [0.03, 0.665], road: [[0.03, 0.838], [0.83, 0.812]], bow: 0.02, stop: 17, city: { x: 0.91, y: 0.70, w: 0.12 }, lights: [0.91, 0.785] },
}, WON: Readonly<Record<'desk' | 'phone', Stands>> = {
  desk: { her: { x: 0.285, y: 0.528, w: 0.45 }, pile: [0.53, 0.782], long: 76, across: 6, cargo: [0.495, 0.755], road: [[0.034, 0.885], [0.85, 0.855]], bow: 0.014, stop: 29, city: { x: 0.62, y: 0.44, w: 0.72 }, lights: [0.985, 0.77] },
  phone: { her: { x: 0.30, y: 0.485, w: 0.42 }, pile: [0.53, 0.735], long: 34, across: 6, cargo: [0.495, 0.705], road: [[0.03, 0.835], [0.85, 0.805]], bow: 0.012, stop: 15, city: { x: 0.64, y: 0.42, w: 0.60 }, lights: [0.985, 0.70] },
};
const layOf = (box: DesignBox, won: boolean): Lay => (won ? WON : LOST)[isPhone(box) ? 'phone' : 'desk'];
const along = ([a, b, c, d]: readonly [At, At, At, At], t: number): At => { const u = 1 - t, of = (i: 0 | 1): number => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]; return [of(0), of(1)]; };

/** Where each container comes to be, the first to go the farthest: a loose string of them, none over another, nor over what is written under them, nor over the names of so many guests. */
function berths(many: number, box: DesignBox, guests: number): readonly Berth[] {
  const phone = isPhone(box), { trail, wide, long, low } = LOST[phone ? 'phone' : 'desk'], { w, h } = box.size, under = guests > 3 ? (phone ? 202 : 426) : h * 0.37;
  const all = inTurn(many).map((i, nth) => { const t = many === 1 ? 0.45 : 1 - (0.92 * nth) / (many - 1), [x, y] = along(trail, t), side = (nth % 2 === 0 ? 1 : -1) * hash(`side ${i}`) * wide * w * Math.min(1, many / 5); return { x: x * w + side * 0.5, y: y * h + side, long: long * (0.74 + 0.48 * hash(`near ${i}`)) }; });
  for (let turn = 0; turn < 60; turn++) {
    for (const a of all) for (const b of all) { const dx = (b.x - a.x) || 0.1, dy = b.y - a.y, far = Math.hypot(dx, dy), least = 0.62 * (a.long + b.long); if (a === b || far >= least) continue; const by = (least - far) / far / 5; a.x -= dx * by; a.y -= dy * by; b.x += dx * by; b.y += dy * by; }
    for (const a of all) { a.x = Math.max(a.long * 0.6, a.x); a.y = Math.min(h * (phone && a.x < w * 0.25 ? 0.6 : low), Math.max(a.x < w * 0.3 ? under : h * 0.235, a.y)); }
  }
  return all.map(({ x, y, long: l }) => ({ x: x * box.scale + box.offset.x, y: y * box.scale + box.offset.y, long: l * box.scale }));
}

/** Where each stands that has arrived, the first of them the farthest below: rows as wide as they need to be, one on the other. */
function piled(many: number, box: DesignBox): readonly Berth[] {
  const { pile: [x, y], long, across: most } = WON[isPhone(box) ? 'phone' : 'desk'], { size: { w, h }, scale, offset } = box, across = Math.max(Math.min(many, 3), Math.min(most, Math.ceil(many / 2)));
  return Array.from({ length: many }, (_, i) => { const up = Math.floor(i / across), beside = across - 1 - (i % across) + (up % 2 === 0 ? 0 : 0.18); return { x: (x * w + (beside * NEXT.x + up * UPON.x) * long) * scale + offset.x, y: (y * h + (beside * NEXT.y + up * UPON.y) * long) * scale + offset.y, long: long * scale }; });
}

type Made = Observation['road'][number];
function Passed({ stop, x, y, size, wait, difficulty }: { readonly stop: Made; readonly x: number; readonly y: number; readonly size: number; readonly wait: number; readonly difficulty: Difficulty }) {
  const { kind, group, act } = stop, lead = GROUPS[group ?? '']?.foes[0], tip = useTip({ title: stopName(kind, act), line: group === null ? stopLine(kind, act) : groupName(group, difficulty) });
  return <span {...tip} className="lk-passed" style={{ left: x - size / 2, top: y - size / 2, '--wait': wait } as CSSProperties}>{/* whoever ended an act is seen as on its chart */ kind === 'boss' && lead !== undefined ? <span style={{ display: 'block', width: 0, margin: `${-0.34 * size}px 0 0 ${-0.7 * size}px` }}><Craft own id={lead} w={size * 2.4} /></span> : <Node kind={kind} size={size} whose={(kind === 'boss' || kind === 'hard') && group !== null ? met(group, difficulty) : undefined} />}</span>;
}
/** The way she came, as a way on the chart is, every stop of it; what was left of it to the city; and from its end up to her what says on the chart where she lies. */
function Road({ obs, box, won }: { readonly obs: Observation; readonly box: DesignBox; readonly won: boolean }) {
  const { road: [[ax, ay], [bx, by]], bow, stop: size, lights } = layOf(box, won), { w, h } = box.size, phone = isPhone(box), days = END.days(obs.day, won ? null : (CHART.act[obs.act - 1] ?? '').replace(/^The /, 'the '));
  const at = (t: number): At => [(ax + (bx - ax) * t) * w, (ay + (by - ay) * t - 4 * bow * t * (1 - t)) * h], line = (from: number, to: number): string => Array.from({ length: 41 }, (_, i) => at(from + ((to - from) * i) / 40)).map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const stops = passed(obs.road, obs.acts, won), end = won ? 1 : (stops.at(-1)?.at ?? 0.02), [x, y] = at(end), close = (at(end)[0] - at(0)[0]) / Math.max(1, stops.length);
  return (
    <div className="lk-road">
      <svg width={w} height={h} aria-hidden="true">{!won && <path d={line(end, 1)} className="ahead" />}{['case', 'body', 'light'].map((name) => <path key={name} d={line(0, end)} pathLength={1} className={name} />)}<circle cx={x} cy={y} r={phone ? 3.4 : 5.5} /></svg>
      {stops.map(({ stop, at: t }, i) => { const [px, py] = at(t); return <Passed key={i} stop={stop} x={px} y={py - size * 0.5} size={Math.min(size, (close * 0.94 * 64) / reach(stop.kind, 64)[0])} wait={t / Math.max(0.01, end)} difficulty={obs.difficulty} />; })}
      <p style={{ left: Math.min(Math.max(at(0)[0], x - (phone ? /* clear of the names of her hands */ (won ? 40 : 130) : 60)), /* near the city it ends before the count of its lights */ won ? Infinity : lights[0] * w - (phone ? 66 : 96) - (days.length + 3) * (phone ? 6.1 : 8.4)), top: y + (phone ? 4 : 9) }}><b>{obs.day}</b> {days}</p>
    </div>
  );
}

/** How high the signs along her way stand, at an x of the page. */
const signsAt = (box: DesignBox, won: boolean) => (x: number): number => { const { road: [[ax, ay], [bx, by]], bow, stop } = layOf(box, won), { w, h } = box.size, t = Math.min(1, Math.max(0, (x / w - ax) / (bx - ax))); return (ay + (by - ay) * t - 4 * bow * t * (1 - t)) * h - 1.25 * stop; };
/** Where a hand and its thing are seen on the page, and where the name of that stands: by its middle, over a hand that is up and under one that hangs, for its arm comes from the other side (asked for so, 2026-12-23). */
type Seat = { readonly at: Spot; readonly left: number; readonly top: number; readonly wide: number; readonly high: number; readonly name: string; mid: number; readonly half: number; readonly hangs: boolean; line: number; readonly rim: readonly Spot[] };
function seatOf(float: Float, hand: Ends, { card, n }: Pile, stand: Stand, tilt: number, phone: boolean): Seat {
  const [c, z] = [Math.cos(tilt), Math.sin(tilt)], { at, way } = float, dot = lies(hand, float, { x: stand.x + (SITS.x + at.x * c - at.y * z) * stand.w, y: stand.y + (SITS.y + at.x * z + at.y * c) * stand.w }, tilt + way, stand.w);
  const seen = edgeOf(hand).map(([x, y]) => dot(x, y)), [xs, ys] = [seen.map((q) => q.x), seen.map((q) => q.y)], left = Math.min(...xs), top = Math.min(...ys), name = `${faceOf(card).name}${n > 1 ? ` ×${n}` : ''}`, hangs = Math.cos(tilt + way) < 0;
  const half = name.length * (phone ? 3.2 : 4.5) + 4, mid = xs.reduce((a, b) => a + b, 0) / xs.length, rim = [...seen.filter((_, i) => i % 2 === 0), ...seen.filter((_, i) => i % 2 === 1).toReversed()], seat = { at: middleOf(hand, dot), left, top, wide: Math.max(...xs) - left, high: Math.max(...ys) - top, name, mid, half, hangs, rim };
  return { ...seat, line: edgeBy(seat, mid, phone) };
}
/** Close by what it names, and not off the tip of a blade beside it. */
const edgeBy = ({ rim, half, hangs }: Omit<Seat, 'line'>, mid: number, phone: boolean): number => { const by = rim.filter((q) => Math.abs(q.x - mid) < half).map((q) => q.y), gap = phone ? 2 : 5; return hangs ? Math.max(...by) + gap : Math.min(...by) - gap; };
/** A name that would stand on what the next hand has goes aside, as far as its own hand reaches and no farther than it must. */
function aside(seats: readonly (Seat | null)[], tall: number, phone: boolean): readonly (Seat | null)[] {
  for (const q of seats) if (q !== null) {
    const places = Array.from({ length: 17 }, (_, i): At => { const mid = Math.min(Math.max(q.left, q.mid + ((i % 2 === 1 ? 1 : -1) * Math.ceil(i / 2) * q.wide) / 16), q.left + q.wide); return [mid, edgeBy(q, mid, phone)]; });
    [q.mid, q.line] = places.reduce((best, at) => (on(q, at, tall, seats) < on(q, best, tall, seats) ? at : best));
  }
  return seats;
}
/** Two names that would run into one another stand one over the other. */
function apart(seats: readonly (Seat | null)[], line: number): readonly (Seat | null)[] {
  for (const hangs of [true, false]) {
    const way = hangs ? 1 : -1, from = seats.flatMap((q) => (q === null || q.hangs !== hangs ? [] : [q])).sort((a, b) => (a.line - b.line) * way);
    from.forEach((q, i) => { for (const p of from.slice(0, i).sort((a, b) => (a.line - b.line) * way)) if (Math.abs(p.mid - q.mid) < p.half + q.half && Math.abs(p.line - q.line) < line) q.line = p.line + way * line; });
  }
  return seats;
}
/** What a hand has: its name, and there what it does. */
function Held({ seat, pile, props, now }: { readonly seat: Seat; readonly pile: Pile; readonly props: Props; /** Where the thing is now. */ readonly now: () => Spot | null }) {
  const el = useRef<HTMLSpanElement>(null), { box: { scale, offset }, send } = props, { at: was, left, top, wide, high, name, mid, hangs, line } = seat;
  useEffect(() => { let frame = 0; const draw = (): void => { frame = requestAnimationFrame(draw); const at = now(); if (at !== null && el.current !== null) el.current.style.transform = `translate(${((at.x - offset.x) / scale - was.x).toFixed(1)}px, ${((at.y - offset.y) / scale - was.y).toFixed(1)}px)`; }; draw(); return () => cancelAnimationFrame(frame); }, [now, scale, offset, was.x, was.y]);
  return <span ref={el} className="lk-loose" style={{ left, top, width: wide, height: high }}><Tile card={pile.card} send={send}><i /></Tile>{name !== '' && <b data-hangs={hangs || undefined} style={{ left: mid - left, top: line - top }}><Signed>{name}</Signed></b>}</span>;
}
/** The outline of the hand and its thing, without the forearm: in dots of the picture, where the arm comes from the left. */
const edges = new Map<Ends['c'], readonly At[]>();
function edgeOf({ c, grip }: Ends): readonly At[] {
  const old = edges.get(c); if (old !== undefined) return old;
  const { width: w, height: h } = c, from = Math.round(grip.whole[0]), g = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true })!; g.drawImage(c, 0, 0);
  const seen = g.getImageData(0, 0, w, h).data, all: At[] = [], is = (x: number, y: number): boolean => seen[(y * w + x) * 4 + 3]! > 120;
  for (let x = from; x < w; x += 6) { const its = Array.from({ length: h }, (_, y) => y).filter((y) => is(x, y)); if (its.length > 0) all.push([x, its[0]!], [x, its.at(-1)!]); }
  edges.set(c, all); return all;
}
/** The hands with these parts, once they are painted. */
function useHands(parts: readonly (string | null)[], won: boolean): ReadonlyMap<string | null, Ends> {
  const [all, have] = useState<ReadonlyMap<string | null, Ends>>(new Map()), key = parts.join('|');
  useEffect(() => { let on = true; for (const part of new Set(parts)) void handWith(part, bareOf(won)).then((hand) => { if (on) have((was) => new Map(was).set(part, hand)); }, (e: unknown) => console.warn('her hand did not come', e)); return () => { on = false; }; }, [key, won]);
  return all;
}
/** One who was aboard, at a round window of their own: they are guests of hers and no part of her (asked for so, 2026-12-23). Their name is whole, always (asked for so, 2026-12-23). */
function Guest({ id, size, named }: { readonly id: string; readonly size: number; readonly named: boolean }) {
  return <span {...useTip({ title: nameOf(id), line: lineOf(id) })} className="lk-guest"><Face id={id} size={size} />{named && <b>{nameOf(id)}</b>}</span>;
}
/** Even rows of them, `most` beside one another; so many that their names have no room in these `rows` say them when they are pointed at. In one row over her raised hands (`room`: it may be so wide) a name has one line (`wide`), and of however many they are nobody stands in a second one: the eleventh had the name of a hand over her face (a player, 2026-12-28). */
function Guests({ people, phone, most, rows, wide: line, room }: { readonly people: Observation['people']; readonly phone: boolean; readonly most: number; readonly rows: number; readonly wide: number; readonly room?: number }) {
  const n = people.length, named = n <= rows * most, k = phone ? 0.56 : 1, one = room !== undefined && !named, gap = phone ? 5 : 8, wide = named ? line : one ? Math.min(64 * k, room / n - gap) : 64 * k, size = Math.min((n <= most ? 64 : 48) * k, wide); if (n === 0) return null;
  return <div className="lk-guests" style={{ gridTemplateColumns: `repeat(${one ? n : Math.min(n, named ? most : rows > 1 ? 4 : 10)}, ${wide}px)`, marginLeft: /* a long name keeps off the edge of a phone */ Math.max((size - wide) / 2, phone ? -7 : -Infinity) }}>{people.map(({ id }) => <Guest key={id} id={id} size={size} named={named} />)}</div>;
}

/** The city she has come to, behind her and her arms: its quarters come on one after another, the harbour first, and as many as she held: with 30 it was as bright as with 40 (2026-12-28). The page of the victory and the comic have the same number. */
function Arrived({ obs, box, at: { x, y, w } }: { readonly obs: Observation; readonly box: DesignBox; readonly at: Stand }) {
  const [host] = useState(() => Object.assign(document.createElement('div'), { className: 'lk-city' })), s = (w * box.size.w * box.scale) / 1000;
  useEffect(() => { under().hold.prepend(host); const on = shine(under().front); return () => { host.remove(); on.dispose(); }; }, [host]);
  return createPortal(<Quarters s={s} near="near" of={obs.lightsMax} drawn={obs.city} quarter={(q) => ({ 'data-lit': q < obs.lights, style: { '--nth': q } as CSSProperties })} style={{ left: x * box.size.w * box.scale + box.offset.x - s * 500, top: y * box.size.h * box.scale + box.offset.y - s * 500 * CITY }} />, host);
}

/** Where it says that the browser has no room for this run, with the button that saves it as a file: in the foot, in its place among the buttons. */
const REFUSED: CSSProperties = { flexDirection: 'row', gap: 12, fontSize: 16 };
/** The page of a run that has ended. */
export function LastPage(props: Props) {
  const { obs } = props.model; return obs !== null && 'at' in obs.page && obs.page.at === 'end' ? <Ended {...props} obs={obs} won={obs.page.won} many={obs.page.won ? obs.page.arrived : obs.containers} /> : null;
}
function Ended(props: Props & { readonly obs: Observation; readonly won: boolean; /** So many containers she had. */ readonly many: number }) {
  const { box, model, send, obs, won, many } = props, { w, h } = box.size, phone = isPhone(box), lay = layOf(box, won);
  const stand = useMemo((): Stand => ({ x: lay.her.x * w, y: lay.her.y * h, w: lay.her.w * w }), [lay, w, h]), [keeps] = useState(keptBy), arms = useMemo(() => floating(obs, phone, won, keeps), [obs, phone, won, keeps]), things = useMemo(() => arms.map((_, i) => () => limbs.current?.thing(i) ?? null), [arms]), [out, setOut] = useState(0), told = useRef<ReturnType<typeof adrift> | null>(null), limbs = useRef<Limbs | null>(null), go = useRef<HTMLButtonElement>(null);
  useEffect(() => keepLook(box, stand), [box, stand]);
  useEffect(() => { bear({ racks: false }); return () => bear({ racks: true }); }, []);
  const hands = useHands(arms.map((a) => a.float.part), won);
  useEffect(() => {
    const host = Object.assign(document.createElement('div'), { className: 'lk-adrift' }); under().front.append(host);
    // Each is heard as it is set down.
    const leaves = (n: number): void => { setOut(n); if (won && n > 0 && opening() > 0 && !calm()) sound.rack({ after: LANDED * pace(), gain: -2 - (n % 3), rate: 1 + 0.05 * (n % 3) }); };
    const it = (told.current = adrift(host, { calm: calm(), pace: opening(), out: leaves })), own = (limbs.current = limbsNow(won)); go.current?.focus({ preventScroll: true });
    return () => { it.dispose(); own.dispose(); host.remove(); told.current = limbs.current = null; };
  }, [won, phone]);
  useEffect(() => told.current?.tell({ boxes: many, racks: obs.racks.all, ends: won ? piled(many, box) : berths(many, box, obs.people.length), lands: won }), [many, obs.racks.all, obs.people.length, box, won]);
  useEffect(() => limbs.current?.tell(arms.map((a) => a.float)), [arms]);
  const hidden = useMemo(() => inTurn(many).slice(0, out).map(boxPart), [many, out]);
  const how = (won ? [] : [obs.tally.lostTo === null ? '' : END.lostLine(groupSaid(obs.tally.lostTo, obs.difficulty), model.local.played?.step.near ?? null), obs.lights <= -WHOLE ? '' : bledOf(model.local.played?.step.events ?? [])]).filter((line) => line !== ''), { city, lights, cargo } = lay, wide = city.w * w, hard = obs.difficulty === 'hard';
  const tilt = won || calm() ? 0 : (TILT * Math.PI) / 180, tall = phone ? 13 : 19, all = arms.map(({ float, pile }) => { const hand = hands.get(float.part); return pile !== null && hand !== undefined ? seatOf(float, hand, pile, stand, tilt, phone) : null; });
  // Where she has arrived the names stand on paper, clear of one another and of all that is written there; where she is lost, two that would meet stand one over the other.
  const [taken, takes] = useState<readonly Taken[]>([]), page = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { const of = page.current?.getBoundingClientRect(); if (!won || of === undefined || of.width === 0) return; const k = w / of.width; takes([...page.current!.querySelectorAll('.lk-words > h1, .lk-guest, .lk-guest > b, .lk-cargo, .lk-lights')].map((el): Taken => { const r = el.getBoundingClientRect(); return [(r.left - of.left) * k - 3, (r.top - of.top) * k - 3, r.width * k + 6, r.height * k + 6]; })); }, [won, w, h, obs.people, many]);
  const lies_ = (): readonly (Seat | null)[] => { const set = apart(aside(all, tall, phone), /* with their outlines about them, and each as its hand stirs */ tall + (phone ? 3 : 6)); return phone ? roomy(set, tall, signsAt(box, won)) : set; };
  const seats = won ? settled(all, tall + (phone ? 4 : 5), (q, mid) => edgeBy(q, mid, phone), taken, { w, top: 4, foot: h }) : lies_();
  return (
    <Page {...props} at="end" dead={!won} place="end" last stand={stand} preview={false} hidden={hidden} foot={<>{/* a lost run can be gone back into on Regular, and the shell puts a button of its own over the settings where the game has none (2026-12-24) */ undoStands(model) && <Undo />}<ReadRun obs={obs} className="hf-plain lk-quiet" /><KeepRun labels={END.keep} className="hf-plain lk-quiet" box={REFUSED} /><button type="button" className="hf-plain lk-quiet" data-control="to-title" onClick={() => send({ kind: 'title' })}>{END.title}</button><button ref={go} type="button" className="hf-go" data-control="again" data-move-on="again" onClick={() => send({ kind: 'newRun', difficulty: obs.difficulty, variant: null, again: true })}>{won ? END.again(hard) : END.fresh(hard)}<Mark name="go" size={18} /></button></>}>
      {won && <Arrived obs={obs} box={box} at={city} />}
      <div ref={page} className="lk-end" data-won={won}>
        <div className="lk-words"><h1>{won ? END.won : obs.lights <= -WHOLE ? END.fallen : END.lost}{how.map((line) => <small key={line}>{line}</small>)}</h1><Guests people={obs.people} phone={phone} most={won ? 6 : 3} rows={won ? 1 : 2} wide={phone ? 66 : won ? 138 : 104} {...(won ? { room: (phone ? 0.58 : 0.8) * w } : {})} /></div>
        {!won && <span className="lk-far" style={{ left: city.x * w - wide / 2, top: city.y * h - (wide * CITY) / 2, width: wide, height: wide * CITY }}><Quarters s={wide / 1000} shown={box.scale} near="far" of={obs.lightsMax} drawn={obs.city} quarter={(q) => ({ 'data-lit': q < obs.lights })} /></span>}
        <p className="lk-lights" style={{ left: lights[0] * w, top: lights[1] * h }}><b>{Math.abs(obs.lights)}</b> {(won ? END.held : END.lights)(obs.lights).replace(/^\d+ /, '')}</p>
        {many > 0 && <p className="lk-cargo" style={{ left: cargo[0] * w, top: cargo[1] * h }}><b>{many}</b> {(won ? END.arrived : END.carried)(many).replace(/^\d+ /, '')}</p>}
        <Road obs={obs} box={box} won={won} />
        {arms.map(({ pile }, i) => pile !== null && seats[i] != null && <Held key={i} seat={seats[i]} pile={pile} props={props} now={things[i]!} />)}
      </div>
    </Page>
  );
}
