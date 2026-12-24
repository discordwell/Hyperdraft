// The pages between the fights, on the front of the piano (front.tsx). Each draws `observe(s).page` and sends the run's own keys; a key of
// the piano whose act can't be done now lies pressed down.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { sendOf } from "../../../packages/shell/src/app/store.ts";
import type { MapFacts, Size } from "../../../packages/shell/src/game.ts";
import { AgainButton, ChooseButton } from "../../../packages/shell/src/ui/Again.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { ListSizes } from "../../../packages/shell/src/ui/CardList.tsx";
import { wideDrawer } from "../../../packages/shell/src/ui/Drawer.tsx";
import { wiki } from "../../../packages/shell/src/wiki/store.ts";
import { BeatBy, EndLine, LastRuns } from "../../../packages/shell/src/ui/Past.tsx";
import { RunMap } from "../../../packages/shell/src/ui/RunMap.tsx";
import { TAKE_OUT, TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { Page as RunPage } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { MORNING, book } from "../content/index.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { EVENTS } from "../content/events.ts";
import { BOARD, KEYS, RESTS, floorOf, onFloor } from "../content/says.ts";
import { ENDINGS, PICKS, SHUT, STOPS, WAY, words } from "../content/words.ts";
import type { Fight } from "../fight/door.ts";
import { Building, Carried, Names, Stayed, doorOf } from "./building.tsx";
import type { Model } from "./engine.ts";
import { type Item, STANDS, STANDS_PHONE, act, cutOf, pictureOf, press, seenAt } from "./front.tsx";
import { CLIMBS_MS, phoneHigh, plan } from "./house.ts";
import { Key } from "./key.tsx";
import type { Props } from "./parts.tsx";
import { INK } from "./skin.tsx";
import { PHONE_BAR } from "./phone.ts";
import { BAR_H, Bar, Behind, Copies, Minutes, Page, Pile, Price, Standing, cardKey, faceOf, floorNow, key, uidOf, useLeft } from "./parts.tsx";

/** The page the run is on, when it is the one asked for. */
type At<K> = Extract<RunPage<Mine>, { readonly at: K }>;
type Ask<K> = Extract<RunPage<Mine>, { readonly ask: K }>;
const placeOf = <K extends string>(m: Model, at: K): At<K> | null => ((p) => (p !== undefined && "at" in p && p.at === at ? (p as At<K>) : null))(m.obs?.page);
const askOf = <K extends string>(m: Model, ask: K): Ask<K> | null => ((p) => (p !== undefined && "ask" in p && p.ask === ask ? (p as Ask<K>) : null))(m.obs?.page);

// ---------------------------------------------------------------------------
// The map.

/** The act's map as the shell draws it, and what a harness reads of it. */
export function mapOf(m: Model): MapFacts | undefined {
  const o = m.obs;
  if (o === null) return undefined;
  const says = (s: (typeof o.chart.stops)[number]): string => `${STOPS[s.kind as keyof typeof STOPS].says}${s.pays === null ? "" : ` ${s.pays.cards > 0 ? " A key" : ""}${s.pays.artifact ? " and a thing to take up" : ""}${s.pays.cards > 0 ? " afterwards." : ""}`}`;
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

/** The house, and the stops on it as large as a finger. `open`: those that can be gone to now. */
function House(props: { readonly map: MapFacts; readonly act: number; readonly open: Readonly<Record<string, ReturnType<typeof key>>>; readonly w: number; readonly h: number; readonly spent: number; readonly climbs?: string | undefined }) {
  const { map, w, h } = props, phone = useForm() === "phone";
  const p = plan(map, w, h, phone), { settings } = useSnap().shell, climb = levelOf(settings.motion) === "off" ? 0 : CLIMBS_MS * speedFactor[settings.speed];
  // On a phone the house is higher than the page: it is slid to where the two stand, with the floors over them in sight.
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    let el = root.current?.parentElement ?? null;
    while (phone && el !== null && !(/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1)) el = el.parentElement;
    const at = map.stops.find((s) => s.id === map.at);
    if (phone && el !== null) el.scrollTop = p.y(at?.row ?? 0) - el.clientHeight * 0.8;
  }, [phone, map.at, h]);
  return (
    <div ref={root} style={{ position: "relative", width: w, height: h }}>
      <Building map={map} act={props.act} p={p} spent={props.spent} />
      <Stayed left={useLeft()} map={map} act={props.act} p={p} />
      <RunMap
        map={map} open={props.open} w={w} h={h} direction={WAY.runs} legend={false} here="" style={{ position: "absolute", inset: 0 }}
        drawn={{ at: p.at, size: p.sign.h, glyph: 0, look: (s, how) => doorOf(p, s, how, s.id === map.at) }}
      />
      <Carried map={map} p={p} to={props.climbs} ms={climb} />
      {!phone && <Names map={map} p={p} />}
    </div>
  );
}

