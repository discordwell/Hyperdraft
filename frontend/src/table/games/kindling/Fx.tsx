/** What is seen for each thing that happens: a card burns at a mouth, light flies into its cups, a blow lands, the fallen go up in smoke. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Painting, usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { PACES, readPace } from '../../memory';
import type { Beat, Who } from '../../types';
import { BLOWS, PLAIN, type Motion, type Thrown } from './blows';
import { shadow, smoke, turned } from './figures';
import { COLOURS, LightSign, StateSign } from './signs';
import { Shape } from './sprites';
import { Slip } from './Slip';
import { SIDES, type Card, type KinBoard, type Light as Lit } from './types';

interface Point {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Item {
  key: string;
  ms: number;
  draw: ReactNode;
}

const px = (n: number) => `${n.toFixed(1)}px`;
/** Not random: the same blow looks the same for both who watch it. */
const jitter = (i: number, k: number) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s) - 0.5;
};
const RAINBOW = Object.values(COLOURS);

function moves(motion: Motion, dx: number, dy: number, h: number, d: number): Keyframe[] {
  const at = (x: number, y: number, rest = '') => ({ transform: `translate(${px(x)}, ${px(y)}) ${rest}` });
  switch (motion) {
    case 'charge': return [at(0, 0), { ...at(-dx * 0.1, 0, `rotate(${-5 * d}deg)`), offset: 0.24 }, { ...at(dx * 0.6, dy * 0.6, `rotate(${7 * d}deg)`), offset: 0.55 }, at(0, 0)];
    case 'pounce': return [at(0, 0), { ...at(-dx * 0.05, h * 0.05, 'scale(1.06, .9)'), offset: 0.18 }, { ...at(dx * 0.42, dy * 0.4 - h * 0.5, `rotate(${-10 * d}deg)`), offset: 0.38 }, { ...at(dx * 0.72, dy * 0.7, `rotate(${14 * d}deg)`), offset: 0.56 }, at(0, 0)];
    case 'rear': return [at(0, 0), { ...at(-dx * 0.08, -h * 0.05, `rotate(${-14 * d}deg) scale(1.09)`), offset: 0.36 }, { ...at(dx * 0.2, h * 0.01, `rotate(${11 * d}deg) scale(1.06)`), offset: 0.52 }, at(0, 0)];
    case 'swing': return [at(0, 0), { ...at(-dx * 0.04, 0, `rotate(${-15 * d}deg)`), offset: 0.32 }, { ...at(dx * 0.26, dy * 0.2, `rotate(${17 * d}deg)`), offset: 0.55 }, at(0, 0)];
    case 'spin': return [at(0, 0), { ...at(dx * 0.05, -h * 0.05, 'scaleX(.1)'), offset: 0.2 }, { ...at(dx * 0.08, -h * 0.08, 'scaleX(-1)'), offset: 0.34 }, { ...at(dx * 0.1, -h * 0.05, 'scaleX(.1)'), offset: 0.48 }, at(0, 0)];
    case 'dive': return [at(0, 0), { ...at(dx * 0.1, -h * 0.75, `rotate(${-12 * d}deg)`), offset: 0.34 }, { ...at(dx * 0.7, dy * 0.7 - h * 0.05, `rotate(${20 * d}deg)`), offset: 0.56 }, { ...at(dx * 0.3, -h * 0.35), offset: 0.76 }, at(0, 0)];
    case 'sneak': return [{ ...at(0, 0), opacity: 1 }, { ...at(dx * 0.2, 0), opacity: 0, offset: 0.24 }, { ...at(dx * 0.78, dy * 0.8), opacity: 0, offset: 0.3 }, { ...at(dx * 0.74, dy * 0.8), opacity: 1, offset: 0.42 }, { ...at(dx * 0.74, dy * 0.8), opacity: 1, offset: 0.62 }, { ...at(dx * 0.2, 0), opacity: 0, offset: 0.76 }, { ...at(0, 0), opacity: 1 }];
    case 'hop': return [at(0, 0), { ...at(0, h * 0.03, 'scale(1.1, .86)'), offset: 0.12 }, { ...at(dx * 0.13, -h * 0.34, `rotate(${-9 * d}deg)`), offset: 0.32 }, { ...at(dx * 0.22, 0, 'scale(1.12, .86)'), offset: 0.52 }, at(0, 0)];
    case 'shake': return [at(0, 0), ...[1, 2, 3, 4, 5, 6].map((i) => at(i % 2 ? h * 0.035 : -h * 0.035, 0, `rotate(${i % 2 ? 4 : -4}deg)`)), at(0, 0)];
    case 'stretch': return [at(0, 0), { ...at(-dx * 0.04, 0, 'scale(1.18, .8)'), offset: 0.26 }, { ...at(dx * 0.14, 0, `scale(.98, 1.24) rotate(${5 * d}deg)`), offset: 0.48 }, { ...at(dx * 0.1, 0, 'scale(1.04, 1.08)'), offset: 0.66 }, at(0, 0)];
    default: return [at(0, 0), { ...at(-dx * 0.07, 0, `rotate(${-13 * d}deg)`), offset: 0.28 }, { ...at(dx * 0.2, -h * 0.02, `rotate(${14 * d}deg) scale(1.05)`), offset: 0.46 }, at(0, 0)];
  }
}

