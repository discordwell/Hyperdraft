// A dock in the new look: one long station over her, and out of its collars come hands that hold out what is for sale (asked for so, 2026-12-23).
// It is paid with the containers behind her ribs, and her own arms do it. What can be had and what it does is the old page's (`client/dock-page.tsx`), word for word.
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { useTip } from '../../../packages/shell/src/ui/Tip.tsx';
import type { Observation } from '../rules/observe.ts';
import { Does, Grip } from '../client/card.tsx';
import { nameOf } from '../client/engine.ts';
import { faceOf, linesOf } from '../client/face.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { boxPart, cardPart } from '../client/her.ts';
import { calm, her, placeOf } from '../client/her-layer.tsx';
import { opening, pace } from '../client/move/pace.ts';
import type { PageOf, Props } from '../client/parts.tsx';
import { Choice, Go, Page, barOf, bodyOf, isPhone } from '../client/parts.tsx';
import type { Will } from '../client/point.ts';
import { usePoint } from '../client/point.ts';
import { boxPaint, paintNumber } from '../client/racks.ts';
import { Signed } from '../client/signed.tsx';
import { Said } from '../client/steps/said.tsx';
import { Named } from '../client/picked.tsx';
import { PICKS, PORT, WHY } from '../client/words.ts';
import { url } from './art.ts';

import { WRIST, numberAt, shapeOf } from './dock-lay.ts';
import type { Errand } from './errands.ts';
import { Crew } from './errands.ts';
import { whale } from './index.ts';
import { looseIn } from './loose.ts';
import { looseOf } from './parts.ts';
import { pieceOf } from './pieces.ts';
import { stationHand } from './withdraws.ts';
import { berthed, berthsOf, type Berths, type Goes, type Hold, idles } from './stows.ts';
import { newBody } from './dress.ts';
import type { Skin } from './skins.tsx';
import { SKINS, firstOf } from './skins.tsx';
import type { Stand } from '../client/her-layer.tsx';
import { BARE, DESK, desk, inOrder, phone as phoneRows, type Place, type Told } from './dock-row.ts';
import { useDrawn } from './there.ts';
import { Asks, Collar, Comes, Drop, Grows, Knife, PartHeld, Spine } from './station.tsx';

type Port = PageOf<'port'>;
type Deal = Port['deals'][number];
/** One hand of the station: whose it is, what it holds, and what is said of that. */
type Offer = Told & {
  readonly key: string; readonly control: string; readonly who: string; readonly can: Deal | Port['home']; readonly done: string;
  /** Drawn so high, in the hand of somebody. */ readonly thing: (of: { readonly high: number; readonly skin: Skin; readonly place: Place }) => ReactNode; /** It comes out of no collar: somebody stands there. */ readonly stands?: true; /** Nobody chooses among its words: it is its picture, what it costs and its number, and what it is called and does is read when one points at it (asked for so, 2026-12-23). */ readonly serves?: true; readonly grip?: { readonly digits: number; readonly is: ReactNode }; /** Its words as they are written. */ readonly words: ReactNode; /** What a press does, on its name; without it the name says it. */ readonly does?: { readonly does: string; readonly deed: string };
  readonly over: Partial<Parameters<typeof Choice>[0]>;
};

/** So large is the number of a hand. */
const NUMBER = (phone: boolean): number => (phone ? 17 : 38);

