// What is asked at a dock and in the drift: which part grows further and which way, which one goes home, and what goes when no rack is free. Her own hands stand up with what is asked about, and it
// is done to them: one is pulled to her heart to grow, off into the black behind her to be gone, and to a side for one of two ways (asked for so, 2026-12-23). What can be had, and what it costs, is the old pages' (`client/pages.tsx`).
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { CardInDeck, CardOffer } from '../rules/types.ts';
import { Does, Grip } from '../client/card.tsx';
import { nameOf } from '../client/engine.ts';
import { faceOf, piles, waysOf } from '../client/face.ts';
import { lettersIn } from '../client/fit.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { racksOf } from '../client/her.ts';
import { her } from '../client/her-layer.tsx';
import { highOf } from '../client/hold-hand.ts';
import type { AskOf, Props } from '../client/parts.tsx';
import { Choice, Page, bodyOf, isPhone } from '../client/parts.tsx';
import { boxPaint, paintNumber } from '../client/racks.ts';
import type { Pointing, Will } from '../client/point.ts';
import { FURTHER, HOME, ROOM, SEAM } from '../client/words.ts';
import { url } from './art.ts';
import { Dust } from './drift.tsx';
import { ASKS, Asking, BESIDE, GripAt, LETTERS, Over, Words, handOf, tipOf } from './grow.tsx';
import type { InHand } from './hands.tsx';
import { Hands } from './hands.tsx';
import type { InMany } from './many.ts';
import { FEW, manyOf } from './many.ts';
import { usePull } from './pull.ts';
import type { InRow } from './row.ts';
import { rowOf } from './row.ts';
import { pictureOf } from './station.tsx';
import { standsOf } from './stand.ts';
import { picturesOf, useThere } from './there.ts';

const askOf = <K extends AskOf<'further' | 'home' | 'room'>['ask']>({ model: { obs } }: Props, k: K): AskOf<K> | null => (obs !== null && 'ask' in obs.page && obs.page.ask === k ? (obs.page as AskOf<K>) : null);

/** One that is asked about: what is pressed for it, and what is told of it. `card` null: it is a container. */
type Asked = { readonly id: string; readonly card: CardOffer | null; readonly name: string; readonly n: number; readonly k: string; readonly control: string; readonly tells: Partial<Pointing>; readonly alike?: readonly string[]; /** A line of this page about it alone, and whether that is something she gets. */ readonly note?: string; readonly good?: boolean; /** It waits for what goes, and can not go itself. */ readonly waits?: boolean; /** Which container it is, of how many racks. */ readonly box?: readonly [i: number, racks: number] };
/** So large a hand stands there. */
const REST = 0.86;
/** Where one is pulled to: her heart, behind her foremost ribs, or the black behind her tail. It need not be pulled all the way: so far, in the page's own pixels, and it goes on by itself. */
type Goal = 'heart' | 'black';
const PULLS = { desk: 210, phone: 90 } as const;
/** On the window. */
function goalOf(goal: Goal, box: Props['box']): Spot { const heart = goal === 'heart' ? her()?.place('rib:1') : null; return heart != null ? { x: heart.x, y: heart.y } : { x: box.offset.x + 0.085 * box.size.w * box.scale, y: box.offset.y + 0.74 * box.size.h * box.scale }; }

/** A part of hers as her hand has it, and where it has none of its own its picture between the fingers of one; a container likewise. */
export function inHand({ id, card, box }: Pick<Asked, 'id' | 'card'> & Pick<Partial<Asked>, 'box'>): Pick<InHand, 'id' | 'whole' | 'looks' | 'find'> & { readonly pictures: readonly string[] } {
  const whole = card === null ? null : handOf(card), by = card === null || whole !== null ? null : pictureOf(card), src = by?.src ?? (box === undefined ? null : url(`box-${paintNumber(boxPaint(...box))}`));
  return { id, whole, looks: src === null ? null : <img src={src} alt="" draggable={false} data-round={by?.round === true} />, find: card?.id ?? null, pictures: picturesOf({ whole, src }) };
}