/** From the start of an attack to where it lands, in ms: as long as the beat that tells of it, so that the wound is seen as the blow arrives. */
const landing = (beats: number) => Math.min(560, Math.max(240, PACES[readPace()] * (beats > 6 ? 0.22 : 0.42)));
const LARGE = 1.45; // what is thrown, against the size it is written with

/** One thing thrown: `n` paper shapes, each with its way, its turn and its moment. */
function Throw({ t, from, to, unit, d, lands }: { t: Thrown; from: Point; to: Point; unit: number; d: number; lands: number }) {
  const n = t.n ?? 1;
  const size = (t.size ?? 60) * unit * (t.act === 'at' || t.act === 'close' || t.act === 'sweep' || t.act === 'wash' ? 1.15 : t.act === 'beam' ? 1 : LARGE);
  const spread = (t.spread ?? 60) * unit;
  const arc = (t.arc ?? 30) * unit;
  if (t.act === 'beam') {
    return <>{Array.from({ length: n }, (_, i) => <Bolt key={i} from={from} to={{ ...to, x: to.x + jitter(i, 5) * to.w * 0.4, y: to.y + jitter(i, 6) * to.h * 0.5 }} w={size} i={i} delay={lands * 0.55 + i * 70} colour={t.colour ?? '#fff'} />)}</>;
  }
  return (
    <>
      {Array.from({ length: t.act === 'close' ? 2 : n }, (_, i) => {
        const a = jitter(i, 1) * spread;
        const b = jitter(i, 2) * spread * 0.8;
        const s = size * (n > 1 ? 1 + jitter(i, 3) * 0.5 : 1);
        const colour = t.colour || RAINBOW[i % RAINBOW.length];
        const turn = jitter(i, 4) * 200;
        let start = { x: from.x, y: from.y };
        let end = { x: to.x + a, y: to.y + b };
        // The first of many arrives with the blow, the last a little after it.
        let ms = Math.max(200, lands * 0.62);
        let delay = lands - ms + (i / Math.max(1, n)) * 170 - (n > 1 ? 60 : 0);
        let bend = arc * (0.7 + jitter(i, 7));
        let r0 = turn;
        let r1 = turn + 160 * d;
        if (t.sprite === 'thorn' || t.sprite === 'needle') {
          r0 = r1 = (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI;
          if (t.act === 'rise') r0 = r1 = -90 + jitter(i, 4) * 40;
        }
        if (t.sprite === 'puff' || t.sprite === 'note' || t.sprite === 'zz' || t.sprite === 'web') { r0 = 0; r1 = jitter(i, 4) * 40; }
        if (t.act === 'fall') { start = { x: end.x - d * spread * 0.12, y: to.y - to.h * 1.3 - Math.abs(b) }; ms = lands * 0.6; bend = 0; delay = lands * 0.3 + (i / n) * 260; if (t.sprite === 'drop' || t.sprite === 'sun') r0 = r1 = 0; }
        if (t.act === 'rise') { end = { x: to.x + a, y: to.y + to.h * 0.1 + b * 0.4 }; start = { x: to.x + a * 0.8, y: to.y + to.h * 0.75 }; bend = 0; delay = lands * 0.45 + (i / n) * 180; if (t.sprite === 'ember' || t.sprite === 'root') { r0 = 0; r1 = jitter(i, 4) * 24; } }
        if (t.act === 'back') { start = { x: to.x + a * 0.4, y: to.y + b * 0.4 }; end = { x: from.x, y: from.y }; delay = lands - 40 + i * 34; if (t.sprite === 'drop') r1 = r0 = 0; }
        if (t.act === 'burst') {
          const w = (i / n) * Math.PI * 2 + jitter(i, 4);
          const far = t.sprite === 'ring' ? 0 : to.h * 0.55 + 40 * unit;
          start = { x: to.x, y: to.y };
          end = { x: to.x + Math.cos(w) * far, y: to.y + Math.sin(w) * far };
          delay = lands - 20 + (t.sprite === 'ring' ? i * 90 : 0);
          bend = 0;
        }
        if (t.act === 'wash') { start = { x: from.x + (to.x - from.x) * 0.3, y: to.y + b * 0.5 + (t.sprite === 'wave' ? 30 * unit : 0) }; end = { x: to.x + (to.x - from.x) * 0.4, y: to.y + b * 0.5 }; ms = lands * 1.3; bend = 0; r0 = r1 = 0; delay = lands * 0.35 + i * 22; }
        if (t.act === 'at' || t.act === 'close' || t.act === 'sweep') { start = end = { x: to.x, y: to.y + (n > 1 ? jitter(i, 3) * 30 * unit : 0) }; delay = lands - 70 + (t.act === 'close' ? 0 : i * 110); ms = 330; }
        const style = {
          '--x0': px(start.x), '--y0': px(start.y), '--x1': px(end.x), '--y1': px(end.y), '--xm': px((start.x + end.x) / 2), '--ym': px((start.y + end.y) / 2 - bend),
          '--r0': `${r0.toFixed(0)}deg`, '--r1': `${r1.toFixed(0)}deg`, '--s': px(s), '--d': d, '--flip': (t.act === 'at' && i % 2 ? -1 : 1) * d,
          animationDelay: `${delay.toFixed(0)}ms`, animationDuration: `${ms}ms`,
        } as CSSProperties;
        return <span key={i} className="kin-thrown" data-act={t.act} data-half={t.act === 'close' ? i : undefined} style={style}><Shape of={t.sprite} colour={colour} /></span>;
      })}
    </>
  );
}

function Bolt({ from, to, w, i, delay, colour }: { from: Point; to: Point; w: number; i: number; delay: number; colour: string }) {
  const n = 7;
  const nx = -(to.y - from.y);
  const ny = to.x - from.x;
  const points = Array.from({ length: n + 1 }, (_, k) => {
    const s = k / n;
    const off = k === 0 || k === n ? 0 : jitter(k, i + 20) * 0.26;
    return `${(from.x + (to.x - from.x) * s + nx * off).toFixed(1)} ${(from.y + (to.y - from.y) * s + ny * off).toFixed(1)}`;
  });
  const d = `M${points.join('L')}`;
  return (
    <svg className="kin-bolt" style={{ animationDelay: `${delay.toFixed(0)}ms` }} aria-hidden>
      <path d={d} pathLength={1} stroke={colour} strokeWidth={w} /><path d={d} pathLength={1} stroke="#fffdf0" strokeWidth={w * 0.4} />
    </svg>
  );
}

export function Fx() {
  const play = usePlay<KinBoard>();
  const { table, el, board, landed } = play;
  const own = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const count = useRef(0);
  const stood = useRef(new Map<string, Point>()); // where everything was last seen: what is eaten or falls is gone by the time it is told
  const { beat, coming, beats } = table;

  useLayoutEffect(() => {
    const layer = own.current;
    if (!layer || !beat) return;
    const base = layer.getBoundingClientRect();
    const told = coming?.beats.length ?? beats.length;
    const unit = (parseFloat(getComputedStyle(layer).getPropertyValue('--u')) || 1) * (base.width < base.height ? 0.46 : 1); // on a phone all is smaller
    const rect = (key: string): Point | null => {
      const r = el(key)?.getBoundingClientRect();
      return r && r.width ? { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2, w: r.width, h: r.height } : null;
    };
    const thing = (id: string | null | undefined) => (id ? rect(`thing:${id}`) ?? stood.current.get(id) ?? null : null);
    const was = (id: string | undefined) => (id ? stood.current.get(id) ?? null : null);
    const add = (draw: ReactNode, ms: number) => {
      const key = `${++count.current}`;
      setItems((was) => [...was, { key, ms, draw }]);
      setTimeout(() => setItems((was) => was.filter((i) => i.key !== key)), ms);
    };
    show(beat, { rect, thing, was, add, unit, lands: landing(told), board, landed: landed.current && { id: landed.current.id, x: landed.current.rect.left - base.left + landed.current.rect.width / 2, y: landed.current.rect.top - base.top + landed.current.rect.height / 2 }, body: (id) => el(`thing:${id}`)?.querySelector<HTMLElement>('.kin-body') ?? null, all: (selector) => [...(layer.closest('.kin')?.querySelectorAll<HTMLElement>(selector) ?? [])] });
    // Each beat once; what the board is by then is read there and then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat, coming, beats.length]);
  useLayoutEffect(() => {
    const base = own.current?.getBoundingClientRect();
    if (!base) return;
    const keys = SIDES.flatMap((w) => [board[w].front, ...board[w].bench, ...board[w].ghosts].flatMap((id) => (id ? [[id, `thing:${id}`]] : [])));
    const forms = SIDES.flatMap((w) => [board[w].front, ...board[w].bench].flatMap((id) => (id ? board.cards[id]?.can_become ?? [] : [])).map(({ form }) => [`form_${form}`, `${w === 'you' ? 'place' : 'theirs'}:form_${form}`]));
    for (const [id, key] of [...keys, ...forms]) {
      const r = el(key)?.getBoundingClientRect();
      if (r?.width) stood.current.set(id, { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2, w: r.width, h: r.height });
    }
  }, [board, el]);

  useEffect(() => () => setItems([]), []);
  return <div ref={own} className="kin-fx" aria-hidden>{items.map((i) => <span key={i.key}>{i.draw}</span>)}</div>;
}

interface Stage {
  rect: (key: string) => Point | null;
  thing: (id: string | null | undefined) => Point | null;
  /** Where it stood before this. */
  was: (id: string | undefined) => Point | null;
  body: (id: string) => HTMLElement | null;
  /** Everything on the table of this kind. */
  all: (selector: string) => HTMLElement[];
  add: (draw: ReactNode, ms: number) => void;
  unit: number;
  /** When a blow lands, in ms. */
  lands: number;
  board: KinBoard;
  landed: { id: string; x: number; y: number } | null;
}

/** Something vast comes down on the table, or falls off it: whoever is small hops, the flames duck, and the picture on the wall swings. */
function thud(s: Stage, delay: number, id: string) {
  const hop = 15 * s.unit;
  s.all('.kin-being:not([data-front])').filter((e) => e.dataset.thing !== id).forEach((e, i) => {
    const lean = i % 2 ? 5 : -5;
    e.querySelector('.kin-paper')?.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `0 ${px(-hop)}`, rotate: `${lean}deg`, easing: 'ease-in' }, { translate: '0 0', rotate: '0deg' }, { translate: `0 ${px(-hop * 0.25)}` }, { translate: '0 0' }],
      { duration: 460, delay: delay + (i % 4) * 28, easing: 'ease-out' });
  });
  for (const e of s.all('.kin-flame')) e.animate([{ scale: '1' }, { scale: '1.25 .5' }, { scale: '.85 1.5' }, { scale: '1' }], { duration: 700, delay, easing: 'ease-out' });
  for (const e of s.all('.kin-frame')) e.animate([{ rotate: '0deg' }, { rotate: '4deg' }, { rotate: '-3deg' }, { rotate: '1.5deg' }, { rotate: '0deg' }], { duration: 1500, delay, easing: 'ease-in-out' });
}

