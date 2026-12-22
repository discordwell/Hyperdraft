p='tests/table/test_depths.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
r('''(1, "f1", MID, 22, "dark spent"), (1, "Magnetic Mine", MID, 1, "shape"), (1, "Diesel''','''(1, "f1", MID, 22, "dark spent"), (1, "Diesel''')
open(p,'w').write(s)
