import { fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Here, type Play } from '../here';
import type { Beat, Board, Move, Step } from '../types';
import { Choice } from './Choice';
import { fromNow, Motion, type Blow } from './motion';
import { swingOf } from './strike';

const said: { voice: string; after: number }[] = [];
vi.mock('../audio', async (real) => ({ ...(await real<object>()), say: (voice: string, { after = 0 } = {}) => void said.push({ voice, after }) }));

afterEach(() => vi.restoreAllMocks());

/** The critic, 2026-12-23, of seven games: the cards of the first hand lay there in the first picture, and were heard being dealt half a second later. */
describe('the first hand', () => {
  const HAND = ['a', 'b', 'c', 'd', 'e'];
  /** A table with a hand and a deck at 900; `ways`: what was set moving, `said`: what was heard. */
  function table({ first = HAND, itself = false, begins = true, opening = undefined as number | undefined } = {}) {
    const things = new Map<string, HTMLElement>(), ways: { id: string; from: unknown; delay: number; ends: number; finish: () => void }[] = [], deals: boolean[] = [];
    const board = (hand: string[]) => ({ turn: 0, you: { hand, deck: 9 }, foe: {}, cards: Object.fromEntries(HAND.concat('f', 'g', 'h', 'i', 'j').map((id) => [id, { name: id }])) }) as unknown as Board;
    const place = (key: string, left: number) => (el: HTMLElement | null) => {
      if (!el) return void things.delete(key);
      things.set(key, el);
      el.getBoundingClientRect = () => new DOMRect(left, 0, 100, 140);
      el.animate = ((frames: Keyframe[], { delay = 0, duration }: { delay?: number; duration: number }) => {
        const way = { id: key, from: frames[1]?.translate, delay, ends: delay + duration, finish: vi.fn() };
        ways.push(way);
        return way;
      }) as unknown as typeof el.animate;
    };
    const steps = [{ n: begins ? 0 : 6, kind: 'deal', by: null, source: null, targets: [], placement: null, beats: [], board: board(first) }] as unknown as Step[];
    const page = (covered: boolean, { hand = first, hold = null as string | null } = {}) => {
      const n = hand === first ? 0 : 1, now = n ? board(hand) : steps[0].board, step = { ...steps[0], n: steps[0].n + n, board: now } as Step;
      const play = { game: { Face: () => null, dealsItself: itself, opening }, table: { step, steps, beat: null }, board: now, hold: hold && { source: hold }, landed: { current: null }, keys: () => things.keys(), el: (key: string) => things.get(key) ?? null } as unknown as Play;
      return (
        <Here.Provider value={play}>
          <div className="t-play"><i ref={place('zone:board', 0)} /><i ref={place('zone:you.deck', 900)} />{hand.map((id, i) => <i key={id} ref={place(`thing:${id}`, 100 * i)} />)}</div>
          <Motion covered={covered} onDeals={(on) => void deals.push(on)} />
        </Here.Provider>
      );
    };
    const view = render(page(true));
    return { view, page, ways, deals, waits: () => view.container.querySelector<HTMLElement>('.t-play')!.dataset.deals !== undefined };
  }
  beforeEach(() => {
    said.length = 0;
    HTMLElement.prototype.animate = (() => ({})) as unknown as typeof HTMLElement.prototype.animate; // a browser that can move things
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] });
  });
  afterEach(() => {
    vi.useRealTimers();
    delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
  });

  it('waits in the deck until the board is seen, then comes a card at a time, each heard as it lies down', () => {
    const { view, page, ways, deals, waits } = table();
    expect([waits(), ways.length, deals]).toEqual([true, 0, [true]]);
    view.rerender(page(false));
    vi.advanceTimersByTime(20);
    expect(waits()).toBe(false);
    expect(ways.map(({ id }) => id)).toEqual(HAND.map((id) => `thing:${id}`));
    const ends = ways.map((way) => way.ends);
    expect(ends).toEqual([...ends].sort((a, b) => a - b));
    expect(new Set(ends).size).toBe(HAND.length);
    expect(ends[4]).toBeLessThanOrEqual(900);
    expect(said.map(({ voice }) => voice)).toEqual(HAND.map(() => 'dealt'));
    said.forEach(({ after }, i) => expect(ends[i] - after * 1000).toBeCloseTo(50));
    vi.advanceTimersByTime(900);
    expect(deals).toEqual([true, false]);
  });

  it('is in nobody’s way: whoever takes a card up has it, and the match goes on', () => {
    const { view, page, ways, deals } = table();
    view.rerender(page(false));
    vi.advanceTimersByTime(20);
    view.rerender(page(false, { hold: 'b' }));
    expect(ways[1].finish).toHaveBeenCalled();
    expect(ways[2].finish).not.toHaveBeenCalled();
    expect(deals).toEqual([true, false]);
  });

  it('comes after what its game begins with, or as soon as somebody presses', () => {
    for (const press of [false, true]) {
      const { view, page, ways, deals, waits } = table({ opening: 1000 });
      view.rerender(page(false));
      vi.advanceTimersByTime(900);
      expect([waits(), ways.length, deals]).toEqual([true, 0, [true]]);
      if (press) window.dispatchEvent(new Event('pointerdown'));
      vi.advanceTimersByTime(press ? 20 : 120);
      expect([waits(), ways.length]).toEqual([false, HAND.length]);
      vi.advanceTimersByTime(1100);
      expect(deals).toEqual([true, false]);
      expect(ways).toHaveLength(HAND.length); // once
      view.unmount();
    }
  });

  it('waits for a board that is still being painted, but not for ever: what the game begins with has its whole time from then on', () => {
    for (const [paints, says] of [[600, 'data-arriving'], [600, 'data-begins'], [4000, 'data-arriving']] as const) {
      const { view, page, waits } = table({ opening: 1000 }), late = document.createElement('canvas');
      late.setAttribute(says, '');
      view.container.querySelector('.t-play')!.append(late);
      view.rerender(page(false));
      vi.advanceTimersByTime(paints);
      if (paints < 4000) late.remove();
      vi.advanceTimersByTime(950);
      expect(waits()).toBe(true);
      vi.advanceTimersByTime(130);
      expect(waits()).toBe(false);
      late.remove();
      view.unmount();
    }
  });

  it('lies there in a match gone on with, and where its game deals it itself', () => {
    for (const { view, page, ways, deals, waits } of [table({ begins: false }), table({ itself: true })]) {
      expect(waits()).toBe(false);
      view.rerender(page(false));
      vi.advanceTimersByTime(20);
      expect([ways, deals, said]).toEqual([[], [], []]);
      view.unmount();
    }
  });

  /** Yu-Gi-Oh!, 2026-12-24: their first card came down while one's own hand was still being dealt. */
  it('is waited for where its game deals it itself and says how long that takes, unless somebody has seen enough', () => {
    for (const enough of [false, true]) {
      const { view, page, ways, deals, waits } = table({ itself: true, opening: 1300 });
      view.rerender(page(false));
      vi.advanceTimersByTime(enough ? 200 : 1290);
      expect([waits(), ways, deals]).toEqual([false, [], [true]]);
      if (enough) document.dispatchEvent(new Event('pointerdown'));
      else vi.advanceTimersByTime(20);
      expect(deals).toEqual([true, false]);
      view.unmount();
    }
    expect(table({ itself: true, opening: 1300, begins: false }).deals).toEqual([]);
  });

  it('another one asked for before the first turn is dealt as the first was', () => {
    const { view, page, ways } = table({ first: [] });
    view.rerender(page(false, { hand: ['f', 'g', 'h', 'i', 'j'] })); // they began: it is dealt with their first step
    expect(ways.filter(({ id }) => id.startsWith('thing:'))).toHaveLength(5);
    expect(said).toHaveLength(5);
  });
});

