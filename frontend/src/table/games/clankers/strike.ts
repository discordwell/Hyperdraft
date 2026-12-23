/**
 * How a robot goes at another, and how one gives way: every kind of weapon in its own manner, all by the one clock of the
 * blow (`clockOf`). Pure; `Floor.tsx` lets the figures play it.
 */
import type { Clock, Style } from './beat';

export interface Aim {
  /** 1: it looks to the right. */
  way: 1 | -1;
  /** From where it stands to where it hits, in px. */
  go: number;
  goY: number;
  /** One unit of the hall, in px; half of one on a phone. */
  u: number;
}

const SPEEDS_UP = 'cubic-bezier(.6, 0, 1, .7)', LETS_GO = 'cubic-bezier(.1, .8, .3, 1)', SETTLES = 'cubic-bezier(.4, 0, .3, 1)';

/** From ms and what it looks like then to what a browser plays. */
const played = (clock: Clock, frames: [ms: number, x: number, y: number, turn: number, easing?: string, scale?: string][]): Keyframe[] =>
  frames.map(([ms, x, y, turn, easing, scale]) => ({ offset: Math.min(1, ms / clock.ends), translate: `${x.toFixed(1)}px ${y.toFixed(1)}px`, rotate: `${turn.toFixed(1)}deg`, scale: scale ?? '1', easing: easing ?? 'linear' }));

/** When a shot leaves: a gun fires as soon as it has drawn back, a mortar's shell is longer in the air. */
export const fires = (style: Style, { winds }: Clock): number => (style === 'lob' ? winds * 0.45 : winds);
export const isShot = (style: Style): boolean => style === 'gun' || style === 'lob';

export function strike(style: Style, clock: Clock, { way, go, goY, u }: Aim): Keyframe[] {
  const { winds, hits, gives, ends } = clock, back = -way * u, left = ends - gives;
  switch (style) {
    case 'gun': return played(clock, [ // braced, then thrown back by its own shot
      [0, 0, 0, 0, LETS_GO], [winds, back * 10, 5 * u, -way * 2, LETS_GO, '1 .97'], [hits, back * 58, 0, -way * 8, SETTLES], [gives + left * 0.3, back * 30, 0, -way * 3, SETTLES], [ends, 0, 0, 0]]);
    case 'lob': return played(clock, [ // down on its knees under the shot
      [0, 0, 0, 0, LETS_GO], [fires(style, clock), back * 8, 6 * u, -way * 6, LETS_GO, '1.03 .92'], [winds, back * 18, 14 * u, -way * 9, SETTLES, '1.05 .9'], [gives, back * 6, 0, 0, SETTLES], [ends, 0, 0, 0]]);
    case 'lance': return played(clock, [ // drawn far back, thrust in, held there, torn out
      [0, 0, 0, 0, LETS_GO], [winds, back * 84, 2 * u, way * 3, SPEEDS_UP, '.96 1.02'], [hits, go * 1.1, goY, way * 5, 'linear', '1.09 .96'], [gives + left * 0.22, go * 1.13, goY, way * 6, SETTLES, '1.06 .97'], [ends, 0, 0, 0]]);
    case 'saw': return played(clock, [ // leaned on, and shaken by its own blade for as long as it cuts
      [0, 0, 0, 0, LETS_GO], [winds, back * 46, 0, -way * 8, SPEEDS_UP], [hits, go, goY, way * 8], [gives, go + 5 * way * u, goY, way * 10],
      ...[0.08, 0.16, 0.24, 0.32].map((k, i): [number, number, number, number, string?] => [gives + left * k, go + (i % 2 ? 9 : -8) * u, goY + (i % 2 ? -5 : 4) * u, way * (i % 2 ? 11 : 6), i === 3 ? SETTLES : undefined]), [ends, 0, 0, 0]]);
    case 'buzz': return played(clock, [ // crouched, a hop onto the other, and a shiver of current
      [0, 0, 0, 0, LETS_GO], [winds * 0.7, back * 12, 6 * u, 0, LETS_GO, '1.1 .84'], [winds, go * 0.4, goY * 0.4 - 90 * u, way * 10, SPEEDS_UP, '.94 1.08'], [hits, go, goY - 12 * u, way * 4, 'linear', '1.08 .92'],
      ...[0.1, 0.18, 0.26, 0.34].map((k, i): [number, number, number, number, string?] => [gives + left * k, go + (i % 2 ? 6 : -6) * u, goY - 10 * u, 0, i === 3 ? SETTLES : undefined]), [ends, 0, 0, 0]]);
    default: return played(clock, [ // back on its heels, then its whole weight, and thrown off by the blow
      [0, 0, 0, 0, LETS_GO], [winds, back * 60, 0, -way * 7, SPEEDS_UP, '.97 1.02'], [hits, go, goY, way * 8, 'linear', '1.06 .97'], [gives, go, goY, way * 8, LETS_GO, '1.06 .97'], [gives + left * 0.25, go + back * 46, goY * 0.8 - 12 * u, -way * 4, SETTLES], [ends, 0, 0, 0]]);
  }
}

