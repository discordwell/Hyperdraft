// What a press went past jumps, one after another, where it stands: her stones until she has chosen them (stones.tsx), and what
// a card wants before the open water takes it (hand.tsx). Regression (two strangers, 2026-12-24): a card was pressed before
// the stones, and Carry Stones let go before a source was picked, and nothing answered.

/** `high`: how far up, in px. */
export function jumps(els: Iterable<Element>, high: number): void {
  [...els].forEach((el, i) => el.animate?.([{}, { translate: `0 ${-high}px`, scale: "1.16" }, {}], { duration: 420, delay: i * 70, easing: "cubic-bezier(.3,.1,.3,1)" }));
}
