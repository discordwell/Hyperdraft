// Rest as a place (office-and-city.md §5.1): the scene's picture full screen (Act 1 the office zoomed to the cot,
// the lamp dimmed; Acts 2 and 3 Doc's morgue with Doc), the day off's line, and the heal rising as a heart and its
// number for the 1.2 s rest beat. The heal is the step's own `hp` event; a press skips it. Before it is taken, the same
// scene is Rest's look (the owner, 2026-12-06): the heal it would give, still, with BACK and REST.

import type { ReactNode } from "react";
import type { ActNo } from "@yard/core";
import { noirCity, noirStory } from "@yard/content-noir";
import { useSnap } from "../shared/app/context.tsx";
import { Art } from "../shared/ui/Art.tsx";
import { healOf } from "./account.ts";
import { StoryLines } from "./hub/parts.tsx";
import { Fact } from "./parts.tsx";

export function Rest(props: { readonly heal?: number; readonly look?: boolean; readonly children?: ReactNode } = {}) {
  const snap = useSnap();
  const heal = props.heal ?? healOf(snap.lastEvents);
  const look = props.look === true;
  const act = (snap.obs?.run.act ?? 1) as ActNo;
  const atHome = noirCity.acts[act].rest === "cot";
  const line = noirStory.daysOff.find((d) => d.act === act && d.kind === "rest")?.line ?? [];
  return (
    <div data-region={look ? "rest-look" : "rest"} className="rest-scene">
      <div className="hub-pic" style={{ inset: 0, ...(atHome ? { transform: "scale(2.2)", transformOrigin: "86% 74%", filter: "brightness(0.6)" } : {}) }}>
        <Art assetKey={atHome ? noirCity.office.picture : noirCity.buildings.morgue.scene} act={act} fit="cover" />
      </div>
      {!atHome && (
        <div style={{ position: "absolute", left: "50%", top: "22%", width: 200, height: 200, transform: "translateX(-50%)", border: "var(--stroke) solid var(--paper)" }}>
          <Art assetKey="bust/doc" act={act} />
        </div>
      )}
      <div className="line" data-words="story">
        <span>
          <StoryLines lines={line} />
        </span>
        <span className={look ? undefined : "rise"} data-rest-heal={heal}>
          <Fact sym="heal" n={`+${heal}`} tone="ink" size={36} tip={heal > 0 ? { title: `Heal ${heal}`, line: "A day's rest." } : { title: "Full HP", line: "A day's rest, at full HP already." }} />
        </span>
        {props.children}
      </div>
    </div>
  );
}
