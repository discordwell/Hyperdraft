/** A game's wiki as a player meets it: a page of its own, and laid over a match that waits under it. Every test names what went wrong, and when (December 2026). */
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { Route, useLocation, useNavigate, type NavigateFunction } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Pile } from '../table/kit';
import { board, button, can, cleared, DEAR, END, laid, later, made, open, page, plays, press, server, sit, Small, step } from '../test/table';
import { placeOfAnchor } from './anchors';
import { wornOn } from './Over';
import WikiPage from './Page';
import { named } from './Over';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
const card = (id: string, name: string, text: string) => ({ id, name, kind: 'Spell', tiers: [{ cost: '1', worth: 1, text: [{ text }] }] });
const ENTRIES = {
  v: 1, game: { id: 'small', title: 'Small' }, how: { turn: [{ head: 'How you win', text: 'Bring them to 0.' }] },
  cards: [card('bolt', 'Bolt', '2 damage to a creature.'), card('imp', 'Imp', 'It bites.'), card('rock', 'Rock', 'It lies there.')],
  words: [{ id: 'bite', name: 'Bite', short: 'Damage without a card.' }], pages: [{ id: 'start', name: 'The start', text: ['You draw 4 cards.'] }],
  asks: [
    { id: 'start', on: 'u:start', q: 'How does a match begin?', a: 'You draw 4 cards.', also: ['mulligan'] },
    { id: 'pay', on: 'u:start', q: 'Why can’t I play this card?', a: 'A card costs what its corner says.' },
  ],
};
let at: string, go: NavigateFunction;
const visit = (hash = '') => open(`/draft/small/wiki${hash}`, <Route path="/draft/:game/wiki" element={<WikiPage />} />);
const wiki = () => document.querySelector('.wk-root');
const ask = (value: string) => fireEvent.change(document.querySelector('.wk-q')!, { target: { value } });
const hits = () => document.querySelector('.wk-hits')?.textContent;

beforeEach(() => {
  laid();
  Object.assign(server, { wiki: ENTRIES, match: page([step(0, board({ you: { hand: ['bolt', 'rock'], graveyard: ['owl', 'imp2'] }, cards: { ...board().cards, imp2: { name: 'Imp' }, owl: { name: 'Face down', hidden: true } } }))], [DEAR, END]) });
  plays({
    wiki: true, Board: () => <><Small /><Pile of="you.graveyard" label="Your graveyard" /></>,
    about: (c: { name: string; hidden?: boolean }) => ({ name: c.name, wiki: c.hidden ? undefined : `card-src-cards-${c.name.toLowerCase()}` }),
  });
});
afterEach(cleared);

describe('the page of its own', () => {
  it('begins at how the game is played, and finds a card by a word of its text and a question by what one would call it', async () => {
    visit();
    expect(await screen.findByText('How you win')).toBeInTheDocument();
    ask('damage to a creature');
    await waitFor(() => expect(hits()).toMatch(/^\W*(Cards)?\W*Bolt/));
    ask('mulligan');
    await waitFor(() => expect(hits()).toContain('How does a match begin?'));
    // 24: the cats in the small picture of the door took the press, and "Back" did nothing in its middle.
    expect(document.querySelector('.t-wiki-door')).toHaveAttribute('inert');
  });

  // Links to the wikis before were sent out: each still leads to what it named.
  it('opens what an address of the wiki before named', async () => {
    visit('#card-src-cards-bolt');
    await waitFor(() => expect(document.querySelector('.wk-leaf h1')?.textContent).toBe('Bolt'));
    const named = (...all: [string, string][]) => all.map(([id, name]) => ({ id, name }));
    const old = { cards: named(['dragon', 'Dragon'], ['red-dragon', 'Red Dragon'], ['ugins', "Ugin's Labyrinth"]), words: named(['deathtouch', 'Deathtouch']), decks: named(['red', 'Mono-Red Aggro']), pages: named(['fight', 'The fight']), groups: [] } as unknown as Parameters<typeof placeOfAnchor>[0];
    for (const [anchor, place] of [['card-src-cards-cube-red-dragon', 'c:red-dragon'], ['card-src-cards-ugin-s-labyrinth', 'c:ugins'], ['glossary-deathtouch', 't:deathtouch'], ['deck-mono-red-aggro', 'd:red'], ['manual-fight', 'u:fight'], ['wiki-hints', '/hints'], ['elsewhere', null]]) {
      expect([anchor, placeOfAnchor(old, `#${anchor}`)]).toEqual([anchor, place]);
    }
  });
});

