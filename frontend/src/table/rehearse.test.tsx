/** A door that workers paint is painted while its box on the shelf is pointed at (`rehearse.tsx`), and opened it asks for nothing of that again. */
import { act, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { Door } from './Door';
import { loadGame } from './module';
import { rehearse } from './rehearse';
import type { GameOnTable } from './types';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const deck = (id: string) => ({ id, name: id, line: '', side: null, art: `/api/pic/card/beyond/kamigawa/${id}.png` });

// The shelf stood still for 0.4 to 1.4 s after the press, until Nine Fires' wall was painted (2026-12-24).
it("paints Nine Fires' door before it is opened, nothing of it is seen, and nothing is painted twice", async () => {
  const asked: string[] = [];
  vi.stubGlobal('Worker', class { onmessage?: (e: unknown) => void; postMessage({ n, job }: { n: number; job: { what: string } }) { asked.push(JSON.stringify(job)); queueMicrotask(() => this.onmessage?.({ data: { n, out: { on: { width: 0, height: 0 } } } })); } });
  vi.stubGlobal('OffscreenCanvas', class {});
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, right: 100, bottom: 150, width: 100, height: 150, x: 0, y: 0, toJSON: () => '' });
  const game = (await loadGame('hearthstone'))!, served = { id: 'hearthstone', name: 'Nine Fires', decks: [deck('warrior'), deck('rogue')], levels: ['regular', 'hard'], first: { you: 'warrior', foe: 'rogue' } } as unknown as GameOnTable;
  vi.useFakeTimers();
  const ahead = rehearse(game, served);
  for (let ms = 0; ms < 5000 && !document.querySelector('.t-door'); ms += 16) await vi.advanceTimersByTimeAsync(16);
  expect(document.querySelector<HTMLElement>('.t-door')!.closest<HTMLElement>('[style*=visibility]')!.style.visibility).toBe('hidden');
  await vi.advanceTimersByTimeAsync(3000);
  await ahead;
  expect(document.querySelector('.t-door')).toBeNull();
  expect(asked.length).toBeGreaterThan(3);
  const before = new Set(asked);
  render(<MemoryRouter><div className="t-table" data-game="hearthstone"><Door game={game} served={served} /></div></MemoryRouter>);
  expect(document.querySelector('[data-arriving]')).toBeNull(); // the page that is turned to it need not wait
  await act(() => vi.advanceTimersByTimeAsync(200));
  expect(asked.slice(before.size).filter((job) => before.has(job))).toEqual([]);
});
