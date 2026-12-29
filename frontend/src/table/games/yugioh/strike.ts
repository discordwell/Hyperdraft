/** One blow in three parts, all on one clock: it rears back, it meets (the picture stands still for a moment), and what is struck gives
 *  way. Every drawing, piece and sound of it is set by `meets`. */
import { say } from '../../audio';
import { fromNow, still } from '../../kit/motion';
import { chips, dust, footOf, jolt, streak, type Way } from './grit';
import type { BlowKind } from './Blow';
import type { How } from './pieces';
import type { Side } from './types';

/** How each side was struck in the last blow: whoever falls of it comes apart that way (Shards.tsx). */
export const wounds: Partial<Record<Side, How>> = {};

/** How long it holds still where the two meet, and how long after that all of it is over, as a part of the way there. */
const BACK = 0.65, HOLDS = 0.32, AFTER = 1.5;
const LONGEST = 620, MEETS = 0.4;
/** The one that ends the match: it is there a little before its beat is over, so that whoever falls breaks after it; and what comes after it. */
const LAST = 0.82, LAST_AFTER = 620;

/** How long the whole of a blow is and when in it the two meet, in ms, from the time of its beat. The one that ends the match (`last`) takes all of
 *  the time it has to come. One that runs into a life itself (`rams`) meets it as its beat ends: the next one takes from it. */
export function clockOf(beatMs: number, { lasts = 1, last, rams }: { lasts?: number; last?: boolean; rams?: boolean }): { whole: number; meets: number } {
  const meets = rams ? beatMs : last ? beatMs * LAST : Math.min(LONGEST, beatMs / lasts) * MEETS;
  return { meets, whole: meets + (last ? LAST_AFTER : meets * AFTER) };
}

/** How hard it is, 0 to 1: by what it takes from a life, or by who is felled. */
export const hardness = (damage: number, attack: number, fells: boolean): number => Math.min(1, Math.max(0.16, damage / 2400, attack / (fells ? 4600 : 9000)));

/** How long before the two meet the sound of what comes begins (sound.ts), in s: it is at its height there. */
const LEADS: Record<BlowKind, number> = { slash: 0.14, claws: 0.13, bite: 0.17, ram: 0.17, breath: 0.16, star: 0.22, bolt: 0.05, shot: 0.12, wave: 0.2, gust: 0.17 };

/** Those that go at their target themselves; the others send something. */
const NEAR: ReadonlySet<BlowKind> = new Set<BlowKind>(['slash', 'claws', 'bite', 'ram']);

export interface Strike {
  kind: BlowKind;
  /** Up the page is -1: the way of the blow. */
  way: -1 | 1;
  whole: number;
  meets: number;
  hard: number;
  /** The two bodies; no target when it goes at the player. */
  from: HTMLElement | null;
  to: HTMLElement | null;
  falls: { from: boolean; to: boolean };
  /** Where they meet, from the corner of the court. */
  at: { x: number; y: number };
  colours: { from: readonly string[]; to: readonly string[] };
  light: string;
  /** Where it is heard, -1 left and 1 right. */
  pan: number;
  /** The life it runs into, and how large that is written. */
  life?: { x: number; y: number; w: number; h: number };
  /** How much further it has to go to touch that, in px: it stands clear of the number, and what one sees of its front too. */
  short?: number;
  /** Whose life it takes from, and where that stands. */
  takes: { x: number; y: number; much: number }[];
  /** It takes the last of a life, there and then: it stays before it until `goOn`, and what flies off comes as the court breaks (Ruin.tsx). */
  ends?: boolean;
  /** The match ends with it, whomever it goes at. */
  last?: boolean;
}

const animates = (el: HTMLElement | null): el is HTMLElement => !!el && typeof el.animate === 'function';

/** A flash over the top of a stone, for as long as the picture stands. */
function whiten(body: HTMLElement, delay: number, ms: number) {
  const top = body.querySelector('.yg-top');
  if (!top) return;
  const white = document.createElement('i');
  white.className = 'yg-white';
  top.append(white);
  const goes = fromNow(white.animate([{ opacity: 1 }, { opacity: 0.9, offset: 0.45 }, { opacity: 0 }], { duration: ms, delay }));
  goes.onfinish = goes.oncancel = () => white.remove();
}

