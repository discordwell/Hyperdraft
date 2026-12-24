import { expect, it } from 'vitest';
import { fades } from './fades';
import type { Clankers } from './types';

type R = { power: number; body: number; parts?: string[] };
const board = (you: Record<string, R>, yard: string[] = []): Clankers => ({
  you: { robots: Object.keys(you) }, foe: { robots: [] }, yard,
  cards: { gun: { power: 6, body: 3 }, drone: { power: 1, body: 2 }, ...Object.fromEntries(Object.entries(you).map(([id, r]) => [id, { parts: [], ...r }])) },
}) as unknown as Clankers;

// A red -2 sprang from each of their six robots as the turn began, and nobody had hit them (the critic, 2026-12-23).
it('a bonus that has run out, or whose giver is gone, is no loss', () => {
  const was = board({ a: { power: 3, body: 4 }, hum: { power: 2, body: 5 } });
  expect(fades(was, board({ a: { power: 1, body: 4 }, hum: { power: 2, body: 5 } }), 'a', 'power')).toBe(true);
  expect(fades(was, board({ a: { power: 2, body: 4 } }), 'a', 'power')).toBe(true);
  expect(fades(was, board({ a: { power: 5, body: 4 }, hum: { power: 2, body: 5 } }), 'a', 'power')).toBe(false);
});

it('nor is what a part took along to another robot, or on its own feet; what was shot off, or hit, is one', () => {
  const was = board({ a: { power: 8, body: 9, parts: ['gun', 'drone'] }, b: { power: 1, body: 1 } });
  const moved = board({ a: { power: 2, body: 6, parts: ['drone'] }, b: { power: 7, body: 4, parts: ['gun'] } }), down = board({ a: { power: 7, body: 7, parts: ['gun'] }, b: { power: 1, body: 1 }, drone: { power: 1, body: 2 } });
  const shot = board({ a: { power: 2, body: 6, parts: ['drone'] }, b: { power: 1, body: 1 } }, ['gun']), hit = board({ a: { power: 2, body: 5, parts: ['drone'] }, b: { power: 7, body: 4, parts: ['gun'] } });
  for (const of of ['power', 'body'] as const) {
    expect(fades(was, moved, 'a', of)).toBe(true);
    expect(fades(was, down, 'a', of)).toBe(true);
    expect(fades(was, shot, 'a', of)).toBe(false);
  }
  expect(fades(was, hit, 'a', 'body')).toBe(false);
});
