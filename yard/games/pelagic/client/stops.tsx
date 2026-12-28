// The stops between fights (the T7 stops unit, round 1, 2026-12-20): a fight's reward, the Treasure, a Rest and its
// practice, and an Unknown, each drawn on one frame (`StopPage`) the cleaners' page (shop.tsx) stands on too. The run
// page routes to them (route.ts); these pages read the presented observation alone.
//
// The frame: the run bar; under it the page's body, a column that scrolls (with the shell's cue while more is below),
// its title first; and the
// foot, the controls that move the run on (SKIP, LEAVE, DONE), always in sight. On a phone held on its side every part
// is sized to the box (`stopLayout`): a few cards stand whole in the body, every control a finger's size (LN2009).
//
// Every legal action has its control on the page: the page's own, and any other the page has no place
// for, named by the engine in the foot (`othersOf`, `Foot`), so a key a module adds later is never left without one.

import type { CSSProperties, ReactNode } from "react";
import type { Point } from "../../../packages/shell/src/page.ts";
import { useMemo, useRef } from "react";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import type { Action, CardDef, CardFaceView, CardId, HubView, Observation } from "../../../packages/core/src/index.ts";
import { mechCardHead, mechCardText, relicsOffered, tierMark } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Legal, Rect, Send, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE, pressRoom } from "../../../packages/shell/src/theme/css.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { whyNot } from "../../../packages/shell/src/ui/refused.ts";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CardWorksWith } from "../../../packages/shell/src/ui/WorksWith.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { STOP } from "../content/keys.ts";
import { STOP_TERM, TERM } from "../content/term-ids.ts";
import type { WayView } from "../mechanics/fall/gang.ts";
import { waySaid } from "../mechanics/fall/gang.ts";
import { terms } from "../wiki/terms.ts";
import { frame, spots } from "../skin/unknowns/frame.ts";
import { DRAWINGS, Won } from "./later.tsx";
import type { Answers } from "./answers.ts";
import { answers, useHeard, useWaits } from "./answers.ts";
import { RunBar, lostNow } from "./bar.tsx";
import { faceOf } from "./cards.tsx";
import { ComesWith, comesSaid, comesWith } from "./deck.tsx";
import { DRESS } from "./dress.tsx";
import { fallPayload, stepOf } from "./hub.ts";
import { LINE_W, PHONE_LINE_W, cornerRoom } from "./frame.ts";
import { HOVER } from "./hover.ts";
import { readable } from "./letters.ts";
import { Lying } from "./lying.tsx";
import { useCardTip } from "./meant.ts";
import { Pass } from "./pass.tsx";
import { Figure, footTaken } from "./stays.tsx";
import { WAY_WORDS, WaySign } from "./way-sign.tsx";
import { roadUndo } from "./undo.tsx";
import { YardPage, learners, leavers } from "./yard.tsx";
import { Place } from "./place.tsx";
import type { GlyphName, Model, PgObs, Shape } from "./shape.tsx";
import { ART, THING, pageObs, placeOf } from "./shape.tsx";
import { leaves } from "./route.ts";
import { backSays } from "./shelf.ts";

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
  whale: kindWord("whale", "From the whale"),
  treasure: kindWord("treasure", "Treasure"),
  unknown: kindWord("unknown", "Unknown"),
  rest: NAMES?.rest ?? "Rest",
  practise: NAMES?.study ?? "Practise",
  skip: "SKIP",
  leave: "LEAVE",
  done: "DONE",
  back: "BACK",
  heal: (n: number) => `+${n}`,
  backOnly: (n: number) => (n > 0 ? `${n} health back, and you are at full health` : "You are at full health: it heals nothing"),
  restTip: (n: number) => (n > 0 ? { title: `Rest: heal ${n}`, line: `Sleep in the den and get ${n} health back.` } : { title: "Rest", line: "You are at full health: a rest heals nothing." }),
  practiseLine: "Improve a card",
  practiseTip: { title: "Practise", line: "Improve one card of the gang. Each is shown beside what it becomes." },
  /** The page's title says that it is one card alone, and pointing at it how (a stranger's look, 2026-12-23: neither was seen). */
  practiseNow: (n: number) => ({ title: `Practise ${n === 1 ? "one" : n}`, line: "Look at each, then press one to practise it." }),
  takeKeepsake: (name: string, more: string) => ({ title: `Take ${name}`, line: more || "A keepsake works for the rest of the run." }),
  skipTip: { title: "Skip", line: "Take no card, and go on." },
  leaveKeepsakes: { title: "Leave them", line: "Take no keepsake, and go on." },
  doneTip: { title: "Done", line: "Go on from the den." },
  backTip: { title: "Back", line: "Back to rest or practise: nothing is improved." },
  /** An Unknown's step after a way that asks a card, by the step (mechanics/fall/gang.ts `pendingOffers`). */
  step: {
    give: { title: "Give one up", line: "Press the one that leaves your gang. Then you take one of three." },
    practise: { title: "Practise one", line: "Look at each, then press one to practise it." },
    out: { title: "Leave one out", line: "Press the card that leaves your gang." },
    take: { title: "Take one", line: "Press the card that joins your gang." },
  } as Readonly<Record<string, { readonly title: string; readonly line: string }>>,
  ...WAY_WORDS,
  // What a way gives is the module's words, a thing ("a card") or a sentence of its own ("they will come to the whale"):
  // said as a sentence after the price, never run into it (T7 r2's first-timer 14: "Costs 4 health; gives they will come
  // to the whale.").
  oneOf: (names: readonly string[]) => `your pick of ${names.slice(0, -1).join(", ")}${names.length > 1 ? " or " : ""}${names.at(-1) ?? ""}`,
  wayTip: (name: string, price: string, gives: string | undefined) => ({ title: name, line: waySaid(price, gives) }),
} as const;

