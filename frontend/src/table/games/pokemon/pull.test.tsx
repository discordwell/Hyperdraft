/**
 * What a hand does to the Active. On 2026-12-22 a pull by the middle of its card, to attack or to retreat, used its Ability,
 * which cannot be taken back. The positions are the server's own (`recorded/pokemon.json`).
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import recorded from '../../recorded/pokemon.json';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
const css = process.getBuiltinModule('fs').readFileSync('src/table/games/pokemon/pokemon.css', 'utf8');

beforeAll(async () => { await loadGame('pokemon'); }, 30_000);

type Name = keyof typeof recorded;
let sent: string[];
let lies: Element | null; // under the pointer
beforeEach(() => {
  sent = [];
  lies = null;
  markIntro('pokemon');
  document.elementFromPoint = () => lies;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
});
afterEach(() => vi.unstubAllGlobals());

const WHERE = { mine: [100, 300], theirs: [700, 300], bench: [100, 700] } as const;
const boxOf = ([x, y]: readonly [number, number]) => new DOMRect(x - 90, y - 90, 180, 180);

async function sit(name: Name) {
  const { board, moves } = recorded[name];
  const step = { n: 0, by: null, kind: 'deal', label: 'The cards are dealt', source: null, targets: [], placement: null, board, beats: [], undoes: null };
  const page = {
    id: 'm1', game: 'pokemon', level: 'hard', decks: { you: { id: 'Miraidon', name: 'Miraidon' }, foe: { id: 'Gardevoir', name: 'Gardevoir' } }, last: 0,
    steps: [step], turn: 'you', ask: 'main', moves, undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/move')) sent.push(JSON.parse(init!.body as string).move);
    return new Response(JSON.stringify(url.endsWith('/preview') ? { ok: true, sure: true, board } : page));
  });
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect(document.querySelector('.pk [data-can=use], .pk [data-can=spot]')).toBeTruthy(), { timeout: 5000 });
  const at = (sel: string, spot: readonly [number, number]) => {
    const e = document.querySelector<HTMLElement>(sel);
    if (e) e.getBoundingClientRect = () => boxOf(spot);
    return e!;
  };
  return { mine: at('.pk-front[data-who=you] .pk-mon', WHERE.mine), theirs: at('.pk-front[data-who=foe] .pk-mon', WHERE.theirs), bench: at('.pk-bench[data-who=you]', WHERE.bench) };
}

const point = (type: string, on: Element | Window, [x, y]: readonly [number, number], pointerType: string) =>
  fireEvent(on, new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerType, pointerId: 1, isPrimary: true }));
/** Pressed on `part` and let go over `to`. What is captured hears of it as the window does. */
function pull(part: Element, to: Element, spot: readonly [number, number], by: string) {
  const [x, y] = WHERE.mine;
  lies = part;
  point('pointerdown', part, [x, y], by);
  for (const k of [0.1, 0.5, 1]) {
    if (k === 1) lies = to;
    point('pointermove', part, [x + (spot[0] - x) * k, y + (spot[1] - y) * k], by);
  }
  point('pointerup', part, spot, by);
}
const press = (on: Element, by: string) => {
  lies = on;
  point('pointerdown', on, WHERE.mine, by);
  point('pointerup', on, WHERE.mine, by);
};
const later = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

const PARTS = { 'the picture': '.pk-scan', 'the Ability': '.pk-power', 'the name of the Ability': '.pk-power b', 'the words of the Ability': '.pk-power p', 'the attack': '.pk-strike' };
describe.each(['mouse', 'touch'])('with a %s, the Active is pulled by', (by) => {
  it.each(Object.entries(PARTS))('%s at theirs, and attacks', async (_, sel) => {
    const { mine, theirs } = await sit('fight');
    pull(mine.querySelector(sel)!, theirs, WHERE.theirs, by);
    await waitFor(() => expect(sent).toEqual(['attack|0']));
  });

  it.each(Object.entries(PARTS))('%s to the Bench, and retreats', async (_, sel) => {
    const { mine } = await sit('fight');
    const raikou = document.querySelector<HTMLElement>('.pk-bench[data-who=you] .pk-mon')!;
    pull(mine.querySelector(sel)!, raikou, WHERE.bench, by);
    await waitFor(() => expect(sent).toEqual([`retreat|${raikou.dataset.thing}|c1`]));
  });

  it.each(Object.entries(PARTS))('%s and let go on itself, and nothing happens', async (_, sel) => {
    const { mine } = await sit('fight');
    pull(mine.querySelector(sel)!, mine, [130, 330], by);
    await later(80);
    expect(sent).toEqual([]);
  });
});

