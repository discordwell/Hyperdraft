import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import { HowToBlock } from './Board';

beforeEach(() => localStorage.clear());
afterEach(cleanup);

const said = () => document.querySelector('.fi-say')?.textContent ?? null;
const at = (phase: string) => (
  <Here.Provider value={{ board: { phase, attack: { line: ['swan'], blocks: {} }, cards: {} }, table: { yours: true }, hold: null } as unknown as Play}><HowToBlock /></Here.Provider>
);

it('says how one blocks at the first attack, and never again', () => {
  const { rerender, unmount } = render(at('block'));
  expect(said()).toMatch(/block/);
  rerender(at('main'));
  expect(said()).toBeNull();
  rerender(at('block'));
  expect(said()).toBeNull();
  unmount();
  render(at('block')); // in the next match
  expect(said()).toBeNull();
});
