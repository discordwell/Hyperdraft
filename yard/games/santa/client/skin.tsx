// The night in ink (packages/shell/src/game.ts `Skin`): black line, flat colour, one hard shadow, no gradient. Blue and white night, fir green, one
// red, and yellow only where there is limit: windows, screens, Krampus's basket. Every colour of
// the client lives in inks.ts.

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import { INK } from "./inks.ts";
import { Cost, Gives, type PaidFace, WhyCost } from "./light.tsx";
import cut from "./fonts/sofia-cut.woff2";
import cutExt from "./fonts/sofia-cut-ext.woff2";
import words from "./fonts/sofia-words.woff2";
import wordsExt from "./fonts/sofia-words-ext.woff2";

export { INK };

const CUT = "Sofia Cut", WORDS = "Sofia Words";
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212", EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+1E00-1EFF";
const FACES = [[CUT, cut, "800", LATIN], [CUT, cutExt, "800", EXT], [WORDS, words, "500 700", LATIN], [WORDS, wordsExt, "500 700", EXT]] as const;
const DISPLAY = `"${CUT}", "Arial Narrow", Arial, sans-serif`, BODY = `"${WORDS}", "Trebuchet MS", Arial, sans-serif`;

/** Black line, square corners, one hard shadow: every panel, card and button of the game is drawn with these. */
const SHEET = `
:root { --hard: 3px 4px 0 var(--ink); }
.display { font-weight: 800; letter-spacing: 0.02em; }
button { font-weight: 800; border: 2.5px solid var(--ink); border-radius: 2px; box-shadow: var(--hard); }
button:where(:disabled) { border-style: solid; box-shadow: none; }
button:where([data-lit]), button[data-control="end-turn"], button[data-control="done-choosing"] { background: var(--paper); color: var(--ink); }
button[data-control="end-turn"]:not(:disabled):hover, button[data-control="done-choosing"]:hover { background: #fff; }
.plate, .tip { border: 2.5px solid var(--ink); border-radius: 2px; box-shadow: var(--hard); }
.tip { --fs-sm: 16px; line-height: 1.35; }
.card { filter: none; }
button:has(> .card), button:has(> * > .card) { border-radius: var(--radius-card); }
.card-window { border-width: 0 0 2.5px 0 !important; border-color: var(--ink) !important; }
.card-text { font-weight: 500; }
[data-cant-play] { display: none; }
[data-cant="true"] .card { --card: var(--game-shade); }
/* What it gives stands on a card with no room for its words, and on none that says it. */
.santa-gives { display: none; }
[data-card-uid]:not(:has(.card-text, [data-card-marks])) .santa-gives { display: flex; }
[data-cant="true"] .santa-cost { color: var(--game-mid) !important; }
.card-text .kw { border-bottom: 0; }
[data-region="run-bar"] { background: var(--ink); border: 0; }
[data-region="run-bar"] button, [data-region="corner"] button { box-shadow: none; }
[data-intent-of] [data-chip-glyph] .display { border-radius: 0 !important; }
[data-intent-of] [data-chip-glyph="hit"] .display { color: var(--game-red) !important; }
/* The Tutorial's line lies in the bar: the limit hangs where the shell puts it, and that is what it speaks of. */
[data-region="guide"][data-lesson-step] { top: 0 !important; }
[data-region="guide"][data-lesson-step] > div { background: var(--paper) !important; color: var(--ink) !important; border-radius: 0 !important; padding: 0 0 0 18px !important; font-weight: 700; box-shadow: 0 4px 0 var(--ink); }
[data-guide-ring] { outline: 3px solid var(--ink); }
[data-region="guide"][data-lesson-step] button { min-height: 36px !important; border: 0; box-shadow: none; }
/* On a phone the limit is in the bar, so there it lies under it, over his head, and makes room for a present that is taken up. */
[data-form="phone"] [data-region="guide"][data-lesson-step] { top: 50px !important; left: 4px !important; width: calc(50% - 26px) !important; justify-content: flex-start !important; }
[data-form="phone"] [data-region="guide"][data-lesson-step] > div { padding: 0 0 0 10px !important; }
[data-form="phone"] [data-region="guide"][data-lesson-step] [role="status"] { padding: 4px 0 5px; }
[data-form="phone"] [data-region="guide"][data-lesson-step] [data-words] { font-size: 15px !important; }
/* Two lines, so that it ends before the foe and what it is going to do; and gone while a card is held up large, which stands where it lies (a newcomer on a phone, 2026-12-27). */
[data-form="phone"]:has([data-region="present-up"]) [data-region="guide"][data-lesson-step], [data-form="phone"]:has([data-peek]) [data-region="guide"][data-lesson-step] { display: none !important; }
/* Its last page has the whole window: the signs of the page under it stood there dimmed, and one more loudspeaker on the menu (a newcomer on a phone, 2026-12-27). */
body:has([data-lesson-end]) [data-region="corner"] { visibility: hidden; }
/* A phone held upright (upright.tsx): the name in the title's letters, and what is no part of the picture in a black strip under it, as there. */
[data-region="upright"] { --ground: #092c62; }
[data-region="upright"] h1 { font-size: min(18vw, 96px) !important; line-height: .88 !important; white-space: nowrap; text-transform: none; letter-spacing: -.01em; color: var(--paper); text-shadow: 3px 3px 0 var(--ink), -2px -2px 0 var(--ink), 2px -2px 0 var(--ink), -2px 2px 0 var(--ink), 7px 8px 0 var(--ink); }
/* No star shines between its words. */
[data-region="upright"] [data-words="story"] { background: #092c62; }
[data-region="upright"] [data-part="foot"] { background: var(--ink); }
[data-hp-bar] { border-width: 2px !important; border-radius: 0 !important; }
.santa-open { transform: translateX(-50%); white-space: nowrap; box-sizing: content-box; border: 2.5px solid var(--ink); border-radius: 2px; background: var(--btn); color: var(--on-btn); }
/* With nothing in the hand that can be paid it is the move, in the white of END TURN. */
.santa-open[data-dry] { background: var(--paper); color: var(--ink); box-shadow: var(--hard); }
@media (prefers-reduced-motion: no-preference) {
  .santa-open[data-dry] { animation: santa-nudge 1.8s ease-in-out 600ms infinite; }
  .santa-pane > i { transition: opacity 70ms steps(2) var(--late, 0ms); }
  .santa-pane[data-on="true"] > i { animation: santa-on 240ms ease-out var(--late, 0ms) backwards; }
  .santa-hand { transition: transform 420ms cubic-bezier(.3,1.5,.5,1); }
  .santa-up { animation: santa-up 180ms ease-out; }
  .santa-in { animation: santa-in 160ms ease-out 60ms backwards; }
}
@keyframes santa-on { 0% { opacity: 0; transform: none; } 30% { opacity: 1; transform: scale(1.35); } 100% { transform: none; } }
@keyframes santa-up { from { transform: translate(-150px, 170px) scale(.4) rotate(-14deg); } }
@keyframes santa-nudge { 0%, 70%, 100% { transform: translateX(-50%); } 78%, 92% { transform: translateX(-50%) translateY(-6px); } 85% { transform: translateX(-50%) translateY(1px); } }
@keyframes santa-in { from { opacity: 0; transform: translateX(-14px); } }
@keyframes santa-taken { from { translate: 0 0; scale: 1; } 99% { opacity: 1; } to { translate: var(--to); scale: .3; opacity: 0; } }
@keyframes santa-burst { 0% { opacity: 1; transform: scale(0); } 38% { transform: scale(1.25) rotate(4deg); } 74% { opacity: 1; transform: scale(1.12) rotate(7deg); } 100% { opacity: 1; transform: scale(0) rotate(14deg); } }
`;

