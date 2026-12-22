// The stops between fights (the T7 stops unit, round 1, 2026-12-20): a fight's reward, the Treasure, a Rest and its
// practice, and an Unknown, each drawn on one frame (`StopPage`) the cleaners' page (shop.tsx) stands on too. The run
// page routes to them (views.tsx `route`); these pages read the presented observation alone.
//
// The frame: the run bar; under it the page's body, a column that scrolls (with the shell's cue while more is below),
// its title first; and the
// foot, the controls that move the run on (SKIP, LEAVE, DONE), always in sight. On a phone held on its side every part
// is sized to the box (`stopLayout`): a few cards stand whole in the body, every control a finger's size (LN2009).
//
// Every legal action has its control on the page: the page's own, and any other the page has no place
// for, named by the engine in the foot (`othersOf`, `Foot`), so a key a module adds later is never left without one.

import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import type { Action, CardDef, CardFaceView, CardId, CardView, HubView, Observation } from "../../../packages/core/src/index.ts";
import { mechCardHead, mechCardText, relicsOffered, tierMark } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Legal, Rect, Send, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { PHONE, pressRoom } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingOffer, offerWidth, phoneOfferWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { TERM } from "../content/term-ids.ts";
import { terms } from "../wiki/terms.ts";
import { FALL } from "../mechanics/types.ts";
import { p } from "../skin/palette.ts";
import { RunBar, barHeight } from "./bar.tsx";
import { faceOf, upgradesOf } from "./cards.tsx";
import { StaysHome } from "./deck.tsx";
import { DRESS } from "./dress.tsx";
import { Pass } from "./pass.tsx";
import type { GlyphName, Model, PgFace, PgObs, Shape } from "./shape.tsx";
import { ART, THING, VALUE, pageObs, placeOf } from "./shape.tsx";

type Props = ViewProps<Shape>;

// ---- words -------------------------------------------------------------------------------------------------------------

const NAMES = game.words?.dayOffName;
/** A kind of stop's word, as the map's key says it (content/map.ts `KINDS`). */
const kindWord = (kind: string, or: string): string => game.content.map?.kinds[kind]?.word ?? or;

/**
 * Every word these pages say at rest and in their tooltips, in one place (the words unit's table may take them over).
 * Few at rest (LN2061a): a title, a price, a gain; what a thing does is its tooltip's or its own rules text.
 */
export const STOP_WORDS = {
  reward: "Reward",
  keepsake: "Keepsake",
  treasure: kindWord("treasure", "Treasure"),
  unknown: kindWord("unknown", "Unknown"),
  rest: NAMES?.rest ?? "Rest",
  practise: NAMES?.study ?? "Practise",
  skip: "SKIP",
  leave: "LEAVE",
  done: "DONE",
  back: "BACK",
  heal: (n: number) => `+${n}`,
  restTip: (n: number) => (n > 0 ? { title: `Rest: heal ${n}`, line: `Sleep in the den and get ${n} health back.` } : { title: "Rest", line: "You are at full health: a rest heals nothing." }),
  practiseLine: "Improve a card",
  practiseTip: { title: "Practise", line: "Improve one card of the gang. Each is shown beside what it becomes." },
  practiseLeft: (n: number) => (n === 1 ? "Pick a card to improve." : `Pick ${n} cards to improve.`),
  takeCard: (name: string) => ({ title: `Take ${name}`, line: "It joins the gang's deck." }),
  takeKeepsake: (name: string) => ({ title: `Take ${name}`, line: "A keepsake works for the rest of the run." }),
  skipTip: { title: "Skip", line: "Take no card, and go on." },
  leaveKeepsakes: { title: "Leave them", line: "Take no keepsake, and go on." },
  doneTip: { title: "Done", line: "Go on from the den." },
  backTip: { title: "Back", line: "Back to rest or practise: nothing is improved." },
  /** An Unknown's step after a way that asks a card, by the step (mechanics/fall/gang.ts `pendingOffers`). */
  step: { give: "Pick one to give up.", practise: "Pick a card to practise.", out: "Pick a card to leave out.", take: "Pick a card to take." } as Readonly<Record<string, string>>,
  // What a way gives is the module's words, a thing ("a card") or a sentence of its own ("they will come to the whale"):
  // said as a sentence after the price, never run into it (T7 r2's first-timer 14: "Costs 4 health; gives they will come
  // to the whale.").
  wayTip: (name: string, price: string, gives: string | undefined) => ({ title: name, line: `${price === "free" ? "Free" : `Costs ${price}`}.${gives === undefined || gives === "" ? "" : ` ${gives[0]!.toUpperCase()}${gives.slice(1)}${/[.!?]$/.test(gives) ? "" : "."}`}` }),
} as const;

// ---- the frame ------------------------------------------------------------------------------------------------------------

/** The offered card's size on the desk, and the small face of a deck, the template's (and the shell's phone bench's). */
export const CARD: Size = { w: 152, h: 212 };
export const SMALL: Size = { w: 96, h: 134 };

/** A stop page's parts in the design box. */
export type StopLayout = {
  /** The body: under the bar (or the dress's window), over the foot. It scrolls. */
  readonly body: Rect;
  /** The foot, with the controls that move the run on; null on a page with none. */
  readonly foot: Rect | null;
  readonly pad: number;
  readonly gap: number;
  /** The title row's height. */
  readonly head: number;
  /** A few cards offered side by side, each whole in the body under the title. */
  readonly card: Size;
  /** A deck's cards, many to a row. */
  readonly small: Size;
  /** The least side of a control: a finger's on a phone (`screen.phone-press-size`). */
  readonly tap: number;
};

