/** What each thing that happens inside a move changes on the board there and then (`beats` in `src/table/games/yugioh.py`). */
import type { Beat, Step } from '../../types';
import { isHeld, isThere } from './held';
import { lifting } from './lift';
import { great } from './towers';
import { weatherOf } from './weather';
import { SIDES, other, type Card, type DuelBoard, type Side } from './types';

export interface Happened {
  what: string;
  who?: Side;
  card?: string | null;
  /** Those that lay face-down and are seen now, before they go: as they are printed. */
  cards?: Record<string, Partial<Card>>;
  target?: string | null;
  targets?: string[];
  stands?: 'atk' | 'def' | 'set';
  n?: number;
  turn?: number;
  said?: string;
  /** A card sent back: "hand", or "deck" for the top of it. */
  to?: string;
  /** The pile of its owner that a monster comes out of; null for one that a card has made. */
  from?: 'hand' | 'deck' | 'extra' | 'grave' | null;
  right?: boolean;
  /** Of what a card takes from a life, or gives: it goes to both; it is given. */
  both?: boolean;
  good?: boolean;
  attack?: number;
  against?: number;
  to_attacker?: number;
  to_target?: number;
}

/** How long the two parts of a blow are told: until what is struck gives way, and then until what it takes reaches a life. */
const STRIKES = 0.56, BREAKS = 0.6, OWN = 0.15, SHOWN = 1.9;
/** A card of theirs that is held up already goes to work: nothing new is seen in that, unless it is aimed at something. */
const WORKS = 0.45;
/** The blow that ends the match has longer for both. */
const LAST = 2.5;
/** One that runs into a life itself is told until the two meet, and the life goes down there and then (`clockOf`). */
const RAMS = 0.4, RAMS_LAST = 1.5;
/** The last of a life is gone: a third of a second in which nothing moves, and then the court breaks (Ruin.tsx). */
const AFTER_LAST = 0.65;

/** One swallows another (maw.ts): it is torn loose, drawn into the eye, and gone; what is pointed at is seen in that again, so the line to it is short. */
const SWALLOWS = 1.35, POINTED = 0.75;

/** One of 2500 and more (towers.ts): it is seen a little longer before it falls, and what it did to the court is seen before anything else begins. */
const TOWERS = 1.2, QUAKES = { you: 1.7, foe: 2.2 };
/** Those that a card makes hop out of it one close after the other. */
const MADE = 0.65;

/** A card that takes something goes there itself first (cast.ts). */
const CASTS = 1.2, CASTS_PLAIN = 0.9;

/** What lay face-down turns over before it breaks: 0.4 s, whoever's it is and whoever tells it (`BEAT` in pace.ts has more for what falls on you). */
const BARED = { you: 0.73, foe: 1 };
/** What you play lies where you put it: so long until it works there, and a little longer for one that has to turn up first or is aimed at something. */
const LIES = 0.3, LIES_AIMED = 0.5;
/** What a card costs is thrown away before it strikes. */
const PRICE = 0.25;
/** One that is thrown away is seen to go; one that they lose is turned up first, to be known again. */
const TOSSED = 0.55, LOST = 1.5, MILLED = 1.35;

/** A card burns out of a hand: seen for 0.8 s, whoever's it is (`BEAT` in pace.ts). */
const BURNS = { you: 1.5, foe: 1.05 };

/** What a card takes from a life itself, or gives it, flies there first (Burns.tsx): the more, the longer one sees it coming. */
const FLIES = 1.15, FLIES_MUCH = 0.35;
/** Where it takes the last of a life, it has as long as the last blow: whoever wins by a card has won no less. */
const ENDS_IT = 2.6;

