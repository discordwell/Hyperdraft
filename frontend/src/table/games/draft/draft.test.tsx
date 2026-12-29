/** The draft before its matches: the door, the packs, the deck and the tutorial. What took a card nobody meant, or stood in somebody's way. */
import { useState } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import DoorPage from '../../Door';
import { lessonAt, lessonIn } from '../../memory';
import type { MagicBoard } from '../../magic';
import { PACE_MS } from '../../pace';
import game from '.';
import { Roll } from './Roll';
import { allKept, keep, learn, type PackCard, type Picking, type Run, type Settled } from './run/api';
import { Build, landsFor } from './run/Build';
import { DEAF_MS } from './run/feel';
import { pays, Slices } from './run/piles';
import { RunPage } from './run/RunPage';
import { Spoils } from './run/Spoils';
import { Cards } from './run/touch';

let turns: ((newer: boolean) => void) | null = null;
vi.mock('../../../anew', async (whole) => ({ ...await whole<object>(), newer: () => new Promise((then) => { turns = then; }) })); // asked before a page turns

const COSTS = { Hawk: '{W}', Knight: '{W}', Bolt: '{R}', Dragon: '{R}', Shock: '{R}', Elf: '{G}', Drake: '{U}', Opt: '{U}', Rat: '{B}', Terminate: '{B}{R}', Figure: '{R/W}', Golem: '{6}', Titan: '{4}{B}{B}' };
const cards = Object.fromEntries(Object.entries(COSTS).map(([name, cost]) => [name, { name, cost, line: 'Creature', text: '', types: [], value: name === 'Dragon' ? 5 : 1, colors: [...cost].filter((c) => 'WUBRG'.includes(c)), rarity: 'common', art: '/a', face: '/f' } as unknown as PackCard]));
const picking = (made: number, pool: string[], pack: string[], more: object = {}) => ({
  id: 'd1', level: 'regular', phase: 'pick', round: 1, rounds: 3, take: 2, passing: 'left', gone: [], around: ['Ada', 'Bruno', 'Cleo'].map((name, k) => ({ seat: k + 1, name, taken: 2, colours: '' })), least: 40, guest: null, plan: null, picks: { made, of: 21 }, pool, pack, cards, ...more,
}) as unknown as Picking;
const deck = { spells: ['Shock'], lands: { R: 39 } };
const settled = (more: object = {}) => ({ id: 'r', phase: 'build', level: 'regular', pool: ['Shock', 'Bolt'], plan: null, picks: { made: 2, of: 2 }, least: 40, guest: null, cards, deck, suggested: deck, record: [1, 0], matches: [], next: { foe: 1, name: 'Ada' }, prize: 'Titan', swap: null, won: [], spoils: null, table: [], ...more }) as unknown as Settled;

let now: number, answer: unknown, sent: [string, unknown][];
beforeEach(() => {
  localStorage.clear();
  [now, sent] = [10_000, []];
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  vi.stubGlobal('fetch', async (at: string, init?: RequestInit) => { sent.push([at, init?.body ? JSON.parse(String(init.body)) : null]); return new Response(JSON.stringify(answer)); });
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  HTMLElement.prototype.animate = vi.fn(() => ({ cancel() {}, id: '' })) as never;
  HTMLElement.prototype.getAnimations = () => [];
  HTMLElement.prototype.scrollTo = () => undefined;
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const point = (el: EventTarget, type: string, pointerType = 'touch', x = 5, y = 5) => act(() => { el.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, clientX: x, clientY: y, button: 0 }), { pointerId: 1, isPrimary: true, pointerType })); });
const tap = (el: Element, pointerType = 'touch', x?: number) => { point(el, 'pointerdown', pointerType, x); point(el, 'pointerup', pointerType, x); };
const button = (name: string) => screen.getByRole('button', { name });
const at = (path: string, page: JSX.Element, to = '/r') => render(<MemoryRouter initialEntries={[to]}><Routes><Route path={path} element={page} /><Route path="/play/:id" element={<p>The match</p>} /></Routes></MemoryRouter>);

