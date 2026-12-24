// The act's map over any page of a run (corner.tsx), as its own page has it: where she stands, the ways still open, who waits
// at its foot, and each stop saying what it is. It is whole on a phone too, where its own page scrolls: nothing on it is
// pressed here, so its stops may be smaller than a finger, and one chooses by all of it. Nothing is taken from it but a course to plan. The same press, its
// key, Escape or a press on open water puts it away, and the page under it stands as it was.

import type { MouseEvent } from "react";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { HerLine, held, lostNow } from "./bar.tsx";
import { layerOf } from "./grid.tsx";
import { HerPlate } from "./plate.tsx";
import type { Shape } from "./shape.tsx";
import { pageObs } from "./shape.tsx";
import { Slope, mapHeight } from "./slope.tsx";

/** What on it is for more than a look: a press beside all of that puts the map away. */
const HELD = "button, a, [role], [data-stop], [data-tip]";

/** How large the key's words are on a phone, in its px. */
const KEY_WORDS = 13;

/** The map as a drawer over the page she is on. */
export function MapDrawer(props: ViewProps<Shape>) {
  const { model, box, send } = props, o = pageObs(model), map = layerOf(model).map;
  if (o === null || map === undefined) return null;
  const { now, hp } = held(model, o), { w, h } = box.size, phone = box.form === "phone";
  // As large as it stands whole at the least, and drawn down to the phone's page.
  const k = Math.min(1, h / mapHeight(map)), page = { x: 0, y: 0, w: w / k, h: Math.ceil(h / k) };
  const beside = (e: MouseEvent): void => {
    if ((e.target as Element).closest(HELD) === e.currentTarget.closest(HELD)) send({ kind: "drawer", open: null });
  };
  return (
    <div data-region="map-over" onClick={beside} style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--ink)" }}>
      <HerLine m={model} box={box} send={send} />
      <div style={{ position: "absolute", left: 0, top: 0, width: page.w, height: page.h, isolation: "isolate", ...(k === 1 ? {} : { transform: `scale(${k})`, transformOrigin: "0 0", ["--fs-md" as string]: `${KEY_WORDS / k}px` }) }}>
        <Slope looked map={map} open={{}} act={o.run.act} foot={o.foot} rect={page} inside={page} level={levelOf(model.shell.settings.motion)} lost={lostNow(model)} {...(phone ? {} : { plate: (at) => <HerPlate hp={hp} max={now.run.maxHp} at={{ x: at.x, y: at.y + 34 }} small /> })} />
      </div>
    </div>
  );
}
