/** The whole table. The two rows of creatures, the shadows one of them throws on the wall, the candles, the ghosts, and what lies by your hand. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Hand, Pile, Place, soon, usePlay } from '../../kit';
import { say } from '../../audio';
import { fromNow, still } from '../../kit/motion';
import type { BoardProps } from '../../module';
import type { Who } from '../../types';
import { Asked } from './Asked';
import { PASSES_MS, burning, forget, quickness, sideOf } from './beat';
import { Chooses } from './Chooses';
import { Chosen } from './Chosen';
import { Fx } from './Fx';
import { Ghosts } from './Ghosts';
import { LetsSay, useLets } from './Halves';
import { hasTheWall, keepsTheWall } from './keeps';
import { Kin, type Points } from './Kin';
import { PlanHere, at, u, usePlan, usePlanOfWindow } from './layout';
import { Candles, Night, PlaceOnWall, Room } from './Room';
import { Candle, Flame, Match, Wisp } from './signs';
import { Back, Slip } from './Slip';
import { strikesOf } from './strikes';
import { Tools } from './Tools';
import { BENCH, SIDES, foretold, known, type KinBoard } from './types';
import { Wall } from './Wall';
import { figuresOf, firstFigures, warm, warmPhotos } from './warm';

export function KinTable({ board }: BoardProps<KinBoard>) {
  const plan = usePlanOfWindow();
  const { aimed, sent, preview, table: { coming, beats, page, steps, over, lookingBack } } = usePlay<KinBoard>();
  const [dawns] = useState(() => steps.length < 2); // the candles are lit as the match begins
  const ended = lookingBack ? null : over;
  const won = ended ? (ended.won === null ? undefined : ended.won ? 'you' : 'foe') : undefined;
  const dark = SIDES.filter((w) => !board[w].candles), last = !!coming && SIDES.some((w) => !coming.board[w].candles) && beats.some((b) => /^(hurt|fall|candles)$/.test(b.kind));
  const room = useRef<HTMLDivElement>(null), lets = useLets(), match = page?.id;
  // "You win" stands over whom the blow is aimed at. One of the vast reaches up to the rail, and there it lay on the star with the damage (a new player on a phone, 2026-12-29): then it stands under the star.
  const wins = !!preview?.wins && !sent;
  useLayoutEffect(() => {
    if (!wins) return;
    const next = requestAnimationFrame(() => {
      const note = document.querySelector<HTMLElement>('.t-note[data-wins]'), star = room.current?.querySelector('.kin-being[data-front][data-who=foe] .kin-blow')?.getBoundingClientRect();
      if (!note || !star?.width) return;
      note.style.marginTop = '';
      const r = note.getBoundingClientRect();
      if (r.bottom > star.top && r.top < star.bottom && r.right > star.left && r.left < star.right) note.style.marginTop = `${star.bottom + 4 - r.top}px`;
    });
    return () => cancelAnimationFrame(next);
  }, [wins, preview?.move.id]);
  useLayoutEffect(() => forget, [match]);
  // One unit of the plan, also for what the frame draws over the board: the held card, a creature as it falls.
  useLayoutEffect(() => {
    const el = room.current;
    const top = el?.closest<HTMLElement>('.t-table');
    if (!el || !top) return;
    const measure = () => top.style.setProperty('--u', `${Math.min(el.clientWidth / plan.w, el.clientHeight / plan.h) || 1}px`);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [plan]);
  const seen = coming?.board ?? board; // theirs is on its way: its pictures are there when it comes
  useEffect(() => {
    const later = setTimeout(() => {
      if (!seen.you.front && !seen.you.bench.length) { // the way in is short: what comes after the first choice is fetched after it
        const first = [...(seen.you.hand ?? []), seen.foe.front].flatMap((id) => (id && seen.cards[id] ? [seen.cards[id]] : []));
        warm(first.flatMap(firstFigures));
        return warmPhotos(first, 280);
      }
      const cards = Object.values(seen.cards);
      warm(cards.flatMap(figuresOf));
      warmPhotos(cards, 280);
      const stand = SIDES.flatMap((w) => [seen[w].front, ...seen[w].bench]).flatMap((id) => (id && seen.cards[id] ? [seen.cards[id]] : []));
      soon(strikesOf(stand)); // who stands there can strike next
      soon(strikesOf(cards), 'later');
    }, dawns && steps.length < 2 ? 900 : 0);
    return () => clearTimeout(later);
  }, [seen, dawns, steps.length]);
  // What they are about to hold up, and what may be read in the hand and on the table, large.
  useEffect(() => {
    warmPhotos(steps.slice(-20).filter((s) => s.by === 'foe' && s.source && /^(open|play|lay|power)$/.test(s.kind)).map((s) => s.board.cards[s.source!]), 480);
    if (!seen.you.front) return;
    const later = setTimeout(() => warmPhotos([...(seen.you.hand ?? []), ...SIDES.flatMap((w) => [seen[w].front, ...seen[w].bench])].map((id) => (id ? seen.cards[id] : undefined)), 480), 1500);
    return () => clearTimeout(later);
  }, [steps, seen]);
  return (
    <PlanHere.Provider value={plan}>
      <div ref={room} className="kin" data-own-blow="" data-own-spent="" data-own-light="" data-wide={plan.wide ? '' : undefined} data-whose={board.whose} data-turn={board.turn_of ?? board.whose} data-dawns={dawns ? '' : undefined} data-won={won} data-over={ended ? '' : undefined} data-dark={dark.join(' ') || undefined} data-last={last ? '' : undefined} data-asks={board.deciding ?? undefined}
        data-lets={lets} data-aims={aimed?.kind} data-strikes={coming?.kind === 'attack' || (sent && preview?.move.kind === 'attack') ? '' : undefined} data-does={coming ? `${coming.by} ${coming.kind}` : undefined} data-beats={beats.length ? '' : undefined} data-held-up={coming?.by === 'you' && beats.some((b) => b.shows) ? 'found' : coming?.by === 'you' && !page?.watch ? 'never' : beats.some((b) => b.comes || b.kind === 'place' || (b.burnsOn && !still())) ? 'left' : beats.some((b) => /^(fall|candles)$/.test(b.kind)) ? 'spent' : undefined}><On board={board} /></div>
    </PlanHere.Provider>
  );
}

/** Whose shadows are on each side's part of the wall. */
function useShown(board: KinBoard, pointed: string | null): Record<Who, string | null> {
  const { hold, aim, aimed, looking, preview, table } = usePlay<KinBoard>();
  const fed = [aim, hold?.picked[0], aimed?.placement && `place:${aimed.placement}`].find((s) => s?.startsWith('place:mouth_'))?.slice('place:mouth_'.length) ?? null;
  const taking = aim?.startsWith('thing:') ? aim.slice('thing:'.length) : aim?.startsWith('place:on_') ? aim.slice('place:on_'.length) : null; // a charm over it
  const kept = keepsTheWall(table), now = { rests: table.yours, meant: [fed, taking, hold?.source], pointed };
  // Who begins is chosen by what becomes of him: before anybody stands there the wall is his whom one looks at (a new player, 2026-12-27).
  const begins = board.deciding === 'open' && !board.you.front ? [hold?.source, aimed?.source, preview?.move.source, looking?.id].find((id) => id && board.you.hand?.includes(id) && foretold(board.cards[id], board.cards).length) : null;
  return { you: begins ?? hasTheWall(board, 'you', kept.you, now), foe: hasTheWall(board, 'foe', kept.foe, now) };
}