function offered(d: Deal, obs: Observation, send: Props['send'], phone: boolean): Offer {
  const { goods } = d, paid: Will = { containers: obs.containers - d.price }, own = { key: d.key, control: d.key, who: nameOf(d.who), price: d.price, can: d, done: PORT.done };
  switch (goods.kind) {
    case 'part': {
      const face = faceOf(goods.card);
      return { ...own, name: face.name, does: PICKS.take(face.name), way: face.way, says: [[face.reminds, face.text].filter((q) => q !== undefined).join(" ")], words: <Does face={face} />, shape: shapeOf(goods.card.id) ?? BARE.plain, thing: (of) => <PartHeld card={goods.card} {...of} />, grip: { digits: `${face.grip}`.length, is: <Grip face={face} size={NUMBER(phone)} /> }, over: { maybe: { is: 'card', card: goods.card }, will: obs.racks.free + d.price <= 0 ? paid : { ...paid, rack: 'take' }, card: goods.card, send } };
    }
    case 'person': {
      const { gives, asks } = linesOf(goods.id);
      return { ...own, name: nameOf(goods.id), does: PICKS.hire(nameOf(goods.id)), says: asks === null ? [gives] : [gives, asks], words: <><Said text={gives} />{asks !== null && <span className="lk-asks"><Said text={asks} /></span>}</>, stands: true, person: goods.id, thing: ({ high, place: { own } }) => own !== null && <Comes id={goods.id} high={high} stands={own.stands} x={own.x - WRIST * own.wide} />, over: { maybe: { is: 'person', id: goods.id }, will: paid } };
    }
    case 'blood': { const says = d.gets > 0 ? PORT.bloodIs(obs.blood + d.gets, obs.bloodMax) : PORT.bloodFull(goods.n); return { ...own, name: PORT.blood(d.gets), does: PICKS.take(PORT.blood(d.gets).replace('+', '')), says: [says], words: says, serves: true, grip: { digits: `+${d.gets}`.length, is: <span className="hf-grip-of" aria-hidden="true" style={{ fontSize: NUMBER(phone) }}><b>+{d.gets}</b></span> }, shape: BARE.blood, thing: (of) => <Drop {...of} high={of.high * of.place.less} />, over: { will: { ...paid, blood: obs.blood + d.gets } } }; }
    case 'surgery': return { ...own, name: PORT.surgery, says: [PORT.surgeryIs], words: PORT.surgeryIs, serves: true, shape: BARE.surgery, thing: (of) => <Grows {...of} high={of.high * of.place.less} />, over: { will: paid } };
  }
}
/** A part of hers that may stay here for good. */
function home({ home: h }: Port, obs: Observation, tip: ReturnType<typeof useTip>, phone: boolean): Offer {
  const price = h.why === 'done' ? 0 : h.price;
  return { key: 'home', control: 'home', who: PORT.home.title, price, can: h, done: PORT.home.done, name: PORT.home.name, says: [PORT.home.line], words: PORT.home.line, serves: true, shape: BARE.home, thing: (of) => <Asks {...of} high={of.high * of.place.less} />, over: { tip, /* a finger's first tap says what it is, as everywhere here */ ...(price > 0 || phone ? { will: { containers: obs.containers - price } } : {}) } };
}

/** What it costs: the very containers it takes, the last of hers, `top` the first of them. What she has not got is only an outline, which swells when the thing is pressed all the same (`client/move/refuse.ts`; asked for so, 2026-12-24), and one that is on its way there or home a shadow (asked for so, 2026-12-23). */
const Price = ({ n, top, has, racks, away }: { readonly n: number; readonly top: number; readonly has: number; readonly racks: number; readonly away: ReadonlySet<number> | undefined }) => <>{Array.from({ length: n }, (_, i) => (i < has ? <img key={i} src={url(`box-${paintNumber(boxPaint(top - i, racks))}`)} data-away={away?.has(i) === true} alt="" draggable={false} /> : <i key={i} data-lacks="true" />))}</>;

