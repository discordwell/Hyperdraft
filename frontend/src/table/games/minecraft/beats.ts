/** What happened inside a move, as the core logged it (`beats()` on the server), in the frame's terms. */
import type { Beat, Step, Who } from '../../types';
import { known, other, type Mats, type McBoard } from './board';

type Log = {
  is: string; id?: string; side?: Who; lane?: number; was?: number; target?: string; n?: number; left?: number; now?: number;
  mats?: Mats; name?: string; place?: string; depth?: number;
};

/** The lists of a board without a card. */
function without(board: McBoard, id: string): Record<string, unknown> {
  const set: Record<string, unknown> = {};
  board.lanes.forEach((lane, n) => (['you', 'foe'] as const).forEach((who) => {
    if (lane[who].mobs.includes(id)) set[`lanes.${n}.${who}.mobs`] = lane[who].mobs.filter((m) => m !== id);
  }));
  (['you', 'foe'] as const).forEach((who) => {
    board[who].base.forEach((square, q) => {
      if (square.piece === id) set[`${who}.base.${q}.piece`] = null;
    });
    if (board[who].bed === id) set[`${who}.bed`] = null;
  });
  return set;
}

function into(board: McBoard, id: string, side: Who, place: string): Record<string, unknown> {
  const n = Number(place.slice(-1));
  if (place.startsWith('lane')) return { [`lanes.${n}.${side}.mobs`]: [...board.lanes[n][side].mobs.filter((m) => m !== id), id] };
  return { [`${place.startsWith('sq') ? 'you' : 'foe'}.base.${n}.piece`]: id };
}

/** What a strike of `by` down a lane meets first when it is aimed at the base: a square of the column, or the player. */
export function meets(board: McBoard, by: Who, lane: number): string {
  const side = board[other(by)];
  for (const q of [lane, lane + 3, lane + 6]) {
    const id = side.base[q].piece;
    if (id && board.cards[id]?.side !== by) return id;
  }
  return side.id;
}

/** A blow has this part of the time of a beat until it lands: your own answers sooner. */
const OWN = [0.62, 1] as const;
/** The last blow of a match is seen to its end before the page of the end comes. */
const LAST = 2.6;

const words = (mats: Mats) => Object.entries(mats).filter(([, n]) => n).map(([what, n]) => `+${n} ${what}`).join('  ');

