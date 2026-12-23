// A dock in the new look: one long station over her, and out of its collars come hands that hold out what is for sale (asked for so, 2026-12-23).
// It is paid with the containers behind her ribs, and her own arms do it. What can be had and what it does is the old page's (`client/dock-page.tsx`), word for word.
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { useTip } from '../../../packages/shell/src/ui/Tip.tsx';
import type { Observation } from '../rules/observe.ts';
import { Does, Grip } from '../client/card.tsx';
import { nameOf } from '../client/engine.ts';
import { faceOf, linesOf } from '../client/face.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { rowsOf } from '../client/fit.ts';
import { boxPart, cardPart } from '../client/her.ts';
import { calm, her, placeOf } from '../client/her-layer.tsx';
import { pace } from '../client/move/pace.ts';
import type { PageOf, Props } from '../client/parts.tsx';
import { Choice, Go, Page, barOf, bodyOf, isPhone } from '../client/parts.tsx';
import type { Will } from '../client/point.ts';
import { boxPaint, paintNumber } from '../client/racks.ts';
import { Said } from '../client/steps/said.tsx';
import { PORT, WHY } from '../client/words.ts';
import { url } from './art.ts';
import type { At, Shape } from './dock-lay.ts';
import { WRIST, clear, needOf, shapeOf, standing } from './dock-lay.ts';
import type { Errand } from './errands.ts';
import { Crew } from './errands.ts';
import { whale } from './index.ts';
import { looseIn } from './loose.ts';
import { looseOf } from './parts.ts';
import { pieceOf } from './pieces.ts';
import { stationHand } from './withdraws.ts';
import type { Skin } from './skins.tsx';
import { SKINS, firstOf } from './skins.tsx';
import type { Stand } from '../client/her-layer.tsx';
import type { Shot } from './people.ts';
import { shotOf } from './people.ts';
import type { Stands } from './somebody.tsx';
import { beside, broad, hangs, over, roomFor } from './somebody.tsx';
import { useDrawn } from './there.ts';
import { Asks, Collar, Comes, Drop, Grows, Knife, PartHeld, Spine } from './station.tsx';

type Port = PageOf<'port'>;
type Deal = Port['deals'][number];
/** The room of one hand along the station; somebody has one of their own (`somebody.tsx`), `x` from its left edge, and what they cost stands where nothing of them has to be seen. */
type Place = At & { readonly own: { readonly stands: Stands; readonly x: number; readonly cost: number; readonly wide: number } | null };
/** One hand of the station: whose it is, what it holds, and what is said of that. */
type Offer = {
  readonly key: string; readonly control: string; readonly who: string; readonly price: number; readonly can: Deal | Port['home']; readonly done: string;
  /** Drawn so high, in the hand of somebody. */ readonly thing: (of: { readonly high: number; readonly skin: Skin; readonly place: Place }) => ReactNode; /** Somebody, who has a room of their own. */ readonly person?: string; /** How far what is held out goes to both sides of the wrist. */ readonly shape?: Shape; /** It comes out of no collar: somebody stands there. */ readonly stands?: true; readonly grip?: ReactNode; readonly name: string; readonly way?: string | null;
  /** Its words as they are measured, and as they are written. */ readonly says: readonly string[]; readonly words: ReactNode;
  readonly over: Partial<Parameters<typeof Choice>[0]>;
};

