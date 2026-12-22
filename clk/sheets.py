import json,os,cv2,numpy as np,sys
SRC=os.path.expanduser('~/pictures/frontend/public/clankers-art/CLAN/')
C=[c for c in json.load(open('/tmp/clk/cards.json')) if c['kind']!='program']
C.sort(key=lambda c:({'core':0,'chassis':1,'weapon':2,'armour':3,'gadget':4,'machine':5}[c['kind']],c['ai']))
cell=480;cols=4;per=12
for k in range(0,len(C),per):
    part=C[k:k+per];rows=(len(part)+cols-1)//cols
    S=np.full((rows*(cell+20),cols*cell,3),255,np.uint8)
    for i,c in enumerate(part):
        im=cv2.imread(SRC+c['file']+'.png');h,w=im.shape[:2]
        im=np.clip(im.astype(np.float32)*1.3,0,255).astype(np.uint8);im=cv2.resize(im,(cell,cell),interpolation=cv2.INTER_AREA)
        for g in range(1,10):
            p=g*cell//10;col=(90,220,90) if g!=5 else (60,60,255)
            im[p]=(im[p]*.6+np.array(col)*.4);im[:,p]=(im[:,p]*.6+np.array(col)*.4)
        x=i%cols*cell;y=i//cols*(cell+20);S[y+20:y+20+cell,x:x+cell]=im
        cv2.putText(S,f"{c['file'].encode('ascii','replace').decode()} {c['kind']} {w}x{h}",(x+4,y+15),0,.5,(0,0,0),1,cv2.LINE_AA)
    cv2.imwrite(f'/tmp/clk/sheet{k//per}.jpg',S,[1,82])
print(len(C))
