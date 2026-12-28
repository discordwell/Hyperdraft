// What shall we grow, or take of what somebody gives: the hands themselves come up out of her back side by side, a little small, each with what it is, and each once: no larger one stands faintly behind it (asked for so, 2026-12-24). One of them
// is pulled out, and lies down along her back; or the empty one is pressed back in, and it is none of them (asked for so, 2026-12-23). What can be had is the old page's (`client/pages.tsx`).
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { cargoIn, nextOf } from '../rules/cubicles.ts';
import type { CardOffer } from '../rules/types.ts';
import { Does, Grip } from '../client/card.tsx';
import type { PartFace } from '../client/face.ts';
import { faceOf } from '../client/face.ts';
import { lettersIn } from '../client/fit.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { highOf } from '../client/hold-hand.ts';
import { her, under } from '../client/her-layer.tsx';
import type { Stand } from '../client/her-layer.tsx';
import type { AskOf, Props } from '../client/parts.tsx';
import { Choice, Page, isPhone } from '../client/parts.tsx';
import { joins } from '../client/pages.tsx';
import type { Will } from '../client/point.ts';
import { Named } from '../client/picked.tsx';
import { Signed } from '../client/signed.tsx';
import { PARTS, PICKS, WHY } from '../client/words.ts';
import { pictureOf } from './station.tsx';
import type { InHand } from './hands.tsx';
import { Hands } from './hands.tsx';
import { EMPTY, HOLD } from './holds.ts';
import { partIn, pieceIn, shownOf } from './parts.ts';
import type { Pulled } from './pull.ts';
import { Lit, onHerAt } from './lit.tsx';
import { meets, onHer } from './places.tsx';
import { meant, usePull } from './pull.ts';
import type { InRow, Sized } from './row.ts';
import { rowOf } from './row.ts';
import { Dust, full } from './drift.tsx';
import { standsOf } from './stand.ts';
import { picturesOf, useThere } from './there.ts';
import { BACK } from './flank.ts';

/** How large a hand is before it is pulled out, the empty one too, and then; and how far that goes back in behind her, in its own heights. */
const GROWS = { desk: [0.8, 1], phone: [0.68, 0.84] } as const;
export const IN = 1.05;
/** All of them are smaller by as much as the longest words over one need. */
export const SMALLER = [1, 0.92, 0.84, 0.76, 0.68, 0.6] as const;
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** So long, in ms, until a hand that was pulled out lies along her back. */
export const LIES = 950, OUT = 380;