// ---- the frame ------------------------------------------------------------------------------------------------------------

/** The offered card's size on the desk, and the small face of a deck, the template's (and the shell's phone bench's). */
export const CARD: Size = { w: 152, h: 212 };
export const SMALL: Size = { w: 96, h: 134 };

/** A stop page's parts in the design box. */
export type StopLayout = {
  /** The body: over the foot, and on a phone right of the sounding line (or the dress's window). It scrolls. */
  readonly body: Rect;
  /** What of the body its words and cards lie in: on a phone all of it under the run's signs at the top right (corner.tsx). */
  readonly list: Rect;
  /** The foot, with the controls that move the run on; null on a page with none. */
  readonly foot: Rect | null;
  readonly pad: number;
  /** The body's edge at each side beside that: on a desk the sounding line hangs down the left one, and what the page offers stays in its middle. */
  readonly side: number;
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

/** What of `r` is under the run's signs, on a phone's page or a desk's. */
const under = (r: Rect, phone = true): Rect => ({ ...r, y: Math.max(r.y, cornerRoom(phone).foot), h: r.y + r.h - Math.max(r.y, cornerRoom(phone).foot) });

const sized = (h: number): Size => ({ w: Math.round((h * CARD.w) / CARD.h), h: Math.round(h) });

/**
 * A stop page's parts in this box: the foot where the page has controls that move on, and
 * the cards sized so a row of them stands whole in the body under its title (on a phone held on its side, 340 high at
 * the least, they are smaller than the desk's).
 */
export function stopLayout(box: DesignBox, foot: boolean): StopLayout {
  const phone = box.form === "phone";
  const pad = phone ? PHONE.edge : 24;
  const gap = phone ? PHONE.gap : 16;
  const tap = phone ? PHONE.tap : 40;
  const head = phone ? 28 : 36;
  const footH = foot ? tap + 2 * (phone ? PHONE.gap : 12) : 0;
  const from = phone ? PHONE_LINE_W : 0;
  const top = DRESS?.frame.window(box) ?? { x: from, y: 0, w: box.size.w - from, h: box.size.h };
  const body = { x: top.x, y: top.y, w: top.w, h: Math.max(0, top.h - footH) };
  const room = body.h - 2 * pad - head - gap;
  const card = sized(Math.max(0, Math.min(CARD.h, room)));
  const small = phone ? sized(Math.min(SMALL.h, card.h * 0.75)) : SMALL;
  return { body, list: phone ? under(body) : body, foot: foot ? { x: top.x, y: body.y + body.h, w: top.w, h: footH } : null, pad, side: phone ? 0 : LINE_W, gap, head, card, small, tap };
}

/**
 * The faces of `n` things offered on this page: on a desk, the largest at which all of them stand in the body at once,
 * between the printed size and `LARGE_H`; a deck too long for that takes the printed size (a step larger on a wide
 * desk), and the body scrolls. `under`: what else the body holds beside them, in px; `each`: what stands under each
 * card.
 */
export function facesFor(box: DesignBox, l: StopLayout, n: number, opts: { readonly under?: number; readonly each?: number } = {}): Size {
  if (box.form === "phone") return l.card;
  const w = l.body.w - 2 * (l.pad + l.side);
  const h = l.body.h - 2 * l.pad - l.head - l.gap - (opts.under ?? 0);
  for (let face = LARGE_H; face >= CARD.h; face -= 4) {
    const size = sized(face);
    const across = size.w + l.gap;
    const down = face + (opts.each ?? 0) + l.gap;
    const rows = Math.ceil(n / Math.max(1, Math.floor((w + l.gap) / across)));
    if (across - l.gap <= w && rows * down - l.gap <= h) return size;
  }
  return sized(isWide(box) ? 256 : CARD.h);
}

export const at = (r: Rect) => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }) as const;

/**
 * The act's own water behind a page between fights (the lead, 2026-12-22: at 1728 by 934 these pages were a small island
 * on a flat ground): the place she has just fought in, dim, with no one in it. The picture is the stage's own flat one.
 * It has the page's ground under it, for the wiki's paper lies there while the wiki is open.
 */
export function Water(props: { readonly m: Model; readonly o: Observation | null; readonly box: DesignBox; readonly behind: Behind | undefined }) {
  if (props.o === null) return null;
  const { w, h } = props.box.size;
  return (
    <div aria-hidden="true" data-region="water-behind" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", pointerEvents: "none", background: "var(--ground)" }}>
      <div style={{ opacity: props.behind?.lit === true ? 1 : 0.28 }}>
        <Place art={props.behind?.art ?? placeOf(props.o)} w={w} h={h} level={levelOf(props.m.shell.settings.motion)} lit={props.behind?.lit === true} lost={lostNow(props.m)} />
      </div>
    </div>
  );
}

/** A place's picture behind a page, by its art key: dim, or lit where the page is that place. */
export type Behind = { readonly art: string; readonly lit?: boolean };