/** All of them in her hands. Pulled to her heart it is only chosen, and nothing is paid by that. */
function Asks({ props, at, all, goal, title, under, back }: { readonly props: Props; readonly at: string; readonly all: readonly Asked[]; readonly goal: Goal; readonly title: string; readonly under: ReactNode; readonly back: boolean }) {
  const { box, send } = props, root = useRef<HTMLDivElement>(null), phone = isPhone(box), few = !phone && all.length <= FEW, n = all.length, many = few ? null : manyOf(box, n, { waits: all[0]?.waits === true, ways: all.some((a) => wayOf(a.card) !== null) }), row = few ? rowOf(box, n, n) : null, stand = many?.stand ?? standsOf(box);
  const seats = (many?.at ?? row) as readonly (InMany | InRow)[], onScreen = ({ thing }: InMany | InRow): Spot => ({ x: box.offset.x + thing.x * box.scale, y: box.offset.y + thing.y * box.scale });
  /** So far on the way to where it goes, or all of it. */
  const way = (i: number, all = false) => (): Spot => { const from = onScreen(seats[i]!), to = goalOf(goal, box), x = to.x - from.x, y = to.y - from.y, long = Math.max(1, Math.hypot(x, y)), k = all ? 1 : Math.min(1, (PULLS[phone ? 'phone' : 'desk'] * box.scale) / long); return { x: x * k, y: y * k }; };
  const pulled = usePull(props, root, Object.fromEntries(all.map((a, i) => [a.id, { open: a.waits !== true, free: goal === 'heart' && !phone, way: way(i), tells: a.tells }])), { takes: () => (goal === 'heart' ? 480 : 620) }), { near, held } = pulled, [seen, sees] = useState(false);
  const pictures = all.map((a) => inHand(a).pictures), there = useThere(pictures.flat());
  const things = all.map((a, i): InHand => { const { thing, arm } = seats[i]!; return { ...inHand(a), thing, arm, grows: REST * (held?.id === a.id && held.is === 'done' ? 0.8 : 1), ...(many?.at[i]?.far === true ? { far: true } : {}), ...(a.waits === true ? { bright: true } : {}) }; });
  // Where the one is that is pulled: under the pointer, a little on its way, or there.
  const spot = useRef<Spot>({ x: 0, y: 0 }), which = held === null ? -1 : all.findIndex((a) => a.id === held.id);
  if (held !== null && which >= 0) { const from = onScreen(seats[which]!), by = held.is === 'pulled' && held.by !== undefined ? held.by : way(which, held.is === 'done')(), k = held.is === 'lifted' ? held.far : 1; spot.current = { x: from.x + by.x * k - (held.is === 'done' && goal === 'black' ? 0.2 * innerWidth : 0), y: from.y + by.y * k }; }
  // Names that stand side by side do not touch.
  const letters = Math.max(phone ? 9 : 13, Math.min(phone ? 11 : 17, ...seats.map((q, i) => (q.all.w - 3) / ((all[i]!.name.length + (all[i]!.n > 1 ? 2 : 0)) * 0.62))));
  const back0 = stand.y - 0.026 * stand.w, one = all.find((a) => a.id === near) ?? (seen ? (all.find((a) => a.waits === true) ?? null) : null);
  return (
    <Page {...props} at={at} made="rise" bare stand={stand} rest={box.size.h * 0.42} without="touch" foot={back ? <Choice k="back" className="hf-plain" control="back">Back</Choice> : undefined}>
      <Dust obs={props.model.obs!} />
      <Hands things={things.filter((_, i) => there(pictures[i]!))} arms={n} box={box} root={root} near={near} dims={0.5} lifted={which < 0 ? null : held!.id} at={spot} />
      {goal === 'heart' ? <Heart on={near !== null} box={box} /> : <Away one={held?.is === 'done' ? null : one} box={box} high={(seats[0]?.thing.h ?? 0) * REST} />}
      <Asking title={title} under={under} />
      <div ref={root} className="hf-hold lk-rise" onClickCapture={pulled.catches}>
        {many !== null && <Told at={many.told} phone={phone} one={one} />}
        {all.map((a, i) => {
          if (!there(pictures[i]!)) return null;
          const seat = seats[i]!, tip = many?.at[i]?.name ?? tipOf(seat as InRow, inHand(a).whole, REST), down = many === null ? back0 : seat.all.y + seat.all.h / 2, face = a.card === null ? null : faceOf(a.card), top = seat.all.y - seat.all.h / 2;
          const words = few && face !== null ? <Words face={face} name={named(a)} w={seat.all.w} high={tip - top - BESIDE} phone={false} over={tip} down={down}>{a.note !== undefined && <small className={a.good === true ? 'lk-good' : undefined}>{a.note}</small>}</Words>
            : <span className="hf-hold-told lk-named" style={{ fontSize: letters, bottom: down - tip }}><b>{named(a)}</b>{wayOf(a.card) !== null && <i>{wayOf(a.card)}</i>}{(few || a.waits === true) && a.note !== undefined && <small>{a.note}</small>}</span>;
          return (
            <Over key={a.id} id={a.id} at={seat as InRow} over={tip} down={down} open is={held?.id === a.id ? held.is : null} grips={pulled.grips(a.id)}>
              {few && face !== null && <GripAt face={face} at={seat as InRow} grows={REST} phone={false} />}
              {a.waits === true ? <span className="hf-part lk-waits" onPointerEnter={() => sees(true)} onPointerLeave={(e) => { if (e.pointerType !== 'touch') sees(false); }}>{words}</span> : <Choice k={a.k} className="hf-part" control={a.control} send={send} style={{ height: '100%' }} {...(a.alike === undefined ? {} : { alike: a.alike })} {...(a.card === null ? {} : { card: a.card })} {...(a.tells.will == null ? {} : { will: a.tells.will })}>{words}</Choice>}
            </Over>
          );
        })}
      </div>
    </Page>
  );
}
/** Which way it has grown, by name: hands that look alike are told apart by it without being pointed at (asked for so, 2026-12-23). */
export const wayOf = (card: CardOffer | null): string | null => (card === null ? null : faceOf(card).way);
const named = ({ name, n }: Asked): ReactNode => <>{name}{n > 1 && <small> ×{n}</small>}</>;

