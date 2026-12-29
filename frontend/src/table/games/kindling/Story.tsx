/** The match in one picture, on its last page: every candle that went out, under the ghost of whoever took it along, and the creature that put out the most. */
import type { CSSProperties } from 'react';
import { standing } from '../../Log';
import type { Step, Who } from '../../types';
import { measure, paper, smoke, turned } from './figures';
import dusk from './room/desk.dusk.webp';
import mine from './room/desk.mine.webp';
import theirs from './room/desk.theirs.webp';
import { Candle, Flame, Wisp } from './signs';
import { MOST_CANDLES, SIDES, type KinBoard, type Told } from './types';

/** A candle that went out and stayed out: in which step, who fell, and by whom. */
interface Out {
  n: number;
  by?: string;
  form?: string;
  name?: string;
}
interface Doer {
  form: string;
  name: string;
  candles: number;
  /** So many of that name put them out. */
  of: number;
}

export function candlesOf(steps: readonly Step<KinBoard>[]): { out: Record<Who, (Out | undefined)[]>; most: Doer | null } {
  const out: Record<Who, (Out | undefined)[]> = { you: [], foe: [] };
  const doers = new Map<string, { form: string; name: string }>(); // as each was at last
  for (const step of standing(steps) as Step<KinBoard>[]) {
    const before = steps[step.n - 1]?.board;
    if (!before) continue;
    const told = step.beats as unknown as Told[];
    told.forEach((b, i) => {
      if (!b.who || b.left === undefined) return;
      if (b.kind === 'relight') out[b.who][b.left - 1] = undefined;
      if (b.kind !== 'candles') return;
      const fell = told[i - 1]?.kind === 'fall' ? told[i - 1] : undefined;
      const was = fell?.id ? before.cards[fell.id] : undefined;
      const by = [...told.slice(0, i)].reverse().find((x) => x.kind === 'hurt' && x.id === fell?.id)?.by ?? step.source; // Sizzle, who was fed, felled one by that, and it was counted to nobody (a new player, 2026-12-29)
      const doer = by ? [step.board.cards[by], before.cards[by]].find((c) => c?.kind === 'creature') : undefined;
      const side = b.who === 'you' ? 'foe' : 'you';
      const did = !!by && !!doer?.form && [before[side], step.board[side]].some((s) => s.front === by || s.bench.includes(by));
      if (did) doers.set(by, { form: doer.form!, name: doer.name });
      for (let k = 0; k < (b.n ?? 1); k++) out[b.who][b.left + k] = { n: step.n, form: fell?.form, name: fell && (was?.name ?? ''), by: did ? by : undefined };
    });
  }
  const last = steps[steps.length - 1]?.board;
  // Two of one name are counted together: "Highsun put out four candles", and it was a Highsun for all six (a new player, 2026-12-27). But three Cackles
  // with a candle each are not one Cackle: as many stand there (another, 2026-12-28). Of two that put out as many it is whoever put out the last one.
  const named = new Map<string, { d: Omit<Doer, 'candles' | 'of'>; by: string[] }>();
  for (const { by } of last ? out[last.you.candles > 0 ? 'foe' : 'you'].flatMap((o) => (o?.by ? [{ by: o.by }] : [])) : []) {
    const d = doers.get(by)!;
    named.set(d.form, { d, by: [...(named.get(d.form)?.by ?? []), by] });
  }
  const [most] = [...named.values()].sort((a, b) => b.by.length - a.by.length);
  return { out, most: most ? { ...most.d, candles: most.by.length, of: new Set(most.by).size } : null };
}

const TALL = [92, 112, 98, 122, 104, 86];
const FOOT = 272;
const EDGE = 'max(22px, 40 * var(--u))'; // half of what a fallen one takes up, on a phone as much as a finger needs: it lay over the edge of the wall there (2026-12-24)
const q = (n: number) => `calc(${n} * var(--u))`;

export function Story({ steps, onRound }: { steps: readonly Step<KinBoard>[]; onRound: (n: number) => void }) {
  const board = steps[steps.length - 1]?.board;
  if (!board) return null;
  const { out, most } = candlesOf(steps);
  const each = 246 / (most?.of ?? 1), wide = most ? measure(most.form).r : 1, tall = most && most.of > 1 ? Math.min(170, (each * 1.12) / wide) : 200; // side by side between the candles
  const x = (who: Who, k: number) => (who === 'you' ? 24 + (MOST_CANDLES - 1 - k) * 29 : 576 - (MOST_CANDLES - 1 - k) * 29); // the one nearest the middle goes last
  return (
    <div className="kin-story">
      <div className="kin-story-wall">
        <img src={dusk} alt="" />
        <img src={mine} alt="" style={{ opacity: board.you.candles / MOST_CANDLES }} /><img src={theirs} alt="" style={{ opacity: board.foe.candles / MOST_CANDLES }} />
        {SIDES.map((who) => TALL.map((h, k) => (
          <span key={`${who}${k}`} className="kin-candle" data-state={k < board[who].candles ? 'burns' : 'out'} style={{ left: q(x(who, k)), top: q(FOOT), width: q(20), height: q(h + 10), '--i': k } as CSSProperties}>
            <Candle h={h} w={10} i={k} cold={who === 'foe'} /><i className="kin-halo" /><Flame />{k >= board[who].candles && !out[who][k]?.form && <Wisp />}
          </span>
        )))}
        {most && Array.from({ length: most.of }, (_, i) => (
          <img key={i} className="kin-story-most" src={paper(most.form)} alt="" data-turned={turned(most.form, SIDES.indexOf(board.you.candles > 0 ? 'you' : 'foe') ? -1 : 1) ? '' : undefined}
            style={{ height: q(tall), width: q(tall * wide), left: q(300 + (i - (most.of - 1) / 2) * each), top: q(FOOT + 14) }} />
        ))}
        {SIDES.map((who) => {
          const falls = [...new Set(out[who].flatMap((o) => (o ? [o] : [])).map((o) => o.n))].sort((a, b) => a - b);
          return falls.map((n, i) => {
            const all = out[who].flatMap((o, k) => (o?.n === n ? [k] : []));
            const { form, name } = out[who][all[0]]!;
            const mid = all.reduce((sum, k) => sum + x(who, k), 0) / all.length;
            return (
              <button key={`${who}${n}`} type="button" className="kin-story-fall" title={name ? `Look back: ${name} fell` : 'Look back'} aria-label={name ? `Look back: ${name} fell` : 'Look back'} onClick={() => onRound(n)}
                style={{ left: `clamp(${EDGE}, ${q(mid)}, 100% - ${EDGE})`, top: q(form ? 96 - (i % 2) * 52 : 150), width: q(form ? 78 : 30), height: q(78), '--i': i } as CSSProperties}>
                {form && <img src={smoke(form)} alt="" data-turned={turned(form, who === 'you' ? 1 : -1) ? '' : undefined} />}
              </button>
            );
          });
        })}
      </div>
      {most && <p><b>{most.name}{most.of > 1 && ` × ${most.of}`}</b> put out {most.candles === 1 ? 'one candle' : `${['', '', 'two', 'three', 'four', 'five', 'six'][most.candles] ?? most.candles} candles`}</p>}
    </div>
  );
}
