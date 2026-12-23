// A page with a painting out of the logbook. Until it is painted she and the sky fill its place, and under her whoever is
// met there, where there is a picture of them. Nothing says what the picture shows (asked for so, 2026-12-23).

import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { painted } from "./art.ts";
import { boxPart } from "./her.ts";
import { boxPaint, paintNumber } from "./racks.ts";
import { Calls, Happens } from "./signals/happens.tsx";
import { toldAt } from "./signals/table.ts";
import type { Stand } from "./her-layer.tsx";
import { under } from "./her-layer.tsx";
import type { Props } from "./parts.tsx";
import { Page, barOf, isPhone } from "./parts.tsx";

/** The ship that lay across the way out of an act: on the page after it she leaves it behind, broken as it broke in the fight. */
const BEHIND: Readonly<Record<string, string>> = { toTheRing: "usualChannels", toTheRoads: "properDistance" };
/** Where it lies, in the sky behind her. */
function Behind({ id, box: { size: { w }, scale: s, offset, size } }: { readonly id: string; readonly box: DesignBox }) {
  return createPortal(<img className="hf-behind" src={painted(`hulk/${id}`) ?? undefined} alt="" style={{ left: w * 0.43 * s + offset.x, top: size.h * 0.4 * s + offset.y, width: w * 0.5 * s }} />, under().water);
}

export function StoryPage(props: Props & { readonly at: string; /** Where its painting is, once there is one (`painted`). */ readonly slot: string | null; /** What it shows, for whoever cannot see it and has to choose by it. */ readonly picture?: string; readonly foot?: ReactNode; /** Nothing can be taken back here. */ readonly last?: boolean; readonly children: ReactNode }) {
  const { box, at, slot, picture, foot, children } = props;
  const url = slot === null ? null : painted(slot);
  const phone = isPhone(box);
  const { w, h } = box.size;
  const { obs } = props.model, id = slot?.slice("log/".length) ?? "", behind = BEHIND[id], told = toldAt(id), happens = obs === null ? null : (told?.happens ?? null), when = `${obs?.act} ${obs?.day} ${id}`;
  const stand: Stand = behind !== undefined ? { x: w * (phone ? 0.3 : 0.32), y: h * 0.34, w: w * (phone ? 0.5 : 0.53), band: [barOf(box), h - 4] } : { x: w * 0.275, y: h * (happens !== null ? (phone ? 0.33 : 0.31) : phone ? 0.5 : 0.47), w: w * (happens === null ? 0.49 : 0.44), band: [barOf(box), h - 4] };
  if (url === null) {
    // The last of her containers, where the event is about one.
    const i = Math.max(0, (obs?.containers ?? 0) - 1), held = happens?.is === "container" && (obs?.containers ?? 0) > 0, room = { left: phone ? 14 : 56, right: w * 0.53, top: h * (phone ? 0.5 : 0.46), bottom: h - (phone ? 48 : 88) };
    return (
      <Page {...props} at={at} bare rest={barOf(box) + (phone ? 8 : 40)} stand={stand} foot={foot} {...(held ? { hidden: [boxPart(i)] } : {})}>
        {behind !== undefined && <Behind id={behind} box={box} />}
        {told !== null && obs !== null && <Happens what={told.happens} told={told} when={when} arms={obs.arms} box={box} room={room} container={{ id: boxPart(i), paint: paintNumber(boxPaint(i, obs.racks.all)) }} />}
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
