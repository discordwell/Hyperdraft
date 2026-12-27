#!/usr/bin/env python3
# small.py STEP ...: what a program makes out of the new pictures. Each step says what is wanting and goes on.
import sys,os,re,json,subprocess,glob,shutil; import numpy as np; from pathlib import Path; from PIL import Image, ImageFilter; from scipy import ndimage as nd
H='HERE'; V=H+'/look/yard/games/viviston/'; A=V+'look/art/'; M=['python3',H+'/look/yard/tools/art/codex_image.py','matte']; HERE=H+'/style-a/all'
def out(n): return f'{HERE}/out/{n}.png'
def there(*ns): miss=[n for n in ns if not os.path.exists(out(n))]; print('  wanting:',*miss) if miss else None; return not miss
def matted(n):
    o=f'{HERE}/cut/{n}.png'; os.makedirs(HERE+'/cut',exist_ok=True)
    if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(out(n)): subprocess.run([*M,out(n),o],capture_output=True,check=True)
    return Image.open(o).convert('RGBA')
def save(im,path,q=90): im.save(path,quality=q,method=6,alpha_quality=96)
def bays():
    """machines, signs of what she grew, and the broken containers: out of their sheets by the places those were cut by"""
    sys.path.insert(0,H+'/look-work/bays'); from rim import rimmed; B=H+'/look-work/bays/'; AT=json.load(open(B+'at.json')); QUIET={'melk':.34,'own':.75,'bitaxi':.72,'court':.78}      # in her holds the containers are the only strong colours (asked for so, 2026-12-26)
    for s in ('melk','bitaxi','court','own','signs1','signs2','signs3'):
        if not there(s): continue
        im=matted(s).convert('RGBa'); lay=Image.open(f'{B}{s}-lay.png'); kx,ky=im.width/lay.width,im.height/lay.height
        for n,(x,y,w,h) in AT[s].items():
            o=Image.open(A+n+'.webp').size; q=im.crop((round(x*kx),round(y*ky),round((x+w)*kx),round((y+h)*ky))).resize(o,Image.LANCZOS).convert('RGBA')
            if s in QUIET: a=np.asarray(q).astype(float); g=a[...,:3]@[.3,.59,.11]; warm=np.stack([g*1.05,g*.985,g*.93],-1); a[...,:3]=warm+(a[...,:3]-warm)*QUIET[s]; q=Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA')
            save(rimmed(q) if n.startswith('seat-') else q,A+n+'.a.webp')
    if there('signs4'):
        im=matted('signs4'); W=im.width
        for n,(a,b) in {'breastbone':(0,W//2),'phantomLimb':(W//2,W)}.items(): p=im.crop((a,0,b,im.height)); save(rimmed(stand(p)),A+f'seat-{n}.a.webp')
def stand(p):
    q=np.asarray(p)[...,3]>90; ys,xs=np.where(q); p=p.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)).convert('RGBa'); k=min(168/p.width,232/p.height); p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS).convert('RGBA'); o=Image.new('RGBA',(180,240),(0,0,0,0)); o.paste(p,((180-p.width)//2,240-p.height)); return o
def signs():
    """the signs of weapons: the hand that has them, upside down"""
    sys.path.insert(0,H+'/look-work/bays'); from rim import lifted,rimmed; T=dict(re.findall(r"(\w+): '(\w+)'",open(V+'look/ink-hands.ts').read().split('const PICTURE')[1].split('/** What goes into')[0])); n=0
    for i,name in T.items():
        f=A+f'part-ink-{name}.a.webp'
        if not os.path.exists(f): print('  wanting',name,end=''); continue
        im=Image.open(f).convert('RGBA').crop((0,0,540,430)); a=np.asarray(im)[...,3]>60; ys,xs=np.where(a); im=im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)).convert('RGBa'); k=min(166/im.width,230/im.height); im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS).convert('RGBA')
        o=Image.new('RGBA',(180,240),(0,0,0,0)); o.paste(im,((180-im.width)//2,(240-im.height)//2+(240-im.height)//4)); save(rimmed(lifted(o,.12)),A+f'seat-{i}.a.webp'); n+=1
    print(n,'signs')
def loose():
    """weapons as they lie loose, out of the same sheets as the hands but with the painter's own fine line, for here they are seen larger; by the cutter of today's"""
    import tempfile; G=H+'/style-a/game'; os.chdir(G); sys.path.insert(0,G); import cut; T=tempfile.mkdtemp()+'/'; q=open(V+'look/comic3d/fleet/cut_loose.py').read(); want=set(re.findall(r"'[\w-]+': \('([\w]+)',",q.split('HAS =')[1].split('KEPT')[0]))
    for sh,of in json.load(open('places.json')).items():
        if not sh.startswith(('parts','hands')): continue
        for n in of:
            if n in want: im=cut.back(sh,n,5.5); im.convert('RGBa').transpose(Image.ROTATE_90).resize((520,540),Image.LANCZOS).convert('RGBA').save(T+f'grip-ink-{n}.a.webp',lossless=True); want.discard(n)
    print('  not on a sheet:',want)
    for p in glob.glob(A+'loose-*.webp'):
        if '.a.' not in p and '.ink.' not in p: shutil.copy(p,T)
    q=q.replace("grip-ink-{hand}.webp","grip-ink-{hand}.a.webp").replace("loose-{old}.ink.webp","loose-{old}.a.webp").replace("(b-r > 14) & (b-r < 62) & (r > 88)","(b-r > 11) & (b-r < 62) & (r > 52)").replace("fill=(196, 188, 174, 255), width=19","fill=(252, 236, 208, 255), width=19").replace("[d.line([(px-8, py+5), (px+8, py-5)], fill=(96, 88, 84, 255), width=2) for px, py in P[2:-1:2]]","None"); p=V+'look/comic3d/fleet/zz_loose.py'; open(p,'w').write(q); r=subprocess.run(['python3',p,T],capture_output=True,text=True); os.remove(p); print(r.stdout[-200:],r.stderr[-400:])
    for p in glob.glob(T+'loose-*.a.webp'): shutil.copy(p,A)
def cranes():
    for n,name,high,k in ((1,'plain-bare',148,.145),(2,'plain-bare',156,.152),(3,'plain-grip',108,.135),(4,'plain-hold',168,.15),(5,'plain-grip',114,.14)):
        im=Image.open(A+f'part-ink-{name}.a.webp').convert('RGBA').rotate(180).convert('RGBa'); im=im.resize((round(540*2*k),round(520*2*k)),Image.LANCZOS).convert('RGBA'); o=Image.new('RGBA',(122,high),(0,0,0,0)); o.paste(im,(61-round(540*k),20-round(100*k))); save(o,A+f'jib-hand-{n}.a.webp')
    q=open(V+'look/comic3d/fleet/cut_hold.py').read().replace('grip-ink-plain-bare.webp','grip-ink-plain-bare.a.webp').replace('.ink.webp','.a.webp'); p=V+'look/comic3d/fleet/zz_hold.py'; open(p,'w').write(q); r=subprocess.run(['python3',p,A],capture_output=True,text=True); os.remove(p); print(r.stderr[-300:])
def boxes():
    """a container pressed in, and one torn, in the six colours, out of the white one"""
    if not there('wrecked'): return
    s=matted('wrecked').convert('RGBa'); B=H+'/look-work/bays/'; at=json.load(open(B+'at.json'))['wrecked']; lay=Image.open(B+'wrecked-lay.png'); kx,ky=s.width/lay.width,s.height/lay.height; C=V+'client/art/box/'
    for n,(x,y,w,h) in at.items():
        m=6; q=s.crop((round((x-m)*kx),round((y-m)*ky),round((x+w+m)*kx),round((y+h+m)*ky))).convert('RGBA')
        for i in (range(6) if n!='parcels' else [None]):
            name='parcels' if i is None else n[:-1]+str(i); t=Image.open(C+name+'.webp').size; im=q.convert('RGBa').resize(t,Image.LANCZOS).convert('RGBA')
            if i is not None:
                c=np.array(Image.open(A+f'box-{i}.a.webp').convert('RGB')).reshape(-1,3); v=c[c.mean(1)>90]; u,k=np.unique(v//8*8,axis=0,return_counts=True); c=u[k.argmax()]+4; a=np.asarray(im).astype(float); a[...,:3]=np.clip(a[...,:3]/np.array([244,232,214.])*c,0,255); im=Image.fromarray(a.astype(np.uint8),'RGBA')
            save(im,C+name+'.a.webp')
def crew():
    import importlib.util; D=HERE+'/crew'; os.makedirs(D+'/sheets',exist_ok=True); have=[]
    sys.path.insert(0,H+'/crew'); sys.path.insert(0,H+'/crew/orders'); spec=importlib.util.spec_from_file_location('crewcut',H+'/crew/cut.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m); m.C=Path(D)
    for s,who in m.SHEETS.items():
        if not os.path.exists(out(s)): print('  wanting',s); continue
        shutil.copy(out(s),f'{D}/sheets/{s}.png'); m.cut(s,who)
        for w in who:
            if s=='s1' and w=='bernadette': continue
            p=f'{D}/cut/whole/{w}.png'; t=V+f'client/art/whole/{w}.webp'
            if not os.path.exists(t): print('  no place for',w); continue
            a,b=Image.open(p).convert('RGBA'),Image.open(t); r=(a.width/a.height)/(b.width/b.height)
            if abs(r-1)>.03: print('  shape differs',w,round(r,3))
            save(a.convert('RGBa').resize(b.size,Image.LANCZOS).convert('RGBA'),t[:-5]+'.a.webp')
def met():
    D=HERE+'/crew'; s=open(H+'/crew/met_cut.py').read().replace('C = Path(__file__).resolve().parent; ART = C.parent / "battle/yard/games/viviston/look/art"',f'C = Path("{D}"); ART = Path("{A}")').replace('.ink.webp','.a.webp')
    for n in ('met-1','met-2','met-3'): shutil.copy(out(n),f'{D}/sheets/{n}.png') if os.path.exists(out(n)) else print('  wanting',n)
    shutil.copy(H+'/crew/met-places.json',D); os.makedirs(D+'/shots',exist_ok=True); p=D+'/met_cut.py'; open(p,'w').write(s); r=subprocess.run(['python3',p],capture_output=True,text=True); print(r.stdout[-500:],r.stderr[-600:])
def trades():
    if not there('trades'): return
    matted('trades'); s=open(V+'look/body/trades.py').read().replace("f'trade-{name}.webp'","f'trade-{name}.a.webp'"); p=V+'look/body/zz_trades.py'; open(p,'w').write(s); r=subprocess.run(['python3',p,f'{HERE}/cut/trades.png'],capture_output=True,text=True); os.remove(p); print(r.stdout[-400:],r.stderr[-500:])
def chip():
    """the chip lies on the same cream ground as in the picture with the three bars before it"""
    p=V+'client/comic/art/7.5.a.webp'; im=Image.open(p).convert('RGB'); a=np.asarray(im).astype(float); free=a.min(2)>118; lab,n=nd.label(free); m=np.zeros(free.shape,bool); tube=np.array([160,188,170.])
    for i in np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])):
        if i and (lab==i).sum()>400 and np.abs(np.median(a[lab==i],0)-tube).max()>16: m|=lab==i
    g=nd.gaussian_filter(nd.binary_dilation(m,iterations=2).astype(float),.8)[...,None]; l=np.clip((a@[.3,.59,.11])/np.maximum(nd.maximum_filter(a@[.3,.59,.11],9),1),0,1)[...,None]; save(Image.fromarray((a*(1-g)+np.array([250,233,211])*l*g).astype(np.uint8)),p)
CO=V+'client/comic/art/'
def rows(a,m,deg=3):
    """the colour of each row of what m has, as one soft passage"""
    ys=[y for y in range(a.shape[0]) if m[y].sum()>12]; q=np.array([np.median(a[y][m[y]],0) for y in ys]); t=np.array(ys)/a.shape[0]; T=np.arange(a.shape[0])/a.shape[0]; T=np.clip(T,t.min(),t.max()); return np.stack([np.polyval(np.polyfit(t,q[:,c],deg),T) for c in range(3)],-1)
def skyof(a,tol=20):
    """the plain sky of a picture: what hangs together with its upper edge, and what shows between things in the same colour at the same height"""
    l=a@[.3,.59,.11]; line=l<nd.maximum_filter(l,9)-26; lab,n=nd.label(~line); up=[i for i in np.unique(lab[2]) if i and (lab==i).sum()>300]
    best=max(up,key=lambda i:(lab[:6]==i).sum()); m=lab==best; g=rows(a,m); near=np.abs(a-g[:,None]).max(2)<tol; low=np.where(m.any(1))[0].max(); near[low+2:]=False; lab,n=nd.label(near&~line); size=nd.sum(near,lab,range(1,n+1)); m=np.isin(lab,1+np.where(size>60)[0]); return m,g
def lights():
    """the arrival by day, at dusk and by night: painted once, at dusk; its sky and the breath of the ground by program"""
    for n in ('land','look','open','shut','talk','mast','chain','dented','lunch'):
        base=f'arrive-{n}-dim' if os.path.exists(CO+f'arrive-{n}-dim.webp') else f'arrive-{n}'
        if not os.path.exists(CO+base+'.a.webp'): print('  wanting',base); continue
        a=np.asarray(Image.open(CO+base+'.a.webp').convert('RGB')).astype(float); m,g=skyof(a); old=np.asarray(Image.open(CO+base+'.webp').convert('RGB')).astype(float)
        own=(a@[.3,.59,.11])>(g@[.3,.59,.11])[:,None]*1.04      # lighter than the sky beside it: that is the dome, and no line
        soft=nd.gaussian_filter((nd.binary_dilation(m,iterations=3)&(m|~own)).astype(float),.7)[...,None]; dark=np.clip((a@[.3,.59,.11])/np.maximum(g@[.3,.59,.11],1)[:,None],0,1)[...,None]
        for k in ('lit','black'):
            t=np.asarray(Image.open(CO+f'arrive-{n}-{k}.webp').convert('RGB').resize((a.shape[1],a.shape[0]))).astype(float); far=nd.binary_erosion(m,iterations=5); G=rows(t,far); G=np.clip(G.mean(1,keepdims=True)+(G-G.mean(1,keepdims=True))*1.12,0,255)
            land=np.median(t[-60:].reshape(-1,3),0)/np.median(old[-60:].reshape(-1,3),0); o=a*np.clip(land,.9,1.1); o=o*(1-soft)+G[:,None]*np.where(a@[.3,.59,.11]<g.mean(1)[:,None]*.86,dark[...,0],1.)[...,None]*soft; save(Image.fromarray(np.clip(o,0,255).astype(np.uint8)),CO+f'arrive-{n}-{k}.a.webp')
        print(' ',n,round(float(m.mean()),2))
def nones():
    """skies with nothing before them, for the same scenes"""
    for n,like in (('palm-none','palm'),('two-hands-none','two-hands'),('whole-none',None)):
        a=np.asarray(Image.open(CO+n+'.webp').convert('RGB')).astype(float)
        if like and os.path.exists(CO+like+'.a.webp'): b=np.asarray(Image.open(CO+like+'.a.webp').convert('RGB').resize((a.shape[1],a.shape[0]),Image.LANCZOS)).astype(float); _,g=skyof(b)
        else: g=rows(a,np.ones(a.shape[:2],bool)); g=np.clip(g.mean(1,keepdims=True)+(g-g.mean(1,keepdims=True))*1.25,0,255)
        save(Image.fromarray(np.repeat(np.clip(g,0,255).round().astype(np.uint8)[:,None],a.shape[1],1)),CO+n+'.a.webp',94)
def skylines():
    """the lines of what is far away in a sky are of its own colours, only darker: black is what is near"""
    for i in (2,3):
        if not there(f'sky{i}'): continue
        im=Image.open(out(f'sky{i}')).convert('RGB').resize(Image.open(V+f'client/ink/art/sky{i}.webp').size,Image.LANCZOS); a=np.asarray(im).astype(float); l=a@[.3,.59,.11]; m=np.clip((150-l)/90,0,1); near=nd.distance_transform_edt(nd.binary_dilation(m>.04,iterations=2),return_distances=False,return_indices=True); c=nd.gaussian_filter(a[near[0],near[1]],(1.5,1.5,0)); k=np.maximum(m,0)[...,None]; o=c*(1-k)+c*np.array([.52,.48,.52])*k; keep=np.clip((l-150)/30,0,1)[...,None]; o=a*keep+o*(1-keep)
        save(Image.fromarray(np.clip(o,0,255).astype(np.uint8)),V+f'client/ink/art/sky{i}.a.webp',92)
def smallskies():
    for i in (2,3):
        p=V+f'client/ink/art/sky{i}'
        if os.path.exists(p+'.a.webp'): save(Image.open(p+'.a.webp').convert('RGB').resize(Image.open(p+'-small.webp').size,Image.LANCZOS),p+'-small.a.webp',80)
def body():
    """her on the comic's pages, by the program of the comic, on the skies of nones()"""
    import tempfile
    t=tempfile.mkdtemp()+'/'; S=H+'/style-a/game/ship/'
    # the two skies she lies on there, top to foot
    for n,top,foot in (('whole-none',(214,172,196),(240,184,188)),('two-hands-none',(134,192,184),(208,232,210))): k=np.linspace(0,1,1000)[:,None]; g=np.array(top)*(1-k)+np.array(foot)*k; Image.fromarray(np.repeat(g[:,None],1250,1).round().astype(np.uint8)).save(t+n+'.webp',lossless=True)
    w=S+'work-cut.png'
    if not os.path.exists(w): w=S+'open-cut.png'      # only drawings that stand for a painting ask for her at work, and no page has one now
    r=subprocess.run(['python3',V+'client/comic/her.py',S+'shut-cut.png',S+'open-cut.png',w,t],capture_output=True,text=True); print(r.stderr[-400:])
    for n in ('her-shut','her-open','her-work','whole','whole-asleep','bays','head-shut'):
        if os.path.exists(CO+n+'.webp'): shutil.copy(t+n+'.webp',CO+n+'.a.webp')
def fingers():
    for n in ('bandaged','holding'):
        if not os.path.exists(CO+n+'.a.webp'): print('  wanting',n); continue
        a=np.asarray(Image.open(CO+n+'.a.webp').convert('RGB')).astype(float); m,_=skyof(a); al=1-nd.gaussian_filter(nd.binary_dilation(m,iterations=1).astype(float),.8); old=np.asarray(Image.open(CO+n+'-fingers.webp').convert('RGBA').resize((a.shape[1],a.shape[0])))[...,3]>30; al=al*nd.binary_dilation(old,iterations=10); save(Image.fromarray(np.dstack([a,al*255]).astype(np.uint8),'RGBA'),CO+n+'-fingers.a.webp')
def clear(names):
    """a picture on clear ground: matted, on the canvas of its sister"""
    for n,to in names.items():
        if not there(n): continue
        t=Image.open(V+to+('.ink.webp' if os.path.exists(V+to+'.ink.webp') else '.webp')); im=matted(n); save(im.convert('RGBa').resize(t.size,Image.LANCZOS).convert('RGBA'),V+to+'.a.webp'); print('  ',n,im.size,t.size)
def cities():
    """the city: painted lit; dark, and taken, by program"""
    clear({'city-lit':'client/comic/art/city-lit'}); p=CO+'city-lit.a.webp'
    if not os.path.exists(p): return
    a=np.asarray(Image.open(p).convert('RGBA')).astype(float); g=a[...,:3]@[.3,.59,.11]; lamp=(a[...,0]>205)&(a[...,1]>150)&(a[...,0]-a[...,2]>95); tone=np.clip(g/238,0,1)**1.05; old=np.asarray(Image.open(CO+'city-taken.webp').convert('RGBA').resize((a.shape[1],a.shape[0]),Image.LANCZOS)).astype(float); red=(old[...,0]-old[...,1]>70)&(old[...,3]>120)
    for n,c,w in (('dark',(126,127,152),(52,50,66)),('taken',(70,72,82),(24,24,30))):
        o=tone[...,None]*np.array(c)+(1-tone[...,None])*np.array((18,17,24)); o[lamp]=w
        if n=='taken': o[red]=(206,38,34)
        save(Image.fromarray(np.dstack([o,a[...,3]]).clip(0,255).astype(np.uint8),'RGBA'),CO+f'city-{n}.a.webp')
def claire():
    clear({'claire':'client/art/whole/claire'})
def far():
    clear({'exchange':'look/art/exchange','city-near':'look/art/city-near'})
def her():
    clear({'arrive-her':'client/comic/art/arrive-her','last-hands':'client/comic/art/last-hands'})
def heads():
    """her over the skies of the acts, on the comic's first page of each"""
    for i,(y,_) in {1:(400,0),2:(450,0)}.items():
        p=V+f'client/ink/art/sky{i}.a.webp'
        if not os.path.exists(CO+f'sky-{i}.webp'): continue
        old=Image.open(CO+f'sky-{i}.webp').convert('RGB')
        if not os.path.exists(p): print('  wanting sky',i); continue
        s=Image.open(p).convert('RGB').resize((2400,round(941*2400/1672)),Image.LANCZOS).crop((0,y,2400,y+800)).convert('RGBA'); her=Image.open(H+'/style-a/game/ship/shut-cut.png').convert('RGBA'); w=round(.32*2400); b=(820,318)
        a=np.asarray(old).astype(float); q=np.abs(a-nd.gaussian_filter(a,(40,40,0))).max(2)>46; q[:, :700]=q[:,1700:]=False; q[:200]=q[520:]=False; ys,xs=np.where(nd.binary_opening(q,iterations=1)); x0,x1=np.percentile(xs,.5),np.percentile(xs,99.5); y0,y1=np.percentile(ys,.5),np.percentile(ys,99.5); box=her.getbbox(); k=(x1-x0)/(box[2]-box[0]); im=her.crop(box).convert('RGBa'); im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS).rotate(2.6,resample=Image.BICUBIC,expand=True).convert('RGBA'); s.alpha_composite(im,(round(x0),round(y1-im.height))); print('  sky',i,[round(float(v)) for v in (x0,y0,x1,y1)],im.size); save(s.convert('RGB'),CO+f'sky-{i}.a.webp')