/** The largest face a stop draws on the desk, where he reads a card for the first time: half as large again as `CARD`. */
const LARGE_H = 320;
/** The width of a page from which the desk is drawn as a wide one: its decks' faces, its keepsakes and its choices larger. */
const WIDE = 1500;
/** Whether this box is a wide desk's. */
export const isWide = (box: DesignBox): boolean => box.form !== "phone" && box.size.w >= WIDE;

const sized = (h: number): Size => ({ w: Math.round((h * CARD.w) / CARD.h), h: Math.round(h) });

/**
 * A stop page's parts in this box: the bar's height (bar.tsx), the foot where the page has controls that move on, and
 * the cards sized so a row of them stands whole in the body under its title (on a phone held on its side, 340 high at
 * the least, they are smaller than the desk's).
 */
export function stopLayout(box: DesignBox, o: Observation | null, foot: boolean): StopLayout {
  const phone = box.form === "phone";
  const pad = phone ? PHONE.edge : 24;
  const gap = phone ? PHONE.gap : 16;
  const tap = phone ? PHONE.tap : 40;
  const head = phone ? 28 : 36;
  const footH = foot ? tap + 2 * (phone ? PHONE.gap : 12) : 0;
  const bar = barHeight(box, o);
  const top = DRESS?.frame.window(box) ?? { x: 0, y: bar, w: box.size.w, h: box.size.h - bar };
  const body = { x: top.x, y: top.y, w: top.w, h: Math.max(0, top.h - footH) };
  const room = body.h - 2 * pad - head - gap;
  const card = sized(Math.max(0, Math.min(CARD.h, room)));
  const small = phone ? sized(Math.min(SMALL.h, card.h * 0.75)) : SMALL;
  return { body, foot: foot ? { x: top.x, y: body.y + body.h, w: top.w, h: footH } : null, pad, gap, head, card, small, tap };
}

/**
 * The faces of `n` things offered on this page: on a desk, the largest at which all of them stand in the body at once,
 * between the printed size and `LARGE_H`; a deck too long for that takes the printed size (a step larger on a wide
 * desk), and the body scrolls. `under`: what else the body holds beside them, in px; `each`: what stands under each
 * card; `pair`: each is two faces with an arrow between.
 */
export function facesFor(box: DesignBox, l: StopLayout, n: number, opts: { readonly under?: number; readonly each?: number; readonly pair?: boolean } = {}): Size {
  if (box.form === "phone") return l.card;
  const w = l.body.w - 2 * l.pad;
  const h = l.body.h - 2 * l.pad - l.head - l.gap - (opts.under ?? 0);
  for (let face = LARGE_H; face >= CARD.h; face -= 4) {
    const size = sized(face);
    const across = (opts.pair === true ? 2 * size.w + PAIR_ROOM : size.w) + l.gap;
    const down = face + (opts.each ?? 0) + l.gap;
    const rows = Math.ceil(n / Math.max(1, Math.floor((w + l.gap) / across)));
    if (across - l.gap <= w && rows * down - l.gap <= h) return size;
  }
  return sized(isWide(box) ? 256 : CARD.h);
}
/** A pair's arrow, its gaps and its button's edge, beside its two faces. */
const PAIR_ROOM = 44;

const at = (r: Rect) => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }) as const;

/**
 * The act's own water behind a page between fights (the lead, 2026-12-22: at 1728 by 934 these pages were a small island
 * on a flat ground): the place she has just fought in, dim, with no one in it. The picture is the stage's own flat one.
 */
function Water(props: { readonly o: Observation | null; readonly box: DesignBox; readonly top: number }) {
  if (props.o === null) return null;
  const w = props.box.size.w;
  const h = props.box.size.h - props.top;
  return (
    <div aria-hidden="true" data-region="water-behind" style={{ position: "absolute", left: 0, top: props.top, width: w, height: h, overflow: "hidden", pointerEvents: "none", opacity: 0.28 }}>
      <Art artKey={placeOf(props.o)} w={w} h={h} fit="cover" />
    </div>
  );
}

/**
 * A stop's page: the bar, the act's water, the body that scrolls (its title, what the page offers), and the foot.
 */
