/** The rules' own log of a move, read as what is seen of it: two robots that hit each other, what goes on into the workshop. */
import type { Beat, Step, Who } from '../../types';
import { isShot } from './strike';
import { isPart, other, type Clankers, type Robot } from './types';

interface Told {
  what: string;
  side?: Who;
  robot?: string;
  part?: string;
  card?: string;
  target?: string;
  amount?: number;
  left?: number;
  by?: string;
  /** What took it off the workshop: a card's name, or "overtime". */
  cause?: string;
  attacker?: string;
  blocker?: string;
  hit?: number;
  back?: number;
  through?: number;
  off?: string[];
  /** It is what a card's hit on a robot left. */
  goes_on?: boolean;
}

/** What a beat of ours carries beside the frame's fields. */
export interface Blow {
  hit?: number;
  back?: number;
  through?: number;
  /** Whose workshop took what was left. */
  side?: Who;
  off?: string[];
  broken?: string[];
  /** Nobody goes for this hit, a card throws it: out of the robot that wears the card, out of the workshop whose program it is, or a machine does. */
  thrown?: string;
  /** One of several who get through to the same workshop: the how manieth, of how many. `run`: so many of them struck right before it; `next`: who strikes right after it.
   * `heavy`: the how manieth takes most of it, the last one if several do; `kills`: the last of them brings the workshop down. */
  volley?: { nth: number; of: number; run: number; next: string[]; heavy: number; kills?: boolean };
  /** Overtime: the press over the workshops does it. */
  press?: boolean;
}

/** When the parts of a blow fall, in ms from its start. One clock for the figures, the pieces, the numbers and the sounds. */
export interface Clock {
  /** Until then it draws back; a gun fires then. */
  winds: number;
  /** It is there, and the picture stands still for a moment. */
  hits: number;
  /** Who is hit gives way, loses what is shot off, breaks; what is left of the hit sets off for the workshop. */
  gives: number;
  /** And is there. */
  arrives: number;
  ends: number;
}
/** The clock of a blow that has `ms` in all. A crowd's and the fast pace's are shorter in every part. */
export function clockOf(ms: number): Clock {
  const all = Math.max(220, Math.min(1000, ms)), winds = Math.min(180, all * 0.19), hits = winds + Math.min(95, all * 0.105), gives = hits + Math.max(24, Math.min(80, all * 0.085));
  return { winds, hits, gives, arrives: gives + all * 0.22, ends: all * 0.96 };
}
type Row = Omit<NonNullable<Blow['volley']>, 'next'>;
/** Of a row one blow has all the weight: the picture is held, the hall goes white, and it is the loudest. That is the heaviest, and whichever ends the match; the last
 * one had it before, and one flinched at a 1 after a 7 (the critic, 2026-12-23). */
export const weighs = ({ nth, of, heavy, kills }: Pick<Row, 'nth' | 'of' | 'heavy' | 'kills'>): boolean => nth === heavy || (!!kills && nth === of - 1);
/** In a row of blows the next one is on its way while the one before still walks home; the one with all the weight draws back furthest, and is held. */
function volleyed({ winds, hits, gives, arrives }: Clock, row: Row, ms: number): Clock {
  if (!weighs(row)) return { winds, hits, gives, arrives, ends: Math.max(ms, 430) };
  const more = Math.min(130, ms * 0.13), holds = Math.min(90, ms * 0.1);
  return { winds: winds + more, hits: hits + more, gives: gives + more + holds, arrives: arrives + more + holds, ends: Math.max(ms, 700) };
}
/** Over the line and up to the other workshop is far for one that goes by hand, and one that shoots out of a crowd steps out of it first: they are given the time to be seen. */
const farther = (c: Clock, shoots: boolean): Clock => {
  const more = c.ends * 0.14;
  return { ...c, winds: c.winds + (shoots ? more : 0), hits: c.hits + more, gives: c.gives + more, arrives: c.arrives + more };
};
/** How long a blow of a row takes, in ms at the usual pace: faster and faster, and the one with all the weight long. The first one after a fight (`run` 0) has its way still to go, and the last has to walk home. */
export const volleyOf = (row: Omit<Row, 'run'> & { run?: number }): number => (weighs(row) ? 1000
  : Math.max(row.nth === row.of - 1 ? 440 : 215, 600 * 0.77 ** (row.run === 0 ? Math.min(row.nth, 1) : row.nth)));
/** What the frame makes of one that says it lasts 1, the `nth` of its kind in a row, on somebody's workshop (`pace.ts`). */
const PACED = (nth: number): number => 1300 * 0.42 * Math.max(0.5, 0.82 ** nth);

