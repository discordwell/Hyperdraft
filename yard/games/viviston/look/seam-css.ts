// How the crossing between the first two acts looks and moves in the new look. Everything starts by itself, and a press shows all of it at once (`data-past`).
const DARK = '0 0 3px #0d0310, 0 0 8px #0d0310, 0 0 16px #0d0310', T = (s: number): string => `calc(${s}s * var(--pace, 1))`;
export const LOOK_SEAM_CSS = `
.hf[data-made="seam"] { --good: #a9e3d3; } .hf[data-made="seam"] .hf-tendon { display: none; }
.hf[data-made="seam"] .hf-foot { left: auto; right: 34px; } .hf[data-made="seam"] .hf-foot button { background: rgba(20, 6, 22, .62); color: #fbefe3; border: 1.5px solid #8d7480; box-shadow: none; } .hf[data-made="seam"] .hf-foot button:is(:hover, :focus-visible) { border-color: #fbefe3; }
.lk-cross { position: absolute; inset: 0; overflow: hidden; } .hf-hold > .lk-cross { background: #0d0310; } .lk-cross-page { position: absolute; left: 0; top: 0; width: 0; height: 0; transform-origin: 0 0; } .lk-cross canvas { position: absolute; }
.lk-ahead { position: absolute; animation: lk-rises ${T(3.2)} cubic-bezier(.16, .7, .3, 1) both; } @keyframes lk-rises { from { transform: translateY(150px); opacity: 0; } 45% { opacity: 1; } }
.lk-cross .hf-city { animation: none; } .lk-cross .hf-city > canvas[data-comes="true"] { opacity: .3; animation: lk-would ${T(1.5)} ${T(3)} ease-in-out infinite alternate backwards; } @keyframes lk-would { from { opacity: 0; } to { opacity: .5; } }
.lk-piece { position: absolute; animation: lk-drifts 46s cubic-bezier(.1, .5, .4, 1) both; } .lk-piece > * { position: absolute; transform: translate(-50%, -50%) rotate(var(--turn)); filter: brightness(.4) saturate(.55); animation: lk-turns 46s cubic-bezier(.1, .5, .4, 1) both; } .lk-piece > img { height: auto; max-width: none; }
@keyframes lk-drifts { from { transform: translate(150px, 34px); } to { transform: translate(-190px, -44px); } } @keyframes lk-turns { from { transform: translate(-50%, -50%) rotate(calc(var(--turn) - var(--by))); } to { transform: translate(-50%, -50%) rotate(calc(var(--turn) + var(--by))); } }
.lk-passes > canvas { animation: lk-passes 30s linear both; } @keyframes lk-passes { from { transform: translateX(0); } to { transform: translateX(calc(4 * var(--by))); } }
.lk-seam { position: absolute; z-index: 1; transform-origin: 0 0; pointer-events: none; color: #fbefe3; text-shadow: ${DARK}; } .lk-seam > * { position: absolute; margin: 0; animation: lk-said ${T(0.9)} ease-out both; } @keyframes lk-said { from { opacity: 0; transform: translateY(8px); } }
.lk-seam h1 { left: 54px; top: 78px; font-size: 68px; line-height: 1; animation-delay: ${T(1.9)}; } .lk-seam p { left: ${1336 - 230}px; top: 604px; width: 460px; text-align: center; font-size: 21px; line-height: 1.35; animation-delay: ${T(2.7)}; } .lk-seam p > b { display: block; font-size: 27px; } .lk-seam .lk-mends { top: 688px; color: var(--good); font-weight: 700; animation-delay: ${T(3)}; }
[data-past="true"] :is(.lk-ahead, h1, p) { animation: none; }
@media (prefers-reduced-motion: reduce) { .lk-cross *, .lk-seam * { animation: none !important; } }
`;