const ON_ITS_WAY = 2500; // ms; it was 1200, and who thought on the way read of another's shadow (a new player, 2026-12-29)

/** The creature pointed at. It stays so for a moment after the pointer has left it, which may be on its way to a shadow to read it.
 * When somebody comes to the front of its side that is over: the pointer still lies where the last blow, or your own hand, has left it, and for as
 * long as he walked the wall went to whoever he took the place of (2026-12-23). It has a say again once it moves. */
function usePointed(board: KinBoard): [string | null, Points] {
  const { pointer } = usePlay();
  const frontOf = (id: string) => { const who = sideOf(board, id); return who && board[who].front; };
  const [on, set] = useState<{ id: string; front: string | null } | null>(null);
  const leaves = useRef<ReturnType<typeof setTimeout>>(undefined);
  const now = useRef(frontOf), lies = useRef<{ x: number; y: number } | null>(null);
  const [mine, theirs] = [board.you.front, board.foe.front], were = useRef([mine, theirs]);
  useLayoutEffect(() => {
    now.current = frontOf;
    if (were.current[0] !== mine || were.current[1] !== theirs) lies.current = { ...pointer.current };
    were.current = [mine, theirs];
  });
  const point = useCallback<Points>((id, at) => {
    clearTimeout(leaves.current);
    if (!id) leaves.current = setTimeout(() => set(null), ON_ITS_WAY);
    else if (!lies.current || Math.hypot(at.clientX - lies.current.x, at.clientY - lies.current.y) > 1) {
      lies.current = null;
      set({ id, front: now.current(id) });
    }
  }, []);
  useEffect(() => () => clearTimeout(leaves.current), []);
  return [on && on.front === frontOf(on.id) ? on.id : null, point];
}

