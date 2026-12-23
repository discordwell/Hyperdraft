// The pages between fights and at the run's end (packages/shell/src/game.ts `Views`): the reward after a fight, the
// water tower's rest, the Cash Cow's shop, the engine shed, the ending won or lost, the deck's drawer, where the model
// says the page is, and the act seam drawn over any page. Every page of a run draws the run bar (health, scrip, the
// deck, the fittings; LN294), and every legal action on a page is one control with its key. Nobody speaks on them but at a
// loss (bible/story.ts `strings`) and where a fight closes with something said (said.ts `closingOf`).

import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import type { CardFaceView, EndingPanel, Observation } from "../../../packages/core/src/index.ts";
import { relicsOffered, wordsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Route, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER, saysAttrs } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { AgainButton, ChooseButton, QUIET } from "../../../packages/shell/src/ui/Again.tsx";
import { ActionButton, TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { Card, RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingOffer } from "../../../packages/shell/src/ui/Offer.tsx";
import { BeatBy, EndLine, LastRuns } from "../../../packages/shell/src/ui/Past.tsx";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { shortOf, whyNot } from "../../../packages/shell/src/ui/refused.ts";
import type { TakeOutAt, TakeOutCard } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { TAKE_OUT, TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import type { BerthItem } from "./chart.tsx";
import { BAR_H, BERTH_SET_H, BerthDone, BerthRow, CLOSE_ROW, INK, LAMP, RunBody, TrainBar, berthLay, bible, bossName, nameOfStop } from "./chart.tsx";
import { backdropOf } from "./scene.tsx";
import type { LtObs, Model, Shape, Won } from "./shape.tsx";
import { BERTH } from "../content/keys.ts";
import { SHE_BUYS } from "../mechanics/road/shop.ts";
import { ART, CONTROL, ZONE, berthOfPayload, cardKind, faceOf, inPictures, keptDeck, pageObs } from "./shape.tsx";
import { art, hasOwnCar } from "./art.tsx";
import { Behind, HowMany } from "./ticket.tsx";
import { DRAWER_GAP, FACE_LEAST, FACE_RATIO, OUT_FACE, SHOP_CARD, SHOP_RELIC, drawerFace } from "./faces.ts";
import type { OfferLay } from "./land.tsx";
import { OFFER_FACE, landLay, lostDim, offerLay, offerAsks, phoneOfferUnder } from "./land.tsx";
import { SLOT } from "./layout.tsx";
import { AGAIN } from "./ran.ts";
import { castName, closingOf } from "./said.ts";
import { trainNow } from "./road.tsx";
import { startPage } from "./start.tsx";
import type { Found } from "./find.tsx";
import { offerOf, useComes } from "./going.ts";
import { FindPlace, findLayout, findUnder } from "./find.tsx";
import type { Staging } from "./staged.tsx";
import { Front, Moving, atRest, moves, painted, shopStaging, stagingOf } from "./staged.tsx";
import type { Given } from "./stop.tsx";
import { BillOn, GivenThing, HIS_BILL, SELL_WORDS, collecting, footOf, givenCards, onItsWay, stopOf, stopPicture } from "./stop.tsx";
import { PHONE_FACE, phoneDrawerFace, phoneSeamPanel } from "./phone/pages.tsx";
import { phoneFindUnder } from "./phone/views.tsx";
import { PhoneScenePanel } from "./phone/scene.tsx";
import { SilentPicture } from "./silent.tsx";

type Props = ViewProps<Shape>;

const W = wordsOf(game);
const RELIC = W.relic ?? "relic";


// ---- shared parts ----------------------------------------------------------------------------------------------------

/** A page's body under the run bar: a column, centred. */
function Body(props: { readonly region: string; readonly children: ReactNode; readonly style?: CSSProperties }) {
  return (
    <div data-region={props.region} className="col" style={{ position: "absolute", left: 0, right: 0, top: BAR_H, bottom: 0, alignItems: "center", justifyContent: "center", gap: 16, padding: "12px 16px", ...props.style }}>
      {props.children}
    </div>
  );
}

/** A page of the run: its body and the run bar over it. */
function Page(props: Props & { readonly region: string; readonly children: ReactNode; readonly style?: CSSProperties }) {
  return (
    <>
      <Body region={props.region} {...(props.style === undefined ? {} : { style: props.style })}>
        {props.children}
      </Body>
      <TrainBar model={props.model} send={props.send} />
    </>
  );
}

/** A plain control of a page with its words (LEAVE, SKIP, DONE), its tooltip what it does. */
export function Plain(props: { readonly actionKey: ActionKey; readonly tip: TipWords; readonly moveOn: string; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const tip = useTip(props.tip);
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} moveOn={props.moveOn} {...(props.style === undefined ? {} : { style: props.style })}>
      {props.children}
    </ActionButton>
  );
}

/** A price: the scrip glyph and the number, said of the action that pays it (B5.29-page-says). `still`: words alone, no tooltip. */
export function Price(props: { readonly n: number; readonly on: readonly string[]; readonly tip: TipWords; readonly still?: boolean; readonly dim?: boolean; readonly style?: CSSProperties }) {
  const tip = useTip(props.tip);
  return (
    <span {...(props.still === true ? {} : tip)} {...(props.on.length === 0 ? {} : saysAttrs({ what: "costs", of: "gold", n: props.n, on: props.on }))} role="img" aria-label={props.tip.title} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--fs-md)", ...(props.dim === true ? { color: "var(--game-ink-steel)" } : {}), ...props.style }}>
      <Glyph name="gold" size={18} />
      <span>{props.n}</span>
    </span>
  );
}

/**
 * What she can't pay for yet: greyed, every word of it still read. Regression (a player's look, 2026-12-22): at under half
 * their ink the wares he would save for were the ones he could not read.
 */
const NOT_YET: CSSProperties = { filter: "saturate(0.3)", opacity: 0.78 };

/** A card offered: the whole card the control that takes it, or drawn dim with no control when it can't be taken. */
export function OfferedCard(props: { readonly face: CardFaceView; readonly uid: number; readonly actionKey: ActionKey | null; readonly zone: string; readonly w: number; readonly h: number; readonly tip?: TipWords; readonly why?: TipWords; readonly kindWord?: boolean; readonly grown?: number }) {
  const tip = useTip(props.tip ?? { title: props.face.name, line: "" });
  const why = useTip(props.why ?? { title: props.face.name, line: "" });
  const grown = props.grown ?? 1;
  const face = <Card face={faceOf(props.face, props.uid)} w={props.w} h={props.h} zone={props.zone} tips kindWord={props.kindWord} />;
  const card =
    grown === 1 ? (
      face
    ) : (
      <span style={{ display: "block", width: props.w * grown, height: props.h * grown }}>
        <span style={{ display: "block", width: props.w, height: props.h, transformOrigin: "0 0", transform: `scale(${grown})` }}>{face}</span>
      </span>
    );
  if (props.actionKey === null)
    return (
      <span {...why} role="img" aria-label={props.why?.title ?? props.face.name} style={{ display: "block", ...NOT_YET }}>
        {card}
      </span>
    );
  return (
    <ActionButton actionKey={props.actionKey} {...(props.tip === undefined ? {} : { tip })} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
      {card}
    </ActionButton>
  );
}

// ---- piles of copies, laid in rows -------------------------------------------------------------------------------------

/**
 * How far each copy of a card in a pile stands right of the one under it: its cost and its glyph in sight (the shell's
 * spine) with the numbers under them (44 px or more on a face drawn wide), and room for a pointer.
 */
export const PILE_STEP = 44;

/** A pile's width at a face `w` wide is `a * w + b`. */
export type Span = { readonly a: number; readonly b: number };

/** The piles laid: the face they are drawn at, the piles of each row by index, and the room the rows take. */
export type Laid = { readonly face: { readonly w: number; readonly h: number }; readonly rows: readonly (readonly number[])[]; readonly width: number; readonly height: number };

/**
 * Piles laid in rows by their count alone, at most `most` a row and shared evenly between the rows, so a window dragged
 * wider never sends a pile to another row (screen.resize-sweep: rows of as many as fit sent a card of the Cash Cow's
 * 575 px up a row in one frame of a drag); each face as wide as the widest row lets it in `width`, `largest` at most (the hand's
 * unless a page says) and `FACE_LEAST` at least, so it moves with the window a pixel at a time and its words stand whole. A page whose room is
 * narrower or shorter than the rows scrolls them.
 */
export function layRows(spans: readonly Span[], width: number, most: number, gap: number, rowGap: number, largest: number = SLOT.w): Laid {
  const n = spans.length;
  const count = Math.max(1, Math.ceil(n / most));
  const per = Math.max(1, Math.ceil(n / count));
  const rows = Array.from({ length: count }, (_, r) => Array.from({ length: Math.max(0, Math.min(per, n - r * per)) }, (_, i) => r * per + i)).filter((r) => r.length > 0);
  const sum = (row: readonly number[], f: (s: Span) => number): number => row.reduce((t, i) => t + f(spans[i]!), 0);
  const byW = Math.min(Number.POSITIVE_INFINITY, ...rows.map((row) => (width - sum(row, (s) => s.b) - (row.length - 1) * gap) / sum(row, (s) => s.a)));
  const w = Math.floor(Math.max(FACE_LEAST.w, Math.min(largest, byW)));
  const rowW = (row: readonly number[]): number => sum(row, (s) => s.a * w + s.b) + (row.length - 1) * gap;
  return { face: { w, h: Math.round(w * FACE_RATIO) }, rows, width: Math.max(0, ...rows.map(rowW)), height: rows.length === 0 ? 0 : rows.length * Math.round(w * FACE_RATIO) + (rows.length - 1) * rowGap };
}

