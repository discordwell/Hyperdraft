// The road's inks as the page reads them, and the few moving lights.

import type { CSSProperties } from "react";
import { CHART } from "./chart.ts";

export const ROAD = {
  "--chart-sea": CHART.sea, "--pale": CHART.pale, "--soft": CHART.ink, "--dim": CHART.faint, "--warm": CHART.warm, "--danger": CHART.danger, "--night": `rgb(${CHART.night})`,
} as CSSProperties;

export const warm = (a: number): string => `rgba(${CHART.glow}, ${a})`;
export const night = (a: number): string => `rgba(${CHART.night}, ${a})`;
export const shadowText = `0 1px 2px ${night(0.95)}, 0 0 14px ${night(0.9)}`;
export const glow = (r: number, a = 0.8): string => `drop-shadow(0 0 ${r}px ${warm(a)})`;

/** What takes no press goes under for a moment and comes up again, its light low (the shell's own gives to both sides). */
const noStyle = `@keyframes yard-refused{35%{translate:0 7px;filter:brightness(.5)}60%{translate:0 7px;filter:brightness(.5)}}
[data-refused]{animation:yard-refused 360ms ease-in-out}`;

/** Who is at a cove (../company.tsx), pressed without a sign of it. A phone lets go of the road's own sheet once its picture has. */
export const friendStyle = ".road-friend,.road-friend:is(:hover,:active){position:absolute;margin:0;padding:0;border:0;min-width:0;min-height:0;background:none;box-shadow:none;transform:none;filter:none;border-radius:24px;pointer-events:auto;cursor:default}";

