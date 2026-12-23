// The hand the pages are drawn in, laid over `css.ts`: flat planes with sure edges, a thin light line on the side of the sun and
// a darker one across from it. No frames.

const T = (ink: string, share: number): string => `color-mix(in srgb, var(--game-${ink}) ${share}%, transparent)`;

/** The edge of a plane: light at the upper left, dark at the lower right. */
const EDGE = (light: string, dark: string, wide = 1.4): string => `inset ${wide}px ${wide}px 0 ${light}, inset -${wide}px -${wide}px 0 ${dark}`;

export const SPINE = `
:root { --sun: #fffcf5; --shade: #c79f96; }

/* Space: one plane, a little lighter where the sun stands. */
.hf-water, .hf-water[data-act] { background: linear-gradient(118deg, #26142a 0%, var(--game-night) 46%, #100811 100%); }
.hf-sky, .hf-place, .hf-sea { display: none; }
.hf-water[data-place="title"]::after { content: ""; position: absolute; left: 6.2%; top: 9%; width: 66px; height: 66px; border-radius: 50%; background: var(--sun); }
.hf-still-her { position: absolute; pointer-events: none; }

/* The bar: a plane of its own. */
.hf-bar { background: var(--game-deep); box-shadow: 0 1.5px 0 #6b4a5f; }
.hf-bar small { opacity: .86; } .hf-turns i { opacity: .8; }
.hf-vessel { border-radius: 2px; background: #0e070e; box-shadow: 0 0 0 1.2px #8d7080; } .hf-vessel > i { border-radius: 0; background: linear-gradient(180deg, #e39a90 0 22%, #b5443a 22%); } .hf-vessel > i:is([data-to="good"], [data-to="bad"]) { border-radius: 0; }
.hf-rack { border-color: var(--game-flesh); border-left-color: ${T("flesh", 45)}; border-right-color: ${T("flesh", 45)}; }
.hf-bud { border-radius: 50%; background: radial-gradient(circle at 42% 38%, #e8b4a8 0 42%, #a34546 43%); } .hf-bud[data-family="taken"] { border-radius: 1.5px; background: linear-gradient(150deg, #a194a3 0 34%, #4b434d 34%); }

/* Paper: one plane of bone. What is for sale lies on a darker one than its card. */
.hf-paper { background: var(--game-chalk); } .hf .hf-slip { background: var(--game-bone); }
.hf .hf-slip { box-shadow: ${EDGE("var(--sun)", "var(--shade)")}, 0 10px 26px ${T("abyss", 60)}; }
.hf .hf-slip:disabled { background: var(--game-linen); } .hf-slip:disabled .hf-goods { filter: none; } .hf-slip:disabled .hf-goods :is(.hf-pic, .hf-deed-pic) { filter: grayscale(.65); opacity: .7; } .hf-slip:disabled .hf-hide { --fill: #ecd9cc; }
.hf-paper { box-shadow: ${EDGE("var(--sun)", "var(--shade)", 1.6)}, 0 14px 34px ${T("abyss", 60)}; }
.hf-scene { border-radius: 0; box-shadow: 0 0 0 1.4px var(--shade); }

/* Whoever stands on a page is cut off by a line. */
.hf-whole::after { content: ""; position: absolute; inset: auto 0 -1px; height: 2px; background: var(--game-rose); }

/* A card: a plane of its own, bone where it is hers, paler slate with cut corners where it was taken. */
.hf-hide { --fill: var(--game-chalk); --pane: #f3d9cb; } .hf-hide[data-family="start"] { --fill: var(--game-bone); --pane: #eedccd; } .hf-hide[data-family="taken"] { --fill: #efe3e2; --pane: #cfc1c8; --sun: #fff8f6; --shade: #77626f; }
.hf-hide .fill { fill: var(--fill); } .hf-hide .pane { fill: var(--pane); } .hf-hide .dark { fill: #1a0d1a; } .hf-hide .light { fill: var(--sun); } .hf-hide stop.sun { stop-color: var(--sun); } .hf-hide stop.shade { stop-color: var(--shade); }
.hf-thing[data-lifted="true"] .hf-hide { --sun: var(--game-lamp); --shade: var(--game-lamp); }
/* On a picture the number stands on a dark plane in the corner. */
.hf-card[data-ground="true"] > .hf-grip-of::before { content: ""; position: absolute; z-index: -1; left: calc(-.28em + 1.5px); top: calc(-.12em + 1.5px); right: -.16em; bottom: -.06em; background: rgb(26 13 26 / .82); clip-path: polygon(.29em 0, 100% 0, 100% calc(100% - .2em), calc(100% - .2em) 100%, 0 100%, 0 .29em); } .hf-card[data-ground="true"] > .hf-grip-of { z-index: 0; } .hf-wide[data-ground="true"] > .hf-grip-of::before { left: calc(-.22em + 1px); top: calc(-.1em + 1px); } .hf-card[data-ground="true"] > .hf-grip-of b { text-shadow: none; } .hf-card[data-ground="true"] > .hf-grip-of > span { filter: none; }
/* So does whose it was, on a card that lies. */
.hf-wide[data-ground="true"] > .hf-kin { left: 2px; bottom: 2px; padding: .3em .7em .35em 1em; color: var(--game-chalk); background: rgb(26 13 26 / .82); }
.hf-price[data-poor="true"], .hf .hf-slip-head small[data-why]:not([data-why="done"]) { color: #8f2420; }
/* As it is now, beside what it may become: its paper is darker, its words are not paler. */
.hf-now { opacity: 1; } .hf-now .hf-hide { --fill: #dccabf; --sun: #efe1d6; } .hf-now .hf-pic { filter: brightness(.8) saturate(.7); } .hf-now .hf-kin { color: var(--game-ink); }
.hf-card { filter: drop-shadow(0 6px 10px ${T("abyss", 55)}); }

/* What is pressed. */
.hf .hf-go, .hf .hf-plain, .hf .hf-undo { border-radius: 5px; }
.hf .hf-go { background: var(--game-wine); box-shadow: ${EDGE("#d9a9b4", "#2a0f22", 1.6)}, 0 6px 16px ${T("abyss", 60)}; }
.hf .hf-go:hover { background: #6d3355; }
.hf .hf-plain { background: var(--game-bone); box-shadow: ${EDGE("var(--sun)", "var(--shade)", 1.6)}, 0 4px 12px ${T("abyss", 50)}; }
.hf .hf-plain:hover:not(:disabled) { background: var(--game-raised); } .hf .hf-undo { background: none; box-shadow: none; } .hf .hf-undo:hover:not(:disabled) { background: ${T("chalk", 16)}; }
.hf button:disabled:is(.hf-go, .hf-plain) { opacity: 1; color: var(--game-ink); background: #a8929a; } .hf button:disabled:is(.hf-go, .hf-plain) * { color: inherit; } .hf .hf-answer:disabled { opacity: 1; background: #dcc6ba; }
.hf .hf-deed:disabled { filter: none; } .hf-deed:disabled .hf-hide { --fill: #cdb8b2; --sun: #dccac2; } .hf-deed:disabled :is(.hf-good, .hf-takes, .hf-mark) { color: #4d3642; }
.hf .hf-answer { background: var(--game-bone); box-shadow: ${EDGE("var(--sun)", "var(--shade)")}; } .hf .hf-answer:hover:not(:disabled) { background: #f6d9cc; }
.hf .hf-story .hf-answer { background: var(--game-chalk); }
.hf .hf-name { text-shadow: none; }
`;
