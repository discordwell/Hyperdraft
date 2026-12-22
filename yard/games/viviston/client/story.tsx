// A page of the story: a painting out of the logbook with its words beside it. Until it is painted she and the water fill
// its place, and what it will show is the first thing that is said.

import type { ReactNode } from "react";
import { painted } from "./art.ts";
import type { Stand } from "./her-layer.tsx";
import type { Props } from "./parts.tsx";
import { Page, barOf, isPhone } from "./parts.tsx";

export function StoryPage(props: Props & { readonly at: string; /** Where its painting may be, the best place first (`painted`). */ readonly slots: readonly string[]; readonly picture: string; readonly foot?: ReactNode; /** Nothing can be taken back here. */ readonly last?: boolean; readonly children: ReactNode }) {
  const { box, at, slots, picture, foot, children } = props;
  const slot = slots.find((x) => painted(x) !== null);
  const url = slot === undefined ? null : painted(slot);
  const phone = isPhone(box);
  const { w, h } = box.size;
  const stand: Stand = { x: w * 0.275, y: h * (phone ? 0.5 : 0.47), w: w * 0.49, band: [barOf(box), h - 4] };
  if (url === null) return <Page {...props} at={at} bare rest={barOf(box) + (phone ? 8 : 40)} stand={stand} foot={foot}><article className="hf-story" data-solid=""><p className="hf-seen">{picture}</p>{children}</article></Page>;
  return (
    <Page {...props} at={at} bare rest={phone ? 96 : h * 0.33} foot={foot}>
      <article className="hf-signal hf-paper" data-solid=""><figure className="hf-scene" data-photo={slot?.startsWith("face/")} style={{ backgroundImage: `url("${url}")` }} role="img" aria-label={picture} /><div>{children}</div></article>
    </Page>
  );
}
