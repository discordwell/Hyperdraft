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
  /** So much of a hit is left for the robot, and the card on it that stopped all of it; of two that trade hits, what comes back too. */
  arrives?: number;
  stops?: string;
  arrives_back?: number;
  stops_back?: string;
  left?: number;
  by?: string;
  /** A machine that hit it on its way, or has run dry. */
  machine?: string;
  /** What took it off the workshop: a card's name, or "overtime". */
  cause?: string;
  /** The robot that did it from where it stands. */
  fires?: string;
  attacker?: string;
  blocker?: string;
  hit?: number;
  back?: number;
  through?: number;
  off?: string[];
  /** It is what a card's hit on a robot left. */
  goes_on?: boolean;
  /** Of one that is built: the robot that broke, and whose wreck it climbs out of. */
  out_of?: string;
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

/** Robots, or shots, that do the same in one move are told as a few waves, each larger than the one before: the end of Bulwark's turn told every repair and
 * every 1 by itself, up to five seconds of it, and won with a small one (the critic, 2026-12-24). */
export interface Wave {
  nth: number;
  of: number;
  /** The last one, where it is the largest, or the one that brings the workshop down: it has the weight of an attack. */
  full: boolean;
}

/** What a beat of ours carries beside the frame's fields. */
export interface Blow {
  /** Of several who are hit, the hardest. */
  hit?: number;
  /** How hard each of `targets` is hit. */
  hits?: number[];
  wave?: Wave;
  /** Robots that fire at a workshop from where they stand, all at once; `lob`: out of a mortar. */
  fires?: { id: string; n: number; lob: boolean }[];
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
  /** One of several blows of those who get through to the same workshop: the how manieth, of how many. `run`: so many blows fell right before it; `next`: who strike in the blows
   * right after it. `heavy`: the how manieth takes most of it, the last one if several do; `kills`: the last of them brings the workshop down. `many`: so many strike in it together. */
  volley?: { nth: number; of: number; run: number; next: string[][]; heavy: number; kills?: boolean; many?: number; /** The whole fight is short (`isCalm`). */ calm?: boolean };
  /** Who strikes together with `source`: the small ones of a long row (`rowOf`). */
  pack?: string[];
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
/** A row of so many blows is looked at one by one: whoever strikes is home before the next one sets out. They ran into each other, two in the air at once and the wreck of
 * the last fight still flying (the film report, 2026-12-29); only a longer row rolls, for that one took four seconds by itself (the critic, 2026-12-24). */
const SHORT = 4;
const short = ({ of, calm }: Pick<Row, 'of' | 'calm'>): boolean => !!calm && of <= SHORT;
/** Few enough blows in the whole fight to give each its breath: a crowd takes no longer for it. */
const isCalm = (log: readonly Told[]): boolean => log.filter((x) => x.what === 'clash' || (x.what === 'workshop' && !!x.by && !x.goes_on)).length <= SHORT + 1;
/** How long a blow of a row takes, in ms at the usual pace: faster and faster, and the one with all the weight long. The first one after a fight (`run` 0) has its way still to go, and the last has to walk home. */
const volleyOf = (row: Omit<Row, 'run'> & { run?: number }): number => (weighs(row) ? 1000 : short(row) ? 640 - 40 * row.nth
  : Math.max(row.nth === row.of - 1 ? 440 : row.many ? 320 : 215, 600 * 0.77 ** (row.run === 0 ? Math.min(row.nth, 1) : row.nth)));
/** What the frame makes of one that says it lasts 1, the `nth` of its kind in a row, on somebody's workshop (`pace.ts`). */
const PACED = (nth: number): number => 1300 * 0.42 * Math.max(0.5, 0.82 ** nth);

/** `n` in at most `most` waves, each at least as large as the one before; the larger `steep`, the more the last ones have. So many have had their turn after each. */
export const wavesOf = (n: number, most: number, steep = 2): number[] =>
  Array.from({ length: Math.min(n, most) }, (_, i, { length } = { length: Math.min(n, most) }) => Math.max(i + 1, Math.round(n * ((i + 1) / length) ** steep)));
/** How long a wave takes, in ms at the usual pace: each a little shorter, and the one with the weight long; five of them 1.6 s. */
export const waveMs = ({ nth, full }: Pick<Wave, 'nth' | 'full'>, kills = false): number => (kills ? 740 : full ? 560 : Math.max(190, 360 * 0.8 ** nth));
/** What it has to say to have that, as the `run`th of its kind in a row: the frame takes a fifth off whatever says less than 1 and falls where the eye is already. */
const lastsFor = (ms: number, run: number): number => {
  const part = ms / PACED(run);
  return run && part <= 0.82 ? part / 0.82 : run ? Math.max(1.001, part) : part;
};
/** A shot from home is there halfway; the wave with the weight draws back long, and is held. */
const firedClock = (ms: number, full: boolean): Clock => (full
  ? { winds: ms * 0.36, hits: ms * 0.52, gives: ms * 0.69, arrives: ms * 0.69, ends: Math.max(ms, 700) }
  : { winds: Math.min(90, ms * 0.2), hits: Math.min(210, ms * 0.55), gives: Math.min(250, ms * 0.65), arrives: Math.min(250, ms * 0.65), ends: Math.max(ms, 330) });

/** What of the rules' log is told in one beat, all of the same kind. */
const sum = (of: readonly Told[]): number => of.reduce((n, e) => n + (e.amount ?? 0), 0);
interface Group extends Wave { all: Told[]; /** So many of its kind are told right before it. */ run: number }
const LEAST = 4; // so many robots that are hit are the first that are no longer told one by one
const HEAVY = 3; // so much all together is the first that has the weight of an attack: two walls that take 1 each shook the hall (2026-12-24)
const groups = new WeakMap<object, Map<Told, Group | null>>();
/** Which events of a move are told together, each group at the place of one of them, and `null` for the others. What is in no group is told as it comes.
 * As the turn ends all repairs come first, wherever they stand in the log, and then the shots, the small ones first. */
function groupsOf(step: Pick<Step, 'beats'>): Map<Told, Group | null> {
  const log = (step.beats ?? []) as unknown as Told[], had = groups.get(log);
  if (had) return had;
  const out = new Map<Told, Group | null>();
  groups.set(log, out);
  const tell = (places: readonly Told[], rows: readonly Group[]) => places.forEach((e, i) => out.set(e, rows[i] ?? null));
  const waves = (all: Told[], most: number, run = 0): Group[] => {
    const rows = wavesOf(all.length, Math.min(most, Math.round(Math.sqrt(2 * all.length)))).map((end, i, ends) => all.slice(ends[i - 1] ?? 0, end)), size = rows.map((all) => all.reduce((n, e) => n + (e.amount ?? 1), 0)), last = size.pop()!;
    return rows.map((all, nth) => ({ all, nth, of: rows.length, run: run + nth, full: nth === rows.length - 1 && last >= HEAVY && last > Math.max(0, ...size) }));
  };

  const repairs = log.filter((e) => e.what === 'repair'), mended: Group[] = repairs.length ? [{ all: repairs, nth: 0, of: 1, run: 0, full: false }] : [];
  const shots = (['you', 'foe'] as const).map((side) => log.filter((e) => e.what === 'workshop' && e.side === side && !!e.amount && !e.by && !e.answers && e.cause !== 'overtime').sort((a, b) => a.amount! - b.amount!)).filter((row) => row.length);
  tell(log.filter((e) => repairs.includes(e) || shots.some((row) => row.includes(e))), [...mended, ...shots.flatMap((row) => waves(row, mended.length ? 4 : 5))]);

  const struck = new Set(log.flatMap((e) => (e.what === 'clash' ? [e.attacker, e.blocker] : e.what === 'hit' ? [e.robot] : [])));
  const rows: { all: Told[]; /** Nothing else is told between it and the row before. */ follows: boolean }[] = [];
  let row: Told[] | null = null, follows = false;
  for (const [i, e] of log.entries()) {
    if (e.what === 'off' && log[i + 1]?.what === 'hit' && log[i + 1].robot === e.robot) continue; // half of that hit
    if (e.what === 'hit' && !e.by) {
      if (!row) rows.push({ all: (row = []), follows });
      row.push(e);
      follows = true;
      continue;
    }
    row = null;
    if (/^(clash|workshop|repair|off|dry)$/.test(e.what)) follows = false;
  }
  const most = rows.filter(({ all }) => all.length >= LEAST).length > 1 ? 3 : 5; // a program that runs twice
  let before = 0;
  for (const { all, follows } of rows) {
    if (!follows) before = 0;
    const row = all.length < LEAST ? null : waves(all, most, before);
    if (row) tell(all, row);
    before += row?.length ?? all.length;
  }
  const broken = log.filter((e) => e.what === 'breaks' && !struck.has(e.robot));
  if (broken.length >= LEAST) tell(broken, waves(broken, 5));
  const bare = log.filter((e, i) => e.what === 'off' && !struck.has(e.robot) && !(log[i + 1]?.what === 'hit' && log[i + 1].robot === e.robot));
  if (bare.length > 2) tell(bare, [{ all: bare, nth: 0, of: 1, run: 0, full: true }]); // what strips every robot does it with one stroke
  return out;
}

/** What the workshop of `side` loses by it. */
const losesBy = (x: Told, side: Who): number => (x.side !== side ? 0 : x.what === 'workshop' ? x.amount ?? 0 : x.what === 'clash' ? x.through ?? 0 : 0);
/** So many small ones that strike one right after another are the first that go together: fourteen by themselves took four seconds (the critic, 2026-12-24). */
const LONG = 6;
const together = (ids: readonly unknown[]): number | undefined => (ids.length > 1 ? ids.length : undefined);
/** The blows of those who get through to the workshop of `side`, in their order. The first of a long row strikes alone, then more and more of them together; whoever takes most of it,
 * and whoever brings it down, the last one if `kills`, has a blow of his own. */
function blowsOf(all: readonly Told[], kills: boolean, log: readonly unknown[]): { blows: Told[][]; heavy: number; kills: boolean } {
  const most = Math.max(...all.map((x) => x.amount!)), heaviest = all.reduce<Told | null>((last, x) => (x.amount === most ? x : last), null), blows: Told[][] = [];
  let small: Told[] = [];
  const strike = () => {
    if (!small.length) return;
    const ends = small.length < LONG ? small.map((_, i) => i + 1) : wavesOf(small.length, 4);
    blows.push(...ends.map((end, i) => small.slice(ends[i - 1] ?? 0, end)));
    small = [];
  };
  for (const [i, x] of all.entries()) {
    if (i && log.indexOf(x) !== log.indexOf(all[i - 1]) + 1) strike(); // two fight between them
    if (x !== heaviest && !(kills && i === all.length - 1)) small.push(x);
    else strike(), blows.push([x]);
  }
  strike();
  return { blows, heavy: blows.findIndex(([x]) => x === heaviest), kills };
}
/** They are reckoned as the first of them strikes, and stay so: what the workshop has later says nothing of who has struck. */
const rows = new WeakMap<object, Partial<Record<Who, ReturnType<typeof blowsOf>>>>();

/** Somebody who stands in the hall goes at somebody: the others are only what comes of it, or of a card. */
export const isBlow = (b: Beat | null, board: Clankers): b is Beat & Blow => !!b && /^(clash|blow|shot)$/.test(b.kind) && !!b.source && !!b.targets?.length
  && (sideOf(board, b.source) !== null || b.source === board.you.core || b.source === board.foe.core);
/** A blow that brings a workshop down is held so long at its contact, in ms, before anything gives way. */
const HOLDS = 300;
const fells = (b: Beat & Blow, board: Clankers): boolean => !!b.side && !!b.through && board[b.side].workshop > 0 && b.through >= board[b.side].workshop;
/** The clock of any beat. `board`: as it was before it. What nobody strikes for, and nobody throws, is there at once. */
export function timesOf(b: Beat & Blow, board: Clankers, ms: number): Clock {
  if (b.fires) return firedClock(ms, !!b.wave?.full);
  const plain = b.volley ? volleyed(clockOf(ms), b.volley, ms) : clockOf(ms), shoots = !!b.source && isShot(strikesAs(b, board));
  const clock = b.kind === 'blow' && b.source && sideOf(board, b.source) && (b.volley ? ownClock(b.volley) : !shoots) ? farther(plain, shoots) : plain;
  if (b.kind === 'blow' && fells(b, board)) { // the last one: everything holds its breath at the contact
    const holds = Math.min(HOLDS, ms * 0.28);
    return { ...clock, gives: clock.gives + holds, arrives: clock.arrives + holds, ends: clock.ends + holds };
  }
  if (b.kind === 'repair') return { ...clock, winds: 0, hits: 0, gives: 0, arrives: 0 };
  return b.thrown || b.press || isBlow(b, board) ? clock : { ...clock, winds: 0, hits: 0, gives: clock.gives - clock.hits, arrives: clock.arrives - clock.hits };
}

/** The first of a row sets out as its blow begins, and so does the one with all the weight, which is waited for; the others are on their way before. */
const ownClock = (row: Row): boolean => row.run === 0 || weighs(row) || short(row);
/** How long one of a row is seen to come before it strikes, in ms at the usual pace. */
const COMES = 470;
/** What the frame makes of `volleyOf`, for the blows of a row beside each other: one that says less than 1 strikes where the eye is already, and gets .82 of it. */
const told = (row: Row): number => volleyOf(row) * (row.run > 0 && volleyOf(row) <= PACED(row.run) ? 0.82 : 1);
/** One of a row that sets out while others still strike: when, in ms from the beginning of the beat on the screen, and how long before its own beat begins. */
export interface SetsOut { wait: number; lead: number; /** How long its own beat will have. */ takes: number; /** Its place among those who strike together. */ among: number }
/** Who of a row is on its way, or sets out, during this beat, which has `ms`. `quick`: 1 at the usual pace, less on a faster one. */
export function setsOut({ volley }: Blow, ms: number, quick = 1): Map<string, SetsOut> {
  const out = new Map<string, SetsOut>();
  if (!volley || short(volley)) return out;
  const { next, ...row } = volley, real = ms / told(row);
  let begins = ms;
  next.forEach((ids, i) => {
    const its = { ...row, nth: row.nth + 1 + i, run: row.run + 1 + i, many: together(ids) }, takes = told(its) * real, wait = Math.max(0, begins - Math.max(0, COMES * quick - clockOf(takes).hits));
    if (wait < ms && !ownClock(its)) ids.forEach((id, among) => out.set(id, { wait, lead: begins - wait, takes, among }));
    begins += takes;
  });
  return out;
}

const name = (board: Clankers, id: string | undefined): string => {
  const card = id ? board.cards[id] : undefined;
  return (card as Robot | undefined)?.called ?? card?.name ?? 'a robot';
};
const list = (names: readonly string[]): string => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]);
/** Of several at once each has its own number: "are mended by 1 or 2" did not say which of them got the 2 (a new player, 2026-12-28). */
const each = (board: Clankers, ids: readonly string[], by: readonly number[], one: string, more: string): string =>
  [...new Set(by)].map((n) => ids.filter((_, i) => by[i] === n)).map((who) => `${list(who.map((id) => name(board, id)))} ${who.length > 1 ? more : one} ${by[ids.indexOf(who[0])] || 'nothing'}`).join(', ');
