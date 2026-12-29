// The card reward and the relic choice (SPEC §7.3), read by eye (screen R4,
// 2026-12-05): the receipt of the case just closed (its stamp and name, the
// heal and the gold as symbols and numbers, a relic it paid), then the offers.
// Each card is the button that takes it, at reading size; pointing at one adds
// its symbols to the deck strip as ghosts; SKIP takes none. A relic choice
// lays out its one, two or three relics (a boss offers three; the retuning
// run's elites, two), each the button that takes it; LEAVE stands where
// SKIP does and takes none (`leaveRelic`). The old screen headed "TAKE ONE CARD FOR THE DECK, OR
// SKIP." and a note under it said it again: 33 to 55 words (screen look 3).
// BUILD-WORDS W6 (2026-12-09): no heading over the cards; an elite's or a boss's
// portrait heads the receipt and says whose take they are.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import type { ActNo, Action, CardFaceView, Content, OfferedFaceView, Observation, PartView, RelicId, ThingView } from "@yard/core";
import { exhibitSaid, fightHeal, goldBounds, relicsOffered, thingSaid, wordsOf } from "@yard/core";
import { partLine, rewardMarks } from "../encounter/band.ts";
import { sound } from "../audio/door.ts";
import { leaves } from "../shared/app/air.ts";
import { paced } from "../shared/app/pace.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import type { CaseReceipt } from "../shared/session/receipt.ts";
import { useFrameNow } from "../shared/layout/phone.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { useFontsIn } from "../shared/ui/fonts.ts";
import { Art } from "../shared/ui/Art.tsx";
import { ClosedStamp } from "../shared/ui/ClosedStamp.tsx";
import { closedAt } from "../shared/layout/closed.ts";
import { receiptHead } from "../shared/assets/next.ts";
import { Portrait } from "../shared/ui/Face.tsx";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import { cardName, cardWords } from "../shared/ui/card/words.ts";
import { newOn } from "../shared/wiki/pages.ts";
import { useTerms } from "../shared/wiki/terms.ts";
import { RelicEmblem, RelicTile } from "../shared/ui/RelicTile.tsx";
import type { PieceLook } from "../shared/ui/Piece.tsx";
import { PieceMark, findLook } from "../shared/ui/Piece.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import type { SymbolName } from "../shared/theme/symbols.ts";
import { grantMark, words } from "../shared/theme/symbols.ts";
import { useTip } from "../shared/ui/Tip.tsx";
import { undoPlace } from "../shared/ui/Undo.tsx";
import { Words } from "../shared/ui/Words.tsx";
import { skin } from "../shared/theme/skin.ts";
import { stageReach } from "../stage/reach.ts";
import { DeckStrip, Fact, OFFER_K, RunScreen, faceScaleAt, usualLine, useRoom } from "./parts.tsx";
import type { Frame, Size } from "../shared/layout/screens.ts";
import { WIDE } from "../shared/layout/screens.ts";
import { hisPlaces } from "../shared/layout/his.ts";
import { Clip, favorTip } from "../shared/ui/His.tsx";
import FILE from "../shared/ui/his/file.webp";
import { RUN_PHONE, phoneRewardFaceScale, phoneRewardOverflows, phoneTextFloor } from "../shared/layout/run-phone.ts";
import { caseNamed } from "./Calendar.tsx";
import { Draft } from "./Draft.tsx";
import { signOf } from "./hub/Exchange.tsx";
import { FoundList } from "./FoundList.tsx";
import { InDeck } from "./InDeck.tsx";
import { LeadCard } from "./LeadCard.tsx";
import { KEEPSAKES_APART, TurnUp } from "./TurnUp.tsx";

/** The portrait at the head of a case's receipt, by the case's name: an elite's or a boss's (the story's `head`), or null. */
function useReceiptHead(caseName: string): string | null {
  const store = useStore();
  const id = caseNamed(store.game.content, caseName);
  return id === null ? null : receiptHead(id);
}

/** The exhibits among the flags a fight wrote: each flag the content gives a name (the words table's), with its meaning. */
function useExhibits(flags: readonly string[]): readonly { readonly id: string; readonly name: string; readonly meaning: string }[] {
  const content = useStore().game.content;
  return flags.flatMap((id) => {
    const def = content.flags[id as keyof typeof content.flags];
    return def?.name === undefined ? [] : [{ id, name: def.name, meaning: def.meaning }];
  });
}

/** How the case ended, never when (screen look 1, defect 8; the owner: "I don't want a timer"). */
const endedAs = (r: CaseReceipt): string => (r.way === "unpaid" ? "EMPTY-HANDED" : "CASE CLOSED");

/** How long the stamp takes from the fight's file to the receipt's head, in ms at Normal, and how far the paper gives under it. */
const STAMP = { fly: 240, give: 60, down: 4 } as const;

/**
 * The stamp the fight left on its file (ui/ClosedStamp.tsx) goes to the receipt's head and lands there, on the receipt's own.
 * Whoever went out of the room before it closed was seen nowhere as it healed him: his leaf counts that as the stamp lands.
 */
