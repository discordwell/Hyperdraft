// Who stays home for a card she has just taken (the critic of 2026-12-23: the game picked one by itself, and nothing is
// chosen for the player). Those she started with come out of her cards, one of each kind, and wait beside them on the page
// she is on, each with its words beside it; pointing at one shows its card, always in the same place over the bank's left
// end. The question is the one who came and "for one you began with, if you like", and the row answers it. A press sends it home, and it is seen to swim off. None is marked, and nothing
// waits for an answer: as she goes on, everyone comes along. Who may stay is the module's to say (mechanics/fall/home.ts).
// They and the question lie on a bank of the hand's sand at the page's foot (bank.tsx), which covers nothing one goes for.

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../packages/shell/src/app/store.ts";
import type { ActionKey, DesignBox, Point, Rect, Size } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card, RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { cardOf } from "../mechanics/fall/data.ts";
import { Bank } from "./bank.tsx";
import { asItIs, faceOf } from "./cards.tsx";
import { DECK_WORDS, NOTE_HIGH, inOrder, wentOf } from "./deck.tsx";
import { PHONE_LINE_W, byHerCards, cornerRoom } from "./frame.ts";
import { called, useCardTip } from "./meant.ts";
import type { Model, PgObs, Shape } from "./shape.tsx";
import { ART, moveKey, pageObs } from "./shape.tsx";
import { Arrow } from "./undo.tsx";
import { backSays, putBack } from "./shelf.ts";

/** One kind she is asked about: `n` of them go down, and a press sends `card` home. */
type Kind = { readonly card: CardView; readonly n: number };
/** What of a kind says how much room it takes. */
type Asks = { readonly card: Pick<CardView, "name" | "text">; readonly n: number };

/** Who may stay home now, in the order her cards stand in everywhere (deck.tsx), which says nothing of whom the advice would send. */
export const kindsAsked = (o: PgObs | null): readonly Kind[] =>
  (o?.deck?.asks ?? []).flatMap(({ uid, n }) => {
    const card = o!.run.deck.find((c) => (c.uid as number) === uid);
    return card === undefined ? [] : [{ card, n }];
  }).sort((a, b) => inOrder(a.card, b.card));

/** The widest one stands, how large it is and where they stand close, the water between it and its words, how large its name and its words are, how high a line is and how many there may be, how wide the question stands, how large its words and who came are in it and the mark that puts it back, how high the bank and the row on it are, and how large the card shown over it is. */
const LAY = {
  desk: { every: 286, one: { w: 80, h: 68 }, close: [{ w: 48, h: 48 }, { w: 36, h: 36 }], beside: 8, name: 18, words: 16, line: 1.15, lines: 4, ask: 140, asks: 16, came: 46, back: 26, high: 118, row: 102, card: { w: 224, h: 312 } },
  phone: { every: 190, one: { w: 40, h: 36 }, close: [{ w: 28, h: 28 }], beside: 6, name: 15, words: 15, line: 1.08, lines: 3, ask: 126, asks: 14, came: 22, back: 20, high: 80, row: 70, card: { w: 132, h: 184 } },
} as const;
/**
 * How wide a letter is on the average, of its size: a name's and the words'; what the end of a line leaves of itself where
 * there are more than one, in ems; and how many letters stand together that no line is broken in ("Drop 2 food."). Measured
 * on the page, of the four she starts with, in one line to four (2026-12-23).
 */
const LETTER = { name: 0.535, words: 0.5, end: 0.7, together: 12 } as const;
/** ms at Normal: the bank comes up once the card taken has set out, and one after another out of her cards on it; one swims off home; one goes back in; the bank sinks behind them. */
const MOVES = { rises: 360, first: 260, comes: 420, each: 70, off: 760, back: 240, sinks: 320 } as const;

