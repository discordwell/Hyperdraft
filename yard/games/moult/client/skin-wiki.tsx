// Moult in the wiki every game is to have (packages/shell/src/wiki/frame/): the book it is a leaf of. Vellum to read on, a
// shelf of painted blue behind a line of gold, names in the pen's letters with a painted initial, red ink for what hurts
// and for what leads on, and a beast's place in the border its fight has. It comes with the wiki and not before it
// (index.tsx). Nothing on it is round and nothing throws a shadow, as nothing in the book does.
//
// It follows the first of two designs, which the owner has seen (2026-12-24): "yeah, solid".

import type { WikiFrame } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { unmeasured } from "./book/Border.tsx";
import { MANNER } from "./book/manner.ts";
import { at, frame } from "./book/sheet.ts";
import { INK } from "./inks.ts";

const { book } = MANNER, { initial, fillet } = book;
const RED = initial.attack, BLUE = initial.skill, GREEN = initial.habit;
const VELLUM = at(book.vellum), GOLD = at(book.gold);
/** What lies under the page that has stepped back, and what a box over a page throws. */
const DIM = "#3a2a18", SHADE = "rgb(42 28 19 / .38)";
/** Light on the letters that stand on a painting. */
const CLEAR = `0 0 3px ${INK.flake}, 0 0 6px ${INK.flake}, 0 0 10px ${INK.flake}`;
const LINED = frame([[INK.iron, 1.6]]), HAIR = frame([[INK.line, 1.5]]), RUBRIC = frame([[RED, 1.6]]);
/** A painted panel, its fillet in vellum, and in gold under the pointer: what can be pressed on the game's pages. */
const PANEL = frame([[INK.iron, 1.8], ["none", 2.6], [INK.flake, 1.2]]), PANEL_LIT = frame([[INK.iron, 1.8], ["none", 1.6], [fillet.lit, 2.4]]);
/** A letter painted in a field of blue and gold, as a page's name begins. */
const INITIAL = `background: ${BLUE}; color: ${fillet.lit}; padding: .02em .13em .06em; margin-right: .08em; box-shadow: inset 0 0 0 .035em ${INK.iron}, inset 0 0 0 .075em ${fillet.gold}; text-shadow: none;`;