const comeOff = (board: Clankers, parts: readonly string[]) => `${parts.map((p) => name(board, p)).join(', ')} ${parts.length > 1 ? 'come' : 'comes'} off`;
/** The same with where they are not to be found: one looked for his on the yellow line, and a Foundryman had melted it (a new player, 2026-12-29). */
const comeOffIn = (board: Clankers, step: Step<Clankers>, parts: readonly string[]): string => {
  const log = (step.beats ?? []) as unknown as Told[], lost = parts.filter((p) => !step.board.yard.includes(p) && !log.some((x) => x.what === 'to hand' && x.card === p));
  if (!lost.length || !step.by) return comeOff(board, parts);
  const melts = board[step.by].robots.some((r) => board.cards[r]?.name === 'Foundryman'), rest = parts.filter((p) => !lost.includes(p)), gone = `${comeOff(board, lost)} and ${lost.length > 1 ? 'are' : 'is'} ${melts ? 'melted by Foundryman' : 'gone'}`;
  return rest.length ? `${comeOff(board, rest)}, ${gone}` : gone;
};
const SHOP: Record<Who, string> = { you: 'your workshop', foe: 'their workshop' };
/** The program a move runs: the one that is played, or an old one that a robot runs once more. */
export const programOf = (step: Pick<Step, 'kind' | 'source' | 'targets'>, board: Clankers, after: Clankers = board): string | null => {
  const id = step.kind === 'run' ? step.source : step.kind === 'act' ? step.targets[0] : null;
  return id && (board.cards[id] ?? after.cards[id])?.kind === 'program' ? id : null;
};
export const sideOf = (board: Clankers, id: string): Who | null => (board.you.robots.includes(id) ? 'you' : board.foe.robots.includes(id) ? 'foe' : null);