const CSS = `
[data-stays] button { display: block; width: 100%; padding: 0; border: none; background: none; min-height: 0; min-width: 0; color: var(--ink); text-transform: none; letter-spacing: 0; }
[data-stays] [data-one] { position: absolute; top: 0; scroll-snap-align: start; }
/* A press is taken where one stands and never where it is seen to swim out from, which is on her cards; and not before it is there to be seen. */
[data-stays] [data-comes] { pointer-events: none; }
@keyframes stays-ready { from { pointer-events: none; } }
[data-stays="alive"] [data-one] button { animation: stays-ready var(--ms) var(--late) linear backwards; }
[data-stays] [data-moves] { display: block; transition: scale 130ms cubic-bezier(.3,1.5,.5,1); }
[data-stays] button:hover:not(:focus-visible) { outline: none; }
@media (hover: hover) { [data-stays] button:hover [data-moves] { scale: 1.16; } }
[data-stays] button:focus-visible [data-moves] { scale: 1.16; }
[data-stays] button:active [data-moves] { scale: .94; transition-duration: 60ms; }
[data-stays] .stays-word { font-family: var(--font-display); line-height: 1.1; color: var(--ink); }
[data-stays] [data-words] { display: block; }
@keyframes stays-rises { from { transform: translateY(110%); } }
@keyframes stays-sinks { to { transform: translateY(110%); } }
@keyframes stays-comes { from { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.25); } 30% { opacity: 1; } }
@keyframes stays-word { from { opacity: 0; } }
@keyframes stays-hangs { from { transform: translate(-2px, 2px) rotate(-1.6deg); } to { transform: translate(2px, -3px) rotate(1.6deg); } }
@keyframes stays-off {
  0% { transform: none; } 16% { transform: translate(7px, 3px) scale(1.05); animation-timing-function: step-end; }
  17% { transform: translate(7px, 3px) scale(-1.05, 1.05); animation-timing-function: cubic-bezier(.5,0,.8,.6); }
  70% { opacity: 1; } 100% { opacity: 0; transform: translate(-230px, -190px) scale(-.4, .4); }
}
@keyframes stays-back { to { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.25); } }
[data-stays="alive"] [data-comes] { animation: stays-comes var(--ms) var(--late) cubic-bezier(.2,.8,.3,1) backwards; }
[data-stays="alive"] .stays-word { animation: stays-word calc(var(--ms) * .6) var(--late) backwards; }
[data-stays="alive"] [data-hangs] { animation: stays-hangs 2600ms var(--beat) ease-in-out infinite alternate; }
[data-stays] [data-lies] { position: absolute; inset: 0; z-index: -1; }
[data-stays="alive"] [data-lies="rises"] { animation: stays-rises var(--ms) var(--late) cubic-bezier(.2,.8,.3,1) backwards; }
[data-stays] [data-lies="sinks"] { animation: stays-sinks var(--ms) var(--late) cubic-bezier(.5,0,.9,.6) forwards; }
[data-stays] [data-goes="home"] { animation: stays-off var(--ms) linear forwards; }
[data-stays] [data-goes="back"] { animation: stays-back var(--ms) var(--late) cubic-bezier(.5,0,.8,.5) forwards; }
`;

/** A follower as itself; a trick, which is nobody, as its picture in a bubble. */
export function Figure(props: { readonly card: string; readonly w: number; readonly h: number }) {
  const { card, w, h } = props;
  if (cardOf(game, card)?.kind === "follower") return <Art artKey={ART.crew(card)} w={w} h={h} fit="contain" />;
  return (
    <span style={{ display: "block", width: h, height: h, marginInline: "auto", borderRadius: "50%", overflow: "hidden", boxShadow: "0 0 0 2px var(--ink), inset 0 0 0 2px var(--line)" }}>
      <Art artKey={ART.card(card)} w={h} h={h} fit="cover" />
    </span>
  );
}

const vars = (o: Readonly<Record<string, string>>): CSSProperties => o as CSSProperties;
type Lay = (typeof LAY)[keyof typeof LAY];
const layOf = (box: DesignBox): Lay => LAY[box.form === "phone" ? "phone" : "desk"];
/** Where one stands in the row, how wide with its words, and how large itself. */
type Stand = { readonly x: number; readonly w: number; readonly one: Size };

