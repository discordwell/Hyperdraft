/** A Trader is a balloon on a rope: its Debt is the air in it. Under it stand its Attack, its Credit and its Health, and each can be touched. */
import { useLayoutEffect, useMemo, useRef, type CSSProperties, type MutableRefObject } from 'react';
import { say } from '../../audio';
import { MoveButton, Stat, Thing, usePlay } from '../../kit';
import { AimSign } from '../../kit/icons';
import { still } from '../../kit/motion';
import { standing } from '../../Log';
import { isUnsure, type Move } from '../../types';
import { sprite } from './art';
import { spray } from './bits';
import { comesMs, fillsMs, holdsBack, LOOKS_LEFT } from './blow';
import { callOf } from './calls';
import { cheer, outOfCard, shakes } from './Blows';
import type { Layout, Spot } from './layout';
import { plate } from './layout';
import { Doom, Drawn, Fitted, Sign, Slip, TapAgain } from './signs';
import type { Stood } from './Sky';
import { drawn, list, num, type Card, type FinanceBoard } from './types';

const mine = (moves: Move[], id: string, kind: string) => moves.filter((m) => m.kind === kind && m.source === id);

/** What a touch on a slip, or on the place for one, does; or why it does nothing. */
const slipDoes = ({ kind, x, why_not }: Move): string =>
  kind === 'borrow' ? `Room for Debt. Touch it to borrow ${x}: ${x} Cash now, and ${x} more Attack.`
    : why_not === null ? 'A Debt. Touch it to pay it back for 1 Cash.' : `A Debt. ${why_not}.`;

const placesOf = (card: Card, debt: number): number => Math.max(card.credit ?? 0, card.debt ?? 0, debt);

/** Its places for Debt. A red slip pays back one; one with a lock on it was taken this turn and says why it stays. An open
 *  place takes as much as fills it. But where a slip has been paid back this turn no touch borrows again: the next touch on
 *  the same spot would do the opposite. The pump still does. */
export function Credit({ id, card, debt, lay, room }: { id: string; card: Card; debt: number; lay: Layout; room: number }) {
  const { table, board, preview } = usePlay<FinanceBoard>();
  const { steps, step } = table;
  const paid = useMemo(() => standing(steps).some((s) => s.kind === 'repay' && s.by === 'you' && s.source === id && s.board.turn === step?.board.turn), [steps, step, id]);
  const moves = table.yours ? table.moves : [];
  const borrow = paid ? [] : mine(moves, id, 'borrow').filter((m) => m.why_not === null), repay = mine(moves, id, 'repay');
  const has = card.debt ?? 0, locked = card.debt_taken_this_turn ?? 0, old = has - locked;
  const places = placesOf(card, debt);
  if (!places) return null;
  const back = old ? repay.find((m) => m.x === 1) : undefined, not = locked ? repay.find((m) => m.x === old + 1) : undefined;
  const { slip: width, more } = plate(lay, room, places, debt);
  const box = { '--slip': `${width || (lay.phone ? 17 : lay.side ? 46 : 27) * lay.u}px` } as CSSProperties;
  const put = (move: Move | undefined, key: string | number, slip: JSX.Element) =>
    move ? <MoveButton key={key} move={move} twice={move.kind === 'repay'} className="fi-slip-button" says={slipDoes(move)}>{slip}</MoveButton> : <span key={key}>{slip}</span>;
  const will = num((preview?.board as FinanceBoard | undefined)?.cards[id]?.debt_taken_this_turn) ?? locked;
  if (!width) { // no room for each: one slip with the sum, and one with how many more it can take, whose place stays when there is no more. On a phone held sideways it is always so, the one
    // over the other and as large as Attack and Health: seven abreast had a 7 there of 7 px (2026-12-29)
    return (
      <span className="fi-credit" style={box}>
        {debt > 0 && put(back ?? not, 'debt', <Slip locked={will > 0 && will === debt}>{debt}</Slip>)}
        {more && put(borrow[0], 'more', <Slip open className={borrow.length ? 'fi-now' : places > debt ? '' : 'fi-full'}>{places - debt > (lay.side ? 0 : 1) ? places - debt : undefined}</Slip>)}
      </span>
    );
  }
  const goes = Math.max(0, has - debt), left = old - Math.min(old, goes); // what goes takes the old ones first
  return (
    <span className="fi-credit" style={box} data-who={board.you.floor.includes(id) ? 'you' : 'foe'}>
      {Array.from({ length: places }, (_, i) => {
        if (i < old) return put(back, i, <Slip open={i >= left} className={i < left ? '' : 'fi-going'} />);
        if (i < has) return put(not, i, i < has - (goes - old + left) ? <Slip locked /> : <Slip open className="fi-going" />);
        const move = borrow.find((m) => m.x === i - has + 1), red = i < debt;
        return put(move, i, <Slip open={!red} locked={red && will > locked} className={red ? 'fi-coming' : move ? 'fi-now' : ''} />);
      })}
    </span>
  );
}

