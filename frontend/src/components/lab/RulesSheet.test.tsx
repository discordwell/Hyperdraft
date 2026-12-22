/**
 * RulesSheet unit tests — verify the panel mounts closed, opens on `?`,
 * closes on Esc, and renders engine-correct content when an engine
 * override is supplied; each game's `?` shows its sheet while the sheet
 * exists, and the game's wiki, without leaving the page, once it is gone.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { RulesSheet, type RulesSheets } from './RulesSheet';
import { GAME_MODES } from '../brand/modes';

function renderAt(path: string, engineId?: string, sheets?: RulesSheets) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <RulesSheet engineId={engineId} sheets={sheets} />
    </MemoryRouter>,
  );
}

describe('RulesSheet', () => {
  it('mounts closed by default', () => {
    renderAt('/');
    expect(screen.queryByTestId('lab-rules-sheet')).not.toBeInTheDocument();
  });

  it('opens when the user hits `?` and closes on Esc', () => {
    renderAt('/');
    // Open via the global ? keybind.
    fireEvent.keyDown(document, { key: '?' });
    const panel = screen.getByTestId('lab-rules-sheet');
    expect(panel).toBeInTheDocument();
    // The MTG fallback title should appear on `/` (no route-derived engine,
    // no localStorage hint in the happy-dom test env).
    expect(
      screen.getByRole('dialog', { name: /rules sheet/i }),
    ).toBeInTheDocument();

    // Esc closes.
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByTestId('lab-rules-sheet')).not.toBeInTheDocument();
  });

  it('renders MTG content with at least one markdown section heading', () => {
    renderAt('/', 'mtg');
    fireEvent.keyDown(document, { key: '?' });

    // The MTG sheet uses `## Zones`, `## Turn structure`, `## Win condition`,
    // `## One quirk to know` — assert that the first one renders as a
    // section label (h2 with our mono-uppercase styling).
    const heading = screen.getByText(/^Zones$/i, { selector: 'h2' });
    expect(heading).toBeInTheDocument();

    // Engine title appears in the panel header.
    expect(screen.getByText(/Magic: The Gathering/i)).toBeInTheDocument();
  });

  it('honors an explicit engineId override (Yu-Gi-Oh!)', () => {
    renderAt('/', 'yugioh');
    fireEvent.keyDown(document, { key: '?' });

    expect(screen.getByText(/Yu-Gi-Oh!/i)).toBeInTheDocument();
    // YGO sheet mentions Life Points; smoke-check the body actually
    // swapped (not just the title).
    expect(screen.getByText(/8000/)).toBeInTheDocument();
  });

  it('ignores `?` keystrokes while the user is typing in an input', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <input data-testid="search" defaultValue="" />
        <RulesSheet />
      </MemoryRouter>,
    );
    const input = screen.getByTestId('search') as HTMLInputElement;
    input.focus();
    fireEvent.keyDown(input, { key: '?' });
    expect(screen.queryByTestId('lab-rules-sheet')).not.toBeInTheDocument();
  });
});

// The sheet files as the component reads them, to compare each game's panel with its own file.
const SHEET_FILES = import.meta.glob<string>('../../data/rulesSheets/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const SHEETS = Object.fromEntries(
  Object.entries(SHEET_FILES).map(([path, md]) => [path.replace(/^.*\/([^/]+)\.md$/, '$1'), md]),
) as Record<string, string>;

function firstHeading(md: string): string {
  return (md.match(/^#{2,3} (.+)$/m)?.[1] ?? md.trim().split('\n')[0]).trim();
}

function Where() {
  return <span data-testid="where">{useLocation().pathname}</span>;
}

const CATS_WIKI = {
  game: 'cats',
  title: 'Cats',
  rules_version: 'abc123def456',
  manual: [{ id: 'round', heading: 'A round', paragraphs: ['The leader plays first.'], proof: 'a::b' }],
  glossary: [],
  cards: [],
  decks: [],
};

describe('RulesSheet by game', () => {
  afterEach(() => vi.unstubAllGlobals());

  // A game's wiki unit deletes its sheet; from then on its `?` shows the wiki (the Cats case below).
  const WITH_SHEETS = GAME_MODES.map((m) => m.id).filter((id) => id in SHEETS);

  it('has a sheet or a wiki for every game', () => {
    const wikis = Object.keys(import.meta.glob('../../../../src/wiki/*.py'));
    const without = GAME_MODES.map((m) => m.id).filter((id) => !(id in SHEETS));
    expect(without.filter((id) => !wikis.some((path) => path.endsWith(`/${id}.py`)))).toEqual([]);
  });

  it.each(WITH_SHEETS)('shows the %s sheet on `?` while its file exists', (id) => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    renderAt('/', id);
    fireEvent.keyDown(document, { key: '?' });
    const panel = screen.getByTestId('lab-rules-sheet');
    expect(panel).toHaveTextContent('rules sheet');
    expect(panel).toHaveTextContent(firstHeading(SHEETS[id]));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  // One sheet per game whose first heading names it, so the test does not depend on which sheet files exist.
  const NAMED_SHEETS: RulesSheets = Object.fromEntries(GAME_MODES.map((m) => [m.id, `## The ${m.id} sheet\n\nText.`]));

  it('shows the game the deckbuilder route names on `?`', () => {
    renderAt('/deckbuilder/pokemon', undefined, NAMED_SHEETS);
    fireEvent.keyDown(document, { key: '?' });
    expect(screen.getByRole('dialog', { name: 'Pokémon rules sheet' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('The pokemon sheet');
  });

  it.each(['/deckbuilder', '/deckbuilder/not-a-game'])('shows Magic on `?` at %s, as the deckbuilder does', (path) => {
    renderAt(path, undefined, NAMED_SHEETS);
    fireEvent.keyDown(document, { key: '?' });
    expect(screen.getByRole('dialog', { name: 'Magic rules sheet' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('The mtg sheet');
  });

  it('shows the Cats wiki in the same slide-over, its sheet gone, without leaving the page', async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, status: 200, json: async () => CATS_WIKI }));
    vi.stubGlobal('fetch', fetchMock);
    render(
      <MemoryRouter initialEntries={['/deckbuilder/cats']}>
        <RulesSheet />
        <Where />
      </MemoryRouter>,
    );
    fireEvent.keyDown(document, { key: '?' });

    expect(await screen.findByRole('heading', { name: 'A round' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/api/wiki/cats');
    const panel = screen.getByRole('dialog', { name: 'Cats rules sheet' });
    expect(panel).toHaveTextContent('· wiki');
    const full = screen.getByRole('link', { name: /Full wiki/ });
    expect(full).toHaveAttribute('href', '/draft/cats/wiki');
    expect(full).toHaveAttribute('target', '_blank');
    expect(screen.getByTestId('where')).toHaveTextContent('/deckbuilder/cats');
  });
});
