import { cardIn, cardOf, namesHeld, played } from '~/wt/frame/frontend/src/table/beats';
import { aboutOf } from '~/wt/frame/frontend/src/table/module';
const READ = 1.9, KNOWN = 0.8, GLANCE = 0.3, GOES_ON = { after: 0.15, takes: 0.4 };
export interface Told { before: number; stands: number; beats: number[]; read: boolean; why: string; own?: any; inside: any[] }
/** The frame as it stood on 22 December, 12:38. */
export function old(steps: any[], n: number, game: any, seen: Set<string>, pace = 1300): Told {
  const next = steps[n], current = steps[n - 1];
  const others = (s: any) => s?.by === 'foe';
  const inside = played(next, current.board, game.beat), count = inside.length, acts = inside.some((b) => b.beat.acts);
  const here = new Set(steps.slice(1, n).flatMap((s: any) => namesHeld(s, steps[s.n - 1].board)));
  const hold = (id: string | null, board: any, read = true) => {
    if (id === null) return null;
    const card = next.board.cards[id] ?? board.cards[id], about = card?.name ? aboutOf(game, card, id, next.board) : null;
    const fresh = read && !!about?.text && !here.has(card.name);
    if (card?.name) here.add(card.name);
    return { id, fresh, glance: about?.glance, name: card?.name };
  };
  const o = hold(cardOf(next, current.board), current.board, others(next) && game.reads?.(next) !== false);
  const own = acts && !o?.fresh ? null : o, hb = inside.map((b: any) => hold(cardIn(b.beat), b.board));
  const goesOn = others(next) && others(current) && !own && next.source !== null && next.source === current?.source;
  const card = own?.fresh ? READ : own?.glance ? GLANCE : own?.name ? KNOWN : acts ? 0.15 : goesOn ? GOES_ON.takes : 0.55;
  const bm = pace * (count > 6 ? 0.22 : 0.42);
  const beats = inside.map((b: any, i: number) => (hb[i] ? pace * (hb[i]!.fresh ? READ : KNOWN) : bm * (b.beat.lasts ?? 1)));
  const bare = next.source === null && next.placement === null && next.targets.length === 0;
  const again = others(next) && others(current) && next.source === null && next.label === current?.label && !count;
  let before: number, stands: number;
  if (!others(next) || again) before = 0;
  else if (bare && !count) before = pace * 0.5;
  else before = pace * (goesOn ? GOES_ON.after : others(current) ? 0.45 : 0.2);
  if (!count && (bare || again || !others(next))) stands = 0;
  else stands = others(next) ? pace * card : others(current) && count ? pace * 0.45 : 0;
  return { before, stands, beats, read: !!own?.fresh, own, why: '', inside: hb };
}