function StampComes(props: { readonly size: Size; readonly text: string; readonly heal: number }) {
  const store = useStore();
  const at = closedAt(props.size).stamp;
  const el = useRef<HTMLDivElement>(null);
  const [down, setDown] = useState(() => paced(1) === 0);
  useLayoutEffect(() => {
    const paper = el.current?.parentElement?.querySelector<HTMLElement>(".reward-receipt") ?? null;
    const head = paper?.querySelector<HTMLElement>(".stamp-big") ?? null;
    if (el.current === null || paper === null || head === null) return setDown(true);
    // Where the receipt will lie, not where it still slides.
    paper.style.animation = "none";
    const page = el.current.getBoundingClientRect();
    const zoom = page.width / el.current.offsetWidth || 1;
    const to = head.getBoundingClientRect();
    paper.style.animation = "";
    head.style.visibility = "hidden";
    const x = (to.left + to.width / 2 - page.left) / zoom - at.x;
    const y = (to.top + to.height / 2 - page.top) / zoom - at.y;
    const small = (parseFloat(getComputedStyle(head).fontSize) * (Number(head.parentElement?.style.zoom) || 1)) / at.letters;
    const goes = el.current.animate([{ translate: "0 0", scale: "1", rotate: "0deg" }, { translate: `${x}px ${y}px`, scale: String(small), rotate: `${STAMP_TURN - at.turn}deg` }], { duration: paced(STAMP.fly), easing: "cubic-bezier(0.4, 0, 0.9, 0.7)", fill: "forwards" });
    const healed = props.heal > 0 && (stageReach(store).get()?.foot("augie") ?? null) !== null ? leaves("heart", props.heal) : null;
    const lands = () => {
      head.style.visibility = "";
      setDown(true);
      healed?.();
    };
    goes.finished.then(() => {
      lands();
      sound("stamp");
      if (healed !== null) sound("heal");
      paper.animate([{ translate: "0 0" }, { translate: `0 ${STAMP.down}px` }, { translate: "0 0" }], { duration: paced(STAMP.give) });
    }, lands);
    return () => goes.cancel();
  }, []);
  if (down) return null;
  return (
    <div ref={el} aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none", transformOrigin: `${at.x}px ${at.y}px` }}>
      <ClosedStamp at={at} text={props.text} />
    </div>
  );
}

/** The turn of the receipt's own stamp, in degrees (style.ts `.stamp-big`). */
const STAMP_TURN = -4;

/** The smallest the receipt is drawn where it lies along the file's upper edge. */
const EDGE_LEAST = 0.6;

/**
 * The receipt's size where it lies along the file's upper edge, beside the tabs: whole, or as much smaller as it has to be
 * to end before them. Regression (2026-12-24): on the smallest phone what an optional step paid lay under the first tab.
 */
function useBeforeTabs(): RefObject<HTMLDivElement | null> {
  const receipt = useRef<HTMLDivElement>(null);
  useFrameNow();
  useFontsIn();
  useLayoutEffect(() => {
    const el = receipt.current;
    if (el === null || el.closest('[data-sheet="edge"]') === null) return;
    el.style.zoom = "1";
    const tabs = document.querySelector('[data-region="corner"]')?.getBoundingClientRect();
    const last = el.lastElementChild?.getBoundingClientRect();
    if (tabs === undefined || last === undefined || last.right + 8 <= tabs.left || last.top >= tabs.bottom) return;
    const from = el.getBoundingClientRect().left;
    el.style.zoom = String(Math.max(EDGE_LEAST, (tabs.left - 8 - from) / (last.right - from)));
  });
  return receipt;
}

