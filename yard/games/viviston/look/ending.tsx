// The last page in the new look. Lost: it is the fight's own black, and she goes on in it as she drifted off, still, her arms loose, what she carried drifting out of her; far off hangs the city she did not reach (asked for so, 2026-12-23).
// What there is to know stands at what it is about: the days at the end of the way she came, the containers where they drift, the lights under the city. Nothing waits for anything on it.
import type { CSSProperties } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { useTip } from '../../../packages/shell/src/ui/Tip.tsx';
import { CARDS } from '../content/cards.ts';
import type { Observation } from '../rules/observe.ts';
import { PartStamp } from '../client/card.tsx';
import { CITY, Quarters } from '../client/city.tsx';
import { EndPage } from '../client/ending.tsx';
import { groupName, nameOf } from '../client/engine.ts';
import { type Pile, faceOf, lineOf, piles } from '../client/face.ts';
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
import { type Berth, adrift, inTurn } from './adrift.ts';
import { hash } from './art.ts';
import { EMPTY } from './holds.ts';
import { whale } from './index.ts';
import { partIn } from './parts.ts';
import { paintedFace } from './people.ts';

type At = readonly [x: number, y: number];
/** Where all of it lies, in shares of the page. `trail`: the way the containers drift, from her ribs on; `road`: where the way she came begins and ends, and how high its middle is over that. */
const LAY = {
  desk: { her: { x: 0.545, y: 0.285, w: 0.60 }, trail: [[0.50, 0.565], [0.30, 0.60], [0.13, 0.50], [0.09, 0.315]], wide: 0.05, long: 96, road: [[0.034, 0.718], [0.84, 0.70]], bow: 0.07, city: { x: 0.915, y: 0.615, w: 0.135 }, stop: 40, hand: 100 },
  phone: { her: { x: 0.56, y: 0.27, w: 0.56 }, trail: [[0.48, 0.55], [0.32, 0.58], [0.2, 0.52], [0.17, 0.42]], wide: 0.05, long: 44, road: [[0.03, 0.70], [0.82, 0.68]], bow: 0.05, city: { x: 0.91, y: 0.585, w: 0.13 }, stop: 19, hand: 50 },
} as const satisfies Readonly<Record<string, { readonly trail: readonly [At, At, At, At]; readonly road: readonly [At, At]; readonly her: Stand; readonly [more: string]: unknown }>>;
const layOf = (box: DesignBox) => LAY[isPhone(box) ? 'phone' : 'desk'];
const along = ([a, b, c, d]: readonly [At, At, At, At], t: number): At => { const u = 1 - t, of = (i: 0 | 1): number => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]; return [of(0), of(1)]; };

/** Where each container comes to be, the first to go the farthest: a loose string of them, none over another, nor over what is written under them. */
function berths(many: number, box: DesignBox): readonly Berth[] {
  const { trail, wide, long } = layOf(box), { w, h } = box.size;
  const all = inTurn(many).map((i, nth) => { const t = many === 1 ? 0.45 : 1 - (0.92 * nth) / (many - 1), [x, y] = along(trail, t), side = (nth % 2 === 0 ? 1 : -1) * hash(`side ${i}`) * wide * w * Math.min(1, many / 5); return { x: x * w + side * 0.5, y: y * h + side, long: long * (0.74 + 0.48 * hash(`near ${i}`)) }; });
  for (let turn = 0; turn < 60; turn++) {
    for (const a of all) for (const b of all) { const dx = (b.x - a.x) || 0.1, dy = b.y - a.y, far = Math.hypot(dx, dy), least = 0.62 * (a.long + b.long); if (a === b || far >= least) continue; const by = (least - far) / far / 5; a.x -= dx * by; a.y -= dy * by; b.x += dx * by; b.y += dy * by; }
    for (const a of all) { a.x = Math.max(a.long * 0.6, a.x); a.y = Math.min(h * (a.x < w * 0.24 ? 0.53 : 0.60), Math.max(h * 0.235, a.y)); }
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
      <svg width={w} height={h} aria-hidden="true"><path d={line(end, 1)} className="ahead" />{['case', 'body', 'light'].map((name) => <path key={name} d={line(0, end)} pathLength={1} className={name} />)}<circle cx={x} cy={y} r={phone ? 4 : 7} /></svg>
      {stops.map(({ stop, at: t }, i) => { const [px, py] = at(t); return <Passed key={i} stop={stop} x={px} y={py - size * 0.5} size={Math.min(size, (close * 0.94 * 64) / reach(stop.kind, 64)[0])} wait={t / Math.max(0.01, end)} />; })}
      <p style={{ left: Math.max(at(0)[0], x - (phone ? 40 : 60)), top: y + (phone ? 6 : 13) }}><b>{obs.day}</b> {END.days(obs.day, (CHART.act[obs.act - 1] ?? '').replace(/^The /, 'the '))}</p>
    </div>
  );
}

