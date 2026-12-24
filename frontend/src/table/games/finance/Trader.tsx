/** A Trader is a balloon on a rope: its Debt is the air in it. Under it stand its Attack, its Credit and its Health, and each can be touched. */
import { useLayoutEffect, useMemo, useRef, type CSSProperties, type MutableRefObject } from 'react';
import { say } from '../../audio';
import { MoveButton, Stat, Thing, usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { standing } from '../../Log';
import { isUnsure, type Move } from '../../types';
import { sprite } from './art';
import { spray } from './bits';
import { comesMs, fillsMs, holdsBack } from './blow';
import { cheer, outOfCard, shakes } from './Blows';
import type { Layout, Spot } from './layout';
import { plate } from './layout';
import { Drawn, Fitted, Sign, Slip, Star } from './signs';
import type { Stood } from './Sky';
import { drawn, list, num, type Card, type FinanceBoard } from './types';

const mine = (moves: Move[], id: string, kind: string) => moves.filter((m) => m.kind === kind && m.source === id);

/** What a touch on a slip, or on the place for one, does; or why it does nothing. */
export const slipDoes = ({ kind, x, why_not }: Move): string =>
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
  const box = { '--slip': `${width || (lay.phone ? 17 : 27) * lay.u}px` } as CSSProperties;
  const put = (move: Move | undefined, key: string | number, slip: JSX.Element) =>
    move ? <MoveButton key={key} move={move} className="fi-slip-button" says={slipDoes(move)}>{slip}</MoveButton> : <span key={key}>{slip}</span>;
  const will = num((preview?.board as FinanceBoard | undefined)?.cards[id]?.debt_taken_this_turn) ?? locked;
  if (!width) { // no room for each: one slip with the sum, and one more to take, whose place stays when there is no more
    return (
      <span className="fi-credit" style={box}>
        {debt > 0 && put(back ?? not, 'debt', <Slip locked={will > 0 && will === debt}>{debt}</Slip>)}
        {more && put(borrow[0], 'more', <Slip open className={borrow.length ? 'fi-now' : debt ? 'fi-full' : ''} />)}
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

/** All others are painted looking to the right. */
const LOOKS_LEFT = /^(hedgehog|bear-cub)$/;
/** A Trader that blocks is there after this long (`data-fights` in finance.css). */
export const SWINGS_MS = 360;
const LANDS = 300, COMES = 140; // ms: it stands on its weight by then, one laid down by a hand and one that nobody carries
/** One that comes: limp and small until its weight stands on the street (the frame says when, `t-lands`), and then the air goes in until
 *  the rope is taut. A dear one is larger, takes longer and shakes the street. `stood`: who was there before; one that burst
 *  and starts over comes like any other. */
function useComing(id: string, ghost: boolean, cost: number, u: number, stood: MutableRefObject<Map<string, Stood>>) {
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
    const waits = moves ? [
      air?.animate([{ scale: '.62', rotate: '-7deg' }, { scale: '.62 .56', rotate: '0deg', offset: 0.6 }, { scale: '.66 .46', rotate: '6deg' }], { duration: first, fill: 'forwards' }), // as large as it was in the hand
      body?.animate([{ translate: '0 0' }, { translate: `0 ${low * 0.3}px`, offset: 0.6 }, { translate: `0 ${low}px` }], { duration: first, fill: 'forwards' }),
      it.querySelector('.fi-row')?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: first, fill: 'forwards' }),
      shade.animate([{ scale: '.3', opacity: 0 }, { scale: '.5', opacity: 0.6 }], { duration: first, fill: 'forwards' }),
    ] : [];
    if (moves) it.dataset.fresh = ''; // in its full colours until it is up
    const lands = () => {
      it.removeEventListener('t-lands', lands);
      clearTimeout(timer);
      say('down', { gain: heavy * 3 - 3, pan, theirs });
      say((['airs', 'airm', 'airl'] as const)[heavy], { after: 0.03, pan, theirs });
      for (const wait of waits) wait?.cancel();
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

/** What it wears. Put on, it comes out of the card that is held up, or down on it from a little above. */
function Worn({ name, draw, style, fresh }: { name: string; draw: string; style: CSSProperties; fresh: boolean }) {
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
  return <span ref={own} className="fi-gear" style={style} title={name}><Fitted name={draw} /></span>;
}

/** One that blocks swings over to the one it blocks: it leans back as the string pulls it, comes in against him and is still. */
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

/** `along`: the stroke that holds another one has taken it, and it goes with him. */
export function Trader({ id, ghost, spot, lay, z, stood, along = false }: { id: string; ghost: boolean; spot: Spot; lay: Layout; z: number; stood: MutableRefObject<Map<string, Stood>>; along?: boolean }) {
  const { board, table, preview, card: find } = usePlay<FinanceBoard>();
  const card = drawn(find(id));
  const own = useComing(id, ghost || !card, card?.cost ?? 1, lay.u, stood), air = useRef<HTMLSpanElement>(null);
  const comes = spot.fights === undefined ? null : spot.fights === -1 ? 'you' : 'foe', who = card?.side === 'foe' ? 'foe' : 'you'; // whose attack it is, once somebody blocks
  useSwing(air, comes !== null && comes !== who, who === 'you' || !LOOKS_LEFT.test(card?.draw ?? '') ? 1 : -1);
  if (!card) return null;
  const { phone, u } = lay;
  const then = preview?.board as FinanceBoard | undefined;
  const debt = num(then?.cards[id]?.debt) ?? card.debt ?? 0;
  const attack = then?.attack === undefined || isUnsure(then.attack) ? board.attack : then.attack;
  const lined = along || (!!attack && list(attack.line).includes(id));
  const active = board.active === who;
  const rest = !lined && !table.over && (card.spent || (card.just_came && active && !card.can_attack)) && !ghost;
  const doomed = !!attack?.as_it_stands && list(attack.as_it_stands.die).includes(id);
  const s = sprite(card.draw, debt), empty = sprite(card.draw);     // it swells about its own middle
  const grown = Math.max(0, (card.attack ?? 0) - (card.debt ?? 0) - (card.printed_attack ?? card.attack ?? 0)) + Math.max(0, (card.health ?? 0) - (card.printed_health ?? card.health ?? 0)); // by whatever it has taken in
  const scale = Math.min(spot.scale * (1 + 0.035 * Math.min(8, debt)) * (1 + 0.03 * Math.min(8, grown)), spot.most / s.h, phone ? 2 * (Math.min(spot.x, lay.W - spot.x) - 3 * u) / s.w : Infinity); // on a phone it never swells past the edge
  const w = s.w * scale, h = s.h * scale;
  const foot = (phone ? 14 : 26) * u;
  const turned = who === 'foe' && (lined || comes !== null) && !LOOKS_LEFT.test(card.draw); // theirs come from the right
  const edge = who === 'foe' ? spot.x : lay.W - spot.x, kept = phone && (lined || comes !== null) ? Math.max(0, w * 0.56 + h * 0.1 + 3 * u - edge) * (who === 'foe' ? 1 : -1) : 0; // leaning forward it would put its head out of the window
  const step = (spot.fights ?? (!lined ? 0 : who === 'you' ? -1 : 1)) * (phone ? 16 : 24) * u;
  const go = table.yours ? table.moves.find((m) => (m.kind === 'send' || m.kind === 'back') && m.source === id && m.why_not === null) : undefined;
  const wide = Math.max(w * 0.86, Math.min(spot.room * 0.92, (phone ? 70 : 150) * u));
  const { scale: fits } = plate(lay, spot.room, placesOf(card, debt), debt);
  const pin = <><Fitted name="pin" /><Stat of={`${id}.attack`} held={holdsBack(table)} label="Attack" /></>;
  const signs = [...(card.keywords ?? []), ...(card.cannot_block_this_turn ? ['no_block'] : []), ...(card.dies_at_end_of_turn ? ['one_day'] : [])];
  return (
    <Thing
      id={id} ghost={ghost} className="fi-trader" data-who={who} data-lined={lined ? '' : undefined} data-fights={comes === null ? undefined : comes === who ? 'attacks' : 'blocks'} data-turned={turned ? '' : undefined} data-rest={!rest ? undefined : card.just_came && !card.spent ? 'new' : ''}
      data-goes={table.beat?.kind === 'hurt' && list(table.beat.goes).includes(id) ? '' : undefined}
      data-does={list(table.beat?.doers).includes(id) ? '' : undefined}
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
          <Worn key={i} name={g.name} draw={g.draw} style={{ right: `${-4 + i * 20}%`, top: `${-6 + (i % 2) * 12}%` }} fresh={!ghost && stood.current.has(id)} />
        ))}
      </span>
      {signs.length > 0 && <span className="fi-signs">{signs.map((k) => <Sign key={k} of={k} />)}</span>}
      <span className="fi-row" style={{ scale: fits < 1 ? String(fits) : undefined }}>
        {go ? <MoveButton move={go} className="fi-pin">{pin}</MoveButton> : <span className="fi-pin">{pin}</span>}
        <Credit id={id} card={card} debt={debt} lay={lay} room={spot.room} />
        <span className="fi-patch"><Stat of={`${id}.health`} held={holdsBack(table)} label="Health" /></span>
      </span>
      {doomed && <Star className="fi-doomed" says="It dies in this fight, as it stands now." />}
      <span className="fi-name">{card.name}</span>
    </Thing>
  );
}