export function MapPage(props: Props) {
  const { w, h } = props.box.size;
  const map = mapOf(props.model);
  const phone = useForm() === "phone";
  if (map === undefined || props.model.obs === null) return null;
  const house = (high: number) => <House map={map} act={props.model.obs!.act} open={Object.fromEntries((map.next ?? []).map((id) => [id, key(`go:${id}`)]))} w={w} h={high} spent={spentOf(props.model)} climbs={props.model.view?.climbs} />;
  if (phone) return (
    <div data-region="run" style={{ position: "absolute", inset: 0 }}>
      <div data-scrolls="" style={{ position: "absolute", top: PHONE_BAR, left: 0, right: 0, bottom: 0, overflowX: "hidden", overflowY: "auto", overscrollBehavior: "contain" }}>{house(phoneHigh(map))}</div>
      <Names map={map} p={plan(map, w, phoneHigh(map), true)} phone />
      <Bar {...props} />
      <UndoButton style={{ position: "absolute", left: 10, bottom: 6, width: 56, height: 44, minWidth: 0, padding: 0, fontSize: 11 }} />
    </div>
  );
  return (
    <div data-region="run" style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", top: BAR_H, left: 0 }}>{house(h - BAR_H)}</div>
      <Bar {...props} />
      <UndoButton style={{ position: "absolute", right: 20, bottom: 20 }} />
    </div>
  );
}

/** As wide as the drawer is within its edges (the shell's `drawerWidth`). At 620 it lost its right half, and the lift with it (12-23). */
/**
 * What the keyboard opens from every page of a run, and shuts again. The owner, 2026-12-24: "You should always have a map button that you can pull up
 * because sometimes when you're taking a card, you have to decide on the map."
 */
export const DRAWER_KEYS: Readonly<Record<string, string>> = { d: "deck", m: "map" };
/** While a drawer is open the page hears no keys of the game's: its own key shuts it here, and so does a press beside it. */
function useShuts(drawer: string): void {
  const store = useStore();
  useEffect(() => {
    const press = (e: KeyboardEvent): void => {
      if (e.repeat || e.metaKey || e.altKey || e.ctrlKey || wiki.isOpen() || DRAWER_KEYS[e.key.toLowerCase()] !== drawer) return;
      e.stopPropagation();
      store.openDrawer(null);
    };
    const beside = (e: MouseEvent): void => {
      if (wiki.isOpen() || !(e.target instanceof Element) || e.target.closest(`[data-region="drawer-${drawer}"]`) !== null) return;
      e.stopPropagation();
      store.openDrawer(null);
    };
    window.addEventListener("keydown", press, { capture: true });
    window.addEventListener("click", beside, { capture: true });
    return () => {
      window.removeEventListener("keydown", press, { capture: true });
      window.removeEventListener("click", beside, { capture: true });
    };
  }, [store, drawer]);
}
/** The whole house over the page, as on the map itself; nothing on it is gone to. */
export const MapDrawer = (props: Props) => {
  useShuts("map");
  const map = mapOf(props.model), { w, h } = wideDrawer(props.box.size);
  const phone = useForm() === "phone";
  return map === undefined || props.model.obs === null ? null : <House map={map} act={props.model.obs.act} open={{}} w={phone ? Math.floor(Math.max(360, props.box.size.w * 0.64)) - 28 : w} h={phone ? phoneHigh(map) : h} spent={spentOf(props.model)} />;
};

