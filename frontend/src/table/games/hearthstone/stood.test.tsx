import { act, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Here, type Play } from '../../here';
import { useStood } from './stood';

const AT: Record<string, number> = { hound: 300, guard: 500 };
const Row = ({ held }: { held: string | null }) => (
  <div className="hs-half" data-who="you"><div className="hs-row">
    {useStood([...['hound', 'guard'].map((id) => ({ id, ghost: false })), ...(held ? [{ id: held, ghost: true }] : [])]).map((m) => <i key={m.id} data-thing={m.id} data-ghost={m.ghost ? '' : undefined} />)}
  </div></div>
);

// 29 December 2026: Stone Breaker was let go at the right end, then their first stone was pressed as its target, far to the left: it stood at the left end.
it('a minion stands where it was let go, also when its target is pressed somewhere else afterwards', () => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) { return { left: AT[this.dataset.thing!] - 50, width: 100 } as DOMRect; });
  const pointer = { current: { x: 0, y: 0, touch: false } }, row = () => [...document.querySelectorAll<HTMLElement>('[data-thing]')].map((e) => e.dataset.thing);
  const on = (hold: object | null, held: string | null) => <Here.Provider value={{ hold, pointer, table: { page: { id: 'm1' } } } as unknown as Play}><Row held={held} /></Here.Provider>;
  const goes = (x: number) => act(() => { pointer.current.x = x; window.dispatchEvent(new Event('pointermove')); });
  const { rerender } = render(on({ source: 'breaker', picked: [] }, 'breaker'));
  goes(100);
  expect(row()).toEqual(['breaker', 'hound', 'guard']);
  goes(700);
  expect(row()).toEqual(['hound', 'guard', 'breaker']);
  rerender(on({ source: 'breaker', picked: ['place:table'] }, 'breaker'));
  goes(100);
  expect(row()).toEqual(['hound', 'guard', 'breaker']);
  vi.restoreAllMocks();
});
