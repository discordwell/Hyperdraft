// What a gift of the dark gods costs, on its slip (offer.tsx): the road that is left to the act's boss, a sign for every stop on it. An
// empty ring is nobody's; over a black one hangs what his god hangs there; his head is where he stands himself; and at the end are
// the boss and, half behind him, the bigger one who waits there for whoever goes round. Where the boss is the very next fight there is no road, and the slip
// says so; in the pump room, where no act is left, a horned shape stands at the end, and nobody says whose it is.

import type { CSSProperties } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { GiftPrice } from "../mechanics/debt/price.ts";
import { Shield } from "./cost.tsx";
import { GODS_SAY_INK } from "./gods.ts";
import type { Kind } from "./shape.tsx";
import { markGlyph } from "./shape.tsx";
import { COSTS, MAP } from "./skin/palette.ts";
import { FoeSign } from "./stop-figure.tsx";
import { letters, u } from "./unit.ts";

/** What of a slip's sizes (offer.tsx `GODS_SLIP`) a road is drawn by: an empty ring, what hangs over one, his head and the one at the end, and the letters of the warning. */
export type RoadSize = { readonly wants: number; readonly ring: number; readonly mark: number; readonly head: number; readonly end: number; readonly warn: number };

/** A stop of the road from above, as on the map; `his`: black. */
const Ring = (props: { readonly w: number; readonly his?: boolean }) => (
  <span style={{ flex: "none", width: u(props.w), height: u(props.w * 0.42), boxSizing: "border-box", borderRadius: "50%", border: `${u(Math.max(1.2, props.w / 9))} solid ${props.his === true ? MAP.edge : COSTS.bone}`, background: props.his === true ? MAP.edge : "none", ...(props.his === true ? { boxShadow: `0 0 0 ${u(1)} ${COSTS.gods}` } : { opacity: 0.75 }) }} />
);

/** His mark over a ring of his. */
function MarkSign(props: { readonly god: Kind; readonly z: RoadSize }) {
  const { z } = props;
  return (
    <span data-road-sign="mark" style={{ flex: "none", display: "flex", flexDirection: "column", alignItems: "center", color: COSTS.bone }}>
      <Glyph name={markGlyph(props.god)} style={{ width: u(z.mark), height: u(z.mark), marginBottom: u(-z.mark * 0.12) }} />
      <Ring w={z.ring} his />
    </span>
  );
}

/** The heads at the road's end: the act's boss, and half behind him the one who waits there. */
function EndHeads(props: { readonly boss: string | null; readonly him: string; readonly px: number }) {
  const { boss, him, px } = props;
  return (
    <span data-road-sign="gate" style={{ position: "relative", flex: "none", display: "flex", alignItems: "flex-end" }}>
      <FoeSign foe={him} size={px} by={u} />
      {boss !== null && <span style={{ display: "flex", marginLeft: u(-px * 0.24), borderRadius: u(px / 6), boxShadow: `0 0 0 ${u(Math.max(1, px / 30))} ${COSTS.ink}` }}><FoeSign foe={boss} size={px} by={u} /></span>}
    </span>
  );
}

/** The sizes at which a whole road has room on its slip: an act's longest has a stop more than the largest have. */
function fitted(z: RoadSize, signs: GiftPrice["signs"], boss: boolean): RoadSize {
  const phone = z.wants === 0, gap = phone ? 3 : 5, room = (phone ? PHONE_ROOM : z.wants - 22) - gap * (signs.length - 1);
  const wide = signs.reduce((n, s) => n + (s === "gate" ? z.end * (boss ? 1.76 : 1) : s === "him" ? z.head : s === "mark" ? Math.max(z.mark, z.ring) : z.ring), 0), k = Math.min(1, room / wide);
  return { ...z, ring: z.ring * k, mark: z.mark * k, head: z.head * k, end: z.end * k };
}
/** What of a phone's slip a road may take, px of it. */
const PHONE_ROOM = 268;

