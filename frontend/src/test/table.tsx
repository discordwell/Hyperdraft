/**
 * A small game at the table, for the page's tests: a server that answers what a test gives it, a pointer, and a clock that goes only when a
 * test lets it, so that nothing hangs on how busy the machine is (two of these tests cost a build on 24 December 2026).
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Profiler, type ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, vi } from 'vitest';
import MatchPage from '../table/Match';
import { Controls, Hand, Place, Stat, Thing, usePlay } from '../table/kit';
import { markIntro } from '../table/memory';
import { defineGame, loadGame, type GameModule } from '../table/module';
import type { Beat, Board, Move, Page, Preview, Step } from '../table/types';

// So this file is the first that a test imports of the page.
vi.mock('../table/module', async (real) => ({ ...(await real<object>()), loadGame: vi.fn() }));

export function Small() {
  const { zone } = usePlay();
  return (
    <div>
      {zone('foe.units').map((u) => <Thing key={u.id} id={u.id}><Stat of={`${u.id}.health`} /></Thing>)}
      <Stat of="foe.life" className="foe-life" />
      <Place name="field" theirs="den" label="Your field">{zone('you.units').map((u) => <Thing key={u.id} id={u.id} ghost={u.ghost} />)}</Place>
      <Place theirs="field" label="Their field" />
      <Hand />
      <Place name="fire" exact />
      <Place name="kiln" exact asks />
      <Place name="tray" exact meant />
      <Controls />
    </div>
  );
}
export const small = defineGame({
  id: 'small', name: 'Small', line: '', theme: {}, Board: Small, Face: ({ card }) => <i>{card?.name}</i>, yesWord: (move) => move.label,
  intro: [{ title: '1', text: '', picture: null }, { title: '2', text: '', picture: null }],
});
/** The game of this test, where it is another than the small one in something. */
export const plays = (more: object): void => void vi.mocked(loadGame).mockResolvedValue({ ...small, ...more } as unknown as GameModule);

export const CARDS: Board['cards'] = {
  bolt: { name: 'Bolt' }, rock: { name: 'Rock' }, owl: { name: 'Owl' }, imp: { name: 'Imp', health: 2 }, orc: { name: 'Orc', health: 2 }, cub: { name: 'Cub', health: 2 },
};
export const board = (more: object = {}, foe: object = {}): Board => ({ turn: 3, you: { hand: ['bolt', 'rock'] }, foe: { life: 9, units: ['imp'], ...foe }, cards: CARDS, ...more });
export const move = (id: string, more: Partial<Move> = {}): Move => ({
  id, label: id, kind: 'play', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more,
});
/** The Bolt goes for the Imp, the Rock is too dear, and the turn can be ended. */
export const HIT = move('hit', { source: 'bolt', targets: ['imp'] }), DEAR = move('rock', { source: 'rock', why_not: 'Needs 3 mana' }), END = move('end', { kind: 'end_turn' });
/** The Rock can be played, and asks for nothing. */
export const ROCK = move('rock', { source: 'rock' });
export const step = (n: number, of: Board = board(), more: Partial<Step> = {}): Step => ({
  n, by: n ? 'you' : null, kind: n ? 'play' : 'deal', label: `step ${n}`, source: null, targets: [], placement: null, board: of, beats: [], undoes: null, ...more,
});
export const page = (steps: Step[], moves: Move[] = [HIT, DEAR, END], more: Partial<Page> = {}): Page => ({
  id: 'm1', game: 'small', level: 'hard', decks: { you: { id: 'a', name: 'Alpha' }, foe: { id: 'b', name: 'Beta' } }, last: steps.at(-1)?.n ?? 0,
  steps, turn: 'you', ask: 'main', moves, undo: { can: false, why: 'Nothing to undo' }, over: null, watch: false, moving: 'you', guest: null, ...more,
});
/** Beats as a game's own reading gives them. */
export const beats = (...all: object[]): Beat[] => all as unknown as Beat[];
export const told = { beat: (raw: unknown) => raw as Beat };

