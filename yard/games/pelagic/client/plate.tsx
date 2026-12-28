// Her health on her, on every page of a run where she is, as the plate under her in a hunt has it (board/water.tsx `Life`):
// an arm's curl, the number, and how much of the whole it is. Curls fly to it and out of it (homing.tsx). On a phone it is in the
// bar. Where a page does not have her in sight it stands by her cards, at the foot of the line.

import type { CSSProperties } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { Point } from "../../../packages/shell/src/page.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { LIFE_BAR, LINE_W } from "./frame.ts";
import { VALUE } from "./shape.tsx";

/** The plate, and the one she wears on the slope, where she is small. */
const SIZE = { plate: { w: 190, h: 36, n: 25 }, small: { w: 112, h: 28, n: 20 } } as const;
export type PlateSize = { readonly w: number; readonly h: number; readonly n: number };
/** Where it stands on a page that does not say where she is: beside her cards, which is under her in the shop and at the treasure. */
const atCards = (box: DesignBox): Point => ({ x: LINE_W + 8 + SIZE.plate.w / 2, y: box.size.h - 10 - SIZE.plate.h / 2 });

/** What her health is called, and what pointing at it says. */
export const healthSaid = (hp: number, max: number) => ({ label: `Health ${hp} of ${max}`, tip: { title: `Health ${hp} of ${max}`, line: "At 0 the run is over." } });

/** What she was given as the act began, beside her health, till she travels on. */
export function Healed(props: { readonly n: number | undefined; readonly at: Pick<CSSProperties, "left" | "top"> }) {
  if ((props.n ?? 0) === 0) return null;
  return <span data-healed={props.n} style={{ position: "absolute", ...props.at, height: 26, display: "flex", alignItems: "center", padding: "0 8px", boxSizing: "border-box", background: "var(--game-hers)", color: "var(--ink)", borderRadius: 13, fontSize: 18, fontWeight: 800, lineHeight: 1, whiteSpace: "nowrap", pointerEvents: "none" }}>+{props.n}</span>;
}

/** `at`: its middle, under her; `size`: as it was in the water of the hunt she is still in; `small`: for where she is small. */
export function HerPlate(props: { readonly hp: number; readonly max: number; readonly healed?: number | undefined; readonly at: Point | DesignBox; readonly size?: PlateSize | undefined; readonly small?: boolean }) {
  const { hp, max } = props;
  const say = healthSaid(hp, max);
  const tip = useTip(say.tip);
  const { w, h, n } = props.size ?? (props.small === true ? SIZE.small : SIZE.plate);
  const { x, y } = "x" in props.at ? props.at : atCards(props.at);
  const plate: CSSProperties = { position: "absolute", left: Math.round(x - w / 2), top: Math.round(y - h / 2), width: w, height: h, zIndex: 4, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 7, padding: "0 9px", background: "var(--ink)", color: "var(--paper)", border: "2px solid var(--line)", borderRadius: h * 0.32, pointerEvents: "auto", lineHeight: 1 };
  return (
    <span {...tip} role="img" aria-label={say.label} data-her-plate="" className="display" style={plate}>
      <span aria-hidden="true" style={{ color: "var(--game-hers)", display: "inline-flex", flex: "none" }}><Glyph name="health" size={Math.round(n * 0.84)} /></span>
      <span data-value-of={VALUE.hp} style={{ fontSize: n, fontWeight: 800, fontVariantNumeric: "tabular-nums", flex: "none" }}>{hp}</span>
      <span aria-hidden="true" style={{ flex: "1 1 0", minWidth: 0, position: "relative", height: Math.round(h * 0.42), borderRadius: 99, overflow: "hidden", background: LIFE_BAR.gone, border: "1.4px solid var(--game-hers)", boxSizing: "border-box" }}>
        {/* While curls are on their way it is as full as the number says (homing.tsx `count`). */}
        <span style={{ display: "block", height: "100%", width: `calc(100% * var(--shown, ${hp}) / ${Math.max(1, max)})`, background: "var(--game-hers)", boxShadow: LIFE_BAR.shine, transition: "width 160ms ease-out" }} />
        {/* In eight, as her arms are. */}
        {Array.from({ length: 7 }, (_, i) => <span key={i} style={{ position: "absolute", left: `${((i + 1) * 100) / 8}%`, top: 0, bottom: 0, width: 2, marginLeft: -1, background: "var(--ink)" }} />)}
      </span>
      <Healed n={props.healed} at={{ left: w + 2, top: Math.round(h / 2) - 13 }} />
    </span>
  );
}
