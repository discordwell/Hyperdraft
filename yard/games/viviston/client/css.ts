// How the pages are laid out and drawn. Colours and typefaces come from `theme.ts` alone, by their variables.
// There is the sky, and on it bone-coloured type and thin lines. Whatever can be chosen is a pane: a sheet of dark glass
// with a lit upper edge, rose where it is ours and cold where it was theirs. The one main press is solid bone.

const T = (ink: string, share: number): string => `color-mix(in srgb, var(--game-${ink}) ${share}%, transparent)`;

/** Something to press: a dark sheet with an edge the light finds, and both brighter when it is pointed at. */
const PANE = `background: linear-gradient(168deg, rgb(27 33 43 / .9), rgb(10 13 19 / .9) 46%); border: 1px solid ${T("bone", 17)}; border-top-color: ${T("bone", 46)}; box-shadow: 0 10px 30px rgb(0 0 0 / .42);`;
const PANE_HOT = `background: linear-gradient(168deg, rgb(50 60 75 / .92), rgb(24 30 40 / .92) 56%); border-color: ${T("bone", 52)};`;

export const CSS = `
#hf-under, #hf-under > div { position: fixed; inset: 0; overflow: hidden; pointer-events: none; }
#hf-under { background: var(--game-night); }

/* The sky. Its light falls from the upper left; under what is written it is night. */
.hf-sky { position: absolute; inset: -1.5%; background: center / cover; animation: hf-far 240s ease-in-out infinite alternate; } @keyframes hf-far { from { transform: translateX(-.7%); } to { transform: translateX(.7%); } }
.hf-place, .hf-place > * { position: absolute; inset: 0; } .hf-place { animation: hf-comes .8s; } .hf-place > svg { width: 100%; height: 100%; } @keyframes hf-comes { from { opacity: 0; } }
/* The planet fills the right of the second sky: it is brought near enough that only its edge is left there, clear of the words. */
.hf-sky[data-of="act2"] { transform-origin: 0 38%; animation: none; transform: scale(1.3); }
.hf-shade { background: linear-gradient(180deg, transparent 27%, ${T("night", 80)} 46%, ${T("night", 88)}); }
[data-place="port"] .hf-shade { background: linear-gradient(180deg, transparent 12%, ${T("night", 76)} 34%, ${T("night", 86)}); }
[data-place="title"] .hf-shade { background: linear-gradient(180deg, transparent 66%, ${T("night", 70)}); }
[data-place="signal"] .hf-shade, [data-place="seam"] .hf-shade { background: linear-gradient(180deg, transparent 12%, ${T("night", 78)} 44%, ${T("night", 86)}); }
:is([data-place="quiet"], [data-place="graveyard"], [data-place="her"]) .hf-sky { opacity: .55; }
[data-place="dark"] .hf-sky { filter: brightness(.7); }
/* The two of her stand on clear night at the end, whatever lies behind them. */
:is([data-place="end"], [data-place="arrived"], [data-place="dark"]) .hf-shade { background: radial-gradient(38% 52% at 74% 38%, ${T("night", 88)} 45%, transparent), linear-gradient(180deg, transparent 12%, ${T("night", 78)} 44%, ${T("night", 86)}); }
.hf-place .star { fill: #dfe6ea; } .hf-place .hulk { filter: brightness(.4) saturate(.45); } .hf-place .call { fill: var(--game-chalk); animation: hf-call 4s steps(1) infinite; } .hf-place .call.halo { fill: url(#hf-halo); } @keyframes hf-call { 0%, 12%, 24%, 60% { opacity: .2; } 6%, 18%, 30% { opacity: 1; } }

.hf { position: absolute; inset: 0 auto auto 0; font-family: var(--font-body); font-size: 15px; line-height: 1.34; color: var(--game-bone); user-select: none; -webkit-user-select: none; }
.hf h1, .hf h2, .hf h3 { margin: 0; font-family: var(--font-display); font-weight: 600; text-transform: none; letter-spacing: 0; line-height: 1.08; }
.hf p { margin: 0; }
.hf small { font-size: .84em; }
.hf em { font-style: normal; }
.hf b { font-weight: 600; }
.hf button { font-family: var(--font-body); font-weight: 600; text-transform: none; letter-spacing: 0; color: inherit; background: none; border: none; padding: 0; margin: 0; border-radius: 0; box-shadow: none; min-width: 0; min-height: 0; line-height: 1.15; }
.hf button:not(:disabled) { cursor: pointer; }
.hf button:hover:not(:disabled) { outline: none; }
.hf button:focus-visible { outline: 2px solid var(--game-heat); outline-offset: 4px; }
.hf button:disabled { opacity: 1; }
.hf svg { display: block; flex: none; }
.hf-good { color: var(--game-gain); }
.hf-bad { color: var(--game-cost); }

/* The bar. */
.hf-bar { position: absolute; z-index: 5; inset: 0 0 auto 0; display: flex; align-items: center; gap: 22px; padding: 0 18px; background: linear-gradient(180deg, ${T("night", 92)}, ${T("night", 70)}); border-bottom: 1px solid ${T("bone", 12)}; }
.hf-bar[data-tight="true"] { gap: 15px; } .hf-bar[data-tight="true"] .hf-blood { width: 164px; } .hf-bar[data-tight="true"] .hf-open + .hf-open { margin-left: -9px; }
.hf-bar b { font-size: 21px; }
.hf-bar small { color: var(--game-ash); }
.hf-bar > span { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; }
.hf-turns i { font-style: normal; color: var(--game-ash); margin: 0 4px; font-size: .8em; }
.hf-turns u { text-decoration: none; }
.hf-turns[data-turns="good"] u { color: var(--game-gain); }
.hf-turns[data-turns="bad"] u { color: var(--game-cost); } .hf-blood .hf-turns[data-turns="bad"] u, .hf-blood[data-low="true"] b { color: var(--game-hurt); }
.hf-blood .hf-mark { color: var(--game-blood); }
.hf-vessel { position: relative; display: block; height: 5px; overflow: hidden; background: ${T("bone", 16)}; }
/* The vessel gives way to what her blood becomes: nothing after it moves. */
.hf-blood { width: 210px; } .hf-blood .hf-vessel { flex: 1 1 0; min-width: 14px; }
.hf-vessel > i { position: absolute; inset: 0 auto 0 0; background: var(--game-blood); transition: width .35s; }
.hf-vessel > i[data-to="good"] { background: var(--game-gain); animation: hf-breathe 1s infinite alternate; }
.hf-vessel > i[data-to="bad"] { background: var(--game-hurt); animation: hf-breathe 1s infinite alternate; }
@keyframes hf-breathe { from { opacity: .5; } to { opacity: 1; } }
.hf-racks { gap: 3px !important; }
.hf-racks .hf-turns { margin-left: 6px; } .hf-bar[data-wide="true"] .hf-racks > .hf-turns { min-width: 60px; } .hf-bar[data-wide="true"] .hf-day > .hf-turns { min-width: 66px; }
/* A rack: a place between two ribs. Ours grows in it as a bud, theirs sits in it as a cut stone. */
.hf-rack { position: relative; width: 24px; height: 20px; display: grid; place-items: center; box-sizing: border-box; border: 1px solid ${T("bone", 26)}; border-top-color: transparent; }
.hf-bud { width: 10px; height: 10px; border-radius: 50%; background: radial-gradient(circle at 34% 28%, #fbe3da, var(--game-rose) 50%, #8b4256); }
.hf-bud[data-family="taken"] { width: 9px; height: 9px; border-radius: 0; transform: rotate(45deg); background: linear-gradient(135deg, #dbe6ee, var(--game-sheen) 42%, #4a5765); }
.hf-rack:is([data-change="take"], [data-change="more"], [data-change="free"]) { border-color: var(--game-gain); } .hf-rack[data-change="take"] .hf-bud { animation: hf-breathe .7s infinite alternate; } .hf-rack:is([data-change="more"], [data-change="lost"]) { animation: hf-breathe .7s infinite alternate; } .hf-rack[data-change="free"] .hf-bud { opacity: .3; }
.hf-rack:is([data-change="lost"], [data-change="overboard"]) { border-color: var(--game-cost); } .hf-rack[data-change="overboard"] > :is(.hf-box, .hf-bud) { position: absolute; animation: hf-overboard 1.1s infinite; }
@keyframes hf-overboard { from { transform: none; opacity: 1; } 70%, to { transform: translate(12px, -16px) rotate(24deg); opacity: 0; } }
.hf-rack[data-change="goes"] .hf-box { opacity: .35; outline: 2px solid var(--game-cost); }
.hf-rack[data-change="comes"] .hf-box { animation: hf-breathe .7s infinite alternate; }
.hf-windows { display: grid; grid-template-columns: repeat(10, 6px) 7px; gap: 2.5px 3px; }
.hf-windows > b { width: 0; height: 0; border-left: 5.5px solid currentColor; border-top: 3.2px solid transparent; border-bottom: 3.2px solid transparent; opacity: .4; margin-left: 1px; } .hf-windows > b[data-mark="none"] { visibility: hidden; } .hf-windows > b[data-mark="past"] { color: var(--game-hurt); opacity: 1; } .hf-windows > b[data-mark="next"] { color: var(--game-hurt); animation: hf-breathe .5s infinite alternate; }
.hf-harder { font-weight: 600; color: var(--game-hurt); margin-left: 24px; } .hf[data-form="phone"] .hf-harder { margin-left: 8px; } .hf-harder[data-turns="true"] { animation: hf-breathe .5s infinite alternate; }
.hf-windows i { height: 6.5px; background: ${T("bone", 13)}; }
.hf-windows i[data-lit="true"] { background: var(--game-city); box-shadow: 0 0 5px ${T("city", 50)}; }
.hf-windows i[data-goes="true"] { background: var(--game-hurt); animation: hf-breathe .5s infinite alternate; }
.hf-day { font-size: 16px; }
.hf-bar > * { flex: none; } .hf-bar > .hf-crew { flex: 1 1 0; min-width: 0; justify-content: flex-end; gap: 0 !important; }
.hf-aboard { position: relative; flex: none; } .hf-more { display: grid; place-items: center; border-radius: 50%; font-size: 15px; font-weight: 600; background: var(--game-panel); box-shadow: inset 0 0 0 1px ${T("bone", 40)}; }
.hf-aboard > b { position: absolute; right: -2px; bottom: -4px; font-size: 13px; line-height: 1.2; padding: 0 5px; background: var(--game-bone); color: var(--game-ink); }
.hf-open { display: inline-flex !important; align-items: center; gap: 7px; height: 38px; min-width: 38px !important; justify-content: center; }
.hf-open b { font-size: 17px; }
.hf-open:hover, .hf-open[data-selected="true"] { color: var(--game-heat); }
.hf-bar .hf-open + .hf-open { margin-left: -14px; }

/* The page: what it is, in the upper left of the sky; and the line that moves it on. */
.hf-main { position: absolute; inset: var(--bar) 0 0 0; }
.hf-head { position: absolute; left: 52px; top: 22px; width: 23%; pointer-events: none; text-wrap: balance; }
/* She comes near when a part of her is pointed at, and must not lie under these words. */
.hf[data-form="desk"] .hf-head::before { content: ""; position: absolute; z-index: -1; left: -52px; top: -22px; width: 160%; height: calc(var(--rest) - var(--bar)); background: linear-gradient(90deg, ${T("night", 96)} 58%, transparent); mask-image: linear-gradient(#000 70%, transparent); }
.hf-head h1 { font-size: 38px; }
.hf-do { display: block; margin-bottom: 5px; color: var(--game-bone); }
.hf-head p { font-size: 17px; margin-top: 10px; color: var(--game-ash); } .hf-promised { display: block; margin-top: 4px; color: var(--game-gain); }
.hf-foot { position: absolute; z-index: 4; left: 0; right: 0; bottom: 20px; display: flex; justify-content: center; align-items: center; gap: 14px; pointer-events: none; }
.hf-foot > * { pointer-events: auto; }
/* Where a part pointed at shows its two ways along the foot, the page's own button stands at the right of them, always. */
.hf:not([data-form="phone"]):is([data-page="parts"], [data-page="further"], [data-page="port"], [data-page="quiet"], [data-page="graveyard"], [data-page="wrecks"]) .hf-foot { left: auto; right: 34px; }
/* The two answers stay where they are when the next one steps up. */
.hf[data-page="lifeboat"] .hf-foot button { min-width: 244px; }
.hf .hf-go, .hf .hf-plain, .hf .hf-undo { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 46px; padding: 4px 24px; font-size: 18px; border-radius: 2px; border: 1px solid transparent; transition: background .12s, border-color .12s; }
.hf .hf-go { color: var(--game-ink); background: var(--game-bone); border-color: var(--game-bone); box-shadow: 0 6px 24px rgb(0 0 0 / .55); }
.hf .hf-go:hover:not(:disabled) { background: #fff; border-color: #fff; }
.hf-dims { display: grid; line-height: 1.12; } .hf-dims small { font-family: var(--font-body); font-weight: 400; font-size: .68em; }
.hf .hf-plain { background: ${T("panel", 88)}; border-color: ${T("bone", 42)}; }
.hf .hf-plain:hover:not(:disabled) { background: var(--game-raised); border-color: var(--game-bone); }
.hf .hf-hurts { color: var(--game-hurt); border-color: ${T("hurt", 60)}; }
.hf .hf-undo { position: absolute; z-index: 6; left: 38px; bottom: 20px; display: grid; grid-template-columns: 18px 1fr; justify-content: start; justify-items: start; gap: 0 9px; padding: 4px 14px; }
.hf .hf-undo:hover:not(:disabled) { background: var(--game-raised); }
.hf .hf-undo:disabled { color: var(--game-ash); }
.hf-undo small { grid-column: 1 / 3; font-weight: 400; font-size: 13.5px; line-height: 1.2; max-width: 7.4em; text-align: left; }
.hf button:disabled.hf-go, .hf button:disabled.hf-plain { background: none; color: var(--game-ash); border-color: ${T("bone", 18)}; box-shadow: none; }
.hf-why { display: block; text-align: center; color: var(--game-cost); margin-top: 4px; }

/* What is chosen from. */
.hf-choice { display: inline-block; position: relative; }
.hf-take { display: block; }
.hf-row { display: flex; justify-content: center; align-items: flex-start; }
.hf-offer, .hf-wrecks, .hf-many, .hf-graves, .hf-port, .hf-signal { position: absolute; top: calc(var(--rest) - var(--bar)); }
.hf-says { position: absolute; z-index: 4; left: 232px; bottom: 26px; max-width: 24%; font-family: var(--font-display); font-style: italic; font-size: 18px; line-height: 1.25; color: var(--game-bone); pointer-events: none; }
.hf[data-page="chart"] .hf-says { display: none; }
/* Two answers stand in the middle of the foot here: her line ends before them. */
.hf[data-page="lifeboat"] .hf-says { max-width: calc(50% - 518px); font-size: 16.5px; }
.hf-offer { left: 0; right: 0; gap: 22px; }
.hf-many { left: 0; right: 0; padding: 0 46px; display: flex; flex-wrap: wrap; justify-content: center; align-content: flex-start; }
.hf-tag { display: block; text-align: left; font-size: 17px; margin-bottom: 8px; }
.hf-room { position: absolute; left: 0; right: 0; top: calc(var(--rest) - var(--bar)); display: flex; justify-content: center; align-items: flex-start; gap: 54px; } .hf-racked { display: grid; }
.hf-take.hf-bay { width: 100%; height: 100%; display: grid; place-items: center; background: ${T("night", 38)}; border: 1px solid ${T("bone", 13)}; border-top-color: ${T("bone", 46)}; } .hf-take.hf-bay:hover { ${PANE_HOT} }
.hf[data-form="phone"] .hf-room { gap: 14px; }
.hf-fork { align-items: flex-end; } .hf-now { opacity: .85; }
.hf-tendon { position: absolute; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.hf-tendon .shade { fill: rgb(0 0 0 / .6); transform: translate(2px, 3px); filter: blur(3px); }
.hf-tendon .cord { fill: #c98a8a; stroke: #6d3347; stroke-width: 1; }

/* A part: a pane with its picture large on it. */
.hf-card { position: relative; display: block; box-sizing: border-box; overflow: hidden; text-align: left; font-family: var(--font-body); font-weight: 400; line-height: 1.26; color: var(--game-bone); background: ${T("night", 38)}; border: 1px solid ${T("bone", 13)}; transition: background .14s, border-color .14s; }
.hf-card:is([data-family="grown"], [data-family="start"]) { border-top-color: var(--game-rose); } .hf-card[data-family="taken"] { border-top-color: var(--game-cold); }
:is(.hf-take, .hf-slip, .hf-thing button):hover:not(:disabled) .hf-card, .hf-tile-at:hover .hf-card { ${PANE_HOT} } .hf-take:hover:not(:disabled) .hf-card[data-family="grown"] { border-top-color: var(--game-rose); } .hf-take:hover:not(:disabled) .hf-card[data-family="taken"] { border-top-color: var(--game-cold); }
.hf-take:disabled .hf-card { opacity: .5; }
.hf-organ { position: absolute; left: 0; top: 0; box-sizing: border-box; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); pointer-events: none; } .hf-organ > img { width: 100%; height: 100%; object-fit: contain; transition: transform .3s; } .hf-take:hover:not(:disabled) .hf-organ > img { transform: scale(1.04); }
/* The same part shows both its ways: in our own flesh the blood glows through it, in metal it has gone cold. */
.hf-organ[data-way="own"] > img { filter: saturate(1.25) drop-shadow(0 0 9px rgb(226 96 112 / .62)); } .hf-organ[data-way="metal"] > img { filter: grayscale(.62) brightness(1.08) contrast(1.06) drop-shadow(0 0 9px rgb(150 196 222 / .62)); }
/* A picture on its own ground, until it is painted anew: its edge fades. */
.hf-organ[data-ground="true"] > img { object-fit: cover; filter: brightness(.86); mask-image: radial-gradient(closest-side, #000 60%, transparent 99%); }
.hf-grip-of { position: absolute; z-index: 1; left: .3em; top: .2em; display: flex; align-items: flex-start; gap: .12em; line-height: 1; } .hf-grip-of b { font-weight: 600; text-shadow: 0 0 .16em var(--game-night), 0 0 .3em var(--game-night); } .hf-grip-of > span { display: flex; margin-top: .14em; } .hf-grip-of[data-changed="true"] { color: var(--game-gain); }
.hf-grip-of > small { font-size: max(12.5px, .3em); margin: .3em 0 0 .2em; color: var(--game-bone); text-shadow: 0 0 4px var(--game-night), 0 0 4px var(--game-night); }
.hf-card-name > i { display: block; font-size: .8em; font-weight: 400; color: var(--game-ash); } .hf-times { font-family: var(--font-body); font-size: .84em; color: var(--game-ash); white-space: nowrap; }
.hf-kin { display: flex; align-items: center; gap: 8px; font-size: max(12px, .82em); line-height: 1.2; color: var(--game-rose); } .hf-card[data-family="taken"] .hf-kin { color: var(--game-cold); }
.hf-wide > .hf-kin { position: absolute; left: .9em; bottom: .6em; }
.hf-further { position: absolute !important; z-index: 30; bottom: 12px; pointer-events: none; font-size: 15px; background: rgb(12 16 23 / .97); animation: hf-in .16s; } .hf-further .hf-words { left: 62px; right: 18px; top: 7px; bottom: 7px; justify-content: center; } .hf-further .hf-words > b { font-size: 17px; } .hf-further .hf-words > b > small { font: 400 14px var(--font-body, inherit); opacity: .72; } .hf-further .hf-grip-of { left: 18px; top: 26px; }
.hf:has(.hf-further) .hf-says { visibility: hidden; }
.hf-swap { display: inline-flex; align-items: center; gap: 10px; pointer-events: auto; } .hf-swap[data-overboard="true"] { color: var(--game-cost); } .hf-swap .hf-rack { flex: none; } .hf-swap[data-overboard="true"] .hf-box { animation: hf-tip 1.6s ease-in-out infinite; } @keyframes hf-tip { 0%, 55%, 100% { transform: none; } 78% { transform: translate(3px, -5px) rotate(13deg); } }
.hf-lines { display: flex; flex-direction: column; gap: .3em; } .hf-lines > [data-asks] { color: var(--game-cost); }
/* Somebody's face, small. */
.hf-photo { position: relative; display: block; flex: none; overflow: hidden; border-radius: 50%; background-color: #161c24; box-shadow: inset 0 0 0 1px ${T("bone", 30)}; } .hf-photo-back { display: grid; place-items: center; text-align: center; } .hf-photo-back b { max-width: 80%; font: 600 1em/1.15 var(--font-display); color: var(--game-ash); }
/* Two halves of one ship, out of line with each other. */
.hf-wreck-of { position: relative; display: block; } .hf-wreck-of > * { position: absolute; inset: 0; } .hf-wreck-of > :first-child { clip-path: polygon(0 0, 47% 0, 41% 38%, 52% 61%, 44% 100%, 0 100%); transform: translate(-3%, 5%) rotate(var(--turn)); } .hf-wreck-of > :last-child { clip-path: polygon(47% 0, 100% 0, 100% 100%, 44% 100%, 52% 61%, 41% 38%); transform: translate(5%, -4%) rotate(calc(var(--turn) * -.7)); }
.hf-organ > .hf-piece { width: 100%; height: 100%; padding: 9%; box-sizing: border-box; }
.hf-hands { display: inline-flex; align-items: center; gap: 1px; } .hf-hands b { line-height: 1; }
.hf-way { position: absolute; right: 6%; top: 5%; color: var(--game-rose); } .hf-way[data-way="metal"] { color: var(--game-cold); }
.hf-words { position: absolute; left: 6.5%; right: 5%; bottom: 5%; display: flex; flex-direction: column; gap: .28em; overflow: hidden; }
.hf-words > b { font-family: var(--font-display); font-weight: 600; font-size: 1.3em; line-height: 1.06; }
.hf-words em { font-weight: 600; color: var(--game-gain); }
.hf-grain { display: flex; gap: 3px; } .hf-grain > i { width: 5px; height: 5px; transform: rotate(45deg); background: ${T("bone", 46)}; }
.hf-grain[data-rarity="uncommon"] > i { background: var(--game-gain); } .hf-grain[data-rarity="rare"] > i { background: var(--game-city); }
.hf-tile .hf-words { left: 5%; right: 5%; } .hf-tile .hf-words > b { font-size: 1em; text-align: center; }
.hf-tile-at { display: inline-block; }
.hf-wide .hf-words { left: 40%; right: 4%; top: 5%; bottom: 5%; justify-content: center; }
/* A part with a page's room for itself: nothing behind it but the sky. */
.hf-bare { position: relative; box-sizing: border-box; display: grid; grid-template: minmax(0, 1fr) auto / auto minmax(0, 1fr); gap: 10px 16px; padding: 14px 20px 18px; text-align: left; font-family: var(--font-body); font-weight: 400; line-height: 1.3; color: var(--game-bone); border: 1px solid ${T("bone", 13)}; border-top-color: var(--game-rose); transition: background .16s, border-color .16s; } .hf-bare[data-family="taken"] { border-top-color: var(--game-cold); }
.hf-bare > .hf-organ { position: relative; grid-column: 1 / -1; } .hf-bare > .hf-grip-of { position: relative; left: 0; top: 0; align-self: start; flex-wrap: wrap; min-width: 1.05em; } .hf-bare > .hf-grip-of > small { flex-basis: 100%; margin: .2em 0 0; font-size: 15px; }
.hf-bare > .hf-organ + .hf-words { grid-column: 1 / -1; } .hf-bare > .hf-words { position: static; gap: 5px; min-height: 5.9em; } .hf-bare > .hf-words > b { font-size: 1.5em; } .hf-bare .hf-kin { font-size: .86em; } .hf-bare[data-family="taken"] .hf-kin { color: var(--game-cold); }
.hf-take:hover:not(:disabled) .hf-bare { background: linear-gradient(180deg, ${T("raised", 30)}, ${T("raised", 82)}); border-color: ${T("bone", 48)}; } .hf-take:disabled .hf-bare { opacity: .5; }
.hf-stamp { display: flex; flex-direction: column; align-items: center; gap: 3px; color: inherit; } .hf-stamp > b { font-family: var(--font-display); line-height: 1.02; min-height: 2em; text-align: center; }
.hf-onher { position: absolute; z-index: 40; pointer-events: none; animation: hf-in .16s; } .hf-onher .hf-card { background: rgb(12 16 23 / .97); }
@keyframes hf-in { from { opacity: 0; transform: scale(.97); } }
.hf-note { display: flex; flex-direction: column; gap: 6px; width: 230px; padding: 14px 16px 16px; box-sizing: border-box; background: rgb(12 16 23 / .97); border: 1px solid ${T("bone", 26)}; } .hf-note b { font-family: var(--font-display); font-size: 19px; }

/* Before a run. */
.hf-title { position: absolute; inset: 0; }
.hf .hf-name { position: absolute; right: 6.2%; top: 7.5%; font-size: 118px; font-weight: 600; letter-spacing: .1em; margin-right: -.1em; line-height: 1; color: var(--game-bone); white-space: nowrap; }
.hf-hook { position: absolute; right: 6.2%; top: calc(7.5% + 132px); text-align: right; font-size: 21px; line-height: 1.4; color: var(--game-ash); }
.hf-ways { position: absolute; left: 0; right: 0; bottom: 40px; display: flex; justify-content: center; align-items: flex-end; gap: 14px; }
.hf-ways > p { align-self: center; font-size: 19px; margin-right: 8px !important; }
.hf-new { display: flex; flex-direction: column; align-items: center; gap: 8px; } .hf-new > small { font-size: 15px; color: var(--game-ash); } .hf-new > span { display: flex; gap: 14px; }
.hf-corner { position: absolute; top: 12px; right: 16px; display: flex; }
.hf-which { display: grid; line-height: 1.15; text-align: left; } .hf-ways .hf-which > small { font-size: 13.5px; font-weight: 400; white-space: nowrap; }
/* A tooltip here is held by a right click; its words for the keyboard are a machine's. */
[data-tip-hold-key] { display: none; }
.hf-notice { position: absolute; left: 0; right: 0; text-align: center; bottom: 10px; font-size: 13px; color: var(--game-ash); }
/* After a fight. */
.hf-wrecks { left: 0; right: 0; display: flex; justify-content: center; gap: 44px; }
.hf-wreck { display: flex; flex-direction: column; align-items: center; gap: 8px; } .hf-wreck h2 { margin-top: 8px !important; font-size: 20px; max-width: 260px; text-align: center; text-shadow: 0 0 5px var(--game-night), 0 0 9px var(--game-night); }
.hf-offers { display: flex; flex-direction: column; align-items: center; gap: 10px; } .hf-offers[inert] { visibility: hidden; } .hf-wreck[data-fate]:not([data-fate="held"]) { opacity: .5; }
.hf-held { position: relative; display: block; filter: drop-shadow(0 0 1px ${T("cold", 60)}); }
.hf-else { gap: 10px; white-space: nowrap; } .hf-else[data-lies="column"] { flex-direction: column; align-items: center; gap: 5px; } .hf .hf-else .hf-plain { gap: 9px; min-height: 40px; font-size: 17px; padding: 2px 18px; } .hf-else .hf-good { font-weight: 400; font-size: 15px; } .hf .hf-else[data-lies="small"] { gap: 8px; } .hf .hf-else[data-lies="small"] .hf-plain { font-size: 15.5px; gap: 6px; padding: 2px 12px; } .hf-else[data-lies="small"] .hf-good { font-size: 13.5px; }
.hf-fated { display: grid; } .hf-fated > * { grid-area: 1 / 1; } .hf-fate { text-align: center; font-family: var(--font-display); font-style: italic; font-size: 20px; }


/*
 * Whoever asks to come aboard, and nobody. Columns of one width, and their rows are the page's: all stand on one line, and
 * what each does and costs lies beside what the others do. No boxes: the light of the pod makes the place, and nobody has
 * the same light. What it costs is set as large as what it does. (Asked for by the lead, 2026-12-22.)
 */
.hf[data-page="aboard"] .hf-main { --bone: #ece5d8; --dim: #a3abb1; --does: #a9d3c6; --costs: #f0917f; color: var(--bone); font-family: Barlow, var(--font-body); }
.hf-asked { position: absolute; left: 42px; right: 42px; top: 16px; display: flex; align-items: baseline; gap: 22px; } .hf .hf-asked h1 { font: 600 38px/1.1 Spectral, var(--font-display); } .hf-asked p { margin: 0; font-size: 18px; color: var(--dim); }
.hf-askers { position: absolute; inset: 82px 34px 100px; display: grid; grid-template-columns: repeat(calc(var(--n) - 1), minmax(0, 620px)) minmax(0, 290px); grid-template-rows: minmax(0, 1fr) repeat(5, auto); justify-content: center; column-gap: 22px; }
.hf-askers > .hf-choice, .hf .hf-asker { display: grid; grid-row: 1 / -1; grid-template-rows: subgrid; min-width: 0; } .hf .hf-asker { width: 100%; padding: 0 8px; text-align: left; font: 400 18px/1.28 Barlow, var(--font-body); transition: opacity .2s; }
/* They hang in the open: nothing under them, nothing round them but a little light. */
.hf-lit { position: relative; min-height: 0; } .hf-lit::before { content: ""; position: absolute; inset: 6% -4% 2%; pointer-events: none; opacity: .55; background: radial-gradient(closest-side, rgb(169 201 214 / .17), rgb(169 201 214 / .06) 58%, transparent); transition: opacity .2s; }
.hf-lit > * { position: absolute; z-index: 1; inset: 0; transition: transform .3s cubic-bezier(.2, .7, .2, 1); } .hf-lit > .hf-pod { inset: 4% 0; height: 92% !important; }
.hf-figure { display: block; object-fit: contain; }
/* The window of a pod, with the hull round it: the same steel and the same lamp as the shut one. All of it in the window's own widths. */
.hf-window { container-type: size; display: grid; place-items: center; }
.hf-window > span { --a: min(100cqw, 74cqh); position: relative; width: var(--a); height: min(100cqh, 1.42 * var(--a)); border-radius: calc(.2 * var(--a)); background: linear-gradient(104deg, #8a96a1, #3a444e 7%, #1d242b 38%, #10151b 70%, #0a0d12); box-shadow: 0 0 calc(.16 * var(--a)) rgb(0 0 0 / .8); }
.hf-window > span::before { content: ""; position: absolute; inset: calc(.055 * var(--a)); border-radius: calc(.15 * var(--a)); background: radial-gradient(120% 70% at 32% 0, #46545f, #1a222a 46%, #0a0e13 88%); }
.hf-window > span::after { content: ""; position: absolute; inset: calc(.055 * var(--a)); border-radius: calc(.15 * var(--a)); box-shadow: inset 0 0 0 max(1px, .008 * var(--a)) #05070a, inset 0 calc(-.05 * var(--a)) calc(.09 * var(--a)) rgb(4 6 9 / .75), inset calc(.02 * var(--a)) calc(.02 * var(--a)) calc(.05 * var(--a)) rgb(4 6 9 / .7); }
.hf-window img { position: absolute; left: calc(.055 * var(--a)); bottom: calc(.055 * var(--a)); width: calc(100% - .11 * var(--a)); height: calc(100% - .19 * var(--a)); border-radius: 0 0 calc(.15 * var(--a)) calc(.15 * var(--a)); object-fit: contain; object-position: 50% 100%; }
.hf .hf-asker > b { font: 600 32px/1.1 Spectral, var(--font-display); margin-top: 12px; } .hf .hf-asker > small { font-size: 17px; color: var(--dim); } .hf-asker > small::first-letter { text-transform: uppercase; }
.hf-asker > q { quotes: none; font: italic 400 19px/1.25 Spectral, var(--font-display); margin: 4px 0 8px; text-wrap: pretty; }
.hf-does, .hf-costs { display: grid; grid-template-columns: 54px 1fr; align-content: start; text-wrap: pretty; } .hf-does { border-top: 1px solid rgb(236 229 216 / .2); padding: 8px 0 6px; } :is(.hf-does, .hf-costs) > i { font-style: normal; font-weight: 600; } .hf-does > i { color: var(--does); } .hf-costs > i { color: var(--costs); }
.hf-askers:has(.hf-asker:is(:hover, :focus-visible)) .hf-asker:not(:hover, :focus-visible) { opacity: .5; } .hf-asker:is(:hover, :focus-visible) .hf-lit::before { opacity: 1; } .hf-asker:is(:hover, :focus-visible) .hf-lit > * { transform: scale(1.025); }
.hf-person { display: flex; align-items: center; gap: 14px; text-align: left; font-weight: 400; } .hf-person b { display: block; font-family: var(--font-display); font-size: 19px; }

/* Stops. */
.hf-port { left: 0; right: 0; display: grid; justify-content: center; }
.hf-port .hf-choice { height: 100%; } .hf .hf-slip { width: 100%; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; gap: 6px; padding: 12px; text-align: left; font-weight: 400; font-size: 15px; ${PANE} transition: background .14s, border-color .14s; }
.hf .hf-slip:hover:not(:disabled) { ${PANE_HOT} } .hf .hf-slip:disabled { background: ${T("panel", 50)}; border-color: ${T("bone", 12)}; }
/* What is on a slip has no pane of its own. */
.hf .hf-slip .hf-card { background: none; border: none; box-shadow: none; }
.hf-slip:disabled .hf-goods { opacity: .5; } .hf-slip-head small[data-why] { color: var(--game-cost); } .hf-slip-head small[data-why="done"] { color: var(--game-gain); }
.hf-slip-head { display: flex; align-items: center; gap: 12px; } .hf-slip-head b { display: block; font-family: var(--font-display); font-size: 19px; line-height: 1.1; } .hf-slip-head small { color: var(--game-ash); font-size: 15px; }
.hf-goods { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: space-between; gap: 6px; border-top: 1px solid ${T("bone", 14)}; }
.hf-price { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; } .hf-price > span { display: flex; flex-direction: column; gap: 5px; } .hf-price > b { font-size: 13.5px; text-align: center; line-height: 1.1; } .hf-price[data-poor="true"] { color: var(--game-cost); } .hf-price[data-poor="true"] > span { opacity: .45; }
.hf-deed-pic { width: 36%; position: absolute; left: 2%; top: 8%; bottom: 8%; display: grid; place-items: center; color: var(--game-rose); }
.hf-still { gap: 22px; } .hf .hf-deed { position: relative; width: 100%; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 8px; padding: 18px 28px; text-align: left; font-weight: 400; font-size: 17px; ${PANE} transition: background .14s, border-color .14s; }
.hf .hf-deed:hover:not(:disabled) { ${PANE_HOT} } .hf-deed .hf-mark { color: var(--game-rose); margin: 0 0 8px -4px; } .hf-deed b { font-family: var(--font-display); font-size: 26px; line-height: 1.1; } .hf-deed .hf-good { font-weight: 600; } .hf .hf-deed:disabled { background: ${T("panel", 50)}; border-color: ${T("bone", 12)}; color: var(--game-ash); } .hf-deed:disabled .hf-mark { color: inherit; } .hf-deed .hf-takes { font-weight: 600; color: var(--game-cost); } .hf-still .hf-why { font-size: 16px; margin-top: 10px; } .hf-under-row { position: absolute; left: 0; right: 0; bottom: 84px; text-align: center; font-size: 17px; color: var(--game-ash); }
.hf-graves { left: 0; right: 0; gap: 14px; } .hf-thing { transition: transform .3s; } .hf-thing[data-lifted="true"] { transform: translateY(-30px); } .hf-thing[data-lifted="true"] .hf-card { border-color: var(--game-heat) !important; box-shadow: 0 0 0 1px var(--game-heat), 0 0 26px ${T("heat", 30)}; }
.hf-want { display: flex; justify-content: center; height: 32px; color: var(--game-flesh); } .hf-lifting { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; color: var(--game-flesh); } .hf-lifting b { margin-left: 8px; font-weight: 400; color: var(--game-bone); } .hf-lifting em { flex-basis: 100%; color: var(--game-cost); }
.hf-stack { display: grid; grid-template-columns: auto auto; gap: 5px; } .hf-heap .hf-mark { color: var(--game-blood); } .hf-heap { position: absolute; left: 7%; top: 5%; display: grid; place-items: center; width: 86%; height: 42%; color: var(--game-sheen); }

/* A page of the story: its picture with hard edges, and its words straight on the sky. */
.hf-signal { left: 50%; transform: translateX(-50%); width: min(1500px, 94%); bottom: 88px; display: flex; gap: 48px; }
.hf-scene { margin: 0; flex: 0 0 auto; aspect-ratio: 3 / 2; height: 100%; max-width: 47%; box-sizing: border-box; background: #10151b center / cover; border: 1px solid ${T("bone", 24)}; }
/* What was painted in the old dress, until it is painted anew: its colours held back. */
.hf-signal > div { flex: 1; display: flex; flex-direction: column; } .hf-signal h1 { font-size: 38px; } .hf-signal p { font-size: 18px; line-height: 1.5; margin-top: 12px; }
.hf-near { position: absolute; pointer-events: none; } .hf-near > img { width: 100%; height: 100%; object-fit: contain; } .hf-near[data-is="like her"] > img { transform: scaleX(-1) rotate(9deg); filter: brightness(.55) saturate(.4); }
.hf-story { position: absolute; top: 14px; bottom: 92px; right: 5%; width: 37%; display: flex; flex-direction: column; justify-content: center; } .hf-story::before { content: ""; position: absolute; z-index: -1; inset: 4% -14%; background: radial-gradient(closest-side, ${T("night", 90)} 62%, transparent); } .hf-story h1 { font-size: 44px; } .hf-story p { font-size: 19px; line-height: 1.5; margin-top: 14px; } .hf-story .hf-seen { order: 1; font-family: var(--font-display); font-style: italic; color: var(--game-ash); margin-top: 10px; } .hf-story h1 ~ * { order: 2; } .hf-story .hf-choices { order: 3; margin-top: 30px; } .hf-story .hf-why { font-size: 15px; }
.hf-choices { margin-top: auto; padding-top: 14px; display: flex; flex-direction: column; gap: 9px; } .hf-choices .hf-choice { display: block; } .hf .hf-answer { width: 100%; box-sizing: border-box; display: flex; flex-direction: column; gap: 5px; text-align: left; padding: 11px 18px 12px; font-size: 19px; ${PANE} transition: background .14s, border-color .14s; } .hf .hf-answer:hover:not(:disabled) { ${PANE_HOT} } .hf-answer > span { font-weight: 400; font-size: 17px; line-height: 1.3; } .hf-answer em { display: block; } .hf .hf-answer:disabled { background: none; border-color: ${T("bone", 12)}; color: var(--game-ash); } .hf-choices .hf-why { text-align: left; }
.hf-mends { font-size: 19px; margin-top: 14px; }

/* The end. */
.hf-end { position: absolute; inset: 0 0 84px; } .hf-end > * { position: absolute; }
.hf-told { left: 5%; top: 5%; bottom: 128px; width: 38%; display: flex; flex-direction: column; justify-content: center; } .hf-told h1 { font-size: 64px; line-height: 1; margin-bottom: 14px; } .hf-told h1 small { display: block; font-family: var(--font-body); font-size: 20px; line-height: 1.3; font-weight: 400; margin-top: 10px; color: var(--game-ash); } .hf-told p { font-size: 19px; line-height: 1.48; margin-top: 10px; } .hf-told .hf-scene { flex-shrink: 1; min-height: 110px; height: auto; width: 88%; max-width: none; margin: 4px 0 8px; }
.hf-before { margin: 0; right: 7%; top: 4px; width: 35%; height: 29%; } .hf-before > span { display: block; width: 100%; height: 100%; background: no-repeat center / contain; } .hf-before figcaption, .hf-after { font-size: 17px; color: var(--game-ash); } .hf-before figcaption { position: absolute; z-index: 1; left: 0; right: 0; top: 97%; text-align: center; } .hf-after { left: 50%; right: 1.5%; bottom: 128px; text-align: center; }
.hf-end > .hf-sums { left: 4%; right: 4%; bottom: 14px; }
.hf-sums { list-style: none; margin: 0; padding: 18px 0 0; border-top: 1px solid ${T("bone", 16)}; display: flex; justify-content: center; align-items: center; gap: 40px; } .hf-sums li { display: flex; align-items: center; gap: 9px; } .hf-sums li > b { font-size: 38px; line-height: 1; } .hf-sums li > span { max-width: 110px; line-height: 1.15; } .hf-went em { max-width: 260px; }

/* All of her. */
.hf-her-top { position: absolute; left: 52px; right: 30px; top: 18px; display: flex; align-items: center; gap: 18px; } .hf-her-top h1 { font-size: 38px; } .hf-her-top small { font-size: 15px; color: var(--game-ash); } .hf-her-crew { flex: 1; display: flex; justify-content: flex-end; gap: 4px; }
.hf-arm-mark { color: var(--game-flesh); }
.hf-pair { position: absolute; z-index: 60; inset: 0; display: flex; align-items: center; justify-content: center; gap: 32px; background: ${T("night", 97)}; } .hf-pair figure { margin: 0; } .hf-pair figcaption { font-weight: 600; font-size: 18px; margin-bottom: 10px; min-height: 26px; } .hf-pair figure[data-now="true"] figcaption { color: var(--game-heat); }

/* The shell's own sheets and its tips. */
.tip { font-family: var(--font-body); border: 1px solid ${T("bone", 26)} !important; border-radius: 0 !important; background: rgb(12 16 23 / .97) !important; box-shadow: 0 8px 24px rgb(0 0 0 / .6) !important; } .tip .display { font-family: var(--font-display); font-weight: 600; text-transform: none !important; letter-spacing: 0 !important; }

/* Its drawer in the dress of the pages: words as they are written, thin lines, and what is chosen lit from behind instead of ringed. */
[data-region^="drawer-"] { background: rgb(8 11 16 / .98) !important; border-left: 1px solid ${T("bone", 22)} !important; font-family: var(--font-body); }
[data-region^="drawer-"] :is(h2, legend, button) { text-transform: lowercase !important; letter-spacing: 0 !important; } [data-region^="drawer-"] :is(h2, legend, button)::first-letter { text-transform: uppercase; }
[data-region^="drawer-"] h2 { font-family: var(--font-display); font-weight: 600; font-size: 28px; } [data-region^="drawer-"] legend { font-family: var(--font-display); font-weight: 600; font-size: 17px !important; }
[data-region^="drawer-"] button { display: inline-block; font-family: var(--font-body); font-weight: 600; font-size: 15px; color: var(--game-bone); background: transparent; border: 1px solid ${T("bone", 24)}; border-radius: 0; box-shadow: none; outline: none; }
[data-region^="drawer-"] button:hover { background: ${T("bone", 9)}; border-color: ${T("bone", 50)}; } [data-region^="drawer-"] button[aria-checked="true"] { background: ${T("bone", 20)}; border-color: var(--game-bone); box-shadow: none; outline: none; } [data-region^="drawer-"] button:focus-visible { outline: 2px solid var(--game-bone); outline-offset: 2px; }

/* A phone on its side. */
.hf[data-form="phone"] { font-size: 12px; }
.hf[data-form="phone"] .hf-bar { gap: 9px; padding: 0 8px; } .hf[data-form="phone"] .hf-bar b { font-size: 15px; } .hf[data-form="phone"] .hf-blood { width: auto; } .hf[data-form="phone"] .hf-blood .hf-vessel { flex: none; width: 44px; } .hf[data-form="phone"] .hf-blood small { display: none; }
.hf[data-form="phone"] .hf-rack { width: 15.5px; height: 14px; } .hf[data-form="phone"] .hf-racks { gap: 1px !important; } .hf[data-form="phone"] .hf-bud { width: 7px; height: 7px; } .hf[data-form="phone"] .hf-windows { grid-template-columns: repeat(10, 4px) 5px; gap: 1.5px 2px; } .hf[data-form="phone"] .hf-windows i { height: 4px; }
.hf[data-form="phone"] .hf-more { font-size: 12px; } .hf[data-form="phone"] .hf-day { font-size: 12px; } .hf[data-form="phone"] .hf-open { min-width: 34px !important; height: 38px; } .hf[data-form="phone"] .hf-bar .hf-open + .hf-open { margin-left: -8px; }
.hf[data-form="phone"] .hf-head { left: 12px; right: 12px; top: 2px; width: auto; height: 22px; display: flex; align-items: baseline; gap: 14px; } .hf[data-form="phone"] .hf-head h1 { font-size: 18px; } .hf[data-form="phone"] .hf-head p { font-size: 12.5px; margin: 0; } .hf[data-form="phone"] .hf-promised { display: inline; margin-left: 8px; } .hf[data-form="phone"] .hf-lifting { flex-wrap: nowrap; } .hf[data-form="phone"] .hf-lifting em { flex-basis: auto; margin-left: 8px; }
.hf[data-form="phone"] .hf-foot { bottom: 5px; gap: 10px; } .hf[data-form="phone"][data-page="lifeboat"] .hf-foot button { min-width: 168px; } .hf[data-form="phone"] :is(.hf-go, .hf-plain, .hf-undo) { min-height: 38px; font-size: 15px; padding: 2px 15px; } .hf[data-form="phone"] .hf-undo { left: 6px; bottom: 4px; padding: 2px 8px; } .hf[data-form="phone"] .hf-undo small { display: none; } .hf[data-form="phone"][data-page="chart"] .hf-undo { bottom: 4px; }
.hf[data-form="phone"] .hf-offer { gap: 12px; } .hf[data-form="phone"] .hf-many { padding: 0 12px; }
.hf[data-form="phone"] .hf-tag { font-size: 13px; margin-bottom: 2px; }
.hf[data-form="phone"] .hf-hook { font-size: 13.5px; top: 66px; right: 24px; } .hf[data-form="phone"] .hf-name { font-size: 48px; top: 14px; right: 88px; } .hf[data-form="phone"] .hf-ways { bottom: 14px; gap: 10px; } .hf[data-form="phone"] .hf-new > small { display: none; } .hf[data-form="phone"] .hf-corner { top: 4px; right: 6px; }
.hf[data-form="phone"] .hf-wrecks { gap: 14px; } .hf[data-form="phone"] .hf-wreck { gap: 2px; } .hf[data-form="phone"] .hf-wreck h2 { font-size: 12px; } .hf[data-form="phone"] .hf-held { display: none; } .hf[data-form="phone"] .hf-offers { gap: 6px; } .hf[data-form="phone"] .hf-else .hf-plain { min-height: 34px; font-size: 13px; padding: 1px 11px; } .hf[data-form="phone"] .hf-else .hf-good { font-size: 12px; }
.hf[data-form="phone"] .hf-asked { left: 104px; right: 12px; top: auto; bottom: 8px; gap: 10px; } .hf[data-form="phone"] .hf-asked h1 { font-size: 17px; white-space: nowrap; } .hf[data-form="phone"] .hf-asked p { font-size: 12px; } .hf[data-form="phone"][data-page="aboard"] .hf-says { display: none; }
.hf[data-form="phone"] .hf-askers { inset: 0 8px 38px; column-gap: 6px; } .hf[data-form="phone"] .hf-asker { padding: 0 4px; font-size: 12.5px; line-height: 1.16; } .hf[data-form="phone"] .hf-asker > b { font-size: 18px; margin-top: 3px; } .hf[data-form="phone"] .hf-asker > small { font-size: 12px; } .hf[data-form="phone"] .hf-asker > q { font-size: 12.5px; line-height: 1.12; margin: 0 0 3px; } .hf[data-form="phone"] :is(.hf-does, .hf-costs) { grid-template-columns: 36px 1fr; } .hf[data-form="phone"] .hf-does { padding: 3px 0 2px; }
.hf[data-form="phone"] .hf-slip { padding: 5px; gap: 2px; font-size: 11.5px; } .hf[data-form="phone"] .hf-slip-head { gap: 5px; } .hf[data-form="phone"] .hf-slip-head b { font-size: 12.5px; } .hf[data-form="phone"] .hf-slip-head small { font-size: 11px; } .hf[data-form="phone"] .hf-goods { gap: 2px; } .hf[data-form="phone"] .hf-price { gap: 3px; } .hf[data-form="phone"] .hf-price > span { gap: 2px; } .hf[data-form="phone"] .hf-person { gap: 7px; } .hf[data-form="phone"] .hf-person b { font-size: 13px; }
.hf[data-form="phone"] .hf-still { gap: 12px; } .hf[data-form="phone"] .hf-under-row { bottom: 46px; font-size: 12px; } .hf[data-form="phone"] .hf-wide .hf-words > b { font-size: 1.14em; } .hf[data-form="phone"] .hf-deed-pic { width: 27%; } .hf[data-form="phone"] .hf-deed-pic ~ .hf-words { left: 33%; } .hf[data-form="phone"] [data-slim="true"] > .hf-deed-pic { width: 20%; } .hf[data-form="phone"] [data-slim="true"] > .hf-words { left: 24%; right: 2px; } .hf[data-form="phone"] .hf-deed { gap: 3px; font-size: 12.5px; padding: 8px 14px; } .hf[data-form="phone"] .hf-deed .hf-mark { margin-bottom: 2px; } .hf[data-form="phone"] .hf-deed b { font-size: 17px; }
.hf[data-form="phone"] .hf-graves { gap: 6px; } .hf[data-form="phone"] .hf-salvage .hf-words { top: 40% !important; } .hf[data-form="phone"] .hf-heap { height: 34%; } .hf[data-form="phone"] .hf-heap .hf-mark { width: 32px; height: 32px; } .hf[data-form="phone"] .hf-want { height: 18px; } .hf[data-form="phone"] .hf-thing[data-lifted="true"] { transform: translateY(-9px); }
.hf[data-form="phone"] .hf-signal { bottom: 46px; gap: 16px; width: 97%; } .hf[data-form="phone"] .hf-story { top: 2px; bottom: 6px; right: 12px; width: 49%; } .hf[data-form="phone"]:has(.hf-story) .hf-foot { right: 51%; } .hf[data-form="phone"] .hf-story h1 { font-size: 20px; } .hf[data-form="phone"] .hf-story p { font-size: 12.5px; line-height: 1.3; margin-top: 5px; } .hf[data-form="phone"] .hf-story .hf-choices { margin-top: 9px; } .hf[data-form="phone"] .hf-says { font-size: 12px; left: 104px; bottom: 6px; max-width: 22%; } .hf[data-form="phone"][data-page="lifeboat"] .hf-says { max-width: calc(50% - 290px); } .hf[data-form="phone"] .hf-signal h1 { font-size: 18px; } .hf[data-form="phone"] .hf-signal p { font-size: 12.5px; line-height: 1.28; margin-top: 3px; } .hf[data-form="phone"] .hf-choices { gap: 6px; padding-top: 6px; } .hf[data-form="phone"] .hf-answer { padding: 6px 10px; font-size: 14px; min-height: 40px; gap: 2px; } .hf[data-form="phone"] .hf-answer > span { font-size: 12.5px; }
.hf[data-form="phone"] .hf-end { bottom: 44px; } .hf[data-form="phone"] .hf-told { top: 0; bottom: 50px; left: 14px; width: 44%; } .hf[data-form="phone"] .hf-told h1 { font-size: 26px; margin: 0; } .hf[data-form="phone"] .hf-told h1 small { font-size: 12px; margin: 2px 0 0; } .hf[data-form="phone"] .hf-told p { font-size: 12px; line-height: 1.26; margin-top: 4px; } .hf[data-form="phone"] .hf-told .hf-scene { display: none; } .hf[data-form="phone"] :is(.hf-before figcaption, .hf-after) { font-size: 12px; } .hf[data-form="phone"] .hf-before { top: 2px; } .hf[data-form="phone"] .hf-end > .hf-sums { bottom: 0; } .hf[data-form="phone"] .hf-sums { gap: 16px; padding-top: 4px; } .hf[data-form="phone"] .hf-sums li { gap: 5px; } .hf[data-form="phone"] .hf-sums li > b { font-size: 20px; } .hf[data-form="phone"] .hf-sums li > span { max-width: 94px; } .hf[data-form="phone"] .hf-after { bottom: 46px; }
.hf[data-form="phone"] .hf-her-top { top: 4px; left: 12px; right: 8px; gap: 10px; } .hf[data-form="phone"] .hf-her-top h1 { font-size: 20px; } .hf[data-form="phone"] .hf-pair { gap: 12px; } .hf[data-form="phone"] .hf-pair figcaption { font-size: 14px; margin-bottom: 5px; min-height: 17px; }
@media (prefers-reduced-motion: reduce) { .hf *, .hf, .hf-sky, .hf-place, .hf-place * { animation: none !important; transition: none !important; } }
`;
