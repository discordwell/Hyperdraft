L={l.split()[0]:l.strip() for l in open('~/scp-balance-lab/cc/decks.txt') if l.strip()}
def var(new,base,**d):
    k,a,b,*r=L[base].split(); c=dict((x.split('=')[0],int(x.split('=')[1])) for x in r)
    for q,n in d.items(): c[q]=c.get(q,0)+n
    assert sum(c.values())==30; L[new]=' '.join([new,a,b]+[f'{q}={n}' for q,n in c.items() if n])
var('rG','redrite',benefactor=-1,motorcade=1); var('rH','redrite',benefactor=-1,redstring=-1,motorcade=1,halokey=1)
open('~/scp-balance-lab/cc/v18.txt','w').write('\n'.join(L.values())+'\n')
