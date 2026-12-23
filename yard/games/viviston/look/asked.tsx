// What is asked at a dock and in the drift: which part grows further and which way, which one goes home, and what goes when no rack is free. Her own hands stand up with what is asked about, and it
// is done to them: one is pulled to her heart to grow, off into the black behind her to be gone, and to a side for one of two ways (asked for so, 2026-12-23). What can be had, and what it costs, is the old pages' (`client/pages.tsx`).
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { CardInDeck } from '../rules/types.ts';
import { Does } from '../client/card.tsx';
import { nameOf } from '../client/engine.ts';
import { faceOf, piles, waysOf } from '../client/face.ts';
import { lettersIn } from '../client/fit.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { racksOf } from '../client/her.ts';
import { her } from '../client/her-layer.tsx';
import { highOf } from '../client/hold-hand.ts';
import type { AskOf, Props } from '../client/parts.tsx';
import { Choice, Page, barOf, bodyOf, isPhone } from '../client/parts.tsx';
import type { Pointing, Will } from '../client/point.ts';
import { FURTHER, HOME, PAIR, ROOM, SEAM } from '../client/words.ts';
import { Dust } from './drift.tsx';
import { ASKS, Asking, GripAt, LETTERS, LINE, Over, SMALLER, handOf, tipOf } from './grow.tsx';
import { Hands } from './hands.tsx';
import type { Column, Item } from './list.tsx';
import { Place, Rows, Title, chosenFirst, inHand, raises, useListed } from './list.tsx';
import { usePull } from './pull.ts';
import type { InRow } from './row.ts';
import { rowOf } from './row.ts';
import { pictureOf } from './station.tsx';
import { standsOf } from './stand.ts';
import { useThere } from './there.ts';

const askOf = <K extends AskOf<'further' | 'home' | 'room'>['ask']>({ model: { obs } }: Props, k: K): AskOf<K> | null => (obs !== null && 'ask' in obs.page && obs.page.ask === k ? (obs.page as AskOf<K>) : null);

/** One that is asked about: what is pressed for it, and what is told of it. */
type Asked = { readonly one: Item; readonly k: string; readonly control: string; readonly tells: Partial<Pointing>; readonly alike?: readonly string[] };
/** Where one goes: to her heart, behind her foremost ribs, or off into the black. */
type Goal = 'heart' | 'black';
/** So far it is pulled there, in the page's own pixels, and it goes on by itself. On a phone she lies at the right, and up and down is for the list. */
const PULLS = { desk: { heart: { x: 0, y: 130 }, black: { x: 200, y: 0 } }, phone: { heart: { x: 90, y: 0 }, black: { x: 90, y: 0 } } } as const satisfies Record<'desk' | 'phone', Record<Goal, Spot>>;
const HINT = { desk: 'Point at one.', phone: 'Tap one.' } as const;

/** What it is now, and both that it can become. */
export const waysIn = (one: Item): readonly Column[] => {
  if (one.is !== 'part' || one.card.level > 0) return [{ tag: null, way: 'now', one }];
  const sides = waysOf(one.card.id).map((card): Column => ({ tag: card.way === 'metal' ? FURTHER.metal : FURTHER.own, way: card.way === 'metal' ? 'metal' : 'own', one: { is: 'part', id: `${one.id}/${card.way}`, n: 1, card } }));
  return [{ tag: sides.length > 0 ? PAIR.now : null, way: 'now', one: { ...one, n: 1 } }, ...sides];
};

