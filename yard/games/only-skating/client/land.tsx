// The landing on a foe (docs/yard/only-skating/frame.md, section 5; the owner's sheet, 2026-12-24): a strip of paper under
// his health with one word and one price, there only while she has a line to land. What it does to him is scraped off his
// bar over it (`Scrape`), and all of his column takes the press (fight.tsx). What it costs her adds up from what stands on
// the page: the blows of those it leaves standing, the price in the place's sign, less her Block.

import type { CSSProperties } from "react";
import { capitalize, andList } from "../../../packages/core/src/index.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { arrivedStyle, useAlong } from "../../../packages/shell/src/ui/presence.ts";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { part } from "../content/keys.ts";
import { PartSign, Price, Strip, u } from "./cost.tsx";
import type { SeenPart } from "./costs.ts";
import { comesOf, firstPart } from "./costs.ts";
import { Claim, KIND_NAME, LAND, ULTIMATE, afterLine, claimsOf, tookWords } from "./line.tsx";
import { UNSURE } from "./num.tsx";
import { whole } from "./sum.tsx";
import { thingGlyph } from "./place-marks.ts";
import type { End } from "./shape.tsx";
import { ART, FIG } from "./shape.tsx";
import { COSTS } from "./skin/palette.ts";
import type { EndNumbers } from "./would.ts";

/** The strip at the sizes it was drawn in: on a desk, in a crowd's narrow column, and on a phone. */
const LOOKS = {
  wide: { h: 46, f: 35, pad: [15, 58], price: 50, priceF: 35, over: 56, out: 26, part: 30 },
  tight: { h: 40, f: 28, pad: [10, 54], price: 50, priceF: 35, over: 53, out: 26, part: 26 },
  phone: { h: 29, f: 23, pad: [9, 38], price: 32, priceF: 23, over: 36, out: 16, part: 18 },
} as const;
export type LandLook = keyof typeof LOOKS;

/** What a landing says under the pointer: what it does to them, and what then happens to her. */
export function landLine(e: End, name: (uid: number) => string, hp: number | null): string {
  const took = tookWords(e.took, name);
  const ult = e.ultimates.length === 0 ? "" : ` ${capitalize(andList(e.ultimates.map((k) => `four ${KIND_NAME[k].many}`)))}: ${e.ultimates.length === 1 ? `an ${ULTIMATE}` : `${e.ultimates.length} ${ULTIMATE}s`}.`;
  return `${e.words}${ult}${took === "" ? "" : ` ${took}.`}${e.goesOn === true ? "" : ` ${afterLine(e, hp)}`}`;
}

/**
 * The strip on its foe, its middle at `x` and its top at `y`. `then`: with the card looked at, or null where that card
 * leaves no such landing. `points`: he is pointed at. `parts`: what it costs her that stands nowhere else on the page.
 */
export function LandMark(props: { readonly end: End; readonly then?: EndNumbers | null | undefined; readonly at: { readonly x: number; readonly y: number }; readonly look: LandLook; readonly name: (uid: number) => string; readonly hp: number | null; readonly points: boolean; readonly aimed: boolean; readonly parts: readonly SeenPart[]; readonly thing: string | null }) {
  const { end: e, then, look, hp, aimed } = props, uid = e.foe ?? 0;
  const tip = useTip({ title: `${LAND} on ${props.name(uid)}: ${whole(e.deals ?? 0)} damage`, line: landLine(e, props.name, hp) });
  const arrived = useAlong(FIG.foe(uid));
  const gone = then === null;
  return (
    <ActionButton
      actionKey={e.key}
      tip={tip}
      // No tooltip lies over it, the line's own above all: it is what she reads the line for (shell `placeTip`).
      attrs={{ "data-tip-clear": "", "data-land": FIG.foe(uid), [ATTR.goesWith]: FIG.foe(uid), ...(e.ultimates.length > 0 ? { "data-ultimate": e.ultimates.join(" ") } : {}), ...(props.points ? { "data-points": "" } : {}) }}
      style={{ ...BARE, position: "absolute", left: props.at.x, top: props.at.y, zIndex: "var(--z-live)", pointerEvents: aimed ? "none" : "auto", ...arrivedStyle(arrived) }}
    >
      <LandFace look={look} cannot={aimed || gone} comes={comesOf(then == null ? e.after : then.after, then == null ? (e.gains ?? 0) : then.gains, hp)} would={then != null && takes(then) !== takes(e)} star={uid + 2} part={aimed || gone ? null : firstPart(props.parts)} thing={props.thing} brings={e.brings} goesOn={e.goesOn === true} />
      {claimsOf(e).map((s, i) => (
        <Claim key={i} says={s} />
      ))}
    </ActionButton>
  );
}
const takes = (e: Pick<EndNumbers, "after"> | End): unknown => (e.after === UNSURE ? UNSURE : (e.after?.takes ?? null));

const BARE: CSSProperties = { transform: "translateX(-50%)", display: "inline-flex", alignItems: "center", minWidth: 0, minHeight: 0, padding: 0, border: "none", borderRadius: 0, background: "none", whiteSpace: "nowrap" };