/** One place over all of them, in the middle: what the one that is pointed at does. What it can become stands at the foot (`client/point.ts`). */
function Told({ at, phone, one }: { readonly at: { readonly top: number; readonly h: number }; readonly phone: boolean; readonly one: Asked | null }) {
  const face = one?.card == null ? null : faceOf(one.card), w = phone ? 590 : 660, size = face === null ? (phone ? 12 : 18) : lettersIn(face, w, at.h, phone ? 9.5 : 15.4, phone ? 12 : 18, true, 1.36) || (phone ? 9.5 : 15.4);
  return (
    <div className="lk-told" style={{ top: at.top, height: at.h, fontSize: size, ...(phone ? { left: 226, right: 10 } : {}) }}>
      {one !== null && <p className="lk-one" style={{ width: w }}><b>{face !== null && <span className="lk-grip" data-by=""><Grip face={face} size={size * 1.36} /></span>}{one.name}{face !== null && face.way !== null && <i>{face.way}</i>}</b>{face !== null && <span><Does face={face} /></span>}{one.note !== undefined && <small className={one.good === true ? 'lk-good' : undefined}>{one.note}</small>}</p>}
    </div>
  );
}

/** Behind her foremost ribs it is warm, while one is there that could be pulled to it. */
function Heart({ on, box }: { readonly on: boolean; readonly box: Props['box'] }) {
  useEffect(() => { const p = her()?.place('rib:1'); if (p != null) void her()?.tell({ lamps: [{ x: p.x, on: on ? 0.9 : 0 }] }); }, [on, box]);
  useEffect(() => () => { void her()?.tell({ lamps: [] }); }, []);
  return null;
}
/** Where it goes, faintly: small already, and turning. */
function Away({ one, box, high }: { readonly one: Asked | null; readonly box: Props['box']; readonly high: number }) {
  if (one === null || one.waits === true) return null;
  const { whole, looks } = inHand(one), { x, y } = goalOf('black', box);
  return <span className="lk-away" style={{ left: (x - box.offset.x) / box.scale, top: (y - box.offset.y) / box.scale, height: high * 1.1, width: high * 1.1 }}>{whole === null ? looks : <img src={whole.src} alt="" draggable={false} />}</span>;
}

const askedOf = (props: Props, all: ReturnType<typeof piles>, k: string, tells: (c: CardInDeck) => Partial<Pointing>, note: (c: CardInDeck) => string = () => ''): readonly Asked[] => all.map(({ card, n, uids }) => ({ id: card.uid, card, name: faceOf(card).name, n, k: `${k}:${card.uid}`, control: k, tells: { card, ...tells(card) }, ...(n > 1 && card.from === 'start' ? { alike: uids } : {}), ...(note(card) === '' ? {} : { note: note(card), good: true }) }));

