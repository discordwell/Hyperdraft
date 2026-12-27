// Where an act ends: first its page of the comic, and after that the crossing, which then opens the next act. Nobody is
// stopped twice in a row: the crossing plays and goes on by itself, unless somebody lays a hand on it.

import type { ComponentType, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { ActionKey } from "../../../../packages/shell/src/engine.ts";
import { pace } from "../move/pace.ts";
import type { Props } from "../parts.tsx";
import { actWaits, tellsAct } from "./open.tsx";

/** The one press such a page has, for the comic that lies over it: nothing, once she has gone on from there. */
export function useOn({ send }: Props): () => void {
  const here = useRef(true);
  useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);
  return () => { if (here.current) send({ kind: "act", key: "on" as ActionKey }); };
}
/** The crossing is seen for so long, ms: the lights have come on, her blood has gone up, and two lines are read. */
const CROSSES = 5200;

export const afterTelling = (Crossing: ComponentType<Props>) => function Seam(props: Props): ReactNode {
  // Whoever comes back here with UNDO, or opens a save that lies here, has the crossing alone, and it stands.
  const [tells, setTells] = useState(actWaits), told = useRef(tells), on = useOn(props);
  useEffect(() => { if (tells) tellsAct(() => setTells(false)); }, []);
  useEffect(() => {
    if (tells || !told.current) return;
    const goes = setTimeout(on, CROSSES * (pace() || 1)), stays = (): void => clearTimeout(goes);
    addEventListener("pointerdown", stays, true); addEventListener("keydown", stays, true);
    return () => { stays(); removeEventListener("pointerdown", stays, true); removeEventListener("keydown", stays, true); };
  }, [tells]);
  return tells ? null : <Crossing {...props} />;
};
/** The page of the end stands behind the comic of how it came, and is only made once that is read: what comes in on it comes then. Whoever opens a run that is over, or takes the last fight back and comes here again, has it at once. */
export const afterLast = (End: ComponentType<Props>) => function Last(props: Props): ReactNode {
  const [tells, setTells] = useState(actWaits);
  useEffect(() => { if (tells) tellsAct(() => setTells(false)); }, []);
  return tells ? null : <End {...props} />;
};
