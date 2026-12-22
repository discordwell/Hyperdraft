// The pages between the fights. Each draws `observe(s).page` and sends the keys that came with it.

import type { CSSProperties, ReactNode } from "react";
import { ARMS } from "../content/arms.ts";
import type { Can } from "../rules/observe.ts";
import type { CardInDeck, CardOffer, Use } from "../rules/types.ts";
import { painted } from "./art.ts";
import { Holding } from "./holding.tsx";
import { StoryPage } from "./story.tsx";
import { Hide, PartCard, PartFits, PartTile } from "./card.tsx";
import { nameOf } from "./engine.ts";
import type { Pile } from "./face.ts";
import { faceOf, named, piles } from "./face.ts";
import type { Laid } from "./fit.ts";
import { below, fit, letters, lettersAt } from "./fit.ts";
import { Box, Face, Hand, Hands, Mark, Portrait, WreckShape } from "./marks.tsx";
import type { AskOf, PageOf, Props } from "./parts.tsx";
import { Choice, Exchange, Go, Head, Lines, Page, barOf, bodyOf, daysWill, isPhone, restOf } from "./parts.tsx";
import { boxPart, racksOf } from "./her.ts";
import { HIGH } from "./her-layer.tsx";
import { personSays, picturesOf, seamOf, signalWords } from "./say.ts";
import type { Pt } from "./shapes.ts";
import { dealt, skinned, smooth } from "./shapes.ts";
import type { Will } from "./point.ts";
import { ABOARD, ARM, FURTHER, GRAVES, HOME, LIFEBOAT, PARTS, PORT, QUIET, ROOM, SEAM, SIGNAL, WHY, WRECKS, boxes, days } from "./words.ts";

const placeOf = <K extends string>(p: Props, at: K): PageOf<K> | null => { const page = p.model.obs?.page; return page !== undefined && "at" in page && page.at === at ? (page as PageOf<K>) : null; };
const askOf = <K extends string>(p: Props, ask: K): AskOf<K> | null => { const page = p.model.obs?.page; return page !== undefined && "ask" in page && page.ask === ask ? (page as AskOf<K>) : null; };

/** What a part that joins does to her racks: it takes a free one, or she is asked first what goes. */
const joins = (asks: boolean, more: Will = {}): Will => (asks ? more : { ...more, rack: "take" });

/** Too little room for words that can be read: they are left to the whole card, which comes up beside it. */
const small = (card: CardOffer, w: number, h: number): boolean => (h > 200 ? letters(faceOf(card), w, Math.min(h, w * MOST)) === 0 : w < 112);
/** The most a narrow card may be drawn out, for its height by its width. */
const MOST = 1.8;
/** A card on a page: whole where there is room, lying on its side or small on a phone. */
export function Shown({ card, w, h, foot }: { readonly card: CardOffer; readonly w: number; readonly h: number; readonly foot?: ReactNode }) {
  if (small(card, w, h)) return <PartTile card={card} w={Math.min(w, h / 1.02)} />;
  if (h < w * 1.05) return <PartCard card={card} w={w} tall={h / w} wide foot={foot} />;
  // A narrow one is drawn out, so that its words need not be small.
  if (h > 200 && w < 190) return <PartFits card={card} w={w} h={Math.min(h, w * MOST)} foot={foot} />;
  return <PartCard card={card} w={Math.min(w, h / 1.42)} foot={foot} />;
}

// ---------------------------------------------------------------------------
// After a fight.

