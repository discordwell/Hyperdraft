// The title: she is the picture, and the name, the one sentence and the ways on stand in the black under her (asked for so, 2026-12-23). `--foot`: how far down her belly is.
export const LOOK_TITLE_CSS = `
.hf[data-great] .hf-title { inset: var(--foot) 0 0; } .hf[data-great] .hf-name { margin-top: 24px; font-size: 104px; line-height: 1; } .hf[data-great] .hf-hook { margin-top: 4px !important; font-size: 22px; } .hf[data-great] .hf-ways { position: relative; bottom: auto; margin: auto 0; }
/* One of the ways on is bright, and it is the first. */
.hf[data-great] .hf-ways .hf-plain { background: rgba(20, 6, 22, .62); color: #fbefe3; border: 1.5px solid #8d7480; box-shadow: none; } .hf[data-great] .hf-ways .hf-plain:is(:hover, :focus-visible) { border-color: #fbefe3; } .hf[data-great] .hf-notice { bottom: 8px; }
.hf[data-great] :is(.hf-title, .hf-corner) { transition: opacity .32s; } .hf[data-great="leaves"] :is(.hf-title, .hf-corner) { opacity: 0; }
.hf[data-great][data-form="phone"] .hf-name { margin-top: 2px; font-size: 46px; } .hf[data-great][data-form="phone"] .hf-hook { margin-top: 0 !important; font-size: 13.5px; } .hf[data-great][data-form="phone"] .hf-title:has(.hf-notice) .hf-ways { bottom: auto; margin: 7px 0 0; } .hf[data-great][data-form="phone"] .hf-notice { bottom: 3px; }
.hf-stars { position: absolute; inset: 0; width: 100%; height: 100%; } .hf-star { position: absolute; left: 93%; top: 15%; width: 2.6px; height: 2.6px; border-radius: 50%; background: rgb(236 220 222 / .62); animation: hf-star 210s linear infinite; } @keyframes hf-star { to { transform: translate(-96vw, 7vh); } }
.hf-fire { position: absolute; opacity: 0; mix-blend-mode: screen; } .hf-fire[data-lit] { animation: hf-fire 2.6s ease-in-out infinite alternate; } @keyframes hf-fire { from { opacity: .1; } to { opacity: .95; } }
@media (prefers-reduced-motion: reduce) { .hf-star, .hf-fire[data-lit] { animation: none; } }
`;