export function GrowPage(props: Props) {
  const { box, model, send } = props, { obs } = model, page = obs !== null && 'ask' in obs.page && obs.page.ask === 'parts' ? (obs.page as AskOf<'parts'>) : null;
  const root = useRef<HTMLDivElement>(null), phone = isPhone(box), cards = page?.cards ?? [], n = cards.length + 1, row = rowOf(box, n, n), stand = standsOf(box), at0 = row[0]!, line = phone ? LINE : UNDER_BAR, fits = SMALLER.find((s) => cards.every((c) => lettersIn(faceOf(c), at0.all.w - 6, tipOf(at0, handOf(c), GROWS[phone ? 'phone' : 'desk'][1] * s) - (at0.all.y - at0.all.h / 2) - line, ...(phone ? [11.5, 12] as const : LETTERS.desk), true, 1.4) > 0)) ?? 0.6, [small, large] = GROWS[phone ? 'phone' : 'desk'].map((s) => s * fits) as [number, number];
  const will: Will = page === null ? {} : joins(page.take.overboard), rises = (large - small) * (row[0]?.thing.h ?? 0) * 1.36 * box.scale;
  /** Down on her it goes into its cubicle as well as up out of her (asked for so, 2026-12-24). */ const overHer = (p: Spot): boolean => { const on = onHer(); return on !== null && p.y > on.ribs.y - on.ribs.h / 2 && meets(on.ribs, p); };
  const all: Readonly<Record<string, Pulled>> = { ...Object.fromEntries(cards.map((c) => [c.id, { open: page?.take.open === true, skin: true, way: () => ({ x: 0, y: -rises }), into: overHer, tells: { will, card: c, maybe: { is: 'card', card: c } } } satisfies Pulled])), none: { open: true, way: () => ({ x: 0, y: IN * at0.thing.h * 0.6 * box.scale }), tells: {} } };
  const pulled = usePull(props, root, all, { takes: (id) => (id === 'none' ? 320 : LIES) }), { held, near, far } = pulled, taken = held?.is === 'done' && held.id !== 'none' ? held.id : null, lies = useLater(taken !== null, OUT);
  const pictures = [...cards, null].map((c) => { const whole = c === null ? EMPTY : handOf(c); return picturesOf({ whole, src: whole === null && c !== null ? (pictureOf(c)?.src ?? null) : null }); }), there = useThere(pictures.flat());
  if (page === null || obs === null) return null;
  const back = stand.y + BACK * stand.w;
  const hands: readonly InHand[] = [...cards, null].map((c, i): InHand => {
    const id = c?.id ?? 'none', { thing, arm } = row[i]!, whole = c === null ? EMPTY : handOf(c), away = taken !== null && taken !== id, grows = c === null ? small : mix(small, large, far(id)), by = c === null || whole !== null ? null : pictureOf(c);
    // Out it lies down over her back, with the others; what is not taken goes back in.
    const at = lies && taken === id ? laidBy(whole, thing, stand, back).thing : away || c === null ? { ...thing, y: thing.y + IN * thing.h * (away ? 1.4 : far(id)) } : thing;
    return { id, thing: at, arm, whole, looks: by === null ? null : <img src={by.src} alt="" draggable={false} data-round={by.round} />, find: c?.id ?? null, grows, ...(lies && taken === id ? laidBy(whole, thing, stand, back) : {}) };
  });
  const tip = (c: CardOffer | null): number => tipOf(at0, c === null ? EMPTY : handOf(c), c === null ? small : large) - 4;
  return (
    <Page {...props} at="parts" made="rise" bare stand={stand} rest={box.size.h * 0.42} without="touch">
      <Dust obs={obs} />
      <Asking {...(page.from === 'grow' ? ASKS.grow : ASKS.take)} line={phone} />
      <Hands things={hands.filter((_, i) => there(pictures[i]!))} arms={n} box={box} root={root} near={near} />
      <div ref={root} className="hf-hold lk-rise" onClickCapture={pulled.catches}>
        {[...cards, null].map((c, i) => {
          if (!there(pictures[i]!)) return null;
          const id = c?.id ?? 'none', at = row[i]!, is = held?.id === id ? held.is : null, can = c === null ? { open: true, why: null } as const : page.take, face = c === null ? null : faceOf(c);
          return (
            <Over key={id} id={id} at={at} over={tip(c)} down={back} open={can.open} is={is} grips={pulled.grips(id)}>
              {c === null || face === null
                ? <Choice k="none" className="hf-part" control="none" will={{}} style={{ height: '100%' }}><Words name={<Named>{PARTS.none}</Named>} w={at.all.w} high={0} phone={phone} over={tip(c)} down={back} /></Choice>
                : <Choice k={`take:${c.id}`} className="hf-part" control="take" can={can} quiet maybe={{ is: 'card', card: c }} will={will} card={c} send={send} style={{ height: '100%' }}>
                  <Words face={face} name={<Named {...PICKS[page.from === 'grow' ? 'grow' : 'take'](face.name)}><Signed>{face.name}</Signed></Named>} w={at.all.w} high={tip(c) - (at.all.y - at.all.h / 2) - line} phone={phone} over={tip(c)} down={back}>
                    {!can.open && can.why !== null ? <small className="lk-why" data-why={can.why}>{WHY[can.why]}</small> : page.take.overboard && near === id && <small className="lk-why">{full(obs.containers)}</small>}
                  </Words>
                  <GripAt face={face} at={at} grows={fits} phone={phone} />
                </Choice>}
            </Over>
          );
        })}
        {/* None is free: all of her takes it, and then you say what goes for it. */ page.take.overboard && held !== null && held.id !== 'none' && held.is !== 'done' && <Lit up box={box} all={[{ key: 'her', at: () => onHer()?.ribs ?? null, hot: meant(held) }]} />}
        {!page.take.overboard && <Room on={near !== null && near !== 'none'} cubicle={nextOf(obs.racks.all, obs.racks.parts)} seat={obs.racks.parts} box={box} phone={phone} up={held !== null && held.id !== 'none' && held.is !== 'done'} hot={meant(held)} full={cargoIn(obs.racks.all, obs.racks.parts, obs.containers).slice(0, obs.containers).includes(nextOf(obs.racks.all, obs.racks.parts) ?? -1)} shows={(() => { const by = cards.find((c) => c.id === near), src = by === undefined ? null : pictureOf(by)?.src ?? null; return src === null ? null : <img src={src} alt="" />; })()}>{TAKES(obs.racks.free - 1)}</Room>}
      </div>
    </Page>
  );
}
/** One that was taken lies down over her back, with the others; what is as wide as it is high, as an arm that is bent, would lie across her and her engines, and goes in behind her. */
export const laidBy = (whole: InHand['whole'], thing: Sized, stand: Stand, back: number): Pick<InHand, 'thing' | 'waits'> => (whole !== null && whole.hand.w > 0.95 * whole.hand.h ? { thing: { ...thing, y: thing.y + 1.4 * IN * thing.h } } : { waits: true, thing: { ...thing, x: thing.x + 0.04 * stand.w, y: back - 0.02 * stand.w } });
/** As `shownOf` has it; null: it is held between the fingers of one. What would be a plain hand like the next one is seen by the piece of it that will stand on her strip (asked for so, 2026-12-23). */
export const handOf = (c: CardOffer): InHand['whole'] => partIn(c.id) ?? (pieceIn(c.id) === null ? shownOf(c.id, faceOf(c).family) : null);
/** Its grip, beside the hand. */
export const GripAt = ({ face, at: { all, thing }, grows, phone, right = false, tip }: { readonly face: PartFace; readonly at: InRow; readonly grows: number; readonly phone: boolean; /** On the other side of it, where the hand beside it does not come. */ readonly right?: boolean; /** Where the fingers begin, if they are not as high as they can be. */ readonly tip?: number }) => <span className="lk-grip" style={{ [right ? 'left' : 'right']: all.w / 2 + thing.h * 0.46 * grows + (phone ? 6 : 12), top: Math.max(thing.y, tip === undefined ? 0 : tip + (phone ? 4 : 10)) - (all.y - all.h / 2) }}><Grip face={face} size={phone ? 22 : 40} /></span>;
/** So far the fingers of the hand that holds what has none of its own are from its wrist, in the heights of that thing (`hands.tsx`). */
const PINCHES = (1.5 * Math.hypot(HOLD.pinch.x - HOLD.wrist.x, HOLD.pinch.y - HOLD.wrist.y)) / highOf(HOLD);
/** How high the fingers of a hand reach that is so large (`hands.tsx`), or the thing that lies in one. */
export function tipOf({ thing }: InRow, whole: InHand['whole'], grows: number): number { if (whole === null) return thing.y + thing.h * ((1 - grows) * PINCHES - 0.5 * grows); const { hand } = whole, s = (thing.h * 1.5) / highOf(hand); return thing.y + Math.max(0, hand.pinch.y * s - 0.57 * thing.h) + (hand.wrist.y - hand.pinch.y) * s - hand.wrist.y * s * grows; }
/** The least and the largest letters of such words. */
export const LETTERS: Readonly<Record<'desk' | 'phone', readonly [least: number, most: number]>> = { desk: [15.8, 18], phone: [9.5, 12] };
/** What these pages ask stands at the upper left, always, where a signal has its title, in these very words (asked for so, 2026-12-23). `line`: all in one line over the words, where a phone has no room beside them. */
export const Asking = ({ title, under, line = false }: { readonly title: string; readonly under?: ReactNode; readonly line?: boolean }) => <header className="lk-asking" {...(line ? { 'data-line': '' } : {})}><h1>{title}</h1>{under !== undefined && under !== '' && <p>{under}</p>}</header>;
export const ASKS = {
  grow: { title: 'A new part.', under: 'Take one.' }, take: { title: 'Take one.' }, further: 'Make a part better.',
  room: (name: string | null): { readonly title: string; readonly under: string } => ({ title: name === null ? 'You hold more than you have cubicles for.' : `No cubicle is free for ${name}.`, under: 'Cut one of these loose. The hands you began with take no cubicle, and are not here.' }),
} as const;
/** How high that line is on a phone. */
export const LINE = 15;
/** So much air is between the bar and the longest words. */
const UNDER_BAR = 24;
/** What is said of the cubicle that will be taken: on her alone it stands, and nowhere over the page (asked for so, 2026-12-23). */
const TAKES = (left: number): ReactNode => <><span>This cubicle, for good. </span><span>{left === 1 ? 'One stays' : left === 0 ? 'None stays' : `${left} stay`} free.</span></>;