export function WrecksPage(props: Props) {
  const page = askOf(props, "wrecks");
  const { box, model, send } = props;
  const { obs } = model;
  if (page === null || obs === null) return null;
  const phone = isPhone(box);
  const { w, h } = box.size;
  const top = phone ? 124 : h * 0.375;
  const cols = page.wrecks.length;
  const left = page.wrecks.filter((x) => x.fate === null);
  // A wreck that is dealt with keeps its room: nothing moves under the pointer.
  const cards = Math.max(1, page.wrecks.reduce((sum, x) => sum + x.parts.length, 0));
  const gap = phone || cards > 6 ? 8 : 16;
  const room = w - (phone ? 24 : 96) - cols * (phone ? 14 : 44) - gap * cards;
  const cardW = Math.min(phone ? 196 : 206, room / cards);
  // Eat and Strip stand side by side where the cards over them are wide enough for that, in smaller letters if need be.
  const elseOf = (n: number): "row" | "small" | "column" => { const wide = n * (cardW + gap); return wide >= (phone ? 210 : 310) ? "row" : !phone && wide >= 256 ? "small" : "column"; };
  // The further forms of the part pointed at lie below them.
  const cardH = h - top - (phone ? 98 : page.wrecks.some((x) => elseOf(x.parts.length) === "column") ? 350 : 316);
  return (
    <Page {...props} at="wrecks" rest={top} foot={left.length === 0 && model.legal.has("on") ? <Go k="on">{SIGNAL.leave}</Go> : undefined}>
      <Head under={left.length === 0 ? null : <Exchange obs={obs} room={page.graft} />}>{WRECKS.title(left.length)}</Head>
      <Holding arms={obs.arms} edge={(top - 12) * box.scale + box.offset.y} />
      <div className="hf-wrecks">
        {page.wrecks.map((x, i) => (
          <section key={i} className="hf-wreck" data-fate={x.fate ?? "held"}>
            <span className="hf-held" {...(x.fate === null ? { "data-held": "" } : {})}><WreckShape id={x.foe} n={i + 1} w={phone ? 92 : 214} h={phone ? 50 : 122} /></span>
            <h2 className="hf-order">{nameOf(x.foe)}</h2>
            <div className="hf-fated">
              <div className="hf-offers" inert={x.fate !== null}>
                <div className="hf-row" style={{ gap }}>
                  {x.parts.map((c) => (
                    <Choice key={c.id} k={`graft:${i}:${c.id}`} className="hf-take" control={`graft-${i}`} can={page.graft} quiet maybe={{ is: "card", card: c }} will={joins(page.graft.overboard)} card={c} send={send} peek={small(c, cardW, cardH)}>
                      <Shown card={c} w={cardW} h={cardH} />
                    </Choice>
                  ))}
                </div>
                <div className="hf-row hf-else" data-lies={elseOf(x.parts.length)}>
                  <Choice k={`eat:${i}`} className="hf-plain" control={`eat-${i}`} will={{ blood: obs.blood + page.eat, ...(page.feasts ? { containers: obs.containers + page.strip.n } : {}) }}><b>{WRECKS.eat}</b><span className="hf-good">{WRECKS.gives.eat(page.eat)}{page.feasts && page.strip.n > 0 ? `, ${WRECKS.gives.strip(page.strip.n)}` : ""}</span></Choice>
                  {!page.feasts && <Choice k={`strip:${i}`} className="hf-plain" control={`strip-${i}`} can={page.strip} quiet will={{ containers: obs.containers + page.strip.n }}><b>{WRECKS.strip}</b><span className="hf-good">{page.strip.open ? WRECKS.gives.strip(page.strip.n) : "no free rack"}</span></Choice>}
                </div>
              </div>
              {x.fate !== null && <p className="hf-fate">{WRECKS.fate[x.fate]}</p>}
            </div>
          </section>
        ))}
      </div>
    </Page>
  );
}

/** Somebody who may come aboard, or has: as large as they will be remembered. She lies beside them. */
function Somebody(props: Props & { readonly at: string; readonly who: string; readonly from: string | null; readonly foot: ReactNode; readonly children?: ReactNode }) {
  const { box, who, from, at, children, foot } = props;
  const phone = isPhone(box);
  const { w, h } = box.size;
  const bar = barOf(box);
  const tall = phone ? 282 : h - bar - 128;
  const wide = tall / 1.25;
  const left = phone ? 20 : 74;
  const words = left + wide + (phone ? 24 : 74);
  const [top, bottom] = [bar + 4, phone ? 128 : h * 0.4];
  const says = personSays(who);
  const growth = painted(`person/${who}`);
  return (
    <Page {...props} at={at} bare foot={foot} stand={{ x: (words + w) / 2, y: (top + bottom) / 2, w: Math.min(w - words - 20, (bottom - top) / HIGH), band: [top, bottom], near: ((bottom - top) / h) * 1.05 }}>
      <div className="hf-somebody" key={who}>
        <span className="hf-their-face" style={{ left, top: phone ? 6 : 24 }}><Portrait id={who} w={wide} /></span>
        <div data-beside={growth !== null && !phone} style={{ left: words, top: bottom - bar + (phone ? 2 : 12), right: phone ? 14 : 70 }}>
          <h1>{nameOf(who)}</h1>
          <small>{[says?.was, from].flatMap((x) => (x === undefined || x === null ? [] : [`${x.charAt(0).toUpperCase()}${x.slice(1)}.`])).join(" ")}</small>
          {says !== null && <q>{says.aboard}</q>}
          <Lines id={who} />
          {children}
        </div>
        {growth !== null && !phone && <span className="hf-growth" style={{ backgroundImage: `url("${growth}")` }} />}
        {growth !== null && !phone && says !== null && <p className="hf-growth-says">{ABOARD.onHer}<i>{says.onHer}</i></p>}
      </div>
    </Page>
  );
}

