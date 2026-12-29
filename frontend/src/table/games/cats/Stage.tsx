/**
 * Every cat of the match stands once on this stage, in the same element from your blanket to the sill and on into a
 * house: so the frame can let it jump from where it was to where it is. Here is only where each one is and how it feels.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MutableRefObject, type RefObject } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Thing, usePlay } from '../../kit';
import type { Shown } from '../../kit/compare';
import { still } from '../../kit/motion';
import { moves } from './act';
import { useClears } from './again';
import { bake, FIRST } from './bake';
import { friendFrom, landsMs, type CatBeat } from './beats';
import { arrives, nears, stalks, type Bout } from './fight';
import { HOP_UP, LIFTS, LOOKS, carriedHome, couchScene, downScene, friendComes, hopMs, outOfBasket, overHedge, runsOff, unveilScene, waitScene, waveOf, type Carry } from './scene';
import { Cat, Drawing, bodyOf, catJob, fringeOf, tagAt } from './Drawn';
import { LEAST, edgeAt, ringOf, seats, type HouseAt, type Layout, type Seat } from './layout';
import type { Mood } from './paint/cat';
import type { PoseName } from './paint/poses';
import rules from './rules.json';
import { Mark as Sign, Marks, comesTrue, rowsUnder } from './Marks';
import { Patch, Tag } from './Signs';
import { PLACES, type CatCard, type CatsBoard, type Mark, type PlaceName, type Who } from './types';
import { STALKS, isLast, stageOf, type Stage } from './wait';

/** How the layers of the room lie. A thing on its way is at 40, over them all. */
export const Z = { foe: 2, ears: 6, hedge: 7, gone: 8, sill: 9, stand: 11, words: 12, curtain: 12, places: 12, you: 13, signs: 25, lap: 26, basket: 27, hand: 28, fx: 30, raised: 37, tools: 38 };

export interface Spot extends Seat {
  id: string;
  ghost: boolean;
  /** It lies in the other house, and counts at this place as well: here is its shade. */
  guest?: boolean;
  card: CatCard | undefined;
  where: 'hand' | 'sill' | 'house' | 'ears' | 'gone';
  who: Who;
  place?: PlaceName;
  mood: Mood;
  z: number;
  /** Its element: for a cat in the hand its strip of the blanket, else the cat itself. */
  box: { x: number; y: number; w: number; h: number };
  mark?: Mark;
  /** What its tag says; none on a cat that lies in a house. */
  tag?: number | string | null;
  /** What it is worth to a cat that comes to the hand when none of them is played any more: she had no number to keep, and showed the one printed on her (a player, 2026-12-28). */
  fresh?: number | string | null;
  covered?: boolean;
  won?: boolean;
  /** Its number was beaten: it is broken. */
  lost?: boolean;
  /** One of your cats asks for another, and it may be this one: it sits up. So far its head is over where it lay, px. */
  asked?: number;
  /** It lies at a place that is not looked at now. */
  away?: boolean;
  /** On a couch with many: where its patch stands, from its feet, clear of the others' and of the sign (`MANY`). In a crowd round a bowl: at the corner of its own place. */
  patch?: [number, number];
  /** Its kind changes nothing in this trick: it answers, and is not Fluffy. */
  idle?: boolean;
  /** In the hand: what its signs say would not come true now (`comesTrue`). */
  vain?: boolean;
  /** In the hand: where its signs stand, from its middle, how wide and how high. */
  row?: { x: number; w: number; size: number };
  /** In the hand: how it leans away from the one that is up, or into the place of the one that is gone; -1 to 1. */
  aside?: number;
  /** In the hand: which from the left; when a number that has changed is turned over, ms from now; and where the couch has changed it, how many cats are told so before it. */
  nth?: number;
  turns?: number;
  couch?: number;
}

/** Whether it counts at its place in the other house as well. */
const inBoth = (card: CatCard | undefined): boolean => !!card?.says?.includes('{both}');
const OTHER: Record<Who, Who> = { you: 'foe', foe: 'you' };
/** Who is fed at the bowl of a house, in the order of their seats. */
export const eatersAt = (board: CatsBoard, who: Who): string[] => [...board[who].bowl, ...board[OTHER[who]].bowl.filter((id) => inBoth(board.cards[id]))];

/** Whether it makes the power of the other cat nothing. */
export const hushes = (card: CatCard | undefined): boolean => !!card?.says?.includes('{hushed}');
const inVain = (card: CatCard | undefined, { wins = null, why, parts = [] }: Mark, place: PlaceName | null, hushed: boolean, there: number | undefined) =>
  comesTrue(card?.says, { won: wins, leads: false, place, there, counts: parts.some(([what]) => what === 'power'), by: why === 'power', hushed }) === false;

