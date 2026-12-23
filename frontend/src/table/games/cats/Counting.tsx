/** Many points at once, counted out in the room (`gains`, count.ts): the cats that bring them sit up one after another, each with its points over it, and the plate of the house grows with them. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import type { BoardProps } from '../../module';
import { ahead } from '../../audio';
import { still } from '../../kit/motion';
import { FIRST, bake } from './bake';
import type { CatBeat } from './beats';
import { countsAt, grownBy, sharesOf, uncounted, type Share } from './count';
import { Num, bodyOf, catJob } from './Drawn';
import type { Layout } from './layout';
import { countScene, sumScene } from './scene';
import type { CatCard, CatsBoard, Who } from './types';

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
  chips: readonly Share[];
  going: boolean;
}

/** `late`: when the cat that goes somewhere in this beat is down there, ms. Hurried on, all of it is there at once. */
export function useCounting(at: Layout, board: CatsBoard, table: BoardProps<CatsBoard>['table'], beat: CatBeat | null, late: number, fx: RefObject<HTMLElement>): Counting {
  const shares = useMemo(() => sharesOf(beat?.gains), [beat]), counts = beat?.kind === 'counts';
  const [told, tell] = useState<Told>({ beat: null, done: [], sit: false }), [chips, show] = useState<{ all: readonly Share[]; going: boolean }>({ all: [], going: false }), [sums, grow] = useState({ you: 0, foe: 0 });
  const down = useRef(0), alone = useRef<ReturnType<typeof setTimeout>[]>([]);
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
    const ends = (going: boolean) => {
      show((was) => ({ all: going ? was.all : [], going }));
      if (going) grow({ you: 0, foe: 0 });
    };
    if (!counts) { // one cat brings all of it as it comes down
      alone.current.forEach(clearTimeout);
      alone.current = [setTimeout(() => {
        show({ all: shares, going: false });
        grow(sumOf(1));
        for (const share of shares) countScene(room, share, null, at);
      }, late || 120), setTimeout(() => ends(true), (late || 120) + ALONE_MS), setTimeout(() => ends(false), (late || 120) + ALONE_MS + GOES_MS)];
      return;
    }
    alone.current.forEach(clearTimeout);
    show({ all: [], going: false });
    const whens = countsAt(n, table.beatMs, Math.max(60, down.current - now + 80)), over = Math.min(table.beatMs - 100, whens[n - 1] + 330);
    const timers = whens.map((ms, i) => setTimeout(() => {
      const next = rows.flatMap((row) => row[i] ?? []);
      flushSync(() => {
        tell({ beat, done: rows.flatMap((row) => row.slice(0, i + 1)), sit: true });
        show((was) => ({ all: [...was.all, ...next], going: false }));
        grow(sumOf(i + 1));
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
        ends(true);
      });
      alone.current = [setTimeout(() => ends(false), GOES_MS)];
    }, over));
    return () => {
      timers.forEach(clearTimeout);
      if (whole) return;
      show({ all: [], going: false });
      grow({ you: 0, foe: 0 });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
  useEffect(() => () => alone.current.forEach(clearTimeout), []);

  const done = told.beat === beat ? told.done : null, left = useMemo(() => (counts ? shares.filter((s) => !done?.includes(s)) : []), [counts, shares, done]);
  const you = useMemo(() => uncounted(board.you, left.filter((s) => s.who === 'you')), [board.you, left]), foe = useMemo(() => uncounted(board.foe, left.filter((s) => s.who === 'foe')), [board.foe, left]);
  const sits = useMemo(() => (counts && done && told.sit && !still() ? new Set(done.map((s) => s.cat)) : NOBODY), [counts, done, told.sit]);
  const quiet = still() || table.lookingBack;
  return {
    of: { you, foe }, sits, chips: chips.all, going: chips.going,
    tells: { you: shares.some((s) => s.who === 'you'), foe: shares.some((s) => s.who === 'foe') },
    grown: { you: quiet ? 1 : grownBy(sums.you), foe: quiet ? 1 : grownBy(sums.foe) },
  };
}

/** Whoever will sit up is painted so before that, and what is heard with it is drawn. */
function usePaintAhead(at: Layout, { coming }: BoardProps<CatsBoard>['table']) {
  useEffect(() => {
    const beats = (coming?.beats ?? []).filter((b) => b.gains) as CatBeat[];
    if (!coming || !beats.length) return;
    for (const voice of ['count', 'sum']) ahead(voice);
    for (const { who, cat } of beats.flatMap((b) => sharesOf(b.gains))) {
      const card = coming.board.cards[cat];
      if (card) void bake(catJob(card.key, 'sit', at[who].u * at.s), FIRST);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coming?.n, at]);
}

/** What each of them brings, over it, in the enamel of the points. */
export function Chips({ counting: { chips, going }, at, spots }: { counting: Counting; at: Layout; spots: readonly { id: string; ghost: boolean; x: number; y: number; u: number; card: CatCard | undefined }[] }) {
  return (
    <>
      {chips.map(({ who, cat, by }) => {
        const spot = spots.find((s) => s.id === cat && !s.ghost), h = Math.max(at[who].sign * 0.84, 17 * at.s);
        if (!spot) return null;
        const top = bodyOf(spot.card?.key ?? 'tabitha', 'sit', spot.u * at.s)[1];
        return <span key={cat} className="cats-plate cats-brings" data-going={going ? '' : undefined} style={{ '--h': `${h}px`, left: spot.x, top: spot.y + top - h * 0.16 } as CSSProperties}><Num size="calc(var(--h) * .62)">{`+${by}`}</Num></span>;
      })}
    </>
  );
}
