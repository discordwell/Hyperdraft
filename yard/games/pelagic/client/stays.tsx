// Who stays home for a card she has just taken (the critic of 2026-12-23: the game picked one by itself, and nothing is
// chosen for the player). Those she started with come out of her cards, one of each kind, and wait beside them on the page
// she is on; pointing at one shows its card. A press sends it home, and it is seen to swim off. None is marked, and nothing
// waits for an answer: as she goes on, everyone comes along. Who may stay is the module's to say (mechanics/fall/home.ts).

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { DesignBox, Point } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { cardOf } from "../mechanics/fall/data.ts";
import { faceOf } from "./cards.tsx";
import { DECK_WORDS, inOrder } from "./deck.tsx";
import { LINE_W, byHerCards } from "./frame.ts";
import type { Model, PgObs } from "./shape.tsx";
import { ART, THING, moveKey, pageObs } from "./shape.tsx";

/** One kind she is asked about: `n` of them go down, and a press sends `card` home. */
type Kind = { readonly card: CardView; readonly n: number };

/** Who may stay home now, in the order her cards stand in everywhere (deck.tsx), which says nothing of whom the advice would send. */
export const kindsAsked = (o: PgObs | null): readonly Kind[] =>
  (o?.deck?.asks ?? []).flatMap(({ uid, n }) => {
    const card = o!.run.deck.find((c) => (c.uid as number) === uid);
    return card === undefined ? [] : [{ card, n }];
  }).sort((a, b) => inOrder(a.card, b.card));

/** From one to the next, how large one is, how large it is written, and where its card is drawn. */
const LAY = {
  desk: { every: 142, one: { w: 104, h: 68 }, name: 17, head: 22, high: 100, card: { w: 200, h: 279 } },
  phone: { every: 96, one: { w: 52, h: 36 }, name: 13, head: 16, high: 54, card: { w: 132, h: 184 } },
} as const;
/** ms at Normal: one comes out of her cards, the first after the card taken has set out and each so much after the last; one swims off home; one goes back in. */
const MOVES = { comes: 420, first: 260, each: 70, off: 760, back: 240 } as const;