/** Things grouped by `idOf`, in the order each first appears. */
export function pilesOf<T>(items: readonly T[], idOf: (t: T) => string): { readonly id: string; readonly copies: readonly T[] }[] {
  const out: { readonly id: string; readonly copies: T[] }[] = [];
  for (const t of items) {
    const id = idOf(t);
    const pile = out.find((p) => p.id === id);
    if (pile === undefined) out.push({ id, copies: [t] });
    else pile.copies.push(t);
  }
  return out;
}

/** What makes two cards of the deck copies: the same card at the same tier, the same face, riding the same Berth. */
export function copyOf(c: CardFaceView, berth: number | undefined): string {
  return JSON.stringify([c.card, c.name, c.text, c.cost, c.tierMark.word, c.tierMark.plus, berth ?? null]);
}

/** The flatcar a card of the deck rides as a Berth's card, by its uid, or undefined. */
export function berthOfCard(o: LtObs | null, uid: number): number | undefined {
  return o?.berths?.find((b) => b.card === uid)?.flatcar;
}

/** Room under a card for the foot of its Berth's mark. */
const BERTH_FOOT = 14;

/**
 * On a card of the deck that rides in a Berth: the Berth's picture and its carriage, over the card's foot, so two copies
 * of a card are told apart where one of them is worked on or sold (a player's look, 2026-12-21). `short`: the picture
 * and the carriage's number alone.
 */
export function BerthMark(props: { readonly flatcar: number; readonly name: string; readonly short?: boolean; readonly at?: { readonly right?: number; readonly left?: number; readonly bottom: number } }) {
  const tip = useTip({ title: `Rides on carriage ${props.flatcar}`, line: `${props.name} is there in every fight, coupled free from the first turn.` });
  return (
    <span {...tip} data-berth-mark={props.flatcar} role="img" aria-label={`Rides on carriage ${props.flatcar}`} className="display" style={{ position: "absolute", ...(props.at ?? { right: 6, bottom: 2 - BERTH_FOOT }), height: 24, display: "inline-flex", alignItems: "center", gap: 5, padding: "0 8px 0 0", borderRadius: 12, background: LAMP, color: INK, border: `2px solid ${INK}`, fontSize: props.short === true ? 12 : 15.5, whiteSpace: "nowrap", zIndex: 1 }}>
      <span style={{ width: 20, height: 20, borderRadius: "50%", overflow: "hidden", flex: "none" }}>
        <Art artKey={`relic/${BERTH}`} w={20} h={20} fit="cover" alt="" />
      </span>
      {props.short === true ? props.flatcar : `CARRIAGE ${props.flatcar}`}
    </span>
  );
}

/** Room a page's scrolling rows keep for the browser's scrollbar at each side, so a scrollbar never moves them. */
const GUTTER = 15;

/** A page's rows of piles, under its other parts: they take the room left, and scroll where they need more. */
function PileRows(props: { readonly zone: string; readonly laid: Laid; readonly gap: number; readonly rowGap: number; readonly children: (i: number) => ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  return (
    <>
      <div ref={list} data-zone={props.zone} style={{ alignSelf: "stretch", flex: "0 1 auto", minHeight: 0, overflow: "auto", scrollbarGutter: "stable both-edges", display: "flex", flexDirection: "column", alignItems: "safe center", gap: props.rowGap }}>
        {props.laid.rows.map((row, r) => (
          <div key={r} className="row" style={{ gap: props.gap, flexWrap: "nowrap", flex: "none", alignItems: "center" }}>
            {row.map((i) => props.children(i))}
          </div>
        ))}
      </div>
      <ScrollMore list={list} name={props.zone} bare />
    </>
  );
}

/** A copy of a card in a pile: the card, the action that takes it, and what its tooltip says. */
export type Copy = { readonly face: CardFaceView; readonly uid: number; readonly actionKey: ActionKey | null; readonly tip: TipWords; readonly why: TipWords; /** Drawn to be read, with no control of its own and nothing refused. */ readonly still?: true; /** The card it is made of: its face marks what is new (the shell's `CardFace.was`). */ readonly was?: CardFaceView | undefined };

/**
 * Copies of one card as a pile: each a whole face laid over the one before, `PILE_STEP` to its right, so each copy
 * under the top shows its cost and its glyph (the shell's spine) and the top copy is whole. Each copy is the control of
 * its own action, its box the part of it in sight, so a pointer there takes that copy. One card's five copies at 1024
 * by 768 take a face and four steps, where five faces side by side drew each too small for its words.
 */
export function Pile(props: { readonly copies: readonly Copy[]; readonly zone: string; readonly w: number; readonly h: number; readonly step?: number; readonly berth?: number | undefined }) {
  const k = props.copies.length;
  // A phone's step is a finger's width (phone/views.tsx): each copy under the top is pressed by its own strip.
  const step = props.step ?? PILE_STEP;
  return (
    <div data-pile={String(k)} style={{ position: "relative", flex: "none", width: props.w + (k - 1) * step, height: props.h, ...(props.berth === undefined ? {} : { marginBlock: BERTH_FOOT }) }}>
      {props.copies.map((c, i) => (
        <PileCopy key={c.uid} copy={c} zone={props.zone} w={props.w} h={props.h} left={i * step} inSight={i < k - 1 ? step : props.w} />
      ))}
      {props.berth !== undefined && <BerthMark flatcar={props.berth} name={props.copies[0]!.face.name} />}
    </div>
  );
}

function PileCopy(props: { readonly copy: Copy; readonly zone: string; readonly w: number; readonly h: number; readonly left: number; readonly inSight: number }) {
  const c = props.copy;
  const tip = useTip(c.tip);
  const why = useTip(c.why);
  const spine = props.inSight < props.w;
  const face = { ...faceOf(c.face, c.uid), ...(c.was === undefined ? {} : { was: { text: c.was.text, cost: c.was.cost } }) };
  const card = <Card face={face} w={props.w} h={props.h} zone={props.zone} kindWord={false} tips={!spine} spine={spine} inSight={props.inSight} />;
  const at: CSSProperties = { position: "absolute", left: props.left, top: 0, width: props.inSight, height: props.h, overflow: "visible" };
  if (c.still === true) return <span style={{ ...at, display: "block" }}>{card}</span>;
  if (c.actionKey === null)
    return (
      <span {...why} role="img" aria-label={c.why.title} style={{ ...at, display: "block", opacity: 0.45 }}>
        {card}
      </span>
    );
  return (
    <ActionButton actionKey={c.actionKey} tip={tip} style={{ ...at, display: "block", padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", textAlign: "left" }}>
      {card}
    </ActionButton>
  );
}

/** A line said on a page, by who says it: the bible's words, drawn as captions are. */
export function Lines(props: { readonly lines: readonly Said[] }) {
  return <Captions lines={props.lines} words="story" by={{ words: "screen" }} />;
}

/** An offered card: large enough that its name and words read whole. */
/** The Berth's offers on a page, from the legal actions (the train's hub acts). */
export function berthOf(m: Model): BerthItem[] {
  return m.legal.flatMap((l) => {
    if (l.action.t !== "inner" || l.action.action.t !== "mech") return [];
    const b = berthOfPayload(l.action.action.payload);
    return b === null ? [] : [{ key: l.key, ...b }];
  });
}

// ---- the reward --------------------------------------------------------------------------------------------------------

/** One thing a fight paid: its glyph and its number, what it is behind a hover. */
export function Paid(props: { readonly glyph: string; readonly n: string; readonly tip: TipWords; readonly style?: CSSProperties }) {
  const tip = useTip(props.tip);
  return (
    <span {...tip} role="img" aria-label={props.tip.title} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-xl)", ...props.style }}>
      <Glyph name={props.glyph} size={26} />
      <span>{props.n}</span>
    </span>
  );
}

/** What is said as the fight a haul is of closes (said.ts `closingOf`). */
export function saidAt(won: Won): ReturnType<typeof closingOf> {
  const beaten = Object.values(game.content.cases).find((c) => c.name === won.fight);
  return beaten === undefined ? [] : closingOf(beaten.id as string);
}

/**
 * The fittings a fight paid without asking, each its picture and name (its picture alone where `style` says a phone's
 * finger, whose row has no room for a second line over the cards). Regression (a player's run, 2026-12-23): the one
 * the Bum Steer promises went to the bar in silence, and the page of what the fight paid did not show it.
 */
export function PaidFittings(props: { readonly won: Won; readonly o: Observation; readonly style?: CSSProperties }) {
  return props.o.run.relics.filter((r) => props.won.fittings?.includes(r.relic) === true).map((r) => <PaidFitting key={r.relic} relic={r.relic} name={r.name} text={r.text} style={props.style} />);
}
function PaidFitting(props: { readonly relic: string; readonly name: string; readonly text: string; readonly style?: CSSProperties | undefined }) {
  const tip = useTip({ title: props.name, line: props.text });
  return (
    <span {...tip} data-paid-fitting={props.relic} role="img" aria-label={props.name} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-xl)", ...props.style }}>
      <span style={{ flex: "none", width: 34, height: 34 }}>
        <Art artKey={`relic/${props.relic}`} w={34} h={34} fit="contain" alt="" />
      </span>
      {props.style === undefined && <span>{props.name}</span>}
    </span>
  );
}

/**
 * The fight's pay, and what of it her tab at the Company Store took: all of it, or what was left to pay. Regression (a
 * player's run, 2026-12-23): in debt the page showed no pay at all, and nothing said when the tab was paid off.
 */
export function payWords(w: Won): { readonly n: string; readonly tip: { readonly title: string; readonly line: string } } {
  const title = `Paid ${w.gold}`;
  if (w.tab === undefined) return { n: `+${w.gold}`, tip: { title, line: "The fight's pay, for the Cash Cow's shop." } };
  const off = w.tab < w.gold;
  return { n: `+${w.gold}, ${off ? `${w.tab} to the tab: paid off` : "to the tab"}`, tip: { title, line: off ? `The Company Store took the last ${w.tab} you owed it.` : "What you owe at the Company Store took it all." } };
}

/**
 * The reward's heading: the fight beaten, and what it paid (the scrip, the health healed), each a glyph and a number. Regression (early slice, verifier r1 finding 6): the page had no heading and said nothing of what
 * the fight had paid.
 */
function Haul(props: { readonly won: Won; readonly o: Observation }) {
  const w = props.won;
  return (
    <div data-region="haul" className="col" style={{ alignItems: "center", gap: 10 }}>
      <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-title)" }}>
        {w.fight}: beaten
      </h2>
      {saidAt(w).map((l) => (
        <p key={l.text} data-said="close" data-words="story" style={{ margin: 0, fontSize: "var(--fs-md)", lineHeight: 1.2 }}>
          <span className="display">{l.by}: </span>
          {l.text}
        </p>
      ))}
      <div className="row" style={{ gap: 28, alignItems: "center" }}>
        {w.gold > 0 && <Paid glyph="gold" {...payWords(w)} />}
        {w.heal > 0 && <Paid glyph="health" n={props.o.run.hp >= props.o.run.maxHp ? `+${w.heal}, to full` : `+${w.heal}`} tip={{ title: `Healed ${w.heal}`, line: `Daisy heals ${game.content.economy.healAfterCase[props.o.run.difficulty]} after each fight, up to her full health.` }} />}
        <PaidFittings won={w} o={props.o} />
      </div>
    </div>
  );
}

