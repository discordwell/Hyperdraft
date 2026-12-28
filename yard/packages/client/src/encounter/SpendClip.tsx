// The spend clip (SPEC §5.8; ui-v2 D19, mock 7a): what ends the turn, beside
// the button that commits it, with no words at rest (the owner, 2026-12-04,
// BRIEF 5.4: "there are way too many words ... I want the combat to be
// visual"). The spend limit is the number of dashed slots, each with the spend
// glyph; a staged card sits in its slot as a small card, its picture over its
// symbols, a symbol that will be lost struck on it, and a card that comes to
// nothing hanging loose and grey (waste.ts). Under the slots, as symbols, what
// is held for a later beat (rule 28, ruling 10) and the wilds the spend is
// given (rules 26 and 29). Undo is its arrow over its name. END TURN is the owner's
// pennant with nothing under it ("CLOSE THE CASE" when the staged spend closes
// the case); its tooltip is the whole forecast, the hand's fate at the end of
// the turn among its rows. END TURN
// sends the legal end of turn whose spend equals the staging; when the plan
// kills, it arms in two presses (§6.8). Every number and symbol is the plan's
// (plan.ts, core's endTurnPlan).

import type { CSSProperties, ReactNode, RefObject } from "react";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CardFaceView, CardSymbol, CardUid, CardView, EndTurnPlan, Sym as SymId, SymbolPool } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import { wildSaid } from "@yard/mechanics";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import { slipRects, spendSlotRects } from "../shared/layout/encounter.ts";
import { phoneSlotRects } from "../shared/layout/encounter-phone.ts";
import { right } from "../shared/layout/screens.ts";
import { skin } from "../shared/theme/skin.ts";
import { CARD_SYMBOL, words } from "../shared/theme/symbols.ts";
import type { SymbolName } from "../shared/theme/symbols.ts";
import { Art } from "../shared/ui/Art.tsx";
import { ActionButton, UiButton } from "../shared/ui/Button.tsx";
import type { ChipFamily } from "../shared/ui/Sym.tsx";
import { Sym, chipColours } from "../shared/ui/Sym.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { UndoPress } from "../shared/ui/Undo.tsx";
import { Words } from "../shared/ui/Words.tsx";
import { cardName, cardWords } from "../shared/ui/card/words.ts";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import { useFontsIn } from "../shared/ui/fonts.ts";
import { DROP_QUIET_MS, dragOf, startPress } from "./drag.ts";
import { endTurnGuard, pressEndTurn } from "./endturn.ts";
import { domLocate } from "./fx/fx.ts";
import { guideMarks } from "./guide.ts";
import { kindsOf } from "./hunch.ts";
import { badHandWhy, closeCosts, firstOf, heartOf, lostWhy, poolWords, receiptRows, wasteWhy } from "./plan.ts";
import type { EncounterModel } from "./model.ts";
import type { Spot } from "./places.ts";
import { SLOT, nowKey, saidOf, useInHand } from "./places.ts";
import { PaysNow } from "./PaysList.tsx";
import { GoneNow, goneNow } from "./Says.tsx";
import { currentModel, laidCards, slotsShown } from "./model.ts";
import { at } from "./place.ts";
import { slideIn } from "./slide.ts";
import type { PlayAfter } from "./targeting.ts";
import type { PennantState } from "./pulp.tsx";
import { ClipFace, StruckSym } from "./ClipFace.tsx";
import type { Shown, Struck } from "./waste.ts";
import { besides, earnsOn, struckOn, summed, symbolsOf } from "./waste.ts";
import { CostsTomorrow, TwiceSign } from "./Slept.tsx";
import { COSTS_TOMORROW, todayWords, tomorrowWords, wakesHim } from "./twice.ts";
import { Clip } from "../shared/ui/His.tsx";
import { PennantArt } from "./pulp.tsx";

const KINDS: readonly SymId[] = ["boot", "lens", "lips", "key", "book"];

/**
 * END TURN's face: skin A's ruled box prints the label alone; skin B paints its pennant behind the label (owner
 * 2026-12-03: "I like the more stylised End Turn banner and 3/3"; encounter/pulp.tsx).
 */
function EndFace(props: { readonly label: string; readonly costs?: ReturnType<typeof closeCosts>; readonly state: PennantState; readonly w: number; readonly h: number; readonly prompt: boolean }) {
  const { costs = null } = props;
  const words = props.prompt ? { "data-words": "prompt" } : {};
  if (skin.parts.endTurn !== "pennant") return <span {...words}>{props.label}</span>;
  return (
    <>
      <PennantArt w={props.w} h={props.h} state={props.state} />
      {/* The armed "THIS KILLS YOU. PRESS AGAIN" stands in two lines, as large as END TURN did. */}
      <span className="pennant-label" data-long={props.label.length > 16 ? "true" : props.label.length > 10 ? "mid" : undefined} data-costs={costs === null ? undefined : costs.loss} {...words}>
        {props.label}
        {costs !== null && (
          <span className="pennant-costs">
            <Sym name={costs.then === null ? "fist" : "heart"} size={16} />
            {costsSaid(costs)}
          </span>
        )}
      </span>
      <span className="keycap letter" aria-hidden="true" style={{ position: "absolute", right: 6, top: -4 }}>
        E
      </span>
    </>
  );
}

/** What closing the case costs him, short: his health, or the health he has after it where the case gives some back, his gold, and a question mark for what he cannot see. */
function costsSaid({ loss, then, gold, unknown }: NonNullable<ReturnType<typeof closeCosts>>): string {
  const all = [...(then !== null ? [String(then.n)] : loss > 0 ? [`−${loss}`] : []), ...(gold > 0 ? [`−$${gold}`] : []), ...(unknown.length > 0 ? ["?"] : [])];
  return all.length === 0 ? "0" : all.join(" ");
}

