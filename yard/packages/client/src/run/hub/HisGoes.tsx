// There is one pad and one deck. While one page moves over another neither page's own is seen (shared/ui/his/style.ts
// `data-his`), and these lie over both: in his corners, or on their way between his corners and home, where the pad hangs on
// the wall and the deck lies on the desk. Each turns on its way from what it is on a page to what it is in the painting.

import type { ActNo } from "@yard/core";
import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import { useSnap } from "../../shared/app/context.tsx";
import { paced } from "../../shared/app/pace.ts";
import type { Frame, Rect } from "../../shared/layout/screens.ts";
import { Block, HisLeaf, HisThings, useHis } from "../../shared/ui/His.tsx";
import { AtHome, hisHome } from "./Office.tsx";

/** Where they are on a page. */
export type HisAt = "corners" | "home";

const over = (r: Rect, at: Rect): string => `translate(${at.x - r.x}px, ${at.y - r.y}px) scale(${at.w / r.w}, ${at.h / r.h})`;

/** One of them, as it is in the corner (`children`) and at home (`home`), one over the other all the way. */
function Goes(props: { readonly corner: Rect; readonly wall: Rect; readonly to: HisAt; readonly ms: number; readonly home: ReactNode; readonly children: ReactNode }) {
  const { corner, wall } = props;
  const lies = useRef<HTMLDivElement>(null);
  const hangs = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const how = { duration: paced(props.ms), easing: "cubic-bezier(0.3, 0, 0.2, 1)", fill: "both", direction: props.to === "home" ? "normal" : "reverse" } as const;
    lies.current?.animate([{ transform: "none" }, { transform: over(corner, wall) }], how);
    hangs.current?.animate([{ transform: over(wall, corner) }, { transform: "none" }], how);
    hangs.current?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1, offset: 0.8 }, { opacity: 1 }], { ...how, easing: "linear" });
    lies.current?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { ...how, easing: "linear" });
  }, []);
  const at = (r: Rect) => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, transformOrigin: "0 0" }) as const;
  return (
    <>
      <div ref={lies} style={at(corner)}>{props.children}</div>
      <div ref={hangs} style={at(wall)}>{props.home}</div>
    </>
  );
}

/** `from` and `to` in `ms` at Normal; `day`: another day's leaf than today's (His.tsx `dayStill`). */
export function HisGoes(props: { readonly from: HisAt; readonly to: HisAt; readonly ms: number; readonly day?: number | undefined; readonly frame: Frame }) {
  const h = useHis();
  const run = useSnap().shown?.run;
  const home = hisHome(props.frame);
  if (run === undefined) return null;
  const act = run.act as ActNo;
  return (
    <div className="his-goes" aria-hidden="true" inert>
      {props.from === props.to ? (
        props.to === "corners" && <HisThings day={props.day} />
      ) : (
        <div className="his">
          <Goes corner={h.leaf} wall={home.calendar} to={props.to} ms={props.ms} home={<AtHome thing="calendar" frame={props.frame} act={act} day={props.day} />}>
            <HisLeaf day={props.day} style={{ inset: 0 }} />
          </Goes>
          <Goes corner={h.block} wall={home.deck} to={props.to} ms={props.ms} home={<AtHome thing="deck" frame={props.frame} act={act} />}>
            <Block deck={run.deck.length} />
          </Goes>
        </div>
      )}
    </div>
  );
}
