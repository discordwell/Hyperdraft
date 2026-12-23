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

export const FLOAT_CSS = `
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
/* It lies in its own light on the water. */
.float-wet { left: -7%; right: -7%; top: calc(100% + var(--sits) * 0.7); height: calc(var(--sits) * 1.5); background: repeating-linear-gradient(180deg, rgba(${LAMP}, 0.75) 0 2px, transparent 2px 6px); mask: radial-gradient(closest-side at 50% 0, #000, transparent); -webkit-mask: radial-gradient(closest-side at 50% 0, #000, transparent); opacity: 0.55; }
.float-ring { left: 50%; top: calc(100% + var(--sits) * 0.72); width: 118%; height: calc(var(--sits) * 0.8); translate: -50% -50%; border-radius: 50%; border: 1.5px solid rgba(214, 236, 246, 0.75); opacity: 0; }
/* Up out of the water: the thing rises and what is under the water's line is not seen, so the line stands still. */
.deal[data-floats] > * { animation: float-up calc(640ms * var(--pace, 1)) cubic-bezier(0.18, 0.8, 0.3, 1) calc((120ms + 130ms * min(var(--n, 0), 5)) * var(--pace, 1)) both; }
@keyframes float-up { from { translate: 0 calc(100% + var(--sits)); clip-path: inset(-30% -40% calc(100% + var(--sits) * 0.3) -40%); } to { translate: 0 0; clip-path: inset(-30% -40% calc(var(--sits) * -2.6) -40%); } }
.deal[data-floats] .float-ring { animation: float-ring calc(1100ms * var(--pace, 1)) ease-out calc((200ms + 130ms * min(var(--n, 0), 5)) * var(--pace, 1)) backwards; }
@keyframes float-ring { 0% { opacity: 0; scale: 0.5; } 25% { opacity: 0.9; } 100% { opacity: 0; scale: 1.35; } }
.deal[data-floats] .float-light { transition: opacity 180ms; opacity: 0.8; }
.deal[data-floats] > :has(.deal-card:is(:hover, :focus-visible)) .float-light { opacity: 1; }
`;
