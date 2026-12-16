/**
 * The Pokémon board on every state of the Pokémon corpus (`tests/fixtures/corpus/pokemon/`, written by
 * `python3 -m tests.play.walk pokemon --seed <n> --write`): what the person was sent in each seeded walk, drawn as
 * the person sees it (`PKMScreen`: the header strip, the Concede button, the board and the end box).
 *
 * - The word gate (PLAN §3.2): on every state, faces of 8 words at most, a screen of 100, 40 outside the faces, log
 *   lines of 8. Pokémon cards carry no flavor, so none is looked for.
 * - Right-click: a hand face opens the Inspector with the card's rules text; Escape closes it.
 * - The frames: a disabled attack's reason on hover, a promotion's banner and faces, a Nest Ball's deck options as
 *   faces, the bot's turn lines with the bot as their seat, and the end box naming the cause with the board inert.
 */
import { afterAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PKMScreen } from '../../pages/PKMGameView';
import { pkmEndLine } from '../../components/game/PKMEndOverlay';
import { pkmModeState } from '../../hooks/usePokemonGame';
import { rulesText } from '../../components/game/PKMCard';
import { checkAtRest, countWords } from '../wordsAtRest';
import type { GameState } from '../../types';

// ---------------------------------------------------------------------------
// Reading the corpus. The client's tsconfig loads no Node types, so Node's modules are reached through
// `process.getBuiltinModule`, behind the little of their types this file uses.
// ---------------------------------------------------------------------------

interface NodeFs {
  readdirSync(path: string): string[];
  readFileSync(path: string): Uint8Array;
}
interface NodeZlib {
  gunzipSync(data: Uint8Array): Uint8Array;
}
const node = (globalThis as unknown as { process: { getBuiltinModule(id: string): unknown } }).process;
const fs = node.getBuiltinModule('node:fs') as NodeFs;
const zlib = node.getBuiltinModule('node:zlib') as NodeZlib;

interface CorpusEntry {
  step: number;
  source: string;
  offer: string | null;
  state: GameState;
}
interface Corpus {
  game: string;
  seed: number;
  person: string;
  states: CorpusEntry[];
  end: { winner: string | null };
}

