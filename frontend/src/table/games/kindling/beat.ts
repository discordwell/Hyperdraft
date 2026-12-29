/** What each thing that happens inside a move changes on the board there and then (`Kindling.beats` on the server tells them). */
import { still } from '../../kit/motion';
import { PACES, readPace } from '../../memory';
import { PACE_MS } from '../../pace';
import type { Beat, Step, Who } from '../../types';
import type { Card, KinBoard, Light, Told } from './types';
import { inside } from './words';

/** How hard a blow looks and sounds: as much as it does, and the one that ends the match as hard as any. */
const weight = (n: number, step: Step<KinBoard>): number => (step.board.you.candles && step.board.foe.candles ? n : Math.max(n, 7));

/** The side a creature stands on, or null. */
export function sideOf(board: KinBoard, id: string | null | undefined): Who | null {
  if (!id) return null;
  return (['you', 'foe'] as const).find((w) => board[w].front === id || board[w].bench.includes(id)) ?? null;
}

/** The newest of these lights goes, one for each. */
function without(lights: Light[], lost: Light[]): Light[] {
  const left = [...lights];
  for (const l of lost) {
    const i = left.lastIndexOf(l);
    if (i >= 0) left.splice(i, 1);
  }
  return left;
}

/** The attack that was under way there, if any; and whether what is told there is that blow itself landing on whom it was meant for. */
const attackBefore = (all: Told[], at: number): Told | undefined => all.slice(0, at).reverse().find((x) => x.kind === 'attack');
function isBlow(all: Told[], at: number): boolean {
  const x = all[at], blow = attackBefore(all, at);
  return !!blow && x?.kind === 'hurt' && x.id === blow.on && x.by === blow.id;
}

/** Seen on the table where it happens, by whoever does it: no card is held up for it first, unless its words are new. (What a charm does is seen after the charm.) */
const ACTS = new Set(['lay', 'front', 'feed', 'eat', 'grow', 'shrink', 'blow', 'swallow']);
/** How long each stays, against a blow. A turn has about ten of these, and most are over at a glance. */
const LASTS: Record<string, number> = { blow: 0.8, swallow: 1.3, fall: 1.35, draw: 0.45, none: 1.1, take: 0.6, regain: 0.6, lay: 0.8, front: 1.2, light: 0.6, unlight: 0.6, hurt: 0.7, heal: 0.6, candles: 0.85, sleep: 0.8, hold: 0.8, burn: 0.8, guard: 0.8, rage: 0.8 };
/** So long a card is held up that was looked for in the deck and came by itself. */
const FOUND = 1.5;
/** Its flames are on their way to it, and then it burns. */
const BURNT_BY = 1.95;
export const flamesFly = (quick: number) => 270 * quick;
/** The number of a last blow is gone before the paper begins to burn, and is read by then. */
const LAST_BLOW = 1;
/** What has grown stands there with the light on it before it does anything: it is what everybody was waiting for. */
const GROWS = { vast: 1.7, other: 1.3 };
/** The first time in a match that one of the vast has come, the table is its own for so long after it has been told, in ms: their next move ran into it
 * (2026-12-29). A press goes on at once. */
const REIGNS_MS = 780;
/** The match is carried over the table as the turn goes to the other side, and nothing of theirs begins before it is there, in ms. */
export const PASSES_MS = 540;
const came = new Map<string, number>();
export const forget = () => came.clear();
/** How long what a step brought has the table for itself, as a part of the pace (`leaves` of the module). */
export function stays(step: Step<KinBoard>, before: KinBoard): number {
  if (still()) return 0;
  if (before.turn_of === 'you' && step.board.turn_of === 'foe') return PASSES_MS / PACES[readPace()]; // as long as it flies, at any pace
  const grew = (step.beats as unknown as Told[]).find((b) => b.kind === 'grow' && step.board.cards[b.id ?? '']?.size === 'vast')?.form;
  if (!grew || (came.get(grew) ?? step.n) < step.n) return 0;
  came.set(grew, step.n);
  return REIGNS_MS / PACE_MS;
}
/** One of the bench is seen large on the wall first: so long until it stands at its place, in ms, and with the light on it there. */
export const risesFor = (vast: boolean) => (vast ? 930 : 680);
const RISES = { vast: 2.45, other: 1.8 };
/** Who hurts somebody by what happens to it has done that first: it has swallowed, or it stands in front and is seen. */
const SENDS: Record<string, number> = { feed: 1.35, front: 1.75, lay: 1.3 };

