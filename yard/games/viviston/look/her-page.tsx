// What is behind "Her", from every page: she alone, large, all of her hands up with what they have, whoever is aboard looking out between her ribs, and the arms that are of a kind of their own stretched out ahead
// and behind her. What is pointed at says over them what it does, and at both its sides what it can become (asked for so, 2026-12-23).
import type { ReactNode } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CardOffer } from '../rules/types.ts';
import { tongue } from '../content/game.ts';
import { painted } from '../client/art.ts';
import { Does, Grip } from '../client/card.tsx';
import { nameOf } from '../client/engine.ts';
import { faceOf, lineOf, linesOf, piles, waysOf } from '../client/face.ts';
import { lettersIn } from '../client/fit.ts';
import type { Reach } from '../client/fight/arms-types.ts';
import { HEADS } from '../client/heads.ts';
import { personPart } from '../client/her.ts';
import { Her, her, placeOf } from '../client/her-layer.tsx';
import { Mark } from '../client/marks.tsx';
import type { Aboard } from '../client/ship.ts';
import type { Props } from '../client/parts.tsx';
import { bodyOf, isPhone } from '../client/parts.tsx';
import { point } from '../client/point.ts';
import { Said } from '../client/steps/said.tsx';
import { Water } from '../client/water.tsx';
import { FURTHER, HER, PAIR } from '../client/words.ts';
import { Asking } from './grow.tsx';
import type { InHand } from './hands.tsx';
import { Hands } from './hands.tsx';
import { FLANK } from './flank.ts';
import { inHand, wayOf } from './asked.tsx';
import { greatReach } from './great.ts';
import { HERS, manyOf } from './many.ts';
import { paintedFace } from './people.ts';
import { imageOf, useThere } from './there.ts';

const HINT = { desk: 'Point at one: what it does, and both ways it can grow.', phone: 'Tap one: what it does, and both ways it can grow.' } as const;
/** So large a hand stands there. */
const REST = 0.86;
/** Those she set out with, then those she grew, then what was taken. */
const order = (c: CardOffer): string => { const v = tongue.card(c.id, c.way); return `${{ start: 0, grown: 1, taken: 2 }[v.family]}${c.id}${c.level}`; };
function faceIn(id: string): { readonly src: string; readonly head: Aboard['head'] } | null { const own = paintedFace(id), old = painted(`whole/${id}`); if (own !== null) return own; const [x, y, wide] = HEADS[id] ?? [0.5, 0.2, 0.5]; return old === null ? null : { src: old, head: [x, y, wide] }; }

/** One thing on the page that can be pointed at: a part, a person, or an arm. */
type One = { readonly is: 'part'; readonly id: string; readonly card: CardOffer } | { readonly is: 'person' | 'arm'; readonly id: string; readonly kind: string };