// A stop's name is the stop. Regression (a newcomer on Hard, 2026-12-24): "I pressed the boss's name on the map; only the
// tower answers": the tower grew under the pointer about its middle, and its name went out from under it by 20 px.
export const roadStyle = `${noStyle}
.road-picture,.road-picture canvas{position:absolute;inset:0;width:100%;height:100%}
.road-photo{position:absolute;inset:0;background:left center/auto 100% no-repeat;animation:road-photo 380ms ease-out 700ms both}
@keyframes road-photo{from{opacity:0}}
.road-picture canvas{object-fit:cover;object-position:0 50%}
.road-stop{position:absolute;padding:0;border:0;background:none;min-width:0;min-height:0;display:grid;place-items:center;color:inherit;transform:translate(-50%,-50%);transition:opacity .25s,filter .25s,transform .18s}
.road-stop:disabled{opacity:1}
.road-stop[data-open]{cursor:pointer}
.road-stop[data-open]:hover,.road-stop[data-open]:focus-visible{transform:translate(-50%,-50%) scale(1.12);outline:none}
.road-stop[data-stop-kind="last"]:is(:hover,:focus-visible){transform:translate(-50%,-50%)}
.road-ring{transition:scale .18s}
.road-stop[data-stop-kind="last"]:is(:hover,:focus-visible) .road-ring{scale:1.2}
.road-ring{position:absolute;inset:-9px;border-radius:50%;border:2px solid ${CHART.warm};box-shadow:0 0 18px ${warm(0.5)},inset 0 0 14px ${warm(0.28)}}
.road-stop[data-open]:focus-visible .road-ring{border-width:4px}
.road-ring[data-relief]{opacity:0}
.road-stop[data-open]:focus-visible .road-ring[data-relief]{opacity:1}
.road-lamp{position:absolute;width:92px;height:92px;left:50%;top:50%;margin:-46px;border-radius:50%;background:radial-gradient(circle,${warm(0.42)},${warm(0.12)} 42%,transparent 70%);pointer-events:none}
.road-word{position:absolute;top:100%;left:50%;transform:translate(-50%,8px);white-space:nowrap;font-size:16px;line-height:1.1;padding:2px 12px;background:radial-gradient(closest-side,${night(0.85)} 40%,transparent);text-shadow:${shadowText}}
.road-stop[data-open] .road-word::before{content:"";position:absolute;inset:-14px -4px -8px}
.road-stop[data-open]:hover .road-word{color:${CHART.warm} !important}
.road-answer,.road-pick{font-family:var(--font-body);font-weight:500}
.road-answer{display:block;width:100%;text-align:left;text-transform:none;letter-spacing:0;padding:19px 16px 18px 26px;color:${CHART.pale};min-height:0}
.road-bed{display:grid;place-items:center;gap:5px;padding:13px 16px 15px;min-height:0;color:${CHART.pale};font-family:var(--font-display);font-weight:400;font-size:25px;line-height:1.12;text-transform:none;letter-spacing:0}
.road-bed:is(:hover,:focus-visible):not(:disabled){color:${CHART.warm}}
.road-bed .money{color:${CHART.warm}}
.road-bed:disabled .money{color:inherit}
.road-bed .tokens{gap:18px;font-family:var(--font-body);font-weight:500;font-size:24px;justify-content:center}
.road-ropes{position:absolute;bottom:calc(100% - 9px);width:3px;height:108px;margin-left:-1px;background:linear-gradient(90deg,#c49a6c,#5d4236)}
.road-quiet{padding:0 30px;min-height:52px;font-size:21px;line-height:1;text-transform:none;letter-spacing:0}
.road-answers .road-quiet{position:relative}
/* What lies under a page is reached past its empty places, and by the keyboard after all the page asks. */
.road-page[data-over]{z-index:1;pointer-events:none}.road-page[data-over] > *{pointer-events:auto}
.road-main{padding:0 42px;min-height:62px;font-size:26px;line-height:1;text-transform:none;letter-spacing:0}
.road-pick{position:absolute;padding:0;border:0;background:none;min-width:0;min-height:0;color:inherit;text-transform:none;letter-spacing:0;text-align:center}
.road-pick:disabled{opacity:1;background:none;border:0;box-shadow:none}
.road-pick .road-thing{transition:transform .18s,filter .18s}
.road-pick:hover:not(:disabled) .road-thing,.road-pick:focus-visible .road-thing{filter:drop-shadow(0 0 8px ${warm(1)})}
.road-pick:hover,.road-pick:focus-visible{outline:none;border:0;background:none;box-shadow:none}
.pick-list{scrollbar-width:thin;scrollbar-color:#9fb2d066 transparent;-webkit-mask:linear-gradient(#000 calc(100% - 30px),transparent);mask:linear-gradient(#000 calc(100% - 30px),transparent)}
@media (prefers-reduced-motion: no-preference){
.road-found{position:absolute;inset:-6px;box-sizing:border-box;border:3px solid var(--warm);border-radius:50%;pointer-events:none;animation:road-found 900ms ease-out both}
@keyframes road-found{from{scale:.3;opacity:1;background:rgba(255,214,140,.7)}40%{background:rgba(255,214,140,.25)}to{scale:1.9;opacity:0;background:transparent}}
.road-arrives{position:absolute;box-sizing:border-box;border:3px solid var(--warm);border-radius:50%;opacity:0;pointer-events:none}
.road-moving .road-ring:not([data-relief]){animation:road-ring 2.6s ease-in-out infinite}
.road-moving .road-lamp{animation:road-lamp 3.8s ease-in-out infinite}
.road-moving .road-bob{animation:road-bob 4.4s ease-in-out infinite}
}
@keyframes road-ring{50%{opacity:.45}}
@keyframes road-lamp{40%{opacity:.72}60%{opacity:.95}}
@keyframes road-bob{50%{transform:translateY(-6px) rotate(1.2deg)}}
@keyframes road-in{from{opacity:0}}
@property --open{syntax:"<length>";inherits:false;initial-value:0px}
.asleep{position:absolute;inset:0;z-index:3;pointer-events:none;background:radial-gradient(circle at var(--lamp),transparent calc(var(--open)*.2),${night(0.6)} calc(var(--open)*.6),${night(0.985)} var(--open))}
.deal-marks{display:inline-flex;align-items:center}
.deal-marks-with{font-size:18px;white-space:nowrap;margin-right:4px;text-shadow:${shadowText}}
[data-form="phone"] .deal-marks-with{font-size:14px;margin-right:0}
.shore button.deal-mark,button.deal-mark{display:block;padding:0;border:0;background:none;box-shadow:none;min-width:0;min-height:0;border-radius:50%;transition:transform .14s,filter .14s,opacity .14s}
button.deal-mark:hover,button.deal-mark:focus-visible,button.deal-mark[data-lit]{transform:translateY(-3px) scale(1.06);filter:drop-shadow(0 0 12px ${warm(0.7)});outline:none}
.shore button.deal-open,.deal-open{display:block;padding:0;border:0;background:none;box-shadow:none;min-width:0;min-height:0;text-align:left;color:inherit;cursor:pointer;animation:road-in .15s both}
.road-flare{position:absolute;width:260px;height:260px;border-radius:50%;opacity:0;pointer-events:none;background:radial-gradient(circle,${warm(0.95)},${warm(0.35)} 40%,transparent 68%)}
.road-stays{position:absolute;border-radius:50%;pointer-events:none}
.road-stays[data-is="dark"]{background:radial-gradient(circle,${night(0.9)},${night(0.74)} 34%,${night(0.3)} 62%,transparent 72%)}
.road-stays[data-is="lit"]{background:radial-gradient(circle,${warm(0.5)},${warm(0.2)} 38%,transparent 70%)}
.road-picture canvas.road-out{inset:auto;object-fit:fill;-webkit-mask:linear-gradient(90deg,#000 78%,transparent);mask:linear-gradient(90deg,#000 78%,transparent)}
.road-answers[data-given]>:not([data-given],.road-rack),.ph-dark[data-given] :is(.ph-dark-gives,.ph-dark-asks)>:not([data-given]){transition:opacity .16s;opacity:0!important;pointer-events:none}
:is(.road-answers,.ph-dark-asks)>[data-given]{opacity:1!important}
[data-given]>:not([data-given]) :is(.card,[data-art^="relic/"]),[data-given]>[data-given] :is(.card,[data-art^="relic/"]){visibility:hidden}
.road-lifts{position:absolute;inset:0;background:${night(0.9)};opacity:0;animation:road-lifts .2s}
@keyframes road-lifts{from{opacity:1}}
@keyframes road-kindle{from{opacity:0;transform:scale(.3)}}
@keyframes road-sweep{from{transform:rotate(-196deg)}to{transform:rotate(-20deg)}}
`;
