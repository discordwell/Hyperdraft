// A page of the story: a painting out of the logbook with its words beside it. Until it is painted she and the water fill
// its place, and what it will show is the first thing that is said.

import type { ReactNode } from "react";
import { painted } from "./art.ts";
import type { Stand } from "./her-layer.tsx";
import type { Props } from "./parts.tsx";
import { Page, barOf, isPhone } from "./parts.tsx";

export function StoryPage(props: Props & { readonly at: string; readonly slot: string; readonly picture: string; readonly foot?: ReactNode; readonly children: ReactNode }) {
  const { box, at, slot, picture, foot, children } = props;
  const url = painted(slot);
  const phone = isPhone(box);
  const { w, h } = box.size;
  const stand: Stand = { x: w * 0.275, y: h * (phone ? 0.5 : 0.47), w: w * 0.49, band: [barOf(box), h - 4] };
  if (url === null) return <Page {...props} at={at} bare rest={barOf(box) + (phone ? 8 : 40)} stand={stand} foot={foot}><article className="hf-story" data-solid=""><p className="hf-seen">{picture}</p>{children}</article></Page>;
  return (
    <Page {...props} at={at} bare rest={phone ? 96 : h * 0.36} foot={foot}>
      <article className="hf-signal hf-paper" data-solid=""><figure className="hf-scene" style={{ backgroundImage: `url("${url}")` }} role="img" aria-label={picture} /><div>{children}</div></article>
    </Page>
  );
}
