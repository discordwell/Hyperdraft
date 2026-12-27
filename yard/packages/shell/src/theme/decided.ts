// The page of a fight that is decided (docs/yard/shell/ends.md), by `data-decided` on its root (app/Decided.tsx). What lay
// on the table goes with the blow that decides it: the hand sinks out of the page, and the foot of the page with its piles,
// UNDO and END TURN, what the foes meant to do, and the plates of those who fell fade. The hero's plate stays, and every plate
// of a lost fight, whose bars say how it stood. It goes by the names every game gives these, and over any rule of a game's, so
// that a new game has it without asking: what else of its own goes with them it marks `data-table`, what stays `data-stays`,
// and a fight's page that clears itself says so by `data-ends="own"`. The words of a run that is over stand where the hand
// lay, in the page's own ink; a game's sheet dresses them by `[data-region="decided"]`. `--ends`: how fast all this is.

export const DECIDED_CSS = `
@keyframes yard-leaves { to { opacity: 0; visibility: hidden; } }
@keyframes yard-sinks { to { translate: 0 var(--sinks, 110%); opacity: 0; visibility: hidden; } }
@keyframes yard-says { from { opacity: 0; scale: 1.12; } }
[data-decided]:not(:has([data-ends="own"])) :is([data-region="band"] > *, [data-region="undo"], [data-region="play-says"], [data-control="end-turn"], [data-control="undo"], [data-zone="draw"], [data-zone="discard"], [data-zone="exhausted"], [data-intent-of], [data-table]):not([data-stays], [data-stays] *, [data-hand], [data-zone="hand"], [data-plate-owner="hero"]),
[data-decided]:not([data-decided="lost"], :has([data-ends="own"])) [data-plate-owner]:not([data-plate-owner="hero"], [data-stays]) { pointer-events: none !important; animation: yard-leaves calc(260ms * var(--ends)) ease-in calc(160ms * var(--ends)) both !important; }
[data-decided]:not(:has([data-ends="own"])) :is([data-hand], [data-zone="hand"]:not([data-hand] *)):not([data-stays]) { pointer-events: none !important; animation: yard-sinks calc(380ms * var(--ends)) ease-in calc(160ms * var(--ends)) both !important; }
/* It is as large as the page. */
[data-decided] [data-hand] { --sinks: 28%; }
:where([data-region="decided"]) { position: absolute; inset: auto 0 5%; z-index: var(--z-flight); height: 26%; display: grid; place-items: center; padding: 0 6%; pointer-events: none; text-align: center; }
:where([data-region="decided"]) > :where(p) { margin: 0; font-size: 84px; line-height: 1.05; text-wrap: balance; color: var(--on-ground); -webkit-text-stroke: 0.14em var(--ground); paint-order: stroke fill; animation: yard-says calc(320ms * var(--ends)) ease-out both; }
:where([data-region="decided"][data-form="phone"]) > :where(p) { font-size: 44px; }`;