const GOES = ['destroy', 'banish', 'tribute', 'bounce'];
/** What the log says of it: none of these is gone but for good, and where it lies now can be opened. */
const FATE: Record<string, string> = { destroy: 'destroyed', banish: 'banished', tribute: 'given up' };
/** "Sheep Token ×4 and Sangan" */
function listed(names: string[]): string {
  const own = [...new Set(names)].map((name) => [name, names.filter((n) => n === name).length] as const).map(([name, n]) => (n > 1 ? `${name} ×${n}` : name));
  return own.length < 2 ? own.join('') : `${own.slice(0, -1).join(', ')} and ${own[own.length - 1]}`;
}
/** What a card may do to another on the court. */
const TAKES = ['destroy', 'banish', 'bounce', 'turn', 'down', 'cross', 'swallow'];
type Changes = Record<string, unknown>;

const put = (row: (string | null)[], at: number, id: string | null) => row.map((v, i) => (i === at ? id : v));

/** The cards leave the field, all at once, for where the step's own board has them. */
function gone(ids: string[], board: DuelBoard, after: DuelBoard): Changes {
  const set: Changes = {};
  for (const side of SIDES) {
    for (const row of ['monsters', 'backs'] as const) {
      if (board[side][row].some((id) => id !== null && ids.includes(id))) set[`${side}.${row}`] = board[side][row].map((id) => (id !== null && ids.includes(id) ? null : id));
    }
    for (const pile of ['grave', 'banished'] as const) {
      const there = ids.filter((id) => after[side][pile].includes(id) && !board[side][pile].includes(id));
      if (there.length) set[`${side}.${pile}`] = [...board[side][pile], ...there];
    }
  }
  for (const id of ids) if (after.cards[id]) set[`cards.${id}`] = after.cards[id];
  return set;
}

/** They go back to a hand or a deck: nothing was destroyed. Where the hand is seen, they lie in it. */
function back(sent: Happened[], board: DuelBoard, after: DuelBoard): Partial<Beat> & { set: Changes } {
  const set = gone(sent.map((b) => b.card!), board, after), said: string[] = [];
  for (const { card, who, to } of sent) {
    const c = board.cards[card!], owner = who ?? 'you', whose = owner === 'you' ? 'your' : 'their', fused = c?.sub === 'fusion', inHand = to === 'hand' && !fused;
    if (inHand) {
      set[`${owner}.hand_size`] = Number(set[`${owner}.hand_size`] ?? board[owner].hand_size) + 1;
      if (after[owner].hand.includes(card!)) set[`${owner}.hand`] = [...((set[`${owner}.hand`] as string[] | undefined) ?? board[owner].hand), card];
    }
    said.push(`${after.cards[card!]?.name ?? c?.name ?? 'A card'} goes back ${inHand ? `to ${whose} hand` : fused ? `to ${whose} extra deck` : `on top of ${whose} deck`}`);
  }
  return { set, says: said.join('; ') };
}

/** It comes back from where the used and the fallen lie: that is said, and not how many are left there. */
function risen(id: string, board: DuelBoard): Partial<Beat> {
  const from = SIDES.flatMap((s) => (['grave', 'banished'] as const).filter((zone) => board[s][zone].includes(id)).map((zone) => ({ s, zone })))[0];
  if (!from) return {};
  return { says: `${board.cards[id]?.name ?? 'A card'} comes back ${from.zone === 'grave' ? `from ${from.s === 'you' ? 'your' : 'their'} graveyard` : 'though it was banished'}` };
}

/** Whose pace it has when what was struck face-down turns over: yours if you did it, or if it falls on you. */
const baredTo = (b: Happened, { you }: DuelBoard, { by }: Step<DuelBoard>): Side => (by === 'you' || Object.keys(b.cards ?? {}).some((id) => you.monsters.includes(id) || you.backs.includes(id)) ? 'you' : 'foe');

/** What the card that begins to work here takes, up to where something else begins. */
export function taken(all: readonly Happened[], at: number, board: DuelBoard, ways: readonly string[] = TAKES): string[] {
  const out: string[] = [], id = all[at].card;
  for (const b of all.slice(at + 1)) {
    if (['works', 'play', 'answer', 'use', 'attack', 'clash', 'turn_begins'].includes(b.what)) break;
    const on = b.what === 'swallow' ? b.target : b.card;
    if (ways.includes(b.what) && on && on !== id && !out.includes(on) && SIDES.some((s) => board[s].monsters.includes(on) || board[s].backs.includes(on))) out.push(on);
  }
  return out;
}

