// Whatever of hers is asked about or looked at, all of it is read at once: the number, the name and all of its words, over the hand that has it. What is pointed at stands large at the foot, always in one place that covers
// nobody, today's words at the left and tomorrow's beside them, and she raises that one hand (asked for so by the owner, 2026-12-23). Of the many hands nothing is seen but the hands: her arms are her own hide, and no rows of them stand there.
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CardOffer } from '../rules/types.ts';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { Does, Grip } from '../client/card.tsx';
import { nameOf } from '../client/engine.ts';
import { faceOf, grownTo, lineOf, linesOf, newIn } from '../client/face.ts';
import type { Written } from '../client/fit.ts';
import { lettersIn } from '../client/fit.ts';
import type { Painted } from '../client/hold-hand.ts';
import { highOf, takenBy } from '../client/hold-hand.ts';
import { calm } from '../client/her-layer.tsx';
import { Face } from '../client/marks.tsx';
import { Named } from '../client/picked.tsx';
import { boxPaint, paintNumber } from '../client/racks.ts';
import { Signed } from '../client/signed.tsx';
import { Said } from '../client/steps/said.tsx';
import { ROOM } from '../client/words.ts';
import { url } from './art.ts';
import { handOf } from './grow.tsx';
import { deedOf, handAt } from './great.ts';
import type { InHand } from './hands.tsx';
import { EMPTY, HOLD, holds } from './holds.ts';
import type { Area, Cell, Group, Listed } from './list-lay.ts';
import { AIR, NAMED, listed } from './list-lay.ts';
import { pictureOf } from './station.tsx';
import { isHere } from './fetched.ts';
import { type Picture, picturesOf } from './there.ts';

/** One of hers, or as many as are the same. `note`: a line of this page about it alone, and `good`: that is something she gets. */
export type Item = { readonly id: string; readonly n: number; readonly note?: string; readonly good?: boolean } & (
  | { readonly is: 'part'; readonly card: CardOffer }
  | { readonly is: 'container'; /** Which one, of how many racks. */ readonly box: readonly [i: number, racks: number] }
  | { readonly is: 'person' | 'arm'; readonly kind: string });

/** What she has chosen herself stands first, then what she grew, and what she set out with last, the plainest at the very end (asked for so, 2026-12-23). */
export const chosenFirst = <T extends { readonly card: CardOffer }>(all: readonly T[]): readonly T[] => { const of = ({ card }: T): number => ({ taken: 0, grown: 1, start: 2 })[faceOf(card).family] * 2 + (card.level > 0 ? 0 : 1); return [...all].sort((a, b) => of(a) - of(b)); };

export function nameIn(one: Item): string { return one.is === 'part' ? faceOf(one.card).name : one.is === 'container' ? ROOM.container : nameOf(one.kind); }
/** All that is written on it. */
function written(one: Item, short = false): Written {
  const name = `${nameIn(one)}${one.n > 1 ? ` x${one.n}` : ''}`, foot = one.note === undefined ? {} : { foot: one.note };
  if (one.is === 'part') { const { way, text, spans, reminds } = short ? newIn(faceOf(one.card)) : faceOf(one.card); return { name, way, text, spans, ...(reminds === undefined ? {} : { reminds }), ...foot }; }
  if (one.is === 'container') return { name, way: null, text: '', ...foot };
  const { gives, asks } = one.is === 'person' ? linesOf(one.kind) : { gives: lineOf(one.kind), asks: null };
  return { name, way: null, text: gives, ...(asks === null ? foot : { foot: asks }) };
}
/** It in a hand of hers: the picture of that hand with it, or what lies between the fingers of one. */
export function inHand(one: Item): Pick<InHand, 'id' | 'whole' | 'looks' | 'find'> & { readonly src: string | null; readonly pictures: readonly Picture[] } {
  const whole = one.is === 'part' ? handOf(one.card) : one.is === 'arm' ? (handAt(deedOf(one.kind)) ?? EMPTY) : null, by = one.is === 'part' && whole === null ? pictureOf(one.card) : null, src = by?.src ?? (one.is === 'container' ? url(`box-${paintNumber(boxPaint(...one.box))}`) : null);
  return { id: one.id, whole, src, looks: src === null ? null : <img src={src} alt="" draggable={false} data-round={by?.round === true} />, find: one.is === 'part' ? one.card.id : null, pictures: one.is === 'person' ? [] : picturesOf({ whole, src }) };
}

/** Where all of them stand, and who is told how high the title over them is. */
export function useListed(box: Pick<DesignBox, 'size' | 'form'>, groups: readonly { readonly items: readonly Item[]; readonly round?: true }[], bar: number): Listed & { readonly asked: (px: number) => void } {
  const all = groups.map((g): Group => ({ cells: g.items.map((one) => ({ ...written(one), broad: broad(one) })), ...(g.round === true ? { round: true } : {}) })), { w, h } = box.size, [says, asked] = useState(0);
  return useMemo(() => ({ ...listed(box, all, bar, says), asked }), [w, h, box.form, bar, says, JSON.stringify(all)]);
}

