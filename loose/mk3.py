L={l.split()[0]:l.strip() for l in open('~/scp-balance-lab/cc/decks.txt') if l.strip()}
def var(new,base,**d):
    k,a,b,*r=L[base].split(); c=dict((x.split('=')[0],int(x.split('=')[1])) for x in r)
    for q,n in d.items(): c[q]=c.get(q,0)+n
    assert sum(c.values())==30 and min(c.values())>=0; L[new]=' '.join([new,a,b]+[f'{q}={n}' for q,n in c.items() if n])
var('B1','blackfiles',broadcast=-1,ghost=1); var('B2','blackfiles',broadcast=-1,rain=-1,moon=1,theatre=1); var('B3','blackfiles',broadcast=-1,static_=-1,vending=1,portrait=1)
var('R1','redrite',redstring=-1,noname=1)
open('~/scp-balance-lab/cc/v19.txt','w').write('\n'.join(L.values())+'\n')
