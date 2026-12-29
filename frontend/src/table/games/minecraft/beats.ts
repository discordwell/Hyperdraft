/** What happened inside a move, as the core logged it (`beats()` on the server), in the frame's terms. */
import type { Preview } from '../../here';
import { changeAt, fatesOf, patched } from '../../kit/compare';
import { still } from '../../kit/motion';
import type { Beat, Move, Step, Who } from '../../types';
import { BED_MS, COMING_MS, LAST_MS, MOBS, WAKE_MS, blasts, comingOf, dies, guardsFrom, known, other, standsAt, type BedAt, type Mats, type McBoard, type McCard, type Stuff } from './board';

type Log = {
  is: string; id?: string; side?: Who; lane?: number; was?: number; target?: string; n?: number; left?: number; now?: number;
  mats?: Mats; name?: string; place?: string; depth?: number;
  /** What a card is played on. */
  to?: string | null;
  /** What reaches a player from somebody does them good. */
  good?: boolean;
  /** Who takes it, tears it or carries it away. */
  by?: string;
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

/** What a strike of `by` down a lane meets first when it is aimed at the base, as the rules say: a square of the column, or the player. */
export const meets = (board: McBoard, by: Who, lane: number, striker?: McCard): string =>
  standsAt(board[other(by)], board[by].meets?.[striker?.keywords.includes('Climbs') ? 'climbs' : 'walks'][lane]) ?? board[other(by)].id;

/** Whose armor takes its share of a strike of yours: of whoever it falls on in the end, and yours, if you strike a mob that strikes back. Three of
 *  a sword on somebody in armor took nothing, and that was to be read only afterwards, on a heart that had stayed as it was (2026-12-24). */
export function armored(board: McBoard, move: Move, then: McBoard): Record<Who, boolean> {
  const { kind, source, targets, placement } = move;
  if (kind !== 'strike' && kind !== 'hit') return { you: false, foe: false };
  const { you, foe, cards } = board, whom = guardsFrom(move, board), lane = whom ? undefined : /^base(\d)$/.exec(placement ?? '')?.[1], victim = cards[whom ?? targets[0]];
  const falls = targets.includes(foe.id) || (lane !== undefined && meets(board, 'you', Number(lane), cards[source ?? '']) === foe.id) || then.foe.health < foe.health;
  const back = kind === 'hit' && !!victim && MOBS.has(victim.kind) && !!victim.attack && !cards[you.gear.weapon ?? '']?.keywords.includes('Ranged');
  return { you: you.armor > 0 && back, foe: foe.armor > 0 && falls };
}

/** What an event that is held up will do to whom it is aimed at, as one sees it of a move of one's own; null for anything else. */
export function soonOf(board: McBoard, { kind, source, targets, board: after }: Step<McBoard>): Preview | null {
  if (kind !== 'play' || !targets.length || after.cards[source ?? '']?.kind !== 'event') return null;
  const fates = fatesOf(board, after, dies);
  return {
    move: { source } as Move, board: after, sure: true, fate: (id) => fates.get(id) ?? null,
    change: (path) => (fates.get(path.split('.')[0])?.kind === 'dies' ? null : changeAt(board, after, path)), // its skull says it all
  };
}

/** What a blow does is told as one: who is struck strikes back in the same moment, though the core logs it last. */
interface Part {
  /** Who is struck back in it. */
  also?: Log;
  /** Who stands beside and is hurt by the same blow. */
  beside?: Log[];
  /** Who burns together with it: the day comes for all at once. */
  burn?: string[];
  /** Who falls together with it. */
  fall?: string[];
  /** Has been told with another. */
  told?: true;
  /** More of the same blow comes after it. */
  goesOn?: true;
  /** What reaches a player: the blow it comes from. What a side gets: the theft it comes from. */
  from?: Log;
  /** What is carried away: as what it comes to stand on the other side. */
  lands?: Log;
  /** It breaks with all the others in the breath of whoever has just come. */
  breathed?: true;
  /** What one breath blows out, by the ids they have in the scene. */
  blows?: string[];
  /** Who blew itself up in this blow. */
  gone?: string;
}
type Raw = Record<string, unknown>;
const parts = new WeakMap<Step<McBoard>, Map<Raw, Part>>();
function partsOf(step: Step<McBoard>, board: McBoard): Map<Raw, Part> {
  const known = parts.get(step);
  if (known) return known;
  const all = new Map<Raw, Part>();
  const put = (raw: Raw, part: Part) => all.set(raw, { ...all.get(raw), ...part });
  let blow: { raw: Raw; by?: string; at?: string; blasts?: boolean; first?: Raw; met?: Raw; fell?: Raw; last?: Raw; beside: Log[]; fall: string[] } | null = null;
  const lanes = board.lanes.flatMap((l) => [...l.you.mobs, ...l.foe.mobs]);
  /** Who falls after the first of them falls with it. */
  const fallsWith = (first: { fell?: Raw; fall: string[] }, raw: Raw): boolean => {
    if (!first.fell) { first.fell = raw; put(raw, { fall: first.fall }); return false; }
    first.fall.push(raw.id as string);
    put(raw, { told: true });
    return true;
  };
  const day = { burn: [] as string[], fall: [] as string[] };
  let round: { first: Raw; ids: string[]; beside: Log[]; fall: string[] } | null = null; // hurt by one thing that was no blow
  /** The Ender Dragon and what falls by her: three things had fallen over somewhere else, one after another, and nothing went from her to them (29 December 2026). */
  let dragon: { raw: Raw; blows: string[]; fell?: Raw; fall: string[] } | null = null;
  let theft: Raw | null = null, carried: Raw | null = null, breath: { blows: string[]; fall: string[] } | null = null;
  for (const raw of step.beats as Raw[]) {
    const { is, id = '', side, target, left, lane } = raw as unknown as Log;
    if (is === 'rob') theft = raw;
    if (is === 'gain' && theft) { put(raw, { from: theft as unknown as Log }); theft = null; continue; }
    if (is === 'carry') { carried = raw; continue; }
    if (carried && (is === 'come' || (is === 'die' && id === carried.id))) { // it is one and the same block, and is not broken
      put(raw, { told: true });
      if (is === 'come') { put(carried, { lands: raw as unknown as Log }); carried = null; }
      continue;
    }
    if (is === 'come' && step.kind === 'play' && step.board.cards[id]?.name === 'Ender Dragon') { dragon = { raw, blows: [], fall: [] }; continue; }
    if (dragon && is === 'die') {
      dragon.blows.push(id);
      put(dragon.raw, { blows: dragon.blows });
      if (!fallsWith(dragon, raw)) put(raw, { breathed: true });
      continue;
    }
    if (is === 'gust') { put(raw, { blows: (breath = { blows: [], fall: [] }).blows }); continue; }
    if (breath && /^(die|torch_out|snuff)$/.test(is)) {
      breath.blows.push(...(is === 'die' ? [id] : is === 'torch_out' ? [`torch${lane}`] : board.lanes.flatMap((l, n) => (l.torch ? [`torch${n}`] : []))));
      if (is === 'die') { breath.fall.push(id); put(raw, { told: true }); } // all goes out at once
      else { put(raw, { fall: breath.fall }); breath = null; }
      continue;
    }
    if (is === 'shoots') { blow = null; round = null; continue; }
    if (is === 'burn') {
      day.burn.push(id);
      put(raw, day.burn[0] === id ? { burn: day.burn } : { told: true });
      continue;
    }
    if (is === 'die' && day.burn.includes(id)) { fallsWith(day, raw); continue; }
    if (!blow && is === 'hurt') {
      if (!round || round.ids.includes(id) || !(id in board.cards)) round = { first: raw, ids: [], beside: [], fall: [] };
      else { round.beside.push(raw as unknown as Log); put(round.first, { beside: round.beside }); put(raw, { told: true }); }
      round.ids.push(id);
      continue;
    }
    if (!blow && is === 'die' && round?.ids.includes(id)) { fallsWith(round, raw); continue; }
    if (is === 'strike' || is === 'hit') blow = { raw, by: id || side, at: target, blasts: is === 'strike' && blasts(board.cards[id]), beside: [], fall: [] };
    if (!blow || !/^(hurt|die|player|torch_out)$/.test(is)) continue;
    const back = (is === 'player' ? side : id) === blow.by;
    if (blow.blasts && back && blow.first) {
      if (is === 'die') put(blow.first, { gone: id });
      put(raw, { told: true });
      continue;
    }
    blow.first ??= raw;
    if (is === 'torch_out') continue;
    if (back && is !== 'die' && blow.met && left !== undefined && (left > 0 || is === 'hurt' || wakes(step, side!))) { // 29: who was felled by the blow back took it 0.7 s after their own, from nobody
      for (const first of [blow.raw, blow.met]) put(first, { also: raw as unknown as Log });
      put(raw, { told: true });
      continue;
    }
    if (is === 'hurt' && id !== blow.at && blow.first !== raw && lanes.includes(id)) {
      blow.beside.push(raw as unknown as Log);
      put(blow.first, { beside: blow.beside });
      put(raw, { told: true });
      continue;
    }
    if (is === 'die' && (back || id === blow.at || blow.beside.some((l) => l.id === id)) && fallsWith(blow, raw)) continue;
    if (is === 'player' && !back && blow.at !== 'you') put(raw, { from: blow.raw as unknown as Log });
    if (is === 'hurt' && id === blow.at) blow.met = raw;
    if (blow.last) put(blow.last, { goesOn: true });
    blow.last = raw;
  }
  parts.set(step, all);
  return all;
}

/** The lane a blow comes down when it falls on the open base there, and its player stands somewhere else: it lands on that base, and what is left of it goes over to them. */
function openBase(board: McBoard, { id = '', lane }: Log, who: Who): number | undefined {
  const n = lane ?? board.lanes.findIndex((l) => l.name === board.cards[id]?.lane), { stands } = board[who];
  return n < 0 || stands === board.lanes[n].name || (stands === 'home' && n === 1) ? undefined : n; // at home they stand before the hills
}

/** The Bed that breaks in the blow this belongs to: the page goes up close to it as the blow begins, and stays until it is told. */
function bedOf(step: Step<McBoard>, raw: Raw, board: McBoard): BedAt | undefined {
  const all = step.beats as Raw[], from = all.indexOf(raw), next = all.findIndex((r, i) => i > from && /^(strike|hit)$/.test(String(r.is)));
  for (const who of ['you', 'foe'] as const) {
    const { bed, base } = board[who], q = base.findIndex((s) => s.piece !== null && s.piece === bed);
    if (q >= 0 && all.slice(from, next < 0 ? undefined : next).some((r) => r.is === 'die' && r.id === bed)) return { who, q };
  }
  return undefined;
}
/** Who falls for good in the blow this belongs to: the page goes up close to them as the blow begins, and stays until they lie there. */
function endOf(step: Step<McBoard>, raw: Raw, board: McBoard): Who | undefined {
  const all = step.beats as unknown as Log[], from = all.indexOf(raw as unknown as Log), next = all.findIndex((r, i) => i > from && /^(strike|hit)$/.test(r.is));
  return all.slice(from, next < 0 ? undefined : next).find(({ is, side = 'you', left, now }) => (is === 'player' && !left && step.board[side].health <= 0) || (is === 'oil' && Number(now) >= board[side].oil_limit))?.side;
}
/** Who dies of the blow this belongs to: they go over as it lands, and are gone when the board says so. */
function fellsOf(step: Step<McBoard>, raw: Raw): string[] {
  const all = step.beats as unknown as Log[], from = all.indexOf(raw as unknown as Log), next = all.findIndex((r, i) => i > from && /^(strike|hit|shoots)$/.test(r.is));
  return all.slice(from, next < 0 ? undefined : next).flatMap((r) => (r.is === 'die' && r.id ? [r.id] : []));
}
/** What stood before the Bed is done with, and the Bed is next: whoever struck drives on into it. */
function drivesOn(step: Step<McBoard>, raw: Raw, bed: string | null): Log | undefined {
  const all = step.beats as Raw[], from = all.indexOf(raw), then = all[from + 1];
  return !/^(strike|hit)$/.test(String(raw.is)) && then?.is === 'hurt' && then.id === bed ? all.slice(0, from).reverse().find((r) => /^(strike|hit)$/.test(String(r.is))) as Log | undefined : undefined;
}
/** So much of the beat of a thing that falls on you, or that you do (`BEAT` in pace.ts), is so many ms at the common pace. */
const ofBeat = (ms: number, part = 0.42) => ms / (1300 * part);

/** A blow has this part of the time of a beat until it lands: your own answers sooner. */
const OWN = [0.62, 0.84] as const;
/** What comes of a blow, while more of it follows; and the last of your own, after which you go on. */
const GOES_ON = 0.62;
const DONE = 0.8;
/** A card goes up out of the hand to whoever tears it, and is torn there. */
const TEARS = 1.35;
/** A block goes over to who carries it, and with them to its new place. */
const CARRIES = 1.35;
/** So much longer is her coming that ends in a breath. */
const BREATHES = 1.5;
/** What is shot or burnt when a turn ends, every turn. */
const SHOT = 0.62;
/** Something goes from an event to whom it is played on, and only then do they feel it: yours, and theirs. */
const CAST = [0.66, 0.96] as const;
/** The last blow of a match is seen to its end before the page of the end comes. */
const LAST = ofBeat(LAST_MS.flies + LAST_MS.still + LAST_MS.falls);
/** Who has a Bed to wake in is seen to fall first. */
const FALLS = 1.6;

/** Whoever does something as it comes stands there first, yours too. */
const COMES = [1.01, 1.35] as const;
/** The largest take their time: these parts of a beat, of 0.42 or 0.3 of the common pace (`pace.ts`), are `COMING_MS`. Yours have already been in your hand. */
const giant = (card: unknown, own: boolean) => { const way = comingOf(card); return way && COMING_MS[way] / (1300 * (own ? 0.42 : 0.3)); };
/** A blow of theirs, by whom it falls on: the frame knows your mobs by their cards, but you only by this word, and gives what
 * falls on you its time. Without it the last blows of a long turn met you with no wind-up (`pace.ts`). */
const onYou = (by: Who) => (by === 'foe' ? { on: 'you' } : {});
/** Another of what they have just built (a Torch beside a Torch) goes on with it: one row of them, and not one deed after the other. */
export function goesOn(step: Step<McBoard>, last: Step<McBoard>, steps: readonly Step<McBoard>[] = []): boolean | number | undefined {
  if ([step, last].every((s) => s.kind === 'craft' && s.by === 'foe') && step.source === last.source) return true;
  if (!isLight(step)) return undefined;
  // Blow after blow of theirs: from the third on each is told in less, and the next sets off while the last goes home. The sixth had taken 1.0 s after 1.2 s for the first (29 December 2026).
  let row = 0;
  for (let n = steps.indexOf(step) - 1; n > 0 && steps[n].by === 'foe' && /^(strike|hit)$/.test(steps[n].kind); n--) row++;
  return row < 2 ? undefined : row === 2 ? 0.62 : row === 3 ? 0.52 : 0.44;
}
/** A blow of theirs that one need not stop at: less than five, and nobody falls of it, no Bed breaks, nobody wakes and nothing ends. */
const isLight = ({ by, kind, beats, board }: Step<McBoard>): boolean => by === 'foe' && /^(strike|hit)$/.test(kind) && board.you.health > 0 && board.foe.health > 0
  && (beats as unknown as Log[]).every((l) => !/^(die|wake|oil)$/.test(l.is) && (l.n ?? 0) < 5);
/** So much of the pace a step is still looked at once it is told (`GameModule.leaves`): the picture comes back from a Bed, and whom the last blow killed lies there. */
export function leaves({ beats }: Step<McBoard>, before: McBoard): number {
  const all = beats as unknown as Log[], beds = [before.you.bed, before.foe.bed];
  if (all.some((l) => l.is === 'wake' || (l.is === 'die' && beds.includes(l.id!)))) return 0.5;
  return all.some((l) => l.is === 'die' && MOBS.has(before.cards[l.id!]?.kind)) ? 0.38 : 0;
}
/** What needs no telling when it is your own. */
const QUIET = /^(come|step|torch|gain|wear)$/;

const words = (mats: Mats, sign = '+') => Object.entries(mats).filter(([, n]) => n).map(([what, n]) => `${sign}${n} ${what}`).join('  ');

/** What was played is no longer held up over the board from the moment it does something there; an event is spent with it. */
export function beat(raw: Record<string, unknown>, board: McBoard, step: Step<McBoard>): Beat | null {
  const told = isLate(step, raw) ? null : beatOf(raw, board, step);
  if (told?.words && !still()) told.seen = true; // it happens there: the sky darkens, the stone goes over, the card is torn; the word for it lay across the lanes
  if (told?.kind === 'cast') return told; // its card stays where it is until what comes out of it is there
  const { by, source } = step;
  const bed = told?.bed as BedAt | undefined, drives = bed && drivesOn(step, raw, board[bed.who].bed);
  if (told && drives) return { ...told, drives: drives.id ?? board[drives.side!].id };
  const ends = told && endOf(step, raw, board);
  if (ends) told.ends = ends;
  if (!told || step.kind !== 'play' || !by || !source) return told;
  const { graveyard, hand } = board[by];
  const spent = step.board[by].graveyard.includes(source) && !graveyard.includes(source);
  return { ...told, down: true, set: { ...told.set, ...(spent && { [`cards.${source}`]: step.board.cards[source], [`${by}.graveyard`]: [...graveyard, source], [`${by}.hand`]: hand.filter((id) => id !== source) }) } };
}

/** At 0 a player falls and wakes in the Bed; or a mob's doing in the same moment heals them, and they have never fallen: one lay on the ground and played on with 1 (28 December 2026). */
const wakes = ({ beats }: Step<McBoard>, side: Who) => beats.some((b) => b.is === 'wake' && b.side === side);

function beatOf(raw: Record<string, unknown>, board: McBoard, step: Step<McBoard>): Beat | null {
  const log = raw as unknown as Log;
  const { is, id = '', side = 'you', lane = 0 } = log;
  const own = step.by === 'you';
  const figure = (who: Who) => board[who].id;
  const there = id in board.cards;
  const { also, told, goesOn, from, lands, blows, breathed, gone, beside = [], burn = [], fall = [] } = partsOf(step, board).get(raw) ?? {};
  if (told) return null;
  /** What did it, where no blow did: "Compleated Dominion: health 1 → 0" stood on the last page, and nobody knew that it was their own Phyrexian Arena (27 December 2026). */
  const cause = (does: string) => { const by = (board.cards[log.by ?? ''] ?? step.board.cards[log.by ?? ''])?.name; return by ? { by: side, says: `${does} ${by}` } : {}; };
  const fallen = (ids: string[]) => ids.reduce<Record<string, unknown>>((all, one) => ({ ...all, ...without(patched(board, all), one) }), {});
  /** What the same blow does all around. */
  const round = { blast: !!gone, beside: Object.fromEntries(beside.map((l) => [l.id!, l.n ?? 1])) };
  /** Who throws the torch that is lit now: the mob that brought it, or the player. */
  const throws = (who: Who) => (board.lanes.some((l) => l[who].mobs.includes(step.source ?? '')) ? step.source! : figure(who));
  const off = { ...Object.fromEntries(beside.map((l) => [`${l.id}.health`, l.left])), ...(gone && without(board, gone)) };
  const tnt = step.kind === 'play' && [board, step.board].some((b) => b.cards[step.source ?? '']?.name === 'TNT Blast') ? id : undefined;
  const lasts = goesOn ? GOES_ON : own && /^(strike|hit)$/.test(step.kind) ? DONE : undefined;
  const bed = /^(strike|hit|hurt|die)$/.test(is) ? bedOf(step, raw, board) : undefined;
  const breaks = bed && board[bed.who].bed;
  /** A blow on its way to a Bed that it breaks comes from further back, and so does the last of all. */
  const way = (met: string) => {
    const far = met === breaks ? BED_MS : [figure('you'), figure('foe')].includes(met) && endOf(step, raw, board) ? LAST_MS : null;
    return far ? ofBeat(far.comes[own ? 'you' : 'foe'], own ? 0.42 : 0.3) : OWN[own ? 0 : 1];
  };
  switch (is) {
    case 'strike': {
      const by = board.cards[id]?.side ?? step.by ?? 'you';
      const at = log.target ?? 'base';
      const n = board.lanes.findIndex((l) => l.name === board.cards[id]?.lane);
      if (at === 'torch') return { kind: 'swing', source: id, lasts: OWN[own ? 0 : 1], ...onYou(by) };
      const met = at === 'you' ? figure(other(by)) : at === 'base' ? meets(board, by, Math.max(0, n), board.cards[id]) : at;
      return { kind: 'strike', source: id, lasts: way(met), bed, ...onYou(by), n: log.n, back: also?.n, targets: [met], into: at === 'base' && met === figure(other(by)) ? openBase(board, log, other(by)) : undefined };
    }
    case 'hit': {
      const at = log.target ?? 'base';
      const met = at === 'base' ? meets(board, side, lane) : at === 'you' ? figure(other(side)) : at;
      return { kind: 'strike', source: figure(side), lasts: way(met), bed, ...onYou(side), n: log.n, back: also?.n, targets: at === 'torch' ? [] : [met], into: at === 'base' && met === figure(other(side)) ? openBase(board, log, other(side)) : undefined, set: { [`${side}.stands`]: step.board[side].stands } };
    }
    case 'hurt': {
      if (!there) return null;
      const [back, health] = !also ? [] : also.is === 'player' ? [figure(also.side!), `${also.side}.health`] : [also.id!, `${also.id}.health`];
      const falls = also?.is === 'player' && !also.left ? { falls: true, faller: back, lasts: FALLS } : {};
      return { kind: 'hurt', lasts: id === breaks ? ofBeat(BED_MS.met) / 0.82 : lasts, ...falls, bed, targets: back ? [id, back] : [id], n: log.n, back: also?.n, fells: fellsOf(step, raw), ...round, tnt, set: { [`${id}.health`]: log.left, ...(health && { [health]: also!.left }), ...off } };
    }
    case 'play': { // an event that does something to somebody who stands there
      const card = step.board.cards[id], on = log.to ?? '';
      const met = on in board.cards ? [on] : [...new Set((step.beats as unknown as Log[]).flatMap((l) => (l.is === 'hurt' && l.id! in board.cards ? [l.id!] : [])))];
      return card?.kind === 'event' && met.length ? { kind: 'cast', source: id, spell: card.name, lasts: CAST[own ? 0 : 1], targets: met } : null;
    }
    case 'reaches': return there ? { kind: 'reaches', source: id, targets: [figure(side)], lasts: SHOT, ...(log.good ? { good: true } : onYou(other(side))) } : null;
    case 'player': return { kind: 'hurt', ...cause(`loses ${log.n} health to`), lasts, targets: [figure(side)], n: log.n, fells: fellsOf(step, raw), ...round, ...(!log.left && (step.board[side].health <= 0 ? { last: true, lasts: LAST } : wakes(step, side) && { falls: true, lasts: FALLS })), set: { [`${side}.health`]: log.left, ...off } };
    case 'die': {
      if (!there) return null;
      const set = fallen([id, ...fall]);
      const goes = !!breaks && [id, ...fall].includes(breaks);
      return { kind: 'die', breathed, ...(doesOf(step).destroys.some((l) => l.id === id) && { says: null }), lasts: goes ? ofBeat(BED_MS.flies + BED_MS.still) : lasts, bed, breaks: goes, tnt, set };
    }
    case 'wake': {
      const lost = [...new Set(Object.values(board[side].gear))].flatMap((g) => (g && known(board.cards[g]) ? [board.cards[g].name] : []));
      return {
        kind: 'wake', bed: { who: side, q: board[side].base.findIndex((s) => s.piece !== null && s.piece === board[side].bed) }, rest: board[side].bed, targets: [figure(side)], words: still() ? 'Wakes in the Bed' : undefined, good: true, lasts: ofBeat(WAKE_MS.whole), // seen close, it needs no words
        by: side, says: `wakes in the Bed${lost.length ? `, without the ${lost.join(' and the ')}` : ''}`, // 29: a Diamond Sword was gone, and nothing said so
        set: { ...without(board, board[side].bed ?? ''), [`${side}.health`]: board[side].max_health, [`${side}.gear`]: step.board[side].gear, [`${side}.strike`]: step.board[side].strike },
      };
    }
    case 'torch_out': return { kind: 'dark', ...round, set: { ...off, [`lanes.${lane}.torch`]: false, [`lanes.${lane}.lit`]: board.clock.now === 'day' && lane < 2 && !board.clock.fog } };
    case 'snuff': return { kind: 'dark', words: 'Every torch goes out', set: { ...fallen(fall), ...Object.fromEntries(board.lanes.flatMap((l, n) => [[`lanes.${n}.torch`, false], [`lanes.${n}.lit`, board.clock.now === 'day' && n < 2 && l.lit]])) } };
    case 'night': return { kind: 'sky', words: step.board.clock.blood_moon ? 'Blood Moon' : 'Night', set: { 'clock.now': 'night', 'clock.blood_moon': step.board.clock.blood_moon, ...Object.fromEntries(board.lanes.map((l, n) => [`lanes.${n}.lit`, l.torch])) } };
    case 'day': return { kind: 'sky', words: 'Day', good: true, set: { 'clock.now': 'day', 'clock.blood_moon': false, 'clock.fog': false, 'clock.fog_lifts_in': 0, ...Object.fromEntries(board.lanes.map((l, n) => [`lanes.${n}.lit`, l.torch || n < 2])) } };
    case 'fog': return { kind: 'sky', words: 'Fog', set: { 'clock.fog': true, 'clock.fog_lifts_in': 2, ...Object.fromEntries(board.lanes.map((_, n) => [`lanes.${n}.lit`, false])) } };
    case 'burn': return there ? { kind: 'burn', targets: burn, words: 'Burns' } : null;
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
    case 'discard': return { kind: 'discard', source: log.by, card: id, lasts: TEARS, targets: [figure(side)], words: `Loses ${log.name}`, set: { [`cards.${id}`]: step.board.cards[id] ?? board.cards[id], ...(side === 'foe' && { 'foe.hand_size': board.foe.hand_size - 1 }) } }; // yours leaves a gap in the hand until it is torn
    case 'rob': return { kind: 'rob', source: log.by, mats: log.mats, ...cause(`loses ${words(log.mats ?? {}, '')} to`), targets: [figure(side)], words: words(log.mats ?? {}, '\u2212'), set: { [`${side}.materials`]: Object.fromEntries(Object.entries(board[side].materials).map(([what, n]) => [what, n - (log.mats?.[what as keyof Mats] ?? 0)])) } };
    case 'gust': return { kind: 'gust', source: id, blows, lasts: OWN[own ? 0 : 1], ...onYou(board.cards[id]?.side ?? step.by ?? 'you') };
    case 'shoots': return there ? { kind: 'strike', source: id, n: log.n, targets: [log.target === 'you' ? figure(other(board.cards[id].side!)) : log.target!], lasts: SHOT, ...onYou(board.cards[id].side!) } : null;
    case 'carry': {
      const { id: now = '', side: to = 'you', place = '' } = lands ?? {}, then = without(board, id);
      return there && place ? { kind: 'carry', source: log.by, block: id, lands: now, lasts: CARRIES, targets: [id], set: { ...then, [`cards.${now}`]: step.board.cards[now], ...into(board, now, to, place) } } : null;
    }
    case 'oil': return { kind: 'oil', ...cause(`gets ${log.n} oil from`), targets: [figure(side)], ...(Number(log.now) >= board[side].oil_limit && { last: true, lasts: LAST }), set: { [`${side}.oil`]: log.now } };
    case 'heal': return board[side].health < board[side].max_health ? { kind: 'heal', ...cause(`gets ${log.n} health from`), targets: [figure(side)], good: true, set: { [`${side}.health`]: Math.min(board[side].max_health, board[side].health + (log.n ?? 0)) } } : null;
    case 'mend': return there ? { kind: 'heal', targets: [id], good: true, set: { [`${id}.health`]: log.now } } : null;
  }
  if (is === 'come') {
    const card = step.board.cards[id];
    const does = step.beats.slice(step.beats.indexOf(raw as Beat) + 1).some((then) => !QUIET.test(String((then as Raw).is)));
    if (!card || !log.place || (own && !does)) return null;
    return { kind: 'come', ...(card.name === 'Torch' && { source: throws(side) }), lasts: (giant(card, own) ?? (does ? COMES[own ? 0 : 1] : 1)) * (blows ? BREATHES : 1), ...(blows && { breathes: id, blows }), set: { [`cards.${id}`]: card, ...into(board, id, side, log.place), ...(own && { 'you.hand': board.you.hand.filter((one) => one !== id) }) } };
  }
  if (is === 'gain' && from) return { kind: 'gain', source: from.by, mats: log.mats, stolen: true, targets: [from.by!], words: words(log.mats ?? {}), good: true, set: { [`${side}.materials`]: step.board[side].materials } };
  if (own) return null; // your own building and mining is there at once
  switch (is) {
    case 'step': return { kind: 'step', set: { ...without(board, id), ...into(board, id, board.cards[id]?.side ?? 'foe', `lane${lane}`) } };
    case 'torch': return { kind: 'light', source: throws(step.by ?? 'foe'), good: true, set: { [`lanes.${lane}.torch`]: true, [`lanes.${lane}.lit`]: !board.clock.fog } };
    case 'gain': return {
      kind: 'gain', ...(step.kind !== 'end_turn' && { says: null }), targets: [step.kind === 'work' && step.source ? step.source : figure(side)], words: /mine|work/.test(step.kind) ? undefined : words(log.mats ?? {}), good: true, // what is dug flies out of the ground
      set: { ...(step.kind === 'mine' ? { [`${side}.stands`]: step.board[side].stands } : {}), [`${side}.materials`]: step.board[side].materials },
    };
    case 'wear': return { kind: 'wear', targets: [figure(side)], words: log.name, good: true, set: { [`${side}.gear`]: step.board[side].gear } };
    default: return null;
  }
}

/** The match is decided before this: nothing is dug, counted or drawn any more. Their pickaxe brought "+4 wood" in the largest letters of the match after I had fallen (29 December 2026). */
const isLate = ({ beats, board }: Step<McBoard>, raw: Raw): boolean => {
  const all = beats as unknown as Log[], end = all.findIndex(({ is, side = 'you', left, now }) => (is === 'player' && !left && board[side].health <= 0) || (is === 'oil' && Number(now) >= board[side].oil_limit));
  return end >= 0 && all.indexOf(raw as unknown as Log) > end;
};

/** What a step does beside a blow, for its own sentence: what it puts into the stock of who makes it, and what of the other side's it destroys. "You play Strip Mine" said nothing of six kinds
 * of stuff, and a Wall was gone after "plays Ender Dragon on the front forest square of your base" (29 December 2026). */
function doesOf(step: Step<McBoard>): { gets: Mats; destroys: Log[] } {
  const { kind, by, targets, beats } = step;
  const all = beats as unknown as Log[], gets: Mats = {}, digs = /^(mine|work|end_turn)$/.test(kind); // a dig says so already
  if (!digs && !all.some((l) => l.is === 'rob')) for (const l of all) if (l.is === 'gain' && l.side === by && !isLate(step, l as unknown as Raw)) for (const [what, n] of Object.entries(l.mats ?? {})) gets[what as Stuff] = (gets[what as Stuff] ?? 0) + (n ?? 0);
  const struck = kind !== 'play' || all.some((l) => /^(strike|hit)$/.test(l.is)), hurt = new Set(all.flatMap((l) => (l.is === 'hurt' ? [l.id] : [])));
  const destroys = struck ? [] : all.flatMap((l) => (l.is === 'die' && l.name && !hurt.has(l.id) && !targets.includes(l.id!) && l.side !== by ? [l] : []));
  return { gets, destroys };
}
/** Whether that sentence names what is gone (`GameModule.saysGone`). */
export const saysGone = (step: Step<McBoard>, name: string): boolean => doesOf(step).destroys.some((l) => l.name === name);
/** "Wall and 2 Torches". */
const listed = (names: string[]): string => {
  const said = [...new Set(names)].map((name) => { const n = names.filter((one) => one === name).length; return n > 1 ? `${n} ${name}${/(ch|s|x)$/.test(name) ? 'es' : 's'}` : name; });
  return [said.slice(0, -1).join(', '), said[said.length - 1]].filter(Boolean).join(' and ');
};

/** A step from its verb on, as the log and the strip say it; a mob's own blow begins with the mob, for a phone has room for few words. */
export function tell(step: Step<McBoard>, before: McBoard): string {
  const said = step.beats.length ? step.label.replace(/ \([^()]*\)$/, '') : step.label; // what it came to is told by what happens inside it
  if (step.kind === 'end_turn') return 'ends the turn';
  const mob = /^(.+?) (strikes|mines|steps) (.*)$/.exec(said);
  const who = mob && step.source ? before.cards[step.source] : undefined;
  if (mob && step.kind === 'strike') return `· ${known(who) ? who.name : mob[1]} strikes ${mob[3]}`;
  if (mob && ['strike', 'work', 'step'].includes(step.kind)) return `has ${mob[1]} ${mob[2].slice(0, -1)} ${mob[3]}`;
  const plain = said.replace(/^(You|They) strike/, 'strikes').replace(/^(Mine|Play|Craft)\b/, (verb) => `${verb.toLowerCase()}s`).replace(' yourself', '');
  const { gets, destroys } = doesOf(step), got = words(gets).replaceAll('  ', ', '), card = step.board.cards[step.source ?? ''];
  if (destroys.length && known(card)) return `plays ${card.name} and destroys ${step.by === 'foe' ? 'your' : 'their'} ${listed(destroys.map((l) => l.name!))}`; // where it stands one sees; a phone's line has no room for both
  return plain === said && step.kind === 'choose' ? `chooses: ${said}` : got ? `${plain} (${got})` : plain; // in brackets, which a phone's line leaves out
}