/** END TURN on its cloth: how the turn ends is read first at the right end. */
const END_FS = "calc(var(--fs-xl) * 1.2)";

type Planned = { readonly plan: EndTurnPlan; readonly m: EncounterModel; readonly staged: readonly CardUid[] };

/** The whole forecast, END TURN's tooltip: how the turn ends, a row for each thing, the rules' words in it marked. */
function forecastWords(p: Planned): TipWords {
  const { plan, m, staged } = p;
  const spends = [...staged.map((u) => m.faceOf(u)), ...m.enc.bothSpends].filter((x) => x !== null);
  const then = heartOf(plan, m.enc, m.enemyName, m.obs.run.hp)?.then;
  const rows = receiptRows(plan, m.enc, staged, spends, m.enemyName, then?.by === "heart" ? then.n : undefined);
  return {
    title: "At the end of this turn",
    line: "",
    page: "t:turn",
    extra: {
      key: JSON.stringify(rows),
      node: (
        // The heads' column is as wide as its longest. Regression (a newcomer, 2026-12-28): UNKNOWN ran into the words beside it.
        <div data-region="end-turn-forecast" style={{ display: "grid", gridTemplateColumns: "minmax(54px, max-content) 1fr", columnGap: 8, fontSize: "var(--fs-sm)", lineHeight: 1.4 }}>
          {rows.map(([head, body]) => (
            <div key={head} data-receipt-row={head} style={{ display: "contents" }}>
              <b>{head}</b>
              <span>
                <Words text={body} />
              </span>
            </div>
          ))}
        </div>
      ),
    },
  };
}

/**
 * Over END TURN while a choice is pending: it cannot be pressed, and why is its tooltip (a disabled button takes no
 * pointer, so the tooltip stands on this cover over it). The owner's first game, 2026-12-06. A press on it holds the
 * words there and opens no page: the wiki came out over the scry's own DONE.
 */
function EndTurnWaits() {
  const tip = useTip({ page: "t:turn", title: "End turn", line: "Finish the choice first. Your turn goes on after it." });
  return <span {...tip} data-end-turn-waits="true" role="note" aria-label="End turn: finish the choice first. Your turn goes on after it." style={{ position: "absolute", inset: 0, zIndex: 3, cursor: "not-allowed" }} />;
}

/**
 * One part of what the staged spend does that the slots do not show, as a small chip of its family (screen look 2,
 * defect 9: the held, lost and Hunch rows were 14 to 20 px faded glyphs alone on the panel, the struck lens all but
 * gone at 1024): held on paper in a dashed rim, lost on the hurt chip, a gain to the case on the case's yellow.
 */
function Part(props: { readonly tip: TipWords; readonly reduced: boolean; /** `TipOpts.clickHolds`. */ readonly clickHolds?: boolean; readonly family?: ChipFamily | "hurt"; readonly u?: number; readonly attrs?: Readonly<Record<`data-${string}`, string | number | undefined>>; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const tip = useTip(props.tip, { reduced: props.reduced, clickHolds: props.clickHolds === true });
  const u = props.u ?? 1;
  const chip: CSSProperties = props.family === undefined ? {} : { ...chipColours(props.family), padding: `${3 * u}px ${6 * u}px`, borderRadius: 5 * u, boxShadow: "0 0 0 1.5px var(--chip-ring)" };
  // On a phone a part drawn under a tap's size is pressed as one (verify r1: "Next card has Both" in 37 by 18).
  const pad = useTapPad(true);
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={`${props.tip.title}. ${props.tip.line}`} style={{ display: "inline-flex", alignItems: "center", gap: 2, ...chip, ...props.style, ...pad.style }}>
      {props.children}
      {pad.node}
    </span>
  );
}

/** The smallest the rows under the slots are drawn. */
const ROWS_LEAST = 0.6;

/**
 * The rows' size on a desk, where they have the room between the slots and END TURN and no more: whole, or as much smaller
 * as they have to be to stand in it. Regression (a player's log, 2026-12-23): END TURN's cloth cut the line that says
 * what the case pays, and the row of symbols lost.
 */
function useRowsFit(room: boolean): RefObject<HTMLDivElement | null> {
  const rows = useRef<HTMLDivElement>(null);
  useFontsIn();
  useLayoutEffect(() => {
    const el = rows.current;
    if (el === null || el.parentElement === null) return;
    let k = 1;
    const size = () => (el.style.zoom = String(k));
    size();
    if (!room) return;
    const most = el.parentElement.getBoundingClientRect().height + 0.5;
    while (k > ROWS_LEAST && el.getBoundingClientRect().height > most) {
      k -= 0.04;
      size();
    }
  });
  return rows;
}

/** Symbols a staged spend will not place, each drawn as the card draws it: `held` on a dashed tray, a wild that is lost struck. */
function PoolSyms(props: { readonly pool: SymbolPool; readonly size: number; readonly struck: boolean }) {
  const all: CardSymbol[] = [...props.pool.symbols, ...Array.from({ length: props.pool.wilds }, () => "wild" as const)];
  return (
    <>
      {all.map((s, i) => (
        <span key={i} data-pool-symbol={s} style={{ position: "relative", display: "inline-flex" }}>
          {props.struck ? <StruckSym sym={s} size={props.size} color="var(--on-chip-hurt)" /> : <Sym name={CARD_SYMBOL[s]} size={props.size} style={{ color: "var(--glyph)" }} />}
        </span>
      ))}
    </>
  );
}

/** What the cards he played that have Both still give as the turn ends, on the one ticket all of them share. */
function bothWords(cards: readonly CardView[]): TipWords {
  const [one, ...more] = cards;
  if (more.length > 0) return { page: "t:both", title: "Both", line: `You played ${cards.length} cards with Both. Their symbols still go on the case when you end your turn.` };
  return { page: "t:both", title: `${cardName(one!)}, Both`, line: `You played it, and its symbols (${one!.symbols.join(", ") || "none"}) still go on the case when you end your turn.` };
}

