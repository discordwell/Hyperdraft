/** A shadow whose cups are all full. Nothing happened when it was clicked, for its button took no pointer (2026-12-23): so the page has its styles here. */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import type { Move } from '../../types';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
const css = process.getBuiltinModule('fs').readFileSync('src/table/games/kindling/kindling.css', 'utf8');

beforeAll(async () => { await loadGame('kindling'); }, 30_000);

const form = (name: string, needs: string[]) => ({ name, form: name.toLowerCase(), kind: 'creature', size: 'grown', art: '', text: '', health: 10, attacks: [], powers: [], needs });
const side = (front: string) => ({ candles: 6, front, bench: [], ghosts: [], hand_size: 0, deck: 9, used: [] });
const twiglet = {
  name: 'Twiglet', form: 'twiglet', kind: 'creature', size: 'small', art: '', text: '', health: 6, full_health: 6, lights: ['leaf', 'sun'], attacks: [], powers: [], haunts: [],
  can_become: [{ form: 'twinbough', name: 'Twinbough', short_of: [], ready: true }, { form: 'leaffall', name: 'Leaffall', short_of: ['leaf'], ready: false }],
};
const board = {
  turn: 2, whose: 'you', deciding: 'main', turn_of: 'you', no_attack_yet: false, you: { ...side('a1'), bench: ['p1'], hand: [], cards_to_feed: 1 }, foe: side('b1'),
  cards: { a1: twiglet, p1: { ...twiglet, name: 'Petal', form: 'petal', can_become: [] }, b1: { ...twiglet, can_become: [] }, twinbough: form('Twinbough', ['leaf', 'sun']), leaffall: form('Leaffall', ['leaf', 'leaf']) },
};
const move = (id: string, kind: string, more: Partial<Move>): Move => ({ id, label: id, kind, source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more });
const moves = [move('grow:a1:twinbough', 'grow', { source: 'a1', placement: 'form_twinbough' }), move('end', 'end_turn', {})];

let sent: string[];
beforeEach(() => {
  sent = [];
  markIntro('kindling');
  const step = { n: 0, by: null, kind: 'deal', label: 'The cards are dealt', source: null, targets: [], placement: null, board, beats: [], undoes: null };
  const page = {
    id: 'm1', game: 'kindling', level: 'hard', decks: { you: { id: 'orchard', name: 'The Old Orchard' }, foe: { id: 'storm', name: 'Storm in a Jar' } }, last: 0,
    steps: [step], turn: 'you', ask: 'main', moves, undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/move')) sent.push(JSON.parse(init!.body as string).move);
    return new Response(JSON.stringify(url.endsWith('/preview') ? { ok: true, sure: true, board } : page));
  });
  const styles = document.createElement('style');
  styles.textContent = css;
  document.head.append(styles);
});
afterEach(() => {
  vi.unstubAllGlobals();
  document.head.querySelector('style')?.remove();
});


/** What takes a pointer that is over `el`. */
function reached(el: Element): Element {
  const takes = (e: Element): string => getComputedStyle(e).pointerEvents || (e.parentElement ? takes(e.parentElement) : 'auto');
  return takes(el) === 'none' ? reached(el.parentElement!) : el;
}

function press(over: Element, [clientX, clientY]: readonly [number, number], pointerType: string) {
  const on = reached(over), at = { bubbles: true, cancelable: true, clientX, clientY, button: 0 };
  document.elementFromPoint = () => on;
  for (const type of ['pointerdown', 'pointerup']) fireEvent(on, new PointerEvent(type, { ...at, pointerType, pointerId: 1, isPrimary: true }));
  fireEvent(on, new MouseEvent('click', { ...at, detail: 1 }));
}
const later = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const WALL = [400, 300] as const, TABLE = [600, 600] as const;

async function sit() {
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect(document.querySelector('.kin-form[data-open]')).toBeTruthy());
  return { shadow: () => document.querySelector('.kin-form[data-open] .kin-shade')!, twiglet: document.querySelector('[data-thing=a1]')! };
}

it.each(['mouse', 'touch'])('is stepped into by a second press on it, and not by the first: %s', async (by) => {
  const { shadow } = await sit();
  press(shadow(), WALL, by);
  expect(await screen.findByText('Grow')).toBeInTheDocument();
  await later(400);
  expect(sent).toEqual([]);
  press(shadow(), WALL, by);
  await waitFor(() => expect(sent).toEqual(['grow:a1:twinbough']));
});

it.each(['mouse', 'touch'])('is stepped into by its creature, once that was picked up: %s', async (by) => {
  const { shadow, twiglet: creature } = await sit();
  press(creature, TABLE, by);
  await waitFor(() => expect(document.querySelector('.t-play')).toHaveAttribute('data-holding'));
  expect(sent).toEqual([]);
  press(shadow(), WALL, by);
  await waitFor(() => expect(sent).toEqual(['grow:a1:twinbough']));
});

it('stays with the one in front while one is pointed at who becomes nothing more', async () => {
  await sit();
  const petal = document.querySelector('[data-thing=p1]')!;
  fireEvent(petal, new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse', clientX: 100, clientY: 700 }));
  fireEvent(petal, new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX: 104, clientY: 700 }));
  await later(300);
  expect([...document.querySelectorAll('.kin-form[data-who=you]')].map((e) => (e as HTMLElement).dataset.look)).toEqual(['twinbough', 'leaffall']);
});
