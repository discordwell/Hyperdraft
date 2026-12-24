// Only Skating in the wiki every game is to have (packages/shell/src/wiki/frame/): the wall and the kerb she skates along.
// The page is the place's own wall with the light down, its shelf the kerb's stone behind an iron edge, a name on it is
// sprayed through the stencil her numbers are, and what is said to her lies on a strip of cream tape
// (docs/yard/only-skating/frame.md, "A material means one thing"). It comes with the wiki and not before it (index.tsx).

import type { WikiFrame } from "../../../packages/shell/src/game.ts";
import { art } from "./art.tsx";
import { SPECKS } from "./kerb.tsx";
import { PALETTE as INK, STICKER } from "./skin/inks.ts";
import { SIGN_RED } from "./skin/palette.ts";

const drawn = (key: string): string => {
  const url = art.picture(key);
  return url === null ? "" : `url("${url}")`;
};
/** A picture under a sheet of the page's dark, `dark` hundredths of it. */
const under = (dark: number, key: string, how: string): string => {
  const veil = `color-mix(in srgb, ${INK.ink} ${dark}%, transparent)`, picture = drawn(key);
  return picture === "" ? INK.ink : `linear-gradient(${veil}, ${veil}), ${picture} ${how}, ${INK.ink}`;
};
const IRON = drawn("thing/kerb_iron");
/** Torn off the roll by hand: the edge a part's words have on a page where it is given (sellers.tsx). */
const TORN = "polygon(0 6%, 1.2% 0, 100% 0, 99% 30%, 100% 62%, 98.8% 100%, .6% 100%, 0 70%, 1% 38%)";
const TAPE = `background: ${INK.tape}; color: ${INK.tapeInk}; border-radius: 0; clip-path: ${TORN}; box-shadow: none; text-shadow: none;`;

