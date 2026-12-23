/** What happens inside a move, one thing after another: a coin, a blow, a Knock Out, a Prize card taken, the cards the other side shows. */
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { pic, usePlay } from '../../kit';
import { say } from '../../audio';
import { COMMON_MS, ENDS_MS, TURNED_MS, growthOf, usedAsItCame } from './arrive';
import { dust } from './Lands';
import { layers, painted } from './pictures';
import { END, HAUNT, acted, draw, stageOf, still, strikeOf, type Spot, type Strike } from './strikes';
import { Back, COLOURS, CONDITIONS, Coin, ConditionSign, Glyph } from './signs';
import type { PkBeat, PokemonBoard, Type } from './types';

const mid = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

const LASTS = 1150;
/** At the contact everything stands still for a moment, a great blow longer than a small one. */
export const holds = (n: number) => (n >= 150 ? 80 : n > 50 ? 60 : 40);
/** How hard a blow is, 0 to 1: what it does to the picture goes by this. */
export const weight = (n: number) => Math.min(1, n / 260);
/** When what is Knocked Out meets the ground (`pk-fall`, and `fall` in sound.ts). */
export const FELL_MS = 420;
const READ = 2600; // cards off the top of your deck, none of which you could take: nothing else shows what they were
const FOUND = 1900; // nothing was found: the same, in a few words

/** Cards laid out in the middle, where the one that is held up stands too. */
const LAID_OUT: ReadonlySet<PkBeat['kind']> = new Set(['look', 'find', 'recover', 'discard', 'mulligan', 'nothing']);

/** Each is drawn until it has run out, also when the next has begun; but only one lies in the middle at a time. */
export function Fx() {
  const { table } = usePlay<PokemonBoard>();
  const { coming, beat, beats, beatMs, shows, step, lookingBack, pace = COMMON_MS } = table;
  const [on, setOn] = useState<{ key: string; beat: PkBeat; ms: number }[]>([]);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useLayoutEffect(() => {
    if (!coming || !beat) return;
    const key = `${coming.n}.${beats.length}`;
    const one = beatMs / (beat.lasts ?? 1);
    const seen = beat as unknown as PkBeat;
    const ms = one * ((seen.kind === 'strike' && strikeOf(seen.name, seen.type).runs) || (beat.lasts ?? 1));
    setOn((was) => (was.some((x) => x.key === key) ? was : [...was.filter((x) => !LAID_OUT.has(seen.kind) || !LAID_OUT.has(x.beat.kind)), { key, beat: beat as unknown as PkBeat, ms }]));
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setOn((was) => was.filter((x) => x.key !== key));
    }, wins(seen) ? ms + ENDS_MS + 900 : Math.max(seen.kind === 'look' ? READ : seen.kind === 'nothing' ? FOUND : LASTS, ms * END));
    timers.current.add(timer);
  }, [coming, beat, beats.length]);
  const last = useRef(step);
  useLayoutEffect(() => { // an Ability that is used by one that has just evolved
    const was = last.current, use = step && usedAsItCame(step);
    last.current = step;
    if (!step || !was || !use || step.n !== was.n + 1 || lookingBack || step.undoes !== null || still()) return;
    const { comes, glows, stands, home } = growthOf(step.board.cards[use.by ?? '']), k = Math.min(pace / COMMON_MS, step.by === 'you' ? 1 : 9), key = `came ${step.n}`, ms = 0.32 * pace * (strikeOf(use.name, use.type).runs ?? 1);
    const after = (ms: number, then: () => void) => { const timer = setTimeout(() => { timers.current.delete(timer); then(); }, ms); timers.current.add(timer); };
    after((comes + glows + stands + home) * k, () => {
      setOn((all) => [...all, { key, beat: use, ms }]);
      say(`cast${use.type ?? 'Colorless'}`, { theirs: step.by === 'foe', pan: step.by === 'foe' ? 0.35 : -0.35 });
      after(ms * END, () => setOn((all) => all.filter((x) => x.key !== key)));
    });
  }, [step, lookingBack, pace]);
  const held = shows?.id;
  useLayoutEffect(() => {
    if (held) setOn((was) => (was.some((x) => LAID_OUT.has(x.beat.kind)) ? was.filter((x) => !LAID_OUT.has(x.beat.kind)) : was));
  }, [held]);
  useEffect(() => {
    const all = timers.current;
    return () => all.forEach(clearTimeout);
  }, []);
  return <div className="pk-fx" aria-hidden>{on.map((x) => <Happening key={x.key} beat={x.beat} ms={x.ms} />)}</div>;
}

