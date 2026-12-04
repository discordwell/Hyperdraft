// The intent lane (SPEC §4.2 `IntentView`, §1 #7): one bubble per enemy slot at
// one height, the intent's text verbatim, a fist when it attacks, a dashed
// frame when it hesitates, "?" under hidden intents. When a number counts a
// status the screen does not show yet (rule 47, `byThen`), the bubble says
// which. An enemy with no intent that would act with a do-nothing action
// shows that action in a dashed bubble (rule 155). `intent.action` is never
// drawn. Bubbles flip as `intent` cues land. Each bubble's tail points at its
// enemy: down at its head, or, beside a big enemy's head in the lane, at the face.

import { byThenWords, hitOf } from "./intent.ts";
import type { ReactNode } from "react";
import { Fragment, useLayoutEffect, useRef, useState } from "react";
import type { BubbleTail } from "../shared/layout/encounter.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { useFontsIn } from "../shared/ui/fonts.ts";
import { Glyph } from "../shared/ui/Glyph.tsx";
import type { EncounterModel } from "./model.ts";
import { at, atFoot } from "./place.ts";
import type { Aim } from "./targeting.ts";

export function IntentLane(props: { readonly m: EncounterModel; readonly aim: Aim }) {
  const snap = useSnap();
  const store = useStore();
  const { enc, pv, layout } = props.m;
  return (
    <>
      <div data-region="intent-lane" style={at(layout.intentLane, { pointerEvents: "none" })} />
      {pv.enemies.map((e, i) => {
        const r = layout.bubbles[i];
        if (r === undefined) return null;
        const key = `e${e.uid}`;
        const aimKey = props.aim.keys.get(e.uid);
        const view = enc.enemies.find((x) => x.uid === e.uid) ?? null;
        const intent = snap.intents.has(key) ? snap.intents.get(key)! : (view?.intent ?? null);
        const small = r.w < 130;
        // Three lines must fit inside the lane's height less the frame (3 px borders and padding): 14 px at 1440's 60 px
        // lane, 12 px at 1024's 54 px one, at 1.12 leading. A bubble hangs from the lane's foot, just over the heads,
        // and a longer intent grows up the lane, which no head stands in (layout/encounter.ts). Regression
        // (2026-12-03, VERIFY-client-b defect 2): a bubble hung from the lane's top and a third line covered the
        // Goon's head at 1280.
        const base = { ...atFoot(r, layout.backdrop.h), padding: "3px 5px", fontSize: small || r.h < 58 ? "var(--fs-xs)" : "var(--fs-md)", lineHeight: 1.12, overflow: "hidden", display: "flex", gap: 4, alignItems: "flex-start", zIndex: "var(--z-live)", maxHeight: r.h } as const;
        const tail = layout.tails[i];
        const sizes = small || r.h < 58 ? NARROW_SIZES : WIDE_SIZES;
        if (enc.intentsHidden)
          return (
            <Fragment key={e.uid}>
              <div data-bubble={e.uid} className="paper display" aria-label="Intent hidden" style={{ ...base, justifyContent: "center", border: "var(--stroke) solid var(--ink)", fontSize: "var(--fs-xl)" }}>
                ?
              </div>
              {tail !== undefined && <Tail tail={tail} uid={e.uid} idle={false} />}
            </Fragment>
          );
        if (intent === null) return null;
        // Rule 155: an action that would do nothing now, drawn dashed until the redraw draws its glyph with 0.
        if (intent.nothing !== null) {
          return (
            <Fragment key={e.uid}>
              <div data-bubble={e.uid} data-idle="true" className="ink" style={{ ...base, border: "var(--stroke-hair) dashed var(--paper)" }}>
                <IntentText
                  lead={
                    <span style={{ display: "inline-flex", verticalAlign: "-0.2em", marginRight: 3 }}>
                      <Glyph glyph={{ set: "intent", name: "hesitate" }} size={small || r.h < 58 ? 12 : 14} />
                    </span>
                  }
                  text={intent.text}
                  byThen={[]}
                  sizes={sizes}
                />
              </div>
              {tail !== undefined && <Tail tail={tail} uid={e.uid} idle />}
            </Fragment>
          );
        }
        return (
          <Fragment key={e.uid}>
          <div
            data-bubble={e.uid}
            data-attack={hitOf(intent) !== null ? "true" : undefined}
            className="paper"
            role="note"
            aria-label={`${view?.cast ?? view?.name ?? "Enemy"} intends: ${intent.text}${byThenWords(intent).length > 0 ? `, counting ${byThenWords(intent).join(", ")}` : ""}`}
            onContextMenu={(ev) => {
              ev.preventDefault();
              store.inspect({ kind: "enemy", uid: e.uid });
            }}
            // While aiming, pressing the bubble plays on its enemy and pointing at it moves the aim (SPEC §6.2); the
            // plate is the one button with the key.
            onPointerEnter={() => aimKey !== undefined && store.setAimAt(e.uid)}
            onClick={() => aimKey !== undefined && store.press(aimKey)}
            style={{ ...base, border: `var(--stroke) ${intent.hesitate ? "dashed" : "solid"} var(--ink)`, boxShadow: "var(--shadow-hard)", cursor: aimKey !== undefined ? "crosshair" : undefined }}
          >
            <IntentText
              lead={
                hitOf(intent) !== null && (
                  // In the text's first line, so the lines under it take the bubble's whole width.
                  <span style={{ display: "inline-flex", color: "var(--mark)", verticalAlign: "-0.2em", marginRight: 3 }}>
                    <Glyph glyph={{ set: "intent", name: "attack" }} size={small || r.h < 58 ? 13 : 16} title="attack" />
                  </span>
                )
              }
              text={intent.text}
              byThen={byThenWords(intent)}
              sizes={sizes}
            />
          </div>
          {tail !== undefined && <Tail tail={tail} uid={e.uid} idle={false} />}
          </Fragment>
        );
      })}
    </>
  );
}

