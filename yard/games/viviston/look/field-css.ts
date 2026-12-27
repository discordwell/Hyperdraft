// How a wreck field looks in the new look: light words on the dark over each thing, no frame and no plate.
const DARK = '0 0 3px #0d0310, 0 0 8px #0d0310, 0 0 16px #0d0310';
export const LOOK_FIELD_CSS = `
.hf[data-made="field"] { --good: #a9e3d3; --bad: #ff9c8a; } .hf[data-made="field"] .hf-tendon { display: none; }
.hf[data-made="field"] .hf-foot { left: 0; right: 0; } .hf[data-made="field"] .hf-foot button { background: rgba(20, 6, 22, .62); color: #fbefe3; border: 1.5px solid #8d7480; box-shadow: none; } .hf[data-made="field"] .hf-foot button:is(:hover, :focus-visible) { border-color: #fbefe3; }
.lk-field-head { position: absolute; z-index: 2; left: 54px; top: 12px; display: flex; align-items: baseline; gap: 26px; color: #fbefe3; text-shadow: ${DARK}; } .lk-field-head h1 { font-size: 36px; line-height: 1.04; margin: 0; } .lk-field-head :is(.hf-swap, em) { font-size: 19px; font-style: normal; } .lk-field-head em { color: var(--bad); }
.lk-field { position: absolute; z-index: 1; transform-origin: 0 0; pointer-events: none; color: #fbefe3; text-shadow: ${DARK}; }
.lk-find { position: absolute; top: 0; } .lk-find > .hf-choice { position: absolute; left: 8px; right: 8px; bottom: 0; pointer-events: auto; text-align: center; } .lk-find .lk-zone { translate: -8px 0; pointer-events: auto; } .lk-find .lk-answer:disabled { pointer-events: none; }
.hf .lk-find[style*="--says"] .lk-answer { font-size: var(--says); }
.lk-find .hf-hands { display: flex; justify-content: center; gap: 1px; margin-bottom: 4px; color: #f0cfc2; } .lk-find .lk-answer > b { margin-bottom: 3px; } .lk-find .lk-brings { justify-content: center; text-align: left; margin-top: 2px; } .lk-find .lk-gives { display: block; text-wrap: balance; color: var(--good); }
.lk-find .lk-answer { transition: opacity .2s; } .lk-find[data-lifted="true"] .lk-answer > b { color: #ffe3b8; } .lk-find .lk-answer:disabled { opacity: .36; } .lk-find:hover .lk-answer:disabled { opacity: .62; }
.lk-find .hf-why { position: absolute; left: 0; right: 0; top: 100%; z-index: 2; opacity: 0; transition: opacity .15s; color: var(--bad); font-size: 17.4px; pointer-events: none; } .lk-find:hover .hf-why { opacity: 1; }
/* On a phone the words of a part need all the room under the bar: what a part takes is said beside Undo. */ .hf[data-form="phone"] .lk-field-head { left: 94px; top: auto; bottom: 8px; display: block; width: 128px; line-height: 1.2; } .hf[data-form="phone"][data-made="field"] .hf-foot { left: auto; right: 14px; bottom: 12px; } .hf[data-form="phone"] .lk-field-head :is(.hf-swap, em) { font-size: 12px; } .hf[data-form="phone"] .lk-find > .hf-choice { left: 3px; right: 3px; } .hf[data-form="phone"] .lk-find .hf-why { font-size: 11.5px; }
`;