export const plain: Skin = {
  id: "plain",
  title: "Ink",
  tokens: {
    ink: INK.ink,
    paper: INK.snow,
    onPaper: INK.ink,
    ground: INK.night,
    line: INK.ink,
    shadow: INK.ink,
    focus: INK.snow,
    hot: { fill: INK.red, text: INK.snow },
    button: { fill: INK.room, text: INK.snow, frame: INK.ink },
    tip: { fill: INK.snow, text: INK.ink },
    chip: { fill: INK.snow, text: INK.ink, frame: INK.ink },
    plate: { fill: INK.night, text: INK.snow, frame: INK.ink, trough: INK.ink, back: INK.ink, health: { hero: INK.mid, enemy: INK.red, boss: INK.red } },
    card: { fill: INK.snow, text: INK.ink, frame: INK.ink, back: { fill: INK.room, text: INK.snow }, rarity: { starter: INK.ink, common: INK.ink, uncommon: INK.mid, rare: INK.red, special: INK.ink } },
    stage: { keyline: INK.ink, flash: INK.snow, pool: INK.night, dark: INK.ink, rim: INK.ice, shade: INK.ink },
  },
  fonts: {
    faces: { display: DISPLAY, body: BODY, card: BODY, mono: "Menlo, Consolas, monospace" },
    load: (fonts) => {
      for (const [family, url, weight, unicodeRange] of FACES) fonts.add(new FontFace(family, `url("${url}")`, { weight, unicodeRange }));
      return loadFaces(fonts, [`800 20px "${CUT}"`, `500 16px "${WORDS}"`, `700 16px "${WORDS}"`]);
    },
  },
  card: { cost: (f, at) => <Cost n={f.cost} paid={(f as PaidFace).paid} pin={(f as PaidFace).pin} gives={<Gives rows={f.marks ?? []} beside={(f as PaidFace).paid !== undefined} />} />, band: (f) => { const why = (f as PaidFace).why; return why === undefined ? null : <WhyCost why={why} />; }, kind: "none", reads: (_, w, __, larger) => (w < 140 ? null : { name: 17, words: 16 * larger }) },
  sheet: SHEET,
  // The run layer's grid (grid.tsx): ground not dug, ground deeper down, a cell dug out, and the row being dug; then every ink by its name.
  game: { ...Object.fromEntries(Object.entries(INK).map(([k, v]) => [k.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`), v])), wall: INK.mid, floor: INK.room, sky: INK.ice, block: INK.mid, deep: INK.night, hollow: INK.ink, lit: INK.sky },
};

/** The drawing inks of the stand-ins (art.tsx), from the skin. */
export const DRAW = { ground: INK.room, wall: INK.night, line: INK.ink, paper: INK.snow, ink: INK.ink, hero: INK.red, enemy: INK.grey, boss: INK.fir, light: INK.ice } as const;

/** The colours the page draws the limit, the presents and the desk with. */
export const NIGHT = { "--limit": INK.light, "--limit-2": INK.lightDark, "--snow": INK.snow, "--shade": INK.shade, "--night": INK.ink, "--night-2": INK.night, "--red": INK.red, "--red-2": INK.redDark, "--fir": INK.fir } as const;

export const skins: SkinSet = { skins: [plain], pick: () => plain };
