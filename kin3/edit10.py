def sub(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(p,a,s.count(a)); open(p,'w').write(s.replace(a,b))
sub('frontend/src/table/games/kindling/kindling.css','''.kin-asks small {''','''.kin-asks:is([data-of=open], [data-of=promote])[data-holding] { opacity: 0; }
.kin-asks small {''')
p='src/ai/kindling/win.py'
sub(p,'''FAR = 9.0  # what a thing that is out of reach counts, in moves
''','''FAR = 9.0  # what a thing that is out of reach counts, in moves
HOPELESS = 17.0  # from so far no win was found in 640 turns, with twenty thousand moves tried: a short look is enough
''')
sub(p,'''    search = Search(me, st.turn, nodes)
    line = search.line(world)
''','''    search = Search(me, st.turn, min(nodes, 300) if nodes and _far(world, me) > HOPELESS else nodes)
    line = search.line(world)
''')
