// The pages between fights, the title and the new-run page on a phone held sideways (the YARD kit, last-train-phone,
// 2026-12-19), drawn in the rects phone/pages.tsx computes: the run bar 48 tall at the top, what the page is about at
// the left in a column that scrolls down by finger, rows of cards that scroll sideways, and a column at the right whose
// foot holds the page's way on where the right thumb rests. Every control a tap's size; every tooltip opens by a tap (a
// thing that only explains) or a hold (a thing that acts), the shell's rule. views.tsx sends a phone's box here.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { ActionKey, ViewProps } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { AgainButton, ChooseButton, QUIET } from "../../../../packages/shell/src/ui/Again.tsx";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { ThingOffer } from "../../../../packages/shell/src/ui/Offer.tsx";
import { BeatBy, EndLine, LastRuns } from "../../../../packages/shell/src/ui/Past.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { wordsOf } from "../../../../packages/core/src/index.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import type { BerthItem } from "../chart.tsx";
import { BERTH_LATER, BerthAnother, BerthCards, BerthHead, BerthPicked, BerthTrain, TrainBar, berthAsks, berthFitting, bible } from "../chart.tsx";
import { backdropOf } from "../scene.tsx";
import { Lines, OPEN_REMOVAL, OfferedCard, Paid, PaidFittings, Plain, Price, RelicDim, RemovalDim, RemoveCard, OPEN_SALE, SellCard, ShedPair, SoldSlot, TraderPicture, berthOf, berthOfCard, copyOf, foundAt, offerUnder, panelKey, payWords, wonSaid, TrainAtRest, fittingsOf, saidAt, trainBuilt, pilesOf, removalOf, sellsOf, shedHead, shedOut, TakenOut, takesOut, WithRemoval } from "../pages.tsx";
import { AGAIN } from "../ran.ts";
import { castName } from "../said.ts";
import type { Shape, Won } from "../shape.tsx";
import { CONTROL, ZONE, pageObs } from "../shape.tsx";
import { KINDS } from "../words.tsx";
import { BAR_H, GAP, TAP } from "./rect.tsx";
import { PhoneRunBody } from "./chart.tsx";
import { ENDING_LINE_PX, ENDING_NAME_PX, PHONE_FACE, REWARD_HEAD_PX, WAY_PX, phoneEndingLayout, phoneFrame, phoneRewardLayout, phoneShedLayout, phoneShopLayout } from "./pages.tsx";
import { FindPlace, findLayout, findUnder } from "../find.tsx";
import { offerOf, useComes } from "../going.ts";
import { landLay, lostDim } from "../land.tsx";

type Props = ViewProps<Shape>;

const W = wordsOf(game);
const RELIC = W.relic ?? "relic";

/** A part of the page in its rect. */
const Abs = (props: { readonly r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly children?: ReactNode; readonly style?: CSSProperties; readonly region?: string }) => (
  <div data-region={props.region} style={{ ...at(props.r), ...props.style }}>
    {props.children}
  </div>
);

