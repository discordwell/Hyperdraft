"""rep(file, (old, new)…): every old stands there once."""
import os, sys
W=os.path.expanduser('~/wt/wiki-frame/')
def rep(path, *pairs):
    s=open(W+path).read()
    for old,new in pairs:
        n=s.count(old)
        if n!=1: print(f'!! {path}: {n} x {old[:90]!r}'); continue
        s=s.replace(old,new)
    open(W+path,'w').write(s)
