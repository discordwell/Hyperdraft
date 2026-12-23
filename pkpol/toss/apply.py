import shutil
d='~/wt/mend2-pokemon/frontend/src/table/games/pokemon/'
shutil.copy('/tmp/pkpol/toss/Toss.tsx',d+'Toss.tsx')
def sub(p, pairs):
    s=open(d+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:70],s.count(a)); s=s.replace(a,b)
    open(d+p,'w').write(s)
sub('Mon.tsx',[("left={card.hp_left ?? 0} />","left={card.hp_left ?? card.hp ?? 0} />")])
sub('index.tsx',[
("import type { Card, PkBeat,","import { Toss, useToss } from './Toss';\nimport type { Card, PkBeat,"),
("  const won = table.over && !table.lookingBack ? table.over.won : null;\n","  const won = table.over && !table.lookingBack ? table.over.won : null;\n  const toss = useToss();\n"),
("data-under={preview && !aimed ? '' : undefined}","data-under={preview && !aimed ? '' : undefined} data-toss={toss ? '' : undefined}"),
("      <Fx />\n","      <Fx />\n      {toss?.up && <Toss who={toss.who} />}\n"),
])
sub('pokemon.css',[
(".pk-coin-side { position: absolute;","""/* the toss at the beginning: into the middle, and to the side it has fallen for (Toss.tsx) */
.pk-toss { position: absolute; left: 50%; top: calc(470 * var(--u)); z-index: 30; translate: -50% -50%; pointer-events: none; animation: pk-toss 1.75s both; }
.pk-toss .pk-coin { width: calc(190 * var(--u)); height: calc(190 * var(--u)); animation-duration: .9s; }
.pk-toss > i { position: absolute; left: 8%; right: 8%; bottom: -9%; height: 20%; border-radius: 50%; background: radial-gradient(closest-side, rgb(16 34 40 / .42), transparent); animation: pk-toss-shade .9s both; }
.pk[data-toss] .pk-asked { animation: t-rise .24s 1.2s backwards; }
.pk-coin-side { position: absolute;"""),
("@keyframes pk-coin-heads {","@keyframes pk-toss { 0%, 74% { transform: none; opacity: 1; animation-timing-function: cubic-bezier(.5, 0, .7, .4); } 94% { opacity: 1; } 100% { transform: translateX(calc(var(--to) * 330 * var(--u))) scale(.62); opacity: 0; } }\n@keyframes pk-toss-shade { 0% { opacity: 0; transform: scale(.4); } 55% { opacity: .35; transform: translateY(70%) scale(.6); } 100% { opacity: 1; transform: none; } }\n@keyframes pk-coin-heads {"),
("  .pk-coin { width: 96px; height: 96px; }","  .pk-coin { width: 96px; height: 96px; }\n  .pk-toss { top: calc(330 * var(--p)); }\n  .pk-toss .pk-coin { width: calc(120 * var(--p)); height: calc(120 * var(--p)); }"),
])