export function AboardPage(props: Props) {
  const page = askOf(props, "aboard");
  return page === null ? null : <Somebody {...props} at="aboard" who={page.who} from={ABOARD[page.from]} foot={<Go k="on">{ABOARD.on}</Go>} />;
}

export function ArmPage(props: Props) {
  const page = askOf(props, "arm");
  if (page === null) return null;
  const phone = isPhone(props.box);
  const more = page.kinds.every((kind) => !("room" in ((ARMS as Readonly<Record<string, { readonly fight?: { readonly on?: object } }>>)[kind]?.fight?.on ?? {})));
  return (
    <Page {...props} at="arm">
      <Head under={ARM.under((props.model.obs?.arms.length ?? 0) + 1, more)}>{ARM.title}</Head>
      <div className="hf-row hf-offer">{page.kinds.map((kind) => <Choice key={kind} k={`arm:${kind}`} className="hf-take" control="arm" maybe={{ is: "arm", kind }}><ArmCard kind={kind} w={phone ? 226 : 300} h={phone ? 186 : 380} /></Choice>)}</div>
    </Page>
  );
}
function ArmCard({ kind, w, h }: { readonly kind: string; readonly w: number; readonly h: number }) {
  const url = painted(`arm/${kind}`);
  const at = h < 200 ? 0.55 : 0.64;
  return (
    <span className="hf-card hf-arm" data-family="grown" style={{ width: w, height: h, fontSize: h < 200 ? 12 : 17 }}>
      <Hide family="grown" id={kind} w={w} h={h} pic={{ url, w, h: h * at }} />
      <span className="hf-words" style={{ top: h * (at - 0.02) }}><b>{nameOf(kind)}</b><Lines id={kind} /></span>
    </span>
  );
}

// ---------------------------------------------------------------------------
// One part, or another.

export function PartsPage(props: Props) {
  const page = askOf(props, "parts");
  const { box, model, send } = props;
  if (page === null || model.obs === null) return null;
  const { obs } = model;
  const phone = isPhone(box);
  const { w, h } = box.size;
  const cardW = Math.min(phone ? 200 : 250, (w - (phone ? 40 : 260)) / page.cards.length - (phone ? 8 : 26));
  return (
    <Page {...props} at="parts" foot={<Go k="none" quiet>{PARTS.none}</Go>}>
      <Head under={<Exchange obs={obs} room={page.take} />}>{PARTS[page.from]}</Head>
      <div className="hf-row hf-offer">
        {page.cards.map((c) => <Choice key={c.id} k={`take:${c.id}`} className="hf-take" control="take" can={page.take} quiet maybe={{ is: "card", card: c }} will={joins(page.take.overboard)} card={c} send={send}><Shown card={c} w={cardW} h={phone ? 176 : h * 0.42} /></Choice>)}
      </div>
    </Page>
  );
}

/** Where a page of many parts may begin on a desk, the best place first: the more of them, the smaller she stands over them. */
const TOPS = [0.41, 0.36, 0.31, 0.27] as const;
const gapOf = (box: Props["box"]): number => (isPhone(box) ? 6 : 12);
/** The table of a page of many parts, and where it begins. */
function tableOf(box: Props["box"], cards: readonly CardOffer[], wide: number, most?: number, foot = 84): Laid & { readonly top: number } {
  if (isPhone(box)) return { cols: 1, w: 0, h: 0, size: 0, top: restOf(box) };
  const { h } = box.size;
  return below(cards.map(faceOf), wide, h - foot, gapOf(box), [TOPS[0] * h, TOPS[1] * h, TOPS[2] * h, TOPS[3] * h], most);
}
const wideOf = (box: Props["box"]): number => box.size.w - (isPhone(box) ? 24 : 110);
/** Many parts at once, with their words where there is room, else as small as they must be. */
function Many({ props, of, table, k, control, each }: { readonly props: Props; readonly of: readonly Pile[]; readonly table: ReturnType<typeof tableOf>; readonly k: (uid: string) => string; readonly control: string; readonly each: (c: CardInDeck) => { readonly over?: Partial<Parameters<typeof Choice>[0]>; readonly foot?: ReactNode } }) {
  const { box, send } = props;
  const phone = isPhone(box);
  const gap = gapOf(box);
  const tile = fit(of.length, wideOf(box), box.size.h - table.top - (phone ? 50 : 96), 1.02, phone ? 112 : 168, gap);
  return (
    <div className="hf-many" style={{ gap }}>
      {of.map(({ card, n, uids }) => {
        const { over, foot } = each(card);
        const size = lettersAt(table, faceOf(card));
        return <Choice key={card.uid} k={k(card.uid)} className="hf-take" control={control} card={card} send={send} peek={size === 0} {...(n > 1 && card.from === "start" ? { alike: uids } : {})} {...over}>{size > 0 ? <PartFits card={card} w={table.w} h={table.h} size={size} times={n} foot={foot} /> : <PartTile card={card} w={table.size > 0 ? Math.min(table.w, table.h / 1.02) : tile} times={n} />}</Choice>;
      })}
    </div>
  );
}

