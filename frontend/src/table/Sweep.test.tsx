// @ts-nocheck
import { appendFileSync, readFileSync, readdirSync } from 'node:fs';
import { cleanup, render, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import MatchPage from './Match';
import { markIntro } from './memory';
vi.mock('./games/depths/scene/stage', () => ({ Stage: class { start() {} stop() {} set() {} follow() {} settle() {} raise() {} carry() {} lands() {} darkIn() { return 0; } foresee() {} berth() { return null; } where() { return null; } no() {} tipAt() { return null; } } }));
const from = process.env.BOARDS!, files = readdirSync(from).filter((f) => f.startsWith(process.env.FILE!)), EVERY = Number(process.env.EVERY ?? 1);
it.each(files)('%s', async (file) => {
  const page = JSON.parse(readFileSync(`${from}/${file}`, 'utf8'));
  let threw = null, drawn = 0, none = 0;
  console.error = (...all) => { const e = all.find((one) => one instanceof Error); if (e) threw ??= `${e.message} @ ${String(e.stack).split('\n').find((l) => l.includes('src/table')) ?? ''}`; };
  console.warn = () => {};
  window.addEventListener('error', (e) => { threw ??= `${e.message} @ ${String(e.error?.stack).split('\n').find((l) => l.includes('src/table')) ?? ''}`; e.preventDefault(); });
  const n = page.steps.length, wrong = [];
  for (let k = 1; k < n; k++) {
    if (k % EVERY && k < n - 4) continue;
    const now = JSON.stringify({ ...page, id: `m${k}`, steps: [{ ...page.steps[k - 1], n: 0, undoes: null }, { ...page.steps[k], n: 1, undoes: null }], last: 1, ...(k < n - 1 ? { over: null, turn: 'foe', moves: [] } : {}) });
    globalThis.fetch = async () => new Response(now);
    markIntro(page.game);
    threw = null; const t0 = Date.now(); appendFileSync('/tmp/sweep.steps', `${file} ${k}\n`);
    render(<MemoryRouter initialEntries={[`/play/m${k}`]}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
    for (let i = 0; i < 100 && !document.querySelector('.t-board') && !threw; i++) await act(() => new Promise((r) => { setTimeout(r, 10); }));
    await act(() => new Promise((r) => { setTimeout(r, 30); }));
    if (threw) wrong.push(`${file} step ${k} of ${n} (${page.steps[k].label}): ${threw}`.slice(0, 500));
    else if (!document.querySelector('.t-board')) none++;
    else drawn++;
    appendFileSync('/tmp/sweep.steps', `   ${Date.now() - t0} ms ${threw ?? ''}\n`); cleanup();
    localStorage.clear();
  }
  appendFileSync(process.env.OUT!, `${file}: ${drawn} drawn, ${none} did not come, ${wrong.length} threw\n${[...new Set(wrong)].slice(0, 6).map((w) => `  ${w}\n`).join('')}`);
}, 900_000);