/** What she has grown and taken on the way: neither what she set out with, nor what is no hand. */
const grown = (obs: Observation): readonly Pile[] => piles(obs.deck.filter((c) => c.level > 0 || CARDS[c.id]?.rarity !== 'starter'));
function HandOf({ pile: { card, n }, high, i, props }: { readonly pile: Pile; readonly high: number; readonly i: number; readonly props: Props }) {
  const own = partIn(card.id), wide = high * 1.02;
  return (
    <Tile card={card} send={props.send}><span className="lk-had" style={{ '--i': i, width: wide } as CSSProperties}>
      {own === null && faceOf(card).family !== 'taken' ? <img src={EMPTY.src} alt="" draggable={false} style={{ height: high }} /> : own === null ? <span className="lk-old" style={{ height: high }}><PartStamp card={card} w={wide * 0.86} h={wide * 0.74} size={0} /></span> : <img src={own.src} alt="" draggable={false} style={{ height: high }} />}
      <b>{faceOf(card).name}{n > 1 && ` ×${n}`}</b>
    </span></Tile>
  );
}
function Somebody({ id, high, i }: { readonly id: string; readonly high: number; readonly i: number }) {
  const own = paintedFace(id), tip = useTip({ title: nameOf(id), line: lineOf(id) });
  return <span {...tip} className="lk-aboard" style={{ '--i': i } as CSSProperties}>{own === null ? <Face id={id} size={high * 0.66} /> : <img src={own.src} alt="" draggable={false} style={{ height: high }} />}</span>;
}

/** The page of a run that is lost; one that is won has the page it had. */
export function LastPage(props: Props) {
  const { page } = props.model.obs ?? { page: null }; return page !== null && 'at' in page && page.at === 'end' && !page.won ? <Lost {...props} obs={props.model.obs!} /> : <EndPage {...props} />;
}
function Lost(props: Props & { readonly obs: Observation }) {
  const { box, model, send, obs } = props, { w, h } = box.size, phone = isPhone(box), lay = layOf(box), many = obs.containers;
  const stand = useMemo((): Stand => ({ x: lay.her.x * w, y: lay.her.y * h, w: lay.her.w * w }), [lay, w, h]), [out, setOut] = useState(0), told = useRef<ReturnType<typeof adrift> | null>(null);
  useEffect(() => keepLook(box, stand), [box, stand]);
  useEffect(() => {
    const host = Object.assign(document.createElement('div'), { className: 'lk-adrift' }); under().front.append(host); const it = (told.current = adrift(host, whale.arms, { calm: calm(), pace: pace(), out: setOut })); return () => { it.dispose(); host.remove(); told.current = null; };
  }, []);
  useEffect(() => told.current?.tell({ boxes: many, racks: obs.racks.all, arms: obs.arms.length, ends: berths(many, box) }), [many, obs.racks.all, obs.arms.length, box]);
  const hidden = useMemo(() => inTurn(many).slice(0, out).map(boxPart), [many, out]), had = useMemo(() => grown(obs), [obs]);
  const how = [obs.tally.lostTo === null ? '' : END.lostLine(groupName(obs.tally.lostTo), model.local.played?.step.near ?? null), bledOf(model.local.played?.step.events ?? [])].filter((line) => line !== ''), { city } = lay, wide = city.w * w, high = Math.min(lay.hand, (0.62 * w) / Math.max(1, had.length) / 1.02);
  return (
    <Page {...props} at="end" dead place="end" last stand={stand} preview={false} hidden={hidden} foot={<><button type="button" className="hf-plain lk-quiet" data-control="to-title" onClick={() => send({ kind: 'title' })}>{END.title}</button><button type="button" className="hf-go" data-control="again" data-move-on="again" onClick={() => send({ kind: 'newRun', difficulty: obs.difficulty, variant: null, again: true })}>{END.fresh(obs.difficulty === 'hard')}<Mark name="go" size={18} /></button></>}>
      <div className="lk-end">
        <h1>{END.lost}{how.map((line) => <small key={line}>{line}</small>)}</h1>
        <div className="lk-far" style={{ left: city.x * w - wide / 2, top: city.y * h - (wide * CITY) / 2, width: wide }}>
          <span style={{ height: wide * CITY }}><Quarters s={wide / 1000} shown={box.scale} far of={obs.lightsMax} quarter={(q) => ({ 'data-lit': q < obs.lights })} /></span>
          <p><b>{obs.lights}</b> {END.lights(obs.lights).replace(/^\d+ /, '')}</p>
        </div>
        {many > 0 && <p className="lk-cargo" style={{ left: lay.road[0][0] * w, top: (phone ? 0.56 : 0.585) * h }}><b>{many}</b> {END.carried(many).replace(/^\d+ /, '')}</p>}
        <Road obs={obs} box={box} />
        <div className="lk-hers">{had.map((pile, i) => <HandOf key={pile.card.uid} pile={pile} high={high} i={i} props={props} />)}</div>
        <div className="lk-crowd"><span>{obs.people.map((p, i) => <Somebody key={p.id} id={p.id} high={lay.hand} i={i} />)}</span><em>{obs.people.length === 0 ? `${END.aboard}: ${END.nobody.toLowerCase()}` : END.aboard}</em></div>
      </div>
    </Page>
  );
}
