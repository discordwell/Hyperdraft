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
import { rowsOf } from '../client/fit.ts';
import { cardPart, personPart } from '../client/her.ts';
import { calm, her, placeOf } from '../client/her-layer.tsx';
import { pace } from '../client/move/pace.ts';
import type { PageOf, Props } from '../client/parts.tsx';
import { Choice, Go, Page, barOf, bodyOf, isPhone } from '../client/parts.tsx';
import type { Will } from '../client/point.ts';
import { boxPaint, paintNumber } from '../client/racks.ts';
import { Said } from '../client/steps/said.tsx';
import { PORT, WHY } from '../client/words.ts';
import { hash, url } from './art.ts';
import type { Errand } from './errands.ts';
import { Crew } from './errands.ts';
import { whale } from './index.ts';
import type { Skin } from './skins.tsx';
import { SKINS } from './skins.tsx';
import type { Stand } from '../client/her-layer.tsx';
import { lies } from './stand.ts';
import { Asks, Collar, Comes, Drop, Grows, Knife, PartHeld, Spine, pictureOf } from './station.tsx';

type Port = PageOf<'port'>;
type Deal = Port['deals'][number];
/** One hand of the station: whose it is, what it holds, and what is said of that. */
type Offer = {
  readonly key: string; readonly control: string; readonly who: string; readonly price: number; readonly can: Deal | Port['home']; readonly done: string;
  /** Drawn so high, in the hand of somebody. */ readonly thing: (of: { readonly high: number; readonly skin: Skin }) => ReactNode; /** It comes out of no collar: somebody stands there. */ readonly stands?: true; readonly grip?: ReactNode; readonly name: string; readonly way?: string | null;
  /** Its words as they are measured, and as they are written. */ readonly says: readonly string[]; readonly words: ReactNode;
  readonly over: Partial<Parameters<typeof Choice>[0]>;
};

function offered(d: Deal, obs: Observation, send: Props['send'], phone: boolean): Offer {
  const { goods } = d, paid: Will = { containers: obs.containers - d.price }, own = { key: d.key, control: d.key, who: nameOf(d.who), price: d.price, can: d, done: PORT.done };
  switch (goods.kind) {
    case 'part': {
      const face = faceOf(goods.card);
      return { ...own, name: face.name, way: face.way, says: [face.text], words: <Does face={face} />, thing: (of) => <PartHeld card={goods.card} {...of} />, grip: <Grip face={face} size={phone ? 17 : 38} />, over: { maybe: { is: 'card', card: goods.card }, will: obs.racks.free + d.price <= 0 ? paid : { ...paid, rack: 'take' }, card: goods.card, send } };
    }
    case 'person': {
      const { gives, asks } = linesOf(goods.id);
      return { ...own, name: nameOf(goods.id), says: asks === null ? [gives] : [gives, asks], words: <><Said text={gives} />{asks !== null && <span className="lk-asks"><Said text={asks} /></span>}</>, stands: true, thing: ({ high }) => <Comes id={goods.id} high={high} />, over: { maybe: { is: 'person', id: goods.id }, will: paid } };
    }
    case 'blood': { const says = d.gets > 0 ? PORT.bloodIs(obs.blood + d.gets, obs.bloodMax) : PORT.bloodFull(goods.n); return { ...own, name: PORT.blood(d.gets), says: [says], words: says, thing: (of) => <Drop {...of} />, over: { will: { ...paid, blood: obs.blood + d.gets } } }; }
    case 'surgery': return { ...own, name: PORT.surgery, says: [PORT.surgeryIs], words: PORT.surgeryIs, thing: (of) => <Grows {...of} />, over: { will: paid } };
  }
}
/** A part of hers that may stay here for good. */
function home({ home: h }: Port, obs: Observation, tip: ReturnType<typeof useTip>): Offer {
  const price = h.why === 'done' ? 0 : h.price;
  return { key: 'home', control: 'home', who: PORT.home.title, price, can: h, done: PORT.home.done, name: PORT.home.name, says: [PORT.home.line], words: PORT.home.line, thing: (of) => <Asks {...of} />, over: { tip, ...(price > 0 ? { will: { containers: obs.containers - price } } : {}) } };
}

/** What it costs: the very containers it takes, the last of hers. What she has not got is only an outline. */
const Price = ({ n, have, racks }: { readonly n: number; readonly have: number; readonly racks: number }) => <>{Array.from({ length: n }, (_, i) => (i < have ? <img key={i} src={url(`box-${paintNumber(boxPaint(have - 1 - i, racks))}`)} alt="" draggable={false} /> : <i key={i} />))}</>;