export function FurtherPage(props: Props) {
  const page = askOf(props, "further");
  const { box, model } = props;
  const { obs } = model;
  if (page === null || obs === null) return null;
  const phone = isPhone(box);
  const can = new Set(page.cards);
  const card = obs.deck.find((c) => c.uid === page.uid);
  const pays = FURTHER.pays(page.days, page.price);
  const will: Will = { ...(page.days > 0 ? { day: obs.day + page.days, lights: Math.max(0, obs.lights - page.days) } : {}), ...(page.price > 0 ? { containers: obs.containers - page.price } : {}) };
  const w = phone ? 200 : 236;
  const h = phone ? 176 : w * 1.42;
  const of = card === undefined ? piles(obs.deck.filter((c) => can.has(c.uid))) : [];
  // Both ways of the one pointed at are read at the foot of this page.
  const table = tableOf(box, of.map((p) => p.card), wideOf(box), undefined, 118);
  return (
    <Page {...props} at="further" {...(card === undefined ? { rest: table.top } : {})} foot={page.back ? <Choice k="back" control="back">Back</Choice> : undefined}>
      <Head under={pays === "" ? null : pays}>{card === undefined ? FURTHER.title : FURTHER.ways}</Head>
      {card === undefined ? (
        <Many props={props} of={of} table={table} k={(uid) => `pick:${uid}`} control="pick" each={(c) => ({ over: { lit: `card:${c.uid}` } })} />
      ) : (
        <div className="hf-row hf-offer hf-fork">
          <Choice k="way:own" className="hf-take" control="way-own" maybe={{ is: "further", uid: card.uid, way: "own" }} will={will}><b className="hf-tag">{FURTHER.own}</b><Shown card={{ id: card.id, level: 1, way: "own" }} w={w} h={h} /></Choice>
          <span className="hf-now"><Shown card={card} w={w * 0.82} h={h * 0.82} /></span>
          <Choice k="way:metal" className="hf-take" control="way-metal" maybe={{ is: "further", uid: card.uid, way: "metal" }} will={will}><b className="hf-tag">{FURTHER.metal}</b><Shown card={{ id: card.id, level: 1, way: "metal" }} w={w} h={h} /></Choice>
        </div>
      )}
    </Page>
  );
}

