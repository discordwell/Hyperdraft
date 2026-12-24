import { describe, expect, it } from 'vitest';
import { rateOn } from './types';

describe('the Rate on a flag', () => {
  it('is the one that is paid: a Rate Hike no longer leaves a 1 over a bill of three times the Debt', () => {
    expect(rateOn({ day: 3, rate: 1, your_rate: 3, their_rate: null })).toBe(3);
    expect(rateOn({ day: 3, rate: 1, your_rate: 3, their_rate: 3 })).toBe(3);
  });
  it('is, today, what whoever’s turn it is pays; on a later day the day’s own where the two pay differently', () => {
    const day = { day: 3, rate: 1, your_rate: 0, their_rate: 1 };
    expect([rateOn(day, 'you'), rateOn(day, 'foe'), rateOn(day)]).toEqual([0, 1, 1]);
    expect(rateOn({ day: 3, rate: 2, your_rate: null, their_rate: null }, 'you')).toBe(2);
  });
});
