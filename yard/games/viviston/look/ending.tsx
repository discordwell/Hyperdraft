// The last page in the new look. Lost: it is the fight's own black, and she goes on in it as she drifted off, still, her arms loose, what she carried drifting out of her; far off hangs the city she did not reach (asked for so, 2026-12-23).
// What there is to know stands at what it is about: the days at the end of the way she came, the containers where they drift, the lights under the city. Nothing waits for anything on it.
import type { CSSProperties } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { useTip } from '../../../packages/shell/src/ui/Tip.tsx';
import { CARDS } from '../content/cards.ts';
import { painted } from '../client/art.ts';
import type { Observation } from '../rules/observe.ts';
import { CITY, Quarters } from '../client/city.tsx';
import { EndPage } from '../client/ending.tsx';
import { groupName, groupSaid, nameOf } from '../client/engine.ts';
import { type Pile, faceOf, lineOf, piles } from '../client/face.ts';
import { TILT } from '../ship/dead.ts';
import { boxPart, personPart } from '../client/her.ts';
import type { Stand } from '../client/her-layer.tsx';
import { bear, calm, placeOf, under } from '../client/her-layer.tsx';
import { HEADS } from '../client/heads.ts';
import { onPage } from '../client/hold-hand.ts';
import { keepLook } from '../client/last.ts';
import { Mark } from '../client/marks.tsx';
import { pace } from '../client/move/pace.ts';
import { reach } from '../client/berths.ts';
import { Node } from '../client/node.tsx';
import type { Props } from '../client/parts.tsx';
import { Page, Tile, isPhone } from '../client/parts.tsx';
import { passed } from '../client/road.ts';
import { bledOf } from '../client/say.ts';
import type { Aboard } from '../client/ship.ts';
import { met } from '../client/sound/heard.ts';
import { stopLine, stopName } from '../client/stop.ts';
import { CHART, END } from '../client/words.ts';
import { type Berth, type Float, HAND, adrift, inTurn } from './adrift.ts';
import { hash } from './art.ts';
import { FLANK, SITS } from './flank.ts';
import { EMPTY } from './holds.ts';
import { whale } from './index.ts';
import { partIn } from './parts.ts';
import { paintedFace } from './people.ts';
import { imageOf, useThere } from './there.ts';

type At = readonly [x: number, y: number];
/** Where all of it lies, in shares of the page. `trail`: the way the containers drift, from her ribs on; `road`: where the way she came begins and ends, and how high its middle is over that. */
const LAY = {
  desk: { her: { x: 0.545, y: 0.30, w: 0.60 }, trail: [[0.43, 0.60], [0.28, 0.66], [0.13, 0.56], [0.085, 0.33]], wide: 0.05, long: 96, low: 0.685, cargo: 0.725, road: [[0.034, 0.862], [0.85, 0.815]], bow: 0.03, stop: 31, city: { x: 0.905, y: 0.725, w: 0.135 }, over: 1 },
  phone: { her: { x: 0.56, y: 0.285, w: 0.56 }, trail: [[0.42, 0.58], [0.3, 0.62], [0.2, 0.55], [0.17, 0.42]], wide: 0.05, long: 44, low: 0.64, cargo: 0.665, road: [[0.03, 0.82], [0.83, 0.79]], bow: 0.02, stop: 17, city: { x: 0.91, y: 0.70, w: 0.12 }, over: 0.93 },
} as const satisfies Readonly<Record<string, { readonly trail: readonly [At, At, At, At]; readonly road: readonly [At, At]; readonly her: Stand; readonly [more: string]: unknown }>>;
const layOf = (box: DesignBox) => LAY[isPhone(box) ? 'phone' : 'desk'];
const along = ([a, b, c, d]: readonly [At, At, At, At], t: number): At => { const u = 1 - t, of = (i: 0 | 1): number => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]; return [of(0), of(1)]; };

/** Where each container comes to be, the first to go the farthest: a loose string of them, none over another, nor over what is written under them. */
function berths(many: number, box: DesignBox): readonly Berth[] {
  const { trail, wide, long, low } = layOf(box), { w, h } = box.size;
  const all = inTurn(many).map((i, nth) => { const t = many === 1 ? 0.45 : 1 - (0.92 * nth) / (many - 1), [x, y] = along(trail, t), side = (nth % 2 === 0 ? 1 : -1) * hash(`side ${i}`) * wide * w * Math.min(1, many / 5); return { x: x * w + side * 0.5, y: y * h + side, long: long * (0.74 + 0.48 * hash(`near ${i}`)) }; });
  for (let turn = 0; turn < 60; turn++) {
    for (const a of all) for (const b of all) { const dx = (b.x - a.x) || 0.1, dy = b.y - a.y, far = Math.hypot(dx, dy), least = 0.62 * (a.long + b.long); if (a === b || far >= least) continue; const by = (least - far) / far / 5; a.x -= dx * by; a.y -= dy * by; b.x += dx * by; b.y += dy * by; }
    for (const a of all) { a.x = Math.max(a.long * 0.6, a.x); a.y = Math.min(h * low, Math.max(h * 0.235, a.y)); }
  }
  return all.map(({ x, y, long: l }) => ({ x: x * box.scale + box.offset.x, y: y * box.scale + box.offset.y, long: l * box.scale }));
}

