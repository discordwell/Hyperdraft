// A day off as a place (office-and-city.md §1.5, §5): what it gives as a symbol and a number, why it is closed today,
// and its look, which shows the day off before it is taken (the owner, 2026-12-06). The client keeps no rule of its own
// about when a day off may be taken: a place is open exactly when its action is legal, and a closed one shows a padlock
// and says the observation's own reason under the pointer (`offDutyNot`, ruling 22), in the words table's sentences.

import type { CSSProperties } from "react";
import { useContext, useMemo } from "react";
import type { BoardView, Observation } from "@yard/core";
import { actionNames } from "@yard/protocol";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { keyOf } from "../../shared/app/legal.ts";
import type { Frame } from "../../shared/layout/screens.ts";
import type { LookRoute } from "../../shared/ui/Button.tsx";
import { ActionButton, LookRouteContext } from "../../shared/ui/Button.tsx";
import { Fence } from "../Fence.tsx";
import { Rest } from "../Rest.tsx";
import { Study } from "../Study.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { Fact } from "../parts.tsx";
import { Sym } from "../../shared/ui/Sym.tsx";
import { OFF_DUTY_PAGE, OFF_DUTY_SYM } from "../Calendar.tsx";
import type { DayOffKind } from "./places.ts";
import { dayOffPlace } from "./places.ts";
import { offDutyWhyNot } from "./day-off-why.ts";
import { mustToday } from "./way-on.ts";

/**
 * What Rest heals and how many cards Study upgrades, for each board drawn, each as the engine gives it with the relics
 * owned; kept so a board still shown says what it said.
 */
const dutyPreviews = new WeakMap<Observation, { readonly study: number | null }>();

export type DayOffFacts = {
  readonly off: DayOffKind;
  readonly key: string | null;
  readonly sym: "heal" | "upgrade" | "coin";
  /** The number beside its symbol: the heal, the upgrades. The shop has none: his purse there read as its price (12-23). */
  readonly n: string | null;
  readonly title: string;
  /** Where it is and what it gives; `line` says what it takes too. */
  readonly gives: string;
  readonly line: string;
  readonly whyNot: string;
};

const TITLE: Readonly<Record<DayOffKind, string>> = { rest: "Rest", study: "Study", fence: "Shop" };

/** A day off's facts on the board shown now, or on `of`, one that is only looked at. */
export function useDayOff(off: DayOffKind, of?: Observation): DayOffFacts {
  const store = useStore();
  const snap = useSnap();
  const obs = of ?? (snap.shown ?? snap.obs)!;
  const live = obs === snap.obs;
  if (off === "study" && live && !dutyPreviews.has(obs)) {
    const session = store.currentSession();
    dutyPreviews.set(obs, { study: session?.previewStudy() ?? null });
  }
  const board = obs.screen.view === "board" ? obs.screen : null;
  const key = keyOf(obs, "offDuty", (a) => a.what === off);
  const place = dayOffPlace(obs.run.act, off);
  // Rule 110's heal as the board states it (gameplay-client-asks.md, BoardView.restHeals): the page never steps the
  // engine on a board frame to learn it.
  const rest = board === null ? null : { heal: board.restHeals, after: obs.run.hp + board.restHeals };
  // Study's count as the engine's Study gives it, with the relics owned (screen look 5, defect 2: the base economy's
  // number while the Forged Library Card made it one more).
  const study = dutyPreviews.get(obs)?.study ?? null;
  const heal = rest?.heal ?? 0;
  const line =
    off === "rest"
      ? heal === 0
        ? `${place}. You are at full HP.`
        : `${place}. You heal ${heal} HP.`
      : off === "study"
        ? `${place}. ${study === null ? "Upgrade cards." : `Upgrade ${study} ${study === 1 ? "card" : "cards"}.`}`
        : `${place}. Buy cards and relics, or get rid of a card.`;
  return {
    off,
    key,
    sym: OFF_DUTY_SYM[off],
    n: off === "rest" ? `+${heal}` : off === "study" ? (study === null ? "" : String(study)) : null,
    title: TITLE[off],
    gives: line,
    // The owner, 2026-12-06: a day off is looked at before it is taken.
    line: `${line} ${off === "rest" ? "It takes" : off === "study" ? "Looking is free, but your first upgrade takes" : "Looking is free, but buying something or taking out a card takes"} today and one of your days off.`,
    whyNot: board === null ? "Not today." : offDutyWhyNot(board),
  };
}

