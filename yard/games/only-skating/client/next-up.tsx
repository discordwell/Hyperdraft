// Whoever the next run is dealt at the end of its first act, on his base on the kerb beside the button that goes to him, a
// piece of road between them, as he stands on that run's map (grid.tsx): so one sees that the next run is another. A
// picture; who he is and what he does is said where he is pointed at, in the map's own words.

import { useEffect, useState } from "react";
import type { Difficulty } from "../../../packages/shell/src/game.ts";
import type { DesignBox } from "../../../packages/shell/src/layout/screens.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { cutOut } from "./art.tsx";
import type { Stop } from "./grid.tsx";
import { readsOf, stopSign, stopWords } from "./grid.tsx";
import { Base, baseSize } from "./paper-map.tsx";
import type { SkateObs } from "./shape.tsx";
import { COSTS, MAP } from "./skin/palette.ts";
import { StopFigure, bossFoe } from "./stop-figure.tsx";
import { unitOf } from "./unit.ts";

/** How large he stands: a plain stop of his map, he on it, and how far his feet are over the page's foot, in px of a page as drawn (unit.ts) and of a phone's. */
const STANDS = { desk: { stop: 80, tall: 150, broad: 132, up: 28 }, phone: { stop: 38, tall: 68, broad: 62, up: 13 } } as const;
const standsOn = (box: DesignBox) => ({ z: STANDS[box.form === "phone" ? "phone" : "desk"], k: box.form === "phone" ? 1 : unitOf(box) });
/** The room he takes in the row: his base's. */
export const nextRoom = (box: DesignBox): number => { const { z, k } = standsOn(box); return Math.round(baseSize("hard", z.stop * k).w); };

export function NextUp(props: { readonly box: DesignBox; readonly difficulty: Difficulty }) {
  const store = useStore(), { difficulty } = props, [next, setNext] = useState<SkateObs | null>(null);
  // After the page: nothing on it waits for him.
  useEffect(() => setNext(store.nextRun(difficulty) as unknown as SkateObs), [store, difficulty]);
  const last = next?.run.map?.stops.find((s) => s.kind === LAST_STOP), who = last?.case === undefined ? null : bossFoe(String(last.case));
  return next === null || last === undefined || who === null ? null : <Him box={props.box} stop={last as unknown as Stop} foe={who} run={next.run} />;
}

function Him(props: { readonly box: DesignBox; readonly stop: Stop; readonly foe: string; readonly run: SkateObs["run"] }) {
  const { box, foe, run } = props, phone = box.form === "phone", { z, k } = standsOn(box), stop = z.stop * k, wide = nextRoom(box);
  const reads = readsOf(run), words = stopWords(props.stop, "", reads), sign = stopSign(props.stop, reads, phone ? box.size.w / 2 : null);
  const tip = useTip({ ...words, ...(sign === undefined ? {} : { extra: sign }) }, { focusable: false });
  const most = { tall: z.tall * k, broad: z.broad * k };
  return (
    <span {...tip} role="img" aria-label={words.title} data-region="next-up" data-case={props.stop.case} style={{ position: "relative", isolation: "isolate", flex: "none", alignSelf: "flex-end", width: wide, height: most.tall + z.up * k, marginTop: -most.tall }}>
      <span style={{ position: "absolute", left: "50%", bottom: z.up * k, width: 0, height: 0 }}>
        {/* As far as under the button. */}
        <Road to={wide} y={-0.08 * stop} stop={stop} />
        <span style={{ position: "absolute", zIndex: -1, left: -stop / 2, top: -stop * 0.86, width: stop, height: stop }}><Base rim="hard" size={stop} stop={stop} /></span>
        <StopFigure who={{ art: cutOut(foe) }} most={most} />
      </span>
    </span>
  );
}

/** A piece of the map's road from where he stands, `to` px long. */
function Road(props: { readonly to: number; readonly y: number; readonly stop: number }) {
  const { to, y, stop } = props;
  return <>{[{ w: 10, ink: MAP.road }, { w: 5, ink: COSTS.hers }].map(({ w, ink }) => <span key={w} aria-hidden="true" style={{ position: "absolute", zIndex: -2, left: 0, width: to, top: y - (w * stop) / 160, height: (w * stop) / 80, background: ink }} />)}</>;
}
