// The tutorial's words on the encounter screen. Tokens only (SPEC §9).

export const TEACH_CSS = `
.teach-note { padding: 10px 12px; border: var(--stroke) solid var(--ink); box-shadow: var(--shadow-hard); pointer-events: auto; }
.teach-note p { margin: 2px 0 8px; font-size: var(--fs-lg); line-height: 1.25; }
.teach-kicker { display: flex; align-items: center; justify-content: space-between; font-family: var(--font-display); font-size: var(--fs-sm); letter-spacing: var(--track-display); }
.teach-at { margin-left: 8px; opacity: 0.7; }
.teach-kicker .teach-leave { margin: -6px -8px -6px 0; padding: 6px 8px; min-height: 0; background: none; border: 0; color: inherit; font-size: inherit; text-decoration: underline; text-underline-offset: 3px; }
.teach-row { gap: 8px; }
[data-form="phone"] .teach-note p { font-size: var(--fs-md); }
[data-form="phone"] .teach-kicker .teach-leave { margin: -14px -12px -14px 0; padding: 14px 12px; }
`;
