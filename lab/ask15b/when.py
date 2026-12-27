"""when.py game: 'should i play X now or keep it' over every card: which have a real answer to it"""
import sys, collections; from lib import *
g=sys.argv[1]; e=wiki('now',g); s=said(e)
C=[c.get('name') for c in e['cards']]
R=search([(e,[f'should i play {n.lower()} now or keep it' for n in C])])[0]
ok=[];no=[]
for n,f in zip(C,R):
    q=s.get(f[0],(f[0],''))[0] if f else 'NOTHING'
    (ok if re.match(r'(When should|Should I|Is it better|How do I use|What is .* good for|.* or .*\?|What is the best)',q) else no).append((n,q))
print(g,len(C),'answered',len(ok)); print('  no:', '; '.join(f'{n} => {q[:60]}' for n,q in no))