export function Receipt(props: { readonly r: CaseReceipt; readonly act: ActNo; /** The place it happened in, painted: the picture on the file's sheet. */ readonly place?: string | undefined; /** The cards on offer are the optional step's. */ readonly beside?: boolean; readonly relics: readonly { readonly relic: string; readonly name: string; readonly text: string }[] }) {
  const r = props.r;
  const { game } = useStore();
  const head = useReceiptHead(r.caseName);
  const exhibits = useExhibits(r.flags ?? []);
  const favors = game.content.favors ?? {};
  const rack = useSnap().obs?.run.favors ?? [];
  const edge = useBeforeTabs();
  return (
    <div ref={edge} data-region="receipt" className="receipt">
      {props.place !== undefined && (
        <span className="receipt-place" aria-hidden="true">
          <Art assetKey={props.place} act={props.act} fit="cover" />
        </span>
      )}
      {head !== null && (
        <span className="receipt-head" data-receipt-head={head} aria-hidden="true">
          <Portrait art={head} act={props.act} />
        </span>
      )}
      <span className="stamp-big" data-way={r.way}>
        {endedAs(r)}
      </span>
      <div className="display receipt-case" style={{ fontSize: "var(--fs-xl)", lineHeight: 1.05 }}>
        {r.caseName}
      </div>
      {r.findings !== undefined && <FoundList findings={r.findings} />}
      <PaidFacts r={r} act={props.act} beside={props.beside === true} />
      {/* The case's find on a line of its own (beside the heal, the gold and an optional step's pay it ran past the
          receipt's edge, Her Mark 4c's look). */}
      {r.find !== undefined && (
        <div className="receipt-find-row">
          <FindPaid find={r.find} act={props.act} />
        </div>
      )}
      {r.grudges !== undefined && (
        <div className="receipt-find-row">
          <Fact sym="fist" n={r.grudges} tip={{ title: `${r.grudges} ${r.grudges === 1 ? "case" : "cases"} closed with your fists`, line: "Somebody's brother keeps count." }} data={{ grudges: r.grudges }} />
        </div>
      )}
      {(exhibits.length > 0 || r.favors !== undefined) && (
        <div className="receipt-exhibits">
          {(r.favors ?? []).map((f) => (
            <Fact key={f} sym="owed" tip={rack.some((x) => x.favor === f) ? favorTip(rack.find((x) => x.favor === f)!) : { page: "t:favor", title: `${favors[f]?.name ?? "Somebody"} owes you one`, line: "" }} data={{ "receipt-favor": f }}>
              <span className="receipt-exhibit-name">{favors[f]?.name ?? "Somebody"}</span>
            </Fact>
          ))}
          {exhibits.map((f) => (
            <Fact key={f.id} sym="casebook" tip={{ title: f.name, line: f.meaning, story: true }} data={{ "receipt-exhibit": f.id }}>
              <span className="receipt-exhibit-name">{f.name}</span>
            </Fact>
          ))}
        </div>
      )}
      {r.relics.map((id) => {
        const rel = props.relics.find((x) => x.relic === id);
        return rel === undefined ? null : <RelicTile key={id} relic={id} name={rel.name} text={rel.text} act={props.act} />;
      })}
    </div>
  );
}

/** Whose gift it is, in the receipt's place, when somebody at the office gives it and no case paid. */
function Giver(props: { readonly from: { readonly name: string; readonly by: string; readonly asked?: string }; readonly act: number }) {
  const asked = useStore().game.content.informant?.words.find((w) => w.id === props.from.asked);
  return (
    <div data-region="receipt" className="receipt">
      <span className="receipt-head" aria-hidden="true">
        <Portrait art={props.from.by} act={props.act} />
      </span>
      <div className="display" style={{ fontSize: "var(--fs-xl)", lineHeight: 1.05 }}>
        {props.from.name}
      </div>
      {asked !== undefined && (
        <div className="display giver-asked" data-asked={asked.id}>
          <Sym name={signOf(asked.id)} size={30} />
          {asked.word}
        </div>
      )}
    </div>
  );
}

/**
 * The case's find (rules 190, 191; Her Mark 4c, K4): the piece it put in the kit, and the one that went out for it struck
 * through; or the find the kit did not take, struck through, and the gold it paid instead. Names under the pointer.
 */
function FindPaid(props: { readonly find: NonNullable<CaseReceipt["find"]>; readonly act: number }) {
  const f = props.find;
  if ("took" in f && f.took.kind === "book") {
    // The book goes in as page one's picture at reading size (BUILD-WORDS 3, C8: "the book's find is page one's picture,
    // with no words"): a book, a bell, a candle, a mouth, a door, the only telling of what the kit is for. At 44 px it
    // was never read (the Her Mark 4c look, finding 4); the run bar's slot keeps it small after.
    return (
      <span className="receipt-find receipt-page" data-receipt-find="book" data-find="in">
        <PieceMark piece={pieceLook(f.took)} size={PAGE_ONE.w} act={props.act} data={{ "find-took": "book", "page-one": "true" }} style={{ width: `var(--page-one, ${PAGE_ONE.w}px)`, height: "auto", maxWidth: "100%", aspectRatio: `${PAGE_ONE.w} / ${PAGE_ONE.h}` }} />
      </span>
    );
  }
  if ("took" in f) {
    return (
      <span className="receipt-find" data-receipt-find={f.took.kind} data-find="in">
        <PieceMark piece={pieceLook(f.took)} size={44} act={props.act} data={{ "find-took": f.took.kind }} />
        {f.replaced !== null && <PieceMark piece={pieceLook(f.replaced)} size={30} act={props.act} crossed data={{ "find-replaced": f.replaced.kind }} />}
      </span>
    );
  }
  return (
    <span className="receipt-find" data-receipt-find={f.refused.kind} data-find="refused">
      <PieceMark piece={findLook(f.refused)} size={34} act={props.act} crossed data={{ "find-refused": f.refused.kind }} />
      <Fact sym="coin" n={`+${f.gold}`} tip={{ page: "t:gold", title: `$${f.gold}`, line: "" }} data={{ "refused-gold": f.gold }} />
    </span>
  );
}

/** Page one on the receipt: the painting's shape (piece.page_one, 923 x 500), 220 px wide, never wider than the receipt; on a phone's receipt, a strip over the cards, as high as the strip (style.ts). */
const PAGE_ONE = { w: 220, h: 119 } as const;

