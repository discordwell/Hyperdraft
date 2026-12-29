/** What is seen for each thing that happens: a card burns at a mouth, light flies into its cups, a blow lands, the fallen burn and go up in smoke. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Painting, usePlay } from '../../kit';
import { say } from '../../audio';
import { leapMs, still } from '../../kit/motion';
import type { Beat, Who } from '../../types';
import { EATS, STANDS_UP, force, givesWay, strikes, strikesAgain, thrown, type Heavy, dents } from './acts';
import { burning, flamesFly, flight, lastFlame, quickness, risesFor } from './beat';
import { BLOWS, JAWS, PLAIN } from './blows';
import { beside, measure, paper, shade, shadow, smoke, turned } from './figures';
import { usePlan } from './layout';
import { COLOURS, Flame, StateSign } from './signs';
import { Comet, Crack, Dust, Light, Scraps, Sparks, Wound, jitter, landing, px, type Point } from './Throw';
import { Back, Slip } from './Slip';
import { giantOf, hasItsMoment } from './strikes';
import { spotsOf, star } from './Wear';
import { Giant, GIANT_FIRST, Strike } from './Strike';
import { paintNow } from './warm';
import { SIDES, type Card, type KinBoard, type Light as Lit } from './types';

interface Item {
  key: string;
  /** Which of all that were added: one that took over another's key is not ended by the time of the first. */
  n: number;
  draw: ReactNode;
  /** What it shows, for what ends it before its time. */
  of?: string;
}
/** Where a figure stands, whatever it is doing just now, and the figure itself: also once it has gone. */
interface Stood extends Point {
  body?: HTMLElement;
  /** One of the vast in front: it leans and does not leap. */
  heavy?: Heavy;
}
/** Where it meets the table. */
const footOf = (at: Stood) => at.y + at.h / 2;

const SPARK = [COLOURS.sun, COLOURS.ember, '#fff3b0'];
const BLANK = '#fbf1d9';
const between = (lo: number, x: number, hi: number) => Math.max(lo, Math.min(hi, x));
const run = (el: Element | null | undefined, frames: Keyframe[], how: KeyframeAnimationOptions) => el?.animate(frames, how);

export function Fx() {
  const play = usePlay<KinBoard>();
  const { table, el, board, landed } = play, plan = usePlan();
  const own = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const count = useRef(0);
  const stood = useRef(new Map<string, Stood>()); // where everything was last seen: what is eaten or falls is gone by the time it is told
  const { beat, coming, beats, beatMs } = table;

  useLayoutEffect(() => {
    const layer = own.current;
    if (!layer || !beat) return;
    const base = layer.getBoundingClientRect();
    const px1 = parseFloat(getComputedStyle(layer).getPropertyValue('--u')) || 1, unit = px1 * (base.width < base.height ? 0.46 : 1); // on a phone all is smaller
    const rect = (key: string): Point | null => place(el(key), base);
    show(beat, {
      rect, unit, board, theirs: coming?.by === 'foe', ms: beatMs, lands: landing(beatMs), wide: base.width, quick: quickness(beat, beatMs),
      hangs: (form, who) => hangs(el, form, who, base),
      casts: (form, who) => {
        const { edge, faces, shadows: [[x, height]] } = plan.half[who], { wide, tall } = shade(form, height, plan.widest.shadows), h = tall * px1;
        return whoCasts(form, { x: (x / plan.w) * base.width, y: (edge / plan.h) * base.height - h / 2, w: wide * px1, h }, turned(form, faces));
      },
      thing: (id) => (id ? stands(el(`thing:${id}`), base) ?? stood.current.get(id) ?? null : null),
      was: (id) => (id ? stood.current.get(id) ?? null : null),
      el: (id) => el(`thing:${id}`),
      all: (selector) => [...(layer.closest('.kin')?.querySelectorAll<HTMLElement>(selector) ?? [])],
      seen: (e) => place(e, base),
      room: layer.closest<HTMLElement>('.kin'),
      shown: () => place(document.querySelector('.t-announce-face'), base),
      landed: landed.current && { id: landed.current.id, x: landed.current.rect.left - base.left + landed.current.rect.width / 2, y: landed.current.rect.top - base.top + landed.current.rect.height / 2, w: landed.current.rect.width, h: landed.current.rect.height },
      add: (draw, ms, of, as) => {
        const n = ++count.current, key = as ?? `${n}`;
        setItems((was) => (was.some((i) => i.key === key) ? was.map((i) => (i.key === key ? { key, draw, of, n } : i)) : [...was, { key, draw, of, n }]));
        // Counted from the first picture of it, as its movement is: where that comes late, it does not go before it has arrived.
        const goes = () => (layer.closest('.kin[data-holds]') ? setTimeout(goes, 60) : setItems((was) => was.filter((i) => i.n !== n))); // it stands still with all else
        requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(goes, ms)));
      },
      ends: (of) => setItems((was) => was.filter((i) => i.of !== of)),
    });
    // Each beat once; what the board is by then is read there and then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat, coming, beats.length]);
  useLayoutEffect(() => {
    const base = own.current?.getBoundingClientRect();
    if (!base) return;
    for (const w of SIDES) {
      for (const id of [board[w].front, ...board[w].bench, ...board[w].ghosts]) {
        const at = id && stands(el(`thing:${id}`), base);
        if (at) stood.current.set(id, at);
      }
      for (const id of board[w].hand ?? []) {
        const at = place(el(`thing:${id}`), base);
        if (at) stood.current.set(id, at);
      }
      for (const id of [board[w].front, ...board[w].bench]) {
        for (const { form } of (id && board.cards[id]?.can_become) || []) {
          const hung = hangs(el, form, w, base);
          if (hung) stood.current.set(`${w}:form_${form}`, hung.at);
        }
      }
    }
  }, [board, el]);

  useLayoutEffect(() => {
    const base = own.current?.getBoundingClientRect();
    if (base) for (const e of own.current!.closest('.kin')!.querySelectorAll<HTMLElement>('.kin-take [data-look]')) stood.current.set(e.dataset.look!, place(e, base)!);
  }, [board, table.yours]); // they lie there once it is yours to choose

  // What is drawn here is over in a moment: a picture that came after it would never be seen.
  useLayoutEffect(() => own.current?.querySelectorAll<HTMLImageElement>('img').forEach((i) => { i.decoding = 'sync'; paintNow(i); }), [items]);
  useEffect(() => () => setItems([]), []);
  return <div ref={own} className="kin-fx" aria-hidden>{items.map((i) => <span key={i.key}>{i.draw}</span>)}</div>;
}

function place(el: Element | null | undefined, base: DOMRect): Point | null {
  const r = el?.getBoundingClientRect();
  return r?.width ? { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2, w: r.width, h: r.height } : null;
}

/** The figure inside a shadow of its own that is so large on the wall. Reckoned, as its picture may not have come yet. */
function whoCasts(form: string, wall: Point, mirror: boolean): Point {
  const m = measure(form);
  const cast = m.shadow ?? { x: 0, y: 0, w: 1, h: 1, r: m.r };
  const drawn = cast.h / (1 - 2 * m.pad);
  const h = wall.h * drawn, w = h * m.r;
  const left = (cast.x - (m.pad * drawn) / cast.r) * wall.w;
  return { x: wall.x + (mirror ? -1 : 1) * (left + w / 2 - wall.w / 2), y: wall.y - wall.h / 2 + (cast.y - m.pad * drawn) * wall.h + h / 2, w, h };
}

/** The shadow of a form that hangs on a side's wall now, and where whoever casts it would stand there. */
function hangs(el: (key: string) => HTMLElement | null, form: string, who: Who, base: DOMRect): { el: HTMLElement; at: Point } | null {
  const own = el(`${who === 'you' ? 'place' : 'theirs'}:form_${form}`), wall = place(own, base);
  return own && wall && { el: own, at: whoCasts(form, wall, turned(form, who === 'you' ? 1 : -1)) };
}

/** A creature by its feet and its own size, which no movement changes; anything else as it is seen. */
function stands(el: HTMLElement | null, base: DOMRect): Stood | null {
  const feet = el?.closest('.kin-spot')?.getBoundingClientRect();
  const body = el?.querySelector<HTMLElement>('.kin-body');
  if (!el || !feet || !body) return place(el, base);
  const { offsetWidth: w, offsetHeight: h } = body;
  return w ? { x: feet.left - base.left, y: feet.top - base.top - el.offsetHeight + h / 2, w, h, body, heavy: el.matches('[data-size=vast][data-front]') ? { w, h } : undefined } : null;
}