/** The picture of the story a page tells, by its art key, and where it and the page's words stand. */
type Met = MetLayout & { readonly art: string; readonly piece: string; /** Cards stand before it, and it steps back. */ readonly dim?: boolean; /** The way it answers. */ readonly took?: Answers | null; /** It answers first, and what stands before it is still to come. */ readonly waits?: boolean; /** What of its size it keeps while she stands farther off, for larger cards beside her. */ readonly far?: number };

/** An Unknown's picture on its page, and over the slope while it answers the way that ended it (answer.tsx). */
export function MetHere({ m, met, took }: { readonly m: Model; readonly met: Met; readonly took: Answers | null }) {
  const { w, h } = met.picture, dim = met.dim === true && met.waits !== true;
  return (
    <div aria-hidden="true" data-region="met" style={{ ...at(met.picture), overflow: "hidden", transformOrigin: "0 50%", ...(met.far === undefined ? {} : { transform: `scale(${met.far})` }), transition: "transform 260ms cubic-bezier(.2,.9,.3,1)" }}>
      <Place art={met.art} w={w} h={h} level={levelOf(m.shell.settings.motion)} lit lost={took?.took.lost ?? lostNow(m)} deed={took?.took.way} pace={took?.pace ?? 1} />
      <Spots piece={met.piece} w={w} h={h} left={took?.took.left} />
      <i data-dim={dim ? "on" : ""} style={{ position: "absolute", inset: 0, background: "var(--ink)", opacity: dim ? 0.42 : 0, transition: "opacity 260ms ease-out" }} />
    </div>
  );
}

/** Where Maren is in an Unknown's picture, and what a choice there takes from or gives to: homing.tsx finds them, and one of hers that she leaves there is seen to swim in. */
function Spots(props: { readonly piece: string; readonly w: number; readonly h: number; /** The card she has left behind there. */ readonly left: string | undefined }) {
  const all = spots[props.piece];
  if (all === undefined) return null;
  const k = Math.max(props.w / frame.w, props.h / frame.h);
  const lies = ([x, y, w, h]: (typeof all)["her"]): CSSProperties => ({ position: "absolute", left: (x - w / 2) * k, top: props.h / 2 + (y - h / 2 - frame.h / 2) * k, width: w * k, height: h * k });
  return (
    <>
      <i data-she="" style={lies(all.her)} />
      <i data-it="" style={lies(all.it)} />
      {props.left !== undefined && <span data-left="" style={{ ...lies(all.left ?? all.it), display: "grid", placeItems: "center", overflow: "visible" }}><Figure card={props.left} w={190 * k} h={130 * k} /></span>}
    </>
  );
}

/** Under her in an Unknown's picture, for her plate. */
export function underHer(piece: string, { w, h }: Rect): Point | undefined {
  const all = spots[piece];
  if (all === undefined) return undefined;
  const k = Math.max(w / frame.w, h / frame.h), [x, y, , high] = all.her;
  return { x: x * k, y: Math.min(h - 30, h / 2 + (y + high * 0.6 - frame.h / 2) * k) };
}

/** On a phone what says that more is below lies across the whole page, the line's room too, and has no edge. */
const MORE_ACROSS = `[data-scroll-more] { margin-left: -${PHONE_LINE_W}px; padding-left: ${PHONE_LINE_W}px; border: none !important; background: linear-gradient(transparent, color-mix(in srgb, var(--ink) 80%, transparent) 40% 60%, transparent) !important; mask-image: linear-gradient(to right, transparent 90px, #000 160px); }`;
/** On a phone the arrow to what lies below stands left of the sand and not under it. */
const MORE_BY_SAND = `[data-scroll-more] { justify-content: flex-start !important; padding-left: ${PHONE_LINE_W + 22}px; }`;

/** What stands before a picture that answers first (answers.ts) is not there till then, and comes up at once. */
const AFTER = `[data-after="waits"] { visibility: hidden; } [data-after="comes"] { animation: pelagic-after 240ms cubic-bezier(.2,.85,.3,1) backwards; } @keyframes pelagic-after { from { opacity: 0; transform: translateY(26px); } }`;

/**
 * A stop's page: the bar, the act's water, the body that scrolls (its title, what the page offers), and the foot. A page
 * with a story to tell (`met`) shows its picture and keeps the body to the words' own place.
 */