// 2026-12-24: the ready decks opened under the packs, and the page jumped. "Go on 0–0, match 1 of 3" and "Continue Spells v Ada" lay side by side and were the same match.
it('the door shows the packs or the ready decks, and one way on into a match of the draft that stands', async () => {
  const ready = (id: string) => ({ id, name: id, line: '', art: null }), door = async (run?: string) => {
    localStorage.setItem('hyperdraft:table:left', JSON.stringify({ draft: { id: 'm1', game: 'draft', you: 'Spells', foe: 'Ada', level: 'hard', turn: 'Turn 3', at: 1, run } }));
    cleanup();
    at('/draft/:game', <DoorPage />, '/draft/draft');
    await screen.findByRole('button', { name: 'Play a deck that is ready' }, { timeout: 30_000 });
    return screen.getAllByRole('link', { name: /^(Go on|Continue)/ }).map((a) => a.getAttribute('href'));
  };
  answer = { games: [{ id: 'draft', name: 'Draft', decks: [ready('UR'), ready('WG')], first: { you: 'UR', foe: 'WG' }, levels: ['regular', 'hard'] }] };
  localStorage.setItem('hyperdraft:draft:run', JSON.stringify([{ id: 'r1', level: 'hard', at: '0–0, match 1 of 3' }]));
  expect(await door('r1')).toEqual(['/play/m1']);
  expect(await door('another')).toEqual(['/draft/draft/run/r1', '/play/m1']);
  const shown = () => [screen.queryByRole('heading', { name: 'Three packs, four players' }), screen.queryByRole('radiogroup', { name: 'You play' })].map(Boolean);
  expect(shown()).toEqual([true, false]);
  fireEvent.click(button('Play a deck that is ready'));
  expect(shown()).toEqual([false, true]);
  fireEvent.click(screen.getByRole('button', { name: /packs/i }));
  expect(shown()).toEqual([true, false]);
});

function Row({ pack }: { pack: string }) {
  const [taken, take] = useState<string[]>([]);
  return (
    <Cards cards={cards} came={pack} does={() => '+'} onTap={(name) => take((was) => [...was, name])} onDrop={(name, place) => take((was) => [...was, `${name} to ${place}`])}>
      <div data-leaf="">{['Hawk', 'Bolt', 'Elf'].filter((n) => !taken.includes(n)).map((n) => <i key={n} data-card={n} role="button" aria-label={n} />)}</div>
      <p data-drop="mine">{taken.join(', ')}</p>
    </Cards>
  );
}
const taken = () => document.querySelector('p')!.textContent;
const large = () => vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(280); // as a card in a pack on a phone: it can be read where it lies

// 2026-12-23: the next card slides under the finger, and the second tap of an impatient thumb took that one too, unread.
it('two quick taps take one card, and none is taken by the tap that brought the pack', () => {
  large();
  const { rerender } = render(<Row pack="1" />);
  tap(button('Hawk'));
  now += DEAF_MS / 2;
  tap(button('Bolt'));
  expect(taken()).toBe('Hawk');
  now += DEAF_MS;
  tap(button('Bolt'));
  expect(taken()).toBe('Hawk, Bolt');
  now += 5000;
  rerender(<Row pack="2" />);
  now += DEAF_MS / 2;
  tap(button('Elf'));
  expect(taken()).toBe('Hawk, Bolt');
});

// The owner, 2026-12-23: an icon and its number, and holding a finger on it explains it. A card that is held up to be read is not taken by that.
it('a finger that stays shows what a card or a sign is and presses nothing; the card comes along when it is pulled', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  large();
  const pressed = vi.fn();
  render(<div className="t-table"><Cards cards={cards}><button type="button" aria-label="Undo" data-say="Takes back what you changed last." onClick={pressed}>↶</button></Cards></div>);
  const undo = button('Undo'), stays = (el: Element) => { document.elementFromPoint = () => el; point(el, 'pointerdown'); act(() => { vi.advanceTimersByTime(500); }); };
  undo.getBoundingClientRect = () => new DOMRect(0, 0, 40, 40);
  stays(undo);
  expect(screen.getByRole('tooltip')).toHaveTextContent('Takes back what you changed last.');
  point(undo, 'pointerup');
  act(() => undo.click());
  expect(pressed).not.toHaveBeenCalled();
  act(() => undo.click()); // and the next tap is one
  expect(pressed).toHaveBeenCalledOnce();
  cleanup();
  render(<Row pack="1" />);
  stays(button('Hawk'));
  expect(screen.getByRole('tooltip', { name: 'Hawk' })).toBeInTheDocument();
  document.elementFromPoint = () => document.querySelector('p');
  point(window, 'pointermove', 'touch', 40);
  point(window, 'pointermove', 'touch', 40, 300);
  point(window, 'pointerup', 'touch', 40, 300);
  expect(taken()).toBe('Hawk to mine');
});