/** A kit piece's look: its picture, else its kind's. */
const pieceLook = (p: { readonly kind: PieceLook["kind"]; readonly name: string; readonly picture?: string | undefined }): PieceLook => ({ kind: p.kind, name: p.name, picture: p.picture ?? `piece/${p.kind}` });

/** What the case gave on the spot: his health, the money, the optional step's. On its receipt, and at the head of a page where he picks the work it paid besides (PaidWork.tsx). */
export function PaidFacts(props: { readonly r: CaseReceipt; readonly act: ActNo; readonly beside?: boolean }) {
  const { r } = props;
  const { game } = useStore();
  const healing = fightHeal(game.content, props.act)[useSnap().obs?.run.difficulty ?? "regular"];
  return (
    // The heal; one of 0 only where a relic took away what the act heals (Head Start), never at full HP.
    <div className="receipt-facts">
      {(r.heal > 0 || (healing > 0 && r.hpAfter < r.maxHp)) && <Fact sym="heal" n={`+${r.heal}`} tip={{ title: `Healed ${r.heal}`, line: `${healing > 0 ? `Each case you close in Act ${props.act} gives back ${healing}.` : "As the case closed."} HP ${r.hpAfter} of ${r.maxHp}.` }} data={{ healed: r.heal }} />}
      {r.gold > 0 && <Fact sym="coin" n={`+${r.gold}`} was={r.usual?.gold} tip={{ title: `$${r.gold}`, line: r.usual === undefined ? "" : usualLine(game, { ...goldBounds(r.usual.gold), by: r.usual.by }) }} data={{ "paid-gold": r.gold }} />}
      {r.tip === true && <Fact sym="tip" tip={words("tip")} data={{ "paid-tip": "true" }} />}
      {r.optional !== undefined && <OptionalPaid name={r.optional.name} parts={r.optional.parts} now={props.beside === true} />}
    </div>
  );
}

/**
 * The optional step that filled, after the case's own pay: its marks as the band drew them, its name and pay a tooltip. `now`:
 * the cards on offer are what it paid, and it stands lit, with its name. Regression (a newcomer on Hard, 2026-12-25): a
 * second offer looked just like the first, and nothing said what it was for.
 */
function OptionalPaid(props: { readonly name: string; readonly parts: readonly PartView[]; readonly now: boolean }) {
  const pays = props.parts.filter((p) => p.part !== "flag");
  const line = pays.map((p) => partLine(p, (k) => k)).filter((l): l is string => l !== null).join(" ");
  const marks = rewardMarks(pays);
  if (marks.length === 0) return null;
  return (
    <span className="receipt-optional" data-optional-paid={marks.map((m) => m.sym).join(" ")} data-now={props.now ? "true" : undefined}>
      {props.now && <b>{props.name}</b>}
      {marks.map((m, i) => (
        <Fact key={i} sym={m.sym} n={m.n} tip={{ page: "t:optional-step", title: `${props.name} · optional`, line }} />
      ))}
    </span>
  );
}

/** The gap between two card offers. */
const OFFER_GAP = 28;
/** What an offer's button adds to its face's width: `.ware`'s 6 px of padding and its hairline border, each side. */
const OFFER_WARE = 16;

/** Whether the case's sheet lies beside the offers, on the file's left side; it goes along the file's upper edge on a narrow page and where more than three lie in it, so a card is never smaller for it. */
const sheetBeside = (boxWidth: number, n: number): boolean => boxWidth >= SHEET_FROM && n <= 3;
/** From this width on three cards at their whole size fit beside it. */
const SHEET_FROM = 1420;

/**
 * The card offers' scale: OFFER_K's, but never wider than the row holds `n` faces. Rule 100 (the one tuning,
 * 2026-12-08, BRIEF 5.19): an elite's card choice is five, the take's power and rare beside its own three; at OFFER_K's
 * scale five offers made the row about 1390 px at 1440 and 1180 at 1024, wider than the screen. From 1280 the row is
 * the middle column (the receipt's column at least 190 beside it); below, the screen's width. Past 1440 the faces grow
 * with the page, so three cards hold as much of a wide one.
 */
function rewardFaceScale(boxWidth: number, n: number): number {
  const k = faceScaleAt(boxWidth, OFFER_K.narrow, OFFER_K.wide) * Math.max(1, boxWidth / WIDE.w);
  if (n <= 0) return k;
  const his = hisPlaces({ w: boxWidth, h: 900 });
  // The open file: its right edge, from 1280 the sheet on its left side, and air at both ends of the row.
  const room = boxWidth - his.column - 26 * his.k - (sheetBeside(boxWidth, n) ? 404 * his.k : 0) - 2 * 12;
  return Math.min(k, Math.floor(((room - (n - 1) * OFFER_GAP - n * OFFER_WARE) / (n * skin.card.wide.w)) * 1000) / 1000);
}

/** Whether `a` answers this page's choice: what is not taken drops off it. */
const answers = (a: Action | null): boolean => a !== null && ["takeCard", "skipCard", "takeRelic", "leaveRelic", "takeThing"].includes(a.t);