export function StopPage(props: { readonly m: Model; readonly box: DesignBox; readonly send: Send<Shape>; readonly region: string; readonly head: ReactNode; readonly foot: ReactNode | null; readonly met?: Met; /** The place she stands in, where it is not the act's own water. */ readonly behind?: Behind; readonly children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  const o = pageObs(props.m);
  const l = stopLayout(props.box, props.foot !== null);
  const met = props.met;
  // On a phone what the page holds can be scrolled out from behind the sand at its foot (stays.tsx).
  const phone = props.box.form === "phone";
  const sand = phone ? Math.max(0, footTaken(props.m, props.box) - (props.box.size.h - l.body.y - l.body.h)) : 0;
  return (
    <>
      <Water m={props.m} o={o} box={props.box} behind={props.behind} />
      {met !== undefined && <MetHere m={props.m} met={met} took={met.took ?? null} />}
      <RunBar m={props.m} box={props.box} send={props.send} her={met === undefined || (met.dim === true && met.waits !== true) ? undefined : underHer(met.piece, met.picture)} />
      <div data-region={props.region} className="col" {...(met?.waits === undefined ? {} : { "data-after": met.waits ? "waits" : "comes" })} style={{ ...at(met === undefined ? l.list : phone ? under(met.words) : met.words), gap: 0 }}>
        <div ref={list} data-scroll={props.region} className="col" style={{ flex: "1 1 auto", minHeight: 0, overflowX: "hidden", overflowY: "auto", overscrollBehavior: "contain", padding: l.pad, paddingBottom: l.pad + sand, ...(met === undefined || met.dim === true ? { paddingInline: l.pad + l.side } : met.took === undefined ? {} : { padding: EDGE, paddingBottom: EDGE + sand }) }}>
          {/* Centred where it is short, from its top where it scrolls. */}
          <div className="col" style={{ marginBlock: "auto", alignItems: "center", gap: l.gap, width: "100%" }}>
            {props.head}
            {props.children}
          </div>
        </div>
        {met?.waits !== undefined && <style>{AFTER}</style>}
        {phone && <style>{MORE_ACROSS + (sand > 0 ? MORE_BY_SAND : "")}</style>}
        <ScrollMore list={list} name={props.region} />
      </div>
      {l.foot !== null && (
        <div data-region="foot" className="row" style={{ ...at(l.foot), ...(props.box.form === "phone" ? { zIndex: 5 } : {}), alignItems: "center", justifyContent: props.box.form === "phone" ? "center" : "flex-end", gap: l.gap, padding: `0 ${l.pad}px`, flexWrap: "nowrap" }}>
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
export function Title(props: { readonly glyph?: GlyphName; readonly word: string; readonly thing?: string | undefined; /** What pointing at it says, where that is not its word's own line. */ readonly line?: string; readonly box: DesignBox; readonly children?: ReactNode }) {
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
        <TitleOf page={props.thing} word={props.word} line={props.line} style={phone ? { ...look, ...pressRoom({ w: PHONE.tap, h: 28 - 4 }), position: "relative", zIndex: 1 } : look}>
          {face}
        </TitleOf>
      )}
      {props.children}
    </div>
  );
}

/** A title that is a thing with a page: the heading carries the term's line and its page. */
function TitleOf(props: { readonly page: string; readonly word: string; readonly line: string | undefined; readonly style: CSSProperties; readonly children: ReactNode }) {
  const term = props.page.startsWith("t:") ? termShortOr(props.page.slice(2)) : null;
  const tip = useTip({ title: props.word, line: props.line ?? term ?? "" }, { page: props.page });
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
  // Regression (2026-12-23): a page that goes stood for its whole turn with the next page's ways in its foot, "Go to the
  // fight on the left" beside "Put Rockfish in the deck": it is drawn as its step found it, and what is legal is the next's.
  if (pageObs(m) !== m.obs) return [];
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
export type Offer = { readonly face: CardFaceView; readonly uid: number; readonly key: ActionKey | null; readonly under?: ReactNode; /** Who stands over it, a part of its button, in room `high`; and how it comes up to its place (reward.tsx). */ readonly over?: { readonly who: ReactNode; readonly high: number; readonly rises: CSSProperties }; /** It has been taken, and its place stands empty. */ readonly gone?: boolean; /** What puts it back there, while that can be done. */ readonly back?: (() => void) | null; /** She has not the catch for it. */ readonly short?: boolean; /** And how much is missing, as it is said where it is pressed. */ readonly lacks?: string | null };

/**
 * Cards offered, each the button that takes it, in rows that wrap: drawn as the hand draws them, with its wiki page on
 * the button, and what its own words mean when it is pointed at or held (meant.ts).
 */
const OFFERED = `
[data-offered] .card { transition: translate 140ms cubic-bezier(.2,.9,.3,1.4), box-shadow 140ms ease-out; }
[data-offered] > button:enabled:is(${HOVER}, :focus-visible) .card { translate: 0 -7px; box-shadow: 0 12px 22px -8px var(--ink); }
[data-offered] > button:enabled:is(${HOVER}, :focus-visible) { outline: none; box-shadow: none; }
[data-offered] > button:enabled:is(${HOVER}, :focus-visible) .card { outline: 3px solid var(--focus); outline-offset: 1px; border-radius: var(--radius-card); }
[data-zone="unknown"] > [data-offered] { animation: pelagic-offered 340ms cubic-bezier(.2,.9,.3,1.15) backwards; }
[data-zone="unknown"] > [data-offered]:nth-of-type(2) { animation-delay: 60ms; }
[data-zone="unknown"] > [data-offered]:nth-of-type(n+3) { animation-delay: 120ms; }
@keyframes pelagic-offered { from { opacity: 0; transform: translateY(70px) scale(.72); } }
[data-hung] [data-faint] { opacity: .28; transition: opacity 140ms ease-out; }
[data-hung]:is(${HOVER}, :focus-visible) [data-faint] { opacity: .75; }
[data-comes-back] { color: var(--game-glow); transition: transform 140ms cubic-bezier(.2,.9,.3,1.4); }
[data-hung]:is(${HOVER}, :focus-visible) [data-comes-back] { transform: scale(1.22); }
[data-returned] { --from: 44vh; animation: pelagic-returned 340ms cubic-bezier(.2,.9,.3,1.1) backwards; }
[data-tile][data-returned] { --from: 14vh; }
@keyframes pelagic-returned { from { opacity: 0; transform: translate(-26vw, var(--from)) rotate(-14deg) scale(.22); } 35% { opacity: 1; } }
[data-price] { transition: transform 140ms cubic-bezier(.2,.9,.3,1.4), color 140ms ease-out; }
:is([data-offered], [data-tile]):has(button:enabled:is(${HOVER}, :focus-visible)) [data-price] { transform: scale(1.22); color: var(--game-glow); }
`;
export function Offered(props: { readonly cards: readonly Offer[]; readonly zone: string; readonly size: Size; readonly gap: number }) {
  return (
    <div className="row" data-zone={props.zone} data-glide="" style={{ justifyContent: "center", alignItems: "flex-start", gap: props.gap, flexWrap: "wrap", width: "100%" }}>
      <style>{OFFERED}</style>
      {props.cards.map((c) => <OfferedPlace key={c.uid} c={c} zone={props.zone} size={props.size} />)}
    </div>
  );
}

/** Whether what was `gone` from its place is there again: it is seen to come back to it. */
export function useReturned(gone: boolean): boolean {
  const went = useRef(false);
  if (gone) went.current = true;
  return went.current && !gone;
}

function OfferedPlace({ c, zone, size }: { readonly c: Offer; readonly zone: string; readonly size: Size }) {
  const returned = useReturned(c.gone === true);
  if (c.gone !== true) return <OfferedCard c={c} zone={zone} size={size} returned={returned} />;
  if (!c.back) return <span aria-hidden="true" data-empty="" style={{ width: size.w, height: size.h, flex: "none" }} />;
  return (
    <Hung id={c.face.card} name={c.face.name} back={c.back} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, paddingBottom: 4, alignSelf: "flex-start" }}>
      <span aria-hidden="true" data-faint="">
        <Card face={faceOf(c.face, c.uid)} w={size.w} h={size.h} tips={false} kindWord={false} {...readable(false, size.w)} />
      </span>
      {c.under}
    </Hung>
  );
}

/**
 * Where a thing bought hung: it is seen there faintly (`data-faint`), clearer under the pointer, with what comes back for it
 * where its price stood, and a press puts it back (shelf.ts), but not the second of a double click that bought it.
 */
export function Hung(props: { readonly id: string; readonly name: string; readonly back: () => void; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const says = backSays(props.name);
  return (
    <UiButton control={`shelf:${props.id}`} label={says} tip={useTip({ title: says, line: "" })} onClick={(e) => e.detail < 2 && props.back()} attrs={{ "data-hung": "" }} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", ...props.style }}>
      {props.children}
    </UiButton>
  );
}

function OfferedCard(props: { readonly c: Offer; readonly zone: string; readonly size: Size; readonly returned: boolean }) {
  const c = props.c;
  const comes = comesWith(pageObs(useSnap().model as Model), c.face);
  const tip = useCardTip(c.face, { also: comesSaid(comes) });
  // On a phone no word on the card has an explanation of its own (LN4012, 2026-12-20): a hold opens the card's, each word in it,
  // and a tap on an underlined word is the shell's to answer (ui/asked.ts; ADDENDUM-822, 2026-12-28).
  const tips = useForm() !== "phone";
  // Over the corner its price stands in; by what it costs in the great mouth on a phone, whose cards touch the page's top.
  const corner = tips || c.over !== undefined;
  const badge = comes.length === 0 ? null : <ComesWith all={comes} size={tips ? 20 : 15} />;
  return (
    <span className="col" data-offered="" {...(props.zone === "unknown" ? { "data-offer": `card/${c.face.card}` } : {})} {...(props.returned ? { "data-returned": "" } : {})} {...(c.short === true ? { "data-short": "", ...whyNot(c.lacks) } : {})} {...(c.over === undefined ? {} : { "data-rises": "" })} style={{ alignItems: "center", gap: 4, ...c.over?.rises }}>
      <ActionButton actionKey={c.key} tip={tip} style={{ padding: c.over === undefined ? 0 : `${c.over.high}px 0 0`, position: "relative", border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
        {c.over?.who}
        {corner && badge !== null && <span style={{ position: "absolute", left: 0, top: (c.over?.high ?? 0) - (tips ? 30 : 23), zIndex: 2 }}>{badge}</span>}
        {/* No kind word: the head says the kind (cards.tsx); a word on the face too was the template's double. */}
        <Card face={faceOf(c.face, c.uid)} w={props.size.w} h={props.size.h} zone={props.zone} tips={tips} kindWord={false} {...readable(!tips, props.size.w)} />
        {/* The shell knows its zones of offers; an Unknown's is ours (`data-offer` above). */}
        {props.zone === "unknown" && <CardWorksWith face={faceOf(c.face, c.uid)} zone="offer" />}
      </ActionButton>
      {corner || badge === null ? c.under : <span className="row" style={{ gap: 8 }}>{c.under}{badge}</span>}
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

// ---- keepsakes, and the Treasure (a fight's reward is reward.tsx) ------------------------------------------------------------------------------------

/** A keepsake offered: what it is, and the key that takes it. */
export type KeepsakeOffer = { readonly relic: string; readonly name: string; readonly text: string; readonly key: ActionKey | null };

/** The keepsakes a reward offers, each with the key that takes it. */
export function keepsakeOffers(m: Model, options: readonly { readonly relic: string; readonly name: string; readonly text: string }[]): readonly KeepsakeOffer[] {
  return options.map((r) => ({ ...r, key: keyWhere(m.legal, (a) => a.t === "takeRelic" && a.relic === r.relic) }));
}

/** After a hunt: who comes along, one card of three or none, and before that what a hard one or a boss leaves (reward.tsx); or a Treasure. */
export function Reward(props: Props) {
  const o = pageObs(props.model);
  if (o === null || o.screen.view !== "reward") return null;
  return o.screen.choice.choice === "prizeRelic" ? <Treasure {...props} /> : <Won {...props} />;
}

/** The Treasure (screens.json: an old octopus den's hoard): one of the keepsakes that lie in it, or none (LEAVE). Where the things from the whale lie is the same page for now, with its own picture and word (the lead's brief, 2026-12-28). */
export function Treasure(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null || o.screen.view !== "reward" || o.screen.choice.choice === "card") return null;
  const offers = keepsakeOffers(m, relicsOffered(o.screen.choice));
  const leave = keyWhere(m.legal, (a) => a.t === "leaveRelic");
  const others = othersOf(m, new Set<string>([...offers.map((r) => r.key), leave].flatMap((k) => (k === null ? [] : [k]))));
  const kind = o.run.map?.stops.find((s) => s.id === o.run.map?.at)?.kind === STOP.whale ? STOP.whale : STOP.treasure;
  return <Lying m={m} box={props.box} send={props.send} region={kind} art={ART.stop(`${kind}-${o.run.act}`)} title={<Title glyph={`stop-${kind}`} word={STOP_WORDS[kind]} thing={THING.term(STOP_TERM[kind])} box={props.box} />} offers={offers} leave={leave} others={others} />;
}

// ---- an Unknown ---------------------------------------------------------------------------------------------------------------

/** One of an Unknown's ways: its key, its name, what it costs and what it gives, in the module's words. */
export type Way = { readonly key: ActionKey; readonly name: string; readonly price: string; readonly gives: string | undefined; /** The same as things and their numbers, as its button draws them; null for the way past. */ readonly sign: WayView | null; /** The cards it gives one of. */ readonly cards: readonly CardFaceView[] };
/** A step after a way that asks a card: the card's face, and the key that picks it. */
export type StepCard = { readonly key: ActionKey; readonly face: CardFaceView; readonly uid: number; readonly name: string };

/** What an Unknown shows: its piece and scene where its ways say it, the ways, or the step a way asked for. */
export type UnknownNow = {
  readonly piece: string | null;
  readonly title: string;
  readonly ways: readonly Way[];
  readonly step: string | null;
  readonly cards: readonly StepCard[];
};

/**
 * The Unknown the player stands at, read from the offers the fall lists at it (mechanics/fall/gang.ts: each way is a
 * forced offer `way:<piece>:<n>`, and a way that asks a card lists the step's cards, `<step>:<uid or card>`). The
 * piece names the story's scene (bible/story.ts), whose title is the page's. Null where the hub lists neither.
 */
export function unknownNow(o: PgObs): UnknownNow | null {
  if (o.screen.view !== "board") return null;
  const hub: readonly HubView[] = o.screen.hub ?? [];
  const ways: Way[] = [];
  const cards: StepCard[] = [];
  const piece = o.unknown;
  for (const h of hub) {
    const p = fallPayload(h.key as string);
    if (p === null) continue;
    // Core's key and the shell's are the same string, branded apart.
    const key = h.key as string as ActionKey;
    const [verb, a, b] = p.split(":");
    if (verb === "way" && a !== undefined && b !== undefined) {
      // The three of a "one of three" are drawn on the button, and their faces are in its words (`WayButton`).
      const sign = o.ways[p] ?? null;
      const faces = sign?.gives.what === "cards" ? sign.gives.cards.flatMap((c) => printedView(c) ?? []) : [];
      // Health back is what there is room for. Regression (a player at 80 of 80, 2026-12-28): the stone said "+8", and it would have given nothing.
      const back = sign?.gives.what === "health" ? Math.min(sign.gives.n, o.run.maxHp - o.run.hp) : null;
      const gives = back !== null && back < (sign!.gives as { readonly n: number }).n ? STOP_WORDS.backOnly(back) : faces.length === 0 ? h.gives : STOP_WORDS.oneOf(faces.map((f) => f.name));
      ways.push({ key, name: h.name, price: h.price, gives, sign: back === null ? sign : { ...sign!, gives: { what: "health", n: back } }, cards: faces });
    } else if ((verb === "give" || verb === "practise" || verb === "out") && a !== undefined) {
      const c = o.run.deck.find((x) => x.uid === Number(a));
      if (c === undefined) continue;
      cards.push({ key, face: c, uid: c.uid, name: h.name });
    } else if (verb === "take" && a !== undefined) {
      const f = printedView(a);
      if (f === null) continue;
      cards.push({ key, face: f, uid: 3000 + cards.length, name: h.name });
    }
  }
  if (ways.length === 0 && cards.length === 0) return null;
  const scene = piece === null ? undefined : story.scenes.find((s) => s.key === piece);
  return { piece, title: scene?.title ?? STOP_WORDS.unknown, ways, step: stepOf(o), cards };
}

/** Where an Unknown's picture and its words stand in the page's body, and whether the words stand over the picture. */
export type MetLayout = { readonly picture: Rect; readonly words: Rect; readonly over: boolean };

/**
 * The picture fills a wide desk's body, the words over its last third, where it has only water (skin/unknowns/frame.ts).
 * A narrower box, a phone's among them, has that third cut away and the words beside the picture. No box is upright
 * (packages/shell/src/layout/screens.ts `FORMS`).
 */
export function metLayout(box: DesignBox, body: Rect, pad: number): MetLayout {
  const { x, y, w, h } = body;
  const told = frame.story / frame.h;
  const free = Math.round(Math.min(480, w - 0.92 * frame.story * Math.max(w / frame.w, h / frame.h) - 2 * pad));
  if (box.form !== "phone" && free >= 320) return { picture: body, words: { x: x + w - free - pad, y: y + pad, w: free, h: h - 2 * pad }, over: true };
  const wide = Math.round(Math.min(told * h, w - (box.form === "phone" ? 300 : 340)));
  const high = Math.round(Math.min(h, wide / told));
  return { picture: { x, y: y + Math.round((h - high) / 2), w: wide, h: high }, words: { x: x + wide, y, w: w - wide, h }, over: false };
}

/** The picture of a piece and where it stands in this box, with the words beside it. */
export function metOf(box: DesignBox, piece: string, foot = false): Met {
  const l = stopLayout(box, foot);
  return { art: ART.met(piece), piece, ...metLayout(box, l.body, l.pad) };
}

/** Letters that lie on the open water of a picture stand on this shadow of its ink. */
export const ON_WATER = ["0 0 3px", "0 0 6px", "0 1px 12px", "0 2px 20px"].map((x) => `${x} var(--ink)`).join(", ");
/** What a card stands in from the edge of the words' place, for the line round the one under the pointer. */
const EDGE = 6;
/** What the line that says what is asked takes under a title. */
const ASKS = 30;
/** What a phone's picture keeps of its size beside three cards: at its own the cards were 90 px wide, and their words cut. */
const FAR = 0.72;
/** What stands under a card on a phone (`OfferedCard`): the marks of what comes with it. */
const MARKS = 25;
/** The faces of `n` cards that stand where the ways stood, under the title, `under` px below each for its marks: in one row or in two, whichever has them larger. */
function besideHer(words: Rect, n: number, l: StopLayout, under: number): Size {
  const high = (across: number): number => {
    const down = Math.ceil(n / across);
    const w = Math.floor((words.w - 2 * EDGE - (across - 1) * l.gap) / across), h = (words.h - 2 * EDGE - l.head - ASKS - down * l.gap) / down - under;
    return Math.min(h, (w * CARD.h) / CARD.w);
  };
  return sized(Math.floor(Math.min(LARGE_H + 8, Math.max(high(n), high(Math.ceil(n / 2))))));
}

/**
 * An Unknown (screens.json "Event"): its picture, and two or three ways, each saying on its button
 * what it costs and what it gives (LN2045). A way that asks a card shows the cards to pick from next; a practice shows
 * each beside what it becomes.
 */
export function Unknown(props: Props) {
  const m = props.model;
  const store = useStore();
  const o = pageObs(m), now = o === null ? null : unknownNow(o);
  // The page that goes holds what it answered.
  const kept = useRef<Answers | null>(null);
  if (!leaves(m)) kept.current = now?.step === "take" || now?.step === "practise" ? answers(m) : null;
  const took = kept.current, waits = useWaits(now?.step === "practise" ? took : null);
  useHeard(took);
  if (o === null) return null;
  const drawn = new Set<string>([...(now?.ways ?? []).map((w) => w.key as string), ...(now?.cards ?? []).map((c) => c.key as string)]);
  const others = othersOf(m, drawn);
  const l = stopLayout(props.box, others.length > 0);
  const phone = props.box.form === "phone";
  const foot = others.length === 0 ? null : <Foot box={props.box} others={others} />;
  const piece = now?.piece ?? null;
  // Pointed at it says what an Unknown is, and its name leads to its own page.
  const title = <Title word={now?.title ?? STOP_WORDS.unknown} thing={piece === null ? THING.term(TERM.unknown) : THING.rule(piece)} line={termShortOr(TERM.unknown) ?? ""} box={props.box} />;
  if (now?.step === "take" && piece !== null) {
    // The cards stand beside her, where the ways stood, and she is seen to do what brought them.
    const at = metOf(props.box, piece, others.length > 0);
    const met = phone ? { ...at, far: FAR, words: { ...at.words, x: at.words.x - (1 - FAR) * at.picture.w, w: at.words.w + (1 - FAR) * at.picture.w, h: at.words.h - 24 } } : { ...at, words: under(at.words, false) };
    const size = besideHer(phone ? under(met.words) : met.words, now.cards.length, l, phone ? MARKS : 0);
    return (
      <StopPage m={m} box={props.box} send={props.send} region="unknown" foot={foot} head={<div className="col" style={{ alignItems: "center", gap: 0, flex: "none", textShadow: ON_WATER }}>{title}<Asks {...STOP_WORDS.step["take"]!} /></div>} met={{ ...met, took }}>
        <Offered zone="unknown" size={size} gap={l.gap} cards={now.cards.map((c) => ({ face: c.face, uid: c.uid, key: c.key }))} />
      </StopPage>
    );
  }
  if (now?.step === null && piece !== null) {
    const at = metOf(props.box, piece, others.length > 0);
    // On a phone the stones end over UNDO, which lay on a corner of the last (a player, 2026-12-28).
    const met = phone ? { ...at, words: { ...at.words, h: Math.min(at.words.h, roadUndo(m, props.box).y - 2 - at.words.y) } } : at;
    return (
      <StopPage m={m} box={props.box} send={props.send} region="unknown" foot={foot} head={<div style={{ textShadow: ON_WATER }}>{title}</div>} met={met}>
        <style>{STONES}</style>
        <div className="col" data-thing={THING.rule(piece)} style={{ width: "100%", gap: phone ? 4 : 8 }}>
          {now.ways.map((w, i) => (
            <WayButton key={w.key} w={w} act={o.run.act} wide={met.words.w - 2 * l.pad} i={i} tap={l.tap} phone={phone} taken={o !== m.obs && store.lastStep()?.key === w.key} />
          ))}
        </div>
      </StopPage>
    );
  }
  const faces = facesFor(props.box, l, now?.cards.length ?? 0, { under: 24 + l.gap });
  const head = (
    <div className="col" style={{ alignItems: "center", gap: 0, padding: phone ? "2px 16px" : "4px 24px 8px", textShadow: ON_WATER }}>
      {title}
      {now !== null && now.step !== null && STOP_WORDS.step[now.step] !== undefined && <Asks {...STOP_WORDS.step[now.step]!} />}
    </div>
  );
  const met = piece === null ? {} : { met: { art: ART.met(piece), piece, picture: l.body, words: l.body, over: false, dim: true, ...(took === null ? {} : { took, waits }) } };
  // One of hers is asked for: all of them are read at once on the yard's stones, one of each kind (yard.tsx).
  const hers = now?.step === "practise" ? learners(now.cards) : now?.step === "give" || now?.step === "out" ? leavers(now.cards) : null;
  if (hers !== null) return <YardPage m={m} box={props.box} send={props.send} region="unknown" zone="unknown" all={hers} title={head} under={24 + l.gap} foot={foot} {...met} />;
  return (
    <StopPage m={m} box={props.box} send={props.send} region="unknown" foot={foot} head={head} {...met}>
      {now !== null && now.cards.length > 0 && <Offered zone="unknown" size={faces} gap={l.gap} cards={now.cards.map((c) => ({ face: c.face, uid: c.uid, key: c.key }))} />}
    </StopPage>
  );
}

/** What a step asks, in two or three words, and under the pointer how. */
function Asks(props: { readonly title: string; readonly line: string }) {
  const tip = useTip(props);
  return <p {...tip} data-words="step" className="display" style={{ margin: 0, fontSize: "var(--fs-lg)", lineHeight: 1.25 }}>{props.title}</p>;
}

/** A way lies on a broad flat stone (`slabArt`), as her cards do when one is asked for: what one presses here is a stone, and lights up under the pointer. */
const STONES = `
[data-control="way"] > * { position: relative; transition: transform 170ms cubic-bezier(.3,1.5,.5,1), filter 120ms; }
[data-control="way"] > img { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; filter: brightness(.95); }
[data-control="way"]:is(${HOVER}, :focus-visible):enabled > img { filter: drop-shadow(0 0 1.5px var(--focus)) drop-shadow(0 0 1.5px var(--focus)) drop-shadow(0 0 10px var(--focus)); }
[data-control="way"]:is(${HOVER}, :focus-visible):enabled > :not(img) { transform: translateY(-2px); }
[data-control="way"]:active:enabled > *, [data-control="way"][data-taken] > * { transform: translateY(3px); transition-duration: 60ms; }
[data-control="way"]:disabled:not([data-taken]) { opacity: .5; }
[data-control="way"][data-taken] { opacity: 1; }
`;

/** A way's button: its name, then what it costs and what it gives, seen on it without a pointer (LN2045), and told whole under one. */
function WayButton(props: { readonly w: Way; readonly act: number; readonly wide: number; /** Which of the stones, from the top. */ readonly i: number; readonly tap: number; readonly phone: boolean; /** It is the one she took, on a page that goes. */ readonly taken: boolean }) {
  const { w, act, wide, i, phone } = props;
  const faces = w.cards.length === 0 ? undefined : { key: w.cards.map((c) => c.card).join(), wide: 3 * SMALL_TIP.w + 40, node: <WayFaces cards={w.cards} /> };
  const told = STOP_WORDS.wayTip(w.name, w.price, w.gives);
  const tip = useTip({ ...told, extra: faces });
  const { it } = useLater(DRAWINGS);
  const high = phone ? 74 : 112;
  const stone = useMemo(() => it?.slabArt(act, wide, high, 5 + 6 * i) ?? null, [it, act, wide, high, i]);
  return (
    <ActionButton actionKey={w.key} tip={tip} label={`${w.name}. ${told.line}`} control="way" {...(props.taken ? { attrs: { "data-taken": "" } } : {})} style={{ position: "relative", width: "100%", minHeight: Math.max(props.tap, phone ? 54 : 84), display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "center", gap: 2, padding: phone ? "8px 18px 11px 20px" : "13px 28px 21px 36px", border: "none", borderRadius: 36, outline: "none", boxShadow: "none", background: stone === null ? "var(--paper)" : "none", color: "var(--ink)", textShadow: "none", textTransform: "none", textAlign: "left", whiteSpace: "normal" }}>
      {stone !== null && <img aria-hidden="true" alt="" draggable={false} src={stone} />}
      <span className="display" style={{ fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)" }}>
        {w.name}
      </span>
      {w.sign !== null && <WaySign sign={w.sign} phone={phone} />}
    </ActionButton>
  );
}

/** The cards a way gives one of, whole, in its words: what she pays for is read before she pays. */
function WayFaces(props: { readonly cards: readonly CardFaceView[] }) {
  const phone = useForm() === "phone";
  return (
    <div className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
      {props.cards.map((c, i) => (
        <Card key={c.card} face={faceOf(c, 3000 + i)} w={SMALL_TIP.w} h={SMALL_TIP.h} tips={false} kindWord={false} {...readable(phone, SMALL_TIP.w)} />
      ))}
    </div>
  );
}
const SMALL_TIP: Size = sized(196);
