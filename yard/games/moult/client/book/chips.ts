// Where a blow has knocked the gold off the wood: the red-brown ground it was laid on shows there until the fight is over.

export type Chip = { readonly x: number; readonly y: number; readonly d: string };

const MOST = 14;
let all: readonly Chip[] = [];
const hearers = new Set<() => void>();
const tell = (next: readonly Chip[]): void => { all = next; for (const h of hearers) h(); };

/** A flake's outline: broken along straight edges, wider than high, no two alike. */
function flake(size: number): string {
  const n = 7 + Math.floor(Math.random() * 3), turn = Math.random() * Math.PI;
  return `M${Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI, r = size * (0.45 + Math.random() * 0.55), x = Math.cos(a) * r * 1.35, y = Math.sin(a) * r * 0.8; return `${(x * Math.cos(turn) - y * Math.sin(turn)).toFixed(1)} ${(x * Math.sin(turn) + y * Math.cos(turn)).toFixed(1)}`; }).join("L")}Z`;
}

/** A blow lands at `x`, `y` of the stage, `force` from 0 to 1. */
export function chip(x: number, y: number, force: number): void {
  const n = force < 0.25 ? 1 : force < 0.7 ? 2 : 4, size = 7 + 15 * Math.min(1, force), far = size * 2.4;
  const more = Array.from({ length: n }, (_, i): Chip => ({ x: i === 0 ? x : x + (Math.random() - 0.5) * 2 * far, y: i === 0 ? y : y + (Math.random() - 0.5) * 2 * far, d: flake(i === 0 ? size : size * (0.3 + Math.random() * 0.4)) }));
  tell([...all, ...more].slice(-MOST));
}
/** The gold is whole again, for the next fight. */
export const mendGold = (): void => { if (all.length > 0) tell([]); };

/** The ground is swept, as a turn of hers begins: whatever lies there of itself goes too (Falls.tsx). */
const sweepers = new Set<() => void>();
export const swept = { tell: (): void => { for (const s of sweepers) s(); }, subscribe: (s: () => void): (() => void) => { sweepers.add(s); return () => { sweepers.delete(s); }; } };

export const chips = { subscribe: (h: () => void): (() => void) => { hearers.add(h); return () => { hearers.delete(h); }; }, now: (): readonly Chip[] => all };
