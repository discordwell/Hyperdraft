// Pip on the chart: the Pip of the fights, small, with his lantern up (figure.ts lays him). Once the lantern on the string
// is out his is too (2026-12-23: it burned on over the words "Your lantern is out").

import { useLayoutEffect, useRef } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { layMark } from "./figure.ts";

/** `high` px from his soles to his feelers; `left` and `top`: where his feet are; `lit`: whether his lantern burns. */
export function PipMark(props: { readonly high: number; readonly lit: boolean; readonly left?: number; readonly top?: number }) {
  const ref = useRef<HTMLDivElement>(null), still = levelOf(useStore().getSnapshot().shell.settings.motion) === "off";
  useLayoutEffect(() => layMark(ref.current!, props.high, still), [props.high, still]);
  return <div ref={ref} data-region="pip-mark" data-lamp={props.lit ? undefined : "out"} style={{ position: "absolute", left: props.left ?? 0, top: props.top ?? 0 }} />;
}