/** The room a page of what a fight paid keeps under the rail of its land (land.tsx): its cards at their least, or a carriage with the fittings on it; and at the foot the Berth's row. */
export function offerUnder(m: Model, box: DesignBox): number {
  const found = fittingsOf(m);
  if (box.form === "phone") return found === null ? phoneOfferUnder(PHONE_FACE.h) : phoneFindUnder(box, found.length);
  const below = offerBelow(m, box);
  return found === null ? offerAsks(below) : below + findUnder(findArea(m, box, found.length));
}
/** What a Berth takes at the foot of such a page on a desk: its cards, or the one just set. */
export function offerBelow(m: Model, box: DesignBox): number {
  const berth = berthOf(m);
  return berth.length > 0 ? berthLay(berth, box.size).h : m.berthed !== undefined ? BERTH_SET_H : 0;
}

/** The fittings offered on the reward's page, each with the action that takes it; null where a card is offered, or nothing. */
export function fittingsOf(m: Model): readonly Found[] | null {
  const screen = pageObs(m)?.inner.screen;
  if (screen?.view !== "reward" || screen.choice.choice === "card") return null;
  return relicsOffered(screen.choice).map((r) => ({
    relic: r.relic as unknown as string,
    name: r.name,
    text: r.text,
    key: m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "takeRelic" && l.action.action.relic === r.relic)?.key ?? null,
    take: { title: `Take ${r.name}`, line: `Bolt this ${RELIC} on for the rest of the run.` },
  }));
}

/** Over what a page offers where no fight is known to have paid it: left on a siding where the stop is a Wreck, else the name of the stop it was had at. */
export function foundAt(o: Observation): string {
  const { map } = o.run;
  return map?.stops.find((s) => s.id === map.at)?.kind === "find" ? bible("find/title") : nameOfStop(o);
}
/** That name, heading the page. */
const FoundAt = (props: { readonly o: Observation }) => (
  <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-title)", lineHeight: 1.1 }}>
    {foundAt(props.o)}
  </h2>
);

/** The room the page's words take over the land: a fight's heading and what it paid, each line said as it closed, or the name of where the things were had. */
export const HEAD = { haul: 112, line: CLOSE_ROW, found: 60 } as const;
const headOf = (won: Won | null): number => (won === null ? HEAD.found : HEAD.haul + HEAD.line * saidAt(won).length);
/** How far under those words their dark ground fades into the sky: every act's sky is bright behind the last of them. */
const DUSK = 48;
/** The width LEAVE keeps at the foot, beside the carriage. */
export const FIND_ASIDE = 118;

/** The words of a page of what a fight paid, in the sky of the land it was won on. */
function Sky(props: { readonly box: DesignBox; readonly won: Won | null; readonly children: ReactNode }) {
  const { left, right } = props.box.bleed ?? { left: 0, right: 0 };
  const head = headOf(props.won);
  return (
    <div className="col" data-part="sky" style={{ position: "absolute", left: -left, right: -right, top: BAR_H, height: head + DUSK, alignItems: "center", gap: 8, padding: "12px 16px 0", boxSizing: "border-box", background: `linear-gradient(color-mix(in srgb, var(--game-ink-plum) 72%, transparent) ${head}px, transparent)`, color: "var(--game-ink-bone)" }}>
      {props.children}
    </div>
  );
}

/** Where the desk's carriage with the fittings stands, over a Berth's row where one waits. */
const findArea = (m: Model, box: DesignBox, n: number) => {
  const { left, right } = box.bleed ?? { left: 0, right: 0 };
  return { w: box.size.w, h: box.size.h - BAR_H - offerBelow(m, box), bleed: Math.max(left, right), n, aside: m.legal.some((l) => l.action.t === "inner" && l.action.action.t === "leaveRelic") ? FIND_ASIDE : 0, phone: false };
};

/** Where fittings are found, on a desk: the page's words in the sky, the fittings on their carriage, LEAVE in the corner. */
function Find(props: { readonly model: Model; readonly box: DesignBox; readonly found: readonly Found[]; readonly rail: number }) {
  const { model: m, box } = props;
  const leave = m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "leaveRelic")?.key ?? null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: BAR_H, bottom: offerBelow(m, box) }}>
      <FindPlace l={findLayout({ ...findArea(m, box, props.found.length), rail: props.rail - BAR_H })} picture={backdropOf(pageObs(m)?.inner.run.act ?? 1)} found={props.found} phone={false} />
      {leave !== null && (
        <Plain actionKey={leave} tip={{ title: "Leave it", line: `Take no ${RELIC}, and go on.` }} moveOn="leave" style={{ position: "absolute", right: 16, bottom: 16 }}>
          LEAVE
        </Plain>
      )}
    </div>
  );
}

/** The page's own ground from `top` down, out to the window's sides; `ends`: and beside the bar over it. */
export function UnderStrip(props: { readonly box: Props["box"]; readonly top: number; readonly ends?: true }) {
  const { left, right } = props.box.bleed ?? { left: 0, right: 0 };
  const ground: CSSProperties = { position: "absolute", bottom: 0, background: "var(--ground)" };
  return (
    <>
      <div aria-hidden="true" style={{ ...ground, left: -left, right: -right, top: props.top }} />
      {props.ends === true && <div aria-hidden="true" style={{ ...ground, left: -left, width: left, top: 0 }} />}
      {props.ends === true && <div aria-hidden="true" style={{ ...ground, right: -right, width: right, top: 0 }} />}
    </>
  );
}

/** After a fight, on the land it was won on: a card of three, or the fittings a hard fight or a boss pays, and a Berth's card where one waits; and a Find's fittings. */
export function Reward(props: Props) {
  const { model: m, box, send } = props;
  const o = pageObs(m)?.inner;
  const page = useRef<HTMLDivElement>(null);
  useComes(page, m, offerOf(o));
  if (o === undefined || o.screen.view !== "reward") return <TrainBar model={m} send={send} />;
  const { choice } = o.screen;
  const berth = berthOf(m);
  const below = offerBelow(m, box);
  const won = m.won ?? null;
  const found = fittingsOf(m);
  const { rail, up } = landLay(m, box, offerUnder(m, box));
  return (
    <div ref={page} data-region="reward" style={{ position: "absolute", inset: 0 }}>
      {/* Regression (a player's look, 2026-12-23): a stop's three cards stood on a bare page, with no word of where she was. */}
      <Sky box={box} won={won}>
        {won === null ? <FoundAt o={o} /> : <Haul won={won} o={o} />}
      </Sky>
      {found !== null ? <Find model={m} box={box} found={found} rail={rail} /> : choice.choice === "card" && <Cards model={m} options={choice.options} at={offerLay(box.size.h, rail, below)} />}
      {below > 0 && <Band box={box} h={below} />}
      {berth.length > 0 ? <BerthRow berth={berth} o={o} lay={berthLay(berth, box.size)} /> : m.berthed !== undefined && <BerthDone set={m.berthed} o={o} />}
      <TrainBar model={m} send={send} up={up} />
    </div>
  );
}

