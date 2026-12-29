/** What happens inside a move, one thing after another: a coin, a blow, a Knock Out, a Prize card taken, the cards the other side shows. */
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { pic, usePlay } from '../../kit';
import { say } from '../../audio';
import { COMMON_MS, ENDS_MS, TURNED_MS, growthOf, usedAsItCame } from './arrive';
import { dealtAgain, striker } from './beat';
import { calm, calmly, lane, linger } from './aside';
import { Shatters, hitBy } from './Breaks';
import { layers, painted } from './pictures';
import { END, HAUNT, acted, draw, lightOf, stageOf, still, strikeOf, type Spot, type Strike } from './strikes';
import { Back, COLOURS, CONDITIONS, Coin, ConditionSign, Glyph, WeakSign } from './signs';
import type { PkBeat, PokemonBoard, Type } from './types';

const mid = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

const LASTS = 1150;
/** At the contact everything stands still for a moment, a great blow longer than a small one. */
export const holds = (n: number) => (n >= 150 ? 80 : n > 50 ? 60 : 40);
/** How hard a blow is, 0 to 1: what it does to the picture goes by this. */
export const weight = (n: number) => Math.min(1, n / 260);
const READ = 2600; // cards off the top of your deck, none of which you could take: nothing else shows what they were
const VOLLEY_MS = 340; // all six of Phantom Dive in the air
const WARD_MS = 1100; // the shield of the one that lets nothing through
const FOUND = 1900; // they found nothing: a few words. What you looked for yourself is a whole line and stays as long as cards do: it was gone before it was read (2026-12-29)

/** Cards laid out in the middle, where the one that is held up stands too, or a first hand on the side of whoever had it. What they take and throw away goes by beside it. */
const LAID_OUT: ReadonlySet<PkBeat['kind']> = new Set(['look', 'mulligan', 'nothing']);

/** Each is drawn until it has run out, also when the next has begun; but only one lies in one place at a time, and of what one of theirs pays or gets back only the last is read. */
export function Fx() {
  const { table, board, laid, laying } = usePlay<PokemonBoard>();
  const { coming, beat, beats, beatMs, shows, step, steps, lookingBack, pace = COMMON_MS } = table;
  const [on, setOn] = useState<{ key: string; beat: PkBeat; ms: number }[]>([]);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  // Damage counters that you have laid out leave together, as you say so. The rules take them one by one, and each Hit Point goes with its own.
  const leaves = !!laying?.going && !!board.ask?.lay?.each, left = useRef(0);
  useLayoutEffect(() => {
    if (!leaves) return;
    left.current = [...laid.values()].reduce((sum, n) => sum + n, 0);
    const key = `volley ${step?.n}`, by = board.you.active ?? undefined;
    setOn((was) => [...was, { key, beat: { kind: 'volley', by, at: [...laid.keys()], ns: [...laid.values()].map((n) => 10 * n) }, ms: VOLLEY_MS }]);
    const timer = setTimeout(() => { timers.current.delete(timer); setOn((was) => was.filter((x) => x.key !== key)); }, LASTS);
    timers.current.add(timer);
  }, [leaves]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (!coming || !beat) return;
    if (beat.kind === 'counters' && beat.by && left.current > 0) { left.current--; return; }
    if (beat.kind === 'nothing' && beat.seat === 'foe' && beats.some((b) => b.kind === 'find')) return; // half of what Arven looks for: what was found has just been seen, and the line above says the rest
    const key = `${coming.n}.${beats.length}`;
    const one = beatMs / (beat.lasts ?? 1);
    const told = beat as unknown as PkBeat, seen = told.kind === 'strike' ? { ...told, by: striker(steps ?? [], coming, told) } : told;
    const ms = one * ((seen.kind === 'strike' && strikeOf(seen.name, seen.type).runs) || (beat.lasts ?? 1));
    setOn((was) => (was.some((x) => x.key === key) ? was : [...was.filter((x) => !(LAID_OUT.has(seen.kind) && LAID_OUT.has(x.beat.kind) && !(seen.kind === 'mulligan' && x.beat.kind === 'mulligan' && seen.seat !== x.beat.seat)) && !(seen.aside && seen.on && x.beat.aside && x.beat.on === seen.on)), { key, beat: seen, ms }]));
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setOn((was) => was.filter((x) => x.key !== key));
    }, decides(seen) ? ms + ENDS_MS + 900 : Math.max(seen.kind === 'look' || seen.kind === 'mulligan' ? READ : seen.kind === 'nothing' ? (seen.seat === 'foe' ? FOUND : READ) : LASTS, ms * END));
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
  return <div className="pk-fx" aria-hidden>{on.map((x) => <Happening key={x.key} beat={x.beat} ms={x.ms} told={!x.key.startsWith(`${coming?.n}.`)} />)}</div>;
}

