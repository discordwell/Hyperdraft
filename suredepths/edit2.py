p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b):
    global s
    assert a in s, a; s=s.replace(a,b)
r('''            total += hit + fired * (doctrine + int(pack))
''','''            total += hit + fired * (doctrine + int(pack)) + side.shots * hand.count("Wolfpack Doctrine")
''')
open(p,'w').write(s)
p='/tmp/suredepths/exact.py'; s=open(p).read()
r("        n = side.shots + len(shots) + more\n","        n = side.shots + len(shots) + more\n        total += len(shots) * side.shots * names.count('Wolfpack Doctrine')\n")
open(p,'w').write(s)
p='/tmp/suredepths/bound.py'; s=open(p).read()
r("C.do(w,rng.choice(C.moves(w)) if","C.do(w,rng.choice([m for m in C.moves(w) if m.source!=flag]) if")
open(p,'w').write(s)
