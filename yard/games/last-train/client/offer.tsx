// What a fight or a stop gives, taken where she has come to a stand: on the land it was won on, with who fell last lying
// where he fell (scene.tsx `landScene`), a flatcar draws up alongside with the tickets or the fittings on it and what the
// fight paid lettered on its side, and the lever is the way on. Lemon corners stand round what can be taken. While the way
// on is pointed at they go out, and his car with all that is on it stands dim and a little farther back: that is what she
// leaves; the money is hers, and stays. One page for a desk and a phone: offer.ts lays it out for either.

import type { CSSProperties, ReactNode } from "react";
import { useRef, useState } from "react";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import { relicsOffered, wordsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card, RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { TrainBar, bible, nameOfStop } from "./chart.tsx";
import { inARow } from "./come.ts";
import { offerOf, useComes } from "./going.ts";
import { CutTitle, Say } from "./kit.tsx";
import { landLay } from "./land.tsx";
import type { WayOn } from "./lever.tsx";
import { Lever } from "./lever.tsx";
import { NearCar, WARE, placed } from "./near.tsx";
import type { FittingLay, OfferLay } from "./offer.ts";
import { PLATE_LINE, offerLay, offerUnder } from "./offer.ts";
import { TAP } from "./phone/rect.tsx";
import { closingOf } from "./said.ts";
import type { Model, Shape, Won } from "./shape.tsx";
import { ZONE, faceOf, pageObs } from "./shape.tsx";
import { pullsByKey } from "./touch.ts";
import { kindSays } from "./shop.tsx";
import { cutOf, ticketPath } from "./ticket.tsx";

type Props = ViewProps<Shape>;

const RELIC = wordsOf(game).relic ?? "relic";

/** A fitting offered, with the action that takes it. */
type Found = { readonly relic: string; readonly name: string; readonly text: string; readonly key: ActionKey | null };

/** The fittings offered; null where cards are, or nothing. */
export function fittingsOf(m: Model): readonly Found[] | null {
  const screen = pageObs(m)?.inner.screen;
  if (screen?.view !== "reward" || screen.choice.choice === "card") return null;
  return relicsOffered(screen.choice).map((r) => ({ relic: String(r.relic), name: r.name, text: r.text, key: m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "takeRelic" && l.action.action.relic === r.relic)?.key ?? null }));
}

/** The way on from what is offered, which takes none of it; at rest where the rules let nothing be left. */
export function wayOn(m: Model): WayOn {
  const l = m.legal.find((x) => x.action.t === "inner" && (x.action.action.t === "skipCard" || x.action.action.t === "leaveRelic"));
  const cards = l?.action.t === "inner" && l.action.action.t === "skipCard";
  return { key: l?.key ?? null, words: ["KEEP", "ROLLING"], title: "Keep rolling", line: cards ? "Take no card, and go on." : `Take no ${RELIC}, and go on.`, leaves: cards ? "skip" : "leave" };
}

/** Enter pulls the lever where no control has the keys. */
export const wayKeys: Views<Shape>["keys"] = (e, m, send) => {
  if (e.key !== "Enter" || e.repeat || e.ctrlKey || e.metaKey || e.altKey || pageObs(m)?.inner.screen.view !== "reward") return false;
  if (typeof Element !== "undefined" && e.target instanceof Element && e.target.closest("button, a, input, select, [role=button]") !== null) return false;
  const { key } = wayOn(m);
  if (key === null) return false;
  if (inARow()) return true;
  pullsByKey();
  send({ kind: "act", key });
  return true;
};