/** A column that scrolls up and down by finger, inside its rect. */
const SCROLLS_DOWN: CSSProperties = { overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain", touchAction: "pan-x pan-y" };
/** A row that scrolls sideways by finger. */
const SCROLLS_ALONG: CSSProperties = { overflowX: "auto", overflowY: "hidden", overscrollBehavior: "contain", touchAction: "pan-x pan-y", flexWrap: "nowrap" };

/**
 * A row that scrolls sideways by finger. While things stand past its right edge, or are cut by it, a mark there says how many, and a press
 * of it goes on to them; `past`: how many at first. Regression (a player's look,
 * 2026-12-22): the shop's two fittings stood off the edge at 844 by 390 with nothing to say so.
 */
function Along(props: { readonly past: number; readonly zone?: string; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const row = useRef<HTMLDivElement | null>(null);
  const [past, setPast] = useState(props.past);
  const tip = useTip({ title: `${past} more`, line: "Swipe the row, or press here." });
  const count = () => {
    const el = row.current;
    if (el === null) return;
    const edge = el.getBoundingClientRect().right;
    setPast([...el.children].map((c) => c.getBoundingClientRect()).filter((r) => r.right > edge + 8).length);
  };
  useEffect(count);
  return (
    <div style={{ position: "relative", alignSelf: "stretch" }}>
      <div ref={row} data-zone={props.zone} onScroll={count} style={{ display: "flex", gap: GAP, ...props.style, ...SCROLLS_ALONG }}>
        {props.children}
      </div>
      {past > 0 && (
        <button type="button" {...tip} tabIndex={-1} aria-label={`${past} more to the right`} data-control="scroll-more" data-scroll-more="along" className="display" onClick={() => row.current?.scrollBy({ left: row.current.clientWidth * 0.8, behavior: "smooth" })} style={{ position: "absolute", right: 0, bottom: 0, width: ALONG_W, height: TAP, minWidth: 0, minHeight: 0, padding: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3, fontSize: 15, borderRadius: TAP / 2 }}>
          +{past}
          <svg width={14} height={14} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" style={{ fill: "none", stroke: "currentColor", strokeWidth: 3.5, strokeLinecap: "round", strokeLinejoin: "round" }} />
          </svg>
        </button>
      )}
    </div>
  );
}
/** The mark's width: "+3" and its chevron. */
const ALONG_W = 58;

/** A way on at the column's foot: the page's action, a tap tall and the column wide. */
function Way(props: { readonly r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly actionKey: ActionKey; readonly tip: { readonly title: string; readonly line: string }; readonly moveOn: string; readonly children: ReactNode }) {
  return (
    <Plain actionKey={props.actionKey} tip={props.tip} moveOn={props.moveOn} style={{ ...at(props.r), minWidth: 0, minHeight: 0, padding: 0, fontSize: WAY_PX }}>
      {props.children}
    </Plain>
  );
}

/** A tooltip sized by its words alone (a price, the pay, a heading): a finger's size at least. */
const FINGER: CSSProperties = { minWidth: TAP, minHeight: TAP, justifyContent: "center" };
/**
 * An offered card's kind and what it means, said in the card's own tooltip on a phone, where the card draws no kind tag:
 * the tag stood at the card's middle, and a tap there opened the kind's tooltip in place of taking the card.
 */
const kindSays = (kind: string): string => (KINDS[kind] === undefined ? "" : `${kind[0]!.toUpperCase()}${kind.slice(1)}: ${KINDS[kind]} `);

/** A pile's copies under its top a finger's width apart, each pressed by its own strip (pages.tsx `Pile`). */
const PILE_STEP_PHONE = TAP;

// ---- a Berth's row, in a page's column ---------------------------------------------------------------------------------

/** The Berth's choice on a phone, in a column of words: its heading, and its cards in a row that scrolls sideways. */
function PhoneBerth(props: { readonly berth: readonly BerthItem[]; readonly o: NonNullable<ReturnType<typeof pageObs>>["inner"] }) {
  const f = berthFitting(props.o);
  return (
    <div data-region="berth" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, marginTop: 8 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <BerthHead title={f.name} line={f.text} style={{ height: TAP, minWidth: TAP }}>
          <span style={{ fontSize: 16 }}>
            <Words text={berthAsks(props.berth, props.o)} />
          </span>
        </BerthHead>
        <BerthAnother berth={props.berth} style={{ minHeight: TAP }} />
      </div>
      <div data-zone="berth" style={{ display: "flex", gap: GAP, alignSelf: "stretch", ...SCROLLS_ALONG }}>
        <BerthTrain berth={props.berth} o={props.o} />
        <BerthPicked berth={props.berth} o={props.o} w={PHONE_FACE.w} h={PHONE_FACE.h} />
        <BerthCards berth={props.berth} o={props.o} w={PHONE_FACE.w} h={PHONE_FACE.h} />
      </div>
    </div>
  );
}

/** The width the Berth's own words take before its cards, in a row of cards. */
const BERTH_WORDS_W = 132;

/** The Berth's choice in the row of the cards a fight offers, after them: what it asks, and its cards at the same size. */
function BerthAfter(props: { readonly berth: readonly BerthItem[]; readonly o: NonNullable<ReturnType<typeof pageObs>>["inner"]; readonly face: { readonly w: number; readonly h: number } }) {
  const { berth, o, face } = props;
  const f = berthFitting(o);
  return (
    <div data-region="berth" style={{ flex: "none", display: "flex", gap: GAP, marginLeft: 10, padding: "0 0 0 10px", borderLeft: "2px solid var(--game-ink-bone)" }}>
      <div style={{ width: BERTH_WORDS_W, flex: "none", display: "flex", flexDirection: "column", justifyContent: "center", gap: 8, padding: 8, boxSizing: "border-box", borderRadius: 8, background: "color-mix(in srgb, var(--game-ink-plum) 82%, transparent)", color: "var(--game-ink-bone)" }}>
        <BerthHead title={f.name} line={f.text} style={{ height: "auto", minHeight: TAP, minWidth: TAP, whiteSpace: "normal", flexWrap: "wrap", gap: 6 }}>
          <span style={{ fontSize: 14, lineHeight: 1.2 }}>
            <Words text={berthAsks(berth, o)} />
          </span>
        </BerthHead>
        {berth.every((b) => b.flatcar === null) ? <span style={{ fontSize: 13, lineHeight: 1.25 }}>{BERTH_LATER}</span> : <BerthAnother berth={berth} style={{ minHeight: TAP, minWidth: 0, padding: "0 6px", fontSize: 13 }} />}
      </div>
      <div data-zone="berth" style={{ display: "flex", gap: GAP }}>
        <BerthPicked berth={berth} o={o} w={face.w} h={face.h} />
        <BerthTrain berth={berth} o={o} />
        <BerthCards berth={berth} o={o} w={face.w} h={face.h} />
      </div>
    </div>
  );
}

// ---- the reward ------------------------------------------------------------------------------------------------------

/** What a fight paid and healed, each a finger's size. */
const PaidGold = (props: { readonly won: Won }) => <Paid style={FINGER} glyph="gold" {...payWords(props.won)} />;
const PaidHeal = (props: { readonly n: number }) => <Paid style={FINGER} glyph="health" n={`+${props.n}`} tip={{ title: `Healed ${props.n}`, line: "Daisy's health, back after the fight." }} />;

/** What is said as a fight closes, in the column (pages.tsx `saidAt`). */
const Closing = (props: { readonly lines: ReturnType<typeof saidAt>; readonly px: number }) =>
  props.lines.map((l) => (
    <p key={l.text} data-said="close" data-words="story" style={{ margin: 0, fontSize: props.px, lineHeight: 1.32 }}>
      <span className="display">{l.by}: </span>
      {l.text}
    </p>
  ));

/** How far the land fades out before the column of words. */
const COLUMN_FADE = 28;

/** The room a phone keeps on the land for a carriage with that many fittings on it: the page's left, up to the column of words. */
const phoneFindArea = (box: Props["box"], n: number) => {
  const col = phoneFrame(box.size).column;
  return { w: col.x - GAP, h: box.size.h - BAR_H, bleed: Math.max(box.bleed?.left ?? 0, box.bleed?.right ?? 0), spread: box.size.w - col.x + GAP, n, phone: true };
};
export const phoneFindUnder = (box: Props["box"], n: number): number => findUnder(phoneFindArea(box, n));

/**
 * What a fight paid, on a phone, on the land it was won on: the cards on the ground where the foes stood, or the fittings on
 * their carriage (find.tsx), and at the right SKIP or LEAVE over what the page is.
 */
export function PhoneReward(props: Props) {
  const { model: m, box, send } = props;
  const o = pageObs(m);
  const page = useRef<HTMLDivElement>(null);
  useComes(page, m, offerOf(o?.inner));
  if (o === null || o.inner.screen.view !== "reward") return <TrainBar model={m} send={send} />;
  const { choice } = o.inner.screen;
  const { size, bleed } = box;
  const keyOf = (card: string): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "takeCard" && (l.action.action as { card?: string }).card === card)?.key ?? null;
  const leave = m.legal.find((l) => l.action.t === "inner" && (l.action.action.t === "skipCard" || l.action.action.t === "leaveRelic"))?.key ?? null;
  const cards = choice.choice === "card" ? choice.options : [];
  const found = fittingsOf(m);
  const berth = berthOf(m);
  const won = m.won ?? null;
  const { rail, up } = landLay(m, box, offerUnder(m, box));
  const L = phoneRewardLayout(size, { cards: cards.length, skip: leave !== null, berth: berth.length, rail });
  const col = L.frame.column;
  const spread = Math.max(bleed?.left ?? 0, bleed?.right ?? 0);
  return (
    <>
      <div ref={page} data-region="reward" style={{ position: "absolute", left: 0, right: 0, top: BAR_H, bottom: 0 }}>
        {/* The words' ground at the right, the land going under it with no hard edge. */}
        <div aria-hidden="true" data-part="sky" style={{ position: "absolute", left: col.x - GAP - COLUMN_FADE, right: -spread, top: 0, bottom: 0, background: `linear-gradient(to right, transparent, color-mix(in srgb, var(--ground) 88%, transparent) ${COLUMN_FADE}px)` }} />
        {found !== null && <FindPlace l={findLayout({ ...phoneFindArea(box, found.length), rail: rail - BAR_H })} picture={backdropOf(o.inner.run.act)} found={found} phone />}
        {cards.length > 0 && (
          <div style={at({ ...L.row, y: L.row.y - BAR_H })}>
            <Along past={0} style={{ justifyContent: L.scrolls ? "flex-start" : "center" }}>
              <div data-zone={ZONE.reward} data-at-once="" style={{ display: "flex", gap: GAP, flex: "none" }}>
                {cards.map((c, i) => (
                  <span key={`${c.card}-${i}`} data-comes="" style={{ display: "block" }}>
                    <OfferedCard face={c} uid={1000 + i} actionKey={keyOf(c.card)} zone={ZONE.reward} w={L.face.w} h={L.face.h} kindWord={false} tip={{ title: `Take ${c.name}`, line: `${kindSays(c.type)}It goes into your deck.` }} />
                  </span>
                ))}
              </div>
              {berth.length > 0 && <BerthAfter berth={berth} o={o.inner} face={L.face} />}
            </Along>
          </div>
        )}
      </div>
      <Abs r={L.words} style={{ ...SCROLLS_DOWN, display: "flex", flexDirection: "column", gap: 6 }}>
        <h2 className="display" style={{ margin: 0, fontSize: REWARD_HEAD_PX, lineHeight: 1.2 }}>
          {won === null ? foundAt(o.inner) : `${won.fight}: beaten`}
        </h2>
        {won !== null && (won.gold > 0 || won.heal > 0) && (
          <div data-region="haul" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {won.gold > 0 && <PaidGold won={won} />}
            {won.heal > 0 && <PaidHeal n={won.heal} />}
            <PaidFittings won={won} o={o.inner} style={FINGER} />
          </div>
        )}
        {won !== null && <Closing lines={saidAt(won)} px={13} />}
        {/* A Berth still waiting for its card is offered wherever the run stands. */}
        {found !== null && berth.length > 0 && <PhoneBerth berth={berth} o={o.inner} />}
        {berth.length === 0 && m.berthed !== undefined && (
          <p data-region="berth-set" style={{ margin: 0, fontSize: 13, lineHeight: 1.32 }}>
            <Words text={`${m.berthed.name} rides on carriage ${m.berthed.flatcar}`} />
          </p>
        )}
      </Abs>
      {leave !== null && (
        <Way r={L.skip!} actionKey={leave} tip={cards.length > 0 ? { title: "Skip", line: "Take no card, and go on." } : { title: "Leave it", line: `Take no ${RELIC}, and go on.` }} moveOn={cards.length > 0 ? "skip" : "leave"}>
          {cards.length > 0 ? "SKIP" : "LEAVE"}
        </Way>
      )}
      <TrainBar model={m} send={send} up={up} />
    </>
  );
}

// ---- the shop ----------------------------------------------------------------------------------------------------------

/** What she asks for one thing on the crate, under it, `h` tall (phone/pages.tsx `phoneShopLayout`). */
function CratePrice(props: { readonly n: number; readonly h: number; readonly on: ActionKey | null }) {
  const small = props.h < TAP;
  return (
    <span style={{ height: props.h, minWidth: TAP, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Price n={props.n} on={props.on === null ? [] : [props.on]} tip={{ title: `Costs ${props.n}`, line: "What she asks for it." }} still={small} dim={props.on === null} style={small ? { lineHeight: 1 } : FINGER} />
    </span>
  );
}

/** The width a fitting of the crate is drawn at on a phone: the shell's offer row, its picture beside its words. */
const CRATE_RELIC_W = 240;

/** The removal's control in the column. */
const REMOVE_PHONE: CSSProperties = { minWidth: 0, padding: "0 4px", fontSize: 13, gap: 4, textAlign: "center" };

/** The Cash Cow's shop on a phone: the crate in a row that scrolls sideways; her picture, the removal and LEAVE in the column. */
export function PhoneShop(props: Props) {
  const m = props.model;
  const o = pageObs(m)?.inner;
  if (o === undefined || o.screen.view !== "fence") return <TrainBar model={m} send={props.send} />;
  const s = o.screen;
  const key = (t: string, test: (a: Record<string, unknown>) => boolean): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && l.action.action.t === t && test(l.action.action as unknown as Record<string, unknown>))?.key ?? null;
  const leave = key("leaveFence", () => true);
  const removal = removalOf(m);
  const sells = sellsOf(m);
  // The removal keeps its place while the scrip does not reach it, as on a desk.
  const L = phoneShopLayout(props.box.size, { cards: s.cards.length, relics: s.relics.length, removal: !s.removalUsed, sells: sells.length > 0 });
  const f = L.frame;
  const named = (n: string) => L.parts.find((p) => p.name === n)?.r;
  return (
    <WithRemoval {...props} top={BAR_H}>
      <div data-region="shop" style={{ ...at(f.content), ...SCROLLS_DOWN }}>
          <Along past={s.cards.length + s.relics.length - L.parts.filter((p) => p.name.startsWith("price")).length} style={{ alignItems: "flex-start" }}>
            {s.cards.map((c, i) => {
              const k = c.sold ? null : key("buyCard", (a) => a["card"] === c.card.card);
              return (
                <div key={`${c.card.card}-${i}`} data-zone={ZONE.shop} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: "none" }}>
                  {c.sold ? <SoldSlot w={L.face.w} h={L.face.h} /> : <OfferedCard face={c.card} uid={2000 + i} actionKey={k} zone={ZONE.shop} w={L.face.w} h={L.face.h} kindWord={false} tip={{ title: `Buy ${c.card.name} for ${c.price}`, line: `${kindSays(c.card.type)}It goes into your deck.` }} why={{ title: `${c.card.name} costs ${c.price}`, line: `You have ${o.run.gold}.` }} />}
                  {!c.sold && (
                    <CratePrice n={c.price} h={L.priceH} on={k} />
                  )}
                </div>
              );
            })}
            {s.relics.map((r) => {
              const k = r.sold ? null : key("buyRelic", (a) => a["relic"] === r.relic);
              return (
                <div key={r.relic} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: "none", width: CRATE_RELIC_W }}>
                  {r.sold ? <SoldSlot w={CRATE_RELIC_W} h={L.face.h} /> : k === null ? <RelicDim width={CRATE_RELIC_W} name={r.name} text={r.text} relic={r.relic} why={{ title: `${r.name} costs ${r.price}`, line: `You have ${o.run.gold}.` }} least={L.face.h} /> : <ThingOffer thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} actionKey={k} width={CRATE_RELIC_W} take={{ title: `Buy ${r.name} for ${r.price}`, line: `Bolt this ${RELIC} on for the rest of the run.` }} style={{ width: CRATE_RELIC_W, minHeight: L.face.h }} />}
                  {!r.sold && (
                    <CratePrice n={r.price} h={L.priceH} on={k} />
                  )}
                </div>
              );
            })}
          </Along>
      </div>
      {L.trader !== null && (
        <Abs r={L.trader}>
          <TraderPicture />
        </Abs>
      )}
      {removal !== null ? <RemoveCard price={removal.price} on={removal.keys} onOpen={() => props.send(OPEN_REMOVAL)} style={{ ...at(named("remove a card")!), ...REMOVE_PHONE }} /> : !s.removalUsed && <RemovalDim price={s.removalPrice} gold={o.run.gold} style={{ ...at(named("remove a card")!), ...REMOVE_PHONE }} />}
      {sells.length > 0 && <SellCard onOpen={() => props.send(OPEN_SALE)} style={{ ...at(named("sell a card")!), ...REMOVE_PHONE }} />}
      {leave !== null && (
        <Way r={named("leave")!} actionKey={leave} tip={{ title: "Leave", line: `${W.leaveShop[0]!.toUpperCase()}${W.leaveShop.slice(1)}, and roll on.` }} moveOn="leave">
          LEAVE
        </Way>
      )}
      <TrainBar model={m} send={props.send} />
    </WithRemoval>
  );
}

