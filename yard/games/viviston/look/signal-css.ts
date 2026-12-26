// How a signal looks in the new look. Light words on the dark, at the things they are about: no frame, no panel, no row of buttons.
const DARK = '0 0 3px #0d0310, 0 0 8px #0d0310, 0 0 16px #0d0310';
export const LOOK_SIGNAL_CSS = `
.hf[data-made="call"] { --good: #a9e3d3; --bad: #ff9c8a; touch-action: none; } .hf[data-made="call"] .hf-tendon { display: none; }
.lk-call { position: absolute; transform-origin: 0 0; pointer-events: none; color: #fbefe3; text-shadow: ${DARK}; }
.lk-call > header { position: absolute; width: 540px; } .lk-call > header > h1 { white-space: nowrap; } .lk-call > .hf-choice { pointer-events: auto; } .lk-call h1 { font-size: 46px; line-height: 1.04; margin: 0 0 12px; } .lk-call p { font-size: 21px; line-height: 1.34; margin: 0; text-wrap: pretty; }
.lk-call > .hf-choice { position: absolute; text-align: left; margin-top: var(--down, 0px); } .lk-call .lk-zone { margin-top: calc(-1 * var(--down, 0px)); } /* What the word of its people means is told by the word itself, pointed at or held: with it the words of a part ran over the answer below (seen 2026-12-26). */ .lk-call .hf-remind { display: none; }
.hf .lk-answer { position: relative; display: block; width: 100%; padding: 0; border: 0; background: none; box-shadow: none; text-align: inherit; color: inherit; font-family: var(--font-body); font-weight: 400; font-size: max(18.2px, calc(14px / var(--k))); line-height: 1.25; text-shadow: inherit; outline-offset: 6px; }
.lk-answer > b { display: block; font-family: var(--font-display); font-size: 23px; line-height: 1.12; margin-bottom: 4px; text-wrap: balance; } .lk-answer > em { display: block; font-style: normal; } .lk-answer > .hf-bad { color: var(--bad); } .lk-answer > .hf-good { color: var(--good); }
.lk-zone { position: absolute; }
.lk-answer { transition: opacity .14s; } :is([data-pulls="has"], [data-pulls="does"]) .hf .lk-answer { opacity: .14; } /* what can be done with what is up is read on, and best the one it is held to (asked for so, 2026-12-24) */ [data-pulls="has"] .hf .lk-answer[data-takes="it"] { opacity: .67; } [data-pulls="has"] .hf .lk-answer[data-takes="here"] { opacity: 1; } [data-pulls="does"] .hf .lk-answer { pointer-events: none; }
.hf[data-made="call"] .hf-foot button { background: rgba(20, 6, 22, .62); color: #fbefe3; border: 1.5px solid #8d7480; box-shadow: none; } .hf[data-made="call"] .hf-foot button:is(:hover, :focus-visible) { border-color: #fbefe3; }
.lk-brings { display: flex; gap: 10px; align-items: flex-start; margin-top: 5px; } .hf .lk-brings > .hf-grip-of { position: static; flex: none; margin-top: 3px; color: #fff6ea; } .hf .lk-answer [data-word] { color: inherit; text-decoration-color: #a78a92; } .hf .lk-answer .lk-brings :is(em, strong, [data-changed="true"]) { color: var(--good); font-style: normal; font-weight: 700; }
.lk-answer:is(:hover, :focus-visible):not(:disabled) > b { color: #fff; text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; } .lk-answer:disabled { color: #b3a3aa; } .lk-answer:disabled > .hf-good { color: inherit; } .hf .lk-answer:active:not(:disabled) { scale: none; }
.lk-call .hf-why { color: var(--bad); font-size: 17.4px; text-align: inherit; }
.lk-call-who { position: absolute; z-index: 0; overflow: hidden; pointer-events: none; animation: lk-who .5s ease-out; } @keyframes lk-who { from { opacity: 0; translate: -18px 0; } }
.lk-call-who[data-cut="fades"] { -webkit-mask-image: linear-gradient(to top, transparent, #000 16%); mask-image: linear-gradient(to top, transparent, #000 16%); }
.lk-calling { z-index: 0; } .lk-call { z-index: 1; } .lk-call-seen { position: absolute; inset: 0; width: 100%; height: 100%; }
.hf[data-form="phone"] .lk-call > header { width: 330px; } .hf[data-form="phone"] .lk-call h1 { font-size: 22px; margin-bottom: 3px; } .hf[data-form="phone"] .lk-call p { font-size: 12.5px; line-height: 1.24; }
.hf[data-form="phone"] .lk-answer { font-size: 11.5px; line-height: 1.16; } .hf[data-form="phone"] .lk-answer > b { font-size: 13.5px; margin-bottom: 1px; } .hf[data-form="phone"] .lk-brings { gap: 5px; margin-top: 2px; } .hf[data-form="phone"] .lk-call .hf-why { font-size: 11.5px; }
`;
