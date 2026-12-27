exec(open('cand.py').read())
A=dict(Couch='+twin -biscuit',Naptime='',Snack='+landlord -eduardo',Shadow='+doctor -delilah',Greg='+burglar +tabitha -biscuit -hairball',Denial='')
def go(**k):      # Tyrants / Denial: both begin with "Naptime"
    p={}
    w={**A,'Tyrants':'+crumpet -duchess',**k}
    for d in D:
        t=w['Tyrants'] if d=='Naptime Tyrants' else w['Denial'] if d=='Naptime Denial' else w[d.split()[0].replace("'s",'')]
        x={c:1 for c in G.BEFORE[d].split()}
        for y in t.split():
            if y[0]=='+': assert y[1:] not in x; x[y[1:]]=1
            else: del x[y[1:]]
        assert len(x)==14; p[d]={c:x.get(c,0)-G.DECKS[d].get(c,0) for c in {**x,**G.DECKS[d]} if x.get(c,0)!=G.DECKS[d].get(c,0)}
    q=dict(decks={d:x for d,x in p.items() if x},numbers={}); 
    if not G.allowed(q['decks']): print('\nNOT ALLOWED',end='')
    show(q); return q
if __name__=='__main__':
    go()
    for s in ('+landlord -delilah','+landlord -eclipse','+landlord -dinners','+landlord +loafington -delilah -dinners','+landlord +inkblot -delilah -eduardo','+landlord +doctor -delilah -dinners','+landlord +snuggles -delilah -eclipse','+landlord +tufts -delilah -dinners'): go(Shadow=s)
