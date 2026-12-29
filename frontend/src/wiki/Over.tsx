/** The wiki over a page of the game's. The page stands under it, a step back (`stepBack.ts`), and what lies on it can be pointed at. */
import { useMemo, type CSSProperties, type RefObject } from 'react';
import type { GameModule } from '../table/module';
import { placeOfAnchor } from './anchors';
import { Book, NOTHING_LIT, useRoom } from './Book';
import type { Address, Entries } from './entries';
import { namesAt, type Ask, type LitPage, type LitThing, type Part, type Reason } from './frame';
import type { OnPage, Pointed } from './here';
import { useEntries } from './load';
import { hole, stands, type Room } from './room';
import type { Step, Walk } from './trail';

/** The entry a card's place in the wiki leads to. Null: it has no page of its own. */
const entryAt = (entries: Entries, wiki: string): string | null => {
  const to = placeOfAnchor(entries, wiki);
  return !to || to.startsWith('/') ? null : to;
};

/** What lies on the page and has an entry, as the frame wants it. A thing that is drawn twice (a card held up out of the hand) is one. */
function litOf(points: readonly Pointed[], entries: Entries): LitThing[] {
  const things = new Map<string, LitThing & { parts: HTMLElement[][] }>();
  for (const { el, id, wiki, name, kind: as, hand, under } of points) {
    const to = entryAt(entries, wiki);
    if (!to) continue;
    const had = things.get(id), wears = el ? wornOn(el) : '';
    const parts = el ? [[el]] : [], kind = as === 'card' && el && hand && !/\p{L}/u.test(wears) ? 'thing' : as; // a held card that is all picture (Nine Fires) says no name of its own (a player, 2026-12-29)
    if (had) had.parts.push(...parts);
    else things.set(id, {
      to, kind, parts, title: name, says: '', wears, ...(kind === 'thing' && el && { reads: numbersOn(el) }), ...(hand ? { zone: 'hand' } : under !== null && { under }),
    });
  }
  return [...things.values()];
}

const OF_CARD = { cannot: /^Why can.t .* (attack|fire)/i, pay: /^Why can.t I play /i };

/** The reasons of the page at the questions they answer. One that is so of a single card stands at the question about that card, which is asked here
 *  where the entries have none, with the rule for its answer. */
export function reasonsOf(whys: OnPage['whys'], entries: Entries): { entries: Entries; reasons: Reason[] } {
  const own: Ask[] = [], reasons: Reason[] = [];
  for (const { asks, of, says } of whys) {
    const rule = entries.asks.find((a) => a.id === asks), on = of && (of.wiki ? entryAt(entries, of.wiki) : null);
    if (!rule || !/^why can/i.test(rule.q) || (of && !on)) continue; // "Can my cats attack?" has another answer
    let ask = of ? [...entries.asks, ...own].find((a) => a.on === on && OF_CARD[asks].test(a.q)) : rule;
    if (!ask) own.push(ask = { id: `${asks}-${on!.slice(2)}`, on: on as Address, q: asks === 'pay' ? `Why can’t I play ${of!.name}?` : `Why can’t ${of!.name} ${/\bfire\b/.test(rule.q) ? 'fire' : 'attack'}?`, a: rule.a });
    if (!reasons.some((r) => r.ask === ask.id && r.says === says)) reasons.push({ ask: ask.id, says });
  }
  return { entries: own.length ? { ...entries, asks: [...entries.asks, ...own] } : entries, reasons };
}

const textsIn = (el: HTMLElement): ChildNode[] => [el, ...el.querySelectorAll('*')].flatMap((e) => [...e.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE));

/** The words one reads on a thing, and its number behind them where it says by itself what it is: a pair that is written as one ("2 / 2"), attack and
 *  health, which are the kit's own two (`.t-now`), or the only one there. Of others beside each other, and of how many lie in a pile, the list would
 *  not say what they count. */
export function wornOn(el: HTMLElement): string {
  const texts = textsIn(el).map((t) => t.nodeValue!.trim()), words = texts.filter((t) => /\p{L}/u.test(t));
  if (el.closest('[data-pile]')) return words.join(' ');
  const stats = [...el.querySelectorAll('.t-now')].map((n) => n.textContent!), numbers = stats.length ? stats : texts.filter((t) => /^[^\p{L}]*\d[^\p{L}]*$/u.test(t));
  const says = /\d+ \/ \d+/.exec(texts.join(' '))?.[0] ?? (numbers.length <= (stats.length ? 2 : 1) ? numbers.join(' / ') : '');
  return [...words, says].join(' ').trim();
}

