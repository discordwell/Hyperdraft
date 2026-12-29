/** The machine hall. Two shops face each other over a yellow line; the crane is in your hands on your turn. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Place, usePlay, type Preview } from '../../kit';
import { still } from '../../kit/motion';
import { introSeen, lessonAt, markIntro } from '../../memory';
import type { BoardProps } from '../../module';
import type { Beat, Who } from '../../types';
import { benchOf, hallOf } from './art';
import { Begin, begins } from './Begin';
import { Bench } from './Bench';
import { Clock, Crane, isLifted, liftsMs, Plate, useLoad } from './Crane';
import { BeforeHand, Chalk, Core, MachineAt, Programs, RobotAt, TheirStore, YardAt, type Torn } from './Floor';
import { isBlow, setsOut, strikesAs, timesOf, type Blow, type Clock as Times } from './beat';
import { foresee, NOTHING } from './foresee';
import SAID from './said.json';
import { coreAt, grownSpot, hallFor, homesOf, homeward, meets, placesOf, sending, settingOut, sizeOf, yardOf, type Hall, type Homes, type Lying, type Meets, type Spot } from './layout';
import { bolted, partsOf } from './Machine';
import { fetchForMatch, fetchPhotographs } from './pictures';
import { useTurnGoes } from './Shift';
import { Smash } from './Smash';
import { isShot } from './strike';
import { isDead, shopOf, type Clankers, type Robot } from './types';

function useHall(): [(el: HTMLElement | null) => void, Hall] {
  const [el, setEl] = useState<HTMLElement | null>(null);
  // The window's own size until it is measured, so that everything a move is about stands there from the first moment.
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight - (window.innerWidth <= 700 ? 44 : 40) }));
  useLayoutEffect(() => {
    if (!el) return;
    const measure = () => setSize((was) => (was.w === el.clientWidth && was.h === el.clientHeight ? was : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [el]);
  return [setEl, useMemo(() => hallFor(size.w || 1280, size.h || 720), [size])];
}

/** A beat with its clock, and who strikes in it. */
export interface Struck {
  beat: Beat & Blow;
  blow: boolean;
  clock: Times;
}
/** Until a blow has got there, everybody stands as before it: nobody loses a part, or falls, while the other still draws back. */
function useStanding(board: Clankers, { beat, beatMs }: BoardProps<Clankers>['table']): { board: Clankers; struck: Struck | null; there: boolean } {
  const stood = useRef(board), [done, setDone] = useState<typeof beat>(null), told = useRef<Struck | null>(null);
  if (told.current?.beat !== beat) told.current = beat && !still() ? { beat, blow: isBlow(beat, stood.current) || !!(beat as Beat & Blow).thrown || !!(beat as Beat & Blow).fires, clock: timesOf(beat, stood.current, beatMs) } : null;
  const struck = told.current, waits = beat !== done && struck ? struck.clock.gives : 0;
  useLayoutEffect(() => {
    if (!waits) return;
    const timer = setTimeout(() => setDone(beat), waits);
    return () => clearTimeout(timer);
  }, [beat, waits]);
  useLayoutEffect(() => {
    if (!waits) stood.current = board;
  });
  return { board: waits ? stood.current : board, struck, there: !waits };
}

/** Where a part sat on the robot that has just lost it. */
function tornFrom(id: string, { board, places }: { board: Clankers; places: Map<string, Spot> }, met: ReadonlyMap<string, Meets>): Torn | null {
  if (board.yard.includes(id)) return null;
  for (const who of ['you', 'foe'] as const) {
    const robotId = board[who].robots.find((r) => (board.cards[r] as Robot).parts.includes(id)), home = robotId && places.get(robotId);
    if (!robotId || !home) continue;
    const spot = grownSpot(home, met.get(robotId)); // in a fight, from where it fights
    const robot = board.cards[robotId] as Robot, { w, h } = sizeOf(robot, spot), p = bolted(robot, partsOf(board, robot), w, h, who === 'you' ? -1 : 1).find((o) => o.id === id);
    if (p) return { x: spot.x - w / 2 + p.x, y: spot.y - h + p.y, w: p.w, turn: p.turn, way: who === 'you' ? 1 : -1 };
  }
  return null;
}

