/** The street answers: the crowd jumps, the light goes to whoever's turn it is, the bell rings, coins go in and out of the
 *  purses, and at the end the one who is out lets everything go. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import type { Beat, Who } from '../../types';
import { picture } from './art';
import { fly, spray } from './bits';
import { BREATH, landsIn, pumped } from './blow';
import { cheer, stage } from './Blows';
import type { Layout } from './layout';
import { list, type FinanceBoard } from './types';

/** Where the people stand in the paintings, to the left and the right of the street, in px of the painting. */
const PEOPLE = {
  desk: { w: 2160, h: 1168, sides: [
    [[300, 1014], [300, 985], [332, 948], [400, 893], [480, 848], [570, 818], [612, 792], [700, 742], [742, 722], [800, 710], [930, 710], [934, 765], [905, 802], [862, 850], [832, 892], [772, 936], [727, 1000], [700, 1014]],
    [[1228, 710], [1262, 710], [1362, 723], [1482, 768], [1562, 820], [1622, 826], [1702, 868], [1772, 888], [1832, 932], [1902, 962], [1955, 978], [1958, 1014], [1458, 1014], [1398, 925], [1328, 870], [1288, 810], [1248, 770]],
  ] },
  phone: { w: 1014, h: 2194, sides: [
    [[0, 1290], [70, 1232], [175, 1186], [280, 1136], [388, 1128], [382, 1190], [305, 1255], [205, 1382], [130, 1496], [0, 1585]],
    [[628, 1128], [738, 1150], [838, 1200], [940, 1240], [1014, 1276], [1014, 1562], [960, 1536], [888, 1458], [812, 1370], [736, 1268], [664, 1204]],
  ] },
} as const;

/** The people at the kerb, cut out of the painting that hangs behind them, so that they can move. */
export function Crowd({ lay: { phone, W, H }, rate }: { lay: Layout; rate: number }) {
  const { w, h, sides } = PEOPLE[phone ? 'phone' : 'desk'];
  const src = picture(`street-${phone ? 'phone' : 'desk'}${rate}`);
  const cut = useMemo(() => {
    const k = Math.max(W / w, H / h), x0 = (W - w * k) / 2, y0 = H - h * k; // as `center bottom / cover` lays it
    return sides.map((points) => {
      const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
      const x = Math.min(...xs), y = Math.min(...ys), wide = Math.max(...xs) - x, high = Math.max(...ys) - y;
      return {
        at: { left: x0 + x * k, top: y0 + y * k, width: wide * k, height: high * k },
        cut: {
          backgroundSize: `${w * k}px ${h * k}px`, backgroundPosition: `${-x * k}px ${-y * k}px`,
          clipPath: `polygon(${points.map(([a, b]) => `${((a - x) / wide * 100).toFixed(1)}% ${((b - y) / high * 100).toFixed(1)}%`).join(', ')})`,
        },
      };
    });
  }, [W, H, w, h, sides]);
  return <>{cut.map(({ at, cut: own }, i) => <i key={i} className="fi-crowd" style={at}><i style={{ ...own, backgroundImage: `url(${src})` }} /></i>)}</>;
}

/** The light lies where the turn is: on your half of the street, or on theirs while yours is in the shade. */
export function Light({ lay, on }: { lay: Layout; on: Who }) {
  return <><i className="fi-dusk" data-on={on === 'foe' ? '' : undefined} /><i className="fi-light" style={{ translate: `0 ${on === 'foe' ? 0 : (lay.half.you.y - lay.half.foe.y) * 0.8}px` }} /><i className="fi-dusk fi-dusk-ledge" data-on={on === 'foe' ? '' : undefined} /></>;
}

/** The bell swings where it was pressed. */
export function Bell({ rung }: { rung: number }) {
  return rung ? <i key={rung} className="fi-bell" style={{ backgroundImage: `url(${picture('bell.0')})` }} aria-hidden /> : null;
}