/** The number of a cat in the hand: as an answer the one it has now; as a lead, or where they keep the place to themselves, the one it has at every place, or at the least. */
export function numberOf(mark: Mark | undefined, card: CatCard | undefined, over: PlaceName | null): number | string | null {
  if (!mark) return card?.number ?? null;
  if (mark.number !== undefined) return mark.number;
  if (over && mark[over] !== undefined) return mark[over]!;
  const all = PLACES.map((p) => mark[p]!), least = Math.min(...all);
  return Math.max(...all) === least ? least : `${least}+`;
}

/** How large the patch of a cat that lies in a house is; `u` in pixels. */
const sewnOn = (u: number) => Math.max(13, 23 * u), /* on a small cat it is larger than she wears it, and hangs so much lower: her face is free */ hangs = (u: number) => (sewnOn(u) - 23 * u) * 0.55, crowded = (cell: { w: number }) => Math.min(13, cell.w * 0.42) /* its face stays free */;
/** From so many cats on a couch on, the next one lies over the patch at the chest of the one before it: there they stand in a row, each under its own cat, over all of them and above the sign of the couch. */
const MANY = 4;

/** Where the cats of a house's place lie, those a preview would bring among them, and the shades of those who count there from the other house. `awake`: so many waves of them have sat up. `sits`: who has sat up for a moment, on the part of the page where it lies: nothing goes anywhere. */
function lying(at: Layout, board: CatsBoard, zone: (path: string) => Shown[], find: (id: string) => CatCard | undefined, who: Who, awake: number, sits: ReadonlySet<string>): Spot[] {
  // At the end they sit up: on a phone held sideways above the panel that comes then, elsewhere a row further down, for they are higher now (the film report, 2026-12-29).
  const low = !!at.low || (at.s < 0.5 && !at.phone), away = at[who].away, house: HouseAt = who === 'you' && awake > 0 ? { ...at[who], ...(low ? { beamFrom: 0.14, beamTo: 0.42 } : at.phone ? {} : { beamFrom: 0.34 }) } : at[who], out: Spot[] = [];
  for (const place of PLACES) {
    const guests = zone(`${OTHER[who]}.${place}`).filter((c) => inBoth(find(c.id))).map((c) => ({ ...c, guest: true }));
    const all = [...zone(`${who}.${place}`).map((c) => ({ ...c, guest: false })), ...guests], cats = [...all.filter((c) => !c.ghost), ...all.filter((c) => c.ghost)], sick = place === 'bowl' && board[who].sick;
    const seat = seats(house, place, cats.map((c) => c.id), (id) => find(id)?.key ?? id, sick, at.s);
    // Nobody lies half out of the window, nor over what hangs beside the couch: there they sit closer from the third on.
    const [left, right] = place === 'couch' ? [house.couch.x, house.couch.x + house.couch.w] : who === 'you' ? [0, at.W] : [at.win.x, at.win.x + at.win.w];
    const [top, end] = who === 'you' ? [at.floor - at.you.couch.w * 0.3, at.lap.y] : [at.opp.floor - 40 * at.s, at.opp.y + at.opp.h];
    cats.forEach((c, i) => {
      const card = find(c.id), rows = who === 'you' ? 11 : 3, up = awake > 0 && waveOf(seat[i].x, at.W) < awake, counted = !c.ghost && sits.has(c.id);
      let s: Seat = up ? { ...seat[i], pose: 'sit' } : seat[i];
      const [bx, by, w, h] = bodyOf(card?.key ?? 'tabitha', s.pose, s.u * at.s, s.flip);
      const tip = place === 'couch' ? 0 : fringeOf(card?.key ?? 'tabitha', s.pose, s.u * at.s); // a tail as well
      if (!s.cell) s = { ...s, x: s.x + Math.max(0, left - s.x - bx + tip) - Math.max(0, s.x + bx + w + tip - right) };
      const patch: [number, number] | null = c.guest ? null : s.cell ? [s.cell.x + s.cell.w - s.x - crowded(s.cell) * 0.4, s.cell.y + s.cell.h - s.y - crowded(s.cell) * 0.3]
        : place === 'couch' && cats.length >= MANY ? [seat[i].x - s.x, hangs(s.u * at.s) - sewnOn(s.u * at.s) * (seat[i].y < seat[0].y ? 0.9 : 0.35)] : null;
      out.push({
        ...s, ...(counted ? { pose: 'sit' as const } : {}), ...(patch ? { patch } : {}), id: c.id, ghost: c.ghost, guest: c.guest, card, where: 'house', who, place, away: away?.includes(place), mood: sick && !up && !counted ? 'sick' : 'up',
        z: (who === 'you' ? Z.you : Z.foe) + (s.cell ? (who === 'you' ? [6, 8, 9] : [0, 2, 3])[s.cell.row] /* the first row sits behind the bowl (Board.tsx) */ : Math.max(0, Math.min(rows, Math.round(((s.y - top) / (end - top)) * rows)))),
        box: s.cell ?? { x: s.x + bx, y: s.y + by, w, h },
      });
    });
  }
  return out;
}