export function StopPage(props: { readonly m: Model; readonly box: DesignBox; readonly send: Send<Shape>; readonly region: string; readonly head: ReactNode; readonly foot: ReactNode | null; readonly children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  const o = pageObs(props.m);
  const l = stopLayout(props.box, o, props.foot !== null);
  return (
    <>
      <Water o={o} box={props.box} top={barHeight(props.box, o)} />
      <RunBar m={props.m} box={props.box} send={props.send} />
      <div data-region={props.region} className="col" style={{ ...at(l.body), gap: 0 }}>
        <div ref={list} data-scroll={props.region} className="col" style={{ flex: "1 1 auto", minHeight: 0, overflowX: "hidden", overflowY: "auto", overscrollBehavior: "contain", padding: l.pad }}>
          {/* Centred where it is short, from its top where it scrolls. */}
          <div className="col" style={{ marginBlock: "auto", alignItems: "center", gap: l.gap, width: "100%" }}>
            {props.head}
            {props.children}
          </div>
        </div>
        <ScrollMore list={list} name={props.region} />
      </div>
      {l.foot !== null && (
        <div data-region="foot" className="row" style={{ ...at(l.foot), alignItems: "center", justifyContent: props.box.form === "phone" ? "center" : "flex-end", gap: l.gap, padding: `0 ${l.pad}px`, flexWrap: "nowrap" }}>
          {props.foot}
        </div>
      )}
    </>
  );
}

/**
 * A page's title: the mark of its stop where the map has one, and its word. A title that names a thing of the game's
 * words (`thing`, a term's page) carries the term's own line as its explanation and its way to the wiki (LN496, LN2094;
 * T7 r2's looker-screen: the shop's heading showed nothing on a hover or a right click).
 */
export function Title(props: { readonly glyph?: GlyphName; readonly word: string; readonly thing?: string | undefined; readonly box: DesignBox; readonly children?: ReactNode }) {
  const phone = props.box.form === "phone";
  const look: CSSProperties = { margin: 0, display: "inline-flex", alignItems: "center", gap: 8, fontSize: phone ? "var(--fs-lg)" : "var(--fs-xl)", minHeight: phone ? 28 - 4 : 36 - 4 };
  const face = (
    <>
      {props.glyph !== undefined && <Glyph name={props.glyph} size={phone ? 22 : 28} />}
      {props.word}
    </>
  );
  return (
    <div data-region="title" className="col" style={{ alignItems: "center", gap: 2, flex: "none" }}>
      {props.thing === undefined ? (
        <h2 className="display" style={look}>
          {face}
        </h2>
      ) : (
        // On a phone the heading is an anchor a finger opens, so its box is a tap's high (LN4011), standing where it stood,
        // over the line under it, which stood over 8 px of its room (the gate's screen.phone-press-size, T7 r2: the shop's
        // heading gave a finger 39 px).
        <TitleOf page={props.thing} word={props.word} style={phone ? { ...look, ...pressRoom({ w: PHONE.tap, h: 28 - 4 }), position: "relative", zIndex: 1 } : look}>
          {face}
        </TitleOf>
      )}
      {props.children}
    </div>
  );
}

/** A title that is a thing with a page: the heading carries the term's line and its page. */
function TitleOf(props: { readonly page: string; readonly word: string; readonly style: CSSProperties; readonly children: ReactNode }) {
  const term = props.page.startsWith("t:") ? termShortOr(props.page.slice(2)) : null;
  const tip = useTip({ title: props.word, line: term ?? "" }, { page: props.page });
  return (
    <h2 {...tip} className="display" style={props.style}>
      {props.children}
    </h2>
  );
}

/** A term's line by its id, or null where the game's terms have none. */
function termShortOr(id: string): string | null {
  return terms.terms.find((t) => t.id === id)?.short ?? null;
}

// ---- the legal actions --------------------------------------------------------------------------------------------------

/** The pack's action a legal entry sends, or null for one of this client's own keys. */
export const packOf = (l: Legal<Shape>): Action | null => (l.action.t === "pack" ? l.action.action : null);

/** The first legal key whose pack action passes `is`, or null. */
export function keyWhere(legal: readonly Legal<Shape>[], is: (a: Action) => boolean): ActionKey | null {
  for (const l of legal) {
    const a = packOf(l);
    if (a !== null && is(a)) return l.key;
  }
  return null;
}

/** The settings between fights, which are the gang's own page's: no other page draws them. */
export function gangKeys(o: PgObs | null): ReadonlySet<string> {
  return new Set((o?.gang?.settings ?? []).map((s) => s.key as string));
}

/** The legal keys a page draws no control of its own for, and the gang's page does not either: each gets one in the foot. */
export function othersOf(m: Model, drawn: ReadonlySet<string>): readonly ActionKey[] {
  const gang = gangKeys(pageObs(m));
  return m.legal.map((l) => l.key).filter((k) => !drawn.has(k) && !gang.has(k));
}

/** An action's control by the engine's own name for it. */
function Named(props: { readonly k: ActionKey; readonly tap: number }) {
  const store = useStore();
  return (
    <ActionButton actionKey={props.k} style={{ minHeight: props.tap, textTransform: "none" }}>
      {store.nameOf(props.k)}
    </ActionButton>
  );
}

/** The foot's controls: each other legal action by its name, then the page's own that move on, last at the right. */
export function Foot(props: { readonly box: DesignBox; readonly children?: ReactNode; readonly others: readonly ActionKey[] }) {
  const tap = props.box.form === "phone" ? PHONE.tap : 40;
  return (
    <>
      {props.others.map((k) => (
        <Named key={k} k={k} tap={tap} />
      ))}
      {props.children}
    </>
  );
}

/** A control that moves the run on: SKIP, LEAVE, DONE, BACK, held whole in sight in the foot. */
export function MoveOn(props: { readonly k: ActionKey; readonly word: string; readonly moveOn: string; readonly tip: { readonly title: string; readonly line: string }; readonly box: DesignBox }) {
  const tip = useTip(props.tip);
  const tap = props.box.form === "phone" ? PHONE.tap : 40;
  return (
    <ActionButton actionKey={props.k} tip={tip} moveOn={props.moveOn} style={{ minHeight: tap, minWidth: 2 * tap }}>
      {props.word}
    </ActionButton>
  );
}

// ---- cards offered ----------------------------------------------------------------------------------------------------------

/** A card offered on a page: its face, the key that takes it (null: it cannot be taken now), and anything under it. */
export type Offer = { readonly face: CardFaceView; readonly uid: number; readonly key: ActionKey | null; readonly tip: { readonly title: string; readonly line: string } | null; readonly under?: ReactNode };

/**
 * Cards offered, each the button that takes it, in rows that wrap: drawn as the hand draws them, with its wiki page on
 * the button that carries its words (`useTip`'s `page`) and what it does when pointed at or held.
 */
export function Offered(props: { readonly cards: readonly Offer[]; readonly zone: string; readonly size: Size; readonly gap: number }) {
  return (
    <div className="row" data-zone={props.zone} data-glide="" style={{ justifyContent: "center", alignItems: "flex-start", gap: props.gap, flexWrap: "wrap", width: "100%" }}>
      {props.cards.map((c) => (
        <OfferedCard key={c.uid} c={c} zone={props.zone} size={props.size} />
      ))}
    </div>
  );
}

function OfferedCard(props: { readonly c: Offer; readonly zone: string; readonly size: Size }) {
  const c = props.c;
  const tip = useTip(c.tip ?? { title: c.face.name, line: "" }, { page: THING.card(c.face.card) });
  // On a phone a tap on the card opens the card's own words, never a keyword's inside it (LN4012, the slice's fixer,
  // 2026-12-20: a tap on Pumice for sale opened "Vent"); its words are read whole on its face.
  const tips = useForm() !== "phone";
  return (
    <span className="col" style={{ alignItems: "center", gap: 4 }}>
      <ActionButton actionKey={c.key} tip={c.tip === null ? undefined : tip} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
        {/* No kind word: the head says the kind (cards.tsx); a word on the face too was the template's double. */}
        <Card face={faceOf(c.face, c.uid)} w={props.size.w} h={props.size.h} zone={props.zone} tips={tips} kindWord={false} />
      </ActionButton>
      {c.under}
    </span>
  );
}

/** A card at its plain tier as the pack prints it, for a card offered by its id alone (an Unknown's "Take" step). */
export function printedView(card: string): CardFaceView | null {
  const def = game.content.cards[card as CardId] as CardDef | undefined;
  if (def === undefined) return null;
  const head = mechCardHead(game, def, 0);
  return { card: def.id, name: def.name, type: def.type, rarity: def.rarity, cost: null, ...(head === null ? {} : { head }), symbols: [], upgraded: false, tier: 0, tierMark: tierMark(game, def, 0), text: mechCardText(game, def, 0) ?? "", upgrade: null };
}

// ---- keepsakes offered --------------------------------------------------------------------------------------------------------

/** A keepsake offered: what it is, and the key that takes it. */
export type KeepsakeOffer = { readonly relic: string; readonly name: string; readonly text: string; readonly key: ActionKey | null };

/**
 * Keepsakes offered side by side, each drawn as itself (its picture, its name, what it does in its own words, seen
 * without a pointer: LN2009, LN2045), the whole of it the button that takes it. One alone is offered so too (a boss's).
 */
export function Keepsakes(props: { readonly offers: readonly KeepsakeOffer[]; readonly box: DesignBox; readonly gap: number }) {
  const phone = props.box.form === "phone";
  const n = props.offers.length;
  // On a phone the row stands whole in the box's width: each its share, at most the shell's width for a phone's offer.
  const wide = isWide(props.box);
  const w = phone ? Math.min(phoneOfferWidth(n), Math.floor((props.box.size.w - 2 * PHONE.edge - (n - 1) * props.gap) / Math.max(1, n))) : Math.round(offerWidth(n) * (wide ? 1.25 : 1));
  return (
    <div data-region="options" className="row" style={{ width: "100%", gap: props.gap, alignItems: "stretch", justifyContent: "center", flexWrap: phone ? "nowrap" : "wrap" }}>
      {props.offers.map((r) => (
        <span key={r.relic} style={{ display: "flex", flex: `0 1 ${w}px`, minWidth: 0 }}>
          <ThingOffer thing={{ picture: ART.relic(r.relic), name: r.name, text: r.text }} actionKey={r.key} width={w} {...(wide ? { picture: 220 } : {})} take={STOP_WORDS.takeKeepsake(r.name)} moveOn="relic" style={{ flex: "1 1 auto" }} />
        </span>
      ))}
    </div>
  );
}

// ---- a fight's reward, and the Treasure ------------------------------------------------------------------------------------

/** The keepsakes a reward offers, each with the key that takes it. */
function keepsakeOffers(m: Model, options: readonly { readonly relic: string; readonly name: string; readonly text: string }[]): readonly KeepsakeOffer[] {
  return options.map((r) => ({ ...r, key: keyWhere(m.legal, (a) => a.t === "takeRelic" && a.relic === r.relic) }));
}

/**
 * After a fight: one card of three to take, or none (SKIP); after a hard fight or a boss, a keepsake. A boss gives one
 * keepsake (relicPool's boss list holds one an act), which is no choice: it is drawn alone, as itself, and taken by a
 * touch like any other (LN2045's boss relic choice). A Treasure's keepsakes are the Treasure's page.
 */
export function Reward(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null || o.screen.view !== "reward") return null;
  if (o.screen.choice.choice === "prizeRelic") return <Treasure {...props} />;
  const choice = o.screen.choice;
  const card = choice.choice === "card";
  const takes = card ? choice.options.map((f) => keyWhere(m.legal, (a) => a.t === "takeCard" && a.card === f.card)) : [];
  const offers = keepsakeOffers(m, relicsOffered(choice));
  // SKIP a card, or LEAVE a keepsake where it may be left (a boss's may not).
  const on = card ? keyWhere(m.legal, (a) => a.t === "skipCard") : keyWhere(m.legal, (a) => a.t === "leaveRelic");
  const drawn = new Set<string>([...takes, ...offers.map((r) => r.key), on].flatMap((k) => (k === null ? [] : [k])));
  const others = othersOf(m, drawn);
  const l = stopLayout(props.box, o, on !== null || others.length > 0);
  const foot = on === null && others.length === 0 ? null : (
    <Foot box={props.box} others={others}>
      {on !== null && (choice.choice === "card" && choice.pass !== undefined ? <Pass k={on} pays={choice.pass} tap={l.tap} /> : card ? <MoveOn k={on} word={STOP_WORDS.skip} moveOn="skip" tip={STOP_WORDS.skipTip} box={props.box} /> : <MoveOn k={on} word={STOP_WORDS.leave} moveOn="leave" tip={STOP_WORDS.leaveKeepsakes} box={props.box} />)}
    </Foot>
  );
  return (
    <StopPage m={m} box={props.box} send={props.send} region="reward" foot={foot} head={<Title word={card ? (choice.take ?? STOP_WORDS.reward) : STOP_WORDS.keepsake} thing={card ? undefined : THING.term(TERM.keepsake)} box={props.box} />}>
      {choice.choice === "card" ? (
        <Offered zone="reward" size={facesFor(props.box, l, choice.options.length)} gap={l.gap} cards={choice.options.map((f, i) => ({ face: f, uid: 1000 + i, key: takes[i] ?? null, tip: STOP_WORDS.takeCard(f.name) }))} />
      ) : (
        <Keepsakes offers={offers} box={props.box} gap={l.gap} />
      )}
    </StopPage>
  );
}