/** A Trader that blocks is there after this long (`data-fights` in finance.css). */
export const SWINGS_MS = 360;
const LANDS = 300, COMES = 140; // ms: it stands on its weight by then, one laid down by a hand and one that nobody carries
/** One that comes: limp and small until its weight stands on the street (the frame says when, `t-lands`), and then the air goes in until
 *  the rope is taut. A dear one is larger, takes longer and shakes the street. `stood`: who was there before; one that burst
 *  and starts over comes like any other. */
function useComing(id: string, ghost: boolean, draw: string | undefined, cost: number, u: number, stood: MutableRefObject<Map<string, Stood>>) {
  const own = useRef<HTMLElement | null>(null);
  const { table, landed } = usePlay<FinanceBoard>();
  useLayoutEffect(() => {
    const it = own.current?.closest<HTMLElement>('.fi-trader'), street = it?.closest<HTMLElement>('.fi');
    if (ghost || !it || !street || (stood.current.has(id) && !stood.current.get(id)!.gone) || street.dataset.open === undefined || table.lookingBack) return;
    const nth = Math.max(0, list(table.beat?.comes).indexOf(id)); // several who come at once come down one after another
    const heavy = cost >= 5 ? 2 : cost >= 3 ? 1 : 0, come = table.beat?.kind === 'come' ? table.beatMs : Infinity, ms = fillsMs(cost) * Math.max(0.5, Math.min(1, come / comesMs(cost) + 0.12)), pan = it.offsetLeft / (street.offsetWidth || 1) - 0.4, theirs = it.dataset.who === 'foe';
    const first = table.beat?.kind === 'come' && table.coming?.source !== id ? COMES + nth * 80 : LANDS, low = Math.min(26 * u, it.offsetHeight * 0.13); // a small one would sink behind its numbers
    const air = it.querySelector<HTMLElement>('.fi-air'), body = it.querySelector<HTMLElement>('.fi-body'), shade = own.current!, moves = !still() && typeof it.animate === 'function';
    // It goes on from the balloon the pointer carried, as large as that was: `.62` of it, over its foot.
    const carried = landed.current?.id === id ? document.querySelector('.t-held .fi-waiting-air')?.getBoundingClientRect() : undefined, to = it.getBoundingClientRect();
    if (carried?.width) landed.current = { id, rect: new DOMRect(carried.left + (carried.width - to.width) / 2, carried.top + carried.height / 2 - to.height * 0.69, to.width, to.height) };
    const large = carried?.width ? Math.max(0.62, Math.min(1, carried.height / (it.offsetHeight * 0.88 || 1))) : 0.62; // as large as he was in the hand that let him go
    const waits = moves ? [
      air?.animate([{ scale: String(large), rotate: '-7deg' }, { scale: '.62 .56', rotate: '0deg', offset: 0.6 }, { scale: '.66 .46', rotate: '6deg' }], { duration: first, fill: 'forwards' }),
      body?.animate([{ translate: '0 0' }, { translate: `0 ${low * 0.3}px`, offset: 0.6 }, { translate: `0 ${low}px` }], { duration: first, fill: 'forwards' }),
      it.querySelector('.fi-row')?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: first, fill: 'forwards' }),
      shade.animate([{ scale: '.3', opacity: 0 }, { scale: '.5', opacity: 0.6 }], { duration: first, fill: 'forwards' }),
    ] : [];
    if (moves) it.dataset.fresh = ''; // in its full colours until it is up
    const signs = it.querySelector<HTMLElement>('.fi-signs');
    if (moves && signs) waits.push(signs.animate([{ opacity: 0 }, { opacity: 0 }], { duration: first, fill: 'forwards' }));
    const lands = () => {
      it.removeEventListener('t-lands', lands);
      clearTimeout(timer);
      say('down', { gain: heavy * 3 - 3, pan, theirs });
      say((['airs', 'airm', 'airl'] as const)[heavy], { after: 0.03, pan, theirs });
      const call = nth ? null : callOf(draw); // of three Lemmings the first speaks
      if (call) say(call.voice, { after: moves ? ms * 0.55 / 1000 : 0.12, pan, theirs, pitch: call.pitch });
      for (const wait of waits) wait?.cancel();
      signed(it, [...it.querySelectorAll<HTMLElement>('.fi-sign')], moves ? ms * 0.6 : 0, pan, theirs);
      if (!moves) return;
      setTimeout(() => delete it.dataset.fresh, ms);
      air?.animate([
        { scale: '.68 .42', rotate: '5deg', easing: 'cubic-bezier(.3,.2,.4,1)' }, { scale: '1.12 1.02', rotate: '-2deg', offset: 0.62, easing: 'ease-in-out' },
        { scale: '.965 1.04', rotate: '1deg', offset: 0.82, easing: 'ease-in-out' }, { scale: '1', rotate: '0deg' },
      ], { duration: ms });
      body?.animate([{ translate: `0 ${low}px`, easing: 'cubic-bezier(.3,0,.3,1)' }, { translate: `0 ${-(8 + 5 * heavy) * u}px`, offset: 0.68, easing: 'ease-in-out' }, { translate: '0 0' }], { duration: ms });
      shade.animate([{ scale: '.5', opacity: 0.6 }, { scale: '1', opacity: 1 }], { duration: ms });
      const box = street.querySelector<HTMLElement>('.fi-coins'), foot = { x: it.offsetLeft + it.offsetWidth / 2, y: it.offsetTop + it.offsetHeight - 10 * u };
      for (const side of [-1, 1]) spray(box, 'dust', { ...foot, dx: side, dy: -0.15, spread: 0.35, n: 2 + heavy * 2, size: (26 + heavy * 12) * u, speed: (190 + heavy * 110) * u, ms: 460 });
      if (heavy < 2) return;
      shakes(street, 0, 1, 5 * u, 0);
      cheer(street, ms * 0.45, 1);
    };
    const timer = setTimeout(lands, moves ? first : 0);
    it.addEventListener('t-lands', lands);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, ghost]);
  return own;
}

