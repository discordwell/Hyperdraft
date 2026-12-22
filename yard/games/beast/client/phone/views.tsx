// The run's pages between fights on a phone held sideways (the YARD kit, beast stage 2, 2026-12-19), each where
// phone/pages.tsx lays it: the run bar a finger's height across the top; what the page is about at the left; a column
// at the right holding what the right thumb presses, the way on at its foot. The run page draws the plan across
// (grid.tsx `PlanAcross`). A card offered, for sale or to make better is read whole before it is taken: a tap opens its
// sheet (parts.tsx `PhoneSheet`: its face, its words, the card made better) with TAKE, BUY or MAKE BETTER on it. Taking
// a card out at Nan's hatch opens his deck over the page as tabs: a tap picks one, TAKE OUT takes it, or a tab dragged
// onto TAKE OUT does.

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { CardFaceView, Observation } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, ViewProps } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../pictured.tsx";
import { RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { CardsCell, fullestOf } from "../offer.tsx";
import { DragLayer } from "../../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { BarItem, RunBar } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { behindCount } from "../behind.ts";
import type { Dress } from "../dress.tsx";
import { closing, placeOf, route as dressRoute } from "../dress.tsx";
import { raisedOf } from "../raised.tsx";
import { MAP_LINE, PILE_TIPS, PRIZE_LINE, pileTip, RESTED_CHIP } from "../fight.tsx";
import { gameAt, ruthHeld, studyCount } from "../acts.ts";
import { BagInButton, BagLine, DeckItem, bagWords, planNote } from "../bag.tsx";
import { BLOCK_W, BehindItem, BlockCard, CellsItem, DoorsNote, LOCKED_UP, PlanAcross, PlanKey, blockFit, cellTip, layerOf, moreCells } from "../grid.tsx";
import { chapterAct } from "../seam.ts";
import type { BeastObs, Model, Shape } from "../shape.tsx";
import { ART, CONTROL, HERO, VALUE, ZONE } from "../shape.tsx";
import { CHALK } from "../skin.tsx";
import { cardNumbers, faceOf, pageObs, pileCards, presentedHand } from "../table.tsx";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import type { Offer, Offered, TrophyOffered } from "../views.tsx";
import { MadeMark, madeTip, useStudyPlaces, ENDS_VISIT, OWN_SHELF, bonusTip, KEPT_LINE, NAN_TIP, PILE_EMPTY, deckGroups, NanPicture, AheadItem, OwedItem, aheadNow, PlainButton, Price, Reading, Wall, choiceParts, finishWords, heldTip, keptWhy, leaveTip, nanSays, notNow, offerWords, owedNow, paidAll, paidLine, paidTitle, TIER_SAID, removalEnds, rewardHeading, rewardParts, shopParts, studyAll, studyHeading, studyLeft, studyParts, takeOutTip, takenOutWords, TAKE_OUT } from "../views.tsx";
import type { BonusOffered } from "../views.tsx";
import { TO_WIKI, thingAttr, trophyPage } from "../wiki.tsx";
import type { BarNeeds } from "./bar.tsx";
import { phoneBar } from "./bar.tsx";
import { TabMarks } from "./marks.tsx";
import type { Page as Laid } from "./rect.tsx";
import { DRAWER_TAB, drawerPanel, phonePlanGeometry, phoneRewardLayout, phoneRunLayout, phoneShopLayout, phoneStudyLayout, phoneTakeOutLayout, TROPHY_PIC } from "./pages.tsx";
import type { Listed } from "./parts.tsx";
import { PhoneSheet, PhoneStyle, box, listedWords } from "./parts.tsx";
import { TAP, lineH } from "./rect.tsx";
import { useSheet } from "./sheet.ts";
import { heldWords, trophyThing } from "./trophies.tsx";
import { useSaid } from "./words.tsx";

type Props = ViewProps<Shape>;
/** A page's props with its game's dress (null: plain), as views.tsx `viewsOf` hands them. */
export type Dressed = Props & { readonly dress: Dress | null };

/** A part's rect on a laid-out page, by its name. */
const rectOf = (l: Laid, name: string): Rect | null => l.parts.find((p) => p.name === name)?.r ?? null;

/** The column's slab: the words and pictures of the right-hand column stand on it. */
const SLAB: CSSProperties = { boxSizing: "border-box", borderRadius: "var(--radius)", background: "var(--ground)", color: "var(--paper)" };

// ---- the bar ------------------------------------------------------------------------------------------------------------

/** What the bar between fights holds now (phone/bar.tsx `BarNeeds`). */
export function barNeedsOf(o: BeastObs, chapter: boolean): BarNeeds {
  const g = gameAt(o);
  const behind = behindCount(g, o);
  const owed = owedNow(o);
  return { fight: false, trophies: o.run.relics.length, behind: behind !== null, owed: owed !== null && owed.n > 0, ahead: aheadNow(o) > 0, cells: (o.block ?? []).length > 0, map: o.run.map !== undefined, out: false, used: false, variant: (o.run.tuning?.name ?? null) !== null, chapter };
}

/**
 * The run bar on a phone between fights: his face and the channel's counts, health and prize money, his trophies as one
 * chip, the hard rooms walked past and a forfeit owed at its left; his cells, the deck and the map at its right; the
 * place's name between where the row has room for it. Where it has not, the bar folds as phone/bar.tsx `FOLDS` say:
 * the place's name goes, then the channel's three counts become one, who is watching, whose words say all three.
 */
export function PhoneBar(props: Dressed) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null) return null;
  const hp = m.view?.hp ?? o.run.hp;
  const folds = phoneBar(props.box.size, barNeedsOf(o, props.dress?.middle !== undefined)).folds;
  return (
    <>
      <PhoneStyle />
      <RunBar
        style={{ position: "absolute", left: 0, top: 0, right: 0, height: PHONE.bar }}
        {...(props.dress === null ? {} : { dress: phoneDress(props.dress, o, folds.includes("dress")) })}
        {...(props.dress === null || folds.includes("chapter") ? {} : { middle: props.dress.middle?.(o, chapterAct(m)) })}
        left={
          <>
            <BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp} of ${o.run.maxHp}`, line: "At 0 the run is over." }} />
            <BarItem glyph="prize" n={o.run.gold} valueOf={VALUE.prize} label={`Prize money ${o.run.gold}`} tip={{ title: `${o.run.gold} prize money`, line: PRIZE_LINE }} />
            <PhoneHeld o={o} />
            <BehindItem o={o} />
            <OwedItem o={o} />
            <AheadItem o={o} />
          </>
        }
        right={
          <>
            <CellsItem block={o.block ?? []} valueOf={o.screen.view === "board" ? VALUE.cells : undefined} />
            <DeckItem o={o} open={() => props.send({ kind: "drawer", open: "deck" })} />
            {o.run.map !== undefined && <BarItem glyph="map" valueOf={undefined} label="Map" control={CONTROL.map} onClick={() => props.send({ kind: "drawer", open: "map" })} tip={{ title: "The map", line: MAP_LINE }} />}
          </>
        }
        variant={folds.includes("variant") ? null : (o.run.tuning?.name ?? null)}
      />
    </>
  );
}

/**
 * The dress's part of the bar on a phone: never the Route line under it (its 22 px are the page's; the map's drawer
 * heads with it), and where the row is short his face and one count, who is watching, whose words name all three.
 */
export function phoneDress(dress: Dress, o: Observation, folded: boolean): { readonly face?: string; readonly items: ReturnType<Dress["bar"]>["items"] } {
  const d = dress.bar(o);
  const face = d.face === undefined ? {} : { face: d.face };
  if (!folded || d.items.length === 0) return { ...face, items: d.items };
  const first = d.items[0]!;
  // Each count by its name, its number and what it means, so the three stay a hold away where the row folds (the
  // phone unit's second player, 2026-12-19: at 750 by 340 their lines could not be reached, and it read "1 likes").
  const line = d.items.map((x) => (x.tip === undefined ? `${x.word} ${x.n}.` : `${x.tip.title} ${x.n}: ${x.tip.line}`)).join(" ");
  return { ...face, items: [{ ...first, tip: { title: "Your channel", line } }] };
}

/**
 * The trophies he holds, in the bar on a phone: one chip a finger's size, the first one's picture and "+N" for the rest;
 * a tap lists them all with what each does, each with its way to its wiki page (phone/trophies.tsx `heldWords`).
 */
export function PhoneHeld(props: { readonly o: Observation }) {
  const relics = props.o.run.relics;
  const tip = useTip(heldWords(relics));
  if (relics.length === 0) return null;
  const first = relics[0]!;
  return (
    <span {...tip} {...(relics.length === 1 ? trophyThing(first.relic) : {})} role="img" aria-label={`Trophies: ${relics.length}`} data-region="relics" data-held-more={relics.length} className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3, minWidth: TAP, minHeight: TAP, flex: "none", fontSize: 14 }}>
      <Art artKey={`relic/${first.relic}`} w={24} h={24} fit="contain" />
      {relics.length > 1 && <span>+{relics.length - 1}</span>}
    </span>
  );
}

/** A page on a phone: the bar over the page's parts, each drawn at its own place. */
function PhonePage(props: Dressed & { readonly region: string; readonly children: ReactNode }) {
  return (
    <>
      <div data-region={props.region} data-form-page="phone" style={{ position: "absolute", inset: 0 }}>
        {props.children}
      </div>
      <PhoneBar {...props} />
    </>
  );
}

/** The plain ways on (SKIP, LEAVE, BACK), each at its place in the column's foot. */
function Ways(props: { readonly l: Laid; readonly legal: readonly Legal<Shape>[]; readonly names: readonly string[]; readonly back?: boolean; readonly offered?: number; readonly finish?: ReturnType<typeof finishWords> }) {
  return (
    <>
      {props.legal.map((l, i) => {
        const r = rectOf(props.l, props.names[i] ?? "");
        if (r === null) return null;
        return (
          <div key={l.key} data-way="" style={{ ...box(r), display: "flex" }}>
            <PlainButton l={l} back={props.back === true && l.action.t === "finishStudy"} many={(props.offered ?? 0) > 1} finish={l.action.t === "finishStudy" ? (props.finish ?? null) : null} />
          </div>
        );
      })}
    </>
  );
}

/** A room's bonus on a phone's reward page: the crowd's thumbs-up, its name and its price, the whole the button that takes it. */
function PhoneBonus(props: { readonly b: BonusOffered; readonly r: Rect }) {
  const tip = useTip(bonusTip(props.b));
  return (
    <div data-region="bonus" style={{ ...box(props.r), display: "flex" }}>
      <ActionButton actionKey={props.b.k} tip={tip} attrs={thingAttr("t:bonus")} style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, padding: "0 8px", minHeight: TAP, textTransform: "none", whiteSpace: "nowrap", overflow: "hidden" }}>
        <Glyph name="liked" size={22} title="Bonus" />
        <span className="display" style={{ fontSize: 13, overflow: "hidden", textOverflow: "ellipsis" }}>{props.b.name}</span>
        <span className="small" style={{ fontSize: 11, flex: "none", marginLeft: "auto" }}>{props.b.price}</span>
      </ActionButton>
    </div>
  );
}

/** A page's heading on a phone: its kind's mark and its words, at 18 px. */
function PhoneHeading(props: { readonly glyph: Parameters<typeof Glyph>[0]["name"]; readonly words: string; readonly r: Rect }) {
  return (
    <h2 data-heading="" className="display" style={{ ...box(props.r), margin: 0, display: "flex", alignItems: "center", gap: 8, fontSize: 18, fontWeight: "normal", whiteSpace: "nowrap", overflow: "hidden" }}>
      <Glyph name={props.glyph} size={22} />
      <span>{props.words}</span>
    </h2>
  );
}

/** A card offered drawn whole at its place: a tap opens its sheet, where it is taken, bought or made better. */
function FaceTap(props: { readonly card: CardFaceView; readonly uid: number; readonly o: Observation | null; readonly r: Rect; readonly zone: string; readonly open: () => void; readonly faded?: boolean; readonly label: string }) {
  const face = faceOf(props.card, props.uid, props.o);
  const tip = useSaid({ title: face.title, line: `${face.text} Click it to read it whole.` });
  return (
    <UiButton control={`face-${props.uid}`} label={props.label} tip={tip} attrs={{ "data-card-uid": String(props.uid), "data-card-zone": props.zone }} onClick={props.open} style={{ ...box(props.r), padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", ...(props.faded === true ? { opacity: 0.5, filter: "grayscale(0.5)" } : {}) }}>
      {/* The face is the tap's whole: its words' marks are read on its sheet, so none of them takes the tap here. */}
      <span style={{ display: "block", pointerEvents: "none" }}>
        <Card face={face} w={props.r.w} h={props.r.h} zone={props.zone} tips={false} />
      </span>
    </UiButton>
  );
}

/** The control a sheet carries: the page's action on the card, its whole room. */
function SheetAct(props: { readonly k: ActionKey | null; readonly reason?: string; readonly control: string; readonly moveOn?: string; readonly children: ReactNode; readonly onPressed?: () => void }) {
  return (
    <ActionButton actionKey={props.k} {...(props.reason === undefined ? {} : { reason: props.reason })} control={props.control} {...(props.moveOn === undefined ? {} : { moveOn: props.moveOn })} {...(props.onPressed === undefined ? {} : { onPressed: props.onPressed })} style={{ flex: 1, minHeight: TAP, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15 }}>
      {props.children}
    </ActionButton>
  );
}

/** The words of a sheet's button that takes a card: TAKE or BUY, and under it what the card does to the bag. */
function SheetTake(props: { readonly words: ReactNode; readonly o: BeastObs }) {
  return (
    <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>{props.words}</span>
      <BagInButton o={props.o} />
    </span>
  );
}

// ---- the run page -------------------------------------------------------------------------------------------------------

/** What the plan's key says, a tap away on a phone. */
export const KEY_TIP = { title: "Key", line: "What the signs on the plan mean." } as const;

/**
 * The run page on a phone: the row over the plan (the heal just taken, or what the Rest room offers, one or the other;
 * any plain action; the plan's key, a tap away), and the plan across under it, the whole width, on the Site's wall.
 */
export function PhoneRun(props: Dressed) {
  const m = props.model;
  const o = pageObs(m);
  const layer = layerOf(m);
  const heal = m.rest?.heal ?? null;
  const choice = choiceParts(m);
  const map = layer.map;
  const keyMap = map ?? null;
  const keyNode = keyMap === null ? null : <PlanKey map={keyMap} act={o?.run.act ?? 1} />;
  const keyTip = useTip(keyNode === null ? KEY_TIP : { ...KEY_TIP, extra: { key: "plan-key", node: keyNode } }, { acts: false });
  if (o === null || map === undefined)
    return (
      <PhonePage {...props} region={heal === null ? "run" : "rest"}>
        {null}
      </PhonePage>
    );
  const size = props.box.size;
  const open = Object.fromEntries(layer.open.map((x) => [x.place.id, x.key] as const));
  const note = planNote(o, Object.keys(open));
  const rows = Math.max(12, ...map.stops.map((s) => (s.row ?? 0) + 1));
  const perRow = Array.from({ length: rows }, (_, r) => map.stops.filter((s) => (s.row ?? 0) === r).length);
  const l = phoneRunLayout(size, { bar: barNeedsOf(o, props.dress?.middle !== undefined), rows, perRow, offers: choice.things.map((t) => t.what), rested: heal !== null, plain: choice.plain.length, note: note !== null });
  const geometry = phonePlanGeometry(rows, l.plan);
  const keyR = rectOf(l, "key")!;
  const noteR = rectOf(l, "note");
  return (
    <PhonePage {...props} region={heal === null ? "run" : "rest"}>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: PHONE.bar, width: size.w, height: size.h - PHONE.bar, isolation: "isolate", pointerEvents: "none" }}>
        <Wall w={size.w} h={size.h - PHONE.bar} radius={0} />
      </div>
      {heal !== null && rectOf(l, "rested") !== null && (
        <span role="img" aria-label={`Slept, and healed ${heal}`} className="display" style={{ ...box(rectOf(l, "rested")!), ...RESTED_CHIP, boxSizing: "border-box", justifyContent: "center", gap: 6, fontSize: 20 }}>
          <Glyph name="rest" size={26} />
          <span>+{heal}</span>
        </span>
      )}
      {choice.things.map((t, i) => {
        const r = rectOf(l, `offer ${t.what}`);
        const or = i > 0 ? rectOf(l, `or ${i}`) : null;
        return (
          <span key={t.what}>
            {or !== null && (
              <span className="display" style={{ ...box(or), display: "grid", placeItems: "center", fontSize: 12 }}>
                or
              </span>
            )}
            {r !== null && <PhoneOffer offer={t} r={r} o={o} />}
          </span>
        );
      })}
      {choice.plain.map((x, i) => {
        const r = rectOf(l, `plain ${i + 1}`);
        return r === null ? null : (
          <div key={x.key} data-way="" style={{ ...box(r), display: "flex" }}>
            <PlainButton l={x} back={false} many={false} finish={null} />
          </div>
        );
      })}
      {note !== null && noteR !== null && <DoorsNote note={note} style={{ ...box(noteR), padding: "0 8px", display: "flex", alignItems: "center", fontSize: 13, lineHeight: 1.25, overflow: "hidden" }} />}
      <button type="button" {...keyTip} data-control="plan-key" aria-label={KEY_TIP.title} style={{ ...box(keyR), padding: 0, minHeight: TAP, minWidth: TAP, display: "grid", placeItems: "center", fontSize: 18 }} className="display">
        ?
      </button>
      <PlanAcross map={map} open={open} box={l.plan} geometry={geometry} act={o.run.act} choosing={choice.things.length > 0} />
    </PhonePage>
  );
}

/** One thing a Rest room offers, its control at its place in the row over the plan. */
function PhoneOffer(props: { readonly offer: Offer; readonly r: Rect; readonly o: BeastObs }) {
  const o = props.o;
  const w = offerWords(props.offer.what, o.screen.view === "board" ? o.screen.restHeals : 0, ruthHeld(o), studyCount(o));
  const tip = useTip(w.tip);
  return (
    <ActionButton actionKey={props.offer.k} tip={tip} control={`choose-${props.offer.what}`} style={{ ...box(props.r), display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "0 8px", minHeight: TAP, textTransform: "none", fontSize: 13, whiteSpace: "nowrap" }}>
      <Glyph name={w.glyph} size={22} />
      <span className="display">{w.label}</span>
      {w.n !== null && (
        <span className="display">
          +<span data-value-of="rest-heal">{w.n}</span>
        </span>
      )}
    </ActionButton>
  );
}

// ---- the reward ---------------------------------------------------------------------------------------------------------

/**
 * The reward on a phone: the heading over the cards offered (a tap on one opens its sheet with TAKE), or the trophies a
 * row each (its picture, its name and words, TAKE); in the column, what the cells paid, the room's way out, Nan's
 * picture on the opening reward, and the way on at its foot.
 */
export function PhoneReward(props: Dressed) {
  const m = props.model;
  const o = pageObs(m);
  const parts = rewardParts(m);
  const [sheet, setSheet] = useSheet<number>(m.obs);
  if (o === null)
    return (
      <PhonePage {...props} region="reward">
        {null}
      </PhonePage>
    );
  const close = o.screen.view === "reward" && o.screen.choice.choice === "bossRelic" ? null : closing(o);
  const head = rewardHeading(o);
  const opening = o.screen.view === "reward" && o.screen.opening === true;
  const story = close === null ? null : `${close.by} ${close.text}`;
  const shut = fullestOf(o);
  const l = phoneRewardLayout(props.box.size, { cell: shut.length > 0, bonus: parts.bonus.length, bar: barNeedsOf(o, props.dress?.middle !== undefined), cards: parts.cards.length, trophies: parts.trophies.map((t) => `${t.name} ${t.text}`), paid: o.paid !== undefined, story, opening, ways: parts.plain.length, bag: parts.cards.length > 0 ? bagWords(o, 1, true) : null });
  const shown = parts.cards.find((c) => c.uid === sheet) ?? null;
  return (
    <PhonePage {...props} region="reward">
      {head !== null && rectOf(l, "heading") !== null && <PhoneHeading glyph={head.glyph} words={head.words} r={rectOf(l, "heading")!} />}
      {rectOf(l, "bag") !== null && <BagLine o={o} by={1} said style={{ ...box(rectOf(l, "bag")!), fontSize: 12, lineHeight: `${lineH(12)}px` }} />}
      {o.paid !== undefined && rectOf(l, "paid") !== null && <PhonePaid paid={o.paid} r={rectOf(l, "paid")!} />}
      {close !== null && rectOf(l, "story") !== null && <PhoneStory line={close} r={rectOf(l, "story")!} />}
      {opening && rectOf(l, "nan") !== null && (
        <div style={{ ...box(rectOf(l, "nan")!), display: "flex" }}>
          <NanPicture w={rectOf(l, "nan")!.w} h={rectOf(l, "nan")!.h} />
        </div>
      )}
      {rectOf(l, "cell") !== null && <CardsCell kinds={shut} cards={parts.cards.length} w={rectOf(l, "cell")!.w} h={rectOf(l, "cell")!.h} style={{ position: "absolute", left: rectOf(l, "cell")!.x, top: rectOf(l, "cell")!.y }} />}
      {parts.cards.length > 0 && (
        <div data-zone="reward" style={{ ...box(rectOf(l, "offer") ?? { x: 0, y: 0, w: 0, h: 0 }), overflowX: l.cardsScroll ? "auto" : "visible", overflowY: "hidden" }}>
          {parts.cards.map((c, i) => {
            const r = rectOf(l, `card ${i + 1}`);
            const area = rectOf(l, "offer")!;
            const at = r ?? { x: area.x + i * (l.face.w + 6), y: area.y, w: l.face.w, h: l.face.h };
            return <FaceTap key={c.uid} card={c.card} uid={c.uid} o={o} r={{ ...at, x: at.x - area.x, y: at.y - area.y }} zone="reward" open={() => setSheet(c.uid)} label={`Read ${faceOf(c.card, c.uid, o).title}`} />;
          })}
        </div>
      )}
      {parts.trophies.length > 0 && (
        <div style={{ ...box(rectOf(l, "offer") ?? { x: 0, y: 0, w: 0, h: 0 }), overflowY: l.trophiesScroll ? "auto" : "visible" }}>
          {parts.trophies.map((t, i) => (
            <TrophyRow key={t.relic} t={t} l={l} k={i + 1} many={parts.trophies.length > 1} />
          ))}
        </div>
      )}
      {parts.bonus.map((x, i) => {
        const r = rectOf(l, `bonus ${i + 1}`);
        return r === null ? null : <PhoneBonus key={x.k ?? x.name} b={x} r={r} />;
      })}
      <Ways l={l} legal={parts.plain} names={parts.plain.map((_, i) => `way ${i + 1}`)} offered={parts.trophies.length} />
      {shown !== null && (
        <PhoneSheet
          room={{ x: 0, y: PHONE.bar, w: props.box.size.w, h: props.box.size.h - PHONE.bar }}
          card={shown.card}
          uid={shown.uid}
          o={o}
          close={() => setSheet(null)}
          act={
            <SheetAct k={shown.k} control={`take-${shown.uid}`} moveOn="card">
              <SheetTake words="TAKE" o={o} />
            </SheetAct>
          }
        />
      )}
    </PhonePage>
  );
}

/** A trophy offered, a row of the reward: its picture, its name and words at 12 px, TAKE. */
function TrophyRow(props: { readonly t: TrophyOffered; readonly l: Laid; readonly k: number; readonly many: boolean }) {
  const t = props.t;
  const area = rectOf(props.l, "offer")!;
  const pic = rectOf(props.l, `trophy ${props.k}`);
  const words = rectOf(props.l, `trophy ${props.k} words`);
  const take = rectOf(props.l, `take ${props.k}`);
  const tip = useTip({ title: t.name, line: t.text }, { focusable: false });
  const takeTip = useTip({ title: `Keep ${t.name}`, line: "It works for the rest of the run." });
  if (pic === null || words === null || take === null) return null;
  const rel = (r: Rect): Rect => ({ ...r, x: r.x - area.x, y: r.y - area.y });
  return (
    <>
      <span {...tip} {...trophyThing(t.relic)} role="img" aria-label={t.name} data-trophy-of={t.relic} style={{ ...box(rel(pic)), display: "grid", placeItems: "center" }}>
        <Art artKey={`relic/${t.relic}`} w={TROPHY_PIC} h={TROPHY_PIC} fit="contain" />
      </span>
      <span style={{ ...box(rel(words)), display: "flex", flexDirection: "column", justifyContent: "center", fontSize: 12, lineHeight: `${lineH(12)}px` }}>
        <span className="display" style={{ fontSize: 13 }}>
          {t.name}
        </span>
        <span data-words="rules">
          <RulesText text={t.text} size={12} tips />
        </span>
      </span>
      <ActionButton actionKey={t.k} tip={takeTip} control={`take-${t.relic}`} moveOn="relic" style={{ ...box(rel(take)), minHeight: TAP, fontSize: 14 }}>
        TAKE
      </ActionButton>
    </>
  );
}

/**
 * What the fight's cells paid, in the column: each cell's heads squared and the pay; the sentence a tap away. Under it,
 * in the same finger's row, what a Hard fight or a floor's boss paid on top (the desk's `CellsPaid` draws it at its row's
 * end; LN540). Regression (beast-wiki mend r2, 2026-12-20, after the lane's A4 r2 joined this branch): the phone drew
 * the cells' pay alone, so after a Hard fight the money rose by more than the page said.
 * The row says two cells' squares, what up to four cells paid, or how many paid (`PAID_ROW`), so the pay itself always
 * stands in the column. Regression (2026-12-21): three cells' squares were wider than the column, which cut the first
 * cell's mark and the whole of the pay.
 */
const PAID_ROW = { squares: 2, pays: 4 } as const;
function PhonePaid(props: { readonly paid: NonNullable<BeastObs["paid"]>; readonly r: Rect }) {
  const p = props.paid;
  const tip = useTip({ title: paidTitle(p), line: paidLine(p) }, { focusable: false });
  const n = p.cells.length;
  const short = n > PAID_ROW.squares;
  const cells = (
    <>
      {short && <Glyph name="shut" size={14} />}
      {n > PAID_ROW.pays && <span data-paid-cells={n}>×{n}</span>}
      {(n > PAID_ROW.pays ? [] : p.cells).map((c, i) => (
        <span key={i} data-paid-cell={c.heads} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          {i > 0 && <span style={{ marginRight: short ? 2 : 4 }}>+</span>}
          {!short && <Glyph name="shut" size={14} />}
          <span>{short ? c.pays : `${c.heads}×${c.heads}${c.pays > c.heads * c.heads ? "×2" : ""}`}</span>
        </span>
      ))}
      <span>=</span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 2, color: CHALK }}>
        <Glyph name="prize" size={14} />+<span data-value-of={VALUE.paid}>{p.pay}</span>
      </span>
    </>
  );
  const row = { display: "flex", alignItems: "center", justifyContent: "center", gap: short ? 3 : 5 } as const;
  // One more part is said by its name; more than one, as one number, their names a tap away.
  const extra = p.extra ?? [];
  const more =
    p.tier !== undefined && extra.length === 0
      ? { name: TIER_SAID[p.tier.of].label as string, n: p.tier.n, field: VALUE.paidTier as string, attrs: { "data-paid-tier": p.tier.of } as Readonly<Record<string, string>> }
      : p.tier === undefined && extra.length === 1
        ? { name: extra[0]!.short ?? extra[0]!.name, n: extra[0]!.n, field: VALUE.paidExtra(0), attrs: { "data-paid-extra": extra[0]!.name } }
        : extra.length === 0
          ? null
          : { name: "And more", n: paidAll(p) - p.pay, field: VALUE.paidMore as string, attrs: { "data-paid-more": "" } };
  return (
    <div {...tip} data-paid="" role="img" aria-label={paidTitle(p)} className="display" style={{ ...box(props.r), ...SLAB, ...row, ...(more === null ? {} : { flexDirection: "column", gap: 0, lineHeight: "18px" }), fontSize: 13, whiteSpace: "nowrap", overflow: "hidden" }}>
      {more === null ? (
        cells
      ) : (
        <>
          <span style={row}>{cells}</span>
          <span {...more.attrs} style={{ display: "inline-flex", alignItems: "center", gap: 2, maxWidth: "100%", color: CHALK }}>
            <span style={{ marginRight: 4, overflow: "hidden", textOverflow: "ellipsis" }}>{more.name}</span>
            <Glyph name="prize" size={14} />
            {more.n < 0 ? "−" : "+"}
            <span data-value-of={more.field}>{Math.abs(more.n)}</span>
          </span>
        </>
      )}
    </div>
  );
}

/** The room's way out, said in the column (views.tsx `StoryLine`), at 13 px or 12; it scrolls where it is longer. */
function PhoneStory(props: { readonly line: { readonly by: string; readonly text: string }; readonly r: Rect }) {
  const px = rectPx(props.r);
  return (
    <p data-story-line="" style={{ ...box(props.r), ...SLAB, margin: 0, padding: 4, overflowY: "auto", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", fontSize: px, lineHeight: `${lineH(px)}px` }}>
      <span data-words="story" className="display" style={{ marginRight: 6, opacity: 0.85 }}>
        {props.line.by}
      </span>
      {/* A speaker's story, drawn plain: its "cell", "door" and "quiet" are the story's, not the rules' (beast-wiki
          verify r1, 2026-12-20: "back in my cell" and "pointed at the door" were marked as the cage's terms). */}
      <span data-words="story">{props.line.text}</span>
    </p>
  );
}
const rectPx = (r: Rect): number => (r.h >= 2 * lineH(13) ? 13 : 12);

// ---- Nan's hatch ----------------------------------------------------------------------------------------------------------

/**
 * Nan's hatch on a phone: her face, "The Shop" and her line over the shelf of cards (a tap opens one's sheet with BUY);
 * in the column her trophies (a tap opens one's words with BUY), TAKE A CARD OUT (which opens his deck over the page) and
 * LEAVE.
 */
export function PhoneShop(props: Dressed) {
  const m = props.model;
  const o = pageObs(m);
  const parts = shopParts(m);
  // Her first shelf's cards and then her own (LN538: cards only she sells), one row on a phone.
  const goods = [...parts.cards, ...parts.own];
  const [sheet, setSheet] = useSheet<number>(m.obs);
  const [trophy, setTrophy] = useSheet<string>(m.obs);
  const [taking, setTaking] = useState(false);
  const [gone, setGone] = useState<string | null>(null);
  if (o === null || o.screen.view !== "fence")
    return (
      <PhonePage {...props} region="fence">
        {null}
      </PhonePage>
    );
  const f = o.screen;
  const nan = nanSays(o);
  const removal = parts.removal !== null;
  const l = phoneShopLayout(props.box.size, { bar: barNeedsOf(o, props.dress?.middle !== undefined), cards: goods.length, trophies: parts.trophies.length, removal: removal || f.removalUsed, story: nan !== null });
  // A card or a trophy bought takes its sheet with it.
  const shown = goods.find((c) => c.uid === sheet && !c.sold) ?? null;
  const t = parts.trophies.find((x) => x.relic === trophy && !x.sold) ?? null;
  const ends = removalEnds(f, o.run.gold, gameAt(o));
  const room = { x: 0, y: PHONE.bar, w: props.box.size.w, h: props.box.size.h - PHONE.bar };
  return (
    <PhonePage {...props} region="fence">
      {rectOf(l, "nan") !== null && <NanFace r={rectOf(l, "nan")!} />}
      <PhoneHeading glyph="shop" words="The Shop" r={rectOf(l, "heading")!} />
      <BagLine o={o} by={1} style={{ ...box(rectOf(l, "bag")!), fontSize: 12, lineHeight: `${lineH(12)}px` }} />
      {nan !== null && rectOf(l, "story") !== null && <PhoneStory line={nan} r={rectOf(l, "story")!} />}
      <div data-zone="shop" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {goods.map((c, i) => {
          const r = rectOf(l, `card ${i + 1}`);
          const pr = rectOf(l, `price ${i + 1}`);
          if (r === null) return null;
          return (
            <span key={c.uid} style={{ pointerEvents: "auto" }}>
              {c.sold ? <Sold r={r} what={c.card.name} /> : <FaceTap card={c.card} uid={c.uid} o={o} r={r} zone="shop" open={() => setSheet(c.uid)} faded={c.k === null} label={`Read ${faceOf(c.card, c.uid, o).title}${i < parts.cards.length ? "" : `, ${OWN_SHELF.title}`}`} />}
              {pr !== null && !c.sold && (
                <span style={{ ...box(pr), display: "flex", justifyContent: "center", alignItems: "center", fontSize: 12 }}>
                  <Price n={c.price} full={c.full} />
                </span>
              )}
            </span>
          );
        })}
      </div>
      {parts.trophies.map((x, i) => {
        const r = rectOf(l, `trophy ${i + 1}`);
        return r === null ? null : x.sold ? <Sold key={x.relic} r={r} what={x.name} /> : <TrophyShelf key={x.relic} t={x} r={r} open={() => setTrophy(x.relic)} />;
      })}
      {rectOf(l, "take out") !== null &&
        (f.removalUsed ? (
          <span data-taken-out="" className="display" style={{ ...box(rectOf(l, "take out")!), ...SLAB, display: "flex", alignItems: "center", gap: 6, padding: "0 8px", fontSize: 13 }}>
            <Glyph name="discard" size={18} />
            <Words text={takenOutWords(gone)} />
          </span>
        ) : (
          <TakeOutOpen r={rectOf(l, "take out")!} n={parts.removal ?? 0} ends={ends} open={() => setTaking(true)} />
        ))}
      <Ways l={l} legal={parts.plain} names={parts.plain.map(() => "leave")} />
      {shown !== null && (
        <PhoneSheet
          room={room}
          card={shown.card}
          uid={shown.uid}
          o={o}
          close={() => setSheet(null)}
          act={
            <SheetAct k={shown.k} reason={notNow(shown.sold, shown.price, o.run.gold)} control={`buy-${shown.uid}`} moveOn="card">
              <SheetTake words={<>BUY <Price n={shown.price} full={shown.full} /></>} o={o} />
            </SheetAct>
          }
        />
      )}
      {t !== null && <TrophySheet t={t} gold={o.run.gold} room={room} close={() => setTrophy(null)} />}
      {taking && parts.removal !== null && <PhoneTakeOut o={o} n={parts.removal} ends={ends} cards={parts.remove} size={props.box.size} close={() => setTaking(false)} send={props.send} onTaken={(name) => (setGone(name), setTaking(false))} />}
    </PhonePage>
  );
}

/** Nan's face beside her hatch's heading: a picture, its words a tap away. */
function NanFace(props: { readonly r: Rect }) {
  const tip = useTip(NAN_TIP, { focusable: false });
  return (
    <span {...tip} role="img" aria-label={NAN_TIP.title} data-nan="" style={{ ...box(props.r), borderRadius: "var(--radius)", overflow: "hidden" }}>
      <Art artKey={ART.nan} w={props.r.w} h={props.r.h} fit="cover" />
    </span>
  );
}

/** A thing sold: its place on the shelf left empty with SOLD in it, so it never reads as one he cannot afford. */
function Sold(props: { readonly r: Rect; readonly what: string }) {
  const tip = useTip({ title: `${props.what}: sold`, line: "You bought it. It's yours now." });
  return (
    <span {...tip} data-sold="" role="img" aria-label={`${props.what}: sold`} className="display" style={{ ...box(props.r), display: "grid", placeItems: "center", boxSizing: "border-box", border: "var(--stroke) dashed var(--line)", borderRadius: "var(--radius-card)", color: CHALK, fontSize: 15 }}>
      Sold
    </span>
  );
}

/** A trophy on her shelf, a row of the column: its picture, its name, its price; a tap opens its words and BUY. */
function TrophyShelf(props: { readonly t: TrophyOffered & { readonly price: number; readonly sold: boolean }; readonly r: Rect; readonly open: () => void }) {
  const t = props.t;
  const tip = useSaid({ title: `${t.name}: ${t.price} prize money`, line: `${t.text} Click it to read it and buy it.` });
  return (
    <UiButton control={`trophy-${t.relic}`} label={`${t.name}, for ${t.price}`} tip={tip} attrs={trophyThing(t.relic)} onClick={props.open} style={{ ...box(props.r), display: "flex", alignItems: "center", gap: 6, padding: "0 6px", minHeight: TAP, textTransform: "none", textAlign: "left", ...(t.k === null ? { opacity: 0.6 } : {}) }}>
      <span aria-hidden="true" style={{ width: 40, height: 40, flex: "none" }}>
        <Art artKey={`relic/${t.relic}`} w={40} h={40} fit="contain" />
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0 }}>
        <span className="display" style={{ fontSize: 12, lineHeight: 1.15, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {t.name}
        </span>
        <span style={{ fontSize: 12 }}>
          <Price n={t.price} />
        </span>
      </span>
    </UiButton>
  );
}

/** The width of a trophy sheet's WIKI, under its picture. */
const SHEET_WIKI_W = 96;

/** A trophy for sale read whole over the hatch: its picture, its name, what it does, BUY (or why not), and WIKI to its page. */
function TrophySheet(props: { readonly t: TrophyOffered & { readonly price: number; readonly sold: boolean }; readonly gold: number; readonly room: Rect; readonly close: () => void }) {
  const t = props.t;
  const page = trophyPage(t.relic);
  const pageTip = useTip({ title: `${t.name}: wiki`, line: "" });
  const w = Math.min(420, props.room.w - 24);
  const x = props.room.x + Math.round((props.room.w - w) / 2);
  return (
    <div data-region="sheet" data-sheet-of={t.relic} role="dialog" aria-label={t.name} onClick={(e) => e.target === e.currentTarget && props.close()} style={{ ...box(props.room), zIndex: "calc(var(--z-dialog) + 1)", background: "color-mix(in srgb, var(--ground) 94%, transparent)", color: "var(--paper)" }}>
      <div style={{ position: "absolute", left: x - props.room.x, top: 12, width: w, display: "flex", gap: 12 }}>
        <span aria-hidden="true" style={{ width: 72, height: 72, flex: "none" }}>
          <Art artKey={`relic/${t.relic}`} w={72} h={72} fit="contain" />
        </span>
        <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span className="display" style={{ fontSize: 16 }}>
            {t.name}
          </span>
          <span data-words="rules" style={{ fontSize: 13, lineHeight: 1.32 }}>
            <RulesText text={t.text} size={13} tips />
          </span>
        </span>
      </div>
      {page !== null && (
        <div style={{ position: "absolute", left: x - props.room.x, top: 12 + 72 + 40, width: SHEET_WIKI_W, height: TAP, display: "flex" }}>
          <UiButton control="sheet-wiki" label={`${t.name}: wiki`} tip={pageTip} attrs={trophyThing(t.relic)} onClick={() => (props.close(), openWiki(page))} style={{ flex: 1, minHeight: TAP, fontSize: 15 }}>
            {TO_WIKI}
          </UiButton>
        </div>
      )}
      <div data-sheet-act="" style={{ position: "absolute", left: x - props.room.x + w - 160, top: 12 + 72 + 40, width: 160, height: TAP, display: "flex" }}>
        <SheetAct k={t.k} reason={notNow(t.sold, t.price, props.gold)} control={`buy-${t.relic}`} moveOn="relic">
          BUY <Price n={t.price} />
        </SheetAct>
      </div>
      <button type="button" data-control="sheet-close" aria-label="Close" onClick={props.close} style={{ position: "absolute", right: 12, top: 2, minWidth: TAP, minHeight: TAP, padding: 0, fontSize: 22 }}>
        ×
      </button>
    </div>
  );
}

/** TAKE A CARD OUT in the column: it opens his deck over the hatch to pick from; its price, and where it ends the visit. */
function TakeOutOpen(props: { readonly r: Rect; readonly n: number; readonly ends: boolean; readonly open: () => void }) {
  const tip = useSaid(takeOutTip(null, props.n, props.ends));
  return (
    <UiButton control="take-out-open" label={`Take a card out, for ${props.n}`} tip={tip} onClick={props.open} style={{ ...box(props.r), display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "center", gap: 2, padding: "0 8px", minHeight: TAP, textTransform: "none" }}>
      <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}>
        <Glyph name="discard" size={18} />
        Take a card out
        <Price n={props.n} />
      </span>
      {props.ends && (
        <span data-removal-ends="true" style={{ fontSize: 11 }}>
          {ENDS_VISIT}
        </span>
      )}
    </UiButton>
  );
}

/**
 * Taking a card out at Nan's hatch, over the page: why some cards stay in, his deck as tabs (a tap picks one, a tap again
 * lets it go; a tab dragged onto TAKE OUT takes it out), and TAKE OUT with its price in the right thumb's corner. The close
 * mark puts the deck away.
 */
function PhoneTakeOut(props: { readonly o: BeastObs; readonly n: number; readonly ends: boolean; readonly cards: readonly Offered[]; readonly size: { readonly w: number; readonly h: number }; readonly close: () => void; readonly send: Props["send"]; readonly onTaken: (name: string) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const l = phoneTakeOutLayout(props.size, { cards: props.cards.length, ends: props.ends });
  const pickedCard = props.cards.find((c) => c.uid === picked) ?? null;
  const title = pickedCard === null ? null : faceOf(pickedCard.card, pickedCard.uid, props.o).title;
  const tip = useSaid(takeOutTip(title, props.n, props.ends));
  const anyOut = props.cards.some((c) => c.k !== null);
  const g = gameAt(props.o);
  const kept = props.cards.some((c) => keptWhy(c.card, c.k, anyOut, g) !== null);
  const sheet = rectOf(l, "sheet")!;
  const foot = rectOf(l, "take out")!;
  const first = rectOf(l, "card 1");
  const tabW = first?.w ?? 128;
  const cols = Math.max(1, Math.floor((foot.x - 6 - 12 + 6) / (tabW + 6)));
  const body: Rect = { x: 12, y: sheet.y + TAP + 6, w: foot.x - 6 - 12, h: props.size.h - 4 - (sheet.y + TAP + 6) };
  return (
    <div data-region="take-out" role="dialog" aria-label="Take a card out" style={{ position: "absolute", inset: 0, zIndex: "calc(var(--z-dialog) + 1)" }}>
      <div style={{ ...box(sheet), background: "color-mix(in srgb, var(--ground) 96%, transparent)", color: "var(--paper)" }} />
      <span className="display" style={{ ...box(rectOf(l, "title")!), fontSize: 16 }}>
        Take a card out
      </span>
      <BagLine o={props.o} by={-1} style={{ ...box(rectOf(l, "bag")!), fontSize: 13, color: "var(--paper)" }} />
      {kept && (
        <span data-kept-line="" style={{ ...box(rectOf(l, "kept")!), fontSize: 12, color: "var(--paper)" }}>
          {KEPT_LINE}
        </span>
      )}
      <button type="button" data-control="sheet-close" aria-label="Close" onClick={props.close} style={{ ...box(rectOf(l, "close")!), minWidth: TAP, minHeight: TAP, padding: 0, fontSize: 22 }}>
        ×
      </button>
      <div data-zone="remove" style={{ ...box(body), overflowY: "auto", overflowX: "hidden" }}>
        <div style={{ position: "relative", height: Math.ceil(props.cards.length / cols) * (56 + 6) }}>
          {props.cards.map((c, i) => {
            const why = keptWhy(c.card, c.k, anyOut, g);
            const r: Rect = { x: (i % cols) * (tabW + 6), y: Math.floor(i / cols) * (56 + 6), w: tabW, h: 56 };
            return <PickTab key={c.uid} c={c} o={props.o} r={r} picked={picked === c.uid} why={why} pick={() => setPicked((p) => (p === c.uid ? null : c.uid))} onTaken={props.onTaken} send={props.send} />;
          })}
        </div>
      </div>
      <div style={{ ...box(foot), display: "flex" }}>
        <ActionButton actionKey={pickedCard?.k ?? null} reason={anyOut ? "Pick a card of your deck first." : "Not enough prize money."} tip={tip} attrs={{ "data-drop": TAKE_OUT }} control="take-out" onPressed={() => title !== null && props.onTaken(title)} style={{ flex: 1, minHeight: TAP, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 13, textTransform: "none" }}>
          <Glyph name="discard" size={18} />
          <span className="display">{title === null ? "Take out" : `Take out ${title}`}</span>
          <Price n={props.n} />
        </ActionButton>
      </div>
      {rectOf(l, "ends visit") !== null && (
        <span data-removal-ends="true" style={{ ...box(rectOf(l, "ends visit")!), fontSize: 12, color: "var(--paper)", textAlign: "center" }}>
          {ENDS_VISIT}
        </span>
      )}
      <DragLayer
        faceOf={(uid) => {
          const c = props.cards.find((x) => x.uid === uid);
          return c === undefined ? null : faceOf(c.card, c.uid, props.o);
        }}
      />
    </div>
  );
}

/** A card of his deck as a tab: its name in two lines at 12 px and its numbers; a tap picks it, a drag takes it to TAKE OUT. */
function PickTab(props: { readonly c: Offered; readonly o: BeastObs; readonly r: Rect; readonly picked: boolean; readonly why: string | null; readonly pick: () => void; readonly onTaken: (name: string) => void; readonly send: Props["send"] }) {
  const c = props.c;
  const face = faceOf(c.card, c.uid, props.o);
  const tip = useSaid({ title: face.title, line: props.why === null ? face.text : `${props.why} ${face.text}` });
  return (
    <span
      onPointerDown={(e) => {
        const k = c.k;
        if (k === null) return;
        startDrag({ uid: c.uid, from: "remove", event: e.nativeEvent, card: designRect(e.currentTarget), blocked: () => false, onDrop: (_card, target) => (target === TAKE_OUT ? (props.onTaken(face.title), props.send({ kind: "act", key: k }), "taken") : "none") });
      }}
      style={{ ...box(props.r), touchAction: "pan-y" }}
    >
      <UiButton control={`pick-out:${c.uid}`} label={`Pick ${face.title}`} selected={props.picked} disabled={c.k === null} tip={tip} attrs={{ "data-card-uid": String(c.uid), ...(props.why === null ? {} : { "data-kept": "" }) }} onClick={props.pick} style={{ position: "absolute", left: 0, top: 0, width: props.r.w, height: props.r.h, ...TAB, ...(props.why === null ? {} : { opacity: 0.5 }) }}>
        <TabBody face={face} card={c.card} o={props.o} w={props.r.w} />
      </UiButton>
    </span>
  );
}

/** A tab's look: a card's paper, its name over its numbers. */
const TAB: CSSProperties = { boxSizing: "border-box", padding: "4px 6px", minHeight: 0, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "stretch", textAlign: "left", textTransform: "none", background: "var(--card, var(--paper))", color: "var(--on-card, var(--ink))", borderRadius: 6 };

/** A card's tab inside, `w` px wide with its sides: its name, then its marks. */
function TabBody(props: { readonly face: ReturnType<typeof faceOf>; readonly card: CardFaceView; readonly o: Observation | null; readonly w: number }) {
  return (
    <>
      <span className="display" style={{ fontSize: 12, lineHeight: `${lineH(12)}px`, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
        {props.face.title}
      </span>
      <TabMarks numbers={cardNumbers(props.o, props.card)} w={props.w - 2 * (6 + 1)} most={3} />
    </>
  );
}

// ---- Ruth's page --------------------------------------------------------------------------------------------------------

/**
 * Ruth's page on a phone: the heading, the cards she can make better as tabs (a tap opens the card as it is with the
 * card made better beside it, and MAKE BETTER), and in the column his own reading while she is held and the ways on.
 */
export function PhoneStudy(props: Dressed) {
  const m = props.model;
  const o = pageObs(m);
  const parts = studyParts(m);
  const places = useStudyPlaces(parts.cards, o);
  const [sheet, setSheet] = useSheet<number>(m.obs);
  if (o === null || o.screen.view !== "study")
    return (
      <PhonePage {...props} region="study">
        {null}
      </PhonePage>
    );
  const held = ruthHeld(o);
  const l = phoneStudyLayout(props.box.size, { bar: barNeedsOf(o, props.dress?.middle !== undefined), cards: places.length, reading: held, ways: parts.plain.length });
  const area = rectOf(l, "cards")!;
  const tabW = rectOf(l, "card 1")?.w ?? 128;
  const cols = Math.max(1, Math.floor((area.w + 6) / (tabW + 6)));
  const shown = parts.cards.find((c) => c.uid === sheet) ?? null;
  const now = shown === null ? null : (o.run.deck.find((c) => c.uid === shown.uid) ?? null);
  return (
    <PhonePage {...props} region="study">
      <PhoneHeading glyph="page" words={studyHeading(studyLeft(o), studyAll(o))} r={rectOf(l, "heading")!} />
      {held && rectOf(l, "reading") !== null && (
        <div style={{ ...box(rectOf(l, "reading")!), display: "flex" }}>
          <Reading w={rectOf(l, "reading")!.w} h={rectOf(l, "reading")!.h} n={studyAll(o)} />
        </div>
      )}
      <div data-zone="study" style={{ ...box(area), overflowY: "auto", overflowX: "hidden" }}>
        <div style={{ position: "relative", height: Math.ceil(places.length / cols) * (56 + 6) }}>
          {places.map((c, i) => {
            const card = o.run.deck.find((x) => x.uid === c.uid) ?? c.card;
            const face = faceOf(card, c.uid, o);
            const r: Rect = { x: (i % cols) * (tabW + 6), y: Math.floor(i / cols) * (56 + 6), w: tabW, h: 56 };
            return c.made ? <MadeTab key={c.uid} face={face} card={card} o={o} r={r} /> : <StudyTab key={c.uid} face={face} card={card} o={o} r={r} open={() => setSheet(c.uid)} />;
          })}
        </div>
      </div>
      <Ways l={l} legal={parts.plain} names={parts.plain.map((_, i) => `way ${i + 1}`)} back={o.screen.back === true} finish={finishWords(studyLeft(o), studyAll(o))} />
      {shown !== null && (
        <PhoneSheet
          room={{ x: 0, y: PHONE.bar, w: props.box.size.w, h: props.box.size.h - PHONE.bar }}
          card={now ?? shown.card}
          uid={shown.uid}
          o={o}
          close={() => setSheet(null)}
          act={
            <SheetAct k={shown.k} control={`better-${shown.uid}`}>
              MAKE BETTER
            </SheetAct>
          }
        />
      )}
    </PhonePage>
  );
}

/** A card made better on this visit, in its place (views.tsx `studyPlaces`): its tab as the deck holds it now, marked. */
function MadeTab(props: { readonly face: ReturnType<typeof faceOf>; readonly card: CardFaceView; readonly o: Observation; readonly r: Rect }) {
  const tip = useSaid(madeTip(props.face));
  return (
    <span {...tip} role="img" aria-label={madeTip(props.face).title} style={box(props.r)}>
      <span style={{ ...TAB, width: "100%", height: "100%", opacity: 0.6 }}>
        <TabBody face={props.face} card={props.card} o={props.o} w={props.r.w} />
      </span>
      <MadeMark style={{ left: "auto", right: 4, top: 4, transform: "none", height: 20, padding: "0 4px" }} />
    </span>
  );
}

function StudyTab(props: { readonly face: ReturnType<typeof faceOf>; readonly card: CardFaceView; readonly o: Observation; readonly r: Rect; readonly open: () => void }) {
  const tip = useSaid({ title: props.face.title, line: `${props.face.text} Click it to see it made better.` });
  return (
    <UiButton control={`study-${props.face.title}`} label={`Read ${props.face.title}`} tip={tip} onClick={props.open} style={{ ...box(props.r), ...TAB }}>
      <TabBody face={props.face} card={props.card} o={props.o} w={props.r.w} />
    </UiButton>
  );
}

// ---- the drawers -------------------------------------------------------------------------------------------------------

/** The drawer's body on a phone (phone/pages.tsx `drawerPanel`), less its sides. */
const drawerBodyW = (size: { readonly w: number; readonly h: number }): number => drawerPanel(size).w - 2 * 12;

/**
 * Cards in a drawer on a phone (the deck, the draw and discard piles) as tabs a finger's size, each once with how many
 * copies he holds: its name and its numbers; a tap pins its words, and the card made better after them where it has one.
 */
export function PhoneCardTabs(props: { readonly cards: readonly { readonly card: CardFaceView & { readonly uid: number }; readonly n: number }[]; readonly o: Observation | null; readonly w: number; readonly zone: string; readonly shown?: boolean }) {
  const cols = Math.max(1, Math.floor((props.w + 6) / (DRAWER_TAB.least + 6)));
  const tabW = Math.floor((props.w - (cols - 1) * 6) / cols);
  return (
    <div data-zone={props.zone} style={{ position: "relative", width: props.w, height: Math.ceil(props.cards.length / cols) * (DRAWER_TAB.h + 6), marginTop: 8 }}>
      {props.cards.map(({ card: c, n }, i) => (
        <DrawerTab key={c.uid} card={c} n={n} o={props.o} r={{ x: (i % cols) * (tabW + 6), y: Math.floor(i / cols) * (DRAWER_TAB.h + 6), w: tabW, h: DRAWER_TAB.h }} shown={props.shown === true} />
      ))}
    </div>
  );
}

function DrawerTab(props: { readonly card: CardFaceView & { readonly uid: number }; readonly n: number; readonly o: Observation | null; readonly r: Rect; readonly shown: boolean }) {
  const raised = raisedOf(props.card, props.card.uid, props.o);
  const now = faceOf(props.card, props.card.uid, props.o);
  const face = props.shown && raised !== null ? raised.face : now;
  const better = raised === null || (props.shown && raised !== null) ? "" : ` Made better: ${raised.face.text}`;
  const tip = useSaid({ title: face.title, line: `${face.text}${better}` }, { acts: false });
  return (
    <span {...tip} role="img" aria-label={face.title} data-card-uid={props.card.uid} data-copies={props.n} style={{ ...box(props.r), ...TAB, display: "flex" }}>
      <TabBody face={face} card={props.shown && raised !== null ? { ...props.card, tier: props.card.tier + 1 } : props.card} o={props.o} w={props.r.w - (props.n > 1 ? 18 : 0)} />
      {props.n > 1 && (
        <span className="display" style={{ position: "absolute", right: 6, bottom: 4, fontSize: 12 }}>
          ×{props.n}
        </span>
      )}
    </span>
  );
}

/**
 * A pile of the fight opened on a phone (views.tsx `PileDrawer`): its cards as tabs; the discard pile's then the cards
 * played this turn and the cards used up this fight, each under its pile's name and words, where the desk draws them in
 * piles of their own beside the hand. Regression (the beast-phone verifier, r1): the drawer held the discard pile alone,
 * and with it empty would not open, so which cards were out this turn could not be seen on a phone.
 */
export function PhonePileDrawer(props: { readonly model: Model; readonly pile: "draw" | "discard"; readonly w: number }) {
  const m = props.model;
  const o = m.obs;
  const groups = deckGroups(pileCards(m, props.pile));
  const out = props.pile === "discard" ? deckGroups(presentedHand(m)?.out ?? []) : [];
  const used = props.pile === "discard" ? deckGroups(usedCards(m)) : [];
  const empty = (
    <p data-drawer-empty="" className="small" style={{ textAlign: "center", marginTop: 16 }}>
      {PILE_EMPTY[props.pile]}
    </p>
  );
  if (groups.length === 0 && out.length === 0 && used.length === 0) return empty;
  return (
    <div data-pile-drawer={props.pile} style={{ width: props.w }}>
      {groups.length > 0 ? <PhoneCardTabs cards={groups} o={o} w={props.w} zone={ZONE.deck} /> : empty}
      {out.length > 0 && <PileSection words={PILE_TIPS.played} cards={out} o={o} w={props.w} zone={ZONE.played} />}
      {used.length > 0 && <PileSection words={pileTip("exhausted", gameAt(o))} cards={used} o={o} w={props.w} zone={ZONE.exhausted} />}
    </div>
  );
}

/** The cards used up this fight (not the ones in the Cardboard Box), as the replay has folded them, each faced as the deck faces it. */
function usedCards(m: Model): readonly (CardFaceView & { readonly uid: number })[] {
  const v = m.view?.encounter ?? null;
  const o = m.obs ?? m.shown;
  if (v === null || o === null) return [];
  const deck = new Map(o.run.deck.map((c) => [c.uid as unknown as number, c as CardFaceView & { readonly uid: number }]));
  const boxed = new Set((presentedHand(m)?.box ?? []).map((c) => c.uid));
  return v.exhausted.flatMap((u) => (boxed.has(u as unknown as number) ? [] : (deck.get(u as unknown as number) ?? [])));
}

/** A pile of the discard pile's drawer: its name and words, then its cards as tabs. */
function PileSection(props: { readonly words: { readonly title: string; readonly line: string }; readonly cards: readonly { readonly card: CardFaceView & { readonly uid: number }; readonly n: number }[]; readonly o: Observation | null; readonly w: number; readonly zone: string }) {
  return (
    <section data-pile-section={props.zone} style={{ marginTop: 16 }}>
      <h3 className="display" style={{ margin: 0, fontSize: 15, fontWeight: "normal" }}>
        {props.words.title}
      </h3>
      <p style={{ margin: "2px 0 0", fontSize: 12, lineHeight: 1.3 }}><Words text={props.words.line} /></p>
      <PhoneCardTabs cards={props.cards} o={props.o} w={props.w} zone={props.zone} />
    </section>
  );
}

// ---- the ending -----------------------------------------------------------------------------------------------------

/** The share of a scene's window its picture takes on a phone, at its left (the shell's Frame.tsx `PHONE_PICTURE`). */
export const SCENE_PICTURE = 0.58;
/** His block's card on a phone: wide enough that "Locked up" stands on one line by its mark; its most height. */
export const PHONE_BLOCK = { w: BLOCK_W + 40, h: 190, pad: 8 } as const;

/** What a tap on his block lists: each cell the card draws by its words (grid.tsx `cellTip`), and the cells past it. */
export function blockRows(block: BeastObs["block"], h: number): readonly Listed[] {
  const fit = blockFit(block.length, h);
  const rows: Listed[] = block.slice(0, fit.shown).map((c) => cellTip(c));
  const more = block.length - fit.shown;
  return more > 0 ? [...rows, moreCells(more)] : rows;
}

/**
 * His block pinned up on the ending's last page on a phone (views.tsx `PinnedBlock`): the plan page's index card at the
 * picture's top right, as the desk pins it over the picture, the card one tap (its cells and its heading are under a
 * finger's size), which lists every cell. Regression (the beast-phone verifier, r1): on a phone it stood over the lines'
 * column and "You won the run!", its heading wrapped over its cells, and its heading, cells and "+3" were 28 to 40 px.
 */
export function PhonePinnedBlock(props: { readonly block: BeastObs["block"]; readonly rect: Rect }) {
  const r = props.rect;
  const h = Math.min(PHONE_BLOCK.h, r.h - 2 * PHONE_BLOCK.pad);
  const tip = useTip(listedWords(LOCKED_UP, blockRows(props.block, h), "ending-block"), { acts: false });
  const right = r.x + Math.round(r.w * SCENE_PICTURE) - PHONE_BLOCK.pad;
  return (
    <div {...tip} role="img" aria-label={LOCKED_UP.title} data-region="ending-block" data-block-read="" style={{ position: "absolute", left: right - PHONE_BLOCK.w, top: r.y + PHONE_BLOCK.pad, width: PHONE_BLOCK.w }}>
      <div style={{ pointerEvents: "none" }}>
        <BlockCard block={props.block} w={PHONE_BLOCK.w} h={h} />
      </div>
    </div>
  );
}

/** The plan opened over any page on a phone: the act's place and its Route at its head, the plan across under them, looked at. */
export function PhoneMapDrawer(props: { readonly model: Model; readonly size: { readonly w: number; readonly h: number } }) {
  const layer = layerOf(props.model);
  const o = pageObs(props.model);
  const map = layer.map;
  if (map === undefined || o === null) return null;
  const w = drawerBodyW(props.size);
  const rows = Math.max(12, ...map.stops.map((s) => (s.row ?? 0) + 1));
  const span = Math.max(w, rows * (TAP + 6));
  const h = Math.max(160, props.size.h - TAP - 6 - 4 - lineH(13) - 12);
  const plan: Rect = { x: 0, y: 0, w: span, h };
  const geometry = phonePlanGeometry(rows, plan);
  const g = gameAt(o);
  const line = dressRoute(o, g);
  // Opened at his row: the plan scrolled so the room he stands in is in sight.
  const at = map.stops.find((s) => s.id === map.at);
  const scroll = at === undefined ? 0 : Math.max(0, Math.min(span - w, geometry.at(at.row ?? 0, 3).x - w / 3));
  return (
    <div data-phone-map="" style={{ width: w }}>
      <div className="display" style={{ display: "flex", alignItems: "center", gap: 8, height: lineH(13) + 2, fontSize: 13, whiteSpace: "nowrap" }}>
        <span>{placeOf(o.run.act, g)}</span>
        <span className="small" style={{ fontSize: 12 }}>
          {line.word}
        </span>
        {line.parts.map((p, i) => (
          <span key={i} aria-hidden="true" style={{ flex: 1, height: 6, borderRadius: 3, overflow: "hidden", background: "var(--frame-trough, var(--ground))" }}>
            <span style={{ display: "block", width: `${Math.round(Math.min(1, Math.max(0, p)) * 100)}%`, height: "100%", background: "var(--frame-mark, var(--paper))" }} />
          </span>
        ))}
      </div>
      <div ref={(el) => void (el !== null && el.scrollLeft === 0 && scroll > 0 && (el.scrollLeft = scroll))} data-plan-scroll="" style={{ position: "relative", width: w, height: h, marginTop: 6, overflowX: "auto", overflowY: "hidden" }}>
        <div style={{ position: "relative", width: span, height: h }}>
          <PlanAcross map={map} open={{}} box={plan} geometry={geometry} act={o.run.act} fighting={o.screen.view === "encounter"} />
        </div>
      </div>
    </div>
  );
}

export { drawerBodyW };
export { leaveTip, heldTip };
