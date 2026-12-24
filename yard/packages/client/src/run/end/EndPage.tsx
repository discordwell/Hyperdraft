// The page a run ends on, lost (../Room9.tsx) or won (../Over.tsx, ../Bench.tsx): drawn in its own pixels, 1728 by 934, and set
// smaller whole, with more of its picture beside it or over it as the window has. The people on it stand in their own bodies
// (stage/end-people.tsx) over the picture and under everything that can be pressed or read.

import type { CSSProperties, ReactNode } from "react";
import { END_PEOPLE } from "../../shared/app/parts.ts";
import { useLater } from "../../shared/app/later.tsx";
import { useDesignBox } from "../../../../shell/src/app/box.ts";
import { endScale } from "../../shared/layout/end.ts";
import { PHONE, useFrameNow } from "../../shared/layout/phone.ts";
import type { EndPerson } from "../../stage/end-people.tsx";
import { ownStage } from "../../../../shell/src/cinema/available.ts";
import { useTextFactor } from "../../shared/theme/text.ts";
import { useTip } from "../../shared/ui/Tip.tsx";
import { useAnim } from "../parts.tsx";
import "../style.ts";

/** The page in its own pixels: how large it is in this window, and how much smaller it is drawn (`k`). */
export type EndSize = { readonly w: number; readonly h: number; readonly k: number; readonly phone: boolean };

export function useEndSize(): EndSize {
  const frame = useFrameNow();
  const size = frame?.size ?? { w: 1728, h: 934 };
  const k = endScale(size);
  return { w: size.w / k, h: size.h / k, k, phone: frame?.form === "phone" };
}

/** `behind`: what lies over the whole page and takes no press (the dark before the bulb). */
export function EndPage(props: { readonly region: string; readonly size: EndSize; readonly behind?: ReactNode; readonly onClick?: () => void; readonly children: ReactNode }) {
  const { w, h, k, phone } = props.size, larger = useTextFactor();
  // The least its small words are, so that they stay readable, and how high a finger needs a thing.
  const vars = { "--k": 1, "--small": `${Math.max(22, 14 / k) * larger}px`, "--tap": `${phone ? PHONE.tap / k : 0}px` } as CSSProperties;
  return (
    <div data-region={props.region} className="run-screen" style={{ display: "block", overflow: "hidden" }} onClick={props.onClick}>
      {props.behind}
      <div className="end" style={{ width: w, height: h, transform: `scale(${k})`, ...vars }}>
        {props.children}
      </div>
    </div>
  );
}

export type OnPage = EndPerson & { readonly name: string; /** What it means that they are here. */ readonly line?: string };

/** Whoever stands on the page, the one behind first; each says who they are under the pointer. */
export function EndPeople(props: { readonly people: readonly OnPage[]; readonly size: EndSize }) {
  const scale = (useDesignBox()?.scale ?? 1) * props.size.k;
  const still = !useAnim();
  const stage = useLater(END_PEOPLE, ownStage());
  return (
    <div className="end-stand" data-region="end-people">
      {stage !== null && ownStage() && <stage.EndPeople people={props.people} still={still} scale={scale} form={props.size.phone ? "phone" : "desk"} />}
      {props.people.map((p) => (
        <Named key={p.file} p={p} />
      ))}
    </div>
  );
}

/** Where somebody stands, for the pointer. */
function Named({ p }: { readonly p: OnPage }) {
  const tip = useTip({ page: null, title: p.name, line: p.line ?? "" });
  const w = p.tall * 0.36;
  return <span {...tip} data-stands={p.file} role="img" aria-label={p.name} style={{ position: "absolute", left: p.x - w / 2, top: p.y - p.tall, width: w, height: p.tall }} />;
}