/** How far the hands go that hold no part, for their height, as they are drawn (`station.tsx`): the drop lay on the fingers of the hand beside it (asked for so, 2026-12-23). `plain`: a thing between the fingers of one, whose picture is not known. */
const bare = (left: number, right: number): Shape => ({ reach: (high) => ({ left: left * high, right: right * high }), outline: null }), BARE = { blood: bare(0.3, 0.28), surgery: bare(0.35, 0.21), home: bare(0.29, 0.13), plain: bare(0.3, 0.3) } as const;
function offered(d: Deal, obs: Observation, send: Props['send'], phone: boolean): Offer {
  const { goods } = d, paid: Will = { containers: obs.containers - d.price }, own = { key: d.key, control: d.key, who: nameOf(d.who), price: d.price, can: d, done: PORT.done };
  switch (goods.kind) {
    case 'part': {
      const face = faceOf(goods.card);
      return { ...own, name: face.name, way: face.way, says: [face.text], words: <Does face={face} />, shape: shapeOf(goods.card.id) ?? BARE.plain, thing: (of) => <PartHeld card={goods.card} less={of.place.less} {...of} />, grip: <Grip face={face} size={phone ? 17 : 38} />, over: { maybe: { is: 'card', card: goods.card }, will: obs.racks.free + d.price <= 0 ? paid : { ...paid, rack: 'take' }, card: goods.card, send } };
    }
    case 'person': {
      const { gives, asks } = linesOf(goods.id);
      return { ...own, name: nameOf(goods.id), says: asks === null ? [gives] : [gives, asks], words: <><Said text={gives} />{asks !== null && <span className="lk-asks"><Said text={asks} /></span>}</>, stands: true, person: goods.id, thing: ({ high, place: { own } }) => own !== null && <Comes id={goods.id} high={high} stands={own.stands} x={own.x - WRIST * own.wide} />, over: { maybe: { is: 'person', id: goods.id }, will: paid } };
    }
    case 'blood': { const says = d.gets > 0 ? PORT.bloodIs(obs.blood + d.gets, obs.bloodMax) : PORT.bloodFull(goods.n); return { ...own, name: PORT.blood(d.gets), says: [says], words: says, shape: BARE.blood, thing: (of) => <Drop {...of} high={of.high * of.place.less} />, over: { will: { ...paid, blood: obs.blood + d.gets } } }; }
    case 'surgery': return { ...own, name: PORT.surgery, says: [PORT.surgeryIs], words: PORT.surgeryIs, shape: BARE.surgery, thing: (of) => <Grows {...of} high={of.high * of.place.less} />, over: { will: paid } };
  }
}
/** A part of hers that may stay here for good. */
function home({ home: h }: Port, obs: Observation, tip: ReturnType<typeof useTip>): Offer {
  const price = h.why === 'done' ? 0 : h.price;
  return { key: 'home', control: 'home', who: PORT.home.title, price, can: h, done: PORT.home.done, name: PORT.home.name, says: [PORT.home.line], words: PORT.home.line, shape: BARE.home, thing: (of) => <Asks {...of} high={of.high * of.place.less} />, over: { tip, ...(price > 0 ? { will: { containers: obs.containers - price } } : {}) } };
}

/** What it costs: the very containers it takes, the last of hers, `top` the first of them. What she has not got is only an outline, and one that is on its way there or home a shadow (asked for so, 2026-12-23). */
const Price = ({ n, top, has, racks, away }: { readonly n: number; readonly top: number; readonly has: number; readonly racks: number; readonly away: ReadonlySet<number> | undefined }) => <>{Array.from({ length: n }, (_, i) => (i < has ? <img key={i} src={url(`box-${paintNumber(boxPaint(top - i, racks))}`)} data-away={away?.has(i) === true} alt="" draggable={false} /> : <i key={i} />))}</>;

function Hangs({ o, obs, high, skin, place, paid, away }: { readonly o: Offer; readonly obs: Observation; readonly high: number; readonly skin: Skin; readonly place: Place; /** The first of the containers it was paid with, once it is. */ readonly paid: number | null; readonly away: ReadonlySet<number> | undefined }) {
  const gone = !o.can.open && o.can.why === 'done', why = o.can.open || o.can.why === null ? null : o.can.why, hand = useRef<HTMLSpanElement>(null), up = useDrawn(hand) || gone, { price: n } = o, top = gone ? paid ?? obs.containers + n - 1 : obs.containers - 1;
  return (
    <Choice {...o.over} k={o.key} className={up ? 'lk-offer' : 'lk-offer lk-yet'} control={o.control} can={o.can} quiet>
      <span className="lk-unseen">{o.who}</span>
      <span ref={hand} className="lk-hand" data-of={o.key} data-gone={gone} {...(o.stands === true ? { 'data-stands': '' } : {})}>{o.stands !== true && <Collar front={false} />}{!gone && o.thing({ high, skin, place })}{o.stands !== true && <Collar front />}{!gone && up && o.grip}</span>
      {/* What was paid stays on the station beside the empty collar (asked for so, 2026-12-23). */}
      {up && (n > 0 || !gone) && <span className="lk-cost" data-n={gone ? 0 : n} data-paid={gone}>{n > 0 ? <Price n={n} top={top} has={gone ? n : obs.containers} racks={obs.racks.all} away={away} /> : <small>{PORT.home.wants(0)}</small>}</span>}
      {gone ? <small className="lk-why" data-why="done">{o.done}</small> : up && <>
        <span className="lk-name"><b>{o.name}</b>{o.way != null && <i>{o.way}</i>}</span>
        {/* That there are too few containers is seen: those she has not got are outlines. */}
        <span className="lk-says">{o.words}{why !== null && why !== 'containers' && <small className="lk-why" data-why={why}>{WHY[why]}</small>}</span>
      </>}
    </Choice>
  );
}

