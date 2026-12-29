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
  for (const { el, id, wiki, name, kind, hand, under } of points) {
    const to = entryAt(entries, wiki);
    if (!to) continue;
    const had = things.get(id);
    const parts = el ? [[el]] : [];
    if (had) had.parts.push(...parts);
    else things.set(id, {
      to, kind, parts, title: name, says: '', wears: el ? wornOn(el) : '', ...(kind === 'thing' && el && { reads: numbersOn(el) }), ...(hand ? { zone: 'hand' } : under !== null && { under }),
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

/** How large a name is written on a phone, about: as the frame's own style has it there, in larger letters on an upright one. */
const LETTER = 6.9, LINE = 13, PAD = 12, WIDE = 116, UPRIGHT = 15 / 13;
/** On a phone the names of a full table lay on one another, and none could be read or pressed (thirteen in SCP, held sideways, 2026-12-29). Those that find no free place are not
 * written: the thing stays lit, says its name when it is touched, and stands in the list as before. The largest things keep theirs. */
export function named(things: readonly LitThing[], page: HTMLElement, room: Room, k: number): LitThing[] {
  if (room.form !== 'phone') return [...things];
  const at = things.map((t) => (t.parts[0] ? standsOn(page, t.parts[0]) : null)), asks = (i: number) => at[i] !== null && things[i].kind === 'thing';
  const box = (i: number) => ({ x: at[i]!.x * k, y: at[i]!.y * k, w: at[i]!.w * k, h: at[i]!.h * k });
  const larger = room.h > room.w ? UPRIGHT : 1;
  const size = (words: string) => { const long = words.length * LETTER * larger + PAD; return { w: Math.min(WIDE, long), h: LINE * larger * Math.min(3, Math.ceil((long - PAD) / (WIDE - 1.6 * PAD))) + 6 }; };
  const all = things.flatMap((_, i) => (asks(i) ? [i] : [])).sort((a, b) => box(b).w * box(b).h - box(a).w * box(a).h), kept: number[] = [];
  for (const i of all) {
    const names = [...kept, i].map((n) => ({ ...size(things[n].title), of: box(n), foe: false }));
    const bare = things.flatMap((_, n) => (at[n] && n !== i && !kept.includes(n) && !(asks(n) && all.indexOf(n) > all.indexOf(i)) ? [box(n)] : [])); // what has no name is not written over
    const lie = namesAt(names, bare, { w: room.w * k, h: room.h * k }).map((p, n) => ({ ...p, w: names[n].w, h: names[n].h }));
    const free = lie.every((a, n) => lie.every((b, m) => m <= n || a.x + a.w <= b.x + 1 || b.x + b.w <= a.x + 1 || a.y + a.h <= b.y + 1 || b.y + b.h <= a.y + 1));
    if (free) kept.push(i);
  }
  return things.map((t, i) => (asks(i) && !kept.includes(i) ? { ...t, kind: 'card' as const } : t));
}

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
