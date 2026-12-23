// Who stays home for a card she has just taken (the critic of 2026-12-23: the game picked one by itself, and nothing is
// chosen for the player). Those she started with come out of her cards, one of each kind, and wait beside them on the page
// she is on, each with its words beside it; pointing at one shows its card, always in the same place over the bank's left
// end. The question is the one who came and "instead of", said by the row itself. A press sends it home, and it is seen to swim off. None is marked, and nothing
// waits for an answer: as she goes on, everyone comes along. Who may stay is the module's to say (mechanics/fall/home.ts).
// They and the question lie on a bank of the hand's sand at the page's foot (bank.tsx), which covers nothing one goes for.

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../packages/shell/src/app/store.ts";
import type { ActionKey, DesignBox, Point, Rect } from "../../../packages/shell/src/game.ts";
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
import { faceOf } from "./cards.tsx";
import { DECK_WORDS, NOTE_HIGH, inOrder, wentOf } from "./deck.tsx";
import { LINE_W, PHONE_LINE_W, byHerCards } from "./frame.ts";
import { useCardTip } from "./meant.ts";
import type { Model, PgObs, Shape } from "./shape.tsx";
import { ART, moveKey, pageObs } from "./shape.tsx";
import { backSays, putBack } from "./shelf.ts";

/** One kind she is asked about: `n` of them go down, and a press sends `card` home. */
type Kind = { readonly card: CardView; readonly n: number };

/** Who may stay home now, in the order her cards stand in everywhere (deck.tsx), which says nothing of whom the advice would send. */
export const kindsAsked = (o: PgObs | null): readonly Kind[] =>
  (o?.deck?.asks ?? []).flatMap(({ uid, n }) => {
    const card = o!.run.deck.find((c) => (c.uid as number) === uid);
    return card === undefined ? [] : [{ card, n }];
  }).sort((a, b) => inOrder(a.card, b.card));

/** At the most from one to the next, how large one is, how large its name and its words are, how wide the question stands, how high the bank is, and how large the card shown over it is. */
const LAY = {
  desk: { every: 286, one: { w: 80, h: 68 }, name: 18, words: 16, ask: 132, high: 118, card: { w: 224, h: 312 } },
  phone: { every: 170, one: { w: 40, h: 36 }, name: 15, words: 12, ask: 94, high: 80, card: { w: 132, h: 184 } },
} as const;
/** The water between one and its words. */
const BESIDE = 8;
/** ms at Normal: the bank comes up once the card taken has set out, and one after another out of her cards on it; one swims off home; one goes back in; the bank sinks behind them. */
const MOVES = { rises: 360, first: 260, comes: 420, each: 70, off: 760, back: 240, sinks: 320 } as const;

