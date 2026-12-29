/** Many points at once, counted out in the room (`gains`, count.ts): the cats that bring them sit up one after another, each with its points over it, and these fly to the plate of the house, which goes up and grows as they get there. One or two points go the same way. Those who are sick stay down, and it sinks. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import type { BoardProps } from '../../module';
import { ahead } from '../../audio';
import { still } from '../../kit/motion';
import { FIRST, bake } from './bake';
import type { CatBeat, Part } from './beats';
import { signed } from './bets';
import { ALONE_MS, FLIES_MS, NEXT_MS, READ_MS, countsAt, grownBy, sharesOf, uncounted, type Share } from './count';
import { Num, bodyOf, catJob } from './Drawn';
import { poseAt, seats, type Layout } from './layout';
import type { PoseName } from './paint/poses';
import { TICKS, TICK_MS, closesScene, countScene, fliesHome, paidScene, sumScene } from './scene';
import { eatersAt, type Spot } from './Stage';
import type { CatsBoard, Who } from './types';

const SIDES = ['you', 'foe'] as const;
const NOBODY: ReadonlySet<string> = new Set();
/** The number over a cat that is sick, or where nothing moves, goes out in so many ms. */
const GOES_MS = 150;
/** What comes to a plate within so many ms of the last belongs to it; and when nothing has come for so long, it is closed: later where cats are sent somewhere, for they go one after another. */
const RUNS_MS = 900, CLOSES_MS = 110, SENT_MS = 400;
/** What a sick cat costs is over it so long. */
const FALLS_MS = 420;
/** One cat that brings much by itself has its points over it so long, where nothing moves. */
const STAYS_MS = 620;

interface Told { beat: CatBeat | null; done: readonly Share[]; sit: boolean }

export interface Counting {
  /** A house as it stands so far; its number as `scores` has it. */
  of: Record<Who, CatsBoard['you']>;
  /** What has got to the plate of a house: it goes up as each cat's points arrive there. */
  scores: Record<Who, number>;
  /** How long after the beat began the first of it does, ms: until then the plate is as it was. */
  comes: Record<Who, number>;
  /** Whose points are told by its cats in this beat: nothing floats off its numbers. */
  tells: Record<Who, boolean>;
  sits: ReadonlySet<string>;
  /** How large the plate of a house is. */
  grown: Record<Who, number>;
  chips: readonly Chip[];
}
/** `sits`: over a cat that sits up, else over one as it lies. `deed`: it is paid for what it did, and lies among others who bring nothing: twice as large. `going`: on its way to the plate, or out. */
interface Chip { share: Share; sits: boolean; going: boolean; deed: boolean; key: number }

/** The one or two points that a beat brings a house are no `gains` of the server's: they are of the cat that comes there, or of the one whose doing it is. */
function smallOf(beat: CatBeat | null, more: Record<Who, number>): Share[] {
  if (!beat || beat.gains) return [];
  if (beat.both) { // two of them came at once, each with its own
    const left = { ...more }, before = (who: Who, set: Part['set']) => set?.[`${who}.score`] as number | undefined, [one, two] = beat.both;
    const of = ({ cat, gains }: Part, all: Record<Who, number>) => SIDES.flatMap((who): Share[] => (gains?.[who] ? sharesOf({ [who]: gains[who] }) : all[who] > 0 && beat.side === who ? [{ who, cat, by: all[who], parts: {} }] : []));
    const last = { you: before('you', two.set), foe: before('foe', two.set) }, first = { you: before('you', one.set), foe: before('foe', one.set) };
    const mine = Object.fromEntries(SIDES.map((who) => [who, first[who] === undefined ? 0 : last[who] === undefined ? left[who] : left[who] - (last[who]! - first[who]!)])) as Record<Who, number>;
    return [...of(one, mine), ...of(two, { you: left.you - mine.you, foe: left.foe - mine.foe })];
  }
  return SIDES.flatMap((who) => {
    const cat = beat.works?.find((w) => w.side === who)?.cat ?? ((beat.to_side ?? beat.side) === who ? beat.cat : null);
    return more[who] > 0 && cat ? [{ who, cat, by: more[who], parts: beat.kind === 'points' ? { more: more[who] } : {} }] : [];
  });
}