/** When a whole crowd is sent, or steps into the way, the ones after the first follow on its heels. */
function useCrowd({ coming, step, next }: BoardProps<Clankers>['table']) {
  const on = useRef(next);
  on.current = next;
  const follows = coming && (coming.kind === 'send' || coming.kind === 'block') && step?.kind === coming.kind && coming.by === step.by ? coming.n : null;
  useEffect(() => {
    if (follows === null) return;
    const timer = setTimeout(() => on.current(), 170);
    return () => clearTimeout(timer);
  }, [follows]);
}

/** What the crane's sign says: what a card asks, or what is asked of you at the start. */
function asks(board: Clankers, yours: boolean): string | null {
  if (board.question) return board.question.side === 'you' ? board.question.words : null;
  if (board.phase === 'mulligan' && yours) return 'Mark what you do not want: you draw as many new';
  if (board.phase === 'attacking' && board.attack?.by === 'foe') return 'They attack'; // from the first one that revs up
  return null;
}


/** Nobody has shown him yet, neither the lesson nor a match before: what it is all about stands over the first question, until that is answered. */
function useGreeting(asked: boolean): boolean {
  const [isNew] = useState(() => !introSeen('clankers')), read = useRef(false);
  useEffect(() => {
    if (asked) read.current = true;
    else if (isNew && read.current) markIntro('clankers');
  }, [asked, isNew]);
  return isNew && asked;
}

/** Ms for which an order stays on the sign once its card has come. */
const LASTS = 3000;
/** What they have built or welded stays to be read while the hall goes on, until the sign is wanted for something else (`gives`): reading it costs nobody time. */
/** `shown`: the card of theirs that is held up now: over the sign of the one before it both could not be read (a new player on a phone, 2026-12-29). */
function useLasting<T extends { id: string }>(order: T | null, gives: boolean, shown: string | undefined): T | null {
  const last = useRef<T | null>(null), [, over] = useState(0), id = order?.id;
  useTurnGoes(() => { // it was theirs, and the turn is another's now
    last.current = null;
    over((n) => n + 1);
  });
  if (order) last.current = order;
  else if (gives || (shown && shown !== last.current?.id)) last.current = null;
  useEffect(() => {
    if (id || !last.current) return;
    const timer = setTimeout(() => {
      last.current = null;
      over((n) => n + 1);
    }, LASTS);
    return () => clearTimeout(timer);
  }, [id]);
  return last.current;
}

