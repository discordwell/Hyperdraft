/** Whoever walks to the front has the wall. The pointer lay where the last blow, or the hand itself, had left it, on whoever stood there: for half a
 * second (theirs) or a whole one (yours) the wall went to him, and back (2026-12-23). */
import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';

beforeAll(async () => { await loadGame('kindling'); }, 30_000);

const form = (name: string) => ({ name, form: name.toLowerCase(), kind: 'creature', size: 'grown', art: '', text: '', health: 10, attacks: [], powers: [], needs: ['ember', 'rain'] });
const being = (name: string, into: string) => ({ ...form(name), size: 'small', health: 6, full_health: 6, lights: [], haunts: [], can_become: [{ form: into, name: into, short_of: ['rain'], ready: false }] });
const side = (front: string, bench: string[]) => ({ candles: 6, front, bench, ghosts: [], hand_size: 1, deck: 9, used: [] });
const board = (who: 'you' | 'foe', walked: boolean) => ({
  turn: 2, whose: who, deciding: 'main', turn_of: who, no_attack_yet: false,
  you: { ...side(walked && who === 'you' ? 'a2' : 'a1', [walked && who === 'you' ? 'a1' : 'a2']), hand: [] }, foe: side(walked && who === 'foe' ? 'b2' : 'b1', [walked && who === 'foe' ? 'b1' : 'b2']),
  cards: { a1: { ...being('Twiglet', 'twinbough'), lights: walked && who === 'you' ? [] : ['ember'] }, a2: being('Sizzle', 'skyfork'), b1: being('Twiglet', 'twinbough'), b2: being('Sizzle', 'skyfork'), twinbough: form('Twinbough'), skyfork: form('Skyfork'), x: { name: 'Temper', kind: 'charm', gives: ['ember'], text: '', art: '' } },
});
type Step = { n: number; [key: string]: unknown };
const step = (n: number, by: string | null, kind: string, more: object): Step => ({ n, by, kind, label: kind, source: null, targets: [], placement: null, beats: [], undoes: null, ...more });
const moves = [
  { id: 'step', label: 'Sizzle to the front', kind: 'step', source: 'a2', placement: 'front' }, { id: 'end', label: 'End turn', kind: 'end_turn', source: null, placement: null },
].map((m) => ({ targets: [], modes: [], x: null, why_not: null, chance: false, attackers: [], blocks: [], ...m }));
const page = (steps: Step[], turn: string) => ({
  id: 'm1', game: 'kindling', level: 'hard', decks: { you: { id: 'orchard', name: 'The Old Orchard' }, foe: { id: 'storm', name: 'Storm in a Jar' } }, last: steps[steps.length - 1].n,
  steps, turn, ask: turn === 'you' ? 'main' : null, moves: turn === 'you' ? moves : [], undo: { can: false, why: '' }, over: null, watch: false, moving: turn, guest: null,
});

let tells: (steps: Step[], turn: string) => void, first: object, moved: object;
beforeEach(() => {
  markIntro('kindling');
  const next = new Promise<object>((then) => { tells = (steps, turn) => then(page(steps, turn)); });
  let looks = 0;
  vi.stubGlobal('fetch', async (url: string) => new Response(JSON.stringify(
    url.endsWith('/preview') ? { ok: true, sure: true, board: board('you', true) } : url.endsWith('/move') ? moved : looks++ ? await next : first)));
});
afterEach(() => vi.unstubAllGlobals());

const HERE = { clientX: 620, clientY: 600, pointerId: 1, pointerType: 'mouse', isPrimary: true, bubbles: true };
/** The pointer goes to whoever stands in front, and lies there. */
function pointsAt(id: string) {
  const el = document.querySelector(`[data-thing=${id}]`)!;
  fireEvent.pointerEnter(el, HERE);
  fireEvent.pointerMove(el, HERE);
}
/** What this side's part of the wall shows, one after another. */
function wall(who: string): string[] {
  const seen: string[] = [], look = () => {
    const now = [...document.querySelectorAll<HTMLElement>(`.kin-wall[data-who=${who}] [data-look]`)].map((e) => e.dataset.look).join(' ');
    if (seen[seen.length - 1] !== now) seen.push(now);
  };
  look();
  new MutationObserver(look).observe(document.body, { childList: true, subtree: true, attributes: true });
  return seen;
}
async function sit(steps: Step[], turn: string) {
  first = page(steps, turn);
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect(document.querySelectorAll('.kin-wall [data-look]')).toHaveLength(2));
}
const time = (ms: number) => act(() => new Promise<void>((then) => { setTimeout(then, ms); }));