// 2026-12-27: on a phone held sideways the deck goes on below the page, and a finger that pulled it up took a card along instead. Pulled quickly, the card was gone from the list.
it('a finger that pulls a long list up pushes the list and takes no card along; one that stays on a card first, or pulls it aside, does', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  const { container } = render(<Cards cards={cards}><div data-testid="list" style={{ overflowY: 'auto' }}><i data-card="Hawk" role="button" aria-label="Hawk" /></div></Cards>), lifted = () => container.querySelectorAll('[data-lifted]').length;
  Object.defineProperty(screen.getByTestId('list'), 'scrollHeight', { value: 500 });
  const pulls = (x: number, y: number) => { point(button('Hawk'), 'pointerdown'); point(window, 'pointermove', 'touch', x, y); point(window, 'pointermove', 'touch', x, 3 * y); };
  pulls(5, -20);
  expect(lifted()).toBe(0);
  point(window, 'pointercancel');
  pulls(60, 5);
  expect(lifted()).toBe(1);
  point(window, 'pointercancel');
  expect(lifted()).toBe(0);
  point(button('Hawk'), 'pointerdown');
  act(() => { vi.advanceTimersByTime(500); });
  point(window, 'pointermove', 'touch', 5, -40);
  expect(lifted()).toBe(1);
});

// 2026-12-23: the card won from a neighbour is in the hand already; tapped, it went into the deck as a card more, and the server refused the whole deck. On a phone a tap on a sliver of a heap had put a red card into a green deck, and nothing had asked.
it('on the page of the deck a finger sees a card before it moves it, Undo takes it back, and the card that was won stays out', () => {
  vi.stubGlobal('innerWidth', 390);
  const { container } = render(<MemoryRouter><Build run={settled()} does={vi.fn()} show={vi.fn()} /></MemoryRouter>), inDeck = () => [...container.querySelectorAll<HTMLElement>('[data-drop=deck] .dr-line')].map((el) => el.dataset.card);
  tap(button('Titan'), 'mouse');
  expect(inDeck()).toEqual(['Shock']);
  now += DEAF_MS;
  tap(button('Bolt'));
  expect([inDeck(), screen.getByRole('tooltip', { name: 'Bolt' }).textContent]).toEqual([['Shock'], expect.stringContaining('+')]);
  tap(container.querySelector('.t-read-face')!);
  expect(inDeck()).toEqual(['Bolt', 'Shock']);
  act(() => button('Undo').click());
  expect(inDeck()).toEqual(['Shock']);
});

// 2026-12-23: the card one takes was a black sheet until the pile's own picture of it had come, 42 times a draft.
it('a card in the pile shows itself until the picture of its slice has come', async () => {
  let come = () => {};
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(900);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(130);
  Object.defineProperty(HTMLImageElement.prototype, 'decode', { configurable: true, value: () => new Promise<void>((ok) => { come = ok; }) });
  const slice = render(<Slices names={['Bolt']} cards={{ Bolt: { ...cards.Bolt, art: '/own' } }} across />).container.querySelector('.dr-slice')!, shows = () => [slice.querySelector('.dr-whole .mx-anew img')?.getAttribute('src'), [...slice.children].some((el) => el.tagName === 'IMG')];
  expect([...shows(), slice.hasAttribute('data-bare')]).toEqual(['/own', false, true]);
  await act(async () => come());
  expect([shows()[1], slice.hasAttribute('data-bare')]).toEqual([true, false]);
  Reflect.deleteProperty(HTMLImageElement.prototype, 'decode');
});

// 2026-12-24: a deck of 11 Plains and 6 Mountains was laid out, and one red card more left it 12 and 4.
it('the lesser of two colours has six lands, as in the deck that is laid out, so a card more of it takes none away', () => {
  const lands = (white: number, red: number, blue = 0) => landsFor([...Array<string>(white).fill('Hawk'), ...Array<string>(red).fill('Bolt'), ...Array<string>(blue).fill('Opt')], cards, 40);
  expect([1, 4, 5, 9].map((n) => lands(23 - n, n).R! >= 6)).toEqual([true, true, true, true]);
  expect([lands(15, 7, 1).U, lands(23, 0)]).toEqual([1, { W: 17 }]);
});