/** The same sign on a map that is only looked at (MapOver.tsx): it says what is there and takes no press. */
export function DayOffThere(props: { readonly off: DayOffKind; readonly obs: Observation }) {
  const d = useDayOff(props.off, props.obs);
  const tip = useTip({ title: d.title, line: d.gives, page: OFF_DUTY_PAGE[props.off] });
  return (
    <span {...tip} className="sign" data-dayoff={props.off} role="img" aria-label={`${d.title}. ${d.gives}`}>
      <Sym name={d.sym} size={18} style={{ "--cut": "var(--ink)" } as CSSProperties} />
      {d.title}
    </span>
  );
}

/**
 * A day off's sign: its symbol and number, pressed to look in (the owner, 2026-12-06); a padlock with why under the
 * pointer when it is not allowed today (W4). It says what the day off is, SHOP, never the building (VOICE.md rule 4; the
 * words build's lookers, 2026-12-09: the map's button read THE PAWNSHOP).
 */
export function DayOffSign(props: { readonly off: DayOffKind; readonly className?: string }) {
  const store = useStore();
  const d = useDayOff(props.off);
  const open = d.key !== null;
  const tip = useTip(open ? { title: d.title, line: d.line, page: OFF_DUTY_PAGE[props.off] } : { title: `${d.title}: closed today`, line: d.whyNot, page: OFF_DUTY_PAGE[props.off] });
  if (open)
    return (
      <span className="dayoff-sign" data-dayoff={props.off}>
        <button type="button" {...tip} className={props.className ?? "sign"} data-ask-off={props.off} onClick={() => store.askDayOff(props.off)}>
          <Fact sym={d.sym} n={d.n} tone="paper" size={18} focusable={false} tip={{ title: d.title, line: d.line, page: OFF_DUTY_PAGE[props.off] }} />
          {d.title}
        </button>
      </span>
    );
  if (props.off !== "rest")
    return (
      // Closed today, still looked in: Study's upgrades and the Fence's wares, nothing pressable (peek look, defect 11).
      <span className="dayoff-sign" data-dayoff={props.off} data-closed="true">
        <button type="button" {...tip} className={props.className ?? "sign"} data-ask-off={props.off} aria-label={`${d.title}: closed today. ${d.whyNot} Press to look anyway.`} onClick={() => store.askDayOff(props.off)}>
          <Fact sym={d.sym} n={null} tone="paper" size={18} focusable={false} tip={{ title: d.title, line: d.line, page: OFF_DUTY_PAGE[props.off] }} />
          {d.title}
          <span className="closed-mark" data-padlock="true" aria-hidden="true">
            <Sym name="closed" size={16} />
          </span>
        </button>
      </span>
    );
  return (
    // A disabled button takes no pointer and no focus, so a closed sign's words ride the span around it.
    <span {...tip} className="dayoff-sign" data-dayoff={props.off} data-closed="true" role="img" aria-label={`${d.title}: closed today. ${d.whyNot}`}>
      <ActionButton actionKey={null} className={props.className ?? "sign"}>
        <Fact sym={d.sym} n={null} tone="paper" size={18} focusable={false} tip={{ title: d.title, line: d.line, page: OFF_DUTY_PAGE[props.off] }} />
        {d.title}
        <span className="closed-mark" data-padlock="true" aria-hidden="true">
          <Sym name="closed" size={16} />
        </span>
      </ActionButton>
    </span>
  );
}