/** A card offered: the button that takes it. `onPoint`: a mouse is on it, or the keys are, and its symbols stand in the deck's strip. */
function Offer(props: { readonly nth: number; readonly taken: boolean; readonly face: CardFaceView; readonly actionKey: string | null; readonly act: number; readonly onPoint: (at: number | null) => void; readonly textFloor?: number | undefined }) {
  const { obs, profile } = useSnap();
  useTerms();
  const tip = useTip({ ...cardWords(props.face), title: `Take ${cardName(props.face)}`, only: newOn(props.face, obs?.run.deck ?? [], profile.taught) });
  return (
    <div className="offer" data-offer={props.face.card} data-taken={props.taken ? "true" : undefined} style={nth(props.nth)} onPointerEnter={() => props.onPoint(props.nth)} onPointerLeave={() => props.onPoint(null)} onFocus={(e) => e.target.matches(":focus-visible") && props.onPoint(props.nth)} onBlur={() => props.onPoint(null)}>
      <Clip className="offer-clip" />
      <ActionButton actionKey={props.actionKey} className="ware ware-card offer-face" tip={tip} moveOn="take" pick>
        <TurnUp nth={props.nth}>
          <span className="flies" data-flies={`card:${props.face.card}`}>
            <ScaledCard face={props.face} act={props.act} tip={false} textFloor={props.textFloor} foot={<InDeck piece={props.face} />} />
          </span>
        </TurnUp>
      </ActionButton>
    </div>
  );
}

/** Its place in the row, by which it comes, turns over and drops after the one before it. */
const nth = (n: number): CSSProperties => ({ ["--nth" as string]: n });

/** The cards on the page in the places they came in, null where one was taken; `left`: how many may still be taken; `page`: another for every new choice. */
export type Row = { readonly page: number; readonly left: number; readonly places: readonly (OfferedFaceView | null)[] };

/**
 * The row after `was`, now that `options` are offered and `left` of them may be taken. A card taken leaves its place
 * empty and the others lie where they lay. Regression (a stranger on a phone, 2026-12-24): of a job that pays two cards
 * the ones left moved up as the first was taken, and the second tap took a card he had not meant.
 */
function rowAfter(was: Row | null, options: readonly OfferedFaceView[], left: number): Row {
  const lay = was?.places.filter((o) => o !== null).length;
  if (was !== null && lay !== undefined && ((left === was.left && options.length === lay) || (left === was.left - 1 && options.length === lay - 1))) {
    // From the end: of two alike the first is the one that goes.
    let next = options.length - 1;
    const places = was.places.map(() => null as OfferedFaceView | null);
    for (let at = places.length - 1; at >= 0; at--) if (next >= 0 && was.places[at]?.card === options[next]!.card) places[at] = options[next--]!;
    if (next < 0) return { page: was.page, left, places };
  }
  return { page: (was?.page ?? 0) + 1, left, places: options };
}

/** Where a card lay that he took, of several he may take; the words on the first such place say how many more. */
function Taken(props: { readonly k: number; readonly children: ReactNode }) {
  const { w, h } = skin.card.wide;
  return (
    <div data-took="true" className="display enc-line" style={{ flex: "none", boxSizing: "border-box", width: w * props.k, height: h * props.k, margin: OFFER_WARE / 2, display: "grid", placeItems: "center", textAlign: "center", border: "var(--stroke) dashed currentColor", borderRadius: 10, fontSize: "var(--fs-xl)", lineHeight: 1.05 }}>
      {props.children}
    </div>
  );
}

/** The relics held that keep a card back from every choice (economy `offerSize`), each once for every card it keeps. */
function keepsBack(content: Content, obs: Observation): Observation["run"]["relics"] {
  return obs.run.relics.flatMap((r) => {
    const less = content.relics[r.relic]!.passives.statics.reduce((n, s) => n + (s.mod === "economy" && s.field === "offerSize" ? Math.max(0, -(s.delta ?? 0)) : 0), 0);
    return Array.from({ length: less }, () => r);
  });
}

/** Where a card would lie if one of your relics did not keep it back: its empty place, and the relic in it, whose words say so. */
function KeptBack(props: { readonly relic: Observation["run"]["relics"][number]; readonly act: number; readonly k: number }) {
  const { w, h } = skin.card.wide;
  return (
    <div data-kept-back={props.relic.relic} style={{ flex: "none", boxSizing: "border-box", width: w * props.k, height: h * props.k, margin: OFFER_WARE / 2, display: "grid", placeItems: "center", border: "var(--stroke) dashed var(--paper)", borderRadius: 10, opacity: 0.75 }}>
      <RelicEmblem relic={props.relic.relic} name={props.relic.name} text={props.relic.text} act={props.act} size={Math.round(w * props.k * 0.42)} />
    </div>
  );
}

