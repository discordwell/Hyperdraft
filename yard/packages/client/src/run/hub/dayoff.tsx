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

/** A day off's sign: its symbol and number, pressed to take the day; CLOSED with why when it is not allowed today. */
export function DayOffSign(props: { readonly off: DayOffKind; readonly label: string; readonly className?: string }) {
  const d = useDayOff(props.off);
  const open = d.key !== null;
  const tip = useTip(open ? { title: d.title, line: d.line } : { title: `${d.title}: closed today`, line: d.whyNot });
  return (
    // A disabled button takes no pointer and no focus, so a closed sign's words ride the span around it.
    <span {...(open ? {} : tip)} className="dayoff-sign" data-dayoff={props.off} data-closed={open ? undefined : "true"} role={open ? undefined : "img"} aria-label={open ? undefined : `${d.title}: closed today. ${d.whyNot}`}>
      <ActionButton actionKey={d.key} className={props.className ?? "sign"} tip={open ? tip : undefined} reason={d.whyNot}>
        <Fact sym={d.sym} n={open ? d.n : null} tone="paper" size={18} focusable={false} tip={{ title: d.title, line: d.line }} />
        {props.label}
        {!open && <span className="closed-mark">CLOSED</span>}
      </ActionButton>
    </span>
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
