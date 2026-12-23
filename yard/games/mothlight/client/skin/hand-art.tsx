import type { CSSProperties, ReactNode } from "react";
import type { WickView } from "../../mechanics/wick.ts";
import { vars } from "./hand.ts";

type Lamp = { readonly x: number; readonly y: number };
type WaterCard = { readonly uid: number; readonly ways?: readonly unknown[] | undefined; readonly waits?: boolean | undefined; readonly answer?: unknown };

export function HandWater(props: {
  readonly hand: { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  readonly spots: readonly { readonly x: number; readonly y: number; readonly w: number; readonly h: number }[];
  readonly cards: readonly WaterCard[];
  readonly lamp: Lamp;
  readonly lineY: number;
  readonly phone?: boolean;
  readonly lit?: readonly boolean[];
}): ReactNode {
  const { hand, spots, cards, lamp, lineY, phone = false } = props;
  return (
    <div className="hand-water" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0, ...vars({ "--hand-line": `${lineY}px` }) }}>
      <svg className="hand-light-fan" width="100%" height="100%" viewBox={`0 0 ${Math.max(1, hand.x + hand.w + 260)} ${Math.max(1, lineY + 120)}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id={phone ? "hand-fan-phone" : "hand-fan-desk"} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--hand-heart)" stopOpacity="0.38" />
            <stop offset="0.22" stopColor="var(--hand-lamp)" stopOpacity="0.22" />
            <stop offset="0.64" stopColor="var(--hand-lamp)" stopOpacity="0.07" />
            <stop offset="1" stopColor="var(--hand-lamp)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={phone ? "hand-water-phone" : "hand-water-desk"} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--hand-lamp)" stopOpacity="0.42" />
            <stop offset="0.42" stopColor="var(--hand-lamp)" stopOpacity="0.13" />
            <stop offset="1" stopColor="var(--hand-lamp)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`M ${lamp.x} ${Math.max(0, lineY - (phone ? 92 : 230))} L ${Math.max(0, lamp.x - (phone ? 70 : 180))} ${lineY + 65} L ${Math.max(0, lamp.x + (phone ? 520 : 1260))} ${lineY + 65} Z`} fill={`url(#${phone ? "hand-fan-phone" : "hand-fan-desk"})`} />
        <path d={`M 0 ${lineY} C ${hand.w * 0.18} ${lineY - 4}, ${hand.w * 0.36} ${lineY + 3}, ${hand.w * 0.54} ${lineY - 1} S ${hand.w * 0.85} ${lineY + 5}, ${hand.w + hand.x + 120} ${lineY}`} fill="none" stroke="var(--hand-moon)" strokeOpacity="0.28" strokeWidth={phone ? 1.3 : 2} />
        <path d={`M ${Math.max(0, lamp.x - 60)} ${lineY + 14} C ${lamp.x + 120} ${lineY + 5}, ${lamp.x + 330} ${lineY + 27}, ${lamp.x + 720} ${lineY + 12}`} fill="none" stroke={`url(#${phone ? "hand-water-phone" : "hand-water-desk"})`} strokeWidth={phone ? 8 : 13} strokeDasharray={phone ? "16 22" : "30 34"} strokeLinecap="round" opacity="0.58" />
      </svg>
      {cards.map((card, i) => {
        const spot = spots[i];
        if (spot === undefined || !(props.lit?.[i] ?? isLit(card))) return null;
        return <span key={card.uid} className="hand-reflection" style={{ left: hand.x + spot.x + spot.w / 2, top: lineY + 2, width: Math.max(34, spot.w * 0.78), transform: `translateX(-50%) rotate(${(i % 3) - 1}deg)` }} />;
      })}
    </div>
  );
}

export const isLit = (card: WaterCard): boolean => card.answer !== undefined ? card.answer !== null : (card.ways?.length ?? 0) > 0 || card.waits === true;

export function Waterline({ cool = false }: { readonly cool?: boolean }): ReactNode {
  return <span className="hand-waterline" data-cool={cool ? "" : undefined} aria-hidden="true" />;
}

export function EnergyDish(props: { readonly n: number | null; readonly wick: WickView | null; readonly className?: string; readonly style?: CSSProperties }): ReactNode {
  const n = props.n ?? 0;
  const catchWick = props.n !== null && (props.wick?.ones ?? [1]).includes(n);
  const flames = Array.from({ length: Math.min(8, Math.max(0, n)) }, (_, i) => {
    const x = 3 + ((i * 29) % 63), y = 2 + ((i * 11) % 15);
    return <i key={i} className="hand-energy-flame" data-last={catchWick && i === Math.min(7, n - 1) ? "" : undefined} style={{ left: x, top: y, transform: `rotate(${(i % 3) - 1}deg)` }} />;
  });
  return (
    <div className={props.className ?? "hand-energy"} style={props.style} data-zero={n === 0 ? "" : undefined} data-lit={catchWick ? "" : undefined} role="img" aria-label={props.n === null ? "Energy" : `Energy ${n}`}>
      <span className="hand-energy-count" data-value-of="energy">{props.n ?? ""}</span>
      <span className="hand-energy-flames">{flames}</span>
      <span className="hand-energy-dish" />
      <span className="hand-energy-smoke" />
    </div>
  );
}

export function EndBoardArt(): ReactNode {
  return (
    <svg className="end-board-art" aria-hidden="true" width="1" height="1" viewBox="0 0 1 1">
      <title>Brass lamp on a driftwood board</title>
    </svg>
  );
}
