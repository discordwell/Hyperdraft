// The stylesheet of the places between cases (office-and-city.md §2 to §8): the office's hotspots, the map's
// districts and pins, a district's stations, the close scene, the case card, the opening and the pencil notes. Written
// only in the skin's custom properties, as the run screens' are (run/style.ts installs it with them).

export const HUB_CSS = `
.hub { position: absolute; inset: 0; background: var(--ink); color: var(--paper); overflow: hidden; }
.hub > [data-region="run-bar"] { position: absolute; left: 0; right: 0; top: 0; z-index: 5; }
.hub-pic { position: absolute; overflow: hidden; }
.hub-pic > img { display: block; width: 100%; height: 100%; object-fit: fill; }
.hub-backdrop { position: absolute; inset: -40px; overflow: hidden; filter: blur(26px) brightness(0.38) saturate(0.8); pointer-events: none; }
.hot { position: absolute; background: transparent; border: 2px solid transparent; border-radius: 6px; padding: 0; cursor: pointer; color: inherit; }
.hot:hover, .hot:focus-visible { border-color: var(--spot); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ink) 35%, transparent), inset 0 0 24px color-mix(in srgb, var(--spot) 25%, transparent); outline: none; }
.hot[disabled], .hot[data-closed="true"] { cursor: default; }
/* Each control's name stands on a small plaque under it at rest, on touch too (hub look, defect 1); hover lights its outline.
   The plaque is part of its button, so pressing it presses the thing (tidy, 2026-12-06: the plaques hung below their
   boxes and let presses through, and STUDY, DECK and CASE FILE did nothing when clicked). */
.hot-label { position: absolute; left: 50%; bottom: -2px; transform: translate(-50%, 100%); display: inline-flex; align-items: center; gap: 4px; font-family: var(--font-display); text-transform: uppercase; letter-spacing: 0.12em; font-size: var(--fs-xs); background: color-mix(in srgb, var(--ink) 86%, transparent); color: var(--paper); border: 1px solid color-mix(in srgb, var(--paper) 40%, transparent); padding: 2px 8px; white-space: nowrap; box-shadow: 0 2px 6px color-mix(in srgb, var(--ink) 40%, transparent); }
.hot:hover .hot-label, .hot:focus-visible .hot-label, .hot[data-lit="true"] .hot-label, .hot.hot-lit .hot-label { background: var(--ink); border-color: var(--spot); }
.hot[data-idle="true"] .hot-label { opacity: 0.6; }
.hot[data-lit="true"], .hot.hot-lit { border-color: var(--spot); box-shadow: 0 0 0 4px color-mix(in srgb, var(--spot) 45%, transparent), inset 0 0 40px color-mix(in srgb, var(--spot) 35%, transparent); }
/* Today's number in ink on the wall calendar's blank pad. */
.cal-pad { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.cal-pad text { font-family: var(--font-display); fill: color-mix(in srgb, var(--ink) 88%, transparent); }
/* The enlarged calendar on its paper: a sheet of twelve days, today ringed in the red pencil. */
[data-region="calendar-big"] { background: var(--paper); color: var(--on-paper); padding: 14px; border: var(--stroke) solid var(--ink); box-shadow: 0 12px 36px color-mix(in srgb, var(--ink) 55%, transparent); cursor: pointer; }
[data-region="calendar-big"] .cal { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; height: auto; }
[data-region="calendar-big"] .cal-day { min-height: 118px; background: transparent; color: var(--on-paper); border: 2px solid var(--ink); }
[data-region="calendar-big"] .cal-day .d { font-size: var(--fs-title); color: var(--on-paper); }
[data-region="calendar-big"] .cal-day[data-past="true"] { opacity: 0.75; }
[data-region="calendar-big"] .cal-day[data-today="true"] { background: transparent; color: var(--on-paper); border: 2px solid var(--ink); box-shadow: inset 0 0 0 4px var(--mark); }
[data-region="calendar-big"] .cal-day[data-today="true"] .fact { color: var(--on-paper); --cut: var(--paper); }
[data-region="calendar-big"] .cal-day .fact { color: var(--on-paper); --cut: var(--paper); }
[data-region="calendar-big"] .cal-thumb { border-color: var(--ink); width: 64px; height: 40px; }
[data-region="calendar-big"] .cal-day > .cal-thumb { width: 100%; height: auto; }
/* A day off asked about before it spends the day (hub look, defect 2). */
.closed-card { position: absolute; right: 4px; top: 4px; background: var(--paper); color: var(--on-paper); font-family: var(--font-display); font-size: var(--fs-2xs); letter-spacing: 0.12em; padding: 1px 6px; border: 2px solid var(--ink); transform: rotate(-6deg); }
.office-night { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 70% 80% at 22% 62%, color-mix(in srgb, var(--ink) 0%, transparent) 0%, color-mix(in srgb, var(--ink) 18%, transparent) 55%, color-mix(in srgb, var(--ink) 52%, transparent) 100%); }
.mini-pin { position: absolute; width: 9px; height: 9px; border-radius: 50%; background: var(--mark); border: 2px solid var(--paper); transform: translate(-50%, -50%); pointer-events: none; }
.mini-pin[data-elite="true"] { box-shadow: 0 0 0 2px var(--mark); }
/* The door's lettering, gilt on the frosted pane and read from inside, reversed. */
.door-letters text { font-family: var(--font-display); fill: color-mix(in srgb, var(--ink) 55%, var(--spot)); opacity: 0.72; }

/* The notebook's page: the day's passages, one at a time (§2, §11.4). */
.page, .station, .page *, .station * { text-transform: none; letter-spacing: normal; }
.page { position: absolute; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden; background: var(--paper); color: var(--on-paper); border: var(--stroke) solid var(--ink); box-shadow: 0 10px 30px color-mix(in srgb, var(--ink) 45%, transparent); padding: 18px 22px 14px; cursor: pointer; text-align: left; font: inherit; }
.page .who { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.notebook-face { display: block; width: 40px; height: 40px; flex: none; border: 2px solid var(--paper); background: var(--paper); overflow: hidden; }
.page .who .face { width: 46px; height: 46px; border: 2px solid var(--ink); flex: none; background: var(--paper); }
.page .joint { font-family: var(--font-type); font-size: var(--fs-sm); opacity: 0.85; }
.page .says { font-family: var(--font-body); font-size: var(--fs-md); line-height: 1.42; margin: 0; }
.page .more { display: flex; justify-content: flex-end; gap: 6px; margin-top: 10px; }
.page .dot { width: 8px; height: 8px; border-radius: 50%; border: 2px solid var(--ink); }
.page .dot[data-on="true"] { background: var(--ink); }
.caption { position: absolute; font-family: var(--font-type); font-size: var(--fs-md); background: color-mix(in srgb, var(--ink) 82%, transparent); color: var(--paper); padding: 6px 12px; }
.ring-ringing { animation: ring 0.15s linear 4; }
@keyframes ring { 0% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } 100% { transform: rotate(0); } }

/* The map (§3). */
.map-district { cursor: pointer; }
.map-district:hover .d-edge, .map-district:focus-visible .d-edge { stroke: var(--spot); stroke-width: 0.004; }
.d-edge { fill: transparent; stroke: color-mix(in srgb, var(--ink) 0%, transparent); stroke-width: 0.002; vector-effect: none; }
.d-busy { fill: color-mix(in srgb, var(--spot) 16%, transparent); }
.d-haze { fill: color-mix(in srgb, var(--ink) 55%, transparent); }
.d-name { position: absolute; transform: translate(-50%, -50%); font-family: var(--font-display); text-transform: uppercase; letter-spacing: 0.14em; font-size: var(--fs-sm); color: var(--paper); background: color-mix(in srgb, var(--ink) 72%, transparent); border: 2px solid transparent; padding: 1px 8px; cursor: pointer; white-space: nowrap; }
.d-name:hover, .d-name:focus-visible { border-color: var(--spot); outline: none; }
.d-name[data-hazed="true"] { opacity: 0.75; font-size: var(--fs-xs); }
/* After the profile's first map a district's name shows only under the pointer or on focus (BUILD-WORDS W8). It takes no
   pointer while quiet, so pointing at the district (its polygon) is what shows it, and nothing flickers under the name. */
.d-name[data-quiet="true"] { pointer-events: none; opacity: 0; }
.d-name[data-quiet="true"][data-shown="true"], .d-name[data-quiet="true"]:focus-visible { opacity: 1; }
.d-name[data-quiet="true"][data-hazed="true"][data-shown="true"] { opacity: 0.75; }
/* The first map: each pin lifts once, in turn (W8), all done within the second an entrance has (the resize sweep reads
   a screen 1.2 s after it opens: a pin still lifting then stood elsewhere on a fresh page than after a resize). */
.pin[data-lift="true"] { animation: pin-lift 0.6s ease-out 1 backwards; animation-delay: calc(min(var(--lift-i, 0), 4) * 90ms + 80ms); }
@keyframes pin-lift { 0%, 100% { transform: translate(-50%, -50%); } 40% { transform: translate(-50%, calc(-50% - 16px)); } }
.pin { position: absolute; width: 46px; height: 46px; transform: translate(-50%, -50%); border-radius: 50%; padding: 0; border: 4px solid var(--spot); background: var(--ink); overflow: visible; cursor: pointer; box-shadow: 0 3px 8px color-mix(in srgb, var(--ink) 50%, transparent); }
.pin > .face { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; }
.pin:hover, .pin:focus-visible { outline: 3px solid var(--spot); outline-offset: 2px; }
.pin[data-dim="true"] { filter: grayscale(0.8) brightness(0.6); }
.pin[data-loose="true"] { transform: translate(-50%, -50%) rotate(14deg); }
.pin[data-arrived="true"] { animation: pin-pulse 0.9s ease-out 1; }
@keyframes pin-pulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--spot) 90%, transparent); } 100% { box-shadow: 0 0 0 22px color-mix(in srgb, var(--spot) 0%, transparent); } }
.pin .pencil-ring { position: absolute; inset: -11px; pointer-events: none; }
.pin .lemon { position: absolute; right: -10px; top: -10px; }
.pin-tag { position: absolute; left: 50%; top: 100%; transform: translate(-50%, 4px); display: flex; gap: 2px; align-items: center; background: var(--paper); color: var(--on-paper); border: 2px solid var(--ink); padding: 1px 4px; white-space: nowrap; pointer-events: none; }
.pin-tag .day-pips { gap: 2px; }
/* A lead's last day: its one dot red (run/style.ts) and the tag's corner curled, a page about to come off (W8). */
.pin[data-last-day="true"] .pin-tag { padding-right: 13px; clip-path: polygon(0 0, calc(100% - 11px) 0, 100% 11px, 100% 100%, 0 100%); }
.pin[data-last-day="true"] .pin-tag::after { content: ""; position: absolute; right: 0; top: 0; width: 11px; height: 11px; background: linear-gradient(to bottom left, transparent 50%, color-mix(in srgb, var(--on-paper) 30%, var(--paper)) 50%); box-shadow: -1px 1px 1px color-mix(in srgb, var(--ink) 50%, transparent); }
.building { position: absolute; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; gap: 2px; }
.building .sign { display: flex; align-items: center; gap: 4px; background: var(--ink); color: var(--paper); border: 3px solid var(--spot); padding: 3px 8px; font-family: var(--font-display); letter-spacing: 0.08em; text-transform: uppercase; font-size: var(--fs-xs); white-space: nowrap; cursor: pointer; }
.building .sign:hover, .building .sign:focus-visible { border-color: var(--spot); outline: none; }
.building .sign:disabled { opacity: 0.55; cursor: default; }
/* The office's boot sign: the iron boot alone; OFFICE shows beside it under the pointer or on focus (W8). */
/* A square hung sign like the buildings' (never round: a round ring is a pin). */
.building .boot-sign { padding: 4px 6px; border-radius: 3px; }
.building .boot-sign .sign-word { display: none; }
.building .boot-sign:hover, .building .boot-sign:focus-visible { padding: 4px 8px; }
.building .boot-sign:hover .sign-word, .building .boot-sign:focus-visible .sign-word { display: inline; }
.building[data-dark="true"] .sign { filter: brightness(0.5); }
.day-line-map { position: absolute; display: flex; gap: 12px; align-items: center; background: color-mix(in srgb, var(--ink) 78%, transparent); padding: 4px 10px; font-family: var(--font-type); font-size: var(--fs-sm); }
.day-strip { position: absolute; display: grid; grid-template-columns: repeat(12, 1fr); gap: 3px; background: color-mix(in srgb, var(--ink) 85%, transparent); padding: 6px; border: 2px solid var(--paper); }
.day-strip span { height: 22px; border: 1px solid var(--paper); display: flex; align-items: center; justify-content: center; font-family: var(--font-display); font-size: 12px; }
.day-strip span[data-past="true"] { opacity: 0.45; text-decoration: line-through; }
.day-strip span[data-today="true"] { background: var(--spot); color: var(--on-spot); }
/* The first map: today's square glows while the pins lift (W8). */
.day-strip span[data-glow="true"] { animation: day-glow 1.1s ease-in-out 3 both; }
@keyframes day-glow { 0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--spot) 80%, transparent); } 50% { box-shadow: 0 0 10px 4px color-mix(in srgb, var(--spot) 80%, transparent); } }
.day-strip span[data-boss="true"] { color: var(--mark); }
.back { position: absolute; z-index: 7; font-family: var(--font-display); letter-spacing: 0.14em; text-transform: uppercase; }
.lead-pop { position: absolute; z-index: 6; }
/* A day off looked at before it is taken (the owner, 2026-12-06): Study, the Fence or Rest over the place. */
.dayoff-look { position: absolute; inset: 0; z-index: var(--z-flight); background: var(--ink); }
.day-mark { display: inline-flex; align-items: center; gap: 6px; font-family: var(--font-display); letter-spacing: var(--track-display); font-size: var(--fs-md); color: var(--paper); background: var(--ink); padding: 2px 8px; border: var(--stroke-hair) solid var(--paper); white-space: nowrap; }
.day-mark[data-day-mark="look"] { border-style: dashed; }
.pop-shade { position: absolute; inset: 0; z-index: 5; background: color-mix(in srgb, var(--ink) 25%, transparent); border: 0; padding: 0; cursor: default; }
.rain-field { position: absolute; inset: 0; pointer-events: none; background-image: repeating-linear-gradient(105deg, color-mix(in srgb, var(--paper) 0%, transparent) 0 9px, color-mix(in srgb, var(--paper) 16%, transparent) 9px 10px); }
.fog-field { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 30% 60%, color-mix(in srgb, var(--paper) 26%, transparent), color-mix(in srgb, var(--paper) 0%, transparent) 60%); }

/* A district (§3.4). */
.district-head { position: absolute; left: 24px; display: flex; flex-direction: column; gap: 2px; background: color-mix(in srgb, var(--ink) 80%, transparent); padding: 8px 14px; }
.district-head h1 { font-size: var(--fs-title); line-height: 0.95; margin: 0; }
.district-head .owner { font-family: var(--font-display); letter-spacing: 0.14em; font-size: var(--fs-sm); opacity: 0.9; }
.station { position: absolute; transform: translate(-50%, 0); display: flex; flex-direction: column; align-items: center; gap: 6px; background: transparent; border: 0; padding: 0; color: inherit; cursor: pointer; }
.station .door { display: block; position: relative; box-sizing: border-box; border: 4px solid var(--ink); border-radius: 50% 50% 0 0 / 30% 30% 0 0; overflow: hidden; background: var(--ink); box-shadow: 0 6px 18px color-mix(in srgb, var(--ink) 50%, transparent); }
.station .door[data-square="true"] { border-radius: 0; border-color: var(--spot); }
.station:hover .door, .station:focus-visible .door { border-color: var(--spot); }
.station:focus-visible { outline: none; }
.station .door-wrap { display: block; }
.station .figure { position: absolute; bottom: 0; pointer-events: none; filter: drop-shadow(0 6px 8px color-mix(in srgb, var(--ink) 55%, transparent)); }
.station .figure-bust { border: 3px solid var(--ink); border-radius: 50% / 46%; overflow: hidden; background: var(--paper); box-shadow: 0 6px 14px color-mix(in srgb, var(--ink) 55%, transparent); filter: none; }
.station .contact { position: absolute; right: -18px; bottom: -6px; width: 64px; height: 64px; border: 3px solid var(--ink); border-radius: 50%; overflow: hidden; background: var(--paper); }
.station .tag { background: var(--paper); color: var(--on-paper); border: 2px solid var(--ink); padding: 4px 8px; font-family: var(--font-type); font-size: var(--fs-xs); line-height: 1.25; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.station .tag .facts { display: flex; gap: 4px; align-items: center; }
.station .pencil-ring { position: absolute; inset: -8px; pointer-events: none; }
.teaser { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); font-family: var(--font-body); font-style: italic; font-size: var(--fs-xl); background: color-mix(in srgb, var(--ink) 80%, transparent); padding: 14px 24px; max-width: 70%; text-align: center; }

/* The close scene and the walk home (§1.4, §11). */
.close-scene { position: absolute; inset: 0; cursor: pointer; }
.close-scene .dim { position: absolute; inset: 0; background: color-mix(in srgb, var(--ink) 60%, transparent); }
.close-card { position: absolute; display: flex; gap: 22px; align-items: flex-start; }
.close-card .bust { width: 168px; height: 168px; border: var(--stroke) solid var(--paper); flex: none; background: var(--paper); }
.close-card[data-short="true"] { justify-content: center; align-items: center; }
.close-card[data-short="true"] .bust { width: 120px; height: 120px; }
.close-card .caret { display: inline-block; width: 0.5em; height: 1.05em; margin-left: 1px; vertical-align: text-bottom; background: currentColor; opacity: 0.55; }
.close-card .drop-slot { width: 44px; height: 44px; flex: none; }
/* The words box hugs its words: a short day-off line sits in a small card, not an empty 840-wide one (hub look, defect 10). */
.close-card .words { flex: 0 1 auto; min-width: 0; box-sizing: border-box; background: var(--paper); color: var(--on-paper); border: var(--stroke) solid var(--ink); padding: 18px 22px; }
.close-card .how { font-family: var(--font-body); font-size: var(--fs-md); line-height: 1.45; margin: 0; }
.close-card .rule { border: 0; border-top: 2px solid var(--ink); margin: 12px 0; opacity: 0.6; }
.close-card .under { display: flex; gap: 12px; align-items: flex-start; }
.close-card .under p { font-family: var(--font-body); font-size: var(--fs-md); line-height: 1.45; margin: 0; }
.close-card .drop { width: 44px; height: 44px; border-radius: 50%; border: 3px solid var(--spot); overflow: hidden; flex: none; animation: drop-in 0.35s ease-out 1; }
@keyframes drop-in { 0% { transform: translateY(-30px); opacity: 0; } 100% { transform: none; opacity: 1; } }
.walk-casing { fill: none; stroke: color-mix(in srgb, var(--ink) 80%, transparent); stroke-width: 10; stroke-linecap: round; }
.walk-line { fill: none; stroke: var(--paper); stroke-width: 5; stroke-dasharray: 2 11; stroke-linecap: round; }
.walk-from { cursor: default; }

/* The card before a case (§7). */
.case-card { position: absolute; inset: 0; z-index: var(--z-flight); display: flex; align-items: center; justify-content: center; background: var(--ink); pointer-events: auto; }
.case-card .inner { display: flex; gap: 32px; align-items: center; }
.case-card .pic { border: var(--stroke) solid var(--paper); overflow: hidden; flex: none; }
.case-card .side { display: flex; flex-direction: column; gap: 14px; }
.case-card h1 { font-size: calc(var(--fs-title) * 1.15); line-height: 0.95; margin: 0; position: relative; }
.case-card .opening { font-family: var(--font-body); font-size: var(--fs-md); line-height: 1.45; margin: 0; }
.case-card .call { font-family: var(--font-type); font-size: var(--fs-sm); line-height: 1.4; border-left: 3px solid var(--spot); padding-left: 10px; }
.case-card .steps { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.case-card .step { display: inline-flex; align-items: center; gap: 2px; border: 2px solid var(--paper); padding: 2px 6px; }
.case-card .together { display: inline-flex; gap: 4px; border-left: 3px solid var(--paper); border-right: 3px solid var(--paper); padding: 0 4px; }
.case-card .pays { display: flex; gap: 10px; align-items: center; }
.case-card .fact { color: var(--paper); }

/* The opening (§1.2). */
.prologue { position: absolute; inset: 0; z-index: calc(var(--z-flight) + 1); cursor: pointer; }
.prologue[data-phase="freeze"] { backdrop-filter: grayscale(1) brightness(0.85); -webkit-backdrop-filter: grayscale(1) brightness(0.85); }
/* The black beat is black (hub look, defect 14: it was the skin's navy ink): the ink taken down to near-black. */
.prologue[data-phase="black"], .prologue[data-phase="panel"] { isolation: isolate; }
.prologue[data-phase="black"]::before, .prologue[data-phase="panel"]::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--ink); filter: brightness(0.18) saturate(0.4); }
.prologue[data-phase="black"], .prologue[data-phase="panel"] { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; }
.prologue .freeze-line { position: absolute; left: 50%; bottom: 22%; transform: translateX(-50%); background: var(--paper); color: var(--on-paper); font-family: var(--font-body); font-size: var(--fs-lg); padding: 10px 18px; border: var(--stroke) solid var(--ink); max-width: 70%; text-align: center; }
.prologue .black-line { font-family: var(--font-body); font-style: italic; font-size: var(--fs-xl); }
.prologue .panel-pic { border: var(--stroke) solid var(--paper); overflow: hidden; }
.prologue .panel-line { font-family: var(--font-body); font-size: var(--fs-lg); text-align: center; max-width: 80%; }

/* The cutscenes between acts (rule 186, K1): built from the opening's player, on the same near-black. */
.cutscene { position: absolute; inset: 0; z-index: calc(var(--z-flight) + 1); cursor: pointer; isolation: isolate; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; }
.cutscene::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--ink); filter: brightness(0.18) saturate(0.4); }
.cutscene .cutscene-pic { border: var(--stroke) solid var(--paper); overflow: hidden; flex: none; }
.cutscene .cutscene-lines { display: flex; gap: 36px; align-items: flex-start; justify-content: center; flex-wrap: wrap; }
.cutscene .cutscene-line { margin: 0; font-family: var(--font-body); font-size: var(--fs-lg); line-height: 1.4; text-align: center; color: var(--paper); }
.cutscene blockquote.cutscene-line { font-style: italic; }
.cutscene blockquote.cutscene-line footer { font-style: normal; margin-top: 4px; font-size: var(--fs-md); }
.cutscene.heal-beat { justify-content: center; }
/* The case file's Scenes: each seen cutscene's first picture, small, pressed to play it again. */
.scene-thumb { position: relative; width: 96px; height: 54px; padding: 0; border: var(--stroke) solid var(--paper); overflow: hidden; background: var(--ink); }
.scene-thumb:hover, .scene-thumb:focus-visible { border-color: var(--spot); }

/* The pencil notes that teach once (§8). */
.margin-note { position: absolute; z-index: calc(var(--z-flight) + 2); pointer-events: none; font-family: var(--font-type); font-size: var(--fs-sm); color: var(--ink); background: var(--paper); border: 2px dashed var(--ink); padding: 4px 10px; transform: rotate(-2deg); white-space: nowrap; }
.margin-arrow { position: absolute; z-index: calc(var(--z-flight) + 2); pointer-events: none; overflow: visible; }
.margin-arrow path { fill: none; stroke: var(--paper); stroke-width: 3; stroke-linecap: round; }

/* The shop and the days off as rooms (§5). */
[data-region="fence"] .run-body, [data-region="study"] .run-body { isolation: isolate; }
.room-pic { position: absolute; inset: 0; z-index: -1; }
.room-pic img { filter: brightness(0.55); }
[data-region="fence"] .price { background: var(--ink); padding: 2px 8px; }
[data-region="fence"] .rosa-gold { background: var(--ink); padding: 2px 8px; align-self: flex-start; }
.fence-rosa .host-line { font-family: var(--font-body); font-style: italic; background: var(--paper); color: var(--on-paper); padding: 8px 12px; border: 2px solid var(--ink); transform: rotate(-1deg); }
.rest-scene { position: absolute; inset: 0; z-index: var(--z-flight); background: var(--ink); overflow: hidden; }
.rest-scene .line { position: absolute; left: 50%; bottom: 10%; transform: translateX(-50%); background: var(--paper); color: var(--on-paper); font-family: var(--font-body); font-style: italic; font-size: var(--fs-lg); padding: 10px 18px; border: var(--stroke) solid var(--ink); max-width: 70%; display: flex; gap: 18px; align-items: center; }
`;
