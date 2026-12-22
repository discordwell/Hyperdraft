import sys,json,base64,io
from cut import *
from PIL import Image
P={**json.load(open('prompts.json')),**json.load(open('prompts2.json'))}
use='''ironclad_foreman smelter_frame salvager_7 tungsten_walker iron_spire foundryman forge_δ heavy_forge
modular_railgun anvil_drone buzzsaw_mk_iii apex_coilgun forge_cannon buzzsaw_arm thick_hide brace_plate sacrificial_plating tungsten_carapace lugnut_cradle
mirthbot_1 conga_constructor magenta_buzzer joyful_walker sparkbot skitterswarm magenta_coil tickle_saw tinkerblade joybuzzer speedlink glee_plating affinity_coil affectionexe_add_on tinkers_frame'''.split()
def ss(a,b,v): v=np.clip((v-a)/(b-a),0,1); return v*v*(3-2*v)
EX=json.load(open('erase.json')) if os.path.exists('erase.json') else {}
out={};its=[]
for n in use:
    a=np.load(f'raw/{n}.sam.npy').astype(np.float32); p=P[n]; H,W=a.shape
    a=cv2.GaussianBlur(a,(0,0),2.6); m=ss(.40,.62,a)
    if 'iso' in p:
        s=np.load(f'raw/{n}.iso.npy').astype(np.float32); near=cv2.dilate((m>.5).astype(np.uint8),np.ones((3,3),np.uint8),iterations=26 if p['iso']==1 else 9)
        m=np.maximum(m,ss(.45,.85,s)*near)
    for poly in EX.get(n,[]): cv2.fillPoly(m,[np.array([(x*W/100,y*H/100) for x,y in poly],np.int32)],0)
    b=(m>.5).astype(np.uint8); b=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    c,l,st,_=cv2.connectedComponentsWithStats(b); k=p.get('keep',1); o=1+np.argsort(-st[1:,4])[:k]; big=np.isin(l,o).astype(np.uint8)
    inv=1-big; c,l,st,_=cv2.connectedComponentsWithStats(inv)      # close pinholes, keep real gaps between legs
    for i in range(1,c):
        if st[i,4]<260: big[l==i]=1
    fin=cv2.GaussianBlur(big.astype(np.float32),(0,0),1.3); fin=ss(.35,.8,fin)
    ys,xs=np.where(fin>.02); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    t=fin[y0:y1,x0:x1]; sc=min(1,440/max(t.shape)); t=cv2.resize(t,(round(t.shape[1]*sc),round(t.shape[0]*sc)),interpolation=cv2.INTER_AREA)
    im=Image.merge('RGBA',[Image.new('L',t.shape[::-1],0)]*3+[Image.fromarray((t*255).astype(np.uint8))]); buf=io.BytesIO(); im.save(buf,'WEBP',quality=1,alpha_quality=70,method=6)
    d=base64.b64encode(buf.getvalue()).decode(); out[n]=[int(x0),int(y0),int(x1-x0),int(y1-y0),d]
    pic=load(n); g=np.clip(pic.astype(np.float32)*1.35,0,255).astype(np.uint8); full=cv2.resize(t,(x1-x0,y1-y0)); f=np.zeros((H,W),np.float32); f[y0:y1,x0:x1]=full
    its.append((f'{n} {x1-x0}x{y1-y0} {len(d)//1024}k',on(g,f,(226,220,198))))
open('$LEAD/looks/clankers/opus/scratch/cuts.js','w').write('const CUTS='+json.dumps(out,ensure_ascii=False)+'\n')
print(sum(len(v[4]) for v in out.values())//1024,'KB')
for i in range(0,len(its),12): sheet(its[i:i+12],f'p_{i//12}.jpg')
