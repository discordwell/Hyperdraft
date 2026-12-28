// What is asked at a dock and in the drift: which part grows further and which way, which one goes home, and what goes when no rack is free. Her own hands stand up with what is asked about, and it
// is done to them: one is pulled to her heart to grow, off into the black behind her to be gone, and to a side for one of two ways (asked for so, 2026-12-23). What can be had, and what it costs, is the old pages' (`client/pages.tsx`).
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { CardInDeck, CardOffer } from '../rules/types.ts';
import { Does, Grip } from '../client/card.tsx';
import { partNamed } from '../client/engine.ts';
import { becomes, faceOf, piles, waysOf } from '../client/face.ts';
import { lettersIn } from '../client/fit.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { racksOf } from '../client/her.ts';
import { her } from '../client/her-layer.tsx';
import { highOf } from '../client/hold-hand.ts';
import type { AskOf, Props } from '../client/parts.tsx';
import { Backs } from '../client/back.tsx';
import { Face } from '../client/marks.tsx';
import { Choice, Page, barOf, bodyOf, isPhone } from '../client/parts.tsx';
import type { Pointing, Will } from '../client/point.ts';
import { point, waits as picksFirst } from '../client/point.ts';
import { Named } from '../client/picked.tsx';
import { Signed } from '../client/signed.tsx';
import { goesBoth, twins } from '../client/helps.ts';
import { FURTHER, HOME, PAIR, PICKS, ROOM, SEAM, goesWords } from '../client/words.ts';
import { Dust } from './drift.tsx';
import { ASKS, Asking, IN, LIES, OUT, Over, SMALLER, laidBy, tipOf, useLater } from './grow.tsx';
import type { InHand } from './hands.tsx';
import { Hands } from './hands.tsx';
import type { Column, Item } from './list.tsx';
import { Place, Rows, Title, chosenFirst, inHand, raises, useListed } from './list.tsx';
import { usePull } from './pull.ts';
import type { InRow } from './row.ts';
import { rowOf } from './row.ts';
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

/** What it is now, and what it is once another is used up for it. */
const bothIn = (one: Item): readonly Column[] => {
  if (one.is !== 'part') return [];
  const card: CardInDeck = { uid: one.id, from: 'start', id: one.card.id, level: 1, way: 'own', both: true, ...('fed' in one.card ? { fed: Number(one.card.fed) } : {}) };
  return [{ tag: PAIR.now, way: 'now', one: { ...one, n: 1 } }, { tag: FURTHER.both, way: 'own', one: { is: 'part', id: `${one.id}/both`, n: 1, card } }];
};

