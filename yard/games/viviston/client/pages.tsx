// The pages between the fights. Each draws `observe(s).page` and sends the keys that came with it.

import type { CSSProperties, ReactNode } from "react";
import type { Can, Observation } from "../rules/observe.ts";
import type { CardInDeck, CardOffer } from "../rules/types.ts";
import { painted } from "./art.ts";
import { Holding } from "./holding.tsx";
import { StoryPage } from "./story.tsx";
import { Hide, PartCard, PartTile } from "./card.tsx";
import { nameOf } from "./engine.ts";
import { Box, Face, Hand, Hands, Mark, Portrait, WreckShape } from "./marks.tsx";
import type { AskOf, PageOf, Props } from "./parts.tsx";
import { Choice, Exchange, Go, Head, Lines, Page, barOf, bodyOf, daysWill, isPhone, restOf } from "./parts.tsx";
import { boxPart, racksOf } from "./her.ts";
import { HIGH } from "./her-layer.tsx";
import { personSays, seamOf, signalWords } from "./say.ts";
import type { Pt } from "./shapes.ts";
import { dealt, skinned, smooth } from "./shapes.ts";
import type { Will } from "./point.ts";
import { ABOARD, ARM, FURTHER, GRAVES, HOME, LIFEBOAT, PARTS, PORT, QUIET, ROOM, SEAM, SIGNAL, WHY, WRECKS, boxes, days } from "./words.ts";

const placeOf = <K extends string>(p: Props, at: K): PageOf<K> | null => { const page = p.model.obs?.page; return page !== undefined && "at" in page && page.at === at ? (page as PageOf<K>) : null; };
const askOf = <K extends string>(p: Props, ask: K): AskOf<K> | null => { const page = p.model.obs?.page; return page !== undefined && "ask" in page && page.ask === ask ? (page as AskOf<K>) : null; };

/** What a part that joins does to her racks: it takes a free one, or she is asked first what goes. */
const joins = (asks: boolean, more: Will = {}): Will => (asks ? more : { ...more, rack: "take" });

/** The largest a thing of `n` may be so that all stand in `w` by `h`: its width, for things `tall` times as high as wide. */
export function fit(n: number, w: number, h: number, tall: number, most: number, gap = 12): number {
  let best = 0;
  for (let cols = 1; cols <= Math.max(1, n); cols++) {
    const rows = Math.ceil(n / cols);
    best = Math.max(best, Math.min((w - gap * (cols - 1)) / cols, (h - gap * (rows - 1)) / rows / tall));
  }
  return Math.floor(Math.min(most, best));
}

