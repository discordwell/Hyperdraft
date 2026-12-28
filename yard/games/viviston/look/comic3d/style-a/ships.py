#!/usr/bin/env python3
# ships.py lay GROUP | cut GROUP | show GROUP: the fleet in Style A. All pictures of these ships on sheets, whole ones four to a sheet, parts and halves eight; the orders; and what comes back on its own canvas.
import json,sys,os,re,glob; import lay,cut,order as O; from PIL import Image, ImageDraw
A=lay.ART; GROUPS={
 'act1':('melk','ambush flayer forty mocker muster runner winch'.split()),
 'white':('court',['barrier']),
 'act2m':('melk','anvil hound kennel khan leech son strongarm shieldwall'.split()),
 'act2b':('bitaxi','eider heron lapwing magpie peregrine shrike swift'.split()),
 'act3m':('melk','infernal looter maul sawline haul'.split()),
 'court':('court','absolute appeal auditor champion clearance conclave curfew eclipse edict pardon successor'.split())}
TEXT={'melk':"Each cell holds one ship of a junk fleet, built of scrap, or one part or one broken half of such a ship. "+O.EVEN.format(n=5)+"Iron is a warm grey-brown in two flat tones; the plates that are bolted on are plain ochre, brick, teal, olive and cream; only large bolts are drawn; torn edges are plain dark zigzags; no rust, no speckle. No flame, no hook, no wheel is added that is not in the first picture. Fewer, larger, clearer shapes inside the same outline: each has to be known at once when it is as small as a thumbnail.",
 'bitaxi':"Each cell holds one ship that is built like a bird, of ivory-white wood, wicker and long coloured feathers, or one part or one broken half of such a ship. "+O.EVEN.format(n=5)+"Ivory is plain warm white with one flat darker tone; every feather is one long plain shape in its own colour, slate blue, brick, ochre, green or white; baskets are told by a few woven lines, trees by plain round green shapes in two tones. Fewer, larger, clearer shapes inside the same outline: each has to be known at once when it is as small as a thumbnail.",
 'court':"Each cell holds one ship that is a block, a frame or a ring of smooth white stone with ruled edges, or one part or one broken half of such a ship. "+O.EVEN.format(n=5)+"All straight lines are as straight as ruled. The stone is one plain, clean, nearly pure white; every side that is turned away from the light is ONE flat pale cold lilac, never grey, with a sure edge; openings are plain dark blue-green. No marks, no cracks, no strokes, no texture: large empty white areas are right."}
def files(g):
    done=lambda f: os.path.exists(f[:-5]+'.a.webp')
    return [f for s in GROUPS[g][1] for f in sorted(glob.glob(f'{A}{s}-ink*.webp')) if not f.endswith('.a.webp')]
def plan(g):
    big,small=[],[]
    for f in files(g):
        im=Image.open(f).convert('RGBA'); b=lay.box(im); n=os.path.basename(f)[:-5]; whole=re.fullmatch(r'[a-z]+-ink(-(page|strikes|open|great|[a-d]|beak|hammer|ram|hull|empty|hammer-strikes))?',n) and b[2]-b[0]>700
        (big if whole else small).append((n,f))
    return [*((f'{g}w{i//4+1}',2,2,big[i:i+4],.92) for i in range(0,len(big),4)),*((f'{g}p{i//8+1}',4,2,small[i:i+8],.86) for i in range(0,len(small),8))]
PF='places-ships.json'
def do_lay(g):
    names=[]; at=json.load(open(PF)) if os.path.exists(PF) else {}
    for n,c,r,items,fill in plan(g): lay.sheet(n,(1536,1024),c,r,items,fill); at[n]=lay.AT[n]; names.append(n); O.W[n]=TEXT[GROUPS[g][0]]
    json.dump(at,open(PF,'w'),indent=1); jobs=[]
    for n in names: jobs.append({'prompt':O.SAME.format(what=O.W[n],extra='')+O.hand+O.CLEAR+O.END+' The picture is 1536 to 1024.','out':f'out/{n}.png','refs':[f'in/{n}.png',O.LINE],'key':False,'transparent':True})
    json.dump(jobs,open(f'jobs-{g}.json','w'),indent=1); print(g,len(jobs),'orders',sum(len(p[3]) for p in plan(g)),'pictures')