/** `struck`: the fight on the sill is decided. `awake`: how far the house that won has woken up. `better`: by how much the couch does more for your hand than on the board before, and when it does. */
export function useSpots(at: Layout, over: PlaceName | null, struck: boolean, awake = 0, better: { by: number; after: number } | 0 = 0, sits: ReadonlySet<string> = new Set()): Spot[] {
  const play = usePlay<CatsBoard>(), { board, zone, card: find } = play, { trick } = board, settled = struck || board.phase !== 'answer', stage = stageOf(board, play.table); // before that nobody is seen to have won
  const out: Spot[] = (['you', 'foe'] as const).flatMap((who) => lying(at, board, zone, find, who, awake && play.table.over && play.table.over.won !== (who === 'foe') ? awake : 0, sits));
  // Who has gone somewhere from the last trick, home, back to a hand or out into the garden, is not on the sill any more.
  const home = new Set([...out, ...['you.hand', 'foe.hand', 'gone'].flatMap(zone)].filter((s) => !s.ghost).map((s) => s.id));

  // The two on the sill, theirs on the left and yours on the right, whoever leads.
  const put = (id: string | null | undefined, who: Who, ghost: boolean, tag: number | null | undefined, lead: boolean) => {
    if (id == null || home.has(id)) return;
    const card = find(id), stand = at.stand[who], won = settled && trick?.winner === who, lost = settled && !!trick?.winner && !won, pose: PoseName = 'sit', u = at.standU;
    const [bx, by, w, h] = bodyOf(card?.key ?? 'tabitha', pose, u * at.s);
    out.push({
      id, ghost, card, where: 'sill', who, x: stand.x, y: stand.y, u, flip: false, pose, mood: lost ? 'back' : stage && !struck ? 'cross' : 'up', z: Z.stand,
      box: { x: stand.x + bx, y: stand.y + by, w, h }, tag, won, lost, idle: !lead && card?.breed !== 'fluffy', covered: lead && !!trick?.blanket && !trick.answer && !ghost,
    });
  };
  if (trick) {
    put(trick.lead, trick.by, false, trick.number, true);
    put(trick.answer, trick.by === 'you' ? 'foe' : 'you', false, trick.answer_number, false);
  }
  const [first] = zone('trick.lead');
  if (!trick && first?.ghost) put(first.id, board.leader, true, over && board.marks[first.id]?.[over], true);

  /** Cats that come out of the baskets come whatever is chosen, and nobody knows them: they are no part of what a choice would do (a player took their "?" for one, 2026-12-28). */
  const told = (c: Shown) => !c.ghost || !!find(c.id);
  const last = isLast(board);
  // Your hand on the blanket: a cat that would win sits up, one that would lose lies low.
  const hand = zone('you.hand').filter(told), n = hand.length, step = Math.min(at.hand.step, at.hand.w / Math.max(n, 1));
  // Many cats are smaller, and sit that much higher: their labels are narrow and tall, and would cover the numbers.
  const handU = at.hand.u * Math.min(1, (step / at.hand.step) * 1.12), base = at.hand.base - (at.hand.u - handU) * 110 * at.s;
  const answers = board.phase === 'answer' && trick?.by === 'foe' && !trick.answer, rivalHushes = hushes(answers && trick.lead ? find(trick.lead) : undefined);
  const goes = play.hold ? play.by === 'tap' ? -1 : hand.findIndex((c) => c.id === play.hold!.source) : -1, up = play.hold ? -1 : hand.findIndex((c) => c.id === play.raised);
  const lies = (c: Shown) => !c.ghost && !last && board.marks[c.id]?.wins === false && play.raised !== c.id && !(play.hold?.source === c.id && play.by === 'tap');
  // On a phone a full hand reaches from edge to edge: the first head and its number are whole, and of the last one only the tail is outside (the film report, 2026-12-29). Each stands with its head over its place.
  const until = at.phone ? at.W - (n && lies(hand[n - 1]) ? 60 : 42) * at.s : Infinity, from = at.phone ? Math.max(33 * at.s, until / (2 * n - 1)) : -Infinity /* the part of the blanket it is touched on is whole as well */, full = at.phone && n > 1 && (n - 1) * step > until - from, far = full ? (until - from) / (n - 1) : step;
  const middle = (i: number) => (full ? from + i * far : at.hand.x + at.hand.w / 2 + (i - (n - 1) / 2) * step), leans = (c: Shown) => (at.phone && lies(c) ? -tagAt(find(c.id)?.key ?? 'tabitha', 'loaf', handU * at.s)[0] : 0);
  const rows = n ? rowsUnder(hand.map((c) => (c.ghost ? '' : find(c.id)?.says)), hand.map((_, i) => middle(i)), far, at.marks.hand, [5, at.W - 5]) : [];
  hand.forEach((c, i) => {
    const mark = c.ghost || last ? undefined : board.marks[c.id], card = find(c.id), lost = mark?.wins === false;
    const here = middle(i), x = here + leans(c), y = base + (edgeAt(at.lap, here) - at.lap.y) * 0.3;
    const raised = play.raised === c.id && !play.hold, there = play.hold?.source === c.id && play.by === 'tap' ? over : null; // touched, and then a place: it stays where it is
    out.push({
      id: c.id, ghost: c.ghost, card, where: 'hand', who: 'you', x, y, u: handU, flip: false,
      pose: lies(c) ? 'loaf' : 'sit', mood: lost ? 'back' : 'up', z: raised || play.hold?.source === c.id ? Z.raised : Z.hand + i, mark, idle: answers && card?.breed !== 'fluffy', vain: answers && mark?.number !== undefined && inVain(card, mark, trick!.place, rivalHushes, trick!.place ? board.you.counts[trick!.place] : undefined),
      box: { x: here - far / 2, y: at.hand.y, w: far, h: at.hand.h }, tag: last ? undefined : numberOf(mark, card, there), fresh: last && !c.ghost && board.marks[c.id] ? numberOf(board.marks[c.id], card, null) : undefined, won: mark?.wins === true, nth: i, row: { ...rows[i], x: rows[i].x - here }, turns: there ? 0 : hopMs(i, n, !!better) + HOP_UP + (better ? better.after : 0), couch: better ? n - 1 - i : undefined,
      aside: up >= 0 && i !== up ? 1 / (i - up) : goes >= 0 && i !== goes ? -0.6 / (i - goes) : 0,
    });
  });

  // What you know of their hand looks over the hedge.
  const known = zone('foe.hand').filter(told), all = Math.max(board.foe.hand_size, known.length), gap = at.ears.w / Math.max(rules.hand, all);
  known.forEach((c, i) => {
    const card = find(c.id), x = at.ears.x + (i - (all - 1) / 2) * gap, y = at.ears.y, u = at.ears.u;
    const [bx, by, w, h] = bodyOf(card?.key ?? 'tabitha', 'sit', u * at.s);
    out.push({ id: c.id, ghost: c.ghost, card, where: 'ears', who: 'foe', x, y, u, flip: false, pose: 'sit', mood: 'up', z: Z.ears, box: { x: x + bx, y: y + by, w, h }, tag: last ? undefined : numberOf(board.known?.[c.id], card, over), patch: [0, at.hedge.y + at.hedge.h * (at.phone ? 0.62 : 0.36) - y] }); // only their eyes look over it, and what they are worth is pinned to the leaves: it lay on the cats in their sunbeam (a player, 2026-12-28)
  });

  // Who ran off is out in the garden.
  zone('gone').forEach((c, i) => {
    const card = find(c.id), u = at.foe.u * 0.9, right = i % 2 === 0, step2 = Math.floor(i / 2) * 60 * at.k * at.s;
    const x = right ? at.win.x + at.win.w - 84 * at.k * at.s - step2 : at.win.x + 84 * at.k * at.s + step2, y = at.hedge.y + at.hedge.h + 26 * at.k * at.s;
    const [bx, by, w, h] = bodyOf(card?.key ?? 'tabitha', 'loaf', u * at.s, right);
    out.push({ id: c.id, ghost: c.ghost, card, where: 'gone', who: 'foe', x, y, u, flip: right, pose: 'loaf', mood: 'back', z: Z.gone, box: { x: x + bx, y: y + by, w, h } });
  });
  // Who may be sent away, or brought: a cat asks (`CHOOSE`), and only some are meant. They sit up; each is touched where it lay, and where it is now.
  const { yours, lookingBack, moves: open } = play.table;
  const may = board.phase === 'choose' && yours && !lookingBack ? new Set(open.flatMap((m) => (m.why_not === null ? [m.source, ...m.targets] : []))) : null;
  if (may) for (const s of out) if (may.has(s.id) && !s.ghost && !s.guest && (s.where === 'house' || s.where === 'gone')) Object.assign(s, { asked: s.cell ? 0 : Math.max(0, s.box.y - s.y - bodyOf(s.card?.key ?? 'tabitha', 'sit', s.u * at.s)[1]), pose: 'sit', mood: 'up' });
  // One order for all, so that no element is ever moved in the page: that would stop what is moving in it.
  return out.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : Number(a.ghost) - Number(b.ghost) || Number(!!a.guest) - Number(!!b.guest)));
}

