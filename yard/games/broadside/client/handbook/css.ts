// How the handbook is laid out: plates and road signs as on every page of the game (client/css.ts), in the colours and
// typefaces of client/theme.ts.

const PLATE = "background: var(--game-paper); color: var(--game-ink); box-shadow: inset 0 0 0 2px var(--game-ink), 0 3px 0 color-mix(in srgb, var(--game-ink) 35%, transparent);";
const LIT = "box-shadow: inset 0 0 0 2px var(--game-ink), 0 0 0 5px var(--game-gold);";

export const BOOK_CSS = `
.hb { position: absolute; inset: 0; display: grid; grid-template-rows: auto minmax(0, 1fr); container-type: inline-size; background: var(--game-lilac); color: var(--game-ink); font: 500 19px/1.4 var(--font-body); text-transform: none; outline: none; }
.hb :is(h1, h2, h3, p, ul, dl, dd, figure, blockquote) { margin: 0; padding: 0; }
.hb :is(h1, h2, h3) { font-family: var(--font-display); font-weight: 700; line-height: 1.05; letter-spacing: 0; text-transform: none; }
.hb button { min-width: 0; min-height: 0; margin: 0; padding: 0; border: none; border-radius: 10px; background: none; color: inherit; font: inherit; letter-spacing: 0; text-align: left; text-transform: none; cursor: pointer; box-shadow: none; }
.hb button:focus-visible, .hb input:focus-visible, .hb summary:focus-visible { outline: 3px solid var(--game-sky); outline-offset: 3px; }

.hb > header { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; padding: 16px 40px; background: var(--game-deep); box-shadow: 0 2px 0 var(--game-ink); z-index: 1; }
.hb > header h1 { padding: 9px 22px 11px; border-radius: 12px; font-size: 30px; background: var(--game-mint); color: var(--game-white); box-shadow: inset 0 0 0 3px var(--game-mint), inset 0 0 0 5px var(--game-white), 0 4px 0 color-mix(in srgb, var(--game-ink) 45%, transparent); }
.hb nav { display: flex; gap: 6px; }
.hb :is(nav button, .hb-back, .hb-close) { min-height: 48px; padding: 0 16px; font: 700 22px/1 var(--font-display); color: var(--game-plum); }
.hb :is(nav button, .hb-back, .hb-close):hover { background: color-mix(in srgb, var(--game-gold) 55%, transparent); }
.hb nav button[aria-pressed="true"] { ${PLATE} }
.hb :is(.hb-back, .hb-close) { ${PLATE} }
.hb :is(.hb-back, .hb-close):hover { background: var(--game-gold); }
.hb form { flex: 1; min-width: 180px; max-width: 420px; margin-left: auto; }
.hb input { width: 100%; height: 48px; padding: 0 16px; border: none; border-radius: 10px; font: 500 20px/1 var(--font-body); ${PLATE} user-select: text; -webkit-user-select: text; }
.hb input::placeholder { color: var(--game-faded); opacity: 1; }

.hb-body { overflow-y: auto; overscroll-behavior: contain; padding: 26px 40px 60px; }
.hb-shelf { max-width: 1680px; margin: 0 auto; display: grid; gap: 30px; }
.hb-found { gap: 0; }
/* What the word looked for names comes first: cards after what is no card. */
.hb-found .hb-things[data-cards="true"]:not(:empty) { order: 2; margin-top: 22px; }
.hb-found .hb-things[data-cards="false"] { margin-top: 0; }
.hb-part > h2, .hb-says h2 { font-size: 25px; margin-bottom: 12px; color: var(--game-plum); }
.hb-things { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(360px, 100%), 1fr)); gap: 12px; }
.hb-things[data-cards="true"] { grid-template-columns: repeat(auto-fill, 150px); gap: 20px 18px; }
.hb-things:empty { display: none; }
.hb-things:not(:empty) + .hb-things { margin-top: 20px; }
.hb button.hb-thing { display: flex; align-items: center; gap: 14px; min-height: 72px; padding: 11px 16px 12px; ${PLATE} }
.hb button.hb-thing:hover { ${LIT} }
.hb-thing:not(:has(svg)) { align-items: flex-start !important; }
.hb-thing > span:last-child { min-width: 0; display: grid; gap: 3px; font-size: 16.5px; line-height: 1.28; color: var(--game-buff); }
.hb-thing b { font: 700 23px/1.05 var(--font-display); color: var(--game-ink); }
.hb .bv-face { flex: none; border-radius: 50%; animation: none; box-shadow: 0 0 0 2px var(--game-ink); }
.hb button.hb-card { display: block; width: 150px; border-radius: 11px; }
.hb-card .bs-card { transition: transform .12s, box-shadow .12s; }
.hb-card:hover .bs-card { transform: translateY(-4px); box-shadow: 0 0 0 2px var(--game-ink), 0 0 0 7px var(--game-gold); }
.hb-later > summary { display: inline-block; padding: 11px 18px 12px; border-radius: 10px; font: 700 20px/1.1 var(--font-display); color: var(--game-ink); cursor: pointer; list-style: none; ${PLATE} }
.hb-later > summary:hover { background: var(--game-gold); }
.hb-later[open] > summary { display: none; }
.hb-nothing { padding-top: 40px; text-align: center; font-size: 22px; }

.hb-page { max-width: 1240px; margin: 0 auto; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 34px 44px; align-items: start; }
.hb-page > .hb-says:first-child { grid-column: 1 / -1; max-width: 860px; }
.hb-page > figure { padding: 4px; }
.hb-page > .hb-faces { display: flex; gap: 22px; }
.hb-faces > span { display: grid; gap: 14px; justify-items: center; }
.hb-faces figcaption { font: 700 19px/1 var(--font-display); color: var(--game-mint); }
.hb-says { display: grid; gap: 12px; user-select: text; -webkit-user-select: text; }
.hb-says > h1 { font-size: 46px; }
.hb-says > p { max-width: 62ch; }
.hb-says > section { margin-top: 18px; }
.hb button.hb-word { display: inline; border-radius: 2px; font-weight: 600; text-decoration: underline dotted; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.hb button.hb-word:hover { background: var(--game-gold); }
.hb blockquote { position: relative; width: fit-content; max-width: 56ch; padding: 13px 20px 15px; border-radius: 14px; font-size: 22px; line-height: 1.25; ${PLATE} }
.hb blockquote b { display: block; margin-bottom: 3px; font: 700 17px/1.1 var(--font-display); color: var(--game-violet); }
.hb-choices { list-style: none; display: grid; gap: 14px; }
.hb-choices li { display: grid; grid-template-columns: 1fr 1fr; overflow: hidden; border-radius: 12px; ${PLATE} box-shadow: 0 0 0 2.5px var(--game-ink), 0 5px 0 2px color-mix(in srgb, var(--game-ink) 30%, transparent); }
.hb-choices h3 { grid-column: 1 / -1; padding: 9px 16px 11px; font-size: 22px; background: var(--game-ink); color: var(--game-paper); }
.hb-choices p { display: grid; align-content: start; gap: 2px; padding: 10px 16px 13px; background: color-mix(in srgb, var(--game-coral) 13%, var(--game-paper)); }
.hb-choices p[data-pays="false"] { background: color-mix(in srgb, var(--game-mint) 14%, var(--game-paper)); }
.hb-choices p b { font: 700 16px/1.1 var(--font-display); color: var(--game-coral); }
.hb-choices p[data-pays="false"] b { color: var(--game-mint); }
.hb dl { display: grid; gap: 12px; }
.hb dt { font-weight: 600; }
.hb-chips { display: flex; flex-wrap: wrap; gap: 10px; }
.hb-things:not(:empty) ~ .hb-chips { margin-top: 14px; }
.hb .hb-chips button { padding: 8px 15px 9px; font: 700 19px/1.1 var(--font-display); ${PLATE} }
.hb .hb-chips button:hover { background: var(--game-gold); }

@container (max-width: 980px) {
  .hb-body { padding: 14px 14px 40px; }
  .hb > header { padding: 7px 14px; gap: 8px; }
  .hb > header h1 { font-size: 18px; padding: 6px 12px 7px; border-radius: 9px; }
  .hb nav { gap: 2px; }
  .hb :is(nav button, .hb-back, .hb-close) { min-height: 44px; padding: 0 9px; font-size: 18px; }
  .hb form { min-width: 110px; }
  .hb input { height: 44px; padding: 0 10px; font-size: 16px; }
  .hb-page { gap: 14px 20px; }
  .hb-page > figure { zoom: 0.62; }
  .hb-says > h1 { font-size: 31px; }
  .hb-says, .hb blockquote { font-size: 17px; }
}
@container (max-width: 620px) {
  .hb-page { grid-template-columns: minmax(0, 1fr); }
  .hb nav { order: 5; flex-basis: 100%; }
  .hb nav button { flex: 1; padding: 0 2px; text-align: center; }
  .hb-choices li { grid-template-columns: 1fr; }
}
`;
