/**
 * DraftWiki: the page renders a game's wiki payload, links each glossary term
 * in a card's rules text to its entry with a hover tooltip, and says in one
 * line when a game has no wiki yet.
 */

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DraftWiki, glossarySlug, type WikiPayload } from './DraftWiki';
import { RulesSheet } from '../components/lab/RulesSheet';
import { App } from '../App';

const key = (name: string) => ({ module: 'src.cards.fixture', name });

const PAYLOAD: WikiPayload = {
  game: 'cats',
  title: 'Cats',
  rules_version: 'abc123def456',
  manual: [
    {
      id: 'turn',
      heading: 'A round',
      paragraphs: ['The leader plays a card; the other player answers. A Sneaky card hides its value.'],
      proof: 'tests/cards/cats/test_rules.py::test_round',
    },
  ],
  glossary: [
    { term: 'Divine Shield', icon: null, sentence: 'The first damage it would take is prevented.', proof: 'a::b' },
    { term: 'First strike', icon: null, sentence: 'It deals combat damage before creatures without it.', proof: 'a::c' },
    { term: 'Sneaky', icon: 'sneaky', sentence: 'Its value is hidden until the trick resolves.', proof: 'a::d' },
    { term: '+1/+1 counter', icon: null, sentence: 'Adds one to power and toughness.', proof: 'a::e' },
    { term: 'Pokémon Tool', icon: null, sentence: 'Attaches to a Pokémon.', proof: 'a::f' },
  ],
  cards: [
    {
      key: key('Ember Jab'),
      face: { name: 'Ember Jab', cost: '{R}', type_line: 'Instant', stats: [], icons: [] },
      rules_text: 'Target creature gains first strike.\nPut a +1/+1 counter on it.',
      flavor: 'Small, quick and rude.',
      stats: [{ label: 'Mana value', value: 1 }],
      text_sha: 'f'.repeat(64),
    },
    {
      key: key('Tabby'),
      face: { name: 'Tabby', cost: null, type_line: 'Cat', stats: [{ label: 'Value', value: 4 }], icons: ['sneaky'] },
      rules_text: 'Win the trick: draw a card.',
      flavor: '',
      stats: [{ label: 'Value', value: 4 }],
      text_sha: 'e'.repeat(64),
    },
  ],
  decks: [{ name: 'Fixture Deck', cards: [{ key: key('Ember Jab'), count: 2 }, { key: key('Tabby'), count: 3 }] }],
};

function respond(status: number, body: unknown) {
  return vi.fn(async () => ({ ok: status < 400, status, json: async () => body }));
}

function renderWiki(path = '/draft/cats/wiki') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <RulesSheet />
      <Routes>
        <Route path="/draft/:game/wiki" element={<DraftWiki />} />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.pushState({}, '', '/');
});

describe('glossarySlug', () => {
  it.each([
    ['Divine Shield', 'divine-shield'],
    ['First strike', 'first-strike'],
    ['Sneaky', 'sneaky'],
    ['+1/+1 counter', '1-1-counter'],
    ['Pokémon Tool', 'pok-mon-tool'],
  ])('%s → %s', (term, slug) => {
    expect(glossarySlug(term)).toBe(slug);
  });
});