/** Why the day off looked at can't be taken today, or null where it can. */
export const useClosed = (): string | null => useContext(LookRouteContext)?.closed ?? null;

/**
 * Whether the day off on screen is taken: its symbol alone while it is only looked at (nothing spent until the first
 * upgrade, purchase or removal; first-run.new.md 39: no LOOKING label), DAY TAKEN after (the owner, 2026-12-06: "I
 * should be able to back out if I want to check the study to see what I can upgrade before forcing a spend").
 */
export function DayMark(props: { readonly off: DayOffKind; readonly taken: boolean }) {
  const first = props.off === "study" ? "your first upgrade" : props.off === "fence" ? "your first purchase or removal" : "resting";
  // A closed day's look (peek look, defect 11): read only, the padlock with why.
  const closed = useClosed();
  if (closed !== null)
    return (
      <span className="day-mark" data-day-mark="closed">
        <Fact sym="closed" tone="paper" size={22} tip={{ title: "Closed today", line: closed }} />
        {closed}
      </span>
    );
  // The Fence's own symbol is a dollar: alone in its frame under his hands it read as a slot to pay into.
  if (!props.taken && props.off === "fence") return null;
  // The words belong to the mark: they are explained with it, and the wiki's names keep off them.
  if (props.taken)
    return (
      <span className="day-mark" data-day-mark="taken">
        <Fact sym="tick" tone="paper" size={22} tip={{ page: OFF_DUTY_PAGE[props.off], title: "Day off taken", line: "It took today and one of your days off." }}>
          DAY TAKEN
        </Fact>
      </span>
    );
  return (
    <span className="day-mark" data-day-mark="look">
      <Fact
        sym={OFF_DUTY_SYM[props.off]}
        tone="paper"
        size={22}
        tip={{ page: OFF_DUTY_PAGE[props.off], title: "Just looking", line: `Looking is free until you ${props.off === "study" ? "upgrade a card" : props.off === "fence" ? "buy or remove something" : "rest"}.` }}
      />
    </span>
  );
}

/** BACK out of a look: the day off untaken. */
export function LookBack() {
  const store = useStore();
  const tip = useTip({ page: "t:off-duty", title: "Back", line: "Leave without taking the day off." });
  return (
    <button type="button" {...tip} className="btn-big" data-control="look-back" data-move-on="back" onClick={() => store.askDayOff(null)}>
      BACK
    </button>
  );
}

/** The heal Rest gives, before it is taken: the scene, the heal, BACK and REST. */
function RestLook(props: { readonly frame: Frame }) {
  const d = useDayOff("rest");
  const heal = Number(d.n?.slice(1));
  return (
    <Rest frame={props.frame} heal={heal} look>
      <span className="row" style={{ gap: 10, flexWrap: "nowrap" }}>
        <LookBack />
        <ActionButton actionKey={d.key} className="btn-big" moveOn="rest">
          REST
        </ActionButton>
      </span>
    </Rest>
  );
}

/** Study or the Fence as entering would show it, its controls taking the day off with their first press. */
function ScreenLook(props: { readonly off: "study" | "fence"; readonly frame: Frame }) {
  const store = useStore();
  const whyNot = useDayOff(props.off).whyNot;
  const session = store.currentSession();
  const open = session?.lookDayOff(props.off) ?? null;
  // A closed day looks too, nothing in it pressable (peek look, defect 11: the lamp and the Fence's sign only lit up).
  const look = open ?? session?.lookClosedDayOff(props.off) ?? null;
  const closed = open === null ? whyNot : null;
  const route = useMemo<LookRoute | null>(() => {
    if (look === null) return null;
    const names = new Map(actionNames(look).map((n) => [n.legal.key as string, n.name]));
    if (closed !== null) return { isLegal: () => false, nameOf: (k) => names.get(k) ?? k, press: () => undefined, closed };
    return { isLegal: (k) => names.has(k), nameOf: (k) => names.get(k) ?? k, press: (k) => void store.takeDayOff(k), closed: null };
  }, [look, closed, store]);
  if (look === null || route === null) return null;
  return <LookRouteContext.Provider value={route}>{props.off === "study" ? <Study look={look} frame={props.frame} /> : <Fence frame={props.frame} look={look} />}</LookRouteContext.Provider>;
}