/** Somebody who stands in the hall goes at somebody: the others are only what comes of it, or of a card. */
export const isBlow = (b: Beat | null, board: Clankers): b is Beat & Blow => !!b && /^(clash|blow|shot)$/.test(b.kind) && !!b.source && !!b.targets?.length
  && (sideOf(board, b.source) !== null || b.source === board.you.core || b.source === board.foe.core);
/** The clock of any beat. `board`: as it was before it. What nobody strikes for, and nobody throws, is there at once. */
export function timesOf(b: Beat & Blow, board: Clankers, ms: number): Clock {
  const plain = b.volley ? volleyed(clockOf(ms), b.volley, ms) : clockOf(ms), shoots = !!b.source && isShot(styleOf(board, b.source));
  const clock = b.kind === 'blow' && b.source && sideOf(board, b.source) && (b.volley ? ownClock(b.volley) : !shoots) ? farther(plain, shoots) : plain;
  if (b.kind === 'repair') return { ...clock, winds: 0, hits: 0, gives: 0, arrives: 0 };
  return b.thrown || b.press || isBlow(b, board) ? clock : { ...clock, winds: 0, hits: 0, gives: clock.gives - clock.hits, arrives: clock.arrives - clock.hits };
}

/** The first of a row sets out as its blow begins, and so does the one with all the weight, which is waited for; the others are on their way before. */
const ownClock = (row: Row): boolean => row.run === 0 || weighs(row);
/** How long one of a row is seen to come before it strikes, in ms at the usual pace. */
const COMES = 470;
/** What the frame makes of `volleyOf`, for the blows of a row beside each other: one that says less than 1 strikes where the eye is already, and gets .82 of it. */
const told = (row: Row): number => volleyOf(row) * (row.run > 0 && volleyOf(row) <= PACED(row.run) ? 0.82 : 1);
/** One of a row that sets out while others still strike: when, in ms from the beginning of the beat on the screen, and how long before its own beat begins. */
export interface SetsOut { wait: number; lead: number; /** How long its own beat will have. */ takes: number }
/** Who of a row is on its way, or sets out, during this beat, which has `ms`. `quick`: 1 at the usual pace, less on a faster one. */
export function setsOut({ volley }: Blow, ms: number, quick = 1): Map<string, SetsOut> {
  const out = new Map<string, SetsOut>();
  if (!volley) return out;
  const { next, ...row } = volley, real = ms / told(row);
  let begins = ms;
  next.forEach((id, i) => {
    const its = { ...row, nth: row.nth + 1 + i, run: row.run + 1 + i }, takes = told(its) * real, wait = Math.max(0, begins - Math.max(0, COMES * quick - clockOf(takes).hits));
    if (wait < ms && !ownClock(its)) out.set(id, { wait, lead: begins - wait, takes });
    begins += takes;
  });
  return out;
}

const name = (board: Clankers, id: string | undefined): string => {
  const card = id ? board.cards[id] : undefined;
  return (card as Robot | undefined)?.called ?? card?.name ?? 'a robot';
};
const comeOff = (board: Clankers, parts: readonly string[]) => `${parts.map((p) => name(board, p)).join(', ')} ${parts.length > 1 ? 'come' : 'comes'} off`;
const SHOP: Record<Who, string> = { you: 'your workshop', foe: 'their workshop' };
/** The program a move runs: the one that is played, or an old one that a robot runs once more. */
export const programOf = (step: Pick<Step, 'kind' | 'source' | 'targets'>, board: Clankers, after: Clankers = board): string | null => {
  const id = step.kind === 'run' ? step.source : step.kind === 'act' ? step.targets[0] : null;
  return id && (board.cards[id] ?? after.cards[id])?.kind === 'program' ? id : null;
};
export const sideOf = (board: Clankers, id: string): Who | null => (board.you.robots.includes(id) ? 'you' : board.foe.robots.includes(id) ? 'foe' : null);