/** The match goes with this Prize card. With less motion theirs is one like any other. */
const decides = (b: PkBeat) => !!b.last && (b.seat === 'you' || !still());

/** `told`: the board has gone on, by itself or because somebody pressed. */
function Happening({ beat, ms, told }: { beat: PkBeat; ms: number; told: boolean }): ReactNode {
  switch (beat.kind) {
    case 'strike': return <Struck beat={beat} strike={beat.aside ? calm(strikeOf(beat.name, beat.type)) : strikeOf(beat.name, beat.type)} ms={ms} />;
    case 'flip': return <Flip beat={beat} />;
    case 'damage': return <Blow beat={beat} />;
    case 'counters': return beat.struck_by ? <Blow beat={{ ...beat, by: beat.struck_by }} /> : <>{beat.by && <Struck beat={{ ...beat, at: [beat.on!] }} strike={HAUNT} ms={260} />}<Said on={beat.on} words={`−${beat.n}`} way="hurt" type="Psychic" aside={beat.aside} /></>;
    case 'volley': return <><Struck beat={beat} strike={HAUNT} ms={ms} />{beat.at!.map((id, i) => <Said key={id} on={id} words={`−${beat.ns![i]}`} way="hurt" type="Psychic" />)}</>;
    case 'poison': case 'burn': case 'recoil': return <Said on={beat.on} words={`−${beat.n}`} way="hurt" type={beat.kind === 'burn' ? 'Fire' : 'Psychic'} />;
    case 'heal': return <Said on={beat.on} words={`+${beat.n}`} way="heal" aside={beat.aside} />;
    case 'status': return <Said on={beat.on} words={named(beat.status)} way="status" status={named(beat.status)} />;
    case 'shrug': case 'well': return <Said on={beat.on} words={`Not ${named(beat.status).toLowerCase()}`} way="heal" />;
    case 'ko': return <Fall beat={beat} />;
    case 'prize': return decides(beat) ? (beat.seat === 'you' ? <Last beat={beat} ms={ms} /> : <Lost beat={beat} />) : <Fly from={`pk:prizes:${beat.seat}`} to={`pk:hand:${beat.seat}`} beat={beat} big />;
    case 'draw': case 'find': case 'recover': case 'discard': return <Passes beat={beat} ms={ms} />;
    case 'look': case 'mulligan': return <Shown beat={beat} told={told} />;
    case 'nothing': return <Nothing beat={beat} />;
    default: return null;
  }
}