/** Too little room for words that can be read: they are left to the whole card, which comes up beside it. */
const small = (w: number, h: number): boolean => w < (h > 200 ? 160 : 112);
/** A card on a page: whole where there is room, lying on its side or small on a phone. */
export function Shown({ card, w, h, foot }: { readonly card: CardOffer; readonly w: number; readonly h: number; readonly foot?: ReactNode }) {
  if (small(w, h)) return <PartTile card={card} w={Math.min(w, h / 1.02)} />;
  if (h < w * 1.05) return <PartCard card={card} w={w} tall={h / w} wide foot={foot} />;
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
  const cardH = h - top - (phone ? 98 : 304);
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
                    <Choice key={c.id} k={`graft:${i}:${c.id}`} className="hf-take" control={`graft-${i}`} can={page.graft} quiet maybe={{ is: "card", card: c }} will={joins(page.graft.overboard)} card={c} send={send} peek={small(cardW, cardH)}>
                      <Shown card={c} w={cardW} h={cardH} />
                    </Choice>
                  ))}
                </div>
                <div className="hf-row hf-else" data-narrow={x.parts.length * (cardW + gap) < (phone ? 210 : 310)}>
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
  return (
    <Page {...props} at="arm">
      <Head>{ARM.title}</Head>
      <div className="hf-row hf-offer">{page.kinds.map((kind) => <Choice key={kind} k={`arm:${kind}`} className="hf-take" control="arm" maybe={{ is: "arm", kind }}><ArmCard kind={kind} w={phone ? 226 : 300} h={phone ? 186 : 380} /></Choice>)}</div>
    </Page>
  );
}
function ArmCard({ kind, w, h }: { readonly kind: string; readonly w: number; readonly h: number }) {
  const url = painted(`arm/${kind}`);
  return (
    <span className="hf-card hf-arm" data-family="grown" style={{ width: w, height: h, fontSize: h < 200 ? 12.5 : 17 }}>
      <Hide family="grown" id={kind} w={w} h={h} pic={{ url, w, h: h * 0.64 }} />
      <span className="hf-words" style={{ top: h * 0.62 }}><b>{nameOf(kind)}</b><Lines id={kind} /></span>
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

/** Many parts at once, as small as they must be. */
function Many({ props, cards, k, control, each }: { readonly props: Props; readonly cards: readonly CardInDeck[]; readonly k: (uid: string) => string; readonly control: string; readonly each: (c: CardInDeck) => { readonly over?: Partial<Parameters<typeof Choice>[0]> } }) {
  const { box, send } = props;
  const phone = isPhone(box);
  const top = restOf(box);
  const size = fit(cards.length, box.size.w - (phone ? 24 : 110), box.size.h - top - (phone ? 50 : 100), 1.02, phone ? 112 : 168, phone ? 6 : 12);
  return <div className="hf-many" style={{ gap: phone ? 6 : 12 }}>{cards.map((c) => <Choice key={c.uid} k={k(c.uid)} className="hf-take" control={control} card={c} send={send} peek {...each(c).over}><PartTile card={c} w={size} /></Choice>)}</div>;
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
  return (
    <Page {...props} at="further" foot={page.back ? <Choice k="back" control="back">Back</Choice> : undefined}>
      <Head under={pays === "" ? null : pays}>{card === undefined ? FURTHER.title : FURTHER.ways}</Head>
      {card === undefined ? (
        <Many props={props} cards={obs.deck.filter((c) => can.has(c.uid))} k={(uid) => `pick:${uid}`} control="pick" each={(c) => ({ over: { lit: `card:${c.uid}` } })} />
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
  const racks = racksOf(bodyOf(obs));
  const gap = phone ? 6 : 12;
  const cardW = phone ? 128 : 236;
  const tall = h - restOf(box) - (phone ? 50 : 96);
  const size = fit(racks.length, w - cardW - (phone ? 56 : 200), tall, 1.02, phone ? 112 : 168, gap);
  const cols = Math.min(racks.length, Math.floor((w - cardW - (phone ? 56 : 200) + gap) / (size + gap)));
  return (
    <Page {...props} at="room">
      <Head under={page.card === null ? ROOM.lost : ROOM.waits(nameOf(page.card.id))}>{ROOM.title}</Head>
      <div className="hf-room">
        {page.card !== null && <PartCard card={page.card} w={cardW} />}
        <span className="hf-racked" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap }}>
          {racks.map((r, i) => r.holds === "part"
            ? <Choice key={r.card.uid} k={`over:${r.card.uid}`} className="hf-take" control={`over-${i}`} card={r.card} send={send} peek maybe={{ is: "home", uid: r.card.uid }} will={{ goes: i }}><PartTile card={r.card} w={size} /></Choice>
            : r.holds === "container" && <Choice key={i} k="over:container" className="hf-take hf-bay" control={`over-${i}`} style={{ height: size * 1.02 }} lit={boxPart(i)} will={{ containers: obs.containers - 1, goes: i }}><Box i={i} size={size * 0.5} /></Choice>)}
        </span>
      </div>
    </Page>
  );
}

export function HomePage(props: Props) {
  const page = askOf(props, "home");
  const { obs } = props.model;
  if (page === null || obs === null) return null;
  const frees = new Map(page.cards.map((c) => [c.uid, c.frees]));
  return (
    <Page {...props} at="home" foot={page.back ? <Choice k="back" control="back">Back</Choice> : undefined}>
      <Head under={HOME.frees}>{HOME.title}</Head>
      <Many props={props} cards={obs.deck.filter((c) => frees.has(c.uid))} k={(uid) => `home:${uid}`} control="home" each={(c) => ({ over: { maybe: { is: "home", uid: c.uid }, will: frees.get(c.uid) === true ? { rack: "free" } : {} } })} />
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

/** What it costs, as the containers it takes, standing beside the thing. */
const Price = ({ n, have, size }: { readonly n: number; readonly have: number; readonly size: number }) => <span className="hf-price" data-poor={n > have}><span>{Array.from({ length: n }, (_, i) => <Box key={i} i={i + 3} size={size} />)}</span><b>{boxes(n)}</b></span>;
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

/** What somebody wants for it, or why it cannot be had. */
const Wants = ({ can, children }: { readonly can: Can; readonly children: ReactNode }) => (can.open || can.why === null ? <small>{children}</small> : <small data-why={can.why}>{WHY[can.why]}</small>);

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
  return (
    <Page {...props} at="port" bare rest={rest} foot={<Go k="leave">{PORT.leave}</Go>}>
      <h1 className="hf-corner-head">{PORT.title}</h1>
      <div className="hf-port" style={{ gridTemplateColumns: `repeat(${cols}, ${slipW}px)`, gridAutoRows: slipH, gap }}>
        {page.deals.map((d) => {
          const { goods } = d;
          const paid: Will = { containers: obs.containers - d.price };
          const over = goods.kind === "part" ? { maybe: { is: "card" as const, card: goods.card }, will: joins(obs.racks.free + d.price <= 0, paid), card: goods.card, send }
            : goods.kind === "person" ? { maybe: { is: "person" as const, id: goods.id }, will: paid } : goods.kind === "blood" ? { will: { ...paid, blood: Math.min(obs.bloodMax, obs.blood + goods.n) } } : { will: paid };
          return (
            <Choice key={d.key} k={d.key} className="hf-slip" control={d.key} can={d.done ? { open: false, why: "done" } : d} quiet {...over}>
              <span className="hf-slip-head" style={{ height: head }}><span><b>{nameOf(d.who)}</b><Wants can={d.done ? { open: false, why: "done" } : d}>{PORT.wants(d.price, goods.kind)}</Wants></span></span>
              <span className="hf-goods">
                <Price n={d.price} have={obs.containers} size={phone ? 11 : 24} />
                {goods.kind === "part" ? <PartCard card={goods.card} w={cardW} tall={cardH / cardW} wide />
                  : goods.kind === "person" ? <Deed id={goods.id} name={nameOf(goods.id)} w={cardW} h={cardH} picture={<Face id={goods.id} size={Math.min(cardW * (phone ? 0.26 : 0.32), cardH * 0.62)} />}><Lines id={goods.id} /></Deed>
                  : goods.kind === "blood" ? <Deed id={d.key} name={PORT.blood(goods.n)} w={cardW} h={cardH} picture={<Mark name="blood" size={mark} />}>{PORT.bloodIs(Math.min(obs.bloodMax, obs.blood + goods.n), obs.bloodMax)}</Deed>
                  : <Deed id={d.key} name={PORT.surgery} w={cardW} h={cardH} picture={<Mark name="own" size={mark} />}>{PORT.surgeryIs}</Deed>}
              </span>
            </Choice>
          );
        })}
        <Choice k="home" className="hf-slip" control="home" can={page.home} quiet>
          <span className="hf-slip-head" style={{ height: head }}><span><b>{PORT.home.title}</b><Wants can={page.home}>{PORT.home.wants}</Wants></span></span>
          <span className="hf-goods"><Deed id="home" name={PORT.home.name} w={slipW - pad * 2} h={cardH} picture={<Mark name="home" size={mark} />}>{PORT.home.line}</Deed></span>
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
      <Head under={<span className="hf-lifting">{Array.from({ length: page.hands }, (_, i) => <Hand key={i} size={phone ? 18 : 30} open={i >= page.held} />)}<b>{GRAVES.held(page.held, page.hands)}</b>{page.overboard > 0 && <em>{GRAVES.overboard(page.overboard)}</em>}</span>}>{GRAVES.title}</Head>
      <div className="hf-row hf-graves">
        {page.things.map((t, i) => (
          <span key={i} className="hf-thing" data-lifted={t.lifted}>
            <Choice k={t.key} className="hf-take" control={`thing-${i}`} can={t.lifted ? { open: true, why: null } : t} {...(t.card === null ? { lit: undefined } : { maybe: { is: "card" as const, card: t.card }, will: joins(obs.racks.free <= 0), card: t.card, send, peek: small(cardW, cardH) })}>
              <span className="hf-want"><Hands n={t.hands} size={phone ? 15 : 24} /></span>
              {t.card !== null ? <Shown card={t.card} w={cardW} h={cardH} /> : (
                <span className="hf-card hf-salvage" data-family="start" style={{ width: cardW, height: phone ? cardW * 1.02 : cardH, fontSize: phone ? 11 : cardW * 0.077 } as CSSProperties}>
                  <svg className="hf-hide" data-family="start" viewBox={`0 0 ${cardW} ${cardH}`} preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true"><path className="fill" d={skinned(t.salvage, cardW, cardH, 0.5)} /><path className="rim" d={skinned(t.salvage, cardW, cardH, 0.5)} /></svg>
                  <span className="hf-pic hf-heap">{t.salvage === "larder" || t.salvage === "tank" || t.salvage === "surgery" ? <Mark name="blood" size={cardW * 0.36} /> : t.salvage === "crate" || t.salvage === "stack" ? <span className="hf-stack">{Array.from({ length: t.salvage === "crate" ? 1 : 4 }, (_, j) => <Box key={j} i={i * 3 + j} size={cardW * 0.2} />)}</span> : <Mark name="graveyard" size={cardW * 0.4} />}</span>
                  <span className="hf-words" style={{ top: "50%" }}><b>{nameOf(t.salvage)}</b><span>{t.words}</span></span>
                </span>
              )}
            </Choice>
          </span>
        ))}
      </div>
    </Page>
  );
}

export function SignalPage(props: Props) {
  const page = placeOf(props, "signal");
  const { obs } = props.model;
  if (page === null || obs === null) return null;
  const words = signalWords(page.id, obs);
  return (
    <StoryPage {...props} at="signal" slot={`log/${page.id}`} picture={words.picture} foot={props.model.legal.has("leave") ? <Go k="leave" quiet>{SIGNAL.leave}</Go> : undefined}>
      <h1>{words.name}</h1>
      {words.says.map((line) => <p key={line}>{line}</p>)}
      <div className="hf-choices">
        {page.choices.map((c) => (
          <Choice key={c.id} k={`choose:${c.id}`} className="hf-answer" control={`choose-${c.id}`} can={c} will={willOf(obs, c.pays, c.gives)}>
            <b>{words.choice(c.id)}</b>
            <span>{c.price !== "" && <em className="hf-bad">{c.price}</em>}{c.gain !== "" && <em className="hf-good">{c.gain}</em>}</span>
          </Choice>
        ))}
      </div>
    </StoryPage>
  );
}
/** What a choice leaves, as far as it is only numbers. */
function willOf(obs: Observation, ...lists: readonly (readonly { readonly v: string; readonly [k: string]: unknown }[])[]): Will {
  const w = { blood: obs.blood, containers: obs.containers, lights: obs.lights, day: obs.day };
  for (const u of lists.flat()) {
    const n = typeof u["n"] === "number" ? u["n"] : 0;
    if (u.v === "containers") w.containers = Math.min(obs.racks.all - obs.racks.parts, w.containers + n);
    if (u.v === "pay") w.containers -= n;
    if (u.v === "heal") w.blood = Math.min(obs.bloodMax, w.blood + n);
    if (u.v === "hurt") w.blood = Math.max(1, w.blood - n);
    if (u.v === "days") { w.day += n; w.lights = Math.max(0, w.lights - n); }
    if (u.v === "lights") w.lights = Math.max(0, Math.min(obs.lightsMax, w.lights + n));
  }
  return w;
}

export function SeamPage(props: Props) {
  const page = placeOf(props, "seam");
  const { obs } = props.model;
  if (page === null || obs === null) return null;
  const told = seamOf(obs);
  return (
    <StoryPage {...props} at="seam" slot={told.slot} picture={told.picture} foot={<Go k="on" will={{ blood: obs.blood + page.mends }}>{SEAM.on}</Go>}>
      <h1>{SEAM.after[obs.act] ?? ""}</h1>
      {told.says.map((line) => <p key={line}>{line}</p>)}
      {page.mends > 0 && <b className="hf-good hf-mends">{SEAM.mends(page.mends)}</b>}
    </StoryPage>
  );
}
export { bodyOf, days };