type Made = Observation['road'][number];
function Passed({ stop, x, y, size, wait }: { readonly stop: Made; readonly x: number; readonly y: number; readonly size: number; readonly wait: number }) {
  const { kind, group, act } = stop, tip = useTip({ title: stopName(kind, act), line: group === null ? stopLine(kind, act) : groupName(group) });
  return <span {...tip} className="lk-passed" style={{ left: x - size / 2, top: y - size / 2, '--wait': wait } as CSSProperties}><Node kind={kind} size={size} whose={(kind === 'boss' || kind === 'hard') && group !== null ? met(group) : undefined} /></span>;
}
/** The way she came, as a way on the chart is, every stop of it; what was left of it to the city; and from its end up to her what says on the chart where she lies. */
function Road({ obs, box }: { readonly obs: Observation; readonly box: DesignBox }) {
  const { road: [[ax, ay], [bx, by]], bow, stop: size } = layOf(box), { w, h } = box.size, phone = isPhone(box);
  const at = (t: number): At => [(ax + (bx - ax) * t) * w, (ay + (by - ay) * t - 4 * bow * t * (1 - t)) * h], line = (from: number, to: number): string => Array.from({ length: 41 }, (_, i) => at(from + ((to - from) * i) / 40)).map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const stops = passed(obs.road, obs.acts, false), end = stops.at(-1)?.at ?? 0.02, [x, y] = at(end), close = (at(end)[0] - at(0)[0]) / Math.max(1, stops.length);
  return (
    <div className="lk-road">
      <svg width={w} height={h} aria-hidden="true"><path d={line(end, 1)} className="ahead" />{['case', 'body', 'light'].map((name) => <path key={name} d={line(0, end)} pathLength={1} className={name} />)}<circle cx={x} cy={y} r={phone ? 3.4 : 5.5} /></svg>
      {stops.map(({ stop, at: t }, i) => { const [px, py] = at(t); return <Passed key={i} stop={stop} x={px} y={py - size * 0.5} size={Math.min(size, (close * 0.94 * 64) / reach(stop.kind, 64)[0])} wait={t / Math.max(0.01, end)} />; })}
      <p style={{ left: Math.max(at(0)[0], x - (phone ? 40 : 60)), top: y + (phone ? 4 : 9) }}><b>{obs.day}</b> {END.days(obs.day, (CHART.act[obs.act - 1] ?? '').replace(/^The /, 'the '))}</p>
    </div>
  );
}