/** What a card in a slot gives as the turn ends. One whose symbols a room's rule has struck gives nothing for them, and one that has none is only spent: what that does stands in its own words. */
function givesWords(face: CardFaceView): string {
  const struck = face.struck ?? [];
  const gives = face.symbols.length > 0 ? ` for ${face.symbols.join(", ")}` : struck.length > 0 ? " for nothing" : "";
  const spent = `Spent${gives} when you end your turn`;
  return struck.length === 0 ? `${spent}.` : `${spent}: its ${struck.join(" and ")} ${struck.length === 1 && struck[0] !== "lips" ? "is" : "are"} dead this turn.`;
}

/**
 * A staged card in its slot: its picture over its symbols, the lost ones struck; its name and what pressing does in its
 * tooltip. `waste`: it comes to nothing, and why.
 */
function SlotCard(props: { readonly m: EncounterModel; readonly uid: CardUid; readonly r: Rect; readonly i: number; /** It lies past the limit: one of them goes first for it. */ readonly past: boolean; readonly struck: ReadonlySet<number> | undefined; /** Those that earn a wild. */ readonly earns: ReadonlySet<number> | undefined; readonly waste: string | null; readonly hidden: boolean; readonly reduced: boolean; /** A card is raised that can be spent: a press here is meant for the place it lies on. */ readonly yields?: boolean }) {
  const store = useStore();
  const drag = dragOf(store);
  const { m, uid, r } = props;
  const face = m.faceOf(uid)!;
  const el = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    drag.clipped.set(uid, r);
    slideIn(el.current, drag.letGoAt(uid, store.clock.now()) ?? domLocate(`[data-ghost-uid="${uid}"]`), r);
  }, [uid]);
  // Why a dead symbol gives nothing is the room's rule, not the case's steps.
  const why = props.waste !== null && (face.struck ?? []).length === 0 ? props.waste : givesWords(face);
  const tip = useTip({ ...cardWords(face), line: `${why} Press to return it to your hand.` }, { reduced: props.reduced });
  return (
    <button
      type="button"
      {...tip}
      ref={el}
      className="enc-clip-card"
      data-card-uid={uid}
      data-staged="true"
      data-slot={props.i}
      data-past={props.past ? "true" : undefined}
      data-waste={props.waste === null ? undefined : "true"}
      aria-label={`${cardName(face)} is in a spend slot (${face.symbols.join(" ")}). ${props.waste === null ? "" : `${why} `}Press to take it back.`}
      onClick={() => {
        if (drag.swallowClick) return;
        store.unstage(uid);
      }}
      onPointerDown={(e) => {
        tip.onPointerDown(e);
        startPress(store, () => currentModel(store), uid, "clip", e.nativeEvent, r);
      }}
      style={at(r, { zIndex: 3, padding: 0, visibility: props.hidden ? "hidden" : "visible", touchAction: "none", ...(props.yields === true ? { pointerEvents: "none" } : {}), ...({ "--cut": "var(--band)" } as object) })}
    >
      <ClipFace face={face} symbols={face.symbols} struck={props.struck} earns={props.earns} dead={face.struck} act={m.act} w={r.w} h={r.h} />
    </button>
  );
}

/** The lifted card that a press on the clip spends; null with none lifted, or one that cannot be spent. */
function useToSpend(): CardUid | null {
  const store = useStore();
  const { selected, staging } = useSnap();
  return selected !== null && store.spendable().has(selected) && !staging.spend.includes(selected) ? (selected as CardUid) : null;
}

/**
 * An open slot: a dashed outline with the spend glyph. Pressed (or Enter on it) with a spendable card selected, it
 * stages that card, so the slots are reachable by keyboard as by mouse. The next one to fill is lit while he has a card
 * in hand that can be spent. A slot this card would close (Switcheroo at 1 energy) is cracked; one it would open is dotted with
 * a plus. Its words begin with what it costs. Regression (2026-12-24, a first player): "SPEND 2" over the second one was
 * read as a price of 2 energy.
 */
function EmptySlot(props: { /** Its sign is drawn on it elsewhere. */ readonly bare?: boolean; readonly i: number; readonly r: Rect; readonly closes: boolean; readonly opens: boolean; /** Who goes first for a card put here, past the limit; absent where nobody does. */ readonly past?: string | undefined; /** It takes the card he has in hand, which lies in it now (`hot`), and does much there (`strong`). */ readonly lit: { readonly hot: boolean; readonly strong: boolean } | null; /** What a press does where an open choice puts a card on the case at once. */ readonly now?: () => void; /** You mean to sleep on it, and the first card spent costs you that. */ readonly wakes: boolean; readonly u: number; readonly reduced: boolean }) {
  const store = useStore();
  const selected = useToSpend();
  const can = selected !== null;
  const base = words("spend");
  const w: TipWords = props.now !== undefined
    ? { page: "t:spend-limit", title: "One over your limit", line: "Put the card here and its symbols go on the case now. You can still spend as many as before when you end your turn." }
    : props.closes
    ? { page: "t:spend-limit", title: "Closed if you play this card", line: "Play it and you can spend one card fewer this turn." }
    : props.opens
      ? { page: "t:spend-limit", title: "Opened if you play this card", line: "Play it and you can spend one more card this turn." }
      : props.past !== undefined ? { page: "t:spend-limit", title: "Past your limit", line: `Put a card here, and ${props.past} moves before your cards land.` }
      : props.wakes && props.now === undefined ? { page: "t:spend", title: "Free", line: `${COSTS_TOMORROW}${can ? " Press to put the selected card here." : ""}` }
      : { page: "t:spend", title: "Free", line: can ? `${base.line} Press to put the selected card here.` : base.line };
  const tip = useTip(w, { reduced: props.reduced });
  const { r } = props;
  return (
    <button
      type="button"
      {...tip}
      className="enc-clip-slot"
      data-slot={props.i}
      data-cracked={props.closes ? "true" : undefined}
      data-past={props.past !== undefined && !props.opens && props.now === undefined ? "true" : undefined}
      data-lit={props.lit !== null ? "true" : undefined}
      data-strong={props.lit?.strong === true ? "true" : undefined}
      data-hot={props.lit?.hot === true ? "true" : undefined}
      data-preview={props.closes || props.opens ? "true" : undefined}
      aria-label={`${w.title}. ${w.line}`}
      onClick={() => {
        if (props.now !== undefined) props.now();
        else if (selected !== null) store.stage(selected);
      }}
      style={at(r, { zIndex: 2, borderStyle: props.opens ? "dotted" : "dashed", ...({ "--cut": "var(--panel)" } as object) })}
    >
      {props.closes ? (
        <svg width={r.w} height={r.h} style={{ position: "absolute", inset: 0 }} aria-hidden="true">
          <path d={`M${r.w * 0.2} 0L${r.w * 0.42} ${r.h * 0.45}L${r.w * 0.33} ${r.h * 0.55}L${r.w * 0.6} ${r.h}`} style={{ fill: "none", stroke: "var(--paper)", strokeWidth: 2.5 }} />
        </svg>
      ) : (
        props.bare !== true && <Sym name={props.opens ? "plus" : props.past !== undefined ? "goesFirst" : "spend"} size={Math.max(12, 22 * props.u)} style={{ opacity: 0.8 }} />
      )}
      {props.wakes && props.lit !== null && props.now === undefined && <CostsTomorrow u={props.u} />}
      {props.i === 0 && (
        <span className="keycap letter" aria-hidden="true" style={{ position: "absolute", right: -6, top: -8 }}>
          S
        </span>
      )}
    </button>
  );
}

