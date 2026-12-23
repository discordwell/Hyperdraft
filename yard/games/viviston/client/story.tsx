// A page with a painting out of the logbook. Until it is painted she and the sky fill its place, and under her whoever is
// met there, where there is a picture of them. Nothing says what the picture shows (asked for so, 2026-12-23).

import type { ReactNode } from "react";
import { painted } from "./art.ts";
import { boxPart } from "./her.ts";
import { boxPaint, paintNumber } from "./racks.ts";
import { Calls, Happens } from "./signals/happens.tsx";
import { toldAt } from "./signals/table.ts";
import { Craft, Wreck } from "./craft.tsx";
import type { Stand } from "./her-layer.tsx";
import type { Props } from "./parts.tsx";
import { Page, barOf, isPhone } from "./parts.tsx";

/** Who is alongside on a page that has no painting yet: a ship, one that is dead, one that is broken, another like her, or somebody. `wide`: in widths of the page. */
type Near = { readonly is: "ship" | "dead" | "wreck" | "like her" | "person"; readonly id: string; readonly wide: number };
const NEAR: Readonly<Record<string, Near>> = {
  asleep: { is: "dead", id: "picket", wide: 0.24 }, blanketBack: { is: "ship", id: "picket", wide: 0.24 }, afloat: { is: "dead", id: "pigeon", wide: 0.2 },
  tableLaid: { is: "ship", id: "properDistance", wide: 0.34 }, directions: { is: "ship", id: "porter", wide: 0.26 }, fairExchange: { is: "like her", id: "start", wide: 0.36 },
  sister: { is: "person", id: "maud", wide: 0.2 }, maudBack: { is: "person", id: "maud", wide: 0.2 }, wilfBack: { is: "person", id: "wilf", wide: 0.2 },
  usherAgain: { is: "person", id: "usher", wide: 0.2 }, usherLast: { is: "person", id: "usher", wide: 0.2 },
  toTheRing: { is: "wreck", id: "usualChannels", wide: 0.32 }, toTheRoads: { is: "wreck", id: "properDistance", wide: 0.36 },
};
function Beside({ near: { is, id, wide }, w, h, phone }: { readonly near: Near; readonly w: number; readonly h: number; readonly phone: boolean }) {
  const long = w * wide * (phone ? 0.8 : 1), tall = is === "person" ? h * 0.4 : long * 0.7;
  return (
    <span className="hf-near" data-is={is} style={{ left: w * 0.275 - long / 2, top: h * (phone ? (is === "person" ? 0.6 : 0.66) : 0.715) - tall / 2, width: long, height: tall }} aria-hidden="true">
      {is === "wreck" ? <Wreck id={id} n={1} w={long} /> : is === "person" || is === "like her" ? <img src={painted(`${is === "person" ? "whole" : "ship"}/${id}`) ?? undefined} alt="" /> : <Craft id={id} w={long} dead={is === "dead"} />}
    </span>
  );
}

export function StoryPage(props: Props & { readonly at: string; /** Where its painting is, once there is one (`painted`). */ readonly slot: string | null; /** What it shows, for whoever cannot see it and has to choose by it. */ readonly picture?: string; readonly foot?: ReactNode; /** Nothing can be taken back here. */ readonly last?: boolean; readonly children: ReactNode }) {
  const { box, at, slot, picture, foot, children } = props;
  const url = slot === null ? null : painted(slot);
  const phone = isPhone(box);
  const { w, h } = box.size;
  const near = slot === null ? undefined : NEAR[slot.slice("log/".length)];
  const { obs } = props.model, id = slot?.slice("log/".length) ?? "", told = toldAt(id), happens = url === null && obs !== null ? (told?.happens ?? null) : null, when = `${obs?.act} ${obs?.day} ${id}`;
  const stand: Stand = { x: w * 0.275, y: h * (near !== undefined || happens !== null ? (phone ? 0.33 : 0.31) : phone ? 0.5 : 0.47), w: w * (near === undefined && happens === null ? 0.49 : 0.44), band: [barOf(box), h - 4] };
  if (url === null) {
    // The last of her containers, where the event is about one.
    const i = Math.max(0, (obs?.containers ?? 0) - 1), held = happens?.is === "container" && (obs?.containers ?? 0) > 0, room = { left: phone ? 14 : 56, right: w * 0.53, top: h * (phone ? 0.5 : 0.46), bottom: h - (phone ? 48 : 88) };
    return (
      <Page {...props} at={at} bare rest={barOf(box) + (phone ? 8 : 40)} stand={stand} foot={foot} {...(held ? { hidden: [boxPart(i)] } : {})}>
        {near !== undefined && <Beside near={near} w={w} h={h} phone={phone} />}
        {told !== null && obs !== null && (happens === null ? <Calls calls={told.calls} when={when} /> : <Happens what={happens} told={told} when={when} arms={obs.arms} box={box} room={room} container={{ id: boxPart(i), paint: paintNumber(boxPaint(i, obs.racks.all)) }} />)}
        <article className="hf-story" data-solid="">{children}</article>
      </Page>
    );
  }
  return (
    <Page {...props} at={at} bare rest={phone ? 96 : h * 0.27} foot={foot}>
      {told !== null && <Calls calls={told.calls} when={when} />}
      <article className="hf-signal hf-paper" data-solid=""><figure className="hf-scene" style={{ backgroundImage: `url("${url}")` }} {...(picture === undefined ? { "aria-hidden": true } : { role: "img", "aria-label": picture })} /><div>{children}</div></article>
    </Page>
  );
}