function Hangs({ o, obs, high, skin }: { readonly o: Offer; readonly obs: Observation; readonly high: number; readonly skin: Skin }) {
  const gone = !o.can.open && o.can.why === 'done', why = o.can.open || o.can.why === null ? null : o.can.why;
  return (
    <Choice {...o.over} k={o.key} className="lk-offer" control={o.control} can={o.can} quiet>
      <span className="lk-unseen">{o.who}</span>
      <span className="lk-hand" data-of={o.key} data-gone={gone}>{o.stands !== true && <Collar front={false} />}{!gone && o.thing({ high, skin })}{o.stands !== true && <Collar front />}{!gone && o.grip}</span>
      {gone ? <small className="lk-why" data-why="done">{o.done}</small> : <>
        <span className="lk-cost" data-n={o.price}>{o.price > 0 ? <Price n={o.price} have={obs.containers} racks={obs.racks.all} /> : <small>{PORT.home.wants(0)}</small>}</span>
        <span className="lk-name"><b>{o.name}</b>{o.way != null && <i>{o.way}</i>}</span>
        {/* That there are too few containers is seen: those she has not got are outlines. */}
        <span className="lk-says">{o.words}{why !== null && why !== 'containers' && <small className="lk-why" data-why={why}>{WHY[why]}</small>}</span>
      </>}
    </Choice>
  );
}

/** What a dock was when it was last on the page. What was paid while something else was asked is fetched when the dock is back. */
type Before = { readonly dock: string; readonly obs: Observation; readonly page: Port; readonly held: ReadonlyMap<string, HTMLElement> };
let before: Before | null = null;
const isDone = (page: Port, key: string): boolean => (key === 'home' ? page.home.why === 'done' : page.deals.find((d) => d.key === key)?.done === true);
const keysOf = (page: Port): readonly string[] => [...page.deals.map((d) => d.key), 'home'];
/** The part of her where what was bought goes. */
function placeFor(key: string, was: Before, obs: Observation): string {
  const goods = was.page.deals.find((d) => d.key === key)?.goods, had = new Map(was.obs.deck.map((c) => [c.uid, c]));
  const card = goods?.kind === 'part' ? obs.deck.find((c) => !had.has(c.uid)) : obs.deck.find((c) => had.has(c.uid) && (had.get(c.uid)!.level !== c.level || had.get(c.uid)!.way !== c.way));
  return goods?.kind === 'person' ? personPart(goods.id) : goods?.kind !== 'blood' && card !== undefined ? cardPart(card.uid) : 'rib:3';
}
const image = (src: string, round = false): HTMLImageElement => { const im = Object.assign(new Image(), { src, draggable: false }); if (round) im.dataset['round'] = 'true'; return im; };
/** The rib that a part of hers is nearest to: that stays in its place when the part is gone. */
function ribBy(part: string): string {
  const at = placeOf(part); if (at === null) return 'rib:3';
  const far = (i: number): number => { const q = placeOf(`rib:${i}`); return q === null ? Infinity : Math.hypot(q.x - at.x, q.y - at.y); }; return `rib:${[0, 1, 2, 3, 4].reduce((a, b) => (far(b) < far(a) ? b : a))}`;
}

