// The name of an act's keeper: large on the dark water as it comes up (skin/rise.ts), then small over its plate for as
// long as it is fought. One element is both, so the name is seen to go to whom it belongs to.

import type { CSSProperties } from "react";
import { useRef } from "react";
import type { EncounterView } from "../../../packages/core/src/index.ts";
import type { FigureId, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import { useAlong } from "../../../packages/shell/src/ui/presence.ts";
import type { Model, Shape } from "./engine.tsx";
import { paceOf } from "./pace.ts";
import { enemyId, weightOf } from "./table.tsx";

type Box = ViewProps<Shape>["box"];
type Foe = Pick<EncounterView["enemies"][number], "uid" | "enemy" | "name">;

/** Those who stand here with a name nobody else here has: the Heart, and not one of its three Ribs. */
export const namesOf = <T extends Foe>(foes: readonly T[]): readonly T[] => foes.filter((e) => weightOf(e.enemy) === "boss" && foes.every((x) => x === e || x.name !== e.name));

/** `aside`: how far a large name is moved in from the edge. A small one goes along with its foe to a new place, as the plate does. */
function Name({ of, says, x, y, size, shown, aside = 0 }: { readonly of: FigureId; readonly says: string; readonly x: number; readonly y: number; readonly size: "large" | "small"; readonly shown: boolean; readonly aside?: number }) {
  const there = useAlong(of), said = useRef(false);
  // One that stood large goes small at once, though its plate may still be to come.
  said.current = shown && (size === "large" || there || said.current);
  return (
    <span aria-hidden="true" data-goes-with={of} style={{ position: "absolute", left: x, top: y, width: 1, height: 1, pointerEvents: "none" }}>
      <span data-keeper-name={of} data-size={size} data-unseen={said.current ? undefined : ""} className="display" style={{ left: aside, top: 0 }}>{says}</span>
    </span>
  );
}

/** Its name stands large where its plate is to be. */
export const isNamed = (m: Model, uid: number): "" | undefined => (m.comes?.who.includes(enemyId(uid)) === true ? "" : undefined);

/** Over its plate; `plates` is where each foe's is. Two who come together have the fight's name between them first. */
export function KeeperNames({ m, enc, foes, plates, box }: { readonly m: Model; readonly enc: EncounterView; readonly foes: readonly Foe[]; readonly plates: (id: FigureId) => Rect; readonly box: Box }) {
  const named = namesOf(foes), coming = named.filter((e) => m.comes?.who.includes(enemyId(e.uid)) === true), both = coming.length > 1;
  const x = (e: Foe) => { const r = plates(enemyId(e.uid)); return r.x + r.w / 2; };
  if (named.length === 0) return null;
  // One who stands at the edge has its large name moved in from there, whole.
  const aside = (e: Foe) => { const half = e.name.length * (box.form === "phone" ? 11 : 18); return Math.min(box.size.w - half, Math.max(half, x(e))) - x(e); };
  const y = plates(enemyId(named[0]!.uid)).y;
  return (
    <div data-region="keeper-names" style={{ "--pace": paceOf(m) } as CSSProperties}>
      {named.map((e) => {
        const large = coming.includes(e) && !both;
        return <Name key={e.uid} of={enemyId(e.uid)} says={e.name} x={x(e)} y={y} size={large ? "large" : "small"} shown={!both} aside={large ? aside(e) : 0} />;
      })}
      {named.length > 1 && <Name of="keepers" says={enc.case.name} x={named.reduce((n, e) => n + x(e), 0) / named.length} y={y} size="large" shown={both} />}
    </div>
  );
}
