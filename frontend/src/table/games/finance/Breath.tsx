/** While somebody makes up their mind who blocks, the street holds its breath: whoever attacks paws and blows himself up a little more with every
 *  stroke of a drum that gets faster, the crowd draws in its breath, and those who may step in between are restless. With the answer the blow
 *  goes off from there (`letsLoose`), and nobody winds up a second time. */
import { useEffect, useRef } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { PACE_MS } from '../../pace';
import { DRAWN, wayOf, type Timing } from './blow';
import type { FinanceBoard } from './types';
import { waitOf } from './wait';

/** From one stroke of the drum to the next, in ms; whoever waits longer (somebody's own AI may think for minutes) sees them breathe, and hears no more of it. */
const STROKES = [390, 350, 310, 275, 240, 215, 190, 175, 160, 150], CALM_MS = 1050;
/** Your own choice is not hurried. */
const YOURS_MS = 1500, YOURS = 0.3;
/** Whoever waits, and the pose he has come to. */
const held = new Map<string, Animation>();
const poseOf = (air: Element): Keyframe => { const { translate, rotate, scale } = getComputedStyle(air); return { translate, rotate, scale }; };
const REST: Keyframe = { translate: '0 0', rotate: '0deg', scale: '1' };

/** One stroke: he paws, and stands there drawn back further and fuller than before. `much`: 0 at rest, 1 as far as he goes. */
function paws(id: string, air: HTMLElement, draw: string | undefined, to: 1 | -1, much: number, u: number, ms: number) {
  const { back, up, turn, wide, tall } = DRAWN[wayOf(draw)], full = 1 + 0.2 * much, lean = Math.max(-16, Math.min(16, turn)), was = held.get(id);
  const stands: Keyframe = { translate: `${-to * back * 0.8 * much * u}px ${-up * 0.6 * much * u}px`, rotate: `${to * lean * much}deg`, scale: `${(1 + (wide - 1) * much) * full} ${(1 + (tall - 1) * much) * full}` };
  const goes = air.animate([
    { ...poseOf(air), easing: 'cubic-bezier(.3,0,.5,1)' },
    { translate: `${to * 7 * (0.6 + much) * u}px ${5 * u}px`, rotate: `${to * (4 + 5 * much)}deg`, scale: `${full * 1.05} ${full * 0.93}`, offset: 0.36, easing: 'cubic-bezier(.3,0,.2,1)' }, stands,
  ], { duration: ms * 0.92, fill: 'forwards' });
  was?.cancel();
  held.set(id, goes);
}

/** The answer is there, and it is his blow: what he has breathed in is behind it, until it has landed. */
export function letsLoose(id: string, air: HTMLElement | null, { wound, lands, holds, ms }: Timing): void {
  const was = held.get(id);
  if (!was || !air) return;
  held.delete(id);
  const { scale } = getComputedStyle(air), full = Math.max(...scale.split(' ').map(Number).filter((k) => k > 0), 1);
  air.animate([{ ...poseOf(air), easing: 'ease-out' }, { ...REST, scale: String(full), offset: wound / ms }, { ...REST, scale: String(full), offset: lands / ms }, { ...REST, offset: holds / ms }, REST], { duration: ms });
  was.cancel();
}
/** Nothing comes of it, or it is over: he lets the air out again. */
function letsGo(id: string, air: HTMLElement | null) {
  const was = held.get(id);
  held.delete(id);
  if (was && air?.isConnected) air.animate([poseOf(air), REST], { duration: 220, easing: 'ease-out' });
  was?.cancel();
}

export function Breath({ pressed, u }: { pressed: boolean; u: number }) {
  const { board, table, el } = usePlay<FinanceBoard>(), { pace } = table;
  const wait = waitOf(board, table, pressed), own = useRef<HTMLElement>(null), strokes = useRef({ n: 0, next: 0 });
  const airOf = (id: string) => el(`thing:${id}`)?.querySelector<HTMLElement>('.fi-air') ?? null;
  const ahead = (id: string) => (wait?.side === 'foe' || el(`thing:${id}`)?.dataset.turned !== undefined ? 1 : -1); // one that has turned round is drawn in a mirror
  const now = useRef(wait);
  now.current = wait;
  const on = wait && !wait.decided ? `${board.turn} ${board.active}` : null;
  useEffect(() => {
    if (!on) return;
    const drum = strokes.current, begins = performance.now();
    if (drum.next < begins - 400) Object.assign(drum, { n: 0, next: begins }); // else it is the same breath: between the press and the answer the page may know nothing for a moment
    let next: ReturnType<typeof setTimeout>;
    const moves = !still() && typeof document.body.animate === 'function', k = pace / PACE_MS;
    const stroke = () => {
      const { line, may, mine } = now.current ?? { line: [], may: [], mine: false }, n = drum.n++, drums = !mine && n < STROKES.length;
      const ms = (mine ? YOURS_MS : drums ? STROKES[n] : CALM_MS) * Math.max(0.6, k);
      drum.next = performance.now() + ms;
      next = setTimeout(stroke, ms);
      if (drums) say(`tense${Math.min(4, 1 + (n >> 1))}`, { gain: Math.min(0, n - 7) });
      if (!moves) return;
      line.forEach((id) => { const air = airOf(id); if (air) paws(id, air, board.cards[id]?.draw, ahead(id), mine ? YOURS : 1 - 0.68 ** (n + 1), u, ms); });
      const stirs = !mine && may.length ? airOf(may[n % may.length]) : null, side = n % 2 ? 1 : -1;
      stirs?.animate([REST, { translate: `${side * 5 * u}px ${-9 * u}px`, rotate: `${side * 5}deg`, scale: '.97 1.06', offset: 0.35, easing: 'ease-in-out' }, { translate: `${side * -3 * u}px 0`, rotate: `${side * -3}deg`, scale: '1.02 .98', offset: 0.72, easing: 'ease-in-out' }, REST], { duration: Math.max(260, ms * 1.1) });
    };
    if (!drum.n && !now.current?.mine) say('hush');
    next = setTimeout(stroke, drum.next - begins);
    return () => clearTimeout(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);

  const hush = on !== null && !wait!.mine;
  useEffect(() => {
    if (!hush) return;
    if (still()) return;
    const people = [...own.current?.closest('.fi')?.querySelectorAll<HTMLElement>('.fi-crowd') ?? []].filter((it) => typeof it.animate === 'function');
    const down = people.map((it) => it.animate([{ translate: '0 0' }, { translate: `0 ${7 * u}px` }], { duration: 900, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' }));
    return () => {
      down.forEach((one) => one.cancel());
      people.forEach((it) => it.animate([{ translate: `0 ${7 * u}px` }, { translate: '0 0' }], { duration: 160, easing: 'ease-out' }));
    };
  }, [hush, u]);

  // Whoever has not struck by the end of it lets the air out.
  const line = board.attack?.line?.join() ?? '';
  useEffect(() => {
    if (wait || (line && table.coming)) return;
    for (const id of [...held.keys()]) letsGo(id, airOf(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wait === null, line, table.coming === null]);
  useEffect(() => () => { held.forEach((one) => one.cancel()); held.clear(); }, []);
  return <i ref={own} className="fi-hush" data-on={hush ? '' : undefined} aria-hidden />;
}
