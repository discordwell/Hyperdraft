// ONE MORE! (mechanics/cage/videos.ts `callsNow`): beside END TURN, who he can call to the door now, as its own picture with
// its nerve and its push as its plate will have them. It stands where HOLD DOOR does, and never with it: the one is offered
// while the bars hold, the other while they are short.

import type { CSSProperties } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { saysOf } from "../mechanics/cage/foes/index.ts";
import type { Call } from "../mechanics/cage/videos.ts";
import { widthOf } from "./letters.ts";
import type { Awaited } from "./quiet.ts";
import { useAwaited } from "./quiet.ts";
import type { BeastObs } from "./shape.tsx";
import { CONTROL } from "./shape.tsx";
import { HOLDS } from "./skin.tsx";
import { ThingPicture } from "./thing-picture.tsx";

const KEY = "mech:cage:one-more", WORDS = "ONE MORE";

const PAIR: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 2 };

/** Whom he can call now, once what he did last has played out; null while he can't. */
export function useCall(waits: Awaited): Call | null {
  const snap = useSnap(), quiet = !useAwaited(waits);
  const calls = (snap.obs as BeastObs | null)?.video?.calls;
  return quiet && calls !== undefined && snap.legal.some((l) => l.key === KEY) ? calls : null;
}

/** The control, `w` by `h`; `flat`: its picture beside its words, as a phone has room for. */
export function OneMore(props: { readonly call: Call; readonly w: number; readonly h: number; readonly flat?: boolean; readonly style?: CSSProperties }) {
  const { call, w, h, flat = false } = props, own = saysOf(call.enemy, false);
  const tip = useTip({ title: `One more: ${call.name}`, line: `${own === null ? "" : `${own}\n`}The door stays open until it runs in, and it counts as two: the cell then pays ${call.pays}.` });
  const picture = flat ? Math.min(h - 6, w * 0.36) : Math.min(w - 12, h - 64), room = flat ? w - picture - 16 : w - 12;
  const px = Math.min(flat ? 20 : 24, Math.floor(room / widthOf(WORDS, 1, "loud")));
  // Its three numbers in one row, as large as they stand there with their two signs.
  const small = Math.min(flat ? 13 : 16, Math.floor((room - (flat ? 14 : 20)) / (widthOf(`0/${call.nerve}${call.push}${call.pays}`, 1, "loud") + 2)));
  return (
    <ActionButton actionKey={KEY} control={CONTROL.oneMore} tip={tip} style={{ width: w, height: h, minHeight: 0, boxSizing: "border-box", padding: 4, display: "flex", flexDirection: flat ? "row" : "column", alignItems: "center", justifyContent: "center", gap: flat ? 6 : 3, ...HOLDS, ...props.style }}>
      <ThingPicture enemy={call.enemy} size={picture} />
      <span className="display" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, lineHeight: 1, whiteSpace: "nowrap" }}>
        <span style={{ fontSize: px }}>{WORDS}</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: flat ? 6 : 8, fontSize: small }}>
          <span>0/{call.nerve}</span>
          <span style={PAIR}><Glyph name="push" size={small} />{call.push}</span>
          <span style={PAIR}><Glyph name="prize" size={small} />{call.pays}</span>
        </span>
      </span>
    </ActionButton>
  );
}
