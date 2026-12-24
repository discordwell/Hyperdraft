// What a won fight leaves on the water (../pages/float.tsx): square paper lanterns on wooden floats, as are set out at a
// feast, a card for the front of each. They come up where they lie, one after another, and then lie still: they are read.

const WOOD = { light: "#c98f60", base: "#8a583b", dark: "#4a2c2c" };
const LAMP = "255, 200, 114", NIGHT = "7, 13, 34";

/** The float: a board with a lip, its near edge lit from the paper over it, and the ends of the two posts. */
export function floatSvg(w: number, h: number): string {
  const lip = h * 0.42, in_ = w * 0.035;
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true" style="display:block;overflow:visible">
    <path d="M${in_} 0H${w - in_}L${w} ${lip}H0Z" fill="${WOOD.light}"/><path d="M${in_ + w * 0.05} ${h * 0.05}H${w - in_ - w * 0.05}L${w * 0.93} ${lip * 0.82}H${w * 0.07}Z" fill="rgb(${LAMP})" fill-opacity=".55"/>
    <path d="M0 ${lip}H${w}L${w * 0.985} ${h * 0.92}Q${w / 2} ${h * 1.02} ${w * 0.015} ${h * 0.92}Z" fill="${WOOD.base}"/><path d="M0 ${lip}H${w}V${lip + h * 0.09}H0Z" fill="#e4b27c" fill-opacity=".75"/>
    <path d="M${w * 0.01} ${h * 0.74}H${w * 0.99}L${w * 0.985} ${h * 0.92}Q${w / 2} ${h * 1.02} ${w * 0.015} ${h * 0.92}Z" fill="${WOOD.dark}" fill-opacity=".7"/>
    <path d="M${w * 0.18} ${h * 0.6}h${w * 0.16}M${w * 0.55} ${h * 0.66}h${w * 0.22}" stroke="${WOOD.dark}" stroke-width="${Math.max(1, h * 0.03)}" stroke-opacity=".6" fill="none"/></svg>`;
}

/** Where a float parts the water as it comes up: a crest that is nowhere straight, and the light it throws on the ripples nearest. */
export function crestSvg(w: number, h: number): string {
  const y = h * 0.34, n = 11, at = (k: number, up: number): string => `${((k / n) * w).toFixed(1)} ${(y + up * h).toFixed(1)}`;
  const over = [0, -0.1, -0.03, -0.17, -0.06, -0.2, -0.08, -0.14, -0.03, -0.12, -0.04, 0], under = [0, 0.05, 0.11, 0.05, 0.15, 0.08, 0.17, 0.06, 0.13, 0.05, 0.08, 0];
  const line = (of: readonly number[], back: boolean): string => { const all = of.map((up, k) => at(k, up)); if (back) all.reverse(); return all.slice(1).map((p, k) => { const [x, v] = p.split(" ").map(Number) as [number, number], [x0, v0] = all[k]!.split(" ").map(Number) as [number, number]; return `C${((x0 + x) / 2).toFixed(1)} ${v0} ${((x0 + x) / 2).toFixed(1)} ${v} ${x} ${v}`; }).join(""); };
  const fleck = (x: number, wide: number, down: number, on: number): string => `<ellipse cx="${w * x}" cy="${h * down}" rx="${w * wide}" ry="${Math.max(0.8, h * 0.028)}" fill="rgb(${LAMP})" fill-opacity="${on}"/>`;
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true" style="display:block;overflow:visible">
    <path d="M${at(0, 0)}${line(over, false)}${line(under, true)}Z" fill="#dff0f4" fill-opacity=".9"/>
    ${fleck(0.3, 0.15, 0.56, 0.8)}${fleck(0.68, 0.19, 0.6, 0.7)}${fleck(0.46, 0.12, 0.74, 0.55)}${fleck(0.8, 0.07, 0.78, 0.4)}${fleck(0.22, 0.06, 0.84, 0.35)}${fleck(0.57, 0.09, 0.92, 0.3)}</svg>`;
}