/** Where the numbers stand on a thing, in shares of it: no name is written over one (2026-12-24: they lay on the hulls in Depths).
 *  A number may be drawn and not written (the nut on a workshop of Clankers): then its sign says it in its label. */
function numbersOn(el: HTMLElement): Part[] {
  const at = el.getBoundingClientRect(), out: Part[] = [];
  if (at.width < 1 || at.height < 1) return out;
  const add = (r: DOMRect) => { if (r.width > 0 && r.height > 0) out.push({ x: (r.left - at.left) / at.width, y: (r.top - at.top) / at.height, w: r.width / at.width, h: r.height / at.height }); };
  for (const e of el.querySelectorAll('[role=img]')) if (/\d/.test(e.getAttribute('aria-label') ?? '') && !/\d/.test(e.textContent ?? '')) add(e.getBoundingClientRect());
  for (const text of textsIn(el)) {
    if (!/\d/.test(text.nodeValue!)) continue;
    const range = document.createRange();
    range.selectNodeContents(text);
    add(range.getBoundingClientRect());
  }
  return out;
}

/** Where a thing stands on the page, in the page's own px, however far back the page has stepped by now. */
function standsOn(page: HTMLElement, [el]: readonly Element[]): { x: number; y: number; w: number; h: number } | null {
  const at = page.getBoundingClientRect(), r = el.getBoundingClientRect(), k = at.width / (page.offsetWidth || 1);
  if (!el.isConnected || r.width < 1 || r.height < 1) return null;
  if (el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) === false) return null; // whoever has left the table after a match (SCP: two dark places had their names, 2026-12-29)
  const over = [...page.querySelectorAll('.t-sheet')].find((sheet) => !sheet.contains(el))?.getBoundingClientRect(); // nor what lies under an open panel
  if (over && over.left <= r.left + r.width / 2 && over.right >= r.left + r.width / 2 && over.top <= r.top + r.height / 2 && over.bottom >= r.top + r.height / 2) return null;
  const x = Math.max(r.left, at.left), y = Math.max(r.top, at.top), right = Math.min(r.right, at.right), foot = Math.min(r.bottom, at.bottom);
  return right - x < 4 || foot - y < 4 ? null : { x: (x - at.left) / k, y: (y - at.top) / k, w: (right - x) / k, h: (foot - y) / k };
}

/** How large a name is written on a phone: as the frame's own style has it there (`.wk-tag`), in larger letters on an upright one, in the game's own typeface, which is measured. */
const LETTER = 6.9, LINE = 1.2, PAD = 12, WIDE = 116, SMALL = 13, UPRIGHT = 15, ALIKE = 1.6;
type Wide = (words: string) => number;
/** How wide words are in that typeface; where nothing can be measured (a test), about. Guessed for all games alike, Cats' names came out wider and lay on one another by 4 to 12 px. */
function lettersOf(page: Element, px: number): Wide {
  const pen = typeof CanvasRenderingContext2D === 'undefined' ? null : document.createElement('canvas').getContext('2d'), face = getComputedStyle(page).getPropertyValue('--t-display').trim();
  if (!pen || !face) return (words) => words.length * LETTER * (px / SMALL);
  pen.font = `700 ${px}px ${face}`;
  return (words) => pen.measureText(words).width;
}
/** The box a name takes: it breaks between words where it would be wider than the frame lets it be. */
function boxOf(words: string, wide: Wide, px: number): { w: number; h: number } {
  const most = WIDE - PAD, lines = words.split(' ').reduce<string[]>((all, word) => (all.length && wide(`${all[all.length - 1]} ${word}`) <= most ? [...all.slice(0, -1), `${all[all.length - 1]} ${word}`] : [...all, word]), []);
  return { w: Math.ceil(lines.length > 1 ? WIDE : wide(words) + PAD) + 1, h: Math.ceil(lines.length * px * LINE) + 5 };
}
/**
 * On a phone the names of a full table lay on one another, and none could be read or pressed (thirteen in SCP, 2026-12-29). A name is written where it covers no other name, and of nothing else that is
 * lit more than its foot. The large things choose first; where one finds no place, none of about its size or smaller has a name: one cat of eighteen without one looked like a mistake (two new players, the same day).
 * What has none stays lit, says its name when it is touched, and stands in the list as before.
 */
