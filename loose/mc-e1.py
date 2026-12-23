import re,io
def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a[:60],s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
sub('scene/land.js',[("H: [68, 51, 32], back: 40, floor: 32, sky: 48","H: [78, 61, 42], back: 40, floor: 42, sky: 48")])
sub('scene/places.ts',[("y: 72 - Math.sin(k * Math.PI) * 24, r: 34 }","y: 54 - Math.sin(k * Math.PI) * 20, r: 30 }")])
sub('minecraft.css',[
("""/* ---- the foot: niches cut into the rock under the cave */
.mc-foot { position: absolute; inset: auto 0 0; height: var(--foot); display: grid; grid-template-columns: auto auto minmax(0, 1fr) auto; align-items: center; gap: 22px; padding: 0 22px 6px; }
""","""/* ---- the foot: niches cut into the rock under the cave. The hand is the largest thing in it and stands up over its edge; what
   you have and can craft with it is a small bag at its side */
.mc-foot { position: absolute; inset: auto 0 0; height: var(--foot); display: grid; grid-template: auto minmax(0, 1fr) / auto minmax(0, 1fr) calc(var(--foot) * .98); align-items: center; gap: calc(var(--foot) * .06) 24px; padding: calc(var(--foot) * .085) 22px calc(var(--foot) * .045); }
"""),
(""".mc-foot .mc-purse { display: grid; grid-template-columns: repeat(3, 78px); gap: 16px 14px; }
.mc-foot .mc-stuff { width: 100%; height: 52px; padding: 0 10px 0 6px; justify-content: space-between; font-size: 32px; }
.mc-foot .mc-stuff .mc-bit { width: 38px; height: 38px; }
.mc-crafts { display: flex; gap: 14px; }
.mc .mc-craft { width: 74px; height: 116px; padding: 26px 6px 6px; }
""",""".mc-foot .mc-purse { display: grid; grid-template-columns: repeat(5, calc(var(--foot) * .235)); gap: 11px; }
.mc-foot .mc-stuff { position: relative; display: block; width: 100%; height: calc(var(--foot) * .215); padding: 4px 0 0 4px; font-size: calc(var(--foot) * .125); line-height: 1; }
.mc-foot .mc-stuff .mc-bit { width: calc(var(--foot) * .165); height: calc(var(--foot) * .165); }
.mc-foot .mc-stuff > :not(.mc-bit, .t-then) { position: absolute; right: 3px; bottom: 1px; text-shadow: 2px 2px 0 var(--ink), -1px 0 0 var(--ink), 0 -1px 0 var(--ink); }
.mc-crafts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 13px; }
.mc .mc-craft { height: calc(var(--foot) * .44); padding: calc(var(--foot) * .115) 6px 4px; }
"""),
(""".mc-cost { position: absolute; inset: 4px 0 auto; display: flex; justify-content: center; font-size: 20px; }""",
 """.mc-cost { position: absolute; inset: 5px 0 auto; display: flex; justify-content: center; font-size: calc(var(--foot) * .09); }"""),
(""".mc-hand { width: 100%; align-self: center; --t-card-w: min(124px, calc((var(--foot) - 6px) / 1.4)); }
.mc-slide { min-width: 0; container-type: inline-size; }""",
""".mc-hand { width: 100%; --t-card-w: calc((var(--foot) + 12px) / 1.4); }
.mc-slide { grid-area: 1 / 2 / 3 / 3; align-self: end; min-width: 0; margin-bottom: calc(var(--foot) * -.045 + 4px); container-type: inline-size; }"""),
(""".mc-right { display: flex; flex-direction: column; align-items: stretch; gap: 8px; width: 172px; }""",
 """.mc-right { grid-area: 1 / 3 / 3 / 4; align-self: end; display: flex; flex-direction: column; align-items: stretch; gap: 8px; }"""),
("""  .mc:not([data-phone]) .mc-foot { gap: 16px; padding: 0 16px 2px; }
  .mc:not([data-phone]) .mc-foot .mc-purse { grid-template-columns: repeat(3, 60px); gap: 14px 12px; }
  .mc:not([data-phone]) .mc-foot .mc-stuff { height: min(52px, calc((var(--foot) - 38px) / 2)); padding: 0 6px 0 4px; font-size: 24px; }
  .mc:not([data-phone]) .mc-foot .mc-stuff .mc-bit { width: 28px; height: 28px; }
  .mc:not([data-phone]) .mc-crafts { gap: 12px; }
  .mc:not([data-phone]) .mc-craft { width: 60px; height: min(116px, calc(var(--foot) - 24px)); padding: 22px 4px 4px; }
  .mc:not([data-phone]) .mc-right { width: 144px; }
""","""  .mc:not([data-phone]) .mc-foot { column-gap: 16px; padding-inline: 16px; }
"""),
("""@media (max-height: 925px) { /* a low window has a low foot */
  .mc:not([data-phone]) .mc-foot { padding-bottom: 2px; }
""","""@media (max-height: 925px) { /* a low window has a low foot */
"""),
(""".mc:not([data-phone]) .t-reminder { bottom: calc(100% + var(--undo) + var(--apart) + 5px); max-width: none; padding: 1px 9px; white-space: nowrap; } /* one line over Undo, under the numbers of the cave */
.mc:not([data-phone]) .mc-right { position: relative; z-index: 12; } /* over the edge of the last card */""",
""".mc:not([data-phone]) .t-reminder { inset: auto 0 calc(100% + var(--undo) + var(--apart) + 7px); max-width: none; padding: 0; background: none; color: rgb(255 250 240 / .82); text-align: center; text-wrap: balance; text-shadow: 1px 1px 0 var(--ink); } /* over Undo and still in the bar: above it, it would lie on who stands at the front of their cave */
.mc:not([data-phone]) .mc-right { position: relative; z-index: 12; } /* over the edge of the last card */"""),
])