/** How far it turns as it strikes, by what it strikes with, in degrees. */
const swings = (kind: BlowKind): number => (kind === 'slash' ? 9 : kind === 'claws' ? -6 : 0);

/** How long before the last blow one hears it come, in s. */
const NEARS = 0.62;

const POISED = 230, LEANS = 300, BREATH = 820, EASES = 160;

/** While the other side has yet to answer, the attacker does not stand still: it goes `back` so many pixels from what it will strike,
 *  leans away from it, and breathes. The blow goes on from wherever that is. Gives back how to stop. */
export function poise(body: HTMLElement | null, kind: BlowKind, way: -1 | 1, back = 0): () => void {
  if (!animates(body)) return () => {};
  const at = (far: number, scale: number, turn: number): Keyframe => ({ translate: `0 ${(-way * (back + far * body.offsetHeight)).toFixed(1)}px`, scale: String(scale), rotate: `${(way * turn).toFixed(2)}deg` });
  const { translate, scale, rotate } = getComputedStyle(body), from: Keyframe = translate && translate !== 'none' ? { translate, scale, rotate } : { translate: '0 0', scale: '1', rotate: '0deg' }, delay = back ? 0 : POISED;
  if (back) body.style.translate = `0 ${(-way * back).toFixed(1)}px`;
  const turn = swings(kind) * 0.45 || 1.2, low = at(0.07, 0.985, turn * 0.7), high = at(0.125, 1.015, turn);
  const moves = still() ? [] : [
    body.animate([from, low], { duration: LEANS, delay, easing: 'cubic-bezier(.3, 0, .3, 1)' }),
    body.animate([low, high], { duration: BREATH, delay: delay + LEANS, easing: 'ease-in-out', iterations: Infinity, direction: 'alternate' }),
  ];
  return () => {
    const { translate, scale, rotate } = getComputedStyle(body), broke = !body.isConnected;
    moves.forEach((m) => m.cancel());
    if (broke) return; // its pieces fall where it stood
    body.style.translate = '';
    if (!still() && translate && translate !== 'none') body.animate([{ translate, scale, rotate }, { translate: '0 0', scale: '1', rotate: '0deg' }], { duration: EASES, easing: 'ease-out' });
  };
}