// 24: on every phone the way back was an empty frame: a new copy of the kit had laid the rail over the door.
it('the small door that leads back stands over the rail', () => {
  const over = (path: string, of: RegExp) => Number(of.exec(process.getBuiltinModule('fs').readFileSync(`src/wiki/${path}`, 'utf8'))?.[1] ?? NaN);
  expect(over('wiki.css', /^\.t-wiki-door\S* \{[^}]*z-index: (\d+)/m)).toBeGreaterThan(over('kit/shell/src/wiki/frame/css.ts', /^\[data-form="tall"\] \.wk-rail \{.*?z-index: (\d+)/m));
});

describe('over a match', () => {
  const lay = async () => {
    await sit('rock');
    fireEvent.click(button('Wiki'));
    await waitFor(() => expect(wiki()).not.toBeNull());
  };

  it('lies over it, takes the keys, and the match goes on where it stood', async () => {
    await lay();
    const under = document.querySelector('.t-table[data-page=match]');
    expect(under).toHaveAttribute('inert');
    for (const key of ['Enter', ' ', 'e', 'Escape']) fireEvent.keyDown(document.body, { key });
    await waitFor(() => expect(wiki()).toBeNull());
    expect([under!.hasAttribute('inert'), server.sent]).toEqual([false, []]);
    await later();
    press(button('End turn'));
    await waitFor(() => expect(made()).toEqual(['end']));
  });

  // The browser goes back a moment after it is told to: two quick presses went back twice, and off the match.
  it('is left by the way back, and by two quick presses of Escape no further than the match', async () => {
    plays({ wiki: true, Board: () => { at = useLocation().pathname; go = useNavigate(); return <Small />; } });
    open(['/draft/small', '/play/m1']);
    await waitFor(() => expect(can('rock')).toBeDefined());
    const leaves = [() => act(() => go(-1)), () => [1, 2].forEach(() => fireEvent.keyDown(document.body, { key: 'Escape' }))];
    for (const leave of leaves) {
      fireEvent.click(button('Wiki'));
      await waitFor(() => expect(wiki()).not.toBeNull());
      leave();
      await waitFor(() => expect(wiki()).toBeNull());
      await later();
      expect(at).toBe('/play/m1');
      expect(screen.queryByText('elsewhere')).toBeNull();
    }
  });

  it('shows what lies on the table and in the hand, each a way to its own page, and nothing of a card that lies face down', async () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 100, 60, 80)); // nothing is laid out here, and what has no size is not lit
    await lay();
    await waitFor(() => expect([...document.querySelectorAll('[data-wk-lit-to]')].map((e) => e.getAttribute('data-wk-lit-to')).sort()).toEqual(['c:bolt', 'c:imp', 'c:imp', 'c:rock'])); // theirs, and the one on top of your graveyard
    fireEvent.click(screen.getByText('As a list'));
    await waitFor(() => expect(document.querySelector('.wk-nowpage')).not.toBeNull());
    const parts = [...document.querySelectorAll('.wk-nowpage section')].map((part) => [part.querySelector('h2 span')?.textContent, [...part.querySelectorAll('[data-wk-to]')].map((e) => e.getAttribute('data-wk-to'))]);
    expect(parts).toEqual([['Your hand', ['c:bolt', 'c:rock']], ['Theirs', ['c:imp']], ['Your graveyard', ['c:imp']]]);
  });

  it.each(['why can’t I play Rock', 'why can’t I play this card'])('says why it cannot be done now over the rule: %s', async (line) => {
    await lay();
    ask(line);
    await waitFor(() => expect(document.querySelector('.wk-reasons')?.textContent).toContain('Needs 3 mana'));
    expect(hits()).toContain('A card costs what its corner says.');
  });

  // 24: "Vulture 98", and "Flagship Fenris 122" of a hull and its Sonar.
  it.each([['<b class="t-now">9</b><b class="t-now">8</b><p>Vulture</p>', 'Vulture 9 / 8'], ['<p>Soldier</p><b class="t-now">2</b><i>/</i><b class="t-now">2</b><b class="t-now">1</b>', 'Soldier 2 / 2'], ['<b>12</b><b>2</b>', '']])('names a thing with the numbers that say themselves what they are: %s', (html, worn) => {
    const thing = document.createElement('div');
    thing.innerHTML = html;
    expect(wornOn(thing)).toBe(worn);
  });
});

// 29 December 2026, on a phone held sideways: thirteen names lay on one another (SCP), one covered the neighbour's picture (Kindling), and of eighteen cats one had none (Cats).
it('on a phone what is of one size has its names together or not at all, the large first, and nothing that lies there is lost', () => {
  const at = (x: number, y: number, w: number, h: number) => Object.assign(document.createElement('div'), { getBoundingClientRect: () => new DOMRect(x, y, w, h) });
  const page = Object.defineProperty(at(0, 0, 844, 390), 'offsetWidth', { value: 844 }) as HTMLElement;
  document.body.append(page);
  const thing = (title: string, ...lies: [number, number, number, number]) => {
    const el = at(...lies);
    page.append(el);
    return { to: `c:${title}`, kind: 'thing' as const, parts: [[el]], title, says: '', wears: '' };
  };
  const large = [thing('Sizzle', 250, 40, 90, 90), thing('Cackle', 520, 40, 90, 90)], crowd = Array.from({ length: 13 }, (_, i) => thing(`The Quiet Motorcade ${i}`, 100 + (i % 5) * 44, 190 + Math.floor(i / 5) * 34, 40, 30));
  const names = (all: typeof crowd, form: 'phone' | 'desk' = 'phone') => named(all, page, { w: 844, h: 390, form }, 0.84).flatMap((t) => (t.kind === 'thing' ? [t.title] : []));
  expect(named([...large, ...crowd], page, { w: 844, h: 390, form: 'phone' }, 0.84).map((t) => t.to)).toEqual([...large, ...crowd].map((t) => t.to));
  expect(names([...large, ...crowd])).toEqual(['Sizzle', 'Cackle']);
  expect(names([...large, thing('Pip', 100, 300, 40, 30), thing('Ember', 400, 300, 40, 30)])).toEqual(['Sizzle', 'Cackle', 'Pip', 'Ember']);
  expect(names([...large, ...crowd], 'desk')).toHaveLength(15);
  page.remove();
});