def scale():
    """how many times smaller than its canvas each ship is seen in a fight"""
    s=open(cut.V+'look/ink-ships.ts').read(); k={}
    for row in s.split('\n'):
        m=re.search(r"'([a-z]+)-ink",row); w=re.search(r"\bw: (\d+)",row); far=re.search(r"far: ([\d.]+)",row)
        if m and w and far: k[m.group(1)]=min(.45,float(far.group(1))*55.5/int(w.group(1)))
    return k
# a broken half is seen larger too, in her hand after a fight, beside her own line: its line is finer
# what is full of small things or drawn finer than its hull has a finer line
FINE={'haul-ink-hook':2.2,'peregrine-ink-strikes':1.7,'peregrine-ink':1.3,'lapwing-ink':1.5,'heron-ink':1.4,'heron-ink-strikes':1.5,'heron-ink-crest':2.2,'heron-ink-neck':1.5,'eider-ink':1.3,'eider-ink-bow':.75,**{f'muster-ink-{t}-{h}':1.6 for t in ('beak','hammer','ram') for h in ('bow','stern')}}
WHITE={'barrier','auditor','champion','clearance','conclave','curfew','eclipse','edict','successor','pardon','absolute','appeal'}
def deep(im,name):
    """the openings of the Court are dark blue, as in its two walls, and only its lines are black"""
    import numpy as np; from scipy import ndimage as nd
    a=np.asarray(im).astype(float).copy(); ink=(a[...,:3].max(2)<70)&(a[...,3]>200); room=nd.binary_opening(ink,iterations=9)
    if room.sum()<150: return im
    room=nd.binary_dilation(room,iterations=3)&ink
    # what one saw the sky through stays open: the painter filled it
    was=np.asarray(Image.open(A+name+'.webp').convert('RGBA').resize(im.size))[...,3]; lab,n=nd.label(room); hole=np.zeros(room.shape,bool)
    for i in range(1,n+1):
        m=lab==i
        if m.sum()>120 and np.median(was[nd.binary_erosion(m,iterations=2)] if nd.binary_erosion(m,iterations=2).any() else was[m])<100: hole|=m
    if hole.any(): line=nd.distance_transform_edt(hole); a[...,3]*=1-np.clip(line-2.4,0,1)*hole; room&=~hole
    k=nd.gaussian_filter(nd.binary_erosion(room,iterations=1).astype(float),.8)[...,None]; a[...,:3]=a[...,:3]*(1-k)+np.array((43,58,72.))*k; return Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA')
def do_cut(g):
    cut.PL.update(json.load(open(PF))); K=scale()
    for n,*_ in plan(g):
        if not os.path.exists(f'out/{n}.png'): print('missing',n); continue
        for name in cut.PL[n]:
            if name.startswith(('absolute','appeal')): continue      # ruled by program: walls.py
            k=K.get(name.split('-')[0],.2)*(1.85 if name.endswith(('-bow','-stern')) else 1)*FINE.get(name,1); im=cut.back(n,name,cut.SEEN/k); cut.save(deep(im,name) if name.split('-')[0] in WHITE else im,A+name+'.a.webp')
def do_show(g):
    fs=files(g); c=8; W=236; o=Image.new('RGB',(c*W,((len(fs)+c-1)//c)*300),(205,190,205)); d=ImageDraw.Draw(o)
    for i,f in enumerate(fs):
        for j,q in enumerate((f,f[:-5]+'.a.webp')):
            if os.path.exists(q): im=Image.open(q).convert('RGBA'); im.thumbnail((230,136)); o.paste(im,(W*(i%c)+2,300*(i//c)+2+140*j),im)
        d.text((W*(i%c)+2,300*(i//c)+284),os.path.basename(f)[:-5],fill=(20,20,30))
    o.save(f'../all/sheet-{g}.png'); print(f'sheet-{g}.png',o.size)
if __name__=='__main__':
    for g in sys.argv[2:]: globals()['do_'+sys.argv[1]](g)
