/** Whoever stands in a lane can be seen, and their numbers with them: in every crowd that came up in 160 matches of the decks against each other (crowds.json, of three or more on a side). */
import { describe, expect, it } from 'vitest';
import type { McBoard, McCard } from '../board';
import { plateOn } from './crowd';
import { seenOf } from './covered';
import crowds from './crowds.json';
import { placesOf } from './places';
import { rowOf, viewOf } from './view';

const MOBS = crowds.mobs as unknown as Record<string, [McCard['kind'], string[]]>, NAMES = Object.keys(MOBS), WHO = ['you', 'foe'] as const;
/** "2 +3z.7 +": in the cave your player with a tired one of the third and one of the seventh kind, against theirs alone. */
function boardOf(crowd: string): { board: McBoard; n: number } {
  const [lane, ...sides] = crowd.split(' '), n = +lane, cards: Record<string, McCard> = {}, home = Array.from({ length: 9 }, () => ({ piece: null, lit: true }));
  const mobs = sides.map((s, i) => s.replace('+', '').split('.').filter(Boolean).map((m, k) => {
    const id = `${WHO[i]}${k}`, name = NAMES[parseInt(m, 10)], [kind, keywords] = MOBS[name];
    cards[id] = { name, kind, keywords, side: WHO[i], attack: 2, health: 3, max_health: 3, tired: m.endsWith('z'), says: '', text: '' } as unknown as McCard;
    return id;
  }));
  const lanes = ['forest', 'hills', 'cave'].map((name, l) => ({ name, lit: true, torch: false, ...Object.fromEntries(WHO.map((who, i) => [who, { depth: 1, gives: {}, gives_deeper: null, mined: false, mobs: l === n ? mobs[i] : [] }])) }));
  const player = (i: number) => ({ id: WHO[i], health: 20, gear: {}, stands: sides[i].startsWith('+') ? lanes[n].name : 'home', base: home });
  return { n, board: { cards, lanes, you: player(0), foe: player(1), clock: { now: 'day', turns_until_next: 2, fog: false, blood_moon: false } } as unknown as McBoard };
}

const decks = { you: 'raider', foe: 'raider' }; // the widest of the players
/** A phone, a desk and a small laptop see all of them; a phone on its side and the smallest every fifth. */
describe.each([['a desk', 1728, 894, 1], ['a phone', 390, 804, 1], ['a laptop', 1280, 680, 5], ['a phone on its side', 844, 350, 5], ['the smallest phone', 360, 600, 5]])('on %s', (_, w, h, every) => {
  const places = placesOf(w, h), all = crowds.crowds.filter((_c, i) => i % every === 0);

  // 24 December 2026: two Pandas and an Iron Golem in their hills were three pairs of numbers beside a player.
  it('nobody in a lane is hidden by more than half', () => {
    const hidden = all.flatMap((crowd) => {
      const { board, n } = boardOf(crowd), there = new Set([...board.lanes[n].you.mobs, ...board.lanes[n].foe.mobs, ...WHO.filter((who) => board[who].stands !== 'home')]);
      const seen = seenOf(viewOf(board, board, places, { decks }).actors.filter(({ id }) => there.has(id)), places, w > 1300 ? 3 : 2);
      return [...seen].filter(([, { free }]) => free < (every > 1 ? 0.48 : 0.5)).map(([id, { free }]) => `${crowd}: ${board.cards[id]?.name ?? id} ${free.toFixed(2)}`);
    });
    expect(hidden).toEqual([]);
  }, 60_000);

  it('and nobody\'s numbers lie on another\'s', () => {
    const crossed = all.filter((crowd) => {
      const { board, n } = boardOf(crowd), [least, whole] = places.phone ? [44, 52] : h <= 460 ? [19, 52] : [42, 78]; // so little and so much a pair of numbers is drawn on (`PLATE` in World.tsx; without signs on a phone on its side)
      const plates = WHO.flatMap((who) => {
        const { mobs, room } = rowOf(board, places, who, n), width = Math.min(room, whole);
        return mobs.map(({ at }) => (width < least ? null : { ...plateOn(places, at, 0), ...(places.phone ? {} : { top: 0 }), left: places.cam.project(at)[0] - width / 2, width }));
      });
      return plates.some((a, i) => !a || plates.slice(i + 1).some((b) => b && Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left) > 1 && Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top) > 1));
    });
    expect(crossed).toEqual([]);
  });
});
