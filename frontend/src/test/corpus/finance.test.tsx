/**
 * Finance's corpus at rest: every state of `tests/fixtures/corpus/finance/` at which the person owes a main
 * decision with nothing open (their Trading Session or Settlement; no choice, block prompt or response
 * window) is rendered as the view renders it, with the real `useFinanceGame` reading the state from the
 * store, and must keep the word budget (PLAN §3.2, `checkAtRest`). A fault names the seed and the state's
 * index.
 *
 * Words are counted by walking `childNodes` (`wordsAtRest.ts`): happy-dom 15's tree walker returns no text
 * nodes (PLAN §4.9 item 135).
 */
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../../types';

vi.mock('../../hooks/useSocket', () => ({ useSocket: () => ({ isConnected: true }) }));
vi.mock('../../hooks/useFinanceSounds', () => ({ useFinanceSounds: () => undefined }));
vi.mock('../../services/api', () => ({ matchAPI: { getState: vi.fn(), concede: vi.fn(), create: vi.fn(), start: vi.fn() } }));

import { FinanceGameView } from '../../pages/FinanceGameView';
import { useGameStore } from '../../stores/gameStore';
import { checkAtRest } from '../wordsAtRest';

// The test runner gives each file its own folder (vite-node); the client's types do not declare it.
declare const __dirname: string;

interface CorpusEntry {
  step: number;
  source: string;
  offer: string | null;
  state: GameState;
}

interface Corpus {
  seed: number;
  person: string;
  states: CorpusEntry[];
}

/** Node's own modules, loaded at run time: the client's types do not include Node's. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodeModule = (name: string): Promise<any> => import(/* @vite-ignore */ name);

let corpora: Corpus[] = [];

beforeAll(async () => {
  const [fs, path, zlib] = await Promise.all([nodeModule('node:fs'), nodeModule('node:path'), nodeModule('node:zlib')]);
  const folder: string = path.resolve(__dirname, '../../../../tests/fixtures/corpus/finance');
  corpora = (fs.readdirSync(folder) as string[])
    .filter((name) => /^seed-\d+\.json\.gz$/.test(name))
    .sort()
    .map((name) => JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(folder, name))).toString('utf8')) as Corpus);
});

/** The person owes a main decision and nothing is open. */
function atRest(state: GameState, person: string): boolean {
  const combat = (state.mode_state?.finance_combat ?? null) as { phase?: string } | null;
  return (
    !state.is_game_over
    && state.active_player === person
    && (state.finance_phase === 'TRADING_SESSION' || state.finance_phase === 'SETTLEMENT')
    && state.pending_choice?.player !== person
    && combat?.phase !== 'declare_blockers'
    && !state.finance_pending_response
  );
}

function renderAt(state: GameState, person: string) {
  useGameStore.setState({ matchId: 'corpus', playerId: person, gameState: state });
  return render(
    <MemoryRouter initialEntries={['/game/corpus/fin']}>
      <Routes>
        <Route path="/game/:matchId/fin" element={<FinanceGameView />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Finance corpus at rest', () => {
  it('keeps the word budget at every main decision of every committed walk', () => {
    const faults: string[] = [];
    let rendered = 0;
    expect(corpora.length).toBeGreaterThan(0);
    for (const corpus of corpora) {
      corpus.states.forEach((entry, index) => {
        if (!atRest(entry.state, corpus.person)) return;
        const { container } = renderAt(entry.state, corpus.person);
        for (const problem of checkAtRest(container)) faults.push(`seed ${corpus.seed}, state ${index}: ${problem}`);
        rendered += 1;
        cleanup();
      });
    }
    console.log(`FIN-8 corpus at rest: ${rendered} states rendered`);
    expect(rendered).toBeGreaterThan(20);
    expect(faults).toEqual([]);
  });
});