type Body = { move?: string; line?: string[] };
/** The server: `match` is what the page is given when it opens, `moved` the answer to a move; a number is a refusal of that status. */
export const server = {
  match: page([step(0)]) as Page | number,
  moved: page([]) as Page | number | ((move: string, nth: number) => object | number),
  preview: { ok: true, sure: true, board: board() } as Preview | ((move: string) => object),
  undone: page([]) as Page | ((nth: number) => Page),
  again: {} as object,
  /** The answer to whoever opens a match, and the games there are. */
  opened: page([]),
  games: [] as object[],
  /** What a wiki has to say. */
  wiki: {} as object,
  /** What it says of the turn that cost a lost match, and how often it was asked. */
  dearest: { ready: true, look: null } as object,
  asked: 0,
  /** What it tells whoever looks at the match after the step before. */
  comes: [] as Page[],
  /** What reached it, and the moves whose request never did. */
  sent: [] as { path: string; body: Body }[],
  lost: [] as string[],
  /** While these are there, no move is answered, or no look; `down`: no request is. */
  holds: null as Promise<void> | null,
  looks: null as Promise<void> | null,
  down: false,
  /** Of the page as it knows the match. */
  told: page([]),
};
export const made = (): string[] => server.sent.filter((s) => s.path === '/move').map((s) => s.body.move!);
export const looked = (): string[] => server.sent.filter((s) => s.path === '/preview').map((s) => s.body.move!);
/** From now on every answer to a move waits until it is let through by the function this gives. */
export function holding(): () => Promise<void> {
  let go = () => {};
  const next = () => { server.holds = new Promise((ready) => { go = ready; }); };
  next();
  return () => {
    const now = go;
    next();
    return act(async () => now());
  };
}
const answer = (body: unknown, status = 200) => ({ ok: status === 200, status, json: async () => structuredClone(body) });

/** Before each test: a new table. */
export function laid(): void {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'] });
  vi.stubGlobal('jest', { advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms) }); // `findBy…` and `waitFor` let this clock go on by themselves
  localStorage.clear();
  markIntro('small');
  plays({});
  const last = page([step(1, board({}, { units: [] }))], [END]);
  Object.assign(server, {
    match: page([step(0)]), moved: last, preview: { ok: true, sure: true, board: board({}, { units: [] }) }, undone: page([step(2)]), opened: page([step(0)]), again: page([step(0)], undefined, { id: 'm2' }),
    dearest: { ready: true, look: null }, asked: 0, comes: [], sent: [], lost: [], holds: null, looks: null, down: false,
  });
  const tell = (says: Page | object | number) => (typeof says === 'number' ? answer({ detail: 'This match is over and gone.' }, says) : answer(server.told = says as Page));
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const path = url.replace(/^\/api\/table(\/[^/?]+)?/, '').replace(/\?.*/, ''), body = JSON.parse((init?.body as string | undefined) ?? '{}') as Body;
    if (server.down) {
      if (path === '/move') server.lost.push(body.move!);
      throw new TypeError('no network');
    }
    if (url.startsWith('/api/wiki/')) return answer(server.wiki);
    if (url.startsWith('/api/table/games')) return answer({ games: server.games });
    if (path === '/dearest') {
      server.asked++;
      return answer(server.dearest);
    }
    if (init?.method !== 'POST') {
      const since = Number(/since=(-?\d+)/.exec(url)![1]), { looks, told } = server, news = () => server.comes.find((p) => p.last > since);
      if (since < 0) return tell(server.match);
      while (!news() && (told.turn !== 'you' || told.guest?.name === null)) {
        await new Promise((soon) => { setTimeout(soon, 50); });
        if (init?.signal?.aborted) throw new DOMException('gone', 'AbortError');
      }
      const says = news() ?? { ...told, steps: [] };
      await looks;
      return tell(says);
    }
    server.sent.push({ path, body });
    if (path === '/preview') return answer(typeof server.preview === 'function' ? server.preview(body.move!) : server.preview);
    if (path === '/again') return answer(server.again);
    if (path === '') return tell(server.opened);
    const { moved, undone } = server;
    const says = path !== '/undo' ? (typeof moved === 'function' ? moved(body.move!, made().length) : moved) : typeof undone === 'function' ? undone(server.sent.filter((s) => s.path === path).length) : undone;
    await server.holds;
    return tell(says);
  });
}
/** After each test. */
export async function cleared(): Promise<void> {
  vi.useRealTimers();
  await new Promise((done) => { setTimeout(done); }); // a `waitFor` that failed is still at its last look, and the next test would never be drawn
  cleanup(); // while the server is still this test's
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Reflect.deleteProperty(document, 'elementsFromPoint');
  drawn = null;
}