/** Who is hit: pressed flat while the picture stands, then thrown the way of the blow, the further the harder it was. `way`: the blow's. */
export function recoil(clock: Clock, { way, u, force, from = clock.hits, gives = clock.gives }: { way: 1 | -1; u: number; force: number; from?: number; gives?: number }): Keyframe[] {
  const k = 0.35 + Math.min(1.15, force * 0.075), left = clock.ends - gives;
  return played(clock, [
    [0, 0, 0, 0], [from, 0, 0, 0], [from + 1, way * 9 * k * u, 0, way * 1.5 * k, 'linear', `${(1 - 0.07 * k).toFixed(3)} ${(1 + 0.03 * k).toFixed(3)}`], [gives, way * 9 * k * u, 0, way * 1.5 * k, LETS_GO, `${(1 - 0.07 * k).toFixed(3)} ${(1 + 0.03 * k).toFixed(3)}`],
    [gives + left * 0.2, way * 64 * k * u, -7 * k * u, way * 9 * k, SETTLES], [gives + left * 0.5, way * 46 * k * u, 0, way * 3 * k, SETTLES, '1.02 .98'], [clock.ends, 0, 0, 0]]);
}

/** The time all that moves here goes by: figures and paintings begin at the same picture, however long that one took to draw. */
export const nowOf = (): number => Number(document.timeline?.currentTime ?? performance.now());
/** Moves `el` from now on, and not from whenever the browser gets to it. */
export function moves(el: Element | null, frames: Keyframe[], timing: KeyframeAnimationOptions): void {
  const move = el?.animate?.(frames, timing);
  if (move && document.timeline?.currentTime) move.startTime = document.timeline.currentTime;
}

/** A weight comes onto it, or it comes down with its own: it gives in the knees. `heavy`: 0 to 1. */
export function settles(heavy: number, u: number): Keyframe[] {
  const k = 0.4 + 0.6 * heavy;
  return [{ scale: '1', translate: '0 0' }, { scale: `${1 + 0.035 * k} ${1 - 0.075 * k}`, translate: `0 ${4 * k * u}px`, offset: 0.28, easing: 'ease-out' }, { scale: `${1 - 0.01 * k} ${1 + 0.02 * k}`, translate: '0 0', offset: 0.62, easing: 'ease-in-out' }, { scale: '1', translate: '0 0' }];
}

/** It walks to another place while it is moved there: a step for every so much of the way, each with its weight. `heavy`: 0 to 1. */
export function walks(far: number, heavy: number, u: number): Keyframe[] {
  const steps = far > 260 ? 3 : 2, up = (13 - 6 * heavy) * u, leans = 3.4 - 1.4 * heavy;
  return [{ translate: '0 0', rotate: '0deg' }, ...Array.from({ length: steps }, (_, i) => [
    { translate: `0 ${-up}px`, rotate: `${i % 2 ? leans : -leans}deg`, offset: (i + 0.5) / steps, easing: 'ease-in' },
    { translate: '0 0', rotate: '0deg', offset: (i + 1) / steps, easing: 'ease-out' },
  ]).flat()];
}