const wins = (b: PkBeat) => !!b.last && b.seat === 'you';

function Happening({ beat, ms }: { beat: PkBeat; ms: number }): ReactNode {
  switch (beat.kind) {
    case 'strike': return <Struck beat={beat} strike={strikeOf(beat.name, beat.type)} ms={ms} />;
    case 'flip': return <Flip beat={beat} />;
    case 'damage': return <Blow beat={beat} />;
    case 'counters': return <>{beat.by && <Struck beat={{ ...beat, at: [beat.on!] }} strike={HAUNT} ms={260} />}<Said on={beat.on} words={`−${beat.n}`} way="hurt" type="Psychic" /></>;
    case 'poison': case 'burn': case 'recoil': return <Said on={beat.on} words={`−${beat.n}`} way="hurt" type={beat.kind === 'burn' ? 'Fire' : 'Psychic'} />;
    case 'heal': return <Said on={beat.on} words={`+${beat.n}`} way="heal" />;
    case 'status': return <Said on={beat.on} words={named(beat.status)} way="status" status={named(beat.status)} />;
    case 'shrug': case 'well': return <Said on={beat.on} words={`Not ${named(beat.status).toLowerCase()}`} way="heal" />;
    case 'ko': return <Fall beat={beat} />;
    case 'prize': return wins(beat) ? <Last beat={beat} ms={ms} /> : <Fly from={`pk:prizes:${beat.seat}`} to={`pk:hand:${beat.seat}`} beat={beat} big />;
    case 'draw': return <Fly from={`zone:${beat.seat}.deck`} to={`pk:hand:${beat.seat}`} beat={beat} />;
    case 'look': case 'find': case 'recover': case 'discard': case 'mulligan': return <Shown beat={beat} ms={ms} />;
    case 'nothing': return <Nothing beat={beat} />;
    default: return null;
  }
}

/** A search that finds nothing shows no cards: this is all there is to see of it. */
function Nothing({ beat }: { beat: PkBeat }) {
  return (
    <div className="pk-shown" data-kind="nothing">
      <small>{beat.name}</small>
      <div><Back /><strong>{beat.seat === 'foe' ? 'Finds nothing' : `Nothing in your ${beat.where === 'discard' ? 'discard pile' : 'deck'} fits`}</strong></div>
    </div>
  );
}

const named = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

function Flip({ beat }: { beat: PkBeat }) {
  return <div className="pk-flip"><Coin heads={!!beat.heads} /><b>{beat.heads ? 'Heads' : 'Tails'}</b></div>;
}

/** Where an element stands, once: what is drawn there does not follow it. */
function useSpot(key: string | undefined): { x: number; y: number; w: number; h: number } | null {
  const { el } = usePlay();
  const [spot, setSpot] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const r = key ? el(key)?.getBoundingClientRect() : undefined;
    if (r?.width) setSpot({ ...mid(r), w: r.width, h: r.height });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return spot;
}

/** How fast the light of a strike dies away: after 200 ms next to nothing is left. */
const FADES_MS = 75;
/** The light a blow of a type throws on a card: mostly the colour of its sign. */
const LIT: Partial<Record<Type, string>> = { Darkness: '#8a4dff', Colorless: '#ffe9c0', Metal: '#cfe2f5', Fighting: '#ff8a3c' };
const lightOf = (type: Type = 'Colorless') => LIT[type] ?? COLOURS[type];

