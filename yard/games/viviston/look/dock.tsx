// A dock in the new look: she lies where she lay in the fight, and over her one long station holds what is for sale in its open collars.
// It is paid with the containers behind her ribs, and her own arms do it. What can be had and what it does is the old page's (`client/dock-page.tsx`), word for word.
import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Observation } from '../rules/observe.ts';
import { Does, Grip, Organ } from '../client/card.tsx';
import { nameOf } from '../client/engine.ts';
import { faceOf, linesOf } from '../client/face.ts';
import { cardPart, personPart } from '../client/her.ts';
import { calm, placeOf } from '../client/her-layer.tsx';
import { pace } from '../client/move/pace.ts';
import type { PageOf, Props } from '../client/parts.tsx';
import { Choice, Go, Page, barOf, bodyOf, isPhone } from '../client/parts.tsx';
import type { Will } from '../client/point.ts';
import { boxPaint, paintNumber } from '../client/racks.ts';
import { Said } from '../client/steps/said.tsx';
import { PORT, WHY } from '../client/words.ts';
import { url } from './art.ts';
import { columns, oneRow } from './columns.ts';
import type { Errand } from './errands.ts';
import { Crew } from './errands.ts';
import { whale } from './index.ts';
import { lies } from './stand.ts';
import { Blood, Collar, CutOut, Growing, HANGS, Knife, Leaving, RING, Somebody, Spine } from './station.tsx';

type Port = PageOf<'port'>;
type Deal = Port['deals'][number];
/** One collar of the station: whose it is, what hangs in it, and what is said of that. */
type Offer = {
  readonly key: string; readonly control: string; readonly who: string; readonly price: number; readonly can: Deal | Port['home']; readonly done: string;
  /** It hangs in no collar: it is a part of hers that goes, and drifts off past the end of the station. */ readonly free?: true; readonly thing: ReactNode; readonly grip?: ReactNode; readonly name: string; readonly way?: string | null;
  /** Its words as they are measured, and as they are written. */ readonly says: readonly string[]; readonly words: ReactNode;
  readonly over: Partial<Parameters<typeof Choice>[0]>;
};

function offered(d: Deal, obs: Observation, send: Props['send'], phone: boolean): Offer {
  const { goods } = d, paid: Will = { containers: obs.containers - d.price }, own = { key: d.key, control: d.key, who: nameOf(d.who), price: d.price, can: d, done: PORT.done };
  switch (goods.kind) {
    case 'part': {
      const face = faceOf(goods.card);
      return { ...own, name: face.name, way: face.way, says: [face.text], words: <Does face={face} />, thing: <CutOut card={goods.card}><Organ card={goods.card} /></CutOut>, grip: <Grip face={face} size={phone ? 17 : 34} />, over: { maybe: { is: 'card', card: goods.card }, will: obs.racks.free + d.price <= 0 ? paid : { ...paid, rack: 'take' }, card: goods.card, send } };
    }
    case 'person': {
      const { gives, asks } = linesOf(goods.id);
      return { ...own, name: nameOf(goods.id), says: asks === null ? [gives] : [gives, asks], words: <><Said text={gives} />{asks !== null && <span className="lk-asks"><Said text={asks} /></span>}</>, thing: <Somebody id={goods.id} />, over: { maybe: { is: 'person', id: goods.id }, will: paid } };
    }
    case 'blood': { const says = d.gets > 0 ? PORT.bloodIs(obs.blood + d.gets, obs.bloodMax) : PORT.bloodFull(goods.n); return { ...own, name: PORT.blood(d.gets), says: [says], words: says, thing: <Blood />, over: { will: { ...paid, blood: obs.blood + d.gets } } }; }
    case 'surgery': return { ...own, name: PORT.surgery, says: [PORT.surgeryIs], words: PORT.surgeryIs, thing: <Growing />, over: { will: paid } };
  }
}
/** A part of hers that may go for good. */
function home({ home: h }: Port, obs: Observation): Offer {
  const price = h.why === 'done' ? 0 : h.price, says = PORT.home.line(h.next);
  return { key: 'home', control: 'home', free: true, who: PORT.home.title, price, can: h, done: PORT.home.done, name: PORT.home.name, says: [says], words: says, thing: <Leaving />, over: price > 0 ? { will: { containers: obs.containers - price } } : {} };
}

/** What it costs: the very containers it takes, the last of hers. What she has not got is only an outline. */
const Price = ({ n, have, racks }: { readonly n: number; readonly have: number; readonly racks: number }) => <span className="lk-price" data-n={n}>{Array.from({ length: n }, (_, i) => (i < have ? <img key={i} src={url(`box-${paintNumber(boxPaint(have - 1 - i, racks))}`)} alt="" draggable={false} /> : <i key={i} />))}</span>;