def dead():
    """The One Before You, out of her own body with its holds open"""
    q=open(V+'look/comic3d/dead.py').read().replace('dead.webp','dead.a.webp').replace('rng.normal(size=(480, 480, 1))*5','rng.normal(size=(480, 480, 1))*0'); p=V+'look/comic3d/zz_dead.py'; open(p,'w').write(q); r=subprocess.run(['python3',p,H+'/style-a/game/ship/open-cut.png'],capture_output=True,text=True); os.remove(p); print(r.stdout[-200:],r.stderr[-400:])
def green():
    """what hangs there and is not ripe yet: the same, paler"""
    for n in ('blood','box','grip'):
        if not os.path.exists(A+f'fruit-{n}.a.webp'): print('  wanting fruit',n); continue
        a=np.asarray(Image.open(A+f'fruit-{n}.a.webp').convert('RGBA')).astype(float); a[...,:3]=a[...,:3]*.62+np.array((226,214,220))*.38; a[...,3]*=.8; save(Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA'),A+f'fruit-{n}-green.a.webp')
def white():
    """the Court's house on the comic's pages: its shade is the cold lilac of its ships, its openings dark blue, and nothing is grey"""
    for n in ('last-appeal','wait-appeal'):
        if not os.path.exists(CO+n+'.a.webp'): continue
        a=np.asarray(Image.open(CO+n+'.a.webp').convert('RGB')).astype(float); l=a.mean(2); flat=np.abs(a.max(2)-a.min(2))<(36 if n=='last-appeal' else 16)

        for m,c in ((flat&(l>125)&(l<205),(203,199,225)),(flat&(l>62)&(l<=125),(43,58,72))):
            if c[0]==43: m=m.copy(); m[int(.8*a.shape[0]):]=False
            m=nd.binary_opening(m,iterations=3); m=nd.binary_dilation(m,iterations=2)&(l>62); k=nd.gaussian_filter(m.astype(float),.7)[...,None]; a=a*(1-k)+np.array(c)*k
        save(Image.fromarray(a.clip(0,255).astype(np.uint8)),CO+n+'.a.webp')
def claireship():
    """the Court's ship that asks for Claire: the lilac and the dark blue of all its ships; and the small round picture of the scene, out of the same place"""
    p=A+'who-claire-ship.a.webp'; a=np.asarray(Image.open(p).convert('RGB')).astype(float)
    for was,now in (((199,185,213),(203,199,225)),((57,75,108),(43,58,72))): m=np.abs(a-np.array(was)).max(2)<24; m=nd.binary_opening(m,iterations=2) if was[0]<100 else m; k=nd.gaussian_filter(m.astype(float),.5)[...,None]; print('  ',was,round(float(m.mean()),4)); a=a+(np.array(now)-np.array(was))*k
    im=Image.fromarray(a.clip(0,255).astype(np.uint8)); save(im,p,92); w=im.width; r=.13*w/2; cx,cy=.689*w,.573*w; save(im.crop((round(cx-r),round(cy-r),round(cx+r),round(cy+r))).resize(Image.open(A+'face-claireShip.webp').size,Image.LANCZOS),A+'face-claireShip.a.webp',92)
if __name__=='__main__':
    for q in sys.argv[1:]: print('==',q); globals()[q]()
