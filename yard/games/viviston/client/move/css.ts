// What moves over the pages and from one to the next (`flights.ts`).
export const MOVE_CSS = `
#hf-moves { position: fixed; inset: 0; z-index: 30; overflow: hidden; pointer-events: none; font-family: var(--font-body); }
#hf-moves > .hf-moving { position: absolute; left: 0; top: 0; translate: -50% -50%; will-change: transform, opacity; }
#hf-moves svg { display: block; } #hf-moves .hf-mark { color: #b03a5c; filter: drop-shadow(0 0 1px #ffd9d2) drop-shadow(0 2px 5px rgb(10 14 18 / .5)); } #hf-moves .hf-box { filter: drop-shadow(0 3px 5px rgb(10 14 18 / .55)); }
#hf-moves [data-torn] :is(.hf-words, .hf-grip-of, .hf-kin, .hf-way, .fill, .rim) { animation: hf-gone var(--torn) both; } @keyframes hf-gone { to { opacity: 0; } }
#hf-moves .hf-took { width: 100px; height: 100px; border-radius: 50%; background: radial-gradient(circle, rgb(255 236 214 / .95), rgb(255 186 170 / .55) 34%, transparent 70%); mix-blend-mode: screen; }
/* A wreck that is dealt with goes pale, and what was still to be had of it with it. */
.hf-wreck { transition: opacity .3s; } .hf-offers { transition: opacity .16s, visibility 0s .16s; } .hf-offers[inert] { opacity: 0; } .hf-fate { animation: hf-in-water .5s; }
.hf-windows i { transition: background-color .35s, box-shadow .35s; }
`;
