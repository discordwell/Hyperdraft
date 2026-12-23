// Rest as a place (office-and-city.md §5.1): the office zoomed to the cot, the lamp dimmed, in every act (story v3
// 10.1), the day off's line, and the heal rising as a heart and its number, for the rest beat: the rise and the line's
// reading time (store.ts restHold). The heal is the step's own `hp` event; a press skips it. Before it is taken, the same scene is Rest's look (the owner, 2026-12-06):
// the heal it would give, still, with BACK and REST.

import type { ReactNode } from "react";
import type { ActNo } from "@yard/core";
import { noirCity } from "@yard/content-noir";
import { useSnap } from "../shared/app/context.tsx";
import { restLine } from "../shared/app/store.ts";
import { Art } from "../shared/ui/Art.tsx";
import { healOf } from "./account.ts";
import { StoryLines } from "./hub/parts.tsx";
import { Fact } from "./parts.tsx";
import { RunBar } from "../shared/ui/RunBar.tsx";
import { DayMark } from "./hub/dayoff.tsx";
import { officeNow } from "./hub/city.ts";

/** The office picture's width over its height (Office.tsx draws it in a 1440 by 900 box). */
const OFFICE_ASPECT = 1440 / 900;

export function Rest(props: { readonly heal?: number; readonly look?: boolean; readonly children?: ReactNode } = {}) {
  const snap = useSnap();
  const heal = props.heal ?? healOf(snap.lastEvents);
  const look = props.look === true;
  const run = snap.obs?.run ?? null;
  const act = (run?.act ?? 1) as ActNo;
  const line = restLine(act);
  const [wx, wy, ww, wh] = officeNow().window;
  const share = (n: number): string => `${n * 100}%`;
  return (
    <div data-region={look ? "rest-look" : "rest"} className="rest-scene">
      <div className="hub-pic" style={{ inset: 0, transform: "scale(2.2)", transformOrigin: "86% 74%", filter: "brightness(0.6)", containerType: "size" }}>
        {/* The office covering the screen, with the act's view behind its window's glass as the office shows it.
            Regression (R3's look): the glass showed the page's ink, a blank pane over the cot in every act. */}
        <div style={{ position: "absolute", left: "50%", top: "50%", width: `max(100cqw, ${OFFICE_ASPECT * 100}cqh)`, aspectRatio: String(OFFICE_ASPECT), transform: "translate(-50%, -50%)" }}>
          <span className="hub-pic" data-rest-window={act} style={{ left: share(wx), top: share(wy), width: share(ww), height: share(wh) }}>
            <Art assetKey={noirCity.acts[act].office.window} act={act} fit="cover" />
          </span>
          <span className="hub-pic" style={{ inset: 0 }}>
            <Art assetKey={noirCity.office.picture} act={act} fit="fill" />
          </span>
        </div>
      </div>
      {look && run !== null && (
        // The look keeps the run's bar, and says what the rest would do to your HP, and that nothing is spent yet. Its
        // story line (past tense, "I slept on the cot") waits for the rest itself. Regression (peek look, defect 7):
        // the look hid your HP and read as already rested.
        <RunBar style={{ position: "absolute", left: 0, right: 0, top: 0, height: 36, zIndex: 1 }} />
      )}
      <div className="line" data-words={look ? undefined : "story"}>
        {look ? (
          <DayMark off="rest" taken={false} />
        ) : (
          <span>
            <StoryLines lines={line} />
          </span>
        )}
        <span className={look ? undefined : "rise"} data-rest-heal={heal}>
          <Fact sym="heal" n={`+${heal}`} tone="ink" size={36} tip={heal > 0 ? { page: "t:rest", title: `Heal ${heal}`, line: "A day's rest." } : { page: "t:rest", title: "Full HP", line: "A day's rest, but you are at full HP already." }} />
        </span>
        {look && run !== null && (
          <span data-rest-hp={run.hp} data-rest-after={Math.min(run.maxHp, run.hp + heal)}>
            <Fact sym="heart" n={`${run.hp} ▸ ${Math.min(run.maxHp, run.hp + heal)}/${run.maxHp}`} tone="ink" size={24} tip={{ page: "t:hp", title: `HP ${run.hp} to ${Math.min(run.maxHp, run.hp + heal)} of ${run.maxHp}`, line: "" }} />
          </span>
        )}
        {props.children}
      </div>
    </div>
  );
}