/** An attack on its way: the Pokémon's card does what the attack is, and the rest of it is drawn over the table. It hits when `ms` is over. */
function Struck({ beat, strike, ms }: { beat: PkBeat; strike: Strike; ms: number }) {
  const { el, board } = usePlay<PokemonBoard>();
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const by = beat.by ? el(`thing:${beat.by}`) : null;
    const aims = beat.at?.length ? beat.at : [strike.over ? (board.you.active === beat.by || board.you.bench.includes(beat.by!) ? board.foe : board.you).active : beat.by];
    const at = aims.map((id) => el(`thing:${id}`)).filter((e): e is HTMLElement => !!e);
    const c = canvas.current?.getContext?.('2d');
    if (!by || !at.length || !c || still() || typeof by.animate !== 'function') return;
    const spots = [by, ...at].map((e): Spot => { const r = e.getBoundingClientRect(); return { ...mid(r), w: r.width, h: r.height }; });
    const [a, ...all] = spots;
    const stand = by.closest<HTMLElement>('.pk-front, .pk-spot') ?? by;
    stand.style.setProperty('z-index', '43', 'important'); // over the one it strikes; not one of the animated things: that would paint the card anew for every picture
    const over = () => { stand.style.removeProperty('z-index'); };
    const acts = by.animate(acted(strike.body, a, all[0]), { duration: ms * END });
    acts.finished.then(over, over);
    const hold = strike === HAUNT ? 0 : holds(beat.n ?? 0);
    const stop = [setTimeout(() => acts.playState === 'running' && acts.pause(), ms), setTimeout(() => acts.playState === 'paused' && acts.play(), ms + hold)];
    if (strike.bench) { // the ones behind it join in, one after another
      const side = [board.you, board.foe].find((s) => s.active === beat.by || s.bench.includes(beat.by!)) ?? board.foe;
      side.bench.forEach((id, i) => id !== beat.by && el(`thing:${id}`)?.animate(
        [{ transform: 'none' }, { transform: 'translateY(-22%) rotate(-3deg)' }, { transform: 'none' }], { duration: ms * 0.42, delay: i * ms * 0.13, easing: 'ease-in-out' }));
    }
    const stage = stageOf(a, all, window.innerWidth, window.innerHeight);
    const fine = Math.min(window.devicePixelRatio || 1, 1.5);
    c.canvas.width = stage.w * fine;
    c.canvas.height = stage.h * fine;
    Object.assign(c.canvas.style, { left: `${stage.x}px`, top: `${stage.y}px`, width: `${stage.w}px`, height: `${stage.h}px` });
    // What was light a moment ago still hangs in the air, large and soft: a quarter of the size is enough for it.
    const after = document.createElement('canvas'), late = after.getContext('2d')!, colour = strike.runs || strike === HAUNT ? undefined : strike.lit ?? lightOf(beat.type);
    after.width = Math.ceil(c.canvas.width / 4);
    after.height = Math.ceil(c.canvas.height / 4);
    const court = colour ? c.canvas.closest<HTMLElement>('.pk') : null;
    if (court) {
      court.dataset.struck = 'dark';
      court.style.setProperty('--pk-lit', colour!); // the number's star is lit by it too
    }
    const ends = () => {
      delete court?.dataset.struck;
      court?.style.removeProperty('--pk-lit');
    };
    const lights = [setTimeout(() => { if (court) court.dataset.struck = 'light'; }, ms * 1.25 + hold), setTimeout(ends, ms * 1.25 + hold + 300)];
    let frame = 0, seen = performance.now();
    const began = seen;
    const next = (now: number) => {
      const gone = Math.max(0, now - began);
      const t = (gone < ms ? gone : Math.max(ms, gone - hold)) / ms;
      c.setTransform(fine, 0, 0, fine, -stage.x * fine, -stage.y * fine);
      c.clearRect(stage.x, stage.y, stage.w, stage.h);
      if (t >= END) return;
      draw(strike, c, a, all, (beat.n ?? 0) / (beat.weak ? 2 : 1), t, colour);
      const stays = Math.exp(-Math.max(1, now - seen) / FADES_MS);
      seen = now;
      late.globalCompositeOperation = 'destination-in';
      late.fillStyle = `rgb(0 0 0 / ${stays})`;
      late.fillRect(0, 0, after.width, after.height);
      late.globalCompositeOperation = 'lighter';
      late.globalAlpha = 1 - stays;
      late.drawImage(c.canvas, 0, 0, after.width, after.height);
      late.globalAlpha = 1;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'destination-over'; // under what is there now
      c.drawImage(after, 0, 0, c.canvas.width, c.canvas.height);
      c.globalCompositeOperation = 'source-over';
      frame = requestAnimationFrame(next);
    };
    frame = requestAnimationFrame(next);
    return () => {
      cancelAnimationFrame(frame);
      stop.forEach(clearTimeout);
      lights.forEach(clearTimeout);
      ends();
      over();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <canvas ref={canvas} className="pk-struck" />;
}

/** It hits: for a moment nothing moves; then the target gives way in the direction of the blow, and the court with it when it was a great one. */
function Blow({ beat }: { beat: PkBeat }) {
  const { el, board } = usePlay<PokemonBoard>();
  const spot = useSpot(`thing:${beat.on}`), from = useSpot(`thing:${beat.by}`);
  const n = beat.n ?? 0, hard = weight(n);
  useLayoutEffect(() => {
    const by = beat.by ? el(`thing:${beat.by}`) : null;
    const on = beat.on ? el(`thing:${beat.on}`) : null;
    if (!by || !on || still() || typeof on.animate !== 'function') return;
    const away = mid(on.getBoundingClientRect()).x >= mid(by.getBoundingClientRect()).x ? 1 : -1;
    const hold = n ? holds(n) : 0, far = n ? 9 + 34 * hard : 4, all = hold + 300 + 160 * hard;
    const at = (ms: number) => ms / all;
    const struck = `translate(${away * 3}px, 0) scale(${1 - 0.03 * hard}, ${1 + 0.02 * hard})`;
    on.animate([
      { transform: struck, filter: n ? `brightness(${1.7 + hard})` : 'none' },
      { transform: struck, filter: n ? `brightness(${1.7 + hard})` : 'none', offset: at(hold), easing: 'cubic-bezier(.1,.8,.3,1)' },
      { transform: `translate(${away * far}px, ${3 * hard}px) rotate(${away * (1.5 + 5 * hard)}deg)`, filter: 'none', offset: at(hold + 90) },
      { transform: `translate(${-away * far * 0.28}px, 0) rotate(${-away * hard}deg)`, offset: at(hold + 90) + (1 - at(hold + 90)) * 0.5 },
      { transform: 'none' },
    ], { duration: all, easing: 'ease-in-out' });
    if (hard > 0.42) {
      const jolt = 11 * hard;
      // Each by itself and not the court as one: that would put the two that fight under the dark that lies round them.
      for (const part of on.closest('.pk')?.querySelector('.pk-field')?.children ?? []) part.animate(
        [{ translate: '0 0' }, { translate: `${away * jolt}px ${jolt * 0.4}px` }, { translate: `${-away * jolt * 0.6}px ${-jolt * 0.3}px` }, { translate: `${away * jolt * 0.3}px 0` }, { translate: '0 0' }],
        { duration: 300, delay: hold, easing: 'ease-out' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!spot) return null;
  if (!n) return <Guarded at={spot} type={beat.type ?? 'Colorless'} side={from && from.x > spot.x ? 1 : -1} />;
  const yours = !!beat.on && (beat.on === board.you.active || board.you.bench.includes(beat.on));
  return (
    <>
      {yours && n > 50 && !still() && <i className="pk-ow" style={{ '--hard': hard } as CSSProperties} />}
      <Burst at={spot} type={beat.type ?? 'Colorless'} words={`${n}`} hard={hard} note={beat.weak && n ? '×2' : undefined} />
    </>
  );
}

/** Nothing gets through: a pane stands before the card for a moment, and what came glances off it to the side it came from. */
function Guarded({ at, type, side }: { at: { x: number; y: number; w: number; h: number }; type: Type; side: 1 | -1 }) {
  return (
    <div className="pk-burst pk-guard" style={{ left: at.x, top: at.y, '--w': `${at.w}px`, '--h': `${at.h}px`, '--side': side, '--big': 0.62, '--bead': COLOURS[type], '--late': '0s' } as CSSProperties}>
      <u className="pk-pane" />
      <u className="pk-wave" /><u className="pk-wave" style={{ animationDelay: '.09s' }} />
      {Array.from({ length: 7 }, (_, i) => <i key={i} style={{ '--dx': side * (0.75 + ((i * 37) % 10) / 14), '--dy': (i - 3) * 0.22, '--s': 0.55 + ((i * 53) % 10) / 20, '--r': `${(i * 71) % 180}deg` } as CSSProperties}><Glyph type={type} /></i>)}
      <b>0</b>
    </div>
  );
}

function Burst({ at, type, words, note, hard = 0.4, late = 0 }: { at: { x: number; y: number; w: number }; type: Type; words: string; note?: string; hard?: number; late?: number }) {
  const own = `pk${useId().replace(/\W/g, '')}`;
  const parts = useMemo(() => Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2 + (i % 3) * 0.2;
    const far = 0.55 + ((i * 37) % 10) / 16;
    return { dx: Math.cos(a) * far, dy: Math.sin(a) * far, s: 0.7 + ((i * 53) % 10) / 12, r: (i * 71) % 180 };
  }), []);
  return (
    <div className="pk-burst" style={{ left: at.x, top: at.y, '--w': `${at.w}px`, '--big': 0.62 + 0.72 * hard, '--bead': COLOURS[type], animationDelay: `${late}s`, '--late': `${late}s` } as CSSProperties}>
      <svg viewBox="-100 -100 200 200" className="pk-star">
        <defs>
          {([['far', 0.95, `var(--pk-lit, ${lightOf(type)})`], ['near', 1, '#fff']] as const).map(([name, solid, colour]) => (
            <radialGradient key={name} id={`${own}${name}`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={name === 'far' ? 98 : 74}>
              <stop offset=".45" style={{ stopColor: colour }} stopOpacity={solid} /><stop offset="1" style={{ stopColor: colour }} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>
        <path d={star(12, 98, 50)} fill={`url(#${own}far)`} /><path d={star(12, 74, 34)} fill={`url(#${own}near)`} />
      </svg>
      {parts.map((p, i) => <i key={i} style={{ '--dx': p.dx, '--dy': p.dy, '--s': p.s, '--r': `${p.r}deg` } as CSSProperties}><Glyph type={type} /></i>)}
      <b>{words}{note && <em>{note}</em>}</b>
    </div>
  );
}

function star(points: number, out: number, into: number): string {
  return `M${Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 ? into : out * (i % 4 ? 0.82 : 1);
    const a = (i / (points * 2)) * Math.PI * 2;
    return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }).join('L')}Z`;
}

function Said({ on, words, way, type, status }: { on?: string; words: string; way: string; type?: Type; status?: string }) {
  const spot = useSpot(`thing:${on}`);
  if (!spot) return null;
  return (
    <div className="pk-said" data-way={way} style={{ left: spot.x, top: spot.y, '--bead': type ? COLOURS[type] : CONDITIONS[status ?? '']?.colour } as CSSProperties}>
      {status && <i><ConditionSign name={status} /></i>}{words}
    </div>
  );
}

/** Knocked Out: the card tips over (`pk-fall`) and meets the ground, and only then it says so. */
function Fall({ beat }: { beat: PkBeat }) {
  const spot = useSpot(`thing:${beat.on}`);
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (spot && box.current && !still()) dust(box.current, { x: spot.x, y: spot.y + spot.h * 0.46 }, spot.w * 1.25, FELL_MS);
  }, [spot]);
  if (!spot) return null;
  return <div ref={box} className="pk-fell"><div className="pk-out" style={{ left: spot.x, top: spot.y }}>KO</div></div>;
}

/** The face of a card that is shown for a moment; what has come of its picture is there at once. */
const Seen = ({ art, name = '' }: { art: string; name?: string }) => <img src={pic(art, 200)} alt={name} style={{ backgroundImage: layers(painted(art, 200)) }} />;

/** Cards that go from one place to another, their backs up unless they may be seen. With less motion a Prize card lies in the middle meanwhile. */
function Fly({ from, to, beat, big = false }: { from: string; to: string; beat: PkBeat; big?: boolean }) {
  const { el } = usePlay();
  const box = useRef<HTMLDivElement>(null);
  const cards = Array.from({ length: Math.min(beat.n ?? 1, 7) }, (_, i) => beat.arts?.[i] ?? null);
  useLayoutEffect(() => {
    const a = el(from)?.getBoundingClientRect();
    const b = el(to)?.getBoundingClientRect();
    if (!a || !b || !box.current) return;
    const p = mid(a);
    const q = mid(b);
    const centre = { x: window.innerWidth / 2, y: window.innerHeight * 0.42 };
    [...box.current.children].forEach((card, i, all) => {
      if (typeof card.animate !== 'function') return;
      const side = (i - (all.length - 1) / 2) * 60;
      const lies = { transform: `translate(${centre.x + side * 2.6}px, ${centre.y}px) translate(-50%, -50%) scale(1.15)` };
      const steps: Keyframe[] = still() ? [lies, lies] : big
        ? [{ transform: `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) scale(.35)`, opacity: 1 },
          { transform: `translate(${centre.x + side * 2.6}px, ${centre.y}px) translate(-50%, -50%) scale(1.15)`, opacity: 1, offset: 0.45 },
          { transform: `translate(${centre.x + side * 2.6}px, ${centre.y}px) translate(-50%, -50%) scale(1.15)`, opacity: 1, offset: 0.7 },
          { transform: `translate(${q.x + side * 0.4}px, ${q.y}px) translate(-50%, -50%) scale(.52)`, opacity: 1, offset: 0.96 },
          { transform: `translate(${q.x + side * 0.4}px, ${q.y}px) translate(-50%, -50%) scale(.5)`, opacity: 0 }]
        : [{ transform: `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) scale(.45)`, opacity: 1 },
          { transform: `translate(${q.x + side * 0.4}px, ${q.y}px) translate(-50%, -50%) scale(.42)`, opacity: 1, offset: 0.92 },
          { transform: `translate(${q.x + side * 0.4}px, ${q.y}px) translate(-50%, -50%) scale(.4)`, opacity: 0 }];
      card.animate(steps, { duration: big ? 900 : 420, delay: i * (big ? 90 : 45), easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (still() && !big) return null; // the piles and the hand say it
  return <div ref={box} className="pk-flying">{cards.map((art, i) => <div key={i}>{art ? <Seen art={art} /> : <Back />}</div>)}</div>;
}

const PAPER = ['#ffcb1f', '#e2352b', '#2458b8', '#3c9f48', '#ffffff'];
/** Coloured paper thrown up from the middle of the court for who has won: it opens over all of it and comes down. */
export const Cheer = ({ after = 0 }: { after?: number }) => (
  <div className="pk-cheer" aria-hidden>
    {Array.from({ length: 60 }, (_, i) => {
      const way = i * 2.4, far = 0.3 + ((i * 37) % 46) / 62;
      return <i key={i} style={{ '--dx': `${Math.cos(way) * far * 52}vw`, '--dy': `${Math.sin(way) * far * 40 - 10}vh`, '--turn': `${(i * 71) % 360}deg`, '--s': 0.75 + ((i * 53) % 10) / 14, '--colour': PAPER[i % PAPER.length], '--late': `${after + (i % 5) * 18}ms` } as CSSProperties} />;
    })}
  </div>
);

/** Your last Prize card wins the match: it comes up large over the court, turns over there, and stands in the light until the page of the end has come. */
function Last({ beat, ms }: { beat: PkBeat; ms: number }) {
  const { el } = usePlay();
  const card = useRef<HTMLDivElement>(null);
  const [goes, setGoes] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setGoes(true), ms + ENDS_MS + 40);
    return () => clearTimeout(timer);
  }, [ms]);
  const arts = beat.arts ?? [], art = arts[arts.length - 1], others = Math.max(0, (beat.n ?? 1) - 1);
  useLayoutEffect(() => {
    const lay = el('pk:prizes:you')?.firstElementChild?.getBoundingClientRect(), box = card.current, r = box?.parentElement?.getBoundingClientRect();
    if (!lay?.width || !box || !r) return;
    const a = mid(lay);
    box.style.setProperty('--dx', `${a.x - r.left}px`);
    box.style.setProperty('--dy', `${a.y - r.top}px`);
    box.style.setProperty('--small', `${lay.width / box.offsetWidth}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      {others > 0 && <Fly from="pk:prizes:you" to="pk:hand:you" beat={{ ...beat, n: others, arts: arts.slice(0, others) }} />}
      <div className="pk-last" data-goes={goes ? '' : undefined}>
        {!still() && <><i className="pk-last-dim" /><i className="pk-last-rays" /><Cheer after={TURNED_MS} /></>}
        <div className="pk-last-at"><div ref={card} className="pk-last-card"><Back />{art ? <Seen art={art} /> : <Back />}<u /></div></div>
      </div>
    </>
  );
}

/** Where cards the other side lays open come from, and where they go. */
const WAYS: Partial<Record<PkBeat['kind'], readonly [from: string, to: string]>> = {
  find: ['zone:foe.deck', 'pk:hand:foe'], recover: ['zone:foe.discard', 'pk:hand:foe'], discard: ['pk:hand:foe', 'zone:foe.discard'],
};

/** Cards the other side takes, shows or throws away: laid open between the two for a moment, on their way from where they were to where they go. */
function Shown({ beat, ms }: { beat: PkBeat; ms: number }) {
  const { el } = usePlay();
  const row = useRef<HTMLDivElement>(null);
  const way = beat.seat === 'foe' && !still() ? WAYS[beat.kind] : undefined;
  const word = { look: beat.missed ? 'The top of your deck: nothing to take' : 'The top of your deck', find: 'Takes', recover: 'Takes back', discard: 'Throws away', mulligan: 'No Basic Pokémon: seven new cards' }[beat.kind as 'find'];
  const arts = beat.arts ?? [];
  useLayoutEffect(() => {
    const from = way && el(way[0])?.getBoundingClientRect(), to = way && el(way[1])?.getBoundingClientRect();
    if (!from?.width || !to?.width || !row.current) return;
    for (const [i, card] of [...row.current.children].entries()) {
      const r = card.getBoundingClientRect(), a = mid(from), b = mid(r), c = mid(to);
      if (!r.width || typeof card.animate !== 'function') continue;
      const all = Math.max(700, ms - 20), at = (t: number) => Math.min(1, (t + i * 45) / all);
      card.animate([
        { transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${from.height / r.height > 1 ? 0.4 : Math.max(0.2, Math.min(0.5, from.height / r.height))}) rotateY(80deg)`, opacity: 0, easing: 'ease-out' },
        { opacity: 1, offset: at(60) },
        { transform: 'translate(0, 5px) scale(1.04)', offset: at(250), easing: 'ease-in-out' },
        { transform: 'none', opacity: 1, offset: 1 - 270 / all, easing: 'cubic-bezier(.55, 0, .8, .45)' },
        { opacity: 1, offset: 0.97 },
        { transform: `translate(${c.x - b.x}px, ${c.y - b.y}px) scale(.38)`, opacity: 0 },
      ], { duration: all, fill: 'both' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="pk-shown" data-kind={beat.kind} data-way={way && ''}>
      {!way && <small>{word}</small>}
      <div ref={row}>{arts.length ? arts.map((a, i) => <Seen key={i} art={a} name={beat.names?.[i]} />) : Array.from({ length: beat.n ?? 1 }, (_, i) => <Back key={i} />)}</div>
    </div>
  );
}