/**
 * How they stand in `room`: each as wide as its words ask in as few lines as all of them fit in, and what is left over
 * shared out. The words are never smaller for it nor cut: they stand in more lines, where those are too many the animal is
 * smaller, and where even so there is no room for all of them as many as stand whole in it are in sight, and the row slides
 * (the lead, 2026-12-23, of a window of 1280 by 720: "never a cut line and never smaller words").
 */
export function standsIn(kinds: readonly Asks[], room: number, lay: Lay): readonly Stand[] {
  const tries = [lay.one, ...lay.close].flatMap((one) => Array.from({ length: lay.lines }, (_, i) => ({ one, lines: i + 1 })));
  const needs = ({ one, lines }: (typeof tries)[number]): readonly number[] =>
    kinds.map(({ card, n }) => {
      const words = Math.max(Math.min(card.text.length, LETTER.together) * 0.51, (card.text.length * LETTER.words) / lines + (lines > 1 ? LETTER.end : 0));
      return one.w + 2 * lay.beside + Math.ceil(Math.max(DECK_WORDS.kind(called(card), n).length * lay.name * LETTER.name, words * lay.words));
    });
  const sum = (all: readonly number[]): number => all.reduce((a, b) => a + b, 0);
  const how = tries.find((t) => sum(needs(t)) <= room);
  if (how === undefined) {
    const close = tries.at(-1)!, w = Math.floor(room / Math.max(1, Math.floor(room / Math.max(...needs(close)))));
    return kinds.map((_, i) => ({ x: i * w, w, one: close.one }));
  }
  const need = needs(how), more = (room - sum(need)) / Math.max(1, kinds.length);
  let x = 0;
  return need.map((wants) => {
    const w = Math.floor(Math.max(wants, Math.min(lay.every, wants + more)));
    x += w;
    return { x: x - w, w, one: how.one };
  });
}

function One(props: { readonly kind: Kind; readonly stand: Stand; readonly lay: Lay; readonly high: number; readonly style: CSSProperties; readonly phone: boolean; readonly points: (at: CardView | null) => void }) {
  const { kind, stand, lay, high, phone, points } = props;
  const { card, n } = kind;
  const { w, h } = stand.one;
  const tip = useCardTip(card);
  return (
    <span {...asItIs(card)} data-one={card.uid} style={{ left: stand.x, width: stand.w, ...props.style }} onPointerEnter={(e) => e.pointerType !== "touch" && points(card)} onPointerLeave={() => points(null)} onFocus={() => points(card)} onBlur={() => points(null)}>
      <ActionButton actionKey={moveKey(card.uid, "home")} tip={tip} label={DECK_WORDS.leave(called(card))} control="stays" style={{ height: high, touchAction: phone ? "manipulation" : undefined }}>
        <span data-comes="" style={{ display: "grid", gridTemplateColumns: `${w}px minmax(0, 1fr)`, columnGap: lay.beside, alignItems: "center", height: "100%", paddingRight: lay.beside, boxSizing: "border-box", textAlign: "left" }}>
          <span data-moves="">
            <span data-hangs="" style={{ display: "block", width: w, height: h }}>
              <Figure card={card.card} w={w} h={h} />
            </span>
          </span>
          <span>
            <span className="stays-word" style={{ display: "block", fontSize: lay.name, fontWeight: 700 }}>{DECK_WORDS.kind(called(card), n)}</span>
            <span data-words="rules" style={{ fontSize: lay.words, lineHeight: lay.line }}><RulesText text={card.text} size={lay.words} tips={false} /></span>
          </span>
        </span>
      </ActionButton>
    </span>
  );
}