/** Yu-Gi-Oh! 2026-12-23: a monster its beat had laid down was thrown out of the card held up once more when the move ended. */
it('lays a card down once: out of the card held up when it comes, and not again when its move ends', () => {
  const board = (row: string[]): Board => ({ you: { row }, foe: {}, cards: { a: { name: 'A' } } }) as unknown as Board;
  const step = (n: number, of: Board) => ({ n, kind: 'summon', by: 'foe', source: 'a', targets: [], placement: null, beats: [], board: of }) as unknown as Step;
  const [none, there, after] = [board([]), board(['a']), board(['a'])], ways: Keyframe[][] = [];
  const at = (left: number) => ({ left, top: 0, width: 100, height: 100, right: left + 100, bottom: 100 }) as DOMRect;
  const thing = document.createElement('div');
  thing.getBoundingClientRect = () => at(0);
  thing.animate = ((frames: Keyframe[]) => { ways.push(frames); return {}; }) as unknown as typeof thing.animate;
  document.body.innerHTML = '<div class="t-announce-card" data-card="a"><div class="t-announce-face"></div></div>';
  document.querySelector('.t-announce-face')!.getBoundingClientRect = () => at(600);
  const page = (s: Step, now: Board, beat: Beat | null) => {
    const has = now !== none;
    const play = { game: { Face: () => null }, table: { step: s, beat }, board: now, landed: { current: null }, keys: () => (has ? ['thing:a'] : []), el: (key: string) => (has && key === 'thing:a' ? thing : null) } as unknown as Play;
    return <Here.Provider value={play}><Motion /></Here.Provider>;
  };
  const first = step(1, none), view = render(page(first, none, null));
  view.rerender(page(first, there, { kind: 'land' } as Beat));
  expect(ways.map(([from]) => from.translate)).toEqual(['600px 0px']);
  view.rerender(page(step(2, after), after, null));
  expect(ways).toHaveLength(1);
});

