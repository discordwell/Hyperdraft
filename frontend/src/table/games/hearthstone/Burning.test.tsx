/** The door is shown when it stands: the frame waits for whatever says `data-arriving` (`stands` in turning.ts), and asks as the page is put up. */
import { act, render } from '@testing-library/react';
import { useLayoutEffect } from 'react';
import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

/** Asks as the frame's cover does, which is put up with the door. */
let asPutUp: boolean | null = null;
function Asks() {
  useLayoutEffect(() => { asPutUp ??= document.querySelector('[data-arriving]') !== null; }, []);
  return null;
}
const deck = (id: string) => ({ id, name: id, line: '', side: null, art: `/api/pic/card/beyond/kamigawa/${id}.png` });
async function door(seats: boolean) {
  const { DeckWindow, DoorWindow } = await import('./Burning');
  const seat = (id: string) => <div className="t-seat"><div className="t-seat-face"><DeckWindow deck={deck(id)} /></div><button type="button" className="t-seat-deck"><DeckWindow deck={deck(id)} /></button></div>;
  return render(<main className="t-door"><div className="t-door-picture"><DoorWindow you="warrior" foe="rogue" /></div>{seats && <>{seat('warrior')}{seat('rogue')}</>}<Asks /></main>).container;
}

it('says that it is arriving from the first moment until its wall, its name and both great windows are painted', async () => {
  const asked: { job: { what: string }; paint: () => void }[] = [];
  vi.stubGlobal('Worker', class { onmessage?: (e: unknown) => void; postMessage({ n, job }: { n: number; job: { what: string } }) { asked.push({ job, paint: () => this.onmessage?.({ data: { n, out: { on: { width: 0, height: 0 } } } }) }); } });
  vi.stubGlobal('OffscreenCanvas', class {});
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, right: 100, bottom: 150, width: 100, height: 150, x: 0, y: 0, toJSON: () => '' });
  const page = await door(true), arrives = () => page.querySelector('[data-arriving]') !== null;
  expect(asPutUp).toBe(true);
  let stood = false; // nor does the shelf open onto it before
  void (await import('../../../turning')).stands(true).then(() => { stood = true; });
  const painted: string[] = [];
  while (arrives()) {
    await act(async () => { await Promise.resolve(); });
    expect(stood).toBe(false);
    const next = asked.shift();
    if (!next) break;
    painted.push(next.job.what);
    await act(async () => next.paint());
  }
  expect(arrives()).toBe(false);
  await vi.waitFor(() => expect(stood).toBe(true));
  expect(painted).toEqual(expect.arrayContaining(['room', 'words', 'pane', 'figure']));
  expect(painted.filter((what) => what === 'pane')).toHaveLength(2); // the great ones go before the little ones
  vi.restoreAllMocks();
});

// Behind the way back out of the wiki there was a dark square (2026-12-24).
it('puts up both windows also where nothing stands round it, as in the wiki, and is not waited for there', async () => {
  const asked: string[] = [];
  vi.stubGlobal('Worker', class { onmessage?: (e: unknown) => void; postMessage({ n, job }: { n: number; job: { what: string } }) { asked.push(job.what); queueMicrotask(() => this.onmessage?.({ data: { n, out: { on: { width: 0, height: 0 } } } })); } });
  vi.stubGlobal('OffscreenCanvas', class {});
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, right: 100, bottom: 150, width: 100, height: 150, x: 0, y: 0, toJSON: () => '' });
  (await import('../../ahead')).bringGames([{ id: 'hearthstone', decks: [deck('warrior'), deck('rogue')] }] as never);
  const page = await door(false);
  expect(page.querySelector('[data-arriving]')).toBeNull();
  await vi.waitFor(() => expect(page.querySelectorAll('.t-seat-face canvas')).not.toHaveLength(0));
  expect(asked).toContain('room');
  expect(asked.filter((what) => what === 'pane')).toHaveLength(2);
  vi.restoreAllMocks();
});