export function beat(raw: Record<string, unknown>, board: McBoard, step: Step<McBoard>): Beat | null {
  const log = raw as unknown as Log;
  const { is, id = '', side = 'you', lane = 0 } = log;
  const own = step.by === 'you';
  const figure = (who: Who) => board[who].id;
  const there = id in board.cards;
  switch (is) {
    case 'strike': {
      const by = board.cards[id]?.side ?? step.by ?? 'you';
      const at = log.target ?? 'base';
      const from = board.cards[id]?.lane;
      const n = board.lanes.findIndex((l) => l.name === from);
      if (at === 'torch') return { kind: 'swing', source: id, lasts: OWN[own ? 0 : 1] };
      return { kind: 'strike', source: id, lasts: OWN[own ? 0 : 1], n: log.n, targets: [at === 'you' ? figure(other(by)) : at === 'base' ? meets(board, by, Math.max(0, n)) : at] };
    }
    case 'hit': {
      const at = log.target ?? 'base';
      const met = at === 'base' ? meets(board, side, lane) : at === 'you' ? figure(other(side)) : at;
      return { kind: 'strike', source: figure(side), lasts: OWN[own ? 0 : 1], n: log.n, targets: at === 'torch' ? [] : [met], set: { [`${side}.stands`]: step.board[side].stands } };
    }
    case 'hurt': return there ? { kind: 'hurt', targets: [id], n: log.n, set: { [`${id}.health`]: log.left } } : null;
    case 'player': return { kind: 'hurt', targets: [figure(side)], n: log.n, ...(step.board[side].health <= 0 && !log.left && { last: true, lasts: LAST }), set: { [`${side}.health`]: log.left } };
    case 'die': return there ? { kind: 'die', set: without(board, id) } : null;
    case 'wake': return { kind: 'wake', targets: [figure(side)], words: 'Wakes in the Bed', good: true, set: { ...without(board, board[side].bed ?? ''), [`${side}.health`]: board[side].max_health } };
    case 'torch_out': return { kind: 'dark', set: { [`lanes.${lane}.torch`]: false, [`lanes.${lane}.lit`]: board.clock.now === 'day' && lane < 2 && !board.clock.fog } };
    case 'snuff': return { kind: 'dark', words: 'Every torch goes out', set: Object.fromEntries(board.lanes.flatMap((l, n) => [[`lanes.${n}.torch`, false], [`lanes.${n}.lit`, board.clock.now === 'day' && n < 2 && l.lit]])) };
    case 'night': return { kind: 'sky', words: step.board.clock.blood_moon ? 'Blood Moon' : 'Night', set: { 'clock.now': 'night', 'clock.blood_moon': step.board.clock.blood_moon, ...Object.fromEntries(board.lanes.map((l, n) => [`lanes.${n}.lit`, l.torch])) } };
    case 'day': return { kind: 'sky', words: 'Day', good: true, set: { 'clock.now': 'day', 'clock.blood_moon': false, 'clock.fog': false, 'clock.fog_lifts_in': 0, ...Object.fromEntries(board.lanes.map((l, n) => [`lanes.${n}.lit`, l.torch || n < 2])) } };
    case 'fog': return { kind: 'sky', words: 'Fog', set: { 'clock.fog': true, 'clock.fog_lifts_in': 2, ...Object.fromEntries(board.lanes.map((_, n) => [`lanes.${n}.lit`, false])) } };
    case 'burn': return there ? { kind: 'burn', targets: [id], words: 'Burns' } : null;
    case 'frozen': return there ? { kind: 'frozen', targets: [id], words: 'Frozen', set: { [`${id}.tired`]: true, [`${id}.frozen`]: true } } : null;
    case 'home': {
      if (!there) return null;
      const { hand } = board[side];
      const kept = step.board[side].hand.includes(id); // a token is gone, and so is a card their hand has no room for
      return {
        kind: 'home', targets: [id], words: kept ? 'Back to hand' : undefined,
        set: { ...without(board, id), ...(kept && { [`${side}.hand`]: [...hand, id], [`${side}.hand_size`]: board[side].hand_size + 1, [`cards.${id}`]: step.board.cards[id] }) },
      };
    }
    case 'become': return { kind: 'become', targets: there ? [id] : [], words: log.name, set: id in step.board.cards ? { [`cards.${id}`]: step.board.cards[id] } : {} };
    case 'turncoat': {
      const n = board.lanes.findIndex((l) => l.name === board.cards[id]?.lane);
      return there && n >= 0 ? { kind: 'turncoat', targets: [id], words: 'Changes sides', set: { ...without(board, id), [`lanes.${n}.${side}.mobs`]: [...board.lanes[n][side].mobs, id], [`${id}.side`]: side } } : null;
    }
    case 'discard': return { kind: 'discard', targets: [figure(side)], words: `Loses ${log.name}` };
    case 'oil': return { kind: 'oil', targets: [figure(side)], set: { [`${side}.oil`]: log.now } };
    case 'heal': return board[side].health < board[side].max_health ? { kind: 'heal', targets: [figure(side)], good: true, set: { [`${side}.health`]: Math.min(board[side].max_health, board[side].health + (log.n ?? 0)) } } : null;
    case 'mend': return there ? { kind: 'heal', targets: [id], good: true, set: { [`${id}.health`]: log.now } } : null;
  }
  if (own) return null; // your own building and mining is there at once
  switch (is) {
    case 'come': {
      const card = step.board.cards[id];
      return card && log.place ? { kind: 'come', set: { [`cards.${id}`]: card, ...into(board, id, side, log.place) } } : null;
    }
    case 'step': return { kind: 'step', set: { ...without(board, id), ...into(board, id, board.cards[id]?.side ?? 'foe', `lane${lane}`) } };
    case 'torch': return { kind: 'light', good: true, set: { [`lanes.${lane}.torch`]: true, [`lanes.${lane}.lit`]: !board.clock.fog } };
    case 'gain': return {
      kind: 'gain', targets: [step.kind === 'work' && step.source ? step.source : figure(side)], words: /mine|work/.test(step.kind) ? undefined : words(log.mats ?? {}), good: true, // what is dug flies out of the ground
      set: { ...(step.kind === 'mine' ? { [`${side}.stands`]: step.board[side].stands } : {}), [`${side}.materials`]: step.board[side].materials },
    };
    case 'wear': return { kind: 'wear', targets: [figure(side)], words: log.name, good: true, set: { [`${side}.gear`]: step.board[side].gear } };
    default: return null;
  }
}

/** A step from its verb on, as the log and the strip say it; a mob's own blow begins with the mob, for a phone has room for few words. */
export function tell(step: Step<McBoard>, before: McBoard): string {
  const said = step.label;
  if (step.kind === 'end_turn') return 'ends the turn';
  const mob = /^(.+?) (strikes|mines|steps) (.*)$/.exec(said);
  const who = mob && step.source ? before.cards[step.source] : undefined;
  if (mob && step.kind === 'strike') return `· ${known(who) ? who.name : mob[1]} strikes ${mob[3]}`;
  if (mob && ['strike', 'work', 'step'].includes(step.kind)) return `has ${mob[1]} ${mob[2].slice(0, -1)} ${mob[3]}`;
  const plain = said.replace(/^(You|They) strike/, 'strikes').replace(/^(Mine|Play|Craft)\b/, (verb) => `${verb.toLowerCase()}s`).replace(' yourself', '');
  return plain === said && step.kind === 'choose' ? `chooses: ${said}` : plain;
}
