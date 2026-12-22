// The pages between fights and at the run's end (packages/shell/src/game.ts `Views`): the reward after a fight, the
// water tower's rest, the Cash Cow's shop, the engine shed, the ending won or lost, the deck's drawer, where the model
// says the page is, and the act seam drawn over any page. Every page of a run draws the run bar (health, scrip, the
// deck, the fittings; LN294), and every legal action on a page is one control with its key. The lines said on them are
// the bible's strings (bible/story.ts `strings`): the Cash Cow's line by act, Clinker's at the water tower, the Devil's
// and Daisy's at a loss.

import type { CSSProperties, ReactNode } from "react";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import { wordsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Route, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER, saysAttrs } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { Card, RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import type { BerthItem } from "./chart.tsx";
import { BAR_H, BERTH_SET_H, BerthDone, BerthRow, CLOSE_ROW, INK, LAMP, REWARD_AROUND, RunBody, TrainBar, bible, deckRow } from "./chart.tsx";
import { backdropOf } from "./scene.tsx";
import type { LtObs, Model, Shape, Straight, Won } from "./shape.tsx";
import { BERTHS } from "../content/keys.ts";
import { ACT_CARD, CONTROL, ZONE, berthOfPayload, faceOf, keptDeck, pageObs } from "./shape.tsx";
import { art } from "./art.tsx";
import { DRAWER_GAP, FACE_LEAST, FACE_RATIO, SHOP_CARD, SHOP_RELIC, drawerFace } from "./faces.ts";
import { SLOT } from "./layout.tsx";
import { castName, closingOf, metBefore } from "./said.ts";
import { Front, atRest, stagingOf } from "./staged.tsx";
import { phoneDrawerFace, phoneRestNote, phoneSeamPanel } from "./phone/pages.tsx";
import { TAP as PHONE_TAP } from "./phone/rect.tsx";
import { PhoneScenePanel } from "./phone/scene.tsx";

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

/** A price: the scrip glyph and the number, said of the action that pays it (B5.29-page-says). */
export function Price(props: { readonly n: number; readonly on: readonly string[]; readonly tip: TipWords; readonly dim?: boolean; readonly style?: CSSProperties }) {
  const tip = useTip(props.tip);
  return (
    <span {...tip} {...(props.on.length === 0 ? {} : saysAttrs({ what: "costs", of: "gold", n: props.n, on: props.on }))} role="img" aria-label={props.tip.title} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--fs-md)", opacity: props.dim === true ? 0.5 : 1, ...props.style }}>
      <Glyph name="gold" size={18} />
      <span>{props.n}</span>
    </span>
  );
}

