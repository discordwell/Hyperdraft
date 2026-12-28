// Parts for nothing, one of them hers: the first ones Wheels gives, a hard fight's and a boss's. Each hangs from its bolt on
// the wall with its slip under it, their names on one line, and a press chooses one (raise.tsx; the owner's sheet,
// 2026-12-24, section 10).

import type { CSSProperties, ReactNode } from "react";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { part } from "../content/keys.ts";
import type { Fit } from "../mechanics/line/fit.ts";
import { WheelFound } from "./brakes.tsx";
import { FitStrip } from "./fit.tsx";
import type { Raised } from "./raise.tsx";
import { Raise } from "./raise.tsx";
import { ART } from "./shape.tsx";
import { ROUND, Slip } from "./slip.tsx";
import { u, unit, unitOf } from "./unit.ts";

export type Part = { readonly relic: string; readonly name: string; readonly text: string };

/** One of them in px of the page as drawn (unit.ts): its picture, its bolt and how much of that is over the picture, what is between the picture and its slip, and the slip. `high`: all of it, with four lines of words. */
export const BOLTED = {
  desk: { d: 220, bolt: 56, over: 29, gap: 18, slip: 268, name: 28, words: 18, high: 440 },
  phone: { d: 92, bolt: 28, over: 13, gap: 6, slip: 196, name: 19, words: 14, high: 220 },
} as const;
/** How each hangs askew, in degrees. */
const ASKEW = [-2, 1.4, -1.2, 2] as const;

/** All of them: `at`, the middle of each across the page, and `top`, where their bolts begin, in design px. `slip`: how wide a slip is, where not as drawn; `by`: how many times as large as drawn all of it is. */
export function Bolted(props: { readonly parts: readonly Part[]; readonly keep: (relic: string) => ActionKey | null; readonly fit: (relic: string) => Fit | null; readonly raised: Raised; readonly at: (i: number) => number; readonly top: number; readonly slip?: number; readonly by?: number }): ReactNode {
  const box = useDesignBox(), form = useForm(), z = BOLTED[form], k = (box === null ? 1 : unitOf(box)) * (props.by ?? 1), wide = props.slip ?? z.slip, phone = form === "phone";
  return (
    <div data-region="options" style={unit(k)}>
      {props.parts.map((p, i) => (
        <div key={p.relic} data-offer={ART.part(p.relic)} style={{ position: "absolute", left: props.at(i) - (wide * k) / 2, top: props.top, width: wide * k }}>
          <Raise k={props.keep(p.relic)} raised={props.raised} name={p.name} line="It works for the rest of the run." page={`r:${p.relic}`} moveOn="relic" style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 0, whiteSpace: "normal" }}>
            <span aria-hidden="true" style={{ position: "relative", display: "block", width: u(z.d), height: u(z.d), marginTop: u(z.over), rotate: `${ASKEW[i % ASKEW.length]}deg`, transformOrigin: `50% ${u(z.bolt / 2 - z.over)}` }}>
              {p.relic === part("no_brakes") ? <WheelFound d={z.d * k} /> : <Art artKey={ART.part(p.relic)} w={z.d * k} h={z.d * k} fit="contain" style={ROUND} />}
              <span style={{ position: "absolute", left: "50%", top: u(-z.over), width: u(z.bolt), height: u(z.bolt), translate: "-50% 0", filter: `drop-shadow(0 ${u(4)} ${u(4)} #000a)` }}>
                <Art artKey="thing/bolt" w={z.bolt * k} h={z.bolt * k} fit="contain" />
              </span>
            </span>
            <Slip name={p.name} w={wide} f={z.name} words={z.words} middle style={{ marginTop: u(z.gap) }}>
              <span data-words="rules" data-tip-clear="">
                <RulesText text={p.text} size={z.words * k} tips />
              </span>
              <FitStrip fit={props.fit(p.relic)} phone={phone} />
            </Slip>
          </Raise>
        </div>
      ))}
    </div>
  );
}