// ---------------------------------------------------------------------------
// What a fight or a find leaves.

/** The picture where something is offered, and how far to the right its people reach: to the raised hand of the man on the stairs, and the wave of it. */
const OFFER = { w: 1920, h: 640 }, HAND = 1062;
/** What there is beside that hand, up to where the things stand. */
export const besideHand = (size: Size, keys: "found" | "cards", phone: boolean): number => size.w - (phone ? STANDS_PHONE : STANDS) - seenAt(HAND, OFFER, pictureOf(size, phone, phone ? PHONE_BAR : BAR_H, keys));
/** How large a thing stands on the piano: as high as the picture over the board leaves it room, and as wide, with its paper (`Standing`: 380, or 300 beside one of 240 and less; on a phone 236), as `room` is. */
export const standsHigh = ({ w, h }: Size, keys: "found" | "cards", n: number, phone: boolean, room = w - (phone ? 40 : 72)): number => {
  const cut = cutOf(h, phone, keys), each = (room - (n - 1) * (phone ? 14 : 36)) / n;
  if (phone) return keys === "cards" ? cut.board - 8 - 0.03 * h : Math.min(150, h - PHONE_BAR - cut.keys - cut.board - 8, each - 242);
  return Math.min(h - BAR_H - cut.keys - cut.board - 24, each >= 300 + 392 && n === 1 ? 300 : Math.min(n === 1 && each > 240 + 392 ? each - 392 : 240, Math.max(each - 312, 0)));
};
/** `between`: keys with nothing on them among them. */
const spread = (items: readonly Item[]): readonly (Item | null)[] => items.flatMap((x, i) => (i === 0 ? [x] : [null, x]));

export function OfferPage(props: Props) {
  const page = askOf(props.model, "offer");
  if (page === null) return null;
  const { cards, artifacts, gained, gold } = page;
  const { size } = props.box, phone = useForm() === "phone";
  const high = (keys: "found" | "cards", n: number): number => standsHigh(size, keys, n, phone, besideHand(size, keys, phone));
  if (cards === null)
    return (
      <Page
        {...props} at="reward" picture="bg/offer" title={BOARD.find} keys="found" region="options"
        stands={(artifacts ?? []).map((id) => <Standing key={id} id={id} at={`artifact:${id}`} h={high("found", artifacts?.length ?? 1)} />)}
        items={[act({ at: "decline", says: KEYS.leave, moveOn: "leave" })]}
      />
    );
  return (
    <Page
      {...props} at="reward" picture="bg/offer" title={BOARD.offer} keys="cards" region="options"
      says={gold > 0 ? <Minutes n={gold} plus /> : undefined}
      {...(gained === null ? {} : { stands: <Standing id={gained} h={high("cards", 1)} /> })}
      items={((all: readonly Item[], none: Item) => (phone ? [...all, none] : [null, null, ...spread(all), none, null]))(cards.map((c, i) => cardKey({ id: c.id, level: c.level, at: `card:${c.id}`, uid: 1000 + i, zone: "reward" })), act({ at: "pass", says: KEYS.none, moveOn: "leave" }))}
    />
  );
}

// ---------------------------------------------------------------------------
// The stops.

/** The wares as they were laid out: what is bought leaves its place empty, and no other moves under the hand. */
function useLaid<T extends { readonly id: string }>(now: readonly T[]): readonly (T & { readonly gone: boolean })[] {
  const laid = useRef(now);
  if (now.some((x) => !laid.current.some((y) => y.id === x.id))) laid.current = now;
  return laid.current.map((x) => ((here) => ({ ...(here ?? x), gone: here === undefined }))(now.find((y) => y.id === x.id)));
}

/** What is left of the morning, where it is spent. */
const Left = (props: { readonly m: Model }) => <Minutes n={props.m.obs?.gold ?? 0} left size={useForm() === "phone" ? 17 : 24} />;
const shutBy = (verb: string | null): string | undefined => (verb === null ? undefined : (SHUT[verb] ?? "You can't do it now."));