/** The draft, 2026-12-24: a card left on top of the library lay there face up, and turned over when it was drawn as if nobody had known it. */
it('a card that lay face up on its deck comes from there as it lay, and shows no back', () => {
  const board = (hand: string[]) => ({ turn: 1, you: { hand, library: 9 }, foe: {}, cards: { opt: { name: 'Opt' }, b: { name: 'B' } } }) as unknown as Board;
  const step = (n: number, of: Board) => ({ n, kind: 'draw', by: 'you', source: null, targets: [], placement: null, beats: [], board: of }) as unknown as Step;
  const comes = (open: boolean) => {
    const things = new Map<string, HTMLElement>(), ways: Keyframe[][] = [], was = step(1, board(['b'])), is = step(2, board(['b', 'opt']));
    const place = (key: string, left: number) => (el: HTMLElement | null) => {
      if (!el) return void things.delete(key);
      things.set(key, el);
      el.getBoundingClientRect = () => new DOMRect(left, 0, 100, 140);
      el.animate = ((frames: Keyframe[]) => { ways.push(frames); return {}; }) as unknown as typeof el.animate;
    };
    const page = (s: Step) => {
      const play = { game: { Face: () => null }, table: { step: s, steps: [was], beat: null }, board: s.board, landed: { current: null }, keys: () => things.keys(), el: (key: string) => things.get(key) ?? null } as unknown as Play;
      return (
        <Here.Provider value={play}>
          <i ref={place('zone:you.library', 900)} />{open && s === was && <b data-lies-open="opt" ref={(el) => { if (el) el.getBoundingClientRect = () => new DOMRect(700, 0, 100, 140); }} />}
          {(s.board.you as unknown as { hand: string[] }).hand.map((id, i) => <i key={id} ref={place(`thing:${id}`, 100 * i)} />)}<Motion />
        </Here.Provider>
      );
    };
    const view = render(page(was));
    HTMLElement.prototype.animate = (() => ({})) as unknown as typeof HTMLElement.prototype.animate;
    view.rerender(page(is));
    delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
    view.unmount();
    return ways[0];
  };
  expect(new Set(comes(true).map(({ rotate }) => rotate))).toEqual(new Set(['0 1 0 0deg']));
  expect(comes(true)[0].translate).toBe('600px 0px');
  expect(comes(false)[0]).toMatchObject({ opacity: 0, rotate: '0 1 0 -90deg' });
});

