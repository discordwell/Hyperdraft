W='~/wt/h-scp/frontend/src/table/road/'
def sub(f,*pairs):
    s=open(W+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(W+f,'w').write(s)
sub('Take.tsx',("<small>, {met.lies.fell} by","<small>{met.lies.fell} by"))
sub('road.css',(".rd-take h2 small { font: 400 .8em var(--t-font); opacity: .85; }\n",".rd-take h2 small { font: 400 .8em var(--t-font); opacity: .85; } .rd-take h2 small::before { content: ', '; }\n"),
("rotate: 180deg; font-size: 16px; white-space: nowrap; }\n","rotate: 180deg; font-size: 16px; white-space: nowrap; }\n  .rd-take:has(h2 small) > :is(.rd-theirs, .rd-mine) { grid-template-columns: 38px minmax(0, 1fr); } .rd-take h2 small { display: block; font-size: 12px; } .rd-take h2 small::before { content: none; }\n"))
