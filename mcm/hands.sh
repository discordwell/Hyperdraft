cd /tmp/mcm; ./go.sh phone h4:9012 h5:9013 h6:9001 h8:9008 h8s:9008:::tap=slide 'h6t:9001:::tap=.t-hand-card:nth-child(3)' && cd ~/wt/minecraft/shots && ~/venv/bin/python - <<'P'
from PIL import Image
ims=[Image.open(f'mcm-phone-{n}.png') for n in ['h4','h5','h6','h8','h8s','h6t']]
w,h=ims[0].size
o=Image.new('RGB',(w*3+20,840))
for i,m in enumerate(ims):
    o.paste(m.crop((0,h-410,w,h)),((i%3)*(w+10),(i//3)*425))
o.save('/tmp/mcm/b.png')
P
