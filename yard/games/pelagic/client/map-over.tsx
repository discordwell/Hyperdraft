// The act's map over any page of a run (corner.tsx), as its own page has it: where she stands, the ways still open, who waits
// at its foot, and each stop saying what it is. It is whole on a phone too, where its own page scrolls: nothing on it is
// pressed here, so its stops may be smaller than a finger, and one chooses by all of it. Nothing is taken from it but a course to plan. The same press, its
// key, Escape or a press on open water puts it away, and the page under it stands as it was.

import type { MouseEvent } from "react";
import type { DesignBox, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { OfferedLay } from "../../../packages/shell/src/ui/Offered.tsx";
import { OfferedCards, useOffered } from "../../../packages/shell/src/ui/Offered.tsx";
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

/**
 * The open water right of the slope, which no stop of a map lies in (map-lie.ts `GROUNDS`), under the key and over who waits
 * at the foot: there the cards the page offers stay in sight (packages/shell/src/ui/Offered.tsx).
 */
export const openWater = ({ form, size: { w, h } }: Pick<DesignBox, "form" | "size">): Rect =>
  form === "phone" ? { x: 0.765 * w, y: 0.2 * h, w: 0.225 * w, h: 0.45 * h } : { x: 0.765 * w, y: 0.17 * h, w: 0.225 * w, h: 0.42 * h };

/** How `n` cards lie in it, small: as wide as they may be, and in rows of which only the last lacks one. */
export function layIn(water: Rect, n: number, phone: boolean): OfferedLay & { readonly across: number } {
  const gap = phone ? 5 : 10, shape = phone ? 0.8 : 1;
  const wide = (across: number): number => Math.min((water.w - (across - 1) * gap) / across, (water.h / Math.ceil(n / across) - gap) / shape, phone ? 92 : 136);
  const across = [1, 2, 3, 4].filter((c) => c <= n && (n % c === 0 || n % c === c - 1)).reduce((best, c) => (wide(c) > wide(best) ? c : best)), w = Math.floor(wide(across));
  return { card: { w, h: Math.round(w * shape) }, rows: Math.ceil(n / across), pad: 0, gap, w: across * w + (across - 1) * gap, across };
}

function Offers(props: { readonly box: DesignBox }) {
  const faces = useOffered(), { box } = props;
  if (faces.length === 0) return null;
  const water = openWater(box), { across, ...lay } = layIn(water, faces.length, box.form === "phone");
  // The shell fills a column first; they are read by rows, as they lie on their page.
  const read = Array.from({ length: across }, (_, c) => faces.filter((_, i) => i % across === c)).flat();
  return (
    <div data-region="offered" style={{ position: "absolute", left: water.x + (water.w - lay.w) / 2, top: water.y, width: lay.w, pointerEvents: "none" }}>
      <OfferedCards faces={read} lay={lay} />
    </div>
  );
}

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
      <Offers box={box} />
    </div>
  );
}
