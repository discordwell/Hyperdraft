// The pages between the fights. Each draws `observe(s).page` and sends the run's own keys; a control whose key can't be
// sent now is drawn and can't be pressed. A lead replaces them one at a time.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { IntroDrawn, MapFacts } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { EndingParts } from "../../../packages/shell/src/app/Ending.tsx";
import { Title } from "../../../packages/shell/src/app/Title.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { fullDrawer } from "../../../packages/shell/src/ui/Drawer.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { TAKE_OUT, TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { Page as RunPage } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { EVENTS } from "../content/events.ts";
import { CITIES, DAYS, HOURS, cityOf, moreOf } from "../content/cities.ts";
import { ENDINGS, FIRST_RIDE, GROUP_NAMES, MENTOR, PICKS, RARITIES, RESTS, SHUT, STOPS, TAG, WAY, postOf, words } from "../content/words.ts";
import { PARTNER } from "../content/who.ts";
import { CARDS } from "../fight/cards.ts";
import { GROUPS, PEOPLE } from "../fight/people.ts";
import type { Fight } from "../fight/door.ts";
import { CityPlan } from "./city.tsx";
import { BusWindow, FIRST_DAY, Him, Room, Tag } from "./figure/index.tsx";
import type { Model } from "./engine.ts";
import type { Props } from "./parts.tsx";
import { Bar, Behind, CardButton, GoOn, Gold, Page, Pile, barOf, faceOf, key, looksOf, thingOf, uidOf } from "./parts.tsx";

/** The page the run is on, when it is the one asked for. */
type At<K> = Extract<RunPage<Mine>, { readonly at: K }>;
type Ask<K> = Extract<RunPage<Mine>, { readonly ask: K }>;
const placeOf = <K extends string>(m: Model, at: K): At<K> | null => ((p) => (p !== undefined && "at" in p && p.at === at ? (p as At<K>) : null))(m.obs?.page);
const askOf = <K extends string>(m: Model, ask: K): Ask<K> | null => ((p) => (p !== undefined && "ask" in p && p.ask === ask ? (p as Ask<K>) : null))(m.obs?.page);

// ---------------------------------------------------------------------------
// Before a run, and the map.

/** How much of the first page and of the last is his room: the rest is for what can be pressed. */
const ROOM = 0.6;
/** The first page: his room, a Saturday at seven in the morning, and one mower outside. */
export function TitlePage({ box: { size: { w, h } } }: Props) {
  // On a phone the shell's title is two columns, its name and what can be pressed.
  const phone = useForm() === "phone", room = phone ? Math.min(w * 0.34, w - 540) : w * ROOM;
  return (
    <>
      <Room at="7:00" w={room} h={h} him={FIRST_DAY} mows={[]} phone={phone} />
      <div style={{ position: "absolute", left: room, right: 0, top: 0, bottom: 0, background: "var(--ground)" }}><Title /></div>
    </>
  );
}

/** The first screen of a run: the same morning, and what it means, over the whole page. */
export function FirstMorning({ screen, box: { size: { w, h } }, skip, dots, go }: IntroDrawn) {
  const phone = h < 500, foot = phone ? 128 : 190;
  return (
    <div style={{ position: "absolute", inset: 0, background: "var(--ground)" }}>
      <Room at="7:00" w={w} h={h - foot} him={FIRST_DAY} mows={[]} phone={phone} />
      <div data-region="intro-foot" className="row" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: foot, boxSizing: "border-box", padding: phone ? "0 12px" : "0 40px", alignItems: "center", justifyContent: "space-between", gap: phone ? 12 : 40, flexWrap: "nowrap" }}>
        <span style={{ flex: "none" }}>{skip}</span>
        <div className="col" style={{ flex: "0 1 820px", gap: phone ? 4 : 10, alignItems: "center" }}>
          {screen.lines.map((x) => ((text) => <p key={text} data-words="story" style={{ margin: 0, textAlign: "center", fontSize: phone ? 14 : 20, lineHeight: 1.25 }}>{text}</p>)(typeof x === "string" ? x : x.text))}
          {dots}
        </div>
        <span style={{ flex: "none" }}>{go}</span>
      </div>
    </div>
  );
}