function show(beat: Beat, s: Stage) {
  if (still()) return;
  const b = beat as Beat & { id?: string; to?: string; on?: string | null; n?: number; lights?: Lit[]; who?: Who; side?: Who; name?: string; form?: string; from?: string; by?: string };
  const { board, unit } = s;
  const cardOf = (id?: string): Card | undefined => (id ? board.cards[id] : undefined);
  switch (b.kind) {
    case 'blow': {
      const from = s.thing(b.id);
      if (!from || !b.id) return;
      const who: Who = board.you.front === b.id || board.you.bench.includes(b.id) ? 'you' : 'foe';
      const open = s.rect(`place:front_foe`) ?? null;
      const d = who === 'you' ? 1 : -1;
      const to = s.thing(b.on) ?? (who === 'you' ? open : null) ?? { x: from.x + d * from.w * 2, y: from.y, w: from.w, h: from.h };
      const [motion, ...thrown] = BLOWS[b.name ?? ''] ?? PLAIN;
      const { lands } = s;
      s.body(b.id)?.animate(moves(motion, to.x - from.x, to.y + to.h / 2 - (from.y + from.h / 2), Math.min(from.h, 360 * unit), d), { duration: lands / 0.54, easing: 'ease-in-out', composite: 'add' });
      const mouth = { ...from, x: from.x + d * from.w * 0.22, y: from.y - from.h * 0.12 };
      s.add(<>{thrown.map((t, i) => <Throw key={i} t={t} from={mouth} to={to} unit={unit * (to.h < 170 * unit ? 0.62 : 1)} d={d} lands={lands} />)}</>, lands + 900);
      return;
    }
    case 'hurt': {
      const at = s.thing(b.id);
      if (at) s.add(<span className="kin-pow" style={{ left: px(at.x), top: px(at.y), '--s': px(Math.min(at.h, 300 * unit) * 0.7) } as CSSProperties} />, 420);
      return;
    }
    case 'feed': {
      const to = s.thing(b.to);
      if (!to) return;
      const card = cardOf(b.id);
      const mine = board.you.front === b.to || board.you.bench.includes(b.to ?? '');
      const w = mine ? Math.min(96 * unit, Math.max(44 * unit, to.w * 0.42)) : 112 * unit; // theirs is seen here for the first time
      const x = to.x + (mine ? 1 : -1) * to.w * 0.1;
      const y = to.y - to.h * 0.1;
      const start = s.landed?.id === b.id ? s.landed : mine ? null : s.rect('kin:hand:foe');
      s.add(<>
        <span className="kin-burning" data-theirs={mine ? undefined : ''} style={{ left: px(x), top: px(y), '--w': px(w), '--dx': px(start ? start.x - x : 0), '--dy': px(start ? start.y - y : -60 * unit) } as CSSProperties}>
          <span className="kin-burning-sheet"><Slip id={b.id ?? ''} card={card} size="hand" /></span><i /><b />
        </span>
        {(b.lights ?? []).map((l, i) => <Light key={i} of={l} from={{ x, y }} to={{ x: to.x, y: to.y + to.h / 2 }} i={i} unit={unit} />)}
      </>, mine ? 1100 : 1400);
      return;
    }
    case 'eat': {
      const to = s.thing(b.to);
      const from = (s.landed?.id === b.id ? s.landed : null) ?? s.was(b.id) ?? (to && { x: to.x, y: to.y - to.h });
      if (!to || !from) return;
      const form = cardOf(b.id)?.form;
      s.add(<>
        {form && <img className="kin-soul" src={smoke(form)} alt="" style={{ '--x0': px(from.x), '--y0': px(from.y), '--x1': px(to.x), '--y1': px(to.y - to.h * 0.1), '--s': px(170 * unit) } as CSSProperties} />}
        {(b.lights ?? []).map((l, i) => <Light key={i} of={l} from={{ x: to.x, y: to.y - to.h * 0.1 }} to={{ x: to.x, y: to.y + to.h / 2 }} i={i} unit={unit} />)}
      </>, 1100);
      return;
    }
    case 'light': {
      const to = s.thing(b.id);
      if (to) s.add(<>{(b.lights ?? []).map((l, i) => <Light key={i} of={l} from={{ x: to.x, y: to.y - to.h * 0.9 }} to={{ x: to.x, y: to.y + to.h / 2 }} i={i} unit={unit} />)}</>, 1000);
      return;
    }
    case 'unlight': {
      const at = s.thing(b.id);
      if (at) s.add(<>{(b.lights ?? []).map((l, i) => <Light key={i} of={l} from={{ x: at.x, y: at.y + at.h / 2 }} to={{ x: at.x + jitter(i, 1) * at.w, y: at.y - at.h * 0.4 }} i={i} unit={unit} goes />)}</>, 1000);
      return;
    }
    case 'grow':
    case 'shrink': {
      const at = s.thing(b.id);
      if (!at || !b.id) return;
      s.body(b.id)?.animate(b.kind === 'grow'
        ? [{ filter: 'brightness(.16) saturate(1.6)', opacity: 0.2, transform: 'scale(.9)', transformOrigin: '50% 100%' }, { filter: 'brightness(.16) saturate(1.6)', opacity: 1, transform: 'scale(1.05)', transformOrigin: '50% 100%', offset: 0.42 }, { filter: 'brightness(1.7)', transform: 'scale(1.03)', transformOrigin: '50% 100%', offset: 0.62 }, { filter: 'none', transform: 'none', transformOrigin: '50% 100%' }]
        : [{ filter: 'brightness(1.8)', transform: 'scale(1.2)', transformOrigin: '50% 100%' }, { filter: 'none', transform: 'none', transformOrigin: '50% 100%' }], { duration: 860, easing: 'ease-out' });
      const wall = b.kind === 'grow' && b.form ? s.was(`form_${b.form}`) : null;
      if (wall && b.form) {
        const way = { '--dx': px(at.x - wall.x), '--dy': px(at.y + at.h / 2 - (wall.y + wall.h / 2)), '--k': (at.h / wall.h).toFixed(3) };
        s.add(<i className="kin-walks" data-turned={turned(b.form, board.you.front === b.id || board.you.bench.includes(b.id) ? 1 : -1) ? '' : undefined}
          style={{ left: px(wall.x - wall.w / 2), top: px(wall.y - wall.h / 2), width: px(wall.w), height: px(wall.h), WebkitMaskImage: `url(${shadow(b.form)})`, maskImage: `url(${shadow(b.form)})`, ...way } as CSSProperties} />, 420);
      }
      if (b.kind === 'grow' && cardOf(b.id)?.size === 'vast') thud(s, 400, b.id);
      s.add(<span className="kin-bloom" style={{ left: px(at.x), top: px(at.y), '--s': px(at.h * 1.5) } as CSSProperties} />, 1000);
      return;
    }
    case 'fall': {
      const to = s.was(b.id); // it is a ghost already, on its way up
      if (cardOf(b.id)?.size === 'vast') thud(s, 60, b.id ?? '');
      if (to) s.add(<span className="kin-rises" style={{ left: px(to.x), top: px(to.y), '--s': px(to.h * 1.6) } as CSSProperties} />, 900);
      return;
    }
    case 'candles':
    case 'relight': {
      const who = b.who ?? 'you';
      const left = Number((beat as unknown as { left?: number }).left ?? 0);
      const n = b.n ?? 1;
      for (let i = 0; i < n; i++) {
        const at = s.rect(`kin:candle:${who}:${b.kind === 'candles' ? left + i : left - 1 - i}`);
        if (at) s.add(<span className="kin-snuff" data-of={b.kind} style={{ left: px(at.x), top: px(at.y - at.h * 0.62), '--s': px(110 * unit) } as CSSProperties} />, 1000);
      }
      return;
    }
    case 'charm': {
      const card = cardOf(b.id);
      const at: { x: number; y: number } = s.landed && s.landed.id === b.id ? s.landed : { x: 864 * unit, y: 380 * unit };
      if (card && b.who === 'you') s.add(<span className="kin-charm" style={{ left: px(at.x), top: px(at.y), '--w': px(150 * unit) } as CSSProperties}><Slip id={b.id ?? ''} card={card} size="hand" /><i /></span>, 900);
      return;
    }
    case 'place': {
      const at = s.rect('place:place');
      const card = cardOf(b.id);
      if (at && card) s.add(<span className="kin-hangs" style={{ left: px(at.x), top: px(at.y), '--w': px(at.w) } as CSSProperties}><Painting art={card.art} width={240} /></span>, 800);
      return;
    }
    case 'sleep':
    case 'hold':
    case 'burn':
    case 'guard':
    case 'rage':
    case 'power': {
      const at = s.thing(b.id);
      const of = ({ sleep: 'asleep', hold: 'held', burn: 'burns', guard: 'guard', rage: 'damage_up', power: 'power' } as const)[b.kind];
      if (at) s.add(<span className="kin-becomes" style={{ left: px(at.x), top: px(at.y - at.h * 0.15), '--s': px(76 * unit) } as CSSProperties}><StateSign of={of} n={b.n} /></span>, 950);
      return;
    }
    default:
  }
}

function Light({ of, from, to, i, unit, goes = false }: { of: Lit; from: { x: number; y: number }; to: { x: number; y: number }; i: number; unit: number; goes?: boolean }) {
  return (
    <span className="kin-flying-light" data-goes={goes ? '' : undefined} style={{ '--x0': px(from.x), '--y0': px(from.y), '--x1': px(to.x), '--y1': px(to.y), '--s': px(46 * unit), '--l': COLOURS[of], animationDelay: `${(goes ? 0 : 220) + i * 90}ms` } as CSSProperties}>
      <LightSign of={of} />
    </span>
  );
}