/** The strip that only stands there while a card is looked at that would leave a line to land. It is pressed by nothing. */
export function LandComes(props: { readonly then: EndNumbers; readonly at: { readonly x: number; readonly y: number }; readonly look: LandLook; readonly uid: number; readonly hp: number | null }) {
  const { then } = props;
  return (
    <span aria-hidden="true" data-would-land="" data-tip-clear="" style={{ ...BARE, position: "absolute", left: props.at.x, top: props.at.y, zIndex: "var(--z-live)", pointerEvents: "none" }}>
      <LandFace look={props.look} cannot={false} comes={comesOf(then.after, then.gains, props.hp)} would star={props.uid + 2} part={null} thing={null} brings={false} goesOn={then.goesOn === true} />
    </span>
  );
}

function LandFace(props: { readonly look: LandLook; readonly cannot: boolean; readonly comes: ReturnType<typeof comesOf>; readonly would: boolean; readonly star: number; readonly part: SeenPart | null; readonly thing: string | null; readonly brings: boolean; readonly goesOn: boolean }) {
  const z = LOOKS[props.look], { part: p } = props;
  // What it does to the turn, or to him, that no number says: her turn goes on after it, or what is in him comes out.
  const does = props.goesOn ? <span data-goes-on="" style={{ display: "inline-flex", margin: `0 ${u(-4)}` }}><ThingHeld thing={{ picture: ART.part(part("double_set")), name: "", text: "" }} size={props.look === "phone" ? 18 : 30} /></span> : props.brings ? <Glyph name={thingGlyph("receiver")} style={{ width: u(z.f * 0.9), height: u(z.f * 0.9) }} /> : null;
  return (
    <>
      <Strip h={z.h} f={z.f} cannot={props.cannot} pad={`0 ${u(props.cannot ? z.pad[0] : z.pad[1])} 0 ${u(z.pad[0])}`}>
        {does}
        {LAND}
        {p !== null && <span style={{ display: "inline-flex", marginRight: u(2), padding: `${u(2)} ${u(5)}`, background: COSTS.ink, clipPath: "polygon(0 6%,97% 0,100% 93%,3% 100%)" }}><PartSign part={p} h={z.part} thing={props.thing} /></span>}
      </Strip>
      {!props.cannot && (
        <span style={{ display: "inline-flex", margin: `0 ${u(-z.out)} 0 ${u(-z.over)}` }}>
          <Price comes={props.comes} h={z.price} f={z.priceF} star={props.star} would={props.would} />
        </span>
      )}
    </>
  );
}

/** What it leaves a foe with, on his bar: what it takes is scraped off the red, and the number stands at the end of what is left. */
export type Left = { readonly hp: number; readonly max: number; readonly leaves: number; /** He is out of the fight with it. */ readonly falls: boolean; /** The health he gets back up with. */ readonly up: number | null; readonly would: boolean };
export function Scrape(props: { readonly of: Left; readonly rect: Rect; readonly f: number }) {
  const { hp, max, leaves, falls, up, would } = props.of, { rect } = props;
  if (leaves >= hp && !falls && up === null) return null;
  const share = (n: number): string => `${(100 * Math.max(0, Math.min(max, n))) / max}%`, out = leaves <= 0 || falls;
  // The number stands in the red, unless what is left of that is too short for it.
  const fits = (rect.w * leaves) / max > String(leaves).length * props.f * 0.52 + 8;
  const says = <span style={would ? { borderBottom: `2px solid ${COSTS.bone}` } : {}}>{leaves}</span>;
  return (
    <span aria-hidden="true" data-scrape={leaves} {...(falls ? { "data-falls": "" } : {})} style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, pointerEvents: "none", fontFamily: "var(--font-display)", fontSize: props.f, lineHeight: 1, color: COSTS.bone, whiteSpace: "nowrap", textShadow: `0 1px 0 ${COSTS.under}, 0 0 4px ${COSTS.under}` }}>
      <span style={{ position: "absolute", top: 0, bottom: 0, left: out ? 0 : share(leaves), width: `calc(${share(hp)} - ${out ? "0%" : share(leaves)})`, background: `repeating-linear-gradient(112deg, ${COSTS.bone} 0 2px, transparent 2px 6px), ${COSTS.theirsDeep}` }} />
      {out ? (
        <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, height: "100%", padding: `0 ${u(9)}`, background: COSTS.ink }}>
            <Glyph name={up === null ? "falls" : "gets_up"} style={{ width: rect.h * 0.9, height: rect.h * 0.9 }} />
            {up}
          </span>
        </span>
      ) : (
        <span style={{ position: "absolute", top: 0, bottom: 0, display: "flex", alignItems: "center", ...(fits ? { right: `calc(100% - ${share(leaves)} + 4px)` } : { left: `calc(${share(leaves)} + 3px)`, background: COSTS.theirsDeep, padding: "0 3px" }) }}>{says}</span>
      )}
    </span>
  );
}