/** How wide its picture is for its height. */
function broad(one: Item): number { const { whole } = inHand(one); return one.is === 'person' ? 1 : whole === null ? 0.8 : whole.hand.w / heelOf(whole.hand); }
const heelOf = (hand: Painted): number => hand.heel ?? hand.wrist.y - 135;
/** The hand alone, as high and as wide as there is room: it stands on the line, and its arm goes into the dark at once. */
function small(one: Item, high: number, wide: number): { readonly w: number; readonly looks: ReactNode } {
  if (one.is === 'person') return { w: high, looks: <Face id={one.kind} size={high} /> };
  const { whole, src, find } = inHand(one);
  if (whole !== null) { const { hand } = whole, s = Math.min(high / heelOf(hand), wide / hand.w), w = hand.w * s; return { w, looks: <span className="lk-small" style={{ width: w, height: heelOf(hand) * s }}><img src={whole.src} alt="" draggable={false} style={{ left: 0, top: 0, width: w, height: hand.h * s }} /></span> }; }
  // What has no hand of its own lies between the fingers and the thumb of one. All in heights of the thing: how far it is over the hand, and how far the hand's fingers are from its left.
  const pic = src === null ? null : isHere(src), by = pic === null || pic.naturalHeight === 0 ? 1 : pic.naturalWidth / pic.naturalHeight, [tx, ty] = takenBy(find, pic, false), k = 0.0019, up = Math.max(0, ty - HOLD.pinch.y * k), across = HOLD.pinch.x * k, left = Math.max(0, tx * by - across), all = left + Math.max(HOLD.w * k, across + (1 - tx) * by), tall = Math.min(high / (up + HOLD.heel * k), wide / all), hand = { left: left * tall, top: up * tall, width: HOLD.w * k * tall, height: HOLD.h * k * tall };
  return { w: all * tall, looks: (
    <span className="lk-small" style={{ width: all * tall, height: (up + HOLD.heel * k) * tall }}>
      <img src={holds(false)} alt="" draggable={false} style={hand} />{src !== null && <img src={src} alt="" draggable={false} style={{ left: (left + across - tx * by) * tall, top: (up + HOLD.pinch.y * k - ty) * tall, width: by * tall, height: tall }} />}<img src={holds(true)} alt="" draggable={false} style={hand} />
    </span>
  ) };
}
/** It, raised over her back: all of the hand is seen, and its arm comes out from behind her. */
export function raises(one: Item, { x, y, w, h }: Area): InHand & { readonly pictures: readonly Picture[] } {
  const has = inHand(one), mid = x + w / 2, foot = y + h - 6;
  if (has.whole === null) { const tall = h * 0.82; return { ...has, arm: 0, thing: { x: mid, y: foot - 0.44 * tall, w: tall, h: tall } }; }
  const { hand } = has.whole, heel = Math.min(heelOf(hand), hand.wrist.y - 60), s = Math.min((h - 6) / heel, (0.45 * w) / hand.w, (h * 1.4) / 620), high = (s * highOf(hand)) / 1.5;
  return { ...has, arm: 0, thing: { x: mid, y: foot - (heel - hand.pinch.y) * s - Math.max(0, hand.pinch.y * s - 0.57 * high), w: high, h: high } };
}
const Name = ({ one }: { readonly one: Item }): ReactNode => <><Signed>{nameIn(one)}</Signed>{one.n > 1 && <small> ×{one.n}</small>}</>;
/** What it does, and under that what this page says of it alone, or what somebody asks for. */
function Says({ one, way = true, reminds = true }: { readonly one: Item; /** Its name is over it already, and with that its other words. */ readonly way?: boolean; /** What the word of its people means; not where it stands beside it already. */ readonly reminds?: boolean }): ReactNode {
  const note = one.note !== undefined && <small data-good={one.good === true}>{one.note}</small>;
  if (one.is === 'part') { const all = way ? faceOf(one.card) : newIn(faceOf(one.card)), { reminds: _, ...bare } = all, face = reminds ? all : bare; return <>{way && face.way !== null && <i>{face.way}</i>}<span><Does face={face} /></span>{note}</>; }
  if (one.is === 'container') return note;
  const { gives, asks } = one.is === 'person' ? linesOf(one.kind) : { gives: lineOf(one.kind), asks: null };
  return <><span><Said text={gives} /></span>{asks !== null && <small data-asks=""><Said text={asks} /></small>}{note}</>;
}

