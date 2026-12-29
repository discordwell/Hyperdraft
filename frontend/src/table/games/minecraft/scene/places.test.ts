/** Whoever stands in a lane can be seen, their face and their numbers too: each test names what lay over what, and when (December 2026). */
import { expect, it } from 'vitest';
import type { Who } from '../../../types';
import type { McBoard, McCard } from '../board';
import { seenOf } from './covered';
import { plateOn, standIn } from './crowd';
import crowds from './crowds.json';
import { hero } from './folk2.js';
import { extentOf, placesOf, type Box, type Places } from './places';
import { figOf, rowOf, viewOf } from './view';

const WHO = ['you', 'foe'] as const, LANES = [0, 1, 2] as const, PHONES = [[390, 844], [360, 640], [430, 932]] as const;
const over = (a: Box, b: Box) => Math.min(Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left), Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top));

const MOBS = crowds.mobs as unknown as Record<string, [McCard['kind'], string[]]>, NAMES = Object.keys(MOBS);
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

// 24: two Pandas and an Iron Golem in their hills were three pairs of numbers beside a player. The crowds are out of 160 matches of the decks against
// each other; every twelfth of them stands here, with that one. `least` and `whole`: so little and so much a pair of numbers is drawn on (`PLATE` in crowd.ts).
// A laptop has the least room for them. 27: on a phone on its side, which stood in no line here, three pairs were one strip, "0 1 2 3 5 5".
// 29: there a pair goes without its two signs before it goes to a second line, which lay across the bodies: 33 px each (44 before), which leaves air between two pairs.
it.each([['a desk', 1728, 894, 42, 78], ['a laptop', 1280, 680, 42, 78], ['a phone', 390, 804, 44, 52], ['a phone on its side', 844, 350, 33, 52]])('on %s nobody in a crowded lane is hidden by more than half, and nobody\'s numbers lie on another\'s', (_, w, h, least, whole) => {
  const places = placesOf(w, h), decks = { you: 'raider', foe: 'raider' }, wrong: string[] = []; // the widest of the players
  for (const crowd of ['1  +17.17.15', ...crowds.crowds.filter((_c, i) => i % 12 === 0)]) {
    const { board, n } = boardOf(crowd), there = new Set([...board.lanes[n].you.mobs, ...board.lanes[n].foe.mobs, ...WHO.filter((who) => board[who].stands !== 'home')]);
    const seen = seenOf(viewOf(board, board, places, { decks }).actors.filter(({ id }) => there.has(id)), places, w > 1300 ? 3 : 2);
    for (const [id, { free }] of seen) if (free < 0.5) wrong.push(`${crowd}: ${board.cards[id]?.name ?? id} ${free.toFixed(2)}`);
    const plates = WHO.flatMap((who) => {
      const { mobs, room } = rowOf(board, places, who, n), width = Math.min(room, whole);
      if (mobs.length && width < least) wrong.push(`${crowd}: no room for numbers`);
      return mobs.map(({ at, high }) => ({ ...plateOn(places, at, 0), ...(places.phone ? {} : { top: high ? -30 : 0 }), left: places.cam.project(at)[0] - width / 2, width }));
    });
    if (plates.some((a, i) => plates.slice(i + 1).some((b) => over(a, b) > 1))) wrong.push(`${crowd}: numbers on numbers`);
  }
  expect(wrong).toEqual([]);
});

// 23: on a phone, seen from behind, you stood on the face of your own mob, and its numbers on yours. 24: a finger took the Helper and meant oneself.
it('on a phone you stand on nobody\'s face, nobody\'s numbers on yours, and there is air between the numbers of two', () => {
  const zombie = { fig: figOf({ name: 'Zombie', kind: 'monster', keywords: [] } as unknown as McCard), size: 0.76, up: 0 };
  const mobs = (p: Places, who: Who, lane: number, n: number) =>
    standIn(p, who, lane, Array.from({ length: n }, () => zombie), p.out(who, lane, n)).map((at) => ({ at, ...p.round(at, 13 * p.size.folk, 24 * p.size.folk) }));
  const faceOf = (b: Box): Box => ({ left: b.left + b.width * 0.15, top: b.top + b.height * 0.1, width: b.width * 0.7, height: b.height * 0.3 }); // under the hair or the hat
  for (const [w, h] of PHONES) for (const lane of LANES) {
    const p = placesOf(w, h);
    for (const n of [1, 2, 3, 4]) {
      const me = p.round(p.out('you', lane, n), 16 * p.size.you, extentOf(hero(undefined)).high * p.size.you), at = `${w} wide, lane ${lane}, ${n} mobs`;
      expect(me.left + me.width, at).toBeLessThanOrEqual(w);
      for (const mob of mobs(p, 'you', lane, n)) {
        const numbers = plateOn(p, mob.at, 0);
        expect([over(me, faceOf(mob)) > 0, over(faceOf(me), numbers) > 0], at).toEqual([false, false]);
        if (n < 3 && numbers.left + numbers.width - me.left > 8) expect(me.top - numbers.top - numbers.height, `${at}, what a finger takes`).toBeGreaterThanOrEqual(14);
      }
    }
    const wide = p.tight ? 35 : 49; // the numbers of one of two (minecraft.css)
    for (const who of WHO) {
      const [a, b] = mobs(p, who, lane, 2).map((m) => m.left + m.width / 2);
      expect(Math.abs(a - b), `${w} wide, lane ${lane}, ${who}`).toBeGreaterThan(wide);
    }
  }
});

// 23, 24: the numbers of the front lane lay under the cards of the hand.
it('on a wide screen the numbers of the front lane stand clear of the hand, on a phone on its side too', () => {
  for (const [w, h] of [[844, 350], [740, 320], [932, 390], [1024, 728], [1280, 680], [1728, 894]]) {
    const { line, foot } = placesOf(w, h);
    expect(line(2)! + (h <= 460 ? 18 : 24), `${w} by ${h}`).toBeLessThanOrEqual(foot);
  }
});
