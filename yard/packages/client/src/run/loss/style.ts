// The page after a loss (run/Room9.tsx, Leaves.tsx): what lies on Strand's table, in the page's own pixels, 1728 by 934,
// from its foot up. The page is set smaller whole; --small is the least its small words are, so that they stay readable, and
// --tap how high a finger needs a thing.

export const LOSS_CSS = `
.loss { --navy: #253140; --cream: #F3ECDA; --red: #D2312B; --yellow: #F2D03C; position: absolute; left: 0; top: 0; transform-origin: 0 0; font-family: var(--font-display); letter-spacing: 0.02em; color: #1D1A19; --cut: var(--cream); }
.loss button { min-width: 0; min-height: 0; letter-spacing: inherit; }
.loss-leaf { position: absolute; bottom: 32px; width: 126px; height: 172px; animation: loss-lays calc(150ms * var(--pace)) var(--ease-out) calc(var(--at, 0ms) * var(--pace)) backwards; }
@keyframes loss-lays { from { opacity: 0; translate: 26px -46px; } }
.loss-leaf:hover, .loss-leaf:focus-visible { z-index: 1; }
.loss-leaf:focus-visible { outline: 3px solid var(--cream); outline-offset: 2px; }
.loss-paper { position: absolute; inset: 0; background-size: 100% 100%; clip-path: polygon(0 3%, 8% 0, 17% 3%, 29% 1%, 41% 3%, 55% 0, 68% 3%, 80% 1%, 91% 3%, 100% 1%, 100% 100%, 0 100%); }
.loss-leaf::before { content: ""; position: absolute; inset: 9px -4px -6px 4px; background: rgba(24, 10, 4, 0.5); }
.loss-leaf > b { position: absolute; left: 9px; top: 8px; font-size: 38px; line-height: 40px; font-weight: 400; color: var(--navy); }
.loss-pic { position: absolute; left: 9px; right: 9px; top: 50px; height: 62px; display: flex; align-items: center; justify-content: center; overflow: hidden; border: 1.5px solid var(--navy); color: var(--navy); background: rgba(37, 49, 64, 0.08); }
.loss-act { font-size: 34px; }
.loss-hp { position: absolute; left: 9px; bottom: 8px; display: flex; align-items: center; gap: 5px; font-size: 45px; line-height: 45px; }
.loss-hp svg { color: var(--red); }
.loss-leaf[data-fatal="true"] { left: 592px; bottom: 14px; width: 238px; height: 316px; rotate: 2.5deg; }
.loss-leaf[data-fatal="true"] > b { left: 17px; top: 14px; font-size: 57px; line-height: 57px; }
.loss-leaf[data-fatal="true"] > .loss-pic { left: 17px; right: 17px; top: 71px; height: 136px; }
.loss-leaf[data-fatal="true"] > .loss-hp { left: 17px; bottom: 12px; gap: 10px; font-size: 74px; line-height: 69px; color: var(--red); }
.loss-by { position: absolute; right: 10px; top: 4px; }
.loss-stamp { position: absolute; left: 7px; top: 156px; rotate: -7deg; padding: 1px 10px 4px; font-size: 62px; line-height: 58px; text-transform: uppercase; white-space: nowrap; color: var(--red); background: rgba(243, 236, 218, 0.94); border: 5px solid var(--red); outline: 2.5px solid var(--red); outline-offset: 3px; }
.loss-his { position: absolute; left: 852px; bottom: 24px; width: 366px; display: flex; align-items: flex-end; gap: 10px; }
.loss-his > .loss-block { position: relative; flex: none; width: 205px; height: 137px; padding: 0; border: 0; background: none center / 100% 100% no-repeat; }
.loss-block > span { position: absolute; left: 24px; bottom: 9px; min-width: 62px; height: 48px; font-size: 46px; line-height: 50px; text-align: center; color: #1D1A19; background: var(--cream); box-shadow: 2px 3px 0 rgba(20, 14, 12, 0.5); }
.loss-relics { flex: 1; display: flex; flex-wrap: wrap-reverse; align-content: flex-start; gap: 4px; padding-bottom: 2px; }
.loss-way { position: absolute; right: 26px; bottom: 28px; width: 462px; display: flex; flex-direction: column; gap: 14px; color: var(--cream); }
.loss-way .loss-again { height: max(90px, var(--tap)); padding: 0; border: 0; border-radius: 0; font-size: 56px; line-height: 92px; color: var(--navy); background: var(--yellow); box-shadow: 6px 8px 0 rgba(20, 10, 6, 0.6); }
.loss-foot { display: flex; justify-content: space-between; align-items: center; height: 38px; font-size: 30px; }
.loss-foot > .serif { font-size: var(--small); line-height: 1.1; letter-spacing: 0; }
.loss-way .loss-foot > button { min-height: var(--tap); padding: 6px 0 6px 60px; margin: -40px 0; border: 0; background: none; color: inherit; font-size: max(30px, calc(var(--small) * 1.1)); line-height: 38px; }
.loss-way :is([data-region="run-count"], .bench) { letter-spacing: 0; }
.loss-way [data-region="run-count"] { order: -2; padding: 10px 16px; background: rgba(12, 9, 8, 0.72); }
.loss-way [data-region="run-count"] .serif { font-size: var(--small) !important; }
.loss-way .bench { order: -1; display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
.loss-way .called { grid-template-columns: 64px minmax(0, 1fr); grid-template-rows: auto auto; gap: 0 14px; padding: 6px 12px; }
.loss-way .called-face { grid-row: 1 / 3; width: 64px; }
.loss-way .called-name { font-size: 27px; }
.loss-way .called-rule { grid-column: 2; font-size: max(17px, calc(var(--small) * 0.8)); line-height: 1.2; }
.loss-says { position: absolute; display: flex; align-items: center; gap: 20px; padding: 24px 30px; border-radius: 14px; background: var(--cream); }
.loss-says > p { position: relative; margin: 0; font-size: 33px; line-height: 40px; letter-spacing: 0; font-style: italic; }
.loss-tail { position: absolute; left: 0; top: 0; overflow: visible; }
.loss-tail path { fill: var(--cream); }
`;