interface Stage {
  rect: (key: string) => Point | null;
  thing: (id: string | null | undefined) => Stood | null;
  /** Where it stood before this. */
  was: (id: string | undefined) => Stood | null;
  el: (id: string) => HTMLElement | null;
  /** Everything on the table of this kind. */
  all: (selector: string) => HTMLElement[];
  seen: (el: Element) => Point | null;
  room: HTMLElement | null;
  /** The card that is held up to be read. */
  shown: () => Point | null;
  /** `as`: it goes on from what was added under that name, if that is still there. */
  add: (draw: ReactNode, ms: number, of?: string, as?: string) => void;
  ends: (of: string) => void;
  unit: number;
  /** It belongs to a move of theirs. */
  theirs: boolean;
  /** How long this beat has, in ms. */
  ms: number;
  /** When a blow lands, in ms. */
  lands: number;
  /** 1, or less where the match is told faster. */
  quick: number;
  board: KinBoard;
  /** How wide the table is. */
  wide: number;
  hangs: (form: string, who: Who) => { el: HTMLElement; at: Point } | null;
  /** Where a form stands on a side's wall when it is large there, as whoever casts the shadow. */
  casts: (form: string, who: Who) => Point;
  landed: ({ id: string } & Point) | null;
}

const bodyOf = (el: HTMLElement | null) => el?.querySelector('.kin-body');
/** Its numbers, signs and cups come once it stands there. */
const numbersCome = (el: HTMLElement | null, delay: number, those = '.kin-at, .kin-cups, .kin-foot') => el?.querySelectorAll(those).forEach((e) => run(e, [{ opacity: 0, scale: '.4' }, { opacity: 1, scale: '1.16', offset: 0.6 }, { opacity: 1, scale: '1' }], { duration: 230, delay, fill: 'backwards', easing: 'ease-out' }));

/** Something comes down on the table, or falls off it: whoever is small hops, the flames duck, and if it was vast the picture on the wall swings. `f`: from 0 to 1. */
function thud(s: Stage, delay: number, id: string, f: number) {
  const hop = 16 * s.unit * f;
  s.all('.kin-being:not([data-front])').filter((e) => e.dataset.thing !== id).forEach((e, i) => {
    const lean = (i % 2 ? 5 : -5) * f;
    run(e.querySelector('.kin-paper'), [{ translate: '0 0', rotate: '0deg' }, { translate: `0 ${px(-hop)}`, rotate: `${lean}deg`, easing: 'ease-in' }, { translate: '0 0', rotate: '0deg' }, { translate: `0 ${px(-hop * 0.25)}` }, { translate: '0 0' }],
      { duration: 460, delay: delay + (i % 4) * 28, easing: 'ease-out' });
  });
  for (const e of s.all('.kin-flame')) run(e, [{ scale: '1' }, { scale: `${1 + 0.25 * f} ${1 - 0.5 * f}` }, { scale: `${1 - 0.15 * f} ${1 + 0.5 * f}` }, { scale: '1' }], { duration: 640, delay, easing: 'ease-out' });
  if (f > 0.7) for (const e of s.all('.kin-frame')) run(e, [{ rotate: '0deg' }, { rotate: '4deg' }, { rotate: '-3deg' }, { rotate: '1.5deg' }, { rotate: '0deg' }], { duration: 1500, delay, easing: 'ease-in-out' });
}

/** The whole room gives a little, the way the blow goes. */
function shakes(s: Stage, d: number, f: number, delay = 0) {
  const by = (3 + 11 * f) * s.unit;
  const at = (x: number, y = 0): Keyframe => ({ transform: `translate(${px(x)}, ${px(y)}) scale(${(1 + (by * 2.2) / innerWidth).toFixed(4)})` });
  run(s.room, [{ transform: 'none' }, at(d * by, by * 0.3), at(-d * by * 0.6, -by * 0.2), at(d * by * 0.35), at(-d * by * 0.15), { transform: 'none' }], { duration: 210 + 130 * f, delay, easing: 'ease-out' });
}

/** Wind over a side's candles. */
function blows(s: Stage, who: Who, d: number, f: number, delay = 0) {
  s.all(`.kin-candles[data-who=${who}] .kin-flame`).forEach((e, i) => run(e, [{ rotate: '0deg', scale: '1' }, { rotate: `${d * (24 + 34 * f)}deg`, scale: `1 ${1 - 0.3 * f}`, offset: 0.25 }, { rotate: `${-d * 9}deg`, scale: '1 1.12', offset: 0.6 }, { rotate: '0deg', scale: '1' }], { duration: 520 + 160 * f, delay: delay + (i % 3) * 18, easing: 'ease-out' }));
}

/** A figure that is no longer in the page, as it last stood there. */
function Again({ of, at, children, ...rest }: { of: HTMLElement; at: Stood; children?: ReactNode; className: string; style?: CSSProperties; 'data-burns'?: string }) {
  const own = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const copy = of.cloneNode(true) as HTMLElement;
    own.current?.replaceChildren(copy);
  }, [of]);
  return <span {...rest} style={{ left: px(at.x - at.w / 2), top: px(at.y - at.h / 2), width: px(at.w), height: px(at.h), ...rest.style }}><span ref={own} />{children}</span>;
}

/** What has fallen, burning from its feet up. `burns` null: not seen yet, only made ready, or the browser would leave a hole where it stood. Its `form` is its key: who was made smaller by the last blow burns as what it became. */
function Ash({ of, at, form, mirror, burns, lies, after = 0 }: { of: HTMLElement; at: Stood; form: string; mirror: boolean; burns: number | null; lies?: string; after?: number }) {
  const own = `url(${paper(form)})`;
  return (
    <Again of={of} at={at} className="kin-ash" data-burns={burns === null ? undefined : ''} style={burns === null ? { opacity: 0.01 } : { transform: lies, '--burns': `${burns}ms`, '--after': `${after}ms`, '--b': px(Math.max(16, at.h * 0.15)) } as CSSProperties}>
      <i data-turned={mirror ? '' : undefined} style={{ WebkitMaskImage: own, maskImage: own }}><b className="kin-edge" /></i>
    </Again>
  );
}

/** Up on the wall, where its shadow was, somebody of the bench gets its colours and its face, stands there at its full height, and only then
 * goes down to its place: on a stand as large as a thumb nobody would see it come. `up`: where it stands on the wall, `grown` times as large
 * as its shadow was; `at`: its place. (kin-rises: lit after a tenth of `ms`, on its way down after two thirds.) */
function Rises({ who, form, mirror, up, grown, at, light, ms }: { who: Who; form: string; mirror: boolean; up: Point; grown: number; at: Point; light: string; ms: number }) {
  const own = `url(${paper(form)})`;
  return (
    <span className="kin-rises" data-who={who} style={{ left: px(up.x - up.w / 2), top: px(up.y - up.h / 2), width: px(up.w), height: px(up.h), '--from': (1 / grown).toFixed(3), '--dx': px(at.x - up.x), '--dy': px(at.y + at.h / 2 - (up.y + up.h / 2)), '--k': (at.h / up.h).toFixed(3), animationDuration: `${ms.toFixed(0)}ms` } as CSSProperties}>
      <span className="kin-paper" data-turned={mirror ? '' : undefined}><img src={paper(form)} alt="" decoding="sync" /><i style={{ '--lit': light, WebkitMaskImage: own, maskImage: own } as CSSProperties} /></span>
    </span>
  );
}

