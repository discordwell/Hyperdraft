// How the wiki is laid out: a binder of the ship's own papers. Each shelf is a stock of its own colour, and its tab is cut
// from the same sheet. Hers are soft outlines, the Orders' black and set in Bodoni. Colours and typefaces are theme.ts's.

const T = (ink: string, share: number): string => `color-mix(in srgb, var(--game-${ink}) ${share}%, transparent)`;

export const BOOK_CSS = `
.hb { --stock: #ecd3c6; --rule: ${T("ink", 20)}; position: absolute; inset: 0; display: grid; grid-template: auto minmax(0, 1fr) / minmax(0, 1fr); container-type: inline-size; background: var(--stock); color: var(--game-ink); font: 400 17px/1.38 var(--font-body); text-transform: none; outline: none; }
.hb-top nav button[data-shelf="parts"], .hb[data-shelf="parts"], .hb-tip[data-shelf="parts"] { --stock: #ecd3c6; }
.hb-top nav button[data-shelf="people"], .hb[data-shelf="people"], .hb-tip[data-shelf="people"] { --stock: #ddd2bd; }
.hb-top nav button[data-shelf="ships"], .hb[data-shelf="ships"], .hb-tip[data-shelf="ships"] { --stock: #b7beb6; }
.hb-top nav button[data-shelf="stops"], .hb[data-shelf="stops"], .hb-tip[data-shelf="stops"] { --stock: #bcd0c8; }
.hb-top nav button[data-shelf="odds"], .hb[data-shelf="odds"], .hb-tip[data-shelf="odds"] { --stock: #ecdca4; }
.hb-top nav button[data-shelf="how"], .hb[data-shelf="how"], .hb-tip[data-shelf="how"] { --stock: #f0eadf; }
.hb :is(h1, h2, h3, p, ul, dl, dd, figure, blockquote, fieldset, legend) { margin: 0; padding: 0; border: none; }
.hb ul { list-style: none; }
.hb :is(h1, h2, h3) { font-family: var(--font-display); font-weight: 700; line-height: 1.08; letter-spacing: 0; text-transform: none; text-wrap: balance; }
.hb button, .hb-tip button { min-width: 0; min-height: 0; margin: 0; padding: 0; border: none; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: 0; text-align: left; text-transform: none; cursor: pointer; box-shadow: none; }
.hb :is(button, input, select, summary):focus-visible, .hb-tip button:focus-visible { outline: 3px solid var(--game-teal); outline-offset: 2px; }
.hb :is(button, summary):focus:not(:focus-visible) { outline: none; box-shadow: none; }
.hb small { font-size: 14.5px; color: color-mix(in srgb, var(--game-ink) 74%, var(--stock)); }
.hb h2 { font-size: 27px; } .hb h3 { font-size: 20px; }

/* The tabs. */
.hb-top { display: flex; align-items: flex-end; gap: 0 18px; padding: 12px 28px 0; background: var(--game-deep); z-index: 1; }
.hb-top h1 { align-self: center; padding-bottom: 10px; font-size: 25px; color: var(--game-chalk); white-space: nowrap; }
.hb-top nav { display: flex; gap: 4px; }
.hb-top nav button { height: 42px; padding: 0 20px 2px; border-radius: 9px 9px 0 0; background: color-mix(in srgb, var(--stock) 76%, var(--game-deep)); font: 700 18px/1 var(--font-display); white-space: nowrap; transition: height .14s; }
.hb-top nav button:hover { background: var(--stock); } .hb-top nav button[aria-pressed="true"] { height: 50px; background: var(--stock); }
.hb-top form { flex: 1; min-width: 150px; max-width: 420px; margin: 0 0 9px auto; }
.hb-top input { width: 100%; height: 40px; padding: 0 16px; border: none; border-radius: 20px; background: ${T("chalk", 92)}; color: var(--game-ink); font: 400 17px/1 var(--font-body); user-select: text; -webkit-user-select: text; }
.hb-top input::placeholder { color: var(--game-faded); opacity: 1; }
.hb-press, .hb-views button, .hb-sift button { height: 36px; padding: 0 14px !important; border-radius: 18px !important; background: ${T("chalk", 66)} !important; white-space: nowrap; }
.hb-press:hover, .hb-views button:hover, .hb-sift button:hover { background: var(--game-chalk) !important; }
.hb-top .hb-press { height: 40px; margin-bottom: 9px; } .hb .hb-close { width: 40px; height: 40px; margin-bottom: 9px; display: grid; place-items: center; color: var(--game-chalk); }
.hb-views { display: inline-flex; gap: 5px; } .hb [aria-pressed="true"]:is(.hb-views button, .hb-sift button) { background: var(--game-wine) !important; color: var(--game-chalk); }
.hb-body { overflow-y: auto; overscroll-behavior: contain; scrollbar-gutter: stable; scrollbar-color: ${T("ink", 40)} transparent; }
.hb-shelf, .hb-found { max-width: 1720px; margin: 0 auto; padding: 22px 28px 70px; }
.hb-lead { max-width: 72ch; margin: 0 0 16px !important; } .hb-shelf > h2 { margin: 38px 0 8px !important; }
.hb-nothing { padding: 60px 0 !important; text-align: center; font-size: 20px; }
.hb-made { display: block; margin-top: 10px; }
.hb-scroll { overflow-x: auto; }

/* A word that leads somewhere, and what a hover says. */
.hb .hb-word, .hb-tip .hb-word { display: inline; border-bottom: 1.5px dotted ${T("wine", 62)}; } .hb-word:hover { color: var(--game-wine); border-bottom-style: solid !important; }
.hf-card[data-family="taken"] .hb-word { border-color: #9fb3c4; } .hf-card[data-family="taken"] .hb-word:hover { color: #fff; }
.hb-tip { --stock: #f0eadf; position: fixed; z-index: 5; width: max-content; max-width: min(400px, calc(100vw - 16px)); display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 12px; padding: 13px 17px 14px 13px; border-radius: 5px; background: color-mix(in srgb, var(--stock) 72%, var(--game-chalk)); color: var(--game-ink); font: 400 16px/1.34 var(--font-body); box-shadow: 0 0 0 1.5px ${T("ink", 60)}, 0 12px 30px ${T("abyss", 38)}; }
.hb-tip p { margin: 3px 0 0; } .hb-tip b { display: flex; align-items: center; gap: 9px; font: 700 19px/1.1 var(--font-display); }
.hb-tip-pic { width: 64px; display: grid; place-items: center; align-self: start; } .hb-tip-way { display: flex; gap: 7px; } .hb-tip-way svg { flex: none; margin-top: 3px; } .hb-tip em, .hb-side em { font-style: normal; font-weight: 700; color: var(--game-teal); }

/* Pictures. */
.hb-art { display: block; overflow: hidden; border-radius: 6px; background: ${T("chalk", 55)}; } .hb-art svg, .hb-art img, .hb-leaf-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
.hb-face { display: block; flex: none; } .hb-face img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
.hb-foe-pic { color: #0f1317; display: block; } .hb-boxes { display: grid; gap: 1px; } .hb-boxes svg { width: 100%; display: block; }
.hb-leaf-art { position: absolute; left: 7%; top: 4.5%; overflow: hidden; mask-image: radial-gradient(74% 80% at 50% 48%, #000 66%, transparent 100%); } .hb-leaf-art svg { width: 100%; height: 100%; display: block; }
.hb-leaf { filter: drop-shadow(0 4px 6px ${T("abyss", 30)}) !important; } .hb-leaf .hf-words em { font-style: normal; background: ${T("teal", 15)}; box-shadow: 0 0 0 2px ${T("teal", 15)}; border-radius: 2px; } .hb-leaf[data-family="taken"] .hf-words em { background: #a9e3d326; box-shadow: 0 0 0 2px #a9e3d326; }
.hb-lift > * { transition: transform .13s; } .hb-lift:hover > * { transform: translateY(-5px) rotate(-.4deg); }

/* Parts. */
.hb-sift { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px 26px; padding-bottom: 18px; margin-bottom: 22px; border-bottom: 1.5px solid var(--rule); }
.hb-sift :is(legend, label) { font-size: 14.5px; color: color-mix(in srgb, var(--game-ink) 76%, var(--stock)); } .hb-sift legend { margin-bottom: 5px !important; float: left; width: 100%; } .hb-sift fieldset { min-width: 0; } .hb-sift fieldset > button { float: left; margin-right: 5px !important; display: inline-flex; align-items: center; gap: 8px; }
.hb-sift label { display: grid; gap: 5px; } .hb-sift select { height: 36px; max-width: 220px; padding: 0 10px; border: none; border-radius: 18px; background: ${T("chalk", 66)}; color: var(--game-ink); font: 400 16.5px/1 var(--font-body); }
.hb-sift > p { display: flex; align-items: center; gap: 12px; height: 36px; margin-left: auto !important; } .hb-sift [aria-pressed="true"] .hf-grain i { background: currentColor !important; } .hb-sift .hf-grain i { width: 9px; }
.hb-leaves { display: grid; grid-template-columns: repeat(auto-fill, 172px); gap: 22px 20px; justify-content: space-between; }
.hb-side { width: 100%; border-collapse: collapse; } .hb-side :is(th, td) { padding: 9px 22px 9px 0; text-align: left; vertical-align: middle; border-bottom: 1px solid var(--rule); font-weight: 400; } .hb-side thead th { position: sticky; top: 0; font: 700 17px/1.1 var(--font-display); white-space: nowrap; } .hb-side thead svg { vertical-align: -3px; margin-right: 6px; } .hb-side td { width: 21%; } .hb-side .hb-from { font-size: 14.5px; }
.hb-row { display: flex !important; align-items: center; gap: 12px; } .hb-row .hb-art { width: 62px; height: 48px; flex: none; } .hb-row > span:last-child { display: grid; gap: 3px; min-width: 130px; } .hb-row b { font: 700 18px/1.05 var(--font-display); } .hb-row small { display: flex; align-items: center; gap: 9px; } .hb-row:hover b { color: var(--game-wine); }

/* An open page, with the rest of its shelf beside it. */
.hb-open { display: grid; grid-template-columns: 218px minmax(0, 1fr); align-items: start; }
.hb-index { position: sticky; top: 0; max-height: calc(100cqh); height: calc(100vh - 64px); overflow-y: auto; padding: 20px 0 30px 20px; scrollbar-width: thin; scrollbar-color: ${T("ink", 30)} transparent; border-right: 1.5px solid var(--rule); }
.hb-index button { display: block; width: 100%; padding: 5px 12px 6px; font-size: 16px; line-height: 1.15; } .hb-index button:hover { background: ${T("chalk", 60)}; } .hb-index [aria-current] button { background: var(--game-ink); color: var(--stock); }
.hb-page { max-width: 1380px; width: 100%; margin: 0 auto; padding: 24px 40px 80px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 26px; }
.hb-page > header h1, .hb-face-head h1, .hb-foe-head h1, .hb-stop-page h1 { font-size: 44px; } .hb-page > header p { margin-top: 5px; } .hb-page section > h2 { margin-bottom: 9px; } .hb-page section > p { max-width: 74ch; }
.hb-first { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 26px 40px; align-items: center; }
.hb-three { display: flex; flex-wrap: wrap; gap: 20px 34px; } .hb-three figure { display: grid; gap: 11px; justify-items: center; } .hb-three figcaption { font: 700 18px/1 var(--font-display); }
.hb-two { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 26px 46px; align-items: start; }
.hb-sources li { display: grid; grid-template-columns: 196px 150px minmax(0, 1fr); gap: 16px; align-items: center; min-height: 48px; padding: 4px 0; border-top: 1px solid var(--rule); } .hb-sources li > span:last-child { line-height: 1.25; } .hb-sources li small { display: block; } .hb-sources ul { margin-top: 10px; }
.hb-page[data-kind="part"] .hb-sources { max-width: 980px; } .hb-odd { font: 700 19px/1 var(--font-display); }
.hb-from-foe, .hb-from-stop { display: grid !important; gap: 1px; } .hb-from-foe { color: #0f1317 !important; } .hb-from-foe b { font: 600 15.5px/1.1 Bodoni, serif; } .hb-from-stop { grid-template-columns: 34px 1fr; align-items: center; gap: 10px !important; } .hb-from-stop b { font: 700 17px/1.05 var(--font-display); } :is(.hb-from-foe, .hb-from-stop):hover b { color: var(--game-wine); }
.hb-chance { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 9px; } .hb-chance > i { height: 9px; border-radius: 0 4px 4px 0; background: ${T("ink", 12)}; } .hb-chance > i > i { display: block; height: 100%; border-radius: 0 4px 4px 0; background: var(--game-wine); } .hb-chance b { min-width: 42px; font: 700 18px/1 var(--font-display); text-align: right; font-variant-numeric: tabular-nums; }
.hb-on-her { margin-top: 6px !important; padding: 0 0 12px !important; background: linear-gradient(#54706c, #2b4240); border-radius: 4px; color: var(--game-chalk); } .hb-on-her img { width: 100%; display: block; } .hb-on-her figcaption { padding: 0 16px; font: 700 18px/1 var(--font-display); }

/* People. */
.hb-people { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(370px, 100%), 1fr)); gap: 4px 28px; }
.hb-person { display: flex !important; align-items: center; gap: 16px; padding: 8px 10px 8px 6px !important; border-radius: 50px 6px 6px 50px !important; } .hb-person:hover { background: ${T("chalk", 58)} !important; } .hb-person .hb-art { width: 92px; height: 82px; flex: none; } .hb-person > span:last-child { display: grid; gap: 3px; line-height: 1.28; } .hb-person b { font: 700 20px/1.05 var(--font-display); }
.hb-face-head { display: flex; align-items: center; gap: 36px; } .hb-face-head > .hb-art { width: 260px; height: 200px; flex: none; } .hb-does { font-size: 22px; line-height: 1.32; max-width: 40ch; margin: 10px 0 8px !important; }

/* The Orders. */
.hb[data-shelf="ships"] :is(h1, h2, h3):not(.hb-top h1), .hb-foe b { font-family: Bodoni, serif; font-weight: 600; } .hb-fleet + .hb-fleet { margin-top: 44px; } .hb-fleet > h2 { font-size: 36px; padding-bottom: 8px !important; margin-bottom: 14px !important; border-bottom: 3px solid #0f1317 !important; }
.hb-fleet > div { display: grid; grid-template-columns: 2fr 1fr; gap: 20px 40px; } .hb-rank[data-rank="fight"] { grid-column: 1 / -1; } .hb-rank h3 { margin-bottom: 6px; font-size: 21px; } .hb-rank > div { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 12px 22px; }
.hb-foe { display: grid !important; grid-template-columns: 1fr auto; align-content: start; gap: 2px 8px; padding: 10px 12px 12px !important; color: #0f1317 !important; border-top: 1.5px solid ${T("steel", 40)} !important; } .hb-foe > :is(svg, img) { grid-column: 1 / -1; max-width: 100%; margin: 2px 0 6px; } .hb-foe b { font-size: 21px; line-height: 1.05; } .hb-foe small { display: inline-flex; align-items: center; gap: 3px; font-size: 16px; color: var(--game-wine); } .hb-foe > span { grid-column: 1 / -1; font-size: 15.5px; line-height: 1.28; } .hb-foe:hover { background: ${T("chalk", 48)} !important; }
.hb-foe-head { display: flex; align-items: flex-end; gap: 44px; color: #0f1317; } .hb-foe-head > :is(svg, img) { flex: none; max-width: 50%; height: auto; margin-top: -40px; } .hb-foe-head h1 { font-size: 54px; line-height: 1; }
.hb-moves { border-collapse: collapse; width: 100%; max-width: 1080px; } .hb-moves :is(th, td) { padding: 9px 26px 9px 0; text-align: left; vertical-align: baseline; border-bottom: 1px solid ${T("steel", 30)}; font-weight: 400; } .hb-moves thead th { font: 700 17px/1.1 var(--font-display); border-bottom: 2px solid #0f1317; } .hb-moves tbody th { font: 700 18px/1.2 var(--font-display); } .hb-moves td b { font: 700 21px/1 var(--font-display); } .hb-picks { margin-top: 12px !important; }
.hb-carried { grid-template-columns: repeat(auto-fill, 158px); justify-content: start; gap: 22px 26px; margin-top: 14px; } .hb-carried > span { display: grid; gap: 9px; } .hb-stands li { display: grid; grid-template-columns: auto minmax(120px, 1fr) auto; gap: 22px; align-items: center; padding: 10px 0; border-top: 1px solid ${T("steel", 30)}; } .hb-stands li small { display: block; }
.hb-crew { display: flex; flex-wrap: wrap; gap: 4px 14px; } .hb-crew-one { display: grid !important; justify-items: start; color: #0f1317 !important; } .hb-crew-one b { font: 600 15.5px/1.1 Bodoni, serif; } .hb-crew-one:hover b { color: var(--game-wine); }
.hb-far figcaption { font-size: 14px; margin-bottom: 4px; color: color-mix(in srgb, var(--game-ink) 76%, var(--stock)); } .hb-far > span { display: flex; gap: 2px; height: 62px; } .hb-far > span > span { width: 17px; display: grid; grid-template-rows: minmax(0, 1fr) 17px; align-items: end; text-align: center; } .hb-far i { display: block; min-height: 2px; border-radius: 3px 3px 0 0; background: var(--game-teal); } .hb-far i[data-none="true"] { background: ${T("ink", 22)}; } .hb-far small { font-size: 12.5px; }

/* Stops. */
.hb-sample { padding-bottom: 8px; } .hb-sample > header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 22px; margin-bottom: 12px; } .hb-sample > p { margin-top: 8px !important; }
.hb-sample > div { display: grid; grid-template-columns: minmax(0, 1080px) minmax(200px, 1fr); gap: 34px; align-items: start; } .hb-legend { display: grid; gap: 3px; } .hb-legend button { display: grid; grid-template-columns: 46px 1fr; align-items: center; gap: 12px; width: 100%; padding: 5px 8px; } .hb-legend button:hover { background: ${T("chalk", 50)}; } .hb-legend button > span:first-child, .hb-legend button > svg { justify-self: center; } .hb-legend b { font: 700 18px/1.1 var(--font-display); } .hb-legend small { display: block; }
.hb-chart { position: relative; width: 100%; background: radial-gradient(60% 70% at 62% 40%, #a7c1b8, transparent), radial-gradient(50% 60% at 18% 78%, #9fbcb4, transparent), #cbdad0; border-radius: 3px; box-shadow: inset 0 0 0 1.5px ${T("teal", 55)}, inset 0 0 0 6px #cbdad0, inset 0 0 0 7px ${T("teal", 45)}; } .hb-chart > svg { position: absolute; inset: 0; width: 100%; height: 100%; } .hb-chart > svg path { fill: none; stroke: ${T("teal", 60)}; stroke-width: 2; } .hb-chart circle { fill: var(--game-ink); }
.hb .hb-at { position: absolute; transform: translate(-50%, -50%); display: grid; place-items: center; padding: 4px !important; border-radius: 24px !important; background: #d6e2d9 !important; } .hb-at > span { display: grid; justify-items: center; color: #0f1317; } .hb-at > span[data-kind="hard"] { color: var(--game-wine); } .hb button.hb-at:hover { background: var(--game-chalk) !important; }
.hb-stops { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 30px 36px; margin-top: 34px; } .hb-stops > section { display: grid; grid-template-rows: auto 1fr auto; gap: 10px; padding-top: 14px; border-top: 2px solid ${T("teal", 60)}; } .hb-stops li + li { margin-top: 7px; } .hb-stop-head { display: flex !important; align-items: center; gap: 14px; min-height: 48px; } .hb-stop-head > span:last-child { display: grid; } .hb-stop-head b { font: 700 24px/1.05 var(--font-display); } .hb-stop-head:hover b { color: var(--game-wine); }
.hb-stop-page { display: flex; align-items: center; gap: 26px; } .hb-lines { display: grid; gap: 10px; font-size: 19px; }
.hb-signals { margin-top: 44px; } .hb-page .hb-signals { margin-top: 0; } .hb-signals > h2 { margin-bottom: 12px !important; } .hb-signals > div, .hb-signals .hb-shut > div { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(500px, 100%), 1fr)); gap: 24px 44px; } .hb-signals article { padding-top: 10px; border-top: 1.5px solid var(--rule); } .hb-signal { display: flex !important; align-items: baseline; gap: 12px; } .hb-signal b { font: 700 21px/1.1 var(--font-display); } .hb-signal:hover b { color: var(--game-wine); }
.hb-choices { display: grid; gap: 8px; margin-top: 8px !important; } .hb-choices li { display: grid; grid-template-columns: minmax(110px, 190px) minmax(0, 1fr); gap: 2px 18px; } .hb-choices li > .hb-shut { grid-column: 2; } .hb-choices dl { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0 10px; } .hb-choices dt { color: color-mix(in srgb, var(--game-ink) 72%, var(--stock)); } .hb blockquote { font: italic 400 21px/1.42 var(--font-display); max-width: 62ch; }
.hb-page[data-kind="signal"] .hb-choices { gap: 16px; font-size: 18px; max-width: 860px; } .hb-salvage { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px 30px; } .hb-salvage li { display: grid; grid-template-columns: 1fr auto; gap: 0 12px; } .hb-salvage b { font: 700 18px/1.1 var(--font-display); } .hb-salvage span { grid-row: 2; }
.hb-shut { margin-top: 8px; } .hb-shut > summary { display: inline-block; padding: 7px 14px 8px; border-radius: 4px; background: var(--game-ink); color: var(--stock); cursor: pointer; list-style: none; } .hb-shut > summary:hover { background: var(--game-wine); color: var(--game-chalk); } .hb-shut[open] > summary { margin-bottom: 14px; opacity: .7; } .hb-shut summary::-webkit-details-marker { display: none; }

/* Days and lights. */
.hb-route { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; } .hb-route > ul { display: grid; gap: 3px; } .hb-route > header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 24px; } .hb-route table { border-collapse: collapse; width: 100%; } .hb-route :is(th, td) { padding: 12px 14px 12px 0; text-align: left; border-bottom: 1px solid var(--rule); } .hb-route thead th { font: 700 16px/1.1 var(--font-display); vertical-align: bottom; } .hb-route thead button { display: grid; gap: 4px; justify-items: start; } .hb-route tbody th { font: 700 21px/1.1 var(--font-display); white-space: nowrap; } .hb-route td > b { font: 700 23px/1 var(--font-display); white-space: nowrap; }
.hb-step { display: inline-flex; align-items: center; border-radius: 18px; background: ${T("chalk", 66)}; } .hb-step button { width: 32px; height: 36px; text-align: center; font-size: 20px; border-radius: 18px; } .hb-step button:hover:not(:disabled) { background: var(--game-chalk); } .hb-step button:disabled { opacity: .3; cursor: default; } .hb-step b { min-width: 20px; text-align: center; font: 700 20px/1 var(--font-display); }
.hb-lamps figcaption { display: flex; align-items: baseline; gap: 12px; margin-bottom: 10px; font: 700 20px/1 var(--font-display); } .hb-lamps figcaption b { font-size: 30px; } .hb-lamps > div:first-of-type { display: flex; gap: 2px; } .hb-lamps > div:first-of-type i { flex: 1; height: 46px; border-radius: 4px; background: #fff3c4; box-shadow: inset 0 0 0 1.5px ${T("ink", 45)}; }
.hb-lamps i[data-act="1"] { background: #8a7f63 !important; } .hb-lamps i[data-act="2"] { background: #57504a !important; } .hb-lamps i[data-act="3"] { background: #2a2228 !important; }
.hb-marks { position: relative; height: 40px; } .hb-marks span { position: absolute; top: 0; padding: 14px 0 0 7px; border-left: 2px solid var(--game-wine); color: var(--game-wine); font-weight: 700; white-space: nowrap; } .hb-marks span:last-child { padding: 14px 7px 0 0; border-left: none; border-right: 2px solid var(--game-wine); transform: translateX(-100%); }
.hb-lamps ul { display: flex; flex-wrap: wrap; gap: 6px 22px; margin-top: 10px; } .hb-lamps li { display: flex; align-items: center; gap: 8px; } .hb-lamps li i { width: 16px; height: 16px; border-radius: 3px; background: #fff3c4; box-shadow: inset 0 0 0 1.5px ${T("ink", 45)}; }

/* How it works. */
.hb-how { display: grid; gap: 40px; } .hb-how > section > h2 { font-size: 33px; margin-bottom: 14px; } .hb-how > section > div { columns: 3; column-gap: 46px; } .hb-rule { break-inside: avoid; display: grid; grid-template-columns: 38px minmax(0, 1fr); gap: 12px; padding: 13px 0 20px; border-top: 1.5px solid var(--rule); } .hb-rule-mark { color: var(--game-wine); display: grid; justify-items: center; align-content: start; padding-top: 2px; } .hb-rule h3 { font-size: 22px; } .hb-rule p { margin-top: 5px; } .hb-rule .hb-short { font-size: 18.5px; } .hb-rule dl { margin-top: 11px; display: grid; gap: 9px; padding-left: 14px; border-left: 3px solid ${T("rose", 90)}; } .hb-rule dt { font-family: var(--font-display); font-style: italic; } .hb-rule dd { font-weight: 700; } .hb-page[data-kind="rule"] { max-width: 820px; margin: 0; } .hb-page[data-kind="rule"] .hb-rule { border: none; }

.hb-found { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(400px, 100%), 1fr)); gap: 4px 30px; } .hb-hit { display: flex !important; gap: 16px; padding: 10px !important; } .hb-hit:hover { background: ${T("chalk", 55)} !important; } .hb-hit-pic { width: 72px; flex: none; display: grid; place-items: center; align-self: start; } .hb-hit > span:last-child { display: grid; gap: 1px; align-content: start; } .hb-hit b { font: 700 20px/1.05 var(--font-display); }

@container (max-width: 1500px) { .hb-first { grid-template-columns: minmax(0, 1fr); } .hb-first .hb-on-her { max-width: 760px; } }
@container (max-width: 1250px) { .hb-sample > div { grid-template-columns: minmax(0, 1fr); } .hb-legend { grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); } .hb-stops { grid-template-columns: repeat(2, minmax(0, 1fr)); } .hb-how > section > div { columns: 2; } .hb-two { grid-template-columns: minmax(0, 1fr); } }
@container (max-width: 760px) {
  .hb-top { flex-wrap: wrap; gap: 6px 10px; padding: 8px 10px 0; } .hb-top h1 { display: none; } .hb-top nav { order: 5; width: calc(100% + 20px); margin: 0 -10px; padding: 0 10px; overflow-x: auto; scrollbar-width: none; } .hb-top nav button { padding: 0 13px 2px; font-size: 16px; } .hb-top form { margin: 0; max-width: none; } .hb-top :is(.hb-press, .hb-close) { margin-bottom: 0; }
  .hb-shelf, .hb-found { padding: 14px 12px 60px; } .hb-open { grid-template-columns: minmax(0, 1fr); } .hb-index { display: none; } .hb-page { padding: 16px 14px 60px; } .hb-page > header h1, .hb-face-head h1, .hb-foe-head h1, .hb-stop-page h1 { font-size: 33px; }
  .hb-sift { gap: 10px 14px; } .hb-sift > p { margin-left: 0 !important; } .hb-sift select { max-width: 170px; } .hb-sift fieldset > button { margin-bottom: 5px !important; } .hb-leaves { justify-content: center; gap: 16px 12px; grid-template-columns: repeat(auto-fill, 172px); } .hb-carried { grid-template-columns: repeat(auto-fill, 158px); }
  .hb-three { justify-content: center; } .hb-sources li { grid-template-columns: 116px minmax(0, 1fr); gap: 2px 12px; } .hb-sources li > span:last-child { grid-column: 2; } .hb-face-head, .hb-foe-head { display: grid; gap: 12px; } .hb-foe-head > :is(svg, img) { max-width: 100%; margin-top: -20px; } .hb-foe > :is(svg, img) { height: auto; } .hb-fleet > div { grid-template-columns: minmax(0, 1fr); } .hb-rank > div { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 12px; } .hb-stands li { grid-template-columns: minmax(0, 1fr); gap: 6px; }
  .hb-stops, .hb-signals > div { grid-template-columns: minmax(0, 1fr); } .hb-choices li { grid-template-columns: minmax(0, 1fr); } .hb-choices li > .hb-shut { grid-column: 1; } .hb-how > section > div { columns: 1; } .hb-moves :is(th, td) { padding-right: 12px; } .hb-at .hf-mark { width: 15px; height: 15px; } .hb-at .hf-foe { width: 26px; height: auto; } .hb .hb-at { padding: 1px !important; } .hb-lamps > div:first-of-type i { height: 26px; border-radius: 2px; } .hb-marks span { font-size: 12.5px; padding-left: 4px; }
}
@media (prefers-reduced-motion: reduce) { .hb * { transition: none !important; } }
`;
