"""loow.py games: held-out with the general ways of `later` taken away in turn"""
from loo import *
import loo
W3=("when is {} good","is {} any good","when do i use {}")
def cut(e,ways):
    names=[c['name'] for c in e['cards']]; out={key(w.format(n)) for n in names for w in ways}; low={w.format(n).lower() for n in names for w in ways}
    for a in e['asks']:
        if a['q'].startswith(('When should','Where and when','Should I')): a['also']=[w for w in a.get('also',[]) if w.lower() not in low]
    return e
real=loo.wiki
for g in sys.argv[1:]:
    print(g,'now',*run(g),flush=True)
    loo.wiki=lambda which,g: cut(real(which,g),W3); print(g,'without the three',*run(g),flush=True)
    W8=W3+("when do i play {}", "should i play {} now or keep it", "is {} worth it", "best time for {}", "save {} or use it now", "hold {} for later", "{} on what or on whom","who should get {}")
    loo.wiki=lambda which,g: cut(real(which,g),W8); print(g,'without the eleven',*run(g),flush=True)
    loo.wiki=real