/** The cards offered, on the ground where the foes stood, and SKIP. */
function Cards(props: { readonly model: Model; readonly options: readonly CardFaceView[]; readonly at: OfferLay }) {
  const { legal } = props.model;
  const { face, top, h, skip: where } = props.at;
  const keyOf = (card: string): ActionKey | null => legal.find((l) => l.action.t === "inner" && l.action.action.t === "takeCard" && (l.action.action as { card?: string }).card === card)?.key ?? null;
  const skip = legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard")?.key ?? null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, height: h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
      <div className="row" data-zone={ZONE.reward} style={{ position: "relative", gap: 18, flexWrap: "nowrap" }}>
        {props.options.map((f, i) => (
          <span key={`${f.card}-${i}`} data-comes="" style={{ display: "block" }}>
            <OfferedCard face={f} uid={1000 + i} actionKey={keyOf(f.card)} zone={ZONE.reward} w={face.w} h={face.h} grown={face.grown} tip={{ title: `Take ${f.name}`, line: "It goes into your deck." }} />
          </span>
        ))}
      </div>
      {skip !== null && (
        <Plain actionKey={skip} tip={{ title: "Skip", line: "Take no card, and go on." }} moveOn="skip" style={where === "under" ? {} : { position: "absolute", bottom: 0, left: `calc(50% + ${(props.options.length * (face.w * face.grown + 18)) / 2 + 6}px)` }}>
          SKIP
        </Plain>
      )}
    </div>
  );
}

/** The ground at the page's foot, where a fight has its hand: a Berth's cards stand on it. */
function Band(props: { readonly box: DesignBox; readonly h: number }) {
  const { left, right } = props.box.bleed ?? { left: 0, right: 0 };
  return <div aria-hidden="true" data-part="band" style={{ position: "absolute", left: -left, right: -right, bottom: 0, height: props.h, background: "var(--ground)" }} />;
}

// ---- the water tower ---------------------------------------------------------------------------------------------------

/** A drink just taken at Water, on the chart whose ways go on from it: what it healed stands on the board beside her. */
export function Rest(props: Props) {
  return (
    <div data-region="rest" style={{ position: "absolute", inset: 0 }}>
      <RunBody model={props.model} box={props.box} drink={props.model.rest?.heal ?? 0} />
      <TrainBar model={props.model} send={props.send} />
    </div>
  );
}

// ---- the Cash Cow's shop -----------------------------------------------------------------------------------------------

const SHOP_GAP = 14;
/** The Cash Cow's picture over what she sells where the page has no room for her pitch. */
export const TRADER = { w: 118, h: 55 } as const;
/** The least of the page under what she sells that her pitch is drawn in. */
const PITCH_LEAST = 190;
/** About where her pitch begins, under a row of cards `card` tall with their prices, and the removal's control. */
const pitchTop = (card: number): number => BAR_H + 12 + card + 4 + 24 + 12 + 46 + 14;
const TRADER_ART = "char/trader/idle";
/** The Cash Cow small, once she is painted: her stand-in, at this size, was a sliver that read as nothing. */
export function TraderPicture() {
  if (art.picture(TRADER_ART) === null) return null;
  return (
    <span data-region="shop-trader" style={{ display: "block", width: TRADER.w, height: TRADER.h, flex: "none" }}>
      <Art artKey={TRADER_ART} w={TRADER.w} h={TRADER.h} fit="contain" alt="" />
    </span>
  );
}
/**
 * Her crate in one row at every width of the grid: its cards and fittings at their full size, shrunk together to fit a
 * narrow page, a card never under the least face (at 1024 by 768 the five cards and two fittings stand at 127 px). In a
 * window wide and tall enough they stand at the reward's size. Regression (played at 1728 by 934, 2026-12-21): the Ash
 * Hopper's words stood 11 px tall over half an empty page.
 */
export function crateOf(box: DesignBox, cards: number, relics: number): { readonly card: { readonly w: number; readonly h: number }; readonly relicW: number } {
  if (box.size.h >= 900 && (cards + relics) * (OFFER_FACE.card.w + SHOP_GAP) <= box.size.w - 48) return { card: OFFER_FACE.card, relicW: OFFER_FACE.card.w };
  const natural = cards * (SHOP_CARD.w + SHOP_GAP) + relics * (SHOP_RELIC + SHOP_GAP);
  const fit = Math.max(FACE_LEAST.w / SHOP_CARD.w, Math.min(1, (box.size.w - 48) / Math.max(1, natural)));
  return { card: { w: Math.floor(SHOP_CARD.w * fit), h: Math.floor(SHOP_CARD.h * fit) }, relicW: Math.floor(SHOP_RELIC * fit) };
}

/** The Cash Cow's handcar: her cards and fittings at her prices, and a card taken off Daisy's hands. */
export function Shop(props: Props) {
  const m = props.model;
  const o = pageObs(m)?.inner;
  if (o === undefined || o.screen.view !== "fence") return <Page {...props} region="shop">{null}</Page>;
  const s = o.screen;
  const key = (t: string, test: (a: Record<string, unknown>) => boolean): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && l.action.action.t === t && test(l.action.action as unknown as Record<string, unknown>))?.key ?? null;
  const leave = key("leaveFence", () => true);
  const removal = removalOf(m);
  const { card, relicW } = crateOf(props.box, s.cards.length, s.relics.length);
  const sells = sellsOf(m);
  const pitch = props.box.size.h - pitchTop(card.h) >= PITCH_LEAST;
  return (
    <WithRemoval {...props} top={BAR_H}>
    <Page {...props} region="shop" style={{ justifyContent: "flex-start", gap: 12 }}>
      {!pitch && <TraderPicture />}
      <div className="row" style={{ justifyContent: "center", alignItems: "flex-start", gap: SHOP_GAP, flexWrap: "nowrap" }}>
        {s.cards.map((c, i) => {
          const k = c.sold ? null : key("buyCard", (a) => a["card"] === c.card.card);
          return (
            <div key={`${c.card.card}-${i}`} className="col" data-zone={ZONE.shop} {...whyNot(c.sold ? null : shortOf(c.price, o.run.gold))} style={{ alignItems: "center", gap: 4 }}>
              {c.sold ? (
                <SoldSlot w={card.w} h={card.h} />
              ) : (
                <OfferedCard face={c.card} uid={2000 + i} actionKey={k} zone={ZONE.shop} w={card.w} h={card.h} kindWord={false} tip={{ title: `Buy ${c.card.name} for ${c.price}`, line: "It goes into your deck." }} why={{ title: `${c.card.name} costs ${c.price}`, line: `You have ${o.run.gold}.` }} />
              )}
              {!c.sold && <Price n={c.price} on={k === null ? [] : [k]} tip={{ title: `Costs ${c.price}`, line: "What she asks for it." }} dim={k === null} />}
            </div>
          );
        })}
        {s.relics.map((r) => {
          const k = r.sold ? null : key("buyRelic", (a) => a["relic"] === r.relic);
          return (
            <div key={r.relic} className="col" {...whyNot(r.sold ? null : shortOf(r.price, o.run.gold))} style={{ alignItems: "center", gap: 4, width: relicW }}>
              {r.sold ? (
                <SoldSlot w={relicW} h={card.h} />
              ) : k === null ? (
                <RelicDim width={relicW} name={r.name} text={r.text} relic={r.relic} why={{ title: `${r.name} costs ${r.price}`, line: `You have ${o.run.gold}.` }} />
              ) : (
                <ThingOffer thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} actionKey={k} width={relicW} take={{ title: `Buy ${r.name} for ${r.price}`, line: `Bolt this ${RELIC} on for the rest of the run.` }} style={{ width: relicW }} />
              )}
              {!r.sold && <Price n={r.price} on={k === null ? [] : [k]} tip={{ title: `Costs ${r.price}`, line: "What she asks for it." }} dim={k === null} />}
            </div>
          );
        })}
      </div>
      {/* A card taken off Daisy's hands: one control with its price (LN539), which opens her deck. */}
      <div className="row" style={{ height: REMOVE_H, justifyContent: "center", gap: 16, flexWrap: "nowrap", flex: "none" }}>
        {removal !== null ? <RemoveCard price={removal.price} on={removal.keys} onOpen={() => props.send(OPEN_REMOVAL)} /> : s.removalUsed ? <Done title="Card removed" line="She takes one off your hands a visit." /> : <RemovalDim price={s.removalPrice} gold={o.run.gold} />}
        {sells.length > 0 ? <SellCard onOpen={() => props.send(OPEN_SALE)} /> : <Done title={holdsHers(o.run.deck) ? "Card sold" : "No card to sell"} line={SELL_LINE} />}
      </div>
      {pitch && (
        <div data-region="shop-pitch" aria-hidden="true" style={{ position: "relative", alignSelf: "stretch", flex: "1 1 0", minHeight: 0, marginTop: 2, marginBottom: -12, marginLeft: -16 - (props.box.bleed?.left ?? 0), marginRight: -16 - (props.box.bleed?.right ?? 0), borderTop: "var(--stroke-hair) solid var(--line)" }}>
          <Front s={shopStaging(backdropOf(o.run.act), trainNow(pageObs(m)))} />
        </div>
      )}
      {leave !== null && (
        <Plain actionKey={leave} tip={{ title: "Leave", line: `${W.leaveShop[0]!.toUpperCase()}${W.leaveShop.slice(1)}, and roll on.` }} moveOn="leave" style={{ position: "absolute", right: 16, bottom: 16 }}>
          LEAVE
        </Plain>
      )}
    </Page>
    </WithRemoval>
  );
}

