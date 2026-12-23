/** The room you live in: their house across the garden, the trick on the window sill, your places, your hand on your blanket. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { BoardProps } from '../../module';
import { Controls, Pile, Place, Thing, usePlay } from '../../kit';
import type { Hold } from '../../kit/acting';
import { ahead } from '../../audio';
import { markRead } from '../../memory';
import { still } from '../../kit/motion';
import { FIRST, LATER, bake, isBaked, type Job } from './bake';
import { landsMs, whyWon, type CatBeat } from './beats';
import { Blow, Cloud } from './Blow';
import { Chips, useCounting } from './Counting';
import { Cat, Drawing, Painted, catJob, dense, pxFor } from './Drawn';
import { GLARES, boutOf, hardOf, type Bout } from './fight';
import { useStirring } from './idle';
import rules from './rules.json';
import { layoutOf, poseAt, ringOf, windowBox, type Area, type HouseAt, type Layout } from './layout';
import { PlainRoom } from './Plain';
import { BOWL_BOX, type Sign } from './paint/signs';
import { betOf, covered, type Bet } from './bets';
import { ROUND } from './Story';
import { Paper, Patch, PlaceSign, Rivals, Score, Token } from './Signs';
import { WAVES, endScene, fightScene, overScene, sickScene, turnScene, wellScene } from './scene';
import { moves } from './act';
import { Stander, Z, isLong, useSpots } from './Stage';
import { firstMet, stageOf } from './wait';
import { PLACES, type CatCard, type CatsBoard, type Mark, type Part, type House, type PlaceName, type Trick, type Who } from './types';

/** What of the window the curtains leave open. */
const between = ({ win, curtains: [left, right] }: Layout): Area => ({ ...win, x: left.x + left.w, w: right.x - left.x - left.w });
export const areaOf = ({ x, y, w, h }: Area): CSSProperties => ({ left: x, top: y, width: w, height: h });

/** Paints what is the same in every match for this window, so that a match opens on a finished room. */
export function makeAhead() {
  const { w, h } = windowBox(), at = layoutOf(w, h), px = dense();
  for (const what of ['room', 'lap', 'hedge'] as const) void bake({ what, at, px }, LATER);
  at.curtains.forEach((c, i) => void bake({ what: 'curtain', w: c.w, h: c.h, px, flip: i === 1 }, LATER));
  const signs: [Sign, number, number?][] = [['basket', at.basket.w / 176], ...(at.phone ? [] : [['yarn', 0.98 * at.s], ['yarn-off', 0.98 * at.s], ['clock', 0.88 * at.s, 1], ['clock-off', 0.88 * at.s, 1]] as [Sign, number, number?][])];
  for (const [name, u, n] of signs) void bake({ what: 'sign', name, px: pxFor(u), ...(n === undefined ? {} : { n }) }, LATER);
  for (const who of ['you', 'foe'] as const) void bake({ what: 'bowl', fill: 0, sick: false, px: pxFor(at[who].bowl.w / 150) }, LATER);
}

/** Paints the cats of two decks as they first come into sight: yours on your blanket, theirs on the sill. */
export function catsAhead(yours: readonly string[], theirs: readonly string[]) {
  const { w, h } = windowBox(), { hand, standU, s } = layoutOf(w, h);
  for (const k of yours) void bake(catJob(k, 'sit', hand.u * s), LATER);
  for (const k of theirs) void bake(catJob(k, 'sit', standU * s), LATER);
}

