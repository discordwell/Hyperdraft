#!/usr/bin/env python3
# make.py order GROUP | take GROUP | sheet GROUP : one way for every single picture that goes over to Style A. A finished picture goes in, the order says what is in it and that nothing moves, and it comes out as NAME.a.webp beside it, of the same size.
# groups.py says what is in each group. Things that share a sheet go by ../game/lay.py and ../game/cut.py.
import json,sys,os; from pathlib import Path; from PIL import Image, ImageDraw
H='HERE'; V=H+'/look/yard/games/viviston/'; HAND=open(H+'/style-a/HAND-A.txt').read().strip(); LINE=H+'/look-work/trials/a-line.png'
SAME="The first reference picture is a finished picture. Draw exactly this picture again: the same camera, the same composition, the same outlines, the same people with the same faces, looks, poses and clothes, and every thing in its place and in its own colour. Nothing is added, nothing is left out, nothing moves, not by a hair. Only the way it is drawn changes. Every pen stroke of shading, every hatch, dot and grain of the first picture goes; what was shaded by strokes becomes one flat, slightly darker tone with a sure edge, or stays plain. {what}\n\n{extra}The last reference picture shows only how it is drawn: its thin even line and its flat colour. Take nothing else from it, none of its things and none of its places.\n\n"
CLEAR="\n\nThe background is completely transparent: nothing is there, no paper, no sky, no shadow on a ground."
END="\n\nNo lettering, no signs, no speech balloon, no border, no signature. The picture is {w} to {h}."
FACE="Faces keep all their character: every line that makes a face old, tired, sly or proud stays, drawn as one clear thin line, but no shading strokes; hair, fur and manes are told by their outline and a few long single lines. "
from groups import G
def srcs(g): return [(q[0],q[1],q[2],q[3] if len(q)>3 else {}) for q in G[g]]
def order(g):
    jobs=[]
    for n,src,what,o in srcs(g):
        w,h=Image.open(src).size; clear=o.get('clear',False); refs=[src]+o.get('refs',[])+[LINE]
        jobs.append({'prompt':SAME.format(what=what+(' '+FACE if o.get('face') else ''),extra=o.get('extra',''))+HAND+(CLEAR if clear else '')+END.format(w=w,h=h),'out':f'out/{n}.png','refs':refs,'key':False,**({'transparent':True} if clear else {})})
    json.dump(jobs,open(f'jobs-{g}.json','w'),indent=1); print(g,len(jobs),'orders')
def take(g):
    for n,src,what,o in srcs(g):
        if o.get('mode')=='clear': continue      # small.py takes what is clear all round
        p=f'out/{n}.png'
        if not os.path.exists(p): print('missing',n); continue
        for d in ([o['to']] if isinstance(o.get('to'),str) else o.get('to',[f'client/comic/art/{n}'])):
            if not os.path.exists(V+d+'.webp'): continue      # no page shows it any more
            t=Image.open(V+d+'.webp'); im=Image.open(p).convert('RGB'); r0,r1=im.width/im.height,t.width/t.height
            if abs(r0/r1-1)>.012: print('  shape differs',n,im.size,t.size)
            if r0<r1*.98: h=round(im.width/r1); y=round((im.height-h)*o.get('top',.67)); im=im.crop((0,y,im.width,y+h))      # the painter gave more above and below, or at the sides: cut, never pressed
            elif r0>r1*1.02: w=round(im.height*r1); x=(im.width-w)//2; im=im.crop((x,0,x+w,im.height))
            im.resize(t.size,Image.LANCZOS).save(V+d+'.a.webp',quality=90,method=6)
def sheet(g,wide=430,cols=4):
    L=[q for q in srcs(g) if os.path.exists(f'out/{q[0]}.png')]; ims=[]
    for n,src,_,o in L:
        a,b=Image.open(src).convert('RGBA'),Image.open(f'out/{n}.png').convert('RGBA'); s=wide/a.width; q=Image.new('RGB',(wide,round(a.height*s)*2+4),(210,222,214))
        for i,x in enumerate((a,b)): x=x.resize((wide,round(a.height*s)),Image.LANCZOS); q.paste(x,(0,i*(round(a.height*s)+4)),x)
        ims.append((n,q))
    rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]; o=Image.new('RGB',(cols*(wide+8),sum(max(q.height for _,q in r)+22 for r in rows)),(40,40,46)); d=ImageDraw.Draw(o); y=0
    for r in rows:
        for i,(n,q) in enumerate(r): o.paste(q,(i*(wide+8),y)); d.text((i*(wide+8)+4,y+q.height+4),n+'   above: today, below: A',fill=(255,255,255))
        y+=max(q.height for _,q in r)+22
    o.save(f'sheet-{g}.png'); print(f'sheet-{g}.png',o.size,len(L))
if __name__=='__main__':
    for g in sys.argv[2:]: globals()[sys.argv[1]](g)