/** No rack is empty for a part that joins: what is in her racks, in the bar's order, and one press sends one overboard. */
export function RoomPage(props: Props) {
  const page = askOf(props, "room");
  const { box, model, send } = props;
  const { obs } = model;
  if (page === null || obs === null) return null;
  const phone = isPhone(box);
  const { w, h } = box.size;
  // With a rack gone she holds one thing more than she has racks: it stands here as if it had one.
  const racks = racksOf({ ...bodyOf(obs), racks: Math.max(obs.racks.all, obs.racks.parts + obs.containers) });
  const gap = phone ? 6 : 12;
  const cardW = phone ? 128 : 236;
  const wide = w - (page.card === null ? 0 : cardW) - (phone ? 56 : 164);
  const parts = racks.flatMap((r) => (r.holds === "part" ? [r.card] : []));
  // Every rack has a place of the same size, whatever is in it.
  const table = tableOf(box, parts.length === 0 ? [] : racks.map((_, i) => parts[i % parts.length] as (typeof parts)[number]), wide, 250);
  const tile = fit(racks.length, wide, h - table.top - (phone ? 50 : 96), 1.02, phone ? 112 : 168, gap);
  const cell = table.size > 0 ? table : { w: tile, h: tile * 1.02, cols: Math.min(racks.length, Math.floor((wide + gap) / (tile + gap))) };
  return (
    <Page {...props} at="room" rest={table.top}>
      <Head under={page.card === null ? ROOM.lost : ROOM.waits(nameOf(page.card.id))}>{ROOM.title}</Head>
      <div className="hf-room">
        {page.card !== null && <PartCard card={page.card} w={cardW} />}
        <span className="hf-racked" style={{ gridTemplateColumns: `repeat(${cell.cols}, ${cell.w}px)`, gap }}>
          {racks.map((r, i) => r.holds === "part"
            ? <Choice key={r.card.uid} k={`over:${r.card.uid}`} className="hf-take" control={`over-${i}`} card={r.card} send={send} peek={lettersAt(table, faceOf(r.card)) === 0} maybe={{ is: "home", uid: r.card.uid }} will={{ goes: i }}>{lettersAt(table, faceOf(r.card)) > 0 ? <PartFits card={r.card} w={cell.w} h={cell.h} size={lettersAt(table, faceOf(r.card))} /> : <PartTile card={r.card} w={Math.min(cell.w, cell.h / 1.02)} />}</Choice>
            : r.holds === "container" && <Choice key={i} k="over:container" className="hf-take hf-bay" control={`over-${i}`} style={{ height: cell.h }} lit={boxPart(i)} will={{ containers: obs.containers - 1, goes: i }}><Box i={i} racks={racks.length} size={Math.min(cell.w * 0.44, cell.h * 0.5)} /></Choice>)}
        </span>
      </div>
    </Page>
  );
}

export function HomePage(props: Props) {
  const page = askOf(props, "home");
  const { obs } = props.model;
  if (page === null || obs === null) return null;
  const at = new Map(page.cards.map((c) => [c.uid, c]));
  const gives = [...new Set(page.cards.map((c) => c.gives))];
  // What was promised for it is said once when it is the same for everybody, else on each of them.
  const [all] = gives.length === 1 ? gives : [""];
  const of = piles(obs.deck.filter((c) => at.has(c.uid)), (c) => `${at.get(c.uid)?.frees}${at.get(c.uid)?.gives}`);
  const table = tableOf(props.box, of.map((p) => p.card), wideOf(props.box));
  return (
    <Page {...props} at="home" rest={table.top} foot={page.back ? <Choice k="back" control="back">Back</Choice> : undefined}>
      <Head under={<>{HOME.frees}{all !== "" && <b className="hf-promised">{all}</b>}</>}>{HOME.title}</Head>
      <Many props={props} of={of} table={table} k={(uid) => `home:${uid}`} control="home" each={(c) => {
        const it = at.get(c.uid);
        return { over: { maybe: { is: "home", uid: c.uid }, will: it?.frees === true ? { rack: "free" } : {} }, ...(all === "" && it !== undefined && it.gives !== "" ? { foot: <span className="hf-good">{it.gives}</span> } : {}) };
      }} />
    </Page>
  );
}

// ---------------------------------------------------------------------------
// Stops.

export function LifeboatPage(props: Props) {
  const page = placeOf(props, "lifeboat");
  if (page === null) return null;
  return (
    <Somebody {...props} at="lifeboat" who={page.who} from={null} foot={<><Choice k="next" control="next">{page.behind === 0 ? LIFEBOAT.last : LIFEBOAT.next}</Choice><Choice k="yes" className="hf-go" control="yes" moveOn="on" maybe={{ is: "person", id: page.who }}>{LIFEBOAT.yes}<Mark name="go" size={18} /></Choice></>}>
      <p className="hf-behind">{Array.from({ length: page.behind }, (_, i) => <i key={i} />)}{LIFEBOAT.behind(page.behind)}</p>
    </Somebody>
  );
}

/** What it costs, standing beside the thing: the very containers it takes, which are the last in her racks. */
const Price = ({ n, have, racks, size }: { readonly n: number; readonly have: number; readonly racks: number; readonly size: number }) => <span className="hf-price" data-poor={n > have}><span>{Array.from({ length: n }, (_, i) => <Box key={i} i={n > have ? i : have - 1 - i} racks={racks} size={size} />)}</span><b>{boxes(n)}</b></span>;
/** Something to be had that is no part of the ship, on a card like any other. */
function Deed({ id, picture, name, w, h, children }: { readonly id: string; readonly picture: ReactNode; readonly name: string; readonly w: number; readonly h: number; readonly children: ReactNode }) {
  return (
    <span className="hf-card hf-wide" data-family="grown" style={{ width: w, height: h, fontSize: Math.max(9.5, Math.min(h * 0.1, w * 0.056, 16)) }}>
      <Hide family="grown" id={id} w={w} h={h} />
      <span className="hf-deed-pic">{picture}</span>
      <span className="hf-words"><b>{name}</b><span>{children}</span></span>
    </span>
  );
}