export function Offer(props: Props) {
  const { model: m, box, send } = props;
  const o = pageObs(m)?.inner;
  const page = useRef<HTMLDivElement>(null);
  /** The way on is pointed at, or a finger is down on it. */
  const [leaves, setLeaves] = useState(false);
  useComes(page, m, offerOf(o));
  if (o === undefined || o.screen.view !== "reward") return <TrainBar model={m} send={send} />;
  const { choice } = o.screen;
  const found = fittingsOf(m);
  const cards = choice.choice === "card" ? choice.options : [];
  const won = m.won ?? null;
  const { rail, up } = landLay(m, box, offerUnder(box));
  const L = offerLay(box, rail, found === null ? { tickets: cards.length } : { fittings: found });
  const keyOf = (card: string): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "takeCard" && (l.action.action as { card?: string }).card === card)?.key ?? null;
  const way = wayOn(m);
  const brought = { "data-brought": "", "data-dropped": leaves && way.key !== null ? "" : undefined, style: { position: "relative", "--back": `${-L.back}px` } as CSSProperties };
  return (
    <>
      <div ref={page} data-region="reward" style={{ position: "absolute", inset: 0 }}>
        <h2 className="sr-only">{won === null ? foundAt(o) : `${won.fight}: beaten`}</h2>
        <div data-comes="along" data-rolls="">
          <div {...brought}>
            <NearCar r={L.car} />
          </div>
          {L.side !== null ? <OnItsSide at={L.side} phone={L.phone}>{won === null ? <span>{foundAt(o)}</span> : <Paid won={won} o={o} px={L.side.px} phone={L.phone} />}</OnItsSide> : won !== null && <PaidUnseen won={won} />}
          <div {...brought} data-zone={ZONE.reward} data-at-once="">
            {cards.map((face, i) => (
              <Ticket key={`${face.card}-${i}`} face={face} uid={1000 + i} actionKey={keyOf(face.card)} r={L.tickets[i]!} phone={L.phone} />
            ))}
            {(found ?? []).map((f, i) => (
              <Fitting key={f.relic} found={f} l={L.fittings[i]!} phone={L.phone} />
            ))}
          </div>
        </div>
        {won !== null && won.heal > 0 && <Healed won={won} o={o} l={L.healed} phone={L.phone} />}
        {won !== null && <Closing won={won} L={L} rail={rail} w={box.size.w} />}
      </div>
      <Lever at={L.lever} phone={L.phone} notches={way} pulled={null} lit={leaves ? "on" : null} onRest={(_, on) => setLeaves(on)} />
      <TrainBar model={m} send={send} up={up} />
    </>
  );
}

// ---- what lies on the car ----------------------------------------------------------------------------------------------

const [LEMON, DEEP] = ["var(--game-ink-lemon)", "var(--game-ink-plum-deep)"];

/** Lemon round the four corners of `out`, a shape `w` by `h`, `arm` px of it along each side: what can be taken. `lines`: each line's ink and width, the lowest first. */
function Corners(props: { readonly out: string; readonly w: number; readonly h: number; readonly arm: number; readonly lines: readonly (readonly [ink: string, wide: number])[] }) {
  const { w, h, arm } = props;
  const off = arm * 0.3;
  const all = arm + off;
  const corner = (x: number, y: number): string => `M${x} ${y}h${all}v${all}h${-all}Z`;
  return (
    <svg data-corners="" aria-hidden="true" width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", clipPath: `path("${corner(-off, -off)}${corner(w - arm, -off)}${corner(-off, h - arm)}${corner(w - arm, h - arm)}")` }}>
      {props.lines.map(([ink, wide], i) => (
        <path key={i} d={props.out} style={{ fill: "none", stroke: ink, strokeWidth: wide }} />
      ))}
    </svg>
  );
}

/** A ticket of the offer: the whole of it is what takes it. */
function Ticket(props: { readonly face: CardFaceView; readonly uid: number; readonly actionKey: ActionKey | null; readonly r: OfferLay["tickets"][number]; readonly phone: boolean }) {
  const { face, r, phone } = props;
  const tip = useTip({ title: `Take ${face.name}`, line: `${phone ? kindSays(face.type) : ""}It goes into your deck.` });
  const { corner, notch } = cutOf(r.w, phone);
  const u = phone ? 0.6 : 1;
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} attrs={{ "data-ware": "" }} style={{ ...WARE, ...placed(r) }}>
      <span data-forward="" style={{ position: "relative", width: r.w, height: r.h, ["--rises" as string]: phone ? "-4px" : "-10px" }}>
        {props.actionKey !== null && <Corners out={ticketPath(r.w, r.h, corner, notch, null)} w={r.w} h={r.h} arm={phone ? 22 : 40} lines={[[DEEP, 17 * u], [LEMON, 13 * u], [DEEP, 5 * u]]} />}
        <Card face={faceOf(face, props.uid)} w={r.w} h={r.h} zone={ZONE.reward} tips kindWord={false} />
      </span>
    </ActionButton>
  );
}

