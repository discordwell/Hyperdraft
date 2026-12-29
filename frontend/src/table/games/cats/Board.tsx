/** The room you live in: their house across the garden, the trick on the window sill, your places, your hand on your blanket. */
import { Leans } from './Leans';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useCovered } from '../../../turning';
import type { BoardProps } from '../../module';
import { say } from '../../audio';
import { Controls, MoveButton, Place, Thing, usePlay } from '../../kit';
import type { Hold } from '../../kit/acting';
import { still } from '../../kit/motion';
import { FIRST, LATER, bake, isBaked, type Job } from './bake';
import { BEGINS_MS, RINGS_MS, landsMs, type CatBeat, type Work } from './beats';
import { Blow, Cloud, Knocked } from './Blow';
import { Chips, useCounting } from './Counting';
import { Cat, Drawing, Painted, catJob, dense, pxFor, tagAt } from './Drawn';
import { uncovers } from './door/cover';
import { boutOf, hardOf, type Bout } from './fight';
import { useStirring } from './idle';
import rules from './rules.json';
import { CROWD, isSideways, layoutOf, poseAt, ringOf, windowBox, type Area, type HouseAt, type Layout } from './layout';
import { Mark, Marks, comesTrue, markJob, marksIn } from './Marks';
import { PlainRoom } from './Plain';
import { paintingAhead } from './Portrait';
import { BOWL_BOX, type Sign } from './paint/signs';
import { betOf, covered, type Bet } from './bets';
import { ROUND } from './Story';
import { PlaceSign, Rivals, Score, Token, useSaid } from './Signs';
import { WAVES, carryOf, mouthOf, panOf, didScene, fightScene, leadScene, overScene, sendScene, sickScene, turnScene, wellScene } from './scene';
import { moves } from './act';
import { roomGone, useClears } from './again';
import { isCounted } from './last-count';
import { Shade, Stander, Z, hushes, useSpots } from './Stage';
import { Tally, useEnd, winnerOf } from './Tally';
import { stageOf } from './wait';
import { PLACES, type CatCard, type CatsBoard, type House, type PlaceName, type Trick, type Who } from './types';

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
/** Whoever comes straight to the table, and not through the door where it is painted ahead, sees the room when it and who is in it are painted, and not how they come (`room`).
 * Out of the door the room is there already and stands: only the cats that are not painted yet wait in the basket (`hand`). */