describe('DraftWiki', () => {
  it('fetches the game’s payload and renders its manual, glossary, cards and decks', async () => {
    const fetchMock = respond(200, PAYLOAD);
    vi.stubGlobal('fetch', fetchMock);
    renderWiki();

    expect(await screen.findByRole('heading', { name: 'A round' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/api/wiki/cats');

    // Each glossary entry is anchored by the slug contract.
    for (const [term, slug] of [
      ['Divine Shield', 'divine-shield'],
      ['First strike', 'first-strike'],
      ['Sneaky', 'sneaky'],
      ['+1/+1 counter', '1-1-counter'],
      ['Pokémon Tool', 'pok-mon-tool'],
    ]) {
      const entry = document.getElementById(`glossary-${slug}`);
      expect(entry, term).not.toBeNull();
      expect(entry).toHaveTextContent(term);
    }

    // A card: face, full rules text, flavor and stats.
    const jab = screen.getByRole('article', { name: 'Ember Jab' });
    expect(jab).toHaveTextContent('{R}');
    expect(jab).toHaveTextContent('Instant');
    expect(jab).toHaveTextContent('Target creature gains first strike.');
    expect(jab).toHaveTextContent('Put a +1/+1 counter on it.');
    expect(within(jab).getByText('Small, quick and rude.')).toBeInTheDocument();
    expect(jab).toHaveTextContent('Mana value');

    // The deck lists its cards with counts, each linked to the card.
    const deck = screen.getByRole('heading', { name: 'Fixture Deck' }).parentElement as HTMLElement;
    const tabby = within(deck).getByRole('link', { name: 'Tabby' });
    expect(deck).toHaveTextContent('3 ×');
    expect(document.getElementById(tabby.getAttribute('href')!.slice(1))).toBe(
      screen.getByRole('article', { name: 'Tabby' }),
    );
  });

  it('links a keyword in a card’s text to its entry, with its sentence on hover only', async () => {
    vi.stubGlobal('fetch', respond(200, PAYLOAD));
    renderWiki();
    const jab = await screen.findByRole('article', { name: 'Ember Jab' });

    const link = within(jab).getByRole('link', { name: 'first strike' });
    expect(link).toHaveAttribute('href', '#glossary-first-strike');
    expect(within(jab).getByRole('link', { name: '+1/+1 counter' })).toHaveAttribute('href', '#glossary-1-1-counter');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    fireEvent.mouseEnter(link.parentElement!);
    expect(screen.getByRole('tooltip')).toHaveTextContent('It deals combat damage before creatures without it.');
    fireEvent.mouseLeave(link.parentElement!);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    // An icon on a face links to the glossary entry that names it.
    const tabby = screen.getByRole('article', { name: 'Tabby' });
    expect(within(tabby).getByRole('link', { name: 'Sneaky' })).toHaveAttribute('href', '#glossary-sneaky');
  });

  it('finds cards by what they say, and a link out of what was found leads to a part that was not', async () => {
    vi.stubGlobal('fetch', respond(200, PAYLOAD));
    renderWiki();
    await screen.findByRole('article', { name: 'Tabby' });
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'first STRIKE' } });
    expect(screen.queryByRole('article', { name: 'Tabby' })).not.toBeInTheDocument();
    expect(document.getElementById('glossary-1-1-counter')).toBeNull();

    fireEvent.click(within(screen.getByRole('article', { name: 'Ember Jab' })).getByRole('link', { name: '+1/+1 counter' }));
    expect(document.getElementById('glossary-1-1-counter')).not.toBeNull();
    expect(screen.getByRole('article', { name: 'Tabby' })).toBeInTheDocument();
  });

  it('opens with how to play and the hints, and a card named in one shows itself when pointed at', async () => {
    vi.stubGlobal('fetch', respond(200, { ...PAYLOAD, hints: {
      play: ['You play one cat a round. [Tabby] is a good first one.'],
      ways: [{ name: 'Fire first', lines: ['Play [Ember Jab] early.'], cards: ['Ember Jab'] }],
      mistakes: ['Playing Mr. Big first. Keep it for the couch.'],
      helps: { fixture: 'Hold [Tabby] back.' },
    }, decks: PAYLOAD.decks.map((d) => ({ ...d, id: 'fixture' })) }));
    renderWiki();
    const hints = await screen.findByRole('region', { name: 'Hints' });
    expect(screen.getByRole('region', { name: 'How to play' })).toHaveTextContent('Tabby is a good first one');
    expect(within(hints).getByText('Playing Mr. Big first.')).toBeInTheDocument();
    expect(within(hints).getByText('Keep it for the couch.')).toBeInTheDocument();
    fireEvent.mouseEnter(within(hints).getByRole('link', { name: 'Tabby' }).parentElement!);
    expect(within(hints).getByRole('tooltip')).toHaveTextContent('Win the trick: draw a card.');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'mr. big' } });
    expect(screen.getByRole('region', { name: 'Hints' })).toHaveTextContent('Playing Mr. Big first.');
    expect(screen.queryByRole('region', { name: 'How to play' })).toBeNull();
  });

  it('says in one line that a game has no wiki yet', async () => {
    vi.stubGlobal('fetch', respond(404, { detail: 'No wiki for cats yet.' }));
    renderWiki('/draft/cats/wiki');
    expect(await screen.findByText('No wiki for Cats yet; the Rules sheet still holds its rules.')).toBeInTheDocument();
  });

  it('opens the page’s own game on `?`, not Magic’s', async () => {
    vi.stubGlobal('fetch', respond(404, {}));
    renderWiki('/draft/cats/wiki');
    await screen.findByText(/No wiki for Cats yet/);
    act(() => {
      fireEvent.keyDown(document, { key: '?' });
    });
    expect(screen.getByRole('dialog', { name: 'Cats rules sheet' })).toBeInTheDocument();
  });

  it('is routed at /draft/:game/wiki in the app', async () => {
    const fetchMock = respond(200, PAYLOAD);
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/draft/cats/wiki');
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'A round' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/api/wiki/cats');
  });
});
