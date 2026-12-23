// How what she holds after a fight is written and drawn (`hold.tsx`).

const T = (ink: string, share: number): string => `color-mix(in srgb, var(--game-${ink}) ${share}%, transparent)`;

export const HOLD_CSS = `
.hf-hold-layer { position: absolute; inset: 0; }
.hf-hold-seen { position: absolute; left: 0; top: 0; filter: drop-shadow(0 6px 7px ${T("abyss", 60)}); transition: opacity .2s; } .hf-hold-seen > * { display: block; width: 100% !important; height: 100% !important; object-fit: contain; }
.hf-hold-seen[data-find$=":wreck"] > * { scale: 1.24; } .hf-hold-hand > img { position: absolute; left: 0; top: 0; transform-origin: 0 0; max-width: none; } .hf-hold-hand[data-off] { filter: brightness(.6) saturate(.7); } .hf-hold-hand { transition: filter .2s; }
.hf-hold { position: absolute; inset: calc(-1 * var(--bar)) 0 0 0; }
.hf-hold .hf-wreck { display: contents; }
.hf-hold .hf-thing-at { position: absolute; touch-action: none; }
.hf-hold .hf-choice { display: block; }
.hf .hf-hold .hf-part { display: block; position: relative; width: 100%; height: 100%; padding: 0; text-align: center; color: var(--on); background: none; box-shadow: none; cursor: grab; }
.hf-hold[data-lifted] * { cursor: grabbing !important; }
.hf-hold-find { position: absolute; display: block; opacity: 0; } .hf-hold-find > img { display: block; width: 100%; height: 100%; object-fit: contain; }
.hf-hold-told { position: absolute; left: 0; right: 0; top: 0; display: flex; flex-direction: column; align-items: center; gap: 3px; line-height: 1.26; text-align: center; text-shadow: 0 0 3px ${T("abyss", 95)}, 0 1px 7px ${T("abyss", 95)}, 0 0 18px ${T("abyss", 80)}; transition: opacity .2s; }
.hf-hold-told::before { content: ""; position: absolute; z-index: -1; inset: -26px -34px -30px; border-radius: 50%; background: radial-gradient(closest-side, ${T("abyss", 58)}, ${T("abyss", 40)} 55%, transparent); }
.hf-hold-told > b { font: 700 1.36em/1.08 var(--font-display); }
.hf-hold-told > span { font-family: var(--font-body); font-weight: 400; }
.hf-hold-grip { position: absolute; z-index: 1; } .hf-hold-grip .hf-grip-of { position: static; color: #f6f1e8; } .hf-hold-grip b { text-shadow: 0 0 .1em #0a0e10, 0 0 .2em #0a0e10, 0 0 .34em #0a0e10; } .hf-hold-grip .hf-grip-of > span { filter: drop-shadow(0 0 2px #0a0e10); } .hf-hold-grip [data-changed="true"] { color: #a9e3d3; } .hf-hold[data-lifted] .hf-hold-grip { opacity: 0; }
/* What is up in her hand and pulled is lit, as on a wreck field (found-css.ts). */
.hf-hold-seen[data-lit] { filter: drop-shadow(0 0 2px var(--game-lamp)) drop-shadow(0 0 16px rgb(255 214 140 / .75)); }
.hf-hold-told > i { font: italic 400 1em/1.1 var(--font-display); }
.hf-part:hover .hf-hold-told, .hf-part:focus-visible .hf-hold-told { color: var(--game-white); }
.hf-thing-at[data-off] .hf-hold-told { opacity: .34; }
.hf-goes { position: absolute; left: 0; top: 0; width: 0; height: 0; pointer-events: none; opacity: 0; transition: opacity .18s; font: 700 21px/1.15 var(--font-display); text-shadow: 0 1px 6px ${T("abyss", 95)}; white-space: nowrap; }
.hf-goes[data-shows] { opacity: 1; }
/* A light in her, warm as a lamp. */
.hf-goes > i { position: absolute; left: calc(-1.5 * var(--r)); top: calc(-1.5 * var(--r)); width: calc(3 * var(--r)); height: calc(3 * var(--r)); border-radius: 50%; mix-blend-mode: screen; background: radial-gradient(closest-side, rgb(255 226 168 / .95), rgb(255 186 92 / .62) 34%, rgb(214 104 44 / .24) 66%, transparent); opacity: .8; scale: .9; transition: opacity .16s, scale .22s; } .hf-goes[data-hot] > i { opacity: 1; scale: 1.12; }
.hf-goes[data-of="racks"] > i { left: calc(-1.3 * var(--r)); top: calc(-1.05 * var(--r)); width: calc(2.6 * var(--r)); height: calc(2.1 * var(--r)); background: radial-gradient(closest-side, rgb(255 216 150 / .6), rgb(244 160 78 / .34) 45%, rgb(214 104 44 / .12) 74%, transparent); }
.hf-goes > b { position: absolute; left: var(--x); top: var(--y); translate: -50% 0; display: grid; justify-items: center; gap: 1px; padding: 3px 14px 5px; border-radius: 12px; background: ${T("abyss", 66)}; transition: background .14s, color .14s; } .hf-goes[data-hot] > b { background: ${T("abyss", 90)}; color: var(--game-white); }
.hf-goes > b > span { display: flex; align-items: center; gap: 7px; font: 700 18px/1.15 var(--font-body); } .hf-goes u { text-decoration: none; color: #a9e3d3; }
.hf-ends { display: flex; justify-content: center; gap: 10px; margin-top: 7px; } .hf .hf-ends .hf-plain { display: grid; gap: 0; justify-items: center; min-height: 58px; min-width: 104px; padding: 5px 15px 7px; font-size: 1.14em; line-height: 1.12; border-radius: 16px 13px 17px 12px / 15px 17px 12px 16px; white-space: nowrap; text-shadow: none; cursor: pointer; } .hf-ends .hf-good { font: 700 .86em/1.15 var(--font-body); color: var(--game-teal); }
.hf .hf-waits { position: absolute; padding: 0; min-height: 44px; min-width: 44px; background: none; box-shadow: none; color: var(--on); display: flex; align-items: flex-end; justify-content: center; font: 700 17px/1.1 var(--font-display); text-shadow: 0 0 3px ${T("abyss", 95)}, 0 1px 7px ${T("abyss", 95)}; white-space: nowrap; cursor: pointer; transition: opacity .2s; } .hf-waits:hover b { color: var(--game-white); text-decoration: underline; } .hf-waits[data-off] { opacity: .4; }
.hf-pull { position: absolute; left: 0; right: 0; bottom: 26px; text-align: center; pointer-events: none; font-size: 18px; text-shadow: 0 1px 8px ${T("abyss", 95)}; } .hf:has(.hf-further) .hf-pull { visibility: hidden; }
.hf[data-form="phone"] .hf-ends { gap: 7px; margin-top: 2px; } .hf[data-form="phone"] .hf-ends .hf-plain { min-height: 44px; min-width: 74px; padding: 2px 9px 4px; font-size: 13px; }
.hf[data-form="phone"] .hf-waits { font-size: 12px; } .hf[data-form="phone"] .hf-pull { font-size: 12.5px; line-height: 1.2; bottom: 5px; left: 50%; right: auto; width: 350px; translate: -50% 0; } .hf[data-form="phone"] .hf-pull[data-aside] { left: auto; right: 8px; width: 216px; translate: none; text-align: right; }
.hf[data-form="phone"] .hf-goes { font-size: 13px; } .hf[data-form="phone"] .hf-goes > b { padding: 1px 8px 2px; } .hf[data-form="phone"] .hf-goes > b > span { font-size: 12px; }
.hf[data-form="phone"] .hf-hold-told { gap: 1px; line-height: 1.16; } .hf[data-form="phone"] .hf-hold-told > b { gap: 4px; }
`;
