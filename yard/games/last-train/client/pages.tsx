// The pages between fights and at the run's end (packages/shell/src/game.ts `Views`): the reward after a fight, the
// water tower's rest, the Cash Cow's shop, the engine shed, the ending won or lost, the deck's drawer, where the model
// says the page is, and the act seam drawn over any page. Every page of a run draws the run bar (health, scrip, the
// deck, the fittings; LN294), and every legal action on a page is one control with its key. The lines said on them are
// the bible's strings (bible/story.ts `strings`): the Cash Cow's line by act, Clinker's at the water tower, the Devil's
// and Daisy's at a loss.

import type { CSSProperties, ReactNode } from "react";
import type { CardFaceView } from "../../../packages/core/src/index.ts";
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
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import type { BerthItem } from "./chart.tsx";
import { BAR_H, BERTH_SET_H, BerthDone, BerthRow, Chart, TrainBar, berthLayout, bible } from "./chart.tsx";
import { backdropOf } from "./scene.tsx";
import type { LtObs, Model, Shape, Straight, Won } from "./shape.tsx";
import { CONTROL, ZONE, berthOfPayload, faceOf, keptDeck, pageObs } from "./shape.tsx";
import { DRAWER_GAP, SHOP_CARD, SHOP_RELIC, drawerFace } from "./faces.ts";
import { SLOT } from "./layout.tsx";

type Props = ViewProps<Shape>;

const W = wordsOf(game);
const MONEY = W.money ?? "gold";
const RELIC = W.relic ?? "relic";

/** The people who say the pages' lines, by the bible's cast (bible/story.ts `cast`), as a caption names them. */
function castName(id: string): string {
  const name = story.cast.find((c) => c.id === id)?.name ?? id;
  return name[0]!.toUpperCase() + name.slice(1);
}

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
function Plain(props: { readonly actionKey: ActionKey; readonly tip: TipWords; readonly moveOn: string; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const tip = useTip(props.tip);
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} moveOn={props.moveOn} {...(props.style === undefined ? {} : { style: props.style })}>
      {props.children}
    </ActionButton>
  );
}

/** A price: the scrip glyph and the number, said of the action that pays it (B5.29-page-says). */
function Price(props: { readonly n: number; readonly on: readonly string[]; readonly tip: TipWords; readonly dim?: boolean }) {
  const tip = useTip(props.tip);
  return (
    <span {...tip} {...(props.on.length === 0 ? {} : saysAttrs({ what: "costs", of: "gold", n: props.n, on: props.on }))} role="img" aria-label={props.tip.title} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--fs-md)", opacity: props.dim === true ? 0.5 : 1 }}>
      <Glyph name="gold" size={18} />
      <span>{props.n}</span>
    </span>
  );
}

