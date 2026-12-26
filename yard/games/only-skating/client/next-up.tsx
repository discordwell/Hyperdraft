// A boss beside the button that goes to him, on his base on the kerb with a piece of road between them, as he stands on the
// map (grid.tsx): whoever the next run is dealt at the end of its first act, so that one sees that it is another run
// (`NextUp`); and who waits in the last fight, with the name large beside her, at the door of the pump room (`WaitsThere`).
// A picture; who he is and what he does is said where he is pointed at, in the map's own words.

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
import { kerbH } from "./kerb.tsx";
import { StopFigure, bossFoe, nameOfFoe } from "./stop-figure.tsx";
import { unitOf } from "./unit.ts";
import { tailW, wideOf } from "./way-on.tsx";

/** How large he stands: a plain stop of his map, he on it, and how far his feet are over the page's foot, in px of a page as drawn (unit.ts) and of a phone's. */
const STANDS = { desk: { stop: 80, tall: 150, broad: 132, up: 28 }, phone: { stop: 38, tall: 68, broad: 62, up: 13 } } as const;
type Stands = Readonly<Record<keyof typeof STANDS.desk, number>>;
/** The same for who waits behind a door, on the kerb's own edge; how far that is from the tail; and the letters of her name and those of what she is. */
const WAITS = { desk: { stop: 120, tall: 268, broad: 236, up: 8, off: 14, name: 62, role: 28, pad: 14 }, phone: { stop: 40, tall: 78, broad: 74, up: 3, off: 4, name: 27, role: 13, pad: 6 } } as const;
const ROLE = "The last boss";
const standsOn = (box: DesignBox) => ({ z: STANDS[box.form === "phone" ? "phone" : "desk"], k: box.form === "phone" ? 1 : unitOf(box) });
const roomOf = (box: DesignBox, z: Stands): number => Math.round(baseSize("hard", z.stop * standsOn(box).k).w);
/** The room he takes in the row: his base's. */
export const nextRoom = (box: DesignBox): number => roomOf(box, standsOn(box).z);

export function NextUp(props: { readonly box: DesignBox; readonly difficulty: Difficulty }) {
  const store = useStore(), { difficulty } = props, [next, setNext] = useState<SkateObs | null>(null);
  // After the page: nothing on it waits for him.
  useEffect(() => setNext(store.nextRun(difficulty) as unknown as SkateObs), [store, difficulty]);
  const last = next?.run.map?.stops.find((s) => s.kind === LAST_STOP), who = last?.case === undefined ? null : bossFoe(String(last.case));
  return next === null || last === undefined || who === null ? null : <Him box={props.box} z={standsOn(props.box).z} stop={last as unknown as Stop} foe={who} o={next} />;
}

/**
 * Who waits in the last fight, left of the tail that goes there: her picture, her name and what she is. Nothing on a map that
 * does not say who. Regression (somebody new to it, 2026-12-24): after Lord Alabaster DROP IN was taken for the way to the next
 * run, and that one more boss waits there stood nowhere.
 */
export function WaitsThere(props: { readonly box: DesignBox; readonly o: SkateObs; /** What the page leaves of its width left of the tail, where something else stands there. */ readonly room?: number | undefined }) {
  const { box, o } = props, phone = box.form === "phone", whole = WAITS[phone ? "phone" : "desk"], { k } = standsOn(box);
  const last = o.run.map?.stops.find((s) => s.kind === LAST_STOP), foe = last?.case === undefined ? null : bossFoe(String(last.case));
  if (last === undefined || foe === null) return null;
  const name = nameOfFoe(foe), wide = (letters: string, px: number): number => wideOf(letters) * px * k;
  // Her name beside her, or where the gods' slips leave no room for it there over her head, and she no broader than that room.
  const beside = props.room === undefined || props.room >= Math.max(wide(name, whole.name), wide(ROLE, whole.role)) + (3 * whole.pad + whole.off) * k + roomOf(box, whole);
  const fits = beside ? 1 : Math.min(1, props.room! / ((whole.broad * 0.8 + whole.off) * k)), z = { ...whole, stop: whole.stop * fits, tall: whole.tall * fits, broad: whole.broad * fits };
  return (
    <div data-region="waits-there" style={{ position: "absolute", right: tailW(box) + z.off * k, bottom: kerbH(box), zIndex: 2, display: "flex", flexDirection: beside ? "row" : "column", alignItems: "flex-end", gap: z.pad * k }}>
      <span className="display" style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", lineHeight: 1, textTransform: "uppercase", whiteSpace: "nowrap", padding: `${0.6 * z.pad * k}px ${z.pad * k}px`, marginBottom: (beside ? 2 * z.up : z.tall) * k, background: "var(--ink)", color: "var(--paper)" }}>
        <span data-waits="" style={{ fontSize: z.name * k }}>{name}</span>
        <span style={{ fontSize: z.role * k, color: COSTS.hers }}>{ROLE}</span>
      </span>
      <Him box={box} z={z} stop={last as unknown as Stop} foe={foe} o={o} />
    </div>
  );
}

function Him(props: { readonly box: DesignBox; readonly z: Stands; readonly stop: Stop; readonly foe: string; readonly o: SkateObs }) {
  const { box, foe, o, z } = props, phone = box.form === "phone", { k } = standsOn(box), stop = z.stop * k, wide = roomOf(box, z);
  const reads = readsOf(o), words = stopWords(props.stop, "", reads), sign = stopSign(props.stop, reads, phone ? box.size.w / 2 : null);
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