function Hangs({ o, obs }: { readonly o: Offer; readonly obs: Observation }) {
  const gone = !o.can.open && o.can.why === 'done', why = o.can.open || o.can.why === null ? null : o.can.why;
  return (
    <Choice {...o.over} k={o.key} className="lk-offer" control={o.control} can={o.can} quiet>
      <span className="lk-who">{o.who}</span>
      <span className="lk-collar" data-of={o.key} data-gone={gone}>{o.free !== true && <Collar />}{!gone && <span className="lk-thing">{o.thing}{o.grip}</span>}</span>
      {gone ? <small className="lk-why" data-why="done">{o.done}</small> : <>
        <span className="lk-cost">{o.price > 0 ? <Price n={o.price} have={obs.containers} racks={obs.racks.all} /> : <small>{PORT.home.wants(0)}</small>}</span>
        <span className="lk-name"><b>{o.name}</b>{o.way != null && <i>{o.way}</i>}</span>
        {/* That there are too few containers is seen: those she has not got are outlines. */}
        <span className="lk-says">{o.words}{why !== null && why !== 'containers' && <small className="lk-why" data-why={why}>{WHY[why]}</small>}</span>
      </>}
    </Choice>
  );
}

/** What a dock was when it was last on the page. What was paid while something else was asked is fetched when the dock is back. */
type Before = { readonly dock: string; readonly obs: Observation; readonly page: Port; readonly things: ReadonlyMap<string, HTMLElement> };
let before: Before | null = null;
const isDone = (page: Port, key: string): boolean => (key === 'home' ? page.home.why === 'done' : page.deals.find((d) => d.key === key)?.done === true);
const keysOf = (page: Port): readonly string[] => [...page.deals.map((d) => d.key), 'home'];
/** The part of her where what was bought goes. */
function placeFor(key: string, was: Before, obs: Observation): string {
  const goods = was.page.deals.find((d) => d.key === key)?.goods, had = new Map(was.obs.deck.map((c) => [c.uid, c]));
  const card = goods?.kind === 'part' ? obs.deck.find((c) => !had.has(c.uid)) : obs.deck.find((c) => had.has(c.uid) && (had.get(c.uid)!.level !== c.level || had.get(c.uid)!.way !== c.way));
  return goods?.kind === 'person' ? personPart(goods.id) : goods?.kind !== 'blood' && card !== undefined ? cardPart(card.uid) : 'rib:2';
}
const collarOf = (key: string): DOMRect | null => document.querySelector(`.lk-collar[data-of="${CSS.escape(key)}"]`)?.getBoundingClientRect() ?? null;

/** Her arms on this page, and the containers that are paid and that no hand has taken yet. */
function useCrew({ box, model: { obs } }: Props, page: Port | null, stand: ReturnType<typeof lies>) {
  const host = useRef<HTMLDivElement>(null), crew = useRef<Crew | null>(null), [owed, setOwed] = useState(0), arms = obs?.arms.length ?? 0;
  useEffect(() => { if (host.current === null) return; const mine = (crew.current = new Crew(host.current, whale.arms, { calm: calm(), pace })); return () => { mine.dispose(); crew.current = null; }; }, []);
  useEffect(() => crew.current?.lies(arms, box, stand), [arms, box, stand.x, stand.y, stand.w]);
  useLayoutEffect(() => {
    if (obs === null || page === null) return;
    const dock = `${obs.act}:${obs.chart.at}`, was = before?.dock === dock ? before : null, errands: Errand[] = []; let paid = obs.containers;
    for (const key of was === null ? [] : keysOf(page)) {
      if (isDone(was!.page, key) && !isDone(page, key)) crew.current?.recalls(key);
      if (isDone(was!.page, key) || !isDone(page, key)) continue;
      const at = collarOf(key), n = key === 'home' ? was!.page.home.price : (was!.page.deals.find((d) => d.key === key)?.price ?? 0), el = was!.things.get(key); if (at === null) continue;
      const part = placeFor(key, was!, obs), blood = was!.page.deals.find((d) => d.key === key)?.goods.kind === 'blood', surgery = was!.page.deals.find((d) => d.key === key)?.goods.kind === 'surgery', first = paid; paid += n;
      errands.push({
        id: key, boxes: Array.from({ length: n }, (_, i) => ({ id: `box:${first + i}`, url: url(`box-${paintNumber(boxPaint(first + i, obs.racks.all))}`) })),
        collar: { x: at.left + at.width / 2, y: at.top + at.height / 2, r: at.width * RING }, drifts: key === 'home', glow: blood ? 'blood' : 'skin',
        thing: el === undefined || surgery ? null : { el, x: at.left + at.width / 2, y: at.top + at.height * HANGS.top, w: at.width * (1 - 2 * HANGS.side), h: at.height * (1 - HANGS.top - HANGS.foot) },
        to: () => placeOf(part), taken: () => setOwed((x) => x - n), home: () => undefined,
      });
    }
    // The arms are there a moment after the page is: whoever comes back to a dock with something paid waits for them.
    const all = errands.reduce((x, e) => x + e.boxes.length, 0); if (all > 0) setOwed((x) => x + all);
    if (errands.length > 0) queueMicrotask(() => { for (const e of errands) if (crew.current !== null) crew.current.sends(e); else e.taken(); });
    before = { dock, obs, page, things: new Map([...document.querySelectorAll<HTMLElement>('.lk-collar')].flatMap((el) => { const thing = el.querySelector<HTMLElement>('.lk-thing'); return thing === null ? [] : [[el.dataset['of']!, thing] as const]; })) };
  }, [obs, page]);
  // The page is drawn larger or smaller than the window: her arms are reckoned in the window's pixels.
  const layer = <div ref={host} className="lk-crew" style={{ width: innerWidth, height: innerHeight, transform: `scale(${1 / box.scale}) translate(${-box.offset.x}px, ${-box.offset.y}px)` }} />;
  return { layer, owed, crew };
}