/** The act's map as the shell draws it, and what a harness reads of it. */
export function mapOf(m: Model): MapFacts | undefined {
  const o = m.obs;
  if (o === null) return undefined;
  const whoIn = (group: string): string => (GROUPS[group]?.foes ?? []).map((id) => PEOPLE[id]!.name).join(", ");
  const says = (s: (typeof o.chart.stops)[number]): string => `${s.kind === "boss" ? `${whoIn(o.chart.boss)}.` : s.group !== undefined ? `${GROUP_NAMES[s.group]}. ${whoIn(s.group)}.` : STOPS[s.kind as keyof typeof STOPS].says}${moreOf(s)?.bus === true ? ` The night bus is outside: ${PARTNER} fights beside you.` : ""}${s.pays === null ? "" : ` Pays $${s.pays.gold.join(" to $")}${s.pays.cards > 0 ? " and a card" : ""}.`}`;
  return {
    at: o.chart.at,
    kinds: Object.fromEntries(Object.entries(STOPS).map(([k, s]) => [k, s.name])),
    paths: o.chart.stops.flatMap((s) => s.next.map((n) => [s.id, n] as const)),
    next: o.chart.stops.filter((s) => s.open).map((s) => s.id),
    stops: o.chart.stops.map((s) => ({ id: s.id, kind: s.kind, row: s.row, col: s.col, says: says(s),  ...(s.been === "ahead" ? {} : { been: s.been }), ...(s.pays === null ? {} : { pays: { gold: s.pays.gold[1], relic: s.pays.artifact, card: s.pays.cards > 0, takes: [] } }) })),
  };
}

/** Where he stands large beside the plan, with the way to the mirror. */
type Signs = Parameters<typeof CityPlan>[0]["signs"];
/** What stands at each stop: its hour, and who or what it is. */
const signsOf = (o: NonNullable<Model["obs"]>): Signs => (id) => {
  const s = o.chart.stops.find((x) => x.id === id)!, group = s.kind === "boss" ? o.chart.boss : s.group;
  return { hour: HOURS[o.act - 1]?.[s.row] ?? "", what: group === undefined ? STOPS[s.kind as keyof typeof STOPS].name : (GROUP_NAMES[group] ?? ""), bus: moreOf(s)?.bus === true };
};
const cityName = (id: string): string => CITIES[id]?.name ?? "";
const BESIDE = { desk: 176, phone: 92 } as const;

export function MapPage(props: Props) {
  const { model: m, box: { size: { w, h } } } = props, phone = useForm() === "phone", side = BESIDE[phone ? "phone" : "desk"];
  const map = mapOf(m), him = looksOf(m);
  if (map === undefined || m.obs === null || him === null) return null;
  const city = cityOf(m.obs.chart);
  return (
    <div data-region="run" style={{ position: "absolute", inset: 0, background: "var(--ground)" }}>
      <div style={{ position: "absolute", left: side, top: barOf(phone) }}>
        <CityPlan map={map} city={city} open={Object.fromEntries((map.next ?? []).map((id) => [id, key(`go:${id}`)]))} w={w - side} h={h - barOf(phone)} him={him} signs={signsOf(m.obs)} />
      </div>
      <Bar {...props} />
      <h1 className="display" style={{ position: "absolute", left: 0, width: side, top: barOf(phone) + (phone ? 6 : 16), margin: 0, padding: "0 8px", boxSizing: "border-box", textAlign: "center", fontSize: Math.min(phone ? 15 : 24, (side - 16) / (0.78 * Math.max(...cityName(city).split(/\s/).map((x) => x.length)))), lineHeight: 1.1, textWrap: "balance" }}>{cityName(city)}</h1>
      {!phone && <p data-words="story" style={{ position: "absolute", left: 0, width: side, top: barOf(phone) + 84, margin: 0, padding: "0 12px", boxSizing: "border-box", textAlign: "center", fontSize: 16, lineHeight: 1.25 }}>{DAYS[m.obs.act - 1]} in the calendar of {PEOPLE[GROUPS[m.obs.chart.boss]?.foes[0] ?? ""]?.name}.<br /><br />{CITIES[city]?.sight}</p>}
      <div className="col" style={{ position: "absolute", left: 0, width: side, bottom: phone ? 8 : 20, alignItems: "center", gap: phone ? 4 : 12 }}>
        <ActionButton actionKey="dress" control="dress" style={{ padding: phone ? 4 : 10, width: side - (phone ? 10 : 24), display: "flex", flexDirection: "column", alignItems: "center", gap: phone ? 2 : 8, textTransform: "none", fontSize: phone ? 13 : 16 }}>
          <Him {...him} h={phone ? 130 : 230} />
          {m.obs.own.bag.length === 0 ? "Look at yourself" : `Change (${m.obs.own.bag.length} in your bag)`}
        </ActionButton>
        <UndoButton />
      </div>
    </div>
  );
}

