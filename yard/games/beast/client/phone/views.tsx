// The run's pages between fights on a phone held sideways (the YARD kit, beast stage 2, 2026-12-19), each where
// phone/pages.tsx lays it: the run bar a finger's height across the top; what the page is about at the left; a column
// at the right holding what the right thumb presses, the way on at its foot. The run page draws the plan across
// (grid.tsx `PlanAcross`). A card offered, for sale or to make better is read whole before it is taken: a tap opens its
// sheet (parts.tsx `PhoneSheet`: its face, its words, the card made better) with TAKE, BUY or MAKE BETTER on it. Taking
// a card out at the Shop opens his deck over the page as tabs: a tap picks one, TAKE OUT takes it, or a tab dragged
// onto TAKE OUT does.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CardFaceView, Observation } from "../../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, Legal, Rect, ViewProps } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../pictured.tsx";
import { CardsCell, shutInOf } from "../offer.tsx";
import { RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { shortOf, whyNot } from "../../../../packages/shell/src/ui/refused.ts";
import { BarItem, RunBar } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { behindCount } from "../behind.ts";
import type { Dress } from "../dress.tsx";
import { placeOf, route as dressRoute } from "../dress.tsx";
import { raisedOf } from "../raised.tsx";
import { MAP_LINE, PILE_TIPS, PRIZE_LINE, pileTip, RESTED_CHIP } from "../fight.tsx";
import { PhoneFinder } from "../finder.tsx";
import { LOOK } from "../look.ts";
import { Machine, machineInside } from "../machine.tsx";
import { RestRoom } from "../rest-room.tsx";
import { Storeroom } from "../storeroom.tsx";
import type { Tray } from "../trays.tsx";
import { MiniThing, SHORT, TrophyFace, lampOver, thingName, trayCards, trayName } from "../trays.tsx";
import { gameAt, ruthHeld } from "../acts.ts";
import { BagInButton, BagLine, DeckItem, bagMatters, bagWords, deckSays, planNote } from "../bag.tsx";
import { NEXT_PHONE, ON_PICTURE, phoneFrame } from "../end-screen.tsx";
import { wonModel } from "../room-behind.tsx";
import { BLOCK_W, BehindItem, BlockCard, CellsItem, DoorsNote, LOCKED_UP, PlanAcross, PlanKey, blockFit, cellTip, layerOf, moreCells } from "../grid.tsx";
import { chapterAct } from "../seam.ts";
import type { Lit } from "../lights-up.tsx";
import type { BeastObs, Model, Shape } from "../shape.tsx";
import { HERO, VALUE, ZONE } from "../shape.tsx";
import { CHALK, PALETTE } from "../skin.tsx";
import { stopNow, useCardComes, useDeckNow, useMoney, walksTo } from "../stop-moves.ts";
import { ASPECT } from "../list.tsx";
import type { Stack } from "../study.tsx";
import { InHerHands, stacked, studyPlace } from "../study.tsx";
import { cardNumbers, faceOf, forThisFight, pageObs, pileCards, presentedHand, raisedNumbers } from "../table.tsx";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import type { Gone, Offered, TakeOutState } from "../views.tsx";
import { MapButton, keptWhy, MadeMark, madeTip, useStudyPlaces, bonusTaken, bonusTip, takenWords, PILE_EMPTY, ThisFight, deckGroups, AheadItem, OwedItem, aheadNow, PlainButton, Price, Reading, Wall, choiceParts, finishWords, leaveTip, PurseAt, SHOP_HEADING, TakeOutDeck, notNow, OPEN_TAKE_OUT, owedNow, paidAll, paidLine, paidTitle, rewardHeading, lockerSign, rewardParts, betterOf, machineDoes, useShopParts, useStood, studyAll, PAGE_WORK, workOf, studyHeading, studyLeft, studyParts, takeOutOffer, takeOutOfferTip, takenOutWords, paidParts, restOf, route } from "../views.tsx";
import type { BonusOffered, BonusTaken } from "../views.tsx";
import { TO_WIKI, thingAttr, trophyPage } from "../wiki.tsx";
import type { BarNeeds } from "./bar.tsx";
import { phoneBar } from "./bar.tsx";
import { TabMarks } from "./marks.tsx";
import type { Page as Laid } from "./rect.tsx";
import { DRAWER_TAB, drawerPanel, phonePlanGeometry, phoneRestLayout, phoneRewardLayout, phoneRunLayout, phoneShopLayout, phoneStudyLayout, phoneTraySheet, TRAY } from "./pages.tsx";
import type { Listed } from "./parts.tsx";
import { PhoneSheet, PhoneStyle, box, listedWords } from "./parts.tsx";
import { SAID_TAB, TAP, lineH } from "./rect.tsx";
import { holdOpens } from "./press.ts";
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
  return o === null ? null : <PhoneBarOf {...props} o={o} />;
}

