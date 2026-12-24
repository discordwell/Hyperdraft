// What a choice at an event did: the same place and whoever stands in it, the last word said there, and the sentence she
// chose with each thing that went and came as it is now. It was seen going (trade.ts), and this is the same leaf still
// (answering.ts): the others are gone from it, and hers comes up to the head of them. The run is on its map already
// (mechanics/road.ts `cameAt`); the button only closes the page.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CameAt } from "../../mechanics/road.ts";
import type { Model, Tried } from "../engine.tsx";
import { whoLine } from "../event.tsx";
import { ANSWERED } from "./answered.ts";
import { answered, eventBy, placeOf } from "./answering.ts";
import { Chosen } from "./choice.tsx";
import { Bare } from "./entry.tsx";
import { usePace } from "./goes.tsx";
import type { Props } from "./page.tsx";
import { actNow, Heading, Page, onPhone, pageObs, relicsOf } from "./page.tsx";
import { leafOf } from "./where.tsx";

/** What the choice just made did, while its page is open. */
export const cameOf = (m: Model): CameAt | null => (m.came === null ? null : ((pageObs(m) as Tried | null)?.came ?? null));

/** Her sentence goes to the head of the leaf, ms at normal speed. */
const COMES_MS = 300;
export function After(props: Props) {
  const at = cameOf(props.model);
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), []);
  const pace = usePace(), [did] = useState(() => (at === null ? null : { choice: placeOf(at), ...answered(at) })), chosen = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = chosen.current, box = el?.getBoundingClientRect(), stood = did?.top ?? null;
    if (el === null || box === undefined || stood === null || pace === 0) return;
    const comes = el.animate([{ transform: `translateY(${((stood - box.top) * el.offsetWidth) / box.width}px)` }, { transform: "none" }], { duration: COMES_MS * pace, easing: "cubic-bezier(.3,.1,.2,1)" });
    return () => comes.cancel();
  }, []);
  if (at === null) return null;
  return (
    <Page {...props} region="came" className="m-event m-came" asleep={ANSWERED[at.id]?.answers[did?.choice ?? -1]?.dusk === true} ago={did?.since ?? 0} leafed={leafOf(at.id, props.box, actNow(props.model), did)}>
      <Heading line={<>{whoLine(at)}<span data-words="story">{at.after ?? eventBy(at.id)?.says}</span></>}>{at.name}</Heading>
      <Bare />
      <Chosen on={chosen} came={at} relics={relicsOf(props.model)} phone={onPhone(props.box)} />
      <div className="m-foot">
        <button type="button" ref={go} className="m-way" data-control="go-on" data-move-on="event" onClick={() => props.send({ kind: "local", msg: { t: "walkedOn" } })}>
          Go on
        </button>
      </div>
    </Page>
  );
}