/** A fitting of the offer: the thing on the planks, its plate on the car's side under it, and the two together what takes it. */
function Fitting(props: { readonly found: Found; readonly l: FittingLay; readonly phone: boolean }) {
  const { found: f, l, phone } = props;
  const { picture, plate } = l;
  const tip = useTip({ title: `Take ${f.name}`, line: `Bolt this ${RELIC} on for the rest of the run.` }, { page: `r:${f.relic}` });
  const over = phone ? 3 : 6;
  return (
    <ActionButton actionKey={f.key} tip={tip} attrs={{ "data-ware": "fitting", "data-offer": `relic/${f.relic}` }} style={{ ...WARE, ...placed(l.r) }}>
      <span data-forward="" aria-hidden="true" style={{ ...placed(picture), ["--rises" as string]: phone ? "-4px" : "-10px" }}>
        {f.key !== null && (
          <span style={{ position: "absolute", left: -over, top: -over }}>
            <Corners out={`M0 0H${picture.w + 2 * over}V${picture.h}H0Z`} w={picture.w + 2 * over} h={picture.h} arm={phone ? 11 : 20} lines={phone ? [[DEEP, 4], [LEMON, 2.5]] : [[DEEP, 6], [LEMON, 4]]} />
          </span>
        )}
        <Art artKey={`relic/${f.relic}`} w={Math.round(picture.w)} h={Math.round(picture.h)} fit="contain" style={{ objectPosition: "50% 100%" }} />
      </span>
      <span data-fitting-plate="" style={{ ...placed(plate), height: "auto", boxSizing: "border-box", padding: `${l.pad[1]}px ${l.pad[0]}px`, background: "var(--game-ink-bone)", color: "var(--game-ink-plum)", border: `${phone ? 2 : 3}px solid ${DEEP}`, borderRadius: phone ? 5 : 6, whiteSpace: "normal", fontFamily: "var(--font-body)", letterSpacing: "normal", wordSpacing: "normal", textTransform: "none" }}>
        <span className="display" style={{ display: "block", fontSize: l.px.name, lineHeight: 1.05, marginBottom: 3 }}>
          {f.name}
        </span>
        <span data-words="rules" style={{ display: "block", fontSize: l.px.words, lineHeight: PLATE_LINE }}>
          <RulesText text={f.text} size={14} tips={!phone} />
        </span>
      </span>
    </ActionButton>
  );
}

// ---- what was paid -----------------------------------------------------------------------------------------------------

/** What is lettered on his car's side: straight on its boards, in cut letters. */
const OnItsSide = (props: { readonly at: NonNullable<OfferLay["side"]>; readonly phone: boolean; readonly children: ReactNode }) => (
  <CutTitle as="span" px={props.at.px} own={false} style={{ position: "absolute", left: props.at.x, top: props.at.y, ...(props.at.from === "middle" ? { translate: "-50% 0" } : {}), display: "flex", alignItems: "center", gap: props.at.px * 0.5, whiteSpace: "nowrap", lineHeight: 1 }}>
    {props.children}
  </CutTitle>
);

/** A finger's room for a tooltip drawn `px` tall, which takes none of the row. */
const aFinger = (px: number): CSSProperties => ({ minWidth: TAP, minHeight: TAP, marginBlock: (px - TAP) / 2 });

/** The plum the cut letters have round them, round a drawing. */
const cutRound = (px: number): CSSProperties => ({ filter: [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => `drop-shadow(${x! * px}px ${y! * px}px 0 ${DEEP})`).join(" ") });

/** A fight's pay, on the car's side: the money, what of it her tab at the Company Store took, and the fittings nobody asked her about. */
function Paid(props: { readonly won: Won; readonly o: Observation; readonly px: number; readonly phone: boolean }) {
  const { won, px } = props;
  const says = payWords(won);
  const tip = useTip(says.tip);
  const round = Math.max(1.5, px * 0.045);
  return (
    <>
      {won.gold > 0 && (
        <span {...tip} data-paid="gold" role="img" aria-label={says.tip.title} style={{ display: "inline-flex", alignItems: "center", gap: px * 0.18, ...(props.phone ? aFinger(px) : {}) }}>
          <Glyph name="gold" size={px * 0.92} style={cutRound(round)} />
          <span>{says.n}</span>
          {says.tab !== null && <span style={{ fontSize: px * 0.5 }}>{says.tab}</span>}
        </span>
      )}
      {unasked(won, props.o).map((r) => <PaidFitting key={r.relic} relic={r.relic} name={r.name} text={r.text} px={px} phone={props.phone} />)}
    </>
  );
}

/** The fittings a fight paid without asking which. */
export const unasked = (won: Won, o: Observation): Observation["run"]["relics"] => o.run.relics.filter((r) => won.fittings?.includes(r.relic) === true);

/**
 * A fitting the fight paid without asking: its picture, and its name where there is room for one. Regression (a player's
 * run, 2026-12-23): the one the Bum Steer promises went to the bar in silence, and the page of what the fight paid did not
 * show it.
 */
function PaidFitting(props: { readonly relic: string; readonly name: string; readonly text: string; readonly px: number; readonly phone: boolean }) {
  const { px } = props;
  const size = Math.round(px * 1.1);
  const tip = useTip({ title: props.name, line: props.text });
  return (
    <span {...tip} data-paid-fitting={props.relic} role="img" aria-label={props.name} style={{ display: "inline-flex", alignItems: "center", gap: px * 0.12, ...(props.phone ? aFinger(px) : {}) }}>
      <Art artKey={`relic/${props.relic}`} w={size} h={size} fit="contain" alt="" style={{ width: size, height: size }} />
      {!props.phone && <span style={{ fontSize: px * 0.5 }}>{props.name}</span>}
    </span>
  );
}