// ---- the engine shed ---------------------------------------------------------------------------------------------------

/** The engine shed on a phone: each card as it is beside its copies worked on, down a column that scrolls; DONE in the corner. */
export function PhoneShed(props: Props) {
  const m = props.model;
  const lt = pageObs(m);
  const o = lt?.inner;
  if (o === undefined || o.screen.view !== "study") return <TrainBar model={m} send={props.send} />;
  if (takesOut(m)) return <><TakenOut {...props} top={BAR_H} /><TrainBar model={m} send={props.send} /></>;
  const ups = o.screen.upgrades;
  const key = (uid: number): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "upgrade" && (l.action.action.card as unknown as number) === uid)?.key ?? null;
  const done = m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "finishStudy")?.key ?? null;
  const now = (uid: number) => o.run.deck.find((d) => (d.uid as unknown as number) === uid);
  const groups = pilesOf(ups, (c) => {
    const uid = c.uid as unknown as number;
    return copyOf(now(uid) ?? c, berthOfCard(lt ?? null, uid));
  });
  const L = phoneShedLayout(props.box.size);
  const f = L.frame;
  const named = (n: string) => L.parts.find((p) => p.name === n)!.r;
  return (
    <>
      <div data-region="shed" style={{ ...at(f.content), ...SCROLLS_DOWN }}>
        <div data-zone={ZONE.shed} style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
          {groups.map((g) => {
            return <ShedPair key={g.id} copies={g.copies.map((c) => ({ up: c, uid: c.uid as unknown as number, actionKey: key(c.uid as unknown as number) }))} now={now} berth={berthOfCard(lt ?? null, g.copies[0]!.uid as unknown as number)} face={L.face} arrow={24} step={PILE_STEP_PHONE} />;
          })}
        </div>
      </div>
      <Abs r={named("heading")}>
        <h2 className="display" style={{ margin: 0, fontSize: REWARD_HEAD_PX, lineHeight: 1.32 }}>
          {shedHead(o)}
        </h2>
      </Abs>
      {done !== null && (
        <Way r={named("done")} actionKey={done} tip={shedOut(o).tip} moveOn="done">
          {shedOut(o).word}
        </Way>
      )}
      <TrainBar model={m} send={props.send} />
    </>
  );
}