/** So much is seen over the first line: the button that a name becomes is a little higher than the name. */
const OVER = 10;
/** All of them. What answers to the pointer is the place of each, from one to the next without a gap, and nothing that moves. `press`: what that place does, with all that is seen of it inside. */
export function Rows({ at, items, phone, root, there, near, gone = null, press, does, picks, more = 'more', ...on }: {
  readonly at: Listed; readonly items: readonly Item[]; readonly phone: boolean; readonly root?: RefObject<HTMLDivElement | null>; readonly there: (some: readonly Picture[]) => boolean;
  /** The one that is pointed at, and the one that is out of its place, in the hand that she raises. */ readonly near: string | null; readonly gone?: string | null;
  readonly press: (one: Item, place: { readonly className: string; readonly style: CSSProperties }, inside: ReactNode) => ReactNode;
  /** What a press does with the one that is picked, on its name. */ readonly does?: (name: string) => Pick<Parameters<typeof Named>[0], 'does' | 'deed'>;
  /** Picks it again, where the page leads back to it. */ readonly picks?: (id: string) => void;
  readonly onClickCapture?: (e: React.MouseEvent) => void; /** What it says lies below. */ readonly more?: string;
}) {
  const own = useRef<HTMLDivElement>(null), list = root ?? own, { view, high, letters } = at, far = high - view.h, [top, scrolls] = useState(0), [air, between] = AIR[phone ? 'phone' : 'desk'], pad = phone ? 5 : 8;
  /* The one that is picked, when the list was moved on from it: what does it stands on its name, and nothing led back there (found by a player, 2026-12-26). */
  const it = near === null || does === undefined ? -1 : items.findIndex((one) => one.id === near), its = it < 0 ? undefined : at.cells[it], name = its === undefined ? 0 : its.y + its.h - air - its.hand - its.words, away = its === undefined || far <= 4 ? 0 : name + 12 < top ? -1 : name + 12 > top + view.h ? 1 : 0;
  return <>
    <div ref={list} className="lk-list" data-near={near !== null} data-above={top > 4} data-below={far > 4 && top < far - 4} style={{ left: view.x, top: view.y - OVER, width: view.w, height: view.h + OVER, paddingTop: OVER, boxSizing: 'border-box', fontSize: letters, '--named': `${NAMED[phone ? 'phone' : 'desk']}em` } as CSSProperties} onScroll={(e) => scrolls(e.currentTarget.scrollTop)} {...on}>
      <div style={{ height: high }}>
        {items.map((one, i) => {
          const { x, y, w, h, hand, words } = at.cells[i] as Cell; if (!there(inHand(one).pictures)) return null;
          const seen = small(one, hand, w - 2 * pad), face = one.is === 'part' ? faceOf(one.card) : null, number = phone ? 20 : 32;
          return press(one, { className: 'hf-thing-at lk-cell', style: { left: x, top: y, width: w, height: h } }, (
            <span className="lk-of" {...(near === one.id ? { 'data-near': '' } : {})} {...(gone === one.id ? { 'data-gone': '' } : {})}>
              {y > 0 && <i className="lk-line" style={{ top: -(air - between) / 2 }} />}
              <span className="lk-rule" style={{ left: pad, right: pad, top: h - air - hand - words }}><b>{does === undefined ? <Name one={one} /> : <Named {...does(nameIn(one))}><Name one={one} /></Named>}</b><Says one={one} /></span>
              <span className="lk-shows" style={{ bottom: air - between, height: hand }}>{seen.looks}{face !== null && <span className="lk-number" style={{ left: Math.max(pad / 2, (w - seen.w) / 2 - number * (face.places > 1 ? 1.9 : 0.62)) }}><Grip face={face} size={number} /></span>}</span>
            </span>
          ));
        })}
      </div>
    </div>
    {away !== 0 && its !== undefined && <button type="button" className="lk-more lk-back" data-control="back-to-it" data-up={away < 0} data-on={true} style={{ left: view.x, top: view.y, width: view.w, height: phone ? 26 : 34 }} onClick={() => { list.current?.scrollTo({ top: Math.max(0, name - 6), behavior: calm() ? 'auto' : 'smooth' }); picks?.(near!); }}>{BACK_TO(nameIn(items[it]!))}<i aria-hidden="true" /></button>}
    {far > 4 && <button type="button" className="lk-more" data-on={top < far - 4} tabIndex={-1} style={{ left: at.more.x, top: at.more.y, width: at.more.w, height: at.more.h }} onClick={() => list.current?.scrollBy({ top: view.h * 0.86, behavior: calm() ? 'auto' : 'smooth' })}>{more}<i aria-hidden="true" /></button>}
  </>;
}

/** On the bar that rolls the list back to the one that is picked: it said "Cut Ship Hook loose", and only rolled (a player, 2026-12-28). */
const BACK_TO = (name: string): string => `Back to ${name}`;