/** The piece of a figure round where it is struck: it moves by itself under a soft round edge, so that the paper seems to give there and nowhere else. */
function Dent({ of, x, y, r, frames, ms }: { of: HTMLElement; x: number; y: number; r: number; frames: Keyframe[]; ms: number }) {
  const own = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    own.current?.replaceChildren(of.cloneNode(true));
    run(own.current, frames, { duration: ms, fill: 'forwards' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const round = `radial-gradient(circle ${px(r)} at ${px(x)} ${px(y)}, #000 38%, transparent)`;
  return <span className="kin-dent" style={{ WebkitMaskImage: round, maskImage: round }}><span ref={own} style={{ transformOrigin: `${px(x)} ${px(y)}` }} /></span>;
}

/** What stands on a figure goes with it wherever it is thrown. */
function Rides({ at, frames, ms, under = false, children }: { at: Point; frames: Keyframe[]; ms: number; /** Under all else that flies and strikes. */ under?: boolean; children: ReactNode }) {
  const own = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    run(own.current, frames.map(({ transform, offset, easing }) => ({ transform, offset, easing })), { duration: ms, fill: 'forwards' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <span ref={own} className="kin-rides" style={{ zIndex: under ? -1 : undefined, left: px(at.x - at.w / 2), top: px(at.y - at.h / 2), width: px(at.w), height: px(at.h) }}>{children}</span>;
}

/** A breath of wind, `wide` where it gets there; that is about 130 ms after `delay`. */
function Gust({ from, to, wide, unit, delay }: { from: { x: number; y: number }; to: { x: number; y: number }; wide: number; unit: number; delay: number }) {
  const [dx, dy] = [to.x - from.x, to.y - from.y], long = Math.hypot(dx, dy) || 1, side = dx < 0 ? -1 : 1;
  const at = (way: number, off: number) => `${(from.x + dx * way - (side * dy * off) / long).toFixed(1)} ${(from.y + dy * way + (side * dx * off) / long).toFixed(1)}`;
  return (
    <svg className="kin-gust" style={{ animationDelay: `${delay}ms` }}>{[-0.6, 0, 0.55].map((o, i) => {
      const off = o * wide, end = 1 + ((60 - i * 40) * unit) / long;
      return <path key={i} pathLength={1} strokeWidth={(6 - i) * unit} style={{ animationDelay: `${delay + i * 35}ms` }} d={`M${at(0, off + 40 * unit)}C${at(0.35 * end, off - 26 * unit)} ${at(0.7 * end, off + 24 * unit)} ${at(end, off)}`} />;
    })}</svg>
  );
}

/** Nothing is left to draw: "Empty" stirs where the deck lay, and from there a draught goes over to that side's candles. */
function outOfCards(s: Stage, who: Who, candle: Point | null) {
  const deck = s.rect(`zone:${who}.deck`);
  run(s.all(`.kin-piles[data-who=${who}] .kin-deck .t-pile-count`)[0], [{ scale: '1' }, { scale: '1.6', offset: 0.3 }, { scale: '1' }].map((f) => ({ ...f, transformOrigin: who === 'you' ? '0 50%' : '100% 50%' })), { duration: 420, easing: 'ease-out' });
  if (!deck || !candle) return;
  const to = { x: candle.x, y: candle.y - candle.h / 2 - 20 * s.unit };
  s.add(<Gust from={deck} to={to} wide={46 * s.unit} unit={s.unit} delay={40} />, 700);
  blows(s, who, Math.sign(to.x - deck.x) || 1, 0.6, 150);
}

const wickOf = (at: Point, unit: number) => ({ left: px(at.x), top: px(at.y - at.h / 2 + 4 * unit) });

/** A candle goes out: its flame ducks and is torn off, the wick glows on, and smoke goes up. */
function snuffs({ add, unit }: Stage, candle: HTMLElement, at: Point, delay: number) {
  const wick = wickOf(at, unit);
  run(candle.querySelector('.kin-flame'), [{ opacity: 1, scale: '1' }, { opacity: 1, scale: '1.6 .4', offset: 0.3 }, { opacity: 1, scale: '.5 1.7', rotate: '16deg', offset: 0.62 }, { opacity: 0, scale: '.15 .3' }], { duration: 300, delay, fill: 'backwards' });
  run(candle.querySelector('.kin-halo'), [{ opacity: 1 }, { opacity: 1, scale: '1.25', offset: 0.4 }, { opacity: 0, scale: '.5' }], { duration: 340, delay, fill: 'backwards' });
  add(<><i className="kin-wick" style={{ ...wick, '--s': px(9 * unit), animationDelay: `${delay + 240}ms` } as CSSProperties} />
    {[0, 1, 2].map((k) => <i key={k} className="kin-puff" style={{ ...wick, '--s': px((38 + k * 16) * unit), '--x': px((k - 1) * 18 * unit), '--y': px(-(90 + k * 46) * unit), animationDelay: `${delay + 200 + k * 90}ms` } as CSSProperties} />)}</>, delay + 1700);
}

/** The candles a creature costs as it falls: their flames leap off the wicks, one after another, onto its paper, and it burns by them. Their side of the
 * room is dark for a blink, and comes back with so much less light. */
function flamesTo(s: Stage, who: Who, { n, left }: { n: number; left: number }, to: { x: number; y: number; w: number }, ms: number) {
  const { unit } = s, apart = Math.min(60, 110 / n), takes = ms - apart * (n - 1);
  for (let i = 0; i < n; i++) {
    const candle = s.all(`.kin-candles[data-who=${who}] .kin-candle`).find((e) => e.dataset.n === `${left + i}`), at = candle && s.seen(candle);
    if (!candle || !at) continue;
    const { left: x, top: y } = wickOf(at, unit), delay = (n - 1 - i) * apart; // the one at the edge first
    const [dx, dy] = [to.x + (i - (n - 1) / 2) * to.w * 0.24 - at.x, to.y - (at.y - at.h / 2)];
    snuffs(s, candle, at, delay);
    s.add(<span className="kin-leaves" style={{ left: x, top: y, '--dx': px(dx), '--dy': px(dy), '--up': px(-Math.min(150 * unit, Math.abs(dx) * 0.3)), '--lean': `${Math.sign(dx) * 62}deg`, '--s': px(30 * unit), animationDuration: `${takes}ms`, animationDelay: `${delay}ms` } as CSSProperties}><Flame /></span>, ms + 40);
  }
  s.add(<><Sparks x={to.x} y={to.y} w={to.w * 0.7} h={160 * unit} n={6 + 4 * n} size={13 * unit} colours={SPARK} delay={ms - 40} over={90} />
    <span className="kin-belly" style={{ left: px(to.x), top: px(to.y), '--s': px(Math.max(150 * unit, to.w * 0.9)), '--l': COLOURS.ember, animationDelay: `${ms - 60}ms` } as CSSProperties} /></>, ms + 900);
  const light = s.all(`.kin-glow${who === 'you' ? ':not([data-who])' : '[data-who=foe]'} img`)[0];
  if (!light) return;
  const was = Number(getComputedStyle(light).opacity), now = Number(light.style.opacity);
  run(light, [{ opacity: was, easing: 'ease-out' }, { opacity: now * 0.3, offset: 0.16 }, { opacity: now * 0.3, offset: 0.48, easing: 'ease-in-out' }, { opacity: now }], { duration: 950 });
}

/** The match ends with a flame. The others of that side have gone out; the last one flares up and stands still, and all else with it, while its half of
 * the room has only its light, which draws in round it. Then it is out, and that half is dark at once; nothing moves there but its smoke. */
function lastFlames(s: Stage, who: Who, n: number) {
  const { flares, stands, out } = lastFlame(s.ms), { unit, room } = s, all = out + 60, up = (flares + stands) / 2;
  const candle = (i: number) => s.all(`.kin-candles[data-who=${who}] .kin-candle`).find((e) => e.dataset.n === `${i}`);
  for (let i = n - 1; i > 0; i--) {
    const one = candle(i), at = one && s.seen(one);
    if (one && at) snuffs(s, one, at, (0.7 * flares * (n - 1 - i)) / (n - 1));
  }
  /** As it is until it flares; as it flares; as it stands there; and how it goes. */
  const goes = (el: Element | null | undefined, was: Keyframe, flare: Keyframe, stood: Keyframe, gone: Keyframe, drawn = stands) => run(el, [
    was, { ...was, offset: flares / all, easing: 'ease-out' }, { ...flare, offset: up / all, easing: 'ease-in-out' }, { ...stood, offset: drawn / all }, { ...stood, offset: out / all }, gone,
  ], { duration: all, fill: 'backwards' });
  const last = candle(0), at = last && s.seen(last), light = s.all(`.kin-glow${who === 'you' ? ':not([data-who])' : '[data-who=foe]'} img`)[0];
  const wide = 'min(150cqw, 150cqh)', circle = px(2.8 * (at?.h ?? 0)), drawn = stands + 0.45 * (out - stands);
  goes(last?.querySelector('.kin-flame'), { opacity: 1, scale: '1' }, { opacity: 1, scale: '1.9 2.5' }, { opacity: 1, scale: '1.6 1.9' }, { opacity: 0, scale: '.2 .3' });
  goes(last?.querySelector('.kin-halo'), { opacity: 1, scale: '1' }, { opacity: 1, scale: '3.4' }, { opacity: 1, scale: '2.6' }, { opacity: 0, scale: '1.6' });
  goes(last?.querySelector('.kin-wax-glow'), { opacity: 1 }, { opacity: 1 }, { opacity: 1 }, { opacity: 0 });
  const lit = { opacity: light ? getComputedStyle(light).opacity : 0 };
  goes(light, lit, lit, { opacity: 0 }, { opacity: 0 }, drawn);
  goes(s.all(`.kin-night[data-who=${who}]`)[0], { '--kin-lit': wide, opacity: 0 }, { '--kin-lit': wide, opacity: 0.2 }, { '--kin-lit': circle, opacity: 0.9 }, { '--kin-lit': '0px', opacity: 1 }, drawn);
  run(s.all(`.kin-wall[data-who=${who}]`)[0], [{ opacity: 1 }, { opacity: 1 }], { duration: out });
  run(last?.querySelector('.kin-wisp'), [{ opacity: 0 }, { opacity: 0, offset: 0.8 }, {}], { duration: out + 700 });
  setTimeout(() => room?.toggleAttribute('data-holds', true), stands);
  setTimeout(() => room?.toggleAttribute('data-holds', false), out);
  const pan = who === 'you' ? -0.35 : 0.35;
  say('flares', { after: flares / 1000, pan });
  say(who === 'you' ? 'lastOfYours' : 'last', { after: out / 1000, pan }); // whoever put it out, it is as loud
  if (!at) return;
  const wick = wickOf(at, unit);
  s.add(<span className="kin-last"><i className="kin-wick" style={{ ...wick, '--s': px(15 * unit), animationDelay: `${out}ms` } as CSSProperties} />
    {[0, 1, 2, 3, 4].map((k) => <i key={k} className="kin-puff" style={{ ...wick, '--s': px((52 + k * 24) * unit), '--x': px((k % 2 ? 1 : -1) * (10 + k * 9) * unit), '--y': px(-(120 + k * 62) * unit), animationDelay: `${out + 30 + k * 110}ms`, animationDuration: '1.7s' } as CSSProperties} />)}</span>, out + 2300);
}

function show(beat: Beat, s: Stage) {
  if (still()) return;
  const b = beat as Beat & { flames?: { n: number; left: number }; gone?: boolean; stirs?: string; sends?: { from: string; to: string }; id?: string; to?: string; on?: string | null; n?: number; left?: number; lights?: Lit[]; who?: Who; side?: Who; name?: string; form?: string; from?: string; by?: string; force?: number; struck?: boolean; took?: number; how?: string; striker?: string; more?: boolean; last?: boolean; comes?: boolean; reaches?: string[]; burnsOn?: string[] | 'matches'; benched?: boolean; vast?: boolean; ends?: boolean; empty?: boolean };
  const { board, unit, quick } = s;
  const cardOf = (id?: string): Card | undefined => (id ? board.cards[id] : undefined);
  const sideOf = (id?: string): Who => (id && (board.you.front === id || board.you.bench.includes(id)) ? 'you' : 'foe');
  const towards = (who: Who) => (who === 'you' ? 1 : -1); // from this side to the other
  const el = b.id ? s.el(b.id) : null;
  /** Where the blow goes in that leaves it so much health: in px from the corner of its box. */
  const struckAt = (id: string, at: Point, left: number): { x: number; y: number } => {
    const { form = '' } = cardOf(id) ?? {}, faces = towards(sideOf(id)) as 1 | -1, mirror = turned(form, faces), spots = spotsOf(form, mirror ? (-faces as 1 | -1) : faces), { x, y } = spots[Math.max(0, left) % spots.length], across = x / (100 * measure(form).r);
    return { x: (mirror ? 1 - across : across) * at.w, y: (y / 100) * at.h };
  };
  /** Its newest cups, where the lights that it was given come to rest. */
  const cups = (id: string | undefined, n: number) => [...((id && s.el(id)?.querySelectorAll<HTMLElement>('.kin-cups .kin-cup')) || [])].slice(-n || 0);
  /** Lights on their way into them; each cup jumps as its light comes. */
  const lit = (id: string | undefined, from: { x: number; y: number }, delay: number, base: Point, hidden: boolean) => {
    const own = cups(id, b.lights?.length ?? 0);
    own.forEach((e, i) => run(e, [{ scale: hidden ? '0' : '1' }, { scale: hidden ? '0' : '1', offset: 0.5 }, { scale: '1.7', offset: 0.62 }, { scale: '1' }], { duration: 500, delay: delay + i * 80 + 130, fill: 'backwards', easing: 'ease-out' }));
    return (b.lights ?? []).map((l, i) => {
      const cup = own[i] && s.seen(own[i]);
      return <Light key={i} of={l} from={from} to={cup || { x: base.x, y: base.y + base.h / 2 }} i={i} unit={unit} delay={delay} />;
    });
  };
  const goesTo = (from: { x: number; y: number }, card: Card | undefined, after = 0) => {
    const { sets: soonest, takes } = flight(s.ms, 0.45, 160, 300), sets = Math.max(soonest, after);
    const those = (b.reaches ?? []).map(s.thing).filter((to) => to !== null);
    if (those.length) flies(from, those[0], sets);
    for (const to of those) {
      s.add(<Comet from={from} to={to} size={54 * unit} colour={COLOURS[card?.gives?.[0] ?? 'sun']} ms={takes} delay={sets} />, sets + takes + 80);
    }
  };

  /** It is heard on its way, from where it sets off. */
  const flies = (from: { x: number }, to: { x: number }, sets: number) => say('flit', { after: sets / 1000, pan: between(-0.6, ((from.x + to.x) / innerWidth - 1) * 0.8, 0.6), theirs: s.theirs });

  const spits = b.sends && (s.thing(b.sends.from) ?? s.was(b.sends.from)), wick = b.sends && s.rect(b.sends.to), at = wick ? { ...wick, y: wick.y - wick.h / 2 } : b.sends && s.thing(b.sends.to);
  if (b.sends && spits && at) {
    const { sets, takes } = flight(s.ms, 0.4, 150, 260);
    flies(spits, at, sets);
    s.add(<Comet from={spits} to={at} size={46 * unit} colour={COLOURS[cardOf(b.sends.from)?.gives?.[0] ?? 'sun']} ms={takes} delay={sets} />, s.ms + 80);
  }

  switch (b.kind) {
    case 'lay':
    case 'front': {
      const at = s.thing(b.id);
      if (!at || !b.id) return;
      if (!b.comes) { // who walks to the front and who gives way to it have their numbers with them again when they are there, and not on the way
        const side = board[sideOf(b.id)];
        for (const id of [side.front, ...side.bench]) {
          const [to, from] = [s.thing(id), s.was(id ?? undefined)], far = to && from ? Math.hypot(to.x - from.x, to.y + to.h / 2 - from.y - from.h / 2) : 0;
          if (id && far > 40 * unit) numbersCome(s.el(id), leapMs(far) - 90, '.kin-at, .kin-cups');
        }
        return;
      }
      const who = sideOf(b.id);
      const from = (s.landed?.id === b.id ? s.landed : null) ?? (who === 'you' ? s.rect('zone:you.hand') : s.shown() ?? s.rect('kin:hand:foe')) ?? at;
      const floor = at.y + at.h / 2;
      const w = Math.min(at.w * 0.7, 120 * unit);
      const down = 170 * quick;
      s.add(<span className="kin-lands" style={{ left: px(at.x), top: px(floor), '--w': px(w), '--dx': px(from.x - at.x), '--dy': px(from.y - floor), '--k': Math.min(who === 'you' ? 2.2 : 5, Math.max(0.5, from.w / w || 1)).toFixed(2), animationDuration: `${(down / 0.4).toFixed(0)}ms` } as CSSProperties}><Slip id={b.id} card={cardOf(b.id)} size="hand" /></span>, down / 0.4);
      s.add(<Dust x={at.x} y={floor} w={Math.max(at.w, 90 * unit)} delay={down} />, down + 620);
      run(bodyOf(el), STANDS_UP, { duration: 400 * quick, delay: down + 20, fill: 'backwards' });
      numbersCome(el, down + 230 * quick);
      thud(s, down, b.id, 0.35);
      return;
    }
    case 'blow': {
      const from = s.thing(b.id);
      if (!from || !b.id) return;
      s.ends('feed');
      const who = sideOf(b.id);
      const other: Who = who === 'you' ? 'foe' : 'you';
      const d = towards(who);
      const f = b.on ? force(b.force ?? 1) : 0.4;
      const facing = s.thing(b.on) ?? s.rect(who === 'you' ? 'place:front_foe' : 'place:front') ?? { x: from.x + d * from.w * 2, y: from.y, w: from.w, h: from.h };
      // Nobody stands there: it goes at the candle it puts out.
      const candle = b.on ? null : s.rect(`kin:candle:${other}:${board[other].candles - 1}`);
      const to = candle ? { x: candle.x, y: candle.y - candle.h * 0.55, w: 90 * unit, h: 110 * unit } : facing;
      const [motion, ...flying] = BLOWS[b.name ?? ''] ?? PLAIN, spot = b.on && !candle && cardOf(b.on)?.form ? struckAt(b.on, facing, (cardOf(b.on)?.health ?? 0) - (b.force ?? 0)) : null;
      const hit = spot ? { x: facing.x - facing.w / 2 + spot.x, y: facing.y - facing.h / 2 + spot.y } : { x: to.x - d * to.w * 0.12, y: to.y - to.h * 0.04 };
      const { lands } = s;
      const moved = strikes(motion, facing.x - from.x, facing.y + facing.h / 2 - (from.y + from.h / 2), Math.min(from.h, 360 * unit), d, lands, f, from.heavy);
      run(bodyOf(el), moved.frames, { duration: moved.ms });
      run(el?.closest('.kin-spot'), [{ zIndex: 6 }, { zIndex: 6 }], { duration: moved.ms });
      const mouth = { ...from, x: from.x + d * from.w * 0.22, y: from.y - from.h * 0.12 };
      const giant = b.on && b.force ? giantOf(cardOf(b.id), board.cards[b.form ?? '']) : undefined;
      const goes = giant ? flying.filter((t) => !/^(at|close|burst)$/.test(t.act)) : flying; // where it lands there is one painting, and nothing beside it
      s.add(<>{goes.map((t, i) => <Strike key={i} t={t} from={mouth} to={to} unit={unit * (to.h < 170 * unit ? 0.62 : 1)} d={d} lands={lands} f={f} hit={hit} only={!!giant} />)}</>, lands + 900);
      if (giant) {
        const at = { x: to.x - d * to.w * 0.2, y: to.y - to.h * 0.06 }, room = s.room?.getBoundingClientRect();
        const size = Math.min((620 + 360 * f) * unit, (room?.width ?? Infinity) * 0.95), body = s.thing(b.on)?.body;
        s.add(<Giant of={giant} at={at} size={size} d={d} lands={lands} inIt={body && <Again of={body} at={facing} className="kin-in-it" />} />, lands + 720);
        if (s.room) s.add(createPortal(<i className="kin-dims" style={{ '--x': px(at.x), '--y': px(at.y), '--r': px(size * 0.42), '--after': `${lands - 30}ms` } as CSSProperties} />, s.room), lands + 700);
      }
      if (b.on && !b.force) { // it does nothing: paper on paper
        const h = Math.min(to.h, 360 * unit);
        run(bodyOf(s.el(b.on)), [{}, { transform: thrown(d, h, 0, s.thing(b.on)?.heavy), offset: 0.25, easing: 'ease-in-out' }, {}], { duration: 260, delay: lands, easing: 'ease-out' });
        s.add(<Dust x={to.x - d * to.w * 0.2} y={to.y} w={h * 0.4} delay={lands} />, lands + 700);
      }
      if (!candle) return;
      blows(s, other, d, 0.8, lands - 90);
      s.add(<Gust from={{ x: facing.x - d * facing.w * 0.3, y: to.y }} to={to} wide={to.h} unit={unit} delay={lands - 130} />, lands + 500);
      return;
    }
    case 'hurt': {
      const at = s.thing(b.id);
      if (!at || !b.id) return;
      const who = sideOf(b.id);
      const d = -towards(who); // the way a blow at it goes
      const f = force(b.force ?? b.n ?? 1);
      const h = Math.min(at.h, 360 * unit);
      const moved = givesWay(b.struck ? d : 0, h, b.struck ? f : 0.2, !!b.last, at.heavy);
      run(bodyOf(el), moved.frames, { duration: moved.ms, fill: b.last ? 'forwards' : 'none' });
      const from = b.more && b.striker ? s.thing(b.striker) : null;
      if (from && b.striker) {
        const once = strikesAgain((BLOWS[b.how ?? ''] ?? PLAIN)[0], at.x - from.x, at.y + at.h / 2 - (from.y + from.h / 2), Math.min(from.h, 360 * unit), d, s.ms, f, from.heavy);
        run(bodyOf(s.el(b.striker)), once.frames, { duration: once.ms });
      }
      const spot = b.took && cardOf(b.id)?.form ? struckAt(b.id, at, cardOf(b.id)?.health ?? 0) : { x: at.w / 2, y: at.h / 2 }, hit = { x: at.x - at.w / 2 + spot.x, y: at.y - at.h / 2 + spot.y };
      const light = COLOURS[cardOf(b.id)?.gives?.[0] ?? 'any'];
      const n = Math.round(4 + 12 * f) + (b.last ? 4 : 0);
      // A painted strike has the moment to itself: no paper star over it, and its number a blink later.
      const drawn = !!b.struck && !b.more && (BLOWS[b.how ?? ''] ?? []).some((t) => typeof t !== 'string' && hasItsMoment(t));
      const striker = cardOf(b.striker), giant = !!b.struck && !b.more && !!giantOf(striker, board.cards[striker?.form ?? '']), after = giant ? GIANT_FIRST : drawn ? 95 : 0;
      s.add(<>
        {!drawn && !giant && <Crack x={hit.x} y={hit.y} size={(110 + 210 * f) * unit * (h < 170 * unit ? 0.6 : 1)} turn={jitter(b.n ?? 1, at.x) * 60} colour={b.struck ? '#ffd66b' : light} />}
        <Scraps x={hit.x} y={hit.y} floor={at.y + at.h / 2} d={b.struck ? d : 0.4} n={n} reach={(90 + 190 * f) * unit} size={(13 + 12 * f) * unit} colours={[BLANK, light, '#fffaf0', light]} />
      </>, 950);
      const own = cardOf(b.id);
      if (b.took && own?.form && at.body) { // felt where it goes in, and there the paper is torn from now on (`Wear`)
        const { x, y } = spot;
        const pressed = dents(b.struck ? d : 0, (9 + 26 * f) * unit * (at.heavy ? 1.3 : h < 170 * unit ? 0.5 : 1), f);
        s.add(<Rides at={at} frames={moved.frames} ms={moved.ms} under><Dent of={at.body} x={x} y={y} r={Math.min(at.h, 620 * unit) * (0.17 + 0.12 * f)} {...pressed} /></Rides>, pressed.ms);
        const wait = giant ? GIANT_FIRST : 0;
        s.add(<Rides at={at} frames={moved.frames} ms={moved.ms} under><svg className="kin-wound-star" style={{ left: px(x), top: px(y), '--w': px(unit * (h < 170 * unit ? 0.6 : 1)), '--after': `${wait}ms` } as CSSProperties} width="1" height="1">{[0, 1].map((k) => <path key={k} d={star(Math.min((38 + 70 * f) * unit, at.h * 0.13), own.health ?? 1)} />)}</svg></Rides>, wait + 1060);
        el?.querySelectorAll<HTMLElement>('.kin-cups .kin-cup').forEach((e, i) => run(e, [{ opacity: 1, translate: '0 0' }, { opacity: 0.3, translate: `${px(d * 4 * unit)} 0`, offset: 0.18 }, { opacity: 1, translate: '0 0', offset: 0.36 }, { opacity: 0.45, offset: 0.55 }, { opacity: 1 }], { duration: 400, delay: 40 + (i % 5) * 22 }));
      }
      if (b.took && own?.form) { // blows that come one after another do not cover each other
        const k = own.health ?? 0, small = h < 170 * unit, size = (108 + 62 * f) * unit * (small ? 0.54 : 1), ms = b.last ? Math.min(500, s.ms) : 500;
        const { x, y } = beside(at, own.form, turned(own.form, towards(who) as 1 | -1), b.struck ? -d : 0, at.y + (0.06 + jitter(k, 32) * 0.16) * h, size);
        s.add(<Rides at={at} frames={moved.frames} ms={moved.ms}><Wound n={b.took} x={x} y={drawn && !giant ? y - size * 0.3 : y} size={size} ms={ms} after={after} /></Rides>, ms + after);
      }
      if (b.last && at.body && own?.form) s.add(<Ash key={own.form} of={at.body} at={at} form={own.form} mirror={turned(own.form, towards(who) as 1 | -1)} burns={null} />, 1600, undefined, `ash:${b.id}`);
      if (b.struck && f > 0.25) {
        shakes(s, d, f);
        blows(s, who, d, f * 0.6, 30);
      }
      return;
    }
    case 'feed': {
      const to = s.thing(b.to);
      if (!to) return;
      const card = cardOf(b.id);
      const who = sideOf(b.to);
      const mine = who === 'you';
      const w = mine ? Math.min(96 * unit, Math.max(44 * unit, to.w * 0.42)) : 112 * unit; // theirs is seen here for the first time
      const x = to.x + towards(who) * to.w * 0.16;
      const y = to.y - to.h * 0.1;
      const start = s.landed?.id === b.id ? s.landed : mine ? null : s.rect('kin:hand:foe');
      const { comes, burns } = burning(mine, quick);
      s.add(<Burning id={b.id} card={card} at={{ x, y }} w={w} from={start} k={mine && start?.w ? between(0.4, start.w / w, 2.5) : undefined} comes={comes} burns={burns} />, comes + burns + 60, 'feed');
      const match = s.seen(s.all(`.kin-matches[data-who=${who}]`)[0]); // it is lit with one of the matches on the table
      if (match) s.add(<i className="kin-lighter" style={{ left: px(x), top: px(y + w * 0.6), '--dx': px(match.x - x), '--dy': px(match.y - y - w * 0.6), '--s': px(34 * unit), animationDuration: `${comes + 90}ms` } as CSSProperties} />, comes + 100);
      const eats = b.to ? s.el(b.to) : null;
      run(bodyOf(eats), EATS(towards(who)), { duration: comes + burns + 120, delay: comes * 0.5 });
      const swallowed = comes * 0.5 + (comes + burns + 120) * 0.6;
      const colour = COLOURS[b.lights?.[0] ?? 'any'];
      s.add(<>
        <Sparks x={x} y={y} w={w} h={w * 1.6} n={7} size={9 * unit} colours={SPARK} delay={comes} over={burns} />
        <span className="kin-belly" style={{ left: px(to.x), top: px(to.y + to.h * 0.1), '--s': px(Math.min(to.w, to.h) * 1.1), '--l': colour, animationDelay: `${swallowed}ms` } as CSSProperties} />
        {lit(b.to, { x: to.x, y: to.y }, swallowed, to, !mine)}
      </>, swallowed + 900, 'feed'); // and is over with what comes next: its light lay on the face of who grew, or struck (2026-12-29)
      for (const e of s.all(`.kin-wall[data-who=${who}] .kin-shade`)) run(e, [{ scale: '1' }, { scale: '1.045 1.06', offset: 0.35 }, { scale: '1' }], { duration: 520, delay: swallowed + 120, easing: 'ease-out' });
      return;
    }
    case 'eat': {
      const to = s.thing(b.to);
      const from = (s.landed?.id === b.id ? s.landed : null) ?? s.was(b.id) ?? (to && { x: to.x, y: to.y - to.h });
      if (!to || !from) return;
      const form = cardOf(b.id)?.form;
      run(bodyOf(b.to ? s.el(b.to) : null), EATS(towards(sideOf(b.to))), { duration: 760, delay: 90 });
      s.add(<>
        {form && <img className="kin-soul" src={smoke(form)} alt="" decoding="sync" style={{ '--x0': px(from.x), '--y0': px(from.y), '--x1': px(to.x), '--y1': px(to.y - to.h * 0.1), '--s': px(170 * unit) } as CSSProperties} />}
        <span className="kin-belly" style={{ left: px(to.x), top: px(to.y + to.h * 0.1), '--s': px(Math.min(to.w, to.h) * 1.1), '--l': '#dfe8fa', animationDelay: '520ms' } as CSSProperties} />
        {lit(b.to, { x: to.x, y: to.y }, 540, to, false)}
      </>, 1500);
      return;
    }
    case 'light': {
      const to = s.thing(b.id);
      if (to) s.add(<>{lit(b.id, { x: to.x, y: to.y - to.h * 0.9 }, 60, to, true)}</>, 1000);
      return;
    }
    case 'unlight': {
      const at = s.thing(b.id);
      if (at) s.add(<>{(b.lights ?? []).map((l, i) => <Light key={i} of={l} from={{ x: at.x, y: at.y + at.h / 2 }} to={{ x: at.x + jitter(i, 1) * at.w, y: at.y - at.h * 0.4 }} i={i} unit={unit} delay={0} goes />)}</>, 1000);
      return;
    }
    case 'heal': {
      const at = s.thing(b.id);
      if (at) s.add(<><span className="kin-belly" style={{ left: px(at.x), top: px(at.y), '--s': px(at.h), '--l': '#ffe9a0' } as CSSProperties} /><Sparks x={at.x} y={at.y + at.h * 0.4} w={at.w * 0.8} h={at.h * 0.8} n={8} size={11 * unit} colours={['#fff3b0', '#a8d98a', '#ffd97a']} /></>, 1200);
      return;
    }
    case 'shrink': { // growing backwards, in half its time: it goes dark, its shadow draws back into the wall, and the smaller one is left standing there
      const at = s.thing(b.id), old = s.was(b.id);
      if (!at || !old || !b.id || !b.from) return;
      s.ends('feed');
      const side = sideOf(b.id), mirror = turned(b.from, towards(side) as 1 | -1);
      const goes = (b.vast ? 330 : 270) * quick, dark = goes * 0.22, stands = goes * 0.75; // (kin-walks, from its end: all dark after 22 of 100)
      const hung = s.hangs(b.from, side), full = s.casts(b.from, side), wall = hung?.at ?? { ...full, x: between(full.w / 2, full.x, Math.max(full.w / 2, s.wide - full.w / 2)) };
      const walls = s.all('.kin-walls')[0]; // behind all that stands on the table: the smaller one steps out in front of it
      if (walls) s.add(createPortal(<>
        <img className="kin-darkens" src={paper(b.from)} alt="" decoding="sync" data-turned={mirror ? '' : undefined} style={{ left: px(old.x - old.w / 2), top: px(old.y - old.h / 2), width: px(old.w), height: px(old.h), animationDuration: `${dark}ms` }} />
        <span className="kin-walks" data-back="" style={{ left: px(wall.x - wall.w / 2), top: px(wall.y - wall.h / 2), width: px(wall.w), height: px(wall.h), '--dx': px(old.x - wall.x), '--dy': px(old.y + old.h / 2 - (wall.y + wall.h / 2)), '--k': (old.h / wall.h).toFixed(3), '--goes': `${goes}ms` } as CSSProperties}>
          <Dark form={b.from} mirror={mirror} />
        </span>
      </>, walls), goes + 200);
      run(hung?.el, [{ opacity: 0 }, { opacity: 0, offset: (goes * 0.7) / 500 }, { opacity: 1 }], { duration: 500 }); // the shadow that hangs there from now on is the one that went there
      run(bodyOf(el), [
        { filter: 'brightness(.08)', opacity: 0, transform: 'none' }, { filter: 'brightness(.08)', opacity: 0, transform: 'none', offset: 0.2 }, { filter: 'brightness(.08)', opacity: 1, transform: 'scale(1.04, .97)', offset: 0.24 },
        { filter: 'brightness(.12)', opacity: 1, transform: 'scale(.97, 1.04)', offset: 0.45 }, { filter: 'brightness(1.5)', opacity: 1, transform: 'scale(1.07, .92)', offset: 0.62 }, { filter: 'brightness(1)', opacity: 1, transform: 'none' },
      ], { duration: stands / 0.62, easing: 'linear' });
      numbersCome(el, stands + 40);
      thud(s, stands, b.id, b.vast ? 0.4 : 0.2);
      s.add(<Dust x={at.x} y={footOf(at)} w={at.w * 1.5} delay={stands} />, stands + 800);
      return;
    }
    case 'grow': {
      const at = s.thing(b.id);
      if (!at || !b.id) return;
      s.ends('feed');
      const faces = towards(sideOf(b.id)) as 1 | -1;
      const vast = cardOf(b.id)?.size === 'vast';
      const comes = (vast ? 470 : 380) * quick; // it stands on the table, still dark; and then the light falls on it
      const old = s.was(b.id);
      if (old && b.from) s.add(<img className="kin-turns" src={paper(b.from)} alt="" decoding="sync" data-turned={turned(b.from, faces) ? '' : undefined} style={{ left: px(old.x - old.w / 2), top: px(old.y - old.h / 2), width: px(old.w), height: px(old.h) }} />, 230);
      const wall = b.form ? s.was(`${sideOf(b.id)}:form_${b.form}`) : null; // two sides may have the same one there
      const colours = [...new Set(cardOf(b.id)?.lights ?? [])].map((l) => COLOURS[l]), walls = s.all('.kin-walls')[0];
      if (b.form && b.benched) { // large, though beside a vast one its shadow is small, or the wall is kept by somebody else
        // It swells up out of its own ring. To stand as large as a giant is for the front: for a moment there seemed to be two of them there (2026-12-29).
        const full = s.casts(b.form, sideOf(b.id)), part = vast ? 0.72 : 0.6, w = full.w * part, h = full.h * part, grown = h / at.h, ms = risesFor(vast) * quick, lit = ms * 0.1;
        const up = { ...full, w, h, x: between(w / 2, at.x, Math.max(w / 2, s.wide - w / 2)), y: at.y + at.h / 2 - h / 2 };
        s.all(`.kin-fades[data-of="${b.form}"]`).forEach((e) => e.remove());
        s.add(<Rises who={sideOf(b.id)} form={b.form} mirror={turned(b.form, faces)} up={up} grown={grown} at={at} light={colours[colours.length - 1] ?? '#ffe2a0'} ms={ms} />, ms);
        s.add(<>
          <span className="kin-bloom" style={{ left: px(up.x), top: px(up.y), '--s': px(h * 1.5), '--l': colours[0] ?? COLOURS.sun, animationDelay: `${lit}ms` } as CSSProperties} />
          <Sparks x={up.x} y={up.y + h * 0.3} w={w} h={h} n={vast ? 26 : 13} size={(vast ? 18 : 13) * unit} colours={[...colours, '#fff3b0']} delay={lit} over={240} />
          <Dust x={at.x} y={footOf(at)} w={at.w * 1.7} delay={ms} />
        </>, ms + 800);
        run(bodyOf(el), [{ opacity: 0 }, { opacity: 0 }], { duration: ms });
        run(bodyOf(el), [{ transform: 'scale(1.16, .8)', easing: 'ease-out' }, { transform: 'scale(.94, 1.09)', offset: 0.45, easing: 'ease-in-out' }, { transform: 'none' }], { duration: 260, delay: ms });
        numbersCome(el, ms + 30);
        if (vast) shakes(s, 0.3, 0.3, lit);
        thud(s, ms, b.id, vast ? 0.75 : 0.45);
        return;
      }
      if (wall && b.form) {
        s.all(`.kin-fades[data-of="${b.form}"]`).forEach((e) => e.remove());
        s.add(<span className="kin-walks" style={{ left: px(wall.x - wall.w / 2), top: px(wall.y - wall.h / 2), width: px(wall.w), height: px(wall.h), '--dx': px(at.x - wall.x), '--dy': px(at.y + at.h / 2 - (wall.y + wall.h / 2)), '--k': (at.h / wall.h).toFixed(3), animationDuration: `${comes + 60}ms` } as CSSProperties}>
          <Dark form={b.form} mirror={turned(b.form, faces)} />
        </span>, comes + 60);
      }
      if (vast && s.room) { // all others stand back in the dark until the light falls on it
        s.add(createPortal(<i className="kin-hushes" style={{ '--x': px(at.x), '--y': px(at.y), '--r': px(at.h * 0.62), animationDuration: `${comes + 900}ms` } as CSSProperties} />, s.room), comes + 900);
        run(el?.closest('.kin-spot'), [{ zIndex: 6 }, { zIndex: 6 }], { duration: comes + 900 });
      }
      run(bodyOf(el), [
        { filter: 'brightness(.08)', opacity: 0, transform: 'scale(.98)' }, { filter: 'brightness(.08)', opacity: 0, transform: 'scale(.98)', offset: 0.42 }, { filter: 'brightness(.08)', opacity: 1, transform: 'scale(1.05, 1.02)', offset: 0.5 },
        { filter: 'brightness(2.4) saturate(.6)', opacity: 1, transform: 'scale(1.08, 1.05)', offset: 0.58 }, { filter: 'brightness(1.1) saturate(1)', opacity: 1, transform: 'scale(.985, 1.01)', offset: 0.78 }, { filter: 'brightness(1) saturate(1)', opacity: 1, transform: 'none' },
      ], { duration: comes * 2, easing: 'linear' });
      numbersCome(el, comes + 90);
      thud(s, comes, b.id, vast ? 1 : 0.5);
      if (vast) shakes(s, 0.3, 0.5, comes);
      // Its light is behind it, and nothing of it over its face (2026-12-29).
      if (walls) s.add(createPortal(<span className="kin-bloom" data-behind={vast ? 'vast' : ''} style={{ left: px(at.x), top: px(at.y - at.h * 0.06), '--s': px(at.h * (vast ? 2.1 : 1.9)), '--l': colours[0] ?? COLOURS.sun, animationDelay: `${comes}ms` } as CSSProperties} />, walls), comes + 1300);
      s.add(<>
        <Sparks x={at.x} y={at.y + at.h * 0.35} w={at.w} h={at.h} n={vast ? 22 : 12} size={(vast ? 17 : 13) * unit} colours={[...colours, '#fff3b0']} delay={comes - 20} over={200} />
        <Dust x={at.x} y={footOf(at)} w={at.w * 1.1} delay={comes} />
      </>, comes + 1100);
      return;
    }
    case 'fall': {
      const to = s.was(b.id); // it is a ghost already
      const card = cardOf(b.id);
      if (!to || !b.id) return;
      const side = b.side ?? 'you';
      const d = side === 'you' ? -1 : 1;
      const burns = 520 * quick, fire = b.flames ? flamesFly(quick) : 0;
      if (b.flames) flamesTo(s, side, b.flames, { x: to.x, y: footOf(to) - to.h * 0.1, w: to.w }, fire);
      if (to.body && b.form) {
        const lies = b.force ? thrown(b.struck ? d : 0, Math.min(to.h, 360 * unit), b.struck ? force(b.force) : 0.2, to.heavy) : undefined; // as the last blow left it
        s.add(<Ash key={b.form} of={to.body} at={to} form={b.form} mirror={turned(b.form, towards(side) as 1 | -1)} burns={burns} lies={lies} after={fire} />, burns + fire + 80, undefined, `ash:${b.id}`);
      }
      s.add(<Sparks x={to.x} y={to.y + to.h * 0.3} w={to.w * 0.9} h={to.h * 0.9} n={Math.round(10 + to.h / (30 * unit))} size={12 * unit} colours={SPARK} delay={40 + fire} over={burns} />, burns + fire + 900);
      if (card?.size === 'vast') {
        thud(s, 60 + fire, b.id, 1);
        shakes(s, d, 0.7, fire);
      }
      // Its smoke gathers where it burnt, and goes up over its own candles.
      const now = el && s.seen(el);
      if (!el || !now) return;
      const [dx, dy, k] = [to.x - now.x, to.y - now.y, Math.min(2.6, (to.h / now.h) * 0.82)];
      run(el, [
        { translate: `${px(dx)} ${px(dy + to.h * 0.1)}`, scale: String(k * 0.7), opacity: 0 }, { translate: `${px(dx)} ${px(dy)}`, scale: String(k), opacity: 0, offset: 0.2, easing: 'ease-out' },
        { translate: `${px(dx)} ${px(dy - to.h * 0.16)}`, scale: String(k), opacity: 0.95, offset: 0.5, easing: 'cubic-bezier(.5,0,.3,1)' }, { translate: '0 0', scale: '1', opacity: 1 },
      ], { duration: 980 * quick, delay: fire, fill: 'backwards' });
      return;
    }
    case 'candles':
    case 'relight': {
      if (b.gone) return;
      const who = b.who ?? 'you';
      const left = b.left ?? 0;
      if (b.empty) outOfCards(s, who, s.rect(`kin:candle:${who}:${left}`));
      if (b.ends) return lastFlames(s, who, b.n ?? 1);
      for (let i = 0; i < (b.n ?? 1); i++) {
        const key = `kin:candle:${who}:${b.kind === 'candles' ? left + i : left - 1 - i}`;
        const at = s.rect(key);
        const candle = s.all(`.kin-candles[data-who=${who}] .kin-candle`).find((e) => e.dataset.n === key.split(':')[3]);
        if (!at || !candle) continue;
        const delay = 40 + i * 120 * quick + (b.empty ? 170 : 0);
        const wick = wickOf(at, unit);
        if (b.kind === 'candles') {
          snuffs(s, candle, at, delay);
        } else {
          run(candle.querySelector('.kin-flame'), [{ opacity: 0, scale: '.1' }, { opacity: 1, scale: '1.5 1.8', offset: 0.45 }, { opacity: 1, scale: '.9 .85', offset: 0.7 }, { opacity: 1, scale: '1' }], { duration: 460, delay, fill: 'backwards', easing: 'ease-out' });
          s.add(<><span className="kin-bloom" style={{ ...wick, '--s': px(190 * unit), '--l': COLOURS.sun, animationDelay: `${delay}ms` } as CSSProperties} /><Sparks x={at.x} y={at.y - at.h / 2} w={30 * unit} h={90 * unit} n={6} size={8 * unit} colours={SPARK} delay={delay} over={90} /></>, delay + 1000);
        }
      }
      return;
    }
    case 'draw': {
      const at = s.thing(b.stirs);
      if (at) s.add(<span className="kin-becomes" style={{ left: px(at.x), top: px(at.y - at.h * 0.15), '--s': px(76 * unit) } as CSSProperties}><StateSign of="power" /></span>, 950);
      return;
    }
    case 'none': { // looked through, and nobody there: they rise off the deck, are leafed through and go back under it
      const deck = s.rect(`zone:${b.who}.deck`), n = b.n ?? 0, up = b.who === 'you' ? -1 : 1;
      if (deck) s.add(<>{Array.from({ length: n }, (_, i) => (
        <span key={i} className="kin-leafed" style={{ left: px(deck.x), top: px(deck.y), '--w': px(deck.w * 0.86), '--dx': px((b.who === 'you' ? 1 : -1) * (i * 0.56 - 0.2) * deck.w), '--dy': px(up * deck.h * (0.95 + 0.1 * Math.sin((i / Math.max(1, n - 1)) * Math.PI))), '--r': `${(i - (n - 1) / 2) * 5}deg`, animationDelay: `${i * 45}ms`, zIndex: n - i } as CSSProperties}><Back /></span>
      ))}</>, 1000 + n * 45);
      return;
    }
    case 'take': {
      const deck = s.rect('zone:you.deck');
      const back = (s.board.looking ?? []).filter((id) => id !== b.id);
      if (deck) s.add(<>{back.map((id) => {
        const at = s.was(id);
        return at && <span key={id} className="kin-returns" style={{ left: px(at.x), top: px(at.y), '--w': px(at.w), '--dx': px(deck.x - at.x), '--dy': px(deck.y - at.y), '--k': (deck.w / at.w).toFixed(2) } as CSSProperties}><Slip id={id} card={cardOf(id)} size="hand" /></span>;
      })}</>, 340);
      return;
    }
    case 'charm': {
      const card = cardOf(b.id);
      const table = s.room && s.seen(s.room), dropped = s.landed?.id === b.id ? s.landed : null;
      const at = dropped ?? (table ? { x: table.x, y: table.h * 0.44 } : { x: 0, y: 0 });
      const from = dropped ?? s.was(b.id) ?? at; // aimed from the hand, it comes out over the table first
      if (card && b.who === 'you') s.add(<><span className="kin-charm" style={{ left: px(at.x), top: px(at.y), '--w': px(150 * unit), '--dx': px(from.x - at.x), '--dy': px(from.y - at.y) } as CSSProperties}><Slip id={b.id ?? ''} card={card} size="hand" /><i /></span>
        <Sparks x={at.x} y={at.y} w={150 * unit} h={170 * unit} n={12} size={12 * unit} colours={['#fff3b0', COLOURS[card.gives?.[0] ?? 'sun']]} delay={200} /></>, 1100);
      const held = b.who === 'you' ? null : document.querySelector('.t-announce-face');
      const out = held && s.shown();
      const w = 112 * unit, matches = b.burnsOn === 'matches' ? s.rect(b.toward ?? '') : null;
      const those = Array.isArray(b.burnsOn) ? b.burnsOn.map(s.thing).filter((to) => to !== null) : [];
      const mean = (of: (at: Stood) => number) => those.reduce((sum, at) => sum + of(at), 0) / those.length;
      const on = matches ? { x: matches.x, y: matches.y - w * 0.4 }
        : those.length > 1 ? { x: mean((at) => at.x), y: mean((at) => at.y - at.h / 2) } // between them, at their heads
        : those.length ? { x: those[0].x + towards('foe') * those[0].w * 0.16, y: those[0].y - those[0].h * 0.1 } : null;
      if (out && on) { // it goes from where it was read to whom it is for, and burns there
        const { comes, burns } = burning(false, quick), { x, y } = on;
        s.add(<Burning id={b.id} card={card} at={{ x, y }} w={w} from={out} k={out.w / w} comes={comes} burns={burns} />, comes + burns + 60);
        s.add(<Sparks x={x} y={y} w={w} h={w * 1.6} n={9} size={10 * unit} colours={['#fff3b0', COLOURS[card?.gives?.[0] ?? 'sun']]} delay={comes} over={burns} />, comes + burns + 900);
        flies(out, on, 0);
        if (those.length > 1) goesTo(on, card, comes); // and from there its light goes to each
        return;
      }
      if (held && out) { // it goes off in their hand, and what is still held up is burnt
        const leaves = flight(s.ms, 0.45, 160, 300).sets;
        run(held, [{ filter: 'brightness(1)' }, { filter: 'brightness(1)', scale: '.95', offset: 0.3, easing: 'ease-in' }, { filter: 'brightness(2.4)', scale: '1.08', offset: 0.42 }, { filter: 'brightness(.6) sepia(.6)', scale: '1' }], { duration: leaves / 0.42, fill: 'forwards' });
        const box = held.closest<HTMLElement>('.t-announce-card'); // it has been read: it burns up, and does not lie there grey until all is told
        if (box) Object.assign(box.dataset, { burns: '' }), box.style.setProperty('--after', `${leaves.toFixed(0)}ms`);
        s.add(<Sparks x={out.x} y={out.y} w={out.w} h={out.h * 0.7} n={14} size={14 * unit} colours={['#fff3b0', COLOURS[card?.gives?.[0] ?? 'sun']]} delay={leaves} />, leaves + 900);
      }
      goesTo(b.who === 'you' ? at : s.shown() ?? s.rect('kin:hand:foe') ?? at, card);
      return;
    }
    case 'place': {
      const at = s.rect('kin:place');
      const card = cardOf(b.id);
      if (!at || !card) return;
      // Carried over in its frame, and hung on the nail: at 0.4 s, as it is heard.
      const from = (s.landed?.id === b.id ? s.landed : null) ?? (b.who === 'you' ? s.was(b.id) : s.shown() ?? s.rect('kin:hand:foe')) ?? at;
      s.add(<span className="kin-hangs" style={{ left: px(at.x), top: px(at.y), '--w': px(at.w), '--dx': px(from.x - at.x), '--dy': px(from.y - at.y), '--k': between(0.8, (from.w / at.w) * 1.1, 2).toFixed(2) } as CSSProperties}><Painting art={card.art} width={280} /></span>, 420);
      for (const e of s.all('.kin-frame')) run(e, [{ opacity: 0 }, { opacity: 0 }], { duration: 390 });
      for (const e of s.all('.kin-frame')) run(e, [{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '5deg' }, { rotate: '-2.5deg' }, { rotate: '1deg' }, { rotate: '0deg' }], { duration: 1400, delay: 400, easing: 'ease-in-out' });
      return;
    }
    case 'swallow': { // the jaws that close over an enemy, over one of its own: at the stand, and that is empty then
      const gone = s.was(b.id), by = s.thing(b.by);
      if (!gone?.body || !by || !b.by) return;
      const bites = 280 * quick, d = Math.sign(gone.x - by.x) || 1, tall = Math.min(by.h, 360 * unit), swallower = s.el(b.by);
      const moved = strikes('charge', gone.x - by.x, gone.y + gone.h / 2 - (by.y + by.h / 2), tall, d, bites, 0.6, by.heavy);
      run(bodyOf(swallower), moved.frames, { duration: moved.ms });
      run(swallower?.closest('.kin-spot'), [{ zIndex: 6 }, { zIndex: 6 }], { duration: moved.ms });
      s.add(<Again of={gone.body} at={gone} className="kin-swallowed" style={{ animationDuration: `${bites}ms` } as CSSProperties} />, bites);
      s.add(<>
        <Strike t={JAWS} from={by} to={gone} unit={unit} d={d} lands={bites - 70} f={0.45} hit={gone} />
        <Scraps x={gone.x} y={gone.y} floor={gone.y + gone.h / 2} d={-d * 0.5} n={11} reach={120 * unit} size={14 * unit} colours={[BLANK, '#fffaf0', COLOURS[cardOf(b.by)?.gives?.[0] ?? 'leaf']]} delay={bites} />
        <span className="kin-belly" style={{ left: px(by.x), top: px(by.y + by.h * 0.1), '--s': px(Math.min(by.w, by.h) * 0.9), '--l': '#ffe9a0', animationDelay: `${moved.ms - 60}ms` } as CSSProperties} />
      </>, bites + 1100);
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
      if (at) goesTo(at, cardOf(b.id));
      return;
    }
    default:
  }
}

/** A card on its way to where it burns. `k`: how much larger than it will be there it sets off; without it, it comes out of their hand and is seen here for the first time. */
function Burning({ id = '', card, at: { x, y }, w, from, k, comes, burns }: { id?: string; card?: Card; at: { x: number; y: number }; w: number; from: { x: number; y: number } | null; k?: number; comes: number; burns: number }) {
  return (
    <span className="kin-burning" data-theirs={k === undefined ? '' : undefined} style={{ left: px(x), top: px(y), '--w': px(w), '--dx': px(from ? from.x - x : 0), '--dy': px(from ? from.y - y : -0.6 * w), '--k': k?.toFixed(2), '--comes': `${comes}ms`, '--burns': `${burns}ms` } as CSSProperties}>
      <span className="kin-burning-sheet"><Slip id={id} card={card} size="hand" /></span><i /><b className="kin-edge" />
    </span>
  );
}

/** The dark shape of a form in the box of its picture. */
function Dark({ form, mirror }: { form: string; mirror: boolean }) {
  const m = measure(form);
  const cast = m.shadow ?? { x: 0, y: 0, w: 1, h: 1, r: m.r };
  const drawn = cast.h / (1 - 2 * m.pad); // the picture's height, as a share of its shadow's
  const wide = (cast.r / drawn / m.r) * 100, tall = 100 / drawn;
  const left = -((cast.x - (m.pad * drawn) / cast.r) * wide), top = -((cast.y - m.pad * drawn) * tall);
  return <span data-turned={mirror ? '' : undefined}><i style={{ left: `${left}%`, top: `${top}%`, width: `${wide}%`, height: `${tall}%`, WebkitMaskImage: `url(${shadow(form)})`, maskImage: `url(${shadow(form)})` }} /></span>;
}