// 2026-12-24: "Play Ada" became "Back to Ada" for half a second, and the cards were gone from the table, before the match was there.
it('"Play Ada" keeps its word until the match is there', async () => {
  answer = { ...settled(), phase: 'play', matches: [{ match: 'm1', name: 'Ada' }], next: null, prize: null, match: 'm1' };
  const Table = () => { const [run, show] = useState<Run>(settled()); return <Build run={run as Settled} does={(ask) => ask} show={show} />; };
  at('/r', <Table />);
  now += DEAF_MS + 1;
  act(() => button('Play Ada').click());
  await waitFor(() => expect(turns).not.toBeNull()); // the match is dealt, and the page is about to turn
  await act(() => new Promise((then) => { setTimeout(then, 30); }));
  expect(button('Play Ada')).toBeDisabled();
  expect(button('Titan')).toBeInTheDocument();
  expect(allKept()[0].id).toBe('r'); // the door knows where it stands
  turns!(false);
  expect(await screen.findByText('The match')).toBeInTheDocument();
});

// 2026-12-24: after a win 23 cards lay there alike, and 22 of them he could not pay for.
it('of the cards one may choose after a win those one can pay for lie there as cards, and the others beside them by name', () => {
  const { container } = render(<Spoils run={settled({ phase: 'spoils', deck: { spells: ['Shock'], lands: { R: 9, W: 8 } }, spoils: { name: 'Ada', cards: ['Opt', 'Shock', 'Terminate', 'Figure', 'Golem'] } })} does={vi.fn()} show={vi.fn()} />);
  const named = (of: string) => [...container.querySelectorAll<HTMLElement>(of)].map((el) => el.dataset.card);
  expect([named('.dr-pack-card'), named('.dr-others .dr-line')]).toEqual([['Shock', 'Figure', 'Golem'], ['Opt', 'Terminate']]);
  const can = (cost: string) => pays({ ...cards.Bolt, cost }, { W: 8, R: 9, U: 0 });
  expect([['{U/R}', '{X}{R}', '', '{U/P}'].every(can), ['{G/U}', '{R}{G}'].some(can)]).toEqual([true, false]);
});

// P62 (a new player, 2026-12-28): the page after the second win did not say that a new card takes the place of the one won before.
it('the card won last lies in its place beside the deck, and gives it up to the one held up now', () => {
  const { container } = render(<Spoils run={settled({ phase: 'spoils', spoils: { name: 'Cleo', cards: ['Golem', 'Bolt'] } })} does={vi.fn()} show={vi.fn()} />);
  const place = () => [container.querySelector<HTMLElement>('.dr-first [data-card]')?.dataset.card, container.querySelector<HTMLElement>('.dr-first [data-say]')!.dataset.say];
  const press = (name: string) => { now += DEAF_MS + 1; tap(container.querySelector<HTMLElement>(`[data-card="${name}"]`)!, 'mouse', 5); };
  expect(place()).toEqual(['Titan', expect.stringMatching(/^The card you take here lies in your first hand from the next match on, as an eighth card\. Titan makes room for it/)]);
  press('Golem');
  expect(place()).toEqual(['Golem', expect.stringMatching(/^Golem lies in your first hand.*Titan makes room for it, and may go into your deck\.$/)]);
  press('Golem');
  expect(place()[0]).toBe('Titan');
});

const lit = () => [...document.querySelectorAll<HTMLElement>('.dr-pack-card[data-meant]')].map((el) => el.dataset.card), slip = () => screen.queryByRole('complementary', { name: 'Tutorial' });
const run = async (id = 'd1', first = 'Take Knight') => { cleanup(); at('/r', <RunPage id={id} onIntro={() => undefined} />); await screen.findByRole('button', { name: first }); };

// The owner, 2026-12-24: a tutorial one can click on, at any time. It lights what it means, and lets one do otherwise.
it('the tutorial of the draft lights the colours one has, takes any other card as well, is said in no other draft, and Skip ends it', async () => {
  answer = picking(1, ['Hawk', 'Bolt'], ['Knight', 'Dragon', 'Elf', 'Drake']);
  lessonIn('draft', 'another');
  await run();
  expect([slip(), lit()]).toEqual([null, []]);
  lessonIn('draft', 'd1');
  await run();
  await waitFor(() => expect(slip()).toHaveTextContent('white or red'));
  expect(lit()).toEqual(['Knight', 'Dragon']);
  for (const name of ['Take Elf', 'Take Drake']) { now += DEAF_MS + 1; tap(button(name), 'mouse', 5); }
  expect(button('Pass to Ada')).toBeEnabled();
  fireEvent.click(button('Skip'));
  expect([slip(), lit(), lessonAt('draft')]).toEqual([null, [], null]);
  await run();
  expect(slip()).toBeNull();
});