/** One column of what is pointed at: what it is there (`tag`), and whose way that is. */
export type Column = { readonly tag: string | null; readonly way: 'now' | 'own' | 'metal' | 'goes' | 'waits'; readonly one: Item };
/** So much of a plate its frame takes, across and down: the words of what a part is now ran on under Undo and Back (a player, 2026-12-28). */
const FRAMED = [27, 36] as const;
/** The place for what is pointed at. Its letters are as large as the longest of them allows, and all are of one size. */
export function Place({ at, all: each, phone, goes, children }: { readonly at: Area; readonly all: readonly Column[]; readonly phone: boolean; /** What a press on one that it can become does. */ readonly goes?: (() => void) | undefined; /** While nothing is pointed at. */ readonly children?: ReactNode }) {
  // On a phone what it is now is read in the list beside it, where it is picked.
  const all = each.filter((c) => !(phone && c.way === 'now' && each.some((q) => q.way === 'own' || q.way === 'metal'))).map((c): Column => ({ ...c, one: lookedAt(c.one) }));
  // On a phone what it becomes is called by its way alone: the name is over it already.
  const alone = ({ one, way }: Column): string | null => (phone && (way === 'own' || way === 'metal') && one.is === 'part' ? faceOf(one.card).way : null), n = all.length, gap = phone ? 5 : n > 2 ? 12 : 30, tags = all.some((c) => c.tag !== null), high = phone ? (at.h - gap * (n - 1)) / Math.max(1, n) : at.h, wide = phone ? at.w : Math.min(460, (at.w + (n > 2 ? 36 : 0) - gap * Math.max(1, n - 1)) / Math.max(n, 2)), [least, most] = phone ? [10.5, 13.5] : [n > 2 ? 14.8 : 15.8, 20];
  // What "Holds on" means stood in all three, one beside the other, and the last lines of a Trapeze ran out under the page (2026-12-27): it stands in the first.
  const first = all.findIndex((c) => c.way === 'now'), said = (c: Column): boolean => first >= 0 && all[first] !== c;
  const letters = Math.min(most, ...all.map((c) => { const { one, tag } = c, by = alone(c), { reminds, ...rest } = written(one, by !== null), words: Written = reminds === undefined || said(c) ? rest : { ...rest, reminds }; return lettersIn({ ...words, way: by === null ? words.way : null, name: `${tag !== null && phone ? `${tag}: ` : ''}00 ${by ?? nameIn(one)}` }, wide - FRAMED[0], high - FRAMED[1] - (tags ? 1.3 * most : 0), least, most, true, 1.3) || least; }));
  return (
    <div className="lk-foot" data-n={n} style={{ left: at.x, top: at.y, width: at.w, height: at.h, gap, fontSize: letters }}>
      {n === 0 && children}
      {all.map((c) => { const { tag, way, one } = c, by = alone(c); return (
        <div key={`${way}/${one.id}`} data-way={way} style={{ ...(phone ? {} : { width: wide }), ...(goes === undefined || (way !== 'own' && way !== 'metal') ? {} : { pointerEvents: 'auto', cursor: 'pointer' }) }} {...(goes === undefined || (way !== 'own' && way !== 'metal') ? {} : { onClick: goes, 'data-goes': '' })}>
          {tags && <i className="lk-tag">{tag ?? ' '}</i>}
          {one.is === 'person' && <Face id={one.kind} size={phone ? 44 : 84} />}
          <b>{one.is === 'part' && <span className="lk-grip" data-by=""><Grip face={faceOf(one.card)} size={letters * 1.4} /></span>}{by ?? <Name one={one} />}</b><Says one={one} way={by === null} reminds={!said(c)} />
        </div>
      ); })}
    </div>
  );
}
/** Looked at, it says how it comes to its number, once, under all that it does. */
const lookedAt = (one: Item): Item => { const how = one.is === 'part' ? grownTo(one.card) : null; return how === null ? one : { ...one, note: one.note === undefined ? how : `${one.note} ${how}`, good: one.note === undefined || one.good === true }; };
/** What is asked, in one line over all of them. `high`: is told how high it stands there, whenever that changes. */
export function Title({ at, title, under, high }: { readonly at: Area; readonly title: string; readonly under?: ReactNode; readonly high?: (px: number) => void }) {
  const own = useRef<HTMLElement>(null);
  useLayoutEffect(() => { const el = own.current; if (el === null || high === undefined) return; const tell = (): void => high(el.offsetHeight), eye = new ResizeObserver(tell); tell(); eye.observe(el); return () => eye.disconnect(); }, [high]);
  return <header ref={own} className="lk-title" style={{ left: at.x, top: at.y, width: at.w }}><h1><Signed>{title}</Signed></h1>{under !== undefined && under !== '' && <p>{under}</p>}</header>;
}
