// Harrow in the wiki every game of ours has (packages/shell/src/wiki/frame/): a case's file. Its tabs hang on the manila of
// the folder, what is read is a sheet of his paper, people and places are photographs held by a clip, the red is the
// pencil's and the yellow what he has marked. Nothing on it is round, and every paper lies on the one under it with the
// hard shadow his things have (papers.ts). It comes with the wiki and not before it (shared/wiki/Frame.tsx).
//
// Beside the shell's sheet only: its own properties set anew on `.wk`, and what its parts need.

/** A paper on another: the shadow all his things throw. */
const LIES = "4px 5px 0 color-mix(in srgb, var(--paper-shade) 45%, transparent)";
/** The wire clip of his desk (ui/His.tsx `Clip`), as a shape its own colour is laid through. */
const CLIP = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 0 46 90"><path d="M12 60V16a11 11 0 0 1 22 0v50a17 17 0 0 1-34 0V24" fill="none" stroke="#000" stroke-width="5" stroke-linecap="round"/></svg>')}")`;
const clip = (w: number, left: string, top: number): string => `content: ""; position: absolute; z-index: 3; left: ${left}; top: ${top}px; width: ${w}px; height: ${Math.round((w * 90) / 46)}px; background: var(--wire); -webkit-mask: ${CLIP} center / contain no-repeat; mask: ${CLIP} center / contain no-repeat; filter: none; pointer-events: none;`;
const LEAF = "color-mix(in srgb, var(--slip) 88%, var(--form-under))";