/** The most places that are each drawn: of more, one that is free is enough, for his hand is empty before they are full. */
const COUNTED = 6;

/**
 * The clip where he can spend more cards than lie side by side: one place to let go on, and what is spent lies in it as
 * slips of its symbols, each taken back with a press. Its free places are dashes on it while they count.
 */
function Slips(props: { readonly m: EncounterModel; readonly place: Rect; readonly limit: number; readonly staged: readonly CardUid[]; readonly dragged: number | null; readonly spot: Spot | undefined; readonly over: boolean; readonly cracked: number; /** How many are drawn, one past the limit among them where it can be passed (model.ts `slotsShown`). */ readonly places: number; /** Who goes first for the card in this place, if anybody does. */ readonly first: (i: number) => string | undefined; readonly opens: number; /** What a press does where an open choice puts a card on the case at once. */ readonly now?: () => void; readonly struck: Struck["on"]; readonly earns: Struck["on"]; readonly waste: (uid: CardUid) => string | null; readonly wakes: boolean; readonly reduced: boolean }) {
  const { m, place, limit, staged, spot } = props;
  const { u } = m.layout;
  const toSpend = useToSpend();
  const counted = limit <= COUNTED;
  // One free place stands behind those that are taken, or each where they count, with those a card he is about to play would open.
  const places = Math.max(staged.length + (staged.length < limit ? 1 : 0), counted ? limit + props.opens : 0, staged.length < limit ? 0 : props.places);
  const cells = slipRects(place, places, limit);
  const drawn = counted || staged.length > 0;
  return (
    <>
      <EmptySlot i={staged.length} r={place} closes={false} opens={false} past={props.first(staged.length)} lit={spot !== undefined ? { hot: props.over, strong: spot.strong } : null} wakes={props.wakes} u={u} reduced={props.reduced} bare={drawn} {...(props.now === undefined ? {} : { now: props.now })} />
      {drawn &&
        cells.slice(staged.length).map((r, k) => {
          const i = staged.length + k;
          const opens = i >= limit && i < limit + props.opens, past = !opens && props.first(i) !== undefined;
          return (
            <span key={`place${i}`} className="enc-clip-place" data-place={i} data-cracked={i >= limit - props.cracked && i < limit ? "true" : undefined} data-opens={opens ? "true" : undefined} data-past={past ? "true" : undefined} aria-hidden="true" style={at(r, { zIndex: 2 })}>
              <Sym name={past ? "goesFirst" : opens ? "plus" : "spend"} size={Math.min(16, r.h - 4)} />
            </span>
          );
        })}
      {staged.map((uid, i) => (m.faceOf(uid) === null ? null : <SlotCard key={uid} m={m} uid={uid} r={cells[i]!} i={i} past={props.first(i) !== undefined} struck={props.struck.get(uid)} earns={props.earns.get(uid)} waste={props.waste(uid)} hidden={props.dragged === uid} reduced={props.reduced} yields={toSpend !== null} />))}
    </>
  );
}

type WildRow = { readonly is: "comes" | "near" | "rest"; readonly n: number; readonly tip: TipWords; readonly attrs: Readonly<Record<`data-${string}`, string | number | undefined>> };

/**
 * What this turn has of the different symbols that make a wild (rule 26): it stands under the slots from the turn's first
 * moment, empty, fills with each card spent, a struck symbol of its own too, and is empty again the next turn. Regression
 * (a player's first half hour, 2026-12-23): nothing showed that the four have to come in one turn, and for a whole fight he
 * waited for those of the turns before. On a phone, where it lies over the room, it comes with the first card.
 *
 * It counts to the number in force. Regression (played on Hard, 2026-12-25): with the Lamp Pin, by which a Hunch never
 * happens, it said "5 of 4 for a wild", and none came.
 */
