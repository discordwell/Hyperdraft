/**
 * The Pokémon rules sheet's Prize line matches the engine: make_pokemon gives
 * prize_count 2 when is_ex, else 1 (src/engine/game.py), and no served card
 * overrides it.
 */
import { describe, expect, it } from 'vitest';
import sheet from './pokemon.md?raw';

describe('pokemon rules sheet', () => {
  it('says a KO of a Pokémon ex takes 2 Prizes and any other KO takes 1', () => {
    expect(sheet).toContain('A KO of an opposing Pokémon ex takes 2 Prizes; any other KO takes 1.');
    expect(sheet).not.toMatch(/take one each time/i);
  });
});