function PhoneBarOf(props: Dressed & { readonly o: BeastObs }) {
  const { model: m, o } = props;
  const gold = useMoney(m) ?? o.run.gold;
  const mine = useDeckNow(m, o);
  const hp = m.view?.hp ?? o.run.hp;
  const folds = phoneBar(props.box.size, barNeedsOf(o, props.dress?.middle !== undefined)).folds;
  if (LOOK !== null)
    return (
      <>
        <PhoneStyle />
        <PhoneFinder
          size={props.box.size}
          live={false}
          channel={props.dress === null ? null : (phoneDress(props.dress, o, true).items[0] ?? null)}
          variant={o.run.tuning?.name ?? null}
          plate={{ figure: HERO, hp, maxHp: o.run.maxHp, block: 0, owner: "hero", statuses: [], intent: null, tip: "At 0 the run is over." }}
          money={{ gold, tip: { title: `${o.run.gold} prize money`, line: PRIZE_LINE } }}
          deck={{ ...deckSays(mine), open: () => props.send({ kind: "drawer", open: "deck" }) }}
          held={
            <>
              <PhoneHeld o={o} />
              <BehindItem o={o} />
              <OwedItem o={o} />
              <AheadItem o={o} />
            </>
          }
          more={<CellsItem block={o.block ?? []} valueOf={o.screen.view === "board" ? VALUE.cells : undefined} />}
          map={o.run.map === undefined ? null : { tip: { title: "The map", line: MAP_LINE }, here: route(props.model).view === "run", open: () => props.send({ kind: "drawer", open: "map" }) }}
        />
      </>
    );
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
            <BarItem glyph="prize" n={gold} valueOf={VALUE.prize} label={`Prize money ${o.run.gold}`} tip={{ title: `${o.run.gold} prize money`, line: PRIZE_LINE }} />
            <PhoneHeld o={o} />
            <BehindItem o={o} />
            <OwedItem o={o} />
            <AheadItem o={o} />
          </>
        }
        right={
          <>
            <CellsItem block={o.block ?? []} valueOf={o.screen.view === "board" ? VALUE.cells : undefined} />
            <DeckItem o={mine} open={() => props.send({ kind: "drawer", open: "deck" })} />
            {o.run.map !== undefined && <MapButton send={props.send} here={route(props.model).view === "run"} />}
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
function Ways(props: { readonly l: Laid; readonly legal: readonly Legal<Shape>[]; readonly names: readonly string[]; readonly back?: boolean; readonly offered?: number; readonly finish?: ReturnType<typeof finishWords>; readonly next?: CSSProperties }) {
  return (
    <>
      {props.legal.map((l, i) => {
        const r = rectOf(props.l, props.names[i] ?? "");
        if (r === null) return null;
        return (
          <div key={l.key} data-way="" style={{ ...box(r), display: "flex" }}>
            <PlainButton l={l} back={props.back === true && l.action.t === "finishStudy"} many={(props.offered ?? 0) > 1} finish={l.action.t === "finishStudy" ? (props.finish ?? null) : null} {...(props.next === undefined ? {} : { next: props.next })} />
          </div>
        );
      })}
    </>
  );
}

/** The size of a bonus's name on a phone. */
export const BONUS_PX = 13;
/** What of a bonus's plate its words have not: its padding and its edge. */
export const BONUS_REST = 2 * 8 + 2;

/** A bonus's words on a phone: its name on two lines at most over all the plate's width, and under it its mark and one line. Side by side, the name was cut to three letters, or to none. */
function PhoneBonusWords(props: { readonly name: string; readonly says: string }) {
  return (
    <span className="col" style={{ flex: 1, minWidth: 0, gap: 0, textAlign: "left", fontFamily: "var(--font-body)", letterSpacing: "normal", whiteSpace: "normal" }}>
      <span style={{ fontSize: BONUS_PX, fontWeight: 600, lineHeight: 1.1, display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" }}>{props.name}</span>
      <span className="row" style={{ gap: 4, fontSize: 11, lineHeight: 1.15, whiteSpace: "nowrap" }}>
        <Glyph name="liked" size={12} title="Bonus" />
        {props.says}
      </span>
    </span>
  );
}

/** A room's bonus on a phone's reward page: the crowd's thumbs-up, its name and its price, the whole the button that takes it. */
function PhoneBonus(props: { readonly b: BonusOffered; readonly r: Rect }) {
  const tip = useTip(bonusTip(props.b));
  return (
    <div data-region="bonus" style={{ ...box(props.r), display: "flex" }}>
      <ActionButton actionKey={props.b.k} tip={tip} attrs={thingAttr("t:bonus")} style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 6, padding: "0 8px", minHeight: TAP, textTransform: "none", overflow: "hidden" }}>
        {/* "This room's" is left to its tooltip. */}
        <PhoneBonusWords name={props.b.name} says={`For ${props.b.price.replace("this room's ", "")}`} />
      </ActionButton>
    </div>
  );
}

/** The bonus taken, in the place it was offered (views.tsx `BonusDone`). */
function PhoneBonusDone(props: { readonly b: BonusTaken; readonly r: Rect }) {
  const words = takenWords(props.b);
  const tip = useSaid({ title: words.title, line: words.line });
  return (
    <div data-region="bonus" style={{ ...box(props.r), display: "flex" }}>
      <span {...tip} {...thingAttr("t:bonus")} data-bonus-taken="" role="img" aria-label={`${words.title}. ${words.line}`} style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 6, padding: "0 8px", minHeight: TAP, boxSizing: "border-box", border: "var(--stroke-hair) dashed currentColor", borderRadius: "var(--radius)", overflow: "hidden" }}>
        <PhoneBonusWords name={props.b.name} says={props.b.healed === null ? "Taken" : `Healed ${props.b.healed}`} />
      </span>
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
function SheetAct(props: { readonly k: ActionKey | null; readonly reason?: string; /** The machine sells here: no price of it shakes (vending.tsx). */ readonly noSale?: boolean; readonly lacks?: string | null; readonly control: string; readonly moveOn?: string; readonly children: ReactNode; readonly onPressed?: () => void }) {
  return (
    <span {...(props.noSale === true ? { "data-no-sale": "" } : {})} style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "stretch" }}>
      <ActionButton actionKey={props.k} short={props.lacks} {...(props.reason === undefined ? {} : { reason: props.reason })} control={props.control} {...(props.moveOn === undefined ? {} : { moveOn: props.moveOn })} {...(props.onPressed === undefined ? {} : { onPressed: props.onPressed })} style={{ flex: 1, minHeight: TAP, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15 }}>
        {props.children}
      </ActionButton>
    </span>
  );
}

