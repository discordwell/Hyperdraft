def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a[:60],s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
sub('~/wt/mend2-minecraft/frontend/src/table/games/minecraft/minecraft.css',[
("--t-card-w: calc((var(--foot) + 12px) / 1.4); }","--t-card-w: calc((var(--foot) + 1px) / 1.4); }"),
("margin-bottom: calc(var(--foot) * -.045 + 4px);","margin-bottom: calc(var(--foot) * -.045 - 4px);"),
(""".mc-card-art .mc-picture { position: absolute; inset: 16cqw 3cqw 2cqw; width: calc(100% - 6cqw); height: calc(100% - 18cqw);""",
"""/* a monster stands before the moon: against the dark it would not be seen */
.mc-card[data-kind=monster] .mc-card-art { background: linear-gradient(transparent 80%, #241d49 80%),
    linear-gradient(#e9efff, #cfdcfa) 50% 44% / 46cqw 46cqw no-repeat, linear-gradient(rgb(190 205 255 / .3), rgb(190 205 255 / .3)) 50% 38% / 64cqw 64cqw no-repeat, linear-gradient(#2e2a6b, #6257a6 80%); }
.mc-card-art .mc-picture { position: absolute; inset: 15cqw 1cqw 0; width: calc(100% - 2cqw); height: calc(100% - 15cqw);"""),
(""".mc-slide[data-crowded] .mc-card-cost { font-size: 15cqw; }""",""".mc-slide[data-crowded] .mc-card-cost { font-size: 15cqw; }
.mc:not([data-phone]) .mc-slide[data-crowded] .t-hand-card:not(:last-child, [data-raised], [data-held]) .mc-card-name[data-long] { font-size: 7.8cqw; }"""),
])