export const MapDrawer = (props: Props) => ((map, him, o) => (map === undefined || him === null || o === null ? null : <CityPlan map={map} city={cityOf(o.chart)} open={{}} {...fullDrawer(props.box.size, false)} him={him} signs={signsOf(o)} />))(mapOf(props.model), looksOf(props.model), props.model.obs);

// ---------------------------------------------------------------------------
// What a fight or a find leaves.

export function OfferPage(props: Props) {
  const page = askOf(props.model, "offer");
  if (page === null) return null;
  const { cards, artifacts, gold } = page, signed = props.model.obs?.own.signed ?? [], last = PEOPLE[signed.at(-1) ?? ""];
  return (
    <Page
      {...props} region="reward" picture="bg/offer" title={cards === null ? "Before you go out" : "Applications"}
      says={cards === null ? "Take one thing to wear." : <>{last !== undefined && <span style={{ display: "block", marginBottom: 6 }}><b>{last.name}:</b> &ldquo;{postOf(signed)}&rdquo;</span>}<span className="row" style={{ gap: 18, justifyContent: "center", alignItems: "center" }}><span>They lie on the empty desk. Take one on.</span>{gold > 0 && <Gold n={`+$${gold}`} />}</span></>}
    >
      {cards !== null && (
        <>
          <div className="row" data-region="options" style={{ gap: 24, justifyContent: "center" }}>{cards.map((c, i) => <span key={c.id} className="col" style={{ alignItems: "center", gap: 8 }}><CardButton id={c.id} level={c.level} at={`card:${c.id}`} uid={1000 + i} zone="reward" /><Rung id={c.id} /></span>)}</div>
          <GoOn at="pass" word="NONE OF THEM" />
        </>
      )}
      {artifacts !== null && (
        <>
          <Things ids={artifacts.map((id) => ({ id }))} at="artifact" />
          <GoOn at="decline" word="LEAVE IT" />
        </>
      )}
    </Page>
  );
}

/** What a card is, in the owner's three words. */
const Rung = (props: { readonly id: string }) => <span style={{ fontSize: 16 }}>{RARITIES[CARDS[props.id]!.rarity]}</span>;

