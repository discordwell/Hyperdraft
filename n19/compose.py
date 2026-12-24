import json,re,sys
import numpy as np, cv2
sys.path.insert(0,'~/wt/hearthstone/scripts/art')
B='~/pictures/assets/card_art/beyond/'
S=640
SRC={m:json.load(open(f'/tmp/n19/ol/{m}.json')) for m in ('a','u2net','isnet-anime')}
SRC['old']=json.load(open('~/wt/hearthstone/frontend/src/table/games/hearthstone/glass/outlines.json')) if len(sys.argv)<3 else SRC['a']
def raster(d):
    m=np.zeros((S,S),np.uint8); ps=[]
    for sub in re.findall(r'M([^MZ]*)Z?',d):
        n=np.array(list(map(float,re.findall(r'-?[\d.]+',sub)))).reshape(-1,2)*S/1000; ps.append(n.round().astype(np.int32))
    cv2.fillPoly(m,ps,1) if ps else None
    return m
def poly(*pts, k=1000/420):
    m=np.zeros((S,S),np.uint8); cv2.fillPoly(m,[(np.array(pts,float)*k*S/1000).round().astype(np.int32)],1); return m
def img(a): return cv2.resize(cv2.cvtColor(cv2.imread(B+a+'.png'),cv2.COLOR_BGR2RGB),(S,S),interpolation=cv2.INTER_AREA).astype(np.float32)
def smooth(mask, least=.012, hole=.004, soft=3.0):
    mask=mask.astype(bool).copy()
    mask=cv2.GaussianBlur(mask.astype(np.float32),(0,0),soft)>.5
    for solid,l in ((True,least),(False,hole)):
        c,lab,st,_=cv2.connectedComponentsWithStats((mask==solid).astype(np.uint8))
        for i in range(1,c):
            if st[i,4]<S*S*l: mask[lab==i]=not solid
    return (cv2.GaussianBlur(mask.astype(np.float32),(0,0),2.5)>.5).astype(np.uint8)
def trace(mask):
    lines,_=cv2.findContours(cv2.copyMakeBorder(mask,2,2,2,2,cv2.BORDER_REPLICATE),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); d=''
    for line in lines:
        p=np.clip((cv2.approxPolyDP(line,1.1,True)[:,0]-2)*1000/S,-4,1004).round().astype(int)
        if len(p)>2: d+='M'+'L'.join(f'{x} {y}' for x,y in p)+'Z'
    return d
OUT={}
def put(name,mask,at,look=None,**kw):
    m=smooth(mask,**kw); OUT[name]={'at':at,'d':trace(m),'part':round(float(m.mean()),2),**({'look':look} if look else {})}
R=lambda m,n: raster(SRC[m][n]['d'])
# the dragon: its body, what is red of its wings, its breath and its tail
a='skarrgan_hellkite'; p=img('ravnica/'+a); r,g,b=p[...,0],p[...,1],p[...,2]
red=((r>g*1.55)&(r>b*1.25)&(r>52)).astype(np.uint8); fire=((r>150)&(g>60)&(r>b*1.5)).astype(np.uint8)
wings=red&(poly((0,0),(118,0),(128,70),(112,100),(96,128),(0,150))|poly((285,0),(420,0),(420,205),(345,190),(300,170),(262,150),(250,100),(280,60)))
breath=fire&poly((0,140),(150,125),(158,170),(60,225),(0,250))
tail=red&poly((100,290),(175,260),(330,330),(345,385),(250,419),(120,419))
put(a,R('a',a)|R('u2net',a)|R('isnet-anime',a)|wings|breath|tail,[430,330],1080,soft=2.2,hole=.008)
a='spawn_of_mayhem'; OUT[a]={**SRC['a'][a]}
for a in ('trostling','drudge_beetle','dinrova_horror','kitsune_diviner','ral_storm_conduit','edric_spymaster_of_trest','lavinia_of_the_tenth','reciprocate','brilliant_halberd','golgari_rotwurm'): OUT[a]={**SRC['a'][a]}
for a in ('the_wandering_decree','day_of_judgment','selesnya_evangel'): OUT[a]={**SRC['isnet-anime'][a]}
OUT['selesnya_evangel'].update(at=[560,313],look=1000)
a='burning_tree_shaman'; staff=poly((92,190),(100,115),(78,80),(80,40),(100,0),(122,50),(118,90),(110,120),(104,190))
put(a,R('isnet-anime',a)|R('u2net',a)|staff,[560,300],1000)
a='kondas_banner_bearer'; banner=poly((250,190),(298,0),(392,0),(338,262),(318,250),(300,190))
put(a,R('a',a)|R('isnet-anime',a)|banner,[560,330],1000)
a='sai_of_the_shinobi'; OUT[a]={**SRC['isnet-anime'][a],'at':[430,640],'look':760}
a='vitu_ghazi_the_city_tree'; p=img('ravnica/'+a); lum=p.mean(2); r,g,b=p[...,0],p[...,1],p[...,2]
leaf=((lum<150)&(b<g*1.02)).astype(np.uint8)
canopy=leaf&poly((0,0),(420,0),(420,175),(330,190),(130,150),(100,150),(0,145))
trunk=poly((135,150),(160,95),(200,40),(300,40),(320,120),(330,200),(320,265),(415,340),(330,350),(210,352),(50,330),(100,310),(170,270),(190,240),(145,190))
put(a,R('old' if len(sys.argv)<3 else 'u2net',a)|canopy|trunk,[545,330],1180,soft=4,hole=.02)
json.dump(OUT,open('/tmp/n19/ol/new.json','w'),separators=(',',':'),sort_keys=True); print({k:(v['at'],v['part'],len(v['d'])) for k,v in OUT.items()})
