/**
 * How a robot goes at another, and how one gives way: every kind of weapon in its own manner, all by the one clock of the
 * blow (`clockOf`). Pure; `Floor.tsx` lets the figures play it.
 */
import type { Clock, Style } from './beat';

export interface Aim {
  /** 1: it looks to the right. */
  way: 1 | -1;
  /** From where it stands to where it hits, in px. One that shoots goes there first, out of the crowd. */
  go: number;
  goY: number;
  /** One unit of the hall, in px; half of one on a phone. */
  u: number;
  /** So much larger than at home it is at the contact. */
  grown?: number;
  /** Ms before the clock begins that it sets out: one of a row, while others still strike. */
  lead?: number;
}

const SPEEDS_UP = 'cubic-bezier(.6, 0, 1, .7)', LETS_GO = 'cubic-bezier(.1, .8, .3, 1)', SETTLES = 'cubic-bezier(.4, 0, .3, 1)', RUNS = 'cubic-bezier(.35, .1, .75, .8)';

/** What it looks like after so many ms, and how much of its growing is done. */
type Frame = [ms: number, x: number, y: number, turn: number, easing?: string, scale?: string, grows?: number];
/** From ms and what it looks like then to what a browser plays. */
const played = (ends: number, frames: Frame[], grown = 1): Keyframe[] =>
  frames.map(([ms, x, y, turn, easing, scale = '1', grows = 0]) => ({
    offset: Math.min(1, ms / ends), translate: `${x.toFixed(1)}px ${y.toFixed(1)}px`, rotate: `${turn.toFixed(1)}deg`,
    scale: grown === 1 ? scale : scale.split(' ').map((k) => (Number(k) * (1 + (grown - 1) * grows)).toFixed(3)).join(' '), easing: easing ?? 'linear',
  }));

/** When a shot leaves: a gun fires as soon as it has drawn back, a mortar's shell is longer in the air. */
export const fires = (style: Style, { winds }: Clock): number => (style === 'lob' ? winds * 0.45 : winds);
export const isShot = (style: Style): boolean => style === 'gun' || style === 'lob';
/** Before everybody else for as long as it is out; the next one that comes goes before one that walks home. Whoever sets out while another still strikes (`lead`: for that part of the time) stays behind that one: a gun that fires is not hidden. */
export const inFront = (row: number, over: number, lead = 0): Keyframe[] => [...(lead ? [{ zIndex: over - 2 }, { zIndex: over - 2, offset: lead * 0.96 }] : []), { zIndex: over, offset: lead },
  { zIndex: over - 1, offset: lead + (1 - lead) * 0.55 }, { zIndex: over - 10, offset: lead + (1 - lead) * 0.9 }, { zIndex: row }];