describe.each(['mouse', 'touch'])('with a %s, an Ability', (by) => {
  const box = () => document.querySelector('.pk-front[data-who=you] .pk-power')!;
  it('that has no target is pointed out by a press, and used by a second one', async () => {
    await sit('fight');
    const clock = vi.spyOn(performance, 'now').mockReturnValue(performance.now()); // however slow the machine
    press(box(), by);
    press(box(), by); // a double click is one press
    clock.mockRestore();
    await later(400);
    expect(sent).toEqual([]);
    expect(screen.getByText('Use Tandem Unit').closest('button')).toBeTruthy();
    press(box(), by);
    await waitFor(() => expect(sent).toEqual(['ability|c0']));
  });

  it('is used by the big button, or let be by a press elsewhere', async () => {
    await sit('fight');
    press(box(), by);
    const use = await screen.findByText('Use Tandem Unit');
    press(document.querySelector('.pk-front[data-who=foe] .pk-scan')!, by);
    await waitFor(() => expect(screen.queryByText('Use Tandem Unit')).toBeNull());
    expect(use.isConnected).toBe(false);
    press(box(), by);
    fireEvent.click(await screen.findByText('Use Tandem Unit'));
    await waitFor(() => expect(sent).toEqual(['ability|c0']));
  });

  it('stays pointed out when its big button comes up under a mouse that lies on "End turn"', async () => {
    await sit('fight');
    const end = document.querySelector('.t-controls .t-end[data-move]')!;
    press(box(), by);
    await screen.findByText('Use Tandem Unit');
    fireEvent.pointerLeave(end, { pointerType: 'mouse' });
    expect(screen.queryByText('Use Tandem Unit')).toBeTruthy();
  });

  it('that is aimed is pulled onto its target', async () => {
    const { theirs } = await sit('aims');
    pull(box(), theirs, WHERE.theirs, by);
    await waitFor(() => expect(sent).toEqual(['ability|c0|c14']));
  });

  it('that is aimed at theirs only does not keep its Pokémon from the Bench', async () => {
    await sit('aims');
    const ralts = document.querySelector<HTMLElement>('.pk-bench[data-who=you] .pk-mon')!;
    pull(box(), ralts, WHERE.bench, by);
    await screen.findByRole('dialog'); // which Energy pays for it
    expect(sent).toEqual([]);
  });
});

it.each(['mouse', 'touch'])('an attack that was pressed strikes whom is pressed next, wherever on its card that is (%s)', async (by) => {
  const { mine, theirs } = await sit('fight');
  press(mine.querySelector('.pk-strike')!, by);
  const whom = await waitFor(() => { const e = theirs.querySelector<HTMLElement>('.pk-whom'); expect(e).toBeTruthy(); return e!; });
  const sheet = document.head.appendChild(document.createElement('style'));
  sheet.textContent = css;
  const layer = (e: Element) => Number(getComputedStyle(e).zIndex) || 0;
  expect(layer(whom)).toBeGreaterThan(Math.max(...[...whom.parentElement!.children].filter((e) => e !== whom).map(layer))); // once it lay under the attacks' words
  sheet.remove();
  press(whom, by);
  await waitFor(() => expect(sent).toEqual(['attack|0']));
});

it('an attack that does nothing says 0 and why, and nobody is sent into it', async () => {
  const { mine } = await sit('wall');
  expect(mine.querySelector('.pk-force')!.textContent).toBe('0');
  expect(mine.querySelector('.pk-why')!.textContent).toMatch(/^Safeguard/);
  expect(screen.queryByText(/ttack to end your turn|then attack/)).toBeNull();
});

it.each(['mouse', 'touch'])('after a Knock Out a Benched Pokémon is dragged to the front (%s)', async (by) => {
  await sit('fallen');
  const raikou = document.querySelector<HTMLElement>('.pk-bench[data-who=you] .pk-mon')!, front = document.querySelector('.pk-front[data-who=you]')!;
  pull(raikou, front, [400, 300], by);
  await waitFor(() => expect(sent).toEqual([`pick|${raikou.dataset.thing}`]));
});