const CSS = `
[data-stays] button { display: block; width: 100%; padding: 0; border: none; background: none; min-height: 0; min-width: 0; color: var(--paper); text-transform: none; }
[data-stays] [data-one] { position: absolute; top: 0; }
[data-stays] [data-moves] { display: block; transition: scale 130ms cubic-bezier(.3,1.5,.5,1); }
[data-stays] button:hover:not(:focus-visible) { outline: none; }
@media (hover: hover) { [data-stays] button:hover [data-moves] { scale: 1.16; } }
[data-stays] button:focus-visible [data-moves] { scale: 1.16; }
[data-stays] button:active [data-moves] { scale: .94; transition-duration: 60ms; }
[data-stays] .stays-word { font-family: var(--font-display); line-height: 1.15; white-space: nowrap; color: var(--paper); -webkit-text-stroke: 4px var(--ink); paint-order: stroke fill; }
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

function One(props: { readonly kind: Kind; readonly i: number; readonly lay: Lay; readonly style: CSSProperties; readonly phone: boolean }) {
  const { kind, i, lay, phone } = props;
  const { card, n } = kind;
  const face = <Card face={faceOf(card, card.uid)} w={lay.card.w} h={lay.card.h} zone="stays" tips={false} kindWord={false} wordsFirst />;
  const tip = useTip({ title: DECK_WORDS.leave(card.name), line: "", extra: { key: `${card.uid}`, node: face } }, { page: THING.card(card.card) });
  return (
    <span data-one={card.uid} style={{ left: i * lay.every, width: lay.every, ...props.style }}>
      <ActionButton actionKey={moveKey(card.uid, "home")} tip={tip} label={DECK_WORDS.leave(card.name)} control="stays" style={{ height: lay.high, touchAction: phone ? "manipulation" : undefined }}>
        <span data-comes="" style={{ display: "block" }}>
          <span data-moves="">
            <span data-hangs="" style={{ display: "block", width: lay.one.w, height: lay.one.h, marginInline: "auto" }}>
              <Figure card={card.card} w={lay.one.w} h={lay.one.h} />
            </span>
          </span>
        </span>
        <span className="stays-word" style={{ display: "block", textAlign: "center", fontSize: lay.name, marginTop: 4 }}>{DECK_WORDS.kind(card.name, n)}</span>
      </ActionButton>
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

/** Where the row stands: on a desk by her cards at the foot of the line, at the shop beside Maren; on a phone at the right of the foot. */
export function rowAt(box: DesignBox, view: string): { readonly left: number; readonly top: number; readonly cards: Point } {
  const { w, h } = box.size;
  const lay = LAY[box.form === "phone" ? "phone" : "desk"];
  if (box.form === "phone") return { left: w - PHONE.edge - 4 * lay.every, top: h - lay.high - (view === "board" ? PHONE.gap : 2 * PHONE.gap + PHONE.tap), cards: { x: w * 0.68, y: 24 } };
  const by = byHerCards(view);
  return { left: by.left, top: h - lay.high - by.bottom, cards: { x: LINE_W / 2, y: h - 34 } };
}

export function Stays(props: { readonly m: Model; readonly box: DesignBox }) {
  const { m, box } = props;
  const o = pageObs(m);
  const phone = box.form === "phone";
  const { speed, motion } = m.shell.settings;
  const factor = levelOf(motion) === "off" ? 0 : speedFactor[speed];
  const asked = kindsAsked(o);
  const leaves = useLeaves(asked, o?.deck?.sent ?? [], MOVES.off * factor);
  if (o === null || o.screen.view === "encounter" || (asked.length === 0 && leaves.all.length === 0)) return null;
  const lay = LAY[phone ? "phone" : "desk"];
  const at = rowAt(box, o.screen.view);
  // On a phone what is sold lies over the row, and LEAVE at its left under it.
  const under = phone && o.screen.view !== "board";
  /** The way from the `i`th's place to her cards, where it comes from and goes back to. */
  const way = (i: number, late: number, ms: number): CSSProperties =>
    vars({ "--dx": `${Math.round(at.cards.x - at.left - (i + 0.5) * lay.every)}px`, "--dy": `${Math.round(at.cards.y - at.top - lay.one.h / 2)}px`, "--late": `${Math.round(late * factor)}ms`, "--ms": `${Math.round(ms * factor)}ms`, "--beat": `${-610 * i}ms` });
  return (
    <div data-region="stays" data-stays={factor === 0 ? "still" : "alive"} role="group" aria-label={DECK_WORDS.who} style={{ position: "absolute", left: at.left, top: at.top, width: 4 * lay.every, height: lay.high, zIndex: 6 }}>
      <style>{CSS}</style>
      {asked.length > 0 && (
        <span aria-hidden="true" className="stays-word" style={{ position: "absolute", ...(phone ? { right: 0 } : { left: 18 }), ...(under ? { top: "100%" } : { bottom: "100%" }), marginBlock: 4, fontSize: lay.head, ...way(0, MOVES.first, MOVES.comes) }}>{DECK_WORDS.who}</span>
      )}
      {asked.map((kind, i) => <One key={kind.card.card} kind={kind} i={i} lay={lay} phone={phone} style={way(i, MOVES.first + i * MOVES.each, MOVES.comes)} />)}
      {leaves.all.map((x) => (
        <span key={`${leaves.n}:${x.i}`} data-one="" aria-hidden="true" style={{ left: x.i * lay.every + (lay.every - lay.one.w) / 2, zIndex: 1, pointerEvents: "none", ...way(x.i, x.to === "home" ? 0 : 40 * x.i, x.to === "home" ? MOVES.off : MOVES.back) }}>
          <span data-goes={x.to} style={{ display: "block" }}><Figure card={x.card} w={lay.one.w} h={lay.one.h} /></span>
        </span>
      ))}
    </div>
  );
}
