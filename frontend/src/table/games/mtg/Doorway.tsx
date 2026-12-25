/**
 * The door: the cloth of the match to come hangs there and moves in the draught, and on it stand, woven, the creatures the two decks win
 * with, one before the other. Another deck is chosen: hers comes off from the foot up and the other is woven in its place, at one line. The
 * match is asked for: the cloth unrolls over everything written (`unrolls.ts`).
 */
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { isUnseen, stands } from '../../../turning';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import type { Card } from '../../magic';
import { Bits, ring } from '../../magic/bits';
import { introSeen } from '../../memory';
import type { Deck, Who } from '../../types';
import { bake, useBaked } from './cloth/bake';
import type { Dye } from './cloth/dye';
import { Grain, groundOf, u, useGrain } from './Cloth';
import { shuttle } from './comings';
import { championOf, dyesOf, EVERY, sizeOf } from './cut';
import { Body, Cloud, figureOf, tuftOf } from './Figure';
import { layout, type Layout } from './layout';
import { known, scenesAhead } from './Scenes';
import { coloursOf } from './threads';
import { rolledOut, stays, unrolls } from './unrolls';
import './door.css';

/** The bar over the board of a match. */
const bar = () => (innerWidth < 700 ? 44 : 40);

function useSize(): string {
  const now = () => `${innerWidth} ${innerHeight}`, [size, setSize] = useState(now);
  useEffect(() => {
    const look = () => setSize(now());
    window.addEventListener('resize', look);
    return () => window.removeEventListener('resize', look);
  }, []);
  return size;
}

/** The cloth in strips, each a little later than the one beside it: a slow wave goes through it. Nothing is drawn for that, the browser slides what is there. */
function Hangs({ l, dyes, onLies }: { l: Layout; dyes: Dyes; onLies: () => void }) {
  const own = useRef<HTMLDivElement>(null), got = useBaked(groundOf(l, dyes)), n = l.phone ? 8 : 16;
  useLayoutEffect(() => {
    const of = got?.on;
    if (!of?.width) return;
    own.current?.querySelectorAll('canvas').forEach((sheet, i) => {
      const from = Math.round((i * of.width) / n), wide = Math.min(of.width, Math.round(((i + 1) * of.width) / n) + 1) - from;
      Object.assign(sheet, { width: wide, height: of.height });
      const c = sheet.getContext('2d', { alpha: false });
      if (!c) return;
      c.drawImage(of, -from, 0);
      // Darker where something is written; painted in, for a shade over all of it would be laid over every picture anew.
      const { width: w, height: h } = of;
      for (const [x0, y0, x1, y1, ...stops] of (innerHeight > 500 ? [[0, h, 0, h * 0.8, 0.7, 0]] : [[0, h, 0, h * 0.76, 0.85, 0], [-from, h * 0.3, w - from, h * 0.55, 0.65, 0.38, 0.1, 0.1]])) {
        const shade = c.createLinearGradient(x0, y0, x1, y1);
        stops.forEach((dark, k) => shade.addColorStop(k / (stops.length - 1), `rgb(23 13 34 / ${dark})`));
        c.fillStyle = shade;
        c.fillRect(0, 0, wide, h);
      }
    });
  }, [got, n]);
  return <div ref={own} className="ty-hangs" data-arriving={got === undefined ? 'unseen' : undefined} onTransitionEnd={onLies} style={{ '--n': n, opacity: got ? 1 : 0, transition: isUnseen() ? 'none' : undefined } as CSSProperties}>{Array.from({ length: n }, (_, i) => <canvas key={i} style={{ '--i': i } as CSSProperties} />)}</div>;
}

type Dyes = Record<Who, Dye[]>;

