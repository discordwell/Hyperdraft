#!/bin/bash
# sheet.sh out.png px name[:f] ...  : render quickly on the worker and bring one sheet back
out=$1; px=$2; shift 2; W=worker4; S="ssh -F $HOME/.ssh/$WORKERS"
rsync -a -e "$S" ~/wt/finance/scripts/art/finance/ $W:/tmp/finb/src/
$S $W "cd /tmp/finb/src && g++ -O3 -march=native -ffast-math -o ../bal balloons.cpp -lpthread 2>&1 | grep -E 'error' | head; cd .. && mkdir -p q && for a in $*; do n=\${a%%:*}; f=0; case \$a in *:*) f=\${a##*:};; esac; ./bal \$n \$f $px 4 q/\${n}_\$f.raw 6 > /dev/null; done; v/bin/python - $* <<'PY'
import sys; sys.path.insert(0,'/tmp/finb/src')
import compose; from PIL import Image, ImageDraw
ims=[]
for a in sys.argv[1:]:
    n,_,f=a.partition(':'); im=compose.pics(f'q/{n}_{f or 0}.raw')[0]; bg=Image.new('RGBA',im.size,(176,186,206,255)); bg.alpha_composite(im); d=ImageDraw.Draw(bg); d.rectangle([0,0,im.width-1,im.height-1],outline=(120,120,140,255)); d.text((4,2),a,fill=(0,0,0,255)); ims.append(bg.convert('RGB'))
W=1720; x=y=h=0; pos=[]
for im in ims:
    if x+im.width>W: x=0; y+=h; h=0
    pos.append((x,y)); x+=im.width; h=max(h,im.height)
sh=Image.new('RGB',(W,y+h),(176,186,206))
for im,p in zip(ims,pos): sh.paste(im,p)
sh.save('sheet.png')
PY"
rsync -a -e "$S" $W:/tmp/finb/sheet.png $out