/** It was there when the move began, and stands no longer. */
/** Who takes something off a workshop: the card that does it, and where that is a workshop's AI, the robot that fires for it. */
const letBy = (board: Clankers, { cause, fires }: Told): boolean => !!fires && !!board.cards[fires] && (['you', 'foe'] as const).some((who) => board.cards[board[who].core]?.name === cause);
const firedBy = (board: Clankers, e: Told): string => (letBy(board, e) ? `${name(board, e.fires)}, which the AI ${e.cause} lets fire,` : e.cause!);
/** Several at once: the AI that lets them fire is named once, after them all. It stood behind each, with two commas in a row (a new player, 2026-12-29). */
const firedByAll = (board: Clankers, all: readonly Told[]): string[] => {
  const let_ = all.filter((e) => letBy(board, e)), others = [...new Set(all.filter((e) => !letBy(board, e)).map((e) => e.cause!))], names = [...new Set(let_.map((e) => name(board, e.fires)))];
  return names.length > 1 ? [...others, `${list(names)}, which the AI ${let_[0].cause} lets fire,`] : [...others, ...let_.slice(0, 1).map((e) => firedBy(board, e))];
};

const isGone = (board: Clankers, id: string): boolean => id in board.cards && !(['you', 'foe'] as const).some((who) => board[who].robots.some((r) => r === id || (board.cards[r] as Robot).parts?.includes(id)));

