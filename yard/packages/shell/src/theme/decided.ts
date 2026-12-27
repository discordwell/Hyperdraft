// The page of a fight that is decided (docs/yard/shell/ends.md), by `data-decided` on its root (app/Decided.tsx). What lay
// on the table goes with the blow that decides it: the hand sinks out of the page, and the foot of the page with its piles,
// UNDO and END TURN, what the foes meant to do, and the plates of those who fell fade. The hero's plate stays, and every plate
// of a lost fight, whose bars say how it stood. The words of a run that is over stand where the hand lay, in the page's own
// ink; a game's sheet dresses them by `[data-region="decided"]`.
//
// It goes by the names every game gives these things, and over any rule of a game's, so that a new game has it without asking.
// What else of its own goes with them a game marks `data-table`; what the shell is to leave alone, `data-stays`: of a foot
// marked so the ground stays, and what stands on it goes. A page that puts its hand away itself says `data-stays="hand"`, and
// one that clears all of itself `data-ends="own"`.

/** How long after the blow it sets out, and how long the hand and the rest are on their way, in ms at Normal (`--ends`, 0 where nothing moves). */
const MS = { waits: 160, sinks: 380, fades: 260, says: 320 } as const;
const PAGE = `[data-decided]:not(:has([data-ends="own"]))`;
const FADES = `:is([data-region="band"], [data-region="band"][data-stays] > *, [data-region="undo"], [data-region="play-says"], [data-control="end-turn"], [data-control="undo"], [data-zone="draw"], [data-zone="discard"], [data-zone="exhausted"], [data-intent-of], [data-table]):not([data-stays], [data-hand], [data-zone="hand"], [data-plate-owner="hero"])`;
const FELL = `[data-decided]:not([data-decided="lost"], :has([data-ends="own"])) [data-plate-owner]:not([data-stays], [data-plate-owner="hero"])`;
const HAND = `:is([data-hand], [data-zone="hand"]:not([data-hand] *)):not([data-stays], [data-stays="hand"] *)`;
const goes = (way: string, ms: number): string => `pointer-events: none !important; animation: ${way} calc(${ms}ms * var(--ends)) ease-in calc(${MS.waits}ms * var(--ends)) both !important;`;

export const DECIDED_CSS = `
@keyframes yard-leaves { to { opacity: 0; visibility: hidden; } }
@keyframes yard-sinks { to { translate: 0 var(--sinks, 110%); opacity: 0; visibility: hidden; } }
${PAGE} ${FADES}, ${FELL} { ${goes("yard-leaves", MS.fades)} }
${PAGE} ${HAND} { ${goes("yard-sinks", MS.sinks)} }
/* It is as large as the page. */
[data-decided] [data-hand] { --sinks: 28%; }
@keyframes yard-says { from { opacity: 0; scale: 1.12; } }
:where([data-region="decided"]) { position: absolute; inset: auto 0 5%; z-index: var(--z-flight); height: 26%; display: grid; place-items: center; padding: 0 6%; pointer-events: none; text-align: center; }
:where([data-region="decided"]) > :where(p) { margin: 0; font-size: 84px; line-height: 1.05; text-wrap: balance; color: var(--on-ground); -webkit-text-stroke: 0.14em var(--ground); paint-order: stroke fill; animation: yard-says calc(${MS.says}ms * var(--ends)) ease-out both; }
:where([data-region="decided"][data-form="phone"]) { bottom: 2%; }
:where([data-region="decided"][data-form="phone"]) > :where(p) { font-size: 44px; }`;