/** Where her arms float, none like another: over her as many as she has but two, and two that trail below her (asked for so, 2026-12-23). */
type Slot = Omit<Float, 'src' | 'hand'>;
const slot = (grows: number, x: number, y: number, way: number, other = false): Slot => ({ grows, at: { x, y }, way, under: y > 0, other });
const OVER: Readonly<Record<number, readonly Slot[]>> = {
  3: [slot(0.0, -0.13, -0.262, -0.92), slot(0.17, 0.385, -0.205, 1.72, true), slot(-0.2, -0.425, -0.195, -1.5)],
  4: [slot(-0.07, -0.225, -0.258, -0.98), slot(0.23, 0.43, -0.185, 1.78, true), slot(0.08, 0.155, -0.268, 0.62, true), slot(-0.22, -0.45, -0.17, -1.62)],
  5: [slot(-0.12, -0.275, -0.25, -1.02), slot(0.13, 0.245, -0.25, 1.0, true), slot(0.02, 0.0, -0.275, -0.26), slot(0.25, 0.44, -0.155, 1.86, true), slot(-0.24, -0.47, -0.145, -1.7)],
};
const TRAIL: readonly Slot[] = [slot(0.1, -0.06, 0.24, -2.35, true), slot(0.33, 0.14, 0.23, -2.2)];
/** What she has grown and taken on the way, the last of it first: neither what she set out with, nor what no hand is painted with yet. */
const grown = (obs: Observation): readonly Pile[] => {
  const had = new Map<string, Pile>();
  for (const { card, n, uids } of piles(obs.deck.filter((c) => (c.level > 0 || CARDS[c.id]?.rarity !== 'starter') && (faceOf(c).family !== 'taken' || partIn(c.id) !== null)))) { const old = had.get(card.id); had.set(card.id, { card, n: n + (old?.n ?? 0), uids: [...(old?.uids ?? []), ...uids] }); }
  return [...had.values()].toReversed();
};
/** Her arms, and in the first of them, as many as there is something for, what she has. */
function floating(obs: Observation, over: number): readonly { readonly float: Float; readonly pile: Pile | null }[] {
  const had = grown(obs), above = OVER[Math.min(5, Math.max(3, obs.arms.length - 2))]!; return [...above, ...TRAIL].map((s, i) => { const it = { ...s, at: { x: s.at.x, y: s.at.y * over } }; const pile = i < 6 ? (had[i] ?? null) : null; return { float: { ...it, ...((pile === null ? null : partIn(pile.card.id)) ?? EMPTY) }, pile }; });
}
/** The name of what a hand has, always over it and by its middle (asked for so, 2026-12-23); and there what it does. */
function Held({ float, pile, stand, props }: { readonly float: Float; readonly pile: Pile; readonly stand: Stand; readonly props: Props }) {
  const { card, n } = pile, { at, hand, src, other } = float, tilt = calm() ? 0 : (TILT * Math.PI) / 180, [c, z] = [Math.cos(tilt), Math.sin(tilt)], im = imageOf(src); if (im === null) return null;
  const pose = { hand, at: { x: stand.x + (SITS.x + at.x * c - at.y * z) * stand.w, y: stand.y + (SITS.y + at.x * z + at.y * c) * stand.w }, turn: tilt + float.way, size: (HAND * stand.w) / 620, other };
  const seen = edgeOf(im, hand.pinch.y + 95).map((dot) => onPage(pose, dot)), [xs, ys] = [seen.map((q) => q.x), seen.map((q) => q.y)], left = Math.min(...xs), top = Math.min(...ys), name = `${faceOf(card).name}${n > 1 ? ` ×${n}` : ''}`;
  // It stands close over what is under it, and not over the tip of a blade beside it.
  const phone = isPhone(props.box), mid = xs.reduce((a, b) => a + b, 0) / xs.length, half = name.length * (phone ? 3.2 : 4.5) + 4, over = Math.min(...seen.filter((q) => Math.abs(q.x - mid) < half).map((q) => q.y));
  return <span className="lk-held" style={{ left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top }}><Tile card={card} send={props.send}><i /></Tile><b style={{ left: mid - left, top: over - top - (phone ? 2 : 5) }}>{name}</b></span>;
}
/** The outline of the hand and its thing, down to this row of the picture. */
const edges = new Map<string, readonly { readonly x: number; readonly y: number }[]>();
function edgeOf(im: HTMLImageElement, foot: number): readonly { readonly x: number; readonly y: number }[] {
  const old = edges.get(im.src); if (old !== undefined) return old;
  const { naturalWidth: w } = im, h = Math.min(im.naturalHeight, Math.round(foot)), g = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d')!; g.drawImage(im, 0, 0);
  const seen = g.getImageData(0, 0, w, h).data, all: { readonly x: number; readonly y: number }[] = [];
  const is = (x: number, y: number): boolean => seen[(y * w + x) * 4 + 3]! > 120, line = (long: number, on: (i: number) => boolean): readonly number[] => { const its = Array.from({ length: long }, (_, i) => i).filter(on); return its.length === 0 ? [] : [its[0]!, its.at(-1)!]; };
  for (let y = 0; y < h; y += 8) for (const x of line(w, (i) => is(i, y))) all.push({ x, y });
  for (let x = 0; x < w; x += 8) for (const y of line(h, (i) => is(x, i))) all.push({ x, y });
  edges.set(im.src, all); return all;
}
/** Whoever is aboard, and their head: they look out between her ribs, where she draws them herself (asked for so, 2026-12-23). */
function faceIn(id: string): { readonly id: string; readonly src: string; readonly head: Aboard['head'] } | null { const own = paintedFace(id), old = painted(`whole/${id}`), [x, y, wide] = HEADS[id] ?? [0.5, 0.2, 0.5]; return own !== null ? { id, ...own } : old === null ? null : { id, src: old, head: [x, y, wide] }; }
/** What is said of one of them; somebody who is alone has their name beside them. */
function Leans({ id, alone, stand, box: { scale, offset } }: { readonly id: string; readonly alone: boolean; readonly stand: Stand; readonly box: DesignBox }) {
  const el = useRef<HTMLSpanElement>(null), tip = useTip({ title: nameOf(id), line: lineOf(id) }), k = stand.w / FLANK.w;
  useEffect(() => { let frame = 0; const draw = (): void => { frame = requestAnimationFrame(draw); const p = placeOf(personPart(id)); if (p !== null && el.current !== null) el.current.style.transform = `translate(${((p.x - offset.x) / scale).toFixed(1)}px, ${((p.y - offset.y) / scale).toFixed(1)}px)`; }; draw(); return () => cancelAnimationFrame(frame); }, [id, scale, offset]);
  return <span ref={el} className="lk-leans"><i {...tip} style={{ width: 84 * k, height: 176 * k }} />{alone && <b style={{ left: 146 * k }}>{nameOf(id)}</b>}</span>;
}

