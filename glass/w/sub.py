import sys,json
def sub(p, pairs):
    s=open(p+'.ts').read()
    for a,b in pairs:
        assert s.count(a)>=1, (p,a[:80]); s=s.replace(a,b)
    open(p+'.ts','w').write(s)