/** A relic offered: emblem, name and text, the button that takes it. */
function RelicOffer(props: { readonly nth: number; readonly taken: boolean; readonly relic: string; readonly name: string; readonly text: string; readonly actionKey: string | null; readonly act: number; readonly width: number }) {
  const tip = useTip({ page: `r:${props.relic}`, title: `Take ${props.name}`, line: "A relic works for the rest of the run." });
  return (
    // Each relic as wide as its share of the row allows, up to its width: three at 300 overran the row at 1280 (the
    // owner, 2026-12-06, BRIEF 5.12: "The side button to move on sometimes was clipped.").
    <div className="relic-offer" data-relic-id={props.relic} data-taken={props.taken ? "true" : undefined} style={{ flex: `0 1 ${props.width}px`, minWidth: 0, ...nth(props.nth) }}>
      <Clip className="offer-clip" />
      <ActionButton actionKey={props.actionKey} className="ware ware-relic" tip={tip} moveOn="relic">
        <TurnUp nth={props.nth} apart={KEEPSAKES_APART}>
          <span className="relic-face on-paper" data-relic-face="true" data-flies={`relic:${props.relic}`}>
            <span className="emblem">
              <Art assetKey={`relic/${props.relic}`} act={props.act} fit="contain" />
            </span>
            <span className="nm">{props.name}</span>
            <span className="tx" data-words="rules">
              <Words text={props.text} />
            </span>
            <InDeck piece={{ relic: props.relic as RelicId }} />
          </span>
        </TurnUp>
      </ActionButton>
    </div>
  );
}

/** Gold, or a paper for the last act, among a case's things to choose from: a relic's tile with its symbol for the emblem. */
function PlainOffer(props: { readonly nth: number; readonly taken: boolean; readonly sym: SymbolName; readonly name: string; readonly text: string; readonly actionKey: string | null; readonly width: number }) {
  return (
    <div className="relic-offer" data-thing={props.sym} data-taken={props.taken ? "true" : undefined} style={{ flex: `0 1 ${props.width}px`, minWidth: 0, ...nth(props.nth) }}>
      <Clip className="offer-clip" />
      <ActionButton actionKey={props.actionKey} className="ware ware-relic" moveOn="take">
        <TurnUp nth={props.nth} apart={KEEPSAKES_APART}>
          <span className="relic-face on-paper">
            <span className="emblem" style={{ ["--cut" as string]: "var(--paper)" }}>
              <Sym name={props.sym} size={72} style={{ width: "100%", height: "100%" }} />
            </span>
            <span className="nm">{props.name}</span>
            {props.text !== "" && <span className="tx">{props.text}</span>}
          </span>
        </TurnUp>
      </ActionButton>
    </div>
  );
}

/** One of the things a case lets you choose from (core `ThingView`): a lead to come as its card on the board, a card as its face, and the rest as tiles. */
function ThingOffer(props: { readonly taken: boolean; readonly thing: ThingView; readonly at: number; readonly obs: Observation; readonly width: number; readonly height: number; readonly textFloor: number | undefined }) {
  const { game } = useStore();
  const { thing: t, width } = props;
  const act = props.obs.run.act;
  const key = keyOf(props.obs, "takeThing", (a) => a.at === props.at);
  const row = { nth: props.at, taken: props.taken };
  switch (t.gives) {
    case "lead":
      return <LeadCard lead={t.lead} obs={props.obs} content={game.content} must={false} follow={false} pick={key} arrived={false} lifting={false} onFollow={() => undefined} style={{ position: "relative", flex: `0 1 ${width}px`, minWidth: 0, height: props.height, ...nth(props.at) }} />;
    case "card":
      return <Offer {...row} face={t.card} actionKey={key} act={act} onPoint={() => undefined} textFloor={props.textFloor} />;
    case "relic":
      return <RelicOffer {...row} relic={t.relic} name={t.name} text={t.text} act={act} width={width} actionKey={key} />;
    case "exhibit":
      return <PlainOffer {...row} sym="casebook" name={t.name} text={`${t.text} ${exhibitSaid(t)}`} width={width} actionKey={key} />;
    case "gold":
      return <PlainOffer {...row} sym="coin" name={thingSaid(t, wordsOf(game))} text="" width={width} actionKey={key} />;
    case "deck":
      return <PlainOffer {...row} sym={grantMark({ grant: "deck", does: t.does, n: t.n }).sym} name={thingSaid(t, wordsOf(game))} text="" width={width} actionKey={key} />;
  }
}

/** The way out of an open file: the tag on its string, the words on it (style.ts `.open-file`); on any other page the words alone. */
function Tag(props: { readonly small?: boolean; readonly children: ReactNode }) {
  return (
    <>
      <span className="tag-picture" aria-hidden="true">
        <Art assetKey="office/prop/tag" act={1} fit="contain" />
      </span>
      <span className="tag-word" data-small={props.small}>{props.children}</span>
    </>
  );
}

/** The file's string, from its eyelet on the fold to the tag (drawn on the 1728 by 934 page of docs/yard/four-dollars/frame.md). */
function FileString() {
  const d = "M668 700C820 742 1010 640 1200 690S1420 740 1446 724";
  return (
    <svg className="file-string" viewBox="640 640 820 110" aria-hidden="true">
      <circle cx="668" cy="700" r="19" fill="var(--eyelet)" />
      <circle cx="668" cy="700" r="8" fill="var(--eyelet-hole)" />
      <path d={d} stroke="var(--string-shade)" strokeOpacity={0.5} strokeWidth={7} fill="none" transform="translate(4 7)" />
      <path d={d} stroke="var(--string)" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d={d} stroke="var(--string-twist)" strokeWidth={7} strokeDasharray="2 9" fill="none" />
    </svg>
  );
}

