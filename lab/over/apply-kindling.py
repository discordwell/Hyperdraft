import shutil
T='~/wt/frame/frontend/src/table/games/kindling/'
shutil.copy('~/lab/over/kindling-read.css', T+'read.css')
def sub(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert a in s, (p,a[:60]); s=s.replace(a,b,1)
    open(p,'w').write(s)
sub(T+'kindling.css', (".t-table[data-game=kindling] :is(.t-inspect-words p, .t-announce-words) { white-space: pre-line; }",".t-table[data-game=kindling] .t-announce-words { white-space: pre-line; }"))
sub(T+'index.tsx', ("import './kindling.css';\n","import './kindling.css';\nimport './read.css';\n"), ("  about,\n","  says: (_, where) => (where === 'hand' ? ['name'] : []),\n  about,\n"))