/** What somebody wants for it, or why it cannot be had, or what came of it. */
const Wants = ({ can, done, children }: { readonly can: Can; readonly done: string; readonly children: ReactNode }) => (can.open || can.why === null ? <small>{children}</small> : <small data-why={can.why}>{can.why === "done" ? done : WHY[can.why]}</small>);

export function PortPage(props: Props) {
  const page = placeOf(props, "port");
  const { box, model, send } = props;
  const { obs } = model;
  if (page === null || obs === null) return null;
  const phone = isPhone(box);
  const { w, h } = box.size;
  const cols = 4;
  const gap = phone ? 6 : 18;
  const slipW = Math.floor((w - (phone ? 20 : 96) - gap * (cols - 1)) / cols);
  const rest = phone ? 92 : h * 0.285;
  const slipH = Math.floor((h - rest - (phone ? 46 : 116) - gap) / 2);
  // A slip: who wants how much on its first line, and under it the price beside what it buys.
  const [priceW, head, pad] = phone ? [32, 24, 5] : [76, 56, 12];
  const cardW = slipW - priceW - pad * 2 - (phone ? 3 : 8);
  const cardH = slipH - head - pad * 2 - (phone ? 2 : 6);
  const mark = Math.min(cardW * 0.26, cardH * 0.5);
  // On a phone there is no room for a long one: it is small then, and a tap shows the whole of it.
  const bare = (card: CardOffer): boolean => letters(faceOf(card), cardW, cardH, 9) === 0;
  return (
    <Page {...props} at="port" bare rest={rest} foot={<Go k="leave">{PORT.leave}</Go>}>
      <h1 className="hf-corner-head">{PORT.title}</h1>
      <div className="hf-port" style={{ gridTemplateColumns: `repeat(${cols}, ${slipW}px)`, gridAutoRows: slipH, gap }}>
        {page.deals.map((d) => {
          const { goods } = d;
          const paid: Will = { containers: obs.containers - d.price };
          const over = goods.kind === "part" ? { maybe: { is: "card" as const, card: goods.card }, will: joins(obs.racks.free + d.price <= 0, paid), card: goods.card, send, peek: bare(goods.card) }
            : goods.kind === "person" ? { maybe: { is: "person" as const, id: goods.id }, will: paid } : goods.kind === "blood" ? { will: { ...paid, blood: obs.blood + d.gets } } : { will: paid };
          const can: Can = d.done ? { open: false, why: "done" } : d;
          // What is paid for has no price any more, and its thing the whole slip.
          const w = d.done ? slipW - pad * 2 : cardW;
          return (
            <Choice key={d.key} k={d.key} className="hf-slip" control={d.key} can={can} quiet {...over}>
              <span className="hf-slip-head" style={{ height: head }}><span><b>{nameOf(d.who)}</b><Wants can={can} done={PORT.done[goods.kind]}>{PORT.wants(d.price, goods.kind)}</Wants></span></span>
              <span className="hf-goods">
                {!d.done && <Price n={d.price} have={obs.containers} racks={obs.racks.all} size={phone ? 11 : 24} />}
                {goods.kind === "part" ? bare(goods.card) ? <PartTile card={goods.card} w={cardH / 1.02} /> : <PartFits card={goods.card} w={w} h={cardH} size={letters(faceOf(goods.card), w, cardH, 9)} />
                  : goods.kind === "person" ? <Deed id={goods.id} name={nameOf(goods.id)} w={w} h={cardH} picture={<Face id={goods.id} size={Math.min(cardW * (phone ? 0.26 : 0.32), cardH * 0.62)} />}><Lines id={goods.id} /></Deed>
                  : goods.kind === "blood" ? <Deed id={d.key} name={PORT.blood(d.done ? 0 : d.gets)} w={w} h={cardH} picture={<Mark name="blood" size={mark} />}>{d.done ? PORT.bloodGone : d.gets > 0 ? PORT.bloodIs(obs.blood + d.gets, obs.bloodMax) : PORT.bloodFull(goods.n)}</Deed>
                  : <Deed id={d.key} name={d.done ? PORT.surgeryGone.name : PORT.surgery} w={w} h={cardH} picture={<Mark name="own" size={mark} />}>{d.done ? PORT.surgeryGone.line : PORT.surgeryIs}</Deed>}
              </span>
            </Choice>
          );
        })}
        <Choice k="home" className="hf-slip" control="home" can={page.home} quiet>
          <span className="hf-slip-head" style={{ height: head }}><span><b>{PORT.home.title}</b><Wants can={page.home} done={PORT.home.done}>{PORT.home.wants}</Wants></span></span>
          <span className="hf-goods"><Deed id="home" name={page.home.why === "done" ? PORT.home.gone.name : PORT.home.name} w={slipW - pad * 2} h={cardH} picture={<Mark name="home" size={mark} />}>{page.home.why === "done" ? PORT.home.gone.line : PORT.home.line}</Deed></span>
        </Choice>
      </div>
    </Page>
  );
}

