/**
 * The Depths board against its corpus (tests/fixtures/corpus/depths/, PLAY-1's walk): each state the
 * person was sent at a main decision of their own turn, rendered from the state alone, holds to the
 * text budget (PLAN §3.2): at most 8 words a face, 100 on the screen and 40 outside the faces, and no
 * card's flavor in the DOM. Depths cards print no flavor, so none is checked for today.
 */

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { DepthsGameBoard } from '../../games/depths';
import { depthsSeatView } from '../../hooks/useDepthsGame';
import type { GameState } from '../../types';
import { checkAtRest } from '../wordsAtRest';

// The corpus is read with Node's own modules (vitest runs in Node). The client's types have no Node
// declarations, so the modules are imported by a name TypeScript does not resolve; vite-node gives each
// module its __dirname.
declare const __dirname: string;
const load = (name: string) => import(/* @vite-ignore */ `node:${name}`);
const [{ readFileSync, readdirSync }, { gunzipSync }, { join }] = await Promise.all([load('fs'), load('zlib'), load('path')]);
const CORPUS = join(__dirname, '../../../../tests/fixtures/corpus/depths');

interface CorpusFile {
  seed: number;
  person: string;
  states: { step: number; source: string; state: GameState }[];
}

const files: CorpusFile[] = (readdirSync(CORPUS) as string[])
  .filter((name) => name.endsWith('.json.gz'))
  .sort()
  .map((name) => JSON.parse(gunzipSync(readFileSync(join(CORPUS, name))).toString()) as CorpusFile);

/** The person's own Maneuver or Regroup with nothing else asked of them. */
function atMainDecision(state: GameState, person: string): boolean {
  const combat = (state.depths_combat ?? {}) as { defending_player?: string };
  return !state.is_game_over
    && state.active_player === person
    && (state.depths_phase === 'PRECOMBAT_MAIN' || state.depths_phase === 'POSTCOMBAT_MAIN')
    && !state.pending_choice
    && combat.defending_player !== person;
}

const noop = () => undefined;

function renderAt(state: GameState, person: string) {
  return render(
    <DepthsGameBoard
      gameState={state}
      playerId={person}
      {...depthsSeatView(state, person)}
      onPlayCard={noop}
      onDive={noop}
      onSurface={noop}
      onLayMine={noop}
      onDeclareAttackers={noop}
      onDetect={noop}
      onDeclareInterceptors={noop}
      onActivateAbility={noop}
      onEndTurn={noop}
    />,
  );
}

afterEach(cleanup);

describe('the Depths corpus', () => {
  it('has states to check', () => {
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      expect(file.states.filter((entry) => atMainDecision(entry.state, file.person)).length, `seed ${file.seed}`)
        .toBeGreaterThan(5);
    }
  });

  for (const file of files) {
    it(`seed ${file.seed}: every main decision fits the text budget`, () => {
      const problems: string[] = [];
      for (const entry of file.states) {
        if (!atMainDecision(entry.state, file.person)) continue;
        const view = renderAt(entry.state, file.person);
        for (const problem of checkAtRest(view.container, { flavors: [] })) {
          problems.push(`step ${entry.step} (${entry.source}), turn ${entry.state.turn_number}: ${problem}`);
        }
        view.unmount();
      }
      expect(problems).toEqual([]);
    });
  }
});