/** The critic, 2026-12-23, of ten games: a card of theirs was read for two seconds, and then it was gone and what it did came from somewhere else. */
it('a card that was held up goes on to what it is for when nothing comes out of it, unless its game shows that itself', () => {
  const at = (el: HTMLElement | null, left: number) => { if (el) el.getBoundingClientRect = () => ({ left, top: 0, width: 100, height: 100, right: left + 100, bottom: 100 }) as DOMRect; };
  const goes = (targets: string[], spent?: string) => {
    const board = (turn: number) => ({ turn, you: { row: ['ox'] }, foe: { grave: [] }, cards: { ox: { name: 'Ox' }, bolt: { name: 'Bolt' } } }) as unknown as Board;
    const things = new Map<string, HTMLElement>(), ways: Keyframe[][] = [];
    const place = (key: string, left: number) => (el: HTMLElement | null) => { at(el, left); if (el) things.set(key, el); };
    const face = (el: HTMLElement | null) => { at(el, 500); if (el) el.animate = ((frames: Keyframe[]) => { ways.push(frames); return {}; }) as unknown as typeof el.animate; };
    const page = (n: number, now: Board, held: boolean) => {
      const step = { n, kind: 'play', by: 'foe', source: 'bolt', targets, placement: null, beats: [], board: now } as unknown as Step;
      const play = { game: { Face: () => null }, table: { step, beat: null }, board: now, landed: { current: null }, keys: () => things.keys(), el: (key: string) => things.get(key) ?? null } as unknown as Play;
      return (
        <Here.Provider value={play}>
          <div className="t-play"><i data-own-spent={spent} ref={place('zone:board', 0)} /><i ref={place('thing:ox', 100)} /><i ref={place('zone:foe.grave', 900)} /></div>
          {held && <div className="t-announce-card" data-card="bolt"><div className="t-announce-face" ref={face} /></div>}
          <Motion />
        </Here.Provider>
      );
    };
    const view = render(page(1, board(1), true));
    view.rerender(page(2, board(2), false));
    view.unmount();
    return ways.map((frames) => frames[frames.length - 1].translate);
  };
  expect(goes(['ox'])).toEqual(['-400px 0px']);
  expect(goes([])).toEqual(['400px 0px']); // to their pile
  expect(goes(['ox'], '')).toEqual([]);
});

it('a blow is one moment: who is struck is knocked away, tells it, and dies of it when it lands, and not before', () => {
  vi.useFakeTimers();
  const board = (row: string[]): Board => ({ turn: 1, you: { row: ['ox'], life: 20 }, foe: { row, life: 20 }, cards: { ox: { name: 'Ox', health: 4 }, imp: { name: 'Imp', health: 2 } } }) as unknown as Board;
  const was = board(['imp']), now = board([]), step = (n: number, of: Board, kind: string) => ({ n, kind, by: 'you', source: 'ox', targets: ['imp'], placement: null, beats: [], board: of }) as unknown as Step;
  const ways: Record<string, { frames: Keyframe[]; options: KeyframeAnimationOptions }[]> = { ox: [], imp: [] }, things = new Map<string, HTMLElement>(), told: Blow[] = [];
  const thing = (id: string, left: number) => (el: HTMLElement | null) => {
    if (!el) return void things.delete(`thing:${id}`);
    el.getBoundingClientRect = () => ({ left, top: 0, width: 100, height: 100, right: left + 100, bottom: 100 }) as DOMRect;
    el.animate = ((frames: Keyframe[], options: KeyframeAnimationOptions) => { ways[id].push({ frames, options }); return {}; }) as unknown as typeof el.animate;
    things.set(`thing:${id}`, el);
  };
  const [ox, imp] = [thing('ox', 0), thing('imp', 400)];
  const page = (s: Step, b: Board) => {
    const play = { game: { Face: () => null }, table: { step: s, steps: [s], beat: null, pace: 1300 }, board: b, landed: { current: null }, keys: () => things.keys(), el: (key: string) => things.get(key) ?? null } as unknown as Play;
    return <Here.Provider value={play}><i ref={ox} />{b === was && <i ref={imp} />}<Motion /></Here.Provider>;
  };
  const view = render(page(step(1, was, 'play'), was));
  document.addEventListener('t-blow', (e) => told.push((e as CustomEvent<Blow>).detail));
  view.rerender(page(step(2, now, 'attack'), now));
  const { lands } = swingOf();
  expect(parseFloat(String(ways.ox[0].frames[2].translate))).toBeGreaterThan(200);
  expect(ways.imp.map((w) => w.options.delay)).toEqual([lands, lands]); // it fades, and it is knocked away
  expect(told).toEqual([]);
  vi.advanceTimersByTime(lands + 1);
  expect(told).toMatchObject([{ by: 'ox', at: 'imp', dx: 1, dy: 0 }]);
  vi.useRealTimers();
});

