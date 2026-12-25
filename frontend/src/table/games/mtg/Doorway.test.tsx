/** On a full machine the door opened on a dark ground, and its creatures got their edge a second later: nine pictures for the first match were woven before them (2026-12-25). */
import { act, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { Deck } from '../../types';

afterEach(() => vi.unstubAllGlobals());

it('weaves its cloth and both its creatures before anything for later, and is arriving until they are there', async () => {
  const asked: { art?: string; paint: () => void }[] = [];
  vi.stubGlobal('Worker', class { onmessage?: (e: unknown) => void; postMessage({ n, job }: { n: number; job: { what: string; art?: string } }) { asked.push({ art: job.art ?? job.what, paint: () => this.onmessage?.({ data: { n, out: { on: { width: 0, height: 0 } } } }) }); } });
  vi.stubGlobal('OffscreenCanvas', class {});
  const { Door, DeckStands } = await import('./Doorway'), you = 'mono_red_netdeck', foe = 'azorius_simulacrum_netdeck', deck = (id: string) => ({ id, name: id }) as Deck;
  const { container } = render(<main className="t-door"><Door you={you} foe={foe} /><DeckStands deck={deck(you)} shown={null} yours /><DeckStands deck={deck(foe)} shown={null} yours={false} /></main>);
  const arrives = () => container.querySelector('[data-arriving=unseen]') !== null, woven: string[] = [];
  expect(arrives()).toBe(true);
  while (arrives()) {
    const next = asked.shift();
    if (!next) break;
    woven.push(next.art!);
    await act(async () => next.paint());
  }
  expect(arrives()).toBe(false);
  expect(woven[0]).toBe('ground');
  expect(new Set(woven).size).toBe(3); // the cloth, and a creature on either side
  await vi.waitFor(() => expect(asked.length).toBeGreaterThan(0)); // and then what is for later
});