export function HerPage(props: Props) {
  const { box, model: { obs }, send } = props, phone = isPhone(box), root = useRef<HTMLDivElement>(null), [near, points] = useState<string | null>(null);
  // What was pointed at on the page under this one is not on it.
  useEffect(() => { point.leave(); return () => point.leave(); }, []);
  const of = obs === null ? [] : piles([...obs.deck].sort((a, b) => order(a).localeCompare(order(b)))), many = manyOf(box, of.length, { ways: of.some(({ card }) => wayOf(card) !== null), of: HERS }), { stand } = many;
  const hands = of.map(({ card }) => inHand({ id: card.uid, card })), faces = (obs?.people ?? []).flatMap(({ id }) => { const f = faceIn(id); return f === null ? [] : [{ id, ...f }]; });
  const there = useThere([...hands.flatMap((h) => h.pictures), ...faces.map((f) => f.src)]), seen = faces.filter((f) => there([f.src]));
  const kinds = (obs?.arms ?? []).flatMap((kind, i) => (kind === 'plain' ? [] : [{ id: `arm:${i}`, kind }])), ends = kinds.map((_, i) => endOf(i, box, stand));
  // Whoever is pointed at stands in a little more light.
  const looks = seen.map((f) => f.id).join(), at = near?.startsWith('person:') === true ? near.slice(7) : null;
  useEffect(() => { void her()?.tell({ aboard: seen.flatMap((f) => { const picture = imageOf(f.src); return picture === null ? [] : [{ id: f.id, picture, head: f.head, lit: f.id === at }]; }) }); }, [looks, at]);
  useEffect(() => () => { void her()?.tell({ aboard: [] }); }, []);
  const said = kinds.map((k) => k.kind).join(), also = useCallback((t: number): readonly Reach[] => kinds.flatMap(({ id, kind }, i) => greatReach(kind, id, ends[i]!, box, t)), [said, box, stand.x, stand.w]);
  if (obs === null) return null;
  const all: readonly One[] = [...of.map(({ card }): One => ({ is: 'part', id: card.uid, card })), ...seen.map((f): One => ({ is: 'person', id: personPart(f.id), kind: f.id })), ...kinds.map((k): One => ({ is: 'arm', ...k }))], one = all.find((x) => x.id === near) ?? null;
  const things = hands.map((h, i): InHand => { const { thing, arm, far } = many.at[i]!; return { ...h, thing, arm, grows: REST, ...(far ? { far: true } : {}) }; }).filter((_, i) => there(hands[i]!.pictures));
  const letters = Math.max(phone ? 9 : 13, Math.min(phone ? 11 : 17, ...many.at.map((q, i) => (q.all.w - 3) / ((faceOf(of[i]!.card).name.length + (of[i]!.n > 1 ? 2 : 0)) * 0.62))));
  const over = (id: string) => ({ onPointerEnter: () => points(id), onPointerLeave: (e: React.PointerEvent) => { if (e.pointerType !== 'touch') points(null); }, onFocus: () => points(id) });
  const close = (): void => send({ kind: 'local', msg: { m: 'look', look: null } });
  return (
    <div className="hf hf-over-all lk-hers" data-form={box.form ?? 'desk'} data-page="her" data-made="rise" data-act={obs.act} style={{ width: box.size.w, height: box.size.h, ['--bar' as string]: '0px' }}>
      <Water place="her" act={obs.act} />
      <Her {...bodyOf(obs)} size={box} view={stand} />
      <Hands things={things} arms={of.length} box={box} root={root} near={one?.is === 'part' ? near : null} dims={0.5} also={also} />
      <main className="hf-main">
        {one === null && <Asking title={HER.title} under={<>{HER.deck(obs.deck.length)}. {HINT[phone ? 'phone' : 'desk']}</>} />}
        <div ref={root} className="hf-hold lk-rise">
          {one !== null && <Told one={one} at={many.told} box={box} />}
          {of.map(({ card, n }, i) => {
            const { all: a, name } = many.at[i]!, top = a.y - a.h / 2; if (!there(hands[i]!.pictures)) return null;
            return <span key={card.uid} className="hf-thing-at" data-solid="" data-control="part" tabIndex={0} style={{ left: a.x - a.w / 2, top, width: a.w, height: a.h }} {...over(card.uid)}><span className="hf-hold-told lk-named" style={{ fontSize: letters, bottom: a.h - (name - top) }}><b>{faceOf(card).name}{n > 1 && <small> ×{n}</small>}</b>{wayOf(card) !== null && <i>{wayOf(card)}</i>}</span></span>;
          })}
          {seen.map((f) => <Leans key={f.id} id={personPart(f.id)} name={nameOf(f.id)} box={box} stand={stand} {...over(personPart(f.id))} />)}
          {kinds.map(({ id, kind }, i) => { const { words } = ends[i]!; return <span key={id} className="hf-thing-at lk-great" data-solid="" tabIndex={0} style={{ left: words.x, top: words.top, width: words.w, height: words.h, fontSize: phone ? 10 : 15.5 }} {...over(id)}><b>{nameOf(kind)}</b><span><Said text={lineOf(kind)} /></span></span>; })}
        </div>
      </main>
      <button type="button" className="hf-plain lk-close" data-control="close" onClick={close}><Mark name="close" size={phone ? 13 : 16} />{HER.close}</button>
    </div>
  );
}
/** Where the hand of the first and of the second arm of a kind of its own is, and its words: behind her stern, and ahead of her bow. */
export type End = { readonly side: 1 | -1; readonly palm: { readonly x: number; readonly y: number }; readonly size: number; readonly words: { readonly x: number; readonly top: number; readonly w: number; readonly h: number } };
function endOf(i: number, { size: { w, h }, form }: Props['box'], stand: { readonly x: number; readonly y: number; readonly w: number }): End {
  const side = i % 2 === 0 ? -1 : 1, phone = form === 'phone', edge = phone ? 10 : 24, own = side < 0 ? stand.x - 0.464 * stand.w - edge : w - edge - (stand.x + 0.536 * stand.w), wide = own - (phone ? 6 : 14), x = side < 0 ? edge : w - edge - wide, top = h * (phone ? 0.72 : 0.755);
  return { side, palm: { x: x + wide * (side < 0 ? 0.56 : 0.5), y: top - 0.075 * stand.w }, size: 0.045 * stand.w, words: { x, top, w: wide, h: h - top - 8 } };
}
/** Somebody between two of her ribs: what is pressed for them goes with her. */
function Leans({ id, name, box, stand, ...on }: { readonly id: string; readonly name: string; readonly box: Props['box']; readonly stand: { readonly w: number } } & React.HTMLAttributes<HTMLSpanElement>) {
  const el = useRef<HTMLSpanElement>(null), k = stand.w / FLANK.w, w = Math.max(40, 84 * k), h = Math.max(44, 170 * k);
  useEffect(() => { let frame = 0; const draw = (): void => { frame = requestAnimationFrame(draw); const p = placeOf(id); if (p !== null && el.current !== null) el.current.style.transform = `translate(${((p.x - box.offset.x) / box.scale - w / 2).toFixed(1)}px, ${((p.y - box.offset.y) / box.scale - h * 0.45).toFixed(1)}px)`; }; draw(); return () => cancelAnimationFrame(frame); }, [id, box, w, h]);
  return <span ref={el} className="hf-thing-at" data-solid="" role="img" aria-label={name} tabIndex={0} style={{ left: 0, top: 0, width: w, height: h }} {...on} />;
}