// It showed once more in the hand when its telling ended, and flew to the used pile from there (2026-12-23, Finance).
it('what was held up and is used up goes to its pile out of the card held up', () => {
  document.body.innerHTML = '<div class="t-announce-card" data-card="order"><div class="t-announce-face"></div></div>';
  const at = (left: number) => () => ({ left, top: 0, width: 100, height: 140, right: left + 100, bottom: 140 }) as DOMRect;
  document.querySelector('.t-announce-face')!.getBoundingClientRect = at(500);
  const board = (hand: string[], used: string[]): Board => ({ turn: 1, you: { hand, used, life: 20 }, foe: { life: 20 }, cards: { order: { name: 'Order' } } }) as unknown as Board;
  const was = board(['order'], []), now = board([], ['order']), step = (n: number, of: Board) => ({ n, kind: 'play', by: 'you', source: 'order', targets: [], placement: null, beats: [], board: of }) as unknown as Step;
  const things = new Map<string, HTMLElement>(), hand = (el: HTMLElement | null) => {
    if (!el) return void things.delete('thing:order');
    el.getBoundingClientRect = at(0);
    el.animate = (() => ({})) as unknown as typeof el.animate;
    things.set('thing:order', el);
  };
  const page = (s: Step, b: Board) => {
    const play = { game: { Face: () => null }, table: { step: s, steps: [s], beat: null, pace: 1300 }, board: b, landed: { current: null }, keys: () => things.keys(), el: (key: string) => things.get(key) ?? null } as unknown as Play;
    return <Here.Provider value={play}>{b === was && <i ref={hand} className="order" />}<Motion /></Here.Provider>;
  };
  const view = render(page(step(1, was), was));
  view.rerender(page(step(2, now), now));
  expect(document.querySelector<HTMLElement>('.order')!.style.left).toBe('500px');
});

// The one of three that was taken flew to the hand from the deck, face down (2026-12-23, SCP).
it('what is taken out of a choice comes to the hand from where it lay there', () => {
  const at = (left: number) => () => ({ left, top: 0, width: 100, height: 140, right: left + 100, bottom: 140 }) as DOMRect, cards = { key: { name: 'Key' }, map: { name: 'Map' } };
  const board = (hand: string[]): Board => ({ turn: 1, you: { hand, deck: 9 }, foe: {}, cards }) as unknown as Board, was = board([]), now = board(['key']);
  const step = (n: number, of: Board) => ({ n, kind: 'pick', by: 'you', source: 'key', targets: [], placement: null, beats: [], board: of }) as unknown as Step;
  const moves = ['map', 'key'].map((source) => ({ id: source, kind: 'pick', label: `Take ${source}`, source, targets: [], placement: null, x: null, why_not: null })) as unknown as Move[];
  const things = new Map<string, HTMLElement>(), ways: Keyframe[][] = [], stands = (key: string, left: number) => (el: HTMLElement | null) => {
    if (!el) return void things.delete(key);
    el.getBoundingClientRect = at(left);
    el.animate = ((frames: Keyframe[]) => { ways.push(frames); return {}; }) as unknown as typeof el.animate;
    things.set(key, el);
  };
  const landed = { current: null }, none = () => undefined, nowhere = { current: { x: 0, y: 0 } };
  const page = (s: Step, b: Board, asked: boolean) => {
    const play = {
      game: { Face: ({ id }: { id: string }) => <b>{id}</b> }, table: { step: s, steps: [s], beat: null, pace: 1300 }, board: b, landed, keys: () => things.keys(), el: (key: string) => things.get(key) ?? null,
      card: (id: string) => cards[id as 'key'], hold: null, aimed: null, rest: none, make: none, bind: () => none, pointer: nowhere, pressedAt: nowhere,
    } as unknown as Play;
    return <Here.Provider value={play}><i ref={stands('zone:you.deck', 900)} />{b === now && <i ref={stands('thing:key', 0)} />}{asked && <Choice moves={moves} />}<Motion /></Here.Provider>;
  };
  const view = render(page(step(1, was), was, true));
  view.container.querySelectorAll<HTMLElement>('.t-choice [data-look]').forEach((card, i) => { card.getBoundingClientRect = at(300 + 200 * i); });
  fireEvent.click(view.getByText('key'));
  view.rerender(page(step(1, was), was, false)); // the answer is on its way
  view.rerender(page(step(2, now), now, false));
  expect(ways.map(([from]) => from.translate)).toEqual(['500px 0px']);
});