function On({ board }: { board: KinBoard }) {
  const { marked, pointer } = usePlay<KinBoard>(), up = marked?.source ?? null;
  useEffect(() => { if (up && pointer.current.touch) say('lift'); }, [up, pointer]); // a mouse has heard it as it came
  const [pointed, point] = usePointed(board);
  const shown = useShown(board, pointed);
  return (
    <>
      <Room board={board} />
      {SIDES.map((who) => <Wall key={who} who={who} id={shown[who]} onPoint={point} />)}
      <PlaceOnWall board={board} />
      {SIDES.map((who) => <Candles key={who} who={who} board={board} />)}
      {SIDES.map((who) => <Ghosts key={who} who={who} />)}
      {SIDES.map((who) => <Creatures key={who} who={who} board={board} onPoint={point} />)}
      <Pins board={board} />
      <Piles who="foe" />
      <Piles who="you" />
      {SIDES.map((who) => <Matches key={who} who={who} board={board} />)}
      <Passes board={board} />
      <Hand className={`kin-hand${new Set((board.you.hand ?? []).map((id) => board.cards[id]?.name)).size > 9 ? ' kin-long' : ''}`} fan={9} aside={board.deciding === 'take'} alike={({ id }) => board.cards[id]?.name ?? null}>{({ id }) => <InHand id={id} board={board} />}</Hand>
      <Tools />
      {SIDES.map((who) => !board[who].candles && <Night key={who} who={who} />)}
      <Asked board={board} />
      <LetsSay />
      <Fx />
      <Chooses />
      <Chosen />
    </>
  );
}

function Creatures({ who, board, onPoint }: { who: Who; board: KinBoard; onPoint: Points }) {
  const plan = usePlan();
  const { zone, table, open } = usePlay<KinBoard>();
  const half = plan.half[who];
  const side = board[who];
  const front = zone(`${who}.front`).filter((c) => !c.ghost || !side.front); // who would come forward keeps its place until it does
  const bench = zone(`${who}.bench`).filter((c) => !c.ghost || c.id !== side.front);
  const slots = Array.from({ length: BENCH }, (_, i) => i);
  const ring = (r: number): CSSProperties => ({ width: u(r * 2), height: u(r * 0.58) });
  const [x0, y0] = half.bench(0);
  const [x1] = half.bench(BENCH - 1);
  const mid = (x0 + x1) / 2;
  const reach = Math.abs(x1 - x0) / 2;
  return (
    <>
      <span className="kin-ring" data-who={who} style={{ ...at(plan, half.front), ...ring(plan.ring.front) }} />
      {slots.map((i) => <span key={i} className="kin-ring" data-who={who} data-empty={bench[i] ? undefined : ''} style={{ ...at(plan, half.bench(i)), ...ring(plan.ring.bench) }} />)}
      {who === 'you' && <Place name="bench" className="kin-bench" label="Your bench"
        style={{ ...at(plan, [mid, y0]), width: u(reach * 2 + (plan.wide ? 110 : 44)), height: u(plan.wide ? 190 : 84) }}><i className="kin-over-bench" /></Place>}
      {bench.map((c, i) => <Kin key={c.id} id={c.id} who={who} spot={i} ghost={c.ghost} onPoint={onPoint} />)}
      {front.map((c) => <Kin key={c.id} id={c.id} who={who} spot="front" ghost={c.ghost} onPoint={onPoint} />)}
      {!side.front && table.yours && board.deciding === 'main' && !front.length && <Bare who={who} />}
      <Place name={who === 'you' ? 'front' : 'front_foe'} exact={who === 'you' && !!side.front} className="kin-front" label={side.front ? undefined : who === 'you' ? (open('place:front') ? 'In front' : undefined) : 'Their front is empty'}
        style={{ ...at(plan, half.front), width: u(plan.wide ? 330 : 140), height: u(plan.wide ? 330 : 140) }} />
    </>
  );
}

/** Nobody stands in front: a candle that gutters, as those on the table do that a move would put out, and how many go. One always, whoever
 * strikes (`_attack` in the engine). A sign and its number and no sentence, desk and phone (owner, 2026-12-23): the words are under the pointer. */