/** The words of a sheet's button that takes a card: TAKE or BUY, and under it what the card does to the bag. */
function SheetTake(props: { readonly words: ReactNode; readonly o: BeastObs; readonly by?: number }) {
  return (
    <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>{props.words}</span>
      <BagInButton o={props.o} by={props.by ?? 1} />
    </span>
  );
}

// ---- the run page -------------------------------------------------------------------------------------------------------

/** What the plan's key says, a tap away on a phone. */
export const KEY_TIP = { title: "Key", line: "What the signs on the plan mean." } as const;

/**
 * The run page on a phone: the row over the plan (the heal just taken; any plain action; the plan's key, a tap away), and the plan across under it, the whole width, on the Site's wall.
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
  const l = phoneRunLayout(size, { bar: barNeedsOf(o, props.dress?.middle !== undefined), rows, perRow, rested: heal !== null, plain: choice.plain.length, note: note !== null });
  const geometry = phonePlanGeometry(rows, l.plan);
  const keyR = rectOf(l, "key")!;
  const noteR = rectOf(l, "note");
  return (
    <PhonePage {...props} region={heal === null ? "run" : "rest"}>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: PHONE.bar, width: size.w, height: size.h - PHONE.bar, isolation: "isolate", pointerEvents: "none" }}>
        <Wall model={props.model} w={size.w} h={LOOK === null ? size.h - PHONE.bar : size.h} radius={0} {...(LOOK === null ? {} : { over: { x: 0, y: PHONE.bar } })} />
      </div>
      {heal !== null && rectOf(l, "rested") !== null && (
        <span role="img" aria-label={`Healed ${heal}`} className="display" style={{ ...box(rectOf(l, "rested")!), ...RESTED_CHIP, boxSizing: "border-box", justifyContent: "center", gap: 6, fontSize: 20 }}>
          <Glyph name="rest" size={26} />
          <span>+{heal}</span>
        </span>
      )}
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
      <PlanAcross map={map} open={open} box={l.plan} geometry={geometry} act={o.run.act} choosing={choice.things.length > 0} walks={walksTo(props.model)} />
    </PhonePage>
  );
}

/** The Rest room on a phone, until he has chosen (rest-room.tsx). */
export function PhoneRest(props: Dressed) {
  const o = pageObs(props.model);
  if (o === null) return null;
  const rest = restOf(props.model, o);
  const at = rectOf(phoneRestLayout(props.box.size, { bar: barNeedsOf(o, props.dress?.middle !== undefined), things: rest.things.map((t) => t.what) }), "offer")!;
  return (
    <PhonePage {...props} region="rest">
      <div style={box(at)}>
        <RestRoom {...rest} w={at.w} h={at.h} form="phone" />
      </div>
    </PhonePage>
  );
}

// ---- the reward ---------------------------------------------------------------------------------------------------------

/**
 * The reward on a phone: the heading over the cards offered (a tap on one opens its sheet with TAKE), or the trophies in
 * their lockers (storeroom.tsx); in the column, what the cells paid, and the way on at its foot.
 */