/** A card offered: the whole card the control that takes it, or drawn dim with no control when it can't be taken. */
export function OfferedCard(props: { readonly face: CardFaceView; readonly uid: number; readonly actionKey: ActionKey | null; readonly zone: string; readonly w: number; readonly h: number; readonly tip?: TipWords; readonly why?: TipWords; readonly kindWord?: boolean }) {
  const tip = useTip(props.tip ?? { title: props.face.name, line: "" });
  const why = useTip(props.why ?? { title: props.face.name, line: "" });
  const card = <Card face={faceOf(props.face, props.uid)} w={props.w} h={props.h} zone={props.zone} tips kindWord={props.kindWord} />;
  if (props.actionKey === null)
    return (
      <span {...why} role="img" aria-label={props.why?.title ?? props.face.name} style={{ display: "block", opacity: 0.45 }}>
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
 * spine), and room for a pointer.
 */
export const PILE_STEP = 40;

/** A pile's width at a face `w` wide is `a * w + b`. */
export type Span = { readonly a: number; readonly b: number };

/** The piles laid: the face they are drawn at, the piles of each row by index, and the room the rows take. */
export type Laid = { readonly face: { readonly w: number; readonly h: number }; readonly rows: readonly (readonly number[])[]; readonly width: number; readonly height: number };

/**
 * Piles laid in rows by their count alone, at most `most` a row and shared evenly between the rows, so a window dragged
 * wider never sends a pile to another row (screen.resize-sweep: rows of as many as fit sent a card of the Cash Cow's
 * 575 px up a row in one frame of a drag); each face as wide as the widest row lets it in `width`, the hand's at most and
 * `FACE_LEAST` at least, so it moves with the window a pixel at a time and its words stand whole. A page whose room is
 * narrower or shorter than the rows scrolls them.
 */
export function layRows(spans: readonly Span[], width: number, most: number, gap: number, rowGap: number): Laid {
  const n = spans.length;
  const count = Math.max(1, Math.ceil(n / most));
  const per = Math.max(1, Math.ceil(n / count));
  const rows = Array.from({ length: count }, (_, r) => Array.from({ length: Math.max(0, Math.min(per, n - r * per)) }, (_, i) => r * per + i)).filter((r) => r.length > 0);
  const sum = (row: readonly number[], f: (s: Span) => number): number => row.reduce((t, i) => t + f(spans[i]!), 0);
  const byW = Math.min(Number.POSITIVE_INFINITY, ...rows.map((row) => (width - sum(row, (s) => s.b) - (row.length - 1) * gap) / sum(row, (s) => s.a)));
  const w = Math.floor(Math.max(FACE_LEAST.w, Math.min(SLOT.w, byW)));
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
 * of a card are told apart where one of them is worked on or sold (a player's look, 2026-12-21).
 */
export function BerthMark(props: { readonly flatcar: number; readonly name: string }) {
  const fitting = Object.entries(BERTHS).find(([, n]) => n === props.flatcar)?.[0];
  const tip = useTip({ title: `Rides on carriage ${props.flatcar}`, line: `${props.name} is there in every fight, coupled free from the first turn.` });
  if (fitting === undefined) return null;
  return (
    <span {...tip} data-berth-mark={props.flatcar} role="img" aria-label={`Rides on carriage ${props.flatcar}`} className="display" style={{ position: "absolute", right: 6, bottom: 2 - BERTH_FOOT, height: 24, display: "inline-flex", alignItems: "center", gap: 5, padding: "0 8px 0 0", borderRadius: 12, background: LAMP, color: INK, border: `2px solid ${INK}`, fontSize: 12, whiteSpace: "nowrap", zIndex: 1 }}>
      <span style={{ width: 20, height: 20, borderRadius: "50%", overflow: "hidden", flex: "none" }}>
        <Art artKey={`relic/${fitting}`} w={20} h={20} fit="cover" alt="" />
      </span>
      CARRIAGE {props.flatcar}
    </span>
  );
}

/** Room a page's scrolling rows keep for the browser's scrollbar at each side, so a scrollbar never moves them. */
const GUTTER = 15;

/** A page's rows of piles, under its other parts: they take the room left, and scroll where they need more. */
function PileRows(props: { readonly zone: string; readonly laid: Laid; readonly gap: number; readonly rowGap: number; readonly children: (i: number) => ReactNode }) {
  return (
    <div data-zone={props.zone} style={{ alignSelf: "stretch", flex: "0 1 auto", minHeight: 0, overflow: "auto", scrollbarGutter: "stable both-edges", display: "flex", flexDirection: "column", alignItems: "safe center", gap: props.rowGap }}>
      {props.laid.rows.map((row, r) => (
        <div key={r} className="row" style={{ gap: props.gap, flexWrap: "nowrap", flex: "none", alignItems: "center" }}>
          {row.map((i) => props.children(i))}
        </div>
      ))}
    </div>
  );
}

/** A copy of a card in a pile: the card, the action that takes it, and what its tooltip says. */
export type Copy = { readonly face: CardFaceView; readonly uid: number; readonly actionKey: ActionKey | null; readonly tip: TipWords; readonly why: TipWords };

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
  const card = <Card face={faceOf(c.face, c.uid)} w={props.w} h={props.h} zone={props.zone} kindWord={false} tips={!spine} spine={spine} inSight={props.inSight} />;
  const at: CSSProperties = { position: "absolute", left: props.left, top: 0, width: props.inSight, height: props.h, overflow: "visible" };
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

/**
 * One speaker's line said over a page in breaths: a caption a sentence, the speaker named on the first. The bible's
 * words, every one kept; a caption over the stage holds at most twelve words (screen.dress, L61-dress: the stoker's
 * water tower line held 15 with his name, the Cash Cow's 17).
 */
export function breaths(by: string, text: string): Said[] {
  const parts = text.match(/[^.?!]+[.?!]+["')]*\s*|[^.?!]+$/g)?.map((x) => x.trim()).filter((x) => x !== "") ?? [text];
  return parts.map((t, i) => ({ by: i === 0 ? by : null, text: t }));
}

/** An offered card: large enough that its name and words read whole. */
export const REWARD_CARD = { w: 188, h: 262 } as const;
const CARD = REWARD_CARD;

/** A Berth's offers on a page, from the legal actions (the train's hub acts), each with its fitting, flatcar and card. */
export function berthOf(m: Model): BerthItem[] {
  return m.legal.flatMap((l) => {
    if (l.action.t !== "inner" || l.action.action.t !== "mech") return [];
    const b = berthOfPayload(l.action.action.payload);
    return b === null ? [] : [{ key: l.key, ...b }];
  });
}

/**
 * The reward's offered card: the largest face of the three the client draws whole (the reward's, the crate's, the
 * hand's; test/faces.test.tsx) that the page's height holds over the Berth's row. Regression (early slice, verifier r3,
 * its blocker): the Berth's row kept its cards at 72 by 100 to leave the reward its room.
 */
export function rewardCard(box: DesignBox, below: number): { readonly w: number; readonly h: number } {
  const room = box.size.h - BAR_H - below - REWARD_AROUND;
  return [CARD, SHOP_CARD, SLOT].find((c) => c.h <= room) ?? SLOT;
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

/**
 * The reward's heading: the fight beaten, and what it paid (the scrip, the health healed), each a glyph and a number. Regression (early slice, verifier r1 finding 6): the page had no heading and said nothing of what
 * the fight had paid.
 */
function Haul(props: { readonly won: Won; readonly o: Observation }) {
  const w = props.won;
  // The fight's closing line, said under its name (said.ts `closingOf`).
  const beaten = Object.values(game.content.cases).find((c) => c.name === w.fight);
  const close = beaten === undefined ? null : closingOf(beaten.id as string, metBefore(props.o, w.fight));
  return (
    <div data-region="haul" className="col" style={{ alignItems: "center", gap: 10 }}>
      <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-title)" }}>
        {w.fight}: beaten
      </h2>
      {close !== null && (
        <p data-said="close" data-words="story" style={{ margin: 0, fontSize: "var(--fs-md)" }}>
          <span className="display">{close.by}: </span>
          {close.text}
        </p>
      )}
      <div className="row" style={{ gap: 28, alignItems: "center" }}>
        {w.gold > 0 && <Paid glyph="gold" n={`+${w.gold}`} tip={{ title: `Paid ${w.gold}`, line: "The fight's pay, for the Cash Cow's shop." }} />}
        {w.heal > 0 && <Paid glyph="health" n={`+${w.heal}`} tip={{ title: `Healed ${w.heal}`, line: "Daisy's health, back after the fight." }} />}
      </div>
    </div>
  );
}

/** After a fight: a card of three, or the fittings a hard fight or a boss pays, and a Berth's card where one waits. */
export function Reward(props: Props) {
  const m = props.model;
  const o = pageObs(m)?.inner;
  if (o === undefined || o.screen.view !== "reward") return <Page {...props} region="reward">{null}</Page>;
  const choice = o.screen.choice;
  const keyOf = (t: string, id: string): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && l.action.action.t === t && ((l.action.action as { card?: string; relic?: string }).card ?? (l.action.action as { relic?: string }).relic) === id)?.key ?? null;
  const skip = m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard")?.key ?? null;
  const leave = m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "leaveRelic")?.key ?? null;
  const berth = berthOf(m);
  const lay = deckRow(berth.length, props.box.size);
  const room = berth.length > 0 ? lay.h : m.berthed !== undefined ? BERTH_SET_H : 0;
  const card = rewardCard(props.box, room);
  const won = m.won ?? null;
  return (
    <>
    <Page {...props} region="reward" style={{ bottom: room }}>
      {won !== null && <Haul won={won} o={o} />}
      {choice.choice === "card" ? (
        <div className="row" data-zone={ZONE.reward} style={{ justifyContent: "center", gap: 18, flexWrap: "nowrap" }}>
          {choice.options.map((f, i) => (
            <OfferedCard key={`${f.card}-${i}`} face={f} uid={1000 + i} actionKey={keyOf("takeCard", f.card)} zone={ZONE.reward} w={card.w} h={card.h} tip={{ title: `Take ${f.name}`, line: "It goes into your deck." }} />
          ))}
        </div>
      ) : (
        <div data-region="options" className="row" style={{ width: "100%", gap: 18, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap" }}>
          {choice.options.map((r) => (
            <ThingOffer key={r.relic} thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} actionKey={keyOf("takeRelic", r.relic)} width={offerWidth(choice.options.length)} take={{ title: `Take ${r.name}`, line: `Bolt this ${RELIC} on for the rest of the run.` }} moveOn="relic" />
          ))}
        </div>
      )}
      <div className="row" style={{ justifyContent: "center", gap: 10 }}>
        {skip !== null && (
          <Plain actionKey={skip} tip={{ title: "Skip", line: "Take no card, and go on." }} moveOn="skip">
            SKIP
          </Plain>
        )}
        {leave !== null && (
          <Plain actionKey={leave} tip={{ title: "Leave it", line: `Take no ${RELIC}, and go on.` }} moveOn="leave">
            LEAVE
          </Plain>
        )}
      </div>
    </Page>
    {berth.length > 0 ? <BerthRow berth={berth} o={o} lay={lay} /> : m.berthed !== undefined && <BerthDone set={m.berthed} o={o} />}
    </>
  );
}

// ---- the water tower ---------------------------------------------------------------------------------------------------

/** The rest's note over the chart: what the water tower healed, and Clinker's line. */
const NOTE_H = 84;

/** A drink just taken at Water: what it healed and Clinker's line, over the chart, whose ways go on from it. */
export function Rest(props: Props) {
  const heal = props.model.rest?.heal ?? 0;
  const tip = useTip({ title: `Healed ${heal}`, line: "Daisy's health, back from the water tower." }, { page: "t:water" });
  return (
    <div data-region="rest" style={{ position: "absolute", inset: 0 }}>
      <RunBody model={props.model} box={props.box} top={BAR_H + NOTE_H} />
      <div style={{ position: "absolute", left: 16, right: 16, top: BAR_H + 6, height: NOTE_H - 6, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <span {...tip} role="img" aria-label={`Healed ${heal}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "var(--fs-xl)" }}>
          {/* The water tower's own sign and what it poured, in the brimstone blue of the chart's creek. */}
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--game-chart-creek, currentColor)" }}>
            <Glyph name="water" size={40} />
            <span>+{heal}</span>
          </span>
        </span>
        {/* Clinker, who swings the spout across, beside his line (the kept style's home: the stoker in the cab). */}
        <span data-region="rest-stoker" style={{ display: "block", width: STOKER.w, height: STOKER.h, flex: "none" }}>
          <Art artKey="char/stoker/idle" w={STOKER.w} h={STOKER.h} fit="contain" alt="" />
        </span>
        <Lines lines={breaths(castName("stoker"), bible("water/line"))} />
      </div>
      <TrainBar model={props.model} send={props.send} />
    </div>
  );
}

/** Clinker's picture beside his line over the water tower's chart: as tall as the note lets him stand. */
export const STOKER = { w: 56, h: NOTE_H - 12 } as const;

// ---- the Cash Cow's shop -----------------------------------------------------------------------------------------------

const SHOP_GAP = 14;
/** The Cash Cow's picture beside her line (T7 r2 first-timer 17: she spoke and was never pictured). */
export const TRADER = { w: 56, h: 44 } as const;
const TRADER_ART = "char/trader/idle";
/** The Cash Cow beside her line, once she is painted: her stand-in, at this size, was a sliver that read as nothing. */
export function TraderPicture() {
  if (art.picture(TRADER_ART) === null) return null;
  return (
    <span data-region="shop-trader" style={{ display: "block", width: TRADER.w, height: TRADER.h, flex: "none" }}>
      <Art artKey={TRADER_ART} w={TRADER.w} h={TRADER.h} fit="contain" alt="" />
    </span>
  );
}
/** The gap between two piles of her pick of the deck, and between two rows. */
const DECK_GAP = 10;
/** The most piles a row of her pick of the deck holds. */
const DECK_PILES = 6;

/**
 * Her crate in one row at every width of the grid: its cards and fittings at their full size, shrunk together to fit a
 * narrow page, a card never under the least face (at 1024 by 768 the five cards and two fittings stand at 127 px).
 */
export function crateOf(box: DesignBox, cards: number, relics: number): { readonly card: { readonly w: number; readonly h: number }; readonly relicW: number } {
  const natural = cards * (SHOP_CARD.w + SHOP_GAP) + relics * (SHOP_RELIC + SHOP_GAP);
  const fit = Math.max(FACE_LEAST.w / SHOP_CARD.w, Math.min(1, (box.size.w - 48) / Math.max(1, natural)));
  return { card: { w: Math.floor(SHOP_CARD.w * fit), h: Math.floor(SHOP_CARD.h * fit) }, relicW: Math.floor(SHOP_RELIC * fit) };
}

/** Her pick of the deck laid in the page's width: piles of `copies` copies each, in rows of at most `DECK_PILES`. */
export function deckRows(box: DesignBox, copies: readonly number[]): Laid {
  return layRows(
    copies.map((k) => ({ a: 1, b: (k - 1) * PILE_STEP })),
    box.size.w - 32 - 2 * GUTTER,
    DECK_PILES,
    DECK_GAP,
    DECK_GAP,
  );
}

/** The Cash Cow's handcar: her cards and fittings at her prices, a card taken off Daisy's hands, and her line for the act. */
export function Shop(props: Props) {
  const m = props.model;
  const o = pageObs(m)?.inner;
  if (o === undefined || o.screen.view !== "fence") return <Page {...props} region="shop">{null}</Page>;
  const s = o.screen;
  const key = (t: string, test: (a: Record<string, unknown>) => boolean): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && l.action.action.t === t && test(l.action.action as unknown as Record<string, unknown>))?.key ?? null;
  const leave = key("leaveFence", () => true);
  const removals = o.run.deck.map((c) => ({ c, k: key("removeCard", (a) => a["card"] === c.uid) }));
  const removing = !s.removalUsed && removals.some((r) => r.k !== null);
  const removeKeys = removals.flatMap((r) => (r.k === null ? [] : [r.k]));
  const { card, relicW } = crateOf(props.box, s.cards.length, s.relics.length);
  const said = breaths(castName("trader"), bible(`shop/act-${o.run.act}`));
  // Her pick of Daisy's deck: each card's copies a pile, at the hand's face where the page is wide enough and never
  // under the least face, whose words stand whole; rows the page has no room for scroll.
  const piles = pilesOf(removals, (r) => copyOf(r.c, berthOfCard(pageObs(m), r.c.uid as unknown as number)));
  const laid = deckRows(props.box, piles.map((p) => p.copies.length));
  // LN539: the deck opens only on a press of the removal's one control, and BACK shuts it, removing nothing.
  const open = removing && m.removing === true;
  const setOpen = (v: boolean) => props.send({ kind: "local", msg: { t: "removing", open: v } });
  return (
    <Page {...props} region="shop" style={{ justifyContent: "flex-start", gap: 12 }}>
      <div className="row" style={{ justifyContent: "center", alignItems: "center", gap: 12, flexWrap: "nowrap" }}>
        <TraderPicture />
        <Lines lines={said} />
      </div>
      <div className="row" style={{ justifyContent: "center", alignItems: "flex-start", gap: SHOP_GAP, flexWrap: "nowrap" }}>
        {s.cards.map((c, i) => {
          const k = c.sold ? null : key("buyCard", (a) => a["card"] === c.card.card);
          return (
            <div key={`${c.card.card}-${i}`} className="col" data-zone={ZONE.shop} style={{ alignItems: "center", gap: 4 }}>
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
            <div key={r.relic} className="col" style={{ alignItems: "center", gap: 4, width: relicW }}>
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
      {removing && !open && <RemoveCard price={s.removalPrice} on={removeKeys} onOpen={() => setOpen(true)} />}
      {/* Her deck open: each card's copies a pile, each copy the control that removes it, at the price; BACK shuts it. */}
      {open && (
        <div data-region="remove" className="col" style={{ alignItems: "center", alignSelf: "stretch", gap: 6, flex: "0 1 auto", minHeight: 0 }}>
          <span className="row" style={{ alignItems: "center", gap: 10, flex: "none" }}>
            <Glyph name="junk" size={20} title="Take a card off your hands" />
            <span className="display" style={{ fontSize: "var(--fs-md)" }}>
              {REMOVE_HEAD}
            </span>
            <Price n={s.removalPrice} on={removeKeys} tip={{ title: `Remove a card: ${s.removalPrice}`, line: "Pick a card of your deck, and she takes it off your hands for good." }} />
            <TipButton words={REMOVE_BACK} data-control={CONTROL.removeBack} onClick={() => setOpen(false)}>
              BACK
            </TipButton>
          </span>
          <PileRows zone={ZONE.remove} laid={laid} gap={DECK_GAP} rowGap={DECK_GAP}>
            {(i) => (
              <Pile
                key={piles[i]!.id}
                berth={berthOfCard(pageObs(m), piles[i]!.copies[0]!.c.uid as unknown as number)}
                zone={ZONE.remove}
                w={laid.face.w}
                h={laid.face.h}
                copies={piles[i]!.copies.map(({ c, k }) => ({ face: c, uid: c.uid as unknown as number, actionKey: k, tip: { title: `Remove ${c.name} for ${s.removalPrice}`, line: "Gone from your deck for good." }, why: { title: c.name, line: "She can't take this one." } }))}
              />
            )}
          </PileRows>
        </div>
      )}
      {leave !== null && (
        <Plain actionKey={leave} tip={{ title: "Leave", line: `${W.leaveShop[0]!.toUpperCase()}${W.leaveShop.slice(1)}, and roll on.` }} moveOn="leave" style={{ position: "absolute", right: 16, bottom: 16 }}>
          LEAVE
        </Plain>
      )}
    </Page>
  );
}

/** The shop's deck open: its heading, and BACK's words (LN539: it leaves without removing a card or paying). */
export const REMOVE_HEAD = "Pick a card to remove";
export const REMOVE_BACK = { title: "Back", line: "Shut your deck. No card is removed, and nothing is paid." } as const;

/**
 * The removal's one control (LN539, the owner, 2026-12-19: "The shop's card removal shows as one control with its price;
 * the deck opens only on a click or tap of it"): its glyph, its words and its price; a press opens Daisy's deck.
 */
export function RemoveCard(props: { readonly price: number; readonly on: readonly string[]; readonly onOpen: () => void; readonly style?: CSSProperties }) {
  return (
    <TipButton words={{ title: `Remove a card: ${props.price}`, line: "Open your deck and pick a card: she takes it off your hands for good." }} data-control={CONTROL.removeCard} onClick={props.onOpen} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, flex: "none", ...props.style }}>
      <Glyph name="junk" size={20} />
      <span>REMOVE A CARD</span>
      <span {...saysAttrs({ what: "costs", of: "gold", n: props.price, on: props.on })} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
        <Glyph name="gold" size={18} />
        <span>{props.price}</span>
      </span>
    </TipButton>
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
export function RelicDim(props: { readonly relic: string; readonly name: string; readonly text: string; readonly why: TipWords; readonly width: number }) {
  const tip = useTip({ title: props.why.title, line: `${props.text} ${props.why.line}` });
  return (
    <span {...tip} role="img" aria-label={props.why.title} className="col" style={{ alignItems: "center", gap: 6, width: props.width, padding: 12, opacity: 0.45, border: "var(--stroke-hair) dashed var(--line)", borderRadius: "var(--radius)" }}>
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

/** The shed's cards laid in the page's width: each card as it is, the arrow, and a pile of `copies` copies worked on. */
export function shedRows(box: DesignBox, copies: readonly number[]): Laid {
  return layRows(
    copies.map((k) => ({ a: 2, b: SHED_ARROW + (k - 1) * PILE_STEP })),
    box.size.w - 32 - 2 * GUTTER,
    SHED_PAIRS,
    SHED_GAP,
    SHED_ROW_GAP,
  );
}

/**
 * The engine shed: each card of the deck that can go a tier up, once as it is and, beside it, its copies as they will
 * be, a pile whose every copy is the control that works on it; DONE leaves. Regressions: early slice, verifier r1
 * finding 6, the page had no heading and drew only the upgraded faces, so what a tier changes could not be read; the
 * slice's gate (2026-12-15), twelve pairs at 1024 by 768 drew 96 by 146 faces and the Ash Hopper's words ran past them.
 */
export function Shed(props: Props) {
  const m = props.model;
  const lt = pageObs(m);
  const o = lt?.inner;
  if (o === undefined || o.screen.view !== "study") return <Page {...props} region="shed">{null}</Page>;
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
        {W.dayOffName.study}
      </h2>
      <PileRows zone={ZONE.shed} laid={laid} gap={SHED_GAP} rowGap={SHED_ROW_GAP}>
        {(i) => {
          const g = groups[i]!;
          const was = now(g.copies[0]!.uid as unknown as number);
          // The card as it is, drawn apart (its own uid, no zone): the copies worked on are the cards themselves.
          return (
            <div key={g.id} className="row" style={{ gap: 0, alignItems: "center", flexWrap: "nowrap", flex: "none" }}>
              {was === undefined ? <span style={{ width: laid.face.w }} /> : <Card face={faceOf(was, 3000 + i)} w={laid.face.w} h={laid.face.h} kindWord={false} style={{ opacity: 0.75 }} />}
              <span aria-hidden="true" className="display" style={{ width: SHED_ARROW, textAlign: "center", fontSize: "var(--fs-xl)" }}>
                ›
              </span>
              <Pile
                berth={berthOfCard(lt ?? null, g.copies[0]!.uid as unknown as number)}
                zone={ZONE.shed}
                w={laid.face.w}
                h={laid.face.h}
                copies={g.copies.map((c) => ({ face: c, uid: c.uid as unknown as number, actionKey: key(c.uid as unknown as number), tip: { title: `Work on ${c.name}`, line: "It goes a tier up, as shown, for the rest of the run." }, why: { title: c.name, line: "Not now." } }))}
              />
            </div>
          );
        }}
      </PileRows>
      {done !== null && (
        <Plain actionKey={done} tip={{ title: "Done", line: `${W.finishUpgrades[0]!.toUpperCase()}${W.finishUpgrades.slice(1)}, and roll on.` }} moveOn="done">
          DONE
        </Plain>
      )}
    </Page>
  );
}

// ---- the ending --------------------------------------------------------------------------------------------------------

/** The last scene (bible/story.ts `a3-end`). */
const LAST_SCENE = story.scenes.find((s) => s.key === "a3-end");

/**
 * The pictures a won run ends on, before its last page: the bible's last scene, a line a picture, Daisy's answer with the
 * line it answers. Each stands the figures the fights drew in front of a place (staged.tsx). Regression (a player's
 * look, 2026-12-21): a won run went from the last blow to one picture of a roaring firebox, with nobody in it, over the
 * words that the fire was going out.
 */
export function endingPictures(): readonly ScenePicture[] {
  const said: Said[][] = [];
  for (const l of LAST_SCENE?.lines ?? []) {
    const line = { by: castName(l.by), text: l.text };
    if (l.by === "player") said.at(-1)?.push(line);
    else said.push([line]);
  }
  return said.map((lines, i) => picturedOf(`scene/a3-end-${i + 1}`, lines));
}

/** A panel's picture with its lines: its own painted picture where it has one, else its place with who speaks stood in it. */
function picturedOf(panel: string, lines: readonly Said[]): ScenePicture {
  const own = art.picture(`panel/${panel.replace(/^(scene|panel)\//, "").replace(/-/g, "_")}`) !== null;
  const s = own ? null : stagingOf(panel);
  return s === null ? { picture: panelKey(panel), lines } : { picture: s.picture, lines, front: <Front s={s} /> };
}

/** The train at rest in the field, on the last page of a run won. */
export function TrainAtRest(props: { readonly carriages: number; readonly w: number; readonly h: number }) {
  const s = atRest(props.carriages);
  return (
    <span style={{ position: "relative", display: "block", width: props.w, height: props.h }}>
      <Art artKey={s.picture} w={props.w} h={props.h} fit="cover" />
      <Front s={s} />
    </span>
  );
}

/** The run's end, won or lost, with the run bar still up; TITLE goes back to the title. */
export function Ending(props: Props) {
  const lt = pageObs(props.model) ?? null;
  const o = lt?.inner;
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const panel = o?.screen.view === "over" ? o.screen.ending[0] : undefined;
  const lines: readonly Said[] = won
    ? (panel?.lines ?? []).map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says }))
    : [
        { by: castName("villain"), text: bible("loss/line") },
        { by: castName("player"), text: bible("loss/answer") },
      ];
  const title = won ? (LAST_SCENE?.title ?? "") : "";
  // The last page waits until its pictures have been gone through: nothing of it shows under them as they come in.
  if (won && props.model.seamAt < seamPictures(lt).length) return <Page {...props} region="ending">{null}</Page>;
  const w = Math.min(won ? 1040 : 720, props.box.size.w - 96, Math.round(1.77 * (props.box.size.h - 260)));
  const h = Math.round(won ? w / 1.77 : w / 2);
  const { w: W, h: H } = props.box.size;
  return (
    <>
    {/* The line where the run ended, dimmed under the page (early slice, verifier r1 finding 6: a lost run ended on one
        figure on a flat ground). */}
    {!won && o !== undefined && (
      <div data-region="ending-place" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <Art artKey={backdropOf(o.run.act)} w={W} h={H} fit="cover" />
        <span style={{ position: "absolute", inset: 0, background: "var(--game-band)", opacity: 0.55 }} />
      </div>
    )}
    <Page {...props} region="ending">
      {won && title !== "" && <h1 style={{ fontSize: "var(--fs-title)" }}>{title}</h1>}
      {won && (
        <span data-region="ending-picture" style={{ width: w, height: h, borderRadius: 8, overflow: "hidden", display: "block" }}>
          {panel === undefined ? <TrainAtRest carriages={lt?.carriages ?? 3} w={w} h={h} /> : <Art artKey={panelKey(panel.panel)} w={w} h={h} fit="cover" />}
        </span>
      )}
      {/* A run lost: the Devil on foot, back at his desk at the foot of the road, saying her number (story 8.5). */}
      {!won && (
        <span data-region="ending-picture" style={{ width: Math.round(h * 0.7), height: h, display: "block" }}>
          <Art artKey="char/villain/idle" w={Math.round(h * 0.7)} h={h} fit="contain" alt={castName("villain")} />
        </span>
      )}
      <Lines lines={lines} />
      <TipButton words={{ title: "Title", line: won ? "Back to the title. The run is won." : "Back to the title, to start again." }} data-control={CONTROL.toTitle} data-move-on="title" onClick={() => props.send({ kind: "title" })}>
        TITLE
      </TipButton>
    </Page>
    </>
  );
}

// ---- the deck's drawer -------------------------------------------------------------------------------------------------

/** Every card of the deck, two a row, each large enough to keep its picture beside its words (faces.ts). */
export function DeckDrawer(props: Props) {
  const o = props.model.obs?.inner;
  const phone = props.box.form === "phone" ? phoneDrawerFace(props.box.size) : null;
  const face = phone ?? drawerFace(props.box);
  return (
    <div data-zone={ZONE.deck} style={{ display: "grid", gridTemplateColumns: `repeat(${phone?.cols ?? 2}, ${face.w}px)`, gap: phone === null ? DRAWER_GAP : 6, marginTop: 8 }}>
      {keptDeck(o?.run.deck ?? []).map((c) => {
        const berth = berthOfCard(pageObs(props.model), c.uid as unknown as number);
        const card = <Card key={c.uid} face={faceOf(c)} w={face.w} h={face.h} zone={ZONE.deck} kindWord={false} tips />;
        return berth === undefined ? card : (
          <span key={c.uid} style={{ position: "relative", display: "block", marginBottom: BERTH_FOOT }}>
            {card}
            <BerthMark flatcar={berth} name={c.name} />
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
      return m.rest !== null ? { view: "rest" } : { view: "run" };
  }
}

/**
 * The painted picture a scene without one of its own is shown over, by the scene's key: the cab for a scene its crew
 * play in it (story 6.2: an act opens in the cab, the chart pinned up), the Devil riding up beside the engine for each
 * scene he rides up in, and Act 3's opening as it was painted. Any other scene is shown over its act's painted place.
 */
const SCENE_PICTURES: Readonly<Record<string, string>> = {
  "a1-switch": "panel/home_cab",
  "a1-mid": "panel/devil_rides_up",
  "a1-late": "panel/home_cab",
  "a1-close": "panel/devil_rides_up",
  "a2-open": "panel/home_cab",
  "a2-mid": "panel/devil_rides_up",
  "a3-open": "panel/act3_open",
};

/**
 * A scene's picture by its panel's key (content/seams.ts names each `scene/<the scene's key>`): its own, the art run's
 * `panel/<id>`, once it is painted; until then the painted picture nearest it. Regression (2026-12-21): the chart's row
 * scenes, the first right after the run's first fight, showed a flat drawing in code while the Devil Rides Up stood
 * painted and unused.
 */
export function panelKey(panel: string): string {
  // An act card (engine.tsx `actCard`) stands over the act's own place.
  const card = panel.startsWith(ACT_CARD) ? Number(panel.slice(ACT_CARD.length)) : null;
  if (card !== null && Number.isInteger(card)) return backdropOf(card);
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
  const panels = [...(o?.seam ?? []), ...(o?.inner.run.map?.scenes ?? []).flatMap((x) => x.panels)];
  const pictures = panels.map((p) => picturedOf(p.panel, p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says }))));
  const won = o?.inner.screen.view === "over" && o.inner.screen.result === "won";
  return won ? [...pictures, ...endingPictures()] : pictures;
}

/** The seam's picture drawn now, over the page under the bar; CONTINUE goes on, and after the last the page is the player's. */
export function SeamOver(props: Props) {
  const m = props.model;
  const pictures = seamPictures(pageObs(m));
  const n = Math.min(m.seamAt, pictures.length - 1);
  const picture = pictures[n];
  if (picture === undefined) return null;
  const { w, h } = props.box.size;
  const onGo = () => props.send({ kind: "local", msg: { t: "seam" } });
  // On a phone the game's own panel (phone/scene.tsx): the picture beside words a finger scrolls, CONTINUE under them.
  if (props.box.form === "phone") return <PhoneScenePanel rect={phoneSeamPanel(props.box.size)} pictures={pictures} n={n} level={levelOf(m.shell.settings.motion)} onGo={onGo} />;
  const rect = { x: 16, y: BAR_H + 16, w: w - 32, h: h - BAR_H - 32 };
  return <ScenePanel at={{ rect, radius: 12 }} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={onGo} />;
}

/** The rest's note over a page: its name as the page says it (`data-page-over`). */
export const REST_OVER = "rest";

/** The note's box over the fight: under the bar, over the open ground between the train and the hand. */
const REST_NOTE = { w: 560, h: 210 } as const;

/** Where a drink at Water ran straight on to, as the note says it under Clinker's line: the next row's one stop. */
export function straightLine(s: Straight): string {
  // "Rustlers can't wait ... straight to it" read wrong for a plural name: the fight's name stands alone.
  return `Straight on to ${s.to}: the one way on.`;
}

/**
 * A drink at Water that ran straight on to the next row's one stop (a fight, the end of the line among them, the shop, a
 * Find): what the water tower healed and Clinker's line, over that stop's page until the player goes on. Regression
 * (early slice, verifier r3 finding 3): on Hard, the water tower taken on day 3 went straight into the Brand Inspector
 * on day 4, and the rest's note was never drawn; the heal showed only on Daisy's plate. Under Clinker's line, where it
 * ran on to and why (verifier r4 finding 2: why was said only in the screen reader's region).
 */
export function RestOver(props: Props) {
  const heal = props.model.rest?.heal ?? 0;
  const straight = props.model.rest?.straight ?? null;
  const tip = useTip({ title: `Healed ${heal}`, line: "Daisy's health, back from the water tower." }, { page: "t:water" });
  const { w } = props.box.size;
  // On a phone: under the bar, inside the sides, its words scrolling where the box is short (phone/pages.tsx).
  const note = props.box.form === "phone" ? phoneRestNote(props.box.size) : null;
  const place: CSSProperties = note === null ? { left: Math.round((w - REST_NOTE.w) / 2), top: BAR_H + 56, width: REST_NOTE.w, minHeight: REST_NOTE.h } : { left: note.x, top: note.y, width: note.w, maxHeight: note.h, overflowY: "auto", boxSizing: "border-box" };
  return (
    <div data-region="rest-over" className="col" style={{ position: "absolute", ...place, alignItems: "center", justifyContent: "center", gap: 12, padding: "16px 20px", borderRadius: 12, background: "var(--ground)", border: "var(--stroke-hair) solid var(--line)", ...(note === null ? {} : { justifyContent: "flex-start", padding: "10px 14px", gap: 8 }) }}>
      {/* On a phone a finger's size (regression, last-train-phone verify r1: 40 px tall, a tooltip a finger opens). */}
      <span {...tip} role="img" aria-label={`Healed ${heal}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "var(--fs-xl)", ...(note === null ? {} : { minHeight: PHONE_TAP }) }}>
        <Glyph name="water" size={40} />
        <span>+{heal}</span>
      </span>
      <Lines lines={breaths(castName("stoker"), bible("water/line"))} />
      {straight !== null && (
        <span data-words="straight" style={{ textAlign: "center", fontSize: "var(--fs-md)" }}>
          <Words text={straightLine(straight)} />
        </span>
      )}
      <TipButton words={{ title: "Continue", line: straight === null ? "Go on." : `On to ${straight.to}.` }} data-control="rest-continue" data-move-on="rest" onClick={() => props.send({ kind: "local", msg: { t: "restSeen" } })}>
        CONTINUE
      </TipButton>
    </div>
  );
}

/**
 * Over the page: the pictures the last step played while the player has not gone on from each (`scene:<n>`, from 1);
 * then a drink's note where it ran straight on past the rest's own page (to a fight, the shop, a Find), until the player
 * goes on.
 */
export const over: Views<Shape>["over"] = (m) => {
  // Nothing of the page under a card is played before the card is closed: no pass of the train runs behind it.
  if (m.seamAt < seamPictures(pageObs(m)).length) return { name: `${SCENE_OVER}:${m.seamAt + 1}`, view: SeamOver, holds: true };
  if (m.rest !== null && route(m).view !== "rest") return { name: REST_OVER, view: RestOver, holds: true };
  return null;
};
