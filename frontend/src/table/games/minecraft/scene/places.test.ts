/** Who stands where, read off the page: numbers and faces that are not to lie on each other. */
import { describe, expect, it } from 'vitest';
import type { Who } from '../../../types';
import type { McCard } from '../board';
import { plateOn, standIn } from './crowd';
import { hero } from './folk2.js';
import { extentOf, placesOf, type Box, type Places } from './places';
import { figOf } from './view';

const meet = (a: Box, b: Box) => Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left) > 0 && Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top) > 0;
const middle = (b: Box) => b.left + b.width / 2;
/** Under the hair or the hat. */
const faceOf = (b: Box): Box => ({ left: b.left + b.width * 0.15, top: b.top + b.height * 0.1, width: b.width * 0.7, height: b.height * 0.3 });

/** How wide the numbers of a mob are on a phone, and in a crowd of it or on the narrowest (minecraft.css). */
const plate = (p: Places, n: number) => (n > (p.tight ? 1 : 2) ? 35 : 49);

describe('seen from behind on a phone', () => {
  const sizes = [[390, 844], [360, 640], [430, 932]] as const;
  const lanes = [0, 1, 2] as const;
  const zombie = { fig: figOf({ name: 'Zombie', kind: 'monster', keywords: [] } as unknown as McCard), size: 0.76, up: 0 };
  const mobs = (p: Places, who: Who, lane: number, n: number, joined: boolean) =>
    standIn(p, who, lane, Array.from({ length: n }, () => zombie), joined ? p.out(who, lane, n) : null).map((at) => ({ at, ...p.round(at, 13 * p.size.folk, 24 * p.size.folk) }));
  const you = (p: Places, lane: number, n: number) => p.round(p.out('you', lane, n), 16 * p.size.you, extentOf(hero(undefined)).high * p.size.you);

  it('you stand on nobody\'s face, and nobody\'s numbers on yours, however many of yours are in the lane', () => {
    for (const [w, h] of sizes) for (const lane of lanes) for (const n of [1, 2, 3, 4]) {
      const p = placesOf(w, h), me = you(p, lane, n), at = `${w} wide, lane ${lane}, ${n} mobs`;
      expect(me.left + me.width, at).toBeLessThanOrEqual(w);
      for (const mob of mobs(p, 'you', lane, n, true)) {
        expect(meet(me, faceOf(mob)), at).toBe(false);
        const numbers = plateOn(p, mob.at, 0);
        expect(meet(faceOf(me), numbers), `${at}, its numbers`).toBe(false);
        if (n < 3 && numbers.left + numbers.width - me.left > 8) expect(me.top - numbers.top - numbers.height, `${at}, what a finger takes`).toBeGreaterThanOrEqual(14); // one took the Helper and meant oneself (2026-12-24)
      }
    }
  });

  it('two of a lane stand so far apart that there is air between their numbers', () => {
    for (const [w, h] of sizes) for (const lane of lanes) for (const who of ['you', 'foe'] as const) for (const joined of [true, false]) {
      const p = placesOf(w, h), [a, b] = mobs(p, who, lane, 2, joined);
      expect(Math.abs(middle(a) - middle(b)), `${w} wide, lane ${lane}`).toBeGreaterThanOrEqual(plate(p, 2) + 6);
    }
  });
});

it('on a wide screen the numbers of the front lane stand clear of the hand, on a phone on its side too', () => {
  for (const [w, h] of [[844, 350], [740, 320], [932, 390], [1024, 728], [1280, 680], [1728, 894]]) {
    const { line, foot } = placesOf(w, h);
    expect(line(2)! + (h <= 460 ? 18 : 24) + 1.5, `${w} by ${h}`).toBeLessThanOrEqual(foot);
  }
});