export function QuietPage(props: Props) {
  const page = placeOf(props, "quiet");
  const { obs } = props.model;
  if (page === null || obs === null) return null;
  const phone = isPhone(props.box);
  const will = daysWill(obs, page.days, page.after);
  const size = phone ? 34 : 78;
  const price = <span className="hf-takes">{QUIET.costs(page.days)}</span>;
  const [bw, bh] = phone ? [186, 146] : [304, 272];
  const deed = { className: "hf-deed", style: { width: bw, height: bh } };
  const skin = (id: string): ReactNode => <svg className="hf-hide" viewBox={`0 0 ${bw} ${bh}`} width={bw} height={bh} aria-hidden="true"><defs><radialGradient id={`deed-${id}`} cx="34%" cy="16%" r="92%"><stop offset="0" stopColor="#fff6ee" /><stop offset=".5" stopColor="#f0dacd" /><stop offset="1" stopColor="#bf8686" /></radialGradient></defs><path d={smooth(Array.from({ length: 9 }, (_, i): Pt => { const a = (i / 9) * Math.PI * 2; const r = 0.95 + dealt(`${id}${i}`)() * 0.07; return [bw * (0.5 + 0.49 * r * Math.cos(a)), bh * (0.5 + 0.49 * r * Math.sin(a))]; }))} fill={`url(#deed-${id})`} /></svg>;
  return (
    <Page {...props} at="quiet" foot={<Go k="leave" quiet>{QUIET.leave}</Go>}>
      <Head>{QUIET.title}</Head>
      <div className="hf-row hf-offer hf-still">
        <Choice k="heal" {...deed} control="heal" can={page.heal} will={{ ...will, blood: page.heal.to }}>{skin("heal")}<Mark name="blood" size={size} /><b>{QUIET.heal.title}</b><span className="hf-good">{QUIET.heal.gives(page.heal.n)}</span>{price}</Choice>
        <Choice k="further" {...deed} control="further" can={page.further} will={will}>{skin("further")}<Mark name="own" size={size} /><b>{QUIET.further.title}</b><span>{QUIET.further.line}</span>{price}</Choice>
        <Choice k="grow" {...deed} control="grow" can={page.grow} will={will}>{skin("grow")}<Mark name="her" size={size} /><b>{QUIET.grow.title}</b><span>{QUIET.grow.line(page.grow.n)}</span>{price}</Choice>
      </div>
      {page.grow.open && <p className="hf-under-row"><Exchange obs={obs} room={page.grow} /></p>}
    </Page>
  );
}

