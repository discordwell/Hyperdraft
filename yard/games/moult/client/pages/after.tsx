// What a choice at an event did: the same place and whoever stands in it, the last word said there, and the sentence she
// chose with each thing that went and came as it is now. It was seen going before the leaf turned (trade.ts). The run is on
// its map already (mechanics/road.ts `cameAt`); the button only closes the page.

import { useEffect, useRef } from "react";
import type { CameAt } from "../../mechanics/road.ts";
import type { Model, Tried } from "../engine.tsx";
import { whoLine } from "../event.tsx";
import { Chosen } from "./choice.tsx";
import { Bare } from "./entry.tsx";
import type { Props } from "./page.tsx";
import { actNow, Heading, Page, onPhone, pageObs, relicsOf } from "./page.tsx";
import { WhereAt } from "./where.tsx";

/** What the choice just made did, while its page is open. */
export const cameOf = (m: Model): CameAt | null => (m.came === null ? null : ((pageObs(m) as Tried | null)?.came ?? null));

export function After(props: Props) {
  const at = cameOf(props.model);
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), []);
  if (at === null) return null;
  const who = whoLine(at);
  return (
    <Page {...props} region="came" className="m-event m-came">
      <WhereAt box={props.box} act={actNow(props.model)} id={at.id} />
      <Heading line={who === null && at.after === null ? undefined : <>{who}{at.after !== null && <span data-words="story">{at.after}</span>}</>}>{at.name}</Heading>
      <Bare />
      <Chosen came={at} relics={relicsOf(props.model)} phone={onPhone(props.box)} />
      <div className="m-foot">
        <button type="button" ref={go} className="m-way" data-control="go-on" data-move-on="event" onClick={() => props.send({ kind: "local", msg: { t: "walkedOn" } })}>
          Go on
        </button>
      </div>
    </Page>
  );
}
