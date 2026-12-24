// SCP-106 behind a card of the hand (mechanics/cage/foes/scp_106.ts; 2026-12-23), on the desk's cards and a phone's tabs:
// rot spreads round the card he is behind and his fingers come over its top edge, a stain lies on the one he goes to next,
// and with a card held, both show where playing it would send him. The rot lies under the card and shows only past its
// edges, and the fingers stop short of its name, so nothing the card says is under them (the coordinator, 2026-12-23).

import type { CSSProperties } from "react";
import type { CageView } from "../mechanics/cage/words.ts";
import type { PlayPreview } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

/** What he does at one card of the hand: he is there, he goes there next, or he would be there once the card held is played. */
export type AtCard = "here" | "leaves" | "next" | "would";

/** What he does at each card of the hand, by uid: from the cage as it is, and what the card held would do. */
export function behindAt(cage: CageView | null, preview: PlayPreview | null): ReadonlyMap<number, AtCard> {
  const out = new Map<number, AtCard>();
  const at = cage?.things.find((x) => x.foe?.behind !== undefined)?.foe?.behind;
  if (at === undefined) return out;
  const to = preview?.does.find((s) => s.kind === "comesUp")?.on;
  if (at.next !== null && preview === null) out.set(at.next.card, "next");
  out.set(at.card, to === undefined ? "here" : "leaves");
  if (to !== undefined && "card" in to) out.set(to.card, "would");
  return out;
}

const PIT = "#0b0715", RUST = "#9f502e", SKIN = "#3d3554", FOLD = "#7d7396", NAIL = "#cfc6e2";

/** The edge of a patch of rot `out` px past a box: a closed line that swells and sinks, the same for the same `turn`. */
function rim(w: number, h: number, out: number, turn: number): string {
  const steps = 44;
  const points = Array.from({ length: steps }, (_, i) => {
    const a = (i / steps) * 2 * Math.PI;
    const swell = out * (0.62 + 0.24 * Math.sin(5 * a + turn) + 0.2 * Math.sin(11 * a + 2 * turn) + 0.14 * Math.sin(17 * a));
    // Along a box with round corners, and out from it.
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const k = 1 / (Math.abs(c) ** 7 + Math.abs(s) ** 7) ** (1 / 7);
    return `${(w / 2 + c * (k * (w / 2) + swell)).toFixed(1)},${(h / 2 + s * (k * (h / 2) + swell)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

const over = (z: number): CSSProperties => ({ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none", zIndex: z });

/** The rot round a card, drawn under it: `next`, a stain at its head alone. */
export function Rot(props: { readonly uid: number; readonly so: AtCard; readonly w: number; readonly h: number; readonly u?: number; readonly turn: number }) {
  const { so, w, h, u = 1, turn } = props;
  const stain = so === "next";
  const out = (stain ? 9 : 17) * u;
  return (
    <svg {...{ [`data-rot-${so}`]: String(props.uid) }} aria-hidden="true" width={w} height={h} style={{ ...over(-1), opacity: so === "leaves" ? 0.35 : so === "would" ? 0.7 : stain ? 0.75 : 1, ...(stain ? { clipPath: `inset(${-30 * u}px ${-30 * u}px ${h * 0.72}px)` } : {}) }}>
      <path d={rim(w, h, out + 2.5 * u, turn)} fill={RUST} />
      <path d={rim(w, h, out, turn)} fill={PIT} />
    </svg>
  );
}

/** How far past its edge his finger ends come down on the card, before `FINGER_U`: short of its name. */
export const FINGER_IN = 5;
/** His fingers, left to right: where each is along the edge, and how far it stands up past it. */
const FINGERS = [[7, 10], [15.5, 12.5], [24, 12], [32.5, 9]] as const;
/** How big they are drawn on a card at its full size. */
const FINGER_U = 1.45;
const COME_UP = "@keyframes beast-fingers { from { transform: translateY(18px); opacity: 0; } }";

/** His fingers over a card's top edge, drawn over it. A held card's answer (`would`) is dashed, as what would be is everywhere. */
export function Fingers(props: { readonly uid: number; readonly so: AtCard; readonly w: number; readonly u?: number; readonly name: string }) {
  const { so, w } = props;
  const u = (props.u ?? 1) * FINGER_U;
  if (so === "next") return null;
  const would = so === "would";
  return (
    <svg {...{ [`data-fingers-${so}`]: String(props.uid) }} {...(would ? { "data-preview": "" } : {})} role="img" aria-label={would ? `SCP-106 would be behind ${props.name}` : `SCP-106 is behind ${props.name}`} width={w} height={20} style={{ ...over(2), top: 0, height: 20, opacity: so === "leaves" ? 0.35 : 1 }}>
      <style>{COME_UP}</style>
      <g style={so === "here" ? { animation: "beast-fingers 240ms ease-out backwards" } : {}}>
        {FINGERS.map(([x, up], i) => (
          <g key={x} transform={`translate(${x * u} 0) scale(${u}) rotate(${(i - 1.5) * 4})`}>
            <rect x={-5} y={-up} width={10} height={up + FINGER_IN} rx={5} fill={SKIN} stroke={would ? PALETTE.pink : PIT} strokeWidth={1.6} {...(would ? { strokeDasharray: "3 2" } : {})} />
            <path d={`M-3 ${-up + 6}q3 -2 6 0M-3 ${-up + 9}q3 -2 6 0`} fill="none" stroke={FOLD} strokeWidth={1.2} />
            <rect x={-2.6} y={FINGER_IN - 6} width={5.2} height={5} rx={2.2} fill={NAIL} />
          </g>
        ))}
      </g>
    </svg>
  );
}