export function strike(style: Style, clock: Clock, { way, go, goY, u, grown = 1, lead = 0 }: Aim): Keyframe[] {
  const hits = clock.hits + lead, gives = clock.gives + lead, ends = clock.ends + lead, back = -way * u, left = ends - gives;
  const winds = lead && !isShot(style) ? Math.min(130, hits * 0.28) : clock.winds + lead, frames = (all: Frame[]) => played(ends, all, grown);
  // Far off, one sees it come: over the line in one long leap, and large already.
  const comes: Frame[] = Math.abs(go) > 300 * u ? [[winds + (hits - winds) * 0.56, go * 0.47, goY * 0.47 - 40 * u, way * 7, RUNS, '.98 1.03', 0.8]] : [], off = comes.length ? RUNS : SPEEDS_UP;
  switch (style) {
    case 'gun': case 'lob': { // out of the crowd, if it stands in one, and home again when it has fired
      const out = lead || clock.winds * (style === 'lob' ? 0.42 : 0.6), stands: Frame[] = go || goY || grown > 1.02 ? [[0, 0, 0, 0, SETTLES], [out * 0.5, go * 0.5, goY * 0.5 - (go ? 20 : 0) * u, way * 4, SETTLES, '1', 0.6], [out, go, goY, 0, LETS_GO, '1', 1]] : [[0, 0, 0, 0, LETS_GO]];
      return frames(style === 'gun' ? [...stands, // braced, then thrown back by its own shot
        [winds, go + back * 10, goY + 5 * u, -way * 2, LETS_GO, '1 .97', 1], [hits, go + back * 58, goY, -way * 8, SETTLES, '1', 1], [gives + left * 0.3, go + back * 30, goY, -way * 3, SETTLES, '1', 1], [ends, 0, 0, 0]]
        : [...stands, // down on its knees under the shot
          [lead + fires(style, clock), go + back * 8, goY + 6 * u, -way * 6, LETS_GO, '1.03 .92', 1], [winds, go + back * 18, goY + 14 * u, -way * 9, SETTLES, '1.05 .9', 1], [gives, go + back * 6, goY, 0, SETTLES, '1', 1], [ends, 0, 0, 0]]);
    }
    case 'lance': return frames([ // drawn far back, thrust in, held there, torn out
      [0, 0, 0, 0, LETS_GO], [winds, back * 84, 2 * u, way * 3, off, '.96 1.02', 0.16], ...comes, [hits, go * 1.1, goY, way * 5, 'linear', '1.09 .96', 1], [gives + left * 0.22, go * 1.13, goY, way * 6, SETTLES, '1.06 .97', 1], [ends, 0, 0, 0]]);
    case 'saw': return frames([ // leaned on, and shaken by its own blade for as long as it cuts
      [0, 0, 0, 0, LETS_GO], [winds, back * 46, 0, -way * 8, off, '1', 0.16], ...comes, [hits, go, goY, way * 8, 'linear', '1', 1], [gives, go + 5 * way * u, goY, way * 10, 'linear', '1', 1],
      ...[0.08, 0.16, 0.24, 0.32].map((k, i): Frame => [gives + left * k, go + (i % 2 ? 9 : -8) * u, goY + (i % 2 ? -5 : 4) * u, way * (i % 2 ? 11 : 6), i === 3 ? SETTLES : undefined, '1', 1]), [ends, 0, 0, 0]]);
    case 'buzz': return frames([ // crouched, a hop onto the other, and a shiver of current
      [0, 0, 0, 0, LETS_GO], [winds * 0.7, back * 12, 6 * u, 0, LETS_GO, '1.1 .84', 0.1], ...(comes.length ? comes : [[winds, go * 0.4, goY * 0.4 - 90 * u, way * 10, SPEEDS_UP, '.94 1.08', 0.6] as Frame]), [hits, go, goY - 12 * u, way * 4, 'linear', '1.08 .92', 1],
      ...[0.1, 0.18, 0.26, 0.34].map((k, i): Frame => [gives + left * k, go + (i % 2 ? 6 : -6) * u, goY - 10 * u, 0, i === 3 ? SETTLES : undefined, '1', 1]), [ends, 0, 0, 0]]);
    default: return frames([ // back on its heels, then its whole weight, and thrown off by the blow
      [0, 0, 0, 0, LETS_GO], [winds, back * 60, 0, -way * 7, off, '.97 1.02', 0.16], ...comes, [hits, go, goY, way * 8, 'linear', '1.06 .97', 1], [gives, go, goY, way * 8, LETS_GO, '1.06 .97', 1], [gives + left * 0.25, go + back * 46, goY * 0.8 - 12 * u, -way * 4, SETTLES, '1', 0.94], [ends, 0, 0, 0]]);
  }
}

/** Who is hit: pressed flat while the picture stands, then thrown the way of the blow, the further the harder it was. `way`: the blow's. */
export function recoil(clock: Clock, { way, u, force, from = clock.hits, gives = clock.gives, grown = 1, go = 0 }: {
  way: 1 | -1; u: number; force: number; from?: number; gives?: number;
  /** One that stands in the way braces itself before it is hit: so much larger, and so many px from its place. */
  grown?: number; go?: number;
}): Keyframe[] {
  const k = 0.35 + Math.min(1.15, force * 0.075), left = clock.ends - gives, flat = `${(1 - 0.07 * k).toFixed(3)} ${(1 + 0.03 * k).toFixed(3)}`;
  return played(clock.ends, [
    [0, 0, 0, 0, SETTLES], [from * 0.8, go, 0, 0, 'linear', '1', 1], [from, go, 0, 0, 'linear', '1', 1], [from + 1, go + way * 9 * k * u, 0, way * 1.5 * k, 'linear', flat, 1], [gives, go + way * 9 * k * u, 0, way * 1.5 * k, LETS_GO, flat, 1],
    [gives + left * 0.2, go + way * 64 * k * u, -7 * k * u, way * 9 * k, SETTLES, '1', 1], [gives + left * 0.5, go + way * 46 * k * u, 0, way * 3 * k, SETTLES, '1.02 .98', 0.9], [clock.ends, 0, 0, 0]], grown);
}

