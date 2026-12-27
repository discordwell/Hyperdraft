// What the ink dress cuts, rules and lays out anew, after all other sheets (`sheets.ts`). What is only another colour or another
// letter is not here: `cloth.ts` turns that by rule.

import { inked } from "../../look/dress.ts";
import { INKS } from "./inks.ts";
import { INKED } from "./skin.ts";
import { byMouse } from "./cloth.ts";
import { EDGE, FRAME, FRAME_BLUE, FRAME_RED, container, framed } from "./ruled.ts";
import { SKIES, softs } from "./skies.ts";

export { SKIES };
/** Under it lies its own very small copy, soft: until it has come nobody sees plain paper there (reported 2026-12-26, of the title). */
const SKY = softs.map((soft, i) => `url("${SKIES[i]}"), url("${soft}")`);

const { black, red, blue, paper } = INKS;
export const IN = ':root[data-dress="ink"]';
const SHEET = `
/* The hand has one weight: what is to be bold has a finer pen gone over it. */
${IN} :is(b, strong, h1, h2, h3, button) { -webkit-text-stroke: .022em currentColor; } ${IN} :is(b, strong, h1, h2, h3, button) :is(small, p) { -webkit-text-stroke: 0; }
${IN} body { background: ${paper}; }
/* The sky of the act: painted, still, and all of the window. */
${IN} #hf-under { background: ${paper}; } ${IN} #hf-under .hf-water.hf-water { background: ${paper} center / cover no-repeat !important; } ${IN} #hf-under .hf-water.hf-water > * { display: none !important; }
${SKY.map((sky, i) => `${IN} #hf-under .hf-water.hf-water[data-act="${i + 1}"] { background-image: ${sky} !important; }`).join("\n")}
${IN} .hf-dark { background: ${paper}; }