/** The one who came, by name, and what is asked for her or him; a press puts the card back where it was taken, by the step `took`. */
function Came(props: { readonly card: CardView; readonly lay: Lay; readonly high: number; readonly took: ActionKey | undefined; readonly style: CSSProperties }) {
  const { card, lay, high, took, style } = props;
  const store = useStore() as unknown as Store<Shape>;
  const back = backSays(called(card));
  const tip = useTip({ title: back, line: "" });
  const face = (
    <>
      <span data-moves="" style={{ display: "flex", alignItems: "center", gap: 6 }}>
        {/* The same mark as on UNDO and under what she bought (2026-12-23, the lead). */}
        {took !== undefined && <span data-comes-back="" style={{ flex: "none", display: "grid", placeItems: "center", width: lay.back, height: lay.back, borderRadius: "50%", background: "var(--ink)", color: "var(--game-glow)" }}><Arrow size={lay.back * 0.68} /></span>}
        <Figure card={card.card} w={Math.round(lay.came * 1.5)} h={lay.came} />
      </span>
      {/* On one line however long: "Greenland Shark" took two on a phone, and the question's last words went out of the sand (by hand, 2026-12-27). */}
      <span style={{ fontWeight: 700, whiteSpace: "nowrap", fontSize: Math.min(lay.name, Math.floor(lay.ask / (LETTER.name * called(card).length))) }}>{called(card)}</span>
      <span style={{ fontSize: lay.asks, lineHeight: 1.05, whiteSpace: "nowrap" }}>{DECK_WORDS.insteadOf[0]}<br />{DECK_WORDS.insteadOf[1]}</span>
    </>
  );
  const lies: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", height: "100%" };
  return (
    <span className="stays-word" style={{ position: "absolute", height: high, width: lay.ask, fontSize: lay.name, ...style }}>
      {took === undefined ? <span aria-hidden="true" style={lies}>{face}</span> : <UiButton control={`shelf:${card.card}`} label={back} tip={tip} onClick={() => putBack(store, took)} style={{ ...lies, font: "inherit", pointerEvents: "auto" }}>{face}</UiButton>}
    </span>
  );
}

/** One on its way: home, or back among her cards. */
type Leaves = { readonly card: string; readonly i: number; readonly to: "home" | "back" };

/** Who leaves the row in a step from `was` to what is asked `now`: whoever she sent home, and with nothing asked any more the others too. */
function leavesRow(was: readonly Kind[], now: readonly Kind[], sent: readonly number[]): readonly Leaves[] {
  const of = (k: Kind, i: number): Leaves => ({ card: k.card.card, i, to: sent.includes(k.card.uid) ? "home" : "back" });
  return was.map(of).filter((x) => x.to === "home" || now.length === 0);
}

/** Those who leave the row, for as long as they are seen to. */
function useLeaves(asked: readonly Kind[], sent: readonly number[], ms: number): { readonly n: number; readonly all: readonly Leaves[] } {
  const [leaves, set] = useState<{ readonly n: number; readonly all: readonly Leaves[] }>({ n: 0, all: [] });
  const was = useRef(asked);
  const key = `${asked.map((k) => `${k.card.uid}x${k.n}`).join()}|${sent.join()}`;
  useEffect(() => {
    const all = leavesRow(was.current, asked, sent);
    was.current = asked;
    if (ms === 0 || all.length === 0) return;
    set((x) => ({ n: x.n + 1, all }));
    const t = setTimeout(() => set((x) => ({ ...x, all: [] })), ms);
    return () => clearTimeout(t);
  }, [key]);
  return leaves;
}

/** Where the bank lies in the page and whether it comes in over its left edge, where the question and the row stand on it, how each stands in the row, and where her cards are, all in the page's px. */
export type Place = { readonly bank: Rect; readonly open: boolean; readonly ask: Point; readonly row: Rect; readonly stands: readonly Stand[]; readonly cards: Point };

/**
 * At the page's foot. On the map from its left edge, where her cards are, and on a phone all the way across, where the map
 * ends above it (`footTaken`). At a stop beside her plate, and on a phone right of Maren and round LEAVE, which stays free.
 */
