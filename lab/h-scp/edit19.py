p='~/wt/h-scp/frontend/src/table/games/scp/door.css'
s=open(p).read()
a=".t-table[data-game=scp] .t-door-head > .t-door-record { grid-area: auto; left: auto; right: var(--side);"
assert s.count(a)==1
i=s.index(a); j=s.index("\n",i)
s=s[:j+1]+".t-door-record .t-record [data-tells] { position: relative; } .t-door-record .t-record [data-tells]::after { content: ''; position: absolute; inset: -12px -4px; } /* a mark is 13 px wide on a phone: a finger beside it means it too (2026-12-28) */\n".replace(".t-door-record .t-record","[data-game=scp] .t-door-record .t-record")+s[j+1:]
open(p,'w').write(s)