/** What she takes a card for now, and each card's key; null once she has taken one, or while the scrip does not reach. */
export function removalOf(m: Model): { readonly price: number; readonly keys: readonly ActionKey[]; readonly keyOf: (uid: number) => ActionKey | null } | null {
  const screen = pageObs(m)?.inner.screen;
  const keys = new Map(m.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "removeCard" ? [[l.action.action.card as unknown as number, l.key] as const] : [])));
  if (screen?.view !== "fence" || screen.removalUsed || keys.size === 0) return null;
  return { price: screen.removalPrice, keys: [...keys.values()], keyOf: (uid) => keys.get(uid) ?? null };
}

/** The shop's deck open, and shut with nothing taken and nothing paid (LN539). */
export const OPEN_REMOVAL = { kind: "local", msg: { t: "removing", open: true } } as const;
export const OPEN_SALE = { kind: "local", msg: { t: "removing", open: "sell" } } as const;
const SHUT_REMOVAL = { kind: "local", msg: { t: "removing", open: false } } as const;

/** Over Daisy's opened deck, under the card picked, and on the button that takes it. */
export const REMOVE_WORDS = { ask: "Pick a card to remove", gone: "Gone for good.", take: "Remove it" } as const;

/** Her whole deck as it opens for a card to be taken out: each card's key, or why it stays in; copies in one pile. `price`: what taking one costs, on its button. */
function outCards(o: LtObs, keyOf: (uid: number) => ActionKey | null, price: ReactNode): readonly TakeOutCard[] {
  const bills = o.billed ?? [];
  return o.inner.run.deck.map((c) => {
    const uid = c.uid as unknown as number;
    return { uid, face: faceOf(c), key: keyOf(uid), why: c.type === "junk" ? "It never leaves your deck." : "It's your last attack.", copy: `${copyOf(c, berthOfCard(o, uid))}${bills.includes(uid) ? ":billed" : ""}`, ...(bills.includes(uid) ? { says: { gone: `${REMOVE_WORDS.gone} ${HIS_BILL}`, take: REMOVE_WORDS.take, price } } : {}) };
  });
}

/** Whether the stop just answered takes cards out of her deck (core `StudyView.does`): the shed's screen, but none of its work. */
export const takesOut = (m: Model): boolean => {
  const screen = pageObs(m)?.inner.screen;
  return screen?.view === "study" && screen.does === "remove";
};

/**
 * The page of a stop that takes cards out of her deck, on either form: her deck opened as the shop opens it, over the train on its
 * way, and a way on for one who keeps the rest. A press beside the deck does nothing here, for what it cost is paid.
 * Regression (a run played on the page, 2026-12-22): "Strike a line out" took 5 health and led to the engine shed, every card of it dim and none to take out.
 */
export function TakenOut(props: Props & { readonly top: number }) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null || o.inner.screen.view !== "study") return null;
  const { left } = o.inner.screen;
  const keys = new Map(m.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "removeCard" ? [[l.action.action.card as unknown as number, l.key] as const] : [])));
  const done = m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "finishStudy")?.key ?? null;
  const { left: l, right: r } = props.box.bleed ?? { left: 0, right: 0 };
  const phone = props.box.form === "phone";
  return (
    <>
      <div aria-hidden="true" style={{ position: "absolute", left: -l, right: -r, top: props.top, bottom: 0 }}>
        <Front s={onItsWay(o)} />
      </div>
      <TakeOut
        top={props.top}
        zone={ZONE.remove}
        wide
        cards={outCards(o, (uid) => keys.get(uid) ?? null, null)}
        words={{ ...REMOVE_WORDS, ask: left > 1 ? `Pick up to ${left} cards to remove` : REMOVE_WORDS.ask }}
        price={null}
        {...(done === null ? {} : { back: { key: done, word: "Done", tip: { title: "Done", line: "Keep the rest, and roll on." } } })}
        onBack={() => undefined}
        draw={(card, at) => <OutCard card={card} at={at} berth={berthOfCard(o, card.uid)} billed={o.billed?.includes(card.uid) === true} phone={phone} />}
      />
    </>
  );
}

/**
 * The shop on either form, and over it Daisy's deck once the removal's control opened it (the shell's `TakeOut`; LN539):
 * a card is picked, read large and only then paid for, its copies in one pile. The page under it is out of reach.
 */
export function WithRemoval(props: Props & { readonly top: number; readonly children: ReactNode }) {
  const m = props.model;
  const o = pageObs(m);
  const removal = removalOf(m);
  const open = m.removing === true && removal !== null && o !== null;
  const sells = m.removing === "sell" && o !== null ? sellsOf(m) : [];
  const bills = o?.billed ?? [];
  const phone = props.box.form === "phone";
  const berth = (uid: number) => berthOfCard(o, uid);
  return (
    <>
      <div inert={open || sells.length > 0} style={{ display: "contents" }}>
        {props.children}
      </div>
      {open && (
        <TakeOut
          top={props.top}
          zone={ZONE.remove}
          wide
          cards={outCards(o, removal.keyOf, <Scrip n={removal.price} />)}
          words={REMOVE_WORDS}
          price={<Scrip n={removal.price} />}
          onBack={() => props.send(SHUT_REMOVAL)}
          draw={(card, at) => <OutCard card={card} at={at} berth={berth(card.uid)} billed={bills.includes(card.uid)} phone={phone} />}
        />
      )}
      {sells.length > 0 && (
        <TakeOut top={props.top} zone={ZONE.remove} wide cards={givenCards(o!.inner, sells, bills)} words={{ ...SELL_WORDS, gone: "", under: SELL_UNDER }} price={null} onBack={() => props.send(SHUT_REMOVAL)} draw={(card, at) => <GivenThing card={card} at={at} billed={bills.includes(card.uid)} phone={phone} foot={footOf(o!.inner, sells, card)} />} />
      )}
    </>
  );
}

/** How far a Berth's mark hangs under a card of the opened deck, clear of its words. */
const OUT_FOOT = 22;

/**
 * A card of Daisy's opened deck, with the carriage it rides. A phone's small card has no room for a Play and a Couple
 * at a size to read: it shows its name and picture, and says them when held and once it is picked.
 * Each small card anchors its words itself, as every control must be seen to (test/tips.test.tsx, screen.tip-every-control).
 */
function OutCard(props: { readonly card: TakeOutCard; readonly at: TakeOutAt; readonly berth: number | undefined; readonly billed: boolean; readonly phone: boolean }) {
  const { at, phone } = props;
  const { face, key } = props.card;
  const bare = phone && !at.large;
  const tip = useTip({ title: `${face.title}${face.upgraded ? "+" : ""}`, line: face.text }, { focusable: false });
  const spine = at.inSight < at.w;
  const berth = spine ? undefined : props.berth;
  const foot = berth === undefined || phone ? 0 : OUT_FOOT;
  return (
    <span {...(!at.large && key !== null ? tip : {})} style={{ position: "relative", display: "block", marginBottom: at.large ? 0 : foot }}>
      <Card face={bare ? { ...face, text: NO_WORDS } : face} w={at.w} h={at.large ? at.h - foot : OUT_FACE[phone ? "phone" : "desk"].h} zone={at.zone} selected={at.selected} pick tips={!spine} spine={spine} inSight={at.inSight} kindWord={false} />
      {props.billed && !spine && <BillOn h={at.h - foot} tips={false} low={bare} />}
      {/* The card picked on a phone needs its whole height for its words: its mark is short, off the corner of its frame. */}
      {berth !== undefined && <BerthMark flatcar={berth} name={face.title} short={phone && at.large} at={!phone ? { right: 6, bottom: 2 - OUT_FOOT } : at.large ? { left: -14, bottom: -10 } : { right: -4, bottom: 6 }} />}
    </span>
  );
}

/** Words that draw nothing: the shell's card gives their room to its picture, where a card with none keeps it for a game's own marks. */
const NO_WORDS = "\u200b";

/** Scrip and how much, as a control that costs it says so. */
const Scrip = (props: { readonly n: number }) => (
  <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
    <Glyph name="gold" size={18} />
    <span>{props.n}</span>
  </span>
);

/**
 * The removal's one control (LN539, the owner, 2026-12-19: "The shop's card removal shows as one control with its price;
 * the deck opens only on a click or tap of it"): its glyph, its words and its price; a press opens Daisy's deck.
 */
export function RemoveCard(props: { readonly price: number; readonly on: readonly string[]; readonly onOpen: () => void; readonly style?: CSSProperties }) {
  return (
    <TipButton words={{ title: `Remove a card: ${props.price}`, line: "Open your deck and pick a card: she takes it off your hands for good." }} data-control={TAKE_OUT.open} onClick={props.onOpen} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, flex: "none", ...props.style }}>
      <Glyph name="junk" size={20} />
      <span>REMOVE A CARD</span>
      <span {...saysAttrs({ what: "costs", of: "gold", n: props.price, on: props.on })}>
        <Scrip n={props.price} />
      </span>
    </TipButton>
  );
}

