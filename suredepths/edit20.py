p='src/ai/depths/think.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
r("return after if after > -WIN else 0.1 * before - WIN","return after if after > -WIN else before - WIN")
r('''each round. What a position is worth is learned (``judge.py``).
''','''each round. What a position is worth is learned (``judge.py``).

Two things are looked for by themselves, since the beam may not reach them (``win.py``): a win this turn that nothing can stop,
before anything else; and at the end whether the best line leaves the other side such a win in what is in sight.
''')
open(p,'w').write(s)