// ---- the ending --------------------------------------------------------------------------------------------------------

/** A way on in its own rect. */
const WAY: CSSProperties = { minWidth: 0, minHeight: 0, padding: 0, fontSize: WAY_PX };

/** The run's end on a phone: its picture at the left over the story's lines; what the run was and the ways on in the column at the right. */
export function PhoneEnding(props: Props) {
  const lt = pageObs(props.model);
  const o = lt?.inner;
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const panel = o?.screen.view === "over" ? o.screen.ending[0] : undefined;
  const lines = won
    ? [...(panel?.lines ?? []).map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })), wonSaid(o)]
    : [
        { by: castName("villain"), text: bible("loss/line") },
        { by: castName("player"), text: bible("loss/answer") },
      ];
  const title = won ? (story.scenes.find((s) => s.key === "a3-end")?.title ?? "") : "";
  const L = phoneEndingLayout(props.box.size, { won, lines });
  const { w: Wd, h: Hd } = props.box.size;
  return (
    <>
      {!won && o !== undefined && (
        <div data-region="ending-place" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          {props.model.land === undefined && <Art artKey={backdropOf(o.run.act)} w={Wd} h={Hd} fit="cover" />}
          <span style={{ position: "absolute", inset: 0, background: "var(--game-band)", opacity: lostDim(props.model) }} />
        </div>
      )}
      <div data-region="ending" style={{ position: "absolute", inset: 0 }}>
        <span data-region="ending-picture" style={{ ...at(L.picture), display: "block", borderRadius: won ? 8 : 0, overflow: "hidden" }}>
          {won ? panel === undefined ? <TrainAtRest cars={trainBuilt(props.model)} w={L.picture.w} h={L.picture.h} /> : <Art artKey={panelKey(panel.panel)} w={L.picture.w} h={L.picture.h} fit="cover" /> : <Art artKey="char/villain/idle" w={L.picture.w} h={L.picture.h} fit="contain" alt={castName("villain")} />}
        </span>
        <Abs r={L.lines} style={{ ["--fs-lg" as string]: `${ENDING_LINE_PX}px`, ["--fs-sm" as string]: `${ENDING_NAME_PX}px` } as CSSProperties}>
          <Lines lines={lines} />
        </Abs>
        <Abs r={L.run} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: GAP, textAlign: "center" }}>
          {title !== "" && <h1 style={{ fontSize: 22, margin: 0 }}>{title}</h1>}
          <BeatBy />
          <EndLine style={{ fontSize: 14, lineHeight: 1.32 }} />
          <LastRuns named />
        </Abs>
        {o !== undefined && <AgainButton label={AGAIN} difficulty={o.run.difficulty} send={props.send} style={{ ...at(L.again), ...WAY }} />}
        <ChooseButton send={props.send} style={{ ...at(L.choose), ...WAY }} />
        <TipButton words={{ title: "Title", line: won ? "Back to the title. The run is won." : "Back to the title." }} data-control={CONTROL.toTitle} data-move-on="title" onClick={() => props.send({ kind: "title" })} style={{ ...QUIET, ...at(L.title), ...WAY }}>
          TITLE
        </TipButton>
      </div>
      <TrainBar model={props.model} send={props.send} />
    </>
  );
}

// ---- the water tower ---------------------------------------------------------------------------------------------------

/** A drink just taken at Water, on a phone: the chart whose ways go on, and the board beside her (pages.tsx `Rest`). */
export function PhoneRest(props: Props) {
  return (
    <div data-region="rest" style={{ position: "absolute", inset: 0 }}>
      <PhoneRunBody model={props.model} size={props.box.size} drink={props.model.rest?.heal ?? 0} />
      <TrainBar model={props.model} send={props.send} train />
    </div>
  );
}