it('while they walk: who was fed keeps the wall, though the pointer still lies on the one before him', async () => {
  await sit([step(0, null, 'deal', { board: board('foe', false) }), step(1, 'you', 'attack', { board: board('foe', false) })], 'foe');
  pointsAt('b1');
  const seen = wall('foe');
  tells([
    step(2, 'foe', 'feed', { source: 'x', placement: 'mouth_b2', board: board('foe', false), beats: [{ kind: 'feed', who: 'foe', id: 'x', to: 'b2' }, { kind: 'light', id: 'b2', lights: ['ember'] }] }),
    step(3, 'foe', 'step', { source: 'b2', placement: 'front', board: board('foe', true), beats: [{ kind: 'front', who: 'foe', id: 'b2' }] }),
  ], 'you');
  await waitFor(() => expect(document.querySelector('.kin-being[data-front][data-thing=b2]')).toBeTruthy(), { timeout: 8000 });
  await time(1500);
  expect(seen).toEqual(['twinbough', 'skyfork']);
});

it('when it is your own: from the moment he sets off', async () => {
  await sit([step(0, null, 'deal', { board: board('you', false) })], 'you');
  moved = page([step(1, 'you', 'step', { source: 'a2', placement: 'front', board: board('you', true), beats: [{ kind: 'unlight', id: 'a1', lights: ['ember'] }, { kind: 'front', who: 'you', id: 'a2' }] })], 'you');
  const on = document.querySelector('[data-place=front]')!, a2 = document.querySelector('[data-thing=a2]')!;
  const does = (type: string, el: Element, at: object) => fireEvent(el, new PointerEvent(type, { ...HERE, cancelable: true, button: 0, buttons: 1, ...at }));
  document.elementFromPoint = () => on;
  does('pointerdown', a2, { clientX: 180, clientY: 656 });
  for (const clientX of [260, 400, 560]) does('pointermove', on, { clientX });
  pointsAt('a1');
  const seen = wall('you');
  await time(60);
  does('pointerup', on, {});
  await waitFor(() => expect(document.querySelector('.kin-being[data-front][data-thing=a2]')).toBeTruthy(), { timeout: 4000 });
  await time(1500);
  expect(seen).toEqual(['skyfork']);
});

// "Who begins in front?", "No attack in the first turn" and "Your turn" stood there one over the other before anything was done (2026-12-23).
it('calls your turn out from your second on: in the first you are asked who stands in front', async () => {
  const { banner } = (await loadGame('kindling'))!, call = (more: object) => banner!({ ...board('you', false), ...more });
  expect(call({ deciding: 'open', no_attack_yet: true })).toBeNull();
  expect(call({ no_attack_yet: true })).toBeNull();
  expect(call({})).toBe('Your turn');
});

// "Who comes to the front?" lay on the cups of the shadows one was to compare, and on a phone over all of one (2026-12-24).
it('the question who comes to the front stands on the empty place, and gives way to whoever is shown there', async () => {
  const empty = board('you', false), asks = { ...empty, deciding: 'promote', you: { ...empty.you, front: null } };
  first = { ...page([step(0, null, 'deal', { board: board('you', false) }), step(1, 'foe', 'attack', { board: asks })], 'you'), moves: [{ ...moves[0], id: 'promote:a2', kind: 'promote' }], ask: 'promote' };
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  const asked = await waitFor(() => { const e = document.querySelector<HTMLElement>('.kin-asks')!; expect(e).toBeTruthy(); return e; }, { timeout: 8000 });
  expect(asked.textContent).toBe('Who comes to the front?');
  const left = document.querySelector<HTMLElement>('[data-place=front]')?.style.left ?? '';
  expect([asked.style.left, asked.dataset.holding]).toEqual([left, undefined]);
  fireEvent.pointerDown(document.querySelector('[data-thing=a2]')!, HERE);
  fireEvent.pointerMove(document, { ...HERE, clientX: 700 });
  await waitFor(() => expect(asked.dataset.holding).toBe(''));
});
