import sys
L={l.split()[0]:l.strip() for l in open('/tmp/v17.txt')}
def var(new,base,**d):
    k,a,b,*r=L[base].split(); c=dict((x.split('=')[0],int(x.split('=')[1])) for x in r)
    for q,n in d.items(): c[q]=c.get(q,0)+n
    assert sum(c.values())==30,(new,sum(c.values())); assert min(c.values())>=0
    L[new]=' '.join([new,a,b]+[f'{q}={n}' for q,n in c.items() if n])
var('rE','rC',press=-1,oracle=1); var('rF','rC',motorcade=-1,redstring=1)
var('wX','wT',coldtrail=-1,bell=1); var('wY','wT',oracle=-1,bell=1); var('wZ','wT',photograph=-1,redstring=1)
open('~/scp-balance-lab/cc/v17.txt','w').write('\n'.join(L.values())+'\n')
var('N1','nightshift',static_=-1,answerbox=1); var('N2','nightshift',annex=-1,curfew=1); var('N3','nightshift',moon=-1,saint=1)
var('SD','SC1',team=-1,lowalarm=1); var('SE','SC1',rewrite=-1,static_=1); var('SF','SC1',janitor=-1,answerbox=1)
open('~/scp-balance-lab/cc/v17.txt','w').write('\n'.join(L.values())+'\n')