/* The bar is a strip of paper with a line ruled under it. */
${IN} .hf-bar { background: ${paper}; color: ${black}; } ${IN} .hf-bar::after { content: ""; position: absolute; z-index: -1; left: 0; right: 0; top: calc(100% - 4px); height: 8px; background: ${EDGE} left top / 960px 8px repeat-x; }
${IN} .hf-signs { color: ${black}; }
${IN} .hf-vessel { height: 14px; border-radius: 0; background: #ecdcbb; box-shadow: 0 0 0 1.8px ${black}; } ${IN} .hf-vessel > i { border-radius: 0; background: #c4513f; } ${IN} .hf-vessel > i[data-to="good"] { background: ${blue}; border-radius: 0; } ${IN} .hf-vessel > i[data-to="bad"] { background: repeating-linear-gradient(120deg, ${red} 0 3px, #ecdcbb 3px 6px); border-radius: 0; animation: none; }
${IN} .hf-blood .hf-mark { color: ${red}; }

/* What is written on the sky itself has a rim of paper, as on the board. */
${IN} { --rim-of: 1.6px 0 ${paper}, -1.6px 0 ${paper}, 0 1.6px ${paper}, 0 -1.6px ${paper}, 1.2px 1.2px ${paper}, -1.2px 1.2px ${paper}, 1.2px -1.2px ${paper}, -1.2px -1.2px ${paper}, 2.4px 1px ${paper}, -2.4px 1px ${paper}, 1px 2.4px ${paper}, 1px -2.4px ${paper}; }

${IN} .hf-rack { border-color: rgb(38 33 44 / .42); } ${IN} .hf-rack .hf-box { outline: 1.4px solid ${black}; outline-offset: -1.4px; }
${IN} .hf-aboard > :is(.hf-photo, .hf-more) { box-shadow: 0 0 0 1.8px ${black}, 0 0 0 3.6px ${paper} !important; }

/* Buttons are slips of paper in a ruled frame; what they would do lies on them in the same ink. */
${IN} .hf :is(.hf-go, .hf-plain):is(.hf-go, .hf-plain):not(.hf-start) { ${framed(FRAME)}; background: ${paper} padding-box; color: ${black}; border-radius: 0; padding-block: 0 2px; }
${IN} .hf .hf-go.hf-go::before { display: none; }
${IN} .hf :is(.hf-go, .hf-plain):is(.hf-go, .hf-plain):not(.hf-start):hover:not(:disabled), ${IN} .hf .hf-go.hf-next.hf-next:not(.hf-start) { background-color: #fffaf0; border-image-source: ${FRAME_BLUE}; color: ${blue}; }
${IN} .hf .hf-undo.hf-undo { color: ${black}; text-shadow: var(--rim-of); background: none; } ${IN} .hf .hf-undo.hf-undo svg { filter: drop-shadow(1.2px 0 ${paper}) drop-shadow(-1.2px 0 ${paper}) drop-shadow(0 1.2px ${paper}) drop-shadow(0 -1.2px ${paper}); }
/* The turn that ends her says so in the ink of blood, pressed or pointed at as well (found by players, 2026-12-26). */ ${IN} .hf .hf-go.hf-go.hf-kills:not(.hf-start), ${IN} .hf .hf-go.hf-go.hf-kills:not(.hf-start):hover:not(:disabled) { border-image-source: ${FRAME_RED}; color: ${red}; }
${IN} .hf .hf-undo.hf-undo:hover:not(:disabled) { color: ${blue}; }
/* What cannot be pressed is soft ink in a thinner pen, and is read as well as all else. */
${IN} .hf .hf-undo.hf-undo:disabled { color: #5f5765; } ${IN} .hf-undo:disabled > :is(svg, b) { opacity: 1; -webkit-text-stroke: 0; }

/* What a thing says of itself, and a note: a slip of paper in a ruled line. Sentences are in the mixed hand, names in capitals. */
${IN} :is(.hff-tell, .hff-note) { ${framed(FRAME)}; background: ${paper} padding-box; color: ${black}; border-radius: 0; box-shadow: none; padding: 4px 10px 6px; }
${IN} .hff-tell[data-stands]::before { display: none; } ${IN} .hff-tell .now { color: ${red}; } ${IN} .hff-tell .next { color: #514a57; }
${IN} .hff-note { font: 400 17.5px/1.22 var(--font-body); } ${IN} .hff-note[data-form="phone"] { font-size: 14px; padding: 1px 6px 3px; } ${IN} .hff-note i { border-top: 1.5px solid ${black}; opacity: 1; }
${IN} .hff-tell [data-word] { text-decoration-color: ${blue}; }

/* In the clear line nothing is hatched, and nothing that is far off or not meant is greyed: it lets the page through. */ ${IN}[data-hand="a"] .hf-vessel > i[data-to="bad"] { background: #e9a795; } ${IN}[data-hand="a"] .hf-hulks.hf-hulks[data-far] > img { filter: none; } ${IN}[data-hand="a"] .hf-hulks[data-far="mid"] { opacity: .62; } ${IN}[data-hand="a"] .hf-hulks[data-far="near"] { opacity: .8; } ${IN}[data-hand="a"] .lk-cross.lk-cross :is(.lk-plain img, .lk-piece > canvas) { filter: none; }
/* The battle over the city: forty squares ruled on a slip of paper. A lit one is yellow, a dark one bare, a black one inked in; what this turn changes is hatched. */
${IN} .hfs { color: ${black}; }
${IN} :is(.hfs-chip, .hfs-says) { ${framed(FRAME)}; background: ${paper} padding-box; color: ${black}; border-radius: 0; box-shadow: none; }
${IN} .hf-forty { --q: 9px; display: grid; grid-template-columns: repeat(10, var(--q)); gap: 2.8px; margin: 0 5px 0 0; } ${IN} .hf[data-form="phone"] .hf-forty { --q: 7px; gap: 1.8px; margin: 0; } ${IN} .hf-forty i { width: var(--q); height: var(--q); box-sizing: border-box; background: ${paper}; box-shadow: 0 0 0 1px #8f8590; }
${IN} .hf-forty i[data-is="lit"] { background: #f0bd3e; box-shadow: 0 0 0 1.2px ${black}; } ${IN} .hf-forty i[data-is="black"] { background: ${black}; box-shadow: 0 0 0 1.2px ${black}; }
${IN} .hf-forty i[data-will="on"] { background: linear-gradient(135deg, #f0bd3e 50%, ${paper} 50%); box-shadow: 0 0 0 1.8px ${blue}; } ${IN} .hf-forty i[data-will="out"] { background: linear-gradient(45deg, transparent 40%, ${red} 40% 60%, transparent 60%) #f6dc98; box-shadow: 0 0 0 1.8px ${red}; } ${IN} .hf-forty i[data-will="black"] { background: linear-gradient(135deg, ${black} 50%, ${paper} 50%); box-shadow: 0 0 0 1.8px ${red}; }
/* The room her parts would have in the row of her containers goes to the squares, the slip and the faces. */ ${IN} .hf-bar:has(.hf-forty) .hf-rack[data-holds="part"] { display: none; } ${IN} .hf[data-form="phone"] .hf-lights small { font-size: 0; display: inline-block; width: 8px; height: 8px; margin: 0 1px 0 3px; background: ${black}; } ${IN} .hf[data-form="phone"] .hf-bar:has(.hf-forty) { gap: 7px; } ${IN} .hf[data-form="phone"] .hf-bar:has(.hf-forty) .hf-harder .hf-icon { width: 13px; }
${IN} .hf-brings { margin-left: 7px; font: 400 19px/1 var(--font-display); color: ${blue}; } /* On a phone it stands under the count and takes no room of its own: beside it, it took the last pixel of the faces in a fight for a reward (2026-12-27). */ ${IN} .hf[data-form="phone"] .hf-brings { width: 0; margin-left: -7px; display: flex; justify-content: flex-end; position: relative; top: 9px; font-size: 13px; } ${IN} .hf[data-form="phone"] .hf-lights:has(> .hf-brings) > .hf-turns { position: relative; top: -6px; } ${IN} .hf-lights small { margin: 0 3px 0 5px; opacity: 1; font-size: 15px; } ${IN} #hf-slip { display: inline-flex; margin-left: 8px; } ${IN} .hfs-in .hf-icon { flex: none; } ${IN} .hf-bar .hfs-chip { padding: 0 9px 2px 6px; font-size: 17px; } ${IN} .hf-bar .hfs-chip b { font-size: 23px; } ${IN} .hf[data-form="phone"] .hfs-chip { font-size: 0; min-width: 52px; min-height: 40px; padding: 0 4px; justify-content: center; } ${IN} .hf[data-form="phone"] .hfs-chip b { font-size: 18px; }
/* What is said of them is a caption in the corner over the hands. */
/* it stands there for the whole battle now, and never on the hands of the next turn (2026-12-27) */ ${IN} .hfs-city { top: auto; bottom: 16.5vh; } ${IN} .hfs-says { max-width: 226px; text-align: left; font: 400 16px/1.24 var(--font-body); padding: 2px 9px 5px; } ${IN} .hfs[data-form="phone"] .hfs-city { top: auto; bottom: 82px; } ${IN} .hfs[data-form="phone"] .hfs-says { max-width: 150px; font-size: 13px; padding: 0 5px 2px; }
${IN} .hfs-chip { font-family: var(--font-display); } ${IN} .hfs-chip:is(:hover, [data-on="true"]):not(:disabled, [data-theirs]) { border-image-source: ${FRAME_BLUE}; color: ${blue}; } ${IN} .hfs-chip[data-theirs="true"] { border-image-source: ${FRAME_RED}; color: ${red}; }
${IN} .hfs-tag { background: ${paper}; color: ${blue}; border-radius: 0; box-shadow: 0 0 0 1.6px ${black}; padding: 0 6px 1px 4px; } ${IN} .hfs-tag[data-of="out"] { color: ${red}; } ${IN} .hfs-tag[data-of="out"] .hf-icon { color: ${red}; }
/* What the flagship is ready for, what somebody says, and what a ship did the last time: a slip in a ruled line, a balloon, a small caption. */
${IN} .hfs-tag:is([data-of="ready"], [data-of="says"], [data-of="record"]) { background: ${paper}; color: ${black}; } ${IN} .hfs-tag[data-of="ready"] { ${framed(FRAME_RED)}; background-clip: padding-box; box-shadow: none; padding: 0 7px 2px; font: 400 18px/1.2 var(--font-display); } /* what it means is a line of its own, in the letters of what is told (2026-12-27) */ ${IN} .hfs-tag[data-of="ready"] span { font: 400 15px/1.16 var(--font-body); } ${IN} .hfs[data-form="phone"] .hfs-tag[data-of="ready"] span { font-size: 11.5px; } ${IN} .hfs-tag[data-of="ready"] small { color: ${red}; font-size: .92em; } ${IN} .hfs-tag[data-of="ready"] b { background: none; color: ${red}; border-radius: 0; padding: 0; }
${IN} .hfs-tag[data-of="says"] { border-radius: 50% / 46%; box-shadow: 0 0 0 1.8px ${black}; padding: 7px 20px 9px; font: 400 19px/1.15 var(--font-display); } ${IN} .hfs-tag[data-of="says"]::after { content: ""; position: absolute; left: 44%; top: calc(100% - 4px); width: 15px; height: 17px; background: ${black}; clip-path: polygon(0 0, 100% 0, 78% 100%); } ${IN} .hfs-tag[data-of="says"]::before { content: ""; position: absolute; z-index: 1; left: calc(44% + 2px); top: calc(100% - 5px); width: 11px; height: 14px; background: ${paper}; clip-path: polygon(0 0, 100% 0, 78% 100%); }
${IN} .hfs-tag[data-of="record"] { font: 400 15.5px/1.2 var(--font-body); padding: 0 7px 1px; } ${IN} .hfs[data-form="phone"] .hfs-tag:is([data-of="ready"], [data-of="says"]) { font-size: 13px; } ${IN} .hfs[data-form="phone"] .hfs-tag[data-of="record"] { font-size: 12px; } ${IN} .hfs[data-form="phone"] .hfs-tag[data-of="says"] { padding: 3px 12px 5px; }
${IN} .hfs-ring { border: 2.4px solid ${blue}; background: rgb(251 240 218 / .45); color: ${blue}; text-shadow: var(--rim-of); } ${IN} .hfs-ring[data-hot="true"] { border-width: 5px; background: rgb(251 240 218 / .72); }

/* The chart: a sheet of paper, washed and drawn on. The ways are lines of the pen: black where she has been, blue where she can go now, thin where nobody goes yet. */
${IN} .hf[data-page="chart"] { ${Object.entries(INKED).map(([name, colour]) => `--game-${name}: ${colour};`).join(" ")} }
${IN} :is(.pl, .pl-told, .pl-feed) { --press: ${paper}; --ink: ${black}; --faded: #514a57; --chalk: ${paper}; --cream: ${paper}; --wine: ${red}; --cost: ${red}; --does: ${blue}; --melk: #b9561b; --bitaxi: #2f7a55; --court: #8a7a34; --edge: ${black}; --under: transparent; --disc: ${paper}; --hers: ${blue}; --passed: ${black}; --passedRim: ${black}; --rim: ${black}; --space: ${black} !important; }
${IN} .pl { text-shadow: none; } ${IN} .pl-ways .v-case { stroke: ${paper}; opacity: .72; } ${IN} .pl-ways :is(.v-shade, .v-light) { display: none; } ${IN} .pl-ways .v-ring { stroke: ${paper}; } ${IN} .pl-ways .v-day { stroke: ${black}; } ${IN} .pl-ways .v-twig { display: none; }
${IN} .pl-ways [data-flow="been"] .v-body { fill: ${black}; stroke: ${black}; } ${IN} .pl-ways [data-flow="next"] .v-body { fill: ${blue}; stroke: ${blue}; } ${IN} .pl-ways [data-flow="open"] .v-body { fill: #6d6472; stroke: #6d6472; } ${IN} .pl-ways [data-flow="gone"] .v-body { fill: #a59a9f; stroke: #a59a9f; } ${IN} .pl-ways [data-flow="lit"] .v-body { fill: ${blue}; stroke: ${blue}; stroke-width: 3; } ${IN} .pl-ways [data-flow="later"] .v-body { fill: ${paper}; stroke: ${blue}; }
${IN} .pl-ways .lies { stroke: ${blue}; stroke-width: 2.4; stroke-dasharray: 5 6; }
${IN} .pl-head :is(h1, span) { text-shadow: var(--rim-of); color: ${black}; } ${IN} .pl-head > span { font-style: normal; font-family: var(--font-body); }
${IN} :is(.pl-hint, .pl-ends) { color: ${black}; text-shadow: var(--rim-of); }
${IN} :is(.pl-tag, .pl-told) { ${framed(FRAME)}; background: ${paper} padding-box; color: ${black}; border-radius: 0; box-shadow: none; } ${IN} .pl-tag { padding: 0 5px 2px; } ${IN} .pl-told { padding: 9px 17px; } /* the arm of what hangs there fades by itself */ ${IN} .pl-carried > span:has(> img) { mask-image: none; }
/* the names over her raised hands lay across the lamps of the city (2026-12-27) */ ${IN} .lk-end[data-won="true"] .lk-loose > b { padding: 0 4px 1px; background: ${paper}; box-shadow: 0 0 0 1.3px ${black}; text-shadow: none; } ${IN} .lk-keeps { display: inline-flex; margin-left: 12px; align-items: center; gap: 6px; vertical-align: middle; } ${IN} .lk-keeps > .hf-photo { flex: none; box-shadow: 0 0 0 1.6px ${black}; } ${IN} .lk-helps { display: flex; align-items: center; justify-content: center; gap: 7px; margin-top: 3px; font-size: .94em; line-height: 1.12; text-align: left; color: ${blue}; } ${IN} .lk-helps > .hf-photo { flex: none; box-shadow: 0 0 0 1.6px ${black}; } ${IN} .pl-calls::before { box-shadow: 0 0 0 3px ${blue}; } ${IN} .pl-face { box-shadow: 0 0 0 2px ${black}, 0 0 0 4px ${paper}; } ${IN} .pl-sought { color: ${black}; white-space: nowrap; } ${IN} .pl-stop[data-off="true"] :is(.pl-ships, .pl-sign) { opacity: .5; }
/* Who lies before the city is an old dark picture, a black box on this paper: left out until the new one is there (asked for so, 2026-12-26). */ ${IN} .lk-before { display: none; }
${IN} :is(.lk-viviston-left, .lk-viviston-says) { color: ${black}; text-shadow: var(--rim-of); } ${IN} .lk-viviston-sum i[data-good] { color: ${blue}; }

/* The title. What starts something is still one of her containers, drawn and coloured flat, its word on a bare plate; the one that is meant has a lighter plate and its word in blue. */
${IN} .hf-steel { border: 0; border-image: none; filter: none !important; background: var(--box) center / 100% 100% no-repeat; }
${[["blue", "#7ea6c4"], ["red", "#d8694d"], ["green", "#93a669"], ["rust", "#e0a14c"]].map(([name, colour]) => `${IN} .hf-steel[data-steel="${name}"] { --box: ${container(colour!, paper)}; } ${IN} .hf-start:is(.hf-go, [data-sure], [data-taken], :hover, :focus-visible) > .hf-steel[data-steel="${name}"] { --box: ${container(colour!, "#fffdf6")}; }`).join("\n")}
${IN} .hf[data-great] .hf-ways .hf-start { color: ${black}; font-size: 33px; } ${IN} .hf[data-great] .hf-ways .hf-start:is(.hf-go, [data-sure], [data-taken], :hover, :focus-visible) { color: ${blue}; } ${IN} .hf[data-great][data-form="phone"] .hf-ways .hf-start { font-size: 18px; }
${IN} .hf-name { text-shadow: none; } ${IN} .hf-hook { font-family: var(--font-body); text-shadow: var(--rim-of); } ${IN} .hf .hf-notice { color: #514a57; opacity: 1; text-shadow: var(--rim-of); } ${IN} .hf .hf-lost { color: ${black}; opacity: 1; text-shadow: var(--rim-of); } ${IN} .hf .hf-lost:is(:hover, :focus-visible) { color: ${blue}; } ${IN} .hf-lost small { opacity: 1; }
${IN} :is(.hf-stars, .hf-star, .hf-fire) { display: none; }

/* What the shell says of a thing is a slip as well. */
${IN} [role="tooltip"] { border: 7px solid transparent !important; border-image: ${FRAME} 7 / 7px / 1px stretch !important; border-radius: 0 !important; box-shadow: none !important; background: ${paper} padding-box !important; color: ${black} !important; }

/* After a fight, on a wreck field, in the drift, at a new arm: what is said of a thing is a caption over it, and lies on paper. */
${IN} :is(.hf-hold-told, .lk-new-says, .hf-told, .hf-one-says, .lk-call > header, .lk-seam > p, .lk-seam > h1)::before { content: ""; position: absolute; z-index: -1; inset: -7px -13px -9px; ${framed(FRAME)}; border-radius: 0; background: ${paper} padding-box; opacity: 1; }
${IN} :is(.hf-told, .lk-new-says, .hf-one-says, .hf-hold-told) { isolation: isolate; text-shadow: none; } ${IN} .hf-hold-told { width: fit-content; max-width: 100%; margin-inline: auto; } ${IN} .hf-hold-told:empty::before { display: none; } ${IN} :is(.lk-call > header, .lk-seam > *) { isolation: isolate; } ${IN} .lk-call > header { width: max-content; max-width: 540px; } ${IN} .hf:not([data-form="phone"]) .lk-call > header { max-width: 620px; }
/* What can be done is a slip of paper, and the one that is pointed at has a blue line. */
${IN} .hf .lk-answer { ${framed(FRAME)}; background: ${paper} padding-box; padding: 4px 11px 7px; text-shadow: none; } ${IN} .hf:not([data-form="phone"]) .lk-field-head { top: 1px; } ${IN} .hf:not([data-form="phone"]) .lk-field-head h1 { font-size: 29px; } ${IN} .hf .lk-find .lk-answer { padding: 1px 8px 4px; } ${IN} .hf[data-form="phone"] .lk-answer { padding: 0 3px 2px; } ${IN} .lk-find .hf-hands { color: ${black}; margin-bottom: 1px; }
${IN} .hf .lk-answer:is(:hover, :focus-visible):not(:disabled) { border-image-source: ${FRAME_BLUE}; } ${IN} .hf .lk-answer:is(:hover, :focus-visible):not(:disabled) > b { color: ${blue}; text-decoration: none; } ${IN} .hf .lk-answer:disabled { color: #5f5765; }
/* A list of hers is a sheet out of a book, and what is pointed at is said on a slip under it. */
${IN} .lk-list { background: ${paper}; box-shadow: 0 0 0 1.8px ${black}; mask-image: none; } ${IN} .lk-list + .lk-more, ${IN} .hf .lk-more { color: ${blue}; } ${IN} .hf[data-form="phone"] .lk-more[data-on="true"] { background: ${paper}; box-shadow: 0 -1.6px 0 ${black}; } ${IN} .hf .lk-more.lk-back.lk-back { background: ${paper}; box-shadow: 0 1.6px 0 ${black}; font-weight: 700; } ${IN} .lk-foot > div { ${framed(FRAME)}; background: ${paper} padding-box; padding: 2px 9px 5px; text-shadow: none; }
/* Where something can go is ruled round, and where it is held to it is ruled once more. */
${IN} .hf-goes > i { mix-blend-mode: normal; background: none !important; border: 2.4px dashed ${blue}; box-sizing: border-box; } ${IN} .hf-goes[data-hot] > i { border-style: solid; border-width: 4px; } ${IN} .hf-goes > b { background: ${paper} !important; box-shadow: 0 0 0 1.6px ${black}; border-radius: 0; text-shadow: none; } ${IN} .hf-goes[data-hot] > b { box-shadow: 0 0 0 2.6px ${blue}; color: ${blue}; }
${IN} :is(.hf-hold-seen[data-lit], .hf-thing[data-lifted="true"] .hf-lying > :is(.hf-organ, .hf-find)) { filter: drop-shadow(2px 0 ${blue}) drop-shadow(-2px 0 ${blue}) drop-shadow(0 2px ${blue}) drop-shadow(0 -2px ${blue}); }
${IN} .hf-bud { background: #d98f7e; box-shadow: 0 0 0 1.4px ${black}; } ${IN} .hf-bud[data-family="taken"] { background: #8f8590; }
/* A day is a light of the city. */ ${IN} .lk-days > i { background: #f0bd3e; box-shadow: 0 0 0 1.3px ${black}; } ${IN} [data-is="done"] .lk-days > i { background: ${paper}; }
/* Broken ships far off are pale, and close by they are what they are; the dust is a wash. */
${IN} .hf-hulks[data-far="far"] { opacity: .4; } ${IN} .hf-hulks[data-far="far"] > img { filter: contrast(.5) brightness(1.7); } ${IN} .hf-hulks[data-far="mid"] > img { filter: contrast(.62) brightness(1.4); } ${IN} .hf-hulks[data-far="near"] > img { filter: contrast(.6) brightness(1.5); } ${IN} .hf-field::before { display: none; }
${IN} .lk-dust { opacity: .42; filter: brightness(1.35) saturate(.7); } ${IN} .lk-dust[data-front] { opacity: .85; filter: brightness(1.3) saturate(.6); } /* drawn flat, with its own clear tones (style-a/drift.py) */ ${IN}[data-hand="a"] .lk-dust.lk-dust { opacity: 1; filter: none; } /* a wreck that stands in a bay stands before the cloth of the bay and not in a black box (seen 2026-12-26) */ ${IN} .hf-stowed-room { background: none; } ${IN} .hf-stowed-room > span { filter: none; }
${IN} .hf-hold > .lk-cross { background: ${paper}; } ${IN} .lk-seam { text-shadow: none; }

/* A card is a slip of paper with one ruled line, whoever its part comes from. */
${IN} .hf-hide .fill.fill.fill { fill: ${paper}; } ${IN} .hf-hide .rim.rim.rim { stroke: ${black}; stroke-width: 2; } ${IN} .hf-hide[data-family="taken"] .rim.rim.rim { stroke-width: 2.6; }
/* On a phone the number of a hand stands right under its words. */
${IN} .hf[data-form="phone"] :is(.hf-hold-told, .lk-new-says, .lk-call > header)::before { inset: -3px -7px -7px; }
/* The crossing from one act into the next is an old dark painting: paler, until it is painted anew. */
${IN} .lk-cross { background: ${paper}; } ${IN} .lk-cross :is(.lk-plain img, .lk-piece > canvas) { filter: brightness(1.7) contrast(.58) saturate(.8); }

/* What lies open over a page lies on its own sky. */
${IN} .hf-opens { background: ${paper}; } ${IN} .hf-opens .hf-water.hf-water, ${IN} .hf-opened .hf-water.hf-water { background: ${paper} center / cover no-repeat !important; background-image: ${SKY[0]} !important; } ${IN} :is(.hf-opens, .hf-opened) .hf-water.hf-water > * { display: none !important; }
/* The shell's own small boxes: ruled, and square. */
${IN} [data-region^="drawer-"]:not([data-spread]) button { border-radius: 0 !important; border: 1.6px solid ${black} !important; } ${IN} [data-region^="drawer-"]:not([data-spread]) :is([aria-pressed="true"], [data-selected="true"], [aria-checked="true"]) { box-shadow: inset 0 0 0 2px ${blue} !important; color: ${blue} !important; border-color: ${blue} !important; } ${IN} input[type="range"] { accent-color: ${blue}; }

/* What somebody calls for is told in a caption that ends above the first answer. */
${IN} .lk-call > header::before { inset: -5px -13px -7px; } ${IN} .hf:not([data-form="phone"]) .lk-call > header > h1 { font-size: 40px; margin-bottom: 6px; } ${IN} .hf:not([data-form="phone"]) .lk-call > header > p { font-size: 19.5px; line-height: 1.26; }

/* The wiki is a book printed on the same paper: black words, blue for numbers and for what one has open, red where it was red. */
${IN} :is(.hb, .hb-tip) { ${Object.entries({ stock: paper, "game-ink": black, "game-chalk": "#efe0c2", "game-deep": paper, "game-abyss": black, "game-wine": blue, "game-teal": blue, "game-steel": "#514a57", "game-faded": "#514a57", rule: "#8f8590", theirs: black, map: "#f3e6cb", "map-near": "#e9dabb", "map-at": paper, lies: "none", disc: paper, rim: black, red, redShade: "#6d1a11", slate: "#514a57", slateShade: black }).map(([name, is]) => `--${name}: ${is} !important;`).join(" ")} color: ${black}; background-color: ${paper}; }
${IN} .hb .hb-top { background: ${paper}; border-bottom: 1.8px solid ${black}; } ${IN} .hb .hb-top nav button[aria-pressed="true"] { color: ${blue}; box-shadow: inset 0 -3px 0 ${blue}; } ${IN} .hb .hb-top input { background: #fffaf0; box-shadow: inset 0 0 0 1.6px ${black}; border-radius: 0; color: ${black}; }
${IN} .hb :is(.hb-press, .hb-views button, .hb-sift button, .hb-edit select, .hb-sift select, .hb-kinds button, .hb-way ol button, .hb-edit .hb-step) { background: ${paper}; box-shadow: inset 0 0 0 1.4px ${black}; border-radius: 0; color: ${black}; } ${IN} .hb :is(.hb-views button, .hb-sift button, .hb-kinds button, .hb-way ol button)[aria-pressed="true"] { box-shadow: inset 0 0 0 2.4px ${blue}; color: ${blue}; background: #fffaf0; }
${IN} .hb :is(.hb-chance > i > i, .hb-far i) { background: ${blue}; border-radius: 0; } ${IN} .hb-tip { ${framed(FRAME)}; background: ${paper} padding-box; border-radius: 0; box-shadow: none; }

/* At the end the strip has nothing to say and only its buttons: there is no paper, for the words of the end begin where it was. */
/* Words that stand over a picture lie on paper: they lay on the roofs of the city, and on whatever a sky had there (2026-12-27). */ ${IN} :is(.lk-road, .hf-nobody) > p { ${framed(FRAME)}; background: ${paper} padding-box; color: ${black}; opacity: 1; text-shadow: none; padding: 0 5px 1px; } ${IN} .hf-nobody > p { margin: 0 0 -8px; } /* a phone has no room for that frame: there it is a line */ ${IN} .hf[data-form="phone"] :is(.lk-road, .hf-nobody) > p { border: 0; box-shadow: 0 0 0 1.4px ${black}; margin: 0; padding: 0 6px 1px; line-height: 1.15; }
${IN} .hf:has(.lk-end) .hf-bar { background: none; } ${IN} .hf:has(.lk-end) .hf-bar::after { display: none; }

/* No light of the city or of a planet is laid over her. */ ${IN} :is(.lk-shine, .lk-sheds, .lk-shines) { display: none; }
/* The highest of what she can do at rest ran into the strip. */ ${IN} .lk-rise [data-deed] > .hf-hold-told { translate: 0 13px; } ${IN} .hf[data-form="phone"] .lk-rise [data-deed] > .hf-hold-told { translate: 0 0; }
/* The one signal that has no page of its own has its words and its answers on slips as all others do. */ ${IN} .hf .hf-answer { ${framed(FRAME)}; background: ${paper} padding-box; border-radius: 0; box-shadow: none; text-shadow: none; padding: 4px 13px 8px; } ${IN} .hf .hf-answer:is(:hover, :focus-visible):not(:disabled) { border-image-source: ${FRAME_BLUE}; } ${IN} .hf .hf-answer:is(:hover, :focus-visible):not(:disabled) > b { color: ${blue}; } ${IN} .hf .hf-story { text-shadow: none; }
${IN} .hf-story > header { ${framed(FRAME)}; background: ${paper} padding-box; padding: 2px 13px 9px; } ${IN} .hf-story > header > p { margin-top: 2px; } /* All of it is on the page in the smallest window (reported 2026-12-26: what the third answer gives lay under the edge). */ ${IN} .hf[data-form="phone"] .hf-story { top: 5px; bottom: 4px; width: 47%; justify-content: flex-start; } ${IN} .hf[data-form="phone"] .hf-story > header { padding: 0 8px 3px; } ${IN} .hf[data-form="phone"] .hf-story > header > p { font-size: 12.5px; line-height: 1.2; margin-top: 0; } ${IN} .hf[data-form="phone"] .hf-choices { padding-top: 5px; gap: 4px; } ${IN} .hf[data-form="phone"] .hf-story .hf-why { font-size: 11.5px; line-height: 1.1; margin: 1px 0 0; } ${IN} .hf[data-form="phone"] .hf-answer { padding: 0 6px 2px; gap: 0; font-size: 11.5px; line-height: 1.16; } ${IN} .hf[data-form="phone"] .hf-answer > b { font-size: 13.5px; }
/* One line round an answer, and no second one in it: "Nobody comes aboard" looked chosen already (reported 2026-12-26). */ ${IN} .hf.hf .hf-choice > .hf-plain.hf-plain { box-shadow: none; }
/* What the row of containers is, hung from it. */ ${IN} .pl-cargo { position: absolute; z-index: 6; margin: 0; ${framed(FRAME)}; background: ${paper} padding-box; color: ${black}; padding: 1px 10px 3px; font: 400 18px/1.2 var(--font-body); white-space: nowrap; pointer-events: none; } ${IN} .pl-cargo::before { content: ""; position: absolute; left: 14px; bottom: 100%; width: 1.6px; height: var(--up, 12px); background: ${black}; } ${IN} .hf[data-form="phone"] .pl-cargo { font-size: 13px; padding: 0 7px 2px; }
/* Where she lies with her engines over the foot of the page Undo is under the words at the top. */ ${IN} .hf.hf:not([data-form="phone"])[data-page="arm"] .hf-undo.hf-undo { bottom: auto; top: var(--under, 128px); left: var(--beside, 14px); } /* On a phone it is beside them: it lay on the edge of the first arm (found by a player, 2026-12-26). */ ${IN} .hf.hf[data-form="phone"][data-page="arm"] .hf-undo.hf-undo { bottom: auto; top: calc(var(--bar) + 1px); left: 6px; }
/* What was left behind is told on a slip of paper, and on a phone's list pages beside the list. */ ${IN} .hf-says { isolation: isolate; font-family: var(--font-body); font-style: normal; } ${IN} .hf-says::before { content: ""; position: absolute; z-index: -1; inset: -7px -13px -9px; ${framed(FRAME)}; background: ${paper} padding-box; } ${IN} .hf[data-form="phone"]:has(.lk-list) .hf-says { left: 66%; bottom: 124px; max-width: 24%; }
/* Clear of her engines. */ ${IN} .hf[data-form="phone"] .lk-field-head { width: 82px; }
/* The page that waits for a fight. */ ${IN} [data-loading-page] { background: ${paper} !important; color: ${black} !important; font-weight: 400 !important; } ${IN} [data-loading] i { background: ${blue} !important; }
/* The way between two acts, painted whole: its calm corner is the upper right, so that stays in every window. */ .lk-whole { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 100% 30%; } ${IN}:has(.lk-whole) :is(.hf-her, .lk-cross-hands) { opacity: 0 !important; }
/* What the tutorial asks, on a slip as everything that is said; its sentences in the hand, for they are read. */ ${IN} .hf-ask { ${framed(FRAME)}; border-radius: 0; background: ${paper} padding-box; box-shadow: none; } ${IN} .hf-ask p { font: 400 20px/1.25 var(--font-body); } ${IN} .hf-ask h2 { font: 400 25px/1.15 var(--font-display); } ${IN} .hf-ask button { ${framed(FRAME)}; border-radius: 0; background: ${paper} padding-box; color: ${black}; font: 400 18px/1 var(--font-display); box-shadow: none; } ${IN} .hf-ask button[data-is="on"] { ${framed(FRAME_BLUE)}; color: ${blue}; } ${IN} .hf-ask[data-form="phone"] p { font-size: 16.5px; } ${IN} .hf-ask[data-form="phone"] h2 { font-size: 20px; } ${IN} .hf-ask[data-form="phone"] button { font-size: 16px; }
/* On the desk too the heading of a wreck field stands over Undo: the slips of parts that were made better reach up to the strip. */ ${IN} .hf:not([data-form="phone"]) .lk-field-head { left: 54px; top: auto; bottom: 80px; width: 128px; display: block; } ${IN} .hf:not([data-form="phone"]) .lk-field-head h1 { font-size: 25px; line-height: 1; margin-bottom: 5px; } ${IN} .hf:not([data-form="phone"]) .lk-field-head :is(.hf-swap, em) { font-size: 16.5px; line-height: 1.18; }
/* On a phone the slips of a wreck field have no room for what a people's word means: the word tells it when it is held. */ ${IN} .hf[data-form="phone"][data-made="field"] .hf-remind { display: none; }
/* Small ships of the Court stand in the third sky, behind the words of a dock: there these lie on paper. */ :root[data-dress="ink"]:has(#hf-under .hf-water[data-act="3"]) .hf[data-page="port"]:not([data-form="phone"]) :is(.lk-says, .lk-name) { background: ${paper}; box-shadow: 0 0 0 5px ${paper}; }
/* The longest name of a signal keeps in its slip. */ ${IN} .hf[data-form="phone"] .lk-call > header > h1 { font-size: 20.5px; letter-spacing: -.01em; }
/* Whoever has not read the intro sees her shut on the title, with no arm and no container, from the first paint on (title.tsx). */ ${IN}:not([data-early-knows~="comic"]) .hf-first:not([data-of="shut"]), ${IN}[data-early-knows~="comic"] .hf-first[data-of="shut"] { display: none !important; }
/* All of a wreck that is stowed is seen in its cubicle, in its own colours. */ ${IN} .hf-stowed-room { background: none; } ${IN} .hf-stowed-room > span { filter: none; }
`;
export const INK_SHEET: string | null = inked ? byMouse(SHEET) : null;