/** The Treasure (screens.json: an old octopus den's hoard): one of its keepsakes, or none (LEAVE). */
export function Treasure(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null || o.screen.view !== "reward" || o.screen.choice.choice === "card") return null;
  const offers = keepsakeOffers(m, relicsOffered(o.screen.choice));
  const drawn = new Set<string>(offers.flatMap((r) => (r.key === null ? [] : [r.key])));
  const leave = keyWhere(m.legal, (a) => a.t === "leaveRelic");
  if (leave !== null) drawn.add(leave);
  const others = othersOf(m, drawn);
  const l = stopLayout(props.box, o, leave !== null || others.length > 0);
  const foot = leave === null && others.length === 0 ? null : <Foot box={props.box} others={others}>{leave !== null && <MoveOn k={leave} word={STOP_WORDS.leave} moveOn="leave" tip={STOP_WORDS.leaveKeepsakes} box={props.box} />}</Foot>;
  return (
    <StopPage m={m} box={props.box} send={props.send} region="treasure" foot={foot} head={<Title glyph="stop-treasure" word={STOP_WORDS.treasure} thing={THING.term(TERM.treasure)} box={props.box} />}>
      <Keepsakes offers={offers} box={props.box} gap={l.gap} />
    </StopPage>
  );
}

// ---- a Rest, and its practice -------------------------------------------------------------------------------------------------

