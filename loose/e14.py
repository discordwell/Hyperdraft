p='beat.ts'; s=open(p).read()
a="""n0(all.find((r) => r.what === 'cash' && r.seat === seat)?.n) });"""
assert s.count(a)==1
s=s.replace(a,"""n0(all.slice(0, all.findIndex((r) => r.what === 'play')).find((r) => r.what === 'cash' && r.seat === seat)?.n) });""")
open(p,'w').write(s)