/** While a blow is on its way nobody has lost anything by it: the board as it was, until it lands. */
export function useStruck(board: FinanceBoard, beat: Beat | null, beatMs: number, key: string): FinanceBoard {
  const before = useRef(board);
  const [landed, setLanded] = useState('');
  const wait = still() ? 0 : landsIn(beat, beatMs) ?? 0;
  const flies = wait > 0 && landed !== key;
  useLayoutEffect(() => {
    if (!flies) before.current = board;
  });
  useEffect(() => {
    if (!flies) return;
    let timer = 0; // from the picture in which it sets out
    const frame = requestAnimationFrame(() => { timer = window.setTimeout(() => setLanded(key), wait); });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [flies, key, wait]);
  return flies ? before.current : board;
}

const COINS_MOST = 5;
const POURED_MS = 1500; // from the last stroke of the hand to the answer to it
/** Coins on their way: out of a purse for what is played, into it from the pump, from the sky as the day begins. Those the hand at the pump has shown already are not shown twice. */
export function Coins() {
  const { board, el, table: { lookingBack, step, beat } } = usePlay<FinanceBoard>();
  const own = useRef<HTMLDivElement>(null);
  const was = useRef<{ you: number; foe: number; n: number } | null>(null);
  const { cash } = board.you, theirs = board.foe.cash;
  useLayoutEffect(() => {
    const before = was.current;
    was.current = { you: cash, foe: theirs, n: step?.n ?? 0 };
    if (!before || lookingBack || (step?.n ?? 0) < before.n) return;
    const purse = own.current?.closest('.fi')?.querySelector<HTMLElement>('.fi-their-cash') ?? null, earns = beat?.kind === 'cash' ? beat.by : null, much = Number(beat?.much) || 0; // somebody earns it: it comes from him
    if (earns) list(beat?.doers).forEach((id, i) => {
      say('coin', { after: 0.26 + i * 0.07, pan: earns === 'you' ? -0.7 : 0.5 });
      strokeCoin(own.current, el(`thing:${id}`) ?? null, earns === 'you' ? el('place:cash') ?? null : purse, false, 100 + i * 70);
    });
    if (performance.now() - pumped.at > POURED_MS) coins(own.current, el('place:cash'), cash - before.you - (earns === 'you' ? much : 0), false);
    coins(own.current, purse, theirs - before.foe - (earns === 'foe' ? much : 0), true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cash, theirs]);
  return <div ref={own} className="fi-coins" aria-hidden />;
}

/** `by` coins go into a purse, or out of it. */
function coins(box: HTMLElement | null, purse: HTMLElement | null, by: number, small: boolean) {
  if (!by || !box || !purse) return;
  const n = Math.min(COINS_MOST, Math.abs(by)), r = purse.getBoundingClientRect(), base = box.getBoundingClientRect(), quick = small ? 55 : 75;
  for (const i of small || n < 2 ? [0] : [0, n - 1]) say('coin', { after: (by > 0 ? 0.2 : 0) + i * quick / 1000, gain: small ? -7 : i && -2, pan: small ? 0.5 : -0.7 }); // heard so often: the first and the last of yours, one of theirs
  if (still() || !r.width) return;
  const x = r.left + r.width / 2 - base.left, y = r.top + r.height / 2 - base.top, up = r.height * 1.5;
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * r.width * 0.22, at = `${x}px ${y}px`, off = `${x + dx + (by > 0 ? 0 : r.width * 0.7)}px ${y - up}px`;
    const frames: Keyframe[] = by > 0
      ? [{ translate: off, scale: '1', opacity: 0 }, { translate: `${x + dx}px ${y - up * 1.15}px`, scale: '.4 1', opacity: 1, offset: 0.3, easing: 'cubic-bezier(.6,0,1,.6)' }, { translate: at, scale: '.9', opacity: 1 }]
      : [{ translate: at, scale: '.8', opacity: 1, easing: 'cubic-bezier(.1,.7,.3,1)' }, { translate: `${x + dx + r.width * 0.3}px ${y - up}px`, scale: '.35 1', opacity: 1, offset: 0.6, easing: 'ease-in' }, { translate: off, scale: '.8', opacity: 0 }];
    const it = document.createElement('i');
    it.className = 'fi-bit';
    it.dataset.kind = 'coin';
    Object.assign(it.style, { width: `${r.width * 0.42}px`, height: `${r.width * 0.42}px` });
    fly(box, it, frames, { duration: 270, delay: i * quick });
  }
  purse.animate?.([{ scale: '1' }, { scale: by > 0 ? '1.14 1.08' : '.93' }, { scale: '1' }], { duration: 190, delay: by > 0 ? 250 : 0, iterations: by > 0 ? Math.min(2, n) : 1 });
}

/** One coin from the pump to the purse, for a stroke of it; or back; or from who earns it, after `wait` ms. */
export function strokeCoin(box: HTMLElement | null, pump: HTMLElement | null, purse: HTMLElement | null, back: boolean, wait = 0) {
  if (!box || !pump || !purse || still()) return;
  const [a, b] = (back ? [purse, pump] : [pump, purse]).map((e) => e.getBoundingClientRect()), base = box.getBoundingClientRect();
  const from = { x: a.left + a.width / 2 - base.left, y: a.top + a.height * 0.3 - base.top }, to = { x: b.left + b.width / 2 - base.left, y: b.top + b.height / 2 - base.top };
  const it = document.createElement('i'), px = purse.offsetWidth * 0.46;
  it.className = 'fi-bit';
  it.dataset.kind = 'coin';
  Object.assign(it.style, { width: `${px}px`, height: `${px}px` });
  fly(box, it, [
    { translate: `${from.x}px ${from.y}px`, scale: '.5', opacity: 1, easing: 'cubic-bezier(.2,.7,.5,1)' }, { translate: `${(from.x + to.x) / 2}px ${Math.min(from.y, to.y) - px * 2.4}px`, scale: '.3 1.05', opacity: 1, offset: 0.5, easing: 'cubic-bezier(.6,0,.9,.5)' },
    { translate: `${to.x}px ${to.y}px`, scale: '1', opacity: 1 },
  ], { duration: wait ? 340 : 260, delay: wait });
  purse.animate?.([{ scale: '1' }, { scale: '1.12' }, { scale: '1' }], { duration: 170, delay: back ? 0 : wait + (wait ? 310 : 230) });
}

/** The end: whoever is out drops the banner and lets go of every string; the one who is left has the paper in the air (`Sky`). `outAt`: when the last Capital was
 *  seen to go, a breath before the banner falls; 0 where nothing took it (given up), and then all of it goes at once and is quick. `fell`: told that it falls. */
export function Ending({ won, was, outAt, fell }: { won: boolean | null; was: boolean; outAt: number; fell: (yes: boolean) => void }) {
  const own = useRef<HTMLElement>(null);
  const [wait] = useState(() => (outAt ? Math.max(0, Math.min(BREATH, BREATH - (performance.now() - outAt))) : 0));
  useEffect(() => {
    const timer = window.setTimeout(() => fell(true), still() ? 0 : wait);
    return () => clearTimeout(timer);
  }, [wait, fell]);
  useLayoutEffect(() => {
    const street = own.current?.closest<HTMLElement>('.fi');
    if (won === null || was || !street) return;
    const lost = won ? 'foe' : 'you', all: Animation[] = [], moves = (it: Element | null | undefined, frames: Keyframe[], timing: KeyframeAnimationOptions) => { if (it) all.push(it.animate(frames, timing)); };
    say('drops', { after: still() ? 0.55 : wait / 1000 + 0.05, pan: won ? 0.5 : -0.5 });
    if (still()) return;
    const u = parseFloat(getComputedStyle(street).getPropertyValue('--u')) || 1;
    const banner = street.querySelector<HTMLElement>(`.fi-banner[data-who=${lost}]`), lean = won ? 1 : -1;
    const { x, y, k, goes: hangs } = performance.now() - stage.at < 6000 ? stage : { x: 0, y: 0, k: 1, goes: null }, by = (dx: number, dy: number, turn: number) => `translate(${dx * u / k}px, ${dy * u / k}px) rotate(${lean * turn}deg)`; // it hangs in the middle where a last blow fell
    // Where it hangs is one matter and how it falls another: with one flight in the place of the other it jumped back to its pole in between (Chromium, 2026-12-29).
    if (banner && k !== 1) Object.assign(banner.style, { translate: `${x}px ${y}px`, scale: String(k), zIndex: '44' });
    if (hangs) all.push(hangs);
    moves(banner, [
      { transform: by(0, 0, 0), opacity: 1, easing: 'ease-out' }, { transform: by(0, 0, 13), opacity: 1, offset: 0.14, easing: 'cubic-bezier(.5,0,1,.6)' },
      { transform: by(lean * -30, 700, 24), opacity: 1, offset: 0.86 }, { transform: by(lean * -36, 860, 30), opacity: 0 },
    ], { duration: 1000, delay: wait, fill: 'both' });
    const goes = wait + (outAt ? 160 : 60);
    street.querySelectorAll<HTMLElement>(`.fi-trader[data-who=${lost}]`).forEach((it, i) => {
      moves(it.querySelector('.fi-row'), [{ opacity: 1 }, { opacity: 0 }], { duration: 240, delay: goes + i * 90, fill: 'forwards' });
      const away = (i % 2 ? 1 : -1) * (30 + (i * 23) % 40) * u;
      moves(it, [{ translate: '0 0', rotate: '0deg' }, { translate: `0 ${14 * u}px`, rotate: '0deg', offset: 0.1, easing: 'cubic-bezier(.5,0,.8,.6)' }, { translate: `${away}px ${-1050 * u}px`, rotate: `${away / 3}deg` }], { duration: outAt ? 2200 : 1300, delay: goes + 20 + i * 90, fill: 'forwards' });
    });
    // Who is left tugs at the ropes for joy, one after another, while the paper comes down.
    street.querySelectorAll<HTMLElement>(`.fi-trader[data-who=${won ? 'you' : 'foe'}]`).forEach((it, i) => {
      const when = { duration: 640, delay: wait + 450 + i * 110, iterations: 3 };
      it.querySelector('.fi-body')?.animate([{ translate: '0 0', easing: 'ease-out' }, { translate: `0 ${7 * u}px`, offset: 0.18, easing: 'cubic-bezier(.2,.7,.4,1)' }, { translate: `0 ${-26 * u}px`, offset: 0.52, easing: 'cubic-bezier(.6,0,.8,.5)' }, { translate: `0 ${4 * u}px`, offset: 0.84, easing: 'ease-out' }, { translate: '0 0' }], when);
      it.querySelector('.fi-air')?.animate([{ scale: '1' }, { scale: '1.06 .92', offset: 0.18 }, { scale: '.95 1.06', offset: 0.42 }, { scale: '1.04 .95', offset: 0.84 }, { scale: '1' }], when);
    });
    for (let i = 0; i < 3; i++) cheer(street, wait + 60 + i * 560, won ? 2 : 0);
    const r = banner?.getBoundingClientRect(), base = street.getBoundingClientRect(), box = street.querySelector<HTMLElement>('.fi-coins');
    const near = base.width / street.offsetWidth || 1; // the street has come nearer
    if (r) spray(box, 'coin', { x: (r.left + r.width / 2 - base.left) / near, y: (r.top + r.height * 0.4 - base.top) / near, dy: -1, spread: 1.4, n: 14, size: 24 * u, speed: 520 * u, wait: wait + 40, ms: 1300 });
    return () => {
      all.forEach((one) => one.cancel());
      if (banner) Object.assign(banner.style, { translate: '', scale: '', zIndex: '' });
    }; // who looks back finds the street as it was then: the banner was still gone, and the lines of an attack ran into the hand (2026-12-29)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <i ref={own} hidden data-won={won === null ? undefined : String(won)} style={{} as CSSProperties} />;
}
