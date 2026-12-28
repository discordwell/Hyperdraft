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
import { HisThings } from "../shared/ui/His.tsx";
import { DayMark } from "./hub/dayoff.tsx";
import { OfficeStill, officeRect } from "./hub/Office.tsx";

/** How near the cot is drawn (hub/style.ts `.rest-scene`). */
const NEAR = 1.7;
/**
 * The point the room is drawn nearer about: its right wall comes to the page's right edge. Regression (a player by thumb,
 * 2026-12-28): on a phone, where the room stands with a strip free on either side, a quarter of the page was left empty.
 */
const toTheCot = (frame: Frame): number => {
  const pic = officeRect(frame);
  return (NEAR * (pic.x + pic.w) - frame.size.w) / (NEAR - 1);
};

export function Rest(props: { readonly frame: Frame; readonly heal?: number; readonly look?: boolean; readonly children?: ReactNode }) {
  const snap = useSnap();
  const heal = props.heal ?? 0;
  const look = props.look === true;
  const run = (snap.shown ?? snap.obs)?.run ?? null;
  const act = (run?.act ?? 1) as ActNo;
  const line = restLine(act);
  return (
    <div data-region={look ? "rest-look" : "rest"} className="rest-scene">
      <div className="hub-pic" data-to-the-cot={look ? "true" : undefined} style={{ transformOrigin: `${toTheCot(props.frame)}px 88%` }}>
        <OfficeStill frame={props.frame} act={act} day={run?.day ?? 1} />
      </div>
      {look && run !== null && (
        // The look keeps his things, and says what the rest would do to your HP, and that nothing is spent yet. Its
        // story line (past tense, "I slept on the cot") waits for the rest itself. Regression (peek look, defect 7):
        // the look hid your HP and read as already rested.
        <HisThings />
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