export function wildRow(w: { readonly comes: number; readonly near: { readonly card: number; readonly wilds: number; readonly name: string } | null; readonly kinds: ReadonlySet<SymId>; /** A wild lies among them: it is none of the different ones. */ readonly wild: boolean; /** Two that fit nothing give the wild, and say so themselves. */ readonly floor: boolean; readonly rule: { readonly threshold: number; readonly wilds: number; readonly allFive: number }; readonly floorRule: { readonly minSpent: number; readonly wilds: number } | null; readonly phone: boolean }): WildRow | null {
  const { comes, near, kinds, rule } = w;
  if (comes > 0) return { is: "comes", n: comes, tip: { page: "t:hunch", title: `+${comes} wild`, line: `You spent ${kinds.size} different symbols (${[...kinds].join(", ")}), so you get ${comes} ${comes === 1 ? "wild" : "wilds"}.` }, attrs: { "data-hunch": comes } };
  if (near !== null) return { is: "near", n: near.wilds, tip: { page: "t:hunch", title: "One card from a wild", line: `Spend ${near.name} too and you get ${near.wilds} ${near.wilds === 1 ? "wild" : "wilds"}.` }, attrs: { "data-hunch-near": near.card } };
  if (w.floor || rule.threshold > 5 || (w.phone && kinds.size === 0)) return null;
  return { is: "rest", n: rule.wilds, tip: { page: "t:hunch", title: `${kinds.size} of ${rule.threshold} for a wild`, line: wildSaid(rule, w.floorRule, w.wild) }, attrs: { "data-hunch-has": kinds.size } };
}