/** A sign that a Trader gets says from then on what it may do, or may not: it is stamped on the middle of it, large, and then goes to its place. */
function signed(it: HTMLElement, signs: HTMLElement[], wait: number, pan: number, theirs: boolean) {
  const b = it.querySelector('.fi-body')?.getBoundingClientRect();
  signs.forEach((sign, i) => {
    say('tag', { after: (wait + (still() ? 0 : 110) + i * 90) / 1000, pan, theirs });
    const a = sign.getBoundingClientRect();
    if (still() || !a.width || !b?.width || typeof sign.animate !== 'function') return;
    const large = Math.min(3.4, b.width * 0.62 / a.width / signs.length), beside = (i - (signs.length - 1) / 2) * a.width * large * 1.05;
    const there = `${b.left + b.width / 2 + beside - a.left - a.width / 2}px ${b.top + b.height * 0.46 - a.top - a.height / 2}px`;
    sign.animate([
      { translate: there, scale: String(large * 1.9), opacity: 0, easing: 'cubic-bezier(.5,0,.9,.6)' }, { translate: there, scale: `${large * 1.08} ${large * 0.88}`, opacity: 1, offset: 0.18 }, { translate: there, scale: String(large), opacity: 1, offset: 0.27 },
      { translate: there, scale: String(large), opacity: 1, offset: 0.64, easing: 'cubic-bezier(.5,0,.6,1)' }, { translate: '0 0', scale: '.9', offset: 0.9 }, { translate: '0 0', scale: '1' },
    ], { duration: 610, delay: wait + i * 90, fill: 'backwards' });
  });
}

