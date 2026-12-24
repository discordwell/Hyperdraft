// The pages round a boss opened by the page's address (trial.ts): the chart, which Pip leaves without a press, and what
// follows the fight in place of a run's own pages: how it went, the same boss again, or the title.

import type { ComponentType, ReactNode } from "react";
import { useEffect } from "react";
import { LAST_STOP, actionKey } from "../../../packages/core/src/index.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey } from "../../../packages/shell/src/engine.ts";
import type { ViewProps, Views } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./engine.tsx";
import { Shore } from "./shore.tsx";
import { BOSSES, triedNow } from "./trial.ts";

type Props = ViewProps<Shape>;

/** How long the chart is seen before Pip sails, in ms, and how long until it is tried again on a page that still turns. */
const SAILS_MS = 900;

const onChart = (Chart: ComponentType<Props>) => function SailsIn(props: Props): ReactNode {
  const store = useStore();
  useEffect(() => {
    const sails = window.setInterval(() => {
      const o = store.obs() as Props["model"]["obs"], stop = o?.screen.view === "board" ? o.run.map?.stops.find((s) => s.kind === LAST_STOP) : undefined;
      if (stop !== undefined) store.send({ kind: "act", key: actionKey({ t: "travel", stop: stop.id }) as string as ActionKey });
    }, SAILS_MS);
    return () => window.clearInterval(sails);
  }, [store]);
  return <Chart {...props} />;
};

function After(props: Props): ReactNode {
  const store = useStore(), o = props.model.shown ?? props.model.obs, tried = triedNow()!, { name } = BOSSES[tried]!;
  if (o === null) return null;
  const lost = o.screen.view === "over" && o.screen.result === "lost";
  return (
    <Shore
      box={props.box}
      model={props.model}
      region="trial"
      open
      left={null}
      head={lost ? `${name} beat you.` : `You beat ${name} with ${o.run.hp} health left.`}
      foot={
        <>
          <button type="button" className="quiet" data-control="to-title" onClick={() => props.send({ kind: "title" })}>Title</button>
          <button type="button" className="go" data-control="start-again" onClick={() => void store.openStart(tried)}>Again</button>
        </>
      }
    />
  );
}

/** The game's pages where the address names a boss. */
export const withTrial = (v: Views<Shape>): Views<Shape> => (triedNow() === null ? v : { ...v, run: onChart(v.run), reward: After, ending: After });