/**
 * A day off's place opens its look (the owner, 2026-12-06, BRIEF 5.9; it replaces the question the hub look's fix
 * asked, defect 2): Study's upgrades, the Fence's wares, prices and removal, or Rest's heal, as taking it would show
 * them, with nothing spent. BACK or Esc goes back with the day unspent; the first upgrade, purchase or removal (or
 * REST) takes the day off, and the screen then says DAY TAKEN. Looking again shows the same wares: the look rolls
 * nothing (core's lookOffDuty). `moves`: it is on its way out of its place or back, and his things lie over it (HisGoes.tsx).
 */
export function DayOffLook(props: { readonly off: DayOffKind; readonly frame: Frame; readonly moves: boolean }) {
  return (
    <div className="dayoff-look" data-region="dayoff-look" data-look={props.off} data-his={props.moves ? "away" : undefined}>
      {props.off === "rest" ? <RestLook frame={props.frame} /> : <ScreenLook off={props.off} frame={props.frame} />}
    </div>
  );
}

/**
 * Why a lead followed today loses him a day off, `keep` the leads that do not. Regression (a stranger, 2026-12-24): "Take
 * one today, or you lose one: the days run out" was read twice and not believed, with four days still to come; that no two
 * are taken running, he learned from the next day's padlock.
 */
function losesOne(board: BoardView, keep: readonly string[]): string {
  const ways = [...(board.offDutyNot === null ? [board.offDutyUsable === 1 ? "take it today" : "take one today"] : []), ...(keep.length === 0 ? [] : [`follow ${keep.join(" or ")}`])];
  return `You can't take a day off two days running. Unless you ${ways.join(" or ")}, there won't be days enough for ${board.offDutyUsable === 1 ? "it" : `all ${board.offDutyUsable}`}.`;
}

/**
 * Why none is left: a lead takes the last day there was for one, or they are spent. Regression (a player by thumb,
 * 2026-12-28): he had come to the last free day with one to take, and the calendar said only that two never run together.
 */
function noneFits(board: BoardView): string {
  const must = mustToday(board);
  return must !== null && board.offDutyLeft > 0 ? `${must} After it, no day of this act is left to take off.` : "Resting, studying and shopping took them, a whole day each, or the act has no room for another.";
}

/**
 * How many days off can still be taken in the act (rule 109: one the days left have no room for is not his to spend), where
 * the days are chosen: beside the map's row of days, and on the calendar in the office. In red on a day when going out on a
 * lead would lose him one, its words say which. Regression (a player's first half hour, 2026-12-23): how many were left was
 * written nowhere but in the shop.
 */
export function DaysOff(props: { readonly board: BoardView; readonly size: number; readonly ground: "paper" | "dark" }) {
  const { offDutyUsable: usable, offDutyLosers: losers, leads } = props.board;
  const loses = losers.length > 0;
  const line = loses ? losesOne(props.board, leads.filter((l) => !losers.includes(l.lead)).map((l) => `“${l.title}”`)) : usable === 0 ? noneFits(props.board) : "Resting, studying and shopping take a whole day each. You can't take a day off two days running.";
  return <Fact sym="dayOff" n={usable} size={props.size} tone={loses ? "hot" : props.ground === "dark" ? "paper" : "ink"} tip={{ title: `${usable === 0 ? "No" : usable} ${usable === 1 ? "day" : "days"} off left`, line }} data={{ "off-duty-left": usable, ...(loses ? { "loses-one": "true" } : {}) }} />;
}
