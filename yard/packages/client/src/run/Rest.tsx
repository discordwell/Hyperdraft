// Rest as a place (office-and-city.md §5.1): the scene's picture full screen (Act 1 the office zoomed to the cot,
// the lamp dimmed; Acts 2 and 3 Doc's morgue with Doc), the day off's line, and the heal rising as a heart and its
// number for the 1.2 s rest beat. The heal is the step's own `hp` event; a press skips it.

import type { ActNo } from "@yard/core";
import { noirCity, noirStory } from "@yard/content-noir";
import { useSnap } from "../shared/app/context.tsx";
import { Art } from "../shared/ui/Art.tsx";
import { healOf } from "./account.ts";
import { StoryLines } from "./hub/parts.tsx";
import { Fact } from "./parts.tsx";

export function Rest() {
  const snap = useSnap();
  const heal = healOf(snap.lastEvents);
  const act = (snap.obs?.run.act ?? 1) as ActNo;
  const atHome = noirCity.acts[act].rest === "cot";
  const line = noirStory.daysOff.find((d) => d.act === act && d.kind === "rest")?.line ?? [];
  return (
    <div data-region="rest" className="rest-scene">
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
        <span className="rise" data-rest-heal={heal}>
          <Fact sym="heal" n={`+${heal}`} tone="spot" size={36} tip={heal > 0 ? { title: `Heal ${heal}`, line: "A day's rest." } : { title: "Full HP", line: "A day's rest, at full HP already." }} />
        </span>
      </div>
    </div>
  );
}