// A large card came up to 0.15 s after the sound and the number of its own blow: the browser counts from when it first draws it (2026-12-23, Nine Fires, Yu-Gi-Oh!).
it('a movement begins when it is called, and not when it is first drawn', () => {
  const moves = { startTime: null } as unknown as Animation, clock = vi.spyOn(performance, 'now').mockReturnValue(4000);
  vi.stubGlobal('document', { timeline: { currentTime: 3990 } });
  expect(fromNow(moves).startTime).toBe(4000);
  // and the picture drawn at 3990 shows how it begins: Minecraft's world, on its way back from close up, stood wide for that one (2026-12-24)
  const drawnBefore = (timing: EffectTiming) => { const effect = { getTiming: () => timing, updateTiming: (more: EffectTiming) => Object.assign(timing, more) }; fromNow({ startTime: null, effect } as unknown as Animation); return timing.fill; };
  expect([{ fill: 'auto' }, { fill: 'forwards' }, { fill: 'both' }, { fill: 'auto', delay: 200 }].map((t) => drawnBefore(t as EffectTiming))).toEqual(['backwards', 'both', 'both', 'auto']);
  vi.unstubAllGlobals();
  clock.mockRestore();
});

/** The critic, 2026-12-23: a creature out of a graveyard and what it made were simply there. */
it('what nobody played flies out of where its game says it was, and goes on when the next step moves its place', () => {
  const things = new Map<string, HTMLElement>(), ways: { id: string; frames: Keyframe[]; more: KeyframeAnimationOptions }[] = [], x: Record<string, number> = { 'zone:foe.grave': 900, 'thing:ox': 100, 'thing:imp': 300 };
  const board = (row: string[], grave: string[]) => ({ turn: 1, you: {}, foe: { row, grave }, cards: { ox: { name: 'Ox' }, ...(row.includes('imp') && { imp: { name: 'Imp' } }) } }) as unknown as Board;
  const thing = (key: string) => (el: HTMLElement | null) => {
    if (!el) return void things.delete(key);
    things.set(key, el);
    el.getBoundingClientRect = () => new DOMRect(x[key] - (el.dataset.moved ? 60 : 0), 0, 100, 100);
    el.animate = ((frames: Keyframe[], more: KeyframeAnimationOptions) => { ways.push({ id: key, frames, more }); return {}; }) as unknown as typeof el.animate;
    el.getAnimations = () => [];
  };
  const page = (n: number, row: string[], grave: string[]) => {
    const now = board(row, grave), step = { n, kind: 'resolve', by: 'foe', source: 'ox', targets: [], placement: null, beats: [], board: now } as unknown as Step;
    const play = { game: { Face: () => null, outOf: (id: string) => (id === 'imp' ? 'thing:ox' : 'zone:foe.grave') }, table: { step, beat: null }, board: now, landed: { current: null }, keys: () => things.keys(), el: (key: string) => things.get(key) ?? null } as unknown as Play;
    return <Here.Provider value={play}><i ref={thing('zone:foe.grave')} />{row.map((id) => <i key={id} ref={thing(`thing:${id}`)} data-moved={(row.length > 1 && id === 'ox') || undefined /* its place moves up for the newcomer */} />)}<Motion /></Here.Provider>;
  };
  const view = render(page(1, [], ['ox']));
  view.rerender(page(2, ['ox'], []));
  expect(ways.map(({ id, frames }) => [id, frames[0].translate])).toEqual([['thing:ox', '800px 0px']]);
  expect(things.get('thing:ox')!.dataset.lands).toBeDefined();
  ways.length = 0;
  view.rerender(page(3, ['ox', 'imp'], []));
  const [ox, imp] = ways;
  expect([ox.id, ox.more.composite]).toEqual(['thing:ox', 'add']); // still in the air
  expect([imp.id, imp.frames[0].translate, Number(imp.more.delay) > 0]).toEqual(['thing:imp', '-260px 0px', true]); // out of who made it, once that one stands
});
