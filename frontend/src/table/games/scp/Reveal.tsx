/** The curtain torn aside: what lay behind it across the whole screen, its name, and what came of it. */
import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { Painting, usePlay } from '../../kit';
import { thing } from '../../kit/acting';
import { still } from '../../kit/motion';
import { say } from '../../audio';
import { Face, focusOf } from './Face';
import { GREAT, clothSize, curtainOf } from './curtain';
import { POWER } from './lamps';
import { Sign, type SignName } from './marks';
import { Doom } from './Doom';
import { Pouch } from './Pouch';
import { doorway, lootAt, onBoard, type Site } from './plan';
import { CURTAIN, TORN_MS, part, shake } from './tempo';
import { Torn } from './Torn';
import { known, placeNumber, sideOf, type Scp } from './types';
import type { Shown } from './words';

export function Cloth({ power, folds = 11, seed = 1, className = '', small = 300 }: { power: number; folds?: number; seed?: number; className?: string; small?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null), painted = useRef('');
  const paint = () => {
    const el = canvas.current, what = `${power} ${folds} ${seed} ${small}`;
    if (!el?.clientWidth || painted.current === what) return; // out of sight: the door hides its curtain on a phone
    const [w, h] = clothSize(el.clientWidth, el.clientHeight, small);
    Object.assign(el, { width: w, height: h });
    el.getContext('2d')?.drawImage(curtainOf(w, h, power, folds, seed), 0, 0);
    painted.current = what;
  };
  useLayoutEffect(paint); // before it is seen: a curtain that comes a moment later was a black hole until then
  useEffect(paint); // a match that is opened in the middle of a break-in has its measures (`--u`) only now
  return <canvas ref={canvas} className={`scp-cloth ${className}`} aria-hidden />;
}

export const HEAD: Record<Shown['outcome'], { word: string; sign: SignName; not?: true; good: 'guards' | 'thieves' | null }> = {
  stolen: { word: 'Stolen', sign: 'open', good: 'thieves' },
  locked: { word: 'Locked up', sign: 'lock', good: 'guards' },
  lie: { word: 'A lie', sign: 'lie', good: 'guards' },
  stays: { word: 'It stays', sign: 'open', not: true, good: 'guards' },
  slips: { word: 'It slips away', sign: 'hand', good: 'guards' },
  seen: { word: 'Not a monster', sign: 'monster', not: true, good: null },
};
const SEAM = ['12 3', '30 -8', '52 6', '71 -4', '88 7'];
/** What holds the two halves together, a moment longer than the cloth. */
export const Threads = () => (
  <svg className="scp-threads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>{SEAM.map((at, i) => { const [y, d] = at.split(' ').map(Number); return <path key={at} d={`M${49 - Math.abs(d) / 3} ${y}L${51 + Math.abs(d) / 3} ${y + d / 3}`} style={{ '--i': i } as CSSProperties} />; })}</svg>
);

export function greatPower(heat: number): number {
  return Math.max(0.5, POWER[Math.min(5, heat)]);
}

