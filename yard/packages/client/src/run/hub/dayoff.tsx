// A day off as a place (office-and-city.md §1.5, §5): the action it sends, what it gives as a symbol and a number,
// and why it is closed today. The client keeps no rule of its own about when a day off may be taken: a place is open
// exactly when its action is legal, and a closed one says the observation's own reason (`offDutyNot`, ruling 22).

import type { BoardView, Observation } from "@yard/core";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { keyOf } from "../../shared/app/legal.ts";
import { ActionButton } from "../../shared/ui/Button.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { CountPips, Fact } from "../parts.tsx";
import { OFF_DUTY_SYM } from "../Calendar.tsx";
import type { DayOffKind } from "./places.ts";
import { dayOffPlace } from "./places.ts";

/** Why no day off may be taken today, from the observation: its own sentence where it gives one, else none left, else the lead that must be followed. */
export function offDutyWhyNot(board: BoardView): string {
  if (board.offDutyNot !== null) return board.offDutyNot;
  if (board.offDutyLeft === 0) return "No days off are left in this act.";
  if (board.mustFollow !== null) return "A lead must be followed today.";
  return "Not today.";
}

/** Rest's preview for each board drawn, kept so a board still shown says what it said. */
const restPreviews = new WeakMap<Observation, { readonly heal: number; readonly after: number } | null>();

export type DayOffFacts = {
  readonly off: DayOffKind;
  readonly key: string | null;
  readonly sym: "heal" | "upgrade" | "coin";
  /** The number beside its symbol: the heal, the upgrades, your gold. */
  readonly n: string;
  readonly title: string;
  readonly line: string;
  readonly whyNot: string;
};

const TITLE: Readonly<Record<DayOffKind, string>> = { rest: "Rest", study: "Study", fence: "The Fence" };

/** A day off's facts on the board shown now. */
export function useDayOff(off: DayOffKind): DayOffFacts {
  const store = useStore();
  const snap = useSnap();
  const obs = (snap.shown ?? snap.obs)!;
  const live = obs === snap.obs;
  if (off === "rest" && live && !restPreviews.has(obs)) restPreviews.set(obs, store.currentSession()?.previewRest() ?? null);
  const board = obs.screen.view === "board" ? obs.screen : null;
  const key = keyOf(obs, "offDuty", (a) => a.what === off);
  const economy = store.game.content.economy;
  const place = dayOffPlace(obs.run.act, off);
  const rest = restPreviews.get(obs) ?? null;
  const heal = rest?.heal ?? 0;
  const line =
    off === "rest"
      ? heal === 0
        ? `${place}. You are at full HP.`
        : `${place}. Heal ${heal}, to ${rest?.after ?? obs.run.hp} of ${obs.run.maxHp}.`
      : off === "study"
        ? `${place}. Upgrade ${economy.studyUpgrades} cards.`
        : `${place}. Buy cards and relics, or get rid of a card. You have ${obs.run.gold} gold.`;
  return {
    off,
    key,
    sym: OFF_DUTY_SYM[off],
    n: off === "rest" ? `+${heal}` : off === "study" ? String(economy.studyUpgrades) : String(obs.run.gold),
    title: TITLE[off],
    line: `${line} Uses the day and one day off.`,
    whyNot: board === null ? "Not today." : offDutyWhyNot(board),
  };
}

/** A day off's sign: its symbol and number, pressed to ask about the day (hub look, defect 2); CLOSED with why when it is not allowed today. */
export function DayOffSign(props: { readonly off: DayOffKind; readonly label: string; readonly className?: string }) {
  const store = useStore();
  const d = useDayOff(props.off);
  const open = d.key !== null;
  const tip = useTip(open ? { title: d.title, line: d.line } : { title: `${d.title}: closed today`, line: d.whyNot });
  if (open)
    return (
      <span className="dayoff-sign" data-dayoff={props.off}>
        <button type="button" {...tip} className={props.className ?? "sign"} data-ask-off={props.off} onClick={() => store.askDayOff(props.off)}>
          <Fact sym={d.sym} n={d.n} tone="paper" size={18} focusable={false} tip={{ title: d.title, line: d.line }} />
          {props.label}
        </button>
      </span>
    );
  return (
    // A disabled button takes no pointer and no focus, so a closed sign's words ride the span around it.
    <span {...tip} className="dayoff-sign" data-dayoff={props.off} data-closed="true" role="img" aria-label={`${d.title}: closed today. ${d.whyNot}`}>
      <ActionButton actionKey={null} className={props.className ?? "sign"} reason={d.whyNot}>
        <Fact sym={d.sym} n={null} tone="paper" size={18} focusable={false} tip={{ title: d.title, line: d.line }} />
        {props.label}
        <span className="closed-mark">CLOSED</span>
      </ActionButton>
    </span>
  );
}

/** The word on the button that takes a day off once asked. */
const TAKE: Readonly<Record<DayOffKind, string>> = { rest: "REST", study: "STUDY", fence: "GO IN" };

/**
 * The question a day off's place asks before it spends the day (hub look, defect 2): what it gives as its symbol and
 * number, its line (where, what, and that it uses the day and one day off), and the button that takes it. A click off
 * the card, BACK or Esc puts it away.
 */
export function DayOffAskCard(props: { readonly off: DayOffKind }) {
  const store = useStore();
  const d = useDayOff(props.off);
  const idle = props.off === "rest" && d.n === "+0";
  return (
    <>
      <button type="button" className="pop-shade" data-control="close-ask" aria-label="Not today" onClick={() => store.askDayOff(null)} />
      <div className="dayoff-ask on-paper" role="dialog" aria-label={d.title} data-region="dayoff-ask" data-ask={props.off} data-idle={idle ? "true" : undefined}>
        <div className="ask-head">
          <Fact sym={d.sym} n={d.n} tone="ink" size={34} tip={{ title: d.title, line: d.line }} />
          <span className="ask-title">{d.title}</span>
        </div>
        <p className="ask-line">{d.line}</p>
        <div className="ask-go">
          <button type="button" data-control="ask-back" onClick={() => store.askDayOff(null)}>
            BACK
          </button>
          <ActionButton actionKey={d.key} className="btn-big">
            {TAKE[props.off]}
          </ActionButton>
        </div>
      </div>
    </>
  );
}

/** The days off left in the act as pips (rule 109): those the act's days no longer allow drawn hollow (ruling 22). */
export function DaysOffPips(props: { readonly board: BoardView }) {
  const store = useStore();
  const per = store.game.content.economy.offDutyPerAct;
  const left = props.board.offDutyLeft;
  const usable = props.board.offDutyUsable ?? left;
  return (
    <CountPips
      on={left}
      of={per}
      usable={usable}
      tip={{ title: `${left} ${left === 1 ? "day" : "days"} off left`, line: `${usable < left ? `The days left allow ${usable}. ` : ""}${per} days off an act: Rest, Study or the Fence.` }}
      data={{ "off-duty-left": left, "off-duty-usable": usable }}
    />
  );
}
