// The act's map over any page of a run (corner.ts), whole, as its own page has it: where she stands, the ways still open, who
// waits at its foot, and each stop saying what it is. Nothing is taken from it but a course to plan. The same press, its
// key, Escape or a press on open water puts it away, and the page under it stands as it was.

import type { MouseEvent } from "react";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { closes } from "../../../packages/shell/src/ui/click.ts";
import { CLOSE_TIP } from "../../../packages/shell/src/ui/Drawer.tsx";
import { HerLine, held, lostNow } from "./bar.tsx";
import { useCornerKeys } from "./corner.ts";
import { GANG_DRAWER, MAP_DRAWER } from "./drawers.ts";
import { layerOf } from "./grid.tsx";
import { HerPlate } from "./plate.tsx";
import type { Shape } from "./shape.tsx";
import { pageObs } from "./shape.tsx";
import { Slope } from "./slope.tsx";

type Props = ViewProps<Shape>;

const CSS = `
[data-region="drawer-map"] { width: 100% !important; border: none !important; border-radius: 0; padding: 0 !important; overflow: hidden; }
[data-region="drawer-map"] > .row { display: none !important; }
[data-region="map-over"] > [data-control="drawer-close"] { position: absolute; right: 18px; top: 14px; z-index: 6; width: 46px; height: 46px; min-width: 0; min-height: 0; padding: 0; border-radius: 50%; border: 2px solid var(--line); display: grid; place-items: center; }
[data-form="phone"] [data-region="map-over"] > [data-control="drawer-close"] { right: 8px; top: 6px; }
`;

/** What on it is for more than a look: a press beside all of that puts the map away. */
const HELD = "button, a, [role], [data-stop], [data-tip]";

/** `onDeck`: her cards' sign and key; `onClose`: all that puts it away, Escape too where the shell's own would shut more than this. */
export function MapOver(props: Props & { readonly onDeck: () => void; readonly onClose: () => void; readonly escapes?: boolean }) {
  const { model, box, onDeck, onClose } = props, o = pageObs(model), map = layerOf(model).map;
  useCornerKeys({ deck: onDeck, map: onClose, ...(props.escapes === true ? { escape: onClose } : {}) });
  if (o === null || map === undefined) return null;
  const { now, hp } = held(model, o), page = { x: 0, y: 0, w: box.size.w, h: box.size.h };
  // What her line sends for her cards or the map is this page's to do; all else on it goes on as ever.
  const send: Props["send"] = (input) => {
    if (input.kind !== "drawer" || (input.open !== MAP_DRAWER && input.open !== GANG_DRAWER)) return props.send(input);
    (input.open === MAP_DRAWER ? onClose : onDeck)();
    return null;
  };
  const beside = (e: MouseEvent): void => {
    if ((e.target as Element).closest(HELD) === e.currentTarget.closest(HELD)) onClose();
  };
  return (
    <div data-region="map-over" onClick={beside} style={{ position: "absolute", inset: 0, zIndex: 5, overflow: "hidden", background: "var(--ink)" }}>
      <style>{CSS}</style>
      <HerLine over m={model} box={box} send={send} />
      <div style={{ position: "absolute", inset: 0, isolation: "isolate" }}>
        <Slope looked map={map} open={{}} act={o.run.act} foot={o.foot} rect={page} inside={page} level={levelOf(model.shell.settings.motion)} lost={lostNow(model)} {...(box.form === "phone" ? {} : { plate: (at) => <HerPlate hp={hp} max={now.run.maxHp} at={{ x: at.x, y: at.y + 34 }} small /> })} />
      </div>
      <TipButton words={CLOSE_TIP} data-control="drawer-close" onClick={closes(onClose)} aria-label="Close">
        ✕
      </TipButton>
    </div>
  );
}

/** The map as a drawer over the page she is on. */
export const MapDrawer = (props: Props) => <MapOver {...props} onDeck={() => props.send({ kind: "drawer", open: GANG_DRAWER })} onClose={() => props.send({ kind: "drawer", open: null })} />;