/** The page of a run that is lost; one that is won has the page it had. */
export function LastPage(props: Props) {
  const { page } = props.model.obs ?? { page: null }; return page !== null && 'at' in page && page.at === 'end' && !page.won ? <Lost {...props} obs={props.model.obs!} /> : <EndPage {...props} />;
}
function Lost(props: Props & { readonly obs: Observation }) {
  const { box, model, send, obs } = props, { w, h } = box.size, phone = isPhone(box), lay = layOf(box), many = obs.containers, faces = useMemo(() => obs.people.flatMap(({ id }) => faceIn(id) ?? []), [obs]);
  const stand = useMemo((): Stand => ({ x: lay.her.x * w, y: lay.her.y * h, w: lay.her.w * w }), [lay, w, h]), arms = useMemo(() => floating(obs, lay.over), [obs, lay]), [out, setOut] = useState(0), told = useRef<ReturnType<typeof adrift> | null>(null);
  useEffect(() => keepLook(box, stand), [box, stand]);
  const there = useThere([...arms.map((a) => a.float.src), ...faces.map((f) => f.src)]), seen = faces.filter((f) => there([f.src])), looks = seen.map((f) => f.id).join();
  useEffect(() => { bear({ aboard: seen.flatMap(({ id, src, head }) => { const picture = imageOf(src); return picture === null ? [] : [{ id, picture, head, lit: false }]; }) }); }, [looks]);
  useEffect(() => () => { bear({ aboard: [] }); }, []);
  useEffect(() => {
    const { hold, front } = under(), layer = (className: string): HTMLElement => Object.assign(document.createElement('div'), { className }), behind = layer('lk-limbs'), before = layer('lk-adrift'); hold.append(behind); front.append(before);
    const it = (told.current = adrift(behind, before, whale.arms, { calm: calm(), pace: pace(), out: setOut })); return () => { it.dispose(); behind.remove(); before.remove(); told.current = null; };
  }, []);
  useEffect(() => told.current?.tell({ boxes: many, racks: obs.racks.all, arms: arms.map((a) => a.float), ends: berths(many, box) }), [many, obs.racks.all, arms, box]);
  const hidden = useMemo(() => inTurn(many).slice(0, out).map(boxPart), [many, out]);
  const how = [obs.tally.lostTo === null ? '' : END.lostLine(groupSaid(obs.tally.lostTo), model.local.played?.step.near ?? null), bledOf(model.local.played?.step.events ?? [])].filter((line) => line !== ''), { city } = lay, wide = city.w * w;
  return (
    <Page {...props} at="end" dead place="end" last stand={stand} preview={false} hidden={hidden} foot={<><button type="button" className="hf-plain lk-quiet" data-control="to-title" onClick={() => send({ kind: 'title' })}>{END.title}</button><button type="button" className="hf-go" data-control="again" data-move-on="again" onClick={() => send({ kind: 'newRun', difficulty: obs.difficulty, variant: null, again: true })}>{END.fresh(obs.difficulty === 'hard')}<Mark name="go" size={18} /></button></>}>
      <div className="lk-end">
        <h1>{END.lost}{how.map((line) => <small key={line}>{line}</small>)}</h1>
        <div className="lk-far" style={{ left: city.x * w - wide / 2, top: city.y * h - (wide * CITY) / 2, width: wide }}>
          <span style={{ height: wide * CITY }}><Quarters s={wide / 1000} shown={box.scale} far of={obs.lightsMax} quarter={(q) => ({ 'data-lit': q < obs.lights })} /></span>
          <p><b>{obs.lights}</b> {END.lights(obs.lights).replace(/^\d+ /, '')}</p>
        </div>
        {many > 0 && <p className="lk-cargo" style={{ left: lay.road[0][0] * w, top: lay.cargo * h }}><b>{many}</b> {END.carried(many).replace(/^\d+ /, '')}</p>}
        <Road obs={obs} box={box} />
        {arms.map(({ float, pile }) => pile !== null && there([float.src]) && <Held key={pile.card.uid} float={float} pile={pile} stand={stand} props={props} />)}
        {seen.map(({ id }) => <Leans key={id} id={id} alone={seen.length === 1} stand={stand} box={box} />)}
      </div>
    </Page>
  );
}