/** What a dock was when it was last on the page, and the first of the containers that each thing was paid with. What was paid while something else was asked is fetched when the dock is back. */
type Before = { readonly dock: string; readonly obs: Observation; readonly page: Port; readonly held: ReadonlyMap<string, HTMLElement>; readonly paid: ReadonlyMap<string, number> };
let before: Before | null = null;
const isDone = (page: Port, key: string): boolean => (key === 'home' ? page.home.why === 'done' : page.deals.find((d) => d.key === key)?.done === true);
const keysOf = (page: Port): readonly string[] => [...page.deals.map((d) => d.key), 'home'];
const image = (src: string): HTMLImageElement => Object.assign(new Image(), { src, draggable: false });
/** A container of hers as the pointer takes it. */
const boxOf = (i: number, racks: number) => ({ id: boxPart(i), from: placeOf(boxPart(i)), el: image(url(`box-${paintNumber(boxPaint(i, racks))}`)) });
const middleOf = ({ left, top, width, height }: DOMRect): Spot => ({ x: left + width / 2, y: top + height / 2 });
/** Where the `i`th container that this costs stands on the station, from below. */
function slotOf(key: string, i: number): { readonly at: Spot; readonly size: { readonly wide: number; readonly high: number } } | null { const el = document.querySelector(`.lk-hand[data-of="${CSS.escape(key)}"] ~ .lk-cost`)?.children[i]?.getBoundingClientRect(); return el === undefined || el.width === 0 ? null : { at: middleOf(el), size: { wide: el.width, high: el.height } }; }
/** Blood as it is held out (`Drop` in station.tsx), for a hand that carries it. */
const DROP = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 130" width="300" height="390"><path d="M50 4C66 32 90 56 90 84A40 40 0 0 1 10 84C10 56 34 32 50 4Z" fill="#a8122e"/><path d="M50 4C66 32 90 56 90 84A40 40 0 0 1 50 124C70 112 76 92 72 72C68 50 56 30 50 4Z" fill="#74102c"/><path d="M50 4C48 34 24 58 22 84C21 96 25 104 30 110C18 103 10 95 10 84C10 56 34 32 50 4Z" fill="#d8344a"/><path d="M29 74C31 64 37 55 42 49C40 60 36 70 34 82C32 84 28 80 29 74Z" fill="#f58e8c"/></svg>')}`;
/** How high something is as a hand has it between the station and her, for the height of the station's hands: a drop, and any other thing. */
const CARRIED = { blood: 0.44, thing: 0.6 } as const;