/** A container of hers as her hand takes it. */
const boxOf = (i: number, racks: number): Errand['loads'][number] => ({ id: `box:${i}`, from: placeOf(`box:${i}`), el: image(url(`box-${paintNumber(boxPaint(i, racks))}`)), wide: null });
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
/** Her arms on this page, and the containers that are paid and that no hand has taken yet. */
function useCrew({ box, model: { obs } }: Props, page: Port | null, stand: ReturnType<typeof lies>) {
  const host = useRef<HTMLDivElement>(null), crew = useRef<Crew | null>(null), due = useRef<(() => Errand)[]>([]), [owed, setOwed] = useState(0), arms = obs?.arms.length ?? 0;
  useEffect(() => { if (host.current === null) return; const mine = (crew.current = new Crew(host.current, whale.arms, { calm: calm(), pace })); return () => { mine.dispose(); crew.current = null; }; }, []);
  useEffect(() => crew.current?.lies(arms, box, stand), [arms, box, stand.x, stand.y, stand.w]);
  useLayoutEffect(() => {
    if (obs === null || page === null) return;
    const dock = `${obs.act}:${obs.chart.at}`, was = before?.dock === dock ? before : null; let paid = obs.containers;
    for (const key of was === null ? [] : keysOf(page)) {
      if (isDone(was!.page, key) && !isDone(page, key)) crew.current?.recalls(key);
      if (isDone(was!.page, key) || !isDone(page, key)) continue;
      const at = document.querySelector(`.lk-hand[data-of="${CSS.escape(key)}"]`)?.getBoundingClientRect(), held = was!.held.get(key); if (at === undefined || held === undefined) continue;
      const deal = was!.page.deals.find((d) => d.key === key), n = deal?.price ?? was!.page.home.price, part = placeFor(key, was!, obs), first = paid; paid += n;
      // What stays here comes out of her too, before the containers it costs.
      const stays = key !== 'home' ? undefined : was!.obs.deck.find((c) => !obs.deck.some((q) => q.uid === c.uid)), looks = stays === undefined ? null : pictureOf(stays), rib = stays === undefined ? 'rib:3' : ribBy(cardPart(stays.uid));
      due.current.push(() => ({
        id: key, held, wrist: { x: at.left + at.width * WRIST, y: at.bottom }, bay: { x: at.left, y: at.top, w: at.width, h: at.height }, scale: box.scale, glow: deal?.goods.kind === 'blood' ? 'blood' : 'skin', brings: deal !== undefined && deal.goods.kind !== 'surgery',
        loads: [...(looks === null ? [] : [{ id: cardPart(stays!.uid), from: placeOf(rib), el: image(looks.src, looks.round), wide: at.height * 0.5 }]), ...Array.from({ length: n }, (_, i) => boxOf(first + i, obs.racks.all))],
        to: () => placeOf(part), taken: () => setOwed((x) => x - n),
      }));
      if (n > 0) setOwed((x) => x + n);
    }
    before = { dock, obs, page, held: new Map([...document.querySelectorAll<HTMLElement>('.lk-hand')].flatMap((el) => { const held = el.querySelector<HTMLElement>('.lk-held'); return held === null ? [] : [[el.dataset['of']!, held] as const]; })) };
  }, [obs, page]);
  // She has her place on this page, and her arms are there, only when it is drawn: whoever comes back to a dock with something paid waits for that.
  useEffect(() => { if (due.current.length === 0) return; const frame = requestAnimationFrame(() => { for (const errand of due.current.splice(0)) crew.current?.sends(errand()); }); return () => cancelAnimationFrame(frame); }, [obs, page]);
  const lifted = usePull(crew, obs, page);
  // The page is drawn larger or smaller than the window: her arms are reckoned in the window's pixels.
  const layer = <div ref={host} className="lk-crew" style={{ width: innerWidth, height: innerHeight, transform: `scale(${1 / box.scale}) translate(${-box.offset.x}px, ${-box.offset.y}px)` }} />;
  return { layer, owed, lifted };
}

