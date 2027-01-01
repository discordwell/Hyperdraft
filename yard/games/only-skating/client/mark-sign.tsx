// The sign of a god's mark over a fight (docs/yard/only-skating/daemons.md, 3; mechanics/line/marks.ts), the place's own sign over it or
// before it: what hangs there and its blow, with its rule said whole until the first press of the fight, as the place's is. What it
// makes of an end of the turn stands on LAND and RIDE ON; here stands what it goes by: that somebody has fallen, or how her last turn ended.

import type { CSSProperties } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { MarkView } from "../mechanics/types.ts";
import { Strip } from "./cost.tsx";
import { MARK_NAME, markGlyph } from "./shape.tsx";
import type { LineView } from "./shape.tsx";
import { goesBy, markSize } from "./mark-size.ts";
import type { Seen } from "./costs.ts";
import { linesOf, placeEnd, placeFoot, saidOn, signX, useFirstPress, usePlaceAsked } from "./spot-sign.tsx";
import { u, unitOf } from "./unit.ts";

const at = (x: string, y: number): CSSProperties => ({ position: "absolute", left: x, top: y, zIndex: "var(--z-live)" });
/** Right of her head, which on a phone reaches up to where the second of the two rules is said. */
const besideHead = (l: Parameters<typeof saidOn>[2], k: number): number => (l.hero.feet.x + l.hero.height * 0.36) / k + 6;
/** `fresh`: nothing has been done in this fight. `price`: what stands on the place's sign of a landing's cost. */
export function MarkSign(props: { readonly line: LineView; readonly box: DesignBox; readonly l: Parameters<typeof saidOn>[2]; readonly price: Seen | null; readonly fresh: boolean }) {
  const { line, box, l } = props, m = line.mark, p = box.form === "phone", z = markSize(box), k = unitOf(box), still = levelOf(useSnap().shell.settings.motion) === "off";
  const first = useFirstPress(props.fresh && m !== null), asked = usePlaceAsked(), trick = line.spot.trick, rule = (first || asked) && trick !== null ? saidOn(trick, box, l) : null, said = first;
  const foot = rule?.foot ?? placeFoot(line, box), from = said ? (rule?.beside ?? (p ? besideHead(l, k) : signX(box))) : p ? placeEnd(line, props.price, box) + z.gap : signX(box);
  const tip = useTip({ title: m === null ? "" : MARK_NAME[m.god], line: m === null ? "" : `${m.says}${nowOf(m)}` });
  if (m === null) return null;
  const by = goesBy(m), top = said || !p ? foot + z.gap * k : SIDE.y * k, thing = said ? z.said.thing : z.thing;
  return (
    <div data-region="mark-sign" data-mark-of={m.god} {...(m.due ? { "data-due": "" } : {})} style={{ ...at(u(from), top), transition: still ? undefined : "top 160ms ease-out" }}>
      <div {...tip} role="note" aria-label={`${MARK_NAME[m.god]}. ${m.says}`} style={{ display: "inline-flex", rotate: said ? "0.3deg" : undefined }}>
        <Strip h={said ? z.said.h : z.h} f={z.n} torn={said} endPad={`0 ${u(z.pad)}`} pad={said ? `${u(3)} ${u(16)} ${u(3)} ${u(z.pad)}` : `0 ${u(z.pad)}`} end={(
          <>
            <Glyph name={markGlyph(m.god)} style={{ width: u(thing), height: u(thing), flex: "none" }} />
            {m.n > 0 && <span data-mark-n={m.n}>{m.n}</span>}
          </>
        )}>
          {said ? (
            <span data-sentence="stands" style={{ fontSize: u(z.said.px), lineHeight: 1.06, letterSpacing: "0.015em" }}>
              {linesOf(m.says, 2).map((x) => <span key={x} style={{ display: "block", whiteSpace: "nowrap" }}>{x}</span>)}
            </span>
          ) : by === null ? undefined : by === "fell" ? <Glyph name="falls" style={{ width: u(z.n * 0.8), height: u(z.n * 0.8) }} /> : <NotAgain way={by} px={z.n * 0.74} />}
        </Strip>
      </div>
    </div>
  );
}
/** Where a phone has the top of the place's sign (spot-sign.tsx). */
const SIDE = { y: 7 } as const;
const nowOf = (m: MarkView): string => (m.fell === true ? " Somebody has fallen this turn." : m.last != null ? ` Your last turn ended with ${m.last === "land" ? "a landing" : "a ride"}.` : "");
/** How her last turn ended, struck through: the same again brings the whip. */
const NotAgain = (props: { readonly way: "land" | "ride"; readonly px: number }) => (
  <span data-not-again={props.way} style={{ position: "relative", fontSize: u(props.px), letterSpacing: "0.03em" }}>
    {props.way === "land" ? "LAND" : "RIDE"}
    <span aria-hidden="true" style={{ position: "absolute", left: "-7%", right: "-7%", top: "44%", height: "14%", background: "#d01f35", transform: "rotate(-9deg)", borderRadius: 2 }} />
  </span>
);
