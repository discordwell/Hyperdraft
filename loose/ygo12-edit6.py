R='~/wt/yugioh/frontend/src/table/games/yugioh/'
def edit(f, *pairs):
    p=R+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('Shards.tsx',('''  body.prepend(rift);
''','''  node.prepend(rift);
'''),
('''  for (const part of [top, ...body.querySelectorAll<SVGElement>('.yg-sides')]) part.animate([''','''  body.animate(['''))