function Hangs({ o, obs, high, skin, place, paid, away }: { readonly o: Offer; readonly obs: Observation; readonly high: number; readonly skin: Skin; readonly place: Place; /** The first of the containers it was paid with, once it is. */ readonly paid: number | null; readonly away: ReadonlySet<number> | undefined }) {
  const gone = !o.can.open && o.can.why === 'done', why = o.can.open || o.can.why === null ? null : o.can.why, hand = useRef<HTMLSpanElement>(null), { el: pointed } = usePoint(), said = pointed !== null && hand.current !== null && pointed.contains(hand.current), up = useDrawn(hand) || gone, { price: n } = o, top = gone ? paid ?? obs.containers + n - 1 : obs.containers - 1;
  return (
    <Choice {...o.over} k={o.key} className={`lk-offer${up ? '' : ' lk-yet'}${o.serves === true ? ' lk-serves' : ''}${said ? ' lk-said' : ''}`} control={o.control} can={o.can} says quiet>
      <span className="lk-unseen">{o.who}</span>
      <span ref={hand} className="lk-hand" data-of={o.key} data-gone={gone} {...(o.stands === true ? { 'data-stands': '' } : {})}>{o.stands !== true && <Collar front={false} />}{!gone && o.thing({ high, skin, place })}{o.stands !== true && <Collar front />}{!gone && up && o.grip?.is}</span>
      {/* What was paid stays on the station beside the empty collar (asked for so, 2026-12-23). */}
      {up && (n > 0 || !gone) && <span className="lk-cost" data-n={gone ? 0 : n} data-paid={gone}>{n > 0 ? <Price n={n} top={top} has={gone ? n : obs.containers} racks={obs.racks.all} away={away} /> : <small>{PORT.home.wants(0)}</small>}</span>}
      {gone ? <small className="lk-why" data-why="done">{o.done}</small> : up && <>
        <span className="lk-name"><b><Named {...o.does}><Signed>{o.name}</Signed></Named></b>{o.way != null && <i>{o.way}</i>}</span>
        {/* That there are too few containers is seen: those she has not got are outlines. */}
        <span className="lk-says">{o.words}{why !== null && why !== 'containers' && <small className="lk-why" data-why={why}>{WHY[why]}</small>}</span>
      </>}
    </Choice>
  );
}

/** What a dock was when it was last on the page, and the first of the containers that each thing was paid with. What was paid while something else was asked is fetched when the dock is back. */
type Before = { readonly dock: string; readonly obs: Observation; readonly page: Port; readonly held: ReadonlyMap<string, HTMLElement>; readonly paid: ReadonlyMap<string, number>; /** Where her containers stand. */ readonly berths: Berths };
let before: Before | null = null;
const isDone = (page: Port, key: string): boolean => (key === 'home' ? page.home.why === 'done' : page.deals.find((d) => d.key === key)?.done === true);
const keysOf = (page: Port): readonly string[] => [...page.deals.map((d) => d.key), 'home'];
const image = (src: string): HTMLImageElement => Object.assign(new Image(), { src, draggable: false });
/** A container of hers as the pointer takes it. */
const boxOf = (i: number, racks: number) => ({ id: boxPart(i), from: placeOf(boxPart(i)), el: image(url(`box-${paintNumber(boxPaint(i, racks))}`)) });
/** Where blood goes into her: on her strip under the bay that is nearest to there, so that the crane of that bay brings it and none reaches over the others (asked for so, 2026-12-24). */
const veinAt = (x: number): Spot | null => [0, 1, 2, 3, 4].flatMap((n) => { const rib = placeOf(`rib:${n}`), bay = placeOf(`front:${n}`); return rib === null ? [] : [{ x: bay?.x ?? rib.x, y: placeOf(`bleeds:${n}`)?.y ?? rib.y }]; }).reduce<Spot | null>((a, b) => (a !== null && Math.abs(a.x - x) <= Math.abs(b.x - x) ? a : b), null);
const middleOf = ({ left, top, width, height }: DOMRect): Spot => ({ x: left + width / 2, y: top + height / 2 });
/** Where the `i`th container that this costs stands on the station, from below. */
function slotOf(key: string, i: number): { readonly at: Spot; readonly size: { readonly wide: number; readonly high: number } } | null { const el = document.querySelector(`.lk-hand[data-of="${CSS.escape(key)}"] ~ .lk-cost`)?.children[i]?.getBoundingClientRect(); return el === undefined || el.width === 0 ? null : { at: middleOf(el), size: { wide: el.width, high: el.height } }; }
/** Blood as it is held out (`Drop` in station.tsx), for a hand that carries it. */
const DROP = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 130" width="300" height="390"><path d="M50 4C66 32 90 56 90 84A40 40 0 0 1 10 84C10 56 34 32 50 4Z" fill="#a8122e"/><path d="M50 4C66 32 90 56 90 84A40 40 0 0 1 50 124C70 112 76 92 72 72C68 50 56 30 50 4Z" fill="#74102c"/><path d="M50 4C48 34 24 58 22 84C21 96 25 104 30 110C18 103 10 95 10 84C10 56 34 32 50 4Z" fill="#d8344a"/><path d="M29 74C31 64 37 55 42 49C40 60 36 70 34 82C32 84 28 80 29 74Z" fill="#f58e8c"/></svg>')}`;
/** How high something is as a hand has it between the station and her, for the height of the station's hands: a drop, and any other thing. */
const CARRIED = { blood: 0.44, thing: 0.6 } as const;

