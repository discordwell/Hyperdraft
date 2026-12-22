// Something on the road: its words on the left over bare ground, each choice a plate with what it takes and what it gives.

import type { Props } from "./page.tsx";
import { Heading, Page, onPhone } from "./page.tsx";
import { EventPage, eventOf } from "../event.tsx";

export function Event(props: Props) {
  const at = eventOf(props.model);
  if (at === null) return null;
  return (
    <Page {...props} region="event" picture={`event/${at.id}`} className="m-event">
      <EventPage at={at} phone={onPhone(props.box)} heading={(name, says) => <Heading line={says}>{name}</Heading>} />
    </Page>
  );
}