/** `gone`: it was bought, and its place stands empty. */
function Things(props: { readonly ids: readonly { readonly id: string; readonly price?: number; readonly sale?: boolean; readonly gone?: boolean }[]; readonly at: string }) {
  const w = offerWidth(props.ids.length);
  return (
    <div className="row" style={{ gap: 18, justifyContent: "center" }}>
      {props.ids.map(({ id, price, sale, gone }) => (
        <span key={id} className="col" style={{ alignItems: "center", gap: 8, width: w, visibility: gone ? "hidden" : undefined }}>
          <ThingOffer thing={thingOf(id)} actionKey={key(`${props.at}:${id}`)} width={w} take={{ title: words.name(id), line: words.artifactWords(id) }} style={{ width: "100%", flex: "none" }} />
          {price !== undefined && <Price n={price} sale={sale === true} />}
        </span>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// The stops.

const Price = (props: { readonly n: number; readonly sale: boolean }) => <span style={{ color: props.sale ? "var(--focus)" : undefined }}><Gold n={props.sale ? `$${props.n}, half price` : props.n} /></span>;

/** The wares as they were laid out: what is bought leaves its place empty, and no other moves under the hand. */
function useLaid<T extends { readonly id: string }>(now: readonly T[]): readonly (T & { readonly gone: boolean })[] {
  const laid = useRef(now);
  if (now.some((x) => !laid.current.some((y) => y.id === x.id))) laid.current = now;
  return laid.current.map((x) => ((here) => ({ ...(here ?? x), gone: here === undefined }))(now.find((y) => y.id === x.id)));
}

export function ShopPage(props: Props) {
  const page = placeOf(props.model, "shop"), phone = useForm() === "phone";
  const cards = useLaid(page?.cards ?? []);
  const artifacts = useLaid(page?.artifacts ?? []);
  if (page === null) return null;
  return (
    <Page {...props} region="shop" picture="bg/shop" title={STOPS.shop.name}>
      <div className="row" style={{ gap: phone ? 10 : 24, flexWrap: phone ? "nowrap" : undefined, justifyContent: "center", alignItems: "flex-start" }}>
        {cards.map((c, i) => <span key={c.id} className="col" style={{ alignItems: "center", gap: phone ? 2 : 8, visibility: c.gone ? "hidden" : undefined }}><CardButton id={c.id} level={c.level} at={`buy:${c.id}`} uid={2000 + i} zone="shop" /><Rung id={c.id} /><Price n={c.price} sale={c.sale} /></span>)}
        {artifacts.length > 0 && <Things ids={artifacts} at="buy" />}
      </div>
      <div className="row" style={{ gap: 16, justifyContent: "center" }}>
        {page.removal !== null && <ActionButton actionKey="remove" reason="You don't have the money." control={TAKE_OUT.open} style={{ minHeight: 52 }}><span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}><Glyph name="fire" size={22} />SEND ONE HOME FOR GOOD <Gold n={page.removal.price} /></span></ActionButton>}
        <GoOn at="leave" word="GO ON" />
      </div>
    </Page>
  );
}

/** A card picked out of the deck. The way back is the run's own where it has one, and else takes back what asked for it. */
export function PickPage(props: Props) {
  const page = askOf(props.model, "pick"), phone = useForm() === "phone";
  const { obs, legal } = props.model;
  if (page === null || obs === null) return null;
  return (
    <>
      <Behind picture="bg/shop" w={props.box.size.w} h={props.box.size.h} />
      <Bar {...props} />
      <TakeOut
        key={page.left}
        top={barOf(phone)}
        zone={page.why}
        words={PICKS[page.why]}
        price={page.price > 0 ? <Gold n={page.price} /> : null}
        onBack={() => props.send(legal.has("back") ? { kind: "act", key: key("back") } : { kind: "undo" })}
        cards={obs.deck.map((c) => ({ uid: uidOf(c.uid), face: faceOf(c.id, c.level, uidOf(c.uid)), ...(page.cards.includes(c.uid) ? { key: key(`pick:${c.uid}`), ...(page.why === "upgrade" ? { becomes: faceOf(c.id, c.level + 1, uidOf(c.uid)) } : {}) } : { key: null, why: page.why === "upgrade" ? "It can't be promoted again." : null }) }))}
      />
    </>
  );
}

/** A thing to choose: what it is called, and under it what it does. `shut`: the verb of it that can't be done now. */
function Choice(props: { readonly at: string; readonly word: string; readonly shut: string | null; readonly children: ReactNode }) {
  return (
    <ActionButton actionKey={props.at} reason={props.shut === null ? undefined : (SHUT[props.shut] ?? "You can't do it now.")} style={{ width: 380, minHeight: 150, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", gap: 14, padding: 20, textTransform: "none", whiteSpace: "normal" }}>
      <span className="display" style={{ fontSize: "var(--fs-xl)" }}>{props.word}</span>
      {props.children}
    </ActionButton>
  );
}

export function RestPage(props: Props) {
  const page = placeOf(props.model, "rest");
  if (page === null) return null;
  return (
    <Page {...props} region="rest" picture="bg/rest" title={STOPS.rest.name}>
      <div className="row" style={{ gap: 18, justifyContent: "center", alignItems: "stretch" }}>
        {page.offers.map((x) => <Choice key={x.id} at={`rest:${x.id}`} word={RESTS[x.id] ?? x.id} shut={x.shut}><span data-words="rules">{x.words}</span>{x.mends > 0 && <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "var(--fs-title)" }}><Glyph name="health" size={34} />+{x.mends}</span>}</Choice>)}
      </div>
      <GoOn at="leave" word="GO ON" />
    </Page>
  );
}

type Uses = At<"event">["choices"][number]["pays"];
/** One side of a trade in its words, with the card or the artifact it is about under them. */
const Side = (props: { readonly of: Uses }) => props.of.map((u, i) => {
  const id = String(u["id"]);
  return (
    <span key={i} className="col" style={{ alignItems: "center", gap: 8, flex: 1 }}>
      <span style={{ fontSize: "var(--fs-lg)" }}>{words.words([u])}</span>
      {u.v === "card" && <Card face={faceOf(id, Number(u["up"] ?? 0), 3000 + i)} w={122} h={170} zone="event" tips kindWord={false} />}
      {u.v === "piece" && <><Art artKey={`relic/${id}`} w={96} h={96} style={{ width: 96, height: 96 }} fit="contain" /><span data-words="rules">{words.artifactWords(id)}</span></>}
    </span>
  );
});

export function EventPage(props: Props) {
  const page = placeOf(props.model, "event"), phone = useForm() === "phone";
  const story = page === null ? undefined : EVENTS[page.id];
  if (page === null || story === undefined) return null;
  const wide = phone ? 130 : 200, picture = <Art artKey={`stop/${page.id}`} w={wide} h={wide} style={{ width: wide, height: wide, flex: "none", borderRadius: "var(--radius)" }} />;
  return (
    <Page {...props} region="event" picture="bg/event" title={words.name(page.id)} says={story.says}>
      {!phone && picture}
      <div data-region="choices" className="row" style={{ gap: 18, justifyContent: "center", alignItems: "stretch", flexWrap: phone ? "nowrap" : undefined }}>
        {phone && picture}
        {page.choices.map((c) => <Choice key={c.id} at={`choose:${c.id}`} word={story.named[c.id] ?? c.id} shut={c.shut}><span className="row" style={{ alignSelf: "stretch", alignItems: "flex-start", gap: 16, flexWrap: "nowrap" }}><Side of={c.pays} /><Side of={c.gives} /></span></Choice>)}
      </div>
      <GoOn at="leave" word="GET OUT" />
    </Page>
  );
}

/** Between two cities: the bus at night, and he in its window. */
export function SeamPage(props: Props) {
  const page = placeOf(props.model, "seam"), him = looksOf(props.model), phone = useForm() === "phone";
  if (page === null || him === null) return null;
  const high = phone ? 170 : 380;
  return (
    <Page {...props} region="seam" picture="bg/seam" title={WAY.seam} says={props.model.obs?.act === 1 ? <>{MENTOR}<br />{FIRST_RIDE}</> : MENTOR}>
      <BusWindow w={high * 1.9} h={high} him={him} />
      {page.mends > 0 && <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "var(--fs-xl)" }}><Glyph name="health" size={28} />You sleep: +{page.mends} patience</span>}
      <GoOn at="on" word="GO ON" />
    </Page>
  );
}

// ---------------------------------------------------------------------------
// The end, and what a drawer holds.

export function EndPage(props: Props) {
  const { model: m, box: { size: { w, h } } } = props, phone = useForm() === "phone";
  const page = placeOf(m, "end"), him = looksOf(m);
  if (page === null || m.obs === null || him === null) return null;
  const end = ENDINGS[page.won ? "won" : "lost"];
  // The run's rules tell of every fight won but the last, so whoever was in the last building is told here.
  const mows = page.won ? [...m.obs.own.signed, ...(GROUPS[m.obs.chart.boss]?.foes ?? [])].reverse() : [];
  const story = { margin: 0, textAlign: "center", fontSize: phone ? 14 : "var(--fs-lg)" } as const;
  return (
    <div data-region="ending" style={{ position: "absolute", inset: 0 }}>
      <Room at={page.won ? "11:40" : "5:00"} w={w * ROOM} h={h} him={him} mows={mows} phone={phone} />
      <div className="col" style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: w * (1 - ROOM), boxSizing: "border-box", padding: phone ? "50px 8px 8px" : 24, alignItems: "center", justifyContent: "center", gap: phone ? 4 : 12, background: "var(--ground)", overflowY: "auto" }}>
        {page.won && <PickedUp h={h * (phone ? 0.3 : 0.42)} beside={phone} from={{ x: -w * 0.2, y: h * 0.4 }} style={story} />}
        <p data-words="story" style={story}>{end.says}</p>
        <EndingParts title={end.title} />
      </div>
    </div>
  );
}