/** What grows further, and then which way. */
export function AskFurther(props: Props) {
  const page = askOf(props, 'further'), { obs } = props.model; if (page === null || obs === null) return null;
  const can = new Set(page.cards), card = obs.deck.find((c) => c.uid === page.uid), pays = FURTHER.pays(page.days, page.price); if (card !== undefined) return <Fork key={card.uid} props={props} page={page} card={card} pays={pays} />;
  return <Asks props={props} at="further" goal="heart" back={page.back} title={ASKS.further} under={pays} all={askedOf(props, piles(obs.deck.filter((c) => can.has(c.uid))), 'pick', () => ({ will: {} }))} />;
}
/** Which part goes home. What was promised for it is said once where it is the same for every one, else at each. */
export function AskHome(props: Props) {
  const page = askOf(props, 'home'), { obs } = props.model; if (page === null || obs === null) return null;
  const of = new Map(page.cards.map((c) => [c.uid, c])), gives = [...new Set(page.cards.map((c) => c.gives))], all = gives.length === 1 ? (gives[0] ?? '') : '', pays: Will = page.price > 0 ? { containers: obs.containers - page.price } : {};
  return <Asks props={props} at="home" goal="black" back={page.back} title={ASKS.home} under={<>{HOME.pays(page.price)}{HOME.frees}{all !== '' && <b className="lk-good"> {all}</b>}</>}
    all={askedOf(props, piles(obs.deck.filter((c) => of.has(c.uid)), (c) => `${of.get(c.uid)?.frees}${of.get(c.uid)?.gives}`), 'home', (c) => ({ will: { ...(of.get(c.uid)?.frees === true ? { rack: 'free' } : {}), ...pays } }), (c) => (all === '' ? (of.get(c.uid)?.gives ?? '') : ''))} />;
}
/** No rack is free for what joins: what is in them stands there, and one goes. */
export function AskRoom(props: Props) {
  const page = askOf(props, 'room'), { obs } = props.model; if (page === null || obs === null) return null;
  // With a rack gone she holds one thing more than she has racks: it stands here as if it had one.
  const racks = racksOf({ ...bodyOf(obs), racks: Math.max(obs.racks.all, obs.racks.parts + obs.containers) }), last = racks.findLastIndex((r) => r.holds === 'container'), rackOf = (uid: string): number => racks.findIndex((r) => r.holds === 'part' && r.card.uid === uid);
  const parts = askedOf(props, piles(racks.flatMap((r) => (r.holds === 'part' ? [r.card] : []))), 'over', (c) => ({ will: { goes: rackOf(c.uid) } }));
  const waits: readonly Asked[] = page.card === null ? [] : [{ id: 'waits', card: page.card, name: nameOf(page.card.id), n: 1, k: '', control: '', tells: {}, note: NEEDS, waits: true }];
  const box: readonly Asked[] = last < 0 ? [] : [{ id: 'container', card: null, name: ROOM.container, n: obs.containers, k: 'over:container', control: 'over', tells: { will: { containers: obs.containers - 1, goes: last } }, note: SEAM.brings(obs.containers), box: [last, racks.length] }];
  return <Asks props={props} at="room" goal="black" back={false} {...ASKS.room(page.card === null ? null : nameOf(page.card.id))} all={[...waits, ...box, ...parts]} />;
}
/** Under the one that is to have the rack: this very word (asked for so, 2026-12-23). */
const NEEDS = 'waiting';