/** What hurts somebody next and is no blow is seen to come from whoever does it, and a blow goes over from whom it struck to the next. (The server
 * tells whose doing it is. A charm's and a power's light is on its way by itself, and a fire burns where it is: they are nobody's.) */
function sendsAfter(b: Told, all: Told[]): { from: string; to: string } | null {
  const seen = (x: Told) => !/^(light|heal)$/.test(x.kind) && !(x.kind === 'lay' && all.some((y) => y.kind === 'front' && y.id === x.id)); // who comes to the front is laid there, too
  const at = all.indexOf(b), next = all.findIndex((x, i) => i > at && seen(x)), hurt = all[next];
  if (hurt?.kind === 'relight' && /^(gone|grow)$/.test(b.kind) && b.id) return { from: b.id, to: `kin:candle:${hurt.who}:${(hurt.left ?? 1) - 1}` }; // a ghost that is spent becomes the flame
  if (hurt?.kind !== 'hurt' || !hurt.id || !hurt.by || !seen(b)) return null;
  const blow = attackBefore(all, next);
  if (blow?.id !== hurt.by) return { from: hurt.by, to: hurt.id };
  return blow.on && blow.on !== hurt.id ? { from: blow.on, to: hurt.id } : null;
}

/** What flies in a moment of `ms`: when it sets off, so that it is there at the end, and how long it is on its way. Late in a long turn a
 * moment is shorter than the way: then it sets off at once. (Their charm asked for a time below nothing, and the table was gone, 2026-12-23.) */
export function flight(ms: number, part: number, least: number, most: number): { sets: number; takes: number } {
  const takes = Math.min(ms, Math.max(least, Math.min(most, ms * part)));
  return { sets: ms - takes, takes };
}

/** The last flame of a side is the end of the match, and has a moment of its own. So long it lasts, against a blow. And whose deck is empty loses a
 * candle by nobody's hand: it is seen to come from there, which takes its time too. */
const LAST_FLAME = { blown: 1.65, empty: 1.9 }, OUT_OF_CARDS = 1.25;
/** What happens in it, in ms, where it lasts `ms`: the others of that side have gone out, and it flares up; it stands still, and all else with it;
 * and it is out, just before the match is told to be over. Late in a long turn all goes faster, and still nobody misses the stillness. */
export function lastFlame(ms: number): { flares: number; stands: number; out: number } {
  const out = Math.max(0, ms - 40), stands = out - Math.min(out, Math.max(320, ms * 0.5));
  return { flares: stands * 0.55, stands, out };
}

/** 1, or less where the match is told faster. */
export const quickness = (beat: Beat, ms: number) => Math.max(0.5, Math.min(1, ms / (390 * (beat.lasts ?? 1))));
/** A card that is fed: so long on its way, and then so long in flames, in ms. */
export const burning = (mine: boolean, quick: number) => ({ comes: (mine ? 150 : 260) * quick, burns: 480 * quick });

/** Whoever was swallowed is off the board as the next thing is told, and not before: or the others would close up under the jaws. */
function closed(board: KinBoard): { board: KinBoard; set: Record<string, unknown> } {
  const set: Record<string, unknown> = {}, now = { ...board }, eaten = (id: string | null | undefined) => !!id && !!board.cards[id]?.swallowed;
  for (const who of ['you', 'foe'] as const) {
    const { front, bench } = board[who];
    if (eaten(front)) set[`${who}.front`] = null;
    if (bench.some(eaten)) set[`${who}.bench`] = bench.filter((x) => !eaten(x));
    now[who] = { ...board[who], front: eaten(front) ? null : front, bench: bench.filter((x) => !eaten(x)) };
  }
  return Object.keys(set).length ? { board: now, set } : { board, set };
}