/** A search that finds nothing shows no cards: this is all there is to see of it. */
function Nothing({ beat }: { beat: PkBeat }) {
  return (
    <div className="pk-shown" data-kind="nothing" data-yours={beat.seat === 'foe' ? undefined : ''}>
      <small>{beat.lacks ? `For ${beat.lacks}` : (beat.seat === 'you' && beat.sought) || beat.name /* Arven had found an Item: "Nothing in your deck fits" was said of the Tool (2026-12-28) */}</small>
      <div><Back /><strong>{beat.seat === 'foe' ? 'Finds nothing' : `None in your ${beat.where === 'discard' ? 'discard pile' : 'deck'}`}</strong></div>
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
    const front = board.foe.active, small = (e: HTMLElement, s: Spot) => (beat.aside && e.dataset.thing === front ? calmly(s, !!beat.at?.length) : s);
    const spots = [by, ...at].map((e): Spot => { const r = e.getBoundingClientRect(); return small(e, { ...mid(r), w: r.width, h: r.height }); });
    const [a, ...all] = spots;
    const stand = by.closest<HTMLElement>('.pk-front, .pk-spot') ?? by;
    if (!beat.aside) stand.dataset.acts = ''; // over the one it strikes; not one of the animated things: that would paint the card anew for every picture
    const over = () => { delete stand.dataset.acts; };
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
    const after = document.createElement('canvas'), late = after.getContext('2d')!, colour = strike.runs || beat.aside || strike === HAUNT ? undefined : strike.lit ?? lightOf(beat.type);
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
  if (!n) return <>{beat.held && <Ward by={beat.held} on={beat.on!} />}<Guarded at={spot} type={beat.type ?? 'Colorless'} side={from && from.x > spot.x ? 1 : -1} /></>;
  const yours = !!beat.on && (beat.on === board.you.active || board.you.bench.includes(beat.on));
  return (
    <>
      {yours && n > 50 && !still() && <i className="pk-ow" style={{ '--hard': hard } as CSSProperties} />}
      <Burst at={spot} type={beat.type ?? 'Colorless'} words={`${n}`} hard={hard} weak={beat.weak} />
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

const SHIELD = 'M50 4C62 13 77 17 92 17V50C92 77 74 95 50 106C26 95 8 77 8 50V17C23 17 38 13 50 4Z';
/** The Pokémon that let nothing through comes forward with a great shield before it. Where it stands before others, its veil spreads from it over all of them. */
function Ward({ by, on }: { by: string; on: string }) {
  const { el, card } = usePlay<PokemonBoard>(), own = `pk${useId().replace(/\W/g, '')}`;
  const at = useSpot(`thing:${by}`), colour = COLOURS[card(by)?.type ?? 'Colorless'];
  const [veil, setVeil] = useState<CSSProperties | null>(null);
  useLayoutEffect(() => {
    const it = el(`thing:${by}`), r = it?.getBoundingClientRect();
    if (!it || !r?.width) return;
    if (!still() && typeof it.animate === 'function') it.animate([{ scale: 1 }, { scale: 1.16, offset: 0.16 }, { scale: 1.16, offset: 0.72 }, { scale: 1 }], { duration: WARD_MS, easing: 'ease-out' });
    if (by === on) return;
    const all = [...it.closest('.pk-bench')?.querySelectorAll('.pk-mon:not([aria-hidden=true])') ?? []].map((e) => e.getBoundingClientRect()), EDGE = r.width * 0.12;
    const left = Math.min(...all.map((q) => q.left)) - EDGE, top = Math.min(...all.map((q) => q.top)) - EDGE;
    setVeil({ left, top, width: Math.max(...all.map((q) => q.right)) + EDGE - left, height: Math.max(...all.map((q) => q.bottom)) + EDGE - top, '--x': `${mid(r).x - left}px`, '--y': `${mid(r).y - top}px` } as CSSProperties);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!at) return null;
  return (
    <div className="pk-ward" style={{ '--ward': colour, '--lasts': `${WARD_MS}ms` } as CSSProperties}>
      {veil && <i className="pk-veil" style={veil} />}
      <svg viewBox="0 0 100 110" style={{ left: at.x, top: at.y, width: Math.max(at.w * (at.w > 200 ? 0.5 : 1), 56) }}>
        <defs><linearGradient id={own} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".48" stopColor={colour} stopOpacity=".85" /><stop offset="1" stopColor={colour} /></linearGradient></defs>
        <path d={SHIELD} fill={`url(#${own})`} stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
        <path d="M50 17C60 23 70 26 81 27V50C81 70 68 85 50 94Z" fill="#fff" opacity=".3" />
      </svg>
    </div>
  );
}

function Burst({ at, type, words, weak, hard = 0.4, late = 0 }: { at: { x: number; y: number; w: number }; type: Type; words: string; weak?: boolean; hard?: number; late?: number }) {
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
      <b>{words}{weak && <WeakSign />}</b>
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

/** `aside`: only they have to do with it, and it stands small under the number that goes down. */
function Said({ on, words, way, type, status, aside }: { on?: string; words: string; way: string; type?: Type; status?: string; aside?: boolean }) {
  const spot = useSpot(`thing:${on}`);
  if (!spot) return null;
  return (
    <div className="pk-said" data-way={way} data-aside={aside ? '' : undefined} style={{ left: spot.x, top: aside ? spot.y - spot.h / 2 : spot.y, '--bead': type ? COLOURS[type] : CONDITIONS[status ?? '']?.colour } as CSSProperties}>
      {status && <i><ConditionSign name={status} /></i>}{words}
    </div>
  );
}

/** Knocked Out: the card breaks (Breaks.tsx), and says so when the number of the blow has gone. */
function Fall({ beat }: { beat: PkBeat }) {
  const { board, table: { beats } } = usePlay<PokemonBoard>();
  const spot = useSpot(`thing:${beat.on}`), [was] = useState(() => ({ card: board.cards[beat.on!], ...hitBy(beats, beat.on!, board.cards[beat.on!]) })); // the board goes on meanwhile
  if (!spot || !was.card) return null;
  return <div className="pk-fell"><Shatters id={beat.on!} card={was.card} type={was.type} lit={was.lit} at={spot} /><div className="pk-out" data-great={(was.card.prizes ?? 1) > 1 ? '' : undefined} style={{ left: spot.x, top: spot.y, '--w': `${spot.w}px` } as CSSProperties}>KO</div></div>;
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

/** Their last Prize card goes to their hand like any other, and the light goes out but over the one that did it and your empty place: it is there that the match was
 * lost (the back of a card on black was the last one saw of it, 2026-12-29). */
function Lost({ beat }: { beat: PkBeat }) {
  const { board } = usePlay<PokemonBoard>(), by = useSpot(`thing:${board.foe.active}`), mine = useSpot('place:active');
  return (
    <>
      <Fly from="pk:prizes:foe" to="pk:hand:foe" beat={beat} big />
      {by && mine && !still() && <i className="pk-lost-night" style={{ '--x': `${(by.x + mine.x) / 2}px`, '--y': `${(by.y + mine.y) / 2 + by.h * 0.06}px`, '--rx': `${Math.abs(by.x - mine.x) * 0.5 + by.w * 0.72}px`, '--ry': `${by.h * 0.82}px` } as CSSProperties} />}
    </>
  );
}

/** Your last Prize card decides the match: it comes up large over the court, turns over with the light on it, and stands there until the last page has come. */
function Last({ beat, ms }: { beat: PkBeat; ms: number }) {
  const { el } = usePlay();
  const card = useRef<HTMLDivElement>(null);
  const [goes, setGoes] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setGoes(true), ms + ENDS_MS + 40);
    return () => clearTimeout(timer);
  }, [ms]);
  const who = 'you', arts = beat.arts ?? [], art = arts[arts.length - 1], others = Math.max(0, (beat.n ?? 1) - 1);
  useLayoutEffect(() => {
    const lay = el(`pk:prizes:${who}`)?.firstElementChild?.getBoundingClientRect(), box = card.current, r = box?.parentElement?.getBoundingClientRect();
    if (!lay?.width || !box || !r) return;
    const a = mid(lay);
    box.style.setProperty('--dx', `${a.x - r.left}px`);
    box.style.setProperty('--dy', `${a.y - r.top}px`);
    box.style.setProperty('--small', `${lay.width / box.offsetWidth}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      {others > 0 && <Fly from={`pk:prizes:${who}`} to={`pk:hand:${who}`} beat={{ ...beat, n: others, arts: arts.slice(0, others) }} />}
      <div className="pk-last" data-goes={goes ? '' : undefined}>
        {!still() && <><i className="pk-last-dim" /><i className="pk-last-rays" /><Cheer after={TURNED_MS} /></>}
        <div className="pk-last-at"><div ref={card} className="pk-last-card"><Back />{art ? <Seen art={art} /> : <Back />}<u /></div></div>
      </div>
    </>
  );
}

/** Where cards of theirs come from, and where they go. */
const WAYS: Partial<Record<PkBeat['kind'], readonly [from: string, to: string]>> = {
  draw: ['zone:foe.deck', 'pk:hand:foe'], find: ['zone:foe.deck', 'pk:hand:foe'], recover: ['zone:foe.discard', 'pk:hand:foe'], discard: ['pk:hand:foe', 'zone:foe.discard'],
};
const PASSES_MS = 640;

/** Cards the other side draws, takes or throws away: small, one after another, between their hand and their piles, open where they may be seen. With less motion they lie half way for as long. */
function Passes({ beat, ms }: { beat: PkBeat; ms: number }) {
  const { el } = usePlay();
  const box = useRef<HTMLDivElement>(null), way = WAYS[beat.kind]!, open = !!beat.arts?.length;
  const cards = Array.from({ length: Math.min(beat.n ?? beat.arts?.length ?? 1, 7) }, (_, i) => beat.arts?.[i] ?? null);
  useLayoutEffect(() => {
    const from = el(way[0])?.getBoundingClientRect(), to = el(way[1])?.getBoundingClientRect(), all = [...box.current?.children ?? []] as HTMLElement[];
    if (!from?.width || !to?.width || !all.length) return;
    const w = all[0].offsetWidth, front = document.querySelector('.pk-front[data-who=foe]')?.getBoundingClientRect(), top = el('zone:board')?.getBoundingClientRect().top ?? 0;
    const goes = lane(mid(from), mid(to), front, w / 2, top + all[0].offsetHeight / 2 + 4);
    const lasts = open ? Math.max(420, Math.min(PASSES_MS, ms * 1.9)) : 400, apart = Math.min(open ? 120 : 60, (LASTS - lasts) / all.length), hand = way[0] === 'pk:hand:foe';
    all.forEach((card, i) => {
      const lies = goes(0.5), put = (x: number, y: number) => `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      if (still()) { card.style.transform = put(lies.x + (i - (all.length - 1) / 2) * w * 0.5, lies.y); card.style.opacity = '1'; return; }
      if (typeof card.animate !== 'function') return;
      card.animate(Array.from({ length: 13 }, (_, k): Keyframe => {
        const t = k / 12, q = open ? linger(t) : t, { x, y } = goes(q), near = Math.sin(Math.PI * q);
        return { transform: `${put(x, y)} perspective(900px) rotateY(${open ? 86 * Math.max(0, 1 - t * (hand ? 5 : 3.5)) : 0}deg) scale(${0.46 + (open ? 0.54 : 0.14) * near})`, opacity: k === 0 && open ? 0 : k === 12 ? 0 : 1 };
      }), { duration: lasts, delay: i * apart, fill: 'both' });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (still() && !open) return null; // the piles and the hand say it
  return <div ref={box} className="pk-passes" data-kind={beat.kind}>{cards.map((art, i) => <div key={i}>{art ? <Seen art={art} name={beat.names?.[i]} /> : <Back />}</div>)}</div>;
}

/** Cards that nobody took lie open between the two for a moment, a first hand without a Basic where the new one will be held. */
function Shown({ beat, told }: { beat: PkBeat; told: boolean }) {
  const word = beat.kind === 'mulligan' ? `No Basic Pokémon: ${dealtAgain(beat)}` : beat.sought ?? (beat.missed ? 'The top of your deck: nothing to take' : 'The top of your deck');
  return (
    <div className="pk-shown" data-kind={beat.kind} data-seat={beat.seat} data-told={told ? '' : undefined}>
      <small>{word}</small>
      <div>{beat.arts?.length ? beat.arts.map((a, i) => <Seen key={i} art={a} name={beat.names?.[i]} />) : Array.from({ length: beat.n ?? 1 }, (_, i) => <Back key={i} />)}</div>
    </div>
  );
}