/** Time goes by, in small steps: what React does after one timer may set the next. */
export async function later(ms = 400): Promise<void> {
  for (let left = ms; left > 0; left -= 50) await act(async () => { await vi.advanceTimersByTimeAsync(Math.min(50, left)); });
}
/** Told of every picture there is of the page. */
let drawn: (() => void) | null = null;
export const eachPicture = (look: () => void): void => { drawn = look; look(); };

export function open(at: string | string[] = '/play/m1', more: ReactNode = null) {
  return render(
    <Profiler id="page" onRender={() => drawn?.()}><MemoryRouter initialEntries={[at].flat()}>
      <Routes>{more}<Route path="/play/:matchId" element={<MatchPage />} /><Route path="*" element={<p>elsewhere</p>} /></Routes>
    </MemoryRouter></Profiler>,
  );
}
/** The match is open, and has stood long enough that no button is new. */
export async function sit(ready = 'bolt') {
  const seen = open();
  await waitFor(() => expect(can(ready)).toBeDefined());
  await later();
  return seen;
}
/** A card or a unit where it stands, by its id: what is read of it has its name as well. */
export const thing = (id: string): HTMLElement | null => document.querySelector(`[data-thing=${id}]`);
export const el = (id: string): HTMLElement => { const at = thing(id); if (!at) throw new Error(`no ${id} on the page`); return at; };
export const place = (name: string): HTMLElement => document.querySelector(`[data-place=${name}]`)!;
export const table = (): HTMLElement => document.querySelector('.t-board')!;
export const can = (id: string): string | undefined => thing(id)?.dataset.can;
export const held = (id: string): string | undefined => thing(id)?.dataset.held;
export const button = (name: string | RegExp): HTMLElement => screen.getByRole('button', { name });
export const note = (): string | undefined => document.querySelector('.t-note')?.textContent ?? undefined;
export const lies = (at: Element, left: number, top: number, width: number, height: number): void => { at.getBoundingClientRect = () => new DOMRect(left, top, width, height); };

export type By = 'mouse' | 'touch';
/** The page asks what lies under a point: here it is whatever the test says. */
export const under = (at: Element): void => { document.elementFromPoint = () => at; };
/** `ago`: how long the page is behind with hearing of it. */
export function point(type: string, on: Element | Window, x: number, y: number, by: By = 'mouse', pointerId = 1, ago = 0): void {
  const e = new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerType: by, pointerId });
  Object.defineProperty(e, 'timeStamp', { value: performance.now() - ago });
  fireEvent(on, e);
}
/** One press on it, down and up, with the click that follows. */
export function press(on: Element, by: By = 'mouse', x = 30, y = 200): void {
  under(on);
  point('pointerdown', on, x, y, by);
  point('pointerup', on, x, y, by);
  fireEvent.click(on, { detail: 1, clientX: x, clientY: y });
}
/** Taken up and held over something, from (30, 300) in the hand up to (300, 100). */
export function pull(from: Element, over: Element, by: By = 'mouse', to: [number, number] = [300, 100]): void {
  under(from);
  point('pointerdown', from, 30, 300, by);
  point('pointermove', window, 30, 260, by);
  under(over);
  point('pointermove', window, ...to, by);
}
export const letGo = (by: By = 'mouse', at: [number, number] = [300, 100]): void => point('pointerup', window, ...at, by);
export function drag(from: Element, to: Element, by: By = 'mouse', at?: [number, number]): void {
  pull(from, to, by, at);
  letGo(by, at);
}
export const escape = (): void => void fireEvent.keyDown(window, { key: 'Escape' });
