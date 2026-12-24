/** Whatever is written over a card, on the great curtain or on the last page, is true of that card: every card, in every way it can be turned up. */
import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { played } from '../../beats';
import type { Step } from '../../types';
import recorded from '../../recorded/scp-shown.json';
import { HEAD } from './Reveal';
import { Story } from './Story';
import type { Scp } from './types';
import { beat, type Shown } from './words';

type Told = { what: string; card?: string | null; worth?: number; behind?: unknown[] } & Record<string, unknown>;
const cards = Object.entries(recorded as unknown as Record<string, { id: string; kind: string; worth: number; ways: Record<string, Told[]> }>);
const HAND = ['h1', 'h2', 'h3', 'h4', 'h5'];
const boards = (name: string, { id, kind, worth }: (typeof cards)[number][1], place: number): [Scp, Scp] => {
  const side = (of: string, hand: string[]) => ({ side: of, hand, hand_size: hand.length, library: 20, money: 9, graveyard: [], table: [], won: [], score: 0 });
  const all = { [id]: { name, kind, worth, art: '' }, ...Object.fromEntries(HAND.map((c) => [c, { name: c, kind: 'job', art: '' }])) };
  const cells = (card: string | null) => [1, 2, 3, 4].map((p) => ({ place: `cell/${p}`, heat: 1, doors: [], card: p === place ? card : null }));
  const of = (card: string | null, run: object | null) => ({ cards: all, you: side('thieves', HAND), foe: side('guards', []), cells: cells(card), office: { place: 'cell/0', heat: 0, doors: [], card: null }, run, turn: 3 }) as unknown as Scp;
  return [of(id, { place: `cell/${place}`, door: null }), of(id, null)];
};

const TRUE_OF: Record<string, (kind: string) => boolean> = {
  Stolen: (kind) => kind === 'monster', 'Locked up': (kind) => kind === 'monster', 'It stays': (kind) => kind === 'monster', 'It slips away': (kind) => kind === 'monster',
  'A lie': (kind) => kind !== 'monster', 'Not a monster': (kind) => kind !== 'monster',
};

it.each(cards.flatMap(([name, card]) => Object.entries(card.ways).map(([way, beats]) => [name, way, card, beats] as const)))('%s, %s: every word over it is true', (name, way, card, beats) => {
  const place = /office/.test(way) ? 0 : 2, [before, after] = boards(name, card, place), won = beats.find((b) => b.what === 'steal' || b.what === 'lock');
  const step = { n: 1, by: 'you', kind: 'run', label: '', source: null, targets: [], undoes: null, beats, board: after } as unknown as Step<Scp>;
  const shown = played(step, before, beat).map((p) => p.beat).filter((b): b is Shown => b.kind === 'reveal');
  expect(shown).toHaveLength(1);
  const { word } = HEAD[shown[0].outcome];
  expect(TRUE_OF[word](card.kind), `"${word}" over ${name}, a ${card.kind}`).toBe(true);
  expect(['Stolen', 'Locked up'].includes(word)).toBe(!!won);
  if (won) expect(shown[0].n).toBe(won.worth);
  if (!beats.some((b) => b.what === 'over')) return;
  // The last page: what stands there still was the last curtain, and not one of "the others".
  const { container } = render(<Story steps={[{ ...step, n: 0, beats: [], board: before }, step]} onRound={() => {}} />);
  expect(container.textContent).not.toMatch(/other curtains|never opened/);
  const line = container.querySelector('.scp-story-one b')?.textContent ?? '';
  expect(/A lie/.test(line)).toBe(card.kind !== 'monster');
  if (/Worth/.test(line)) expect(line).toContain(`Worth ${card.worth}`);
});