/** What costs containers, and can be had now. */
const PAYABLE = '.lk-offer:not(:disabled):has(.lk-cost:not([data-n="0"]))';
/** One of her containers can be pulled up to what it is to pay: the same press by another way (asked for so, 2026-12-23). Says which is out of its rack. */
function usePull(crew: RefObject<Crew | null>, obs: Observation | null, page: Port | null): string | null {
  const [lifted, setLifted] = useState<string | null>(null), racks = obs?.racks.all ?? 0, on = obs !== null && page !== null;
  useEffect(() => {
    if (!on) return;
    const root = document.documentElement; let holds: number | null = null, over: Element | null = null;
    const boxAt = (e: PointerEvent): string | null => { const t = e.target; if (!(t instanceof Element) || t.closest('button, a, [data-solid], [role=dialog], .hf-bar') !== null) return null; const id = her()?.pick(e.clientX, e.clientY) ?? null; return id?.startsWith('box:') === true ? id : null; };
    const payable = (e: PointerEvent): HTMLButtonElement | null => document.elementFromPoint(e.clientX, e.clientY)?.closest('.hf-choice')?.querySelector<HTMLButtonElement>(PAYABLE) ?? null;
    /** All that a container of hers can pay is lit while one is out, and the one it is held to is filled (asked for so, 2026-12-24). */
    const lights = (hot: Element | null | undefined): void => { for (const el of document.querySelectorAll<HTMLElement>(PAYABLE)) { if (hot === undefined) delete el.dataset['takes']; else el.dataset['takes'] = el === hot ? 'here' : 'it'; } };
    /* A finger says nowhere what it is over: a mouse would. */ const says = (what: 'pointerover' | 'pointerout', to: Element, other: Element | null): void => { to.dispatchEvent(new PointerEvent(what, { bubbles: true, pointerType: 'mouse', relatedTarget: other })); };
    const down = (e: PointerEvent): void => {
      const id = e.button === 0 && holds === null ? boxAt(e) : null; if (id === null) return;
      if (crew.current?.pulls(boxOf(Number(id.slice(4)), racks), { x: e.clientX, y: e.clientY }, (out) => setLifted(out ? id : null)) !== true) return;
      holds = e.pointerId; root.dataset['pulls'] = 'has'; lights(null); if (e.target instanceof Element && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId); e.preventDefault();
    };
    const move = (e: PointerEvent): void => {
      if (holds === null) { if (e.pointerType === 'mouse') { if (boxAt(e) === null) delete root.dataset['pulls']; else root.dataset['pulls'] = 'can'; } return; }
      if (e.pointerId !== holds) return; crew.current?.moves({ x: e.clientX, y: e.clientY }); lights(payable(e));
      if (e.pointerType !== 'mouse') { const now = payable(e); if (now !== over) { if (over !== null) says('pointerout', over, now); if (now !== null) says('pointerover', now, over); over = now; } }
    };
    const up = (e: PointerEvent): void => {
      if (e.pointerId !== holds) return; holds = null; over = null; delete root.dataset['pulls'];
      const to = e.type === 'pointerup' ? payable(e) : null; lights(undefined); to?.click();
      // Nothing was paid with it: it goes back.
      setTimeout(() => crew.current?.drops(), to === null ? 0 : 400);
    };
    addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    return () => { removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); delete root.dataset['pulls']; };
  }, [on, racks, crew]);
  return lifted;
}
const NOTHING: ReadonlySet<string> = new Set();
const cubicle = (n: number): string => `cubicle:${n}`, holdOf = (obs: Observation): Hold => ({ all: obs.racks.all, parts: obs.racks.parts, containers: obs.containers });
/** Her arms on this page. `owed`: the containers that are paid and that no hand has taken yet; `away`: what of hers is on its way and is not to be seen on her; `empty`: the places on the station whose container is on its way. */
function useCrew({ box, model: { obs } }: Props, page: Port | null, stand: Stand) {
  const host = useRef<HTMLDivElement>(null), crew = useRef<Crew | null>(null), due = useRef<(() => void)[]>([]), /** where each of her containers is seen, by its number: she is told of it */ seen = useRef<Record<string, number>>({}), arms = obs?.arms.length ?? 0;
  const [owed, setOwed] = useState(0), [away, setAway] = useState(NOTHING), [empty, setEmpty] = useState<ReadonlyMap<string, ReadonlySet<number>>>(new Map());
  const hides = (id: string, is: boolean): void => setAway((was) => { const now = new Set(was); if (is) now.add(id); else now.delete(id); return now; }), empties = (key: string, those: readonly number[], is: boolean): void => setEmpty((was) => { const now = new Set(was.get(key)); for (const i of those) if (is) now.add(i); else now.delete(i); return new Map([...was, [key, now]]); });
  const stands = (box: number, at: number): void => { seen.current = { ...seen.current, [boxPart(box)]: at }; void her()?.tell({ stands: seen.current }); };
  useEffect(() => () => void her()?.tell({ stands: {} }), []);
  useEffect(() => {
    if (host.current === null) return; const mine = (crew.current = new Crew(host.current, whale.arms, { calm: calm(), pace })), hurry = (): void => mine.hurries();
    addEventListener('pointerdown', hurry, true); addEventListener('keydown', hurry, true); return () => { removeEventListener('pointerdown', hurry, true); removeEventListener('keydown', hurry, true); mine.dispose(); crew.current = null; };
  }, []);
  useEffect(() => crew.current?.lies(arms, box, stand), [arms, box, stand.x, stand.y, stand.w]);
  useLayoutEffect(() => {
    if (obs === null || page === null) return;
    const dock = `${obs.act}:${obs.chart.at}`, was = before?.dock === dock ? before : null, paid = new Map(was?.paid), racks = obs.racks.all, k = pace(), still = opening() === 0 || calm(); let rest = obs.containers;
    // She is somewhere else: what was on its way there is over.
    if (before !== null && was === null) { due.current = []; crew.current?.recalls(); setOwed(0); setAway(NOTHING); setEmpty(new Map()); }
    // Who stands somewhere stays there; whose place a part has taken is carried over into another one first.
    const hold = holdOf(obs), stood = was?.berths ?? null, berths = stood === null ? berthsOf(hold) : berthed(hold, stood), makes = stood === null || still ? [] : berths.flatMap((to, box): Goes[] => (box < stood.length && stood[box] !== to ? [{ box, from: stood[box]!, to }] : []));
    seen.current = { ...seen.current, ...Object.fromEntries(berths.map((at, box) => [boxPart(box), makes.find((q) => q.box === box)?.from ?? at])) }; void her()?.tell({ stands: seen.current });
    let carried = false; const over = makes.map(({ box, to }): Errand['pays'][number] => ({ what: () => ({ what: boxPart(box), from: null, to: cubicle(to) }), left: () => hides(boxPart(box), true), lies: () => { stands(box, to); hides(boxPart(box), false); } }));
    for (const key of was === null ? [] : keysOf(page)) {
      const did = isDone(was!.page, key), does = isDone(page, key); if (did === does) continue; const deal = was!.page.deals.find((d) => d.key === key), n = deal?.price ?? was!.page.home.price, slots = Array.from({ length: n }, (_, i) => i);
      if (!does) {
        // It was taken back: what lies there comes home the way it went.
        paid.delete(key); if (still) continue; crew.current?.recalls(key); setAway(NOTHING); setOwed(0); const lay = slots.filter((i) => empty.get(key)?.has(i) !== true); empties(key, slots, false); empties(key, lay, true);
        for (const i of lay) hides(boxPart(obs.containers - 1 - i), true);
        due.current.push(() => crew.current?.sends({ id: `${key} back`, takes: null, pays: lay.toReversed().map((i) => ({ what: () => { const slot = slotOf(key, i); return slot === null ? null : { what: boxPart(obs.containers - 1 - i), from: slot.at, to: null, size: slot.size }; }, left: () => undefined, lies: () => { hides(boxPart(obs.containers - 1 - i), false); empties(key, [i], false); } })) })); continue;
      }
      const at = document.querySelector<HTMLElement>(`.lk-hand[data-of="${CSS.escape(key)}"]`), held = was!.held.get(key), top = rest + n - 1; rest += n; paid.set(key, top); if (still || at === null || held === undefined) continue;
      setOwed((x) => x + n); empties(key, slots, true); crew.current?.recalls(`${key} back`);
      const goods = deal?.goods, had = new Map(was!.obs.deck.map((c) => [c.uid, c])), joins = goods?.kind === 'part' ? obs.deck.find((c) => !had.has(c.uid)) : undefined, grown = goods?.kind === 'surgery' ? obs.deck.find((c) => { const q = had.get(c.uid); return q !== undefined && (q.level !== c.level || q.way !== c.way); }) : undefined;
      // What stays here is taken off her seat, where that was.
      const stays = key !== 'home' ? undefined : was!.obs.deck.find((c) => !obs.deck.some((q) => q.uid === c.uid)), seat = stays === undefined ? null : placeOf(cardPart(stays.uid)); if (joins !== undefined) hides(cardPart(joins.uid), true);
      carried ||= joins !== undefined; due.current.push(() => {
        const mine = crew.current; if (mine === null) return; const room = at.getBoundingClientRect(), hand = stationHand(mine.things, held, room, parseFloat(getComputedStyle(at).getPropertyValue('--wrist')), box.scale, k), tall = CARRIED.thing * hand.high, glows = (q: Spot | null, of: 'blood' | 'skin'): void => { if (q !== null) mine.glows(q, of); };
        const piece = stays === undefined ? null : pieceOf(stays.id), tool = joins === undefined ? null : looseIn(joins.id), lay = tool === null ? null : hand.tool(tool), takes: Errand['takes'] = joins !== undefined ? { what: () => ({ what: cardPart(joins.uid), from: lay ?? hand.at, to: null, large: tool === null || lay === null ? { src: looseOf(joins.id), high: tall } : { src: tool.src, long: lay.long, turn: tool.turn } }), left: () => { hand.bare(); hand.goes(); }, lies: () => hides(cardPart(joins.uid), false) }
          : goods?.kind === 'blood' ? { what: () => { const to = veinAt(hand.at.x); return to === null ? null : { what: null, from: hand.at, to, large: { src: newBody ? url('trade-blood') : DROP, high: CARRIED.blood * hand.high } }; }, left: () => { hand.bare(); hand.goes(); }, lies: () => glows(veinAt(hand.at.x), 'blood') }
          : stays !== undefined && piece !== null && seat !== null ? { what: () => ({ what: null, from: seat, to: hand.at, small: { src: piece, high: seat.high ?? tall / 2, leaves: true }, large: { src: looseOf(stays.id), high: tall } }), left: () => undefined, lies: () => { hand.given(looseOf(stays.id) ?? piece, tall); hand.goes(); } } : null;
        if (takes === null) { if (goods?.kind === 'person') hand.fades(); else hand.goes(); if (grown !== undefined) glows(placeOf(cardPart(grown.uid)), 'skin'); }
        mine.sends({ id: key, takes, ends: hand.ends, pays: [...slots.map((i) => ({ what: () => { const slot = slotOf(key, i); return slot === null ? null : { what: boxPart(top - i), from: null, to: slot.at, size: slot.size }; }, left: () => setOwed((x) => Math.max(0, x - 1)), lies: () => empties(key, [i], false) })), ...(joins === undefined ? [] : over)] });
      });
    }
    if (!carried) for (const { box, to } of makes) stands(box, to);
    before = { dock, obs, page, paid, berths, held: new Map([...document.querySelectorAll<HTMLElement>('.lk-hand')].flatMap((el) => { const held = el.querySelector<HTMLElement>('.lk-held'); return held === null ? [] : [[el.dataset['of']!, held] as const]; })) };
  }, [obs, page]);
  // She has her place on this page, and her arms are there, only when it is drawn: whoever comes back to a dock with something paid waits for that.
  useEffect(() => { if (due.current.length === 0) return; const frame = requestAnimationFrame(() => { for (const sends of due.current.splice(0)) sends(); }); return () => cancelAnimationFrame(frame); }, [obs, page]);
  useWork(crew, page === null || isPhone(box) || (before?.paid.size ?? 0) > 0 ? null : obs, stands, hides);
  const lifted = usePull(crew, obs, page), { el } = usePoint();
  useEffect(() => { const at = el?.querySelector('.lk-offer:not(:disabled) > .lk-hand')?.getBoundingClientRect(); crew.current?.leansTo(at === undefined ? null : middleOf(at)); }, [el]);
  // The page is drawn larger or smaller than the window: her arms are reckoned in the window's pixels.
  const layer = <div ref={host} className="lk-crew" style={{ width: innerWidth, height: innerHeight, transform: `scale(${1 / box.scale}) translate(${-box.offset.x}px, ${-box.offset.y}px)` }} />;
  return { layer, owed, lifted, away, empty };
}
/** Before anything is chosen two of her arms simply work: each lifts a container out of its cubicle and over into a free one of the same bay, where it stays. No number changes, and they stop when the pointer comes to something that can be taken (asked for so, 2026-12-23). */
const WORK = { first: [900, 1700], next: 700, looks: 400 } as const;
function useWork(crew: RefObject<Crew | null>, obs: Observation | null, stands: (box: number, at: number) => void, hides: (id: string, is: boolean) => void): void {
  const { all, parts, containers } = obs === null ? { all: 0, parts: 0, containers: 0 } : holdOf(obs);
  useEffect(() => {
    if (containers < 1 || calm() || pace() === 0) return; const goes: Goes[] = [], timers = new Set<ReturnType<typeof setTimeout>>(), later = (ms: number): void => { const t = setTimeout(() => { timers.delete(t); void works(); }, ms * pace()); timers.add(t); }; let over = false, near = false, nth = 0;
    const works = async (): Promise<void> => {
      const was = before, it = near || was === null || crew.current === null || crew.current.pulling ? null : idles({ all, parts, containers }, was.berths.map((n, i) => goes.find((q) => q.box === i)?.to ?? n), nth, goes); if (was === null || it === null || goes.some((q) => q.box === it.box)) return void (over || later(WORK.looks));
      nth++; goes.push(it); /* whatever is pressed meanwhile counts it there already */ before = { ...was, berths: was.berths.map((n, i) => (i === it.box ? it.to : n)) }; await crew.current!.works({ what: () => ({ what: boxPart(it.box), from: null, to: cubicle(it.to) }), left: () => hides(boxPart(it.box), true), lies: () => { stands(it.box, it.to); hides(boxPart(it.box), false); } }); goes.splice(goes.indexOf(it), 1); if (!over) later(WORK.next);
    };
    const moves = (e: PointerEvent): void => { const is = e.target instanceof Element && e.target.closest('.lk-offer, .hf-foot') !== null; if (is && !near) crew.current?.hurries(); near = is; };
    for (const ms of WORK.first) later(ms); addEventListener('pointerover', moves); return () => { over = true; for (const t of timers) clearTimeout(t); removeEventListener('pointerover', moves); };
  }, [containers, all, parts]);
}

