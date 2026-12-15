/**
 * The Cats board on every state of the Cats corpus (`tests/fixtures/corpus/cats/`, written by
 * `python3 -m tests.play.walk cats --seed <n> --write`): what the person was sent in each seeded walk,
 * drawn as the person sees it (`CatsScreen`: the header strip, the Rules button and the board).
 *
 * - The word gate (PLAN §3.2): on every state, faces of 8 words at most, a screen of 100, 40 outside
 *   the faces, log lines of 8, and no card's flavor anywhere in the DOM.
 * - Flavor only after a right-click: the Inspector shows it, and Escape takes it out of the DOM.
 * - The frames: the person's claim, a trick the bot won, a Sneaky trick, a forced Snack claim, the end.
 */
import { afterAll, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CatsScreen } from '../../pages/CatsGameView';
import { catsView, type CatsLastTrick, type CatsView } from '../../hooks/useCatsGame';
import { countWords, checkAtRest } from '../wordsAtRest';
import type { GameState } from '../../types';

// ---------------------------------------------------------------------------
// Reading the corpus. The client's tsconfig loads no Node types, so Node's modules are reached
// through `process.getBuiltinModule`, behind the little of their types this file uses.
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
}

// A path string from this file's own: under happy-dom the global URL is not Node's (fs refuses it),
// and Vite rewrites `new URL(<path>, import.meta.url)` into an asset URL.
const HERE = decodeURIComponent(import.meta.url.replace(/^file:\/\//, '')).replace(/[^/]*$/, '');
const FOLDER = `${HERE}../../../../tests/fixtures/corpus/cats/`;
const CORPORA: Corpus[] = fs
  .readdirSync(FOLDER)
  .filter((name) => name.endsWith('.json.gz'))
  .sort()
  .map((name) => JSON.parse(new TextDecoder().decode(zlib.gunzipSync(fs.readFileSync(FOLDER + name)))) as Corpus);

const ALL = CORPORA.flatMap((c) => c.states.map((entry, index) => ({ corpus: c, index, entry, view: catsView(entry.state, c.person)! })));

/** Every `flavor` string anywhere in a state. */
function flavorsOf(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => flavorsOf(v, out));
  else if (value && typeof value === 'object') {
    for (const [key, v] of Object.entries(value)) {
      if (key === 'flavor' && typeof v === 'string' && v) out.push(v);
      else flavorsOf(v, out);
    }
  }
  return out;
}

function draw(view: CatsView, onBack = vi.fn()) {
  return render(
    <MemoryRouter>
      <CatsScreen view={view} matchId="#1" submit={vi.fn(async () => ({ ok: true }))} onRematch={vi.fn(async () => undefined)} onBack={onBack} />
    </MemoryRouter>,
  );
}

function find(test: (view: CatsView) => boolean, what: string) {
  const hit = ALL.find((s) => test(s.view));
  if (!hit) throw new Error(`no corpus state holds ${what}`);
  return hit;
}

const label = (s: (typeof ALL)[number]) => `seed ${s.corpus.seed} state ${s.index}`;
const signedPoints = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);
const PILE = { territory: 'Territory', nap: 'Nap', snack: 'Snack', attention: 'Attention' } as const;

// ---------------------------------------------------------------------------

describe('the Cats corpus', () => {
  it('holds states to draw', () => {
    expect(CORPORA.map((c) => c.seed)).toEqual([0, 1]);
    expect(ALL.length).toBeGreaterThan(20);
    expect(ALL.every((s) => s.view !== null)).toBe(true);
  });
});

describe('the word gate, on every state', () => {
  const most = { face: { n: 0, at: '' }, outside: { n: 0, at: '' }, total: { n: 0, at: '' }, logLine: { n: 0, at: '' } };

  afterAll(() => {
    console.log(
      `Cats corpus, largest at-rest counts over ${ALL.length} states: face ${most.face.n} (${most.face.at}), ` +
        `outside faces ${most.outside.n} (${most.outside.at}), screen ${most.total.n} (${most.total.at}), ` +
        `log line ${most.logLine.n} (${most.logLine.at})`,
    );
  });

  it.each(ALL.map((s) => [label(s), s] as const))('%s', (_, s) => {
    draw(s.view);
    expect(checkAtRest(document.body, { flavors: flavorsOf(s.entry.state) })).toEqual([]);
    const count = countWords(document.body);
    const at = label(s);
    for (const face of count.faces) if (face.words.length > most.face.n) most.face = { n: face.words.length, at: `${at}, ${face.words.join(' ')}` };
    if (count.outside.length > most.outside.n) most.outside = { n: count.outside.length, at };
    if (count.total > most.total.n) most.total = { n: count.total, at };
    for (const line of count.logLines) if (line.words.length > most.logLine.n) most.logLine = { n: line.words.length, at: `${at}, ${line.text}` };
  });
});

describe('flavor shows only after a right-click', () => {
  it('opens the Inspector with the card flavor, and Escape takes it out of the DOM', () => {
    const s = find((v) => v.cats.player.hand.some((c) => c.flavor), 'a hand with flavor');
    draw(s.view);
    const card = s.view.cats.player.hand.find((c) => c.flavor)!;
    expect(document.body.textContent).not.toContain(card.flavor);
    fireEvent.contextMenu(document.querySelector(`[data-card="${card.id}"]`)!);
    expect(document.querySelector('[data-inspector]')).toHaveTextContent(card.flavor!);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.querySelector('[data-inspector]')).toBeNull();
    expect(document.body.textContent).not.toContain(card.flavor);
  });
});

