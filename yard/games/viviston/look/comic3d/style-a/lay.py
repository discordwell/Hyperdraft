# lay.py: today's pictures on sheets, as the first reference for style A; places.json keeps where each stands, so that it is cut out again on its own canvas
import json; from PIL import Image
H='HERE'; ART=H+'/look/yard/games/viviston/look/art/'; HAND=H+'/people/hands/out/'; G=(236,232,222); AT={}
def box(im): return im.convert('RGBA').getchannel('A').point(lambda v:255 if v>20 else 0).getbbox()
def sheet(name,size,cols,rows,items,fill=.9):
    o=Image.new('RGB',size,G); cw,ch=size[0]/cols,size[1]/rows; at={}
    for k,(n,f) in enumerate(items):
        im=Image.open(f).convert('RGBA'); b=box(im); x0,y0,x1,y1=b; s=min(cw*fill/(x1-x0),ch*fill/(y1-y0)); c=im.crop(b).convert('RGBa').resize((round((x1-x0)*s),round((y1-y0)*s)),Image.LANCZOS).convert('RGBA')
        x,y=round(cw*(k%cols+.5)-c.width/2),round(ch*(k//cols+.5)-c.height/2); o.paste(c,(x,y),c); at[n]={'at':[x,y,c.width,c.height],'box':list(b),'size':list(im.size)}
    o.save(f'in/{name}.png'); AT[name]=at; print(name,o.size,len(items))
ink=lambda n:(n,ART+n+'.webp')
def whole(n,f):
    im=Image.open(f).convert('RGBA'); o=Image.new('RGB',im.size,G); o.paste(im,(0,0),im); o.save(f'in/{n}.png'); print(n,im.size)
if __name__=='__main__':
    for n in ('open','shut','mid1','mid2'): whole('her-'+n,H+f'/look-work/ship/game/{n}-cut.png')
    sheet('ships',(1536,1024),2,2,[ink('snatcher-ink'),ink('raider-ink'),ink('grinder-ink'),ink('lurker-ink')],.92)
    sheet('pieces',(1536,1024),4,3,[ink(n) for n in ('snatcher-ink-bow','snatcher-ink-stern','snatcher-ink-hook','raider-ink-bow','raider-ink-stern','grinder-ink-blade','grinder-ink-bow','grinder-ink-stern','lurker-ink-bow','lurker-ink-stern')],.86)
    sheet('boxes',(1536,1024),2,3,[(f'box-{i}',ART+f'box-{i}.ink.webp') for i in range(6)],.82)
    sheet('hands1',(1536,1024),4,2,[(n,HAND+n+'.png') for n in ('plain-bare','plain-grip','plain-fist','plain-tired','plain-hold','seam','sling','greatArm')],.9)
    sheet('ships2',(1536,1024),2,2,[ink('catcher-ink'),ink('scavenger-ink'),ink('boarder-ink'),ink('fuse-ink')],.92)
    sheet('pieces2',(1536,1024),4,2,[ink(n+'-ink-'+q) for n in ('catcher','scavenger','boarder','fuse') for q in ('bow','stern')],.86)
    sheet('small',(1536,1024),4,2,[ink(n) for n in ('lurker-ink-missile','scavenger-ink-lump','links-ink','fire.ink','burst.ink','splinters.ink','torn.ink')],.8)
    sheet('pages',(1536,1024),2,3,[ink(n+'-ink-page') for n in ('snatcher','grinder','lurker','scavenger','infernal')],.88)
    sheet('stops',(1536,1024),4,2,[ink(f'stop-{n}.ink') for n in ('fight','graveyard','hard','lifeboat','port','quiet','signal')],.8)
    whole('naps',H+'/look-work/ship/game/nap-arms-raw.png'); whole('sky1',H+'/look/yard/games/viviston/client/ink/art/sky1.webp'); whole('city',ART+'city-ink.webp')
    import glob,os
    done=('plain-bare','plain-grip','plain-fist','plain-tired','plain-hold','plain-hold-thumb','plain','seam','sling','greatArm','fist','grip','hold','tired','thumb'); rest=[os.path.basename(f)[:-4] for f in sorted(glob.glob(HAND+'*.png'))]; rest=[n for n in rest if n not in done]
    melk='magnet hostage hook ramplate ramhead stopper plug hatch pileup driver engine net press vise keelhaul pair flail flay saw triple'.split(); rest=[n for n in melk if n in rest]+[n for n in rest if n not in melk]
    for i in range(0,len(rest),8): sheet(f'parts{i//8+1}',(1536,1024),4,2,[(n,HAND+n+'.png') for n in rest[i:i+8]],.88)
    mach=sorted(glob.glob(ART+'machine-*.ink.webp')); 
    for i in range(0,len(mach),8): sheet(f'mach{i//8+1}',(1536,1024),2,4,[(os.path.basename(f)[:-5],f) for f in mach[i:i+8]],.86)
    for n in ('1.1','2a','2b','6-strip'): whole('p'+n,H+f'/look-work/pages/final/{n}.png')
    json.dump(AT,open('places.json','w'),indent=1)