/** True so many ms after `on`. */
export function useLater(on: boolean, ms: number): boolean {
  const [is, set] = useState(false);
  useEffect(() => { if (!on) { set(false); return; } const t = setTimeout(() => set(true), ms); return () => clearTimeout(t); }, [on, ms]);
  return on && is;
}
/** All that is pressed and pulled for one hand: from its words down to her back. */
export function Over({ id, at: { all }, down, open, is, grips, children }: { readonly id: string; readonly at: InRow; readonly over: number; readonly down: number; readonly open: boolean; readonly is: string | null; readonly grips: (e: React.PointerEvent<HTMLElement>) => void; readonly children: ReactNode }) {
  const top = all.y - all.h / 2;
  return <span className="hf-thing-at" data-solid="" data-deed={id} data-can={open} {...(is === null ? {} : { 'data-is': is })} style={{ left: all.x - all.w / 2, top, width: all.w, height: down - top }} onPointerDown={grips} onDragStart={(e) => e.preventDefault()}>{children}</span>;
}
/** What a hand is called and what it does, right over it, in the largest letters that have room there. */
export function Words({ face, name, w, high, phone, over, down, children }: { readonly face?: PartFace; readonly name: ReactNode; readonly w: number; readonly high: number; readonly phone: boolean; readonly over: number; readonly down: number; readonly children?: ReactNode }) {
  const [least, most] = LETTERS[phone ? 'phone' : 'desk'], size = face === undefined ? most : lettersIn(face, w - 6, high, least, most, true, 1.4) || least;
  return <span className="hf-hold-told" style={{ fontSize: size, bottom: down - over }}><b>{name}</b>{face !== undefined && face.way !== null && <i>{face.way}</i>}{face !== undefined && <span><Does face={face} /></span>}{children}</span>;
}
/** The cubicle that will be taken is lit, and the words of it stand on her strip, beside where its piece is thought of: from there on to her head nothing has grown in yet. */
function Room({ on, cubicle, seat, box, phone, up, hot, full, shows, children }: { readonly on: boolean; readonly cubicle: number | undefined; /** The how manieth piece on her strip, from 0. */ readonly seat: number; readonly box: Props['box']; readonly phone: boolean; /** One is held; and so that it is done if it is let go of. */ readonly up: boolean; readonly hot: boolean; /** A container stands there now. */ readonly full: boolean; /** What will stand there. */ readonly shows: ReactNode; readonly children: ReactNode }) {
  const el = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    let frame = 0; const draw = (): void => { frame = requestAnimationFrame(draw); const p = her()?.place(`seat:${seat}`) ?? null; if (p === null || el.current === null) return; el.current.style.transform = `translate(${((p.x + (p.wide ?? 0) / 2 - box.offset.x) / box.scale + (phone ? 6 : 14)).toFixed(1)}px, ${((p.y - box.offset.y) / box.scale).toFixed(1)}px)`; };
    draw(); return () => cancelAnimationFrame(frame);
  }, [seat, box]);
  return <>{on && cubicle !== undefined && <Lit up={up} box={box} all={[{ key: `in${cubicle}`, at: () => onHerAt(`cubicle:${cubicle}`), hot, full, stands: shows }]} />}<p ref={el} className="lk-rack" data-on={on} aria-hidden={!on} style={{ fontSize: phone ? 12 : 18 }}><span>{children}</span></p></>;
}
