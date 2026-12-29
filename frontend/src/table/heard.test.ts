/** What a game's own ear makes of moments that every game has. */
import { expect, it } from 'vitest';
import type { Palette } from './audio';
import { played } from './beats';
import { heardFirst, heardIn } from './heard';
import { loadGame } from './module';
import type { Page } from './types';

const palettes = import.meta.glob<Palette>('./games/*/sound.ts', { import: 'default' }), pages = import.meta.glob<Page>('./recorded/middle/*.json', { import: 'default' });

// Kindling, where something happens as the turn ends, and SCP always: the turn went over to the other side without a sound, for the game's
// own `hears` had left out what it did not know (2026-12-29).
it.each(['clankers', 'hearthstone', 'kindling', 'pokemon', 'scp'])('%s: you end your turn, and theirs is heard to begin', async (id) => {
  const [game, sound, { steps, moves }] = [(await loadGame(id))!, await palettes[`./games/${id}/sound.ts`](), await pages[`./recorded/middle/${id}.json`]()];
  const now = steps[steps.length - 1].board;
  const [before, after] = (['you', 'foe'] as const).map((active) => ({ ...now, active, ...('turn_of' in now && { turn_of: active }) }));
  for (const beats of [[], [{ kind: 'draw', what: 'draw', who: 'you', words: 'draws', targets: [] }]]) {
    const step = { n: 1, by: 'you' as const, kind: moves.find(({ kind }) => /^end/.test(kind))?.kind ?? 'end', label: 'End turn', source: null, targets: [], placement: null, undoes: null, beats, board: after };
    let was = before, begun = false;
    const heard = sound.hears!({ is: 'move', step, beat: null, before, after, theirs: false, usual: heardFirst(step, before) }) ?? [];
    for (const { beat, board } of [...played(step, before, game.beat), { beat: null, board: after }]) {
      const usual = heardIn(was, board, step, beat, begun, game.dies, before);
      heard.push(...(sound.hears!({ is: 'beat', step, beat, before: was, after: board as typeof now, theirs: false, usual }) ?? usual));
      [was, begun] = [board as typeof before, true];
    }
    expect(heard.filter(({ voice }) => voice === 'theirs'), `${beats.length} beats`).toHaveLength(1);
  }
});