/** A Rest's page: rest or practise while they are chosen at (the board), and the practice once chosen (core's Study). */
export function Rest(props: Props) {
  const o = pageObs(props.model);
  if (o?.screen.view === "study") return <Practise {...props} />;
  return <RestChoice {...props} />;
}

/**
 * A Rest (screens.json: a den in the slope): rest, with the health it gives back, or practise, which improves one card.
 * Each is a large control with its word and what it gives.
 */
function RestChoice(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null) return null;
  const heal = o.screen.view === "board" ? o.screen.restHeals : 0;
  const rest = keyWhere(m.legal, (a) => a.t === "offDuty" && a.what === "rest");
  const study = keyWhere(m.legal, (a) => a.t === "offDuty" && a.what === "study");
  const drawn = new Set<string>([...(rest === null ? [] : [rest]), ...(study === null ? [] : [study])]);
  const others = othersOf(m, drawn);
  const l = stopLayout(props.box, o, others.length > 0);
  // The two stand side by side, as large as the body leaves room for under the title.
  const side = Math.max(l.tap * 2, Math.min(isWide(props.box) ? 280 : 196, l.body.h - 2 * l.pad - l.head - l.gap));
  return (
    <StopPage m={m} box={props.box} send={props.send} region="rest" foot={others.length === 0 ? null : <Foot box={props.box} others={others} />} head={<Title glyph="stop-rest" word={STOP_WORDS.rest} thing={THING.term(TERM.rest)} box={props.box} />}>
      <div className="row" style={{ gap: l.gap * 2, justifyContent: "center", flexWrap: "nowrap" }}>
        {rest !== null && (
          <Choice k={rest} side={side} glyph="stop-rest" word={STOP_WORDS.rest} tip={STOP_WORDS.restTip(heal)} claim={heal > 0 ? saysAttrs({ what: "gains", of: VALUE.hp, n: heal, on: [rest] }) : {}}>
            {STOP_WORDS.heal(heal)}
          </Choice>
        )}
        {study !== null && (
          <Choice k={study} side={side} glyph="practise" word={STOP_WORDS.practise} tip={STOP_WORDS.practiseTip} claim={{}}>
            {STOP_WORDS.practiseLine}
          </Choice>
        )}
      </div>
    </StopPage>
  );
}

