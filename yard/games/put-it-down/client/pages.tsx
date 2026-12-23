// The pages between the fights. Each draws `observe(s).page` and sends the run's own keys; a control whose key can't be
// sent now is drawn and can't be pressed. A lead replaces them one at a time.

import type { ReactNode } from "react";
import { useRef } from "react";
import type { MapFacts } from "../../../packages/shell/src/game.ts";
import { EndingParts } from "../../../packages/shell/src/app/Ending.tsx";
import { Title } from "../../../packages/shell/src/app/Title.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { RunMap } from "../../../packages/shell/src/ui/RunMap.tsx";
import { TAKE_OUT, TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { Page as RunPage } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { MORNING } from "../content/index.ts";
import { EVENTS } from "../content/events.ts";
import { ENDINGS, PICKS, RESTS, SHUT, STOPS, WAY, words } from "../content/words.ts";
import type { Fight } from "../fight/door.ts";
import { Building, plan } from "./building.tsx";
import type { Model } from "./engine.ts";
import { Key } from "./key.tsx";
import type { Props } from "./parts.tsx";
import { INK } from "./skin.tsx";
import { BAR_H, Bar, Behind, CardButton, GoOn, Minutes, Page, Pile, faceOf, key, thingOf, uidOf } from "./parts.tsx";

/** The page the run is on, when it is the one asked for. */
type At<K> = Extract<RunPage<Mine>, { readonly at: K }>;
type Ask<K> = Extract<RunPage<Mine>, { readonly ask: K }>;
const placeOf = <K extends string>(m: Model, at: K): At<K> | null => ((p) => (p !== undefined && "at" in p && p.at === at ? (p as At<K>) : null))(m.obs?.page);
const askOf = <K extends string>(m: Model, ask: K): Ask<K> | null => ((p) => (p !== undefined && "ask" in p && p.ask === ask ? (p as Ask<K>) : null))(m.obs?.page);

// ---------------------------------------------------------------------------
// Before a run, and the map.

export const TitlePage = ({ box: { size } }: Props) => <><Behind picture="bg/title" w={size.w} h={size.h} /><Title /></>;

/** The act's map as the shell draws it, and what a harness reads of it. */
export function mapOf(m: Model): MapFacts | undefined {
  const o = m.obs;
  if (o === null) return undefined;
  const says = (s: (typeof o.chart.stops)[number]): string => `${STOPS[s.kind as keyof typeof STOPS].says}${s.pays === null ? "" : ` ${s.pays.cards > 0 ? " A card" : ""}${s.pays.artifact ? " and a thing to take up" : ""}${s.pays.cards > 0 ? " afterwards." : ""}`}`;
  return {
    at: o.chart.at,
    kinds: Object.fromEntries(Object.entries(STOPS).map(([k, s]) => [k, s.name])),
    paths: o.chart.stops.flatMap((s) => s.next.map((n) => [s.id, n] as const)),
    next: o.chart.stops.filter((s) => s.open).map((s) => s.id),
    stops: o.chart.stops.map((s) => ({ id: s.id, kind: s.kind, row: s.row, col: s.col, says: says(s), ...(s.been === "ahead" ? {} : { been: s.been }), ...(s.pays === null ? {} : { pays: { gold: s.pays.gold[1], relic: s.pays.artifact, card: s.pays.cards > 0, takes: [] } }) })),
  };
}

/** How much of the morning is gone, from 0 to 1. */
const spentOf = (m: Model): number => 1 - (m.obs?.gold ?? MORNING) / MORNING;

/** The building, and the stops on it as large as a finger. `open`: those that can be gone to now. */
function House(props: { readonly map: MapFacts; readonly act: number; readonly open: Readonly<Record<string, ReturnType<typeof key>>>; readonly w: number; readonly h: number; readonly spent: number }) {
  const { map, w, h } = props;
  const p = plan(map, w, h);
  const size = Math.min(52, Math.max(40, Math.round(p.tall * 0.78)));
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Building map={map} act={props.act} w={w} h={h} spent={props.spent} />
      <RunMap
        map={map} open={props.open} w={w} h={h} direction={WAY.runs} legend={false} style={{ position: "absolute", inset: 0 }}
        drawn={{ at: p.at, size, glyph: 0.62, look: (s, how) => ({ background: how.open ? INK.ochre : s.been === undefined ? INK.lacquer : INK.shade, color: how.open ? INK.lacquer : INK.ivory, border: `2px solid ${how.open ? INK.ivory : INK.bone}`, borderRadius: "8px 8px 2px 2px", opacity: s.been === "passed" ? 0.45 : 1 }) }}
      />
    </div>
  );
}