/** Over all of them: what the one that is pointed at does; a part that can still grow has at its sides what it becomes, our way and the metal's. */
function Told({ one, at, box }: { readonly one: One; readonly at: { readonly top: number; readonly h: number }; readonly box: Props['box'] }) {
  const phone = isPhone(box), [least, most] = phone ? [9, 11.5] : [14.5, 18], gap = phone ? 10 : 32, /* clear of Close */ room = box.size.w - (phone ? 92 : 160), w = Math.min(460, (room - 4 * gap) / 3), mid = room / 2;
  if (one.is !== 'part') { const { gives, asks } = one.is === 'person' ? linesOf(one.kind) : { gives: lineOf(one.kind), asks: null }; return <div className="lk-both" style={{ top: at.top, left: mid - w / 2, width: w, fontSize: most }}><b>{nameOf(one.kind)}</b><span><Said text={gives} /></span>{asks !== null && <span className="lk-asks"><Said text={asks} /></span>}</div>; }
  const now = { tag: null as string | null, way: null as string | null, face: faceOf(one.card), x: mid }, grows = one.card.level === 0 ? waysOf(one.card.id) : [], sides = grows.map((c, i) => ({ tag: c.way === 'own' ? FURTHER.own : FURTHER.metal, way: c.way, face: faceOf(c), x: mid + (i === 0 ? -1 : 1) * (w + gap) })), all = [now, ...sides];
  const letters = Math.min(...all.map(({ face }) => lettersIn(face, w, at.h - (sides.length > 0 ? (phone ? 11 : 20) : 0), least, most, true, 1.36) || least));
  return <>{all.map(({ tag, way, face, x }): ReactNode => (
    <div key={way ?? 'now'} className="lk-both" style={{ top: at.top, left: x - w / 2, width: w, fontSize: letters }}>
      {tag === null ? sides.length > 0 && <i className="lk-way" data-way="now">{PAIR.now}</i> : <i className="lk-way" data-way={way}>{tag}</i>}
      <b><span className="lk-grip" data-by=""><Grip face={face} size={letters * 1.4} /></span>{face.name}{way === null && face.way !== null && <i>{face.way}</i>}</b><span><Does face={face} /></span>
    </div>
  ))}</>;
}
