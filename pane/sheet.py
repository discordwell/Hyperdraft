import json,glob,cv2,numpy as np,re
d={}
for f in glob.glob('/tmp/pane/w/*.json'): d.update(json.load(open(f)))
where={c['art'].split('/')[1]:c['art'] for c in json.load(open('~/lab/hearth_cards.json'))}; names=list(where)
print(len(d),'missing',[n for n in names if n not in d][:9])
out='~/wt/glass/frontend/src/table/games/hearthstone/glass/outlines.json'
open(out,'w').write(json.dumps({k:d[k] for k in sorted(d) if k in names},separators=(',',':')).replace('},','},\n')+'\n')
T=170; cells=[]
for n in names:
    if n not in d: continue
    im=cv2.imread(f'~/pictures/assets/card_art/beyond/{where[n]}.png'); im=cv2.resize(im,(T,T),interpolation=cv2.INTER_AREA).astype(np.float32)
    m=np.zeros((T,T),np.uint8)
    ps=[np.array([[int(v) for v in q.split()] for q in s.split('L')])*T//1000 for s in re.findall(r'M([^Z]+)Z',d[n]['d'])]
    if ps: cv2.fillPoly(m,ps,1)
    im=np.where(m[...,None]>0,im,im*.25+np.array([150,60,150])*.6).astype(np.uint8); cv2.putText(im,f"{n[:17]} {d[n]['part']}",(3,T-5),0,.36,(255,255,255),1,cv2.LINE_AA); cells.append(im)
while len(cells)%11: cells.append(np.zeros((T,T,3),np.uint8))
rows=[np.hstack(cells[i:i+11]) for i in range(0,len(cells),11)]
cv2.imwrite('/tmp/pane/s1.jpg',np.vstack(rows[:8]),[1,82]); cv2.imwrite('/tmp/pane/s2.jpg',np.vstack(rows[8:]),[1,82])
