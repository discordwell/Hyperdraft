// Pelagic in the wiki every game is to have (packages/shell/src/wiki/frame/): a page of the paper its cards and its RULES
// are made of (rules.ts), written on in the ink its lines are drawn with. What a sign is stands on a patch of that ink with
// round corners, as in the drawers (lore/style.ts), who lives in a depth is shown in that depth's own water, and what is
// found lies on the broad stones a list of cards lies on (slab.tsx). No box here has a thin bright edge. It comes with the
// wiki and not before it (index.tsx).

import type { WikiFrame } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { hers, p, water } from "../skin/palette.ts";
import { PLATE } from "./board/skin-paint.ts";
import { slabArt } from "./drawn.ts";
import { WATER } from "./lore/style.ts";
import { PileMark } from "./pile-mark.tsx";
import type { GlyphName } from "./shape.tsx";
import { WAYS } from "./wiki-ways.ts";

const faint = (share: number): string => `color-mix(in srgb, ${p.ink} ${share}%, ${p.paper})`;
/** The stones what is found lies on: three, so that no two that touch are the same. */
const stone = (seed: number): string => `url("${slabArt(1, 460, 74, seed)}") 0 0 / 100% 100% no-repeat`;
/** The deep water behind the shelf, and a page's line of ink. */
const SHELF = `linear-gradient(${water.blue.low}, ${p.ink})`, LINE = `4px solid ${p.ink}`;
const TILE = `background: ${p.ink}; color: ${p.pink}; border-radius: 14px;`;

/**
 * A strike and how it goes (straight through, with an open mouth, with a lamp that calls the smallest) are one pill: loose,
 * the second wrapped to the next row and was read with the strike after it. `--p-mod`: how wide such a sign is; `--p-gap`:
 * what the frame leaves between two signs, taken back.
 */
const HOW_SIGN = `:is([data-glyph="through"], [data-glyph="gape"], [data-glyph="beckon"])`, HOW = `.wk-sg:has(> ${HOW_SIGN})`;
const PLACE = `[data-art^="place/"]`;
const JOINED = `
.wk { --p-mod: 27px; }
.wk .wk-tc { --p-gap: 4px; } .wk .wk-signs { --p-gap: 5px; } .wk .wk-then li { --p-gap: 8px; }
.wk .wk-sg-hurts:has(+ .wk-sg > ${HOW_SIGN}) { padding-right: calc(var(--p-mod) + 2px); }
.wk .wk-sg-hurts:has(+ .wk-sg > ${HOW_SIGN}):has(+ .wk-sg + .wk-sg > ${HOW_SIGN}) { padding-right: calc(2 * var(--p-mod) + 2px); }
.wk :is(.wk-sg-hurts, .wk-sg-hurts + ${HOW}) + ${HOW} { box-sizing: border-box; width: var(--p-mod); padding: 0; margin-left: calc(-1 * (var(--p-mod) + var(--p-gap))); background: none; }
.wk .wk-sg-hurts + ${HOW}:has(+ .wk-sg > ${HOW_SIGN}) { margin-left: calc(-2 * var(--p-mod) - var(--p-gap)); margin-right: var(--p-mod); }
.wk :is(.wk-sg-hurts, .wk-sg-hurts + ${HOW}) + ${HOW} .wk-gl { color: ${PLATE.strike.color}; }
[data-form="phone"].wk-root { --p-mod: 20px; }
[data-form="phone"].wk-root .wk-tc { --p-gap: 2px; }
`;