export function ShopPage(props: Props) {
  const page = placeOf(props.model, "shop"), phone = useForm() === "phone";
  const cards = useLaid(page?.cards ?? []);
  const artifacts = useLaid(page?.artifacts ?? []);
  if (page === null) return null;
  const late = (open: boolean): string | undefined => (open ? undefined : shutBy("pay"));
  return (
    <Page
      {...props} at="shop" picture="bg/shop" title={STOPS.shop.name} says={<Left m={props.model} />} keys="cards"
      stands={artifacts.map((a) => <Standing key={a.id} id={a.id} at={`buy:${a.id}`} gone={a.gone} shut={late(a.open)} says={<Price n={a.price} sale={a.sale} late={!a.open} />} h={standsHigh(props.box.size, "cards", artifacts.length, phone)} />)}
      items={[
        ...(phone ? [] : [null]),
        ...cards.map((c, i) => cardKey({ id: c.id, level: c.level, at: `buy:${c.id}`, uid: 2000 + i, zone: "shop", gone: c.gone, shut: late(c.open), says: <Price n={c.price} sale={c.sale} late={!c.open} /> })),
        page.removal === null ? null : act({ at: "remove", control: TAKE_OUT.open, says: KEYS.out, lip: <Price n={page.removal.price} />, why: page.removal.open ? undefined : shutBy(page.removal.price > (props.model.obs?.gold ?? 0) ? "pay" : "remove") }),
        act({ at: "leave", says: KEYS.on, moveOn: "leave" }),
        ...(phone ? [] : [null]),
      ]}
    />
  );
}

/** How the keys lie where one is picked out: none so small that its words do not stand whole, equal ones once, the one pointed at beside them. */
const LISTED: ListSizes = { listed: { least: 176, most: 214 }, large: { least: 226, most: 290 }, tall: 304 / 226, apart: { x: 12, y: 16 }, between: 0, aside: 36 };

/** A card picked out of the deck. The way back is the run's own where it has one, and else takes back what asked for it. */
export function PickPage(props: Props) {
  const page = askOf(props.model, "pick");
  const { obs, legal } = props.model, phone = useForm() === "phone";
  if (page === null || obs === null) return null;
  return (
    <>
      <Behind pale picture={page.why === "remove" ? "bg/shop" : "bg/rest"} w={props.box.size.w} h={props.box.size.h} />
      <Bar {...props} />
      <TakeOut
        key={page.left}
        top={phone ? PHONE_BAR : BAR_H}
        zone={page.why}
        words={PICKS[page.why]}
        price={page.price > 0 ? <Minutes n={page.price} /> : null}
        wide
        onBack={() => props.send(legal.has("back") ? { kind: "act", key: key("back") } : { kind: "undo" })}
        cards={obs.deck.map((c) => ({ uid: uidOf(c.uid), copy: `${c.id}+${c.level}`, face: faceOf(c.id, c.level, uidOf(c.uid)), key: page.cards.includes(c.uid) ? key(`pick:${c.uid}`) : null, why: page.why === "upgrade" ? "It is tuned already." : null }))}
        {...(phone ? {} : { list: { sizes: LISTED, tabLeast: 0, tab: () => null } })}
        draw={({ face }, at) => <Copies n={at.n ?? 1}><Key face={at.large && page.why === "upgrade" ? { ...faceOf(face.id!, face.tier! + 1, face.uid), was: face } : face} w={at.w} h={at.h} zone={at.zone} selected={at.selected} tips sight={phone && !at.large ? at.w : undefined} /></Copies>}
      />
    </>
  );
}