export function PhoneReward(props: Dressed) {
  const m = props.model;
  const o = pageObs(m);
  const parts = useStood(m, rewardParts(m)), stop = stopNow(m);
  const cards = useRef<HTMLDivElement>(null);
  useCardComes(cards, stop);
  const [sheet, setSheet] = useSheet<number>(m.obs);
  if (o === null)
    return (
      <PhonePage {...props} region="reward">
        {null}
      </PhonePage>
    );
  const head = rewardHeading(o);
  const shut = shutInOf(o);
  const taken = bonusTaken(m);
  const l = phoneRewardLayout(props.box.size, { lockers: parts.trophies, cell: shut.length > 0, more: o.screen.view === "reward" && o.screen.choice.choice === "card" && (o.screen.choice.picks ?? 1) > 1, bonus: parts.bonus.length + (taken === null ? 0 : 1), bar: barNeedsOf(o, props.dress?.middle !== undefined), cards: parts.cards.length, paid: o.paid !== undefined, ways: parts.plain.length, bag: parts.cards.length > 0 && bagMatters(o) ? bagWords(o, 1, true) : null, beside: wonModel(m) !== null });
  const shown = parts.cards.find((c) => c.uid === sheet) ?? null;
  return (
    <PhonePage {...props} region="reward">
      {head !== null && rectOf(l, "heading") !== null && <PhoneHeading glyph={head.glyph} words={head.words} r={rectOf(l, "heading")!} />}
      {rectOf(l, "bag") !== null && <BagLine o={o} by={1} said style={{ ...ON_PICTURE, ...box(rectOf(l, "bag")!), fontSize: 12, lineHeight: `${lineH(12)}px` }} />}
      {o.paid !== undefined && rectOf(l, "paid") !== null && <PhonePaid paid={o.paid} r={rectOf(l, "paid")!} />}
      {parts.trophies.length > 0 && (
        <div style={box(rectOf(l, "offer")!)}>
          <Storeroom things={parts.trophies} stop={stop} sign={lockerSign(o)} label={head?.words ?? ""} w={rectOf(l, "offer")!.w} h={rectOf(l, "offer")!.h} form="phone" />
        </div>
      )}
      {rectOf(l, "cell") !== null && <CardsCell shut={shut} cards={parts.cards.length} w={rectOf(l, "cell")!.w} h={rectOf(l, "cell")!.h} style={{ position: "absolute", left: rectOf(l, "cell")!.x, top: rectOf(l, "cell")!.y }} />}
      {parts.cards.length > 0 && (
        <div ref={cards} data-zone="reward" style={{ ...box(rectOf(l, "offer") ?? { x: 0, y: 0, w: 0, h: 0 }), overflow: l.cardsScroll ? "auto hidden" : "visible" }}>
          {/* Not clipped where the cards stand still: a rarity tag hangs over its card's top. */}
          {parts.cards.map((c, i) => {
            const r = rectOf(l, `card ${i + 1}`);
            const area = rectOf(l, "offer")!;
            const at = r ?? { x: area.x + i * (l.face.w + 6), y: area.y, w: l.face.w, h: l.face.h };
            const still = { ...at, x: at.x - area.x, y: at.y - area.y };
            return (
              <div key={c.uid} style={box(still)}>
                <span aria-hidden="true" style={phoneFrame} />
                <FaceTap card={c.card} uid={c.uid} o={o} r={{ ...still, x: 0, y: 0 }} zone="reward" open={() => setSheet(c.uid)} label={`Read ${faceOf(c.card, c.uid, o).title}`} />
              </div>
            );
          })}
        </div>
      )}
      {taken !== null && rectOf(l, "bonus 1") !== null && <PhoneBonusDone b={taken} r={rectOf(l, "bonus 1")!} />}
      {parts.bonus.map((x, i) => {
        const r = rectOf(l, `bonus ${i + (taken === null ? 1 : 2)}`);
        return r === null ? null : <PhoneBonus key={x.k ?? x.name} b={x} r={r} />;
      })}
      <Ways l={l} legal={parts.plain} names={parts.plain.map((_, i) => `way ${i + 1}`)} offered={parts.trophies.length} next={NEXT_PHONE} />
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
  // One part past the cells is said by its name; more than one, each by its mark, their names a tap away. All the purse
  // gained stands beside them, the largest number there is, as on a desk (end-screen.tsx).
  const parts = paidParts(p);
  const one = parts.length === 1;
  const all = (field: string, pay: number) => (
    <span style={{ flex: "none", color: CHALK, fontSize: parts.length > 2 ? 17 : 22, lineHeight: 1 }}>
      +<span data-value-of={field}>{pay}</span>
    </span>
  );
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
      {n > 0 && <span>=</span>}
      {parts.length === 0 ? all(VALUE.paid, p.pay) : <span data-value-of={VALUE.paid}>{p.pay}</span>}
    </>
  );
  const row = { display: "flex", alignItems: "center", justifyContent: "center", gap: short ? 3 : 5 } as const;
  return (
    <div {...tip} data-paid="" role="img" aria-label={paidTitle(p)} className="display" style={{ ...box(props.r), ...SLAB, ...row, ...(parts.length === 0 ? {} : { gap: 6 }), fontSize: 13, whiteSpace: "nowrap", overflow: "hidden" }}>
      {parts.length === 0 ? (
        cells
      ) : (
        <>
          <span style={{ display: "grid", justifyItems: "end", minWidth: 0, lineHeight: "18px" }}>
          <span style={row}>{cells}</span>
          <span style={{ ...row, gap: one ? 4 : 3, maxWidth: "100%" }}>
            {parts.map((x) => (
              <span key={x.field} {...x.attrs} style={{ display: "inline-flex", alignItems: "center", gap: one ? 4 : 1, minWidth: 0 }}>
                {one ? <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{x.short}</span> : <Glyph name={x.glyph} size={13} />}
                <span>
                  {x.n < 0 ? "−" : one ? "+" : ""}
                  <span data-value-of={x.field}>{Math.abs(x.n)}</span>
                </span>
              </span>
            ))}
          </span>
          </span>
          {all(VALUE.paidAll, paidAll(p))}
        </>
      )}
    </div>
  );
}

/** A line of the story (views.tsx `StoryLine`), at 13 px or 12; it scrolls where it is longer. */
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

// ---- the Shop -------------------------------------------------------------------------------------------------------------

/**
 * The Shop on a phone: the machine across the page, its trays in their hatches (a tap raises one's two things whole, with
 * BUY), TAKE A CARD OUT in its chute (which opens his deck over the page), and LEAVE under it.
 */