function Bare({ who }: { who: Who }) {
  const plan = usePlan();
  const [w, h] = plan.wide ? [15, 78] : [8, 42];
  return (
    <span className="kin-bare" style={at(plan, plan.half[who].front)} role="img" aria-label="Nobody in front" title={`While nobody stands here, an attack puts out one of ${who === 'you' ? 'your' : 'their'} candles.`}>
      <span className="kin-candle" data-state="goes" style={{ width: u(w * 2), height: u(h + w) }}><Candle h={h} w={w} i={1} cold={who === 'foe'} /><Flame /><Wisp /></span>
      <b>−1</b>
    </span>
  );
}

/** From the fifth turn on seventeen cards were seventeen slivers: those of one name lie on one another, and the uppermost says how many (2026-12-29). */
function InHand({ id, board }: { id: string; board: KinBoard }) {
  const { card, hold } = usePlay<KinBoard>(), name = board.cards[id]?.name, all = (board.you.hand ?? []).filter((c) => board.cards[c]?.name === name && c !== hold?.source);
  // A line that points at it ends on its picture: at the edge of it, it ended on the seam between two of them (a new player, 2026-12-29).
  return <><Slip id={id} card={card(id)} size="hand" /><i className="kin-aimed-at" data-line-end="" aria-hidden />{name && all.length > 1 && all[all.length - 1] === id && <b className="kin-many" aria-hidden>{all.length}</b>}</>;
}

/** Their hand, pinned to the wall with its backs to you. */
function Pins({ board }: { board: KinBoard }) {
  const plan = usePlan();
  const { bind, preview } = usePlay<KinBoard>();
  const n = board.foe.hand_size;
  const then = known((preview?.board as KinBoard | undefined)?.foe.hand_size) ?? n;
  const step = Math.min(plan.wide ? 50 : 19, (plan.wide ? 300 : 96) / Math.max(1, n));
  return (
    <div className="kin-pins" data-their-hand="" ref={bind('kin:hand:foe')} style={at(plan, plan.half.foe.hand)} title={`They hold ${n} card${n === 1 ? '' : 's'}.`} aria-label={`Their hand: ${n}`}>
      {Array.from({ length: n }, (_, i) => <span key={i} data-goes={i >= then ? '' : undefined} style={{ left: u((i - (n - 1) / 2) * step), rotate: `${[-3, 2, -1.5, 3.5, -2.5, 1][i % 6]}deg` }}><Back /></span>)}
    </div>
  );
}