// 2026-12-24: the tutorial begins a draft, and the browser remembered only one: a draft that was standing was lost to it.
it('the tutorial leaves the draft that stands on the door, and takes only the place of another tutorial', async () => {
  const kept = () => allKept().map((k) => k.id), one = (id: string, more: object = {}) => picking(3, ['Hawk'], ['Elf'], { id, ...more });
  keep(one('mine', { round: 2, level: 'hard' }));
  answer = one('t1');
  const { to, enter } = await learn();
  expect([to, sent[0][0]]).toEqual(['/draft/draft/run/t1', '/api/draft']);
  enter!();
  keep(one('t1'));
  expect(kept()).toEqual(['t1', 'mine']);
  lessonIn('draft', 't2');
  keep(one('t2'));
  expect(kept()).toEqual(['t2', 'mine']);
  keep(one('t2', { round: 2 })); // from here on it is a draft like any other
  lessonIn('draft', 't3');
  keep(one('t3'));
  expect(kept()).toEqual(['t3', 't2', 'mine']);
  keep(settled({ id: 'mine', phase: 'over', record: [2, 1] }));
  expect(kept()).toEqual(['t3', 't2']);
});

// A player, 2026-12-27: 10 Plains and 7 Islands, set by hand before the first match, were 11 and 6 once the card won in it had been swapped in.
it('lands that were set by hand stay as they are, also when the page is opened again after a match', async () => {
  const swap = { in: 'Hawk', out: 'Shock' }, lands = () => [...document.querySelectorAll('.dr-land[data-say]')].map((e) => /^(?:No|\d+)/.exec((e as HTMLElement).dataset.say!)![0]).join();
  const pool = { pool: ['Shock', 'Hawk'], swap };
  render(<MemoryRouter><Build run={settled(pool)} does={(ask) => ask as never} show={vi.fn()} /></MemoryRouter>);
  act(() => button('One more Island').click());
  const set = lands();
  await waitFor(() => expect(sent).toHaveLength(1));
  cleanup();
  render(<MemoryRouter><Build run={settled({ ...pool, deck: sent[0][1] as object })} does={(ask) => ask as never} show={vi.fn()} /></MemoryRouter>);
  act(() => button('Swap them').click());
  expect(screen.getByRole('button', { name: 'Undo' })).toBeInTheDocument();
  expect(lands()).toBe(set);
});

// Two who filmed it, 2026-12-29: the third card was taken as well, the first went back into the pack, and nothing said so.
it('a third card is refused in words, and the two that were taken stay taken', async () => {
  answer = picking(1, [], ['Knight', 'Dragon', 'Elf', 'Drake']);
  await run();
  for (const name of ['Take Knight', 'Take Elf', 'Take Dragon']) { now += DEAF_MS + 1; tap(button(name), 'mouse', 5); }
  expect(screen.getByText(/^You have taken two/)).toBeInTheDocument();
  expect([...document.querySelectorAll<HTMLElement>('[data-pack-card]')].map((e) => e.dataset.card)).toEqual(['Dragon', 'Drake']);
});

