/** The wiki over a page of the game's. The page stands under it, a step back (`stepBack.ts`), and what lies on it can be pointed at. */
import { useMemo, type CSSProperties, type RefObject } from 'react';
import type { GameModule } from '../table/module';
import { placeOfAnchor } from './anchors';
import { Book, NOTHING_LIT, useRoom } from './Book';
import type { Entries } from './entries';
import type { LitPage, LitThing } from './frame';
import type { Pointed } from './here';
import { useEntries } from './load';
import { hole, stands } from './room';
import type { Step, Walk } from './trail';

/** What lies on the page and has an entry, as the frame wants it. A thing that is drawn twice (a card held up out of the hand) is one. */
function litOf(points: Pointed[], entries: Entries): LitThing[] {
  const things = new Map<string, LitThing & { parts: HTMLElement[][] }>();
  for (const { el, wiki, name, hand } of points) {
    const to = placeOfAnchor(entries, wiki);
    if (!to || to.startsWith('/')) continue;
    const had = things.get(el.dataset.thing ?? '');
    if (had) had.parts.push([el]);
    else things.set(el.dataset.thing ?? String(things.size), { to, kind: hand ? 'card' : 'thing', parts: [[el]], title: name, says: '', wears: el.textContent ?? '' });
  }
  return [...things.values()];
}

/** Where a thing stands on the page, in the page's own px, however far back the page has stepped by now. */
function standsOn(page: HTMLElement, [el]: readonly Element[]): { x: number; y: number; w: number; h: number } | null {
  const at = page.getBoundingClientRect(), r = el.getBoundingClientRect(), k = at.width / (page.offsetWidth || 1);
  if (!el.isConnected || r.width < 1 || r.height < 1) return null;
  const x = Math.max(r.left, at.left), y = Math.max(r.top, at.top), right = Math.min(r.right, at.right), foot = Math.min(r.bottom, at.bottom);
  return right - x < 4 || foot - y < 4 ? null : { x: (x - at.left) / k, y: (y - at.top) / k, w: (right - x) / k, h: (foot - y) / k };
}

/** The numbers on a thing (`data-numbers`: each of what it holds), which its name must not cover: on the hulls of Depths it lay over them (2026-12-24). */
const numbersOn = (page: HTMLElement, part: readonly Element[]) => part.flatMap((el) => [...el.querySelectorAll('[data-numbers] > *')].flatMap((n) => standsOn(page, [n]) ?? []));

export default function Over({ game, trail, walk, table, points }: {
  game: GameModule; trail: readonly Step[]; walk: Pick<Walk, 'on' | 'back' | 'out'>; table: RefObject<HTMLElement>; points: { current: () => Pointed[] };
}) {
  const loaded = useEntries(game.id), room = useRoom();
  const entries = loaded.state === 'ready' ? loaded.entries : null;
  const lit = useMemo((): LitPage => {
    const page = table.current;
    if (!page || !entries) return NOTHING_LIT;
    const things = litOf(points.current(), entries);
    return {
      ...NOTHING_LIT, things, at: stands('table', room),
      stands: () => things.map((t) => {
        for (const part of t.parts) {
          const at = standsOn(page, part);
          if (at) return { ...at, signs: numbersOn(page, part) };
        }
        return null;
      }),
    };
  }, [entries, room, table, points]);
  return (
    <div className="t-table t-wiki" data-game={game.id} data-page="wiki" style={{ ...(game.theme as CSSProperties), '--hole': `${hole(room)}px` } as CSSProperties}>
      {entries && <Book game={game} entries={entries} trail={trail} walk={walk} lit={lit} room={room} />}
      {loaded.state === 'failed' && <NotThere again={loaded.again} out={walk.out} />}
    </div>
  );
}

export const NotThere = ({ again, out }: { again: () => void; out: () => void }) => (
  <div className="t-wiki-not" role="alertdialog" aria-label="The wiki did not load">
    <p>The wiki did not load.</p>
    <button type="button" className="t-button t-main" autoFocus onClick={again}>Try again</button>
    <button type="button" className="t-button" onClick={out}>Close</button>
  </div>
);
