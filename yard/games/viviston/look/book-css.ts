// The wiki in the new look: bone on the black of the game, and no paper. Its tabs are words, the open one underlined (asked for so, 2026-12-23).
// What is laid out how is the wiki's own (client/handbook/css.ts); here are its colours, and its pictures without a frame.
const of = (inside: string): string => inside.split(',').map((one) => `[data-look="new"] .hb ${one.trim()}`).join(', ');
export const LOOK_BOOK_CSS = `
[data-look="new"] :is(.hb, .hb-tip) { --stock: #0d0310 !important; --game-ink: #f6e9dd; --game-chalk: #311932; --game-deep: #0d0310; --game-abyss: #000000; --game-wine: #f0a096; --game-teal: #9ad6c9; --game-steel: #a58a98; --game-faded: #cdb3b4; --rule: #45283f; --theirs: #f6e9dd; --map: #140817; --map-near: #221027; --map-at: #1b0c1e; --lies: linear-gradient(#1b0c1e, #0d0310);
  --disc: #2a1328; --rim: #cdb3b4; --red: #f2907f; --redShade: #c25a52; --slate: #dfd3dd; --slateShade: #a497ad; scrollbar-color: #5b3a54 transparent; color: #f6e9dd; }
${of('nav button')} { background: none; color: #cdb3b4; border-radius: 0; transition: color .14s; } ${of('.hb-top nav button:hover')} { background: none; color: #fbefe3; } ${of('.hb-top nav button[aria-pressed="true"]')} { height: 42px; background: none; color: #fbefe3; box-shadow: inset 0 -3px 0 #c25a62; }
${of('.hb-top')} { border-bottom: 1.5px solid var(--rule); } ${of('.hb-top nav')} { min-height: 42px; gap: 2px; } ${of('.hb-top h1, .hb-close')} { color: #fbefe3; }
${of('.hb-top input')} { background: #1f0e21; box-shadow: inset 0 0 0 1.5px #5b3a54; } ${of('.hb-top input:focus')} { box-shadow: inset 0 0 0 1.5px #cdb3b4; }
${of('.hb-index [aria-current] button')} { background: #311932; color: #fbefe3; } ${of('select option')} { background: #1f0e21; color: #f6e9dd; }
/* No frame and no ground: what is painted for this look stands on the black; an older picture has its own ground and ends softly. */
${of('.hb-art')} { background: none; border-radius: 0; } ${of('.hb-art[data-old] img')} { border-radius: 50%; } ${of('svg:has(> image)')} { overflow: visible; } ${of('.hb-kinds [aria-pressed="true"] svg')} { filter: none; }
/* A part as the game shows it: in her hand, with what it does under it, and no card round it. */
[data-look="new"] .hb-leaf { filter: none !important; } [data-look="new"] .hb-leaf > .hf-hide :is(.fill, .rim) { display: none; } [data-look="new"] .hb-leaf > .hf-words { left: 0; right: 0; }
[data-look="new"] .hb-leaf > .hb-hand { position: absolute; inset: 0 0 auto; display: grid; place-items: center; } [data-look="new"] .hb-hand > img { max-width: 100%; max-height: 100%; -webkit-mask-image: linear-gradient(#000 82%, transparent); mask-image: linear-gradient(#000 82%, transparent); }
[data-look="new"] .hb-leaf > .hf-grip-of { left: 0; color: #fbefe3 !important; } [data-look="new"] .hb-leaf > .hf-grip-of b { text-shadow: 0 0 3px #0d0310, 0 0 8px #0d0310 !important; } [data-look="new"] .hb-leaf > .hf-grip-of[data-changed="true"] { color: #9ad6c9 !important; }
[data-look="new"] .hb-lift:hover > * { transform: none; } [data-look="new"] .hb-lift:hover .hf-card-name { color: #f0a096; }
`;