/** All that can be chosen, to be read at once, and what is pointed at at the foot in one place, in the one hand that she raises. It is pulled to where it goes; to her heart it is only chosen, and nothing is paid by that. `waits`: what has no rack yet. */
function Asks({ props, at, all, waits = null, goal, does, title, under, back, foot, shows }: { readonly props: Props; readonly at: string; readonly all: readonly Asked[]; readonly waits?: Item | null; readonly goal: Goal; /** What a press does with one of them. */ readonly does: keyof Pick<typeof PICKS, 'better' | 'home' | 'send' | 'use' | 'loose'>; readonly title: string; readonly under: ReactNode; readonly back: boolean; /** What can be pressed at the foot instead of one of them. */ readonly foot?: ReactNode; /** What stands at the foot of the one that is pointed at. */ readonly shows: (one: Item) => readonly Column[] }) {
  const { box, send } = props, root = useRef<HTMLDivElement>(null), phone = isPhone(box), items = all.map((a) => a.one), listed = useListed(box, [{ items }], barOf(box)), { stand, raised, place, title: top, asked } = listed, goes = PULLS[phone ? 'phone' : 'desk'][goal];
  const pulled = usePull(props, root, Object.fromEntries(all.map(({ one, tells }) => [one.id, { open: true, way: () => ({ x: goes.x * box.scale, y: goes.y * box.scale }), tells }])), { takes: () => (goal === 'heart' ? 480 : 620) }), { held } = pulled, /* It stays until another is pointed at: its words can be read, and pointed at themselves. */ [last, sees] = useState<string | null>(null), near = pulled.near ?? (items.some((one) => one.id === last) ? last : null);
  useEffect(() => { if (pulled.near !== null) sees(pulled.near); }, [pulled.near]);
  const there = useThere([...items, ...(waits === null ? [] : [waits])].flatMap((one) => inHand(one).pictures)), up = items.find((one) => one.id === near) ?? waits, has = up === null ? null : raises(up, raised);
  // It goes along with the pointer behind her back, a little on its way, or all of it.
  const by: Spot = held === null ? { x: 0, y: 0 } : held.is === 'pulled' && held.by !== undefined ? { x: held.by.x / box.scale, y: held.by.y / box.scale } : { x: goes.x * held.far + (held.is === 'done' && goal === 'black' ? 0.3 * box.size.w : 0), y: goes.y * held.far };
  return (
    <Page {...props} at={at} made="list" bare stand={stand} rest={box.size.h * 0.42} without="touch" foot={back ? <Choice k="back" className="hf-plain" control="back">Back</Choice> : foot}>
      <Dust obs={props.model.obs!} />
      <Hands things={has === null || !there(has.pictures) ? [] : [{ ...has, thing: { ...has.thing, x: has.thing.x + by.x, y: has.thing.y + by.y } }]} arms={1} box={box} root={root} />
      {goal === 'heart' && <Heart on={pulled.near !== null} box={box} />}
      <div className="hf-hold">
        <Title at={top} title={title} under={under} high={asked} />
        <Rows at={listed} items={items} phone={phone} root={root} there={there} near={near} gone={held?.id ?? null} does={PICKS[does]} picks={(id) => { pulled.points(id); picksFirst(() => point.leave(), () => point.get().el !== null); }} onClickCapture={pulled.catches} press={(one, seat, inside) => {
          const { k, control, tells, alike } = all.find((a) => a.one === one)!;
          return <span key={one.id} {...seat} data-solid="" data-deed={one.id} {...(held?.id === one.id ? { 'data-is': held.is } : {})} onPointerDown={pulled.grips(one.id)} onDragStart={(e) => e.preventDefault()}><Choice k={k} className="hf-part" control={control} send={send} style={{ height: '100%' }} {...(alike === undefined ? {} : { alike })} {...(one.is === 'part' ? { card: one.card } : {})} {...(tells.will == null ? {} : { will: tells.will })}>{inside}</Choice></span>;
        }} />
        {/* The hand that she raises has it: a press on that is one on it, for that is where one presses next (2026-12-23). */}
        {near !== null && <span className="lk-raised" data-solid="" data-deed={near} style={{ left: raised.x, top: raised.y, width: raised.w, height: raised.h }} onPointerEnter={(e) => { if (e.pointerType !== 'touch') pulled.points(near); }} onPointerLeave={(e) => { if (e.pointerType !== 'touch') point.leave(); }} onPointerDown={pulled.grips(near)} onClickCapture={pulled.catches} />}
        <Place at={place} all={up === null ? [] : near === null ? [{ tag: NEEDS, way: 'waits', one: up }] : [...shows(up), ...(waits === null ? [] : [{ tag: NEEDS, way: 'waits', one: waits } as const])]} phone={phone} {...(does === 'better' && near !== null ? { /* what it becomes looked like a button, and a tap on it only took the part away again (a player, 2026-12-28): it leads on to where the two ways are chosen between, and nothing is paid by that */ goes: () => pulled.goes(near) } : {})}><p>{HINT[phone ? 'phone' : 'desk']}</p></Place>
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
  const phone = isPhone(props.box), can = new Set(page.cards), card = obs.deck.find((c) => c.uid === page.uid), pays = FURTHER.pays(page.days, page.price); if (card !== undefined) return <Fork key={card.uid} props={props} page={page} card={card} pays={pays} />;
  return <Asks props={props} at="further" goal="heart" does="better" back={page.back} title={ASKS.further} under={page.fuses === true ? FURTHER.fuses : ((who) => (who === null ? pays : <>{pays} <span className="lk-keeps"><Face id={who} size={phone ? 20 : 28} />{FURTHER.twin}</span></>))(twins(obs))} shows={page.fuses === true ? bothIn : waysIn} all={askedOf(props, piles(obs.deck.filter((c) => can.has(c.uid))), 'pick', () => ({ will: {} }), (c) => (page.fuses === true || !goesBoth(c) ? {} : { note: FURTHER.other.part(obs.rules.bothWays), good: true }))} />;
}
/** Which part goes home. What was promised for it is said once where it is the same for every one, else at each; and those that leave no rack free say so, for two Palms can be alike in all but that. */
export function AskHome(props: Props) {
  const page = askOf(props, 'home'), { obs } = props.model; if (page === null || obs === null) return null;
  const of = new Map(page.cards.map((c) => [c.uid, c])), gives = [...new Set(page.cards.map((c) => c.gives))], all = gives.length === 1 ? (gives[0] ?? '') : '', pays: Will = page.price > 0 ? { containers: obs.containers - page.price } : {}, words = goesWords(page.days, partNamed(obs, page.into));
  return <Asks props={props} at="home" goal="black" does={words.does} back={page.back} title={words.asks} under={<>{HOME.pays(page.price)}{words.frees}{all !== '' && <> <b className="hf-good">{all}</b></>}<Backs of={page.brings} phone={isPhone(props.box)} /></>} shows={(one) => [{ tag: words.bye, way: 'goes', one: { ...one, n: 1 } }]}
    all={askedOf(props, piles(obs.deck.filter((c) => of.has(c.uid)), (c) => `${of.get(c.uid)?.frees}${of.get(c.uid)?.gives}`), 'home', (c) => ({ will: { ...(of.get(c.uid)?.frees === true ? { rack: 'free' } : {}), ...pays } }), (c) => { const { gives = '', frees = false } = of.get(c.uid) ?? {}; return all === '' && gives !== '' ? { note: gives, good: true } : frees || words !== HOME ? {} : { note: HOME.none }; })} />;
}
/** No rack is free for what joins: what is in them stands there, and one goes. */
export function AskRoom(props: Props) {
  const page = askOf(props, 'room'), { obs } = props.model; if (page === null || obs === null) return null;
  // With a rack gone she holds one thing more than she has racks: it stands here as if it had one.
  const racks = racksOf({ ...bodyOf(obs), racks: Math.max(obs.racks.all, obs.racks.parts + obs.containers) }), last = racks.findLastIndex((r) => r.holds === 'container'), rackOf = (uid: string): number => racks.findIndex((r) => r.holds === 'part' && r.card.uid === uid);
  const parts = askedOf(props, piles(racks.flatMap((r) => (r.holds === 'part' ? [r.card] : []))), 'over', (c) => ({ will: { goes: rackOf(c.uid) } }));
  const waits: Item | null = page.card === null ? null : { is: 'part', id: 'waits', n: 1, card: page.card };
  const box: readonly Asked[] = last < 0 ? [] : [{ one: { is: 'container', id: 'container', n: obs.containers, note: SEAM.brings(obs.containers), box: [last, racks.length] }, k: 'over:container', control: 'over', tells: { will: { containers: obs.containers - 1, goes: last } } }];
  const name = page.card === null ? null : faceOf(page.card).name, asks = ASKS.room(name), old = page.from === 'twin' && name !== null;
  return <Asks props={props} at="room" goal="black" does="loose" back={false} title={asks.title} under={old ? `${asks.under} ${ROOM.orOld}` : asks.under} foot={old ? <Choice k="none" className="hf-plain" control="none">{isPhone(props.box) ? ROOM.it : ROOM.old(name)}</Choice> : undefined} waits={waits} shows={(one) => [{ tag: GOES, way: 'goes', one: { ...one, n: 1 } }]} all={[...box, ...parts]} />;
}
/** Over the one that goes. */
const GOES = 'cut loose';
/** Over the one that is to have the rack: this very word (asked for so, 2026-12-23). */
const NEEDS = 'waiting';

/** Which way. What it is now stands between the two that it can become, and is quieter than they: those are what can be had. One of them is pulled up out of her, and as it comes, what it was goes back in. Their names stand on one line and the words under them, as in a list, and in large letters, for there is nothing else to read here (asked for so, 2026-12-23). */
function Fork({ props, page, card, pays }: { readonly props: Props; readonly page: AskOf<'further'>; readonly card: CardInDeck; readonly pays: string }) {
  const { box, model, send } = props, obs = model.obs!, root = useRef<HTMLDivElement>(null), phone = isPhone(box), { wide, low, under, pull, letters: [least, most] } = FORK[phone ? 'phone' : 'desk'], down = low * box.size.h, stand = { ...standsOf(box), y: standsOf(box).y + down }, back = stand.y - 0.026 * stand.w;
  const row = rowOf(box, 3, 3, wide), will: Will = { ...(page.days > 0 ? { day: obs.day + page.days, lights: Math.max(0, obs.lights - page.days) } : {}), ...(page.price > 0 ? { containers: obs.containers - page.price } : {}) };
  const ways = waysOf(card.id), all = ([['own', FURTHER.own], ['now', PAIR.now], ['metal', FURTHER.metal]] as const).map(([way, tag], arm) => { /* one that has grown the other way already will have both */ const one: CardInDeck | CardOffer = way === 'now' || !ways.some((c) => c.way === way) ? card : becomes(card, way, page.days), at = row[arm]!; return { way, tag, arm, one, face: faceOf(one), has: inHand({ is: 'part', id: way, n: 1, card: one }), at: { ...at, thing: { ...at.thing, y: at.thing.y + down } } }; }).filter(({ way }) => /* the way it has gone already is none that can be had: it stood there, and a press on it did nothing (2026-12-26) */ way === 'now' || way !== card.way);
  const pulled = usePull(props, root, Object.fromEntries((['own', 'metal'] as const).map((way) => [way, { open: true, skin: true, way: () => ({ x: 0, y: -pull * box.scale }), tells: { will } }])), { takes: () => LIES }), { held, near, far } = pulled;
  const there = useThere(all.flatMap((a) => a.has.pictures)), taken = held?.is === 'done' ? held.id : null, laid = useLater(taken !== null, OUT), share = held === null ? 0 : far(held.id);
  // They are smaller by as much as the longest words need over the one that is pulled up.
  const top = row[0]!.all.y - row[0]!.all.h / 2, from = top + under, tip = (fits: number): number => Math.min(...all.map((a) => tipOf(a.at, a.has.whole, fits) - leansUp(a.at, a.has.whole, fits))), sized = (fits: number): number => Math.min(...all.map((a) => lettersIn(a.face, a.at.all.w - 6, tip(fits) - from - 1.15 * most - 12, least, most, true, 1.4)));
  const fits = SMALLER.find((k) => sized(k) > 0) ?? 0.6, letters = sized(fits) || least;
  const hands = all.map(({ way, arm, has, at: { thing } }): InHand => {
    const out = way === 'now' ? share : taken !== null && taken !== way ? 1 : 0;
    return { ...has, arm, grows: fits * (way === 'now' ? LESS : LESS + (1 - LESS) * far(way)), ...(way === 'now' ? { quiet: true } : {}), ...(laid && taken === way ? laidBy(has.whole, thing, stand, back) : { thing: { ...thing, y: thing.y + 1.4 * IN * thing.h * out } }) };
  });
  return (
    <Page {...props} at="further" made="rise" bare stand={stand} rest={box.size.h * 0.42} without="touch" foot={page.back ? <Choice k="back" className="hf-plain" control="back">Back</Choice> : undefined}>
      <Dust obs={obs} />
      <Hands things={hands.filter((_, i) => there(all[i]!.has.pictures))} arms={3} box={box} root={root} near={near} />
      <Asking title={ASKS.further} under={`${FURTHER.ways} ${pays}`} line />
      <div ref={root} className="hf-hold lk-rise" onClickCapture={pulled.catches}>
        {all.map(({ way, tag, face, at, has }) => {
          if (!there(has.pictures)) return null;
          const told = (
            <span className="hf-hold-told" style={{ fontSize: letters, top: under, bottom: 'auto' }}><i className="lk-way" data-way={way}>{way === 'now' ? tag : <Named {...PICKS.way(face.way ?? tag)}>{tag}</Named>}</i><b><span className="lk-grip" data-by=""><Grip face={face} size={phone ? 17 : 30} /></span><Signed>{face.name}</Signed></b>{face.way !== null && <i className="lk-named">{face.way}</i>}<span><Does face={face} /></span></span>
          );
          return way === 'now'
            ? <span key={way} className="hf-thing-at lk-now" data-solid="" style={{ left: at.all.x - at.all.w / 2, top, width: at.all.w, height: back - top, opacity: 1 - share }}>{told}</span>
            : <Over key={way} id={way} at={at} over={from} down={back} open is={held?.id === way ? held.is : null} grips={pulled.grips(way)}><Choice k={`way:${way}`} className="hf-part" control={`way-${way}`} will={will} send={send} style={{ height: '100%' }}>{told}</Choice></Over>;
        })}
      </div>
    </Page>
  );
}
/** An arm that comes from the side leans, and what is long to either side in its picture then stands higher. */
function leansUp({ thing }: InRow, whole: InHand['whole'], grows: number): number { if (whole === null) return 0; const { hand } = whole; return 0.26 * Math.max(0, (Math.max(hand.pinch.x, hand.w - hand.pinch.x) * thing.h * 1.5 * grows) / highOf(hand) - 0.45 * thing.h); }
/** How wide the place of each is, how much lower than elsewhere she lies, how far under the bar its words begin, how far one is pulled, and the least and the largest letters. */
const FORK = { desk: { wide: 400, low: 0, under: 48, pull: 90, letters: [17.4, 19.2] }, phone: { wide: 238, low: 0.1, under: 17, pull: 56, letters: [12, 14] } } as const;
/** So large they are before one is pulled out. */
const LESS = 0.86;