export function named(things: readonly LitThing[], page: HTMLElement, room: Room, k: number): LitThing[] {
  if (room.form !== 'phone') return [...things];
  const at = things.map((t) => (t.parts[0] ? standsOn(page, t.parts[0]) : null)), asks = (i: number) => at[i] !== null && things[i].kind === 'thing';
  const box = (i: number) => ({ x: at[i]!.x * k, y: at[i]!.y * k, w: at[i]!.w * k, h: at[i]!.h * k }), area = (i: number) => box(i).w * box(i).h;
  const px = room.h > room.w ? UPRIGHT : SMALL, wide = lettersOf(page, px), sizes = things.map((t) => boxOf(t.title, wide, px));
  const all = things.flatMap((_, i) => (asks(i) ? [i] : [])).sort((a, b) => area(b) - area(a));
  const cuts = (a: Flat, b: Flat) => a.x + a.w > b.x + 1 && b.x + b.w > a.x + 1 && a.y + a.h > b.y + 1 && b.y + b.h > a.y + 1;
  /** Whether all of these find a place of their own together. */
  const fit = (those: readonly number[]) => {
    const names = those.map((n) => ({ ...sizes[n], of: box(n), foe: false })), others = things.flatMap((_, n) => (at[n] ? [n] : []));
    const lie = namesAt(names, others.filter((n) => !those.includes(n)).map(box), { w: room.w * k, h: room.h * k }).map((p, n) => ({ ...p, w: names[n].w, h: names[n].h }));
    const hides = (a: Flat, o: Flat) => Math.max(0, Math.min(a.x + a.w, o.x + o.w) - Math.max(a.x, o.x)) * Math.max(0, Math.min(a.y + a.h, o.y + o.h) - Math.max(a.y, o.y)) > HIDES * o.w * o.h;
    return lie.every((a, n) => lie.every((b, m) => m <= n || !cuts(a, b)) && others.every((o) => o === those[n] || things[o].kind === 'sign' || contains(box(o), box(those[n])) || !hides(a, box(o))));
  };
  let kept: readonly number[] = [];
  for (let from = 0; from < all.length;) { // all of about one size at once
    const to = all.findIndex((i, n) => n > from && area(all[from]) > area(i) * ALIKE), next = [...kept, ...all.slice(from, to < 0 ? undefined : to)];
    if (!fit(next)) break;
    kept = next;
    from = next.length;
  }
  return things.map((t, i) => (asks(i) && !kept.includes(i) ? { ...t, kind: 'card' as const } : t));
}
type Flat = { x: number; y: number; w: number; h: number };
const HIDES = 0.25; // so much of another thing a name may lie on
const contains = (o: Flat, i: Flat) => o.x <= i.x + 1 && o.y <= i.y + 1 && o.x + o.w >= i.x + i.w - 1 && o.y + o.h >= i.y + i.h - 1; // the place something stands in

export default function Over({ game, trail, walk, table, page }: {
  game: GameModule; trail: readonly Step[]; walk: Pick<Walk, 'on' | 'back' | 'out'>; table: RefObject<HTMLElement>; page: { current: () => OnPage };
}) {
  const loaded = useEntries(game.id), room = useRoom();
  const entries = loaded.state === 'ready' ? loaded.entries : null;
  const [lit, known] = useMemo((): [LitPage, Entries | null] => {
    const under = table.current;
    if (!under || !entries) return [NOTHING_LIT, entries];
    const { turn, things: points, heaps, whys } = page.current(), at = stands('table', room), things = named(litOf(points, entries), under, room, at.k), { entries: known, reasons } = reasonsOf(whys, entries);
    return [{
      ...NOTHING_LIT, things, at, fight: turn ? { id: game.id, turn: 0, says: turn } : null, // the number is asked for only by foes that go by a book
      piles: heaps.map(({ name, cards }) => ({ name, things: cards.flatMap((wiki) => entryAt(entries, wiki) ?? []).map((to) => ({ to })) })),
      stands: () => things.map((t) => t.parts.reduce<ReturnType<typeof standsOn>>((found, part) => found ?? standsOn(under, part), null)),
      reasons,
    }, known];
  }, [game, entries, room, table, page]);
  return (
    <div className="t-table t-wiki" data-game={game.id} data-page="wiki" style={{ ...(game.theme as CSSProperties), '--hole': `${hole(room)}px` } as CSSProperties}>
      {known && <Book game={game} entries={known} trail={trail} walk={walk} lit={lit} room={room} />}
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