describe('the frames', () => {
  it("claim: the banner's prompt, each offered pile's +N its preview's points, a disabled pile's reason", () => {
    const s = find((v) => {
      const piles = v.mode.claim?.piles;
      if (!piles) return false;
      const offered = Object.values(piles).filter((p) => p.reason === null).length;
      return offered >= 2 && offered < 4;
    }, "a person's claim");
    const { container } = draw(s.view);
    expect(screen.getByRole('status')).toHaveTextContent('You won the trick · pick a pile');
    const piles = s.view.mode.claim!.piles!;
    for (const [pile, entry] of Object.entries(piles)) {
      const box = container.querySelector<HTMLElement>(`[data-pile="${pile}"][data-seat="me"]`)!;
      if (entry.reason === null) {
        const button = box.querySelector('[data-primary-action][data-claim]')!;
        expect(button.textContent).toBe(signedPoints(entry.points!));
      } else {
        const disabled = within(box).getByRole('button');
        expect(disabled).toBeDisabled();
        fireEvent.mouseEnter(disabled.parentElement!);
        expect(within(box).getByRole('tooltip')).toHaveTextContent(entry.reason);
        fireEvent.mouseLeave(disabled.parentElement!);
      }
    }
  });

  it('AI-won: the held trick names the bot card as Them, the rule, the values, the pile and the points', () => {
    const s = find((v) => !v.cats.game_over && v.mode.last_trick?.winner === 'opponent' && !!v.mode.last_trick.pile && !v.mode.last_trick.forfeit, 'a trick the bot won');
    const last = s.view.mode.last_trick!;
    const { container } = draw(s.view);
    const theirs = [last.pounce, last.counter].find((p) => p?.seat === 'opponent')!;
    const them = container.querySelector<HTMLElement>('[data-held="opponent"]')!;
    expect(them.closest('[class]')!.parentElement!.querySelector('[data-slot-label="opponent"]')).toHaveTextContent('Them');
    expect(within(them).getByText(theirs.card.name)).toBeInTheDocument();
    expect(them.querySelector('[data-glow]')).not.toBeNull();
    expect(container.querySelector('[data-trick-rule]')!.textContent).toContain(last.set_by!);
    expect(container.querySelector('[data-trick-outcome]')).toHaveTextContent('They won');
    expectCompared(container, last);
    expect(container.querySelector('[data-trick-claim]')!.textContent).toContain(`${PILE[last.pile!]} ${signedPoints(last.points!)}`);
  });

  it('Sneaky: the hidden values', () => {
    const s = find((v) => v.mode.last_trick?.rule === 'Sneaky', 'a Sneaky trick');
    const last = s.view.mode.last_trick!;
    const { container } = draw(s.view);
    expect(container.querySelector('[data-trick-rule]')).toHaveTextContent('Sneaky: hidden values');
    expectCompared(container, last);
    // The compared numbers are the hidden values where a card has one: a Sneaky card's differs from its Value.
    const hidden = [last.pounce, last.counter].filter((p) => p && p.card.sneaky != null);
    expect(hidden.length).toBeGreaterThan(0);
  });

  it('forced Snack: the forced reason and points', () => {
    const s = find((v) => v.mode.last_trick?.winner === 'me' && v.mode.last_trick.forced === "the winner's own Snack forces the claim into Snack", 'a forced Snack claim');
    const last = s.view.mode.last_trick!;
    const { container } = draw(s.view);
    expect(container.querySelector('[data-trick-claim]')).toHaveTextContent(`Your Snack forced the claim: Snack ${signedPoints(last.points!)}`);
  });

  it.each(CORPORA.map((c) => [c.seed, c] as const))('end, seed %s: the winner and the cause, Rematch and Back to Draft; Escape is Back', async (_, corpus) => {
    const last = corpus.states[corpus.states.length - 1];
    const view = catsView(last.state, corpus.person)!;
    expect(view.cats.game_over).toBe(true);
    const onBack = vi.fn();
    const { container } = draw(view, onBack);
    const dialog = screen.getByRole('dialog');
    const won = last.state.winner === corpus.person;
    expect(within(dialog).getByRole('heading')).toHaveTextContent(won ? 'You win' : 'You lose');
    const { me, opponent } = view.cats.final_scores!;
    const [high, low] = won ? [me.total, opponent.total] : [opponent.total, me.total];
    expect(dialog).toHaveTextContent(`${won ? 'You' : view.names.opponent} won${high === low ? ' on Attention' : ''}, ${high} to ${low}`);
    expect(within(dialog).getByRole('button', { name: 'Rematch' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Back to Draft' })).toBeInTheDocument();
    expect(container.querySelector('[data-cats-board]')!.getAttribute('aria-hidden')).toBe('true');
    await act(async () => {
      fireEvent.keyDown(window, { key: 'Escape' });
    });
    expect(onBack).toHaveBeenCalledOnce();
    cleanup();
  });
});

/** Each held card's compared number is its value in `last.values` (the Pounce's first). */
function expectCompared(container: HTMLElement, last: CatsLastTrick) {
  const plays = [last.pounce, last.counter];
  plays.forEach((play, i) => {
    if (!play || !last.values) return;
    expect(container.querySelector(`[data-compared="${play.seat}"]`)).toHaveTextContent(String(last.values[i]));
  });
}
