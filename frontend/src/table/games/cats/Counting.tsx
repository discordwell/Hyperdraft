/** Many points at once, counted out in the room (`gains`, count.ts): the cats that bring them sit up one after another, each with its points over it, and the plate of the house grows with them. Those who are sick stay down, and it sinks. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import type { BoardProps } from '../../module';
import { ahead } from '../../audio';
import { still } from '../../kit/motion';
import { FIRST, bake } from './bake';
import type { CatBeat } from './beats';
import { signed } from './bets';
import { countsAt, grownBy, sharesOf, uncounted, type Share } from './count';
import { Num, bodyOf, catJob } from './Drawn';
import { poseAt, seats, type Layout } from './layout';
import type { PoseName } from './paint/poses';
import { countScene, sumScene } from './scene';
import { eatersAt, type Spot } from './Stage';
import type { CatsBoard, Who } from './types';

const SIDES = ['you', 'foe'] as const;
const NOBODY: ReadonlySet<string> = new Set();
/** One cat that brings much by itself has its points over it so long; and those of many go out in so many ms, as they lie down again. */
const ALONE_MS = 620, GOES_MS = 150;

interface Told { beat: CatBeat | null; done: readonly Share[]; sit: boolean }

export interface Counting {
  /** A house as it stands so far. */
  of: Record<Who, CatsBoard['you']>;
  /** Whose points are told by its cats in this beat: nothing floats off its numbers. */
  tells: Record<Who, boolean>;
  sits: ReadonlySet<string>;
  /** How large the plate of a house is. */
  grown: Record<Who, number>;
  chips: readonly Chip[];
}
/** `sits`: over a cat that sits up, else over one as it lies. `deed`: it is paid for what it did, and lies among others who bring nothing: twice as large. */
interface Chip { share: Share; sits: boolean; going: boolean; deed: boolean; key: number }

/** `late`: when the cat that goes somewhere in this beat is down there, ms. Hurried on, all of it is there at once. */
export function useCounting(at: Layout, board: CatsBoard, table: BoardProps<CatsBoard>['table'], beat: CatBeat | null, late: number, fx: RefObject<HTMLElement>): Counting {
  const shares = useMemo(() => sharesOf(beat?.gains), [beat]), falls = beat?.kind === 'falls', deed = beat?.kind === 'points', counts = beat?.kind === 'counts' || falls || (deed && shares.length > 0);
  const [told, tell] = useState<Told>({ beat: null, done: [], sit: false }), [chips, show] = useState<readonly Chip[]>([]), [sums, grow] = useState({ you: 0, foe: 0 });
  const down = useRef(0), later = useRef(new Set<ReturnType<typeof setTimeout>>()), born = useRef(0);
  usePaintAhead(at, table);

  useLayoutEffect(() => {
    const now = performance.now();
    if (late) down.current = now + late;
    if (!shares.length) return;
    const room = fx.current?.closest('.cats') ?? null, middle = ({ cat }: Share) => {
      const thing = room?.querySelector<HTMLElement>(`[data-thing="${cat}"]`);
      return thing ? thing.offsetLeft + thing.offsetWidth / 2 : 0;
    };
    const rows = SIDES.map((who) => shares.filter((s) => s.who === who).sort((a, b) => middle(a) - middle(b))), n = Math.max(...rows.map((r) => r.length));
    const sumOf = (many: number) => Object.fromEntries(SIDES.map((who, i) => [who, rows[i].slice(0, many).reduce((sum, s) => sum + s.by, 0)])) as Record<Who, number>;
    const brings = (next: readonly Share[], many: number) => {
      const come = next.map((share) => ({ share, sits: counts && !falls && !still(), going: false, deed, key: ++born.current }));
      show((was) => [...was.filter(({ share }) => !next.some((s) => s.who === share.who && s.cat === share.cat)), ...come]); // over one cat one number
      grow((was) => ({ you: sumOf(many).you || was.you, foe: sumOf(many).foe || was.foe }));
    };
    const gone = () => show((was) => was.filter((c) => !shares.includes(c.share)));
    const ends = () => {
      show((was) => was.map((c) => (shares.includes(c.share) ? { ...c, going: true } : c)));
      grow((was) => ({ you: rows[0].length ? 0 : was.you, foe: rows[1].length ? 0 : was.foe }));
      later.current.add(setTimeout(gone, GOES_MS));
    };
    if (!counts) { // one cat brings all of it as it comes down, whatever has begun by then
      const comes = late || 120;
      later.current.add(setTimeout(() => {
        brings(shares, 1);
        for (const share of shares) countScene(room, share, null, at);
      }, comes)).add(setTimeout(ends, comes + ALONE_MS));
      return;
    }
    const whens = countsAt(n, table.beatMs, Math.max(60, down.current - now + 80)), over = deed ? table.beatMs - 80 : Math.min(table.beatMs - 100, whens[n - 1] + 330);
    const timers = whens.map((ms, i) => setTimeout(() => {
      const next = rows.flatMap((row) => row[i] ?? []);
      flushSync(() => {
        tell({ beat, done: rows.flatMap((row) => row.slice(0, i + 1)), sit: !falls });
        brings(next, i + 1);
      });
      for (const share of next) countScene(room, share, i, at);
    }, ms));
    let whole = false;
    timers.push(setTimeout(() => {
      const all = sumOf(n);
      for (const [i, who] of SIDES.entries()) if (rows[i].length) sumScene(room, who, all[who], at);
    }, whens[n - 1] + 110), setTimeout(() => {
      whole = true;
      flushSync(() => {
        tell({ beat, done: shares, sit: false });
        ends();
      });
    }, over));
    return () => {
      timers.forEach(clearTimeout);
      if (whole) return;
      gone();
      grow({ you: 0, foe: 0 });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
  useEffect(() => () => later.current.forEach(clearTimeout), []);

  const done = told.beat === beat ? told.done : null, left = useMemo(() => (counts ? shares.filter((s) => !done?.includes(s)) : []), [counts, shares, done]);
  const you = useMemo(() => uncounted(board.you, left.filter((s) => s.who === 'you')), [board.you, left]), foe = useMemo(() => uncounted(board.foe, left.filter((s) => s.who === 'foe')), [board.foe, left]);
  const sits = useMemo(() => (counts && done && told.sit && !still() ? new Set(done.map((s) => s.cat)) : NOBODY), [counts, done, told.sit]);
  const quiet = still() || table.lookingBack;
  return {
    of: { you, foe }, sits, chips: table.lookingBack ? [] : chips,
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

/** What each of them brings, over it, in the enamel of the points. */
export function Chips({ chips, at, spots }: { chips: readonly Chip[]; at: Layout; spots: readonly Spot[] }) {
  return (
    <>
      {chips.map(({ share: { who, cat, by }, sits, going, deed, key }) => {
        const there = spots.filter((s) => s.id === cat && !s.ghost), spot = there.find((s) => s.who === who) ?? there[0], h = Math.max(at[who].sign * 0.84, 17 * at.s) * (deed ? 1.7 : 1);
        if (!spot) return null;
        const top = bodyOf(spot.card?.key ?? 'tabitha', sits ? 'sit' : spot.pose, spot.u * at.s)[1];
        return <span key={key} className="cats-plate cats-brings" data-sick={by < 0 ? '' : undefined} data-going={going ? '' : undefined} style={{ '--h': `${h}px`, left: spot.x, top: spot.y + top - h * 0.16 } as CSSProperties}><Num size="calc(var(--h) * .62)">{signed(by)}</Num></span>;
      })}
    </>
  );
}