/** Those by which something happens, and those after which nothing is its doing any more. */
const DOES = ['works', 'use', 'aim', 'land'], ELSE = ['clash', 'attack', 'play', 'answer', 'turn_begins'];
/** The great one by whose power this comes about, the last thing told: what it takes goes in its own element (Shards.tsx). */
export function causeOf(told: readonly Happened[], cards: Readonly<Record<string, Card>>): Card | undefined {
  for (let i = told.length - 2; i >= 0 && !ELSE.includes(told[i].what); i--) {
    if (DOES.includes(told[i].what)) return great(cards[told[i].card ?? '']) ? cards[told[i].card!] : undefined;
  }
  return undefined;
}

/** It comes to stand in a row, out of wherever it was. */
function comes(id: string, side: Side, row: 'monsters' | 'backs', now: Partial<Card>, board: DuelBoard, after: DuelBoard): Changes {
  const set: Changes = {};
  const free = board[side][row].indexOf(null), at = after[side][row].indexOf(id);
  const slot = at >= 0 && (board[side][row][at] === null || board[side][row][at] === id) ? at : free;
  if (slot < 0) return set;
  set[`${side}.${row}`] = put(board[side][row], slot, id);
  set[`cards.${id}`] = { ...(after.cards[id] ?? board.cards[id]), ...now };
  for (const s of SIDES) for (const zone of ['hand', 'grave', 'banished'] as const) if (board[s][zone].includes(id)) set[`${s}.${zone}`] = board[s][zone].filter((c) => c !== id);
  return set;
}

/** One of theirs that comes by a choice, or that another card brings, is held up to be read like any that is summoned; yours you know, and
 *  you have just chosen it, also where you put it on their side. */
const isShown = (b: Happened, step: Step<DuelBoard>, { you }: DuelBoard): boolean => b.who === 'foe' && !!b.from && b.card !== step.source && !you.hand.includes(b.card!);

const FALLS = ['bare', 'destroy'];
/** What happens in the order it is seen: who falls in a fight breaks under the blow, and then the life goes down. */
export function inSight(all: readonly Happened[]): readonly Happened[] {
  const out = [...all];
  all.forEach((b, i) => {
    if (b.what !== 'clash' || all[i + 1]?.what !== 'hurt' || !FALLS.includes(all[i + 2]?.what)) return;
    let end = i + 2;
    while (FALLS.includes(all[end]?.what)) end++;
    out.splice(i + 1, end - i - 1, ...all.slice(i + 2, end), all[i + 1]);
  });
  return out;
}

/** They had something face-down and let your card come: that is told by a mark on what lies there, and nobody waits for it. */
export const letGo = (step: Step<DuelBoard> | undefined): boolean => step?.by === 'foe' && step.kind === 'pass' && !step.beats.length;

/** Your own last card still falls while the court is yours again: nothing of theirs begins, and no turn is called, before it lies there. And
 *  before they go on the row that they have lifted is seen to rise. */
export function leaves(step: Step<DuelBoard>, before: DuelBoard, next?: Step<DuelBoard>): number {
  const { by, beats, board } = step;
  if (by === 'foe') return lifting(step, before);
  const last = beats[beats.length - 1] as unknown as Happened | undefined;
  if (next?.by === 'you' || letGo(next) || before.chain.length || !last || !['land', 'lay'].includes(last.what)) return 0;
  return great(board.cards[last.card!]) ? 0.5 : 0.3;
}