export function SpendClip(props: { readonly m: EncounterModel; readonly plan: EndTurnPlan | null; /** What is spent if he lets go what he has in hand: what lies in the slots, and that. */ readonly spend: readonly CardUid[]; readonly after: PlayAfter | null; readonly reduced: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const drag = dragOf(store);
  const dragging = useSyncExternalStore(drag.subscribe, drag.get, drag.get);
  const toSpend = useToSpend();
  const { m, plan: f, after, reduced } = props;
  const { enc, layout } = m;
  const u = layout.u;
  const pending = m.live && enc.pending !== null;
  const staged = laidCards(snap);
  const spent = props.spend;
  const hand = useInHand(m);
  const spot = hand?.places.get(SLOT);
  const over = spot !== undefined && (hand!.held?.zone === "spend" || hand!.held?.zone === "now") && hand!.held.step == null && hand!.held.target === null;
  // The next slot, or for a card taken out of its slot that slot.
  const limit = enc.spendLimit;
  // A card that goes on the case at once goes over the limit: one more slot opens for it.
  const more = spot?.goes.zone === "now";
  const takes = more ? limit : hand !== null && staged.includes(hand.uid) ? staged.indexOf(hand.uid) : staged.length;
  const putNow = () => void store.press(nowKey(hand!.uid, null));
  // Who goes first for each card past the limit: those the page lights for what is laid, then whoever is left to. Regression (a
  // player, 2026-12-25): with both men moved the next place was still red, and said that one of them would move.
  const lit = f === null ? [] : firstOf(f);
  const goers = lit.length < spent.length - limit ? lit : [...lit, ...(enc.pastLimit ?? []).filter((uid) => !lit.includes(uid))];
  const first = (i: number): string | undefined => (i < limit || i - limit >= goers.length ? undefined : m.enemyName(goers[i - limit]!));
  const nSlots = Math.max(slotsShown(enc, staged.length), after?.spendLimit ?? 0, more ? limit + 1 : 0);
  const slips = layout.slips;
  const slots = slips !== undefined ? [] : (layout.phone === true ? phoneSlotRects : spendSlotRects)(layout.clip, layout.spendSlot, nSlots);
  const kinds = new Set<SymId>(kindsOf(m, spent));
  for (const symbols of [...enc.bothSpends.map((b) => b.symbols), ...(enc.early ?? [])]) for (const sym of symbols) if (sym !== "wild") kinds.add(sym);
  const key = pending ? null : store.endTurnKey();
  const s = f?.landing ?? null;
  const { near, wasted } = saidOf(store, m, spent, f);
  // The card held out says so already.
  const sleeps = enc.sleepsOn ?? after?.sleepsOn;
  const wakes = wakesHim(enc, staged);
  const adds = kindsOf(m, near === null ? [] : [near.card]);
  // The same guard the E key meets (endturn.ts); the arm button carries the key it will send (SPEC §14.1).
  const guard = f === null || !m.live ? null : endTurnGuard(store, snap);
  const armed = guard === "kills" && snap.endArmed === "kills";
  const asking = guard === "ask" && snap.endArmed === "ask";
  // Its words wait till the pointer has rested on it (Tip.tsx): on his way to press he reads nothing. Nor do they lie on the question he is asked.
  const forecast = useTip(f === null ? { title: "", line: "" } : forecastWords({ plan: f, m, staged: spent }), { reduced });
  const said = f === null || pending || asking ? undefined : forecast;
  const closes = f?.closes === true;
  // A card that closes a spend slot for the turn (Switcheroo at 1 energy) shows the slot it closes; a drink closes none.
  const cracked = after !== null && after.spendLimit < limit ? limit - after.spendLimit : 0;
  const label = armed ? "THIS KILLS YOU. PRESS AGAIN" : closes || f?.closesThen === true ? "CLOSE THE CASE" : "END TURN";
  // The lesson says that nobody gets to swing once the case closes: where somebody still does, the button itself has what it
  // costs. Regression (a first player by thumb, 2026-12-25): his bar said −25, the button CLOSE THE CASE, and he believed the button.
  const costs = f === null || armed ? null : closeCosts(f, heartOf(f, enc, m.enemyName, m.obs.run.hp));
  const pennant = skin.parts.endTurn === "pennant";
  const legal = key !== null && store.isLegal(key);
  const spending = spent.length + enc.bothSpends.length > 0;
  // Until he has the run's first hand there is no turn to end (shared/ui/aim.ts).
  const dealing = snap.busy && snap.acting === null;
  // Rule 28 (ruling 10): what is held for a later beat once this spend is placed, or, with nothing staged, what earlier
  // turns hold now as presented, so a replay fills and empties the tray as its `held` events land (the symbols fly in
  // and out of it, fx.ts); what the staged spend loses. Nothing is said about spends until a card is staged.
  const held: SymbolPool = s !== null && spending ? s.held : m.pv.held;
  const shown: readonly Shown[] = [...enc.bothSpends, ...spent.map((uid) => ({ uid, symbols: m.faceOf(uid)?.symbols ?? [] }))];
  const struck = struckOn(s !== null && spending ? s.lost : { symbols: [], wilds: 0 }, shown, wasted);
  // What no step takes earns the wild all the same, unless that goes nowhere either.
  const matches = s?.matched?.placed ?? 0;
  const earns: Struck["on"] = matches > 0 ? symbolsOf(struck.on, shown) : s !== null && s.hunch > struck.rest.wilds ? earnsOn(struck.on, shown, (enc.early ?? []).flat()) : new Map();
  const onlyLost = besides(struck.on, earns);
  // Lost, and on no card: a wild the rules gave that no step takes.
  const lost: SymbolPool | null = struck.rest.symbols.length + struck.rest.wilds > 0 ? struck.rest : null;
  const sym = Math.max(16, 22 * u);
  // Rule 29: the wilds a step takes of those a bad hand gives are a gain; those that go nowhere are in the held or lost chip with the rest.
  const floorLands = s?.floorPlaced ?? 0;
  const { tuning } = store.game.content;
  const hunch = { ...tuning.hunch, threshold: (enc.mech?.["case"] as CaseView | undefined)?.hunch ?? tuning.hunch.threshold };
  // Where everything counts twice, so does the wild of a Hunch and of a bad hand.
  const each = enc.twice === "all" ? 2 : 1;
  const wild = wildRow({ comes: s?.hunch ?? 0, near: near === null ? null : { ...near, name: cardName(m.faceOf(near.card)!) }, kinds, wild: [...enc.bothSpends.map((b) => b.symbols), ...(enc.early ?? []), ...spent.map((uid) => m.faceOf(uid)?.symbols ?? [])].some((symbols) => symbols.includes("wild")), floor: floorLands > 0, rule: { ...hunch, wilds: hunch.wilds * each, allFive: hunch.allFive * each }, floorRule: tuning.floor === null ? null : { ...tuning.floor, wilds: tuning.floor.wilds * each }, phone: layout.phone === true });
  // On a desk the row lies on the clip's own file. On a phone it lies over the room, on paper of its own. Regression
  // (2026-12-24, a first player on a phone): dark symbols on the dark foot of the picture, the game's best rule unread.
  const onFile = wild?.is === "rest" && layout.phone !== true;
  const last = slots[slots.length - 1];
  const foot = slips ?? last;
  const rowsTop = foot === undefined ? layout.clip.y + 8 : foot.y + foot.h + 6 * u;
  // On the phone the clip is one row beside END TURN: what it holds, gains and loses stands over it, from its foot up. A
  // clip as tall as the hand has them beside it, over UNDO and END TURN; so has what cards with Both still give, whose
  // lines would reach a foe's plate over the slots.
  const rowsFrom = slips !== undefined || enc.bothSpends.length > 0 ? right(layout.clip) + 8 : layout.clip.x;
  const rowsAt: CSSProperties =
    layout.phone === true
      ? { left: rowsFrom, width: right(layout.endTurn) - rowsFrom, bottom: layout.backdrop.h - layout.endTurn.y + 8, maxHeight: layout.endTurn.y - layout.stage.y, alignContent: "flex-end", justifyContent: "flex-end" }
      : { left: layout.clip.x + 8, width: layout.clip.w - 16, top: rowsTop, bottom: layout.backdrop.h - layout.clip.y - layout.clip.h + 3, alignContent: "flex-start" };
  const rows = useRowsFit(layout.phone !== true);
  const rule = (
    <>
      {layout.phone !== true && <GoneNow m={m} closes={closes} />}
      <PaysNow m={m} reduced={reduced} />
    </>
  );
  const question = asking && (
    // Asked in his first fight only (endturn.ts): a lesson, so it is said in words.
    <span data-end-turn-ask="true" data-words="prompt" className="small" style={{ flexBasis: "100%", fontFamily: "var(--font-body)" }}>
      <Words text={goneNow(m, closes) > 0 ? "End without spending? Your hand is gone for good." : "End without spending? Your hand is discarded."} />
    </span>
  );
  const status = snap.status !== null && (
    <div className="small" data-region="status" data-words="prompt" role="status" style={{ flexBasis: "100%", fontFamily: "var(--font-body)" }}>
      <Words text={snap.status} />
    </div>
  );
  return (
    <>
      {/* A press beside its slots is meant for them. */}
      <div data-region="clip" className="enc-file" onClick={() => (more ? putNow() : toSpend !== null && store.stage(toSpend))} style={at(layout.phone === true ? { x: layout.clip.x - 3, y: layout.clip.y - 5, w: layout.clip.w + 6, h: layout.clip.h + 10 } : layout.clip, { outline: over ? "var(--stroke-heavy) solid var(--spot)" : undefined })} />
      {slips !== undefined && <Slips m={m} place={slips} limit={limit} staged={staged} dragged={dragging?.uid ?? null} spot={spot} over={over} cracked={cracked} places={slotsShown(enc, staged.length)} first={first} opens={Math.max(0, (after?.spendLimit ?? 0) - limit, more ? 1 : 0)} {...(more ? { now: putNow } : {})} struck={onlyLost} earns={earns} waste={(uid) => (s !== null && wasted.includes(uid) ? wasteWhy(s, enc, m.faceOf(uid)!.symbols) : null)} wakes={wakes} reduced={reduced} />}
      {slots.flatMap((r, i) => {
        const uid = staged[i];
        const slot = <EmptySlot key={`slot${i}`} i={i} r={r} closes={i >= limit - cracked && i < limit} opens={i >= limit && (more || i < (after?.spendLimit ?? 0))} past={first(i)} lit={spot !== undefined && i === takes ? { hot: over, strong: spot.strong } : null} {...(more && i === takes ? { now: putNow } : {})} wakes={wakes} u={u} reduced={reduced} />;
        if (uid === undefined || m.faceOf(uid) === null) return [slot];
        const lifted = dragging?.uid === uid;
        return [
          <SlotCard key={uid} m={m} uid={uid} r={r} i={i} past={first(i) !== undefined} struck={onlyLost.get(uid)} earns={earns.get(uid)} waste={s !== null && wasted.includes(uid) ? wasteWhy(s, enc, m.faceOf(uid)!.symbols) : null} hidden={lifted} reduced={reduced} />,
          ...(lifted ? [slot] : []),
        ];
      })}
      {layout.phone !== true && (slips !== undefined ? [slips] : slots).map((r, i) => <Clip key={`wire${i}`} className="enc-paper-clip" style={{ left: r.x + r.w / 2 - 12, top: r.y - 32 }} />)}
      {/* On the phone the last man's plate stands over END TURN: the rule and the pay go under the bar, over the heads,
          from its right end so the widest case leaves them clear. */}
      {layout.phone === true && (
        <div data-region="clip-rule" className="enc-rule" style={{ right: layout.backdrop.w - right(layout.runBar) + 4, maxWidth: right(layout.runBar) - right(layout.band) - 8, top: layout.runBar.y + layout.runBar.h }}>
          {rule}
        </div>
      )}
      <div data-region="clip-rows" className={layout.phone === true ? undefined : "enc-on-file"} style={{ position: "absolute", ...rowsAt, display: "flex", flexWrap: "wrap", overflow: "hidden", zIndex: 2, ...(layout.phone === true ? ({ "--cut": "var(--panel)" } as object) : {}) }}>
        <div ref={rows} style={{ flex: "0 0 100%", minWidth: 0, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: rowsAt.justifyContent, gap: 6 * u, fontFamily: "var(--font-display)", fontSize: Math.max(12, 18 * u), lineHeight: 1 }}>
        {layout.phone !== true && rule}
        {/* Who is coming in stands where a phone has its rule, so what this turn costs him stands by END TURN there too. */}
        {layout.phone === true && !asking && <GoneNow m={m} closes={closes} />}
        {enc.bothSpends.length > 0 && (
          <Part key="both" tip={bothWords(enc.bothSpends)} reduced={reduced} attrs={{ "data-both-uid": enc.bothSpends.map((b) => b.uid).join(" ") }} style={{ padding: `${2 * u}px ${4 * u}px`, border: "1.5px dotted currentColor", borderRadius: 4, ...(layout.phone === true ? { flexWrap: "wrap", justifyContent: "flex-end", maxWidth: layout.endTurn.w } : {}) }}>
            <Sym name="link" size={sym} />
            {summed(enc.bothSpends, onlyLost).map(({ symbol, n, lost: gone }) => (
              <span key={`${symbol}${gone}`} data-both-symbol={symbol} style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
                {gone ? <StruckSym sym={symbol} size={sym} color="currentColor" /> : <Sym name={CARD_SYMBOL[symbol]} size={sym} />}
                {n > 1 && n}
              </span>
            ))}
          </Part>
        )}
        {enc.nextPlayHasBoth && (
          <Part tip={{ page: "t:both", title: "Next card has Both", line: "The next card you play is also spent when you end your turn." }} reduced={reduced} attrs={{ "data-next-both": "true" }}>
            <Sym name="link" size={sym} />
            <Sym name="next" size={sym} />
          </Part>
        )}
        {enc.twice !== undefined && (
          <Part key="today" tip={todayWords(enc.twice)} reduced={reduced} family="case" u={u} attrs={{ "data-slept": "today" }}>
            <TwiceSign size={sym} today />
          </Part>
        )}
        {sleeps !== undefined && (
          <Part key="tomorrow" tip={tomorrowWords(sleeps, spent.length > 0)} reduced={reduced} family={spent.length > 0 ? "hurt" : "board"} u={u} attrs={{ "data-slept": spent.length > 0 ? "lost" : "tomorrow" }} style={{ outline: "1.5px dashed currentColor", outlineOffset: -3 }}>
            <TwiceSign size={sym} lost={spent.length > 0} />
            <Sym name="chevron" size={sym} />
          </Part>
        )}
        {held.symbols.length + held.wilds > 0 && (
          <Part tip={{ page: "t:held", title: "Saved for the next steps", line: `${held.symbols.length + held.wilds === 1 ? "It goes" : "They go"} on the next steps when they open.` }} reduced={reduced} family="board" u={u} attrs={{ "data-held": held.symbols.length + held.wilds }} style={{ borderStyle: "dashed" }}>
            <PoolSyms pool={held} size={sym} struck={false} />
            <Sym name="chevron" size={sym} />
          </Part>
        )}
        {lost !== null && (
          <Part tip={{ page: "t:spend", title: "Lost", line: s === null ? "" : lostWhy(s, enc, poolWords(lost)) }} reduced={reduced} family="hurt" u={u} attrs={{ "data-lost": lost.symbols.length + lost.wilds }}>
            <PoolSyms pool={lost} size={sym} struck />
          </Part>
        )}
        {wild !== null && (
          <Part key="wild" tip={wild.tip} clickHolds reduced={reduced} u={u} {...(onFile ? {} : { family: wild.is === "comes" ? ("case" as const) : ("board" as const) })} attrs={wild.attrs} style={wild.is === "near" ? { borderStyle: "dashed" } : onFile ? { padding: `${3 * u}px 0`, color: "var(--on-paper)" } : {}}>
            {KINDS.map((k) => (
              <Sym key={k} name={k as SymbolName} size={Math.max(layout.phone === true ? 17 : 14, 19 * u)} style={{ transition: "opacity 160ms", ...(wild.is === "comes" ? { color: "var(--glyph)" } : {}), opacity: kinds.has(k) ? 1 : wild.is === "near" && adds.has(k) ? 0.75 : wild.is === "comes" ? 0.3 : 0.42, ...(wild.is === "near" && adds.has(k) && !kinds.has(k) ? { outline: "1.5px dashed currentColor", outlineOffset: 1, borderRadius: 3 } : {}) }} />
            ))}
            <span data-preview={wild.is === "comes" ? "true" : undefined} style={{ display: "inline-flex", alignItems: "center", gap: 1, marginLeft: 2, opacity: wild.is === "comes" ? 1 : wild.is === "near" ? 0.6 : 0.42 }}>
              +{wild.n}
              <Sym name="wild" size={sym} />
            </span>
          </Part>
        )}
        {s !== null && floorLands > 0 && (
          <Part tip={{ page: "t:floor", title: `+${floorLands} wild`, line: badHandWhy(s, spent.length + enc.bothSpends.length + (enc.early?.length ?? 0)) }} clickHolds reduced={reduced} family="case" u={u} attrs={{ "data-floor": floorLands, "data-preview": "true" }}>
            +{floorLands}
            <Sym name="wild" size={sym} style={{ color: "var(--glyph)" }} />
          </Part>
        )}
        {s !== null && matches > 0 && (
          <Part tip={{ page: "t:spend", title: `+${matches} wild`, line: `Two symbols that fit nothing make 1 wild.${(s.matched?.left ?? 0) > 0 ? ` ${s.matched!.left} waits for another.` : ""}` }} clickHolds reduced={reduced} family="case" u={u} attrs={{ "data-matched": matches, "data-preview": "true" }}>
            +{matches}
            <Sym name="wild" size={sym} style={{ color: "var(--glyph)" }} />
          </Part>
        )}
        {layout.phone !== true && status}
        {layout.phone !== true && question}
        </div>
      </div>
      {/* On a phone the foes' marks share the row over the clip, so the question stands over them on the forecast's paper,
          under their HP (the hosted phone build, 2026-12-20: its first half lay under the forecast). Why a press was
          refused stands there too: in the rows it lay under the marks (a case by touch, 2026-12-23). */}
      {layout.phone === true && (asking || snap.status !== null) && (
        <div data-region={asking ? "end-turn-question" : "refused-why"} className="paper enc-receipt" style={{ position: "absolute", right: layout.backdrop.w - right(layout.endTurn), bottom: layout.backdrop.h - layout.clip.y + 4, zIndex: "var(--z-inspect)", padding: "4px 10px", border: "var(--stroke) solid var(--ink)", boxShadow: "var(--shadow-hard)" }}>
          {asking ? question : status}
        </div>
      )}
      <UndoPress layout={m.layout} reduced={reduced} />
      <div
        data-region="end-turn"
        data-waiting={pending ? "true" : undefined}
        data-dealing={dealing ? "true" : undefined}
        data-guide={guideMarks(snap)?.end === true ? "end" : undefined}
        style={at(layout.endTurn, { display: "flex", flexDirection: "column", zIndex: 2, transition: "filter 160ms", filter: dealing ? "brightness(0.55)" : undefined })}
        onClickCapture={(e) => {
          // SPEC §6.8: a press right after a drop never ends the turn. (Nor does the release of a hold: Tip.tsx takes it.)
          if (store.clock.now() - drag.lastDropAt < DROP_QUIET_MS) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        {guard !== null && !armed && !asking && key !== null ? (
          <button
            type="button"
            {...said}
            className={pennant ? "pennant" : undefined}
            data-control="end-turn-arm"
            data-move-on="end-turn"
            data-arms={guard}
            data-action-key={key}
            data-action-name={store.nameOf(key)}
            aria-label={store.nameOf(key)}
            data-danger={guard === "kills" ? "true" : undefined}
            onClick={() => pressEndTurn(store, snap)}
            style={{ flex: 1, fontSize: END_FS }}
          >
            <EndFace label={label} costs={costs} state={guard === "kills" ? "armed" : "ready"} w={layout.endTurn.w} h={layout.endTurn.h} prompt={label !== "END TURN"} />
          </button>
        ) : asking ? (
          // Both buttons take the row's height, so the pennant's label stands in the middle of its cloth. Regression
          // (2026-12-03, VERIFY-client-b): `.row` sat END ANYWAY at its content's height and the label on the top edge.
          <div className="row" style={{ flex: 1, gap: 6, flexWrap: "nowrap", alignItems: "stretch" }}>
            <UiButton onClick={() => store.disarmEndTurn()} data={{ control: "end-turn-back" }}>
              BACK
            </UiButton>
            <ActionButton actionKey={key} className={pennant ? "pennant" : undefined} moveOn="end-turn" style={{ flex: 1, fontSize: "var(--fs-lg)", borderWidth: "var(--stroke)" }}>
              <EndFace label="END ANYWAY" state={legal ? "ready" : "off"} w={layout.endTurn.w - 56} h={layout.endTurn.h} prompt />
            </ActionButton>
          </div>
        ) : (
          <ActionButton actionKey={key} tip={said} danger={armed} className={pennant ? "pennant" : undefined} moveOn="end-turn" style={{ flex: 1, fontSize: END_FS, borderWidth: "var(--stroke)" }}>
            {/* A choice pending keeps the ready cloth: the turn goes on after the choice (the owner's first game,
                2026-12-06: the slate "off" cloth under the scry tray read as the turn being over). */}
            <EndFace label={label} costs={costs} state={armed ? "armed" : legal || pending ? "ready" : "off"} w={layout.endTurn.w} h={layout.endTurn.h} prompt={label !== "END TURN"} />
          </ActionButton>
        )}
        {pending && <EndTurnWaits />}
      </div>
    </>
  );
}