export function PhoneShop(props: Dressed) {
  const m = props.model;
  const o = pageObs(m);
  const { parts, stop } = useShopParts(m);
  const [sheet, setSheet] = useSheet<string>(m.obs);
  const [gone, setGone] = useState<Gone | null>(null);
  if (o === null || o.screen.view !== "fence")
    return (
      <PhonePage {...props} region="fence">
        {null}
      </PhonePage>
    );
  const f = o.screen;
  const n = parts.trays.length;
  const l = phoneShopLayout(props.box.size, { bar: barNeedsOf(o, props.dress?.middle !== undefined), trays: n });
  // A tray bought takes its sheet with it.
  const shown = stop !== null ? null : (parts.trays.find((t) => t.id === sheet && !t.sold) ?? null);
  const offer = takeOutOffer(f, parts, o.run.gold);
  const opened = m.removing === true && offer === "open";
  const room = { x: 0, y: PHONE.bar, w: props.box.size.w, h: props.box.size.h - PHONE.bar };
  const at = rectOf(l, "machine")!;
  const inside = machineInside(at.w, at.h, n);
  const chute = { x: 0, y: 0, w: inside.chute.w, h: inside.chute.h };
  return (
    <PhonePage {...props} region="fence">
      {/* His deck over the page puts it out of reach, as on the desk. */}
      <div inert={opened} style={{ display: "contents" }}>
        <div style={box(at)}>
          <Machine
            w={at.w}
            h={at.h}
            n={n}
            lamps={parts.trays.map(lampOver)}
            shut={f.removalUsed}
            does={machineDoes(stop, parts.trays, gone?.card ?? null)}
            slot={<PurseAt model={m} size={Math.min(15, inside.slot.h * 0.6)} />}
            chute={
              f.removalUsed ? (
                <span data-taken-out="" className="display" style={{ ...box(chute), display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: PALETTE.paper, fontSize: 13, textAlign: "center" }}>
                  <Words text={takenOutWords(gone?.name ?? null)} />
                </span>
              ) : (
                <TakeOutOpen r={chute} n={f.removalPrice} offer={offer} gold={o.run.gold} open={() => props.send({ kind: "local", msg: OPEN_TAKE_OUT })} />
              )
            }
          >
            <div data-zone="shop" style={{ position: "absolute", inset: 0 }}>
              {parts.trays.map((t, i) => {
                const r = inside.hatches[i]!;
                return <TrayTap key={t.id} t={t} o={o} r={{ ...r, x: r.x - inside.window.x, y: r.y - inside.window.y }} thing={l.thing} open={() => setSheet(t.id)} />;
              })}
            </div>
          </Machine>
        </div>
        <PhoneHeading glyph="shop" words={SHOP_HEADING} r={rectOf(l, "heading")!} />
        <BagLine o={o} by={0} style={{ ...box(rectOf(l, "bag")!), fontSize: 12, lineHeight: `${lineH(12)}px` }} />
        <Ways l={l} legal={parts.plain} names={parts.plain.map(() => "leave")} />
        {shown !== null && <TraySheet key={shown.id} t={shown} o={o} room={room} close={() => setSheet(null)} />}
      </div>
      {opened && <TakeOutDeck o={o} parts={parts} top={PHONE.bar} send={props.send} onTaken={setGone} />}
    </PhonePage>
  );
}

