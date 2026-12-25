// The night is lost (under.md, "How it ends"): the dawn, white and flat, over roofs without a light. He sits on a ridge with the present nobody got,
// Krampus goes home with the basket, and the windows that were lit tonight are on the slope before him, each with its name.

import { useMemo } from "react";
import type { Developer } from "../content/developers.ts";
import type { Size } from "./ink.tsx";
import { row } from "./lastroof.tsx";
import { PICTURES } from "./painted.ts";
import { Scene, over } from "./places.tsx";
import { Parcel } from "./presents.tsx";
import { INK } from "./skin.tsx";

/** On 1440 by 810: the ridge he sits on, and the windows on its slope, so many in a row right of the paper with the words. */
const RIDGE = 500, ROOFS = [[236, 34, 41, 1.8], [300, 46, 42, 2.4], [382, 62, 43, 3]] as const, AT = { x: 590, y: RIDGE + 42, w: 78, dx: 104, dy: 84, across: 8 };

export function LostScene({ size, gave }: { readonly size: Size; readonly gave: readonly Developer[] }) {
  const { k, at } = over(size), painted = PICTURES["lost"], he = PICTURES["santa.dry"], him = PICTURES["krampus.small"];
  const roofs = useMemo(() => ROOFS.map(([y, s, seed, line], i) => `<path d="M-10 ${y}C400 ${y - 22} 900 ${y + 14} 1450 ${y - 12}V810H-10Z" fill="${INK.snow}" stroke-width="${line}"/>${row(-30, 1470, y + 6, s, seed, "#ffffff", INK.shade, i === 2 ? INK.grey : "#93a1ba", line)}`).join(""), []);
  const stands = (p: typeof he, x: number, feet: number, h: number, flip: boolean) => p !== undefined && <img src={p.url} alt="" style={{ position: "absolute", ...at(x - ((p.foot ?? 0.5) * h * p.w) / p.h, feet - h), width: (h * k * p.w) / p.h, height: h * k, maxWidth: "none", ...(flip ? { transform: "scaleX(-1)" } : {}) }} />;
  return (
    <>
      {painted !== undefined ? <img src={painted.url} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /> : <>
        <Scene size={size}>
          <rect width="1440" height="810" fill={INK.snow} /><path d="M0 150L420 96L900 120L1440 40V0H0Z" fill="#dbe4f3" />
          <g stroke={INK.ink} strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: roofs }} />
          <path d={`M-10 ${RIDGE}H1450V820H-10Z`} fill="#dbe4f3" stroke={INK.ink} strokeWidth="6" /><path d={`M-10 ${RIDGE}H1450V${RIDGE + 20}Q1300 ${RIDGE + 32} 1180 ${RIDGE + 20}T900 ${RIDGE + 24}T620 ${RIDGE + 18}T300 ${RIDGE + 26}T-10 ${RIDGE + 20}Z`} fill="#ffffff" stroke={INK.ink} strokeWidth="4" />
        </Scene>
        {stands(him, 1270, 246, 104, true)}{stands(he, 800, RIDGE + 8, 236, false)}
        <span style={{ position: "absolute", ...at(930, RIDGE - 58) }}><Parcel w={76 * k} /></span>
      </>}
      <Scene size={size}>
        {gave.map((d, i) => (
          <g key={d.id} transform={`translate(${AT.x + (i % AT.across) * AT.dx} ${AT.y + Math.floor(i / AT.across) * AT.dy})`}>
            <path d={`M0 0H${AT.w}V50H0Z`} fill="var(--glow)" stroke="var(--k)" strokeWidth="5" /><path d={`M2 48V20L${AT.w * 0.7} 48Z`} fill="var(--glow-pale)" /><path d={`M${AT.w / 2} 0V50M0 20H${AT.w}`} stroke="var(--k)" strokeWidth="4" />
            <text x={AT.w / 2} y={72} textAnchor="middle" fontSize="21" fontWeight="800" fill="var(--letters)" stroke="#dbe4f3" strokeWidth="5" paintOrder="stroke" style={{ fontFamily: "var(--font-body)" }}>{d.name}</text>
          </g>
        ))}
      </Scene>
    </>
  );
}
