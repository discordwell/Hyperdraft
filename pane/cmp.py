import json,glob,cv2,numpy as np,re
ms=sorted(glob.glob('/tmp/pane/m_*.json')); D=[json.load(open(m)) for m in ms]; T=190; rows=[]
for p in open('/tmp/pane/bad').read().split():
    n=p.split('/')[-1][:-4]; im0=cv2.resize(cv2.imread(p),(T,T),interpolation=cv2.INTER_AREA).astype(np.float32); c=[im0.astype(np.uint8)]
    for d in D:
        m=np.zeros((T,T),np.uint8); o=d.get(n,{'d':'','part':0})
        ps=[np.array([[int(v) for v in q.split()] for q in s.split('L')])*T//1000 for s in re.findall(r'M([^Z]+)Z',o['d'])]
        if ps: cv2.fillPoly(m,ps,1)
        c.append(np.where(m[...,None]>0,im0,im0*.2+np.array([150,60,150])*.6).astype(np.uint8))
    x=np.hstack(c).copy(); cv2.putText(x,n,(3,T-6),0,.42,(255,255,255),1,cv2.LINE_AA); rows.append(x)
while len(rows)%3: rows.append(np.zeros_like(rows[0]))
print([m[13:-5] for m in ms]); cv2.imwrite('/tmp/pane/c.jpg',np.vstack([np.hstack(rows[i:i+3]) for i in range(0,len(rows),3)]),[1,80])