const CSS = `
.wk {
  --w-leaf: ${INK.ink}; --w-deep: ${INK.slateDeep}; --w-raise: ${INK.slate}; --w-line: ${INK.line}; --w-ink: ${INK.bone}; --w-ink-2: ${INK.boneDim};
  --w-paper: ${INK.slate}; --w-paper-ink: ${INK.bone}; --w-paper-2: ${INK.iron}; --w-hot: ${INK.verdigris}; --w-hot-ink: ${INK.ink};
  --w-bad: ${SIGN_RED}; --w-badge: ${SIGN_RED}; --w-badge-ink: ${INK.night}; --w-link: ${INK.verdigris}; --w-veil: ${INK.night}; --w-veil-o: .76;
  --w-shade: color-mix(in srgb, ${INK.night} 70%, transparent); --w-faint: color-mix(in srgb, ${INK.slate} 78%, transparent);
  --w-common: ${INK.pearl}; --w-starter: ${INK.pearl}; --w-uncommon: ${INK.brassDeep}; --w-rare: ${INK.brass}; --w-boss: ${SIGN_RED}; --w-special: ${INK.violet};
  --w-r: 4px;
}
.wk[data-wiki-ground] { background: ${under(76, "thing/wall", "50% 50% / cover no-repeat")} !important; }
.wk .wk-filters { background: ${INK.ink}; box-shadow: 0 0 0 8px ${INK.ink}, 0 8px 14px 8px var(--w-shade); }
.wk .wk-tray { background: ${INK.ink}; }
/* a name is sprayed on the wall, and the holes of the stencil show in it */
.wk-root.wk :is(h1, .wk-act h2) { color: ${INK.bone}; mask: ${SPECKS} 0 0 / 220px 120px; }

/* the shelf: the kerb's stone, and its iron along the edge */
.wk .wk-rail { --w-hot: ${INK.tape}; --w-hot-ink: ${INK.tapeInk}; --w-ink-2: ${INK.bone}; background: ${under(28, "thing/kerb_stone", "0 0 / 864px 104px")}; box-shadow: inset -1px 0 0 ${INK.night}, inset -7px 0 0 ${INK.iron}, inset -8px 0 0 ${INK.ironEdge}, 6px 0 16px var(--w-shade); }
.wk .wk-tab b { text-shadow: 0 1px 2px ${INK.night}, 0 0 5px ${INK.night}; }
.wk .wk-tab.wk-on b { text-shadow: none; }
.wk .wk-tab .wk-pic { filter: drop-shadow(0 3px 3px var(--w-shade)); }
.wk .wk-tab.wk-on::before { ${TAPE} transform: rotate(-1deg); }
.wk .wk-tab .wk-pic:has([data-art^="relic/"]) { scale: .82; transform-origin: 50% 30%; }
.wk .wk-tab [data-art^="relic/"] { border-radius: 8px; box-shadow: 0 0 0 2.4px ${INK.bone}; }
/* a figure stands dark on the stone: the light is on it */
.wk :is(.wk-tab-foes, .wk-tab-hints) .wk-pic { filter: brightness(1.45) drop-shadow(0 0 5px ${INK.ironEdge}); }
.wk .wk-tab-cards .wk-pic { border-radius: 4px; box-shadow: 0 0 0 2px ${INK.bone}, 7px 5px 0 -1px ${INK.iron}, 7px 5px 0 1px ${INK.bone}; }
.wk .wk-hole { border-radius: 4px; box-shadow: 0 0 0 2px ${INK.bone}; }

/* what is asked, and what stands over a page */
.wk .wk-ask { background: ${INK.slateDeep}; box-shadow: inset 0 0 0 1.5px ${INK.line}; }
.wk .wk-ask:focus-within { box-shadow: inset 0 0 0 2px ${INK.verdigris}; }
.wk .wk-shut { border-radius: 4px; background: ${INK.iron}; }
.wk :is(.wk-peek, .wk-found) { border-radius: 6px; box-shadow: 0 0 0 1.5px ${INK.line}, 0 12px 34px var(--w-shade); }
.wk .wk-say { ${TAPE} padding: 10px 18px; filter: none; }
.wk .wk-tag { ${TAPE} padding-left: 12px; padding-right: 12px; }
.wk .wk-lit.wk-on .wk-tag { background: ${INK.verdigris}; color: ${INK.ink}; }

/* what is pressed: the bone plate goes on, iron is for the rest */
.wk .wk-btn { color: ${INK.ink}; }
.wk .wk-btn::before { background: ${INK.bone}; border-radius: 6px; }
.wk .wk-chip::before { background: ${INK.iron}; }
.wk .wk-chip[aria-pressed="true"]::before { background: ${INK.verdigris}; }

/* a foe in its place, the kerb's iron along its foot */
.wk .wk-scene { border-bottom: 1px solid ${INK.night}; }
.wk .wk-scene::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 16px; background: ${IRON === "" ? INK.iron : `${IRON} 0 0 / 864px 56px`}; box-shadow: 0 -6px 14px var(--w-shade); }
.wk .wk-figs { bottom: 15px; }
.wk .wk-hp { color: ${INK.bone}; }
/* what one does about it is said on tape */
.wk .wk-rule .wk-door { ${TAPE} --w-link: ${INK.tapeInk}; --w-ink: ${INK.tapeInk}; padding: 14px 26px 15px 20px; }
.wk .wk-door span:last-child { font-style: normal; }
.wk .wk-sg { background: ${INK.night}; }
.wk .wk-tn b { background: ${STICKER.wheel}; color: ${INK.ink}; font: 400 17px/1 var(--w-head); }
.wk .wk-tn::before { background: ${INK.ironEdge}; opacity: .55; }

/* a turn, a card and a thing on the wall */
.wk .wk-ph { background: ${under(30, "thing/wall", "50% 50% / 900px auto")}; box-shadow: inset 0 0 40px var(--w-shade); border-radius: 4px; }
.wk .wk-ph > em { background: ${STICKER.wheel}; color: ${INK.ink}; font: 400 24px/1 var(--w-head); }
[data-form="phone"].wk-root .wk-ph { padding: 8px 8px 8px 44px; }
[data-form="phone"].wk-root .wk-ph > em { left: 7px; top: 7px; width: 32px; height: 32px; font-size: 18px; }
.wk .wk-relic [data-art] { border-radius: 8px; }
.wk .wk-evt { border-radius: 4px; }
/* no page of the game's writes a card's kind on it (test/looked.test.tsx) */
.wk .card-kind { display: none; }
.wk-root.wk h2 { white-space: nowrap; }
.wk-root.wk h2 small { white-space: normal; }
.wk .wk-first .wk-gl, .wk .wk-bigsign { color: ${INK.verdigris}; }
`;

/** What says its own name on the page: her health and her piles, the way on, the line and what lands it. */
const BARE = ["t:health", "t:draw-pile", "t:discard-pile", "t:land", "t:ride", "t:line", "t:bar"];

export const DRESS: WikiFrame = { css: CSS, bare: BARE };