/** One of a Rest's two things: its mark, its word and what it gives, the whole of it the control that takes it. */
function Choice(props: { readonly k: ActionKey; readonly side: number; readonly glyph?: GlyphName; readonly word: string; readonly tip: { readonly title: string; readonly line: string }; readonly claim: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useTip(props.tip);
  const big = props.side >= 160;
  const huge = props.side >= 240;
  return (
    <ActionButton actionKey={props.k} tip={tip} moveOn={props.word.toLowerCase()} control={`rest-${props.word.toLowerCase()}`} style={{ width: props.side, height: props.side, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, padding: 8, textTransform: "none", whiteSpace: "normal" }}>
      {props.glyph !== undefined && <Glyph name={props.glyph} size={huge ? 104 : big ? 64 : 36} />}
      <span className="display" style={{ fontSize: big ? "var(--fs-xl)" : "var(--fs-lg)" }}>
        {props.word}
      </span>
      <span {...props.claim} style={{ fontSize: big ? "var(--fs-lg)" : "var(--fs-md)", minHeight: "1.2em" }}>
        {props.children}
      </span>
    </ActionButton>
  );
}

/**
 * The practice (core's Study): each card that can be improved, shown beside what it becomes before it is chosen
 * (screens.json "Rest site"), the pair the button that improves it; DONE goes on, or BACK to rest or practise while no
 * card is improved yet (StudyView.back).
 */
function Practise(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null || o.screen.view !== "study") return null;
  const s = o.screen;
  const finish = keyWhere(m.legal, (a) => a.t === "finishStudy");
  const drawn = new Set<string>(finish === null ? [] : [finish]);
  const pairs = s.upgrades.flatMap((up) => {
    const was = o.run.deck.find((c) => c.uid === up.uid);
    if (was === undefined) return [];
    const key = keyWhere(m.legal, (a) => a.t === "upgrade" && a.card === up.uid);
    if (key !== null) drawn.add(key);
    return [{ was, up, key }];
  });
  const others = othersOf(m, drawn);
  const l = stopLayout(props.box, o, true);
  const size = props.box.form === "phone" ? CARD : facesFor(props.box, l, pairs.length, { under: 24, pair: true });
  const back = s.back === true;
  const foot = (
    <Foot box={props.box} others={others}>
      {finish !== null && <MoveOn k={finish} word={back ? STOP_WORDS.back : STOP_WORDS.done} moveOn={back ? "back" : "done"} tip={back ? STOP_WORDS.backTip : STOP_WORDS.doneTip} box={props.box} />}
    </Foot>
  );
  return (
    <StopPage m={m} box={props.box} send={props.send} region="study" foot={foot} head={<Title word={STOP_WORDS.practise} thing={THING.term(TERM.practised)} box={props.box}><span>{STOP_WORDS.practiseLeft(s.left)}</span></Title>}>
      <div className="row" data-zone="study" style={{ gap: l.gap, justifyContent: "center", flexWrap: "wrap", width: "100%" }}>
        {pairs.map((p) => (
          // Each pair at the printed size or over, the page scrolling past the box: a practised card's longer name and
          // words were cut at the deck's small size (the slice's fixer, 2026-12-20, screen.clipping's 121 on this page).
          <Pair key={p.was.uid} was={p.was} up={p.up} k={p.key} size={size} />
        ))}
      </div>
    </StopPage>
  );
}

/** A card beside what practice makes it, the pair the button that improves it. */
function Pair(props: { readonly was: CardView; readonly up: CardView; readonly k: ActionKey | null; readonly size: Size }) {
  const tip = useTip({ title: `Practise ${props.was.name}`, line: props.up.text }, { page: THING.card(props.was.card) });
  const tips = useForm() !== "phone";
  return (
    <span style={{ display: "inline-flex" }}>
      <ActionButton actionKey={props.k} tip={tip} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: 4, minHeight: 0, textTransform: "none" }}>
        <Card face={faceOf(props.was, props.was.uid)} w={props.size.w} h={props.size.h} zone="study" tips={tips} kindWord={false} />
        <span aria-hidden="true" className="display">
          →
        </span>
        <StaysHome uid={props.was.uid} />
        <Card face={faceOf(props.up, -props.up.uid)} w={props.size.w} h={props.size.h} tips={tips} kindWord={false} />
      </ActionButton>
    </span>
  );
}

// ---- an Unknown ---------------------------------------------------------------------------------------------------------------

/** One of an Unknown's ways: its key, its name, what it costs and what it gives, in the module's words. */
export type Way = { readonly key: ActionKey; readonly name: string; readonly price: string; readonly gives: string | undefined };
/** A step after a way that asks a card: the card's face, and the key that picks it. */
export type StepCard = { readonly key: ActionKey; readonly face: CardFaceView; readonly uid: number; readonly name: string };

/** What an Unknown shows: its piece and scene where its ways say it, the ways, or the step a way asked for. */
export type UnknownNow = {
  readonly piece: string | null;
  readonly title: string;
  /** Its opening line, by who says it, or null where it has none in words. */
  readonly line: { readonly by: string | null; readonly text: string } | null;
  readonly ways: readonly Way[];
  readonly step: string | null;
  readonly cards: readonly StepCard[];
};

const MECH = `mech:${FALL}:`;

/** The fall's offer a hub key is (`way:a1-net:0`, `practise:12`), or null for another module's. */
const fallPayload = (key: string): string | null => (key.startsWith(MECH) ? key.slice(MECH.length) : null);

/** A speaker's name in the story's cast, or null for the narrator. */
function speaker(by: string): string | null {
  if (by === "narrator") return null;
  return story.cast.find((c) => c.id === by)?.name ?? null;
}

/**
 * The Unknown the player stands at, read from the offers the fall lists at it (mechanics/fall/gang.ts: each way is a
 * forced offer `way:<piece>:<n>`, and a way that asks a card lists the step's cards, `<step>:<uid or card>`). The
 * piece names the story's scene (bible/story.ts), its title and opening line. Null where the hub lists neither.
 */