/** The numbers on the two plates, each change at its own time and none before the one that came first. */
function usePlates({ you, foe }: CatsBoard) {
  const [scores, show] = useState({ you: you.score, foe: foe.score }), due = useRef({ you: { at: 0, last: 0, shown: 0, timers: [] as ReturnType<typeof setTimeout>[] }, foe: { at: 0, last: 0, shown: 0, timers: [] as ReturnType<typeof setTimeout>[] } });
  const set = (who: Who, n: number) => show((was) => (was[who] === n ? was : { ...was, [who]: n }));
  /** `ms` 0: now, whatever was still on its way. */
  const puts = (who: Who, n: number, ms: number, then?: () => void) => {
    const now = performance.now(), mine = due.current[who], nth = ++mine.last;
    if (ms <= 0) {
      mine.timers.splice(0).forEach(clearTimeout);
      mine.at = now;
      mine.shown = nth;
      set(who, n);
      return;
    }
    mine.at = Math.max(mine.at, now + ms);
    const timer = setTimeout(() => {
      mine.timers = mine.timers.filter((t) => t !== timer);
      if (nth > mine.shown) { // two that are due at once come in either order: a clock knows no part of a millisecond
        mine.shown = nth;
        set(who, n);
      }
      then?.();
    }, mine.at - now);
    mine.timers.push(timer);
  };
  useEffect(() => () => SIDES.forEach((who) => due.current[who].timers.forEach(clearTimeout)), []);
  return { scores, puts };
}

