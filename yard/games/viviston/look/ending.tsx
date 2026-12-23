// The last page in the new look. Lost: it is the fight's own black, and she goes on in it as she drifted off, still, her arms loose, what she carried drifting out of her; far off hangs the city she did not reach (asked for so, 2026-12-23).
// What there is to know stands at what it is about: the days at the end of the way she came, the containers where they drift, the lights under the city. Nothing waits for anything on it.
import type { CSSProperties } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { useTip } from '../../../packages/shell/src/ui/Tip.tsx';
import { CARDS } from '../content/cards.ts';
import type { Observation } from '../rules/observe.ts';
import { CITY, Quarters } from '../client/city.tsx';
import { EndPage } from '../client/ending.tsx';
import { groupName, nameOf } from '../client/engine.ts';
import { type Pile, faceOf, lineOf, piles } from '../client/face.ts';
import { TILT } from '../ship/dead.ts';
import { boxPart } from '../client/her.ts';
import type { Stand } from '../client/her-layer.tsx';
import { calm, under } from '../client/her-layer.tsx';
import { keepLook } from '../client/last.ts';
import { Face, Mark } from '../client/marks.tsx';
import { pace } from '../client/move/pace.ts';
import { reach } from '../client/berths.ts';
import { Node } from '../client/node.tsx';
import type { Props } from '../client/parts.tsx';
import { Page, Tile, isPhone } from '../client/parts.tsx';
import { passed } from '../client/road.ts';
import { bledOf } from '../client/say.ts';
import { met } from '../client/sound/heard.ts';
import { stopLine, stopName } from '../client/stop.ts';
import { CHART, END } from '../client/words.ts';
import { type Berth, type Float, HAND, adrift, inTurn } from './adrift.ts';
import { hash } from './art.ts';
import { SITS } from './flank.ts';
import { EMPTY } from './holds.ts';
import { whale } from './index.ts';
import { partIn } from './parts.ts';
import { paintedFace } from './people.ts';

