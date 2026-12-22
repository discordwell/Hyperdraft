p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
r('''        more = leaders + (wing if "drone" in card.keys else 0)
''','''        more = leaders + (wing if "drone" in card.keys else 0) + (jammers if "aircraft" in card.keys else 0)
''')
open(p,'w').write(s)
