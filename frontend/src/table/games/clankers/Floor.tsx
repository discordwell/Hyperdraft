/** What stands and lies in the hall: the robots with their numbers, the yard, the machines at the back, the two AIs. */
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Thing, useArrival, usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { say } from '../../audio';
import type { Who } from '../../types';
import { cutOf, hangOf, wreckOf } from './art';
import { clockOf, lossOf, strikesAs, styleOf, type SetsOut } from './beat';
import { Does, Left, type Ahead } from './does';
import { fades } from './fades';
import type { Foreseen } from './foresee';
import type { Struck } from './Board';
import { across, grownFor, inPack, roomAt, sizeOf, type Hall, type Lying, type Meets, type Spot, type Way } from './layout';
import { Cutout, Duo, Machine, Pips, pipsReach, Tags, Worn, partsOf, useHandled, usePart, useStands } from './Machine';
import { Crate, Digits, Live, Lock, Papers, Price, Sign, says } from './signs';
import { LANDS, SLIDES, drawnDown, flings, inFront, isShot, moves, recoil, revs, settles, strike, thrown, walks } from './strike';
import SAID from './said.json';
import { bulkOf, isDead, isPart, shopOf, type Card, type Clankers, type Robot } from './types';

const aboutTo = <T,>(seen: ReadonlyMap<string, T>, id: string): T | undefined => (seen.has(id) ? seen.get(id) : undefined);

/** One that goes at a workshop goes before the numbers of all it passes; one that fights another, behind the other's. */
const OVER_ALL = 1880, OVER_FIGURES = 990;

/** Round one that was built this turn and cannot attack yet. It looked like all the others, and only "Attack with all" told them apart (a new player, 2026-12-29). When the other side comes
 * it is gone, for then it can stand in the way. */
const Scaffold = () => (
  <svg className="clk-scaffold" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
    {[['clk-scaffold-dark'], ['']].map(([ink]) => <path key={ink} className={ink} d="M5 -4V100M95 -4V100M0 12H100M0 58H100M5 58 95 12M5 100 95 58" />)}
  </svg>
);

/** Over a robot that the other side's programs do nothing to: a bell of glass. The crossed-out sign on its armour told it to nobody (2026-12-29). */
const Glass = () => (
  <svg className="clk-glass" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
    <path d="M3 97V46C3 16 25 3 50 3S97 16 97 46V97Z" /><path className="clk-glass-light" d="M12 70V46C12 27 24 14 40 11" /><path className="clk-glass-foot" d="M0 97H100" />
  </svg>
);

