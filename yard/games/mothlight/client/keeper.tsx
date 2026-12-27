// Who stands there, by name: small over the plate for as long as it is fought, and there with the plate. A foe's name was
// met first on the page of a lost run (a cold reader, 2026-12-27). As one comes up
// (skin/rise.ts) nothing is written on the water: the body is enough (the owner's word, 2026-12-23).

import type { ReactNode } from "react";
import { useRef } from "react";
import type { EncounterView } from "../../../packages/core/src/index.ts";
import type { FigureId, Rect } from "../../../packages/shell/src/game.ts";
import { useAlong } from "../../../packages/shell/src/ui/presence.ts";
import type { Model } from "./engine.tsx";
import { enemyId } from "./table.tsx";

type Foe = Pick<EncounterView["enemies"][number], "uid" | "name">;

/** How high a name stands over the plate, the desk's and the phone's: what is said over a plate stands over the name (from film, 2026-12-24: −30 lay in "The Buoy King"). */
export const NAME_H = { desk: 24, phone: 16 } as const;

/** It is still on its way up: its plate and its name wait until it stands. */
export const isComing = (m: Model, uid: number): "" | undefined => (m.comes?.who.includes(enemyId(uid)) === true ? "" : undefined);

/** It goes along with its foe to a new place, as the plate does. */
function Name({ of, says, x, y, waits }: { readonly of: FigureId; readonly says: string; readonly x: number; readonly y: number; readonly waits: boolean }): ReactNode {
  const there = useAlong(of), said = useRef(false);
  said.current = !waits && (there || said.current);
  return (
    <span aria-hidden="true" data-goes-with={of} style={{ position: "absolute", left: x, top: y, width: 1, height: 1, pointerEvents: "none" }}>
      <span data-foe-name={of} data-unseen={said.current ? undefined : ""} className="display">{says}</span>
    </span>
  );
}

/** Over its plate; `plates` is where each foe's is. */
export function FoeNames({ m, foes, plates }: { readonly m: Model; readonly foes: readonly Foe[]; readonly plates: (id: FigureId) => Rect }): ReactNode {
  return foes.map((e) => { const id = enemyId(e.uid), r = plates(id); return <Name key={e.uid} of={id} says={e.name} x={r.x + r.w / 2} y={r.y} waits={isComing(m, e.uid) === ""} />; });
}
