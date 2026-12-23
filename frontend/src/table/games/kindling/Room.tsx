/** The room at night: the wall and the cloth, lit by the candles that still burn, and the picture of the place on the wall. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Painting, Place, Thing, usePlay } from '../../kit';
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

/** Dust in the light of the candles, as long as they burn: [left and top in % of the room, seconds it takes, how large]. */
const MOTES = [[7, 38, 19, 5], [13, 62, 26, 4], [20, 24, 23, 4], [27, 49, 31, 3], [35, 33, 28, 3], [72, 30, 27, 3], [80, 55, 24, 4], [88, 27, 21, 4], [94, 46, 29, 5]] as const;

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
      {lit && MOTES.map(([x, y, s, w], i) => <i key={i} className="kin-mote" style={{ left: `${x}%`, top: `${y}%`, width: u(w * (plan.wide ? 1 : 0.6)), animationDuration: `${s}s, ${s / 3}s`, animationDelay: `${-i * 3.7}s, ${-i * 1.3}s` } as CSSProperties} />)}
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
  return (
    <div className="kin-candles" data-who={who} ref={bind(`kin:candles:${who}`)} role="img" aria-label={`${who === 'you' ? 'Your' : 'Their'} candles: ${now} of ${MOST_CANDLES} burn`}>
      {half.candles.map((h, i) => {
        // The one nearest the middle goes first.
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

/** The place that both sides stand in: its picture hangs between the shadows. */
export function PlaceOnWall({ board }: { board: KinBoard }) {
  const plan = usePlan();
  const { card, preview } = usePlay<KinBoard>();
  const then = known((preview?.board as KinBoard | undefined)?.place);
  const id = then ?? board.place;
  const c = id ? card(id) : undefined;
  return (
    <Place name="place" theirs="place" className="kin-frame" label="The place on the wall" data-empty={c ? undefined : ''}
      style={{ ...at(plan, plan.place), width: u(plan.frame * 2), height: u(plan.frame * 2) }}>
      <i className="kin-cord" />
      {id && c && <Thing id={id} ghost={id !== board.place} className="kin-picture"><Painting art={c.art} width={240} /></Thing>}
    </Place>
  );
}
