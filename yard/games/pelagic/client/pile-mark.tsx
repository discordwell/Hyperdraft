// The marks of her three piles, on the water beside her hand (fight.tsx) and in RULES (lore/front.tsx).

/** Which pile a pile is: the cards still to draw, the cards played and spent, the cards laid on the floor (`out`). */
export type PileKind = "unseen" | "spent" | "out";
export const PILES: readonly PileKind[] = ["unseen", "spent", "out"];

/**
 * Each pile's own mark (LN617, LN2088, L74; the slice's fixer, 2026-12-20: the three drew one card back, told apart by
 * their tooltips alone): the unseen pile a stack of backs, the spent pile two faces thrown down askew, the cards out of
 * the fight a card struck through.
 */
export function PileMark(props: { readonly kind: PileKind; readonly size: number }) {
  const card = (x: number, y: number, turn: number, fill: string, stroke: string, dash?: string) => (
    <rect x={x} y={y} width={11} height={15} rx={2} transform={`rotate(${turn} ${x + 5.5} ${y + 7.5})`} style={{ fill, stroke, strokeWidth: 1.4, ...(dash === undefined ? {} : { strokeDasharray: dash }) }} />
  );
  return (
    <svg data-pile-mark={props.kind} aria-hidden="true" width={props.size} height={props.size} viewBox="0 0 24 24" style={{ flex: "none", overflow: "visible" }}>
      {props.kind === "unseen" && (
        <>
          {card(8, 6, 0, "var(--chip-frame)", "var(--line)")}
          {card(5, 3, 0, "var(--chip)", "var(--line)")}
          <circle cx={10.5} cy={10.5} r={3} style={{ fill: "none", stroke: "var(--line)", strokeWidth: 1.2 }} />
        </>
      )}
      {props.kind === "spent" && (
        <>
          {card(4, 5, -16, "var(--paper)", "var(--line)")}
          {card(9, 4, 12, "var(--paper)", "var(--line)")}
        </>
      )}
      {props.kind === "out" && (
        <>
          {/* A card laid on the floor's line, never struck through: these cards stand in the fight. */}
          {card(6.5, 2, 0, "var(--paper)", "var(--line)")}
          <path d="M2 21 H22" style={{ stroke: "var(--hot)", strokeWidth: 2.4, strokeLinecap: "round" }} />
        </>
      )}
    </svg>
  );
}
