// The teaching's own rules (SPEC §11): the guided panel on the encounter
// screen. Tokens only (SPEC §9).

export const TEACH_CSS = `
.teach-note { padding: 7px 9px; border: var(--stroke) solid var(--ink); box-shadow: var(--shadow-hard); font-size: var(--fs-sm); line-height: 1.3; pointer-events: auto; }
.teach-note a { color: inherit; }
.teach-kicker { font-family: var(--font-display); font-size: var(--fs-xs); letter-spacing: var(--track-display); text-transform: uppercase; }
`;