/** All that can be chosen, to be read at once, and what is pointed at at the foot in one place, in the one hand that she raises. It is pulled to where it goes; to her heart it is only chosen, and nothing is paid by that. `waits`: what has no rack yet. */
function Asks({ props, at, all, waits = null, goal, title, under, back, shows }: { readonly props: Props; readonly at: string; readonly all: readonly Asked[]; readonly waits?: Item | null; readonly goal: Goal; readonly title: string; readonly under: ReactNode; readonly back: boolean; /** What stands at the foot of the one that is pointed at. */ readonly shows: (one: Item) => readonly Column[] }) {
  const { box, send } = props, root = useRef<HTMLDivElement>(null), phone = isPhone(box), items = all.map((a) => a.one), listed = useListed(box, [{ items }], barOf(box)), { stand, raised, place, title: top } = listed, goes = PULLS[phone ? 'phone' : 'desk'][goal];
  const pulled = usePull(props, root, Object.fromEntries(all.map(({ one, tells }) => [one.id, { open: true, free: goal === 'heart' && !phone, way: () => ({ x: goes.x * box.scale, y: goes.y * box.scale }), tells }])), { takes: () => (goal === 'heart' ? 480 : 620) }), { held } = pulled, /* It stays until another is pointed at: its words can be read, and pointed at themselves. */ [last, sees] = useState<string | null>(null), near = pulled.near ?? (items.some((one) => one.id === last) ? last : null);
  useEffect(() => { if (pulled.near !== null) sees(pulled.near); }, [pulled.near]);
  const there = useThere([...items, ...(waits === null ? [] : [waits])].flatMap((one) => inHand(one).pictures)), up = items.find((one) => one.id === near) ?? waits, has = up === null ? null : raises(up, raised);
  // It goes along with the pointer behind her back, a little on its way, or all of it.
  const by: Spot = held === null ? { x: 0, y: 0 } : held.is === 'pulled' && held.by !== undefined ? { x: held.by.x / box.scale, y: held.by.y / box.scale } : { x: goes.x * held.far + (held.is === 'done' && goal === 'black' ? 0.3 * box.size.w : 0), y: goes.y * held.far };
  return (
    <Page {...props} at={at} made="list" bare stand={stand} rest={box.size.h * 0.42} without="touch" foot={back ? <Choice k="back" className="hf-plain" control="back">Back</Choice> : undefined}>
      <Dust obs={props.model.obs!} />
      <Hands things={has === null || !there(has.pictures) ? [] : [{ ...has, thing: { ...has.thing, x: has.thing.x + by.x, y: has.thing.y + by.y } }]} arms={1} box={box} root={root} />
      {goal === 'heart' && <Heart on={pulled.near !== null} box={box} />}
      <div className="hf-hold">
        <Title at={top} title={title} under={under} />
        <Rows at={listed} items={items} phone={phone} root={root} there={there} near={near} gone={held?.id ?? null} onClickCapture={pulled.catches} press={(one, seat, inside) => {
          const { k, control, tells, alike } = all.find((a) => a.one === one)!;
          return <span key={one.id} {...seat} data-solid="" data-deed={one.id} {...(held?.id === one.id ? { 'data-is': held.is } : {})} onPointerDown={pulled.grips(one.id)} onDragStart={(e) => e.preventDefault()}><Choice k={k} className="hf-part" control={control} send={send} style={{ height: '100%' }} {...(alike === undefined ? {} : { alike })} {...(one.is === 'part' ? { card: one.card } : {})} {...(tells.will == null ? {} : { will: tells.will })}>{inside}</Choice></span>;
        }} />
        <Place at={place} all={up === null ? [] : near === null ? [{ tag: NEEDS, way: 'waits', one: up }] : [...shows(up), ...(waits === null ? [] : [{ tag: NEEDS, way: 'waits', one: waits } as const])]} phone={phone}><p>{HINT[phone ? 'phone' : 'desk']}</p></Place>
      </div>
    </Page>
  );
}

/** Behind her foremost ribs it is warm, while one is there that could be pulled to it. */
function Heart({ on, box }: { readonly on: boolean; readonly box: Props['box'] }) {
  useEffect(() => { const p = her()?.place('rib:1'); if (p != null) void her()?.tell({ lamps: [{ x: p.x, on: on ? 0.9 : 0 }] }); }, [on, box]);
  useEffect(() => () => { void her()?.tell({ lamps: [] }); }, []);
  return null;
}
const askedOf = (props: Props, all: ReturnType<typeof piles>, k: string, tells: (c: CardInDeck) => Partial<Pointing>, note: (c: CardInDeck) => Pick<Item, 'note' | 'good'> = () => ({})): readonly Asked[] => chosenFirst(all).map(({ card, n, uids }) => ({ one: { is: 'part', id: card.uid, n, card, ...note(card) }, k: `${k}:${card.uid}`, control: k, tells: { card, ...tells(card) }, ...(n > 1 && card.from === 'start' ? { alike: uids } : {}) }));