/** The way past the cards. Where he may take several it says how many he leaves; `some`: he has taken one of them already. */
function Skip(props: { readonly actionKey: string | null; readonly left: number; readonly some: boolean }) {
  const tip = useTip({ page: "t:card-reward", title: "Skip", line: props.some ? "Take no more of these cards." : "Take none of these cards." });
  return (
    <ActionButton actionKey={props.actionKey} className="btn-big tag-out" tip={tip} moveOn="skip">
      <Tag>{props.left > 1 || props.some ? `SKIP ${props.left}` : "SKIP"}</Tag>
    </ActionButton>
  );
}

function Leave(props: { readonly actionKey: string | null; readonly one: boolean }) {
  const tip = useTip({ page: "t:relic", title: props.one ? "Leave it" : "Leave them", line: props.one ? "Go on without it." : "Go on with none of them." });
  return (
    <ActionButton actionKey={props.actionKey} className="btn-big tag-out" tip={tip} moveOn="skip">
      <Tag small>{props.one ? "LEAVE IT" : "LEAVE THEM"}</Tag>
    </ActionButton>
  );
}

/** When the case's file is shut over what he left in it, ms at Normal (style.ts `file-shuts`): from then on it goes off the table (`.paid`). */
const SHUT = 230;

function Shuts() {
  useEffect(() => {
    sound("fileShuts", { inMs: paced(SHUT) });
    sound("fileGoes", { inMs: paced(SHUT) });
  }, []);
  return <span className="file-cover" aria-hidden="true" />;
}

