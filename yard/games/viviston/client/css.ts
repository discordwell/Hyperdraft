// How the pages are laid out and drawn. Colours and typefaces come from `theme.ts` alone, by their variables.
// Three stuffs: paper (what is written), skin (what is hers), and black metal (what is theirs). Behind them, the water.

const T = (ink: string, share: number): string => `color-mix(in srgb, var(--game-${ink}) ${share}%, transparent)`;

export const CSS = `
#hf-under, #hf-under > div { position: fixed; inset: 0; overflow: hidden; pointer-events: none; }
#hf-under { background: var(--game-deep); }
.hf-water { background: linear-gradient(180deg, #33494a 0%, #56706d 45%, #1a2b2a 100%); }
.hf-water[data-act="2"] { background: linear-gradient(180deg, #131d25 0%, #37505a 45%, #101b20 100%); }
.hf-water[data-act="3"] { background: linear-gradient(180deg, #101820 0%, #2b3a40 48%, #0c1716 100%); }
.hf-sky { position: absolute; inset: -4%; background: center / cover; animation: hf-sail 170s ease-in-out infinite alternate; } @keyframes hf-sail { from { transform: translate(-1.8%, -.7%) scale(1.03); } to { transform: translate(1.8%, .7%) scale(1); } }
.hf-place, .hf-place > * { position: absolute; inset: 0; } .hf-place { animation: hf-in-water .8s; } .hf-place > svg { width: 100%; height: 100%; } @keyframes hf-in-water { from { opacity: 0; } }
.hf-light { background: linear-gradient(180deg, transparent 38%, ${T("abyss", 58)} 78%); }
[data-place="title"] .hf-light { background: linear-gradient(180deg, transparent 60%, ${T("abyss", 60)}); }
[data-place="quiet"] .hf-light { background: radial-gradient(60% 50% at 50% 28%, rgb(38 70 92 / .4), transparent 100%), linear-gradient(180deg, rgb(3 7 14 / .78), rgb(5 13 21 / .8) 50%, rgb(2 5 10 / .92)); }
[data-place="port"] .hf-light { background: radial-gradient(80% 22% at 50% 36%, rgb(255 224 166 / .3), transparent 100%), linear-gradient(180deg, rgb(12 18 28 / .55), rgb(24 32 42 / .5) 40%, rgb(8 13 19 / .85)); }
[data-place="graveyard"] .hf-light { background: linear-gradient(180deg, rgb(96 101 99 / .62), rgb(142 145 138 / .5) 40%, rgb(30 36 36 / .8)); }
[data-place="wrecks"] .hf-light { background: radial-gradient(34% 34% at 82% 34%, rgb(226 176 160 / .3), transparent 100%), linear-gradient(180deg, rgb(16 22 24 / .3), rgb(14 20 22 / .72) 70%); }
[data-place="signal"] .hf-light { background: linear-gradient(90deg, transparent 40%, ${T("abyss", 66)} 74%), linear-gradient(180deg, rgb(15 26 24 / .3), rgb(12 20 19 / .6)); }
[data-place="lifeboat"] .hf-light, [data-place="aboard"] .hf-light { background: linear-gradient(180deg, rgb(4 6 10 / .62), rgb(4 6 10 / .5) 40%, rgb(4 6 10 / .9) 68%); } :is([data-place="lifeboat"], [data-place="aboard"]) .hf-fog { opacity: 0; }
[data-place="seam"] .hf-light, [data-place="end"] .hf-light { background: linear-gradient(90deg, transparent 34%, ${T("abyss", 72)} 72%), linear-gradient(180deg, rgb(10 14 24 / .3), rgb(8 12 20 / .6)); }
[data-place="end"] .hf-light { background: ${T("abyss", 62)}; } [data-place="dark"] .hf-light { background: linear-gradient(180deg, rgb(4 7 12 / .74), rgb(4 7 12 / .84)); } [data-place="dark"] .hf-sky { filter: grayscale(.8) contrast(.8); } [data-place="arrived"] .hf-light { background: linear-gradient(180deg, rgb(8 12 18 / .5), rgb(8 12 18 / .28) 40%, rgb(8 12 18 / .82) 74%); }
.hf-fog { inset: 30% -30% 10% !important; background: radial-gradient(34% 40% at 24% 50%, ${T("fog", 30)}, transparent 100%), radial-gradient(28% 32% at 58% 62%, ${T("fog", 22)}, transparent 100%), radial-gradient(24% 34% at 86% 44%, ${T("fog", 28)}, transparent 100%); animation: hf-drift 71s ease-in-out infinite alternate; } .hf-fog[data-near] { inset: 58% -30% -8% !important; opacity: .5; animation-duration: 47s; animation-direction: alternate-reverse; } @keyframes hf-drift { from { transform: translateX(-9%); } to { transform: translateX(9%); } }
:is([data-place="quiet"], [data-place="title"], [data-place="end"], [data-place="arrived"], [data-place="dark"]) .hf-fog { opacity: .16; } [data-place="port"] .hf-fog { opacity: .5; } [data-place="signal"] .hf-fog { opacity: 1; inset: 4% -30% 0 !important; background-color: ${T("fog", 10)}; } [data-place="graveyard"] .hf-fog { opacity: 1; }
.hf-place .star { fill: #e9f1f5; animation: hf-twinkle 6s ease-in-out infinite alternate; } @keyframes hf-twinkle { 60% { opacity: .95; } to { opacity: .15; } }
.hf-place .quay { fill: #0f151c; } .hf-place .crane { fill: none; stroke: #0f151c; stroke-width: 4; } .hf-place .hulk { fill: #161d1e; } .hf-place image.hulk { filter: brightness(.22); }
.hf-place .lamp { fill: var(--game-lamp); } .hf-place .halo { fill: url(#hf-halo); } .hf-place .call { animation: hf-call 4s steps(1) infinite; } @keyframes hf-call { 0%, 12%, 24%, 60% { opacity: .35; } 6%, 18%, 30% { opacity: 1; } } .hf-place .lamp.call { opacity: 1; }
.hf-sea { position: absolute; inset: 0; width: 100%; height: 100%; }
body[data-page-kind="title"] .hf-sea { display: none; }

.hf { position: absolute; inset: 0 auto auto 0; font-family: var(--font-body); font-size: 15px; line-height: 1.32; color: var(--game-chalk); user-select: none; -webkit-user-select: none; --on: var(--game-chalk); }
.hf h1, .hf h2, .hf h3 { margin: 0; font-family: var(--font-display); font-weight: 700; text-transform: none; letter-spacing: 0; line-height: 1.05; }
.hf p { margin: 0; }
.hf small { font-size: .82em; }
.hf em { font-style: normal; }
.hf button { font-family: var(--font-display); font-weight: 700; text-transform: none; letter-spacing: 0; color: inherit; background: none; border: none; padding: 0; margin: 0; border-radius: 0; box-shadow: none; min-width: 0; min-height: 0; line-height: 1.1; }
.hf button:not(:disabled) { cursor: pointer; }
.hf button:hover:not(:disabled) { outline: none; }
.hf button:focus-visible { outline: 2.5px solid var(--game-lamp); outline-offset: 5px; }
.hf button.hf-take:focus-visible { border-radius: 20px; }
.hf button:disabled { opacity: 1; }
.hf svg { display: block; flex: none; }
.hf-order { font-family: Bodoni, "Bodoni MT", Didot, serif; font-weight: 600; letter-spacing: .01em; }
.hf-good { color: var(--game-teal); }
.hf-bad { color: var(--game-hurt); }
.hf-paper { background: linear-gradient(172deg, var(--game-chalk), var(--game-bone) 38%, #e0d7c8); color: var(--game-ink); box-shadow: 0 1px 0 ${T("white", 70)} inset, 0 14px 34px ${T("abyss", 42)}, 0 2px 5px ${T("abyss", 38)}; }

/* The bar. */
.hf-bar { position: absolute; z-index: 5; inset: 0 0 auto 0; display: flex; align-items: center; gap: 22px; padding: 0 18px; color: var(--game-chalk); background: linear-gradient(180deg, ${T("abyss", 84)}, ${T("abyss", 46)} 74%, transparent); }
.hf-bar[data-tight="true"] { gap: 15px; } .hf-bar[data-tight="true"] .hf-blood { width: 164px; } .hf-bar[data-tight="true"] .hf-open + .hf-open { margin-left: -9px; }
.hf-bar b { font-family: var(--font-display); font-size: 21px; font-weight: 700; }
.hf-bar small { opacity: .72; }
.hf-bar > span { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; }
.hf-turns i { font-style: normal; opacity: .6; margin: 0 4px; font-size: .8em; }
.hf-turns u { text-decoration: none; }
.hf-turns[data-turns="good"] u { color: #a9e3d3; }
.hf-turns[data-turns="bad"] u { color: #ff9384; }
.hf-blood .hf-mark { color: #c4506f; }
.hf-blood[data-low="true"] b { color: #ff9384; }
.hf-vessel { position: relative; display: block; height: 9px; border-radius: 9px; overflow: hidden; background: ${T("abyss", 80)}; box-shadow: 0 0 0 1px ${T("flesh", 34)}; }
/* The vessel gives way to what her blood becomes: nothing after it moves. */
.hf-blood { width: 210px; } .hf-blood .hf-vessel { flex: 1 1 0; min-width: 14px; }
.hf-vessel > i { position: absolute; inset: 0 auto 0 0; border-radius: 9px; background: linear-gradient(180deg, #e08a99, #a02c50 45%, #6f1d3b); transition: width .35s; }
.hf-vessel > i[data-to="good"] { background: #a9e3d3; border-radius: 0 9px 9px 0; animation: hf-breathe 1s infinite alternate; }
.hf-vessel > i[data-to="bad"] { background: var(--game-hurt); border-radius: 0 9px 9px 0; animation: hf-breathe 1s infinite alternate; }
@keyframes hf-breathe { from { opacity: .55; } to { opacity: 1; } }
.hf-racks { gap: 3px !important; }
.hf-racks .hf-turns { margin-left: 6px; } .hf-bar[data-wide="true"] .hf-racks > .hf-turns { min-width: 60px; } .hf-bar[data-wide="true"] .hf-day > .hf-turns { min-width: 66px; }
.hf-rack { position: relative; width: 24px; height: 20px; display: grid; place-items: center; border-bottom: 2px solid ${T("flesh", 55)}; border-left: 1px solid ${T("flesh", 24)}; border-right: 1px solid ${T("flesh", 24)}; }
.hf-bud { width: 17px; height: 14px; border-radius: 58% 46% 52% 44%; background: radial-gradient(circle at 34% 28%, #fbeee4, #d49a98 55%, #7c3b52); }
.hf-bud[data-family="taken"] { border-radius: 2px 5px 1px 4px; background: linear-gradient(150deg, #8da0b3, #2b333d 50%, #14171c); }
.hf-rack[data-change="take"] { border-color: #a9e3d3; } .hf-rack[data-change="take"] .hf-bud { animation: hf-breathe .7s infinite alternate; }
.hf-rack[data-change="more"] { border-color: #a9e3d3; animation: hf-breathe .7s infinite alternate; } .hf-rack[data-change="lost"] { border-color: var(--game-hurt); animation: hf-breathe .7s infinite alternate; }
.hf-rack[data-change="overboard"] { border-color: var(--game-hurt); } .hf-rack[data-change="overboard"] > :is(.hf-box, .hf-bud) { position: absolute; animation: hf-overboard 1.1s infinite; }
@keyframes hf-overboard { from { transform: none; opacity: 1; } 70%, to { transform: translate(5px, 22px) rotate(24deg); opacity: 0; } }
.hf-rack[data-change="goes"] .hf-box { opacity: .35; outline: 2px solid var(--game-hurt); }
.hf-rack[data-change="comes"] .hf-box { animation: hf-breathe .7s infinite alternate; }
.hf-rack[data-change="free"] { border-color: #a9e3d3; } .hf-rack[data-change="free"] .hf-bud { opacity: .3; }
.hf-windows { display: grid; grid-template-columns: repeat(10, 6px) 7px; gap: 2.5px 3px; }
.hf-windows > b { width: 0; height: 0; border-left: 5.5px solid currentColor; border-top: 3.2px solid transparent; border-bottom: 3.2px solid transparent; opacity: .4; margin-left: 1px; } .hf-windows > b[data-mark="none"] { visibility: hidden; } .hf-windows > b[data-mark="past"] { color: #ff9384; opacity: 1; } .hf-windows > b[data-mark="next"] { color: #ff9384; animation: hf-breathe .5s infinite alternate; }
.hf-harder { font-weight: 700; color: #ff9384; margin-left: 24px; } .hf[data-form="phone"] .hf-harder { margin-left: 8px; } .hf-harder[data-turns="true"] { animation: hf-breathe .5s infinite alternate; }
.hf-windows i { height: 6.5px; background: ${T("abyss", 90)}; box-shadow: 0 0 0 .5px ${T("lagoon", 40)}; }
.hf-windows i[data-lit="true"] { background: var(--game-lamp); box-shadow: 0 0 5px ${T("lamp", 60)}; }
.hf-windows i[data-goes="true"] { background: var(--game-hurt); animation: hf-breathe .5s infinite alternate; }
.hf-day { font-family: var(--font-display); font-size: 16px; }
.hf-bar > * { flex: none; } .hf-bar > .hf-crew { flex: 1 1 0; min-width: 0; justify-content: flex-end; gap: 0 !important; }
.hf-aboard { position: relative; flex: none; } .hf-more { display: grid; place-items: center; border-radius: 50%; font-family: var(--font-display); font-size: 16px; font-weight: 700; color: var(--game-ink); background: var(--game-bone); box-shadow: 0 0 0 1.5px var(--game-chalk), 0 2px 6px rgb(0 0 0 / .4); }
.hf-aboard > b { position: absolute; right: -2px; bottom: -4px; font-size: 13px; padding: 0 4px; border-radius: 8px; background: var(--game-bone); color: var(--game-ink); }
.hf-open { display: inline-flex !important; align-items: center; gap: 7px; height: 38px; min-width: 38px !important; justify-content: center; opacity: .86; }
.hf-open b { font-size: 18px; }
.hf-open:hover, .hf-open[data-selected="true"] { opacity: 1; color: var(--game-lamp); }
.hf-bar .hf-open + .hf-open { margin-left: -14px; }

/* The page, and the line that moves it on. */
.hf-main { position: absolute; inset: var(--bar) 0 0 0; }
.hf-head { position: absolute; left: 0; right: 0; top: 2px; height: 62px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; text-align: center; text-shadow: 0 2px 14px ${T("abyss", 85)}; pointer-events: none; }
.hf-head h1 { font-size: 31px; }
.hf-head p { font-size: 17px; } .hf-promised { margin-left: 14px; color: #a9e3d3; }
.hf-foot { position: absolute; z-index: 4; left: 0; right: 0; bottom: 20px; display: flex; justify-content: center; align-items: center; gap: 18px; pointer-events: none; }
.hf-foot > * { pointer-events: auto; }
.hf .hf-go, .hf .hf-plain, .hf .hf-undo { display: inline-flex; align-items: center; justify-content: center; gap: 9px; min-height: 46px; padding: 4px 24px 6px; font-size: 20px; border-radius: 26px 22px 28px 20px / 24px 28px 20px 26px; }
.hf .hf-go { color: var(--game-chalk); background: radial-gradient(120% 160% at 30% 0%, #a5405f, var(--game-wine) 46%, var(--game-plum)); box-shadow: inset 0 1.5px 0 ${T("flesh", 55)}, inset 0 -6px 12px ${T("plum", 80)}, 0 5px 16px ${T("abyss", 55)}; }
.hf .hf-go:hover { background: radial-gradient(120% 160% at 30% 0%, #c25a77, #842649 46%, #551a37); }
.hf .hf-plain, .hf .hf-undo { color: var(--game-ink); background: linear-gradient(174deg, var(--game-chalk), var(--game-linen)); box-shadow: inset 0 1px 0 var(--game-white), 0 4px 12px ${T("abyss", 42)}; }
.hf .hf-plain:hover:not(:disabled), .hf .hf-undo:hover:not(:disabled) { background: linear-gradient(174deg, var(--game-white), #e6ddd0); }
.hf .hf-hurts { color: var(--game-hurt); }
.hf .hf-undo { position: absolute; z-index: 6; left: 26px; bottom: 20px; display: grid; grid-template-columns: 18px 1fr; justify-content: start; justify-items: start; gap: 0 9px; background: none; box-shadow: none; color: var(--on); padding: 4px 14px 6px; }
.hf .hf-undo:hover:not(:disabled) { background: ${T("chalk", 16)}; }
.hf .hf-undo:disabled { opacity: .62; }
.hf-undo small { grid-column: 1 / 3; font-family: var(--font-body); font-weight: 400; font-size: 13.5px; }
.hf button:disabled.hf-go, .hf button:disabled.hf-plain { opacity: .5; box-shadow: none; }
.hf-why { display: block; text-align: center; color: #ffb4a8; margin-top: 4px; text-shadow: 0 1px 6px ${T("abyss", 90)}; }

/* What is chosen from. */
.hf-choice { display: inline-block; position: relative; }
.hf-take { display: block; transition: transform .16s; }
.hf-take:hover:not(:disabled) { transform: translateY(-5px); }
.hf-take:disabled { filter: saturate(.35) brightness(.78); }
.hf-row { display: flex; justify-content: center; align-items: flex-start; }
.hf-offer, .hf-wrecks, .hf-many, .hf-graves, .hf-port, .hf-signal { position: absolute; top: calc(var(--rest) - var(--bar)); }
.hf-says { position: absolute; z-index: 4; left: 232px; bottom: 26px; max-width: 24%; font-family: var(--font-display); font-style: italic; font-size: 18px; line-height: 1.25; pointer-events: none; }
.hf[data-page="chart"] .hf-says { display: none; }
.hf-offer { left: 0; right: 0; gap: 30px; }
.hf-many { left: 0; right: 0; padding: 0 46px; display: flex; flex-wrap: wrap; justify-content: center; align-content: flex-start; }
.hf-tag { display: block; text-align: center; font-size: 19px; margin-bottom: 7px; text-shadow: 0 1px 8px ${T("abyss", 90)}; }
.hf-room { position: absolute; left: 0; right: 0; top: calc(var(--rest) - var(--bar)); display: flex; justify-content: center; align-items: flex-start; gap: 54px; } .hf-racked { display: grid; }
.hf-take.hf-bay { width: 100%; height: 100%; display: grid; place-items: center; border-bottom: 3px solid ${T("flesh", 60)}; border-left: 1px solid ${T("flesh", 26)}; border-right: 1px solid ${T("flesh", 26)}; background: linear-gradient(${T("abyss", 0)}, ${T("abyss", 45)}); }
.hf[data-form="phone"] .hf-room { gap: 14px; }
.hf-fork { align-items: center; } .hf-now { opacity: .8; }
.hf-tendon { position: absolute; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.hf-tendon .shade { fill: ${T("abyss", 55)}; transform: translate(3px, 5px); filter: blur(3px); }
.hf-tendon .cord { fill: #dfb1a7; stroke: #7c3b52; stroke-width: 1.2; }

/* A card. */
.hf-card { position: relative; display: block; text-align: left; font-family: var(--font-body); font-weight: 400; line-height: 1.24; color: var(--game-ink); filter: drop-shadow(0 7px 11px ${T("abyss", 46)}); }
.hf-hide { position: absolute; inset: 0; overflow: visible; }
.hf-hide .fill { fill: #f1ddd1; } .hf-hide .rim { fill: none; stroke: #b27f7f; stroke-width: 2.4; }
.hf-hide[data-family="start"] .fill { fill: var(--game-bone); } .hf-hide[data-family="start"] .rim { stroke: #a99c8c; stroke-width: 1.6; }
.hf-hide[data-family="taken"] .fill { fill: #252c35; } .hf-hide[data-family="taken"] .rim { stroke: #75889a; stroke-width: 1.6; }
.hf-card[data-family="taken"] { color: #e6ebee; }
.hf-grip-of { position: absolute; left: .28em; top: .12em; display: flex; align-items: flex-start; gap: .1em; color: var(--game-wine); line-height: 1; } .hf-grip-of b { font-family: var(--font-display); font-weight: 700; text-shadow: 0 0 .1em var(--game-chalk), 0 0 .16em var(--game-chalk), 0 0 .3em var(--game-chalk); } .hf-grip-of > span { display: flex; margin-top: .2em; filter: drop-shadow(0 0 2px var(--game-chalk)); } .hf-grip-of[data-changed="true"] { color: var(--game-teal); }
.hf-card:is(:has(.hf-pic), [data-family="taken"]) .hf-grip-of { color: #f1f5f7; } .hf-card:is(:has(.hf-pic), [data-family="taken"]) .hf-grip-of b { text-shadow: 0 0 .1em #14181d, 0 0 .2em #14181d, 0 0 .3em #14181d; } .hf-card:is(:has(.hf-pic), [data-family="taken"]) .hf-grip-of > span { filter: drop-shadow(0 0 2px #14181d); } .hf-card:is(:has(.hf-pic), [data-family="taken"]) .hf-grip-of[data-changed="true"] { color: #a9e3d3; }
.hf-card-name > i { display: block; font-size: .8em; font-weight: 400; } .hf-times { font-size: .92em; opacity: .74; white-space: nowrap; }
.hf-further { position: absolute !important; z-index: 30; bottom: 12px; pointer-events: none; font-size: 15px; animation: hf-in .16s; } .hf-further[data-side="left"] { left: 226px; } .hf-further[data-side="right"] { right: 34px; } .hf-further .hf-words { left: 62px; right: 18px; top: 9px; bottom: 7px; justify-content: center; } .hf-further .hf-words > b { font-size: 17px; } .hf-further .hf-grip-of { left: 18px; top: 26px; }
.hf:has(.hf-further) .hf-says { visibility: hidden; }
.hf-swap { display: inline-flex; align-items: center; gap: 10px; pointer-events: auto; } .hf-swap[data-overboard="true"] { color: #ffd2c8; } .hf-swap[data-overboard="true"] .hf-box { animation: hf-tip 1.6s ease-in-out infinite; } @keyframes hf-tip { 0%, 55%, 100% { transform: none; } 78% { transform: translate(3px, 5px) rotate(13deg); } }
.hf-deed .hf-swap[data-overboard="true"] { color: var(--game-hurt); } .hf-deed .hf-rack { border-color: ${T("ink", 45)}; }
.hf-lines { display: flex; flex-direction: column; gap: .3em; } .hf-lines > [data-asks] { color: var(--game-hurt); } .hf-card[data-family="taken"] .hf-lines > [data-asks] { color: #ff9384; }
.hf-photo { display: block; flex: none; background-color: #a5ae98; border-radius: 50%; }
.hf-photo-back { display: grid; place-items: center; text-align: center; background: radial-gradient(60% 50% at 78% 88%, #b79f7a55, transparent 70%), radial-gradient(70% 60% at 12% 8%, #a98f6a44, transparent 70%), linear-gradient(168deg, #e4dac6, #d3c6ae); } .hf-photo-back b { max-width: 80%; font: italic 400 1em/1.15 var(--font-display); color: #55534f; opacity: .86; transform: rotate(-5deg); } .hf-portrait.hf-photo-back { border-color: transparent; background-clip: border-box; background-origin: border-box; }
.hf-foe-shape { display: block; background: currentColor; mask: no-repeat center / contain; }
.hf-hands { display: inline-flex; align-items: center; gap: 1px; } .hf-hands b { font-family: var(--font-display); line-height: 1; }
.hf-way { position: absolute; right: 6%; top: 5%; color: var(--game-teal); } .hf-way[data-way="metal"] { color: #54687a; } .hf-card[data-family="taken"] .hf-way { color: #b9e0d6; }
.hf-words { position: absolute; left: 10.5%; right: 8%; bottom: 5%; display: flex; flex-direction: column; gap: .28em; overflow: hidden; }
.hf-words > b { font-family: var(--font-display); font-weight: 700; font-size: 1.3em; line-height: 1.04; }
.hf-words em { font-weight: 700; color: var(--game-teal); } .hf-card[data-family="taken"] .hf-words em { color: #a9e3d3; }
.hf-grain { display: flex; gap: 4px; height: 4px; } .hf-grain > i { width: 16px; height: 3px; border-radius: 3px; background: ${T("ink", 34)}; }
.hf-grain[data-rarity="uncommon"] > i { background: var(--game-teal); } .hf-grain[data-rarity="rare"] > i { background: var(--game-wine); }
.hf-card[data-family="taken"] .hf-grain > i { background: #7c8fa1; } .hf-card[data-family="taken"] .hf-grain[data-rarity="uncommon"] > i { background: #8fd0c2; } .hf-card[data-family="taken"] .hf-grain[data-rarity="rare"] > i { background: #e79aa9; }
.hf-tile .hf-words { left: 7%; right: 5%; } .hf-tile .hf-words > b { font-size: 1em; text-align: center; }
.hf-tile-at { display: inline-block; }
.hf-wide .hf-words { left: 40%; right: 4%; top: 7%; bottom: 5%; justify-content: center; }
.hf-wide .hf-grip-of { left: .22em; top: .1em; }
.hf-onher { position: absolute; z-index: 40; pointer-events: none; animation: hf-in .16s; }
@keyframes hf-in { from { opacity: 0; transform: scale(.96); } }
.hf-note { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 5px; width: 220px; padding: 16px 18px; border-radius: 22px 18px 24px 16px; } .hf-note b { font-family: var(--font-display); font-size: 19px; }

/* Before a run. */
.hf-title { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; }
.hf .hf-name { display: flex; gap: .55em; margin-top: 34px; font-size: 128px; color: var(--game-bone); text-shadow: 0 0 1.5px var(--game-bone), 0 6px 30px var(--game-abyss); } .hf-name > span { display: flex; gap: .16em; } .hf-name i { font-style: normal; display: block; }
.hf-hook { margin-top: 8px !important; text-align: center; font-family: var(--font-display); font-size: 24px; line-height: 1.3; text-shadow: 0 2px 16px var(--game-abyss); }
.hf-ways { position: absolute; bottom: 40px; display: flex; align-items: flex-end; gap: 22px; }
.hf-ways > p { align-self: center; font-family: var(--font-display); font-size: 21px; }
.hf-new { display: flex; flex-direction: column; align-items: center; gap: 6px; } .hf-new > small { font-family: var(--font-display); font-size: 16px; opacity: .8; } .hf-new > span { display: flex; gap: 12px; }
.hf-corner { position: absolute; top: 12px; right: 16px; display: flex; }
.hf-which { display: grid; line-height: 1.1; text-align: left; } .hf-ways .hf-which > small { font-size: 13px; font-weight: 400; opacity: .85; white-space: nowrap; }
/* A tooltip here is held by a right click; its words for the keyboard are a machine's. */
[data-tip-hold-key] { display: none; }
.hf-notice { position: absolute; bottom: 10px; font-size: 13px; opacity: .6; }

/* The chart. */
.hf-chart { position: absolute; left: 0; width: 100%; height: calc(100% + var(--bar)); color: var(--game-ink); }
.hf-sheet { position: absolute; left: 28px; font-family: var(--font-display); font-style: italic; font-size: 17px; opacity: .8; }
.hf-act { position: absolute; text-align: center; font-family: var(--font-display); font-size: 21px; line-height: 1.25; }
.hf-lanes { position: absolute; inset: 0; }
.hf-lanes path { fill: none; stroke-linecap: round; }
.hf-lanes .under { stroke: ${T("chalk", 40)}; stroke-width: 6; }
.hf-lanes .lane { stroke: ${T("ink", 52)}; stroke-width: 1.7; stroke-dasharray: 1.5 6; }
.hf-lanes .tick { stroke: var(--game-ink); stroke-width: 2.4; opacity: .7; }
.hf-lanes .rope { stroke: var(--game-wine); stroke-width: 2.2; }
.hf-lanes g[data-lit="true"] .lane { stroke: var(--game-wine); stroke-width: 4.5; stroke-dasharray: none; }
.hf-lanes g[data-lit="true"] .under { stroke: ${T("chalk", 85)}; stroke-width: 10; }
.hf-lanes g[data-lit="true"] .tick { stroke: var(--game-wine); stroke-width: 4; opacity: 1; }
.hf-stop-at, .hf .hf-stop { position: absolute; display: grid; place-items: center; place-content: center; }
.hf-stop-at > .hf-stop { inset: 0; width: 100%; height: 100%; }
.hf-stop { color: var(--game-ink); transition: transform .15s; }
.hf-stop[data-lit="true"], .hf-stop:hover:not(span) { transform: scale(1.14); }
.hf-stop[data-open="false"] { opacity: .74; }
.hf-spent { width: 15px; height: 15px; border-radius: 50%; border: 2px solid ${T("ink", 48)}; background: ${T("chalk", 40)}; }
.hf-stop[data-here="true"] .hf-spent { width: 19px; height: 19px; border: 3px solid var(--game-wine); background: var(--game-chalk); box-shadow: 0 0 0 3px ${T("chalk", 60)}; }
.hf-buoy { display: grid; place-items: center; width: 50px; height: 50px; border-radius: 52% 48% 50% 50%; color: var(--game-teal); background: radial-gradient(circle at 36% 28%, var(--game-white), var(--game-bone) 70%); box-shadow: 0 0 0 1.6px ${T("teal", 70)}, 0 4px 9px ${T("abyss", 34)}; }
.hf-stop[data-lit="true"] .hf-buoy { box-shadow: 0 0 0 3px var(--game-wine), 0 5px 12px ${T("abyss", 40)}; }
.hf-fleet { position: relative; display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 0 2px; color: var(--game-steel); filter: drop-shadow(0 0 2px ${T("chalk", 90)}) drop-shadow(0 0 5px ${T("chalk", 70)}); width: max-content; max-width: 118px; }
/* A press on a fleet that is larger than its stop belongs to whatever lies there. */
.hf-stop > * { pointer-events: none; } .hf-fleet .hf-mark { position: absolute; right: 1px; bottom: -4px; color: var(--game-wine); }
.hf-stop[data-lit="true"] .hf-fleet { color: var(--game-hurt); }
.hf-city { position: absolute; text-align: center; color: var(--game-ink); } .hf-city b { display: block; font-family: var(--font-display); font-size: 21px; line-height: 1; margin-top: 2px; } .hf-city small { display: block; font-size: 14px; line-height: 1.15; margin-top: 3px; text-wrap: balance; }
.hf-city { padding: 6px 6px 5px; background: var(--game-white); box-shadow: 0 5px 14px ${T("abyss", 42)}; transform: rotate(1.6deg); } .hf-city > span { display: grid; overflow: hidden; background: #0c1216 58% 24% / 190%; } .hf-city > span > i { background: #06090c; opacity: 0; filter: blur(3px); margin: -3px; transition: opacity 1s; } .hf-city > span > i[data-lit="false"] { opacity: .86; } .hf-city > span > i[data-goes="true"] { animation: hf-goes .55s infinite alternate; } @keyframes hf-goes { from { opacity: .1; } to { opacity: .8; } }
.hf-strip { position: absolute; left: 190px; width: fit-content; min-width: 470px; max-width: calc(100% - 214px); bottom: 16px; height: 190px; padding: 16px 24px; display: flex; gap: 30px; align-items: stretch; border-radius: 14px 20px 12px 22px / 18px 12px 20px 14px; }
.hf[data-page="chart"] .hf-undo { color: var(--game-ink); max-width: 158px; text-align: left; bottom: 74px; }
.hf-strip section { min-width: 0; } .hf-strip h2 { font-size: 27px; } .hf-strip h3 { font-size: 16px; opacity: .72; margin-bottom: 6px !important; }
.hf-there { flex: 0 0 240px; display: flex; flex-direction: column; gap: 6px; } .hf-there[data-full="true"] { flex-basis: 330px; gap: 4px; }
.hf-cost-days { font-family: var(--font-display); font-size: 19px; } .hf-cost-days span { opacity: .75; }
.hf-strip[data-tight="true"] { gap: 20px; padding: 16px 20px; } .hf-strip[data-tight="true"] .hf-there { flex-basis: 206px; font-size: 14px; } .hf-strip[data-tight="true"] .hf-there[data-full="true"] { flex-basis: 296px; } .hf-strip[data-tight="true"] .hf-cost-days { font-size: 17px; } .hf-strip[data-tight="true"] .hf-pays { flex-basis: 176px; font-size: 14px; }
.hf-who { flex: 0 0 auto; display: flex; align-items: center; justify-content: center; gap: 4px 14px; color: var(--game-steel); } .hf-who > span { display: flex; flex-direction: column; align-items: center; } .hf-who b { font-size: 14px; max-width: 130px; text-align: center; line-height: 1.1; } .hf-who .hf-times { opacity: 1; font-style: normal; font-size: 1em; }
.hf-own { font-size: 17px; margin-top: -5px !important; }
.hf-who[data-crowd="true"] { flex-wrap: wrap; align-content: center; justify-content: flex-start; gap: 4px 10px; } .hf-who[data-crowd="true"] > span { width: 111px; } .hf-strip[data-tight="true"] .hf-who[data-crowd="true"] { gap: 4px 6px; } .hf-strip[data-tight="true"] .hf-who[data-crowd="true"] > span { width: 104px; } .hf-who[data-crowd="true"] b { font-size: 13px; line-height: 1; }
.hf-may { flex: 1 1 auto; } .hf-may .hf-row { flex-wrap: wrap; justify-content: flex-start; align-items: flex-start; gap: 4px 8px; }
.hf-stamp { display: flex; flex-direction: column; align-items: center; gap: 2px; color: var(--game-ink); } .hf-stamp > b { font-family: var(--font-display); line-height: 1; min-height: 2em; text-align: center; }
.hf-pays { flex: 0 0 210px; font-size: 15px; }
.hf-legend { width: 1400px; max-width: 100%; list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px 26px; flex: 1; } .hf-legend li { display: flex; align-items: center; gap: 12px; } .hf-legend li > :first-child { flex: 0 0 56px; justify-content: center; color: var(--game-teal); display: flex; } .hf-legend .hf-fleet { color: var(--game-steel) !important; } .hf-legend b { display: block; font-family: var(--font-display); font-size: 17px; } .hf-legend small { display: block; line-height: 1.2; }
.hf-legend li.hf-next { display: block; align-self: center; } .hf-legend li.hf-next > * { display: block; color: inherit; } .hf-legend .hf-next b { font-family: inherit; font-size: 16px; line-height: 1.2; color: var(--game-ink); } .hf-legend .hf-next b + b { margin-top: 5px; } .hf-legend .hf-next:has(> :nth-child(3)) b { font-size: 14.5px; } .hf-legend .hf-next b:nth-child(3) { margin-top: 3px; } .hf-legend .hf-next .hf-bad { color: var(--game-wine); } .hf-legend .hf-next small { font-size: 14px; opacity: .8; }

/* After a fight. */
.hf-wrecks { left: 0; right: 0; display: flex; justify-content: center; gap: 44px; }
.hf-wreck { display: flex; flex-direction: column; align-items: center; gap: 8px; } .hf-wreck h2 { font-size: 20px; text-shadow: 0 1px 8px var(--game-abyss); max-width: 260px; text-align: center; }
.hf-offers { display: flex; flex-direction: column; align-items: center; gap: 8px; } .hf-offers[inert] { visibility: hidden; } .hf-wreck[data-fate]:not([data-fate="held"]) { opacity: .5; }
.hf-held { position: relative; display: block; color: #0e1216; filter: drop-shadow(0 0 1px #9fb0bd) drop-shadow(0 6px 8px ${T("abyss", 60)}); }
.hf-else { gap: 12px; margin-top: 4px; white-space: nowrap; } .hf-else[data-lies="column"] { flex-direction: column; align-items: center; gap: 5px; } .hf .hf-else .hf-plain { flex-direction: row; gap: 9px; min-height: 40px; font-size: 18px; padding: 2px 18px 4px; } .hf-else .hf-good { font-family: var(--font-body); font-weight: 700; font-size: 15px; } .hf .hf-else[data-lies="small"] { gap: 8px; } .hf .hf-else[data-lies="small"] .hf-plain { font-size: 15.5px; gap: 6px; padding: 2px 12px 4px; } .hf-else[data-lies="small"] .hf-good { font-size: 13px; }
.hf-fated { display: grid; } .hf-fated > * { grid-area: 1 / 1; } .hf-fate { text-align: center; font-family: var(--font-display); font-style: italic; font-size: 20px; }

/*
 * Whoever asks to come aboard, and nobody. Columns of one width, and their rows are the page's: all stand on one line, and
 * what each does and costs lies beside what the others do. No boxes: the light of the pod makes the place, and nobody has
 * the same light. What it costs is set as large as what it does. (Asked for by the lead, 2026-12-22.)
 */
.hf[data-page="aboard"] .hf-main { --bone: #ece5d8; --dim: #a3abb1; --does: #a9d3c6; --costs: #f0917f; color: var(--bone); font-family: Barlow, var(--font-body); }
.hf-asked { position: absolute; left: 42px; right: 42px; top: 4px; display: flex; align-items: baseline; gap: 22px; } .hf .hf-asked h1 { font: 600 38px/1.1 Spectral, var(--font-display); } .hf-asked p { margin: 0; font-size: 18px; color: var(--dim); }
.hf-askers { position: absolute; inset: 48px 34px 70px; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 460px)); grid-template-rows: minmax(0, 1fr) repeat(5, auto); justify-content: center; column-gap: 22px; }
.hf-askers > .hf-choice, .hf .hf-asker { display: grid; grid-row: 1 / -1; grid-template-rows: subgrid; min-width: 0; } .hf .hf-asker { width: 100%; padding: 0 8px; text-align: left; font: 400 18px/1.28 Barlow, var(--font-body); transition: opacity .2s; }
.hf-lit { position: relative; min-height: 0; } .hf-lit::before, .hf-lit::after { content: ""; position: absolute; pointer-events: none; transition: opacity .2s; }
.hf-lit::before { inset: 0 16% 4px; opacity: .75; transform: perspective(420px) rotateX(38deg); transform-origin: 50% 100%; background: radial-gradient(50% 120% at 50% 100%, rgb(206 224 232 / .26), rgb(206 224 232 / .1) 55%, transparent); mask-image: linear-gradient(180deg, transparent, #000 45%, #000 90%, transparent); }
.hf-lit::after { left: -2%; right: -2%; bottom: -12px; height: 44px; opacity: .8; background: radial-gradient(50% 50%, rgb(206 224 232 / .34), rgb(206 224 232 / .1) 55%, transparent); }
.hf-lit img { position: absolute; z-index: 1; inset: 0 -10px; width: calc(100% + 20px); height: 100%; object-fit: contain; object-position: 50% 100%; transform-origin: 50% 100%; transition: transform .3s cubic-bezier(.2, .7, .2, 1); } .hf-lit img[data-is="face"] { inset: 0; margin: auto auto 0; width: auto; height: 96%; max-width: 100%; aspect-ratio: 4 / 5; object-fit: cover; mask-image: radial-gradient(closest-side, #000 62%, transparent); }
.hf .hf-asker > b { font: 600 32px/1.1 Spectral, var(--font-display); margin-top: 12px; } .hf .hf-asker > small { font-size: 17px; color: var(--dim); } .hf-asker > small::first-letter { text-transform: uppercase; }
.hf-asker > q { quotes: none; font: italic 400 19px/1.25 Spectral, var(--font-display); margin: 4px 0 8px; text-wrap: pretty; }
.hf-does, .hf-costs { display: grid; grid-template-columns: 54px 1fr; align-content: start; text-wrap: pretty; } .hf-does { border-top: 1px solid rgb(236 229 216 / .2); padding: 8px 0 6px; } :is(.hf-does, .hf-costs) > i { font-style: normal; font-weight: 600; } .hf-does > i { color: var(--does); } .hf-costs > i { color: var(--costs); }
.hf-askers:has(.hf-asker:is(:hover, :focus-visible)) .hf-asker:not(:hover, :focus-visible) { opacity: .5; } .hf-asker:is(:hover, :focus-visible) .hf-lit::before, .hf-asker:is(:hover, :focus-visible) .hf-lit::after { opacity: 1; } .hf-asker:is(:hover, :focus-visible) img { transform: scale(1.025); }
.hf-person { display: flex; align-items: center; gap: 14px; text-align: left; font-family: var(--font-body); font-weight: 400; } .hf-person b { display: block; font-family: var(--font-display); font-size: 19px; }

/* Stops. */
.hf-port { left: 0; right: 0; display: grid; justify-content: center; }
.hf-corner-head { position: absolute; left: 48px; top: 12px; font-size: 40px; text-shadow: 0 2px 14px ${T("abyss", 85)}; }
.hf-port .hf-choice { height: 100%; } .hf .hf-slip { width: 100%; height: 100%; display: flex; flex-direction: column; gap: 6px; padding: 12px; text-align: left; color: var(--game-ink); background: linear-gradient(172deg, var(--game-chalk), var(--game-bone) 38%, #ddd3c3); box-shadow: 0 1px 0 ${T("white", 70)} inset, 0 14px 34px ${T("abyss", 42)}, 0 2px 5px ${T("abyss", 38)}; border-radius: 6px 14px 8px 16px; font-family: var(--font-body); font-weight: 400; font-size: 15px; transition: transform .15s; }
.hf-slip:hover:not(:disabled) { transform: translateY(-4px); }
.hf .hf-slip:disabled { background: #a9a8a2; } .hf-slip:disabled .hf-goods, .hf-slip:disabled .hf-photo { filter: saturate(.3) brightness(.74); } .hf-slip-head small[data-why] { opacity: 1; font-weight: 700; color: #a01212; } .hf-slip-head small[data-why="done"] { color: var(--game-ink); }
.hf-slip-head { display: flex; align-items: center; gap: 12px; } .hf-slip-head b { display: block; font-family: var(--font-display); font-size: 19px; line-height: 1.08; } .hf-slip-head small { color: var(--game-faded); font-size: 15px; }
.hf-goods { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.hf-price { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; } .hf-price > span { display: flex; flex-direction: column; gap: 5px; } .hf-price > b { font-size: 13.5px; text-align: center; line-height: 1.1; } .hf-price[data-poor="true"] { color: var(--game-hurt); } .hf-price[data-poor="true"] > span { opacity: .45; }
.hf-deed-pic { width: 36%; position: absolute; left: 4%; top: 8%; bottom: 8%; display: grid; place-items: center; color: var(--game-wine); }
.hf-days { font-family: var(--font-display); font-weight: 400; }
.hf-still { gap: 34px; } .hf .hf-deed { position: relative; width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 9px; padding: 18px 34px; text-align: center; color: var(--game-ink); font-family: var(--font-body); font-weight: 400; font-size: 17px; filter: drop-shadow(0 14px 18px ${T("abyss", 55)}); transition: transform .2s; } .hf-deed > :not(.hf-hide) { position: relative; }
.hf-deed:hover:not(:disabled) { transform: translateY(-6px); } .hf-deed .hf-mark { color: var(--game-wine); } .hf-deed b { font-family: var(--font-display); font-size: 27px; } .hf-deed .hf-good { font-weight: 700; font-size: 21px; } .hf .hf-deed:disabled { filter: saturate(.12) brightness(.72); } .hf-deed .hf-takes { font-weight: 700; font-size: 20px; color: #a3172b; } .hf-still .hf-why { font-size: 16px; margin-top: 10px; } .hf-under-row { position: absolute; left: 0; right: 0; bottom: 84px; text-align: center; font-size: 17px; text-shadow: 0 1px 8px ${T("abyss", 90)}; }
.hf-graves { left: 0; right: 0; gap: 14px; } .hf-thing { transition: transform .3s; } .hf-thing[data-lifted="true"] { transform: translateY(-30px); } .hf-thing[data-lifted="true"] .hf-hide .rim { stroke: var(--game-lamp); stroke-width: 4; }
.hf-want { display: flex; justify-content: center; height: 32px; color: #f0cfc2; } .hf-lifting { display: inline-flex; align-items: center; gap: 5px; color: #f0cfc2; } .hf-lifting b { margin-left: 10px; font-family: var(--font-display); font-weight: 400; color: var(--game-chalk); } .hf-lifting em { margin-left: 12px; color: #ffb4a8; }
.hf-stack { display: grid; grid-template-columns: auto auto; gap: 5px; } .hf-heap .hf-mark { color: var(--game-wine); } .hf-heap { position: absolute; left: 7%; top: 5%; display: grid; place-items: center; width: 86%; height: 42%; opacity: 1; color: #6f7f78; }
.hf-signal { left: 50%; transform: translateX(-50%); width: min(1480px, 93%); bottom: 82px; display: flex; gap: 34px; padding: 22px; border-radius: 10px 18px 12px 20px; }
.hf-scene { margin: 0; flex: 0 0 auto; aspect-ratio: 3 / 2; height: 100%; max-width: 47%; background: #cfc8ba center / cover; border-radius: 5px 9px 6px 10px; } .hf-scene[data-photo="true"] { aspect-ratio: 4 / 5; } .hf-signal > div { flex: 1; display: flex; flex-direction: column; padding: 8px 10px 4px 0; } .hf-signal h1 { font-size: 36px; } .hf-signal p { font-size: 18px; line-height: 1.45; margin-top: 12px; }
.hf-story { position: absolute; top: 14px; bottom: 92px; right: 5%; width: 37%; display: flex; flex-direction: column; justify-content: center; text-shadow: 0 1px 12px ${T("abyss", 90)}; } .hf-story h1 { font-size: 46px; } .hf-story p { font-size: 20px; line-height: 1.46; margin-top: 14px; } .hf-story .hf-seen { order: 1; font-family: var(--font-display); font-style: italic; opacity: .82; margin-top: 10px; } .hf-story h1 ~ * { order: 2; } .hf-story .hf-choices { order: 3; margin-top: 30px; } .hf-story .hf-why { text-align: left; font-size: 15px; } .hf-story .hf-good:not(.hf-answer *) { color: #a9e3d3; } .hf .hf-story .hf-answer { text-shadow: none; color: var(--game-ink); background: linear-gradient(174deg, var(--game-chalk), var(--game-linen)); box-shadow: 0 5px 16px ${T("abyss", 40)}; }
.hf-choices { margin-top: auto; padding-top: 14px; display: flex; flex-direction: column; gap: 10px; } .hf-choices .hf-choice { display: block; } .hf .hf-answer { width: 100%; display: flex; flex-direction: column; gap: 6px; text-align: left; padding: 11px 20px 12px; font-size: 22px; background: ${T("linen", 62)}; border-radius: 10px 14px 8px 16px; } .hf-answer:hover:not(:disabled) { background: #f3d9cf; } .hf-answer > span { font-family: var(--font-body); font-weight: 700; font-size: 18px; line-height: 1.25; } .hf-answer em { display: block; } .hf .hf-answer:disabled { opacity: .55; } .hf-signal .hf-why { text-align: left; color: var(--game-hurt); text-shadow: none; }
.hf-mends { font-size: 19px; margin-top: 12px; }

/* The end. */
.hf-end { position: absolute; inset: 0 0 84px; } .hf-end > * { position: absolute; } .hf-end { text-shadow: 0 1px 12px ${T("abyss", 90)}; }
.hf-told { left: 5%; top: 5%; bottom: 128px; width: 38%; display: flex; flex-direction: column; justify-content: center; } .hf-told h1 { font-size: 72px; line-height: 1; margin-bottom: 14px; } .hf-told h1 small { display: block; font-size: 21px; font-weight: 400; margin-top: 10px; opacity: .88; } .hf-told p { font-size: 20px; line-height: 1.44; margin-top: 10px; } .hf-told .hf-scene { flex-shrink: 1; min-height: 110px; height: auto; width: 88%; margin: 4px 0 8px; }
.hf-before { margin: 0; right: 7%; top: 4px; width: 35%; height: 29%; } .hf-before > span { display: block; width: 100%; height: 100%; background: no-repeat center / contain; filter: saturate(.55) brightness(.9); } .hf-before figcaption, .hf-after { font-family: var(--font-display); font-style: italic; font-size: 19px; padding: 2px 14px 4px; border-radius: 16px; background: ${T("abyss", 62)}; } .hf-before figcaption { position: absolute; left: 0; top: 80%; } .hf-after { left: 53%; bottom: 128px; }
.hf-end > .hf-sums { left: 4%; right: 4%; bottom: 14px; }
.hf-sums { list-style: none; margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; gap: 40px; } .hf-sums li { display: flex; align-items: center; gap: 9px; } .hf-sums li > b { font-family: var(--font-display); font-size: 40px; } .hf-sums li > span { max-width: 110px; line-height: 1.15; } .hf-went em { max-width: 260px; }

/* All of her. */
.hf-her-top { position: absolute; left: 34px; right: 30px; top: 18px; display: flex; align-items: center; gap: 18px; text-shadow: 0 1px 8px ${T("abyss", 70)}; } .hf-her-top h1 { font-size: 40px; } .hf-her-crew { flex: 1; display: flex; justify-content: flex-end; gap: 4px; }
.hf-arm-mark { color: var(--game-flesh); }
.hf-pair { position: absolute; z-index: 60; inset: 0; display: flex; align-items: center; justify-content: center; gap: 40px; background: ${T("abyss", 78)}; backdrop-filter: blur(7px); } .hf-pair figure { margin: 0; } .hf-pair figcaption { text-align: center; font-family: var(--font-display); font-weight: 700; font-size: 21px; margin-bottom: 12px; min-height: 26px; } .hf-pair figure[data-now="true"] figcaption { color: var(--game-lamp); }

/* The stand-in fight. */
.hf-table { position: absolute; inset: 0; } .hf-foes { position: absolute; right: 40px; top: 30px; display: flex; flex-direction: column; gap: 14px; align-items: flex-end; } .hf-foe-at { display: grid; grid-template-columns: auto 220px; column-gap: 18px; align-items: center; color: #0c1014; filter: drop-shadow(0 0 1px #a8b8c2); } .hf-foe-at > .hf-foe { grid-row: 1 / 5; } .hf-foe-at b, .hf-foe-at > span { color: var(--game-chalk); } .hf-foe-at > b { font-size: 19px; } .hf-foe-at .hf-bad { color: #ff9384; font-weight: 700; } .hf-foe-at .hf-hand { display: inline; } .hf-foe-at .hf-row { justify-content: flex-start; gap: 8px; } .hf .hf-foe-at .hf-plain { min-height: 30px; font-size: 15px; padding: 1px 12px 3px; }
.hf-foe-at[data-down="true"] { opacity: .55; } .hf-foe-at[data-gone="true"] { opacity: .2; } .hf-foe-at[data-target="true"] { cursor: crosshair; outline: 3px solid var(--game-lamp); outline-offset: 6px; border-radius: 8px; }
.hf-state { position: absolute; left: 40px; bottom: 370px; display: flex; align-items: center; gap: 16px; color: #f0cfc2; } .hf-state > span { display: flex; } .hf-hand-row { position: absolute; left: 0; right: 0; bottom: 88px; display: flex; justify-content: center; gap: 14px; } .hf-hand-row button[data-picked="true"] { transform: translateY(-22px); }

/* The shell's own sheets and its tips. */
.tip { font-family: var(--font-body); border: none !important; border-radius: 12px 10px 14px 9px !important; background: var(--game-chalk); box-shadow: 0 8px 24px ${T("abyss", 50)} !important; } .tip .display { font-family: var(--font-display); font-weight: 700; text-transform: none !important; letter-spacing: 0 !important; }

/* A phone on its side. */
.hf[data-form="phone"] { font-size: 12px; }
.hf[data-form="phone"] .hf-bar { gap: 9px; padding: 0 8px; } .hf[data-form="phone"] .hf-bar b { font-size: 15px; } .hf[data-form="phone"] .hf-blood { width: auto; } .hf[data-form="phone"] .hf-blood .hf-vessel { flex: none; width: 44px; } .hf[data-form="phone"] .hf-blood small { display: none; }
.hf[data-form="phone"] .hf-rack { width: 15.5px; height: 14px; } .hf[data-form="phone"] .hf-racks { gap: 1px !important; } .hf[data-form="phone"] .hf-bud { width: 10px; height: 9px; } .hf[data-form="phone"] .hf-windows { grid-template-columns: repeat(10, 4px) 5px; gap: 1.5px 2px; } .hf[data-form="phone"] .hf-windows i { height: 4px; }
.hf[data-form="phone"] .hf-more { font-size: 12px; } .hf[data-form="phone"] .hf-day { font-size: 12px; } .hf[data-form="phone"] .hf-open { min-width: 34px !important; height: 38px; } .hf[data-form="phone"] .hf-bar .hf-open + .hf-open { margin-left: -8px; }
.hf[data-form="phone"] .hf-head { top: 0; height: 24px; flex-direction: row; justify-content: center; align-items: baseline; gap: 12px; } .hf[data-form="phone"] .hf-head h1 { font-size: 18px; } .hf[data-form="phone"] .hf-head p { font-size: 12px; }
.hf[data-form="phone"] .hf-foot { bottom: 5px; gap: 10px; } .hf[data-form="phone"] :is(.hf-go, .hf-plain, .hf-undo) { min-height: 38px; font-size: 15px; padding: 2px 15px 3px; } .hf[data-form="phone"] .hf-undo { left: 6px; bottom: 4px; padding: 2px 8px 3px; } .hf[data-form="phone"] .hf-undo small { display: none; } .hf[data-form="phone"][data-page="chart"] .hf-undo { bottom: 4px; }
.hf[data-form="phone"] .hf-offer { gap: 12px; } .hf[data-form="phone"] .hf-many { padding: 0 12px; }
.hf[data-form="phone"] .hf-tag { font-size: 13px; margin-bottom: 2px; }
.hf[data-form="phone"] .hf-hook { font-size: 14px; margin-top: 2px !important; } .hf[data-form="phone"] .hf-name { font-size: 54px; margin-top: 8px; } .hf[data-form="phone"] .hf-ways { bottom: 14px; gap: 12px; } .hf[data-form="phone"] .hf-new > small { display: none; } .hf[data-form="phone"] .hf-corner { top: 4px; right: 6px; }
.hf[data-form="phone"] .hf-act { font-size: 13px; } .hf[data-form="phone"] .hf-buoy { width: 32px; height: 32px; } .hf[data-form="phone"] .hf-spent { width: 10px; height: 10px; } .hf[data-form="phone"] .hf-fleet { max-width: 76px; } .hf[data-form="phone"] .hf-city b { font-size: 12px; } .hf[data-form="phone"] .hf-city small { font-size: 10.5px; }
.hf[data-form="phone"] .hf-strip { width: 470px; height: auto; max-height: 292px; left: auto; right: 10px; bottom: auto; top: 6px; padding: 10px 14px; flex-direction: column; gap: 6px; } .hf[data-form="phone"] .hf-strip[data-left="true"] { right: auto; left: 10px; } .hf[data-form="phone"] .hf-strip h2 { font-size: 17px; } .hf[data-form="phone"] .hf-strip h3 { font-size: 12px; margin-bottom: 2px !important; } .hf[data-form="phone"] .hf-cost-days { font-size: 14px; } .hf[data-form="phone"] .hf-there { flex: none; gap: 2px; } .hf[data-form="phone"] .hf-who { gap: 2px 10px; max-width: none; } .hf[data-form="phone"] .hf-who > span { flex-direction: row; gap: 5px; } .hf[data-form="phone"] .hf-who b { font-size: 11px; } .hf[data-form="phone"] .hf-may .hf-row { gap: 4px 8px; }
.hf[data-form="phone"] .hf-wrecks { gap: 14px; } .hf[data-form="phone"] .hf-wreck { gap: 2px; } .hf[data-form="phone"] .hf-wreck h2 { font-size: 12px; } .hf[data-form="phone"] .hf-held { display: none; } .hf[data-form="phone"] .hf-else .hf-plain { min-height: 34px; font-size: 13px; padding: 1px 11px 2px; } .hf[data-form="phone"] .hf-else .hf-good { font-size: 11.5px; }
.hf[data-form="phone"] .hf-asked { left: 104px; right: 12px; top: auto; bottom: 8px; gap: 10px; } .hf[data-form="phone"] .hf-asked h1 { font-size: 17px; white-space: nowrap; } .hf[data-form="phone"] .hf-asked p { font-size: 12px; } .hf[data-form="phone"][data-page="aboard"] .hf-says { display: none; }
.hf[data-form="phone"] .hf-askers { inset: 0 8px 38px; column-gap: 6px; } .hf[data-form="phone"] .hf-asker { padding: 0 4px; font-size: 12.5px; line-height: 1.16; } .hf[data-form="phone"] .hf-asker > b { font-size: 18px; margin-top: 3px; } .hf[data-form="phone"] .hf-asker > small { font-size: 12px; } .hf[data-form="phone"] .hf-asker > q { font-size: 12.5px; line-height: 1.12; margin: 0 0 3px; } .hf[data-form="phone"] :is(.hf-does, .hf-costs) { grid-template-columns: 36px 1fr; } .hf[data-form="phone"] .hf-does { padding: 3px 0 2px; } .hf[data-form="phone"] .hf-lit::after { height: 18px; bottom: -5px; }
.hf[data-form="phone"] .hf-corner-head { left: 14px; top: 4px; font-size: 20px; } .hf[data-form="phone"] .hf-slip { padding: 5px; gap: 2px; font-size: 11px; } .hf[data-form="phone"] .hf-slip-head { gap: 5px; } .hf[data-form="phone"] .hf-slip-head b { font-size: 12px; } .hf[data-form="phone"] .hf-slip-head small { font-size: 10.5px; } .hf[data-form="phone"] .hf-goods { gap: 2px; } .hf[data-form="phone"] .hf-price { gap: 3px; } .hf[data-form="phone"] .hf-price > span { gap: 2px; } .hf[data-form="phone"] .hf-price > b { display: none; } .hf[data-form="phone"] .hf-person { gap: 7px; } .hf[data-form="phone"] .hf-person b { font-size: 13px; }
.hf[data-form="phone"] .hf-still { gap: 16px; } .hf[data-form="phone"] .hf-under-row { bottom: 46px; font-size: 12px; } .hf[data-form="phone"] .hf-deed .hf-takes { font-size: 14px; } .hf[data-form="phone"] .hf-wide .hf-words > b { font-size: 1.14em; } .hf[data-form="phone"] .hf-deed-pic { width: 27%; } .hf[data-form="phone"] .hf-deed-pic ~ .hf-words { left: 33%; } .hf[data-form="phone"] .hf-deed { gap: 3px; font-size: 12px; padding: 8px 16px; } .hf[data-form="phone"] .hf-deed b { font-size: 17px; } .hf[data-form="phone"] .hf-deed .hf-good { font-size: 14px; }
.hf[data-form="phone"] .hf-graves { gap: 6px; } .hf[data-form="phone"] .hf-salvage .hf-words { top: 40% !important; } .hf[data-form="phone"] .hf-heap { height: 34%; } .hf[data-form="phone"] .hf-heap .hf-mark { width: 32px; height: 32px; } .hf[data-form="phone"] .hf-want { height: 18px; } .hf[data-form="phone"] .hf-thing[data-lifted="true"] { transform: translateY(-9px); }
.hf[data-form="phone"] .hf-signal { bottom: 46px; gap: 14px; padding: 10px; } .hf[data-form="phone"] .hf-story { top: 4px; bottom: 46px; right: 14px; width: 45%; } .hf[data-form="phone"] .hf-story h1 { font-size: 20px; } .hf[data-form="phone"] .hf-story p { font-size: 12.5px; line-height: 1.3; margin-top: 5px; } .hf[data-form="phone"] .hf-story .hf-choices { margin-top: 9px; } .hf[data-form="phone"] .hf-says { font-size: 11.5px; left: 104px; bottom: 6px; max-width: 22%; } .hf[data-form="phone"] .hf-signal h1 { font-size: 18px; } .hf[data-form="phone"] .hf-signal p { font-size: 12.5px; line-height: 1.26; margin-top: 3px; } .hf[data-form="phone"] .hf-choices { gap: 6px; } .hf[data-form="phone"] .hf-answer { padding: 7px 10px; font-size: 14px; min-height: 40px; } .hf[data-form="phone"] .hf-answer > span { font-size: 11.5px; } .hf[data-form="phone"] .hf-signal .hf-answer { padding: 3px 10px 4px; gap: 0; min-height: 0; font-size: 13px; line-height: 1.2; } .hf[data-form="phone"] .hf-signal .hf-answer > span { line-height: 1.18; } .hf[data-form="phone"] .hf-signal .hf-answer em { display: inline; } .hf[data-form="phone"] .hf-signal .hf-answer em + em { margin-left: .5em; } .hf[data-form="phone"] .hf-signal .hf-scene { max-width: 36%; } .hf[data-form="phone"] .hf-signal .hf-choices { padding-top: 6px; gap: 5px; } .hf[data-form="phone"] .hf-signal > div { padding: 2px 4px 0 0; }
.hf[data-form="phone"] .hf-end { bottom: 44px; } .hf[data-form="phone"] .hf-told { top: 0; bottom: 50px; left: 14px; width: 44%; } .hf[data-form="phone"] .hf-told h1 { font-size: 26px; margin: 0; } .hf[data-form="phone"] .hf-told h1 small { font-size: 12px; margin: 2px 0 0; } .hf[data-form="phone"] .hf-told p { font-size: 11.5px; line-height: 1.25; margin-top: 4px; } .hf[data-form="phone"] .hf-told .hf-scene { display: none; } .hf[data-form="phone"] :is(.hf-before figcaption, .hf-after) { font-size: 11.5px; } .hf[data-form="phone"] .hf-before { top: 2px; } .hf[data-form="phone"] .hf-end > .hf-sums { bottom: 0; } .hf[data-form="phone"] .hf-sums { gap: 16px; } .hf[data-form="phone"] .hf-sums li { gap: 5px; } .hf[data-form="phone"] .hf-sums li > b { font-size: 20px; } .hf[data-form="phone"] .hf-sums li > span { max-width: 94px; } .hf[data-form="phone"] .hf-after { bottom: 42px; }
.hf[data-form="phone"] .hf-her-top { top: 4px; left: 12px; right: 8px; gap: 10px; } .hf[data-form="phone"] .hf-her-top h1 { font-size: 20px; } .hf[data-form="phone"] .hf-pair { gap: 12px; } .hf[data-form="phone"] .hf-pair figcaption { font-size: 14px; margin-bottom: 5px; min-height: 17px; }
.hf[data-form="phone"] .hf-foes { right: 10px; top: 4px; gap: 4px; } .hf[data-form="phone"] .hf-foe-at { grid-template-columns: auto 170px; column-gap: 8px; } .hf[data-form="phone"] .hf-foe-at > b { font-size: 12px; } .hf[data-form="phone"] .hf-foe-at .hf-plain { min-height: 28px; font-size: 12px; padding: 0 9px; } .hf[data-form="phone"] .hf-hand-row { bottom: 46px; gap: 6px; } .hf[data-form="phone"] .hf-state { left: 12px; bottom: 170px; gap: 8px; } .hf[data-form="phone"] .hf-hand-row button[data-picked="true"] { transform: translateY(-8px); }
@media (prefers-reduced-motion: reduce) { .hf *, .hf, .hf-place, .hf-place * { animation: none !important; transition: none !important; } }
`;
