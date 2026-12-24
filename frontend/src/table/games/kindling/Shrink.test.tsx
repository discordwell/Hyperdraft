/** Nobody's blow makes smaller whom it strikes, and may fell it: what burns then is the one it has become, as its ghost is. (It burnt as the large one it no longer was, 2026-12-24.) */
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';

beforeAll(async () => {
  Element.prototype.animate = () => ({ cancel: () => {}, finished: new Promise(() => {}), ready: Promise.resolve() }) as unknown as Animation;
  for (const side of ['offsetWidth', 'offsetHeight']) Object.defineProperty(HTMLElement.prototype, side, { configurable: true, get: () => 100 });
  await loadGame('kindling');
}, 30_000);
beforeEach(() => markIntro('kindling'));
afterEach(() => vi.unstubAllGlobals());

const being = (form: string, size: string, health: number) => ({ name: form, form, kind: 'creature', size, art: '', text: '', health, full_health: 10, lights: [], haunts: [], can_become: [], attacks: [{ name: 'Forget', damage: 6, n: 6, cost: 0 }], powers: [] });
const side = (front: string | null, ghosts: string[] = []) => ({ candles: 5, front, bench: [], ghosts, hand_size: 0, deck: 9, used: [] });
const board = (foe: object, b1: object) => ({ turn: 5, whose: 'you', turn_of: 'you', deciding: 'main', no_attack_yet: false, you: { ...side('a1'), hand: [] }, foe, cards: { a1: being('nobody', 'vast', 11), b1 } });
const step = (n: number, kind: string, on: object, more: object = {}) => ({ n, by: null, kind, label: kind, source: null, targets: [], placement: null, beats: [], undoes: null, board: on, ...more });

it('burns as the small one', async () => {
  const steps = [step(0, 'deal', board(side('b1'), being('rustguard', 'grown', 10))), step(1, 'attack', board({ ...side(null, ['b1']), candles: 4 }, { ...being('mossling', 'small', 0), kind: 'ghost', gives: ['leaf'] }), {
    by: 'you', source: 'a1', targets: ['b1'], beats: [{ kind: 'attack', who: 'you', id: 'a1', on: 'b1', n: 0 }, { kind: 'hurt', id: 'b1', n: 6, by: 'a1' }, { kind: 'shrink', id: 'b1', form: 'mossling' }, { kind: 'fall', who: 'foe', id: 'b1', form: 'mossling' }, { kind: 'candles', who: 'foe', n: 1, left: 4 }] })];
  let comes = () => {};
  const come = new Promise<void>((then) => (comes = then));
  vi.stubGlobal('fetch', async (url: string) => {
    const more = !url.includes('since=-1');
    if (more) await come;
    return new Response(JSON.stringify({ id: 'm1', game: 'kindling', level: 'hard', decks: { you: { id: 'thieves', name: 'A' }, foe: { id: 'fen', name: 'B' } }, last: more ? 1 : 0, steps: more ? steps.slice(1) : steps.slice(0, 1), turn: more ? 'you' : 'foe', ask: null, moves: [], undo: { can: false, why: '' }, over: null, watch: false, moving: more ? null : 'foe', guest: null }));
  });
  const burnt = new Set<string>();
  new MutationObserver(() => document.querySelectorAll('.kin-ash[data-burns] img').forEach((e) => burnt.add(/(\w+)(-\w+)?\.webp/.exec((e as HTMLImageElement).src)![1]))).observe(document.body, { childList: true, subtree: true, attributes: true });
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect(document.querySelector('[data-thing=b1]')).toBeTruthy(), { timeout: 9000 });
  comes();
  await waitFor(() => expect(burnt.size).toBeGreaterThan(0), { timeout: 9000 }); // its picture, which is noted a moment after the ash stands there
  expect([...burnt]).toEqual(['mossling']);
}, 30_000);