export function beat(raw: Record<string, unknown>, shown: KinBoard, step: Step<KinBoard>): Beat | null {
  const { board, set: closes } = closed(shown);
  const b = changed(raw, board, step);
  const lasts = b?.kind === 'grow' ? (b.benched ? RISES : GROWS)[step.board.cards[b.id as string]?.size === 'vast' ? 'vast' : 'other'] : b?.kind === 'hurt' && b.last ? LAST_BLOW : b?.kind === 'candles' && b.ends ? LAST_FLAME[b.empty ? 'empty' : 'blown'] : b?.kind === 'candles' && b.empty ? OUT_OF_CARDS : b?.kind === 'candles' && b.gone ? 0.35 : b?.kind === 'fall' && b.flames ? BURNT_BY : b?.shows ? FOUND : LASTS[b?.kind ?? ''] ?? 1;
  const sends = b && sendsAfter(raw as unknown as Told, step.beats as unknown as Told[]);
  return b && { ...inside(b as unknown as Told & { came?: number }, step, board), ...b, set: { ...closes, ...(b.set as Record<string, unknown>) }, lasts: (sends && SENDS[b.kind]) || lasts, ...(sends && { sends }), ...(step.kind !== 'play' && ACTS.has(b.kind) && { acts: true }) };
}

