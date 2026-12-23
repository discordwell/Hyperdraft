// The boss's name comes up over the door as the tape stops (quiet.ts): the page's clock says when. Draws nothing.

import { useLayoutEffect } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { run, useMoves } from "./door.tsx";
import { quietOf } from "./quiet.ts";
import type { Model } from "./shape.tsx";

export function Tape(props: { readonly m: Pick<Model, "told">; readonly kase: string }) {
  const store = useStore();
  const moves = useMoves();
  const pace = Math.max(0.01, speedFactor[useSnap().shell.settings.speed]);
  const on = props.m.told?.quiet !== undefined, ends = quietOf(props.kase)?.tape ?? 0;
  useLayoutEffect(() => {
    if (!on || !moves) return;
    return run(store.clock, (now) => {
      if (now / pace < ends) return true;
      store.send({ kind: "local", msg: { t: "named" } });
      return false;
    });
  }, [store, moves, on]);
  return null;
}