/** What grows further, and then which way. */
export function AskFurther(props: Props) {
  const page = askOf(props, 'further'), { obs } = props.model; if (page === null || obs === null) return null;
  const can = new Set(page.cards), card = obs.deck.find((c) => c.uid === page.uid), pays = FURTHER.pays(page.days, page.price); if (card !== undefined) return <Fork key={card.uid} props={props} page={page} card={card} pays={pays} />;
  return <Asks props={props} at="further" goal="heart" back={page.back} title={ASKS.further} under={pays} shows={waysIn} all={askedOf(props, piles(obs.deck.filter((c) => can.has(c.uid))), 'pick', () => ({ will: {} }))} />;
}
/** Which part goes home. What was promised for it is said once where it is the same for every one, else at each; and those that leave no rack free say so, for two Palms can be alike in all but that. */
export function AskHome(props: Props) {
  const page = askOf(props, 'home'), { obs } = props.model; if (page === null || obs === null) return null;
  const of = new Map(page.cards.map((c) => [c.uid, c])), gives = [...new Set(page.cards.map((c) => c.gives))], all = gives.length === 1 ? (gives[0] ?? '') : '', pays: Will = page.price > 0 ? { containers: obs.containers - page.price } : {};
  return <Asks props={props} at="home" goal="black" back={page.back} title={ASKS.home} under={<>{HOME.pays(page.price)}{HOME.frees}{all !== '' && <b className="lk-good"> {all}</b>}</>} shows={(one) => [{ tag: HOME.bye, way: 'goes', one: { ...one, n: 1 } }]}
    all={askedOf(props, piles(obs.deck.filter((c) => of.has(c.uid)), (c) => `${of.get(c.uid)?.frees}${of.get(c.uid)?.gives}`), 'home', (c) => ({ will: { ...(of.get(c.uid)?.frees === true ? { rack: 'free' } : {}), ...pays } }), (c) => { const { gives = '', frees = false } = of.get(c.uid) ?? {}; return all === '' && gives !== '' ? { note: gives, good: true } : frees ? {} : { note: HOME.none }; })} />;
}
/** No rack is free for what joins: what is in them stands there, and one goes. */
export function AskRoom(props: Props) {
  const page = askOf(props, 'room'), { obs } = props.model; if (page === null || obs === null) return null;
  // With a rack gone she holds one thing more than she has racks: it stands here as if it had one.
  const racks = racksOf({ ...bodyOf(obs), racks: Math.max(obs.racks.all, obs.racks.parts + obs.containers) }), last = racks.findLastIndex((r) => r.holds === 'container'), rackOf = (uid: string): number => racks.findIndex((r) => r.holds === 'part' && r.card.uid === uid);
  const parts = askedOf(props, piles(racks.flatMap((r) => (r.holds === 'part' ? [r.card] : []))), 'over', (c) => ({ will: { goes: rackOf(c.uid) } }));
  const waits: Item | null = page.card === null ? null : { is: 'part', id: 'waits', n: 1, card: page.card };
  const box: readonly Asked[] = last < 0 ? [] : [{ one: { is: 'container', id: 'container', n: obs.containers, note: SEAM.brings(obs.containers), box: [last, racks.length] }, k: 'over:container', control: 'over', tells: { will: { containers: obs.containers - 1, goes: last } } }];
  return <Asks props={props} at="room" goal="black" back={false} {...ASKS.room(page.card === null ? null : nameOf(page.card.id))} waits={waits} shows={(one) => [{ tag: GOES, way: 'goes', one: { ...one, n: 1 } }]} all={[...box, ...parts]} />;
}
/** Over the one that goes. */
const GOES = 'cut loose';
/** Over the one that is to have the rack: this very word (asked for so, 2026-12-23). */
const NEEDS = 'waiting';