/** One of her containers can be pulled up to what it is to pay: the same press by another way (asked for so, 2026-12-23). Says which is out of its rack. */
function usePull(crew: RefObject<Crew | null>, obs: Observation | null, page: Port | null): string | null {
  const [lifted, setLifted] = useState<string | null>(null), racks = obs?.racks.all ?? 0, on = obs !== null && page !== null;
  useEffect(() => {
    if (!on) return;
    const root = document.documentElement; let holds: number | null = null, over: Element | null = null;
    const boxAt = (e: PointerEvent): string | null => { const t = e.target; if (!(t instanceof Element) || t.closest('button, a, [data-solid], [role=dialog], .hf-bar') !== null) return null; const id = her()?.pick(e.clientX, e.clientY) ?? null; return id?.startsWith('box:') === true ? id : null; };
    const payable = (e: PointerEvent): HTMLButtonElement | null => document.elementFromPoint(e.clientX, e.clientY)?.closest('.hf-choice')?.querySelector<HTMLButtonElement>('.lk-offer:not(:disabled):has(.lk-cost:not([data-n="0"]))') ?? null;
    /* A finger says nowhere what it is over: a mouse would. */ const says = (what: 'pointerover' | 'pointerout', to: Element, other: Element | null): void => { to.dispatchEvent(new PointerEvent(what, { bubbles: true, pointerType: 'mouse', relatedTarget: other })); };
    const down = (e: PointerEvent): void => {
      const id = e.button === 0 && holds === null ? boxAt(e) : null; if (id === null) return;
      if (crew.current?.pulls(boxOf(Number(id.slice(4)), racks), { x: e.clientX, y: e.clientY }, (out) => setLifted(out ? id : null)) !== true) return;
      holds = e.pointerId; root.dataset['pulls'] = 'has'; if (e.target instanceof Element && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId); e.preventDefault();
    };
    const move = (e: PointerEvent): void => {
      if (holds === null) { if (e.pointerType === 'mouse') { if (boxAt(e) === null) delete root.dataset['pulls']; else root.dataset['pulls'] = 'can'; } return; }
      if (e.pointerId !== holds) return; crew.current?.moves({ x: e.clientX, y: e.clientY });
      if (e.pointerType !== 'mouse') { const now = payable(e); if (now !== over) { if (over !== null) says('pointerout', over, now); if (now !== null) says('pointerover', now, over); over = now; } }
    };
    const up = (e: PointerEvent): void => {
      if (e.pointerId !== holds) return; holds = null; over = null; delete root.dataset['pulls'];
      const to = e.type === 'pointerup' ? payable(e) : null; to?.click();
      // Nothing was paid with it: it goes back.
      setTimeout(() => crew.current?.drops(), to === null ? 0 : 400);
    };
    addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    return () => { removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); delete root.dataset['pulls']; };
  }, [on, racks, crew]);
  return lifted;
}
const NOTHING: ReadonlySet<string> = new Set();
/** Her arms on this page. `owed`: the containers that are paid and that no hand has taken yet; `away`: what of hers is on its way and is not to be seen on her; `empty`: the places on the station whose container is on its way. */
function useCrew({ box, model: { obs } }: Props, page: Port | null, stand: Stand) {
  const host = useRef<HTMLDivElement>(null), crew = useRef<Crew | null>(null), due = useRef<(() => void)[]>([]), arms = obs?.arms.length ?? 0;
  const [owed, setOwed] = useState(0), [away, setAway] = useState(NOTHING), [empty, setEmpty] = useState<ReadonlyMap<string, ReadonlySet<number>>>(new Map());
  const hides = (id: string, is: boolean): void => setAway((was) => { const now = new Set(was); if (is) now.add(id); else now.delete(id); return now; }), empties = (key: string, those: readonly number[], is: boolean): void => setEmpty((was) => { const now = new Set(was.get(key)); for (const i of those) if (is) now.add(i); else now.delete(i); return new Map([...was, [key, now]]); });
  useEffect(() => {
    if (host.current === null) return; const mine = (crew.current = new Crew(host.current, whale.arms, { calm: calm(), pace })), hurry = (): void => mine.hurries();
    addEventListener('pointerdown', hurry, true); addEventListener('keydown', hurry, true); return () => { removeEventListener('pointerdown', hurry, true); removeEventListener('keydown', hurry, true); mine.dispose(); crew.current = null; };
  }, []);
  useEffect(() => crew.current?.lies(arms, box, stand), [arms, box, stand.x, stand.y, stand.w]);
  useLayoutEffect(() => {
    if (obs === null || page === null) return;
    const dock = `${obs.act}:${obs.chart.at}`, was = before?.dock === dock ? before : null, paid = new Map(was?.paid), racks = obs.racks.all, k = pace(), still = k === 0 || calm(); let rest = obs.containers;
    // She is somewhere else: what was on its way there is over.
    if (before !== null && was === null) { due.current = []; crew.current?.recalls(); setOwed(0); setAway(NOTHING); setEmpty(new Map()); }
    for (const key of was === null ? [] : keysOf(page)) {
      const did = isDone(was!.page, key), does = isDone(page, key); if (did === does) continue; const deal = was!.page.deals.find((d) => d.key === key), n = deal?.price ?? was!.page.home.price, slots = Array.from({ length: n }, (_, i) => i);
      if (!does) {
        // It was taken back: what lies there comes home the way it went.
        paid.delete(key); if (still) continue; crew.current?.recalls(key); setOwed(0); const lay = slots.filter((i) => empty.get(key)?.has(i) !== true); empties(key, slots, false); empties(key, lay, true);
        for (const i of lay) hides(boxPart(obs.containers - 1 - i), true);
        due.current.push(() => crew.current?.sends({ id: `${key} back`, takes: null, pays: lay.toReversed().map((i) => ({ what: () => { const slot = slotOf(key, i); return slot === null ? null : { what: boxPart(obs.containers - 1 - i), from: slot.at, to: null, size: slot.size }; }, left: () => undefined, lies: () => { hides(boxPart(obs.containers - 1 - i), false); empties(key, [i], false); } })) })); continue;
      }
      const at = document.querySelector<HTMLElement>(`.lk-hand[data-of="${CSS.escape(key)}"]`), held = was!.held.get(key), top = rest + n - 1; rest += n; paid.set(key, top); if (still || at === null || held === undefined) continue;
      setOwed((x) => x + n); empties(key, slots, true); crew.current?.recalls(`${key} back`);
      const goods = deal?.goods, had = new Map(was!.obs.deck.map((c) => [c.uid, c])), joins = goods?.kind === 'part' ? obs.deck.find((c) => !had.has(c.uid)) : undefined, grown = goods?.kind === 'surgery' ? obs.deck.find((c) => { const q = had.get(c.uid); return q !== undefined && (q.level !== c.level || q.way !== c.way); }) : undefined;
      // What stays here is taken off her seat, where that was.
      const stays = key !== 'home' ? undefined : was!.obs.deck.find((c) => !obs.deck.some((q) => q.uid === c.uid)), seat = stays === undefined ? null : placeOf(cardPart(stays.uid)); if (joins !== undefined) hides(cardPart(joins.uid), true);
      due.current.push(() => {
        const mine = crew.current; if (mine === null) return; const room = at.getBoundingClientRect(), hand = stationHand(mine.things, held, room, parseFloat(getComputedStyle(at).getPropertyValue('--wrist')), box.scale, k), tall = CARRIED.thing * hand.high, glows = (part: string, of: 'blood' | 'skin'): void => { const q = placeOf(part); if (q !== null) mine.glows(q, of); };
        const piece = stays === undefined ? null : pieceOf(stays.id), tool = joins === undefined ? null : looseIn(joins.id), lay = tool === null ? null : hand.tool(tool), takes: Errand['takes'] = joins !== undefined ? { what: () => ({ what: cardPart(joins.uid), from: lay ?? hand.at, to: null, large: tool === null || lay === null ? { src: looseOf(joins.id), high: tall } : { src: tool.src, long: lay.long, turn: tool.turn } }), left: () => { hand.bare(); hand.goes(); }, lies: () => hides(cardPart(joins.uid), false) }
          : goods?.kind === 'blood' ? { what: () => { const to = placeOf('rib:3'); return to === null ? null : { what: null, from: hand.at, to, large: { src: DROP, high: CARRIED.blood * hand.high } }; }, left: () => { hand.bare(); hand.goes(); }, lies: () => glows('rib:3', 'blood') }
          : stays !== undefined && piece !== null && seat !== null ? { what: () => ({ what: null, from: seat, to: hand.at, small: { src: piece, high: seat.high ?? tall / 2, leaves: true }, large: { src: looseOf(stays.id), high: tall } }), left: () => undefined, lies: () => { hand.given(looseOf(stays.id) ?? piece, tall); hand.goes(); } } : null;
        if (takes === null) { if (goods?.kind === 'person') hand.fades(); else hand.goes(); if (grown !== undefined) glows(cardPart(grown.uid), 'skin'); }
        mine.sends({ id: key, takes, ends: hand.ends, pays: slots.map((i) => ({ what: () => { const slot = slotOf(key, i); return slot === null ? null : { what: boxPart(top - i), from: null, to: slot.at, size: slot.size }; }, left: () => setOwed((x) => Math.max(0, x - 1)), lies: () => empties(key, [i], false) })) });
      });
    }
    before = { dock, obs, page, paid, held: new Map([...document.querySelectorAll<HTMLElement>('.lk-hand')].flatMap((el) => { const held = el.querySelector<HTMLElement>('.lk-held'); return held === null ? [] : [[el.dataset['of']!, held] as const]; })) };
  }, [obs, page]);
  // She has her place on this page, and her arms are there, only when it is drawn: whoever comes back to a dock with something paid waits for that.
  useEffect(() => { if (due.current.length === 0) return; const frame = requestAnimationFrame(() => { for (const sends of due.current.splice(0)) sends(); }); return () => cancelAnimationFrame(frame); }, [obs, page]);
  useWork(crew, page === null || isPhone(box) || (before?.paid.size ?? 0) > 0 ? 0 : obs?.containers ?? 0, obs?.racks.all ?? 0, hides);
  const lifted = usePull(crew, obs, page);
  // The page is drawn larger or smaller than the window: her arms are reckoned in the window's pixels.
  const layer = <div ref={host} className="lk-crew" style={{ width: innerWidth, height: innerHeight, transform: `scale(${1 / box.scale}) translate(${-box.offset.x}px, ${-box.offset.y}px)` }} />;
  return { layer, owed, lifted, away, empty };
}
/** Before anything is chosen two of her arms simply work: each puts a container where the other had one of the same paint. No number changes, and they stop when the pointer comes to something that can be taken (asked for so, 2026-12-23). */
const WORK = { first: 1100, next: 900 } as const;
function useWork(crew: RefObject<Crew | null>, containers: number, racks: number, hides: (id: string, is: boolean) => void): void {
  useEffect(() => {
    if (containers < 2 || calm() || pace() === 0) return; let timer: ReturnType<typeof setTimeout>, over = false, near = false, turn = 0; /* from one bay into the next, so that hardly an arm goes over another */ const least = innerWidth * 0.06, most = innerWidth * 0.2;
    const pairs = (): readonly (readonly [string, string])[] => Array.from({ length: containers }, (_, i) => i).flatMap((a) => Array.from({ length: a }, (_, b) => [boxPart(a), boxPart(b)] as const).filter(([, y], b) => { const p = placeOf(boxPart(a)), q = placeOf(y); return boxPaint(a, racks) === boxPaint(b, racks) && p !== null && q !== null && Math.abs(p.x - q.x) > least && Math.abs(p.x - q.x) < most; }));
    const works = async (): Promise<void> => { const all = pairs(), pair = all[turn++ % Math.max(1, all.length)]; if (!near && pair !== undefined && crew.current?.busy === false) await crew.current.works(pair, hides); if (!over) timer = setTimeout(works, WORK.next * pace()); };
    const moves = (e: PointerEvent): void => { const is = e.target instanceof Element && e.target.closest('.lk-offer, .hf-foot') !== null; if (is && !near) crew.current?.hurries(); near = is; };
    timer = setTimeout(works, WORK.first * pace()); addEventListener('pointerover', moves); return () => { over = true; clearTimeout(timer); removeEventListener('pointerover', moves); };
  }, [containers, racks]);
}

