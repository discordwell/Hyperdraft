/** What a card game's box begins, and what this browser left standing there. */
import { useEffect, useState } from 'react';
import { playOf } from '../routes';
import { table, TableError } from '../table/api';
import { draft, keep, kept, runOf, unkeep } from '../table/games/draft/run/api';
import { forget, lastPicked, leftMatches } from '../table/memory';
import type { Dealt } from '../table/opening';
import { countMatch } from '../table/record';
import { useReturns } from './returns';

/** Play: the game's even first match, at the level its door stands at. A draft begins with its packs. */
export async function begin(game: string): Promise<Dealt> {
  if (game === 'draft') return { to: runOf((await draft.begin(kept()?.level ?? 'regular')).id) };
  return { to: playOf((await table.open({ game, level: lastPicked(game)?.level ?? 'hard' })).id) };
}

/** A match goes on where it stood; a draft between two of its matches, at its table. */
const whereTo = (): Record<string, string> => {
  const run = kept();
  return { ...(run && { draft: runOf(run.id) }), ...Object.fromEntries(Object.values(leftMatches()).map((m) => [m.game, playOf(m.id)])) };
};

/** Where each game goes on. What the server no longer has is forgotten, and its box says Play again. */
export function useLeft(): Readonly<Record<string, string>> {
  const [left, setLeft] = useState(whereTo);
  const returns = useReturns();
  useEffect(() => {
    let here = true;
    const drop = (asked: Promise<boolean>, away: () => void) => {
      void asked.catch((e) => e instanceof TableError && (e.status === 404 || e.status === 410)).then((gone) => {
        if (!gone) return;
        away();
        if (here) setLeft(whereTo());
      });
    };
    setLeft(whereTo());
    for (const { id } of Object.values(leftMatches())) drop(table.look(id, Number.MAX_SAFE_INTEGER).then((page) => {
      countMatch(page); // it may have ended after you had gone
      return page.over !== null;
    }), () => forget(id));
    const run = kept();
    if (run) drop(draft.look(run.id).then((now) => {
      if (now.phase === 'over') keep(now);
      return now.phase === 'over';
    }), unkeep);
    return () => {
      here = false;
    };
  }, [returns]);
  return left;
}
