// The teaching's own rules (SPEC §11): the guided panel and margin notes, on
// the encounter screen and the run screens. Tokens only (SPEC §9).

export const TEACH_CSS = `
.teach-note { padding: 7px 9px; border: var(--stroke) solid var(--ink); box-shadow: var(--shadow-hard); font-size: var(--fs-sm); line-height: 1.3; pointer-events: auto; }
.teach-note a { color: inherit; }
.teach-kicker { font-family: var(--font-display); font-size: var(--fs-xs); letter-spacing: var(--track-display); text-transform: uppercase; }
.teach-links { display: flex; flex-wrap: wrap; gap: 4px 10px; margin-top: 5px; font-family: var(--font-display); font-size: var(--fs-sm); letter-spacing: var(--track-display); text-transform: uppercase; }
.teach-close { min-height: 0; min-width: 0; padding: 0 6px; font-size: var(--fs-md); background: var(--paper); color: var(--on-paper); border: var(--stroke-hair) solid var(--ink); line-height: 1.3; }
.teach-caption { margin: 0; padding-left: 14px; }
.teach-caption li { margin: 0 0 2px; }
`;