export function unknownNow(o: Observation): UnknownNow | null {
  if (o.screen.view !== "board") return null;
  const hub: readonly HubView[] = o.screen.hub ?? [];
  const ways: Way[] = [];
  const cards: StepCard[] = [];
  let piece: string | null = null;
  let step: string | null = null;
  for (const h of hub) {
    const p = fallPayload(h.key as string);
    if (p === null) continue;
    // Core's key and the shell's are the same string, branded apart.
    const key = h.key as string as ActionKey;
    const [verb, a, b] = p.split(":");
    if (verb === "way" && a !== undefined && b !== undefined) {
      piece ??= a;
      ways.push({ key, name: h.name, price: h.price, gives: h.gives });
    } else if ((verb === "give" || verb === "practise" || verb === "out") && a !== undefined) {
      const c = o.run.deck.find((x) => x.uid === Number(a));
      if (c === undefined) continue;
      step ??= verb;
      cards.push({ key, face: c, uid: c.uid, name: h.name });
    } else if (verb === "take" && a !== undefined) {
      const f = printedView(a);
      if (f === null) continue;
      step ??= verb;
      cards.push({ key, face: f, uid: 3000 + cards.length, name: h.name });
    }
  }
  if (ways.length === 0 && cards.length === 0) return null;
  const scene = piece === null ? undefined : story.scenes.find((s) => s.key === piece);
  const opening = scene?.opening;
  const line = opening === undefined || opening.text === "" ? null : { by: speaker(opening.by), text: opening.text };
  return { piece, title: scene?.title ?? STOP_WORDS.unknown, line, ways, step, cards };
}

/**
 * Who is met at an Unknown, by its piece: the card whose picture shows them (bible/story.ts, each scene's `when`). A
 * piece with nobody drawn for it has the act's water alone.
 */
const MET: Readonly<Record<string, string>> = {
  "a1-lanterns": "lanternfish",
  "a1-net": "kit_freed",
  "a1-swarm": "kit_sparks",
  "a2-rainbows": "comb_jelly",
  "a2-left": "kit_deserter",
  "a3-warm": "vent_shrimp",
  "a3-walkers": "kit_pigs",
};

/** The cords of the ghost net: a slack mesh hung from two points, torn at one side and ragged at its foot. */
const CORDS = ((): { readonly mesh: string; readonly rope: string; readonly floats: readonly (readonly [number, number])[] } => {
  const at = (u: number, v: number): readonly [number, number] => [
    18 + 264 * u + 9 * v * Math.sin(5 * v + 2.2 * u) - 26 * v * (u - 0.5),
    16 + 30 * Math.sin(Math.PI * u) + 6 * u + v * (142 + 20 * Math.sin(6.5 * u + 0.6)),
  ];
  const point = (u: number, v: number) => at(u, v).map((n) => n.toFixed(1)).join(" ");
  const torn = (u: number, v: number) => ((u - 0.8) / 0.15) ** 2 + ((v - 0.62) / 0.24) ** 2 < 1;
  const [across, down, fine] = [11, 7, 6];
  let mesh = "";
  for (const way of [1, -1])
    for (let k = -down; k <= across + down; k++) {
      let drawing = false;
      for (let i = 0; i <= down * fine; i++) {
        const v = i / (down * fine);
        const u = (k + (way * i) / fine) / across;
        const here = u >= 0 && u <= 1 && !torn(u, v) && v < 0.88 + 0.12 * Math.sin(k * 2.4);
        if (here) mesh += `${drawing ? "L" : "M"}${point(u, v)}`;
        drawing = here;
      }
    }
  const along = Array.from({ length: 25 }, (_, i) => i / 24);
  return { mesh, rope: along.map((u, i) => `${i === 0 ? "M" : "L"}${point(u, 0)}`).join(""), floats: [0.08, 0.25, 0.42, 0.58, 0.75, 0.92].map((u) => at(u, 0)) };
})();

/** The old net the fish of The Ghost Net hang in, over their picture. */
function GhostNet() {
  return (
    <svg viewBox="0 0 300 200" preserveAspectRatio="none" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <path d={CORDS.mesh} stroke={p.ink} strokeOpacity={0.55} strokeWidth={2.6} transform="translate(0.8 1.2)" />
      <path d={CORDS.mesh} stroke={p.cream} strokeWidth={1.3} />
      <path d={CORDS.rope} stroke={p.ink} strokeOpacity={0.6} strokeWidth={5} />
      <path d={CORDS.rope} stroke={p.cream} strokeWidth={3} />
      {CORDS.floats.map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx={7} ry={4.6} fill={p.drift} stroke={p.ink} strokeWidth={1.2} />
      ))}
    </svg>
  );
}

/**
 * An Unknown (screens.json "Event"): a picture, a line or two, and two or three ways, each saying on its button what it
 * costs and what it gives (LN2045). A way that asks a card shows the cards to pick from next; a practice shows each
 * beside what it becomes.
 */