function placeOfRow(box: DesignBox, view: string, kinds: readonly Asks[]): Place {
  const { w, h } = box.size;
  const lay = layOf(box);
  const map = view === "board";
  const phone = box.form === "phone";
  // A phone's row is a little lower at a stop, so that what a thing costs stands over it.
  const row = phone && !map ? lay.row - 2 : lay.row;
  const x = phone ? (map ? PHONE_LINE_W + PHONE.edge : 116) : byHerCards(view).left + (map ? 14 : 34);
  // On a desk left of the boss, and at a stop of LEAVE; a low window's last row and its last button end just over it.
  const room = (phone ? w - PHONE.edge : map ? w * 0.72 : w - 190) - x - lay.ask;
  const stands = standsIn(kinds, room, lay);
  const all = stands.reduce((n, s) => n + s.w, 0), each = stands[0]?.w ?? 1;
  // Where the row slides, those in sight stand whole in it and nothing is seen of the next.
  const wide = all <= room ? all : Math.floor(room / each) * each;
  // Her cards are a sign of the corner (corner.tsx).
  const sign = cornerRoom(phone), cards = { x: w - sign.wide + sign.each / 2, y: sign.top + sign.each / 2 };
  const at = (y: number, bank: Rect, cards: Point): Place => ({ bank, open: map, ask: { x, y }, row: { x: x + lay.ask, y, w: wide, h: row }, stands, cards });
  if (phone) {
    const high = map ? lay.high : row + 3 + PHONE.tap;
    return at(h - high + (map ? 7 : 3), map ? { x: 0, y: h - high, w: w + 80, h: high } : { x: x - 52, y: h - high, w: w - x + 132, h: high }, cards);
  }
  const high = h < 860 ? lay.row + 4 : lay.high;
  const from = map ? 0 : x - 60;
  return at(h - lay.high + 14, { x: from, y: h - high, w: x + lay.ask + wide + 72 - from, h: high }, cards);
}

/** How much of the page's foot the bank takes, hers or the note's (deck.tsx): on a phone the map ends above it. */
export function footTaken(m: Model, box: DesignBox): number {
  const o = pageObs(m);
  if (o === null || o.screen.view === "encounter") return 0;
  if (kindsAsked(o).length > 0) return placeOfRow(box, o.screen.view, kindsAsked(o)).bank.h;
  const form = box.form === "phone" ? "phone" : "desk";
  return wentOf(m, form === "phone") === null ? 0 : NOTE_HIGH[form];
}

