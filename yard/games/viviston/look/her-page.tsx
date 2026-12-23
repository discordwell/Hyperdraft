// What is behind "Her", from every page: everything that she is, to be read at once: her hands with what they have, and under them whoever is aboard, each in a round window of their own with their name and what they do.
// They are guests, and nobody looks out of her (asked for so by the owner, 2026-12-23). What is pointed at stands at the foot, with both ways it can grow, and she raises that hand.
import { useEffect, useRef, useState } from 'react';
import { Her } from '../client/her-layer.tsx';
import { Mark } from '../client/marks.tsx';
import type { Props } from '../client/parts.tsx';
import { bodyOf, isPhone } from '../client/parts.tsx';
import { piles } from '../client/face.ts';
import { point } from '../client/point.ts';
import { Water } from '../client/water.tsx';
import { HER } from '../client/words.ts';
import { waysIn } from './asked.tsx';
import { Hands } from './hands.tsx';
import type { Item } from './list.tsx';
import { Place, Rows, Title, chosenFirst, inHand, raises, useListed } from './list.tsx';
import { useThere } from './there.ts';

const HINT = { desk: 'Point at one: what it does, and both ways it can grow.', phone: 'Tap one: what it does, and both ways it can grow.' } as const;

export function HerPage(props: Props) {
  const { box, model: { obs }, send } = props, phone = isPhone(box), root = useRef<HTMLDivElement>(null), /* It stays until another is pointed at: its words can be read, and pointed at themselves. */ [near, points] = useState<string | null>(null);
  // What was pointed at on the page under this one is not on it.
  useEffect(() => { point.leave(); return () => point.leave(); }, []);
  const arms = (obs?.arms ?? []).flatMap((kind, i): Item[] => (kind === 'plain' ? [] : [{ is: 'arm', id: `arm:${i}`, n: 1, kind }])), parts = chosenFirst(piles(obs?.deck ?? [])).map(({ card, n }): Item => ({ is: 'part', id: card.uid, n, card })), people = (obs?.people ?? []).map(({ id }): Item => ({ is: 'person', id: `person:${id}`, n: 1, kind: id }));
  const hands = [...arms, ...parts], all = [...hands, ...people], listed = useListed(box, [{ items: hands }, { items: people, round: true }], 0), { stand, raised } = listed, there = useThere(all.flatMap((one) => inHand(one).pictures));
  if (obs === null) return null;
  const one = all.find((x) => x.id === near) ?? null, has = one === null || one.is === 'person' ? null : raises(one, raised), close = (): void => send({ kind: 'local', msg: { m: 'look', look: null } });
  return (
    <div className="hf hf-over-all lk-hers" data-form={box.form ?? 'desk'} data-page="her" data-made="list" data-act={obs.act} style={{ width: box.size.w, height: box.size.h, ['--bar' as string]: '0px' }}>
      <Water place="her" act={obs.act} />
      <Her {...bodyOf(obs)} size={box} view={stand} />
      <Hands things={has === null || !there(has.pictures) ? [] : [has]} arms={1} box={box} root={root} />
      <main className="hf-main">
        <div className="hf-hold">
          <Title at={listed.title} title={HER.title} under={HER.deck(obs.deck.length)} />
          <Rows at={listed} items={all} phone={phone} root={root} there={there} near={near} {...(people.length > 0 ? { more: `${people.length} aboard` } : {})} press={(x, seat, inside) => <span key={x.id} {...seat} data-solid="" data-control={x.is} tabIndex={0} onPointerEnter={() => points(x.id)} onFocus={() => points(x.id)}>{inside}</span>} />
          <Place at={listed.place} all={one === null ? [] : waysIn(one)} phone={phone}><p>{HINT[phone ? 'phone' : 'desk']}</p></Place>
        </div>
      </main>
      <button type="button" className="hf-plain lk-close" data-control="close" onClick={close}><Mark name="close" size={phone ? 13 : 16} />{HER.close}</button>
    </div>
  );
}