/** What changes for one that stands there. A sign it gets is stamped on it; who may not block draws in his head. And who could not attack, and now can, is seen to wake: by
 *  the clock that rings in his ear he is shaken, jumps up and shakes himself; by what he has put on he only jumps. */
function useChanges(own: MutableRefObject<HTMLElement | null>, air: MutableRefObject<HTMLSpanElement | null>, id: string, ghost: boolean, signs: string[], rest: boolean, awake: boolean, u: number) {
  const { table } = usePlay<FinanceBoard>(), was = useRef<{ signs: string[]; rest: boolean } | null>(null), rings = table.beat?.kind === 'wake' && list(table.beat.targets).includes(id);
  useLayoutEffect(() => {
    if (table.lookingBack) return;
    const it = own.current?.closest<HTMLElement>('.fi-trader'), before = was.current;
    was.current = ghost ? null : { signs, rest };
    if (ghost || !before || !it) return;
    const pan = it.offsetLeft / (it.closest<HTMLElement>('.fi')?.offsetWidth || 1) - 0.4, theirs = it.dataset.who === 'foe', moves = !still() && typeof air.current?.animate === 'function';
    const gets = signs.flatMap((k, i) => (before.signs.includes(k) ? [] : [{ k, sign: it.querySelectorAll<HTMLElement>('.fi-sign')[i] }]));
    signed(it, gets.map(({ sign }) => sign), 0, pan, theirs);
    if (moves && gets.some(({ k }) => k === 'no_block')) {
      air.current!.animate([{ scale: '1' }, { scale: '1.08 .86', offset: 0.22, easing: 'ease-out' }, { scale: '.94 .93', translate: '0 4%', offset: 0.42 }, { scale: '.94 .93', translate: '0 4%', offset: 0.68, easing: 'ease-in-out' }, { scale: '1.02', offset: 0.88 }, { scale: '1' }], { duration: 610 });
    }
    if (!rings && !(before.rest && !rest && awake)) return;
    const jolts = rings ? 6 : 0, up = jolts * 38, all = up + 460, at = (ms: number) => (up + ms) / all;
    if (rings) say('alarm', { pan, theirs });
    say('lift', { after: moves ? up / 1000 : 0, pan, theirs, gain: 2 });
    say('bump', { after: moves ? (up + 300) / 1000 : 0, pan, theirs, gain: -3 });
    if (!moves) return;
    air.current!.animate([
      { scale: '1', rotate: '0deg' }, ...Array.from({ length: jolts }, (_, i): Keyframe => ({ scale: '1.07 .93', rotate: `${i % 2 ? 5 : -5}deg`, offset: 38 * (i + 0.6) / all })),
      { scale: '1.14 .82', rotate: '0deg', offset: at(20), easing: 'ease-out' }, { scale: '.9 1.15', rotate: '-13deg', offset: at(110) }, { scale: '.94 1.08', rotate: '13deg', offset: at(175) }, { scale: '.97 1.04', rotate: '-10deg', offset: at(235) },
      { scale: '1.13 .85', rotate: '4deg', offset: at(300) }, { scale: '.97 1.04', rotate: '-2deg', offset: at(385) }, { scale: '1', rotate: '0deg' },
    ], { duration: all });
    it.querySelector('.fi-body')?.animate([{ translate: '0 0' }, { translate: '0 0', offset: at(20), easing: 'cubic-bezier(.2,.6,.4,1)' }, { translate: `0 ${-46 * u}px`, offset: at(160), easing: 'cubic-bezier(.6,0,.8,.4)' }, { translate: '0 0', offset: at(295) }, { translate: '0 0' }], { duration: all });
    it.querySelector('.fi-pin')?.animate([{ scale: '1' }, { scale: '1', offset: at(290) }, { scale: '1.4', offset: at(360), easing: 'ease-in-out' }, { scale: '1' }], { duration: all });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, ghost, signs.join(), rest, rings]);
}

