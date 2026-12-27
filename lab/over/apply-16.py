import re
R='~/wt/frame/frontend/src/table/'
for g in ['clankers','hearthstone','minecraft','pokemon','yugioh']:
    p=f'{R}games/{g}/read.css'; s=open(p).read(); s=re.sub(r'font-size: 1[45](\.\d+)?px','font-size: 16px',s); open(p,'w').write(s)
p=R+'kit/kit.css'; L=open(p).read().split('\n')
for i,l in enumerate(L):
    if l.startswith('.t-read-') : L[i]=re.sub(r'font-size: 14(\.\d+)?px','font-size: 16px',l)
open(p,'w').write('\n'.join(L))