/** She will be in your hand again. In a look at a move the hand may be unknown. */
const zoneIn = ({ you }: CatsBoard, id: string) => Array.isArray(you.hand) && you.hand.includes(id);

/** The number on a cat's collar, as it is shown. In the hand one that has changed stays until its cat hops (`turnScene`, `couchScene`), and is turned over then: `way`, upwards or downwards. After the last trick none is asked for any more, and it keeps the one it has. */
function useTurned({ id, where, tag: is, fresh, turns = 0, couch, ghost, card }: Spot, at: Layout): { tag: Spot['tag']; way?: 'up' | 'down' } {
  const { table, el } = usePlay<CatsBoard>(), hand = where === 'hand' && !ghost, kept = useRef<Spot['tag']>(null), wasBack = useRef(table.lookingBack);
  // After the last trick a cat keeps the number it had; after a look back, when each would have one of another round, all have their own (a player, 2026-12-28).
  const tag = is !== undefined || !hand ? is ?? null : (table.lookingBack || wasBack.current ? null : kept.current ?? fresh) ?? card?.number ?? null, now = hand ? tag : null, [shown, show] = useState<{ tag: Spot['tag']; way?: 'up' | 'down' }>({ tag: now });
  useEffect(() => {
    if (is !== undefined || fresh != null || table.lookingBack || wasBack.current) kept.current = now; // what is printed on her is no number she had
  });
  useEffect(() => {
    if (shown.tag === now) return;
    if (now === null || shown.tag == null || table.lookingBack || wasBack.current || still()) {
      show({ tag: now });
      return;
    }
    const [was, is] = [shown.tag, now].map((n) => parseInt(String(n), 10)), cat = couch !== undefined && is !== was && el(`thing:${id}`);
    if (cat) couchScene(cat, is > was, couch!, turns, at);
    const timer = setTimeout(() => show({ tag: now, way: is < was ? 'down' : 'up' }), turns);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);
  useEffect(() => void (wasBack.current = table.lookingBack), [table.lookingBack]);
  return now === null || shown.tag == null ? { tag } : shown;
}

type Way = 'left' | 'right' | 'up' | 'sits';
/** The two that go home together, and where each of them lies down. */
export interface Going extends Carry { home: Record<'best' | 'lost', { x: number; y: number; u: number }> }
const homeOf = (spot: Spot) => `${spot.who}.${spot.place ?? spot.where}`;

/**
 * In the air from one place to another: which way, or null. The frame sets a cat flying that stands somewhere else now; it
 * is in the air for as long as that takes, and then it comes down. `waits`: still in the basket, at the deal; `stands`: the
 * room stood before it came, so it comes out of the basket too, or over the hedge, and not by the frame (`ownWay`); `veiled`:
 * it sat there all the time, under a blanket, and comes from nowhere. A friend who is brought (`visits`) runs in. `up`: it looks over the hedge, and has not jumped yet.
 * `near`: the other one waits for it, and it comes down in the middle at once. `carry`: it goes home with the other one of its trick.
 */
function useLeap(spot: Spot, at: Layout, waits: boolean, stands: boolean, veiled: boolean, near: Near, carry: Going | null): { air: Way | null; leaps: boolean; ownWay: boolean } {
  const { el, table } = usePlay<CatsBoard>(), home = waits ? 'basket' : homeOf(spot), was = useRef<{ home: string; x: number } | null>(null), [air, fly] = useState<Way | null>(null), [, settles] = useState(0);
  const now = useRef({ spot, at });
  now.current = { spot, at };
  const meets = near.stage === 'meets' && spot.where === 'sill';
  const goes = !waits && stands && !spot.ghost && !table.lookingBack, sat = veiled && !was.current, hops = goes && !sat && homeOf(spot) === 'foe.sill' && was.current?.home !== home, beat = table.beat as CatBeat | null;
  const visits = goes && beat?.kind === 'visits' && beat.cat === spot.id && !was.current, carried = goes && !!carry && !!was.current && was.current.home !== home, ownWay = hops || sat || visits || carried || (goes && !was.current && spot.where === 'hand');
  useLayoutEffect(() => {
    const from = was.current;
    was.current = { home, x: spot.x };
    if (from?.home === home || spot.ghost || waits || sat) return;
    let live = true;
    const down = () => {
      const thing = el(`thing:${spot.id}`), { spot: s, at: l } = now.current;
      if (thing) downScene(thing, meets && !still() ? { ...s, x: s.x + near.to } : s, l);
    };
    queueMicrotask(() => { // by then the frame has seen where it stood
      const thing = live ? el(`thing:${spot.id}`) : null;
      if (!thing) return;
      const jumps = () => live && flushSync(() => fly(meets ? 'right' : 'left'));
      const flight = carried ? carriedHome(thing, { x: spot.x, y: spot.y, u: spot.u * at.s }, carry, carry.home, at, (way) => live && flushSync(() => fly(way))) : hops ? overHedge(thing, at, Math.min(660, (table.beatMs || 1000) * (meets ? 0.97 : 0.75)), jumps) : visits ? friendComes(thing, spot, at, landsMs(beat, null, at)) : ownWay || from?.home === 'basket' ? outOfBasket(thing, at) : (thing.getAnimations?.() ?? []).find((a) => ((a.effect as KeyframeEffect | null)?.getKeyframes().length ?? 0) > 2);
      if (!flight) {
        fly(null);
        settles((n) => n + 1); // it is there, and what waits for that goes on
        if ((from || hops) && still() && !table.lookingBack) down();
        return;
      }
      if (meets) holds(near.run, moves(near.act.current, arrives(near.to, near.grow, hops ? LOOKS : 0), Number(flight.effect?.getComputedTiming().duration) || 600, { fill: 'forwards' }));
      const begin = from && from.home !== 'basket' ? from.x : visits ? friendFrom(spot.who, at).x : at.basket.x;
      if (!carried) flushSync(() => fly(hops ? 'up' : spot.x < begin ? 'left' : 'right'));
      flight.finished.then(() => {
        if (!live) return;
        flushSync(() => fly(null));
        down();
      }, () => live && fly(null));
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [home]);
  return { air, leaps: !waits && was.current?.home !== home, ownWay };
}

/** Where the middle is from a cat on the sill, to the right, and how large it is there; `run`: what holds it on its way there. */
interface Near { stage: Stage | null; act: RefObject<HTMLSpanElement>; to: number; grow: number; run: MutableRefObject<Animation | null> }
/** From now on `next` holds it there, or nothing: what held it before lets go, or it would for the rest of the match. */
function holds(run: Near['run'], next: Animation | null): void {
  const was = run.current;
  run.current = next;
  was?.cancel();
}

/** Before they fight, and as they do: the one that is led stalks towards the middle while somebody chooses who comes to meet it, goes the rest of the way as that one comes, and both are there, with nothing waited for, when the fight begins. */
function useNear({ stage, act, to, grow, run }: Near, spot: Spot, at: Layout, bout: Bout | null, wins: boolean, air: boolean, came: boolean): void {
  const { table } = usePlay<CatsBoard>(), waiting = stage === 'wait' && !air && !came;
  useLayoutEffect(() => {
    const el = act.current;
    if (!el || !stage) {
      holds(run, null);
      return;
    }
    if (stage === 'wait') {
      if (!waiting) return;
      const { goes, low } = stalks(to * STALKS.part, 1 + (grow - 1) * STALKS.part), slinks = moves(el, low, STALKS.ms);
      holds(run, moves(el, goes, STALKS.ms, { fill: 'forwards' }));
      const callOff = waitScene(el, spot, at, table.pace);
      return () => {
        slinks?.cancel();
        callOff();
      };
    }
    if (stage === 'meets') {
      if (came) return; // it flies there (`useLeap`)
      const { translate, scale } = getComputedStyle(el), { goes, steps } = nears({ translate: translate === 'none' ? '0px 0px' : translate, scale: scale === 'none' ? '1' : scale }, to, grow, !run.current, at.k * at.s);
      holds(run, moves(el, goes, table.beatMs, { fill: 'forwards' }));
      moves(el, steps, table.beatMs);
      return;
    }
    if (!bout) return;
    const runs = [moves(el, wins ? bout.best : bout.lost, bout.ms), moves(el, bout.home(to), bout.ms)];
    if (!wins && bout.flat) { // under it lies another picture of the same cat
      const [from, until] = bout.flat.map((ms) => ms / bout.ms), turns = (a: number, b: number): Keyframe[] => [[0, a], [from, a], [from, b], [until, b], [until, a], [1, a]].map(([offset, opacity]) => ({ offset, opacity }));
      runs.push(moves(el.querySelector('.cats-upright'), turns(1, 0), bout.ms), moves(el.querySelector('.cats-flat'), turns(0, 1), bout.ms));
    }
    holds(run, null);
    return () => runs.forEach((one) => one?.cancel());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, waiting, bout]);
}

/** It has just lost, and is on its way: its ears are back until it lies somewhere. */
function useBeaten({ where, lost }: Spot): boolean {
  const was = useRef(false);
  if (where === 'sill') was.current = !!lost;
  return was.current;
}

/** In the air on the way home with the other: a leap, or by the scruff in the mouth of the one that won. Painted as large as they are on the sill, for they come from there. */
function Carried({ k, does, left, u, large }: { k: string; does: 'sits' | 'hangs' | 'leaps'; left: boolean; u: number; large: number }) {
  return (
    <span className="cats-at" style={{ scale: `${u / large}`, top: does === 'leaps' ? -LIFTS * u : 0 }}>
      {does !== 'leaps' ? <Cat k={k} pose={does === 'sits' ? 'sit' : 'dangle'} mood="back" u={large} flip={does === 'hangs' && left} live={false} first /> : <Cat k={k} pose="leap" u={large} flip={left} live={false} first />}
    </span>
  );
}

/** `carry`: it goes home with the other one of its trick. `waits`: at the deal it is still in the basket. `stands`: the room stood before this cat came. `veiled`: it is the one that lay under the blanket, and nobody knew who it was. `patches`: the layer over all cats of its house (`Spot.patch`). */
export function Stander({ spot, at, bout, order, waits, stands, veiled, carry = null, patches }: { spot: Spot; at: Layout; bout: Bout | null; order: number; waits: boolean; stands: boolean; veiled: boolean; carry?: Going | null; patches?: HTMLElement | null }) {
  const { card, box, where, id, ghost } = spot, s = at.s, key = card?.key, act = useRef<HTMLSpanElement>(null), run = useRef<Animation | null>(null), { mid, half, grow } = ringOf(at);
  const play = usePlay<CatsBoard>(), stage = where === 'sill' && !ghost ? stageOf(play.board, play.table) : null, near: Near = { stage, act, to: mid + (spot.who === 'you' ? half : -half) - spot.x, grow, run };
  const { air, leaps, ownWay } = useLeap(spot, at, waits, stands, veiled, near, carry), held = play.hold?.source === id && !ghost, back = held && !!play.preview?.board && zoneIn(play.preview.board as CatsBoard, id), up = where === 'hand' && !ghost && (held || (play.raised === id && !play.hold));
  const [px, py] = [spot.x - box.x, spot.y - box.y], u = spot.u * s, beaten = useBeaten(spot) && play.table.beat?.kind !== 'moves';
  const first = where === 'hand' || where === 'sill';
  const wins = play.board.trick?.winner === spot.who, fights = bout && where === 'sill' && !ghost ? (wins ? 'won' : 'lost') : undefined;
  useNear(near, spot, at, bout, wins, air !== null, leaps && !veiled);
  const clears = useClears(), [off, runs] = useState<'left' | 'right' | null>(null);
  useLayoutEffect(() => { // the room is cleared for the next match
    const thing = clears && !ghost ? play.el(`thing:${id}`) : null;
    if (!thing) return;
    const home = runsOff(thing, spot, at, runs);
    return () => {
      home();
      runs(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clears]);
  const { trick } = play.board, flattened = !!stage && !!trick?.winner && !wins && play.board.cards[(trick.winner === trick.by ? trick.lead : trick.answer) ?? '']?.breed === 'fluffy';
  useEffect(() => { // it glares as it comes down, and one of the two has its ears back when they part
    if (stage && key) for (const mood of ['cross', 'back'] as const) void bake(catJob(key, 'sit', u, mood), FIRST);
    if (flattened && key) void bake(catJob(key, 'flat', u, 'back'), FIRST);
    if (stage && key) for (const [pose, mood] of [['leap', 'up'], ['dangle', 'back'], ['leap', 'back']] as const) void bake(catJob(key, pose, u, mood), FIRST); // one of them takes the other home, or that one goes by itself
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage !== null, flattened, key]);
  const ill = where === 'house' && spot.mood === 'sick'; // round a sick bowl they lie in a heap: who they are can be seen, and what it costs, and no patches over it
  const [whisked, whisk] = useState(false), under = useRef(!!spot.covered || veiled);
  useLayoutEffect(() => { // who it was is seen now: the blanket is pulled off
    const was = under.current;
    under.current = !!spot.covered;
    if (!was || spot.covered || where !== 'sill' || play.table.lookingBack) return;
    unveilScene(act.current, spot, at);
    whisk(!still());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spot.covered]);
  const places = spot.mark && new Set(PLACES.map((p) => spot.mark![p])).size > 1 ? spot.mark : null; // what is carried is a copy of this, so all it may have to say is in it, and the place it is over picks (`data-at`, cats.css)
  const tagged = where === 'sill' || where === 'hand', [tx, ty] = key ? tagAt(key, spot.pose, u) : [0, 0], r = at.tag * (where === 'sill' ? 1.12 : 1), sewn = tagged ? r * 1.5 : spot.cell ? crowded(spot.cell) : sewnOn(u), pinned = Math.max(sewn, at.hedge.h * 0.6), { tag, way } = useTurned(spot, at);
  const sewnTop = Math.min(ty + (tagged ? 0 : hangs(u)), at.hand.y - sewn / 2 - box.y - py); // clear of the hand, whose cats are touched there
  return (
    <Thing
      id={id} ghost={ghost} className="cats-thing" data-away={spot.away ? '' : undefined} data-where={where} data-hand={where === 'hand' ? '' : undefined} data-up={up ? '' : undefined} data-comes-back={back ? '' : undefined}
      data-home={homeOf(spot)} data-waits={waits ? '' : undefined} data-air={air ? '' : undefined} data-own-way={ownWay ? '' : undefined}
      data-leap={where === 'ears' || !leaps ? undefined : Math.round(70 * at.k * s)} data-mood={spot.mood} data-asked={spot.asked === undefined ? undefined : ''} data-crowd={spot.cell ? '' : undefined} data-bout={fights} data-near={stage ?? undefined}
      style={{ left: box.x, top: box.y, width: box.w, height: box.h, zIndex: spot.z, '--nth': order, ...(spot.asked === undefined ? {} : { '--rise': `${spot.asked}px` }), ...(spot.aside ? { '--aside': spot.aside.toFixed(2) } : {}) } as CSSProperties}
    >
      <span ref={act} className="cats-act" style={{ left: px, top: py }}>
        {fights === 'lost' && bout?.flat && key && <Cat k={key} pose="flat" mood="back" u={u} live={false} className="cats-flat" />}
        <span className="cats-upright">
          {spot.covered && spot.who === 'foe' ? <Drawing name="blanket" u={u} />
            : key && (off ? <Cat k={key} pose="leap" u={u} flip={off === 'left'} live={false} style={{ top: -box.h * 0.3 }} /> : air && air !== 'up' ? carry ? <Carried k={key} does={air === 'sits' ? 'sits' : carry.lost === id ? 'hangs' : 'leaps'} left={air === 'left'} u={u} large={at.standU * s} />
              : <Cat k={key} pose="leap" mood={beaten ? 'back' : 'up'} u={u} flip={air === 'left'} live={false} style={{ top: -box.h * 0.3 }} />
              : <Cat k={key} pose={spot.pose} mood={spot.mood} u={u} flip={spot.flip} live={!ghost} first={first} />)}
          {spot.covered && spot.who === 'you' && !air && <Drawing name="drape" u={u} />}
          {!key && <span className="cats-nobody">?</span>}
          {whisked && <span className="cats-whisk" data-who={spot.who} onAnimationEnd={() => whisk(false)}><Drawing name={spot.who === 'you' ? 'drape' : 'blanket'} u={u} /></span>}
          {!air && tag != null && where !== 'ears' && !(spot.lost && fights && !still()) /* it is knocked off (`Knocked`) */ && <Tag key={way ? `${tag}` : ''} r={r} won={spot.won} lost={spot.lost} way={way} style={{ left: tx, top: ty }}>{tag}</Tag>}
          {spot.covered && spot.who === 'foe' && key && <Sign of="peek" size={Math.max(LEAST, r * 1.7)} style={{ position: 'absolute', left: tx, top: ty - r * 2.3, translate: '-50% -50%' }} />}
          {!air && card?.breed && !clears && !ill && spot.patch && patches && createPortal(<span className="cats-patch-of" data-crowd={spot.cell ? '' : undefined} data-look={id} data-small="no" data-ghost={ghost ? '' : undefined} style={{ left: spot.x + spot.patch[0], top: spot.y + spot.patch[1] }}>{where === 'ears' && tag != null && <Tag r={pinned * 0.6} style={{ left: -pinned * 0.6, top: 0 }}>{tag}</Tag>}<Patch of={card.breed} size={where === 'ears' ? pinned : sewn} plain style={where === 'ears' && tag != null ? { position: 'absolute', left: pinned * 0.6, top: 0, translate: '-50% -50%' } : undefined} /></span>, patches)}
          {!air && card?.breed && !clears && !ill && !(spot.patch && patches) && <Patch of={card.breed} size={sewn} idle={spot.idle} plain={!tagged} counted={!spot.idle} style={{ position: 'absolute', left: tx, top: tagged ? ty : sewnTop, translate: where === 'hand' ? '46% -38%' : tagged ? '35% 20%' : '-50% -50%' }} />}
        </span>
      </span>
      {where === 'hand' && !ghost && (
        <>
          {key && <span className="cats-dangle" aria-hidden><Cat k={key} pose="dangle" u={at.hand.u * s * 1.05} live={false} />{[null, ...(places ? PLACES : [])].map((place) => <Tag key={place} r={at.tag} at={place} way={place ? (places![place]! > Math.min(...PLACES.map((p) => places![p]!)) ? 'up' : 'down') : undefined} style={{ left: 0, top: tagAt(key, 'dangle', at.hand.u * s * 1.05)[1] }}>{(place ? places![place] : spot.tag) ?? '?'}</Tag>)}{card?.breed && <Patch of={card.breed} size={at.tag * 1.5} idle={spot.idle} counted={!spot.idle} style={{ position: 'absolute', left: 0, top: tagAt(key, 'dangle', at.hand.u * s * 1.05)[1], translate: '35% 20%' }} />}</span>}
          <Marks className="cats-label" says={card?.says} high={spot.row?.size ?? at.marks.hand} wide={spot.row?.w ?? box.w} told={spot.vain ? false : null} style={{ translate: `${spot.row?.x ?? 0}px 0` }} />
        </>
      )}
    </Thing>
  );
}

/** A cat that lies in the other house, and counts at this place too: its shade among those who lie here. It tells of the cat it is. `late`: when that one is down there, ms. */
export function Shade({ spot: { id, who, place, ghost, card, box, x, y, u, pose, mood, flip, z }, at, late }: { spot: Spot; at: Layout; late: number }) {
  if (!card) return null;
  return (
    <span className="cats-shade" data-shade={id} data-home={`${who}.${place}`} data-ghost={ghost ? '' : undefined} data-look={id} data-small="no" style={{ left: box.x, top: box.y, width: box.w, height: box.h, zIndex: z, '--late': `${late}ms` } as CSSProperties}>
      <span className="cats-act" style={{ left: x - box.x, top: y - box.y }}><Cat k={card.key} pose={pose} mood={mood} u={u * at.s} flip={flip} live={false} /></span>
      <Sign of="both" size={Math.max(LEAST, 30 * u * at.s)} />
    </span>
  );
}
