# cut.py SHEET...: takes what the painter made in style A apart, puts each thing back on its own canvas, dot for dot where today's picture has it, and brings all lines to one thickness as they are seen in the game
import json,sys,os,subprocess; import numpy as np; from pathlib import Path; from PIL import Image; from scipy import ndimage as nd
H='HERE'; V=H+'/look/yard/games/viviston/'; ART=V+'look/art/'; PL=json.load(open('places.json')); G='/dev/null'
def matted(n):
    o=f'cut/{n}.png'
    if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(f'out/{n}.png'): r=subprocess.run(['python3',H+'/look/yard/tools/art/codex_image.py','matte',f'out/{n}.png',o],capture_output=True,text=True); print(n,r.stdout.strip()[:170],r.stderr.strip()[-200:])
    return Image.open(o).convert('RGBA')
INK=np.array([24,21,29.])
def lines(a):
    """how much of each dot is line: dark, and not only a dark colour"""
    l=a[...,:3]@[.3,.59,.11]; return np.clip((78-l)/34,0,1)*(a[...,3]/255)
def width(a):
    """the thickness of its lines, in dots: half of them are thinner"""
    m=lines(a)>.5; d=nd.distance_transform_edt(np.pad(m,1))[1:-1,1:-1]; ridge=(d>=nd.maximum_filter(d,3)-1e-6)&(d>0); v=d[ridge]; return float(np.median(v)*2-.6) if len(v) else 0.
def drawn(im,want,name='',inner=.55,room=5.,thin=.55):
    """one closed line round all of it, as thick as wanted in dots of this canvas, and those inside a little finer. Outwards it grows by `room` at most"""
    a=np.asarray(im).astype(float).copy(); al=a[...,3]/255; solid=al>.5; near=nd.distance_transform_edt(~solid,return_distances=False,return_indices=True); c=a[near[0],near[1],:3].copy(); m=lines(np.dstack([c,np.full(al.shape,255.)]))
    fine=want*inner; have=1.5 if width(a)<1.5 else width(a); grow=max(0.,(fine-have)/2); wide=nd.binary_dilation(nd.binary_opening(solid,iterations=max(3,round(want*thin))),iterations=2); k=np.maximum(m,np.clip(grow+.5-nd.distance_transform_edt(m<.5),0,1)*wide) if grow>.1 else m
    body=nd.binary_dilation(nd.binary_opening(solid,iterations=max(3,round(want*thin))),iterations=max(4,round(want*thin)+2)); out=min(room,want*.4); dout=nd.distance_transform_edt(~solid); din=nd.distance_transform_edt(solid); ring=nd.gaussian_filter(body.astype(float),1.)*np.maximum(np.clip(out+.5-dout,0,1)*(~solid),np.clip(want-out+.5-din,0,1)*solid); k=np.maximum(k,ring); A=np.maximum(np.where(solid,al,0),ring*(~solid)); A=np.where(solid,np.maximum(al,.0),A)
    print(f'  {name}: inside {have:.1f} -> {max(have,fine):.1f}, round it {want:.1f}'); return Image.fromarray(np.dstack([np.clip(c*(1-k[...,None])+INK*k[...,None],0,255),A*255]).astype(np.uint8),'RGBA')
def back(sheet,name,want,**how):
    """this thing on its own canvas; what the painter shifted is brought back by its own outline"""
    im=matted(sheet); p=PL[sheet][name]; x,y,w,h=p['at']; m=round(.09*max(w,h)); c=im.crop((x-m,y-m,x+w+m,y+h+m)); a=np.asarray(c)[...,3]>110; lab,n=nd.label(nd.binary_dilation(a,iterations=3)); keep=np.zeros_like(a)
    for i in range(1,n+1):
        ys,xs=np.where(lab==i); cy,cx=ys.mean(),xs.mean()
        if m*.5<cx<w+m*1.5 and m*.5<cy<h+m*1.5 and len(ys)>60: keep|=lab==i
    b=np.asarray(c).copy(); b[~keep]=0; ys,xs=np.where((b[...,3]>110)); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; bx,by,bx1,by1=p['box']; W,Hh=p['size']; off=(round(x0-m),round(y0-m),x1-x0-w,y1-y0-h)
    if not name.startswith('clearance') and (abs(x1-x0-w)>.05*w or abs(y1-y0-h)>.05*h): x0,x1=(m,m+w) if abs(x1-x0-w)>.05*w else (x0,x1); y0,y1=(m,m+h) if abs(y1-y0-h)>.05*h else (y0,y1); print(sheet,name,'not stretched',off)      # a crumb of today's made its box larger than what is seen: it stays where it lies on the sheet
    t=Image.fromarray(b,'RGBA').crop((x0,y0,x1,y1)).convert('RGBa').resize((bx1-bx,by1-by),Image.LANCZOS).convert('RGBA'); o=Image.new('RGBA',(W,Hh),(0,0,0,0)); o.paste(t,(bx,by)); print(sheet,name,'moved',off); return drawn(o,want,name,room=min(12,want*.4) if sheet.startswith(('hands','parts')) else 5,**how)
