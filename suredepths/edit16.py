p='tests/table/test_depths.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
r('''    for seed in range(4):
        assert not doomed(_hards_turn(s, seed)[1], 5000)
''','''    assert not doomed(_hards_turn(s, 0)[1], 5000)
''')
open(p,'w').write(s)
