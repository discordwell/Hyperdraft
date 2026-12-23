/** The rules' own log of a move, read as what is seen of it: two robots that hit each other, what goes on into the workshop. */
import type { Beat, Step, Who } from '../../types';
import { isPart, type Clankers, type Robot } from './types';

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
  /** Unbolted, and nobody was hit: what comes off goes to another robot, or into a hand. */
  loose?: boolean;
  broken?: string[];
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
/** Somebody who stands in the hall goes at somebody: the others are only what comes of it, or of a card. */
export const isBlow = (b: Beat | null, board: Clankers): b is Beat & Blow => !!b && /^(clash|blow|shot)$/.test(b.kind) && !!b.source && !!b.targets?.length
  && (sideOf(board, b.source) !== null || b.source === board.you.core || b.source === board.foe.core);
/** The clock of any beat. `board`: as it was before it. What nobody strikes for is there at once. */
export function timesOf(b: Beat, board: Clankers, ms: number): Clock {
  const clock = clockOf(ms);
  if (b.kind === 'repair') return { ...clock, winds: 0, hits: 0, gives: 0, arrives: 0 };
  return isBlow(b, board) ? clock : { ...clock, winds: 0, hits: 0, gives: clock.gives - clock.hits, arrives: clock.arrives - clock.hits };
}

const name = (board: Clankers, id: string | undefined): string => {
  const card = id ? board.cards[id] : undefined;
  return (card as Robot | undefined)?.called ?? card?.name ?? 'a robot';
};
const comeOff = (board: Clankers, parts: readonly string[]) => `${parts.map((p) => name(board, p)).join(', ')} ${parts.length > 1 ? 'come' : 'comes'} off`;
const SHOP: Record<Who, string> = { you: 'your workshop', foe: 'their workshop' };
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
      if (!e.side || !e.amount) return null;
      set[`${e.side}.workshop`] = Math.max(0, board[e.side].workshop - e.amount);
      const by = e.by && !e.goes_on && board.cards[e.by] ? e.by : null;
      return {
        kind: 'blow', source: by, targets: [board[e.side].core], set, lasts: 1.25, side: e.side, through: e.amount,
        says: e.goes_on ? `${e.amount} goes on into ${SHOP[e.side]}` : by ? `${name(board, by)} hits ${SHOP[e.side]} for ${e.amount}` : `${e.cause === 'overtime' ? 'Overtime' : e.cause} takes ${e.amount} off ${SHOP[e.side]}`,
      };
    }
    case 'hit': {
      if (!e.robot || !sideOf(board, e.robot)) return null;
      const broken = after(e.robot) ? [e.robot] : [];
      return { kind: 'shot', source: e.by ?? (step.source !== e.robot ? step.source : null), targets: [e.robot], set, hit: e.amount, broken, says: `${name(board, e.robot)} takes ${e.amount}${broken.length ? ' and breaks' : ''}` };
    }
    case 'off': {
      const now = e.robot ? (board.cards[e.robot] as Robot | undefined) : undefined;
      const off = (e.off ?? [e.part!]).filter((p) => now?.parts?.includes(p)), side = sideOf(board, e.robot!);
      if (!now || !side || !off.length) return null;
      if (then[side].robots.includes(e.robot!)) after(e.robot!, off);
      else { // the hit that takes them off breaks it as well, and that is seen next
        const less = (of: 'power' | 'body') => off.reduce((n, p) => n - (board.cards[p]?.[of] ?? 0), now[of]);
        set[e.robot!] = { ...now, parts: now.parts.filter((p) => !off.includes(p)), power: less('power'), body: less('body') };
        falls(off);
      }
      return { kind: 'off', targets: [e.robot!], set, off, loose: !off.some((p) => then.yard.includes(p)), says: `${comeOff(board, off)} ${name(board, e.robot)}` };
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
