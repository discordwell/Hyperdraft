// The title on a desk: she is the picture, and the name, the one sentence and the ways on stand in the black under her (asked for so, 2026-12-23). `--foot`: how far down her belly is.
export const LOOK_TITLE_CSS = `
.hf[data-great] .hf-title { inset: var(--foot) 0 0; } .hf[data-great] .hf-name { margin-top: 24px; font-size: 104px; line-height: 1; } .hf[data-great] .hf-hook { margin-top: 4px !important; font-size: 22px; } .hf[data-great] .hf-ways { position: relative; bottom: auto; margin: auto 0; padding-top: 30px; } .hf[data-great] .hf-notice { bottom: 8px; }
.hf[data-great] :is(.hf-title, .hf-corner) { transition: opacity .32s; } .hf[data-great="leaves"] :is(.hf-title, .hf-corner) { opacity: 0; }
.hf-stars { position: absolute; left: 0; top: 0; width: 112%; height: 100%; animation: hf-stars 150s linear infinite alternate; } @keyframes hf-stars { to { transform: translateX(-10.7%); } }
.hf-fire { position: absolute; opacity: 0; mix-blend-mode: screen; } .hf-fire[data-lit] { animation: hf-fire 2.6s ease-in-out infinite alternate; } @keyframes hf-fire { from { opacity: .1; } to { opacity: .95; } }
@media (prefers-reduced-motion: reduce) { .hf-stars, .hf-fire[data-lit] { animation: none; } }
`;