const CSS = `
.wk {
  --w-leaf: ${INK.flake}; --w-deep: ${INK.hollow}; --w-raise: ${INK.hollow}; --w-line: ${INK.line}; --w-ink: ${INK.iron}; --w-ink-2: ${INK.umber};
  --w-paper: ${INK.flake}; --w-paper-ink: ${INK.iron}; --w-paper-2: ${INK.hollow}; --w-hot: ${BLUE}; --w-hot-ink: ${INK.flake};
  --w-bad: ${RED}; --w-badge: ${RED}; --w-badge-ink: ${INK.flake}; --w-link: ${RED}; --w-veil: ${DIM}; --w-veil-o: .7; --w-shade: ${SHADE}; --w-faint: rgb(42 28 19 / .06);
  --w-head-weight: 700; --w-head-case: none; --w-head-space: 0; --w-r: 0px;
}
.wk[data-wiki-ground] { background: ${INK.flake} ${VELLUM} !important; }
.wk .wk-tray { background: ${INK.flake} ${VELLUM}; }
/* It hides what goes by under it, from edge to edge, and its leaf goes on where the page's does. */
.wk .wk-filters { margin: 0 -28px 4px; padding-left: 28px; padding-right: 28px; background: ${INK.flake} ${VELLUM}; background-position-x: -124px; }
.wk .wk-tray { box-shadow: none; border-top: 2px solid ${INK.iron}; }
.wk :is(h1, .wk-act h2, .wk-shown h2)::first-letter { ${INITIAL} }
.wk-root.wk :is(.wk-one-event, .wk-left, .wk-onetop, .wk-side) h1 { margin-bottom: 18px; }

/* the shelf: a painted panel */
.wk .wk-rail { --w-ink: ${INK.flake}; --w-ink-2: ${INK.flake}; --w-hot: ${fillet.gold}; --w-hot-ink: ${INK.iron}; background: ${at(book.blue)}; border-right: 5px solid ${fillet.gold}; box-shadow: inset -1.6px 0 0 ${INK.iron}; }
.wk .wk-hole { border-radius: 0; box-shadow: 0 0 0 2px ${INK.iron}, 0 0 0 5px ${fillet.gold}, 0 0 0 6px ${INK.iron}; }
.wk .wk-back { color: ${INK.flake}; }
/* What is dark on the blue has the thin line of gold round it that the book draws round such a thing. */
.wk .wk-tab .wk-pic { filter: drop-shadow(0 0 .7px ${fillet.lit}) drop-shadow(0 0 .7px ${fillet.gold}); }
.wk .wk-tab-cards .wk-pic { filter: none; }
.wk .wk-tab.wk-on::before { border-radius: 0; background: ${GOLD}; box-shadow: 0 0 0 1.5px ${INK.iron}; }
.wk .wk-tab-cards .wk-pic { border-radius: 0; box-shadow: 0 0 0 2px ${INK.flake}, 7px 5px 0 -1px ${INK.line}, 7px 5px 0 1px ${INK.flake}; }

/* the line that is asked, and what stands over a page */
.wk .wk-ask { background: none; border-image: ${LINED}; }
.wk .wk-ask:focus-within { box-shadow: none; border-image: ${frame([[INK.iron, 1.6], [fillet.gold, 3], [INK.iron, 1]])}; }
.wk .wk-shut { border-radius: 0; background: none; border-image: ${HAIR}; }
.wk :is(.wk-peek, .wk-found, .wk-say) { background: ${INK.flake} ${VELLUM}; border-radius: 0; box-shadow: 0 0 0 1.6px ${INK.iron}, 0 0 0 4.6px ${fillet.gold}, 0 0 0 5.8px ${INK.iron}, 0 10px 30px ${SHADE}; }
.wk .wk-say { box-shadow: 0 0 0 1.6px ${INK.iron}, 0 4px 14px ${SHADE}; }
.wk :is(.wk-row, .wk-relic, .wk-gang, .wk-trow, .wk-then li, .wk-way, .wk-evt, .wk-one-event .wk-scenic, .wk-ph, .wk-asks, .wk-gang em, .wk-sg, .wk-sign .wk-gl, .wk-row .wk-pic, .wk-tag) { border-radius: 0; }
.wk .wk-row.wk-on { background: ${BLUE}; }

/* the page one was on */
.wk .wk-lit, .wk .wk-lit.wk-small { border-radius: 0; }
.wk .wk-lit.wk-on { box-shadow: 0 0 0 1.6px ${INK.iron}, 0 0 0 5px ${fillet.gold}, 0 0 0 6.2px ${INK.iron} !important; }
.wk .wk-tag { background: ${INK.flake} ${VELLUM}; box-shadow: 0 0 0 1.6px ${INK.iron}; }
.wk .wk-lit.wk-on .wk-tag { background: ${GOLD}; color: ${INK.iron}; }

/* what is pressed */
.wk .wk-btn { border-image: ${PANEL}; }
.wk .wk-btn:hover { border-image: ${PANEL_LIT}; }
.wk :is(.wk-chip, .wk-switch button)::before { background: none; box-shadow: inset 0 0 0 1.5px ${INK.line}; }
.wk .wk-more .wk-chip::before { box-shadow: inset 0 0 0 1px ${INK.line}; }
.wk :is(.wk-chip, .wk-switch button)[aria-pressed="true"]::before { background: ${BLUE}; box-shadow: inset 0 0 0 1.6px ${INK.iron}, inset 0 0 0 3.4px ${BLUE}, inset 0 0 0 4.4px ${INK.flake}; }
.wk .wk-sorter select { background: none; border: 1.5px solid ${INK.line}; }
.wk .wk-rar { border-radius: 0; box-shadow: 0 0 0 1.5px ${INK.iron}; }
.wk .wk-hold, .wk .wk-hc > button { border-radius: 0; }

/* the signs of a turn: small panels, a blow's in red */
.wk .wk-sg { background: none; color: ${INK.iron}; border-image: ${LINED}; }
.wk .wk-sg-hurts { color: ${RED}; border-image: ${RUBRIC}; }
.wk .wk-sign .wk-gl { background: none; border-image: ${HAIR}; }
.wk .wk-tn b, .wk .wk-ph > em { border-radius: 0; background: ${RED}; color: ${INK.flake}; box-shadow: inset 0 0 0 1.6px ${INK.iron}, inset 0 0 0 3px ${RED}, inset 0 0 0 4px ${INK.flake}; font-family: var(--w-head); }
.wk .wk-tn b { background: ${BLUE}; box-shadow: none; }

/* a beast in its painted place, which stands over the border where it is higher */
.wk .wk-scene { box-sizing: content-box; overflow: visible; margin: 0 0 6px; border: 26px solid transparent; border-image: ${unmeasured("gold", 1)}; }
.wk .wk-scene:has(> .wk-ground [data-art="ground/hasp-street"]) { border-image: ${unmeasured("blue", 1)}; }
.wk .wk-scene:has(> .wk-ground [data-art="ground/king-stairs"]) { border-image: ${unmeasured("dark", 1)}; }
.wk .wk-scene .wk-ground { overflow: hidden; background: ${GOLD}; }
.wk .wk-scene .wk-ground:has([data-art="ground/hasp-street"]) { background: ${at(book.blue)}; }
.wk .wk-scene .wk-ground:has([data-art="ground/king-stairs"]) { background: ${at(book.dark)}; }
.wk .wk-scene .wk-ground::after { background: linear-gradient(90deg, ${INK.flake}f0, ${INK.flake}c8 34%, transparent 58%); }
.wk .wk-figs .wk-pic, .wk .wk-relic .wk-pic, .wk .wk-shelf { filter: none; }
.wk .wk-left, .wk .wk-foe b { text-shadow: ${CLEAR}; }
.wk .wk-act h2 { text-shadow: none; }
.wk .wk-act .wk-ground::after { background: linear-gradient(${INK.flake}, ${INK.flake}30 90px, ${INK.flake}30 80%, ${INK.flake}); }
.wk .wk-foe::before { display: none; }
/* A fight of whose foes none may be told yet (Loy's shells) stands there as nothing: three "Boss" lay on one another (a player, 2026-12-27). */
.wk .wk-gang:not(:has(.wk-foe)) { display: none; }
.wk .wk-dark .wk-pic { filter: brightness(0) opacity(.6); }
.wk .wk-hp { color: ${GREEN}; }
.wk .wk-rule .wk-door { padding-left: 20px; border-left: 4px solid ${RED}; }

/* words */
.wk .wk-allw h3, .wk .wk-hards .wk-glyph { color: ${RED}; }
.wk :is(.wk-first .wk-gl, .wk-bigsign, .wk-stop .wk-pic, .wk-hs) { color: ${INK.iron}; }
.wk .wk-ph { padding-left: 62px; background: none; border-image: ${LINED}; }
.wk .wk-evt { background: none; border-image: ${LINED}; }
/* Its paintings are of people, and are cut below; on its own page an event has all of it, on the leaf itself. */
.wk .wk-evt .wk-scenic [data-art] { object-position: 50% 6% !important; }
.wk .wk-evt .wk-scenic [data-art="event/lick"] { object-position: 50% 58% !important; }
.wk .wk-evt .wk-scenic :is([data-art="event/neck"], [data-art="event/cupboard"]) { object-position: 50% 32% !important; }
/* What the line asked shows beside its answers, a name and a number: they stand apart, as they do in a word's own box. */
.wk .wk-one-event .wk-scenic { aspect-ratio: auto; height: 580px; background: none; }
.wk .wk-one-event .wk-scenic [data-art] { object-fit: contain !important; object-position: 50% 0 !important; }

.wk .m-eyes { display: flex; gap: 8px; }
.wk .m-eyes > span { display: grid; place-items: center; width: 44px; height: 44px; background: ${INK.flake}; border-image: ${HAIR}; opacity: .5; }
.wk .m-eyes > [data-looks] { opacity: 1; border-image: ${frame([[INK.iron, 1.6], [RED, 3], [INK.iron, 1]])}; }
[data-form="phone"].wk-root .wk-scene { box-sizing: border-box; border-width: 11px; border-image-width: 27px; }
[data-form="phone"].wk-root .wk-one-event .wk-scenic { height: 250px; }
[data-form="phone"].wk-root :is(.wk-rule, .wk-rule .wk-door) { align-items: start; }
[data-form="phone"].wk-root .wk-tab b { font-size: 12px; letter-spacing: -.01em; }
[data-form="phone"].wk-root .wk-ph { padding: 8px 8px 8px 42px; }
[data-form="phone"].wk-root .wk-ph > em { left: 6px; top: 6px; width: 32px; height: 32px; font-size: 20px; }
[data-form="phone"].wk-root .m-eyes > span { width: 32px; height: 32px; }

/* The cards a way to win begins with stand side by side: laid over each other, each hid the ends of its neighbour's lines. A phone's are too small for their words. */
.wk .wk-begin { gap: 8px; width: auto !important; }
.wk .wk-begin > * + * { margin-left: 0; }
[data-form="desk"].wk-root .wk-abouts { grid-template-columns: minmax(0, 1fr); }
.wk .wk-aboutc > :last-child { max-width: 860px; }
[data-form="phone"].wk-root .wk-aboutc { align-items: start; }
[data-form="phone"].wk-root .wk-begin .card-text { display: none !important; }
`;

/** What of hers a beast may be after, each by the sign it has in the margin of a fight. */
const HERS = [["shell", "guard"], ["limbs", "limb"], ["cast", "cast"], ["hand", "deck"], ["relics", "relic"]] as const;

export function Eyes(props: { readonly aims: readonly string[] }) {
  return (
    <div className="m-eyes" aria-hidden="true">
      {HERS.map(([aim, sign]) => (
        <span key={aim} data-looks={props.aims.includes(aim) ? "" : undefined}>
          <Glyph name={sign} size={28} title="" />
        </span>
      ))}
    </div>
  );
}

/** Her Shell and her moult, which say their own names in the margin. */
const BARE = ["t:holds", "t:moult"];

export const DRESS: WikiFrame = { css: CSS, Eyes, bare: BARE };