export function Reward(props: { readonly frame: Frame }) {
  const snap = useSnap();
  const { content } = useStore().game;
  const [pointed, setPointed] = useState<number | null>(null);
  const row = useRef<Row | null>(null);
  const room = useRoom(props.frame);
  const obs = snap.shown;
  if (obs === null || obs.screen.view !== "reward") return null;
  const choice = obs.screen.choice;
  if (choice.choice !== "thing" && choice.draft !== undefined) return <Draft key={`${choice.choice}.${choice.draft.after}`} obs={obs} choice={choice} after={choice.draft.after} frame={props.frame} />;
  const r = snap.receipt;
  const act = obs.run.act;
  const { acting } = snap;
  // What he takes flies (Flights.tsx) and the rest drop, unless he is to take another of them.
  const more = choice.choice === "card" && (choice.picks ?? 1) > 1;
  const goes = answers(acting) && !more;
  const taken = new Set<string>();
  row.current = choice.choice === "card" ? rowAfter(row.current, choice.options, choice.picks ?? 1) : null;
  const places = row.current?.places ?? [];
  const some = places.includes(null);
  // One relic stands wide, two and three narrower, so three fit beside each other at 1024.
  const relicWidth = choice.choice === "card" ? 0 : (choice.options.length <= 1 ? 380 : choice.options.length === 2 ? 340 : 300) * Math.max(1, props.frame.size.w / WIDE.w);
  // The offers' scale, continuous across the layout's step at 1280 (parts.tsx faceScaleAt), never wider than the row.
  // A case's own cards, and not somebody's gift.
  const kept = choice.choice === "card" && obs.screen.from === undefined && obs.screen.opening !== true && choice.own !== true ? keepsBack(content, obs) : [];
  const n = places.length + kept.length;
  // On a phone the receipt is a column at the left and the offers are as large as the height holds (run-phone.ts).
  const phone = props.frame.form === "phone";
  const leads = choice.choice === "thing" && choice.options[0]?.gives === "lead";
  // The case's own file lies open. What somebody gives him lies in none, nor do three leads on a phone.
  const filed = r !== null && obs.screen.from === undefined && !(phone && leads);
  const sheet = !filed ? undefined : !phone && sheetBeside(props.frame.size.w, choice.choice === "card" ? n : choice.options.length) ? "side" : "edge";
  const faceK = phone ? phoneRewardFaceScale(props.frame.size, n, filed) : rewardFaceScale(props.frame.size.w, n);
  const floor = phone ? phoneTextFloor(faceK) : undefined;
  // Then they stand close, and the next one shows by a good part. Regression (somebody new by thumb, 2026-12-25): of five
  // cards the fifth was a strip at the page's edge.
  const scrolls = phone && phoneRewardOverflows(props.frame.size, n, faceK, filed);
  // Three leads want a phone's whole width; the case's pay stood beside the choices before this one.
  const receipt = phone && leads ? null : obs.screen.from !== undefined ? <Giver from={obs.screen.from} act={act} /> : r !== null && <Receipt r={r} act={act} relics={obs.run.relics} place={snap.room ?? undefined} beside={choice.choice === "card" && choice.beside === true} />;
  // How many of them you take: over them; on a phone, whose cards leave no room there, in the foot, and then where the
  // first one lay. The button on a card names one card, and where they all come one press takes them all (a player's log, 2026-12-23).
  const all = choice.choice === "card" && choice.all === true && choice.options.length > 1;
  const left = choice.choice === "card" ? (choice.picks ?? 1) : 1;
  const many = choice.choice === "card" && (choice.picks !== undefined || some || all) && (
    <div className="display enc-line" data-picks={left} data-takes-all={all ? choice.options.length : undefined} style={{ fontSize: phone ? "var(--fs-lg)" : "var(--fs-xl)", whiteSpace: "nowrap", ...(phone ? { marginRight: props.frame.size.w - undoPlace(props.frame).x + 4 } : {}) }}>
      {some ? `TAKE ${left} MORE` : choice.picks !== undefined ? `TAKE ${left}` : `YOU GET ALL ${choice.options.length}`}
    </div>
  );
  return (
    <RunScreen region="reward" room={room}>
      <div className={filed ? "reward-grid open-file" : "reward-grid"} data-glide="" data-sheet={sheet} data-many={filed && n > 3 ? "true" : undefined} style={filed ? { ["--file" as string]: `url(${FILE})` } : undefined}>
        {goes && filed && <Shuts />}
        {sheet === "side" && <FileString />}
        <div className="reward-receipt">{receipt}</div>
        <div className="col" style={{ gap: 18, minHeight: 0, alignItems: "center", justifyContent: "center" }}>
          {!phone && many}
          {choice.choice === "thing" && (
            <div className="display enc-line" style={{ fontSize: "var(--fs-lg)" }}>
              {leads ? "WHICH LEAD COMES NEXT?" : "TAKE ONE"}
            </div>
          )}
          <div key={row.current?.page ?? JSON.stringify(choice)} data-region="options" data-card-list={n > 4 ? "" : undefined} data-choice={choice.choice} data-goes={goes ? "true" : undefined} className="row" style={{ maxWidth: "100%", gap: scrolls ? 0 : phone ? RUN_PHONE.offerGap : OFFER_GAP, alignItems: choice.choice === "card" ? "flex-start" : "stretch", justifyContent: scrolls || (filed && phone) ? "flex-start" : "center", flexWrap: "nowrap", ["--face-k" as string]: faceK, ...(scrolls ? { overflowX: "auto", alignSelf: "stretch" } : {}) }}>
            {choice.choice === "card"
              ? [...places.map((o, i) => {
                  if (o === null) return <Taken key={`taken.${i}`} k={faceK}>{phone && i === places.indexOf(null) && <>TAKE<br />{left} MORE</>}</Taken>;
                  // Two offers of one card share a key; the first carries it (one control per key, SPEC §14.1).
                  const first = !taken.has(o.card);
                  const key = first ? keyOf(obs, "takeCard", (a) => a.card === o.card) : null;
                  taken.add(o.card);
                  return <Offer key={`${o.card}.${i}`} nth={i} taken={first && acting?.t === "takeCard" && acting.card === o.card} face={o} actionKey={key} act={act} onPoint={setPointed} textFloor={floor} />;
                }), ...kept.map((r, i) => <KeptBack key={`kept${i}`} relic={r} act={act} k={faceK} />)]
              : choice.choice === "thing"
                ? choice.options.map((t, i) => <ThingOffer key={i} taken={acting?.t === "takeThing" && acting.at === i} thing={t} at={i} obs={obs} width={relicWidth} height={phone ? props.frame.size.h - RUN_PHONE.bar - 2 * RUN_PHONE.pad - RUN_PHONE.foot - RUN_PHONE.gap - 48 : 430} textFloor={floor} />)
                : relicsOffered(choice).map((o, i) => <RelicOffer key={o.relic} nth={i} taken={acting?.t === "takeRelic" && acting.relic === o.relic} relic={o.relic} name={o.name} text={o.text} act={act} width={relicWidth} actionKey={keyOf(obs, "takeRelic", (a) => a.relic === o.relic)} />)}
          </div>
        </div>
        <div className="reward-foot">
          {/* On a phone it ends before UNDO (2026-12-24: beside what somebody gives him, its fifth count lay under it). */}
          <DeckStrip deck={obs.run.deck} ghost={pointed === null ? null : (places[pointed]?.symbols ?? null)} {...(phone ? { style: { maxWidth: `calc(100% - ${props.frame.size.w - undoPlace(props.frame).x - RUN_PHONE.pad + 6}px)` } } : {})} />
          {phone && !some && many}
          {choice.choice === "card" && <Skip actionKey={keyOf(obs, "skipCard")} left={left} some={some} />}
          {keyOf(obs, "leaveRelic") !== null && <Leave actionKey={keyOf(obs, "leaveRelic")} one={choice.options.length === 1} />}
        </div>
      </div>
      {obs.screen.from === undefined && r !== null && !(phone && leads) && <StampComes size={props.frame.size} text={endedAs(r)} heal={r.heal} />}
    </RunScreen>
  );
}