/** The letters, and what is free between the hands. How high they stand: `dock-lay.ts`. */
const DESK = { letters: 17.4, names: [22, 20.6, 19.4, 18.2], gap: 14, /* a hand is wider to its left than its place: the first touched the edge of the page (2026-12-23) */ side: 40 } as const, PHONE = { high: 90, hand: 64, letters: [11.5, 10.8, 10.2], room: 236, name: 13.5, gap: 10, side: 12, /* so wide is what a hand holds, and so wide its words, at the most */ most: 78, words: 236 } as const;
/** How high the line is that says a way. */
const WAY = 19;
/** What was bought keeps its room: nothing moves when it goes. */
const deep = (o: Offer, w: number, size: number, name: number): number => (o.way == null ? 0 : WAY) + (rowsOf(o.name, w, name * NAMED) - 1) * name * 1.1 + o.says.reduce((n, p) => n + rowsOf(p, w - 2, size), 0) * size * 1.22;
/** How much wider the letters of a name are than those of a sentence. */
const NAMED = 1.1;
/** So wide is somebody at the most, and their words at the least; how wide what they cost is. */
const ROOM = { desk: { most: 0.27, words: 200, box: 62 }, phone: { most: 140, words: 0, box: 0 } } as const;
/** So wide a place is for its words at the least: a share of an equal one, or by its letters if those are few, and by the letters of its name. */
const TELLS = { share: 0.9, least: 126, letter: 0.8, name: 10.6 } as const;
/** Whoever comes in over a side of the page stands at that edge of it, and nobody hangs down into the second row of a phone. */
function inOrder(all: readonly Offer[], across: number): readonly Offer[] {
  const which = (is: (shot: Shot) => boolean) => (o: Offer): boolean => { const by = o.person === undefined ? null : shotOf(o.person); return by !== null && is(by); };
  const first = all.filter(which((s) => !broad(s) && over(s, 'left'))), last = all.filter(which((s) => !broad(s) && over(s, 'right'))), rest = all.filter((o) => !first.includes(o) && !last.includes(o)), low = rest.findIndex((o, i) => which(hangs)(o) && i + first.length >= across);
  if (low >= 0) rest.unshift(...rest.splice(low, 1));
  return [...first, ...rest.slice(0, across - first.length - last.length), ...last, ...rest.slice(across - first.length - last.length)];
}
/** The places of a row whose hands are so high. A part that is broad in its picture has a broader place, and where there is no more room it is smaller: nothing that is held out lies on what is beside it (2026-12-23). */
function placed(row: readonly Offer[], high: number, box: DesignBox): readonly Place[] {
  const phone = isPhone(box), { w } = box.size, { gap, side } = phone ? PHONE : DESK, { most, words, box: bw } = ROOM[phone ? 'phone' : 'desk'], above = barOf(box) + (phone ? 1 : 6);
  const own = row.map((o): Place['own'] => {
    if (o.person === undefined) return null; const stands = roomFor(o.person, { high, above, bar: barOf(box), most: phone ? most : most * w });
    if (phone) return { stands, x: 0, cost: 0, wide: Math.max(PHONE.hand, stands.wide) };
    const by = beside(stands, bw), wide = Math.max(words, by.wide), at = (wide - by.wide) * (stands.end === 'first' ? 0 : stands.end === 'last' ? 1 : 0.5); return { stands, x: at + by.from, cost: at + by.x, wide };
  });
  const ways = ({ shape = BARE.plain, price }: Offer) => (phone ? [(less: number) => { const { left, right } = shape.reach(high); return { left: left * less, right: right * less, cost: null }; }] : (['right', 'left'] as const).map((side) => needOf(shape, high, Math.max(1, price), side)));
  // Whoever has little to say needs less room for it than an equal share.
  const equal = (w - 2 * side - gap * (row.length - 1) - own.reduce((n, o) => n + (o?.wide ?? 0), 0)) / Math.max(1, own.filter((o) => o === null).length), least = ({ says, name }: Offer): number => Math.min(TELLS.share * equal, Math.max(TELLS.least + says.join('').length * TELLS.letter, name.length * TELLS.name));
  return standing(row.map((o, i) => (own[i] === null ? { ways: ways(o), words: least(o) } : { room: own[i]!.wide })), { first: own[0]?.stands.end === 'first', last: own.at(-1)?.stands.end === 'last' }, { w, gap, side, beside: phone ? PHONE : null }).map((at, i) => ({ ...at, own: own[i]! }));
}
/** On a phone the words of each stand beside its hand, and every row is as high as the longest of them: in the largest letters in which both rows have room. */
function byHand(rows: readonly (readonly Offer[])[], places: readonly (readonly Place[])[]): { readonly letters: number; readonly highs: readonly number[] } {
  const at = (letters: number): readonly number[] => rows.map((row, r) => Math.max(PHONE.high, ...row.map((o, i) => { const { wide, hand } = places[r]![i]!, w = wide - hand - 8; return PHONE.name * rowsOf(o.name, w, PHONE.name * 1.08) + (o.way == null ? 0 : 13) + 20 + o.says.reduce((n, p) => n + rowsOf(p, w, letters), 0) * letters * 1.14; })));
  const letters = PHONE.letters.find((x) => at(x).reduce((a, b) => a + b, 0) <= PHONE.room) ?? PHONE.letters.at(-1)!; return { letters, highs: at(letters) };
}
/** The places of a row on a desk, how high its hands are and how large the names: the higher they are the wider is whoever stands there, and the higher are the words of the others. */
function desk(row: readonly Offer[], box: DesignBox): { readonly places: readonly Place[]; readonly high: number; readonly name: number; readonly stand: Stand } {
  let high = 268;
  for (let i = 0; ; i++) {
    // A name is never wider than its place: all are smaller then, and one that is wider still has two lines.
    const places = placed(row, high, box), name = DESK.names.find((x) => row.every((o, j) => rowsOf(o.name, places[j]!.wide, x * NAMED) === 1)) ?? DESK.names.at(-1)!, room = clear(box, row.map((o, j) => ({ from: places[j]!.left, to: places[j]!.left + places[j]!.wide, deep: deep(o, places[j]!.wide, DESK.letters, name) })));
    if (room.high >= high - 2 || i > 3) return { places, high: Math.min(high, room.high), name, stand: room.stand }; high = room.high;
  }
}
export function DockPage(props: Props) {
  const { box, model, send } = props, { obs } = model;
  const page = obs !== null && 'at' in obs.page && obs.page.at === 'port' ? obs.page : null;
  const phone = isPhone(box), { w, h } = box.size;
  // She lies a little lower than in a fight, so that the hands of the station have room; on a phone smaller too, between Undo and Undock (asked for so, 2026-12-23).
  const tip = useTip({ title: PORT.home.name, line: PORT.home.next(page?.home.next ?? 1) }), some = obs === null || page === null ? [] : [...page.deals.map((d) => offered(d, obs, send, phone)), home(page, obs, tip)];
  const across = phone && some.length > 4 ? Math.ceil(some.length / 2) : some.length, all = inOrder(some, across), rows = across < all.length ? [all.slice(0, across), all.slice(across)] : [all];
  const room = phone ? null : desk(all, box), places = room === null ? rows.map((row) => placed(row, PHONE.high, box)) : [room.places];
  const stand = room?.stand ?? { x: w * 0.5, y: h * 0.80, w: w * 0.4 }, { layer, owed, lifted, away, empty } = useCrew(props, page, stand);
  if (obs === null || page === null) return null;
  const people = firstOf(obs.act, obs.chart.at), high = room?.high ?? PHONE.high;
  const { letters, highs } = room === null ? byHand(rows, places) : { letters: DESK.letters, highs: [room.high] };
  return (
    <Page {...props} at="port" made="dock" bare rest={barOf(box)} stand={stand} body={{ ...bodyOf(obs), containers: obs.containers + owed }} hidden={[...away, ...(lifted === null ? [] : [lifted])]} {...(lifted === null ? {} : { without: 'touch' })} foot={<Go k="leave">{PORT.leave}</Go>}>
      <h1 className="lk-unseen">{PORT.title}</h1>
      <div className="lk-dock" style={{ '--letters': `${letters}px`, '--name': `${room?.name ?? PHONE.name}px` } as CSSProperties}>
        <Knife />{rows.map((row, r) => {
          const at = places[r]!, last = at.at(-1), end = last === undefined ? 0 : last.own?.stands.end === 'last' ? w + 20 : last.left + (phone ? last.hand : last.own === null ? last.wrist + 0.2 * high + 72 : last.wide + 8);
          return <div key={r} className="lk-row" style={{ '--end': `${end}px`, '--high': `${high}px`, '--row': `${highs[r]!}px` } as CSSProperties}><Spine />{row.map((o, i) => { const place = at[i]!, was = at[i - 1]; return (
            <span key={o.key} className="lk-place" data-end={place.own?.stands.end ?? undefined} data-behind={o.person !== undefined} style={{ width: place.wide, marginLeft: place.left - (was === undefined ? 0 : was.left + was.wide), '--wrist': `${place.wrist}px`, '--hand': `${place.hand}px`, '--cost': `${place.own?.cost ?? place.cost ?? 0}px` } as CSSProperties}><Hangs o={o} paid={before?.paid.get(o.key) ?? null} away={empty.get(o.key)} obs={obs} high={high} place={place} skin={SKINS[(people + some.indexOf(o)) % SKINS.length]!} /></span>); })}</div>;
        })}
      </div>
      {layer}
    </Page>
  );
}
