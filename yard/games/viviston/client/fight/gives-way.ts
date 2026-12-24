// Where the resting hands lie along her back: a new one was dealt exactly under a hand that held a container there, one name and one number for two (asked for so, 2026-12-23).

/** Dots between two places that are tried. */
const FINE = 8;
/** `wanted`: the place each has when nothing is in its way, from left to right. `busy`: where hands are at work at the height of her back. Each lies as near to its place as it can, in the same order, `step` from the next and `clear` from every busy one, between `from` and `to`. Where there is no room for that they lie closer, first to one another. */
export function givesWay(wanted: readonly number[], busy: readonly number[], { from, to, step, clear }: { readonly from: number; readonly to: number; readonly step: number; readonly clear: number }): readonly number[] {
  if (wanted.length === 0 || (busy.length === 0 && wanted.every((x, i) => x >= from && x <= to && (i === 0 || x - wanted[i - 1]! >= step - 1)))) return wanted;
  for (const [near, off] of [[1, 1], [0.85, 1], [0.7, 1], [0.7, 0.75], [0.55, 0.75], [0.55, 0.5]] as const) {
    const at = Array.from({ length: Math.max(1, Math.floor((to - from) / FINE) + 1) }, (_, i) => from + i * FINE), open = at.map((x) => busy.every((b) => Math.abs(b - x) >= clear * off - 0.5)), apart = Math.ceil((step * near - 0.5) / FINE);
    // The least way for the first `n` of them with the last in each of the places, and where the one before it lies then.
    const back: number[][] = []; let least = at.map((x, i) => (open[i] ? (x - wanted[0]!) ** 2 : Infinity));
    for (const w of wanted.slice(1)) { let best = -1; const whose: number[] = [], next = at.map((x, i) => { const j = i - apart; if (j >= 0 && (best < 0 || least[j]! < least[best]!)) best = j; whose.push(best); return open[i] && best >= 0 ? least[best]! + (x - w) ** 2 : Infinity; }); back.push(whose); least = next; }
    let i = least.reduce((a, v, j) => (v < least[a]! ? j : a), 0); if (least[i] === Infinity) continue;
    const out = [at[i]!]; for (const whose of back.toReversed()) { i = whose[i]!; out.unshift(at[i]!); } return out;
  }
  return wanted;
}
