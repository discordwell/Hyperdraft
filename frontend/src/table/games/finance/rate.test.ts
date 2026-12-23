import { describe, expect, it } from 'vitest';
import { rateOn } from './types';

describe('the Rate on a flag', () => {
  it('is the one that is paid: a Rate Hike no longer leaves a 1 over a bill of three times the Debt', () => {
    expect(rateOn({ day: 3, rate: 1, your_rate: 3, their_rate: null })).toBe(3);
    expect(rateOn({ day: 3, rate: 1, your_rate: 3, their_rate: 3 })).toBe(3);
  });
  it('stays the day’s own where only one side pays another, or nobody has yet to pay', () => {
    expect(rateOn({ day: 3, rate: 1, your_rate: 0, their_rate: 1 })).toBe(1);
    expect(rateOn({ day: 3, rate: 2, your_rate: null, their_rate: null })).toBe(2);
  });
});
