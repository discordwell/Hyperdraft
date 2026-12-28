W='~/wt/h-scp/frontend/src/table/games/scp/'
def sub(f,*pairs):
    s=open(W+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(W+f,'w').write(s)
sub('scp.css',
(".scp-figure:not([data-main]) .scp-tag { left: 76%; } /* clear of whoever stands in front */",
 ".scp-figure:not([data-main]) .scp-tag { --step: 72; bottom: calc(100% + (8 + (var(--i) - 1) * var(--step)) * var(--u)); } /* over their heads, each further back one higher: at their feet one sign lay on the next (2026-12-28) */"),
(".scp[data-phone] .scp-figure:not([data-main]) .scp-tag { left: 0; translate: 0 0; font-size: calc(24 * var(--u)); }",
 ".scp[data-phone] .scp-figure:not([data-main]) .scp-tag { --step: 38; font-size: calc(24 * var(--u)); }"))
