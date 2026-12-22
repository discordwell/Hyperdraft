/**
 * SCP's corpus at rest: every state of tests/fixtures/corpus/scp/ where the person decides, rendered
 * through the live page, holds the word budget of PLAN §3.2 (each face at most 8 words, the board at
 * most 100 with at most 40 outside faces, no card's flavor at rest), and every card it holds is drawn as a
 * face (`data-card`).
 *
 * The corpus contract is tests/play/walk.py's docstring. A state where the person decides is one whose
 * `scp.legal` offers them something: SCP's walk keeps only pushed states, because each `GET /state`
 * read equals the push before it and is left out.
 *
 * SCP_CORPUS names another folder of `seed-*.json.gz` walks (an absolute path), such as a scratch walk
 * made with `python3 -m tests.play.walk scp --seed <n> --out <dir>`.
 */
import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { GameState } from '../../types';
import { countWords, checkAtRest, WORD_BUDGETS } from '../wordsAtRest';

vi.mock('../../hooks/useSocket', () => ({ useSocket: () => ({ isConnected: true }) }));
vi.mock('../../services/api', () => ({ matchAPI: { getState: vi.fn(), submitAction: vi.fn() } }));

import { SCPGameView } from '../../pages/SCPGameView';

// Every SCP card's flavor (src/cards/scp): the Inspector's only, never in the DOM at rest.
const FLAVORS = ['Dressed as a fat Euclid.', 'Deny the Foundation its containment supply.'];
import { useGameStore } from '../../stores/gameStore';

// The frontend has no Node type declarations, and `npm run build` type-checks this file: Node's modules
// load through a name TypeScript does not resolve, behind the three functions used here.
interface NodeFs {
  readdirSync(path: string): string[];
  readFileSync(path: string): Uint8Array;
}
interface NodeZlib {
  gunzipSync(data: Uint8Array): { toString(encoding: string): string };
}

interface CorpusState {
  step: number;
  source: string;
  state: GameState & { scp?: Record<string, unknown> };
}
interface Corpus {
  seed: number;
  person: string;
  states: CorpusState[];
}

async function loadCorpus(): Promise<Corpus[]> {
  const fsName = 'node:fs';
  const zlibName = 'node:zlib';
  const fs = (await import(/* @vite-ignore */ fsName)) as NodeFs;
  const zlib = (await import(/* @vite-ignore */ zlibName)) as NodeZlib;
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  // Paths, not URLs: under happy-dom the global URL is not Node's (fs refuses it, and it resolves
  // outside the client as Vite's /@fs/), so the path is cut from this file's own.
  const here = decodeURIComponent(import.meta.url.replace(/^file:\/\//, ''));
  const folder = (env?.SCP_CORPUS ?? here.replace(/frontend\/src\/test\/corpus\/[^/]+$/, 'tests/fixtures/corpus/scp'))
    .replace(/\/?$/, '/');
  return fs
    .readdirSync(folder)
    .filter((name) => /^seed-\d+\.json\.gz$/.test(name))
    .sort()
    .map((name) => JSON.parse(zlib.gunzipSync(fs.readFileSync(folder + name)).toString('utf8')) as Corpus);
}

/** Every card the state holds that the board draws: both seats' identities, cells, centrals, rig, assets, score and the person's hand. */
function cardsIn(scp: Record<string, unknown>): number {
  let n = 0;
  for (const key of ['me', 'opponent']) {
    const seat = scp[key] as Record<string, unknown> | null;
    if (!seat) continue;
    const list = (v: unknown) => (Array.isArray(v) ? v : []);
    n += seat.identity ? 1 : 0;
    for (const cell of list(seat.cells) as { anomaly: unknown; layers: unknown[] }[]) {
      n += (cell.anomaly ? 1 : 0) + cell.layers.length;
    }
    n += Object.values((seat.centrals ?? {}) as Record<string, unknown[]>).reduce((sum, stack) => sum + stack.length, 0);
    n += list(seat.rig).length + list(seat.assets).length + list(seat.contained).length + list(seat.hand).length;
  }
  return n;
}

describe('SCP corpus at rest', () => {
  it('holds the word budget in every state where the person decides, and draws every card as a face', async () => {
    const corpora = await loadCorpus();
    expect(corpora.length).toBeGreaterThan(0);
    const problems: string[] = [];
    const most = { total: { words: 0, at: '' }, outside: { words: 0, at: '' } };
    let rendered = 0;
    for (const corpus of corpora) {
      for (const [k, entry] of corpus.states.entries()) {
        const scp = entry.state.scp;
        if (!scp || !Array.isArray(scp.legal) || scp.legal.length === 0) continue;
        useGameStore.setState({ matchId: 'corpus', playerId: corpus.person, gameState: entry.state });
        const { container, unmount } = render(
          <MemoryRouter initialEntries={['/scp']}>
            <Routes><Route path="/scp" element={<SCPGameView />} /></Routes>
          </MemoryRouter>,
        );
        const at = `seed ${corpus.seed} state ${k} (step ${entry.step})`;
        problems.push(...checkAtRest(container, { flavors: FLAVORS }).map((p) => `${at}: ${p}`));
        const faces = container.querySelectorAll('[data-card]').length;
        if (faces !== cardsIn(scp)) problems.push(`${at}: ${faces} faces for ${cardsIn(scp)} cards`);
        const count = countWords(container);
        if (count.total > most.total.words) most.total = { words: count.total, at };
        if (count.outside.length > most.outside.words) most.outside = { words: count.outside.length, at };
        rendered += 1;
        unmount();
      }
    }
    // The counts the unit's report quotes (proof 4).
    console.log(`scp corpus: ${rendered} states; largest board ${most.total.words} words (${most.total.at}); ` +
      `most outside faces ${most.outside.words} (${most.outside.at}); budgets ${WORD_BUDGETS.screen}/${WORD_BUDGETS.outsideFaces}`);
    expect(rendered).toBeGreaterThan(0);
    expect(problems).toEqual([]);
  }, 120_000);
});