type Uses = At<"event">["choices"][number]["pays"];
/** What a trade takes or gives, as a sign and how many; what that is stands under the pointer, or is said to a finger held on it: a tap is the key's it stands on. */
const SIGNS: Readonly<Record<string, { readonly glyph: string; readonly plus: 1 | -1; readonly line: string }>> = {
  heal: { glyph: "health", plus: 1, line: "So many broken rungs are whole again, his and hers. The rungs are your health." },
  hurt: { glyph: "health", plus: -1, line: "So many rungs break, the top ones of both ladders. The rungs are your health." },
  healthMax: { glyph: "ladder", plus: 1, line: "This one is not mended: the ladders are shorter from now on." },
  upgrade: { glyph: "upgrade", plus: 1, line: "Choose which. It is better for the rest of the run." },
  remove: { glyph: "remove", plus: -1, line: "Choose which. It is gone for the rest of the run." },
};
function Sign(props: { readonly use: Uses[number]; readonly glyph: string; readonly n: number; readonly line: string; readonly size: number }) {
  const tip = useTip({ title: words.words([props.use]).replace(/\.$/, ""), line: props.line }, { acts: true });
  return <span {...tip} data-sign={props.use.v} className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: Math.round(props.size * 1.3), lineHeight: 1 }}><Glyph name={props.glyph} size={Math.round(props.size * 1.35)} />{props.n > 0 ? `+${props.n}` : `\u2212${-props.n}`}</span>;
}
/** One side of a trade: signs, or the card or the thing it is about, with what that does. The minutes stand by their own sign. */
const Side = (props: { readonly of: Uses; readonly size: number }) => props.of.map((u, i) => {
  const id = String(u["id"]), n = Number(u["n"]), sign = SIGNS[u.v];
  if (u.v === "pay" || u.v === "gold") return <Minutes key={i} n={n} size={Math.round(props.size * 1.15)} pressed />;
  if (sign !== undefined) return <Sign key={i} use={u} glyph={sign.glyph} n={n * sign.plus} line={sign.line} size={props.size} />;
  const about = u.v === "gain" ? words.artifactWords(id) : u.v === "card" ? words.card(id, Number(u["up"] ?? 0)).text : null;
  return (
    <span key={i} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, textTransform: "none", letterSpacing: "normal" }}>
      {u.v === "gain" && <Art artKey={`relic/${id}`} w={72} h={72} style={{ width: props.size < 16 ? 40 : 72, height: props.size < 16 ? 40 : 72, flex: "none" }} fit="contain" />}
      <span style={{ textAlign: u.v === "gain" ? "left" : "center" }}>
        <span className="display" style={{ display: "block", fontSize: props.size, lineHeight: 1.2 }}>{words.words([u]).replace(/\.$/, "")}</span>
        {about !== null && <span data-words="rules" style={{ display: "block", fontFamily: "var(--font-body)", fontSize: props.size - 3, lineHeight: 1.25 }}>{about}</span>}
      </span>
    </span>
  );
});

/** A trade on one wide key: what it takes on a black key at its back, what it is called, and what it gives. One that can't be made lies pressed down and says why. */
function trade(p: { readonly at: string; readonly word: string; readonly span: number; readonly pays: Uses; readonly gives: ReactNode; readonly shut: string | null; readonly first?: boolean; readonly size: number }): Item {
  const why = shutBy(p.shut);
  return act({
    at: p.at, span: p.span, why, first: p.first === true,
    ...(p.pays.length === 0 ? {} : { cost: <Side of={p.pays} size={p.size + 2} /> }),
    says: <><span className="display" style={{ fontSize: Math.round(p.size * 1.5), lineHeight: 1.05 }}>{p.word}</span>{p.gives}{why !== undefined && <span className="display" style={{ fontSize: p.size, color: INK.rust, textTransform: "none" }}>{why}</span>}</>,
  });
}
/** How large a trade is said: as the page is high. */
const saidAt = (h: number): number => (h < 500 ? (h < 350 ? 13 : 14) : Math.min(24, Math.round(h * 0.0265)));

export function RestPage(props: Props) {
  const page = placeOf(props.model, "rest"), phone = useForm() === "phone";
  if (page === null || !("offers" in page)) return null;
  const size = saidAt(props.box.size.h);
  const best = page.offers.find((x) => x.open && x.mends > 0);
  const trades = page.offers.map((x) => {
    const does = book.rest?.find((r) => r.id === x.id)?.does ?? [];
    // What the last few minutes put right is what there is to put right, and no more.
    const gives = does.flatMap((u) => (u.v === "pay" ? [] : u.v === "heal" && x.mends > 0 ? [{ ...u, n: x.mends }] : [u]));
    return trade({ at: `rest:${x.id}`, word: RESTS[x.id] ?? x.id, span: 3, size, pays: does.filter((u) => u.v === "pay"), gives: <Side of={gives} size={size} />, shut: x.shut, first: x === best });
  });
  return <Page {...props} at="rest" picture="bg/rest" title={STOPS.rest.name} says={<Left m={props.model} />} keys="trades" items={(phone ? (all: readonly Item[]) => all : spread)([...trades, act({ at: "leave", says: KEYS.on, moveOn: "leave", first: best === undefined })])} />;
}