def save(im,path): im.save(path,quality=90,method=6,alpha_quality=96)
SEEN=1.8        # how thick a line is in the fight, in pixels of a window 1500 wide
if __name__=='__main__':
    for s in sys.argv[1:]:
        if s=='ships':      # shown so many times smaller than their canvas
            for n,k in (('snatcher-ink',.17),('raider-ink',.21),('grinder-ink',.19),('lurker-ink',.2)): save(back(s,n,SEEN/k),ART+n+'.a.webp')
        if s=='pieces':
            for n in PL[s]: k={'s':.17,'r':.21,'g':.19,'l':.2}[n[0]]*(1.85 if n.endswith(('-bow','-stern')) else 1); save(back(s,n,SEEN/k),ART+n+'.a.webp')
        if s=='boxes':
            for n in PL[s]: save(back(s,n,SEEN/.24,inner=0),ART+n+'.a.webp')
        if s.startswith(('hands','parts')):
            for n in PL[s]:
                im=back(s,n,1.5/(.095*(1.5 if n=='greatArm' else 1)))          # 1080 wide; seen as large as 236 of 540 dots are 43 pixels
                q=im.convert('RGBa').transpose(Image.ROTATE_90).resize((520,540),Image.LANCZOS).convert('RGBA'); save(q,ART+f'grip-ink-{n}.a.webp'); save(q.transpose(Image.ROTATE_90),ART+f'part-ink-{n}.a.webp')
                if n=='plain-bare': save(q,ART+'grip-ink-plain.a.webp'); save(q.transpose(Image.ROTATE_90),ART+'part-ink-plain.a.webp')
                # the thumb of plain-hold is a picture of its own: look/comic3d/style-a/thumb.py
        if s in ('ships2','pieces2'):
            for n in PL[s]: k={'c':.197,'s':.2,'b':.18,'f':.18}[n[0]]*(1.85 if n.endswith(('-bow','-stern')) else 1); save(back(s,n,SEEN/k),ART+n+'.a.webp')
        if s=='pages':       # on the chart and in the wiki they are smaller
            for n in PL[s]: save(back(s,n,SEEN/.17),ART+n+'.a.webp')
        if s=='small':
            for n in PL[s]:
                if n in ('links-ink',): continue
                k={'lurker-ink-missile':.2,'scavenger-ink-lump':.2,'fire.ink':.5,'burst.ink':.5,'splinters.ink':.7,'torn.ink':.6}[n]      # splinters are drawn larger than they are painted
                save(back(s,n,min(SEEN/k,11)),ART+n.replace('.ink','')+'.a.webp')
        if s=='stops':
            for n in PL[s]: save(back(s,n,PL[s][n]['size'][0]*.022),ART+n.replace('.ink','')+'.a.webp')
        if s=='city':
            im=matted(s); im.save(ART+'city-ink.a.webp',quality=90,method=6,alpha_quality=96)
        if s=='sky1':
            # its lines are of its own colours, only darker: black is what is near
            a=np.asarray(Image.open('out/sky1.png').convert('RGB')).astype(float); l=a@[.3,.59,.11]; m=np.clip((150-l)/90,0,1); near=nd.distance_transform_edt(nd.binary_dilation(m>.04,iterations=2),return_distances=False,return_indices=True); c=nd.gaussian_filter(a[near[0],near[1]],(1.5,1.5,0)); d=nd.distance_transform_edt(m<.5); k=np.maximum(m,np.clip(.5+.35-d,0,1))[...,None]
            Image.fromarray(np.clip(c*(1-k)+c*np.array([.66,.60,.70])*k,0,255).astype(np.uint8)).save(V+'client/ink/art/sky1.a.webp',quality=92,method=6)
