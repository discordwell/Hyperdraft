// Study (SPEC §7.5), read by eye (screen R4, 2026-12-05): each card Study can
// upgrade, once, as its upgraded face with what the upgrade changes marked on
// the face (the old words and cost struck beside the new); the card is the
// button that upgrades it. A card upgraded this visit stands with a tick.
// The header is STUDY, the upgrades left as pips, and DONE. The old screen
// showed each card twice, its new text a third time and a button naming it
// again: 152 to 229 words (screen look 3).
// Study as a place (office-and-city.md §5.1): the act's room behind the panel, Act 1 the desk lamp at home, Act 2 the
// Public Library's basement, Act 3 the Athenaeum's reading room.

import type { CardView, Observation } from "@yard/core";
import { actionKey } from "@yard/core";
import type { JournalEntry } from "../shared/session/journal.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { CountPips, Fact, RunScreen } from "./parts.tsx";
import { Art } from "../shared/ui/Art.tsx";
import { DayMark, LookBack } from "./hub/dayoff.tsx";

/** The room Study is taken in, by act (§5). */
export const STUDY_ROOM: Readonly<Record<number, string>> = { 1: "duty/study", 2: "dayoff/library", 3: "bg/case/the_reading_room" };

/** The uids upgraded since the visit began: upgrade entries after the journal's last Study. */
export function upgradedThisVisit(journal: readonly JournalEntry[], deck: readonly CardView[]): readonly CardView[] {
  const start = journal.findLastIndex((e) => e.key === actionKey({ t: "offDuty", what: "study" }));
  if (start < 0) return [];
  const keys = new Set(journal.slice(start + 1).map((e) => e.key));
  return deck.filter((c) => keys.has(actionKey({ t: "upgrade", card: c.uid })));
}

/** DONE: the one way out, with what it leaves unused in its tooltip. */
function Done(props: { readonly actionKey: string | null; readonly left: number }) {
  const tip = useTip({ title: "Done studying", line: props.left > 0 ? `${props.left} ${props.left === 1 ? "upgrade goes" : "upgrades go"} unused. The day ends.` : "The day ends." });
  return (
    <ActionButton actionKey={props.actionKey} className="btn-big" tip={tip}>
      DONE
    </ActionButton>
  );
}

/** A card Study can upgrade: its upgraded face with the changes marked, pressed to upgrade it. */
function Upgrade(props: { readonly now: CardView; readonly up: CardView; readonly actionKey: string | null; readonly act: number }) {
  const tip = useTip({ title: `Upgrade ${props.now.name}`, line: "Press it to upgrade it: the struck words and cost become the marked ones." });
  return (
    <ActionButton actionKey={props.actionKey} className="study-card" tip={tip}>
      <ScaledCard face={props.up} was={props.now} act={props.act} tips={false} />
    </ActionButton>
  );
}

/**
 * `look`: Study as entering would show it, the day off not yet taken (the owner, 2026-12-06): BACK for DONE, and the
 * first card pressed takes the day off and upgrades it (run/hub/dayoff.tsx's DayOffLook routes the press).
 */
export function Study(props: { readonly look?: Observation } = {}) {
  const store = useStore();
  const snap = useSnap();
  const look = props.look !== undefined;
  const obs = props.look ?? snap.shown;
  if (obs === null || obs.screen.view !== "study") return null;
  const s = obs.screen;
  const act = obs.run.act;
  const deck = new Map<number, CardView>(obs.run.deck.map((c) => [c.uid, c]));
  const done = look ? [] : upgradedThisVisit(snap.journal, obs.run.deck);
  const per = store.game.content.economy.studyUpgrades;
  return (
    <RunScreen region="study">
      <div className="room-pic" data-room={STUDY_ROOM[act]}>
        <Art assetKey={STUDY_ROOM[act] ?? "duty/study"} act={act} fit="cover" />
      </div>
      <div className="col" style={{ position: "absolute", inset: 0, gap: 0 }}>
        <header className="row study-head">
          <h1 style={{ fontSize: "calc(var(--fs-xl) * 1.5)" }}>STUDY</h1>
          <CountPips on={s.left} of={Math.max(per, s.left)} tip={{ title: `${s.left} ${s.left === 1 ? "upgrade" : "upgrades"} left`, line: "Press a card to upgrade it." }} data={{ left: s.left }} />
          <DayMark off="study" taken={!look} />
          <span style={{ flex: 1 }} />
          {look ? <LookBack /> : <Done actionKey={keyOf(obs, "finishStudy")} left={s.left} />}
        </header>
        <div className="study-grid">
          {s.upgrades.map((up) => {
            const now = deck.get(up.uid);
            if (now === undefined) return null;
            return (
              <div key={up.uid} className="study-slot" data-card-uid={up.uid}>
                <Upgrade now={now} up={up} act={act} actionKey={keyOf(obs, "upgrade", (a) => a.card === up.uid)} />
              </div>
            );
          })}
          {done.map((c) => (
            <div key={`done${c.uid}`} className="study-slot" data-card-uid={c.uid} data-done="true">
              <ScaledCard face={c} act={act} tips={false} />
              <span className="plus-stamp">
                <Fact sym="tick" tone="ink" size={30} tip={{ title: "Upgraded", line: `${c.name} was upgraded on this visit.` }} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </RunScreen>
  );
}