/** A tray in its hatch: its two things small, by picture and name, its tag under them; a tap raises them whole. */
function TrayTap(props: { readonly t: Tray; readonly o: BeastObs; readonly r: Rect; readonly thing: { readonly w: number; readonly h: number }; readonly open: () => void }) {
  const { t, r, thing } = props;
  const name = trayName(t);
  const tip = useSaid({ title: name, line: `Both for ${t.price} prize money. Click it to read them whole.` });
  const soldTip = useTip({ title: `${name}: sold`, line: "You bought the tray. Both are yours now." });
  if (t.sold)
    return (
      <span {...soldTip} data-sold="" role="img" aria-label={`${name}: sold`} style={box(r)} />
    );
  const off = t.k === null;
  return (
    <UiButton control={`tray-${t.id}`} label={`${name}, for ${t.price}`} tip={tip} attrs={{ "data-tray": t.id, "data-in-hatch": "", ...(off ? { "data-short": "" } : {}), ...t.things.reduce((a, x) => (x.on === "trophy" ? { ...a, ...trophyThing(x.relic) } : a), {}) }} onClick={props.open} style={{ ...box(r), padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
      <span style={{ position: "absolute", left: 0, right: 0, top: TRAY.pad, display: "flex", justifyContent: "center", gap: TRAY.gap, pointerEvents: "none", ...(off ? SHORT : {}) }}>
        {t.things.map((x) => (
          <span key={thingName(x)} data-moved={x.on} style={{ display: "block" }}>
            <MiniThing t={x} o={props.o} w={thing.w} h={thing.h} />
          </span>
        ))}
      </span>
      <span data-tag="" style={{ position: "absolute", left: "50%", bottom: 2, transform: "translateX(-50%)", display: "inline-flex", alignItems: "center", height: TRAY.tag, padding: "0 8px", boxSizing: "border-box", borderRadius: 9, background: PALETTE.paper, color: PALETTE.ink, border: `1.5px ${off ? "dashed" : "solid"} ${PALETTE.ink}`, whiteSpace: "nowrap", fontSize: 12 }}>
        <Price n={t.price} full={t.full} />
      </span>
    </UiButton>
  );
}

/** A tray raised over the hatch: its two things whole, side by side, and BUY, which buys both. A tap on a card reads it, made better too; a trophy has its way to the wiki. */
function TraySheet(props: { readonly t: Tray; readonly o: BeastObs; readonly room: Rect; readonly close: () => void }) {
  const { t, o, room } = props;
  const [read, setRead] = useState<number | null>(null);
  const s = phoneTraySheet(room, t.things.length);
  const rel = (r: Rect): Rect => ({ ...r, x: r.x - room.x, y: r.y - room.y });
  const card = t.things.flatMap((x) => (x.on === "card" && x.uid === read ? [x] : []))[0] ?? null;
  const trophy = t.things.flatMap((x) => (x.on === "trophy" ? [x] : []))[0] ?? null;
  const page = trophy === null ? null : trophyPage(trophy.relic);
  const pageTip = useTip({ title: `${trophy?.name ?? ""}: wiki`, line: "" });
  if (card !== null) return <PhoneSheet room={room} card={card.card} uid={card.uid} o={o} close={() => setRead(null)} />;
  return (
    <div data-region="sheet" data-sheet-of={t.id} role="dialog" aria-label={trayName(t)} onClick={(e) => e.target === e.currentTarget && props.close()} style={{ ...box(room), zIndex: "calc(var(--z-dialog) + 1)", background: "color-mix(in srgb, var(--ground) 94%, transparent)", color: "var(--paper)" }}>
      {t.things.map((x, i) => {
        const r = rel(s.faces[i]!);
        return x.on === "trophy" ? (
          <span key={x.relic} style={box(r)}>
            <TrophyFace t={x} w={r.w} h={r.h} />
          </span>
        ) : (
          <span key={x.uid} style={box(r)} data-tray-card={x.uid} role="button" aria-label={`Read ${thingName(x)}`} onClick={() => setRead(x.uid)}>
            <Card face={faceOf(x.card, x.uid, o)} w={r.w} h={r.h} zone="sheet" tips={false} />
          </span>
        );
      })}
      {page !== null && trophy !== null && (
        <div style={{ ...box({ ...rel(s.act), y: rel(s.act).y - TAP - 8, h: TAP }), display: "flex" }}>
          <UiButton control="sheet-wiki" label={`${trophy.name}: wiki`} tip={pageTip} attrs={trophyThing(trophy.relic)} onClick={() => (props.close(), openWiki(page))} style={{ flex: 1, minHeight: TAP, fontSize: 15 }}>
            {TO_WIKI}
          </UiButton>
        </div>
      )}
      <div data-sheet-act="" style={{ ...box(rel(s.act)), display: "flex", alignItems: "stretch" }}>
        <SheetAct k={t.k} reason={notNow(t.sold, t.price, o.run.gold)} noSale lacks={t.sold ? null : shortOf(t.price, o.run.gold)} control={`buy-${t.id}`} moveOn="card">
          <SheetTake words={<>BUY <Price n={t.price} full={t.full} /></>} o={o} by={trayCards(t)} />
        </SheetAct>
      </div>
      <button type="button" data-control="sheet-close" aria-label="Close" onClick={props.close} style={{ ...box(rel(s.close)), minWidth: TAP, minHeight: TAP, padding: 0, fontSize: 22 }}>
        ×
      </button>
    </div>
  );
}

/** TAKE A CARD OUT in the chute: it opens his deck over the page to pick from, and its price. Shut, it says why. */
function TakeOutOpen(props: { readonly r: Rect; readonly n: number; readonly offer: TakeOutState; readonly gold: number; readonly open: () => void }) {
  const tip = useTip(takeOutOfferTip(props.offer, props.n, props.gold));
  return (
    <span data-no-sale="" {...(props.offer === "open" ? {} : { ...tip, "data-not-now": "" })} style={box(props.r)}>
      <UiButton control={TAKE_OUT.open} label={`Take a card out, for ${props.n}`} tip={tip} disabled={props.offer !== "open"} attrs={whyNot(props.offer === "short" ? shortOf(props.n, props.gold) : null)} onClick={props.open} style={{ width: props.r.w, height: props.r.h, boxSizing: "border-box", display: "grid", placeItems: "center", padding: "0 4px", border: "none", background: "transparent", color: PALETTE.paper, minHeight: TAP, textTransform: "none", ...(props.offer === "open" ? {} : { opacity: 0.6 }) }}>
        <span className="display" style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "2px 6px", fontSize: 13 }}>
          Take a card out
          <Price n={props.n} />
        </span>
      </UiButton>
    </span>
  );
}

/** A tab's look: a card's paper, its name over its numbers. */
const TAB: CSSProperties = { boxSizing: "border-box", padding: "4px 6px", minHeight: 0, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "stretch", textAlign: "left", textTransform: "none", background: "var(--card, var(--paper))", color: "var(--on-card, var(--ink))", borderRadius: 6 };