export function Stays(props: { readonly m: Model; readonly box: DesignBox }) {
  const { m, box } = props;
  const o = pageObs(m);
  const phone = box.form === "phone";
  const { speed, motion } = m.shell.settings;
  const factor = levelOf(motion) === "off" ? 0 : speedFactor[speed];
  const asked = kindsAsked(o);
  // Who stood on the bank as it came up: it does not shrink under them, and none moves as another goes home.
  const stood = useRef<readonly Kind[]>([]), up = useRef(false);
  const line = useRef<HTMLDivElement>(null), more = useTip({ title: DECK_WORDS.more, line: "" });
  const [pointed, points] = useState<CardView | null>(null);
  const leaves = useLeaves(asked, o?.deck?.sent ?? [], (MOVES.off + 60) * factor);
  const placeOf = (card: string): number => stood.current.findIndex((k) => k.card.card === card);
  if (asked.length > 0 && (!up.current || asked.some((k) => placeOf(k.card.card) < 0))) stood.current = asked;
  up.current = asked.length > 0;
  if (o === null || o.screen.view === "encounter" || (asked.length === 0 && leaves.all.length === 0)) return null;
  const lay = layOf(box);
  const came = o.run.deck.find((c) => c.uid === o.deck?.came[0]);
  const at = placeOfRow(box, o.screen.view, stood.current);
  const { bank, row, stands } = at;
  const times = (late: number, ms: number): Readonly<Record<string, string>> => ({ "--late": `${Math.round(late * factor)}ms`, "--ms": `${Math.round(ms * factor)}ms` });
  const standOf = (card: string): Stand => stands[placeOf(card)] ?? { x: 0, w: lay.every, one: lay.one };
  /** The way from a place in the row to her cards, where the `i`th comes from and goes back to. */
  const way = (i: number, { x, w }: { readonly x: number; readonly w: number }, late: number, ms: number): CSSProperties =>
    vars({ "--dx": `${Math.round(at.cards.x - row.x - x - w / 2)}px`, "--dy": `${Math.round(at.cards.y - row.y - lay.one.h / 2)}px`, "--beat": `${-610 * i}ms`, ...times(late, ms) });
  const over = asked.length === 0;
  const last = stands.at(-1);
  const slides = !over && last !== undefined && last.x + last.w > row.w + 1;
  /** Slides the row on by what is in sight of it, and from its end back to its start. */
  const on = (): void => {
    const el = line.current;
    if (el !== null) el.scrollTo({ left: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 ? 0 : el.scrollLeft + el.clientWidth, behavior: factor === 0 ? "auto" : "smooth" });
  };
  return (
    <div data-region="stays" data-stays={factor === 0 ? "still" : "alive"} role="group" aria-label={came === undefined ? "" : `${came.name} ${DECK_WORDS.insteadOf.join(" ")}`} style={{ position: "absolute", left: bank.x, top: bank.y, width: bank.w, height: bank.h, zIndex: 4, pointerEvents: "none" }}>
      <style>{CSS}</style>
      <span data-lies={over ? "sinks" : "rises"} style={vars(over ? times(MOVES.off - MOVES.sinks, MOVES.sinks) : times(MOVES.first - 100, MOVES.rises))}>
        <Bank o={o} w={bank.w} h={bank.h} open={at.open} />
      </span>
      {!over && came !== undefined && (
        <Came card={came} lay={lay} high={row.h} took={o.undoable.findLast((k) => k === `takeCard:${came.card}` || k === `buyCard:${came.card}`)} style={{ left: at.ask.x - bank.x, top: at.ask.y - bank.y, ...way(0, { x: -lay.ask, w: lay.ask }, MOVES.first, MOVES.comes) }} />
      )}
      {pointed !== null && box.form !== "phone" && asked.some((k) => k.card.uid === pointed.uid) && (
        <span style={{ position: "absolute", left: at.ask.x - bank.x, bottom: bank.h + 10 }}>
          <Card face={faceOf(pointed, pointed.uid)} w={lay.card.w} h={lay.card.h} zone="stays" tips={false} kindWord={false} />
        </span>
      )}
      {/* Where it slides, it ends before the next one, which hangs 2 px to and fro. */}
      <div ref={line} data-stays-row="" style={{ position: "absolute", left: row.x - bank.x, top: row.y - bank.y, width: row.w, height: row.h, pointerEvents: over ? "none" : "auto", ...(slides ? { overflowX: "auto", overflowY: "hidden", scrollbarWidth: "none", scrollSnapType: "x mandatory", overscrollBehavior: "contain", clipPath: "inset(0 3px 0 0)" } : {}) }}>
        {asked.map((kind, i) => <One key={kind.card.card} kind={kind} stand={standOf(kind.card.card)} lay={lay} high={row.h} phone={phone} points={points} style={way(i, standOf(kind.card.card), MOVES.first + i * MOVES.each, MOVES.comes)} />)}
        {leaves.all.map((x) => (
          <span key={`${leaves.n}:${x.i}`} data-one="" aria-hidden="true" style={{ left: standOf(x.card).x, zIndex: 1, pointerEvents: "none", ...way(x.i, standOf(x.card), x.to === "home" ? 0 : 40 * x.i, x.to === "home" ? MOVES.off : MOVES.back) }}>
            <span data-goes={x.to} style={{ display: "block" }}><Figure card={x.card} {...standOf(x.card).one} /></span>
          </span>
        ))}
      </div>
      {slides && (
        <UiButton control="stays-more" label={DECK_WORDS.more} tip={more} onClick={on} style={{ position: "absolute", left: row.x - bank.x + row.w + 4, top: row.y - bank.y + (row.h - 40) / 2, width: 40, height: 40, pointerEvents: "auto" }}>
          <svg aria-hidden="true" width={22} height={22} viewBox="0 0 24 24" style={{ display: "block", marginInline: "auto" }}><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
        </UiButton>
      )}
    </div>
  );
}
