// The loudspeaker that all sound is switched by (the shell's ui/Sound.tsx), cut out of the paper her map and the wiki are
// of: one of a run's signs (corner.tsx), and by itself over the pictures of the story. S is the pile of played cards here.

import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { HEARD, SoundButton } from "../../../packages/shell/src/ui/Sound.tsx";
import { SIGNS, cornerSizes } from "./margins.ts";
import type { Shape } from "./shape.tsx";

const PAPER = "var(--game-bone)", FOLD = "color-mix(in srgb, var(--game-bone) 78%, var(--ink))", INKED = "var(--ink)";

export function Horn(props: { readonly w: number; readonly h: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 49 44" width={props.w} height={props.h} style={{ flex: "none", overflow: "visible" }}>
      <path d="M2 14.5L12.5 14 28 2.5 28.5 41.5 13 30.5 2.5 30.5Z" fill={PAPER} />
      <path d="M2 14.5L12.5 14 13 30.5 2.5 30.5Z" fill={FOLD} fillOpacity={0.62} />
      <path d="M12.6 14.4L13 30.2" stroke={INKED} strokeWidth={2.4} />
      <g fill="none" strokeLinecap="round">
        <path {...HEARD.on} d="M34 14.5q5.5 7.5 0 15M39.8 8q10.5 14 0 28" stroke={PAPER} strokeWidth={4} />
        <g {...HEARD.off}>
          <path d="M4 4L44 40" stroke={INKED} strokeWidth={9.5} />
          <path d="M4 4L44 40" stroke="var(--hot)" strokeWidth={5} />
        </g>
      </g>
    </svg>
  );
}

/** It alone, where the radio is on a page of a run. */
export function HornAlone({ box }: ViewProps<Shape>) {
  const phone = box.form === "phone", s = cornerSizes(box.size.w, phone);
  return (
    <div data-horn-alone="" style={{ display: "flex", alignItems: "center", boxSizing: "content-box", height: s.h, padding: `${s.y}px ${s.edge}px 0 0`, color: PAPER }}>
      <SoundButton style={{ padding: 0, background: "none", minWidth: phone ? PHONE.tap : 48 }}><Horn w={s.sign * SIGNS.sound} h={s.sign * SIGNS.paper} /></SoundButton>
    </div>
  );
}