/** Who answers a loss flings something at their workshop, from where it stands: down while the other breaks, and up on its toes as it lets go. */
export const flings = ({ gives, arrives, ends }: Clock, way: 1 | -1, u: number): Keyframe[] => played(ends, [
  [0, 0, 0, 0, SETTLES], [gives * 0.92, -way * 12 * u, 6 * u, -way * 6, SPEEDS_UP, '1.05 .9'], [gives + (arrives - gives) * 0.45, way * 30 * u, -24 * u, way * 10, LETS_GO, '.97 1.06'], [ends, 0, 0, 0]]);

/** The time all that moves here goes by: figures and paintings begin at the same picture, however long that one took to draw. */
export const nowOf = (): number => Number(document.timeline?.currentTime ?? performance.now());
/** Moves `el` from now on, and not from whenever the browser gets to it. */
export function moves(el: Element | null, frames: Keyframe[], timing: KeyframeAnimationOptions): Animation | undefined {
  const move = el?.animate?.(frames, timing);
  if (move && document.timeline?.currentTime) move.startTime = document.timeline.currentTime;
  return move;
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
/** All of a side at once: down on its haunches, up against the others, held there, and down with all it weighs at `SLAMS` of the way. `k`: 0 to 1. */
export function rears(way: 1 | -1, u: number, heavy: number, k: number): Keyframe[] {
  const x = way * u * k, up = -(46 - 20 * heavy) * u * k, turn = -way * (13 - 5 * heavy) * k, large = 1 + 0.14 * k;
  return [{ translate: '0 0', rotate: '0deg', scale: '1', easing: 'ease-out' }, { translate: `${-x * 6}px ${5 * u}px`, rotate: `${way * 2}deg`, scale: '1.06 .88', offset: 0.14, easing: 'cubic-bezier(.15, .8, .3, 1)' },
    { translate: `${x * 6}px ${up}px`, rotate: `${turn}deg`, scale: `${large}`, offset: 0.42, easing: 'linear' }, { translate: `${x * 9}px ${up * 1.08}px`, rotate: `${turn * 1.12}deg`, scale: `${large}`, offset: 0.62, easing: 'cubic-bezier(.7, 0, 1, .6)' },
    { translate: `${x * 14}px ${4 * u}px`, rotate: `${way * 2.5 * k}deg`, scale: `${large + 0.02} ${1 - 0.1 * k}`, offset: SLAMS, easing: 'cubic-bezier(.2, .7, .4, 1)' }, { translate: '0 0', rotate: '0deg', scale: '.99 1.02', offset: 0.92 }, { translate: '0 0', rotate: '0deg', scale: '1' }];
}
export const SLAMS = 0.76;
/** Its side has won: it hops, and once more. */
export function cheers(u: number, heavy: number): Keyframe[] {
  const up = (26 - 14 * heavy) * u, hop = (from: number, long: number, high: number): Keyframe[] => [
    { offset: from + long * 0.2, translate: `0 ${(3 * u).toFixed(1)}px`, scale: '1.04 .93', easing: 'cubic-bezier(.2, .7, .4, 1)' }, { offset: from + long * 0.55, translate: `0 ${(-up * high).toFixed(1)}px`, scale: '.98 1.03', easing: 'cubic-bezier(.6, 0, .8, .3)' }, { offset: from + long * 0.85, translate: '0 0', scale: '1.05 .92', easing: 'ease-out' }];
  return [{ translate: '0 0', scale: '1' }, ...hop(0, 0.55, 1), ...hop(0.5, 0.45, 0.6), { translate: '0 0', scale: '1' }];
}

/** Sent: its motor turns over, it shivers on its springs, and it is off. It is moved meanwhile, and one of a crowd steps out larger, for one sees who is sent. */
export function revs(way: 1 | -1, u: number, grown = 1): Keyframe[] {
  const at = (part: number, x: number, y: number, turn: number, scale: string, easing = 'linear', grows = 0): Frame => [part, x * way * u, y * u, turn * way, easing, scale, grows];
  return played(1, [at(0, 0, 0, 0, '1'), at(0.12, -5, 5, -4, '1.05 .92', 'linear', 0.5), at(0.2, -2, 5, -3, '1.05 .93', 'linear', 0.8), at(0.28, -6, 5, -4, '1.05 .92', 'linear', 1), at(0.36, -2, 5, -3, '1.04 .94', 'cubic-bezier(.2, .8, .4, 1)', 1),
    at(0.62, 8, -20, 7, '.97 1.05', 'cubic-bezier(.6, 0, .9, .5)', 0.8), at(0.8, 3, 3, 1, '1.05 .94', 'ease-out', 0.2), at(1, 0, 0, 0, '1')], grown);
}

/** When it touches the floor, of its way. */
export const LANDS = 0.8;
/** The way of a part that is shot off: large up out of the robot and before the smoke, over in one turn, slow at the top so that one sees what it is, hard down
 * onto the floor, and one short hop there. It went up with the scraps, small and spinning, and was one of them (the film report, 2026-12-29). From where it sat, seen from where it comes to lie. */
export function thrown(from: { x: number; y: number; grown: number; turn: number }, way: 1 | -1, u: number): Keyframe[] {
  const high = 150 * u + Math.abs(from.x) * 0.16, turns = way * 360;
  return Array.from({ length: 21 }, (_, i) => {
    const o = i / 20, s = Math.min(1, o / LANDS), hop = o > LANDS ? (o - LANDS) / (1 - LANDS) : 0;
    const t = s - Math.sin(s * Math.PI * 2) * -0.09, left = 1 - t, near = 1 + 0.4 * Math.sin(Math.min(1, s * 1.15) * Math.PI); // quick, slow at the top, quick
    return {
      offset: o, easing: 'linear',
      translate: `${(from.x * left).toFixed(1)}px ${(from.y * left - high * 4 * t * left - 16 * u * 4 * hop * (1 - hop)).toFixed(1)}px`,
      rotate: `${(from.turn * left - turns * left * (1 - 0.25 * t) + way * 9 * Math.sin(hop * Math.PI)).toFixed(1)}deg`, scale: ((1 + (from.grown - 1) * left) * near).toFixed(3),
    };
  });
}
/** The fight is over and the robots are home: what lies at the wall is drawn down the line over the concrete, in two jerks, to where it is taken up. As long as its sound (`slides`). */
export const SLIDES = 330;
export const drawnDown = (from: { x: number; y: number; grown: number }): Keyframe[] => [[0, 1], [0.42, 0.42], [0.54, 0.36], [1, 0]].map(([offset, left], i) => ({
  offset, easing: i % 2 ? 'linear' : 'cubic-bezier(.3, 0, .3, 1)', translate: `${(from.x * left).toFixed(1)}px ${(from.y * left).toFixed(1)}px`, scale: (1 + (from.grown - 1) * left).toFixed(3), rotate: `${[0, -4, -3, 0][i]}deg`,
}));

/** The moments of what lasts `all` ms, as shares of it: those `held` count from the hit, up to the end of the breath (`holds`), those of `then` from there. Never one before another, however short the
 * breath: a workshop that was brought down by no blow had none, and the page threw at the end of the match (2026-12-29). */
export function inOrder(held: readonly (readonly [number, number])[], then: readonly (readonly [number, number])[], holds: number, all: number): [number, number][] {
  let last = 0;
  return [...held.map(([ms, n]) => [Math.min(ms, holds), n] as const), ...then.map(([ms, n]) => [holds + ms, n] as const)].map(([ms, n]) => [last = Math.min(1, Math.max(last, ms / all)), n]);
}