export function MapPage(props: Props) {
  const { w, h } = props.box.size;
  const map = mapOf(props.model);
  if (map === undefined || props.model.obs === null) return null;
  return (
    <div data-region="run" style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", top: BAR_H, left: 0 }}><House map={map} act={props.model.obs.act} open={Object.fromEntries((map.next ?? []).map((id) => [id, key(`go:${id}`)]))} w={w} h={h - BAR_H} spent={spentOf(props.model)} /></div>
      <Bar {...props} />
      <UndoButton style={{ position: "absolute", right: 20, bottom: 20 }} />
    </div>
  );
}

export const MapDrawer = (props: Props) => ((map) => map === undefined || props.model.obs === null ? null : <House map={map} act={props.model.obs.act} open={{}} w={620} h={Math.max(480, props.box.size.h - 140)} spent={spentOf(props.model)} />)(mapOf(props.model));

// ---------------------------------------------------------------------------
// What a fight or a find leaves.

export function OfferPage(props: Props) {
  const page = askOf(props.model, "offer");
  if (page === null) return null;
  const { cards, artifacts, gained, gold } = page;
  return (
    <Page {...props} region="reward" picture="bg/offer" title={cards === null ? "Take one" : "Take a card"} says={gold === 0 && gained === null ? undefined : <span className="row" style={{ gap: 18, justifyContent: "center" }}>{gold > 0 && <Minutes n={`+${gold}`} />}{gained !== null && <span>{words.name(gained)}: {words.artifactWords(gained)}</span>}</span>}>
      {cards !== null && (
        <>
          <div className="row" data-region="options" style={{ gap: 24, justifyContent: "center" }}>{cards.map((c, i) => <CardButton key={c.id} id={c.id} level={c.level} at={`card:${c.id}`} uid={1000 + i} zone="reward" />)}</div>
          <GoOn at="pass" word="NONE" />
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

const Price = (props: { readonly n: number; readonly sale: boolean }) => <span style={{ color: props.sale ? "var(--focus)" : undefined }}><Minutes n={props.sale ? `${props.n}, half price` : props.n} /></span>;

/** The wares as they were laid out: what is bought leaves its place empty, and no other moves under the hand. */
function useLaid<T extends { readonly id: string }>(now: readonly T[]): readonly (T & { readonly gone: boolean })[] {
  const laid = useRef(now);
  if (now.some((x) => !laid.current.some((y) => y.id === x.id))) laid.current = now;
  return laid.current.map((x) => ((here) => ({ ...(here ?? x), gone: here === undefined }))(now.find((y) => y.id === x.id)));
}

export function ShopPage(props: Props) {
  const page = placeOf(props.model, "shop");
  const cards = useLaid(page?.cards ?? []);
  const artifacts = useLaid(page?.artifacts ?? []);
  if (page === null) return null;
  return (
    <Page {...props} region="shop" picture="bg/shop" title={STOPS.shop.name}>
      <div className="row" style={{ gap: 24, justifyContent: "center", alignItems: "flex-start" }}>
        {cards.map((c, i) => <span key={c.id} className="col" style={{ alignItems: "center", gap: 8, visibility: c.gone ? "hidden" : undefined }}><CardButton id={c.id} level={c.level} at={`buy:${c.id}`} uid={2000 + i} zone="shop" /><Price n={c.price} sale={c.sale} /></span>)}
        <Things ids={artifacts} at="buy" />
      </div>
      <div className="row" style={{ gap: 16, justifyContent: "center" }}>
        {page.removal !== null && <ActionButton actionKey="remove" reason="There is no time for it." control={TAKE_OUT.open} style={{ minHeight: 52 }}><span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}><Glyph name="fire" size={22} />TAKE A CARD OUT <Minutes n={page.removal.price} /></span></ActionButton>}
        <GoOn at="leave" word="GO ON" />
      </div>
    </Page>
  );
}

/** A card picked out of the deck. The way back is the run's own where it has one, and else takes back what asked for it. */
export function PickPage(props: Props) {
  const page = askOf(props.model, "pick");
  const { obs, legal } = props.model;
  if (page === null || obs === null) return null;
  return (
    <>
      <Behind picture="bg/shop" w={props.box.size.w} h={props.box.size.h} />
      <Bar {...props} />
      <TakeOut
        key={page.left}
        top={BAR_H}
        zone={page.why}
        words={PICKS[page.why]}
        price={page.price > 0 ? <Minutes n={page.price} /> : null}
        onBack={() => props.send(legal.has("back") ? { kind: "act", key: key("back") } : { kind: "undo" })}
        cards={obs.deck.map((c) => ({ uid: uidOf(c.uid), copy: `${c.id}+${c.level}`, face: faceOf(c.id, c.level, uidOf(c.uid)), key: page.cards.includes(c.uid) ? key(`pick:${c.uid}`) : null, why: page.why === "upgrade" ? "It gets no better." : null }))}
        draw={({ face }, at) => <Key face={at.large && page.why === "upgrade" ? { ...faceOf(face.id!, face.tier! + 1, face.uid), was: face } : face} w={at.w} h={at.h} zone={at.zone} selected={at.selected} tips />}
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
      {u.v === "card" && <Key face={faceOf(id, Number(u["up"] ?? 0), 3000 + i)} w={150} h={210} zone="event" tips />}
      {u.v === "gain" && <><Art artKey={`relic/${id}`} w={96} h={96} style={{ width: 96, height: 96 }} fit="contain" /><span data-words="rules">{words.artifactWords(id)}</span></>}
    </span>
  );
});

export function EventPage(props: Props) {
  const page = placeOf(props.model, "event");
  const story = page === null ? undefined : EVENTS[page.id];
  if (page === null || story === undefined) return null;
  return (
    <Page {...props} region="event" picture="bg/event" title={words.name(page.id)} says={story.says}>
      <Art artKey={`stop/${page.id}`} w={200} h={200} style={{ width: 200, height: 200, borderRadius: "var(--radius)" }} />
      <div data-region="choices" className="row" style={{ gap: 18, justifyContent: "center", alignItems: "stretch" }}>
        {page.choices.map((c) => <Choice key={c.id} at={`choose:${c.id}`} word={story.named[c.id] ?? c.id} shut={c.shut}><span className="row" style={{ alignSelf: "stretch", alignItems: "flex-start", gap: 16, flexWrap: "nowrap" }}><Side of={c.pays} /><Side of={c.gives} /></span></Choice>)}
      </div>
      <GoOn at="leave" word="WALK ON" />
    </Page>
  );
}

/** Between two acts, once the Book has more than one. */
export const SeamPage = (props: Props) => <Page {...props} region="seam" picture="bg/seam" title={WAY.seam}><GoOn at="on" word="GO ON" /></Page>;

// ---------------------------------------------------------------------------
// The end, and what a drawer holds.

export function EndPage(props: Props) {
  const page = placeOf(props.model, "end");
  if (page === null || props.model.obs === null) return null;
  return (
    <Page {...props} region="ending" picture={page.won ? "bg/won" : "bg/lost"} bare>
      <EndingParts title={page.won ? ENDINGS.won : ENDINGS.lost} />
    </Page>
  );
}

export const DeckDrawer = (props: Props) => <Pile cards={props.model.obs?.deck ?? []} zone="deck" />;
/** A pile of the fight, in no order. */
export const pileOf = (which: "draw" | "gone") => (props: Props) => {
  const f = props.model.view?.moment?.fight as Fight | undefined;
  return f === undefined ? null : <Pile cards={f.cards.filter((c) => f[which].includes(c.uid))} zone={which} />;
};