export function EventPage(props: Props) {
  const page = placeOf(props.model, "event"), phone = useForm() === "phone";
  const story = page === null ? undefined : EVENTS[page.id];
  if (page === null || story === undefined) return null;
  const [span, size] = [page.choices.length > 2 ? 3 : 4, saidAt(props.box.size.h)];
  return (
    <Page
      {...props} at="event" picture={`stop/${page.id}`} title={words.name(page.id)} says={story.says} keys="trades" region="choices"
      items={(phone ? (all: readonly Item[]) => all : spread)([...page.choices.map((c) => trade({ at: `choose:${c.id}`, word: story.named[c.id] ?? c.id, span, size, pays: c.pays, gives: <Side of={c.gives} size={size} />, shut: c.shut })), act({ at: "leave", says: KEYS.walk, moveOn: "leave" })])}
    />
  );
}

/** Between two acts, once the Book has more than one. */
export const SeamPage = (props: Props) => <Page {...props} at="seam" picture="bg/seam" title={WAY.seam} items={[act({ at: "on", says: KEYS.on, moveOn: "leave", first: true })]} />;

// ---------------------------------------------------------------------------
// The end, and what a drawer holds.

/** Where it stays, or how far up it is. The one gold key goes up again. */
export function EndPage(props: Props) {
  const store = useStore();
  const page = placeOf(props.model, "end"), phone = useForm() === "phone";
  const { obs } = props.model;
  if (page === null || obs === null) return null;
  const difficulty = store.currentSession()?.runKept()?.difficulty ?? store.lastDifficulty;
  const send = sendOf(store);
  const floor = floorNow(obs);
  return (
    <Page
      {...props} bare at="ending" picture={page.won ? "bg/won" : "bg/lost"} keys="end" title={page.won ? ENDINGS.won : ENDINGS.lost}
      says={<span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: phone ? "0 8px" : "2px 12px", fontSize: phone ? 17 : 28 }}>{onFloor(floor)}{store.ended()?.by != null && <span aria-hidden="true">·</span>}<BeatBy size={phone ? 22 : 32} style={{ fontFamily: "inherit", fontSize: phone ? 17 : 28, letterSpacing: "normal", textTransform: "none" }} /><EndLine style={{ flexBasis: "100%", fontSize: phone ? 14 : 20 }} /></span>}
      items={[
        { id: "again", span: 2, first: true, says: <><span style={{ fontSize: phone ? 19 : 26 }}>{KEYS.again}</span><span>{difficulty}</span></>, button: (on, held) => <AgainButton key="again" label={KEYS.again} difficulty={difficulty} send={send} {...on}>{held}</AgainButton> },
        { id: "choose-run", span: 2, says: null, button: (on) => <ChooseButton key="choose-run" send={send} className={`${on.className} pid-plain`} style={on.style} /> },
        press({ control: "to-title", tip: { title: "Title", line: "Back to the title." }, says: "Title", go: () => send({ kind: "title" }), moveOn: "title" }),
      ]}
    >
      <LastRuns named style={{ position: "absolute", left: phone ? 10 : 24, top: phone ? 8 : 20, padding: phone ? "0 8px" : "6px 12px", borderRadius: 6, background: INK.lacquer, color: INK.ivory, fontSize: 16 }} />
    </Page>
  );
}

export const DeckDrawer = (props: Props) => {
  useShuts("deck");
  return <Pile cards={props.model.obs?.deck ?? []} zone="deck" />;
};
/** A pile of the fight, in no order. */
export const pileOf = (which: "draw" | "gone") => (props: Props) => {
  const f = props.model.view?.moment?.fight as Fight | undefined;
  return f === undefined ? null : <Pile cards={f.cards.filter((c) => f[which].includes(c.uid))} zone={which} />;
};