const ROW: CSSProperties = { display: "flex", alignItems: "flex-end", minWidth: 0 };

/** The road of a gift, from left to right as on the map, with a dotted line under it. */
export function RoadStrip(props: { readonly price: GiftPrice; readonly boss: string | null; readonly z: RoadSize }) {
  const { price } = props, { signs, god, him, gate } = price, phone = props.z.wants === 0, z = fitted(props.z, signs, props.boss !== null);
  return (
    <span aria-hidden="true" data-road={signs.join(" ")} style={{ ...ROW, position: "relative", flex: 1, justifyContent: "space-between", gap: u(phone ? 3 : 5), alignSelf: "center", padding: phone ? 0 : `0 ${u(12)} 0 ${u(6)}` }}>
      <span style={{ position: "absolute", left: u(phone ? 2 : 10), right: u(z.end), bottom: u(z.ring * 0.19), borderBottom: `${u(phone ? 1 : 2.5)} dotted ${COSTS.bone}`, opacity: 0.4 }} />
      {signs.map((s, i) =>
        s === "gate" ? gate !== null && <EndHeads key={i} boss={props.boss} him={gate.key} px={z.end} />
        : s === "him" ? him !== null && <span key={i} data-road-sign="him" style={{ position: "relative", flex: "none", display: "flex", borderRadius: u(z.head / 6), boxShadow: `0 0 0 ${u(Math.max(1, z.head / 25))} ${COSTS.gods}` }}><FoeSign foe={him.key} size={z.head} by={u} /></span>
        : s === "mark" ? <MarkSign key={i} god={god} z={z} />
        : <span key={i} data-road-sign="free" style={{ display: "flex", flex: "none" }}><Ring w={z.ring} /></span>)}
    </span>
  );
}

/** A gift taken when the boss is the very next fight: no road, only the two of them. The owner, 31 December 2026: "it'll warn you if you're goign to take the boon right before!" */
export function WarnStrip(props: { readonly price: GiftPrice; readonly boss: string | null; readonly z: RoadSize }) {
  const { price, z } = props, phone = z.wants === 0;
  return (
    <span data-road="gate" data-boss-next="" style={{ ...ROW, flex: 1, alignItems: "center", alignSelf: "center", justifyContent: phone ? "flex-start" : "center", gap: u(phone ? 7 : 16) }}>
      <span className="display" style={{ color: GODS_SAY_INK, fontSize: letters(z.warn), lineHeight: 1.04, textTransform: "uppercase", whiteSpace: "nowrap" }}>The boss is next.{phone ? " " : <br />}So is he.</span>
      {price.gate !== null && <EndHeads boss={props.boss} him={price.gate.key} px={z.end * (phone ? 1 : 1.12)} />}
    </span>
  );
}

/** A gift of the pump room: what it costs is more Block on the last boss, and it isn't said who that is. On a desk in two lines: in one the strip's edge cut off its last letter (a stranger's run, 2027-01-01). */
export function BlockStrip(props: { readonly block: number; readonly z: RoadSize }) {
  const { z } = props, phone = z.wants === 0;
  return (
    <span data-road="last" style={{ ...ROW, flex: 1, alignItems: "center", alignSelf: "center", justifyContent: phone ? "flex-start" : "center", gap: u(phone ? 7 : 16), color: COSTS.bone }}>
      <Glyph name="horned" style={{ width: u(z.end * 1.1), height: u(z.end * 1.1), color: GODS_SAY_INK }} />
      <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: u(phone ? 3 : 6), fontSize: letters(z.warn), lineHeight: 1, whiteSpace: "nowrap" }}><Shield h={z.warn * (phone ? 1.5 : 2)} says={`+${props.block}`} gives={false} /><span style={{ lineHeight: 1.04, textTransform: "uppercase" }}>in the{phone ? " " : <br />}last fight</span></span>
    </span>
  );
}