/** `s` and `inside`: the curtain hangs in the doorway of the corridor, or else in its cell; from there it comes up. */
export function Reveal({ shown, gone, s, inside }: { shown: Shown; gone: boolean; s: Site; inside: boolean }) {
  const play = usePlay<Scp>(), { board, table } = play, own = useRef<HTMLDivElement>(null);
  const after = (table.coming?.board ?? table.step?.board ?? board) as Scp;
  const find = (id: string) => after.cards[id] ?? board.cards[id];
  const place = placeNumber(shown.place), thieves = sideOf(board, 'thieves');
  const card = find(shown.shows!), heat = useRef(board.cells[place - 1]?.heat ?? board.run?.heat ?? 1).current;
  const burns = shown.burned.length > 0, mineBurn = burns && thieves === 'you', k = useRef(part(table.beatMs * (shown.holds ?? 1), burns ? 'burning' : 'reveal')).current;
  const from = useRef(onBoard(s, inside ? doorway(s) : s.house.places[place])).current;
  const whose = shown.outcome === 'stolen' ? thieves : sideOf(board, 'guards'), before = useRef(board[whose].score).current, { score, target } = after[whose];
  const head = HEAD[shown.outcome], points = shown.outcome === 'stolen' || shown.outcome === 'locked', last = points && score >= target;
  const wayOf = (good: 'guards' | 'thieves') => (sideOf(board, good) === 'you' ? 'good' : 'bad'), mine = head.good === null ? undefined : wayOf(head.good);

  useEffect(() => {
    const quiet = still(); // the picture is there at once, and what is heard begins with the tear
    const at = (ms: number) => (Math.max(0, quiet ? ms - CURTAIN.tears : ms) * k) / 1000, hot = Math.min(heat, 5);
    if (!quiet) say('rush', { gain: -6 + hot });
    say('tear', { after: at(CURTAIN.tears - 60) });
    if (shown.outcome === 'lie') {
      say('trap', { after: at(CURTAIN.tears + 40), gain: Math.min(0, shown.n - 4) });
      shake(own.current, 0.5 + 0.2 * Math.min(5, shown.n), CURTAIN.tears * k);
    } else say(points || shown.outcome === 'stays' || shown.outcome === 'slips' ? 'monster' : 'nothing', { after: at(CURTAIN.tears + 40) });
    if (['stolen', 'stays', 'slips'].includes(shown.outcome) && !quiet) say('monster', { after: at(CURTAIN.lunges), gain: -5 });
    if (shown.outcome === 'stolen') say('taken', { after: at(CURTAIN.words) });
    if (shown.outcome === 'stolen' && last) say('full', { after: at(CURTAIN.counts) }); // what is locked up last has the shutters for it
    if (shown.outcome === 'locked') {
      say('shutters', { after: at(CURTAIN.bars) });
      for (const i of [0, 1]) {
        say('rams', { after: at(CURTAIN.runs + 42 + 300 * i), gain: -2 * i });
        shake(own.current, 0.4 - 0.12 * i, (CURTAIN.runs + 42 + 300 * i) * k);
      }
    }
    if (burns) say('ashes', { after: at(CURTAIN.ashes), gain: Math.min(3, shown.burned.length - 2) });
    if (shown.missing) say('doom', { after: (at(CURTAIN.dooms) + (burns ? (TORN_MS * k) / 1000 : 0)) });
    // Once, as it comes up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => { // what is won goes where it is kept, and is seen to; and what slips away, back to the guards' hand
    const el = own.current, slips = shown.outcome === 'slips';
    if (!gone || !(points || slips) || !el?.animate || still()) return;
    const i = Math.max(0, before), at = el.getBoundingClientRect(), lies = slips ? play.el(thing(shown.shows!))?.getBoundingClientRect() : undefined;
    if (slips && !lies?.width) return;
    const to = lies ? { x: lies.x - at.x, y: lies.y - at.y, w: lies.width, h: lies.height } : onBoard(s, shown.outcome === 'stolen' ? lootAt(s, Math.min(8, i)) : s.house.vault[Math.min(i, s.house.vault.length - 1)]);
    const size = Math.max(to.w / s.w, to.h / s.h), dx = to.x + to.w / 2 - (s.w * size) / 2, dy = to.y + to.h / 2 - (s.h * size) / 2;
    const cut = (part: number, all: number) => `${Math.max(0, (1 - part / all) * 50)}%`;
    el.animate([
      { transform: 'none', clipPath: 'inset(0% 0%)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(${size})`, clipPath: `inset(${cut(to.h, s.h * size)} ${cut(to.w, s.w * size)})`, opacity: 1, offset: 0.94 },
      { transform: `translate(${dx}px, ${dy}px) scale(${size})`, clipPath: `inset(${cut(to.h, s.h * size)} ${cut(to.w, s.w * size)})`, opacity: 0 },
    ], { duration: slips ? 460 : 340, delay: shown.outcome === 'locked' ? 110 : 0, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'both' });
    if (shown.outcome === 'locked') say('barred', { after: 0.08 }); // the shutters meet, and then the bars of its window come down
    say('kept', { after: shown.outcome === 'locked' ? 0.4 : 0.3 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gone]);

  if (!known(card)) return null;
  const t = Object.fromEntries(Object.entries(CURTAIN).map(([name, ms]) => [`--${name}`, `${Math.round(ms * k)}ms`]));
  return (
    <div
      ref={own} className="scp-reveal" data-outcome={shown.outcome} data-ends={shown.missing ? '' : undefined} data-gone={gone ? '' : undefined} role="alert"
      style={{ ...t, '--k': k, '--late': `${burns ? Math.round(TORN_MS * k) : 0}ms`, '--from': `translate(${from.x}px, ${from.y}px) scale(${from.w / s.w}, ${from.h / s.h})` } as CSSProperties}
    >
      <div className="scp-reveal-back">
        <Painting className="scp-reveal-art" art={card.art} width={320} focus={focusOf(card)} />
        <Painting className="scp-reveal-art" art={card.art} width={1280} focus={focusOf(card)} />
      </div>
      <div className="scp-reveal-shade" />
      <div className="scp-reveal-flash" />
      {(['l', 'r'] as const).map((side) => <div key={side} className={`scp-tear scp-tear-${side}`}><Cloth power={greatPower(heat)} folds={GREAT.folds} seed={place + 1} small={GREAT.small} /></div>)}
      <Threads />
      {shown.outcome === 'locked' && <><div className="scp-bar scp-bar-t" /><div className="scp-bar scp-bar-b" /></>}
      {shown.pays > 0 && <Pouch had={shown.had} pays={shown.pays} spills={CURTAIN.spills * k} k={k} s={s} />}
      <div className="scp-reveal-words">
        {last && <span className="scp-reveal-last" data-way={mine}><Sign is={head.sign} /><b data-was={Math.max(0, before)}><span>{score}</span></b><i>/{target}</i></span>}
        <b className="scp-reveal-name">{card.name}</b>
        <div className="scp-reveal-came">
          <span className="scp-reveal-what" data-way={mine}>
            <Sign is={head.sign} not={head.not} />{head.word}
            {points && <i>+{shown.n}</i>}
            {!points && shown.n > 0 && <i><Sign is="burn" />−{shown.n}</i>}
            {!points && shown.pays > 0 && <i><Sign is="coin" />−{shown.pays}</i>}
            {shown.arrests && <i><Sign is="crew" />−1</i>}
          </span>
          {points && (shown.burns > 0 || shown.pays > 0) && (
            <span className="scp-reveal-what" data-way={wayOf('guards')}>
              {shown.burns > 0 && <i><Sign is="burn" />−{shown.burns}</i>}
              {shown.pays > 0 && <i><Sign is="coin" />−{shown.pays}</i>}
            </span>
          )}
          {shown.brings.map(({ side, what, n }) => (
            <span key={side + what} className="scp-reveal-what" data-way={wayOf(n > 0 ? side : side === 'guards' ? 'thieves' : 'guards')}>
              <Sign is={side === 'guards' ? 'site' : 'crew'} /><i><Sign is={what === 'money' ? 'coin' : 'card'} />{n > 0 ? '+' : '−'}{Math.abs(n)}</i>
            </span>
          ))}
        </div>
      </div>
      {shown.missing > 0 && <><Doom n={shown.missing} /><i className="scp-consumes" aria-hidden /></>}
      {mineBurn && <Torn hand={shown.hand} burned={shown.burned} s={s} k={k} find={find} />}
      {burns && !mineBurn && (
        <div className="scp-ashes">
          {shown.burned.map((id, i) => <span key={id} style={{ '--i': i } as CSSProperties}><Face id={id} card={find(id)} size="unit" /><Fire /></span>)}
        </div>
      )}
    </div>
  );
}

/** The edge of the fire that goes down a card, and what flies up from it. */
const EMBERS = [[12, -26, 0], [34, 18, 0.3], [55, -8, 0.12], [73, 30, 0.42], [90, -16, 0.22]];
export const Fire = () => <i className="scp-fire" aria-hidden>{EMBERS.map(([x, dx, at], i) => <i key={i} style={{ '--x': x, '--dx': dx, '--at': at } as CSSProperties} />)}</i>;

/** Cards that burn, or that are shown, outside a break-in's end. */
export function Spread({ cards, burning }: { cards: string[]; burning: boolean }) {
  const { board, table } = usePlay<Scp>(), after = (table.coming?.board ?? board) as Scp, ms = useRef(table.beatMs).current, missing = Number(table.beat?.missing ?? 0), by = table.beat?.by_card as string | null | undefined;
  const ends = useRef({ missing, by }).current, cause = ends.by ? after.cards[ends.by] ?? board.cards[ends.by] : undefined, k = part(ms, 'burning');
  useEffect(() => {
    if (ends.missing) say('doom', { after: ((still() ? 0 : CURTAIN.dooms) * k) / 1000 });
    // Once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (ends.missing) return ( // a card the guards played has burned them out: it stands there, and beside it what there was to burn
    <div className="scp-spread" data-ends="" data-burning="" style={{ '--k': k, '--long': `${Math.min(ms, 800)}ms`, '--row': 3, ...Object.fromEntries((['searches', 'dooms', 'takes'] as const).map((name) => [`--${name}`, `${Math.round(CURTAIN[name] * k)}ms`])), '--late': '0ms' } as CSSProperties}>
      {known(cause) && <b className="scp-doomed-by"><Face id={ends.by!} card={cause} size="hand" /></b>}
      {cards.map((id, i) => <span key={id} style={{ '--i': i } as CSSProperties}><Face id={id} card={after.cards[id] ?? board.cards[id]} size="unit" /><Fire /></span>)}
      <Doom n={ends.missing} /><i className="scp-consumes" aria-hidden />
    </div>
  );
  return (
    <div className="scp-spread" data-burning={burning ? '' : undefined} style={{ '--long': `${ms}ms`, '--row': cards.length > 6 ? 4 : 3 } as CSSProperties}>
      {cards.map((id, i) => <span key={id} style={{ '--i': i } as CSSProperties}><Face id={id} card={after.cards[id] ?? board.cards[id]} size="unit" />{burning && <Fire />}</span>)}
    </div>
  );
}