export function DockPage(props: Props) {
  const { box, model, send } = props, { obs } = model;
  const page = obs !== null && 'at' in obs.page && obs.page.at === 'port' ? obs.page : null;
  const phone = isPhone(box), { w } = box.size;
  // She lies a little lower than in a fight, so that the hands of the station have room; on a phone smaller too, between Undo and Undock (asked for so, 2026-12-23).
  const tip = useTip({ title: PORT.home.name, line: PORT.home.next(page?.home.next ?? 1) }), some = obs === null || page === null ? [] : [...page.deals.map((d) => offered(d, obs, send, phone)), home(page, obs, tip, phone)];
  const { places, high, highs, letters, name, stand, ...laid } = useMemo(() => { if (phone && some.length > 0) return phoneRows(some, box); const row = inOrder(some, some.length), at = desk(row, box); return { ...at, rows: [row], places: [at.places], highs: [at.high], letters: DESK.letters }; }, [obs, box]), rows = laid.rows.map((row) => row.map(({ key }) => some.find((o) => o.key === key)!));
  const { layer, owed, lifted, away, empty } = useCrew(props, page, stand);
  if (obs === null || page === null) return null;
  const people = firstOf(obs.act, obs.chart.at);
  return (
    <Page {...props} at="port" made="dock" bare rest={barOf(box)} stand={stand} body={{ ...bodyOf(obs), containers: obs.containers + owed }} hidden={[...away, ...(lifted === null ? [] : [lifted])]} {...(lifted === null ? {} : { without: 'touch' })} foot={<Go k="leave">{PORT.leave}</Go>}>
      <h1 className="lk-unseen">{PORT.title}</h1>
      <div className="lk-dock" style={{ '--letters': `${letters}px`, '--name': `${name}px` } as CSSProperties}>
        <Knife />{rows.map((row, r) => {
          const at = places[r]!, last = at.at(-1), end = last === undefined ? 0 : last.own?.stands.end === 'last' ? w + 20 : last.left + (phone ? last.hand : last.own === null ? last.wrist + 0.2 * high + 72 : last.wide + 8);
          return <div key={r} className="lk-row" style={{ '--end': `${end}px`, '--high': `${high}px`, '--row': `${highs[r]!}px` } as CSSProperties}><Spine />{row.map((o, i) => { const place = at[i]!, was = at[i - 1], number = o.grip === undefined ? null : numberAt(o.shape ?? BARE.plain, high, place, o.grip.digits, NUMBER(phone)); return (
            <span key={o.key} className="lk-place" data-end={place.own?.stands.end ?? undefined} data-behind={o.person !== undefined} data-lined={place.lined} style={{ width: place.wide, marginLeft: place.left - (was === undefined ? 0 : was.left + was.wide), '--wrist': `${place.wrist}px`, '--hand': `${place.hand}px`, '--cost': `${place.own?.cost ?? place.cost ?? 0}px`, ...(number === null ? {} : { '--number': `${number.x}px`, '--tips': `${number.up}px` }) } as CSSProperties}><Hangs o={o} paid={before?.paid.get(o.key) ?? null} away={empty.get(o.key)} obs={obs} high={high} place={place} skin={SKINS[(people + some.indexOf(o)) % SKINS.length]!} /></span>); })}</div>;
        })}
      </div>
      {layer}
    </Page>
  );
}