export const FLOAT_CSS = `
@property --sunk { syntax: "<number>"; inherits: true; initial-value: 0; }
/* One row, whose floats may stand out over its own room on both sides alike. */
.deal[data-floats] { flex-wrap: nowrap; overflow: visible; }
.deal[data-floats] > * { position: relative; flex: none; }
.float { position: absolute; inset: 0; pointer-events: none; z-index: -1; }
.deal[data-floats] > * { isolation: isolate; }
.float > * { position: absolute; display: block; }
/* The light in the paper, round the card that is its front, and the paper itself, brightest low down where the candle is. */
.float-light { inset: -22% -30% -14%; border-radius: 42%; background: radial-gradient(closest-side, rgba(${LAMP}, 0.72), rgba(${LAMP}, 0.3) 62%, rgba(${LAMP}, 0.08) 82%, transparent); }
.float-paper { inset: -3.4% -4.4% 0; border-radius: 5px 5px 0 0; background: radial-gradient(75% 60% at 50% 100%, #fffbe6, #ffe9ac 50%, #ffcf74 100%); box-shadow: 0 0 calc(var(--post) * 3.4) rgba(${LAMP}, 0.8), inset 0 0 calc(var(--post) * 1.2) rgba(214, 120, 46, 0.42); }
.float-post { top: -5%; bottom: 0; width: var(--post); border-radius: calc(var(--post) * 0.35); background: linear-gradient(90deg, ${WOOD.dark}, ${WOOD.base} 40%, ${WOOD.light}); box-shadow: 0 0 0 1px rgba(${NIGHT}, 0.4); }
.float-post:nth-of-type(3) { left: calc(-4.4% - var(--post) * 0.5); }
.float-post:nth-of-type(4) { right: calc(-4.4% - var(--post) * 0.5); }
.float-post::before { content: ""; position: absolute; left: -18%; right: -18%; top: calc(var(--post) * -0.35); height: calc(var(--post) * 0.7); border-radius: 40%; background: ${WOOD.light}; }
.float-board { left: -7.5%; right: -7.5%; top: calc(100% - var(--sits) * 0.2); height: var(--sits); }
/* Up out of the water: the thing rises and what is under the water's line is not seen; the sea it parts stands still. */
.deal[data-floats] > * { --under: calc((110% + var(--sits)) * var(--sunk)); translate: 0 var(--under); animation: float-up calc(640ms * var(--pace, 1)) cubic-bezier(0.18, 0.8, 0.3, 1) calc((120ms + 130ms * min(var(--n, 0), 5)) * var(--pace, 1)) backwards; }
@keyframes float-up { from { --sunk: 1; } }
.deal[data-floats] > * > :not(.float-sea) { clip-path: inset(-30% -40% calc(var(--under) - var(--sits) * (0.7 + 2.1 * max(0, 1 - var(--sunk) * 16))) -40%); }
.float-sea { position: absolute; inset: 0; z-index: 1; pointer-events: none; translate: 0 calc(var(--under) * -1); }
.float-sea > * { position: absolute; display: block; }
/* It lies in its own light on the water, which is seen in the water before it is up. */
.float-wet { left: -7%; right: -7%; top: calc(100% + var(--sits) * 0.8); height: calc(var(--sits) * 1.5); background: repeating-linear-gradient(180deg, rgba(${LAMP}, 0.75) 0 2px, transparent 2px 6px); mask: radial-gradient(closest-side at 50% 0, #000, transparent); -webkit-mask: radial-gradient(closest-side at 50% 0, #000, transparent); opacity: 0.55; }
.float-deep { left: -22%; right: -22%; top: calc(100% + var(--sits) * 0.7); height: calc(var(--sits) * 3); background: radial-gradient(closest-side at 50% 0, rgba(${LAMP}, 0.75), rgba(${LAMP}, 0.22) 50%, transparent); opacity: 0; }
.float-crest { left: -9%; right: -9%; top: calc(100% + var(--sits) * 0.45); height: calc(var(--sits) * 0.8); opacity: 0; }
.float-ring { left: 50%; top: calc(100% + var(--sits) * 0.72); width: 118%; height: calc(var(--sits) * 0.8); translate: -50% -50%; border-radius: 50%; border: 1.5px solid rgba(214, 236, 246, 0.75); opacity: 0; }
.deal[data-floats] .float-sea > :not(.float-wet) { animation: 1100ms ease-out calc((120ms + 130ms * min(var(--n, 0), 5)) * var(--pace, 1)) backwards; animation-duration: calc(1100ms * var(--pace, 1)); }
.deal[data-floats] .float-sea > .float-ring { animation-name: float-ring; }
.deal[data-floats] .float-sea > .float-deep { animation-name: float-deep; }
.deal[data-floats] .float-sea > .float-crest { animation-name: float-crest; }
@keyframes float-ring { 0% { opacity: 0; scale: 0.5; } 25% { opacity: 0.9; } 100% { opacity: 0; scale: 1.35; } }
@keyframes float-deep { 0% { opacity: 0; } 12% { opacity: 1; } 45% { opacity: 0.6; } 100% { opacity: 0; } }
@keyframes float-crest { 0% { opacity: 0; scale: 0.7 0.6; } 10% { opacity: 1; scale: 1 1.25; } 50% { opacity: 0.9; } 100% { opacity: 0; scale: 1.1 0.5; } }
.deal[data-floats] .float-light { transition: opacity 180ms; opacity: 0.8; }
.deal[data-floats] > :has(.deal-card:is(:hover, :focus-visible)) .float-light { opacity: 1; }
`;