/** The letters of what is said, how large a collar is, and what lies between two of them, in the page's own pixels. */
const SIZES = { desk: { letters: [16.5, 15.6], name: 21, round: 182, gap: 18, side: 20, least: 162, most: 330 }, phone: { letters: [11.5], name: 13.5, round: 56, gap: 12, side: 10, least: 150, most: 270 } } as const;
export function DockPage(props: Props) {
  const { box, model, send } = props, { obs } = model;
  const page = obs !== null && 'at' in obs.page && obs.page.at === 'port' ? obs.page : null;
  const phone = isPhone(box), { w, h } = box.size, S = SIZES[phone ? 'phone' : 'desk'];
  // On a phone she is smaller and lies under what is for sale, between Undo and Undock.
  const stand = phone ? { x: w * 0.5, y: h * 0.80, w: w * 0.4 } : lies(box), { layer, owed } = useCrew(props, page, stand);
  if (obs === null || page === null) return null;
  const all = [...page.deals.map((d) => offered(d, obs, send, phone)), home(page, obs)];
  const rows = phone && all.length > 4 ? [all.slice(0, Math.ceil(all.length / 2)), all.slice(Math.ceil(all.length / 2))] : [all], room = w - 2 * S.side;
  return (
    <Page {...props} at="port" bare rest={barOf(box)} stand={stand} body={{ ...bodyOf(obs), containers: obs.containers + owed }} foot={<Go k="leave">{PORT.leave}</Go>}>
      <h1 className="lk-unseen">{PORT.title}</h1>
      <div className="lk-dock" style={{ '--round': `${S.round}px`, '--gap': `${S.gap}px`, '--name': `${S.name}px` } as CSSProperties}>
        <Knife />{rows.map((row, i) => {
          // Nothing that is said reaches down to her arms: where it is much, the letters are a little smaller.
          const laid = S.letters.map((size) => ({ size, ...columns(row.map((o) => o.says), room - S.gap * (row.length - 1), size, row.map((o) => Math.max(S.least, 6 + oneRow(o.name, S.name), 6 + oneRow(o.who, 17))), S.most) })), { size, across: wide } = laid.find((l) => l.rows <= 4) ?? laid.at(-1)!;
          const across = phone ? row.map(() => (room - S.gap * (rows[0]!.length - 1)) / rows[0]!.length) : wide;
          // The station ends behind its last collar.
          const whole = across.reduce((a, b) => a + b + S.gap, -S.gap), held = row.filter((o) => o.free !== true).length, left = (w - whole) / 2 + across.slice(0, Math.max(0, held - 1)).reduce((a, b) => a + b + S.gap, 0), end = phone ? S.side + (held - 1) * (across[0]! + S.gap) + S.round + 16 : left + (across[held - 1] ?? 0) / 2 + S.round / 2 + 26;
          return <div key={i} className="lk-row" style={{ '--end': `${end}px`, '--letters': `${size}px` } as CSSProperties}><Spine />{row.map((o, j) => <span key={o.key} className="lk-place" style={{ width: across[j] }}><Hangs o={o} obs={obs} /></span>)}</div>;
        })}
      </div>
      {layer}
    </Page>
  );
}