export function Door({ you, foe, going = false }: { you: string; foe: string; going?: boolean }) {
  const own = useRef<HTMLDivElement>(null), went = useRef(false), size = useSize();
  const l = useMemo(() => layout(innerWidth, innerHeight - bar()), [size]); // eslint-disable-line react-hooks/exhaustive-deps
  const dyes = useMemo<Dyes>(() => ({ you: dyesOf(you), foe: dyesOf(foe) }), [you, foe]);
  // Dyed for other decks, the new cloth comes through the old one, which lies under it until then.
  const [lies, setLies] = useState<{ n: number; dyes: Dyes }[]>([{ n: 0, dyes }]), top = lies[lies.length - 1];
  if (top.dyes !== dyes) setLies([...lies.slice(-1), { n: top.n + 1, dyes }]);
  useEffect(() => {
    if (introSeen('mtg')) return;
    let live = true;
    void stands().then(() => { if (live) void scenesAhead(); }); // two weave, in the order they are asked: the door's own creatures stood behind nine pictures for later (2026-12-25)
    return () => { live = false; };
  }, []);
  useEffect(() => {
    if (going) unrolls(own.current?.closest<HTMLElement>('.t-door'), l, dyes, bar());
    else if (went.current && document.querySelector('.t-door [role=alert]')) rolledOut(); // no match came, and the door says so
    else if (went.current) stays();
    went.current = going;
  }, [going]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={own} className="ty-door" style={{ '--u': `${l.u}px` } as CSSProperties}>{lies.map((of) => <Hangs key={of.n} l={l} dyes={of.dyes} onLies={() => setLies((all) => all.filter((o) => o.n >= of.n))} />)}</div>;
}

const cardOf = (deck: string): Card | null => {
  const is = championOf(deck);
  return is && known(is.name, '', [], 0, 0);
};

/** As it stands on the cloth, as large as its place allows. `turned`: it looks the other way than its painting has it. */
const Champion = memo(function Champion({ deck, yours }: { deck: string; yours: boolean }) {
  const is = championOf(deck), card = useMemo(() => cardOf(deck), [deck]), grain = useGrain();
  const woven = useBaked(card && figureOf(card, dyesOf(deck), grain)), foot = useBaked(card && tuftOf(card, dyesOf(deck), grain));
  if (!is || !card) return null;
  const { w, h } = sizeOf(card), lies = is.flies ? h * 1.22 : h;
  return (
    <span className="ty-champion" data-arriving={woven === undefined || foot === undefined ? 'unseen' : undefined} data-deck={deck} data-turned={(is.looks === 'right') === yours ? undefined : ''} style={{ '--u': `min(100cqw / ${Math.round(w)}, 100cqh / ${Math.round(lies)})` } as CSSProperties}>
      <span className="ty-fig" data-air={is.flies ? '' : undefined} data-tall={h} style={{ width: u(w), height: u(h) }}>
        <span className="ty-lift"><Body card={card} dyes={dyesOf(deck)} /></span>
        {is.flies && <Cloud />}
      </span>
    </span>
  );
});

const WEAVES = 420, ROWS = 14, BEATS = 220;

/** Of the deck that is chosen: what it wins with. */
export function DeckStands({ deck: { id }, yours }: { deck: Deck; shown: Deck | null; yours: boolean }) {
  const own = useRef<HTMLSpanElement>(null), sheet = useRef<HTMLCanvasElement>(null), bits = useRef<Bits | null>(null), grain = innerWidth < 700 ? 1.4 : 2.6;
  const [{ now, was }, setNow] = useState<{ now: string; was: string | null }>({ now: id, was: null });
  // The next one is on the loom before the one that stands there goes.
  useEffect(() => {
    let live = true;
    const card = cardOf(id);
    if (id !== now) void Promise.all(card ? [bake(figureOf(card, dyesOf(id), grain))] : []).then(() => live && setNow((is) => ({ now: id, was: is.now })));
    return () => { live = false; };
  }, [id, now, grain]);
  // All of them, once the page has what it needs itself.
  useEffect(() => {
    const timer = setTimeout(() => EVERY.forEach((deck) => {
      const card = cardOf(deck);
      if (card) for (const job of [figureOf(card, dyesOf(deck), grain), tuftOf(card, dyesOf(deck), grain)]) if (job) void bake(job);
    }), 1500);
    return () => clearTimeout(timer);
  }, [grain]);
  useLayoutEffect(() => {
    const [old, comes] = ['.ty-stood[data-goes]', '.ty-stood:not([data-goes])'].map((of) => own.current?.querySelector<HTMLElement>(of));
    if (!was || !comes) return;
    const done = () => setNow((is) => (is.now === now ? { now, was: null } : is));
    say('weave', { pan: yours ? -0.4 : 0.4 });
    say('beater', { after: (WEAVES + 30) / 1000, pan: yours ? -0.4 : 0.4 });
    if (still() || typeof comes.animate !== 'function') return done();
    const time: KeyframeAnimationOptions = { duration: WEAVES, easing: `steps(${ROWS})`, fill: 'both' }, all = 'inset(-20% -30% -6% -30%)';
    const weaves = [comes.animate([{ clipPath: 'inset(100% -30% -6% -30%)' }, { clipPath: all }], time), ...(old ? [old.animate([{ clipPath: all }, { clipPath: 'inset(-20% -30% 100% -30%)' }], time)] : [])];
    const lift = comes.querySelector<HTMLElement>('.ty-fig')!.animate([{ transform: 'none' }, { transform: 'scale(1.06, .94)', offset: 0.22 }, { transform: 'scale(.985, 1.02)', offset: 0.6 }, { transform: 'none' }], { duration: BEATS, delay: WEAVES });
    if (sheet.current) {
      bits.current ??= new Bits(sheet.current);
      const on = comes.querySelector<HTMLElement>('.ty-fig')!.getBoundingClientRect(), at = sheet.current.getBoundingClientRect(), x = on.left - at.left, y = on.top - at.top;
      bits.current.add([shuttle(x, y, on.width, on.height, coloursOf(comes.querySelector<HTMLCanvasElement>('.ty-on')), 0, WEAVES), ring(x + on.width / 2, y + on.height * 0.98, on.width * 0.5, '#f3e8cc', WEAVES)]);
    }
    const timer = setTimeout(done, WEAVES + BEATS);
    return () => {
      clearTimeout(timer);
      [...weaves, lift].forEach((a) => a.cancel());
    };
  }, [now, was, yours]);
  return (
    <Grain.Provider value={grain}>
      <span ref={own} className="ty-champions" data-side={yours ? 'you' : 'foe'}>
        {was && <span key={was} className="ty-stood" data-goes=""><Champion deck={was} yours={yours} /></span>}
        <span key={now} className="ty-stood"><Champion deck={now} yours={yours} /></span>
        <canvas ref={sheet} className="ty-door-bits" aria-hidden />
      </span>
    </Grain.Provider>
  );
}