/** What it wears. Put on, it comes out of the card that is held up, or down on it from a little above. `going`: what the hand holds over it would cost it this. */
function Worn({ name, draw, style, fresh, going }: { name: string; draw: string; style: CSSProperties; fresh: boolean; going: boolean }) {
  const { table } = usePlay<FinanceBoard>(), own = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const it = own.current, r = it?.getBoundingClientRect();
    if (!fresh || !it || !r?.width || still() || table.lookingBack || typeof it.animate !== 'function') return;
    const from = outOfCard(draw), x = from ? from.left + from.width / 2 - r.left - r.width / 2 : 0, y = from ? from.top + from.height / 2 - r.top - r.height / 2 : -r.height * 0.9;
    const large = from ? Math.min(from.width / r.width, from.height / r.height) : 1.7, ms = from ? 420 : 240, set = 0.74;
    it.animate([
      { translate: `${x}px ${y}px`, scale: String(large), easing: 'cubic-bezier(.4,0,.8,.6)' }, { translate: '0 0', scale: '1.12 .84', offset: set, easing: 'ease-out' }, { translate: '0 0', scale: '.95 1.08', offset: 0.8 }, { translate: '0 0', scale: '1' },
    ], { duration: ms });
    it.closest('.fi-body')?.animate([{ translate: '0 0' }, { translate: '0 5px', offset: 0.3 }, { translate: '0 0' }], { duration: 260, delay: ms * set, easing: 'ease-out' });
    say('bump', { after: ms * set / 1000, gain: -2 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <span ref={own} className="fi-gear" data-going={going ? '' : undefined} style={style} title={name}><Fitted name={draw} /></span>;
}

/** One that blocks swings over to the one it blocks: it leans back as the string pulls it, comes in against him and is still. */
/** He turns round: his air is pressed together a little, never thinner than two thirds, and in the narrowest moment he looks the other way (`.fi-body` in finance.css). */
function useTurn(air: MutableRefObject<HTMLSpanElement | null>, turned: boolean) {
  const { table } = usePlay<FinanceBoard>(), was = useRef(turned);
  useLayoutEffect(() => {
    if (was.current === turned) return;
    was.current = turned;
    if (still() || table.lookingBack || typeof air.current?.animate !== 'function') return;
    air.current.animate([{ scale: '1', easing: 'ease-in' }, { scale: '.68 1.08', offset: 0.42 }, { scale: '.68 1.08', offset: 0.5, easing: 'ease-out' }, { scale: '1.05 .97', offset: 0.8 }, { scale: '1' }], { duration: 230 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turned]);
}
function useSwing(air: MutableRefObject<HTMLSpanElement | null>, blocks: boolean, to: 1 | -1) {
  const { table } = usePlay<FinanceBoard>(), was = useRef(blocks);
  useLayoutEffect(() => {
    const comes = blocks && !was.current;
    was.current = blocks;
    if (!comes || still() || table.lookingBack || typeof air.current?.animate !== 'function') return;
    air.current.animate([
      { rotate: '0deg', scale: '1', translate: '0 0', easing: 'ease-out' }, { rotate: `${-15 * to}deg`, scale: '.96 1.05', translate: '0 -7%', offset: 0.36, easing: 'ease-in' }, { rotate: `${9 * to}deg`, scale: '.9 1.07', translate: '0 0', offset: 0.68, easing: 'ease-out' },
      { rotate: `${-4 * to}deg`, scale: '1.04 .98', offset: 0.85 }, { rotate: '0deg', scale: '1', translate: '0 0' },
    ], { duration: SWINGS_MS / 0.72 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocks]);
}

/** `goes`: it is on its way into the attack (true) or home (false), and the board does not say so yet. */
export function Trader({ id, ghost, spot, lay, z, stood, goes }: { id: string; ghost: boolean; spot: Spot; lay: Layout; z: number; stood: MutableRefObject<Map<string, Stood>>; goes?: boolean }) {
  const play = usePlay<FinanceBoard>(), { board, table, preview, card: find } = play;
  const card = drawn(find(id));
  const own = useComing(id, ghost || !card, card?.draw, card?.cost ?? 1, lay.u, stood), air = useRef<HTMLSpanElement>(null);
  const comes = spot.fights === undefined ? null : spot.fights === -1 ? 'you' : 'foe', who = card?.side === 'foe' ? 'foe' : 'you'; // whose attack it is, once somebody blocks
  useSwing(air, comes !== null && comes !== who, who === 'you' || !LOOKS_LEFT.test(card?.draw ?? '') ? 1 : -1);
  const then = preview?.board as FinanceBoard | undefined;
  const attack = then?.attack === undefined || isUnsure(then.attack) ? board.attack : then.attack;
  const lined = goes ?? (!!attack && list(attack.line).includes(id));
  const turned = !!card && who === 'foe' && (lined || comes !== null) && !LOOKS_LEFT.test(card.draw); // theirs come from the right
  useTurn(air, turned);
  const rest = !!card && !lined && !table.over && !!(card.spent || (card.just_came && board.active === who && !card.can_attack)) && !ghost;
  const signs = [...(card?.keywords ?? []), ...(card?.cannot_block_this_turn ? ['no_block'] : []), ...(card?.dies_at_end_of_turn ? ['one_day'] : [])];
  useChanges(own, air, id, ghost || !card, signs, rest, !!card?.just_came && !!card.can_attack, lay.u); // who has just come and may attack all the same
  if (!card) return null;
  const { phone, side, u } = lay;
  /** While a card of theirs is read, whoever it is for is marked: that stood only in the small line at the top (2026-12-29). */
  const meant = !ghost && !table.beat && !!table.shows && table.coming?.by === 'foe' && table.coming.source !== id && table.coming.targets.includes(id);
  const debt = num(then?.cards[id]?.debt) ?? card.debt ?? 0;
  const doomed = !table.beat && !play.sent && !!attack?.as_it_stands && list(attack.as_it_stands.die).includes(id);
  const left = then?.cards[id]?.gear, saved = Array.isArray(left) && left.length < (card.gear ?? []).length; // it would die, and its insurance goes instead: without a word one had to guess why no star stood over it (2026-12-24)
  const s = sprite(card.draw, debt), empty = sprite(card.draw);     // it swells about its own middle
  const grown = Math.max(0, (card.attack ?? 0) - (card.debt ?? 0) - (card.printed_attack ?? card.attack ?? 0)) + Math.max(0, (card.health ?? 0) - (card.printed_health ?? card.health ?? 0)); // by whatever it has taken in
  const scale = Math.min(spot.scale * (1 + 0.035 * Math.min(8, debt)) * (1 + 0.03 * Math.min(8, grown)), spot.most / s.h, phone ? 2 * (Math.min(spot.x, lay.W - spot.x) - 3 * u) / s.w : Infinity); // on a phone it never swells past the edge
  const w = s.w * scale, h = s.h * scale;
  const foot = (phone ? 14 : side ? 30 : 26) * u;
  const edge = who === 'foe' ? spot.x : lay.W - spot.x, kept = phone && (lined || comes !== null) ? Math.max(0, w * 0.56 + h * 0.1 + 3 * u - edge) * (who === 'foe' ? 1 : -1) : 0; // leaning forward it would put its head out of the window
  const step = (spot.fights ?? (!lined ? 0 : who === 'you' ? -1 : 1)) * (phone ? 16 : side ? 40 : 34) * u; // clearly out of the row
  const go = table.yours ? table.moves.find((m) => (m.kind === 'send' || m.kind === 'back') && m.source === id && m.why_not === null) : undefined;
  const wide = Math.max(w * 0.86, Math.min(spot.room * 0.92, (phone ? 70 : 150) * u));
  const { scale: fits } = plate(lay, spot.room, placesOf(card, debt), debt);
  const pin = <><Fitted name="pin" /><Stat of={`${id}.attack`} held={holdsBack(table)} label="Attack" /></>;
  return (
    <Thing
      id={id} ghost={ghost} className="fi-trader" data-who={who} data-lined={lined ? '' : undefined} data-fights={comes === null ? undefined : comes === who ? 'attacks' : 'blocks'} data-turned={turned ? '' : undefined} data-rest={!rest ? undefined : card.just_came && !card.spent ? 'new' : ''}
      data-goes={table.beat?.kind === 'hurt' && list(table.beat.goes).includes(id) ? '' : undefined}
      data-cut={list(table.beat?.cuts).includes(id) ? '' : undefined}
      data-does={list(table.beat?.doers).includes(id) ? '' : undefined}
      data-weighed={play.hold?.source === id ? '' : undefined /* how much he borrows is asked beside him, not on him */}
      data-leap={table.beat?.taken === id ? Math.round(170 * u) : undefined}
      label={`${card.called ?? card.name}, ${card.attack} Attack, ${card.health} Health, ${debt} Debt`}
      style={{ left: phone ? Math.max(3 * u, Math.min(lay.W - wide - 3 * u, spot.x - wide / 2)) : spot.x - wide / 2, top: spot.y + step - h, width: wide, height: h + foot, '--z': z, '--h': `${h}px`, '--rope': `${who === 'you' ? lay.ledge - spot.y - step + h * 0.2 : 230 * u}px` } as CSSProperties}
    >
      <i className="fi-shade" ref={own} />
      <i className="fi-rope" />
      <i className="fi-hit" />
      <span className="fi-body" style={{ translate: kept ? `${kept}px 0` : undefined, '--sway': `${-0.25 * (Number(id.replace(/\D/g, '')) * 7 % 19)}s` } as CSSProperties}>
        <span ref={air} className="fi-air"><Drawn name={card.draw} debt={debt} scale={scale} style={{ left: wide / 2 + (empty.x - empty.w / 2 - s.x) * scale, top: 0 }} /></span>
        {(card.gear ?? []).slice(0, 4).map((g, i) => (
          <Worn key={i} name={g.name} draw={g.draw} style={{ right: `${-4 + i * 20}%`, top: `${-6 + (i % 2) * 12}%` }} fresh={!ghost && stood.current.has(id)} going={saved && !left.some((one) => one.name === g.name)} />
        ))}
      </span>
      {signs.length > 0 && <span className="fi-signs">{signs.map((k) => <Sign key={k} of={k} saves={saved && k === 'insured'} />)}</span>}
      <span className="fi-row" style={{ scale: fits < 1 ? String(fits) : undefined }}>
        {go ? <MoveButton move={go} className="fi-pin">{pin}</MoveButton> : <span className="fi-pin">{pin}</span>}
        <Credit id={id} card={card} debt={debt} lay={lay} room={spot.room} />
        <span className="fi-patch"><Stat of={`${id}.health`} held={holdsBack(table)} label="Health" /></span>
      </span>
      {meant && <i className="fi-meant" aria-hidden><AimSign /></i>}
      {doomed && <Doom className="fi-doomed" says="It dies in this fight, as it stands now." />}
      <span className="fi-name">{card.name}</span>
      <TapAgain at={`thing:${id}`} />
    </Thing>
  );
}
