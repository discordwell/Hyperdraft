import json,sys,collections,math
sys.path.insert(0,'/tmp/mtgc')
N={"mono_red":"Red","golgari":"Golg","simic":"Simic","mono_g":"Green","izzet":"Izzet","7th_ub":"Dimir","azorius":"Azor","jeskai":"Jesk"}
sh=lambda x: next(v for k,v in N.items() if k in x)
def load(f): return [r for r in map(json.loads,open(f'/tmp/mtgc/f/{f}.jsonl')) if 'crash' not in r]
if __name__=="__main__":
  for f in sys.argv[1:]:
    R=load(f); c=collections.defaultdict(lambda:[0,0]); t=0; by=collections.defaultdict(lambda:[0,0]); p=[[],[]]; slow=[]
    for r in R:
        if r['bad']: print('BAD',r['bad'][:200])
        if r['win'] is None: continue
        i=0 if sh(r['a']) in('Jesk','Azor','Izzet') and not (sh(r['b']) in('Jesk','Azor','Izzet')) else 1 if not sh(r['a']) in('Jesk','Azor','Izzet') else r['flip']^(r['k']%2)
        w=r['win']==i; me=(sh(r['a']),sh(r['b']))[i]; ot=(sh(r['a']),sh(r['b']))[1-i]; c[me][0]+=w; c[me][1]+=1; by[me,ot][0]+=w; by[me,ot][1]+=1; p[0].append(r['used'][i]); p[1].append(r['used'][1-i]); slow.append(r['slow'])
    n=sum(x[1] for x in c.values()); w=sum(x[0] for x in c.values())
    if not n: continue
    print(f,n,'matches, first side %d (%.0f +-%.0f)'%(w,100*w/n,196*math.sqrt(.25/n)),{k:f'{a}/{b}' for k,(a,b) in c.items()},'cpu each %.0f %.0f'%(sum(p[0])/n,sum(p[1])/n),'slowest',max(slow)); print('   ',{f'{a}-{b}':f'{x}/{y}' for (a,b),(x,y) in sorted(by.items())})