export function beat(sent: Record<string, unknown>, board: DuelBoard, step: Step<DuelBoard>): Beat | null {
  const all = inSight(step.beats as unknown as Happened[]), at = step.beats.indexOf(sent as unknown as Beat), after = step.board;
  const b = all[at], id = b.card ?? null, who = b.who ?? 'you';
  // `by` is a side to the frame, and here what destroys: "battle" or "effect".
  const show = (set: Changes = {}, more: Partial<Beat> = {}): Beat => ({ ...b, by: undefined, targets: undefined, source: undefined, set, ...more, kind: b.what });

  if (GOES.includes(b.what)) {
    if (at > 0 && all[at - 1].what === b.what) return null; // it went with the one before it
    const sent: Happened[] = [];
    for (let i = at; i < all.length && all[i].what === b.what; i++) if (all[i].card) sent.push(all[i]);
    const ids = sent.map((s) => s.card!);
    const there = ids.filter((c) => SIDES.some((s) => board[s].monsters.includes(c) || board[s].backs.includes(c)));
    const names = there.map((c) => (after.cards[c]?.name && !after.cards[c].hidden ? after.cards[c] : board.cards[c])?.name ?? 'A card');
    const { set, ...more } = b.what === 'bounce' ? back(sent, board, after) : { set: gone(ids, board, after), says: `${listed(names)} ${names.length > 1 ? 'are' : 'is'} ${FATE[b.what]}` };
    const m = board.moment, fought = there.some((c) => m?.cards?.includes(c) || m?.target === c); // nobody goes on at one that is gone
    const before = all[all[at - 1]?.what === 'bare' ? at - 2 : at - 1];
    return there.length ? show({ ...set, ...(fought ? { moment: null } : {}) }, { ...more, ...(b.what === 'destroy' && before?.what === 'clash' ? { lasts: BREAKS } : {}) }) : null;
  }
  // The very card that was held up goes to its place; and of your own moves the last thing waits for nothing: it falls while you go on.
  const up = all[at - 1]?.what === 'comes' && isShown(all[at - 1], step, board), held: Partial<Beat> = id === step.source || up ? { down: true } : {};
  const free = step.by === 'you' && at === all.length - 1 && !board.chain.length;
  switch (b.what) {
    case 'turn_begins': return show({ active: who, turn: b.turn, moment: null, chain: [], phase: 'main' }, { lasts: 0.6 });
    case 'comes': return isShown(b, step, board) ? show({}, { shows: id!, ...(great(after.cards[id!]) ? { lasts: TOWERS } : {}) }) : null;
    case 'land': return free ? null : show(comes(id!, who, 'monsters', { stands: b.stands }, board, after), { ...held, ...risen(id!, board), ...(great(after.cards[id!]) ? { lasts: QUAKES[who] } : all[at - 1]?.what === 'comes' && all[at - 1].from === null ? { lasts: MADE } : {}) });
    case 'lay': return free ? null : show(comes(id!, who, 'backs', { up: false, down: true, live: false }, board, after), held);
    case 'play': case 'answer': {
      const card = after.cards[id!] ?? board.cards[id!], up = id === step.source && b.what === 'play';
      if (who === 'you' && !isHeld(card, who, board)) {
        const hand = board.you.hand.includes(id!), aimed = !!b.targets?.length, slot = board.you.next?.backs[0] ?? board.you.backs.indexOf(null);
        const lies: Changes = !hand || card.kind === 'monster' ? {} : { 'you.hand': board.you.hand.filter((c) => c !== id), ...(card.sub === 'field' ? { 'you.field': id } : { 'you.backs': put(board.you.backs, slot, id!) }) };
        return show({ ...lies, chain: [...board.chain.filter((l) => l.card !== id), { card: id!, by: who, targets: b.targets ?? [], undone: false }], [`cards.${id}`]: { ...card, up: true, hidden: undefined, down: false } },
          { down: true, source: aimed ? id : undefined, targets: aimed ? b.targets : undefined, lasts: hand && !aimed ? LIES : LIES_AIMED });
      }
      return show({
        chain: [...board.chain.filter((l) => l.card !== id), { card: id!, by: who, targets: b.targets ?? [], undone: false }], [`cards.${id}`]: { ...card, up: true, hidden: undefined, down: false },
      }, { targets: b.targets?.length ? b.targets : undefined, source: b.targets?.length ? id : undefined, shows: up ? undefined : id!, ...(up && step.by === 'foe' && !b.targets?.length ? { lasts: WORKS } : {}) });
    }
    case 'use': case 'aim': return show({}, { source: id, targets: b.targets?.filter((t) => t !== id), ...(all[at + 1]?.what === 'swallow' ? { lasts: POINTED } : {}) });
    case 'works': {
      const weather = weatherOf((after.cards[id!] ?? board.cards[id!])?.name), on = isThere(board, id!) ? taken(all, at, board) : [], lasts = weather ? CASTS : CASTS_PLAIN;
      const next = all[at + 1], shown = next?.what === 'bare' ? BARED[baredTo(next, board, step)] / lasts : 0;
      return on.length ? show({}, { hits: { on, shown }, lasts }) : weather ? show() : null;
    }
    case 'bare': {
      const seen = Object.entries(b.cards ?? {});
      return show(Object.fromEntries(seen.map(([c, face]) => [`cards.${c}`, { ...board.cards[c], ...face, hidden: undefined, down: undefined, ...(face.kind === 'monster' ? { stands: 'def' } : { up: true }) }])), { on: seen.map(([c]) => c), lasts: BARED[baredTo(b, board, step)], says: null });
    }
    case 'discard': {
      const cause = causeOf(all.slice(0, at + 1), after.cards), paid = all.slice(at).some((o) => o.what === 'works');
      if (cause?.attribute === 'FIRE') { // it is seen to burn, out of the hand; yours lies there until it has
        return show({ ...(who === 'foe' ? { 'foe.hand_size': board.foe.hand_size - 1 } : {}), [`cards.${id}`]: after.cards[id!] }, { burns: true, down: true, lasts: BURNS[who], says: `${after.cards[id!]?.name ?? 'A card'} burns` });
      }
      if (!after[who].grave.includes(id!)) return null;
      // One that they lose is turned up before everybody on its way; yours you see go.
      const lost = who === 'foe' && !after.cards[id!]?.hidden;
      return show({ ...(who === 'you' ? { 'you.hand': board.you.hand.filter((c) => c !== id) } : {}), [`${who}.hand_size`]: board[who].hand_size - 1, [`${who}.grave`]: [...board[who].grave, id], [`cards.${id}`]: after.cards[id!] }, { ...(lost ? { lost } : {}), lasts: lost ? LOST : paid ? PRICE : TOSSED, says: null });
    }
    // Stopped. One that was destroyed for it has been seen to break; any other is struck out where it is.
    case 'nothing': case 'negate': return all.slice(0, at).some((o) => o.what === 'destroy' && o.card === id) ? null : show({ chain: board.chain.map((l) => (l.card === id ? { ...l, undone: true } : l)) });
    case 'attack': case 'clash': {
      const c = b.what === 'clash' ? b : all.find((o) => o.what === 'clash' && o.card === id);
      const falls = (card: string | null | undefined) => !!card && all.slice(at).some((o) => o.what === 'destroy' && o.card === card);
      const by = b.what === 'attack' ? who : board.moment?.by ?? board.active, next = all[at + 1]?.what;
      const asked = b.what === 'attack' && step.by === 'you' && !next && after.moment?.asked === 'foe' ? 'foe' : null;
      // You have aimed it yourself: it strikes at once, also where they were asked and let it (`goesOn`): nobody waits to be told that nothing comes (29 December 2026). The one that falls does so as the blow meets it.
      const last = b.what === 'clash' && all.slice(at).some((o) => o.what === 'hurt' && board[o.who ?? 'you'].life <= o.n!);
      const rams = b.what === 'clash' && !b.target && next === 'hurt';
      const lasts = rams ? (last ? RAMS_LAST : RAMS) : b.what === 'attack' ? (step.by === 'you' ? OWN : 1) : (FALLS.includes(next) ? STRIKES : 1) * (last ? LAST : 1);
      return show({
        chain: [],
        moment: {
          asked, kind: 'attack', by, cards: [id], target: b.target ?? null,
          clash: c ? { attack: c.attack!, against: b.target && b.what === 'attack' && board.cards[b.target]?.hidden ? null : c.against!, attacker_falls: falls(id), target_falls: falls(b.target), to_attacker: c.to_attacker, to_target: c.to_target }
            : after.moment?.clash ?? board.clashes[id!]?.[b.target ?? 'face'],
        },
      }, { lasts, ...(last ? { last } : {}), ...(rams ? { rams } : {}) });
    }
    // The blow is over as it is felt: who dealt it goes home, but not before the match is over that ends with it.
    case 'burn': {
      const falls = b.good ? [] : (b.both ? SIDES : [who]).filter((s) => board[s].life <= b.n!), loser = falls.length === 1 ? falls[0] : null;
      return show({}, { on: b.both ? [...SIDES] : undefined, ...(loser && { loser }), lasts: loser ? ENDS_IT : FLIES + FLIES_MUCH * Math.min(1, b.n! / 2000), says: null });
    }
    // Off the top of a deck: each is turned up, known, and lies on the graveyard. Two had gone from one number to another and nobody had seen them (29 December 2026).
    case 'mill': return show({ [`${who}.deck`]: Number(board[who].deck) - 1, [`${who}.grave`]: [...board[who].grave, id], [`cards.${id}`]: after.cards[id!] }, { down: true, milled: true, lasts: MILLED, says: `${after.cards[id!]?.name ?? 'A card'} goes from ${who === 'you' ? 'your' : 'their'} deck to the graveyard` });
    case 'hurt': case 'pay': {
      const burn = b.what === 'hurt' ? [all[at - 1], all[at - 2]].findIndex((o) => o?.what === 'burn' && o.both) : -1; // it lands on both at once
      if (burn === 1 && all[at - 1].what === 'hurt') return null;
      if (burn === 0) return show(Object.fromEntries(SIDES.map((s) => [`${s}.life`, Math.max(0, board[s].life - b.n!)])), SIDES.some((s) => board[s].life <= b.n!) ? { lasts: AFTER_LAST } : {});
      const by = b.what === 'hurt' && all[at - 1]?.what === 'burn' ? board.cards[b.card ?? '']?.name ?? after.cards[b.card ?? '']?.name : undefined, says = by && `${by} takes ${b.n} from ${who === 'you' ? 'you' : 'them'}`;
      const struck = b.what === 'hurt' && all[at - 1]?.what === 'clash', left = Math.max(0, board[who].life - b.n!);
      return show({ [`${who}.life`]: left, ...(struck && left ? { moment: null } : {}) }, { ...(left ? {} : { lasts: AFTER_LAST }), ...(says ? { says } : {}) });
    }
    case 'heal': return show({ [`${who}.life`]: board[who].life + b.n! });
    case 'turn': return id! in board.cards ? show({ [`${id}.stands`]: b.stands }) : null;
    case 'down': return show({ [`${id}.stands`]: 'set', [`${id}.down`]: true });
    case 'up': return show({ [`cards.${id}`]: { ...(after.cards[id!]?.hidden ? board.cards[id!] : after.cards[id!] ?? board.cards[id!]), stands: b.stands, hidden: undefined, down: undefined } });
    case 'cross': {
      const from = other(who), was = board[from].monsters.indexOf(id);
      return was < 0 ? null : show({ [`${from}.monsters`]: put(board[from].monsters, was, null), ...comes(id!, who, 'monsters', {}, board, after) });
    }
    case 'swallow': return show(b.target ? gone([b.target], board, after) : {}, { lasts: SWALLOWS });
    // One that was guessed right is seen before it breaks (Guessed.tsx).
    case 'guess': return show(b.right && after.cards[id!] && !after.cards[id!].hidden ? { [`cards.${id}`]: { ...after.cards[id!], up: true, down: false } } : {}, { words: undefined, lasts: b.right ? SHOWN : 1.1 });
    default: return null; // draws, searches and the like are seen when the step's own board comes
  }
}