export function GraveyardPage(props: Props) {
  const page = placeOf(props, "graveyard");
  const { box, model, send } = props;
  const { obs } = model;
  if (page === null || obs === null) return null;
  const phone = isPhone(box);
  const { w, h } = box.size;
  const n = page.things.length;
  const cardW = Math.min(phone ? 130 : 232, (w - (phone ? 30 : 110)) / n - (phone ? 6 : 14));
  const cardH = phone ? 150 : cardW * 1.36;
  const any = page.things.some((t) => t.lifted);
  return (
    <Page {...props} at="graveyard" foot={<Go k="done" quiet={!any}>{any ? GRAVES.done : GRAVES.nothing}</Go>}>
      <Head under={<span className="hf-lifting">{Array.from({ length: page.hands }, (_, i) => <Hand key={i} size={phone ? 18 : 30} open={i >= page.held} />)}<b>{GRAVES.held(page.held, page.hands)}</b>{page.overboard > 0 && <em>{GRAVES.overboard(page.overboard)}</em>}{page.behind > 0 && <em>{GRAVES.behind(page.behind)}</em>}</span>}>{GRAVES.title}</Head>
      <div className="hf-row hf-graves">
        {page.things.map((t, i) => (
          <span key={i} className="hf-thing" data-lifted={t.lifted}>
            <Choice k={t.key} className="hf-take" control={`thing-${i}`} can={t.lifted ? { open: true, why: null } : t} {...(t.card === null ? { lit: undefined } : { maybe: { is: "card" as const, card: t.card }, will: joins(obs.racks.free <= 0), card: t.card, send, peek: small(t.card, cardW, cardH) })}>
              <span className="hf-want"><Hands n={t.hands} size={phone ? 15 : 24} /></span>
              {t.card !== null ? <Shown card={t.card} w={cardW} h={cardH} /> : (
                <span className="hf-card hf-salvage" data-family="start" style={{ width: cardW, height: phone ? cardW * 1.02 : cardH, fontSize: phone ? 11 : cardW * 0.077 } as CSSProperties}>
                  <svg className="hf-hide" data-family="start" viewBox={`0 0 ${cardW} ${cardH}`} preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true"><path className="fill" d={skinned(t.salvage, cardW, cardH, 0.5)} /><path className="rim" d={skinned(t.salvage, cardW, cardH, 0.5)} /></svg>
                  <span className="hf-pic hf-heap">{t.salvage === "larder" || t.salvage === "tank" || t.salvage === "surgery" ? <Mark name="blood" size={cardW * 0.36} /> : t.salvage === "crate" || t.salvage === "stack" ? <span className="hf-stack">{Array.from({ length: t.salvage === "crate" ? 1 : 4 }, (_, j) => <Box key={j} i={i * 3 + j} size={cardW * (phone ? 0.13 : 0.2)} />)}</span> : <Mark name="graveyard" size={cardW * 0.4} />}</span>
                  <span className="hf-words" style={{ top: "50%" }}><b>{nameOf(t.salvage)}</b><span>{t.words}</span></span>
                </span>
              )}
            </Choice>
          </span>
        ))}
      </div>
      {obs.racks.free > 0 && page.overboard === 0 && page.things.some((t) => t.card !== null) && <p className="hf-under-row"><Exchange obs={obs} room={{ open: true, why: null, overboard: false }} /></p>}
    </Page>
  );
}

export function SignalPage(props: Props) {
  const page = placeOf(props, "signal");
  const { send, model: { obs } } = props;
  if (page === null || obs === null) return null;
  const words = signalWords(page.id, obs);
  return (
    <StoryPage {...props} at="signal" slots={picturesOf(page.id)} picture={words.picture} foot={props.model.legal.has("leave") ? <Go k="leave" quiet>{SIGNAL.none}</Go> : undefined}>
      <h1>{words.name}</h1>
      {words.says.map((line) => <p key={line}>{line}</p>)}
      <div className="hf-choices">
        {page.choices.map((c) => (
          <Choice key={c.id} k={`choose:${c.id}`} className="hf-answer" control={`choose-${c.id}`} can={c} will={c.after ?? undefined} {...shows(c.gives)} send={send}>
            <b>{words.choice(c.id)}</b>
            <span>{c.price !== "" && <em className="hf-bad">{c.price}</em>}{c.gain !== "" && <em className="hf-good">{c.gain}</em>}</span>
          </Choice>
        ))}
      </div>
    </StoryPage>
  );
}
/** The part or the person a choice gives by name, to be read beside it and seen on her while it is pointed at. */
function shows(gives: readonly Use[]): Pick<Parameters<typeof Choice>[0], "maybe" | "card" | "peek" | "who"> {
  const { card, who } = named(gives);
  return card !== undefined ? { maybe: { is: "card", card }, card, peek: true } : who !== undefined ? { maybe: { is: "person", id: who }, who } : {};
}

export function SeamPage(props: Props) {
  const page = placeOf(props, "seam");
  const { obs } = props.model;
  if (page === null || obs === null) return null;
  const told = seamOf(obs);
  // She is painted there with her racks full.
  return (
    <StoryPage {...props} at="seam" slots={obs.containers === 0 ? [] : [told.slot]} picture={told.picture} foot={<Go k="on" will={{ blood: obs.blood + page.mends }}>{SEAM.on}</Go>}>
      <h1>{SEAM.after[obs.act] ?? ""}</h1>
      {told.says.map((line) => <p key={line}>{line}</p>)}
      {page.mends > 0 && <b className="hf-good hf-mends">{SEAM.mends(page.mends)}</b>}
    </StoryPage>
  );
}
export { bodyOf, days };