function changed(raw: Record<string, unknown>, board: KinBoard, step: Step<KinBoard>): Beat | null {
  const b = raw as unknown as Told;
  const all = step.beats as unknown as Told[];
  const at = all.indexOf(b);
  const before = all[at - 1];
  const after = all[at + 1];
  const id = b.id;
  const who = b.who ?? sideOf(board, id) ?? step.by ?? 'you';
  const me = board[who];
  const c = id ? board.cards[id] : undefined;
  const set: Record<string, unknown> = {};
  // Whoever falls of this very blow is not seen catching fire or falling asleep first.
  if (/^(sleep|hold|burn|guard|rage)$/.test(b.kind) && all.some((x, i) => i > at && x.kind === 'fall' && x.id === id)) return null;
  const later = id ? step.board.cards[id] : undefined;
  // A card nobody could see until now is seen as it burns, or as it is played.
  if (id && later && !c && /^(feed|charm|place)$/.test(b.kind)) set[`cards.${id}`] = later;
  // Its cups on the wall fill with its own: what it is short of is read off how the move leaves it.
  const filled = (being: string | undefined) => {
    const then = being ? step.board.cards[being] : undefined;
    if (then?.can_become && then.form === board.cards[being!]?.form) set[`${being}.can_become`] = then.can_become;
  };
  const known = (kind: Card['kind']): Card | undefined => (c?.kind === kind ? c : later?.kind === kind ? later : undefined);
  const lit = after?.kind === 'light' && after.id === b.to ? (after.lights ?? []) : [];
  const eater = b.to ? board.cards[b.to] : undefined;
  const drop = (hand: Who) => {
    if (id && board[hand].hand?.includes(id)) set[`${hand}.hand`] = board[hand].hand!.filter((h) => h !== id);
    set[`${hand}.hand_size`] = Math.max(0, board[hand].hand_size - 1);
  };
  /** Whom a charm or a power is for: its light goes to them, and is there when the first of it is told. */
  const reaches = () => {
    const those = all.slice(at + 1).filter((x) => !/^(draw|take|regain|candles|relight|place|turn|attack)$/.test(x.kind)).map((x) => x.to ?? x.id);
    return [...new Set(those)].filter((x): x is string => x !== id && !!sideOf(board, x)).slice(0, 5);
  };
  /** What a card of theirs is burnt on: whichever creatures of theirs it does something for, as they stand there, or the matches they get by it. */
  const burnsOn = (): string[] | 'matches' | undefined => {
    if (who !== 'foe') return undefined;
    const those = /^(rage|guard|heal|light|unlight|dye)$/.test(after?.kind ?? '') ? reaches() : [];
    if (those.length && those.every((x) => sideOf(board, x) === who)) return those;
    return (step.board[who].cards_to_feed ?? 0) > (me.cards_to_feed ?? 0) ? 'matches' : undefined;
  };
  /** One of the matches is gone with what is fed. */
  const matchGoes = () => { if (step.board[who].cards_to_feed !== undefined) set[`${who}.cards_to_feed`] = step.board[who].cards_to_feed; };
  switch (b.kind) {
    case 'draw':
    case 'take':
    case 'regain': {
      // Cards drawn together come together, and one that somebody gives comes by itself: a third at the start of a turn went by unseen (2026-12-27).
      const along = (x?: Told) => x?.kind === b.kind && x.who === b.who && x.gave === b.gave && x.lost === b.lost;
      if (along(after)) return null;
      let first = at;
      while (along(all[first - 1])) first--;
      const came = all.slice(first, at + 1);
      set[`${who}.hand_size`] = me.hand_size + came.length;
      if (b.kind === 'draw') set[`${who}.deck`] = Math.max(0, me.deck - came.length);
      if (who === 'you') {
        const ids = came.map((d) => d.id!).filter((d) => d && !me.hand?.includes(d));
        for (const d of ids) if (step.board.cards[d]) set[`cards.${d}`] = step.board.cards[d];
        set['you.hand'] = [...(me.hand ?? []), ...ids.filter((d) => step.board.cards[d] || board.cards[d])];
        if (b.kind === 'regain') set['you.used'] = me.used.filter((d) => !ids.includes(d));
        if (step.kind === 'take') set.deciding = step.board.deciding; // what was asked is answered
        // The one there was to find comes by itself, and went by like any card that is drawn (2026-12-24): it is held up on its way, and goes on into the hand.
        if (step.kind === 'alone' && b.kind === 'take' && !after) return { ...raw, kind: 'take', shows: id, glance: true, set: { [`cards.${id}`]: later } };
      }
      return { ...raw, kind: b.kind, came: came.length, set, ...(b.gave && step.kind !== 'power' && { stirs: b.gave }) }; // a power that is used has shown its sign
    }
    case 'lay': {
      if (!id || me.front === id || me.bench.includes(id)) return null; // it was told to come to the front already
      if (step.kind === 'open' || step.kind === 'lay') drop(who);
      const comes = later?.kind === 'creature' ? { ...later, lights: later.lights } : c;
      if (comes) set[`cards.${id}`] = comes;
      if (me.front || step.kind === 'lay' && step.placement !== 'front') set[`${who}.bench`] = [...me.bench.filter((x) => x !== id), id];
      else set[`${who}.front`] = id;
      return { ...raw, kind: 'lay', comes: true, set };
    }
    case 'front': {
      if (!id || me.front === id) return null;
      set[`${who}.front`] = id;
      const comes = step.source === id && (step.kind === 'open' || step.kind === 'lay'); // straight from the hand: one thing stands in one place
      if (comes) {
        drop(who);
        if (later?.kind === 'creature') set[`cards.${id}`] = later;
      }
      const i = me.bench.indexOf(id);
      if (i >= 0) set[`${who}.bench`] = me.front ? me.bench.map((x) => (x === id ? me.front! : x)) : me.bench.filter((x) => x !== id);
      return { ...raw, kind: 'front', comes, set };
    }
    case 'feed':
      if (step.kind === 'feed') drop(who), matchGoes();
      if (b.to && eater) set[`${b.to}.lights`] = [...(eater.lights ?? []), ...lit];
      filled(b.to);
      return { ...raw, kind: 'feed', lights: lit, set };
    case 'eat': {
      const whose = board.you.ghosts.includes(id ?? '') ? 'you' : 'foe';
      set[`${whose}.ghosts`] = board[whose].ghosts.filter((g) => g !== id);
      if (step.kind === 'feed') matchGoes();
      if (b.to && eater) set[`${b.to}.lights`] = [...(eater.lights ?? []), ...lit];
      if (b.to && step.board.cards[b.to]?.haunts) set[`${b.to}.haunts`] = step.board.cards[b.to].haunts;
      filled(b.to);
      return { ...raw, kind: 'eat', lights: lit, whose, set };
    }
    case 'light':
      if ((before?.kind === 'feed' || before?.kind === 'eat') && before.to === id) return null;
      if (c?.lights) set[`${id}.lights`] = [...c.lights, ...(b.lights ?? [])];
      filled(id);
      return { ...raw, kind: 'light', set };
    case 'unlight':
      if (c?.lights) set[`${id}.lights`] = without(c.lights, b.lights ?? []);
      filled(id);
      return { ...raw, kind: 'unlight', set };
    case 'dye':
      if (c?.lights?.length && b.light) set[`${id}.lights`] = [...c.lights.slice(0, -1), b.light];
      return { ...raw, kind: 'dye', set };
    case 'grow':
    case 'shrink': {
      if (!id || !c) return null;
      const form = b.form ? board.cards[b.form] ?? step.board.cards[b.form] : undefined;
      const grown = later?.kind === 'creature' && later.form === b.form ? later : { ...c, ...form, kind: 'creature' as const, form: b.form! };
      set[`cards.${id}`] = { ...grown, lights: c.lights };
      const side = sideOf(board, id), benched = !!side && board[side].front !== id;
      return { ...raw, kind: b.kind, from: c.form, benched, vast: (b.kind === 'grow' ? grown : c).size === 'vast', set };
    }
    case 'attack': {
      const until = all.findIndex((x, i) => i > at && (x.kind === 'attack' || x.kind === 'turn'));
      const force = all.slice(at + 1, until < 0 ? undefined : until).reduce((n, x) => n + (x.kind === 'hurt' && x.id === b.on ? x.n ?? 0 : 0), 0);
      return { ...raw, kind: 'blow', name: c?.attacks?.[b.n ?? 0]?.name, form: c?.form, source: id, force: weight(force, step), ...(!b.on && { falls: who === 'you' ? 'foe' : 'you' }), set }; // nobody in the way: it falls on whose candle it puts out, and has the time of a blow that does
    }
    case 'hurt': {
      if (c?.health !== undefined) set[`${id}.health`] = Math.max(0, c.health - (b.n ?? 0));
      const blow = attackBefore(all, at);
      return { ...raw, kind: 'hurt', took: b.n ?? 0, force: weight(b.n ?? 0, step), struck: isBlow(all, at), striker: blow?.id, more: isBlow(all, at + 1) && after?.id === id, how: blow?.id ? board.cards[blow.id]?.attacks?.[blow.n ?? 0]?.name : undefined, last: all.slice(at + 1).find((x) => x.id === id && /^(hurt|fall)$/.test(x.kind))?.kind === 'fall', set };
    }
    case 'heal':
      if (c?.health !== undefined) set[`${id}.health`] = Math.min(c.full_health ?? Infinity, c.health + (b.n ?? 0));
      return { ...raw, kind: 'heal', good: true, set };
    case 'candles':
      set[`${who}.candles`] = b.left;
      if (b.left && !still() && me.candles === b.left) return { ...raw, kind: 'candles', gone: true, set }; // they left with whoever fell
      if (!b.left) for (const i in board.cards) { // what it leaves the others with is reckoned before the light goes, and not after
        const { attacks } = step.board.cards[i] ?? {};
        if (attacks && board.cards[i].attacks) set[`${i}.attacks`] = attacks;
      }
      return { ...raw, kind: 'candles', set, ...(!still() && { ends: !b.left, empty: before?.kind === 'turn' && !me.deck }) };
    case 'relight':
      set[`${who}.candles`] = b.left;
      return { ...raw, kind: 'relight', set };
    case 'charm': {
      drop(who);
      const on = burnsOn();
      return { ...raw, kind: 'charm', reaches: reaches(), burnsOn: on, ...(on === 'matches' && { toward: 'kin:matches:foe' }), set };
    }
    case 'place':
      drop(who);
      if (id && known('place')) {
        set[`cards.${id}`] = known('place');
        set.place = id;
        set.place_laid_by = who;
      }
      return { ...raw, kind: 'place', set };
    case 'fall': {
      if (!id || !c) return null;
      const side = sideOf(board, id) ?? who;
      if (board[side].front === id) set[`${side}.front`] = null;
      else set[`${side}.bench`] = board[side].bench.filter((x) => x !== id);
      const form = b.form ? board.cards[b.form] ?? step.board.cards[b.form] : undefined;
      set[`cards.${id}`] = known('ghost') ?? { ...c, kind: 'ghost', name: `Ghost of ${c.name}`, gives: c.ghost?.gives ?? form?.gives, haunt: undefined };
      set[`${side}.ghosts`] = [...board[side].ghosts, id];
      const home = !step.board[side].ghosts.includes(id) && !all.some((x, i) => i > at && x.id === id); // it leaves no ghost: its card "comes home"
      let last = at - 1; // what brought it down
      while (last >= 0 && !(all[last].kind === 'hurt' && all[last].id === id)) last--;
      // The candles it costs burn it: their flames leave the wicks as it falls, and come to where one is looking. They went out at the edge, a second after the blow (2026-12-29).
      const out = all.slice(at + 1).find((x) => /^(candles|fall)$/.test(x.kind)), flames = out?.kind === 'candles' && out.who === side && out.left && !still() ? { n: out.n ?? 1, left: out.left } : undefined;
      if (flames) set[`${side}.candles`] = flames.left;
      return { ...raw, kind: 'fall', side, ...(flames && { flames }), struck: isBlow(all, last), ...(last >= 0 && { force: weight(all[last].n ?? 0, step) }), set, ...(home && { says: `${c.name} falls and comes back to ${side === 'you' ? 'your' : 'their'} hand` }) };
    }
    case 'back':
    case 'gone': {
      const whose = board.you.ghosts.includes(id ?? '') ? 'you' : 'foe';
      set[`${whose}.ghosts`] = board[whose].ghosts.filter((g) => g !== id);
      return { ...raw, kind: b.kind, set };
    }
    case 'swallow':
      set[`${id}.swallowed`] = true;
      return { ...raw, kind: 'swallow', side: who, set };
    case 'home': {
      const side = sideOf(board, id);
      if (!side) return null;
      if (board[side].front === id) set[`${side}.front`] = null;
      else set[`${side}.bench`] = board[side].bench.filter((x) => x !== id);
      set[`${side}.hand_size`] = board[side].hand_size + 1;
      if (later && step.board[side].hand?.includes(id!)) Object.assign(set, { [`${side}.hand`]: [...board[side].hand!, id], [`cards.${id}`]: later });
      return { ...raw, kind: 'home', side, set, says: `${c?.name ?? 'It'} goes back to ${side === 'you' ? 'your' : 'their'} hand` };
    }
    case 'sleep':
      set[`${id}.asleep`] = true;
      return { ...raw, kind: 'sleep', set };
    case 'hold':
      set[`${id}.held`] = true;
      return { ...raw, kind: 'hold', set };
    case 'burn':
      set[`${id}.burns`] = (c?.burns ?? 0) + (b.n ?? 0);
      return { ...raw, kind: 'burn', set };
    case 'guard':
      set[`${id}.guard`] = (c?.guard ?? 0) + (b.n ?? 0);
      return { ...raw, kind: 'guard', good: true, set };
    case 'rage':
      set[`${id}.damage_up`] = (c?.damage_up ?? 0) + (b.n ?? 0);
      return { ...raw, kind: 'rage', good: true, set };
    case 'none':
      return { ...raw, kind: 'none', set };
    case 'power':
      return { ...raw, kind: 'power', source: id, reaches: reaches(), set };
    default:
      return null;
  }
}