export function beat(raw: Record<string, unknown>, board: Clankers, step: Step<Clankers>): (Beat & Blow) | null {
  const group = groupsOf(step).get(raw as unknown as Told), e = group?.all[0] ?? (raw as unknown as Told), then = step.board;
  if (group === null) return null; // it is told with others
  const wave: Wave | undefined = group && { nth: group.nth, of: group.of, full: group.full };
  const set: Record<string, unknown> = {};

  /** What stands no longer after this beat: robots, and parts that came off. */
  const gone: string[] = [];
  /** Who climbs out of them (MIRTHBOT-1): a new one stood there after the fight, and nothing had said where it came from (2026-12-27). */
  const climbed: string[] = [];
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
      const out = ((step.beats ?? []) as unknown as Told[]).find((x) => x.what === 'build' && x.out_of === id)?.robot;
      if (out && then[side].robots.includes(out)) {
        set[`${side}.robots`] = [...(set[`${side}.robots`] as string[]), out];
        set[`cards.${out}`] = { ...then.cards[out], out_of: id }; // new here: under its bare id it would not get among the cards
        climbed.push(out);
      }
    }
    falls([...off, ...(then[side].robots.includes(id) ? [] : (board.cards[id] as Robot).parts)]);
    return !then[side].robots.includes(id);
  };

  /** What the rules took off a workshop in this move, up to what brought it down; what came after that is never told. */
  const lossesOf = (side: Who): Told[] => {
    const all = (step.beats ?? []) as unknown as Told[];
    let left = board[side].workshop + all.filter((x, i) => i < all.indexOf(raw as unknown as Told) || (x.answers && isGone(board, x.answers))).reduce((n, x) => n + losesBy(x, side), 0);
    return all.filter((x) => losesBy(x, side) && left > 0 && ((left -= losesBy(x, side)), true));
  };
  /** The beat, with what somebody takes off a workshop for what is gone in it. */
  const withAnswers = (b: Beat & Blow): Beat & Blow => {
    const answers: Answer[] = [], late = (step.beats as unknown as Told[] | undefined)?.some((x) => x.answers && gone.includes(x.answers));
    if (!late) return b;
    let { says } = b;
    for (const side of ['you', 'foe'] as const) {
      const row = lossesOf(side).filter((x) => x.answers), mine = row.filter((x) => gone.includes(x.answers!)), left = Number(set[`${side}.workshop`] ?? board[side].workshop);
      if (!mine.length || left <= 0) continue;
      const amount = sum(mine), { cause } = mine[0], all = [...new Set(mine.flatMap((x) => x.fires ?? []))], stay = all.filter((id) => then[other(side)].robots.includes(id));
      set[`${side}.workshop`] = Math.max(0, left - amount);
      answers.push({ side, amount, by: stay.length ? stay : all, nth: sum(row.filter((x) => isGone(board, x.answers!))), of: sum(row), kills: left <= amount || undefined });
      says += `; ${cause} takes ${amount} off ${SHOP[side]}`;
    }
    // Whoever still breaks once the workshop is down has nothing more to add.
    const lasts = b.lasts ?? 1;
    return { ...b, answers, says, lasts: b.kind === 'clash' ? b.lasts : !answers.length ? lasts * 0.5 : b.wave ? Math.max(lasts, answers.some(({ kills }) => kills) ? 1.6 : 0) : lasts * answered(answers) };
  };
  const climb = (): string => (!climbed.length ? '' : `; ${climbed.length > 1 ? `${climbed.length} ${then.cards[climbed[0]].name}s climb` : `a ${then.cards[climbed[0]].name} climbs`} out`);
  const breaks = (ids: readonly string[]): string => `${list(ids.map((id) => name(board, id)))} ${ids.length > 1 ? 'break' : 'breaks'}${climb()}`;
  /** Who throws what no robot dealt by hand: the one that wears the card, or the AI whose program it is. */
  const throws = (card: string | null, by: Who | null): string | undefined => {
    const worn = card ? [...board.you.robots, ...board.foe.robots].find((id) => id === card || (board.cards[id] as Robot).parts?.includes(card)) : undefined;
    return worn ?? (card && by ? board[by].core : undefined);
  };
  /** The other half of the same hit on a robot: the rules tell what comes off first, and then how hard it was. */
  const nth = (step.beats as unknown[] | undefined)?.indexOf(raw) ?? -1;
  const beside = (way: 1 | -1, what: string, of = e): Told | undefined => {
    const at = (step.beats as unknown[] | undefined)?.indexOf(of) ?? -1, half = at < 0 ? undefined : (step.beats[at + way] as unknown as Told | undefined);
    return half?.what === what && half.robot === of.robot ? half : undefined;
  };

  switch (e.what) {
    case 'clash': {
      const off = e.off ?? [];
      const broken = [e.attacker!, e.blocker!].filter((id) => after(id, off.filter((p) => (board.cards[id] as Robot | undefined)?.parts?.includes(p))));
      if (e.through && e.side) set[`${e.side}.workshop`] = Math.max(0, board[e.side].workshop - e.through);
      const lost = off.length ? `; ${comeOffIn(board, step, off)}` : '';
      const past = (who: string, whom: string) => ((board.cards[who] as Robot | undefined)?.hits_the_chassis_first && (board.cards[whom] as Robot | undefined)?.parts?.length ? ' past its parts' : '');
      return withAnswers({
        kind: 'clash', source: e.attacker, targets: [e.blocker!], set, lasts: isCalm((step.beats ?? []) as unknown as Told[]) ? 1.75 : 1.6, hit: e.hit, back: e.back, through: e.through, side: e.side, off, broken,
        says: `${name(board, e.attacker)} hits ${name(board, e.blocker)}${e.stops ? `, whose ${e.stops} stops it` : `${past(e.attacker!, e.blocker!)} for ${e.arrives ?? e.hit}`}, and ${e.stops_back ? `its own ${e.stops_back} stops what comes back` : `takes ${e.arrives_back ?? e.back}${past(e.blocker!, e.attacker!)}`}${lost}${broken.length ? `; ${breaks(broken)}` : ''}${e.through ? `; ${e.through} goes on into ${e.side ? SHOP[e.side] : 'the workshop'}` : ''}`,
      });
    }
    case 'workshop': {
      if (!e.side || !e.amount || board[e.side].workshop <= 0) return null; // it is down already: whoever else was sent has nothing left to hit
      if (e.answers && isGone(board, e.answers)) return null; // it was told with the one it answers
      if (group) { // robots fire from where they stand
        const amount = sum(group.all), left = board[e.side].workshop, kills = left <= amount, full = kills || wave!.full, causes = firedByAll(board, group.all);
        set[`${e.side}.workshop`] = Math.max(0, left - amount);
        return {
          kind: 'blow', source: null, targets: [board[e.side].core], set, side: e.side, through: amount, fires: group.all.flatMap((x) => (x.fires && sideOf(board, x.fires) ? [{ id: x.fires, n: x.amount!, lob: x.cause === 'Riot Mortar' }] : [])),
          ...(group.of > 1 || kills ? { wave: { ...wave!, full }, lasts: lastsFor(waveMs({ nth: group.nth, full }, kills), group.run) } : { lasts: 1.1 }),
          says: `${list(causes)} ${new Set(group.all.map((x) => x.fires ?? x.cause)).size > 1 ? 'take' : 'takes'} ${amount} off ${SHOP[e.side]}`,
        };
      }
      const by = e.by && !e.goes_on && board.cards[e.by] ? e.by : null, log = (step.beats ?? []) as unknown as Told[], { side } = e;
      // Several of a crowd that get through, blow after blow.
      const through = log.filter((x) => x.what === 'workshop' && x.side === side && !!x.by && !x.goes_on && !!sideOf(step.board, x.by));
      let known = rows.get(log)?.[side];
      if (by && nth >= 0 && !known?.blows.some(([, ...more]) => more.includes(e))) {
        const all = lossesOf(side), row = through.filter((x) => all.includes(x)), last = all[all.length - 1];
        known = blowsOf(row, row.includes(last) && board[side].workshop <= all.slice(all.indexOf(e)).reduce((n, x) => n + losesBy(x, side), 0), log);
        rows.set(log, { ...rows.get(log), [side]: known });
      }
      const blows = (by && known?.blows) || [], blow = blows.findIndex((all) => all.includes(e)), all = blows[blow] ?? [e], pack = all.map((x) => x.by!), amount = sum(all);
      if (all[0] !== e) return null; // it strikes with the others
      const last = board[side].workshop <= amount ? 1.4 : 1; // it is held, and has to be seen to its end
      set[`${side}.workshop`] = Math.max(0, board[side].workshop - amount);
      /** The blows right before it, or right after it, without a fight between: that has its own time. */
      const beside_ = (way: 1 | -1): Told[][] => {
        const out: Told[][] = [];
        for (let i = blow + way, last = all; blows[i] && log.indexOf(way > 0 ? blows[i][0] : last[0]) === log.indexOf(way > 0 ? last[last.length - 1] : blows[i][blows[i].length - 1]) + 1; last = blows[i], i += way) out.push(blows[i]);
        return out;
      };
      const volley = known && blow >= 0 && through.length > 2 ? { nth: blow, of: blows.length, run: beside_(-1).length, next: beside_(1).map((some) => some.map((x) => x.by!)), heavy: known.heavy, kills: known.kills || undefined, many: together(pack), calm: isCalm(log) || undefined } : undefined;
      return {
        kind: 'blow', source: by, targets: [board[side].core], set, lasts: last * (volley ? volleyOf(volley) / PACED(volley.run) : e.cause === 'overtime' ? 1.8 : 1.25), volley, press: e.cause === 'overtime' || undefined, side, through: amount, thrown: by || e.goes_on ? undefined : e.fires,
        ...(pack.length > 1 && { pack: pack.slice(1) }),
        says: e.goes_on ? `${amount} goes on into ${SHOP[side]}` : by ? `${list(pack.map((id) => name(board, id)))} ${pack.length > 1 ? 'hit' : 'hits'} ${SHOP[side]} for ${amount}` : `${e.cause === 'overtime' ? 'Overtime' : firedBy(board, e)} takes ${amount} off ${SHOP[side]}`,
      };
    }
    case 'hit': {
      const all = (group?.all ?? [e]).filter((x) => x.robot && sideOf(board, x.robot)), targets = [...new Set(all.map((x) => x.robot!))];
      if (!targets.length) return null;
      const wets = e.machine && board.cards[e.machine] ? e.machine : undefined, water = wets && board.cards[wets].water;
      if (water && !(step.beats as unknown as Told[]).slice(0, nth).some((x) => x.machine === wets)) set[`${wets}.water`] = water - 1; // an attack takes one, however many go
      const off = all.flatMap((x) => beside(-1, 'off', x)?.off ?? []), broken = targets.filter((id) => after(id, off.filter((p) => (board.cards[id] as Robot).parts?.includes(p))));
      const hits = targets.map((id) => sum(all.filter((x) => x.robot === id))), one = targets.length < 2, source = e.by ?? programOf(step, board) ?? (step.source !== e.robot ? step.source : null); // an old program that is run once more strikes by itself, and not the robot that runs it
      const reach = targets.map((id) => sum(all.filter((x) => x.robot === id).map((x) => ({ ...x, amount: x.arrives ?? x.amount })))), stops = one ? all.find((x) => x.stops)?.stops : undefined;
      return withAnswers({
        kind: 'shot', source, targets, set, hit: Math.max(...hits), ...(group && { hits, wave, lasts: lastsFor(waveMs(wave!), group.run) }), broken, off, home: (step.kind === 'act' && source === step.source && !!sideOf(board, source!)) || undefined, thrown: wets ?? (source && sideOf(board, source) ? undefined : throws(source, step.by)),
        says: `${each(board, targets, reach, 'takes', 'take')}${stops && !reach[0] ? `: its ${stops} stops the hit` : ''}${!broken.length ? '' : one ? ` and breaks${climb()}` : `; ${breaks(broken)}`}${off.length ? `; ${comeOffIn(board, step, off)}` : ''}`,
      });
    }
    case 'off': {
      if (group) {
        const all = group.all.map((x) => ({ id: x.robot!, off: x.off ?? [x.part!], side: x.robot ? sideOf(board, x.robot) : null })).filter(({ id, side }) => side && then[side].robots.includes(id)); // the yard holds only the last of them
        if (!all.length) return null;
        for (const { id, off } of all) after(id, off);
        return withAnswers({ kind: 'off', targets: all.map(({ id }) => id), set, off: all.flatMap((x) => x.off), wave, thrown: throws(programOf(step, board), step.by), lasts: 1.7, says: `every part comes off ${list(all.map(({ id }) => name(board, id)))}` });
      }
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
      return withAnswers({ kind: 'off', targets: [e.robot!], set, off, says: `${comeOffIn(board, step, off)} ${name(board, e.robot)}` });
    }
    case 'to hand': { // taken off a robot by a card, with nobody hit: two parts were gone after their turn, and neither the table nor the list said how (a new player, 2026-12-29)
      const last = nth > 0 ? (step.beats[nth - 1] as unknown as Told) : undefined, part = e.card;
      if (!part || last?.what !== 'off' || (last.off?.[0] ?? last.part) !== part || !board.cards[last.robot!]) return null;
      return { kind: 'taken', targets: [], set, lasts: 0.6, says: `${name(board, part)} goes from ${name(board, last.robot)} into ${e.side === 'you' ? 'your' : 'their'} hand` };
    }
    case 'draw': { // five players asked why three came at once, and found it in the book
      const n = (raw as { n?: number }).n ?? 0;
      return n > 1 && e.side && /^(end|keep|fight|hold|alone|turn)$/.test(step.kind) ? { kind: 'drawn', targets: [], set, lasts: 0.01, sound: null, by: e.side, says: e.side === 'you' ? `draw ${n} cards, up to a hand of six` : `draws ${n} cards, up to a hand of six` } : null;
    }
    case 'breaks': {
      const broken = (group?.all ?? [e]).flatMap((x) => (x.robot && sideOf(board, x.robot) ? [x.robot] : []));
      if (!broken.length) return null; // it was seen to break already
      for (const id of broken) after(id);
      return withAnswers({ kind: 'break', targets: broken, set, broken, ...(group && { wave, lasts: lastsFor(waveMs(wave!), group.run) }), says: breaks(broken) });
    }
    case 'dry': {
      if (!e.machine || !e.side || !board[e.side].machines.includes(e.machine)) return null;
      set[`${e.side}.machines`] = board[e.side].machines.filter((id) => id !== e.machine);
      return { kind: 'dry', side: e.side, dry: e.machine, set, lasts: 0.8, says: `${name(board, e.machine)} is empty` };
    }
    case 'repair': {
      const all = (group?.all ?? [e]).filter((x) => x.robot && x.amount && typeof board.cards[x.robot]?.body === 'number'), targets = [...new Set(all.map((x) => x.robot!))];
      if (!targets.length) return null;
      const by = targets.map((id) => sum(all.filter((x) => x.robot === id)));
      targets.forEach((id, i) => (set[`${id}.body`] = board.cards[id].body! + by[i]));
      return { kind: 'repair', targets, set, good: true, lasts: 0.72, says: each(board, targets, by, 'is mended by', 'are mended by') };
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