function useVeiled(at: Layout, board: CatsBoard): 'room' | 'hand' | null {
  const [veiled, set] = useState<'room' | 'hand' | null>(() => (roomOf(at, board).some((job) => !isBaked(job)) ? 'room' : handOf(at, board).some((job) => !isBaked(job)) ? 'hand' : null));
  useEffect(() => {
    if (!veiled) return;
    const timer = setTimeout(() => set(null), VEILED_MS);
    void Promise.all([...roomOf(at, board), ...handOf(at, board)].map((job) => bake(job, FIRST))).then(() => set(null));
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return veiled;
}
const roomOf = (at: Layout, { you, foe }: CatsBoard): Job[] => [
  ...(['room', 'lap', 'hedge'] as const).map((what) => ({ what, at, px: dense() })), catJob(you.head.key, 'sit', at.you.head.u * at.s), catJob(foe.head.key, 'sit', at.foe.head.u * at.s),
];
const handOf = (at: Layout, { you, cards }: CatsBoard): Job[] =>
  you.hand.flatMap((id) => (cards[id] ? [catJob(cards[id].key, 'sit', at.hand.u * at.s), ...marksIn(cards[id].says).map((of) => markJob(of, at.marks.hand))] : []));

/** The plan of the room for this box, as large as it is now. */
export function useLayoutOf(box: React.RefObject<HTMLElement>, view: PlaceName | null | 'door' = null): Layout {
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
  const door = view === 'door', near = door || !isSideways(size.w, size.h) ? null : view;
  return useMemo(() => layoutOf(size.w, size.h, near, door), [size, near, door]);
}

/** The place the held cat is over, or was put on. */
const overOf = (aim: string | null, hold: Hold | null): PlaceName | null => {
  const spot = [aim, ...(hold?.picked ?? [])].find((s) => s?.startsWith('place:'));
  return (spot?.slice(6) as PlaceName | undefined) ?? null;
};

/** How late it is in the house: a little later with each round, and in the last the sun goes down, so that nobody has to read which it is. */
const duskOf = ({ turn, rounds }: CatsBoard): number => (turn >= rounds ? 1 : (0.5 * (turn - 1)) / Math.max(1, rounds - 2));

/** A house nobody lives in yet. */
const cleared = (house: House): House => ({ ...house, points: { couch: 0, sunbeam: 0, bowl: 0, more: 0 }, counts: { couch: 0, sunbeam: 0, bowl: 0 }, couch_better: 0, sick: false });

/** You are asked for an answer. */
const mine = ({ phase, trick }: CatsBoard, yours: boolean): boolean => yours && phase === 'answer' && !!trick && trick.by === 'foe' && !trick.answer;

/** The place that is fought for: none any more once somebody has given up. */
const stakeOf = ({ phase, trick }: CatsBoard, ended: boolean): PlaceName | null => (!ended && trick && phase === 'answer' ? trick.place : null);

/** The one place that counts now, on a phone held sideways: the one that is fought for, until everybody is at home there. */
const viewOf = ({ trick, phase }: CatsBoard, table: BoardProps<CatsBoard>['table']): PlaceName | null =>
  (table.ended === null && trick?.place && (phase === 'answer' || (table.beat && phase !== 'choose' && phase !== 'place')) ? trick.place : null);

export function Board({ board, table }: BoardProps<CatsBoard>) {
  const box = useRef<HTMLDivElement>(null), at = useLayoutOf(box, viewOf(board, table));
  // While a place is asked for, the cats lying in it are not in the way of the hand.
  const { asked, hold } = usePlay<CatsBoard>(), weighs = hold !== null; // what a move would do is read now, and not the rules of the houses
  const places = [...asked.spots.keys()].some((s) => s.startsWith('place:'));
  useStirring(box);
  const turning = useCovered();
  useEffect(() => { // the page has turned under the room of the door
    if (!turning) uncovers();
  }, [turning]);
  const last = table.coming?.board ?? board, over = last.phase === 'over' && last.you.score !== last.foe.score, won = last.you.score > last.foe.score;
  useEffect(() => {
    if (over) paintingAhead(last.you.head.key, won);
  }, [over, won, last.you.head.key]);
  const veiled = useVeiled(at, board), ended = table.ended !== null;
  useEffect(() => { // the room as one leans in to each of the places, painted while nobody waits
    if (at.low) for (const place of PLACES) for (const what of ['room', 'hedge'] as const) void bake({ what, at: layoutOf(at.W, at.H, place), px: dense() }, LATER);
  }, [at.low, at.W, at.H]);
  return (
    <div className="cats" ref={box} data-phone={at.phone ? '' : undefined} data-low={at.low ? (at.you.away ? 'near' : 'whole') : undefined} data-weighs={at.low && weighs ? '' : undefined} data-phase={board.phase} data-leads={board.phase === 'lead' && table.yours && !table.lookingBack ? '' : undefined} data-asking={places ? '' : undefined} data-staked={stakeOf(board, ended) ? '' : undefined} data-tells={ended && isCounted(board) ? '' : undefined} style={{ '--k': at.s } as CSSProperties}>
      <Leans at={at} />
      <Room at={at} board={board} table={table} />
      <div className="cats-veil" data-veils={veiled === 'room' ? '' : undefined} data-waits={veiled ? '' : undefined} aria-hidden />
    </div>
  );
}

function Room({ at, board, table }: BoardProps<CatsBoard> & { at: Layout }) {
  const fx = useRef<HTMLDivElement>(null), stands = useRef(false);
  const [yours, sewYours] = useState<HTMLElement | null>(null), [theirs, sewTheirs] = useState<HTMLElement | null>(null), patches = { you: yours, foe: theirs }, sews = { you: sewYours, foe: sewTheirs }, [leaves, pin] = useState<HTMLElement | null>(null);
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
  useScenes(at, board, beat, late, hold ? over : null, fx);
  const act = useEnd(at, board, table, fx, wakes), ended = table.ended, winner = ended && winnerOf(ended.won);
  const counting = useCounting(at, board, table, beat, late, fx);
  const carry = useMemo(() => (beat?.takes && !still() ? carryOf(beat, trick.current, board, at) : null), [beat, at]); // eslint-disable-line react-hooks/exhaustive-deps
  const spots = useSpots(at, over, struck, ended ? awake : 0, better && { by: better, after: late }, counting.sits), leading = board.phase === 'lead' && hold !== null;
  const homeOf = (id: string) => { const s = spots.find((one) => one.id === id && !one.ghost && !one.guest); return s && { x: s.x, y: s.y, u: s.u * at.s }; }, best = carry && homeOf(carry.best), lost = carry && homeOf(carry.lost), going = carry && best && lost ? { ...carry, home: { best, lost } } : null;
  const px = dense();
  const clears = useClears(), dusk = clears ? 0 : duskOf(board); // it is morning again
  useEffect(() => roomGone, []);
  useWarm(at, board);
  return (
    <>
      <PlainRoom at={at} />
      <Painted rank={FIRST} job={{ what: 'room', at, px }} late={dusk} className="cats-room" style={{ left: 0, top: 0, width: at.W, height: at.H }} />
      {clears ? <LookOver at={at} after={430} /> : <Neighbours at={at} board={board} dare={daring(betOf(board, hold, over), hold)} />}
      <Painted job={{ what: 'hedge', at, px }} late={dusk * 0.8} className="cats-hedge" style={{ left: at.win.x, top: at.hedge.y - 34 * at.k * at.s, width: at.win.w, height: at.hedge.h + 34 * at.k * at.s, zIndex: Z.hedge }} />
      <Curtains at={at} px={px} dusk={dusk} />
      <Butterfly at={at} />
      <Lights at={at} lit={!clears && board.turn >= board.rounds} late={!table.lookingBack} />
      {(['foe', 'you'] as const).map((who) => <Lamp key={who} who={who} at={at} lit={!clears && (ended ? act === 'comes' || act === 'counts' || winner === null || winner === who : board.leader === who)} after={ended || table.lookingBack ? 0 : board.turn > 1 ? RINGS_MS : BEGINS_MS} told />)}
      {(['foe', 'you'] as const).map((who) => <Places key={who} who={who} at={at} board={board} leading={leading} over={over} beat={beat} late={late} stake={stakeOf(board, ended !== null)} house={clears ? cleared(counting.of[who]) : counting.of[who]} score={counting.scores[who]} comes={counting.comes[who]} tells={counting.tells[who]} grown={counting.grown[who]} />)}
      {!clears && <Sill at={at} board={board} over={over} fight={fight} struck={struck} stands={new Set(spots.flatMap((s) => (s.where === 'sill' ? [s.id] : [])))} />}
      <Painted rank={FIRST} job={{ what: 'lap', at, px }} late={dusk * 0.5} className="cats-lap" style={{ left: 0, top: at.lap.y - 60, width: at.W, height: at.H - at.lap.y + 60, zIndex: Z.lap }} />
      <div className="cats-blanket" data-hand="" style={{ left: 0, top: at.lap.y, width: at.W, height: at.H - at.lap.y, zIndex: Z.lap }} />
      {mine(board, table.yours) && (
        <>
          {/* Where your answer goes: beside theirs. Lit while you hold one; let go over what hangs on your wall, it goes back to the hand (`data-hand`). */}
          <span className="cats-meet" data-held={hold ? '' : undefined} data-aimed={hold && aim ? '' : undefined} style={{ left: at.stand.you.x, top: at.stand.you.y, zIndex: Z.sill, '--u': `${at.standU * at.s}px` } as CSSProperties} aria-hidden />
          {hold && <div className="cats-wall" data-hand="" style={{ ...areaOf(at.wall), zIndex: Z.tools - 1 }} aria-hidden />}
        </>
      )}
      {spots.map((s, i) => s.guest ? !clears && <Shade key={`${s.id} ${s.who}${s.ghost ? '~' : ''}`} spot={s} at={at} late={late} /> : <Stander key={s.ghost ? `${s.id}~` : s.id} spot={s} at={at} bout={fight?.bout ?? null} order={i} waits={s.where === 'hand' && !s.ghost && (s.nth ?? 0) >= dealt} stands={stands.current} veiled={veiled.current && s.id === board.trick?.lead} carry={going && (s.id === going.best || s.id === going.lost) && !s.ghost ? going : null} patches={s.away ? null : s.where === 'ears' ? leaves : patches[s.who]} />)}
      {(['foe', 'you'] as const).map((who) => <div key={who} ref={sews[who]} className="cats-patches" data-who={who} style={{ zIndex: who === 'foe' ? Z.foe + 3 : Z.signs - 1 }} />)}
      <div ref={pin} className="cats-patches cats-leaves" style={{ zIndex: Z.gone }} />
      <div className="cats-fx" data-behind="" style={{ zIndex: Z.sill + 1 }} aria-hidden />
      <div className="cats-told" style={{ zIndex: Z.fx }} aria-hidden><Chips chips={counting.chips} at={at} spots={spots} /></div>
      <div ref={fx} className="cats-fx" style={{ zIndex: Z.fx }} aria-hidden />
      <Tools at={at} board={board} />
      {/* The light of the two houses: while the points are counted it is low in both; then it comes back to the one that won, and goes out in the other. */}
      {ended && (['foe', 'you'] as const).map((who) => <div key={who} className="cats-out" data-who={who} data-light={clears ? 'on' : act === 'comes' || act === 'counts' ? 'low' : winner === null || winner === who ? 'on' : 'off'} style={who === 'foe' ? { ...areaOf(at.opp), zIndex: Z.ears } : { ...areaOf(between(at)), zIndex: Z.tools }} aria-hidden />)}
      {ended && isCounted(board) && <Tally at={at} board={board} act={act} won={ended.won} />}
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
    return boutOf(best.breed, away, hardOf(trick, board), ms, at.k * at.s, 100 * at.standU * at.s, grow, beat.takes ? mouthOf(best.key, at.standU * at.s).x : undefined, (trick.number ?? 0) - (trick.answer_number ?? 0));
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
      if (!document.querySelector('.t-covered, .cats-veil[data-waits]')) bring((n) => (n >= 12 ? Infinity : n + 1));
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

/** A round begins, and one house leads it; and you are asked for an answer. Each time, whoever was asked before: whoever answers and leads next is asked twice, and nothing said so (the film report, 2026-12-29). */
function useTurns(table: BoardProps<CatsBoard>['table'], board: CatsBoard, fx: React.RefObject<HTMLElement>) {
  const { yours, lookingBack } = table, { phase, turn, leader } = board, asks = yours && phase === 'choose' && !lookingBack, answers = mine(board, yours) && !lookingBack, covered = useCovered(), began = useRef(table.step?.n === 0 && !lookingBack ? 0 : turn), room = () => fx.current?.closest('.cats') ?? null;
  useEffect(() => {
    if (covered || lookingBack || phase === 'over') return;
    if (turn > began.current) leadScene(room(), leader, began.current ? RINGS_MS : BEGINS_MS);
    began.current = turn; // a round that is taken back begins again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, leader, covered, lookingBack]);
  useEffect(() => {
    if (answers) turnScene(room());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers]);
  useEffect(() => {
    if (asks) say('perks'); // those who may be chosen sit up
  }, [asks]);
}

/** What the room does by itself: a place answers the cat held over it, a round is rung in, a bowl turns. How the match ends is in Tally.tsx. */
function useScenes(at: Layout, board: CatsBoard, beat: CatBeat | null, late: number, over: PlaceName | null, fx: React.RefObject<HTMLElement>) {
  const room = () => fx.current?.closest('.cats') ?? null, was = useRef(board.turn);
  useEffect(() => {
    if (over) overScene(room(), over);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);
  useEffect(() => {
    if (!beat?.side) return;
    if (beat.kind === 'fills') didScene(room(), beat as Work, at);
    for (const one of beat.works ?? []) didScene(room(), one, at, late);
    if (beat.kind === 'sick') sickScene(room(), beat.side, at);
    if (beat.kind === 'well') wellScene(room(), beat.side);
    if (beat.sent_by && beat.sent_by !== beat.cat) sendScene(room(), beat, at);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
  useEffect(() => {
    if (board.turn > was.current) moves(room()?.querySelector('.cats-clock'), [0, -7, 7, -6, 6, -4, 3, 0].map((n) => ({ transform: `rotate(${n}deg)` })), 520, { delay: RINGS_MS });
    was.current = board.turn;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board.turn]);
}

/** Paint what is about to be wanted while nobody waits: how a cat hangs when it is taken up, jumps, and lies down; and in the last round how everybody sits who may wake up at its end, and runs when the next match is asked for, and what stands on the last page. */
function useWarm(at: Layout, { you, foe, cards, turn, rounds }: CatsBoard) {
  const hand = you.hand.join();
  useEffect(() => {
    if (turn < rounds) return;
    for (const [house, { u }] of [[you, at.you], [foe, at.foe]] as const) for (const id of [...PLACES.flatMap((p) => house[p]), ...house.hand]) if (cards[id]) for (const pose of ['sit', 'leap'] as const) void bake(catJob(cards[id].key, pose, u * at.s), LATER);
    for (const { head } of [you, foe]) for (const [pose, mood] of [['sit', 'up'], ['sit', 'back'], ['loaf', 'back']] as const) void bake(catJob(head.key, pose, at.tally.u * at.s, mood), LATER);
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
export function Butterfly({ at }: { at: Layout }) {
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

function Curtains({ at, px, dusk }: { at: Layout; px: number; dusk: number }) {
  return (
    <>
      {at.curtains.map(({ x, y, w, h }, i) => (
        <Painted key={i} job={{ what: 'curtain', w, h, px, flip: i === 1 }} late={dusk * 0.8} className="cats-curtain" stirs style={{ left: x, top: y, width: w, height: h, zIndex: Z.curtain, transformOrigin: i ? '80% 0' : '20% 0' }} />
      ))}
    </>
  );
}

/** A string of small lights along the hedge. They go on as the last round is rung in. */
export function Lights({ at, lit = false, late = false }: { at: Layout; lit?: boolean; late?: boolean }) {
  const { win, hedge, phone } = at, n = phone ? 9 : 15, left = win.x + win.w * 0.03, wide = win.w * 0.94, sag = hedge.h * 0.34, y = (i: number) => hedge.y - hedge.h * 0.18 + sag * (1 - Math.abs(((i % 3) - 1.5) / 1.5) ** 2) * 0.8, x = (i: number) => left + (wide * (i + 0.5)) / n, r = (phone ? 2.6 : 4.4) * Math.max(at.s, phone ? 1 : 0.62);
  return (
    <svg className="cats-string" data-lit={lit ? '' : undefined} width="1" height="1" style={{ left: 0, top: 0, zIndex: Z.hedge + 1, '--on': late && lit ? `${RINGS_MS}ms` : '0ms' } as CSSProperties} aria-hidden>
      <path d={`M${left} ${y(0)}${Array.from({ length: n }, (_, i) => `L${x(i)} ${y(i)}`).join('')}L${left + wide} ${y(0)}`} />
      {Array.from({ length: n }, (_, i) => <circle key={i} cx={x(i)} cy={y(i) + r} r={r} style={{ '--nth': i, '--ink': ['#ffd978', '#ff9fb4', '#a9e3c6', '#ffc58a'][i % 4] } as CSSProperties} />)}
    </svg>
  );
}

/** The lamp of a house: it burns in the one that leads this round, and at the end in the one that has won. `after`: so long after the board has it, ms. */
export function Lamp({ who, at, lit = false, after = 0, told = false }: { who: Who; at: Layout; lit?: boolean; after?: number; /** What it means is told to who points at it. */ told?: boolean }) {
  const { x, y, w } = at.lamps[who], u = w / 100, was = useRef(lit);
  useEffect(() => {
    if (lit && !was.current) say('lamp', { after: after / 1000 + 0.08, pitch: who === 'you' ? -5 : -2, theirs: who === 'foe', pan: panOf(x, at) });
    was.current = lit;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lit]);
  return (
    <span className="cats-lamp" data-who={who} data-lit={lit ? '' : undefined} style={{ left: x, top: y, zIndex: who === 'you' ? Z.places : 1, '--u': `${u}px`, '--on': `${after && after + 60}ms` } as CSSProperties} aria-hidden>
      <i />
      <svg viewBox="-60 -10 120 84" width={120 * u} height={84 * u} data-look={told ? 'lamp' : undefined} data-small="no">
        <path d="M0 -10V22" stroke="#4a3a55" strokeWidth="4" />
        <circle className="cats-bulb" cy="56" r="13" />
        <path className="cats-shade-of" d="M-13 20H13C20 32 46 38 52 58H-52C-46 38 -20 32 -13 20Z" />
        <path d="M-52 58H52" stroke="#fff4dc" strokeWidth="5" strokeLinecap="round" /><path d="M-30 50C-24 40 -14 36 -8 26" stroke="#fff" strokeOpacity=".34" strokeWidth="5" fill="none" strokeLinecap="round" />
      </svg>
    </span>
  );
}

/** Which part of those who may meet the cat you carry beats it; null while you carry none. */
const daring = (bet: Bet | null, hold: Hold | null) => (hold && bet?.rivals.length ? bet.rivals.filter(([, , beats]) => beats).length / bet.rivals.length : null);

/** The ears of one of them behind the hedge, the `n`th of so many. `rises`: it comes up there after so many ms. */
function Ears({ at, n, of, gap, dares, rises }: { at: Layout; n: number; of: number; gap: number; dares?: boolean; rises?: number }) {
  const x = at.ears.x + (n - (of - 1) / 2) * gap, w = 58 * at.ears.u * at.s * 1.5;
  return (
    <svg className="cats-ears" data-their-hand="" data-may-stir={rises === undefined ? '' : undefined} data-look={rises === undefined ? 'foe_unseen' : undefined} data-small="no" data-dares={dares} data-rises={rises === undefined ? undefined : ''} viewBox="0 0 60 60" style={{ left: x - w / 2, top: at.ears.y - w * 1.2, width: w, height: w, zIndex: Z.ears, ...(rises === undefined ? {} : { '--rises': `${rises}ms` }) } as CSSProperties} aria-hidden>
      <path d="M7 60C4 44 5 30 8 5L23 20Q30 18 37 20L52 5C55 30 56 44 53 60Z" />
      <path className="cats-ear-in" d="M12 15 20 23 13 30ZM48 15 40 23 47 30Z" />
      <circle cx="21" cy="37" r="3.6" /><circle cx="39" cy="37" r="3.6" />
    </svg>
  );
}
/** They have run behind the hedge, and look over it one after another, as many as a hand has, there where the match has them: so somebody is there while the page turns. */
export function LookOver({ at, after }: { at: Layout; after: number }) {
  useEffect(() => say('perks', { after: after / 1000, theirs: true, pitch: 3, pan: panOf(at.ears.x, at) }), []); // eslint-disable-line react-hooks/exhaustive-deps
  return <>{Array.from({ length: rules.hand }, (_, i) => <Ears key={i} at={at} n={i} of={rules.hand} gap={at.ears.w / rules.hand} rises={after + ((i * 5) % rules.hand) * 55} />)}</>;
}

/** Behind the hedge: ears of those in their hand that you cannot see. When you hold a cat over a place, as many as may beat it there (`dare`, a part of them) look out, and the others duck. */
function Neighbours({ at, board, dare }: { at: Layout; board: CatsBoard; dare: number | null }) {
  const known = board.foe.hand.length, all = Math.max(board.foe.hand_size, known), gap = at.ears.w / Math.max(rules.hand, all), dares = dare === null ? 0 : Math.ceil(dare * (all - known));
  return (
    <>
      {Array.from({ length: all - known }, (_, i) => {
        const n = known + i;
        return <Ears key={n} at={at} n={n} of={all} gap={gap} dares={dare === null ? undefined : (i * 3) % (all - known) < dares} />;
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

/** `now`: the house as far as its points have been counted. `score`: what of them has got to its plate, and `comes`: when the first of this beat do. `tells`: its cats tell them in this beat, and nothing floats off its numbers. `grown`: how large its plate is. */
function Places({ who, at, board, stake, house: now, score, comes, tells, grown, leading, over, beat, late }: { who: Who; at: Layout; board: CatsBoard; stake: PlaceName | null; house: House; score: number; comes: number; tells: boolean; grown: number; leading: boolean; over: PlaceName | null; beat: CatBeat | null; late: number }) {
  const side = useLate(now, late);
  const house: HouseAt = at[who], mine = who === 'you', s = at.s, z = mine ? Z.places : 1, edge = at.phone ? 30 * s : 0;
  const bowl = house.bowl.w / 150, fill = side.counts.bowl / Math.max(1, side.holds);
  const fights = beat?.kind === 'meets' || beat?.kind === 'bout'; // the plate of your sunbeam hangs on the sill, and lay over the paws of the one that fights before it
  const scene = beat?.side !== who ? undefined : beat.kind === 'sick' || beat.kind === 'falls' ? 'sick' : beat.kind === 'well' ? 'well' : undefined; // it is called until all of it is counted
  return (
    <>
      {PLACES.map((p) => {
        const look = { 'data-look': `${who}_${p}`, 'data-stake': stake === p ? '' : undefined, 'data-over': over === p ? '' : undefined, 'data-lit': leading ? '' : undefined };
        return mine
          ? <Place key={p} name={p} theirs={p} label={NAMES[p]} className="cats-place" {...look} data-of={p} style={{ ...areaOf(house.touch[p]), zIndex: z }} />
          : <div key={p} className="cats-place" {...look} data-of={p} data-theirs="" style={{ ...areaOf(house.touch[p]), zIndex: z }} />;
      })}
      {!house.away?.includes('bowl') && <span className="cats-at cats-bowl" data-who={who} data-scene={scene} style={{ left: house.bowl.x, top: house.bowl.y, zIndex: (mine ? Z.you + 7 : Z.foe + (house.round && side.counts.bowl >= CROWD ? 1 : 2)) }}>
        <Painted job={{ what: 'bowl', fill: Math.min(1.5, Math.round(fill * 4) / 4), sick: side.sick, px: pxFor(bowl) }} style={{ left: BOWL_BOX[0] * bowl, top: BOWL_BOX[1] * bowl, width: BOWL_BOX[2] * bowl, height: BOWL_BOX[3] * bowl }} />
        {scene === 'sick' && <b className="cats-sick-word">Sick!</b>}
      </span>}
      {PLACES.map((p) => <PlaceSign key={p} who={who} house={side} told={tells} late={late || undefined} place={p} size={house.signOf?.[p] ?? house.sign} chip={house.away?.includes(p)} over={leading ? over : null} under={leading ? over : undefined} up={mine && !at.phone ? house.signs[p].y - house.touch[p].y - 14 * s : undefined} ends={mine ? [house.touch[p].x + edge - house.signs[p].x, house.touch[p].x + house.touch[p].w - edge - house.signs[p].x] : undefined} tall={mine ? [house.touch[p].y - house.signs[p].y, house.touch[p].y + house.touch[p].h - house.signs[p].y] : undefined} k={s} style={{ left: house.signs[p].x, top: house.signs[p].y, zIndex: !mine ? Z.foe + 3 : p === 'sunbeam' && !at.phone && fights ? Z.sill + 1 : Z.signs }} />)}
      {house.away?.map((p) => <span key={p} className="cats-chip-of" style={{ left: house.signs[p].x - house.signOf![p] * 0.5, top: house.signs[p].y, zIndex: mine ? Z.signs : Z.foe + 3 }} aria-hidden><Token place={p} size={house.signOf![p] * 0.9} /></span>)}
      <Head who={who} house={house} side={side} score={score} comes={comes} told={tells} grown={grown} board={board} s={s} mine={mine} over={over} />
    </>
  );
}

function Head({ who, house, side, score, comes, told, grown, board, s, mine, over }: { who: Who; house: HouseAt; side: House; score: number; comes: number; told: boolean; grown: number; board: CatsBoard; s: number; mine: boolean; over: PlaceName | null }) {
  const { head, next } = board[who], u = house.head.u * s, wide = 100 * u;
  return (
    <>
      <Thing id={`${who}_head`} className="cats-thing cats-boss" style={{ left: house.head.x - wide / 2, top: house.head.y - 116 * u, width: wide, height: 116 * u, zIndex: mine ? Z.you : Z.foe }}>
        <span className="cats-act" style={{ left: wide / 2, top: 116 * u }}><Cat k={head.key} pose="sit" u={u} first /></span>
      </Thing>
      <Score who={who} house={side} n={score} comes={comes} told={told} grown={grown} size={house.score.h} over={over} style={{ left: house.score.x, top: house.score.y, zIndex: (mine ? Z.signs : Z.foe + 3) + (grown > 1 ? 1 : 0) }} />
      <span className="cats-rule" style={{ ...areaOf(house.rule), zIndex: mine ? Z.you : Z.foe }}>
        <span className="cats-frame" data-look={`${who}_head`} data-small="no" data-who={who} data-works={next > 0 && /\{gift/.test(board.cards[`${who}_head`]?.says ?? '') ? '' : undefined}><Marks says={board.cards[`${who}_head`]?.says} high={house.rule.h * 0.8} wide={house.rule.w * 0.9} /></span>
      </span>
      {next > 0 && board.phase !== 'over' && <span className="cats-next" data-look={`${who}_next`} data-small="no" data-who={who} style={{ left: house.next[0], top: house.next[1], zIndex: mine ? Z.signs : Z.foe + 3 }}><Mark of={`gift:+${next}`} size={Math.max(28, house.score.h * 0.56)} /></span>}
    </>
  );
}

/** The place the cat in hand hangs over, or hung over last: whoever goes to look at the faces of those that may answer finds them there still (they went as the pointer left the place: a player, 2026-12-29). */
function useNear(hold: Hold | null, over: PlaceName | null): PlaceName | null {
  const last = useRef<{ of: string | null | undefined; place: PlaceName | null }>({ of: null, place: null }), of = hold?.source;
  if (over || last.current.of !== of) last.current = { of, place: over };
  return last.current.place;
}

/** What the trick is about, between the two cats: the place, and which number wins it; before that, whose move it is. All of it in signs, that say themselves to who points at them (`stake` of the board). */
function Sill({ at, board, over, fight, struck, stands }: { at: Layout; board: CatsBoard; over: PlaceName | null; fight: Fight | null; struck: boolean; stands: Set<string> }) {
  const { hold, table } = usePlay<CatsBoard>(), stage = stageOf(board, table), { trick } = board, phase = board.phase === 'lead' && trick ? 'answer' : board.phase, // they lead just now
    near = useNear(hold, over), bet = betOf(board, hold, near), rivals = trick?.by === 'foe' && !trick.covered ? null : trick?.covered ? covered(board, bet) : bet?.rivals;
  const held = hold?.source ? board.cards[hold.source] : undefined;
  const mine = table.yours, place = trick?.place ?? null; // while one is carried its place says what it is worth, and nothing else does
  const size = (at.phone ? 58 : 92) * at.s, best = trick && bestOf(trick, board), ring = still() ? { ...ringOf(at), half: (at.stand.you.x - at.stand.foe.x) / 2, grow: 1 } : ringOf(at), big = at.standU * at.s * ring.grow; // where nothing moves they stay where they sit
  const about = trick && phase === 'answer', gives = at.phone; // two that go for the middle leave it no room there
  const [marks, high]: [string[], number] = struck && about ? [{ tie: ['brass:=', 'arrow'], smaller: ['low'], bigger: ['high'], power: [] }[trick.why ?? 'power'], 0.5]
    : about ? [[trick.smaller_wins ? 'low' : 'high'], 0.5]
      : phase === 'lead' && hold ? [mine && over && held?.breed === 'scrappy' ? ['low'] : [], 0.6]
        : phase === 'lead' && !table.over ? [[board.leader === 'you' ? 'arrow' : 'arrow:theirs'], 0.8]
          : phase === 'place' && mine ? [['signpost'], 1] : [[], 0];
  const chooses = phase === 'choose' && trick ? best : null, boss = at[board.leader].head, starts = at.phone && board.leader === 'you' ? at.lamps.you : { x: boss.x, y: boss.y - 60 * boss.u * at.s }, from = { '--from-x': `${starts.x - at.stake.x - at.stake.w / 2}px`, '--from-y': `${starts.y - at.stake.y - at.stake.h / 2}px` }; // it comes from whoever leads, and points at the other one: on the sill yours sits on the right
  const beatenBy = trick?.winner ? trick.winner === trick.by ? [trick.answer, trick.answer_number] as const : [trick.lead, trick.number] as const : null, loser = beatenBy && board.cards[beatenBy[0] ?? ''], collar = loser ? tagAt(loser.key, 'sit', big) : null;
  const beaten = loser && collar && beatenBy[1] != null ? { key: loser.key, number: beatenBy[1], x: collar[0], y: collar[1] } : null; // whose number is knocked off, and where its collar is
  return (
    <>
      <span className="cats-stake" data-aside={fight?.bout ? (fight.bout.ends ? 'took' : gives ? 'gave' : '') : undefined} data-gives={stage === 'meets' && gives ? '' : undefined} data-chooses={chooses ? '' : undefined} style={{ ...areaOf(at.stake), zIndex: Z.sill, ...(fight?.bout ? { '--ms': `${fight.bout.ms}ms` } : {}) } as CSSProperties}>
        {(place || about) && <span className="cats-stake-place" data-look="stake" data-small="no"><Token key={place ?? '?'} place={place} size={size} /></span>}
        {marks.length > 0 && <span className="cats-stake-marks" data-look="stake" data-small="no" key={marks.join()}>{marks.map((of) => (of.startsWith('arrow') && phase === 'lead' ? <span key={of} className="cats-lead" data-who={board.leader} style={{ width: size * high, height: size * high, '--big': `${size * high * 2}px`, '--on': `${board.turn > 1 ? RINGS_MS : BEGINS_MS}ms`, ...from } as CSSProperties}><Mark of={of} size={size * high * 2} /></span> : <Mark key={of} of={of} size={size * high} />))}</span>}
        {chooses && <span className="cats-stake-marks" data-small="no" data-look={(trick!.winner === trick!.by ? trick!.lead : trick!.answer) ?? undefined}><Marks says={chooses.says} high={size * 0.6} wide={at.stake.w} told /></span>}
      </span>
      {rivals && !trick?.answer && <Rivals rivals={rivals} box={at.rivals[trick?.covered ? 'covered' : 'open']} blanket={trick?.covered ? { x: at.stand[trick.by].x, y: at.stand[trick.by].y - 46 * at.standU * at.s } : null} held={hold !== null} bold={at.low} />}
      {fight?.bout && fight.best.breed === 'scrappy' && !still() && <Cloud bout={fight.bout} u={big * 0.62} style={{ left: ring.mid, top: ring.y - 62 * big, zIndex: Z.stand + 4 }} />}
      {fight?.bout && trick?.winner && (struck || !still()) && (
        <Blow of={fight.best.key} bout={fight.bout} hard={hardOf(trick, board)} u={big * 0.72} over={fight.best.breed === 'scrappy' ? Z.stand + 5 : Z.curtain} style={{ left: fight.best.breed === 'scrappy' ? ring.mid : ring.mid + (trick.winner === 'you' ? -ring.half : ring.half), top: ring.y - 66 * big }} />
      )}
      {fight?.bout && struck && !still() && trick?.winner && beaten && ( // over both of them: the one that won often sits on the other
        <Knocked key={beaten.key} n={beaten.number} bout={fight.bout} hard={hardOf(trick, board)} way={trick.winner === 'you' ? -1 : 1} r={at.tag * 1.12 * ring.grow} down={-beaten.y - at.tag * 0.9 * ring.grow} at={at} style={{ left: ring.mid + (trick.winner === 'you' ? -ring.half : ring.half) + beaten.x, top: ring.y + beaten.y, zIndex: Z.curtain + 1 }} />
      )}
      {trick?.covered && !trick.lead && <span className="cats-under" style={{ '--from-x': `${at.ears.x - at.ears.w * 0.3 - at.stand.foe.x}px`, '--from-y': `${at.hedge.y - at.stand.foe.y}px` } as CSSProperties}><Drawing name="blanket" u={at.standU * at.s} style={{ left: at.stand[trick.by].x, top: at.stand[trick.by].y, zIndex: Z.stand }} /><i data-look="blanket" data-small="no" style={{ left: at.stand[trick.by].x - 52 * big / ring.grow, top: at.stand[trick.by].y - 104 * big / ring.grow, width: 104 * big / ring.grow, height: 104 * big / ring.grow, zIndex: Z.words }} /></span>}
      {trick && (phase === 'answer' || phase === 'place') && [trick.lead, trick.answer].map((id, i) => id && stands.has(id) && <Does key={id} id={id} leads={i === 0} at={at} board={board} trick={trick} struck={struck || phase === 'place'} walks={fight?.home === id} quiet={!struck && (stage === 'meets' || stage === 'bout')} />)}
    </>
  );
}

/** What a cat on the sill does, in its signs, under it. `quiet`: they go at each other. When that is decided, what came true is lit, and the rest fades. `walks`: it lost, and goes home. */
function Does({ id, leads, at, board, trick, struck, walks, quiet }: { id: string; leads: boolean; at: Layout; board: CatsBoard; trick: Trick; struck: boolean; walks: boolean; quiet: boolean }) {
  const card = board.cards[id], who: Who = leads === (trick.by === 'you') ? 'you' : 'foe', { x, y } = at.marks[who], other = board.cards[(leads ? trick.answer : trick.lead) ?? ''];
  const lay = useRef(0); // before anybody was taken home, or traded
  if (!struck && trick.place) lay.current = board[who].counts[trick.place];
  const told = comesTrue(card?.says, {
    there: trick.place ? struck ? lay.current : board[who].counts[trick.place] : undefined,
    won: struck ? trick.winner === who : null, leads, place: trick.place, counts: ((leads ? trick.parts : trick.answer_parts) ?? []).some(([what]) => what === 'power'), by: trick.why === 'power', hushed: hushes(other), theirs: who === 'foe',
  });
  if (!card) return null;
  return (
    <span className="cats-does" data-look={id} data-small="no" data-quiet={quiet ? '' : undefined} style={{ left: x, top: y, zIndex: Z.words }}>
      <Marks key={struck ? 'told' : ''} says={walks ? '{home}' : card.says} high={at.marks.high} wide={at.marks.wide} told={walks || (told && !struck ? null : told)} />
    </span>
  );
}

/** The cat that won. */
const bestOf = (trick: Trick, board: CatsBoard): CatCard | undefined => board.cards[(trick.winner === trick.by ? trick.lead : trick.answer) ?? ''];

function Tools({ at, board }: { at: Layout; board: CatsBoard }) {
  const { table, bind, marked, fires } = usePlay<CatsBoard>(), s = at.s, undo = table.undo.can, { library, comes, stays = [] } = board.you, basket = useSaid('basket'), clock = useSaid('clock');
  const pass = table.moves.find((m) => m.kind === 'pass'), does = !!marked || !!fires, go = table.watching || does || !!pass;
  return (
    <>
      {/* It counts the cats that still come, and not those that stay in it to the end. */}
      <div ref={bind('zone:you.library')} className="cats-basket" {...basket} data-say={stays.length ? `${basket['data-say']}\n${stays.map(([key, n]) => `{face:${key} ${n}}`).join('')}` : basket['data-say']} style={{ left: at.basket.x - at.basket.w / 2, top: at.basket.y - at.basket.w * 0.66, width: at.basket.w, height: at.basket.w * 0.7, zIndex: Z.basket }}>
        <Drawing name={comes > 0 ? 'basket' : library ? 'basket-rest' : 'basket-empty'} u={at.basket.w / 176} style={{ left: '50%', top: '86%' }} />
        {comes > 0 && <span className="cats-basket-count">{comes}</span>}
      </div>
      <div className="cats-tools" data-picks={does ? '' : undefined} style={{ ...areaOf(at.tools), zIndex: Z.tools, '--free': `${at.W - at.tools.x - at.tools.w - 24 * s}px` } as CSSProperties}>
        {!at.phone && <Drawing name={undo || fires ? 'yarn' : 'yarn-off'} className="cats-yarn" u={0.98 * s} style={{ left: '25%', top: 46 * s }} />}
        {!at.phone && <span className="cats-clock-at" {...clock}><Drawing name={go ? 'clock' : 'clock-off'} n={board.turn} u={0.88 * s} className={go ? 'cats-clock cats-rings' : 'cats-clock'} style={{ left: '50%', top: 50 * s }} /></span>}
        <Controls>{marked && pass && <MoveButton move={pass} className="cats-keep">{pass.label}</MoveButton>}</Controls>
      </div>
    </>
  );
}