/** Which way: her hand with the part in the middle, and at either side, faintly, what it becomes. It is pulled to one of them. */
function Fork({ props, page, card, pays }: { readonly props: Props; readonly page: AskOf<'further'>; readonly card: CardInDeck; readonly pays: string }) {
  const { box, model, send } = props, obs = model.obs!, root = useRef<HTMLDivElement>(null), phone = isPhone(box), stand = standsOf(box), row = rowOf(box, 3, 3), [left, mid, right] = row as readonly [InRow, InRow, InRow];
  const will: Will = { ...(page.days > 0 ? { day: obs.day + page.days, lights: Math.max(0, obs.lights - page.days) } : {}), ...(page.price > 0 ? { containers: obs.containers - page.price } : {}) };
  const sides = [{ way: 'own', at: left, tag: FURTHER.own }, { way: 'metal', at: right, tag: FURTHER.metal }] as const, whole = handOf(card), now = { id: card.uid, card } as const, has = inHand(now), there = useThere(has.pictures)(has.pictures);
  const pulled = usePull(props, root, Object.fromEntries(sides.map(({ way, at }) => [way, { open: true, skin: true, way: () => ({ x: (at.thing.x - mid.thing.x) * box.scale, y: 0 }), tells: { will } }])), { takes: () => 700 }), { held, near, far } = pulled;
  const to = held === null ? null : (sides.find((s) => s.way === held.id) ?? null), share = to === null ? 0 : far(to.way), size = phone ? 0.84 : 0.88, back = stand.y - 0.026 * stand.w, tip = tipOf(mid, whole, size), grown = LARGER * size;
  const thing = { ...mid.thing, x: mid.thing.x + (to === null ? 0 : (to.at.thing.x - mid.thing.x) * share) };
  const faces = [faceOf(card), ...sides.map(({ way }) => faceOf({ id: card.id, way }))], tops = tipOf(mid, whole, grown), letters = Math.min(...faces.map((f) => lettersIn(f, mid.all.w - 6, tops - (mid.all.y - mid.all.h / 2) - (phone ? 13 : 22), ...LETTERS[phone ? 'phone' : 'desk'], true, 1.4) || LETTERS[phone ? 'phone' : 'desk'][0]));
  return (
    <Page {...props} at="further" made="rise" bare stand={stand} rest={box.size.h * 0.42} without="touch" foot={page.back ? <Choice k="back" className="hf-plain" control="back">Back</Choice> : undefined}>
      <Dust obs={obs} />
      <Hands things={!there ? [] : [{ ...has, id: 'it', thing, arm: 0, grows: size + (grown - size) * share }]} arms={1} box={box} root={root} />
      <Asking title={ASKS.further} under={`${FURTHER.ways} ${pays}`} />
      <div ref={root} className="hf-hold lk-rise" onClickCapture={pulled.catches}>
        {there && sides.map(({ way, at, tag }, i) => { const face = faces[i + 1]!; return (
          <Over key={way} id={way} at={at} over={tops} down={back} open is={held?.id === way ? held.is : null} grips={pulled.grips(way)}>
            <Choice k={`way:${way}`} className="hf-part" control={`way-${way}`} will={will} send={send} style={{ height: '100%' }}>
              <Ghost at={at} card={card} way={way} grows={grown} top={at.all.y - at.all.h / 2} shown={(held?.id === way ? 1 - far(way) : 1) * (near === way ? 1 : 0.8)} />
              <GripAt face={face} at={at} grows={grown} phone={phone} right={way === 'metal'} />
              <span className="hf-hold-told" style={{ fontSize: letters, bottom: back - tops }}><i className="lk-way" data-way={way}>{tag}</i><b>{face.name}</b><span><Does face={face} /></span></span>
            </Choice>
          </Over>
        ); })}
        {/* What it is now goes both ways from here. */}
        {there && <span className="hf-thing-at lk-mid" data-solid="" style={{ left: mid.all.x - mid.all.w / 2, top: mid.all.y - mid.all.h / 2, width: mid.all.w, height: back - (mid.all.y - mid.all.h / 2) }} onPointerDown={pulled.grips('own', 'metal')} onDragStart={(e) => e.preventDefault()}>
          {held === null && <GripAt face={faces[0]!} at={mid} grows={size} phone={phone} />}
          <span className="hf-hold-told" style={{ fontSize: letters, bottom: back - tip, opacity: 1 - 0.75 * share }}><b>{faces[0]!.name}</b><span><Does face={faces[0]!} /></span></span>
        </span>}
      </div>
    </Page>
  );
}
/** What has grown further is so much larger. */
const LARGER = 1.12;
/** What it becomes, as large as it is then and where it stands then. */
function Ghost({ at, card, way, grows, top, shown }: { readonly at: InRow; readonly card: CardInDeck; readonly way: 'own' | 'metal'; readonly grows: number; readonly top: number; readonly shown: number }) {
  const whole = handOf(card), { thing, all } = at, el = useRef<HTMLImageElement>(null); useEffect(() => { void el.current?.decode?.().catch(() => undefined); }, []);
  if (whole === null) { const by = pictureOf({ id: card.id, way }), h = thing.h * grows; return by === null ? null : <img ref={el} className="lk-becomes" data-way={way} src={by.src} alt="" draggable={false} style={{ left: all.w / 2 - thing.w * grows / 2, top: thing.y - top - h / 2, width: thing.w * grows, height: h, objectFit: 'contain', opacity: 0.42 * shown }} />; }
  const { hand, src } = whole, s = ((thing.h * 1.5) / highOf(hand)) * grows, tip = tipOf(at, whole, grows);
  return <img ref={el} className="lk-becomes" data-way={way} src={src} alt="" draggable={false} style={{ left: all.w / 2 - hand.pinch.x * s, top: tip - top, width: hand.w * s, height: hand.h * s, opacity: 0.42 * shown }} />;
}
