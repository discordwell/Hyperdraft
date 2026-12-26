// How a figure in a painting of the road moves (road/figure.ts puts it together): slow, small, and never all at once.

import { CHART } from "./chart.ts";

const GLOW = CHART.glow;

export const figureStyle = `
.road-picture{container-type:size}
.road-cast{position:absolute;left:0;top:50%;width:max(100cqw,calc(100cqh*1728/898));aspect-ratio:1728/898;transform:translateY(-50%);pointer-events:none}
.road-figure{position:absolute}
.road-figure :is(b,i,u){position:absolute;inset:0;display:block}
.road-figure i{background-repeat:no-repeat}
.road-picture .road-figure canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:fill}
.road-figure u{inset:auto;border-radius:50%}
.fig-pool{background:radial-gradient(circle closest-side,rgba(${GLOW},.55),rgba(${GLOW},.275) 16%,rgba(${GLOW},.09) 45%,transparent)}
.fig-far{background:radial-gradient(circle closest-side,rgba(${GLOW},.16),rgba(${GLOW},.07) 42%,transparent)}
.fig-near{background:radial-gradient(circle closest-side,rgba(${GLOW},.44),rgba(${GLOW},.17) 26%,rgba(${GLOW},.05) 62%,transparent)}
.fig-low{opacity:.18}
.fig-mirror{transform:scaleY(-1);opacity:.5;-webkit-mask:linear-gradient(0deg,transparent 4%,#000 80%);mask:linear-gradient(0deg,transparent 4%,#000 80%)}
.road-figure:not([data-still]) .fig-breath{animation:fig-breath 3.9s ease-in-out infinite}
.road-figure:not([data-still]) .fig-head{animation:fig-head 7.8s ease-in-out -1.1s infinite}
.road-figure:not([data-still]) .fig-wings{animation:fig-wings 7.4s ease-in-out -2s infinite}
.road-figure:not([data-still]) .fig-scarf{animation:fig-scarf 5.2s ease-in-out infinite}
.road-figure:not([data-still]) .fig-lantern{animation:fig-lantern 4.6s ease-in-out -.6s infinite}
.road-figure:not([data-still]) .fig-eyes{animation:fig-eyes 5.3s linear -2s infinite}
.road-figure:not([data-still]) .fig-low{animation:fig-low 4.3s linear infinite}
.road-figure:not([data-still]) .fig-near{animation:fig-near 4.3s linear infinite}
.road-figure:not([data-still]) .fig-far{animation:fig-far 4.3s linear infinite}
.road-figure:not([data-still]):is([data-stance="sleeps"],[data-stance="dozes"],[data-stance="fallen"]) .fig-breath{animation-name:fig-asleep;animation-duration:5.4s}
.road-figure:is([data-stance="sleeps"],[data-stance="dozes"],[data-stance="fallen"]) :is(.fig-head,.fig-eyes,.fig-wings,.fig-scarf,.fig-lantern){animation:none!important}
.road-figure:is([data-stance="lies"],[data-stance="abed"]) :is(.fig-breath,.fig-wings){transform-origin:50% 50%!important}
.road-figure:is([data-stance="lies"],[data-stance="abed"]) :is(.fig-lantern,.fig-scarf){animation:none!important}
.road-figure:not([data-still]):is([data-stance="lies"],[data-stance="abed"]) .fig-breath{animation-name:fig-lies}
.road-figure:not([data-still])[data-stance="lies"] .fig-eyes{animation-name:fig-winks}
.road-figure:not([data-still])[data-stance="lies"] .fig-wings{animation-name:fig-spread}
.road-figure[data-stance="abed"] :is(.fig-head,.fig-eyes,.fig-wings){animation:none!important}
.road-figure:not([data-still])[data-stance="abed"] .fig-breath{animation-duration:5.4s}
.road-figure[data-lamp="out"] .fig-low{animation:none!important;opacity:1;transition:opacity .2s}
.road-figure{transition:filter .24s}
.road-figure[data-lamp="out"]:not(:has(canvas)){filter:brightness(.6) saturate(.75)}
/* Pip on the chart, and the picture of him on its way there (../../passages.ts): his lantern is out, and he is as bright as he was. */
:is([data-region="pip-mark"][data-lamp="out"],[data-unlit]) .fig-low{animation:none!important;opacity:1}
:is([data-region="pip-mark"][data-lamp="out"],[data-unlit]) :is(.fig-near,.fig-far){animation:none!important;opacity:0}
:is([data-region="pip-mark"][data-lamp="out"],[data-unlit]) .fig-lantern{filter:brightness(.42) saturate(.35)}
[data-region="pip-mark"] :is(.fig-low,.fig-near,.fig-far){transition:opacity .5s}
.road-figure[data-lamp="full"] .fig-low{animation:none!important;opacity:0;transition:opacity .2s}
.road-figure[data-lamp="out"] :is(.fig-near,.fig-far){animation:none!important;opacity:0}
.road-figure[data-when="asleep"]{opacity:0}
[data-asleep] .road-figure[data-when="asleep"]{opacity:1;animation:fig-comes .24s ease-out backwards}
[data-asleep] .road-figure[data-when="awake"]{opacity:0;animation:fig-goes .16s ease-in backwards}
@keyframes fig-comes{from{opacity:0}}
@keyframes fig-goes{from{opacity:1}}
@keyframes fig-breath{50%{transform:scale(1.006,1.018)}}
@keyframes fig-asleep{45%{transform:scale(1.008,1.05)}}
@keyframes fig-lies{50%{transform:scale(1.014)}}
@keyframes fig-winks{0%,93%,100%{opacity:1}94%,97.5%{opacity:0}}
@keyframes fig-spread{0%,70%,100%{transform:none}30%{transform:scale(.985)}76%{transform:scale(.96)}82%{transform:scale(1.01)}88%{transform:scale(.965)}}
@keyframes fig-head{0%,100%{transform:rotate(-.7deg)}32%{transform:rotate(1deg) translateY(-.4%)}55%{transform:rotate(.5deg)}78%{transform:rotate(-1.3deg) translateY(-.3%)}}
@keyframes fig-wings{0%,100%{transform:none}30%{transform:scaleX(.955)}56%{transform:scaleX(1.01)}72%{transform:scaleX(.98)}76%{transform:scaleX(.86)}80%{transform:scaleX(1.03)}84%{transform:scaleX(.88)}89%{transform:scaleX(1.02)}}
@keyframes fig-scarf{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(2.4deg)}}
@keyframes fig-lantern{0%,100%{transform:rotate(-2.6deg)}50%{transform:rotate(2.8deg)}}
@keyframes fig-eyes{0%,93%,100%{transform:none}95.5%,96.5%{transform:scaleY(.1)}}
@keyframes fig-low{0%,100%{opacity:.2}7%{opacity:.05}13%{opacity:.42}19%{opacity:.16}34%{opacity:0}47%{opacity:.3}52%{opacity:.12}66%{opacity:.5}71%{opacity:.18}86%{opacity:.04}}
@keyframes fig-near{0%,100%{opacity:.9}7%{opacity:.98}13%{opacity:.76}19%{opacity:.92}34%{opacity:1}47%{opacity:.84}52%{opacity:.94}66%{opacity:.7}71%{opacity:.9}86%{opacity:.98}}
@keyframes fig-far{0%,100%{opacity:.6}7%{opacity:.9}13%{opacity:.2}19%{opacity:.7}34%{opacity:1}47%{opacity:.42}52%{opacity:.78}66%{opacity:.06}71%{opacity:.64}86%{opacity:.92}}
`;