export function Board({ board: now, table }: BoardProps<Clankers>) {
  const play = usePlay<Clankers>();
  const { board, struck } = useStanding(now, table);
  const [ref, hall] = useHall(), [opens, setOpens] = useState(() => begins(now, table));
  useCrowd(table);
  const { zone, hold, by, preview, bind } = play;
  const happening = !!table.beat || (!!table.coming && table.beats.length > 0);
  const done = !!table.over && !table.lookingBack, seen = useMemo(() => (done ? NOTHING : foresee(board, preview as Preview | null)), [done, board, preview]);

  /** A workshop is down: that is a step before the match is called over. */
  const fallen = done || (!table.lookingBack && Math.min(board.you.workshop, board.foe.workshop) <= 0);

  const on = (who: Who) => (board === now ? zone(`${who}.robots`) : board[who].robots.map((id) => ({ id, ghost: false })));
  const you = on('you'), foe = on('foe');
  const key = [...you.map((c) => c.id), '|', ...foe.map((c) => c.id)].join(), kept = useRef<Homes>();
  const sets = table.lookingBack ? null : sending(table.steps, table.step?.n);
  // While their crane still has a new one on its hook, the others make room for it.
  const { coming } = table, comes = coming?.by === 'foe' && coming.kind === 'build' && !table.beats.length && !board.attack && !still() ? coming.board : null;
  const { laid, homes } = useMemo(
    () => {
      const zoneOf = (who: Who) => (who === 'you' ? you : foe).map((c) => c.id), all = withGhosts(board, preview as Preview | null), at = homesOf(hall, all, zoneOf, kept.current);
      if (comes) {
        const zoneThen = (who: Who) => comes[who].robots, then = placesOf(hall, comes, zoneThen, homesOf(hall, comes, zoneThen, at)), now_ = placesOf(hall, board, zoneOf, at);
        return { laid: new Map([...now_].map(([id, spot]) => [id, then.get(id) ?? spot])), homes: at };
      }
      return { laid: sets && board.attack ? settingOut(hall, board, sets, zoneOf, at) : placesOf(hall, all, zoneOf, at), homes: at };
    },
    // `key` says who stands there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hall, board, key, sets, comes],
  );
  // Whoever has come keeps the place he got. One that is only held over the floor has none yet; and what one looks back at has long been.
  useLayoutEffect(() => {
    if (!table.lookingBack && ![...you, ...foe].some((c) => c.ghost)) kept.current = homes;
  });
  // While blow falls upon blow everybody stays where the first one found him; the gaps are closed once, when all is told.
  // Whoever climbs out of a wreck stands where that one stood.
  const found = useRef(laid), places = useMemo(() => {
    const was = found.current, at = (id: string) => was.get(id) ?? was.get((board.cards[id] as Robot | undefined)?.out_of ?? '');
    if (!(happening || fallen) || ![...laid.keys()].every(at)) return laid; // and once it is over nobody goes home: they hurried back into rank while the workshop burnt, and pulled the eye away (the film report, 2026-12-29)
    return [...laid.keys()].every((id) => was.has(id)) ? was : new Map([...was, ...[...laid.keys()].map((id) => [id, at(id)!] as const)]);
    // `laid` says who stands there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [happening, fallen, laid]);
  useLayoutEffect(() => {
    if (!happening && !fallen) found.current = laid;
  }, [happening, fallen, laid]);
  const cores = useMemo(() => ({ you: coreAt(hall, 'you'), foe: coreAt(hall, 'foe') }), [hall]);
  const fight = !!board.attack;
  const lies = useRef<Lying[]>(), lying_ = useMemo(() => yardOf(hall, board.yard.length, fight, !fight ? [] : [...places].flatMap(([id, spot]) => {
    const card = board.cards[id], size = card && sizeOf(card, spot);
    return size ? [{ x: spot.x, w: size.w, top: spot.y - size.h }] : [];
    // Who stands there is in `places`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  })), [hall, board.yard.length, fight, places]);
  const lying = fallen && lies.current?.length === lying_.length ? lies.current : lying_;
  useLayoutEffect(() => { lies.current = lying; });
  const { s } = hall;
  useEffect(() => {
    void fetchForMatch(now, hall.phone);
    // Once: the paintings are kept.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const known = useRef(0), { steps } = table; // and what comes with a step that is still to be told
  useEffect(() => {
    fetchPhotographs(steps.slice(known.current ? known.current : -1).flatMap((step) => Object.values(step.board.cards)));
    known.current = steps.length;
  }, [steps]);
  // Who strikes in this beat and who stands in the way, at the contact; and those of a crowd who are on their way meanwhile. As it stood when the beat began.
  const { met, sets: setting } = useMemo(() => {
    const out = new Map<string, Meets>(), b = struck?.blow ? struck.beat : null, at = b?.targets?.[0], sets_ = b && at ? setsOut(b, table.beatMs, Math.max(0.6, Math.min(1, (table.pace || 1300) / 1300))) : null;
    const strike = (id: string, among: number) => {
      for (const [who, one] of meets(hall, board, places, cores, id, at!, isShot(strikesAs(b!, board, id)), among)) out.set(who, one);
    };
    if (b?.source && at) {
      [b.source, ...(b.pack ?? [])].forEach(strike);
      sets_?.forEach(({ among }, id) => strike(id, among));
    }
    return { met: out, sets: sets_ };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [struck, hall]);
  const last = useRef({ board, places });
  // The fight is over: they walk home one after another, and the frame leaves that to us (`data-own-way`, only while this is drawn for the first time).
  // One is lifted out of the hall: the others close its gap once it hangs over their heads.
  const { el } = play, { board: was, places: stood } = last.current, walking = useRef<Animation[]>([]), moves = was !== board && !fallen && !table.lookingBack && !still();
  const home = !moves ? null : was.attack && !board.attack ? homeward(hall, stood, places, was.attack, Math.max(0.6, Math.min(1, (table.pace || 1300) / 1300)))
    : table.step && isLifted(was, board, table.step) ? new Map([...places.keys()].filter((id) => stood.has(id)).map((id) => [id, { wait: liftsMs(table.pace) * 0.5, ms: 300 }])) : null;
  // What lies there waits until they are home: both at once pulled the eye two ways.
  const yardWaits = home && was.attack && !board.attack ? 0.8 * Math.max(0, ...[...home.values()].map(({ wait, ms }) => wait + ms)) : undefined;
  useLayoutEffect(() => {
    const { board: shown, places: from } = last.current;
    last.current = { board, places };
    if (shown !== board) for (const walk of walking.current.splice(0)) walk.cancel(); // where it is by now the frame knows, and takes it on from there
    for (const [id, { wait, ms }] of home ?? []) {
      const old = from.get(id)!, to = places.get(id)!, x = (old.x - to.x) * s, y = (old.y - to.y) * s;
      const walk = Math.hypot(x, y) > 2 ? el(`thing:${id}`)?.animate?.([{ translate: `${x}px ${y}px`, scale: String(sizeOf(board.cards[id], old).w / sizeOf(board.cards[id], to).w) }, { translate: '0 0', scale: '1' }], { duration: ms, delay: wait, fill: 'backwards', easing: 'cubic-bezier(.3,.1,.2,1)' }) : null;
      if (walk) walking.current.push(walk);
    }
  });
  // Somebody has fallen in this beat: once that is seen, the others close the gap. (What moves between two steps the frame moves.)
  const begun = struck?.beat ?? null, shown = useRef({ beat: begun, places, lying });
  useLayoutEffect(() => {
    const was = shown.current;
    shown.current = { beat: begun, places, lying };
    if (!begun || was.beat !== begun || was.places === places || still()) return;
    for (const [id, to] of places) {
      const from = was.places.get(id), x = from && (from.x - to.x) * s, y = from && (from.y - to.y) * s;
      if (from && Math.hypot(x!, y!) > 2) el(`thing:${id}`)?.animate?.([{ translate: `${x}px ${y}px`, scale: String(sizeOf(board.cards[id], from!).w / sizeOf(board.cards[id], to).w) }, { translate: '0 0', scale: '1' }], { duration: 280, delay: 130, fill: 'backwards', easing: 'cubic-bezier(.3,.1,.2,1)' });
    }
  }, [begun, places, lying, el, s]);
  // Who is meant by the line of "What happened" that is pointed at, or whose moment is looked at: of three alike a number said nothing (2026-12-28).
  const line = play.looking?.at?.closest('.t-log') ? play.looking.id : table.lookingBack ? table.step?.source : null;
  const shops: Record<Who, ReturnType<typeof shopOf>> = { you: shopOf(board.cards[board.you.core]?.name), foe: shopOf(board.cards[board.foe.core]?.name) };
  const mine = hold?.source ? board.you.robots.includes(hold.source) : false;
  const lifts = hold?.source ? board.you.hand.includes(hold.source) || board.yard.includes(hold.source) : !!table.coming && /^(weld|yard)$/.test(table.coming.kind);
  // One of your own robots, picked up and let go on your half, stays there: it goes only over the line (the place "over").
  const stays = mine && by === 'drag' && !(hold?.source && board.attack?.lanes.some((l) => l.attacker === hold.source));
  const sent = mine && by === 'drag' && !stays; // and one that is sent already comes back only on your own half
  const goes = mine && !seen.attack?.lanes.some((l) => l.attacker === hold!.source) && table.moves.some((m) => m.kind === 'send' && m.source === hold!.source && !m.why_not) ? hold!.source : null;
  const recalled = mine && by !== 'drag' && table.moves.some((m) => m.kind === 'back' && m.source === hold!.source && !m.why_not) ? hold!.source : null;
  const guards = !happening && board.phase === 'blocks' && board.to_move === 'you' && table.yours && !board.question, asked = happening ? null : asks(board, table.yours), greets = useGreeting(!!asked && board.phase === 'mulligan'), words = greets ? <><b>Build robots, and bring their workshop to 0</b>{asked}</> : guards && !introSeen(STOOD) && !lessonAt('clankers') ? SAID.in_the_way : asked, load = useLoad(board);
  // Decided by the coordinator, 29 December 2026: over an attack a sentence says how one stands in the way, only until somebody has done it once on this browser, and after that never again.
  const knows = useRef(introSeen(STOOD)), first = useRef<number | null>(null), blocked = board.phase === 'blocks' && !!board.attack?.lanes.some((l) => l.blocker && board.you.robots.includes(l.blocker));
  useEffect(() => { if (blocked && !knows.current) { knows.current = true; markIntro(STOOD); } }, [blocked]);
  if (guards && first.current === null) first.current = board.turn;
  const able = guards && !lessonAt('clankers') /* its slip says whom to pull */ ? table.moves.find((m) => m.kind === 'block' && m.why_not === null) : undefined, helps = able && places.get(able.source!), comesAt = able && !blocked ? places.get(able.targets[0]) : undefined;
  const comes_ = load?.theirs && !load.runs && table.shows?.id === load.id ? table.coming?.board ?? board : null, card = comes_ && (comes_.cards[load!.id] ?? board.cards[load!.id]);
  const order = useLasting(comes_ && card ? { id: load!.id, card, board: comes_ } : null, (board.active === 'you' && board.phase !== 'mulligan') || !!words || !!load || !!hold || !!board.attack || !!table.over || table.lookingBack || !!struck?.blow, table.shows?.id);
  const half = (who: Who) => (
    <>
      <div className="clk-half" data-side={who} data-rests={(table.over && !table.lookingBack ? isDead(table.over, who) : board.phase !== 'mulligan' && board.active !== who) ? '' : undefined}
        style={{ height: (hall.bench + (hall.phone ? 24 : 40)) * s, backgroundImage: `url(${hallOf(hall.phone, shops[who], who)})` }} />
      <div className="clk-side" ref={bind(`zone:${who}.robots`)}>
        <Programs who={who} board={board} hall={hall} taken={load?.runs ? load.id : undefined} />
        {board[who].machines.map((id, i) => <MachineAt key={id} id={id} i={i} who={who} board={board} hall={hall} next={seen.water.get(id)} />)}
        <Core who={who} board={now} struck={struck} hall={hall} next={seen.shop[who]} open={seen.if[who]} best={seen.attack?.workshop_if_they_block} comes={!happening && board.phase === 'blocks' && seen.attack && seen.attack.by !== who ? seen.attack.lanes.reduce((n, l) => n + l.through, 0) : 0} at={cores[who]} />
      </div>
      {(who === 'you' ? you : foe).map(({ id, ghost }) => {
        const spot = places.get(id);
        return spot ? <RobotAt key={`${id}${ghost ? ' ghost' : ''}`} id={id} ghost={ghost} meant={!ghost && id === line} who={who} board={board} spot={spot} hall={hall} seen={seen} struck={struck} meets={met.get(id)} sets={setting?.get(id)} home={home?.get(id)} /> : null;
      })}
    </>
  );
  return (<>
    <div ref={ref} className="clk" data-own-blow="" data-own-light="" data-phone={hall.phone ? '' : undefined} data-own-shown={load && table.coming?.source === load.id ? '' : undefined} data-phase={board.phase} data-active={board.active} data-lift={lifts ? '' : undefined}
      data-beat={happening ? '' : undefined} data-fight={board.attack ? '' : undefined} data-sets={sets ? '' : undefined} style={{ '--s': s, '--bench': `${hall.bench * s}px` } as CSSProperties}>
      <Place name="floor" className="clk-floor" data-hand={stays ? '' : undefined} style={{ height: (hall.bench + (hall.phone ? 24 : 40)) * s }}>
        <Place name="over" exact className="clk-over" data-hand={sent ? '' : undefined}>{half('foe')}</Place>
        {half('you')}
        <div className="clk-out" aria-hidden><i /><i /><i /></div>
        <div className="clk-light" aria-hidden />
        <Chalk hall={hall} goes={goes} comes={recalled} places={places} seen={seen} cores={cores} />
        {board.yard.map((id, i) => <YardAt key={id} id={id} i={i} waits={yardWaits} board={board} at={lying[i]} hall={hall} taken={hold?.source === id || (table.coming?.kind === 'yard' && table.coming.source === id)} torn={struck ? tornFrom(id, last.current, met) : null} />)}
      </Place>
      <div className="clk-bench-top" style={{ top: (hall.bench - 8) * s, backgroundImage: `url(${benchOf(hall.phone)})` }} />
      <TheirStore board={board} hall={hall} />
      <Clock board={board} hall={hall} />
      {guards && !hold && first.current === board.turn && helps && comesAt && <ShowsHow hall={hall} from={helps} to={comesAt} />}
      <Smash board={board} hall={hall} places={places} cores={cores} struck={struck} met={met} />
      {opens && <Begin board={board} hall={hall} onDone={() => setOpens(false)} />}
      <Plate hall={hall} words={words} shop={shops[order ? 'foe' : board.active]} order={order} />
      <Crane board={board} hall={hall} places={places} homes={homes} aside={!!words || !!order} load={load} />
      <Bench board={board} hall={hall} />
    </div>
    {mine && play.carried && seen.shop.foe !== undefined && <BeforeHand n={board.foe.workshop} next={seen.shop.foe} open={seen.if.foe} best={seen.attack?.workshop_if_they_block} at={cores.foe} hall={hall} />}
  </>);
}

/** Somebody has stood in the way on this browser: from then on nobody needs to be told how. */
const STOOD = 'clankers: stood in the way';
/** The first time in a match that they attack, a hand pulls one of yours in front of who comes, twice, and goes. */
function ShowsHow({ hall, from, to }: { hall: Hall; from: Spot; to: Spot }) {
  const { s, phone } = hall, u = phone ? 0.5 : 1, a = { x: from.x, y: from.y - 80 * u }, b = { x: to.x, y: to.y - 0.42 * to.h }; // onto the one who comes, for there it counts: on the open floor before him it did nothing (a new player, 2026-12-29)
  return (
    <div className="clk-shows" aria-hidden style={{ '--x0': `${a.x * s}px`, '--y0': `${a.y * s}px`, '--x1': `${b.x * s}px`, '--y1': `${b.y * s}px`, fontSize: 62 * u * s + 8 } as CSSProperties}>
      <svg width={hall.w * s} height={hall.h * s} viewBox={`0 0 ${hall.w} ${hall.h}`}><path strokeWidth={7 * u + 1.5} strokeDasharray={`${2 * u} ${17 * u}`} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} /></svg>
      <svg className="clk-shows-hand" viewBox="0 0 30 38"><path d="M9 4.500a2.600 2.600 0 0 1 5.200 0V13l1-.2a2.200 2.200 0 0 1 2.600 1.300 2.200 2.200 0 0 1 3 1.200 2.200 2.200 0 0 1 3.200 2v6.400c0 5.400-3 8.800-8.200 8.800-4 0-6-1.600-8-5.200L3.600 20.700a2.300 2.300 0 0 1 3.600-2.800L9 19.600Z" /></svg>
    </div>
  );
}

/** The board with the cards of a preview that stand on it as ghosts, for their sizes. */
function withGhosts(board: Clankers, preview: Preview | null): Clankers {
  return preview ? { ...board, cards: { ...preview.board.cards, ...board.cards } as Clankers['cards'] } : board;
}
