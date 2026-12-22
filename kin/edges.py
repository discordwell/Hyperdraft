import sys, numpy as np
from PIL import Image
sys.path.insert(0,'.'); sys.path.insert(0,'scripts/kindling')
sys.argv=['x','~/pictures/assets/card_art','/tmp/kin/screen/alpha']
import figures as F
from src.cards.kindling import BOOK
rows=[]
for id,c in BOOK.cards.items():
    if c.kind!='kin' and c.kind!=getattr(__import__('src.engine.kindling_core',fromlist=['KIN']),'KIN'): continue
    m,lo,hi=(list(F.FROM.get(id,[]))+['birefnet-general-lite',.35,.65])[:3] if id in F.FROM else ('birefnet-general-lite',.35,.65)
    try: a=np.asarray(Image.open(f'/tmp/kin/screen/alpha/{m}/{id}.png').convert('L').resize((1254,1254)),float)/255
    except Exception as e: print(id,e); continue
    e=lambda x:(x>.5).mean()
    L,R,T,B=e(a[:,:6].max(1)),e(a[:,-6:].max(1)),e(a[:6].max(0)),e(a[-6:].max(0))
    if max(L,R,T)>.04: rows.append((max(L,R,T),id,c.size,round(L,2),round(R,2),round(T,2),round(B,2)))
for r in sorted(rows,reverse=True): print(r)