/** The same said to a reader, where three plates leave the car's side no room for it: the bar's count shows it. */
const PaidUnseen = (props: { readonly won: Won }) => (props.won.gold > 0 ? <p className="sr-only">{payWords(props.won).tip.title}</p> : null);

/**
 * The fight's pay, and what of it her tab at the Company Store took: all of it, or what was left to pay. Regression (a
 * player's run, 2026-12-23): in debt the page showed no pay at all, and nothing said when the tab was paid off.
 */
export function payWords(w: Won): { readonly n: string; readonly tab: string | null; readonly tip: TipWords } {
  const [title, n] = [`Paid ${w.gold}`, `+${w.gold}`];
  if (w.tab === undefined) return { n, tab: null, tip: { title, line: "The fight's pay, for the Cash Cow's shop." } };
  const off = w.tab < w.gold;
  return { n, tab: off ? `${w.tab} to the tab: paid off` : "to the tab", tip: { title, line: off ? `The Company Store took the last ${w.tab} you owed it.` : "What you owe at the Company Store took it all." } };
}

/** What the fight healed, on a board that hangs from the rail under her engine. */
function Healed(props: { readonly won: Won; readonly o: Observation; readonly l: OfferLay["healed"]; readonly phone: boolean }) {
  const { heal } = props.won;
  const { x, y, h, px } = props.l;
  const { run } = props.o;
  const tip = useTip({ title: `Healed ${heal}`, line: `Daisy heals ${game.content.economy.healAfterCase[run.difficulty]} after each fight, up to her full health.` });
  const strap: CSSProperties = { position: "absolute", bottom: "100%", width: h * 0.14, height: h * 0.44, background: "var(--game-ink-steel)", border: `${props.phone ? 1 : 2}px solid ${DEEP}`, boxSizing: "border-box" };
  return (
    <span {...tip} data-page-head="" data-paid="health" role="img" aria-label={`Healed ${heal}`} style={{ position: "absolute", left: x, top: y, display: "inline-flex", alignItems: "center", ...(props.phone ? aFinger(h) : {}) }}>
      <span className="display" style={{ position: "relative", height: h, boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: px * 0.3, padding: `0 ${px * 0.55}px`, background: DEEP, border: `${props.phone ? 1 : 2}px solid var(--game-ink-plum-light)`, borderRadius: props.phone ? 4 : 7, color: "var(--game-ink-bone)", fontSize: px, lineHeight: 1, whiteSpace: "nowrap" }}>
        <span aria-hidden="true" style={{ ...strap, left: "18%" }} />
        <span aria-hidden="true" style={{ ...strap, right: "18%" }} />
        <Glyph name="health" size={px} />
        <span>{run.hp >= run.maxHp ? `+${heal}, to full` : `+${heal}`}</span>
      </span>
    </span>
  );
}

// ---- what is said ------------------------------------------------------------------------------------------------------

/** What is said as the fight that was won closes (said.ts `closingOf`), by those who ride on her train: over the caboose, or on a phone under it. */
function Closing(props: { readonly won: Won; readonly L: OfferLay; readonly rail: number; readonly w: number }) {
  const { won, L } = props;
  const beaten = Object.values(game.content.cases).find((c) => c.name === won.fight);
  const lines = beaten === undefined ? [] : closingOf(beaten.id as string);
  if (lines.length === 0) return null;
  const px = L.phone ? 12.5 : 22 * Math.max(0.8, L.s);
  return (
    <div data-page-head="" style={{ position: "absolute", right: L.phone ? 8 : 40, ...(L.phone ? { top: props.rail + 10 } : { top: 46 }), display: "flex", flexDirection: "column", alignItems: "flex-end", gap: L.phone ? 4 : 8 }}>
      {lines.map((l) => (
        <Say key={l.text} mouth={{ side: L.phone ? "above" : "below", at: 28, toward: "left" }} style={{ fontSize: px }}>
          <p data-said="close" data-words="story" style={{ margin: 0 }}>
            <span className="display">{l.by}: </span>
            {l.text}
          </p>
        </Say>
      ))}
    </div>
  );
}

/**
 * Where a stop gives what no fight paid: left on a siding where it is a Wreck, else the stop's own name. Regression (a
 * player's look, 2026-12-23): a stop's three cards stood on a bare page, with no word of where she was.
 */
export function foundAt(o: Observation): string {
  const { map } = o.run;
  return map?.stops.find((s) => s.id === map.at)?.kind === "find" ? bible("find/title") : nameOfStop(o);
}
