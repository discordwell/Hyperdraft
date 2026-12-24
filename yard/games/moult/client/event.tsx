// A stop where something happens and nobody fights: what is there, then each choice with what it takes and what it gives
// (pages/choice.tsx), and the way out, which is free. What the page draws is `EventAt` (mechanics/road.ts),
// worked out by the engine for the run as it stands (engine.tsx `observe`), so a choice says what it will do.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { PEOPLE } from "../content/people.ts";
import type { EventAt } from "../mechanics/road.ts";
import type { Model, Tried } from "./engine.tsx";
import { ANSWERED } from "./pages/answered.ts";
import { answers, placeOf } from "./pages/answering.ts";
import { Choice } from "./pages/choice.tsx";
import { Bare } from "./pages/entry.tsx";
import type { Props } from "./pages/page.tsx";
import { tradeOf } from "./pages/trade.ts";
import { leafOf } from "./pages/where.tsx";
import { actNow, Heading, Page, Way, onPhone, relicsOf } from "./pages/page.tsx";

/** The event the page stands at, or null on any other page. */
export const eventOf = (m: Pick<Model, "obs" | "shown">): EventAt | null => ((m.shown ?? m.obs) as Tried | null)?.event ?? null;

/** Whoever she meets, by name and trade, the trade left out where the event is called by it. */
export function whoLine(at: Pick<EventAt, "name" | "who">): ReactNode {
  const who = at.who === null ? null : PEOPLE[at.who];
  return who === null ? null : <b>{who.name}.{at.name.toLowerCase() === who.trade.toLowerCase() ? "" : ` ${who.trade}.`}</b>;
}

export function Event(props: Props) {
  const at = eventOf(props.model), trade = tradeOf(props.model), took = trade?.label, list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => answers(trade, list.current?.querySelector("[data-picked]")?.getBoundingClientRect().top), [took]);
  if (at === null) return null;
  const phone = onPhone(props.box), choice = trade === null ? -1 : placeOf(trade);
  return (
    <Page {...props} region="event" className="m-event" asleep={ANSWERED[at.id]?.answers[choice]?.dusk === true} leafed={leafOf(at.id, props.box, actNow(props.model), trade === null ? null : { choice, since: 0 })}>
      <Heading line={<>{whoLine(at)}<span data-words="story">{at.says}</span></>}>{at.name}</Heading>
      <Bare />
      <div ref={list} data-region="choices" data-took={took === undefined ? undefined : ""}>
        {at.choices.map((c) => <Choice key={c.label} choice={c} relics={relicsOf(props.model)} phone={phone} picked={c.label === took} />)}
      </div>
      <div className="m-foot"><Way k={at.leave.key as unknown as ActionKey} on="leave">{at.leave.label}</Way></div>
    </Page>
  );
}