/** Where in its room the wrist of a hand is. */
const WRIST = 0.45;
/** How high a hand stands with what it holds, at the most, as a rule at the least, and where there is no room at all; and the letters. */
const DESK = { most: 268, least: 188, low: 150, letters: 17.4, names: [22, 20.6, 19.4, 18.2], gap: 14, side: 16, lower: 42 } as const, PHONE = { high: 90, hand: 64, letters: [11.5, 10.8, 10.2], room: 236, name: 13.5, gap: 10, side: 8 } as const;
/** All that stands under a hand but its sentence: the station, the name; and the line that says a way. */
const UNDER = 58, WAY = 19;
/** What was bought keeps its room: nothing moves when it goes. */
const deep = (o: Offer, w: number, size: number, name: number): number => (o.way == null ? 0 : WAY) + (rowsOf(o.name, w, name * NAMED) - 1) * name * 1.1 + o.says.reduce((n, p) => n + rowsOf(p, w - 2, size), 0) * size * 1.22;
/** How much wider the letters of a name are than those of a sentence. */
const NAMED = 1.1;
/** So far her arms reach up over the middle of her place, and so far she hangs under it, for her length. */
const OVER_HER = 0.075, UNDER_HER = 0.234;
/** The words stand clear of her arms: where they are long the hands of the station get smaller, and then she lies lower and is smaller, by as much as the longest need (asked for so, 2026-12-23). */
function clear(box: DesignBox, words: number): { readonly high: number; readonly stand: Stand } {
  const at = lies(box), { w, h } = box.size, others = barOf(box) + 6 + UNDER + words + 8, long = (high: number): number => (h - 6 - others - high) / (OVER_HER + UNDER_HER), put = (high: number, w: number): { readonly high: number; readonly stand: Stand } => ({ high: Math.round(high), stand: { ...at, w, y: Math.max(Math.min(at.y + DESK.lower, h - 6 - UNDER_HER * w), others + high + OVER_HER * w) } });
  const high = Math.max(DESK.least, Math.min(DESK.most, h - 6 - others - (OVER_HER + UNDER_HER) * at.w)), wide = Math.min(at.w, long(high));
  return wide >= 0.66 * w ? put(high, wide) : put(DESK.low, Math.max(0.5 * w, Math.min(0.66 * w, long(DESK.low))));
}
/** On a phone the words of each stand beside its hand, and every row is as high as the longest of them: in the largest letters in which both rows have room. */
function beside(rows: readonly (readonly Offer[])[], wide: number): { readonly letters: number; readonly highs: readonly number[] } {
  const w = wide - PHONE.hand - 8, at = (letters: number): readonly number[] => rows.map((row) => Math.max(PHONE.high, ...row.map((o) => (PHONE.name * rowsOf(o.name, w, PHONE.name * 1.08) + (o.way == null ? 0 : 13) + 20 + o.says.reduce((n, p) => n + rowsOf(p, w, letters), 0) * letters * 1.14))));
  const letters = PHONE.letters.find((x) => at(x).reduce((a, b) => a + b, 0) <= PHONE.room) ?? PHONE.letters.at(-1)!; return { letters, highs: at(letters) };
}
export function DockPage(props: Props) {
  const { box, model, send } = props, { obs } = model;
  const page = obs !== null && 'at' in obs.page && obs.page.at === 'port' ? obs.page : null;
  const phone = isPhone(box), { w, h } = box.size, { gap, side } = phone ? PHONE : DESK;
  // She lies a little lower than in a fight, so that the hands of the station have room; on a phone smaller too, between Undo and Undock (asked for so, 2026-12-23).
  const tip = useTip({ title: PORT.home.name, line: PORT.home.next(page?.home.next ?? 1) }), all = obs === null || page === null ? [] : [...page.deals.map((d) => offered(d, obs, send, phone)), home(page, obs, tip)];
  // They stand evenly (asked for so, 2026-12-23); on a phone the second row goes on in the places of the first.
  const across = phone && all.length > 4 ? Math.ceil(all.length / 2) : all.length, rows = across < all.length ? [all.slice(0, across), all.slice(across)] : [all];
  const wide = Math.min(phone ? 300 : 260, (w - 2 * side - gap * (across - 1)) / across), first = phone ? side : (w - across * wide - (across - 1) * gap) / 2;
  // A name is never wider than its place: all are smaller then, and one that is wider still has two lines.
  const name = phone ? PHONE.name : (DESK.names.find((x) => all.every((o) => rowsOf(o.name, wide, x * NAMED) === 1)) ?? DESK.names.at(-1)!), room = clear(box, Math.max(0, ...all.map((o) => deep(o, wide, DESK.letters, name))));
  const stand = phone ? { x: w * 0.5, y: h * 0.80, w: w * 0.4 } : room.stand, { layer, owed, lifted } = useCrew(props, page, stand);
  if (obs === null || page === null) return null;
  // At every dock others stand first.
  const people = Math.floor(hash(`${obs.act}:${obs.chart.at}`) * SKINS.length);
  const { letters, highs } = phone ? beside(rows, wide) : { letters: DESK.letters, highs: [room.high] };
  return (
    <Page {...props} at="port" bare rest={barOf(box)} stand={stand} body={{ ...bodyOf(obs), containers: obs.containers + owed }} hidden={lifted === null ? [] : [lifted]} {...(lifted === null ? {} : { without: 'touch' })} foot={<Go k="leave">{PORT.leave}</Go>}>
      <h1 className="lk-unseen">{PORT.title}</h1>
      <div className="lk-dock" style={{ '--gap': `${gap}px`, '--first': `${first}px`, '--letters': `${letters}px`, '--name': `${name}px`, '--wrist': `${WRIST * 100}%` } as CSSProperties}>
        <Knife />{rows.map((row, i) => {
          const high = phone ? PHONE.high : highs[0]!, end = first + (row.length - 1) * (wide + gap) + (phone ? PHONE.hand : wide * WRIST + 0.2 * high + 72);
          return <div key={i} className="lk-row" style={{ '--end': `${end}px`, '--high': `${high}px`, '--row': `${highs[i]!}px` } as CSSProperties}><Spine />{row.map((o) => <span key={o.key} className="lk-place" style={{ width: wide }}><Hangs o={o} obs={obs} high={high} skin={SKINS[(people + all.indexOf(o)) % SKINS.length]!} /></span>)}</div>;
        })}
      </div>
      {layer}
    </Page>
  );
}