export function Unknown(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null) return null;
  const now = unknownNow(o);
  const drawn = new Set<string>([...(now?.ways ?? []).map((w) => w.key as string), ...(now?.cards ?? []).map((c) => c.key as string)]);
  const others = othersOf(m, drawn);
  const l = stopLayout(props.box, o, others.length > 0);
  const phone = props.box.form === "phone";
  const wide = isWide(props.box);
  // What she meets there, in its own water; a step that asks a card shows the cards alone.
  const met = now?.step !== null || now.piece === null ? undefined : MET[now.piece];
  const tall = phone ? Math.min(120, l.body.h - 2 * l.pad - l.head - l.gap) : wide ? 280 : 190;
  const faces = facesFor(props.box, l, now?.cards.length ?? 0, { under: 24 + l.gap, pair: now?.step === "practise" });
  return (
    <StopPage m={m} box={props.box} send={props.send} region="unknown" foot={others.length === 0 ? null : <Foot box={props.box} others={others} />} head={<Title glyph="stop-unknown" word={now?.title ?? STOP_WORDS.unknown} thing={THING.term(TERM.unknown)} box={props.box} />}>
      {now !== null && (
        <div className="row" style={{ gap: l.gap * 1.5, alignItems: "center", justifyContent: "center", flexWrap: "nowrap", width: "100%", maxWidth: wide ? 1120 : 880 }}>
          {met !== undefined && (
            <span aria-hidden="true" data-region="met" style={{ width: Math.round(tall * 1.5), height: tall, flex: "none", borderRadius: "var(--radius)", overflow: "hidden", position: "relative" }}>
              <Art artKey={ART.card(met)} w={2 * tall} h={tall} fit="cover" />
              {now?.piece === "a1-net" && <GhostNet />}
            </span>
          )}
          <div className="col" style={{ gap: l.gap, alignItems: now.step === null ? "stretch" : "center", minWidth: 0, flex: "1 1 auto", maxWidth: wide ? 620 : 520 }}>
            {now.line !== null && now.step === null && (
              <p data-line="unknown" style={{ margin: 0, fontSize: phone ? "var(--fs-sm)" : wide ? "var(--fs-lg)" : "var(--fs-md)", lineHeight: 1.35 }}>
                {now.line.by !== null && <span className="display">{now.line.by}: </span>}
                {now.line.text}
              </p>
            )}
            {now.step !== null && <p style={{ margin: 0, fontSize: "var(--fs-md)" }}>{STOP_WORDS.step[now.step] ?? ""}</p>}
            {now.ways.map((w) => (
              <WayButton key={w.key} w={w} tap={l.tap} phone={phone} />
            ))}
          </div>
        </div>
      )}
      {now !== null && now.cards.length > 0 && (now.step === "practise" ? <StepPairs cards={now.cards} size={faces} gap={l.gap} /> : <Offered zone="unknown" size={faces} gap={l.gap} cards={now.cards.map((c) => ({ face: c.face, uid: c.uid, key: c.key, tip: { title: c.name, line: c.face.text } }))} />)}
    </StopPage>
  );
}

/** A way's button: its name, then what it costs and what it gives, said on it (LN2045), all of it seen without a pointer. */
function WayButton(props: { readonly w: Way; readonly tap: number; readonly phone: boolean }) {
  const w = props.w;
  const tip = useTip(STOP_WORDS.wayTip(w.name, w.price, w.gives));
  return (
    <ActionButton actionKey={w.key} tip={tip} control="way" style={{ minHeight: props.tap, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2, padding: props.phone ? "6px 12px" : "8px 14px", textTransform: "none", textAlign: "left", whiteSpace: "normal" }}>
      <span className="display" style={{ fontSize: props.phone ? "var(--fs-md)" : "var(--fs-lg)" }}>
        {w.name}
      </span>
      {/* A space, drawn as nothing in the flex box, so the way's name and its price read apart ("Lead them a while50 catch"). */}{" "}
      <span style={{ fontSize: props.phone ? "var(--fs-sm)" : "var(--fs-md)" }}>
        <span data-way="price">{w.price}</span>
        {w.gives !== undefined && w.gives !== "" && (
          <>
            {" → "}
            <span data-way="gives">{w.gives}</span>
          </>
        )}
      </span>
    </ActionButton>
  );
}

/** An Unknown's practice: each card beside what it becomes, as the Rest's practice shows it. */
export function StepPairs(props: { readonly cards: readonly StepCard[]; readonly size: Size; readonly gap: number }) {
  return (
    <div className="row" data-zone="unknown" style={{ gap: props.gap, justifyContent: "center", flexWrap: "wrap", width: "100%" }}>
      {props.cards.map((c) => {
        const up = upgradesOf(faceOf(c.face, c.uid))?.[0];
        const was = c.face as CardView;
        return up === undefined ? (
          <Offered key={c.key} zone="unknown" size={props.size} gap={props.gap} cards={[{ face: c.face, uid: c.uid, key: c.key, tip: { title: c.name, line: c.face.text } }]} />
        ) : (
          <PracticePair key={c.key} was={was} up={up} k={c.key} name={c.name} size={props.size} />
        );
      })}
    </div>
  );
}

function PracticePair(props: { readonly was: CardView; readonly up: PgFace; readonly k: ActionKey; readonly name: string; readonly size: Size }) {
  const tip = useTip({ title: props.name, line: props.up.text }, { page: THING.card(props.was.card) });
  const tips = useForm() !== "phone";
  return (
    <span style={{ display: "inline-flex" }}>
      <ActionButton actionKey={props.k} tip={tip} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: 4, minHeight: 0, textTransform: "none" }}>
        <Card face={faceOf(props.was, props.was.uid)} w={props.size.w} h={props.size.h} zone="unknown" tips={tips} kindWord={false} />
        <span aria-hidden="true" className="display">
          →
        </span>
        <StaysHome uid={props.was.uid} />
        <Card face={props.up} w={props.size.w} h={props.size.h} tips={tips} kindWord={false} />
      </ActionButton>
    </span>
  );
}