// 2026-12-29: on a phone one leafed through the pack, and two and a half cards of fifteen could be read.
it('on a phone the whole pack lies there by name, a finger sees a card large before it takes it, and a press beside the cards takes none', async () => {
  vi.stubGlobal('innerWidth', 844);
  vi.stubGlobal('innerHeight', 390);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (this: HTMLElement) { return this.matches('.dr-tiles, .dr-tile') ? 90 : 0; });
  answer = picking(1, ['Hawk'], ['Knight', 'Dragon', 'Elf', 'Drake']);
  await run('d1', 'Knight');
  const tiles = () => [...document.querySelectorAll('.dr-tile')].map((e) => e.getAttribute('aria-label')), large = () => document.querySelector<HTMLElement>('[data-large]')?.dataset.card, touch = (el: Element) => { now += DEAF_MS + 1; tap(el); };
  const tile = (name: string) => document.querySelector(`.dr-tile[data-card=${name}]`)!;
  expect(tiles()).toEqual(['Knight', 'Dragon', 'Elf', 'Drake']);
  touch(tile('Elf'));
  expect([large(), tiles()[2]]).toEqual(['Elf', 'Elf']);
  touch(document.querySelector('.dr-pick-in')!);
  expect([large(), tiles()[2]]).toEqual([undefined, 'Elf']);
  touch(tile('Elf'));
  touch(tile('Elf'));
  expect([large(), tiles()]).toEqual([undefined, ['Knight', 'Dragon', 'Elf, taken', 'Drake']]);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ left: 10, top: 10, right: 110, bottom: 150, width: 100, height: 140, x: 10, y: 10 } as DOMRect);
  vi.stubGlobal('DOMRect', class { constructor(public left = 0, public top = 0, public width = 0, public height = 0) {} });
  touch(tile('Drake'));
  touch(document.querySelector('[data-large]')!);
  expect(tiles()).toEqual(['Knight', 'Dragon', 'Elf, taken', 'Drake, taken']);
  expect(document.querySelector('.dr-flight > .mx-face')).not.toBeNull(); // it flies as the card it is: without the clothes of one a black box flew there
  // And the two one has taken stay: they lay in the pile that went to the neighbour.
  const { mock } = HTMLElement.prototype.animate as unknown as ReturnType<typeof vi.fn>, already = mock.calls.length;
  SVGElement.prototype.animate = HTMLElement.prototype.animate;
  now += DEAF_MS + 1;
  fireEvent.click(button('Pass to Ada'));
  const goes = mock.contexts.slice(already).filter((el, i) => (el as Element).matches('.dr-tile') && JSON.stringify(mock.calls[already + i][0]).includes('translate(')).map((el) => (el as HTMLElement).dataset.card);
  expect(goes).toEqual(['Knight', 'Dragon']);
});

// Two who filmed it, 2026-12-29: at every change of turns the blind first showed the name of whose turn was over.
it('the blind never says the turn of the other side', () => {
  expect((['you', 'foe'] as const).map((to) => render(<Roll to={to} words={to === 'you' ? 'Your turn' : 'Their turn'} brief={false} ms={800} />).container.textContent)).toEqual(['Your turn', 'Their turn']);
});

// Two who filmed it, 2026-12-29: your lands turned and your card came while the last creature they had cast was still in the air.
it('what they lay down last has landed before your turn begins', () => {
  const side = (creatures: string[]) => ({ creatures, others: [], lands: [], graveyard: [], exile: [] }), board = (active: string, creatures: string[]) => ({ active, stack: [], cards: { elf: { name: 'Elf', line: 'Creature', text: '' } }, you: side([]), foe: side(creatures) }) as unknown as MagicBoard;
  const waits = (then: string) => game.leaves!({ kind: 'resolve', board: board('foe', ['elf']) } as never, board('foe', []), { board: board(then, ['elf']) } as never) * PACE_MS;
  expect(waits('you')).toBeGreaterThan(500);
  expect(waits('foe')).toBeLessThan(500);
});

// Two who filmed it, 2026-12-29: the last page of a match said nothing of the draft, and "Back to the table" not that a card waits there.
it('the end of a match in a draft names what comes next, and only the match that is played now does', () => {
  const next = (record: [number, number], won: boolean, id = 'm9') => {
    keep(settled({ phase: 'play', record, matches: [...Array(record[0] + record[1]).fill({ match: 'm0', won: true }), { match: 'm9', won: null }] }));
    return game.after!({ run: 'r', id, over: { won } } as never)!.word;
  };
  expect([next([0, 0], true), next([1, 0], false), next([1, 1], true), next([1, 0], true, 'm0')]).toEqual(['Take a card', 'Back to the table', 'To the end', 'Back to the table']);
});

// 2026-12-29: the large button was dead until two cards were taken, and said nothing.
it('pressed too early the button of the pick says what is still to be done', async () => {
  answer = picking(1, [], ['Knight', 'Dragon', 'Elf', 'Drake']);
  await run();
  now += DEAF_MS + 1;
  fireEvent.click(button('Take two'));
  expect(screen.getByText('Take two cards out of the pack')).toBeInTheDocument();
  tap(button('Take Knight'), 'mouse', 5);
  now += DEAF_MS + 1;
  fireEvent.click(screen.getByRole('button', { name: /^One more/ }));
  expect(screen.getByText('Take one more card out of the pack')).toBeInTheDocument();
  expect(sent.some(([to]) => to.endsWith('/pick'))).toBe(false);
});
