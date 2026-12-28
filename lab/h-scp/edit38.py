p='~/wt/h-scp/frontend/src/table/games/scp/scp.css'
s=open(p).read()
a=".scp[data-phone] .scp-figure:not([data-main]) .scp-tag { --step: 38; font-size: calc(24 * var(--u)); }"
assert s.count(a)==1
s=s.replace(a,".scp[data-phone] .scp-figure:not([data-main]) .scp-tag { bottom: calc(100% + (4 + (var(--i) - 1) * 38) * var(--u)); font-size: calc(24 * var(--u)); }")
s=s.replace("{ --step: 72; bottom: calc(100% + (8 + (var(--i) - 1) * var(--step)) * var(--u)); }","{ bottom: calc(100% + (8 + (var(--i) - 1) * 72) * var(--u)); }")
open(p,'w').write(s)
