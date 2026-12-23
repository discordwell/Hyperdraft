// The plate a page's sums stand on (../token.tsx): night glass with a thin edge of moonlight, as a mark in a fight has; what is
// the lantern's doing is lit by it, and what an answer takes is red.

const NIGHT = "7, 18, 38", LAMP = "255, 207, 120", TAKES = "255, 179, 163";

export const TOKEN_CSS = `
.token { display: inline-flex; align-items: center; gap: 0.5em; padding: 0.22em 0.6em; border-radius: 0.5em; background: rgba(${NIGHT}, 0.8); box-shadow: inset 0 0 0 1.5px rgba(156, 191, 210, 0.36); color: var(--paper); font-weight: 600; line-height: 1.15; white-space: nowrap; font-variant-numeric: tabular-nums; cursor: default; }
.token[data-lit] { color: rgb(${LAMP}); box-shadow: inset 0 0 0 1.5px rgba(${LAMP}, 0.62), 0 0 16px rgba(255, 176, 70, 0.24); }
.token[data-cost] { color: rgb(${TAKES}); box-shadow: inset 0 0 0 1.5px rgba(${TAKES}, 0.5); }
.token-sum { display: inline-flex; align-items: center; gap: 0.26em; }
.money { display: inline-flex; align-items: center; gap: 0.24em; white-space: nowrap; }
.tokens { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
`;
