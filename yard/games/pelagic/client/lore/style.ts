// How the drawers and pages of RULES look (front.tsx, page.tsx), on the panel's own paper (rules.ts). Sizes are a desk's, and
// a phone's after them; the letters of a name are 16 px and 13.

import { asText } from "../../../../packages/shell/src/theme/text.ts";
import { p, water } from "../../skin/palette.ts";
import { sand } from "../../skin/sand.ts";

const down = (w: { readonly high: string; readonly mid: string; readonly low: string }): string => `linear-gradient(${w.high}, ${w.mid} 55%, ${w.low})`;
/** Each act's water behind who lives in it. */
export const WATER = { 1: down(water.blue), 2: down(water.sparks), 3: down(water.bottom) } as const;

const faint = (share: number): string => `color-mix(in srgb, ${p.ink} ${share}%, ${p.paper})`;
const PHONE = `[data-form="phone"]`;

const CSS = `
[data-lore-group] { margin: 0 0 16px; }
[data-lore="signs"] > [role="tabpanel"] { display: flex; flex-wrap: wrap; column-gap: 36px; }
[data-lore-group] > h3, [data-lore-brings] { display: flex; align-items: center; gap: 8px; margin: 0 0 6px; }
[data-lore-grid] { display: flex; flex-wrap: wrap; gap: 4px; }
[data-lore-break] { flex-basis: 100%; height: 0; }
[data-lore-cell] { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 5px; min-width: 0; min-height: 44px; margin: 0; padding: 6px 4px; border: none; border-radius: 14px; background: none; color: ${p.ink}; font-family: var(--font-card); font-weight: 650; font-size: 16px; line-height: 1.12; letter-spacing: normal; text-transform: none; text-align: center; box-shadow: none; }
[data-lore-cell] [data-lore-name] { max-width: 100%; overflow-wrap: break-word; text-wrap: balance; }
[data-lore-cell="sign"] { width: 91px; }
:is([data-lore-cell="foe"], [data-lore-cell="unknown"]) { width: 204px; }
[data-lore-cell="kin"] { width: 122px; }
[data-lore-cell="card"] { width: 126px; }
[data-lore-cell="keepsake"] { width: 126px; }
/* A dark pebble with its sign on it, wet above; no two beside each other are alike. */
[data-lore-mark] { display: inline-grid; place-items: center; box-sizing: border-box; padding: 0 10px; border-radius: 46% 54% 50% 50% / 58% 54% 46% 42%; background: radial-gradient(110% 100% at 38% 0%, #3a6152 0%, ${p.ink} 58%); box-shadow: inset 0 2px 0 rgba(255,255,255,.22), 0 4px 0 -1px ${sand.dug}; color: ${p.paper}; }
[data-lore-cell]:nth-child(even) > [data-lore-mark] { border-radius: 55% 45% 47% 53% / 50% 60% 40% 50%; }
[data-lore-mark="stop"] { padding: 0 2px; }
[data-lore-shade] { display: inline-grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: ${p.ink}; }
[data-lore-water] { display: block; box-sizing: border-box; width: 100%; padding: 4px; border: 3px solid ${p.ink}; border-radius: 14px; overflow: hidden; }
[data-lore-cell="foe"] [data-lore-water] { height: 128px; }
[data-lore-cell="kin"] [data-lore-water] { height: 76px; }
[data-lore-scene] { display: block; box-sizing: border-box; width: 100%; border: 3px solid ${p.ink}; border-radius: 14px; overflow: hidden; }
[data-lore-cell="unknown"] [data-lore-scene] { height: 128px; }
[data-lore-dark] { cursor: help; }
[data-lore-dark] img { filter: brightness(0) opacity(.72); }
[data-lore-figure] { display: grid; place-items: center; height: 74px; width: 100%; }
[data-lore-cell="keepsake"] [data-lore-figure] { height: 88px; }
[data-lore-cell="card"] [data-lore-figure] > * { width: 104px !important; height: 70px !important; }
[data-lore-cell="card"] [data-lore-figure] > span { width: 70px !important; }
[data-lore-cell="keepsake"] [data-lore-figure] > * { width: 84px !important; height: 84px !important; }
[data-lore-marks] { display: flex; align-items: center; justify-content: center; gap: 3px; min-height: 22px; }
[data-lore-marks] [data-cost] > span { flex-direction: row !important; }
[data-lore-words] { display: flex; flex-wrap: wrap; gap: 8px; }
[data-lore-word] { min-height: 36px; padding: 3px 13px !important; border-width: 1.8px !important; font-family: var(--font-card) !important; font-size: ${asText(16)}; font-weight: 600; letter-spacing: normal; text-transform: none; }

[data-wiki-sign]:empty { display: none; }
[data-wiki-sign] { float: left; display: flex; gap: 6px; margin: 0 16px 8px 0; }
[data-lore-large] { width: 400px; max-width: 44cqw; aspect-ratio: 400 / 244; }
[data-wiki-body] { container-type: inline-size; }
[data-lore-facts] { display: flex; align-items: center; gap: 10px; margin: 0 0 8px; font-weight: 650; }
[data-lore-rule] { margin: 0 0 10px; font-size: ${asText(20)}; line-height: 1.3; text-wrap: balance; }
[data-lore-rule] > [data-sign] { display: flex !important; width: max-content; margin: 0 0 8px; }
[data-lore-helps] { margin: 0 0 10px; }
[data-lore-helps] > h3 { margin: 0 0 3px; }
[data-lore-helps] > p { margin: 0; }
[data-lore-under] { clear: both; padding-top: 6px; }
/* Beside the picture where there is room for it, else under it as the rest: on a phone the ways would begin below the page's foot. */
[data-lore-by-picture] { clear: none; display: flow-root; min-width: 330px; }
[data-lore-under] section { max-width: 720px; }
[data-lore-under] section > h3 { margin: 14px 0 3px; }
[data-lore-under] section > p { margin: 0 0 6px; }
[data-lore-thing="card"] > p { margin: 0 0 12px; }
[data-lore-beside] { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 14px 30px; }
[data-lore-pair] { display: flex; align-items: center; flex: none; max-width: 100%; }
[data-lore-pair] :is([data-was], [data-becomes]) { position: relative; display: flex; cursor: help; }
[data-lore-stars] { position: absolute; right: 0; top: 0; width: 34px; height: 44px; }
[data-lore-pair] [data-was] .card-new { background: ${faint(15)}; box-shadow: 0 0 0 2px ${faint(15)}; }
[data-lore-arrow] { flex: none; text-align: center; font-size: 40px; line-height: 1; }
[data-lore-good] { flex: 1 1 260px; min-width: 0; }
[data-lore-under] > [data-lore-good] { max-width: none; }
[data-lore-kept] { display: grid; place-items: center; width: 230px; height: 230px; }
[data-lore-kept] img { width: 100% !important; height: 100% !important; }
[data-lore-hunt] { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 14px; }
[data-lore-turn] { flex: 0 0 92px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 6px 4px 8px; border-radius: 14px; background: ${faint(12)}; cursor: help; }
[data-lore-turn="frenzy"] { background: color-mix(in srgb, var(--game-hunt) 70%, ${p.paper}); }
[data-lore-bead] { display: inline-flex; align-items: center; justify-content: center; gap: 3px; min-width: 28px; height: 28px; padding: 0 6px; box-sizing: border-box; border-radius: 99px; background: ${p.ink}; color: ${p.paper}; font-size: 17px; line-height: 1; }
[data-lore-strike] { display: inline-flex; align-items: center; justify-content: center; gap: 3px; height: 30px; padding: 0 9px; box-sizing: border-box; border: 2px solid; border-radius: 99px; font-size: 20px; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; }
[data-lore-does] { display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: 30px; padding: 0 9px; box-sizing: border-box; border-radius: 99px; background: ${p.ink}; color: ${p.paper}; font-size: 19px; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; }
[data-lore-comes] { display: inline-flex !important; align-items: center; gap: 2px; min-width: 0; min-height: 0; padding: 0 !important; border: none !important; background: none; font-size: 16px; letter-spacing: normal; }
[data-lore-comes] img { width: 52px !important; height: 34px !important; }
[data-lore-ways] { display: flex; flex-direction: column; gap: 8px; max-width: 520px; margin: 0 0 14px; }
[data-lore-way] { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding: 9px 26px 12px; border: 3px solid ${p.ink}; border-radius: 34px 40px 36px 42px / 30px 26px 32px 28px; background: linear-gradient(#f3f0df, #d6d6be); box-shadow: 0 6px 0 -1px ${sand.dug}; color: ${p.ink}; font-size: ${asText(22)}; line-height: 1.15; cursor: help; }
[data-lore-more] { align-self: center; display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 0 4px; font-size: ${asText(16)}; }

${PHONE} [data-lore-cell] { font-size: 13px; padding: 4px 2px; }
${PHONE} [data-lore-cell="sign"] { width: 82px; }
${PHONE} :is([data-lore-cell="foe"], [data-lore-cell="unknown"]) { width: 150px; }
${PHONE} :is([data-lore-cell="foe"] [data-lore-water], [data-lore-cell="unknown"] [data-lore-scene]) { height: 96px; }
${PHONE} [data-lore-cell="kin"] { width: 98px; }
${PHONE} [data-lore-cell="kin"] [data-lore-water] { height: 62px; }
${PHONE} :is([data-lore-cell="card"], [data-lore-cell="keepsake"]) { width: 108px; }
${PHONE} [data-lore-word] { min-height: 44px; font-size: ${asText(14)}; }
${PHONE} :is([data-lore-water], [data-lore-scene]) { border-width: 2px; }
${PHONE} [data-lore-way] { padding: 6px 12px 8px; font-size: ${asText(16)}; }
${PHONE} [data-lore-rule] { font-size: ${asText(16)}; }
${PHONE} [data-lore-beside] { gap: 8px 14px; }
${PHONE} [data-lore-stars] { width: 30px; height: 34px; }
${PHONE} [data-lore-arrow] { font-size: 24px; }
${PHONE} [data-lore-kept] { width: 150px; height: 150px; }
${PHONE} [data-lore-turn] { flex-basis: 78px; }
${PHONE} [data-lore-turn] :is([data-lore-strike], [data-lore-does]) { font-size: 17px; height: 27px; padding: 0 7px; }
`;

/** Once, when the part is here. */
export function dress(): void {
  if (typeof document === "undefined" || document.getElementById("pelagic-lore") !== null) return;
  const el = document.createElement("style");
  el.id = "pelagic-lore";
  el.textContent = CSS;
  document.head.append(el);
}