/** What she buys back here (mechanics/road/shop.ts): each card she would take with what she pays; empty once she has bought one. */
export function sellsOf(m: Model): readonly Given[] {
  const screen = pageObs(m)?.inner.screen;
  const hub = screen?.view === "fence" ? (screen.hub ?? []) : [];
  return m.legal.flatMap((l) => {
    const h = hub.find((x) => x.key === (l.key as string));
    const a = l.action.t === "inner" ? l.action.action : null;
    return h === undefined || a?.t !== "mech" ? [] : [{ key: l.key, it: a.payload.slice(a.payload.lastIndexOf("/") + 1), way: { name: h.name, asks: "", gives: (h.gives ?? "").replace(SELL_LINE, "") } }];
  });
}
/** Said on the control that opens the deck to sell from, not again on each card. */
const SELL_LINE = SHE_BUYS;
/** Said over the cards to sell. Regression (a player's run, 2026-12-23): two of fifteen stood there, and no word of the rest. */
const SELL_UNDER = "She buys none you started with.";
/** Whether the deck holds a card she would buy: with none on offer then, she has bought one here. */
const holdsHers = (deck: readonly { readonly rarity: string }[]): boolean => deck.some((c) => c.rarity !== "starter" && c.rarity !== "special");

/** The one control of what she buys back, beside the removal's: a press opens Daisy's deck, each card with what she pays for it. */
export function SellCard(props: { readonly onOpen: () => void; readonly style?: CSSProperties }) {
  return (
    <TipButton words={{ title: "Sell a card", line: `${SELL_LINE} Pick one to see what she pays.` }} data-control={SELL_OPEN} onClick={props.onOpen} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, flex: "none", ...props.style }}>
      <Glyph name="gold" size={20} />
      <span>SELL A CARD</span>
    </TipButton>
  );
}
/** The control's name, as `TAKE_OUT.open` is the removal's. */
export const SELL_OPEN = "sell-open";
/** The removal's row on a desk. It keeps its place whether she takes a card or not. Regression (a player's look, 2026-12-22): it went once the scrip ran short, and the land, the train and the shopkeeper under it jumped up 58 px. */
const REMOVE_H = 44;
/** The removal's words and price, in the control's own shape. */
const REMOVAL_SHAPE: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, flex: "none", boxSizing: "border-box", padding: "0 14px", borderRadius: "var(--radius)" };

/** The removal while the scrip does not reach, or nothing in the deck can go: dim, no control, as what else she sells is. */
export function RemovalDim(props: { readonly price: number; readonly gold: number; readonly style?: CSSProperties }) {
  const short = props.gold < props.price;
  const tip = useTip({ title: `Removing a card costs ${props.price}`, line: short ? `You have ${props.gold}.` : "Nothing in your deck can go." });
  return (
    <span {...tip} {...whyNot(shortOf(props.price, props.gold))} role="img" aria-label={`Removing a card costs ${props.price}`} className="display" style={{ ...REMOVAL_SHAPE, ...NOT_YET, border: "var(--stroke-hair) dashed var(--line)", ...props.style }}>
      <Glyph name="junk" size={20} />
      <span>REMOVE A CARD</span>
      <Scrip n={props.price} />
    </span>
  );
}

/** The removal once she has taken a card, and the sale once she has bought one: its place, saying so. Regression (a player's run, 2026-12-23): an empty dashed line stood there. */
function Done(props: { readonly title: string; readonly line: string }) {
  const tip = useTip(props);
  return (
    <span {...tip} role="img" aria-label={props.title} className="display" style={{ ...REMOVAL_SHAPE, ...NOT_YET, width: 200, border: "2px dashed var(--line)", textTransform: "uppercase" }}>
      {props.title}
    </span>
  );
}

/** A place on her crate already sold: an empty outline, no control. */
export function SoldSlot(props: { readonly w: number; readonly h: number }) {
  const tip = useTip({ title: "Sold", line: "Bought already." });
  return <span {...tip} role="img" aria-label="Sold" style={{ display: "block", width: props.w, height: props.h, borderRadius: 8, border: "2px dashed var(--line)", opacity: 0.5 }} />;
}

/**
 * A fitting Daisy can't pay for: drawn dim, no control, with what it does as a fitting she can buy says it, and in its
 * tooltip. Regression (early slice, verifier r1 finding 8): it drew its name alone and its tooltip said only "150 scrip.
 * You have 129.", so Asbestos Gloves, which the Cinder card names, could not be looked up.
 */
export function RelicDim(props: { readonly relic: string; readonly name: string; readonly text: string; readonly why: TipWords; readonly width: number; /** The least it stands tall: the cards beside it, on a phone. */ readonly least?: number }) {
  const tip = useTip({ title: props.why.title, line: `${props.text} ${props.why.line}` });
  return (
    <span {...tip} role="img" aria-label={props.why.title} className="col" style={{ alignItems: "center", gap: 6, width: props.width, minHeight: props.least, padding: 12, ...NOT_YET, border: "var(--stroke-hair) dashed var(--line)", borderRadius: "var(--radius)" }}>
      <span style={{ width: 80, height: 80 }}>
        <Art artKey={`relic/${props.relic}`} w={80} h={80} fit="contain" />
      </span>
      <span className="display" style={{ fontSize: "var(--fs-md)", textAlign: "center" }}>
        {props.name}
      </span>
      <span data-words="rules" style={{ fontSize: "var(--fs-sm)", lineHeight: 1.3, textAlign: "center" }}>
        <RulesText text={props.text} size={13} tips={false} />
      </span>
    </span>
  );
}

// ---- the engine shed ---------------------------------------------------------------------------------------------------

/** Between a card as it is and as the shed leaves it: the arrow's width. */
const SHED_ARROW = 30;
/** The most cards a row of the shed holds, each as it is beside its copies worked on. */
const SHED_PAIRS = 3;
/** The gap between two of the shed's cards, and between two rows. */
const SHED_GAP = 24;
const SHED_ROW_GAP = 16;

/** What the shed's page holds under the bar beside its cards: the heading, the way out, and the room round them. */
const SHED_REST = 240;

/**
 * The shed's cards laid in the page's width: each card as it is, the arrow, and a pile of `copies` copies worked on. They are
 * read word by word, so where few rows leave the page room they stand as large as a card in the shop. Regression (a player's
 * three runs, 2026-12-23): two rows of them were drawn at the hand's size, their words 11 px, with half the page empty.
 */
export function shedRows(box: DesignBox, copies: readonly number[]): Laid {
  const rows = Math.max(1, Math.ceil(copies.length / SHED_PAIRS));
  const tall = (box.size.h - BAR_H - SHED_REST - (rows - 1) * SHED_ROW_GAP) / rows;
  return layRows(
    copies.map((k) => ({ a: 2, b: SHED_ARROW + (k - 1) * PILE_STEP })),
    box.size.w - 32 - 2 * GUTTER,
    SHED_PAIRS,
    SHED_GAP,
    SHED_ROW_GAP,
    Math.max(SLOT.w, Math.min(OFFER_FACE.card.w, Math.floor(tall / FACE_RATIO))),
  );
}

/**
 * One of the deck's cards in the shed, on the desk and on a phone: every copy of it as it is, fanned, then the one card
 * the work makes of one of them. That card is the control for the copy on top; each copy under it is its own.
 * Regression (a player's run, 2026-12-22): one Brace stood before a fan of five with Brace+ on top, which read as five
 * Braces made better. He chose it for that, and one was. The card made has its new words marked: he compared two cards
 * word by word each time (a player's three runs, 2026-12-23).
 */
export function ShedPair(props: { readonly copies: readonly { readonly up: CardFaceView; readonly uid: number; readonly actionKey: ActionKey | null }[]; readonly now: (uid: number) => CardFaceView | undefined; readonly berth: number | undefined; readonly face: { readonly w: number; readonly h: number }; readonly arrow: number; readonly step?: number }) {
  const { copies, face } = props;
  const top = copies.length - 1;
  const tip = (up: CardFaceView): TipWords => ({ title: `Upgrade 1 ${props.now(copies[top]!.uid)?.name ?? up.name}`, line: "For the rest of the run." });
  const size = { w: face.w, h: face.h, ...(props.step === undefined ? {} : { step: props.step }) };
  return (
    <div className="row" data-shed-copies={copies.length} style={{ gap: 0, alignItems: "center", flexWrap: "nowrap", flex: "none" }}>
      <span style={{ opacity: 0.75 }}>
        <Pile zone={ZONE.shedNow} {...size} copies={copies.map((c, i) => ({ face: props.now(c.uid) ?? c.up, uid: c.uid, actionKey: i === top ? null : c.actionKey, tip: tip(c.up), why: { title: c.up.name, line: "Not now." }, ...(i === top ? { still: true as const } : {}) }))} />
      </span>
      <span aria-hidden="true" className="display" style={{ width: props.arrow, textAlign: "center", fontSize: "var(--fs-xl)" }}>
        ›
      </span>
      <Pile zone={ZONE.shed} {...size} berth={props.berth} copies={copies.slice(top).map((c) => ({ face: c.up, was: props.now(c.uid), uid: c.uid, actionKey: c.actionKey, tip: tip(c.up), why: { title: c.up.name, line: "Not now." } }))} />
    </div>
  );
}

/** Whether a stop on the line gave the work on her cards (core `StudyView.does`), which is then not done in the engine shed. */
const givenWork = (o: Observation): number | null => (o.screen.view === "study" && o.screen.does === "upgrade" ? o.screen.left : null);
/** The heading over the cards to work on: the engine shed's, or what a stop gave. */
export function shedHead(o: Observation): string {
  const n = givenWork(o);
  return n === null ? W.dayOffName.study : n > 1 ? `Pick up to ${n} cards to upgrade` : "Pick a card to upgrade";
}