export function beat(raw: Record<string, unknown>, board: Clankers, step: Step<Clankers>): (Beat & Blow) | null {
  const e = raw as unknown as Told, then = step.board;
  const set: Record<string, unknown> = {};

  /** What fell off one of them lies in the yard. */
  const falls = (parts: readonly string[]) => {
    const fell = parts.filter((p) => then.yard.includes(p) && !board.yard.includes(p));
    if (!fell.length) return;
    set.yard = [...new Set([...((set.yard as string[] | undefined) ?? board.yard), ...fell])];
    for (const p of fell) set[p] = then.cards[p];
  };
  /** A robot as the move leaves it: smaller, or no longer there. */
  const after = (id: string, off: readonly string[] = []): boolean => {
    const side = sideOf(board, id);
    if (!side) return false;
    if (then[side].robots.includes(id)) {
      const now = board.cards[id] as Robot;
      set[id] = { ...now, ...then.cards[id], sent: now.sent };
      for (const p of (then.cards[id] as Robot).parts) if (then.cards[p]) set[p] = then.cards[p];
    } else {
      set[`${side}.robots`] = ((set[`${side}.robots`] as string[] | undefined) ?? board[side].robots).filter((r) => r !== id);
    }
    falls([...off, ...(then[side].robots.includes(id) ? [] : (board.cards[id] as Robot).parts)]);
    return !then[side].robots.includes(id);
  };

  /** Who throws what no robot dealt by hand: the one that wears the card, or the AI whose program it is. */
  const throws = (card: string | null, by: Who | null): string | undefined => {
    const worn = card ? [...board.you.robots, ...board.foe.robots].find((id) => id === card || (board.cards[id] as Robot).parts?.includes(card)) : undefined;
    return worn ?? (card && by ? board[by].core : undefined);
  };
  /** The other half of the same hit on a robot: the rules tell what comes off first, and then how hard it was. */
  const nth = (step.beats as unknown[] | undefined)?.indexOf(raw) ?? -1;
  const beside = (way: 1 | -1, what: string): Told | undefined => {
    const half = nth < 0 ? undefined : (step.beats[nth + way] as unknown as Told | undefined);
    return half?.what === what && half.robot === e.robot ? half : undefined;
  };

  switch (e.what) {
    case 'clash': {
      const off = e.off ?? [];
      const broken = [e.attacker!, e.blocker!].filter((id) => after(id, off.filter((p) => (board.cards[id] as Robot | undefined)?.parts?.includes(p))));
      if (e.through && e.side) set[`${e.side}.workshop`] = Math.max(0, board[e.side].workshop - e.through);
      const lost = off.length ? `; ${comeOff(board, off)}` : '';
      return {
        kind: 'clash', source: e.attacker, targets: [e.blocker!], set, lasts: 1.6, hit: e.hit, back: e.back, through: e.through, side: e.side, off, broken,
        says: `${name(board, e.attacker)} hits ${name(board, e.blocker)} for ${e.hit}, and takes ${e.back}${lost}${broken.length ? `; ${broken.map((id) => name(board, id)).join(' and ')} ${broken.length > 1 ? 'break' : 'breaks'}` : ''}${e.through ? `; ${e.through} goes on into ${e.side ? SHOP[e.side] : 'the workshop'}` : ''}`,
      };
    }
    case 'workshop': {
      if (!e.side || !e.amount || board[e.side].workshop <= 0) return null; // it is down already: whoever else was sent has nothing left to hit
      set[`${e.side}.workshop`] = Math.max(0, board[e.side].workshop - e.amount);
      const by = e.by && !e.goes_on && board.cards[e.by] ? e.by : null, them = board[other(e.side)];
      const wears = by || e.goes_on ? undefined : [them.core, ...them.robots].find((id) => [id, ...((board.cards[id] as Robot | undefined)?.parts ?? [])].some((c) => board.cards[c]?.name === e.cause));
      // Several of a crowd that get through, one after another.
      const row = by && nth >= 0 ? (step.beats as unknown as Told[]).filter((x) => x.what === 'workshop' && x.side === e.side && !!x.by && !x.goes_on && !!sideOf(step.board, x.by)) : [];
      const at = row.indexOf(e), had = row.slice(0, Math.max(0, at)).reduce((n, x) => n + x.amount!, board[e.side].workshop);
      const falls_ = row.findIndex((_, i) => row.slice(0, i + 1).reduce((n, x) => n + x.amount!, 0) >= had); // the one that brings it down is the last
      const of = falls_ < 0 ? row.length : falls_ + 1;
      /** Right before it, or right after it, without a fight between: that has its own time. */
      const beside_ = (way: 1 | -1): Told[] => {
        const all: Told[] = [];
        for (let i = nth + way; row.includes(step.beats[i] as unknown as Told) && row.indexOf(step.beats[i] as unknown as Told) < of; i += way) all.push(step.beats[i] as unknown as Told);
        return all;
      };
      const most = Math.max(...row.slice(0, of).map((x) => x.amount!)), heavy = row.slice(0, of).reduce((last, x, i) => (x.amount === most ? i : last), 0);
      const volley = row.length > 2 && at >= 0 ? { nth: at, of, run: beside_(-1).length, next: beside_(1).map((x) => x.by!), heavy, kills: falls_ >= 0 || undefined } : undefined;
      return {
        kind: 'blow', source: by, targets: [board[e.side].core], set, lasts: volley ? volleyOf(volley) / PACED(volley.run) : e.cause === 'overtime' ? 1.8 : 1.25, volley, press: e.cause === 'overtime' || undefined, side: e.side, through: e.amount, thrown: wears,
        says: e.goes_on ? `${e.amount} goes on into ${SHOP[e.side]}` : by ? `${name(board, by)} hits ${SHOP[e.side]} for ${e.amount}` : `${e.cause === 'overtime' ? 'Overtime' : e.cause} takes ${e.amount} off ${SHOP[e.side]}`,
      };
    }
    case 'hit': {
      if (!e.robot || !sideOf(board, e.robot)) return null;
      const sets = (step.beats as unknown as Told[] | undefined)?.slice(0, Math.max(0, nth)).filter((x) => !/^(off|hit|breaks)$/.test(x.what)).pop()?.what === 'attack';
      const wets = sets && !e.by ? board[other(sideOf(board, e.robot)!)].machines.find((id) => /sprinkler/.test(board.cards[id]?.art)) : undefined;
      const off = beside(-1, 'off')?.off ?? [], broken = after(e.robot, off) ? [e.robot] : [], source = e.by ?? programOf(step, board) ?? (step.source !== e.robot ? step.source : null); // an old program that is run once more strikes by itself, and not the robot that runs it
      return {
        kind: 'shot', source, targets: [e.robot], set, hit: e.amount, broken, off, thrown: wets ?? (source && sideOf(board, source) ? undefined : throws(source, step.by)),
        says: `${name(board, e.robot)} takes ${e.amount}${broken.length ? ' and breaks' : ''}${off.length ? `; ${comeOff(board, off)}` : ''}`,
      };
    }
    case 'off': {
      const now = e.robot ? (board.cards[e.robot] as Robot | undefined) : undefined;
      const off = (e.off ?? [e.part!]).filter((p) => now?.parts?.includes(p)), side = sideOf(board, e.robot!);
      if (!now || !side || !off.length || !off.some((p) => then.yard.includes(p))) return null; // unbolted, and nobody was hit: it goes from there to another robot, or into a hand
      if (beside(1, 'hit')) return null; // it comes off as that hit lands
      if (then[side].robots.includes(e.robot!)) after(e.robot!, off);
      else { // the hit that takes them off breaks it as well, and that is seen next
        const less = (of: 'power' | 'body') => off.reduce((n, p) => n - (board.cards[p]?.[of] ?? 0), now[of]);
        set[e.robot!] = { ...now, parts: now.parts.filter((p) => !off.includes(p)), power: less('power'), body: less('body') };
        falls(off);
      }
      return { kind: 'off', targets: [e.robot!], set, off, says: `${comeOff(board, off)} ${name(board, e.robot)}` };
    }
    case 'breaks': {
      if (!e.robot || !sideOf(board, e.robot)) return null; // it was seen to break already
      after(e.robot);
      return { kind: 'break', targets: [e.robot], set, broken: [e.robot], says: `${name(board, e.robot)} breaks` };
    }
    case 'repair': {
      const now = e.robot ? (board.cards[e.robot] as Robot | undefined) : undefined;
      if (!now || typeof now.body !== 'number' || !e.amount) return null;
      set[`${e.robot}.body`] = now.body + e.amount;
      return { kind: 'repair', targets: [e.robot!], set, good: true, says: `${name(board, e.robot)} is mended by ${e.amount}` };
    }
    default:
      return null;
  }
}

/** How a robot comes at the other: by the weapon outermost on it. */
export type Style = 'gun' | 'lob' | 'saw' | 'lance' | 'buzz' | 'ram';
const STYLES: Record<string, Style> = {
  modular_railgun: 'gun', forge_cannon: 'gun', apex_coilgun: 'gun', stunner_arm: 'gun', anvil_drone: 'gun', scout_drone: 'gun', cipher_rotor: 'saw',
  riot_mortar: 'lob', buzzsaw_arm: 'saw', buzzsaw_mk_iii: 'saw', tickle_saw: 'saw', logic_lance: 'lance', heuristic_lance: 'lance', decoder_spike: 'lance',
  riot_baton: 'lance', joybuzzer: 'buzz',
};
export function styleOf(board: Clankers, id: string): Style {
  const robot = board.cards[id] as Robot | undefined;
  const parts = [...(robot?.parts ?? [])].reverse().map((p) => board.cards[p]).filter((c) => c && isPart(c) && !!c.power);
  for (const c of [...parts, robot]) {
    const style = c && STYLES[c.art.split('/').pop()!.replace('.png', '')];
    if (style) return style;
  }
  return 'ram';
}