/** A card offered: the whole card the control that takes it, or drawn dim with no control when it can't be taken. */
function OfferedCard(props: { readonly face: CardFaceView; readonly uid: number; readonly actionKey: ActionKey | null; readonly zone: string; readonly w: number; readonly h: number; readonly tip?: TipWords; readonly why?: TipWords; readonly kindWord?: boolean }) {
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

/** The most cards a row of a page's deck holds. */
const PER_ROW = 10;

/**
 * A card's size, and the cards a row holds, to fit `n` cards in a box of `w` by `h`, no larger than `most`. The rows
 * depend on `n` alone and the size moves with the box a pixel at a time, so a resize never sends a card to another row
 * (screen.resize-sweep: rows of as many as fit sent a card of the Cash Cow's 575 px up a row in one frame of a drag).
 */
export function fitCards(n: number, w: number, h: number, most: { readonly w: number; readonly h: number }, gap = 8, perRow = PER_ROW): { readonly w: number; readonly h: number; readonly per: number } {
  const ratio = most.h / most.w;
  const rows = Math.max(1, Math.ceil(n / perRow));
  const per = Math.max(1, Math.ceil(n / rows));
  const byW = (w - (per - 1) * gap) / per;
  const byH = ((h + gap) / rows - gap) / ratio;
  const cw = Math.floor(Math.max(40, Math.min(most.w, byW, byH)));
  return { w: cw, h: Math.round(cw * ratio), per };
}

/** A page's deck in rows of `per`: a grid, so the rows hold what `fitCards` says at every width. */
const rowsOf = (size: { readonly w: number; readonly per: number }, gap = 8): CSSProperties => ({ display: "grid", gridTemplateColumns: `repeat(${size.per}, ${size.w}px)`, justifyContent: "center", gap });

/** A line said on a page, by who says it: the bible's words, drawn as captions are. */
function Lines(props: { readonly lines: readonly Said[] }) {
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
function berthOf(m: Model): BerthItem[] {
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

/** The reward page's height besides its card: the heading and what the fight paid, SKIP, the gaps and the padding. */
const REWARD_AROUND = 210;

// ---- the reward --------------------------------------------------------------------------------------------------------

/** One thing a fight paid: its glyph and its number, what it is behind a hover. */
function Paid(props: { readonly glyph: string; readonly n: string; readonly tip: TipWords }) {
  const tip = useTip(props.tip);
  return (
    <span {...tip} role="img" aria-label={props.tip.title} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-xl)" }}>
      <Glyph name={props.glyph} size={26} />
      <span>{props.n}</span>
    </span>
  );
}

/**
 * The reward's heading: the fight beaten, and what it paid (the scrip, the health healed, a Pick-up's flatcar), each a
 * glyph and a number. Regression (early slice, verifier r1 finding 6): the page had no heading and said nothing of what
 * the fight had paid.
 */
function Haul(props: { readonly won: Won }) {
  const w = props.won;
  return (
    <div data-region="haul" className="col" style={{ alignItems: "center", gap: 10 }}>
      <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-title)" }}>
        {w.fight}: beaten
      </h2>
      <div className="row" style={{ gap: 28, alignItems: "center" }}>
        {w.gold > 0 && <Paid glyph="gold" n={`+${w.gold}`} tip={{ title: `+${w.gold} ${MONEY}`, line: "The fight's pay, for the Cash Cow's shop." }} />}
        {w.heal > 0 && <Paid glyph="health" n={`+${w.heal}`} tip={{ title: `Healed ${w.heal}`, line: "Daisy's health, back after the fight." }} />}
        {w.pickUp !== null && (w.pickUp > 0 ? <Paid glyph="flatcar" n={`${w.pickUp}`} tip={{ title: `A flatcar picked up: ${w.pickUp} now`, line: "Riders climbed aboard with a flatcar. Your train has one more place for a card." }} /> : <Paid glyph="flatcar" n="+0" tip={{ title: "No room for a flatcar", line: "Your train has all the flatcars it can pull, so the riders paid their fare in scrip." }} />)}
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
  const room = berth.length > 0 ? berthLayout(berth.length).h : m.berthed !== undefined ? BERTH_SET_H : 0;
  const card = rewardCard(props.box, room);
  const won = m.won ?? null;
  return (
    <>
    <Page {...props} region="reward" style={{ bottom: room }}>
      {won !== null && <Haul won={won} />}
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
    {berth.length > 0 ? <BerthRow berth={berth} o={o} /> : m.berthed !== undefined && <BerthDone set={m.berthed} o={o} />}
    </>
  );
}

// ---- the water tower ---------------------------------------------------------------------------------------------------

/** The rest's note over the chart: what the water tower healed, and Clinker's line. */
const NOTE_H = 84;

/** A water stop just taken: what it healed and Clinker's line, over the chart, whose ways go on from it. */
export function Rest(props: Props) {
  const heal = props.model.rest?.heal ?? 0;
  const tip = useTip({ title: `Healed ${heal}`, line: "Daisy's health, back from the water tower." });
  return (
    <div data-region="rest" style={{ position: "absolute", inset: 0 }}>
      <Chart model={props.model} box={props.box} top={BAR_H + NOTE_H} />
      <div style={{ position: "absolute", left: 16, right: 16, top: BAR_H + 6, height: NOTE_H - 6, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <span {...tip} role="img" aria-label={`Healed ${heal}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "var(--fs-xl)" }}>
          <Glyph name="water" size={40} />
          <span>+{heal}</span>
        </span>
        <Lines lines={breaths(castName("stoker"), bible("water/line"))} />
      </div>
      <TrainBar model={props.model} send={props.send} />
    </div>
  );
}

// ---- the Cash Cow's shop -----------------------------------------------------------------------------------------------

const SHOP_GAP = 14;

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
  // Her crate in one row at every width of the grid: the cards and fittings shrink together to fit it.
  const natural = s.cards.length * (SHOP_CARD.w + SHOP_GAP) + s.relics.length * (SHOP_RELIC + SHOP_GAP);
  const fit = Math.min(1, (props.box.size.w - 48) / Math.max(1, natural));
  const card = { w: Math.floor(SHOP_CARD.w * fit), h: Math.floor(SHOP_CARD.h * fit) };
  const relicW = Math.floor(SHOP_RELIC * fit);
  // Her pick of Daisy's deck at the hand's size where the page has room, so a long card's words fit its face (the Ash
  // Hopper's ran 45 px past a 96 px face at 1024 by 768, screen.clipping).
  const said = breaths(castName("trader"), bible(`shop/act-${o.run.act}`));
  // Her line's captions, her crate with its prices, the page's gaps, the removal's own row (its glyph and price), and
  // LEAVE in the corner below the deck.
  const above = BAR_H + said.length * 38 + card.h + 40 + 44 + 34;
  const deckSize = fitCards(o.run.deck.length, props.box.size.w - 64, Math.max(90, props.box.size.h - above - 76), SLOT);
  return (
    <Page {...props} region="shop" style={{ justifyContent: "flex-start", gap: 12 }}>
      <Lines lines={said} />
      <div className="row" style={{ justifyContent: "center", alignItems: "flex-start", gap: SHOP_GAP, flexWrap: "nowrap" }}>
        {s.cards.map((c, i) => {
          const k = c.sold ? null : key("buyCard", (a) => a["card"] === c.card.card);
          return (
            <div key={`${c.card.card}-${i}`} className="col" data-zone={ZONE.shop} style={{ alignItems: "center", gap: 4 }}>
              {c.sold ? (
                <SoldSlot w={card.w} h={card.h} />
              ) : (
                <OfferedCard face={c.card} uid={2000 + i} actionKey={k} zone={ZONE.shop} w={card.w} h={card.h} kindWord={false} tip={{ title: `Buy ${c.card.name} for ${c.price} ${MONEY}`, line: "It goes into your deck." }} why={{ title: `${c.card.name}: ${c.price} ${MONEY}`, line: `You have ${o.run.gold}.` }} />
              )}
              {!c.sold && <Price n={c.price} on={k === null ? [] : [k]} tip={{ title: `${c.price} ${MONEY}`, line: "What she asks for it." }} dim={k === null} />}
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
                <RelicDim width={relicW} name={r.name} text={r.text} relic={r.relic} why={{ title: `${r.name}: ${r.price} ${MONEY}`, line: `You have ${o.run.gold}.` }} />
              ) : (
                <ThingOffer thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} actionKey={k} width={relicW} take={{ title: `Buy ${r.name} for ${r.price} ${MONEY}`, line: `Bolt this ${RELIC} on for the rest of the run.` }} style={{ width: relicW }} />
              )}
              {!r.sold && <Price n={r.price} on={k === null ? [] : [k]} tip={{ title: `${r.price} ${MONEY}`, line: "What she asks for it." }} dim={k === null} />}
            </div>
          );
        })}
      </div>
      {/* A card taken off Daisy's hands: her deck drawn small, each card the control that removes it, at the price. */}
      {removing && (
        <div className="col" style={{ alignItems: "center", gap: 6 }}>
          <span className="row" style={{ alignItems: "center", gap: 10 }}>
            <Glyph name="junk" size={20} title="Take a card off your hands" />
            <Price n={s.removalPrice} on={removeKeys} tip={{ title: `Remove a card: ${s.removalPrice} ${MONEY}`, line: "Pick a card of your deck, and she takes it off your hands for good." }} />
          </span>
          <div data-zone={ZONE.remove} style={rowsOf(deckSize)}>
            {removals.map(({ c, k }) => (
              <OfferedCard key={c.uid} face={c} uid={c.uid as unknown as number} actionKey={k} zone={ZONE.remove} w={deckSize.w} h={deckSize.h} kindWord={false} tip={{ title: `Remove ${c.name} for ${s.removalPrice} ${MONEY}`, line: "Gone from your deck for good." }} why={{ title: c.name, line: "She can't take this one." }} />
            ))}
          </div>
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

/** A place on her crate already sold: an empty outline, no control. */
function SoldSlot(props: { readonly w: number; readonly h: number }) {
  const tip = useTip({ title: "Sold", line: "Bought already." });
  return <span {...tip} role="img" aria-label="Sold" style={{ display: "block", width: props.w, height: props.h, borderRadius: 8, border: "2px dashed var(--line)", opacity: 0.5 }} />;
}

/**
 * A fitting Daisy can't pay for: drawn dim, no control, with what it does as a fitting she can buy says it, and in its
 * tooltip. Regression (early slice, verifier r1 finding 8): it drew its name alone and its tooltip said only "150 scrip.
 * You have 129.", so Asbestos Gloves, which the Cinder card names, could not be looked up.
 */
function RelicDim(props: { readonly relic: string; readonly name: string; readonly text: string; readonly why: TipWords; readonly width: number }) {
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
/** The most pairs a row of the shed holds: more rows of larger faces, so each keeps its picture beside its words. */
const SHED_PAIRS = 4;

/**
 * The engine shed: each card of the deck that can go a tier up, as it is and, beside it, as it will be (the control
 * that works on it); DONE leaves. Regression (early slice, verifier r1 finding 6): the page had no heading and drew only
 * the upgraded faces, so what a tier changes could not be read.
 */
export function Shed(props: Props) {
  const m = props.model;
  const o = pageObs(m)?.inner;
  if (o === undefined || o.screen.view !== "study") return <Page {...props} region="shed">{null}</Page>;
  const ups = o.screen.upgrades;
  const key = (uid: number): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "upgrade" && (l.action.action.card as unknown as number) === uid)?.key ?? null;
  const done = m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "finishStudy")?.key ?? null;
  // A pair a place of the grid, at most four a row: the card now, the arrow, the card worked on.
  const pair = fitCards(ups.length, props.box.size.w - 64, props.box.size.h - BAR_H - 170, { w: 2 * SLOT.w + SHED_ARROW, h: SLOT.h }, 24, SHED_PAIRS);
  const card = { w: Math.floor((pair.w - SHED_ARROW) / 2), h: pair.h };
  const now = (uid: number) => o.run.deck.find((d) => (d.uid as unknown as number) === uid);
  return (
    <Page {...props} region="shed">
      <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-title)" }}>
        {W.dayOffName.study}
      </h2>
      <div data-zone={ZONE.shed} style={rowsOf(pair, 24)}>
        {ups.map((c, i) => {
          const was = now(c.uid as unknown as number);
          // The card as it is, drawn apart (its own uid, no zone): the card itself is the face worked on beside it.
          return (
            <div key={c.uid} className="row" style={{ gap: 0, alignItems: "center", flexWrap: "nowrap" }}>
              {was === undefined ? <span style={{ width: card.w }} /> : <Card face={faceOf(was, 3000 + i)} w={card.w} h={card.h} kindWord={false} style={{ opacity: 0.75 }} />}
              <span aria-hidden="true" className="display" style={{ width: SHED_ARROW, textAlign: "center", fontSize: "var(--fs-xl)" }}>
                ›
              </span>
              <OfferedCard face={c} uid={c.uid as unknown as number} actionKey={key(c.uid as unknown as number)} zone={ZONE.shed} w={card.w} h={card.h} kindWord={false} tip={{ title: `Work on ${c.name}`, line: "It goes a tier up, as shown, for the rest of the run." }} why={{ title: c.name, line: "Not now." }} />
            </div>
          );
        })}
      </div>
      {done !== null && (
        <Plain actionKey={done} tip={{ title: "Done", line: `${W.finishUpgrades[0]!.toUpperCase()}${W.finishUpgrades.slice(1)}, and roll on.` }} moveOn="done">
          DONE
        </Plain>
      )}
    </Page>
  );
}

// ---- the ending --------------------------------------------------------------------------------------------------------

/** The last scene's lines a won run ends on (bible/story.ts `a3-end`): Clinker's fire going out, and Daisy's answer. */
function wonLines(): readonly Said[] {
  const end = story.scenes.find((s) => s.key === "a3-end");
  const lines = (end?.lines ?? []).filter((l) => l.by === "player" || l.text.startsWith("The fire"));
  return lines.map((l) => ({ by: castName(l.by), text: l.text }));
}

/** The run's end, won or lost, with the run bar still up; TITLE goes back to the title. */
export function Ending(props: Props) {
  const o = pageObs(props.model)?.inner;
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const panel = o?.screen.view === "over" ? o.screen.ending[0] : undefined;
  const lines: readonly Said[] = won
    ? panel !== undefined
      ? panel.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says }))
      : wonLines()
    : [
        { by: castName("villain"), text: bible("loss/line") },
        { by: castName("player"), text: bible("loss/answer") },
      ];
  const title = won ? (story.scenes.find((s) => s.key === "a3-end")?.title ?? "") : "";
  const w = Math.min(720, props.box.size.w - 96);
  const h = Math.round(w / 2);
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
          <Art artKey={panel === undefined ? "panel/home_cab" : panelKey(panel.panel)} w={w} h={h} fit="cover" />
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
  const face = drawerFace(props.box);
  return (
    <div data-zone={ZONE.deck} style={{ display: "grid", gridTemplateColumns: `repeat(2, ${face.w}px)`, gap: DRAWER_GAP, marginTop: 8 }}>
      {keptDeck(o?.run.deck ?? []).map((c) => (
        <Card key={c.uid} face={faceOf(c)} w={face.w} h={face.h} zone={ZONE.deck} kindWord={false} tips />
      ))}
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
 * A scene's picture by its panel's key (content/seams.ts names each `scene/<the scene's key>`): the art run's
 * `panel/<id>` for it. Act 3's opening is painted as `panel.act3_open`; Act 2's opens in the cab, the home picture
 * (story 6.2: an act opens in the cab, the chart pinned up). The others have no picture yet, and the art table draws
 * their stand-ins.
 */
const SEAM_PANELS: Readonly<Record<string, string>> = { "a3-open": "act3_open", "a2-open": "home_cab" };

export function panelKey(panel: string): string {
  const id = panel.replace(/^(scene|panel)\//, "");
  return `panel/${SEAM_PANELS[id] ?? id.replace(/-/g, "_")}`;
}

/** The act seam's pictures the last step played (the engine's `seam`): each with its lines by who says them. */
export function seamPictures(o: LtObs | null): readonly ScenePicture[] {
  return (o?.seam ?? []).map((p) => ({ picture: panelKey(p.panel), lines: p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })) }));
}

/** The seam's picture drawn now, over the page under the bar; CONTINUE goes on, and after the last the page is the player's. */
function SeamOver(props: Props) {
  const m = props.model;
  const pictures = seamPictures(pageObs(m));
  const n = Math.min(m.seamAt, pictures.length - 1);
  const picture = pictures[n];
  if (picture === undefined) return null;
  const { w, h } = props.box.size;
  return <ScenePanel at={{ rect: { x: 16, y: BAR_H + 16, w: w - 32, h: h - BAR_H - 32 }, radius: 12 }} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={() => props.send({ kind: "local", msg: { t: "seam" } })} />;
}

/** The rest's note over a page: its name as the page says it (`data-page-over`). */
export const REST_OVER = "rest";

/** The note's box over the fight: under the bar, over the open ground between the train and the hand. */
const REST_NOTE = { w: 560, h: 210 } as const;

/** Why a water stop ran straight into its fight, as the note says it under Clinker's line. */
export function straightLine(s: Straight): string {
  // "Rustlers can't wait ... straight to it" read wrong for a plural name: the fight's name stands alone.
  return s.why === "one" ? `Straight on to ${s.fight}: the one way on today.` : `Straight on to ${s.fight}: that fight can't wait past today.`;
}

/**
 * A water stop that ran straight into a fight (the next day's fight fixed): what the water tower healed and Clinker's
 * line, over the fight until the player goes on. Regression (early slice, verifier r3 finding 3): on Hard, the water
 * tower taken on day 3 went straight into the Brand Inspector on day 4, and the rest's note was never drawn; the heal
 * showed only on Daisy's plate. Under Clinker's line, the fight it ran into and why (verifier r4 finding 2: why was said
 * only in the screen reader's region).
 */
function RestOver(props: Props) {
  const heal = props.model.rest?.heal ?? 0;
  const straight = props.model.rest?.straight ?? null;
  const tip = useTip({ title: `Healed ${heal}`, line: "Daisy's health, back from the water tower." });
  const { w } = props.box.size;
  return (
    <div data-region="rest-over" className="col" style={{ position: "absolute", left: Math.round((w - REST_NOTE.w) / 2), top: BAR_H + 56, width: REST_NOTE.w, minHeight: REST_NOTE.h, alignItems: "center", justifyContent: "center", gap: 12, padding: "16px 20px", borderRadius: 12, background: "var(--ground)", border: "var(--stroke-hair) solid var(--line)" }}>
      <span {...tip} role="img" aria-label={`Healed ${heal}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "var(--fs-xl)" }}>
        <Glyph name="water" size={40} />
        <span>+{heal}</span>
      </span>
      <Lines lines={breaths(castName("stoker"), bible("water/line"))} />
      {straight !== null && (
        <span data-words="straight" style={{ textAlign: "center", fontSize: "var(--fs-md)" }}>
          {straightLine(straight)}
        </span>
      )}
      <TipButton words={{ title: "Continue", line: straight === null ? "On to the fight." : `On to ${straight.fight}.` }} data-control="rest-continue" data-move-on="rest" onClick={() => props.send({ kind: "local", msg: { t: "restSeen" } })}>
        CONTINUE
      </TipButton>
    </div>
  );
}

/**
 * Over the page: the act seam while it has pictures the player has not gone on from (`scene:<n>`, from 1); then a water
 * stop's note where the stop ran straight into a fight, until the player goes on.
 */
export const over: Views<Shape>["over"] = (m) => {
  if (m.seamAt < seamPictures(pageObs(m)).length) return { name: `${SCENE_OVER}:${m.seamAt + 1}`, view: SeamOver };
  if (m.rest !== null && route(m).view === "fight") return { name: REST_OVER, view: RestOver };
  return null;
};
