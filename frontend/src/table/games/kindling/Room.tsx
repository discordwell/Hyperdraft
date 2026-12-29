/** The room at night: the wall and the cloth, lit by the candles that still burn, and the picture of the place on the wall. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Painting, Thing, usePlay } from '../../kit';
import { TABLE } from '../../kit/acting';
import type { Who } from '../../types';
import deskDusk from './room/desk.dusk.webp';
import deskMine from './room/desk.mine.webp';
import deskTheirs from './room/desk.theirs.webp';
import phoneDusk from './room/phone.dusk.webp';
import phoneMine from './room/phone.mine.webp';
import phoneTheirs from './room/phone.theirs.webp';
import { at, u, usePlan } from './layout';
import { Candle, Flame, Wisp } from './signs';
import { MOST_CANDLES, known, type KinBoard } from './types';

/** The room of a match, to be there when the match begins. */
export const roomFor = (wide: boolean) => (wide ? [deskDusk, deskMine, deskTheirs] : [phoneDusk, phoneMine, phoneTheirs]);
const glow = (candles: number) => (candles > 0 ? 0.14 + (0.86 * Math.min(candles, MOST_CANDLES)) / MOST_CANDLES : 0);

export function Room({ board }: { board: KinBoard }) {
  const plan = usePlan();
  const [dusk, mine, theirs] = roomFor(plan.wide);
  // It comes out of the dark once its light can be drawn, and not in one blink.
  const own = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false);
  useEffect(() => {
    let live = true;
    const all = [...(own.current?.querySelectorAll('img') ?? [])];
    const light = () => live && setLit(true);
    void Promise.all(all.map((i) => i.decode?.().catch(() => {}))).then(light);
    const anyway = setTimeout(light, 900);
    return () => { live = false; clearTimeout(anyway); };
  }, []);
  return (
    <div ref={own} className="kin-walls" aria-hidden>
      <img src={dusk} alt="" draggable={false} />
      <div className="kin-glow"><img src={mine} alt="" draggable={false} style={{ opacity: lit ? glow(board.you.candles) : 0 }} /></div>
      <div className="kin-glow" data-who="foe"><img src={theirs} alt="" draggable={false} style={{ opacity: lit ? glow(board.foe.candles) : 0 }} /></div>
    </div>
  );
}

/** Six candles a side. One that a previewed move would put out gutters; one that is out smokes. */
export function Candles({ who, board }: { who: Who; board: KinBoard }) {
  const plan = usePlan();
  const { preview, bind } = usePlay<KinBoard>();
  const half = plan.half[who];
  const now = board[who].candles;
  const then = known((preview?.board as KinBoard | undefined)?.[who].candles) ?? now;
  const [whose, they] = who === 'you' ? ['your', 'you'] : ['their', 'they'];
  return (
    <div className="kin-candles" data-who={who} ref={bind(`kin:candles:${who}`)} role="img" aria-label={`${who === 'you' ? 'Your' : 'Their'} candles: ${now} of ${MOST_CANDLES} burn`}
      data-say={`${now} of ${whose} ${MOST_CANDLES} candles ${now === 1 ? 'burns' : 'burn'}. When a creature of ${whose}s falls, a small one puts out 1, a grown one 2, a vast one 3. At none ${they} have lost.`}>
      {half.candles.map((h, i) => {
        // The one at the edge goes first, and the one nearest the middle last.
        const n = MOST_CANDLES - 1 - i;
        const state = n < Math.min(now, then) ? 'burns' : n < now ? 'goes' : n < then ? 'comes' : 'out';
        return (
          <span key={i} className="kin-candle" data-state={state} data-n={n} ref={bind(`kin:candle:${who}:${n}`)}
            style={{ ...at(plan, half.candle(i)), width: u(plan.wax * 2), height: u(h + plan.wax), '--i': i } as CSSProperties}>
            <Candle h={h} w={plan.wax} i={i} cold={who === 'foe'} />
            <i className="kin-halo" />
            <Flame />
            {state === 'out' && <Wisp />}
          </span>
        );
      })}
    </div>
  );
}

/** No candle of that side burns: its half of the room is dark, with all that stands there. While the last flame still stands (`lastFlames` in
 * Fx.tsx) there is a hole in the dark round it, `--kin-lit` wide. */
export function Night({ who }: { who: Who }) {
  const plan = usePlan(), half = plan.half[who], last = MOST_CANDLES - 1;
  const [x, y] = half.candle(last), { left, top } = at(plan, [x, y]);
  return <i className="kin-night" data-who={who} aria-hidden style={{ '--x': left, '--y': `calc(${top} - ${u(half.candles[last] + plan.wax * 2.6)})` } as CSSProperties} />;
}

/** The place that both sides stand in: its picture hangs between the shadows. For the hand it is a part of the wall and no goal that must be hit:
 * a card that is a place is played as a charm is that aims at nobody (`Halves.tsx`), and hangs here wherever it was let go. */
export function PlaceOnWall({ board }: { board: KinBoard }) {
  const plan = usePlan();
  const { card, preview, bind, hold, open, aim, table: { coming } } = usePlay<KinBoard>();
  const waits = !!hold?.source && card(hold.source)?.kind === 'place' && open(TABLE);
  const then = known((preview?.board as KinBoard | undefined)?.place);
  const id = then ?? board.place;
  const c = id ? card(id) : undefined;
  return (
    <div ref={bind('kin:place')} className="t-place kin-frame" data-place="place" aria-label={c ? 'The place on the wall' : undefined} data-empty={c ? undefined : ''}
      data-can={waits ? 'spot' : undefined} data-aimed={waits && aim === TABLE ? '' : undefined} data-struck={coming?.kind === 'play' && coming.source && card(coming.source)?.kind === 'place' ? '' : undefined}
      style={{ ...at(plan, plan.place), width: u(plan.frame * 2), height: u(plan.frame * 2) }}>
      <i className="kin-cord" />
      {id && c && <Thing id={id} ghost={id !== board.place} className="kin-picture" data-own-way=""><Painting art={c.art} width={280} /></Thing>}
    </div>
  );
}