/** Sets the whole blow going; gives back how to take back what has not happened yet, and how one that stays at the life it has ended goes home. */
export function strike(s: Strike): { undo: () => void; goOn: () => void } {
  const met = s.meets / 1000, stops = !s.falls.to && !!s.to;
  say(s.kind, { after: Math.max(0, met - LEADS[s.kind]), gain: -5 + s.hard * 5, pan: s.pan });
  if (s.last) {
    say('nears', { after: Math.max(0, met - NEARS), pan: s.pan * 0.5 });
    say('last', { after: met, pan: s.pan * 0.6 });
  } else say(stops && !s.falls.from ? 'blocked' : s.hard > 0.62 ? 'slam' : s.hard > 0.24 ? 'hit' : 'graze', { after: met, gain: (s.hard > 0.62 ? (s.hard - 1) * 6 : 0) - (s.life && s.way === 1 ? 2 : 0), pan: s.pan }); // your own life says `hurt` at the same moment: one blow, not two
  let own: Animation | undefined, stays = !!s.ends;
  if (still()) return { undo: () => {}, goOn: () => {} };
  const { way, whole, meets, hard } = s, near = NEAR.has(s.kind), holds = meets * (s.last ? 0.14 : HOLDS), blocked = stops, at = (ms: number) => Math.min(1, ms / whole);
  const y = (part: number, body: HTMLElement) => `0 ${(way * part * body.offsetHeight).toFixed(1)}px`;
  if (animates(s.from)) {
    const b = s.from, turn = swings(s.kind), poised = getComputedStyle(b), stood = Math.abs(parseFloat(poised.translate.split(' ')[1]) || 0) / (b.offsetHeight || 1);
    const back = Math.max(near ? 0.2 + hard * 0.14 : 0.1 + hard * 0.05, stood + (near ? 0.1 : 0.02)); // from where it stood waiting
    // One that has struck a life springs back from it: what is left of that is to be read while it runs down.
    const further = (s.short ?? 0) / (b.offsetHeight || 1), hit = (near ? (s.life ? 0.3 : 0.2) : s.life ? 0.14 : 0.07) + further, after = s.falls.from ? -0.5 : blocked ? -0.34 : s.life ? -0.16 : near ? 0.24 : -0.12;
    own = fromNow(b.animate([
      { translate: poised.translate, scale: poised.scale, rotate: poised.rotate, easing: 'cubic-bezier(.2, .7, .4, 1)' },
      // The last time it rears up as high as it can, and hangs there until everybody has seen it.
      ...(s.last ? [{ translate: y(-back * 1.9, b), scale: '1.14', rotate: `${way * turn * 0.7}deg`, offset: at(meets * 0.42), easing: 'ease-in-out' }, { translate: y(-back * 2.1, b), scale: '1.17', rotate: `${way * turn}deg`, offset: at(meets * 0.84), easing: 'cubic-bezier(.8, 0, 1, .6)' }]
        : [{ translate: y(-back, b), scale: near ? '.97' : '1.05', rotate: `${way * turn}deg`, offset: at(meets * BACK), easing: 'cubic-bezier(.7, 0, 1, .7)' }]),
      { translate: y(hit, b), scale: near ? '1.07' : '1', rotate: `${-way * turn * 0.8}deg`, offset: at(meets), easing: 'linear' },
      { translate: y(hit, b), scale: near ? '1.07' : '1', rotate: `${-way * turn * 0.8}deg`, offset: at(meets + holds), easing: 'cubic-bezier(.1, .7, .3, 1)' },
      { translate: y(after, b), scale: '1', rotate: `${blocked || s.falls.from ? 5 : 0}deg`, offset: at(meets + holds + (whole - meets - holds) * (s.life ? 0.34 : 0.4)), easing: s.falls.from ? 'linear' : 'cubic-bezier(.4, 0, .3, 1)' },
      s.falls.from ? { translate: y(after - 0.05, b), rotate: '6deg' } : { translate: '0 0', scale: '1', rotate: '0deg' },
    ], { duration: whole }));
    if (s.falls.from) whiten(b, meets, holds * 2.2);
  }
  if (animates(s.to)) {
    const b = s.to, gives = s.falls.to ? 0.26 : 0.06 + hard * 0.05;
    whiten(b, meets, holds * (s.falls.to ? 2.4 : 1.4));
    fromNow(b.animate([
      { translate: '0 0', rotate: '0deg' }, { translate: y(gives * 0.3, b), rotate: '0deg', offset: 0.12 }, { translate: y(gives * 0.3, b), rotate: '0deg', offset: 0.26, easing: 'cubic-bezier(.1, .7, .3, 1)' },
      { translate: y(gives, b), rotate: s.falls.to ? '-4deg' : '0deg', offset: 0.55 },
      s.falls.to ? { translate: y(gives * 1.1, b), rotate: '-5deg' } : { translate: '0 0', rotate: '0deg' },
    ], { duration: whole - meets, delay: meets }));
  }
  const timer = setTimeout(() => {
    const push: Way = [0, way];
    jolt(push, s.last ? 17 : blocked ? 2 + hard * 3 : 2 + hard * 9);
    if (s.ends) return;
    if (s.falls.from || !blocked) chips(s.at.x, s.at.y, [0, s.falls.from && !s.falls.to ? -way : way], hard, s.falls.from && !s.falls.to ? s.colours.from : s.colours.to);
    if (s.life) chips(s.life.x + s.life.w * 0.3, s.life.y, [1, way * 0.3], hard * 0.7, s.colours.to);
    if (blocked) chips(s.at.x, s.at.y, [0, -way], 0.12 + hard * 0.3, ['#fff6d8', '#ffdf8a', '#ffffff']);
    dust(s.life ?? footOf(s.to ?? s.from), hard * 0.7);
    for (const life of s.takes) streak(s.at, life, '#ff3d30', Math.max(120, whole - meets), life.much);
  }, meets);
  const rests = s.ends ? setTimeout(() => { if (stays) own?.pause(); }, meets + holds + (whole - meets - holds) * 0.34) : undefined; // sprung back, and there it stays
  return {
    undo: () => {
      clearTimeout(timer);
      clearTimeout(rests);
    },
    goOn: () => {
      stays = false;
      if (own?.playState === 'paused') own.play();
    },
  };
}
