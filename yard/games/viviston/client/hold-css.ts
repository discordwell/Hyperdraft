// How what she holds after a fight is written and drawn (`hold.tsx`).

const T = (ink: string, share: number): string => `color-mix(in srgb, var(--game-${ink}) ${share}%, transparent)`;

export const HOLD_CSS = `
.hf-hands { position: absolute; inset: 0; }
.hf-seen { position: absolute; left: 0; top: 0; filter: drop-shadow(0 0 1px #9fb0bd) drop-shadow(0 8px 10px ${T("abyss", 60)}); transition: opacity .2s; } .hf-seen > * { display: block; width: 100% !important; height: 100% !important; object-fit: contain; }
.hf-seen[data-off] { opacity: .38; }
.hf-hold { position: absolute; inset: calc(-1 * var(--bar)) 0 0 0; }
.hf-hold .hf-wreck { display: contents; }
.hf-hold .hf-thing-at { position: absolute; touch-action: none; }
.hf-hold .hf-choice { display: block; }
.hf .hf-hold .hf-part { display: block; position: relative; width: 100%; height: 100%; padding: 0; text-align: center; color: var(--on); background: none; box-shadow: none; cursor: grab; }
.hf-hold[data-lifted] * { cursor: grabbing !important; }
.hf-find { position: absolute; display: block; opacity: 0; } .hf-find > img { display: block; width: 100%; height: 100%; object-fit: contain; }
.hf-told { position: absolute; left: 0; right: 0; top: 0; display: flex; flex-direction: column; align-items: center; gap: 3px; line-height: 1.26; text-align: center; text-shadow: 0 0 3px ${T("abyss", 95)}, 0 1px 7px ${T("abyss", 95)}, 0 0 18px ${T("abyss", 80)}; transition: opacity .2s; }
.hf-told::before { content: ""; position: absolute; z-index: -1; inset: -26px -34px -30px; border-radius: 50%; background: radial-gradient(closest-side, ${T("abyss", 58)}, ${T("abyss", 40)} 55%, transparent); }
.hf-told > b { display: flex; align-items: center; gap: 9px; font: 700 1.34em/1.1 var(--font-display); } .hf-told > b .hf-grip-of { position: static; color: var(--game-white); text-shadow: 0 0 3px ${T("abyss", 100)}, 0 0 4px ${T("abyss", 100)}, 0 2px 9px ${T("abyss", 95)}; }
.hf-told > span { font-family: var(--font-body); font-weight: 400; }
.hf-told > b .hf-grip-of b { text-shadow: inherit; } .hf-told > b .hf-grip-of > span { filter: drop-shadow(0 0 2px var(--game-abyss)); } .hf-told > b .hf-grip-of[data-changed="true"] { color: #a9e3d3; }
.hf-told > i { font: italic 400 1em/1.1 var(--font-display); }
.hf-part:hover .hf-told, .hf-part:focus-visible .hf-told { color: var(--game-white); }
.hf-thing-at[data-off] .hf-told { opacity: .34; }
.hf-goes { position: absolute; left: 0; top: 0; box-sizing: border-box; border: 2.5px dashed ${T("bone", 80)}; border-radius: 16px; pointer-events: none; opacity: 0; transition: opacity .14s; background: ${T("abyss", 20)}; font: 700 21px/1.15 var(--font-display); text-shadow: 0 1px 6px ${T("abyss", 95)}; white-space: nowrap; }
.hf-goes[data-shows] { opacity: .92; } .hf-goes[data-hot] { opacity: 1; border: 4px solid var(--game-white); background: rgb(255 210 122 / .26); box-shadow: 0 0 34px rgb(255 210 122 / .4); }
.hf-goes > b { position: absolute; left: 50%; top: calc(100% + 7px); translate: -50% 0; display: grid; justify-items: center; gap: 1px; padding: 3px 14px 5px; border-radius: 12px; background: ${T("abyss", 62)}; } .hf-goes[data-hot] > b { background: ${T("abyss", 84)}; }
.hf-goes > b > span { display: flex; align-items: center; gap: 7px; font: 700 18px/1.15 var(--font-body); } .hf-goes u { text-decoration: none; color: #a9e3d3; }
.hf-goes[data-of="mouth"] { border-radius: 50%; }
.hf-ends { display: flex; justify-content: center; gap: 10px; margin-top: 7px; } .hf .hf-ends .hf-plain { display: grid; gap: 0; justify-items: center; min-height: 58px; min-width: 104px; padding: 5px 15px 7px; font-size: 1.14em; line-height: 1.12; border-radius: 16px 13px 17px 12px / 15px 17px 12px 16px; white-space: nowrap; text-shadow: none; cursor: pointer; } .hf-ends .hf-good { font: 700 .86em/1.15 var(--font-body); color: var(--game-teal); }
.hf .hf-waits { position: absolute; padding: 0; min-height: 44px; min-width: 44px; background: none; box-shadow: none; color: var(--on); display: flex; align-items: flex-end; justify-content: center; font: 700 17px/1.1 var(--font-display); text-shadow: 0 0 3px ${T("abyss", 95)}, 0 1px 7px ${T("abyss", 95)}; white-space: nowrap; cursor: pointer; transition: opacity .2s; } .hf-waits:hover b { color: var(--game-white); text-decoration: underline; } .hf-waits[data-off] { opacity: .4; }
.hf-pull { position: absolute; left: 0; right: 0; bottom: 26px; text-align: center; pointer-events: none; font-size: 18px; text-shadow: 0 1px 8px ${T("abyss", 95)}; } .hf:has(.hf-further) .hf-pull { visibility: hidden; }
.hf[data-form="phone"] .hf-ends { gap: 7px; margin-top: 2px; } .hf[data-form="phone"] .hf-ends .hf-plain { min-height: 44px; min-width: 74px; padding: 2px 9px 4px; font-size: 13px; }
.hf[data-form="phone"] .hf-waits { font-size: 12px; } .hf[data-form="phone"] .hf-pull { font-size: 12.5px; bottom: 10px; }
.hf[data-form="phone"] .hf-goes { font-size: 13px; border-width: 1.5px; } .hf[data-form="phone"] .hf-goes > b > span { font-size: 12px; } .hf[data-form="phone"] .hf-goes[data-hot] { border-width: 2.5px; }
.hf[data-form="phone"] .hf-told { gap: 1px; line-height: 1.16; } .hf[data-form="phone"] .hf-told > b { gap: 4px; }
`;