/** A card's tab inside, `w` px wide with its sides: its name, then its marks. */
/** `better`: the card is drawn as it would be made better, so its numbers say what is new. */
function TabBody(props: { readonly face: ReturnType<typeof faceOf>; readonly card: CardFaceView; readonly o: Observation | null; readonly w: number; readonly better?: boolean }) {
  return (
    <>
      <span className="display" style={{ fontSize: 12, lineHeight: `${lineH(12)}px`, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
        {props.face.title}
      </span>
      <TabMarks numbers={(props.better === true ? raisedNumbers : cardNumbers)(props.o, props.card)} w={props.w - 2 * (6 + 1)} most={3} />
    </>
  );
}

// ---- Ruth's page --------------------------------------------------------------------------------------------------------

/**
 * Ruth's page on a phone: the heading, the cards she can make better with their words, equal ones once (a tap opens the card
 * as it is with the card made better beside it, and MAKE BETTER), and in the column his own reading while she is held and
 * the ways on.
 */
export function PhoneStudy(props: Dressed) {
  const m = props.model;
  const o = pageObs(m);
  const parts = useStood(m, studyParts(m)), stop = stopNow(m);
  const places = useStudyPlaces(parts.cards, o);
  const [sheet, setSheet] = useSheet<number>(m.obs);
  if (o === null || o.screen.view !== "study")
    return (
      <PhonePage {...props} region="study">
        {null}
      </PhonePage>
    );
  const work = workOf(o);
  const held = ruthHeld(o) && work === "upgrade";
  const cards = stacked(places).map((c) => {
    const card = o.run.deck.find((x) => x.uid === c.uid) ?? c.card;
    return { c, card, face: faceOf(card, c.uid, o) };
  });
  const l = phoneStudyLayout(props.box.size, { bar: barNeedsOf(o, props.dress?.middle !== undefined), cards: cards.map((x) => x.face), reading: held, ways: parts.plain.length });
  const area = rectOf(l, "cards")!;
  const shown = parts.cards.find((c) => c.uid === sheet) ?? null;
  const now = shown === null ? null : (o.run.deck.find((c) => c.uid === shown.uid) ?? null);
  return (
    <PhonePage {...props} region="study">
      <PhoneHeading glyph={PAGE_WORK[work].glyph} words={studyHeading(studyLeft(o), studyAll(o), work)} r={rectOf(l, "heading")!} />
      {held && rectOf(l, "reading") !== null && (
        <div style={{ ...box(rectOf(l, "reading")!), display: "flex" }}>
          <Reading w={rectOf(l, "reading")!.w} h={rectOf(l, "reading")!.h} n={studyAll(o)} />
        </div>
      )}
      <div data-zone="study" style={{ ...box(area), overflowY: "auto", overflowX: "hidden" }}>
        <div style={{ position: "relative", height: l.tall }}>
          {cards.map(({ c, card, face }, i) =>
            c.made ? <MadeTab key={c.key} c={c} face={face} r={l.tabs[i]!} /> : <StudyTab key={c.key} c={c} face={face} r={l.tabs[i]!} says={work === "remove" ? (keptWhy(card, c.k, true) ?? PAGE_WORK[work].press) : PAGE_WORK[work].press} off={c.k === null} open={() => setSheet(c.uid)} />,
          )}
        </div>
      </div>
      <Ways l={l} legal={parts.plain} names={parts.plain.map((_, i) => `way ${i + 1}`)} back={o.screen.back === true} finish={finishWords(studyLeft(o), studyAll(o), work)} />
      <InHerHands stop={stop} o={o} better={betterOf(stop, parts.cards)} {...onHerTable(props.box.size)} />
      {shown !== null && (
        <PhoneSheet
          room={{ x: 0, y: PHONE.bar, w: props.box.size.w, h: props.box.size.h - PHONE.bar }}
          card={now ?? shown.card}
          uid={shown.uid}
          o={o}
          close={() => setSheet(null)}
          act={
            <SheetAct k={shown.k} {...(shown.k === null && work === "remove" ? { reason: keptWhy(shown.card, null, true) ?? "" } : {})} control={`better-${shown.uid}`}>
              {PAGE_WORK[work].act}
            </SheetAct>
          }
        />
      )}
    </PhonePage>
  );
}

/** A card of a list with its words, inside: its name, how many he holds of it, and what it says, whole (pages.tsx `saidTabs`). */
function SaidBody(props: { readonly face: Pick<CardFace, "title" | "text">; readonly n: number }) {
  return (
    <>
      <span className="display" style={{ display: "flex", justifyContent: "space-between", gap: 6, fontSize: SAID_TAB.name, lineHeight: `${lineH(SAID_TAB.name)}px` }}>
        <span>{props.face.title}</span>
        {props.n > 1 && <span data-copies-chip={props.n}>×{props.n}</span>}
      </span>
      <span data-words="rules" style={{ fontSize: SAID_TAB.words, lineHeight: `${lineH(SAID_TAB.words)}px` }}>
        <RulesText text={props.face.text} size={SAID_TAB.words} tips={false} />
      </span>
    </>
  );
}
/** Read as it is drawn: the pages and this file read each other, and which is whole first depends on who asks (dress.test.tsx asks the other way round). */
const said = (): CSSProperties => ({ ...TAB, justifyContent: "flex-start", padding: `4px ${SAID_TAB.side}px` });

/** The same as a list of the shell's draws it, in its column's width. */
export function SaidTab(props: { readonly face: Pick<CardFace, "title" | "text">; readonly n: number; readonly selected: boolean }) {
  return (
    <span style={{ ...SAID, height: "100%", minHeight: TAP, border: "var(--stroke) solid var(--card-frame)", ...(props.selected ? { outline: "var(--stroke) solid var(--focus)", outlineOffset: 0 } : {}) }}>
      <SaidBody face={props.face} n={props.n} />
    </span>
  );
}

/** Cards she has made better on this visit, in their place (views.tsx `studyPlaces`): as the deck holds them now, marked. */
function MadeTab(props: { readonly c: Stack; readonly face: ReturnType<typeof faceOf>; readonly r: Rect }) {
  const tip = useSaid(madeTip(props.face));
  return (
    <span {...tip} {...studyPlace(props.c.uid)} role="img" aria-label={madeTip(props.face).title} style={box(props.r)}>
      <span style={{ ...said(), width: "100%", height: "100%", opacity: 0.6 }}>
        <SaidBody face={props.face} n={props.c.n} />
      </span>
      <MadeMark h={20} style={{ left: "auto", right: 40, top: 2, transform: "none" }} />
    </span>
  );
}

/** How large a card stands on a phone while Ruth works on it, and where: over the middle of the page, for its tab is too small for it. */
const onHerTable = (size: { readonly w: number; readonly h: number }) => {
  const h = Math.min(290, size.h - PHONE.bar - 40);
  return { w: Math.round(h / ASPECT), h, lifts: { x: size.w / 2, y: PHONE.bar + (size.h - PHONE.bar) / 2 + 8 } };
};

/** A card on Ruth's page: a tap, or a hold, opens it as it is with the card made better beside it. */
function StudyTab(props: { readonly c: Stack; readonly face: ReturnType<typeof faceOf>; readonly r: Rect; readonly says: string; readonly off: boolean; readonly open: () => void }) {
  const { c, face } = props;
  const tip = useSaid({ title: face.title, line: `${face.text} ${props.says}` });
  const open = useRef(props.open);
  useLayoutEffect(() => void (open.current = props.open));
  const [hold] = useState(() => holdOpens(() => window, () => open.current()));
  useEffect(() => hold.stop, [hold]);
  return (
    <span onPointerDown={hold.down} style={{ display: "contents" }}>
      <UiButton control={`study-${face.title}`} label={`Read ${face.title}`} tip={tip} attrs={{ ...studyPlace(c.uid), ...(c.n > 1 ? { "data-study-more": "" } : {}) }} onClick={props.open} style={{ ...box(props.r), ...said(), ...(props.off ? SHORT : {}) }}>
        <SaidBody face={face} n={c.n} />
        {c.done > 0 && <MadeMark h={20} style={{ left: "auto", right: 40, top: 2, transform: "none" }} />}
      </UiButton>
    </span>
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
  const fight = forThisFight(props.o, props.card.uid);
  const tip = useSaid({ title: face.title, line: `${face.text}${fight === null ? "" : ` ${fight.line}`}${better}` }, { acts: false });
  return (
    <span {...tip} role="img" aria-label={face.title} data-card-uid={props.card.uid} data-copies={props.n} style={{ ...box(props.r), ...TAB, display: "flex" }}>
      <TabBody face={face} card={props.shown && raised !== null ? { ...props.card, tier: props.card.tier + 1 } : props.card} o={props.o} w={props.r.w - (props.n > 1 ? 18 : 0)} better={props.shown && raised !== null} />
      {fight !== null && <ThisFight tag={fight.tag} style={{ position: "absolute", right: 3, top: -8 }} />}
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
  const now = (c: { readonly uid: number }): string | undefined => forThisFight(o, c.uid)?.line;
  const groups = deckGroups(pileCards(m, props.pile), now);
  const out = props.pile === "discard" ? deckGroups(presentedHand(m)?.out ?? [], now) : [];
  const used = props.pile === "discard" ? deckGroups(usedCards(m), now) : [];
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

/** What his block's side of a phone's ending has: its width beside a contract, the card's most height, and the air round both. */
export const PHONE_BLOCK = { w: BLOCK_W + 40, h: 190, pad: 8 } as const;

/** The least a contract lies wide on a phone's lost ending, its lines whole; what stands beside it on the picture has the rest (views.tsx `Ending`). */
export const PHONE_CONTRACT_W = 172;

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
 * As narrow as the desk's: 40 px wider, it lay over his eye behind the lost run's bars (2026-12-23).
 */
export function PhonePinnedBlock(props: { readonly block: BeastObs["block"]; /** How tall the card may be. */ readonly h: number; readonly lit: Lit }) {
  const tip = useTip(listedWords(LOCKED_UP, blockRows(props.block, props.h), "ending-block"), { acts: false });
  return (
    <div {...tip} role="img" aria-label={LOCKED_UP.title} data-region="ending-block" data-block-read="" style={{ position: "absolute", right: PHONE_BLOCK.pad, top: PHONE_BLOCK.pad, width: BLOCK_W }}>
      <div style={{ pointerEvents: "none" }}>
        <BlockCard block={props.block} w={BLOCK_W} h={props.h} lit={props.lit} />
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
export { leaveTip };