/** Whether the shed's way out goes back to Water's choice (core `StudyView.back`: nothing made better yet), and the words on it. */
export function shedOut(o: Observation): { readonly word: string; readonly tip: TipWords; readonly back: boolean } {
  const back = o.screen.view === "study" && o.screen.back === true;
  if (back) return { word: "BACK", back, tip: { title: "Back", line: "Back to the water, with no card upgraded." } };
  return { word: "DONE", back, tip: { title: "Done", line: givenWork(o) === null ? `${W.finishUpgrades[0]!.toUpperCase()}${W.finishUpgrades.slice(1)}, and roll on.` : "Keep the rest as they are, and roll on." } };
}

/**
 * The engine shed: each card of the deck that can go a tier up, every copy of it as it is and the one card the work makes
 * of one of them (`ShedPair`); BACK goes back to the water while nothing is made better, else DONE leaves. Regressions: early slice, verifier r1
 * finding 6, the page had no heading and drew only the upgraded faces, so what a tier changes could not be read; the
 * slice's gate (2026-12-15), twelve pairs at 1024 by 768 drew 96 by 146 faces and the Ash Hopper's words ran past them.
 */
export function Shed(props: Props) {
  const m = props.model;
  const lt = pageObs(m);
  const o = lt?.inner;
  if (o === undefined || o.screen.view !== "study") return <Page {...props} region="shed">{null}</Page>;
  if (takesOut(m)) return <><TakenOut {...props} top={BAR_H} /><TrainBar model={m} send={props.send} /></>;
  const ups = o.screen.upgrades;
  const key = (uid: number): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "upgrade" && (l.action.action.card as unknown as number) === uid)?.key ?? null;
  const done = m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "finishStudy")?.key ?? null;
  const now = (uid: number) => o.run.deck.find((d) => (d.uid as unknown as number) === uid);
  // Copies of a card as it is (the same card, tier and Berth) are worked on alike: one pile.
  const groups = pilesOf(ups, (c) => {
    const uid = c.uid as unknown as number;
    return copyOf(now(uid) ?? c, berthOfCard(lt ?? null, uid));
  });
  const laid = shedRows(props.box, groups.map((g) => g.copies.length));
  return (
    <Page {...props} region="shed">
      <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-title)", flex: "none" }}>
        {shedHead(o)}
      </h2>
      <PileRows zone={ZONE.shed} laid={laid} gap={SHED_GAP} rowGap={SHED_ROW_GAP}>
        {(i) => {
          const g = groups[i]!;
          return <ShedPair key={g.id} copies={g.copies.map((c) => ({ up: c, uid: c.uid as unknown as number, actionKey: key(c.uid as unknown as number) }))} now={now} berth={berthOfCard(lt ?? null, g.copies[0]!.uid as unknown as number)} face={laid.face} arrow={SHED_ARROW} />;
        }}
      </PileRows>
      {done !== null && (
        <Plain actionKey={done} tip={shedOut(o).tip} moveOn="done">
          {shedOut(o).word}
        </Plain>
      )}
    </Page>
  );
}

// ---- the ending --------------------------------------------------------------------------------------------------------

/** The last scene (bible/story.ts `a3-end`). */
const LAST_SCENE = story.scenes.find((s) => s.key === "a3-end");

/**
 * The pictures a won run ends on, before its last page: the bible's last scene, a picture for each line of it and for each
 * that says nothing. Each stands the figures the fights drew in front of a place (staged.tsx). Regression (a player's
 * look, 2026-12-21): a won run went from the last blow to one picture of a roaring firebox, with nobody in it, over the
 * words that the fire was going out.
 */
export function endingPictures(flags: readonly string[] = []): readonly ScenePicture[] {
  const said: Said[][] = [];
  // A line only some runs hear (bible `Line.only`: Ezra's, once she has paid her way) opens the picture of the line after it.
  let first: Said[] = [];
  for (const l of LAST_SCENE?.lines ?? []) {
    const line = l.text === "" ? [] : [{ by: castName(l.by), text: l.text }];
    if (l.only !== undefined) {
      if (flags.includes(l.only)) first = line;
      continue;
    }
    said.push([...first, ...line]);
    first = [];
  }
  return said.map((lines, i) => picturedOf(`scene/a3-end-${i + 1}`, lines));
}

/** A panel's picture with its lines: its own painted picture where it has one, else its place with who speaks stood in it. */
export function picturedOf(panel: string, lines: readonly Said[]): ScenePicture {
  const picture = panelKey(panel);
  const own = picture === `panel/${panel.replace(/^(scene|panel)\//, "").replace(/-/g, "_")}`;
  // A painted scene is laid again whole (staged.tsx `painted`): the window's own drawing of it is cut to the window.
  const s = (own ? null : stagingOf(panel)) ?? (picture.startsWith("panel/") ? painted(picture) : null);
  return s === null ? { picture, lines } : stagedAs(s, lines);
}

/** The scene in whose last picture the Devil takes the carriages with his bills on. */
const COLLECTS = "scene/a3-open";
/** A picture's lines, each by who says it. */
const saidOn = (p: EndingPanel): readonly Said[] => p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says }));
const stagedAs = (s: Staging, lines: readonly Said[]): ScenePicture => ({ picture: s.picture, lines, front: <Front s={s} /> });

/** The train at rest in the field, on the last page of a run won. */
export function TrainAtRest(props: { readonly cars: readonly string[]; readonly w: number; readonly h: number }) {
  const s = atRest(props.cars);
  return (
    <span style={{ position: "relative", display: "block", width: props.w, height: props.h }}>
      <Art artKey={s.picture} w={props.w} h={props.h} fit="cover" />
      <Front s={s} />
    </span>
  );
}

/** What an ending's page holds besides its picture, at its most: the heading or what beat her, the lines, the runs, the ways on. */
const ENDING_REST = 472;

/** How a card's worth stands among the deck's, for the carriages of the last page: the rarest first. */
const RANK: Readonly<Record<string, number>> = { rare: 0, uncommon: 1, common: 2 };

/**
 * The train the run built, a car's art for each carriage: what rode in its last fight where it rode, then the rest of
 * the deck's cards, the rarest first and each kind once, on the carriages that stood empty.
 */
export function trainBuilt(m: Model): readonly string[] {
  const o = pageObs(m);
  if (o === null) return [ART.empty, ART.empty, ART.empty];
  const last = m.before?.fight ?? null;
  const n = Math.max(3, last?.train.flatcars.length ?? o.carriages ?? 3);
  const kindOf = (uid: number): string | null => cardKind(m.before?.inner ?? o.inner, uid) ?? cardKind(o.inner, uid);
  const rode = Array.from({ length: n }, (_, i): string | null => {
    const uid = last?.train.flatcars.find((f) => f.flatcar === i + 1)?.card?.uid ?? m.before?.lays.find((l) => l.flatcar === i + 1)?.card ?? o.berths?.find((b) => b.flatcar === i + 1)?.card;
    const kind = uid === undefined ? null : kindOf(uid);
    return kind !== null && hasOwnCar(kind) ? kind : null;
  });
  const spare = [...new Set(o.inner.run.deck.filter((c) => RANK[c.rarity] !== undefined).sort((a, b) => RANK[a.rarity]! - RANK[b.rarity]!).map((c) => String(c.card)))].filter((k) => hasOwnCar(k) && !rode.includes(k));
  return rode.map((k) => { const kind = k ?? spare.shift() ?? null; return kind === null ? ART.empty : ART.car(kind); });
}

/** What a run won was, in a line on its last page. Regression (a player's run, 2026-12-23): the page was the same for every run. */
export const wonSaid = (o: Observation): Said => ({ by: null, text: `Won on ${o.run.difficulty === "hard" ? "Hard" : "Regular"} with ${o.run.hp} of ${o.run.maxHp} health, ${o.run.deck.length} cards and ${o.run.relics.length} ${o.run.relics.length === 1 ? "fitting" : "fittings"}.` });

/**
 * The run's end, won or lost, with the run bar still up: what beat her, what the run did to his wins in a row, and one
 * main control that starts the next run on the difficulty just played (2026-12-22); the other difficulty and the title
 * quieter beside it.
 */
