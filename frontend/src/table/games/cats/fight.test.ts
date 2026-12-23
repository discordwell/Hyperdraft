import { describe, expect, it } from 'vitest';
import { boutOf, hardOf, nears, stalks } from './fight';
import type { Breed, Trick } from './types';

const BREEDS: Breed[] = ['sleek', 'fluffy', 'scrappy', 'sneaky'];
const bouts = BREEDS.flatMap((breed) => [-700, 700].flatMap((away) => [0, 0.5, 1].map((hard) => ({ breed, away, hard, bout: boutOf(breed, away, hard, 1420, 1) }))));
const at = (frames: Keyframe[], ms: number, whole: number) => frames.filter((f) => Math.abs((f.offset as number) * whole - ms) < 0.5);
/** How far to the right a picture stands. */
const x = ({ transform }: Keyframe) => Number(/translate\((-?[\d.]+)px/.exec(String(transform))?.[1] ?? 0);

describe('a fight on the sill', () => {
  it('plays in every browser: its pictures follow one another', () => {
    for (const { bout } of bouts) for (const frames of [bout.best, bout.lost]) {
      const offsets = frames.map((f) => f.offset as number);
      expect(offsets).toEqual([...offsets].sort((a, b) => a - b));
      expect([offsets[0], offsets[offsets.length - 1]]).toEqual([0, 1]);
    }
  });

  it('holds both cats still from the last hit until the hold is over', () => {
    for (const { bout } of bouts) for (const frames of [bout.best, bout.lost]) {
      const last = bout.hits[bout.hits.length - 1], [hit] = at(frames, last, bout.ms), [held] = at(frames, last + bout.hold, bout.ms);
      expect(hit.transform).toBe(held.transform);
    }
  });

  it('begins in the middle, where both have got to, and ends where each of them sat', () => {
    const [bout] = bouts.map((b) => b.bout), home = bout.home(-134), last = home[home.length - 1], came = nears({ translate: '0px 0px', scale: '1' }, -134, 1, true, 1).goes.pop()!;
    expect([home[0].translate, home[0].scale]).toEqual([came.translate, came.scale]);
    expect([last.translate, last.scale]).toEqual(['0.0px 0px', '1.000']);
    expect(home.filter((f) => (f.offset as number) * bout.ms < bout.hits[bout.hits.length - 1]).every((f) => f.translate === came.translate)).toBe(true);
  });

  it('stalks towards the other one and never back', () => {
    const way = stalks(-83, 1.4).goes.map((f) => parseFloat(String(f.translate)));
    expect(way).toEqual([...way].sort((a, b) => b - a));
  });

  it('under a large one, and only there, who is hit lies flat from the blow until it jumps off', () => {
    for (const { breed, bout } of bouts) {
      if (breed !== 'fluffy') expect(bout.flat).toBeUndefined();
      else {
        const [from, until] = bout.flat!, sits = bout.best.filter((f) => (f.offset as number) * bout.ms > from + 1 && (f.offset as number) * bout.ms < until - 100).map(x);
        expect(from).toBeCloseTo(bout.hits[0]);
        expect(until).toBeLessThan(bout.ms);
        expect(new Set(sits.map(Math.round)).size).toBe(1); // it stays on it all the while
      }
    }
  });

  it('throws who is hit away from the winner, further the harder it is hit', () => {
    for (const breed of ['sleek', 'scrappy'] as const) for (const away of [-700, 700]) {
      const [soft, hard] = [0, 1].map((n) => Math.max(...boutOf(breed, away, n, 1420, 1).lost.map((f) => x(f) * Math.sign(away))));
      expect(hard).toBeGreaterThan(soft + 30);
    }
  });

  it('is harder the more it is won by, and hardest in the last round', () => {
    const won = (number: number, answer_number: number) => ({ number, answer_number, why: 'bigger' }) as Trick, now = { turn: 3, rounds: 10 };
    expect(hardOf(won(4, 9), now)).toBeGreaterThan(hardOf(won(4, 5), now));
    expect(hardOf(won(4, 5), { turn: 10, rounds: 10 })).toBeGreaterThan(hardOf(won(4, 5), now));
  });
});