type At = readonly [x: number, y: number];
/** Where all of it lies, in shares of the page. `trail`: the way the containers drift, from her ribs on; `road`: where the way she came begins and ends, and how high its middle is over that. */
const LAY = {
  desk: { her: { x: 0.545, y: 0.30, w: 0.60 }, trail: [[0.43, 0.60], [0.28, 0.66], [0.13, 0.56], [0.085, 0.33]], wide: 0.05, long: 96, low: 0.685, cargo: 0.725, road: [[0.034, 0.862], [0.85, 0.815]], bow: 0.03, stop: 31, city: { x: 0.927, y: 0.745, w: 0.115 }, crowd: { x: 0.79, y: 0.79, high: 176, wide: 0.16 } },
  phone: { her: { x: 0.56, y: 0.27, w: 0.56 }, trail: [[0.42, 0.58], [0.3, 0.62], [0.2, 0.55], [0.17, 0.42]], wide: 0.05, long: 44, low: 0.64, cargo: 0.665, road: [[0.03, 0.82], [0.83, 0.79]], bow: 0.02, stop: 17, city: { x: 0.92, y: 0.70, w: 0.11 }, crowd: { x: 0.78, y: 0.76, high: 84, wide: 0.16 } },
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

/** Where her arms float, none like another: over her as many as she has but two, and two that trail below her (asked for so, 2026-12-23). `tag`: from the thing to its name, in heights of the hand. */
type Slot = Omit<Float, 'src' | 'hand'> & { readonly tag: At };
const slot = (grows: number, x: number, y: number, way: number, tag: At, other = false): Slot => ({ grows, at: { x, y }, way, under: y > 0, other, tag });
const OVER: Readonly<Record<number, readonly Slot[]>> = {
  3: [slot(0.0, -0.13, -0.262, -0.92, [-0.36, 0.02]), slot(0.17, 0.385, -0.205, 1.72, [0.06, -0.27], true), slot(-0.2, -0.425, -0.195, -1.5, [0, 0.33])],
  4: [slot(-0.07, -0.225, -0.258, -0.98, [-0.36, 0.02]), slot(0.23, 0.43, -0.185, 1.78, [0.06, -0.27], true), slot(0.08, 0.155, -0.268, 0.62, [0.36, 0.02], true), slot(-0.22, -0.45, -0.17, -1.62, [-0.06, -0.38])],
  5: [slot(-0.12, -0.275, -0.25, -1.02, [-0.36, 0.02]), slot(0.13, 0.245, -0.25, 1.0, [0.36, -0.04], true), slot(0.02, 0.0, -0.275, -0.26, [0.36, -0.06]), slot(0.25, 0.44, -0.155, 1.86, [0.06, -0.27], true), slot(-0.24, -0.47, -0.145, -1.7, [-0.06, -0.38])],
};
const TRAIL: readonly Slot[] = [slot(0.1, -0.06, 0.24, -2.35, [-0.42, 0.06], true), slot(0.31, 0.135, 0.232, -2.62, [-0.04, 0.42])];
/** What she has grown and taken on the way, the last of it first: neither what she set out with, nor what no hand is painted with yet. */
const grown = (obs: Observation): readonly Pile[] => {
  const had = new Map<string, Pile>();
  for (const { card, n, uids } of piles(obs.deck.filter((c) => (c.level > 0 || CARDS[c.id]?.rarity !== 'starter') && (faceOf(c).family !== 'taken' || partIn(c.id) !== null)))) { const old = had.get(card.id); had.set(card.id, { card, n: n + (old?.n ?? 0), uids: [...(old?.uids ?? []), ...uids] }); }
  return [...had.values()].toReversed();
};
/** Her arms, and in the first of them, as many as there is something for, what she has. */
function floating(obs: Observation): readonly { readonly slot: Slot; readonly float: Float; readonly pile: Pile | null }[] {
  const had = grown(obs), over = OVER[Math.min(5, Math.max(3, obs.arms.length - 2))]!; return [...over, ...TRAIL].map((it, i) => { const pile = i < 6 ? (had[i] ?? null) : null; return { slot: it, float: { ...it, ...((pile === null ? null : partIn(pile.card.id)) ?? EMPTY) }, pile }; });
}
/** The name of what a hand has, beside it; and over the hand what it does. */
function Held({ slot: { at, tag }, pile, stand, props }: { readonly slot: Slot; readonly pile: Pile; readonly stand: Stand; readonly props: Props }) {
  const { card, n } = pile, tilt = (TILT * Math.PI) / 180, high = HAND * stand.w, x = stand.x + (SITS.x + at.x * Math.cos(tilt) - at.y * Math.sin(tilt)) * stand.w, y = stand.y + (SITS.y + at.x * Math.sin(tilt) + at.y * Math.cos(tilt)) * stand.w;
  return <span className="lk-held" style={{ left: x, top: y, width: high * 0.8, height: high * 0.8 }}><Tile card={card} send={props.send}><i /></Tile><b style={{ left: `calc(50% + ${tag[0] * high}px)`, top: `calc(50% + ${tag[1] * high}px)` }} data-beside={tag[0] > 0.3 ? 'right' : tag[0] < -0.3 ? 'left' : undefined}>{faceOf(card).name}{n > 1 && ` ×${n}`}</b></span>;
}
function Somebody({ id, high, over, i }: { readonly id: string; readonly high: number; readonly over: number; readonly i: number }) {
  const own = paintedFace(id), tip = useTip({ title: nameOf(id), line: lineOf(id) });
  return <span {...tip} className="lk-aboard" style={{ '--i': i, margin: `0 ${-over / 2}px` } as CSSProperties}>{own === null ? <Face id={id} size={high * 0.66} /> : <img src={own.src} alt="" draggable={false} style={{ height: high }} />}</span>;
}
/** Who was aboard, close together under her chin, by name (asked for so, 2026-12-23). Many stand in two rows. */
function Crowd({ obs: { people }, box }: { readonly obs: Observation; readonly box: DesignBox }) {
  const { x, y, high, wide } = layOf(box).crowd, { w, h } = box.size, n = people.length, back = n > 5 ? Math.floor(n / 2) : 0, most = Math.max(1, n - back), tall = high * (n < 2 ? 1 : n < 4 ? 0.88 : n < 6 ? 0.74 : 0.5), own = tall * 0.72, over = most === 1 ? 0 : Math.max(own * 0.16, (own * most - wide * w) / (most - 1));
  return (
    <div className="lk-crowd" style={{ left: x * w, bottom: (1 - y) * h, width: wide * w }} data-many={n > 5 || undefined}>
      {[people.slice(0, back), people.slice(back)].map((row, r) => row.length > 0 && <span key={r} style={r === 0 ? { marginBottom: -tall * 0.5 } : {}}>{row.map((p, i) => <Somebody key={p.id} id={p.id} high={tall} over={over} i={r * back + i} />)}</span>)}
      <p>{n === 0 ? `${END.aboard}: ${END.nobody.toLowerCase()}` : <>{people.map((p) => nameOf(p.id)).join(', ')}<em>{END.aboard}</em></>}</p>
    </div>
  );
}

/** The page of a run that is lost; one that is won has the page it had. */
export function LastPage(props: Props) {
  const { page } = props.model.obs ?? { page: null }; return page !== null && 'at' in page && page.at === 'end' && !page.won ? <Lost {...props} obs={props.model.obs!} /> : <EndPage {...props} />;
}
function Lost(props: Props & { readonly obs: Observation }) {
  const { box, model, send, obs } = props, { w, h } = box.size, phone = isPhone(box), lay = layOf(box), many = obs.containers;
  const stand = useMemo((): Stand => ({ x: lay.her.x * w, y: lay.her.y * h, w: lay.her.w * w }), [lay, w, h]), arms = useMemo(() => floating(obs), [obs]), [out, setOut] = useState(0), told = useRef<ReturnType<typeof adrift> | null>(null);
  useEffect(() => keepLook(box, stand), [box, stand]);
  useEffect(() => {
    const { hold, front } = under(), layer = (className: string): HTMLElement => Object.assign(document.createElement('div'), { className }), behind = layer('lk-limbs'), before = layer('lk-adrift'); hold.append(behind); front.append(before);
    const it = (told.current = adrift(behind, before, whale.arms, { calm: calm(), pace: pace(), out: setOut })); return () => { it.dispose(); behind.remove(); before.remove(); told.current = null; };
  }, []);
  useEffect(() => told.current?.tell({ boxes: many, racks: obs.racks.all, arms: arms.map((a) => a.float), ends: berths(many, box) }), [many, obs.racks.all, arms, box]);
  const hidden = useMemo(() => inTurn(many).slice(0, out).map(boxPart), [many, out]);
  const how = [obs.tally.lostTo === null ? '' : END.lostLine(groupName(obs.tally.lostTo), model.local.played?.step.near ?? null), bledOf(model.local.played?.step.events ?? [])].filter((line) => line !== ''), { city } = lay, wide = city.w * w;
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
        {arms.map(({ slot: at, pile }) => pile !== null && <Held key={pile.card.uid} slot={at} pile={pile} stand={stand} props={props} />)}
        <Crowd obs={obs} box={box} />
      </div>
    </Page>
  );
}