/** The current goes: it stands a moment, its knees give, it comes down and stays. As it stays: `[data-dead]` in clankers.css. `way`: to which side it tips. */
export function drops(way: 1 | -1, u: number): Keyframe[] {
  const none = { translate: '0 0', rotate: '0deg', scale: '1' };
  return [{ ...none, easing: 'ease-out' }, { translate: `0 ${(-5 * u).toFixed(1)}px`, rotate: `${-1.5 * way}deg`, scale: '.99 1.02', offset: 0.22, easing: 'cubic-bezier(.6, 0, 1, .6)' }, { translate: `0 ${(7 * u).toFixed(1)}px`, rotate: `${6.5 * way}deg`, scale: '1.07 .74', offset: 0.62, easing: 'ease-out' }, { translate: '0 0', rotate: `${4 * way}deg`, scale: '1.02 .85', offset: 0.8, easing: 'ease-in' }, {}];
}
/** Its side has won: it hops, and once more. */
export function cheers(u: number, heavy: number): Keyframe[] {
  const up = (26 - 14 * heavy) * u, hop = (from: number, long: number, high: number): Keyframe[] => [
    { offset: from + long * 0.2, translate: `0 ${(3 * u).toFixed(1)}px`, scale: '1.04 .93', easing: 'cubic-bezier(.2, .7, .4, 1)' }, { offset: from + long * 0.55, translate: `0 ${(-up * high).toFixed(1)}px`, scale: '.98 1.03', easing: 'cubic-bezier(.6, 0, .8, .3)' }, { offset: from + long * 0.85, translate: '0 0', scale: '1.05 .92', easing: 'ease-out' }];
  return [{ translate: '0 0', scale: '1' }, ...hop(0, 0.55, 1), ...hop(0.5, 0.45, 0.6), { translate: '0 0', scale: '1' }];
}

/** Sent: its motor turns over, it shivers on its springs, and it is off. It is moved meanwhile. */
export function revs(way: 1 | -1, u: number): Keyframe[] {
  const at = (offset: number, x: number, y: number, turn: number, scale: string, easing = 'linear'): Keyframe => ({ offset, translate: `${(x * way * u).toFixed(1)}px ${(y * u).toFixed(1)}px`, rotate: `${turn * way}deg`, scale, easing });
  return [at(0, 0, 0, 0, '1'), at(0.12, -5, 5, -4, '1.05 .92'), at(0.2, -2, 5, -3, '1.05 .93'), at(0.28, -6, 5, -4, '1.05 .92'), at(0.36, -2, 5, -3, '1.04 .94', 'cubic-bezier(.2, .8, .4, 1)'),
    at(0.62, 8, -20, 7, '.97 1.05', 'cubic-bezier(.6, 0, .9, .5)'), at(0.8, 3, 3, 1, '1.05 .94', 'ease-out'), at(1, 0, 0, 0, '1')];
}

/** The way of a part that is shot off: up out of the robot, over, down onto the floor, and one short hop there. From where it sat, seen from where it comes to lie. */
export function thrown(from: { x: number; y: number; grown: number; turn: number }, way: 1 | -1, u: number): Keyframe[] {
  const high = 90 * u + Math.abs(from.x) * 0.16, lands = 0.76, turns = way * 360;
  return Array.from({ length: 17 }, (_, i) => {
    const o = i / 16, t = Math.min(1, o / lands), hop = o > lands ? (o - lands) / (1 - lands) : 0, left = 1 - t;
    return {
      offset: o, zIndex: 995, easing: 'linear',
      translate: `${(from.x * left).toFixed(1)}px ${(from.y * left - high * 4 * t * left - 16 * u * 4 * hop * (1 - hop)).toFixed(1)}px`,
      rotate: `${(from.turn * left - turns * left * (1 - 0.25 * t) + way * 9 * Math.sin(hop * Math.PI)).toFixed(1)}deg`, scale: (1 + (from.grown - 1) * left).toFixed(3),
    };
  });
}
