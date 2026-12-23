import re
p='scp.css'; s=open(p).read()
def line(start, new):
    global s
    i=s.index('\n'+start)+1; j=s.index('\n', i)
    s=s[:i]+new+s[j:]
line('.scp-reveal { ', '''.scp-reveal { position: absolute; inset: 0; z-index: 20; overflow: clip; background: #14090c; pointer-events: none; transform-origin: 0 0; animation: scp-comes var(--comes) cubic-bezier(.5, 0, .35, 1) both; transition: opacity .24s; } /* the curtain comes up from where it hangs */''')
line('.scp-reveal-art.t-painting', '''.scp-reveal-back { position: absolute; inset: 0; animation: scp-looms calc(260ms * var(--k)) var(--tears) cubic-bezier(.1, .8, .3, 1) backwards, scp-near 2.6s calc(var(--tears) + 260ms * var(--k)) linear both; }
.scp-reveal-art.t-painting { position: absolute; inset: 0; filter: brightness(1.25); }
.scp-reveal-flash { position: absolute; inset: 0; opacity: 0; background: radial-gradient(closest-side, #fff6ea, rgb(255 214 190 / .75) 40%, rgb(255 120 110 / 0)); animation: scp-flare calc(380ms * var(--k)) calc(var(--tears) - 40ms) both; }
.scp-reveal[data-outcome=lie] .scp-reveal-flash { background: radial-gradient(closest-side, #ffe1d6, rgb(255 30 60 / .85) 45%, rgb(190 0 30 / .4)); animation-duration: calc(520ms * var(--k)); }
.scp-reveal[data-outcome=lie] .scp-reveal-back { animation: scp-jolt calc(420ms * var(--k)) var(--tears) backwards, scp-near 2.6s calc(var(--tears) + 420ms * var(--k)) linear both; }
.scp-threads { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: #ff8a86; stroke-width: 2; }
.scp-threads path { vector-effect: non-scaling-stroke; opacity: 0; transform-box: fill-box; transform-origin: center; animation: scp-snaps calc(170ms * var(--k)) calc(var(--tears) - 110ms * var(--k) + var(--i) * 14ms) both; }''')
line('.scp-tear-l {', s[s.index('\n.scp-tear-l {')+1:s.index('\n', s.index('\n.scp-tear-l {')+1)].replace('scp-tear-l .62s .06s cubic-bezier(.7, 0, .5, 1) both','scp-tear-l calc(560ms * var(--k)) var(--comes) both'))
line('.scp-tear-r {', s[s.index('\n.scp-tear-r {')+1:s.index('\n', s.index('\n.scp-tear-r {')+1)].replace('scp-tear-r .62s .06s cubic-bezier(.7, 0, .5, 1) both','scp-tear-r calc(560ms * var(--k)) var(--comes) both'))
line('.scp-bar {', '''.scp-bar { position: absolute; left: 0; right: 0; height: 51%; background: linear-gradient(#1d443b, #2d6356 9%, #35705f 50%, #3f8071 92%, #6fae9d 98%, #cfe0d3); box-shadow: 0 0 40px rgb(0 0 0 / .7); }''')
line('.scp-bar::after', '''.scp-bar::after { content: ''; position: absolute; inset: auto 0 0; height: 25%; background: radial-gradient(circle, #dfe9df 0 calc(6 * var(--u)), #1d443b calc(7 * var(--u)) calc(9 * var(--u)), transparent calc(10 * var(--u))) 50% 50% / calc(190 * var(--u)) 100%; }''')
line('.scp-bar-t {', '''.scp-bar-t { top: 0; translate: 0 -74%; animation: scp-bar-t calc(170ms * var(--k)) calc(var(--bars) - 170ms * var(--k)) cubic-bezier(.6, 0, 1, .5) both; }''')
line('.scp-bar-b {', '''.scp-bar-b { bottom: 0; scale: 1 -1; translate: 0 74%; animation: scp-bar-b calc(170ms * var(--k)) calc(var(--bars) - 170ms * var(--k)) cubic-bezier(.6, 0, 1, .5) both; }
.scp-reveal[data-gone] .scp-bar { translate: 0 0; transition: translate .1s cubic-bezier(.6, 0, 1, .6); } /* shut for good, and carried off */
.scp-reveal[data-gone] .scp-reveal-words { opacity: 0; transition: opacity .08s; animation: none; }''')
s=s.replace('animation: scp-rise .4s .42s cubic-bezier(.2, .8, .3, 1) both; }','animation: scp-rise calc(300ms * var(--k)) var(--words) cubic-bezier(.2, .8, .3, 1) both; }',1)
s=s.replace('rotate: calc((var(--i) - 1) * 4deg); animation: scp-rise .3s calc(.5s + var(--i) * .08s) both; }','rotate: calc((var(--i) - 1) * 4deg); animation: scp-rise calc(.24s * var(--k, 1)) calc(var(--words, 0s) + var(--i) * .06s) both; }',1)
s=s.replace('.scp-ashes .scp-card, .scp-spread[data-burning] .scp-card { animation: scp-ash 1.5s calc(.75s + var(--i) * .08s) ease-in both; }','.scp-ashes .scp-card, .scp-spread[data-burning] .scp-card { animation: scp-ash calc(1.3s * var(--k, 1)) calc(var(--ashes, 0s) + var(--i) * .08s) ease-in both; }',1)
s=s.replace('.t-table:has(.scp-reveal) :is(.t-announce-card, .t-line, .t-float), .t-table:has(.scp-scene) :is(.t-float, .t-line) { display: none; }','''.t-table:has(.scp-reveal) :is(.t-announce-card, .t-line), .t-table:has(.scp-scene) .t-line { display: none; }
/* A number that rose out of sight has risen: taken off the page and put back, it rose once more over nothing. */
.t-table:has(.scp-reveal) :is(.t-float, .t-moving > [data-gone]), .t-table:has(.scp-scene) .t-float { visibility: hidden; }''',1)
s=s.replace("@keyframes scp-near { from { scale: 1.1; } }","""@keyframes scp-comes { from { transform: var(--from); } to { transform: none; } }
@keyframes scp-looms { from { transform: scale(1.22); } to { transform: scale(1.05); } }
@keyframes scp-near { from { transform: scale(1.05); } to { transform: none; } }
@keyframes scp-jolt { 0% { transform: scale(1.3); } 14%, 24% { transform: scale(1.09) translate(0, 1.4%); } 38% { transform: scale(1.07) translate(-1%, -1.1%) rotate(-.5deg); } 56% { transform: scale(1.06) translate(.7%, .6%) rotate(.3deg); } 100% { transform: scale(1.05); } }
@keyframes scp-flare { 0% { opacity: 0; } 14%, 30% { opacity: .95; } 100% { opacity: 0; } }
@keyframes scp-snaps { 0% { opacity: 0; transform: scaleX(.6); } 40%, 70% { opacity: .9; transform: scaleX(1.6); } 100% { opacity: 0; transform: scaleX(3.4); } }""",1)
i=s.index('@keyframes scp-tear-l'); j=s.index('@keyframes scp-bar-t')
s=s[:i]+"""@keyframes scp-tear-l { 0% { transform: translateX(0); animation-timing-function: cubic-bezier(.2, .8, .4, 1); } 13%, 23% { transform: translateX(-3.4%) skewX(1.6deg); animation-timing-function: cubic-bezier(.3, 0, .55, 1); } 100% { transform: translateX(-114%) skewX(9deg) scaleX(.7); } }
@keyframes scp-tear-r { 0% { transform: translateX(0); animation-timing-function: cubic-bezier(.2, .8, .4, 1); } 13%, 23% { transform: translateX(3.4%) skewX(-1.6deg); animation-timing-function: cubic-bezier(.3, 0, .55, 1); } 100% { transform: translateX(114%) skewX(-9deg) scaleX(.7); } }
"""+s[j:]
s=s.replace("@keyframes scp-bar-b { from { translate: 0 110%; } }","@keyframes scp-bar-b { from { translate: 0 102%; } }",1).replace("@keyframes scp-bar-t { from { translate: 0 -110%; } }","@keyframes scp-bar-t { from { translate: 0 -102%; } }",1)
open(p,'w').write(s)