/** How long the last picture stands before she picks up the tag, and how long that takes, ms. */
const LOOKS = 1800, PICKS_UP = 700;
/**
 * She picks the tag up from the night table, and the old photograph is as large as the man in the bed beside it: the one
 * place where both are seen (letter 692). Its place is kept from the start, so nothing else moves. `from`: where the
 * table is, from there.
 */
function PickedUp(props: { readonly h: number; /** What they say stands beside it, where the page is low. */ readonly beside: boolean; readonly from: { readonly x: number; readonly y: number }; readonly style: CSSProperties }) {
  const [up, setUp] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setUp(true), LOOKS);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className={props.beside ? "row" : "col"} style={{ flex: "none", flexWrap: "nowrap", alignItems: "center", gap: 12 }}>
      <div style={{ flex: "none", zIndex: 1, transform: up ? undefined : `translate(${props.from.x}px, ${props.from.y}px) scale(0.24)`, transition: `transform ${PICKS_UP}ms` }}><Tag h={props.h} /></div>
      <p data-words="story" style={{ ...props.style, opacity: up ? 1 : 0, transition: `opacity 200ms ${PICKS_UP}ms` }}>{TAG.asks}<br />{TAG.says}</p>
    </div>
  );
}

export const DeckDrawer = (props: Props) => <Pile cards={props.model.obs?.deck ?? []} zone="deck" />;
/** A pile of the fight, in no order. */
export const pileOf = (which: "draw" | "gone") => (props: Props) => {
  const f = props.model.view?.moment?.fight as Fight | undefined;
  return f === undefined ? null : <Pile cards={f.cards.filter((c) => f[which].includes(c.uid))} zone={which} />;
};