/** Which way: her hand with the part in the middle, and at either side, faintly, what it becomes. It is pulled to one of them. */
function Fork({ props, page, card, pays }: { readonly props: Props; readonly page: AskOf<'further'>; readonly card: CardInDeck; readonly pays: string }) {
  const { box, model, send } = props, obs = model.obs!, root = useRef<HTMLDivElement>(null), phone = isPhone(box), stand = standsOf(box), row = rowOf(box, 3, 3), [left, mid, right] = row as readonly [InRow, InRow, InRow];
  const will: Will = { ...(page.days > 0 ? { day: obs.day + page.days, lights: Math.max(0, obs.lights - page.days) } : {}), ...(page.price > 0 ? { containers: obs.containers - page.price } : {}) };
  const sides = [{ way: 'own', at: left, tag: FURTHER.own }, { way: 'metal', at: right, tag: FURTHER.metal }] as const, whole = handOf(card), has = inHand({ is: 'part', id: card.uid, n: 1, card }), there = useThere(has.pictures)(has.pictures);
  const pulled = usePull(props, root, Object.fromEntries(sides.map(({ way, at }) => [way, { open: true, skin: true, way: () => ({ x: (at.thing.x - mid.thing.x) * box.scale, y: 0 }), tells: { will } }])), { takes: () => 700 }), { held, near, far } = pulled;
  const to = held === null ? null : (sides.find((s) => s.way === held.id) ?? null), share = to === null ? 0 : far(to.way), back = stand.y - 0.026 * stand.w;
  const thing = { ...mid.thing, x: mid.thing.x + (to === null ? 0 : (to.at.thing.x - mid.thing.x) * share) };
  // The question is in one line over them, and each has its way over its name: the hands are smaller by as much as the longest words need under that, in the smallest window too.
  const faces = [faceOf(card), ...sides.map(({ way }) => faceOf({ id: card.id, way }))], [least, most] = LETTERS[phone ? 'phone' : 'desk'], from = mid.all.y - mid.all.h / 2 + (phone ? LINE : 44) + 1.12 * most, sized = (fits: number): number => Math.min(...faces.map((f) => lettersIn(f, mid.all.w - 6, tipOf(mid, whole, LARGER * SIZE * fits) - from, least, most, true, 1.4)));
  const fits = SMALLER.find((k) => sized(k) > 0) ?? 0.6, letters = sized(fits) || least, size = SIZE * fits, grown = LARGER * size, tip = tipOf(mid, whole, size), tops = tipOf(mid, whole, grown);
  return (
    <Page {...props} at="further" made="rise" bare stand={stand} rest={box.size.h * 0.42} without="touch" foot={page.back ? <Choice k="back" className="hf-plain" control="back">Back</Choice> : undefined}>
      <Dust obs={obs} />
      <Hands things={!there ? [] : [{ ...has, id: 'it', thing, arm: 0, grows: size + (grown - size) * share }]} arms={1} box={box} root={root} />
      <Asking title={ASKS.further} under={`${FURTHER.ways} ${pays}`} line />
      <div ref={root} className="hf-hold lk-rise" onClickCapture={pulled.catches}>
        {there && sides.map(({ way, at, tag }, i) => { const face = faces[i + 1]!; return (
          <Over key={way} id={way} at={at} over={tops} down={back} open is={held?.id === way ? held.is : null} grips={pulled.grips(way)}>
            <Choice k={`way:${way}`} className="hf-part" control={`way-${way}`} will={will} send={send} style={{ height: '100%' }}>
              <Ghost at={at} card={card} way={way} grows={grown} top={at.all.y - at.all.h / 2} shown={(held?.id === way ? 1 - far(way) : 1) * (near === way ? 1 : 0.8)} />
              <GripAt face={face} at={at} grows={grown} phone={phone} tip={tops} right={way === 'metal'} />
              <span className="hf-hold-told" style={{ fontSize: letters, bottom: back - tops }}><i className="lk-way" data-way={way}>{tag}</i><b>{face.name}</b>{face.way !== null && <i className="lk-named">{face.way}</i>}<span><Does face={face} /></span></span>
            </Choice>
          </Over>
        ); })}
        {/* What it is now goes both ways from here. */}
        {there && <span className="hf-thing-at lk-mid" data-solid="" style={{ left: mid.all.x - mid.all.w / 2, top: mid.all.y - mid.all.h / 2, width: mid.all.w, height: back - (mid.all.y - mid.all.h / 2) }} onPointerDown={pulled.grips('own', 'metal')} onDragStart={(e) => e.preventDefault()}>
          {held === null && <GripAt face={faces[0]!} at={mid} grows={size} phone={phone} tip={tip} />}
          <span className="hf-hold-told" style={{ fontSize: letters, bottom: back - tip, opacity: 1 - 0.75 * share }}><b>{faces[0]!.name}</b><span><Does face={faces[0]!} /></span></span>
        </span>}
      </div>
    </Page>
  );
}
/** So large the hand is, where the words have room enough; and what has grown further is so much larger. */
const SIZE = 0.88, LARGER = 1.12;
/** What it becomes, as large as it is then and where it stands then. */
function Ghost({ at, card, way, grows, top, shown }: { readonly at: InRow; readonly card: CardInDeck; readonly way: 'own' | 'metal'; readonly grows: number; readonly top: number; readonly shown: number }) {
  const whole = handOf(card), { thing, all } = at, el = useRef<HTMLImageElement>(null); useEffect(() => { void el.current?.decode?.().catch(() => undefined); }, []);
  if (whole === null) { const by = pictureOf({ id: card.id, way }), h = thing.h * grows; return by === null ? null : <img ref={el} className="lk-becomes" data-way={way} src={by.src} alt="" draggable={false} style={{ left: all.w / 2 - thing.w * grows / 2, top: thing.y - top - h / 2, width: thing.w * grows, height: h, objectFit: 'contain', opacity: 0.42 * shown }} />; }
  const { hand, src } = whole, s = ((thing.h * 1.5) / highOf(hand)) * grows, tip = tipOf(at, whole, grows);
  return <img ref={el} className="lk-becomes" data-way={way} src={src} alt="" draggable={false} style={{ left: all.w / 2 - hand.pinch.x * s, top: tip - top, width: hand.w * s, height: hand.h * s, opacity: 0.42 * shown }} />;
}
