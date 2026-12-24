import { readFileSync, readdirSync } from 'node:fs';
import { cleanup, render, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import MatchPage from './Match';
import { markIntro } from './memory';
import type { Page } from './types';
const from = process.env.BOARDS!, games = process.env.GAMES!.split(',');
const files = readdirSync(from).filter((f) => games.some((g) => f.startsWith(`${g}-`)));
beforeEach(() => localStorage.clear());
it.each(files)('%s', async (file) => {
  const page = JSON.parse(readFileSync(`${from}/${file}`, 'utf8')) as Page, wrong: string[] = [];
  const said = vi.spyOn(console, 'error').mockImplementation(() => {});
  const n = page.steps.length, EVERY = Number(process.env.EVERY ?? 4);
  for (let k = 0; k < n; k++) {
    if (k % EVERY && k < n - 8) continue;
    const now = { ...page, steps: page.steps.slice(0, k + 1), last: k, ...(k < n - 1 ? { over: null, turn: 'foe', moves: [] } : {}) };
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify(now)));
    markIntro(page.game);
    said.mockClear();
    render(<MemoryRouter initialEntries={[`/play/${page.id}`]}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
    for (let i = 0; i < 40 && !document.querySelector('[data-thing], .t-strip') && !/tripped/.test(document.body.textContent!); i++) await act(() => new Promise((r) => { setTimeout(r, 25); }));
    if (/tripped/.test(document.body.textContent!)) wrong.push(`step ${k} of ${n}, turn ${page.steps[k].board.turn}: ${String(said.mock.calls.flat().find((c) => c instanceof Error) ?? said.mock.calls[0]?.[0]).slice(0, 200)}`);
    else if (!document.querySelector('[data-thing]')) wrong.push(`step ${k} of ${n}: no board came`);
    cleanup();
  }
  expect(wrong).toEqual([]);
}, 600_000);