export const WIKI_DRESS = `
.wk {
  --w-leaf: ${LEAF}; --w-deep: color-mix(in srgb, var(--form-under) 55%, var(--slip)); --w-raise: color-mix(in srgb, var(--form-under) 42%, var(--slip)); --w-line: color-mix(in srgb, var(--manila-dark) 42%, var(--slip));
  --w-ink: var(--slip-ink); --w-ink-2: color-mix(in srgb, var(--slip-ink) 74%, var(--slip));
  --w-paper: var(--slip-lit); --w-paper-ink: var(--slip-ink); --w-paper-2: color-mix(in srgb, var(--form-under) 60%, var(--slip-lit));
  --w-hot: var(--form-bar); --w-hot-ink: var(--slip-ink); --w-bad: var(--step-tie); --w-badge: var(--step-tie); --w-badge-ink: var(--slip-lit); --w-link: var(--step-tie);
  --w-veil: var(--paper-shade); --w-veil-o: .74; --w-shade: color-mix(in srgb, var(--paper-shade) 38%, transparent); --w-faint: color-mix(in srgb, var(--manila-dark) 9%, transparent);
  --w-r: 0px;
}

/* his signs: cut lines in the colour of what a sign lies on, and no shadow of its own. A large one is a square of his marker, as a symbol is on a card in the hand */
.wk :is(.wk-gl, .wk-glyph, .wk-sg) { --sym-offset: transparent; --cut: var(--w-leaf); }
.wk .wk-sg { --cut: var(--slip); }
.wk .wk-sign .wk-gl { --cut: var(--w-deep); border-radius: 0; }
.wk :is(.wk-ph .wk-glyph, .wk-hards .wk-glyph, .wk-stop .wk-glyph, .wk-first .wk-gl:not(:empty), .wk-wordtop .wk-gl:not(:empty), .wk-bigsign.wk-glyph, .wk-hs.wk-glyph) { --cut: var(--w-hot); display: grid; place-items: center; background: var(--w-hot); color: var(--slip-ink); box-shadow: 0 0 0 1.5px var(--slip-ink), 4px 5px 0 1px color-mix(in srgb, var(--paper-shade) 45%, transparent); }
.wk :is(.wk-ph .wk-glyph, .wk-hards .wk-glyph, .wk-stop .wk-glyph, .wk-first .wk-gl, .wk-wordtop .wk-gl, .wk-bigsign.wk-glyph, .wk-hs.wk-glyph) > svg { transform: scale(.68); }
.wk .wk-first .wk-gl { justify-self: start; }
.wk .wk-hards .wk-glyph { --cut: var(--step-tie); background: var(--step-tie); color: var(--slip-lit); }
.wk .wk-ph { border-radius: 0; }
.wk .wk-ph > em { left: 0; top: 0; width: 36px; height: 36px; border-radius: 0; background: var(--step-tie); color: var(--slip-lit); }

/* the folder's own tabs */
.wk .wk-rail { --w-ink: var(--slip-ink); --w-ink-2: color-mix(in srgb, var(--slip-ink) 88%, var(--manila)); --w-hot: var(--step-tie); --w-hot-ink: var(--slip-lit); background: linear-gradient(90deg, var(--manila-edge), var(--manila) 30%, var(--manila) 92%, color-mix(in srgb, var(--manila-dark) 30%, var(--manila))); box-shadow: 4px 0 0 color-mix(in srgb, var(--paper-shade) 30%, transparent); }
.wk .wk-hole { border-radius: 0; box-shadow: 0 0 0 4px var(--slip-lit), 5px 6px 0 3px color-mix(in srgb, var(--paper-shade) 45%, transparent); }
.wk .wk-back { color: var(--slip-ink); }
.wk .wk-tab .wk-pic { filter: none; }
.wk .wk-tab.wk-on::before { border-radius: 0; }
.wk .wk-tab-cards .wk-pic { border-radius: 2px; box-shadow: 0 0 0 1.5px var(--slip-ink), 7px 5px 0 -1px var(--slip), 7px 5px 0 .5px var(--slip-ink); }

/* the line that is asked: a slip */
.wk .wk-ask { box-shadow: ${LIES}; }
.wk .wk-ask:focus-within { box-shadow: inset 0 -5px 0 var(--w-hot), ${LIES}; }
.wk .wk-shut { border-radius: 0; background: var(--slip-lit); box-shadow: ${LIES}; }

/* what lies over a page: a slip with its clip */
.wk :is(.wk-peek, .wk-found, .wk-say) { border-radius: 0; box-shadow: 0 0 0 1.5px var(--slip-ink), 6px 7px 0 color-mix(in srgb, var(--paper-shade) 55%, transparent); }
.wk :is(.wk-row, .wk-relic, .wk-gang, .wk-trow, .wk-then li, .wk-way, .wk-evt, .wk-asks, .wk-gang em, .wk-sg, .wk-tag, .wk-row .wk-pic, .wk-chance u, .wk-hold, .wk-hc > button) { border-radius: 0 !important; }
.wk .wk-sg { background: var(--slip); box-shadow: inset 0 0 0 1.5px var(--w-line); }
.wk .wk-sg-hurts { --cut: var(--step-tie); background: var(--step-tie); color: var(--slip-lit); box-shadow: none; }
.wk .wk-arrow, .wk .wk-sq.wk-asked-for b { color: var(--step-tie); }
@media (hover: hover) { .wk .wk-wd dt a:hover, .wk .wk-step:hover { color: var(--step-tie); } }

/* the page he was on */
.wk .wk-lit, .wk .wk-lit.wk-small { border-radius: 2px; }
.wk .wk-tag { box-shadow: 3px 4px 0 color-mix(in srgb, var(--paper-shade) 60%, transparent); }

/* what is pressed */
.wk .wk-btn::before { box-shadow: ${LIES}; }
.wk .wk-chip::before, .wk .wk-switch button::before { background: var(--slip-lit); box-shadow: inset 0 0 0 1.5px var(--w-line); }
.wk :is(.wk-chip, .wk-switch button)[aria-pressed="true"]::before { background: var(--w-hot); box-shadow: inset 0 0 0 1.5px var(--slip-ink); }
.wk .wk-tray { background: var(--manila); box-shadow: 0 -4px 0 color-mix(in srgb, var(--paper-shade) 40%, transparent); }
.wk .wk-rar { border-radius: 0; box-shadow: 0 0 0 1.5px var(--slip-ink); }

/* a place is a photograph, and who stands there stands on it */
.wk .wk-one-event .wk-scenic { border-radius: 0; box-shadow: 0 0 0 9px var(--slip-lit), 0 0 0 10px var(--w-line), 13px 14px 0 9px color-mix(in srgb, var(--paper-shade) 45%, transparent); margin: 10px; }
.wk .wk-scene { overflow: visible; margin: 14px 0 6px 6px; border: 9px solid var(--slip-lit); box-shadow: 0 0 0 1px var(--w-line), ${LIES}; }
.wk .wk-scene::before { ${clip(34, "44px", -34)} }
/* on a phone the name begins higher, and the clip holds the corner beside it */
[data-form="phone"].wk-root .wk-scene::before { left: 10px; top: -22px; width: 24px; height: 47px; }
.wk .wk-scene .wk-ground { overflow: hidden; background: var(--slip-ink); }
.wk .wk-scene .wk-left { --w-ink: var(--slip-lit); --w-ink-2: var(--slip); color: var(--slip-lit); --w-shade: var(--paper-shade); --w-bad: var(--form-bar); --w-link: var(--form-bar); }
.wk .wk-scene .wk-step { color: var(--slip-lit); }
.wk .wk-scene { --w-shade: color-mix(in srgb, var(--paper-shade) 72%, transparent); }
.wk .wk-act { --w-ink: var(--slip-lit); --w-ink-2: var(--slip); --w-shade: var(--paper-shade); --w-deep: var(--w-leaf); --w-faint: color-mix(in srgb, var(--slip-lit) 16%, transparent); color: var(--slip-lit); }
.wk .wk-act .wk-ground { opacity: 1; background: var(--slip-ink); }
.wk .wk-act .wk-ground::after { background: linear-gradient(color-mix(in srgb, var(--paper-shade) 70%, transparent), color-mix(in srgb, var(--paper-shade) 38%, transparent) 120px); }
.wk .wk-act .wk-btn { color: var(--slip-ink); }
`;