export function Ending(props: Props) {
  const lt = pageObs(props.model) ?? null;
  const o = lt?.inner;
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const panel = o?.screen.view === "over" ? o.screen.ending[0] : undefined;
  const lines: readonly Said[] = won
    ? [...(panel?.lines ?? []).map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })), wonSaid(o)]
    : [
        { by: castName("villain"), text: bible("loss/line") },
        { by: castName("player"), text: bible("loss/answer") },
      ];
  const title = won ? (LAST_SCENE?.title ?? "") : "";
  // The last page waits until its pictures have been gone through: nothing of it shows under them as they come in.
  if (won && props.model.seamAt < picturesOver(props.model).length) return <Page {...props} region="ending">{null}</Page>;
  const { w: W, h: H } = props.box.size;
  const room = H - BAR_H - ENDING_REST;
  const h = Math.round(won ? Math.min(1040 / 1.77, (W - 96) / 1.77, room) : Math.min(360, (W - 96) / 2, room));
  const w = Math.round(1.77 * h);
  return (
    <>
    {/* The line where the run ended, dimmed under the page (early slice, verifier r1 finding 6: a lost run ended on one
        figure on a flat ground). */}
    {!won && o !== undefined && (
      <div data-region="ending-place" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        {props.model.land === undefined && <Art artKey={backdropOf(o.run.act)} w={W} h={H} fit="cover" />}
        <span style={{ position: "absolute", inset: 0, background: "var(--game-band)", opacity: lostDim(props.model) }} />
      </div>
    )}
    <Page {...props} region="ending">
      {won && title !== "" && <h1 style={{ fontSize: "var(--fs-title)" }}>{title}</h1>}
      {won && (
        <span data-region="ending-picture" style={{ width: w, height: h, borderRadius: 8, overflow: "hidden", display: "block" }}>
          {panel === undefined ? <TrainAtRest cars={trainBuilt(props.model)} w={w} h={h} /> : <Art artKey={panelKey(panel.panel)} w={w} h={h} fit="cover" />}
        </span>
      )}
      {/* A run lost: the Devil on foot, back at his desk at the foot of the road, saying her number (story 8.5). */}
      {!won && (
        <span data-region="ending-picture" style={{ width: Math.round(h * 0.7), height: h, display: "block" }}>
          <Art artKey="char/villain/idle" w={Math.round(h * 0.7)} h={h} fit="contain" alt={castName("villain")} />
        </span>
      )}
      <Lines lines={lines} />
      <BeatBy />
      <EndLine style={{ fontSize: "var(--fs-lg)" }} />
      <LastRuns named />
      {o !== undefined && <AgainButton label={AGAIN} difficulty={o.run.difficulty} send={props.send} />}
      <div className="row" style={{ gap: 10 }}>
        <ChooseButton send={props.send} />
        <TipButton words={{ title: "Title", line: won ? "Back to the title. The run is won." : "Back to the title." }} data-control={CONTROL.toTitle} data-move-on="title" style={QUIET} onClick={() => props.send({ kind: "title" })}>
          TITLE
        </TipButton>
      </div>
    </Page>
    </>
  );
}

// ---- the deck's drawer -------------------------------------------------------------------------------------------------

/** Every card of the deck, two a row, each large enough to keep its picture beside its words (faces.ts). */
export function DeckDrawer(props: Props) {
  const o = pageObs(props.model);
  const phone = props.box.form === "phone" ? phoneDrawerFace(props.box.size) : null;
  const face = phone ?? drawerFace(props.box);
  const by = phone === null ? { x: 5, y: 8 } : { x: 3, y: 5 };
  const billed = (uid: number): boolean => o?.billed?.includes(uid) === true;
  const stacks = pilesOf(keptDeck(o?.inner.run.deck ?? []), (c) => `${copyOf(c, berthOfCard(o, c.uid as unknown as number))}${billed(c.uid as unknown as number) ? " billed" : ""}`);
  return (
    <div data-zone={ZONE.deck} style={{ display: "grid", gridTemplateColumns: `repeat(${phone?.cols ?? 2}, ${face.w}px)`, columnGap: phone === null ? DRAWER_GAP : 6, rowGap: (phone === null ? DRAWER_GAP : 6) + by.y, marginTop: 8 + by.y }}>
      {stacks.map(({ copies }) => {
        const c = copies[0]!;
        const berth = berthOfCard(o, c.uid as unknown as number);
        return (
          <span key={c.uid} data-stack={copies.length} style={{ position: "relative", display: "block", marginBottom: berth === undefined ? 0 : BERTH_FOOT }}>
            {copies.length > 1 && <Behind w={face.w} h={face.h} by={by} phone={phone !== null} />}
            <HowMany.Provider value={copies.length}>
              <Card face={faceOf(c)} w={face.w} h={face.h} zone={ZONE.deck} kindWord={false} tips />
            </HowMany.Provider>
            {billed(c.uid as unknown as number) && <BillOn h={face.h} />}
            {berth !== undefined && <BerthMark flatcar={berth} name={c.name} />}
          </span>
        );
      })}
    </div>
  );
}

// ---- where the page is, and the act seam over it -----------------------------------------------------------------------

/** Where the model says the page is: the presented observation's screen, the water tower's page after a drink. */
export function route(m: Model): Route {
  const v = pageObs(m)?.inner.screen.view;
  // Past its one fight a start is over, won or lost: the reward the fight would pay a run is not offered.
  if (startPage(m)?.at === "won") return { view: "ending" };
  switch (v) {
    case "encounter":
      return { view: "fight" };
    case "reward":
      return { view: "reward" };
    case "fence":
    case "study":
      return { view: "service", service: v };
    case "over":
      return { view: "ending" };
    default:
      return m.rest !== null ? { view: "rest" } : stopOf(m) !== null ? { view: "run", part: "stop" } : { view: "run" };
  }
}

/** The painted pictures that go by another name than their scene's: the cab, where the first switch is played, and Act 3's opening. */
const SCENE_PICTURES: Readonly<Record<string, string>> = {
  "a1-switch": "panel/home_cab",
  "a3-open": "panel/act3_open",
};

/**
 * A scene's picture by its panel's key (content/seams.ts names each `scene/<the scene's key>`): its own, the art run's
 * `panel/<id>`, once it is painted; until then the painted picture nearest it. Regression (2026-12-21): the chart's row
 * scenes, the first right after the run's first fight, showed a flat drawing in code while the Devil Rides Up stood
 * painted and unused.
 */
export function panelKey(panel: string): string {
  const id = panel.replace(/^(scene|panel)\//, "");
  const own = `panel/${id.replace(/-/g, "_")}`;
  if (art.picture(own) !== null) return own;
  const act = /^a([1-9])-/.exec(id);
  return SCENE_PICTURES[id] ?? (act === null ? own : backdropOf(Number(act[1])));
}

/**
 * The pictures the last step played, each with its lines by who says them: its act seam (the engine's `seam`), then the
 * scenes of the row it came to on the act's map (core `MapView.scenes`, shown until the player's next action).
 */
export function seamPictures(o: LtObs | null): readonly ScenePicture[] {
  if (o === null) return [];
  // What a stop says as the train comes to it is on its own page (stop.tsx).
  const here = o.road?.stop?.scenes ?? [];
  const taken = collecting(o);
  const pictures = [
    ...inPictures(o.seam).flatMap((p) => {
      const said = saidOn(p);
      // The last of what is said there is said over the carriages he takes, as they roll away.
      return taken !== null && p.panel === COLLECTS ? [picturedOf(p.panel, said.slice(0, -1)), stagedAs(taken, said.slice(-1))] : [picturedOf(p.panel, said)];
    }),
    ...(o.inner.run.map?.scenes ?? []).filter((x) => !here.includes(x.id)).flatMap((x) => {
      const met = stopPicture(o, x.id);
      return inPictures(x.panels).map((p) => (met === null ? picturedOf(p.panel, saidOn(p)) : stagedAs(met, saidOn(p))));
    }),
  ];
  const won = o.inner.screen.view === "over" && o.inner.screen.result === "won";
  return won ? [...pictures, ...endingPictures(o.inner.run.flags)] : pictures;
}

/**
 * The pictures that stand over the page now: the ones the last step played. While that step plays out over the page as it
 * was, the pictures of the step before are behind the player. Regression (found in a played run, 2026-12-21): the first
 * switch's scene, seen and gone on from over the chart, stood over it whole again as the run travelled on.
 */
export const picturesOver = (m: Model): readonly ScenePicture[] => (m.before !== undefined && pageObs(m) === m.before ? [] : seamPictures(pageObs(m)));

/** The seam's picture drawn now, over the page under the bar; CONTINUE goes on, and after the last the page is the player's. */
export function SeamOver(props: Props) {
  const m = props.model;
  const pictures = picturesOver(m);
  const n = Math.min(m.seamAt, pictures.length - 1);
  const picture = pictures[n];
  if (picture === undefined) return null;
  const { w, h } = props.box.size;
  const onGo = () => props.send({ kind: "local", msg: { t: "seam" } });
  const phone = props.box.form === "phone";
  const rect = phone ? phoneSeamPanel(props.box.size) : { x: 16, y: BAR_H + 16, w: w - 32, h: h - BAR_H - 32 };
  if (picture.lines.length === 0)
    return (
      <Moving.Provider value={moves(m)}>
        {!phone && <UnderStrip box={props.box} top={BAR_H} ends />}
        <SilentPicture rect={rect} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={onGo} />
      </Moving.Provider>
    );
  // On a phone the game's own panel (phone/scene.tsx): the picture beside words a finger scrolls, CONTINUE under them.
  if (phone)
    return (
      <Moving.Provider value={moves(m)}>
        <PhoneScenePanel rect={rect} pictures={pictures} n={n} level={levelOf(m.shell.settings.motion)} onGo={onGo} />
      </Moving.Provider>
    );
  return (
    <Moving.Provider value={moves(m)}>
      {/* The land goes by to the window's sides: under a picture and its words it is covered, or it runs past them on both. */}
      <UnderStrip box={props.box} top={BAR_H} ends />
      <ScenePanel at={{ rect, radius: 12 }} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={onGo} oneRow />
    </Moving.Provider>
  );
}

/**
 * Over the page: the pictures the last step played while the player has not gone on from each (`scene:<n>`, from 1).
 */
export const over: Views<Shape>["over"] = (m) => {
  // Nothing of the page under a card is played before the card is closed: no pass of the train runs behind it.
  const picture = picturesOver(m)[m.seamAt];
  if (picture !== undefined) return { name: `${SCENE_OVER}:${m.seamAt + 1}`, view: SeamOver, holds: true, says: picture.lines.map((l) => (l.by === null ? l.text : `${l.by}: ${l.text}`)) };
  return null;
};
