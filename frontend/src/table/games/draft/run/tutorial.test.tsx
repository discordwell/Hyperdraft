import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { lessonAt, lessonIn } from '../../../memory';
import { allKept, keep, learn, type PackCard, type Picking, type Settled } from './api';
import { RunPage } from './RunPage';

const COLOURS = { Hawk: 'W', Knight: 'W', Bolt: 'R', Dragon: 'R', Elf: 'G', Bear: 'G', Drake: 'U', Rat: 'B' } as const;
const card = (name: keyof typeof COLOURS): PackCard => ({ name, cost: `{${COLOURS[name]}}`, line: 'Creature', text: '', types: ['creature'], value: name === 'Dragon' ? 5 : 1, colors: [COLOURS[name]], rarity: 'common', art: '/a', face: '/f' } as unknown as PackCard);
const NAMES = Object.keys(COLOURS) as (keyof typeof COLOURS)[];
const around = ['Ada', 'Bruno', 'Cleo'].map((name, k) => ({ seat: k + 1, name, taken: 2, colours: '' }));
const pick = (made: number, pool: string[], pack: string[], more: Partial<Picking> = {}): Picking => ({
  id: 'd1', level: 'regular', phase: 'pick', round: 1, rounds: 3, take: 2, passing: 'left', gone: [], around, least: 40, guest: null, plan: null,
  picks: { made, of: 21 }, pool, pack, cards: Object.fromEntries(NAMES.map((n) => [n, card(n)])), ...more,
} as Picking);

let run: Picking;
const sent: [string, unknown][] = [];
beforeEach(() => {
  localStorage.clear();
  sent.length = 0;
  run = pick(1, ['Hawk', 'Bolt'], ['Knight', 'Dragon', 'Elf', 'Drake']);
  vi.stubGlobal('fetch', vi.fn(async (at: string, init?: RequestInit) => {
    sent.push([at, init?.body ? JSON.parse(String(init.body)) : null]);
    return new Response(JSON.stringify(run));
  }));
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  HTMLElement.prototype.animate = vi.fn(() => ({ cancel() {}, id: '' })) as never;
  HTMLElement.prototype.getAnimations = () => [];
  HTMLElement.prototype.scrollTo = () => undefined;
});
afterEach(() => vi.unstubAllGlobals());

const open = () => render(<MemoryRouter initialEntries={['/r']}><Routes><Route path="/r" element={<RunPage id="d1" onIntro={() => undefined} />} /></Routes></MemoryRouter>);
const slip = () => screen.queryByRole('complementary', { name: 'Tutorial' });
const lit = () => [...document.querySelectorAll<HTMLElement>('.dr-pack-card[data-meant]')].map((el) => el.dataset.card);
const tap = async (name: string) => {
  await act(() => new Promise((done) => { setTimeout(done, 520); })); // what has only just come takes no press
  const el = screen.getByRole('button', { name: `Take ${name}` });
  act(() => { for (const type of ['pointerdown', 'pointerup']) el.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, clientX: 5, clientY: 5, button: 0 }), { pointerId: 1, isPrimary: true, pointerType: 'mouse' })); });
};

it('lights the colours one has, and lets the others be taken as well', async () => {
  lessonIn('draft', 'd1');
  open();
  await waitFor(() => expect(slip()).toHaveTextContent('Take white or red again, because every colour needs its own lands.'));
  expect(lit()).toEqual(['Knight', 'Dragon']);
  await tap('Elf');
  await tap('Drake');
  expect(screen.getByRole('button', { name: 'Pass to Ada' })).toBeEnabled();
  expect(document.querySelector('.dr-go')).toHaveAttribute('data-meant');
});

it('is said in no other draft, and one press of Skip ends it for good', async () => {
  lessonIn('draft', 'another');
  open().unmount();
  open();
  await screen.findByRole('button', { name: 'Take Knight' });
  expect([slip(), lit()]).toEqual([null, []]);
  document.body.replaceChildren();
  lessonIn('draft', 'd1');
  const seen = open();
  fireEvent.click(await screen.findByRole('button', { name: 'Skip' }));
  expect([slip(), lit(), lessonAt('draft')]).toEqual([null, [], null]);
  seen.unmount();
  open();
  await screen.findByRole('button', { name: 'Take Knight' });
  expect(slip()).toBeNull();
});

// The owner, 2026-12-24: a tutorial one can click on, at any time. It begins a draft, and the browser remembered only one.
it('leaves the draft that is standing on the door, and only takes the place of another tutorial', async () => {
  const at = (id: string, more: Partial<Picking> = {}) => ({ ...pick(3, ['Hawk'], ['Elf']), id, ...more }) as Picking;
  keep(at('mine', { round: 2, level: 'hard' }));
  run = at('t1');
  const { to, enter } = await learn();
  expect(sent).toEqual([['/api/draft', { level: 'regular', guest: false, seed: 1822 }]]);
  enter!();
  keep(run);
  expect([to, allKept().map((k) => k.id)]).toEqual(['/draft/draft/run/t1', ['t1', 'mine']]);
  lessonIn('draft', 't2');
  keep(at('t2'));
  expect(allKept().map((k) => k.id)).toEqual(['t2', 'mine']);
  keep(at('t2', { round: 2 })); // from here on it is a draft like any other
  lessonIn('draft', 't3');
  keep(at('t3'));
  expect(allKept().map((k) => k.id)).toEqual(['t3', 't2', 'mine']);
  keep(at('mine', { round: 3 }));
  keep({ ...at('mine'), phase: 'over', record: [2, 1] } as unknown as Settled);
  expect(allKept().map((k) => k.id)).toEqual(['t3', 't2']);
});

it('reads what was kept while there was room for one draft only', () => {
  localStorage.setItem('hyperdraft:draft:run', JSON.stringify({ id: 'old', level: 'hard', at: 'The deck' }));
  expect(allKept().map((k) => k.id)).toEqual(['old']);
});