/** The card one of a side's creatures is being fed: until it has burnt it does not lie with the used ones. */
function useBurning(who: Who): string | null {
  const { board, table: { beat, beatMs } } = usePlay<KinBoard>();
  const [id, set] = useState<string | null>(null);
  const later = useRef<ReturnType<typeof setTimeout>>(undefined);
  useLayoutEffect(() => {
    const b = beat as { kind: string; id?: string; to?: string } | null;
    if (still() || !beat || b?.kind !== 'feed' || !b.id || sideOf(board, b.to) !== who) return;
    const { comes, burns } = burning(who === 'you', quickness(beat, beatMs));
    clearTimeout(later.current);
    set(b.id);
    later.current = setTimeout(() => set(null), comes + burns);
    // Each beat once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
  useEffect(() => () => clearTimeout(later.current), []);
  return id;
}

function Piles({ who }: { who: Who }) {
  const whose = who === 'you' ? 'Your' : 'Their';
  const { board, zone } = usePlay<KinBoard>();
  const burns = useBurning(who), used = zone(`${who}.used`).filter((c) => !c.ghost && c.id !== burns), top = used[used.length - 1];
  return (
    <div className="kin-piles" data-who={who}>
      <Pile of={`${who}.deck`} label={`${whose} deck`} className="kin-deck"><span className="kin-stack"><Back /><Back /><Back /></span></Pile>
      <Pile of={`${who}.used`} label={`${whose} used cards`} says={`What ${who === 'you' ? 'you' : 'they'} have fed or played lies here.`} className={`kin-used ${top ? '' : 'kin-none'}`}>{top && <Slip id={top.id} card={board.cards[top.id]} size="tiny" />}</Pile>
    </div>
  );
}

/** The turn is a match: it is thrown over the table to whoever's it is now, catches fire on its way, and lies there. Their turn began with nothing to be seen (2026-12-29). */
function Passes({ board: { turn_of: turn } }: { board: KinBoard }) {
  const { el, table: { lookingBack, over } } = usePlay<KinBoard>(), was = useRef(turn), own = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const from = was.current, me = own.current;
    was.current = turn;
    if (!me || !turn || !from || from === turn || lookingBack || over || still()) return;
    const room = me.parentElement!.getBoundingClientRect(), lies = el(`kin:matches:${turn}`), [a, b] = [from, turn].map((w) => el(`kin:matches:${w}`)?.getBoundingClientRect());
    if (!a?.width || !b?.width) return;
    const mid = (r: DOMRect) => ({ x: r.left + r.width / 2 - room.left, y: r.top + r.height / 2 - room.top }), [s, e] = [mid(a), mid(b)], d = turn === 'foe' ? -1 : 1; // its head goes first
    const at = (t: number, turns: number, wide: number) => ({ transform: `translate(${(s.x + (e.x - s.x) * t).toFixed(1)}px, ${(s.y + (e.y - s.y) * t - Math.sin(Math.PI * t) * Math.min(230, room.width * 0.2)).toFixed(1)}px) rotate(${-d * turns}deg) scale(${(d * wide).toFixed(2)}, ${wide})`, offset: t });
    me.animate([{ ...at(0, 13, 1), opacity: 1 }, at(0.25, -70, 1.25), at(0.5, -190, 1.4), at(0.75, -300, 1.2), { ...at(1, -347, a.width ? b.width / a.width : 1), opacity: 1 }], { duration: PASSES_MS, easing: 'cubic-bezier(.35, .1, .6, 1)' });
    me.querySelector('i')?.animate([{ opacity: 0, scale: '.2' }, { opacity: 0, scale: '.2', offset: 0.22 }, { opacity: 1, scale: '1.5', offset: 0.36 }, { opacity: 1, scale: '1', offset: 0.9 }, { opacity: 0, scale: '.3' }], { duration: PASSES_MS });
    lies?.animate([{ opacity: 0 }, { opacity: 0 }], { duration: PASSES_MS - 16 });
  }, [turn]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={own} className="kin-passes" aria-hidden><Match /><i><Flame /></i></span>;
}

const FALLS_MS = 300;

/** A match for each card a side may still feed this turn: yours beside your hand, theirs beside their creature. */
function Matches({ who, board }: { who: Who; board: KinBoard }) {
  const { preview, table, bind, el } = usePlay<KinBoard>(), lie = `kin:matches:${who}`;
  const had = useRef(0);
  const n = board.you.candles && board.foe.candles ? board[who].cards_to_feed ?? 0 : had.current; // once it is over no more are dealt out
  const then = (who === 'you' && known((preview?.board as KinBoard | undefined)?.you.cards_to_feed)) || n;
  const most = Math.max(n, board.whose === 'you' ? then : n);
  const card = table.step?.kind === 'play';
  // Theirs fall on the cloth beside it, out of the card that brought them.
  useLayoutEffect(() => {
    const came = [...(el(lie)?.children ?? [])].slice(had.current, n);
    had.current = n;
    if (who === 'you') return;
    came.forEach((e, i) => {
      const delay = i * 90;
      if (card) say('clack', { after: (delay + FALLS_MS * 0.55) / 1000, gain: -9, pan: 0.3, theirs: true });
      if (!still()) fromNow(e.animate([{ opacity: 0, translate: '0 -90%', rotate: '40deg', easing: 'ease-in' }, { opacity: 1, offset: 0.2 }, { translate: '0 0', rotate: '-24deg', offset: 0.55, easing: 'ease-out' }, { translate: '0 -14%', offset: 0.75, easing: 'ease-in' }, {}], { duration: FALLS_MS, delay, fill: 'backwards' }));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const [name, whom] = who === 'you' ? ['Your matches', 'You'] : ['Their matches', 'They'];
  const says = n ? `${whom} may feed ${n} more card${n === 1 ? '' : 's'} this turn.` : `A match lies here for each card ${whom.toLowerCase()} may still feed${board[who].cards_to_feed === undefined ? '' : ' this turn'}.`;
  return (
    <div className="kin-matches" data-who={who} ref={bind(lie)} data-say={says} aria-label={`${name}: ${n}`}>
      {Array.from({ length: most }, (_, i) => <span key={i} data-goes={i >= then ? '' : undefined} data-comes={i >= n ? '' : undefined} style={{ '--i': i } as CSSProperties}><Match /></span>)}
    </div>
  );
}