/**
 * A bubble's tail: a short wedge from its edge toward its enemy, in the bubble's paper and ink (a dashed bubble's in
 * ink). Its mouth starts inside the bubble and covers the border there, so only its two sides are drawn.
 */
function Tail(props: { readonly tail: BubbleTail; readonly uid: number; readonly idle: boolean }) {
  const { tail } = props;
  // In the tail's own box, pointing down: 12 px across where it leaves the bubble, 8 px past the edge, 4 px inside it.
  const mouth = 4;
  const fill = `1,0 13,0 7,${mouth + 8}`;
  const sides = `1,${mouth} 7,${mouth + 8} 13,${mouth}`;
  const turn = tail.to === "down" ? 0 : tail.to === "right" ? -90 : 90;
  return (
    <svg
      data-bubble-tail={props.uid}
      data-tail={tail.to}
      width={14}
      height={mouth + 9}
      viewBox={`0 0 14 ${mouth + 9}`}
      aria-hidden="true"
      style={{ position: "absolute", left: tail.x - 7, top: tail.y - mouth, zIndex: "var(--z-live)", overflow: "visible", pointerEvents: "none", transformOrigin: `7px ${mouth}px`, transform: `rotate(${turn}deg)` }}
    >
      <polygon points={fill} style={{ fill: props.idle ? "var(--ink)" : "var(--paper)" }} />
      <polyline points={sides} style={{ fill: "none", stroke: props.idle ? "var(--paper)" : "var(--ink)", strokeWidth: props.idle ? 1 : 2, strokeLinejoin: "round", strokeDasharray: props.idle ? "2 2" : undefined }} />
    </svg>
  );
}

/** The intent's sizes, largest first: the lane's own, then down to 10 px before the third line's ellipsis. */
const WIDE_SIZES = ["var(--fs-md)", "var(--fs-sm)", "var(--fs-xs)", "11px"] as const;
const NARROW_SIZES = ["var(--fs-xs)", "11px", "10px"] as const;

/**
 * SPEC §5.5: up to 3 lines, the "by then" note included, then an ellipsis; a text that needs a fourth line first
 * steps its size down. Regressions (2026-12-03): VERIFY-client defect 8, with a "by then" note the text stopped at 2
 * lines and the note that explains the number was cut; VERIFY-client-b, at 1024 a Grab with its note ran to four
 * lines in a 150 px bubble and the note was cut.
 */
function IntentText(props: { readonly lead: ReactNode; readonly text: string; readonly byThen: readonly string[]; readonly sizes: readonly string[] }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fonts = useFontsIn();
  const key = `${props.text}|${props.byThen.join(",")}|${props.sizes.join(",")}|${fonts}`;
  const [fit, setFit] = useState({ key: "", at: 0 });
  const at = fit.key === key ? fit.at : 0;
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null) return;
    const over = el.scrollHeight > el.clientHeight + 1;
    if (fit.key !== key) setFit({ key, at: 0 });
    else if (over && at < props.sizes.length - 1) setFit({ key, at: at + 1 });
  });
  return (
    <span ref={ref} data-intent-text="true" data-fit={at} style={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", fontSize: props.sizes[at] }}>
      {props.lead}
      {props.text}
      {props.byThen.length > 0 && (
        <span className="small" data-by-then="true" style={{ display: "block", fontSize: "min(var(--fs-xs), 1em)" }}>
          by then: {props.byThen.join(", ")}
        </span>
      )}
    </span>
  );
}
