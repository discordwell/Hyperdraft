W='~/wt/h-scp/frontend/src/table/'
def sub(f,*pairs):
    s=open(W+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(W+f,'w').write(s)
sub('road/RoadWay.tsx',("  const others = decks.filter((d) => d.id !== you), six","  const side = decks.find((d) => d.id === you)?.side, others = decks.filter((d) => d.id !== you && (!side || d.side !== side)), six"))
sub('games/scp/door.css',("  [data-game=scp] .t-start { font-size: min(23px, 6vw); }\n","  [data-game=scp] .t-start { font-size: min(23px, 6vw); }\n  [data-game=scp] .t-ways:has(.t-road) { gap: 7px; } [data-game=scp] .t-ways:has(.t-road) > .t-start { font-size: min(20px, 5.1vw); } [data-game=scp] .t-ways:has(.t-road) > .t-learn { font-size: 15px; }\n"))
