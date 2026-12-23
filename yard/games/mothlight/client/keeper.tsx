// The name of an act's keeper: large on the dark water as it comes up (skin/rise.ts), then small over its plate for as
// long as it is fought. One element is both, so the name is seen to go to whom it belongs to.

import type { CSSProperties } from "react";
import type { EncounterView } from "../../../packages/core/src/index.ts";
import type { FigureId, Rect } from "../../../packages/shell/src/game.ts";
import { useArrived } from "../../../packages/shell/src/ui/presence.ts";
import type { Model } from "./engine.tsx";
import { paceOf } from "./pace.ts";
import { enemyId, weightOf } from "./table.tsx";

type Foe = Pick<EncounterView["enemies"][number], "uid" | "enemy" | "name">;

/** Those who stand here with a name nobody else here has: the Heart, and not one of its three Ribs. */
export const namesOf = <T extends Foe>(foes: readonly T[]): readonly T[] => foes.filter((e) => weightOf(e.enemy) === "boss" && foes.every((x) => x === e || x.name !== e.name));

function Name({ of, says, x, y, size, shown }: { readonly of: FigureId; readonly says: string; readonly x: number; readonly y: number; readonly size: "large" | "small"; readonly shown: boolean }) {
  const there = useArrived(of);
  return <span aria-hidden="true" data-keeper-name={of} data-size={size} data-unseen={shown && (size === "large" || there) ? undefined : ""} className="display" style={{ left: x, top: y }}>{says}</span>;
}

/** Its name stands large where its plate is to be. */
export const isNamed = (m: Model, uid: number): "" | undefined => (m.comes?.who.includes(enemyId(uid)) === true ? "" : undefined);

/** Over its plate; `plates` is where each foe's is. Two who come together have the fight's name between them first. */
export function KeeperNames({ m, enc, foes, plates }: { readonly m: Model; readonly enc: EncounterView; readonly foes: readonly Foe[]; readonly plates: (id: FigureId) => Rect }) {
  const named = namesOf(foes), coming = named.filter((e) => m.comes?.who.includes(enemyId(e.uid)) === true), both = coming.length > 1;
  const x = (e: Foe) => { const r = plates(enemyId(e.uid)); return r.x + r.w / 2; };
  if (named.length === 0) return null;
  const y = plates(enemyId(named[0]!.uid)).y;
  return (
    <div data-region="keeper-names" style={{ "--pace": paceOf(m) } as CSSProperties}>
      {named.map((e) => <Name key={e.uid} of={enemyId(e.uid)} says={e.name} x={x(e)} y={y} size={coming.includes(e) && !both ? "large" : "small"} shown={!both} />)}
      {named.length > 1 && <Name of="keepers" says={enc.case.name} x={named.reduce((n, e) => n + x(e), 0) / named.length} y={y} size="large" shown={both} />}
    </div>
  );
}