export function RobotAt({ id, board, spot, hall, seen, ghost, meant, who, struck, meets, sets, home }: {
  id: string; board: Clankers; spot: Spot; hall: Hall; seen: Foreseen; ghost?: boolean; who: Who; struck: Struck | null;
  /** A line of "What happened" is about it. */
  meant?: boolean;
  /** It strikes, or stands in the way of who does: where it is at the contact, and how large. */
  meets?: Meets;
  /** It is one of a crowd, and sets out for its blow while others still strike. */
  sets?: SetsOut;
  /** The fight is over, and it walks home by itself. */
  home?: Way;
}) {
  const play = usePlay<Clankers>();
  const part = usePart(!!meets), handled = useHandled();
  const { table, hold, aim, asked } = play;
  const robot = ((ghost ? play.preview?.board.cards[id] : null) ?? board.cards[id] ?? play.preview?.board.cards[id]) as Robot | undefined; // of one that climbs off, the card here is still a part, and that is never ready
  const beat = struck?.blow ? struck.beat : null;
  const acts = beat?.source === id || !!beat?.pack?.includes(id), isHit = !!beat?.targets?.includes(id), fires = beat?.fires?.filter((f) => f.id === id), style = acts ? strikesAs(beat!, board, id) : undefined;
  const fig = useRef<HTMLSpanElement>(null), u = (hall.phone ? 0.5 : 1) * hall.s, over = beat?.kind === 'blow' ? OVER_ALL : OVER_FIGURES, under = useRef<{ all: (Animation | undefined)[]; lead: number } | null>(null);
  // It goes at the other one in the manner of its weapon, or gives way under the blow.
  useLayoutEffect(() => {
    const el = fig.current, on = under.current, looks = who === 'you' ? -1 : 1;
    /** Out of its place, before everybody else, and home. What it is worth stays unsaid until it is back there. */
    const out = (frames: Keyframe[], ends: number, wait = 0, lead = 0) => {
      const numbers = [{ opacity: 1 }, { opacity: 0, offset: Math.min(0.2, 70 / ends) }, { opacity: 0, offset: 0.88 }, { opacity: 1 }];
      return [moves(el, frames, { duration: ends, delay: wait }), moves(el, inFront(Math.round(spot.y), over, lead / ends), { duration: ends, delay: wait }), ...[...el!.parentElement!.querySelectorAll('.clk-marks')].map((m) => moves(m, numbers, { duration: ends, delay: wait }))];
    };
    const goes = meets && { go: (meets.x - spot.x) * hall.s, goY: (meets.y - spot.y) * hall.s, grown: meets.grown };
    if (on && beat && acts) { // it is there: its own beat has begun
      under.current = null;
      for (const move of on.all) {
        if (!move) continue;
        move.playbackRate = 1;
        if (Number(move.currentTime) > on.lead + 40) move.currentTime = on.lead + struck!.clock.hits * 0.8; // the page was late, and the blow falls by the beat
      }
      return;
    }
    if (on && !sets) {
      for (const move of on.all) move?.cancel();
      under.current = null;
    }
    if (!beat || !struck || !el?.animate) return;
    const { clock } = struck;
    if (acts && goes) out(strike(style!, clock, { way: looks, ...goes, u }), clock.ends);
    else if (sets && goes) {
      if (on) { // a page that was late with the blow before holds it back a little, or it would strike before its own
        const left = Math.max(1, sets.wait + sets.lead);
        for (const move of on.all) if (move) move.playbackRate = Math.max(0.3, Math.min(1.2, (on.lead - Number(move.currentTime)) / left));
        return;
      }
      const its = clockOf(sets.takes), ends = Math.max(sets.takes, 430);
      under.current = { all: out(strike(styleOf(board, id), { ...its, ends }, { way: looks, ...goes, u, lead: sets.lead }), ends + sets.lead, sets.wait, sets.lead), lead: sets.wait + sets.lead };
    } else if (fires?.length) moves(el, strike(fires.some((f) => f.lob) ? 'lob' : 'gun', clock, { way: looks, go: 0, goY: 0, u: u * (beat.wave?.full ? 1 : 0.6), grown: grownFor(hall, robot!, spot) }), { duration: clock.ends });
    else if (beat.thrown === id) moves(el, strike('gun', clock, { way: looks, go: 0, goY: 0, u: u * 0.6, grown: grownFor(hall, robot!, spot) }), { duration: clock.ends });
    else if (isHit) {
      moves(el, recoil(clock, { way: looks === -1 ? 1 : -1, u, force: beat.hits?.[beat.targets!.indexOf(id)] ?? beat.hit ?? 0, go: goes?.go, grown: goes?.grown }), { duration: clock.ends });
      if (goes) moves(el, inFront(Math.round(spot.y), OVER_FIGURES - 12), { duration: clock.ends });
    }
    // Once for each beat.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
  const flung = struck?.beat.answers?.some((a) => a.by.includes(id)) && !meets ? struck : null;
  useLayoutEffect(() => {
    if (flung) moves(fig.current, flings(flung.clock, who === 'you' ? -1 : 1, u), { duration: flung.clock.ends });
    // Once for each beat.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flung]);
  // Out of a wreck: it gets up where that one fell.
  useLayoutEffect(() => {
    if (!robot?.out_of || ghost || still()) return;
    fig.current?.animate?.([{ transform: 'translateY(38%) scale(.3)', opacity: 0 }, { transform: 'translateY(30%) scale(.45)', opacity: 1, offset: 0.2, easing: 'cubic-bezier(.2, .7, .4, 1)' }, { transform: 'translateY(-20%) scale(1, 1.06)', opacity: 1, offset: 0.68, easing: 'ease-in' }, { transform: 'scale(1.06, .9)', opacity: 1, offset: 0.88 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: 160, fill: 'backwards' });
    // Once, as it comes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Sent, called back or put in the way, it walks there.
  const at = useRef(spot), gone_ = useRef(!!robot?.sent);
  useLayoutEffect(() => {
    const was = at.current, far = Math.hypot(spot.x - was.x, spot.y - was.y), goes_ = !!robot?.sent && !gone_.current;
    at.current = spot;
    gone_.current = !!robot?.sent;
    if (goes_ && !ghost && !still()) fig.current?.animate?.(revs(who === 'you' ? -1 : 1, u, 1 + (grownFor(hall, robot!, spot) - 1) * 0.45), { duration: 400 });
    else if (robot && !ghost && far > (hall.phone ? 26 : 70) && !still()) fig.current?.animate?.(walks(far, bulkOf(robot), u), { duration: home?.ms ?? 330, delay: home?.wait ?? 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spot.x, spot.y, robot?.sent]);
  // What it has less of this moment without anybody having hit it.
  const { board: all } = play, had = useRef(all), less = (of: 'power' | 'body') => had.current !== all && !table.lookingBack && fades(had.current, all, id, of);
  useLayoutEffect(() => {
    had.current = all;
  });
  // Your turn begins, and those that slept straighten up, one after another.
  const won = !!table.over && table.over.won === (who === 'you'); // whoever has won is not tired
  const tired = !!robot && !won && (!robot.ready || !!robot.held_by) && !robot.sent, slept = useRef(tired);
  useLayoutEffect(() => {
    if (robot && slept.current && !tired && !still()) fig.current?.animate?.(settles(0.7, u), { duration: 360, delay: 90 + Math.abs(spot.x - hall.mid) * (hall.phone ? 0.6 : 0.24) });
    slept.current = tired;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tired]);
  if (!robot) return null;
  const { s, phone } = hall, { w, h } = sizeOf(robot, spot), way = who === 'you' ? -1 : 1;
  const parts = partsOf(board.cards[id] ? board : (play.preview!.board as Clankers), robot);
  const body = aboutTo(seen.body, id), power = aboutTo(seen.power, id), gone = body === 0;
  const rests = !ghost && robot.built_this_turn === true && robot.ready && !robot.may_attack && /built/i.test(robot.why_it_may_not_attack ?? '') && !table.over;
  const coming = hold?.source && aim === `thing:${id}` ? board.cards[hold.source] : undefined;
  const px = (n: number) => n * s;
  const box = { w: px(w), h: px(h) };
  const tag = phone ? (w < 46 ? 0 : Math.max(7.2, spot.r * 0.54)) : spot.r < 19 ? (w < 84 ? 0 : 10.5) : Math.max(11.5, spot.r * 0.46);

  const sums = box.h - px(phone ? 3 : 6), does = px(phone ? Math.max(7.2, spot.r * 0.5) : Math.max(11, spot.r * 0.44)); // where its numbers stand, and how large the sign over its mounts is
  const lifts = Math.max(does, px(spot.r) * pipsReach(robot, parts) + px(phone ? 1 : 2)); // its sign stands over its mounts, however many they are: it hid the uppermost ones (2026-12-27)
  const marked = tag > 0 && !spot.behind; // the part that holds it shows the same lock itself

  // What the part in your hand costs here, where it is not the same everywhere.
  const held = hold?.source ? board.cards[hold.source] : undefined;
  const wards = !ghost && !hold && table.yours && board.phase === 'blocks' && table.moves.some((m) => m.kind === 'block' && m.source === id && m.why_not === null);
  const prices = held?.cost_on && Object.values(held.cost_on), price = held?.cost_on?.[id];
  const dear = price !== undefined && prices && new Set(prices).size > 1 && asked.spots.has(`thing:${id}`);

  return (
    <Thing
      id={id} ghost={ghost} label={robot.called} className="clk-robot" data-own-way={home ? '' : undefined} data-side={who} data-tired={tired ? '' : undefined} data-dead={isDead(table.over, who) && !table.lookingBack ? '' : undefined}
      data-sent={robot.sent ? '' : undefined} data-goes={style && (isShot(style) ? 'shot' : 'hand')} data-hit={isHit ? '' : undefined} data-can-help={wards ? '' : undefined} data-might-help={!ghost && seen.if.foe === 'open' && seen.attack?.who_would_block?.includes(id) ? '' : undefined} data-gone={gone ? '' : undefined} data-told-of={meant ? '' : undefined} data-read={play.looking && (play.looking.id === id || robot.parts.includes(play.looking.id)) ? '' : undefined}
      style={{ left: px(spot.x) - box.w / 2, top: px(spot.y) - box.h, width: box.w, height: box.h, '--row': Math.round(spot.y), '--way': way } as CSSProperties}
    >
      <span ref={fig} className="clk-fig"><Machine robot={robot} parts={parts} w={box.w} h={box.h} way={way} stands={px((spot.spread + 1.1) * spot.r)} lost={seen.lost} goes={seen.goes} part={ghost ? undefined : part} />{robot.out_of_reach && <Glass />}{rests && <Scaffold />}</span>
      {!ghost && <span className="clk-marks clk-tags" data-quiet="rest"><Tags rides={(id) => who === 'you' && board.active === 'you' && board.phase === 'building' && !hold && table.moves.length > 0 && !table.moves.some((m) => m.source === id && m.why_not === null && m.kind !== 'send')} rests only={!tag || !!spot.behind} stake={(id) => asked.spots.has(`thing:${id}`)} robot={robot} parts={parts} w={box.w} h={box.h} way={way} tag={px(tag || (phone ? 7.2 : 10.5))} lost={seen.lost} goes={seen.goes} hit={seen.part} under={px(spot.under ?? 0)} keeps={(y) => roomAt(hall, spot.y - h + y / s, tag).map((x) => px(x - spot.x + w / 2)) as [number, number]} own={(id) => (handled(id) ? 'thing' : 'look')} /></span>}
      <span className="clk-marks">
        <span className="clk-sums" style={{ fontSize: px(spot.r), '--spread': `${spot.spread}em`, top: sums } as CSSProperties}>
          <Live of={`${id}.power`} kind="blade" n={robot.power} next={power} off={tired} turns={!!robot.may_attack || robot.sent} side={-1} label="power" late={struck?.clock.gives ?? 0} fades={less('power')} tight={spot.tight} />
          <Pips robot={robot} parts={parts} lost={seen.lost} goes={seen.goes} extra={coming && isPart(coming) ? coming : undefined} />
          <Live of={`${id}.body`} kind="nut" n={robot.body} next={body} gone={gone} label="body" late={struck?.clock.gives ?? 0} fades={less('body')} tight={spot.tight} />
          <span className="clk-chassis" style={{ fontSize: does, bottom: lifts }}>
            {(robot.stays_exhausted_next_turn || robot.stays_exhausted_this_turn || (robot.held_by && !marked)) && <Lock />}
          </span>
          {dear && <Sign kind="dial" n={price} className="clk-dear" />}
        </span>
      </span>
    </Thing>
  );
}

/** Where a part sat that has just been shot off, and which way the blow goes. */
export interface Torn { x: number; y: number; w: number; turn: number; way: 1 | -1 }

/** The light edge of a part that flies, or that you can weld from now on. */
const EDGE = 'drop-shadow(1.5px 0 0 #fffdf4) drop-shadow(-1.5px 0 0 #fffdf4) drop-shadow(0 1.5px 0 #fffdf4) drop-shadow(0 -1.5px 0 #fffdf4)';
export function YardAt({ id, i, board, at, hall, taken, torn, waits }: { id: string; /** The how manieth lying there. */ i: number; board: Clankers; at: Lying; hall: Hall; taken: boolean; torn: Torn | null; /** The fight is over: so many ms until the robots are home. */ waits?: number }) {
  const can = useStands(id) === 'use', could = useRef(can);
  const { preview } = usePlay<Clankers>();
  const card = board.cards[id], costs = card?.cost ?? board.yard_price, poor = !can && board.active === 'you' && costs > board.you.compute, cut = card && cutOf(card);
  const { s, phone } = hall, thin = cut ? Math.min(1, (at.w * 0.82) / ((at.w * cut.h) / cut.w)) : 1, w = at.w * thin * Math.min(1.12, (card && hangOf(card).size) ?? 1), h = cut ? (w * cut.h) / cut.w : w;
  const fig = useRef<HTMLSpanElement>(null), marks = useRef<HTMLSpanElement>(null);
  // Shot off a robot, it flies, and clatters down here.
  useLayoutEffect(() => {
    if (!torn || !fig.current?.animate || still()) return;
    const from = { x: (torn.x - at.x) * s, y: (torn.y - (at.y - h / 2)) * s, grown: torn.w / w, turn: torn.turn }, takes = 640 + Math.min(150, Math.hypot(from.x, from.y) * 0.2);
    // A blow shakes the floor, and what is moved is a layer of its own: all that lies on it is under the smoke then. So it flies outside of it, as a picture of itself.
    const thing = fig.current.parentElement!, flies = document.createElement('div'), { left, top, width, height } = thing.style;
    Object.assign(flies.style, { left, top, width, height, zIndex: '2050', pointerEvents: 'none' });
    flies.append(fig.current.cloneNode(true));
    thing.closest('.clk')?.append(flies);
    const shown = flies.firstElementChild!, flight = shown.animate(thrown(from, torn.way, (phone ? 0.5 : 1) * s), { duration: takes, fill: 'both' });
    shown.firstElementChild?.animate([{ filter: EDGE }, { filter: EDGE, offset: LANDS }, { filter: 'none' }], { duration: takes });
    flight.onfinish = () => flies.remove();
    fig.current.animate([{ opacity: 0 }, { opacity: 0 }], { duration: takes });
    marks.current?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.85 }, { opacity: 1 }], { duration: takes + 60 });
    say('clank', { after: (takes * LANDS) / 1000, pan: ((at.x / hall.w) * 2 - 1) * 0.7 });
    return () => flies.remove();
    // It flies once, when it comes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Once the robots are home it comes down the line, one after another, each heard as it is there.
  const lay = useRef({ x: at.x, y: at.y, w }), lies = useRef(0);
  useLayoutEffect(() => {
    const was = lay.current;
    lay.current = { x: at.x, y: at.y, w };
    if (waits === undefined || (was.x === at.x && was.y === at.y) || !fig.current?.animate || still()) return;
    const delay = waits + i * 70;
    lies.current = performance.now() + delay + SLIDES;
    fig.current.animate(drawnDown({ x: (was.x - at.x) * s, y: (was.y - at.y) * s, grown: was.w / w }), { duration: SLIDES, delay, fill: 'backwards' });
    marks.current?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.85 }, { opacity: 1 }], { duration: SLIDES + delay });
    if (i < 3) say('slides', { after: delay / 1000, gain: -3 * i, pan: ((at.x / hall.w) * 2 - 1) * 0.7 });
    // As the fight ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waits, at.x, at.y]);
  // From this moment on you can weld it, once it lies where it is taken up: a light runs over it.
  useLayoutEffect(() => {
    if (can && !could.current && !still()) fig.current?.firstElementChild?.animate([{ filter: 'brightness(1)' }, { filter: `brightness(1.75) ${EDGE}`, offset: 0.35 }, { filter: 'brightness(1)' }], { duration: 460, delay: Math.max(0, lies.current - performance.now()) + i * 90 });
    could.current = can;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [can]);
  if (!card || !cut) return null;
  return (
    <Thing id={id} className="clk-lying" data-own-way={waits === undefined ? undefined : ''} data-taken={taken ? '' : undefined} style={{ left: (at.x - w / 2) * s, top: (at.y - h) * s, width: w * s, height: h * s, '--row': Math.round(at.y) } as CSSProperties}>
      <span ref={fig} className="clk-fig"><Cutout card={card} /></span>
      <span ref={marks} className="clk-marks">
        <span className="clk-duo" style={{ left: '55%', top: '64%', fontSize: at.r * s }}><Duo card={card} /></span>
        {board.phase === 'building' || board.phase === 'attacking' || board.phase === 'attacked'
          ? <Price n={costs} then={preview && preview.move.kind !== 'end' ? preview.board.cards[id]?.cost : undefined} off={!can && !poor} poor={poor} size={`${at.r * (phone ? 1.05 : 1.12) * s}px`} /> : null}
      </span>
    </Thing>
  );
}

/** How far down a workshop is, seen on its AI: a hole for each third, then smoke and a lean; at nothing it hangs over, dark. */
const wornOf = (left: number): number => (left <= 0 ? 4 : [0.6, 0.35, 0.15].filter((part) => left <= part * SAID.numbers.workshop).length);
/** Where the AI of a side stands in its box, and how large it is there. */
export function aiAt(hall: Hall, who: Who, card: Card): { mid: number; foot: number; w: number; high: number } {
  const { phone } = hall, cut = cutOf(card), h = phone ? 88 : 262, wide = phone ? 96 : 238, w = cut ? Math.min(wide, (h * cut.w) / cut.h) : wide;
  return { mid: across(hall, who, phone ? 146 : 742 * hall.k), foot: phone ? hall.wall + 12 : 348, w, high: cut ? (w * cut.h) / cut.w : h };
}
/** What lies ahead leaves nothing of it. */
const isDown = (next: unknown): boolean => typeof next === 'number' && next <= 0;
/** The AI whose workshop this is, on its box, and how much of the workshop is left. */
/** From what is left if nobody stands in the way, to what is left if they do it as well as they can. One number in a broken ring, under a shield crossed out, was
 * taken for a promise in four rounds of new players, and another one came (2026-12-29). */
const isRange = (on: Ahead | undefined, n: unknown, best: number | null | undefined): boolean => on === 'open' && typeof n === 'number' && typeof best === 'number' && best > Math.max(0, n);
const Range = ({ lo, hi }: { lo: number; hi: number }) => (
  <svg className="clk-range" viewBox="-2.9 -1.1 5.8 2.2" role="img" aria-label={`${Math.max(0, lo)} to ${hi}`}>
    <path d="M-2.75 0-2.2-.95H2.2L2.75 0 2.2 .95H-2.2Z" /><Digits n={`${Math.max(0, lo)}-${hi}`} high={1.05} ink="#fff3d8" />
  </svg>
);

export function Core({ who, board, struck, hall, next, open, best, comes, at }: { /** So much gets through to it as the attack stands, all told: 22 came and took 42, and nobody knew why the match was lost (a new player, 2026-12-29). */ comes?: number; who: Who; board: Clankers; struck: Struck | null; hall: Hall; next: unknown; open?: Ahead; /** What is left of it if its side stands in the way as well as it can. */ best?: number | null; at: { x: number; y: number } }) {
  const side = board[who], card = board.cards[side.core], ranged = isRange(open, next, best);
  const blow = struck?.beat, loss = blow && lossOf(blow, who, struck!.clock);
  // The hit comes by way of a robot in between, or straight; only then is anything seen of it.
  const times = loss ? struck!.clock : null, there = loss?.at ?? 0, late = times ? there + times.gives - times.hits : 0;
  const hit = useArrival(side.workshop, null, late), left = hit.came ? side.workshop : hit.now, lost = useLoss(left, loss ? blow : null), ai = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const u = (hall.phone ? 0.24 : 0.36) * hall.s, plain = (frames: Keyframe[]) => frames.map(({ translate, rotate, scale, ...f }) => ({ ...f, transform: `translate(${String(translate).replace(' ', ', ')}) rotate(${rotate}) scale(${String(scale).replace(' ', ', ')})` }));
    if (blow?.thrown === side.core) moves(ai.current, plain(strike('gun', struck!.clock, { way: who === 'you' ? -1 : 1, go: 0, goY: 0, u: u * 1.3 })), { duration: struck!.clock.ends });
    if (!times) return;
    const frames = recoil(times, { way: who === 'you' ? 1 : -1, u, force: loss!.amount, from: there, gives: late });
    if (blow!.press) { // under the press it is squeezed, and stands up again
      const at = there / times.ends;
      return void moves(ai.current, [{ transform: 'none' }, { transform: 'none', offset: at }, { transform: 'scale(1.09, .78)', offset: at + 0.02 }, { transform: 'scale(1.06, .82)', offset: Math.min(0.9, late / times.ends + 0.2) }, { transform: 'none' }], { duration: times.ends + 420 });
    }
    moves(ai.current, plain(frames), { duration: times.ends + (there > times.hits ? 160 : 0), composite: 'add' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [struck]);
  const { s, phone } = hall, { mid, foot, w, high } = aiAt(hall, who, card);
  const box = phone ? 100 : 236, deep = phone ? 17 : 52;
  const worn = wornOf(left), wreck = worn > 3 ? wreckOf(card) : null, edge = mid - w / 2; // what hangs off it stays inside the hall
  const aside = wreck ? Math.min(0, hall.w - 3 - edge - (wreck.x + wreck.w) * w) + Math.max(0, 3 - edge - wreck.x * w) : 0;
  const row = loss ? blow!.volley ?? (blow!.fires && blow!.wave) ?? blow!.answers?.find((a) => a.side === who) : undefined;
  return (
    <Thing id={side.core} className="clk-core" data-shop={shopOf(card.name)} data-side={who} data-worn={worn || undefined} label={`${card.name}, workshop ${side.workshop}`}
      style={{ left: (mid - box / 2) * s, top: (foot - high) * s, width: box * s, height: (high + deep) * s, '--row': 300 } as CSSProperties}>
      <span className="clk-box" style={{ height: (deep + (phone ? 4 : 10)) * s }} />
      <span ref={ai} className="clk-ai" data-pressed={row ? '' : undefined} data-wreck={wreck ? '' : undefined} style={{ width: w * s, height: high * s, left: ((box - w) / 2) * s, top: 0, '--press': row ? (row.nth + 1) / row.of : 0 } as CSSProperties}>
        {wreck ? <img decoding="sync" className="clk-wreck" src={wreck.src} alt="" draggable={false} style={{ left: (wreck.x * w + aside) * s, top: wreck.y * high * s, width: wreck.w * w * s, height: wreck.h * high * s }} /> : <><Cutout card={card} /><Worn card={card} level={Math.min(3, worn)} /></>}
        {worn > 1 && <span className="clk-smoke">{Array.from({ length: Math.min(3, worn) }, (_, i) => <i key={i} style={{ '--n': i } as CSSProperties} />)}</span>}
      </span>
      <span className="clk-front-box" style={{ height: deep * s }} />
      <span className="clk-shop" style={{ left: (at.x - mid + box / 2) * s, top: (at.y - foot + high) * s, fontSize: (phone ? 19 : 43) * s }}>
        <Live of={`${who}.workshop`} kind="nut" n={side.workshop} next={ranged ? undefined : next} gone={!ranged && isDown(next)} below side={who === 'you' ? 1 : -1} label="workshop" late={late} holds={late} />
        {lost.map(({ n, nth, up }, i) => <Lost key={nth} n={n} up={up || i < lost.length - 1} />)}
        {ranged && <Range lo={next as number} hi={best!} />}
        {!!comes && <span className="clk-comes"><Sign kind="blade" n={comes} label={`${comes} gets through`} /></span>}
        <span className="clk-rule" data-fires={blow?.fires?.some((f) => !f.lob) && blow.side !== who ? '' : undefined}><span style={{ fontSize: phone ? 8.5 : Math.max(7, 13.5 * s) }}><Does card={card} /></span></span>
      </span>
    </Thing>
  );
}

/** The robot one carries hangs before the whole hall, and hid the number its blow makes (a critic, 2026-12-24): their workshop's number is drawn once more, before it. */
export const BeforeHand = ({ n, next, open, best, at, hall }: { n: number; next: unknown; open?: Ahead; best?: number | null; at: { x: number; y: number }; hall: Hall }) => (
  <div className="clk-before" aria-hidden>
    <span className="clk-core" data-side="foe">
      <span className="clk-shop" style={{ left: at.x * hall.s, top: at.y * hall.s, fontSize: (hall.phone ? 19 : 43) * hall.s }}>
        <span className="clk-live"><Sign kind="nut" n={n} next={isRange(open, next, best) ? undefined : next} gone={!isRange(open, next, best) && isDown(next)} below side={-1} /></span>
        {isRange(open, next, best) && <Range lo={next as number} hi={best!} />}
      </span>
    </span>
  </div>
);

/** What a blow took of a workshop: it comes off beside the number. `up`: the next one is there, and pushes it away. */
const Lost = ({ n, up, small }: { n: number; up: boolean; /** Dark on the bright wall, with a thin edge: outlined in the dark, a small -3 is read as =8. */ small?: boolean }) => (
  <svg className="clk-lost" data-up={up ? '' : undefined} viewBox="-1.6 -.9 3.2 1.8" aria-hidden>
    {small ? <Digits n={`-${n}`} high={1.36} ink="#20292c" thick={1.6} edge={{ ink: '#fff3d8', wide: 0.8 }} /> : <Digits n={`-${n}`} high={1.36} ink="#fff3d8" thick={1.75} edge={{ ink: '#1c1a22', wide: 1.08 }} />}
  </svg>
);
const STANDS = 1000;
/** `comes`: the next blow at it, as it begins: what the last one took makes room for it. */
function useLoss(left: number, comes: object | null = null): { n: number; nth: number; up?: boolean }[] {
  const was = useRef(left), [lost, setLost] = useState<{ n: number; nth: number; up?: boolean }[]>([]);
  useLayoutEffect(() => {
    if (comes) setLost((all) => (all.length ? all.map((one) => ({ ...one, up: true })) : all));
  }, [comes]);
  useLayoutEffect(() => {
    const n = was.current - left;
    was.current = left;
    if (n) setLost((all) => (n > 0 && !still() ? [...all.slice(-1), { n, nth: (all[all.length - 1]?.nth ?? 0) + 1 }] : []));
  }, [left]);
  useEffect(() => {
    if (!lost.length) return;
    const timer = setTimeout(() => setLost([]), STANDS);
    return () => clearTimeout(timer);
  }, [lost]);
  return lost;
}

/** Where the `i`th machine of a side stands: the middle of its foot. */
export const standsAt = (hall: Hall, who: Who, i: number) => ({ x: across(hall, who, hall.phone ? 76 - i * 36 : (520 - i * 128) * hall.k), y: hall.phone ? hall.wall + 6 : 294 }); // against the wall: a robot of the back row stood before half of it (a new player, 2026-12-29)
/** Where its sign hangs: before its upper half, where hardly a head and no number of a robot comes (the 5 of a baffle lay under a drone's sign while
 * the floor before it was empty; critic-14j, 2026-12-25). `x`: from its middle; a third one's lies beside the hook that hangs there at rest. */
const signOf = (hall: Hall, who: Who, i: number): { x: number; y: number } => ({ x: i > 1 && !hall.phone ? across(hall, who, 34) - hall.mid : 0, y: hall.phone ? hall.wall - 47 : 184 });
export function machineSize(card: Card, phone: boolean): { w: number; h: number } {
  const cut = cutOf(card) ?? { w: 1, h: 1 }, w = Math.min(((phone ? 58 : 136) * cut.w) / cut.h, phone ? 60 : 156);
  return { w, h: (w * cut.h) / cut.w };
}
export function MachineAt({ id, i, who, board, hall, next }: { id: string; i: number; who: Who; board: Clankers; hall: Hall; /** What the attack at hand leaves in it. */ next?: number }) {
  const card = board.cards[id], cut = card && cutOf(card);
  if (!card || !cut) return null;
  const { s, phone } = hall, { w, h: high } = machineSize(card, phone);
  const { x, y } = standsAt(hall, who, i), sign = signOf(hall, who, i);
  return (
    <Thing id={id} className="clk-machine" style={{ left: (x - w / 2) * s, top: (y - high) * s, width: w * s, height: high * s, '--row': (phone ? 100 : 290) - i /* behind the row at the wall */ } as CSSProperties}>
      <Cutout card={card} shade className="clk-cast" /><Cutout card={card} />
      <span className="clk-marks" style={{ left: sign.x * s, top: (sign.y - y + high) * s, right: 'auto', width: '100%', fontSize: Math.max(9, (phone ? 9 : 17) * s) }}><Left card={card} next={next} /></span>
    </Thing>
  );
}

/** What the other shop holds, on boards on the wall beside it: cards in hand, cards left in its crate, compute on its turn. */
export function TheirStore({ board, hall }: { board: Clankers; hall: Hall }) {
  const { bind, table: { coming } } = usePlay<Clankers>();
  // What a card of theirs costs is paid as the crane takes it, and not when all it does has been seen.
  const paid = coming?.by === 'foe' && coming.board.active === 'foe' ? Math.min(board.foe.compute, coming.board.foe.compute) : board.foe.compute;
  const { s, phone } = hall, { foe } = board, x = phone ? 8 : hall.mid - 565 * hall.k, y = phone ? 48 : 102;
  return (
    <div className="clk-store" style={{ left: x * s, top: y * s, fontSize: Math.max(9.5, (phone ? 9.5 : 19) * s) }}>
      <span ref={bind('zone:foe.hand')} {...says(`Their hand: ${foe.hand_size}`, SAID.hand)}><Papers n={foe.hand_size} /></span>
      <span ref={bind('zone:foe.library')} style={{ position: 'relative' }} {...says(`Their deck: ${foe.library}`, SAID.deck.foe)}><Crate n={foe.library} few />{board.phase !== 'mulligan' && <Drawn left={foe.library} />}</span>
      {board.active === 'foe' && board.phase !== 'mulligan' && <TheirDial n={paid} />}
    </div>
  );
}

/** More than one card came out of a pile at once: how many, for a moment, over it. Each hand is filled up to six as its turn begins, and in every round players asked why three came (2026-12-29). */
export function Drawn({ left }: { left: number }) {
  const was = useRef(left), [many, setMany] = useState<{ n: number; nth: number } | null>(null);
  useLayoutEffect(() => {
    const n = was.current - left;
    was.current = left;
    if (n > 1 && n < 7) setMany((last) => ({ n, nth: (last?.nth ?? 0) + 1 }));
    else if (n < 0) setMany(null);
  }, [left]);
  useEffect(() => {
    if (!many) return;
    const timer = setTimeout(() => setMany(null), 1700);
    return () => clearTimeout(timer);
  }, [many]);
  return many && <span key={many.nth} className="clk-drawn" aria-hidden><Papers n={many.n} /></span>;
}

/** Ms for which what the crane takes out of their store hangs before their dial. */
const HIDES = 230;
/** Their compute: it runs down with a tick for each that is spent, and how much it was falls off it. */
function TheirDial({ n }: { n: number }) {
  const [shown, setShown] = useState(n), spent = useLoss(n), runs = useRef(false);
  useLayoutEffect(() => {
    if (shown === n) return void (runs.current = false);
    if (shown < n || still()) {
      if (shown > n) say('tick', { theirs: true, gain: 7, pan: -0.5 });
      return setShown(n);
    }
    const timer = setTimeout(() => {
      runs.current = true;
      setShown(shown - 1);
      say('tick', { theirs: true, gain: 7, pitch: Math.min(6, shown - n) - 3, pan: -0.5 });
    }, (runs.current ? 0 : HIDES) + Math.min(75, 420 / (shown - n)));
    return () => clearTimeout(timer);
  }, [shown, n]);
  return (
    <span className="clk-their-dial" {...says(`Their compute: ${n}`, SAID.compute.foe)} data-spends={spent.length ? '' : undefined}>
      <Sign kind="dial" n={shown} />
      {spent.map(({ n, nth }, i) => <Lost key={nth} n={n} up={i < spent.length - 1} small />)}
    </span>
  );
}

/** Programs that have been run: a few photographs pinned to the wall; all of them on a line when one is to be chosen. */
/** `taken`: one the crane has, to be run once more. */
export function Programs({ who, board, hall, taken }: { who: Who; board: Clankers; hall: Hall; taken?: string }) {
  const { asked, bind, table } = usePlay();
  const run = board[who].programs_run;
  const chosen = run.filter((id) => asked.spots.has(`thing:${id}`));
  const { s, phone } = hall;
  if (chosen.length) {
    return (
      <div className="clk-line" style={{ top: (hall.girder + (board.question ? 110 : phone ? 8 : -34)) * s }}>{/* over the heads of those at the back, unless a question hangs there */}
        {chosen.map((id) => (
          <Thing key={id} id={id} className="clk-pinned" data-asks={board.cards[id].asks_next ? 'next' : 'whole'} style={{ width: Math.max(74, (phone ? 74 : 132) * s), height: Math.max(82, (phone ? 82 : 142) * s), fontSize: Math.max(12, (phone ? 13 : 21) * s) }}>
            <Photo card={board.cards[id]} does />
            {board.cards[id].cost_again !== undefined && <Price n={board.cards[id].cost_again!} />}
          </Thing>
        ))}
      </div>
    );
  }
  // One that can be run again lies in the pile, however deep, until the machine that runs it is taken up.
  const again = new Set(table.moves.flatMap((m) => m.targets));
  const last = run.filter((id, i) => i >= run.length - 3 || again.has(id));
  const beside = board[who].machines.length > 0; // its sign hangs there
  const x = phone ? across(hall, who, 78) : across(hall, who, (beside ? 592 : 566) * hall.k), y = phone ? (who === 'you' ? 60 : beside ? 74 : 84) : who === 'you' ? 150 : 232;
  return (
    <div ref={bind(`zone:${who}.programs_run`)} className="clk-run" style={{ left: x * s, top: y * s, fontSize: (phone ? 0.36 : 1) * s }}>
      {last.map((id, i) => <span key={id} ref={bind(`thing:${id}`)} data-look={id} style={{ opacity: id === taken ? 0 : undefined, transform: `rotate(${(i % 3 - 1) * 7 + 2}deg) translate(${(i - (last.length - 1) / 2) * (last.length > 4 ? 6 : 12)}em, 0)` }}><Photo card={board.cards[id]} small /></span>)}
    </div>
  );
}

export const Photo = memo(function Photo({ card, small, does }: { card: Card; small?: boolean; /** What it does lies on the corner of the picture. */ does?: boolean }) {
  return <span className="clk-print" data-small={small ? '' : undefined}><Cutout card={card} />{does && <Does card={card} />}{!small && <b>{card.name}</b>}</span>;
});

/** The chalk on the floor: who goes at whom, and where what is left of it goes. */
export function Chalk({ hall, places, seen, cores, goes, comes }: {
  hall: Hall; places: Map<string, Spot>; seen: Foreseen; cores: Record<Who, { x: number; y: number }>;
  /** A robot of yours that is held and could be sent. */
  goes: string | null;
  /** One that has been sent, is held and can be called back. */
  comes: string | null;
}) {
  const { attack } = seen, { phone, s } = hall;
  const lines = useMemo(() => {
    const held = goes ? places.get(goes) : undefined;
    const way = held ? { d: `M${held.x - held.h * 0.45} ${held.y - (phone ? 10 : 26)}L${hall.mid - (phone ? 40 : 110)} ${held.y - (phone ? 10 : 26)}`, end: [hall.mid - (phone ? 40 : 110), held.y - (phone ? 10 : 26), 180] as [number, number, number] } : null, ways: { d: string; end: [number, number, number] }[] = way ? [way] : [];
    const back = comes ? places.get(comes) : undefined;
    if (back) {
      const from = back.x + back.h * 0.45, y = back.y - (phone ? 10 : 26), to = Math.min(from + (phone ? 70 : 230), hall.w - 20);
      ways.push({ d: `M${from} ${y}L${to} ${y}`, end: [to, y, 0] });
    }
    if (!attack) return ways;
    const to = attack.by === 'you' ? 'foe' : 'you', nut = cores[to], dir = attack.by === 'you' ? -1 : 1;
    // A crowd draws one line for all that nobody stops, from whoever of them stands nearest.
    const crowd = inPack(hall, attack) ? attack.lanes.filter((l) => l.through && !l.blocker).map((l) => ({ l, at: places.get(l.attacker) })).filter((o) => o.at)
      .sort((a, b) => b.at!.y - a.at!.y || (a.at!.x - b.at!.x) * -dir)[0]?.l : undefined;
    return [...ways, ...attack.lanes.flatMap((lane) => {
      const a = places.get(lane.attacker), b = lane.blocker ? places.get(lane.blocker) : undefined;
      if (!a) return [];
      const y = a.y - (phone ? 10 : 26), out: { d: string; end: [number, number, number] }[] = [];
      const from = a.x + dir * a.h * 0.4;
      if (b && (b.x - b.h * 0.42 * -dir - from) * dir > (phone ? 14 : 34)) {
        const x = b.x - dir * b.h * 0.42;
        out.push({ d: `M${from} ${y}L${x} ${y}`, end: [x, y, dir < 0 ? 180 : 0] });
      }
      if (lane.through && (b || !crowd || lane === crowd)) {
        const x0 = b ? b.x + dir * b.h * 0.45 : from, xm = nut.x - dir * (phone ? 22 : 70);
        const r = phone ? 34 : 88, turn = (xm - x0) * dir > 20 ? xm : x0 + dir * 20;
        const angle = Math.atan2(nut.y - y, nut.x - turn), x = nut.x - Math.cos(angle) * r, yy = nut.y - Math.sin(angle) * r;
        out.push({ d: `M${x0} ${y}L${turn} ${y}L${x} ${yy}`, end: [x, yy, (angle * 180) / Math.PI] });
      }
      return out;
    })];
  }, [attack, places, cores, phone, goes, comes, hall]);
  if (!lines.length) return null;
  const size = phone ? 7 : 16;
  return (
    <svg className="clk-chalk" viewBox={`0 0 ${hall.w} ${hall.h}`} style={{ width: hall.w * s, height: hall.h * s }} aria-hidden>
      {lines.map(({ d, end: [x, y, a] }, i) => (
        <g key={i} strokeWidth={phone ? 2.6 : 6}>
          <path d={d} strokeDasharray={phone ? '9 6' : '22 13'} />
          <path d={`M${-size} ${-size * 0.8}L0 0L${-size} ${size * 0.8}`} transform={`translate(${x} ${y}) rotate(${a})`} />
        </g>
      ))}
    </svg>
  );
}