/** `late`: when the cat that goes somewhere in this beat is down there, ms. Hurried on, all of it is there at once. */
export function useCounting(at: Layout, board: CatsBoard, table: BoardProps<CatsBoard>['table'], beat: CatBeat | null, late: number, fx: RefObject<HTMLElement>): Counting {
  const stood = useRef({ you: board.you.score, foe: board.foe.score }), down = useRef(0), later = useRef(new Set<ReturnType<typeof setTimeout>>()), born = useRef(0), runs = useRef({ you: { sum: 0, at: -1e9, closes: undefined as ReturnType<typeof setTimeout> | undefined }, foe: { sum: 0, at: -1e9, closes: undefined as ReturnType<typeof setTimeout> | undefined } }), quiet = still() || table.lookingBack;
  const deed = beat?.kind === 'points', falls = beat?.kind === 'falls';
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const shares = useMemo(() => (beat?.gains || quiet ? sharesOf(beat?.gains) : smallOf(beat, { you: board.you.score - stood.current.you, foe: board.foe.score - stood.current.foe })), [beat]), counts = beat?.kind === 'counts' || falls || (deed && shares.length > 0);
  const [told, tell] = useState<Told>({ beat: null, done: [], sit: false }), [chips, show] = useState<readonly Chip[]>([]), [sums, grow] = useState({ you: 0, foe: 0 });
  const { scores, puts } = usePlates(board);
  usePaintAhead(at, table);
  /** When each cat of a house has its points over it, and when they have got to the plate, ms after the beat began. */
  const { pops, gets } = useMemo(() => {
    const n = Math.max(0, ...SIDES.map((who) => shares.filter((s) => s.who === who).length));
    if (!counts) return { pops: Array.from({ length: Math.max(1, n) }, (_, i) => (late || 120) + i * NEXT_MS), gets: Array.from({ length: Math.max(1, n) }, (_, i) => (late || 120) + i * NEXT_MS + (quiet ? 0 : ALONE_MS + FLIES_MS)) };
    const all = countsAt(n, table.beatMs, Math.max(60, down.current - performance.now() + 80)), read = deed ? Math.max(READ_MS, Math.min(320, table.beatMs - 80 - FLIES_MS - all[0])) : READ_MS;
    return { pops: all, gets: all.map((ms) => ms + (quiet || falls ? 0 : read + FLIES_MS)) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shares]);

  useLayoutEffect(() => {
    const now = performance.now(), before = stood.current;
    stood.current = { you: board.you.score, foe: board.foe.score };
    if (late) down.current = now + late;
    const room = fx.current?.closest('.cats') ?? null, middle = ({ cat }: Share) => {
      const thing = room?.querySelector<HTMLElement>(`[data-thing="${cat}"]`);
      return thing ? thing.offsetLeft + thing.offsetWidth / 2 : 0;
    };
    const rows = SIDES.map((who) => shares.filter((s) => s.who === who).sort((a, b) => middle(a) - middle(b))), n = Math.max(...rows.map((r) => r.length));
    const sumOf = (many: number) => Object.fromEntries(SIDES.map((who, i) => [who, rows[i].slice(0, many).reduce((sum, s) => sum + s.by, 0)])) as Record<Who, number>, all = sumOf(n);
    const moved = (who: Who, more: number, last: boolean) => { // it is on the plate
      if (quiet) return;
      const run = runs.current[who], t = performance.now();
      if (t - run.at > RUNS_MS) run.sum = 0; // else it is part of what came just before it: Loud Kevin sends eight cats into the sun, and that is one great gain and not eight small ones
      grow((was) => ({ ...was, [who]: was[who] + more }));
      paidScene(room, who, more, run.sum, at);
      run.sum += more;
      run.at = t;
      clearTimeout(run.closes);
      run.closes = setTimeout(() => closesScene(room, who, run.sum, at), (beat?.kind === 'moves' ? SENT_MS : CLOSES_MS) + Math.min(TICKS, more) * TICK_MS);
      later.current.add(run.closes);
      if (last) later.current.add(setTimeout(() => grow((was) => ({ ...was, [who]: 0 })), 260 + more * TICK_MS));
    };
    /** One point after the other, from `from` on. */
    const pays = (who: Who, from: number, by: number, ms: number, then: () => void) => {
      const ticks = Math.min(TICKS, by);
      for (let k = 0; k < ticks; k++) puts(who, from + Math.round((by * (k + 1)) / ticks), ms + k * TICK_MS, k ? undefined : then);
    };
    for (const [i, who] of SIDES.entries()) {
      const is = board[who].score, row = rows[i];
      if (is === before[who]) continue;
      if (quiet || !beat) puts(who, is, !quiet || table.lookingBack ? 0 : counts && row.length ? pops[pops.length - 1] : late);
      else if (!row.length && is > before[who]) pays(who, before[who], is - before[who], late || 1, () => moved(who, is - before[who], true));
      else if (!row.length) puts(who, is, late || 1);
      else {
        if (is - all[who] !== before[who]) puts(who, is - all[who], pops[0]);
        row.forEach(({ by }, k) => {
          const since = sumOf(k)[who];
          if (falls || by <= 0) puts(who, is - all[who] + since + by, gets[k]);
          else pays(who, is - all[who] + since, by, gets[k], () => moved(who, by, k === row.length - 1));
        });
      }
    }
    if (!shares.length) return;
    const brings = (next: readonly Share[]) => {
      const come = next.map((share) => ({ share, sits: counts && !falls && !still(), going: false, deed, key: ++born.current }));
      show((was) => [...was.filter(({ share }) => !next.some((s) => s.who === share.who && s.cat === share.cat)), ...come]); // over one cat one number
    };
    const goes = (these: readonly Share[], ms: number) => {
      show((was) => was.map((c) => (these.includes(c.share) ? { ...c, going: true } : c)));
      later.current.add(setTimeout(() => show((was) => was.filter((c) => !these.includes(c.share))), ms));
    };
    const flies = !falls && !quiet;
    if (!counts) { // who comes down brings it, whatever has begun by then
      pops.forEach((ms, i) => {
        const next = rows.flatMap((row) => row[i] ?? []);
        later.current.add(setTimeout(() => {
          brings(next);
          for (const share of next) countScene(room, share, null, at);
        }, ms)).add(setTimeout(() => goes(next, flies ? FLIES_MS : GOES_MS), flies ? gets[i] - FLIES_MS : ms + STAYS_MS));
      });
      return;
    }
    const over = deed ? table.beatMs - 80 : Math.min(table.beatMs - 100, pops[n - 1] + 330);
    const timers = pops.map((ms, i) => setTimeout(() => {
      const next = rows.flatMap((row) => row[i] ?? []);
      flushSync(() => {
        tell({ beat, done: rows.flatMap((row) => row.slice(0, i + 1)), sit: !falls });
        brings(next);
        if (falls) grow(sumOf(i + 1));
      });
      for (const share of next) countScene(room, share, i, at);
      if (flies) later.current.add(setTimeout(() => goes(next, FLIES_MS), gets[i] - ms - FLIES_MS));
      else if (falls) later.current.add(setTimeout(() => goes(next, GOES_MS), FALLS_MS)); // one after the other: seven of them at once were a heap (the film report, 2026-12-29)
    }, ms));
    let whole = false;
    if (falls) timers.push(setTimeout(() => { for (const [i, who] of SIDES.entries()) if (rows[i].length) sumScene(room, who, all[who], at); }, pops[n - 1] + 110));
    timers.push(setTimeout(() => {
      whole = true;
      flushSync(() => {
        tell({ beat, done: shares, sit: false });
        if (flies) return;
        goes(shares, GOES_MS);
        grow({ you: 0, foe: 0 });
      });
    }, over));
    return () => {
      timers.forEach(clearTimeout);
      if (whole) return;
      show((was) => was.filter((c) => !shares.includes(c.share)));
      grow({ you: 0, foe: 0 });
      for (const who of SIDES) puts(who, stood.current[who], 0);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat, board.you.score, board.foe.score]);
  useEffect(() => () => later.current.forEach(clearTimeout), []);

  const done = told.beat === beat ? told.done : null, left = useMemo(() => (counts ? shares.filter((s) => !done?.includes(s)) : []), [counts, shares, done]);
  const you = useMemo(() => uncounted(board.you, left.filter((s) => s.who === 'you')), [board.you, left]), foe = useMemo(() => uncounted(board.foe, left.filter((s) => s.who === 'foe')), [board.foe, left]);
  const sits = useMemo(() => (counts && done && told.sit && !still() ? new Set(done.map((s) => s.cat)) : NOBODY), [counts, done, told.sit]);
  const comes = (who: Who) => (!beat || quiet ? late : shares.some((s) => s.who === who) && !falls ? gets[0] : late);
  return {
    of: { you, foe }, scores, comes: { you: comes('you'), foe: comes('foe') }, sits, chips: table.lookingBack ? [] : chips,
    tells: { you: shares.some((s) => s.who === 'you'), foe: shares.some((s) => s.who === 'foe') },
    grown: { you: quiet ? 1 : grownBy(sums.you), foe: quiet ? 1 : grownBy(sums.foe) },
  };
}

/** Whoever will sit up is painted so before that, and a friend who is brought as she runs and as she lies; and what is heard with them is drawn. */
function usePaintAhead(at: Layout, { coming }: BoardProps<CatsBoard>['table']) {
  useEffect(() => {
    if (!coming) return;
    const paint = (who: Who, cat: string, pose: (key: string) => PoseName) => {
      const key = coming.board.cards[cat]?.key;
      if (key) void bake(catJob(key, pose(key), at[who].u * at.s), FIRST);
    };
    const greens = (who: Who) => {
      const { cards } = coming.board, ids = eatersAt(coming.board, who), key = (id: string) => cards[id]?.key ?? id;
      seats(at[who], 'bowl', ids, key, true).forEach(({ pose, u }, i) => void bake(catJob(key(ids[i]), pose, u * at.s, 'sick'), FIRST));
    };
    for (const { kind, gains, cat, side, place } of coming.beats as CatBeat[]) {
      if (kind === 'counts' || (kind === 'points' && gains)) for (const voice of ['count', 'sum']) ahead(voice);
      if (kind === 'fills') ahead('did');
      if (kind === 'sick' && side) greens(side);
      if (kind === 'falls') for (const voice of ['count', 'lost']) ahead(voice);
      for (const share of sharesOf(gains)) if (kind === 'counts' || kind === 'points') paint(share.who, share.cat, () => 'sit');
      if (kind !== 'visits' || !cat || !side || !place) continue;
      ahead('scurry');
      paint(side, cat, () => 'leap');
      paint(side, cat, (key) => poseAt(key, place, coming.board[side][place].indexOf(cat)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coming?.n, at]);
}

/** What each of them brings, over it, in the enamel of the points; and then it flies to the number of the house. */
export function Chips({ chips, at, spots }: { chips: readonly Chip[]; at: Layout; spots: readonly Spot[] }) {
  return (
    <>
      {chips.map((chip) => {
        const { share: { who, cat }, sits, deed, key } = chip, there = spots.filter((s) => s.id === cat && !s.ghost), spot = there.find((s) => s.who === who) ?? there[0], h = Math.max(at[who].sign * 0.84, 17 * at.s) * (deed ? 1.7 : 1);
        return <Brings key={key} chip={chip} h={h} at={at} over={spot && { x: spot.x, y: spot.y + bodyOf(spot.card?.key ?? 'tabitha', sits ? 'sit' : spot.pose, spot.u * at.s)[1] - h * 0.16 }} />;
      })}
    </>
  );
}

function Brings({ chip: { share: { who, by }, going }, h, at, over }: { chip: Chip; h: number; at: Layout; over: { x: number; y: number } | undefined }) {
  const own = useRef<HTMLSpanElement>(null), stood = useRef(over), flies = going && by > 0 && !still();
  if (over && !going) stood.current = over; // on its way it is no longer where the cat is
  useLayoutEffect(() => {
    if (flies && own.current && stood.current) fliesHome(own.current, { x: stood.current.x, y: stood.current.y - h / 2 }, who, h, at, FLIES_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flies]);
  if (!stood.current) return null;
  return <span ref={own} className="cats-plate cats-brings" data-sick={by < 0 ? '' : undefined} data-going={going ? (flies ? 'home' : '') : undefined} style={{ '--h': `${h}px`, left: stood.current.x, top: stood.current.y } as CSSProperties}><Num size="calc(var(--h) * .62)">{signed(by)}</Num></span>;
}