const CSS = `
.wk {
  --w-leaf: ${p.paper}; --w-deep: ${faint(15)}; --w-raise: ${faint(12)}; --w-line: ${faint(38)}; --w-ink: ${p.ink}; --w-ink-2: ${faint(82)};
  --w-paper: ${p.paper}; --w-paper-ink: ${p.ink}; --w-paper-2: ${faint(15)}; --w-hot: ${p.ink}; --w-hot-ink: ${p.paper};
  --w-bad: ${hers.deep}; --w-badge: ${hers.deep}; --w-badge-ink: ${p.paper}; --w-link: ${p.wine}; --w-veil: ${p.ink}; --w-veil-o: .72;
  --w-shade: color-mix(in srgb, ${p.ink} 45%, transparent); --w-faint: ${faint(8)};
  --w-common: ${p.pearl}; --w-starter: ${p.pearl}; --w-uncommon: ${p.opal}; --w-rare: ${p.pink}; --w-boss: ${p.boss}; --w-special: ${hers.gold};
  --w-head-weight: 700; --w-r: 14px;
}
.wk[data-wiki-ground], .wk .wk-filters { background: ${p.paper} !important; }
/* the cross on the seahorse's bubble (corner.tsx), over that paper */
[data-cross="paper"] { color: ${p.ink}; text-shadow: 0 0 2px ${p.paper}, 0 0 2px ${p.paper}, 0 0 4px ${p.paper}; }

/* the shelf: the water going down */
.wk .wk-rail { --w-ink: ${p.paper}; --w-ink-2: ${p.paper}; --w-hot: ${p.paper}; --w-hot-ink: ${p.ink}; --w-raise: ${p.deep}; --w-line: ${p.deep}; background: ${SHELF}; border-right: ${LINE}; }
.wk .wk-tab .wk-pic { filter: none; }
.wk .wk-tab .wk-glyph { color: ${p.pink}; }
.wk .wk-tab.wk-on::before { border-radius: 99px; }
.wk .wk-tab b { font-size: 16px; letter-spacing: -.02em; }
.wk .wk-hole { border-radius: 14px; box-shadow: 0 0 0 4px ${p.ink}; }
.wk .wk-back { color: ${p.paper}; }
.wk .wk-tab-cards .wk-pic { border-radius: 6px; box-shadow: 0 0 0 2.4px ${p.ink}, 7px 5px 0 -1px ${p.paper}, 7px 5px 0 1.4px ${p.ink}; }

/* the line that is asked, and what stands over a page */
.wk .wk-ask { background: ${faint(9)}; border-bottom: 3px solid ${p.ink}; border-radius: 12px 12px 3px 3px; }
.wk .wk-ask:focus-within { background: ${faint(4)}; box-shadow: 0 3px 0 ${p.light}; }
.wk .wk-shut { background: none; box-shadow: inset 0 0 0 2.4px ${p.ink}; }
.wk :is(.wk-peek, .wk-found) { border-radius: 18px; box-shadow: 0 0 0 4px ${p.ink}; }
.wk .wk-say { background: ${p.ink}; color: ${p.paper}; box-shadow: none; }
.wk .wk-tray { background: ${p.paper}; border-top: ${LINE}; box-shadow: none; }

/* the page one was on */
.wk .wk-tag { background: ${p.ink}; color: ${p.paper}; border-radius: 99px; }
/* In a fight the numbers of her followers stand under them: there a name stands above its owner. */
:root:has([data-region="fight"]) .wk .wk-lit-thing .wk-tag { top: -12px !important; }
.wk .wk-lit.wk-on { box-shadow: 0 0 0 5px ${p.leaf}; }
.wk .wk-lit.wk-on .wk-tag { background: ${p.leaf}; color: ${p.ink}; }

/* what is pressed */
.wk .wk-btn { color: ${p.ink}; }
.wk .wk-btn::before { background: ${p.leaf}; border-radius: 99px; box-shadow: inset 0 0 0 2.4px ${p.ink}; }
.wk :is(.wk-chip, .wk-switch button)::before { background: none; border-radius: 99px; box-shadow: inset 0 0 0 2.4px ${p.ink}; }
.wk .wk-more .wk-chip::before { box-shadow: inset 0 0 0 1.8px ${faint(60)}; }
.wk :is(.wk-chip, .wk-switch button)[aria-pressed="true"]::before { background: ${p.ink}; }
.wk .wk-switch button { color: ${p.ink}; }
.wk .wk-sorter select { background: none; border: 1.8px solid ${faint(60)}; border-radius: 99px; }
.wk .wk-rar { border-radius: 50%; transform: none; box-shadow: 0 0 0 1.8px ${p.ink}; }

/* what is found, on stones */
.wk :is(.wk-hits, .wk-pages) .wk-row { break-inside: avoid; padding: calc(12px + 26px * var(--text-more, 0)) 26px calc(23px + 50px * var(--text-more, 0)) 20px; border-radius: 26px; background: ${stone(4)}; }
.wk :is(.wk-hits, .wk-pages) .wk-row:nth-of-type(3n + 1) { background: ${stone(11)}; }
.wk :is(.wk-hits, .wk-pages) .wk-row:nth-of-type(3n + 2) { background: ${stone(23)}; }
.wk .wk-hits .wk-row.wk-on { background: ${p.ink}; }
/* Its first find is told beside the rest, and a short rest cut it off. */
[data-form="desk"].wk-root .wk-found { min-height: min(790px, calc(100% - 92px)); }

/* Beside its words on a phone its picture hung over the rest, and made it narrow. */
[data-form="phone"].wk-root .wk-shown { display: flow-root; }
[data-form="phone"].wk-root :is(.wk-hits, .wk-pages) .wk-row { padding: calc(9px + 20px * var(--text-more, 0)) 20px calc(17px + 36px * var(--text-more, 0)) 15px; }

/* a depth, and one of its hunters in it */
.wk :is(.wk-act, .wk-scene) { --w-ink: ${p.paper}; --w-ink-2: ${p.paper}; --w-line: ${p.paper}; border: solid ${p.ink}; border-width: 4px 0; background: ${WATER[1]}; color: ${p.paper}; }
.wk .wk-act :is(h2, h2 small, .wk-foe b), .wk .wk-left { text-shadow: ${PLATE.name}; }
.wk .wk-ground { opacity: 1; }
.wk .wk-act .wk-ground::after { background: color-mix(in srgb, ${p.ink} 26%, transparent); }
.wk .wk-scene .wk-ground::after { background: linear-gradient(90deg, color-mix(in srgb, ${p.ink} 70%, transparent), transparent 62%); }
.wk .wk-act { --w-faint: color-mix(in srgb, ${p.paper} 22%, transparent); }
.wk .wk-gang { gap: 14px; }
.wk .wk-foe b { font-size: 16px; letter-spacing: 0; }
.wk .wk-foe::before { display: none; }
.wk .wk-figs .wk-pic, .wk .wk-relic .wk-pic, .wk .wk-shelf { filter: none; }
.wk .wk-dark .wk-pic { filter: brightness(0) opacity(.72); }
.wk .wk-gang em { border-radius: 99px; }
[data-form="desk"].wk-root :is(.wk-gang em, .wk-hold, .wk-tc > i, .wk-sg > i, .wk-tsum b i) { font-size: 16px; }

/* its turns, as they stand in the drawers */
.wk .wk-sg { border-radius: 99px; background: ${p.ink}; color: ${p.paper}; padding: 0 10px; }
.wk .wk-sg .wk-gl { color: ${p.hunt}; }
.wk .wk-sg-hurts { background: ${PLATE.strike.background}; color: ${PLATE.strike.color}; }
.wk .wk-sg-hurts .wk-gl { color: inherit; }
${JOINED}
.wk .wk-tn b, .wk .wk-ph > em { border-radius: 99px; background: ${p.ink}; color: ${p.paper}; }
.wk .wk-trow, .wk .wk-then li { border-radius: 14px; }
.wk .wk-tc.wk-nowt { background: color-mix(in srgb, ${p.hunt} 60%, transparent); }

/* signs and words */
.wk .wk-first .wk-gl, .wk .wk-sign .wk-gl { box-sizing: border-box; width: 50px; height: 44px; padding: 0; ${TILE} }
.wk .wk-first { grid-template-columns: 50px 1fr; }
.wk .wk-shows > .wk-gl { ${TILE} }
.wk .wk-bigsign { ${TILE} border-radius: 22px; }
.wk .wk-allw h3 { color: ${p.ink}; }
.wk .wk-ph { background: ${WATER[1]}; box-shadow: inset 0 0 0 3px ${p.ink}; border-radius: 14px; }
.wk .wk-ph:has(> em) { padding-left: 62px; }
.wk .wk-ph .wk-glyph { color: ${p.paper}; }
.wk .wk-hards .wk-glyph { color: ${p.ink}; }
.wk .card-kind { display: none; }
/* A small card: its name has a row for itself, in letters one can read; and no card lies on the numbers of another. */
[data-form="desk"].wk-root .card-bar:has([data-fit-name]:not([data-fit-name="0"], [data-fit-name="1"], [data-fit-name="2"])) { flex-wrap: wrap; padding-right: 0 !important; }
[data-form="desk"].wk-root .card-bar > :has(> [data-fit-name]:not([data-fit-name="0"], [data-fit-name="1"], [data-fit-name="2"])) { flex: 1 1 100% !important; }
[data-form="desk"].wk-root .card-bar [data-fit-name]:not([data-fit-name="0"], [data-fit-name="1"], [data-fit-name="2"]) { font-size: 16px; letter-spacing: 0 !important; white-space: normal !important; max-height: none !important; }
.wk .wk-begin { gap: 8px; width: auto !important; }
.wk .wk-begin > * + * { margin-left: 0; }
/* A phone's are too small for their words, which were cut off: there one shows its picture. */
[data-form="phone"].wk-root .wk-begin .card-text { display: none !important; }
[data-form="phone"].wk-root .wk-aboutc { align-items: start; }
[data-form="phone"].wk-root .wk-begin .card-window { flex: 1 1 0 !important; height: auto !important; min-height: 32px; visibility: visible !important; }
[data-form="phone"].wk-root .wk-begin [data-fit-name] { font-size: 12px; line-height: 1.05 !important; }
[data-form="desk"].wk-root .wk-abouts { grid-template-columns: minmax(0, 1fr); }
.wk .wk-aboutc > :last-child { max-width: 860px; }
.wk .wk-many > b { background: ${p.ink}; color: ${p.paper}; }

/* the stops and what waits at them: each its picture (skin/map/places.ts), as wide as there is room */
.wk :is(.wk-evt, .wk-one-event .wk-scenic) { border: 3px solid ${p.ink}; border-radius: 16px; }
.wk .wk-evt { background: ${faint(9)}; }
.wk .wk-pic:has(> ${PLACE}) { box-sizing: border-box; overflow: hidden; border: 3px solid ${p.ink}; border-radius: 16px; }
.wk ${PLACE} { object-fit: cover !important; }
.wk .wk-stop .wk-pic { width: 100% !important; height: auto !important; aspect-ratio: 8 / 5; }
.wk .wk-hs:has(> ${PLACE}) { width: 64px !important; height: 42px !important; border-radius: 10px; }
.wk .wk-bigsign:has(> ${PLACE}) { width: 448px !important; height: 280px !important; }
.wk .wk-ph .wk-pic:has(> ${PLACE}) { width: 190px !important; height: 130px !important; }
.wk .wk-ph:has(> :nth-child(4)) { gap: 14px; }
.wk .wk-ph:has(> :nth-child(4)) .wk-pic:has(> ${PLACE}) { width: 96px !important; height: 120px !important; }
[data-form="phone"].wk-root .wk-ph .wk-pic:has(> ${PLACE}) { width: 136px !important; height: 92px !important; }
[data-form="phone"].wk-root .wk-ph:has(> :nth-child(4)) { gap: 8px; }
[data-form="phone"].wk-root .wk-ph:has(> :nth-child(4)) .wk-pic:has(> ${PLACE}) { width: 74px !important; height: 92px !important; }
/* A phone has them all in one row, and each says the rest on its page. */
[data-form="phone"].wk-root .wk-stops { grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 8px; }
[data-form="phone"].wk-root .wk-stop b { font-size: 15px; margin: 6px 0 0; }
[data-form="phone"].wk-root .wk-stop p { display: none; }
[data-form="phone"].wk-root .wk-bigsign:has(> ${PLACE}) { width: 208px !important; height: 130px !important; }
[data-form="phone"].wk-root .wk-hs:has(> ${PLACE}) { width: 46px !important; height: 30px !important; border-width: 2px; }
${WAYS}
.wk .p-eyes { display: flex; gap: 8px; }
.wk .p-eyes > span { --chip-frame: ${p.ink}; --chip: ${p.ink}; --line: ${p.pink}; display: grid; place-items: center; width: 54px; height: 44px; ${TILE} }
[data-form="phone"].wk-root .wk-rail { border-right-width: 3px; }
/* In capitals HOW TO PLAY is wider than a phone's shelf. */
[data-form="phone"].wk-root .wk-tab b { font-size: 12px; text-transform: none; }
[data-form="phone"].wk-root .wk-tab.wk-on::before { left: 0; right: 0; }
[data-form="phone"].wk-root :is(.wk-act, .wk-scene) { border-width: 3px 0; }
[data-form="phone"].wk-root :is(.wk-first .wk-gl, .wk-sign .wk-gl) { width: 44px; height: 38px; }
[data-form="phone"].wk-root .wk-eyes { display: flex; align-items: center; gap: 10px; }
[data-form="phone"].wk-root .p-eyes > span { width: 42px; height: 34px; }
`;

/** What of hers a hunter is after, by the sign it has in the water; her draw pile by the mark it has beside her hand. */
const HERS: Readonly<Record<string, GlyphName | "deck">> = { biggest: "biggest", smallest: "smallest", strikers: "strike", guards: "guard", food: "fall", ink: "ink", hand: "gang", floor: "crowd", deck: "deck" };

export function Eyes(props: { readonly aims: readonly string[] }) {
  const signs = props.aims.flatMap((aim) => HERS[aim] ?? []);
  if (signs.length === 0) return null;
  return (
    <div className="p-eyes" aria-hidden="true">
      {signs.map((sign) => (
        <span key={sign}>{sign === "deck" ? <PileMark kind="unseen" size={30} /> : <Glyph name={sign} size={28} title="" />}</span>
      ))}
    </div>
  );
}

/** What stands there as a number or says its own name: the catch, a strike, the button that ends the turn. */
const BARE = ["t:catch", "t:strike-intent", "t:round"];

export const DRESS: WikiFrame = { css: CSS, Eyes, bare: BARE };
