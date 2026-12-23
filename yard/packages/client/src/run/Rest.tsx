// Rest as a place (office-and-city.md §5.1): the office drawn up to the cot, the lamp dimmed, in every act (story v3
// 10.1). Before it is taken it is Rest's look (the owner, 2026-12-06): the heal it would give, still, with BACK and REST.
// Taken, it goes dark there, with the day off's line where the act has one, for the rest beat (store.ts restHold); the
// night's own picture follows (hub/Close.tsx), and what the rest heals fills his bar over it.

import type { ReactNode } from "react";
import type { ActNo } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import type { Frame } from "../shared/layout/screens.ts";
import { REST_DARK_MS, restLine } from "../shared/app/store.ts";
import { StoryLines } from "./hub/parts.tsx";
import { Fact } from "./parts.tsx";
import { RunBar } from "../shared/ui/RunBar.tsx";
import { DayMark } from "./hub/dayoff.tsx";
import { OfficeStill } from "./hub/Office.tsx";

export function Rest(props: { readonly frame: Frame; readonly heal?: number; readonly look?: boolean; readonly children?: ReactNode }) {
  const snap = useSnap();
  const heal = props.heal ?? 0;
  const look = props.look === true;
  const run = (snap.shown ?? snap.obs)?.run ?? null;
  const act = (run?.act ?? 1) as ActNo;
  const line = restLine(act);
  return (
    <div data-region={look ? "rest-look" : "rest"} className="rest-scene">
      <div className="hub-pic" data-to-the-cot={look ? "true" : undefined}>
        <OfficeStill frame={props.frame} act={act} day={run?.day ?? 1} />
      </div>
      {look && run !== null && (
        // The look keeps the run's bar, and says what the rest would do to your HP, and that nothing is spent yet. Its
        // story line (past tense, "I slept on the cot") waits for the rest itself. Regression (peek look, defect 7):
        // the look hid your HP and read as already rested.
        <RunBar style={{ position: "absolute", left: 0, right: 0, top: 0, height: 36, zIndex: 1 }} />
      )}
      {(look || line.length > 0) && (
        <div className="line" data-words={look ? undefined : "story"}>
          {look ? <DayMark off="rest" taken={false} /> : <StoryLines lines={line} />}
          {look && run !== null && (
            <>
              <span data-rest-heal={heal}>
                <Fact sym="heal" n={`+${heal}`} tone="ink" size={36} tip={heal > 0 ? { page: "t:rest", title: `Heal ${heal}`, line: "A day's rest." } : { page: "t:rest", title: "Full HP", line: "A day's rest, but you are at full HP already." }} />
              </span>
              <span data-rest-hp={run.hp} data-rest-after={Math.min(run.maxHp, run.hp + heal)}>
                <Fact sym="heart" n={`${run.hp} ▸ ${Math.min(run.maxHp, run.hp + heal)}/${run.maxHp}`} tone="ink" size={24} tip={{ page: "t:hp", title: `HP ${run.hp} to ${Math.min(run.maxHp, run.hp + heal)} of ${run.maxHp}`, line: "" }} />
              </span>
            </>
          )}
          {props.children}
        </div>
      )}
      {!look && <div className="dark falls-dark" style={{ ["--falls" as string]: `${REST_DARK_MS}ms` }} />}
    </div>
  );
}