const CSS = `
[data-stays] button { display: block; width: 100%; padding: 0; border: none; background: none; min-height: 0; min-width: 0; color: var(--ink); text-transform: none; }
[data-stays] [data-one] { position: absolute; top: 0; }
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
[data-stays] [data-words] { display: block; line-height: 1.15; }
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
/** How high the row stands on its bank. */
const rowHigh = (lay: Lay): number => lay.high - (lay === LAY.phone ? 8 : 16);

function One(props: { readonly kind: Kind; readonly i: number; readonly lay: Lay; readonly every: number; readonly style: CSSProperties; readonly phone: boolean; readonly points: (at: CardView | null) => void }) {
  const { kind, i, lay, every, phone, points } = props;
  const { card, n } = kind;
  // Where they stand close, the words have the room and not the animal.
  const w = every < 230 ? Math.min(48, lay.one.w) : lay.one.w, h = Math.min(w, lay.one.h);
  const tip = useCardTip(card);
  return (
    <span data-one={card.uid} style={{ left: i * every, width: every, ...props.style }} onPointerEnter={(e) => e.pointerType !== "touch" && points(card)} onPointerLeave={() => points(null)} onFocus={() => points(card)} onBlur={() => points(null)}>
      <ActionButton actionKey={moveKey(card.uid, "home")} tip={tip} label={DECK_WORDS.leave(card.name)} control="stays" style={{ height: rowHigh(lay), touchAction: phone ? "manipulation" : undefined }}>
        <span data-comes="" style={{ display: "grid", gridTemplateColumns: `${w}px minmax(0, 1fr)`, columnGap: BESIDE, alignItems: "center", height: "100%", paddingRight: BESIDE, boxSizing: "border-box", textAlign: "left" }}>
          <span data-moves="">
            <span data-hangs="" style={{ display: "block", width: w, height: h }}>
              <Figure card={card.card} w={w} h={h} />
            </span>
          </span>
          <span>
            <span className="stays-word" style={{ display: "block", fontSize: lay.name, fontWeight: 700 }}>{DECK_WORDS.kind(card.name, n)}</span>
            <span data-words="rules" style={{ fontSize: lay.words }}><RulesText text={card.text} size={lay.words} tips={false} /></span>
          </span>
        </span>
      </ActionButton>
    </span>
  );
}

/** The one who came, and what is asked for her or him; a press puts the card back where it was taken, by the step `took`. */
function Came(props: { readonly card: CardView; readonly lay: Lay; readonly took: ActionKey | undefined; readonly style: CSSProperties }) {
  const { card, lay, took, style } = props;
  const store = useStore() as unknown as Store<Shape>;
  const back = backSays(card.name);
  const tip = useTip({ title: back, line: "" });
  const face = (
    <>
      <span data-moves=""><Figure card={card.card} w={lay.ask - 24} h={lay.one.h} /></span>
      {DECK_WORDS.insteadOf}
    </>
  );
  const lies: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, height: "100%" };
  return (
    <span className="stays-word" style={{ position: "absolute", height: rowHigh(lay), width: lay.ask, fontSize: lay.name + 2, ...style }}>
      {took === undefined ? <span aria-hidden="true" style={lies}>{face}</span> : <UiButton control={`shelf:${card.card}`} label={back} tip={tip} onClick={() => putBack(store, took)} style={{ ...lies, font: "inherit", pointerEvents: "auto" }}>{face}</UiButton>}
    </span>
  );
}

/** One on its way: home, or back among her cards. */
type Leaves = { readonly card: string; readonly i: number; readonly to: "home" | "back" };

/** Who leaves the row in a step from `was` to what is asked `now`: whoever she sent home, and with nothing asked any more the others too. */
export function leavesRow(was: readonly Kind[], now: readonly Kind[], sent: readonly number[]): readonly Leaves[] {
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

/** Where the bank lies in the page and whether it comes in over its left edge, where the question and the first of the row stand on it, from one to the next, and where her cards are, all in the page's px. */
export type Place = { readonly bank: Rect; readonly open: boolean; readonly ask: Point; readonly row: Point; readonly every: number; readonly cards: Point };

/**
 * At the page's foot. On the map from its left edge, where her cards are, and on a phone all the way across, where the map
 * ends above it (`footTaken`). `n`: how many stand on it. At a stop beside her plate, and on a phone right of Maren and round LEAVE, which stays free.
 */
export function placeOfRow(box: DesignBox, view: string, n: number): Place {
  const { w, h } = box.size;
  const lay = layOf(box);
  const map = view === "board";
  if (box.form === "phone") {
    const high = lay.high + (map ? 0 : PHONE.tap - 1);
    const x = map ? PHONE_LINE_W + PHONE.edge : 176;
    const every = Math.min(lay.every, Math.floor((w - PHONE.edge - x - lay.ask) / Math.max(4, n)));
    const y = h - high + (map ? 7 : 4);
    return { bank: map ? { x: 0, y: h - high, w: w + 80, h: high } : { x: x - 68, y: h - high, w: w - x + 148, h: high }, open: map, ask: { x, y }, row: { x: x + lay.ask, y }, every, cards: { x: PHONE_LINE_W / 2, y: h - 24 } };
  }
  const x = byHerCards(view).left + (map ? 14 : 34);
  // Left of the boss, and at a stop of LEAVE; a low window's last row and its last button end just over it.
  const every = Math.min(lay.every, Math.floor(((map ? w * 0.72 : w - 190) - x - lay.ask) / Math.max(4, n)));
  const high = h < 860 ? lay.high - 12 : lay.high;
  const from = map ? 0 : x - 60;
  const y = h - high + 14 - (lay.high - high);
  return { bank: { x: from, y: h - high, w: x + lay.ask + n * every + 72 - from, h: high }, open: map, ask: { x, y }, row: { x: x + lay.ask, y }, every, cards: { x: LINE_W / 2, y: h - 34 } };
}

/** How much of the page's foot the bank takes, hers or the note's (deck.tsx): on a phone the map ends above it. */
export function footTaken(m: Model, box: DesignBox): number {
  const o = pageObs(m);
  if (o === null || o.screen.view === "encounter") return 0;
  if (kindsAsked(o).length > 0) return placeOfRow(box, o.screen.view, kindsAsked(o).length).bank.h;
  return wentOf(m) === null ? 0 : NOTE_HIGH[box.form === "phone" ? "phone" : "desk"];
}

export function Stays(props: { readonly m: Model; readonly box: DesignBox }) {
  const { m, box } = props;
  const o = pageObs(m);
  const phone = box.form === "phone";
  const { speed, motion } = m.shell.settings;
  const factor = levelOf(motion) === "off" ? 0 : speedFactor[speed];
  const asked = kindsAsked(o);
  // The most that stood on the bank since it came up: it does not shrink under them.
  const most = useRef(0);
  const [pointed, points] = useState<CardView | null>(null);
  const leaves = useLeaves(asked, o?.deck?.sent ?? [], (MOVES.off + 60) * factor);
  if (o === null || o.screen.view === "encounter" || (asked.length === 0 && leaves.all.length === 0)) {
    most.current = 0;
    return null;
  }
  const lay = layOf(box);
  const came = o.run.deck.find((c) => c.uid === o.deck?.came[0]);
  most.current = Math.max(most.current, asked.length);
  const at = placeOfRow(box, o.screen.view, most.current);
  const { bank, row, every } = at;
  const times = (late: number, ms: number): Readonly<Record<string, string>> => ({ "--late": `${Math.round(late * factor)}ms`, "--ms": `${Math.round(ms * factor)}ms` });
  /** The way from the `i`th's place to her cards, where it comes from and goes back to. */
  const way = (i: number, late: number, ms: number): CSSProperties =>
    vars({ "--dx": `${Math.round(at.cards.x - row.x - (i + 0.5) * every)}px`, "--dy": `${Math.round(at.cards.y - row.y - lay.one.h / 2)}px`, "--beat": `${-610 * i}ms`, ...times(late, ms) });
  const over = asked.length === 0;
  return (
    <div data-region="stays" data-stays={factor === 0 ? "still" : "alive"} role="group" aria-label={came === undefined ? "" : `${came.name} ${DECK_WORDS.insteadOf}`} style={{ position: "absolute", left: bank.x, top: bank.y, width: bank.w, height: bank.h, zIndex: 4, pointerEvents: "none" }}>
      <style>{CSS}</style>
      <span data-lies={over ? "sinks" : "rises"} style={vars(over ? times(MOVES.off - MOVES.sinks, MOVES.sinks) : times(MOVES.first - 100, MOVES.rises))}>
        <Bank o={o} w={bank.w} h={bank.h} open={at.open} />
      </span>
      {!over && came !== undefined && (
        <Came card={came} lay={lay} took={o.undoable.findLast((k) => k === `takeCard:${came.card}` || k === `buyCard:${came.card}`)} style={{ left: at.ask.x - bank.x, top: at.ask.y - bank.y, ...way(0, MOVES.first, MOVES.comes) }} />
      )}
      {pointed !== null && box.form !== "phone" && asked.some((k) => k.card.uid === pointed.uid) && (
        <span style={{ position: "absolute", left: at.ask.x - bank.x, bottom: bank.h + 10 }}>
          <Card face={faceOf(pointed, pointed.uid)} w={lay.card.w} h={lay.card.h} zone="stays" tips={false} kindWord={false} />
        </span>
      )}
      <div style={{ position: "absolute", left: row.x - bank.x, top: row.y - bank.y, width: most.current * every, height: rowHigh(lay), pointerEvents: over ? "none" : "auto" }}>
        {asked.map((kind, i) => <One key={kind.card.card} kind={kind} i={i} lay={lay} every={every} phone={phone} points={points} style={way(i, MOVES.first + i * MOVES.each, MOVES.comes)} />)}
        {leaves.all.map((x) => (
          <span key={`${leaves.n}:${x.i}`} data-one="" aria-hidden="true" style={{ left: x.i * every + (every - lay.one.w) / 2, zIndex: 1, pointerEvents: "none", ...way(x.i, x.to === "home" ? 0 : 40 * x.i, x.to === "home" ? MOVES.off : MOVES.back) }}>
            <span data-goes={x.to} style={{ display: "block" }}><Figure card={x.card} w={lay.one.w} h={lay.one.h} /></span>
          </span>
        ))}
      </div>
    </div>
  );
}
