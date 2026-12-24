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
  /** A machine that hit it on its way, or has run dry. */
  machine?: string;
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
  /** Somebody took it off the workshop because this one broke, or came off. */
  answers?: string;
}

/** What somebody takes off a workshop for each that breaks or comes off (Joyful Walker). It is told with the one it answers: nine broke, and
 * only then nine blows of 1 came by themselves, four seconds of them (the critic, 2026-12-24). */
export interface Answer {
  side: Who;
  amount: number;
  /** The robots that do it. */
  by: string[];
  /** So much of the row has fallen before it, and so much falls in all. */
  nth: number;
  of: number;
  /** It brings the workshop down. */
  kills?: boolean;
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
  /** Whoever strikes fires from where it stands, whatever it wears (Mortar Lieutenant). */
  home?: boolean;
  /** Nobody goes for this hit, a card throws it: out of the robot that wears the card, out of the workshop whose program it is, or a machine does. */
  thrown?: string;
  /** The machine that is empty now, and falls to pieces. */
  dry?: string;
  /** One of several who get through to the same workshop: the how manieth, of how many. `run`: so many of them struck right before it; `next`: who strikes right after it.
   * `heavy`: the how manieth takes most of it, the last one if several do; `kills`: the last of them brings the workshop down. */
  volley?: { nth: number; of: number; run: number; next: string[]; heavy: number; kills?: boolean };
  /** Overtime: the press over the workshops does it. */
  press?: boolean;
  answers?: Answer[];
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
/** The last of a long row has the weight, as in a row of blows, and so has whichever ends the match. */
export const closes = ({ nth, of, amount, kills }: Answer): boolean => !!kills || (of > 3 && nth + amount >= of);
/** The first ones are to be understood; from the third on each is a little shorter, and the frame makes them shorter still (`pace.ts`): 200 ms at the least. */
const answered = (all: readonly Answer[]): number => (all.some(closes) ? 1.6 : Math.max(0.9, 0.97 ** Math.max(0, Math.max(...all.map((a) => a.nth)) - 1)));
/** What the workshop of a side loses in a beat, and how many ms after its start that is there: at once, or by way of a robot. */
export function lossOf(b: Beat & Blow, side: Who, clock: Clock): { amount: number; at: number } | null {
  const amount = (b.side === side ? b.through ?? 0 : 0) + (b.answers?.find((a) => a.side === side)?.amount ?? 0);
  return amount ? { amount, at: b.kind === 'blow' ? clock.hits : clock.arrives } : null;
}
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
  const plain = b.volley ? volleyed(clockOf(ms), b.volley, ms) : clockOf(ms), shoots = !!b.source && isShot(strikesAs(b, board));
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

/** It was there when the move began, and stands no longer. */
const isGone = (board: Clankers, id: string): boolean => id in board.cards && !(['you', 'foe'] as const).some((who) => board[who].robots.some((r) => r === id || (board.cards[r] as Robot).parts?.includes(id)));

export function beat(raw: Record<string, unknown>, board: Clankers, step: Step<Clankers>): (Beat & Blow) | null {
  const e = raw as unknown as Told, then = step.board;
  const set: Record<string, unknown> = {};

  /** What stands no longer after this beat: robots, and parts that came off. */
  const gone: string[] = [];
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
      gone.push(...(now.parts ?? []).filter((p) => !(then.cards[id] as Robot).parts?.includes(p)));
      set[id] = { ...now, ...then.cards[id], sent: now.sent };
      for (const p of (then.cards[id] as Robot).parts) if (then.cards[p]) set[p] = then.cards[p];
    } else {
      gone.push(id, ...((board.cards[id] as Robot).parts ?? []));
      set[`${side}.robots`] = ((set[`${side}.robots`] as string[] | undefined) ?? board[side].robots).filter((r) => r !== id);
    }
    falls([...off, ...(then[side].robots.includes(id) ? [] : (board.cards[id] as Robot).parts)]);
    return !then[side].robots.includes(id);
  };

  /** Who of a side wears a card of that name: its AI, or robots. */
  const wearers = (side: Who, card: string | undefined): string[] => [board[side].core, ...board[side].robots].filter((id) => [id, ...((board.cards[id] as Robot | undefined)?.parts ?? [])].some((c) => board.cards[c]?.name === card));
  /** What the rules took off a workshop in this move, up to what brought it down; what came after that is never told. */
  const lossesOf = (side: Who): Told[] => {
    const all = (step.beats ?? []) as unknown as Told[], loses = (x: Told) => (x.side !== side ? 0 : x.what === 'workshop' ? x.amount ?? 0 : x.what === 'clash' ? x.through ?? 0 : 0);
    let left = board[side].workshop + all.filter((x, i) => i < all.indexOf(raw as unknown as Told) || (x.answers && isGone(board, x.answers))).reduce((n, x) => n + loses(x), 0);
    return all.filter((x) => loses(x) && left > 0 && ((left -= loses(x)), true));
  };
  /** The beat, with what somebody takes off a workshop for what is gone in it. */
  const withAnswers = (b: Beat & Blow): Beat & Blow => {
    const answers: Answer[] = [], late = (step.beats as unknown as Told[] | undefined)?.some((x) => x.answers && gone.includes(x.answers));
    if (!late) return b;
    let { says } = b;
    for (const side of ['you', 'foe'] as const) {
      const row = lossesOf(side).filter((x) => x.answers), mine = row.filter((x) => gone.includes(x.answers!)), left = Number(set[`${side}.workshop`] ?? board[side].workshop);
      if (!mine.length || left <= 0) continue;
      const sum = (of: Told[]) => of.reduce((n, x) => n + x.amount!, 0), amount = sum(mine), { cause } = mine[0], all = wearers(other(side), cause), stay = all.filter((id) => then[other(side)].robots.includes(id));
      set[`${side}.workshop`] = Math.max(0, left - amount);
      answers.push({ side, amount, by: (stay.length ? stay : all).slice(0, mine.filter((x) => x.answers === mine[0].answers).length), nth: sum(row.filter((x) => isGone(board, x.answers!))), of: sum(row), kills: left <= amount || undefined });
      says += `; ${cause} takes ${amount} off ${SHOP[side]}`;
    }
    // Whoever still breaks once the workshop is down has nothing more to add.
    return { ...b, answers, says, lasts: b.kind === 'clash' ? b.lasts : (b.lasts ?? 1) * (answers.length ? answered(answers) : 0.5) };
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
      return withAnswers({
        kind: 'clash', source: e.attacker, targets: [e.blocker!], set, lasts: 1.6, hit: e.hit, back: e.back, through: e.through, side: e.side, off, broken,
        says: `${name(board, e.attacker)} hits ${name(board, e.blocker)} for ${e.hit}, and takes ${e.back}${lost}${broken.length ? `; ${broken.map((id) => name(board, id)).join(' and ')} ${broken.length > 1 ? 'break' : 'breaks'}` : ''}${e.through ? `; ${e.through} goes on into ${e.side ? SHOP[e.side] : 'the workshop'}` : ''}`,
      });
    }
    case 'workshop': {
      if (!e.side || !e.amount || board[e.side].workshop <= 0) return null; // it is down already: whoever else was sent has nothing left to hit
      if (e.answers && isGone(board, e.answers)) return null; // it was told with the one it answers
      set[`${e.side}.workshop`] = Math.max(0, board[e.side].workshop - e.amount);
      const by = e.by && !e.goes_on && board.cards[e.by] ? e.by : null;
      const wears = by || e.goes_on ? undefined : wearers(other(e.side), e.cause)[0];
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
      const wets = e.machine && board.cards[e.machine] ? e.machine : undefined, water = wets && board.cards[wets].water;
      if (water && !(step.beats as unknown as Told[]).slice(0, nth).some((x) => x.machine === wets)) set[`${wets}.water`] = water - 1; // an attack takes one, however many go
      const off = beside(-1, 'off')?.off ?? [], broken = after(e.robot, off) ? [e.robot] : [], source = e.by ?? programOf(step, board) ?? (step.source !== e.robot ? step.source : null); // an old program that is run once more strikes by itself, and not the robot that runs it
      return withAnswers({
        kind: 'shot', source, targets: [e.robot], set, hit: e.amount, broken, off, home: (step.kind === 'act' && source === step.source && !!sideOf(board, source!)) || undefined, thrown: wets ?? (source && sideOf(board, source) ? undefined : throws(source, step.by)),
        says: `${name(board, e.robot)} takes ${e.amount}${broken.length ? ' and breaks' : ''}${off.length ? `; ${comeOff(board, off)}` : ''}`,
      });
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
        gone.push(...off);
        falls(off);
      }
      return withAnswers({ kind: 'off', targets: [e.robot!], set, off, says: `${comeOff(board, off)} ${name(board, e.robot)}` });
    }
    case 'breaks': {
      if (!e.robot || !sideOf(board, e.robot)) return null; // it was seen to break already
      after(e.robot);
      return withAnswers({ kind: 'break', targets: [e.robot], set, broken: [e.robot], says: `${name(board, e.robot)} breaks` });
    }
    case 'dry': {
      if (!e.machine || !e.side || !board[e.side].machines.includes(e.machine)) return null;
      set[`${e.side}.machines`] = board[e.side].machines.filter((id) => id !== e.machine);
      return { kind: 'dry', side: e.side, dry: e.machine, set, lasts: 0.8, says: `${name(board, e.machine)} is empty` };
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
/** The same of one that strikes in a beat: one that fires from home lobs its shell, though it wears a saw. With one it drove up to its target (the critic, 2026-12-24). */
export const strikesAs = (b: Beat & Blow, board: Clankers, id = b.source!): Style => (b.home && id === b.source ? 'lob' : styleOf(board, id));