// A path string from this file's own: under happy-dom the global URL is not Node's (fs refuses it), and Vite
// rewrites `new URL(<path>, import.meta.url)` into an asset URL.
const HERE = decodeURIComponent(import.meta.url.replace(/^file:\/\//, '')).replace(/[^/]*$/, '');
const FOLDER = `${HERE}../../../../tests/fixtures/corpus/pokemon/`;
const CORPORA: Corpus[] = fs
  .readdirSync(FOLDER)
  .filter((name) => name.endsWith('.json.gz'))
  .sort()
  .map((name) => JSON.parse(new TextDecoder().decode(zlib.gunzipSync(fs.readFileSync(FOLDER + name)))) as Corpus);

const ALL = CORPORA.flatMap((c) => c.states.map((entry, index) => ({ corpus: c, index, state: entry.state })));
type Drawn = (typeof ALL)[number];

function draw(s: Drawn, onLeave = vi.fn()) {
  return render(
    <MemoryRouter>
      <PKMScreen
        gameState={s.state}
        playerId={s.corpus.person}
        matchId="#1"
        send={vi.fn(async () => ({ ok: true }))}
        submitChoice={vi.fn(async () => ({ ok: true }))}
        onConcede={vi.fn()}
        rematchPending={false}
        rematchError={null}
        onRematch={vi.fn()}
        onLeave={onLeave}
      />
    </MemoryRouter>,
  );
}

function find(test: (s: Drawn) => boolean, what: string): Drawn {
  const hit = ALL.find(test);
  if (!hit) throw new Error(`no corpus state holds ${what}`);
  return hit;
}

const label = (s: Drawn) => `seed ${s.corpus.seed} state ${s.index}`;
const mine = (s: Drawn) => s.state.pending_choice?.player === s.corpus.person ? s.state.pending_choice : null;

// ---------------------------------------------------------------------------

describe('the Pokémon corpus', () => {
  it('holds states to draw', () => {
    expect(CORPORA.map((c) => c.seed)).toEqual([3, 6]);
    expect(ALL.length).toBeGreaterThan(40);
  });
});

describe('the word gate, on every state', () => {
  const most = { face: { n: 0, at: '' }, outside: { n: 0, at: '' }, total: { n: 0, at: '' }, logLine: { n: 0, at: '' } };

  afterAll(() => {
    console.log(
      `Pokémon corpus, largest at-rest counts over ${ALL.length} states: face ${most.face.n} (${most.face.at}), ` +
        `outside faces ${most.outside.n} (${most.outside.at}), screen ${most.total.n} (${most.total.at}), ` +
        `log line ${most.logLine.n} (${most.logLine.at})`,
    );
  });

  it.each(ALL.map((s) => [label(s), s] as const))('%s', (_, s) => {
    draw(s);
    expect(checkAtRest(document.body, { flavors: [] })).toEqual([]);
    const count = countWords(document.body);
    const at = label(s);
    for (const face of count.faces) if (face.words.length > most.face.n) most.face = { n: face.words.length, at: `${at}, ${face.words.join(' ')}` };
    if (count.outside.length > most.outside.n) most.outside = { n: count.outside.length, at: `${at}, ${count.outside.join(' ')}` };
    if (count.total > most.total.n) most.total = { n: count.total, at };
    for (const line of count.logLines) if (line.words.length > most.logLine.n) most.logLine = { n: line.words.length, at: `${at}, ${line.text}` };
  });
});

describe('right-click', () => {
  it("opens the Inspector with a hand card's rules text, and Escape closes it", () => {
    const s = find((d) => !d.state.is_game_over && (d.state.hand ?? []).some((c) => rulesText(c)), 'a hand with rules text');
    draw(s);
    const card = (s.state.hand ?? []).find((c) => rulesText(c))!;
    const face = document.querySelector(`[data-hand] [data-card="${card.id}"]`)!;
    fireEvent.contextMenu(face);
    const panel = document.querySelector('[data-inspector]')!;
    expect(panel).toHaveTextContent(rulesText(card).split('\n')[0]);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.querySelector('[data-inspector]')).toBeNull();
  });
});

describe('the frames', () => {
  it("a disabled attack shows the engine's reason on hover", () => {
    const s = find((d) => pkmModeState(d.state).actions.some((a) => a.type === 'PKM_ATTACK' && a.disabled_reason), 'a disabled attack');
    const attack = pkmModeState(s.state).actions.find((a) => a.type === 'PKM_ATTACK' && a.disabled_reason)!;
    const { container } = draw(s);
    const button = container.querySelector<HTMLButtonElement>(`[data-attack="${attack.payload.attack_index}"]`)!;
    expect(button).toBeDisabled();
    fireEvent.mouseEnter(button.parentElement!);
    expect(within(button.parentElement!).getByRole('tooltip')).toHaveTextContent(attack.disabled_reason!);
  });

  it("a promotion: the banner asks for the new Active and the Bench is drawn as faces", () => {
    const s = find((d) => mine(d)?.source_id === 'promote', "the person's promotion");
    draw(s);
    expect(screen.getAllByRole('status')[0]).toHaveTextContent('Choose your new Active');
    for (const option of mine(s)!.options) {
      const id = typeof option === 'string' ? option : option.id;
      expect(document.querySelector(`[data-option="${id}"] [data-card="${id}"]`)).not.toBeNull();
    }
  });

  it("a Nest Ball's options from the deck are faces, not text rows", () => {
    const s = find((d) => mine(d)?.source_id === 'Nest Ball' && Object.keys(pkmModeState(d.state).choice_cards).length > 0, 'a Nest Ball choice');
    draw(s);
    const cards = pkmModeState(s.state).choice_cards;
    for (const [id, card] of Object.entries(cards)) {
      expect(document.querySelector(`[data-option="${id}"] [data-card="${card.id}"]`)).toHaveTextContent(card.name);
    }
  });

  it("the bot's turn: its lines carry the bot's seat and play back on the board's log", () => {
    const s = find(
      (d) => (d.state.game_log ?? []).some((l) => l.player && l.player !== d.corpus.person && l.event_type === 'attack'),
      "a bot's attack in the log",
    );
    const bot = Object.keys(s.state.players).find((id) => id !== s.corpus.person)!;
    expect((s.state.game_log ?? []).filter((l) => l.event_type === 'attack' && l.player === bot).length).toBeGreaterThan(0);
    draw(s);
    expect(document.querySelectorAll('[data-log-line][data-seat="other"]').length).toBeGreaterThan(0);
  });

  it.each(CORPORA.map((c) => [c.seed, c] as const))('end, seed %s: the box names the cause, and the board behind it is inert', (_, corpus) => {
    const s: Drawn = { corpus, index: corpus.states.length - 1, state: corpus.states[corpus.states.length - 1].state };
    expect(s.state.is_game_over).toBe(true);
    const { container } = draw(s);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading')).toHaveTextContent(s.state.winner === corpus.person ? 'You win' : 'You lose');
    const cause = pkmEndLine(s.state, corpus.person);
    if (cause) expect(dialog).toHaveTextContent(cause);
    const board = container.querySelector('[data-pkm-board]')!;
    expect(board.hasAttribute('inert')).toBe(true);
    expect(board.getAttribute('aria-hidden')).toBe('true');
    cleanup();
  });
});