const VEILED_MS = 2500; // at the most
/** Whoever comes straight to the table, and not through the door where it is painted ahead, sees the room when it and who is in it are painted, and not how they come. */
function useVeiled(at: Layout, { you, foe, cards }: CatsBoard): boolean {
  const [veiled, set] = useState(() => waits(at, you, foe, cards).length > 0);
  useEffect(() => {
    if (!veiled) return;
    const timer = setTimeout(() => set(false), VEILED_MS);
    void Promise.all(waits(at, you, foe, cards).map((job) => bake(job, FIRST))).then(() => set(false));
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return veiled;
}
const waits = (at: Layout, you: House, foe: House, cards: CatsBoard['cards']): Job[] => [
  ...(['room', 'lap', 'hedge'] as const).map((what) => ({ what, at, px: dense() })), catJob(you.head.key, 'sit', at.you.head.u * at.s), catJob(foe.head.key, 'sit', at.foe.head.u * at.s),
  ...you.hand.flatMap((id) => (cards[id] ? [catJob(cards[id].key, 'sit', at.hand.u * at.s)] : [])),
].filter((job) => !isBaked(job));

function useLayoutOf(box: React.RefObject<HTMLElement>): Layout {
  // The first drawing goes by the window: a board that stands later has no places yet when the frame looks for them.
  const [size, setSize] = useState(windowBox);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setSize((was) => (!el.clientWidth || (was.w === el.clientWidth && was.h === el.clientHeight) ? was : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [box]);
  return useMemo(() => layoutOf(size.w, size.h), [size]);
}

/** The place the held cat is over, or was put on. */
const overOf = (aim: string | null, hold: Hold | null): PlaceName | null => {
  const spot = [aim, ...(hold?.picked ?? [])].find((s) => s?.startsWith('place:'));
  return (spot?.slice(6) as PlaceName | undefined) ?? null;
};

export function Board({ board, table }: BoardProps<CatsBoard>) {
  const box = useRef<HTMLDivElement>(null), at = useLayoutOf(box);
  // While a place is asked for, the cats lying in it are not in the way of the hand.
  const places = [...usePlay<CatsBoard>().asked.spots.keys()].some((s) => s.startsWith('place:'));
  useStirring(box);
  const veiled = useVeiled(at, board);
  return (
    <div className="cats" ref={box} data-phone={at.phone ? '' : undefined} data-phase={board.phase} data-asking={places ? '' : undefined} data-staked={board.phase === 'answer' && board.trick?.place ? '' : undefined} style={{ '--k': at.s } as CSSProperties}>
      <Room at={at} board={board} table={table} />
      <div className="cats-veil" data-veils={veiled ? '' : undefined} aria-hidden />
    </div>
  );
}

function Room({ at, board, table }: BoardProps<CatsBoard> & { at: Layout }) {
  const fx = useRef<HTMLDivElement>(null), stands = useRef(false);
  useEffect(() => {
    stands.current = true;
  }, []);
  const play = usePlay<CatsBoard>(), { hold, aim } = play, over = overOf(aim, hold);
  const nobody = !!board.trick?.covered && !board.trick.lead, veiled = useRef(nobody); // somebody lies under the blanket, and only they know who
  useEffect(() => {
    veiled.current = nobody;
  }, [nobody]);
  const beat = table.beat as CatBeat | null, { fight, struck } = useFight(at, board, beat?.kind === 'bout' ? beat : null, table.beatMs);
  const dealt = useDeal(table);
  const trick = useRef(board.trick);
  trick.current = board.trick ?? trick.current;
  const late = table.lookingBack || still() ? 0 : landsMs(beat, trick.current, at), better = useBetter(board);
  useTurns(table, board, fx);
  const [awake, wakes] = useState(table.over ? WAVES : 0); // how much of the house that won has woken up at the end
  useScenes(at, board, table, beat, hold ? over : null, fx, wakes);
  const counting = useCounting(at, board, table, beat, late, fx);
  const spots = useSpots(at, over, struck, table.over && !table.lookingBack ? awake : 0, better && { by: better, after: late }, counting.sits), leading = board.phase === 'lead' && hold !== null;
  const px = dense();
  const dusk = (board.turn - 1) / Math.max(1, board.rounds - 1); // each round the room is a little later
  useWarm(at, board);
  return (
    <>
      <PlainRoom at={at} />
      <Painted rank={FIRST} job={{ what: 'room', at, px }} late={dusk} className="cats-room" style={{ left: 0, top: 0, width: at.W, height: at.H }} />
      <Neighbours at={at} board={board} dare={daring(betOf(board, hold, over), hold)} />
      <Painted job={{ what: 'hedge', at, px }} className="cats-hedge" style={{ left: at.win.x, top: at.hedge.y - 34 * at.k * at.s, width: at.win.w, height: at.hedge.h + 34 * at.k * at.s, zIndex: Z.hedge }} />
      <Curtains at={at} px={px} />
      <Butterfly at={at} />
      {(['foe', 'you'] as const).map((who) => <Places key={who} who={who} at={at} board={board} leading={leading} over={over} beat={beat} late={late} house={counting.of[who]} tells={counting.tells[who]} grown={counting.grown[who]} />)}
      <Sill at={at} board={board} over={over} fight={fight} struck={struck} stands={new Set(spots.flatMap((s) => (s.where === 'sill' ? [s.id] : [])))} />
      <Painted rank={FIRST} job={{ what: 'lap', at, px }} className="cats-lap" style={{ left: 0, top: at.lap.y - 60, width: at.W, height: at.H - at.lap.y + 60, zIndex: Z.lap }} />
      <div className="cats-blanket" data-hand="" style={{ left: 0, top: at.lap.y, width: at.W, height: at.H - at.lap.y, zIndex: Z.lap }} />
      {spots.map((s, i) => <Stander key={s.ghost ? `${s.id}~` : s.id} spot={s} at={at} bout={fight?.bout ?? null} order={i} waits={s.where === 'hand' && !s.ghost && (s.nth ?? 0) >= dealt} stands={stands.current} veiled={veiled.current && s.id === board.trick?.lead} />)}
      <div className="cats-fx" data-behind="" style={{ zIndex: Z.sill + 1 }} aria-hidden />
      <div className="cats-told" style={{ zIndex: Z.fx }} aria-hidden><Chips counting={counting} at={at} spots={spots} /></div>
      <div ref={fx} className="cats-fx" style={{ zIndex: Z.fx }} aria-hidden />
      <Tools at={at} board={board} />
      {table.over && table.over.won !== null && !table.lookingBack && <div className="cats-out" data-who={table.over.won ? 'foe' : 'you'} style={table.over.won ? { ...areaOf(at.opp), zIndex: Z.ears } : { ...areaOf(between(at)), zIndex: Z.tools }} aria-hidden />}
      {at.phone && <Ribbon at={at} board={board} />}
    </>
  );
}

interface Fight { best: CatCard; bout: Bout | null; home: string | null }

const trickOf = (trick: Trick | null) => (trick?.winner ? `${trick.lead} ${trick.answer}` : null);
/** The fight of the trick on the sill, `bout` while it is on the screen, and whether it is decided: until then nobody is seen to have won, and after it one is until the sill is empty. */
function useFight(at: Layout, board: CatsBoard, beat: CatBeat | null, ms: number): { fight: Fight | null; struck: boolean } {
  const { trick } = board, now = trickOf(trick), [struck, strike] = useState<string | null>(null), home = useRef<string | null>(null);
  const best = trick?.winner ? bestOf(trick, board) : undefined;
  if (beat) home.current = beat.home?.cat ?? null;
  const bout = useMemo(() => {
    if (!beat || !best || !trick?.winner) return null;
    const { half, grow } = ringOf(at), away = ((trick.winner === 'you' ? -2 : 2) * half) / grow;
    return boutOf(best.breed, away, hardOf(trick, board), ms, at.k * at.s, 100 * at.standU * at.s, grow, beat.glare ?? GLARES.known);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat, at]);
  useLayoutEffect(() => {
    const other = trick && board.cards[(trick.winner === trick.by ? trick.answer : trick.lead) ?? ''];
    if (!beat || !bout || !best || !other || !trick?.winner) return;
    const callOff = fightScene(document.querySelector('.t-board .cats'), bout, at, { best, other, winner: trick.winner, hard: hardOf(trick, board), decided: () => strike(now) });
    return () => {
      callOff();
      strike(now); // hurried on, it is decided too
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
  return { fight: best && (bout || struck === now) ? { best, bout, home: home.current } : null, struck: now !== null && struck === now };
}

const DEALT_MS = 95; // from one cat out of the basket to the next
/** At the deal your cats come out of the basket one after another, once the first pages have been read: how many are out. */
function useDeal(table: BoardProps<CatsBoard>['table']): number {
  const [out, bring] = useState(() => (table.step?.n === 0 && !table.lookingBack && !still() ? 0 : Infinity));
  useEffect(() => {
    if (out > 12) return;
    const timer = setInterval(() => {
      if (!document.querySelector('.t-covered, .cats-veil[data-veils]')) bring((n) => (n >= 12 ? Infinity : n + 1));
    }, DEALT_MS);
    return () => clearInterval(timer);
  }, [out > 12]);
  return out;
}

/** By how much your couch makes your cats better than when it was last told what they are worth: a cat of a trick comes to the couch in one beat, and the numbers in the hand change after the last. */
function useBetter({ marks, you: { couch_better: now } }: CatsBoard): number {
  const worth = useMemo(() => JSON.stringify(marks), [marks]), last = useRef({ worth, now, by: 0 });
  if (last.current.worth !== worth) last.current = { worth, now, by: now - last.current.now };
  return last.current.by;
}

/** When the turn goes from one house to the other, those whose it is stir. */
function useTurns(table: BoardProps<CatsBoard>['table'], board: CatsBoard, fx: React.RefObject<HTMLElement>) {
  const { yours, thinking } = table, { phase } = board, was = useRef<'you' | 'foe' | null>(null), now = yours && (phase === 'lead' || phase === 'answer') ? 'you' : thinking ? 'foe' : null;
  useEffect(() => {
    if (!now || was.current === now) return;
    if (was.current && !stageOf(board, table)) turnScene(fx.current?.closest('.cats') ?? null, now === 'you'); // asked who comes to meet yours, they stir at its growl (`waitScene`)
    was.current = now;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, fx]);
}

/** What the room does by itself: a place answers the cat held over it, a round is rung in, a bowl turns, the match ends. */
function useScenes(at: Layout, board: CatsBoard, table: BoardProps<CatsBoard>['table'], beat: CatBeat | null, over: PlaceName | null, fx: React.RefObject<HTMLElement>, wakes: (wave: number) => void) {
  const room = () => fx.current?.closest('.cats') ?? null, { won = null } = table.over ?? {}, was = useRef({ round: board.turn, over: table.over !== null });
  useEffect(() => {
    if (over) overScene(room(), over);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);
  useEffect(() => {
    if (!beat?.side) return;
    if (beat.kind === 'sick') sickScene(room(), beat.side, at);
    if (beat.kind === 'well') wellScene(room(), beat.side);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
  useEffect(() => {
    if (board.turn > was.current.round) moves(room()?.querySelector('.cats-clock'), [0, -7, 7, -6, 6, -4, 3, 0].map((n) => ({ transform: `rotate(${n}deg)` })), 520, { delay: 100 });
    was.current.round = board.turn;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board.turn]);
  useEffect(() => {
    const ends = table.over && !was.current.over && won !== null;
    was.current.over = table.over !== null;
    if (!table.over) wakes(0);
    if (!ends) return;
    ahead('pad'); // whoever wakes up is heard, also by a person who came back for the last trick only
    let callOff = () => {};
    const timer = setTimeout(() => (callOff = endScene(room(), won ? 'you' : 'foe', at, wakes)), 420); // with the frame's fanfare; before it the last cat came down, and everybody took a breath (`beatOf`)
    return () => {
      clearTimeout(timer);
      callOff();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table.over !== null]);
}

/** Paint what is about to be wanted while nobody waits: how a cat hangs when it is taken up, jumps, and lies down; and in the last round how everybody sits who may wake up at its end, and what stands on the last page. */
function useWarm(at: Layout, { you, foe, cards, turn, rounds }: CatsBoard) {
  const hand = you.hand.join();
  useEffect(() => {
    if (turn < rounds) return;
    for (const [house, { u }] of [[you, at.you], [foe, at.foe]] as const) for (const id of [...PLACES.flatMap((p) => house[p]), ...house.hand]) if (cards[id]) void bake(catJob(cards[id].key, 'sit', u * at.s), LATER);
    for (const name of PLACES) void bake({ what: 'sign', name, px: pxFor(ROUND / 118) }, LATER);
    void document.fonts?.load('800 40px Alegreya', 'You won lost 0123456789');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn >= rounds, at]);
  useEffect(() => {
    const keys = you.hand.flatMap((id) => cards[id]?.key ?? []);
    for (const k of keys) void bake(catJob(k, 'dangle', at.hand.u * at.s * 1.05), LATER);
    for (const k of keys) void bake(catJob(k, 'leap', at.standU * at.s), LATER);
    for (const k of keys) for (const place of PLACES) void bake(catJob(k, poseAt(k, place, you[place].length), at.you.u * at.s), LATER);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hand, at]);
}

/** Sits on the hedge, and when its turn comes to stir it flies to a flower and back. */
function Butterfly({ at }: { at: Layout }) {
  const w = (at.phone ? 15 : 26) * at.s;
  return (
    <span className="cats-butterfly" data-may-stir="" style={{ left: at.win.x + at.win.w * 0.63, top: at.hedge.y - w * 0.7, width: w, height: w, zIndex: Z.sill, '--far': `${at.win.w * 0.2}px`, '--high': `${at.hedge.h * 1.6}px` } as CSSProperties} aria-hidden>
      <svg viewBox="-20 -20 40 40" width="100%" height="100%">
        {[-1, 1].map((side) => <g key={side} transform={`scale(${side} 1)`}><path className="cats-wing" fill="#f6a63c" stroke="#6b3a1e" strokeWidth="1.6" d="M0 0C4 -18 18 -18 18 -8C18 -2 8 2 0 1C8 2 14 6 12 12C9 17 2 10 0 2Z" /></g>)}
        <path d="M0 -8V9" stroke="#4a2a1c" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function Curtains({ at, px }: { at: Layout; px: number }) {
  return (
    <>
      {at.curtains.map(({ x, y, w, h }, i) => (
        <Painted key={i} job={{ what: 'curtain', w, h, px, flip: i === 1 }} className="cats-curtain" stirs style={{ left: x, top: y, width: w, height: h, zIndex: Z.curtain, transformOrigin: i ? '80% 0' : '20% 0' }} />
      ))}
    </>
  );
}

/** Which part of those who may meet the cat you carry beats it; null while you carry none. */
const daring = (bet: Bet | null, hold: Hold | null) => (hold && bet?.rivals.length ? bet.rivals.filter(([, , beats]) => beats).length / bet.rivals.length : null);

/** Behind the hedge: ears of those in their hand that you cannot see. When you hold a cat over a place, as many as may beat it there (`dare`, a part of them) look out, and the others duck. */
function Neighbours({ at, board, dare }: { at: Layout; board: CatsBoard; dare: number | null }) {
  const known = board.foe.hand.length, all = Math.max(board.foe.hand_size, known), gap = at.ears.w / Math.max(rules.hand, all), dares = dare === null ? 0 : Math.ceil(dare * (all - known));
  return (
    <>
      {Array.from({ length: all - known }, (_, i) => {
        const n = known + i, x = at.ears.x + (n - (all - 1) / 2) * gap, w = 58 * at.ears.u * at.s * 1.5;
        return (
          <svg key={n} className="cats-ears" data-their-hand="" data-may-stir="" data-look="foe_unseen" data-small="no" data-dares={dare === null ? undefined : (i * 3) % (all - known) < dares} viewBox="0 0 60 60" style={{ left: x - w / 2, top: at.ears.y - w * (at.phone ? 1.16 : 0.86), width: w, height: w, zIndex: Z.ears }} aria-hidden>
            <path d="M7 60C4 44 5 30 8 5L23 20Q30 18 37 20L52 5C55 30 56 44 53 60Z" />
            <path className="cats-ear-in" d="M12 15 20 23 13 30ZM48 15 40 23 47 30Z" />
            <circle cx="21" cy="37" r="3.6" /><circle cx="39" cy="37" r="3.6" />
          </svg>
        );
      })}
    </>
  );
}

const NAMES: Record<PlaceName, string> = { couch: 'Couch', sunbeam: 'Sunbeam', bowl: 'Bowl' };

/** What it was before, until what changes it has come there, so many ms later; one after another, as they come. */
function useLate<T>(now: T, ms: number): T {
  const [shown, show] = useState(now), due = useRef(0), timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const t = performance.now(), wait = Math.max(due.current - t, ms);
    due.current = t + wait;
    if (wait <= 0) {
      show(now);
      return;
    }
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      show(now);
    }, wait);
    timers.current.add(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return ms > 0 || due.current > performance.now() ? shown : now;
}

/** `now`: the house as far as its points have been counted. `tells`: its cats tell them in this beat, and nothing floats off its numbers. `grown`: how large its plate is. */
function Places({ who, at, board, house: now, tells, grown, leading, over, beat, late }: { who: Who; at: Layout; board: CatsBoard; house: House; tells: boolean; grown: number; leading: boolean; over: PlaceName | null; beat: CatBeat | null; late: number }) {
  const side = useLate(now, late);
  const house: HouseAt = at[who], mine = who === 'you', s = at.s, z = mine ? Z.places : 1;
  const stake = board.trick && board.phase === 'answer' ? board.trick.place : null, bowl = house.bowl.w / 150, fill = side.counts.bowl / Math.max(1, side.holds);
  const scene = beat && (beat.kind === 'sick' || beat.kind === 'well') && beat.side === who ? beat.kind : undefined;
  return (
    <>
      {PLACES.map((p) => {
        const look = { 'data-look': `${who}_${p}`, 'data-stake': stake === p ? '' : undefined, 'data-over': over === p ? '' : undefined, 'data-lit': leading ? '' : undefined };
        return mine
          ? <Place key={p} name={p} theirs={p} label={NAMES[p]} className="cats-place" {...look} data-of={p} style={{ ...areaOf(house.touch[p]), zIndex: z }} />
          : <div key={p} className="cats-place" {...look} data-of={p} data-theirs="" style={{ ...areaOf(house.touch[p]), zIndex: z }} />;
      })}
      <span className="cats-at cats-bowl" data-who={who} data-scene={scene} style={{ left: house.bowl.x, top: house.bowl.y, zIndex: (mine ? Z.you : Z.foe) + (mine ? 7 : 2) }}>
        <Painted job={{ what: 'bowl', fill: Math.min(1.5, Math.round(fill * 4) / 4), sick: side.sick, px: pxFor(bowl) }} style={{ left: BOWL_BOX[0] * bowl, top: BOWL_BOX[1] * bowl, width: BOWL_BOX[2] * bowl, height: BOWL_BOX[3] * bowl }} />
        {scene === 'sick' && <b className="cats-sick-word">Sick!</b>}
      </span>
      {PLACES.map((p) => <PlaceSign key={p} who={who} house={side} told={tells} late={late || undefined} place={p} size={house.sign} over={leading ? over : null} up={mine && !at.phone ? house.signs[p].y - house.touch[p].y - 14 * s : undefined} style={{ left: house.signs[p].x, top: house.signs[p].y, zIndex: mine ? Z.signs : Z.foe + 3 }} />)}
      <Head who={who} house={house} score={side} told={tells} grown={grown} late={late} board={board} s={s} mine={mine} above={mine && at.phone} over={over} />
    </>
  );
}

function Head({ who, house, score, told, grown, late, board, s, mine, above, over }: { who: Who; house: HouseAt; score: House; told: boolean; grown: number; late: number; board: CatsBoard; s: number; mine: boolean; above: boolean; over: PlaceName | null }) {
  const { head, next } = board[who], u = house.head.u * s, wide = 100 * u;
  return (
    <>
      <Thing id={`${who}_head`} className="cats-thing cats-boss" style={{ left: house.head.x - wide / 2, top: house.head.y - 116 * u, width: wide, height: 116 * u, zIndex: mine ? Z.you : Z.foe }}>
        <span className="cats-act" style={{ left: wide / 2, top: 116 * u }}><Cat k={head.key} pose="sit" u={u} first /></span>
      </Thing>
      <Score who={who} house={score} told={told} late={late} size={house.score.h} over={over} style={{ scale: `${grown}`, left: house.score.x, top: house.score.y, zIndex: (mine ? Z.signs : Z.foe + 3) + (grown > 1 ? 1 : 0) }} />
      <span className="cats-rule" data-look={`${who}_head`} data-who={who} style={{ ...areaOf(house.rule), zIndex: mine ? Z.you : Z.foe }}>
        <span>{house.rule.w / s < 200 ? board.cards[`${who}_head`]?.short : head.text}</span>
      </span>
      {next > 0 && board.phase !== 'over' && <span className="cats-next" data-who={who} style={{ left: house.score.x, top: house.score.y + house.score.h * (above ? -0.5 : 0.5), translate: `-50% ${above ? '-118%' : '12%'}`, zIndex: mine ? Z.signs : Z.foe + 3 }}>next cat +{next}</span>}
    </>
  );
}

/** What the trick is about, between the two cats: the place, and which number wins it. */
function Sill({ at, board, over, fight, struck, stands }: { at: Layout; board: CatsBoard; over: PlaceName | null; fight: Fight | null; struck: boolean; stands: Set<string> }) {
  const { hold, table } = usePlay<CatsBoard>(), stage = stageOf(board, table), met = useMet(board, table), { trick } = board, unseen = !!trick && (trick.by === 'you' || trick.blanket), phase = board.phase === 'lead' && trick ? 'answer' : board.phase, // they lead just now
    under = !hold && covered(board), bet = betOf(board, hold, over), rivals = trick?.by === 'foe' && !trick.covered ? null : bet?.rivals ?? under;
  const held = hold?.source ? board.cards[hold.source] : undefined;
  const mine = table.yours, leads = phase === 'lead' && hold !== null, place = trick?.place ?? null; // while one is carried its place says what it is worth, and nothing else does
  const size = (at.phone ? 58 : 92) * at.s, best = trick && bestOf(trick, board), ring = still() ? { ...ringOf(at), half: (at.stand.you.x - at.stand.foe.x) / 2, grow: 1 } : ringOf(at), big = at.standU * at.s * ring.grow; // where nothing moves they stay where they sit
  const low = trick ? trick.smaller_wins && phase === 'answer' : leads && over !== null && held?.breed === 'scrappy', told = struck && phase === 'answer' ? fight : null, walks = told?.home ? board.cards[told.home] : undefined;
  const gives = at.phone || (met !== null && unseen); // two that go for the middle, or a paper between them, leave it no room
  let head: string | null = null, line: string | null = null, tie = false;
  if (told && trick) line = whyWon(trick, board);
  else if (trick && phase === 'answer') [line, tie] = [trick.smaller_wins === null ? null : trick.smaller_wins ? 'Smaller number wins' : 'Bigger number wins', trick.smaller_wins !== null];
  else if (phase === 'lead' && mine && !hold) [head, line] = ['Your lead', 'Take a cat to a place'];
  else if (leads && held) line = !over ? 'Couch, sunbeam or bowl?' : low ? 'Smaller number wins' : null;
  else if (phase === 'place' && mine) [head, line] = ['You pick', 'Where do they lie down?'];
  else if (phase === 'choose' && trick) {
    [head, line] = [best?.name ?? null, best?.text ?? null];
  } else if (phase === 'lead' && !table.over) head = board.leader === 'you' ? null : 'Their lead';
  return (
    <>
      <span className="cats-stake" data-small={low ? '' : undefined} data-aside={fight?.bout ? (gives ? 'gave' : '') : undefined} data-gives={stage === 'meets' && gives ? '' : undefined} style={{ ...areaOf(at.stake), zIndex: Z.sill, ...(fight?.bout ? { '--ms': `${fight.bout.ms}ms` } : {}) } as CSSProperties}>
        {(place || (trick && phase === 'answer')) && <Token key={place ?? '?'} place={place} size={size} />}
        {head && <b>{head}</b>}
        {line && <span>{low && <Patch of="scrappy" size={size * 0.34} />}{line}{tie && <small>a tie goes to the lead</small>}{walks && <small>{walks.breed === 'fluffy' && <Patch of="fluffy" size={size * 0.24} />}{walks.name} goes home</small>}</span>}
      </span>
      {rivals && !trick?.answer && <Rivals rivals={rivals} box={at.rivals[trick?.covered ? 'covered' : 'open']} blanket={!!trick?.covered} held={hold !== null} />}
      {fight?.bout && fight.best.breed === 'scrappy' && !still() && <Cloud bout={fight.bout} u={big * 0.62} style={{ left: ring.mid, top: ring.y - 62 * big, zIndex: Z.stand + 4 }} />}
      {fight?.bout && trick?.winner && (struck || !still()) && (
        <Blow of={fight.best.key} bout={fight.bout} hard={hardOf(trick, board)} u={big * 0.72} over={fight.best.breed === 'scrappy' ? Z.stand + 5 : Z.curtain} style={{ left: fight.best.breed === 'scrappy' ? ring.mid : ring.mid + (trick.winner === 'you' ? -ring.half : ring.half), top: ring.y - 66 * big }} />
      )}
      {trick?.covered && !trick.lead && <span className="cats-under" style={{ '--from-x': `${at.ears.x - at.ears.w * 0.3 - at.stand.foe.x}px`, '--from-y': `${at.hedge.y - at.stand.foe.y}px` } as CSSProperties}><Drawing name="blanket" u={at.standU * at.s} style={{ left: at.stand[trick.by].x, top: at.stand[trick.by].y, zIndex: Z.stand }} /></span>}
      {met && trick && phase === 'answer' && !struck && (unseen || stands.has(trick.lead!)) && (
        <Said card={met} at={at} who="foe" lead={trick.by === 'foe'} parts={(trick.by === 'foe' ? trick.parts : trick.answer_parts) ?? []} mid={unseen} gone={!unseen ? stage !== null : fight?.bout ? fight.bout.hits[0] - 120 : false} />
      )}
      {held && mine && phase === 'answer' && !trick?.answer && (
        <Said card={held} at={at} who="you" lead={false} parts={board.marks[hold!.source!]?.parts ?? []}>{outcome(board.marks[hold!.source!])}</Said>
      )}
    </>
  );
}

/** The cat that won. */
const bestOf = (trick: Trick, board: CatsBoard): CatCard | undefined => board.cards[(trick.winner === trick.by ? trick.lead : trick.answer) ?? ''];

const PARTS: Record<string, string> = { power: 'power', breed: 'leads', couch: 'couch', house: 'house', next: 'gift' };

/** A paper stands on the sill, before the cat it speaks of, whose tail may be long, and grows upwards. */
const paperAt = ({ x, y, w, h }: Area): CSSProperties => ({ left: x, top: y + h, width: w, minHeight: h, translate: '0 -100%', zIndex: Z.words });

/** The cat of theirs on the sill whose words stand beside it: one nobody has met before in this match. They have been read, then, when it is gone. */
function useMet(board: CatsBoard, { steps, step }: BoardProps<CatsBoard>['table']): CatCard | null {
  const { trick } = board, n = step?.n ?? 0, stood = useRef<CatCard | null>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const met = useMemo(() => firstMet(board, steps, n), [trick?.lead, trick?.answer, trick?.by, n]);
  useEffect(() => {
    if (met) stood.current = met;
    else if (!trick && stood.current) {
      markRead('cats', stood.current.name, stood.current.text);
      stood.current = null;
    }
  }, [met, trick]);
  return met;
}

/** What a cat of theirs does, that you have not met before, or the one you hold; and what its number is made of. `mid`: it stands between the two that go at each other. `gone`: it is put away, now or so many ms from now. */
function Said({ card, who, at, lead, parts, mid, gone = false, children }: { card: CatCard; who: Who; at: Layout; lead: boolean; parts: Part[]; mid?: boolean; gone?: boolean | number; children?: ReactNode }) {
  return (
    <Paper className="cats-words" of={gone !== false ? 'gone' : mid ? 'mid' : who} style={{ ...paperAt(at.words[mid ? 'mid' : who]), ...(typeof gone === 'number' ? { '--till': `${Math.round(gone)}ms` } : {}) } as CSSProperties}>
      <b data-long={isLong(card.name)}>{card.name}</b>
      <span>{at.phone ? card.short : card.text}</span>
      <span className="cats-kind" data-idle={!lead && card.breed !== 'fluffy' ? '' : undefined}><Patch of={card.breed} size={(at.phone ? 15 : 22) * at.s} />{card.breed_short}</span>
      {(children || (!at.phone && parts.length > 1)) && (
        <small>{!at.phone && parts.length > 1 && parts.map(([what, n]) => (what === 'number' ? `${n}` : `${n > 0 ? '+' : '−'}${Math.abs(n)} ${PARTS[what] ?? what}`)).join('  ')} {children}</small>
      )}
    </Paper>
  );
}

/** How the cat in the hand would do, where that is known. */
function outcome(mark: Mark | undefined): ReactNode {
  if (mark?.wins == null || mark.number == null || mark.against == null) return null;
  return <em data-wins={mark.wins ? '' : undefined}>{mark.wins ? 'wins' : 'loses'} {mark.number} to {mark.against}{mark.why === 'tie' && ', a tie goes to the lead'}</em>;
}

function Tools({ at, board }: { at: Layout; board: CatsBoard }) {
  const { table } = usePlay<CatsBoard>(), s = at.s, undo = table.undo.can;
  const go = table.watching || table.moves.some((m) => m.kind === 'pass');
  return (
    <>
      <div className="cats-basket" style={{ left: at.basket.x - at.basket.w / 2, top: at.basket.y - at.basket.w * 0.66, width: at.basket.w, height: at.basket.w * 0.7, zIndex: Z.basket }}>
        <Pile of="you.library" label="Cats still to come">
          <Drawing name={board.you.library ? 'basket' : 'basket-empty'} u={at.basket.w / 176} style={{ left: '50%', top: '86%' }} />
        </Pile>
      </div>
      <div className="cats-tools" style={{ ...areaOf(at.tools), zIndex: Z.tools }}>
        {!at.phone && <Drawing name={undo ? 'yarn' : 'yarn-off'} u={0.98 * s} style={{ left: '25%', top: 46 * s }} />}
        {!at.phone && <Drawing name={go ? 'clock' : 'clock-off'} n={board.turn} u={0.88 * s} className={go ? 'cats-clock cats-rings' : 'cats-clock'} style={{ left: '75%', top: 50 * s }} />}
        <Controls />
      </div>
    </>
  );
}

/** On a phone: what the cat you have taken up does, in full, and what its number is. It ends over the ears of the head of the house. */
function Ribbon({ at, board }: { at: Layout; board: CatsBoard }) {
  const { hold, raised, card: find } = usePlay<CatsBoard>(), id = hold?.source ?? raised, card = id ? find(id) : undefined;
  if (!card || card.kind !== 'cat' || (hold && board.phase === 'answer')) return null; // there it says it on the sill
  return (
    <div className="cats-ribbon" style={{ top: at.you.head.y - 118 * at.you.head.u * at.s, zIndex: Z.tools }}>
      <b>{card.name}</b> {card.text} <i><Patch of={card.breed} size={20} />{card.breed_text}</i>
    </div>
  );
}
