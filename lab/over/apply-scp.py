import shutil
T='~/wt/frame/frontend/src/table/games/scp/'
shutil.copy('~/lab/over/scp-read.css', T+'read.css')
def sub(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert a in s, (p,a[:60]); s=s.replace(a,b,1)
    open(p,'w').write(s)
sub(T+'scp.css', (".t-inspect-face .scp-card, .t-announce-face",".t-announce-face"), (".t-inspect:has(.scp-curtained) > .t-inspect-face { width: 100%; }\n.t-inspect:has(.scp-curtained) > .t-close { color: #ffe9e0; }\n",""))
sub(T+'index.tsx', ("import './scp.css';\n","import './scp.css';\nimport './read.css';\n"), ("  about: aboutCard,\n","  says: (_, where) => (where === 'hand' ? ['name'] : []),\n  about: aboutCard,\n"))
