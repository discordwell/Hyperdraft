/** What the signs of this table say. */
import { describe, expect, it } from 'vitest';
import type { Side } from './types';
import { dealing } from './Units';

describe('the sword at a hero', () => {
  const names: Record<string, string> = { arrow: 'Arrow', dark: 'Out of the Dark' }, name = (id: string) => names[id];
  it('says of what its number is made, and what the skull means', () => {
    const side = { threat: 11, threat_by_power: 2, threat_from_their_hearth: 4, threat_from_their_hearth_by: 'dark' } as Side;
    expect(dealing(side, 'you', true, false, name, 'arrow')).toEqual({
      name: 'They can deal 15 next turn',
      text: '9 with what is in play, 2 with the hero power (Arrow), 4 with Out of the Dark from their fire. Cards in their hand are not counted.',
    });
    expect(dealing(side, 'you', false, true, name, 'arrow').text).toMatch(/That is enough to kill you\.$/);
    expect(dealing({ threat: 3 } as Side, 'foe', false, false, name, 'arrow')).toEqual({ name: 'You can deal 3 this turn', text: 'With what is in play. Cards in your hand are not counted.' });
    expect(dealing({ threat: 2, threat_by_power: 2 } as Side, 'foe', true, false, name, 'arrow').text).toMatch(/^With the hero power \(Arrow\)\. /);
  });
});
