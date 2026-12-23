// The lamp room, where the settings are (../lamp-room.tsx): one stands behind the panes of a lighthouse at night, the game
// outside. The room is as light as its two lamps are turned up.

import { night, warm } from "../road/skin/look.ts";

const PALE = "#dcebf2", BRASS = "#dda044";

/** The panes: a lattice of iron bars, as a lighthouse has them so that no upright bar shuts off a ship's view of the light. */
export function panesSvg(wide: number, high: number, pane: number): string {
  const bars: string[] = [];
  for (let x = -high; x < wide + high; x += pane) bars.push(`M${x} 0L${x + high * 0.62} ${high}`, `M${x} 0L${x - high * 0.62} ${high}`);
  const d = bars.join("");
  return `<svg width="${wide}" height="${high}" viewBox="0 0 ${wide} ${high}" fill="none" style="position:absolute;inset:0"><path d="${d}" stroke="#060b1c" stroke-width="13" stroke-opacity=".9"/><path d="${d}" stroke="#26355d" stroke-width="7"/><path d="${d}" stroke="#6b83ad" stroke-width="1.500" stroke-opacity=".5" transform="translate(-2.500 0)"/></svg>`;
}

export const lampRoomStyle = `
.lamp-room{position:absolute;inset:0;z-index:var(--z-dialog);overflow:hidden;color:${PALE};background:${night(0.86)};outline:none;animation:lamp-room-in .3s ease-out}
@keyframes lamp-room-in{from{opacity:0}}
.lamp-room *{box-sizing:border-box}
.lamp-room .room-panes{position:absolute;inset:0;opacity:.5}
.lamp-room .room-light{position:absolute;inset:0;pointer-events:none;background:radial-gradient(60% 74% at var(--lamps-x) 76%,${warm(0.34)},${warm(0.1)} 46%,transparent 78%),linear-gradient(${night(0.1)},transparent 40%);opacity:var(--room);transition:opacity .2s}
.lamp-room button{appearance:none;font:inherit;color:inherit;text-transform:none;letter-spacing:0;min-width:0;min-height:0;cursor:pointer}
.lamp-room h2,.lamp-room h3{margin:0;font-family:var(--font-display);font-weight:400;text-transform:none;letter-spacing:0;text-shadow:0 1px 2px ${night(0.95)},0 0 14px ${night(0.9)}}
.lamp-room h2{position:absolute;left:var(--edge);top:var(--top);font-size:var(--big);line-height:1.1}
.room-close{position:absolute;right:var(--edge);top:var(--top);width:var(--close);height:var(--close);padding:0;border-radius:50%;border:1px solid rgba(220,235,242,.34);background:${night(0.7)};font-size:calc(var(--close)*.44);line-height:1;transition:border-color .14s,color .14s,translate .08s}
.room-close:is(:hover,:focus-visible){border-color:${BRASS};color:#ffe2a0;outline:none}
.room-line{position:absolute;left:0}
.room-line>span:first-child{position:absolute;inset:0;pointer-events:none}
.room-group{position:absolute;top:0;display:block}
.room-group h3{position:absolute;left:0;right:0;text-align:center;font-size:var(--head);line-height:1.1;color:#ffd98f;white-space:nowrap}
.room-note{position:absolute;margin:0;font-size:var(--small);line-height:1.35;color:rgba(220,235,242,.82);text-shadow:0 1px 2px ${night(0.95)}}
.lamp-room .room-pick{position:absolute;padding:0;border:0;background:none;box-shadow:none;display:block;transition:translate .08s}
.lamp-room .room-pick:is(:focus,:focus-visible){outline:none;box-shadow:none}
.room-pick:focus-visible>i:not(.room-glow){filter:drop-shadow(0 0 5px #ffe2a0)}
.room-pick>b{position:absolute;left:calc(50% - .8px);top:0;width:1.6px;background:#7f6049}
.room-pick>i{position:absolute;display:block}
.room-pick>.room-glow{border-radius:50%;background:radial-gradient(closest-side,var(--paper-lit),transparent);mix-blend-mode:screen;opacity:0;transition:opacity .2s}
.room-pick>.room-lit{opacity:0;transition:opacity .2s}
.room-pick:is(:hover,:focus-visible) .room-glow{opacity:.3}
.room-pick[aria-checked=true] .room-glow{opacity:.75}
.room-pick[aria-checked=true] .room-lit{opacity:1}
.room-pick>em{position:absolute;left:-10%;right:-10%;font-style:normal;font-family:var(--font-body);font-weight:500;font-size:var(--word);line-height:1.15;text-align:center;color:rgba(220,235,242,.8);text-shadow:0 1px 2px ${night(0.95)},0 0 10px ${night(0.95)}}
.room-pick:is(:hover,:focus-visible)>em{color:#fff}
.room-pick[aria-checked=true]>em{color:#ffe2a0}
.lamp-room .room-pick:is(:active,[data-down]){background:none;translate:0 2px}
.room-sill{position:absolute;left:0;right:0;bottom:0;height:var(--sill);background:linear-gradient(#a8714b 0 5%,#7d5038 6% 46%,#4b2f2d 47% 50%,#5d3a30 51%,#38222a);box-shadow:0 -10px 34px ${night(0.8)}}
.room-sill::before{content:"";position:absolute;inset:0;background:radial-gradient(48% 190% at var(--lamps-x) 0,${warm(0.55)},transparent 74%);opacity:var(--room);transition:opacity .2s}
.room-wick{position:absolute;bottom:calc(var(--sill)*.72);width:var(--lamp);height:var(--lamp);touch-action:none}
.room-wick>img{position:absolute;pointer-events:none;display:block}
.room-wick>.room-halo{position:absolute;border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,${warm(0.75)},${warm(0.2)} 45%,transparent);mix-blend-mode:screen;transition:opacity .12s,scale .12s}
.room-wick .wick-flame{transform-origin:50% 100%;transition:scale .12s}
.room-wick .wick-wheel{overflow:hidden;position:absolute}
.room-wick .wick-teeth{position:absolute;inset:4% 18%;border-radius:50%;background:repeating-linear-gradient(#8b4b33 0 2px,transparent 2px 7px);background-position-y:var(--turned);opacity:.75}
.room-wick input{position:absolute;margin:0;inset:-6% -4% 0;width:108%;height:106%;opacity:0;cursor:ns-resize;writing-mode:vertical-lr;direction:rtl;touch-action:none}
.room-wick:has(input:is(:hover,:focus-visible))>.wick-lamp{filter:drop-shadow(0 0 5px ${warm(0.75)})}
.room-wick>em{position:absolute;left:-20%;right:-20%;top:calc(100% + var(--under));text-align:center;font-style:normal;font-family:var(--font-display);font-size:var(--head);line-height:1.1;color:#ffe9bd;text-shadow:0 1px 3px ${night(0.95)}}
.room-ways{position:absolute;display:flex;gap:var(--between);align-items:center;bottom:calc(var(--sill)*.12);right:var(--edge)}
.lamp-room .room-plate{position:relative;border:2px solid #b9803a;border-radius:7px;background:linear-gradient(#1b3565,#10224a);color:${PALE};font-family:var(--font-display);font-size:var(--plate);line-height:1.1;padding:0 var(--in);height:var(--tall);white-space:nowrap;box-shadow:0 3px 0 #2a1820,0 6px 12px ${night(0.6)},inset 0 0 0 1px rgba(255,224,154,.25);transition:translate .08s,box-shadow .08s,border-color .14s,color .14s}
.room-plate::before,.room-plate::after{content:"";position:absolute;top:calc(50% - 2.500px);width:5px;height:5px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe09a,#8b4b33)}
.room-plate::before{left:6px}.room-plate::after{right:6px}
.room-plate:is(:hover,:focus-visible){border-color:#ffd98f;color:#ffe2a0;outline:none}
.lamp-room .room-plate:is(:active,[data-down]){translate:0 3px;box-shadow:0 0 0 #2a1820,0 2px 5px ${night(0.6)},inset 0 0 0 1px rgba(255,224,154,.25)}
`;
